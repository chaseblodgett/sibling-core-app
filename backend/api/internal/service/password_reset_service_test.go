package service_test

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"net/url"
	"strings"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"golang.org/x/crypto/bcrypt"

	"sibling-core/api/internal/mailer"
	"sibling-core/api/internal/models"
	"sibling-core/api/internal/repository"
	"sibling-core/api/internal/service"
	mockgoogleauth "sibling-core/api/test/mock/mock_googleauth"
	mockmailer "sibling-core/api/test/mock/mock_mailer"
	mockrepository "sibling-core/api/test/mock/mock_repository"
)

const resetAppURL = "https://app.example"

var resetNow = time.Date(2027, 1, 1, 12, 0, 0, 0, time.UTC)

type resetFixture struct {
	svc   service.PasswordResetService
	users *mockrepository.MockUserRepository
	reset *mockrepository.MockPasswordResetRepository
	mail  *mockmailer.MockMailer
}

// validFor is a FindValid that accepts any token for the given user.
func validFor(userID string) func(ctx context.Context, tokenHash string, now time.Time) (string, error) {
	return func(ctx context.Context, tokenHash string, now time.Time) (string, error) {
		return userID, nil
	}
}

func newResetFixture() *resetFixture {
	f := &resetFixture{
		users: &mockrepository.MockUserRepository{},
		reset: &mockrepository.MockPasswordResetRepository{},
		mail:  &mockmailer.MockMailer{},
	}
	f.svc = service.NewPasswordResetService(f.users, f.reset, f.mail, resetAppURL, func() time.Time { return resetNow })
	return f
}

func TestRequestResetStoresOnlyTheHashOfTheEmailedToken(t *testing.T) {
	f := newResetFixture()
	f.users.FindByEmailFunc = func(ctx context.Context, email string) (*models.User, error) {
		assert.Equal(t, "jane@example.com", email, "email is normalised")
		return &models.User{ID: "u1", Email: "jane@example.com", FirstName: "Jane"}, nil
	}
	var deleted bool
	f.reset.DeleteUnusedForUserFunc = func(ctx context.Context, userID string) error {
		assert.Equal(t, "u1", userID)
		deleted = true
		return nil
	}
	var storedHash string
	var expires time.Time
	f.reset.CreateFunc = func(ctx context.Context, userID, tokenHash string, expiresAt time.Time) error {
		assert.True(t, deleted, "older links are removed first")
		storedHash, expires = tokenHash, expiresAt
		return nil
	}
	var sent mailer.PasswordResetEmail
	f.mail.SendPasswordResetFunc = func(ctx context.Context, email mailer.PasswordResetEmail) error {
		sent = email
		return nil
	}

	require.NoError(t, f.svc.RequestReset(context.Background(), "  Jane@Example.com "))

	assert.Equal(t, resetNow.Add(time.Hour), expires)
	assert.Equal(t, "jane@example.com", sent.To)
	assert.Equal(t, "Jane", sent.Name)
	assert.Equal(t, "1 hour", sent.ExpiresIn)
	require.True(t, strings.HasPrefix(sent.ResetURL, resetAppURL+"/reset-password?token="))
	u, err := url.Parse(sent.ResetURL)
	require.NoError(t, err)
	raw := u.Query().Get("token")
	require.NotEmpty(t, raw)
	sum := sha256.Sum256([]byte(raw))
	assert.Equal(t, hex.EncodeToString(sum[:]), storedHash)
	assert.NotEqual(t, raw, storedHash)
}

func TestRequestResetUnknownEmailDoesNothing(t *testing.T) {
	f := newResetFixture()
	f.users.FindByEmailFunc = func(ctx context.Context, email string) (*models.User, error) {
		return nil, repository.ErrUserNotFound
	}
	f.reset.CreateFunc = func(ctx context.Context, userID, tokenHash string, expiresAt time.Time) error {
		t.Error("Create must not be called")
		return nil
	}
	f.mail.SendPasswordResetFunc = func(ctx context.Context, email mailer.PasswordResetEmail) error {
		t.Error("no mail must be sent")
		return nil
	}

	assert.NoError(t, f.svc.RequestReset(context.Background(), "nobody@example.com"))
}

