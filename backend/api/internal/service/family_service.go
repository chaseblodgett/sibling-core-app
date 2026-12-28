package service

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"log"
	"strings"

	"sibling-core/api/internal/mailer"
	"sibling-core/api/internal/models"
	"sibling-core/api/internal/repository"
)

// inviteCodeAlphabet excludes visually ambiguous characters (0/O, 1/I) since
// invite codes are meant to be read and typed by hand.
const inviteCodeAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
const inviteCodeLength = 8

// maxInviteCodeAttempts bounds retries if a generated code collides with an
// existing one; at 8 random characters from a 33-char alphabet collisions
// are vanishingly rare, so this only guards against pathological bad luck.
const maxInviteCodeAttempts = 5

var (
	ErrNotAuthorized     = errors.New("not authorized to perform this action")
	ErrNotMember         = errors.New("not a member of this family")
	ErrInvalidInviteCode = errors.New("invalid invite code")
)

// FamilyService contains business logic for family groups, membership, and invites.
type FamilyService interface {
	CreateFamily(ctx context.Context, input models.CreateFamilyInput) (*models.Family, error)
	GetFamily(ctx context.Context, id string) (*models.Family, error)
	JoinFamily(ctx context.Context, inviteCode, userID string) (*models.Family, error)
	InviteMember(ctx context.Context, input models.InviteMemberInput) (*models.FamilyInvite, error)
	ListMembers(ctx context.Context, familyID string) ([]*models.Member, error)
	RemoveMember(ctx context.Context, familyID, memberID string) error
	// UpdateMemberRole changes a member's role within familyID. Rejects
	// demoting the family's only remaining owner — a family must always
	// have at least one.
	UpdateMemberRole(ctx context.Context, familyID, memberID, role string) (*models.Member, error)
	// RenameFamily changes a family's display name. Callers must check
	// the requester is an owner before calling — this is a settings-level
	// change, not a per-item edit any member can make.
	RenameFamily(ctx context.Context, familyID, name string) (*models.Family, error)

	// ListFamiliesForUser returns every family a user belongs to, letting a
	// logged-in user discover "my family" without already knowing its id.
	ListFamiliesForUser(ctx context.Context, userID string) ([]*models.Family, error)
	// RequireMembership returns the requester's membership row for a family,
	// or ErrNotMember if they don't belong to it. Handlers use this to
	// authorize per-family actions (viewing, inviting, removing members).
	RequireMembership(ctx context.Context, userID, familyID string) (*models.Member, error)
}

type familyService struct {
	familyRepo   repository.FamilyRepository
	memberRepo   repository.MemberRepository
	userRepo     repository.UserRepository
	mailer       mailer.Mailer
	activityRepo repository.ActivityRepository
}

// NewFamilyService constructs a FamilyService.
func NewFamilyService(familyRepo repository.FamilyRepository, memberRepo repository.MemberRepository, userRepo repository.UserRepository, mailService mailer.Mailer, activityRepo repository.ActivityRepository) FamilyService {
	return &familyService{familyRepo: familyRepo, memberRepo: memberRepo, userRepo: userRepo, mailer: mailService, activityRepo: activityRepo}
}

func (s *familyService) CreateFamily(ctx context.Context, input models.CreateFamilyInput) (*models.Family, error) {
	name := strings.TrimSpace(input.Name)
	if name == "" {
		return nil, fmt.Errorf("%w: name is required", ErrInvalidInput)
	}

	creator, err := s.userRepo.FindByID(ctx, input.CreatedBy)
	if err != nil {
		return nil, err
	}

	var family *models.Family
	for attempt := 0; attempt < maxInviteCodeAttempts; attempt++ {
		code, err := GenerateInviteCode()
		if err != nil {
			return nil, err
		}

		family = &models.Family{Name: name, InviteCode: code, CreatedBy: input.CreatedBy}
		err = s.familyRepo.Create(ctx, family)
		if err == nil {
			break
		}
		if errors.Is(err, repository.ErrDuplicateInviteCode) && attempt < maxInviteCodeAttempts-1 {
			continue
		}
		return nil, err
	}

	owner := &models.Member{
		FamilyID: family.ID,
		UserID:   creator.ID,
		Email:    creator.Email,
		FullName: creator.FullName(),
		Role:     "owner",
	}
	if err := s.memberRepo.Create(ctx, owner); err != nil {
		return nil, err
	}

	return family, nil
}

