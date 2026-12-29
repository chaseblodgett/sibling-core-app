package service_test

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"sibling-core/api/internal/models"
	"sibling-core/api/internal/service"
	mockrepository "sibling-core/api/test/mock/mock_repository"
	mockstorage "sibling-core/api/test/mock/mock_storage"
)

// newTestDemoCleanupServiceDeps wires a service.DemoCleanupService with bare
// mocks — every test sets up the *Func fields it needs and, per
// feedback_execution_style conventions elsewhere in this package, wires the
// rest to fail loudly (t.Fatalf) if called unexpectedly rather than silently
// returning zero values, so an unexpected call is caught instead of masked.
func newTestDemoCleanupServiceDeps(t *testing.T) (
	service.DemoCleanupService,
	*mockrepository.MockUserRepository,
	*mockrepository.MockMemberRepository,
	*mockrepository.MockFamilyRepository,
	*mockrepository.MockDocumentRepository,
	*mockstorage.MockStorage,
) {
	t.Helper()

	userRepo := &mockrepository.MockUserRepository{}
	memberRepo := &mockrepository.MockMemberRepository{}
	familyRepo := &mockrepository.MockFamilyRepository{}
	documentRepo := &mockrepository.MockDocumentRepository{}
	fileStorage := &mockstorage.MockStorage{}

	svc := service.NewDemoCleanupService(userRepo, memberRepo, familyRepo, documentRepo, fileStorage)
	return svc, userRepo, memberRepo, familyRepo, documentRepo, fileStorage
}

// TestCleanupExpiredDemosRemovesFamilyInOrder covers Tasks 1 and 2 of the
// brief: an expired family's documents are storage-deleted (by the exact
// paths ListByFamily returned), the family row is deleted, and every demo
// sibling's user row is deleted — and crucially, in the right order. A
// callOrder recorder is shared across every mock closure so the test can
// assert the family row is deleted only after ALL document storage deletes
// have happened, and user rows are deleted only after the family row delete
// has succeeded (families/parents.created_by reference users ON DELETE
// RESTRICT, so deleting a user first would fail in production).
func TestCleanupExpiredDemosRemovesFamilyInOrder(t *testing.T) {
	svc, userRepo, memberRepo, familyRepo, documentRepo, fileStorage := newTestDemoCleanupServiceDeps(t)
	ctx := context.Background()

	const familyID = "family-1"
	expiredUsers := []*models.User{
		{ID: "user-1", IsDemo: true},
		{ID: "user-2", IsDemo: true},
		{ID: "user-3", IsDemo: true},
	}
	docs := []*models.Document{
		{ID: "doc-1", FamilyID: familyID, StoragePath: "families/family-1/doc-1.pdf"},
		{ID: "doc-2", FamilyID: familyID, StoragePath: "families/family-1/doc-2.pdf"},
	}

	var callOrder []string
	var deletedStoragePaths []string
	var deletedUserIDs []string

	userRepo.ListExpiredDemoFunc = func(ctx context.Context, before time.Time) ([]*models.User, error) {
		return expiredUsers, nil
	}
	memberRepo.ListByUserFunc = func(ctx context.Context, userID string) ([]*models.Member, error) {
		for _, u := range expiredUsers {
			if u.ID == userID {
				return []*models.Member{{ID: "member-" + userID, FamilyID: familyID, UserID: userID}}, nil
			}
		}
		t.Fatalf("ListByUser called with unexpected user id %q", userID)
		return nil, nil
	}
	documentRepo.ListByFamilyFunc = func(ctx context.Context, fid string, parentID *string) ([]*models.Document, error) {
		if fid != familyID {
			t.Fatalf("ListByFamily called with unexpected family id %q", fid)
		}
		callOrder = append(callOrder, "list_documents")
		return docs, nil
	}
	fileStorage.DeleteFunc = func(ctx context.Context, path string) error {
		callOrder = append(callOrder, "delete_storage:"+path)
		deletedStoragePaths = append(deletedStoragePaths, path)
		return nil
	}
	familyRepo.DeleteFunc = func(ctx context.Context, id string) error {
		if id != familyID {
			t.Fatalf("FamilyRepository.Delete called with unexpected family id %q", id)
		}
		callOrder = append(callOrder, "delete_family")
		return nil
	}
	userRepo.DeleteFunc = func(ctx context.Context, id string) error {
		callOrder = append(callOrder, "delete_user:"+id)
		deletedUserIDs = append(deletedUserIDs, id)
		return nil
	}

	err := svc.CleanupExpiredDemos(ctx)
	require.NoError(t, err)

	// All the right calls happened, with the right arguments.
	assert.ElementsMatch(t, []string{"families/family-1/doc-1.pdf", "families/family-1/doc-2.pdf"}, deletedStoragePaths)
	assert.ElementsMatch(t, []string{"user-1", "user-2", "user-3"}, deletedUserIDs)

	// Ordering: find the index of each milestone in callOrder and check the
	// relative order directly, rather than trusting a hand-rolled state
	// machine — this is the property Task 12 cares about most, so assert it
	// plainly enough that a regression (storage-after-family, or
	// users-before-family) actually fails the test.
	indexOf := func(target string) int {
		for i, c := range callOrder {
			if c == target {
				return i
			}
		}
		t.Fatalf("expected call %q not found in callOrder %v", target, callOrder)
		return -1
	}
	listDocsIdx := indexOf("list_documents")
	deleteFamilyIdx := indexOf("delete_family")
	storageDeleteIdxs := []int{
		indexOf("delete_storage:families/family-1/doc-1.pdf"),
		indexOf("delete_storage:families/family-1/doc-2.pdf"),
	}
	userDeleteIdxs := []int{
		indexOf("delete_user:user-1"),
		indexOf("delete_user:user-2"),
		indexOf("delete_user:user-3"),
	}

	for _, sdIdx := range storageDeleteIdxs {
		assert.Greater(t, sdIdx, listDocsIdx, "storage delete must happen after documents are listed")
		assert.Less(t, sdIdx, deleteFamilyIdx, "storage delete must happen before the family row is deleted")
	}
	for _, udIdx := range userDeleteIdxs {
		assert.Greater(t, udIdx, deleteFamilyIdx, "user delete must happen after the family row is deleted")
	}
}

