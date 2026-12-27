package models

import (
	"strings"
	"time"
)

// User is an account in the app's own auth system — either email/password
// or "Sign in with Google". PasswordHash is nil for a Google-only account
// (one that has never set a password); GoogleSub is nil for a user who has
// never signed in with Google. Neither is ever serialized to JSON.
type User struct {
	ID           string    `json:"id" db:"id"`
	Email        string    `json:"email" db:"email"`
	PasswordHash *string   `json:"-" db:"password_hash"`
	FirstName    string    `json:"first_name" db:"first_name"`
	LastName     string    `json:"last_name" db:"last_name"`
	GoogleSub    *string   `json:"-" db:"google_sub"`
	CreatedAt    time.Time `json:"created_at" db:"created_at"`
}

// FullName joins FirstName and LastName into one display string — for the
// handful of places (a Member's own FullName snapshot, an invite email's
// "from So-and-so") that still want a single name rather than the two
// parts separately.
func (u User) FullName() string {
	return strings.TrimSpace(u.FirstName + " " + u.LastName)
}
