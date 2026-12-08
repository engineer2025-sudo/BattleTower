import {
  BookOpen,
  Camera,
  Car,
  Compass,
  Crown,
  Dices,
  DoorOpen,
  Flag,
  Heart,
  HelpCircle,
  Map as MapIcon,
  Moon,
  Radio,
  Shirt,
  ShoppingBag,
  Sliders,
  Smartphone,
  Sparkles,
  Star,
  Sun,
  Sunset,
  Swords,
  Users,
  VolumeX,
} from 'lucide-react';
import { MAP_POIS } from '../data/world';
import { NPC_LIST } from '../data/npcs';
import { ELEMENT_META, VICE_SPECIES, getEvolutionTier, xpForNextLevel } from '../data/vices';
import { TOWER_CLASSES, TOWER_WEAPONS } from '../data/towerCanon';
import { VicePortrait } from './VicePortrait';
import { formatPokeCompact, formatUsdEquiv } from '../data/currency';
import { soundEngine } from '../audio/soundEngine';
import type {
  ActiveModal,
  GameSaveState,
  PlayerTelemetry,
  RadioStation,
  TimeOfDay,
} from '../types/game';

interface Props {
  save: GameSaveState;
  telemetry: PlayerTelemetry;
  photoMode: boolean;
  toast: string | null;
  onOpenModal: (m: ActiveModal) => void;
  onOpenRace: () => void;
  onExitInterior: () => void;
  onTriggerNearby: () => void;
  onCycleTimeOfDay: () => void;
  onCycleRadio: () => void;
  onTogglePhotoMode: () => void;
}

const TOD_LABEL: Record<TimeOfDay, string> = {
  golden: 'Golden Hour',
  sunset: 'Neon Sunset',
  midnight: 'Midnight Vice',
  noon: 'Sunlit Noon',
};

const RADIO_LABEL: Record<RadioStation, string> = {
  synthwave: 'Synthwave FM',
  lounge: 'Velvet Lounge',
  pulse: 'Tower Pulse',
  coast: 'Marina Chill',
  off: 'Radio Off',
};

