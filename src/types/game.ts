export type ViceElement = 'solar' | 'cyber' | 'abyss' | 'flora' | 'shadow' | 'steel';

export type FakemonId =
  | 'taybel'
  | 'noob'
  | 'ritrockol'
  | 'amongus'
  | 'frugue'
  | 'chillmantis'
  | 'fangborn'
  | 'discaled'
  | 'magistreel'
  | 'virex'
  | 'valididdly'
  | 'raikitsu'
  | 'viscosythe'
  | 'wingz07'
  | 'beginner'
  | 'draghastor'
  | 'chromatic'
  | 'videochairaquazaex'
  | 'egnever'
  | 'sed'
  | 'dayrazaqaz'
  | 'isor'
  | 'calyrexhollow';

/** Strictly the 23 user-given canonical Real-Time Battle T.O.W.E.R. Fakémon (zero invented species). */
export type ViceId = FakemonId;

export type PokemonType =
  | 'Normal'
  | 'Fire'
  | 'Water'
  | 'Electric'
  | 'Grass'
  | 'Ice'
  | 'Fighting'
  | 'Poison'
  | 'Ground'
  | 'Flying'
  | 'Psychic'
  | 'Bug'
  | 'Rock'
  | 'Ghost'
  | 'Dragon'
  | 'Dark'
  | 'Steel'
  | 'Fairy';

export type TowerClassId =
  | 'ace'
  | 'necromancer'
  | 'ancient_artist'
  | 'martial_artist'
  | 'doctor'
  | 'sharpshooter';

export type WeaponId =
  | 'chanook'
  | 'pistol'
  | 'knife'
  | 'switchblade'
  | 'ancient-switchblade'
  | 'ancient-shards'
  | 'ancient-sword'
  | 'ancient-greatsword'
  | 'lava-sword'
  | 'ancient-shield'
  | 'ak-47'
  | 'greatsword'
  | 'shuriken'
  | 'axe'
  | 'cursed-anchor'
  | 'doctors-knife'
  | 'scythe'
  | 'depins'
  | 'kunai'
  | 'isoluney';

export interface TowerClassDefinition {
  id: TowerClassId;
  name: string;
  shortCode: string;
  accentColor: string;
  requiredItemLabel: string;
  requiredItemId: string | null;
  requiredItemQty: number;
  maxAces: number;
  summary: string;
  passiveLabel: string;
  pros: string[];
  cons: string[];
  progressionNote: string;
}

export interface WeaponDefinition {
  id: WeaponId;
  name: string;
  category: 'melee' | 'firearm' | 'thrown' | 'shield' | 'relic';
  price: number; // Weak Pokédollars (₽) — $1 USD = ₽10,000
  usdPrice?: number; // Real-world USD value (e.g. Ancient Sword = $8,500 = 1 TB DDR5 RAM)
  priceNote?: string;
  isAncientSeries?: boolean;
  atkBonus: number;
  defBonus: number;
  spdBonus: number;
  critBonus: number; // fraction, e.g. 0.08 = +8%
  healBonus?: number;
  rangeTag: 'Close' | 'Mid' | 'Long';
  synergyClass?: TowerClassId;
  description: string;
  accentColor: string;
}

export type EvolutionStage = 1 | 2 | 3;

export interface ViceEvolutionTier {
  stage: EvolutionStage;
  formName: string;
  titleSuffix: string;
  unlockLevel: number;
  stoneItemId?: string;
  statMultiplier: number;
  scaleMultiplier: number;
  ultimateBonus: number; // e.g. 0.22 = +22% ult damage
  auraDescription: string;
}

export interface ViceMove {
  id: string;
  name: string;
  element: ViceElement;
  power: number; // 0 for pure buff/heal
  accuracy: number; // 1-100
  energyCost: number; // 0-100 (basic moves restore energy!)
  energyGain?: number;
  category: 'attack' | 'special' | 'heal' | 'buff' | 'ultimate';
  description: string;
  healRatio?: number; // fraction of maxHp
  atkBuff?: number; // multiplier boost
  defBuff?: number; // multiplier boost
}

