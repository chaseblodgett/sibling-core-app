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
	// passwordFailures counts wrong current-password attempts per user id,
	// shared by change-password and account deletion.
	passwordFailures *middleware.Limiter
}

// tooManyAuthTries is the 429 message for the login, signup, Google and
// password reset limits.
const tooManyAuthTries = "Too many tries for now. Take a breather and try again in a few minutes."

// NewAuthHandler constructs an AuthHandler.
func NewAuthHandler(authService service.AuthService) *AuthHandler {
	return &AuthHandler{
		authService:      authService,
		loginFailures:    middleware.NewLimiter(5, 15*time.Minute),
		signupAttempts:   middleware.NewLimiter(3, time.Hour),
		passwordFailures: middleware.NewLimiter(5, 15*time.Minute),
	}
}

// LoginFailures is the per-email login limiter, exposed so a successful
// password reset can lift a lockout on that address.
func (h *AuthHandler) LoginFailures() *middleware.Limiter {
	return h.loginFailures
}

// PasswordFailures is the per-user wrong-password limiter, exposed so the
// account deletion route shares the same budget as change-password.
func (h *AuthHandler) PasswordFailures() *middleware.Limiter {
	return h.passwordFailures
}

// RegisterRoutes wires auth endpoints onto the given group.
func (h *AuthHandler) RegisterRoutes(g *echo.Group) {
	// The per-IP limits depend on RealIP(); see the DEPLOYMENT WARNING at the
	// top of internal/middleware/ratelimit.go before deploying behind a proxy.
	g.POST("/auth/signup", h.SignUp, middleware.RateLimitByIP(5, time.Hour, tooManyAuthTries))
	g.POST("/auth/login", h.Login, middleware.RateLimitByIP(10, 15*time.Minute, tooManyAuthTries))
	g.POST("/auth/google", h.GoogleSignIn, middleware.RateLimitByIP(10, 15*time.Minute, tooManyAuthTries))
	g.GET("/auth/me", h.Me, middleware.RequireAuth(h.authService))
	g.PATCH("/auth/me", h.UpdateProfile, middleware.RequireAuth(h.authService))
	g.POST("/auth/me/password", h.ChangePassword, middleware.RequireAuth(h.authService))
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
	// Reserve an attempt atomically before the (slow) bcrypt check, so
	// parallel guesses can't all slip past a Check-then-Fail gap. A success
	// clears the count; an error that isn't a wrong password gives the slot
	// back.
	if ok, retryAfter := h.loginFailures.Allow(email); !ok {
		return middleware.TooManyRequests(c, tooManyAuthTries, retryAfter)
	}

	result, err := h.authService.Login(c.Request().Context(), models.LoginInput{
		Email:    req.Email,
		Password: req.Password,
	})
	if err != nil {
		if !errors.Is(err, service.ErrInvalidCredentials) {
			h.loginFailures.Refund(email)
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

// UpdateProfile edits the current user's name and avatar color.
func (h *AuthHandler) UpdateProfile(c *echo.Context) error {
	var req models.UpdateProfileRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, models.ErrorResponse{Message: err.Error()})
	}

	user, err := h.authService.UpdateProfile(c.Request().Context(), middleware.CurrentUser(c).ID, models.UpdateProfileInput{
		FirstName:   req.FirstName,
		LastName:    req.LastName,
		AvatarColor: req.AvatarColor,
	})
	if err != nil {
		status, msg := mapAuthError(err)
		return c.JSON(status, models.ErrorResponse{Message: msg})
	}
	return c.JSON(http.StatusOK, user)
}

// ChangePassword sets a new password for the current user and returns a
// fresh token (the change invalidates the old ones). Wrong current
// passwords answer 403, never 401, so the client doesn't drop the session.
func (h *AuthHandler) ChangePassword(c *echo.Context) error {
	var req models.ChangePasswordRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, models.ErrorResponse{Message: err.Error()})
	}

	// Reserve a slot up front (atomic under parallel requests). Only a wrong
	// password should use it up, so anything else (demo refusal, a weak new
	// password, a database error) hands it back; success clears the count.
	userID := middleware.CurrentUser(c).ID
	if ok, retryAfter := h.passwordFailures.Allow(userID); !ok {
		return middleware.TooManyRequests(c, tooManyAuthTries, retryAfter)
	}

	result, err := h.authService.ChangePassword(c.Request().Context(), userID, req.CurrentPassword, req.NewPassword)
	if err != nil {
		if !errors.Is(err, service.ErrWrongPassword) {
			h.passwordFailures.Refund(userID)
		}
		status, msg := mapAuthError(err)
		return c.JSON(status, models.ErrorResponse{Message: msg})
	}

	h.passwordFailures.Reset(userID)
	return c.JSON(http.StatusOK, result)
}

// normalizeEmail is the key form for per-email limits, so casing and stray
// whitespace can't dodge them.
func normalizeEmail(email string) string {
	return strings.ToLower(strings.TrimSpace(email))
}

// soleOwnerMessage names the blocking family in quotes, as the invite email
// does, so a stored name like "The Ellis family" reads naturally. A bare
// ErrSoleOwner (no name to quote) gets the nameless sentence.
func soleOwnerMessage(err error) string {
	const next = "Make someone else an owner on the Family page first, then come back to delete your account."
	var soleOwner *service.SoleOwnerError
	if errors.As(err, &soleOwner) && soleOwner != nil {
		if name := strings.TrimSpace(soleOwner.FamilyName); name != "" {
			return "You're the only owner of \u201c" + name + "\u201d. " + next
		}
	}
	return "You're the only owner of a family with other members. " + next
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
	case errors.Is(err, service.ErrWrongPassword):
		return http.StatusForbidden, "That's not your current password."
	case errors.Is(err, service.ErrDemoAccount):
		return http.StatusForbidden, "The demo account can't change its password or be deleted. Create your own account to do that."
	case errors.Is(err, service.ErrSoleOwner):
		return http.StatusConflict, soleOwnerMessage(err)
	case errors.Is(err, service.ErrConfirmationMismatch):
		return http.StatusBadRequest, "Type your email address exactly to confirm."
	case errors.Is(err, service.ErrResetTokenInvalid):
		return http.StatusBadRequest, "This reset link has expired or was already used. Ask for a new one."
	case errors.Is(err, service.ErrNotDemo):
		return http.StatusBadRequest, err.Error()
	default:
		return http.StatusInternalServerError, "internal server error"
	}
}
