import type { GameSaveState, SecretStats } from '../types/game';

export type AchievementCategory =
  | 'combat'
  | 'exploration'
  | 'racing'
  | 'casino'
  | 'style'
  | 'canon';

export type AchievementRarity = 'bronze' | 'silver' | 'gold' | 'sovereign';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  rarity: AchievementRarity;
  points: number;
  rewardAurels: number;
  secretStatBoost?: Partial<SecretStats>;
  target: number;
  getProgress: (save: GameSaveState) => number;
}

export interface PrestigeRank {
  rank: number;
  title: string;
  minPoints: number;
  badgeHex: string;
  tagline: string;
}

export const PRESTIGE_RANKS: PrestigeRank[] = [
  { rank: 1, title: 'Marina Newcomer', minPoints: 0, badgeHex: '#94a3b8', tagline: 'Just stepped off the yacht onto Pokédollaria Boulevard.' },
  { rank: 2, title: 'Boulevard Cruiser', minPoints: 80, badgeHex: '#38bdf8', tagline: 'Known along Carr’s speed strip and the Fountain Plaza.' },
  { rank: 3, title: 'Gilded Challenger', minPoints: 180, badgeHex: '#34d399', tagline: 'Holding your own inside Battle T.O.W.E.R. lobbies.' },
  { rank: 4, title: 'High-Roller Tactician', minPoints: 300, badgeHex: '#f59e0b', tagline: 'Feared at El Dorado tables and rooftop arenas alike.' },
  { rank: 5, title: 'Couture Duelist', minPoints: 450, badgeHex: '#ec4899', tagline: 'Tailored by Radiance, respected by the skyline.' },
  { rank: 6, title: 'Rift Commander', minPoints: 620, badgeHex: '#a855f7', tagline: 'Master of Battle Dimensions, weapons, and 18-type matchups.' },
  { rank: 7, title: 'Penthouse Elite', minPoints: 820, badgeHex: '#f4cf6a', tagline: 'Only Gentleman Fabian stands above your suite.' },
  { rank: 8, title: 'Sovereign of Gold', minPoints: 1020, badgeHex: '#fde047', tagline: 'Living legend of Battle T.O.W.E.R.: City of Gold.' },
];

const hasStage = (save: GameSaveState, minStage: number) =>
  [...save.squad, ...(save.vault ?? [])].filter((v) => (v.evolutionStage ?? 1) >= minStage).length;

const maxSquadLevel = (save: GameSaveState) =>
  Math.max(1, ...[...save.squad, ...(save.vault ?? [])].map((v) => v.level));

const garageTotalTiers = (save: GameSaveState) => {
  const g = save.garage;
  if (!g) return 4;
  return g.engineTier + g.nitroTier + g.handlingTier + g.armorTier;
};

const ownedTshirtsCount = (save: GameSaveState) =>
  (save.ownedClothing ?? []).filter((id) => id.startsWith('tshirt-')).length;

/**
 * 36 canonical City of Gold achievements spanning Combat, Exploration, Racing, Casino, Style, and Canon.
 * Uses strictly existing characters (Carr, Gentleman Fabian, Radiance, Gentleman Fabian, etc.).
 */
