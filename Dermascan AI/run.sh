#!/usr/bin/env bash
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

mkdir -p "$SCRIPT_DIR/tmp" "$SCRIPT_DIR/.streamlit"
export TMPDIR="$SCRIPT_DIR/tmp"
export STREAMLIT_CONFIG_DIR="$SCRIPT_DIR/.streamlit"
export STREAMLIT_BROWSER_GATHER_USAGE_STATS="false"
export MPLCONFIGDIR="$SCRIPT_DIR/tmp/matplotlib"

if [ -f ".venv/bin/streamlit" ]; then
    echo "Launching DermaScan AI via .venv..."
    .venv/bin/streamlit run app/app.py "$@"
else
    echo "Launching DermaScan AI via system Streamlit..."
    streamlit run app/app.py "$@"
fi
