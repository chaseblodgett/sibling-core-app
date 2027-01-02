package service_test

import (
	"context"
	"io"
	"strconv"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"sibling-core/api/internal/models"
	"sibling-core/api/internal/repository"
	"sibling-core/api/internal/service"
	mockrepository "sibling-core/api/test/mock/mock_repository"
	mockstorage "sibling-core/api/test/mock/mock_storage"
)

// newTestDemoServiceDeps wires a service.DemoService whose every repository
// mock returns a plausible success value for whatever demoseed.Apply throws
// at it: each Create mock mints a unique id (and, for expenses, ids for the
// splits it was handed — SetSplitSettled needs a real id to call with). The
// real service.NewAuthService backs IssueToken, wired to the same
// MockUserRepository, so StartDemo/ConvertDemo return a genuine
// *models.AuthResponse wrapping whichever *models.User was handed to it,
// without needing to separately mock IssueToken.
func newTestDemoServiceDeps(t *testing.T) (
	service.DemoService,
	*mockrepository.MockUserRepository,
	*mockrepository.MockMemberRepository,
	*mockrepository.MockTaskRepository,
	*mockrepository.MockExpenseRepository,
	*mockrepository.MockDocumentRepository,
) {
	t.Helper()

	userRepo := &mockrepository.MockUserRepository{}
	familyRepo := &mockrepository.MockFamilyRepository{}
	memberRepo := &mockrepository.MockMemberRepository{}
	parentRepo := &mockrepository.MockParentRepository{}
	taskRepo := &mockrepository.MockTaskRepository{}
	taskNoteRepo := &mockrepository.MockTaskNoteRepository{}
	expenseRepo := &mockrepository.MockExpenseRepository{}
	documentRepo := &mockrepository.MockDocumentRepository{}
	activityRepo := &mockrepository.MockActivityRepository{}
	fileStorage := &mockstorage.MockStorage{}

	idSeq := 0
	nextID := func(prefix string) string {
		idSeq++
		return prefix + "-" + strconv.Itoa(idSeq)
	}

	userRepo.CreateFunc = func(ctx context.Context, u *models.User) error {
		u.ID = nextID("user")
		return nil
	}
	familyRepo.CreateFunc = func(ctx context.Context, f *models.Family) error {
		f.ID = nextID("family")
		return nil
	}
	memberRepo.CreateFunc = func(ctx context.Context, m *models.Member) error {
		m.ID = nextID("member")
		return nil
	}
	parentRepo.CreateFunc = func(ctx context.Context, p *models.Parent) error {
		p.ID = nextID("parent")
		return nil
	}
	parentRepo.UpdateFunc = func(ctx context.Context, p *models.Parent) error {
		return nil
	}
	taskRepo.CreateFunc = func(ctx context.Context, tsk *models.Task) error {
		tsk.ID = nextID("task")
		return nil
	}
	taskRepo.UpdateFunc = func(ctx context.Context, tsk *models.Task) error {
		return nil
	}
	taskNoteRepo.CreateFunc = func(ctx context.Context, n *models.TaskNote) error {
		n.ID = nextID("note")
		return nil
	}
	expenseRepo.CreateFunc = func(ctx context.Context, e *models.Expense, splits []*models.ExpenseSplit) error {
		e.ID = nextID("expense")
		for _, sp := range splits {
			sp.ID = nextID("split")
		}
		return nil
	}
	expenseRepo.SetSplitSettledFunc = func(ctx context.Context, splitID string, settled bool) error {
		return nil
	}
	documentRepo.CreateFunc = func(ctx context.Context, d *models.Document) error {
		d.ID = nextID("document")
		return nil
	}
	activityRepo.CreateFunc = func(ctx context.Context, a *models.ActivityEntry) error {
		a.ID = nextID("activity")
		return nil
	}
	fileStorage.UploadFunc = func(ctx context.Context, path, contentType string, content io.Reader) error {
		return nil
	}

	authService := service.NewAuthService(userRepo, &mockrepository.MockPasswordResetRepository{}, testSecret, nil)

	svc := service.NewDemoService(
		userRepo, familyRepo, memberRepo, parentRepo,
		taskRepo, taskNoteRepo, expenseRepo, documentRepo, activityRepo,
		fileStorage, authService,
	)
	return svc, userRepo, memberRepo, taskRepo, expenseRepo, documentRepo
}

