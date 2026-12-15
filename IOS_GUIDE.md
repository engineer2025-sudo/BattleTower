# 📱 Battle Tower: City of Gold — iPhone & 60 FPS Guide

You now have **TWO** ways to play **Battle Tower: City of Gold** smoothly on your **iPhone** (plus a huge **60 FPS** upgrade on your MacBook Air!):

---

## ⚡ Option 1 — Instant iPhone App over Wi-Fi (0 GB download, works in 10 seconds!)

Best if your Intel MacBook Air doesn't have 15–30 GB free for Xcode.

1. Make sure your **Mac** and **iPhone** are on the **same Wi-Fi**.
2. On your Mac, double-click **`Play-On-iPhone-WiFi.command`**.
3. On your iPhone, open **Safari** and enter the `http://192.168.x.x:5179` address printed in Terminal.
4. *(Optional — makes it a full-screen Home Screen app with the Battle Tower icon!)*
   - Tap the **Share** button (square with arrow) → **Add to Home Screen** → **Add**.
5. Play with the new **native-style dual-thumb touch controls**:
   - **Left thumbstick**: Walk / steer supercar (drag past the outer ring to **sprint / nitro**!)
   - **Right screen swipe**: Smooth 360° camera orbit
   - **Right thumb buttons**: Context **Talk / Enter / Race**, **🚗 Drive / Summon Car**, **📱 AurumOS Phone**, **⚡ Boost / Wild Fight**

---

## 🍎 Option 2 — Native Swift + SwiftUI + SceneKit (Metal 60 / 120 FPS) iPhone Game

Located in **`ios/BattleToweriOS/`** — a 100% native iOS 16+ Swift codebase with **zero external dependencies**, using **Apple Metal** directly for locked **60 FPS** (and **120 Hz ProMotion** on iPhone Pro!).

### How to run on your real iPhone (Free Apple ID — no $99 developer account needed!)
1. Install **Xcode** (14.3, 15, or 16) from the Mac App Store.
2. Double-click **`Open-iPhone-Xcode.command`** (or open `ios/BattleToweriOS/BattleTower.xcodeproj` directly — no `xcodegen` required!).
3. Plug in your iPhone via USB and tap **Trust This Computer**.
4. In Xcode, click the blue **BattleTower** project in the left sidebar → **BattleTower** target → **Signing & Capabilities**:
   - Check **Automatically manage signing**.
   - Select your **Apple ID (Personal Team)** under **Team**.
   - If Xcode says the bundle identifier is taken, change `com.battletower.cityofgold` to something unique like `com.yourname.battletower`.
5. Pick your iPhone from the device menu at the top of Xcode and hit **⌘R (Run)**.
6. First launch only on iPhone: **Settings → General → VPN & Device Management → tap your Apple ID → Trust**.
7. *(Optional)* Run the unit test suite (`BattleTowerCoreTests`) with **`⌘U`** in Xcode or `swift test` inside `ios/BattleToweriOS/`.