func (s *familyService) GetFamily(ctx context.Context, id string) (*models.Family, error) {
	return s.familyRepo.GetByID(ctx, id)
}

func (s *familyService) JoinFamily(ctx context.Context, inviteCode, userID string) (*models.Family, error) {
	code := strings.ToUpper(strings.TrimSpace(inviteCode))
	family, err := s.familyRepo.GetByInviteCode(ctx, code)
	if err != nil {
		if errors.Is(err, repository.ErrFamilyNotFound) {
			return nil, ErrInvalidInviteCode
		}
		return nil, err
	}

	existing, err := s.memberRepo.GetByUserAndFamily(ctx, userID, family.ID)
	if err != nil && !errors.Is(err, repository.ErrMemberNotFound) {
		return nil, err
	}
	if existing != nil {
		return family, nil
	}

	user, err := s.userRepo.FindByID(ctx, userID)
	if err != nil {
		return nil, err
	}

	member := &models.Member{
		FamilyID: family.ID,
		UserID:   user.ID,
		Email:    user.Email,
		FullName: user.FullName(),
		Role:     "member",
	}
	if err := s.memberRepo.Create(ctx, member); err != nil {
		return nil, err
	}

	s.acceptMatchingInvite(ctx, family.ID, user.Email)

	actorName := member.FullName
	if actorName == "" {
		actorName = member.Email
	}
	logActivity(ctx, s.activityRepo, family.ID, &member.ID, actorName, "member.joined", "member", &member.ID, "")

	return family, nil
}

// acceptMatchingInvite marks the newest pending invite for this email as
// accepted, if one exists. Best-effort bookkeeping so the invite list
// reflects reality — joining succeeds regardless of its outcome.
func (s *familyService) acceptMatchingInvite(ctx context.Context, familyID, email string) {
	invites, err := s.familyRepo.ListInvitesByFamily(ctx, familyID)
	if err != nil {
		return
	}
	for _, invite := range invites {
		if invite.Status == "pending" && strings.EqualFold(invite.Email, email) {
			_ = s.familyRepo.UpdateInviteStatus(ctx, invite.ID, "accepted")
			return
		}
	}
}

func (s *familyService) InviteMember(ctx context.Context, input models.InviteMemberInput) (*models.FamilyInvite, error) {
	email := strings.ToLower(strings.TrimSpace(input.Email))
	if !strings.Contains(email, "@") {
		return nil, fmt.Errorf("%w: invalid email", ErrInvalidInput)
	}

	invite := &models.FamilyInvite{
		FamilyID:  input.FamilyID,
		Email:     email,
		InvitedBy: input.InvitedBy,
		Status:    "pending",
	}
	if err := s.familyRepo.CreateInvite(ctx, invite); err != nil {
		return nil, err
	}

	s.sendInviteEmail(ctx, invite)

	return invite, nil
}

// sendInviteEmail looks up the context needed to render the invite email
// and sends it. The invite is already persisted at this point, so a
// failure here (bad Resend key, network blip, etc.) is logged rather than
// returned — the owner can still hand the invite code to the sibling
// directly, and the invite isn't lost.
func (s *familyService) sendInviteEmail(ctx context.Context, invite *models.FamilyInvite) {
	family, err := s.familyRepo.GetByID(ctx, invite.FamilyID)
	if err != nil {
		log.Printf("family invite email: couldn't load family %s: %v", invite.FamilyID, err)
		return
	}
	inviter, err := s.userRepo.FindByID(ctx, invite.InvitedBy)
	if err != nil {
		log.Printf("family invite email: couldn't load inviter %s: %v", invite.InvitedBy, err)
		return
	}

	err = s.mailer.SendFamilyInvite(ctx, mailer.FamilyInviteEmail{
		To:          invite.Email,
		FamilyName:  family.Name,
		InviterName: inviter.FullName(),
		InviteCode:  family.InviteCode,
	})
	if err != nil {
		log.Printf("family invite email: send to %s failed: %v", invite.Email, err)
	}
}

