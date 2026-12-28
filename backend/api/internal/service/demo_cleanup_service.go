package service

import (
	"context"
	"errors"
	"fmt"
	"log"
	"time"

	"sibling-core/api/internal/models"
	"sibling-core/api/internal/repository"
	"sibling-core/api/internal/storage"
)

// DemoCleanupService tears down demo families whose trial period has
// ended: every seeded sibling's family row (and everything that cascades
// from it — parents, members, tasks, expenses, documents, activity log),
// the documents' storage objects, and finally the demo user rows
// themselves. Converted-out accounts (is_demo cleared by ConvertDemo) and
// ordinary accounts are never touched.
type DemoCleanupService interface {
	// CleanupExpiredDemos finds every demo account whose demo period has
	// already ended and deletes its seeded family. A single family's
	// teardown failing partway is logged and does not stop the rest of the
	// run; if anything failed, a combined error is returned at the end so a
	// caller (e.g. a scheduler) can at least log that something went wrong.
	CleanupExpiredDemos(ctx context.Context) error
}

type demoCleanupService struct {
	userRepo     repository.UserRepository
	memberRepo   repository.MemberRepository
	familyRepo   repository.FamilyRepository
	documentRepo repository.DocumentRepository
	storage      storage.Storage
}

// NewDemoCleanupService constructs a DemoCleanupService.
func NewDemoCleanupService(
	userRepo repository.UserRepository,
	memberRepo repository.MemberRepository,
	familyRepo repository.FamilyRepository,
	documentRepo repository.DocumentRepository,
	fileStorage storage.Storage,
) DemoCleanupService {
	return &demoCleanupService{
		userRepo:     userRepo,
		memberRepo:   memberRepo,
		familyRepo:   familyRepo,
		documentRepo: documentRepo,
		storage:      fileStorage,
	}
}

func (s *demoCleanupService) CleanupExpiredDemos(ctx context.Context) error {
	expiredUsers, err := s.userRepo.ListExpiredDemo(ctx, time.Now())
	if err != nil {
		return fmt.Errorf("demo cleanup: listing expired demo users: %w", err)
	}

	// All of a demo family's seeded siblings share one demo_expires_at
	// window (demoseed.Apply creates them together), so ListExpiredDemo
	// typically returns 2-3 user rows per expired family. Group by family
	// via each user's membership so the family-teardown sequence below
	// runs exactly once per family, not once per sibling.
	familyUsers := make(map[string][]*models.User)
	var orphanedUsers []*models.User
	var errs []error

	for _, user := range expiredUsers {
		memberships, err := s.memberRepo.ListByUser(ctx, user.ID)
		if err != nil {
			log.Printf("demo cleanup: listing memberships for user %s: %v", user.ID, err)
			errs = append(errs, fmt.Errorf("listing memberships for user %s: %w", user.ID, err))
			continue
		}
		if len(memberships) == 0 {
			// Expired "demo" user with no family left to tear down — e.g.
			// already converted to a real account via ConvertDemo but
			// is_demo/demo_expires_at somehow weren't cleared. Shouldn't
			// happen given ConvertFromDemo's implementation, but there's
			// nothing to cascade-delete here: just remove the lone row.
			orphanedUsers = append(orphanedUsers, user)
			continue
		}
		for _, membership := range memberships {
			familyUsers[membership.FamilyID] = append(familyUsers[membership.FamilyID], user)
		}
	}

	for familyID, users := range familyUsers {
		if err := s.cleanupFamily(ctx, familyID, users); err != nil {
			log.Printf("demo cleanup: family %s: %v", familyID, err)
			errs = append(errs, fmt.Errorf("family %s: %w", familyID, err))
		}
	}

	for _, user := range orphanedUsers {
		if err := s.userRepo.Delete(ctx, user.ID); err != nil {
			log.Printf("demo cleanup: deleting orphaned demo user %s: %v", user.ID, err)
			errs = append(errs, fmt.Errorf("deleting orphaned demo user %s: %w", user.ID, err))
		}
	}

	return errors.Join(errs...)
}

// cleanupFamily tears down one expired demo family in the only safe
// order: read each document's storage path and best-effort delete the
// object (before the family row's cascade deletes the documents table
// rows out from under us — once that row is gone we can no longer look up
// what to delete in storage), then delete the family row (which cascades
// parents/members/tasks/expenses/documents/activity_log), and only then
// delete the demo user rows themselves — families.created_by and
// parents.created_by reference users ON DELETE RESTRICT, so a user row
// can't be deleted while the family (or its parents) still exist.
func (s *demoCleanupService) cleanupFamily(ctx context.Context, familyID string, users []*models.User) error {
	documents, err := s.documentRepo.ListByFamily(ctx, familyID, nil)
	if err != nil {
		return fmt.Errorf("listing documents: %w", err)
	}
	for _, doc := range documents {
		if err := s.storage.Delete(ctx, doc.StoragePath); err != nil {
			log.Printf("demo cleanup: storage cleanup failed for %s: %v", doc.StoragePath, err)
		}
	}

	if err := s.familyRepo.Delete(ctx, familyID); err != nil {
		return fmt.Errorf("deleting family: %w", err)
	}

	var userErrs []error
	for _, user := range users {
		if err := s.userRepo.Delete(ctx, user.ID); err != nil {
			log.Printf("demo cleanup: deleting demo user %s: %v", user.ID, err)
			userErrs = append(userErrs, fmt.Errorf("deleting user %s: %w", user.ID, err))
		}
	}
	return errors.Join(userErrs...)
}
