package service

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"log"
	"net/url"
	"strings"
	"time"

	"golang.org/x/crypto/bcrypt"

	"sibling-core/api/internal/mailer"
	"sibling-core/api/internal/repository"
)

// ErrResetTokenInvalid means a reset link is unknown, expired, already used,
// or belongs to an account that can't reset (a demo).
var ErrResetTokenInvalid = errors.New("reset link is invalid or expired")

// resetTokenTTL is how long a reset link works. The email copy says
// "1 hour"; keep them in step.
const resetTokenTTL = time.Hour

// PasswordResetService handles the forgot-password and reset-password flows.
type PasswordResetService interface {
	// RequestReset emails a reset link if a resettable account has this
	// address. It returns nil either way, so callers can't learn whether
	// the address is registered.
	RequestReset(ctx context.Context, email string) error
	// ResetPassword spends a reset token and sets the new password, which
	// also invalidates the account's existing sessions. It returns the
	// account's email, so the caller can lift a login lockout on it.
	ResetPassword(ctx context.Context, rawToken, newPassword string) (email string, err error)
}

type passwordResetService struct {
	userRepo  repository.UserRepository
	resetRepo repository.PasswordResetRepository
	mailer    mailer.Mailer
	appURL    string
	now       func() time.Time
}

// NewPasswordResetService constructs a PasswordResetService. now is the
// clock (time.Now in production).
func NewPasswordResetService(userRepo repository.UserRepository, resetRepo repository.PasswordResetRepository, mail mailer.Mailer, appURL string, now func() time.Time) PasswordResetService {
	return &passwordResetService{userRepo: userRepo, resetRepo: resetRepo, mailer: mail, appURL: appURL, now: now}
}

// newResetToken returns a random token for the link and the digest that is
// stored in its place.
func newResetToken() (raw, hash string, err error) {
	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		return "", "", err
	}
	raw = base64.RawURLEncoding.EncodeToString(b)
	return raw, hashResetToken(raw), nil
}

// hashResetToken is the hex SHA-256 digest stored for a token, so a leaked
// database can't be used to reset anyone's password.
func hashResetToken(raw string) string {
	sum := sha256.Sum256([]byte(raw))
	return hex.EncodeToString(sum[:])
}

func (s *passwordResetService) RequestReset(ctx context.Context, email string) error {
	email = strings.ToLower(strings.TrimSpace(email))

	user, err := s.userRepo.FindByEmail(ctx, email)
	if err != nil {
		if errors.Is(err, repository.ErrUserNotFound) {
			return nil
		}
		return err
	}
	if user.IsDemo {
		return nil
	}

	raw, hash, err := newResetToken()
	if err != nil {
		return err
	}
	// Only the newest link should work.
	if err := s.resetRepo.DeleteUnusedForUser(ctx, user.ID); err != nil {
		return err
	}
	if err := s.resetRepo.Create(ctx, user.ID, hash, s.now().Add(resetTokenTTL)); err != nil {
		return err
	}

	err = s.mailer.SendPasswordReset(ctx, mailer.PasswordResetEmail{
		To:        user.Email,
		Name:      user.FirstName,
		ResetURL:  s.appURL + "/reset-password?token=" + url.QueryEscape(raw),
		ExpiresIn: "1 hour",
	})
	if err != nil {
		// Logged, not returned: the caller answers the same either way.
		log.Printf("sending password reset email: %v", err)
	}
	return nil
}

func (s *passwordResetService) ResetPassword(ctx context.Context, rawToken, newPassword string) (string, error) {
	// Every rule that can refuse the password runs before the token is
	// spent, so a password the user has to change never burns the link.
	now := s.now()
	tokenHash := hashResetToken(rawToken)
	userID, err := s.resetRepo.FindValid(ctx, tokenHash, now)
	if err != nil {
		if errors.Is(err, repository.ErrResetTokenNotFound) {
			return "", ErrResetTokenInvalid
		}
		return "", err
	}

	user, err := s.userRepo.FindByID(ctx, userID)
	if err != nil {
		return "", err
	}
	if user.IsDemo {
		return "", ErrResetTokenInvalid
	}
	if err := validatePassword(newPassword, user.Email); err != nil {
		return "", err
	}

	// Spent atomically; a second request with the same link can lose the
	// race between the lookup above and here.
	if _, err := s.resetRepo.Consume(ctx, tokenHash, now); err != nil {
		if errors.Is(err, repository.ErrResetTokenNotFound) {
			return "", ErrResetTokenInvalid
		}
		return "", err
	}

	// A Google-only account has no hash yet; this gives it its first password.
	hash, err := bcrypt.GenerateFromPassword([]byte(newPassword), bcrypt.DefaultCost)
	if err != nil {
		return "", err
	}
	if err := s.userRepo.UpdatePassword(ctx, user.ID, string(hash), now); err != nil {
		return "", err
	}
	// Any other outstanding links are moot now.
	if err := s.resetRepo.DeleteUnusedForUser(ctx, user.ID); err != nil {
		return "", err
	}
	return user.Email, nil
}