### What's included natively in Swift
- **Full Apple Metal 3D City of Gold** (`CitySceneController.swift`): GTA 6 golden-hour sunset dome, animated wave-shader ocean, yacht, sandy beach, palm boardwalk, Art Deco skyscrapers, towering gold Battle Tower with spinning crown, neon El Dorado Casino, La Boutique, Vice Mart, glowing fountain, **3 drivable supercars w/ nitro**, and **12 glowing race rings**.
- **All 23 Canonical Real-Time Fakémon** verbatim (zero invented names), 3-stage evolutions, custom procedural avatars, & 3D companion follower.
- **All 7 User-Given Characters**: `Car`, `Gentleman Fabian`, `Radiance`, `Lord Context (L)`, `Senior (L)`, `Anika`, and **`THE OWNER`** (complete with his **real 6.42s `owner-recording.wav` voice playback** via `AVAudioPlayer`, live animated audio waveform meter, and 24K golden-spark vanish!).
- **Anika Live Chase & Anika Virus**: Yells `"AKSHAJ!!"`, chases you through the 3D city, and on touch triggers the hilarious **6-cycle fake death / revive comedy loop** (`3 canonical lives NEVER deducted!`) + **The Anika Series** (6 playable episodes, **`₽54,000,000`** total).
- **Weak Pokédollar (`₽`) Economy**: hyperinflated fun-money, zero real-world denominations anywhere, **20 weapons** including `Ancient Shards`, `Ancient-Switchblade`, `Ancient Greatsword`, and **`Ancient Sword` = 1 TB DDR5 ECC RAM (`₽85,000,000`)**.
- **Complete Battle T.O.W.E.R. Canon**: Full 18×18 type chart, 6 classes & exact switch items, single-Ace `LOCKED-IN` (`2.25×` stacked S.T.A.B.), 3-Lives & Lv. 0 ban, 5 wearable T-shirts + Fabian's Elegance gift, El Dorado Casino (Slots, Blackjack, Roulette), 10-Floor Battle Tower, 12-question Study Guide Exam (`1,025 / 94 / 23`), and the **official full Study Guide verbatim answer keys** (Assessment I + Final Exam) under the Codex `Answer Key` tab — `STUDY_GUIDE.md` at the repo root is the source of truth (`THE RED HIGHLIGHTED ABOVE IS VERY IMPORTANT.`).
- **Native Audio & Haptics** (`SoundManager.swift`): `AVAudioPlayer` + procedural `AVAudioEngine` synth + `UIImpactFeedbackGenerator` / `UINotificationFeedbackGenerator`.

---

## 🚀 Why the 20 FPS Problem Won't Happen Again

### On the Native Swift iPhone App (Metal)
- **Flattened static city skyline**: Over a hundred buildings, palm trunks/fronds, curbs, and signs are flattened via `SCNNode.flattenedClone()` into tiny Metal draw-call batches.
- **Zero full-scene mirror/reflector passes**: Uses lightweight baked gradient skies and Metal `SCNShaderModifierEntryPoint` ocean waves instead of re-rendering the scene multiple times per frame.
- **Dynamic thermal & FPS protection**: Watches `ProcessInfo.processInfo.thermalState` **and** a rolling frame-time EMA; automatically trims `contentScaleFactor` if the iPhone warms up or dips below target FPS.
- **Low-overhead HUD**: SceneKit updates SwiftUI telemetry at **10 Hz** (not 60/120 Hz) to eliminate SwiftUI re-layout stutter.
- **3 quality presets + ProMotion toggle** in Graphics Studio: `Turbo 60`, `High 60` (default), and `Ultra Metal`, plus a `60 FPS` / `120 Hz ProMotion` frame-rate selector.

### On the Web / Intel MacBook Air Build (Three.js)
- Fixed the root causes of 20 FPS on Intel UHD/Iris integrated graphics:
  - Direct rendering bypass when bloom is minimal (saves full-screen post-processing + MSAA resolve passes on low-bandwidth GPUs).
  - Half-res `UnrealBloomPass` & `samples = 0` on Intel/Safari/mobile GPUs.
  - Merged 16 palm trees + instanced road dashes, lamp posts, & bollards + 3 shared casino bulb materials.
  - `1024×1024` `PCFShadowMap` with throttled shadow refresh cadence (`autoUpdate = false`).
  - Throttled `256×256` road reflector (every 3 frames) & `320×320` interior mirrors (off by default on Smooth preset).
  - Lightweight polynomial sky/ocean shaders & CSS `blur(5–6px)`.
  - **Live Auto-FPS Dynamic Resolution Scaler** + **⚡ 60 FPS Turbo** preset in Graphics Studio (`[G]`).
  - Existing saves with slow defaults are automatically tuned once on first load.

## 🧱 v6.3 — Open-Source Meshes In-Engine (iOS)

CC0 meshes converted **GLB → OBJ** via `scripts/glb2obj.py` (trimesh+pygltflib; see header for pip setup) and placed: ships at PIRATE'S COVE, Cyberpunk Black Market, factories at VICE MINE 7, tent at GONE FISHING, palms on the trade roads, teleporters at the VICE DIMENSION portal, five skyscrapers NE of the BLACK MARKET. Loaded via `MDLAsset` (Model I/O) from the bundled `OpenSourceOBJ/` folder reference; curated Kenney CC0 2D/icons ship as `OpenSourceUI/` and color the AurumOS grid, Vice Mart icons and THE OWNER’s dissolve. No Xcode asset drag required, ⌘R is enough. Expect **v6.3 · BUILD 63**.

