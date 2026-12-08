import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { buildGoldenHourEnvTexture } from '../engine/hdrHelpers';
import { animateVice, buildViceModel, type AnimatedViceHandle } from '../engine/viceModels';
import { VICE_SPECIES } from '../data/vices';
import type { EvolutionStage, ViceId } from '../types/game';

interface Props {
  speciesId: ViceId;
  evolutionStage?: EvolutionStage;
  scale?: number;
  className?: string;
}

export function ViceTurntable({ speciesId, evolutionStage = 1, scale = 0.96, className = '' }: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<AnimatedViceHandle | null>(null);
  const groupSlotRef = useRef<THREE.Group | null>(null);
  const rimLightRef = useRef<THREE.PointLight | null>(null);
  const ringMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const w = Math.max(120, el.clientWidth);
    const h = Math.max(120, el.clientHeight);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    el.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const scene = new THREE.Scene();
    scene.environment = buildGoldenHourEnvTexture(pmrem);
    scene.environmentIntensity = 0.62;

    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 40);
    camera.position.set(0, 1.55, 4.15);
    camera.lookAt(0, 0.95, 0);

    scene.add(new THREE.HemisphereLight('#f5dfc0', '#160e29', 0.52));
    const key = new THREE.DirectionalLight('#ffd794', 1.65);
    key.position.set(3.5, 6, 4.5);
    scene.add(key);

    const rim = new THREE.PointLight('#e8991e', 10, 14, 1.5);
    rim.position.set(-2.5, 2.5, -2.5);
    scene.add(rim);
    rimLightRef.current = rim;

    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.56, 0.16, 40),
      new THREE.MeshStandardMaterial({ color: '#14111d', metalness: 0.82, roughness: 0.18 })
    );
    pedestal.position.y = -0.08;
    scene.add(pedestal);

    const ringMat = new THREE.MeshStandardMaterial({
      color: '#ffd86b',
      emissive: '#ffaa22',
      emissiveIntensity: 1.5,
      metalness: 0.9,
      roughness: 0.15,
    });
    ringMatRef.current = ringMat;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.032, 8, 48), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.01;
    scene.add(ring);

    const slot = new THREE.Group();
    scene.add(slot);
    groupSlotRef.current = slot;

    let dragging = false;
    let lastX = 0;
    let userYaw = 0.4;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      userYaw += (e.clientX - lastX) * 0.012;
      lastX = e.clientX;
    };
    const onUp = () => {
      dragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const ro = new ResizeObserver(() => {
      const nw = Math.max(120, el.clientWidth);
      const nh = Math.max(120, el.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(el);

    let raf = 0;
    let t = 0;
    let last = performance.now();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      if (!dragging) userYaw += dt * 0.52;
      slot.rotation.y = userYaw;
      if (handleRef.current) animateVice(handleRef.current, t, 1.0);
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => {
    const slot = groupSlotRef.current;
    if (!slot) return;
    while (slot.children.length > 0) slot.remove(slot.children[0]);
    const h = buildViceModel(speciesId, scale, evolutionStage);
    slot.add(h.group);
    handleRef.current = h;

    const sp = VICE_SPECIES[speciesId];
    if (rimLightRef.current) rimLightRef.current.color.set(sp.emissiveColor);
    if (ringMatRef.current) {
      ringMatRef.current.color.set(sp.accentColor);
      ringMatRef.current.emissive.set(sp.emissiveColor);
    }
  }, [speciesId, evolutionStage, scale]);

  return (
    <div
      ref={mountRef}
      className={`relative cursor-grab active:cursor-grabbing ${className}`}
      title="Drag to rotate 3D Vice"
    />
  );
}
