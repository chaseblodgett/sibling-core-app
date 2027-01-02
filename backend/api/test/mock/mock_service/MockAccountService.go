package mockservice

import (
	"context"

	"sibling-core/api/internal/models"
)

// MockAccountService is a test double for service.AccountService.
// Assign the *Func fields your test exercises; unset ones return zero values.
type MockAccountService struct {
	DeleteAccountFunc func(ctx context.Context, userID string, input models.DeleteAccountInput) error
}

func (m *MockAccountService) DeleteAccount(ctx context.Context, userID string, input models.DeleteAccountInput) error {
	if m.DeleteAccountFunc == nil {
		return nil
	}
	return m.DeleteAccountFunc(ctx, userID, input)
}