export const ACHIEVEMENTS: AchievementDef[] = [
  // === COMBAT (8) ===
  {
    id: 'ach-first-win',
    title: 'First Blood on Gold',
    description: 'Win your very first Vice battle anywhere in the City of Gold.',
    category: 'combat',
    rarity: 'bronze',
    points: 15,
    rewardAurels: 300_000,
    secretStatBoost: { resolve: 2 },
    target: 1,
    getProgress: (s) => Math.min(1, s.battlesWon),
  },
  {
    id: 'ach-five-wins',
    title: 'Skyline Brawler',
    description: 'Record 5 battle victories across streets, rifts, or the Tower.',
    category: 'combat',
    rarity: 'silver',
    points: 25,
    rewardAurels: 700_000,
    secretStatBoost: { resolve: 3 },
    target: 5,
    getProgress: (s) => Math.min(5, s.battlesWon),
  },
  {
    id: 'ach-fifteen-wins',
    title: 'Undisputed Striker',
    description: 'Accumulate 15 total battle victories.',
    category: 'combat',
    rarity: 'gold',
    points: 45,
    rewardAurels: 1_500_000,
    secretStatBoost: { resolve: 5, auraSync: 3 },
    target: 15,
    getProgress: (s) => Math.min(15, s.battlesWon),
  },
  {
    id: 'ach-tower-floor-3',
    title: 'Mezzanine Ascent',
    description: 'Clear Floor 3 of the Battle Tower.',
    category: 'combat',
    rarity: 'bronze',
    points: 20,
    rewardAurels: 520_000,
    target: 3,
    getProgress: (s) => Math.min(3, s.highestTowerFloor),
  },
  {
    id: 'ach-tower-floor-6',
    title: 'Cloudline Contender',
    description: 'Clear Floor 6 of the Battle Tower across rotating Dimensions.',
    category: 'combat',
    rarity: 'silver',
    points: 35,
    rewardAurels: 1_200_000,
    secretStatBoost: { auraSync: 4 },
    target: 6,
    getProgress: (s) => Math.min(6, s.highestTowerFloor),
  },
  {
    id: 'ach-tower-floor-10',
    title: 'Crown of the Penthouse',
    description: 'Conquer all 10 Floors of the Battle Tower and defeat Gentleman Fabian.',
    category: 'combat',
    rarity: 'sovereign',
    points: 80,
    rewardAurels: 4_400_000,
    secretStatBoost: { resolve: 8, auraSync: 8, bond: 8 },
    target: 10,
    getProgress: (s) => Math.min(10, s.highestTowerFloor),
  },
  {
    id: 'ach-beat-carr',
    title: 'Dethroned the Strip Boss',
    description: 'Defeat Carr in a direct companion duel.',
    category: 'combat',
    rarity: 'silver',
    points: 30,
    rewardAurels: 900_000,
    secretStatBoost: { resolve: 3 },
    target: 1,
    getProgress: (s) => (s.quests.beatCarr ? 1 : 0),
  },
  {
    id: 'ach-beat-fabian',
    title: 'Gentleman’s Respect',
    description: 'Defeat Gentleman Fabian in honorable combat.',
    category: 'combat',
    rarity: 'gold',
    points: 55,
    rewardAurels: 2_200_000,
    secretStatBoost: { bond: 6 },
    target: 1,
    getProgress: (s) => (s.quests.beatFabian ? 1 : 0),
  },

  // === EXPLORATION & OPEN WORLD (7) ===
  {
    id: 'ach-enter-interior',
    title: 'Behind Velvet Doors',
    description: 'Walk inside any of the 4 explorable 3D luxury interiors.',
    category: 'exploration',
    rarity: 'bronze',
    points: 15,
    rewardAurels: 280_000,
    target: 1,
    getProgress: (s) => (s.quests.enteredInterior ? 1 : 0),
  },
  {
    id: 'ach-stash-1',
    title: 'Gilded Find',
    description: 'Collect your first Golden Pokédollar Vault Stash.',
    category: 'exploration',
    rarity: 'bronze',
    points: 15,
    rewardAurels: 320_000,
    secretStatBoost: { luck: 2 },
    target: 1,
    getProgress: (s) => Math.min(1, s.collectedStashes?.length ?? 0),
  },
  {
    id: 'ach-stash-6',
    title: 'City Treasure Hunter',
    description: 'Collect 6 of the 12 Golden Pokédollar Vault Stashes.',
    category: 'exploration',
    rarity: 'silver',
    points: 30,
    rewardAurels: 1_040_000,
    secretStatBoost: { luck: 4 },
    target: 6,
    getProgress: (s) => Math.min(6, s.collectedStashes?.length ?? 0),
  },
  {
    id: 'ach-stash-12',
    title: 'Vault Completionist',
    description: 'Track down and collect all 12 Golden Pokédollar Vault Stashes.',
    category: 'exploration',
    rarity: 'gold',
    points: 60,
    rewardAurels: 2_800_000,
    secretStatBoost: { luck: 8 },
    target: 12,
    getProgress: (s) => Math.min(12, s.collectedStashes?.length ?? 0),
  },
  {
    id: 'ach-rift-1',
    title: 'Rift Walker',
    description: 'Clear or capture inside a Wild Dimensional Rift.',
    category: 'exploration',
    rarity: 'bronze',
    points: 20,
    rewardAurels: 440_000,
    secretStatBoost: { auraSync: 2 },
    target: 1,
    getProgress: (s) => Math.min(1, s.riftsCleared ?? 0),
  },
  {
    id: 'ach-rift-6',
    title: 'Dimensional Sealer',
    description: 'Conquer 6 Wild Dimensional Rift encounters.',
    category: 'exploration',
    rarity: 'gold',
    points: 45,
    rewardAurels: 1_600_000,
    secretStatBoost: { auraSync: 6 },
    target: 6,
    getProgress: (s) => Math.min(6, s.riftsCleared ?? 0),
  },
  {
    id: 'ach-contracts-4',
    title: 'City Fixer',
    description: 'Claim 4 Daily City Contracts on your AurumOS Phone.',
    category: 'exploration',
    rarity: 'silver',
    points: 35,
    rewardAurels: 1_100_000,
    target: 4,
    getProgress: (s) => Math.min(4, s.claimedContracts?.length ?? 0),
  },

  // === RACING & SUPERCAR (6) ===
  {
    id: 'ach-drive-car',
    title: 'Keys to the V12',
    description: 'Step into and drive a parked luxury supercar.',
    category: 'racing',
    rarity: 'bronze',
    points: 15,
    rewardAurels: 300_000,
    target: 1,
    getProgress: (s) => (s.quests.droveSupercar ? 1 : 0),
  },
  {
    id: 'ach-finish-race',
    title: 'Checkered Flag on Pokédollaria',
    description: 'Complete Carr’s 12-Checkpoint Street Race circuit.',
    category: 'racing',
    rarity: 'silver',
    points: 30,
    rewardAurels: 900_000,
    target: 1,
    getProgress: (s) => (s.quests.completedRace ? 1 : 0),
  },
  {
    id: 'ach-beat-carr-record',
    title: 'Faster Than Carr',
    description: 'Break Carr’s official street race lap record.',
    category: 'racing',
    rarity: 'sovereign',
    points: 65,
    rewardAurels: 3_000_000,
    secretStatBoost: { auraSync: 5, luck: 5 },
    target: 1,
    getProgress: (s) => (s.quests.beatCarrRaceRecord ? 1 : 0),
  },
  {
    id: 'ach-stunt-jump',
    title: 'Neon Hangtime',
    description: 'Launch off a Neon Stunt Jump Ramp and stick the landing.',
    category: 'racing',
    rarity: 'bronze',
    points: 20,
    rewardAurels: 500_000,
    target: 1,
    getProgress: (s) => Math.min(1, s.completedStunts ?? 0),
  },
  {
    id: 'ach-drift-king',
    title: 'Smoke & Gold Drift',
    description: 'Hold a single continuous handbrake drift for at least 3.0 seconds.',
    category: 'racing',
    rarity: 'silver',
    points: 30,
    rewardAurels: 960_000,
    target: 3,
    getProgress: (s) => Math.min(3, Math.floor(s.bestDriftSeconds ?? 0)),
  },
  {
    id: 'ach-garage-max',
    title: 'Concours V12 Spec',
    description: 'Upgrade your supercar to max Tier 3 in all 4 Garage categories (12 total tiers).',
    category: 'racing',
    rarity: 'gold',
    points: 55,
    rewardAurels: 2_400_000,
    target: 12,
    getProgress: (s) => Math.min(12, garageTotalTiers(s)),
  },

  // === CASINO & WEALTH (4) ===
  {
    id: 'ach-visit-casino',
    title: 'Welcome to El Dorado',
    description: 'Step inside El Dorado Grand Casino.',
    category: 'casino',
    rarity: 'bronze',
    points: 15,
    rewardAurels: 240_000,
    target: 1,
    getProgress: (s) => (s.quests.visitedCasino ? 1 : 0),
  },
  {
    id: 'ach-casino-wins-5',
    title: 'Hot Hand at Fabian’s Tables',
    description: 'Win 5 rounds across Slots, Blackjack, or Roulette.',
    category: 'casino',
    rarity: 'silver',
    points: 30,
    rewardAurels: 840_000,
    secretStatBoost: { luck: 4 },
    target: 5,
    getProgress: (s) => Math.min(5, s.casinoWins ?? 0),
  },
  {
    id: 'ach-casino-jackpot',
    title: 'Triple-Seven Monarch',
    description: 'Hit a major jackpot at El Dorado Grand Casino.',
    category: 'casino',
    rarity: 'gold',
    points: 50,
    rewardAurels: 1_900_000,
    secretStatBoost: { luck: 7 },
    target: 1,
    getProgress: (s) => (s.quests.wonCasinoJackpot ? 1 : 0),
  },
  {
    id: 'ach-aurels-10k',
    title: 'Ten-Thousand Pokédollar Club',
    description: 'Hold ₽10,000 Pokédollars in your liquid wallet at once.',
    category: 'casino',
    rarity: 'gold',
    points: 45,
    rewardAurels: 1_200_000,
    target: 10000,
    getProgress: (s) => Math.min(10000, s.aurels),
  },

  // === STYLE & LA BOUTIQUE (4) ===
  {
    id: 'ach-visit-boutique',
    title: 'Atelier Guest',
    description: 'Visit La Boutique and meet Radiance.',
    category: 'style',
    rarity: 'bronze',
    points: 15,
    rewardAurels: 240_000,
    target: 1,
    getProgress: (s) => (s.quests.visitedBoutique ? 1 : 0),
  },
  {
    id: 'ach-tshirt-collector',
    title: 'Tower Tee Collector',
    description: 'Own all 5 wearable 3D short-sleeve T-Shirts from La Boutique.',
    category: 'style',
    rarity: 'silver',
    points: 30,
    rewardAurels: 960_000,
    secretStatBoost: { bond: 3 },
    target: 5,
    getProgress: (s) => Math.min(5, ownedTshirtsCount(s)),
  },
  {
    id: 'ach-wardrobe-12',
    title: 'Runway Regular',
    description: 'Collect 12 luxury wardrobe items from La Boutique.',
    category: 'style',
    rarity: 'silver',
    points: 30,
    rewardAurels: 1_000_000,
    target: 12,
    getProgress: (s) => Math.min(12, s.ownedClothing?.length ?? 0),
  },
  {
    id: 'ach-impress-fabian',
    title: 'Black-Tie Approval',
    description: 'Earn Gentleman Fabian’s high-fashion style approval.',
    category: 'style',
    rarity: 'gold',
    points: 40,
    rewardAurels: 1_400_000,
    target: 1,
    getProgress: (s) => (s.quests.impressedFabian ? 1 : 0),
  },

  // === CANON, EXAMS, EVOLUTIONS & DEX (7) ===
  {
    id: 'ach-pass-a1',
    title: 'Assessment I Scholar',
    description: 'Pass the official Assessment I Quiz in the Battle T.O.W.E.R. Codex.',
    category: 'canon',
    rarity: 'silver',
    points: 30,
    rewardAurels: 800_000,
    secretStatBoost: { auraSync: 3 },
    target: 1,
    getProgress: (s) => (s.quests.passedAssessment1 ? 1 : 0),
  },
  {
    id: 'ach-pass-final',
    title: 'Final Exam Valedictorian',
    description: 'Pass the official Battle T.O.W.E.R. Final Exam Study Guide Quiz.',
    category: 'canon',
    rarity: 'gold',
    points: 50,
    rewardAurels: 1_700_000,
    secretStatBoost: { resolve: 4, auraSync: 5 },
    target: 1,
    getProgress: (s) => (s.quests.passedFinalExam ? 1 : 0),
  },
  {
    id: 'ach-equip-weapon',
    title: 'Armed & Ready',
    description: 'Equip any of the 17 canonical player-accessible weapons in 3D.',
    category: 'canon',
    rarity: 'bronze',
    points: 15,
    rewardAurels: 360_000,
    target: 1,
    getProgress: (s) => (s.quests.equippedWeapon ? 1 : 0),
  },
  {
    id: 'ach-evolve-2',
    title: 'Ascendant Awakening',
    description: 'Evolve a Vice or Fakémon to Stage II.',
    category: 'canon',
    rarity: 'silver',
    points: 25,
    rewardAurels: 700_000,
    secretStatBoost: { bond: 4 },
    target: 1,
    getProgress: (s) => Math.min(1, hasStage(s, 2)),
  },
  {
    id: 'ach-evolve-3',
    title: 'Sovereign Metamorphosis',
    description: 'Evolve a Vice or Fakémon to its final Stage III Sovereign form.',
    category: 'canon',
    rarity: 'gold',
    points: 50,
    rewardAurels: 1_800_000,
    secretStatBoost: { bond: 8 },
    target: 1,
    getProgress: (s) => Math.min(1, hasStage(s, 3)),
  },
  {
    id: 'ach-level-100',
    title: 'Form 10 Apex',
    description: 'Possess a Level 100 companion in your Squad or Box.',
    category: 'canon',
    rarity: 'gold',
    points: 45,
    rewardAurels: 1_600_000,
    target: 100,
    getProgress: (s) => Math.min(100, maxSquadLevel(s)),
  },
  {
    id: 'ach-dex-15',
    title: 'Real-Time Archivist',
    description: 'Register 15 unique species across the 6 Core Vices & 23 Real-Time Fakémon.',
    category: 'canon',
    rarity: 'sovereign',
    points: 75,
    rewardAurels: 3_600_000,
    secretStatBoost: { luck: 6, bond: 6, auraSync: 6 },
    target: 15,
    getProgress: (s) => Math.min(15, s.dexCaught?.length ?? s.squad.length),
  },
];

