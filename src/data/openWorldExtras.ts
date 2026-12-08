import type {
  BattleDimensionId,
  CombatDistance,
  NpcId,
  ViceId,
} from '../types/game';

export interface CollectibleStash {
  id: string;
  name: string;
  district: string;
  x: number;
  z: number;
  rewardAurels: number;
  bonusItemId?: string;
}

export interface StuntRamp {
  id: string;
  name: string;
  x: number;
  z: number;
  yaw: number; // Direction car travels UP the ramp (+Z local)
  width: number;
  length: number;
  launchPower: number;
  color: string;
}

export interface WildRift {
  id: string;
  name: string;
  district: string;
  dimension: BattleDimensionId;
  x: number;
  z: number;
  color: string;
  levelMin: number;
  levelMax: number;
  pool: ViceId[];
}

export interface BattleDimensionDef {
  id: BattleDimensionId;
  name: string;
  subtitle: string;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  rimColor: string;
  ringColor: string;
  atkMult: number;
  defMult: number;
  energyGainBonus: number;
  ruleTag: string;
}

export interface DailyContractDef {
  id: string;
  title: string;
  issuerNpcId: NpcId;
  issuerName: string;
  description: string;
  target: number;
  rewardAurels: number;
  rewardItemId?: string;
  rewardItemQty?: number;
  metric:
    | 'battlesWon'
    | 'riftsCleared'
    | 'completedStunts'
    | 'stashesCollected'
    | 'racesCompleted'
    | 'casinoWins'
    | 'dexCaught';
}

/** 12 Collectible Golden Aurel Vault Crates (all verified outside building colliders). */
export const WORLD_STASHES: CollectibleStash[] = [
  { id: 'stash-tower-west', name: 'Spire West Cache', district: 'Battle Tower Plaza', x: -21, z: -48, rewardAurels: 650_000, bonusItemId: 'ancient-shard' },
  { id: 'stash-tower-east', name: 'Spire East Cache', district: 'Battle Tower Plaza', x: 21, z: -48, rewardAurels: 260 },
  { id: 'stash-north-alley', name: 'Penthouse Rear Bullion', district: 'Aurum Quarter', x: -56, z: -40, rewardAurels: 750_000, bonusItemId: 'aurel-orb' },
  { id: 'stash-ne-terrace', name: 'Aurelia Rooftop Drop', district: 'Caffè Aurelia Terrace', x: 56, z: -36, rewardAurels: 750_000, bonusItemId: 'ancient-shard' },
  { id: 'stash-boutique-lane', name: 'Couture Backstreet Case', district: 'La Boutique Row', x: -56, z: -10, rewardAurels: 250 },
  { id: 'stash-casino-vault', name: 'High-Roller Drop Box', district: 'El Dorado Plaza', x: 57, z: -8, rewardAurels: 800_000, bonusItemId: 'gold-elixir' },
  { id: 'stash-west-pass', name: 'Palm Alley Trunk', district: 'La Boutique Row', x: -42, z: 7, rewardAurels: 600_000, bonusItemId: 'aurel-orb' },
  { id: 'stash-east-pass', name: 'Velvet Arcade Trunk', district: 'El Dorado Plaza', x: 42, z: 9, rewardAurels: 240 },
  { id: 'stash-sw-corner', name: 'Riviera West Stash', district: 'Sunset Marina', x: -58, z: 24, rewardAurels: 700_000, bonusItemId: 'solar-shard' },
  { id: 'stash-se-corner', name: 'Harbor East Stash', district: 'Sunset Marina', x: 58, z: 26, rewardAurels: 700_000, bonusItemId: 'aurel-orb' },
  { id: 'stash-marina-west', name: 'Boardwalk Pier Gold', district: 'Sunset Marina', x: -24, z: 46, rewardAurels: 300 },
  { id: 'stash-marina-east', name: 'Yacht Slip Bullion', district: 'Sunset Marina', x: 26, z: 46, rewardAurels: 875_000, bonusItemId: 'sovereign-orb' },
];

