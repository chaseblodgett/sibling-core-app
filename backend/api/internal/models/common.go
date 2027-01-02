package models

// ErrorResponse is the standard JSON shape returned for handler errors.
type ErrorResponse struct {
	Message string `json:"message"`
	// RetryAfterSeconds is set only on 429 responses.
	RetryAfterSeconds int `json:"retry_after_seconds,omitempty"`
}
