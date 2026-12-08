import { describe, expect, it } from 'vitest';
import {
  calculateTacticalDamage,
  computeDefensiveProfile,
  computeEffectiveStats,
  computeStabMultiplier,
  computeStatusTick,
  rankBestCounters,
  simulateMatchup1v1,
  smartChooseMove,
  type TacticalFighterInput,
} from '../../src/engine/battleEngine';
import { VICE_SPECIES } from '../../src/data/vices';

describe('Tactical Battle Engine & Smart AI', () => {
  it('stacks Ace LOCKED-IN S.T.A.B. to exact 2.25x (1.5x x 1.5x)', () => {
    expect(computeStabMultiplier('Fire', ['Water'], false)).toBe(1.0);
    expect(computeStabMultiplier('Fire', ['Fire'], false)).toBe(1.5);
    expect(computeStabMultiplier('Fire', ['Fire'], true)).toBeCloseTo(2.25, 6);
    expect(computeStabMultiplier('Ghost', ['Dragon', 'Ghost'], true)).toBeCloseTo(2.25, 6);
  });

  it('scales evolution stages strictly upward (Stage I < Stage II < Stage III)', () => {
    const base: TacticalFighterInput = {
      speciesId: 'solflare',
      level: 65,
      evolutionStage: 1,
      classId: null,
      isAceLockedIn: false,
      weaponId: null,
    };
    const s1 = computeEffectiveStats({ ...base, evolutionStage: 1 });
    const s2 = computeEffectiveStats({ ...base, evolutionStage: 2 });
    const s3 = computeEffectiveStats({ ...base, evolutionStage: 3 });
    expect(s2.maxHp).toBeGreaterThan(s1.maxHp);
    expect(s3.maxHp).toBeGreaterThan(s2.maxHp);
    expect(s3.attack).toBeGreaterThan(s2.attack);
  });

  it('gives higher damage with Ace LOCKED-IN + favorable dimension + optimal weapon distance', () => {
    const move = VICE_SPECIES.solflare.moves.find((m) => m.power > 0)!;
    const def: TacticalFighterInput = {
      speciesId: 'verdantix',
      level: 50,
      evolutionStage: 2,
      classId: null,
      isAceLockedIn: false,
      weaponId: null,
    };
    const normalAtk: TacticalFighterInput = {
      speciesId: 'solflare',
      level: 50,
      evolutionStage: 2,
      classId: null,
      isAceLockedIn: false,
      weaponId: 'lava-sword',
    };
    const aceAtk: TacticalFighterInput = {
      ...normalAtk,
      classId: 'ace',
      isAceLockedIn: true,
    };

    const bdNormal = calculateTacticalDamage(normalAtk, def, move, 'sky_deck', 'far');
    const bdAce = calculateTacticalDamage(aceAtk, def, move, 'crimson_rift', 'close');
    expect(bdNormal.typeMultiplier).toBe(2);
    expect(bdAce.stabMultiplier).toBeCloseTo(2.25, 5);
    expect(bdAce.distanceMultiplier).toBeCloseTo(1.18, 4);
    expect(bdAce.expectedDamage).toBeGreaterThan(bdNormal.expectedDamage * 1.8);
  });

  it('ticks Burn, Hex, and Aegis status effects accurately across turns', () => {
    const burn = computeStatusTick({ id: 'burn', turnsRemaining: 2 }, 200);
    expect(burn.hpDelta).toBe(-14);
    expect(burn.nextStatus).toEqual({ id: 'burn', turnsRemaining: 1 });

    const aegis = computeStatusTick({ id: 'aegis', turnsRemaining: 1 }, 200);
    expect(aegis.hpDelta).toBe(10);
    expect(aegis.nextStatus).toEqual({ id: 'none', turnsRemaining: 0 });
  });

  it('computes complete 18-type defensive profile summing to 18 types', () => {
    const prof = computeDefensiveProfile('draghastor');
    const total =
      prof.quadWeak.length +
      prof.weak.length +
      prof.neutral.length +
      prof.resist.length +
      prof.quadResist.length +
      prof.immune.length;
    expect(total).toBe(18);
  });

  it('ranks top 5 canonical counters cleanly and excludes the target itself', () => {
    const top = rankBestCounters('ferrumax', 50, 'sky_deck', 5);
    expect(top).toHaveLength(5);
    expect(top.every((c) => c.speciesId !== 'ferrumax')).toBe(true);
    expect(top[0].peakDamage).toBeGreaterThanOrEqual(top[4].peakDamage);
  });

  it('runs smart AI decision making and reproducible seeded Monte-Carlo 1v1 simulation', () => {
    const atk: TacticalFighterInput = {
      speciesId: 'solflare',
      level: 60,
      evolutionStage: 2,
      classId: 'ace',
      isAceLockedIn: true,
      weaponId: 'lava-sword',
    };
    const def: TacticalFighterInput = {
      speciesId: 'verdantix',
      level: 60,
      evolutionStage: 2,
      classId: null,
      isAceLockedIn: false,
      weaponId: null,
    };

    const aiPick = smartChooseMove(atk, def, 'solar_sanctum', 'close', 'sovereign');
    expect(aiPick.move).toBeDefined();
    expect(aiPick.preferredDistance).toBe('close');

    const runA = simulateMatchup1v1(atk, def, 'solar_sanctum', 'close', 60, 4242);
    const runB = simulateMatchup1v1(atk, def, 'solar_sanctum', 'close', 60, 4242);
    expect(runA).toEqual(runB); // 100% deterministic with same seed!
    expect(runA.attackerWins + runA.defenderWins).toBe(60);
    expect(runA.winRatePct).toBeGreaterThan(75);
  });
});
