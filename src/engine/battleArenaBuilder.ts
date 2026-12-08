import * as THREE from 'three';
import { createArenaFloorTexture, createContactShadowTexture } from './textures';
import { Spring1D } from './motion3d';
import { animateVice, buildViceModel, type AnimatedViceHandle } from './viceModels';
import { ELEMENT_META } from '../data/vices';
import { BATTLE_DIMENSIONS } from '../data/openWorldExtras';
import type { BattleDimensionId, EvolutionStage, ViceElement, ViceId } from '../types/game';

interface ActiveVfx {
  group: THREE.Group;
  age: number;
  duration: number;
  start: THREE.Vector3;
  end: THREE.Vector3;
  kind: 'projectile' | 'burst' | 'heal';
  particles: { mesh: THREE.Mesh; vel: THREE.Vector3 }[];
}

export interface BattleArenaHandles {
  root: THREE.Group;
  setVices: (
    playerId: ViceId,
    enemyId: ViceId,
    playerStage?: EvolutionStage,
    enemyStage?: EvolutionStage
  ) => void;
  setDimension: (dim: BattleDimensionId) => void;
  triggerAttackVfx: (
    attacker: 'player' | 'enemy',
    element: ViceElement,
    category: 'attack' | 'special' | 'heal' | 'buff' | 'ultimate'
  ) => void;
  update: (t: number, dt: number, camera: THREE.PerspectiveCamera) => void;
}

