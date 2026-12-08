import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { buildGoldenHourEnvTexture } from '../engine/hdrHelpers';
import { buildCharacterModel, type CharacterHandle } from '../engine/characterModels';
import type { PlayerOutfit } from '../types/game';

interface Props {
  outfit: PlayerOutfit;
  className?: string;
}

export function OutfitTurntable({ outfit, className = '' }: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const slotRef = useRef<THREE.Group | null>(null);
  const handleRef = useRef<CharacterHandle | null>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const w = Math.max(160, el.clientWidth);
    const h = Math.max(220, el.clientHeight);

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

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 30);
    camera.position.set(0, 1.38, 3.65);
    camera.lookAt(0, 1.05, 0);

    // Warm Parisian boutique salon lighting
    scene.add(new THREE.HemisphereLight('#f5e4c8', '#1c1424', 0.54));
    const key = new THREE.DirectionalLight('#ffd89e', 1.65);
    key.position.set(2.5, 4.5, 3.5);
    scene.add(key);

    const rim = new THREE.PointLight('#d9ab43', 8, 10, 1.5);
    rim.position.set(-2.2, 2.4, -2.0);
    scene.add(rim);

    // Marble boutique runway plinth
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.08, 0.16, 40),
      new THREE.MeshStandardMaterial({ color: '#e9e1d2', metalness: 0.18, roughness: 0.18 })
    );
    plinth.position.y = -0.08;
    scene.add(plinth);

    const brassTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.96, 0.032, 8, 48),
      new THREE.MeshStandardMaterial({
        color: '#f4cf6a',
        emissive: '#c98e1b',
        emissiveIntensity: 0.65,
        metalness: 0.95,
        roughness: 0.14,
      })
    );
    brassTrim.rotation.x = Math.PI / 2;
    brassTrim.position.y = 0.01;
    scene.add(brassTrim);

    const slot = new THREE.Group();
    scene.add(slot);
    slotRef.current = slot;

    let dragging = false;
    let lastX = 0;
    let yaw = 0.32;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      yaw += (e.clientX - lastX) * 0.014;
      lastX = e.clientX;
    };
    const onUp = () => {
      dragging = false;
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const ro = new ResizeObserver(() => {
      const nw = Math.max(160, el.clientWidth);
      const nh = Math.max(220, el.clientHeight);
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
      if (!dragging) yaw += dt * 0.45;
      slot.rotation.y = yaw;
      if (handleRef.current?.halo) {
        handleRef.current.halo.rotation.z = t * 0.9;
      }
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
    const slot = slotRef.current;
    if (!slot) return;
    while (slot.children.length > 0) slot.remove(slot.children[0]);
    const h = buildCharacterModel(outfit);
    slot.add(h.group);
    handleRef.current = h;
  }, [outfit]);

  return (
    <div
      ref={mountRef}
      className={`relative cursor-grab active:cursor-grabbing ${className}`}
      title="Drag to inspect 3D outfit"
    />
  );
}