/** 4 Neon Stunt Jump Ramps on clear boulevard straights. */
export const STUNT_RAMPS: StuntRamp[] = [
  { id: 'ramp-west-blvd', name: 'Boutique Sky-Launch', x: -13.5, z: 10, yaw: Math.PI, width: 4.8, length: 6.8, launchPower: 13.5, color: '#38e8ff' },
  { id: 'ramp-east-blvd', name: 'El Dorado Apex Jump', x: 13.5, z: -14, yaw: 0, width: 4.8, length: 6.8, launchPower: 13.5, color: '#f43f5e' },
  { id: 'ramp-marina-strip', name: 'Marina Sunset Leap', x: -2, z: 34.5, yaw: Math.PI / 2, width: 5.2, length: 7.4, launchPower: 15.0, color: '#ffd86b' },
  { id: 'ramp-tower-approach', name: 'Sovereign Spire Boost', x: 0, z: -22, yaw: 0, width: 5.0, length: 6.6, launchPower: 14.2, color: '#c084fc' },
];

/** 6 Shimmering Dimensional Battle Rifts spanning all 6 Core Vices & all 23 Real-Time Fakémon! */
export const WILD_RIFTS: WildRift[] = [
  {
    id: 'rift-marina-west',
    name: 'Beginner’s Neon Rift',
    district: 'Sunset Marina West',
    dimension: 'sky_deck',
    x: -14,
    z: 44,
    color: '#38e8ff',
    levelMin: 4,
    levelMax: 18,
    pool: ['taybel', 'noob', 'amongus', 'beginner', 'frugue'],
  },
  {
    id: 'rift-boutique-garden',
    name: 'Emerald Flora Rift',
    district: 'West Promenade',
    dimension: 'ancient_sanctuary',
    x: -23,
    z: 8,
    color: '#4ade80',
    levelMin: 12,
    levelMax: 32,
    pool: ['chillmantis', 'ritrockol', 'valididdly', 'wingz07'],
  },
  {
    id: 'rift-casino-alley',
    name: 'Crimson Edge Rift',
    district: 'El Dorado South',
    dimension: 'crimson_rift',
    x: 24,
    z: 10,
    color: '#fb7185',
    levelMin: 22,
    levelMax: 48,
    pool: ['fangborn', 'discaled', 'virex', 'raikitsu'],
  },
  {
    id: 'rift-mart-biosphere',
    name: 'Abyssal Mirror Rift',
    district: 'Golden Mart Quarter',
    dimension: 'abyssal_mirror',
    x: -21,
    z: -35,
    color: '#60a5fa',
    levelMin: 30,
    levelMax: 60,
    pool: ['magistreel', 'viscosythe', 'sed', 'egnever', 'frugue'],
  },
  {
    id: 'rift-caffe-terrace',
    name: 'Chromatic Spire Rift',
    district: 'Sunset Terrace',
    dimension: 'solar_sanctum',
    x: 22,
    z: -36,
    color: '#fbbf24',
    levelMin: 48,
    levelMax: 78,
    pool: ['draghastor', 'chromatic', 'isor', 'discaled'],
  },
  {
    id: 'rift-apex-pier',
    name: 'Apex Sovereign Rift',
    district: 'Outer North-East Alley',
    dimension: 'crimson_rift',
    x: 56,
    z: 42,
    color: '#c084fc',
    levelMin: 68,
    levelMax: 96,
    pool: ['videochairaquazaex', 'dayrazaqaz', 'calyrexhollow', 'draghastor', 'chromatic'],
  },
];

/** 5 Canonical Battle T.O.W.E.R. Arena Dimensions (tied to the Final Exam Extra Rules!). */
export const BATTLE_DIMENSIONS: Record<BattleDimensionId, BattleDimensionDef> = {
  sky_deck: {
    id: 'sky_deck',
    name: 'City Sky-Deck',
    subtitle: 'Standard Penthouse Dimension',
    skyTop: '#140f33',
    skyMid: '#732e6b',
    skyHorizon: '#f27a57',
    rimColor: '#38e8ff',
    ringColor: '#f4cf6a',
    atkMult: 1.0,
    defMult: 1.0,
    energyGainBonus: 0,
    ruleTag: 'Balanced Stats · +0% Modifier',
  },
  crimson_rift: {
    id: 'crimson_rift',
    name: 'Crimson Rift',
    subtitle: 'Hyper-Offensive Dimension',
    skyTop: '#1b050d',
    skyMid: '#6b1228',
    skyHorizon: '#ff4858',
    rimColor: '#ff3355',
    ringColor: '#ff7043',
    atkMult: 1.14,
    defMult: 0.94,
    energyGainBonus: 5,
    ruleTag: '+14% ATK · -6% DEF · +5 EN/turn',
  },
  ancient_sanctuary: {
    id: 'ancient_sanctuary',
    name: 'Ancient Sanctuary',
    subtitle: 'Fortified Relic Dimension',
    skyTop: '#061a16',
    skyMid: '#124a3c',
    skyHorizon: '#4ade80',
    rimColor: '#52e594',
    ringColor: '#ffd86b',
    atkMult: 0.96,
    defMult: 1.16,
    energyGainBonus: 4,
    ruleTag: '+16% DEF · -4% ATK · +4 EN/turn',
  },
  abyssal_mirror: {
    id: 'abyssal_mirror',
    name: 'Abyssal Mirror',
    subtitle: 'High-Energy Astral Dimension',
    skyTop: '#040b1f',
    skyMid: '#152c6b',
    skyHorizon: '#38bdf8',
    rimColor: '#60a5fa',
    ringColor: '#a78bfa',
    atkMult: 1.04,
    defMult: 1.04,
    energyGainBonus: 12,
    ruleTag: '+12 Bonus Energy / Turn · +4% All',
  },
  solar_sanctum: {
    id: 'solar_sanctum',
    name: 'Solar Sanctum',
    subtitle: 'Golden-Hour Sovereign Realm',
    skyTop: '#1f1203',
    skyMid: '#7c4308',
    skyHorizon: '#fde047',
    rimColor: '#ffcf40',
    ringColor: '#ffffff',
    atkMult: 1.1,
    defMult: 1.08,
    energyGainBonus: 6,
    ruleTag: '+10% ATK · +8% DEF · Golden Surge',
  },
};

