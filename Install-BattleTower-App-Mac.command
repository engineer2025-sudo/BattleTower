#!/bin/bash
# ==============================================================================
# Battle Tower: City of Gold — Native macOS App Installer
# Double-click this file ONCE on your Mac to install:
#   /Applications/Battle Tower.app
# Launch it from Applications, Launchpad, Spotlight (Cmd+Space), or your Dock
# just like Spotify or Arduino IDE — with a custom golden app icon and zero
# browser tabs / address bar!
# ==============================================================================

set -e
export PATH="/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
REPO_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_NAME="Battle Tower.app"
APP_PATH="/Applications/$APP_NAME"
ICON_SRC="$REPO_DIR/public/assets/app-icon.png"

echo ""
echo "=========================================================="
echo "   Installing Battle Tower.app into /Applications..."
echo "=========================================================="
echo ""

# Decide whether we can copy a prebuilt static bundle (zero Node.js required!)
WEB_SRC=""
if [ -d "$REPO_DIR/dist" ] && [ -f "$REPO_DIR/dist/index.html" ]; then
  WEB_SRC="$REPO_DIR/dist"
  echo "[1/4] Found prebuilt dist/ bundle (offline ready — no Node.js needed!)."
elif command -v npm >/dev/null 2>&1; then
  echo "[1/4] Building production bundle with npm run build..."
  cd "$REPO_DIR"
  if [ ! -d node_modules ]; then
    npm install --no-audit --no-fund
  fi
  npm run build
  WEB_SRC="$REPO_DIR/dist"
else
  echo "[!] Could not find a built dist/ folder or Node.js."
  echo "    Option A: Install Node.js v22 LTS (.pkg for Intel/Apple Silicon) from https://nodejs.org"
  echo "              then double-click this installer again."
  echo "    Option B: Run 'npm install && npm run build' inside $REPO_DIR first."
  read -p "Press Return to close..."
  exit 1
fi

# Fall back to ~/Applications if /Applications isn't writable without sudo
if [ ! -w "/Applications" ]; then
  mkdir -p "$HOME/Applications"
  APP_PATH="$HOME/Applications/$APP_NAME"
  echo "    (Installing to $APP_PATH since /Applications requires admin permissions.)"
fi

echo "[2/4] Creating $APP_PATH bundle structure..."
rm -rf "$APP_PATH"
mkdir -p "$APP_PATH/Contents/MacOS"
mkdir -p "$APP_PATH/Contents/Resources/web"

# Copy the built web game directly INSIDE Battle Tower.app so it works completely standalone!
cp -R "$WEB_SRC/"* "$APP_PATH/Contents/Resources/web/"

# Generate real multi-resolution macOS AppIcon.icns via Apple built-in sips + iconutil
echo "[3/4] Generating native macOS golden app icon (.icns)..."
if [ -f "$ICON_SRC" ] && command -v sips >/dev/null 2>&1 && command -v iconutil >/dev/null 2>&1; then
  TMP_ICONSET="$(mktemp -d)/AppIcon.iconset"
  mkdir -p "$TMP_ICONSET"
  sips -z 16 16     "$ICON_SRC" --out "$TMP_ICONSET/icon_16x16.png" >/dev/null 2>&1
  sips -z 32 32     "$ICON_SRC" --out "$TMP_ICONSET/icon_16x16@2x.png" >/dev/null 2>&1
  sips -z 32 32     "$ICON_SRC" --out "$TMP_ICONSET/icon_32x32.png" >/dev/null 2>&1
  sips -z 64 64     "$ICON_SRC" --out "$TMP_ICONSET/icon_32x32@2x.png" >/dev/null 2>&1
  sips -z 128 128   "$ICON_SRC" --out "$TMP_ICONSET/icon_128x128.png" >/dev/null 2>&1
  sips -z 256 256   "$ICON_SRC" --out "$TMP_ICONSET/icon_128x128@2x.png" >/dev/null 2>&1
  sips -z 256 256   "$ICON_SRC" --out "$TMP_ICONSET/icon_256x256.png" >/dev/null 2>&1
  sips -z 512 512   "$ICON_SRC" --out "$TMP_ICONSET/icon_256x256@2x.png" >/dev/null 2>&1
  sips -z 512 512   "$ICON_SRC" --out "$TMP_ICONSET/icon_512x512.png" >/dev/null 2>&1
  sips -z 1024 1024 "$ICON_SRC" --out "$TMP_ICONSET/icon_512x512@2x.png" >/dev/null 2>&1
  iconutil -c icns "$TMP_ICONSET" -o "$APP_PATH/Contents/Resources/AppIcon.icns" >/dev/null 2>&1 || true
  rm -rf "$(dirname "$TMP_ICONSET")"
fi

# Write proper macOS Info.plist
cat > "$APP_PATH/Contents/Info.plist" << 'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key>
  <string>Battle Tower</string>
  <key>CFBundleDisplayName</key>
  <string>Battle Tower</string>
  <key>CFBundleIdentifier</key>
  <string>com.battletower.cityofgold</string>
  <key>CFBundleVersion</key>
  <string>5.0.0</string>
  <key>CFBundleShortVersionString</key>
  <string>5.0</string>
  <key>CFBundleExecutable</key>
  <string>BattleTower</string>
  <key>CFBundleIconFile</key>
  <string>AppIcon</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>NSHighResolutionCapable</key>
  <true/>
  <key>LSMinimumSystemVersion</key>
  <string>11.0</string>
