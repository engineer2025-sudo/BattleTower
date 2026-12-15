# Battle T.O.W.E.R.: City of Gold (v4.1)

A playable **3D luxury monster-battler RPG** inspired by Pokémon companions and GTA 6's golden-hour open-world ambition — built with **Three.js WebGL2 PBR**, a compact **Motion3D Mini Engine** (`cannon-es` rigid-body physics + `motion` `LazyMotion` spring UI), **React 19**, **TypeScript**, and **Tailwind CSS v4**, plus a synced **Unreal Engine 5.4+ starter C++20 & DataTable export** (`unreal/BattleTowerUE5/`).

---

## v5.0 Highlights (Overhaul)
- **GTA 6-Vibe Golden-Hour Graphics**: Dual-layer GLSL volumetric drifting cloud sky, 4-octave animated coastal ocean shader with specular sun path & shoreline foam, grounded radial AO contact shadows under characters & Fakémon, THE OWNER volumetric golden sky-beam & rotating outer rune ring, Anika pulsing magenta alert ring, and properly calibrated HDR exposure.
- **Zero Invented Names / 100% Canonical Cast**: All AI-invented Vices (`Solflare`..`Ferrumax`), invented NPCs, and invented starter names removed. Play with **ONLY** the **23 canonical Real-Time Battle T.O.W.E.R. Fakémon** and **7 user-given characters**: `Car`, `Gentleman Fabian`, `Radiance`, `Lord Context (L)`, `Senior (L)`, `Anika`, and `THE OWNER`.
- **Weak Pokédollars (`₽`)**: massively inflated fun-money with no real-world value anywhere — every wallet badge, shop item, weapon, casino chip, race, tower floor, and contract transacts in absurdly weak `₽` only.
- **Ancient Relic Weapons Series**: `Ancient Shards` (`₽4.5M`), `Ancient-Switchblade` (`₽18M`), **`Ancient Sword`** priced to **1 TB DDR5 ECC server RAM (`₽85,000,000`)**, and `Ancient Greatsword` (`₽125M`) — all with bespoke 3D meshes!
- **Anika Chase, Anika Virus & The Anika Series (`[K]`)**: Anika yells `"AKSHAJ!!"`, chases you across the City of Gold (8m proximity trigger / dialogue / phone), and inflicts the comedic **Anika Virus** (6-cycle fake-death/revive ragdoll loop — **never deducts your 3 canonical lives!** Cure via Anti-Anika Patch, Aura Tonic, or Golden Sun Fountain). Plus 6 playable comedy episodes (`₽54,000,000` payout).
- **THE OWNER Voice Encounter**: Greets you on arrival (and re-summonable anytime from Phone `[Tab]`), plays your attached `6.42s` voice recording (`owner-recording.ogg` + Safari `.wav` fallback), gifts `₽1,000,000`, and vanishes into 24K golden sparks.
- **Clickable Native Mac App (`Install-BattleTower-App-Mac.command`)**: Builds standalone `/Applications/Battle Tower.app` with multi-resolution `.icns` icon and frameless desktop window (plus PWA `manifest.webmanifest` for Safari `Add to Dock…`).

## Quick Start (Mac & Web)
- **Clickable Mac App**: Double-click `Install-BattleTower-App-Mac.command` once to install `/Applications/Battle Tower.app` (see `MACOS_GUIDE.md` — runs offline with zero browser tabs and works even after deleting `node_modules`!).
- **Dev Server**: `npm install && npm run dev` → open `http://localhost:5173`.
- **Full Verification**: `npm run verify` (UE5 DataTables + C++20 `g++` + Vitest + SSR checks + TypeScript + Vite build).

---

 — Play in Browser (WebGL)

```bash
npm install
npm run dev
```
Open **`http://localhost:5173`** (or click the **Live Preview** URL in Arena).
On **macOS**, you can also double-click **`Play-BattleTower-Mac.command`** — see **`MACOS_GUIDE.md`** for complete Apple Silicon / Intel, Safari/Chrome Metal WebGL2, Xcode `clang++`, and UE5.4+ Mac setup steps.

Production build (code-split vendor chunks):
```bash
npm run build
npm run preview
```

Run full verification suite (UE5 DataTable export + `g++ -std=c++20` kernel tests + runtime assertions + production build):
```bash
npm run verify
```