func TestStartDemoSuccess(t *testing.T) {
	svc, _, _, _, _, _ := newTestDemoServiceDeps(t)
	ctx := context.Background()

	resp, err := svc.StartDemo(ctx)

	require.NoError(t, err)
	require.NotNil(t, resp)
	assert.NotEmpty(t, resp.Token)
	require.NotNil(t, resp.User)
	// Daniel (siblingDaniel, index 0) is demoseed's primary sibling — the
	// account authService.IssueToken must have been called with.
	assert.Equal(t, "Daniel", resp.User.FirstName)
	assert.Equal(t, "Marsh", resp.User.LastName)
	assert.True(t, resp.User.IsDemo)
	assert.NotNil(t, resp.User.DemoExpiresAt)
}

func TestConvertDemoRejectsNonDemoUser(t *testing.T) {
	svc, userRepo, memberRepo, _, _, _ := newTestDemoServiceDeps(t)
	ctx := context.Background()

	userRepo.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) {
		assert.Equal(t, "user-1", id)
		return &models.User{ID: "user-1", Email: "demo-daniel-abc123@demo.caretree.app", IsDemo: false}, nil
	}
	userRepo.ConvertFromDemoFunc = func(ctx context.Context, id, email, passwordHash, firstName, lastName string) error {
		t.Fatal("ConvertFromDemo should not be called for a non-demo user")
		return nil
	}
	memberRepo.ListByUserFunc = func(ctx context.Context, userID string) ([]*models.Member, error) {
		t.Fatal("MemberRepository.ListByUser should not be called for a non-demo user")
		return nil, nil
	}
	memberRepo.DeleteFunc = func(ctx context.Context, id string) error {
		t.Fatal("MemberRepository.Delete should not be called for a non-demo user")
		return nil
	}

	resp, err := svc.ConvertDemo(ctx, "user-1", service.ConvertDemoInput{
		Email:     "real@example.com",
		Password:  "supersecret123",
		FirstName: "Jane",
		LastName:  "Doe",
	})

	assert.Nil(t, resp)
	assert.ErrorIs(t, err, service.ErrNotDemo)
}

func TestConvertDemoRejectsTakenEmail(t *testing.T) {
	svc, userRepo, memberRepo, _, _, _ := newTestDemoServiceDeps(t)
	ctx := context.Background()

	demoUser := &models.User{ID: "user-1", Email: "demo-daniel-abc123@demo.caretree.app", FirstName: "Daniel", LastName: "Marsh", IsDemo: true}
	otherUser := &models.User{ID: "user-2", Email: "real@example.com"}

	userRepo.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) {
		return demoUser, nil
	}
	userRepo.FindByEmailFunc = func(ctx context.Context, email string) (*models.User, error) {
		assert.Equal(t, "real@example.com", email)
		return otherUser, nil
	}
	userRepo.ConvertFromDemoFunc = func(ctx context.Context, id, email, passwordHash, firstName, lastName string) error {
		t.Fatal("ConvertFromDemo should not be called when the requested email is taken")
		return nil
	}
	memberRepo.ListByUserFunc = func(ctx context.Context, userID string) ([]*models.Member, error) {
		t.Fatal("MemberRepository.ListByUser should not be called when the requested email is taken")
		return nil, nil
	}

	resp, err := svc.ConvertDemo(ctx, "user-1", service.ConvertDemoInput{
		Email:     "real@example.com",
		Password:  "supersecret123",
		FirstName: "Jane",
		LastName:  "Doe",
	})

	assert.Nil(t, resp)
	assert.ErrorIs(t, err, service.ErrEmailTaken)
}

