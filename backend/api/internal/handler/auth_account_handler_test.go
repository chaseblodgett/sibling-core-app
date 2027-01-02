package handler_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"sync"
	"sync/atomic"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"sibling-core/api/internal/handler"
	"sibling-core/api/internal/middleware"
	"sibling-core/api/internal/models"
	"sibling-core/api/internal/service"
	mockservice "sibling-core/api/test/mock/mock_service"
)

// authedAuthSvc is a mock whose token validation always yields user u1.
func authedAuthSvc() *mockservice.MockAuthService {
	return &mockservice.MockAuthService{
		ValidateTokenFunc: func(ctx context.Context, token string) (*models.User, error) {
			return &models.User{ID: "u1", Email: "jane@example.com"}, nil
		},
	}
}

func changePassword(t *testing.T, h *handler.AuthHandler, authSvc *mockservice.MockAuthService, current string) *httptest.ResponseRecorder {
	t.Helper()
	c, rec := newTestContext(http.MethodPost, "/auth/me/password", `{"current_password":"`+current+`","new_password":"brand-new-password"}`)
	c.Request().Header.Set("Authorization", "Bearer tok")
	require.NoError(t, middleware.RequireAuth(authSvc)(h.ChangePassword)(c))
	return rec
}

func TestAuthHandlerChangePasswordSuccess(t *testing.T) {
	authSvc := authedAuthSvc()
	authSvc.ChangePasswordFunc = func(ctx context.Context, userID, current, next string) (*models.AuthResponse, error) {
		assert.Equal(t, "u1", userID)
		assert.Equal(t, "old", current)
		assert.Equal(t, "brand-new-password", next)
		return &models.AuthResponse{Token: "fresh", User: &models.User{ID: "u1"}}, nil
	}
	h := handler.NewAuthHandler(authSvc)

	rec := changePassword(t, h, authSvc, "old")

	assert.Equal(t, http.StatusOK, rec.Code)
	var body models.AuthResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, "fresh", body.Token)
}

func TestAuthHandlerChangePasswordWrongCurrentIs403Not401(t *testing.T) {
	authSvc := authedAuthSvc()
	authSvc.ChangePasswordFunc = func(ctx context.Context, userID, current, next string) (*models.AuthResponse, error) {
		return nil, service.ErrWrongPassword
	}
	h := handler.NewAuthHandler(authSvc)

	rec := changePassword(t, h, authSvc, "wrong")

	assert.Equal(t, http.StatusForbidden, rec.Code)
	var body models.ErrorResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, "That's not your current password.", body.Message)
}

func TestAuthHandlerChangePasswordDemoIs403(t *testing.T) {
	authSvc := authedAuthSvc()
	authSvc.ChangePasswordFunc = func(ctx context.Context, userID, current, next string) (*models.AuthResponse, error) {
		return nil, service.ErrDemoAccount
	}
	h := handler.NewAuthHandler(authSvc)

	rec := changePassword(t, h, authSvc, "x")

	assert.Equal(t, http.StatusForbidden, rec.Code)
	assert.Contains(t, rec.Body.String(), "The demo account can't change its password or be deleted.")
}

func TestAuthHandlerChangePasswordSixthWrongAttemptIs429(t *testing.T) {
	authSvc := authedAuthSvc()
	calls := 0
	authSvc.ChangePasswordFunc = func(ctx context.Context, userID, current, next string) (*models.AuthResponse, error) {
		calls++
		return nil, service.ErrWrongPassword
	}
	h := handler.NewAuthHandler(authSvc)

	for i := 1; i <= 5; i++ {
		rec := changePassword(t, h, authSvc, "wrong")
		require.Equalf(t, http.StatusForbidden, rec.Code, "attempt %d", i)
	}
	rec := changePassword(t, h, authSvc, "wrong")

	assert.Equal(t, http.StatusTooManyRequests, rec.Code)
	assert.NotEmpty(t, rec.Header().Get("Retry-After"))
	assert.Equal(t, 5, calls, "the 6th attempt never reaches the service")
}

