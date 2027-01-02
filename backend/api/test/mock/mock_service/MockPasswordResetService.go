package mockservice

import "context"

// MockPasswordResetService is a test double for service.PasswordResetService.
// Assign the *Func fields your test exercises; unset ones return zero values.
type MockPasswordResetService struct {
	RequestResetFunc  func(ctx context.Context, email string) error
	ResetPasswordFunc func(ctx context.Context, rawToken, newPassword string) (string, error)
}

func (m *MockPasswordResetService) RequestReset(ctx context.Context, email string) error {
	if m.RequestResetFunc == nil {
		return nil
	}
	return m.RequestResetFunc(ctx, email)
}

func (m *MockPasswordResetService) ResetPassword(ctx context.Context, rawToken, newPassword string) (string, error) {
	if m.ResetPasswordFunc == nil {
		return "", nil
	}
	return m.ResetPasswordFunc(ctx, rawToken, newPassword)
}