func TestConvertDemoSuccess(t *testing.T) {
	svc, userRepo, memberRepo, taskRepo, expenseRepo, documentRepo := newTestDemoServiceDeps(t)
	ctx := context.Background()

	demoUser := &models.User{ID: "user-1", Email: "demo-daniel-abc123@demo.caretree.app", FirstName: "Daniel", LastName: "Marsh", IsDemo: true}

	userRepo.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) {
		assert.Equal(t, "user-1", id)
		return demoUser, nil
	}
	userRepo.FindByEmailFunc = func(ctx context.Context, email string) (*models.User, error) {
		assert.Equal(t, "jane@example.com", email)
		return nil, repository.ErrUserNotFound
	}

	var convertedID, convertedEmail, convertedHash, convertedFirst, convertedLast string
	userRepo.ConvertFromDemoFunc = func(ctx context.Context, id, email, passwordHash, firstName, lastName string) error {
		convertedID, convertedEmail, convertedHash, convertedFirst, convertedLast = id, email, passwordHash, firstName, lastName
		return nil
	}

	memberships := []*models.Member{
		{ID: "member-1", FamilyID: "family-1", UserID: "user-1"},
		{ID: "member-2", FamilyID: "family-2", UserID: "user-1"},
	}
	memberRepo.ListByUserFunc = func(ctx context.Context, userID string) ([]*models.Member, error) {
		assert.Equal(t, "user-1", userID)
		return memberships, nil
	}
	// Each membership's family has exactly one other member to reassign
	// content to — family-1 -> member-1-sibling, family-2 -> member-2-sibling.
	memberRepo.ListByFamilyFunc = func(ctx context.Context, familyID string) ([]*models.Member, error) {
		switch familyID {
		case "family-1":
			return []*models.Member{
				{ID: "member-1", FamilyID: "family-1", UserID: "user-1"},
				{ID: "member-1-sibling", FamilyID: "family-1", UserID: "user-sibling-1"},
			}, nil
		case "family-2":
			return []*models.Member{
				{ID: "member-2", FamilyID: "family-2", UserID: "user-1"},
				{ID: "member-2-sibling", FamilyID: "family-2", UserID: "user-sibling-2"},
			}, nil
		}
		t.Fatalf("ListByFamily called with unexpected family id %q", familyID)
		return nil, nil
	}
	taskRepo.ReassignCreatedByFunc = func(ctx context.Context, fromMemberID, toMemberID string) error {
		return nil
	}
	expenseRepo.ReassignPaidByFunc = func(ctx context.Context, fromMemberID, toMemberID string) error {
		return nil
	}
	documentRepo.ReassignUploadedByFunc = func(ctx context.Context, fromMemberID, toMemberID string) error {
		return nil
	}
	var deletedIDs []string
	memberRepo.DeleteFunc = func(ctx context.Context, id string) error {
		deletedIDs = append(deletedIDs, id)
		return nil
	}

	resp, err := svc.ConvertDemo(ctx, "user-1", service.ConvertDemoInput{
		Email:     "Jane@Example.com",
		Password:  "supersecret123",
		FirstName: " Jane ",
		LastName:  " Doe ",
	})

	require.NoError(t, err)
	require.NotNil(t, resp)
	assert.NotEmpty(t, resp.Token)

	assert.Equal(t, "user-1", convertedID)
	assert.Equal(t, "jane@example.com", convertedEmail)
	assert.NotEmpty(t, convertedHash)
	assert.NotEqual(t, "supersecret123", convertedHash)
	assert.Equal(t, "Jane", convertedFirst)
	assert.Equal(t, "Doe", convertedLast)

	assert.ElementsMatch(t, []string{"member-1", "member-2"}, deletedIDs)

	require.NotNil(t, resp.User)
	assert.False(t, resp.User.IsDemo)
	assert.Nil(t, resp.User.DemoExpiresAt)
	assert.Equal(t, "jane@example.com", resp.User.Email)
	// Settings reads has_password straight from this response: a false
	// here hides the current-password field and every change then 403s.
	assert.True(t, resp.User.HasPassword, "a converted account has a password")
}

