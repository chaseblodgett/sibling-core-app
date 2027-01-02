package service

import (
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestNewResetToken(t *testing.T) {
	raw, hash, err := newResetToken()
	require.NoError(t, err)

	decoded, err := base64.RawURLEncoding.DecodeString(raw)
	require.NoError(t, err)
	assert.Len(t, decoded, 32)
	assert.Equal(t, hashResetToken(raw), hash)
	assert.NotEqual(t, raw, hash)

	other, _, err := newResetToken()
	require.NoError(t, err)
	assert.NotEqual(t, raw, other)
}

func TestHashResetTokenIsHexSHA256(t *testing.T) {
	sum := sha256.Sum256([]byte("abc"))
	assert.Equal(t, hex.EncodeToString(sum[:]), hashResetToken("abc"))
	assert.Len(t, hashResetToken("abc"), 64)
}
