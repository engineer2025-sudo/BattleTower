import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createLinearReflectorShader, throttleReflector } from './hdrHelpers';
import {
  createContactShadowTexture,
  createMarbleTexture,
  createSignTexture,
  createSkyscraperFacadeTexture,
  createSoftGlowTexture,
  createWetAsphaltTextures,
} from './textures';
import { buildCharacterModel } from './characterModels';
import { buildSupercarModel, type SupercarHandle } from './supercarModel';
import { NPC_LIST } from '../data/npcs';
import { SUPERCAR_SPAWNS } from '../data/world';
import { CARR_RACE_START } from '../data/raceCircuit';
import type { NpcId, TimeOfDay, WeatherMode } from '../types/game';

export interface CityHandles {
  root: THREE.Group;
  skyUniforms: {
    uTopColor: { value: THREE.Color };
    uMidColor: { value: THREE.Color };
    uHorizonColor: { value: THREE.Color };
    uSunColor: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
    uTime: { value: number };
    uCloudTint: { value: THREE.Color };
  };
  oceanUniforms: {
    uTime: { value: number };
    uDeepColor: { value: THREE.Color };
    uShallowColor: { value: THREE.Color };
    uSunColor: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
  };
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  rimLight: THREE.DirectionalLight;
  rotatingObjects: { obj: THREE.Object3D; speed: number; axis?: 'x' | 'y' | 'z' }[];
  palms: { group: THREE.Object3D; phase: number }[];
  mannequins: THREE.Object3D[];
  eqBars: THREE.Mesh[];
  fountainParticles: THREE.Points;
  goldDust: THREE.Points;
  trafficCars: { group: THREE.Group; angle: number; speed: number; radiusX: number; radiusZ: number; y: number }[];
  pulseRings: THREE.Mesh[];
  supercars: SupercarHandle[];
  npcGroups: Map<NpcId, THREE.Group>;
  casinoBulbs: THREE.Mesh[];
  setReflectionsEnabled: (enabled: boolean) => void;
  setGodRaysEnabled: (enabled: boolean) => void;
  setWeather: (weather: WeatherMode) => void;
  updateTimeOfDay: (tod: TimeOfDay, scene: THREE.Scene, renderer: THREE.WebGLRenderer) => void;
  update: (t: number, dt: number, focusPos?: THREE.Vector3) => void;
}

function makeNameSprite(title: string, subtitle: string, accent: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = 'rgba(10, 9, 16, 0.78)';
  const rx = 28;
  const ry = 18;
  const rw = 456;
  const rh = 92;
  ctx.beginPath();
  ctx.roundRect(rx, ry, rw, rh, 18);
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.85;
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff8e6';
  ctx.font = '700 32px "Cinzel", Georgia, serif';
  ctx.fillText(title, 256, 52);

  ctx.fillStyle = accent;
  ctx.font = '600 19px "Outfit", sans-serif';
  ctx.fillText(subtitle.toUpperCase(), 256, 86);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    depthTest: true,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.9, 0.72, 1);
  return sprite;
}

// Module-shared palm tree PBR materials (avoids 32 duplicate materials & shader switches)
const SHARED_PALM_TRUNK_MAT = new THREE.MeshStandardMaterial({
  color: '#4e392a',
  roughness: 0.9,
});
const SHARED_PALM_FROND_MAT = new THREE.MeshStandardMaterial({
  color: '#1b4730',
  roughness: 0.65,
  side: THREE.DoubleSide,
});

function buildPalmTree(height = 10.5): THREE.Group {
  const g = new THREE.Group();
  const trunkGeos: THREE.BufferGeometry[] = [];
  const frondGeos: THREE.BufferGeometry[] = [];
  const tmpMat = new THREE.Matrix4();
  const tmpQuat = new THREE.Quaternion();
  const tmpPos = new THREE.Vector3();
  const tmpScale = new THREE.Vector3();
  const tmpEuler = new THREE.Euler();

  const segments = 6;
  let curX = 0;
  let curY = 0;
  const curveAmt = 0.22;
  for (let i = 0; i < segments; i++) {
    const segH = height / segments;
    const rBot = 0.34 - i * 0.036;
    const rTop = 0.30 - i * 0.036;
    const geo = new THREE.CylinderGeometry(rTop, rBot, segH + 0.08, 6);
    tmpEuler.set(0, 0, -curveAmt * (i / segments) * 0.45);
    tmpQuat.setFromEuler(tmpEuler);
    tmpPos.set(curX, curY + segH / 2, 0);
    tmpScale.set(1, 1, 1);
    tmpMat.compose(tmpPos, tmpQuat, tmpScale);
    geo.applyMatrix4(tmpMat);
    trunkGeos.push(geo);
    curY += segH;
    curX += Math.sin(curveAmt * (i / segments)) * 0.38;
  }

  const mergedTrunk = mergeGeometries(trunkGeos, false);
  trunkGeos.forEach((tg) => tg.dispose());
  if (mergedTrunk) {
    const trunkMesh = new THREE.Mesh(mergedTrunk, SHARED_PALM_TRUNK_MAT);
    trunkMesh.castShadow = true;
    g.add(trunkMesh);
  }

  const crownMat = new THREE.Matrix4().makeTranslation(curX, curY, 0);
  const pivotMat = new THREE.Matrix4();
  const frondCount = 9;
  for (let i = 0; i < frondCount; i++) {
    const a = (i / frondCount) * Math.PI * 2 + (i % 2) * 0.2;
    pivotMat.makeRotationY(a).premultiply(crownMat);

    const len = 3.2 + (i % 3) * 0.55;
    const b1 = new THREE.ConeGeometry(0.62, len, 4);
    tmpEuler.set(Math.PI / 2 - 0.32 + (i % 2) * 0.24, 0, 0);
    tmpQuat.setFromEuler(tmpEuler);
    tmpPos.set(0, 0.35, len * 0.48);
    tmpScale.set(1.0, 1, 0.14);
    tmpMat.compose(tmpPos, tmpQuat, tmpScale).premultiply(pivotMat);
    b1.applyMatrix4(tmpMat);
    frondGeos.push(b1);

    const tip = new THREE.ConeGeometry(0.42, len * 0.65, 4);
    tmpEuler.set(Math.PI / 2 + 0.36, 0, 0);
    tmpQuat.setFromEuler(tmpEuler);
    tmpPos.set(0, 0.18, len * 1.02);
    tmpScale.set(1.0, 1, 0.12);
    tmpMat.compose(tmpPos, tmpQuat, tmpScale).premultiply(pivotMat);
    tip.applyMatrix4(tmpMat);
    frondGeos.push(tip);
  }

  const mergedFronds = mergeGeometries(frondGeos, false);
  frondGeos.forEach((fg) => fg.dispose());
  if (mergedFronds) {
    const frondMesh = new THREE.Mesh(mergedFronds, SHARED_PALM_FROND_MAT);
    g.add(frondMesh);
  }
  return g;
}

