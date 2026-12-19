package repository

import (
	"context"
	"errors"

	"github.com/doug-martin/goqu/v9"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"sibling-core/api/internal/models"
)

var ErrNotificationPreferencesNotFound = errors.New("notification preferences not found")

const notificationPreferencesTable = "notification_preferences"

// NotificationPreferencesRepository defines data access for a user's
// notification preferences. A missing row (ErrNotificationPreferencesNotFound)
// is a normal, expected state — it means "use the defaults" — not an error
// callers should treat as unexpected.
type NotificationPreferencesRepository interface {
	GetByUserID(ctx context.Context, userID string) (*models.NotificationPreferences, error)
	// Upsert creates or updates the row for prefs.UserID.
	Upsert(ctx context.Context, prefs *models.NotificationPreferences) error
	// ListByCadence returns every user whose saved digest_cadence matches
	// (e.g. "daily" or "weekly") — the candidate set the digest scheduler
	// checks for being due. A user who has never saved preferences has no
	// row here at all, so they're implicitly excluded (their cadence is
	// the "none" default, same semantics as everywhere else in this table).
	ListByCadence(ctx context.Context, cadence string) ([]*models.NotificationPreferences, error)
}

// postgresNotificationPreferencesRepository is the Postgres-backed
// implementation of NotificationPreferencesRepository.
type postgresNotificationPreferencesRepository struct {
	db *pgxpool.Pool
}

// NewNotificationPreferencesRepository constructs a Postgres-backed
// NotificationPreferencesRepository.
func NewNotificationPreferencesRepository(db *pgxpool.Pool) NotificationPreferencesRepository {
	return &postgresNotificationPreferencesRepository{db: db}
}

func notificationPreferencesSelectDataset() *goqu.SelectDataset {
	return dialect.From(notificationPreferencesTable).
		Select("user_id", "task_assigned_email", "digest_cadence", "last_digest_sent_at", "updated_at")
}

func scanNotificationPreferences(row pgx.Row) (*models.NotificationPreferences, error) {
	var p models.NotificationPreferences
	err := row.Scan(&p.UserID, &p.TaskAssignedEmail, &p.DigestCadence, &p.LastDigestSentAt, &p.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotificationPreferencesNotFound
	}
	if err != nil {
		return nil, err
	}
	return &p, nil
}

func (r *postgresNotificationPreferencesRepository) GetByUserID(ctx context.Context, userID string) (*models.NotificationPreferences, error) {
	query, args, err := notificationPreferencesSelectDataset().
		Where(goqu.Ex{"user_id": userID}).
		Prepared(true).
		ToSQL()
	if err != nil {
		return nil, err
	}
	return scanNotificationPreferences(r.db.QueryRow(ctx, query, args...))
}

func (r *postgresNotificationPreferencesRepository) Upsert(ctx context.Context, prefs *models.NotificationPreferences) error {
	query, args, err := dialect.Insert(notificationPreferencesTable).
		Rows(goqu.Record{
			"user_id":             prefs.UserID,
			"task_assigned_email": prefs.TaskAssignedEmail,
			"digest_cadence":      prefs.DigestCadence,
			"last_digest_sent_at": prefs.LastDigestSentAt,
		}).
		OnConflict(goqu.DoUpdate("user_id", goqu.Record{
			"task_assigned_email": prefs.TaskAssignedEmail,
			"digest_cadence":      prefs.DigestCadence,
			"last_digest_sent_at": prefs.LastDigestSentAt,
			"updated_at":          goqu.L("now()"),
		})).
		Returning("updated_at").
		Prepared(true).
		ToSQL()
	if err != nil {
		return err
	}
	return r.db.QueryRow(ctx, query, args...).Scan(&prefs.UpdatedAt)
}

func (r *postgresNotificationPreferencesRepository) ListByCadence(ctx context.Context, cadence string) ([]*models.NotificationPreferences, error) {
	query, args, err := notificationPreferencesSelectDataset().
		Where(goqu.Ex{"digest_cadence": cadence}).
		Prepared(true).
		ToSQL()
	if err != nil {
		return nil, err
	}

	rows, err := r.db.Query(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	prefs := make([]*models.NotificationPreferences, 0)
	for rows.Next() {
		var p models.NotificationPreferences
		if err := rows.Scan(&p.UserID, &p.TaskAssignedEmail, &p.DigestCadence, &p.LastDigestSentAt, &p.UpdatedAt); err != nil {
			return nil, err
		}
		prefs = append(prefs, &p)
	}
	return prefs, rows.Err()
}