export const DISTANCE_META: Record<
  CombatDistance,
  { label: string; shortLabel: string; meters: string; hint: string; color: string }
> = {
  close: {
    label: 'CLOSE RANGE',
    shortLabel: 'CLOSE',
    meters: '2–5m',
    hint: 'Close weapons +18% dmg · Long weapons -12%',
    color: '#fb7185',
  },
  mid: {
    label: 'MID RANGE',
    shortLabel: 'MID',
    meters: '8–16m',
    hint: 'Mid weapons +15% dmg · Balanced evasion',
    color: '#fbbf24',
  },
  far: {
    label: 'LONG RANGE',
    shortLabel: 'FAR',
    meters: '22–40m',
    hint: 'Long weapons +20% dmg & +6% dodge · Close -14%',
    color: '#38e8ff',
  },
};

/** Computes canonical Distance × Weapon Range damage multiplier (mirrors UE5 DimensionDistanceRules.h). */
export function getDistanceWeaponMultiplier(
  distance: CombatDistance,
  weaponRange?: 'Close' | 'Mid' | 'Long'
): number {
  if (!weaponRange) return 1.0;
  if (distance === 'close') {
    if (weaponRange === 'Close') return 1.18;
    if (weaponRange === 'Mid') return 1.02;
    return 0.88;
  }
  if (distance === 'mid') {
    if (weaponRange === 'Mid') return 1.15;
    return 1.0;
  }
  // far
  if (weaponRange === 'Long') return 1.2;
  if (weaponRange === 'Mid') return 1.04;
  return 0.86;
}

export const GARAGE_PAINTS: { name: string; hex: string; price: number }[] = [
  { name: 'Matte 24K Gold', hex: '#c49d45', price: 0 },
  { name: 'Stealth Carbon Black', hex: '#17171f', price: 240_000 },
  { name: 'Riviera Pearl White', hex: '#eae4d5', price: 240_000 },
  { name: 'El Dorado Crimson', hex: '#b91c3a', price: 320_000 },
  { name: 'Solaris Sunset Orange', hex: '#ea580c', price: 340_000 },
  { name: 'Vice Neon Cyan', hex: '#0891b2', price: 380_000 },
  { name: 'Anika Chaos Magenta', hex: '#db2777', price: 420_000 },
  { name: 'Lord Context Emerald', hex: '#047857', price: 420_000 },
];

export const GARAGE_UNDERGLOWS: { name: string; hex: string; price: number }[] = [
  { name: 'Sovereign Gold', hex: '#ffd86b', price: 0 },
  { name: 'Electric Cyan', hex: '#38e8ff', price: 180_000 },
  { name: 'Anika Neon Rose', hex: '#ec4899', price: 180_000 },
  { name: 'Context Emerald', hex: '#34d399', price: 200_000 },
  { name: 'Astral Violet', hex: '#c084fc', price: 220_000 },
  { name: 'Pure Xenon', hex: '#ffffff', price: 240_000 },
  { name: 'Stealth Off', hex: '#000000', price: 0 },
];

export const GARAGE_UPGRADE_COSTS = {
  2: 650_000,
  3: 1_450_000,
} as const;

