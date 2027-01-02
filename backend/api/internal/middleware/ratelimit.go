// DEPLOYMENT WARNING — READ BEFORE GOING LIVE BEHIND ANY REVERSE PROXY.
//
// Every per-IP limit in this app (POST /auth/demo, /auth/login,
// /auth/signup, /auth/password/forgot and /auth/password/reset) keys its
// bucket off echo.Context.RealIP(). With no e.IPExtractor configured on the
// Echo instance (none is configured as of this writing, see
// cmd/server/main.go), RealIP() falls back to request.RemoteAddr. Behind a
// production reverse proxy / load balancer (this app's intended deploy
// target), RemoteAddr is the PROXY's own address for every request, not the
// real client's. That collapses each per-IP limit from "N per visitor" into
// "N, shared across every visitor on the internet" — the first handful of
// requests after a proxy restart would lock everyone else out.
//
// Before deploying behind any reverse proxy/load balancer, you MUST
// configure e.IPExtractor (e.g. echo.ExtractIPFromXFFHeader() or
// echo.ExtractIPFromRealIPHeader(), scoped to the deploy platform's trusted
// proxy IP ranges) on the Echo instance in cmd/server/main.go. It's silent
// in local dev (no proxy in front, RemoteAddr is already the real client)
// and only breaks once a real proxy is in the path.

package middleware

import (
	"net/http"
	"strconv"
	"sync"
	"time"

	"github.com/labstack/echo/v5"

	"sibling-core/api/internal/models"
)

// pruneEvery is how many limiter calls pass between sweeps that drop keys
// with no hits left inside the window, so the map can't grow without bound.
const pruneEvery = 256

// Limiter is an in-memory sliding-window rate limiter keyed by an arbitrary
// string (an IP, an email, a user id). It's meant for a single-process
// deployment (the same spirit as this codebase's in-process digest
// scheduler) — not a distributed rate limiter.
type Limiter struct {
	limit  int
	window time.Duration
	// now is the clock; tests replace it to move time without sleeping.
	now func() time.Time

	mu    sync.Mutex
	hits  map[string][]time.Time
	calls int
}

// NewLimiter returns a Limiter allowing at most limit hits per key within a
// rolling window.
func NewLimiter(limit int, window time.Duration) *Limiter {
	return &Limiter{
		limit:  limit,
		window: window,
		now:    time.Now,
		hits:   make(map[string][]time.Time),
	}
}

// Allow reports whether key is under its limit, recording a hit if so. When
// it's not, retryAfter is how long until the oldest in-window hit expires.
func (l *Limiter) Allow(key string) (ok bool, retryAfter time.Duration) {
	l.mu.Lock()
	defer l.mu.Unlock()

	now := l.now()
	recent := l.recent(key, now)
	if len(recent) >= l.limit {
		return false, l.retryAfter(recent, now)
	}
	l.hits[key] = append(recent, now)
	return true, 0
}

// Check is Allow without recording a hit, for limits that count failures
// (see Fail) rather than attempts. Check-then-Fail is racy under parallel
// requests; prefer Allow before the work and Refund/Reset after it.
func (l *Limiter) Check(key string) (ok bool, retryAfter time.Duration) {
	l.mu.Lock()
	defer l.mu.Unlock()

	now := l.now()
	recent := l.recent(key, now)
	if len(recent) >= l.limit {
		return false, l.retryAfter(recent, now)
	}
	return true, 0
}

// Fail records a hit for key without checking the limit.
func (l *Limiter) Fail(key string) {
	l.mu.Lock()
	defer l.mu.Unlock()

	now := l.now()
	l.hits[key] = append(l.recent(key, now), now)
}

// Refund gives back the newest in-window hit for key, so a reserved slot
// (see Allow) can be returned when the attempt turns out not to count, e.g.
// a request that failed for a reason other than a wrong password.
func (l *Limiter) Refund(key string) {
	l.mu.Lock()
	defer l.mu.Unlock()

	recent := l.recent(key, l.now())
	if len(recent) == 0 {
		return
	}
	recent = recent[:len(recent)-1]
	if len(recent) == 0 {
		delete(l.hits, key)
		return
	}
	l.hits[key] = recent
}

// Reset forgets key's hits, e.g. after a successful login.
func (l *Limiter) Reset(key string) {
	l.mu.Lock()
	defer l.mu.Unlock()

	delete(l.hits, key)
}

// recent returns key's hits still inside the window and stores the trimmed
// slice back. Callers must hold l.mu. Every pruneEvery calls it also sweeps
// the whole map.
func (l *Limiter) recent(key string, now time.Time) []time.Time {
	l.calls++
	if l.calls%pruneEvery == 0 {
		l.prune(now)
	}

	cutoff := now.Add(-l.window)
	old := l.hits[key]
	recent := old[:0]
	for _, t := range old {
		if t.After(cutoff) {
			recent = append(recent, t)
		}
	}
	if len(recent) == 0 {
		delete(l.hits, key)
		return recent
	}
	l.hits[key] = recent
	return recent
}

// prune drops every key with no hits inside the window. Callers must hold l.mu.
func (l *Limiter) prune(now time.Time) {
	cutoff := now.Add(-l.window)
	for key, ts := range l.hits {
		// Hits are appended in time order, so the last one is the newest.
		if len(ts) == 0 || !ts[len(ts)-1].After(cutoff) {
			delete(l.hits, key)
		}
	}
}

// retryAfter is the time until the oldest in-window hit expires, at least
// one second. Callers must hold l.mu and pass a non-empty recent.
func (l *Limiter) retryAfter(recent []time.Time, now time.Time) time.Duration {
	wait := recent[0].Add(l.window).Sub(now)
	if wait < time.Second {
		wait = time.Second
	}
	return wait
}

// RateLimitByIP returns a middleware that allows at most limit requests per
// client IP within a rolling window, answering 429 with message when it's
// exceeded. See the DEPLOYMENT WARNING at the top of this file.
func RateLimitByIP(limit int, window time.Duration, message string) echo.MiddlewareFunc {
	limiter := NewLimiter(limit, window)

	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c *echo.Context) error {
			if ok, retryAfter := limiter.Allow(c.RealIP()); !ok {
				return TooManyRequests(c, message, retryAfter)
			}
			return next(c)
		}
	}
}

// TooManyRequests writes the standard 429 response: a Retry-After header in
// whole seconds (rounded up) and a JSON body carrying message and the same
// number. Handlers use it for email/user-keyed limits so they answer in the
// identical shape to RateLimitByIP.
func TooManyRequests(c *echo.Context, message string, retryAfter time.Duration) error {
	secs := int((retryAfter + time.Second - 1) / time.Second)
	if secs < 1 {
		secs = 1
	}
	c.Response().Header().Set("Retry-After", strconv.Itoa(secs))
	return c.JSON(http.StatusTooManyRequests, models.ErrorResponse{
		Message:           message,
		RetryAfterSeconds: secs,
	})
}
