package demoseed

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"strings"
	"time"

	"sibling-core/api/internal/models"
	"sibling-core/api/internal/repository"
	"sibling-core/api/internal/service"
	"sibling-core/api/internal/storage"
)

// demoDuration is how long a seeded demo account/family lives before the
// cleanup job (ListExpiredDemo) is eligible to delete it.
const demoDuration = 24 * time.Hour

// maxInviteCodeAttempts bounds retries when a generated invite code
// collides with an existing one. Mirrors family_service.go's constant of
// the same name and purpose — at 8 random characters from a 33-char
// alphabet, collisions are vanishingly rare, so this only guards against
// pathological bad luck. Kept as its own small constant here rather than
// exported from service, since the retry *loop* is intentionally
// duplicated in Apply (see the package comment in plan.go) — only the
// generator itself, service.GenerateInviteCode, is shared.
const maxInviteCodeAttempts = 5

// Deps holds every repository and the storage backend demoseed.Apply
// needs to write a Plan to the database. Field names mirror the
// repository/storage constructor names in internal/di/container.go.
type Deps struct {
	UserRepo     repository.UserRepository
	FamilyRepo   repository.FamilyRepository
	MemberRepo   repository.MemberRepository
	ParentRepo   repository.ParentRepository
	TaskRepo     repository.TaskRepository
	TaskNoteRepo repository.TaskNoteRepository
	ExpenseRepo  repository.ExpenseRepository
	DocumentRepo repository.DocumentRepository
	ActivityRepo repository.ActivityRepository
	Storage      storage.Storage
}

// Applied is what Apply built: the real rows now sitting in the database,
// enough for a caller to log the demo visitor in as the primary sibling
// (Daniel, the family's owner) and to know which family to hand them.
type Applied struct {
	Family *models.Family
	Parent *models.Parent

	// Users and Members are both indexed exactly like Plan.Siblings
	// (0 = Daniel, 1 = Sarah, 2 = Kevin).
	Users   [3]*models.User
	Members [3]*models.Member

	// PrimaryUser/PrimaryMember are Users[siblingDaniel]/Members[siblingDaniel]
	// — the account a demo session logs the visitor in as.
	PrimaryUser   *models.User
	PrimaryMember *models.Member
}

// Apply writes plan to the database through deps's repositories, as
// described in plan.go's package comment: directly through repository
// Create/Update calls, not through the service layer. now anchors the
// demo account's expiry (now + 24h) the same way it anchored the Plan's
// own relative dates in BuildPlan.
func Apply(ctx context.Context, deps Deps, plan Plan, now time.Time) (*Applied, error) {
	users, err := applyUsers(ctx, deps, plan, now)
	if err != nil {
		return nil, err
	}

	family, err := applyFamily(ctx, deps, plan, users)
	if err != nil {
		return nil, err
	}

	members, err := applyMembers(ctx, deps, family, users)
	if err != nil {
		return nil, err
	}

	parent, err := applyParent(ctx, deps, plan, family, users)
	if err != nil {
		return nil, err
	}

	if err := applyTasks(ctx, deps, plan, family, parent, members); err != nil {
		return nil, err
	}

	if err := applyExpenses(ctx, deps, plan, family, members); err != nil {
		return nil, err
	}

	if err := applyDocuments(ctx, deps, plan, family, members); err != nil {
		return nil, err
	}

	if err := applyActivity(ctx, deps, plan, family, members); err != nil {
		return nil, err
	}

	return &Applied{
		Family:        family,
		Parent:        parent,
		Users:         users,
		Members:       members,
		PrimaryUser:   users[siblingDaniel],
		PrimaryMember: members[siblingDaniel],
	}, nil
}

