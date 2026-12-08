import * as THREE from 'three';
import { VICE_SPECIES, migrateLegacySpeciesId } from '../data/vices';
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

/**
 * Builds the 3D animated companion mesh for any of the 23 canonical Real-Time Battle T.O.W.E.R. Fakémon,
 * plus grounded AO contact shadow and Stage II / Stage III evolution halos, crowns, and wing-fans.
 */
export function buildViceModel(
  rawSpeciesId: ViceId,
  scale = 1,
  evolutionStage: EvolutionStage = 1
): AnimatedViceHandle {
  const speciesId = migrateLegacySpeciesId(rawSpeciesId);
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

  // Grounded AO contact shadow disc directly beneath the companion
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 24),
    new THREE.MeshBasicMaterial({
      color: '#06040b',
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.012;
  root.add(shadowDisc);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const baseY = 0.08;
  buildFakemonGeometry(speciesId as FakemonId, {
    root,
    bodyGroup,
    orbiters,
    rings,
    wings,
    track,
  });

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
        emissiveIntensity: evolutionStage === 3 ? 2.4 : 1.85,
        roughness: 0.12,
      })
    );

    const ascHalo = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.036, 12, 48), evoGoldMat);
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
      const shard = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.085, 0),
        i % 2 === 0 ? evoGoldMat : evoGlowMat
      );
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

    if (evolutionStage === 3) {
      const sovCrown = new THREE.Group();
      sovCrown.position.set(0, 2.12, 0.16);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.032, 8, 24), evoGoldMat);
      band.rotation.x = Math.PI / 2;
      sovCrown.add(band);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spire = new THREE.Mesh(
          new THREE.ConeGeometry(0.042, 0.19, 4),
          i % 2 === 0 ? evoGlowMat : evoGoldMat
        );
        spire.position.set(Math.cos(a) * 0.25, 0.11, Math.sin(a) * 0.25);
        sovCrown.add(spire);
      }
      bodyGroup.add(sovCrown);
      rings.push(sovCrown);

      const outerHalo = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.028, 10, 56), evoGlowMat);
      outerHalo.position.set(0, 1.36, -0.44);
      bodyGroup.add(outerHalo);
      rings.push(outerHalo);

      [-1, 1].forEach((side) => {
        const wingFan = new THREE.Group();
        wingFan.position.set(side * 0.42, 1.24, -0.34);
        [0, 1, 2].forEach((bIdx) => {
          const len = 1.15 - bIdx * 0.22;
          const feather = new THREE.Mesh(
            new THREE.ConeGeometry(0.11, len, 4),
            bIdx === 1 ? evoGoldMat : evoGlowMat
          );
          feather.rotation.z = side * -(0.72 + bIdx * 0.34);
          feather.position.set(side * (0.45 + bIdx * 0.12), 0.28 - bIdx * 0.24, -bIdx * 0.05);
          wingFan.add(feather);
        });
        bodyGroup.add(wingFan);
        wings.push(wingFan);
      });

      for (let i = 0; i < 4; i++) {
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), evoGoldMat);
        star.userData = {
          angle: (i / 4) * Math.PI * 2,
          radius: 1.52,
          y: 1.72,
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
    body: bodyGroup,
    baseY,
    hitFlashMaterials,
  };
}

export function animateVice(handle: AnimatedViceHandle, t: number, speedMult = 1) {
  const s = t * speedMult;
  if (handle.body) {
    const hoverAmp =
      handle.speciesId === 'dayrazaqaz' ||
      handle.speciesId === 'videochairaquazaex' ||
      handle.speciesId === 'calyrexhollow' ||
      handle.speciesId === 'isor'
        ? 0.12
        : 0.05;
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
