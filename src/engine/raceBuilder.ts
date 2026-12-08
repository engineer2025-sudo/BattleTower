import * as THREE from 'three';
import { RACE_CHECKPOINTS } from '../data/raceCircuit';

interface SparkBurst {
  group: THREE.Group;
  items: { mesh: THREE.Mesh; vel: THREE.Vector3 }[];
  age: number;
}

export interface RaceVisualsHandle {
  root: THREE.Group;
  guideArrow: THREE.Group;
  setActive: (active: boolean, activeIndex?: number) => void;
  spawnClearBurst: (x: number, z: number) => void;
  update: (t: number, dt: number, carPos?: THREE.Vector3, targetIdx?: number) => void;
}

export function buildRaceVisuals(): RaceVisualsHandle {
  const root = new THREE.Group();
  root.visible = false;

  const activeGoldMat = new THREE.MeshStandardMaterial({
    color: '#f7d174',
    emissive: '#de8e12',
    emissiveIntensity: 1.85,
    roughness: 0.18,
  });

  const nextCyanMat = new THREE.MeshStandardMaterial({
    color: '#5ce3f5',
    emissive: '#00a6cc',
    emissiveIntensity: 1.25,
    transparent: true,
    opacity: 0.55,
  });

  const beamMat = new THREE.MeshBasicMaterial({
    color: '#ffd466',
    transparent: true,
    opacity: 0.14,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const gateGroups: {
    group: THREE.Group;
    pillars: THREE.Mesh[];
    arch: THREE.Mesh;
    chevron: THREE.Mesh;
    groundRing: THREE.Mesh;
    beacon: THREE.Mesh;
  }[] = [];

  RACE_CHECKPOINTS.forEach((cp) => {
    const g = new THREE.Group();
    g.position.set(cp.x, 0, cp.z);
    g.rotation.y = cp.yaw;

    const halfW = cp.width * 0.44;
    const pillars: THREE.Mesh[] = [];
    [-halfW, halfW].forEach((px) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 5.6, 8), activeGoldMat);
      p.position.set(px, 2.8, 0);
      g.add(p);
      pillars.push(p);
    });

    const arch = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.5, 0.36, 0.4), activeGoldMat);
    arch.position.set(0, 5.55, 0);
    g.add(arch);

    // Floating holographic chevron centered in the gate
    const chevron = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), activeGoldMat);
    chevron.scale.set(1.4, 0.65, 0.65);
    chevron.position.set(0, 3.1, 0);
    g.add(chevron);

    // Pulsing ground pad ring
    const groundRing = new THREE.Mesh(
      new THREE.RingGeometry(halfW * 0.78, halfW * 0.94, 32),
      new THREE.MeshBasicMaterial({
        color: '#ffd86b',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.75,
      })
    );
    groundRing.rotation.x = -Math.PI / 2;
    groundRing.position.y = 0.08;
    g.add(groundRing);

    // Tall skyward vertical beacon so players can spot the next gate from across the City of Gold!
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.6, 48, 12, 1, true), beamMat);
    beacon.position.y = 24;
    g.add(beacon);

    root.add(g);
    gateGroups.push({ group: g, pillars, arch, chevron, groundRing, beacon });
  });

  // Floating 3D holographic navigation arrow above the player's supercar
  const guideArrow = new THREE.Group();
  guideArrow.visible = false;
  const arrowShaft = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 1.15), activeGoldMat);
  arrowShaft.position.z = -0.25;
  guideArrow.add(arrowShaft);
  const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.95, 4), activeGoldMat);
  arrowHead.rotation.x = Math.PI / 2;
  arrowHead.rotation.y = Math.PI / 4;
  arrowHead.position.z = 0.68;
  guideArrow.add(arrowHead);
  root.add(guideArrow);

  const bursts: SparkBurst[] = [];

  const setActive = (active: boolean, activeIndex = 0) => {
    root.visible = active;
    guideArrow.visible = active;
    if (!active) return;

    const total = RACE_CHECKPOINTS.length;
    const nextIdx = (activeIndex + 1) % total;

    gateGroups.forEach((gg, idx) => {
      if (idx === activeIndex) {
        gg.group.visible = true;
        gg.pillars.forEach((p) => (p.material = activeGoldMat));
        gg.arch.material = activeGoldMat;
        gg.chevron.material = activeGoldMat;
        gg.chevron.visible = true;
        gg.beacon.visible = true;
        (gg.groundRing.material as THREE.MeshBasicMaterial).color.set('#ffd86b');
        (gg.groundRing.material as THREE.MeshBasicMaterial).opacity = 0.85;
      } else if (idx === nextIdx) {
        gg.group.visible = true;
        gg.pillars.forEach((p) => (p.material = nextCyanMat));
        gg.arch.material = nextCyanMat;
        gg.chevron.visible = false;
        gg.beacon.visible = false;
        (gg.groundRing.material as THREE.MeshBasicMaterial).color.set('#38e8ff');
        (gg.groundRing.material as THREE.MeshBasicMaterial).opacity = 0.42;
      } else {
        gg.group.visible = false;
      }
    });
  };

  const spawnClearBurst = (x: number, z: number) => {
    const bg = new THREE.Group();
    bg.position.set(x, 1.8, z);
    const items: { mesh: THREE.Mesh; vel: THREE.Vector3 }[] = [];
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        i % 2 === 0 ? activeGoldMat : nextCyanMat
      );
      const a = (i / 18) * Math.PI * 2;
      const spd = 4.5 + Math.random() * 6.5;
      bg.add(m);
      items.push({
        mesh: m,
        vel: new THREE.Vector3(Math.cos(a) * spd, 2.5 + Math.random() * 5.5, Math.sin(a) * spd),
      });
    }
    root.add(bg);
    bursts.push({ group: bg, items, age: 0 });
  };

  const update = (t: number, dt: number, carPos?: THREE.Vector3, targetIdx = 0) => {
    if (!root.visible) return;

    const active = gateGroups[targetIdx];
    if (active) {
      active.chevron.rotation.y = t * 2.8;
      active.chevron.position.y = 3.1 + Math.sin(t * 4.2) * 0.35;
      const sc = 1 + Math.sin(t * 5.0) * 0.07;
      active.groundRing.scale.set(sc, sc, 1);
    }

    if (carPos && RACE_CHECKPOINTS[targetIdx]) {
      const cp = RACE_CHECKPOINTS[targetIdx];
      guideArrow.position.set(carPos.x, carPos.y + 2.85 + Math.sin(t * 4.5) * 0.14, carPos.z);
      guideArrow.rotation.y = Math.atan2(cp.x - carPos.x, cp.z - carPos.z);
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.age += dt;
      const p = b.age / 0.65;
      b.items.forEach((it) => {
        it.mesh.position.addScaledVector(it.vel, dt);
        it.mesh.scale.setScalar(Math.max(0.01, 1 - p));
      });
      if (p >= 1) {
        root.remove(b.group);
        bursts.splice(i, 1);
      }
    }
  };

  return { root, guideArrow, setActive, spawnClearBurst, update };
}
