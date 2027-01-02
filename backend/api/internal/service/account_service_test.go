package service_test

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"sibling-core/api/internal/models"
	"sibling-core/api/internal/repository"
	"sibling-core/api/internal/service"
	mockrepository "sibling-core/api/test/mock/mock_repository"
	mockservice "sibling-core/api/test/mock/mock_service"
	mockstorage "sibling-core/api/test/mock/mock_storage"
)

// accountFixture wires an AccountService whose every write is recorded in
// writes, so a test can assert that nothing was written.
type accountFixture struct {
	svc        service.AccountService
	user       *models.User
	auth       *mockservice.MockAuthService
	writes     []string
	left       []repository.LeaveSharedFamilyInput
	storageDel []string
}

// newAccountFixture sets up a user (jane@example.com) with the given
// memberships; membersByFamily lists everyone in each family, including her.
func newAccountFixture(t *testing.T, memberships []*models.Member, membersByFamily map[string][]*models.Member) *accountFixture {
	t.Helper()
	f := &accountFixture{user: &models.User{ID: "u1", Email: "jane@example.com"}}

	userRepo := &mockrepository.MockUserRepository{
		FindByIDFunc: func(ctx context.Context, id string) (*models.User, error) { return f.user, nil },
		DeleteFunc: func(ctx context.Context, id string) error {
			assert.Equal(t, "u1", id)
			f.writes = append(f.writes, "user.Delete")
			return nil
		},
	}
	memberRepo := &mockrepository.MockMemberRepository{
		ListByUserFunc: func(ctx context.Context, userID string) ([]*models.Member, error) { return memberships, nil },
		ListByFamilyFunc: func(ctx context.Context, familyID string) ([]*models.Member, error) {
			return membersByFamily[familyID], nil
		},
		DeleteFunc: func(ctx context.Context, id string) error {
			f.writes = append(f.writes, "member.Delete")
			return nil
		},
	}
	familyRepo := &mockrepository.MockFamilyRepository{
		GetByIDFunc: func(ctx context.Context, id string) (*models.Family, error) {
			return &models.Family{ID: id, Name: "Marsh"}, nil
		},
		DeleteFunc: func(ctx context.Context, id string) error {
			f.writes = append(f.writes, "family.Delete:"+id)
			return nil
		},
	}
	documentRepo := &mockrepository.MockDocumentRepository{
		ListByFamilyFunc: func(ctx context.Context, familyID string, parentID *string) ([]*models.Document, error) {
			return []*models.Document{{StoragePath: familyID + "/a.pdf"}, {StoragePath: familyID + "/b.pdf"}}, nil
		},
	}
	accountRepo := &mockrepository.MockAccountRepository{
		LeaveSharedFamilyFunc: func(ctx context.Context, in repository.LeaveSharedFamilyInput) error {
			f.writes = append(f.writes, "account.LeaveSharedFamily")
			f.left = append(f.left, in)
			return nil
		},
	}
	fileStorage := &mockstorage.MockStorage{
		DeleteFunc: func(ctx context.Context, path string) error {
			f.writes = append(f.writes, "storage.Delete")
			f.storageDel = append(f.storageDel, path)
			return nil
		},
	}
	f.auth = &mockservice.MockAuthService{}
	f.svc = service.NewAccountService(userRepo, memberRepo, familyRepo, documentRepo, accountRepo, fileStorage, f.auth)
	return f
}

func confirm() models.DeleteAccountInput {
	return models.DeleteAccountInput{Email: "  Jane@Example.com ", CurrentPassword: "pw"}
}

func TestDeleteAccountSoloFamilyIsDeletedWithStorage(t *testing.T) {
	me := &models.Member{ID: "m1", FamilyID: "f1", UserID: "u1", Role: "owner"}
	f := newAccountFixture(t, []*models.Member{me}, map[string][]*models.Member{"f1": {me}})

	require.NoError(t, f.svc.DeleteAccount(context.Background(), "u1", confirm()))

	assert.Equal(t, []string{"f1/a.pdf", "f1/b.pdf"}, f.storageDel)
	assert.Equal(t, []string{"storage.Delete", "storage.Delete", "family.Delete:f1", "user.Delete"}, f.writes)
	assert.Empty(t, f.left)
}

func TestDeleteAccountSharedFamilyReassignsAndKeepsFamily(t *testing.T) {
	me := &models.Member{ID: "m1", FamilyID: "f1", UserID: "u1", Role: "owner"}
	other := &models.Member{ID: "m2", FamilyID: "f1", UserID: "u2", Role: "owner"}
	f := newAccountFixture(t, []*models.Member{me}, map[string][]*models.Member{"f1": {me, other}})

	require.NoError(t, f.svc.DeleteAccount(context.Background(), "u1", confirm()))

	assert.Equal(t, []repository.LeaveSharedFamilyInput{
		{FamilyID: "f1", MemberID: "m1", UserID: "u1", TargetMemberID: "m2", TargetUserID: "u2"},
	}, f.left)
	assert.Equal(t, []string{"account.LeaveSharedFamily", "user.Delete"}, f.writes)
}

func TestDeleteAccountPrefersAnotherOwnerOverEarlierMember(t *testing.T) {
	now := time.Now()
	me := &models.Member{ID: "m1", FamilyID: "f1", UserID: "u1", Role: "owner", JoinedAt: now.Add(-4 * time.Hour)}
	earlyMember := &models.Member{ID: "m2", FamilyID: "f1", UserID: "u2", Role: "member", JoinedAt: now.Add(-3 * time.Hour)}
	lateOwner := &models.Member{ID: "m3", FamilyID: "f1", UserID: "u3", Role: "owner", JoinedAt: now.Add(-1 * time.Hour)}
	f := newAccountFixture(t, []*models.Member{me}, map[string][]*models.Member{"f1": {me, earlyMember, lateOwner}})

	require.NoError(t, f.svc.DeleteAccount(context.Background(), "u1", confirm()))

	require.Len(t, f.left, 1)
	assert.Equal(t, "m3", f.left[0].TargetMemberID)
	assert.Equal(t, "u3", f.left[0].TargetUserID)
}

