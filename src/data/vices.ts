import { TOWER_FAKEMONS, TOWER_FAKEMON_LIST } from './towerCanon';
import type {
  CoreViceId,
  EvolutionStage,
  OwnedVice,
  ViceElement,
  ViceEvolutionTier,
  ViceId,
  ViceSpecies,
} from '../types/game';

export const ELEMENT_META: Record<
  ViceElement,
  { label: string; color: string; bg: string; strongAgainst: ViceElement[]; weakAgainst: ViceElement[] }
> = {
  solar: {
    label: 'SOLAR',
    color: '#ff9d3b',
    bg: 'rgba(255, 130, 36, 0.18)',
    strongAgainst: ['flora', 'steel'],
    weakAgainst: ['abyss'],
  },
  cyber: {
    label: 'CYBER',
    color: '#38e8ff',
    bg: 'rgba(56, 232, 255, 0.16)',
    strongAgainst: ['abyss', 'steel'],
    weakAgainst: ['flora'],
  },
  abyss: {
    label: 'ABYSS',
    color: '#4ea8ff',
    bg: 'rgba(78, 168, 255, 0.18)',
    strongAgainst: ['solar', 'shadow'],
    weakAgainst: ['cyber', 'flora'],
  },
  flora: {
    label: 'FLORA',
    color: '#52e594',
    bg: 'rgba(82, 229, 148, 0.16)',
    strongAgainst: ['abyss', 'cyber'],
    weakAgainst: ['solar', 'steel'],
  },
  shadow: {
    label: 'SHADOW',
    color: '#d96bff',
    bg: 'rgba(217, 107, 255, 0.18)',
    strongAgainst: ['solar', 'cyber'],
    weakAgainst: ['abyss', 'steel'],
  },
  steel: {
    label: 'GILT',
    color: '#f4cf6a',
    bg: 'rgba(244, 207, 106, 0.18)',
    strongAgainst: ['flora', 'shadow'],
    weakAgainst: ['solar', 'cyber'],
  },
};

export function getTypeMultiplier(attackEl: ViceElement, defenderEl: ViceElement): number {
  const meta = ELEMENT_META[attackEl];
  if (meta.strongAgainst.includes(defenderEl)) return 1.75;
  if (meta.weakAgainst.includes(defenderEl)) return 0.65;
  return 1.0;
}

function makeEvolutions(
  baseName: string,
  stage2Title: string,
  stage3Title: string,
  stage2Aura: string,
  stage3Aura: string
): [ViceEvolutionTier, ViceEvolutionTier, ViceEvolutionTier] {
  return [
    {
      stage: 1,
      formName: baseName,
      titleSuffix: 'Stage I',
      unlockLevel: 1,
      statMultiplier: 1.0,
      scaleMultiplier: 1.0,
      ultimateBonus: 0,
      auraDescription: 'Standard resonance form.',
    },
    {
      stage: 2,
      formName: `${baseName} · Ascended`,
      titleSuffix: stage2Title,
      unlockLevel: 30,
      stoneItemId: 'ascendancy-stone',
      statMultiplier: 1.22,
      scaleMultiplier: 1.13,
      ultimateBonus: 0.12,
      auraDescription: stage2Aura,
    },
    {
      stage: 3,
      formName: `${baseName} · Sovereign`,
      titleSuffix: stage3Title,
      unlockLevel: 65,
      stoneItemId: 'sovereign-catalyst',
      statMultiplier: 1.48,
      scaleMultiplier: 1.25,
      ultimateBonus: 0.24,
      auraDescription: stage3Aura,
    },
  ];
}