export function buildBattleArena(): BattleArenaHandles {
  const root = new THREE.Group();
  root.visible = false;

  // Offset far above the sky so it sits cleanly over golden clouds without interfering with City colliders
  const arenaY = 240;
  root.position.set(0, arenaY, 0);

  // Dramatic calibrated 3-point penthouse arena lighting
  const hemi = new THREE.HemisphereLight('#ffd299', '#19102e', 0.46);
  root.add(hemi);

  const key = new THREE.DirectionalLight('#ffca7d', 1.65);
  key.position.set(-10, 18, 10);
  key.castShadow = true;
  root.add(key);

  const rimCyan = new THREE.PointLight('#2ecce8', 10, 28, 1.5);
  rimCyan.position.set(9, 6, -8);
  root.add(rimCyan);

  const rimGold = new THREE.PointLight('#e8991e', 12, 30, 1.5);
  rimGold.position.set(-9, 6, 8);
  root.add(rimGold);

  // Dynamic Dimension backdrop dome dedicated to Arena
  const bgMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color('#0f0a26') },
      uMid: { value: new THREE.Color('#541f4e') },
      uHorizon: { value: new THREE.Color('#ba583c') },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 bot = uTop * 0.65;
        vec3 c = mix(bot, uHorizon, smoothstep(0.28, 0.50, h));
        c = mix(c, uMid, smoothstep(0.50, 0.68, h));
        c = mix(c, uTop, smoothstep(0.68, 0.96, h));
        float sun = max(dot(normalize(vDir), normalize(vec3(0.25, 0.12, -0.95))), 0.0);
        c += vec3(0.95, 0.78, 0.48) * pow(sun, 24.0) * 0.36;
        gl_FragColor = vec4(min(c, vec3(1.05)), 1.0);
      }
    `,
  });
  root.add(new THREE.Mesh(new THREE.SphereGeometry(120, 24, 18), bgMat));

  const setDimension = (dim: BattleDimensionId) => {
    const def = BATTLE_DIMENSIONS[dim] ?? BATTLE_DIMENSIONS.sky_deck;
    bgMat.uniforms.uTop.value.set(def.skyTop).multiplyScalar(0.88);
    bgMat.uniforms.uMid.value.set(def.skyMid).multiplyScalar(0.82);
    bgMat.uniforms.uHorizon.value.set(def.skyHorizon).multiplyScalar(0.72);
    rimCyan.color.set(def.rimColor);
    rimGold.color.set(def.ringColor);
  };

  // Ornate Art-Deco Penthouse Floor Disc
  const floorTex = createArenaFloorTexture();
  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(11.5, 12.2, 1.2, 48),
    new THREE.MeshStandardMaterial({
      map: floorTex,
      metalness: 0.55,
      roughness: 0.2,
    })
  );
  floor.position.y = -0.6;
  floor.receiveShadow = true;
  root.add(floor);

  const goldMat = new THREE.MeshStandardMaterial({
    color: '#c2902d',
    metalness: 0.86,
    roughness: 0.26,
  });
  const glowGoldMat = new THREE.MeshStandardMaterial({
    color: '#f5cb6c',
    emissive: '#d68416',
    emissiveIntensity: 1.25,
  });

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(11.6, 0.22, 12, 64), glowGoldMat);
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = 0.05;
  root.add(outerRing);

  const rotatingHalo = new THREE.Mesh(new THREE.TorusGeometry(14.5, 0.14, 8, 64), glowGoldMat);
  rotatingHalo.rotation.x = Math.PI / 2;
  rotatingHalo.position.y = -1.8;
  root.add(rotatingHalo);

  // 8 Towering Gilded Penthouse Columns w/ Floating Light Orbs
  const pillarOrbs: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const r = 10.7;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 7.2, 8), goldMat);
    col.position.set(Math.cos(a) * r, 3.6, Math.sin(a) * r);
    root.add(col);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 1), glowGoldMat);
    orb.position.set(Math.cos(a) * r, 7.9, Math.sin(a) * r);
    root.add(orb);
    pillarOrbs.push(orb);
  }

  // Distant floating illuminated skyscraper spires below the penthouse rim
  const spireMat = new THREE.MeshStandardMaterial({
    color: '#181424',
    emissive: '#ffb84d',
    emissiveIntensity: 0.28,
    metalness: 0.7,
    roughness: 0.35,
  });
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const dist = 28 + (i % 3) * 14;
    const h = 18 + (i % 5) * 9;
    const s = new THREE.Mesh(new THREE.BoxGeometry(4.5, h, 4.5), spireMat);
    s.position.set(Math.cos(a) * dist, -h / 2 - 4 + (i % 4) * 3.5, Math.sin(a) * dist);
    root.add(s);
  }

  // Player & Enemy Pedestal Rings
  const playerBasePos = new THREE.Vector3(-3.4, 0, 2.8);
  const enemyBasePos = new THREE.Vector3(3.4, 0, -2.8);

  [playerBasePos, enemyBasePos].forEach((pos, idx) => {
    const pad = new THREE.Mesh(
      new THREE.RingGeometry(1.6, 1.92, 32),
      new THREE.MeshBasicMaterial({
        color: idx === 0 ? '#ffd86b' : '#ff4d8b',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7,
      })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(pos.x, 0.04, pos.z);
    root.add(pad);
  });

  // Soft AO contact shadow discs under both active combatant Vices
  const battleAoTex = createContactShadowTexture(0.68);
  [playerBasePos, enemyBasePos].forEach((pos) => {
    const ao = new THREE.Mesh(
      new THREE.PlaneGeometry(3.5, 3.5),
      new THREE.MeshBasicMaterial({ map: battleAoTex, transparent: true, opacity: 0.78, depthWrite: false })
    );
    ao.rotation.x = -Math.PI / 2;
    ao.position.set(pos.x, 0.048, pos.z);
    root.add(ao);
  });

  const playerSlot = new THREE.Group();
  playerSlot.position.copy(playerBasePos);
  playerSlot.lookAt(enemyBasePos.clone().add(new THREE.Vector3(0, arenaY, 0)));
  root.add(playerSlot);

  const enemySlot = new THREE.Group();
  enemySlot.position.copy(enemyBasePos);
  enemySlot.lookAt(playerBasePos.clone().add(new THREE.Vector3(0, arenaY, 0)));
  root.add(enemySlot);

  let playerHandle: AnimatedViceHandle | null = null;
  let enemyHandle: AnimatedViceHandle | null = null;
  let playerLunge = 0;
  let enemyLunge = 0;
  let playerHit = 0;
  let enemyHit = 0;
  let cameraShake = 0;
  let hitStopTimer = 0;
  const pSquash = new Spring1D(1, 220, 14);
  const eSquash = new Spring1D(1, 220, 14);

  const vfxList: ActiveVfx[] = [];

  const clearGroup = (g: THREE.Group) => {
    while (g.children.length > 0) {
      g.remove(g.children[0]);
    }
  };

  let pBaseScale = 1.48;
  let eBaseScale = 1.56;

  const setVices = (
    playerId: ViceId,
    enemyId: ViceId,
    playerStage: EvolutionStage = 1,
    enemyStage: EvolutionStage = 1
  ) => {
    clearGroup(playerSlot);
    clearGroup(enemySlot);

    playerHandle = buildViceModel(playerId, 1.48, playerStage);
    pBaseScale = playerHandle.group.scale.x;
    playerSlot.add(playerHandle.group);
    playerSlot.position.copy(playerBasePos);
    // Rotate toward enemy in local arena coords
    playerSlot.rotation.y = Math.atan2(enemyBasePos.x - playerBasePos.x, enemyBasePos.z - playerBasePos.z);

    enemyHandle = buildViceModel(enemyId, 1.56, enemyStage);
    eBaseScale = enemyHandle.group.scale.x;
    enemySlot.add(enemyHandle.group);
    enemySlot.position.copy(enemyBasePos);
    enemySlot.rotation.y = Math.atan2(playerBasePos.x - enemyBasePos.x, playerBasePos.z - enemyBasePos.z);
  };

  const triggerAttackVfx = (
    attacker: 'player' | 'enemy',
    element: ViceElement,
    category: 'attack' | 'special' | 'heal' | 'buff' | 'ultimate'
  ) => {
    const colHex = ELEMENT_META[element].color;
    const isSelf = category === 'heal' || category === 'buff';
    const start = (attacker === 'player' ? playerBasePos : enemyBasePos).clone().add(new THREE.Vector3(0, 1.5, 0));
    const end = isSelf
      ? start.clone()
      : (attacker === 'player' ? enemyBasePos : playerBasePos).clone().add(new THREE.Vector3(0, 1.5, 0));

    if (!isSelf) {
      if (attacker === 'player') {
        playerLunge = 1.0;
        enemyHit = 1.0;
      } else {
        enemyLunge = 1.0;
        playerHit = 1.0;
      }
      cameraShake = category === 'ultimate' ? 0.55 : 0.25;
    }

    const vfxGroup = new THREE.Group();
    root.add(vfxGroup);
    const particles: { mesh: THREE.Mesh; vel: THREE.Vector3 }[] = [];

    const mat = new THREE.MeshStandardMaterial({
      color: colHex,
      emissive: colHex,
      emissiveIntensity: category === 'ultimate' ? 3.4 : 2.5,
      transparent: true,
      opacity: 0.95,
    });

    if (isSelf) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.08, 8, 32), mat);
      ring.rotation.x = Math.PI / 2;
      ring.position.copy(start).setY(0.3);
      vfxGroup.add(ring);
      particles.push({ mesh: ring, vel: new THREE.Vector3(0, 3.2, 0) });

      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mat);
        p.position.set(start.x + Math.cos(a) * 1.4, 0.4, start.z + Math.sin(a) * 1.4);
        vfxGroup.add(p);
        particles.push({ mesh: p, vel: new THREE.Vector3(Math.cos(a) * 0.6, 2.4 + Math.random() * 1.4, Math.sin(a) * 0.6) });
      }
      vfxList.push({ group: vfxGroup, age: 0, duration: 0.78, start, end, kind: 'heal', particles });
    } else {
      // Main energy orb / shockwave + trailing burst
      const count = category === 'ultimate' ? 28 : 16;
      const coreSize = category === 'ultimate' ? 0.85 : 0.48;
      const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(coreSize, 1), mat);
      orb.position.copy(start);
      vfxGroup.add(orb);
      particles.push({ mesh: orb, vel: new THREE.Vector3() });

      const shock = new THREE.Mesh(new THREE.TorusGeometry(category === 'ultimate' ? 2.2 : 1.2, 0.1, 8, 28), mat);
      shock.position.copy(end);
      shock.rotation.x = Math.PI / 2;
      shock.visible = false;
      vfxGroup.add(shock);
      particles.push({ mesh: shock, vel: new THREE.Vector3(0, 0.1, 0) });

      for (let i = 0; i < count; i++) {
        const sp = new THREE.Mesh(new THREE.OctahedronGeometry(category === 'ultimate' ? 0.24 : 0.16, 0), mat);
        sp.position.copy(end);
        sp.visible = false;
        vfxGroup.add(sp);
        const dir = new THREE.Vector3(
          (Math.random() - 0.5) * 8,
          Math.random() * 5 + 0.8,
          (Math.random() - 0.5) * 8
        );
        particles.push({ mesh: sp, vel: dir });
      }
      vfxList.push({
        group: vfxGroup,
        age: 0,
        duration: category === 'ultimate' ? 0.95 : 0.68,
        start,
        end,
        kind: 'projectile',
        particles,
      });
    }
  };

  const update = (t: number, dt: number, _camera: THREE.PerspectiveCamera) => {
    // Brief Motion3D impact hit-stop freeze for juicy physical battle punches
    if (hitStopTimer > 0) {
      hitStopTimer = Math.max(0, hitStopTimer - dt);
      dt *= 0.14;
    }

    rotatingHalo.rotation.z = t * 0.25;
    pillarOrbs.forEach((o, i) => {
      o.position.y = 7.9 + Math.sin(t * 2 + i) * 0.35;
      o.rotation.y = t * 1.1;
    });

    const pSq = THREE.MathUtils.clamp(pSquash.step(dt, 1), 0.72, 1.3);
    const eSq = THREE.MathUtils.clamp(eSquash.step(dt, 1), 0.72, 1.3);

    if (playerHandle) {
      animateVice(playerHandle, t, 1.15);
      if (playerLunge > 0) {
        const prev = playerLunge;
        playerLunge = Math.max(0, playerLunge - dt * 2.8);
        if (prev > 0.92 && playerLunge <= 0.92) pSquash.impulse(2.8);
        const f = Math.sin(playerLunge * Math.PI);
        playerSlot.position.lerpVectors(playerBasePos, enemyBasePos, f * 0.44);
        playerSlot.position.y = playerBasePos.y + f * 0.36;
      } else {
        playerSlot.position.copy(playerBasePos);
      }
      if (playerHit > 0) {
        const prev = playerHit;
        playerHit = Math.max(0, playerHit - dt * 3.0);
        if (prev > 0.95 && playerHit <= 0.95) {
          pSquash.impulse(-4.4);
          hitStopTimer = 0.048;
        }
        const shake = Math.sin(playerHit * 36) * 0.24 * playerHit;
        playerSlot.position.x += shake;
      }
      const pInv = 1 / Math.sqrt(pSq);
      playerHandle.group.scale.set(pBaseScale * pInv, pBaseScale * pSq, pBaseScale * pInv);
    }

    if (enemyHandle) {
      animateVice(enemyHandle, t + 1.3, 1.15);
      if (enemyLunge > 0) {
        const prev = enemyLunge;
        enemyLunge = Math.max(0, enemyLunge - dt * 2.8);
        if (prev > 0.92 && enemyLunge <= 0.92) eSquash.impulse(2.8);
        const f = Math.sin(enemyLunge * Math.PI);
        enemySlot.position.lerpVectors(enemyBasePos, playerBasePos, f * 0.44);
        enemySlot.position.y = enemyBasePos.y + f * 0.36;
      } else {
        enemySlot.position.copy(enemyBasePos);
      }
      if (enemyHit > 0) {
        const prev = enemyHit;
        enemyHit = Math.max(0, enemyHit - dt * 3.0);
        if (prev > 0.95 && enemyHit <= 0.95) {
          eSquash.impulse(-4.4);
          hitStopTimer = 0.048;
        }
        const shake = Math.sin(enemyHit * 36) * 0.24 * enemyHit;
        enemySlot.position.x += shake;
      }
      const eInv = 1 / Math.sqrt(eSq);
      enemyHandle.group.scale.set(eBaseScale * eInv, eBaseScale * eSq, eBaseScale * eInv);
    }

    // Update active VFX
    for (let i = vfxList.length - 1; i >= 0; i--) {
      const v = vfxList[i];
      v.age += dt;
      const p = Math.min(1, v.age / v.duration);
      if (v.kind === 'heal') {
        v.particles.forEach((pt, idx) => {
          pt.mesh.position.addScaledVector(pt.vel, dt);
          const s = idx === 0 ? 1 + p * 0.8 : 1 - p * 0.6;
          pt.mesh.scale.setScalar(Math.max(0.01, s));
          (pt.mesh.material as THREE.MeshStandardMaterial).opacity = 1 - p;
        });
      } else {
        const impactT = 0.36;
        const orb = v.particles[0].mesh;
        const shock = v.particles[1].mesh;
        if (p < impactT) {
          const k = p / impactT;
          orb.position.lerpVectors(v.start, v.end, k);
          orb.position.y += Math.sin(k * Math.PI) * 1.1;
          orb.rotation.x += dt * 10;
          orb.rotation.y += dt * 12;
        } else {
          orb.visible = false;
          const k = (p - impactT) / (1 - impactT);
          shock.visible = true;
          shock.scale.setScalar(1 + k * 2.8);
          (shock.material as THREE.MeshStandardMaterial).opacity = Math.max(0, 1 - k);
          for (let j = 2; j < v.particles.length; j++) {
            const pt = v.particles[j];
            pt.mesh.visible = true;
            pt.mesh.position.addScaledVector(pt.vel, dt);
            pt.mesh.scale.setScalar(Math.max(0.01, 1 - k));
          }
        }
      }
      if (p >= 1) {
        // Properly dispose completed attack VFX geometries & materials (no GPU memory leak!)
        v.particles.forEach((pt) => {
          pt.mesh.geometry.dispose();
          if (Array.isArray(pt.mesh.material)) pt.mesh.material.forEach((m) => m.dispose());
          else pt.mesh.material.dispose();
        });
        root.remove(v.group);
        vfxList.splice(i, 1);
      }
    }

    if (cameraShake > 0) {
      cameraShake = Math.max(0, cameraShake - dt * 1.8);
    }
    void _camera;
  };

  return { root, setVices, setDimension, triggerAttackVfx, update };
}