</dict>
</plist>
PLIST

# Write standalone app executable (serves bundled web files over loopback + opens frameless app window)
cat > "$APP_PATH/Contents/MacOS/BattleTower" << 'LAUNCHER'
#!/bin/bash
export PATH="/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
RESOURCES_DIR="$(cd "$(dirname "$0")/../Resources" && pwd)"
WEB_DIR="$RESOURCES_DIR/web"
PROFILE_DIR="$HOME/Library/Application Support/BattleTowerApp"
mkdir -p "$PROFILE_DIR"

# Find Python 3 (built into macOS / Xcode CLT / Homebrew / Conda)
PY_BIN=""
for CAND in /usr/bin/python3 /usr/local/bin/python3 /opt/homebrew/bin/python3 "$(command -v python3 2>/dev/null || true)"; do
  if [ -n "$CAND" ] && [ -x "$CAND" ]; then
    PY_BIN="$CAND"
    break
  fi
done
if [ -z "$PY_BIN" ]; then
  osascript -e 'display alert "Python 3 Not Found" message "Battle Tower uses macOS Python 3 to run its local game server. Run xcode-select --install in Terminal or install Python 3 from python.org."' >/dev/null 2>&1 || true
  exit 1
fi
PORT="$("$PY_BIN" -c "import socket; s=socket.socket(); s.bind(('127.0.0.1',0)); print(s.getsockname()[1]); s.close()" 2>/dev/null || echo 5179)"

URL="http://127.0.0.1:${PORT}/"
SERVER_PID=""

cleanup() {
  if [ -n "$SERVER_PID" ]; then
    kill "$SERVER_PID" >/dev/null 2>&1 || true
  fi
}
trap cleanup EXIT

# Launch lightweight local static server (with proper .ogg / .wav / .js / .woff2 MIME types)
"$PY_BIN" - "$WEB_DIR" "$PORT" >/dev/null 2>&1 << 'PYEOF' &
import http.server, mimetypes, os, socketserver, sys
mimetypes.add_type('audio/ogg', '.ogg')
mimetypes.add_type('audio/wav', '.wav')
mimetypes.add_type('application/javascript', '.js')
mimetypes.add_type('application/manifest+json', '.webmanifest')
mimetypes.add_type('font/woff2', '.woff2')
os.chdir(sys.argv[1])
class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args): pass
class ReuseServer(socketserver.TCPServer):
    allow_reuse_address = True
with ReuseServer(('127.0.0.1', int(sys.argv[2])), QuietHandler) as httpd:
    httpd.serve_forever()
PYEOF
SERVER_PID=$!

# Wait briefly for the loopback server to accept connections
for _ in 1 2 3 4 5 6 7 8 9 10; do
  if curl -s -o /dev/null "$URL" 2>/dev/null; then break; fi
  sleep 0.15
done

# Open in a true standalone chromeless desktop window (NO tabs/URL bar — just like Spotify/Arduino!)
CHROMIUM_BINS=(
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"
  "/Applications/Chromium.app/Contents/MacOS/Chromium"
  "/Applications/Vivaldi.app/Contents/MacOS/Vivaldi"
)

LAUNCHED=0
for BIN in "${CHROMIUM_BINS[@]}"; do
  if [ -x "$BIN" ]; then
    "$BIN" \
      --app="$URL" \
      --user-data-dir="$PROFILE_DIR" \
      --window-size=1440,900 \
      --no-first-run \
      --no-default-browser-check \
      --disable-features=TranslateUI >/dev/null 2>&1
    LAUNCHED=1
    break
  fi
done

# Fallback to Safari / default browser if no Chromium browser is installed
if [ "$LAUNCHED" -eq 0 ]; then
  open "$URL"
  # Keep the lightweight local server alive while user plays (quit via Activity Monitor or osascript)
  osascript -e 'display notification "Battle Tower is running in your browser! Close this dialog when done playing." with title "Battle Tower"' >/dev/null 2>&1 || true
  osascript -e 'display dialog "Battle Tower: City of Gold is running!\n\nClick Quit Server when you are finished playing." buttons {"Quit Server"} default button 1 with title "Battle Tower"' >/dev/null 2>&1 || sleep 3600
fi
LAUNCHER

chmod +x "$APP_PATH/Contents/MacOS/BattleTower"
# Refresh Finder icon cache
touch "$APP_PATH"

echo "[4/4] DONE!!"
echo ""
echo "  Installed: $APP_PATH"
echo "  You can now:"
echo "    - Double-click 'Battle Tower' in Applications (just like Spotify / Arduino!)"
echo "    - Drag it into your Mac Dock"
echo "    - Launch it with Spotlight (Cmd + Space -> Battle Tower)"
echo ""
open -R "$APP_PATH" 2>/dev/null || true
read -p "Press Return to close installer..."
