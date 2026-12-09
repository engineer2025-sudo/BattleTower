import { useCallback, useEffect, useRef, useState } from 'react';
import { Crown } from 'lucide-react';
import { CityEngine } from './engine/CityEngine';
import { TitleScreen } from './components/TitleScreen';
import { BootScreen } from './components/BootScreen';
import { SetupWizard } from './components/SetupWizard';
import { GameHUD } from './components/GameHUD';
import { DialogueModal } from './components/DialogueModal';
import { BoutiqueModal } from './components/BoutiqueModal';
import { CasinoModal } from './components/CasinoModal';
import { MartModal } from './components/MartModal';
import { TowerModal } from './components/TowerModal';
import { SquadModal } from './components/SquadModal';
import { CityMapModal } from './components/CityMapModal';
import { HelpModal } from './components/HelpModal';
import { TrophiesModal } from './components/TrophiesModal';
import { MatchupLabModal } from './components/MatchupLabModal';
import { OwnerEncounterOverlay } from './components/OwnerEncounterOverlay';
import { AnikaVirusOverlay } from './components/AnikaVirusOverlay';
import { AnikaSeriesModal } from './components/AnikaSeriesModal';
import { TouchControlsOverlay } from './components/TouchControlsOverlay';
import {
  ANIKA_DEATH_LINES,
  ANIKA_REVIVE_LINES,
  type AnikaEpisode,
} from './data/anikaSeries';
import {
  LEGACY_AUREL_TO_POKEDOLLAR,
  STARTING_POKEDOLLARS,
  formatPoke,
} from './data/currency';
import { migrateLegacySpeciesId } from './data/vices';
import { TOWER_WEAPONS } from './data/towerCanon';
import type { AchievementDef } from './data/achievements';
import { BattleHUD } from './components/BattleHUD';
import { EvolutionOverlay, type EvolutionEventData } from './components/EvolutionOverlay';
import { RaceFinishModal, RaceHUD, RaceStartModal } from './components/RaceHUD';
import { GraphicsDrawer } from './components/GraphicsDrawer';
import { TowerCodexModal } from './components/TowerCodexModal';
import { BannedOverlay } from './components/BannedOverlay';
import { PhoneOverlay } from './components/PhoneOverlay';
import { DEFAULT_OUTFIT } from './data/wardrobe';
import { NPCS } from './data/npcs';
import { SHOP_ITEMS } from './data/items';
import { TOWER_CLASSES } from './data/towerCanon';
import {
  WILD_RIFTS,
  WORLD_STASHES,
  type CollectibleStash,
  type DailyContractDef,
} from './data/openWorldExtras';
import {
  VICE_SPECIES,
  applyXpToVice,
  canEvolveVice,
  createOwnedVice,
  evolveVice,
  getEvolutionTier,
} from './data/vices';
import { soundEngine } from './audio/soundEngine';
import type {
  ActiveModal,
  BattleConfig,
  CasinoGameTab,
  ClothingItem,
  EvolutionStage,
  GameSaveState,
  GarageConfig,
  GraphicsSettings,
  InteriorId,
  LevelMode,
  NpcId,
  OwnedVice,
  PhotoFilter,
  PlayerOutfit,
  PlayerTelemetry,
  RaceResult,
  RadioStation,
  ShopItem,
  StuntJumpEvent,
  TimeOfDay,
  TowerClassId,
  TowerFloor,
  ViceElement,
  ViceId,
  WeaponDefinition,
  WorldInteraction,
} from './types/game';

const SAVE_KEY = 'battletower_city_of_gold_v1';

const TOD_ORDER: TimeOfDay[] = ['golden', 'sunset', 'midnight', 'noon'];
const RADIO_ORDER: RadioStation[] = ['synthwave', 'lounge', 'pulse', 'coast', 'off'];

const DEFAULT_GRAPHICS: GraphicsSettings = {
  quality: 'high',
  reflections: false,
  bloomStrength: 0.1,
  exposure: 0.86,
  lensFx: false,
  godRays: true,
  motion3d: true,
  autoFps: true,
  weather: 'clear',
};

const DEFAULT_GARAGE: GarageConfig = {
  paintHex: '#c49d45',
  underglowHex: '#ffd86b',
  engineTier: 1,
  nitroTier: 1,
  handlingTier: 1,
  armorTier: 1,
};

function migrateSave(raw: Partial<GameSaveState>): GameSaveState | null {
  if (!raw || !raw.username || !Array.isArray(raw.squad) || raw.squad.length === 0) {
    return null;
  }
  const migratedSquad: OwnedVice[] = raw.squad.map((v) => ({
    ...v,
    speciesId: migrateLegacySpeciesId(v.speciesId),
    evolutionStage: (v.evolutionStage ?? 1) as EvolutionStage,
  }));
  const migratedVault: OwnedVice[] = Array.isArray(raw.vault)
    ? raw.vault.map((v) => ({
        ...v,
        speciesId: migrateLegacySpeciesId(v.speciesId),
        evolutionStage: (v.evolutionStage ?? 1) as EvolutionStage,
      }))
    : [];
  const dexSet = new Set<ViceId>((raw.dexCaught ?? []).map((id) => migrateLegacySpeciesId(id)));
  migratedSquad.forEach((v) => dexSet.add(v.speciesId));
  migratedVault.forEach((v) => dexSet.add(v.speciesId));

  const q = raw.quality ?? 'ultra';
  const rawG = raw.graphics as Partial<GraphicsSettings> | undefined;
  const hadLegacyBloom = rawG?.exposure === undefined && (rawG?.bloomStrength ?? 0) > 0.25;
  // One-time upgrade for pre-v5.1 un-tuned Ultra saves that caused ~20 FPS on integrated Mac/mobile GPUs
  const needsPerfTuning =
    rawG?.autoFps === undefined &&
    (rawG?.quality === 'ultra' || q === 'ultra') &&
    rawG?.reflections !== false;
  const mergedGraphics: GraphicsSettings = needsPerfTuning
    ? {
        ...DEFAULT_GRAPHICS,
        weather: rawG?.weather ?? 'clear',
        exposure: Math.min(1.25, Math.max(0.55, rawG?.exposure ?? DEFAULT_GRAPHICS.exposure)),
      }
    : {
        ...DEFAULT_GRAPHICS,
        ...(rawG ?? {}),
        quality: rawG?.quality ?? q,
        autoFps: rawG?.autoFps ?? true,
        bloomStrength: hadLegacyBloom
          ? DEFAULT_GRAPHICS.bloomStrength
          : Math.min(0.45, Math.max(0, rawG?.bloomStrength ?? DEFAULT_GRAPHICS.bloomStrength)),
        exposure: Math.min(1.25, Math.max(0.55, rawG?.exposure ?? DEFAULT_GRAPHICS.exposure)),
      };
  const ownedCloth = raw.ownedClothing ?? [
    DEFAULT_OUTFIT.jacket,
    DEFAULT_OUTFIT.trousers,
    DEFAULT_OUTFIT.headwear,
    DEFAULT_OUTFIT.accessory,
  ];
  if (!ownedCloth.includes('tshirt-tower-classic')) {
    ownedCloth.push('tshirt-tower-classic');
  }
  const baseInv: Record<string, number> = {
    'aether-potion': 3,
    'gold-elixir': 1,
    'overdrive-amp': 1,
    'solar-shard': 1,
    ...(raw.inventory ?? {}),
  };
  if ((raw.version ?? 1) < 4) {
    baseInv['aurel-orb'] = (baseInv['aurel-orb'] ?? 0) + 3;
    baseInv['sovereign-orb'] = (baseInv['sovereign-orb'] ?? 0) + 1;
    baseInv['aura-tonic'] = (baseInv['aura-tonic'] ?? 0) + 1;
  }
  return {
    version: 4,
    username: raw.username,
    levelMode: raw.levelMode ?? 'random100',
    startingRank: raw.startingRank,
    startingRoll: raw.startingRoll,
    lives: typeof raw.lives === 'number' ? raw.lives : 3,
    maxLives: raw.maxLives ?? 3,
    isBanned: Boolean(raw.isBanned),
    banReason: raw.banReason ?? null,
    activeClass: raw.activeClass ?? 'ace',
    unlockedClasses: raw.unlockedClasses?.length ? raw.unlockedClasses : ['ace'],
    aceViceUid:
      raw.aceViceUid && migratedSquad.some((v) => v.uid === raw.aceViceUid)
        ? raw.aceViceUid
        : migratedSquad[0].uid,
    equippedWeapon: raw.equippedWeapon ?? null,
    ownedWeapons: raw.ownedWeapons ?? [],
    aurels:
      typeof raw.aurels === 'number'
        ? raw.currencyMigratedToPokedollars
          ? raw.aurels
          : Math.max(STARTING_POKEDOLLARS, Math.round(raw.aurels * LEGACY_AUREL_TO_POKEDOLLAR))
        : STARTING_POKEDOLLARS,
    currencyMigratedToPokedollars: true,
    claimedAnikaEpisodes: raw.claimedAnikaEpisodes ?? [],
    anikaVirusDeaths: raw.anikaVirusDeaths ?? 0,
    anikaChasesTriggered: raw.anikaChasesTriggered ?? 0,
    anikaChasesEscaped: raw.anikaChasesEscaped ?? 0,
    anikaCuresUsed: raw.anikaCuresUsed ?? 0,
    ownerGreetingSeen: Boolean(raw.ownerGreetingSeen),
    casinoChipsWon: raw.casinoChipsWon ?? 0,
    casinoWins: raw.casinoWins ?? 0,
    battlesWon: raw.battlesWon ?? 0,
    highestTowerFloor: raw.highestTowerFloor ?? 0,
    bestRaceTime1Lap: raw.bestRaceTime1Lap ?? null,
    bestRaceTime2Lap: raw.bestRaceTime2Lap ?? null,
    racesCompleted: raw.racesCompleted ?? 0,
    squad: migratedSquad,
    vault: migratedVault,
    dexCaught: Array.from(dexSet),
    activeViceIndex: Math.min(raw.activeViceIndex ?? 0, migratedSquad.length - 1),
    ownedClothing: ownedCloth,
    outfit: { ...DEFAULT_OUTFIT, ...(raw.outfit ?? {}) },
    inventory: baseInv,
    collectedStashes: raw.collectedStashes ?? [],
    completedStunts: raw.completedStunts ?? 0,
    longestJumpMeters: raw.longestJumpMeters ?? 0,
    riftsCleared: raw.riftsCleared ?? 0,
    bestDriftSeconds: raw.bestDriftSeconds ?? 0,
    garage: { ...DEFAULT_GARAGE, ...(raw.garage ?? {}) },
    claimedContracts: raw.claimedContracts ?? [],
    claimedAchievements: raw.claimedAchievements ?? [],
    secretStats: {
      resolve: raw.secretStats?.resolve ?? 18,
      luck: raw.secretStats?.luck ?? 18,
      auraSync: raw.secretStats?.auraSync ?? 18,
      bond: raw.secretStats?.bond ?? 24,
    },
    photoFilter: raw.photoFilter ?? 'none',
    quests: {
      metCarr: Boolean(raw.quests?.metCarr),
      beatCarr: Boolean(raw.quests?.beatCarr),
      completedRace: Boolean(raw.quests?.completedRace),
      beatCarrRaceRecord: Boolean(raw.quests?.beatCarrRaceRecord),
      metFabian: Boolean(raw.quests?.metFabian),
      impressedFabian: Boolean(raw.quests?.impressedFabian),
      beatFabian: Boolean(raw.quests?.beatFabian),
      visitedBoutique: Boolean(raw.quests?.visitedBoutique),
      visitedCasino: Boolean(raw.quests?.visitedCasino),
      wonCasinoJackpot: Boolean(raw.quests?.wonCasinoJackpot),
      droveSupercar: Boolean(raw.quests?.droveSupercar),
      evolvedVice: Boolean(raw.quests?.evolvedVice),
      enteredInterior: Boolean(raw.quests?.enteredInterior),
      passedAssessment1: Boolean(raw.quests?.passedAssessment1),
      passedFinalExam: Boolean(raw.quests?.passedFinalExam),
      equippedWeapon: Boolean(raw.quests?.equippedWeapon),
      adoptedFakemon: Boolean(raw.quests?.adoptedFakemon),
      caughtWildRift: Boolean(raw.quests?.caughtWildRift),
      completedStuntJump: Boolean(raw.quests?.completedStuntJump),
      collectedAllStashes: Boolean(raw.quests?.collectedAllStashes),
    },
    timeOfDay: raw.timeOfDay ?? 'golden',
    quality: mergedGraphics.quality,
    graphics: mergedGraphics,
    radio: raw.radio ?? 'synthwave',
  };
}

