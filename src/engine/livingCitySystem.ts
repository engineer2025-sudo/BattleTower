import * as THREE from 'three';
import {
  STUNT_RAMPS,
  WILD_RIFTS,
  WORLD_STASHES,
  type CollectibleStash,
  type StuntRamp,
  type WildRift,
} from '../data/openWorldExtras';

interface TrafficCar {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  waypoints: [number, number][];
  segIndex: number;
  t: number;
  baseSpeed: number;
  curSpeed: number;
  x: number;
  z: number;
  yaw: number;
  hitCooldown: number;
}

interface AmbientWalker {
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  phase: number;
  speed: number;
}

interface StashVisual {
  def: CollectibleStash;
  group: THREE.Group;
  box: THREE.Object3D;
  ring: THREE.Object3D;
  collected: boolean;
}

interface RiftVisual {
  def: WildRift;
  group: THREE.Group;
  outerRing: THREE.Object3D;
  innerRing: THREE.Object3D;
  core: THREE.Object3D;
}

interface Particle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  age: number;
  maxAge: number;
  active: boolean;
  startScale: number;
  endScale: number;
}

export interface LivingCityHandle {
  root: THREE.Group;
  update: (
    t: number,
    dt: number,
    playerX: number,
    playerZ: number,
    isDriving: boolean,
    carSpeed: number
  ) => {
    pickedStash: CollectibleStash | null;
    bumpedTraffic: boolean;
    trafficPushX: number;
    trafficPushZ: number;
  };
  syncCollectedStashes: (ids: string[]) => void;
  spawnDriftSmoke: (x: number, y: number, z: number, colorHex?: string) => void;
  spawnGoldBurst: (x: number, y: number, z: number) => void;
  checkRampLaunch: (x: number, z: number, yaw: number, speed: number) => StuntRamp | null;
  getNearestRift: (x: number, z: number) => WildRift | null;
  getTrafficSnapshots: () => { x: number; z: number }[];
  getRemainingStashCount: () => number;
}

function buildCompactTrafficCar(bodyHex: string): { group: THREE.Group; wheels: THREE.Object3D[] } {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyHex,
    metalness: 0.78,
    roughness: 0.26,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#0d1526',
    metalness: 0.92,
    roughness: 0.08,
  });
  const headMat = new THREE.MeshBasicMaterial({ color: '#fff4cc' });
  const tailMat = new THREE.MeshBasicMaterial({ color: '#ff2b4a' });
  const tireMat = new THREE.MeshStandardMaterial({ color: '#141418', roughness: 0.85 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.56, 4.1), bodyMat);
  base.position.y = 0.54;
  base.castShadow = true;
  group.add(base);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.52, 2.05), glassMat);
  cabin.position.set(0, 1.02, -0.1);
  group.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.08, 1.4), bodyMat);
  roof.position.set(0, 1.29, -0.15);
  group.add(roof);

  [-0.64, 0.64].forEach((hx) => {
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.06), headMat);
    h.position.set(hx, 0.58, 2.06);
    group.add(h);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.06), tailMat);
    tl.position.set(hx, 0.62, -2.06);
    group.add(tl);
  });

  const wGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 10);
  wGeo.rotateZ(Math.PI / 2);
  [
    [-0.92, 0.32, 1.28],
    [0.92, 0.32, 1.28],
    [-0.92, 0.32, -1.28],
    [0.92, 0.32, -1.28],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wGeo, tireMat);
    w.position.set(wx, wy, wz);
    group.add(w);
    wheels.push(w);
  });

  return { group, wheels };
}

function buildAmbientWalker(topHex: string, pantHex: string, skinHex: string): AmbientWalker['group'] & {
  __leftLeg: THREE.Object3D;
  __rightLeg: THREE.Object3D;
} {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.65 });
  const topMat = new THREE.MeshStandardMaterial({ color: topHex, roughness: 0.55 });
  const pantMat = new THREE.MeshStandardMaterial({ color: pantHex, roughness: 0.7 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.24), topMat);
  torso.position.y = 1.12;
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), skinMat);
  head.position.y = 1.58;
  group.add(head);

  const legGeo = new THREE.BoxGeometry(0.15, 0.68, 0.16);
  const leftLeg = new THREE.Mesh(legGeo, pantMat);
  leftLeg.position.set(-0.11, 0.44, 0);
  const rightLeg = new THREE.Mesh(legGeo, pantMat);
  rightLeg.position.set(0.11, 0.44, 0);
  group.add(leftLeg, rightLeg);

  const out = group as AmbientWalker['group'] & {
    __leftLeg: THREE.Object3D;
    __rightLeg: THREE.Object3D;
  };
  out.__leftLeg = leftLeg;
  out.__rightLeg = rightLeg;
  return out;
}

