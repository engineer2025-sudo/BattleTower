import type {
  FakemonId,
  PokemonType,
  TowerClassDefinition,
  TowerClassId,
  ViceElement,
  ViceEvolutionTier,
  ViceSpecies,
  WeaponDefinition,
  WeaponId,
} from '../types/game';

/**
 * OFFICIAL BATTLE T.O.W.E.R. CANON DATABASE
 * Sourced directly from the user's Assessment I & Final Exam Study Guides.
 * Zero unrequested Fakémon or characters added.
 */

export const TOWER_POKEDEX_FACTS = {
  startingLives: 3,
  banLevelThreshold: 0, // Below 1 (level 0) => BANNED!
  totalPokedex: 1025,
  totalLegendaries: 94,
  totalMythicals: 23,
  allLegendariesAreMythicals: false, // Garrett is WRONG (N)!
  maxAcesAllowed: 1,
  baseStabMultiplier: 1.5,
  aceExtraStabMultiplier: 1.5, // Total Ace STAB = 1.5 x 1.5 = 2.25x!
  fakemonVsConceptualNote:
    'Fakémon exist directly in Real-Time Battle T.O.W.E.R., whereas Conceptual Fakémon are unimplemented design concepts not active in real-time play.',
};

export const POKEMON_TYPES: { name: PokemonType; color: string; bg: string }[] = [
  { name: 'Normal', color: '#d4d4c7', bg: 'rgba(168,167,122,0.2)' },
  { name: 'Fire', color: '#ff9248', bg: 'rgba(238,129,48,0.22)' },
  { name: 'Water', color: '#6390f0', bg: 'rgba(99,144,240,0.22)' },
  { name: 'Electric', color: '#f7d02c', bg: 'rgba(247,208,44,0.22)' },
  { name: 'Grass', color: '#7ac74c', bg: 'rgba(122,199,76,0.22)' },
  { name: 'Ice', color: '#96d9d6', bg: 'rgba(150,217,214,0.22)' },
  { name: 'Fighting', color: '#e0534d', bg: 'rgba(194,46,40,0.22)' },
  { name: 'Poison', color: '#c86ac6', bg: 'rgba(163,62,161,0.22)' },
  { name: 'Ground', color: '#e2bf65', bg: 'rgba(226,191,101,0.22)' },
  { name: 'Flying', color: '#a98ff3', bg: 'rgba(169,143,243,0.22)' },
  { name: 'Psychic', color: '#f95587', bg: 'rgba(249,85,135,0.22)' },
  { name: 'Bug', color: '#a6b91a', bg: 'rgba(166,185,26,0.22)' },
  { name: 'Rock', color: '#c8b458', bg: 'rgba(182,161,54,0.22)' },
  { name: 'Ghost', color: '#9d7cc7', bg: 'rgba(115,87,151,0.24)' },
  { name: 'Dragon', color: '#8f63ff', bg: 'rgba(111,53,252,0.24)' },
  { name: 'Dark', color: '#a68c76', bg: 'rgba(112,87,70,0.26)' },
  { name: 'Steel', color: '#b7b7ce', bg: 'rgba(183,183,206,0.22)' },
  { name: 'Fairy', color: '#f4a5c7', bg: 'rgba(214,133,173,0.22)' },
];

export const EXTRA_RULE_TOPICS = [
  {
    title: 'Lives & Level-0 Ban Law',
    text: 'Every player starts incipiently with 3 Lives. Losing all lives (0 left) OR dropping below Level 1 (reaching Level 0) results in an official Battle T.O.W.E.R. BAN.',
  },
  {
    title: 'Single-Ace Sovereignty',
    text: 'Basic rules of the Ace class strictly forbid holding more than one Ace at a time. Your sole Ace can enter LOCKED-IN state with omni-boosts & stacked 1.5× S.T.A.B. (2.25× total).',
  },
  {
    title: 'Legendaries vs Mythicals',
    text: '94 Legendary Pokémon and 23 Mythical Pokémon exist within the 1,025-entry Pokédex. Legendaries are NOT all Mythicals (sorry, Garrett!).',
  },
  {
    title: 'Ultra Beasts & Pseudo-Legendaries',
    text: 'Extra-dimensional Ultra Beasts and 600-BST Pseudo-Legendaries follow special tournament tier caps separate from Mythicals and Real-Time Fakémon.',
  },
  {
    title: 'Dimensions & Distance',
    text: 'Battle T.O.W.E.R. encounters scale across Dimensions (City of Gold, Penthouse Arena, Walk-In Sanctums) and Weapon Range (Close / Mid / Long Distance).',
  },
  {
    title: 'Secret Stats',
    text: 'Beyond HP/ATK/DEF/SPD, hidden modifiers govern Critical-Hit Rate, Tough-Out survival at 1 HP, Dodge Chance, Move Accuracy, and stacked S.T.A.B.',
  },
];

// Exact "*Extra" topic list from the pasted official Study Guide — do not trim or reorder.
export const EXTRA_STUDY_TOPICS = [
  'Ultra Beasts',
  'Pseudo-Legendaries',
  'Mythicals',
  'Fakémon',
  'Legendaries',
  'Classes',
  'Weapons',
  'Dimensions',
  'Distance',
  'Secret Stats',
] as const;

// Red-highlight notice printed at the bottom of the official Study Guide. The pasted plain text
// lost which lines were literally red, so the whole guide is treated as highlighted-important.
export const STUDY_GUIDE_IMPORTANCE_NOTE = 'THE RED HIGHLIGHTED ABOVE IS VERY IMPORTANT.';

