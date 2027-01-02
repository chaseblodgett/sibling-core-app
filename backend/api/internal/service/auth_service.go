package service

import (
	"context"
	"errors"
	"fmt"
	"log"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"

	"sibling-core/api/internal/googleauth"
	"sibling-core/api/internal/models"
	"sibling-core/api/internal/repository"
)

// tokenTTL controls how long an issued JWT stays valid. There is no refresh
// token; the only early revocation is a password change, which ValidateToken
// enforces via password_changed_at. Otherwise this is a straight expiry: picking a short TTL would log users out constantly, so this
// trades a slightly longer exposure window for not needing a refresh flow
// yet. Revisit alongside a refresh-token design if that tradeoff stops
// being acceptable.
const tokenTTL = 7 * 24 * time.Hour

var (
	ErrEmailTaken            = errors.New("email already registered")
	ErrInvalidCredentials    = errors.New("invalid email or password")
	ErrInvalidInput          = errors.New("invalid input")
	ErrInvalidToken          = errors.New("invalid or expired token")
	ErrGoogleEmailUnverified = errors.New("google account email is not verified")
	ErrWrongPassword         = errors.New("current password is incorrect")
	ErrDemoAccount           = errors.New("demo accounts can't change this")
)

// AuthService handles account creation, authentication, and JWT validation.
type AuthService interface {
	SignUp(ctx context.Context, input models.SignUpInput) (*models.AuthResponse, error)
	Login(ctx context.Context, input models.LoginInput) (*models.AuthResponse, error)
	ValidateToken(ctx context.Context, token string) (*models.User, error)
	// SignInWithGoogle verifies a Google ID token and signs the user in,
	// creating an account (or linking an existing password account by
	// verified email) on first sign-in.
	SignInWithGoogle(ctx context.Context, idToken string) (*models.AuthResponse, error)
	// IssueToken mints a JWT and builds an AuthResponse for the given user.
	// It sets user.HasPassword from user.PasswordHash, so a path that has
	// just set or changed the hash in memory can't return a stale value.
	IssueToken(user *models.User) (*models.AuthResponse, error)
	// ChangePassword sets a new password after checking the current one (a
	// Google-only account has none, so it's skipped) and returns a fresh
	// token, since the change invalidates every earlier one. Unused reset
	// links are deleted too: someone changing a password they suspect is
	// compromised shouldn't leave a live link in their inbox.
	ChangePassword(ctx context.Context, userID, currentPassword, newPassword string) (*models.AuthResponse, error)
	// UpdateProfile edits the user's name and avatar color and returns the
	// reloaded user.
	UpdateProfile(ctx context.Context, userID string, input models.UpdateProfileInput) (*models.User, error)
	// VerifyPassword checks password against the user's current one, for
	// confirming destructive actions. An account with no password passes.
	VerifyPassword(ctx context.Context, userID, password string) error
}

type authService struct {
	userRepo       repository.UserRepository
	resetRepo      repository.PasswordResetRepository
	jwtSecret      []byte
	googleVerifier googleauth.Verifier
}

// NewAuthService constructs an AuthService. resetRepo lets a password
// change cancel the account's outstanding reset links.
func NewAuthService(userRepo repository.UserRepository, resetRepo repository.PasswordResetRepository, jwtSecret string, googleVerifier googleauth.Verifier) AuthService {
	return &authService{userRepo: userRepo, resetRepo: resetRepo, jwtSecret: []byte(jwtSecret), googleVerifier: googleVerifier}
}

