package service

import (
	"context"
	"log"
	"time"

	"sibling-core/api/internal/mailer"
	"sibling-core/api/internal/models"
	"sibling-core/api/internal/repository"
)

const digestActivityLimitPerFamily = 20

var digestCadenceIntervals = map[string]time.Duration{
	"daily":  24 * time.Hour,
	"weekly": 7 * 24 * time.Hour,
}

// digestVerbPhrase mirrors the VERB_PHRASE map in the frontend's
// src/utils/activity.ts, so a digest email reads the same way the in-app
// feed does. Keep the two in sync if a new activity verb is ever added.
var digestVerbPhrase = map[string]func(label string) string{
	"task.created":      func(label string) string { return "added a task: " + label },
	"task.completed":    func(label string) string { return "completed " + label },
	"expense.created":   func(label string) string { return "logged an expense: " + label },
	"document.uploaded": func(label string) string { return "uploaded " + label },
	"parent.created":    func(label string) string { return "added " + label + " to the family" },
	"member.joined":     func(_ string) string { return "joined the family" },
}

func describeActivity(entry *models.ActivityEntry) string {
	phrase, ok := digestVerbPhrase[entry.Verb]
	if !ok {
		return entry.ActorName + " did something"
	}
	return entry.ActorName + " " + phrase(entry.SubjectLabel)
}

// DigestService sends periodic "what happened since your last digest"
// emails. RunDigests is meant to be called on a fixed interval by
// internal/scheduler (an in-process ticker — this app has no separate
// worker process) — it finds whoever is due, sends, and records when.
type DigestService interface {
	RunDigests(ctx context.Context) error
}

type digestService struct {
	notificationPrefsRepo repository.NotificationPreferencesRepository
	memberRepo            repository.MemberRepository
	familyRepo            repository.FamilyRepository
	activityRepo          repository.ActivityRepository
	mailer                mailer.Mailer
	now                   func() time.Time
	userRepo              repository.UserRepository
}

// NewDigestService constructs a DigestService.
func NewDigestService(
	notificationPrefsRepo repository.NotificationPreferencesRepository,
	memberRepo repository.MemberRepository,
	familyRepo repository.FamilyRepository,
	activityRepo repository.ActivityRepository,
	mailService mailer.Mailer,
	userRepo repository.UserRepository,
) DigestService {
	return &digestService{
		notificationPrefsRepo: notificationPrefsRepo,
		memberRepo:            memberRepo,
		familyRepo:            familyRepo,
		activityRepo:          activityRepo,
		mailer:                mailService,
		now:                   time.Now,
		userRepo:              userRepo,
	}
}

// RunDigests checks both cadences for due users and sends each one a
// digest. A failure sending one user's digest is logged and skipped
// (see sendDigest) rather than aborting the whole run; RunDigests itself
// only returns an error when it can't even list candidates.
func (s *digestService) RunDigests(ctx context.Context) error {
	for cadence, interval := range digestCadenceIntervals {
		prefsList, err := s.notificationPrefsRepo.ListByCadence(ctx, cadence)
		if err != nil {
			return err
		}
		for _, prefs := range prefsList {
			if !s.isDue(prefs, interval) {
				continue
			}
			s.sendDigest(ctx, prefs)
		}
	}
	return nil
}

func (s *digestService) isDue(prefs *models.NotificationPreferences, interval time.Duration) bool {
	if prefs.LastDigestSentAt == nil {
		return true
	}
	return s.now().Sub(*prefs.LastDigestSentAt) >= interval
}

// sendDigest is best-effort per user: a failure here is logged and
// skipped, never aborts the rest of the run (same precedent as
// logActivity/sendInviteEmail elsewhere) — one bad send shouldn't block
// every other user's digest.
func (s *digestService) sendDigest(ctx context.Context, prefs *models.NotificationPreferences) {
	memberships, err := s.memberRepo.ListByUser(ctx, prefs.UserID)
	if err != nil {
		log.Printf("digest: couldn't load memberships for %s: %v", prefs.UserID, err)
		return
	}
	if len(memberships) == 0 {
		return
	}

	user, err := s.userRepo.FindByID(ctx, prefs.UserID)
	if err != nil {
		log.Printf("digest: couldn't load user %s: %v", prefs.UserID, err)
		return
	}
	if user.IsDemo {
		return
	}

	since := time.Unix(0, 0)
	if prefs.LastDigestSentAt != nil {
		since = *prefs.LastDigestSentAt
	}

	var sections []mailer.DigestFamilySection
	for _, membership := range memberships {
		family, err := s.familyRepo.GetByID(ctx, membership.FamilyID)
		if err != nil {
			log.Printf("digest: couldn't load family %s: %v", membership.FamilyID, err)
			continue
		}
		entries, err := s.activityRepo.ListByFamilySince(ctx, membership.FamilyID, since, digestActivityLimitPerFamily)
		if err != nil {
			log.Printf("digest: couldn't load activity for family %s: %v", membership.FamilyID, err)
			continue
		}
		if len(entries) == 0 {
			continue
		}
		lines := make([]string, 0, len(entries))
		for _, entry := range entries {
			lines = append(lines, describeActivity(entry))
		}
		sections = append(sections, mailer.DigestFamilySection{FamilyName: family.Name, Lines: lines})
	}

	// Nothing happened since the last digest — skip sending (an empty
	// "nothing to report" email is noise), and deliberately don't advance
	// LastDigestSentAt: the next due check picks up from the same point,
	// so whenever something finally happens the digest covers everything
	// since the original send, not just since the last empty check.
	if len(sections) == 0 {
		return
	}

	recipient := memberships[0]
	err = s.mailer.SendDigest(ctx, mailer.DigestEmail{
		To:       recipient.Email,
		Name:     recipient.FullName,
		Cadence:  prefs.DigestCadence,
		Sections: sections,
	})
	if err != nil {
		log.Printf("digest: couldn't send to %s: %v", recipient.Email, err)
		return
	}

	sentAt := s.now()
	prefs.LastDigestSentAt = &sentAt
	if err := s.notificationPrefsRepo.Upsert(ctx, prefs); err != nil {
		log.Printf("digest: sent to %s but couldn't record send time: %v", recipient.Email, err)
	}
}
