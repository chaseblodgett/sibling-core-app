// Package config loads application configuration from environment variables.
package config

import (
	"fmt"
	"os"
	"strings"
)

// Config holds all runtime configuration for the API server.
type Config struct {
	Port               string
	Env                string
	DatabaseURL        string // Postgres connection string (Supabase)
	SupabaseURL        string
	SupabaseAnonKey    string
	SupabaseServiceKey string
	JWTSecret          string
	ResendAPIKey       string // optional — invite emails are skipped (logged) when unset
	ResendFromEmail    string
	AppURL             string // frontend origin; used in reset and email links; no trailing slash
	GoogleClientID     string // not secret — also embedded in frontend code
}

// Load reads configuration from environment variables, applying sane
// defaults for local development. Call this once at startup.
func Load() (*Config, error) {
	cfg := &Config{
		Port:               getEnv("PORT", "8080"),
		Env:                getEnv("APP_ENV", "development"),
		DatabaseURL:        os.Getenv("DATABASE_URL"),
		SupabaseURL:        os.Getenv("SUPABASE_URL"),
		SupabaseAnonKey:    os.Getenv("SUPABASE_ANON_KEY"),
		SupabaseServiceKey: os.Getenv("SUPABASE_SERVICE_ROLE_KEY"),
		JWTSecret:          os.Getenv("JWT_SECRET"),
		ResendAPIKey:       os.Getenv("RESEND_API_KEY"),
		ResendFromEmail:    getEnv("RESEND_FROM_EMAIL", "Caretree <onboarding@resend.dev>"),
		AppURL:             strings.TrimRight(getEnv("APP_URL", "http://localhost:5173"), "/"),
		GoogleClientID:     os.Getenv("GOOGLE_CLIENT_ID"),
	}

	if cfg.DatabaseURL == "" {
		return nil, fmt.Errorf("DATABASE_URL is required")
	}

	return cfg, nil
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
