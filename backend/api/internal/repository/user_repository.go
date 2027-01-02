package repository

import (
	"context"
	"errors"
	"time"

	"github.com/doug-martin/goqu/v9"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"sibling-core/api/internal/models"
)

var (
	ErrUserNotFound   = errors.New("user not found")
	ErrDuplicateEmail = errors.New("email already exists")
)

const usersTable = "users"

// UserRepository defines data access for user accounts.
type UserRepository interface {
	Create(ctx context.Context, user *models.User) error
	FindByEmail(ctx context.Context, email string) (*models.User, error)
	FindByID(ctx context.Context, id string) (*models.User, error)
	// LinkGoogleAccount sets google_sub on an existing user, letting them
	// sign in with Google going forward in addition to any password.
	LinkGoogleAccount(ctx context.Context, userID, googleSub string) error
	// ConvertFromDemo turns a demo account into a permanent one: sets real
	// credentials, clears is_demo, and clears demo_expires_at. Returns
	// ErrUserNotFound if id doesn't match any row.
	ConvertFromDemo(ctx context.Context, id, email, passwordHash, firstName, lastName string) error
	// UpdatePassword sets a new password hash and password_changed_at (which
	// invalidates JWTs issued before it). ErrUserNotFound if id matches no row.
	UpdatePassword(ctx context.Context, id, passwordHash string, changedAt time.Time) error
	// UpdateProfile updates the user's name and avatar color and, in the
	// same transaction, members.full_name on every membership row of the
	// user. ErrUserNotFound if id matches no row.
	UpdateProfile(ctx context.Context, id, firstName, lastName string, avatarColor *string) error
	Delete(ctx context.Context, id string) error
	// ListExpiredDemo returns every demo account whose demo_expires_at is at
	// or before the given time — the candidate set a cleanup job deletes.
	ListExpiredDemo(ctx context.Context, before time.Time) ([]*models.User, error)
}

// postgresUserRepository is the Postgres-backed implementation of UserRepository.
type postgresUserRepository struct {
	db *pgxpool.Pool
}

// NewUserRepository constructs a Postgres-backed UserRepository.
func NewUserRepository(db *pgxpool.Pool) UserRepository {
	return &postgresUserRepository{db: db}
}

func (r *postgresUserRepository) Create(ctx context.Context, user *models.User) error {
	query, args, err := dialect.Insert(usersTable).
		Rows(goqu.Record{
			"email":           user.Email,
			"password_hash":   user.PasswordHash,
			"first_name":      user.FirstName,
			"last_name":       user.LastName,
			"google_sub":      user.GoogleSub,
			"is_demo":         user.IsDemo,
			"demo_expires_at": user.DemoExpiresAt,
			"avatar_color":    user.AvatarColor,
		}).
		Returning("id", "created_at").
		Prepared(true).
		ToSQL()
	if err != nil {
		return err
	}

	err = r.db.QueryRow(ctx, query, args...).Scan(&user.ID, &user.CreatedAt)
	if err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			return ErrDuplicateEmail
		}
		return err
	}
	user.HasPassword = user.PasswordHash != nil
	return nil
}

func (r *postgresUserRepository) FindByEmail(ctx context.Context, email string) (*models.User, error) {
	query, args, err := userSelectDataset().Where(goqu.Ex{"email": email}).Prepared(true).ToSQL()
	if err != nil {
		return nil, err
	}
	return scanUser(r.db.QueryRow(ctx, query, args...))
}

func (r *postgresUserRepository) FindByID(ctx context.Context, id string) (*models.User, error) {
	query, args, err := userSelectDataset().Where(goqu.Ex{"id": id}).Prepared(true).ToSQL()
	if err != nil {
		return nil, err
	}
	return scanUser(r.db.QueryRow(ctx, query, args...))
}

func (r *postgresUserRepository) LinkGoogleAccount(ctx context.Context, userID, googleSub string) error {
	query, args, err := dialect.Update(usersTable).
		Set(goqu.Record{"google_sub": googleSub}).
		Where(goqu.Ex{"id": userID}).
		Prepared(true).
		ToSQL()
	if err != nil {
		return err
	}

	tag, err := r.db.Exec(ctx, query, args...)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrUserNotFound
	}
	return nil
}

