import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { BUILDING_COLLIDERS } from '../data/world';

/**
 * Second-order damped harmonic oscillator (semi-implicit Euler with sub-step clamp).
 * Delivers buttery physical springs without overshoot explosions on frame spikes.
 */
export class Spring1D {
  public value: number;
  public velocity = 0;
  public stiffness: number;
  public damping: number;

  constructor(initial = 0, stiffness = 140, damping = 18) {
    this.value = initial;
    this.stiffness = stiffness;
    this.damping = damping;
  }

  public snap(v: number) {
    this.value = v;
    this.velocity = 0;
  }

  public impulse(dv: number) {
    this.velocity += dv;
  }

  public step(dt: number, target: number): number {
    const safeDt = Math.min(Math.max(dt, 0), 0.033);
    const force = (target - this.value) * this.stiffness - this.velocity * this.damping;
    this.velocity += force * safeDt;
    this.value += this.velocity * safeDt;
    return this.value;
  }
}

/**
 * 3-axis damped spring for camera recoil, squash-and-stretch, and knockback impulses.
 */
export class Spring3D {
  public x: Spring1D;
  public y: Spring1D;
  public z: Spring1D;

  constructor(stiffness = 180, damping = 20, initial: [number, number, number] = [0, 0, 0]) {
    this.x = new Spring1D(initial[0], stiffness, damping);
    this.y = new Spring1D(initial[1], stiffness, damping);
    this.z = new Spring1D(initial[2], stiffness, damping);
  }

  public snap(ix: number, iy: number, iz: number) {
    this.x.snap(ix);
    this.y.snap(iy);
    this.z.snap(iz);
  }

  public impulse(dx: number, dy: number, dz: number) {
    this.x.impulse(dx);
    this.y.impulse(dy);
    this.z.impulse(dz);
  }

  public step(dt: number, tx = 0, ty = 0, tz = 0): [number, number, number] {
    return [this.x.step(dt, tx), this.y.step(dt, ty), this.z.step(dt, tz)];
  }
}

/**
 * Coupled 4-channel supercar suspension & dynamic FOV spring rig.
 */
export class VehicleSuspensionRig {
  public readonly pitch = new Spring1D(0, 85, 11.5);
  public readonly roll = new Spring1D(0, 92, 11.0);
  public readonly heave = new Spring1D(0, 115, 12.5);
  public readonly fov = new Spring1D(52, 48, 11.0);
  private prevSpeed = 0;

  public reset() {
    this.pitch.snap(0);
    this.roll.snap(0);
    this.heave.snap(0);
    this.fov.snap(52);
    this.prevSpeed = 0;
  }

  public triggerLanding(impactSpeed: number) {
    const mag = THREE.MathUtils.clamp(Math.abs(impactSpeed) * 0.065, 0.12, 1.35);
    this.heave.impulse(-mag * 2.2);
    this.pitch.impulse(mag * 0.85);
  }

  public triggerBump(intensity = 0.6) {
    const k = THREE.MathUtils.clamp(intensity, 0.1, 1.5);
    this.heave.impulse(k * 1.4);
    this.roll.impulse((Math.random() - 0.5) * k * 1.6);
  }

  public update(
    dt: number,
    speed: number,
    steer: number,
    boosting: boolean,
    drifting: boolean,
    airborne: boolean,
    carVelY: number
  ): { pitch: number; roll: number; heave: number; fov: number } {
    const safeDt = Math.max(dt, 0.001);
    const accel = THREE.MathUtils.clamp((speed - this.prevSpeed) / safeDt, -38, 42);
    this.prevSpeed = speed;

    // Nose lifts slightly on hard acceleration/nitro, dives under heavy braking; follows trajectory in air
    const targetPitch = airborne
      ? THREE.MathUtils.clamp(-carVelY * 0.026, -0.34, 0.34)
      : THREE.MathUtils.clamp(-accel * 0.0022 - (boosting ? 0.024 : 0), -0.095, 0.095);

    // Body rolls outward during high-speed cornering and power-slides
    const speedFactor = THREE.MathUtils.clamp(Math.abs(speed) / 22, 0, 1.35);
    const driftExtra = drifting ? 1.45 : 1.0;
    const targetRoll = airborne
      ? steer * 0.06
      : THREE.MathUtils.clamp(steer * speedFactor * 0.055 * driftExtra, -0.14, 0.14);

    // Subtle micro-heave from road texture at speed
    const targetHeave = airborne ? 0 : Math.sin(performance.now() * 0.018) * 0.012 * speedFactor;

    // Dynamic speed-sensitive cinematic FOV
    const targetFov = 52 + THREE.MathUtils.clamp(Math.abs(speed) / 38, 0, 1) * 10 + (boosting ? 5.5 : 0);

    return {
      pitch: this.pitch.step(dt, targetPitch),
      roll: this.roll.step(dt, targetRoll),
      heave: THREE.MathUtils.clamp(this.heave.step(dt, targetHeave), -0.16, 0.18),
      fov: this.fov.step(dt, targetFov),
    };
  }
}

