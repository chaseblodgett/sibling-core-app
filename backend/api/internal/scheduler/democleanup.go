package scheduler

import (
	"context"
	"log"
	"time"

	"sibling-core/api/internal/service"
)

// demoCleanupCheckInterval is how often the ticker wakes up to check for
// expired demo families — not the expiry window itself (always 24h, decided
// elsewhere). 30 minutes is loose enough for a once-daily cleanup task while
// keeping the check responsive, without burdening the scheduler.
const demoCleanupCheckInterval = 30 * time.Minute

// StartDemoCleanupScheduler runs DemoCleanupService.CleanupExpiredDemos on
// a fixed interval until ctx is cancelled. It spawns its own goroutine and
// returns immediately — callers don't need to manage a loop, only the
// lifetime of ctx.
func StartDemoCleanupScheduler(ctx context.Context, demoCleanupService service.DemoCleanupService) {
	go func() {
		ticker := time.NewTicker(demoCleanupCheckInterval)
		defer ticker.Stop()

		for {
			select {
			case <-ctx.Done():
				return
			case <-ticker.C:
				if err := demoCleanupService.CleanupExpiredDemos(ctx); err != nil {
					log.Printf("demo cleanup scheduler: run failed: %v", err)
				}
			}
		}
	}()
}
