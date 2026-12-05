#!/usr/bin/env bash
# Launches both FastAPI Backend (port 8000) and Next.js Frontend (port 3000)
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

mkdir -p "$SCRIPT_DIR/tmp"
export TMPDIR="$SCRIPT_DIR/tmp"
export MPLCONFIGDIR="$SCRIPT_DIR/tmp/matplotlib"

echo "=========================================================="
echo "    Starting DermaScan AI (FastAPI + Next.js + Tailwind)  "
echo "=========================================================="

# Start FastAPI Backend
echo "[1/2] Starting FastAPI Backend on http://localhost:8000..."
"$SCRIPT_DIR/.venv/bin/uvicorn" api.main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

cleanup() {
    echo ""
    echo "Stopping DermaScan AI services..."
    kill $BACKEND_PID 2>/dev/null || true
    exit 0
}

trap cleanup INT TERM EXIT

# Start Next.js Frontend
echo "[2/2] Starting Next.js Frontend on http://localhost:3000..."
cd "$SCRIPT_DIR/frontend"
npm run start