func (s *authService) SignUp(ctx context.Context, input models.SignUpInput) (*models.AuthResponse, error) {
	if err := validateSignUp(input); err != nil {
		return nil, err
	}

	email := strings.ToLower(strings.TrimSpace(input.Email))

	existing, err := s.userRepo.FindByEmail(ctx, email)
	if err != nil && !errors.Is(err, repository.ErrUserNotFound) {
		return nil, err
	}
	if existing != nil {
		return nil, ErrEmailTaken
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}
	hashStr := string(hash)

	user := &models.User{
		Email:        email,
		PasswordHash: &hashStr,
		FirstName:    strings.TrimSpace(input.FirstName),
		LastName:     strings.TrimSpace(input.LastName),
	}
	if err := s.userRepo.Create(ctx, user); err != nil {
		if errors.Is(err, repository.ErrDuplicateEmail) {
			return nil, ErrEmailTaken
		}
		return nil, err
	}

	return s.IssueToken(user)
}

func (s *authService) Login(ctx context.Context, input models.LoginInput) (*models.AuthResponse, error) {
	email := strings.ToLower(strings.TrimSpace(input.Email))

	user, err := s.userRepo.FindByEmail(ctx, email)
	if err != nil {
		if errors.Is(err, repository.ErrUserNotFound) {
			return nil, ErrInvalidCredentials
		}
		return nil, err
	}

	if user.PasswordHash == nil {
		// Google-only account — no password to compare against. Same
		// error as a wrong password, so we don't leak how the account
		// was created to an unauthenticated caller.
		return nil, ErrInvalidCredentials
	}
	if err := bcrypt.CompareHashAndPassword([]byte(*user.PasswordHash), []byte(input.Password)); err != nil {
		return nil, ErrInvalidCredentials
	}

	return s.IssueToken(user)
}

func (s *authService) SignInWithGoogle(ctx context.Context, idToken string) (*models.AuthResponse, error) {
	claims, err := s.googleVerifier.Verify(ctx, idToken)
	if err != nil {
		return nil, ErrInvalidToken
	}
	if !claims.EmailVerified {
		return nil, ErrGoogleEmailUnverified
	}

	email := strings.ToLower(strings.TrimSpace(claims.Email))

	user, err := s.userRepo.FindByEmail(ctx, email)
	if err != nil && !errors.Is(err, repository.ErrUserNotFound) {
		return nil, err
	}

	if user == nil {
		user = &models.User{
			Email:     email,
			FirstName: claims.GivenName,
			LastName:  claims.FamilyName,
			GoogleSub: &claims.Subject,
		}
		if err := s.userRepo.Create(ctx, user); err != nil {
			return nil, err
		}
	} else if user.GoogleSub == nil || *user.GoogleSub != claims.Subject {
		// First Google sign-in on a pre-existing password account: link it.
		// Safe because Google has already told us this email is verified.
		if err := s.userRepo.LinkGoogleAccount(ctx, user.ID, claims.Subject); err != nil {
			return nil, err
		}
		user.GoogleSub = &claims.Subject
	}

	return s.IssueToken(user)
}

// ValidateToken parses the JWT and loads its user. A token issued before the
// user's last password change is rejected. JWT iat has whole-second
// precision, so password_changed_at is truncated to the second before the
// comparison; otherwise a token issued in the same second as the change (such
// as the one ChangePassword returns) would look older than it.
func (s *authService) ValidateToken(ctx context.Context, tokenString string) (*models.User, error) {
	claims := &jwt.RegisteredClaims{}
	token, err := jwt.ParseWithClaims(tokenString, claims, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", t.Header["alg"])
		}
		return s.jwtSecret, nil
	})
	if err != nil || !token.Valid {
		return nil, ErrInvalidToken
	}

	user, err := s.userRepo.FindByID(ctx, claims.Subject)
	if err != nil {
		return nil, ErrInvalidToken
	}
	if user.PasswordChangedAt != nil && claims.IssuedAt != nil &&
		claims.IssuedAt.Time.Before(user.PasswordChangedAt.Truncate(time.Second)) {
		return nil, ErrInvalidToken
	}
	return user, nil
}

