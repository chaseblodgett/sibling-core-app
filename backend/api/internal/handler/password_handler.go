package handler

import (
	"context"
	"log"
	"net/http"
	"runtime/debug"
	"time"

	"github.com/labstack/echo/v5"

	"sibling-core/api/internal/middleware"
	"sibling-core/api/internal/models"
	"sibling-core/api/internal/service"
)

// forgotPasswordMessage is the only answer /auth/password/forgot ever gives,
// so the response can't reveal whether an address has an account.
const forgotPasswordMessage = "If there's a Caretree account for that address, a reset link is on its way."

// PasswordHandler exposes the forgot-password and reset-password endpoints.
type PasswordHandler struct {
	resetService service.PasswordResetService

	// forgotAttempts counts forgot requests per email, so one inbox can't be
	// flooded from many IPs. Hitting it is silent: the response is unchanged.
	forgotAttempts *middleware.Limiter
	// loginFailures is AuthHandler's per-email login limiter. A successful
	// reset clears it, so someone locked out by an attacker's guesses can
	// sign in with the new password straight away.
	loginFailures *middleware.Limiter
	// runAsync runs the token and mail work off the request. It is a field
	// so tests can run it synchronously.
	runAsync func(func())
}

// NewPasswordHandler constructs a PasswordHandler. loginFailures is the
// login route's per-email limiter (AuthHandler.LoginFailures).
func NewPasswordHandler(resetService service.PasswordResetService, loginFailures *middleware.Limiter) *PasswordHandler {
	return &PasswordHandler{
		resetService:   resetService,
		forgotAttempts: middleware.NewLimiter(3, time.Hour),
		loginFailures:  loginFailures,
		runAsync:       func(f func()) { go f() },
	}
}

// SetRunAsync replaces how background work is started; tests pass a function
// that runs it inline.
func (h *PasswordHandler) SetRunAsync(run func(func())) {
	h.runAsync = run
}

// RegisterRoutes wires the password reset endpoints onto the given group.
func (h *PasswordHandler) RegisterRoutes(g *echo.Group) {
	// The per-IP limits depend on RealIP(); see the DEPLOYMENT WARNING at the
	// top of internal/middleware/ratelimit.go before deploying behind a proxy.
	g.POST("/auth/password/forgot", h.Forgot, middleware.RateLimitByIP(5, time.Hour, tooManyAuthTries))
	g.POST("/auth/password/reset", h.Reset, middleware.RateLimitByIP(10, time.Hour, tooManyAuthTries))
}

// Forgot starts a password reset. It answers 202 with the same body however
// the request goes (unknown address, throttled, malformed), and does the work
// in the background so response time doesn't give the answer away either.
func (h *PasswordHandler) Forgot(c *echo.Context) error {
	accepted := func() error {
		return c.JSON(http.StatusAccepted, models.MessageResponse{Message: forgotPasswordMessage})
	}

	var req models.ForgotPasswordRequest
	if err := c.Bind(&req); err != nil {
		return accepted()
	}
	email := normalizeEmail(req.Email)
	if email == "" {
		return accepted()
	}
	if ok, _ := h.forgotAttempts.Allow(email); !ok {
		return accepted()
	}

	// The request context is cancelled once the response is written.
	ctx, cancel := context.WithTimeout(context.WithoutCancel(c.Request().Context()), 15*time.Second)
	h.runAsync(func() {
		defer cancel()
		// Echo's Recover middleware only covers the request goroutine, so a
		// panic here would take the whole server down.
		defer func() {
			if r := recover(); r != nil {
				log.Printf("password reset request panicked: %v\n%s", r, debug.Stack())
			}
		}()
		if err := h.resetService.RequestReset(ctx, email); err != nil {
			log.Printf("password reset request failed: %v", err)
		}
	})
	return accepted()
}

// Reset spends a reset token and sets a new password. A bad token answers
// 400, never 401, so the client doesn't treat it as a dropped session.
func (h *PasswordHandler) Reset(c *echo.Context) error {
	var req models.ResetPasswordRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, models.ErrorResponse{Message: err.Error()})
	}

	email, err := h.resetService.ResetPassword(c.Request().Context(), req.Token, req.Password)
	if err != nil {
		status, msg := mapAuthError(err)
		return c.JSON(status, models.ErrorResponse{Message: msg})
	}
	h.loginFailures.Reset(normalizeEmail(email))
	return c.NoContent(http.StatusNoContent)
}