export interface ViceSpecies {
  id: ViceId;
  name: string;
  title: string;
  element: ViceElement;
  pokemonTypes?: [PokemonType, PokemonType?];
  isFakemon?: boolean;
  fakemonTier?: 'Real-Time' | 'Mythic Real-Time' | 'Apex Real-Time';
  color: string;
  accentColor: string;
  emissiveColor: string;
  portrait?: string;
  lore: string;
  isStarter: boolean;
  adoptPrice: number;
  baseStats: {
    hp: number;
    atk: number;
    def: number;
    spd: number;
  };
  evolutions: [ViceEvolutionTier, ViceEvolutionTier, ViceEvolutionTier];
  moves: ViceMove[];
}

export interface OwnedVice {
  uid: string;
  speciesId: ViceId;
  nickname?: string;
  level: number; // 1-100 (0 = BANNED!)
  evolutionStage: EvolutionStage;
  xp: number;
  maxHp: number;
  currentHp: number;
  atk: number;
  def: number;
  spd: number;
}

export type LevelMode = 'random100' | 'rank10';

export type ClothingSlot = 'jacket' | 'trousers' | 'headwear' | 'accessory' | 'skin';

export interface ClothingItem {
  id: string;
  name: string;
  slot: ClothingSlot;
  price: number;
  elegance: number;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  trimColor: string;
  styleTag: 'street' | 'resort' | 'formal' | 'royal' | 'avantgarde';
  modelVariant: string;
  badge?: string;
}

export interface PlayerOutfit {
  jacket: string;
  trousers: string;
  headwear: string;
  accessory: string;
  skinTone: string;
  hairColor: string;
}

export type BattleDimensionId =
  | 'sky_deck'
  | 'crimson_rift'
  | 'ancient_sanctuary'
  | 'abyssal_mirror'
  | 'solar_sanctum';

export type CombatDistance = 'close' | 'mid' | 'far';

export type PhotoFilter = 'none' | 'golden' | 'neon' | 'noir' | 'vivid';

export interface SecretStats {
  resolve: number; // 1-100: boosts tough-out, status resistance & DEF edge
  luck: number;    // 1-100: boosts crit, dodge & capture luck
  auraSync: number;// 1-100: boosts energy gain & ultimate charge
  bond: number;    // 1-100: boosts Ace LOCKED-IN omni-aura
}

export interface GarageConfig {
  paintHex: string;
  underglowHex: string;
  engineTier: 1 | 2 | 3;
  nitroTier: 1 | 2 | 3;
  handlingTier: 1 | 2 | 3;
  armorTier: 1 | 2 | 3;
}

export interface ShopItem {
  id: string;
  name: string;
  category: 'heal' | 'boost' | 'xp' | 'evolution' | 'class' | 'capture';
  price: number;
  description: string;
  icon: string;
  value: number;
  color: string;
}

export interface Inventory {
  [itemId: string]: number;
}

/** Strictly the 7 user-given City of Gold characters (zero AI-invented NPCs). */
export type NpcId =
  | 'carr'
  | 'fabian'
  | 'radiance'
  | 'lord_context'
  | 'senior'
  | 'anika'
  | 'the_owner';

export interface NpcDefinition {
  id: NpcId;
  name: string;
  role: string;
  district: string;
  portrait?: string;
  accentColor: string;
  position: [number, number, number];
  rotationY: number;
  outfit: PlayerOutfit & { monocle?: boolean; cane?: boolean; sunglasses?: boolean; crown?: boolean; halo?: boolean; visor?: boolean };
  greeting: string;
  funnyQuips?: string[];
  battleIntro: string;
  victoryLine: string;
  defeatLine: string;
  tips: string[];
  canBattle: boolean;
  rewardAurels: number; // Paid in weak Pokédollars (₽)
  recommendedLevel: number;
  team: { speciesId: ViceId; levelOffset: number }[];
  actionShortcut?: 'boutique' | 'casino' | 'mart' | 'tower' | 'heal' | 'radio' | 'race' | 'anika_chase' | 'anika_series' | 'owner_greet';
}

