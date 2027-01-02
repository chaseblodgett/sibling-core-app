// Package mailer sends transactional emails via Resend. Callers depend on
// the Mailer interface, not on Resend directly, so sending can be swapped
// or stubbed without touching business logic.
package mailer

import "context"

// FamilyInviteEmail carries everything needed to render an invite email.
type FamilyInviteEmail struct {
	To          string
	FamilyName  string
	InviterName string
	InviteCode  string
}

// TaskAssignedEmail carries everything needed to render a
// task-assignment notification.
type TaskAssignedEmail struct {
	To           string
	AssigneeName string
	TaskTitle    string
	AssignedBy   string
}

// DigestFamilySection is one family's worth of activity lines within a
// digest email — a user can belong to more than one family, and each
// gets its own named section rather than one undifferentiated list.
type DigestFamilySection struct {
	FamilyName string
	Lines      []string // human-readable activity lines, newest first
}

// DigestEmail carries everything needed to render a periodic
// "what happened since your last digest" summary across every family a
// user belongs to.
type DigestEmail struct {
	To       string
	Name     string
	Cadence  string // "daily" or "weekly" — only used for the subject/intro copy
	Sections []DigestFamilySection
}

// PasswordResetEmail carries everything needed to render a password-reset
// email. ExpiresIn is display text such as "1 hour".
type PasswordResetEmail struct {
	To        string
	Name      string
	ResetURL  string
	ExpiresIn string
}

// Mailer sends transactional emails for the app.
type Mailer interface {
	SendFamilyInvite(ctx context.Context, email FamilyInviteEmail) error
	SendTaskAssigned(ctx context.Context, email TaskAssignedEmail) error
	SendDigest(ctx context.Context, email DigestEmail) error
	SendPasswordReset(ctx context.Context, email PasswordResetEmail) error
}
