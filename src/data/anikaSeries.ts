import type { GameSaveState } from '../types/game';

export interface AnikaEpisode {
  id: string;
  episodeNumber: number;
  season: string;
  title: string;
  subtitle: string;
  starring: string[];
  synopsis: string;
  scriptLines: { speaker: string; line: string }[];
  objectiveLabel: string;
  rewardPoke: number;
  secretStatBoost?: Partial<{ resolve: number; luck: number; auraSync: number; bond: number }>;
  quickAction: 'summon_anika' | 'open_mart' | 'summon_car' | 'open_tower' | 'summon_owner';
  quickActionLabel: string;
  checkProgress: (save: GameSaveState) => { current: number; target: number; completed: boolean };
}

export const ANIKA_CHASE_LINES: string[] = [
  'AKSHAJ!!',
  'AKSHAJ!! STOP RUNNING!!',
  'WAIT COME BACK AKSHAJ!!',
  'I JUST WANT TO TELL YOU SOMETHING AKSHAJ!!',
  'WHY ARE YOU DRIVING AWAY AKSHAJ?!',
  'AKSHAJ!! YOU CANNOT ESCAPE THE SERIES!!',
  'HOLD STILL AKSHAJ, FREE VIRUS SAMPLE!!',
  'AKSHAJ!! SENIOR (L) SAID IT WAS MY TURN!!',
];

export const ANIKA_DEATH_LINES: string[] = [
  'AKSHAJ’D TO 0 HP! (Don’t worry, reviver kicking in...)',
  'FATAL ERROR: ANIKA.EXE SHOUTED TOO LOUD!',
  'YOU DIED... WAIT NO, THAT’S JUST EPISODE 2!',
  'KNOCKED OUT BY PURE CHAOTIC ENERGY!',
  'RESPAWN LOOP ACTIVE — CANON LIVES SAFE (3/3 PROTECTED)!',
  'OOF! YOUR POKÉDOLLARS DIDN’T EVEN LOSE VALUE (ALREADY 0.0001¢)!',
];

export const ANIKA_REVIVE_LINES: string[] = [
  'REVIVED!! (...wait why do I still hear footsteps?)',
  'BACK FROM THE DEAD! Still infected though lol.',
  'REBOOTED AT 100% HP! Grab an Anti-Anika Patch or hit the Fountain!',
  'UN-DIED SUCCESSFULLY! Lord Context (L) is taking notes.',
  'RESURRECTED! Even Gentleman Fabian dropped his monocle.',
];