func (r *postgresUserRepository) ConvertFromDemo(ctx context.Context, id, email, passwordHash, firstName, lastName string) error {
	query, args, err := dialect.Update(usersTable).
		Set(goqu.Record{
			"email":           email,
			"password_hash":   passwordHash,
			"first_name":      firstName,
			"last_name":       lastName,
			"is_demo":         false,
			"demo_expires_at": nil,
		}).
		Where(goqu.Ex{"id": id}).
		Prepared(true).
		ToSQL()
	if err != nil {
		return err
	}

	tag, err := r.db.Exec(ctx, query, args...)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrUserNotFound
	}
	return nil
}

func (r *postgresUserRepository) UpdatePassword(ctx context.Context, id, passwordHash string, changedAt time.Time) error {
	query, args, err := dialect.Update(usersTable).
		Set(goqu.Record{
			"password_hash":       passwordHash,
			"password_changed_at": changedAt,
		}).
		Where(goqu.Ex{"id": id}).
		Prepared(true).
		ToSQL()
	if err != nil {
		return err
	}

	tag, err := r.db.Exec(ctx, query, args...)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrUserNotFound
	}
	return nil
}

func (r *postgresUserRepository) UpdateProfile(ctx context.Context, id, firstName, lastName string, avatarColor *string) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx) //nolint:errcheck // no-op once committed

	userQuery, userArgs, err := dialect.Update(usersTable).
		Set(goqu.Record{
			"first_name":   firstName,
			"last_name":    lastName,
			"avatar_color": avatarColor,
		}).
		Where(goqu.Ex{"id": id}).
		Prepared(true).
		ToSQL()
	if err != nil {
		return err
	}
	tag, err := tx.Exec(ctx, userQuery, userArgs...)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrUserNotFound
	}

	// Members carry a snapshot of the user's name; keep it in step.
	fullName := models.User{FirstName: firstName, LastName: lastName}.FullName()
	memberQuery, memberArgs, err := dialect.Update(membersTable).
		Set(goqu.Record{"full_name": fullName}).
		Where(goqu.Ex{"user_id": id}).
		Prepared(true).
		ToSQL()
	if err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, memberQuery, memberArgs...); err != nil {
		return err
	}

	return tx.Commit(ctx)
}

func (r *postgresUserRepository) Delete(ctx context.Context, id string) error {
	query, args, err := dialect.Delete(usersTable).Where(goqu.Ex{"id": id}).Prepared(true).ToSQL()
	if err != nil {
		return err
	}
	tag, err := r.db.Exec(ctx, query, args...)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrUserNotFound
	}
	return nil
}

func (r *postgresUserRepository) ListExpiredDemo(ctx context.Context, before time.Time) ([]*models.User, error) {
	query, args, err := userSelectDataset().
		Where(goqu.Ex{"is_demo": true}, goqu.C("demo_expires_at").Lte(before)).
		Prepared(true).
		ToSQL()
	if err != nil {
		return nil, err
	}
	return queryUsers(ctx, r.db, query, args...)
}

func userSelectDataset() *goqu.SelectDataset {
	return dialect.From(usersTable).Select("id", "email", "password_hash", "first_name", "last_name", "google_sub", "created_at", "is_demo", "demo_expires_at", "avatar_color", "password_changed_at")
}

func scanUser(row pgx.Row) (*models.User, error) {
	var u models.User
	if err := row.Scan(&u.ID, &u.Email, &u.PasswordHash, &u.FirstName, &u.LastName, &u.GoogleSub, &u.CreatedAt, &u.IsDemo, &u.DemoExpiresAt, &u.AvatarColor, &u.PasswordChangedAt); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrUserNotFound
		}
		return nil, err
	}
	u.HasPassword = u.PasswordHash != nil
	return &u, nil
}

func queryUsers(ctx context.Context, db *pgxpool.Pool, query string, args ...any) ([]*models.User, error) {
	rows, err := db.Query(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	users := make([]*models.User, 0)
	for rows.Next() {
		var u models.User
		if err := rows.Scan(&u.ID, &u.Email, &u.PasswordHash, &u.FirstName, &u.LastName, &u.GoogleSub, &u.CreatedAt, &u.IsDemo, &u.DemoExpiresAt, &u.AvatarColor, &u.PasswordChangedAt); err != nil {
			return nil, err
		}
		u.HasPassword = u.PasswordHash != nil
		users = append(users, &u)
	}
	return users, rows.Err()
}
