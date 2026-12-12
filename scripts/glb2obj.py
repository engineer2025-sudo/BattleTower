#!/usr/bin/env python3
"""
GLB → OBJ+MTL pipeline for SceneKit's Model I/O loader (MDLAsset) — no GUI required.

Why: SceneKit cannot read glTF/GLB natively, but it reads Wavefront OBJ (via Model I/O).
Kenney's shared kit-wide `colormap.png` atlas is re-injected as `map_Kd` (trimesh drops
external image URIs); Quaternius (vertex-colored, no images) keeps its Kd MTL colors.

Usage:
    python3 -m venv /tmp/assetvenv && /tmp/assetvenv/bin/pip install trimesh pygltflib
    /tmp/assetvenv/bin/python scripts/glb2obj.py          # curated v6.3 placement set (default)
    /tmp/assetvenv/bin/python scripts/glb2obj.py --all    # every vendored GLB

Output: ios/BattleToweriOS/Assets/OpenSource/OpenSourceOBJ/<kit>/<model>.{obj,mtl}
Kenney kits additionally get their kit-local Textures/ copied next to the OBJs.
"""
import os, re, shutil, sys, tempfile
from pathlib import Path
import trimesh
from trimesh.exchange import obj as objx

ROOT = Path(__file__).resolve().parent.parent
OS_DIR = ROOT / 'ios/BattleToweriOS/Assets/OpenSource'
OUT_DIR = OS_DIR / 'OpenSourceOBJ'

CURATED = [
    'Kenney/3d/city-commercial/building-skyscraper-a', 'Kenney/3d/city-commercial/building-skyscraper-b',
    'Kenney/3d/city-commercial/building-skyscraper-c', 'Kenney/3d/city-commercial/building-skyscraper-d',
    'Kenney/3d/city-commercial/building-skyscraper-e',
    'Kenney/3d/city-commercial/detail-parasol-a', 'Kenney/3d/city-commercial/detail-parasol-b',
    'Kenney/3d/city-industrial/chimney-basic', 'Kenney/3d/city-industrial/chimney-large',
    'Kenney/3d/city-industrial/building-a', 'Kenney/3d/city-industrial/building-b',
    'Kenney/3d/city-roads/construction-cone', 'Kenney/3d/city-roads/construction-barrier',
    'Kenney/3d/city-roads/light-square', 'Kenney/3d/city-roads/sign-highway', 'Kenney/3d/city-roads/sign-highway-wide',
    'Kenney/3d/car/hatchback-sports', 'Kenney/3d/car/sedan-sports', 'Kenney/3d/car/race',
    'Kenney/3d/nature/tree_palmTall', 'Kenney/3d/nature/tree_palmShort', 'Kenney/3d/nature/tree_oak',
    'Kenney/3d/nature/tree_fat', 'Kenney/3d/nature/rock_largeA', 'Kenney/3d/nature/rock_largeB',
    'Kenney/3d/nature/plant_bush', 'Kenney/3d/nature/mushroom_red',
    'Quaternius/cyberpunk_pack/AC', 'Quaternius/cyberpunk_pack/AC_Side',
    'Quaternius/cyberpunk_pack/Antenna_1', 'Quaternius/cyberpunk_pack/Antenna_2',
    'Quaternius/cyberpunk_pack/Cable_Long', 'Quaternius/cyberpunk_pack/Light_Square',
    'Quaternius/cyberpunk_pack/Lootbox',
    'Quaternius/modular_sci_fi/Props_Crate', 'Quaternius/modular_sci_fi/Props_ContainerFull',
    'Quaternius/modular_sci_fi/Props_Vessel', 'Quaternius/modular_sci_fi/Props_Laser',
    'Quaternius/modular_sci_fi/Props_Teleporter_1', 'Quaternius/modular_sci_fi/Props_Teleporter_2',
    'Quaternius/modular_sci_fi/Props_Computer',
    'Quaternius/ships_pack/Sail_ship', 'Quaternius/ships_pack/Viking_boat',
    'Quaternius/survival_pack/FlareGun', 'Quaternius/survival_pack/Bonfire',
    'Quaternius/survival_pack/Tent', 'Quaternius/survival_pack/GasCan', 'Quaternius/survival_pack/PropaneTank',
    'Quaternius/buildings_pack_2/Building1_Large', 'Quaternius/buildings_pack_2/Building3_Big',
    'Quaternius/nature_pack/PalmTree_1', 'Quaternius/nature_pack/PalmTree_2',
    'Quaternius/nature_pack/PalmTree_3', 'Quaternius/nature_pack/PalmTree_4',
    'Quaternius/nature_pack/CommonTree_2', 'Quaternius/nature_pack/BirchTree_3',
    'Quaternius/street_pack/Streetlight_Single', 'Quaternius/street_pack/Streetlight_Double',
    'Quaternius/street_pack/TrafficLight', 'Quaternius/street_pack/Street_Straight',
    'Quaternius/simple_nature_pack/Tree2', 'Quaternius/simple_nature_pack/Rock2',
]

def kit_texture(kit_src: Path):
    for cand in ('Textures/colormap.png', 'Textures/colormap.jpg', 'colormap.png'):
        p = kit_src / cand
        if p.exists():
            return p
    return None

def convert(rel: str):
    src = OS_DIR / (rel + '.glb')
    kit = Path(rel).parts[-2]          # e.g. city-commercial or cyberpunk_pack
    model = Path(rel).name             # e.g. building-a
    if not src.exists():
        return rel, 'MISSING SOURCE'
    dst_dir = OUT_DIR / kit
    dst_dir.mkdir(parents=True, exist_ok=True)
    scene = trimesh.load(str(src), force='scene')
    obj_text, extras = objx.export_obj(scene, include_texture=True, return_texture=True,
                                       mtl_name=f'{model}.mtl', header='Battle Tower — CC0 OpenSource OBJ (SceneKit)')
    mtl_bytes = extras.get(f'{model}.mtl', b'') if isinstance(extras, dict) else b''
    mtl = mtl_bytes.decode() if isinstance(mtl_bytes, bytes) else str(mtl_bytes)

    tex = kit_texture(src.parent)
    if tex is not None:
        # Kenney-style single shared atlas → force map_Kd per material
        parts = re.split(r'(?=newmtl )', mtl)
        rebuilt = []
        for chunk in parts:
            if not chunk.strip():
                continue
            lines = [l for l in chunk.splitlines() if not l.startswith('map_Kd')]
            lines.append('map_Kd colormap.png')
            rebuilt.append('\n'.join(lines))
        mtl = '\n\n'.join(rebuilt) + '\n'
        shutil.copyfile(tex, dst_dir / 'colormap.png')

    (dst_dir / f'{model}.obj').write_text(obj_text)
    (dst_dir / f'{model}.mtl').write_text(mtl)
    return rel, 'ok'

def main():
    targets = CURATED
    if '--all' in sys.argv:
        targets = []
        for base in (OS_DIR / 'Kenney/3d', OS_DIR / 'Quaternius'):
            targets += [str(p.relative_to(OS_DIR)).replace('\\', '/')[:-4]
                        for p in sorted(base.rglob('*.glb'))]
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    ok = fail = 0
    for rel in targets:
        try:
            _, status = convert(rel)
        except Exception as e:  # noqa: BLE001
            status = f'FAIL: {e!r}'[:120]
        if status == 'ok':
            ok += 1
        else:
            fail += 1
            print('✗', rel, '—', status)
    print(f'\nConverted {ok} models, {fail} failures → {OUT_DIR}')

if __name__ == '__main__':
    main()