/**
 * Character movement lean, turn banking, and subtle companion bounce springs.
 */
export class CharacterMotionRig {
  public readonly pitch = new Spring1D(0, 110, 14);
  public readonly roll = new Spring1D(0, 115, 14);
  public readonly hop = new Spring1D(0, 150, 15);
  public readonly companionBob = new Spring1D(0, 65, 9);

  public update(
    dt: number,
    speedNorm: number,
    yawDelta: number,
    sprinting: boolean,
    elapsed: number
  ): { pitch: number; roll: number; hop: number; companionBob: number } {
    const targetPitch = speedNorm * (sprinting ? 0.11 : 0.055);
    const targetRoll = THREE.MathUtils.clamp(-yawDelta * 0.42 * speedNorm, -0.16, 0.16);
    const targetHop = speedNorm > 0.05 ? Math.abs(Math.sin(elapsed * (sprinting ? 13 : 9))) * 0.065 * speedNorm : 0;
    const targetComp = Math.sin(elapsed * 3.1) * 0.08 + speedNorm * 0.06;
    return {
      pitch: this.pitch.step(dt, targetPitch),
      roll: this.roll.step(dt, targetRoll),
      hop: this.hop.step(dt, targetHop),
      companionBob: this.companionBob.step(dt, targetComp),
    };
  }
}

export interface Motion3DStats {
  enabled: boolean;
  totalBodies: number;
  awakeBodies: number;
  propHits: number;
}

type PropKind = 'cone' | 'crate' | 'stanchion' | 'beachball';

interface DynamicProp {
  kind: PropKind;
  mesh: THREE.Group;
  body: CANNON.Body;
  spawnPos: [number, number, number];
  radius: number;
  displacedTimer: number;
  lastHitTime: number;
}

/**
 * Compact 3D Rigid-Body Physics Micro-Engine ("Motion3D Mini") powered by `cannon-es`.
 * Uses SAPBroadphase + aggressive body sleeping so 24 interactive luxury boulevard props
 * (gold traffic cones, champagne crates, velvet stanchions, neon beach balls) cost < 0.2ms/frame.
 */
export class Motion3DWorld {
  public readonly root = new THREE.Group();
  public readonly world: CANNON.World;
  public readonly cameraImpulse = new Spring3D(210, 18);
  public readonly vehicleRig = new VehicleSuspensionRig();
  public readonly characterRig = new CharacterMotionRig();

  private props: DynamicProp[] = [];
  private enabled = true;
  private propHits = 0;
  private simTime = 0;
  private sharedGeos: THREE.BufferGeometry[] = [];
  private sharedMats: THREE.Material[] = [];