function buildLuxuryYacht(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: '#f4f0e8', metalness: 0.35, roughness: 0.25 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.9, roughness: 0.2 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#0c1629', metalness: 0.95, roughness: 0.08 });
  const glowMat = new THREE.MeshBasicMaterial({ color: '#38e8ff' });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(16, 2.2, 4.6), hullMat);
  hull.position.y = 1.0;
  g.add(hull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(2.8, 5.2, 4), hullMat);
  bow.rotation.z = -Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.position.set(10.2, 1.1, 0);
  g.add(bow);
  const deck1 = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.8, 3.8), hullMat);
  deck1.position.set(-1.0, 2.9, 0);
  g.add(deck1);
  const win = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.75, 3.92), glassMat);
  win.position.set(-0.5, 3.0, 0);
  g.add(win);
  const deck2 = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.3, 2.9), trimMat);
  deck2.position.set(-1.6, 4.35, 0);
  g.add(deck2);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.16, 4.74), glowMat);
  strip.position.y = 0.28;
  g.add(strip);
  g.scale.setScalar(scale);
  return g;
}

function buildSkyHelicopter(): { group: THREE.Group; mainRotor: THREE.Object3D; tailRotor: THREE.Object3D; strobe: THREE.Mesh } {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: '#1b1a24', metalness: 0.82, roughness: 0.25 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#f4cf6a', metalness: 0.92, roughness: 0.18 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#38e8ff', emissive: '#10354a', metalness: 0.9, roughness: 0.1 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.6, 4.8), bodyMat);
  group.add(body);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.02, 10, 8), glassMat);
  nose.position.set(0, -0.05, 2.25);
  group.add(nose);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.22, 4.4), goldMat);
  stripe.position.y = -0.25;
  group.add(stripe);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 4.6), bodyMat);
  tail.position.set(0, 0.25, -4.4);
  group.add(tail);

  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 1.15, 0);
  const blade1 = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.06, 0.26), goldMat);
  const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 9.2), goldMat);
  mainRotor.add(blade1, blade2);
  group.add(mainRotor);

  const tailRotor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.6, 0.18), goldMat);
  tailRotor.position.set(0.32, 0.35, -6.5);
  group.add(tailRotor);

  const strobe = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 6, 6),
    new THREE.MeshBasicMaterial({ color: '#ff2b4a' })
  );
  strobe.position.set(0, -0.9, 0);
  group.add(strobe);

  // Subtle golden aerial spotlight cone
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(4.6, 24, 14, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#e5b84f',
      transparent: true,
      opacity: 0.022,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  cone.position.set(0, -12.5, 2.2);
  cone.rotation.x = 0.12;
  group.add(cone);

  return { group, mainRotor, tailRotor, strobe };
}