function loadSavedGame(): GameSaveState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return migrateSave(JSON.parse(raw) as Partial<GameSaveState>);
  } catch {
    return null;
  }
}

function createInitialSave(cfg: {
  username: string;
  viceId: ViceId;
  levelMode: LevelMode;
  level: number;
  startingRank?: number;
  startingRoll?: number;
}): GameSaveState {
  const starter = createOwnedVice(cfg.viceId, cfg.level, 'starter', 1);
  return {
    version: 4,
    username: cfg.username,
    levelMode: cfg.levelMode,
    startingRank: cfg.startingRank,
    startingRoll: cfg.startingRoll,
    lives: 3,
    maxLives: 3,
    isBanned: false,
    banReason: null,
    activeClass: 'ace',
    unlockedClasses: ['ace'],
    aceViceUid: starter.uid,
    equippedWeapon: null,
    ownedWeapons: [],
    aurels: STARTING_POKEDOLLARS,
    currencyMigratedToPokedollars: true,
    claimedAnikaEpisodes: [],
    anikaVirusDeaths: 0,
    anikaChasesTriggered: 0,
    anikaChasesEscaped: 0,
    anikaCuresUsed: 0,
    ownerGreetingSeen: false,
    casinoChipsWon: 0,
    casinoWins: 0,
    battlesWon: 0,
    highestTowerFloor: 0,
    bestRaceTime1Lap: null,
    bestRaceTime2Lap: null,
    racesCompleted: 0,
    squad: [starter],
    vault: [],
    dexCaught: [starter.speciesId],
    activeViceIndex: 0,
    ownedClothing: [
      DEFAULT_OUTFIT.jacket,
      'tshirt-tower-classic',
      DEFAULT_OUTFIT.trousers,
      DEFAULT_OUTFIT.headwear,
      DEFAULT_OUTFIT.accessory,
    ],
    outfit: { ...DEFAULT_OUTFIT },
    inventory: {
      'aether-potion': 3,
      'gold-elixir': 1,
      'anti-anika-patch': 1,
      'overdrive-amp': 1,
      'solar-shard': 1,
      'aurel-orb': 4,
      'sovereign-orb': 1,
      'aura-tonic': 1,
    },
    collectedStashes: [],
    completedStunts: 0,
    longestJumpMeters: 0,
    riftsCleared: 0,
    bestDriftSeconds: 0,
    garage: { ...DEFAULT_GARAGE },
    claimedContracts: [],
    claimedAchievements: [],
    secretStats: { resolve: 18, luck: 18, auraSync: 18, bond: 24 },
    photoFilter: 'none',
    quests: {
      metCarr: false,
      beatCarr: false,
      completedRace: false,
      beatCarrRaceRecord: false,
      metFabian: false,
      impressedFabian: false,
      beatFabian: false,
      visitedBoutique: false,
      visitedCasino: false,
      wonCasinoJackpot: false,
      droveSupercar: false,
      evolvedVice: false,
      enteredInterior: false,
      passedAssessment1: false,
      passedFinalExam: false,
      equippedWeapon: false,
      adoptedFakemon: false,
      caughtWildRift: false,
      completedStuntJump: false,
      collectedAllStashes: false,
    },
    timeOfDay: 'golden',
    quality: 'ultra',
    graphics: { ...DEFAULT_GRAPHICS },
    radio: 'synthwave',
  };
}

