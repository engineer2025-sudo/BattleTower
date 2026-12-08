import { describe, expect, it } from 'vitest';
import { VICE_SPECIES } from '../../src/data/vices';
import {
  EXAM_QUESTIONS,
  POKEMON_TYPES,
  TOWER_CLASS_LIST,
  TOWER_CLASSES,
  TOWER_FAKEMON_LIST,
  TOWER_POKEDEX_FACTS,
  TOWER_WEAPON_LIST,
} from '../../src/data/towerCanon';
import { NPC_LIST } from '../../src/data/npcs';
import { WARDROBE_ITEMS } from '../../src/data/wardrobe';
import { TOWER_FLOORS } from '../../src/data/tower';
import { RACE_CHECKPOINTS } from '../../src/data/raceCircuit';
import {
  TYPE_CHART_MATRIX,
  TYPE_ORDER,
  getEffectivenessLabel,
  getPokemonTypeMultiplier,
} from '../../src/data/typeChart';
import {
  BATTLE_DIMENSIONS,
  DAILY_CONTRACTS,
  STUNT_RAMPS,
  WILD_RIFTS,
  WORLD_STASHES,
  calculateCaptureChance,
  getDistanceWeaponMultiplier,
} from '../../src/data/openWorldExtras';
import { SPECIES_FIELD_NOTES } from '../../src/data/speciesLore';
import { ACHIEVEMENTS, PRESTIGE_RANKS, TOTAL_ACHIEVEMENT_POINTS } from '../../src/data/achievements';
import { CITY_LANDMARKS, SNAPMATIC_CHALLENGES } from '../../src/data/cityLandmarks';
import type { ViceId } from '../../src/types/game';

