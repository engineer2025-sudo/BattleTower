import * as THREE from 'three';
import { getClothingItem } from '../data/wardrobe';
import type { PlayerOutfit, WeaponId } from '../types/game';

export interface CharacterHandle {
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  torsoGroup: THREE.Object3D;
  halo?: THREE.Object3D;
  weaponMount?: THREE.Group;
}

export function buildWeaponMesh(weaponId: WeaponId): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.92, roughness: 0.18 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#18181f', metalness: 0.72, roughness: 0.34 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#f4cf6a', metalness: 0.94, roughness: 0.16 });

  if (weaponId === 'scythe') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.45, 8), darkMat);
    shaft.position.set(0, 0.25, 0.14);
    shaft.rotation.x = 0.22;
    g.add(shaft);
    const blade = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.032, 6, 16, Math.PI * 0.85),
      new THREE.MeshStandardMaterial({ color: '#c084fc', emissive: '#7e22ce', emissiveIntensity: 0.9, metalness: 0.85, roughness: 0.2 })
    );
    blade.position.set(0, 0.88, 0.42);
    blade.rotation.y = Math.PI / 2;
    g.add(blade);
  } else if (weaponId === 'lava-sword' || weaponId === 'greatsword' || weaponId === 'isoluney') {
    const isLava = weaponId === 'lava-sword';
    const isIso = weaponId === 'isoluney';
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.26, 8), goldMat);
    hilt.rotation.x = Math.PI / 2;
    g.add(hilt);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.045), goldMat);
    guard.position.z = 0.14;
    g.add(guard);
    const bladeMat = isLava
      ? new THREE.MeshStandardMaterial({ color: '#fb923c', emissive: '#ea580c', emissiveIntensity: 1.5, metalness: 0.65, roughness: 0.22 })
      : isIso
      ? new THREE.MeshStandardMaterial({ color: '#a5f3fc', emissive: '#38bdf8', emissiveIntensity: 1.4, metalness: 0.9, roughness: 0.1 })
      : steelMat;
    const len = weaponId === 'greatsword' ? 1.05 : 0.82;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(weaponId === 'greatsword' ? 0.11 : 0.065, 0.024, len), bladeMat);
    blade.position.z = 0.14 + len / 2;
    g.add(blade);
  } else if (weaponId === 'ancient-shield') {
    const shield = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.26, 0.05, 6),
      new THREE.MeshStandardMaterial({ color: '#d97706', emissive: '#92400e', emissiveIntensity: 0.45, metalness: 0.88, roughness: 0.2 })
    );
    shield.rotation.x = Math.PI / 2;
    shield.position.set(0.08, 0.06, 0.12);
    g.add(shield);
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), goldMat);
    boss.position.set(0.08, 0.06, 0.16);
    g.add(boss);
  } else if (weaponId === 'ak-47' || weaponId === 'pistol' || weaponId === 'chanook') {
    const isRifle = weaponId === 'ak-47' || weaponId === 'chanook';
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, isRifle ? 0.56 : 0.24), darkMat);
    body.position.set(0, 0.02, isRifle ? 0.24 : 0.1);
    g.add(body);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, isRifle ? 0.42 : 0.16, 8), weaponId === 'chanook' ? goldMat : steelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.04, isRifle ? 0.62 : 0.26);
    g.add(barrel);
    if (isRifle) {
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.18, 0.07), weaponId === 'ak-47' ? new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.55 }) : goldMat);
      mag.position.set(0, -0.09, 0.32);
      mag.rotation.x = 0.28;
      g.add(mag);
    }
  } else if (weaponId === 'cursed-anchor' || weaponId === 'axe') {
    const isAnchor = weaponId === 'cursed-anchor';
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.92, 8), darkMat);
    shaft.rotation.x = Math.PI / 2;
    shaft.position.z = 0.36;
    g.add(shaft);
    const head = new THREE.Mesh(
      isAnchor ? new THREE.TorusGeometry(0.24, 0.042, 6, 12, Math.PI) : new THREE.BoxGeometry(0.28, 0.035, 0.24),
      isAnchor
        ? new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.7, metalness: 0.8, roughness: 0.3 })
        : steelMat
    );
    head.position.z = 0.76;
    if (isAnchor) head.rotation.x = Math.PI / 2;
    g.add(head);
  } else if (weaponId === 'ancient-sword' || weaponId === 'ancient-greatsword') {
    const isGreat = weaponId === 'ancient-greatsword';
    const goldRelic = new THREE.MeshStandardMaterial({
      color: '#ffe07d',
      emissive: '#d99616',
      emissiveIntensity: 0.9,
      metalness: 0.96,
      roughness: 0.12,
    });
    const obsBlade = new THREE.MeshStandardMaterial({
      color: '#1b1a24',
      emissive: '#f59e0b',
      emissiveIntensity: 0.42,
      metalness: 0.92,
      roughness: 0.18,
    });
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, isGreat ? 0.34 : 0.24, 10), darkMat);
    hilt.rotation.x = Math.PI / 2;
    g.add(hilt);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(isGreat ? 0.38 : 0.26, 0.05, 0.07), goldRelic);
    guard.position.z = isGreat ? 0.15 : 0.11;
    g.add(guard);
    const bladeLen = isGreat ? 1.08 : 0.78;
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(isGreat ? 0.15 : 0.095, 0.028, bladeLen),
      obsBlade
    );
    blade.position.z = (isGreat ? 0.15 : 0.11) + bladeLen * 0.5;
    g.add(blade);
    const spine = new THREE.Mesh(
      new THREE.BoxGeometry(isGreat ? 0.032 : 0.022, 0.036, bladeLen * 0.88),
      goldRelic
    );
    spine.position.z = blade.position.z;
    g.add(spine);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(isGreat ? 0.095 : 0.06, isGreat ? 0.24 : 0.18, 4), goldRelic);
    tip.rotation.x = Math.PI / 2;
    tip.position.z = blade.position.z + bladeLen * 0.5 + (isGreat ? 0.1 : 0.08);
    g.add(tip);
  } else if (weaponId === 'ancient-shards') {
    const shardMat = new THREE.MeshStandardMaterial({
      color: '#ffd86b',
      emissive: '#f59e0b',
      emissiveIntensity: 1.05,
      metalness: 0.9,
      roughness: 0.12,
    });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), shardMat);
      sh.scale.set(0.65, 0.65, 2.0);
      sh.position.set(Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0.22 + (i % 2) * 0.08);
      g.add(sh);
    }
  } else if (weaponId === 'shuriken') {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), steelMat);
    star.scale.set(1.2, 0.18, 1.2);
    star.position.z = 0.12;
    g.add(star);
  } else {
    // knife, switchblade, ancient-switchblade, doctors-knife, kunai, depins
    const accent =
      weaponId === 'ancient-switchblade'
        ? '#f59e0b'
        : weaponId === 'doctors-knife'
        ? '#34d399'
        : weaponId === 'depins'
        ? '#f43f5e'
        : '#e2e8f0';
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 6), darkMat);
    grip.rotation.x = Math.PI / 2;
    g.add(grip);
    const blade = new THREE.Mesh(
      new THREE.ConeGeometry(0.034, weaponId === 'depins' ? 0.34 : 0.28, 4),
      new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: weaponId === 'depins' || weaponId === 'ancient-switchblade' ? 0.55 : 0.15, metalness: 0.92, roughness: 0.16 })
    );
    blade.rotation.x = Math.PI / 2;
    blade.position.z = 0.2;
    g.add(blade);
  }
  return g;
}

