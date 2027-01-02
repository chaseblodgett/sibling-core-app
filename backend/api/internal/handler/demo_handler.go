package handler

import (
	"net/http"
	"time"

	"github.com/labstack/echo/v5"

	"sibling-core/api/internal/middleware"
	"sibling-core/api/internal/models"
	"sibling-core/api/internal/service"
)

// DemoHandler exposes HTTP endpoints for starting a demo session and
// converting a demo account into a permanent one.
type DemoHandler struct {
	demoService service.DemoService
	authService service.AuthService
}

// NewDemoHandler constructs a DemoHandler.
func NewDemoHandler(demoService service.DemoService, authService service.AuthService) *DemoHandler {
	return &DemoHandler{demoService: demoService, authService: authService}
}

// RegisterRoutes wires demo endpoints onto the given group. StartDemo is
// public but rate-limited per IP to discourage abuse of the seeding job;
// ConvertDemo requires the caller to already be authenticated as the demo
// account being converted.
func (h *DemoHandler) RegisterRoutes(g *echo.Group) {
	// The per-IP limit depends on RealIP(); see the DEPLOYMENT WARNING at the
	// top of internal/middleware/ratelimit.go before deploying behind a proxy.
	g.POST("/auth/demo", h.StartDemo, middleware.RateLimitByIP(5, time.Hour, "Too many demo requests from this network. Try again later."))
	g.POST("/auth/demo/convert", h.ConvertDemo, middleware.RequireAuth(h.authService))
}

// StartDemo seeds a fresh demo family and logs the visitor in as its
// primary sibling.
func (h *DemoHandler) StartDemo(c *echo.Context) error {
	result, err := h.demoService.StartDemo(c.Request().Context())
	if err != nil {
		status, msg := mapAuthError(err)
		return c.JSON(status, models.ErrorResponse{Message: msg})
	}

	return c.JSON(http.StatusCreated, result)
}

// ConvertDemo turns the authenticated demo account into a permanent one.
func (h *DemoHandler) ConvertDemo(c *echo.Context) error {
	var req models.ConvertDemoRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, models.ErrorResponse{Message: err.Error()})
	}

	userID := middleware.CurrentUser(c).ID
	result, err := h.demoService.ConvertDemo(c.Request().Context(), userID, service.ConvertDemoInput{
		Email:     req.Email,
		Password:  req.Password,
		FirstName: req.FirstName,
		LastName:  req.LastName,
	})
	if err != nil {
		status, msg := mapAuthError(err)
		return c.JSON(status, models.ErrorResponse{Message: msg})
	}

	return c.JSON(http.StatusOK, result)
}
