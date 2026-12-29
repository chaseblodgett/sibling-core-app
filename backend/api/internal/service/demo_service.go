package service

import (
	"context"
	"errors"
	"strings"
	"time"

	"golang.org/x/crypto/bcrypt"

	"sibling-core/api/internal/demoseed"
	"sibling-core/api/internal/models"
	"sibling-core/api/internal/repository"
	"sibling-core/api/internal/storage"
)

// ErrNotDemo is returned by ConvertDemo when the account being converted is
// not actually a demo account (IsDemo is false).
var ErrNotDemo = errors.New("user is not a demo account")

// ConvertDemoInput carries the real credentials a demo visitor supplies to
// turn their seeded demo account into a permanent one. Its fields
// deliberately mirror models.SignUpInput 1:1 so it can be passed straight
// into validateSignUp without a translation step.
type ConvertDemoInput struct {
	Email     string
	Password  string
	FirstName string
	LastName  string
}

// DemoService builds the seeded demo family/account (StartDemo) and lets a
// demo visitor convert their seeded account into a permanent one
// (ConvertDemo).
type DemoService interface {
	// StartDemo seeds a fresh demo family (via demoseed) and logs the
	// visitor in as its primary sibling, returning a normal JWT/user pair
	// exactly like SignUp or Login would.
	StartDemo(ctx context.Context) (*models.AuthResponse, error)
	// ConvertDemo turns the demo account identified by userID into a
	// permanent account: real email/password/name, is_demo cleared, and its
	// own family membership removed (the seeded family and its other demo
	// siblings are left for the cleanup job). Returns a fresh JWT for the
	// now-permanent account.
	ConvertDemo(ctx context.Context, userID string, input ConvertDemoInput) (*models.AuthResponse, error)
}

type demoService struct {
	userRepo     repository.UserRepository
	familyRepo   repository.FamilyRepository
	memberRepo   repository.MemberRepository
	parentRepo   repository.ParentRepository
	taskRepo     repository.TaskRepository
	taskNoteRepo repository.TaskNoteRepository
	expenseRepo  repository.ExpenseRepository
	documentRepo repository.DocumentRepository
	activityRepo repository.ActivityRepository
	storage      storage.Storage
	authService  AuthService
}

// NewDemoService constructs a DemoService. The first nine parameters are
// exactly what demoseed.Deps needs to write a seeded demo family; authService
// mints the JWT returned by both StartDemo and ConvertDemo.
func NewDemoService(
	userRepo repository.UserRepository,
	familyRepo repository.FamilyRepository,
	memberRepo repository.MemberRepository,
	parentRepo repository.ParentRepository,
	taskRepo repository.TaskRepository,
	taskNoteRepo repository.TaskNoteRepository,
	expenseRepo repository.ExpenseRepository,
	documentRepo repository.DocumentRepository,
	activityRepo repository.ActivityRepository,
	fileStorage storage.Storage,
	authService AuthService,
) DemoService {
	return &demoService{
		userRepo:     userRepo,
		familyRepo:   familyRepo,
		memberRepo:   memberRepo,
		parentRepo:   parentRepo,
		taskRepo:     taskRepo,
		taskNoteRepo: taskNoteRepo,
		expenseRepo:  expenseRepo,
		documentRepo: documentRepo,
		activityRepo: activityRepo,
		storage:      fileStorage,
		authService:  authService,
	}
}

func (s *demoService) deps() demoseed.Deps {
	return demoseed.Deps{
		UserRepo:     s.userRepo,
		FamilyRepo:   s.familyRepo,
		MemberRepo:   s.memberRepo,
		ParentRepo:   s.parentRepo,
		TaskRepo:     s.taskRepo,
		TaskNoteRepo: s.taskNoteRepo,
		ExpenseRepo:  s.expenseRepo,
		DocumentRepo: s.documentRepo,
		ActivityRepo: s.activityRepo,
		Storage:      s.storage,
	}
}

func (s *demoService) StartDemo(ctx context.Context) (*models.AuthResponse, error) {
	plan := demoseed.BuildPlan(time.Now())
	applied, err := demoseed.Apply(ctx, s.deps(), plan, time.Now())
	if err != nil {
		return nil, err
	}
	return s.authService.IssueToken(applied.PrimaryUser)
}

func (s *demoService) ConvertDemo(ctx context.Context, userID string, input ConvertDemoInput) (*models.AuthResponse, error) {
	user, err := s.userRepo.FindByID(ctx, userID)
	if err != nil {
		return nil, err
	}
	if !user.IsDemo {
		return nil, ErrNotDemo
	}

	signUpInput := models.SignUpInput{
		Email:     input.Email,
		Password:  input.Password,
		FirstName: input.FirstName,
		LastName:  input.LastName,
	}
	if err := validateSignUp(signUpInput); err != nil {
		return nil, err
	}

	email := strings.ToLower(strings.TrimSpace(input.Email))
	existing, err := s.userRepo.FindByEmail(ctx, email)
	if err != nil && !errors.Is(err, repository.ErrUserNotFound) {
		return nil, err
	}
	if existing != nil && existing.ID != userID {
		return nil, ErrEmailTaken
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}
	hashStr := string(hash)

	firstName := strings.TrimSpace(input.FirstName)
	lastName := strings.TrimSpace(input.LastName)

	if err := s.userRepo.ConvertFromDemo(ctx, userID, email, hashStr, firstName, lastName); err != nil {
		return nil, err
	}

	memberships, err := s.memberRepo.ListByUser(ctx, userID)
	if err != nil {
		return nil, err
	}
	for _, m := range memberships {
		// tasks.created_by, expenses.paid_by, and documents.uploaded_by all
		// reference members(id) ON DELETE RESTRICT (not null). The seeded
		// demo primary sibling (the only demo user who ever reaches this
		// code path) typically created most of the family's seeded content,
		// so deleting this membership outright 500s with a foreign-key
		// violation. Reassign that content to another member of the same
		// family first, then delete — leaving the seeded family's data
		// intact for the still-active demo siblings (up to 24h left before
		// the cleanup job removes the whole family).
		familyMembers, err := s.memberRepo.ListByFamily(ctx, m.FamilyID)
		if err != nil {
			return nil, err
		}
		var otherMemberID string
		for _, fm := range familyMembers {
			if fm.ID != m.ID {
				otherMemberID = fm.ID
				break
			}
		}
		if otherMemberID == "" {
			// No other member exists to reassign this content to. Deleting
			// the membership would still fail on the FK violation, so fail
			// loudly here instead of silently leaving the membership (and
			// the eventual Delete call) in a broken state.
			return nil, errors.New("cannot convert demo account: no other family member exists to reassign content to")
		}
		if err := s.taskRepo.ReassignCreatedBy(ctx, m.ID, otherMemberID); err != nil {
			return nil, err
		}
		if err := s.expenseRepo.ReassignPaidBy(ctx, m.ID, otherMemberID); err != nil {
			return nil, err
		}
		if err := s.documentRepo.ReassignUploadedBy(ctx, m.ID, otherMemberID); err != nil {
			return nil, err
		}
		if err := s.memberRepo.Delete(ctx, m.ID); err != nil {
			return nil, err
		}
	}

	user.Email = email
	user.PasswordHash = &hashStr
	user.FirstName = firstName
	user.LastName = lastName
	user.IsDemo = false
	user.DemoExpiresAt = nil

	return s.authService.IssueToken(user)
}
