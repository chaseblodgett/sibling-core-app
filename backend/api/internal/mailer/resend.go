package mailer

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"
)

const resendEndpoint = "https://api.resend.com/emails"

// resendMailer sends email through the Resend HTTP API.
// https://resend.com/docs/api-reference/emails/send-email
type resendMailer struct {
	apiKey     string
	from       string
	appURL     string
	httpClient *http.Client
}

// NewResendMailer constructs a Mailer backed by Resend. from should be a
// verified sender address (e.g. "Caretree <invites@yourdomain.com>");
// Resend's shared "onboarding@resend.dev" sandbox sender works without
// domain verification for testing. appURL is the frontend's public address,
// used for the logo and the links inside emails.
func NewResendMailer(apiKey, from, appURL string) Mailer {
	return &resendMailer{
		apiKey:     apiKey,
		from:       from,
		appURL:     appURL,
		httpClient: &http.Client{Timeout: 10 * time.Second},
	}
}

type resendRequest struct {
	From    string   `json:"from"`
	To      []string `json:"to"`
	Subject string   `json:"subject"`
	HTML    string   `json:"html"`
	Text    string   `json:"text"`
}

type resendErrorResponse struct {
	Message string `json:"message"`
}

// send posts one email through the Resend API. Every Mailer method below
// builds its subject/body and delegates here, instead of each repeating
// the marshal/request/error-handling boilerplate.
func (m *resendMailer) send(ctx context.Context, to, subject, html, text string) error {
	body := resendRequest{
		From:    m.from,
		To:      []string{to},
		Subject: subject,
		HTML:    html,
		Text:    text,
	}

	payload, err := json.Marshal(body)
	if err != nil {
		return fmt.Errorf("encoding resend request: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, resendEndpoint, bytes.NewReader(payload))
	if err != nil {
		return fmt.Errorf("building resend request: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+m.apiKey)

	resp, err := m.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("calling resend: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 300 {
		respBody, _ := io.ReadAll(resp.Body)
		var errResp resendErrorResponse
		if err := json.Unmarshal(respBody, &errResp); err == nil && errResp.Message != "" {
			return fmt.Errorf("resend returned %d: %s", resp.StatusCode, errResp.Message)
		}
		return fmt.Errorf("resend returned %d: %s", resp.StatusCode, string(respBody))
	}

	return nil
}

// render builds the bodies for one email and sends it.
func (m *resendMailer) render(ctx context.Context, to, subject, name string, data any) error {
	html, text, err := renderEmail(name, newPage(m.appURL, data))
	if err != nil {
		return err
	}
	return m.send(ctx, to, subject, html, text)
}

func (m *resendMailer) SendFamilyInvite(ctx context.Context, email FamilyInviteEmail) error {
	subject := fmt.Sprintf("%s invited you to join “%s” on Caretree", email.InviterName, email.FamilyName)
	return m.render(ctx, email.To, subject, "invite", email)
}

func (m *resendMailer) SendTaskAssigned(ctx context.Context, email TaskAssignedEmail) error {
	subject := fmt.Sprintf("You've been assigned a task on Caretree: %s", email.TaskTitle)
	return m.render(ctx, email.To, subject, "task_assigned", email)
}

func (m *resendMailer) SendDigest(ctx context.Context, email DigestEmail) error {
	subject := fmt.Sprintf("Your %s Caretree digest", email.Cadence)
	return m.render(ctx, email.To, subject, "digest", email)
}

func (m *resendMailer) SendPasswordReset(ctx context.Context, email PasswordResetEmail) error {
	return m.render(ctx, email.To, "Reset your Caretree password", "password_reset", email)
}
