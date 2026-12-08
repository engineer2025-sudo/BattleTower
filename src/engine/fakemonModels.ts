import * as THREE from 'three';
import type { FakemonId } from '../types/game';

export interface FakemonBuildContext {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  orbiters: THREE.Object3D[];
  rings: THREE.Object3D[];
  wings: THREE.Object3D[];
  track: (m: THREE.MeshStandardMaterial) => THREE.MeshStandardMaterial;
}

/**
 * Bespoke procedural 3D PBR sculpted models for all 23 canonical Real-Time Battle T.O.W.E.R. Fakémon.
 * Every model faces local +Z and pairs automatically with Stage II & Stage III evolution halos/wings/crowns.
 */
export function buildFakemonGeometry(id: FakemonId, ctx: FakemonBuildContext): void {
  const { root, bodyGroup, orbiters, rings, wings, track } = ctx;

  const mk = (color: string, metalness = 0.35, roughness = 0.3, emissive?: string, emissiveIntensity = 0) =>
    track(
      new THREE.MeshStandardMaterial({
        color,
        metalness,
        roughness,
        ...(emissive ? { emissive, emissiveIntensity } : {}),
      })
    );

  const glow = (color: string, intensity = 2.0) => mk(color, 0.1, 0.15, color, intensity);
  const gold = mk('#f4cf6a', 0.92, 0.18, '#b87a12', 0.25);
  const darkEye = mk('#0b0912', 0.5, 0.1);

  const addEyes = (parent: THREE.Object3D, xSpread: number, y: number, z: number, col = '#ffffff', r = 0.065) => {
    const em = glow(col, 2.2);
    [-xSpread, xSpread].forEach((ex) => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 10), em);
      e.position.set(ex, y, z);
      parent.add(e);
    });
  };

  switch (id) {
    case 'taybel': {
      // Iconic gilded four-legged banquet Table creature!
      const wood = mk('#8c5324', 0.15, 0.42);
      const runner = mk('#b91c1c', 0.1, 0.55);
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.14, 1.05), wood);
      top.position.set(0, 0.92, 0);
      top.castShadow = true;
      bodyGroup.add(top);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(1.61, 0.06, 1.11), gold);
      trim.position.set(0, 0.92, 0);
      bodyGroup.add(trim);
      const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 1.12), runner);
      cloth.position.set(0, 0.93, 0);
      bodyGroup.add(cloth);
      [
        [-0.64, -0.4],
        [0.64, -0.4],
        [-0.64, 0.4],
        [0.64, 0.4],
      ].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.9, 8), wood);
        leg.position.set(lx, 0.45, lz);
        bodyGroup.add(leg);
        const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.12, 8), gold);
        boot.position.set(lx, 0.06, lz);
        bodyGroup.add(boot);
      });
      addEyes(bodyGroup, 0.24, 0.92, 0.56, '#fef08a', 0.07);
      // Floating gilded trophy centerpiece
      const chalice = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), glow('#ffd86b', 1.8));
      chalice.position.set(0, 1.32, 0);
      bodyGroup.add(chalice);
      rings.push(chalice);
      break;
    }

    case 'noob': {
      // Classic blocky yellow-head / blue-torso / green-legs companion!
      const yellow = mk('#facc15', 0.1, 0.35);
      const blue = mk('#2563eb', 0.15, 0.35);
      const green = mk('#65a30d', 0.1, 0.4);
      [-0.19, 0.19].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.62, 0.36), green);
        leg.position.set(lx, 0.31, 0);
        bodyGroup.add(leg);
      });
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.72, 0.38), blue);
      torso.position.set(0, 0.98, 0);
      bodyGroup.add(torso);
      [-0.56, 0.56].forEach((ax, i) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.68, 0.34), yellow);
        arm.position.set(ax, 1.0, 0);
        arm.rotation.z = i === 0 ? 0.12 : -0.12;
        bodyGroup.add(arm);
      });
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.44, 16), yellow);
      head.position.set(0, 1.58, 0);
      bodyGroup.add(head);
      [-0.09, 0.09].forEach((ex) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), darkEye);
        eye.position.set(ex, 1.62, 0.25);
        bodyGroup.add(eye);
      });
      const smile = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 6, 12, Math.PI), darkEye);
      smile.rotation.z = Math.PI;
      smile.position.set(0, 1.52, 0.26);
      bodyGroup.add(smile);
      break;
    }

    case 'ritrockol': {
      // Craggy levitating ritual rune boulder golem
      const stone = mk('#57534e', 0.2, 0.8);
      const rune = glow('#fbbf24', 2.4);
      const core = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), stone);
      core.position.set(0, 1.05, 0);
      bodyGroup.add(core);
      const sigil = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.045, 8, 28), rune);
      sigil.position.set(0, 1.05, 0);
      bodyGroup.add(sigil);
      rings.push(sigil);
      addEyes(bodyGroup, 0.2, 1.12, 0.58, '#fde047', 0.08);
      for (let i = 0; i < 4; i++) {
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), stone);
        rock.userData = { angle: (i / 4) * Math.PI * 2, radius: 0.96, y: 0.8 + (i % 2) * 0.45, speed: 1.1 };
        root.add(rock);
        orbiters.push(rock);
      }
      break;
    }

    case 'amongus': {
      // Glossy metallic visor Crewmate capsule w/ backpack!
      const red = mk('#dc2626', 0.3, 0.22);
      const visor = mk('#7dd3fc', 0.85, 0.08, '#38bdf8', 0.45);
      [-0.22, 0.22].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.28, 8, 12), red);
        leg.position.set(lx, 0.32, 0);
        bodyGroup.add(leg);
      });
      const capsule = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 0.55, 10, 18), red);
      capsule.position.set(0, 0.95, 0);
      bodyGroup.add(capsule);
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.28), red);
      pack.position.set(0, 0.92, -0.44);
      bodyGroup.add(pack);
      const glass = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.34, 8, 12), visor);
      glass.rotation.z = Math.PI / 2;
      glass.position.set(0, 1.15, 0.37);
      bodyGroup.add(glass);
      const visorRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 6, 16), darkEye);
      visorRim.scale.set(1.4, 0.85, 1);
      visorRim.position.set(0, 1.15, 0.4);
      bodyGroup.add(visorRim);
      break;
    }

    case 'frugue': {
      // Hooded jade/amber alley Frog Rogue w/ scarf
      const frog = mk('#16a34a', 0.18, 0.32);
      const scarf = mk('#991b1b', 0.1, 0.6);
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 14), frog);
      torso.scale.set(1.05, 0.88, 0.95);
      torso.position.set(0, 0.62, 0);
      bodyGroup.add(torso);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.09, 8, 20), scarf);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.92, 0);
      bodyGroup.add(collar);
      const tailScarf = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.72), scarf);
      tailScarf.position.set(0, 0.88, -0.58);
      tailScarf.rotation.x = -0.35;
      bodyGroup.add(tailScarf);
      [-0.24, 0.24].forEach((ex) => {
        const bump = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), frog);
        bump.position.set(ex, 1.08, 0.22);
        bodyGroup.add(bump);
      });
      addEyes(bodyGroup, 0.24, 1.1, 0.38, '#fde047', 0.08);
      break;
    }

    case 'chillmantis': {
      // Crystalline sub-zero Ice Mantis w/ twin frosted scythe blades
      const ice = mk('#38bdf8', 0.65, 0.12, '#0284c7', 0.4);
      const frost = glow('#e0f2fe', 1.9);
      const abd = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.95, 6), ice);
      abd.rotation.x = -1.2;
      abd.position.set(0, 0.62, -0.35);
      bodyGroup.add(abd);
      const thorax = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.82, 6), ice);
      thorax.position.set(0, 0.95, 0.05);
      thorax.rotation.x = 0.25;
      bodyGroup.add(thorax);
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.38, 3), ice);
      head.rotation.x = Math.PI;
      head.position.set(0, 1.48, 0.24);
      bodyGroup.add(head);
      addEyes(bodyGroup, 0.18, 1.56, 0.32, '#7efaff', 0.07);
      [-1, 1].forEach((s) => {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.88, 0.24), frost);
        blade.position.set(s * 0.48, 1.15, 0.42);
        blade.rotation.x = 0.72;
        blade.rotation.z = s * 0.3;
        bodyGroup.add(blade);
        wings.push(blade);
      });
      break;
    }

    case 'fangborn': {
      // Horned crimson/obsidian fanged feral hound
      const bodyMat = mk('#7f1d1d', 0.35, 0.35);
      const horn = glow('#fca5a5', 1.5);
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 1.12), bodyMat);
      torso.position.set(0, 0.72, 0);
      bodyGroup.add(torso);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.56), bodyMat);
      head.position.set(0, 1.06, 0.62);
      bodyGroup.add(head);
      [-0.16, 0.16].forEach((fx) => {
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 4), horn);
        fang.rotation.x = Math.PI;
        fang.position.set(fx, 0.78, 0.84);
        bodyGroup.add(fang);
        const h = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.42, 5), horn);
        h.position.set(fx * 1.4, 1.44, 0.52);
        h.rotation.x = -0.35;
        bodyGroup.add(h);
      });
      [
        [-0.26, -0.4],
        [0.26, -0.4],
        [-0.26, 0.4],
        [0.26, 0.4],
      ].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.55, 6), bodyMat);
        leg.position.set(lx, 0.28, lz);
        bodyGroup.add(leg);
      });
      addEyes(bodyGroup, 0.16, 1.12, 0.91, '#ef4444', 0.065);
      break;
    }

    case 'discaled': {
      // Shimmering sleek serpentine wyrm with orbiting shed prism scales
      const slate = mk('#64748b', 0.75, 0.2);
      const scaleGlow = glow('#2dd4bf', 1.8);
      for (let i = 0; i < 6; i++) {
        const seg = new THREE.Mesh(new THREE.SphereGeometry(0.28 - i * 0.025, 12, 12), i % 2 === 0 ? slate : scaleGlow);
        seg.position.set(Math.sin(i * 0.7) * 0.28, 0.42 + i * 0.22, -0.5 + i * 0.19);
        bodyGroup.add(seg);
      }
      addEyes(bodyGroup, 0.12, 1.56, 0.58, '#99f6e4', 0.055);
      for (let i = 0; i < 8; i++) {
        const sc = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), scaleGlow);
        sc.scale.set(1.2, 0.25, 1.4);
        sc.userData = { angle: (i / 8) * Math.PI * 2, radius: 0.92, y: 0.55 + (i % 3) * 0.42, speed: 1.9 };
        root.add(sc);
        orbiters.push(sc);
      }
      break;
    }

    case 'magistreel': {
      // Enchanted Steel Mage automaton w/ floating spell halo & hat cone
      const steel = mk('#94a3b8', 0.9, 0.18);
      const arcane = glow('#818cf8', 2.2);
      const robe = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.15, 8), steel);
      robe.position.set(0, 0.65, 0);
      bodyGroup.add(robe);
      const helm = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 1), steel);
      helm.position.set(0, 1.38, 0);
      bodyGroup.add(helm);
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.58, 8), mk('#312e81', 0.6, 0.25));
      hat.position.set(0, 1.84, 0);
      bodyGroup.add(hat);
      const spellRing = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.035, 8, 32), arcane);
      spellRing.rotation.x = Math.PI / 2;
      spellRing.position.set(0, 1.05, 0);
      bodyGroup.add(spellRing);
      rings.push(spellRing);
      addEyes(bodyGroup, 0.12, 1.4, 0.28, '#c7d2fe', 0.055);
      break;
    }

    case 'virex': {
      // Bio-cyber neon lime & magenta virus icosahedron spiked pathogen
      const lime = glow('#a3e635', 2.0);
      const mag = mk('#a21caf', 0.6, 0.2, '#d946ef', 0.6);
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 0), mag);
      core.position.set(0, 1.12, 0);
      bodyGroup.add(core);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.45, 5), lime);
        spike.position.set(Math.cos(a) * 0.52, 1.12 + (i % 2 === 0 ? 0.18 : -0.18), Math.sin(a) * 0.52);
        spike.rotation.z = -Math.cos(a) * 1.1;
        spike.rotation.x = Math.sin(a) * 1.1;
        bodyGroup.add(spike);
      }
      addEyes(bodyGroup, 0.16, 1.18, 0.42, '#fef08a', 0.07);
      break;
    }

    case 'valididdly': {
      // Radiant fairy charm jester orb w/ floating golden ribbons & check crest
      const pink = mk('#f472b6', 0.25, 0.2, '#ec4899', 0.45);
      const sun = glow('#fef08a', 2.1);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.48, 18, 18), pink);
      orb.position.set(0, 1.05, 0);
      bodyGroup.add(orb);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.04, 8, 28), sun);
      halo.position.set(0, 1.05, 0);
      halo.rotation.x = 0.55;
      bodyGroup.add(halo);
      rings.push(halo);
      [-0.32, 0.32].forEach((tx) => {
        const bell = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.46, 8), gold);
        bell.position.set(tx, 1.56, 0);
        bell.rotation.z = tx > 0 ? -0.45 : 0.45;
        bodyGroup.add(bell);
      });
      addEyes(bodyGroup, 0.16, 1.1, 0.44, '#ffffff', 0.075);
      break;
    }

    case 'raikitsu': {
      // Multi-tailed golden Thunder Kitsune fox!
      const fur = mk('#eab308', 0.25, 0.3, '#ca8a04', 0.25);
      const bolt = glow('#38bdf8', 2.2);
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.55, 8, 12), fur);
      torso.rotation.x = Math.PI / 2;
      torso.position.set(0, 0.65, 0);
      bodyGroup.add(torso);
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.52, 6), fur);
      head.rotation.x = Math.PI / 2;
      head.position.set(0, 0.92, 0.52);
      bodyGroup.add(head);
      [-0.18, 0.18].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.36, 4), bolt);
        ear.position.set(ex, 1.24, 0.38);
        bodyGroup.add(ear);
      });
      // Fanned 5 crackling tails!
      for (let i = -2; i <= 2; i++) {
        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.85, 6), i % 2 === 0 ? fur : bolt);
        tail.position.set(i * 0.22, 1.08 - Math.abs(i) * 0.1, -0.58);
        tail.rotation.z = -i * 0.35;
        tail.rotation.x = -0.45;
        bodyGroup.add(tail);
      }
      addEyes(bodyGroup, 0.12, 0.96, 0.64, '#7efaff', 0.055);
      break;
    }

    case 'viscosythe': {
      // Neon violet slime phantom wielding twin green glowing scythe curves
      const ooze = mk('#7e22ce', 0.2, 0.12, '#9333ea', 0.55);
      const acid = glow('#4ade80', 2.2);
      const mound = new THREE.Mesh(new THREE.SphereGeometry(0.54, 16, 14), ooze);
      mound.scale.set(1.05, 1.25, 0.95);
      mound.position.set(0, 0.72, 0);
      bodyGroup.add(mound);
      [-1, 1].forEach((s) => {
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 20, Math.PI * 0.75), acid);
        arc.position.set(s * 0.62, 1.05, 0.18);
        arc.rotation.z = s * 0.8;
        bodyGroup.add(arc);
        wings.push(arc);
      });
      addEyes(bodyGroup, 0.18, 0.92, 0.48, '#86efac', 0.075);
      break;
    }

    case 'wingz07': {
      // Sleek aero-prototype chrome-blue jet-wing falcon drone
      const aero = mk('#0ea5e9', 0.82, 0.16);
      const jet = glow('#fde68a', 2.2);
      const fuse = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.15, 6), aero);
      fuse.rotation.x = Math.PI / 2;
      fuse.position.set(0, 1.15, 0);
      bodyGroup.add(fuse);
      [-1, 1].forEach((s) => {
        const wg = new THREE.Group();
        wg.position.set(s * 0.2, 1.16, 0);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.07, 0.42), s > 0 ? aero : gold);
        blade.position.set(s * 0.55, 0.12, -0.05);
        blade.rotation.z = s * 0.22;
        wg.add(blade);
        bodyGroup.add(wg);
        wings.push(wg);
      });
      const thruster = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.52, 8), jet);
      thruster.rotation.x = -Math.PI / 2;
      thruster.position.set(0, 1.15, -0.78);
      bodyGroup.add(thruster);
      addEyes(bodyGroup, 0.12, 1.22, 0.36, '#fef08a', 0.05);
      break;
    }

    case 'beginner': {
      // LEGENDARY 🔰 Japanese Symbol for Beginner (Wakaba Leaf) 3D split shield!
      const leafGreen = mk('#16a34a', 0.25, 0.22, '#22c55e', 0.55);
      const leafYellow = mk('#facc15', 0.3, 0.2, '#eab308', 0.65);
      const leftHalf = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.15, 0.22), leafYellow);
      leftHalf.position.set(-0.24, 1.12, 0);
      leftHalf.rotation.z = 0.22;
      bodyGroup.add(leftHalf);
      const rightHalf = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.15, 0.22), leafGreen);
      rightHalf.position.set(0.24, 1.12, 0);
      rightHalf.rotation.z = -0.22;
      bodyGroup.add(rightHalf);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.42, 4), gold);
      tip.rotation.x = Math.PI;
      tip.rotation.y = Math.PI / 4;
      tip.position.set(0, 0.42, 0);
      bodyGroup.add(tip);
      const aura = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.035, 8, 32), glow('#86efac', 2.0));
      aura.position.set(0, 1.1, 0);
      bodyGroup.add(aura);
      rings.push(aura);
      addEyes(bodyGroup, 0.2, 1.18, 0.16, '#ffffff', 0.06);
      break;
    }

    case 'draghastor': {
      // Spectral purple Ghost Dragon w/ floating bone ribs & amethyst wings
      const ghost = mk('#4c1d95', 0.35, 0.22, '#7c3aed', 0.75);
      const bone = mk('#f1f5f9', 0.15, 0.35);
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.85, 8, 12), ghost);
      torso.position.set(0, 1.0, 0);
      bodyGroup.add(torso);
      [0.8, 1.02, 1.24].forEach((ry) => {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 6, 16, Math.PI * 1.4), bone);
        rib.rotation.x = Math.PI / 2;
        rib.rotation.z = -Math.PI * 0.2;
        rib.position.set(0, ry, 0.04);
        bodyGroup.add(rib);
      });
      const skull = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.58, 5), bone);
      skull.rotation.x = Math.PI / 2;
      skull.position.set(0, 1.56, 0.32);
      bodyGroup.add(skull);
      [-1, 1].forEach((s) => {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.05), glow('#a78bfa', 1.7));
        w.position.set(s * 0.68, 1.25, -0.2);
        w.rotation.z = s * 0.35;
        bodyGroup.add(w);
        wings.push(w);
      });
      addEyes(bodyGroup, 0.12, 1.6, 0.44, '#e879f9', 0.06);
      break;
    }

    case 'chromatic': {
      // Prismatic 6-color refractive floating crystal singularity
      const palette = ['#ef4444', '#f59e0b', '#22c55e', '#06b6d4', '#6366f1', '#ec4899'];
      const center = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), glow('#ffffff', 2.2));
      center.position.set(0, 1.15, 0);
      bodyGroup.add(center);
      rings.push(center);
      palette.forEach((col, i) => {
        const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), glow(col, 2.0));
        shard.userData = { angle: (i / 6) * Math.PI * 2, radius: 0.88, y: 1.12 + Math.sin(i) * 0.25, speed: 1.7 };
        root.add(shard);
        orbiters.push(shard);
      });
      break;
    }

    case 'videochairaquazaex': {
      // LEGENDARY Ergonomic RGB Gaming-Chair + Sky Dragon EX!
      const emerald = mk('#15803d', 0.45, 0.25, '#16a34a', 0.3);
      const leather = mk('#18181b', 0.3, 0.45);
      const rgb = glow('#22d3ee', 2.2);
      // 5-star caster swivel base
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.45, 8), gold);
      stem.position.set(0, 0.28, 0);
      bodyGroup.add(stem);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.08), leather);
        spoke.position.set(Math.cos(a) * 0.26, 0.08, Math.sin(a) * 0.26);
        spoke.rotation.y = -a;
        bodyGroup.add(spoke);
      }
      // Seat cushion + RGB rim + racing backrest + armrests
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.82), leather);
      seat.position.set(0, 0.54, 0);
      bodyGroup.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.12, 0.16), emerald);
      back.position.set(0, 1.14, -0.34);
      back.rotation.x = -0.14;
      bodyGroup.add(back);
      const backTrim = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.16, 0.12), gold);
      backTrim.position.set(0, 1.14, -0.36);
      backTrim.rotation.x = -0.14;
      bodyGroup.add(backTrim);
      [-0.46, 0.46].forEach((ax) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.62), rgb);
        arm.position.set(ax, 0.82, 0.02);
        bodyGroup.add(arm);
      });
      // Coiled emerald dragon neck & horned jaw emerging from the headrest!
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.36, 0.68), emerald);
      head.position.set(0, 1.82, 0.04);
      bodyGroup.add(head);
      [-0.24, 0.24].forEach((hx) => {
        const fin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.56, 4), gold);
        fin.position.set(hx, 2.02, -0.22);
        fin.rotation.x = -0.9;
        bodyGroup.add(fin);
      });
      addEyes(bodyGroup, 0.18, 1.88, 0.38, '#facc15', 0.065);
      break;
    }

    case 'egnever': {
      // Inverted-mirror "Revenge" crimson & obsidian shadow seraph
      const obs = mk('#120c1a', 0.7, 0.15);
      const crim = glow('#f43f5e', 2.4);
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.32, 4), obs);
      body.rotation.x = Math.PI;
      body.position.set(0, 1.06, 0);
      bodyGroup.add(body);
      const mirror = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.05, 8, 24), crim);
      mirror.position.set(0, 1.25, -0.15);
      bodyGroup.add(mirror);
      rings.push(mirror);
      addEyes(bodyGroup, 0.15, 1.45, 0.28, '#fb7185', 0.065);
      break;
    }

    case 'sed': {
      // Glitching matrix terminal cube (sed.____) w/ floating underscore bars!
      const term = mk('#090f1d', 0.85, 0.15);
      const cyan = glow('#22d3ee', 2.4);
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.76, 0.76), term);
      cube.position.set(0, 1.15, 0);
      bodyGroup.add(cube);
      const wire = new THREE.Mesh(
        new THREE.BoxGeometry(0.84, 0.84, 0.84),
        new THREE.MeshBasicMaterial({ color: '#22d3ee', wireframe: true })
      );
      wire.position.set(0, 1.15, 0);
      bodyGroup.add(wire);
      rings.push(wire);
      for (let i = 0; i < 4; i++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.06), cyan);
        bar.position.set(-0.27 + i * 0.18, 0.96, 0.42);
        bodyGroup.add(bar);
      }
      addEyes(bodyGroup, 0.16, 1.26, 0.41, '#38e8ff', 0.06);
      break;
    }

    case 'dayrazaqaz': {
      // Radiant Solar Zenith Sky-Serpent ringed in sunlit golden hoops!
      const sunScale = mk('#f59e0b', 0.75, 0.18, '#d97706', 0.45);
      const flare = glow('#fef08a', 2.4);
      for (let i = 0; i < 6; i++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.3 - i * 0.015, 14, 14), i % 2 === 0 ? sunScale : gold);
        s.position.set(Math.cos(i * 0.85) * 0.34, 0.42 + i * 0.26, Math.sin(i * 0.85) * 0.25);
        bodyGroup.add(s);
      }
      const hoop1 = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.045, 8, 36), flare);
      hoop1.position.set(0, 1.15, 0);
      bodyGroup.add(hoop1);
      rings.push(hoop1);
      addEyes(bodyGroup, 0.14, 1.76, 0.26, '#ffffff', 0.065);
      break;
    }

    case 'isor': {
      // Geometric Glacial Eye Monolith with dual rotating ice-ring seals
      const frostSteel = mk('#0284c7', 0.85, 0.14, '#0369a1', 0.35);
      const pupil = glow('#e0f2fe', 2.8);
      const pillar = new THREE.Mesh(new THREE.OctahedronGeometry(0.54, 0), frostSteel);
      pillar.scale.set(0.85, 1.45, 0.85);
      pillar.position.set(0, 1.12, 0);
      bodyGroup.add(pillar);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), pupil);
      eye.position.set(0, 1.18, 0.4);
      bodyGroup.add(eye);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.04, 8, 32), pupil);
      r1.position.set(0, 1.12, 0);
      bodyGroup.add(r1);
      rings.push(r1);
      break;
    }

    case 'calyrexhollow': {
      // Majestic Phantom Steed + Crowned Hollow Rider Sovereign!
      const indigo = mk('#312e81', 0.45, 0.22, '#6366f1', 0.45);
      const crownGlow = glow('#fde047', 2.2);
      // Phantom steed torso + legs
      const steed = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.86, 8, 14), indigo);
      steed.rotation.x = Math.PI / 2;
      steed.position.set(0, 0.72, 0);
      bodyGroup.add(steed);
      [
        [-0.22, -0.35],
        [0.22, -0.35],
        [-0.22, 0.35],
        [0.22, 0.35],
      ].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.62, 8), indigo);
        leg.position.set(lx, 0.32, lz);
        bodyGroup.add(leg);
      });
      const steedHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.56), indigo);
      steedHead.position.set(0, 1.18, 0.64);
      bodyGroup.add(steedHead);
      // Rider + iconic towering royal bulb-crown floating above!
      const rider = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.68, 8), mk('#f8fafc', 0.3, 0.25));
      rider.position.set(0, 1.32, -0.05);
      bodyGroup.add(rider);
      const bulbCrown = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 14), crownGlow);
      bulbCrown.scale.set(1.15, 0.92, 1.05);
      bulbCrown.position.set(0, 1.98, -0.05);
      bodyGroup.add(bulbCrown);
      const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 8, 24), gold);
      collarRing.rotation.x = Math.PI / 2;
      collarRing.position.set(0, 1.62, -0.05);
      bodyGroup.add(collarRing);
      rings.push(collarRing);
      addEyes(bodyGroup, 0.12, 1.24, 0.94, '#a78bfa', 0.055);
      break;
    }
  }
}