export interface TowerFloor {
  floor: number;
  name: string;
  subtitle: string;
  trainerName: string;
  trainerRole: string;
  portrait?: string;
  npcId?: NpcId;
  accentColor: string;
  baseLevel: number;
  rewardAurels: number;
  rewardXp: number;
  quote: string;
  team: { speciesId: ViceId; levelDelta: number; evolutionStage?: EvolutionStage }[];
}

export type TimeOfDay = 'golden' | 'sunset' | 'midnight' | 'noon';
export type WeatherMode = 'clear' | 'drizzle' | 'storm';
export type GraphicsQuality = 'ultra' | 'high' | 'balanced';
export type RadioStation = 'synthwave' | 'lounge' | 'pulse' | 'coast' | 'off';
export type InteriorId = 'boutique' | 'casino' | 'mart' | 'tower_lobby';
export type CasinoGameTab = 'slots' | 'blackjack' | 'roulette';

export interface GraphicsSettings {
  quality: GraphicsQuality;
  reflections: boolean;
  bloomStrength: number; // 0 - 0.45 (selective HDR bloom above luminance 1.55)
  exposure: number; // 0.55 - 1.25 (ACES Filmic tone-mapping exposure)
  lensFx: boolean; // chromatic aberration + vignette + subtle film grain
  godRays: boolean;
  motion3d?: boolean; // compact cannon-es 3D rigid-body physics & spring kinematics
  autoFps?: boolean; // live adaptive dynamic resolution scaler targeting 60 FPS
  weather: WeatherMode;
}

export type ActiveModal =
  | null
  | 'boutique'
  | 'casino'
  | 'mart'
  | 'tower'
  | 'squad'
  | 'map'
  | 'dialogue'
  | 'graphics'
  | 'codex'
  | 'phone'
  | 'trophies'
  | 'matchup'
  | 'anika_series'
  | 'help';

export type InteractionType =
  | 'npc'
  | 'boutique'
  | 'casino'
  | 'mart'
  | 'tower'
  | 'fountain'
  | 'car'
  | 'race_start'
  | 'interior_enter'
  | 'interior_exit'
  | 'casino_table'
  | 'wild_rift';

export interface WorldInteraction {
  id: string;
  type: InteractionType;
  label: string;
  sublabel: string;
  keyHint: 'E' | 'F';
  position: [number, number, number];
  radius: number;
  npcId?: NpcId;
  carIndex?: number;
  interiorId?: InteriorId;
  casinoTab?: CasinoGameTab;
  riftId?: string;
}

export interface RaceCheckpoint {
  index: number;
  x: number;
  z: number;
  yaw: number;
  width: number;
  label: string;
}

export interface RaceTelemetry {
  active: boolean;
  phase: 'countdown' | 'racing' | 'finished';
  countdownValue: number; // 3, 2, 1, 0
  checkpointIndex: number;
  totalCheckpoints: number;
  lap: number;
  totalLaps: number;
  elapsedSeconds: number;
  nitro: number; // 0 - 100
  speedMph: number;
  lastSplitText?: string;
}

export interface RaceResult {
  timeSeconds: number;
  medal: 'record' | 'gold' | 'silver' | 'bronze';
  medalLabel: string;
  rewardAurels: number;
  isNewBest: boolean;
  laps: number;
}

export interface BattleConfig {
  id: string;
  title: string;
  subtitle: string;
  opponentName: string;
  opponentRole: string;
  opponentPortrait?: string;
  accentColor: string;
  enemyTeam: OwnedVice[];
  rewardAurels: number;
  rewardXp: number;
  towerFloor?: number;
  npcId?: NpcId;
  isWildEncounter?: boolean;
  dimension?: BattleDimensionId;
  riftId?: string;
  onWinQuote: string;
  onLoseQuote: string;
}

export interface StuntJumpEvent {
  rampName: string;
  distanceMeters: number;
  airSeconds: number;
  rewardAurels: number;
}