// TestCleanupExpiredDemosLeavesOtherUsersAndFamiliesAlone covers Task 3: only
// users returned by ListExpiredDemo are acted on. userRepo.DeleteFunc,
// familyRepo.DeleteFunc, memberRepo.ListByUserFunc, and
// documentRepo.ListByFamilyFunc all t.Fatalf on any id outside the expired
// set, so a grouping/orphan bug that reached for the wrong id would fail the
// test rather than silently pass.
func TestCleanupExpiredDemosLeavesOtherUsersAndFamiliesAlone(t *testing.T) {
	svc, userRepo, memberRepo, familyRepo, documentRepo, fileStorage := newTestDemoCleanupServiceDeps(t)
	ctx := context.Background()

	const expiredFamilyID = "family-expired"
	expiredUsers := []*models.User{
		{ID: "user-expired", IsDemo: true},
	}

	userRepo.ListExpiredDemoFunc = func(ctx context.Context, before time.Time) ([]*models.User, error) {
		return expiredUsers, nil
	}
	memberRepo.ListByUserFunc = func(ctx context.Context, userID string) ([]*models.Member, error) {
		if userID != "user-expired" {
			t.Fatalf("ListByUser called for unexpected user id %q (only user-expired should be touched)", userID)
		}
		return []*models.Member{{ID: "member-expired", FamilyID: expiredFamilyID, UserID: userID}}, nil
	}
	documentRepo.ListByFamilyFunc = func(ctx context.Context, familyID string, parentID *string) ([]*models.Document, error) {
		if familyID != expiredFamilyID {
			t.Fatalf("ListByFamily called for unexpected family id %q (only family-expired should be touched)", familyID)
		}
		return nil, nil
	}
	familyRepo.DeleteFunc = func(ctx context.Context, id string) error {
		if id != expiredFamilyID {
			t.Fatalf("FamilyRepository.Delete called for unexpected family id %q", id)
		}
		return nil
	}
	userRepo.DeleteFunc = func(ctx context.Context, id string) error {
		if id != "user-expired" {
			t.Fatalf("UserRepository.Delete called for unexpected user id %q (only user-expired should be deleted)", id)
		}
		return nil
	}
	fileStorage.DeleteFunc = func(ctx context.Context, path string) error {
		t.Fatalf("storage.Delete should not be called when the family has no documents")
		return nil
	}

	err := svc.CleanupExpiredDemos(ctx)
	require.NoError(t, err)
}