export default function App() {
  const [bootDone, setBootDone] = useState(false);
  const [diveStage, setDiveStage] = useState<'idle' | 'in' | 'out'>('idle');
  const [diveTarget, setDiveTarget] = useState<'title' | 'setup' | 'play'>('play');
  const [screen, setScreen] = useState<'title' | 'setup' | 'play'>('title');
  const [existingSave, setExistingSave] = useState<GameSaveState | null>(() => loadSavedGame());
  const [save, setSave] = useState<GameSaveState | null>(null);

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [activeNpcId, setActiveNpcId] = useState<NpcId | null>(null);
  const [casinoInitialTab, setCasinoInitialTab] = useState<CasinoGameTab>('slots');
  const [activeBattle, setActiveBattle] = useState<BattleConfig | null>(null);
  const [battleReturnInterior, setBattleReturnInterior] = useState<InteriorId | null>(null);
  const [evolutionEvent, setEvolutionEvent] = useState<EvolutionEventData | null>(null);
  const [showRaceStart, setShowRaceStart] = useState(false);
  const [raceResult, setRaceResult] = useState<RaceResult | null>(null);
  const [photoMode, setPhotoMode] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [telemetry, setTelemetry] = useState<PlayerTelemetry>({
    x: 0,
    z: 22,
    yaw: Math.PI,
    cameraYaw: Math.PI,
    speed: 0,
    isDriving: false,
    isDrifting: false,
    isAirborne: false,
    heatStars: 0,
    heatProgress: 0,
    stashesRemaining: WORLD_STASHES.length,
    nitro: 100,
    fps: 60,
    activeInterior: null,
    district: 'AURELIA GRAND BOULEVARD',
    nearbyInteraction: null,
    race: null,
  });

  const [showOwnerEncounter, setShowOwnerEncounter] = useState(false);
  const [anikaVirusActive, setAnikaVirusActive] = useState(false);
  const [anikaVirusPhase, setAnikaVirusPhase] = useState<'alive' | 'dead' | 'revived'>('alive');
  const [anikaVirusCycle, setAnikaVirusCycle] = useState(0);
  const [anikaBannerText, setAnikaBannerText] = useState('');
  const [isTouchDevice] = useState(() =>
    typeof window !== 'undefined' &&
    ('ontouchstart' in window || navigator.maxTouchPoints > 0 || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent))
  );
  const ANIKA_MAX_CYCLES = 6;

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<CityEngine | null>(null);
  const saveRef = useRef<GameSaveState | null>(save);
  saveRef.current = save;

  // Cinematic "Dive into the City" transition helper (title → setup → play)
  const diveBusyRef = useRef(false);
  const diveTo = useCallback((target: 'title' | 'setup' | 'play') => {
    if (diveBusyRef.current) return;
    diveBusyRef.current = true;
    soundEngine.unlock();
    soundEngine.playClick();
    setDiveTarget(target);
    setDiveStage('in');
    window.setTimeout(() => {
      setScreen(target);
      setDiveStage('out');
      window.setTimeout(() => {
        setDiveStage('idle');
        diveBusyRef.current = false;
      }, 700);
    }, 640);
  }, []);

  const diveOverlay =
    diveStage === 'idle' ? null : (
      <div
        className={`fixed inset-0 z-[90] flex flex-col justify-between overflow-hidden ${
          diveStage === 'in' ? 'dive-in' : 'dive-out'
        }`}
        style={{
          background:
            'radial-gradient(ellipse at 50% 56%, rgba(255,224,140,0.98) 0%, rgba(196,132,32,0.88) 24%, rgba(46,26,6,0.96) 62%, #050409 100%)',
          pointerEvents: 'auto',
        }}
        aria-hidden="true"
      >
        <div className="dive-bar h-[12vh] bg-[#050409]" />
        <div className="dive-text flex flex-col items-center justify-center gap-3 flex-1">
          <Crown className="w-14 h-14 sm:w-16 sm:h-16 text-[#2e1f05] drop-shadow-[0_2px_18px_rgba(255,255,255,0.55)]" strokeWidth={1.5} />
          <p className="font-display font-extrabold tracking-[0.14em] text-3xl sm:text-5xl text-[#1d1402]">
            {diveTarget === 'setup' ? 'CHOOSE YOUR FATE' : diveTarget === 'title' ? 'GOLDEN HOUR' : 'CITY OF GOLD'}
          </p>
          <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.5em] text-[#3a2a06]">
            {diveTarget === 'setup' ? 'The Registry Awaits' : diveTarget === 'title' ? 'Returning to the Title' : 'Diving Into the Golden Hour'}
          </p>
        </div>
        <div className="dive-bar dive-bar-bottom h-[12vh] bg-[#050409]" />
      </div>
    );

  const cureAnikaVirus = useCallback((reason: string, consumeItem?: 'anti-anika-patch' | 'aura-tonic') => {
    setAnikaVirusActive(false);
    setAnikaVirusPhase('alive');
    setAnikaVirusCycle(0);
    engineRef.current?.setPlayerFakeDead(false);
    if (consumeItem) {
      setSave((prev) => {
        if (!prev) return prev;
        const left = Math.max(0, (prev.inventory[consumeItem] ?? 0) - 1);
        return {
          ...prev,
          anikaCuresUsed: (prev.anikaCuresUsed ?? 0) + 1,
          inventory: { ...prev.inventory, [consumeItem]: left },
        };
      });
    }
    soundEngine.playHeal();
    setToast(reason);
  }, []);

  // Comedic Anika Virus Die -> Revive loop (NEVER deducts the 3 canonical Battle T.O.W.E.R. lives!)
  useEffect(() => {
    if (!anikaVirusActive || screen !== 'play') {
      engineRef.current?.setPlayerFakeDead(false);
      return;
    }
    let cancelled = false;
    let cycle = 0;
    const timers: number[] = [];

    const runCycle = () => {
      if (cancelled) return;
      cycle += 1;
      setAnikaVirusCycle(cycle);
      setAnikaVirusPhase('dead');
      setAnikaBannerText(ANIKA_DEATH_LINES[(cycle - 1) % ANIKA_DEATH_LINES.length]);
      engineRef.current?.setPlayerFakeDead(true);
      soundEngine.playAnikaOof();
      setSave((prev) =>
        prev ? { ...prev, anikaVirusDeaths: (prev.anikaVirusDeaths ?? 0) + 1 } : prev
      );

      const tRevive = window.setTimeout(() => {
        if (cancelled) return;
        setAnikaVirusPhase('revived');
        setAnikaBannerText(ANIKA_REVIVE_LINES[(cycle - 1) % ANIKA_REVIVE_LINES.length]);
        engineRef.current?.setPlayerFakeDead(false);
        soundEngine.playAnikaRevive();

        if (cycle >= ANIKA_MAX_CYCLES) {
          const tEnd = window.setTimeout(() => {
            if (cancelled) return;
            setAnikaVirusActive(false);
            setAnikaVirusPhase('alive');
            setAnikaVirusCycle(0);
            setSave((prev) => (prev ? { ...prev, aurels: prev.aurels + 450_000 } : prev));
            setToast('You survived the Anika Virus! +₽450,000 Pokédollars ($45 USD) immunity bonus!');
          }, 1600);
          timers.push(tEnd);
        } else {
          const tNext = window.setTimeout(runCycle, 2100);
          timers.push(tNext);
        }
      }, 1250);
      timers.push(tRevive);
    };

    runCycle();
    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      engineRef.current?.setPlayerFakeDead(false);
    };
  }, [anikaVirusActive, screen]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3600);
  }, []);

  // Auto-save whenever save changes
  useEffect(() => {
    if (!save) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
      setExistingSave(save);
    } catch {
      // Ignore quota errors
    }
  }, [save]);

  const healAllSquad = useCallback(
    (sourceLabel = 'Golden Sun Fountain') => {
      soundEngine.playHeal();
      setAnikaVirusActive((wasInfected) => {
        if (wasInfected) {
          setAnikaVirusPhase('alive');
          setAnikaVirusCycle(0);
          engineRef.current?.setPlayerFakeDead(false);
        }
        return false;
      });
      setSave((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          squad: prev.squad.map((v) => ({ ...v, currentHp: v.maxHp })),
        };
      });
      showToast(`Entire Vice squad restored to 100% HP at ${sourceLabel}!`);
    },
    [showToast]
  );

  const handleWorldInteraction = useCallback(
    (inter: WorldInteraction) => {
      const tod = saveRef.current?.timeOfDay ?? 'golden';
      if (inter.type === 'interior_enter' && inter.interiorId) {
        engineRef.current?.enterInterior(inter.interiorId);
        setSave((p) => {
          if (!p) return p;
          const nextQ = { ...p.quests, enteredInterior: true };
          if (inter.interiorId === 'boutique') nextQ.visitedBoutique = true;
          if (inter.interiorId === 'casino') nextQ.visitedCasino = true;
          return { ...p, quests: nextQ };
        });
        const labelMap: Record<InteriorId, string> = {
          boutique: 'La Boutique Couture Salon — admire your real-time mirror reflection!',
          casino: 'El Dorado VIP Floor — walk up to Slots, Blackjack, or Roulette!',
          mart: 'Aurum Vice Mart Bio-Dome — view evolved 3D Vices & healing pod!',
          tower_lobby: 'Battle Tower Grand Atrium — step up to the Express Elevator!',
        };
        showToast(labelMap[inter.interiorId]);
      } else if (inter.type === 'interior_exit') {
        engineRef.current?.exitInterior(tod);
        showToast('Returned to the City of Gold.');
      } else if (inter.type === 'casino_table') {
        setCasinoInitialTab(inter.casinoTab ?? 'slots');
        setActiveModal('casino');
        setSave((p) => (p ? { ...p, quests: { ...p.quests, visitedCasino: true } } : p));
      } else if (inter.type === 'race_start') {
        setShowRaceStart(true);
      } else if (inter.type === 'wild_rift' && inter.riftId) {
        const rift = WILD_RIFTS.find((r) => r.id === inter.riftId);
        const cur = saveRef.current;
        if (rift && cur) {
          const picked = rift.pool[Math.floor(Math.random() * rift.pool.length)];
          const pLv = cur.squad[cur.activeViceIndex]?.level ?? 10;
          const wildLv = Math.max(
            rift.levelMin,
            Math.min(rift.levelMax, Math.round(pLv + (Math.random() * 6 - 3)))
          );
          const stage: EvolutionStage = wildLv >= 65 ? 3 : wildLv >= 30 ? 2 : 1;
          const enemy = createOwnedVice(picked, wildLv, `wild-${Date.now()}`, stage);
          const sp = VICE_SPECIES[picked];
          const rewardAurels = Math.round((140 + wildLv * 6) * 3_500);
          const rewardXp = Math.round(180 + wildLv * 9);
          setBattleReturnInterior(null);
          setActiveModal(null);
          setActiveNpcId(null);
          const startIdx =
            cur.squad[cur.activeViceIndex]?.currentHp > 0
              ? cur.activeViceIndex
              : Math.max(0, cur.squad.findIndex((v) => v.currentHp > 0));
          const safeIdx = Math.max(0, startIdx);
          const cfg: BattleConfig = {
            id: `rift-${rift.id}-${Date.now()}`,
            title: rift.name,
            subtitle: `Wild Dimensional Rift · Lv.${wildLv} ${sp.isFakemon ? 'Real-Time Fakémon' : 'Core Vice'}`,
            opponentName: `Wild ${sp.name}`,
            opponentRole: sp.pokemonTypes ? sp.pokemonTypes.join(' / ') : sp.title,
            accentColor: rift.color,
            enemyTeam: [enemy],
            rewardAurels,
            rewardXp,
            isWildEncounter: true,
            dimension: rift.dimension,
            riftId: rift.id,
            onWinQuote: `The ${rift.name} stabilizes in golden sparks!`,
            onLoseQuote: `The wild ${sp.name} vanished back into the rift...`,
          };
          setActiveBattle(cfg);
          engineRef.current?.enterBattle(
            cur.squad[safeIdx].speciesId,
            enemy.speciesId,
            cur.squad[safeIdx].evolutionStage ?? 1,
            enemy.evolutionStage ?? 1,
            rift.dimension
          );
        }
      } else if (inter.type === 'boutique') {
        setActiveModal('boutique');
        setSave((p) => (p ? { ...p, quests: { ...p.quests, visitedBoutique: true } } : p));
      } else if (inter.type === 'casino') {
        setCasinoInitialTab('slots');
        setActiveModal('casino');
        setSave((p) => (p ? { ...p, quests: { ...p.quests, visitedCasino: true } } : p));
      } else if (inter.type === 'mart') {
        setActiveModal('mart');
      } else if (inter.type === 'tower') {
        setActiveModal('tower');
      } else if (inter.type === 'fountain') {
        healAllSquad(telemetry.activeInterior === 'mart' ? 'Bio-Dome Healing Pod' : 'Golden Sun Fountain');
      } else if (inter.type === 'npc' && inter.npcId) {
        if (inter.npcId === 'the_owner') {
          setShowOwnerEncounter(true);
          return;
        }
        setActiveNpcId(inter.npcId);
        setActiveModal('dialogue');
        if (inter.npcId === 'carr') {
          setSave((p) => (p ? { ...p, quests: { ...p.quests, metCarr: true } } : p));
        } else if (inter.npcId === 'fabian') {
          setSave((p) => (p ? { ...p, quests: { ...p.quests, metFabian: true } } : p));
        }
      }
    },
    [healAllSquad, showToast, telemetry.activeInterior]
  );

  const handleRaceFinish = useCallback(
    (res: RaceResult) => {
      const cur = saveRef.current;
      if (!cur) return;
      const prevBest = res.laps === 2 ? cur.bestRaceTime2Lap : cur.bestRaceTime1Lap;
      const isNewBest = prevBest === null || res.timeSeconds < prevBest;
      const finalRes: RaceResult = { ...res, isNewBest };
      setRaceResult(finalRes);

      setSave((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          aurels: prev.aurels + res.rewardAurels * 2_500,
          racesCompleted: prev.racesCompleted + 1,
          bestRaceTime1Lap:
            res.laps === 1 && isNewBest ? res.timeSeconds : prev.bestRaceTime1Lap,
          bestRaceTime2Lap:
            res.laps === 2 && isNewBest ? res.timeSeconds : prev.bestRaceTime2Lap,
          quests: {
            ...prev.quests,
            completedRace: true,
            beatCarrRaceRecord: prev.quests.beatCarrRaceRecord || res.medal === 'record',
          },
        };
      });
      showToast(`${res.medalLabel}! Earned +₽${(res.rewardAurels * 2_500).toLocaleString()} Pokédollars!`);
    },
    [showToast]
  );

  const interactionRef = useRef(handleWorldInteraction);
  interactionRef.current = handleWorldInteraction;
  const raceFinishRef = useRef(handleRaceFinish);
  raceFinishRef.current = handleRaceFinish;

  // Mount Three.js CityEngine when entering 'play' screen
  useEffect(() => {
    if (screen !== 'play' || !save || !canvasMountRef.current) return;
    if (engineRef.current) return;

    const activeV = save.squad[save.activeViceIndex] ?? save.squad[0];
    const engine = new CityEngine(canvasMountRef.current, {
      onTelemetry: (t) => setTelemetry(t),
      onInteract: (inter) => interactionRef.current(inter),
      onDriveChange: (driving, carName) => {
        if (driving && carName) {
          showToast(`Driving ${carName} — Hold Shift for Nitro flames, F to exit!`);
          setSave((p) => (p ? { ...p, quests: { ...p.quests, droveSupercar: true } } : p));
        }
      },
      onRaceFinish: (res) => raceFinishRef.current(res),
      onStashCollected: (stash: CollectibleStash) => {
        setSave((prev) => {
          if (!prev || prev.collectedStashes.includes(stash.id)) return prev;
          const nextStashes = [...prev.collectedStashes, stash.id];
          const nextInv = { ...prev.inventory };
          if (stash.bonusItemId) {
            nextInv[stash.bonusItemId] = (nextInv[stash.bonusItemId] ?? 0) + 1;
          }
          return {
            ...prev,
            aurels: prev.aurels + stash.rewardAurels,
            collectedStashes: nextStashes,
            inventory: nextInv,
            quests: {
              ...prev.quests,
              collectedAllStashes: nextStashes.length >= WORLD_STASHES.length,
            },
          };
        });
        showToast(
          `Golden Stash: ${stash.name}! +₽${stash.rewardAurels}${
            stash.bonusItemId ? ` & +1 bonus item` : ''
          }!`
        );
      },
      onStuntJump: (ev: StuntJumpEvent) => {
        soundEngine.playJackpot();
        setSave((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            aurels: prev.aurels + (ev.rewardAurels * 2000),
            completedStunts: prev.completedStunts + 1,
            longestJumpMeters: Math.max(prev.longestJumpMeters, ev.distanceMeters),
            quests: { ...prev.quests, completedStuntJump: true },
          };
        });
        showToast(
          `STUNT JUMP! ${ev.rampName} — ${ev.distanceMeters}m (${ev.airSeconds}s air) · +₽${(ev.rewardAurels * 2000)}!`
        );
      },
      onDriftRecord: (sec: number) => {
        setSave((prev) => {
          if (!prev) return prev;
          const isNew = sec > prev.bestDriftSeconds;
          if (!isNew) return prev;
          return { ...prev, bestDriftSeconds: sec };
        });
        if (sec >= 2.2) {
          showToast(`CLEAN DRIFT · ${sec.toFixed(1)}s!`);
        }
      },
      onAnikaChaseStart: (line: string) => {
        setSave((prev) =>
          prev ? { ...prev, anikaChasesTriggered: (prev.anikaChasesTriggered ?? 0) + 1 } : prev
        );
        showToast(`🚨 Anika screamed "${line}" — RUN OR PRESS F TO DRIVE!`);
      },
      onAnikaTagged: () => {
        setAnikaVirusActive(true);
        showToast('💀 TAGGED BY ANIKA! You caught the Anika Virus (Canon 3 lives are safe!)');
      },
      onAnikaEscaped: () => {
        setSave((prev) =>
          prev
            ? {
                ...prev,
                anikaChasesEscaped: (prev.anikaChasesEscaped ?? 0) + 1,
                aurels: prev.aurels + 750_000,
              }
            : prev
        );
        showToast('🏁 ESCAPED ANIKA! +₽750,000 Pokédollars ($75 USD) cardio bonus!');
      },
      onOwnerVanished: () => {
        showToast('✨ THE OWNER dissolved into 24K golden stardust. (Re-summon anytime in Phone [Tab]!)');
      },
    });

    engine.setPlayerOutfit(save.outfit);
    engine.setPlayerWeapon(save.equippedWeapon);
    engine.syncCollectedStashes(save.collectedStashes);
    engine.setGarageConfig(save.garage);
    engine.setPhotoFilter(save.photoFilter);
    engine.setCompanionVice(activeV.speciesId, activeV.evolutionStage ?? 1);
    engine.setTimeOfDay(save.timeOfDay);
    engine.applyGraphicsSettings(save.graphics);
    engine.setPlayerPositionImmediate(0, 22, Math.PI);
    engine.setMode('explore');
    engineRef.current = engine;
    soundEngine.setRadioStation(save.radio);

    // Auto-greet with THE OWNER on the player's very first arrival in the City of Gold!
    let ownerIntroTimer: number | null = null;
    if (!save.ownerGreetingSeen) {
      ownerIntroTimer = window.setTimeout(() => {
        soundEngine.playOwnerAppear();
        setShowOwnerEncounter(true);
      }, 950);
    }

    return () => {
      if (ownerIntroTimer) window.clearTimeout(ownerIntroTimer);
      engine.dispose();
      engineRef.current = null;
    };
    // Mounted once per 'play' session; reactive state pushed via dedicated effects below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);

  // Block controls while modals, battles, race menus, or evolution overlay are open
  useEffect(() => {
    const blocked =
      Boolean(activeModal) ||
      Boolean(activeBattle) ||
      Boolean(evolutionEvent) ||
      showOwnerEncounter ||
      showRaceStart ||
      Boolean(raceResult) ||
      Boolean(save?.isBanned);
    engineRef.current?.setInputBlocked(blocked);
  }, [activeModal, activeBattle, evolutionEvent, showOwnerEncounter, showRaceStart, raceResult, save?.isBanned]);

  // Sync outfit updates live to 3D character
  useEffect(() => {
    if (save && engineRef.current) {
      engineRef.current.setPlayerOutfit(save.outfit);
    }
  }, [save?.outfit]);

  // Sync equipped 3D weapon, garage customization, stashes & Snapmatic filter live!
  useEffect(() => {
    if (save && engineRef.current) {
      engineRef.current.setPlayerWeapon(save.equippedWeapon);
    }
  }, [save?.equippedWeapon]);

  useEffect(() => {
    if (save && engineRef.current) {
      engineRef.current.setGarageConfig(save.garage);
    }
  }, [save?.garage]);

  useEffect(() => {
    if (save && engineRef.current) {
      engineRef.current.setPhotoFilter(save.photoFilter);
    }
  }, [save?.photoFilter]);

  useEffect(() => {
    if (save && engineRef.current) {
      engineRef.current.syncCollectedStashes(save.collectedStashes);
    }
  }, [save?.collectedStashes]);

  // Sync active companion Vice species & evolution stage live in 3D city & interiors!
  const activeViceSpeciesId = save?.squad[save.activeViceIndex]?.speciesId;
  const activeViceStage = save?.squad[save.activeViceIndex]?.evolutionStage ?? 1;
  useEffect(() => {
    if (activeViceSpeciesId && engineRef.current) {
      engineRef.current.setCompanionVice(activeViceSpeciesId, activeViceStage);
    }
  }, [activeViceSpeciesId, activeViceStage]);

  // Sync time of day & full Graphics Studio settings
  useEffect(() => {
    if (save && engineRef.current && !telemetry.activeInterior) {
      engineRef.current.setTimeOfDay(save.timeOfDay);
    }
  }, [save?.timeOfDay, telemetry.activeInterior]);

  useEffect(() => {
    if (save && engineRef.current) {
      engineRef.current.applyGraphicsSettings(save.graphics);
    }
  }, [save?.graphics]);

  // Global hotkeys (M Map, G Graphics Studio, P Photo Mode, Escape close modal)
  useEffect(() => {
    if (screen !== 'play') return;
    const onKey = (e: KeyboardEvent) => {
      // Never hijack macOS Cmd (⌘) / Ctrl / Alt browser shortcuts (e.g. ⌘R, ⌘W, ⌘P, ⌘M)
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (activeBattle || evolutionEvent) return;

      if (e.code === 'Escape') {
        if (showRaceStart) setShowRaceStart(false);
        else if (raceResult) setRaceResult(null);
        else if (photoMode) setPhotoMode(false);
        else if (activeModal) setActiveModal(null);
      } else if (e.code === 'KeyM' && !telemetry.race?.active) {
        soundEngine.playClick();
        setPhotoMode(false);
        setActiveModal((cur) => (cur === 'map' ? null : 'map'));
      } else if (e.code === 'KeyB' && !telemetry.race?.active) {
        soundEngine.playClick();
        setPhotoMode(false);
        setActiveModal((cur) => (cur === 'codex' ? null : 'codex'));
      } else if (e.code === 'KeyV' && !telemetry.race?.active) {
        soundEngine.playClick();
        setPhotoMode(false);
        setActiveModal((cur) => (cur === 'squad' ? null : 'squad'));
      } else if (e.code === 'Tab' && !telemetry.race?.active) {
        e.preventDefault();
        soundEngine.playClick();
        setPhotoMode(false);
        setActiveModal((cur) => (cur === 'phone' ? null : 'phone'));
      } else if (e.code === 'KeyG' && !telemetry.race?.active) {
        soundEngine.playClick();
        setPhotoMode(false);
        setActiveModal((cur) => (cur === 'graphics' ? null : 'graphics'));
      } else if (e.code === 'KeyT' && !telemetry.race?.active) {
        soundEngine.playClick();
        setPhotoMode(false);
        setActiveModal((cur) => (cur === 'trophies' ? null : 'trophies'));
      } else if (e.code === 'KeyL' && !telemetry.race?.active) {
        soundEngine.playClick();
        setPhotoMode(false);
        setActiveModal((cur) => (cur === 'matchup' ? null : 'matchup'));
      } else if (e.code === 'KeyK' && !telemetry.race?.active) {
        soundEngine.playClick();
        setPhotoMode(false);
        setActiveModal((cur) => (cur === 'anika_series' ? null : 'anika_series'));
      } else if (e.code === 'KeyP' && !activeModal && !showRaceStart) {
        soundEngine.playClick();
        setPhotoMode((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, activeModal, activeBattle, evolutionEvent, showRaceStart, raceResult, photoMode, telemetry.race?.active]);

  // ——— Anthem on title/setup, fanfare on arrival into the city ———
  useEffect(() => {
    if (!bootDone) return;
    if (screen === 'title' || screen === 'setup') {
      soundEngine.playTheme('anthem');
      return () => soundEngine.stopTheme();
    }
    soundEngine.playTheme('fanfare');
  }, [screen, bootDone]);

  // ——— Battle / Race / Casino contextual themes (replace the fanfare; radio resumes after) ———
  useEffect(() => {
    if (activeBattle) {
      soundEngine.playTheme('battle');
    } else if (soundEngine.getTheme() === 'battle') {
      soundEngine.stopTheme();
    }
  }, [activeBattle]);

  const raceActive = Boolean(telemetry.race?.active);
  useEffect(() => {
    if (raceActive) {
      soundEngine.playTheme('race');
    } else if (soundEngine.getTheme() === 'race') {
      soundEngine.stopTheme();
    }
  }, [raceActive]);

  useEffect(() => {
    if (activeModal === 'casino') {
      soundEngine.playTheme('casino');
    } else if (soundEngine.getTheme() === 'casino') {
      soundEngine.stopTheme();
    }
  }, [activeModal]);

  const handleOpenModal = (m: ActiveModal) => {
    setPhotoMode(false);
    if (m === 'casino') setCasinoInitialTab('slots');
    setActiveModal(m);
    if (m === 'boutique') {
      setSave((p) => (p ? { ...p, quests: { ...p.quests, visitedBoutique: true } } : p));
    } else if (m === 'casino') {
      setSave((p) => (p ? { ...p, quests: { ...p.quests, visitedCasino: true } } : p));
    }
  };

  const launchBattle = (cfg: BattleConfig) => {
    if (!save) return;
    let squadToUse = save.squad;
    const anyAlive = save.squad.some((v) => v.currentHp > 0);
    if (!anyAlive) {
      squadToUse = save.squad.map((v) => ({ ...v, currentHp: v.maxHp }));
      setSave({ ...save, squad: squadToUse });
    }
    const startIdx =
      squadToUse[save.activeViceIndex]?.currentHp > 0
        ? save.activeViceIndex
        : Math.max(0, squadToUse.findIndex((v) => v.currentHp > 0));

    setBattleReturnInterior(telemetry.activeInterior);
    setActiveModal(null);
    setActiveNpcId(null);
    setActiveBattle(cfg);
    engineRef.current?.enterBattle(
      squadToUse[startIdx].speciesId,
      cfg.enemyTeam[0].speciesId,
      squadToUse[startIdx].evolutionStage ?? 1,
      cfg.enemyTeam[0].evolutionStage ?? 1,
      cfg.dimension ?? 'sky_deck'
    );
  };

  const handleStartNpcBattle = (npcId: NpcId) => {
    if (!save) return;
    const npc = NPCS[npcId];
    const pLv = save.squad[save.activeViceIndex]?.level ?? 10;
    const enemyTeam = npc.team.map((tm, i) => {
      const lv = Math.max(1, Math.min(100, pLv + tm.levelOffset));
      const stage: EvolutionStage = lv >= 65 ? 3 : lv >= 30 ? 2 : 1;
      return createOwnedVice(tm.speciesId, lv, `npc-${npcId}-${i}`, stage);
    });
    launchBattle({
      id: `npc-${npcId}-${Date.now()}`,
      title: `Duel vs ${npc.name}`,
      subtitle: `${npc.district} · Street Challenge`,
      opponentName: npc.name,
      opponentRole: npc.role,
      opponentPortrait: npc.portrait,
      accentColor: npc.accentColor,
      enemyTeam,
      rewardAurels: npc.rewardAurels,
      rewardXp: Math.round(280 + npc.recommendedLevel * 22),
      npcId,
      onWinQuote: npc.victoryLine,
      onLoseQuote: npc.defeatLine,
    });
  };

  const handleChallengeTowerFloor = (floor: TowerFloor, dynamicScale: boolean) => {
    if (!save) return;
    const pLv = save.squad[save.activeViceIndex]?.level ?? 10;
    const anchor = dynamicScale
      ? Math.max(1, Math.min(100, pLv - 3 + Math.round((floor.floor - 1) * 0.9)))
      : floor.baseLevel;
    const enemyTeam = floor.team.map((tm, i) =>
      createOwnedVice(
        tm.speciesId,
        Math.max(1, Math.min(100, anchor + tm.levelDelta)),
        `tw-${floor.floor}-${i}`,
        tm.evolutionStage ?? 1
      )
    );
    const floorDims = [
      'sky_deck',
      'sky_deck',
      'ancient_sanctuary',
      'ancient_sanctuary',
      'abyssal_mirror',
      'abyssal_mirror',
      'crimson_rift',
      'crimson_rift',
      'solar_sanctum',
      'solar_sanctum',
    ] as const;
    launchBattle({
      id: `tower-${floor.floor}-${Date.now()}`,
      title: `Floor ${String(floor.floor).padStart(2, '0')} · ${floor.name}`,
      subtitle: floor.subtitle,
      opponentName: floor.trainerName,
      opponentRole: floor.trainerRole,
      opponentPortrait: floor.portrait,
      accentColor: floor.accentColor,
      enemyTeam,
      rewardAurels: floor.rewardAurels,
      rewardXp: floor.rewardXp,
      towerFloor: floor.floor,
      npcId: floor.npcId,
      dimension: floorDims[Math.max(0, Math.min(9, floor.floor - 1))],
      onWinQuote:
        floor.floor === 10
          ? 'Unbelievable... You now wear the Sovereign Crown of the City of Gold!'
          : `Impressive mastery! Floor ${floor.floor + 1} elevator access granted.`,
      onLoseQuote: floor.quote,
    });
  };

  const handleBattleComplete = (result: {
    won: boolean;
    updatedSquad: OwnedVice[];
    activeIndex: number;
    rewardAurels: number;
    rewardXp: number;
    capturedVice?: OwnedVice;
  }) => {
    const finishedBattle = activeBattle;
    const returnIn = battleReturnInterior;
    const tod = save?.timeOfDay ?? 'golden';
    setActiveBattle(null);
    setBattleReturnInterior(null);
    engineRef.current?.exitBattle(result.won ? returnIn : null, tod);

    if (!finishedBattle) return;

    let totalLevelsGained = 0;
    const computedSquad = result.updatedSquad.map((v, idx) => {
      if (!result.won) {
        return { ...v, currentHp: v.maxHp };
      }
      const share = idx === result.activeIndex ? result.rewardXp : Math.round(result.rewardXp * 0.5);
      const { updated, leveledUp } = applyXpToVice(v, share);
      totalLevelsGained += leveledUp;
      return updated;
    });

    const newlyEvolvable = result.won
      ? computedSquad.some((v) => canEvolveVice(v, save?.inventory ?? {}).canEvolve)
      : false;

    const currentLives = save?.lives ?? 3;
    const nextLives = result.won ? currentLives : Math.max(0, currentLives - 1);
    const outOfLives = !result.won && nextLives <= 0;
    const droppedToZero = computedSquad.some((v) => v.level < 1);
    const caught = result.capturedVice;
    const wentToVault = Boolean(caught && computedSquad.length >= 6);

    setSave((prev) => {
      if (!prev) return prev;
      const nextQuests = { ...prev.quests };
      if (result.won && finishedBattle.npcId === 'carr') nextQuests.beatCarr = true;
      if (result.won && finishedBattle.npcId === 'fabian') nextQuests.beatFabian = true;
      if (caught) {
        nextQuests.caughtWildRift = true;
        if (VICE_SPECIES[caught.speciesId].isFakemon) nextQuests.adoptedFakemon = true;
      }

      const nextTower =
        result.won && finishedBattle.towerFloor
          ? Math.max(prev.highestTowerFloor, finishedBattle.towerFloor)
          : prev.highestTowerFloor;

      const finalSquad = caught && computedSquad.length < 6 ? [...computedSquad, caught] : computedSquad;
      const finalVault = caught && computedSquad.length >= 6 ? [...prev.vault, caught] : prev.vault;
      const nextDex =
        caught && !prev.dexCaught.includes(caught.speciesId)
          ? [...prev.dexCaught, caught.speciesId]
          : prev.dexCaught;

      return {
        ...prev,
        lives: nextLives,
        isBanned: outOfLives || droppedToZero ? true : prev.isBanned,
        banReason: outOfLives
          ? 'You died and ran out of all 3 lives (0/3 Lives remaining).'
          : droppedToZero
            ? 'Your level dropped below 1 (reached Level 0).'
            : prev.banReason,
        aurels: prev.aurels + result.rewardAurels,
        battlesWon: prev.battlesWon + (result.won ? 1 : 0),
        riftsCleared: prev.riftsCleared + (result.won && finishedBattle.isWildEncounter ? 1 : 0),
        highestTowerFloor: nextTower,
        squad: finalSquad,
        vault: finalVault,
        dexCaught: nextDex,
        activeViceIndex: result.activeIndex,
        secretStats: result.won
          ? {
              ...prev.secretStats,
              bond: Math.min(100, prev.secretStats.bond + 2),
              resolve: Math.min(100, prev.secretStats.resolve + 1),
            }
          : prev.secretStats,
        quests: nextQuests,
      };
    });

    if (result.won) {
      if (caught) {
        showToast(
          `Captured ${VICE_SPECIES[caught.speciesId].name} (Lv.${caught.level})! Sent to ${
            wentToVault ? 'PC Storage Vault' : 'Active Squad'
          }!`
        );
      } else if (newlyEvolvable) {
        showToast(`Victory! +₽${result.rewardAurels.toLocaleString()} — A Vice is ready to EVOLVE in Squad!`);
      } else if (totalLevelsGained > 0) {
        showToast(`Victory! +₽${result.rewardAurels.toLocaleString()} & LEVEL UP (+${totalLevelsGained})!`);
      } else {
        showToast(`Victory! Earned +₽${result.rewardAurels.toLocaleString()} Pokédollars & +${result.rewardXp} XP!`);
      }
    } else if (!outOfLives) {
      engineRef.current?.teleportPlayer(0, 10, Math.PI, tod);
      showToast(`Defeat! Lost 1 Life (${nextLives}/3 left). Squad restored at Golden Sun Fountain.`);
    }
  };

  const handleBattleRetreat = (updatedSquad: OwnedVice[]) => {
    const returnIn = battleReturnInterior;
    const tod = save?.timeOfDay ?? 'golden';
    setActiveBattle(null);
    setBattleReturnInterior(null);
    engineRef.current?.exitBattle(returnIn, tod);
    setSave((prev) => (prev ? { ...prev, squad: updatedSquad } : prev));
    showToast('Retreated safely.');
  };

  const handleEvolveVice = (viceIndex: number) => {
    if (!save) return;
    const target = save.squad[viceIndex];
    if (!target) return;
    const check = canEvolveVice(target, save.inventory);
    if (!check.canEvolve || !check.nextStage) return;

    const fromStage = (target.evolutionStage ?? 1) as EvolutionStage;
    const evolved = evolveVice(target);
    const consumeStone = check.method === 'stone' && check.stoneId ? check.stoneId : null;

    setSave((prev) => {
      if (!prev) return prev;
      const nextInv = { ...prev.inventory };
      if (consumeStone) {
        nextInv[consumeStone] = Math.max(0, (nextInv[consumeStone] ?? 1) - 1);
      }
      return {
        ...prev,
        squad: prev.squad.map((v, i) => (i === viceIndex ? evolved : v)),
        inventory: nextInv,
        quests: { ...prev.quests, evolvedVice: true },
      };
    });

    soundEngine.playEvolution();
    setActiveModal(null);
    setEvolutionEvent({
      speciesId: target.speciesId,
      fromStage,
      toStage: evolved.evolutionStage,
      oldStats: { maxHp: target.maxHp, atk: target.atk, def: target.def, spd: target.spd },
      newStats: { maxHp: evolved.maxHp, atk: evolved.atk, def: evolved.def, spd: evolved.spd },
    });
    const newName = getEvolutionTier(target.speciesId, evolved.evolutionStage).formName;
    showToast(`${VICE_SPECIES[target.speciesId].name} evolved into ${newName}!`);
  };

  const handleBuyAndEquipClothing = (item: ClothingItem) => {
    if (item.slot === 'skin') return;
    setSave((prev) => {
      if (!prev) return prev;
      const owned = prev.ownedClothing.includes(item.id) || item.price === 0;
      if (!owned && prev.aurels < item.price) return prev;
      return {
        ...prev,
        aurels: owned ? prev.aurels : prev.aurels - item.price,
        ownedClothing: owned ? prev.ownedClothing : [...prev.ownedClothing, item.id],
        outfit: {
          ...prev.outfit,
          [item.slot]: item.id,
        },
      };
    });
    showToast(`Equipped ${item.name} — live on your 3D character!`);
  };

  const handleUpdateAppearance = (patch: Partial<PlayerOutfit>) => {
    setSave((prev) => (prev ? { ...prev, outfit: { ...prev.outfit, ...patch } } : prev));
  };

  const handleDeltaAurels = (delta: number, isJackpot = false) => {
    setSave((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        aurels: Math.max(0, prev.aurels + delta),
        casinoChipsWon: delta > 0 ? prev.casinoChipsWon + delta : prev.casinoChipsWon,
        casinoWins: delta > 0 ? prev.casinoWins + 1 : prev.casinoWins,
        quests: isJackpot ? { ...prev.quests, wonCasinoJackpot: true } : prev.quests,
      };
    });
  };

  const handleBuyItem = (item: ShopItem) => {
    setSave((prev) => {
      if (!prev || prev.aurels < item.price) return prev;
      return {
        ...prev,
        aurels: prev.aurels - item.price,
        inventory: {
          ...prev.inventory,
          [item.id]: (prev.inventory[item.id] ?? 0) + 1,
        },
      };
    });
    showToast(
      item.category === 'evolution'
        ? `Purchased ${item.name}! Open Squad to evolve a Vice!`
        : `Purchased ${item.name}!`
    );
  };

  const handleAdoptVice = (speciesId: ViceId, price: number) => {
    const isFk = Boolean(VICE_SPECIES[speciesId].isFakemon);
    const curSquadLen = save?.squad.length ?? 0;
    setSave((prev) => {
      if (!prev || prev.aurels < price) return prev;
      if (
        prev.squad.some((v) => v.speciesId === speciesId) ||
        prev.vault.some((v) => v.speciesId === speciesId)
      ) {
        return prev;
      }
      const avgLv = Math.max(
        1,
        Math.round(prev.squad.reduce((a, v) => a + v.level, 0) / prev.squad.length)
      );
      const newcomer = createOwnedVice(speciesId, avgLv, isFk ? 'fk' : 'adopt', 1);
      const goesToVault = prev.squad.length >= 6;
      const nextDex = prev.dexCaught.includes(speciesId)
        ? prev.dexCaught
        : [...prev.dexCaught, speciesId];
      return {
        ...prev,
        aurels: prev.aurels - price,
        squad: goesToVault ? prev.squad : [...prev.squad, newcomer],
        vault: goesToVault ? [...prev.vault, newcomer] : prev.vault,
        dexCaught: nextDex,
        quests: isFk ? { ...prev.quests, adoptedFakemon: true } : prev.quests,
      };
    });
    soundEngine.playLevelUp();
    showToast(
      `${VICE_SPECIES[speciesId].name} joined your ${curSquadLen >= 6 ? 'PC Storage Vault' : 'Squad'}!`
    );
  };

  const handleSwapWithVault = (vaultUid: string, squadIndex: number) => {
    setSave((prev) => {
      if (!prev) return prev;
      const vIdx = prev.vault.findIndex((v) => v.uid === vaultUid);
      const sTarget = prev.squad[squadIndex];
      if (vIdx < 0 || !sTarget) return prev;
      const vTarget = prev.vault[vIdx];
      const nextSquad = prev.squad.map((v, i) => (i === squadIndex ? vTarget : v));
      const nextVault = prev.vault.map((v, i) => (i === vIdx ? sTarget : v));
      return { ...prev, squad: nextSquad, vault: nextVault };
    });
    showToast('Swapped companion between Active Squad & PC Storage Vault!');
  };

  const handleMoveVaultToSquad = (vaultUid: string) => {
    setSave((prev) => {
      if (!prev || prev.squad.length >= 6) return prev;
      const target = prev.vault.find((v) => v.uid === vaultUid);
      if (!target) return prev;
      return {
        ...prev,
        squad: [...prev.squad, target],
        vault: prev.vault.filter((v) => v.uid !== vaultUid),
      };
    });
    showToast('Moved companion into your Active Squad!');
  };

  const handleUpdateGarage = (next: GarageConfig, cost: number, label: string) => {
    setSave((prev) => {
      if (!prev || prev.aurels < cost) return prev;
      return { ...prev, aurels: prev.aurels - cost, garage: next };
    });
    showToast(`Carr’s Garage installed: ${label}!`);
  };

  const handleClaimContract = (c: DailyContractDef) => {
    setSave((prev) => {
      if (!prev || prev.claimedContracts.includes(c.id)) return prev;
      const nextInv = { ...prev.inventory };
      if (c.rewardItemId) {
        nextInv[c.rewardItemId] = (nextInv[c.rewardItemId] ?? 0) + (c.rewardItemQty ?? 1);
      }
      return {
        ...prev,
        aurels: prev.aurels + c.rewardAurels,
        inventory: nextInv,
        claimedContracts: [...prev.claimedContracts, c.id],
      };
    });
    showToast(`Contract complete! +₽${c.rewardAurels.toLocaleString()} from ${c.issuerName}!`);
  };

  const handleUseAuraTonic = () => {
    setSave((prev) => {
      if (!prev || (prev.inventory['aura-tonic'] ?? 0) < 1) return prev;
      return {
        ...prev,
        inventory: { ...prev.inventory, 'aura-tonic': prev.inventory['aura-tonic'] - 1 },
        secretStats: {
          resolve: Math.min(100, prev.secretStats.resolve + 6),
          luck: Math.min(100, prev.secretStats.luck + 6),
          auraSync: Math.min(100, prev.secretStats.auraSync + 6),
          bond: Math.min(100, prev.secretStats.bond + 8),
        },
      };
    });
    showToast('Secret Aura Tonic infused! +6 Resolve/Luck/Aura Sync & +8 Ace Bond!');
  };

  const handleTakeScreenshot = () => {
    const url = engineRef.current?.captureScreenshotDataUrl();
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = `battletower-city-of-gold-${Date.now()}.png`;
    a.click();
    showToast('Snapmatic PNG photo saved!');
  };

  const handleSwitchClass = (classId: TowerClassId) => {
    if (!save) return;
    const def = TOWER_CLASSES[classId];
    const already = save.unlockedClasses.includes(classId) || def.requiredItemId === null;
    if (!already && def.requiredItemId) {
      const have = save.inventory[def.requiredItemId] ?? 0;
      if (have < def.requiredItemQty) {
        showToast(`Need ${def.requiredItemLabel} to unlock ${def.name}!`);
        return;
      }
    }
    soundEngine.playLevelUp();
    setSave((prev) => {
      if (!prev) return prev;
      const nextInv = { ...prev.inventory };
      if (!already && def.requiredItemId) {
        nextInv[def.requiredItemId] = Math.max(
          0,
          (nextInv[def.requiredItemId] ?? 0) - def.requiredItemQty
        );
      }
      const nextUnlocked = prev.unlockedClasses.includes(classId)
        ? prev.unlockedClasses
        : [...prev.unlockedClasses, classId];
      // If unlocking Necromancer with Scythe, also add Scythe to ownedWeapons if not yet owned!
      const nextWeapons =
        classId === 'necromancer' && !prev.ownedWeapons.includes('scythe')
          ? [...prev.ownedWeapons, 'scythe' as const]
          : prev.ownedWeapons;
      return {
        ...prev,
        activeClass: classId,
        unlockedClasses: nextUnlocked,
        ownedWeapons: nextWeapons,
        inventory: nextInv,
      };
    });
    showToast(`Switched Class → ${def.name} (${def.shortCode})!`);
  };

  const handleSetAceVice = (uid: string) => {
    if (!save) return;
    const found = save.squad.find((v) => v.uid === uid);
    if (!found) return;
    setSave((prev) => (prev ? { ...prev, aceViceUid: uid } : prev));
    showToast(`${VICE_SPECIES[found.speciesId].name} is now your SOLE ACE (max 1 allowed)!`);
  };

  const handleBuyOrEquipWeapon = (w: WeaponDefinition) => {
    if (!save) return;
    const owned = save.ownedWeapons.includes(w.id);
    if (!owned && save.aurels < w.price) return;
    soundEngine.playCash();
    setSave((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        aurels: owned ? prev.aurels : prev.aurels - w.price,
        ownedWeapons: owned ? prev.ownedWeapons : [...prev.ownedWeapons, w.id],
        equippedWeapon: w.id,
        quests: { ...prev.quests, equippedWeapon: true },
      };
    });
    showToast(`Equipped ${w.name} (+${w.atkBonus} ATK, +${Math.round(w.critBonus * 100)}% CRIT)!`);
  };

  const handlePassExam = (exam: 'assessment1' | 'final') => {
    if (!save) return;
    const already = exam === 'assessment1' ? save.quests.passedAssessment1 : save.quests.passedFinalExam;
    if (already) {
      showToast('Exam passed again! (First-time reward already claimed.)');
      return;
    }
    if (exam === 'assessment1') {
      setSave((prev) =>
        prev
          ? {
              ...prev,
              aurels: prev.aurels + 500,
              inventory: {
                ...prev.inventory,
                'ancient-shard': (prev.inventory['ancient-shard'] ?? 0) + 2,
              },
              quests: { ...prev.quests, passedAssessment1: true },
            }
          : prev
      );
      showToast('Passed Assessment I! Awarded +₽500 Pokédollars & 2× Ancient Shards!');
    } else {
      setSave((prev) =>
        prev
          ? {
              ...prev,
              aurels: prev.aurels + 900,
              inventory: {
                ...prev.inventory,
                'martial-scroll': (prev.inventory['martial-scroll'] ?? 0) + 1,
              },
              quests: { ...prev.quests, passedFinalExam: true },
            }
          : prev
      );
      showToast('Passed Final Exam! Awarded +₽900 Pokédollars & 1× Martial-Arts Scroll!');
    }
  };

  const handleConsumeItem = (itemId: string) => {
    setSave((prev) => {
      if (!prev) return prev;
      const cur = prev.inventory[itemId] ?? 0;
      if (cur <= 0) return prev;
      return {
        ...prev,
        inventory: { ...prev.inventory, [itemId]: cur - 1 },
      };
    });
  };

  const handleApplyItemToVice = (itemId: string, viceIndex: number) => {
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item || !save || (save.inventory[itemId] ?? 0) <= 0) return;

    if (item.category === 'heal') {
      soundEngine.playHeal();
      setSave((prev) => {
        if (!prev) return prev;
        const sq = prev.squad.map((v, i) =>
          i === viceIndex
            ? { ...v, currentHp: Math.min(v.maxHp, v.currentHp + Math.round(v.maxHp * item.value)) }
            : v
        );
        return {
          ...prev,
          squad: sq,
          inventory: { ...prev.inventory, [itemId]: (prev.inventory[itemId] ?? 1) - 1 },
        };
      });
      showToast(`Used ${item.name}!`);
    } else if (item.category === 'xp') {
      const targetVice = save.squad[viceIndex];
      if (!targetVice) return;
      const { updated: leveledVice, leveledUp: gained } = applyXpToVice(targetVice, item.value);
      setSave((prev) => {
        if (!prev) return prev;
        const sq = prev.squad.map((v, i) => (i === viceIndex ? leveledVice : v));
        return {
          ...prev,
          squad: sq,
          inventory: { ...prev.inventory, [itemId]: (prev.inventory[itemId] ?? 1) - 1 },
        };
      });
      if (gained > 0) {
        soundEngine.playLevelUp();
        showToast(`LEVEL UP! ${VICE_SPECIES[targetVice.speciesId].name} reached Lv.${leveledVice.level}!`);
      } else {
        soundEngine.playCash();
        showToast(`Infused +${item.value} XP into ${VICE_SPECIES[targetVice.speciesId].name}!`);
      }
    }
  };

  const cycleTimeOfDay = () => {
    soundEngine.playClick();
    if (!save) return;
    const next = TOD_ORDER[(TOD_ORDER.indexOf(save.timeOfDay) + 1) % TOD_ORDER.length];
    setSave({ ...save, timeOfDay: next });
    showToast(
      `Atmosphere: ${
        next === 'golden'
          ? 'Golden Hour'
          : next === 'sunset'
            ? 'Neon Sunset'
            : next === 'midnight'
              ? 'Midnight Vice'
              : 'Sunlit Noon'
      }`
    );
  };

  const cycleRadio = () => {
    soundEngine.unlock();
    soundEngine.playClick();
    if (!save) return;
    const next = RADIO_ORDER[(RADIO_ORDER.indexOf(save.radio) + 1) % RADIO_ORDER.length];
    soundEngine.setRadioStation(next);
    setSave({ ...save, radio: next });
    showToast(`City Radio: ${next === 'off' ? 'Muted' : next.toUpperCase() + ' FM'}`);
  };

  const handleStartRace = (laps: 1 | 2) => {
    soundEngine.unlock();
    soundEngine.playClick();
    setShowRaceStart(false);
    setRaceResult(null);
    setActiveModal(null);
    setActiveNpcId(null);
    engineRef.current?.startStreetRace(laps, save?.timeOfDay ?? 'golden');
  };

  if (!bootDone) {
    return <BootScreen onDone={() => setBootDone(true)} />;
  }

  if (screen === 'title') {
    return (
      <>
        <TitleScreen
          existingSave={existingSave}
          onNewGame={() => diveTo('setup')}
          onContinue={() => {
            if (existingSave) {
              setSave(existingSave);
              diveTo('play');
            } else {
              diveTo('setup');
            }
          }}
        />
        {diveOverlay}
      </>
    );
  }

  if (screen === 'setup') {
    return (
      <>
        <SetupWizard
        onBack={() => diveTo('title')}
        onComplete={(cfg) => {
          const fresh = createInitialSave(cfg);
          setSave(fresh);
          showToast(
            `Welcome to the City of Gold, ${fresh.username}! Walk up to any door [E] to step inside, or race Carr's 12-checkpoint circuit!`
          );
          diveTo('play');
        }}
      />
        {diveOverlay}
      </>
    );
  }

  if (!save) return null;

  const isRacing = Boolean(telemetry.race?.active);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#09080c]">
      {/* Live Full-Viewport 3D WebGL Canvas */}
      <div ref={canvasMountRef} className="w-full h-full" />

      {/* Open-World / Walk-In Interior HUD */}
      {!activeBattle && !isRacing && (
        <GameHUD
          save={save}
          telemetry={telemetry}
          photoMode={photoMode}
          toast={toast}
          onOpenModal={handleOpenModal}
          onOpenRace={() => setShowRaceStart(true)}
          onExitInterior={() => engineRef.current?.exitInterior(save.timeOfDay)}
          onTriggerNearby={() => engineRef.current?.triggerInteract()}
          onCycleTimeOfDay={cycleTimeOfDay}
          onCycleRadio={cycleRadio}
          onTogglePhotoMode={() => setPhotoMode((p) => !p)}
        />
      )}

      {/* Live Carr's 12-Checkpoint Street Race HUD */}
      {!activeBattle && isRacing && telemetry.race && (
        <RaceHUD
          race={telemetry.race}
          bestTimeSec={telemetry.race.totalLaps === 2 ? save.bestRaceTime2Lap : save.bestRaceTime1Lap}
          onCancel={() => {
            engineRef.current?.cancelStreetRace();
            showToast('Exited street race — free-roam restored.');
          }}
        />
      )}

      {/* Live 3D Battle HUD */}
      {activeBattle && (
        <BattleHUD
          battle={activeBattle}
          playerName={save.username}
          squad={save.squad}
          initialActiveIndex={save.activeViceIndex}
          inventory={save.inventory}
          activeClass={save.activeClass}
          aceViceUid={save.aceViceUid}
          equippedWeapon={save.equippedWeapon}
          secretStats={save.secretStats}
          onPlayVfx={(attacker, el: ViceElement, cat) =>
            engineRef.current?.playBattleAttack(attacker, el, cat)
          }
          onSwapArenaVices={(pId, eId, pStg, eStg) =>
            engineRef.current?.updateBattleVices(pId, eId, pStg ?? 1, eStg ?? 1)
          }
          onConsumeItem={handleConsumeItem}
          onComplete={handleBattleComplete}
          onRetreat={handleBattleRetreat}
        />
      )}

      {/* Vice 3D Evolution Ceremony Overlay */}
      {evolutionEvent && (
        <EvolutionOverlay event={evolutionEvent} onClose={() => setEvolutionEvent(null)} />
      )}

      {/* Street Race Mode Selector */}
      {showRaceStart && !activeBattle && (
        <RaceStartModal
          best1Lap={save.bestRaceTime1Lap}
          best2Lap={save.bestRaceTime2Lap}
          onStart={handleStartRace}
          onClose={() => setShowRaceStart(false)}
        />
      )}

      {/* Street Race Medal Finish Modal */}
      {raceResult && !activeBattle && (
        <RaceFinishModal
          result={raceResult}
          onReplay={handleStartRace}
          onClose={() => setRaceResult(null)}
        />
      )}

      {/* Character Dialogue Modal */}
      {activeModal === 'dialogue' && activeNpcId && !activeBattle && (
        <DialogueModal
          npcId={activeNpcId}
          save={save}
          onClose={() => {
            setActiveModal(null);
            setActiveNpcId(null);
          }}
          onStartNpcBattle={handleStartNpcBattle}
          onOpenShortcut={(m) => {
            setActiveNpcId(null);
            handleOpenModal(m);
          }}
          onOpenRace={() => {
            setActiveModal(null);
            setActiveNpcId(null);
            setShowRaceStart(true);
          }}
          onClaimFabianGift={() => {
            setSave((prev) =>
              prev
                ? {
                    ...prev,
                    aurels: prev.aurels + 3_500_000,
                    quests: { ...prev.quests, impressedFabian: true },
                  }
                : prev
            );
            showToast('Gentleman Fabian gifted you +₽3,500,000 Pokédollars ($350 USD) for your style!');
          }}
          onCycleRadio={cycleRadio}
          onHealSquad={() => healAllSquad("Lord Context (L)'s Clinic")}
          onStartAnikaChase={() => engineRef.current?.startAnikaChase(false)}
          onTriggerOwnerEncounter={() => setShowOwnerEncounter(true)}
        />
      )}

      {/* LA BOUTIQUE Luxury Fashion Salon */}
      {activeModal === 'boutique' && !activeBattle && (
        <BoutiqueModal
          save={save}
          onClose={() => setActiveModal(null)}
          onBuyAndEquip={handleBuyAndEquipClothing}
          onUpdateAppearance={handleUpdateAppearance}
        />
      )}

      {/* EL DORADO GRAND CASINO */}
      {activeModal === 'casino' && !activeBattle && (
        <CasinoModal
          save={save}
          initialTab={casinoInitialTab}
          onClose={() => setActiveModal(null)}
          onDeltaAurels={handleDeltaAurels}
        />
      )}

      {/* LORD CONTEXT (L)'s VICE MART & ANCIENT ARMORY */}
      {activeModal === 'mart' && !activeBattle && (
        <MartModal
          save={save}
          onClose={() => setActiveModal(null)}
          onBuyItem={handleBuyItem}
          onBuyWeapon={(wid) => {
            const w = TOWER_WEAPONS[wid];
            if (!w || save.ownedWeapons.includes(wid) || save.aurels < w.price) return;
            soundEngine.playCash();
            setSave((prev) =>
              prev
                ? {
                    ...prev,
                    aurels: prev.aurels - w.price,
                    ownedWeapons: [...prev.ownedWeapons, wid],
                    equippedWeapon: wid,
                    quests: { ...prev.quests, equippedWeapon: true },
                  }
                : prev
            );
            showToast(`Purchased & equipped ${w.name} (${formatPoke(w.price)})!`);
          }}
          onEquipWeapon={(wid) => {
            soundEngine.playClick();
            setSave((prev) =>
              prev ? { ...prev, equippedWeapon: wid, quests: { ...prev.quests, equippedWeapon: true } } : prev
            );
            showToast(`Equipped ${TOWER_WEAPONS[wid].name}!`);
          }}
          onAdoptVice={handleAdoptVice}
          onHealSquad={() => healAllSquad("Lord Context (L)'s Vice Mart")}
        />
      )}

      {/* THE BATTLE TOWER */}
      {activeModal === 'tower' && !activeBattle && (
        <TowerModal
          save={save}
          onClose={() => setActiveModal(null)}
          onChallengeFloor={handleChallengeTowerFloor}
        />
      )}

      {/* SQUAD, EVOLUTIONS & QUESTS */}
      {activeModal === 'squad' && !activeBattle && (
        <SquadModal
          save={save}
          onClose={() => setActiveModal(null)}
          onSetActiveVice={(idx) => {
            setSave((p) => (p ? { ...p, activeViceIndex: idx } : p));
            showToast(
              `${getEvolutionTier(save.squad[idx].speciesId, save.squad[idx].evolutionStage ?? 1).formName} is now following you!`
            );
          }}
          onApplyItemToVice={handleApplyItemToVice}
          onEvolveVice={handleEvolveVice}
          onSwapWithVault={handleSwapWithVault}
          onMoveVaultToSquad={handleMoveVaultToSquad}
        />
      )}

      {/* GRAPHICS STUDIO DRAWER */}
      {activeModal === 'graphics' && !activeBattle && (
        <GraphicsDrawer
          settings={save.graphics}
          timeOfDay={save.timeOfDay}
          fps={telemetry.fps}
          perf={telemetry.perf}
          motion3dStats={telemetry.motion3d}
          onChangeSettings={(next) =>
            setSave((prev) => (prev ? { ...prev, graphics: next, quality: next.quality } : prev))
          }
          onChangeTime={(tod) => setSave((prev) => (prev ? { ...prev, timeOfDay: tod } : prev))}
          onResetPhysicsProps={() => {
            engineRef.current?.resetPhysicsProps();
            showToast('Motion3D street cones, crates & boardwalk balls reset!');
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* CITY OF GOLD GPS MAP */}
      {activeModal === 'map' && !activeBattle && (
        <CityMapModal
          telemetry={telemetry}
          collectedStashes={save.collectedStashes}
          onClose={() => setActiveModal(null)}
          onFastTravel={(x, z, label) => {
            engineRef.current?.teleportPlayer(x, z, Math.PI, save.timeOfDay);
            setActiveModal(null);
            showToast(`Fast-traveled to ${label}`);
          }}
          onOpenModal={(m) => handleOpenModal(m)}
          onTalkToNpc={(npcId) => {
            const npc = NPCS[npcId];
            engineRef.current?.teleportPlayer(npc.position[0], npc.position[2] + 3.2, Math.PI, save.timeOfDay);
            setActiveNpcId(npcId);
            setActiveModal('dialogue');
          }}
        />
      )}

      {/* BATTLE T.O.W.E.R. CODEX (Classes, Ace, 17 Weapons, 23 Fakémon, 18 Types, Exams) */}
      {activeModal === 'codex' && !activeBattle && (
        <TowerCodexModal
          save={save}
          onClose={() => setActiveModal(null)}
          onSwitchClass={handleSwitchClass}
          onSetAceVice={handleSetAceVice}
          onBuyClassItem={handleBuyItem}
          onBuyOrEquipWeapon={handleBuyOrEquipWeapon}
          onUnequipWeapon={() => {
            setSave((p) => (p ? { ...p, equippedWeapon: null } : p));
            showToast('Weapon unequipped.');
          }}
          onAdoptFakemon={handleAdoptVice}
          onPassExam={handlePassExam}
          onTriggerTestBan={(kind) => {
            setActiveModal(null);
            setSave((p) =>
              p
                ? {
                    ...p,
                    lives: kind === 'lives' ? 0 : p.lives,
                    isBanned: true,
                    banReason:
                      kind === 'level0'
                        ? 'Your level dropped below 1 (reached Level 0) — official Battle T.O.W.E.R. Ban!'
                        : 'You died and ran out of all 3 lives (0/3 Lives) — official Battle T.O.W.E.R. Ban!',
                  }
                : p
            );
          }}
        />
      )}

      {/* OFFICIAL BATTLE T.O.W.E.R. BAN SCREEN (0 Lives OR Level 0) */}
      {save.isBanned && (
        <BannedOverlay
          username={save.username}
          reason={save.banReason ?? 'Ran out of lives or dropped to Level 0.'}
          onStartFresh={() => {
            localStorage.removeItem(SAVE_KEY);
            setExistingSave(null);
            setActiveModal(null);
            setSave(null);
            setScreen('setup');
          }}
          onPardon={() => {
            setSave((p) =>
              p
                ? {
                    ...p,
                    lives: p.maxLives,
                    isBanned: false,
                    banReason: null,
                    squad: p.squad.map((v) => ({
                      ...v,
                      level: Math.max(1, v.level),
                      currentHp: v.maxHp,
                    })),
                  }
                : p
            );
            showToast('Ban appeal granted! Restored to 3/3 Lives.');
          }}
        />
      )}

      {/* AURUM-OS SMARTPHONE (Garage, Contracts, Radio, Snapmatic, Secret Stats) */}
      {activeModal === 'phone' && !activeBattle && (
        <PhoneOverlay
          save={save}
          onClose={() => setActiveModal(null)}
          onUpdateGarage={handleUpdateGarage}
          onSummonCar={(idx) => {
            if (telemetry.activeInterior) {
              showToast('Exit the interior first to summon your supercar curbside!');
              return;
            }
            const carName = engineRef.current?.summonSupercar(idx) ?? 'Supercar';
            setActiveModal(null);
            showToast(`${carName} delivered right beside you — press F to drive!`);
          }}
          onClaimContract={handleClaimContract}
          onSetRadio={(station) => {
            soundEngine.setRadioStation(station);
            setSave((p) => (p ? { ...p, radio: station } : p));
          }}
          onSetPhotoFilter={(filter: PhotoFilter) => {
            setSave((p) => (p ? { ...p, photoFilter: filter } : p));
          }}
          onTakeScreenshot={handleTakeScreenshot}
          onEnterCleanPhotoMode={() => {
            setActiveModal(null);
            setPhotoMode(true);
            showToast('Photo Mode active — press P or Esc to show HUD.');
          }}
          onUseAuraTonic={handleUseAuraTonic}
          onOpenModal={(m) => handleOpenModal(m)}
          onSummonOwner={() => {
            setActiveModal(null);
            engineRef.current?.summonOwner(true);
            setShowOwnerEncounter(true);
          }}
          onTriggerAnikaChase={() => {
            setActiveModal(null);
            if (telemetry.activeInterior) {
              showToast('Step outside first so Anika can yell AKSHAJ and chase you!');
              return;
            }
            engineRef.current?.startAnikaChase(true);
          }}
        />
      )}

      {/* PRESTIGE & TROPHIES (36 Canonical Achievements) */}
      {activeModal === 'trophies' && !activeBattle && (
        <TrophiesModal
          save={save}
          onClaim={(ach: AchievementDef) => {
            if ((save.claimedAchievements ?? []).includes(ach.id)) return;
            setSave((prev) => {
              if (!prev || (prev.claimedAchievements ?? []).includes(ach.id)) return prev;
              const boost = ach.secretStatBoost ?? {};
              return {
                ...prev,
                aurels: prev.aurels + ach.rewardAurels,
                claimedAchievements: [...(prev.claimedAchievements ?? []), ach.id],
                secretStats: {
                  resolve: Math.min(100, prev.secretStats.resolve + (boost.resolve ?? 0)),
                  luck: Math.min(100, prev.secretStats.luck + (boost.luck ?? 0)),
                  auraSync: Math.min(100, prev.secretStats.auraSync + (boost.auraSync ?? 0)),
                  bond: Math.min(100, prev.secretStats.bond + (boost.bond ?? 0)),
                },
              };
            });
            showToast(`Trophy Claimed: ${ach.title} (+₽${ach.rewardAurels.toLocaleString()})`);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* TACTICAL MATCHUP LAB (18x18 Counter Calculator & 100-Trial Simulator) */}
      {activeModal === 'matchup' && !activeBattle && (
        <MatchupLabModal
          initialAttacker={save.squad[save.activeViceIndex]?.speciesId ?? 'taybel'}
          initialLevel={save.squad[save.activeViceIndex]?.level ?? 50}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* THE ANIKA SERIES (6 Playable Comedy Episodes · ₽54,000,000 Payout) */}
      {activeModal === 'anika_series' && !activeBattle && (
        <AnikaSeriesModal
          save={save}
          onClaimEpisode={(ep: AnikaEpisode) => {
            if ((save.claimedAnikaEpisodes ?? []).includes(ep.id)) return;
            soundEngine.playJackpot();
            setSave((prev) => {
              if (!prev || (prev.claimedAnikaEpisodes ?? []).includes(ep.id)) return prev;
              const boost = ep.secretStatBoost ?? {};
              return {
                ...prev,
                aurels: prev.aurels + ep.rewardPoke,
                claimedAnikaEpisodes: [...(prev.claimedAnikaEpisodes ?? []), ep.id],
                secretStats: {
                  resolve: Math.min(100, prev.secretStats.resolve + (boost.resolve ?? 0)),
                  luck: Math.min(100, prev.secretStats.luck + (boost.luck ?? 0)),
                  auraSync: Math.min(100, prev.secretStats.auraSync + (boost.auraSync ?? 0)),
                  bond: Math.min(100, prev.secretStats.bond + (boost.bond ?? 0)),
                },
              };
            });
            showToast(`Episode ${ep.episodeNumber} Claimed! +${formatPoke(ep.rewardPoke)} Pokédollars!`);
          }}
          onQuickAction={(act) => {
            setActiveModal(null);
            if (act === 'summon_anika') {
              if (telemetry.activeInterior) {
                showToast('Step outside first so Anika can yell AKSHAJ and chase you!');
                return;
              }
              engineRef.current?.startAnikaChase(true);
            } else if (act === 'open_mart') {
              setActiveModal('mart');
            } else if (act === 'summon_car') {
              if (telemetry.activeInterior) {
                showToast('Exit the interior first to summon a supercar!');
                return;
              }
              const name = engineRef.current?.summonSupercar(0) ?? 'Supercar';
              showToast(`${name} delivered curbside — press F to drive & Shift for Nitro!`);
            } else if (act === 'open_tower') {
              setActiveModal('tower');
            } else if (act === 'summon_owner') {
              engineRef.current?.summonOwner(true);
              setShowOwnerEncounter(true);
            }
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* iPhone / iPad Native Virtual Touch Controls */}
      <TouchControlsOverlay
        visible={
          isTouchDevice &&
          !activeModal &&
          !activeBattle &&
          !showOwnerEncounter &&
          !showRaceStart &&
          !raceResult &&
          !evolutionEvent &&
          !save.isBanned
        }
        isDriving={telemetry.isDriving}
        hasNearbyInteraction={Boolean(telemetry.nearbyInteraction)}
        interactionLabel={telemetry.nearbyInteraction?.label}
        onStickChange={(mx, my, b) => engineRef.current?.setVirtualInput(mx, my, b)}
        onCameraDrag={(dyaw, dpitch) => engineRef.current?.rotateCameraBy(dyaw, dpitch)}
        onInteract={() => engineRef.current?.triggerTouchInteract()}
        onToggleVehicle={() => engineRef.current?.triggerTouchVehicle()}
        onOpenPhone={() => setActiveModal('phone')}
      />

      {/* LIVE ANIKA "AKSHAJ!!" CHASE & ANIKA VIRUS FAKE-DEATH/REVIVE OVERLAY */}
      {!activeBattle && !showOwnerEncounter && (
        <AnikaVirusOverlay
          chaseActive={Boolean(telemetry.anikaChase?.active)}
          chaseDistance={telemetry.anikaChase?.distance ?? 0}
          chaseLine={telemetry.anikaChase?.line ?? 'AKSHAJ!!'}
          virusActive={anikaVirusActive}
          virusPhase={anikaVirusPhase}
          virusCycle={anikaVirusCycle}
          virusMaxCycles={ANIKA_MAX_CYCLES}
          totalVirusDeaths={save.anikaVirusDeaths ?? 0}
          statusBannerText={anikaBannerText}
          patchCount={save.inventory['anti-anika-patch'] ?? 0}
          tonicCount={save.inventory['aura-tonic'] ?? 0}
          onCureWithPatch={() => {
            if ((save.inventory['anti-anika-patch'] ?? 0) > 0) {
              cureAnikaVirus('💉 Anti-Anika Virus Patch applied! You stopped dying & reviving!', 'anti-anika-patch');
            } else if ((save.inventory['aura-tonic'] ?? 0) > 0) {
              cureAnikaVirus('🥂 Aura Tonic cured the Anika Virus!', 'aura-tonic');
            }
          }}
          onOpenSeries={() => setActiveModal('anika_series')}
        />
      )}

      {/* THE OWNER CINEMATIC GREETING (PLAYS ATTACHED RECORDING, THEN VANISHES!) */}
      {showOwnerEncounter && (
        <OwnerEncounterOverlay
          username={save.username}
          onFinishAndVanish={() => {
            setShowOwnerEncounter(false);
            setSave((prev) =>
              prev
                ? {
                    ...prev,
                    ownerGreetingSeen: true,
                    aurels: prev.ownerGreetingSeen ? prev.aurels : prev.aurels + 1_000_000,
                  }
                : prev
            );
            engineRef.current?.vanishOwner();
            if (!save.ownerGreetingSeen) {
              showToast('👑 THE OWNER gifted you +₽1,000,000 Pokédollars ($100 USD) and vanished!');
            }
          }}
        />
      )}

      {/* CONTROLS & HELP */}
      {activeModal === 'help' && !activeBattle && (
        <HelpModal
          onClose={() => setActiveModal(null)}
          onResetGame={() => {
            localStorage.removeItem(SAVE_KEY);
            setExistingSave(null);
            setActiveModal(null);
            setSave(null);
            setScreen('setup');
          }}
        />
      )}

      {/* Cinematic dive transition overlay (title → setup → play) */}
      {diveOverlay}
    </div>
  );
}
