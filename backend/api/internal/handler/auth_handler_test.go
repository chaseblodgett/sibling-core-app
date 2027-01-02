package handler_test

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"
	"time"

	"github.com/labstack/echo/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"sibling-core/api/internal/handler"
	"sibling-core/api/internal/middleware"
	"sibling-core/api/internal/models"
	"sibling-core/api/internal/service"
	mockservice "sibling-core/api/test/mock/mock_service"
)

func newTestContext(method, target, body string) (*echo.Context, *httptest.ResponseRecorder) {
	e := echo.New()
	req := httptest.NewRequest(method, target, strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	return echo.NewContext(req, rec, e), rec
}

func TestAuthHandlerSignUpSuccess(t *testing.T) {
	// Use a demo user to verify the IsDemo and DemoExpiresAt fields actually
	// round-trip through the response JSON (with non-zero values, not just zero defaults).
	demoExpiry := time.Date(2026, 12, 31, 23, 59, 59, 0, time.UTC)
	authSvc := &mockservice.MockAuthService{
		SignUpFunc: func(ctx context.Context, input models.SignUpInput) (*models.AuthResponse, error) {
			assert.Equal(t, models.SignUpInput{Email: "jane@example.com", Password: "supersecret123", FirstName: "Jane", LastName: "Doe"}, input)
			return &models.AuthResponse{Token: "tok", User: &models.User{ID: "u1", Email: "jane@example.com", FirstName: "Jane", LastName: "Doe", IsDemo: true, DemoExpiresAt: &demoExpiry}}, nil
		},
	}
	h := handler.NewAuthHandler(authSvc)

	c, rec := newTestContext(http.MethodPost, "/auth/signup", `{"email":"jane@example.com","password":"supersecret123","first_name":"Jane","last_name":"Doe"}`)

	err := h.SignUp(c)

	require.NoError(t, err)
	assert.Equal(t, http.StatusCreated, rec.Code)

	var body models.AuthResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, "tok", body.Token)
	assert.Equal(t, "jane@example.com", body.User.Email)
	assert.Equal(t, true, body.User.IsDemo)
	assert.NotNil(t, body.User.DemoExpiresAt)
	assert.Equal(t, demoExpiry, *body.User.DemoExpiresAt)
}

func TestAuthHandlerSignUpBadJSON(t *testing.T) {
	authSvc := &mockservice.MockAuthService{
		SignUpFunc: func(ctx context.Context, input models.SignUpInput) (*models.AuthResponse, error) {
			t.Fatal("SignUp should not be called for malformed input")
			return nil, nil
		},
	}
	h := handler.NewAuthHandler(authSvc)

	c, rec := newTestContext(http.MethodPost, "/auth/signup", `{"email":`)

	err := h.SignUp(c)

	require.NoError(t, err)
	assert.Equal(t, http.StatusBadRequest, rec.Code)
}

func TestAuthHandlerLoginSuccess(t *testing.T) {
	authSvc := &mockservice.MockAuthService{
		LoginFunc: func(ctx context.Context, input models.LoginInput) (*models.AuthResponse, error) {
			assert.Equal(t, models.LoginInput{Email: "jane@example.com", Password: "supersecret123"}, input)
			return &models.AuthResponse{Token: "tok", User: &models.User{ID: "u1", Email: "jane@example.com", FirstName: "Jane", LastName: "Doe", IsDemo: false, DemoExpiresAt: nil}}, nil
		},
	}
	h := handler.NewAuthHandler(authSvc)

	c, rec := newTestContext(http.MethodPost, "/auth/login", `{"email":"jane@example.com","password":"supersecret123"}`)

	err := h.Login(c)

	require.NoError(t, err)
	assert.Equal(t, http.StatusOK, rec.Code)

	var body models.AuthResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, "tok", body.Token)
	assert.Equal(t, "jane@example.com", body.User.Email)
	assert.Equal(t, false, body.User.IsDemo)
	assert.Nil(t, body.User.DemoExpiresAt)
}

func TestAuthHandlerLoginInvalidCredentials(t *testing.T) {
	authSvc := &mockservice.MockAuthService{
		LoginFunc: func(ctx context.Context, input models.LoginInput) (*models.AuthResponse, error) {
			assert.Equal(t, models.LoginInput{Email: "jane@example.com", Password: "wrong"}, input)
			return nil, service.ErrInvalidCredentials
		},
	}
	h := handler.NewAuthHandler(authSvc)

	c, rec := newTestContext(http.MethodPost, "/auth/login", `{"email":"jane@example.com","password":"wrong"}`)

	err := h.Login(c)

	require.NoError(t, err)
	assert.Equal(t, http.StatusUnauthorized, rec.Code)
}