// TestCleanupExpiredDemosContinuesPastOneFamilysFailure covers Task 4: two
// expired families, the first family's FamilyRepository.Delete fails. The
// second family's cleanup (document storage deletes, family delete, user
// deletes) must still fully complete, and CleanupExpiredDemos must return a
// non-nil error reflecting the first family's failure rather than swallowing
// it or panicking.
func TestCleanupExpiredDemosContinuesPastOneFamilysFailure(t *testing.T) {
	svc, userRepo, memberRepo, familyRepo, documentRepo, fileStorage := newTestDemoCleanupServiceDeps(t)
	ctx := context.Background()

	const failingFamilyID = "family-fails"
	const okFamilyID = "family-ok"
	expiredUsers := []*models.User{
		{ID: "user-fails-1"},
		{ID: "user-ok-1"},
		{ID: "user-ok-2"},
	}
	userFamily := map[string]string{
		"user-fails-1": failingFamilyID,
		"user-ok-1":    okFamilyID,
		"user-ok-2":    okFamilyID,
	}
	okDocs := []*models.Document{
		{ID: "doc-ok-1", FamilyID: okFamilyID, StoragePath: "families/family-ok/doc-1.pdf"},
	}

	userRepo.ListExpiredDemoFunc = func(ctx context.Context, before time.Time) ([]*models.User, error) {
		return expiredUsers, nil
	}
	memberRepo.ListByUserFunc = func(ctx context.Context, userID string) ([]*models.Member, error) {
		familyID, ok := userFamily[userID]
		if !ok {
			t.Fatalf("ListByUser called with unexpected user id %q", userID)
		}
		return []*models.Member{{ID: "member-" + userID, FamilyID: familyID, UserID: userID}}, nil
	}
	documentRepo.ListByFamilyFunc = func(ctx context.Context, familyID string, parentID *string) ([]*models.Document, error) {
		switch familyID {
		case failingFamilyID:
			return nil, nil
		case okFamilyID:
			return okDocs, nil
		default:
			t.Fatalf("ListByFamily called with unexpected family id %q", familyID)
			return nil, nil
		}
	}
	var deletedStoragePaths []string
	fileStorage.DeleteFunc = func(ctx context.Context, path string) error {
		deletedStoragePaths = append(deletedStoragePaths, path)
		return nil
	}
	var deletedFamilyIDs []string
	familyRepo.DeleteFunc = func(ctx context.Context, id string) error {
		deletedFamilyIDs = append(deletedFamilyIDs, id)
		if id == failingFamilyID {
			return errors.New("boom: simulated family delete failure")
		}
		if id != okFamilyID {
			t.Fatalf("FamilyRepository.Delete called with unexpected family id %q", id)
		}
		return nil
	}
	var deletedUserIDs []string
	userRepo.DeleteFunc = func(ctx context.Context, id string) error {
		deletedUserIDs = append(deletedUserIDs, id)
		return nil
	}

	err := svc.CleanupExpiredDemos(ctx)

	require.Error(t, err, "CleanupExpiredDemos must surface the failing family's error")

	// Both families' FamilyRepository.Delete were attempted.
	assert.ElementsMatch(t, []string{failingFamilyID, okFamilyID}, deletedFamilyIDs)

	// The second (ok) family's cleanup fully completed: its document's
	// storage object was deleted and both its demo users were deleted.
	assert.Contains(t, deletedStoragePaths, "families/family-ok/doc-1.pdf")
	assert.Contains(t, deletedUserIDs, "user-ok-1")
	assert.Contains(t, deletedUserIDs, "user-ok-2")

	// The failing family's own users must NOT have been deleted — Task 12's
	// implementation stops that family's teardown once FamilyRepository.Delete
	// errors, since the family row (and FK-restricted user rows) are still
	// there.
	assert.NotContains(t, deletedUserIDs, "user-fails-1")
}

// TestCleanupExpiredDemosDeletesOrphanedUserDirectly covers Task 5: an
// expired "demo" user with zero memberships (e.g. already converted via
// ConvertDemo but is_demo/demo_expires_at weren't cleared) is deleted
// directly, with no family-level calls (ListByFamily / FamilyRepository.Delete)
// made on their behalf.
func TestCleanupExpiredDemosDeletesOrphanedUserDirectly(t *testing.T) {
	svc, userRepo, memberRepo, familyRepo, documentRepo, fileStorage := newTestDemoCleanupServiceDeps(t)
	ctx := context.Background()

	const orphanUserID = "user-orphan"

	userRepo.ListExpiredDemoFunc = func(ctx context.Context, before time.Time) ([]*models.User, error) {
		return []*models.User{{ID: orphanUserID}}, nil
	}
	memberRepo.ListByUserFunc = func(ctx context.Context, userID string) ([]*models.Member, error) {
		if userID != orphanUserID {
			t.Fatalf("ListByUser called with unexpected user id %q", userID)
		}
		return []*models.Member{}, nil
	}
	documentRepo.ListByFamilyFunc = func(ctx context.Context, familyID string, parentID *string) ([]*models.Document, error) {
		t.Fatalf("ListByFamily should not be called for an orphaned user with no memberships")
		return nil, nil
	}
	familyRepo.DeleteFunc = func(ctx context.Context, id string) error {
		t.Fatalf("FamilyRepository.Delete should not be called for an orphaned user with no memberships")
		return nil
	}
	fileStorage.DeleteFunc = func(ctx context.Context, path string) error {
		t.Fatalf("storage.Delete should not be called for an orphaned user with no memberships")
		return nil
	}
	var deletedUserIDs []string
	userRepo.DeleteFunc = func(ctx context.Context, id string) error {
		deletedUserIDs = append(deletedUserIDs, id)
		return nil
	}

	err := svc.CleanupExpiredDemos(ctx)
	require.NoError(t, err)

	assert.Equal(t, []string{orphanUserID}, deletedUserIDs)
}
