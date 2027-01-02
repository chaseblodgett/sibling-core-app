package mockmailer

import (
	"context"

	"sibling-core/api/internal/mailer"
)

// MockMailer is a test double for mailer.Mailer. Assign SendFamilyInviteFunc
// in tests that care what was sent; unset it to no-op.
type MockMailer struct {
	SendFamilyInviteFunc func(ctx context.Context, email mailer.FamilyInviteEmail) error
	SendTaskAssignedFunc func(ctx context.Context, email mailer.TaskAssignedEmail) error
	SendDigestFunc       func(ctx context.Context, email mailer.DigestEmail) error

	SendPasswordResetFunc func(ctx context.Context, email mailer.PasswordResetEmail) error
}

func (m *MockMailer) SendFamilyInvite(ctx context.Context, email mailer.FamilyInviteEmail) error {
	if m.SendFamilyInviteFunc == nil {
		return nil
	}
	return m.SendFamilyInviteFunc(ctx, email)
}

func (m *MockMailer) SendTaskAssigned(ctx context.Context, email mailer.TaskAssignedEmail) error {
	if m.SendTaskAssignedFunc == nil {
		return nil
	}
	return m.SendTaskAssignedFunc(ctx, email)
}

func (m *MockMailer) SendDigest(ctx context.Context, email mailer.DigestEmail) error {
	if m.SendDigestFunc == nil {
		return nil
	}
	return m.SendDigestFunc(ctx, email)
}

func (m *MockMailer) SendPasswordReset(ctx context.Context, email mailer.PasswordResetEmail) error {
	if m.SendPasswordResetFunc == nil {
		return nil
	}
	return m.SendPasswordResetFunc(ctx, email)
}