func (s *authService) ChangePassword(ctx context.Context, userID, currentPassword, newPassword string) (*models.AuthResponse, error) {
	user, err := s.userRepo.FindByID(ctx, userID)
	if err != nil {
		return nil, err
	}
	if user.IsDemo {
		return nil, ErrDemoAccount
	}
	if user.PasswordHash != nil {
		if err := bcrypt.CompareHashAndPassword([]byte(*user.PasswordHash), []byte(currentPassword)); err != nil {
			return nil, ErrWrongPassword
		}
	}
	if err := validatePassword(newPassword, user.Email); err != nil {
		return nil, err
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(newPassword), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}
	hashStr := string(hash)
	now := time.Now()
	if err := s.userRepo.UpdatePassword(ctx, user.ID, hashStr, now); err != nil {
		return nil, err
	}
	// The new password is already saved, so a failure here mustn't report
	// the change as failed (the client would keep its old, now-refused
	// token). It's logged instead: a leftover link stays usable until it
	// expires, an hour at most.
	if err := s.resetRepo.DeleteUnusedForUser(ctx, user.ID); err != nil {
		log.Printf("change password: clearing reset links for user %s failed: %v", user.ID, err)
	}
	user.PasswordHash = &hashStr
	user.PasswordChangedAt = &now

	return s.IssueToken(user)
}

// validAvatarColors are the avatar tints the users.avatar_color CHECK
// constraint allows. Validated here so a bad value is a 400, not a 500.
var validAvatarColors = map[string]bool{
	"sage": true, "clay": true, "dusty_blue": true, "gold": true, "plum": true, "bark": true,
}

func (s *authService) UpdateProfile(ctx context.Context, userID string, input models.UpdateProfileInput) (*models.User, error) {
	first := strings.TrimSpace(input.FirstName)
	last := strings.TrimSpace(input.LastName)
	if first == "" {
		return nil, fmt.Errorf("%w: first name is required", ErrInvalidInput)
	}
	if last == "" {
		return nil, fmt.Errorf("%w: last name is required", ErrInvalidInput)
	}
	if input.AvatarColor != nil && !validAvatarColors[*input.AvatarColor] {
		return nil, fmt.Errorf("%w: unknown avatar color", ErrInvalidInput)
	}

	if err := s.userRepo.UpdateProfile(ctx, userID, first, last, input.AvatarColor); err != nil {
		return nil, err
	}
	return s.userRepo.FindByID(ctx, userID)
}

func (s *authService) VerifyPassword(ctx context.Context, userID, password string) error {
	user, err := s.userRepo.FindByID(ctx, userID)
	if err != nil {
		return err
	}
	if user.PasswordHash == nil {
		return nil
	}
	if err := bcrypt.CompareHashAndPassword([]byte(*user.PasswordHash), []byte(password)); err != nil {
		return ErrWrongPassword
	}
	return nil
}

func (s *authService) IssueToken(user *models.User) (*models.AuthResponse, error) {
	// Every token-issuing path comes through here, so deriving it here
	// keeps the response in step with the hash (ConvertDemo once forgot).
	user.HasPassword = user.PasswordHash != nil
	claims := jwt.RegisteredClaims{
		Subject:   user.ID,
		IssuedAt:  jwt.NewNumericDate(time.Now()),
		ExpiresAt: jwt.NewNumericDate(time.Now().Add(tokenTTL)),
	}
	token, err := jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString(s.jwtSecret)
	if err != nil {
		return nil, err
	}
	return &models.AuthResponse{Token: token, User: user}, nil
}

func validateSignUp(input models.SignUpInput) error {
	if !strings.Contains(input.Email, "@") {
		return fmt.Errorf("%w: invalid email", ErrInvalidInput)
	}
	if err := validatePassword(input.Password, input.Email); err != nil {
		return err
	}
	if strings.TrimSpace(input.FirstName) == "" {
		return fmt.Errorf("%w: first name is required", ErrInvalidInput)
	}
	if strings.TrimSpace(input.LastName) == "" {
		return fmt.Errorf("%w: last name is required", ErrInvalidInput)
	}
	return nil
}
