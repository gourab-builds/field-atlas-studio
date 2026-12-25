#!/bin/zsh
set -e
cd "${0:A:h}"
PORT=${APP_PORT:-7200}
if [ ! -f dist/index.html ]; then
  echo "Production build missing; run ./scripts/build-local.sh first."
  exit 1
fi
if lsof -nP -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; then
  # Only reuse a listener that is actually serving Field Atlas Studio.
  if curl -fsS --max-time 3 "http://127.0.0.1:$PORT/" | grep -q 'Field Atlas Studio'; then
    open "http://127.0.0.1:$PORT/"
    echo "Field Atlas Studio is already running."
    exit 0
  fi
  echo "Port $PORT is occupied. Start with APP_PORT=7201."
  exit 1
fi
echo "Starting Field Atlas Studio at http://127.0.0.1:$PORT/"
python3 scripts/serve-local.py "$PORT" &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null || true' EXIT INT TERM
for attempt in {1..20}; do
  if curl -fsS --max-time 1 "http://127.0.0.1:$PORT/" >/dev/null 2>&1; then break; fi
  sleep 0.1
done
open "http://127.0.0.1:$PORT/"
echo "Keep this Terminal window open while using the studio. Ctrl+C stops this local server."
wait "$SERVER_PID"
