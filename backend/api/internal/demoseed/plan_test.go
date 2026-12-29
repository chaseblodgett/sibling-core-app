package demoseed_test

import (
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"sibling-core/api/internal/demoseed"
)

// validStatuses and validRecurrenceRules mirror the closed sets documented
// on models.Task.Status / models.Task.RecurrenceRule (see plan.go's
// TaskPlan doc comments).
var validStatuses = map[string]bool{"todo": true, "in_progress": true, "done": true}
var validRecurrenceRules = map[string]bool{"none": true, "daily": true, "weekly": true, "monthly": true}

// validActivityVerbs is the closed set documented on plan.go's
// ActivityPlan.Verb — the only verbs the frontend's ActivityFeed
// recognizes (frontend/src/types/index.ts's ActivityVerb type).
var validActivityVerbs = map[string]bool{
	"task.created":      true,
	"task.completed":    true,
	"expense.created":   true,
	"document.uploaded": true,
	"parent.created":    true,
	"member.joined":     true,
}

func fixedNow() time.Time {
	return time.Date(2026, 12, 28, 12, 0, 0, 0, time.UTC)
}

func TestBuildPlanCounts(t *testing.T) {
	plan := demoseed.BuildPlan(fixedNow())

	// "~20 tasks" per content.go's buildTasks doc comment — assert a
	// reasonable range rather than the exact brittle number.
	assert.GreaterOrEqual(t, len(plan.Tasks), 18)
	assert.LessOrEqual(t, len(plan.Tasks), 22)

	// buildExpenses's doc comment says "~12 expenses", but content.go
	// actually defines exactly 12 — assert the real fixed count.
	assert.Equal(t, 12, len(plan.Expenses))

	// buildDocuments's doc comment says "the 6 placeholder documents" —
	// fixed per spec.
	assert.Equal(t, 6, len(plan.Documents))
}

func TestBuildPlanTaskDueDatesWithinWindow(t *testing.T) {
	now := fixedNow()
	plan := demoseed.BuildPlan(now)

	lowerBound := now.AddDate(0, 0, -21)
	upperBound := now.AddDate(0, 0, 14)

	for _, task := range plan.Tasks {
		assert.Falsef(t, task.DueDate.Before(lowerBound), "task %q due date %v is before lower bound %v", task.Title, task.DueDate, lowerBound)
		assert.Falsef(t, task.DueDate.After(upperBound), "task %q due date %v is after upper bound %v", task.Title, task.DueDate, upperBound)
	}
}

func TestBuildPlanActivityCreatedAtWithinWindow(t *testing.T) {
	now := fixedNow()
	plan := demoseed.BuildPlan(now)

	lowerBound := now.AddDate(0, 0, -21)

	require.NotEmpty(t, plan.Activity)
	for _, activity := range plan.Activity {
		assert.Falsef(t, activity.CreatedAt.Before(lowerBound), "activity %q created at %v is before lower bound %v", activity.SubjectLabel, activity.CreatedAt, lowerBound)
		assert.Falsef(t, activity.CreatedAt.After(now), "activity %q created at %v is after now %v", activity.SubjectLabel, activity.CreatedAt, now)
	}
}

func TestBuildPlanExpenseIncurredAtWithinWindow(t *testing.T) {
	now := fixedNow()
	plan := demoseed.BuildPlan(now)

	lowerBound := now.AddDate(0, 0, -21)

	for _, expense := range plan.Expenses {
		assert.Falsef(t, expense.IncurredAt.Before(lowerBound), "expense %q incurred at %v is before lower bound %v", expense.Description, expense.IncurredAt, lowerBound)
		assert.Falsef(t, expense.IncurredAt.After(now), "expense %q incurred at %v is after now %v", expense.Description, expense.IncurredAt, now)
	}
}

func TestBuildPlanHasOverdueUndoneAndDoneTasks(t *testing.T) {
	now := fixedNow()
	plan := demoseed.BuildPlan(now)

	var hasOverdueUndone, hasDone bool
	for _, task := range plan.Tasks {
		if task.DueDate.Before(now) && task.Status != "done" {
			hasOverdueUndone = true
		}
		if task.Status == "done" {
			hasDone = true
		}
	}

	assert.True(t, hasOverdueUndone, "expected at least one overdue, undone task")
	assert.True(t, hasDone, "expected at least one done task")
}

// TestBuildPlanActivitySpreadsOverFiveDays guards against a future
// content.go regression that bunches every activity entry into a single
// narrow window — the demo feed is meant to look like a month of real
// use, not one day's worth of entries. The real data spans ~14 days.
func TestBuildPlanActivitySpreadsOverFiveDays(t *testing.T) {
	plan := demoseed.BuildPlan(fixedNow())

	require.NotEmpty(t, plan.Activity)

	min := plan.Activity[0].CreatedAt
	max := plan.Activity[0].CreatedAt
	for _, activity := range plan.Activity {
		if activity.CreatedAt.Before(min) {
			min = activity.CreatedAt
		}
		if activity.CreatedAt.After(max) {
			max = activity.CreatedAt
		}
	}

	spread := max.Sub(min)
	assert.Greaterf(t, spread, 5*24*time.Hour, "expected activity to spread over more than 5 days, got %v", spread)
}