const tooManyTries = "Too many tries for now. Take a breather and try again in a few minutes."

// loginFrom posts a login from remoteAddr and returns the recorder.
func loginFrom(t *testing.T, h *handler.AuthHandler, remoteAddr, email, password string) *httptest.ResponseRecorder {
	t.Helper()
	c, rec := newTestContext(http.MethodPost, "/auth/login", `{"email":"`+email+`","password":"`+password+`"}`)
	c.Request().RemoteAddr = remoteAddr
	require.NoError(t, h.Login(c))
	return rec
}

func TestAuthHandlerLoginLocksOutEmailAfterFiveFailures(t *testing.T) {
	authSvc := &mockservice.MockAuthService{
		LoginFunc: func(ctx context.Context, input models.LoginInput) (*models.AuthResponse, error) {
			return nil, service.ErrInvalidCredentials
		},
	}
	h := handler.NewAuthHandler(authSvc)

	for i := 1; i <= 5; i++ {
		rec := loginFrom(t, h, "10.0.0."+strconv.Itoa(i)+":1", "jane@example.com", "wrong")
		assert.Equalf(t, http.StatusUnauthorized, rec.Code, "failure %d", i)
	}

	// The 6th attempt is refused, even from an IP that hasn't tried before
	// and with the email written differently.
	rec := loginFrom(t, h, "10.0.1.1:1", " Jane@Example.com ", "wrong")
	assert.Equal(t, http.StatusTooManyRequests, rec.Code)
	assert.NotEmpty(t, rec.Header().Get("Retry-After"))

	var body models.ErrorResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, tooManyTries, body.Message)
	assert.Positive(t, body.RetryAfterSeconds)

	// Another email is unaffected.
	rec = loginFrom(t, h, "10.0.1.1:1", "other@example.com", "wrong")
	assert.Equal(t, http.StatusUnauthorized, rec.Code)
}

func TestAuthHandlerLoginSuccessResetsFailureCount(t *testing.T) {
	password := "wrong"
	authSvc := &mockservice.MockAuthService{
		LoginFunc: func(ctx context.Context, input models.LoginInput) (*models.AuthResponse, error) {
			if input.Password != "right" {
				return nil, service.ErrInvalidCredentials
			}
			return &models.AuthResponse{Token: "tok", User: &models.User{ID: "u1"}}, nil
		},
	}
	h := handler.NewAuthHandler(authSvc)

	for i := 0; i < 4; i++ {
		rec := loginFrom(t, h, "10.0.0.1:1", "jane@example.com", password)
		require.Equal(t, http.StatusUnauthorized, rec.Code)
	}
	rec := loginFrom(t, h, "10.0.0.1:1", "jane@example.com", "right")
	require.Equal(t, http.StatusOK, rec.Code)

	// With the counter reset, five more wrong tries are allowed again.
	for i := 0; i < 5; i++ {
		rec := loginFrom(t, h, "10.0.0.1:1", "jane@example.com", password)
		assert.Equalf(t, http.StatusUnauthorized, rec.Code, "failure %d after reset", i+1)
	}
	rec = loginFrom(t, h, "10.0.0.1:1", "jane@example.com", password)
	assert.Equal(t, http.StatusTooManyRequests, rec.Code)
}

func TestAuthHandlerLoginOtherErrorsDoNotCountAsFailures(t *testing.T) {
	authSvc := &mockservice.MockAuthService{
		LoginFunc: func(ctx context.Context, input models.LoginInput) (*models.AuthResponse, error) {
			return nil, errors.New("database down")
		},
	}
	h := handler.NewAuthHandler(authSvc)

	for i := 0; i < 8; i++ {
		rec := loginFrom(t, h, "10.0.0.1:1", "jane@example.com", "x")
		require.Equal(t, http.StatusInternalServerError, rec.Code)
	}
}