## 🎨 Open-Source Art Assets (CC0) — vendored

`ios/BattleToweriOS/Assets/OpenSource/` now holds **Kenney CC0** (City/Nature/Car/Roads GLBs + UI/2D/Icon packs) **and Quaternius CC0** (Cyberpunk, Buildings, Streets, Survival, Ships, Sci-Fi weaponry — license-audited in `Quaternius/LICENSES.md`). Wired into the app bundle as of iOS v6.3 — see the v6.3 entry below.


## 💸 v6.2 — The Dollar Is Dead (iOS)

All USD/≈$ references removed iOS-wide (title/terms, contract §3.2, trackers, wallet badges, shops, toasts, weapon notes). Ancient Sword = **₽85,000,000**, full stop. Wallet HUD says **NOT LEGAL TENDER**. Web build unchanged (v5.8). Expect **v6.2 · BUILD 62** on the title screen.

## 🛩️ v6.1 — The PUBG Pass (iOS)

Bounds now **±448 in every direction**. New: **eight named loot districts** (PIRATE'S COVE, SENIOR'S VILLA, ANIKA SPEEDWAY EXT., GONE FISHING, THE BLACK MARKET, VICE MINE 7, POPPY FIELDS, CITY OF GOLD OUTSKIRTS — buildings, signs, amber crates, colliders), a **supply plane** crossing every 70–110 s that drops a **parachuted, beam-lit crate worth +₽50,000**, plus **10 wilderness strollers** and **2 guard pairs** (unnamed). Plane only flies during actual gameplay. Shipped as v6.1 · BUILD 61 (superseded by v6.2 · BUILD 62).

## 🟩 v6.0 — The Golden Plains (iOS)

Playable bounds are now **±320 in every direction** (from ±106) — 9× the walkable area. Past the seawall lies THE GOLDEN PLAINS: a seeded, procedural chunky savanna continent (trees, voxel boulders, ponds, poppies, mesa mountains), a drifting-slab cloud layer, and one ceremonial purple **VICE DIMENSION** portal far north. Chunks stream in/out by distance (hidden beyond ~185u), the city core is byte-identical, and fog was retuned for a hazy endless horizon. Wilderness props have no collision yet. Expect **v6.0 · BUILD 60** on the title screen.

## 🤖 v5.9 — Roblox-Style Blocky Cast (iOS)

All human characters now render as code-built **Roblox "noobs"** (box head, 2×2 studs, smile decal, slab torso, chunky green legs) — NPCs, the player body, and a new **14-citizen ambient crowd** wandering 16 promenade waypoints (walk swing, bob, wall-avoidance — cosmetic only). THE OWNER keeps the gold crown. New district: **GILDED VICE ROW** — west (hot pink) and east (cyan) gated towers with neon crowns and giant signs, a **CITY OF GOLD south welcome arch** (gold pillars, front/back signs), four neon billboards (ANIKA SPEEDWAY / EL DORADO GRANDE / GILDED VICE ROW / CITY OF GOLD). New structures are collider-backed. Playable bounds remain ±106 (cell-streaming partition) — full area expansion is a separate task. Expect **v5.9 · BUILD 59** on the title screen.

## 📜 v5.8 — A Real Opening, and the Covenant on Paper AND in Person (iOS)

**Opening screen:** fully procedural Canvas-rendered City of Gold backdrop (stars, breathing sun, three-layer art-deco skyline with flickering windows, hero Battle Tower with gold pinstripes, sweeping spire beacon, twin rooftop searchlights) plus a **HOW TO ENTER** plaque row. No more "nothing but the orbiting camera."

**Registration:** generic placeholders and quick-pick chips (no example names), the Terms document renders every section in uniform plain text (no gold tint, no bold, no section highlights), and the agreement tick no longer names individual sections.

**In-person execution blocks:** TOWER REGISTRY now includes *EXECUTION IN PERSON — Party 2 & the Owner*: type Party 2's (Developer a.k.a. Senior) signature and THE OWNER's countersign, tap **Stamp & Re-Issue the Covenant PDF** — the signature dates are recorded and the Covenant PDF is re-generated on-device with them applied. Files app (**Files → On My iPhone → Battle Tower**) is the share path; the in-app ShareLink button is gone. Expect `v5.8 · BUILD 58` on the title screen.

