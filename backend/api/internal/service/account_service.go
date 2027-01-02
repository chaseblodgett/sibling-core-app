package service

import (
	"context"
	"errors"
	"fmt"
	"log"
	"strings"
	"time"

	"sibling-core/api/internal/models"
	"sibling-core/api/internal/repository"
	"sibling-core/api/internal/storage"
)

var (
	// ErrSoleOwner means the user is the only owner of a family that has
	// other members, so deleting them would leave it without an owner.
	ErrSoleOwner = errors.New("you're the only owner of a family with other members")
	// ErrConfirmationMismatch means the typed email isn't the account's.
	ErrConfirmationMismatch = errors.New("confirmation email does not match")
)

// storageCleanupTimeout bounds the best-effort removal of a deleted
// account's stored files, which outlives the request (see DeleteAccount).
const storageCleanupTimeout = 30 * time.Second

// SoleOwnerError names the family that blocks an account deletion.
// errors.Is(err, ErrSoleOwner) matches it.
type SoleOwnerError struct {
	FamilyName string
}

func (e *SoleOwnerError) Error() string {
	return fmt.Sprintf("%s: %s", ErrSoleOwner, e.FamilyName)
}

func (e *SoleOwnerError) Is(target error) bool { return target == ErrSoleOwner }

// AccountService handles account-level operations.
type AccountService interface {
	// DeleteAccount permanently deletes the user after they confirm with
	// their email and current password (a Google-only account has no
	// password to check). A family where they're the only member is deleted
	// with its stored files; in a shared family their content passes to
	// another member and they leave. If they're the only owner of a family
	// with other members it returns a *SoleOwnerError before changing
	// anything. The database work is one transaction, so a failed deletion
	// changes nothing and is safe to retry.
	DeleteAccount(ctx context.Context, userID string, input models.DeleteAccountInput) error
}

type accountService struct {
	userRepo    repository.UserRepository
	memberRepo  repository.MemberRepository
	familyRepo  repository.FamilyRepository
	accountRepo repository.AccountRepository
	storage     storage.Storage
	authService AuthService
}

// NewAccountService constructs an AccountService.
func NewAccountService(
	userRepo repository.UserRepository,
	memberRepo repository.MemberRepository,
	familyRepo repository.FamilyRepository,
	accountRepo repository.AccountRepository,
	fileStorage storage.Storage,
	authService AuthService,
) AccountService {
	return &accountService{
		userRepo:    userRepo,
		memberRepo:  memberRepo,
		familyRepo:  familyRepo,
		accountRepo: accountRepo,
		storage:     fileStorage,
		authService: authService,
	}
}

// membershipPlan is one family the user belongs to and who else is in it.
type membershipPlan struct {
	member *models.Member
	others []*models.Member
}

func (s *accountService) DeleteAccount(ctx context.Context, userID string, input models.DeleteAccountInput) error {
	user, err := s.userRepo.FindByID(ctx, userID)
	if err != nil {
		return err
	}
	if user.IsDemo {
		return ErrDemoAccount
	}
	if strings.ToLower(strings.TrimSpace(input.Email)) != strings.ToLower(strings.TrimSpace(user.Email)) {
		return ErrConfirmationMismatch
	}
	if err := s.authService.VerifyPassword(ctx, userID, input.CurrentPassword); err != nil {
		return err
	}

	memberships, err := s.memberRepo.ListByUser(ctx, userID)
	if err != nil {
		return err
	}

	// Look at every family before writing anything, so a blocked deletion
	// leaves no half-finished state.
	plans := make([]membershipPlan, 0, len(memberships))
	for _, m := range memberships {
		members, err := s.memberRepo.ListByFamily(ctx, m.FamilyID)
		if err != nil {
			return err
		}
		plan := membershipPlan{member: m}
		otherOwner := false
		for _, other := range members {
			if other.ID == m.ID {
				continue
			}
			plan.others = append(plan.others, other)
			if other.Role == "owner" {
				otherOwner = true
			}
		}
		if len(plan.others) > 0 && m.Role == "owner" && !otherOwner {
			family, err := s.familyRepo.GetByID(ctx, m.FamilyID)
			if err != nil {
				return err
			}
			return &SoleOwnerError{FamilyName: family.Name}
		}
		plans = append(plans, plan)
	}

	// Every DB write happens in one transaction, so a failure leaves the
	// account as it was and the deletion is safe to retry. Only the stored
	// files are removed afterwards, best-effort: an orphaned object never
	// blocks or undoes a deletion.
	in := repository.DeleteAccountInput{UserID: userID}
	for _, plan := range plans {
		familyID := plan.member.FamilyID
		if len(plan.others) == 0 {
			in.SoloFamilyIDs = append(in.SoloFamilyIDs, familyID)
			continue
		}
		target := successorMember(plan.others)
		in.Leaves = append(in.Leaves, repository.LeaveSharedFamilyInput{
			FamilyID:       familyID,
			MemberID:       plan.member.ID,
			UserID:         userID,
			TargetMemberID: target.ID,
			TargetUserID:   target.UserID,
		})
	}

	paths, err := s.accountRepo.DeleteAccount(ctx, in)
	if err != nil {
		return err
	}
	// The account is gone once the transaction commits, so a client that
	// disconnects now mustn't stop the cleanup: that would orphan files
	// that no row points at any more.
	cleanupCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), storageCleanupTimeout)
	defer cancel()
	for _, path := range paths {
		if err := s.storage.Delete(cleanupCtx, path); err != nil {
			log.Printf("account deletion: storage cleanup failed for %s: %v", path, err)
		}
	}
	return nil
}

// successorMember picks who inherits a leaving member's content: the
// earliest-joined other owner, else the earliest-joined other member.
func successorMember(others []*models.Member) *models.Member {
	var best *models.Member
	for _, m := range others {
		if best == nil {
			best = m
			continue
		}
		bestOwner, mOwner := best.Role == "owner", m.Role == "owner"
		if (mOwner && !bestOwner) || (mOwner == bestOwner && m.JoinedAt.Before(best.JoinedAt)) {
			best = m
		}
	}
	return best
}
