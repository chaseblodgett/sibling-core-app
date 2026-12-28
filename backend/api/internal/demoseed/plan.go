// Package demoseed builds and applies the data for Caretree's demo mode: a
// seeded, believable family (the Marshes) so a visitor — most often a
// recruiter — sees a family that looks like it has actually used this app
// for a month, not placeholder rows.
//
// This file (plan.go) is the first half of that: a pure, side-effect-free
// Plan describing what the demo family's data should look like. It does no
// I/O and talks to no database — it only builds an in-memory value. A
// later file in this package (apply.go) takes a Plan and writes it through
// the existing repositories.
//
// BuildPlan is deterministic given `now` and allocates everything fresh on
// every call: no package-level slices or arrays are shared or mutated, so
// two calls never interfere with each other.
//
// apply.go writes a Plan to the database directly through the existing
// repository Create/Update calls (UserRepository, FamilyRepository,
// MemberRepository, ParentRepository, TaskRepository, TaskNoteRepository,
// ExpenseRepository, DocumentRepository, ActivityRepository), NOT through
// the service layer (FamilyService.CreateFamily, TaskService.Create, etc).
// This is deliberate, not an oversight a future reader should "fix": the
// services exist to enforce live-user-input validation and to trigger
// side effects — most notably mailer calls (invite emails, digest emails)
// — that make no sense for a programmatic seeder writing a backdated,
// already-complete demo household. Going through the repositories instead
// keeps seeding fast, side-effect-free, and able to write explicit
// historical timestamps (CreatedAt/IncurredAt in the past) that the
// services' create paths don't expose. The one piece of service logic
// seeding does still need — invite code generation — is reused via the
// exported service.GenerateInviteCode, not duplicated; see apply.go.
package demoseed

import "time"

// SiblingPlan describes one of the three demo siblings.
type SiblingPlan struct {
	FirstName string
	LastName  string
	// NarrativeRole is a story tag only ("local" | "remote_finance" |
	// "busy") — it is NOT the production Member.Role column
	// ("owner"/"member"). Apply must not confuse the two: all three
	// siblings get ordinary member rows (one of them "owner"), regardless
	// of their NarrativeRole here.
	NarrativeRole string
}

// Narrative role tags for SiblingPlan.NarrativeRole.
const (
	RoleLocal         = "local"
	RoleRemoteFinance = "remote_finance"
	RoleBusy          = "busy"
)

// TaskPlan describes one task on the family's board.
type TaskPlan struct {
	Title       string
	Description string
	DueDate     time.Time
	// Status must be one of "todo", "in_progress", "done" — matches
	// models.Task.Status exactly.
	Status string
	// AssigneeSiblingIndex indexes into Plan.Siblings, or nil if the task
	// is unassigned.
	AssigneeSiblingIndex *int
	// RecurrenceRule must be one of "none", "daily", "weekly", "monthly" —
	// matches models.Task.RecurrenceRule exactly.
	RecurrenceRule string
	// Note becomes a TaskNote when non-empty; "" means no note.
	Note string
}

// SplitPlan describes one sibling's share of an ExpensePlan.
type SplitPlan struct {
	SiblingIndex int
	ShareCents   int64
	Settled      bool
}

// ExpensePlan describes one logged expense. Splits should sum to
// AmountCents.
type ExpensePlan struct {
	Description        string
	AmountCents        int64
	Category           string
	IncurredAt         time.Time
	PaidBySiblingIndex int
	Splits             []SplitPlan
}

// DocumentPlan describes one uploaded document. Title and BodyLines drive
// the placeholder PDF a later Apply step renders — they are not read from
// a real file anywhere.
type DocumentPlan struct {
	FileName    string
	Category    string
	ContentType string
	// Title is the placeholder PDF's visible title.
	Title string
	// BodyLines is the placeholder PDF's body text, one line per entry.
	BodyLines []string
}

// ActivityPlan describes one entry in the family's activity feed. Every
// entry here must correspond to something real in this same Plan's Tasks,
// Expenses, or Documents.
type ActivityPlan struct {
	ActorSiblingIndex int
	// Verb, SubjectType, and SubjectLabel match models.ActivityEntry's
	// fields of the same name. Verb is a free-text column in the backend,
	// but the frontend's ActivityFeed only recognizes a closed set of
	// dotted strings (frontend/src/types/index.ts's ActivityVerb type) —
	// anything else renders as the literal fallback "did something". The
	// only values real production code ever writes (and the only ones
	// that should appear here) are:
	//   "task.created"     (task_service.go's Create)
	//   "task.completed"   (task_service.go's Update, on completion)
	//   "expense.created"  (expense_service.go's Create)
	//   "document.uploaded" (document_service.go's Upload)
	//   "parent.created"   (parent_service.go's Create)
	//   "member.joined"    (family_service.go's join flow)
	// SubjectType should match the verb's prefix ("task"/"expense"/
	// "document"/"parent"/"member").
	Verb         string
	SubjectType  string
	SubjectLabel string
	CreatedAt    time.Time
}

// ParentKeyInfo mirrors the freeform key-info fields on models.Parent —
// "a sibling can read this fast in an emergency," not a structured medical
// record.
type ParentKeyInfo struct {
	DoctorName            string
	DoctorPhone           string
	Allergies             string
	Medications           string
	InsuranceProvider     string
	InsuranceMemberID     string
	EmergencyContactName  string
	EmergencyContactPhone string
}

// Plan is the complete, in-memory description of the demo family's data.
// It is pure data: no methods beyond the BuildPlan constructor below, no
// I/O, no shared state with any other Plan value.
type Plan struct {
	FamilyName string
	ParentName string
	ParentAge  int
	// Siblings is fixed at three: Daniel (local), Sarah (remote_finance),
	// Kevin (busy), in that order. Every *SiblingIndex field elsewhere in
	// this Plan indexes into this array.
	Siblings   [3]SiblingPlan
	ParentInfo ParentKeyInfo
	Tasks      []TaskPlan
	Expenses   []ExpensePlan
	Documents  []DocumentPlan
	Activity   []ActivityPlan
}

// Sibling indices into Plan.Siblings, named for readability at call sites
// in this package and in the later Apply step.
const (
	siblingDaniel = 0
	siblingSarah  = 1
	siblingKevin  = 2
)

// BuildPlan builds the full demo-family Plan, anchored on now. It is pure:
// every slice and array below is a fresh literal built on this call, so
// repeated calls never share or mutate common backing storage.
func BuildPlan(now time.Time) Plan {
	return Plan{
		FamilyName: "Marsh",
		ParentName: "Grace Marsh",
		ParentAge:  78,
		Siblings: [3]SiblingPlan{
			siblingDaniel: {FirstName: "Daniel", LastName: "Marsh", NarrativeRole: RoleLocal},
			siblingSarah:  {FirstName: "Sarah", LastName: "Marsh", NarrativeRole: RoleRemoteFinance},
			siblingKevin:  {FirstName: "Kevin", LastName: "Marsh", NarrativeRole: RoleBusy},
		},
		ParentInfo: buildParentInfo(),
		Tasks:      buildTasks(now),
		Expenses:   buildExpenses(now),
		Documents:  buildDocuments(),
		Activity:   buildActivity(now),
	}
}

// intPtr returns a pointer to a freshly allocated copy of i, so callers
// never share a backing variable across TaskPlan entries.
func intPtr(i int) *int {
	v := i
	return &v
}

// days returns a time offset from now by n days (n may be negative), used
// throughout content.go to keep every date expressed relative to the
// anchor time rather than wall-clock time.
func days(now time.Time, n int) time.Time {
	return now.AddDate(0, 0, n)
}
