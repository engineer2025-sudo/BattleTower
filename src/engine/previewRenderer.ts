import * as THREE from 'three';
import { buildGoldenHourEnvTexture } from './hdrHelpers';
import { buildViceModel } from './viceModels';
import { VICE_SPECIES } from '../data/vices';
import type { ViceId } from '../types/game';

const portraitCache = new Map<ViceId, string>();

/**
 * Generates a crisp PBR studio portrait dataURL for any canonical Fakémon (e.g. Draghastor & Discaled).
 */
export function getOrRenderVicePortrait(speciesId: ViceId): string | null {
  const staticPath = VICE_SPECIES[speciesId].portrait;
  if (staticPath) return staticPath;
  if (portraitCache.has(speciesId)) return portraitCache.get(speciesId)!;

  try {
    const size = 384;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    renderer.setSize(size, size);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const scene = new THREE.Scene();
    scene.environment = buildGoldenHourEnvTexture(pmrem);
    scene.environmentIntensity = 0.65;

    const bgHex = speciesId === 'draghastor' || speciesId === 'calyrexhollow' ? '#12081f' : '#18120a';
    scene.background = new THREE.Color(bgHex);

    const sp = VICE_SPECIES[speciesId];
    const hemi = new THREE.HemisphereLight('#f5dfc0', '#140c24', 0.52);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#ffd794', 1.65);
    key.position.set(3, 5, 4);
    scene.add(key);

    const rim = new THREE.PointLight(sp.emissiveColor, 9, 14, 1.5);
    rim.position.set(-2.6, 2.2, -2.2);
    scene.add(rim);

    // Subtle reflective pedestal disc
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.6, 0.14, 32),
      new THREE.MeshStandardMaterial({ color: '#14111c', metalness: 0.85, roughness: 0.16 })
    );
    disc.position.y = -0.07;
    scene.add(disc);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.48, 0.03, 8, 48),
      new THREE.MeshStandardMaterial({
        color: sp.accentColor,
        emissive: sp.emissiveColor,
        emissiveIntensity: 1.8,
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.02;
    scene.add(ring);

    const handle = buildViceModel(speciesId, 1.0);
    handle.group.rotation.y = 0.45;
    scene.add(handle.group);

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
    camera.position.set(0.3, 1.55, 3.85);
    camera.lookAt(0, 0.96, 0);

    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/png');
    portraitCache.set(speciesId, url);

    pmrem.dispose();
    renderer.dispose();
    return url;
  } catch {
    return null;
  }
}
