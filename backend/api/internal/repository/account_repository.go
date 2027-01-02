package repository

import (
	"context"

	"github.com/doug-martin/goqu/v9"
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

// AccountRepository defines data access for account-level operations that
// span several tables.
type AccountRepository interface {
	// LeaveSharedFamily reassigns everything the leaving member/user
	// authored in the family to the target, then removes the membership,
	// in one transaction. Without the reassignment the RESTRICT foreign keys
	// on tasks.created_by, expenses.paid_by, documents.uploaded_by,
	// families.created_by, parents.created_by and family_invites.invited_by
	// would block deleting the member or user.
	//
	// MemberID and the target must both be members of FamilyID. If MemberID
	// isn't a member of that family, nothing is deleted: the transaction is
	// rolled back and ErrMemberNotFound returned.
	LeaveSharedFamily(ctx context.Context, in LeaveSharedFamilyInput) error
}

// postgresAccountRepository is the Postgres-backed implementation of AccountRepository.
type postgresAccountRepository struct {
	db *pgxpool.Pool
}

// NewAccountRepository constructs a Postgres-backed AccountRepository.
func NewAccountRepository(db *pgxpool.Pool) AccountRepository {
	return &postgresAccountRepository{db: db}
}

func (r *postgresAccountRepository) LeaveSharedFamily(ctx context.Context, in LeaveSharedFamilyInput) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx) //nolint:errcheck // no-op once committed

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
		query, args, err := dialect.Update(s.table).
			Set(goqu.Record{s.column: s.to}).
			Where(goqu.Ex{s.familyColumn: in.FamilyID, s.column: s.from}).
			Prepared(true).
			ToSQL()
		if err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, query, args...); err != nil {
			return err
		}
	}

	query, args, err := dialect.Delete(membersTable).
		Where(goqu.Ex{"id": in.MemberID, "family_id": in.FamilyID}).
		Prepared(true).
		ToSQL()
	if err != nil {
		return err
	}
	tag, err := tx.Exec(ctx, query, args...)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrMemberNotFound // deferred rollback undoes the reassignments
	}

	return tx.Commit(ctx)
}
