package repository

import (
	"context"

	"github.com/doug-martin/goqu/v9"
	"github.com/jackc/pgx/v5/pgxpool"

	"sibling-core/api/internal/models"
)

const taskNotesTable = "task_notes"

// TaskNoteRepository defines data access for a task's note thread.
type TaskNoteRepository interface {
	Create(ctx context.Context, note *models.TaskNote) error
	// ListByTask returns a task's notes, oldest first — a note thread
	// reads top-to-bottom like a conversation, unlike the activity feed's
	// newest-first order.
	ListByTask(ctx context.Context, taskID string) ([]*models.TaskNote, error)
}

// postgresTaskNoteRepository is the Postgres-backed implementation of TaskNoteRepository.
type postgresTaskNoteRepository struct {
	db *pgxpool.Pool
}

// NewTaskNoteRepository constructs a Postgres-backed TaskNoteRepository.
func NewTaskNoteRepository(db *pgxpool.Pool) TaskNoteRepository {
	return &postgresTaskNoteRepository{db: db}
}

func (r *postgresTaskNoteRepository) Create(ctx context.Context, note *models.TaskNote) error {
	query, args, err := dialect.Insert(taskNotesTable).
		Rows(goqu.Record{
			"task_id":     note.TaskID,
			"author_id":   note.AuthorID,
			"author_name": note.AuthorName,
			"body":        note.Body,
		}).
		Returning("id", "created_at").
		Prepared(true).
		ToSQL()
	if err != nil {
		return err
	}
	return r.db.QueryRow(ctx, query, args...).Scan(&note.ID, &note.CreatedAt)
}

func (r *postgresTaskNoteRepository) ListByTask(ctx context.Context, taskID string) ([]*models.TaskNote, error) {
	query, args, err := dialect.From(taskNotesTable).
		Select("id", "task_id", "author_id", "author_name", "body", "created_at").
		Where(goqu.Ex{"task_id": taskID}).
		Order(goqu.I("created_at").Asc()).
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

	notes := make([]*models.TaskNote, 0)
	for rows.Next() {
		var n models.TaskNote
		if err := rows.Scan(&n.ID, &n.TaskID, &n.AuthorID, &n.AuthorName, &n.Body, &n.CreatedAt); err != nil {
			return nil, err
		}
		notes = append(notes, &n)
	}
	return notes, rows.Err()
}
