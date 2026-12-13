# Open-Source Art Assets (CC0) — Battle Tower iOS

Everything under `Assets/OpenSource/` is **Creative Commons Zero 1.0** (CC0): usable in commercial builds, no attribution required. We credit anyway — both artists earned it.

Downloaded 2026-12-12. Sandbox network is restricted to GitHub/pypi/npm, so assets were vendored from GitHub CC0 mirrors rather than the artists' own sites (links kept for reference).

## ✅ Vendored — Kenney (www.kenney.nl)

Source: `shorepine/kenney` CC0 mirror via codeload (`main`, SHA-less pin). License: `Kenney/LICENSE.txt` (CC0-1.0, copied into every pack folder).

### 3D (glTF-binary GLB, textures kit-local)
| Pack | Path | ~Models | Use |
|---|---|---|---|
| City Kit (Commercial) | `Kenney/3d/city-commercial/` | 41 | THE VICE DIMENSION & downtown |
| City Kit (Industrial) | `Kenney/3d/city-industrial/` | 26 | VICE MINE 7 / Black Market |
| City Kit (Roads) | `Kenney/3d/city-roads/` | 78 | Anika Speedway Ext. causeway, road grid |
| Car Kit | `Kenney/3d/car/` | 48 vehicles | Supercar rut / traffic |
| Nature Kit | `Kenney/3d/nature/` | ~330 | Golden Plains streaming chunks |

### 2D & Icons (PNG)
| Pack | Path | ~Files | Use |
|---|---|---|---|
| UI Pack (classic) | `Kenney/ui/UI Pack/` | ~1,000 | HUD panels, dialogs, buttons |
| Explosion Pack | `Kenney/2d/Explosion Pack/` | 62 | Muzzle flashes / impacts / jackpot sting |
| Fish Pack | `Kenney/2d/Fish Pack/` | 252 | GONE FISHING district dressing, consumable icons |
| Foliage Sprites | `Kenney/2d/Foliage Sprites/` | 100 | Ground-detail sprites for the plains |
| Emote Pack | `Kenney/2d/Emote Pack/` | 240 | NPC emotes / crowd chatter |
| Generic Items | `Kenney/2d/Generic Items/` | 326 | Inventory/loot icons |
| Game Icons (+ Expansion, Fighter) | `Kenney/icons/` | 932 | Weapon/HUD icons |
| Board Game Icons | `Kenney/icons/Board Game Icons/` | 510 | Casino (Dice/cards) dressing |

## ✅ Vendored — Quaternius (quaternius.com)

Source: `trebeljahr/quaternius-showcase` GitHub mirror, `public/glb/<pack>/` (codeload, `main`, SHA-less pin). **Every pack verified CC0-1.0** — see `Quaternius/LICENSES.md` (pack-by-pack upstream audit, 2026-10-10). ~602 GLBs, 39 MB. Details: `Quaternius/README.md`.

Highlights: `cyberpunk_pack` (Neon-noir Vice Dimension), `buildings_pack_2` (Textured mid-rise), `nature_pack` (Plains palms/broadleaf), `street_pack` (Streetlights, modular streets), `survival_pack` (Crates, flare guns, campfires — PUBG loot), `ships_pack` (Pirate's Cove), `rpg_items_pack` (Loot icons as meshes), `modular_sci_fi(_guns)_pack` (Portal tech & weapon meshes).

## ⏳ Still download-on-Mac (not vendored — hosts unreachable from sandbox)

| Asset | Where | License | Why |
|---|---|---|---|
| ambientCG PBR textures (grass/asphalt/chrome, 1K–2K JPG) | ambientcg.com | CC0 | Grain the continent slab & chrome mats |
| Poly Haven HDRIs (e.g. Potsdamer Platz 1K) | polyhaven.com | CC0 | Sky/IBL if we ever want photoreal lighting |
| OpenGameArt.org CC0-filter finds | opengameart.org | per-asset CC0 only | One-offs; avoid GPL/SA/ND/BY-SA |

## ❌ Deliberately excluded

- KayKit kits (medieval-leaning, redundant), Quaternius characters/animals/dinosaurs/fish/dungeon/medieval/platformer/space/RTS packs (off-theme) — **code stays clean; these are simply not in the repo.**
- `buildings_pack_3` — no upstream license entry in the mirror's LICENSES.md; excluded until verified.
- Roblox/Minecraft/Mojang/PUBG trademarked assets — never, under any license.

## Using the models — INTEGRATED (v6.3, scripted, zero GUI)

SceneKit can't read GLB natively, so the app ships **`OpenSourceOBJ/`** (folder reference in `project.pbxproj`), converted by **`scripts/glb2obj.py`** (trimesh + pygltflib). Scene loads `MDLAsset(url:)` → `SCNNode(mdlObject:)` via `OpenSourceAssets.swift`, which re-pivots each mesh to base-center and places it through `CitySceneController.placeOpenSourceProps()` (62 models → 82 placements, district table in `OpenSourceAssets.swift`). Kenney's shared `colormap.png` is re-injected as `map_Kd` per material; Quaternius keeps its vertex colors. Regenerate with:

    python3 -m venv /tmp/assetvenv && /tmp/assetvenv/bin/pip install trimesh pygltflib
    /tmp/assetvenv/bin/python scripts/glb2obj.py            # curated placement set
    /tmp/assetvenv/bin/python scripts/glb2obj.py --all      # every vendored GLB

All 62 converted models are placed at least once: Gone Fishing carries the hatchback, flare gun, gas can and propane tank next to the tent/bonfire; Poppy Fields adds the fat tree and Tree2; the Anika Ext. approach gets a street slab; the Black Market gains a sagging cable. Higher-fidelity route (not required, still open): Reality Converter → USDZ → `SCNScene`.

## Curated 2D/icon set — INTEGRATED (v6.3)

`OpenSourceUI/` is a ~1.0 MB curated subset copied from Kenney CC0 packs: all Board Game Icons (64px), all white Game Icons (2×), regular explosion sprites, and flat foliage sprites. It is registered as a folder reference and loaded via `ThemeAndHelpers.OpenSourceUIAssets` / `OpenSourceUIIcon`:

- AurumOS Phone grid uses CC0 icons (tower, cart, casino spinner, codex book, film, flag, crown, skull, flask, gear).
- Vice Mart uses CC0 weapon icons (shield/sword/target/dice-sword) and supply icons (flasks, d20, iron, scroll, arrow).
- THE OWNER’s vanish burst uses `regularExplosion04.png` as `SCNParticleSystem.particleImage`.

The raw 2D folders stay in `Kenney/2d` and `Kenney/icons` for future use; only the curated `OpenSourceUI/` subset is copied into the iOS bundle.

## Credits (App Store “Acknowledgements”)

> Art assets: Kenney (www.kenney.nl) and Quaternius (quaternius.com), both under Creative Commons Zero (CC0). No rights reserved.
