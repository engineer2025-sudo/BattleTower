import { VICE_SPECIES } from '../data/vices';
import { TOWER_CLASSES, TOWER_WEAPONS } from '../data/towerCanon';
import {
  ELEMENT_TO_POKEMON_TYPE,
  TYPE_ORDER,
  getPokemonTypeMultiplier,
} from '../data/typeChart';
import {
  BATTLE_DIMENSIONS,
  getDistanceWeaponMultiplier,
} from '../data/openWorldExtras';
import type {
  BattleDimensionId,
  CombatDistance,
  EvolutionStage,
  PokemonType,
  SecretStats,
  TowerClassId,
  ViceId,
  ViceMove,
  WeaponId,
} from '../types/game';

/** Tactical status effects active during real-time / turn Battle T.O.W.E.R. matches. */
export type StatusEffectId = 'none' | 'burn' | 'static' | 'frostbite' | 'hex' | 'aegis';

export interface ActiveStatus {
  id: StatusEffectId;
  turnsRemaining: number;
}

export interface StatusMeta {
  id: StatusEffectId;
  label: string;
  color: string;
  atkMod: number;
  defMod: number;
  endTurnHpFrac: number; // negative = damage, positive = heal
  skipTurnChance: number;
  description: string;
}

export const STATUS_META: Record<StatusEffectId, StatusMeta> = {
  none: {
    id: 'none',
    label: 'Clear',
    color: '#94a3b8',
    atkMod: 1.0,
    defMod: 1.0,
    endTurnHpFrac: 0,
    skipTurnChance: 0,
    description: 'No active status affliction.',
  },
  burn: {
    id: 'burn',
    label: 'Solar Burn',
    color: '#fb923c',
    atkMod: 0.88,
    defMod: 1.0,
    endTurnHpFrac: -0.07,
    skipTurnChance: 0,
    description: 'Deals 7% max HP damage per turn and trims Attack by 12%.',
  },
  static: {
    id: 'static',
    label: 'Overvolt Static',
    color: '#38bdf8',
    atkMod: 1.0,
    defMod: 0.94,
    endTurnHpFrac: -0.03,
    skipTurnChance: 0.18,
    description: 'Small 3% shock damage, -6% Defense, and 18% brief jolt stall chance.',
  },
  frostbite: {
    id: 'frostbite',
    label: 'Frostbite',
    color: '#67e8f9',
    atkMod: 0.92,
    defMod: 0.9,
    endTurnHpFrac: -0.05,
    skipTurnChance: 0.08,
    description: 'Chills armor (-10% DEF), -8% ATK, and deals 5% max HP per turn.',
  },
  hex: {
    id: 'hex',
    label: 'Shadow Hex',
    color: '#c084fc',
    atkMod: 0.94,
    defMod: 0.86,
    endTurnHpFrac: -0.06,
    skipTurnChance: 0,
    description: 'Curses defenses (-14% DEF) and drains 6% max HP at turn end.',
  },
  aegis: {
    id: 'aegis',
    label: 'Gilded Aegis',
    color: '#fde047',
    atkMod: 1.05,
    defMod: 1.22,
    endTurnHpFrac: 0.05,
    skipTurnChance: 0,
    description: 'Raises Defense +22%, Attack +5%, and restores 5% max HP each turn.',
  },
};

export interface TacticalFighterInput {
  speciesId: ViceId;
  level: number;
  evolutionStage: EvolutionStage;
  classId: TowerClassId | null;
  isAceLockedIn: boolean;
  weaponId: WeaponId | null;
  status?: StatusEffectId;
  secretStats?: Partial<SecretStats>;
  currentHp?: number;
  maxHp?: number;
  energy?: number;
}

export interface DamageBreakdown {
  minDamage: number;
  expectedDamage: number;
  maxDamage: number;
  critDamage: number;
  typeMultiplier: number;
  stabMultiplier: number;
  distanceMultiplier: number;
  dimensionAtkMult: number;
  dimensionDefMult: number;
  classBonusMult: number;
  weaponPowerBonus: number;
  evolutionUltMult: number;
  critChance: number;
  dodgeChance: number;
  lifestealRatio: number;
  moveType: PokemonType;
  defenderTypes: [PokemonType, PokemonType?];
  isImmune: boolean;
}

