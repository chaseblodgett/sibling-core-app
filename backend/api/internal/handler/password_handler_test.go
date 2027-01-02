package handler_test

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"sibling-core/api/internal/handler"
	"sibling-core/api/internal/service"
	mockservice "sibling-core/api/test/mock/mock_service"
)

func newPasswordHandler(svc *mockservice.MockPasswordResetService) *handler.PasswordHandler {
	h := handler.NewPasswordHandler(svc)
	h.SetRunAsync(func(f func()) { f() })
	return h
}

func forgot(t *testing.T, h *handler.PasswordHandler, body string) *httptest.ResponseRecorder {
	t.Helper()
	c, rec := newTestContext(http.MethodPost, "/auth/password/forgot", body)
	require.NoError(t, h.Forgot(c))
	return rec
}

func TestPasswordHandlerForgotAnswersIdenticallyEveryTime(t *testing.T) {
	var requested []string
	svc := &mockservice.MockPasswordResetService{
		RequestResetFunc: func(ctx context.Context, email string) error {
			requested = append(requested, email)
			if email == "known@example.com" {
				return nil
			}
			return service.ErrInvalidInput // even a failing lookup must not show
		},
	}
	h := newPasswordHandler(svc)

	known := forgot(t, h, `{"email":"Known@Example.com"}`)
	unknown := forgot(t, h, `{"email":"nobody@example.com"}`)
	malformed := forgot(t, h, `{not json`)
	empty := forgot(t, h, `{}`)

	// Three more for the same address: the 4th in total is throttled.
	for i := 0; i < 2; i++ {
		forgot(t, h, `{"email":"known@example.com"}`)
	}
	throttled := forgot(t, h, `{"email":"known@example.com"}`)

	for name, rec := range map[string]*httptest.ResponseRecorder{
		"unknown": unknown, "malformed": malformed, "empty": empty, "throttled": throttled,
	} {
		assert.Equal(t, http.StatusAccepted, rec.Code, name)
		assert.Equal(t, known.Body.String(), rec.Body.String(), name)
	}
	assert.Equal(t, http.StatusAccepted, known.Code)
	assert.JSONEq(t, `{"message":"If there's a Caretree account for that address, a reset link is on its way."}`, known.Body.String())

	// The throttled request skipped the work.
	assert.Equal(t, []string{"known@example.com", "nobody@example.com", "known@example.com", "known@example.com"}, requested)
}

func TestPasswordHandlerResetSuccessIs204(t *testing.T) {
	svc := &mockservice.MockPasswordResetService{
		ResetPasswordFunc: func(ctx context.Context, rawToken, newPassword string) error {
			assert.Equal(t, "tok", rawToken)
			assert.Equal(t, "a-new-password", newPassword)
			return nil
		},
	}
	h := newPasswordHandler(svc)

	c, rec := newTestContext(http.MethodPost, "/auth/password/reset", `{"token":"tok","password":"a-new-password"}`)
	require.NoError(t, h.Reset(c))

	assert.Equal(t, http.StatusNoContent, rec.Code)
	assert.Empty(t, rec.Body.String())
}

func TestPasswordHandlerResetBadTokenIs400Not401(t *testing.T) {
	svc := &mockservice.MockPasswordResetService{
		ResetPasswordFunc: func(ctx context.Context, rawToken, newPassword string) error {
			return service.ErrResetTokenInvalid
		},
	}
	h := newPasswordHandler(svc)

	c, rec := newTestContext(http.MethodPost, "/auth/password/reset", `{"token":"bad","password":"a-new-password"}`)
	require.NoError(t, h.Reset(c))

	assert.Equal(t, http.StatusBadRequest, rec.Code)
	assert.JSONEq(t, `{"message":"This reset link has expired or was already used. Ask for a new one."}`, rec.Body.String())
}

func TestPasswordHandlerForgotSurvivesPanickingRequestReset(t *testing.T) {
	svc := &mockservice.MockPasswordResetService{
		RequestResetFunc: func(ctx context.Context, email string) error {
			panic("mailer exploded")
		},
	}
	h := newPasswordHandler(svc) // runAsync runs inline, so an escaped panic would fail the test

	var rec *httptest.ResponseRecorder
	require.NotPanics(t, func() { rec = forgot(t, h, `{"email":"known@example.com"}`) })
	assert.Equal(t, http.StatusAccepted, rec.Code)
}
