package handler

import (
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/labstack/echo/v5"

	"sibling-core/api/internal/middleware"
	"sibling-core/api/internal/models"
	"sibling-core/api/internal/service"
)

// AuthHandler exposes HTTP endpoints for sign up, login, and the current
// authenticated user.
type AuthHandler struct {
	authService service.AuthService

	// loginFailures counts wrong-password attempts per email; signupAttempts
	// counts signups per email. Both sit alongside the per-IP limits on the
	// routes, so one address can't be hammered from many IPs.
	loginFailures  *middleware.Limiter
	signupAttempts *middleware.Limiter
}

// tooManyAuthTries is the 429 message for the login and signup limits.
const tooManyAuthTries = "Too many tries for now. Take a breather and try again in a few minutes."

// NewAuthHandler constructs an AuthHandler.
func NewAuthHandler(authService service.AuthService) *AuthHandler {
	return &AuthHandler{
		authService:    authService,
		loginFailures:  middleware.NewLimiter(5, 15*time.Minute),
		signupAttempts: middleware.NewLimiter(3, time.Hour),
	}
}

// RegisterRoutes wires auth endpoints onto the given group.
func (h *AuthHandler) RegisterRoutes(g *echo.Group) {
	// The per-IP limits depend on RealIP(); see the DEPLOYMENT WARNING at the
	// top of internal/middleware/ratelimit.go before deploying behind a proxy.
	g.POST("/auth/signup", h.SignUp, middleware.RateLimitByIP(5, time.Hour, tooManyAuthTries))
	g.POST("/auth/login", h.Login, middleware.RateLimitByIP(10, 15*time.Minute, tooManyAuthTries))
	g.POST("/auth/google", h.GoogleSignIn)
	g.GET("/auth/me", h.Me, middleware.RequireAuth(h.authService))
}

// SignUp registers a new user account and returns a session token.
func (h *AuthHandler) SignUp(c *echo.Context) error {
	var req models.SignUpRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, models.ErrorResponse{Message: err.Error()})
	}

	if ok, retryAfter := h.signupAttempts.Allow(normalizeEmail(req.Email)); !ok {
		return middleware.TooManyRequests(c, tooManyAuthTries, retryAfter)
	}

	result, err := h.authService.SignUp(c.Request().Context(), models.SignUpInput{
		Email:     req.Email,
		Password:  req.Password,
		FirstName: req.FirstName,
		LastName:  req.LastName,
	})
	if err != nil {
		status, msg := mapAuthError(err)
		return c.JSON(status, models.ErrorResponse{Message: msg})
	}

	return c.JSON(http.StatusCreated, result)
}

// Login authenticates a user and returns a session token.
func (h *AuthHandler) Login(c *echo.Context) error {
	var req models.LoginRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, models.ErrorResponse{Message: err.Error()})
	}

	email := normalizeEmail(req.Email)
	if ok, retryAfter := h.loginFailures.Check(email); !ok {
		return middleware.TooManyRequests(c, tooManyAuthTries, retryAfter)
	}

	result, err := h.authService.Login(c.Request().Context(), models.LoginInput{
		Email:    req.Email,
		Password: req.Password,
	})
	if err != nil {
		if errors.Is(err, service.ErrInvalidCredentials) {
			h.loginFailures.Fail(email)
		}
		status, msg := mapAuthError(err)
		return c.JSON(status, models.ErrorResponse{Message: msg})
	}

	h.loginFailures.Reset(email)
	return c.JSON(http.StatusOK, result)
}

// GoogleSignIn verifies a Google ID token and signs the user in, creating
// an account on first sign-in.
func (h *AuthHandler) GoogleSignIn(c *echo.Context) error {
	var req models.GoogleSignInRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, models.ErrorResponse{Message: err.Error()})
	}

	result, err := h.authService.SignInWithGoogle(c.Request().Context(), req.IDToken)
	if err != nil {
		status, msg := mapAuthError(err)
		return c.JSON(status, models.ErrorResponse{Message: msg})
	}

	return c.JSON(http.StatusOK, result)
}

// Me returns the currently authenticated user, as attached by RequireAuth.
func (h *AuthHandler) Me(c *echo.Context) error {
	return c.JSON(http.StatusOK, middleware.CurrentUser(c))
}

// normalizeEmail is the key form for per-email limits, so casing and stray
// whitespace can't dodge them.
func normalizeEmail(email string) string {
	return strings.ToLower(strings.TrimSpace(email))
}

func mapAuthError(err error) (int, string) {
	switch {
	case errors.Is(err, service.ErrInvalidInput):
		return http.StatusBadRequest, err.Error()
	case errors.Is(err, service.ErrEmailTaken):
		return http.StatusConflict, err.Error()
	case errors.Is(err, service.ErrInvalidCredentials):
		return http.StatusUnauthorized, err.Error()
	case errors.Is(err, service.ErrInvalidToken):
		return http.StatusUnauthorized, err.Error()
	case errors.Is(err, service.ErrGoogleEmailUnverified):
		return http.StatusBadRequest, err.Error()
	case errors.Is(err, service.ErrNotDemo):
		return http.StatusBadRequest, err.Error()
	default:
		return http.StatusInternalServerError, "internal server error"
	}
}
