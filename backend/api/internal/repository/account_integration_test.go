package repository_test

import (
	"context"
	"fmt"
	"os"
	"testing"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"sibling-core/api/internal/models"
	"sibling-core/api/internal/repository"
)

// These are DB-gated integration tests: they skip (not fail) unless
// DATABASE_URL points at a live Postgres instance (e.g. `make
// supabase-start`). Each test creates its own users and families and
// removes them on cleanup.

func integrationPool(t *testing.T) *pgxpool.Pool {
	t.Helper()
	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		t.Skip("DATABASE_URL not set; skipping repository DB integration test")
	}
	ctx := context.Background()
	pool, err := pgxpool.New(ctx, dbURL)
	require.NoError(t, err)
	t.Cleanup(pool.Close)
	require.NoError(t, pool.Ping(ctx))
	return pool
}

// createTestUser inserts a throwaway user, deleted on cleanup. Cleanups run
// LIFO, so a family registered afterwards is removed before its users.
func createTestUser(t *testing.T, pool *pgxpool.Pool, label string) *models.User {
	t.Helper()
	ctx := context.Background()
	users := repository.NewUserRepository(pool)
	u := &models.User{
		Email:     fmt.Sprintf("p6-repo-%s-%d@example.com", label, time.Now().UnixNano()),
		FirstName: "Test",
		LastName:  label,
	}
	require.NoError(t, users.Create(ctx, u))
	t.Cleanup(func() { _ = users.Delete(context.Background(), u.ID) })
	return u
}

func TestPasswordResetConsumeIsSingleUse(t *testing.T) {
	pool := integrationPool(t)
	ctx := context.Background()
	repo := repository.NewPasswordResetRepository(pool)
	user := createTestUser(t, pool, "consume")

	hash := fmt.Sprintf("hash-%d", time.Now().UnixNano())
	now := time.Now()
	require.NoError(t, repo.Create(ctx, user.ID, hash, now.Add(time.Hour)))

	got, err := repo.Consume(ctx, hash, now)
	require.NoError(t, err)
	assert.Equal(t, user.ID, got)

	_, err = repo.Consume(ctx, hash, now)
	assert.ErrorIs(t, err, repository.ErrResetTokenNotFound)
}

func TestPasswordResetConsumeRejectsExpiredAndUnknown(t *testing.T) {
	pool := integrationPool(t)
	ctx := context.Background()
	repo := repository.NewPasswordResetRepository(pool)
	user := createTestUser(t, pool, "expired")

	hash := fmt.Sprintf("hash-%d", time.Now().UnixNano())
	now := time.Now()
	require.NoError(t, repo.Create(ctx, user.ID, hash, now.Add(-time.Minute)))

	_, err := repo.Consume(ctx, hash, now)
	assert.ErrorIs(t, err, repository.ErrResetTokenNotFound)

	_, err = repo.Consume(ctx, "no-such-hash", now)
	assert.ErrorIs(t, err, repository.ErrResetTokenNotFound)
}

func TestPasswordResetFindValidDoesNotConsume(t *testing.T) {
	pool := integrationPool(t)
	ctx := context.Background()
	repo := repository.NewPasswordResetRepository(pool)
	user := createTestUser(t, pool, "find-valid")

	hash := fmt.Sprintf("hash-%d", time.Now().UnixNano())
	now := time.Now()
	require.NoError(t, repo.Create(ctx, user.ID, hash, now.Add(time.Hour)))

	for i := 0; i < 2; i++ {
		got, err := repo.FindValid(ctx, hash, now)
		require.NoError(t, err)
		assert.Equal(t, user.ID, got)
	}

	// Still spendable afterwards, once.
	_, err := repo.Consume(ctx, hash, now)
	require.NoError(t, err)
	_, err = repo.FindValid(ctx, hash, now)
	assert.ErrorIs(t, err, repository.ErrResetTokenNotFound, "a used token is refused")
}

func TestPasswordResetFindValidRejectsExpiredAndUnknown(t *testing.T) {
	pool := integrationPool(t)
	ctx := context.Background()
	repo := repository.NewPasswordResetRepository(pool)
	user := createTestUser(t, pool, "find-expired")

	hash := fmt.Sprintf("hash-%d", time.Now().UnixNano())
	now := time.Now()
	require.NoError(t, repo.Create(ctx, user.ID, hash, now.Add(-time.Minute)))

	_, err := repo.FindValid(ctx, hash, now)
	assert.ErrorIs(t, err, repository.ErrResetTokenNotFound)

	_, err = repo.FindValid(ctx, "no-such-hash", now)
	assert.ErrorIs(t, err, repository.ErrResetTokenNotFound)
}

