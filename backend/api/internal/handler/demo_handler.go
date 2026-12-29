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
	// !!! DEPLOYMENT WARNING — READ BEFORE GOING LIVE BEHIND ANY REVERSE PROXY !!!
	//
	// RateLimitByIP keys its 5-per-hour bucket off echo.Context.RealIP(),
	// which — with no e.IPExtractor configured on the Echo instance (none
	// is configured as of this writing, see cmd/server/main.go) — falls
	// back to request.RemoteAddr. Behind a production reverse proxy /
	// load balancer (this app's intended deploy target), RemoteAddr is
	// the PROXY's own address for every request, not the real client's.
	// That collapses this rate limit from "5 per hour per visitor" into
	// "5 per hour, shared across every visitor on the internet" — the
	// very first handful of demo requests after a proxy restart would
	// lock everyone else out for an hour.
	//
	// Before deploying behind any reverse proxy/load balancer, you MUST
	// configure e.IPExtractor (e.g. echo.ExtractIPFromXFFHeader() or
	// echo.ExtractIPFromRealIPHeader(), scoped to the deploy platform's
	// trusted proxy IP ranges) on the Echo instance in cmd/server/main.go.
	// Do not skip this — it's silent in staging/local dev (no proxy in
	// front, RemoteAddr is already the real client) and only breaks once
	// a real proxy is in the path.
	g.POST("/auth/demo", h.StartDemo, middleware.RateLimitByIP(5, time.Hour))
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
