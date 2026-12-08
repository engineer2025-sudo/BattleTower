#!/bin/bash
# Double-click this file on macOS (Finder -> Right-click -> Open on first run)
# to install dependencies if needed and launch Battle Tower: City of Gold.

set -e
cd "$(dirname "$0")"

# Include common Homebrew paths on Apple Silicon (/opt/homebrew) and Intel (/usr/local)
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

echo "============================================================"
echo "  BATTLE T.O.W.E.R.: CITY OF GOLD — macOS Launcher"
echo "============================================================"

if ! command -v node >/dev/null 2>&1; then
  echo ""
  echo "[!] Node.js is not installed yet."
  echo "    Install Node.js LTS via Homebrew:  brew install node"
  echo "    Or download the macOS installer:   https://nodejs.org"
  echo ""
  read -r -p "Press Enter to exit..."
  exit 1
fi

echo "[✓] Node.js $(node -v) detected."

if [ ! -d "node_modules" ]; then
  echo "[*] First-time setup: installing packages (npm install)..."
  npm install
fi

PORT=5173
URL="http://localhost:${PORT}"

# Open default Mac browser shortly after Vite binds the port
(
  for _ in $(seq 1 30); do
    if curl -sf "${URL}" >/dev/null 2>&1; then
      open "${URL}"
      exit 0
    fi
    sleep 0.5
  done
  open "${URL}"
) &

echo "[*] Starting live WebGL2 server at ${URL}"
echo "    Press Control+C in this window to stop the game."
echo ""
npm run dev