func TestRequestResetDemoDoesNothing(t *testing.T) {
	f := newResetFixture()
	f.users.FindByEmailFunc = func(ctx context.Context, email string) (*models.User, error) {
		return &models.User{ID: "d1", Email: "demo@example.com", IsDemo: true}, nil
	}
	f.reset.CreateFunc = func(ctx context.Context, userID, tokenHash string, expiresAt time.Time) error {
		t.Error("Create must not be called")
		return nil
	}
	f.mail.SendPasswordResetFunc = func(ctx context.Context, email mailer.PasswordResetEmail) error {
		t.Error("no mail must be sent")
		return nil
	}

	assert.NoError(t, f.svc.RequestReset(context.Background(), "demo@example.com"))
}

func TestRequestResetMailerErrorIsSwallowed(t *testing.T) {
	f := newResetFixture()
	f.users.FindByEmailFunc = func(ctx context.Context, email string) (*models.User, error) {
		return &models.User{ID: "u1", Email: "jane@example.com"}, nil
	}
	f.mail.SendPasswordResetFunc = func(ctx context.Context, email mailer.PasswordResetEmail) error {
		return errors.New("resend is down")
	}

	assert.NoError(t, f.svc.RequestReset(context.Background(), "jane@example.com"))
}

func TestResetPasswordUnknownTokenIsInvalidToken(t *testing.T) {
	f := newResetFixture()
	f.reset.FindValidFunc = func(ctx context.Context, tokenHash string, now time.Time) (string, error) {
		return "", repository.ErrResetTokenNotFound
	}
	f.reset.ConsumeFunc = func(ctx context.Context, tokenHash string, now time.Time) (string, error) {
		t.Error("Consume must not be called")
		return "", nil
	}

	_, err := f.svc.ResetPassword(context.Background(), "tok", "a-new-password")
	assert.ErrorIs(t, err, service.ErrResetTokenInvalid)
}

// Losing the race for the link between the lookup and the spend.
func TestResetPasswordConsumeRaceIsInvalidToken(t *testing.T) {
	f := newResetFixture()
	f.reset.FindValidFunc = validFor("u1")
	f.users.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) {
		return &models.User{ID: "u1", Email: "jane@example.com"}, nil
	}
	f.reset.ConsumeFunc = func(ctx context.Context, tokenHash string, now time.Time) (string, error) {
		return "", repository.ErrResetTokenNotFound
	}
	f.users.UpdatePasswordFunc = func(ctx context.Context, id, passwordHash string, changedAt time.Time) error {
		t.Error("UpdatePassword must not be called")
		return nil
	}

	_, err := f.svc.ResetPassword(context.Background(), "tok", "a-new-password")
	assert.ErrorIs(t, err, service.ErrResetTokenInvalid)
}

func TestResetPasswordShortPasswordDoesNotBurnTheToken(t *testing.T) {
	f := newResetFixture()
	f.reset.FindValidFunc = validFor("u1")
	f.users.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) {
		return &models.User{ID: "u1", Email: "jane@example.com"}, nil
	}
	f.reset.ConsumeFunc = func(ctx context.Context, tokenHash string, now time.Time) (string, error) {
		t.Error("Consume must not be called")
		return "", nil
	}

	_, err := f.svc.ResetPassword(context.Background(), "tok", "short")
	assert.ErrorIs(t, err, service.ErrInvalidInput)
}

func TestResetPasswordDemoIsInvalidToken(t *testing.T) {
	f := newResetFixture()
	f.reset.FindValidFunc = validFor("d1")
	f.reset.ConsumeFunc = func(ctx context.Context, tokenHash string, now time.Time) (string, error) {
		t.Error("Consume must not be called")
		return "d1", nil
	}
	f.users.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) {
		return &models.User{ID: "d1", IsDemo: true}, nil
	}
	f.users.UpdatePasswordFunc = func(ctx context.Context, id, passwordHash string, changedAt time.Time) error {
		t.Error("UpdatePassword must not be called")
		return nil
	}

	_, err := f.svc.ResetPassword(context.Background(), "tok", "a-new-password")
	assert.ErrorIs(t, err, service.ErrResetTokenInvalid)
}

func TestResetPasswordRejectsEmailAsPasswordWithoutBurningTheToken(t *testing.T) {
	f := newResetFixture()
	f.reset.FindValidFunc = validFor("u1")
	f.reset.ConsumeFunc = func(ctx context.Context, tokenHash string, now time.Time) (string, error) {
		t.Error("Consume must not be called")
		return "u1", nil
	}
	f.users.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) {
		return &models.User{ID: "u1", Email: "jane@example.com"}, nil
	}

	_, err := f.svc.ResetPassword(context.Background(), "tok", "Jane@Example.com")
	assert.ErrorIs(t, err, service.ErrInvalidInput)
}

