package handler_test

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"sibling-core/api/internal/handler"
	"sibling-core/api/internal/middleware"
	"sibling-core/api/internal/models"
	"sibling-core/api/internal/service"
	mockservice "sibling-core/api/test/mock/mock_service"
)

func deleteAccount(t *testing.T, h *handler.AccountHandler, authSvc *mockservice.MockAuthService) *httptest.ResponseRecorder {
	t.Helper()
	c, rec := newTestContext(http.MethodDelete, "/auth/me", `{"email":"jane@example.com","current_password":"pw"}`)
	c.Request().Header.Set("Authorization", "Bearer tok")
	require.NoError(t, middleware.RequireAuth(authSvc)(h.DeleteAccount)(c))
	return rec
}

func newAccountHandler(accountSvc *mockservice.MockAccountService, authSvc *mockservice.MockAuthService) *handler.AccountHandler {
	return handler.NewAccountHandler(accountSvc, authSvc, handler.NewAuthHandler(authSvc).PasswordFailures())
}

func TestAccountHandlerDeleteSuccessIs204(t *testing.T) {
	authSvc := authedAuthSvc()
	accountSvc := &mockservice.MockAccountService{
		DeleteAccountFunc: func(ctx context.Context, userID string, input models.DeleteAccountInput) error {
			assert.Equal(t, "u1", userID)
			assert.Equal(t, "jane@example.com", input.Email)
			assert.Equal(t, "pw", input.CurrentPassword)
			return nil
		},
	}

	rec := deleteAccount(t, newAccountHandler(accountSvc, authSvc), authSvc)

	assert.Equal(t, http.StatusNoContent, rec.Code)
}

func TestAccountHandlerDeleteSoleOwnerIs409WithFamilyName(t *testing.T) {
	authSvc := authedAuthSvc()
	accountSvc := &mockservice.MockAccountService{
		DeleteAccountFunc: func(ctx context.Context, userID string, input models.DeleteAccountInput) error {
			return &service.SoleOwnerError{FamilyName: "Marsh"}
		},
	}

	rec := deleteAccount(t, newAccountHandler(accountSvc, authSvc), authSvc)

	assert.Equal(t, http.StatusConflict, rec.Code)
	var body models.ErrorResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, "You're the only owner of “Marsh”. Make someone else an owner on the Family page first, then come back to delete your account.", body.Message)
}

func TestAccountHandlerDeleteQuotesTheFamilyNameAsStored(t *testing.T) {
	authSvc := authedAuthSvc()
	accountSvc := &mockservice.MockAccountService{
		DeleteAccountFunc: func(ctx context.Context, userID string, input models.DeleteAccountInput) error {
			return &service.SoleOwnerError{FamilyName: "The Ellis family"}
		},
	}

	rec := deleteAccount(t, newAccountHandler(accountSvc, authSvc), authSvc)

	var body models.ErrorResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Contains(t, body.Message, "You're the only owner of “The Ellis family”.")
	assert.NotContains(t, body.Message, "the The")
}

func TestAccountHandlerDeleteBareSoleOwnerErrorHasNamelessMessage(t *testing.T) {
	// A plain ErrSoleOwner matches errors.Is but carries no name; it must
	// not dereference a nil *SoleOwnerError.
	authSvc := authedAuthSvc()
	accountSvc := &mockservice.MockAccountService{
		DeleteAccountFunc: func(ctx context.Context, userID string, input models.DeleteAccountInput) error {
			return fmt.Errorf("wrapped: %w", service.ErrSoleOwner)
		},
	}

	rec := deleteAccount(t, newAccountHandler(accountSvc, authSvc), authSvc)

	assert.Equal(t, http.StatusConflict, rec.Code)
	var body models.ErrorResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, "You're the only owner of a family with other members. Make someone else an owner on the Family page first, then come back to delete your account.", body.Message)
}

func TestAccountHandlerDeleteWrongPasswordIs403(t *testing.T) {
	authSvc := authedAuthSvc()
	accountSvc := &mockservice.MockAccountService{
		DeleteAccountFunc: func(ctx context.Context, userID string, input models.DeleteAccountInput) error {
			return service.ErrWrongPassword
		},
	}

	rec := deleteAccount(t, newAccountHandler(accountSvc, authSvc), authSvc)

	assert.Equal(t, http.StatusForbidden, rec.Code)
	assert.Contains(t, rec.Body.String(), "That's not your current password.")
}

func TestAccountHandlerDeleteConfirmationMismatchIs400(t *testing.T) {
	authSvc := authedAuthSvc()
	accountSvc := &mockservice.MockAccountService{
		DeleteAccountFunc: func(ctx context.Context, userID string, input models.DeleteAccountInput) error {
			return service.ErrConfirmationMismatch
		},
	}

	rec := deleteAccount(t, newAccountHandler(accountSvc, authSvc), authSvc)

	assert.Equal(t, http.StatusBadRequest, rec.Code)
	assert.Contains(t, rec.Body.String(), "Type your email address exactly to confirm.")
}

func TestAccountHandlerDeleteSharesTheWrongPasswordLimiter(t *testing.T) {
	authSvc := authedAuthSvc()
	calls := 0
	accountSvc := &mockservice.MockAccountService{
		DeleteAccountFunc: func(ctx context.Context, userID string, input models.DeleteAccountInput) error {
			calls++
			return service.ErrWrongPassword
		},
	}
	h := newAccountHandler(accountSvc, authSvc)

	for i := 1; i <= 5; i++ {
		rec := deleteAccount(t, h, authSvc)
		require.Equalf(t, http.StatusForbidden, rec.Code, "attempt %d", i)
	}
	rec := deleteAccount(t, h, authSvc)

	assert.Equal(t, http.StatusTooManyRequests, rec.Code)
	assert.Equal(t, 5, calls)
}

func TestAccountHandlerDeleteOtherErrorsDoNotUseUpAttempts(t *testing.T) {
	authSvc := authedAuthSvc()
	accountSvc := &mockservice.MockAccountService{
		DeleteAccountFunc: func(ctx context.Context, userID string, input models.DeleteAccountInput) error {
			return &service.SoleOwnerError{FamilyName: "Marsh"}
		},
	}
	h := newAccountHandler(accountSvc, authSvc)

	for i := 1; i <= 8; i++ {
		rec := deleteAccount(t, h, authSvc)
		require.Equalf(t, http.StatusConflict, rec.Code, "attempt %d", i)
	}
}