export const CORE_VICE_SPECIES: Record<CoreViceId, ViceSpecies> = {
  solflare: {
    id: 'solflare',
    name: 'Solflare',
    title: 'Gilded Sun Lynx',
    element: 'solar',
    color: '#f59e0b',
    accentColor: '#ff5e1a',
    emissiveColor: '#ff8a1f',
    portrait: '/assets/vice-solflare.jpg',
    lore: 'Forged in the blazing sunsets above the City of Gold. Its orbiting corona rings superheat the air before every pounce.',
    isStarter: true,
    adoptPrice: 1200,
    baseStats: { hp: 96, atk: 114, def: 82, spd: 104 },
    evolutions: makeEvolutions(
      'Solflare',
      'Solar Ascendant',
      'Helios Sovereign',
      'Ignites an orbiting 24K golden crest ring & floating amber prism shards (+22% stats).',
      'Manifests dual celestial flame wing-rings & floating solar crown (+48% stats, +24% Ultimate).'
    ),
    moves: [
      {
        id: 'ember-claw',
        name: 'Gilded Claw',
        element: 'solar',
        power: 46,
        accuracy: 100,
        energyCost: 0,
        energyGain: 30,
        category: 'attack',
        description: 'Swift fiery slash that builds +30 Energy.',
      },
      {
        id: 'corona-lance',
        name: 'Corona Lance',
        element: 'solar',
        power: 78,
        accuracy: 95,
        energyCost: 35,
        category: 'special',
        description: 'Hurls a focused beam from its golden halo ring.',
      },
      {
        id: 'sunlit-roar',
        name: 'Solar Prestige',
        element: 'solar',
        power: 0,
        accuracy: 100,
        energyCost: 25,
        category: 'buff',
        atkBuff: 0.32,
        healRatio: 0.18,
        description: 'Boosts ATK +32% and restores 18% HP.',
      },
      {
        id: 'supernova-crown',
        name: 'Supernova Crown',
        element: 'solar',
        power: 126,
        accuracy: 92,
        energyCost: 75,
        category: 'ultimate',
        description: 'Detonates twin sunset rings for massive Solar damage.',
      },
    ],
  },
  voltgeist: {
    id: 'voltgeist',
    name: 'Voltgeist',
    title: 'Neon Storm Raptor',
    element: 'cyber',
    color: '#06b6d4',
    accentColor: '#67f9ff',
    emissiveColor: '#22e9ff',
    portrait: '/assets/vice-voltgeist.jpg',
    lore: 'Born from the high-voltage neon arteries of the boulevard. Moves like flickering lightning between rain-slick skyscrapers.',
    isStarter: true,
    adoptPrice: 1200,
    baseStats: { hp: 86, atk: 108, def: 78, spd: 126 },
    evolutions: makeEvolutions(
      'Voltgeist',
      'Overclocked Ascendant',
      'Gridline Sovereign',
      'Deploys an electrified cyber halo & twin rail-pylons (+22% stats).',
      'Overcharges with gilded plasma wing-arrays & radiant arc crown (+48% stats, +24% Ultimate).'
    ),
    moves: [
      {
        id: 'arc-fang',
        name: 'Arc Fang',
        element: 'cyber',
        power: 45,
        accuracy: 100,
        energyCost: 0,
        energyGain: 32,
        category: 'attack',
        description: 'Instant static lunge that generates +32 Energy.',
      },
      {
        id: 'neon-barrage',
        name: 'Neon Railburst',
        element: 'cyber',
        power: 80,
        accuracy: 96,
        energyCost: 35,
        category: 'special',
        description: 'Twin dorsal fins discharge piercing cyan plasma.',
      },
      {
        id: 'overclock-pulse',
        name: 'Overclock',
        element: 'cyber',
        power: 0,
        accuracy: 100,
        energyCost: 25,
        category: 'buff',
        atkBuff: 0.38,
        defBuff: 0.12,
        description: 'Surges internal voltage: ATK +38%, DEF +12%.',
      },
      {
        id: 'skyline-tempest',
        name: 'Skyline Tempest',
        element: 'cyber',
        power: 122,
        accuracy: 94,
        energyCost: 70,
        category: 'ultimate',
        description: 'Calls a city-grid lightning vortex down on the foe.',
      },
    ],
  },
  mirelux: {
    id: 'mirelux',
    name: 'Mirelux',
    title: 'Sapphire Pearl Leviathan',
    element: 'abyss',
    color: '#2563eb',
    accentColor: '#38f2dc',
    emissiveColor: '#2dd4ff',
    portrait: '/assets/vice-mirelux.jpg',
    lore: 'Glides silently over the gilded marina at dusk. High-rollers believe a glance from its sapphire scales brings fortune.',
    isStarter: true,
    adoptPrice: 1200,
    baseStats: { hp: 112, atk: 94, def: 104, spd: 90 },
    evolutions: makeEvolutions(
      'Mirelux',
      'Tidal Ascendant',
      'Abyssal Sovereign',
      'Gains an iridescent pearl astrolabe ring & orbiting aqua gems (+22% stats).',
      'Crowned in 24K filigree tidal wings & double sapphire orbit rings (+48% stats, +24% Ultimate).'
    ),
    moves: [
      {
        id: 'pearl-lash',
        name: 'Pearl Lash',
        element: 'abyss',
        power: 44,
        accuracy: 100,
        energyCost: 0,
        energyGain: 30,
        category: 'attack',
        description: 'Pressurized water ribbon whip (+30 Energy).',
      },
      {
        id: 'sapphire-surge',
        name: 'Sapphire Surge',
        element: 'abyss',
        power: 76,
        accuracy: 96,
        energyCost: 35,
        category: 'special',
        description: 'Crashes an iridescent coastal wave through defenses.',
      },
      {
        id: 'marina-mend',
        name: 'Tidal Elegance',
        element: 'abyss',
        power: 0,
        accuracy: 100,
        energyCost: 30,
        category: 'heal',
        healRatio: 0.4,
        defBuff: 0.2,
        description: 'Restores 40% HP and raises DEF +20%.',
      },
      {
        id: 'abyssal-crown',
        name: 'Abyssal Cascade',
        element: 'abyss',
        power: 118,
        accuracy: 95,
        energyCost: 72,
        category: 'ultimate',
        description: 'Crushes the target inside a luminous sapphire maelstrom.',
      },
    ],
  },
  verdantix: {
    id: 'verdantix',
    name: 'Verdantix',
    title: 'Jade Lotus Sovereign',
    element: 'flora',
    color: '#10b981',
    accentColor: '#facc15',
    emissiveColor: '#34d399',
    portrait: '/assets/vice-verdantix.jpg',
    lore: 'Guardian of the penthouse sky-gardens. Its brass-veined antlers bloom with golden lotuses whenever a worthy rival appears.',
    isStarter: true,
    adoptPrice: 1200,
    baseStats: { hp: 108, atk: 98, def: 100, spd: 94 },
    evolutions: makeEvolutions(
      'Verdantix',
      'Lotus Ascendant',
      'Canopy Sovereign',
      'Surrounds itself with an illuminated jade botanical wreath & golden spores (+22% stats).',
      'Blooms dual gilded sanctuary wing-arches & floating 24K lotus crown (+48% stats, +24% Ultimate).'
    ),
    moves: [
      {
        id: 'jade-strike',
        name: 'Jade Antler',
        element: 'flora',
        power: 46,
        accuracy: 100,
        energyCost: 0,
        energyGain: 30,
        category: 'attack',
        description: 'Graceful charging strike (+30 Energy).',
      },
      {
        id: 'lotus-flurry',
        name: 'Gilded Petals',
        element: 'flora',
        power: 77,
        accuracy: 98,
        energyCost: 35,
        category: 'special',
        description: 'Razor-sharp golden blossoms swirl across the arena.',
      },
      {
        id: 'nectar-bloom',
        name: 'Aurelia Bloom',
        element: 'flora',
        power: 0,
        accuracy: 100,
        energyCost: 28,
        category: 'heal',
        healRatio: 0.44,
        description: 'Bathes in amber pollen to recover 44% HP.',
      },
      {
        id: 'canopy-verdict',
        name: 'Verdant Verdict',
        element: 'flora',
        power: 120,
        accuracy: 94,
        energyCost: 72,
        category: 'ultimate',
        description: 'Unleashes a towering golden lotus storm.',
      },
    ],
  },
  umbravex: {
    id: 'umbravex',
    name: 'Umbravex',
    title: 'Velvet Phantom Panther',
    element: 'shadow',
    color: '#a855f7',
    accentColor: '#f472b6',
    emissiveColor: '#c04dff',
    portrait: '/assets/vice-umbravex.jpg',
    lore: 'Rare midnight predator whispered about in VIP velvet lounges. Its shattered amethyst halo slices through neon fog.',
    isStarter: false,
    adoptPrice: 1850,
    baseStats: { hp: 92, atk: 122, def: 84, spd: 118 },
    evolutions: makeEvolutions(
      'Umbravex',
      'Eclipse Ascendant',
      'Nocturne Sovereign',
      'Ignites a rose-gold eclipse orbit ring & hovering violet rift blades (+22% stats).',
      'Unfurls twin phantom constellation wing-blades & shattered royal crown (+48% stats, +24% Ultimate).'
    ),
    moves: [
      {
        id: 'velvet-rend',
        name: 'Velvet Rend',
        element: 'shadow',
        power: 49,
        accuracy: 100,
        energyCost: 0,
        energyGain: 30,
        category: 'attack',
        description: 'Phantom ambush claw (+30 Energy).',
      },
      {
        id: 'amethyst-rift',
        name: 'Amethyst Rift',
        element: 'shadow',
        power: 84,
        accuracy: 94,
        energyCost: 36,
        category: 'special',
        description: 'Fires hovering halo shards through shadow space.',
      },
      {
        id: 'midnight-veil',
        name: 'Midnight Veil',
        element: 'shadow',
        power: 0,
        accuracy: 100,
        energyCost: 26,
        category: 'buff',
        atkBuff: 0.35,
        defBuff: 0.18,
        description: 'Wraps in obsidian mist: ATK +35%, DEF +18%.',
      },
      {
        id: 'eclipse-requiem',
        name: 'Eclipse Requiem',
        element: 'shadow',
        power: 132,
        accuracy: 90,
        energyCost: 78,
        category: 'ultimate',
        description: 'Collapses twilight around the opponent in violet fire.',
      },
    ],
  },
  ferrumax: {
    id: 'ferrumax',
    name: 'Ferrumax',
    title: '24K Aegis Scarab',
    element: 'steel',
    color: '#e5b242',
    accentColor: '#fff6d6',
    emissiveColor: '#f5c542',
    portrait: '/assets/vice-ferrumax.jpg',
    lore: 'An ultra-rare bullion guardian sculpted in the royal vaults beneath El Dorado. Nearly impervious to casual blows.',
    isStarter: false,
    adoptPrice: 2200,
    baseStats: { hp: 124, atk: 104, def: 128, spd: 74 },
    evolutions: makeEvolutions(
      'Ferrumax',
      'Bullion Ascendant',
      'Aurum Sovereign',
      'Engages an upper 24K turbine halo & outer hexagonal defense pylons (+22% stats).',
      'Activates twin molten-gold seraph shield wings & Sovereign diadem (+48% stats, +24% Ultimate).'
    ),
    moves: [
      {
        id: 'bullion-ram',
        name: 'Bullion Ram',
        element: 'steel',
        power: 48,
        accuracy: 100,
        energyCost: 0,
        energyGain: 30,
        category: 'attack',
        description: 'Heavy 24K chassis slam (+30 Energy).',
      },
      {
        id: 'hex-salvo',
        name: 'Hex Drone Salvo',
        element: 'steel',
        power: 82,
        accuracy: 96,
        energyCost: 36,
        category: 'special',
        description: 'Launches twin golden shield-drones in sync.',
      },
      {
        id: 'vault-bastion',
        name: 'Vault Bastion',
        element: 'steel',
        power: 0,
        accuracy: 100,
        energyCost: 26,
        category: 'buff',
        defBuff: 0.42,
        healRatio: 0.22,
        description: 'Hardens gold armor: DEF +42%, heals 22% HP.',
      },
      {
        id: 'sovereign-core',
        name: 'Sovereign Beam',
        element: 'steel',
        power: 130,
        accuracy: 92,
        energyCost: 78,
        category: 'ultimate',
        description: 'Fires a blinding molten-gold plasma turbine cannon.',
      },
    ],
  },
};

