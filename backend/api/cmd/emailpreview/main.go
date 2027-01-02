// Command emailpreview renders every email template with sample data into an
// output folder, so the designs can be reviewed and screenshotted without
// sending anything. Run from backend/api:
//
//	go run ./cmd/emailpreview
package main

import (
	"flag"
	"fmt"
	"log"
	"os"
	"path/filepath"

	"sibling-core/api/internal/mailer"
)

// sampleData uses the Marsh family from the demo seed.
func sampleData() map[string]any {
	return map[string]any{
		"invite": mailer.FamilyInviteEmail{
			To: "kevin@example.com", InviterName: "Daniel Marsh", FamilyName: "Marsh", InviteCode: "K7M2QX",
		},
		"task_assigned": mailer.TaskAssignedEmail{
			To: "sarah@example.com", AssigneeName: "Sarah", AssignedBy: "Daniel Marsh",
			TaskTitle: "Call insurance about the hip surgery claim",
		},
		"digest": mailer.DigestEmail{
			To: "kevin@example.com", Name: "Kevin", Cadence: "weekly",
			Sections: []mailer.DigestFamilySection{{
				FamilyName: "Marsh",
				Lines: []string{
					"Daniel completed \"Install grab bars in the bathroom\"",
					"Sarah added an expense: Home health aide invoice",
					"Daniel uploaded a document: Medication List",
					"Sarah assigned you \"File the FMLA paperwork with Kevin's employer\"",
				},
			}},
		},
		"password_reset": mailer.PasswordResetEmail{
			To: "daniel@example.com", Name: "Daniel",
			ResetURL:  mailer.PreviewAppURL + "/reset-password?token=Yv3mQ0pL8kTn2xRzA5cHfJ9sWbE1dUgO7iNhXlC4aMo",
			ExpiresIn: "1 hour",
		},
	}
}

func main() {
	out := flag.String("out", "../../docs/emails", "directory to write <name>.html and <name>.txt into")
	flag.Parse()

	if err := os.MkdirAll(*out, 0o755); err != nil {
		log.Fatal(err)
	}
	samples := sampleData()
	for _, name := range mailer.EmailNames() {
		// Relative logo so the files render offline beside docs/emails/logo.png.
		html, text, err := mailer.RenderPreview(name, samples[name], "logo.png")
		if err != nil {
			log.Fatalf("%s: %v", name, err)
		}
		for ext, body := range map[string]string{"html": html, "txt": text} {
			path := filepath.Join(*out, name+"."+ext)
			if err := os.WriteFile(path, []byte(body), 0o644); err != nil {
				log.Fatal(err)
			}
		}
		fmt.Println("wrote", filepath.Join(*out, name+".html"))
	}
}