## 📜 v5.7 — The Covenant, On Paper (iOS)

The Radiance–Senior Covenant now covers **in person** as well as the game, and qualifying (§19) registrations **auto-generate a ceremonial PDF** — *THE RADIANCE–SENIOR COVENANT* — with both parties, Articles I–VIII (in-game + in-person scope, mandatory 6-month hold, return ceremony, THE OWNER's voice clause, and an Article VII "no legal effect — parody covenant" disclaimer), Radiance's registration signature applied in script, and a live STATUS stamp re-rendered after every ceremony step. Stored in the app's Documents; re-share or print anytime from **Files → On My iPhone → Battle Tower**. Article VII means what it says: ceremonial, not enforceable.

## 📜 v5.6 — The BATTLE TOWER Registry (iOS)

New mandatory first screen: **username + legal name + 26-section Terms of Registration** (scrolling `§1–§26` document) + **agreement tick** + **signature box** (typing = binding signature). All four fields required to proceed. **§19 — The Radiance–Senior Covenant:** username `Radiance` OR legal name `Akshaj Iyengar` (case-insensitive) auto-transfers all administrative rights from Akshaj Iyengar (Radiance) to Arnav Kochar (Senior) for a **mandatory 6-month minimum**; after that, Senior types `ARNAV KOCHAR` to authorize, Radiance types `AKSHAJ IYENGAR` to reclaim — both case-insensitive. **§20:** THE OWNER's voice plays **only** on §19-qualifying registrations (legacy saves grandfathered). Ceremony lives under **TOWER REGISTRY** on the title screen. Old (pre-v5.6) saves still load fine — registry fields are optional in the save decoder.

## 🌍 v5.5 — The Doubled City of Gold (iOS)

The iPhone world is now **2× each axis (~4× the area)**. Downtown (Battle Tower Plaza, La Boutique, El Dorado Casino, Vice Mart, Fountain, Marina Boardwalk) is unchanged, but everything beyond it is brand-new: **North Meridian Terraces** (Obelisk landmark, twin high-rises), **Harbor Loop** (south promenade, Lighthouse, breakwater beacons, Marble rail), **Neon Outskirts** (west ring) and **Aurelia Extension** (east ring), plus 14 extra skyline towers, an outer ring road with gold dashes, outer palm rows, ring streetlamps, a cool fill light, 2048 shadow maps on Ultra Metal, and a hidden drivable **Meridian Phantom S** in the West Harbor Loop. Sound additions: nitro whoosh, engine ignition rumble, race-gate checkpoint chime. Playable bounds are now `±106` / `z -110…100`.

**v5.5 — GTA III-style cell streaming:** the static city is partitioned into a 7×7 grid of separately-flattened cells (32 units each). Only cells within 155 units of the player are drawn; far districts cost zero Metal draw calls. Multi-cell mega-slabs (island, road, boardwalks, rails, breakwaters) live on an always-visible base layer, and fog is tuned (120→380) to hide the boundary.

## ♪ Title Soundtrack (v5.4)

The native app bundles the same CC0 OpenGameArt tracks as the web build (see `CREDITS.md`): title anthem *A Newcomer*, *Danger!! Strong Boss* in battle, *8-bit Epic Space Shooter* during street races, and *A Chill Fever* at the casino. They loop via `AVAudioPlayer` with a `.playback` session and stop/swap automatically with game state. If any file is missing from the bundle, the app falls back to *Heroic Gold* — an original 4-bar orchestral-gold loop synthesized live via `AVAudioEngine` on its own player node.

## ♪ Music on iOS vs Web (v5.4)

Both builds bundle the same CC0 OpenGameArt tracks (see `CREDITS.md`). iOS plays them via `AVAudioPlayer` with a `.playback` session (straight over silent mode) and swaps themes with game state — title anthem on launch, battle track in fights, race track on Car's circuit, lounge track at the casino. The native *Heroic Gold* `AVAudioEngine` loop remains as a zero-file fallback. Note the iOS app is now ~30 MB heavier because the audio ships inside the bundle.