func TestPasswordResetDeleteUnusedForUser(t *testing.T) {
	pool := integrationPool(t)
	ctx := context.Background()
	repo := repository.NewPasswordResetRepository(pool)
	user := createTestUser(t, pool, "delete-unused")

	hash := fmt.Sprintf("hash-%d", time.Now().UnixNano())
	require.NoError(t, repo.Create(ctx, user.ID, hash, time.Now().Add(time.Hour)))
	require.NoError(t, repo.DeleteUnusedForUser(ctx, user.ID))

	_, err := repo.Consume(ctx, hash, time.Now())
	assert.ErrorIs(t, err, repository.ErrResetTokenNotFound)
}

func TestUpdateProfileUpdatesMemberFullName(t *testing.T) {
	pool := integrationPool(t)
	ctx := context.Background()
	users := repository.NewUserRepository(pool)
	families := repository.NewFamilyRepository(pool)
	members := repository.NewMemberRepository(pool)

	user := createTestUser(t, pool, "profile")
	family := &models.Family{Name: "Profile Fam", InviteCode: fmt.Sprintf("P6%d", time.Now().UnixNano()), CreatedBy: user.ID}
	require.NoError(t, families.Create(ctx, family))
	t.Cleanup(func() { _ = families.Delete(context.Background(), family.ID) })
	member := &models.Member{FamilyID: family.ID, UserID: user.ID, Email: user.Email, FullName: user.FullName(), Role: "owner"}
	require.NoError(t, members.Create(ctx, member))

	color := "plum"
	require.NoError(t, users.UpdateProfile(ctx, user.ID, "Ada", "Lovelace", &color))

	gotUser, err := users.FindByID(ctx, user.ID)
	require.NoError(t, err)
	assert.Equal(t, "Ada", gotUser.FirstName)
	assert.Equal(t, "Lovelace", gotUser.LastName)
	require.NotNil(t, gotUser.AvatarColor)
	assert.Equal(t, "plum", *gotUser.AvatarColor)

	gotMember, err := members.GetByID(ctx, member.ID)
	require.NoError(t, err)
	assert.Equal(t, "Ada Lovelace", gotMember.FullName)

	assert.ErrorIs(t, users.UpdateProfile(ctx, "00000000-0000-0000-0000-000000000000", "A", "B", nil), repository.ErrUserNotFound)
}

func TestUpdatePasswordSetsHashAndChangedAt(t *testing.T) {
	pool := integrationPool(t)
	ctx := context.Background()
	users := repository.NewUserRepository(pool)
	user := createTestUser(t, pool, "password")

	before, err := users.FindByID(ctx, user.ID)
	require.NoError(t, err)
	assert.False(t, before.HasPassword)
	assert.Nil(t, before.PasswordChangedAt)

	changedAt := time.Now().UTC().Truncate(time.Second)
	require.NoError(t, users.UpdatePassword(ctx, user.ID, "new-hash", changedAt))

	after, err := users.FindByID(ctx, user.ID)
	require.NoError(t, err)
	assert.True(t, after.HasPassword)
	require.NotNil(t, after.PasswordChangedAt)
	assert.True(t, after.PasswordChangedAt.Equal(changedAt))

	assert.ErrorIs(t, users.UpdatePassword(ctx, "00000000-0000-0000-0000-000000000000", "h", changedAt), repository.ErrUserNotFound)
}

// createTestFamily inserts a family created by createdBy, deleted on
// cleanup (a no-op once the test has deleted it).
func createTestFamily(t *testing.T, pool *pgxpool.Pool, label string, createdBy string) *models.Family {
	t.Helper()
	families := repository.NewFamilyRepository(pool)
	family := &models.Family{Name: label + " Fam", InviteCode: fmt.Sprintf("%s%d", label, time.Now().UnixNano()), CreatedBy: createdBy}
	require.NoError(t, families.Create(context.Background(), family))
	t.Cleanup(func() { _ = families.Delete(context.Background(), family.ID) })
	return family
}

func addTestMember(t *testing.T, pool *pgxpool.Pool, family *models.Family, user *models.User, role string) *models.Member {
	t.Helper()
	m := &models.Member{FamilyID: family.ID, UserID: user.ID, Email: user.Email, FullName: user.FullName(), Role: role}
	require.NoError(t, repository.NewMemberRepository(pool).Create(context.Background(), m))
	return m
}