func TestAuthHandlerChangePasswordNonPasswordErrorsDoNotCount(t *testing.T) {
	authSvc := authedAuthSvc()
	authSvc.ChangePasswordFunc = func(ctx context.Context, userID, current, next string) (*models.AuthResponse, error) {
		return nil, service.ErrInvalidInput
	}
	h := handler.NewAuthHandler(authSvc)

	for i := 0; i < 8; i++ {
		rec := changePassword(t, h, authSvc, "old")
		require.Equal(t, http.StatusBadRequest, rec.Code)
	}
}

func TestAuthHandlerChangePasswordSuccessResetsFailures(t *testing.T) {
	authSvc := authedAuthSvc()
	authSvc.ChangePasswordFunc = func(ctx context.Context, userID, current, next string) (*models.AuthResponse, error) {
		if current != "right" {
			return nil, service.ErrWrongPassword
		}
		return &models.AuthResponse{Token: "fresh", User: &models.User{ID: "u1"}}, nil
	}
	h := handler.NewAuthHandler(authSvc)

	for i := 0; i < 4; i++ {
		require.Equal(t, http.StatusForbidden, changePassword(t, h, authSvc, "wrong").Code)
	}
	require.Equal(t, http.StatusOK, changePassword(t, h, authSvc, "right").Code)
	for i := 0; i < 5; i++ {
		assert.Equal(t, http.StatusForbidden, changePassword(t, h, authSvc, "wrong").Code)
	}
	assert.Equal(t, http.StatusTooManyRequests, changePassword(t, h, authSvc, "wrong").Code)
}

func TestAuthHandlerLoginParallelGuessesCannotExceedLimit(t *testing.T) {
	var reached atomic.Int32
	authSvc := &mockservice.MockAuthService{
		LoginFunc: func(ctx context.Context, input models.LoginInput) (*models.AuthResponse, error) {
			reached.Add(1)
			return nil, service.ErrInvalidCredentials
		},
	}
	h := handler.NewAuthHandler(authSvc)

	var wg sync.WaitGroup
	for i := 0; i < 40; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			c, _ := newTestContext(http.MethodPost, "/auth/login", `{"email":"jane@example.com","password":"wrong"}`)
			_ = h.Login(c)
		}()
	}
	wg.Wait()

	assert.EqualValues(t, 5, reached.Load(), "only 5 guesses reach the service, however they interleave")
}

func TestAuthHandlerUpdateProfile(t *testing.T) {
	authSvc := authedAuthSvc()
	color := "sage"
	authSvc.UpdateProfileFunc = func(ctx context.Context, userID string, input models.UpdateProfileInput) (*models.User, error) {
		assert.Equal(t, "u1", userID)
		assert.Equal(t, "Jane", input.FirstName)
		assert.Equal(t, "Doe", input.LastName)
		require.NotNil(t, input.AvatarColor)
		assert.Equal(t, "sage", *input.AvatarColor)
		return &models.User{ID: "u1", FirstName: "Jane", LastName: "Doe", AvatarColor: &color}, nil
	}
	h := handler.NewAuthHandler(authSvc)

	c, rec := newTestContext(http.MethodPatch, "/auth/me", `{"first_name":"Jane","last_name":"Doe","avatar_color":"sage"}`)
	c.Request().Header.Set("Authorization", "Bearer tok")
	require.NoError(t, middleware.RequireAuth(authSvc)(h.UpdateProfile)(c))

	assert.Equal(t, http.StatusOK, rec.Code)
	var body models.User
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, "Jane", body.FirstName)
	require.NotNil(t, body.AvatarColor)
	assert.Equal(t, "sage", *body.AvatarColor)
}

func TestAuthHandlerUpdateProfileInvalidInputIs400(t *testing.T) {
	authSvc := authedAuthSvc()
	authSvc.UpdateProfileFunc = func(ctx context.Context, userID string, input models.UpdateProfileInput) (*models.User, error) {
		return nil, service.ErrInvalidInput
	}
	h := handler.NewAuthHandler(authSvc)

	c, rec := newTestContext(http.MethodPatch, "/auth/me", `{"first_name":"","last_name":"Doe"}`)
	c.Request().Header.Set("Authorization", "Bearer tok")
	require.NoError(t, middleware.RequireAuth(authSvc)(h.UpdateProfile)(c))

	assert.Equal(t, http.StatusBadRequest, rec.Code)
}
