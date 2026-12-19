package mockrepository

import (
	"context"

	"sibling-core/api/internal/models"
)

// MockTaskNoteRepository is a test double for repository.TaskNoteRepository.
// Assign the *Func fields your test exercises; unset ones return zero values.
type MockTaskNoteRepository struct {
	CreateFunc     func(ctx context.Context, note *models.TaskNote) error
	ListByTaskFunc func(ctx context.Context, taskID string) ([]*models.TaskNote, error)
}

func (m *MockTaskNoteRepository) Create(ctx context.Context, note *models.TaskNote) error {
	if m.CreateFunc == nil {
		return nil
	}
	return m.CreateFunc(ctx, note)
}

func (m *MockTaskNoteRepository) ListByTask(ctx context.Context, taskID string) ([]*models.TaskNote, error) {
	if m.ListByTaskFunc == nil {
		return nil, nil
	}
	return m.ListByTaskFunc(ctx, taskID)
}