func TestDeleteAccountFallsBackToEarliestJoinedMember(t *testing.T) {
	now := time.Now()
	me := &models.Member{ID: "m1", FamilyID: "f1", UserID: "u1", Role: "member", JoinedAt: now.Add(-4 * time.Hour)}
	// No other owner: the earliest-joined other member inherits.
	late := &models.Member{ID: "m3", FamilyID: "f1", UserID: "u3", Role: "member", JoinedAt: now.Add(-1 * time.Hour)}
	early := &models.Member{ID: "m4", FamilyID: "f1", UserID: "u4", Role: "member", JoinedAt: now.Add(-2 * time.Hour)}
	f := newAccountFixture(t, []*models.Member{me}, map[string][]*models.Member{"f1": {me, late, early}})

	require.NoError(t, f.svc.DeleteAccount(context.Background(), "u1", confirm()))

	require.Len(t, f.left, 1)
	assert.Equal(t, "m4", f.left[0].TargetMemberID)
}

func TestDeleteAccountSoleOwnerWithOthersIsBlockedBeforeAnyWrite(t *testing.T) {
	// The solo family comes first in the list: the preflight must still
	// stop before it is deleted.
	solo := &models.Member{ID: "m0", FamilyID: "f0", UserID: "u1", Role: "owner"}
	me := &models.Member{ID: "m1", FamilyID: "f1", UserID: "u1", Role: "owner"}
	other := &models.Member{ID: "m2", FamilyID: "f1", UserID: "u2", Role: "member"}
	f := newAccountFixture(t, []*models.Member{solo, me}, map[string][]*models.Member{"f0": {solo}, "f1": {me, other}})

	err := f.svc.DeleteAccount(context.Background(), "u1", confirm())

	require.ErrorIs(t, err, service.ErrSoleOwner)
	var soleOwner *service.SoleOwnerError
	require.True(t, errors.As(err, &soleOwner))
	assert.Equal(t, "Marsh", soleOwner.FamilyName)
	assert.Empty(t, f.writes, "no write method may run")
	assert.Empty(t, f.storageDel)
}

func TestDeleteAccountCoOwnerPresentIsAllowed(t *testing.T) {
	me := &models.Member{ID: "m1", FamilyID: "f1", UserID: "u1", Role: "owner"}
	coOwner := &models.Member{ID: "m2", FamilyID: "f1", UserID: "u2", Role: "owner"}
	plain := &models.Member{ID: "m3", FamilyID: "f1", UserID: "u3", Role: "member"}
	f := newAccountFixture(t, []*models.Member{me}, map[string][]*models.Member{"f1": {me, plain, coOwner}})

	require.NoError(t, f.svc.DeleteAccount(context.Background(), "u1", confirm()))

	assert.Equal(t, []string{"account.LeaveSharedFamily", "user.Delete"}, f.writes)
}

func TestDeleteAccountDemoIsRefused(t *testing.T) {
	f := newAccountFixture(t, nil, nil)
	f.user.IsDemo = true

	err := f.svc.DeleteAccount(context.Background(), "u1", confirm())

	assert.ErrorIs(t, err, service.ErrDemoAccount)
	assert.Empty(t, f.writes)
}

func TestDeleteAccountWrongEmailIsRefused(t *testing.T) {
	f := newAccountFixture(t, nil, nil)
	f.auth.VerifyPasswordFunc = func(ctx context.Context, userID, password string) error {
		t.Fatal("password must not be checked before the email matches")
		return nil
	}

	err := f.svc.DeleteAccount(context.Background(), "u1", models.DeleteAccountInput{Email: "other@example.com", CurrentPassword: "pw"})

	assert.ErrorIs(t, err, service.ErrConfirmationMismatch)
	assert.Empty(t, f.writes)
}

func TestDeleteAccountWrongPasswordIsRefused(t *testing.T) {
	me := &models.Member{ID: "m1", FamilyID: "f1", UserID: "u1", Role: "owner"}
	f := newAccountFixture(t, []*models.Member{me}, map[string][]*models.Member{"f1": {me}})
	f.auth.VerifyPasswordFunc = func(ctx context.Context, userID, password string) error {
		return service.ErrWrongPassword
	}

	err := f.svc.DeleteAccount(context.Background(), "u1", confirm())

	assert.ErrorIs(t, err, service.ErrWrongPassword)
	assert.Empty(t, f.writes)
}

func TestDeleteAccountGoogleOnlySkipsThePasswordCheck(t *testing.T) {
	// VerifyPassword itself passes a Google-only account (no password to
	// check); the service must still delete, with whatever password came in.
	me := &models.Member{ID: "m1", FamilyID: "f1", UserID: "u1", Role: "owner"}
	f := newAccountFixture(t, []*models.Member{me}, map[string][]*models.Member{"f1": {me}})
	f.user.HasPassword = false
	var verified string
	f.auth.VerifyPasswordFunc = func(ctx context.Context, userID, password string) error {
		verified = password
		return nil
	}

	require.NoError(t, f.svc.DeleteAccount(context.Background(), "u1", models.DeleteAccountInput{Email: "jane@example.com"}))

	assert.Equal(t, "", verified)
	assert.Contains(t, f.writes, "user.Delete")
}
