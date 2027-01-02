package service

import (
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestValidatePassword(t *testing.T) {
	cases := []struct {
		name     string
		password string
		email    string
		wantErr  string // empty means valid
	}{
		{"seven characters fail", "abcdefg", "a@example.com", "password must be at least 8 characters"},
		{"eight characters pass", "abcdefgh", "a@example.com", ""},
		{"72 bytes pass", strings.Repeat("a", 72), "a@example.com", ""},
		{"73 bytes fail", strings.Repeat("a", 73), "a@example.com", "password must be 72 bytes or fewer"},
		// 40 runes of 2 bytes each: under 72 characters, 80 bytes.
		{"multibyte over 72 bytes fails", strings.Repeat("é", 40), "a@example.com", "password must be 72 bytes or fewer"},
		// 8 runes, 16 bytes: the length rule counts characters, not bytes.
		{"multibyte eight characters pass", strings.Repeat("é", 8), "a@example.com", ""},
		{"equal to email fails", "jane@example.com", "jane@example.com", "password can't be your email address"},
		{"equal to email ignoring case and whitespace fails", "  Jane@Example.com ", " jane@example.COM", "password can't be your email address"},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			err := validatePassword(tc.password, tc.email)
			if tc.wantErr == "" {
				assert.NoError(t, err)
				return
			}
			assert.ErrorIs(t, err, ErrInvalidInput)
			assert.ErrorContains(t, err, tc.wantErr)
		})
	}
}