// applyUsers creates the three demo User rows: synthetic emails, no
// password, marked IsDemo with an expiry 24h past now.
func applyUsers(ctx context.Context, deps Deps, plan Plan, now time.Time) ([3]*models.User, error) {
	var users [3]*models.User
	expiresAt := now.Add(demoDuration)

	for i, sibling := range plan.Siblings {
		token, err := randomToken(6)
		if err != nil {
			return users, fmt.Errorf("demoseed: generating email token for %s: %w", sibling.FirstName, err)
		}
		email := fmt.Sprintf("demo-%s-%s@demo.caretree.app", strings.ToLower(sibling.FirstName), token)

		user := &models.User{
			Email:         email,
			PasswordHash:  nil,
			FirstName:     sibling.FirstName,
			LastName:      sibling.LastName,
			IsDemo:        true,
			DemoExpiresAt: &expiresAt,
		}
		if err := deps.UserRepo.Create(ctx, user); err != nil {
			return users, fmt.Errorf("demoseed: creating demo user %s %s: %w", sibling.FirstName, sibling.LastName, err)
		}
		users[i] = user
	}
	return users, nil
}

// applyFamily creates the demo family, owned by siblingDaniel's user,
// retrying invite-code generation on collision — same loop shape as
// FamilyService.CreateFamily, built around the shared
// service.GenerateInviteCode so the generator itself isn't duplicated.
func applyFamily(ctx context.Context, deps Deps, plan Plan, users [3]*models.User) (*models.Family, error) {
	var family *models.Family
	for attempt := 0; attempt < maxInviteCodeAttempts; attempt++ {
		code, err := service.GenerateInviteCode()
		if err != nil {
			return nil, fmt.Errorf("demoseed: generating invite code: %w", err)
		}

		family = &models.Family{
			Name:       plan.FamilyName,
			InviteCode: code,
			CreatedBy:  users[siblingDaniel].ID,
		}
		err = deps.FamilyRepo.Create(ctx, family)
		if err == nil {
			return family, nil
		}
		if errors.Is(err, repository.ErrDuplicateInviteCode) && attempt < maxInviteCodeAttempts-1 {
			continue
		}
		return nil, fmt.Errorf("demoseed: creating family: %w", err)
	}
	return family, nil
}

// applyMembers creates one Member per sibling: siblingDaniel (index 0) as
// "owner", the other two as "member". Member.ID, not User.ID, is what
// every other table's foreign keys below want.
func applyMembers(ctx context.Context, deps Deps, family *models.Family, users [3]*models.User) ([3]*models.Member, error) {
	var members [3]*models.Member
	roles := [3]string{siblingDaniel: "owner", siblingSarah: "member", siblingKevin: "member"}

	for i, user := range users {
		member := &models.Member{
			FamilyID: family.ID,
			UserID:   user.ID,
			Email:    user.Email,
			FullName: user.FullName(),
			Role:     roles[i],
		}
		if err := deps.MemberRepo.Create(ctx, member); err != nil {
			return members, fmt.Errorf("demoseed: creating member for %s: %w", user.FullName(), err)
		}
		members[i] = member
	}
	return members, nil
}

// applyParent creates the Parent row (Grace) and then fills in her
// key-info fields with a second call, Update, reusing the exact struct
// Create returned. Parent.CreatedBy is a user id (not a member id) — a
// real inconsistency in the existing schema/repository, not a mistake
// introduced here.
func applyParent(ctx context.Context, deps Deps, plan Plan, family *models.Family, users [3]*models.User) (*models.Parent, error) {
	parent := &models.Parent{
		FamilyID:  family.ID,
		Name:      plan.ParentName,
		Relation:  "Mother",
		CreatedBy: users[siblingDaniel].ID,
	}
	if err := deps.ParentRepo.Create(ctx, parent); err != nil {
		return nil, fmt.Errorf("demoseed: creating parent: %w", err)
	}

	// Mutate the same struct Create returned (it already carries
	// ID/FamilyID/Name/Relation/CreatedBy/timestamps) rather than building
	// a fresh one — Update overwrites every column, so a fresh zero-valued
	// struct here would blank out Name and Relation.
	info := plan.ParentInfo
	parent.DoctorName = info.DoctorName
	parent.DoctorPhone = info.DoctorPhone
	parent.Allergies = info.Allergies
	parent.Medications = info.Medications
	parent.InsuranceProvider = info.InsuranceProvider
	parent.InsuranceMemberID = info.InsuranceMemberID
	parent.EmergencyContactName = info.EmergencyContactName
	parent.EmergencyContactPhone = info.EmergencyContactPhone

	if err := deps.ParentRepo.Update(ctx, parent); err != nil {
		return nil, fmt.Errorf("demoseed: updating parent key info: %w", err)
	}
	return parent, nil
}

