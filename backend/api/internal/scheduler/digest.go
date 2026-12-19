// Package scheduler runs periodic background jobs in-process — a plain
// goroutine on a time.Ticker, not a separate worker process or an
// external cron. This app has never had a scheduler subsystem before;
// an in-process ticker is the simplest thing that works given there's
// already exactly one long-lived process (the API server) to host it.
// The tradeoff: a job only runs while that process is up, and a restart
// can delay a due digest by up to checkInterval — acceptable for an
// email that's at worst a few minutes late, not worth a separate
// deployment piece to avoid.
package scheduler

import (
	"context"
	"log"
	"time"

	"sibling-core/api/internal/service"
)

// digestCheckInterval is how often the ticker wakes up to check for due
// digests — not the digest cadence itself (daily/weekly, decided inside
// DigestService). 15 minutes keeps a digest's actual send time close
// enough to "daily" or "weekly" for an email, without checking so often
// it's pointless.
const digestCheckInterval = 15 * time.Minute

// StartDigestScheduler runs DigestService.RunDigests on a fixed interval
// until ctx is cancelled. It spawns its own goroutine and returns
// immediately — callers don't need to manage a loop, only the lifetime
// of ctx.
func StartDigestScheduler(ctx context.Context, digestService service.DigestService) {
	go func() {
		ticker := time.NewTicker(digestCheckInterval)
		defer ticker.Stop()

		for {
			select {
			case <-ctx.Done():
				return
			case <-ticker.C:
				if err := digestService.RunDigests(ctx); err != nil {
					log.Printf("digest scheduler: run failed: %v", err)
				}
			}
		}
	}()
}
