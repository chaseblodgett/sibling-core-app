package mockrepository

import (
	"context"

	"sibling-core/api/internal/repository"
)

// MockAccountRepository is a test double for repository.AccountRepository.
// Assign the *Func fields your test exercises; unset ones return zero values.
type MockAccountRepository struct {
	LeaveSharedFamilyFunc func(ctx context.Context, in repository.LeaveSharedFamilyInput) error
}

func (m *MockAccountRepository) LeaveSharedFamily(ctx context.Context, in repository.LeaveSharedFamilyInput) error {
	if m.LeaveSharedFamilyFunc == nil {
		return nil
	}
	return m.LeaveSharedFamilyFunc(ctx, in)
}
