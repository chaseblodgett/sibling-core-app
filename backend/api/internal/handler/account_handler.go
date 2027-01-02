package handler

import (
	"errors"
	"net/http"

	"github.com/labstack/echo/v5"

	"sibling-core/api/internal/middleware"
	"sibling-core/api/internal/models"
	"sibling-core/api/internal/service"
)

// AccountHandler exposes account-level endpoints such as deletion.
type AccountHandler struct {
	accountService service.AccountService
	authService    service.AuthService
	// passwordFailures is the per-user wrong-password limiter shared with
	// change-password (AuthHandler.PasswordFailures).
	passwordFailures *middleware.Limiter
}

// NewAccountHandler constructs an AccountHandler.
func NewAccountHandler(accountService service.AccountService, authService service.AuthService, passwordFailures *middleware.Limiter) *AccountHandler {
	return &AccountHandler{accountService: accountService, authService: authService, passwordFailures: passwordFailures}
}

// RegisterRoutes wires the account endpoints onto the given group.
func (h *AccountHandler) RegisterRoutes(g *echo.Group) {
	g.DELETE("/auth/me", h.DeleteAccount, middleware.RequireAuth(h.authService))
}

// DeleteAccount permanently deletes the current user's account. A wrong
// password answers 403, never 401, so the client doesn't treat it as a
// dropped session.
func (h *AccountHandler) DeleteAccount(c *echo.Context) error {
	var req models.DeleteAccountRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, models.ErrorResponse{Message: err.Error()})
	}

	// Same reserve-then-refund pattern as change-password: only a wrong
	// password keeps its slot.
	userID := middleware.CurrentUser(c).ID
	if ok, retryAfter := h.passwordFailures.Allow(userID); !ok {
		return middleware.TooManyRequests(c, tooManyAuthTries, retryAfter)
	}

	err := h.accountService.DeleteAccount(c.Request().Context(), userID, models.DeleteAccountInput{
		Email:           req.Email,
		CurrentPassword: req.CurrentPassword,
	})
	if err != nil {
		if !errors.Is(err, service.ErrWrongPassword) {
			h.passwordFailures.Refund(userID)
		}
		status, msg := mapAuthError(err)
		return c.JSON(status, models.ErrorResponse{Message: msg})
	}

	h.passwordFailures.Reset(userID)
	return c.NoContent(http.StatusNoContent)
}
