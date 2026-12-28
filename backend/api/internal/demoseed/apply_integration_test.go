package demoseed_test

import (
	"context"
	"os"
	"testing"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"sibling-core/api/internal/demoseed"
	"sibling-core/api/internal/models"
	"sibling-core/api/internal/repository"
	mockstorage "sibling-core/api/test/mock/mock_storage"
)

// TestApplyProducesTwoIsolatedDemoFamilies is a DB-gated integration test:
// it skips (not fails) unless DATABASE_URL points at a live Postgres
// instance (e.g. `make supabase-start`, which writes the local Supabase
// stack's DATABASE_URL into backend/api/.env.example). It calls Apply
// twice and asserts the two resulting demo families/users/members/
// tasks/expenses are completely disjoint — two independent demo
// sessions, not just "ran twice without erroring".
func TestApplyProducesTwoIsolatedDemoFamilies(t *testing.T) {
	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		t.Skip("DATABASE_URL not set; skipping demoseed DB integration test")
	}

	ctx := context.Background()

	pool, err := pgxpool.New(ctx, dbURL)
	require.NoError(t, err)
	// Registered before the cleanupDemoFamily calls below so it runs
	// after them: t.Cleanup runs its callbacks in LIFO order, and the
	// family/user cleanup still needs a live pool.
	t.Cleanup(pool.Close)
	require.NoError(t, pool.Ping(ctx))

	deps := demoseed.Deps{
		UserRepo:     repository.NewUserRepository(pool),
		FamilyRepo:   repository.NewFamilyRepository(pool),
		MemberRepo:   repository.NewMemberRepository(pool),
		ParentRepo:   repository.NewParentRepository(pool),
		TaskRepo:     repository.NewTaskRepository(pool),
		TaskNoteRepo: repository.NewTaskNoteRepository(pool),
		ExpenseRepo:  repository.NewExpenseRepository(pool),
		DocumentRepo: repository.NewDocumentRepository(pool),
		ActivityRepo: repository.NewActivityRepository(pool),
		// MockStorage's Upload/Download/Delete are all no-ops with no
		// *Func set — this package has no local-filesystem or in-memory
		// storage.Storage implementation, and the real one
		// (storage.NewSupabaseStorage) needs live Supabase Storage
		// credentials, so the test mock is the most test-friendly option
		// available for what Apply needs (Upload only).
		Storage: &mockstorage.MockStorage{},
	}

	now1 := time.Now()
	now2 := now1.Add(time.Second)

	applied1, err := demoseed.Apply(ctx, deps, demoseed.BuildPlan(now1), now1)
	require.NoError(t, err)
	require.NotNil(t, applied1)
	// Registered immediately after this call succeeds, not batched with
	// applied2's cleanup at the end — if the second Apply call below
	// fails, require.NoError calls t.FailNow() before reaching any code
	// after it, so a cleanup registered only after both calls would never
	// run and this call's rows would leak.
	t.Cleanup(func() { cleanupDemoFamily(t, deps, applied1) })

	applied2, err := demoseed.Apply(ctx, deps, demoseed.BuildPlan(now2), now2)
	require.NoError(t, err)
	require.NotNil(t, applied2)
	// t.Cleanup runs LIFO, so this (registered after applied1's) still
	// runs first, before applied1's cleanup and the pool close.
	t.Cleanup(func() { cleanupDemoFamily(t, deps, applied2) })

	// The two calls must produce two distinct families.
	require.NotEqual(t, applied1.Family.ID, applied2.Family.ID)

	// No user/member ID overlap between the two demo sessions.
	ids1 := collectIDs(applied1)
	ids2 := collectIDs(applied2)
	for id := range ids1 {
		assert.NotContainsf(t, ids2, id, "id %q from the first Apply call also appears in the second", id)
	}

	// Querying each family's members/tasks/expenses independently must
	// show no overlap either — genuine isolation, not just distinct
	// top-level structs.
	members1, err := deps.MemberRepo.ListByFamily(ctx, applied1.Family.ID)
	require.NoError(t, err)
	members2, err := deps.MemberRepo.ListByFamily(ctx, applied2.Family.ID)
	require.NoError(t, err)
	assert.Len(t, members1, 3)
	assert.Len(t, members2, 3)
	assertNoIDOverlapMembers(t, members1, members2)

	tasks1, err := deps.TaskRepo.ListByFamily(ctx, applied1.Family.ID, nil)
	require.NoError(t, err)
	tasks2, err := deps.TaskRepo.ListByFamily(ctx, applied2.Family.ID, nil)
	require.NoError(t, err)
	assert.NotEmpty(t, tasks1)
	assert.NotEmpty(t, tasks2)
	assert.Equal(t, len(tasks1), len(tasks2))
	assertNoIDOverlapTasks(t, tasks1, tasks2)

	expenses1, err := deps.ExpenseRepo.ListByFamily(ctx, applied1.Family.ID, nil)
	require.NoError(t, err)
	expenses2, err := deps.ExpenseRepo.ListByFamily(ctx, applied2.Family.ID, nil)
	require.NoError(t, err)
	assert.NotEmpty(t, expenses1)
	assert.NotEmpty(t, expenses2)
	assert.Equal(t, len(expenses1), len(expenses2))
	assertNoIDOverlapExpenses(t, expenses1, expenses2)

	// Sanity: each family's own tasks/expenses actually belong to that
	// family (not just "distinct from the other family's ids").
	for _, task := range tasks1 {
		assert.Equal(t, applied1.Family.ID, task.FamilyID)
	}
	for _, task := range tasks2 {
		assert.Equal(t, applied2.Family.ID, task.FamilyID)
	}
}

