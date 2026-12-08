export interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface MapPOI {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  color: string;
  x: number;
  z: number;
  spawnX: number;
  spawnZ: number;
  icon: 'tower' | 'boutique' | 'casino' | 'mart' | 'fountain' | 'car' | 'npc';
  modal?: 'boutique' | 'casino' | 'mart' | 'tower';
}

export const WORLD_BOUNDS = {
  minX: -66,
  maxX: 66,
  minZ: -64,
  maxZ: 56,
};

export const BUILDING_COLLIDERS: AABB[] = [
  // Monumental Battle Tower Base
  { minX: -16, maxX: 16, minZ: -62, maxZ: -39 },
  // La Boutique (West Boulevard)
  { minX: -50, maxX: -30, minZ: -21, maxZ: 2 },
  // El Dorado Grand Casino (East Boulevard)
  { minX: 30, maxX: 52, minZ: -23, maxZ: 5 },
  // Aurum Vice Mart (North-West)
  { minX: -48, maxX: -27, minZ: -44, maxZ: -26 },
  // Caffe Aurelia / Luxury Tower (North-East)
  { minX: 28, maxX: 49, minZ: -45, maxZ: -26 },
  // Background / flanking condos & shops (South-West & South-East)
  { minX: -52, maxX: -31, minZ: 12, maxZ: 34 },
  { minX: 31, maxX: 53, minZ: 14, maxZ: 36 },
  // Central Golden Fountain
  { minX: -5.4, maxX: 5.4, minZ: -5.4, maxZ: 5.4 },
];

export const MAP_POIS: MapPOI[] = [
  {
    id: 'tower',
    label: 'The Battle Tower',
    shortLabel: 'TOWER',
    description: '10-floor gilded skyscraper arena guarded by Senior (L) and crowned by THE OWNER’s echo.',
    color: '#ffd86b',
    x: 0,
    z: -48,
    spawnX: 0,
    spawnZ: -30,
    icon: 'tower',
    modal: 'tower',
  },
  {
    id: 'boutique',
    label: 'La Boutique',
    shortLabel: 'BOUTIQUE',
    description: 'Radiance’s haute-couture salon. Bespoke blazers, tailcoats, top hats & 5 T-Shirts.',
    color: '#f4cf6a',
    x: -36,
    z: -10,
    spawnX: -24,
    spawnZ: -10,
    icon: 'boutique',
    modal: 'boutique',
  },
  {
    id: 'casino',
    label: 'El Dorado Grand Casino',
    shortLabel: 'CASINO',
    description: 'High-stakes Golden Crown Slots, Vice Blackjack, and High-Roller Roulette.',
    color: '#f43f5e',
    x: 36,
    z: -10,
    spawnX: 23,
    spawnZ: -10,
    icon: 'casino',
    modal: 'casino',
  },
  {
    id: 'mart',
    label: 'Aurum Vice Mart',
    shortLabel: 'MART',
    description: 'Potions, Solar XP Shards, Overdrive Amps & rare mythic Vices to adopt.',
    color: '#52e594',
    x: -35,
    z: -34,
    spawnX: -22,
    spawnZ: -26,
    icon: 'mart',
    modal: 'mart',
  },
  {
    id: 'fountain',
    label: 'Golden Sun Fountain',
    shortLabel: 'PLAZA',
    description: 'Heart of the City of Gold. Touch the gilded waters to heal your entire squad free.',
    color: '#38e8ff',
    x: 0,
    z: 0,
    spawnX: 0,
    spawnZ: 9,
    icon: 'fountain',
  },
  {
    id: 'promenade',
    label: 'Sunset Marina Strip',
    shortLabel: 'MARINA',
    description: 'Oceanfront palm boulevard lined with drivable luxury matte-gold supercars.',
    color: '#fb923c',
    x: 0,
    z: 36,
    spawnX: 0,
    spawnZ: 28,
    icon: 'car',
  },
];

export const SUPERCAR_SPAWNS: { x: number; z: number; yaw: number; color: string; accent: string; name: string }[] = [
  { x: 16, z: 22, yaw: -Math.PI / 2, color: '#c49d45', accent: '#121016', name: 'Aurelia V12 Matte Gold' },
  { x: 18, z: 12, yaw: 0.25, color: '#181720', accent: '#f4cf6a', name: "Carr's Carbon GT" },
  { x: -16, z: 24, yaw: Math.PI / 2, color: '#e6dfd0', accent: '#d9a132', name: 'Riviera Pearl Spyder' },
];

export function getDistrictName(x: number, z: number): string {
  if (z < -27 && Math.abs(x) < 22) return 'BATTLE TOWER PLAZA';
  if (x < -17 && z > -24 && z < 8) return 'LA BOUTIQUE PROMENADE';
  if (x > 17 && z > -24 && z < 10) return 'EL DORADO CASINO ROW';
  if (x < -17 && z <= -24) return 'AURUM MART QUARTER';
  if (x > 17 && z <= -24) return 'CAFFÈ AURELIA TERRACE';
  if (z > 28) return 'SUNSET MARINA BOARDWALK';
  if (Math.hypot(x, z) < 15) return 'GOLDEN SUN FOUNTAIN';
  return 'AURELIA BOULEVARD';
}