// === ALL 6 CANONICAL BATTLE T.O.W.E.R. CLASSES ===
export const TOWER_CLASSES: Record<TowerClassId, TowerClassDefinition> = {
  ace: {
    id: 'ace',
    name: 'Ace',
    shortCode: 'ACE',
    accentColor: '#ffd86b',
    requiredItemLabel: 'NONE (Free Voluntary Class)',
    requiredItemId: null,
    requiredItemQty: 0,
    maxAces: 1,
    summary:
      'Voluntarily bond with ONE designated Ace Pokémon/Fakémon. Enters LOCKED-IN state granting an omni-boost plus elevated crit rate, toughing-out fatal hits at 1 HP, dodge chance, accuracy, and an extra 1.5× S.T.A.B. multiplier on top of base S.T.A.B. (2.25× total).',
    passiveLabel: 'LOCKED-IN · 1 Ace Max · 2.25× Stacked S.T.A.B. · Tough-Out · +Dodge/+Crit/+Acc',
    pros: [
      'Zero item cost to switch into Ace',
      'Extra 1.5× S.T.A.B. stacked atop standard 1.5× S.T.A.B. (2.25×)',
      'LOCKED-IN omni-boost (+18% ATK/DEF/SPD) & 1-HP fatal tough-out',
      'Boosted crit rate (28%), dodge chance (16%), and +10% accuracy',
    ],
    cons: [
      'Strictly limited to ONE Ace at a time (cannot have multiple Aces)',
      'If your lone Ace faints, non-Ace squadmates receive no LOCKED-IN buff',
    ],
    progressionNote: 'Unlocked from day one. Assign your 1 Ace below — switching transfers Ace status.',
  },
  necromancer: {
    id: 'necromancer',
    name: 'Necromancer',
    shortCode: 'NECRO',
    accentColor: '#c084fc',
    requiredItemLabel: 'Scythe',
    requiredItemId: 'class-scythe',
    requiredItemQty: 1,
    maxAces: 0,
    summary:
      'Channel spectral scythe energy to siphon life force from opponents on every strike in Battle T.O.W.E.R.',
    passiveLabel: 'Soul Siphon: Heal 18% of attack damage dealt',
    pros: ['Sustains HP through long Tower gauntlets', 'Synergizes with Scythe & Cursed Anchor'],
    cons: ['Requires acquiring the Scythe to switch', 'Cannot activate Ace LOCKED-IN'],
    progressionNote: 'Buy or earn the Scythe (₽750,000 in Vice Mart (Lord Context) / Class Hall).',
  },
  ancient_artist: {
    id: 'ancient_artist',
    name: 'Ancient-Artist',
    shortCode: 'ANCIENT',
    accentColor: '#f59e0b',
    requiredItemLabel: '5× Ancient Shards',
    requiredItemId: 'ancient-shard',
    requiredItemQty: 5,
    maxAces: 0,
    summary:
      'Master forbidden Ancient-Arts forged from five crystallized Ancient Shards, amplifying Special & Ultimate arts.',
    passiveLabel: 'Relic Mastery: +18% Special & Ultimate move damage, +10% DEF',
    pros: ['Devastating burst ultimates', 'Synergizes with Ancient-Switchblade & Ancient-Shield'],
    cons: ['Highest material requirement (5× Ancient Shards)', 'Relies on Energy buildup'],
    progressionNote: 'Collect 5× Ancient Shards (₽180,000 each in Vice Mart (Lord Context) or pass an Exam for bonus shards!).',
  },
  martial_artist: {
    id: 'martial_artist',
    name: 'Martial-Artist',
    shortCode: 'MARTIAL',
    accentColor: '#fb7185',
    requiredItemLabel: 'Scroll',
    requiredItemId: 'martial-scroll',
    requiredItemQty: 1,
    maxAces: 0,
    summary:
      'Disciplined close-quarters Martial-Arts unlocked by studying the Sacred Scroll — relentless tempo and rapid Energy generation.',
    passiveLabel: 'Iron Flow: +22% Basic Attack dmg & +10 extra Energy per basic hit',
    pros: ['Fastest Ultimate charge rate in the game', 'Great with Kunai, Shuriken & Greatsword'],
    cons: ['No passive healing or fatal tough-out', 'Close-range specialist'],
    progressionNote: 'Obtain the Scroll (₽600,000 in Vice Mart (Lord Context) / Class Hall).',
  },
  doctor: {
    id: 'doctor',
    name: 'Doctor',
    shortCode: 'DOC',
    accentColor: '#34d399',
    requiredItemLabel: 'Glowing Diamond',
    requiredItemId: 'glowing-diamond',
    requiredItemQty: 1,
    maxAces: 0,
    summary:
      'Precision field-medic discipline powered by the Glowing Diamond — superior healing output and end-of-turn recovery.',
    passiveLabel: 'Miracle Triage: +35% Healing & +6% Max HP regen each turn',
    pros: ['Safest class for preserving your 3 Lives', 'Synergizes with Doctor’s Knife & potions'],
    cons: ['Lower raw burst than Ace or Sharpshooter', 'Longer battles against defensive walls'],
    progressionNote: 'Acquire the Glowing Diamond (₽700,000 in Vice Mart (Lord Context) / Class Hall).',
  },
  sharpshooter: {
    id: 'sharpshooter',
    name: 'Sharpshooter',
    shortCode: 'SS',
    accentColor: '#38e8ff',
    requiredItemLabel: 'Infused Dark Arrow',
    requiredItemId: 'infused-dark-arrow',
    requiredItemQty: 1,
    maxAces: 0,
    summary:
      'Long-distance precision specialist (SS) unlocked via the Infused Dark Arrow — pierces enemy armor with lethal accuracy.',
    passiveLabel: 'Deadeye Pierce: +16% Crit Rate, +12% Accuracy, ignores 15% enemy DEF',
    pros: ['Shreds high-DEF bosses like Discaled & Floor 10', 'Synergizes with Pistol, AK-47 & Chanook'],
    cons: ['No defensive damage reduction', 'Relies on critical precision'],
    progressionNote: 'Acquire the Infused Dark Arrow (₽680,000 in Vice Mart (Lord Context) / Class Hall).',
  },
};

export const TOWER_CLASS_LIST: TowerClassDefinition[] = Object.values(TOWER_CLASSES);

