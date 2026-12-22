#!/usr/bin/env bash
# ==========================================================================
# ScamGuard — Start Both FastAPI Backend & React Frontend Together
# Usage: ./start.sh
# Press Ctrl + C to stop both servers cleanly.
# ==========================================================================

set -e

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$PROJECT_DIR/backend"
UVICORN="$BACKEND_DIR/.venv/bin/uvicorn"

if [ ! -x "$UVICORN" ]; then
  echo "ERROR: Python virtual environment not found at $UVICORN"
  echo "Create it first with:"
  echo "  cd backend && uv venv .venv && uv pip install --python .venv/bin/python -r requirements.txt"
  exit 1
fi

cleanup() {
  echo ""
  echo "Stopping ScamGuard servers..."
  if [ -n "${BACKEND_PID:-}" ]; then kill "$BACKEND_PID" 2>/dev/null || true; fi
  if [ -n "${FRONTEND_PID:-}" ]; then kill "$FRONTEND_PID" 2>/dev/null || true; fi
  wait 2>/dev/null || true
  echo "Stopped."
}

trap cleanup INT TERM EXIT

echo "Starting FastAPI backend on http://localhost:8000 ..."
(cd "$BACKEND_DIR" && exec "$UVICORN" main:app --host 127.0.0.1 --port 8000 --reload) &
BACKEND_PID=$!

# Brief wait so FastAPI is ready before React fetches /api/health
sleep 2

echo "Starting React frontend on http://localhost:5173 ..."
(cd "$PROJECT_DIR" && exec npm run dev) &
FRONTEND_PID=$!

echo ""
echo "ScamGuard is running!"
echo "  Frontend: http://localhost:5173"
echo "  Backend:  http://localhost:8000"
echo "  API Docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl + C to stop both servers."

wait