// collectIDs gathers every user/member ID an Applied result created, for
// a simple cross-session overlap check.
func collectIDs(applied *demoseed.Applied) map[string]bool {
	ids := make(map[string]bool)
	ids[applied.Family.ID] = true
	ids[applied.Parent.ID] = true
	for _, u := range applied.Users {
		if u != nil {
			ids[u.ID] = true
		}
	}
	for _, m := range applied.Members {
		if m != nil {
			ids[m.ID] = true
		}
	}
	return ids
}

func assertNoIDOverlapMembers(t *testing.T, a, b []*models.Member) {
	t.Helper()
	seen := make(map[string]bool, len(a))
	for _, m := range a {
		seen[m.ID] = true
	}
	for _, m := range b {
		assert.Falsef(t, seen[m.ID], "member id %q appears in both families", m.ID)
	}
}

func assertNoIDOverlapTasks(t *testing.T, a, b []*models.Task) {
	t.Helper()
	seen := make(map[string]bool, len(a))
	for _, task := range a {
		seen[task.ID] = true
	}
	for _, task := range b {
		assert.Falsef(t, seen[task.ID], "task id %q appears in both families", task.ID)
	}
}

func assertNoIDOverlapExpenses(t *testing.T, a, b []*models.Expense) {
	t.Helper()
	seen := make(map[string]bool, len(a))
	for _, expense := range a {
		seen[expense.ID] = true
	}
	for _, expense := range b {
		assert.Falsef(t, seen[expense.ID], "expense id %q appears in both families", expense.ID)
	}
}

// cleanupDemoFamily deletes a demo session's family (which cascades to
// members/tasks/expenses/documents/parents/activity_log per the schema's
// ON DELETE CASCADE foreign keys — see supabase/migrations/
// 20261001015324_init_schema.sql) and then its three users (the users
// table has no cascade from families — families.created_by and
// parents.created_by both reference users ON DELETE RESTRICT — so users
// must be deleted after, once nothing in the family references them
// anymore).
func cleanupDemoFamily(t *testing.T, deps demoseed.Deps, applied *demoseed.Applied) {
	t.Helper()
	if applied == nil {
		return
	}
	ctx := context.Background()

	if applied.Family != nil {
		if err := deps.FamilyRepo.Delete(ctx, applied.Family.ID); err != nil {
			t.Logf("cleanup: deleting family %s: %v", applied.Family.ID, err)
		}
	}
	for _, u := range applied.Users {
		if u == nil {
			continue
		}
		if err := deps.UserRepo.Delete(ctx, u.ID); err != nil {
			t.Logf("cleanup: deleting user %s: %v", u.ID, err)
		}
	}
}
