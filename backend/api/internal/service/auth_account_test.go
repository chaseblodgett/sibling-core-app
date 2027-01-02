package service_test

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"sibling-core/api/internal/models"
	"sibling-core/api/internal/service"
	mockrepository "sibling-core/api/test/mock/mock_repository"
)

// tokenIssuedAt signs a JWT for userID with an explicit iat.
func tokenIssuedAt(t *testing.T, userID string, iat time.Time) string {
	t.Helper()
	claims := jwt.RegisteredClaims{
		Subject:   userID,
		IssuedAt:  jwt.NewNumericDate(iat),
		ExpiresAt: jwt.NewNumericDate(iat.Add(time.Hour)),
	}
	token, err := jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString([]byte(testSecret))
	require.NoError(t, err)
	return token
}

func TestValidateTokenRejectsTokenIssuedBeforePasswordChange(t *testing.T) {
	svc, repo := newTestAuthService(t)
	changedAt := time.Now().Truncate(time.Second).Add(-time.Minute).Add(300 * time.Millisecond)
	repo.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) {
		return &models.User{ID: "u1", PasswordChangedAt: &changedAt}, nil
	}

	_, err := svc.ValidateToken(context.Background(), tokenIssuedAt(t, "u1", changedAt.Add(-time.Second)))
	assert.ErrorIs(t, err, service.ErrInvalidToken, "issued before the change")

	// iat is whole seconds, so a token from the same second as the change
	// (changedAt has a fractional part) must still be accepted.
	user, err := svc.ValidateToken(context.Background(), tokenIssuedAt(t, "u1", changedAt.Truncate(time.Second)))
	require.NoError(t, err, "issued in the same second as the change")
	assert.Equal(t, "u1", user.ID)

	_, err = svc.ValidateToken(context.Background(), tokenIssuedAt(t, "u1", changedAt.Add(time.Minute)))
	assert.NoError(t, err, "issued after the change")
}

func TestChangePasswordSuccessReturnsValidToken(t *testing.T) {
	svc, repo := newTestAuthService(t)
	user := &models.User{ID: "u1", Email: "jane@example.com", PasswordHash: mustHash(t, "old-password-1")}
	repo.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) { return user, nil }
	var savedHash string
	var savedAt time.Time
	repo.UpdatePasswordFunc = func(ctx context.Context, id, hash string, changedAt time.Time) error {
		assert.Equal(t, "u1", id)
		savedHash, savedAt = hash, changedAt
		return nil
	}

	resp, err := svc.ChangePassword(context.Background(), "u1", "old-password-1", "new-password-2")

	require.NoError(t, err)
	assert.NotEmpty(t, savedHash)
	assert.NotEqual(t, "new-password-2", savedHash)
	assert.False(t, savedAt.IsZero())
	assert.True(t, resp.User.HasPassword)

	// The new token is not locked out by the change it came from.
	validated, err := svc.ValidateToken(context.Background(), resp.Token)
	require.NoError(t, err)
	assert.Equal(t, "u1", validated.ID)

	// And a token from before the change is.
	_, err = svc.ValidateToken(context.Background(), tokenIssuedAt(t, "u1", savedAt.Add(-time.Minute)))
	assert.ErrorIs(t, err, service.ErrInvalidToken)
}

func TestChangePasswordDeletesOutstandingResetLinks(t *testing.T) {
	users := &mockrepository.MockUserRepository{
		FindByIDFunc: func(ctx context.Context, id string) (*models.User, error) {
			return &models.User{ID: "u1", Email: "jane@example.com", PasswordHash: mustHash(t, "old-password-1")}, nil
		},
	}
	var steps []string
	users.UpdatePasswordFunc = func(ctx context.Context, id, hash string, changedAt time.Time) error {
		steps = append(steps, "UpdatePassword")
		return nil
	}
	resets := &mockrepository.MockPasswordResetRepository{
		DeleteUnusedForUserFunc: func(ctx context.Context, userID string) error {
			assert.Equal(t, "u1", userID)
			steps = append(steps, "DeleteUnusedForUser")
			return nil
		},
	}
	svc := service.NewAuthService(users, resets, testSecret, nil)

	_, err := svc.ChangePassword(context.Background(), "u1", "old-password-1", "new-password-2")

	require.NoError(t, err)
	assert.Equal(t, []string{"UpdatePassword", "DeleteUnusedForUser"}, steps)
}

func TestChangePasswordSucceedsWhenResetLinkCleanupFails(t *testing.T) {
	users := &mockrepository.MockUserRepository{
		FindByIDFunc: func(ctx context.Context, id string) (*models.User, error) {
			return &models.User{ID: "u1", Email: "jane@example.com", PasswordHash: mustHash(t, "old-password-1")}, nil
		},
		UpdatePasswordFunc: func(ctx context.Context, id, hash string, changedAt time.Time) error { return nil },
	}
	resets := &mockrepository.MockPasswordResetRepository{
		DeleteUnusedForUserFunc: func(ctx context.Context, userID string) error { return errors.New("db down") },
	}
	svc := service.NewAuthService(users, resets, testSecret, nil)

	// The password is saved before the cleanup, so the caller still gets
	// the fresh token it needs to stay signed in.
	resp, err := svc.ChangePassword(context.Background(), "u1", "old-password-1", "new-password-2")

	require.NoError(t, err)
	require.NotNil(t, resp)
	assert.NotEmpty(t, resp.Token)
	assert.True(t, resp.User.HasPassword)
}

