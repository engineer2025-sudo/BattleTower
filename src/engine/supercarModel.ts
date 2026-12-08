import * as THREE from 'three';

export interface SupercarHandle {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  nitroFlames: THREE.Mesh[];
  bodyMat: THREE.MeshStandardMaterial;
  underglowMat: THREE.MeshBasicMaterial;
  setCustomColors: (paintHex: string, underglowHex: string) => void;
  name: string;
  speed: number;
  yaw: number;
}

export function buildSupercarModel(
  bodyHex = '#c49d45',
  accentHex = '#121016',
  name = 'Aurelia V12'
): SupercarHandle {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyHex,
    metalness: 0.88,
    roughness: 0.22,
  });

  const carbonMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    metalness: 0.55,
    roughness: 0.35,
  });

  const glassMat = new THREE.MeshStandardMaterial({
    color: '#0e1522',
    metalness: 0.96,
    roughness: 0.06,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#fff4d6',
    emissive: '#ffe0a3',
    emissiveIntensity: 1.85,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: '#e82542',
    emissive: '#cc1430',
    emissiveIntensity: 1.75,
  });

  const rimMat = new THREE.MeshStandardMaterial({
    color: '#c99c38',
    metalness: 0.88,
    roughness: 0.24,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: '#111114',
    roughness: 0.85,
  });

  // Lower splitter / chassis skirt
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.2, 4.65), carbonMat);
  skirt.position.set(0, 0.28, 0);
  skirt.castShadow = true;
  group.add(skirt);

  // Main wide sculpted wedge body
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.44, 4.4), bodyMat);
  chassis.position.set(0, 0.54, -0.02);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);

  // Sloped front hood nose
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.24, 1.55), bodyMat);
  nose.position.set(0, 0.52, 1.62);
  nose.rotation.x = 0.18;
  group.add(nose);

  // Muscular fender arches
  [-0.96, 0.96].forEach((fx) => {
    const sideIntake = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 1.35), carbonMat);
    sideIntake.position.set(fx, 0.54, -0.2);
    group.add(sideIntake);
  });

  // Sleek tapered cockpit canopy
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.44, 1.95), glassMat);
  cabin.position.set(0, 0.92, -0.08);
  group.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 1.25), bodyMat);
  roof.position.set(0, 1.13, -0.22);
  group.add(roof);

  // Rear engine louvers
  const louver = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.16, 1.2), carbonMat);
  louver.position.set(0, 0.82, -1.42);
  louver.rotation.x = -0.14;
  group.add(louver);

  // Floating GT wing spoiler
  const wing = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.06, 0.34), carbonMat);
  wing.position.set(0, 1.06, -2.04);
  wing.rotation.x = 0.08;
  group.add(wing);
  [-0.58, 0.58].forEach((sx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.16), bodyMat);
    strut.position.set(sx, 0.9, -2.0);
    group.add(strut);
  });

  // Signature Y-style LED headlights (inspired by hero art!)
  [-0.74, 0.74].forEach((hx) => {
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.045, 0.08), headlightMat);
    bar1.position.set(hx, 0.54, 2.26);
    bar1.rotation.z = hx > 0 ? 0.36 : -0.36;
    group.add(bar1);
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.08), headlightMat);
    bar2.position.set(hx * 0.88, 0.44, 2.28);
    bar2.rotation.z = hx > 0 ? -0.3 : 0.3;
    group.add(bar2);
  });

  // Wraparound crimson rear LED bar
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.075, 0.08), taillightMat);
  tailBar.position.set(0, 0.68, -2.22);
  group.add(tailBar);

  // Twin V12 exhaust pipes & glowing nitro flame cones (activated when holding Shift!)
  const nitroFlames: THREE.Mesh[] = [];
  const flameOuterMat = new THREE.MeshBasicMaterial({
    color: '#38e8ff',
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  [-0.44, 0.44].forEach((ex) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.24, 10), rimMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, 0.34, -2.32);
    group.add(pipe);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.35, 8), flameOuterMat);
    flame.rotation.x = -Math.PI / 2;
    flame.position.set(ex, 0.34, -3.02);
    flame.visible = false;
    group.add(flame);
    nitroFlames.push(flame);
  });

  // Warm subtle golden underglow plane (customizable via AurumOS Phone Garage!)
  const underglowMat = new THREE.MeshBasicMaterial({
    color: '#ffbe44',
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const underglow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.75, 5.25),
    underglowMat
  );
  underglow.rotation.x = -Math.PI / 2;
  underglow.position.y = 0.03;
  group.add(underglow);

  // Volumetric forward LED headlight wash on wet asphalt
  const beamMat = new THREE.MeshBasicMaterial({
    color: '#fff1cc',
    transparent: true,
    opacity: 0.11,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  [-0.68, 0.68].forEach((bx) => {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 5.8), beamMat);
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(bx, 0.04, 5.15);
    group.add(beam);
  });

  // 4 Gold-spoke luxury wheels
  const wheelCoords: [number, number][] = [
    [-1.02, 1.38],
    [1.02, 1.38],
    [-1.02, -1.36],
    [1.02, -1.36],
  ];
  wheelCoords.forEach(([wx, wz]) => {
    const wp = new THREE.Group();
    wp.position.set(wx, 0.36, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.3, 18), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wp.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.315, 10), rimMat);
    rim.rotation.z = Math.PI / 2;
    wp.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.325, 8), carbonMat);
    hub.rotation.z = Math.PI / 2;
    wp.add(hub);
    group.add(wp);
    wheels.push(wp);
  });

  const setCustomColors = (paintHex: string, underglowHex: string) => {
    bodyMat.color.set(paintHex);
    if (underglowHex === '#000000') {
      underglowMat.opacity = 0;
    } else {
      underglowMat.color.set(underglowHex);
      underglowMat.opacity = 0.28;
    }
  };

  return { group, wheels, nitroFlames, bodyMat, underglowMat, setCustomColors, name, speed: 0, yaw: 0 };
}