export interface DefensiveProfile {
  quadWeak: PokemonType[];
  weak: PokemonType[];
  neutral: PokemonType[];
  resist: PokemonType[];
  quadResist: PokemonType[];
  immune: PokemonType[];
}

export interface SimulationSummary {
  trials: number;
  attackerWins: number;
  defenderWins: number;
  winRatePct: number;
  avgTurns: number;
  avgAttackerHpLeftPct: number;
  avgDefenderHpLeftPct: number;
  aceToughOutsTriggered: number;
}

/** Deterministic PRNG (Mulberry32) so tests & replay simulations are 100% reproducible. */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Evolution stage stat scaling matching live gameplay (1.0x / 1.22x / 1.48x). */
export function getEvolutionMultiplier(stage: EvolutionStage): number {
  if (stage >= 3) return 1.48;
  if (stage === 2) return 1.22;
  return 1.0;
}

/** Canonical species Pokémon dual-type pair (always at least 1 valid type). */
export function getSpeciesPokemonTypes(speciesId: ViceId): [PokemonType, PokemonType?] {
  const sp = VICE_SPECIES[speciesId];
  if (sp.pokemonTypes && sp.pokemonTypes.length >= 1) {
    return [sp.pokemonTypes[0], sp.pokemonTypes[1]];
  }
  return [ELEMENT_TO_POKEMON_TYPE[sp.element]];
}

/** Resolves effective combat stats (HP, ATK, DEF, SPD) for any species + level + stage + weapon. */
export function computeEffectiveStats(input: TacticalFighterInput): {
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
} {
  const sp = VICE_SPECIES[input.speciesId];
  const lv = Math.max(1, Math.min(100, Math.round(input.level)));
  const evo = getEvolutionMultiplier(input.evolutionStage);
  const w = input.weaponId ? TOWER_WEAPONS[input.weaponId] : null;
  const bondBoost = 1 + (Math.min(100, Math.max(0, input.secretStats?.bond ?? 24)) / 100) * 0.06;

  const baseHp = Math.round((sp.baseStats.hp + lv * 3.1) * evo * bondBoost);
  const baseAtk = Math.round((sp.baseStats.atk + lv * 1.42) * evo + (w?.atkBonus ?? 0));
  const baseDef = Math.round((sp.baseStats.def + lv * 1.18) * evo + (w?.defBonus ?? 0));
  const baseSpd = Math.round((sp.baseStats.spd + lv * 0.95) * (1 + (evo - 1) * 0.45));

  return {
    maxHp: Math.max(40, baseHp),
    attack: Math.max(12, baseAtk),
    defense: Math.max(12, baseDef),
    speed: Math.max(10, baseSpd),
  };
}

/** Canonical stacked S.T.A.B. multiplier: 1.5x base, 2.25x for Ace LOCKED-IN (extra 1.5x!). */
export function computeStabMultiplier(
  moveType: PokemonType,
  attackerTypes: [PokemonType, PokemonType?],
  isAceLockedIn: boolean
): number {
  const sameType = attackerTypes[0] === moveType || attackerTypes[1] === moveType;
  if (!sameType) return 1.0;
  return isAceLockedIn ? 1.5 * 1.5 : 1.5;
}

/** Evaluates full 18-type defensive weakness & resistance profile for any species. */
export function computeDefensiveProfile(speciesId: ViceId): DefensiveProfile {
  const defTypes = getSpeciesPokemonTypes(speciesId);
  const prof: DefensiveProfile = {
    quadWeak: [],
    weak: [],
    neutral: [],
    resist: [],
    quadResist: [],
    immune: [],
  };
  for (const atk of TYPE_ORDER) {
    const m = getPokemonTypeMultiplier(atk, defTypes);
    if (m === 0) prof.immune.push(atk);
    else if (m >= 3.5) prof.quadWeak.push(atk);
    else if (m >= 1.5) prof.weak.push(atk);
    else if (m <= 0.3) prof.quadResist.push(atk);
    else if (m <= 0.75) prof.resist.push(atk);
    else prof.neutral.push(atk);
  }
  return prof;
}

