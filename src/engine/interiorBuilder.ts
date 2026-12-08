import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { createLinearReflectorShader, throttleReflector } from './hdrHelpers';
import { createMarbleTexture, createSignTexture } from './textures';
import { buildCharacterModel } from './characterModels';
import { animateVice, buildViceModel, type AnimatedViceHandle } from './viceModels';
import { NPCS } from '../data/npcs';
import type { InteriorId, WorldInteraction } from '../types/game';

export interface InteriorRoomConfig {
  id: InteriorId;
  title: string;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  spawn: [number, number, number];
  spawnYaw: number;
  exitReturnWorld: [number, number, number]; // [x, z, yaw] outside the building
  interactions: WorldInteraction[];
  group: THREE.Group;
  reflectors: Reflector[];
}

export interface InteriorsHandle {
  root: THREE.Group;
  rooms: Record<InteriorId, InteriorRoomConfig>;
  showRoom: (id: InteriorId | null) => void;
  setReflectionsEnabled: (enabled: boolean) => void;
  update: (t: number, dt: number) => void;
}

function makeRoomBadge(title: string, sub: string, color: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(10, 9, 16, 0.84)';
  ctx.beginPath();
  ctx.roundRect(24, 18, 464, 92, 18);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff9eb';
  ctx.font = '700 30px "Cinzel", Georgia, serif';
  ctx.fillText(title, 256, 52);
  ctx.fillStyle = color;
  ctx.font = '600 18px "Outfit", sans-serif';
  ctx.fillText(sub.toUpperCase(), 256, 86);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(2.9, 0.72, 1);
  return sp;
}

function makePadRing(color: string, radius = 1.05): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.78, radius, 32),
    new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.04;
  return m;
}