// applyTasks creates one Task per TaskPlan, tied to parent, and a TaskNote
// for any plan entry with a non-empty Note. A task's creator/note author
// is its assignee when one is set (every assigned TaskPlan in content.go
// whose status/note implies "I did this" is assigned to the person who
// did it), falling back to siblingDaniel — the family's owner — for the
// one unassigned task.
//
// Status is not settable on Create (the DB always inserts "todo" and
// Create scans that real value back) so any TaskPlan whose Status isn't
// "todo" gets a follow-up Update, reusing the same *models.Task Create
// returned and only mutating .Status — Update is a full-column overwrite,
// so starting from a fresh struct would blank out Title/Description/etc.
func applyTasks(ctx context.Context, deps Deps, plan Plan, family *models.Family, parent *models.Parent, members [3]*models.Member) error {
	for _, tp := range plan.Tasks {
		owner := members[siblingDaniel]
		actor := owner
		var assigneeID *string
		if tp.AssigneeSiblingIndex != nil {
			actor = members[*tp.AssigneeSiblingIndex]
			assigneeID = &actor.ID
		}

		dueDate := tp.DueDate
		task := &models.Task{
			FamilyID:       family.ID,
			Title:          tp.Title,
			Description:    tp.Description,
			AssigneeID:     assigneeID,
			ParentID:       &parent.ID,
			CreatedBy:      actor.ID,
			DueDate:        &dueDate,
			RecurrenceRule: tp.RecurrenceRule,
		}
		if err := deps.TaskRepo.Create(ctx, task); err != nil {
			return fmt.Errorf("demoseed: creating task %q: %w", tp.Title, err)
		}

		if tp.Status != "todo" {
			task.Status = tp.Status
			if err := deps.TaskRepo.Update(ctx, task); err != nil {
				return fmt.Errorf("demoseed: updating status for task %q: %w", tp.Title, err)
			}
		}

		if tp.Note != "" {
			note := &models.TaskNote{
				TaskID:     task.ID,
				AuthorID:   &actor.ID,
				AuthorName: actor.FullName,
				Body:       tp.Note,
			}
			if err := deps.TaskNoteRepo.Create(ctx, note); err != nil {
				return fmt.Errorf("demoseed: creating note for task %q: %w", tp.Title, err)
			}
		}
	}
	return nil
}

// applyExpenses creates one Expense (plus its ExpenseSplits) per
// ExpensePlan. ExpenseRepository.Create's insert does not include
// "settled" for a split — it's created at its DB default (false) and
// Create's Returning scans that default straight back into the split,
// overwriting whatever the caller set — so any split the plan marks
// Settled: true needs an explicit follow-up SetSplitSettled call once the
// split has a real ID.
func applyExpenses(ctx context.Context, deps Deps, plan Plan, family *models.Family, members [3]*models.Member) error {
	for _, ep := range plan.Expenses {
		expense := &models.Expense{
			FamilyID:    family.ID,
			PaidBy:      members[ep.PaidBySiblingIndex].ID,
			Description: ep.Description,
			AmountCents: ep.AmountCents,
			Currency:    "USD",
			Category:    ep.Category,
			IncurredAt:  ep.IncurredAt,
		}

		splits := make([]*models.ExpenseSplit, 0, len(ep.Splits))
		for _, sp := range ep.Splits {
			splits = append(splits, &models.ExpenseSplit{
				MemberID:   members[sp.SiblingIndex].ID,
				ShareCents: sp.ShareCents,
			})
		}

		if err := deps.ExpenseRepo.Create(ctx, expense, splits); err != nil {
			return fmt.Errorf("demoseed: creating expense %q: %w", ep.Description, err)
		}

		for i, sp := range ep.Splits {
			if !sp.Settled {
				continue
			}
			if err := deps.ExpenseRepo.SetSplitSettled(ctx, splits[i].ID, true); err != nil {
				return fmt.Errorf("demoseed: settling split for expense %q: %w", ep.Description, err)
			}
		}
	}
	return nil
}