// === ALL 17 PLAYER-ACCESSIBLE WEAPONS IN BATTLE T.O.W.E.R. ===
export const TOWER_WEAPONS: Record<WeaponId, WeaponDefinition> = {
  chanook: {
    id: 'chanook',
    name: 'Chanook',
    category: 'relic',
    price: 540_000,
    atkBonus: 12,
    defBonus: 4,
    spdBonus: 8,
    critBonus: 0.05,
    rangeTag: 'Mid',
    synergyClass: 'sharpshooter',
    description: 'Signature Battle T.O.W.E.R. high-velocity tactical launcher favored by veteran climbers.',
    accentColor: '#38e8ff',
  },
  pistol: {
    id: 'pistol',
    name: 'Pistol',
    category: 'firearm',
    price: 260_000,
    atkBonus: 7,
    defBonus: 0,
    spdBonus: 5,
    critBonus: 0.06,
    rangeTag: 'Mid',
    synergyClass: 'sharpshooter',
    description: 'Reliable sleek sidearm with quick draw speed and sharp critical accuracy.',
    accentColor: '#94a3b8',
  },
  knife: {
    id: 'knife',
    name: 'Knife',
    category: 'melee',
    price: 150_000,
    atkBonus: 5,
    defBonus: 0,
    spdBonus: 6,
    critBonus: 0.04,
    rangeTag: 'Close',
    synergyClass: 'martial_artist',
    description: 'Lightweight carbon-steel blade — fast entry weapon for Floor 1 challengers.',
    accentColor: '#cbd5e1',
  },
  switchblade: {
    id: 'switchblade',
    name: 'Switchblade',
    category: 'melee',
    price: 320_000,
    atkBonus: 9,
    defBonus: 0,
    spdBonus: 9,
    critBonus: 0.07,
    rangeTag: 'Close',
    synergyClass: 'martial_artist',
    description: 'Spring-loaded boulevard blade built for rapid close-range follow-ups.',
    accentColor: '#f4cf6a',
  },
  'ancient-switchblade': {
    id: 'ancient-switchblade',
    name: 'Ancient-Switchblade',
    category: 'relic',
    price: 18_000_000, // ≈ $1,800 USD in weak Pokédollars
    usdPrice: 1_800,
    priceNote: 'Ancient Series · ≈ $1,800 USD',
    isAncientSeries: true,
    atkBonus: 26,
    defBonus: 5,
    spdBonus: 16,
    critBonus: 0.12,
    rangeTag: 'Close',
    synergyClass: 'ancient_artist',
    description: 'Runed switchblade tempered with Ancient Shards — flickers between dimensions at pocket-knife speed.',
    accentColor: '#f59e0b',
  },
  'ancient-shards': {
    id: 'ancient-shards',
    name: 'Ancient Shards',
    category: 'thrown',
    price: 4_500_000, // ≈ $450 USD
    usdPrice: 450,
    priceNote: 'Ancient Series · ≈ $450 USD',
    isAncientSeries: true,
    atkBonus: 19,
    defBonus: 4,
    spdBonus: 18,
    critBonus: 0.11,
    rangeTag: 'Mid',
    synergyClass: 'ancient_artist',
    description:
      'Razor-sharp floating cluster of golden Ancient Shards that orbit your Vice and shred defenses.',
    accentColor: '#fbbf24',
  },
  'ancient-sword': {
    id: 'ancient-sword',
    name: 'Ancient Sword',
    category: 'relic',
    price: 85_000_000, // EXACT cost of 1 TB DDR5 ECC Server RAM ($8,500 USD × ₽10,000/USD)!
    usdPrice: 8_500,
    priceNote: '= Cost of 1 TB RAM ($8,500 USD)',
    isAncientSeries: true,
    atkBonus: 44,
    defBonus: 14,
    spdBonus: 14,
    critBonus: 0.16,
    rangeTag: 'Close',
    synergyClass: 'ancient_artist',
    description:
      'Priced at EXACTLY 1 TB of DDR5 ECC server RAM ($8,500 USD). Because Pokédollars are painfully weak ($1 = ₽10,000), that comes out to ₽85,000,000 ₽. Worth every gigabyte.',
    accentColor: '#ffdf6e',
  },
  'ancient-greatsword': {
    id: 'ancient-greatsword',
    name: 'Ancient Greatsword',
    category: 'relic',
    price: 125_000_000, // ≈ $12,500 USD
    usdPrice: 12_500,
    priceNote: 'Ancient Series · ≈ $12,500 USD (~1.47 TB RAM)',
    isAncientSeries: true,
    atkBonus: 58,
    defBonus: 22,
    spdBonus: -2,
    critBonus: 0.18,
    rangeTag: 'Close',
    synergyClass: 'ancient_artist',
    description:
      'Colossal obsidian-and-24K-gold relic claymore forged for absolute annihilation. Costs more than 1.4 TB of server RAM and breaks the Mart cash register.',
    accentColor: '#fde047',
  },
  'lava-sword': {
    id: 'lava-sword',
    name: 'Lava-Sword',
    category: 'melee',
    price: 2_400_000,
    atkBonus: 22,
    defBonus: 2,
    spdBonus: 3,
    critBonus: 0.06,
    rangeTag: 'Close',
    description: 'Molten obsidian broadblade radiating volcanic heat on every slash.',
    accentColor: '#ff6a2b',
  },
  'ancient-shield': {
    id: 'ancient-shield',
    name: 'Ancient-Shield',
    category: 'shield',
    price: 14_000_000,
    usdPrice: 1_400,
    priceNote: 'Ancient Series · ≈ $1,400 USD',
    isAncientSeries: true,
    atkBonus: 4,
    defBonus: 24,
    spdBonus: 0,
    critBonus: 0.02,
    rangeTag: 'Close',
    synergyClass: 'ancient_artist',
    description: 'Relic bastion etched with golden seals that heavily fortifies Defense.',
    accentColor: '#eab308',
  },
  'ak-47': {
    id: 'ak-47',
    name: 'AK-47',
    category: 'firearm',
    price: 1_850_000,
    atkBonus: 21,
    defBonus: 0,
    spdBonus: 4,
    critBonus: 0.08,
    rangeTag: 'Long',
    synergyClass: 'sharpshooter',
    description: 'Heavy full-auto assault platform delivering sustained long-distance pressure.',
    accentColor: '#f87171',
  },
  greatsword: {
    id: 'greatsword',
    name: 'Greatsword',
    category: 'melee',
    price: 1_200_000,
    atkBonus: 20,
    defBonus: 6,
    spdBonus: -2,
    critBonus: 0.05,
    rangeTag: 'Close',
    synergyClass: 'martial_artist',
    description: 'Massive two-handed gilded slab engineered for crushing high-impact blows.',
    accentColor: '#e5e7eb',
  },
  shuriken: {
    id: 'shuriken',
    name: 'Shuriken',
    category: 'thrown',
    price: 360_000,
    atkBonus: 9,
    defBonus: 0,
    spdBonus: 14,
    critBonus: 0.08,
    rangeTag: 'Mid',
    synergyClass: 'martial_artist',
    description: 'Precision four-point throwing stars balancing speed and rapid crit procs.',
    accentColor: '#60a5fa',
  },
  axe: {
    id: 'axe',
    name: 'Axe',
    category: 'melee',
    price: 440_000,
    atkBonus: 15,
    defBonus: 2,
    spdBonus: 0,
    critBonus: 0.05,
    rangeTag: 'Close',
    description: 'Heavy double-bevel war axe capable of cleaving armored opponents.',
    accentColor: '#d97706',
  },
  'cursed-anchor': {
    id: 'cursed-anchor',
    name: 'Cursed Anchor',
    category: 'relic',
    price: 2_800_000,
    atkBonus: 24,
    defBonus: 12,
    spdBonus: -4,
    critBonus: 0.04,
    rangeTag: 'Mid',
    synergyClass: 'necromancer',
    description: 'Dredged abyssal iron anchor bound in violet chains — immense brute weight.',
    accentColor: '#a855f7',
  },
  'doctors-knife': {
    id: 'doctors-knife',
    name: "Doctor's Knife",
    category: 'melee',
    price: 680_000,
    atkBonus: 11,
    defBonus: 4,
    spdBonus: 8,
    critBonus: 0.07,
    healBonus: 0.18,
    rangeTag: 'Close',
    synergyClass: 'doctor',
    description: 'Razor-sterile diamond-edged scalpel boosting healing potency (+18%).',
    accentColor: '#34d399',
  },
  scythe: {
    id: 'scythe',
    name: 'Scythe',
    category: 'relic',
    price: 2_600_000,
    atkBonus: 19,
    defBonus: 3,
    spdBonus: 7,
    critBonus: 0.1,
    rangeTag: 'Mid',
    synergyClass: 'necromancer',
    description: 'Crescent reaper scythe — iconic relic of the Necromancer class.',
    accentColor: '#c084fc',
  },
  depins: {
    id: 'depins',
    name: 'DEPINS',
    category: 'thrown',
    price: 920_000,
    atkBonus: 13,
    defBonus: 5,
    spdBonus: 11,
    critBonus: 0.09,
    rangeTag: 'Mid',
    description: 'Specialized Battle T.O.W.E.R. tactical needle pins disabling enemy poise.',
    accentColor: '#f472b6',
  },
  kunai: {
    id: 'kunai',
    name: 'Kunai',
    category: 'thrown',
    price: 390_000,
    atkBonus: 10,
    defBonus: 1,
    spdBonus: 13,
    critBonus: 0.08,
    rangeTag: 'Mid',
    synergyClass: 'martial_artist',
    description: 'Balanced ring-pommel shinobi kunai adaptable for melee or thrown strikes.',
    accentColor: '#fb7185',
  },
  isoluney: {
    id: 'isoluney',
    name: 'Isoluney',
    category: 'relic',
    price: 6_500_000,
    atkBonus: 23,
    defBonus: 9,
    spdBonus: 11,
    critBonus: 0.11,
    rangeTag: 'Long',
    synergyClass: 'ace',
    description: 'Mythic lunar-frost relic prized by Battle T.O.W.E.R. Apex champions.',
    accentColor: '#7dd3fc',
  },
};

