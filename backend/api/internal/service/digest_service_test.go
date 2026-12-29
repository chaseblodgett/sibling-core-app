package service_test

import (
	"context"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"sibling-core/api/internal/mailer"
	"sibling-core/api/internal/models"
	"sibling-core/api/internal/service"
	mockmailer "sibling-core/api/test/mock/mock_mailer"
	mockrepository "sibling-core/api/test/mock/mock_repository"
)

type digestFixtures struct {
	prefsRepo    *mockrepository.MockNotificationPreferencesRepository
	memberRepo   *mockrepository.MockMemberRepository
	familyRepo   *mockrepository.MockFamilyRepository
	activityRepo *mockrepository.MockActivityRepository
	mailer       *mockmailer.MockMailer
	userRepo     *mockrepository.MockUserRepository
}

func newTestDigestService(t *testing.T) (service.DigestService, *digestFixtures) {
	t.Helper()
	f := &digestFixtures{
		prefsRepo:    &mockrepository.MockNotificationPreferencesRepository{},
		memberRepo:   &mockrepository.MockMemberRepository{},
		familyRepo:   &mockrepository.MockFamilyRepository{},
		activityRepo: &mockrepository.MockActivityRepository{},
		mailer:       &mockmailer.MockMailer{},
		userRepo: &mockrepository.MockUserRepository{
			FindByIDFunc: func(ctx context.Context, id string) (*models.User, error) {
				return &models.User{ID: id, IsDemo: false}, nil
			},
		},
	}
	svc := service.NewDigestService(f.prefsRepo, f.memberRepo, f.familyRepo, f.activityRepo, f.mailer, f.userRepo)
	return svc, f
}

func oneFamilyOneMember(f *digestFixtures, familyID, familyName string, entries []*models.ActivityEntry) {
	f.memberRepo.ListByUserFunc = func(ctx context.Context, userID string) ([]*models.Member, error) {
		return []*models.Member{{ID: "member-1", FamilyID: familyID, UserID: userID, Email: "sib@example.com", FullName: "Sib"}}, nil
	}
	f.familyRepo.GetByIDFunc = func(ctx context.Context, id string) (*models.Family, error) {
		return &models.Family{ID: familyID, Name: familyName}, nil
	}
	f.activityRepo.ListByFamilySinceFunc = func(ctx context.Context, famID string, since time.Time, limit int) ([]*models.ActivityEntry, error) {
		return entries, nil
	}
}

func TestRunDigestsSendsWhenNeverSentBefore(t *testing.T) {
	svc, f := newTestDigestService(t)

	f.prefsRepo.ListByCadenceFunc = func(ctx context.Context, cadence string) ([]*models.NotificationPreferences, error) {
		if cadence != "daily" {
			return nil, nil
		}
		return []*models.NotificationPreferences{{UserID: "user-1", DigestCadence: "daily"}}, nil
	}
	oneFamilyOneMember(f, "family-1", "The Garcias", []*models.ActivityEntry{
		{ActorName: "Jamie", Verb: "task.completed", SubjectLabel: "Pick up prescription"},
	})

	var sent *mailer.DigestEmail
	var upserted *models.NotificationPreferences
	f.mailer.SendDigestFunc = func(ctx context.Context, email mailer.DigestEmail) error {
		sent = &email
		return nil
	}
	f.prefsRepo.UpsertFunc = func(ctx context.Context, prefs *models.NotificationPreferences) error {
		upserted = prefs
		return nil
	}

	err := svc.RunDigests(context.Background())

	require.NoError(t, err)
	require.NotNil(t, sent, "expected a digest to be sent for a user who has never received one")
	assert.Equal(t, "sib@example.com", sent.To)
	require.Len(t, sent.Sections, 1)
	assert.Equal(t, "The Garcias", sent.Sections[0].FamilyName)
	assert.Equal(t, []string{"Jamie completed Pick up prescription"}, sent.Sections[0].Lines)
	require.NotNil(t, upserted)
	require.NotNil(t, upserted.LastDigestSentAt)
}

