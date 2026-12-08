#!/bin/bash
# ==============================================================================
#  Battle Tower: City of Gold — Native Swift iPhone / iPad Xcode Launcher
#  Double-click on your Mac to open the native Metal 60 FPS iOS project!
#  (No xcodegen or Homebrew needed — .xcodeproj is already included!)
# ==============================================================================
set -e

REPO_DIR="$(cd "$(dirname "$0")" && pwd)"
IOS_DIR="$REPO_DIR/ios/BattleToweriOS"
PROJ="$IOS_DIR/BattleTower.xcodeproj"

clear
echo "================================================================"
echo "   BATTLE TOWER: CITY OF GOLD — NATIVE SWIFT iPHONE BUILD"
echo "   SwiftUI + SceneKit (Apple Metal 60 / 120 FPS)"
echo "================================================================"
echo ""

if [ ! -d "$PROJ" ]; then
  echo "❌ Could not find $PROJ"
  read -r -p "Press Enter to exit..."
  exit 1
fi

if ! command -v xcodebuild >/dev/null 2>&1 && [ ! -d "/Applications/Xcode.app" ]; then
  echo "⚠️  Xcode is not installed yet on this Mac."
  echo ""
  echo "You have TWO great options:"
  echo "  Option 1 (INSTANT, 0 GB download!):"
  echo "    Double-click 'Play-On-iPhone-WiFi.command' instead!"
  echo "    Scan/type the Wi-Fi address on your iPhone Safari →"
  echo "    Share → Add to Home Screen (full-screen touch game!)."
  echo ""
  echo "  Option 2 (Native Swift/Metal app — requires ~15-30 GB free SSD):"
  echo "    Install Xcode free from the Mac App Store, plug in your iPhone"
  echo "    via USB, then double-click this launcher again!"
  echo ""
  read -r -p "Open instant Wi-Fi iPhone launcher now instead? [Y/n]: " choice
  if [[ "$choice" =~ ^[Nn]$ ]]; then
    exit 0
  fi
  exec "$REPO_DIR/Play-On-iPhone-WiFi.command"
fi

echo "✅ Opening BattleTower.xcodeproj in Xcode..."
echo ""
echo "QUICK 3-STEP INSTALL ON YOUR IPHONE:"
echo "  1. Plug your iPhone into your Mac with a USB cable (tap 'Trust')."
echo "  2. In Xcode → click 'BattleTower' (blue icon) → Signing & Capabilities"
echo "     → pick your free Apple ID under 'Team'."
echo "  3. Select your iPhone at the top bar and press ▶ Play (Cmd+R)!"
echo "     (First time on iPhone: Settings → General → VPN & Device Management → Trust)"
echo ""
echo "TIP: On iPhone 13/14/15/16 Pro, open Graphics Studio for 120 Hz ProMotion!"
echo ""

open "$PROJ"
