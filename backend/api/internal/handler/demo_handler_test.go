package handler_test

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/labstack/echo/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"sibling-core/api/internal/handler"
	"sibling-core/api/internal/middleware"
	"sibling-core/api/internal/models"
	"sibling-core/api/internal/service"
	mockservice "sibling-core/api/test/mock/mock_service"
)

// newAuthedDemoContext is newTestContext (defined in auth_handler_test.go,
// same package) plus an optional Authorization header, for exercising
// ConvertDemo's RequireAuth-wrapped route the same way
// TestAuthHandlerMeWithMiddleware/TestAuthHandlerMeMissingToken do.
func newAuthedDemoContext(method, target, body, token string) (*echo.Context, *httptest.ResponseRecorder) {
	e := echo.New()
	req := httptest.NewRequest(method, target, strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	rec := httptest.NewRecorder()
	return echo.NewContext(req, rec, e), rec
}

func TestDemoHandlerStartDemoSuccess(t *testing.T) {
	demoSvc := &mockservice.MockDemoService{
		StartDemoFunc: func(ctx context.Context) (*models.AuthResponse, error) {
			return &models.AuthResponse{
				Token: "tok",
				User:  &models.User{ID: "u1", Email: "demo-daniel-abc123@demo.caretree.app", FirstName: "Daniel", LastName: "Marsh", IsDemo: true},
			}, nil
		},
	}
	h := handler.NewDemoHandler(demoSvc, &mockservice.MockAuthService{})

	c, rec := newTestContext(http.MethodPost, "/auth/demo", "")

	err := h.StartDemo(c)

	require.NoError(t, err)
	assert.Equal(t, http.StatusCreated, rec.Code)

	var body models.AuthResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, "tok", body.Token)
	assert.Equal(t, "Daniel", body.User.FirstName)
	assert.True(t, body.User.IsDemo)
}

func TestDemoHandlerStartDemoServiceError(t *testing.T) {
	demoSvc := &mockservice.MockDemoService{
		StartDemoFunc: func(ctx context.Context) (*models.AuthResponse, error) {
			return nil, errors.New("boom: seeding failed")
		},
	}
	h := handler.NewDemoHandler(demoSvc, &mockservice.MockAuthService{})

	c, rec := newTestContext(http.MethodPost, "/auth/demo", "")

	err := h.StartDemo(c)

	require.NoError(t, err)
	// mapAuthError's default case: an error it doesn't recognize maps to 500.
	assert.Equal(t, http.StatusInternalServerError, rec.Code)
}

func TestDemoHandlerConvertDemoMissingAuth(t *testing.T) {
	demoSvc := &mockservice.MockDemoService{
		ConvertDemoFunc: func(ctx context.Context, userID string, input service.ConvertDemoInput) (*models.AuthResponse, error) {
			t.Fatal("ConvertDemo should not be called when the caller isn't authenticated")
			return nil, nil
		},
	}
	authSvc := &mockservice.MockAuthService{
		ValidateTokenFunc: func(ctx context.Context, token string) (*models.User, error) {
			t.Fatal("ValidateToken should not be called without a token")
			return nil, nil
		},
	}
	h := handler.NewDemoHandler(demoSvc, authSvc)

	// No Authorization header at all — RequireAuth should reject before the
	// handler (and therefore DemoService.ConvertDemo) ever runs.
	c, rec := newAuthedDemoContext(http.MethodPost, "/auth/demo/convert",
		`{"email":"jane@example.com","password":"supersecret123","first_name":"Jane","last_name":"Doe"}`, "")

	wrapped := middleware.RequireAuth(authSvc)(h.ConvertDemo)
	err := wrapped(c)

	require.NoError(t, err)
	assert.Equal(t, http.StatusUnauthorized, rec.Code)
}

func TestDemoHandlerConvertDemoNotDemo(t *testing.T) {
	user := &models.User{ID: "u1", Email: "demo-daniel-abc123@demo.caretree.app", IsDemo: false}
	demoSvc := &mockservice.MockDemoService{
		ConvertDemoFunc: func(ctx context.Context, userID string, input service.ConvertDemoInput) (*models.AuthResponse, error) {
			assert.Equal(t, "u1", userID)
			return nil, service.ErrNotDemo
		},
	}
	authSvc := &mockservice.MockAuthService{
		ValidateTokenFunc: func(ctx context.Context, token string) (*models.User, error) {
			assert.Equal(t, "valid-token", token)
			return user, nil
		},
	}
	h := handler.NewDemoHandler(demoSvc, authSvc)

	c, rec := newAuthedDemoContext(http.MethodPost, "/auth/demo/convert",
		`{"email":"jane@example.com","password":"supersecret123","first_name":"Jane","last_name":"Doe"}`, "valid-token")

	wrapped := middleware.RequireAuth(authSvc)(h.ConvertDemo)
	err := wrapped(c)

	require.NoError(t, err)
	assert.Equal(t, http.StatusBadRequest, rec.Code)
}

func TestDemoHandlerConvertDemoSuccess(t *testing.T) {
	user := &models.User{ID: "u1", Email: "demo-daniel-abc123@demo.caretree.app", IsDemo: true}
	demoSvc := &mockservice.MockDemoService{
		ConvertDemoFunc: func(ctx context.Context, userID string, input service.ConvertDemoInput) (*models.AuthResponse, error) {
			assert.Equal(t, "u1", userID)
			assert.Equal(t, service.ConvertDemoInput{
				Email: "jane@example.com", Password: "supersecret123", FirstName: "Jane", LastName: "Doe",
			}, input)
			return &models.AuthResponse{
				Token: "tok2",
				User:  &models.User{ID: "u1", Email: "jane@example.com", FirstName: "Jane", LastName: "Doe", IsDemo: false},
			}, nil
		},
	}
	authSvc := &mockservice.MockAuthService{
		ValidateTokenFunc: func(ctx context.Context, token string) (*models.User, error) {
			assert.Equal(t, "valid-token", token)
			return user, nil
		},
	}
	h := handler.NewDemoHandler(demoSvc, authSvc)

	c, rec := newAuthedDemoContext(http.MethodPost, "/auth/demo/convert",
		`{"email":"jane@example.com","password":"supersecret123","first_name":"Jane","last_name":"Doe"}`, "valid-token")

	wrapped := middleware.RequireAuth(authSvc)(h.ConvertDemo)
	err := wrapped(c)

	require.NoError(t, err)
	assert.Equal(t, http.StatusOK, rec.Code)

	var body models.AuthResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, "tok2", body.Token)
	assert.Equal(t, "jane@example.com", body.User.Email)
	assert.False(t, body.User.IsDemo)
}
