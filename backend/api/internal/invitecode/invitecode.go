// Package invitecode generates short, human-friendly family invite codes.
//
// It exists as its own package — rather than the generator living directly
// in internal/service, where FamilyService.CreateFamily uses it — because
// internal/demoseed also needs to generate real invite codes for the seeded
// demo family (see demoseed/apply.go), and internal/service now imports
// internal/demoseed (for DemoService.StartDemo/ConvertDemo in
// service/demo_service.go). Go forbids import cycles, so the generator
// itself has to live somewhere both internal/service and internal/demoseed
// can import without either depending on the other.
package invitecode

import "crypto/rand"

// Alphabet excludes visually ambiguous characters (0/O, 1/I) since invite
// codes are meant to be read and typed by hand.
const Alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

// Length is the number of characters in a generated invite code.
const Length = 8

// Generate returns a random invite code, Length characters drawn from
// Alphabet.
func Generate() (string, error) {
	buf := make([]byte, Length)
	if _, err := rand.Read(buf); err != nil {
		return "", err
	}
	code := make([]byte, Length)
	for i, b := range buf {
		code[i] = Alphabet[int(b)%len(Alphabet)]
	}
	return string(code), nil
}
