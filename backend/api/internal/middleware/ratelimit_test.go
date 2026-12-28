package middleware_test

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/labstack/echo/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"sibling-core/api/internal/middleware"
)

// newRateLimitContext builds a bare Echo context for a POST to some
// rate-limited route, from remoteAddr (host:port, as net/http populates
// Request.RemoteAddr) — c.RealIP() falls back to splitting RemoteAddr
// when no custom IPExtractor is configured, which is the case for a plain
// echo.New() here, exactly as in production (see DemoHandler.RegisterRoutes).
func newRateLimitContext(remoteAddr string) (*echo.Context, *httptest.ResponseRecorder) {
	e := echo.New()
	req := httptest.NewRequest(http.MethodPost, "/auth/demo", nil)
	req.RemoteAddr = remoteAddr
	rec := httptest.NewRecorder()
	return echo.NewContext(req, rec, e), rec
}

func okHandler(c *echo.Context) error {
	return c.NoContent(http.StatusOK)
}

func TestRateLimitByIPAllowsUnderLimit(t *testing.T) {
	limited := middleware.RateLimitByIP(3, time.Minute)(okHandler)

	for i := 1; i <= 3; i++ {
		c, rec := newRateLimitContext("1.2.3.4:1111")
		err := limited(c)
		require.NoError(t, err)
		assert.Equalf(t, http.StatusOK, rec.Code, "request %d (under the limit of 3) should pass through", i)
	}
}

func TestRateLimitByIPBlocksOverLimit(t *testing.T) {
	const limit = 3
	limited := middleware.RateLimitByIP(limit, time.Minute)(okHandler)

	for i := 1; i <= limit; i++ {
		c, rec := newRateLimitContext("5.6.7.8:2222")
		err := limited(c)
		require.NoError(t, err)
		assert.Equalf(t, http.StatusOK, rec.Code, "request %d (at the limit) should pass through", i)
	}

	// The (limit+1)'th request from the same IP within the window is blocked.
	c, rec := newRateLimitContext("5.6.7.8:2222")
	err := limited(c)
	require.NoError(t, err)
	assert.Equal(t, http.StatusTooManyRequests, rec.Code)
}

func TestRateLimitByIPResetsAfterWindow(t *testing.T) {
	// ratelimit.go calls time.Now() directly — there's no injectable clock —
	// so the only way to exercise a real window reset is a very short window
	// plus an actual sleep past it, rather than a fake clock.
	const window = 50 * time.Millisecond
	limited := middleware.RateLimitByIP(1, window)(okHandler)

	c1, rec1 := newRateLimitContext("9.9.9.9:3333")
	require.NoError(t, limited(c1))
	assert.Equal(t, http.StatusOK, rec1.Code)

	c2, rec2 := newRateLimitContext("9.9.9.9:3333")
	require.NoError(t, limited(c2))
	assert.Equal(t, http.StatusTooManyRequests, rec2.Code, "second request within the window should be blocked")

	time.Sleep(window + 150*time.Millisecond)

	c3, rec3 := newRateLimitContext("9.9.9.9:3333")
	require.NoError(t, limited(c3))
	assert.Equal(t, http.StatusOK, rec3.Code, "a request made after the window has elapsed should be allowed again")
}

func TestRateLimitByIPDoesNotShareLimitAcrossIPs(t *testing.T) {
	const limit = 1
	limited := middleware.RateLimitByIP(limit, time.Minute)(okHandler)

	c1, rec1 := newRateLimitContext("10.0.0.1:4444")
	require.NoError(t, limited(c1))
	assert.Equal(t, http.StatusOK, rec1.Code)

	// Same IP again, still within the window — blocked.
	c2, rec2 := newRateLimitContext("10.0.0.1:4444")
	require.NoError(t, limited(c2))
	assert.Equal(t, http.StatusTooManyRequests, rec2.Code)

	// A different IP has its own, untouched quota.
	c3, rec3 := newRateLimitContext("10.0.0.2:5555")
	require.NoError(t, limited(c3))
	assert.Equal(t, http.StatusOK, rec3.Code)
}