export const VICE_SPECIES: Record<ViceId, ViceSpecies> = {
  ...CORE_VICE_SPECIES,
  ...TOWER_FAKEMONS,
};

export const CORE_VICE_LIST: ViceSpecies[] = Object.values(CORE_VICE_SPECIES);
export const ALL_VICE_LIST: ViceSpecies[] = [...CORE_VICE_LIST];
export const FULL_ROSTER_LIST: ViceSpecies[] = [...CORE_VICE_LIST, ...TOWER_FAKEMON_LIST];

export function getEvolutionTier(speciesId: ViceId, stage: EvolutionStage = 1): ViceEvolutionTier {
  const sp = VICE_SPECIES[speciesId];
  return sp.evolutions[Math.max(0, Math.min(2, stage - 1))];
}

export function getEvolutionDisplayName(speciesId: ViceId, stage: EvolutionStage = 1): string {
  return getEvolutionTier(speciesId, stage).formName;
}

export function computeViceStats(speciesId: ViceId, level: number, evolutionStage: EvolutionStage = 1) {
  const sp = VICE_SPECIES[speciesId];
  const tier = getEvolutionTier(speciesId, evolutionStage);
  const clamped = Math.max(1, Math.min(100, Math.round(level)));
  const factor = (1 + (clamped - 1) * 0.048) * tier.statMultiplier;
  return {
    level: clamped,
    evolutionStage,
    maxHp: Math.round(sp.baseStats.hp * factor + clamped * 4.5 * tier.statMultiplier + 32),
    atk: Math.round(sp.baseStats.atk * (0.45 + clamped * 0.022) * tier.statMultiplier),
    def: Math.round(sp.baseStats.def * (0.45 + clamped * 0.021) * tier.statMultiplier),
    spd: Math.round(sp.baseStats.spd * (0.45 + clamped * 0.02) * tier.statMultiplier),
  };
}