export const ANIKA_SERIES_EPISODES: AnikaEpisode[] = [
  {
    id: 'anika-ep1',
    episodeNumber: 1,
    season: 'S1 · Pilot',
    title: 'The First "Akshaj"',
    subtitle: 'She spawns. She sees you. She yells one word.',
    starring: ['Anika', 'Carr'],
    synopsis:
      'A peaceful sunset walk along the City of Gold ends in 0.4 seconds when Anika mistakes literally anyone in a 20-meter radius for Akshaj and initiates a full-sprint pursuit.',
    scriptLines: [
      { speaker: 'Carr', line: 'Nice evening, right? Zero traffic, golden sky, totally normal—' },
      { speaker: 'Anika', line: 'AKSHAJ!!' },
      { speaker: 'Carr', line: 'Bro my name is Carr— WAIT WHY IS SHE FASTER THAN MY SUPERCAR?!' },
      { speaker: 'Anika', line: 'AKSHAJ STOP SPRINTING I HAVE A QUESTION!!' },
    ],
    objectiveLabel: 'Trigger an Anika chase (talk to Anika or walk too close!)',
    rewardPoke: 2_500_000,
    secretStatBoost: { luck: 4 },
    quickAction: 'summon_anika',
    quickActionLabel: 'Summon Anika Chase',
    checkProgress: (s) => {
      const cur = s.anikaChasesTriggered ?? 0;
      return { current: Math.min(1, cur), target: 1, completed: cur >= 1 };
    },
  },
  {
    id: 'anika-ep2',
    episodeNumber: 2,
    season: 'S1 · Outbreak',
    title: 'Patient Zero (Die, Revive, Repeat)',
    subtitle: 'Welcome to the infinite respawn comedy glitch.',
    starring: ['Anika', 'Gentleman Fabian'],
    synopsis:
      'Tagged by Anika, you contract the legendary Anika Virus: your character dramatically faints, gets instantly revived, faints again, and confuses every pedestrian in a 4-block radius. (Your 3 canonical Battle T.O.W.E.R. lives remain safely protected!)',
    scriptLines: [
      { speaker: 'Gentleman Fabian', line: 'Good heavens, my dear fellow, you just collapsed!' },
      { speaker: 'You', line: '*instantly revives with sparkles* I’m okay!' },
      { speaker: 'You', line: '*immediately collapses again* Nevermind!' },
      { speaker: 'Gentleman Fabian', line: 'Fascinating. Most ungentlemanly virus indeed.' },
    ],
    objectiveLabel: 'Experience 3 Anika Virus fake-death & revive cycles',
    rewardPoke: 5_000_000,
    secretStatBoost: { resolve: 6 },
    quickAction: 'summon_anika',
    quickActionLabel: 'Get Tagged by Anika',
    checkProgress: (s) => {
      const cur = s.anikaVirusDeaths ?? 0;
      return { current: Math.min(3, cur), target: 3, completed: cur >= 3 };
    },
  },
  {
    id: 'anika-ep3',
    episodeNumber: 3,
    season: 'S1 · Lore Dump',
    title: 'Lord Context Explains It For 4 Hours',
    subtitle: 'Spoiler: An Ancient Sword costs 1 TB of DDR5 RAM.',
    starring: ['Lord Context (L)', 'Radiance'],
    synopsis:
      'Seeking a cure, you visit Lord Context (L) at the Mart. He agrees to sell you an Anti-Anika Patch—right after explaining the 14-century economic history of why Pokédollars are worth $0.0001 USD and why 1 TB of RAM buys an Ancient Sword.',
    scriptLines: [
      { speaker: 'Lord Context (L)', line: 'Before I cure you, let me give you some brief context. Chapter 1 of 47...' },
      { speaker: 'Radiance', line: 'Bestie they literally died and revived four times during your intro.' },
      { speaker: 'Lord Context (L)', line: 'Right, right! That’ll be ₽250,000 Pokédollars — so basically twenty-five bucks.' },
    ],
    objectiveLabel: 'Buy an Anti-Anika Patch or Ancient Shard from Lord Context (L)',
    rewardPoke: 7_500_000,
    secretStatBoost: { auraSync: 6 },
    quickAction: 'open_mart',
    quickActionLabel: 'Visit Lord Context’s Mart',
    checkProgress: (s) => {
      const hasPatchOrShard =
        (s.inventory['anti-anika-patch'] ?? 0) > 0 ||
        (s.inventory['ancient-shard'] ?? 0) > 0 ||
        s.ownedWeapons.includes('ancient-shards') ||
        (s.anikaCuresUsed ?? 0) > 0;
      return { current: hasPatchOrShard ? 1 : 0, target: 1, completed: hasPatchOrShard };
    },
  },
  {
    id: 'anika-ep4',
    episodeNumber: 4,
    season: 'S1 · Turbo Chase',
    title: '220 MPH Still Isn’t Fast Enough',
    subtitle: 'Grand Theft Akshaj: City of Gold Edition.',
    starring: ['Carr', 'Anika'],
    synopsis:
      'Carr hands you the keys to his twin-turbo gold supercar so you can outrun an active Anika chase. Hit Shift for nitro and put 55 meters between you and the scream.',
    scriptLines: [
      { speaker: 'Carr', line: 'Twin-turbo V12, carbon diffuser, full nitro—nothing catches this.' },
      { speaker: 'Anika', line: '*in the rear-view mirror on foot* AKSHAAAAAJ!!' },
      { speaker: 'Carr', line: 'FLOOR IT!! PRESS SHIFT!! WHY IS SHE GAINING ON US?!' },
    ],
    objectiveLabel: 'Escape an active Anika chase (outrun her past 52m or enter safe zone)',
    rewardPoke: 10_000_000,
    secretStatBoost: { bond: 6 },
    quickAction: 'summon_car',
    quickActionLabel: 'Summon Supercar Curbside',
    checkProgress: (s) => {
      const cur = s.anikaChasesEscaped ?? 0;
      return { current: Math.min(1, cur), target: 1, completed: cur >= 1 };
    },
  },
  {
    id: 'anika-ep5',
    episodeNumber: 5,
    season: 'S1 · Boss Arc',
    title: 'Senior (L)’s Anti-Chaos Exam',
    subtitle: 'Prove you actually know the Battle T.O.W.E.R. rules.',
    starring: ['Senior (L)', 'Anika', 'Radiance'],
    synopsis:
      'Senior (L) declares that only trainers who survive both a Battle Tower clash and the Anika Virus deserve to hold the 1 TB RAM Ancient Sword.',
    scriptLines: [
      { speaker: 'Senior (L)', line: 'Listen up, freshman. One Ace max. Three lives. Never hit Level 0.' },
      { speaker: 'Anika', line: 'What about the Anika Virus?!' },
      { speaker: 'Senior (L)', line: 'That wasn’t in the syllabus. I am NOT grading that.' },
    ],
    objectiveLabel: 'Clear at least Floor 2 of the Battle Tower',
    rewardPoke: 14_000_000,
    secretStatBoost: { resolve: 8 },
    quickAction: 'open_tower',
    quickActionLabel: 'Open Battle Tower',
    checkProgress: (s) => {
      const cur = s.highestTowerFloor ?? 0;
      return { current: Math.min(2, cur), target: 2, completed: cur >= 2 };
    },
  },
  {
    id: 'anika-ep6',
    episodeNumber: 6,
    season: 'S1 · Season Finale',
    title: 'THE OWNER Leaves a Voicemail',
    subtitle: 'Appears. Plays recording. Refuses to elaborate. Vanishes.',
    starring: ['THE OWNER', 'Everyone'],
    synopsis:
      'The sky dims. Golden embers rise. THE OWNER descends into the plaza, plays his legendary recorded message, and immediately evaporates into 24-karat stardust before anyone can ask about the Pokédollar exchange rate.',
    scriptLines: [
      { speaker: 'THE OWNER', line: 'Welcome to my City of Gold. Play the tape.' },
      { speaker: 'Lord Context (L)', line: 'Wait, sir, could you provide three pages of historical context—' },
      { speaker: 'THE OWNER', line: '*dissolves into golden sparkles*' },
      { speaker: 'Radiance', line: 'Okay wait, that exit was SO iconic.' },
    ],
    objectiveLabel: 'Greet THE OWNER and hear the official recording',
    rewardPoke: 15_000_000,
    secretStatBoost: { luck: 8, auraSync: 8, bond: 8 },
    quickAction: 'summon_owner',
    quickActionLabel: 'Summon THE OWNER',
    checkProgress: (s) => {
      const done = Boolean(s.ownerGreetingSeen);
      return { current: done ? 1 : 0, target: 1, completed: done };
    },
  },
];

export const ANIKA_SERIES_TOTAL_PAYOUT = ANIKA_SERIES_EPISODES.reduce(
  (sum, ep) => sum + ep.rewardPoke,
  0
);
