package mockrepository

import (
	"context"
	"time"

	"sibling-core/api/internal/models"
)

// MockUserRepository is a test double for repository.UserRepository. Assign
// the *Func fields your test exercises; unset ones return zero values.
type MockUserRepository struct {
	CreateFunc            func(ctx context.Context, user *models.User) error
	FindByEmailFunc       func(ctx context.Context, email string) (*models.User, error)
	FindByIDFunc          func(ctx context.Context, id string) (*models.User, error)
	LinkGoogleAccountFunc func(ctx context.Context, userID, googleSub string) error
	ConvertFromDemoFunc   func(ctx context.Context, id, email, passwordHash, firstName, lastName string) error
	UpdatePasswordFunc    func(ctx context.Context, id, passwordHash string, changedAt time.Time) error
	UpdateProfileFunc     func(ctx context.Context, id, firstName, lastName string, avatarColor *string) error
	DeleteFunc            func(ctx context.Context, id string) error
	ListExpiredDemoFunc   func(ctx context.Context, before time.Time) ([]*models.User, error)
}

func (m *MockUserRepository) UpdatePassword(ctx context.Context, id, passwordHash string, changedAt time.Time) error {
	if m.UpdatePasswordFunc == nil {
		return nil
	}
	return m.UpdatePasswordFunc(ctx, id, passwordHash, changedAt)
}

func (m *MockUserRepository) UpdateProfile(ctx context.Context, id, firstName, lastName string, avatarColor *string) error {
	if m.UpdateProfileFunc == nil {
		return nil
	}
	return m.UpdateProfileFunc(ctx, id, firstName, lastName, avatarColor)
}

func (m *MockUserRepository) Create(ctx context.Context, user *models.User) error {
	if m.CreateFunc == nil {
		return nil
	}
	return m.CreateFunc(ctx, user)
}

func (m *MockUserRepository) FindByEmail(ctx context.Context, email string) (*models.User, error) {
	if m.FindByEmailFunc == nil {
		return nil, nil
	}
	return m.FindByEmailFunc(ctx, email)
}

func (m *MockUserRepository) FindByID(ctx context.Context, id string) (*models.User, error) {
	if m.FindByIDFunc == nil {
		return nil, nil
	}
	return m.FindByIDFunc(ctx, id)
}

func (m *MockUserRepository) LinkGoogleAccount(ctx context.Context, userID, googleSub string) error {
	if m.LinkGoogleAccountFunc == nil {
		return nil
	}
	return m.LinkGoogleAccountFunc(ctx, userID, googleSub)
}

func (m *MockUserRepository) ConvertFromDemo(ctx context.Context, id, email, passwordHash, firstName, lastName string) error {
	if m.ConvertFromDemoFunc == nil {
		return nil
	}
	return m.ConvertFromDemoFunc(ctx, id, email, passwordHash, firstName, lastName)
}

func (m *MockUserRepository) Delete(ctx context.Context, id string) error {
	if m.DeleteFunc == nil {
		return nil
	}
	return m.DeleteFunc(ctx, id)
}

func (m *MockUserRepository) ListExpiredDemo(ctx context.Context, before time.Time) ([]*models.User, error) {
	if m.ListExpiredDemoFunc == nil {
		return nil, nil
	}
	return m.ListExpiredDemoFunc(ctx, before)
}
