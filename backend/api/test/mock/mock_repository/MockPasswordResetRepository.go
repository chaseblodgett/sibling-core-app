package mockrepository

import (
	"context"
	"time"
)

// MockPasswordResetRepository is a test double for
// repository.PasswordResetRepository. Assign the *Func fields your test
// exercises; unset ones return zero values.
type MockPasswordResetRepository struct {
	CreateFunc              func(ctx context.Context, userID, tokenHash string, expiresAt time.Time) error
	DeleteUnusedForUserFunc func(ctx context.Context, userID string) error
	FindValidFunc           func(ctx context.Context, tokenHash string, now time.Time) (string, error)
	ConsumeFunc             func(ctx context.Context, tokenHash string, now time.Time) (string, error)
}

func (m *MockPasswordResetRepository) Create(ctx context.Context, userID, tokenHash string, expiresAt time.Time) error {
	if m.CreateFunc == nil {
		return nil
	}
	return m.CreateFunc(ctx, userID, tokenHash, expiresAt)
}

func (m *MockPasswordResetRepository) DeleteUnusedForUser(ctx context.Context, userID string) error {
	if m.DeleteUnusedForUserFunc == nil {
		return nil
	}
	return m.DeleteUnusedForUserFunc(ctx, userID)
}

func (m *MockPasswordResetRepository) FindValid(ctx context.Context, tokenHash string, now time.Time) (string, error) {
	if m.FindValidFunc == nil {
		return "", nil
	}
	return m.FindValidFunc(ctx, tokenHash, now)
}

func (m *MockPasswordResetRepository) Consume(ctx context.Context, tokenHash string, now time.Time) (string, error) {
	if m.ConsumeFunc == nil {
		return "", nil
	}
	return m.ConsumeFunc(ctx, tokenHash, now)
}
