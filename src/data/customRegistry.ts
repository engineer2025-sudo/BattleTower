/**
 * CUSTOM CHARACTER & FAKEMON REGISTRY (User-Controlled)
 * -----------------------------------------------------
 * Intentionally empty for EXTRA future entries — NO unrequested characters or fakemons
 * are invented here. The user's 23 canonical Real-Time Battle T.O.W.E.R. Fakémon
 * (Taybel through Calyrex-Hollow Rider) are live in `src/data/towerCanon.ts`.
 * Any additional characters/Fakémon you share plug in here and mirror
 * `unreal/BattleTowerUE5/Content/DataTables/DT_CustomCharacters_Template.json`.
 */

export interface CustomCharacterSlot {
  id: string;
  name: string;
  role: string;
  district: string;
  accentColor: string;
  position: [number, number, number];
  greeting: string;
  canBattle: boolean;
  rewardAurels: number;
  portraitPath?: string;
}

export interface CustomFakemonSlot {
  id: string;
  name: string;
  title: string;
  element: 'solar' | 'cyber' | 'abyss' | 'flora' | 'shadow' | 'steel';
  lore: string;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  evolutionStage2Name?: string;
  evolutionStage3Name?: string;
  portraitPath?: string;
}

export const CUSTOM_CHARACTERS: CustomCharacterSlot[] = [];

export const CUSTOM_FAKEMONS: CustomFakemonSlot[] = [];