export const TOWER_WEAPON_LIST: WeaponDefinition[] = Object.values(TOWER_WEAPONS);

export const ANCIENT_WEAPON_LIST: WeaponDefinition[] = TOWER_WEAPON_LIST.filter(
  (w) => w.isAncientSeries || w.id === 'ancient-shield'
);

export const ORIGINAL_17_WEAPON_IDS: WeaponId[] = [
  'chanook',
  'pistol',
  'knife',
  'switchblade',
  'ancient-switchblade',
  'lava-sword',
  'ancient-shield',
  'ak-47',
  'greatsword',
  'shuriken',
  'axe',
  'cursed-anchor',
  'doctors-knife',
  'scythe',
  'depins',
  'kunai',
  'isoluney',
];

// === HELPER TO BUILD 3-STAGE EVOLUTIONS FOR EVERY CANONICAL FAKÉMON ===
function makeFakemonEvos(name: string): [ViceEvolutionTier, ViceEvolutionTier, ViceEvolutionTier] {
  return [
    {
      stage: 1,
      formName: name,
      titleSuffix: 'Real-Time Form',
      unlockLevel: 1,
      statMultiplier: 1.0,
      scaleMultiplier: 1.0,
      ultimateBonus: 0,
      auraDescription: 'Standard Real-Time Battle T.O.W.E.R. form.',
    },
    {
      stage: 2,
      formName: `${name} Ascended`,
      titleSuffix: 'Ascended Form',
      unlockLevel: 30,
      stoneItemId: 'ascendancy-stone',
      statMultiplier: 1.22,
      scaleMultiplier: 1.12,
      ultimateBonus: 0.12,
      auraDescription: 'Unlocks sculpted 24K astrolabe halo ring & orbiting prism shards (+22% stats).',
    },
    {
      stage: 3,
      formName: `${name} Sovereign`,
      titleSuffix: 'Sovereign Apex',
      unlockLevel: 65,
      stoneItemId: 'sovereign-catalyst',
      statMultiplier: 1.48,
      scaleMultiplier: 1.24,
      ultimateBonus: 0.24,
      auraDescription: 'Unfurls twin celestial energy wings & floating royal crown (+48% stats, +24% Ult).',
    },
  ];
}

interface FakemonSeed {
  id: FakemonId;
  name: string;
  title: string;
  element: ViceElement;
  pokemonTypes: [PokemonType, PokemonType?];
  tier: 'Real-Time' | 'Mythic Real-Time' | 'Apex Real-Time';
  color: string;
  accentColor: string;
  emissiveColor: string;
  price: number;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  lore: string;
  m1: string;
  m2: string;
  m3: string;
  m4: string;
}

