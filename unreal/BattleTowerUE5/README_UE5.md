# Battle T.O.W.E.R.: City of Gold — Unreal Engine 5.4+ Starter Export

This directory contains a clean, genuine **Unreal Engine 5.4+ C++ project scaffold** pre-configured for **Lumen Global Illumination, Hardware Ray-Traced Reflections, Nanite Virtualized Geometry, Virtual Shadow Maps, TSR, and ACES Filmic Tonemapping** (`Config/DefaultEngine.ini`), together with automated **JSON & CSV DataTables** synced directly from the live playable WebGL build.

## Included C++ Modules (`Source/BattleTowerUE5/`)
- `BattleTowerTypes.h` — All `UENUM` / `USTRUCT(BlueprintType)` DataTable row schemas (`FViceSpeciesRow`, `FTowerClassRow`, `FTowerWeaponRow`, `FWardrobeItemRow`, `FRaceCheckpointRow`, `FOwnedViceInstance`, 18 `EPokemonType`s, 6 `ETowerClass`es, 4 `EInteriorRoom`s).
- `BattleTowerSaveGame.h` — Persistent save game tracking username, Aurels, **3 Starting Lives**, **Level-0 / 0-Lives Ban flag**, **Single-Ace UID (`SoleAceUid`)**, unlocked classes, 17 weapons, La Boutique wardrobe (incl. T-shirts), and race best times.
- `BattleTowerGameInstance.{h,cpp}` — Implements startup random roll (`1–100`), Form picker (`1–10`, `10 = Lv.100`), `SetSoleAce` (strictly max 1 Ace), `TrySwitchClass` (enforces `Scythe`, `5× Ancient Shards`, `Scroll`, `Glowing Diamond`, `Infused Dark Arrow`, or `NONE` for `ACE`), `ApplyLifeLoss()`, and `CheckLevelZeroBan()`.
- `BattleArenaSubsystem.{h,cpp}` — Implements **Ace `LOCKED-IN`** (`+18%` omni-boost, `16%` dodge, `1-HP` fatal tough-out, **stacked `2.25×` S.T.A.B.** = `1.5×` base × `1.5×` Ace bonus!), class passives, evolution ultimate bonuses, and weapon stats.
- `BattleTowerPlayerCharacter.{h,cpp}` — Third-person camera boom + dynamic La Boutique material / short-sleeve T-shirt mask support.
- `ViceCompanionCharacter.{h,cpp}` — Smooth shoulder-following 3D companion with Stage I / II / III evolution scale & Niagara aura hooks.
- `StreetRaceManager.{h,cpp}` — Car's 12-checkpoint time trial timer, +22% nitro refills, and medal/payout evaluation (`Car's Record` / `Gold` / `Silver` / `Bronze`).
- `InteriorPortalActor.{h,cpp}` — Walk-in transition portal for La Boutique, El Dorado Casino, Aurum Vice Mart, and Battle Tower Grand Atrium.
- `DimensionDistanceRules.h` — Zero-dependency pure **C++20** canonical rules kernel (18×18 Pokémon type matrix, stacked `2.25×` Ace S.T.A.B., Distance × Weapon synergy, 5 Battle Dimensions, 3-Lives / Level-0 ban check, capture probability, heat stars, stunt jump payouts, deterministic damage). Directly unit-tested via `npm run test:cpp` alongside `StatusEffectSystem.h` (`65/65` passing under `g++` or macOS Xcode `clang++` with `-std=c++20 -O2 -Wall -Wextra -Werror`).
- `StatusEffectSystem.h` — Zero-dependency pure **C++20** status effect (`Burn`, `Static`, `Frostbite`, `Hex`, `Aegis`), 8-tier Prestige Rank resolver, and tactical AI move-scoring kernel synced with `src/engine/battleEngine.ts`.
- `AchievementSubsystem.{h,cpp}` — `UGameInstanceSubsystem` tracking all **36 canonical achievements**, reward claim delegates, and **8 Prestige Ranks** synced with `DT_Achievements.json`.
- `MatchupCalculatorLibrary.{h,cpp}` — Blueprint function library exposing dual-type multipliers, stacked S.T.A.B., expected damage, and AI move scoring.
- `MotionPhysicsPropActor.{h,cpp}` — UE5 Chaos Physics twin of the WebGL `cannon-es` Motion3D boulevard props with sleep optimization, scatter impulse, and 22-second auto-respawn.
- `PhotoModeComponent.{h,cpp}` — Snapmatic Photo Mode actor component syncing the 5 AurumOS color-grade presets (`None`, `Golden`, `Neon`, `Noir`, `Vivid`).
- `PokemonTypeChartSubsystem.{h,cpp}` — Blueprint-callable `UGameInstanceSubsystem` wrapping the full 18×18 Gen VI–IX type chart.
- `GarageCustomizerComponent.{h,cpp}` — Car's Custom Garage dynamic material tint/underglow & Tier 1–3 tuning multipliers (`Engine`, `Nitro`, `Handling`, `Armor`).
- `WildRiftEncounterActor.{h,cpp}` — Placeable Wild Dimensional Rift encounter spawner with Aurel (`1.0×`) & Sovereign (`1.85×`) Orb capture evaluation.
- `LivingCityTrafficSubsystem.{h,cpp}` — World subsystem tracking anonymous ambient traffic/crowds, 0–5 City Spotlight Heat stars & decay, and stunt-jump payouts.

## Synced DataTables (`Content/DataTables/` — 26 files)
Re-generate anytime from the repo root with:
```bash
npm run export:ue5
```
Exports:
- `DT_Vices.json` & `DT_Vices.csv` (6 core Vices + 3-stage evolutions)
- `DT_Fakemons_Tower.json` & `DT_Fakemons_Tower.csv` (**all 23 Real-Time Battle T.O.W.E.R. Fakémon**)
- `DT_Classes.json` & `DT_Classes.csv` (**all 6 Classes & exact switch items**)
- `DT_Weapons.json` & `DT_Weapons.csv` (**all 17 player-accessible weapons**)
- `DT_TypeChart_18x18.json` & `DT_TypeChart_18x18.csv` (full canonical **18×18 Pokémon Type Effectiveness matrix**)
- `DT_BattleDimensions.json` (5 Battle Dimensions w/ ATK/DEF/Energy mods & sky palettes)
- `DT_WorldStashes.json` (12 Golden Aurel Vault Stashes scaled to Unreal `cm`)
- `DT_WildRifts.json` (6 Wild Dimensional Rifts & species pools)
- `DT_DailyContracts.json` (8 Daily City Contracts from existing canonical NPCs)
- `DT_GaragePaints.json` (Car's Garage paints, underglows & Tier 2–3 costs)
- `DT_Achievements.json` (**36 canonical achievements** & rewards synced with `TrophiesModal`)
- `DT_SpeciesLore.json` (Archival field notes & recommended loadouts for all **29 canonical species**)
- `DT_CityLandmarks.json` (Architectural landmark guide & Snapmatic photo challenges scaled to Unreal `cm`)
- `DT_Wardrobe_LaBoutique.json` (27 outfits including **5 La Boutique T-Shirts**)
- `DT_NPCs.json` (7 City of Gold NPCs)
- `DT_TowerFloors.json` (10 Battle Tower floors)
- `DT_StreetRaceCircuit.json` (Car's 12 checkpoints scaled to Unreal `cm`)
- `DT_PokemonTypes.json` (all 18 Pokémon types + official Pokédex counts: 1,025 / 94 Legendary / 23 Mythical)
- `DT_StudyGuide_Exams.json` (Assessment I & Final Exam quiz answer keys)
- `DT_StudyGuide_Full.json` (full verbatim official Study Guide — Assessment I + Final Exam answer keys, extra topics & the `THE RED HIGHLIGHTED ABOVE IS VERY IMPORTANT.` notice; `STUDY_GUIDE.md` at the repo root is the human-readable source)
- `DT_CustomCharacters_Template.json` (empty slot ready for your next character list)

## How to Open in Unreal Engine 5.4+ (Windows / macOS)
1. Install **Unreal Engine 5.4** (or 5.5) via Epic Games Launcher + **Visual Studio 2022** (`Game development with C++`) on Windows or **Xcode** on macOS.
2. Right-click `BattleTowerUE5.uproject` → **Generate Visual Studio project files**.
3. Open `BattleTowerUE5.sln`, build **Development Editor | Win64**, and launch the Unreal Editor.
4. In the Content Browser, drag the `.json` or `.csv` files from `Content/DataTables/` into `/Game/DataTables/` and pick the matching C++ row struct (`FViceSpeciesRow`, `FTowerClassRow`, `FTowerWeaponRow`, `FWardrobeItemRow`, `FRaceCheckpointRow`).
5. Copy the 14 high-resolution artworks from `../../public/assets/*.jpg` into `/Game/Textures/Portraits/` for UMG dialogue & UI cards.
6. Create `/Game/Maps/L_CityOfGold_Persistent` with `SkyAtmosphere`, `VolumetricCloud`, `DirectionalLight` (warm golden-hour elevation ~14°), and optional Fab/Quixel Megascans palm trees & marble architecture.