Individual commands:
```bash
npm run export:ue5   # Re-export 22 synced UE5 DataTables (JSON & CSV)
npm run test:cpp     # Compile & run standalone C++20 BattleTowerCore tests
```

---

## What's Inside (v4.1)

### 1. Startup Flow
- **Custom Username**
- **Choose Your Partner**: toggle between the **6 Core Vices** (`Solflare`, `Voltgeist`, `Mirelux`, `Verdantix`, `Umbravex`, `Ferrumax`) and **all 23 Canonical Real-Time Battle T.O.W.E.R. Fakémon**.
- **Starting Level Choice**:
  - **Random Roll (1–100)** — animated slot roll from Lv. 1 to Lv. 100.
  - **Choose Form (1–10)** — manual tier selector where **Form 10 = Level 100 (Sovereign)**.

### 2. Battle T.O.W.E.R. Canon, Assessment I & Final Exam (`[B]` Codex)
- **3-Lives & Level-0 Ban Law**: Start with **3 Lives**. Losing a battle deducts 1 life; hitting **0 lives** OR dropping to **Level 0** (`level < 1`) triggers the **BANNED from Battle T.O.W.E.R.** screen (with full reset or moderator pardon appeal).
- **23 Real-Time Fakémon** (with custom procedural 3D PBR models, Stage I–III evolutions, types, and signature moves):
  `Taybel`, `Noob`, `Ritrockol`, `Among Us`, `Frugue`, `Chillmantis`, `Fangborn`, `Discaled`, `Magistreel`, `Virex`, `Valididdly`, `Raikitsu`, `Viscosythe`, `Wingz07`, `Japanese Symbol for Beginner`, `Draghastor`, `Chromatic`, `Videochairaquazaex`, `Egnever`, `sed.____`, `Dayrazaqaz`, `Isor`, `Calyrex-Hollow Rider`.
- **6 Canonical Classes & Exact Class-Switch Items**:
  - **Ace** (`NONE` — strictly **1 Ace max** per squad; activates **`LOCKED-IN`**: `+18%` ATK/DEF omni-boost, **extra `1.5×` S.T.A.B. (`2.25×` stacked)**, `+16%` crit, `16%` dodge, and 1×/battle fatal **1-HP tough-out**).
  - **Necromancer** (`Scythe` — 18% lifesteal + unlocks `Scythe` weapon).
  - **Ancient-Artist** (`5× Ancient Shards` — `+18%` special/ultimate damage, `+10%` DEF).
  - **Martial-Artist** (`Scroll` — `+22%` basic attack damage, `+10` energy).
  - **Doctor** (`Glowing Diamond` — `+35%` healing, `6%` end-of-turn HP regen).
  - **Sharpshooter / SS** (`Infused Dark Arrow` — `+16%` crit, ignores `15%` DEF).
- **17 Player-Accessible Weapons**:
  `Chanook`, `Pistol`, `Knife`, `Switchblade`, `Ancient-Switchblade`, `Lava-Sword`, `Ancient-Shield`, `AK-47`, `Greatsword`, `Shuriken`, `Axe`, `Cursed Anchor`, `Doctor's Knife`, `Scythe`, `DEPINS`, `Kunai`, `Isoluney`.
- **18 Canonical Pokémon Types & Lore**: All 18 types, official Pokédex totals (`1,025` species / `94` Legendaries / `23` Mythicals), Real-Time vs. Conceptual Fakémon rule, and Extra Rules topics (Ultra Beasts, Pseudo-Legendaries, Mythicals, Fakémon, Legendaries, Classes, Weapons, Dimensions, Distance, Secret Stats).
- **Interactive Assessment I & Final Exam Quizzes + Answer Keys**: Pass with `≥ 5/6` to earn Aurels and class-switching items (`+₵500` & `2× Ancient Shard` for Assessment I; `+₵900` & `1× Martial Scroll` for Final Exam).
- **Full Official Study Guide — Verbatim Answer Keys**: `STUDY_GUIDE.md` at the repo root carries the user's pasted **STUDY GUIDE - ASSESSMENT I: Answer Key** and **STUDY GUIDE - FINAL EXAM** documents verbatim (including the Fakémon list, red-highlight notice `THE RED HIGHLIGHTED ABOVE IS VERY IMPORTANT.`, extra topics, and unanswered class pros/cons). The keys are also bundled into the web Codex (expand **Peek Study Guide Key**), the iOS Codex (`Answer Key` tab), and UE5 (`DT_StudyGuide_Full.json`).