func TestChangePasswordWrongCurrentPassword(t *testing.T) {
	svc, repo := newTestAuthService(t)
	user := &models.User{ID: "u1", Email: "jane@example.com", PasswordHash: mustHash(t, "old-password-1")}
	repo.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) { return user, nil }
	repo.UpdatePasswordFunc = func(ctx context.Context, id, hash string, changedAt time.Time) error {
		t.Fatal("UpdatePassword must not be called")
		return nil
	}

	_, err := svc.ChangePassword(context.Background(), "u1", "not-it", "new-password-2")

	assert.ErrorIs(t, err, service.ErrWrongPassword)
}

func TestChangePasswordDemoAccount(t *testing.T) {
	svc, repo := newTestAuthService(t)
	user := &models.User{ID: "u1", Email: "demo@example.com", IsDemo: true, PasswordHash: mustHash(t, "old-password-1")}
	repo.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) { return user, nil }
	repo.UpdatePasswordFunc = func(ctx context.Context, id, hash string, changedAt time.Time) error {
		t.Fatal("UpdatePassword must not be called")
		return nil
	}

	_, err := svc.ChangePassword(context.Background(), "u1", "old-password-1", "new-password-2")

	assert.ErrorIs(t, err, service.ErrDemoAccount)
}

func TestChangePasswordGoogleOnlyIgnoresCurrentPassword(t *testing.T) {
	svc, repo := newTestAuthService(t)
	user := &models.User{ID: "u1", Email: "jane@example.com"}
	repo.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) { return user, nil }
	updated := false
	repo.UpdatePasswordFunc = func(ctx context.Context, id, hash string, changedAt time.Time) error {
		updated = true
		return nil
	}

	resp, err := svc.ChangePassword(context.Background(), "u1", "", "brand-new-password")

	require.NoError(t, err)
	assert.True(t, updated)
	require.NotNil(t, resp.User.PasswordHash)
}

func TestChangePasswordRejectsWeakNewPassword(t *testing.T) {
	svc, repo := newTestAuthService(t)
	user := &models.User{ID: "u1", Email: "jane@example.com", PasswordHash: mustHash(t, "old-password-1")}
	repo.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) { return user, nil }
	repo.UpdatePasswordFunc = func(ctx context.Context, id, hash string, changedAt time.Time) error {
		t.Fatal("UpdatePassword must not be called")
		return nil
	}

	_, err := svc.ChangePassword(context.Background(), "u1", "old-password-1", "short")

	assert.ErrorIs(t, err, service.ErrInvalidInput)
}

func TestUpdateProfilePassesTrimmedNamesAndReloads(t *testing.T) {
	svc, repo := newTestAuthService(t)
	color := "plum"
	repo.UpdateProfileFunc = func(ctx context.Context, id, first, last string, avatarColor *string) error {
		assert.Equal(t, "u1", id)
		assert.Equal(t, "Jane", first)
		assert.Equal(t, "Doe", last)
		require.NotNil(t, avatarColor)
		assert.Equal(t, "plum", *avatarColor)
		return nil
	}
	repo.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) {
		return &models.User{ID: "u1", FirstName: "Jane", LastName: "Doe", AvatarColor: &color}, nil
	}

	user, err := svc.UpdateProfile(context.Background(), "u1", models.UpdateProfileInput{FirstName: "  Jane ", LastName: " Doe  ", AvatarColor: &color})

	require.NoError(t, err)
	assert.Equal(t, "Jane", user.FirstName)
}

func TestUpdateProfileValidation(t *testing.T) {
	svc, repo := newTestAuthService(t)
	repo.UpdateProfileFunc = func(ctx context.Context, id, first, last string, avatarColor *string) error {
		t.Fatal("UpdateProfile must not reach the repository with invalid input")
		return nil
	}
	bad := "chartreuse"

	cases := map[string]models.UpdateProfileInput{
		"blank first name": {FirstName: "  ", LastName: "Doe"},
		"blank last name":  {FirstName: "Jane", LastName: ""},
		"unknown color":    {FirstName: "Jane", LastName: "Doe", AvatarColor: &bad},
	}
	for name, in := range cases {
		_, err := svc.UpdateProfile(context.Background(), "u1", in)
		assert.ErrorIsf(t, err, service.ErrInvalidInput, name)
	}
}

func TestUpdateProfileAcceptsEachAvatarColorAndNil(t *testing.T) {
	svc, repo := newTestAuthService(t)
	repo.UpdateProfileFunc = func(ctx context.Context, id, first, last string, avatarColor *string) error { return nil }
	repo.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) { return &models.User{ID: id}, nil }

	for _, c := range []string{"sage", "clay", "dusty_blue", "gold", "plum", "bark"} {
		color := c
		_, err := svc.UpdateProfile(context.Background(), "u1", models.UpdateProfileInput{FirstName: "J", LastName: "D", AvatarColor: &color})
		assert.NoErrorf(t, err, "color %s", c)
	}
	_, err := svc.UpdateProfile(context.Background(), "u1", models.UpdateProfileInput{FirstName: "J", LastName: "D"})
	assert.NoError(t, err)
}

func TestVerifyPassword(t *testing.T) {
	svc, repo := newTestAuthService(t)
	users := map[string]*models.User{
		"pw":     {ID: "pw", PasswordHash: mustHash(t, "old-password-1")},
		"google": {ID: "google"},
	}
	repo.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) {
		if u, ok := users[id]; ok {
			return u, nil
		}
		return nil, errors.New("boom")
	}
	ctx := context.Background()

	assert.NoError(t, svc.VerifyPassword(ctx, "pw", "old-password-1"))
	assert.ErrorIs(t, svc.VerifyPassword(ctx, "pw", "nope"), service.ErrWrongPassword)
	assert.NoError(t, svc.VerifyPassword(ctx, "google", ""), "no password to check")
}
