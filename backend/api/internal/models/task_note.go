package models

import "time"

// TaskNote is one entry in a task's append-only note thread — a sibling
// leaving context ("Called the doctor, they said...") that doesn't fit a
// status change. AuthorName is a snapshot at write time (same precedent
// as ActivityEntry.ActorName), so a note still reads correctly after the
// member who wrote it leaves the family. There's no edit or delete —
// notes are a simple chronological record, not a full comment system.
type TaskNote struct {
	ID         string    `json:"id" db:"id"`
	TaskID     string    `json:"task_id" db:"task_id"`
	AuthorID   *string   `json:"author_id,omitempty" db:"author_id"`
	AuthorName string    `json:"author_name" db:"author_name"`
	Body       string    `json:"body" db:"body"`
	CreatedAt  time.Time `json:"created_at" db:"created_at"`
}

// CreateTaskNoteRequest is the JSON body for POST /tasks/:id/notes.
type CreateTaskNoteRequest struct {
	Body string `json:"body"`
}
