# How to Run & Play **Battle Tower: City of Gold** on macOS

Works on **Apple Silicon (M1 / M2 / M3 / M4)** and **Intel Macs** running macOS 12 Monterey or newer.

---

## Option 1 — Install as a Clickable Mac App (`Battle Tower.app` — like Spotify or Arduino!)
You can put **Battle Tower** right into **`/Applications`**, **Launchpad**, **Spotlight (`Cmd + Space`)**, and your **Dock** with a custom 24K golden app icon and a standalone desktop window (zero browser tabs or address bar!).

### Fast 3-Step Install (Intel Mac & Apple Silicon — lightweight, no 300 MB Electron bloat!)
1. **Install Node.js LTS (`.pkg`)** once from [nodejs.org](https://nodejs.org) *(downloads ~45 MB — **do NOT use `brew install node` on Intel Macs**, because Homebrew builds from source on Intel and eats gigabytes of disk space!)*.
2. **Pull or clone the repo** on branch `arena/f01d6ab1-battletower`:
   ```bash
   cd ~/Desktop/BattleTower
   git pull origin arena/f01d6ab1-battletower
   ```
3. **Run the installer ONCE** (Right-click **`Install-BattleTower-App-Mac.command`** → **Open**, or run in Terminal):
   ```bash
   ./Install-BattleTower-App-Mac.command
   ```
   - It builds the optimized static bundle (`~6 MB`), generates a native multi-resolution **`AppIcon.icns`** using Apple's built-in `sips` + `iconutil`, and creates **`/Applications/Battle Tower.app`**.
   - After installing, you can even delete `node_modules` (`rm -rf ~/Desktop/BattleTower/node_modules`) to **reclaim ~320 MB of SSD space** — `Battle Tower.app` runs completely standalone using macOS's built-in `python3` micro-server!
   - Double-click **Battle Tower** in **Applications** (or drag it to your Dock) anytime!

### Zero-Terminal Dock App (Safari PWA)
If you open the live URL in **Safari 17+**, choose **File → Add to Dock…** to pin **Battle Tower** straight to your Dock as a standalone app with its golden icon (`manifest.webmanifest` included!).

---

## Option 2 — Instant Play in Browser (Zero Install)
If you are viewing this project in Arena, just click the **Live Preview** tab (`5173`).
- **Best Mac browsers**: **Google Chrome**, **Arc**, **Brave**, or **Safari 17+** (Chrome/Arc typically deliver the highest WebGL2 frame rates with MSAA enabled; Safari automatically switches to a safe WebKit/Metal pipeline to avoid half-float multisample glitches, and plays the included `.wav` fallback for THE OWNER's voice recording).

---

## Option 3 — Run Locally from Dev Server

### Step 1: Install Node.js (one time)
- Download the official **macOS LTS `.pkg`** from [nodejs.org](https://nodejs.org) (works on both Intel `x86_64` and Apple Silicon `arm64`). *(Avoid `brew install node` on Intel Macs.)*

### Step 2: Get the Project
Clone the repository (or unzip the downloaded folder):
```bash
git clone https://github.com/engineer2025-sudo/BattleTower.git
cd BattleTower
```

### Step 3A: Double-Click Launcher (Easiest)
1. One time in Terminal, make the launcher executable:
   ```bash
   chmod +x Play-BattleTower-Mac.command
   ```
2. In **Finder**, **Right-click (or Control-click)** `Play-BattleTower-Mac.command` → **Open** → confirm Open *(bypasses macOS Gatekeeper warning on first launch)*.
3. It automatically installs packages on first run, boots Vite, and opens **`http://localhost:5173`** in your Mac browser.

### Step 3B: Terminal Launch
```bash
npm install
npm run dev
```
Then open **`http://localhost:5173`** in Chrome, Safari, Arc, or Firefox.

---

## Option 3 — Run Tests & Full Verification on Mac
The automated suite builds TypeScript/Vite, exports all **25 UE5 DataTables**, runs **Vitest**, and compiles/runs the standalone **C++20 `BattleTowerCore` tests** using Apple `clang++` (auto-detected if `g++` isn't installed):

```bash
# One-time Apple command-line compiler install (if not already installed):
xcode-select --install

# Run everything:
npm run verify
```

Individual commands:
```bash
npm test            # Vitest TypeScript unit & physics tests
npm run test:cpp    # C++20 canonical rules & AI tests (clang++ / g++)
npm run export:ue5  # Re-generate synced Unreal Engine 5 DataTables
npm run build       # Production build (code-split vendor chunks)
npm run preview     # Serve production dist/ at http://localhost:4173
```

---

## Option 4 — Open the Unreal Engine 5.4+ Starter on Mac
1. Install **Epic Games Launcher** for Mac → install **Unreal Engine 5.4** (or 5.5).
2. Install **Xcode 15 or 16** from the Mac App Store, launch it once to accept the license, and run:
   ```bash
   sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
   ```
3. In Finder, open `unreal/BattleTowerUE5/`, right-click **`BattleTowerUE5.uproject`** → **Services → Generate Xcode project** *(or launch Unreal Editor and open the `.uproject` directly)*.
4. Build **`BattleTowerUE5Editor (Development)`** for **My Mac (Apple Silicon / Rosetta)**.
5. Drag the synced JSON/CSV files from `unreal/BattleTowerUE5/Content/DataTables/` into Unreal's Content Browser (`/Game/DataTables/`), and copy the 14 portraits from `public/assets/*.jpg` into `/Game/Textures/Portraits/`.

> **Note on Mac Metal Performance**: On Apple Silicon (M1–M4), Lumen Software Ray Tracing runs smoothly at 1080p with TSR. If running on a base 8 GB MacBook Air, set in-game **Graphics Studio (`[G]`)** to **Bal 1×** or **High 1.5×**.

---

## Mac Controls & Trackpad Tips
- All **`⌘ Command`** shortcuts (`⌘R` reload, `⌘W` close tab, `⌘M` minimize, `⌘P` print, `⌘Tab` switch apps) are preserved — the game ignores key presses when `⌘`, `⌃`, or `⌥` is held, and clears held keys when switching windows.
- **Magic Trackpad**: click-drag (or use **`Q` / `C`**) to orbit the camera; **two-finger swipe up/down** zooms smoothly in and out.
- **Quick Keys**:
  - `W A S D` / `Arrow Keys`: Walk or drive supercar
  - `Shift`: Sprint / V12 Turbo Boost
  - `Space` (in car): Handbrake Drift
  - `E`: Talk / Enter 3D interior / Wild Rift / Street Race
  - `F`: Enter / Exit nearest supercar
  - `Tab`: Open **AurumOS Smartphone** (Garage, Contracts, Trophies, Matchup Lab, Radio, Snapmatic)
  - `B`: **Battle T.O.W.E.R. Codex** (Exams + full verbatim Study Guide Answer Keys, 23 Fakémon, 6 Classes, 17 Weapons, 18×18 Types)
  - `V`: **Squad & Storage Box**
  - `M`: **City GPS Map** (fast travel)
  - `G`: **Graphics Studio** (Look Presets, ACES Exposure, Bloom, **Motion3D Mini Physics**, Weather, Time of Day)
  - `P`: Clean **Photo Mode**
  - `Esc`: Close active modal