### 3. The City of Gold & Walk-In 3D Interiors
- **La Boutique** (Curated by Madame Camille) — Luxury suits, jackets, trousers, eyewear, accessories, and **5 wearable short-sleeve T-Shirts** rendered directly in 3D on your character.
- **El Dorado Grand Casino** (Viktor Vance) — Playable **Slots**, **Blackjack**, and **Roulette**.
- **Aurum Vice Mart** (Dr. Maris) — Free squad heals, potions, evolution stones (`Ascendancy Stone`, `Sovereign Catalyst`), class-switching items, and Vice adoption.
- **Battle Tower (10 Floors)** — Escalating PvE battles up to **Floor 10 (Gentleman Fabian)**.
- **Car's 12-Checkpoint Street Race Strip** — Drivable supercars with 1-lap & 2-lap time trials, nitro refills (`+22%`/gate), live split HUD, cyan map markers, and medal payouts (`Car's Record`, `Gold`, `Silver`, `Bronze`).
- **Cast** — `Car`, `Gentleman Fabian`, `Madame Camille`, `Viktor Vance`, `Elena Sol`, `DJ Sol`, and `Dr. Maris` (all 7 NPCs & 6 core Vices include bespoke generated portrait art in `public/assets/`).

### 4. Visual Engine, Motion3D Mini Engine & Controls
- **Calibrated WebGL2 HDR PBR Pipeline**: Custom twilight-to-amber golden-hour PMREM IBL (`src/engine/hdrHelpers.ts`), physically clamped linear `Reflector` planar mirrors (`createLinearReflectorShader()`), MSAA `HalfFloatType` `EffectComposer`, selective `UnrealBloomPass` (`threshold: 1.55`, `strength: 0.14`), single `OutputPass` (ACES Filmic + sRGB), clamped LDR `CinematicLensShader`, `8×` anisotropic procedural PBR textures, landmark ambient-occlusion contact shadows, Art-Deco crosswalks & brass-trimmed granite curbs, animated shoreline surf foam, and **Graphics Studio (`[G]`)** with live FPS, **ACES Exposure** (`0.55–1.25`), and 1-click **Visual Look Presets** (`Cinematic`, `Moody Noir`, `Vivid Vice`, `Crisp Raw`).
- **Motion3D Mini Engine (`src/engine/motion3d.ts` + `src/components/MotionProvider.tsx`)**: Compact **59.9 kB gzipped** bundle combining **`cannon-es`** (`SAPBroadphase` + body sleeping, 24 knockable interactive street props — gold apex cones, champagne crates, velvet stanchions, and marina beach balls), second-order damped 3D spring kinematics (`Spring1D` / `Spring3D`, 4-channel supercar suspension pitch/roll/heave + dynamic speed FOV, character turn banking, battle squash-and-stretch + impact hit-stop), and tree-shaken **`motion/react`** (`LazyMotion` + `domAnimation`) spring UI animations.
- **Open-World Systems**: **AurumOS Smartphone (`[Tab]`)** (Car's Custom Garage, 8 Daily Contracts, 4-station FM Radio, Snapmatic photo filters, Secret Stats), **6 Wild Dimensional Rifts** (catch Vices/Fakémon with Aurel & Sovereign Orbs), **4 Neon Stunt Jump Ramps**, **12 Golden Vault Stashes**, **5-Star City Spotlight Heat**, rotating **5 Battle Dimensions**, **Distance × Weapon range synergy**, and **full 18×18 Pokémon Type Chart**.
- **3-Stage Vice Evolutions**: Stage I (Lv. 1, `1.0×`), Stage II (Lv. 30 / Ascendancy Stone, `1.22×`), Stage III (Lv. 65 / Sovereign Catalyst, `1.48×`) with dedicated 3D evolution visuals and celebration overlay.

| Key | Action |
| --- | --- |
| `W A S D` / `Arrow Keys` | Walk / Drive supercar |
| `Shift` | Sprint on foot / V12 Turbo Boost while driving |
| `Space` (while driving) | Handbrake drift with smoke trails |
| `Tab` | Open **AurumOS Smartphone** (Garage, Contracts, Radio, Snapmatic, Stats) |
| `Mouse Drag` / `Q` / `C` | Orbit third-person camera left / right |
| `Mouse Wheel` | Zoom camera in & out |
| `E` | Interact (talk to NPCs, enter 3D interiors, Wild Rifts, Car's Race) |
| `F` | Enter / Exit nearest supercar |
| `B` | Open **Battle T.O.W.E.R. Codex** (Exams, 23 Fakémon, 6 Classes, 17 Weapons, 18×18 Types) |
| `V` | Squad & Storage Box, Inventory, Evolutions & Quests |
| `T` | **Prestige & Trophies** (36 canonical achievements, 8 ranks, Aurel & Secret Stat rewards) |
| `L` | **Tactical Matchup Lab** (18×18 Counter Calculator, field notes & 100-trial 1v1 simulator) |
| `M` | Full City Map (fast-travel, Rifts, Ramps, Stashes & 12 race checkpoints) |
| `G` | Graphics Studio (Exposure, Look Presets, Motion3D Mini Physics, Weather, Reflections, FPS) |
| `P` | Toggle clean cinematic Photo Mode |
| `Esc` | Close active modal |

---

## Unreal Engine 5.4+ Starter Export (`unreal/BattleTowerUE5/`)

Because a cloud web sandbox cannot compile/bundle a multi-gigabyte native UE5 executable inside a browser tab, this repository ships a **real, clean UE5.4+ C++ starter project** pre-configured for **Lumen GI, Hardware Ray-Traced Reflections, Nanite, Virtual Shadow Maps, TSR, Niagara, and Chaos Vehicles** alongside **synced JSON & CSV DataTables** (`npm run export:ue5`).

See **`unreal/BattleTowerUE5/README_UE5.md`** for step-by-step setup in Unreal Engine 5.4+ with Visual Studio 2022 / Xcode.

---

## Note on Scope ("1/5 of GTA 6")
For transparency: a AAA open-world release like GTA 6 spans millions of lines of proprietary engine/gameplay code, thousands of person-years, and hundreds of gigabytes of photogrammetry, mocap, and licensed audio. Rather than generating fake or bloated filler files, this project focuses on **clean, working, hand-architected code** delivering every requested feature in an immediately playable 3D WebGL RPG — plus a modular UE5.4+ C++ & DataTable foundation ready to scale with Fab/Quixel Megascans and high-poly assets on a workstation GPU.

## 🎨 Open-Source Art Assets (CC0) — now vendored in-repo

**Kenney (www.kenney.nl):** City Kit Commercial/Industrial/Roads + Car Kit + Nature Kit (3D GLBs), UI Pack + Explosion/Fish/Foliage/Emote/Generic-Items packs + Game Icons & Board Game Icons (2D PNGs) — ~550 models, ~3,300 sprites/icons, CC0, see `ios/BattleToweriOS/Assets/OpenSource/README.md`.
**Quaternius (quaternius.com):** Cyberpunk Game Kit, Ultimate Buildings, Ultimate Nature, Modular Streets, Survival Pack, Ships, RPG Items, Modular Sci-Fi + Sci-Fi Guns — **602 GLBs, every pack license-verified CC0-1.0** (`Quaternius/LICENSES.md`), vendored 2026-12-12.
They are wired as of iOS v6.3 via the scripted GLB → OBJ pipeline below (62 curated GLBs converted; 82 placements in use). KayKit and unlicensed mirror folders deliberately excluded.


## 🧱 v6.3 — The Open-Source World, Engine-Rendered (iOS only)

The vendored CC0 meshes are **in the game now**, converted **GLB → OBJ** by a committed script (`scripts/glb2obj.py`, trimesh + pygltflib, reproducible anywhere) — 62 models, ~110k faces, 10.1 MB, shipped as a bundle folder reference (`OpenSourceOBJ/`) and loaded through Model I/O (`MDLAsset` → `SCNNode`), the one SceneKit-native path with zero GUI dependencies. Curated Kenney CC0 2D/icons live alongside it as `OpenSourceUI/` (Board Game Icons, white Game Icons, foliage and explosion sprites) and now power the AurumOS phone grid, Vice Mart weapon/supply icons, and THE OWNER’s dissolve particle. **82 placements across the named districts**: Pirate's Cove ships, Senior's Villa parasols, Anika Ext. traffic lights & cones, Black Market cyberpunk stack (antennas, container, lootboxes, smokestack), Vice Mine 7 factories, Poppy Field mushrooms, Outskirts mid-rises, Golden Plains palms, Vice Dimension teleporters, and five skyscrapers “continuing” the skyline north-east of the Black Market. City core deliberately untouched; 18 new AABB colliders. Fidelity note: OBJ is flat-shaded (no normal/metal maps) — the raw GLBs stay in-repo for a future USDZ upgrade. iOS ships as **v6.3 · Build 63**.

## 💸 v6.2 — The Dollar Is Dead (iOS only)

Every USD and ≈$ conversion is **gone** from the iOS build: title & registration copy, the covenant FX clause (§3.2), the weak-Pokédollar ticker, wallet badges, shop/wardrobe/casino/tower/Anika/exam/toast text, and the weapon price notes. The Ancient Sword now sells for simply **₽85,000,000**. HUD wallet reads **NOT LEGAL TENDER**. Pokédollars stay gleefully hyperinflated fun-money; the 1 TB DDR5 ECC RAM benchmark stays; nothing else about the game changed. The web build keeps its FX satire (v5.8). Shipped as **v6.2 · Build 62** (superseded by v6.3 · Build 63).

## 🛩️ v6.1 — The PUBG Pass (iOS only): bigger map, loot districts, supply drops, more people

The seawall era is over — the bounds are now **±448 in every direction** (~2× v6.0, ~18× the original city). The Golden Plains grew with it (one 960-wide grass continent, ~1,300 streamed chunks).

**Eight named drop districts** — PIRATE'S COVE, SENIOR'S VILLA, ANIKA SPEEDWAY EXT., GONE FISHING, THE BLACK MARKET, VICE MINE 7, POPPY FIELDS, CITY OF GOLD OUTSKIRTS — each with buildings, a sign, amber crate props and collider-backed structures. **A supply plane crosses the skies every 70–110 seconds** (blocky original cargo silhouette, blinking beacon) and drops a **parachuted crate with a golden beam** somewhere over the plains; reach it on foot for **+₽50,000**. **Wilderness folk added**: 10 blocky strollers wandering the districts + 2 silent guard pairs at the BLACK MARKET and the VILLA (unnamed — the 7 canon NPCs stay sacred). Amber POI crates and the plane are pure in-world; the drop reward wires into your real ₽ wallet. Web build unchanged (v5.8). Shipped as **v6.1 · Build 61** (superseded by v6.2 · Build 62).

## 🟩 v6.0 — The Golden Plains (iOS only, Minecraft-scale)

The seawall is no longer the edge of the world. Past ±112 lies **THE GOLDEN PLAINS** — a seeded, procedurally generated continent of chunky savanna that stretches the playable map from an already-9× footprint (**±106 → ±320 in every direction, ~9× the walkable area**), streaming in and out by distance so memory stays flat:

- **Seeded chunks** (24×24u, hash-stable): blocky trees, voxel boulders, stillwater ponds, poppy patches, glow-mushroom-adjacent poppy gold, and layered **mesa mountains** for horizon silhouettes — identical world every launch
- One great **grass continent slab** with a hand-chunked 96px noise texture (stretches to Minecraft pixels), biome-free golden savanna palette
- **16 slab clouds** endlessly drifting east; fog retuned (520 end, softer exponent) so the horizon melts into golden haze
- A fixed purple "**THE VICE DIMENSION**" portal at the far north (obsidian + violet glow, collider-backed, signed: LICENSED VICES ONLY)
- Chunks hide beyond ~185u; the island city core is untouched (zero collision or rendering changes inside ±116)
- New structures carry no wilds colliders (trees/rocks are pass-through) — wild collision is a future pass

**Bounds now ±320 in all directions.** Cars can be driven clean off the boulevard into the savanna. Web build unchanged (v5.8). iOS ships as **v6.0 · Build 60**.

## 🤖 v5.9 — Roblox-Style Blocky Cast (iOS only)

The whole human cast now builds from a recreated **Roblox "noob" avatar** — box head with 2×2 studs and a big smile decal, slab torso with chest emblem and waist trim, green (or palette-matched) chunky legs, classic yellow skin — generated fully in code (`BlockyAvatar.swift`), no external model files, no licensing anywhere. THE OWNER keeps his crown; canonical outfit colors still dress each of the 7 user-given NPCs and the player. The promenade also gained a **living ambient crowd** — 14 wandering blocky citizens on waypoint walks with limb swing, bob and wall-avoidance (pure cosmetic, zero combat).

**GILDED VICE ROW** — a new blocky "mall" district on both flanks: twin candy towers (hot-pink west gate, electric-cyan east gate) with neon crown slabs and giant downtown-facing signs, a **CITY OF GOLD welcome arch** on the south approach (gold pillars + front/back beam signs), and four neon billboards around the ring (ANIKA SPEEDWAY, EL DORADO GRANDE, GILDED VICE ROW, CITY OF GOLD). All new structures carry axis-aligned colliders.

Note: **playable bounds stay ±106** this build — the v5.5 cell-streaming partition and ground slabs are baked to that extent; a true area expansion requires re-deriving the 7×7 cell grid and is queued as its own task. Web build unchanged (v5.8). iOS ships as **v5.9 · Build 59**.

## 📜 v5.8 — A Real Opening, and the Covenant on Paper AND in Person

**The opening screen is no longer just the slow orbiting 3-D camera.** The title screen now paints its own living City of Gold: a dusk-gradient sky with twinkling stars, a breathing giant sun behind a three-layered art-deco skyline (far plum, mid indigo, near black) with flickering lit windows, the hero Battle Tower spire with gold pinstripes, a sweeping beacon from the spire tip, white-hot orb on the antenna, plus twin rooftop searchlights and an amber ground-haze — all procedural Canvas art, no external images, 30 FPS, underneath the existing ember field and shimmer logo. It also gains a three-plaque **HOW TO ENTER THE TOWER** row (Ⅰ Register · Ⅱ Roll · Ⅲ Ascend) and an issue-number "Aurel Province · Est. The First Roll" bar.

**The registration flow no longer shows party-specific examples**: placeholders are generic, the quick-pick chips are generic, the legal-name box has no longer example names, and the in-game Terms document renders every section in uniform plain styling — nothing is singled out, nothing is tinted gold, nothing is bolded; the agreement tick no longer names any sections at all.

**Party 2 (the Developer) and THE OWNER now have signature blocks in person**: under TOWER REGISTRY → *EXECUTION IN PERSON — Party 2 & the Owner* there are two typed signature lines (Party 2 — Arnav Kochar a.k.a. Senior; THE OWNER — optional countersign). Typing is the signature (§21). Stamping saves them into the Execution Copy and re-issues the Covenant PDF automatically with those signatures applied (dated). Radiance's registration signature renders in script as before; Article VII no-legal-effect language is unchanged. PDF sharing now goes through the Files app (**Files → On My iPhone → Battle Tower**), with the in-app ShareLink control removed for SDK-proof reliability; UIFileSharingEnabled + LSSupportsOpeningDocumentsInPlace are set. Version is v5.8 · Build 58.

## 📜 v5.7 — The Covenant, On Paper (native iOS)

The Radiance–Senior Covenant now extends **IN GAME AND IN PERSON** and is enforced with a keepsake: on any §19-qualifying registration, the app **auto-generates a ceremonial PDF** — *THE RADIANCE–SENIOR COVENANT* — naming both parties (Akshaj Iyengar a.k.a. Radiance → Arnav Kochar a.k.a. Senior), Article I–VIII, the mandatory 6-calendar-month transfer, the return ceremony (Senior signs `ARNAV KOCHAR`, then Radiance signs `AKSHAJ IYENGAR`, case-insensitive), THE OWNER's voice clause, an **Article VII: NO LEGAL EFFECT** disclaimer (it's a ceremonial parody covenant, not an enforceable instrument), Radiance's signature rendered in script, and a live STATUS stamp that re-renders after each ceremony step. The PDF lives in the app's Documents and is always re-shareable/printable from **Files → On My iPhone → Battle Tower** on the title screen.

## 📜 BATTLE TOWER Registry (v5.6 · native iOS)

Every new iOS build now opens with a **mandatory Registry screen** before the first roll: Battle Tower username + **legal name** (full name, e.g. `Akshaj Iyengar`) + a **26-section Terms of Registration document** in a scrolling `§1–§26` viewer (slide away to your heart's content) + a mandatory **agreement tick** + a **signature box** underneath (typing your name = binding signature, §21). All four are required — username, legal name (2+ words), agreement, signature — before the Vice pick unlocks.

**§19 — The Radiance–Senior Covenant:** if the username is `Radiance` **or** the legal name is `Akshaj Iyengar` (case-insensitive, spacing-insensitive), signing automatically and irrevocably transfers ALL administrative rights over the build/City of Gold **from Akshaj Iyengar (Radiance) to Arnav Kochar (Senior)** for a **mandatory minimum of 6 calendar months**, no early revocation by anyone. After the hold fully elapses, the return happens only if **Senior personally authorizes it** (he types `ARNAV KOCHAR`) **and** Radiance signs the reclaim box (`AKSHAJ IYENGAR`) — then ownership passes straight back.

**§20 — The Owner's Voice:** THE OWNER's recorded voice plays **only** on §19-qualifying registrations; everyone else gets a solemnly silent OWNER. Enforced at the audio layer. Legacy pre-v5.6 saves are grandfathered (voice stays audible). Registry status + Senior/Radiance signature ceremony live on the title screen under **TOWER REGISTRY**.

## 🌍 The Doubled City of Gold (v5.5 · native iOS)

The native iPhone app's world is now **2× on each axis — roughly 4× the playable area** — the biggest City of Gold ever shipped. New districts ring the original downtown (golden-hour boulevard, marina boardwalk, casinos and boutique untouched):

- **North Meridian Terraces** — the golden Meridian Obelisk anchors the north approach, flanked by twin Meridian high-rises (`WEST MERIDIAN TERRACES` / `EAST MERIDIAN TERRACES` on the HUD).
- **Harbor Loop** — a south-edge promenade with a white-and-gold **Lighthouse**, marble breakwaters with teal/orange beacon lights, and twin **Harbor Loop** towers (`WEST HARBOR LOOP` / `EAST HARBOR LOOP`).
- **Neon Outskirts** (west ring, `NEON OUTSKIRTS` EXIT 9) and **Aurelia Extension** (east ring, `AURELIA EXTENSION` MILE 4) mid-ring neon slabs.

Graphics upgrades: cool ocean-bounce fill light, 2048 shadow map on Ultra Metal, richer HDR bloom, emission-lit ocean shader, building-mounted neon signage, and a new drivable **Meridian Phantom S** supercar hidden in the West Harbor Loop. Sound: nitro whoosh on flame boost, engine ignition rumble, and a two-tone checkpoint chime from the race gates.

**v5.5 — GTA III-style cell streaming:** the static city is now partitioned into a 7×7 grid of separately-flattened cells (32 units each). Only cells within 155 units of the player are submitted to Metal; the rest cost zero draw calls. Ground slabs, rails and breakwaters span cells on an always-visible base layer, and fog is tuned (120→380) to swallow the cell boundary. Same trick GTA III used to cram a whole city onto a PS2 — here it keeps the doubled world buttery on iPhone GPUs.

## ♪ Original Soundtrack (v5.4)

The game ships with **real CC0 (public-domain) music** from OpenGameArt plus an original procedurally composed score — see `CREDITS.md` for attribution:

| Track | Where it plays | Source |
|---|---|---|
| **A Newcomer (Indian tense music)** — full | Title & Setup anthem | Emmntt · CC0 · OpenGameArt (tense sitar-driven action theme) |
| **City of Gold Fanfare** | Arrival in the city | Original, synthesized in-code (orchestral-gold D–G–Bm–A) |
| **8-bit Danger!! Strong Boss** | Battles | HydroGene · CC0 |
| **8-bit Epic Space Shooter Music** | Street races | HydroGene · CC0 |
| **A Chill Fever (Loopable)** | El Dorado Casino | Pro Sensory · CC0 |
| **Tower Showdown / Aurelia Circuit / El Dorado Velvet / Gold Rush** | Fallback originals | Synthesized in-code (used if an audio file fails to load) |

**Your own licensed Dhurandhar track:** drop your legally owned copy at `public/assets/music/dhurandhar.mp3` (gitignored, never committed) and the title screen plays *your* file instead of Gold Rush. Do not download copyrighted music from YouTube without a license.

On **iOS**, the same CC0 tracks are bundled in the app and loop via `AVAudioPlayer` (title/battle/race/casino, auto-switching), with the native *Heroic Gold* `AVAudioEngine` loop as built-in fallback.
