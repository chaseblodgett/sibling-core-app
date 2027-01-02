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
	// IsDemo marks an account created for a time-limited demo. DemoExpiresAt
	// is nil for a non-demo account and set to when the demo period ends
	// for a demo one.
	IsDemo        bool       `json:"is_demo" db:"is_demo"`
	DemoExpiresAt *time.Time `json:"demo_expires_at" db:"demo_expires_at"`
	// AvatarColor is the user's chosen avatar tint (one of sage, clay,
	// dusty_blue, gold, plum, bark); nil means the app default.
	AvatarColor *string `json:"avatar_color" db:"avatar_color"`
	// PasswordChangedAt is when the password last changed via reset or
	// change; a JWT issued before it is rejected. Nil if never changed.
	PasswordChangedAt *time.Time `json:"-" db:"password_changed_at"`
	// HasPassword reports whether the account has a password (false for a
	// Google-only account). Derived from PasswordHash when a row is scanned.
	HasPassword bool `json:"has_password" db:"-"`
}

// FullName joins FirstName and LastName into one display string — for the
// handful of places (a Member's own FullName snapshot, an invite email's
// "from So-and-so") that still want a single name rather than the two
// parts separately.
func (u User) FullName() string {
	return strings.TrimSpace(u.FirstName + " " + u.LastName)
}
