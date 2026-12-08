import * as THREE from 'three';
import type { TimeOfDay } from '../types/game';
import { createSoftGlowTexture } from './textures';

export interface AtmosphereExtrasHandle {
  root: THREE.Group;
  setTimeOfDay: (tod: TimeOfDay) => void;
  update: (t: number, dt: number) => void;
  dispose: () => void;
}

interface Searchlight {
  pivot: THREE.Group;
  baseYaw: number;
  speed: number;
  amp: number;
  phase: number;
}

interface CoastalBird {
  group: THREE.Group;
  leftWing: THREE.Object3D;
  rightWing: THREE.Object3D;
  orbitX: number;
  orbitZ: number;
  radius: number;
  height: number;
  speed: number;
  phase: number;
}

interface FountainArcDrop {
  mesh: THREE.Mesh;
  angle: number;
  progress: number;
  speed: number;
  reach: number;
  peak: number;
}

/**
 * Adds living architectural polish & luxury coastal ambiance to the City of Gold
 * without raising overall scene brightness or causing HDR bloom blowout:
 *  - Soft distant rooftop skyline searchlights (auto-dimmed at noon)
 *  - Floating holographic brass/cyan crest rings crowning major POIs
 *  - Soaring animated coastal bird flocks over the South Marina ocean
 *  - Raised Art-Deco obsidian & brass sidewalk planters w/ sculpted emerald hedges
 *  - Curving luminous fountain water jet arcs in Aurelia Fountain Plaza
 *  - Subtle warm downward streetlamp ground reflection pools
 */