func TestRunDigestsSkipsUserNotYetDue(t *testing.T) {
	svc, f := newTestDigestService(t)

	recentSend := time.Now().Add(-1 * time.Hour)
	f.prefsRepo.ListByCadenceFunc = func(ctx context.Context, cadence string) ([]*models.NotificationPreferences, error) {
		if cadence != "daily" {
			return nil, nil
		}
		return []*models.NotificationPreferences{{UserID: "user-1", DigestCadence: "daily", LastDigestSentAt: &recentSend}}, nil
	}
	oneFamilyOneMember(f, "family-1", "The Garcias", []*models.ActivityEntry{
		{ActorName: "Jamie", Verb: "task.completed", SubjectLabel: "Pick up prescription"},
	})

	sendCalled := false
	f.mailer.SendDigestFunc = func(ctx context.Context, email mailer.DigestEmail) error {
		sendCalled = true
		return nil
	}

	err := svc.RunDigests(context.Background())

	require.NoError(t, err)
	assert.False(t, sendCalled, "a daily digest sent an hour ago is not due yet")
}

// TestRunDigestsSkipsDemoUser covers Finding #3 of the final whole-branch
// review: sendDigest's `if user.IsDemo { return }` guard (added in
// Milestone E) had no test proving it actually fires — every other digest
// test here wires userRepo.FindByIDFunc to return IsDemo: false (via
// newTestDigestService's default). Here FindByIDFunc is overridden to
// return IsDemo: true for the due, never-sent-before user, and
// f.mailer.SendDigestFunc is wired to t.Fatal if called at all — if the
// IsDemo guard were removed, sendDigest would reach the mailer and this
// test would fail on that Fatal instead of passing.
func TestRunDigestsSkipsDemoUser(t *testing.T) {
	svc, f := newTestDigestService(t)

	f.prefsRepo.ListByCadenceFunc = func(ctx context.Context, cadence string) ([]*models.NotificationPreferences, error) {
		if cadence != "daily" {
			return nil, nil
		}
		return []*models.NotificationPreferences{{UserID: "user-demo", DigestCadence: "daily"}}, nil
	}
	oneFamilyOneMember(f, "family-1", "The Garcias", []*models.ActivityEntry{
		{ActorName: "Jamie", Verb: "task.completed", SubjectLabel: "Pick up prescription"},
	})
	f.userRepo.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) {
		return &models.User{ID: id, IsDemo: true}, nil
	}
	f.mailer.SendDigestFunc = func(ctx context.Context, email mailer.DigestEmail) error {
		t.Fatal("SendDigest should not be called when the recipient is a demo account")
		return nil
	}

	err := svc.RunDigests(context.Background())

	require.NoError(t, err)
}

func TestRunDigestsSendsWeeklyPastSevenDays(t *testing.T) {
	svc, f := newTestDigestService(t)

	eightDaysAgo := time.Now().Add(-8 * 24 * time.Hour)
	f.prefsRepo.ListByCadenceFunc = func(ctx context.Context, cadence string) ([]*models.NotificationPreferences, error) {
		if cadence != "weekly" {
			return nil, nil
		}
		return []*models.NotificationPreferences{{UserID: "user-1", DigestCadence: "weekly", LastDigestSentAt: &eightDaysAgo}}, nil
	}
	oneFamilyOneMember(f, "family-1", "The Garcias", []*models.ActivityEntry{
		{ActorName: "Jamie", Verb: "expense.created", SubjectLabel: "Groceries"},
	})
	f.prefsRepo.UpsertFunc = func(ctx context.Context, prefs *models.NotificationPreferences) error { return nil }

	sendCalled := false
	f.mailer.SendDigestFunc = func(ctx context.Context, email mailer.DigestEmail) error {
		sendCalled = true
		return nil
	}

	err := svc.RunDigests(context.Background())

	require.NoError(t, err)
	assert.True(t, sendCalled, "a weekly digest last sent 8 days ago is due")
}

func TestRunDigestsSkipsSendWhenNoActivity(t *testing.T) {
	svc, f := newTestDigestService(t)

	f.prefsRepo.ListByCadenceFunc = func(ctx context.Context, cadence string) ([]*models.NotificationPreferences, error) {
		if cadence != "daily" {
			return nil, nil
		}
		return []*models.NotificationPreferences{{UserID: "user-1", DigestCadence: "daily"}}, nil
	}
	oneFamilyOneMember(f, "family-1", "The Garcias", nil)

	sendCalled := false
	upsertCalled := false
	f.mailer.SendDigestFunc = func(ctx context.Context, email mailer.DigestEmail) error {
		sendCalled = true
		return nil
	}
	f.prefsRepo.UpsertFunc = func(ctx context.Context, prefs *models.NotificationPreferences) error {
		upsertCalled = true
		return nil
	}

	err := svc.RunDigests(context.Background())

	require.NoError(t, err)
	assert.False(t, sendCalled, "nothing happened since the last digest, so no email should go out")
	assert.False(t, upsertCalled, "LastDigestSentAt must not advance when nothing was sent")
}

