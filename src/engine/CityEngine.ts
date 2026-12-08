import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { buildGoldenHourEnvTexture, detectLowBandwidthGpu } from './hdrHelpers';
import { buildCityOfGold, type CityHandles } from './cityBuilder';
import { buildBattleArena, type BattleArenaHandles } from './battleArenaBuilder';
import { buildAllInteriors, type InteriorsHandle } from './interiorBuilder';
import { buildRaceVisuals, type RaceVisualsHandle } from './raceBuilder';
import { buildLivingCitySystem, type LivingCityHandle } from './livingCitySystem';
import { buildAtmosphereExtras, type AtmosphereExtrasHandle } from './atmosphereExtras';
import { Motion3DWorld } from './motion3d';
import { animateCharacterWalk, buildCharacterModel, buildWeaponMesh, type CharacterHandle } from './characterModels';
import { animateVice, buildViceModel, type AnimatedViceHandle } from './viceModels';
import { BUILDING_COLLIDERS, WORLD_BOUNDS } from '../data/world';
import { NPC_LIST, NPCS } from '../data/npcs';
import { ANIKA_CHASE_LINES } from '../data/anikaSeries';
import { CARR_RACE_START, RACE_CHECKPOINTS, evaluateRaceMedal } from '../data/raceCircuit';
import { WILD_RIFTS, type CollectibleStash } from '../data/openWorldExtras';
import { soundEngine } from '../audio/soundEngine';
import type {
  BattleDimensionId,
  EvolutionStage,
  GarageConfig,
  GraphicsSettings,
  InteriorId,
  PhotoFilter,
  PlayerOutfit,
  PlayerTelemetry,
  RaceResult,
  RaceTelemetry,
  StuntJumpEvent,
  TimeOfDay,
  ViceElement,
  ViceId,
  WeaponId,
  WeatherMode,
  WorldInteraction,
} from '../types/game';

export type EngineMode = 'title' | 'explore' | 'interior' | 'battle';

export interface CityEngineCallbacks {
  onTelemetry: (t: PlayerTelemetry) => void;
  onInteract: (interaction: WorldInteraction) => void;
  onDriveChange: (driving: boolean, carName?: string) => void;
  onInteriorChange?: (interior: InteriorId | null) => void;
  onRaceFinish?: (result: RaceResult) => void;
  onRaceCheckpoint?: (cp: number, total: number, lap: number, totalLaps: number, splitText: string) => void;
  onStashCollected?: (stash: CollectibleStash) => void;
  onStuntJump?: (ev: StuntJumpEvent) => void;
  onDriftRecord?: (seconds: number) => void;
  onAnikaChaseStart?: (line: string) => void;
  onAnikaTagged?: () => void;
  onAnikaEscaped?: () => void;
  onOwnerVanished?: () => void;
}

const CinematicLensShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uAberration: { value: 0.00055 },
    uVignette: { value: 0.24 },
    uGrain: { value: 0.011 },
    uEnabled: { value: 1.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uAberration;
    uniform float uVignette;
    uniform float uGrain;
    uniform float uEnabled;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      // Runs AFTER OutputPass in clamped sRGB [0, 1] LDR space so highlights never invert or fry
      vec4 src = texture2D(tDiffuse, vUv);
      if (uEnabled < 0.5) {
        gl_FragColor = vec4(clamp(src.rgb, 0.0, 1.0), 1.0);
        return;
      }
      vec2 offset = vUv - 0.5;
      float dist = length(offset);
      vec2 ca = offset * dist * uAberration;

      float r = texture2D(tDiffuse, vUv + ca).r;
      float g = src.g;
      float b = texture2D(tDiffuse, vUv - ca).b;
      vec3 col = clamp(vec3(r, g, b), 0.0, 1.0);

      // Gentle crisp cinematic contrast S-curve in safe [0, 1] range
      vec3 scurve = col * col * (3.0 - 2.0 * col);
      col = mix(col, scurve, 0.14);

      // Subtle saturation polish for deep GTA-6 style twilight colors
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(luma), col, 1.08);

      // Soft perimeter vignette
      float vig = smoothstep(0.98, 0.36, dist);
      col *= mix(1.0 - uVignette, 1.0, vig);

      // Ultra-fine 35mm grain
      float n = (rand(vUv + fract(uTime * 0.37)) - 0.5) * uGrain;
      col = clamp(col + n, 0.0, 1.0);

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

function resolveCollisions(x: number, z: number, radius: number): [number, number] {
  let nx = THREE.MathUtils.clamp(x, WORLD_BOUNDS.minX, WORLD_BOUNDS.maxX);
  let nz = THREE.MathUtils.clamp(z, WORLD_BOUNDS.minZ, WORLD_BOUNDS.maxZ);

  for (const box of BUILDING_COLLIDERS) {
    const minX = box.minX - radius;
    const maxX = box.maxX + radius;
    const minZ = box.minZ - radius;
    const maxZ = box.maxZ + radius;
    if (nx > minX && nx < maxX && nz > minZ && nz < maxZ) {
      const dxL = Math.abs(nx - minX);
      const dxR = Math.abs(maxX - nx);
      const dzT = Math.abs(nz - minZ);
      const dzB = Math.abs(maxZ - nz);
      const m = Math.min(dxL, dxR, dzT, dzB);
      if (m === dxL) nx = minX;
      else if (m === dxR) nx = maxX;
      else if (m === dzT) nz = minZ;
      else nz = maxZ;
    }
  }
  return [nx, nz];
}

function getZoneName(x: number, z: number): string {
  if (z < -30 && Math.abs(x) < 20) return 'Battle Tower Plaza';
  if (x < -19 && z < -24) return 'Aurum Quarter · Mart';
  if (x > 19 && z < -24) return 'Royal Fountain Promenade';
  if (x < -18 && z >= -24 && z <= 6) return 'La Boutique Row';
  if (x > 18 && z >= -24 && z <= 6) return 'El Dorado Casino Plaza';
  if (z > 30) return 'Solaris Boardwalk & Beach';
  if (Math.abs(x) < 12) return 'Aurelia Grand Boulevard';
  return 'City of Gold · Central';
}