export function buildAtmosphereExtras(): AtmosphereExtrasHandle {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  // === 1. DISTANT ROOFTOP SKYLINE SEARCHLIGHTS (subtle calibrated beams) ===
  const searchlights: Searchlight[] = [];
  const beamGeo = trackGeo(new THREE.CylinderGeometry(2.8, 0.28, 72, 12, 1, true));
  beamGeo.translate(0, 36, 0);
  const beamMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#e6b85c',
      transparent: true,
      opacity: 0.016,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const beamCoolMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#5ec9e6',
      transparent: true,
      opacity: 0.014,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );

  const lightSpots: [number, number, number, boolean, number][] = [
    [-44, 24, -48, false, 0.3],
    [44, 26, -48, true, 1.8],
    [39, 14, -10, true, 3.1],
    [-39, 13, -10, false, 4.4],
  ];
  lightSpots.forEach(([x, y, z, cool, phase], idx) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    const cone = new THREE.Mesh(beamGeo, cool ? beamCoolMat : beamMat);
    cone.rotation.z = 0.24;
    pivot.add(cone);
    root.add(pivot);
    searchlights.push({
      pivot,
      baseYaw: idx * 1.4,
      speed: 0.28 + (idx % 2) * 0.11,
      amp: 0.52,
      phase,
    });
  });

  // === 2. HOLOGRAPHIC DISTRICT CREST RINGS ===
  const holoRings: { mesh: THREE.Mesh; baseY: number; speed: number; phase: number }[] = [];
  const crestConfigs: [number, number, number, number, string][] = [
    [0, 62, -51, 9.2, '#e5b34c'], // Battle Tower Crown
    [-39, 18.5, -10, 4.6, '#d9b573'], // La Boutique
    [39, 19.2, -10, 5.1, '#e84890'], // El Dorado Casino
    [-39, 14.5, -35, 3.8, '#38c793'], // Aurum Vice Mart
  ];
  crestConfigs.forEach(([x, y, z, rad, hex], i) => {
    const rGeo = trackGeo(new THREE.TorusGeometry(rad, 0.09, 8, 48));
    const rMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );
    const mesh = new THREE.Mesh(rGeo, rMat);
    mesh.position.set(x, y, z);
    mesh.rotation.x = Math.PI / 2 + 0.08 * (i % 2 === 0 ? 1 : -1);
    root.add(mesh);
    holoRings.push({ mesh, baseY: y, speed: 0.38 + i * 0.07, phase: i * 1.5 });
  });

  // === 3. SOARING COASTAL BIRD FLOCK OVER THE MARINA OCEAN ===
  const birds: CoastalBird[] = [];
  const bodyGeo = trackGeo(new THREE.ConeGeometry(0.11, 0.56, 5));
  bodyGeo.rotateX(Math.PI / 2);
  const wingGeo = trackGeo(new THREE.BoxGeometry(0.68, 0.03, 0.22));
  const birdMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#d9d3c7', roughness: 0.75, metalness: 0.05 })
  );

  for (let i = 0; i < 10; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, birdMat);
    const lPivot = new THREE.Group();
    const lw = new THREE.Mesh(wingGeo, birdMat);
    lw.position.x = -0.34;
    lPivot.add(lw);
    const rPivot = new THREE.Group();
    const rw = new THREE.Mesh(wingGeo, birdMat);
    rw.position.x = 0.34;
    rPivot.add(rw);
    g.add(body, lPivot, rPivot);
    root.add(g);

    const flockIdx = i < 5 ? 0 : 1;
    birds.push({
      group: g,
      leftWing: lPivot,
      rightWing: rPivot,
      orbitX: flockIdx === 0 ? -26 : 28,
      orbitZ: 74 + (i % 3) * 8,
      radius: 14 + (i % 5) * 3.8,
      height: 11 + (i % 4) * 2.6,
      speed: 0.28 + (i % 3) * 0.045,
      phase: i * 1.15,
    });
  }

  // === 4. RAISED ART-DECO BOULEVARD PLANTER BOXES ===
  const stoneMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#211d2b', roughness: 0.55, metalness: 0.24 })
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#b88628', roughness: 0.3, metalness: 0.84 })
  );
  const hedgeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#1b4d38', roughness: 0.82, metalness: 0.02 })
  );
  const bloomMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#d49a38', roughness: 0.65, metalness: 0.08 })
  );

  const boxGeo = trackGeo(new THREE.BoxGeometry(1.35, 0.56, 3.6));
  const rimGeo = trackGeo(new THREE.BoxGeometry(1.44, 0.08, 3.68));
  const hedgeGeo = trackGeo(new THREE.BoxGeometry(1.06, 0.52, 3.25));
  const budGeo = trackGeo(new THREE.SphereGeometry(0.11, 6, 5));

  const planterZ = [-42, -26, -2, 10, 34];
  [-21.2, 21.2].forEach((px) => {
    planterZ.forEach((pz) => {
      const pGroup = new THREE.Group();
      pGroup.position.set(px, 0.16, pz);
      const base = new THREE.Mesh(boxGeo, stoneMat);
      base.position.y = 0.28;
      base.castShadow = true;
      base.receiveShadow = true;
      const rim = new THREE.Mesh(rimGeo, brassMat);
      rim.position.y = 0.56;
      const hedge = new THREE.Mesh(hedgeGeo, hedgeMat);
      hedge.position.y = 0.72;
      hedge.castShadow = true;
      pGroup.add(base, rim, hedge);
      for (let b = -1; b <= 1; b++) {
        const bud = new THREE.Mesh(budGeo, bloomMat);
        bud.position.set(0, 1.0, b * 0.95);
        pGroup.add(bud);
      }
      root.add(pGroup);
    });
  });

  // === 5. CURVING CENTRAL FOUNTAIN WATER JET ARCS ===
  const arcDrops: FountainArcDrop[] = [];
  const dropGeo = trackGeo(new THREE.SphereGeometry(0.085, 6, 5));
  const dropMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#9eeaf7',
      emissive: '#1e8aa3',
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.72,
      roughness: 0.12,
    })
  );
  const jetCount = 8;
  const dropsPerJet = 4;
  for (let j = 0; j < jetCount; j++) {
    const angle = (j / jetCount) * Math.PI * 2;
    for (let d = 0; d < dropsPerJet; d++) {
      const mesh = new THREE.Mesh(dropGeo, dropMat);
      root.add(mesh);
      arcDrops.push({
        mesh,
        angle,
        progress: d / dropsPerJet,
        speed: 0.92,
        reach: 3.15,
        peak: 2.35,
      });
    }
  }

  // === 6. SUBTLE WARM DOWNWARD STREETLAMP GROUND POOLS ===
  const lampTex = createSoftGlowTexture('#e6ad55');
  texs.push(lampTex);
  const lampPoolGeo = trackGeo(new THREE.PlaneGeometry(7.2, 7.2));
  const lampPoolMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: lampTex,
      transparent: true,
      opacity: 0.085,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  [-18.2, 18.2].forEach((lx) => {
    [-34, -20, -6, 8, 22, 36].forEach((lz) => {
      const pool = new THREE.Mesh(lampPoolGeo, lampPoolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(lx, 0.017, lz);
      root.add(pool);
    });
  });

  const setTimeOfDay = (tod: TimeOfDay) => {
    if (tod === 'noon') {
      beamMat.opacity = 0.002;
      beamCoolMat.opacity = 0.002;
      lampPoolMat.opacity = 0.015;
    } else if (tod === 'midnight') {
      beamMat.opacity = 0.024;
      beamCoolMat.opacity = 0.022;
      lampPoolMat.opacity = 0.12;
    } else if (tod === 'sunset') {
      beamMat.opacity = 0.019;
      beamCoolMat.opacity = 0.016;
      lampPoolMat.opacity = 0.095;
    } else {
      beamMat.opacity = 0.014;
      beamCoolMat.opacity = 0.012;
      lampPoolMat.opacity = 0.075;
    }
  };

  const update = (t: number, dt: number) => {
    for (const s of searchlights) {
      s.pivot.rotation.y = s.baseYaw + Math.sin(t * s.speed + s.phase) * s.amp;
      s.pivot.rotation.x = Math.cos(t * s.speed * 0.72 + s.phase) * 0.14;
    }

    for (const h of holoRings) {
      h.mesh.rotation.z = t * h.speed;
      h.mesh.position.y = h.baseY + Math.sin(t * 1.1 + h.phase) * 0.35;
    }

    for (const b of birds) {
      const a = t * b.speed + b.phase;
      const nx = b.orbitX + Math.cos(a) * b.radius;
      const nz = b.orbitZ + Math.sin(a) * b.radius * 0.65;
      const ny = b.height + Math.sin(t * 1.3 + b.phase) * 0.85;
      b.group.position.set(nx, ny, nz);
      b.group.rotation.y = Math.atan2(-Math.sin(a) * b.radius, Math.cos(a) * b.radius * 0.65);
      const flap = Math.sin(t * 6.8 + b.phase * 2.2) * 0.42;
      b.leftWing.rotation.z = flap;
      b.rightWing.rotation.z = -flap;
    }

    for (const ad of arcDrops) {
      ad.progress = (ad.progress + dt * ad.speed) % 1;
      const p = ad.progress;
      const r = 0.42 + p * ad.reach;
      const y = 1.65 + Math.sin(p * Math.PI) * ad.peak - p * 0.9;
      ad.mesh.position.set(Math.cos(ad.angle) * r, y, Math.sin(ad.angle) * r);
      const sc = 0.6 + Math.sin(p * Math.PI) * 0.65;
      ad.mesh.scale.setScalar(sc);
    }
  };

  const dispose = () => {
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
    texs.forEach((tx) => tx.dispose());
  };

  return { root, setTimeOfDay, update, dispose };
}
