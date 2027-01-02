package service

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"unicode/utf8"

	"sibling-core/api/internal/repository"
)

// requireMemberInFamily checks that memberID names a member of familyID,
// returning ErrInvalidInput (not a repository error) either way so
// callers can surface a clean 400 regardless of why it failed.
func requireMemberInFamily(ctx context.Context, memberRepo repository.MemberRepository, memberID, familyID, label string) error {
	member, err := memberRepo.GetByID(ctx, memberID)
	if err != nil {
		if errors.Is(err, repository.ErrMemberNotFound) {
			return fmt.Errorf("%w: %s is not a member of this family", ErrInvalidInput, label)
		}
		return err
	}
	if member.FamilyID != familyID {
		return fmt.Errorf("%w: %s is not a member of this family", ErrInvalidInput, label)
	}
	return nil
}

// requireParentInFamily checks that parentID names a parent of familyID.
func requireParentInFamily(ctx context.Context, parentRepo repository.ParentRepository, parentID, familyID string) error {
	parent, err := parentRepo.GetByID(ctx, parentID)
	if err != nil {
		if errors.Is(err, repository.ErrParentNotFound) {
			return fmt.Errorf("%w: parent does not belong to this family", ErrInvalidInput)
		}
		return err
	}
	if parent.FamilyID != familyID {
		return fmt.Errorf("%w: parent does not belong to this family", ErrInvalidInput)
	}
	return nil
}

// requireDocumentInFamily checks that documentID names a document of familyID.
func requireDocumentInFamily(ctx context.Context, documentRepo repository.DocumentRepository, documentID, familyID string) error {
	doc, err := documentRepo.GetByID(ctx, documentID)
	if err != nil {
		if errors.Is(err, repository.ErrDocumentNotFound) {
			return fmt.Errorf("%w: document does not belong to this family", ErrInvalidInput)
		}
		return err
	}
	if doc.FamilyID != familyID {
		return fmt.Errorf("%w: document does not belong to this family", ErrInvalidInput)
	}
	return nil
}

// maxPasswordBytes is bcrypt's input limit; longer passwords would be
// silently truncated.
const maxPasswordBytes = 72

// validatePassword enforces the password rule: at least 8 characters, at
// most 72 bytes (bcrypt's limit), and not the account's email address. The
// client applies the identical rule in frontend/src/utils/password.ts; keep
// the two in step.
func validatePassword(password, email string) error {
	if utf8.RuneCountInString(password) < 8 {
		return fmt.Errorf("%w: password must be at least 8 characters", ErrInvalidInput)
	}
	if len(password) > maxPasswordBytes {
		return fmt.Errorf("%w: password must be 72 bytes or fewer", ErrInvalidInput)
	}
	if strings.EqualFold(strings.TrimSpace(password), strings.TrimSpace(email)) {
		return fmt.Errorf("%w: password can't be your email address", ErrInvalidInput)
	}
	return nil
}