export interface QuestFlags {
  metCarr: boolean;
  beatCarr: boolean;
  completedRace: boolean;
  beatCarrRaceRecord: boolean;
  metFabian: boolean;
  impressedFabian: boolean;
  beatFabian: boolean;
  visitedBoutique: boolean;
  visitedCasino: boolean;
  wonCasinoJackpot: boolean;
  droveSupercar: boolean;
  evolvedVice: boolean;
  enteredInterior: boolean;
  passedAssessment1: boolean;
  passedFinalExam: boolean;
  equippedWeapon: boolean;
  adoptedFakemon: boolean;
  caughtWildRift?: boolean;
  completedStuntJump?: boolean;
  collectedAllStashes?: boolean;
}

export interface GameSaveState {
  version: number;
  username: string;
  levelMode: LevelMode;
  startingRank?: number;
  startingRoll?: number;
  // Canonical Battle T.O.W.E.R. Lives & Level-0 Ban state
  lives: number;
  maxLives: number;
  isBanned: boolean;
  banReason: string | null;
  // Canonical Class, Single-Ace, and 17-Weapon Armory state
  activeClass: TowerClassId;
  unlockedClasses: TowerClassId[];
  aceViceUid: string | null; // Strictly ONE Ace allowed at a time!
  equippedWeapon: WeaponId | null;
  ownedWeapons: WeaponId[];
  aurels: number;
  casinoChipsWon: number;
  casinoWins: number;
  battlesWon: number;
  highestTowerFloor: number;
  bestRaceTime1Lap: number | null;
  bestRaceTime2Lap: number | null;
  racesCompleted: number;
  squad: OwnedVice[];
  vault: OwnedVice[]; // PC Storage Vault so players can collect ALL 29 species!
  dexCaught: ViceId[];
  activeViceIndex: number;
  ownedClothing: string[];
  outfit: PlayerOutfit;
  inventory: Inventory;
  quests: QuestFlags;
  // v4.0 Living City of Gold & Secret Stats
  collectedStashes: string[];
  completedStunts: number;
  longestJumpMeters: number;
  riftsCleared: number;
  bestDriftSeconds: number;
  garage: GarageConfig;
  claimedContracts: string[];
  claimedAchievements?: string[];
  // v5.0 Anika Series, Anika Virus, THE OWNER & Weak Pokédollar Economy
  claimedAnikaEpisodes?: string[];
  anikaVirusDeaths?: number;
  anikaChasesTriggered?: number;
  anikaChasesEscaped?: number;
  anikaCuresUsed?: number;
  ownerGreetingSeen?: boolean;
  currencyMigratedToPokedollars?: boolean;
  secretStats: SecretStats;
  photoFilter: PhotoFilter;
  timeOfDay: TimeOfDay;
  quality: GraphicsQuality;
  graphics: GraphicsSettings;
  radio: RadioStation;
}

export interface PlayerTelemetry {
  x: number;
  z: number;
  yaw: number;
  cameraYaw: number;
  speed: number;
  isDriving: boolean;
  isDrifting: boolean;
  isAirborne: boolean;
  heatStars: number; // 0-5 City Spotlight / Hype Stars
  heatProgress: number; // 0-1 within current star
  stashesRemaining: number;
  nitro: number;
  fps: number;
  activeInterior: InteriorId | null;
  district: string;
  nearbyInteraction: WorldInteraction | null;
  race: RaceTelemetry | null;
  motion3d?: {
    enabled: boolean;
    totalBodies: number;
    awakeBodies: number;
    propHits: number;
  };
  anikaChase?: {
    active: boolean;
    distance: number;
    line: string;
  };
  ownerPresent?: boolean;
  perf?: {
    renderScale: number;
    drawCalls: number;
    directRender: boolean;
    lowBandwidthGpu: boolean;
  };
}

export interface FloatingDamage {
  id: number;
  side: 'player' | 'enemy';
  text: string;
  subtext?: string;
  color: string;
}
