package repository

import (
	"context"
	"errors"

	"github.com/doug-martin/goqu/v9"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// LeaveSharedFamilyInput names the member leaving a shared family and the
// member (and their user) who takes over the leaver's content.
type LeaveSharedFamilyInput struct {
	FamilyID       string
	MemberID       string
	UserID         string
	TargetMemberID string
	TargetUserID   string
}

// DeleteAccountInput is everything one account deletion changes, decided
// by the service before any write: the families where the user is the only
// member (deleted outright) and the shared families they leave.
type DeleteAccountInput struct {
	UserID        string
	SoloFamilyIDs []string
	Leaves        []LeaveSharedFamilyInput
}

// AccountRepository defines data access for account-level operations that
// span several tables.
type AccountRepository interface {
	// DeleteAccount deletes the user and everything the deletion implies,
	// in one transaction:
	//
	//   - each Leaves entry reassigns what the user authored in that family
	//     to the target, then removes the membership;
	//   - each SoloFamilyIDs family is deleted (its rows cascade);
	//   - references the user still holds in families they are no longer a
	//     member of (families.created_by, parents.created_by,
	//     family_invites.invited_by, e.g. after an owner removed them) pass
	//     to that family's earliest-joined owner, else its earliest-joined
	//     member. A family with no members left at all is deleted;
	//   - the user row is deleted.
	//
	// Without the reassignments the RESTRICT foreign keys on
	// tasks.created_by, expenses.paid_by, documents.uploaded_by,
	// families.created_by, parents.created_by and family_invites.invited_by
	// would block deleting the member or user.
	//
	// It returns the storage paths of every document in the families it
	// deleted, read before the delete, so the caller can remove the objects
	// after commit. Any error rolls everything back, so a failed deletion
	// is safe to retry. If a Leaves member isn't in its family the result
	// is ErrMemberNotFound; if the user is gone, ErrUserNotFound.
	DeleteAccount(ctx context.Context, in DeleteAccountInput) (storagePaths []string, err error)
}

// postgresAccountRepository is the Postgres-backed implementation of AccountRepository.
type postgresAccountRepository struct {
	db *pgxpool.Pool
}

// NewAccountRepository constructs a Postgres-backed AccountRepository.
func NewAccountRepository(db *pgxpool.Pool) AccountRepository {
	return &postgresAccountRepository{db: db}
}

func (r *postgresAccountRepository) DeleteAccount(ctx context.Context, in DeleteAccountInput) ([]string, error) {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx) //nolint:errcheck // no-op once committed

	for _, leave := range in.Leaves {
		if err := leaveSharedFamily(ctx, tx, leave); err != nil {
			return nil, err
		}
	}

	var paths []string
	for _, familyID := range in.SoloFamilyIDs {
		familyPaths, err := deleteFamilyTx(ctx, tx, familyID)
		if err != nil {
			return nil, err
		}
		paths = append(paths, familyPaths...)
	}

	orphanPaths, err := reassignOrphanRefs(ctx, tx, in.UserID)
	if err != nil {
		return nil, err
	}
	paths = append(paths, orphanPaths...)

	if err := execTx(ctx, tx, dialect.Delete(usersTable).Where(goqu.Ex{"id": in.UserID}).Prepared(true), ErrUserNotFound); err != nil {
		return nil, err
	}

	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return paths, nil
}

// leaveSharedFamily moves everything the leaving member/user authored in
// the family to the target, then removes the membership.
func leaveSharedFamily(ctx context.Context, tx pgx.Tx, in LeaveSharedFamilyInput) error {
	// Each step moves rows whose column is `from` to `to`, scoped to the
	// family via familyColumn (families is scoped by its own id).
	type reassignment struct {
		table, column, familyColumn, from, to string
	}
	steps := []reassignment{
		{tasksTable, "created_by", "family_id", in.MemberID, in.TargetMemberID},
		{expensesTable, "paid_by", "family_id", in.MemberID, in.TargetMemberID},
		{documentsTable, "uploaded_by", "family_id", in.MemberID, in.TargetMemberID},
		{familiesTable, "created_by", "id", in.UserID, in.TargetUserID},
		{parentsTable, "created_by", "family_id", in.UserID, in.TargetUserID},
		{familyInvitesTable, "invited_by", "family_id", in.UserID, in.TargetUserID},
	}
	for _, s := range steps {
		update := dialect.Update(s.table).
			Set(goqu.Record{s.column: s.to}).
			Where(goqu.Ex{s.familyColumn: in.FamilyID, s.column: s.from}).
			Prepared(true)
		if err := execTx(ctx, tx, update, nil); err != nil {
			return err
		}
	}

	// ErrMemberNotFound rolls back the reassignments with everything else.
	return execTx(ctx, tx, dialect.Delete(membersTable).Where(goqu.Ex{"id": in.MemberID, "family_id": in.FamilyID}).Prepared(true), ErrMemberNotFound)
}

