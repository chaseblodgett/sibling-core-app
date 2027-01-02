package middleware_test

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strconv"
	"testing"
	"time"

	"github.com/labstack/echo/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"sibling-core/api/internal/middleware"
	"sibling-core/api/internal/models"
)

const testMessage = "Slow down for a bit."

// newRateLimitContext builds a bare Echo context for a POST to some
// rate-limited route, from remoteAddr (host:port, as net/http populates
// Request.RemoteAddr) — c.RealIP() falls back to splitting RemoteAddr
// when no custom IPExtractor is configured, which is the case for a plain
// echo.New() here, exactly as in production (see the DEPLOYMENT WARNING in
// ratelimit.go).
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
	limited := middleware.RateLimitByIP(3, time.Minute, testMessage)(okHandler)

	for i := 1; i <= 3; i++ {
		c, rec := newRateLimitContext("1.2.3.4:1111")
		err := limited(c)
		require.NoError(t, err)
		assert.Equalf(t, http.StatusOK, rec.Code, "request %d (under the limit of 3) should pass through", i)
	}
}

func TestRateLimitByIPBlocksOverLimit(t *testing.T) {
	const limit = 3
	limited := middleware.RateLimitByIP(limit, time.Minute, testMessage)(okHandler)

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
	// RateLimitByIP builds its own Limiter on the real clock, so exercising a
	// window reset through the middleware takes a short window and a real
	// sleep; the Limiter tests below use an injected clock instead.
	const window = 50 * time.Millisecond
	limited := middleware.RateLimitByIP(1, window, testMessage)(okHandler)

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
	limited := middleware.RateLimitByIP(limit, time.Minute, testMessage)(okHandler)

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

func TestRateLimitByIPDenialShape(t *testing.T) {
	limited := middleware.RateLimitByIP(1, 90*time.Second, testMessage)(okHandler)

	c1, _ := newRateLimitContext("11.0.0.1:1")
	require.NoError(t, limited(c1))

	c2, rec := newRateLimitContext("11.0.0.1:1")
	require.NoError(t, limited(c2))
	assert.Equal(t, http.StatusTooManyRequests, rec.Code)

	var body models.ErrorResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, testMessage, body.Message)
	assert.Positive(t, body.RetryAfterSeconds)
	assert.LessOrEqual(t, body.RetryAfterSeconds, 90)
	assert.Equal(t, strconv.Itoa(body.RetryAfterSeconds), rec.Header().Get("Retry-After"))
}

func TestTooManyRequestsRoundsUpToWholeSeconds(t *testing.T) {
	c, rec := newRateLimitContext("1.1.1.1:1")
	require.NoError(t, middleware.TooManyRequests(c, testMessage, 1500*time.Millisecond))
	assert.Equal(t, "2", rec.Header().Get("Retry-After"))

	c, rec = newRateLimitContext("1.1.1.1:1")
	require.NoError(t, middleware.TooManyRequests(c, testMessage, 0))
	assert.Equal(t, "1", rec.Header().Get("Retry-After"), "never less than one second")
}

// fakeClock is a clock the test can advance.
type fakeClock struct{ t time.Time }

func newFakeClock() *fakeClock {
	return &fakeClock{t: time.Date(2027, 1, 1, 12, 0, 0, 0, time.UTC)}
}

func (f *fakeClock) now() time.Time          { return f.t }
func (f *fakeClock) advance(d time.Duration) { f.t = f.t.Add(d) }

func TestLimiterAllowRecordsAndBlocks(t *testing.T) {
	clock := newFakeClock()
	l := middleware.NewLimiter(2, time.Minute)
	l.SetNow(clock.now)

	ok, _ := l.Allow("k")
	assert.True(t, ok)
	clock.advance(10 * time.Second)
	ok, _ = l.Allow("k")
	assert.True(t, ok)

	ok, retry := l.Allow("k")
	assert.False(t, ok)
	assert.Equal(t, 50*time.Second, retry, "time until the oldest hit leaves the window")

	clock.advance(51 * time.Second)
	ok, _ = l.Allow("k")
	assert.True(t, ok, "the oldest hit has expired")
}

func TestLimiterCheckDoesNotConsume(t *testing.T) {
	l := middleware.NewLimiter(1, time.Minute)

	for i := 0; i < 5; i++ {
		ok, _ := l.Check("k")
		assert.True(t, ok)
	}
	ok, _ := l.Allow("k")
	assert.True(t, ok, "Check must not have used up the only slot")
}

func TestLimiterFailAndReset(t *testing.T) {
	l := middleware.NewLimiter(2, time.Minute)

	l.Fail("k")
	ok, _ := l.Check("k")
	assert.True(t, ok)
	l.Fail("k")
	ok, retry := l.Check("k")
	assert.False(t, ok)
	assert.GreaterOrEqual(t, retry, time.Second)

	l.Reset("k")
	ok, _ = l.Check("k")
	assert.True(t, ok, "Reset forgets the key")
}

func TestLimiterRefundGivesBackNewestHit(t *testing.T) {
	l := middleware.NewLimiter(2, time.Minute)

	for i := 0; i < 2; i++ {
		ok, _ := l.Allow("k")
		require.True(t, ok)
	}
	ok, _ := l.Allow("k")
	require.False(t, ok, "both slots reserved")

	l.Refund("k")
	ok, _ = l.Allow("k")
	assert.True(t, ok, "a refunded slot can be reserved again")
	ok, _ = l.Allow("k")
	assert.False(t, ok)

	// Refunding an unknown key is harmless.
	l.Refund("nobody")
	ok, _ = l.Allow("nobody")
	assert.True(t, ok)
}

func TestLimiterKeysAreIsolated(t *testing.T) {
	l := middleware.NewLimiter(1, time.Minute)

	ok, _ := l.Allow("a")
	assert.True(t, ok)
	ok, _ = l.Allow("a")
	assert.False(t, ok)
	ok, _ = l.Allow("b")
	assert.True(t, ok)

	l.Reset("a")
	ok, _ = l.Check("b")
	assert.False(t, ok, "resetting one key leaves the others alone")
}

func TestLimiterPrunesStaleKeys(t *testing.T) {
	clock := newFakeClock()
	l := middleware.NewLimiter(5, time.Minute)
	l.SetNow(clock.now)

	for i := 0; i < 100; i++ {
		l.Fail("stale-" + strconv.Itoa(i))
	}
	require.Equal(t, 100, l.Keys())

	clock.advance(2 * time.Minute)
	// Enough calls on one live key to cross the sweep threshold.
	for i := 0; i < 300; i++ {
		l.Check("live")
	}
	l.Fail("live")
	assert.Equal(t, 1, l.Keys(), "stale keys are swept, the live one stays")
}
