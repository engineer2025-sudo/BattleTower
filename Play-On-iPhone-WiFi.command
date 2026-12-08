#!/bin/bash
# ==============================================================================
# Play Battle Tower on your iPhone over Home Wi-Fi (Instant — NO Xcode needed!)
# 1. Make sure your Mac & iPhone are on the same Wi-Fi network.
# 2. Double-click this file (or run ./Play-On-iPhone-WiFi.command).
# 3. On your iPhone in Safari, open the http://192.168.x.x:5179 link shown.
# 4. Tap Share -> "Add to Home Screen" for a full-screen 60 FPS iPhone app icon!
# ==============================================================================

set -e
export PATH="/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
REPO_DIR="$(cd "$(dirname "$0")" && pwd)"
PORT=5179

WEB_DIR=""
if [ -d "/Applications/Battle Tower.app/Contents/Resources/web" ]; then
  WEB_DIR="/Applications/Battle Tower.app/Contents/Resources/web"
elif [ -d "$REPO_DIR/dist" ] && [ -f "$REPO_DIR/dist/index.html" ]; then
  WEB_DIR="$REPO_DIR/dist"
elif command -v npm >/dev/null 2>&1; then
  cd "$REPO_DIR"
  [ ! -d node_modules ] && npm install --no-audit --no-fund
  npm run build
  WEB_DIR="$REPO_DIR/dist"
else
  echo "No built dist/ found. Install Node.js from https://nodejs.org and run ./Install-BattleTower-App-Mac.command first."
  exit 1
fi

LAN_IP="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || echo 'YOUR-MAC-IP')"
echo ""
echo "=========================================================="
echo "  Battle Tower iPhone Wi-Fi Server (60 FPS + Touch UI)"
echo "=========================================================="
echo ""
echo "  On your iPhone Safari, open:"
echo "    http://${LAN_IP}:${PORT}"
echo ""
echo "  Tip: Tap the Share button -> 'Add to Home Screen' to"
echo "       launch Battle Tower like a native iPhone app!"
echo ""
echo "  (Press Ctrl+C here to stop the server.)"
echo ""

python3 - "$WEB_DIR" "$PORT" << 'PYEOF'
import http.server, mimetypes, os, socketserver, sys
mimetypes.add_type('audio/ogg', '.ogg')
mimetypes.add_type('audio/wav', '.wav')
mimetypes.add_type('application/javascript', '.js')
mimetypes.add_type('application/manifest+json', '.webmanifest')
mimetypes.add_type('font/woff2', '.woff2')
os.chdir(sys.argv[1])
class ReuseServer(socketserver.TCPServer):
    allow_reuse_address = True
with ReuseServer(('0.0.0.0', int(sys.argv[2])), http.server.SimpleHTTPRequestHandler) as httpd:
    httpd.serve_forever()
PYEOF
