package repository

import (
	"context"
	"errors"
	"time"

	"github.com/doug-martin/goqu/v9"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// ErrResetTokenNotFound means no usable reset token matched: it never
// existed, has expired, or was already used.
var ErrResetTokenNotFound = errors.New("reset token not found")

const passwordResetTokensTable = "password_reset_tokens"

// PasswordResetRepository defines data access for password reset tokens.
// Only SHA-256 hex digests of tokens are ever stored.
type PasswordResetRepository interface {
	Create(ctx context.Context, userID, tokenHash string, expiresAt time.Time) error
	// DeleteUnusedForUser removes a user's outstanding (unused) tokens so
	// only the newest reset link works.
	DeleteUnusedForUser(ctx context.Context, userID string) error
	// FindValid returns the user id of a live token without using it up.
	// Returns ErrResetTokenNotFound under the same conditions as Consume.
	FindValid(ctx context.Context, tokenHash string, now time.Time) (userID string, err error)
	// Consume atomically marks a live token used and returns its user id.
	// Returns ErrResetTokenNotFound if the token is unknown, expired, or
	// already used.
	Consume(ctx context.Context, tokenHash string, now time.Time) (userID string, err error)
}

// postgresPasswordResetRepository is the Postgres-backed implementation of PasswordResetRepository.
type postgresPasswordResetRepository struct {
	db *pgxpool.Pool
}

// NewPasswordResetRepository constructs a Postgres-backed PasswordResetRepository.
func NewPasswordResetRepository(db *pgxpool.Pool) PasswordResetRepository {
	return &postgresPasswordResetRepository{db: db}
}

func (r *postgresPasswordResetRepository) Create(ctx context.Context, userID, tokenHash string, expiresAt time.Time) error {
	query, args, err := dialect.Insert(passwordResetTokensTable).
		Rows(goqu.Record{
			"user_id":    userID,
			"token_hash": tokenHash,
			"expires_at": expiresAt,
		}).
		Prepared(true).
		ToSQL()
	if err != nil {
		return err
	}
	_, err = r.db.Exec(ctx, query, args...)
	return err
}

func (r *postgresPasswordResetRepository) DeleteUnusedForUser(ctx context.Context, userID string) error {
	query, args, err := dialect.Delete(passwordResetTokensTable).
		Where(goqu.Ex{"user_id": userID, "used_at": nil}).
		Prepared(true).
		ToSQL()
	if err != nil {
		return err
	}
	_, err = r.db.Exec(ctx, query, args...)
	return err
}

func (r *postgresPasswordResetRepository) FindValid(ctx context.Context, tokenHash string, now time.Time) (string, error) {
	query, args, err := dialect.From(passwordResetTokensTable).
		Select("user_id").
		Where(
			goqu.Ex{"token_hash": tokenHash, "used_at": nil},
			goqu.C("expires_at").Gt(now),
		).
		Prepared(true).
		ToSQL()
	if err != nil {
		return "", err
	}

	var userID string
	if err := r.db.QueryRow(ctx, query, args...).Scan(&userID); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return "", ErrResetTokenNotFound
		}
		return "", err
	}
	return userID, nil
}

func (r *postgresPasswordResetRepository) Consume(ctx context.Context, tokenHash string, now time.Time) (string, error) {
	query, args, err := dialect.Update(passwordResetTokensTable).
		Set(goqu.Record{"used_at": now}).
		Where(
			goqu.Ex{"token_hash": tokenHash, "used_at": nil},
			goqu.C("expires_at").Gt(now),
		).
		Returning("user_id").
		Prepared(true).
		ToSQL()
	if err != nil {
		return "", err
	}

	var userID string
	if err := r.db.QueryRow(ctx, query, args...).Scan(&userID); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return "", ErrResetTokenNotFound
		}
		return "", err
	}
	return userID, nil
}