export function buildAllInteriors(): InteriorsHandle {
  const root = new THREE.Group();
  root.visible = false;

  const rotators: { obj: THREE.Object3D; speed: number; axis?: 'x' | 'y' | 'z' }[] = [];
  const animatedVices: AnimatedViceHandle[] = [];
  const pulseRings: THREE.Mesh[] = [];
  const slotScreens: THREE.Mesh[] = [];
  const allReflectors: Reflector[] = [];

  const goldMat = new THREE.MeshStandardMaterial({ color: '#b88628', metalness: 0.86, roughness: 0.28 });
  const glowGold = new THREE.MeshStandardMaterial({
    color: '#f5cc70',
    emissive: '#d68816',
    emissiveIntensity: 1.05,
  });
  const glowCyan = new THREE.MeshStandardMaterial({
    color: '#5ce3f5',
    emissive: '#00a3c4',
    emissiveIntensity: 1.05,
  });
  const glowRose = new THREE.MeshStandardMaterial({
    color: '#f26ea8',
    emissive: '#c9185c',
    emissiveIntensity: 1.05,
  });
  const glowEmerald = new THREE.MeshStandardMaterial({
    color: '#5ee39a',
    emissive: '#0d9668',
    emissiveIntensity: 1.05,
  });

  const creamTex = createMarbleTexture('#9c8c72', '#705828', 6);
  creamTex.repeat.set(3, 3);
  const creamMarble = new THREE.MeshStandardMaterial({ map: creamTex, roughness: 0.5, metalness: 0.05 });

  const darkTex = createMarbleTexture('#161320', '#cf9c36', 6);
  darkTex.repeat.set(3, 3);
  const darkMarble = new THREE.MeshStandardMaterial({ map: darkTex, roughness: 0.16, metalness: 0.28 });

  const texLoader = new THREE.TextureLoader();

  // =========================================================================
  // 1. LA BOUTIQUE — PARISIAN HAUTE COUTURE WALK-IN SALON
  // =========================================================================
  const bGroup = new THREE.Group();
  const bReflectors: Reflector[] = [];
  bGroup.visible = false;
  root.add(bGroup);

  bGroup.add(new THREE.HemisphereLight('#ffe9c7', '#1c1526', 0.48));
  const bSpot1 = new THREE.PointLight('#ffd28f', 18, 28, 1.5);
  bSpot1.position.set(0, 6.6, 0);
  bGroup.add(bSpot1);
  const bSpot2 = new THREE.PointLight('#ffd9a0', 10, 20, 1.5);
  bSpot2.position.set(-6, 5.2, -5);
  bGroup.add(bSpot2);
  const bSpot3 = new THREE.PointLight('#ffd9a0', 10, 20, 1.5);
  bSpot3.position.set(6, 5.2, -5);
  bGroup.add(bSpot3);

  // Calibrated linear planar mirror reflection (320x320 + 2-frame throttle = 5x faster!)
  const bFloorMirror = new Reflector(new THREE.PlaneGeometry(24, 22), {
    clipBias: 0.003,
    textureWidth: 320,
    textureHeight: 320,
    color: 0x453e34,
    multisample: 0,
    shader: createLinearReflectorShader(),
  });
  throttleReflector(bFloorMirror, 2);
  bFloorMirror.rotation.x = -Math.PI / 2;
  bFloorMirror.position.y = 0.002;
  bGroup.add(bFloorMirror);
  bReflectors.push(bFloorMirror);
  allReflectors.push(bFloorMirror);

  const bFloorTile = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 22),
    new THREE.MeshStandardMaterial({
      map: creamTex,
      roughness: 0.14,
      metalness: 0.18,
      transparent: true,
      opacity: 0.72,
    })
  );
  bFloorTile.rotation.x = -Math.PI / 2;
  bFloorTile.position.y = 0.012;
  bFloorTile.receiveShadow = true;
  bGroup.add(bFloorTile);

  // Walls & Ceiling
  const wallH = 8.4;
  const bWallBack = new THREE.Mesh(new THREE.BoxGeometry(24.5, wallH, 0.5), creamMarble);
  bWallBack.position.set(0, wallH / 2, -11);
  bGroup.add(bWallBack);

  const bWallFront = new THREE.Mesh(new THREE.BoxGeometry(24.5, wallH, 0.5), creamMarble);
  bWallFront.position.set(0, wallH / 2, 11);
  bGroup.add(bWallFront);

  [-12, 12].forEach((wx) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.5, wallH, 22.5), creamMarble);
    sw.position.set(wx, wallH / 2, 0);
    bGroup.add(sw);
    // Illuminated gold wall trim rails
    const molding = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.25, 22), goldMat);
    molding.position.set(wx, 7.6, 0);
    bGroup.add(molding);
  });

  const bCeil = new THREE.Mesh(
    new THREE.PlaneGeometry(24.5, 22.5),
    new THREE.MeshStandardMaterial({ color: '#1b1624', roughness: 0.5 })
  );
  bCeil.rotation.x = Math.PI / 2;
  bCeil.position.y = wallH;
  bGroup.add(bCeil);

  // Floor-to-ceiling gilded wall dressing MIRROR reflecting the actual player & Vice!
  const wallMirror = new Reflector(new THREE.PlaneGeometry(7.2, 5.2), {
    clipBias: 0.003,
    textureWidth: 320,
    textureHeight: 320,
    color: 0x7c766e,
    multisample: 0,
    shader: createLinearReflectorShader(),
  });
  throttleReflector(wallMirror, 2);
  wallMirror.position.set(0, 3.0, -10.65);
  bGroup.add(wallMirror);
  bReflectors.push(wallMirror);
  allReflectors.push(wallMirror);

  const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(7.8, 5.7, 0.24), goldMat);
  mirrorFrame.position.set(0, 3.0, -10.78);
  bGroup.add(mirrorFrame);

  const bHeaderSign = new THREE.Mesh(
    new THREE.PlaneGeometry(8.2, 1.5),
    new THREE.MeshBasicMaterial({
      map: createSignTexture('LA BOUTIQUE', 'MAISON DE COUTURE', '#110f1a', '#ffe399', '#f4cf6a', 1024, 200),
    })
  );
  bHeaderSign.position.set(0, 6.75, -10.65);
  bGroup.add(bHeaderSign);

  // Tiered glowing 24K crystal chandelier
  const chand = new THREE.Group();
  chand.position.set(0, 6.8, 0);
  [2.6, 1.8, 1.0].forEach((r, idx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.08, 10, 36), idx === 1 ? glowGold : goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -idx * 0.55;
    chand.add(ring);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), glowGold);
      drop.position.set(Math.cos(a) * r, -idx * 0.55 - 0.25, Math.sin(a) * r);
      chand.add(drop);
    }
  });
  bGroup.add(chand);
  rotators.push({ obj: chand, speed: 0.22 });

  // Central illuminated fitting runway stage
  const runway = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 3.0, 0.24, 32), darkMarble);
  runway.position.set(0, 0.12, -5.2);
  bGroup.add(runway);
  const runwayRim = new THREE.Mesh(new THREE.TorusGeometry(2.72, 0.08, 8, 48), glowGold);
  runwayRim.rotation.x = Math.PI / 2;
  runwayRim.position.set(0, 0.24, -5.2);
  bGroup.add(runwayRim);
  const fitBadge = makeRoomBadge('3D FITTING ROOM', 'TRY ON & BUY OUTFITS [E]', '#f4cf6a');
  fitBadge.position.set(0, 2.35, -5.2);
  bGroup.add(fitBadge);

  // 4 Rotating 3D designer mannequins on marble pedestals
  const boutiqueOutfits = [
    { pos: [-7.5, -5.8], jacket: 'jacket-fabian-tailcoat', trousers: 'trousers-velvet-navy', headwear: 'hat-tophat', accessory: 'acc-silk-scarf' },
    { pos: [7.5, -5.8], jacket: 'jacket-aurelia-gold', trousers: 'trousers-ivory-linen', headwear: 'hat-crown', accessory: 'acc-gold-halo' },
    { pos: [-7.5, 2.6], jacket: 'jacket-carr-carbon', trousers: 'trousers-noir-slim', headwear: 'hat-aviators', accessory: 'acc-gold-chain' },
    { pos: [7.5, 2.6], jacket: 'jacket-gilded-tux', trousers: 'trousers-gold-stripe', headwear: 'hat-fedora', accessory: 'acc-capelet' },
  ];
  boutiqueOutfits.forEach((bo, i) => {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.45, 20), goldMat);
    plinth.position.set(bo.pos[0], 0.22, bo.pos[1]);
    bGroup.add(plinth);
    const man = buildCharacterModel({
      jacket: bo.jacket,
      trousers: bo.trousers,
      headwear: bo.headwear,
      accessory: bo.accessory,
      skinTone: '#ebe1cd',
      hairColor: '#241c16',
    });
    man.group.position.set(bo.pos[0], 0.45, bo.pos[1]);
    bGroup.add(man.group);
    rotators.push({ obj: man.group, speed: i % 2 === 0 ? 0.45 : -0.45 });
  });

  // Side illuminated clothing racks
  [-10.6, 10.6].forEach((rx) => {
    [-1.6].forEach((rz) => {
      const rackBar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 5.2, 8), goldMat);
      rackBar.rotation.x = Math.PI / 2;
      rackBar.position.set(rx, 2.1, rz);
      bGroup.add(rackBar);
      const colors = ['#102145', '#f5f1e6', '#e85d68', '#15121e', '#d9a432', '#3a223b'];
      colors.forEach((col, ci) => {
        const coat = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 1.3, 0.16),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, metalness: 0.25 })
        );
        coat.position.set(rx, 1.38, rz - 2.0 + ci * 0.8);
        bGroup.add(coat);
      });
    });
  });

  // Radiance inside behind velvet counter
  const desk = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.05, 1.1), darkMarble);
  desk.position.set(5.4, 0.52, -1.6);
  bGroup.add(desk);
  const camilleIn = buildCharacterModel(NPCS.radiance.outfit);
  camilleIn.group.position.set(5.4, 0.02, -2.55);
  bGroup.add(camilleIn.group);
  const camBadge = makeRoomBadge('Radiance', 'La Boutique Director [E]', '#f4cf6a');
  camBadge.position.set(5.4, 2.55, -2.55);
  bGroup.add(camBadge);

  // Glowing Exit Arch
  const bExitDoor = new THREE.Mesh(new THREE.BoxGeometry(3.6, 4.6, 0.25), glowGold);
  bExitDoor.position.set(0, 2.3, 10.65);
  bGroup.add(bExitDoor);
  const bExitPad = makePadRing('#f4cf6a', 1.35);
  bExitPad.position.set(0, 0.04, 9.2);
  bGroup.add(bExitPad);
  pulseRings.push(bExitPad);
  const bExitBadge = makeRoomBadge('EXIT TO CITY', 'Aurelia Boulevard [E]', '#ffe399');
  bExitBadge.position.set(0, 3.0, 9.5);
  bGroup.add(bExitBadge);

  // =========================================================================
  // 2. EL DORADO GRAND CASINO — WALK-IN FLOOR
  // =========================================================================
  const cGroup = new THREE.Group();
  cGroup.visible = false;
  root.add(cGroup);

  cGroup.add(new THREE.HemisphereLight('#e59cb8', '#140814', 0.44));
  const cLight1 = new THREE.PointLight('#ffc76b', 20, 32, 1.5);
  cLight1.position.set(0, 8.2, 0);
  cGroup.add(cLight1);
  const cLight2 = new THREE.PointLight('#e8327c', 12, 22, 1.5);
  cLight2.position.set(-8, 5.5, -2);
  cGroup.add(cLight2);
  const cLight3 = new THREE.PointLight('#1bc8e0', 11, 22, 1.5);
  cLight3.position.set(8, 5.5, -2);
  cGroup.add(cLight3);

  // Plush crimson casino carpet + marble walkway cross
  const cFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 24),
    new THREE.MeshStandardMaterial({ color: '#470b1a', roughness: 0.78 })
  );
  cFloor.rotation.x = -Math.PI / 2;
  cGroup.add(cFloor);

  const cCrossWalk = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 24), darkMarble);
  cCrossWalk.rotation.x = -Math.PI / 2;
  cCrossWalk.position.y = 0.015;
  cGroup.add(cCrossWalk);

  // Walls + Ribbed Turquoise Dome overhead
  const cWallH = 9.5;
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(28.5, cWallH, 0.5), darkMarble);
  cBack.position.set(0, cWallH / 2, -12);
  cGroup.add(cBack);
  const cFront = new THREE.Mesh(new THREE.BoxGeometry(28.5, cWallH, 0.5), darkMarble);
  cFront.position.set(0, cWallH / 2, 12);
  cGroup.add(cFront);
  [-14, 14].forEach((wx) => {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.5, cWallH, 24.5), darkMarble);
    w.position.set(wx, cWallH / 2, 0);
    cGroup.add(w);
  });

  const cDome = new THREE.Mesh(
    new THREE.SphereGeometry(16, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({
      color: '#0c4f5c',
      emissive: '#0891b2',
      emissiveIntensity: 0.35,
      side: THREE.BackSide,
    })
  );
  cDome.position.y = 7.2;
  cGroup.add(cDome);

  const cChand = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.16, 10, 48), glowGold);
  cChand.rotation.x = Math.PI / 2;
  cChand.position.y = 8.4;
  cGroup.add(cChand);
  rotators.push({ obj: cChand, speed: 0.35, axis: 'z' });

  const cSign = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 2.2),
    new THREE.MeshBasicMaterial({
      map: createSignTexture('EL DORADO', 'HIGH-ROLLER FLOOR', '#240814', '#ffd86b', '#ff3d8b', 1024, 220),
    })
  );
  cSign.position.set(0, 6.8, -11.65);
  cGroup.add(cSign);

  // Bank of 6 Glowing 3D Slot Machines (West Wall)
  for (let i = 0; i < 6; i++) {
    const z = -6.5 + i * 2.5;
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.35, 1.45), goldMat);
    body.position.set(-10.8, 1.18, z);
    cGroup.add(body);
    const scrMat = new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? '#ff66b2' : '#5ce8ff',
      emissive: i % 2 === 0 ? '#ff1f8e' : '#00d9ff',
      emissiveIntensity: 2.0,
    });
    const scr = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 1.1), scrMat);
    scr.position.set(-10.1, 1.42, z);
    cGroup.add(scr);
    slotScreens.push(scr);
  }
  const slotPad = makePadRing('#ffd86b', 1.4);
  slotPad.position.set(-8.0, 0.04, 0);
  cGroup.add(slotPad);
  pulseRings.push(slotPad);
  const slotBadge = makeRoomBadge('GOLDEN SLOTS', 'PLAY REELS [E]', '#ffd86b');
  slotBadge.position.set(-9.2, 3.0, 0);
  cGroup.add(slotBadge);

  // Vice Blackjack Emerald Velvet Table (Center-East)
  const bjBase = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.35, 0.95, 20), goldMat);
  bjBase.position.set(7.2, 0.48, 2.5);
  cGroup.add(bjBase);
  const bjFelt = new THREE.Mesh(
    new THREE.CylinderGeometry(2.05, 2.05, 0.08, 20),
    new THREE.MeshStandardMaterial({ color: '#0f5c41', roughness: 0.85 })
  );
  bjFelt.position.set(7.2, 0.98, 2.5);
  cGroup.add(bjFelt);
  const bjPad = makePadRing('#52e594', 1.35);
  bjPad.position.set(4.5, 0.04, 2.5);
  cGroup.add(bjPad);
  pulseRings.push(bjPad);
  const bjBadge = makeRoomBadge('VICE BLACKJACK', 'DEAL 21 [E]', '#52e594');
  bjBadge.position.set(7.2, 2.5, 2.5);
  cGroup.add(bjBadge);

  // Spinning 3D High-Roller Roulette Table (North-East)
  const rBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.95, 2.4), darkMarble);
  rBase.position.set(6.8, 0.48, -5.2);
  cGroup.add(rBase);
  const rWheel = new THREE.Group();
  rWheel.position.set(5.8, 1.05, -5.2);
  const rBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.8, 0.24, 24), goldMat);
  rWheel.add(rBowl);
  const rInner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.76, 0.27, 16),
    new THREE.MeshStandardMaterial({ color: '#991b2e', metalness: 0.4, roughness: 0.3 })
  );
  rWheel.add(rInner);
  const rSpoke = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.12), glowGold);
  rSpoke.position.y = 0.2;
  rWheel.add(rSpoke);
  cGroup.add(rWheel);
  rotators.push({ obj: rWheel, speed: 2.2 });

  const rPad = makePadRing('#ff4d94', 1.35);
  rPad.position.set(4.4, 0.04, -5.2);
  cGroup.add(rPad);
  pulseRings.push(rPad);
  const rBadge = makeRoomBadge('GOLD ROULETTE', 'SPIN WHEEL (14×) [E]', '#ff6b9d');
  rBadge.position.set(6.8, 2.5, -5.2);
  cGroup.add(rBadge);

  // Gentleman Fabian VIP Stage
  const vikStage = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 0.35, 24), goldMat);
  vikStage.position.set(0, 0.18, -7.8);
  cGroup.add(vikStage);
  const vikIn = buildCharacterModel(NPCS.fabian.outfit);
  vikIn.group.position.set(0, 0.36, -7.8);
  cGroup.add(vikIn.group);
  const vikBadge = makeRoomBadge('Gentleman Fabian', 'Speak / High-Roller Duel [E]', '#fb7185');
  vikBadge.position.set(0, 2.95, -7.8);
  cGroup.add(vikBadge);

  // Casino Exit
  const cExit = new THREE.Mesh(new THREE.BoxGeometry(4.0, 4.8, 0.25), glowRose);
  cExit.position.set(0, 2.4, 11.65);
  cGroup.add(cExit);
  const cExitPad = makePadRing('#ff4d94', 1.4);
  cExitPad.position.set(0, 0.04, 10.1);
  cGroup.add(cExitPad);
  pulseRings.push(cExitPad);
  const cExitBadge = makeRoomBadge('EXIT TO CITY', 'El Dorado Plaza [E]', '#ffd86b');
  cExitBadge.position.set(0, 3.0, 10.4);
  cGroup.add(cExitBadge);

  // =========================================================================
  // 3. LORD CONTEXT MART — BIO-DOME WALK-IN PAVILION
  // =========================================================================
  const mGroup = new THREE.Group();
  mGroup.visible = false;
  root.add(mGroup);

  mGroup.add(new THREE.HemisphereLight('#8ce5c2', '#091a16', 0.48));
  const mLight = new THREE.PointLight('#52d6a0', 16, 26, 1.5);
  mLight.position.set(0, 6.8, 0);
  mGroup.add(mLight);

  const mFloor = new THREE.Mesh(new THREE.PlaneGeometry(22, 20), darkMarble);
  mFloor.rotation.x = -Math.PI / 2;
  mGroup.add(mFloor);

  // Octagonal emerald glass dome walls
  const mWallRing = new THREE.Mesh(
    new THREE.CylinderGeometry(11.8, 11.8, 8.2, 8, 1, true),
    new THREE.MeshStandardMaterial({ color: '#0d2621', metalness: 0.4, roughness: 0.3, side: THREE.BackSide })
  );
  mWallRing.position.y = 4.1;
  mGroup.add(mWallRing);

  const mRoofRing = new THREE.Mesh(new THREE.TorusGeometry(6.5, 0.14, 8, 32), glowEmerald);
  mRoofRing.rotation.x = Math.PI / 2;
  mRoofRing.position.y = 7.6;
  mGroup.add(mRoofRing);

  const mSign = new THREE.Mesh(
    new THREE.PlaneGeometry(9.2, 1.9),
    new THREE.MeshBasicMaterial({
      map: createSignTexture('AURUM MART', 'BIO-DOME · EVOLUTION STONES · ADOPTION', '#07211a', '#6ee7b7', '#f4cf6a', 1024, 210),
    })
  );
  mSign.position.set(0, 6.2, -9.8);
  mGroup.add(mSign);

  // Live Evolved 3D Fakémon Holographic Showcase Tubes (Draghastor & Discaled!)
  (
    [
      { x: -6.2, z: -4.2, id: 'draghastor' as const, label: 'DRAGHASTOR · APEX' },
      { x: 6.2, z: -4.2, id: 'discaled' as const, label: 'DISCALED · APEX' },
    ] as const
  ).forEach((sc) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 0.45, 24), goldMat);
    base.position.set(sc.x, 0.22, sc.z);
    mGroup.add(base);
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(1.65, 1.65, 3.8, 24, 1, true),
      new THREE.MeshStandardMaterial({
        color: '#6ee7b7',
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    tube.position.set(sc.x, 2.3, sc.z);
    mGroup.add(tube);
    const vh = buildViceModel(sc.id, 0.72, 2);
    vh.group.position.set(sc.x, 0.55, sc.z);
    mGroup.add(vh.group);
    animatedVices.push(vh);
    rotators.push({ obj: vh.group, speed: 0.55 });
    const lb = makeRoomBadge(sc.label, 'Stage II Preview', '#6ee7b7');
    lb.position.set(sc.x, 4.4, sc.z);
    mGroup.add(lb);
  });

  // Free Healing Pod Station (West-Center)
  const healRing = makePadRing('#38e8ff', 1.45);
  healRing.position.set(-5.2, 0.04, 2.8);
  mGroup.add(healRing);
  pulseRings.push(healRing);
  const healPod = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.08, 8, 32), glowCyan);
  healPod.rotation.x = Math.PI / 2;
  healPod.position.set(-5.2, 2.2, 2.8);
  mGroup.add(healPod);
  const healBadge = makeRoomBadge('VICE HEALING POD', 'FREE FULL RESTORE [E]', '#38e8ff');
  healBadge.position.set(-5.2, 3.1, 2.8);
  mGroup.add(healBadge);

  // Supply & Adoption Counter + Lord Context (L)
  const mCounter = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.05, 1.2), goldMat);
  mCounter.position.set(0, 0.52, -4.8);
  mGroup.add(mCounter);
  const marisIn = buildCharacterModel(NPCS.lord_context.outfit);
  marisIn.group.position.set(0, 0.02, -6.1);
  mGroup.add(marisIn.group);
  const marisBadge = makeRoomBadge('SUPPLY COUNTER', 'BUY STONES & ADOPT VICES [E]', '#52e594');
  marisBadge.position.set(0, 2.8, -5.2);
  mGroup.add(marisBadge);

  // Mart Exit
  const mExit = new THREE.Mesh(new THREE.BoxGeometry(3.6, 4.4, 0.25), glowEmerald);
  mExit.position.set(0, 2.2, 9.6);
  mGroup.add(mExit);
  const mExitPad = makePadRing('#52e594', 1.35);
  mExitPad.position.set(0, 0.04, 8.2);
  mGroup.add(mExitPad);
  pulseRings.push(mExitPad);
  const mExitBadge = makeRoomBadge('EXIT TO CITY', 'Aurum Quarter [E]', '#6ee7b7');
  mExitBadge.position.set(0, 2.9, 8.5);
  mGroup.add(mExitBadge);

  // =========================================================================
  // 4. BATTLE TOWER GRAND ATRIUM — WALK-IN LOBBY
  // =========================================================================
  const tGroup = new THREE.Group();
  const tReflectors: Reflector[] = [];
  tGroup.visible = false;
  root.add(tGroup);

  tGroup.add(new THREE.HemisphereLight('#f0cb8c', '#120d1f', 0.46));
  const tLight = new THREE.PointLight('#f2ad3b', 22, 38, 1.5);
  tLight.position.set(0, 11.5, 0);
  tGroup.add(tLight);

  const tFloorMirror = new Reflector(new THREE.PlaneGeometry(26, 26), {
    clipBias: 0.003,
    textureWidth: 320,
    textureHeight: 320,
    color: 0x322b3d,
    multisample: 0,
    shader: createLinearReflectorShader(),
  });
  throttleReflector(tFloorMirror, 2);
  tFloorMirror.rotation.x = -Math.PI / 2;
  tFloorMirror.position.y = 0.002;
  tGroup.add(tFloorMirror);
  tReflectors.push(tFloorMirror);
  allReflectors.push(tFloorMirror);

  const tFloorOverlay = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 26),
    new THREE.MeshStandardMaterial({ map: darkTex, roughness: 0.14, metalness: 0.35, transparent: true, opacity: 0.76 })
  );
  tFloorOverlay.rotation.x = -Math.PI / 2;
  tFloorOverlay.position.y = 0.014;
  tGroup.add(tFloorOverlay);

  // Soaring cathedral gilded cylinder shaft
  const tShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(13.8, 13.8, 22, 12, 1, true),
    new THREE.MeshStandardMaterial({ color: '#14101d', metalness: 0.5, roughness: 0.3, side: THREE.BackSide })
  );
  tShaft.position.y = 11;
  tGroup.add(tShaft);

  // Floating ascending golden floor rings soaring overhead!
  [6.5, 10.5, 14.5, 18.5].forEach((ry, i) => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(10.5 - i * 1.1, 0.18, 10, 48), i % 2 === 0 ? glowGold : goldMat);
    r.rotation.x = Math.PI / 2;
    r.position.y = ry;
    tGroup.add(r);
    rotators.push({ obj: r, speed: (i % 2 === 0 ? 1 : -1) * 0.25, axis: 'z' });
  });

  // 4 Giant Backlit Key-Art Banners flanking the atrium
  [
    { x: -10.5, z: -4, ry: Math.PI / 2.6, img: '/assets/portrait-the-owner.jpg' },
    { x: 10.5, z: -4, ry: -Math.PI / 2.6, img: '/assets/portrait-senior.jpg' },
    { x: -10.5, z: 4, ry: Math.PI / 1.8, img: '/assets/portrait-radiance.jpg' },
    { x: 10.5, z: 4, ry: -Math.PI / 1.8, img: '/assets/portrait-lord-context.jpg' },
  ].forEach((bn) => {
    const tex = texLoader.load(bn.img);
    tex.colorSpace = THREE.SRGBColorSpace;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.8, 0.2), goldMat);
    frame.position.set(bn.x, 4.2, bn.z);
    frame.rotation.y = bn.ry;
    tGroup.add(frame);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(3.45, 3.45), new THREE.MeshBasicMaterial({ map: tex, color: '#d8d2c6' }));
    pic.position.set(bn.x + Math.sin(bn.ry) * 0.14, 4.2, bn.z + Math.cos(bn.ry) * 0.14);
    pic.rotation.y = bn.ry;
    tGroup.add(pic);
  });

  // Centerpiece floating rotating 24K Battle Tower Crown sculpture
  const tCrown = new THREE.Group();
  tCrown.position.set(0, 3.6, 0);
  const tcBand = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.2, 10, 32), glowGold);
  tcBand.rotation.x = Math.PI / 2;
  tCrown.add(tcBand);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.15, 4), goldMat);
    sp.position.set(Math.cos(a) * 1.45, 0.65, Math.sin(a) * 1.45);
    tCrown.add(sp);
  }
  tGroup.add(tCrown);
  rotators.push({ obj: tCrown, speed: 0.75 });

  // Golden Express Elevator Arch (North)
  const elevFrame = new THREE.Mesh(new THREE.BoxGeometry(5.6, 6.4, 0.6), goldMat);
  elevFrame.position.set(0, 3.2, -10.8);
  tGroup.add(elevFrame);
  const elevDoor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.4, 0.72), glowGold);
  elevDoor.position.set(0, 2.75, -10.8);
  tGroup.add(elevDoor);
  const elevPad = makePadRing('#ffd86b', 1.65);
  elevPad.position.set(0, 0.04, -8.8);
  tGroup.add(elevPad);
  pulseRings.push(elevPad);
  const elevBadge = makeRoomBadge('EXPRESS ELEVATOR', 'SELECT FLOOR 1–10 [E]', '#ffd86b');
  elevBadge.position.set(0, 3.8, -9.2);
  tGroup.add(elevBadge);

  // Senior (L) welcoming challengers beside elevator
  const elenaIn = buildCharacterModel(NPCS.senior.outfit);
  elenaIn.group.position.set(4.8, 0.02, -7.8);
  elenaIn.group.rotation.y = -0.5;
  tGroup.add(elenaIn.group);
  const elenaBadge = makeRoomBadge('Senior (L)', 'Grand Champion [E]', '#ffd86b');
  elenaBadge.position.set(4.8, 2.65, -7.8);
  tGroup.add(elenaBadge);

  // Tower Lobby Exit
  const tExit = new THREE.Mesh(new THREE.BoxGeometry(4.0, 4.8, 0.25), glowGold);
  tExit.position.set(0, 2.4, 11.4);
  tGroup.add(tExit);
  const tExitPad = makePadRing('#ffd86b', 1.45);
  tExitPad.position.set(0, 0.04, 9.8);
  tGroup.add(tExitPad);
  pulseRings.push(tExitPad);
  const tExitBadge = makeRoomBadge('EXIT TO CITY', 'Battle Tower Plaza [E]', '#ffe399');
  tExitBadge.position.set(0, 3.0, 10.1);
  tGroup.add(tExitBadge);

  // =========================================================================
  // ROOM REGISTRY
  // =========================================================================
  const rooms: Record<InteriorId, InteriorRoomConfig> = {
    boutique: {
      id: 'boutique',
      title: 'LA BOUTIQUE · SALON',
      bounds: { minX: -10.2, maxX: 10.2, minZ: -9.5, maxZ: 9.8 },
      spawn: [0, 0.08, 7.2],
      spawnYaw: Math.PI,
      exitReturnWorld: [-25.5, -10, Math.PI / 2],
      group: bGroup,
      reflectors: bReflectors,
      interactions: [
        {
          id: 'in-boutique-fit',
          type: 'boutique',
          label: 'Open 3D Wardrobe Salon',
          sublabel: 'Buy & Try On Couture Outfits',
          keyHint: 'E',
          position: [0, 0, -5.2],
          radius: 4.0,
        },
        {
          id: 'in-boutique-radiance',
          type: 'npc',
          label: 'Speak with Radiance',
          sublabel: 'Creative Director · La Boutique',
          keyHint: 'E',
          position: [5.4, 0, -2.0],
          radius: 3.4,
          npcId: 'radiance',
        },
        {
          id: 'in-boutique-exit',
          type: 'interior_exit',
          label: 'Exit to Aurelia Boulevard',
          sublabel: 'Leave La Boutique',
          keyHint: 'E',
          position: [0, 0, 9.2],
          radius: 2.8,
        },
      ],
    },
    casino: {
      id: 'casino',
      title: 'EL DORADO · VIP FLOOR',
      bounds: { minX: -12.0, maxX: 12.0, minZ: -10.2, maxZ: 10.6 },
      spawn: [0, 0.08, 8.0],
      spawnYaw: Math.PI,
      exitReturnWorld: [25.2, -9, -Math.PI / 2],
      group: cGroup,
      reflectors: [],
      interactions: [
        {
          id: 'in-casino-slots',
          type: 'casino_table',
          label: 'Play Golden Crown Slots',
          sublabel: 'Jackpots up to 15×',
          keyHint: 'E',
          position: [-8.0, 0, 0],
          radius: 4.8,
          casinoTab: 'slots',
        },
        {
          id: 'in-casino-bj',
          type: 'casino_table',
          label: 'Play Vice Blackjack (21)',
          sublabel: 'Natural 21 pays 2.5×',
          keyHint: 'E',
          position: [4.8, 0, 2.5],
          radius: 3.8,
          casinoTab: 'blackjack',
        },
        {
          id: 'in-casino-roulette',
          type: 'casino_table',
          label: 'Play High-Roller Roulette',
          sublabel: 'Gold Zero pays 14×',
          keyHint: 'E',
          position: [4.8, 0, -5.2],
          radius: 3.8,
          casinoTab: 'roulette',
        },
        {
          id: 'in-casino-fabian',
          type: 'npc',
          label: 'Speak with Gentleman Fabian',
          sublabel: 'Casino Director · Duel Available',
          keyHint: 'E',
          position: [0, 0, -7.8],
          radius: 4.0,
          npcId: 'fabian',
        },
        {
          id: 'in-casino-exit',
          type: 'interior_exit',
          label: 'Exit to El Dorado Plaza',
          sublabel: 'Leave Grand Casino',
          keyHint: 'E',
          position: [0, 0, 10.1],
          radius: 2.9,
        },
      ],
    },
    mart: {
      id: 'mart',
      title: 'AURUM MART · BIO-DOME',
      bounds: { minX: -9.5, maxX: 9.5, minZ: -8.6, maxZ: 8.8 },
      spawn: [0, 0.08, 6.2],
      spawnYaw: Math.PI,
      exitReturnWorld: [-23.2, -35, Math.PI / 2],
      group: mGroup,
      reflectors: [],
      interactions: [
        {
          id: 'in-mart-shop',
          type: 'mart',
          label: 'Open Aurum Supply & Adoption',
          sublabel: 'Potions · Evolution Stones · Vices',
          keyHint: 'E',
          position: [0, 0, -4.0],
          radius: 3.8,
        },
        {
          id: 'in-mart-heal',
          type: 'fountain',
          label: 'Use Vice Healing Pod',
          sublabel: 'Restore 100% Squad HP (Free)',
          keyHint: 'E',
          position: [-5.2, 0, 2.8],
          radius: 3.2,
        },
        {
          id: 'in-mart-exit',
          type: 'interior_exit',
          label: 'Exit to Aurum Quarter',
          sublabel: 'Leave Bio-Dome',
          keyHint: 'E',
          position: [0, 0, 8.2],
          radius: 2.7,
        },
      ],
    },
    tower_lobby: {
      id: 'tower_lobby',
      title: 'BATTLE TOWER · ATRIUM',
      bounds: { minX: -10.8, maxX: 10.8, minZ: -9.8, maxZ: 10.4 },
      spawn: [0, 0.08, 7.6],
      spawnYaw: Math.PI,
      exitReturnWorld: [0, -34.5, 0],
      group: tGroup,
      reflectors: tReflectors,
      interactions: [
        {
          id: 'in-tower-elev',
          type: 'tower',
          label: 'Enter Express Elevator',
          sublabel: 'Challenge Floors 1–10',
          keyHint: 'E',
          position: [0, 0, -8.8],
          radius: 3.8,
        },
        {
          id: 'in-tower-senior',
          type: 'npc',
          label: 'Speak with Senior (L)',
          sublabel: 'Battle Tower Grand Champion',
          keyHint: 'E',
          position: [4.8, 0, -7.8],
          radius: 3.6,
          npcId: 'senior',
        },
        {
          id: 'in-tower-exit',
          type: 'interior_exit',
          label: 'Exit to Battle Tower Plaza',
          sublabel: 'Leave Atrium',
          keyHint: 'E',
          position: [0, 0, 9.8],
          radius: 2.9,
        },
      ],
    },
  };

  const showRoom = (id: InteriorId | null) => {
    root.visible = id !== null;
    (Object.keys(rooms) as InteriorId[]).forEach((key) => {
      rooms[key].group.visible = key === id;
    });
  };

  const setReflectionsEnabled = (enabled: boolean) => {
    allReflectors.forEach((ref) => {
      ref.visible = enabled;
    });
  };

  const update = (t: number, dt: number) => {
    if (!root.visible) return;
    rotators.forEach((r) => {
      r.obj.rotation[r.axis ?? 'y'] += r.speed * dt;
    });
    animatedVices.forEach((vh) => animateVice(vh, t, 0.9));
    pulseRings.forEach((pr, i) => {
      const s = 1 + Math.sin(t * 2.8 + i) * 0.06;
      pr.scale.set(s, s, 1);
    });
    slotScreens.forEach((scr, i) => {
      const m = scr.material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = 1.4 + Math.sin(t * 4.5 + i * 0.9) * 0.85;
    });
  };

  return { root, rooms, showRoom, setReflectionsEnabled, update };
}
