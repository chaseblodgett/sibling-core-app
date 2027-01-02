package config

import (
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestLoadTrimsTrailingSlashFromAppURL(t *testing.T) {
	t.Setenv("DATABASE_URL", "postgres://example")
	t.Setenv("APP_URL", "https://caretree.example//")

	cfg, err := Load()
	require.NoError(t, err)
	assert.Equal(t, "https://caretree.example", cfg.AppURL)
}