// orphanFamiliesSQL lists the families where the user still holds a
// user-keyed reference. It runs after every leave, so the user is a member
// of none of them.
const orphanFamiliesSQL = `
select id from families where created_by = $1
union
select family_id from parents where created_by = $1
union
select family_id from family_invites where invited_by = $1`

// successorUserSQL picks who inherits in a family: the earliest-joined
// owner, else the earliest-joined member.
const successorUserSQL = `
select user_id from members where family_id = $1
order by role = 'owner' desc, joined_at asc, id asc
limit 1`

// reassignOrphanRefs hands the user's remaining references in families
// they've left to each family's successor. A family with nobody left in it
// can't be reached by anyone, so it is deleted and its storage paths
// returned.
func reassignOrphanRefs(ctx context.Context, tx pgx.Tx, userID string) ([]string, error) {
	rows, err := tx.Query(ctx, orphanFamiliesSQL, userID)
	if err != nil {
		return nil, err
	}
	familyIDs, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return nil, err
	}

	var paths []string
	for _, familyID := range familyIDs {
		var successor string
		err := tx.QueryRow(ctx, successorUserSQL, familyID).Scan(&successor)
		if errors.Is(err, pgx.ErrNoRows) {
			familyPaths, err := deleteFamilyTx(ctx, tx, familyID)
			if err != nil {
				return nil, err
			}
			paths = append(paths, familyPaths...)
			continue
		}
		if err != nil {
			return nil, err
		}
		for _, s := range []struct{ table, column, familyColumn string }{
			{familiesTable, "created_by", "id"},
			{parentsTable, "created_by", "family_id"},
			{familyInvitesTable, "invited_by", "family_id"},
		} {
			update := dialect.Update(s.table).
				Set(goqu.Record{s.column: successor}).
				Where(goqu.Ex{s.familyColumn: familyID, s.column: userID}).
				Prepared(true)
			if err := execTx(ctx, tx, update, nil); err != nil {
				return nil, err
			}
		}
	}
	return paths, nil
}

// deleteFamilyTx reads the family's document storage paths, then deletes
// the family row, which cascades everything it owns.
func deleteFamilyTx(ctx context.Context, tx pgx.Tx, familyID string) ([]string, error) {
	query, args, err := dialect.From(documentsTable).
		Select("storage_path").
		Where(goqu.Ex{"family_id": familyID}).
		Prepared(true).
		ToSQL()
	if err != nil {
		return nil, err
	}
	rows, err := tx.Query(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	paths, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return nil, err
	}

	if err := execTx(ctx, tx, dialect.Delete(familiesTable).Where(goqu.Ex{"id": familyID}).Prepared(true), ErrFamilyNotFound); err != nil {
		return nil, err
	}
	return paths, nil
}

// sqlStatement is a goqu dataset ready to render.
type sqlStatement interface {
	ToSQL() (string, []interface{}, error)
}

// execTx runs a prepared goqu statement in tx. If notFound is set and no
// row was affected, it returns notFound.
func execTx(ctx context.Context, tx pgx.Tx, stmt sqlStatement, notFound error) error {
	query, args, err := stmt.ToSQL()
	if err != nil {
		return err
	}
	tag, err := tx.Exec(ctx, query, args...)
	if err != nil {
		return err
	}
	if notFound != nil && tag.RowsAffected() == 0 {
		return notFound
	}
	return nil
}