// TestConvertDemoReassignsContentBeforeDeletingMembership covers the bug
// found during Task 25's live Playwright verification: tasks.created_by,
// expenses.paid_by, and documents.uploaded_by all reference members(id) with
// NOT NULL + ON DELETE RESTRICT, so deleting the converting member's
// membership before reassigning its content 500s with a foreign-key
// violation in production (mocks never caught this because they don't
// enforce real constraints). A callOrder recorder — shared across every
// mock closure, the same technique demo_cleanup_service_test.go uses — lets
// this test assert the three reassignment calls happen, with the correct
// from/to member IDs, strictly before MemberRepository.Delete is called for
// the converting membership. A reordering regression (delete-then-reassign)
// would fail this test even though every call still "happens eventually".
func TestConvertDemoReassignsContentBeforeDeletingMembership(t *testing.T) {
	svc, userRepo, memberRepo, taskRepo, expenseRepo, documentRepo := newTestDemoServiceDeps(t)
	ctx := context.Background()

	demoUser := &models.User{ID: "user-1", Email: "demo-daniel-abc123@demo.caretree.app", FirstName: "Daniel", LastName: "Marsh", IsDemo: true}

	userRepo.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) {
		return demoUser, nil
	}
	userRepo.FindByEmailFunc = func(ctx context.Context, email string) (*models.User, error) {
		return nil, repository.ErrUserNotFound
	}
	userRepo.ConvertFromDemoFunc = func(ctx context.Context, id, email, passwordHash, firstName, lastName string) error {
		return nil
	}

	const (
		familyID      = "family-1"
		convertingID  = "member-1"
		otherMemberID = "member-2"
	)
	memberRepo.ListByUserFunc = func(ctx context.Context, userID string) ([]*models.Member, error) {
		return []*models.Member{{ID: convertingID, FamilyID: familyID, UserID: "user-1"}}, nil
	}
	// convertingID is listed FIRST here specifically so a naive "always
	// pick family members[0]" implementation — one that forgot to skip the
	// converting member itself — would wrongly reassign content back onto
	// convertingID and get caught by the assert.Equal(otherMemberID, ...)
	// checks below. Production code must skip convertingID regardless of
	// position in the list; this ordering is what actually proves that.
	memberRepo.ListByFamilyFunc = func(ctx context.Context, fid string) ([]*models.Member, error) {
		assert.Equal(t, familyID, fid)
		return []*models.Member{
			{ID: convertingID, FamilyID: familyID, UserID: "user-1"},
			{ID: otherMemberID, FamilyID: familyID, UserID: "user-sibling"},
		}, nil
	}

	var callOrder []string
	var reassignCreatedByFrom, reassignCreatedByTo string
	var reassignPaidByFrom, reassignPaidByTo string
	var reassignUploadedByFrom, reassignUploadedByTo string

	taskRepo.ReassignCreatedByFunc = func(ctx context.Context, fromMemberID, toMemberID string) error {
		callOrder = append(callOrder, "reassign_created_by")
		reassignCreatedByFrom, reassignCreatedByTo = fromMemberID, toMemberID
		return nil
	}
	expenseRepo.ReassignPaidByFunc = func(ctx context.Context, fromMemberID, toMemberID string) error {
		callOrder = append(callOrder, "reassign_paid_by")
		reassignPaidByFrom, reassignPaidByTo = fromMemberID, toMemberID
		return nil
	}
	documentRepo.ReassignUploadedByFunc = func(ctx context.Context, fromMemberID, toMemberID string) error {
		callOrder = append(callOrder, "reassign_uploaded_by")
		reassignUploadedByFrom, reassignUploadedByTo = fromMemberID, toMemberID
		return nil
	}
	memberRepo.DeleteFunc = func(ctx context.Context, id string) error {
		assert.Equal(t, convertingID, id)
		callOrder = append(callOrder, "delete_membership:"+id)
		return nil
	}

	resp, err := svc.ConvertDemo(ctx, "user-1", service.ConvertDemoInput{
		Email:     "jane@example.com",
		Password:  "supersecret123",
		FirstName: "Jane",
		LastName:  "Doe",
	})

	require.NoError(t, err)
	require.NotNil(t, resp)

	// All three reassignments ran from the converting member onto the other
	// (surviving) member of the same family.
	assert.Equal(t, convertingID, reassignCreatedByFrom)
	assert.Equal(t, otherMemberID, reassignCreatedByTo)
	assert.Equal(t, convertingID, reassignPaidByFrom)
	assert.Equal(t, otherMemberID, reassignPaidByTo)
	assert.Equal(t, convertingID, reassignUploadedByFrom)
	assert.Equal(t, otherMemberID, reassignUploadedByTo)

	// Ordering: every reassignment call must appear strictly before the
	// Delete call for the converting membership — the entire point of the
	// fix. Find each milestone's index and compare directly rather than
	// trusting a hand-rolled state machine.
	indexOf := func(target string) int {
		for i, c := range callOrder {
			if c == target {
				return i
			}
		}
		t.Fatalf("expected call %q not found in callOrder %v", target, callOrder)
		return -1
	}
	deleteIdx := indexOf("delete_membership:" + convertingID)
	reassignIdxs := []int{
		indexOf("reassign_created_by"),
		indexOf("reassign_paid_by"),
		indexOf("reassign_uploaded_by"),
	}
	for _, idx := range reassignIdxs {
		assert.Less(t, idx, deleteIdx, "expected every reassignment call to happen before Delete; callOrder=%v", callOrder)
	}
}