/** Calculates exact min/expected/max/crit tactical damage breakdown for any matchup & move. */
export function calculateTacticalDamage(
  attacker: TacticalFighterInput,
  defender: TacticalFighterInput,
  move: ViceMove,
  dimension: BattleDimensionId = 'sky_deck',
  distance: CombatDistance = 'mid'
): DamageBreakdown {
  const atkTypes = getSpeciesPokemonTypes(attacker.speciesId);
  const defTypes = getSpeciesPokemonTypes(defender.speciesId);
  const moveType = ELEMENT_TO_POKEMON_TYPE[move.element] ?? atkTypes[0];

  const typeMultiplier =
    move.category === 'heal' || move.category === 'buff'
      ? 1.0
      : getPokemonTypeMultiplier(moveType, defTypes);

  const stabMultiplier =
    move.category === 'heal' || move.category === 'buff'
      ? 1.0
      : computeStabMultiplier(moveType, atkTypes, attacker.isAceLockedIn);

  const weapon = attacker.weaponId ? TOWER_WEAPONS[attacker.weaponId] : null;
  const distanceMultiplier = getDistanceWeaponMultiplier(distance, weapon?.rangeTag);
  const dim = BATTLE_DIMENSIONS[dimension] ?? BATTLE_DIMENSIONS.sky_deck;

  const atkStatus = STATUS_META[attacker.status ?? 'none'];
  const defStatus = STATUS_META[defender.status ?? 'none'];

  let classBonusMult = 1.0;
  let critChance = 0.08 + ((attacker.secretStats?.luck ?? 18) / 100) * 0.09;
  let defIgnore = 0;
  let lifestealRatio = 0;

  if (attacker.classId === 'martial_artist' && move.category === 'attack') classBonusMult *= 1.22;
  if (
    attacker.classId === 'ancient_artist' &&
    (move.category === 'special' || move.category === 'ultimate')
  ) {
    classBonusMult *= 1.18;
  }
  if (attacker.classId === 'sharpshooter') {
    critChance += 0.16;
    defIgnore = 0.15;
  }
  if (attacker.classId === 'necromancer') {
    lifestealRatio = 0.18;
  }
  if (attacker.isAceLockedIn) {
    critChance += 0.16;
  }
  if (weapon?.critBonus) {
    critChance += weapon.critBonus;
  }
  critChance = Math.min(0.75, Math.max(0.04, critChance));

  const dodgeChance = defender.isAceLockedIn ? 0.16 : 0.03;

  const evolutionUltMult =
    move.category === 'ultimate'
      ? attacker.evolutionStage >= 3
        ? 1.24
        : attacker.evolutionStage === 2
        ? 1.12
        : 1.0
      : 1.0;

  if (move.category === 'heal' || move.category === 'buff' || move.power <= 0 || typeMultiplier === 0) {
    return {
      minDamage: 0,
      expectedDamage: 0,
      maxDamage: 0,
      critDamage: 0,
      typeMultiplier,
      stabMultiplier,
      distanceMultiplier,
      dimensionAtkMult: dim.atkMult,
      dimensionDefMult: dim.defMult,
      classBonusMult,
      weaponPowerBonus: weapon?.atkBonus ?? 0,
      evolutionUltMult,
      critChance,
      dodgeChance,
      lifestealRatio,
      moveType,
      defenderTypes: defTypes,
      isImmune: move.power > 0 && typeMultiplier === 0,
    };
  }

  const aStats = computeEffectiveStats(attacker);
  const dStats = computeEffectiveStats(defender);

  const aceAtkScale = attacker.isAceLockedIn ? 1.18 : 1.0;
  const aceDefScale = defender.isAceLockedIn ? 1.18 : 1.0;
  const ancientDefScale = defender.classId === 'ancient_artist' ? 1.1 : 1.0;

  const effAtk = aStats.attack * dim.atkMult * aceAtkScale * atkStatus.atkMod;
  const effDef = Math.max(
    18,
    dStats.defense * dim.defMult * aceDefScale * ancientDefScale * defStatus.defMod * (1 - defIgnore) * 1.45
  );

  const resolveShield = 1 - (Math.min(100, Math.max(0, defender.secretStats?.resolve ?? 18)) / 100) * 0.08;
  const auraSyncBonus =
    move.category === 'ultimate'
      ? 1 + (Math.min(100, Math.max(0, attacker.secretStats?.auraSync ?? 18)) / 100) * 0.09
      : 1.0;

  const raw =
    ((move.power * evolutionUltMult * effAtk) / effDef) *
    (0.95 + Math.max(1, attacker.level) * 0.012) *
    typeMultiplier *
    stabMultiplier *
    distanceMultiplier *
    classBonusMult *
    resolveShield *
    auraSyncBonus;

  const minDamage = Math.max(8, Math.round(raw * 0.92));
  const expectedDamage = Math.max(8, Math.round(raw));
  const maxDamage = Math.max(8, Math.round(raw * 1.08));
  const critDamage = Math.max(12, Math.round(raw * 1.45));

  return {
    minDamage,
    expectedDamage,
    maxDamage,
    critDamage,
    typeMultiplier,
    stabMultiplier,
    distanceMultiplier,
    dimensionAtkMult: dim.atkMult,
    dimensionDefMult: dim.defMult,
    classBonusMult,
    weaponPowerBonus: weapon?.atkBonus ?? 0,
    evolutionUltMult,
    critChance,
    dodgeChance,
    lifestealRatio,
    moveType,
    defenderTypes: defTypes,
    isImmune: false,
  };
}