func TestRunDigestsAggregatesAcrossFamilies(t *testing.T) {
	svc, f := newTestDigestService(t)

	f.prefsRepo.ListByCadenceFunc = func(ctx context.Context, cadence string) ([]*models.NotificationPreferences, error) {
		if cadence != "daily" {
			return nil, nil
		}
		return []*models.NotificationPreferences{{UserID: "user-1", DigestCadence: "daily"}}, nil
	}
	f.memberRepo.ListByUserFunc = func(ctx context.Context, userID string) ([]*models.Member, error) {
		return []*models.Member{
			{ID: "member-1", FamilyID: "family-1", UserID: userID, Email: "sib@example.com", FullName: "Sib"},
			{ID: "member-2", FamilyID: "family-2", UserID: userID, Email: "sib@example.com", FullName: "Sib"},
		}, nil
	}
	f.familyRepo.GetByIDFunc = func(ctx context.Context, id string) (*models.Family, error) {
		if id == "family-1" {
			return &models.Family{ID: id, Name: "The Garcias"}, nil
		}
		return &models.Family{ID: id, Name: "The Smiths"}, nil
	}
	f.activityRepo.ListByFamilySinceFunc = func(ctx context.Context, famID string, since time.Time, limit int) ([]*models.ActivityEntry, error) {
		if famID == "family-1" {
			return []*models.ActivityEntry{{ActorName: "Jamie", Verb: "task.completed", SubjectLabel: "Pick up prescription"}}, nil
		}
		return []*models.ActivityEntry{{ActorName: "Alex", Verb: "document.uploaded", SubjectLabel: "Insurance card"}}, nil
	}
	f.prefsRepo.UpsertFunc = func(ctx context.Context, prefs *models.NotificationPreferences) error { return nil }

	var sent *mailer.DigestEmail
	f.mailer.SendDigestFunc = func(ctx context.Context, email mailer.DigestEmail) error {
		sent = &email
		return nil
	}

	err := svc.RunDigests(context.Background())

	require.NoError(t, err)
	require.NotNil(t, sent)
	require.Len(t, sent.Sections, 2, "a user in two families with activity in both gets one section per family")
}

func TestRunDigestsContinuesAfterOneUsersSendFails(t *testing.T) {
	svc, f := newTestDigestService(t)

	f.prefsRepo.ListByCadenceFunc = func(ctx context.Context, cadence string) ([]*models.NotificationPreferences, error) {
		if cadence != "daily" {
			return nil, nil
		}
		return []*models.NotificationPreferences{
			{UserID: "user-fails", DigestCadence: "daily"},
			{UserID: "user-ok", DigestCadence: "daily"},
		}, nil
	}
	f.memberRepo.ListByUserFunc = func(ctx context.Context, userID string) ([]*models.Member, error) {
		return []*models.Member{{ID: "member-1", FamilyID: "family-1", UserID: userID, Email: userID + "@example.com", FullName: userID}}, nil
	}
	f.familyRepo.GetByIDFunc = func(ctx context.Context, id string) (*models.Family, error) {
		return &models.Family{ID: id, Name: "The Garcias"}, nil
	}
	f.activityRepo.ListByFamilySinceFunc = func(ctx context.Context, famID string, since time.Time, limit int) ([]*models.ActivityEntry, error) {
		return []*models.ActivityEntry{{ActorName: "Jamie", Verb: "task.completed", SubjectLabel: "Pick up prescription"}}, nil
	}

	var upsertedUsers []string
	f.prefsRepo.UpsertFunc = func(ctx context.Context, prefs *models.NotificationPreferences) error {
		upsertedUsers = append(upsertedUsers, prefs.UserID)
		return nil
	}
	f.mailer.SendDigestFunc = func(ctx context.Context, email mailer.DigestEmail) error {
		if email.To == "user-fails@example.com" {
			return assert.AnError
		}
		return nil
	}

	err := svc.RunDigests(context.Background())

	require.NoError(t, err, "one user's send failure must not fail the whole run")
	assert.NotContains(t, upsertedUsers, "user-fails", "a failed send must not advance that user's LastDigestSentAt")
	assert.Contains(t, upsertedUsers, "user-ok")
}