func TestDeleteAccountReassignsSharedContentAndDeletesSoloFamily(t *testing.T) {
	pool := integrationPool(t)
	ctx := context.Background()
	users := repository.NewUserRepository(pool)
	members := repository.NewMemberRepository(pool)
	parents := repository.NewParentRepository(pool)
	tasks := repository.NewTaskRepository(pool)
	expenses := repository.NewExpenseRepository(pool)
	documents := repository.NewDocumentRepository(pool)
	families := repository.NewFamilyRepository(pool)
	accounts := repository.NewAccountRepository(pool)

	a := createTestUser(t, pool, "leaver")
	b := createTestUser(t, pool, "stayer")

	family := createTestFamily(t, pool, "L6", a.ID)
	memberA := addTestMember(t, pool, family, a, "owner")
	memberB := addTestMember(t, pool, family, b, "owner")

	parent := &models.Parent{FamilyID: family.ID, Name: "Pat", CreatedBy: a.ID}
	require.NoError(t, parents.Create(ctx, parent))
	invite := &models.FamilyInvite{FamilyID: family.ID, Email: "p6-invitee@example.com", InvitedBy: a.ID, Status: "pending"}
	require.NoError(t, families.CreateInvite(ctx, invite))
	task := &models.Task{FamilyID: family.ID, Title: "T", Status: "todo", CreatedBy: memberA.ID, RecurrenceRule: "none"}
	require.NoError(t, tasks.Create(ctx, task))
	expense := &models.Expense{FamilyID: family.ID, PaidBy: memberA.ID, Description: "E", AmountCents: 100, Currency: "USD"}
	require.NoError(t, expenses.Create(ctx, expense, nil))
	doc := &models.Document{FamilyID: family.ID, UploadedBy: memberA.ID, FileName: "f.txt", StoragePath: "p6/f.txt", ContentType: "text/plain", Category: "other"}
	require.NoError(t, documents.Create(ctx, doc))

	solo := createTestFamily(t, pool, "S6", a.ID)
	soloMember := addTestMember(t, pool, solo, a, "owner")
	soloDoc := &models.Document{FamilyID: solo.ID, UploadedBy: soloMember.ID, FileName: "s.txt", StoragePath: "p6/solo.txt", ContentType: "text/plain", Category: "other"}
	require.NoError(t, documents.Create(ctx, soloDoc))

	paths, err := accounts.DeleteAccount(ctx, repository.DeleteAccountInput{
		UserID:        a.ID,
		SoloFamilyIDs: []string{solo.ID},
		Leaves: []repository.LeaveSharedFamilyInput{{
			FamilyID:       family.ID,
			MemberID:       memberA.ID,
			UserID:         a.ID,
			TargetMemberID: memberB.ID,
			TargetUserID:   b.ID,
		}},
	})
	require.NoError(t, err)
	assert.Equal(t, []string{"p6/solo.txt"}, paths, "only the deleted family's files are returned")

	_, err = users.FindByID(ctx, a.ID)
	assert.ErrorIs(t, err, repository.ErrUserNotFound)
	_, err = members.GetByID(ctx, memberA.ID)
	assert.Error(t, err)
	_, err = families.GetByID(ctx, solo.ID)
	assert.ErrorIs(t, err, repository.ErrFamilyNotFound)

	// All of A's content in the shared family now belongs to B.
	owner := func(query string, id string) string {
		var got string
		require.NoError(t, pool.QueryRow(ctx, query, id).Scan(&got))
		return got
	}
	assert.Equal(t, b.ID, owner("select created_by::text from families where id = $1", family.ID))
	assert.Equal(t, b.ID, owner("select created_by::text from parents where id = $1", parent.ID))
	assert.Equal(t, b.ID, owner("select invited_by::text from family_invites where id = $1", invite.ID))
	assert.Equal(t, memberB.ID, owner("select created_by::text from tasks where id = $1", task.ID))
	assert.Equal(t, memberB.ID, owner("select paid_by::text from expenses where id = $1", expense.ID))
	assert.Equal(t, memberB.ID, owner("select uploaded_by::text from documents where id = $1", doc.ID))
}