/** Suggests end-of-turn HP delta from an active status effect. */
export function computeStatusTick(status: ActiveStatus, maxHp: number): {
  hpDelta: number;
  nextStatus: ActiveStatus;
} {
  if (status.id === 'none' || status.turnsRemaining <= 0) {
    return { hpDelta: 0, nextStatus: { id: 'none', turnsRemaining: 0 } };
  }
  const meta = STATUS_META[status.id];
  const hpDelta = meta.endTurnHpFrac === 0 ? 0 : Math.round(maxHp * meta.endTurnHpFrac);
  const left = status.turnsRemaining - 1;
  return {
    hpDelta,
    nextStatus: left > 0 ? { id: status.id, turnsRemaining: left } : { id: 'none', turnsRemaining: 0 },
  };
}

export interface AiMoveDecision {
  move: ViceMove;
  preferredDistance: CombatDistance;
  score: number;
  reason: string;
}

/**
 * Smart tactical AI move selector for Battle Tower floors, NPC bosses & Matchup Lab simulations.
 * Scores kill-range checks, type chart multipliers, energy costs, healing thresholds, and spacing.
 */
export function smartChooseMove(
  actor: TacticalFighterInput,
  target: TacticalFighterInput,
  dimension: BattleDimensionId,
  distance: CombatDistance,
  difficulty: 'normal' | 'elite' | 'sovereign' = 'elite'
): AiMoveDecision {
  const sp = VICE_SPECIES[actor.speciesId];
  const energy = actor.energy ?? 100;
  const maxHp = actor.maxHp ?? computeEffectiveStats(actor).maxHp;
  const curHp = actor.currentHp ?? maxHp;
  const hpRatio = curHp / Math.max(1, maxHp);
  const targetHp = target.currentHp ?? computeEffectiveStats(target).maxHp;

  // Optimal distance based on actor's equipped weapon (if any)
  const wRange = actor.weaponId ? TOWER_WEAPONS[actor.weaponId]?.rangeTag : undefined;
  const preferredDistance: CombatDistance =
    wRange === 'Close' ? 'close' : wRange === 'Long' ? 'far' : 'mid';

  let best: AiMoveDecision | null = null;

  for (const move of sp.moves) {
    if (move.energyCost > energy) continue;
    let score = 0;
    let reason = 'Solid pressure';

    if (move.category === 'heal') {
      const doctorBoost = actor.classId === 'doctor' ? 1.35 : 1.0;
      if (hpRatio < 0.36) {
        score = 185 * doctorBoost;
        reason = 'Critical recovery window';
      } else if (hpRatio < 0.58) {
        score = 88 * doctorBoost;
        reason = 'Mid-fight sustain';
      } else {
        score = 10;
        reason = 'Healthy — delay heal';
      }
    } else if (move.category === 'buff') {
      score = hpRatio > 0.5 ? 62 : 24;
      reason = 'Setup tempo buff';
    } else {
      const bd = calculateTacticalDamage(actor, target, move, dimension, distance);
      if (bd.isImmune) {
        score = -50;
        reason = 'Blocked by immunity (0×)';
      } else {
        const expectedWithCrit = bd.expectedDamage * (1 + bd.critChance * 0.45);
        score = expectedWithCrit;
        if (bd.expectedDamage >= targetHp) {
          score += 240;
          reason = 'KO finishing blow!';
        } else if (bd.typeMultiplier >= 2) {
          score += 40;
          reason = `Super Effective (${bd.typeMultiplier}×)`;
        } else if (move.category === 'ultimate') {
          score += difficulty === 'sovereign' ? 35 : 22;
          reason = 'Signature Ultimate burst';
        } else if (bd.typeMultiplier <= 0.5) {
          score *= 0.72;
          reason = `Resisted (${bd.typeMultiplier}×)`;
        }
        // Preserve energy slightly if weak attack costs high energy
        if (difficulty === 'sovereign' && move.energyCost > 0 && bd.expectedDamage < targetHp * 0.3) {
          score -= move.energyCost * 0.25;
        }
      }
    }

    if (!best || score > best.score) {
      best = { move, preferredDistance, score, reason };
    }
  }

  return (
    best ?? {
      move: sp.moves[0],
      preferredDistance,
      score: 1,
      reason: 'Fallback basic strike',
    }
  );
}