export function buildCityOfGold(scene: THREE.Scene, renderer: THREE.WebGLRenderer): CityHandles {
  const root = new THREE.Group();
  scene.add(root);

  const rotatingObjects: { obj: THREE.Object3D; speed: number; axis?: 'x' | 'y' | 'z' }[] = [];
  const palms: { group: THREE.Object3D; phase: number }[] = [];
  const mannequins: THREE.Object3D[] = [];
  const eqBars: THREE.Mesh[] = [];
  const pulseRings: THREE.Mesh[] = [];
  const casinoBulbs: THREE.Mesh[] = [];
  const npcGroups = new Map<NpcId, THREE.Group>();

  // === 1. LIGHTING (Calibrated high-contrast golden-hour 3-point rig) ===
  const hemiLight = new THREE.HemisphereLight('#ffd2a1', '#1a122b', 0.48);
  root.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#ffb566', 1.55);
  sunLight.position.set(-60, 48, -95);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 12;
  sunLight.shadow.camera.far = 230;
  const d = 66;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0004;
  sunLight.shadow.normalBias = 0.03;
  root.add(sunLight);

  const rimLight = new THREE.DirectionalLight('#7c6ee6', 0.34);
  rimLight.position.set(70, 35, 80);
  root.add(rimLight);

  // === 2. CUSTOM GLSL GOLDEN-HOUR SKY DOME ===
  const skyUniforms = {
    uTopColor: { value: new THREE.Color('#130d2b') },
    uMidColor: { value: new THREE.Color('#6b2d52') },
    uHorizonColor: { value: new THREE.Color('#bf643b') },
    uSunColor: { value: new THREE.Color('#ffcf86') },
    uSunDir: { value: new THREE.Vector3(-0.36, 0.22, -0.9).normalize() },
    uTime: { value: 0 },
    uCloudTint: { value: new THREE.Color('#9e4e4a') },
  };

  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uTime;
      uniform vec3 uCloudTint;
      varying vec3 vWorldDir;

      // Trig-free fast polynomial hash (avoids slow per-pixel sin() on integrated/mobile GPUs)
      float hash(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm3(vec2 p) {
        float v = 0.50 * noise(p);
        v += 0.28 * noise(p * 2.04);
        v += 0.15 * noise(p * 4.16);
        return v;
      }
      float fbm2(vec2 p) {
        return 0.62 * noise(p) + 0.32 * noise(p * 2.08);
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);

        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
        col = mix(col, uTopColor, smoothstep(0.24, 0.85, h));

        // Atmospheric golden-hour horizon & sun halo
        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        float s2 = sunAmt * sunAmt;
        float s8 = (s2 * s2) * (s2 * s2);
        col += uSunColor * (s8 * sunAmt) * 0.22;
        if (sunAmt > 0.94) {
          col += uSunColor * pow(sunAmt, 200.0) * 0.72;
        }

        // Dual-layer GTA 6 coastal clouds: puffy backlit cumulus + wispy high cirrus (fast ALU)
        if (dir.y > 0.015) {
          float horizonFade = smoothstep(0.015, 0.20, dir.y) * smoothstep(0.92, 0.16, dir.y);

          vec2 uv1 = dir.xz / (dir.y + 0.24) * 1.38 + vec2(uTime * 0.009, -uTime * 0.004);
          float c1 = fbm3(uv1);
          float c1Sun = fbm2(uv1 + normalize(uSunDir.xz + vec2(0.001)) * 0.14);
          float edgeRim = clamp((c1 - c1Sun) * 2.6 + 0.35, 0.0, 1.0);
          float mask1 = smoothstep(0.42, 0.72, c1) * horizonFade;
          vec3 cloudShadow = mix(uMidColor * 0.58, uCloudTint * 0.72, 0.55);
          vec3 cloudBright = mix(uCloudTint, uSunColor * 0.96, s2 * 0.68 + edgeRim * 0.32);
          vec3 litCumulus = mix(cloudShadow, cloudBright, smoothstep(0.38, 0.74, c1) * 0.65 + edgeRim * 0.35);
          col = mix(col, litCumulus, mask1 * 0.56);

          vec2 uv2 = dir.xz / (dir.y + 0.14) * vec2(2.8, 1.15) + vec2(uTime * 0.016, uTime * 0.003);
          float c2 = fbm2(uv2);
          float mask2 = smoothstep(0.56, 0.84, c2) * smoothstep(0.08, 0.35, dir.y) * smoothstep(0.95, 0.3, dir.y);
          vec3 litCirrus = mix(uCloudTint * 1.05, uSunColor, 0.38 + (s2 * s2) * 0.4);
          col = mix(col, litCirrus, mask2 * 0.28);

          // Subtle twinkling twilight/midnight stars when zenith is dark
          float darkness = clamp(1.0 - dot(uTopColor, vec3(1.9)), 0.0, 1.0);
          if (darkness > 0.12 && dir.y > 0.12) {
            vec2 starUv = floor(dir.xz / (dir.y + 0.08) * 95.0);
            float sh = hash(starUv);
            if (sh > 0.9965) {
              float twinkle = 0.65 + 0.35 * sin(uTime * 2.8 + sh * 200.0);
              col += vec3(0.95, 0.92, 1.0) * darkness * twinkle * smoothstep(0.12, 0.45, dir.y) * (1.0 - mask1) * 0.62;
            }
          }
        }

        // Subtle atmospheric horizon scattering veil for cinematic depth
        float haze = exp(-abs(dir.y) * 9.5);
        col = mix(col, mix(uHorizonColor, uSunColor * 0.85, pow(sunAmt, 3.0) * 0.45), haze * 0.24);

        // Subtle lower bounce below horizon
        if (dir.y < 0.0) {
          col = mix(uHorizonColor * 0.42, uTopColor * 0.3, clamp(-dir.y * 4.0, 0.0, 1.0));
        }

        col = min(col, vec3(1.16));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 24), skyMat);
  root.add(skyDome);

  // === 3. GLSL OCEAN WATERFRONT (South & West Coastline) ===
  const oceanUniforms = {
    uTime: { value: 0 },
    uDeepColor: { value: new THREE.Color('#14253e') },
    uShallowColor: { value: new THREE.Color('#285575') },
    uSunColor: { value: new THREE.Color('#ffcb77') },
    uSunDir: { value: new THREE.Vector3(-0.36, 0.22, -0.9).normalize() },
  };
  const oceanMat = new THREE.ShaderMaterial({
    uniforms: oceanUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      varying vec3 vWorldPos;
      void main() {
        vec2 p = vWorldPos.xz * 0.082;
        // 4-octave coastal swell + fine wind-ripple micro-normals (GTA 6 Leonida water vibe)
        float w1 = sin(p.x * 1.9 + uTime * 0.95 + p.y * 0.6) * cos(p.y * 1.6 - uTime * 0.72);
        float w2 = sin(p.x * 4.8 - uTime * 1.65 + p.y * 2.9) * 0.42;
        float w3 = cos(p.x * 11.2 + uTime * 2.35 - p.y * 8.4) * 0.16;
        float w4 = sin(p.x * 23.0 - uTime * 3.1 + p.y * 17.5) * 0.07;
        float nx = (w1 * 0.55 + w2 * 0.7 + w3 + w4) * 0.16;
        float nz = ((w1 - w2) * 0.55 - w3 * 0.85 + w4) * 0.16;
        vec3 n = normalize(vec3(nx, 1.0, nz));

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float oneMinus = 1.0 - max(dot(viewDir, n), 0.0);
        float fresnel = oneMinus * oneMinus * oneMinus;

        // Coastal turquoise shallow absorption near city island perimeter (~86m radius)
        float shoreDist = max(abs(vWorldPos.x), abs(vWorldPos.z)) - 76.0;
        float shallowMask = 1.0 - smoothstep(0.0, 48.0, shoreDist);
        vec3 turquoise = vec3(0.11, 0.44, 0.52);
        vec3 baseWater = mix(uDeepColor, mix(uShallowColor, turquoise, 0.42), clamp(shallowMask * 0.72 + fresnel * 0.65, 0.0, 1.0));

        // Fast polynomial specular sun-path glints (zero pow() stalls on mobile/Intel GPUs)
        vec3 sunDirN = normalize(uSunDir);
        vec3 refl = reflect(-sunDirN, n);
        float rd = max(dot(refl, viewDir), 0.0);
        float rd2 = rd * rd;
        float rd4 = rd2 * rd2;
        float rd16 = (rd4 * rd4) * (rd4 * rd4);
        float glintBroad = rd16 * rd4;
        float glintTight = rd > 0.9 ? (rd16 * rd16 * rd16 * rd16 * rd16 * rd16) : 0.0;
        float sb = max(dot(reflect(normalize(vec3(-0.25, -0.32, -1.0)), n), viewDir), 0.0);
        float sb2 = sb * sb;
        float skyBounce = sb2 * sb2 * sb2 * sb2;
        vec3 col = baseWater + uSunColor * (glintTight * 0.92 + glintBroad * 0.24) + vec3(0.45, 0.24, 0.36) * skyBounce * 0.14 + uShallowColor * fresnel * 0.18;

        // Animated shoreline surf foam ripples
        if (shoreDist > -4.0 && shoreDist < 10.0) {
          float surf = sin(shoreDist * 2.6 - uTime * 2.2 + w1 * 1.8);
          float foam = smoothstep(0.66, 0.92, surf) * (1.0 - smoothstep(0.0, 10.0, max(0.0, shoreDist)));
          col = mix(col, vec3(0.88, 0.91, 0.93), foam * 0.45);
        }

        // Distance atmospheric fog blend toward sunset horizon
        float camDist = length(cameraPosition.xz - vWorldPos.xz);
        float fogAmt = smoothstep(140.0, 420.0, camDist);
        col = mix(col, mix(uDeepColor * 1.15, uSunColor * 0.45, 0.42), fogAmt * 0.62);

        gl_FragColor = vec4(min(col, vec3(1.1)), 1.0);
      }
    `,
  });
  const ocean = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), oceanMat);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.set(0, -1.2, 0);
  root.add(ocean);

  // === 4. SHARED LUXURY PBR MATERIALS (Deep rich architectural contrast) ===
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#b88628',
    metalness: 0.86,
    roughness: 0.28,
  });
  const darkGoldMat = new THREE.MeshStandardMaterial({
    color: '#785414',
    metalness: 0.84,
    roughness: 0.36,
  });
  const creamMarbleTex = createMarbleTexture('#8e7f68', '#6b5324', 4);
  creamMarbleTex.repeat.set(6, 6);
  const marbleMat = new THREE.MeshStandardMaterial({
    map: creamMarbleTex,
    roughness: 0.58,
    metalness: 0.04,
  });
  const darkMarbleTex = createMarbleTexture('#14111d', '#8c661f', 4);
  darkMarbleTex.repeat.set(4, 4);
  const darkMarbleMat = new THREE.MeshStandardMaterial({
    map: darkMarbleTex,
    roughness: 0.34,
    metalness: 0.18,
  });
  const glowGoldMat = new THREE.MeshStandardMaterial({
    color: '#f5cb6c',
    emissive: '#d98816',
    emissiveIntensity: 1.15,
    roughness: 0.2,
  });
  const glowCyanMat = new THREE.MeshStandardMaterial({
    color: '#52e3f5',
    emissive: '#00a6cc',
    emissiveIntensity: 1.2,
  });
  const glowMagentaMat = new THREE.MeshStandardMaterial({
    color: '#f56ac0',
    emissive: '#d61c7e',
    emissiveIntensity: 1.2,
  });
  const warmGlassMat = new THREE.MeshStandardMaterial({
    color: '#c9a66b',
    emissive: '#b56e18',
    emissiveIntensity: 0.48,
    roughness: 0.22,
    metalness: 0.32,
  });

  // === 5. ISLAND DECK & RAIN-SLICK WET ASPHALT BOULEVARD + PLANAR REFLECTIONS ===
  const { map: asphaltMap, roughnessMap: asphaltRough, bumpMap: asphaltBump } = createWetAsphaltTextures();
  const wetAsphaltMat = new THREE.MeshStandardMaterial({
    map: asphaltMap,
    roughnessMap: asphaltRough,
    bumpMap: asphaltBump,
    bumpScale: 0.055,
    roughness: 0.44,
    metalness: 0.16,
    transparent: true,
    opacity: 0.86,
  });

  const islandBase = new THREE.Mesh(new THREE.BoxGeometry(156, 2.2, 148), darkMarbleMat);
  islandBase.position.set(0, -1.14, -5);
  islandBase.receiveShadow = true;
  root.add(islandBase);

  // Physically clamped linear HDR wet-asphalt reflection mirror (256x256 diffused + 3-frame throttle = 12x faster!)
  const roadReflector = new Reflector(new THREE.PlaneGeometry(46, 98), {
    clipBias: 0.004,
    textureWidth: 256,
    textureHeight: 256,
    color: 0x353042,
    multisample: 0,
    shader: createLinearReflectorShader(),
  });
  throttleReflector(roadReflector, 3);
  roadReflector.rotation.x = -Math.PI / 2;
  roadReflector.position.set(0, -0.008, -2);
  root.add(roadReflector);

  // Main wet asphalt ground (subtle translucency lets planar reflection shimmer through like rain puddles!)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(148, 138), wetAsphaltMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0.004, -5);
  ground.receiveShadow = true;
  root.add(ground);

  // Brass-trimmed coastal seawall balustrade on the South Marina Boardwalk
  const boardwalk = new THREE.Mesh(new THREE.BoxGeometry(148, 0.22, 18), marbleMat);
  boardwalk.position.set(0, 0.06, 52);
  boardwalk.receiveShadow = true;
  root.add(boardwalk);

  const rail = new THREE.Mesh(new THREE.BoxGeometry(148, 0.14, 0.42), goldMat);
  rail.position.set(0, 1.15, 60.4);
  root.add(rail);
  {
    const postXs: number[] = [];
    for (let x = -70; x <= 70; x += 6) postXs.push(x);
    const postInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 1.1, 0.4), marbleMat, postXs.length);
    const pm = new THREE.Matrix4();
    postXs.forEach((x, i) => {
      pm.makeTranslation(x, 0.6, 60.4);
      postInst.setMatrixAt(i, pm);
    });
    postInst.instanceMatrix.needsUpdate = true;
    root.add(postInst);
  }

  // Painted boulevard glowing gold center line strips (single InstancedMesh draw call)
  const laneLineMat = new THREE.MeshStandardMaterial({
    color: '#c9a145',
    emissive: '#8f600f',
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });
  {
    const dashes: { x: number; z: number; rotY: number }[] = [];
    for (let z = -26; z <= 38; z += 5.5) {
      if (Math.abs(z) < 11) continue;
      dashes.push({ x: 0, z, rotY: 0 });
    }
    for (let x = -56; x <= 56; x += 5.5) {
      dashes.push({ x, z: 22, rotY: Math.PI / 2 });
    }
    const dashGeo = new THREE.PlaneGeometry(0.32, 2.8);
    dashGeo.rotateX(-Math.PI / 2);
    const dashInst = new THREE.InstancedMesh(dashGeo, laneLineMat, dashes.length);
    const dm = new THREE.Matrix4();
    const dq = new THREE.Quaternion();
    const dv = new THREE.Vector3();
    const ds = new THREE.Vector3(1, 1, 1);
    const de = new THREE.Euler();
    dashes.forEach((d, i) => {
      de.set(0, d.rotY, 0);
      dq.setFromEuler(de);
      dv.set(d.x, 0.015, d.z);
      dm.compose(dv, dq, ds);
      dashInst.setMatrixAt(i, dm);
    });
    dashInst.instanceMatrix.needsUpdate = true;
    root.add(dashInst);
  }

  // Central octagonal marble fountain plaza
  const centralPlaza = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 12.6, 0.16, 16), marbleMat);
  centralPlaza.position.set(0, 0.05, 0);
  centralPlaza.receiveShadow = true;
  root.add(centralPlaza);

  const plazaRim = new THREE.Mesh(new THREE.TorusGeometry(12.2, 0.16, 8, 48), goldMat);
  plazaRim.rotation.x = Math.PI / 2;
  plazaRim.position.set(0, 0.14, 0);
  root.add(plazaRim);

  // Sidewalk marble decks flanking the boulevard + granite & brushed-brass curbs
  const westWalk = new THREE.Mesh(new THREE.BoxGeometry(36, 0.2, 102), marbleMat);
  westWalk.position.set(-38, 0.06, -12);
  westWalk.receiveShadow = true;
  root.add(westWalk);

  const eastWalk = new THREE.Mesh(new THREE.BoxGeometry(36, 0.2, 102), marbleMat);
  eastWalk.position.set(38, 0.06, -12);
  eastWalk.receiveShadow = true;
  root.add(eastWalk);

  const curbMat = new THREE.MeshStandardMaterial({ color: '#272330', metalness: 0.28, roughness: 0.62 });
  [-19.85, 19.85].forEach((cx) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 102), curbMat);
    curb.position.set(cx, 0.08, -12);
    curb.receiveShadow = true;
    root.add(curb);
    const brassBead = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 102), goldMat);
    brassBead.position.set(cx + (cx < 0 ? 0.19 : -0.19), 0.2, -12);
    root.add(brassBead);
  });

  // Luxury Art-Deco pedestrian zebra crosswalks at key boulevard intersections
  const zebraMat = new THREE.MeshStandardMaterial({
    color: '#bfb39b',
    roughness: 0.65,
    metalness: 0.05,
  });
  const addCrosswalk = (cx: number, cz: number, horizontal: boolean, stripes = 7) => {
    for (let i = 0; i < stripes; i++) {
      const off = (i - (stripes - 1) / 2) * 1.65;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(horizontal ? 0.72 : 3.2, horizontal ? 3.2 : 0.72),
        zebraMat
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(cx + (horizontal ? off : 0), 0.014, cz + (horizontal ? 0 : off));
      mesh.receiveShadow = true;
      root.add(mesh);
    }
  };
  addCrosswalk(0, 14.5, true, 9);
  addCrosswalk(0, -14.5, true, 9);
  addCrosswalk(0, 29.8, true, 9);
  addCrosswalk(-15.5, 22, false, 6);
  addCrosswalk(15.5, 22, false, 6);

  // Baked Ambient-Occlusion contact shadow pads grounding every major landmark
  const aoTex = createContactShadowTexture(0.58);
  const addAoPad = (x: number, z: number, w: number, d: number, y = 0.018, opacity = 0.78) => {
    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({
        map: aoTex,
        transparent: true,
        opacity,
        depthWrite: false,
      })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(x, y, z);
    root.add(pad);
  };
  addAoPad(0, -51, 34, 28, 0.17, 0.85); // Battle Tower footprint AO
  addAoPad(-39, -10, 28, 26, 0.17, 0.76); // La Boutique AO
  addAoPad(39, -10, 30, 26, 0.17, 0.78); // El Dorado Casino AO
  addAoPad(-39, -35, 24, 20, 0.17, 0.72); // Aurum Vice Mart AO
  addAoPad(0, 0, 27.5, 27.5, 0.012, 0.7); // Central Plaza AO skirt

  // Subtle animated coastal surf foam perimeter hugging the island seawall
  const foamMat = new THREE.MeshBasicMaterial({
    color: '#9ecfe0',
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });
  const foamGeo = new THREE.RingGeometry(82, 84.6, 64);
  const shorelineFoam = new THREE.Mesh(foamGeo, foamMat);
  shorelineFoam.rotation.x = -Math.PI / 2;
  shorelineFoam.position.set(0, -1.12, -5);
  shorelineFoam.scale.set(1.06, 1.01, 1);
  root.add(shorelineFoam);

  const towerDeck = new THREE.Mesh(new THREE.BoxGeometry(44, 0.26, 36), darkMarbleMat);
  towerDeck.position.set(0, 0.08, -47);
  towerDeck.receiveShadow = true;
  root.add(towerDeck);

  // Wet-asphalt glowing neon reflection puddles (instant GTA 6 night/sunset wet road sparkle!)
  const addReflectionPool = (x: number, z: number, sx: number, sz: number, color: string, opacity = 0.28) => {
    const tex = createSoftGlowTexture(color);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(sx, sz),
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.025, z);
    root.add(m);
  };
  addReflectionPool(-18, -10, 14, 24, '#ffd06b', 0.075);
  addReflectionPool(18, -10, 16, 26, '#ff3d8b', 0.07);
  addReflectionPool(16, -2, 12, 16, '#00e5ff', 0.06);
  addReflectionPool(0, -24, 22, 18, '#ffae33', 0.075);
  addReflectionPool(-16, -32, 14, 14, '#34d399', 0.06);
  addReflectionPool(0, 22, 32, 12, '#ff9a42', 0.05);

  // === 6. CENTRAL GOLDEN SUN FOUNTAIN (Heals Squad!) ===
  const fountain = new THREE.Group();
  root.add(fountain);

  const basinOuter = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.0, 0.82, 24), marbleMat);
  basinOuter.position.y = 0.45;
  basinOuter.castShadow = true;
  basinOuter.receiveShadow = true;
  fountain.add(basinOuter);

  const basinRim = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.18, 10, 32), goldMat);
  basinRim.rotation.x = Math.PI / 2;
  basinRim.position.y = 0.88;
  fountain.add(basinRim);

  const waterPool = new THREE.Mesh(
    new THREE.CylinderGeometry(4.35, 4.35, 0.12, 24),
    new THREE.MeshStandardMaterial({
      color: '#0e7490',
      emissive: '#065f73',
      emissiveIntensity: 0.42,
      roughness: 0.14,
      metalness: 0.35,
    })
  );
  waterPool.position.y = 0.78;
  fountain.add(waterPool);

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.4, 2.7, 12), darkMarbleMat);
  pedestal.position.y = 1.9;
  fountain.add(pedestal);

  const midBowl = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 0.75, 0.55, 16), goldMat);
  midBowl.position.y = 2.6;
  fountain.add(midBowl);

  const sunOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 2), glowGoldMat);
  sunOrb.position.y = 4.65;
  fountain.add(sunOrb);
  rotatingObjects.push({ obj: sunOrb, speed: 0.75, axis: 'y' });

  const orbRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.065, 8, 36), goldMat);
  orbRing1.position.y = 4.65;
  orbRing1.rotation.x = 0.6;
  fountain.add(orbRing1);
  rotatingObjects.push({ obj: orbRing1, speed: 1.1, axis: 'z' });

  const orbRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.045, 8, 36), glowCyanMat);
  orbRing2.position.y = 4.65;
  orbRing2.rotation.y = 0.8;
  fountain.add(orbRing2);
  rotatingObjects.push({ obj: orbRing2, speed: -0.9, axis: 'x' });

  // Fountain rising sparkle particles
  const fpCount = 90;
  const fpPos = new Float32Array(fpCount * 3);
  for (let i = 0; i < fpCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.4 + Math.random() * 2.6;
    fpPos[i * 3] = Math.cos(a) * r;
    fpPos[i * 3 + 1] = 0.9 + Math.random() * 3.8;
    fpPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const fpGeo = new THREE.BufferGeometry();
  fpGeo.setAttribute('position', new THREE.BufferAttribute(fpPos, 3));
  const fountainParticles = new THREE.Points(
    fpGeo,
    new THREE.PointsMaterial({
      color: '#67e8f9',
      size: 0.13,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  fountain.add(fountainParticles);

  // === 7. THE MONUMENTAL BATTLE TOWER (Inspired directly by hero-city-of-gold.jpg!) ===
  const tower = new THREE.Group();
  tower.position.set(0, 0, -51);
  root.add(tower);

  const towerFacade = createSkyscraperFacadeTexture('#17141f', '#e0a94d', '#a67b24', 12, 28);
  const towerWallMat = new THREE.MeshStandardMaterial({
    map: towerFacade.map,
    emissiveMap: towerFacade.emissiveMap,
    emissive: new THREE.Color('#c98624'),
    emissiveIntensity: 0.48,
    metalness: 0.68,
    roughness: 0.34,
  });

  // Stepped Art-Deco Base Podium
  const podium = new THREE.Mesh(new THREE.BoxGeometry(30, 14, 21), darkMarbleMat);
  podium.position.y = 7;
  podium.castShadow = true;
  podium.receiveShadow = true;
  tower.add(podium);

  // Flanking gold colonnade pillars & glowing entrance arch
  for (let px = -12; px <= 12; px += 4) {
    if (Math.abs(px) < 3) continue;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.82, 13.5, 10), goldMat);
    col.position.set(px, 6.75, 10.7);
    tower.add(col);
  }
  const archGlow = new THREE.Mesh(new THREE.BoxGeometry(6.2, 8.6, 0.7), glowGoldMat);
  archGlow.position.set(0, 4.4, 10.45);
  tower.add(archGlow);
  const archFrame = new THREE.Mesh(new THREE.BoxGeometry(7.6, 9.6, 1.0), goldMat);
  archFrame.position.set(0, 4.8, 10.1);
  tower.add(archFrame);

  // Iconic BATTLE TOWER sign
  const towerSignTex = createSignTexture('BATTLE TOWER', 'THE SOVEREIGN SUMMIT · 10 FLOORS', '#120e18', '#ffd86b', '#f4cf6a', 1024, 256);
  const towerSign = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 4),
    new THREE.MeshBasicMaterial({ map: towerSignTex, color: '#d4cfc4' })
  );
  towerSign.position.set(0, 12.2, 10.75);
  tower.add(towerSign);

  // Rising 3-Tier Cylindrical/Octagonal Gilded Skyscraper Shaft
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 11.4, 34, 12), towerWallMat);
  tier1.position.y = 31;
  tier1.castShadow = true;
  tower.add(tier1);

  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 8.8, 30, 12), towerWallMat);
  tier2.position.y = 63;
  tower.add(tier2);

  const tier3 = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 6.2, 22, 12), towerWallMat);
  tier3.position.y = 89;
  tower.add(tier3);

  // Crown dome & pinnacle spire
  const crownDome = new THREE.Mesh(new THREE.SphereGeometry(4.7, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), goldMat);
  crownDome.position.y = 100;
  tower.add(crownDome);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.75, 22, 8), glowGoldMat);
  spire.position.y = 114;
  tower.add(spire);

  // SIGNATURE GLOWING GOLDEN HELICAL SPIRAL RIBBON wrapping up the Battle Tower!
  const spiralPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 90; i++) {
    const t = i / 90;
    const angle = t * Math.PI * 6.5;
    const y = 16 + t * 80;
    const rad = 11.7 - t * 6.2;
    spiralPts.push(new THREE.Vector3(Math.cos(angle) * rad, y, Math.sin(angle) * rad));
  }
  const spiralCurve = new THREE.CatmullRomCurve3(spiralPts);
  const spiralRibbon = new THREE.Mesh(new THREE.TubeGeometry(spiralCurve, 120, 0.58, 8, false), glowGoldMat);
  tower.add(spiralRibbon);

  // Horizontal glowing brass crowns & rotating halo
  [48, 78, 100].forEach((hy, idx) => {
    const r = 10.6 - idx * 2.5;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.36, 8, 36), idx === 2 ? glowGoldMat : goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = hy;
    tower.add(ring);
    if (idx === 1) rotatingObjects.push({ obj: ring, speed: 0.35, axis: 'z' });
  });

  // Subtle skyward light beam
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(3.4, 0.8, 120, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#e5a93c',
      transparent: true,
      opacity: 0.032,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  beam.position.y = 160;
  tower.add(beam);

  // === 8. LA BOUTIQUE — HAUTE COUTURE CLOTHING STORE (West Boulevard) ===
  const boutique = new THREE.Group();
  boutique.position.set(-40, 0, -10);
  boutique.rotation.y = Math.PI / 2; // Face East toward main boulevard
  root.add(boutique);

  const bBody = new THREE.Mesh(new THREE.BoxGeometry(22, 13.5, 16), marbleMat);
  bBody.position.y = 6.75;
  bBody.castShadow = true;
  bBody.receiveShadow = true;
  boutique.add(bBody);

  // Upper Parisian mansard roof w/ gold trim
  const mansard = new THREE.Mesh(
    new THREE.CylinderGeometry(9.5, 12.6, 3.6, 4),
    new THREE.MeshStandardMaterial({ color: '#1b2234', metalness: 0.45, roughness: 0.45 })
  );
  mansard.rotation.y = Math.PI / 4;
  mansard.scale.set(1.22, 1, 0.92);
  mansard.position.y = 15.2;
  boutique.add(mansard);

  const bCornice = new THREE.Mesh(new THREE.BoxGeometry(23, 0.8, 17), goldMat);
  bCornice.position.y = 13.5;
  boutique.add(bCornice);

  // Ornate brass pilasters
  [-10, -4.4, 4.4, 10].forEach((px) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.85, 13, 0.9), goldMat);
    pil.position.set(px, 6.5, 8.1);
    boutique.add(pil);
  });

  // Velvet midnight-navy awning trimmed in gold
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(20, 0.65, 3.2),
    new THREE.MeshStandardMaterial({ color: '#101d3b', roughness: 0.72 })
  );
  awning.position.set(0, 6.1, 9.4);
  awning.rotation.x = 0.22;
  boutique.add(awning);
  const awningTrim = new THREE.Mesh(new THREE.BoxGeometry(20.1, 0.16, 0.16), glowGoldMat);
  awningTrim.position.set(0, 5.65, 10.95);
  boutique.add(awningTrim);

  // LA BOUTIQUE Glowing Brass Marquee Sign
  const boutiqueSignTex = createSignTexture('LA BOUTIQUE', 'HAUTE COUTURE · PARIS · CITY OF GOLD', '#0f1629', '#ffe18c', '#f4cf6a', 1024, 256);
  const boutiqueSign = new THREE.Mesh(
    new THREE.PlaneGeometry(17, 3.8),
    new THREE.MeshBasicMaterial({ map: boutiqueSignTex, color: '#d4cfc4' })
  );
  boutiqueSign.position.set(0, 9.6, 8.28);
  boutique.add(boutiqueSign);

  // Warm lit doorway
  const bDoor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.2, 0.35), warmGlassMat);
  bDoor.position.set(0, 2.7, 8.05);
  boutique.add(bDoor);
  const bDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(5.1, 5.6, 0.45), goldMat);
  bDoorFrame.position.set(0, 2.8, 7.92);
  boutique.add(bDoorFrame);

  // Two illuminated showcase display windows with LIVE rotating 3D designer mannequins!
  [-7.2, 7.2].forEach((wx, idx) => {
    const recess = new THREE.Mesh(
      new THREE.BoxGeometry(4.3, 4.4, 2.2),
      new THREE.MeshStandardMaterial({
        color: '#2c2218',
        emissive: '#ffb84d',
        emissiveIntensity: 0.32,
      })
    );
    recess.position.set(wx, 2.9, 7.5);
    boutique.add(recess);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(4.8, 4.9, 0.3), goldMat);
    frame.position.set(wx, 2.9, 8.02);
    boutique.add(frame);

    const pedestalM = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.45, 16), goldMat);
    pedestalM.position.set(wx, 0.95, 8.75);
    boutique.add(pedestalM);

    // Beveled luxury glass vitrine showcase around mannequin
    const vitrineGlass = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.75, 1.85),
      new THREE.MeshStandardMaterial({
        color: '#fff6de',
        transparent: true,
        opacity: 0.16,
        metalness: 0.9,
        roughness: 0.05,
        depthWrite: false,
      })
    );
    vitrineGlass.position.set(wx, 2.38, 8.75);
    boutique.add(vitrineGlass);

    const vitrineTop = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.14, 1.98), goldMat);
    vitrineTop.position.set(wx, 3.8, 8.75);
    boutique.add(vitrineTop);

    const mChar = buildCharacterModel(
      idx === 0
        ? {
            jacket: 'jacket-fabian-tailcoat',
            trousers: 'trousers-velvet-navy',
            headwear: 'hat-tophat',
            accessory: 'acc-silk-scarf',
            skinTone: '#e8d9bd',
            hairColor: '#1d1613',
          }
        : {
            jacket: 'jacket-aurelia-gold',
            trousers: 'trousers-ivory-linen',
            headwear: 'hat-crown',
            accessory: 'acc-capelet',
            skinTone: '#e8d9bd',
            hairColor: '#c49645',
          }
    );
    mChar.group.position.set(wx, 1.18, 8.75);
    boutique.add(mChar.group);
    mannequins.push(mChar.group);
  });

  const boutiqueLight = new THREE.PointLight('#f5b85d', 8, 18);
  boutiqueLight.position.set(0, 5.2, 11.2);
  boutique.add(boutiqueLight);

  // === 9. EL DORADO GRAND CASINO (East Boulevard — 3 Glowing Domes!) ===
  const casino = new THREE.Group();
  casino.position.set(41, 0, -9);
  casino.rotation.y = -Math.PI / 2; // Face West toward main boulevard
  root.add(casino);

  const cBody = new THREE.Mesh(new THREE.BoxGeometry(26, 14.5, 18), darkMarbleMat);
  cBody.position.y = 7.25;
  cBody.castShadow = true;
  cBody.receiveShadow = true;
  casino.add(cBody);

  const cTrim = new THREE.Mesh(new THREE.BoxGeometry(27, 0.9, 19), goldMat);
  cTrim.position.y = 14.6;
  casino.add(cTrim);

  // Three iconic illuminated turquoise-and-gold domes (echoing hero-city-of-gold.jpg!)
  const domeMat = new THREE.MeshStandardMaterial({
    color: '#0d5e6b',
    emissive: '#0891b2',
    emissiveIntensity: 0.45,
    metalness: 0.72,
    roughness: 0.22,
  });
  [
    [0, 6.2, 14.8],
    [-8.5, 4.1, 14.8],
    [8.5, 4.1, 14.8],
  ].forEach(([dx, rad, dy]) => {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(rad, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      domeMat
    );
    dome.position.set(dx, dy, 0);
    casino.add(dome);
    // Gold glowing ribs
    for (let r = 0; r < 4; r++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(rad + 0.08, 0.14, 6, 24, Math.PI), glowGoldMat);
      rib.position.set(dx, dy, 0);
      rib.rotation.y = (r / 4) * Math.PI;
      casino.add(rib);
    }
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.5, 6), glowGoldMat);
    finial.position.set(dx, dy + rad + 1.1, 0);
    casino.add(finial);
  });

  // Floating Rotating Giant 24K Golden Crown Sculpture above Portico!
  const crownGroup = new THREE.Group();
  crownGroup.position.set(0, 17.6, 8.8);
  const crownBand = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.36, 10, 24), glowGoldMat);
  crownBand.rotation.x = Math.PI / 2;
  crownGroup.add(crownBand);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const prong = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.9, 4), goldMat);
    prong.position.set(Math.cos(a) * 2.4, 0.95, Math.sin(a) * 2.4);
    crownGroup.add(prong);
    const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), i % 2 === 0 ? glowMagentaMat : glowCyanMat);
    jewel.position.set(Math.cos(a) * 2.4, 2.0, Math.sin(a) * 2.4);
    crownGroup.add(jewel);
  }
  casino.add(crownGroup);
  rotatingObjects.push({ obj: crownGroup, speed: 0.65, axis: 'y' });

  // Marquee Sign
  const casinoSignTex = createSignTexture('EL DORADO', 'GRAND CASINO · SLOTS · BLACKJACK · ROULETTE', '#240814', '#ffd86b', '#ff3d8b', 1024, 256);
  const casinoSign = new THREE.Mesh(
    new THREE.PlaneGeometry(19.5, 4.4),
    new THREE.MeshBasicMaterial({ map: casinoSignTex, color: '#d4cfc4' })
  );
  casinoSign.position.set(0, 10.6, 9.35);
  casino.add(casinoSign);

  // Animated chase bulbs around marquee (3 shared phase materials instead of 13 unique ones!)
  const casinoBulbMats = [0, 1, 2].map(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#f2ca74',
        emissive: '#d67e18',
        emissiveIntensity: 0.25,
      })
  );
  const sharedBulbGeo = new THREE.SphereGeometry(0.18, 6, 6);
  let bulbIdx = 0;
  for (let i = -9; i <= 9; i += 1.5) {
    const bulb = new THREE.Mesh(sharedBulbGeo, casinoBulbMats[bulbIdx % 3]);
    bulb.position.set(i, 8.2, 9.5);
    casino.add(bulb);
    casinoBulbs.push(bulb);
    bulbIdx += 1;
  }

  // Vertical neon accent pillars
  [-12.2, 12.2].forEach((nx, i) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 13.5, 0.45), i === 0 ? glowCyanMat : glowMagentaMat);
    strip.position.set(nx, 7.0, 9.2);
    casino.add(strip);
  });

  // Crimson velvet red carpet + gold rope stanchions
  const carpet = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.14, 9.5),
    new THREE.MeshStandardMaterial({ color: '#991b2e', roughness: 0.8 })
  );
  carpet.position.set(0, 0.18, 12.5);
  casino.add(carpet);

  const velvetRopeMat = new THREE.MeshStandardMaterial({ color: '#dc2646', roughness: 0.65 });
  [-3.1, 3.1].forEach((sx) => {
    [9.8, 13.0, 16.2].forEach((sz, idx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.05, 8), goldMat);
      post.position.set(sx, 0.72, sz);
      casino.add(post);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), goldMat);
      knob.position.set(sx, 1.26, sz);
      casino.add(knob);
      if (idx < 2) {
        const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.2, 6), velvetRopeMat);
        rope.rotation.x = Math.PI / 2;
        rope.position.set(sx, 0.96, sz + 1.6);
        casino.add(rope);
      }
    });
  });

  const cDoor = new THREE.Mesh(new THREE.BoxGeometry(5.4, 6.2, 0.4), glowGoldMat);
  cDoor.position.set(0, 3.2, 9.05);
  casino.add(cDoor);

  const casinoLight = new THREE.PointLight('#e83b7f', 9, 22);
  casinoLight.position.set(0, 6.5, 12.5);
  casino.add(casinoLight);

  // === 10. AURUM VICE MART (North-West Boulevard) ===
  const mart = new THREE.Group();
  mart.position.set(-37, 0, -35);
  mart.rotation.y = Math.PI / 2;
  root.add(mart);

  const martBody = new THREE.Mesh(new THREE.BoxGeometry(16, 10.5, 18), darkMarbleMat);
  martBody.position.y = 5.25;
  martBody.castShadow = true;
  mart.add(martBody);

  const martGlow = new THREE.Mesh(
    new THREE.BoxGeometry(16.4, 0.5, 18.4),
    new THREE.MeshStandardMaterial({ color: '#52d6a0', emissive: '#0c9165', emissiveIntensity: 1.25 })
  );
  martGlow.position.y = 10.6;
  mart.add(martGlow);

  const martSignTex = createSignTexture('AURUM MART', 'VICE CARE · XP SHARDS · RARE ADOPTION', '#07211a', '#6ee7b7', '#f4cf6a', 1024, 256);
  const martSign = new THREE.Mesh(
    new THREE.PlaneGeometry(13.5, 3.2),
    new THREE.MeshBasicMaterial({ map: martSignTex, color: '#d4cfc4' })
  );
  martSign.position.set(0, 7.6, 9.2);
  mart.add(martSign);

  const martDoor = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 4.8, 0.3),
    new THREE.MeshStandardMaterial({ color: '#a7f3d0', emissive: '#10b981', emissiveIntensity: 1.4 })
  );
  martDoor.position.set(0, 2.5, 9.05);
  mart.add(martDoor);

  const martHolo = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 0), new THREE.MeshStandardMaterial({
    color: '#6ee7b7',
    emissive: '#10b981',
    emissiveIntensity: 1.8,
    wireframe: true,
  }));
  martHolo.position.set(0, 14.2, 0);
  mart.add(martHolo);
  rotatingObjects.push({ obj: martHolo, speed: 0.85, axis: 'y' });

  // === 11. CAFFÈ AURELIA & LUXURY HIGH-RISES (Flanking Blocks) ===
  const facadeWarm = createSkyscraperFacadeTexture('#1f1c2b', '#ffd58a', '#c99733', 8, 20);
  const facadeCool = createSkyscraperFacadeTexture('#141c2c', '#9beeff', '#e5b242', 8, 22);
  const highriseMatWarm = new THREE.MeshStandardMaterial({
    map: facadeWarm.map,
    emissiveMap: facadeWarm.emissiveMap,
    emissive: new THREE.Color('#ffbe5c'),
    emissiveIntensity: 0.72,
    metalness: 0.55,
    roughness: 0.35,
  });
  const highriseMatCool = new THREE.MeshStandardMaterial({
    map: facadeCool.map,
    emissiveMap: facadeCool.emissiveMap,
    emissive: new THREE.Color('#5ce1ff'),
    emissiveIntensity: 0.55,
    metalness: 0.65,
    roughness: 0.3,
  });

  const flankingBuildings: { x: number; z: number; w: number; h: number; d: number; cool?: boolean; label?: string }[] = [
    { x: 38.5, z: -35, w: 19, h: 28, d: 18, label: 'CAFFÈ AURELIA' },
    { x: -41, z: 23, w: 19, h: 36, d: 20, cool: true },
    { x: 42, z: 25, w: 20, h: 32, d: 20 },
  ];
  flankingBuildings.forEach((b) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(b.w, b.h, b.d),
      b.cool ? highriseMatCool : highriseMatWarm
    );
    mesh.position.set(b.x, b.h / 2, b.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);

    const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.8, 0.7, b.d + 0.8), goldMat);
    roofTrim.position.set(b.x, b.h + 0.35, b.z);
    root.add(roofTrim);

    if (b.label) {
      const st = createSignTexture(b.label, 'LOUNGE & PENTHOUSE RESIDENCES', '#1b141f', '#ffd86b', '#e5b242');
      const sp = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.2), new THREE.MeshBasicMaterial({ map: st, color: '#d4cfc4' }));
      sp.position.set(b.x - b.w / 2 - 0.15, 7.5, b.z);
      sp.rotation.y = -Math.PI / 2;
      root.add(sp);
    }
  });

  // === 12. HOLOGRAPHIC BILLBOARDS SHOWCASING OFFICIAL CHARACTER KEY ART ===
  const loader = new THREE.TextureLoader();
  const billboardDefs: { x: number; y: number; z: number; ry: number; img: string; border: THREE.Material }[] = [
    { x: -30.5, y: 17, z: 23, ry: Math.PI / 2, img: '/assets/portrait-radiance.jpg', border: glowGoldMat },
    { x: 31.2, y: 17, z: 25, ry: -Math.PI / 2, img: '/assets/portrait-carr.jpg', border: glowCyanMat },
    { x: 28.4, y: 16.5, z: -35, ry: -Math.PI / 2, img: '/assets/portrait-fabian.jpg', border: glowCyanMat },
    { x: -27.4, y: 15, z: -35, ry: Math.PI / 2, img: '/assets/portrait-lord-context.jpg', border: glowGoldMat },
    { x: -41, y: 26, z: 12.2, ry: Math.PI, img: '/assets/portrait-anika.jpg', border: glowMagentaMat },
    { x: 42, y: 23.5, z: 14.4, ry: Math.PI, img: '/assets/portrait-the-owner.jpg', border: glowGoldMat },
  ];
  billboardDefs.forEach((bb) => {
    const tex = loader.load(bb.img);
    tex.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.Group();
    g.position.set(bb.x, bb.y, bb.z);
    g.rotation.y = bb.ry;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(8.8, 8.8, 0.35), bb.border);
    g.add(frame);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(8.1, 8.1),
      new THREE.MeshBasicMaterial({ map: tex, color: '#d4cfc4' })
    );
    screen.position.z = 0.2;
    g.add(screen);
    root.add(g);
  });

  // === 13. DISTANT PANORAMIC SKYLINE RING (Vastly expands world depth!) ===
  const skylineRingCoords: [number, number, number, number, number][] = [
    [-95, -80, 18, 62, 18],
    [-68, -96, 22, 50, 20],
    [-38, -108, 18, 72, 18],
    [40, -106, 20, 66, 20],
    [72, -92, 22, 54, 18],
    [98, -72, 18, 76, 20],
    [108, -28, 20, 48, 22],
    [110, 14, 22, 60, 20],
    [-108, -32, 20, 56, 22],
    [-112, 12, 18, 44, 18],
    [-135, -55, 24, 82, 24],
    [135, -45, 24, 78, 24],
    [0, -135, 26, 68, 20],
  ];
  skylineRingCoords.forEach(([sx, sz, sw, sh, sd], i) => {
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(sw, sh, sd),
      i % 2 === 0 ? highriseMatWarm : highriseMatCool
    );
    b.position.set(sx, sh / 2 - 2, sz);
    root.add(b);
  });

  // === 14. ANIKA'S SUNSET BOARDWALK DECK & PULSING EQUALIZER PILLARS ===
  const djGroup = new THREE.Group();
  djGroup.position.set(-9.5, 0.14, 10.6);
  djGroup.rotation.y = 0.7;
  const booth = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.15, 1.1), darkMarbleMat);
  booth.position.y = 0.58;
  djGroup.add(booth);
  const deckTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.9), glowCyanMat);
  deckTop.position.y = 1.18;
  djGroup.add(deckTop);

  for (let i = 0; i < 6; i++) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 1.0, 0.24),
      i % 2 === 0 ? glowCyanMat : glowMagentaMat
    );
    bar.position.set(-1.1 + i * 0.44, 0.8, -0.85);
    djGroup.add(bar);
    eqBars.push(bar);
  }
  root.add(djGroup);

  // === 15. SWAYING TROPICAL PALM TREES & ART-DECO GOLD STREETLAMPS ===
  const palmSpots: [number, number, number][] = [
    [-20, 46, 11.5],
    [-8, 47, 10.5],
    [8, 47, 11.8],
    [20, 46, 10.2],
    [-36, 46, 12.0],
    [36, 46, 11.0],
    [-54, 46, 11.2],
    [54, 46, 10.8],
    [-21, 14, 10.5],
    [21, 14, 10.8],
    [-21, 4, 9.8],
    [21, 4, 10.4],
    [-21, -21, 11.0],
    [21, -21, 10.6],
    [-16, -34, 11.5],
    [16, -34, 11.5],
  ];
  palmSpots.forEach(([px, pz, ph], idx) => {
    const palm = buildPalmTree(ph);
    palm.position.set(px, 0.08, pz);
    palm.rotation.y = (idx * 1.7) % (Math.PI * 2);
    root.add(palm);
    palms.push({ group: palm, phase: idx * 0.9 });
  });

  // Art-Deco golden globe streetlamps
  const lampSpots: [number, number][] = [
    [-19, 28],
    [19, 28],
    [-19, -2],
    [19, -2],
    [-19, -16],
    [19, -16],
    [-14, -29],
    [14, -29],
    [-14, 44],
    [14, 44],
  ];
  {
    const poleInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.08, 0.14, 5.4, 7),
      darkGoldMat,
      lampSpots.length
    );
    const globeInst = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.32, 8, 8),
      glowGoldMat,
      lampSpots.length
    );
    const lm = new THREE.Matrix4();
    lampSpots.forEach(([lx, lz], i) => {
      lm.makeTranslation(lx, 2.7, lz);
      poleInst.setMatrixAt(i, lm);
      lm.makeTranslation(lx, 5.55, lz);
      globeInst.setMatrixAt(i, lm);
    });
    poleInst.instanceMatrix.needsUpdate = true;
    globeInst.instanceMatrix.needsUpdate = true;
    root.add(poleInst, globeInst);
  }

  // === 16. DRIVABLE LUXURY SUPERCARS ===
  const supercars: SupercarHandle[] = SUPERCAR_SPAWNS.map((sp) => {
    const car = buildSupercarModel(sp.color, sp.accent, sp.name);
    car.group.position.set(sp.x, 0, sp.z);
    car.group.rotation.y = sp.yaw;
    car.yaw = sp.yaw;
    root.add(car.group);
    return car;
  });

  // === 17. ICONIC USER-GIVEN NPCs (Carr, Gentleman Fabian, Radiance, Lord Context (L), Senior (L), Anika, THE OWNER) ===
  const npcAnimHandles: { torso: THREE.Object3D; halo?: THREE.Object3D; phase: number }[] = [];
  NPC_LIST.forEach((npc, idx) => {
    const handle = buildCharacterModel(npc.outfit);
    handle.group.position.set(npc.position[0], npc.position[1] + 0.12, npc.position[2]);
    handle.group.rotation.y = npc.rotationY;
    npcAnimHandles.push({ torso: handle.torsoGroup, halo: handle.halo, phase: idx * 1.1 });

    // Epic golden volumetric pillar spotlight & floating ember shards around THE OWNER
    if (npc.id === 'the_owner') {
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 1.45, 22, 20, 1, true),
        new THREE.MeshBasicMaterial({
          color: '#ffd86b',
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      beam.position.y = 11;
      handle.group.add(beam);

      const outerRune = new THREE.Mesh(
        new THREE.RingGeometry(1.15, 1.32, 36),
        new THREE.MeshBasicMaterial({
          color: '#ffe588',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.72,
        })
      );
      outerRune.rotation.x = -Math.PI / 2;
      outerRune.position.y = 0.06;
      handle.group.add(outerRune);
      pulseRings.push(outerRune);
    }

    // Floating alert ring for Anika
    if (npc.id === 'anika') {
      const alertRing = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.08, 28),
        new THREE.MeshBasicMaterial({
          color: '#ec4899',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.55,
        })
      );
      alertRing.rotation.x = -Math.PI / 2;
      alertRing.position.y = 0.05;
      handle.group.add(alertRing);
      pulseRings.push(alertRing);
    }

    // Subtle floating nameplate above NPC
    const badge = makeNameSprite(npc.name, npc.role.split('·')[0].trim(), npc.accentColor);
    badge.position.set(0, 2.65, 0);
    handle.group.add(badge);

    // Subtle glowing brass ring pad under NPC
    const pad = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 0.84, 24),
      new THREE.MeshBasicMaterial({
        color: npc.accentColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.55,
      })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = 0.04;
    handle.group.add(pad);
    pulseRings.push(pad);

    root.add(handle.group);
    npcGroups.set(npc.id, handle.group);
  });

  // === 18. DOORWAY WALK-IN INTERACTION PADS + CARR'S RACE START GANTRY ===
  const doorPads: [number, number, string, string, string][] = [
    [-28.5, -10, '#f4cf6a', 'LA BOUTIQUE', 'WALK INSIDE [E]'],
    [28.5, -9, '#ff4d94', 'EL DORADO CASINO', 'WALK INSIDE [E]'],
    [-26.2, -35, '#52e594', 'AURUM VICE MART', 'WALK INSIDE [E]'],
    [0, -38.2, '#ffd86b', 'BATTLE TOWER', 'ENTER ATRIUM [E]'],
    [CARR_RACE_START.padX, CARR_RACE_START.padZ, '#38e8ff', "CARR'S GRAND PRIX", 'START STREET RACE [E]'],
  ];
  doorPads.forEach(([x, z, col, title, sub]) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.4, 1.8, 32),
      new THREE.MeshBasicMaterial({
        color: col,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.22, z);
    root.add(ring);
    pulseRings.push(ring);

    const sprite = makeNameSprite(title, sub, col);
    sprite.scale.set(4.1, 1.0, 1);
    sprite.position.set(x, 3.6, z);
    root.add(sprite);
  });

  // Glowing decorative checkered gantry over Carr's Street Race starting line
  const raceGantry = new THREE.Group();
  raceGantry.position.set(CARR_RACE_START.x - 1.5, 0, CARR_RACE_START.z);
  raceGantry.rotation.y = Math.PI / 2;
  [-4.4, 4.4].forEach((gx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 5.2, 8), goldMat);
    post.position.set(gx, 2.6, 0);
    raceGantry.add(post);
  });
  const bannerTex = createSignTexture("CARR'S CIRCUIT", '12 CHECKPOINTS · V12 TIME TRIAL', '#0c1624', '#38e8ff', '#ffd86b', 1024, 180);
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(8.8, 1.45),
    new THREE.MeshBasicMaterial({ map: bannerTex, color: '#d4cfc4', side: THREE.DoubleSide })
  );
  banner.position.set(0, 5.1, 0);
  raceGantry.add(banner);
  root.add(raceGantry);

  // === 18B. VOLUMETRIC GOLDEN-HOUR SUN GOD-RAY SHAFTS (subtle filmic haze) ===
  const godRaysGroup = new THREE.Group();
  const rayMat = new THREE.MeshBasicMaterial({
    color: '#e8a84d',
    transparent: true,
    opacity: 0.015,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  [
    [-22, 34, -44, 10, 96, 0.34, 0.24],
    [16, 36, -48, 12, 102, 0.32, 0.2],
    [-4, 42, -16, 14, 108, 0.35, 0.22],
    [26, 32, -8, 9, 86, 0.36, 0.22],
  ].forEach(([rx, ry, rz, rw, rh, rotZ, rotX]) => {
    const shaft = new THREE.Mesh(new THREE.PlaneGeometry(rw, rh), rayMat);
    shaft.position.set(rx, ry, rz);
    shaft.rotation.z = rotZ;
    shaft.rotation.x = rotX;
    shaft.rotation.y = 0.25;
    godRaysGroup.add(shaft);
  });
  root.add(godRaysGroup);

  // === 18C. DYNAMIC WEATHER: 3D RAIN STREAKS & WET-ASPHALT PUDDLE RIPPLES ===
  const rainCount = 720;
  const rainPos = new Float32Array(rainCount * 6); // line segments!
  for (let i = 0; i < rainCount; i++) {
    const rx = (Math.random() - 0.5) * 70;
    const ry = Math.random() * 28;
    const rz = (Math.random() - 0.5) * 70;
    rainPos[i * 6] = rx;
    rainPos[i * 6 + 1] = ry;
    rainPos[i * 6 + 2] = rz;
    rainPos[i * 6 + 3] = rx - 0.14;
    rainPos[i * 6 + 4] = ry - 1.15;
    rainPos[i * 6 + 5] = rz;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: '#cfe8ff',
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.visible = false;
  root.add(rainLines);

  const ripples: { mesh: THREE.Mesh; age: number; maxAge: number }[] = [];
  for (let i = 0; i < 18; i++) {
    const rm = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.26, 16),
      new THREE.MeshBasicMaterial({
        color: '#b8e2ff',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
      })
    );
    rm.rotation.x = -Math.PI / 2;
    rm.position.set((Math.random() - 0.5) * 34, 0.03, (Math.random() - 0.5) * 54);
    rm.visible = false;
    root.add(rm);
    ripples.push({ mesh: rm, age: Math.random(), maxAge: 0.8 + Math.random() * 0.5 });
  }
  let currentWeather: WeatherMode = 'clear';
  let lightningTimer = 0;

  // === 19. AMBIENT CRUISING LIGHT-TRAFFIC CARS ALONG DISTANT OVERPASS RING ===
  const trafficCars: CityHandles['trafficCars'] = [];
  for (let i = 0; i < 8; i++) {
    const cg = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.55, 3.6),
      new THREE.MeshStandardMaterial({ color: '#1b1a24', metalness: 0.85, roughness: 0.2 })
    );
    hull.position.y = 0.45;
    cg.add(hull);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 0.1), glowGoldMat);
    hl.position.set(0, 0.45, 1.82);
    cg.add(hl);
    const tl = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.14, 0.1),
      new THREE.MeshStandardMaterial({ color: '#ff2b4a', emissive: '#ff1738', emissiveIntensity: 2.5 })
    );
    tl.position.set(0, 0.48, -1.82);
    cg.add(tl);
    root.add(cg);
    trafficCars.push({
      group: cg,
      angle: (i / 8) * Math.PI * 2,
      speed: (i % 2 === 0 ? 1 : -1) * (0.12 + (i % 3) * 0.03),
      radiusX: 60 + (i % 2) * 3.2,
      radiusZ: 56 + (i % 2) * 3.2,
      y: 0.05,
    });
  }

  // === 20. DRIFTING GOLDEN SUNSET DUST MOTES ===
  const dustCount = 260;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 120;
    dustPos[i * 3 + 1] = 0.8 + Math.random() * 28;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 115;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const goldDust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      color: '#e5b85c',
      size: 0.14,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  root.add(goldDust);

  // === TIME OF DAY PRESETS (Calibrated deep ACES contrast — zero overexposure!) ===
  const updateTimeOfDay = (tod: TimeOfDay, sc: THREE.Scene, r: THREE.WebGLRenderer) => {
    if (tod === 'golden') {
      skyUniforms.uTopColor.value.set('#130d2b');
      skyUniforms.uMidColor.value.set('#6b2d52');
      skyUniforms.uHorizonColor.value.set('#bf643b');
      skyUniforms.uSunColor.value.set('#ffcf86');
      skyUniforms.uCloudTint.value.set('#9e4e4a');
      skyUniforms.uSunDir.value.set(-0.36, 0.22, -0.9).normalize();
      oceanUniforms.uDeepColor.value.set('#0a182b');
      oceanUniforms.uShallowColor.value.set('#163b54');
      oceanUniforms.uSunColor.value.set('#e8a956');
      oceanUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value);
      sunLight.color.set('#ffb566');
      sunLight.intensity = 1.55;
      sunLight.position.set(-55, 42, -95);
      hemiLight.color.set('#ffd2a1');
      hemiLight.groundColor.set('#1a122b');
      hemiLight.intensity = 0.48;
      rimLight.color.set('#7c6ee6');
      rimLight.intensity = 0.34;
      sc.fog = new THREE.FogExp2('#2c1b36', 0.0032);
      r.toneMappingExposure = 0.86;
    } else if (tod === 'sunset') {
      skyUniforms.uTopColor.value.set('#0d0821');
      skyUniforms.uMidColor.value.set('#591645');
      skyUniforms.uHorizonColor.value.set('#b83848');
      skyUniforms.uSunColor.value.set('#ffb463');
      skyUniforms.uCloudTint.value.set('#8f3458');
      skyUniforms.uSunDir.value.set(-0.45, 0.11, -0.88).normalize();
      oceanUniforms.uDeepColor.value.set('#090a1c');
      oceanUniforms.uShallowColor.value.set('#26143d');
      oceanUniforms.uSunColor.value.set('#e06460');
      oceanUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value);
      sunLight.color.set('#ff7b6b');
      sunLight.intensity = 1.35;
      sunLight.position.set(-68, 22, -90);
      hemiLight.color.set('#e884ad');
      hemiLight.groundColor.set('#120a21');
      hemiLight.intensity = 0.42;
      rimLight.color.set('#1cb8d4');
      rimLight.intensity = 0.42;
      sc.fog = new THREE.FogExp2('#210f2b', 0.0036);
      r.toneMappingExposure = 0.88;
    } else if (tod === 'midnight') {
      skyUniforms.uTopColor.value.set('#04050d');
      skyUniforms.uMidColor.value.set('#0c1129');
      skyUniforms.uHorizonColor.value.set('#1e1438');
      skyUniforms.uSunColor.value.set('#7fb3e8');
      skyUniforms.uCloudTint.value.set('#221840');
      skyUniforms.uSunDir.value.set(0.32, 0.36, -0.86).normalize();
      oceanUniforms.uDeepColor.value.set('#03060f');
      oceanUniforms.uShallowColor.value.set('#0b1a33');
      oceanUniforms.uSunColor.value.set('#5da6d6');
      oceanUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value);
      sunLight.color.set('#7ea8f8');
      sunLight.intensity = 0.85;
      sunLight.position.set(45, 58, -80);
      hemiLight.color.set('#4f5bd5');
      hemiLight.groundColor.set('#07060f');
      hemiLight.intensity = 0.36;
      rimLight.color.set('#d93684');
      rimLight.intensity = 0.46;
      sc.fog = new THREE.FogExp2('#080714', 0.004);
      r.toneMappingExposure = 0.94;
    } else {
      // Sunlit Noon — crisp coastal luxury without glare
      skyUniforms.uTopColor.value.set('#144787');
      skyUniforms.uMidColor.value.set('#3578b8');
      skyUniforms.uHorizonColor.value.set('#7faecf');
      skyUniforms.uSunColor.value.set('#f5e8c4');
      skyUniforms.uCloudTint.value.set('#b8cbe0');
      skyUniforms.uSunDir.value.set(-0.2, 0.72, -0.62).normalize();
      oceanUniforms.uDeepColor.value.set('#083350');
      oceanUniforms.uShallowColor.value.set('#0b6480');
      oceanUniforms.uSunColor.value.set('#e8d9b0');
      oceanUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value);
      sunLight.color.set('#fff1d6');
      sunLight.intensity = 1.65;
      sunLight.position.set(-30, 95, -55);
      hemiLight.color.set('#a8d0f0');
      hemiLight.groundColor.set('#383024');
      hemiLight.intensity = 0.52;
      rimLight.color.set('#d9be78');
      rimLight.intensity = 0.24;
      sc.fog = new THREE.FogExp2('#5a86ab', 0.002);
      r.toneMappingExposure = 0.78;
    }
  };

  updateTimeOfDay('golden', scene, renderer);

  const setReflectionsEnabled = (enabled: boolean) => {
    roadReflector.visible = enabled;
    wetAsphaltMat.opacity = enabled ? (currentWeather === 'clear' ? 0.86 : 0.75) : 1.0;
    wetAsphaltMat.transparent = enabled;
    wetAsphaltMat.needsUpdate = true;
  };

  const setGodRaysEnabled = (enabled: boolean) => {
    godRaysGroup.visible = enabled;
  };

  const setWeather = (weather: WeatherMode) => {
    currentWeather = weather;
    const wet = weather !== 'clear';
    rainLines.visible = wet;
    rainMat.opacity = weather === 'storm' ? 0.42 : 0.22;
    wetAsphaltMat.roughness = weather === 'storm' ? 0.18 : weather === 'drizzle' ? 0.28 : 0.44;
    if (roadReflector.visible) {
      wetAsphaltMat.opacity = weather === 'storm' ? 0.7 : weather === 'drizzle' ? 0.78 : 0.86;
    }
    ripples.forEach((rp) => {
      rp.mesh.visible = wet;
    });
  };

  let baseSunIntensity = sunLight.intensity;
  let particleUploadParity = 0;
  let particleDtAccum = 0;
  const origUpdateTod = updateTimeOfDay;
  const wrappedUpdateTod = (tod: TimeOfDay, sc: THREE.Scene, r: THREE.WebGLRenderer) => {
    origUpdateTod(tod, sc, r);
    baseSunIntensity = sunLight.intensity;
    rayMat.opacity = tod === 'midnight' ? 0.008 : tod === 'noon' ? 0.011 : 0.016;
    rayMat.color.set(tod === 'midnight' ? '#6c96db' : tod === 'sunset' ? '#d97387' : '#e8a84d');
  };

  const update = (t: number, dt: number, focusPos?: THREE.Vector3) => {
    skyUniforms.uTime.value = t;
    oceanUniforms.uTime.value = t;

    // Animate dynamic 3D rain & puddle ripples
    if (currentWeather !== 'clear') {
      const fx = focusPos ? focusPos.x : 0;
      const fz = focusPos ? focusPos.z : 0;
      const fallSpd = currentWeather === 'storm' ? 38 : 24;
      const lenY = currentWeather === 'storm' ? 1.55 : 0.95;
      const rArr = rainLines.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < rainCount; i++) {
        let ny = rArr[i * 6 + 1] - fallSpd * dt;
        let nx = rArr[i * 6] - (currentWeather === 'storm' ? 3.2 : 0.8) * dt;
        let nz = rArr[i * 6 + 2];
        if (ny < 0.2) {
          ny = 26 + Math.random() * 6;
          nx = fx + (Math.random() - 0.5) * 64;
          nz = fz + (Math.random() - 0.5) * 64;
        }
        rArr[i * 6] = nx;
        rArr[i * 6 + 1] = ny;
        rArr[i * 6 + 2] = nz;
        rArr[i * 6 + 3] = nx - (currentWeather === 'storm' ? 0.25 : 0.08);
        rArr[i * 6 + 4] = ny - lenY;
        rArr[i * 6 + 5] = nz;
      }
      rainLines.geometry.attributes.position.needsUpdate = true;

      ripples.forEach((rp) => {
        rp.age += dt * (currentWeather === 'storm' ? 1.5 : 0.95);
        if (rp.age >= rp.maxAge) {
          rp.age = 0;
          rp.mesh.position.set(fx + (Math.random() - 0.5) * 28, 0.03, fz + (Math.random() - 0.5) * 28);
        }
        const k = rp.age / rp.maxAge;
        rp.mesh.scale.setScalar(0.6 + k * 2.6);
        (rp.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.42;
      });

      // Occasional distant storm sheet-lightning shimmer (calibrated, never flashbangs)
      if (currentWeather === 'storm') {
        lightningTimer -= dt;
        if (lightningTimer <= 0) {
          lightningTimer = 5.5 + Math.random() * 7.5;
          sunLight.intensity = baseSunIntensity + 1.05;
        } else {
          sunLight.intensity += (baseSunIntensity - sunLight.intensity) * Math.min(1, dt * 8);
        }
      }
    } else if (Math.abs(sunLight.intensity - baseSunIntensity) > 0.02) {
      sunLight.intensity += (baseSunIntensity - sunLight.intensity) * Math.min(1, dt * 6);
    }

    // Gentle shoreline surf breathing pulse
    const foamPulse = 1 + Math.sin(t * 1.35) * 0.018;
    shorelineFoam.scale.set(1.06 * foamPulse, 1.01 * foamPulse, 1);
    foamMat.opacity = 0.11 + Math.sin(t * 1.35 + 0.6) * 0.05;

    rotatingObjects.forEach((item) => {
      const axis = item.axis ?? 'y';
      item.obj.rotation[axis] += item.speed * dt;
    });

    palms.forEach((p) => {
      p.group.rotation.z = Math.sin(t * 1.1 + p.phase) * 0.025;
      p.group.rotation.x = Math.cos(t * 0.85 + p.phase) * 0.018;
    });

    mannequins.forEach((m, i) => {
      m.rotation.y = t * (i === 0 ? 0.55 : -0.55);
    });

    eqBars.forEach((bar, i) => {
      const s = 0.45 + Math.abs(Math.sin(t * 5.2 + i * 1.15)) * 1.65;
      bar.scale.y = s;
      bar.position.y = 0.25 + s * 0.5;
    });

    // Animate fountain spray & golden dust at 30 Hz (halves GPU bufferSubData stalls, identical speed!)
    particleUploadParity = (particleUploadParity + 1) & 1;
    particleDtAccum += dt;
    if (particleUploadParity === 0) {
      const pdt = particleDtAccum;
      particleDtAccum = 0;
      const fArr = fountainParticles.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < fpCount; i++) {
        fArr[i * 3 + 1] += pdt * 1.45;
        if (fArr[i * 3 + 1] > 4.6) {
          const a = Math.random() * Math.PI * 2;
          const r = 0.35 + Math.random() * 2.4;
          fArr[i * 3] = Math.cos(a) * r;
          fArr[i * 3 + 1] = 0.9;
          fArr[i * 3 + 2] = Math.sin(a) * r;
        }
      }
      fountainParticles.geometry.attributes.position.needsUpdate = true;

      const dArr = goldDust.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < dustCount; i++) {
        dArr[i * 3 + 1] += Math.sin(t + i) * pdt * 0.16;
        dArr[i * 3] += pdt * 0.22;
        if (dArr[i * 3] > 60) dArr[i * 3] = -60;
      }
      goldDust.geometry.attributes.position.needsUpdate = true;
    }

    // Subtle idle breathing & halo animation for living NPCs
    npcAnimHandles.forEach((nh) => {
      nh.torso.position.y = 0.88 + Math.sin(t * 2.1 + nh.phase) * 0.018;
      if (nh.halo) nh.halo.rotation.z = t * 0.9 + nh.phase;
    });

    // Pulse doorway & NPC rings
    pulseRings.forEach((ring, i) => {
      const sc = 1 + Math.sin(t * 2.6 + i) * 0.06;
      ring.scale.set(sc, sc, 1);
    });

    // Chase marquee bulbs (only updates 3 shared phase materials!)
    const activePhase = Math.floor(t * 7) % 3;
    for (let p = 0; p < 3; p++) {
      casinoBulbMats[p].emissiveIntensity = p === activePhase ? 1.35 : 0.25;
    }

    // Cruising outer traffic loop
    trafficCars.forEach((tc) => {
      tc.angle += tc.speed * dt;
      const nx = Math.cos(tc.angle) * tc.radiusX;
      const nz = Math.sin(tc.angle) * tc.radiusZ - 4;
      const dx = nx - tc.group.position.x;
      const dz = nz - tc.group.position.z;
      tc.group.position.set(nx, tc.y, nz);
      if (Math.hypot(dx, dz) > 0.001) {
        tc.group.rotation.y = Math.atan2(dx, dz);
      }
    });
  };

  return {
    root,
    skyUniforms,
    oceanUniforms,
    sunLight,
    hemiLight,
    rimLight,
    rotatingObjects,
    palms,
    mannequins,
    eqBars,
    fountainParticles,
    goldDust,
    trafficCars,
    pulseRings,
    supercars,
    npcGroups,
    casinoBulbs,
    setReflectionsEnabled,
    setGodRaysEnabled,
    setWeather,
    updateTimeOfDay: wrappedUpdateTod,
    update,
  };
}