export const TOTAL_ACHIEVEMENT_POINTS = ACHIEVEMENTS.reduce((acc, a) => acc + a.points, 0);

export interface EvaluatedAchievement {
  def: AchievementDef;
  progress: number;
  pct: number;
  unlocked: boolean;
  claimed: boolean;
}

export function evaluateAchievements(save: GameSaveState): {
  items: EvaluatedAchievement[];
  unlockedCount: number;
  claimedCount: number;
  claimableCount: number;
  earnedPoints: number;
  rank: PrestigeRank;
  nextRank: PrestigeRank | null;
} {
  const claimedSet = new Set(save.claimedAchievements ?? []);
  const items: EvaluatedAchievement[] = ACHIEVEMENTS.map((def) => {
    const progress = Math.max(0, Math.min(def.target, def.getProgress(save)));
    const unlocked = progress >= def.target;
    const claimed = claimedSet.has(def.id);
    return {
      def,
      progress,
      pct: Math.round((progress / Math.max(1, def.target)) * 100),
      unlocked,
      claimed,
    };
  });

  const unlockedCount = items.filter((i) => i.unlocked).length;
  const claimedCount = items.filter((i) => i.claimed).length;
  const claimableCount = items.filter((i) => i.unlocked && !i.claimed).length;
  const earnedPoints = items.filter((i) => i.unlocked).reduce((s, i) => s + i.def.points, 0);

  let rank = PRESTIGE_RANKS[0];
  let nextRank: PrestigeRank | null = null;
  for (let i = 0; i < PRESTIGE_RANKS.length; i++) {
    if (earnedPoints >= PRESTIGE_RANKS[i].minPoints) {
      rank = PRESTIGE_RANKS[i];
      nextRank = PRESTIGE_RANKS[i + 1] ?? null;
    }
  }

  return {
    items,
    unlockedCount,
    claimedCount,
    claimableCount,
    earnedPoints,
    rank,
    nextRank,
  };
}