const FAKEMON_SEEDS: FakemonSeed[] = [
  {
    id: 'taybel',
    name: 'Taybel',
    title: 'Four-Legged Fortress',
    element: 'flora',
    pokemonTypes: ['Normal', 'Grass'],
    tier: 'Real-Time',
    color: '#9c6631',
    accentColor: '#f4cf6a',
    emissiveColor: '#d99b38',
    price: 420,
    hp: 108,
    atk: 88,
    def: 112,
    spd: 72,
    lore: 'An unshakeable animated banquet table from Real-Time Battle T.O.W.E.R. — flip it at your own peril.',
    m1: 'Table Flip',
    m2: 'Mahogany Slam',
    m3: 'Set the Table',
    m4: 'Grand Banquet Crash',
  },
  {
    id: 'noob',
    name: 'Noob',
    title: 'Blocky Legend',
    element: 'cyber',
    pokemonTypes: ['Normal', 'Fighting'],
    tier: 'Real-Time',
    color: '#2563eb',
    accentColor: '#facc15',
    emissiveColor: '#38bdf8',
    price: 400,
    hp: 96,
    atk: 95,
    def: 88,
    spd: 98,
    lore: 'Deceptively iconic yellow-blue-green blocky brawler who refuses to go down easily.',
    m1: 'Oof Strike',
    m2: 'Blox Barrage',
    m3: 'Respawn Grit',
    m4: 'Classic Brickstorm',
  },
  {
    id: 'ritrockol',
    name: 'Ritrockol',
    title: 'Ritual Monolith',
    element: 'steel',
    pokemonTypes: ['Rock', 'Psychic'],
    tier: 'Real-Time',
    color: '#78716c',
    accentColor: '#fbbf24',
    emissiveColor: '#f59e0b',
    price: 560,
    hp: 114,
    atk: 100,
    def: 118,
    spd: 62,
    lore: 'Craggy ritual stone etched with levitating gold runes that hum before impact.',
    m1: 'Rune Smash',
    m2: 'Tectonic Sigil',
    m3: 'Quarry Ward',
    m4: 'Monolith Cataclysm',
  },
  {
    id: 'amongus',
    name: 'Among Us',
    title: 'Suspect Crewmate',
    element: 'shadow',
    pokemonTypes: ['Dark', 'Steel'],
    tier: 'Real-Time',
    color: '#dc2626',
    accentColor: '#bae6fd',
    emissiveColor: '#ef4444',
    price: 520,
    hp: 94,
    atk: 108,
    def: 86,
    spd: 106,
    lore: 'Always spotted near a vent right before the lights cut out in Battle T.O.W.E.R.',
    m1: 'Vent Ambush',
    m2: 'Sabotage Pulse',
    m3: 'Alibi Shift',
    m4: 'Emergency Ejection',
  },
  {
    id: 'frugue',
    name: 'Frugue',
    title: 'Alleyway Frog Rogue',
    element: 'flora',
    pokemonTypes: ['Water', 'Dark'],
    tier: 'Real-Time',
    color: '#16a34a',
    accentColor: '#fde047',
    emissiveColor: '#22c55e',
    price: 490,
    hp: 92,
    atk: 98,
    def: 82,
    spd: 114,
    lore: 'Nimble hooded amphibian acrobat that darts between rooftop puddles.',
    m1: 'Tongue Snatch',
    m2: 'Marsh Kunai',
    m3: 'Shadow Croak',
    m4: 'Lilypad Guillotine',
  },
  {
    id: 'chillmantis',
    name: 'Chillmantis',
    title: 'Glacial Scythe Bug',
    element: 'abyss',
    pokemonTypes: ['Ice', 'Bug'],
    tier: 'Real-Time',
    color: '#38bdf8',
    accentColor: '#e0f2fe',
    emissiveColor: '#06b6d4',
    price: 680,
    hp: 90,
    atk: 116,
    def: 84,
    spd: 112,
    lore: 'Calm, sub-zero mantis slicing the air with twin diamond-frosted foreblades.',
    m1: 'Frost Cutter',
    m2: 'Cryo X-Scissor',
    m3: 'Zero-Degree Calm',
    m4: 'Permafrost Flurry',
  },
  {
    id: 'fangborn',
    name: 'Fangborn',
    title: 'Crimson Feral',
    element: 'solar',
    pokemonTypes: ['Dragon', 'Dark'],
    tier: 'Real-Time',
    color: '#991b1b',
    accentColor: '#fca5a5',
    emissiveColor: '#dc2626',
    price: 720,
    hp: 100,
    atk: 118,
    def: 90,
    spd: 102,
    lore: 'Relentless apex hound born in the lower floors of T.O.W.E.R. with incandescent fangs.',
    m1: 'Obsidian Bite',
    m2: 'Fang Rush',
    m3: 'Bloodmoon Howl',
    m4: 'Savage Devour',
  },
  {
    id: 'discaled',
    name: 'Discaled',
    title: 'Shed-Armor Wyrm',
    element: 'abyss',
    pokemonTypes: ['Dragon', 'Normal'],
    tier: 'Real-Time',
    color: '#64748b',
    accentColor: '#99f6e4',
    emissiveColor: '#2dd4bf',
    price: 640,
    hp: 96,
    atk: 109,
    def: 78,
    spd: 116,
    lore: 'Sacrifices heavy draconic plates for blinding agility and glittering scale shrapnel.',
    m1: 'Scale Flick',
    m2: 'Raw Wyrm Whip',
    m3: 'Molt Surge',
    m4: 'Prism Scale Storm',
  },
  {
    id: 'magistreel',
    name: 'Magistreel',
    title: 'Arcane Steel Knight',
    element: 'steel',
    pokemonTypes: ['Steel', 'Psychic'],
    tier: 'Real-Time',
    color: '#818cf8',
    accentColor: '#e0e7ff',
    emissiveColor: '#6366f1',
    price: 790,
    hp: 104,
    atk: 110,
    def: 114,
    spd: 86,
    lore: 'Enchanted steel automaton inscribing golden spells in midair.',
    m1: 'Sigil Lance',
    m2: 'Astral Flash Cannon',
    m3: 'Aegis Ward',
    m4: 'Magisterium Nova',
  },
  {
    id: 'virex',
    name: 'Virex',
    title: 'Bio-Cyber Pathogen',
    element: 'cyber',
    pokemonTypes: ['Poison', 'Electric'],
    tier: 'Real-Time',
    color: '#84cc16',
    accentColor: '#d946ef',
    emissiveColor: '#a3e635',
    price: 740,
    hp: 88,
    atk: 115,
    def: 80,
    spd: 120,
    lore: 'Mutating glitch-toxin surging through T.O.W.E.R. terminals at fiber-optic speed.',
    m1: 'Packet Bite',
    m2: 'Venom Voltage',
    m3: 'Overclock Strain',
    m4: 'Zero-Day Outbreak',
  },
  {
    id: 'valididdly',
    name: 'Valididdly',
    title: 'Certified Charm Sprite',
    element: 'solar',
    pokemonTypes: ['Fairy', 'Normal'],
    tier: 'Real-Time',
    color: '#f472b6',
    accentColor: '#fef08a',
    emissiveColor: '#ec4899',
    price: 620,
    hp: 102,
    atk: 94,
    def: 96,
    spd: 104,
    lore: 'Whimsical, wildly chaotic fairy trickster whose approval buffs its whole aura.',
    m1: 'Stamp Slap',
    m2: 'Dazzling Diddly',
    m3: 'Certified Boost',
    m4: 'Grand Validation',
  },
  {
    id: 'raikitsu',
    name: 'Raikitsu',
    title: 'Thunder-Tail Kitsune',
    element: 'cyber',
    pokemonTypes: ['Electric', 'Fire'],
    tier: 'Mythic Real-Time',
    color: '#eab308',
    accentColor: '#38bdf8',
    emissiveColor: '#facc15',
    price: 940,
    hp: 94,
    atk: 119,
    def: 82,
    spd: 126,
    lore: 'Multi-tailed storm fox darting like golden lightning along the City of Gold skyline.',
    m1: 'Spark Pounce',
    m2: 'Volt Foxfire',
    m3: 'Nine-Tail Charge',
    m4: 'Raijin Tempest',
  },
  {
    id: 'viscosythe',
    name: 'Viscosythe',
    title: 'Ooze Reaper',
    element: 'shadow',
    pokemonTypes: ['Poison', 'Ghost'],
    tier: 'Mythic Real-Time',
    color: '#7e22ce',
    accentColor: '#4ade80',
    emissiveColor: '#a855f7',
    price: 920,
    hp: 104,
    atk: 121,
    def: 88,
    spd: 98,
    lore: 'Gelatinous phantom whose corrosive limbs harden instantly into twin scythe blades.',
    m1: 'Sludge Reap',
    m2: 'Acid Crescent',
    m3: 'Liquefy Form',
    m4: 'Dissolve Harvest',
  },
  {
    id: 'wingz07',
    name: 'Wingz07',
    title: 'Aero-Prototype 07',
    element: 'steel',
    pokemonTypes: ['Flying', 'Steel'],
    tier: 'Real-Time',
    color: '#0ea5e9',
    accentColor: '#fde68a',
    emissiveColor: '#38bdf8',
    price: 820,
    hp: 92,
    atk: 112,
    def: 90,
    spd: 128,
    lore: 'Supersonic winged interceptor forged with classified Unit-07 turbine feathers.',
    m1: 'Mach Dive',
    m2: 'Feather Missile',
    m3: 'Afterburner Lock',
    m4: 'Skyline Sonic Boom',
  },
  {
    id: 'beginner',
    name: 'Japanese Symbol for Beginner',
    title: 'Wakaba Mark 🔰',
    element: 'flora',
    pokemonTypes: ['Grass', 'Fairy'],
    tier: 'Mythic Real-Time',
    color: '#22c55e',
    accentColor: '#facc15',
    emissiveColor: '#4ade80',
    price: 880,
    hp: 110,
    atk: 106,
    def: 106,
    spd: 106,
    lore: 'The legendary split green-and-gold Wakaba mark (🔰). Never underestimate a beginner.',
    m1: 'Rookie Bonk',
    m2: 'Wakaba Gleam',
    m3: 'Beginner’s Luck',
    m4: 'Tutorial Complete',
  },
  {
    id: 'draghastor',
    name: 'Draghastor',
    title: 'Phantom Wyrm',
    element: 'shadow',
    pokemonTypes: ['Dragon', 'Ghost'],
    tier: 'Mythic Real-Time',
    color: '#4c1d95',
    accentColor: '#c4b5fd',
    emissiveColor: '#8b5cf6',
    price: 1180,
    hp: 112,
    atk: 126,
    def: 96,
    spd: 108,
    lore: 'Skeletal twilight dragon wreathed in roaring amethyst ectoplasm.',
    m1: 'Haunt Claw',
    m2: 'Spectral Draco',
    m3: 'Wraith Coil',
    m4: 'Abyssal Roar',
  },
  {
    id: 'chromatic',
    name: 'Chromatic',
    title: 'Prismatic Singularity',
    element: 'cyber',
    pokemonTypes: ['Psychic', 'Fairy'],
    tier: 'Mythic Real-Time',
    color: '#ec4899',
    accentColor: '#22d3ee',
    emissiveColor: '#f472b6',
    price: 1240,
    hp: 106,
    atk: 122,
    def: 102,
    spd: 116,
    lore: 'Refracts all 18 canonical Pokémon type spectra through spinning diamond facets.',
    m1: 'Hue Shard',
    m2: 'Spectrum Beam',
    m3: 'Color Shift',
    m4: 'Full-RGB Supernova',
  },
  {
    id: 'videochairaquazaex',
    name: 'Videochairaquazaex',
    title: 'Ergonomic Sky Dragon EX',
    element: 'solar',
    pokemonTypes: ['Dragon', 'Flying'],
    tier: 'Apex Real-Time',
    color: '#15803d',
    accentColor: '#facc15',
    emissiveColor: '#22c55e',
    price: 1580,
    hp: 120,
    atk: 132,
    def: 104,
    spd: 115,
    lore: 'Mythic fusion of an ozone-splitting serpentine dragon and a 24K RGB reclining gaming chair.',
    m1: 'Recline Whip',
    m2: 'Swivel Ascent',
    m3: 'Lumbar Support EX',
    m4: 'Streamer Delta Beam',
  },
  {
    id: 'egnever',
    name: 'Egnever',
    title: 'Mirror of Revenge',
    element: 'shadow',
    pokemonTypes: ['Dark', 'Ghost'],
    tier: 'Mythic Real-Time',
    color: '#1f1629',
    accentColor: '#f43f5e',
    emissiveColor: '#e11d48',
    price: 1160,
    hp: 100,
    atk: 129,
    def: 92,
    spd: 114,
    lore: 'Read its name backwards. Reflects every slight back onto challengers tenfold.',
    m1: 'Inverse Slash',
    m2: 'Grudge Pulse',
    m3: 'Mirror Stance',
    m4: 'Final Payback',
  },
  {
    id: 'sed',
    name: 'sed.____',
    title: 'Redacted Stream Entity',
    element: 'cyber',
    pokemonTypes: ['Psychic', 'Dark'],
    tier: 'Mythic Real-Time',
    color: '#0f172a',
    accentColor: '#22d3ee',
    emissiveColor: '#06b6d4',
    price: 1280,
    hp: 102,
    atk: 124,
    def: 98,
    spd: 122,
    lore: 'Corrupted stream-editor anomaly gliding silently through glitched T.O.W.E.R. floors.',
    m1: 's/hp/0/g',
    m2: 'Null Underscore',
    m3: 'Buffer Rewrite',
    m4: 'EOF Deletion',
  },
  {
    id: 'dayrazaqaz',
    name: 'Dayrazaqaz',
    title: 'Solar Zenith Serpent',
    element: 'solar',
    pokemonTypes: ['Dragon', 'Fire'],
    tier: 'Apex Real-Time',
    color: '#f59e0b',
    accentColor: '#fffbeb',
    emissiveColor: '#fbbf24',
    price: 1620,
    hp: 118,
    atk: 134,
    def: 102,
    spd: 118,
    lore: 'Radiant daytime sky-dragon blazing high above the City of Gold penthouse spire.',
    m1: 'Sunscale Fang',
    m2: 'Zenith Flare',
    m3: 'Daybreak Coil',
    m4: 'Helios Ascent',
  },
  {
    id: 'isor',
    name: 'Isor',
    title: 'Glacial Eye Relic',
    element: 'abyss',
    pokemonTypes: ['Ice', 'Steel'],
    tier: 'Mythic Real-Time',
    color: '#0284c7',
    accentColor: '#e0f2fe',
    emissiveColor: '#38bdf8',
    price: 1120,
    hp: 114,
    atk: 116,
    def: 120,
    spd: 92,
    lore: 'Crystalline frost sentinel linked in legend to the relic weapon Isoluney.',
    m1: 'Rime Glare',
    m2: 'Isolate Ray',
    m3: 'Mirror Frost',
    m4: 'Absolute Zero Seal',
  },
  {
    id: 'calyrexhollow',
    name: 'Calyrex-Hollow Rider',
    title: 'Sovereign of the Hollow',
    element: 'shadow',
    pokemonTypes: ['Psychic', 'Ghost'],
    tier: 'Apex Real-Time',
    color: '#312e81',
    accentColor: '#fde047',
    emissiveColor: '#a78bfa',
    price: 1750,
    hp: 122,
    atk: 135,
    def: 108,
    spd: 124,
    lore: 'Crowned phantom monarch galloping across Battle T.O.W.E.R. dimensions atop a hollow steed.',
    m1: 'Hollow Hoof',
    m2: 'Astral Crown Lance',
    m3: 'Royal Reins',
    m4: 'Hollow Barrage',
  },
];