func TestAuthHandlerSignUpLimitsPerEmail(t *testing.T) {
	authSvc := &mockservice.MockAuthService{
		SignUpFunc: func(ctx context.Context, input models.SignUpInput) (*models.AuthResponse, error) {
			return nil, service.ErrEmailTaken
		},
	}
	h := handler.NewAuthHandler(authSvc)

	signUp := func(remoteAddr, email string) *httptest.ResponseRecorder {
		c, rec := newTestContext(http.MethodPost, "/auth/signup", `{"email":"`+email+`","password":"supersecret123","first_name":"J","last_name":"D"}`)
		c.Request().RemoteAddr = remoteAddr
		require.NoError(t, h.SignUp(c))
		return rec
	}

	for i := 1; i <= 3; i++ {
		rec := signUp("10.0.0."+strconv.Itoa(i)+":1", "jane@example.com")
		assert.Equalf(t, http.StatusConflict, rec.Code, "signup %d reaches the service", i)
	}

	rec := signUp("10.0.2.1:1", "JANE@example.com")
	assert.Equal(t, http.StatusTooManyRequests, rec.Code)
	assert.NotEmpty(t, rec.Header().Get("Retry-After"))

	var body models.ErrorResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, tooManyTries, body.Message)
	assert.Positive(t, body.RetryAfterSeconds)

	rec = signUp("10.0.2.1:1", "other@example.com")
	assert.Equal(t, http.StatusConflict, rec.Code, "another email has its own quota")
}

func TestAuthHandlerGoogleSignInSuccess(t *testing.T) {
	authSvc := &mockservice.MockAuthService{
		SignInWithGoogleFunc: func(ctx context.Context, idToken string) (*models.AuthResponse, error) {
			assert.Equal(t, "a-google-id-token", idToken)
			return &models.AuthResponse{Token: "tok", User: &models.User{ID: "u1", Email: "jane@example.com", FirstName: "Jane", LastName: "Doe", IsDemo: false, DemoExpiresAt: nil}}, nil
		},
	}
	h := handler.NewAuthHandler(authSvc)

	c, rec := newTestContext(http.MethodPost, "/auth/google", `{"id_token":"a-google-id-token"}`)

	err := h.GoogleSignIn(c)

	require.NoError(t, err)
	assert.Equal(t, http.StatusOK, rec.Code)

	var body models.AuthResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, "tok", body.Token)
	assert.Equal(t, false, body.User.IsDemo)
	assert.Nil(t, body.User.DemoExpiresAt)
}

func TestAuthHandlerGoogleSignInInvalidToken(t *testing.T) {
	authSvc := &mockservice.MockAuthService{
		SignInWithGoogleFunc: func(ctx context.Context, idToken string) (*models.AuthResponse, error) {
			return nil, service.ErrInvalidToken
		},
	}
	h := handler.NewAuthHandler(authSvc)

	c, rec := newTestContext(http.MethodPost, "/auth/google", `{"id_token":"bad"}`)

	err := h.GoogleSignIn(c)

	require.NoError(t, err)
	assert.Equal(t, http.StatusUnauthorized, rec.Code)
}

func TestAuthHandlerMeWithMiddleware(t *testing.T) {
	user := &models.User{ID: "u1", Email: "jane@example.com", FirstName: "Jane", LastName: "Doe", IsDemo: false, DemoExpiresAt: nil}
	authSvc := &mockservice.MockAuthService{
		ValidateTokenFunc: func(ctx context.Context, token string) (*models.User, error) {
			assert.Equal(t, "valid-token", token)
			return user, nil
		},
	}
	h := handler.NewAuthHandler(authSvc)

	e := echo.New()
	req := httptest.NewRequest(http.MethodGet, "/auth/me", nil)
	req.Header.Set("Authorization", "Bearer valid-token")
	rec := httptest.NewRecorder()
	c := echo.NewContext(req, rec, e)

	wrapped := middleware.RequireAuth(authSvc)(h.Me)
	err := wrapped(c)

	require.NoError(t, err)
	assert.Equal(t, http.StatusOK, rec.Code)

	var body models.User
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, user.ID, body.ID)
	assert.Equal(t, false, body.IsDemo)
	assert.Nil(t, body.DemoExpiresAt)
}

func TestAuthHandlerMeMissingToken(t *testing.T) {
	authSvc := &mockservice.MockAuthService{
		ValidateTokenFunc: func(ctx context.Context, token string) (*models.User, error) {
			t.Fatal("ValidateToken should not be called without a token")
			return nil, nil
		},
	}
	h := handler.NewAuthHandler(authSvc)

	e := echo.New()
	req := httptest.NewRequest(http.MethodGet, "/auth/me", nil)
	rec := httptest.NewRecorder()
	c := echo.NewContext(req, rec, e)

	wrapped := middleware.RequireAuth(authSvc)(h.Me)
	err := wrapped(c)

	require.NoError(t, err)
	assert.Equal(t, http.StatusUnauthorized, rec.Code)
}
