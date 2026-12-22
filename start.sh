#!/usr/bin/env bash
# ==========================================================================
# ScamGuard — Reliable One-Command Launcher
# Frees ports 8000 & 5173 (including orphaned uvicorn reload children),
# starts FastAPI + waits until healthy, then starts React on port 5173.
# Usage: ./start.sh
# Press Ctrl + C once to stop both servers cleanly.
# ==========================================================================

set -u

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$PROJECT_DIR/backend"
PYTHON="$BACKEND_DIR/.venv/bin/python"
UVICORN="$BACKEND_DIR/.venv/bin/uvicorn"

if [ ! -x "$UVICORN" ]; then
  echo "ERROR: Python virtual environment not found at $UVICORN"
  echo "Create it first with:"
  echo "  cd backend && uv venv .venv && uv pip install --python .venv/bin/python -r requirements.txt"
  exit 1
fi

port_in_use() {
  local port="$1"
  "$PYTHON" -c "
import socket, sys
s = socket.socket()
s.settimeout(0.3)
sys.exit(0 if s.connect_ex(('127.0.0.1', $port)) == 0 else 1)
" >/dev/null 2>&1
}

free_port() {
  local port="$1"
  if command -v fuser >/dev/null 2>&1; then
    fuser -k "${port}/tcp" >/dev/null 2>&1 || true
  elif command -v lsof >/dev/null 2>&1; then
    lsof -ti ":${port}" 2>/dev/null | xargs -r kill -9 2>/dev/null || true
  fi
}

# Stop any leftover ScamGuard servers AND orphaned child processes on 8000/5173
stop_stale() {
  pkill -f "uvicorn main:app" 2>/dev/null || true
  pkill -f "$PROJECT_DIR/node_modules/.bin/vite" 2>/dev/null || true
  free_port 8000
  free_port 5173
}

STOPPING=0
BACKEND_PID=""
FRONTEND_PID=""

cleanup() {
  if [ "$STOPPING" -eq 1 ]; then
    return
  fi
  STOPPING=1
  trap '' INT TERM EXIT
  echo ""
  echo "Stopping ScamGuard servers..."
  if [ -n "$FRONTEND_PID" ]; then kill -TERM "$FRONTEND_PID" 2>/dev/null || true; fi
  if [ -n "$BACKEND_PID" ]; then kill -TERM "$BACKEND_PID" 2>/dev/null || true; fi
  sleep 0.3
  stop_stale
  wait 2>/dev/null || true
  echo "Stopped cleanly."
  exit 0
}

trap cleanup INT TERM

echo "Checking for leftover ScamGuard processes on ports 8000 and 5173..."
stop_stale

# Wait up to 4 seconds for port 8000 to be fully released
for _ in $(seq 1 8); do
  if ! port_in_use 8000 && ! port_in_use 5173; then
    break
  fi
  free_port 8000
  free_port 5173
  sleep 0.5
done

if port_in_use 8000; then
  echo "ERROR: Port 8000 is still occupied by another process:"
  lsof -i :8000 2>/dev/null || ss -tlnp 2>/dev/null | grep :8000 || true
  exit 1
fi

echo "Starting FastAPI backend on http://127.0.0.1:8000 ..."
(cd "$BACKEND_DIR" && exec "$UVICORN" main:app --host 127.0.0.1 --port 8000 --reload) &
BACKEND_PID=$!

# Wait until FastAPI responds on /api/health (up to 15 seconds)
echo "Waiting for FastAPI to become ready..."
READY=0
for _ in $(seq 1 30); do
  if "$PYTHON" -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/health', timeout=1)" >/dev/null 2>&1; then
    READY=1
    break
  fi
  if ! kill -0 "$BACKEND_PID" 2>/dev/null; then
    echo "ERROR: FastAPI exited unexpectedly during startup."
    exit 1
  fi
  sleep 0.5
done

if [ "$READY" -ne 1 ]; then
  echo "ERROR: FastAPI did not respond on http://127.0.0.1:8000/api/health within 15s."
  cleanup
fi

echo "FastAPI is ONLINE and healthy!"
echo "Starting React frontend on http://localhost:5173 ..."
(cd "$PROJECT_DIR" && exec npm run dev) &
FRONTEND_PID=$!

echo ""
echo "=================================================="
echo "  ScamGuard is running!"
echo "  Open in browser: http://localhost:5173"
echo "  Backend API:     http://127.0.0.1:8000"
echo "  API Docs:        http://127.0.0.1:8000/docs"
echo "  Press Ctrl + C once to stop both servers."
echo "=================================================="
echo ""

wait
