import type { PokemonType, ViceElement } from '../types/game';

/** Ordered list of all 18 canonical Pokémon types (matches EPokemonType in UE5). */
export const TYPE_ORDER: PokemonType[] = [
  'Normal',
  'Fire',
  'Water',
  'Electric',
  'Grass',
  'Ice',
  'Fighting',
  'Poison',
  'Ground',
  'Flying',
  'Psychic',
  'Bug',
  'Rock',
  'Ghost',
  'Dragon',
  'Dark',
  'Steel',
  'Fairy',
];

export const TYPE_COLORS: Record<PokemonType, string> = {
  Normal: '#a8a77a',
  Fire: '#ee8130',
  Water: '#6390f0',
  Electric: '#f7d02c',
  Grass: '#7ac74c',
  Ice: '#96d9d6',
  Fighting: '#c22e28',
  Poison: '#a33ea1',
  Ground: '#e2bf65',
  Flying: '#a98ff3',
  Psychic: '#f95587',
  Bug: '#a6b91a',
  Rock: '#b6a136',
  Ghost: '#735797',
  Dragon: '#6f35fc',
  Dark: '#705746',
  Steel: '#b7b7ce',
  Fairy: '#d685ad',
};

/**
 * Full canonical 18x18 Pokémon Type Effectiveness Chart (Gen VI–IX).
 * Row = Attacking Type, Col = Defending Type.
 * Values: 2 = Super Effective, 0.5 = Not Very Effective, 0 = Immune (default 1).
 */
const SUPER_EFFECTIVE: Record<PokemonType, PokemonType[]> = {
  Normal: [],
  Fire: ['Grass', 'Ice', 'Bug', 'Steel'],
  Water: ['Fire', 'Ground', 'Rock'],
  Electric: ['Water', 'Flying'],
  Grass: ['Water', 'Ground', 'Rock'],
  Ice: ['Grass', 'Ground', 'Flying', 'Dragon'],
  Fighting: ['Normal', 'Ice', 'Rock', 'Dark', 'Steel'],
  Poison: ['Grass', 'Fairy'],
  Ground: ['Fire', 'Electric', 'Poison', 'Rock', 'Steel'],
  Flying: ['Grass', 'Fighting', 'Bug'],
  Psychic: ['Fighting', 'Poison'],
  Bug: ['Grass', 'Psychic', 'Dark'],
  Rock: ['Fire', 'Ice', 'Flying', 'Bug'],
  Ghost: ['Psychic', 'Ghost'],
  Dragon: ['Dragon'],
  Dark: ['Psychic', 'Ghost'],
  Steel: ['Ice', 'Rock', 'Fairy'],
  Fairy: ['Fighting', 'Dragon', 'Dark'],
};

const NOT_VERY_EFFECTIVE: Record<PokemonType, PokemonType[]> = {
  Normal: ['Rock', 'Steel'],
  Fire: ['Fire', 'Water', 'Rock', 'Dragon'],
  Water: ['Water', 'Grass', 'Dragon'],
  Electric: ['Electric', 'Grass', 'Dragon'],
  Grass: ['Fire', 'Grass', 'Poison', 'Flying', 'Bug', 'Dragon', 'Steel'],
  Ice: ['Fire', 'Water', 'Ice', 'Steel'],
  Fighting: ['Poison', 'Flying', 'Psychic', 'Bug', 'Fairy'],
  Poison: ['Poison', 'Ground', 'Rock', 'Ghost'],
  Ground: ['Grass', 'Bug'],
  Flying: ['Electric', 'Rock', 'Steel'],
  Psychic: ['Psychic', 'Steel'],
  Bug: ['Fire', 'Fighting', 'Poison', 'Flying', 'Ghost', 'Steel', 'Fairy'],
  Rock: ['Fighting', 'Ground', 'Steel'],
  Ghost: ['Dark'],
  Dragon: ['Steel'],
  Dark: ['Fighting', 'Dark', 'Fairy'],
  Steel: ['Fire', 'Water', 'Electric', 'Steel'],
  Fairy: ['Fire', 'Poison', 'Steel'],
};

const IMMUNE: Partial<Record<PokemonType, PokemonType[]>> = {
  Normal: ['Ghost'],
  Electric: ['Ground'],
  Fighting: ['Ghost'],
  Poison: ['Steel'],
  Ground: ['Flying'],
  Psychic: ['Dark'],
  Ghost: ['Normal'],
  Dragon: ['Fairy'],
};

/** Pre-computed dense 18x18 effectiveness matrix for fast lookup & UE5 export. */
export const TYPE_CHART_MATRIX: Record<PokemonType, Record<PokemonType, number>> = (() => {
  const m = {} as Record<PokemonType, Record<PokemonType, number>>;
  for (const atk of TYPE_ORDER) {
    const row = {} as Record<PokemonType, number>;
    for (const def of TYPE_ORDER) {
      if (IMMUNE[atk]?.includes(def)) row[def] = 0;
      else if (SUPER_EFFECTIVE[atk].includes(def)) row[def] = 2;
      else if (NOT_VERY_EFFECTIVE[atk].includes(def)) row[def] = 0.5;
      else row[def] = 1;
    }
    m[atk] = row;
  }
  return m;
})();

/** Maps core Vice elements to their closest canonical Pokémon type when a move lacks explicit typing. */
export const ELEMENT_TO_POKEMON_TYPE: Record<ViceElement, PokemonType> = {
  solar: 'Fire',
  cyber: 'Electric',
  abyss: 'Water',
  flora: 'Grass',
  shadow: 'Ghost',
  steel: 'Steel',
};

/** Computes exact canonical single or dual-type effectiveness (0, 0.25, 0.5, 1, 2, or 4). */
export function getPokemonTypeMultiplier(
  attackType: PokemonType,
  defenderTypes: [PokemonType, PokemonType?]
): number {
  const primary = TYPE_CHART_MATRIX[attackType][defenderTypes[0]] ?? 1;
  const secondary = defenderTypes[1] ? (TYPE_CHART_MATRIX[attackType][defenderTypes[1]] ?? 1) : 1;
  return primary * secondary;
}

/** Human-readable matchup label for BattleHUD floating damage & tooltips. */
export function getEffectivenessLabel(mult: number): { label: string; color: string } | null {
  if (mult === 0) return { label: 'IMMUNE (0×)', color: '#94a3b8' };
  if (mult >= 3.5) return { label: 'ULTRA EFFECTIVE (4×)!', color: '#fde047' };
  if (mult >= 1.5) return { label: 'SUPER EFFECTIVE!', color: '#4ade80' };
  if (mult <= 0.35) return { label: 'DOUBLE RESIST (0.25×)', color: '#fb7185' };
  if (mult < 0.85) return { label: 'RESISTED', color: '#cbd5e1' };
  return null;
}

/** Flat rows for UE5 DataTable export (`DT_TypeChart18x18.json`). */
export function exportTypeChartRows() {
  return TYPE_ORDER.map((atk) => ({
    Name: atk.toLowerCase(),
    AttackType: atk,
    SuperEffective: SUPER_EFFECTIVE[atk].join('|'),
    NotVeryEffective: NOT_VERY_EFFECTIVE[atk].join('|'),
    Immune: (IMMUNE[atk] ?? []).join('|'),
    Multipliers: TYPE_CHART_MATRIX[atk],
  }));
}