export function buildLivingCitySystem(): LivingCityHandle {
  const root = new THREE.Group();

  // 1. AUTONOMOUS AI TRAFFIC CARS (2 clean non-colliding rectangular loops)
  const innerLoopCW: [number, number][] = [
    [-20, -24],
    [20, -24],
    [20, 26],
    [-20, 26],
  ];
  const outerLoopCCW: [number, number][] = [
    [-58, -50],
    [-58, 41],
    [58, 41],
    [58, -50],
  ];
  const trafficColors = ['#e5e7eb', '#1e293b', '#991b1b', '#d97706', '#0f766e', '#312e81', '#a16207', '#3f3f46'];
  const traffic: TrafficCar[] = [];

  for (let i = 0; i < 8; i++) {
    const isOuter = i >= 4;
    const waypoints = isOuter ? outerLoopCCW : innerLoopCW;
    const { group, wheels } = buildCompactTrafficCar(trafficColors[i % trafficColors.length]);
    const segIndex = i % waypoints.length;
    const t = ((i * 0.37) % 0.8) + 0.1;
    const [ax, az] = waypoints[segIndex];
    const [bx, bz] = waypoints[(segIndex + 1) % waypoints.length];
    const x = ax + (bx - ax) * t;
    const z = az + (bz - az) * t;
    const yaw = Math.atan2(bx - ax, bz - az);
    group.position.set(x, 0, z);
    group.rotation.y = yaw;
    root.add(group);
    traffic.push({
      group,
      wheels,
      waypoints,
      segIndex,
      t,
      baseSpeed: isOuter ? 11.5 : 8.2,
      curSpeed: isOuter ? 11.5 : 8.2,
      x,
      z,
      yaw,
      hitCooldown: 0,
    });
  }

  // 2. AMBIENT ANONYMOUS SIDEWALK PEDESTRIANS (zero named characters!)
  const walkerPaths: [number, number, number, number][] = [
    [-27.5, -18, -27.5, 2],
    [-27.5, 4, -27.5, 24],
    [27.5, -18, 27.5, 3],
    [27.5, 6, 27.5, 28],
    [-22, 32, -4, 32],
    [4, 32, 22, 32],
    [-26, 40, -6, 40],
    [6, 40, 26, 40],
    [-12, -33, -2, -33],
    [2, -33, 12, -33],
    [-8, -10, -8, 10],
    [8, -10, 8, 10],
    [-24, -40, -24, -27],
    [24, -40, 24, -27],
    [-46, 6.5, -32, 6.5],
    [32, 8.5, 48, 8.5],
    [-18, 49, 18, 49],
    [-12, 16, 12, 16],
  ];
  const topPalette = ['#f8fafc', '#fde68a', '#fda4af', '#67e8f9', '#c4b5fd', '#1e293b', '#f97316', '#34d399'];
  const pantPalette = ['#18181b', '#334155', '#e2e8f0', '#451a03', '#1e1b4b'];
  const skinPalette = ['#f1c27d', '#c68642', '#8d5524', '#ffdbac', '#e0ac69'];
  const walkers: AmbientWalker[] = walkerPaths.map(([x1, z1, x2, z2], i) => {
    const w = buildAmbientWalker(
      topPalette[i % topPalette.length],
      pantPalette[i % pantPalette.length],
      skinPalette[i % skinPalette.length]
    );
    root.add(w);
    return {
      group: w,
      leftLeg: w.__leftLeg,
      rightLeg: w.__rightLeg,
      x1,
      z1,
      x2,
      z2,
      phase: i * 1.17,
      speed: 0.12 + (i % 4) * 0.028,
    };
  });

  // 3. LUXURY HARBOR YACHTS & SKY HELICOPTER
  const yacht1 = buildLuxuryYacht(1.25);
  yacht1.position.set(-40, 0.05, 82);
  root.add(yacht1);
  const yacht2 = buildLuxuryYacht(0.95);
  yacht2.position.set(45, 0.05, 104);
  yacht2.rotation.y = Math.PI;
  root.add(yacht2);

  const heli = buildSkyHelicopter();
  heli.group.position.set(0, 56, -42);
  root.add(heli.group);

  // 4. 12 COLLECTIBLE GOLDEN AUREL VAULT STASHES
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#d9ab43',
    emissive: '#b56e0c',
    emissiveIntensity: 0.65,
    metalness: 0.88,
    roughness: 0.24,
  });
  const stashBeamMat = new THREE.MeshBasicMaterial({
    color: '#e5ba45',
    transparent: true,
    opacity: 0.055,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const stashes: StashVisual[] = WORLD_STASHES.map((def) => {
    const g = new THREE.Group();
    g.position.set(def.x, 0, def.z);
    const box = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), goldMat);
    box.position.y = 1.45;
    g.add(box);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.05, 8, 24),
      new THREE.MeshBasicMaterial({ color: '#ffd86b' })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.25;
    g.add(ring);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.62, 10, 10, 1, true), stashBeamMat);
    beam.position.y = 5.0;
    g.add(beam);
    root.add(g);
    return { def, group: g, box, ring, collected: false };
  });

  // 5. 4 NEON STUNT JUMP RAMPS
  const rampTrackMat = new THREE.MeshStandardMaterial({
    color: '#181822',
    metalness: 0.72,
    roughness: 0.32,
  });
  for (const r of STUNT_RAMPS) {
    const rg = new THREE.Group();
    rg.position.set(r.x, 0, r.z);
    rg.rotation.y = r.yaw;

    // Wedge profile built with ExtrudeGeometry so the ramp slopes cleanly from z = -len/2 (y=0) to z = +len/2 (y=1.85)
    const shape = new THREE.Shape();
    shape.moveTo(-r.length / 2, 0);
    shape.lineTo(r.length / 2, 0);
    shape.lineTo(r.length / 2, 1.85);
    shape.closePath();
    const wedgeGeo = new THREE.ExtrudeGeometry(shape, { depth: r.width, bevelEnabled: false });
    wedgeGeo.rotateY(-Math.PI / 2);
    wedgeGeo.translate(r.width / 2, 0, 0);
    const wedge = new THREE.Mesh(wedgeGeo, rampTrackMat);
    wedge.castShadow = true;
    wedge.receiveShadow = true;
    rg.add(wedge);

    // Side neon rails + glowing chevron bars
    const neonMat = new THREE.MeshBasicMaterial({ color: r.color });
    [-r.width / 2 + 0.14, r.width / 2 - 0.14].forEach((sx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, r.length * 1.03), neonMat);
      rail.position.set(sx, 0.96, 0);
      rail.rotation.x = -Math.atan2(1.85, r.length);
      rg.add(rail);
    });
    for (let c = -2; c <= 2; c++) {
      const frac = (c + 2.5) / 5.2;
      const cz = -r.length / 2 + frac * r.length;
      const cy = frac * 1.85 + 0.05;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(r.width * 0.72, 0.06, 0.24), neonMat);
      strip.position.set(0, cy, cz);
      strip.rotation.x = -Math.atan2(1.85, r.length);
      rg.add(strip);
    }
    root.add(rg);
  }

  // 6. 6 SHIMMERING WILD VICE / FAKÉMON DIMENSIONAL RIFTS
  const rifts: RiftVisual[] = WILD_RIFTS.map((def) => {
    const g = new THREE.Group();
    g.position.set(def.x, 0, def.z);
    const col = new THREE.Color(def.color);
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.09, 10, 32),
      new THREE.MeshBasicMaterial({ color: col })
    );
    outerRing.position.y = 2.15;
    g.add(outerRing);

    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.48, 0.07, 10, 26),
      new THREE.MeshBasicMaterial({ color: '#ffffff' })
    );
    innerRing.position.y = 2.15;
    g.add(innerRing);

    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.75, 1),
      new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    core.position.y = 2.15;
    g.add(core);

    const pad = new THREE.Mesh(
      new THREE.RingGeometry(1.4, 2.5, 28),
      new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = 0.06;
    g.add(pad);

    root.add(g);
    return { def, group: g, outerRing, innerRing, core };
  });

  // 7. RECYCLED PARTICLE POOL (drift smoke + stash gold bursts)
  const particles: Particle[] = [];
  const pGeo = new THREE.DodecahedronGeometry(0.32, 0);
  for (let i = 0; i < 64; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(pGeo, mat);
    mesh.visible = false;
    root.add(mesh);
    particles.push({
      mesh,
      vel: new THREE.Vector3(),
      age: 0,
      maxAge: 0.7,
      active: false,
      startScale: 0.4,
      endScale: 1.8,
    });
  }

  let nextParticle = 0;
  function emitParticle(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    colorHex: string,
    maxAge: number,
    startScale: number,
    endScale: number
  ) {
    const p = particles[nextParticle];
    nextParticle = (nextParticle + 1) % particles.length;
    p.active = true;
    p.age = 0;
    p.maxAge = maxAge;
    p.startScale = startScale;
    p.endScale = endScale;
    p.vel.set(vx, vy, vz);
    p.mesh.position.set(x, y, z);
    p.mesh.scale.setScalar(startScale);
    const mat = p.mesh.material as THREE.MeshBasicMaterial;
    mat.color.set(colorHex);
    mat.opacity = 0.72;
    p.mesh.visible = true;
  }

  const spawnDriftSmoke = (x: number, y: number, z: number, colorHex = '#e2e8f0') => {
    emitParticle(
      x + (Math.random() - 0.5) * 0.4,
      y + 0.2,
      z + (Math.random() - 0.5) * 0.4,
      (Math.random() - 0.5) * 1.4,
      0.9 + Math.random() * 0.7,
      (Math.random() - 0.5) * 1.4,
      colorHex,
      0.65,
      0.38,
      2.1
    );
  };

  const spawnGoldBurst = (x: number, y: number, z: number) => {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const spd = 2.6 + Math.random() * 3.4;
      emitParticle(
        x,
        y + 1.1,
        z,
        Math.cos(a) * spd,
        2.5 + Math.random() * 3.8,
        Math.sin(a) * spd,
        i % 2 === 0 ? '#ffd86b' : '#ffffff',
        0.9,
        0.48,
        0.05
      );
    }
  };

  const syncCollectedStashes = (ids: string[]) => {
    const set = new Set(ids);
    for (const s of stashes) {
      s.collected = set.has(s.def.id);
      s.group.visible = !s.collected;
    }
  };

  const checkRampLaunch = (x: number, z: number, yaw: number, speed: number): StuntRamp | null => {
    if (Math.abs(speed) < 11) return null;
    for (const r of STUNT_RAMPS) {
      const dx = x - r.x;
      const dz = z - r.z;
      if (dx * dx + dz * dz > 26) continue;
      // Rotate delta into ramp local coords (+Z = uphill launch lip)
      const cos = Math.cos(-r.yaw);
      const sin = Math.sin(-r.yaw);
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      if (Math.abs(lx) <= r.width * 0.58 && lz >= 0.4 && lz <= r.length * 0.58) {
        // Ensure moving roughly up the ramp
        const carDirX = Math.sin(yaw) * Math.sign(speed);
        const carDirZ = Math.cos(yaw) * Math.sign(speed);
        const rampDirX = Math.sin(r.yaw);
        const rampDirZ = Math.cos(r.yaw);
        if (carDirX * rampDirX + carDirZ * rampDirZ > 0.35) {
          return r;
        }
      }
    }
    return null;
  };

  const getNearestRift = (x: number, z: number): WildRift | null => {
    let best: WildRift | null = null;
    let bestD = 3.8;
    for (const r of rifts) {
      const d = Math.hypot(x - r.def.x, z - r.def.z);
      if (d < bestD) {
        bestD = d;
        best = r.def;
      }
    }
    return best;
  };

  const update: LivingCityHandle['update'] = (t, dt, playerX, playerZ, isDriving, carSpeed) => {
    let pickedStash: CollectibleStash | null = null;
    let bumpedTraffic = false;
    let trafficPushX = 0;
    let trafficPushZ = 0;

    // AI traffic update + player yield & bumper check
    for (const car of traffic) {
      if (car.hitCooldown > 0) car.hitCooldown = Math.max(0, car.hitCooldown - dt);
      const [ax, az] = car.waypoints[car.segIndex];
      const [bx, bz] = car.waypoints[(car.segIndex + 1) % car.waypoints.length];
      const segLen = Math.hypot(bx - ax, bz - az);
      const dirX = (bx - ax) / segLen;
      const dirZ = (bz - az) / segLen;

      // Brake smoothly if player is straight ahead within 9m
      const toPx = playerX - car.x;
      const toPz = playerZ - car.z;
      const distP = Math.hypot(toPx, toPz);
      const forwardDot = distP > 0.01 ? (toPx * dirX + toPz * dirZ) / distP : 0;
      const shouldYield = distP < 9.5 && forwardDot > 0.72;

      const targetSpd = shouldYield ? 0.4 : car.baseSpeed;
      car.curSpeed = THREE.MathUtils.lerp(car.curSpeed, targetSpd, Math.min(1, dt * 4.5));
      car.t += (car.curSpeed * dt) / segLen;
      if (car.t >= 1) {
        car.t -= 1;
        car.segIndex = (car.segIndex + 1) % car.waypoints.length;
      }
      const [naX, naZ] = car.waypoints[car.segIndex];
      const [nbX, nbZ] = car.waypoints[(car.segIndex + 1) % car.waypoints.length];
      car.x = naX + (nbX - naX) * car.t;
      car.z = naZ + (nbZ - naZ) * car.t;
      const targetYaw = Math.atan2(nbX - naX, nbZ - naZ);
      let diff = targetYaw - car.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      car.yaw += diff * Math.min(1, dt * 8);

      car.group.position.set(car.x, 0, car.z);
      car.group.rotation.y = car.yaw;
      for (const w of car.wheels) {
        w.rotation.x += car.curSpeed * dt * 2.8;
      }

      // Collision push with player vehicle
      const minSep = isDriving ? 2.9 : 1.9;
      if (distP < minSep && distP > 0.001) {
        const push = minSep - distP;
        trafficPushX += (toPx / distP) * push;
        trafficPushZ += (toPz / distP) * push;
        if (isDriving && Math.abs(carSpeed) > 6 && car.hitCooldown <= 0) {
          bumpedTraffic = true;
          car.hitCooldown = 1.6;
        }
      }
    }

    // Strolling ambient walkers
    for (const w of walkers) {
      const ping = (Math.sin(t * w.speed + w.phase) + 1) * 0.5;
      const prevPing = (Math.sin((t - 0.02) * w.speed + w.phase) + 1) * 0.5;
      const x = w.x1 + (w.x2 - w.x1) * ping;
      const z = w.z1 + (w.z2 - w.z1) * ping;
      const dir = ping >= prevPing ? 1 : -1;
      w.group.position.set(x, Math.abs(Math.sin(t * 5.2 + w.phase)) * 0.05, z);
      w.group.rotation.y = Math.atan2((w.x2 - w.x1) * dir, (w.z2 - w.z1) * dir);
      const stride = Math.sin(t * 5.2 + w.phase) * 0.42;
      w.leftLeg.rotation.x = stride;
      w.rightLeg.rotation.x = -stride;
    }

    // Harbor yachts & orbiting helicopter
    yacht1.position.x = -72 + ((t * 2.4) % 144);
    yacht1.position.y = Math.sin(t * 1.1) * 0.14;
    yacht2.position.x = 78 - ((t * 1.8) % 156);
    yacht2.position.y = Math.cos(t * 0.9) * 0.16;

    const hAng = t * 0.22;
    heli.group.position.set(Math.cos(hAng) * 34, 54 + Math.sin(t * 0.7) * 1.8, -32 + Math.sin(hAng) * 26);
    heli.group.rotation.y = -hAng;
    heli.mainRotor.rotation.y += dt * 26;
    heli.tailRotor.rotation.x += dt * 34;
    heli.strobe.visible = Math.sin(t * 8.0) > 0.2;

    // Collectible Golden Aurel Vault Stashes
    const pickupRadius = isDriving ? 3.2 : 2.15;
    for (const s of stashes) {
      if (s.collected) continue;
      s.box.rotation.y = t * 2.1;
      s.box.rotation.x = Math.sin(t * 1.7) * 0.35;
      s.box.position.y = 1.42 + Math.sin(t * 2.8 + s.def.x) * 0.24;
      s.ring.scale.setScalar(1 + Math.sin(t * 3.2) * 0.12);
      if (!pickedStash && Math.hypot(playerX - s.def.x, playerZ - s.def.z) < pickupRadius) {
        s.collected = true;
        s.group.visible = false;
        spawnGoldBurst(s.def.x, 0.4, s.def.z);
        pickedStash = s.def;
      }
    }

    // Wild Dimensional Battle Rifts
    for (const r of rifts) {
      r.outerRing.rotation.y = t * 1.2;
      r.outerRing.rotation.z = Math.sin(t * 0.9) * 0.22;
      r.innerRing.rotation.y = -t * 2.0;
      r.innerRing.rotation.x = t * 1.1;
      r.core.rotation.y = t * 2.6;
      r.core.scale.setScalar(0.92 + Math.sin(t * 3.8 + r.def.x) * 0.16);
    }

    // Particle update
    for (const p of particles) {
      if (!p.active) continue;
      p.age += dt;
      if (p.age >= p.maxAge) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      const k = p.age / p.maxAge;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.vel.y *= 0.96;
      p.mesh.scale.setScalar(THREE.MathUtils.lerp(p.startScale, p.endScale, k));
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.65;
    }

    return { pickedStash, bumpedTraffic, trafficPushX, trafficPushZ };
  };

  return {
    root,
    update,
    syncCollectedStashes,
    spawnDriftSmoke,
    spawnGoldBurst,
    checkRampLaunch,
    getNearestRift,
    getTrafficSnapshots: () => traffic.map((c) => ({ x: c.x, z: c.z })),
    getRemainingStashCount: () => stashes.filter((s) => !s.collected).length,
  };
}
