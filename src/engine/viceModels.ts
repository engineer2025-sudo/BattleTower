import * as THREE from 'three';
import { VICE_SPECIES } from '../data/vices';
import { buildFakemonGeometry } from './fakemonModels';
import type { EvolutionStage, FakemonId, ViceId } from '../types/game';

export interface AnimatedViceHandle {
  group: THREE.Group;
  speciesId: ViceId;
  evolutionStage: EvolutionStage;
  orbiters: THREE.Object3D[];
  rings: THREE.Object3D[];
  wings: THREE.Object3D[];
  tail?: THREE.Object3D;
  head?: THREE.Object3D;
  core?: THREE.Object3D;
  body?: THREE.Object3D;
  baseY: number;
  hitFlashMaterials: THREE.MeshStandardMaterial[];
}

export function buildViceModel(
  speciesId: ViceId,
  scale = 1,
  evolutionStage: EvolutionStage = 1
): AnimatedViceHandle {
  const root = new THREE.Group();
  const stageScale = evolutionStage === 3 ? 1.24 : evolutionStage === 2 ? 1.12 : 1.0;
  root.scale.setScalar(scale * stageScale);

  const orbiters: THREE.Object3D[] = [];
  const rings: THREE.Object3D[] = [];
  const wings: THREE.Object3D[] = [];
  const hitFlashMaterials: THREE.MeshStandardMaterial[] = [];

  const track = (m: THREE.MeshStandardMaterial) => {
    hitFlashMaterials.push(m);
    return m;
  };

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  let tail: THREE.Object3D | undefined;
  let head: THREE.Object3D | undefined;
  let core: THREE.Object3D | undefined;
  let baseY = 0;

  if (speciesId === 'solflare') {
    // SOLFLARE — Gilded Sun Lynx-Lion with blazing mane & twin orbiting golden sun corona rings
    const goldMat = track(
      new THREE.MeshStandardMaterial({
        color: '#d99e2b',
        metalness: 0.85,
        roughness: 0.22,
      })
    );
    const darkFurMat = track(
      new THREE.MeshStandardMaterial({
        color: '#231612',
        metalness: 0.35,
        roughness: 0.55,
      })
    );
    const flameMat = track(
      new THREE.MeshStandardMaterial({
        color: '#ff9022',
        emissive: '#ff5d0f',
        emissiveIntensity: 2.1,
        roughness: 0.2,
      })
    );
    const ringMat = track(
      new THREE.MeshStandardMaterial({
        color: '#ffe07d',
        emissive: '#ff9d22',
        emissiveIntensity: 1.9,
        metalness: 0.9,
        roughness: 0.15,
      })
    );

    // Torso
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.72, 10, 18), darkFurMat);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(0, 0.86, 0);
    torso.castShadow = true;
    bodyGroup.add(torso);

    // Gilded chest armor plate
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.41, 18, 14), goldMat);
    chest.scale.set(0.96, 1.05, 0.92);
    chest.position.set(0, 0.92, 0.34);
    chest.castShadow = true;
    bodyGroup.add(chest);

    // Glowing solar chest diamond
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), flameMat);
    gem.position.set(0, 0.96, 0.72);
    bodyGroup.add(gem);
    core = gem;

    // 4 sculpted legs + gold paws
    const legCoords: [number, number][] = [
      [-0.25, 0.38],
      [0.25, 0.38],
      [-0.25, -0.36],
      [0.25, -0.36],
    ];
    legCoords.forEach(([lx, lz]) => {
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.35, 6, 10), goldMat);
      upper.position.set(lx, 0.55, lz);
      upper.castShadow = true;
      bodyGroup.add(upper);

      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.36, 10), darkFurMat);
      lower.position.set(lx, 0.24, lz + (lz > 0 ? 0.03 : -0.02));
      bodyGroup.add(lower);

      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), goldMat);
      paw.scale.set(1, 0.6, 1.35);
      paw.position.set(lx, 0.07, lz + 0.06);
      bodyGroup.add(paw);
    });

    // Head + Mane
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.24, 0.56);
    bodyGroup.add(headGroup);
    head = headGroup;

    const skull = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), goldMat);
    skull.scale.set(0.95, 0.92, 1.15);
    headGroup.add(skull);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.22), goldMat);
    snout.position.set(0, -0.05, 0.25);
    headGroup.add(snout);

    // Glowing ears
    [-0.17, 0.17].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 6), darkFurMat);
      ear.position.set(ex, 0.26, -0.02);
      ear.rotation.z = ex > 0 ? -0.28 : 0.28;
      headGroup.add(ear);
    });

    // Fierce blazing eyes
    [-0.1, 0.1].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), flameMat);
      eye.position.set(ex, 0.05, 0.24);
      headGroup.add(eye);
    });

    // Layered flame mane spikes
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 5), flameMat);
      spike.position.set(Math.cos(a) * 0.29, Math.sin(a) * 0.29 + 0.04, -0.06);
      spike.rotation.z = a - Math.PI / 2;
      spike.rotation.x = -0.35;
      headGroup.add(spike);
    }

    // Twin orbiting solar corona rings
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.032, 10, 48), ringMat);
    ring1.position.set(0, 1.05, 0.12);
    ring1.rotation.x = 0.4;
    ring1.rotation.y = 0.25;
    bodyGroup.add(ring1);
    rings.push(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.02, 8, 40), flameMat);
    ring2.position.set(0, 1.05, 0.12);
    ring2.rotation.x = -0.7;
    bodyGroup.add(ring2);
    rings.push(ring2);

    // Ember tail
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 0.92, -0.56);
    const tailSeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.85, 8), goldMat);
    tailSeg.rotation.x = -1.1;
    tailSeg.position.set(0, 0.22, -0.36);
    tailGroup.add(tailSeg);
    const tailFlame = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.38, 6), flameMat);
    tailFlame.position.set(0, 0.48, -0.78);
    tailFlame.rotation.x = -0.7;
    tailGroup.add(tailFlame);
    bodyGroup.add(tailGroup);
    tail = tailGroup;

    // Floating ember sparks
    for (let i = 0; i < 6; i++) {
      const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), flameMat);
      spark.userData = { angle: (i / 6) * Math.PI * 2, radius: 0.95, y: 0.95 + (i % 3) * 0.24, speed: 1.5 };
      root.add(spark);
      orbiters.push(spark);
    }
  } else if (speciesId === 'voltgeist') {
    // VOLTGEIST — Cyber Electric Storm Raptor-Fox
    const armorMat = track(
      new THREE.MeshStandardMaterial({
        color: '#172542',
        metalness: 0.88,
        roughness: 0.2,
      })
    );
    const goldTrim = track(
      new THREE.MeshStandardMaterial({
        color: '#e5bc54',
        metalness: 0.92,
        roughness: 0.18,
      })
    );
    const neonMat = track(
      new THREE.MeshStandardMaterial({
        color: '#7efaff',
        emissive: '#00e5ff',
        emissiveIntensity: 2.3,
        roughness: 0.1,
      })
    );

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.74, 8, 12), armorMat);
    torso.rotation.x = Math.PI / 2 - 0.15;
    torso.position.set(0, 0.82, 0);
    torso.castShadow = true;
    bodyGroup.add(torso);

    // Shoulder gold plates
    [-0.28, 0.28].forEach((sx) => {
      const pad = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), goldTrim);
      pad.scale.set(0.7, 1.0, 1.4);
      pad.position.set(sx, 0.95, 0.28);
      bodyGroup.add(pad);
    });

    // Agile cyber legs
    const legs: [number, number][] = [
      [-0.24, 0.38],
      [0.24, 0.38],
      [-0.25, -0.34],
      [0.25, -0.34],
    ];
    legs.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.13), armorMat);
      leg.position.set(lx, 0.42, lz);
      leg.rotation.x = lz > 0 ? 0.16 : -0.18;
      bodyGroup.add(leg);
      const knee = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.16), neonMat);
      knee.position.set(lx, 0.44, lz + 0.04);
      bodyGroup.add(knee);
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 4), goldTrim);
      claw.rotation.x = Math.PI / 2;
      claw.position.set(lx, 0.06, lz + 0.1);
      bodyGroup.add(claw);
    });

    // Angular Fox-Raptor head + plasma ears
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.18, 0.56);
    bodyGroup.add(headGroup);
    head = headGroup;

    const headMesh = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.58, 5), armorMat);
    headMesh.rotation.x = Math.PI / 2 + 0.1;
    headGroup.add(headMesh);

    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.34), goldTrim);
    crest.position.set(0, 0.13, -0.05);
    headGroup.add(crest);

    // Tall neon plasma ears
    [-0.14, 0.14].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.46, 4), neonMat);
      ear.position.set(ex, 0.34, -0.1);
      ear.rotation.z = ex > 0 ? -0.25 : 0.25;
      ear.rotation.x = -0.22;
      headGroup.add(ear);
    });

    [-0.1, 0.1].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.06), neonMat);
      eye.position.set(ex, 0.04, 0.14);
      eye.rotation.z = ex > 0 ? 0.3 : -0.3;
      headGroup.add(eye);
    });

    // Floating twin dorsal energy wing-blades
    [-0.36, 0.36].forEach((wx, idx) => {
      const wing = new THREE.Group();
      wing.position.set(wx, 1.32, -0.06);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.88, 0.22), armorMat);
      blade.rotation.x = -0.45;
      blade.rotation.z = idx === 0 ? 0.35 : -0.35;
      wing.add(blade);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.82, 0.09), neonMat);
      edge.position.set(0, 0.05, 0.12);
      edge.rotation.x = -0.45;
      edge.rotation.z = idx === 0 ? 0.35 : -0.35;
      wing.add(edge);
      bodyGroup.add(wing);
      wings.push(wing);
    });

    // Segmented lightning tail
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 0.82, -0.52);
    for (let i = 0; i < 4; i++) {
      const seg = new THREE.Mesh(
        new THREE.BoxGeometry(0.11 - i * 0.015, 0.11 - i * 0.015, 0.24),
        i % 2 === 0 ? armorMat : neonMat
      );
      seg.position.set(0, i * 0.1, -0.16 - i * 0.2);
      seg.rotation.x = 0.4;
      tailGroup.add(seg);
    }
    bodyGroup.add(tailGroup);
    tail = tailGroup;

    // Electric arcs orbiters
    for (let i = 0; i < 5; i++) {
      const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), neonMat);
      node.userData = { angle: (i / 5) * Math.PI * 2, radius: 0.88, y: 1.05, speed: 2.8 };
      root.add(node);
      orbiters.push(node);
    }
  } else if (speciesId === 'mirelux') {
    // MIRELUX — Pearl & Sapphire Coiled Sea-Serpent Leviathan
    baseY = 0.32;
    const pearlMat = track(
      new THREE.MeshStandardMaterial({
        color: '#e8f1f8',
        metalness: 0.42,
        roughness: 0.16,
      })
    );
    const sapphireMat = track(
      new THREE.MeshStandardMaterial({
        color: '#1d4ed8',
        metalness: 0.72,
        roughness: 0.15,
      })
    );
    const finMat = track(
      new THREE.MeshStandardMaterial({
        color: '#4ef8e8',
        emissive: '#08b8d6',
        emissiveIntensity: 1.75,
        transparent: true,
        opacity: 0.88,
        roughness: 0.15,
        side: THREE.DoubleSide,
      })
    );
    const goldMat = track(
      new THREE.MeshStandardMaterial({
        color: '#f4cf6a',
        metalness: 0.92,
        roughness: 0.2,
      })
    );

    // Graceful helical serpent body
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const a = t * Math.PI * 2.15;
      pts.push(
        new THREE.Vector3(
          Math.sin(a) * (0.58 * (1 - t * 0.32)),
          0.18 + t * 1.35,
          Math.cos(a) * (0.45 * (1 - t * 0.28))
        )
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 44, 0.17, 12, false), pearlMat);
    tube.castShadow = true;
    bodyGroup.add(tube);

    // Sapphire belly gems & gold spine rings along body
    for (let i = 2; i < 19; i += 2) {
      const p = curve.getPoint(i / 20);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.022, 6, 16), i % 4 === 0 ? goldMat : sapphireMat);
      ring.position.copy(p);
      ring.rotation.x = Math.PI / 2;
      bodyGroup.add(ring);
    }

    // Translucent aqua ribbon fins
    [0.25, 0.52, 0.76].forEach((t, idx) => {
      const p = curve.getPoint(t);
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.56, 3), finMat);
      fin.position.set(p.x + (idx % 2 === 0 ? 0.28 : -0.28), p.y + 0.05, p.z);
      fin.rotation.z = idx % 2 === 0 ? -1.1 : 1.1;
      bodyGroup.add(fin);
      wings.push(fin);
    });

    // Regal dragonling head
    const headPos = curve.getPoint(1);
    const headGroup = new THREE.Group();
    headGroup.position.copy(headPos);
    bodyGroup.add(headGroup);
    head = headGroup;

    const skull = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.52, 6), pearlMat);
    skull.rotation.x = Math.PI / 2;
    skull.position.z = 0.14;
    headGroup.add(skull);

    // Crown horns + crest fin
    [-0.12, 0.12].forEach((hx) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.34, 6), sapphireMat);
      horn.position.set(hx, 0.2, -0.08);
      horn.rotation.x = -0.5;
      horn.rotation.z = hx > 0 ? -0.35 : 0.35;
      headGroup.add(horn);
    });

    const crestFin = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 4), finMat);
    crestFin.position.set(0, 0.18, -0.18);
    crestFin.rotation.x = -0.85;
    headGroup.add(crestFin);

    [-0.1, 0.1].forEach((ex) => {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 8, 8),
        track(
          new THREE.MeshStandardMaterial({
            color: '#60a5fa',
            emissive: '#2563eb',
            emissiveIntensity: 2.5,
          })
        )
      );
      eye.position.set(ex, 0.04, 0.18);
      headGroup.add(eye);
    });

    // Orbiting suspended crystal water jewels
    for (let i = 0; i < 8; i++) {
      const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 1), i % 3 === 0 ? goldMat : finMat);
      drop.userData = {
        angle: (i / 8) * Math.PI * 2,
        radius: 0.78 + (i % 2) * 0.18,
        y: 0.45 + (i % 4) * 0.32,
        speed: 1.2 + (i % 2) * 0.4,
      };
      root.add(drop);
      orbiters.push(drop);
    }
  } else if (speciesId === 'verdantix') {
    // VERDANTIX — Sculpted Jade & Ivory Lotus Stag Sovereign
    const ivoryMat = track(
      new THREE.MeshStandardMaterial({
        color: '#f0ecdf',
        metalness: 0.22,
        roughness: 0.24,
      })
    );
    const jadeMat = track(
      new THREE.MeshStandardMaterial({
        color: '#0d7a51',
        metalness: 0.48,
        roughness: 0.22,
      })
    );
    const brassMat = track(
      new THREE.MeshStandardMaterial({
        color: '#d9a93c',
        metalness: 0.9,
        roughness: 0.2,
      })
    );
    const lotusMat = track(
      new THREE.MeshStandardMaterial({
        color: '#ffe878',
        emissive: '#f5b81d',
        emissiveIntensity: 2.0,
        roughness: 0.2,
      })
    );
    const emeraldGlow = track(
      new THREE.MeshStandardMaterial({
        color: '#6ee7b7',
        emissive: '#10b981',
        emissiveIntensity: 2.2,
      })
    );

    // Graceful stag torso
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.68, 8, 16), ivoryMat);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(0, 0.96, 0);
    torso.castShadow = true;
    bodyGroup.add(torso);

    // Emerald floral saddle / chest armor
    const chestArmor = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), jadeMat);
    chestArmor.scale.set(0.95, 1.08, 0.9);
    chestArmor.position.set(0, 1.02, 0.28);
    bodyGroup.add(chestArmor);

    // Slender gold-hooved legs
    const legPos: [number, number][] = [
      [-0.2, 0.32],
      [0.2, 0.32],
      [-0.2, -0.32],
      [0.2, -0.32],
    ];
    legPos.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.048, 0.88, 10), lx > 0 ? ivoryMat : jadeMat);
      leg.position.set(lx, 0.48, lz);
      leg.castShadow = true;
      bodyGroup.add(leg);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.015, 6, 12), brassMat);
      band.position.set(lx, 0.56, lz);
      band.rotation.x = Math.PI / 2;
      bodyGroup.add(band);
      const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.1, 8), brassMat);
      hoof.position.set(lx, 0.05, lz);
      bodyGroup.add(hoof);
    });

    // Noble neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.21, 0.55, 12), ivoryMat);
    neck.position.set(0, 1.32, 0.36);
    neck.rotation.x = 0.24;
    bodyGroup.add(neck);

    // Head + Branching Gilded Antlers w/ Blooming Lotuses
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.62, 0.44);
    bodyGroup.add(headGroup);
    head = headGroup;

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), ivoryMat);
    skull.scale.set(0.9, 0.92, 1.3);
    headGroup.add(skull);

    const brow = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), emeraldGlow);
    brow.position.set(0, 0.14, 0.14);
    headGroup.add(brow);

    [-0.09, 0.09].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), emeraldGlow);
      eye.position.set(ex, 0.03, 0.19);
      headGroup.add(eye);
    });

    // Branching golden antlers
    [-1, 1].forEach((side) => {
      const main = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.038, 0.78, 8), brassMat);
      main.position.set(side * 0.26, 0.46, -0.02);
      main.rotation.z = -side * 0.52;
      headGroup.add(main);

      const branch1 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, 0.46, 6), brassMat);
      branch1.position.set(side * 0.52, 0.68, -0.02);
      branch1.rotation.z = -side * 0.18;
      headGroup.add(branch1);

      const branch2 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.38, 6), brassMat);
      branch2.position.set(side * 0.36, 0.72, 0.05);
      branch2.rotation.z = side * 0.38;
      headGroup.add(branch2);

      // Luminous golden lotus blossoms perched on the antlers
      [
        [side * 0.2, 0.36, 0.04],
        [side * 0.56, 0.88, -0.02],
        [side * 0.28, 0.88, 0.08],
      ].forEach(([bx, by, bz]) => {
        const flower = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), lotusMat);
        flower.scale.set(1.2, 0.75, 1.2);
        flower.position.set(bx, by, bz);
        headGroup.add(flower);
      });
    });

    // Floating amber pollen particles
    for (let i = 0; i < 7; i++) {
      const pollen = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), i % 2 === 0 ? lotusMat : emeraldGlow);
      pollen.userData = {
        angle: (i / 7) * Math.PI * 2,
        radius: 0.78,
        y: 1.2 + (i % 3) * 0.42,
        speed: 0.9,
      };
      root.add(pollen);
      orbiters.push(pollen);
    }
  } else if (speciesId === 'umbravex') {
    // UMBRAVEX — Velvet Shadow Phantom Panther w/ Shattered Amethyst Halo
    const obsidianMat = track(
      new THREE.MeshStandardMaterial({
        color: '#151020',
        metalness: 0.45,
        roughness: 0.32,
      })
    );
    const roseGold = track(
      new THREE.MeshStandardMaterial({
        color: '#e6a38a',
        metalness: 0.9,
        roughness: 0.18,
      })
    );
    const violetGlow = track(
      new THREE.MeshStandardMaterial({
        color: '#f0abfc',
        emissive: '#c026d3',
        emissiveIntensity: 2.3,
        roughness: 0.15,
      })
    );

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.84, 10, 16), obsidianMat);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(0, 0.78, 0);
    torso.castShadow = true;
    bodyGroup.add(torso);

    // Rose-gold constellation spine gems
    for (let i = 0; i < 4; i++) {
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), i % 2 === 0 ? violetGlow : roseGold);
      gem.position.set(0, 1.09, 0.3 - i * 0.22);
      bodyGroup.add(gem);
    }

    // Panther legs
    const lp: [number, number][] = [
      [-0.22, 0.4],
      [0.22, 0.4],
      [-0.22, -0.38],
      [0.22, -0.38],
    ];
    lp.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.56, 6, 10), obsidianMat);
      leg.position.set(lx, 0.4, lz);
      bodyGroup.add(leg);
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 6, 12), roseGold);
      cuff.position.set(lx, 0.2, lz);
      cuff.rotation.x = Math.PI / 2;
      bodyGroup.add(cuff);
    });

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.12, 0.56);
    bodyGroup.add(headGroup);
    head = headGroup;

    const skull = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), obsidianMat);
    skull.scale.set(0.95, 0.88, 1.2);
    headGroup.add(skull);

    [-0.14, 0.14].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.2, 5), obsidianMat);
      ear.position.set(ex, 0.22, -0.04);
      headGroup.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), violetGlow);
      eye.scale.set(1.3, 0.65, 0.8);
      eye.position.set(ex * 0.72, 0.03, 0.22);
      headGroup.add(eye);
    });

    // Floating shattered amethyst halo ring
    const haloGroup = new THREE.Group();
    haloGroup.position.set(0, 0.46, -0.06);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), violetGlow);
      shard.scale.set(0.7, 1.4, 0.5);
      shard.position.set(Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34);
      shard.rotation.y = -a;
      haloGroup.add(shard);
    }
    headGroup.add(haloGroup);
    rings.push(haloGroup);

    // Shadow crescent ring around body
    const bodyRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.022, 8, 36), roseGold);
    bodyRing.position.set(0, 0.88, 0);
    bodyRing.rotation.x = 1.25;
    bodyGroup.add(bodyRing);
    rings.push(bodyRing);

    // Whip tail
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 0.82, -0.54);
    const tMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.055, 0.95, 8), obsidianMat);
    tMesh.rotation.x = -1.0;
    tMesh.position.set(0, 0.25, -0.4);
    tailGroup.add(tMesh);
    const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), violetGlow);
    tip.position.set(0, 0.52, -0.82);
    tailGroup.add(tip);
    bodyGroup.add(tailGroup);
    tail = tailGroup;

    for (let i = 0; i < 6; i++) {
      const wisp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), violetGlow);
      wisp.userData = { angle: (i / 6) * Math.PI * 2, radius: 0.92, y: 0.72 + (i % 3) * 0.28, speed: -1.8 };
      root.add(wisp);
      orbiters.push(wisp);
    }
  } else if (speciesId === 'ferrumax') {
    // FERRUMAX — 24K Gilt Steel Armored Scarab Guardian Titan
    baseY = 0.22;
    const goldMat = track(
      new THREE.MeshStandardMaterial({
        color: '#f0c14b',
        metalness: 0.95,
        roughness: 0.14,
      })
    );
    const ceramicMat = track(
      new THREE.MeshStandardMaterial({
        color: '#f2efe6',
        metalness: 0.25,
        roughness: 0.18,
      })
    );
    const titaniumMat = track(
      new THREE.MeshStandardMaterial({
        color: '#323540',
        metalness: 0.88,
        roughness: 0.26,
      })
    );
    const coreMat = track(
      new THREE.MeshStandardMaterial({
        color: '#fff2b2',
        emissive: '#ffaa1d',
        emissiveIntensity: 2.5,
        roughness: 0.1,
      })
    );

    // Armored hexagonal chassis
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.44, 0.88, 6), ceramicMat);
    hull.position.set(0, 0.95, 0);
    hull.castShadow = true;
    bodyGroup.add(hull);

    // 24K shoulder pauldron carapace
    const crownCap = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.56, 0.28, 6), goldMat);
    crownCap.position.set(0, 1.38, 0);
    bodyGroup.add(crownCap);

    // Glowing spinning turbine chest core
    const turbineGroup = new THREE.Group();
    turbineGroup.position.set(0, 0.98, 0.52);
    const coreBall = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 14), coreMat);
    turbineGroup.add(coreBall);
    const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 8, 6), goldMat);
    turbineGroup.add(coreRing);
    bodyGroup.add(turbineGroup);
    core = turbineGroup;

    // Scarab helm head
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.56, 0.16);
    const helm = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), titaniumMat);
    headGroup.add(helm);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.14), coreMat);
    visor.position.set(0, 0.02, 0.2);
    headGroup.add(visor);
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 4), goldMat);
    horn.position.set(0, 0.24, 0.14);
    horn.rotation.x = 0.45;
    headGroup.add(horn);
    bodyGroup.add(headGroup);
    head = headGroup;

    // 4 heavy mechanical hover-struts
    [-0.45, 0.45].forEach((sx) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.65, 0.3), goldMat);
      arm.position.set(sx * 1.25, 0.92, 0.08);
      arm.rotation.z = sx > 0 ? -0.18 : 0.18;
      bodyGroup.add(arm);
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.48, 6), titaniumMat);
      lower.position.set(sx * 0.72, 0.28, 0);
      bodyGroup.add(lower);
    });

    // Twin gilded scarab carapace wings
    [-0.42, 0.42].forEach((wx, i) => {
      const wg = new THREE.Group();
      wg.position.set(wx, 1.28, -0.35);
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.85, 0.1), goldMat);
      plate.rotation.z = i === 0 ? 0.32 : -0.32;
      plate.rotation.y = i === 0 ? -0.35 : 0.35;
      wg.add(plate);
      bodyGroup.add(wg);
      wings.push(wg);
    });

    // Orbiting hexagonal 24K shield drones
    for (let i = 0; i < 4; i++) {
      const drone = new THREE.Group();
      const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 6), goldMat);
      hex.rotation.x = Math.PI / 2;
      drone.add(hex);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), coreMat);
      drone.add(dot);
      drone.userData = { angle: (i / 4) * Math.PI * 2, radius: 1.05, y: 1.04, speed: 1.15 };
      root.add(drone);
      orbiters.push(drone);
    }

    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.03, 8, 6), coreMat);
    baseRing.position.set(0, 0.06, 0);
    baseRing.rotation.x = Math.PI / 2;
    bodyGroup.add(baseRing);
    rings.push(baseRing);
  } else {
    // ALL 23 CANONICAL REAL-TIME BATTLE T.O.W.E.R. FAKÉMON
    baseY = 0.08;
    buildFakemonGeometry(speciesId as FakemonId, {
      root,
      bodyGroup,
      orbiters,
      rings,
      wings,
      track,
    });
  }

  // === EVOLUTION STAGE II (ASCENDED) & STAGE III (SOVEREIGN APEX) 3D UPGRADES ===
  if (evolutionStage >= 2) {
    const sp = VICE_SPECIES[speciesId];
    const evoGoldMat = track(
      new THREE.MeshStandardMaterial({
        color: '#ffe07d',
        emissive: '#c98b16',
        emissiveIntensity: evolutionStage === 3 ? 0.95 : 0.5,
        metalness: 0.96,
        roughness: 0.12,
      })
    );
    const evoGlowMat = track(
      new THREE.MeshStandardMaterial({
        color: sp.accentColor,
        emissive: sp.emissiveColor,
        emissiveIntensity: evolutionStage === 3 ? 2.8 : 2.1,
        roughness: 0.1,
      })
    );

    // Stage 2: Sculpted back-mounted radiant Art-Deco astrolabe halo ring + 4 floating crystal pylons
    const ascHalo = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.036, 10, 48), evoGoldMat);
    ascHalo.position.set(0, 1.32, -0.32);
    bodyGroup.add(ascHalo);
    rings.push(ascHalo);

    const ascGroundRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.022, 8, 40),
      evoGlowMat
    );
    ascGroundRing.rotation.x = Math.PI / 2;
    ascGroundRing.position.set(0, 0.08, 0);
    root.add(ascGroundRing);
    rings.push(ascGroundRing);

    for (let i = 0; i < 4; i++) {
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), i % 2 === 0 ? evoGoldMat : evoGlowMat);
      shard.scale.set(0.65, 1.85, 0.65);
      shard.userData = {
        angle: (i / 4) * Math.PI * 2 + 0.4,
        radius: 1.18,
        y: 1.32,
        speed: -1.55,
      };
      root.add(shard);
      orbiters.push(shard);
    }

    // Stage 3 (Sovereign Apex): Floating 24K royal crown, dual counter-rotating celestial rings & sculpted glowing energy wings!
    if (evolutionStage === 3) {
      const crownY = speciesId === 'verdantix' ? 2.55 : speciesId === 'mirelux' ? 2.18 : 2.08;
      const sovCrown = new THREE.Group();
      sovCrown.position.set(0, crownY, 0.18);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.032, 8, 24), evoGoldMat);
      band.rotation.x = Math.PI / 2;
      sovCrown.add(band);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.19, 4), i % 2 === 0 ? evoGlowMat : evoGoldMat);
        spire.position.set(Math.cos(a) * 0.25, 0.11, Math.sin(a) * 0.25);
        sovCrown.add(spire);
      }
      bodyGroup.add(sovCrown);
      rings.push(sovCrown);

      // Outer giant elemental aura ring behind shoulders
      const outerHalo = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.028, 10, 56), evoGlowMat);
      outerHalo.position.set(0, 1.36, -0.44);
      bodyGroup.add(outerHalo);
      rings.push(outerHalo);

      // Twin sculpted celestial wing-fans (3 layered blades per side!)
      [-1, 1].forEach((side) => {
        const wingFan = new THREE.Group();
        wingFan.position.set(side * 0.42, 1.24, -0.34);
        [0, 1, 2].forEach((bIdx) => {
          const len = 1.15 - bIdx * 0.22;
          const feather = new THREE.Mesh(
            new THREE.BoxGeometry(len, 0.13, 0.045),
            bIdx === 1 ? evoGlowMat : evoGoldMat
          );
          feather.position.set(side * (0.48 + len * 0.34), 0.36 - bIdx * 0.28, -bIdx * 0.06);
          feather.rotation.z = side * (0.45 - bIdx * 0.26);
          feather.rotation.y = -side * 0.28;
          wingFan.add(feather);
        });
        bodyGroup.add(wingFan);
        wings.push(wingFan);
      });

      // Extra sovereign stardust orbiters
      for (let i = 0; i < 6; i++) {
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), evoGlowMat);
        star.userData = {
          angle: (i / 6) * Math.PI * 2,
          radius: 1.48,
          y: 0.75 + (i % 3) * 0.55,
          speed: 2.2,
        };
        root.add(star);
        orbiters.push(star);
      }
    }
  }

  return {
    group: root,
    speciesId,
    evolutionStage,
    orbiters,
    rings,
    wings,
    tail,
    head,
    core,
    body: bodyGroup,
    baseY,
    hitFlashMaterials,
  };
}