export function buildCharacterModel(
  outfit: PlayerOutfit & {
    monocle?: boolean;
    cane?: boolean;
    sunglasses?: boolean;
    crown?: boolean;
    halo?: boolean;
    visor?: boolean;
    weaponId?: WeaponId | null;
  }
): CharacterHandle {
  const group = new THREE.Group();

  const jacket = getClothingItem(outfit.jacket);
  const trousers = getClothingItem(outfit.trousers);
  const headwear = getClothingItem(outfit.headwear);
  const accessory = getClothingItem(outfit.accessory);

  const skinMat = new THREE.MeshStandardMaterial({
    color: outfit.skinTone || '#d49d76',
    roughness: 0.55,
    metalness: 0.04,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: outfit.hairColor || '#1d1613',
    roughness: 0.48,
    metalness: 0.12,
  });

  const isGoldJacket = jacket?.id === 'jacket-aurelia-gold';
  const jacketMat = new THREE.MeshStandardMaterial({
    color: jacket?.primaryColor ?? '#e8e0cf',
    roughness: isGoldJacket ? 0.2 : 0.42,
    metalness: isGoldJacket ? 0.88 : 0.16,
  });

  const shirtMat = new THREE.MeshStandardMaterial({
    color: jacket?.secondaryColor ?? '#1f1c26',
    roughness: 0.55,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: jacket?.trimColor ?? '#e5b242',
    metalness: 0.9,
    roughness: 0.2,
  });

  const trouserMat = new THREE.MeshStandardMaterial({
    color: trousers?.primaryColor ?? '#1c1a24',
    roughness: 0.52,
    metalness: 0.1,
  });

  const trouserTrim = new THREE.MeshStandardMaterial({
    color: trousers?.trimColor ?? '#f4cf6a',
    metalness: 0.85,
    roughness: 0.22,
  });

  const shoeMat = new THREE.MeshStandardMaterial({
    color: '#121015',
    roughness: 0.24,
    metalness: 0.35,
  });

  // Legs
  const makeLeg = (x: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.86, 0);

    const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.58, 6, 10), trouserMat);
    mesh.position.y = -0.36;
    mesh.castShadow = true;
    pivot.add(mesh);

    if (trousers?.modelVariant === 'stripe') {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.62, 0.045), trouserTrim);
      stripe.position.set(x > 0 ? 0.105 : -0.105, -0.36, 0);
      pivot.add(stripe);
    }

    // Luxury loafer w/ gold buckle
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.29), shoeMat);
    shoe.position.set(0, -0.8, 0.06);
    shoe.castShadow = true;
    pivot.add(shoe);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.05), trimMat);
    buckle.position.set(0, -0.745, 0.11);
    pivot.add(buckle);

    group.add(pivot);
    return pivot;
  };

  const leftLeg = makeLeg(-0.14);
  const rightLeg = makeLeg(0.14);

  // Upper Body group
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.88, 0);
  group.add(torsoGroup);

  // Belt w/ gold buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.22, 0.07, 12), shoeMat);
  belt.scale.set(1.12, 1, 0.72);
  belt.position.y = 0.03;
  torsoGroup.add(belt);
  const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.055, 0.03), trimMat);
  beltBuckle.position.set(0, 0.03, 0.16);
  torsoGroup.add(beltBuckle);

  const isTshirt = jacket?.modelVariant === 'tshirt';

  if (isTshirt) {
    // Relaxed luxury cotton crew-neck T-shirt torso + graphic chest stripe & emblem!
    const teeTorso = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.56, 0.255), jacketMat);
    teeTorso.position.set(0, 0.34, 0);
    teeTorso.castShadow = true;
    torsoGroup.add(teeTorso);

    // Bold horizontal chest graphic band + square emblem (front & back!)
    const graphicBand = new THREE.Mesh(new THREE.BoxGeometry(0.476, 0.11, 0.264), shirtMat);
    graphicBand.position.set(0, 0.42, 0);
    torsoGroup.add(graphicBand);
    const chestEmblem = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.025), trimMat);
    chestEmblem.position.set(0, 0.42, 0.132);
    torsoGroup.add(chestEmblem);
    // Wakaba split yellow/green accent if wearing the Beginner Tee
    if (jacket?.id === 'tshirt-wakaba-beginner') {
      const rightLeaf = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.14, 0.028),
        new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.35 })
      );
      rightLeaf.position.set(0.04, 0.42, 0.136);
      torsoGroup.add(rightLeaf);
    }
    // Ribbed crew-neck collar ring
    const crewNeck = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.024, 8, 18), trimMat);
    crewNeck.rotation.x = Math.PI / 2;
    crewNeck.position.set(0, 0.615, 0);
    torsoGroup.add(crewNeck);
  } else {
    // Inner shirt/chest
    const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.56, 0.24), shirtMat);
    shirt.position.set(0, 0.34, 0.025);
    torsoGroup.add(shirt);

    // Structured jacket torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.58, 0.27), jacketMat);
    torso.position.set(0, 0.34, -0.005);
    torso.castShadow = true;
    torsoGroup.add(torso);

    // Lapels / gold filigree trim
    [-0.1, 0.1].forEach((lx) => {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.38, 0.03), trimMat);
      lapel.position.set(lx, 0.42, 0.135);
      lapel.rotation.z = lx > 0 ? -0.18 : 0.18;
      torsoGroup.add(lapel);
    });

    // Gold buttons
    [0.18, 0.29].forEach((by) => {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), trimMat);
      btn.position.set(0.05, by, 0.145);
      torsoGroup.add(btn);
    });

    // High collar
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.11, 10, 1, true), jacketMat);
    collar.position.set(0, 0.62, -0.01);
    torsoGroup.add(collar);
  }

  // Coat variant lower skirts (trench / tailcoat)
  if (jacket?.modelVariant === 'trench') {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.33, 0.58, 12, 1, true, 0.5, Math.PI * 1.7), jacketMat);
    skirt.scale.set(1.06, 1, 0.72);
    skirt.position.set(0, -0.24, -0.01);
    skirt.material = jacketMat.clone();
    (skirt.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    torsoGroup.add(skirt);
  } else if (jacket?.modelVariant === 'tailcoat') {
    const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.52, 0.04), jacketMat);
    tailL.position.set(-0.11, -0.22, -0.13);
    tailL.rotation.x = 0.08;
    torsoGroup.add(tailL);
    const tailR = tailL.clone();
    tailR.position.x = 0.11;
    torsoGroup.add(tailR);
    // Gold filigree shoulder epaulets
    [-0.25, 0.25].forEach((ex) => {
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.18), trimMat);
      ep.position.set(ex, 0.62, 0);
      torsoGroup.add(ep);
    });
  } else if (jacket?.modelVariant === 'bomber') {
    const hem = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.28), trimMat);
    hem.position.set(0, 0.07, 0);
    torsoGroup.add(hem);
  }

  // Arms (full sleeve for jackets, short sleeve + bare skin forearm for T-shirts!)
  const makeArm = (x: number, hasGoldSleeve: boolean) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.56, 0);
    if (isTshirt) {
      const shortSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.092, 0.21, 10), jacketMat);
      shortSleeve.position.y = -0.1;
      shortSleeve.castShadow = true;
      pivot.add(shortSleeve);
      const sleeveHem = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.094, 0.025, 10), trimMat);
      sleeveHem.position.y = -0.2;
      pivot.add(sleeveHem);
      const bareArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.28, 6, 10), skinMat);
      bareArm.position.y = -0.35;
      bareArm.castShadow = true;
      pivot.add(bareArm);
    } else {
      const sleeveMat = hasGoldSleeve ? trimMat : jacketMat;
      const armMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.44, 6, 10), sleeveMat);
      armMesh.position.y = -0.25;
      armMesh.castShadow = true;
      pivot.add(armMesh);

      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.086, 0.05, 8), trimMat);
      cuff.position.y = -0.46;
      pivot.add(cuff);
    }

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), skinMat);
    hand.position.y = -0.54;
    pivot.add(hand);

    torsoGroup.add(pivot);
    return pivot;
  };

  const goldSleeves = jacket?.id === 'jacket-carr-carbon';
  const leftArm = makeArm(-0.33, goldSleeves);
  const rightArm = makeArm(0.33, goldSleeves);

  // Gentleman Fabian's golden lion-head cane
  if (outfit.cane) {
    const caneGroup = new THREE.Group();
    caneGroup.position.set(0.04, -0.54, 0.12);
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.014, 0.9, 8),
      new THREE.MeshStandardMaterial({ color: '#141016', roughness: 0.2, metalness: 0.4 })
    );
    shaft.position.y = -0.4;
    caneGroup.add(shaft);
    const knob = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 0), trimMat);
    knob.position.y = 0.06;
    caneGroup.add(knob);
    rightArm.add(caneGroup);
  }

  // Neck + Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 10), skinMat);
  neck.position.set(0, 0.67, 0);
  torsoGroup.add(neck);

  const head = new THREE.Group();
  head.position.set(0, 0.87, 0.01);
  torsoGroup.add(head);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.175, 16, 14), skinMat);
  headMesh.scale.set(0.92, 1.06, 0.96);
  headMesh.castShadow = true;
  head.add(headMesh);

  // Eyes
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#18141c', roughness: 0.1 });
  [-0.062, 0.062].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 8), eyeMat);
    eye.position.set(ex, 0.015, 0.155);
    head.add(eye);
  });

  // Stylish hair cap
  const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.184, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
  hairTop.position.set(0, 0.025, -0.015);
  head.add(hairTop);

  const hairQuiff = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.16), hairMat);
  hairQuiff.position.set(0, 0.155, 0.06);
  hairQuiff.rotation.x = -0.22;
  head.add(hairQuiff);

  // Gentleman Fabian's gold monocle
  if (outfit.monocle) {
    const mono = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.009, 6, 16), trimMat);
    mono.position.set(-0.062, 0.015, 0.172);
    head.add(mono);
    const glass = new THREE.Mesh(
      new THREE.CircleGeometry(0.04, 12),
      new THREE.MeshStandardMaterial({ color: '#fef3c7', transparent: true, opacity: 0.35, metalness: 0.8 })
    );
    glass.position.set(-0.062, 0.015, 0.172);
    head.add(glass);
  }

  // Headwear / Eyewear
  const hwVar = headwear?.modelVariant ?? 'none';
  if (hwVar === 'aviators' || outfit.sunglasses) {
    const lensMat = new THREE.MeshStandardMaterial({
      color: headwear?.primaryColor ?? '#d48622',
      metalness: 0.9,
      roughness: 0.1,
    });
    [-0.068, 0.068].forEach((lx) => {
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.056, 0.02), lensMat);
      lens.position.set(lx, 0.018, 0.17);
      head.add(lens);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.015, 0.02), trimMat);
    bridge.position.set(0, 0.032, 0.172);
    head.add(bridge);
  } else if (hwVar === 'visor') {
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.185, 0.185, 0.075, 16, 1, true, -0.95, 1.9),
      new THREE.MeshStandardMaterial({
        color: '#22e9ff',
        emissive: '#00d9ff',
        emissiveIntensity: 1.9,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
      })
    );
    visor.position.set(0, 0.022, 0.01);
    head.add(visor);
  } else if (hwVar === 'fedora') {
    const hatMat = new THREE.MeshStandardMaterial({ color: headwear!.primaryColor, roughness: 0.65 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.3, 0.022, 18), hatMat);
    brim.position.set(0, 0.15, 0);
    brim.rotation.x = 0.08;
    head.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.175, 0.16, 14), hatMat);
    crown.position.set(0, 0.23, 0);
    head.add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.174, 0.178, 0.035, 14), trimMat);
    band.position.set(0, 0.175, 0);
    head.add(band);
  } else if (hwVar === 'tophat') {
    const silkMat = new THREE.MeshStandardMaterial({ color: '#0e0e15', roughness: 0.28, metalness: 0.2 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.025, 20), silkMat);
    brim.position.set(0, 0.15, 0);
    head.add(brim);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.165, 0.34, 18), silkMat);
    cyl.position.set(0, 0.32, 0);
    head.add(cyl);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.174, 0.17, 0.06, 18), trimMat);
    band.position.set(0, 0.19, 0);
    head.add(band);
  } else if (hwVar === 'crown') {
    const crownMat = new THREE.MeshStandardMaterial({
      color: '#ffde75',
      emissive: '#c98d12',
      emissiveIntensity: 0.55,
      metalness: 0.96,
      roughness: 0.12,
    });
    const base = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.024, 8, 20), crownMat);
    base.rotation.x = Math.PI / 2;
    base.position.set(0, 0.18, 0);
    head.add(base);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.1, 4), crownMat);
      tip.position.set(Math.cos(a) * 0.165, 0.23, Math.sin(a) * 0.165);
      head.add(tip);
    }
  }

  // Accessories
  let halo: THREE.Object3D | undefined;
  const accVar = accessory?.modelVariant ?? 'none';
  if (accVar === 'chain') {
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 18), trimMat);
    chain.position.set(0, 0.56, 0.09);
    chain.rotation.x = Math.PI / 2.6;
    torsoGroup.add(chain);
  } else if (accVar === 'scarf') {
    const cravat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.06, 0.22, 8),
      new THREE.MeshStandardMaterial({ color: '#f5e2a8', roughness: 0.3, metalness: 0.25 })
    );
    cravat.position.set(0, 0.52, 0.12);
    torsoGroup.add(cravat);
    const ruby = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.032, 0),
      new THREE.MeshStandardMaterial({ color: '#e11d48', emissive: '#9f1239', emissiveIntensity: 0.8, metalness: 0.5 })
    );
    ruby.position.set(0, 0.55, 0.165);
    torsoGroup.add(ruby);
  } else if (accVar === 'cape') {
    const cape = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.92, 0.035),
      new THREE.MeshStandardMaterial({ color: '#1b1424', roughness: 0.45 })
    );
    cape.position.set(0, 0.16, -0.19);
    cape.rotation.x = 0.18;
    torsoGroup.add(cape);
    const lining = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.88, 0.02),
      new THREE.MeshStandardMaterial({ color: '#e3967a', metalness: 0.55, roughness: 0.3 })
    );
    lining.position.set(0, 0.16, -0.17);
    lining.rotation.x = 0.18;
    torsoGroup.add(lining);
  } else if (accVar === 'halo') {
    const h = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.022, 8, 36),
      new THREE.MeshStandardMaterial({
        color: '#ffe48a',
        emissive: '#ffaa1d',
        emissiveIntensity: 2.2,
        metalness: 0.9,
        roughness: 0.1,
      })
    );
    h.position.set(0, 0.72, -0.24);
    torsoGroup.add(h);
    halo = h;
  }

  // Right-hand equipped Battle T.O.W.E.R. Weapon mount (17 canonical weapons)
  const weaponMount = new THREE.Group();
  weaponMount.position.set(0, -0.52, 0.06);
  rightArm.add(weaponMount);
  if (outfit.weaponId) {
    weaponMount.add(buildWeaponMesh(outfit.weaponId));
  }

  // THE OWNER — Sleek amber reflective celestial visor + levitating geometric 24K crown + aura beam
  if (outfit.visor) {
    const amberVisor = new THREE.Mesh(
      new THREE.SphereGeometry(0.188, 18, 12, -1.05, 2.1, 0.9, 1.05),
      new THREE.MeshPhysicalMaterial({
        color: '#ffb020',
        emissive: '#d97706',
        emissiveIntensity: 0.95,
        metalness: 0.92,
        roughness: 0.06,
        clearcoat: 1.0,
      })
    );
    amberVisor.position.set(0, 0.015, 0.028);
    head.add(amberVisor);
  }
  if (outfit.crown) {
    const ownerCrownMat = new THREE.MeshStandardMaterial({
      color: '#ffe588',
      emissive: '#e5a419',
      emissiveIntensity: 1.35,
      metalness: 0.98,
      roughness: 0.08,
    });
    const floatCrown = new THREE.Group();
    floatCrown.position.set(0, 0.34, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.022, 10, 28), ownerCrownMat);
    ring.rotation.x = Math.PI / 2;
    floatCrown.add(ring);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spire = new THREE.Mesh(
        new THREE.ConeGeometry(0.032, i % 2 === 0 ? 0.16 : 0.11, 4),
        ownerCrownMat
      );
      spire.position.set(Math.cos(a) * 0.205, 0.08, Math.sin(a) * 0.205);
      floatCrown.add(spire);
    }
    head.add(floatCrown);
  }
  if (outfit.halo) {
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.019, 12, 42),
      new THREE.MeshStandardMaterial({
        color: '#ffe690',
        emissive: '#f5b024',
        emissiveIntensity: 1.4,
        metalness: 0.95,
        roughness: 0.1,
      })
    );
    haloRing.position.set(0, 0.08, -0.18);
    head.add(haloRing);
  }

  // Grounded radial AO contact shadow disc (eliminates floating "Roblox toy" look!)
  const aoDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.52, 24),
    new THREE.MeshBasicMaterial({
      color: '#07050c',
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    })
  );
  aoDisc.rotation.x = -Math.PI / 2;
  aoDisc.position.y = 0.015;
  group.add(aoDisc);

  return { group, leftLeg, rightLeg, leftArm, rightArm, torsoGroup, halo, weaponMount };
}

export function animateCharacterWalk(handle: CharacterHandle, t: number, speedRatio: number) {
  const amp = Math.min(1, speedRatio) * 0.65;
  const freq = speedRatio > 0.7 ? 11.5 : 8.5;
  const swing = Math.sin(t * freq) * amp;

  handle.leftLeg.rotation.x = swing;
  handle.rightLeg.rotation.x = -swing;
  handle.leftArm.rotation.x = -swing * 0.75;
  handle.rightArm.rotation.x = swing * 0.75;
  handle.torsoGroup.position.y = 0.88 + Math.abs(Math.cos(t * freq)) * amp * 0.045;

  if (handle.halo) {
    handle.halo.rotation.z = t * 0.9;
    handle.halo.position.y = 0.72 + Math.sin(t * 2.2) * 0.04;
  }
}
