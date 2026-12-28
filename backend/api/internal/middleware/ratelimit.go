package middleware

import (
	"net/http"
	"sync"
	"time"

	"github.com/labstack/echo/v5"

	"sibling-core/api/internal/models"
)

// RateLimitByIP returns a middleware that allows at most limit requests per
// client IP within a rolling window. It's a simple in-memory limiter meant
// for a single-process deployment (the same spirit as this codebase's
// in-process digest scheduler) — not a distributed rate limiter.
func RateLimitByIP(limit int, window time.Duration) echo.MiddlewareFunc {
	var mu sync.Mutex
	hits := make(map[string][]time.Time)

	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c *echo.Context) error {
			ip := c.RealIP()
			now := time.Now()
			cutoff := now.Add(-window)

			mu.Lock()
			recent := hits[ip][:0]
			for _, t := range hits[ip] {
				if t.After(cutoff) {
					recent = append(recent, t)
				}
			}

			if len(recent) >= limit {
				hits[ip] = recent
				mu.Unlock()
				return c.JSON(http.StatusTooManyRequests, models.ErrorResponse{
					Message: "Too many demo requests from this network. Try again later.",
				})
			}

			hits[ip] = append(recent, now)
			mu.Unlock()

			return next(c)
		}
	}
}