export function GameHUD({
  save,
  telemetry,
  photoMode,
  toast,
  onOpenModal,
  onOpenRace,
  onExitInterior,
  onTriggerNearby,
  onCycleTimeOfDay,
  onCycleRadio,
  onTogglePhotoMode,
}: Props) {
  const activeVice = save.squad[save.activeViceIndex] ?? save.squad[0];
  const sp = VICE_SPECIES[activeVice.speciesId];
  const activeStage = activeVice.evolutionStage ?? 1;
  const activeTier = getEvolutionTier(activeVice.speciesId, activeStage);
  const el = ELEMENT_META[sp.element];
  const hpPct = Math.max(0, Math.min(100, (activeVice.currentHp / activeVice.maxHp) * 100));
  const xpNeed = xpForNextLevel(activeVice.level);
  const xpPct = activeVice.level >= 100 ? 100 : Math.min(100, (activeVice.xp / xpNeed) * 100);

  if (photoMode) {
    return (
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-6">
        <div className="flex justify-end">
          <button
            onClick={onTogglePhotoMode}
            className="pointer-events-auto px-4 py-2 rounded-full glass-dark text-xs uppercase tracking-[0.22em] text-gold-200 hover:border-gold-300/60 transition cursor-pointer"
          >
            Exit Photo Mode [P]
          </button>
        </div>
        <div className="flex items-end justify-between opacity-75">
          <div>
            <p className="font-display text-xl tracking-[0.22em] text-gold-gradient font-bold">
              BATTLE TOWER
            </p>
            <p className="text-[10px] uppercase tracking-[0.3em] text-white/70">
              {telemetry.district} · {TOD_LABEL[save.timeOfDay]}
            </p>
          </div>
          <p className="text-[11px] font-mono-num text-gold-200/80">{save.username}</p>
        </div>
      </div>
    );
  }

  // Minimap transform helper (north-up luxury radar around player!)
  const mapRadiusPx = 68;
  const worldSpan = 62;
  const toMap = (wx: number, wz: number) => {
    const dx = ((wx - telemetry.x) / worldSpan) * mapRadiusPx;
    const dz = ((wz - telemetry.z) / worldSpan) * mapRadiusPx;
    const d = Math.hypot(dx, dz);
    const maxR = mapRadiusPx - 8;
    const clampedScale = d > maxR ? maxR / d : 1;
    return { x: mapRadiusPx + dx * clampedScale, y: mapRadiusPx + dz * clampedScale, clamped: d > maxR };
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
      {/* TOP BAR */}
      <div className="flex items-start justify-between gap-3">
        {/* Top-Left: Challenger & Active Vice Pill */}
        <div className="pointer-events-auto flex flex-col gap-2">
          <button
            onClick={() => {
              soundEngine.playClick();
              onOpenModal('squad');
            }}
            className="glass-gold rounded-2xl p-2.5 pr-4 flex items-center gap-3 hover:border-gold-300/70 transition text-left cursor-pointer group"
          >
            <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-gold-300/55 shrink-0 bg-black/50">
              <VicePortrait speciesId={activeVice.speciesId} className="w-full h-full group-hover:scale-105 transition" />
              <span
                className="absolute bottom-0 inset-x-0 text-[8px] font-bold text-center tracking-wider uppercase bg-black/75 py-0.5"
                style={{ color: el.color }}
              >
                {el.label}
              </span>
            </div>

            <div className="min-w-[146px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] uppercase tracking-[0.2em] text-gold-300 font-semibold truncate max-w-[100px]">
                  {save.username}
                </span>
                <span className="font-mono-num text-[11px] font-bold text-gold-100 bg-gold-400/20 px-1.5 py-0.5 rounded-md border border-gold-300/35">
                  Lv.{activeVice.level}
                </span>
              </div>
              <p className="font-display font-bold text-sm text-white leading-tight mt-0.5">
                {activeTier.formName}
                {activeStage > 1 && (
                  <span className="ml-1.5 font-mono-num text-[9px] text-gold-300 bg-gold-400/20 px-1 py-0.5 rounded">
                    STG {activeStage}
                  </span>
                )}
              </p>

              {/* HP Bar */}
              <div className="mt-1.5 flex items-center gap-1.5">
                <div className="flex-1 h-1.5 rounded-full bg-white/12 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${hpPct}%`,
                      background:
                        hpPct > 50
                          ? 'linear-gradient(90deg, #10b981, #52e594)'
                          : hpPct > 25
                            ? 'linear-gradient(90deg, #f59e0b, #fde047)'
                            : 'linear-gradient(90deg, #dc2626, #f87171)',
                    }}
                  />
                </div>
                <span className="font-mono-num text-[9px] text-white/70">
                  {activeVice.currentHp}/{activeVice.maxHp}
                </span>
              </div>

              {/* Thin XP bar */}
              <div className="mt-1 h-1 rounded-full bg-white/8 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-200 transition-all duration-300"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>
          </button>

          {/* Currency, Tower Floor, 3 Lives & Active Class Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div
              className="glass-gold rounded-xl px-3 py-1 flex items-center gap-2"
              title={`Pokédollars are super weak: $1 USD = ₽10,000 Pokédollars! Exact: ₽${save.aurels.toLocaleString()} (${formatUsdEquiv(save.aurels)})`}
            >
              <span className="w-5 h-5 rounded-full bg-gradient-to-br from-gold-200 to-gold-500 text-black font-black text-[11px] flex items-center justify-center shadow">
                ₽
              </span>
              <div className="leading-tight">
                <div className="font-mono-num font-bold text-xs sm:text-sm text-gold-100">
                  {formatPokeCompact(save.aurels)}
                </div>
                <div className="text-[9px] font-mono text-amber-200/70">
                  ≈ {formatUsdEquiv(save.aurels)}
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                soundEngine.playClick();
                onOpenModal('tower');
              }}
              className="glass-gold rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 hover:border-gold-300/70 transition cursor-pointer"
              title="Open Battle Tower"
            >
              <Crown className="w-3.5 h-3.5 text-gold-300" />
              <span className="font-mono-num text-xs font-bold text-white">
                {save.highestTowerFloor}/10
              </span>
            </button>

            <button
              onClick={() => {
                soundEngine.playClick();
                onOpenModal('codex');
              }}
              className="glass-dark rounded-xl px-2.5 py-1.5 border border-rose-400/40 flex items-center gap-1 cursor-pointer"
              title="Battle T.O.W.E.R. Lives (0 Lives or Level 0 = BANNED!)"
            >
              {Array.from({ length: save.maxLives }).map((_, i) => (
                <Heart
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < save.lives ? 'text-rose-400 fill-current' : 'text-white/20'
                  }`}
                />
              ))}
            </button>

            <button
              onClick={() => {
                soundEngine.playClick();
                onOpenModal('codex');
              }}
              className="glass-dark rounded-xl px-2.5 py-1.5 border border-gold-300/35 text-[10px] font-mono-num font-bold uppercase tracking-wider cursor-pointer hover:border-gold-300"
              style={{ color: TOWER_CLASSES[save.activeClass].accentColor }}
              title="Open Battle T.O.W.E.R. Codex (Classes, 17 Weapons, 23 Fakémon, Exams) [B]"
            >
              {TOWER_CLASSES[save.activeClass].shortCode}
              {save.equippedWeapon ? ` · ${TOWER_WEAPONS[save.equippedWeapon].name}` : ''}
            </button>
          </div>
        </div>

        {/* Top-Center: Subtle District Banner, 5-Star City Spotlight Heat & Toast */}
        <div className="hidden md:flex flex-col items-center gap-2">
          <div className="glass-dark px-5 py-1.5 rounded-full border border-gold-300/25 flex items-center gap-2.5">
            <Compass className="w-3.5 h-3.5 text-gold-300" />
            <span className="font-display text-xs tracking-[0.26em] text-gold-100 font-semibold">
              {telemetry.district}
            </span>
            <span className="text-[10px] font-mono-num text-amber-300/85 border-l border-white/15 pl-2">
              ◆ {12 - telemetry.stashesRemaining}/12
            </span>
          </div>
          {(telemetry.heatStars > 0 || telemetry.isDrifting || telemetry.isAirborne) && (
            <div className="flex items-center gap-2">
              {telemetry.heatStars > 0 && (
                <div className="px-3 py-1 rounded-full bg-black/75 border border-rose-400/50 flex items-center gap-1 shadow-lg">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= telemetry.heatStars
                          ? 'text-gold-300 fill-gold-300 animate-pulse'
                          : 'text-white/20'
                      }`}
                    />
                  ))}
                  <span className="ml-1 text-[9px] font-mono-num uppercase tracking-wider text-rose-200 font-bold">
                    HEAT
                  </span>
                </div>
              )}
              {telemetry.isDrifting && (
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/30 border border-cyan-300 text-cyan-100 text-[10px] font-mono-num font-bold tracking-widest animate-pulse">
                  ⚡ DRIFT!
                </span>
              )}
              {telemetry.isAirborne && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400/30 border border-gold-300 text-gold-100 text-[10px] font-mono-num font-bold tracking-widest animate-bounce">
                  🚀 AIRBORNE!
                </span>
              )}
            </div>
          )}
          {toast && (
            <div className="glass-gold px-4 py-2 rounded-xl text-xs font-medium text-gold-100 flex items-center gap-2 shadow-xl animate-pulse">
              <Sparkles className="w-3.5 h-3.5 text-gold-300 shrink-0" />
              <span>{toast}</span>
            </div>
          )}
        </div>

        {/* Top-Right: Quick Action & Atmosphere Strip */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            <button
              onClick={onCycleTimeOfDay}
              className="glass-dark hover:border-gold-300/50 transition px-2.5 py-2 rounded-xl flex items-center gap-1.5 text-[11px] font-medium text-gold-100 cursor-pointer"
              title="Switch Time of Day Lighting"
            >
              {save.timeOfDay === 'midnight' ? (
                <Moon className="w-3.5 h-3.5 text-sky-300" />
              ) : save.timeOfDay === 'noon' ? (
                <Sun className="w-3.5 h-3.5 text-amber-200" />
              ) : (
                <Sunset className="w-3.5 h-3.5 text-gold-300" />
              )}
              <span className="hidden xl:inline">{TOD_LABEL[save.timeOfDay]}</span>
            </button>

            <button
              onClick={onCycleRadio}
              className="glass-dark hover:border-gold-300/50 transition px-2.5 py-2 rounded-xl flex items-center gap-1.5 text-[11px] font-medium text-gold-100 cursor-pointer"
              title="Switch City Radio Station"
            >
              {save.radio === 'off' ? (
                <VolumeX className="w-3.5 h-3.5 text-white/45" />
              ) : (
                <Radio className="w-3.5 h-3.5 text-cyan-300" />
              )}
              <span className="hidden xl:inline">{RADIO_LABEL[save.radio]}</span>
            </button>

            <button
              onClick={() => {
                soundEngine.playClick();
                onOpenModal('graphics');
              }}
              className="glass-dark hover:border-gold-300/60 transition px-2.5 py-2 rounded-xl flex items-center gap-1.5 text-[10px] font-mono-num font-bold tracking-wider text-gold-200 cursor-pointer"
              title="Open Graphics Studio (Reflections, Weather, Bloom, Shaders)"
            >
              <Sliders className="w-3.5 h-3.5 text-gold-300" />
              <span>{telemetry.fps} FPS</span>
            </button>

            <button
              onClick={onTogglePhotoMode}
              className="glass-dark hover:border-gold-300/50 transition p-2 rounded-xl text-white/80 hover:text-gold-200 cursor-pointer"
              title="Photo Mode [P]"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => {
                soundEngine.playClick();
                onOpenModal('help');
              }}
              className="glass-dark hover:border-gold-300/50 transition p-2 rounded-xl text-white/80 hover:text-gold-200 cursor-pointer"
              title="Controls & Guide"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Direct Landmark Shortcut Pills (Quick Access without menu hunting!) */}
          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            <button
              onClick={() => {
                soundEngine.playClick();
                onOpenModal('phone');
              }}
              className="glass-gold hover:border-amber-200 transition px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 text-[11px] font-bold text-amber-100 cursor-pointer"
              title="Open AurumOS Smartphone (Garage, Contracts, Radio, Snapmatic, Stats) [Tab]"
            >
              <Smartphone className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">Phone</span>
            </button>
            {telemetry.activeInterior && (
              <button
                onClick={() => {
                  soundEngine.playClick();
                  onExitInterior();
                }}
                className="px-3 py-1.5 rounded-xl bg-amber-500/25 hover:bg-amber-500/40 border border-gold-300/75 flex items-center gap-1.5 text-[11px] font-bold text-gold-100 transition cursor-pointer"
              >
                <DoorOpen className="w-3.5 h-3.5 text-gold-200" />
                <span>Exit Interior</span>
              </button>
            )}
            <button
              onClick={() => {
                soundEngine.playClick();
                onOpenModal('codex');
              }}
              className="glass-gold hover:border-amber-200 transition px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 text-[11px] font-bold text-gold-100 cursor-pointer"
              title="Battle T.O.W.E.R. Codex: Classes, 17 Weapons, 23 Fakémon, Exams [B]"
            >
              <BookOpen className="w-3.5 h-3.5 text-gold-200" />
              <span className="hidden sm:inline">T.O.W.E.R.</span>
            </button>
            <button
              onClick={() => {
                soundEngine.playClick();
                onOpenRace();
              }}
              className="glass-gold hover:border-cyan-300/80 transition px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 text-[11px] font-semibold text-cyan-100 cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5 text-cyan-300" />
              <span className="hidden sm:inline">Race</span>
            </button>
            {[
              { id: 'tower' as ActiveModal, label: 'Tower', icon: Swords, accent: 'text-gold-300' },
              { id: 'boutique' as ActiveModal, label: 'La Boutique', icon: Shirt, accent: 'text-amber-200' },
              { id: 'casino' as ActiveModal, label: 'Casino', icon: Dices, accent: 'text-rose-300' },
              { id: 'mart' as ActiveModal, label: 'Mart', icon: ShoppingBag, accent: 'text-emerald-300' },
              { id: 'squad' as ActiveModal, label: 'Squad', icon: Users, accent: 'text-cyan-300' },
              { id: 'map' as ActiveModal, label: 'Map', icon: MapIcon, accent: 'text-white' },
            ].map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.label}
                  onClick={() => {
                    soundEngine.playClick();
                    onOpenModal(btn.id);
                  }}
                  className="glass-gold hover:border-gold-300/80 transition px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 text-[11px] font-semibold text-white/90 hover:text-gold-100 cursor-pointer"
                >
                  <Icon className={`w-3.5 h-3.5 ${btn.accent}`} />
                  <span className="hidden sm:inline">{btn.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile Toast */}
      {toast && (
        <div className="md:hidden self-center glass-gold px-4 py-2 rounded-xl text-xs font-medium text-gold-100 flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-gold-300 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* BOTTOM ROW: GTA-Style Circular Minimap + Floating Interact Prompt + Speedometer/Controls */}
      <div className="flex items-end justify-between gap-4">
        {/* Bottom-Left: GTA Luxury Radar Minimap */}
        <button
          onClick={() => {
            soundEngine.playClick();
            onOpenModal('map');
          }}
          className="pointer-events-auto relative w-[136px] h-[136px] rounded-full border-2 border-gold-300/65 bg-[#0b0a14]/88 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.7),inset_0_0_24px_rgba(229,178,66,0.14)] overflow-hidden shrink-0 group cursor-pointer"
          title="Click to open City of Gold GPS Map [M]"
        >
          {/* Crosshair & range rings */}
          <div className="absolute inset-4 rounded-full border border-white/10" />
          <div className="absolute inset-9 rounded-full border border-white/8" />
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/8" />
          <div className="absolute top-1/2 left-0 right-0 h-px bg-white/8" />

          {/* North tag */}
          <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[9px] font-mono-num font-bold text-gold-300 bg-black/70 px-1 rounded">
            N
          </span>

          {/* Landmark POI Dots */}
          {MAP_POIS.map((poi) => {
            const p = toMap(poi.x, poi.z);
            return (
              <div
                key={poi.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/80"
                style={{
                  left: p.x,
                  top: p.y,
                  width: poi.id === 'tower' ? 10 : 8,
                  height: poi.id === 'tower' ? 10 : 8,
                  backgroundColor: poi.color,
                  opacity: p.clamped ? 0.65 : 1,
                  boxShadow: `0 0 8px ${poi.color}`,
                }}
              />
            );
          })}

          {/* NPC small pins */}
          {NPC_LIST.map((npc) => {
            const p = toMap(npc.position[0], npc.position[2]);
            if (p.clamped) return null;
            return (
              <div
                key={npc.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white ring-1 ring-black/60"
                style={{ left: p.x, top: p.y }}
              />
            );
          })}

          {/* Center Player Directional Arrow */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ transform: `translate(-50%, -50%) rotate(${Math.PI - telemetry.yaw}rad)` }}
          >
            <div
              className="w-0 h-0"
              style={{
                borderLeft: '6px solid transparent',
                borderRight: '6px solid transparent',
                borderBottom: '12px solid #fff6d6',
                filter: 'drop-shadow(0 0 6px #ffcf5c)',
              }}
            />
          </div>

          <div className="absolute inset-x-0 bottom-1 text-center text-[8px] uppercase tracking-[0.22em] text-gold-200/80 group-hover:text-gold-100">
            GPS [M]
          </div>
        </button>

        {/* Bottom-Center: Floating Interactive Prompt */}
        <div className="flex-1 flex justify-center pb-1">
          {telemetry.nearbyInteraction && (
            <button
              onClick={() => {
                soundEngine.playClick();
                onTriggerNearby();
              }}
              className="pointer-events-auto glass-gold px-5 py-3 rounded-2xl border-gold-300/75 flex items-center gap-3.5 hover:scale-[1.03] active:scale-[0.99] transition shadow-[0_12px_40px_rgba(229,178,66,0.28)] cursor-pointer"
            >
              <span className="w-8 h-8 rounded-lg bg-gradient-to-b from-gold-200 to-gold-500 text-black font-mono-num font-extrabold text-sm flex items-center justify-center shadow">
                {telemetry.nearbyInteraction.keyHint}
              </span>
              <div className="text-left">
                <p className="text-sm font-bold text-gold-100 leading-tight">
                  {telemetry.nearbyInteraction.label}
                </p>
                <p className="text-[11px] text-white/65">{telemetry.nearbyInteraction.sublabel}</p>
              </div>
            </button>
          )}
        </div>

        {/* Bottom-Right: Supercar Speedometer or Concise Controls */}
        <div className="hidden sm:flex flex-col items-end gap-1.5 min-w-[140px]">
          {telemetry.isDriving ? (
            <div className="glass-gold rounded-2xl px-4 py-3 text-right">
              <div className="flex items-center justify-end gap-1.5 text-[10px] uppercase tracking-[0.2em] text-gold-300">
                <Car className="w-3.5 h-3.5" />
                V12 Cruise
              </div>
              <p className="font-mono-num font-bold text-3xl text-gold-gradient leading-none mt-1">
                {Math.round(telemetry.speed * 5.2)}
                <span className="text-xs text-white/60 ml-1">MPH</span>
              </p>
              <p className="text-[10px] text-white/55 mt-1">Shift Turbo · F Exit</p>
            </div>
          ) : (
            <div className="glass-dark rounded-xl px-3 py-2 text-[10px] text-white/65 space-y-0.5 font-mono-num">
              <div><span className="text-gold-300">WASD</span> Move · <span className="text-gold-300">SHIFT</span> Sprint</div>
              <div><span className="text-gold-300">DRAG</span> Orbit · <span className="text-gold-300">Q/C</span> Turn Cam</div>
              <div><span className="text-gold-300">E</span> Interact · <span className="text-gold-300">F</span> Drive Car</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
