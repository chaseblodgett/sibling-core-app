package mailer

import (
	"regexp"
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

const (
	testAppURL = "https://app.example.com"
	xss        = "<script>alert(1)</script>"
)

func render(t *testing.T, name string, data any) (string, string) {
	t.Helper()
	html, text, err := renderEmail(name, newPage(testAppURL, data))
	require.NoError(t, err)
	return html, text
}

func TestRenderEmail_EveryTemplateRenders(t *testing.T) {
	samples := map[string]any{
		"invite":         FamilyInviteEmail{InviterName: "Daniel Marsh", FamilyName: "Marsh", InviteCode: "ABC123"},
		"task_assigned":  TaskAssignedEmail{AssigneeName: "Sarah", AssignedBy: "Daniel", TaskTitle: "Refill metformin"},
		"digest":         DigestEmail{Name: "Kevin", Cadence: "weekly", Sections: []DigestFamilySection{{FamilyName: "Marsh", Lines: []string{"Daniel added a task"}}}},
		"password_reset": PasswordResetEmail{Name: "Grace", ResetURL: testAppURL + "/reset-password?token=abc", ExpiresIn: "1 hour"},
	}
	require.Len(t, samples, len(emailNames))
	for _, name := range emailNames {
		html, text := render(t, name, samples[name])
		assert.Contains(t, html, `src="`+testAppURL+`/email/logo.png"`, name)
		assert.Contains(t, html, "prefers-color-scheme: dark", name)
		assert.NotEmpty(t, strings.TrimSpace(text), name)
	}
}

func TestRenderEmail_UnknownTemplate(t *testing.T) {
	_, _, err := renderEmail("nope", newPage(testAppURL, nil))
	assert.Error(t, err)
}

func TestRenderEmail_EscapesUserContentInHTMLOnly(t *testing.T) {
	cases := map[string]any{
		"invite":        FamilyInviteEmail{InviterName: xss, FamilyName: xss, InviteCode: "ABC123"},
		"task_assigned": TaskAssignedEmail{AssigneeName: xss, AssignedBy: xss, TaskTitle: xss},
		"digest": DigestEmail{Name: xss, Cadence: "daily", Sections: []DigestFamilySection{
			{FamilyName: xss, Lines: []string{xss}},
		}},
	}
	for name, data := range cases {
		html, text := render(t, name, data)
		assert.NotContains(t, html, xss, name)
		assert.Contains(t, html, "&lt;script&gt;", name)
		assert.Contains(t, text, xss, name)
	}
}

func TestRenderEmail_InviteHasCodeAndNoLinkCarryingIt(t *testing.T) {
	html, text := render(t, "invite", FamilyInviteEmail{InviterName: "Daniel", FamilyName: "Marsh", InviteCode: "XK7Q9Z"})
	assert.Contains(t, html, "XK7Q9Z")
	assert.Contains(t, text, "XK7Q9Z")
	for _, href := range regexp.MustCompile(`href="[^"]*"`).FindAllString(html, -1) {
		assert.NotContains(t, href, "XK7Q9Z")
	}
}

func TestRenderEmail_PasswordReset(t *testing.T) {
	url := testAppURL + "/reset-password?token=abc_-123"
	html, text := render(t, "password_reset", PasswordResetEmail{Name: "Grace", ResetURL: url, ExpiresIn: "1 hour"})
	assert.Contains(t, html, `href="`+url+`"`)
	assert.Contains(t, text, url)
	assert.Contains(t, html, "Your password won't change.")
	assert.Contains(t, html, "works for 1 hour and only once")
}

func TestRenderEmail_PasswordResetWithoutName(t *testing.T) {
	html, text := render(t, "password_reset", PasswordResetEmail{ResetURL: testAppURL + "/reset-password?token=abc", ExpiresIn: "1 hour"})
	assert.Contains(t, html, "Hi, we got a request")
	assert.True(t, strings.HasPrefix(text, "Hi,\n"), text)
	assert.NotContains(t, html, "Hi ,")
}

func TestRenderEmail_NotificationsLinkToSettingsAndTasks(t *testing.T) {
	html, _ := render(t, "task_assigned", TaskAssignedEmail{AssigneeName: "S", AssignedBy: "D", TaskTitle: "T"})
	assert.Contains(t, html, `href="`+testAppURL+`/tasks"`)
	assert.Contains(t, html, `href="`+testAppURL+`/settings"`)
}