export class CityEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;
  private lensPass: ShaderPass;
  private pmrem: THREE.PMREMGenerator;

  private city: CityHandles;
  private arena: BattleArenaHandles;
  private interiors: InteriorsHandle;
  private raceVisuals: RaceVisualsHandle;
  private livingCity: LivingCityHandle;
  private atmosphere: AtmosphereExtrasHandle;
  private motion3d: Motion3DWorld;
  private contextLost = false;
  private lowBandwidthGpu = false;
  private useDirectRender = true;
  private dynamicScale = 1.0;
  private autoFpsAccum = 0;
  private autoFpsFrames = 0;
  private lowFpsStreak = 0;
  private highFpsStreak = 0;
  private frameCounter = 0;
  private shadowEveryNFrames = 2;
  private virtualMoveX = 0;
  private virtualMoveY = 0;
  private virtualBoost = false;
  private hdrTarget: THREE.WebGLRenderTarget;
  private envTex: THREE.Texture;
  private actorVx = 0;
  private actorVz = 0;
  private currentWeaponId: WeaponId | null = null;
  private garage: GarageConfig = {
    paintHex: '#c49d45',
    underglowHex: '#ffd86b',
    engineTier: 1,
    nitroTier: 1,
    handlingTier: 1,
    armorTier: 1,
  };

  // v4.0 Drift, Stunt Jump & 5-Star City Spotlight / Heat physics
  private carPosY = 0;
  private carVelY = 0;
  private carLatVel = 0;
  private isDrifting = false;
  private driftTimer = 0;
  private driftSmokeAccum = 0;
  private activeJumpRamp: string | null = null;
  private jumpStartX = 0;
  private jumpStartZ = 0;
  private jumpAirTime = 0;
  private rampCooldown = 0;
  private heatValue = 0; // 0..500 -> 0..5 stars
  private heatCooldownTimer = 0;

  private playerGroup = new THREE.Group();
  private playerHandle: CharacterHandle | null = null;
  private companionGroup = new THREE.Group();
  private companionHandle: AnimatedViceHandle | null = null;
  private currentCompanionId: ViceId = 'taybel';
  // v5.0 Anika Live Chase AI, Anika Virus fake-death flop & THE OWNER vanish vortex
  private anikaChasing = false;
  private anikaCooldown = 14; // brief grace window on initial spawn so player greets THE OWNER first
  private anikaLineIndex = 0;
  private anikaLineTimer = 0;
  private anikaCurrentLine = 'AKSHAJ!!';
  private anikaPos = new THREE.Vector3(NPCS.anika.position[0], 0.12, NPCS.anika.position[2]);
  private playerFakeDead = false;
  private ownerPresent = true;
  private ownerVanishing = false;
  private ownerVanishProgress = 0;
  private ownerSparks: THREE.Points | null = null;
  private currentCompanionStage: EvolutionStage = 1;

  private playerPos = new THREE.Vector3(0, 0.08, 22);
  private playerYaw = Math.PI; // facing north toward the Battle Tower
  private camYaw = Math.PI;
  private camPitch = 0.25;
  private camDist = 9.2;
  private camCurrent = new THREE.Vector3(0, 6, 33);
  private camLookCurrent = new THREE.Vector3(0, 2, 16);

  private companionPos = new THREE.Vector3(2.2, 0.1, 24);
  private companionYaw = Math.PI;

  private mode: EngineMode = 'title';
  private activeInterior: InteriorId | null = null;
  private inputBlocked = false;
  private keys = new Set<string>();
  private isPointerDragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  private drivingCarIdx: number | null = null;
  private activeInteraction: WorldInteraction | null = null;
  private staticInteractions: WorldInteraction[] = [];
  private callbacks: CityEngineCallbacks;
  private rafId = 0;
  private lastTime = performance.now();
  private elapsed = 0;
  private telemetryAccum = 0;
  private walkCycle = 0;

  // FPS measurement
  private fpsFrames = 0;
  private fpsAccum = 0;
  private measuredFps = 60;

  // Graphics settings (calibrated ACES Filmic exposure & tight selective neon bloom)
  private graphics: GraphicsSettings = {
    quality: 'ultra',
    reflections: true,
    bloomStrength: 0.14,
    exposure: 0.86,
    lensFx: true,
    godRays: true,
    weather: 'clear',
  };
  private baseTodExposure = 0.86;
  private currentTod: TimeOfDay = 'golden';

  // Street Race state machine (Carr's 12-Checkpoint Grand Prix)
  private raceState: 'idle' | 'countdown' | 'racing' = 'idle';
  private raceCountdown = 0;
  private lastCountdownInt = 4;
  private raceElapsed = 0;
  private raceTotalLaps = 1;
  private raceLap = 1;
  private raceCheckpointIdx = 0;
  private raceNitro = 100;
  private raceSplitText: string | null = null;
  private raceSplitTimer = 0;
  private raceLastCpTime = 0;

  // Battle camera dynamic feel
  private battleShake = 0;
  private battleCamFocus: 'idle' | 'player' | 'enemy' = 'idle';
  private battleCamTimer = 0;

  constructor(container: HTMLElement, callbacks: CityEngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
      stencil: false,
    });
    this.lowBandwidthGpu = detectLowBandwidthGpu(this.renderer);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.lowBandwidthGpu ? 1.2 : 1.5));
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    // Hardware-accelerated 4-tap PCFShadowMap (far faster than 9-tap software PCFSoftShadowMap on Intel/mobile GPUs)
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.86;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.classList.add('touch-canvas');
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      52,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.25,
      360
    );

    // Calibrated Golden-Hour Twilight IBL (replaces blinding 900W white RoomEnvironment cube!)
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = buildGoldenHourEnvTexture(this.pmrem);
    this.envTex = envTex;
    this.scene.environment = envTex;
    this.scene.environmentIntensity = 0.62;

    // Build City of Gold, Penthouse Battle Arena, 4 Walk-In Interiors & Race Circuit!
    this.city = buildCityOfGold(this.scene, this.renderer);
    this.scene.add(this.city.root);
    this.city.updateTimeOfDay('golden', this.scene, this.renderer);
    this.baseTodExposure = this.renderer.toneMappingExposure;

    this.arena = buildBattleArena();
    this.arena.root.position.set(0, 240, 0);
    this.arena.root.visible = false;
    this.scene.add(this.arena.root);

    this.interiors = buildAllInteriors();
    this.interiors.root.position.set(0, -140, 0);
    this.interiors.root.visible = false;
    this.scene.add(this.interiors.root);

    this.raceVisuals = buildRaceVisuals();
    this.city.root.add(this.raceVisuals.root);

    this.livingCity = buildLivingCitySystem();
    this.city.root.add(this.livingCity.root);

    // Living coastal atmosphere: skyline searchlights, crest rings, gull flocks, Art-Deco planters & fountain arcs
    this.atmosphere = buildAtmosphereExtras();
    this.city.root.add(this.atmosphere.root);

    // Compact Motion3D Physics & Spring Engine (cannon-es SAPBroadphase + 24 dynamic street props)
    this.motion3d = new Motion3DWorld();
    this.city.root.add(this.motion3d.root);

    this.scene.add(this.playerGroup);
    this.scene.add(this.companionGroup);

    // Cross-platform HDR target (Safari / macOS Metal WebKit safe fallback avoids HalfFloat MSAA black frames)
    const cw = Math.max(1, container.clientWidth || window.innerWidth);
    const ch = Math.max(1, container.clientHeight || window.innerHeight);
    const pr = this.renderer.getPixelRatio();
    const isWebKitSafari =
      typeof navigator !== 'undefined' &&
      /Safari/i.test(navigator.userAgent) &&
      !/Chrome|Chromium|Edg|OPR|Firefox/i.test(navigator.userAgent);
    const supportsHalfFloatFbo =
      this.renderer.capabilities.isWebGL2 ||
      this.renderer.extensions.has('EXT_color_buffer_half_float');
    const maxSamples =
      this.renderer.capabilities.isWebGL2 && !isWebKitSafari && !this.lowBandwidthGpu
        ? Math.min(2, this.renderer.capabilities.maxSamples || 0)
        : 0;
    const hdrTarget = new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor(cw * pr)),
      Math.max(1, Math.floor(ch * pr)),
      {
        type: supportsHalfFloatFbo ? THREE.HalfFloatType : THREE.UnsignedByteType,
        samples: maxSamples,
      }
    );
    this.hdrTarget = hdrTarget;
    this.composer = new EffectComposer(this.renderer, hdrTarget);
    this.composer.setPixelRatio(pr);
    this.composer.setSize(cw, ch);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    // Half-resolution bloom (4x-16x less GPU fillrate, smoother golden-hour glow!)
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, cw >> 1), Math.max(1, ch >> 1)),
      0.12,
      0.28,
      1.55
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
    this.lensPass = new ShaderPass(CinematicLensShader);
    this.composer.addPass(this.lensPass);

    this.buildStaticInteractions();
    this.bindEvents();
    this.applyGraphicsSettings(this.graphics);
    this.loop();
  }

  private buildStaticInteractions() {
    this.staticInteractions = [
      {
        id: 'door-boutique',
        type: 'interior_enter',
        interiorId: 'boutique',
        label: 'Walk Into La Boutique',
        sublabel: 'Explorable 3D Couture Salon',
        keyHint: 'E',
        position: [-28.5, 0, -10],
        radius: 4.5,
      },
      {
        id: 'door-casino',
        type: 'interior_enter',
        interiorId: 'casino',
        label: 'Walk Into El Dorado Casino',
        sublabel: 'Explorable VIP Floor · Slots · 21 · Roulette',
        keyHint: 'E',
        position: [28.5, 0, -9],
        radius: 4.8,
      },
      {
        id: 'door-mart',
        type: 'interior_enter',
        interiorId: 'mart',
        label: 'Walk Into Aurum Vice Mart',
        sublabel: 'Bio-Dome · Stones · Vices · Free Heal',
        keyHint: 'E',
        position: [-26.2, 0, -35],
        radius: 4.5,
      },
      {
        id: 'door-tower',
        type: 'interior_enter',
        interiorId: 'tower_lobby',
        label: 'Enter Battle Tower Atrium',
        sublabel: 'Grand Lobby & Express Elevator',
        keyHint: 'E',
        position: [0, -0, -38.2],
        radius: 5.2,
      },
      {
        id: 'carr-race-start',
        type: 'race_start',
        label: "Carr's Grand Prix Circuit",
        sublabel: '12-Checkpoint Supercar Time Trial',
        keyHint: 'E',
        position: [CARR_RACE_START.padX, 0, CARR_RACE_START.padZ],
        radius: 4.8,
      },
      {
        id: 'fountain-heal',
        type: 'fountain',
        label: 'Aurelia Healing Fountain',
        sublabel: 'Restore Full Vice Squad HP (Free)',
        keyHint: 'E',
        position: [0, 0, -16],
        radius: 6.2,
      },
    ];

    NPC_LIST.forEach((npc) => {
      this.staticInteractions.push({
        id: `npc-${npc.id}`,
        type: 'npc',
        label: `Talk to ${npc.name}`,
        sublabel: npc.role,
        keyHint: 'E',
        position: npc.position,
        radius: 3.4,
        npcId: npc.id,
      });
    });

    // 6 Shimmering Wild Vice / Fakémon Dimensional Rifts
    WILD_RIFTS.forEach((rift) => {
      this.staticInteractions.push({
        id: `rift-${rift.id}`,
        type: 'wild_rift',
        riftId: rift.id,
        label: `Enter ${rift.name}`,
        sublabel: `Wild Lv.${rift.levelMin}–${rift.levelMax} Encounter & Capture`,
        keyHint: 'E',
        position: [rift.x, 0, rift.z],
        radius: 3.8,
      });
    });
  }

  public setPlayerOutfit(outfit: PlayerOutfit) {
    while (this.playerGroup.children.length > 0) {
      this.playerGroup.remove(this.playerGroup.children[0]);
    }
    this.playerHandle = buildCharacterModel({ ...outfit, weaponId: this.currentWeaponId });
    this.playerGroup.add(this.playerHandle.group);
  }

  public setPlayerWeapon(weaponId: WeaponId | null) {
    this.currentWeaponId = weaponId;
    if (!this.playerHandle?.weaponMount) return;
    while (this.playerHandle.weaponMount.children.length > 0) {
      this.playerHandle.weaponMount.remove(this.playerHandle.weaponMount.children[0]);
    }
    if (weaponId) {
      this.playerHandle.weaponMount.add(buildWeaponMesh(weaponId));
    }
  }

  public syncCollectedStashes(ids: string[]) {
    this.livingCity.syncCollectedStashes(ids);
  }

  /** Starts Anika's chaotic "AKSHAJ!!" sprint chase across the City of Gold. */
  public startAnikaChase(teleportNear = false) {
    const grp = this.city.npcGroups.get('anika');
    if (!grp) return;
    if (teleportNear) {
      const aheadX = this.playerPos.x + Math.sin(this.playerYaw) * 14;
      const aheadZ = this.playerPos.z + Math.cos(this.playerYaw) * 14;
      const [rx, rz] = resolveCollisions(aheadX, aheadZ, 0.7);
      this.anikaPos.set(rx, 0.12, rz);
      grp.position.copy(this.anikaPos);
    }
    this.anikaChasing = true;
    this.anikaCooldown = 0;
    this.anikaLineIndex = 0;
    this.anikaLineTimer = 2.6;
    this.anikaCurrentLine = ANIKA_CHASE_LINES[0];
    soundEngine.playAnikaScream(true);
    this.callbacks.onAnikaChaseStart?.(this.anikaCurrentLine);
  }

  public stopAnikaChase(returnHome = true) {
    this.anikaChasing = false;
    this.anikaCooldown = 18;
    const grp = this.city.npcGroups.get('anika');
    if (returnHome && grp) {
      this.anikaPos.set(NPCS.anika.position[0], 0.12, NPCS.anika.position[2]);
      grp.position.copy(this.anikaPos);
      grp.rotation.y = NPCS.anika.rotationY;
    }
  }

  /** Comedic ragdoll flop during each Anika Virus fake-death cycle. */
  public setPlayerFakeDead(dead: boolean) {
    this.playerFakeDead = dead;
    if (!dead && this.playerHandle) {
      this.playerHandle.group.rotation.x = 0;
      this.playerHandle.group.rotation.z = 0;
      this.playerHandle.group.position.y = 0;
    }
  }

  /** Re-summons THE OWNER in the plaza (or in front of player) with a golden chord. */
  public summonOwner(nearPlayer = false) {
    const grp = this.city.npcGroups.get('the_owner');
    if (!grp) return;
    this.ownerPresent = true;
    this.ownerVanishing = false;
    this.ownerVanishProgress = 0;
    grp.visible = true;
    grp.scale.setScalar(1);
    if (nearPlayer && this.mode === 'explore') {
      const fx = this.playerPos.x + Math.sin(this.playerYaw) * 5.2;
      const fz = this.playerPos.z + Math.cos(this.playerYaw) * 5.2;
      const [rx, rz] = resolveCollisions(fx, fz, 0.7);
      grp.position.set(rx, 0.25, rz);
      grp.lookAt(this.playerPos.x, 0.25, this.playerPos.z);
    } else {
      grp.position.set(NPCS.the_owner.position[0], 0.25, NPCS.the_owner.position[2]);
      grp.rotation.y = NPCS.the_owner.rotationY;
    }
    const inter = this.staticInteractions.find((i) => i.id === 'npc-the_owner');
    if (inter) inter.position = [grp.position.x, 0, grp.position.z];
    soundEngine.playOwnerAppear();
  }

  /** Dissolves THE OWNER into a rising vortex of 24K golden sparks and hides him! */
  public vanishOwner() {
    const grp = this.city.npcGroups.get('the_owner');
    if (!grp || !this.ownerPresent) return;
    this.ownerVanishing = true;
    this.ownerVanishProgress = 0;
    soundEngine.playOwnerVanish();

    // Spawn 110 rising golden spark embers at THE OWNER's world position
    if (this.ownerSparks) {
      this.city.root.remove(this.ownerSparks);
      this.ownerSparks.geometry.dispose();
      (this.ownerSparks.material as THREE.Material).dispose();
      this.ownerSparks = null;
    }
    const count = 110;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.2 + Math.random() * 1.1;
      pos[i * 3] = grp.position.x + Math.cos(a) * r;
      pos[i * 3 + 1] = grp.position.y + Math.random() * 2.4;
      pos[i * 3 + 2] = grp.position.z + Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: '#ffe588',
      size: 0.22,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.ownerSparks = new THREE.Points(geo, mat);
    this.city.root.add(this.ownerSparks);
  }

  public isOwnerPresent(): boolean {
    return this.ownerPresent && !this.ownerVanishing;
  }

  private updateAnikaAndOwner(dt: number) {
    // 1. THE OWNER levitation & spark-vortex vanish animation
    const ownerGrp = this.city.npcGroups.get('the_owner');
    if (ownerGrp && this.ownerPresent) {
      if (this.ownerVanishing) {
        this.ownerVanishProgress += dt * 0.72;
        const p = Math.min(1, this.ownerVanishProgress);
        ownerGrp.position.y += dt * 3.4;
        ownerGrp.rotation.y += dt * 9.5;
        const sc = Math.max(0.01, 1 - p * p);
        ownerGrp.scale.set(sc, sc * (1 + p * 0.9), sc);
        if (this.ownerSparks) {
          const arr = this.ownerSparks.geometry.attributes.position.array as Float32Array;
          for (let i = 0; i < arr.length; i += 3) {
            arr[i + 1] += dt * (2.2 + (i % 5) * 0.45);
          }
          this.ownerSparks.geometry.attributes.position.needsUpdate = true;
          (this.ownerSparks.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - p);
        }
        if (p >= 1) {
          ownerGrp.visible = false;
          this.ownerPresent = false;
          this.ownerVanishing = false;
          if (this.ownerSparks) {
            this.city.root.remove(this.ownerSparks);
            this.ownerSparks.geometry.dispose();
            (this.ownerSparks.material as THREE.Material).dispose();
            this.ownerSparks = null;
          }
          this.callbacks.onOwnerVanished?.();
        }
      } else {
        ownerGrp.position.y = 0.26 + Math.sin(this.elapsed * 2.2) * 0.14;
      }
    }

    // 2. Comedic player ragdoll flop during Anika Virus fake-death
    if (this.playerFakeDead && this.playerHandle && this.drivingCarIdx === null) {
      this.playerHandle.group.rotation.x = THREE.MathUtils.lerp(
        this.playerHandle.group.rotation.x,
        Math.PI * 0.48,
        Math.min(1, dt * 14)
      );
      this.playerHandle.group.rotation.z = Math.sin(this.elapsed * 22) * 0.14;
      this.playerHandle.group.position.y = 0.22;
    }

    // 3. Anika live proximity trigger & sprinting chase AI
    const anikaGrp = this.city.npcGroups.get('anika');
    if (!anikaGrp || this.mode !== 'explore' || this.raceState !== 'idle') {
      if (this.anikaChasing && this.mode === 'interior') {
        this.stopAnikaChase(true);
        this.callbacks.onAnikaEscaped?.();
      }
      return;
    }

    if (this.anikaCooldown > 0) this.anikaCooldown = Math.max(0, this.anikaCooldown - dt);

    const dx = this.playerPos.x - this.anikaPos.x;
    const dz = this.playerPos.z - this.anikaPos.z;
    const dist = Math.hypot(dx, dz);

    // Sync Anika's [E] interaction coords with her live position
    const aInter = this.staticInteractions.find((i) => i.id === 'npc-anika');
    if (aInter) aInter.position = [this.anikaPos.x, 0, this.anikaPos.z];

    if (!this.anikaChasing) {
      // Auto-trigger "AKSHAJ!!" when walking right by Anika while input isn't blocked!
      if (!this.inputBlocked && this.anikaCooldown <= 0 && dist < 8.0 && this.drivingCarIdx === null) {
        this.startAnikaChase(false);
      }
      return;
    }

    if (this.inputBlocked) return;

    // Rotate comedic chase shout lines
    this.anikaLineTimer -= dt;
    if (this.anikaLineTimer <= 0) {
      this.anikaLineTimer = 2.7;
      this.anikaLineIndex = (this.anikaLineIndex + 1) % ANIKA_CHASE_LINES.length;
      this.anikaCurrentLine = ANIKA_CHASE_LINES[this.anikaLineIndex];
      if (this.anikaLineIndex % 2 === 0) soundEngine.playAnikaScream(false);
    }

    // Escaped! (Outran Anika past 52 meters — easiest in Carr's supercar w/ Nitro!)
    if (dist > 52) {
      this.stopAnikaChase(true);
      this.callbacks.onAnikaEscaped?.();
      return;
    }

    // Sprint aggressively toward player (with energetic bounce!)
    const chaseSpeed = this.drivingCarIdx !== null ? 13.5 : 8.9;
    const nx = this.anikaPos.x + (dx / Math.max(0.01, dist)) * chaseSpeed * dt;
    const nz = this.anikaPos.z + (dz / Math.max(0.01, dist)) * chaseSpeed * dt;
    const [rx, rz] = resolveCollisions(nx, nz, 0.55);
    this.anikaPos.set(rx, 0.12 + Math.abs(Math.sin(this.elapsed * 16)) * 0.26, rz);
    anikaGrp.position.copy(this.anikaPos);
    anikaGrp.rotation.y = Math.atan2(dx, dz);

    // Caught / Tagged! Infect with the Anika Virus!
    const tagDist = this.drivingCarIdx !== null ? 2.5 : 1.85;
    if (dist < tagDist) {
      this.anikaChasing = false;
      this.anikaCooldown = 22;
      // Gently nudge Anika back slightly so she doesn't clip inside the player
      this.anikaPos.x -= (dx / Math.max(0.01, dist)) * 2.4;
      this.anikaPos.z -= (dz / Math.max(0.01, dist)) * 2.4;
      anikaGrp.position.set(this.anikaPos.x, 0.12, this.anikaPos.z);
      this.callbacks.onAnikaTagged?.();
    }
  }

  public setGarageConfig(garage: GarageConfig) {
    this.garage = { ...garage };
    // Apply custom paint & neon underglow to the player's primary supercar (index 0) and active car
    const targets = new Set<number>([0]);
    if (this.drivingCarIdx !== null) targets.add(this.drivingCarIdx);
    targets.forEach((idx) => {
      const car = this.city.supercars[idx];
      if (car) car.setCustomColors(garage.paintHex, garage.underglowHex);
    });
  }

  public summonSupercar(index = 0): string {
    const car = this.city.supercars[index] ?? this.city.supercars[0];
    if (!car) return 'Aurelia V12';
    const targetX = this.playerPos.x + Math.sin(this.playerYaw) * 5.2;
    const targetZ = this.playerPos.z + Math.cos(this.playerYaw) * 5.2;
    const [sx, sz] = resolveCollisions(targetX, targetZ, 2.2);
    car.group.position.set(sx, 0, sz);
    car.yaw = this.playerYaw + Math.PI / 2;
    car.group.rotation.y = car.yaw;
    car.speed = 0;
    car.setCustomColors(this.garage.paintHex, this.garage.underglowHex);
    this.livingCity.spawnGoldBurst(sx, 0.3, sz);
    return car.name;
  }

  public setPhotoFilter(filter: PhotoFilter) {
    const map: Record<PhotoFilter, string> = {
      none: 'none',
      golden: 'sepia(0.24) saturate(1.32) contrast(1.06)',
      neon: 'saturate(1.65) hue-rotate(-10deg) contrast(1.12)',
      noir: 'grayscale(0.92) sepia(0.22) contrast(1.28) brightness(0.96)',
      vivid: 'saturate(1.45) contrast(1.1) brightness(1.04)',
    };
    this.renderer.domElement.style.filter = map[filter] ?? 'none';
  }

  public captureScreenshotDataUrl(): string {
    this.composer.render();
    return this.renderer.domElement.toDataURL('image/png');
  }

  public setCompanionVice(speciesId: ViceId, evolutionStage: EvolutionStage = 1) {
    if (
      this.companionHandle &&
      this.currentCompanionId === speciesId &&
      this.currentCompanionStage === evolutionStage
    ) {
      return;
    }
    this.currentCompanionId = speciesId;
    this.currentCompanionStage = evolutionStage;
    while (this.companionGroup.children.length > 0) {
      this.companionGroup.remove(this.companionGroup.children[0]);
    }
    this.companionHandle = buildViceModel(speciesId, 0.72, evolutionStage);
    this.companionGroup.add(this.companionHandle.group);
  }

  public setTimeOfDay(tod: TimeOfDay) {
    this.currentTod = tod;
    this.city.updateTimeOfDay(tod, this.scene, this.renderer);
    this.atmosphere.setTimeOfDay(tod);
    this.baseTodExposure = this.renderer.toneMappingExposure;
    const userExp = this.graphics.exposure ?? 0.86;
    this.renderer.toneMappingExposure = THREE.MathUtils.clamp(
      this.baseTodExposure * (userExp / 0.86),
      0.45,
      1.3
    );
  }

  public setWeather(weather: WeatherMode) {
    this.graphics.weather = weather;
    this.city.setWeather(weather);
  }

  private applyScaledPixelRatio() {
    const baseCap =
      this.graphics.quality === 'ultra'
        ? this.lowBandwidthGpu
          ? 1.35
          : 1.75
        : this.graphics.quality === 'high'
          ? this.lowBandwidthGpu
            ? 1.05
            : 1.35
          : 0.9;
    const dpr = window.devicePixelRatio || 1;
    const effectivePr = THREE.MathUtils.clamp(Math.min(dpr, baseCap) * this.dynamicScale, 0.55, 2);
    const cw = Math.max(1, this.container.clientWidth || window.innerWidth);
    const ch = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.renderer.setPixelRatio(effectivePr);
    this.renderer.setSize(cw, ch, false);
    if (!this.useDirectRender) {
      this.composer.setPixelRatio(effectivePr);
      this.composer.setSize(cw, ch);
      this.bloomPass.setSize(Math.max(1, Math.floor(cw * 0.5)), Math.max(1, Math.floor(ch * 0.5)));
    }
  }

  public applyGraphicsSettings(settings: GraphicsSettings) {
    this.graphics = { ...settings };
    if (settings.autoFps === false) {
      this.dynamicScale = 1.0;
    }
    const wantsBloom = settings.bloomStrength > 0.02;
    const wantsLens = Boolean(settings.lensFx);
    // Bypass EffectComposer (saves 64-bit HalfFloat FBO + 11 bloom blur passes!) in Balanced or when bloom & lens FX are off, or on low-bandwidth GPUs unless Ultra
    this.useDirectRender =
      settings.quality === 'balanced' ||
      (!wantsBloom && !wantsLens) ||
      (this.lowBandwidthGpu && settings.quality === 'high' && !wantsLens && settings.bloomStrength <= 0.14);

    this.shadowEveryNFrames =
      settings.quality === 'ultra' && !this.lowBandwidthGpu ? 1 : this.lowBandwidthGpu ? 3 : 2;
    this.applyScaledPixelRatio();

    this.renderer.shadowMap.enabled = settings.quality !== 'balanced';
    this.renderer.shadowMap.needsUpdate = true;
    this.bloomPass.strength = THREE.MathUtils.clamp(settings.bloomStrength, 0, 0.45);
    this.bloomPass.threshold = 1.55;
    this.bloomPass.radius = 0.28;
    const userExp = settings.exposure ?? 0.86;
    this.renderer.toneMappingExposure = THREE.MathUtils.clamp(
      this.baseTodExposure * (userExp / 0.86),
      0.45,
      1.3
    );
    this.lensPass.uniforms.uEnabled.value = settings.lensFx ? 1.0 : 0.0;
    this.lensPass.enabled = Boolean(settings.lensFx);
    this.bloomPass.enabled = wantsBloom;
    this.city.setReflectionsEnabled(settings.reflections);
    this.interiors.setReflectionsEnabled(settings.reflections);
    this.city.setGodRaysEnabled(settings.godRays);
    this.city.setWeather(settings.weather);
    this.motion3d.setEnabled(settings.motion3d !== false);
  }

  /** Virtual touch thumbstick input for iPhone / iPad play (moveX: -1..1 right, moveY: -1..1 forward). */
  public setVirtualInput(moveX: number, moveY: number, boost = false) {
    this.virtualMoveX = THREE.MathUtils.clamp(moveX, -1, 1);
    this.virtualMoveY = THREE.MathUtils.clamp(moveY, -1, 1);
    this.virtualBoost = boost;
  }

  /** Smooth camera orbit delta for mobile touch drag. */
  public rotateCameraBy(deltaYaw: number, deltaPitch: number) {
    if ((this.mode !== 'explore' && this.mode !== 'interior') || this.inputBlocked) return;
    this.camYaw -= deltaYaw;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + deltaPitch, 0.14, 0.88);
  }

  /** Triggers contextual interact [E] from mobile touch button. */
  public triggerTouchInteract() {
    if ((this.mode === 'explore' || this.mode === 'interior') && !this.inputBlocked) {
      this.triggerInteract();
    }
  }

  /** Enters or exits nearest supercar [F] from mobile touch button. */
  public triggerTouchVehicle() {
    if (this.mode === 'explore' && !this.inputBlocked) {
      this.toggleVehicle();
    }
  }

  public resetPhysicsProps() {
    this.motion3d.resetProps();
  }

  public setMode(mode: EngineMode) {
    this.mode = mode;
    if (mode === 'title') {
      this.activeInterior = null;
      this.city.root.visible = true;
      this.interiors.showRoom(null);
      this.arena.root.visible = false;
      this.playerGroup.visible = false;
      this.companionGroup.visible = false;
      this.camera.fov = 52;
      this.camera.updateProjectionMatrix();
      this.scene.fog = new THREE.FogExp2('#2c1b36', 0.003);
    } else if (mode === 'explore') {
      this.activeInterior = null;
      this.city.root.visible = true;
      this.interiors.showRoom(null);
      this.arena.root.visible = false;
      this.playerGroup.visible = this.drivingCarIdx === null;
      this.companionGroup.visible = this.drivingCarIdx === null;
      this.setTimeOfDay(this.currentTod);
    } else if (mode === 'interior') {
      this.city.root.visible = false;
      this.arena.root.visible = false;
      this.playerGroup.visible = true;
      this.companionGroup.visible = true;
      if (Math.abs(this.camera.fov - 52) > 0.1) {
        this.camera.fov = 52;
        this.camera.updateProjectionMatrix();
        this.motion3d.vehicleRig.fov.snap(52);
      }
    } else if (mode === 'battle') {
      this.city.root.visible = false;
      this.interiors.showRoom(null);
      this.arena.root.visible = true;
      this.scene.fog = null;
      this.playerGroup.visible = false;
      this.companionGroup.visible = false;
      if (Math.abs(this.camera.fov - 50) > 0.1) {
        this.camera.fov = 50;
        this.camera.updateProjectionMatrix();
        this.motion3d.vehicleRig.fov.snap(50);
      }
    }
  }

  public enterInterior(id: InteriorId) {
    if (this.raceState !== 'idle') this.cancelStreetRace();
    if (this.drivingCarIdx !== null) {
      this.exitCar();
    }
    const room = this.interiors.rooms[id];
    if (!room) return;
    this.activeInterior = id;
    this.mode = 'interior';
    this.heatValue = Math.max(0, this.heatValue - 180); // Cool down City Spotlight stars indoors!
    this.city.root.visible = false;
    this.arena.root.visible = false;
    this.interiors.showRoom(id);
    this.scene.fog = new THREE.FogExp2(id === 'boutique' ? '#241c1b' : '#100c18', 0.012);
    this.scene.background = new THREE.Color('#0c0912');

    const baseY = this.interiors.root.position.y;
    this.playerPos.set(room.spawn[0], baseY + room.spawn[1], room.spawn[2]);
    this.playerYaw = room.spawnYaw;
    this.camYaw = room.spawnYaw;
    this.camPitch = 0.24;
    this.companionPos.set(room.spawn[0] + 1.8, baseY + 0.1, room.spawn[2] + 1.2);
    this.playerGroup.visible = true;
    this.companionGroup.visible = true;
    this.camCurrent.set(this.playerPos.x, this.playerPos.y + 4.0, this.playerPos.z + 6.4);
    soundEngine.playDoorEnter();
    this.callbacks.onInteriorChange?.(id);
  }

  public exitInterior(tod: TimeOfDay = 'golden') {
    if (!this.activeInterior) return;
    const room = this.interiors.rooms[this.activeInterior];
    this.activeInterior = null;
    this.interiors.showRoom(null);
    this.city.root.visible = true;
    this.scene.background = null;
    this.city.updateTimeOfDay(tod, this.scene, this.renderer);
    this.mode = 'explore';
    const [wx, wz, wyaw] = room.exitReturnWorld;
    this.playerPos.set(wx, 0.08, wz);
    this.playerYaw = wyaw;
    this.camYaw = wyaw;
    this.companionPos.set(wx + 2.0, 0.1, wz + 1.8);
    this.playerGroup.visible = true;
    this.companionGroup.visible = true;
    this.camCurrent.set(wx - Math.sin(wyaw) * 9, 5.2, wz - Math.cos(wyaw) * 9);
    soundEngine.playDoorEnter();
    this.callbacks.onInteriorChange?.(null);
  }

  public setInputBlocked(blocked: boolean) {
    this.inputBlocked = blocked;
    if (blocked) {
      this.keys.clear();
      this.isPointerDragging = false;
    }
  }

  public teleportPlayer(x: number, z: number, yaw = Math.PI, tod: TimeOfDay = 'golden') {
    if (this.activeInterior) {
      this.activeInterior = null;
      this.interiors.showRoom(null);
      this.city.root.visible = true;
      this.scene.background = null;
      this.city.updateTimeOfDay(tod, this.scene, this.renderer);
      this.mode = 'explore';
      this.callbacks.onInteriorChange?.(null);
    }
    if (this.raceState !== 'idle') {
      this.cancelStreetRace();
    }
    if (this.drivingCarIdx !== null) {
      this.exitCar();
    }
    const [cx, cz] = resolveCollisions(x, z, 0.7);
    this.playerPos.set(cx, 0.08, cz);
    this.playerYaw = yaw;
    this.camYaw = yaw;
    this.companionPos.set(cx + 2.2, 0.1, cz + 1.8);
    this.camCurrent.set(cx - Math.sin(yaw) * 9, 5.5, cz - Math.cos(yaw) * 9);
    this.playerGroup.visible = true;
    this.companionGroup.visible = true;
  }

  // === CARR'S 12-CHECKPOINT STREET RACING CONTROLLER ===
  public startStreetRace(laps = 1, tod: TimeOfDay = 'golden') {
    if (this.activeInterior) {
      this.activeInterior = null;
      this.interiors.showRoom(null);
      this.city.root.visible = true;
      this.scene.background = null;
      this.city.updateTimeOfDay(tod, this.scene, this.renderer);
      this.callbacks.onInteriorChange?.(null);
    }
    this.mode = 'explore';
    // Put player inside Carr's V12 Coupe (supercar index 0) at the Grand Prix starting line!
    const carIdx = this.drivingCarIdx ?? 0;
    const car = this.city.supercars[carIdx];
    this.drivingCarIdx = carIdx;
    car.group.position.set(CARR_RACE_START.x, 0, CARR_RACE_START.z);
    car.yaw = CARR_RACE_START.yaw;
    car.group.rotation.y = car.yaw;
    car.speed = 0;

    this.playerGroup.visible = false;
    this.companionGroup.visible = false;
    this.camYaw = car.yaw;
    this.camPitch = 0.22;
    this.camCurrent.set(car.group.position.x + 11, 4.8, car.group.position.z);
    soundEngine.updateCarEngine(true, 0.18);
    this.callbacks.onDriveChange(true, car.name);

    this.raceTotalLaps = Math.max(1, Math.min(2, laps));
    this.raceLap = 1;
    this.raceCheckpointIdx = 0;
    this.raceElapsed = 0;
    this.raceLastCpTime = 0;
    this.raceNitro = 100;
    this.raceCountdown = 3.2;
    this.lastCountdownInt = 4;
    this.raceSplitText = null;
    this.raceSplitTimer = 0;
    this.raceState = 'countdown';
    this.raceVisuals.setActive(true, 0);
  }

  public cancelStreetRace() {
    this.raceState = 'idle';
    this.raceVisuals.setActive(false);
    this.raceSplitText = null;
    if (this.drivingCarIdx !== null) {
      this.city.supercars[this.drivingCarIdx].nitroFlames.forEach((f) => (f.visible = false));
    }
  }

  public getIsRacing(): boolean {
    return this.raceState !== 'idle';
  }

  public enterBattle(
    playerVice: ViceId,
    enemyVice: ViceId,
    playerStage: EvolutionStage = 1,
    enemyStage: EvolutionStage = 1,
    dimension: BattleDimensionId = 'sky_deck'
  ) {
    if (this.raceState !== 'idle') this.cancelStreetRace();
    this.arena.setDimension(dimension);
    this.arena.setVices(playerVice, enemyVice, playerStage, enemyStage);
    this.setMode('battle');
    this.battleCamFocus = 'idle';
    this.battleShake = 0;
  }

  public exitBattle(returnToInterior: InteriorId | null = null, tod: TimeOfDay = 'golden') {
    if (returnToInterior) {
      this.enterInterior(returnToInterior);
    } else {
      this.scene.background = null;
      this.city.updateTimeOfDay(tod, this.scene, this.renderer);
      this.setMode('explore');
    }
  }

  public updateBattleVices(
    playerVice: ViceId,
    enemyVice: ViceId,
    playerStage: EvolutionStage = 1,
    enemyStage: EvolutionStage = 1
  ) {
    this.arena.setVices(playerVice, enemyVice, playerStage, enemyStage);
  }

  public playBattleAttack(
    from: 'player' | 'enemy',
    element: ViceElement,
    category: 'attack' | 'special' | 'heal' | 'buff' | 'ultimate' = 'attack'
  ) {
    this.arena.triggerAttackVfx(from, element, category);
    if (category !== 'heal' && category !== 'buff') {
      this.battleShake = category === 'ultimate' ? 0.65 : 0.42;
      this.battleCamFocus = from === 'player' ? 'enemy' : 'player';
      this.battleCamTimer = 0.65;
    }
  }

  public getPlayerPosition(): { x: number; z: number; yaw: number } {
    return { x: this.playerPos.x, z: this.playerPos.z, yaw: this.playerYaw };
  }

  public setPlayerPositionImmediate(x: number, z: number, yaw: number) {
    const [cx, cz] = resolveCollisions(x, z, 0.7);
    this.playerPos.set(cx, 0.08, cz);
    this.playerYaw = yaw;
    this.camYaw = yaw;
    this.companionPos.set(cx + 2.1, 0.1, cz + 1.8);
    this.camCurrent.set(cx - Math.sin(yaw) * 9.5, 5.4, cz - Math.cos(yaw) * 9.5);
  }

  public triggerInteract() {
    if (this.mode !== 'explore' && this.mode !== 'interior') return;
    if (this.inputBlocked) return;
    if (this.raceState !== 'idle') return;
    if (this.activeInteraction) {
      if (this.activeInteraction.type === 'car' && this.activeInteraction.carIndex !== undefined) {
        this.enterCar(this.activeInteraction.carIndex);
      } else {
        this.callbacks.onInteract(this.activeInteraction);
      }
    }
  }

  public toggleVehicle() {
    if (this.mode !== 'explore' || this.inputBlocked) return;
    if (this.raceState !== 'idle') return;
    if (this.drivingCarIdx !== null) {
      this.exitCar();
      return;
    }
    let bestIdx = -1;
    let bestDist = 5.4;
    this.city.supercars.forEach((car, i) => {
      const d = Math.hypot(car.group.position.x - this.playerPos.x, car.group.position.z - this.playerPos.z);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    });
    if (bestIdx >= 0) this.enterCar(bestIdx);
  }

  private enterCar(index: number) {
    this.drivingCarIdx = index;
    const car = this.city.supercars[index];
    this.playerGroup.visible = false;
    this.companionGroup.visible = false;
    this.camYaw = car.yaw;
    soundEngine.playClick();
    soundEngine.updateCarEngine(true, 0);
    this.callbacks.onDriveChange(true, car.name);
  }

  private exitCar() {
    if (this.drivingCarIdx === null) return;
    const car = this.city.supercars[this.drivingCarIdx];
    car.speed = 0;
    car.group.position.y = 0;
    car.group.rotation.x = 0;
    this.carPosY = 0;
    this.carVelY = 0;
    this.carLatVel = 0;
    this.isDrifting = false;
    this.driftTimer = 0;
    this.activeJumpRamp = null;
    car.nitroFlames.forEach((f) => (f.visible = false));
    const exitX = car.group.position.x + Math.cos(car.yaw) * 2.6;
    const exitZ = car.group.position.z - Math.sin(car.yaw) * 2.6;
    const [cx, cz] = resolveCollisions(exitX, exitZ, 0.7);
    this.playerPos.set(cx, 0.08, cz);
    this.playerYaw = car.yaw;
    this.companionPos.set(cx + 1.8, 0.1, cz + 1.5);
    this.drivingCarIdx = null;
    this.playerGroup.visible = true;
    this.companionGroup.visible = true;
    soundEngine.updateCarEngine(false, 0);
    soundEngine.playClick();
    this.callbacks.onDriveChange(false);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    // Preserve native macOS Cmd (⌘) / Ctrl / Alt browser shortcuts (e.g. ⌘R, ⌘W, ⌘Tab)
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const k = e.key.toLowerCase();
    if (k === ' ' && this.drivingCarIdx !== null && !this.inputBlocked) {
      e.preventDefault();
    }
    this.keys.add(k);

    if (k === 'e' && (this.mode === 'explore' || this.mode === 'interior') && !this.inputBlocked) {
      this.triggerInteract();
    } else if (k === 'f' && this.mode === 'explore' && !this.inputBlocked) {
      this.toggleVehicle();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.key.toLowerCase());
  };

  private onWindowBlur = () => {
    // Prevent stuck movement keys after macOS ⌘+Tab / Alt+Tab window switches
    this.keys.clear();
    this.isPointerDragging = false;
  };

  private onVisibilityChange = () => {
    if (document.hidden) {
      this.keys.clear();
      this.isPointerDragging = false;
    } else {
      this.lastTime = performance.now();
    }
  };

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.contextLost = true;
    this.keys.clear();
  };

  private onContextRestored = () => {
    this.contextLost = false;
    this.lastTime = performance.now();
    this.onResize();
  };

  private onPointerDown = (e: PointerEvent) => {
    if ((this.mode !== 'explore' && this.mode !== 'interior') || this.inputBlocked) return;
    this.isPointerDragging = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.isPointerDragging || (this.mode !== 'explore' && this.mode !== 'interior') || this.inputBlocked) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.camYaw -= dx * 0.0055;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.004, 0.06, 0.65);
  };

  private onPointerUp = () => {
    this.isPointerDragging = false;
  };

  private onWheel = (e: WheelEvent) => {
    if ((this.mode !== 'explore' && this.mode !== 'interior') || this.inputBlocked) return;
    const maxD = this.mode === 'interior' ? 10.5 : 16.5;
    // Smooth normalization for both mouse scroll wheels and macOS Magic Trackpad micro-deltas
    const normDelta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    const step = THREE.MathUtils.clamp(normDelta * 0.0055, -1.8, 1.8);
    this.camDist = THREE.MathUtils.clamp(this.camDist + step, 4.8, maxD);
  };

  private onResize = () => {
    const w = Math.max(1, this.container.clientWidth || window.innerWidth);
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.applyScaledPixelRatio();
  };

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('resize', this.onResize);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    el.addEventListener('wheel', this.onWheel, { passive: true });
    el.addEventListener('webglcontextlost', this.onContextLost);
    el.addEventListener('webglcontextrestored', this.onContextRestored);
  }

  private renderFrame() {
    this.frameCounter += 1;
    if (this.renderer.shadowMap.enabled && this.frameCounter % this.shadowEveryNFrames === 0) {
      this.renderer.shadowMap.needsUpdate = true;
    }
    if (this.useDirectRender) {
      this.renderer.render(this.scene, this.camera);
    } else {
      this.composer.render();
    }
  }

  private loop = () => {
    this.rafId = requestAnimationFrame(this.loop);
    if (this.contextLost) return;
    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.elapsed += dt;

    // FPS ring
    this.fpsFrames++;
    this.fpsAccum += dt;
    if (this.fpsAccum >= 0.5) {
      this.measuredFps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsFrames = 0;
      this.fpsAccum = 0;
    }

    // Live Auto-FPS Dynamic Resolution Scaler (keeps Intel Mac & iPhone locked smooth!)
    if (this.graphics.autoFps !== false && !document.hidden) {
      this.autoFpsFrames += 1;
      this.autoFpsAccum += dt;
      if (this.autoFpsAccum >= 1.35) {
        const avg = this.autoFpsFrames / this.autoFpsAccum;
        this.autoFpsFrames = 0;
        this.autoFpsAccum = 0;
        if (avg < 40) {
          this.lowFpsStreak += 1;
          this.highFpsStreak = 0;
          if (this.lowFpsStreak >= 1) {
            if (!this.useDirectRender && avg < 32) {
              this.useDirectRender = true;
            }
            if (this.dynamicScale > 0.62) {
              this.dynamicScale = Math.max(0.62, +(this.dynamicScale - 0.14).toFixed(2));
              this.shadowEveryNFrames = 3;
              this.applyScaledPixelRatio();
            } else if (this.renderer.shadowMap.enabled && avg < 28) {
              this.renderer.shadowMap.enabled = false;
            }
          }
        } else if (avg >= 55 && this.dynamicScale < 1.0) {
          this.highFpsStreak += 1;
          this.lowFpsStreak = 0;
          if (this.highFpsStreak >= 2) {
            this.dynamicScale = Math.min(1.0, +(this.dynamicScale + 0.08).toFixed(2));
            this.applyScaledPixelRatio();
            this.highFpsStreak = 0;
          }
        } else {
          this.lowFpsStreak = 0;
          this.highFpsStreak = 0;
        }
      }
    }

    if (!this.useDirectRender && this.lensPass.enabled) {
      this.lensPass.uniforms.uTime.value = this.elapsed;
    }

    if (this.mode === 'interior') {
      this.interiors.update(this.elapsed, dt);
      this.updateInteriorExplore(dt);
    } else if (this.mode === 'battle') {
      // Skip updating hidden City of Gold during Battle Arena fights!
      this.updateBattle(dt);
    } else {
      const focusPos =
        this.drivingCarIdx !== null
          ? this.city.supercars[this.drivingCarIdx].group.position
          : this.playerPos;
      this.city.update(this.elapsed, dt, focusPos);
      this.atmosphere.update(this.elapsed, dt);
      this.updateAnikaAndOwner(dt);
      if (this.mode === 'title') {
        this.livingCity.update(this.elapsed, dt, 999, 999, false, 0);
        this.updateTitleCamera();
      } else if (this.mode === 'explore') {
        this.updateExplore(dt);
      }
    }

    this.renderFrame();
  };

  private updateTitleCamera() {
    const a = this.elapsed * 0.14;
    const r = 46;
    this.camera.position.set(Math.sin(a) * r, 21 + Math.sin(this.elapsed * 0.35) * 3.2, Math.cos(a) * r - 12);
    this.camera.lookAt(0, 14, -22);
  }

  private updateInteriorExplore(dt: number) {
    if (!this.activeInterior) return;
    const room = this.interiors.rooms[this.activeInterior];
    const baseY = this.interiors.root.position.y;

    let moveF = 0;
    let moveR = 0;
    if (!this.inputBlocked) {
      if (this.keys.has('w') || this.keys.has('arrowup')) moveF += 1;
      if (this.keys.has('s') || this.keys.has('arrowdown')) moveF -= 1;
      if (this.keys.has('d') || this.keys.has('arrowright')) moveR += 1;
      if (this.keys.has('a') || this.keys.has('arrowleft')) moveR -= 1;
      if (this.keys.has('q')) this.camYaw += 1.6 * dt;
      if (this.keys.has('c')) this.camYaw -= 1.6 * dt;
      moveF += this.virtualMoveY;
      moveR += this.virtualMoveX;
    }

    const fwdX = Math.sin(this.camYaw);
    const fwdZ = Math.cos(this.camYaw);
    const rightX = -Math.cos(this.camYaw);
    const rightZ = Math.sin(this.camYaw);

    let dx = fwdX * moveF + rightX * moveR;
    let dz = fwdZ * moveF + rightZ * moveR;
    const moving = Math.hypot(dx, dz) > 0.01;
    const sprinting = (this.keys.has('shift') || this.virtualBoost) && moving;
    const speed = sprinting ? 9.8 : 6.4;

    if (moving) {
      const len = Math.hypot(dx, dz);
      dx /= len;
      dz /= len;
      this.playerPos.x = THREE.MathUtils.clamp(this.playerPos.x + dx * speed * dt, room.bounds.minX, room.bounds.maxX);
      this.playerPos.z = THREE.MathUtils.clamp(this.playerPos.z + dz * speed * dt, room.bounds.minZ, room.bounds.maxZ);
      const targetYaw = Math.atan2(dx, dz);
      let diff = targetYaw - this.playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerYaw += diff * Math.min(1, dt * 12);
      this.walkCycle += dt * (sprinting ? 14 : 9.5);
    }

    this.playerGroup.position.copy(this.playerPos);
    this.playerGroup.rotation.y = this.playerYaw;
    if (this.playerHandle) {
      animateCharacterWalk(this.playerHandle, this.walkCycle, moving ? (sprinting ? 1 : 0.65) : 0);
    }

    // Companion follows inside the walk-in salon/casino/mart/atrium!
    const followX = this.playerPos.x - Math.sin(this.playerYaw) * 2.0 + Math.cos(this.playerYaw) * 1.15;
    const followZ = this.playerPos.z - Math.cos(this.playerYaw) * 2.0 - Math.sin(this.playerYaw) * 1.15;
    const cdx = followX - this.companionPos.x;
    const cdz = followZ - this.companionPos.z;
    const cDist = Math.hypot(cdx, cdz);
    if (cDist > 0.45) {
      this.companionPos.x = THREE.MathUtils.clamp(
        this.companionPos.x + (cdx / cDist) * Math.min(cDist, 8 * dt),
        room.bounds.minX,
        room.bounds.maxX
      );
      this.companionPos.z = THREE.MathUtils.clamp(
        this.companionPos.z + (cdz / cDist) * Math.min(cDist, 8 * dt),
        room.bounds.minZ,
        room.bounds.maxZ
      );
      this.companionYaw = Math.atan2(cdx, cdz);
    }
    this.companionPos.y = baseY + 0.08;
    this.companionGroup.position.copy(this.companionPos);
    this.companionGroup.rotation.y = this.companionYaw;
    if (this.companionHandle) {
      animateVice(this.companionHandle, this.elapsed, cDist > 0.7 ? 1.25 : 0.85);
    }

    // Clamped intimate indoor camera
    const d = Math.min(this.camDist, 7.6);
    const idealCam = new THREE.Vector3(
      THREE.MathUtils.clamp(
        this.playerPos.x - Math.sin(this.camYaw) * Math.cos(this.camPitch) * d,
        room.bounds.minX - 0.6,
        room.bounds.maxX + 0.6
      ),
      this.playerPos.y + 1.9 + Math.sin(this.camPitch) * d * 0.72,
      THREE.MathUtils.clamp(
        this.playerPos.z - Math.cos(this.camYaw) * Math.cos(this.camPitch) * d,
        room.bounds.minZ - 0.6,
        room.bounds.maxZ + 0.6
      )
    );
    const idealLook = new THREE.Vector3(this.playerPos.x, this.playerPos.y + 1.45, this.playerPos.z);
    this.camCurrent.lerp(idealCam, Math.min(1, dt * 8.5));
    this.camLookCurrent.lerp(idealLook, Math.min(1, dt * 11));
    this.camera.position.copy(this.camCurrent);
    this.camera.lookAt(this.camLookCurrent);

    // Closest interior interaction
    let best: WorldInteraction | null = null;
    let bestD = Infinity;
    for (const inter of room.interactions) {
      const dist = Math.hypot(inter.position[0] - this.playerPos.x, inter.position[2] - this.playerPos.z);
      if (dist <= inter.radius && dist < bestD) {
        bestD = dist;
        best = inter;
      }
    }
    this.activeInteraction = best;

    this.telemetryAccum += dt;
    if (this.telemetryAccum >= 0.09) {
      this.telemetryAccum = 0;
      this.callbacks.onTelemetry({
        x: this.playerPos.x,
        z: this.playerPos.z,
        yaw: this.playerYaw,
        cameraYaw: this.camYaw,
        speed: moving ? speed : 0,
        isDriving: false,
        isDrifting: false,
        isAirborne: false,
        heatStars: Math.min(5, Math.floor(this.heatValue / 100)),
        heatProgress: (this.heatValue % 100) / 100,
        stashesRemaining: this.livingCity.getRemainingStashCount(),
        nitro: 100,
        fps: this.measuredFps,
        activeInterior: this.activeInterior,
        district: room.title,
        nearbyInteraction: best,
        race: null,
      });
    }
  }

  private updateExplore(dt: number) {
    let rawSpeed = 0;
    let raceTelemetry: RaceTelemetry | null = null;

    if (this.drivingCarIdx !== null) {
      const car = this.city.supercars[this.drivingCarIdx];

      // Countdown freeze right before race green light
      const lockedByCountdown = this.raceState === 'countdown';
      if (lockedByCountdown) {
        this.raceCountdown -= dt;
        const cInt = Math.ceil(this.raceCountdown);
        if (cInt < this.lastCountdownInt && cInt >= 1) {
          this.lastCountdownInt = cInt;
          soundEngine.playCountdown(false);
        }
        if (this.raceCountdown <= 0) {
          this.raceState = 'racing';
          this.raceElapsed = 0;
          this.raceLastCpTime = 0;
          soundEngine.playCountdown(true);
        }
      }

      let throttle = 0;
      let steer = 0;
      if (!this.inputBlocked && !lockedByCountdown) {
        if (this.keys.has('w') || this.keys.has('arrowup')) throttle += 1;
        if (this.keys.has('s') || this.keys.has('arrowdown')) throttle -= 1;
        if (this.keys.has('a') || this.keys.has('arrowleft')) steer += 1;
        if (this.keys.has('d') || this.keys.has('arrowright')) steer -= 1;
        throttle = THREE.MathUtils.clamp(throttle + this.virtualMoveY, -1, 1);
        steer = THREE.MathUtils.clamp(steer - this.virtualMoveX, -1, 1);
      }

      const wantsBoost =
        !this.inputBlocked &&
        !lockedByCountdown &&
        (this.keys.has('shift') || this.virtualBoost) &&
        throttle > 0;
      const canBoost = this.raceState === 'racing' ? this.raceNitro > 2 : true;
      const boosting = wantsBoost && canBoost;
      const handbrake = !this.inputBlocked && !lockedByCountdown && this.keys.has(' ');

      const engineMult = this.garage.engineTier === 3 ? 1.18 : this.garage.engineTier === 2 ? 1.09 : 1.0;
      const nitroDrain = this.garage.nitroTier === 3 ? 25 : this.garage.nitroTier === 2 ? 30 : 36;
      const nitroRegen = this.garage.nitroTier === 3 ? 17 : this.garage.nitroTier === 2 ? 14 : 11;
      const handleMult = this.garage.handlingTier === 3 ? 1.24 : this.garage.handlingTier === 2 ? 1.12 : 1.0;

      if (this.raceState === 'racing') {
        if (boosting) {
          this.raceNitro = Math.max(0, this.raceNitro - dt * nitroDrain);
        } else {
          this.raceNitro = Math.min(100, this.raceNitro + dt * nitroRegen);
        }
      }

      // Twin animated glowing nitro exhaust flames!
      car.nitroFlames.forEach((flame, fi) => {
        flame.visible = boosting && Math.abs(car.speed) > 4;
        if (flame.visible) {
          const flick = 0.8 + Math.sin(this.elapsed * 52 + fi * 2.1) * 0.35;
          flame.scale.set(1, flick * 1.25, 1);
        }
      });

      const maxSpd = (boosting ? 41 : 28) * engineMult;
      if (throttle > 0) {
        car.speed = Math.min(maxSpd, car.speed + (boosting ? 34 : 21) * engineMult * dt);
      } else if (throttle < 0) {
        car.speed = Math.max(-12, car.speed - 28 * dt);
      } else {
        car.speed *= Math.pow(handbrake ? 0.14 : 0.24, dt);
        if (Math.abs(car.speed) < 0.08) car.speed = 0;
      }

      const airborne = this.carPosY > 0.08 || this.carVelY > 0.1;
      this.isDrifting = !airborne && handbrake && Math.abs(car.speed) > 10 && Math.abs(steer) > 0.1;

      if (Math.abs(car.speed) > 0.3) {
        const dirSign = car.speed >= 0 ? 1 : -1;
        const driftBoost = this.isDrifting ? 1.55 : 1.0;
        const airDamp = airborne ? 0.22 : 1.0;
        const steerRate =
          THREE.MathUtils.clamp(Math.abs(car.speed) / 9.5, 0.35, 1.0) * 2.15 * handleMult * driftBoost * airDamp;
        car.yaw += steer * steerRate * dirSign * dt;
      }

      // Lateral drift slip + smoke particles
      if (this.isDrifting) {
        this.carLatVel = THREE.MathUtils.lerp(this.carLatVel, -steer * car.speed * 0.36, Math.min(1, dt * 6));
        this.driftTimer += dt;
        this.driftSmokeAccum += dt;
        this.heatValue = Math.min(500, this.heatValue + dt * 16);
        this.heatCooldownTimer = 3.5;
        if (this.driftSmokeAccum >= 0.05) {
          this.driftSmokeAccum = 0;
          const backX = car.group.position.x - Math.sin(car.yaw) * 1.8;
          const backZ = car.group.position.z - Math.cos(car.yaw) * 1.8;
          const sideX = Math.cos(car.yaw) * 0.9;
          const sideZ = -Math.sin(car.yaw) * 0.9;
          this.livingCity.spawnDriftSmoke(backX + sideX, 0.1, backZ + sideZ);
          this.livingCity.spawnDriftSmoke(backX - sideX, 0.1, backZ - sideZ);
        }
      } else {
        if (this.driftTimer >= 1.2) {
          this.callbacks.onDriftRecord?.(Number(this.driftTimer.toFixed(1)));
        }
        this.driftTimer = 0;
        this.carLatVel *= Math.pow(0.03, dt);
      }

      const fwdVx = Math.sin(car.yaw) * car.speed;
      const fwdVz = Math.cos(car.yaw) * car.speed;
      const latVx = Math.cos(car.yaw) * this.carLatVel;
      const latVz = -Math.sin(car.yaw) * this.carLatVel;

      const nextX = car.group.position.x + (fwdVx + latVx) * dt;
      const nextZ = car.group.position.z + (fwdVz + latVz) * dt;
      const [rx, rz] = resolveCollisions(nextX, nextZ, 2.05);
      if (Math.hypot(rx - nextX, rz - nextZ) > 0.05) {
        car.speed *= this.garage.armorTier === 3 ? 0.68 : 0.48;
      }

      // Neon Stunt Jump Ramp launch & vertical gravity physics!
      if (this.rampCooldown > 0) this.rampCooldown = Math.max(0, this.rampCooldown - dt);
      if (!airborne && this.rampCooldown <= 0) {
        const ramp = this.livingCity.checkRampLaunch(rx, rz, car.yaw, car.speed);
        if (ramp) {
          const speedRatio = THREE.MathUtils.clamp(Math.abs(car.speed) / 28, 0.65, 1.45);
          this.carVelY = ramp.launchPower * speedRatio;
          this.carPosY = 1.65;
          this.activeJumpRamp = ramp.name;
          this.jumpStartX = rx;
          this.jumpStartZ = rz;
          this.jumpAirTime = 0;
          this.rampCooldown = 1.4;
          this.heatValue = Math.min(500, this.heatValue + 65);
          this.heatCooldownTimer = 5.0;
          soundEngine.playCheckpoint(11);
        }
      }

      if (this.carPosY > 0 || this.carVelY > 0) {
        const preVelY = this.carVelY;
        this.carPosY += this.carVelY * dt;
        this.carVelY -= 24.5 * dt;
        this.jumpAirTime += dt;
        if (this.carPosY <= 0) {
          this.carPosY = 0;
          this.carVelY = 0;
          if (this.motion3d.isEnabled()) {
            this.motion3d.vehicleRig.triggerLanding(preVelY);
            this.motion3d.cameraImpulse.impulse(0, -Math.min(1.6, Math.abs(preVelY) * 0.08), 0);
          }
          this.livingCity.spawnDriftSmoke(rx, 0.2, rz, '#ffd86b');
          if (this.activeJumpRamp && this.jumpAirTime >= 0.45) {
            const distM = Math.max(10, Math.round(Math.hypot(rx - this.jumpStartX, rz - this.jumpStartZ) * 2.1));
            const rewardAurels = Math.min(450, 120 + distM * 4);
            this.callbacks.onStuntJump?.({
              rampName: this.activeJumpRamp,
              distanceMeters: distM,
              airSeconds: Number(this.jumpAirTime.toFixed(2)),
              rewardAurels,
            });
          }
          this.activeJumpRamp = null;
          this.jumpAirTime = 0;
        }
      }

      // Motion3D 4-channel supercar suspension (pitch squat/dive, turn/drift roll, heave bounce, dynamic FOV)
      if (this.motion3d.isEnabled()) {
        const susp = this.motion3d.vehicleRig.update(
          dt,
          car.speed,
          steer,
          boosting,
          this.isDrifting,
          airborne,
          this.carVelY
        );
        car.group.position.set(rx, Math.max(0, this.carPosY + susp.heave), rz);
        car.group.rotation.y = car.yaw + (this.isDrifting ? steer * 0.16 : 0);
        car.group.rotation.x = susp.pitch;
        car.group.rotation.z = susp.roll;
        if (Math.abs(this.camera.fov - susp.fov) > 0.08) {
          this.camera.fov = susp.fov;
          this.camera.updateProjectionMatrix();
        }
      } else {
        car.group.position.set(rx, this.carPosY, rz);
        car.group.rotation.y = car.yaw + (this.isDrifting ? steer * 0.16 : 0);
        car.group.rotation.x = THREE.MathUtils.clamp(-this.carVelY * 0.028, -0.35, 0.35);
        car.group.rotation.z = 0;
      }
      this.actorVx = fwdVx + latVx;
      this.actorVz = fwdVz + latVz;
      car.wheels.forEach((w) => {
        w.rotation.x += car.speed * dt * 2.3;
      });

      this.playerPos.set(rx, 0.5 + this.carPosY, rz);
      this.playerYaw = car.yaw;
      rawSpeed = Math.abs(car.speed);
      if (rawSpeed > 32) {
        this.heatValue = Math.min(500, this.heatValue + dt * 10);
        this.heatCooldownTimer = 3.0;
      }
      const speedMph = Math.round(rawSpeed * 5.2);
      soundEngine.updateCarEngine(true, rawSpeed / 41);

      // Update active street race checkpoints & timer!
      if (this.raceState === 'racing') {
        this.raceElapsed += dt;
        if (this.raceSplitTimer > 0) {
          this.raceSplitTimer = Math.max(0, this.raceSplitTimer - dt);
          if (this.raceSplitTimer <= 0) this.raceSplitText = null;
        }
        const cp = RACE_CHECKPOINTS[this.raceCheckpointIdx];
        const distToCp = Math.hypot(car.group.position.x - cp.x, car.group.position.z - cp.z);
        if (distToCp <= cp.width * 0.62) {
          this.raceVisuals.spawnClearBurst(cp.x, cp.z);
          soundEngine.playCheckpoint(this.raceCheckpointIdx);
          const segSec = this.raceElapsed - this.raceLastCpTime;
          this.raceLastCpTime = this.raceElapsed;
          this.raceNitro = Math.min(100, this.raceNitro + 22);
          this.raceSplitText = `CP ${this.raceCheckpointIdx + 1}/${RACE_CHECKPOINTS.length} · ${segSec.toFixed(2)}s (+NITRO)`;
          this.raceSplitTimer = 1.6;
          this.callbacks.onRaceCheckpoint?.(
            this.raceCheckpointIdx + 1,
            RACE_CHECKPOINTS.length,
            this.raceLap,
            this.raceTotalLaps,
            this.raceSplitText
          );

          this.raceCheckpointIdx += 1;
          if (this.raceCheckpointIdx >= RACE_CHECKPOINTS.length) {
            if (this.raceLap < this.raceTotalLaps) {
              this.raceLap += 1;
              this.raceCheckpointIdx = 0;
              this.raceSplitText = `FINAL LAP ${this.raceLap}/${this.raceTotalLaps}!`;
              this.raceSplitTimer = 2.2;
              this.raceVisuals.setActive(true, 0);
            } else {
              // RACE COMPLETE!
              const totalTime = this.raceElapsed;
              const lapsDone = this.raceTotalLaps;
              const { medal, medalLabel, rewardAurels } = evaluateRaceMedal(totalTime, lapsDone);
              this.raceState = 'idle';
              this.raceVisuals.setActive(false);
              soundEngine.playJackpot();
              this.callbacks.onRaceFinish?.({
                timeSeconds: totalTime,
                laps: lapsDone,
                medal,
                medalLabel,
                rewardAurels,
                isNewBest: false,
              });
            }
          } else {
            this.raceVisuals.setActive(true, this.raceCheckpointIdx);
          }
        }
      }

      if (this.raceState !== 'idle') {
        this.raceVisuals.update(this.elapsed, dt, car.group.position, this.raceCheckpointIdx);
        raceTelemetry = {
          active: true,
          phase: this.raceState === 'countdown' ? 'countdown' : 'racing',
          countdownValue: Math.max(0, Math.ceil(this.raceCountdown)),
          checkpointIndex: this.raceCheckpointIdx,
          totalCheckpoints: RACE_CHECKPOINTS.length,
          lap: this.raceLap,
          totalLaps: this.raceTotalLaps,
          elapsedSeconds: this.raceElapsed,
          nitro: Math.round(this.raceNitro),
          speedMph,
          lastSplitText: this.raceSplitText ?? undefined,
        };
      }

      if (!this.isPointerDragging) {
        let diff = car.yaw - this.camYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.camYaw += diff * Math.min(1, dt * 4.8);
      }

      const d = Math.max(this.camDist + 1.6, 9.8);
      const idealCam = new THREE.Vector3(
        rx - Math.sin(this.camYaw) * d,
        3.5 + Math.sin(this.camPitch) * 3.8,
        rz - Math.cos(this.camYaw) * d
      );
      const idealLook = new THREE.Vector3(rx + Math.sin(car.yaw) * 4, 1.4, rz + Math.cos(car.yaw) * 4);
      this.camCurrent.lerp(idealCam, Math.min(1, dt * 8.5));
      this.camLookCurrent.lerp(idealLook, Math.min(1, dt * 10));
      this.camera.position.copy(this.camCurrent);
      this.camera.lookAt(this.camLookCurrent);

      this.activeInteraction = null;
    } else {
      // On-foot movement relative to camera yaw
      let moveF = 0;
      let moveR = 0;
      if (!this.inputBlocked) {
        if (this.keys.has('w') || this.keys.has('arrowup')) moveF += 1;
        if (this.keys.has('s') || this.keys.has('arrowdown')) moveF -= 1;
        if (this.keys.has('d') || this.keys.has('arrowright')) moveR += 1;
        if (this.keys.has('a') || this.keys.has('arrowleft')) moveR -= 1;
        if (this.keys.has('q')) this.camYaw += 1.6 * dt;
        if (this.keys.has('c')) this.camYaw -= 1.6 * dt;
        moveF = THREE.MathUtils.clamp(moveF + this.virtualMoveY, -1, 1);
        moveR = THREE.MathUtils.clamp(moveR + this.virtualMoveX, -1, 1);
      }

      const fwdX = Math.sin(this.camYaw);
      const fwdZ = Math.cos(this.camYaw);
      const rightX = -Math.cos(this.camYaw);
      const rightZ = Math.sin(this.camYaw);

      let dx = fwdX * moveF + rightX * moveR;
      let dz = fwdZ * moveF + rightZ * moveR;
      const moving = Math.hypot(dx, dz) > 0.01;
      const sprinting = (this.keys.has('shift') || this.virtualBoost) && moving;
      const speed = sprinting ? 14.2 : 8.4;

      const prevYaw = this.playerYaw;
      if (moving) {
        const len = Math.hypot(dx, dz);
        dx /= len;
        dz /= len;
        const [rx, rz] = resolveCollisions(this.playerPos.x + dx * speed * dt, this.playerPos.z + dz * speed * dt, 0.72);
        this.playerPos.set(rx, 0.08, rz);
        const targetYaw = Math.atan2(dx, dz);
        let diff = targetYaw - this.playerYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.playerYaw += diff * Math.min(1, dt * 12);
        this.walkCycle += dt * (sprinting ? 15 : 10);
        rawSpeed = speed;
        this.actorVx = dx * speed;
        this.actorVz = dz * speed;
      } else {
        this.actorVx = 0;
        this.actorVz = 0;
      }

      if (this.motion3d.isEnabled()) {
        let yawDelta = this.playerYaw - prevYaw;
        while (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
        while (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
        const cm = this.motion3d.characterRig.update(
          dt,
          moving ? (sprinting ? 1 : 0.6) : 0,
          yawDelta / Math.max(dt, 0.008),
          sprinting,
          this.elapsed
        );
        this.playerGroup.position.set(this.playerPos.x, this.playerPos.y + cm.hop, this.playerPos.z);
        this.playerGroup.rotation.set(cm.pitch, this.playerYaw, cm.roll);
        // Smoothly settle camera FOV back to crisp 52 deg on foot (slight 55 deg sprint pull)
        const footFov = this.motion3d.vehicleRig.fov.step(dt, sprinting ? 55 : 52);
        if (Math.abs(this.camera.fov - footFov) > 0.08) {
          this.camera.fov = footFov;
          this.camera.updateProjectionMatrix();
        }
      } else {
        this.playerGroup.position.copy(this.playerPos);
        this.playerGroup.rotation.set(0, this.playerYaw, 0);
      }
      if (this.playerHandle) {
        animateCharacterWalk(this.playerHandle, this.walkCycle, moving ? (sprinting ? 1 : 0.65) : 0);
      }

      // Vice companion smoothly follows right behind player's shoulder!
      const followTargetX = this.playerPos.x - Math.sin(this.playerYaw) * 2.4 + Math.cos(this.playerYaw) * 1.45;
      const followTargetZ = this.playerPos.z - Math.cos(this.playerYaw) * 2.4 - Math.sin(this.playerYaw) * 1.45;
      const cdx = followTargetX - this.companionPos.x;
      const cdz = followTargetZ - this.companionPos.z;
      const cDist = Math.hypot(cdx, cdz);
      if (cDist > 16) {
        this.companionPos.set(followTargetX, 0.1, followTargetZ);
      } else if (cDist > 0.45) {
        const cSpd = Math.min(15.5, cDist * 4.4);
        this.companionPos.x += (cdx / cDist) * cSpd * dt;
        this.companionPos.z += (cdz / cDist) * cSpd * dt;
        const ty = Math.atan2(cdx, cdz);
        let diff = ty - this.companionYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.companionYaw += diff * Math.min(1, dt * 9);
      }
      this.companionGroup.position.copy(this.companionPos);
      this.companionGroup.rotation.y = this.companionYaw;
      if (this.companionHandle) {
        animateVice(this.companionHandle, this.elapsed, cDist > 0.9 ? 1.45 : 0.9);
      }

      // Smooth third-person orbit camera
      const idealCam = new THREE.Vector3(
        this.playerPos.x - Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
        this.playerPos.y + 2.2 + Math.sin(this.camPitch) * this.camDist,
        this.playerPos.z - Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDist
      );
      idealCam.y = Math.max(1.5, idealCam.y);
      const idealLook = new THREE.Vector3(this.playerPos.x, this.playerPos.y + 1.65, this.playerPos.z);
      this.camCurrent.lerp(idealCam, Math.min(1, dt * 8.5));
      this.camLookCurrent.lerp(idealLook, Math.min(1, dt * 11));
      this.camera.position.copy(this.camCurrent);
      this.camera.lookAt(this.camLookCurrent);

      // Find closest world interaction (static + supercars)
      let best: WorldInteraction | null = null;
      let bestDist = Infinity;
      for (const inter of this.staticInteractions) {
        if (inter.id === 'npc-the_owner' && (!this.ownerPresent || this.ownerVanishing)) continue;
        const d = Math.hypot(inter.position[0] - this.playerPos.x, inter.position[2] - this.playerPos.z);
        if (d <= inter.radius && d < bestDist) {
          bestDist = d;
          best = inter;
        }
      }
      this.city.supercars.forEach((car, i) => {
        const d = Math.hypot(car.group.position.x - this.playerPos.x, car.group.position.z - this.playerPos.z);
        if (d <= 4.4 && d < bestDist) {
          bestDist = d;
          best = {
            id: `car-${i}`,
            type: 'car',
            label: `Drive ${car.name}`,
            sublabel: 'Press E or F to enter supercar',
            keyHint: 'F',
            position: [car.group.position.x, 0, car.group.position.z],
            radius: 4.4,
            carIndex: i,
          };
        }
      });
      this.activeInteraction = best;
      this.isDrifting = false;
    }

    // Living City simulation: AI traffic, 18 ambient walkers, yachts, helicopter, 12 stashes & 6 rifts
    const liveRes = this.livingCity.update(
      this.elapsed,
      dt,
      this.playerPos.x,
      this.playerPos.z,
      this.drivingCarIdx !== null,
      rawSpeed
    );
    if (liveRes.pickedStash) {
      soundEngine.playJackpot();
      this.callbacks.onStashCollected?.(liveRes.pickedStash);
    }
    if (liveRes.bumpedTraffic && this.drivingCarIdx !== null) {
      const car = this.city.supercars[this.drivingCarIdx];
      const [px, pz] = resolveCollisions(
        car.group.position.x + liveRes.trafficPushX * 0.65,
        car.group.position.z + liveRes.trafficPushZ * 0.65,
        2.05
      );
      car.group.position.x = px;
      car.group.position.z = pz;
      car.speed *= this.garage.armorTier === 3 ? 0.72 : 0.5;
      if (this.motion3d.isEnabled()) {
        this.motion3d.vehicleRig.triggerBump(0.85);
        this.motion3d.cameraImpulse.impulse(
          (Math.random() - 0.5) * 1.4,
          0.65,
          (Math.random() - 0.5) * 1.4
        );
      }
      this.heatValue = Math.min(500, this.heatValue + 85);
      this.heatCooldownTimer = 6.0;
    }

    // Compact Motion3D rigid-body physics step (cannon-es 24 knockable gold boulevard props)
    const physHit = this.motion3d.step(
      dt,
      this.playerPos.x,
      this.drivingCarIdx !== null ? this.carPosY : this.playerPos.y,
      this.playerPos.z,
      this.actorVx,
      this.actorVz,
      this.drivingCarIdx !== null ? 2.15 : 0.75,
      this.drivingCarIdx !== null
    );
    if (physHit.hitCount > 0) {
      if (this.drivingCarIdx !== null) {
        this.motion3d.vehicleRig.triggerBump(physHit.impactStrength * 0.45);
      }
      this.motion3d.cameraImpulse.impulse(
        (Math.random() - 0.5) * physHit.impactStrength * 0.7,
        physHit.impactStrength * 0.35,
        (Math.random() - 0.5) * physHit.impactStrength * 0.7
      );
      soundEngine.playClick();
    }

    // Apply subtle spring-damped camera impulse recoil
    const [ix, iy, iz] = this.motion3d.cameraImpulse.step(dt, 0, 0, 0);
    if (Math.abs(ix) + Math.abs(iy) + Math.abs(iz) > 0.001) {
      this.camera.position.x += THREE.MathUtils.clamp(ix, -0.45, 0.45);
      this.camera.position.y += THREE.MathUtils.clamp(iy, -0.35, 0.35);
      this.camera.position.z += THREE.MathUtils.clamp(iz, -0.45, 0.45);
    }

    // Smooth City Spotlight / Heat star decay when cruising calmly
    if (this.heatCooldownTimer > 0) {
      this.heatCooldownTimer -= dt;
    } else if (this.heatValue > 0) {
      this.heatValue = Math.max(0, this.heatValue - dt * 18);
    }

    // Throttle React telemetry to ~14fps during race (11fps normal) for silky smoothness
    this.telemetryAccum += dt;
    const rate = this.raceState !== 'idle' ? 0.06 : 0.09;
    if (this.telemetryAccum >= rate) {
      this.telemetryAccum = 0;
      this.callbacks.onTelemetry({
        x: this.playerPos.x,
        z: this.playerPos.z,
        yaw: this.playerYaw,
        cameraYaw: this.camYaw,
        speed: rawSpeed,
        isDriving: this.drivingCarIdx !== null,
        isDrifting: this.isDrifting,
        isAirborne: this.carPosY > 0.15,
        heatStars: Math.min(5, Math.floor(this.heatValue / 100)),
        heatProgress: (this.heatValue % 100) / 100,
        stashesRemaining: this.livingCity.getRemainingStashCount(),
        nitro: Math.round(this.raceNitro),
        fps: this.measuredFps,
        activeInterior: null,
        district: getZoneName(this.playerPos.x, this.playerPos.z).toUpperCase(),
        nearbyInteraction: this.activeInteraction,
        race: raceTelemetry,
        motion3d: this.motion3d.getStats(),
        anikaChase: this.anikaChasing
          ? {
              active: true,
              distance: Math.round(
                Math.hypot(this.playerPos.x - this.anikaPos.x, this.playerPos.z - this.anikaPos.z)
              ),
              line: this.anikaCurrentLine,
            }
          : { active: false, distance: 99, line: '' },
        ownerPresent: this.ownerPresent && !this.ownerVanishing,
        perf: {
          renderScale: Math.round(this.dynamicScale * 100),
          drawCalls: this.renderer.info.render.calls,
          directRender: this.useDirectRender,
          lowBandwidthGpu: this.lowBandwidthGpu,
        },
      });
    }
  }

  private updateBattle(dt: number) {
    this.arena.update(this.elapsed, dt, this.camera);
    const ay = this.arena.root.position.y;

    if (this.battleCamTimer > 0) {
      this.battleCamTimer -= dt;
      if (this.battleCamTimer <= 0) this.battleCamFocus = 'idle';
    }
    if (this.battleShake > 0) {
      this.battleShake = Math.max(0, this.battleShake - dt * 1.8);
    }

    const swayX = Math.sin(this.elapsed * 0.55) * 1.4;
    const swayY = Math.cos(this.elapsed * 0.42) * 0.35;

    let targetPos = new THREE.Vector3(-8.2 + swayX, ay + 4.3 + swayY, 10.6);
    let targetLook = new THREE.Vector3(1.2, ay + 2.0, -1.8);

    if (this.battleCamFocus === 'enemy') {
      targetPos = new THREE.Vector3(0.5, ay + 3.8, 5.2);
      targetLook = new THREE.Vector3(4.6, ay + 2.2, -4.6);
    } else if (this.battleCamFocus === 'player') {
      targetPos = new THREE.Vector3(-1.5, ay + 3.8, 7.6);
      targetLook = new THREE.Vector3(-4.6, ay + 2.0, 4.6);
    }

    this.camCurrent.lerp(targetPos, Math.min(1, dt * 4.5));
    this.camLookCurrent.lerp(targetLook, Math.min(1, dt * 5.5));
    this.camera.position.set(
      this.camCurrent.x + (Math.random() - 0.5) * this.battleShake,
      this.camCurrent.y + (Math.random() - 0.5) * this.battleShake,
      this.camCurrent.z
    );
    this.camera.lookAt(this.camLookCurrent);
  }

  public dispose() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('blur', this.onWindowBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    const el = this.renderer.domElement;
    el.removeEventListener('pointerdown', this.onPointerDown);
    el.removeEventListener('wheel', this.onWheel);
    el.removeEventListener('webglcontextlost', this.onContextLost);
    el.removeEventListener('webglcontextrestored', this.onContextRestored);
    soundEngine.updateCarEngine(false, 0);
    if (this.ownerSparks) {
      this.city.root.remove(this.ownerSparks);
      this.ownerSparks.geometry.dispose();
      (this.ownerSparks.material as THREE.Material).dispose();
      this.ownerSparks = null;
    }
    this.atmosphere.dispose();
    this.motion3d.dispose();
    this.bloomPass.dispose();
    this.composer.dispose();
    this.hdrTarget.dispose();
    this.envTex.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();
    if (el.parentNode === this.container) {
      this.container.removeChild(el);
    }
  }
}