func TestDeleteAccountAfterBeingRemovedFromAFamily(t *testing.T) {
	// The user created family F, added a parent and sent an invite there,
	// then an owner removed them. Their user-keyed references in F outlive
	// the membership and must not block the deletion.
	pool := integrationPool(t)
	ctx := context.Background()
	users := repository.NewUserRepository(pool)
	members := repository.NewMemberRepository(pool)
	parents := repository.NewParentRepository(pool)
	families := repository.NewFamilyRepository(pool)
	accounts := repository.NewAccountRepository(pool)

	removed := createTestUser(t, pool, "removed")
	earlyMember := createTestUser(t, pool, "early-member")
	owner := createTestUser(t, pool, "owner")

	family := createTestFamily(t, pool, "O6", removed.ID)
	removedMember := addTestMember(t, pool, family, removed, "owner")
	addTestMember(t, pool, family, earlyMember, "member")
	addTestMember(t, pool, family, owner, "owner")

	parent := &models.Parent{FamilyID: family.ID, Name: "Pat", CreatedBy: removed.ID}
	require.NoError(t, parents.Create(ctx, parent))
	invite := &models.FamilyInvite{FamilyID: family.ID, Email: "p6-orphan-invitee@example.com", InvitedBy: removed.ID, Status: "accepted"}
	require.NoError(t, families.CreateInvite(ctx, invite))

	require.NoError(t, members.Delete(ctx, removedMember.ID))

	// No memberships are left, so the service's plan is empty.
	_, err := accounts.DeleteAccount(ctx, repository.DeleteAccountInput{UserID: removed.ID})
	require.NoError(t, err)

	_, err = users.FindByID(ctx, removed.ID)
	assert.ErrorIs(t, err, repository.ErrUserNotFound)

	// The family's owner inherits, not the earlier-joined plain member.
	ref := func(query string, id string) string {
		var got string
		require.NoError(t, pool.QueryRow(ctx, query, id).Scan(&got))
		return got
	}
	assert.Equal(t, owner.ID, ref("select created_by::text from families where id = $1", family.ID))
	assert.Equal(t, owner.ID, ref("select created_by::text from parents where id = $1", parent.ID))
	assert.Equal(t, owner.ID, ref("select invited_by::text from family_invites where id = $1", invite.ID))
}

func TestDeleteAccountDeletesAFamilyWithNobodyLeft(t *testing.T) {
	pool := integrationPool(t)
	ctx := context.Background()
	members := repository.NewMemberRepository(pool)
	families := repository.NewFamilyRepository(pool)
	accounts := repository.NewAccountRepository(pool)

	user := createTestUser(t, pool, "empty")
	family := createTestFamily(t, pool, "E6", user.ID)
	m := addTestMember(t, pool, family, user, "owner")
	require.NoError(t, members.Delete(ctx, m.ID))

	_, err := accounts.DeleteAccount(ctx, repository.DeleteAccountInput{UserID: user.ID})
	require.NoError(t, err)

	_, err = families.GetByID(ctx, family.ID)
	assert.ErrorIs(t, err, repository.ErrFamilyNotFound)
}

func TestDeleteAccountRollsBackEverythingOnFailure(t *testing.T) {
	pool := integrationPool(t)
	ctx := context.Background()
	users := repository.NewUserRepository(pool)
	members := repository.NewMemberRepository(pool)
	families := repository.NewFamilyRepository(pool)
	tasks := repository.NewTaskRepository(pool)
	accounts := repository.NewAccountRepository(pool)

	a := createTestUser(t, pool, "rb-a")
	b := createTestUser(t, pool, "rb-b")

	family := createTestFamily(t, pool, "R6", a.ID)
	memberA := addTestMember(t, pool, family, a, "owner")
	memberB := addTestMember(t, pool, family, b, "owner")
	task := &models.Task{FamilyID: family.ID, Title: "T", Status: "todo", CreatedBy: memberA.ID, RecurrenceRule: "none"}
	require.NoError(t, tasks.Create(ctx, task))
	solo := createTestFamily(t, pool, "RS6", a.ID)
	addTestMember(t, pool, solo, a, "owner")

	// A leave whose member id isn't in the family (the family's own id is
	// a well-formed uuid that matches no member) fails, and nothing from
	// any step may survive, including the solo family's deletion.
	_, err := accounts.DeleteAccount(ctx, repository.DeleteAccountInput{
		UserID:        a.ID,
		SoloFamilyIDs: []string{solo.ID},
		Leaves: []repository.LeaveSharedFamilyInput{{
			FamilyID:       family.ID,
			MemberID:       family.ID,
			UserID:         a.ID,
			TargetMemberID: memberB.ID,
			TargetUserID:   b.ID,
		}},
	})
	assert.ErrorIs(t, err, repository.ErrMemberNotFound)

	var createdBy string
	require.NoError(t, pool.QueryRow(ctx, "select created_by::text from tasks where id = $1", task.ID).Scan(&createdBy))
	assert.Equal(t, memberA.ID, createdBy)
	_, err = members.GetByID(ctx, memberA.ID)
	assert.NoError(t, err)
	_, err = families.GetByID(ctx, solo.ID)
	assert.NoError(t, err, "the solo family's deletion rolled back too")
	_, err = users.FindByID(ctx, a.ID)
	assert.NoError(t, err)
}
