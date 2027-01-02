package models

// SignUpRequest is the JSON body for POST /auth/signup.
type SignUpRequest struct {
	Email     string `json:"email"`
	Password  string `json:"password"`
	FirstName string `json:"first_name"`
	LastName  string `json:"last_name"`
}

// LoginRequest is the JSON body for POST /auth/login.
type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

// GoogleSignInRequest is the JSON body for POST /auth/google. IDToken is
// the credential returned by Google Identity Services on the frontend.
type GoogleSignInRequest struct {
	IDToken string `json:"id_token"`
}

// ConvertDemoRequest is the JSON body for POST /auth/demo/convert. It
// supplies the real credentials a demo visitor wants to use going forward;
// the account being converted comes from the authenticated request context,
// not this body.
type ConvertDemoRequest struct {
	Email     string `json:"email"`
	Password  string `json:"password"`
	FirstName string `json:"first_name"`
	LastName  string `json:"last_name"`
}

// SignUpInput carries the fields needed to register a new user.
type SignUpInput struct {
	Email     string
	Password  string
	FirstName string
	LastName  string
}

// LoginInput carries credentials for authenticating an existing user.
type LoginInput struct {
	Email    string
	Password string
}

// AuthResponse is returned after a successful sign up or login.
type AuthResponse struct {
	Token string `json:"token"`
	User  *User  `json:"user"`
}

// UpdateProfileRequest is the JSON body for PATCH /auth/me. AvatarColor is
// one of the six avatar tint names, or null for the app default.
type UpdateProfileRequest struct {
	FirstName   string  `json:"first_name"`
	LastName    string  `json:"last_name"`
	AvatarColor *string `json:"avatar_color"`
}

// ChangePasswordRequest is the JSON body for POST /auth/me/password.
// CurrentPassword is ignored for an account that has no password yet.
type ChangePasswordRequest struct {
	CurrentPassword string `json:"current_password"`
	NewPassword     string `json:"new_password"`
}

// UpdateProfileInput carries the editable profile fields.
type UpdateProfileInput struct {
	FirstName   string
	LastName    string
	AvatarColor *string
}

// ForgotPasswordRequest is the JSON body for POST /auth/password/forgot.
type ForgotPasswordRequest struct {
	Email string `json:"email"`
}

// ResetPasswordRequest is the JSON body for POST /auth/password/reset.
type ResetPasswordRequest struct {
	Token    string `json:"token"`
	Password string `json:"password"`
}

// MessageResponse is a plain {"message": "..."} success body.
type MessageResponse struct {
	Message string `json:"message"`
}

// DeleteAccountRequest is the JSON body for DELETE /auth/me. Email must
// match the account's own address; CurrentPassword is ignored for an account
// that has no password (Google-only).
type DeleteAccountRequest struct {
	Email           string `json:"email"`
	CurrentPassword string `json:"current_password"`
}

// DeleteAccountInput carries the confirmation fields for account deletion.
type DeleteAccountInput struct {
	Email           string
	CurrentPassword string
}