func (s *familyService) ListMembers(ctx context.Context, familyID string) ([]*models.Member, error) {
	return s.memberRepo.ListByFamily(ctx, familyID)
}

func (s *familyService) RemoveMember(ctx context.Context, familyID, memberID string) error {
	member, err := s.memberRepo.GetByID(ctx, memberID)
	if err != nil {
		return err
	}
	if member.FamilyID != familyID {
		return repository.ErrMemberNotFound
	}
	return s.memberRepo.Delete(ctx, memberID)
}

var validMemberRoles = map[string]bool{"owner": true, "member": true, "viewer": true}

func (s *familyService) RenameFamily(ctx context.Context, familyID, name string) (*models.Family, error) {
	trimmed := strings.TrimSpace(name)
	if trimmed == "" {
		return nil, fmt.Errorf("%w: name is required", ErrInvalidInput)
	}

	family, err := s.familyRepo.GetByID(ctx, familyID)
	if err != nil {
		return nil, err
	}
	family.Name = trimmed
	if err := s.familyRepo.Update(ctx, family); err != nil {
		return nil, err
	}
	return family, nil
}

func (s *familyService) UpdateMemberRole(ctx context.Context, familyID, memberID, role string) (*models.Member, error) {
	if !validMemberRoles[role] {
		return nil, fmt.Errorf("%w: role must be owner, member, or viewer", ErrInvalidInput)
	}

	member, err := s.memberRepo.GetByID(ctx, memberID)
	if err != nil {
		return nil, err
	}
	if member.FamilyID != familyID {
		return nil, repository.ErrMemberNotFound
	}

	if member.Role == "owner" && role != "owner" {
		members, err := s.memberRepo.ListByFamily(ctx, familyID)
		if err != nil {
			return nil, err
		}
		otherOwner := false
		for _, m := range members {
			if m.ID != memberID && m.Role == "owner" {
				otherOwner = true
				break
			}
		}
		if !otherOwner {
			return nil, fmt.Errorf("%w: a family must have at least one owner", ErrInvalidInput)
		}
	}

	if err := s.memberRepo.SetRole(ctx, memberID, role); err != nil {
		return nil, err
	}
	member.Role = role
	return member, nil
}

func (s *familyService) ListFamiliesForUser(ctx context.Context, userID string) ([]*models.Family, error) {
	memberships, err := s.memberRepo.ListByUser(ctx, userID)
	if err != nil {
		return nil, err
	}

	families := make([]*models.Family, 0, len(memberships))
	for _, m := range memberships {
		family, err := s.familyRepo.GetByID(ctx, m.FamilyID)
		if err != nil {
			return nil, err
		}
		families = append(families, family)
	}
	return families, nil
}

func (s *familyService) RequireMembership(ctx context.Context, userID, familyID string) (*models.Member, error) {
	member, err := s.memberRepo.GetByUserAndFamily(ctx, userID, familyID)
	if err != nil {
		if errors.Is(err, repository.ErrMemberNotFound) {
			return nil, ErrNotMember
		}
		return nil, err
	}
	return member, nil
}

// GenerateInviteCode returns a random 8-character invite code drawn from
// inviteCodeAlphabet. It is exported so demoseed.Apply can generate real,
// collision-checked invite codes for the demo family without duplicating
// this logic or going through FamilyService.CreateFamily (which pulls in
// side effects seeding doesn't want).
func GenerateInviteCode() (string, error) {
	buf := make([]byte, inviteCodeLength)
	if _, err := rand.Read(buf); err != nil {
		return "", err
	}
	code := make([]byte, inviteCodeLength)
	for i, b := range buf {
		code[i] = inviteCodeAlphabet[int(b)%len(inviteCodeAlphabet)]
	}
	return string(code), nil
}