/** Repeatable / milestone Daily Contracts issued strictly by the 7 user-given characters. */
export const DAILY_CONTRACTS: DailyContractDef[] = [
  {
    id: 'contract-carr-stunt',
    title: 'Airborne on the Strip',
    issuerNpcId: 'carr',
    issuerName: 'Carr',
    description: 'Launch a supercar off 2 Neon Stunt Jump Ramps anywhere in the City of Gold.',
    target: 2,
    rewardAurels: 1_500_000,
    rewardItemId: 'overdrive-amp',
    rewardItemQty: 1,
    metric: 'completedStunts',
  },
  {
    id: 'contract-carr-race',
    title: 'Boulevard Time Trial',
    issuerNpcId: 'carr',
    issuerName: 'Carr',
    description: 'Finish at least 1 official 12-checkpoint Street Race.',
    target: 1,
    rewardAurels: 2_000_000,
    metric: 'racesCompleted',
  },
  {
    id: 'contract-context-rift',
    title: 'Rift Containment Sweep',
    issuerNpcId: 'lord_context',
    issuerName: 'Lord Context (L)',
    description: 'Clear 2 shimmering Wild Fakémon Dimensional Rifts (footnotes mandatory).',
    target: 2,
    rewardAurels: 2_400_000,
    rewardItemId: 'sovereign-orb',
    rewardItemQty: 2,
    metric: 'riftsCleared',
  },
  {
    id: 'contract-context-dex',
    title: 'Living T.O.W.E.R. Catalog',
    issuerNpcId: 'lord_context',
    issuerName: 'Lord Context (L)',
    description: 'Register 4 distinct canonical Real-Time Fakémon in your Dex (adopt or catch!).',
    target: 4,
    rewardAurels: 3_500_000,
    rewardItemId: 'ascendancy-stone',
    rewardItemQty: 1,
    metric: 'dexCaught',
  },
  {
    id: 'contract-radiance-stashes',
    title: '24K Stash Recovery',
    issuerNpcId: 'radiance',
    issuerName: 'Radiance',
    description: 'Recover 5 Golden Pokédollar Vault Crates tucked around the metropolis.',
    target: 5,
    rewardAurels: 2_800_000,
    rewardItemId: 'ancient-shard',
    rewardItemQty: 2,
    metric: 'stashesCollected',
  },
  {
    id: 'contract-fabian-all-stashes',
    title: 'Master of Hyperinflation',
    issuerNpcId: 'fabian',
    issuerName: 'Gentleman Fabian',
    description: 'Collect all 12 Golden Vault Crates (almost enough for half a stick of RAM!).',
    target: 12,
    rewardAurels: 8_500_000,
    rewardItemId: 'sovereign-catalyst',
    rewardItemQty: 1,
    metric: 'stashesCollected',
  },
  {
    id: 'contract-fabian-casino',
    title: 'Velvet Streak',
    issuerNpcId: 'fabian',
    issuerName: 'Gentleman Fabian',
    description: 'Cash 3 winning spins or hands inside El Dorado Grand Casino.',
    target: 3,
    rewardAurels: 2_200_000,
    metric: 'casinoWins',
  },
  {
    id: 'contract-senior-battles',
    title: 'Senior’s Conditioning Exam',
    issuerNpcId: 'senior',
    issuerName: 'Senior (L)',
    description: 'Win 5 total battles across the Tower, City rivals, or Wild Rifts.',
    target: 5,
    rewardAurels: 4_500_000,
    rewardItemId: 'anti-anika-patch',
    rewardItemQty: 2,
    metric: 'battlesWon',
  },
];

/** Calculates Pokémon-style capture chance inside Wild Dimensional Rifts (mirrors UE5). */
export function calculateCaptureChance(
  enemyCurrentHp: number,
  enemyMaxHp: number,
  orbPower: number, // 1.0 = Aurel Orb, 1.85 = Sovereign Orb
  luckStat: number  // 1-100
): number {
  const hpRatio = Math.max(0, Math.min(1, enemyCurrentHp / Math.max(1, enemyMaxHp)));
  const missingFactor = 1.0 - hpRatio * 0.78; // 0.22 at full HP -> 1.0 at ~0 HP
  const luckBonus = (luckStat / 100) * 0.14;
  return Math.max(0.12, Math.min(0.96, 0.24 * orbPower * missingFactor + luckBonus + (hpRatio < 0.25 ? 0.18 : 0)));
}
