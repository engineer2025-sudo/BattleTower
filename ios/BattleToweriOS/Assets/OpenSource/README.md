# Open-Source Art Assets (CC0) — Battle Tower iOS

Everything under `Assets/OpenSource/` is **Creative Commons Zero 1.0** (CC0): usable in commercial builds, no attribution required. We credit anyway — Kenney earned it.

## ✅ Vendored in this repo (downloaded 2026-12-12)

All art below is by **Kenney — www.kenney.nl**, mirrored (authored by Kenney, redistributed CC0) via the `shorepine/kenney` GitHub CC0 mirror (`codeload.github.com/shorepine/kenney/tar.gz`, pinned to `main`, 2026-12-12). License text: `Kenney/LICENSE.txt` (also copied into each pack folder).

| Pack | Path | Contents | Note |
|---|---|---|---|
| City Kit (Commercial) | `Kenney/3d/city-commercial/` | 41 GLB buildings (skyscrapers, shops, awnings, parasols) + `Textures/` | THE VICE DIMENSION & downtown dressing |
| City Kit (Industrial) | `Kenney/3d/city-industrial/` | 26 GLB factories/warehouses/chimneys + `Textures/` | VICE MINE 7 & The Black Market districts |
| City Kit (Roads) | `Kenney/3d/city-roads/` | 78 GLB roads, intersections, construction props + `Textures/` | Anika Speedway Ext. causeway |
| Car Kit | `Kenney/3d/car/` | 46 GLB vehicles (sedan, sports, taxi, police, ambulance, race, tractors) + `Textures/` | Supercar rut replacement / traffic |
| Nature Kit | `Kenney/3d/nature/` | ~330 GLB trees, rocks, cliffs, bushes, crops, paths, bridges, statues + `Textures/` | THE GOLDEN PLAINS streaming chunks |
| UI Pack | `Kenney/ui/UI Pack/` | Classic Kenney UI sprites (PNG) | HUD panels, buttons, dialogs |

GLB model references to kit-local `Textures/*.png` resolve relatively — **keep each kit folder intact, do not move individual models.**

### Using GLB in SceneKit (integration path — not wired yet, by design)

SceneKit does **not** read glTF/GLB natively. Two routes:
1. **Apple Reality Converter** (free, Mac): open GLB → **Export USDZ** → drag into Xcode → `SCNScene(named:)` / `SCNReferenceNode`. Recommended; matches iOS 16+ USDZ runtime.
2. Scripted GLB→DAE conversion (e.g., `pygltflib` + `trimesh`, SceneKit-native Collada) if we ever want CI conversion. Untested here.

Manual step required in code either way: **colliders** (add `SCNPhysicsBody`/trigger volumes per placed model) and **placement** in `CitySceneController`. The GLBs are delivered as raw kits — **they are not yet in the app bundle and not wired into the scene.** App size today is unchanged. Reality Converter runs on the user's Mac; the sandbox cannot reach Kenney/itch.io download portals directly.

## ⏳ Download-on-Mac follow-ups (not vendored — sandbox network is GitHub/pypi/npm only)

| Pack | Where | License | Why |
|---|---|---|---|
| Quaternius **Downtown City MegaKit** (~300 modular city pieces) | itch.io (free) / quaternius.com | CC0 or QAL v1.0 — commercial OK, no credit | Dense skyscraper blocks for the city core |
| Quaternius **Stylized Nature MegaKit** | itch.io (free Standard) / quaternius.com | CC0 or QAL v1.0 | Richer Golden Plains foliage (palms, ferns) |
| **ambientCG** / **Poly Haven** PBR textures (grass, asphalt, chrome, 2K JPG/diffuse+normal) | ambientcg.com / polyhaven.com | CC0, bundling explicitly OK | Graining the continent slab & chrome materials |
| **OpenGameArt.org** CC0-filter results | opengameart.org | Per-asset — CC0 only, avoid GPL/SA/ND/BY-SA | One-off props if needed |

## ❌ Deliberately excluded

- **KayKit** (City Builder Bits, Forest/Dungeon/Adventure) — medieval-leaning; redundant with Kenney + Quaternius for a City-of-Gold/PUBG world.
- Kenney themed **UI Pack variants** (Adventure/Pixel/Sci-fi) — off palette; classic pack only.
- Kenney **2D/icon sprite packs** — nothing in the HUD uses sprites yet; add when HUD redesign lands.
- Kenney **FBX-only skinned character kits** — GLB tree ships static models only.
- **Roblox/Minecraft/Mojang/PUBG trademarked assets** — never, under any license.

## Credits (for App Store “Acknowledgements”)

> Art assets: Kenney (www.kenney.nl) — City Kit (Commercial/Industrial/Roads), Car Kit, Nature Kit, UI Pack. Creative Commons Zero (CC0). No rights reserved.
