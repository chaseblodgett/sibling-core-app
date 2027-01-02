package mailer

import (
	"bytes"
	"embed"
	"fmt"
	htmltemplate "html/template"
	texttemplate "text/template"
)

//go:embed templates/*.tmpl
var templateFS embed.FS

// emailNames lists every email that has an HTML and a plain-text template.
var emailNames = []string{"invite", "task_assigned", "digest", "password_reset"}

// page is what every template receives: the email's own fields under Data,
// plus the links the shared layout and footers need.
type page struct {
	AppURL      string
	LogoURL     string
	SettingsURL string
	Data        any
}

// newPage wraps an email's data with links derived from appURL. The logo is
// served from the frontend's public folder so it needs no separate hosting.
func newPage(appURL string, data any) page {
	return page{
		AppURL:      appURL,
		LogoURL:     appURL + "/email/logo.png",
		SettingsURL: appURL + "/settings",
		Data:        data,
	}
}

var (
	htmlTemplates = map[string]*htmltemplate.Template{}
	textTemplates = map[string]*texttemplate.Template{}
)

// Templates are parsed once at init: a broken template should stop the
// server booting, not fail the first email.
func init() {
	for _, name := range emailNames {
		htmlTemplates[name] = htmltemplate.Must(htmltemplate.ParseFS(templateFS,
			"templates/layout.html.tmpl", "templates/"+name+".html.tmpl"))
		textTemplates[name] = texttemplate.Must(texttemplate.ParseFS(templateFS,
			"templates/"+name+".txt.tmpl"))
	}
}

// renderEmail renders the named email to HTML and plain text. data must be a
// page (see newPage). HTML goes through html/template so user content such as
// task titles is escaped; text is left verbatim.
func renderEmail(name string, data any) (htmlBody, textBody string, err error) {
	ht, ok := htmlTemplates[name]
	if !ok {
		return "", "", fmt.Errorf("mailer: unknown email template %q", name)
	}
	var h, t bytes.Buffer
	if err := ht.ExecuteTemplate(&h, "layout", data); err != nil {
		return "", "", fmt.Errorf("rendering %s html: %w", name, err)
	}
	if err := textTemplates[name].Execute(&t, data); err != nil {
		return "", "", fmt.Errorf("rendering %s text: %w", name, err)
	}
	return h.String(), t.String(), nil
}

// PreviewAppURL is the app address baked into previews.
const PreviewAppURL = "http://localhost:5173"

// EmailNames returns the names of every email template.
func EmailNames() []string {
	return append([]string(nil), emailNames...)
}

// RenderPreview renders one email with sample data for the emailpreview
// command. logoURL replaces the hosted logo so previews work offline.
func RenderPreview(name string, data any, logoURL string) (htmlBody, textBody string, err error) {
	p := newPage(PreviewAppURL, data)
	p.LogoURL = logoURL
	return renderEmail(name, p)
}