/** Finds top counter-species from all 29 canonical Vices & Real-Time Fakémon against a target. */
export function rankBestCounters(
  targetSpeciesId: ViceId,
  level = 50,
  dimension: BattleDimensionId = 'sky_deck',
  limit = 5
): { speciesId: ViceId; name: string; bestMult: number; peakDamage: number; isFakemon: boolean }[] {
  const defender: TacticalFighterInput = {
    speciesId: targetSpeciesId,
    level,
    evolutionStage: level >= 65 ? 3 : level >= 30 ? 2 : 1,
    classId: null,
    isAceLockedIn: false,
    weaponId: null,
  };

  const rows = (Object.keys(VICE_SPECIES) as ViceId[])
    .filter((id) => id !== targetSpeciesId)
    .map((id) => {
      const sp = VICE_SPECIES[id];
      const attacker: TacticalFighterInput = {
        speciesId: id,
        level,
        evolutionStage: defender.evolutionStage,
        classId: null,
        isAceLockedIn: false,
        weaponId: null,
      };
      let bestMult = 0;
      let peakDamage = 0;
      for (const mv of sp.moves) {
        if (mv.power <= 0) continue;
        const bd = calculateTacticalDamage(attacker, defender, mv, dimension, 'mid');
        if (bd.typeMultiplier > bestMult) bestMult = bd.typeMultiplier;
        if (bd.expectedDamage > peakDamage) peakDamage = bd.expectedDamage;
      }
      return {
        speciesId: id,
        name: sp.name,
        bestMult,
        peakDamage,
        isFakemon: Boolean(sp.isFakemon),
      };
    });

  rows.sort((a, b) => b.peakDamage - a.peakDamage || b.bestMult - a.bestMult);
  return rows.slice(0, limit);
}

/**
 * Deterministic Monte-Carlo 1v1 Battle T.O.W.E.R. simulator powering the interactive Matchup Lab
 * and Vitest combat regression suite.
 */
