package mockrepository

import (
	"context"

	"sibling-core/api/internal/repository"
)

// MockAccountRepository is a test double for repository.AccountRepository.
// Assign the *Func fields your test exercises; unset ones return zero values.
type MockAccountRepository struct {
	DeleteAccountFunc func(ctx context.Context, in repository.DeleteAccountInput) ([]string, error)
}

func (m *MockAccountRepository) DeleteAccount(ctx context.Context, in repository.DeleteAccountInput) ([]string, error) {
	if m.DeleteAccountFunc == nil {
		return nil, nil
	}
	return m.DeleteAccountFunc(ctx, in)
}
