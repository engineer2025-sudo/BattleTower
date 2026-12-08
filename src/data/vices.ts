import { TOWER_FAKEMONS, TOWER_FAKEMON_LIST } from './towerCanon';
import type {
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
    color: '#5b8dff',
    bg: 'rgba(72, 128, 255, 0.18)',
    strongAgainst: ['solar'],
    weakAgainst: ['cyber', 'flora'],
  },
  flora: {
    label: 'FLORA',
    color: '#52e594',
    bg: 'rgba(62, 224, 134, 0.16)',
    strongAgainst: ['abyss', 'cyber'],
    weakAgainst: ['solar', 'steel'],
  },
  shadow: {
    label: 'SHADOW',
    color: '#c978ff',
    bg: 'rgba(182, 92, 255, 0.18)',
    strongAgainst: ['shadow', 'solar'],
    weakAgainst: ['steel'],
  },
  steel: {
    label: 'STEEL',
    color: '#f4cf6a',
    bg: 'rgba(232, 189, 78, 0.18)',
    strongAgainst: ['flora', 'shadow'],
    weakAgainst: ['solar', 'cyber'],
  },
};

/**
 * STRICTLY the 23 user-given canonical Real-Time Battle T.O.W.E.R. Fakémon.
 * All 6 previously AI-invented starter names have been removed.
 */
export const VICE_SPECIES: Record<ViceId, ViceSpecies> = {
  ...TOWER_FAKEMONS,
};

/** Default spotlight starters drawn directly from the 23 canonical Fakémon. */
export const FEATURED_STARTER_IDS: ViceId[] = [
  'taybel',
  'noob',
  'amongus',
  'raikitsu',
  'chillmantis',
  'draghastor',
];

export const ALL_VICE_LIST: ViceSpecies[] = [...TOWER_FAKEMON_LIST];
export const FULL_ROSTER_LIST: ViceSpecies[] = [...TOWER_FAKEMON_LIST];

/** Maps any legacy pre-v5 save species ID seamlessly onto a real user-given Fakémon. */
const LEGACY_SPECIES_MAP: Record<string, ViceId> = {
  solflare: 'taybel',
  voltgeist: 'raikitsu',
  mirelux: 'frugue',
  verdantix: 'chillmantis',
  umbravex: 'draghastor',
  ferrumax: 'discaled',
};

export function migrateLegacySpeciesId(raw: string): ViceId {
  if (raw in VICE_SPECIES) return raw as ViceId;
  return LEGACY_SPECIES_MAP[raw] ?? 'taybel';
}

export function getEvolutionTier(speciesId: ViceId, stage: EvolutionStage = 1): ViceEvolutionTier {
  const safeId = migrateLegacySpeciesId(speciesId);
  const sp = VICE_SPECIES[safeId];
  return sp.evolutions[Math.max(0, Math.min(2, stage - 1))];
}

export function getEvolutionDisplayName(speciesId: ViceId, stage: EvolutionStage = 1): string {
  return getEvolutionTier(speciesId, stage).formName;
}

export function computeViceStats(speciesId: ViceId, level: number, evolutionStage: EvolutionStage = 1) {
  const safeId = migrateLegacySpeciesId(speciesId);
  const sp = VICE_SPECIES[safeId];
  const tier = getEvolutionTier(safeId, evolutionStage);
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
  const safeId = migrateLegacySpeciesId(speciesId);
  const stage: EvolutionStage = explicitStage ?? 1;
  const stats = computeViceStats(safeId, level, stage);
  return {
    uid: `${uidPrefix}-${safeId}-${Math.random().toString(36).slice(2, 8)}`,
    speciesId: safeId,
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
  const next = (cur + 1) as EvolutionStage;
  const tier = getEvolutionTier(vice.speciesId, next);
  if (vice.level >= tier.unlockLevel) {
    return { canEvolve: true, nextStage: next, method: 'level', requiredLevel: tier.unlockLevel };
  }
  if (tier.stoneItemId && (inventory[tier.stoneItemId] ?? 0) > 0) {
    return {
      canEvolve: true,
      nextStage: next,
      method: 'stone',
      requiredLevel: tier.unlockLevel,
      stoneId: tier.stoneItemId,
    };
  }
  return {
    canEvolve: false,
    nextStage: next,
    method: null,
    requiredLevel: tier.unlockLevel,
    stoneId: tier.stoneItemId,
  };
}

export function applyXpToVice(
  vice: OwnedVice,
  gainedXp: number
): { updated: OwnedVice; leveledUp: number } {
  let level = Math.max(1, vice.level);
  let xp = vice.xp + Math.max(0, Math.round(gainedXp));
  let leveledUp = 0;
  while (level < 100) {
    const need = xpForNextLevel(level);
    if (xp < need) break;
    xp -= need;
    level += 1;
    leveledUp += 1;
  }
  if (level >= 100) {
    level = 100;
    xp = 0;
  }
  const stage = (vice.evolutionStage ?? 1) as EvolutionStage;
  const stats = computeViceStats(vice.speciesId, level, stage);
  const hpGain = Math.max(0, stats.maxHp - vice.maxHp);
  return {
    updated: {
      ...vice,
      level,
      xp,
      maxHp: stats.maxHp,
      currentHp: Math.min(stats.maxHp, vice.currentHp + hpGain),
      atk: stats.atk,
      def: stats.def,
      spd: stats.spd,
    },
    leveledUp,
  };
}

export function evolveVice(vice: OwnedVice): OwnedVice {
  const cur = (vice.evolutionStage ?? 1) as EvolutionStage;
  const next = Math.min(3, cur + 1) as EvolutionStage;
  const stats = computeViceStats(vice.speciesId, vice.level, next);
  return {
    ...vice,
    evolutionStage: next,
    maxHp: stats.maxHp,
    currentHp: stats.maxHp,
    atk: stats.atk,
    def: stats.def,
    spd: stats.spd,
  };
}

export function getElementMultiplier(atk: ViceElement, def: ViceElement): number {
  const meta = ELEMENT_META[atk];
  if (meta.strongAgainst.includes(def)) return 1.45;
  if (meta.weakAgainst.includes(def)) return 0.72;
  return 1.0;
}

export function getTypeMultiplier(atk: ViceElement, def: ViceElement): number {
  return getElementMultiplier(atk, def);
}

export function getLevelTierLabel(level: number): {
  label: string;
  title: string;
  rankEquivalent: number;
  color: string;
} {
  if (level >= 95) return { label: 'OWNER TIER', title: 'OWNER TIER', rankEquivalent: 10, color: '#ffdf6e' };
  if (level >= 80) return { label: 'SENIOR (L) APEX', title: 'SENIOR (L) APEX', rankEquivalent: 9, color: '#fb7185' };
  if (level >= 65) return { label: 'LEGENDARY (L)', title: 'LEGENDARY (L)', rankEquivalent: 8, color: '#c084fc' };
  if (level >= 50) return { label: 'RADIANT ACE', title: 'RADIANT ACE', rankEquivalent: 6, color: '#38e8ff' };
  if (level >= 30) return { label: 'TOWER VETERAN', title: 'TOWER VETERAN', rankEquivalent: 4, color: '#52e594' };
  if (level >= 15) return { label: 'BOULEVARD RIVAL', title: 'BOULEVARD RIVAL', rankEquivalent: 2, color: '#f4cf6a' };
  return { label: 'FRESHMAN NOOB', title: 'FRESHMAN NOOB', rankEquivalent: 1, color: '#cbd5e1' };
}
