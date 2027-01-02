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
	taskRepo     repository.TaskRepository
	expenseRepo  repository.ExpenseRepository
	storage      storage.Storage
}

// NewDemoCleanupService constructs a DemoCleanupService.
func NewDemoCleanupService(
	userRepo repository.UserRepository,
	memberRepo repository.MemberRepository,
	familyRepo repository.FamilyRepository,
	documentRepo repository.DocumentRepository,
	taskRepo repository.TaskRepository,
	expenseRepo repository.ExpenseRepository,
	fileStorage storage.Storage,
) DemoCleanupService {
	return &demoCleanupService{
		userRepo:     userRepo,
		memberRepo:   memberRepo,
		familyRepo:   familyRepo,
		documentRepo: documentRepo,
		taskRepo:     taskRepo,
		expenseRepo:  expenseRepo,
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
//
// Critically, this full teardown is only safe when EVERY member of the
// family is a demo account. A demo account is an ordinary authenticated
// user with a valid session, and nothing stops one from calling the
// regular POST /families/join endpoint with a REAL family's invite code
// (FamilyService.JoinFamily has no IsDemo check) — becoming a real member
// of someone else's real family. If we didn't check for this, 24 hours
// later this function would delete that real family (and everything in
// it) just because one expired demo user happened to belong to it. So
// before doing anything destructive, we look up every member of familyID
// and confirm they're all demo users; if even one isn't, we fall back to
// removeExpiredMembersFromMixedFamily, which only removes the expired demo
// user(s) from that family and leaves everyone/everything else untouched.
func (s *demoCleanupService) cleanupFamily(ctx context.Context, familyID string, users []*models.User) error {
	allMembers, err := s.memberRepo.ListByFamily(ctx, familyID)
	if err != nil {
		return fmt.Errorf("listing family members: %w", err)
	}

	allDemo := true
	for _, member := range allMembers {
		memberUser, err := s.userRepo.FindByID(ctx, member.UserID)
		if err != nil {
			return fmt.Errorf("looking up member user %s: %w", member.UserID, err)
		}
		if memberUser == nil || !memberUser.IsDemo {
			allDemo = false
			break
		}
	}

	if !allDemo {
		// Mixed family: at least one member is a real (non-demo) account,
		// so this is NOT a seeded demo family — it's a real family that an
		// expired demo user joined via invite code. Never cascade-delete
		// someone else's real family; just clean up the expired demo
		// user(s)' own membership and account.
		return s.removeExpiredMembersFromMixedFamily(ctx, familyID, allMembers, users)
	}

	if err := deleteFamilyWithStorage(ctx, s.documentRepo, s.familyRepo, s.storage, familyID); err != nil {
		return err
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

// deleteFamilyWithStorage reads each document's storage path and
// best-effort deletes the object (it must happen first: the family row's
// cascade removes the documents rows we'd look the paths up from), then
// deletes the family row, which cascades everything else it owns. Storage
// failures are logged, not returned, so an orphaned object never blocks the
// teardown.
func deleteFamilyWithStorage(ctx context.Context, documentRepo repository.DocumentRepository, familyRepo repository.FamilyRepository, fileStorage storage.Storage, familyID string) error {
	documents, err := documentRepo.ListByFamily(ctx, familyID, nil)
	if err != nil {
		return fmt.Errorf("listing documents: %w", err)
	}
	for _, doc := range documents {
		if err := fileStorage.Delete(ctx, doc.StoragePath); err != nil {
			log.Printf("storage cleanup failed for %s: %v", doc.StoragePath, err)
		}
	}

	if err := familyRepo.Delete(ctx, familyID); err != nil {
		return fmt.Errorf("deleting family: %w", err)
	}
	return nil
}

// removeExpiredMembersFromMixedFamily handles the edge case where an
// expired demo user belongs to a family that also has at least one
// non-demo (real) member — e.g. the demo user joined a real family via
// invite code instead of staying in their own seeded family. The family
// itself, and every other member in it, is left completely untouched:
// only the expired demo user(s)' own membership and account are removed.
//
// This mirrors DemoService.ConvertDemo's reassignment pattern: content the
// expired user created (tasks/expenses/documents) is reassigned to
// another member of the same family first, since tasks.created_by,
// expenses.paid_by, and documents.uploaded_by all reference members(id)
// ON DELETE RESTRICT — deleting the membership outright would 500 on a
// foreign-key violation otherwise.
func (s *demoCleanupService) removeExpiredMembersFromMixedFamily(ctx context.Context, familyID string, allMembers []*models.Member, expiredUsers []*models.User) error {
	var errs []error

	for _, user := range expiredUsers {
		var member *models.Member
		for _, m := range allMembers {
			if m.UserID == user.ID {
				member = m
				break
			}
		}
		if member == nil {
			errs = append(errs, fmt.Errorf("expired user %s has no membership in family %s", user.ID, familyID))
			continue
		}

		var otherMemberID string
		for _, m := range allMembers {
			if m.ID != member.ID {
				otherMemberID = m.ID
				break
			}
		}
		if otherMemberID == "" {
			// Shouldn't happen here (a "mixed" family has at least one
			// other, non-demo member by definition), but guard anyway
			// rather than letting the reassignment calls below run with an
			// empty target.
			errs = append(errs, fmt.Errorf("no other member in family %s to reassign user %s's content to", familyID, user.ID))
			continue
		}

		if err := s.taskRepo.ReassignCreatedBy(ctx, member.ID, otherMemberID); err != nil {
			errs = append(errs, fmt.Errorf("reassigning tasks for user %s: %w", user.ID, err))
			continue
		}
		if err := s.expenseRepo.ReassignPaidBy(ctx, member.ID, otherMemberID); err != nil {
			errs = append(errs, fmt.Errorf("reassigning expenses for user %s: %w", user.ID, err))
			continue
		}
		if err := s.documentRepo.ReassignUploadedBy(ctx, member.ID, otherMemberID); err != nil {
			errs = append(errs, fmt.Errorf("reassigning documents for user %s: %w", user.ID, err))
			continue
		}
		if err := s.memberRepo.Delete(ctx, member.ID); err != nil {
			errs = append(errs, fmt.Errorf("removing membership for user %s: %w", user.ID, err))
			continue
		}
		// The user is definitely demo and definitely expired — delete
		// their own account row. The real family and everyone else in it
		// is left exactly as it was.
		if err := s.userRepo.Delete(ctx, user.ID); err != nil {
			errs = append(errs, fmt.Errorf("deleting user %s: %w", user.ID, err))
		}
	}

	return errors.Join(errs...)
}