export function xpForNextLevel(level: number): number {
  return Math.round(90 + level * 26 + level * level * 0.65);
}

export function createOwnedVice(
  speciesId: ViceId,
  level: number,
  uidPrefix = 'v',
  explicitStage?: EvolutionStage
): OwnedVice {
  const stage: EvolutionStage = explicitStage ?? 1;
  const stats = computeViceStats(speciesId, level, stage);
  return {
    uid: `${uidPrefix}-${speciesId}-${Math.random().toString(36).slice(2, 8)}`,
    speciesId,
    level: stats.level,
    evolutionStage: stage,
    xp: 0,
    maxHp: stats.maxHp,
    currentHp: stats.maxHp,
    atk: stats.atk,
    def: stats.def,
    spd: stats.spd,
  };
}

export function canEvolveVice(
  vice: OwnedVice,
  inventory: Record<string, number>
): { canEvolve: boolean; nextStage: EvolutionStage | null; method: 'level' | 'stone' | null; requiredLevel: number; stoneId?: string } {
  const cur = vice.evolutionStage ?? 1;
  if (cur >= 3) {
    return { canEvolve: false, nextStage: null, method: null, requiredLevel: 100 };
  }
  const nextStage = (cur + 1) as EvolutionStage;
  const nextTier = getEvolutionTier(vice.speciesId, nextStage);
  if (vice.level >= nextTier.unlockLevel) {
    return {
      canEvolve: true,
      nextStage,
      method: 'level',
      requiredLevel: nextTier.unlockLevel,
      stoneId: nextTier.stoneItemId,
    };
  }
  if (nextTier.stoneItemId && (inventory[nextTier.stoneItemId] ?? 0) > 0) {
    return {
      canEvolve: true,
      nextStage,
      method: 'stone',
      requiredLevel: nextTier.unlockLevel,
      stoneId: nextTier.stoneItemId,
    };
  }
  return {
    canEvolve: false,
    nextStage,
    method: null,
    requiredLevel: nextTier.unlockLevel,
    stoneId: nextTier.stoneItemId,
  };
}