describe('Battle T.O.W.E.R. Canonical Integrity', () => {
  it('contains strictly the 7 user-given NPCs (ZERO invented characters)', () => {
    expect(NPC_LIST).toHaveLength(7);
    const names = NPC_LIST.map((n) => n.name);
    expect(names).toContain('Carr');
    expect(names).toContain('Gentleman Fabian');
    expect(names).toContain('Radiance');
    expect(names).toContain('Lord Context (L)');
    expect(names).toContain('Senior (L)');
    expect(names).toContain('Anika');
    expect(names).toContain('THE OWNER');
    expect(names).not.toContain('Madame Camille');
    expect(names).not.toContain('Viktor "Ace" Vance');
    expect(names).not.toContain('Elena Sol');
    expect(names).not.toContain('DJ Sol');
    expect(names).not.toContain('Dr. Maris');
  });

  it('contains strictly the 23 canonical Real-Time Fakémon verbatim (ZERO invented Vices)', () => {
    const allSpecies = Object.values(VICE_SPECIES);
    expect(allSpecies).toHaveLength(23);
    expect(TOWER_FAKEMON_LIST).toHaveLength(23);

    const expectedFakemons = [
      'Taybel',
      'Noob',
      'Ritrockol',
      'Among Us',
      'Frugue',
      'Chillmantis',
      'Fangborn',
      'Discaled',
      'Magistreel',
      'Virex',
      'Valididdly',
      'Raikitsu',
      'Viscosythe',
      'Wingz07',
      'Japanese Symbol for Beginner',
      'Draghastor',
      'Chromatic',
      'Videochairaquazaex',
      'Egnever',
      'sed.____',
      'Dayrazaqaz',
      'Isor',
      'Calyrex-Hollow Rider',
    ];
    const actualNames = TOWER_FAKEMON_LIST.map((f) => f.name);
    expect(actualNames).toEqual(expectedFakemons);
  });

  it('has complete archival field notes for every one of the 29 species', () => {
    for (const id of Object.keys(VICE_SPECIES) as ViceId[]) {
      const note = SPECIES_FIELD_NOTES[id];
      expect(note, `Missing field note for ${id}`).toBeDefined();
      expect(note.speciesId).toBe(id);
      expect(note.archiveEntry.length).toBeGreaterThan(20);
    }
  });

  it('enforces all 6 canonical classes and exact class-switch items', () => {
    expect(TOWER_CLASS_LIST).toHaveLength(6);
    expect(TOWER_CLASSES.ace.requiredItemLabel.toUpperCase()).toContain('NONE');
    expect(TOWER_CLASSES.necromancer.requiredItemLabel).toContain('Scythe');
    expect(TOWER_CLASSES.ancient_artist.requiredItemLabel).toContain('Ancient Shard');
    expect(TOWER_CLASSES.martial_artist.requiredItemLabel).toContain('Scroll');
    expect(TOWER_CLASSES.doctor.requiredItemLabel).toContain('Glowing Diamond');
    expect(TOWER_CLASSES.sharpshooter.requiredItemLabel).toContain('Infused Dark Arrow');
  });

  it('includes all 17 original weapons + Ancient Series (Ancient Shards, 1 TB RAM Sword, Greatsword)', () => {
    expect(TOWER_WEAPON_LIST).toHaveLength(20);
    const names = new Set(TOWER_WEAPON_LIST.map((w) => w.name));
    for (const req of [
      'Chanook',
      'Pistol',
      'Knife',
      'Switchblade',
      'Ancient-Switchblade',
      'Ancient Shards',
      'Ancient Sword',
      'Ancient Greatsword',
      'Lava-Sword',
      'Ancient-Shield',
      'AK-47',
      'Greatsword',
      'Shuriken',
      'Axe',
      'Cursed Anchor',
      "Doctor's Knife",
      'Scythe',
      'DEPINS',
      'Kunai',
      'Isoluney',
    ]) {
      expect(names.has(req), `Missing weapon ${req}`).toBe(true);
    }
    const ancientSword = TOWER_WEAPON_LIST.find((w) => w.id === 'ancient-sword')!;
    expect(ancientSword.usdPrice).toBe(8_500); // 1 TB DDR5 ECC server RAM in USD
    expect(ancientSword.price).toBe(85_000_000); // $8,500 * ₽10,000 weak Pokédollars
  });

  it('verifies Pokédex lore numbers, 3-lives/Lv.0 ban, and Ace stacked S.T.A.B.', () => {
    expect(POKEMON_TYPES).toHaveLength(18);
    expect(TOWER_POKEDEX_FACTS.totalPokedex).toBe(1025);
    expect(TOWER_POKEDEX_FACTS.totalLegendaries).toBe(94);
    expect(TOWER_POKEDEX_FACTS.totalMythicals).toBe(23);
    expect(TOWER_POKEDEX_FACTS.allLegendariesAreMythicals).toBe(false);
    expect(TOWER_POKEDEX_FACTS.startingLives).toBe(3);
    expect(TOWER_POKEDEX_FACTS.maxAcesAllowed).toBe(1);
    expect(
      TOWER_POKEDEX_FACTS.baseStabMultiplier * TOWER_POKEDEX_FACTS.aceExtraStabMultiplier
    ).toBeCloseTo(2.25, 5);
    expect(EXAM_QUESTIONS.length).toBeGreaterThanOrEqual(12);
  });

  it('validates all 324 cells of the 18x18 Pokémon Type Effectiveness matrix', () => {
    expect(TYPE_ORDER).toHaveLength(18);
    const allowed = new Set([0, 0.5, 1, 2]);
    let cellCount = 0;
    for (const atk of TYPE_ORDER) {
      for (const def of TYPE_ORDER) {
        const val = TYPE_CHART_MATRIX[atk][def];
        expect(allowed.has(val), `Invalid multiplier ${atk}->${def}: ${val}`).toBe(true);
        cellCount += 1;
      }
    }
    expect(cellCount).toBe(324);
    expect(getPokemonTypeMultiplier('Normal', ['Ghost'])).toBe(0);
    expect(getPokemonTypeMultiplier('Electric', ['Ground'])).toBe(0);
    expect(getPokemonTypeMultiplier('Dragon', ['Fairy'])).toBe(0);
    expect(getPokemonTypeMultiplier('Fighting', ['Ghost'])).toBe(0);
    expect(getPokemonTypeMultiplier('Poison', ['Steel'])).toBe(0);
    expect(getPokemonTypeMultiplier('Ground', ['Flying'])).toBe(0);
    expect(getPokemonTypeMultiplier('Psychic', ['Dark'])).toBe(0);
    expect(getPokemonTypeMultiplier('Ghost', ['Normal'])).toBe(0);
    expect(getPokemonTypeMultiplier('Ice', ['Dragon', 'Flying'])).toBe(4);
    expect(getPokemonTypeMultiplier('Fire', ['Water', 'Dragon'])).toBe(0.25);
    expect(getEffectivenessLabel(4)?.label).toContain('4×');
    expect(getEffectivenessLabel(0)?.label).toContain('IMMUNE');
  });

  it('validates La Boutique 5 T-Shirts, 10 Tower floors, 12 Race gates & open-world assets', () => {
    const tshirts = WARDROBE_ITEMS.filter((w) => w.id.startsWith('tshirt-'));
    expect(tshirts).toHaveLength(5);
    expect(TOWER_FLOORS).toHaveLength(10);
    expect(RACE_CHECKPOINTS).toHaveLength(12);
    expect(WORLD_STASHES).toHaveLength(12);
    expect(STUNT_RAMPS).toHaveLength(4);
    expect(WILD_RIFTS).toHaveLength(6);
    expect(Object.keys(BATTLE_DIMENSIONS)).toHaveLength(5);
    expect(DAILY_CONTRACTS).toHaveLength(8);
    expect(ACHIEVEMENTS).toHaveLength(36);
    expect(PRESTIGE_RANKS).toHaveLength(8);
    expect(TOTAL_ACHIEVEMENT_POINTS).toBeGreaterThan(1020);
    expect(CITY_LANDMARKS.length).toBeGreaterThanOrEqual(7);
    expect(SNAPMATIC_CHALLENGES.length).toBeGreaterThanOrEqual(6);

    const npcIds = new Set(NPC_LIST.map((n) => n.id));
    for (const c of DAILY_CONTRACTS) {
      expect(npcIds.has(c.issuerNpcId)).toBe(true);
    }
    for (const lm of CITY_LANDMARKS) {
      if (lm.residentNpcId) expect(npcIds.has(lm.residentNpcId)).toBe(true);
    }
  });

  it('validates capture probabilities and distance x weapon synergy', () => {
    const fullHp = calculateCaptureChance(100, 100, 1.0, 18);
    const lowHp = calculateCaptureChance(12, 100, 1.0, 18);
    const sov = calculateCaptureChance(12, 100, 1.85, 60);
    expect(fullHp).toBeGreaterThanOrEqual(0.12);
    expect(lowHp).toBeGreaterThan(fullHp);
    expect(sov).toBeGreaterThan(lowHp);
    expect(sov).toBeLessThanOrEqual(0.96);

    expect(getDistanceWeaponMultiplier('close', 'Close')).toBeCloseTo(1.18, 4);
    expect(getDistanceWeaponMultiplier('mid', 'Mid')).toBeCloseTo(1.15, 4);
    expect(getDistanceWeaponMultiplier('far', 'Long')).toBeCloseTo(1.2, 4);
  });
});
