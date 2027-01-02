package mockservice

import (
	"context"

	"sibling-core/api/internal/models"
)

// MockAuthService is a test double for service.AuthService. Assign the
// *Func fields your test exercises; unset ones return zero values.
type MockAuthService struct {
	SignUpFunc           func(ctx context.Context, input models.SignUpInput) (*models.AuthResponse, error)
	LoginFunc            func(ctx context.Context, input models.LoginInput) (*models.AuthResponse, error)
	ValidateTokenFunc    func(ctx context.Context, token string) (*models.User, error)
	SignInWithGoogleFunc func(ctx context.Context, idToken string) (*models.AuthResponse, error)
	IssueTokenFunc       func(user *models.User) (*models.AuthResponse, error)
	ChangePasswordFunc   func(ctx context.Context, userID, currentPassword, newPassword string) (*models.AuthResponse, error)
	UpdateProfileFunc    func(ctx context.Context, userID string, input models.UpdateProfileInput) (*models.User, error)
	VerifyPasswordFunc   func(ctx context.Context, userID, password string) error
}

func (m *MockAuthService) SignUp(ctx context.Context, input models.SignUpInput) (*models.AuthResponse, error) {
	if m.SignUpFunc == nil {
		return nil, nil
	}
	return m.SignUpFunc(ctx, input)
}

func (m *MockAuthService) Login(ctx context.Context, input models.LoginInput) (*models.AuthResponse, error) {
	if m.LoginFunc == nil {
		return nil, nil
	}
	return m.LoginFunc(ctx, input)
}

func (m *MockAuthService) ValidateToken(ctx context.Context, token string) (*models.User, error) {
	if m.ValidateTokenFunc == nil {
		return nil, nil
	}
	return m.ValidateTokenFunc(ctx, token)
}

func (m *MockAuthService) SignInWithGoogle(ctx context.Context, idToken string) (*models.AuthResponse, error) {
	if m.SignInWithGoogleFunc == nil {
		return nil, nil
	}
	return m.SignInWithGoogleFunc(ctx, idToken)
}

func (m *MockAuthService) IssueToken(user *models.User) (*models.AuthResponse, error) {
	if m.IssueTokenFunc == nil {
		return nil, nil
	}
	return m.IssueTokenFunc(user)
}

func (m *MockAuthService) ChangePassword(ctx context.Context, userID, currentPassword, newPassword string) (*models.AuthResponse, error) {
	if m.ChangePasswordFunc == nil {
		return nil, nil
	}
	return m.ChangePasswordFunc(ctx, userID, currentPassword, newPassword)
}

func (m *MockAuthService) UpdateProfile(ctx context.Context, userID string, input models.UpdateProfileInput) (*models.User, error) {
	if m.UpdateProfileFunc == nil {
		return nil, nil
	}
	return m.UpdateProfileFunc(ctx, userID, input)
}

func (m *MockAuthService) VerifyPassword(ctx context.Context, userID, password string) error {
	if m.VerifyPasswordFunc == nil {
		return nil
	}
	return m.VerifyPasswordFunc(ctx, userID, password)
}