export function simulateMatchup1v1(
  attackerInit: TacticalFighterInput,
  defenderInit: TacticalFighterInput,
  dimension: BattleDimensionId = 'sky_deck',
  distance: CombatDistance = 'mid',
  trials = 80,
  seed = 20261207
): SimulationSummary {
  const safeTrials = Math.max(1, Math.min(500, Math.round(trials)));
  const rng = createSeededRng(seed);
  const dim = BATTLE_DIMENSIONS[dimension] ?? BATTLE_DIMENSIONS.sky_deck;

  const aBase = computeEffectiveStats(attackerInit);
  const dBase = computeEffectiveStats(defenderInit);

  let attackerWins = 0;
  let defenderWins = 0;
  let totalTurns = 0;
  let sumAHpPct = 0;
  let sumDHpPct = 0;
  let aceToughOutsTriggered = 0;

  for (let t = 0; t < safeTrials; t++) {
    let aHp = aBase.maxHp;
    let dHp = dBase.maxHp;
    let aEn = 35;
    let dEn = 35;
    let aToughUsed = false;
    let dToughUsed = false;
    let curDist: CombatDistance = distance;
    let turn = 0;

    const executeTurn = (isAttacker: boolean) => {
      const act = isAttacker
        ? { ...attackerInit, currentHp: aHp, maxHp: aBase.maxHp, energy: aEn }
        : { ...defenderInit, currentHp: dHp, maxHp: dBase.maxHp, energy: dEn };
      const tgt = isAttacker
        ? { ...defenderInit, currentHp: dHp, maxHp: dBase.maxHp, energy: dEn }
        : { ...attackerInit, currentHp: aHp, maxHp: aBase.maxHp, energy: aEn };

      const dec = smartChooseMove(act, tgt, dimension, curDist, 'elite');
      const mv = dec.move;

      if (rng() < 0.25) curDist = dec.preferredDistance;

      const enGain =
        (mv.energyCost === 0 ? 22 : -mv.energyCost) +
        dim.energyGainBonus +
        (act.classId === 'martial_artist' && mv.category === 'attack' ? 10 : 0);

      if (isAttacker) aEn = Math.max(0, Math.min(100, aEn + enGain));
      else dEn = Math.max(0, Math.min(100, dEn + enGain));

      if (mv.category === 'heal') {
        const healFrac = act.classId === 'doctor' ? 0.34 : 0.25;
        if (isAttacker) aHp = Math.min(aBase.maxHp, aHp + Math.round(aBase.maxHp * healFrac));
        else dHp = Math.min(dBase.maxHp, dHp + Math.round(dBase.maxHp * healFrac));
      } else if (mv.power > 0) {
        const bd = calculateTacticalDamage(act, tgt, mv, dimension, curDist);
        if (!bd.isImmune && rng() >= bd.dodgeChance) {
          const isCrit = rng() < bd.critChance;
          const variance = 0.92 + rng() * 0.16;
          const dmg = Math.max(
            8,
            Math.round(bd.expectedDamage * variance * (isCrit ? 1.45 : 1.0))
          );

          if (isAttacker) {
            dHp -= dmg;
            if (dHp <= 0 && defenderInit.isAceLockedIn && !dToughUsed) {
              dHp = 1;
              dToughUsed = true;
              aceToughOutsTriggered += 1;
            }
            if (bd.lifestealRatio > 0) {
              aHp = Math.min(aBase.maxHp, aHp + Math.max(1, Math.round(dmg * bd.lifestealRatio)));
            }
          } else {
            aHp -= dmg;
            if (aHp <= 0 && attackerInit.isAceLockedIn && !aToughUsed) {
              aHp = 1;
              aToughUsed = true;
              aceToughOutsTriggered += 1;
            }
            if (bd.lifestealRatio > 0) {
              dHp = Math.min(dBase.maxHp, dHp + Math.max(1, Math.round(dmg * bd.lifestealRatio)));
            }
          }
        }
      }

      // Doctor class passive 6% end-of-turn regen
      if (act.classId === 'doctor') {
        if (isAttacker && aHp > 0) aHp = Math.min(aBase.maxHp, aHp + Math.round(aBase.maxHp * 0.06));
        if (!isAttacker && dHp > 0) dHp = Math.min(dBase.maxHp, dHp + Math.round(dBase.maxHp * 0.06));
      }
    };

    while (aHp > 0 && dHp > 0 && turn < 40) {
      turn += 1;
      const aFirst = aBase.speed === dBase.speed ? rng() < 0.5 : aBase.speed > dBase.speed;
      if (aFirst) {
        executeTurn(true);
        if (dHp > 0) executeTurn(false);
      } else {
        executeTurn(false);
        if (aHp > 0) executeTurn(true);
      }
    }

    totalTurns += turn;
    if (aHp >= dHp) attackerWins += 1;
    else defenderWins += 1;
    sumAHpPct += Math.max(0, aHp) / aBase.maxHp;
    sumDHpPct += Math.max(0, dHp) / dBase.maxHp;
  }

  return {
    trials: safeTrials,
    attackerWins,
    defenderWins,
    winRatePct: Math.round((attackerWins / safeTrials) * 1000) / 10,
    avgTurns: Math.round((totalTurns / safeTrials) * 10) / 10,
    avgAttackerHpLeftPct: Math.round((sumAHpPct / safeTrials) * 1000) / 10,
    avgDefenderHpLeftPct: Math.round((sumDHpPct / safeTrials) * 1000) / 10,
    aceToughOutsTriggered,
  };
}

/** Validates class names exist for clean label lookups in Matchup Lab. */
export function getClassDisplayName(classId: TowerClassId | null): string {
  if (!classId) return 'Unassigned';
  return TOWER_CLASSES[classId]?.name ?? classId;
}