export function animateVice(handle: AnimatedViceHandle, t: number, speedMult = 1) {
  const s = t * speedMult;
  if (handle.body) {
    const hoverAmp =
      handle.speciesId === 'mirelux' || handle.speciesId === 'ferrumax' ? 0.12 : 0.045;
    handle.body.position.y = handle.baseY + Math.sin(s * 2.4) * hoverAmp;
    handle.body.rotation.z = Math.sin(s * 1.4) * 0.025;
  }
  if (handle.head) {
    handle.head.rotation.y = Math.sin(s * 1.5) * 0.12;
    handle.head.rotation.x = Math.sin(s * 2.1) * 0.05;
  }
  if (handle.tail) {
    handle.tail.rotation.y = Math.sin(s * 3.8) * 0.28;
  }
  if (handle.core) {
    handle.core.rotation.z = s * 2.6;
    handle.core.rotation.y = s * 1.8;
  }
  handle.rings.forEach((r, i) => {
    r.rotation.z += 0.014 * (i % 2 === 0 ? 1 : -1) * speedMult;
    r.rotation.y += 0.01 * (i % 2 === 0 ? 1 : -1.2) * speedMult;
  });
  handle.wings.forEach((w, i) => {
    const sign = i % 2 === 0 ? 1 : -1;
    w.rotation.y = Math.sin(s * 3.2) * 0.16 * sign;
  });
  handle.orbiters.forEach((o) => {
    const { angle, radius, y, speed } = o.userData as {
      angle: number;
      radius: number;
      y: number;
      speed: number;
    };
    const a = angle + s * speed;
    o.position.set(Math.cos(a) * radius, y + Math.sin(a * 2) * 0.1, Math.sin(a) * radius);
    o.rotation.y = -a;
  });
}