export const TOWER_FAKEMONS: Record<FakemonId, ViceSpecies> = Object.fromEntries(
  FAKEMON_SEEDS.map((s) => [
    s.id,
    {
      id: s.id,
      name: s.name,
      title: s.title,
      element: s.element,
      pokemonTypes: s.pokemonTypes,
      isFakemon: true,
      fakemonTier: s.tier,
      color: s.color,
      accentColor: s.accentColor,
      emissiveColor: s.emissiveColor,
      lore: s.lore,
      isStarter: false,
      adoptPrice: s.price,
      baseStats: { hp: s.hp, atk: s.atk, def: s.def, spd: s.spd },
      evolutions: makeFakemonEvos(s.name),
      moves: [
        {
          id: `${s.id}-m1`,
          name: s.m1,
          element: s.element,
          power: 48,
          accuracy: 100,
          energyCost: 0,
          energyGain: 30,
          category: 'attack',
          description: `Signature Real-Time strike (+30 Energy).`,
        },
        {
          id: `${s.id}-m2`,
          name: s.m2,
          element: s.element,
          power: 84,
          accuracy: 95,
          energyCost: 35,
          category: 'special',
          description: `Empowered ${s.pokemonTypes.join('/')} technique.`,
        },
        {
          id: `${s.id}-m3`,
          name: s.m3,
          element: s.element,
          power: 0,
          accuracy: 100,
          energyCost: 24,
          category: 'buff',
          atkBuff: 0.28,
          defBuff: 0.2,
          healRatio: 0.2,
          description: `Focuses aura: ATK +28%, DEF +20%, heals 20% HP.`,
        },
        {
          id: `${s.id}-m4`,
          name: s.m4,
          element: s.element,
          power: 132,
          accuracy: 92,
          energyCost: 78,
          category: 'ultimate',
          description: `Apex Real-Time Battle T.O.W.E.R. ultimate move.`,
        },
      ],
    } satisfies ViceSpecies,
  ])
) as Record<FakemonId, ViceSpecies>;

export const TOWER_FAKEMON_LIST: ViceSpecies[] = FAKEMON_SEEDS.map((s) => TOWER_FAKEMONS[s.id]);

