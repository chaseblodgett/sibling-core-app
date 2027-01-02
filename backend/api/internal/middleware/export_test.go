package middleware

import "time"

// SetNow swaps the limiter's clock, so tests can move time without sleeping.
func (l *Limiter) SetNow(now func() time.Time) { l.now = now }

// Keys reports how many keys the limiter is currently tracking.
func (l *Limiter) Keys() int {
	l.mu.Lock()
	defer l.mu.Unlock()
	return len(l.hits)
}
