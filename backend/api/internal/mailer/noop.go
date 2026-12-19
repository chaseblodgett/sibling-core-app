package mailer

import (
	"context"
	"log"
)

// noopMailer is used when no RESEND_API_KEY is configured. Invites still
// get recorded; this just skips the send and says so, once, so local dev
// doesn't need a real email account to exercise the invite flow.
type noopMailer struct{}

// NewNoopMailer constructs a Mailer that logs instead of sending.
func NewNoopMailer() Mailer {
	return &noopMailer{}
}

func (m *noopMailer) SendFamilyInvite(_ context.Context, email FamilyInviteEmail) error {
	log.Printf("mailer: RESEND_API_KEY not set, skipping invite email to %s (family %q, code %s)",
		email.To, email.FamilyName, email.InviteCode)
	return nil
}

func (m *noopMailer) SendTaskAssigned(_ context.Context, email TaskAssignedEmail) error {
	log.Printf("mailer: RESEND_API_KEY not set, skipping task-assigned email to %s (task %q, by %s)",
		email.To, email.TaskTitle, email.AssignedBy)
	return nil
}

func (m *noopMailer) SendDigest(_ context.Context, email DigestEmail) error {
	log.Printf("mailer: RESEND_API_KEY not set, skipping %s digest email to %s (%d families with activity)",
		email.Cadence, email.To, len(email.Sections))
	return nil
}