// === OFFICIAL STUDY GUIDE ANSWER KEYS (ASSESSMENT I & FINAL EXAM) ===
export const ASSESSMENT1_ANSWER_KEY = [
  {
    id: 'a1-study-q1',
    question: 'What happens when you run out of levels (below 1) ?',
    answer: 'When you reach level 0, you get banned!',
  },
  {
    id: 'a1-study-q2',
    question: 'What happens when you die, but run out of lives?',
    answer: 'You just get banned.',
  },
  {
    id: 'a1-study-q3',
    question: 'Name every Fakémon!',
    answer:
      'Taybel, Noob, Ritrockol. Among Us, Frugue, Chillmantis, Fangborn, Discaled, Magistreel, Virex, Valididdly, Raikitsu, Viscosythe, Wingz07, Japanese Symbol for Beginner, Draghastor, Chromatic, Videochairaquazaex, Egnever, sed.____ Dayrazaqaz, Isor, Calyrex-Hollow Rider.',
  },
  {
    id: 'a1-study-q4',
    question: 'Why can/can’t you have multiple Ace Pokémon?',
    answer:
      'The basic rules of the Ace class do not allow you to have more than one ace, therefore you can’t have multiple of them at one time.',
  },
  {
    id: 'a1-study-q5',
    question: 'Name the items needed to switch/become each class!',
    answer:
      'Necromancer - Scythe | Ancient-Arts - 5 Ancient Shards | Martial-Arts - Scroll | Doctor - Glowing Diamond | SS - Infused Dark Arrow | ACE - NONE',
  },
  {
    id: 'a1-study-q6',
    question: 'How many lives do you start with when first starting?',
    answer: '3 and tshirts',
  },
] as const;

export const FINAL_EXAM_ANSWER_KEY = [
  {
    id: 'fe-study-q1',
    question: 'What does the ace class do? Try your best to explain in thorough detail.',
    answer:
      '(answers may vary, here is an example you could use:) Ace is a class that gives the user the ability to voluntarily gain a Pokémon or Fakémon with special abilities such as being LOCKED-IN and gaining an omni-boost and extra multipliers to various stats beyond the basics such as critical-hit rate, toughing-out fatal attacks, dodge-chances, move accuracies, S.T.A.B., etc. An ace Pokémon/Fakémon gains an extra 1.5x S.T.A.B. multiplier on top of their existing S.T.A.B. bonus.',
  },
  {
    id: 'fe-study-q2',
    question: 'Name every player-accesible weapon in Battle T.OW.E.R.',
    answer:
      'Chanook, Pistol, Knife, Switchblade, Ancient-Switchblade, Lava-Sword, Ancient-Shield, AK-47, Greatsword, Shuriken, Axe, Cursed Anchor, Doctor’s Knife, Scythe, DEPINS, Kunai, Isoluney.',
  },
  {
    id: 'fe-study-q3',
    question: 'Name every Pokémon type!',
    answer:
      'Normal, Fire, Water, Electric, Grass, Ice, Fighting, Poison, Ground, Flying, Psychic, Bug, Rock, Ghost, Dragon, Dark, Steel, Fairy.',
  },
  {
    id: 'fe-study-q4',
    question: 'List the items needed to become each class, along with it’s corresponding class.',
    answer:
      'Necromancer: Scythe, Ancient-Artist: 5x Ancient Shards, Martial-Artist: Scroll, Doctor: Glowing Diamond, Sharpshooter: Infused-Dark Arrow.',
  },
  {
    id: 'fe-study-q5',
    question: 'How many Pokémon are there in the Pokedex?',
    answer: '1,025',
  },
  {
    id: 'fe-study-q6',
    question: 'How many lives are allocated incipiently?',
    answer: '3',
  },
  {
    id: 'fe-study-q7',
    question: 'Explain the difference between Fakémon and Conceptual Fakémon.',
    answer: 'Fakémon are in Real Time Battle T.OW.E.R.',
  },
  {
    id: 'fe-study-q8',
    question: 'How many legendary pokémon are there?',
    answer: '94',
  },
  {
    id: 'fe-study-q9',
    question: 'Indentify one key feature about each class and write it down!',
    answer:
      'This answer depends on what you value the most, and so, instead of writing an answer I’m going to go ahead and say the amazing word that we know as hi.',
  },
  {
    id: 'fe-study-q10',
    question: 'How many mythical pokémon are there?',
    answer: '23',
  },
  {
    id: 'fe-study-q11',
    question: 'Garrett thinks all legendaries are mythicals. Do you agree with him? (  Y  /  N  )',
    answer: 'N',
  },
  {
    id: 'fe-study-q12',
    question:
      'What are the pros, cons, obtainment, abilities, and progression of every class? (Answers will NOT be provided for this question…) [hint hint]',
    answer:
      'good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck.',
  },
  {
    id: 'fe-study-q13',
    question: 'True or false: Diddy is in T.O.W.E.R. (  Y  /  N  )',
    answer: 'UNANSWERED (not provided in the official pasted answer key)',
  },
] as const;

// === OFFICIAL STUDY GUIDE QUESTIONS (ASSESSMENT I & FINAL EXAM) ===
export interface ExamQuestion {
  id: string;
  exam: 'assessment1' | 'final';
  question: string;
  options: string[];
  correctIndex: number;
  answerKeyNote: string;
}