// applyDocuments uploads each DocumentPlan's placeholder PDF through
// storage and then writes its metadata row. The uploader is whichever
// sibling Plan.Activity records as having uploaded that exact file name
// (every DocumentPlan has a matching "document.uploaded" ActivityPlan
// entry in content.go) — falling back to siblingDaniel if a future plan
// ever adds a document with no matching activity entry.
func applyDocuments(ctx context.Context, deps Deps, plan Plan, family *models.Family, members [3]*models.Member) error {
	uploaderBySiblingFile := make(map[string]int, len(plan.Documents))
	for _, ap := range plan.Activity {
		if ap.SubjectType == "document" {
			uploaderBySiblingFile[ap.SubjectLabel] = ap.ActorSiblingIndex
		}
	}

	for _, dp := range plan.Documents {
		siblingIdx, ok := uploaderBySiblingFile[dp.FileName]
		if !ok {
			siblingIdx = siblingDaniel
		}
		uploader := members[siblingIdx]

		pdfBytes := placeholderPDF(dp.Title, dp.BodyLines)

		token, err := randomToken(8)
		if err != nil {
			return fmt.Errorf("demoseed: generating storage token for %q: %w", dp.FileName, err)
		}
		storagePath := fmt.Sprintf("%s/%s-%s", family.ID, token, dp.FileName)

		if err := deps.Storage.Upload(ctx, storagePath, dp.ContentType, bytes.NewReader(pdfBytes)); err != nil {
			return fmt.Errorf("demoseed: uploading %q: %w", dp.FileName, err)
		}

		document := &models.Document{
			FamilyID:    family.ID,
			UploadedBy:  uploader.ID,
			FileName:    dp.FileName,
			StoragePath: storagePath,
			ContentType: dp.ContentType,
			SizeBytes:   int64(len(pdfBytes)),
			Category:    dp.Category,
		}
		if err := deps.DocumentRepo.Create(ctx, document); err != nil {
			return fmt.Errorf("demoseed: creating document row for %q: %w", dp.FileName, err)
		}
	}
	return nil
}

// applyActivity creates one ActivityEntry per ActivityPlan, backdated to
// plan.CreatedAt. SubjectID is left nil throughout — the model's own doc
// comment notes it's kept for future aggregation but isn't required to
// render the feed.
func applyActivity(ctx context.Context, deps Deps, plan Plan, family *models.Family, members [3]*models.Member) error {
	for _, ap := range plan.Activity {
		actor := members[ap.ActorSiblingIndex]
		entry := &models.ActivityEntry{
			FamilyID:     family.ID,
			ActorID:      &actor.ID,
			ActorName:    actor.FullName,
			Verb:         ap.Verb,
			SubjectType:  ap.SubjectType,
			SubjectLabel: ap.SubjectLabel,
			CreatedAt:    ap.CreatedAt,
		}
		if err := deps.ActivityRepo.Create(ctx, entry); err != nil {
			return fmt.Errorf("demoseed: creating activity entry %q: %w", ap.SubjectLabel, err)
		}
	}
	return nil
}

// randomToken returns a random hex string n bytes long, for synthetic
// demo-account emails and storage-path uniqueness. Generic 3-line helper,
// not a logic block worth importing across packages — document_service.go
// has its own unexported equivalent (randomToken) for the same reason.
func randomToken(n int) (string, error) {
	buf := make([]byte, n)
	if _, err := rand.Read(buf); err != nil {
		return "", err
	}
	return hex.EncodeToString(buf), nil
}