export function evolveVice(vice: OwnedVice): OwnedVice {
  const cur = vice.evolutionStage ?? 1;
  if (cur >= 3) return vice;
  const nextStage = (cur + 1) as EvolutionStage;
  const stats = computeViceStats(vice.speciesId, vice.level, nextStage);
  return {
    ...vice,
    evolutionStage: nextStage,
    maxHp: stats.maxHp,
    currentHp: stats.maxHp, // Full celebration restore on evolution!
    atk: stats.atk,
    def: stats.def,
    spd: stats.spd,
  };
}

export function applyXpToVice(vice: OwnedVice, gainXp: number): { updated: OwnedVice; leveledUp: number } {
  let { level, xp, currentHp, maxHp } = vice;
  const stage = vice.evolutionStage ?? 1;
  let leveledUp = 0;
  xp += gainXp;
  while (level < 100 && xp >= xpForNextLevel(level)) {
    xp -= xpForNextLevel(level);
    level += 1;
    leveledUp += 1;
  }
  if (level >= 100) xp = 0;
  const stats = computeViceStats(vice.speciesId, level, stage);
  const hpGain = stats.maxHp - maxHp;
  return {
    leveledUp,
    updated: {
      ...vice,
      level: stats.level,
      evolutionStage: stage,
      xp,
      maxHp: stats.maxHp,
      currentHp: Math.min(
        stats.maxHp,
        currentHp + Math.max(0, hpGain) + (leveledUp > 0 ? Math.round(stats.maxHp * 0.25) : 0)
      ),
      atk: stats.atk,
      def: stats.def,
      spd: stats.spd,
    },
  };
}

export function getLevelTierLabel(level: number): { label: string; color: string } {
  if (level >= 90) return { label: 'APEX SOVEREIGN', color: '#ffdf6e' };
  if (level >= 75) return { label: 'GOLD ELITE', color: '#f59e0b' };
  if (level >= 55) return { label: 'HIGH ROLLER', color: '#d96bff' };
  if (level >= 35) return { label: 'BOULEVARD PRO', color: '#38e8ff' };
  if (level >= 15) return { label: 'RISING CONTENDER', color: '#52e594' };
  return { label: 'STREET ROOKIE', color: '#cbd5e1' };
}