  constructor() {
    this.world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -18.5, 0),
      allowSleep: true,
    });
    this.world.broadphase = new CANNON.SAPBroadphase(this.world);
    (this.world.solver as CANNON.GSSolver).iterations = 5;

    const groundMat = new CANNON.Material('asphalt');
    const propMat = new CANNON.Material('prop');
    const ballMat = new CANNON.Material('ball');

    this.world.addContactMaterial(
      new CANNON.ContactMaterial(groundMat, propMat, {
        friction: 0.42,
        restitution: 0.36,
      })
    );
    this.world.addContactMaterial(
      new CANNON.ContactMaterial(groundMat, ballMat, {
        friction: 0.22,
        restitution: 0.78,
      })
    );
    this.world.addContactMaterial(
      new CANNON.ContactMaterial(propMat, propMat, {
        friction: 0.35,
        restitution: 0.4,
      })
    );

    // Flat island deck plane
    const groundBody = new CANNON.Body({
      type: CANNON.Body.STATIC,
      shape: new CANNON.Plane(),
      material: groundMat,
    });
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(groundBody);

    // Mirror main building colliders as static AABB bodies so knocked props bounce off walls!
    for (const box of BUILDING_COLLIDERS) {
      const hx = Math.max(0.5, (box.maxX - box.minX) * 0.5);
      const hz = Math.max(0.5, (box.maxZ - box.minZ) * 0.5);
      const cx = (box.minX + box.maxX) * 0.5;
      const cz = (box.minZ + box.maxZ) * 0.5;
      const b = new CANNON.Body({
        type: CANNON.Body.STATIC,
        shape: new CANNON.Box(new CANNON.Vec3(hx, 8, hz)),
        position: new CANNON.Vec3(cx, 8, cz),
      });
      this.world.addBody(b);
    }

    this.spawnBoulevardProps(propMat, ballMat);
  }

  private trackGeo<T extends THREE.BufferGeometry>(g: T): T {
    this.sharedGeos.push(g);
    return g;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.sharedMats.push(m);
    return m;
  }

  private spawnBoulevardProps(propMat: CANNON.Material, ballMat: CANNON.Material) {
    const goldMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: '#c4922e', metalness: 0.86, roughness: 0.28 })
    );
    const darkMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: '#1b1726', metalness: 0.4, roughness: 0.5 })
    );
    const stripeMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#f7d683',
        emissive: '#c47b14',
        emissiveIntensity: 0.85,
        roughness: 0.25,
      })
    );
    const crimsonMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: '#7a122e', metalness: 0.25, roughness: 0.55 })
    );
    const crateMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: '#4d3622', metalness: 0.15, roughness: 0.72 })
    );
    const ballCyanMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#22c7e0',
        emissive: '#0c6b82',
        emissiveIntensity: 0.55,
        roughness: 0.24,
        metalness: 0.12,
      })
    );
    const ballGoldMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#e6b145',
        emissive: '#8f5a0d',
        emissiveIntensity: 0.5,
        roughness: 0.22,
        metalness: 0.25,
      })
    );

    const coneBaseGeo = this.trackGeo(new THREE.BoxGeometry(0.54, 0.08, 0.54));
    const coneBodyGeo = this.trackGeo(new THREE.ConeGeometry(0.22, 0.72, 10));
    const coneBandGeo = this.trackGeo(new THREE.CylinderGeometry(0.11, 0.15, 0.14, 10));
    const crateGeo = this.trackGeo(new THREE.BoxGeometry(0.76, 0.76, 0.76));
    const crateTrimGeo = this.trackGeo(new THREE.BoxGeometry(0.8, 0.1, 0.8));
    const stanBaseGeo = this.trackGeo(new THREE.CylinderGeometry(0.22, 0.24, 0.07, 12));
    const stanPostGeo = this.trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.9, 10));
    const stanOrbGeo = this.trackGeo(new THREE.SphereGeometry(0.085, 10, 8));
    const ballGeo = this.trackGeo(new THREE.SphereGeometry(0.46, 14, 12));
    const ballBeltGeo = this.trackGeo(new THREE.TorusGeometry(0.455, 0.035, 8, 22));

    const addProp = (kind: PropKind, x: number, y: number, z: number, altColor = false) => {
      const g = new THREE.Group();
      let body: CANNON.Body;
      let radius = 0.45;

      if (kind === 'cone') {
        const base = new THREE.Mesh(coneBaseGeo, darkMat);
        base.position.y = -0.34;
        base.castShadow = true;
        const bodyMesh = new THREE.Mesh(coneBodyGeo, goldMat);
        bodyMesh.position.y = 0.04;
        bodyMesh.castShadow = true;
        const band = new THREE.Mesh(coneBandGeo, stripeMat);
        band.position.y = 0.1;
        g.add(base, bodyMesh, band);

        body = new CANNON.Body({
          mass: 1.4,
          shape: new CANNON.Box(new CANNON.Vec3(0.26, 0.38, 0.26)),
          position: new CANNON.Vec3(x, y, z),
          material: propMat,
          linearDamping: 0.18,
          angularDamping: 0.24,
          sleepSpeedLimit: 0.18,
          sleepTimeLimit: 0.6,
        });
        radius = 0.42;
      } else if (kind === 'crate') {
        const box = new THREE.Mesh(crateGeo, altColor ? crimsonMat : crateMat);
        box.castShadow = true;
        box.receiveShadow = true;
        const t1 = new THREE.Mesh(crateTrimGeo, goldMat);
        t1.position.y = 0.26;
        const t2 = new THREE.Mesh(crateTrimGeo, goldMat);
        t2.position.y = -0.26;
        g.add(box, t1, t2);

        body = new CANNON.Body({
          mass: 2.8,
          shape: new CANNON.Box(new CANNON.Vec3(0.38, 0.38, 0.38)),
          position: new CANNON.Vec3(x, y, z),
          material: propMat,
          linearDamping: 0.2,
          angularDamping: 0.28,
          sleepSpeedLimit: 0.18,
          sleepTimeLimit: 0.6,
        });
        radius = 0.56;
      } else if (kind === 'stanchion') {
        const base = new THREE.Mesh(stanBaseGeo, goldMat);
        base.position.y = -0.45;
        base.castShadow = true;
        const post = new THREE.Mesh(stanPostGeo, altColor ? crimsonMat : goldMat);
        post.castShadow = true;
        const orb = new THREE.Mesh(stanOrbGeo, stripeMat);
        orb.position.y = 0.48;
        g.add(base, post, orb);

        body = new CANNON.Body({
          mass: 1.8,
          shape: new CANNON.Box(new CANNON.Vec3(0.18, 0.49, 0.18)),
          position: new CANNON.Vec3(x, y, z),
          material: propMat,
          linearDamping: 0.18,
          angularDamping: 0.25,
          sleepSpeedLimit: 0.18,
          sleepTimeLimit: 0.6,
        });
        radius = 0.38;
      } else {
        const ball = new THREE.Mesh(ballGeo, altColor ? ballCyanMat : ballGoldMat);
        ball.castShadow = true;
        const belt = new THREE.Mesh(ballBeltGeo, altColor ? goldMat : crimsonMat);
        belt.rotation.x = Math.PI / 2;
        g.add(ball, belt);

        body = new CANNON.Body({
          mass: 0.75,
          shape: new CANNON.Sphere(0.46),
          position: new CANNON.Vec3(x, y, z),
          material: ballMat,
          linearDamping: 0.16,
          angularDamping: 0.18,
          sleepSpeedLimit: 0.14,
          sleepTimeLimit: 0.8,
        });
        radius = 0.52;
      }

      body.sleep();
      g.position.set(x, y, z);
      this.world.addBody(body);
      this.root.add(g);
      this.props.push({
        kind,
        mesh: g,
        body,
        spawnPos: [x, y, z],
        radius,
        displacedTimer: 0,
        lastHitTime: -10,
      });
    };

    // 8 golden luxury apex cones along Carr's East-West speed strip (fun to blast through!)
    [-26, -18, 18, 26].forEach((cx) => {
      addProp('cone', cx, 0.4, 15.6);
      addProp('cone', cx, 0.4, 28.4);
    });

    // 6 gilded VIP velvet stanchions outside La Boutique & Casino promenade
    [-19.2, -19.2, -19.2].forEach((sx, i) => addProp('stanchion', sx, 0.56, -15 + i * 5, i === 1));
    [19.2, 19.2, 19.2].forEach((sx, i) => addProp('stanchion', sx, 0.56, -15 + i * 5, i === 1));

    // 6 luxury champagne & supply crates near Casino loading corner & Mart plaza
    addProp('crate', 17.5, 0.44, 6.2, true);
    addProp('crate', 18.4, 0.44, 6.4, false);
    addProp('crate', 17.95, 1.24, 6.3, true);
    addProp('crate', -17.5, 0.44, 6.2, false);
    addProp('crate', -18.4, 0.44, 6.4, true);
    addProp('crate', -17.95, 1.24, 6.3, false);

    // 4 buoyant glowing beach balls on the South Marina Boardwalk
    addProp('beachball', -14, 0.65, 48.5, false);
    addProp('beachball', -4.5, 0.65, 50.2, true);
    addProp('beachball', 5.5, 0.65, 49.4, false);
    addProp('beachball', 15, 0.65, 48.8, true);
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    this.root.visible = enabled;
    if (!enabled) {
      this.vehicleRig.reset();
      this.cameraImpulse.snap(0, 0, 0);
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public resetProps() {
    for (const p of this.props) {
      p.body.position.set(p.spawnPos[0], p.spawnPos[1], p.spawnPos[2]);
      p.body.velocity.set(0, 0, 0);
      p.body.angularVelocity.set(0, 0, 0);
      p.body.quaternion.set(0, 0, 0, 1);
      p.body.sleep();
      p.mesh.position.set(p.spawnPos[0], p.spawnPos[1], p.spawnPos[2]);
      p.mesh.quaternion.set(0, 0, 0, 1);
      p.displacedTimer = 0;
    }
  }

  /**
   * Intersects moving actor (supercar or player on foot) against all 3D rigid-body props
   * and imparts realistic linear + spin torque impulses.
   */
  public step(
    dt: number,
    actorX: number,
    actorY: number,
    actorZ: number,
    actorVx: number,
    actorVz: number,
    actorRadius: number,
    isVehicle: boolean
  ): { hitCount: number; impactStrength: number } {
    if (!this.enabled) return { hitCount: 0, impactStrength: 0 };

    const safeDt = Math.min(Math.max(dt, 0), 0.05);
    this.simTime += safeDt;

    let hitCount = 0;
    let impactStrength = 0;
    const actorSpeed = Math.hypot(actorVx, actorVz);

    for (const p of this.props) {
      const dx = p.body.position.x - actorX;
      const dz = p.body.position.z - actorZ;
      const dy = Math.abs(p.body.position.y - (actorY + 0.5));
      const minDist = actorRadius + p.radius;
      const distSq = dx * dx + dz * dz;

      if (dy < 1.9 && distSq < minDist * minDist && this.simTime - p.lastHitTime > 0.11) {
        const dist = Math.max(0.08, Math.sqrt(distSq));
        const nx = dx / dist;
        const nz = dz / dist;
        const speedKick = isVehicle
          ? Math.max(6.5, actorSpeed * 0.92)
          : Math.max(3.8, actorSpeed * 0.85);
        const bounceBoost = p.kind === 'beachball' ? 1.55 : p.kind === 'cone' ? 1.25 : 0.95;

        p.body.wakeUp();
        p.body.position.x = actorX + nx * (minDist + 0.04);
        p.body.position.z = actorZ + nz * (minDist + 0.04);
        p.body.velocity.set(
          nx * speedKick * bounceBoost + actorVx * 0.35,
          THREE.MathUtils.clamp(2.4 + speedKick * 0.24 * bounceBoost, 2.4, 14.5),
          nz * speedKick * bounceBoost + actorVz * 0.35
        );
        p.body.angularVelocity.set(
          (Math.random() - 0.5) * 10 * bounceBoost,
          (Math.random() - 0.5) * 8 * bounceBoost,
          (Math.random() - 0.5) * 10 * bounceBoost
        );
        p.lastHitTime = this.simTime;
        this.propHits += 1;
        hitCount += 1;
        impactStrength = Math.max(impactStrength, THREE.MathUtils.clamp(speedKick / 28, 0.15, 1.0));
      }
    }

    // Fixed-timestep sub-stepping for rock-solid rigid-body stability
    this.world.step(1 / 60, safeDt, 2);

    // Sync Three.js transforms & gently respawn far-flung props after 22s
    for (const p of this.props) {
      const bp = p.body.position;
      const bq = p.body.quaternion;
      p.mesh.position.set(bp.x, bp.y, bp.z);
      p.mesh.quaternion.set(bq.x, bq.y, bq.z, bq.w);

      const offDist = Math.hypot(bp.x - p.spawnPos[0], bp.z - p.spawnPos[2]);
      if (bp.y < -3.5 || offDist > 68) {
        p.displacedTimer = 99;
      } else if (offDist > 2.2) {
        p.displacedTimer += safeDt;
      } else {
        p.displacedTimer = 0;
      }

      if (p.displacedTimer > 22) {
        // Only respawn if player is not standing right on top of the spawn spot
        if (Math.hypot(actorX - p.spawnPos[0], actorZ - p.spawnPos[2]) > 4.5) {
          bp.set(p.spawnPos[0], p.spawnPos[1], p.spawnPos[2]);
          p.body.velocity.set(0, 0, 0);
          p.body.angularVelocity.set(0, 0, 0);
          bq.set(0, 0, 0, 1);
          p.body.sleep();
          p.displacedTimer = 0;
        }
      }
    }

    return { hitCount, impactStrength };
  }

  public getStats(): Motion3DStats {
    let awakeBodies = 0;
    for (const p of this.props) {
      if (p.body.sleepState !== CANNON.Body.SLEEPING) awakeBodies += 1;
    }
    return {
      enabled: this.enabled,
      totalBodies: this.props.length,
      awakeBodies,
      propHits: this.propHits,
    };
  }

  public dispose() {
    for (const g of this.sharedGeos) g.dispose();
    for (const m of this.sharedMats) m.dispose();
    this.sharedGeos = [];
    this.sharedMats = [];
    this.props = [];
  }
}
