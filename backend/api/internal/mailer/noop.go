package mailer

import (
	"context"
	"log"
)

// noopMailer is used when no RESEND_API_KEY is configured. Invites still
// get recorded; this just skips the send and says so, once, so local dev
// doesn't need a real email account to exercise the invite flow.
type noopMailer struct {
	env string
}

// NewNoopMailer constructs a Mailer that logs instead of sending. env is the
// APP_ENV value: only in "development" are password reset links logged, since
// a reset link is a credential and must not reach production logs.
func NewNoopMailer(env string) Mailer {
	return &noopMailer{env: env}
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

func (m *noopMailer) SendPasswordReset(_ context.Context, email PasswordResetEmail) error {
	if m.env == "development" {
		log.Printf("mailer(dev): password reset link for %s: %s", email.To, email.ResetURL)
		return nil
	}
	log.Printf("mailer: RESEND_API_KEY not set, skipping password reset email to %s", email.To)
	return nil
}