export const EXAM_QUESTIONS: ExamQuestion[] = [
  // ASSESSMENT I
  {
    id: 'a1-q1',
    exam: 'assessment1',
    question: 'What happens when you run out of levels (below 1)?',
    options: [
      'You respawn at Level 1 with half Aurels',
      'When you reach Level 0, you get BANNED!',
      'Your Vice automatically evolves',
      'You are sent to La Boutique',
    ],
    correctIndex: 1,
    answerKeyNote: 'When you reach level 0, you get banned!',
  },
  {
    id: 'a1-q2',
    exam: 'assessment1',
    question: 'What happens when you die and run out of lives?',
    options: [
      'You pay ₽500,000 at El Dorado Casino',
      'You just get banned.',
      'You lose one weapon only',
      'You drop 1 Tower floor',
    ],
    correctIndex: 1,
    answerKeyNote: 'You just get banned.',
  },
  {
    id: 'a1-q3',
    exam: 'assessment1',
    question: 'How many lives do you start with when first starting?',
    options: ['1 Life', '3 Lives', '5 Lives', '10 Lives'],
    correctIndex: 1,
    answerKeyNote: '3 Lives are allocated incipiently (when first starting).',
  },
  {
    id: 'a1-q4',
    exam: 'assessment1',
    question: 'Why can’t you have multiple Ace Pokémon at one time?',
    options: [
      'You need 2 Glowing Diamonds',
      'Only Floor 10 players can own 2 Aces',
      'The basic rules of the Ace class forbid having more than one Ace at a time',
      'Weapons disable secondary Aces',
    ],
    correctIndex: 2,
    answerKeyNote:
      'The basic rules of the Ace class do not allow you to have more than one ace at one time.',
  },
  {
    id: 'a1-q5',
    exam: 'assessment1',
    question: 'Which item set matches Necromancer, Ancient-Arts, Martial-Arts, Doctor, SS & ACE?',
    options: [
      'Scythe | 5 Ancient Shards | Scroll | Glowing Diamond | Infused Dark Arrow | NONE',
      'Axe | 3 Ancient Shards | Kunai | Gold Elixir | Pistol | Crown',
      'Cursed Anchor | 5 Scrolls | Knife | Solar Shard | Shuriken | NONE',
      'Scythe | 1 Ancient Shard | Scroll | Aether Potion | AK-47 | Glowing Diamond',
    ],
    correctIndex: 0,
    answerKeyNote:
      'Necromancer: Scythe | Ancient-Arts: 5 Ancient Shards | Martial-Arts: Scroll | Doctor: Glowing Diamond | SS: Infused Dark Arrow | ACE: NONE.',
  },
  {
    id: 'a1-q6',
    exam: 'assessment1',
    question: 'Which of these are ALL official Real-Time Battle T.O.W.E.R. Fakémon?',
    options: [
      'Taybel, Noob, Chillmantis, Videochairaquazaex, Calyrex-Hollow Rider',
      'Pikachu, Charizard, Mewtwo, Rayquaza',
      'Taybel, Among Us, Iron Man, Mario',
      'Chromatic, Egnever, sed.____, Blue-Eyes White Dragon',
    ],
    correctIndex: 0,
    answerKeyNote:
      'All 23 Real-Time Fakémon are registered in the Fakémon Dex tab (Taybel through Calyrex-Hollow Rider)!',
  },

  // FINAL EXAM
  {
    id: 'fe-q1',
    exam: 'final',
    question: 'How much EXTRA S.T.A.B. multiplier does an Ace Pokémon/Fakémon gain on top of existing S.T.A.B.?',
    options: ['1.1× extra S.T.A.B.', '1.25× extra S.T.A.B.', '1.5× extra S.T.A.B.', '3.0× extra S.T.A.B.'],
    correctIndex: 2,
    answerKeyNote:
      'An Ace gains LOCKED-IN omni-boosts, crit/dodge/accuracy/tough-out bonuses, plus an extra 1.5× S.T.A.B. multiplier on top of their existing S.T.A.B. (2.25× total!).',
  },
  {
    id: 'fe-q2',
    exam: 'final',
    question: 'How many total Pokémon are in the official Pokédex?',
    options: ['898', '905', '1,008', '1,025'],
    correctIndex: 3,
    answerKeyNote: '1,025 Pokémon in the Pokédex.',
  },
  {
    id: 'fe-q3',
    exam: 'final',
    question: 'How many Legendary and Mythical Pokémon are there?',
    options: [
      '94 Legendary & 23 Mythical',
      '50 Legendary & 50 Mythical',
      '23 Legendary & 94 Mythical',
      '108 Legendary & 18 Mythical',
    ],
    correctIndex: 0,
    answerKeyNote: '94 Legendary Pokémon and 23 Mythical Pokémon.',
  },
  {
    id: 'fe-q4',
    exam: 'final',
    question: 'Garrett thinks all Legendaries are Mythicals. Do you agree with him?',
    options: ['Y (Yes)', 'N (No — Legendaries and Mythicals are distinct!)'],
    correctIndex: 1,
    answerKeyNote: 'No (N)! Legendaries (94) and Mythicals (23) are separate official categories.',
  },
  {
    id: 'fe-q5',
    exam: 'final',
    question: 'What is the key difference between Fakémon and Conceptual Fakémon?',
    options: [
      'Conceptual Fakémon deal double damage',
      'Fakémon are in Real-Time Battle T.O.W.E.R.',
      'Only Doctors can use Fakémon',
      'There is no difference',
    ],
    correctIndex: 1,
    answerKeyNote: 'Fakémon are active in Real-Time Battle T.O.W.E.R.!',
  },
  {
    id: 'fe-q6',
    exam: 'final',
    question: 'How many canonical Pokémon types AND player-accessible Battle T.O.W.E.R. weapons exist?',
    options: [
      '15 Types & 12 Weapons',
      '18 Types & 17 Weapons',
      '20 Types & 25 Weapons',
      '12 Types & 10 Weapons',
    ],
    correctIndex: 1,
    answerKeyNote:
      '18 Pokémon Types (Normal → Fairy) and 17 Player-Accessible Weapons (Chanook → Isoluney).',
  },
];

export const FULL_STUDY_GUIDE_MARKDOWN = `# OFFICIAL BATTLE T.O.W.E.R. STUDY GUIDE — ASSESSMENT I & FINAL EXAM

## STUDY GUIDE - ASSESSMENT I: Answer Key

What happens when you run out of levels (below 1) ?

When you reach level 0, you get banned!

What happens when you die, but run out of lives?

You just get banned.

Name every Fakémon!

Taybel, Noob, Ritrockol. Among Us, Frugue, Chillmantis, Fangborn, Discaled, Magistreel, Virex, Valididdly, Raikitsu, Viscosythe, Wingz07, Japanese Symbol for Beginner, Draghastor, Chromatic, Videochairaquazaex, Egnever, sed.____ Dayrazaqaz, Isor, Calyrex-Hollow Rider. _____________________________

Why can/can’t you have multiple Ace Pokémon?

The basic rules of the Ace class do not allow you to have more than one ace, therefore you can’t have multiple of them at one time.________________

Name the items needed to switch/become each class!

Necromancer - Scythe | Ancient-Arts - 5 Ancient Shards | Martial-Arts - Scroll | Doctor - Glowing Diamond | SS - Infused Dark Arrow | ACE - NONE__________

How many lives do you start with when first starting? 3 and tshirts

## STUDY GUIDE - FINAL EXAM

What does the ace class do? Try your best to explain in thorough detail.

(answers may vary, here is an example you could use:) Ace is a class that gives the user the ability to voluntarily gain a Pokémon or Fakémon with special abilities such as being LOCKED-IN and gaining an omni-boost and extra multipliers to various stats beyond the basics such as critical-hit rate, toughing-out fatal attacks, dodge-chances, move accuracies, S.T.A.B., etc. An ace Pokémon/Fakémon gains an extra 1.5x S.T.A.B. multiplier on top of their existing S.T.A.B. bonus.

Name every player-accesible weapon in Battle T.OW.E.R.

Chanook, Pistol, Knife, Switchblade, Ancient-Switchblade, Lava-Sword, Ancient-Shield, AK-47, Greatsword, Shuriken, Axe, Cursed Anchor, Doctor’s Knife, Scythe, DEPINS, Kunai, Isoluney.

Name every Pokémon type!

Normal, Fire, Water, Electric, Grass, Ice, Fighting, Poison, Ground, Flying, Psychic, Bug, Rock, Ghost, Dragon, Dark, Steel, Fairy.

List the items needed to become each class, along with it’s corresponding class.

Necromancer: Scythe, Ancient-Artist: 5x Ancient Shards, Martial-Artist: Scroll, Doctor: Glowing Diamond, Sharpshooter: Infused-Dark Arrow.

How many Pokémon are there in the Pokedex? 1,025

How many lives are allocated incipiently? 3

Explain the difference between Fakémon and Conceptual Fakémon.

Fakémon are in Real Time Battle T.OW.E.R.

How many legendary pokémon are there? 94

Indentify one key feature about each class and write it down!

This answer depends on what you value the most, and so, instead of writing an answer I’m going to go ahead and say the amazing word that we know as hi.

How many mythical pokémon are there? 23

Garrett thinks all legendaries are mythicals. Do you agree with him? (  Y  /  N  )

N

What are the pros, cons, obtainment, abilities, and progression of every class? (Answers will NOT be provided for this question…) [hint hint]

good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck.

True or false: Diddy is in T.O.W.E.R. (  Y  /  N  )

*Extra: Learn about the rules of Ultra Beasts, Pseudo-Legendaries, Mythicals, Fakémon, Legendaries, Classes, Weapons, Dimensions, Distance, and Secret Stats.

THE RED HIGHLIGHTED ABOVE IS VERY IMPORTANT.
`;