func TestResetPasswordGoogleOnlyAccountGetsFirstPassword(t *testing.T) {
	f := newResetFixture()
	f.reset.FindValidFunc = validFor("u1")
	f.reset.ConsumeFunc = func(ctx context.Context, tokenHash string, now time.Time) (string, error) {
		return "u1", nil
	}
	f.users.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) {
		return &models.User{ID: "u1", Email: "jane@example.com", PasswordHash: nil}, nil
	}
	var called bool
	f.users.UpdatePasswordFunc = func(ctx context.Context, id, passwordHash string, changedAt time.Time) error {
		called = true
		assert.Equal(t, "u1", id)
		return nil
	}

	_, err := f.svc.ResetPassword(context.Background(), "tok", "a-new-password")
	require.NoError(t, err)
	assert.True(t, called)
}

func TestResetPasswordSuccess(t *testing.T) {
	f := newResetFixture()
	f.reset.FindValidFunc = validFor("u1")
	var consumedHash string
	f.reset.ConsumeFunc = func(ctx context.Context, tokenHash string, now time.Time) (string, error) {
		consumedHash = tokenHash
		assert.Equal(t, resetNow, now)
		return "u1", nil
	}
	f.users.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) {
		return &models.User{ID: "u1", Email: "jane@example.com", PasswordHash: mustHash(t, "old-password")}, nil
	}
	var newHash string
	f.users.UpdatePasswordFunc = func(ctx context.Context, id, passwordHash string, changedAt time.Time) error {
		newHash = passwordHash
		assert.Equal(t, resetNow, changedAt)
		return nil
	}
	var cleared bool
	f.reset.DeleteUnusedForUserFunc = func(ctx context.Context, userID string) error {
		cleared = true
		return nil
	}

	email, err := f.svc.ResetPassword(context.Background(), "tok", "a-new-password")
	require.NoError(t, err)
	assert.Equal(t, "jane@example.com", email, "the handler lifts the login lockout on this address")

	sum := sha256.Sum256([]byte("tok"))
	assert.Equal(t, hex.EncodeToString(sum[:]), consumedHash)
	assert.NoError(t, bcrypt.CompareHashAndPassword([]byte(newHash), []byte("a-new-password")))
	assert.True(t, cleared, "other outstanding links are removed")
}

// A token issued before the reset must stop working after it.
func TestResetPasswordInvalidatesEarlierSessions(t *testing.T) {
	f := newResetFixture()
	// Real clock: the JWT's own expiry is checked against it.
	now := time.Now()
	f.svc = service.NewPasswordResetService(f.users, f.reset, f.mail, resetAppURL, func() time.Time { return now })
	authSvc := service.NewAuthService(f.users, f.reset, testSecret, &mockgoogleauth.MockVerifier{})

	// The account as it was when the old token was issued. Issued a minute
	// before the reset, so its iat is earlier than the reset's timestamp.
	user := &models.User{ID: "u1", Email: "jane@example.com", PasswordHash: mustHash(t, "old-password")}
	f.users.FindByIDFunc = func(ctx context.Context, id string) (*models.User, error) {
		u := *user
		return &u, nil
	}
	oldToken := tokenIssuedAt(t, "u1", now.Add(-time.Minute))
	_, err := authSvc.ValidateToken(context.Background(), oldToken)
	require.NoError(t, err, "valid before the reset")

	f.reset.FindValidFunc = validFor("u1")
	f.reset.ConsumeFunc = func(ctx context.Context, tokenHash string, now time.Time) (string, error) {
		return "u1", nil
	}
	f.users.UpdatePasswordFunc = func(ctx context.Context, id, passwordHash string, changedAt time.Time) error {
		user.PasswordHash = &passwordHash
		user.PasswordChangedAt = &changedAt
		return nil
	}
	_, err = f.svc.ResetPassword(context.Background(), "tok", "a-new-password")
	require.NoError(t, err)

	_, err = authSvc.ValidateToken(context.Background(), oldToken)
	assert.ErrorIs(t, err, service.ErrInvalidToken)
}