func TestBuildPlanTaskStatusAndRecurrenceRuleAreValid(t *testing.T) {
	plan := demoseed.BuildPlan(fixedNow())

	for _, task := range plan.Tasks {
		assert.Truef(t, validStatuses[task.Status], "task %q has invalid status %q", task.Title, task.Status)
		assert.Truef(t, validRecurrenceRules[task.RecurrenceRule], "task %q has invalid recurrence rule %q", task.Title, task.RecurrenceRule)
	}
}

func TestBuildPlanActivityVerbsAreValid(t *testing.T) {
	plan := demoseed.BuildPlan(fixedNow())

	require.NotEmpty(t, plan.Activity)
	for _, activity := range plan.Activity {
		assert.Truef(t, validActivityVerbs[activity.Verb], "activity %q has invalid verb %q", activity.SubjectLabel, activity.Verb)
	}
}

// TestBuildPlanEveryDoneTaskHasACompletionEntry pins the invariant
// ContributionService depends on: the dashboard's "Who's contributing"
// panel counts `task.completed` activity entries, not `done` rows in the
// tasks table. A done task with no matching entry makes its assignee show
// "0 tasks" on the dashboard while the task board shows their finished
// work — an internal contradiction a visitor reads as a bug. The entry
// also has to be attributed to the task's own assignee, or the panel
// credits the wrong sibling.
func TestBuildPlanEveryDoneTaskHasACompletionEntry(t *testing.T) {
	plan := demoseed.BuildPlan(fixedNow())

	completedBy := make(map[string]int)
	for _, activity := range plan.Activity {
		if activity.Verb == "task.completed" {
			completedBy[activity.SubjectLabel] = activity.ActorSiblingIndex
		}
	}

	var doneCount int
	for _, task := range plan.Tasks {
		if task.Status != "done" {
			continue
		}
		doneCount++
		actor, ok := completedBy[task.Title]
		if !assert.Truef(t, ok, "done task %q has no matching task.completed activity entry", task.Title) {
			continue
		}
		require.NotNilf(t, task.AssigneeSiblingIndex, "done task %q must have an assignee to attribute its completion to", task.Title)
		assert.Equalf(t, *task.AssigneeSiblingIndex, actor, "task.completed for %q is attributed to sibling %d, but the task is assigned to sibling %d", task.Title, actor, *task.AssigneeSiblingIndex)
	}

	require.NotZero(t, doneCount, "expected at least one done task to check")
	assert.Equalf(t, doneCount, len(completedBy), "every task.completed entry should correspond to a done task (got %d entries for %d done tasks)", len(completedBy), doneCount)
}

func TestBuildPlanExpenseSplitsSumToAmount(t *testing.T) {
	plan := demoseed.BuildPlan(fixedNow())

	require.NotEmpty(t, plan.Expenses)
	for _, expense := range plan.Expenses {
		var sum int64
		for _, split := range expense.Splits {
			sum += split.ShareCents
		}
		assert.Equalf(t, expense.AmountCents, sum, "expense %q splits sum to %d, want %d", expense.Description, sum, expense.AmountCents)
	}
}

// TestBuildPlanCallsDoNotShareBackingArrays proves two BuildPlan(now)
// calls never share mutable state: mutating a slice element in the first
// result must not change the second.
func TestBuildPlanCallsDoNotShareBackingArrays(t *testing.T) {
	now := fixedNow()
	plan1 := demoseed.BuildPlan(now)
	plan2 := demoseed.BuildPlan(now)

	require.NotEmpty(t, plan1.Tasks)
	require.NotEmpty(t, plan2.Tasks)

	originalTitle := plan2.Tasks[0].Title
	require.Equal(t, plan1.Tasks[0].Title, originalTitle)

	plan1.Tasks[0].Title = "MUTATED"
	assert.Equal(t, originalTitle, plan2.Tasks[0].Title, "mutating plan1's first task must not affect plan2")
	assert.NotEqual(t, plan2.Tasks[0].Title, plan1.Tasks[0].Title)

	originalLen := len(plan2.Tasks)
	plan1.Tasks = append(plan1.Tasks, plan1.Tasks[0])
	assert.Equal(t, originalLen, len(plan2.Tasks), "appending to plan1.Tasks must not affect plan2.Tasks's length")

	originalExpenseCount := len(plan2.Expenses)
	plan1.Expenses = append(plan1.Expenses, plan1.Expenses[0])
	assert.Equal(t, originalExpenseCount, len(plan2.Expenses), "appending to plan1.Expenses must not affect plan2.Expenses's length")
}
