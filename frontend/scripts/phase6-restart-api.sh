#!/usr/bin/env bash
# Restarts the Caretree API on :8080 so screenshot-phase6.mjs starts each run
# with empty in-memory rate limiters. Usage: phase6-restart-api.sh <api-log>
# Kills only the process LISTENING on :8080 (not clients of it), rebuilds from
# backend/api, starts it with RESEND_API_KEY blanked so the dev mailer logs
# reset links to <api-log>, and waits for /health.
set -euo pipefail
LOG="${1:?usage: phase6-restart-api.sh <api-log>}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
BIN="${TMPDIR:-/tmp}/caretree-phase6-api"

pids=$(lsof -ti tcp:8080 -sTCP:LISTEN || true)
if [ -n "$pids" ]; then kill $pids; sleep 1; fi
cd "$ROOT/backend/api"
go build -o "$BIN" ./cmd/server
RESEND_API_KEY= nohup "$BIN" > "$LOG" 2>&1 < /dev/null &
for _ in $(seq 1 30); do
  if curl -sf localhost:8080/health > /dev/null; then echo "api up"; exit 0; fi
  sleep 0.5
done
echo "api failed to start; see $LOG" >&2
exit 1
