import { useState } from 'react';
import { m } from 'motion/react';
import {
  BarChart3,
  BookOpen,
  Camera,
  Car,
  Check,
  ClipboardList,
  Compass,
  Download,
  EyeOff,
  Flame,
  Music,
  Shield,
  Sliders,
  Smartphone,
  Sparkles,
  Swords,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { evaluateAchievements } from '../data/achievements';
import {
  DAILY_CONTRACTS,
  GARAGE_PAINTS,
  GARAGE_UNDERGLOWS,
  GARAGE_UPGRADE_COSTS,
  WORLD_STASHES,
  type DailyContractDef,
} from '../data/openWorldExtras';
import { FULL_ROSTER_LIST } from '../data/vices';
import { SUPERCAR_SPAWNS } from '../data/world';
import { soundEngine } from '../audio/soundEngine';
import type {
  ActiveModal,
  GameSaveState,
  GarageConfig,
  PhotoFilter,
  RadioStation,
} from '../types/game';

interface Props {
  save: GameSaveState;
  onClose: () => void;
  onUpdateGarage: (next: GarageConfig, cost: number, label: string) => void;
  onSummonCar: (carIndex: number) => void;
  onClaimContract: (contract: DailyContractDef) => void;
  onSetRadio: (station: RadioStation) => void;
  onSetPhotoFilter: (filter: PhotoFilter) => void;
  onTakeScreenshot: () => void;
  onEnterCleanPhotoMode: () => void;
  onUseAuraTonic: () => void;
  onOpenModal: (modal: ActiveModal) => void;
  onSummonOwner?: () => void;
  onTriggerAnikaChase?: () => void;
}

type PhoneApp = 'home' | 'garage' | 'contracts' | 'radio' | 'camera' | 'stats';

const RADIO_STATIONS: { id: RadioStation; name: string; genre: string; color: string }[] = [
  { id: 'synthwave', name: 'Aurelia 104.7 FM', genre: 'Sunset Synthwave', color: '#f43f5e' },
  { id: 'lounge', name: 'El Dorado Velvet', genre: 'Golden Luxury Lounge', color: '#fbbf24' },
  { id: 'pulse', name: 'Tower HyperPulse', genre: 'Electro Battle Drift', color: '#38e8ff' },
  { id: 'coast', name: 'Solaris Marina', genre: 'Coastal Breeze Lo-Fi', color: '#34d399' },
  { id: 'off', name: 'Radio Muted', genre: 'Ambient Engine & City', color: '#94a3b8' },
];

const PHOTO_FILTERS: { id: PhotoFilter; label: string; desc: string }[] = [
  { id: 'none', label: 'RAW ACES', desc: 'Native WebGL PBR' },
  { id: 'golden', label: 'Golden Film', desc: 'Warm 35mm sunset' },
  { id: 'neon', label: 'Vice Neon', desc: 'High-sat twilight' },
  { id: 'noir', label: 'Noir Gold', desc: 'Classic monochrome' },
  { id: 'vivid', label: 'Vivid Coast', desc: 'Punchy tropical' },
];

export function PhoneOverlay({
  save,
  onClose,
  onUpdateGarage,
  onSummonCar,
  onClaimContract,
  onSetRadio,
  onSetPhotoFilter,
  onTakeScreenshot,
  onEnterCleanPhotoMode,
  onUseAuraTonic,
  onOpenModal,
  onSummonOwner,
  onTriggerAnikaChase,
}: Props) {
  const [app, setApp] = useState<PhoneApp>('home');

  const getMetric = (m: DailyContractDef['metric']): number => {
    switch (m) {
      case 'battlesWon':
        return save.battlesWon;
      case 'riftsCleared':
        return save.riftsCleared;
      case 'completedStunts':
        return save.completedStunts;
      case 'stashesCollected':
        return save.collectedStashes.length;
      case 'racesCompleted':
        return save.racesCompleted;
      case 'casinoWins':
        return save.casinoWins;
      case 'dexCaught':
        return save.dexCaught.length;
    }
  };

  const claimableCount = DAILY_CONTRACTS.filter(
    (c) => !save.claimedContracts.includes(c.id) && getMetric(c.metric) >= c.target
  ).length;

  const upgradeTier = (key: 'engineTier' | 'nitroTier' | 'handlingTier' | 'armorTier', label: string) => {
    const cur = save.garage[key];
    if (cur >= 3) return;
    const nextTier = (cur + 1) as 2 | 3;
    const cost = GARAGE_UPGRADE_COSTS[nextTier];
    if (save.aurels < cost) return;
    soundEngine.playCash();
    onUpdateGarage({ ...save.garage, [key]: nextTier }, cost, `${label} Tier ${nextTier}`);
  };

  const clockLabel =
    save.timeOfDay === 'golden'
      ? '18:42'
      : save.timeOfDay === 'sunset'
      ? '19:55'
      : save.timeOfDay === 'midnight'
      ? '23:18'
      : '13:10';

  return (
    <div className="fixed inset-0 z-40 pointer-events-none flex items-end justify-end p-5 sm:p-8">
      <m.div
        initial={{ y: 90, opacity: 0, scale: 0.94 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 340, damping: 28 }}
        className="pointer-events-auto w-[348px] max-w-[94vw] h-[610px] max-h-[86vh] rounded-[36px] bg-gradient-to-b from-[#171321] via-[#0e0b16] to-[#0a0810] border-2 border-gold-300/55 shadow-[0_24px_80px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden"
      >
        {/* Bezel status bar */}
        <div className="px-6 pt-3 pb-2 flex items-center justify-between text-[11px] font-mono-num text-white/80 bg-black/40 border-b border-white/10">
          <span>{clockLabel}</span>
          <div className="w-16 h-3.5 rounded-full bg-black border border-white/10 flex items-center justify-center">
            <span className="text-[7px] tracking-[0.22em] text-gold-300 font-bold">AURUM</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gold-200 font-bold">₽{save.aurels.toLocaleString()}</span>
            <button
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="w-5 h-5 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
              title="Put away phone [Tab / Esc]"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* App navigation header */}
        {app !== 'home' && (
          <div className="px-4 py-2 flex items-center justify-between bg-white/[0.04] border-b border-white/10">
            <button
              onClick={() => {
                soundEngine.playClick();
                setApp('home');
              }}
              className="text-xs font-semibold text-gold-300 hover:text-gold-100 cursor-pointer"
            >
              ← Home
            </button>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/85">
              {app === 'garage'
                ? 'Carr’s Custom Garage'
                : app === 'contracts'
                ? 'City Contracts'
                : app === 'radio'
                ? 'Aurum FM Player'
                : app === 'camera'
                ? 'Snapmatic Lens'
                : 'Bank & Secret Stats'}
            </span>
            <span className="w-10" />
          </div>
        )}

        {/* Screen body */}
        <div className="flex-1 overflow-y-auto p-4">
          {app === 'home' && (
            <div className="space-y-4">
              <div className="rounded-2xl p-3.5 bg-gradient-to-br from-gold-400/20 via-[#1f162c] to-black/70 border border-gold-300/35">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.24em] text-gold-300 font-bold">
                      AurumOS 4.0 · City of Gold
                    </p>
                    <h3 className="font-display text-lg font-bold text-white leading-tight mt-0.5">
                      {save.username}
                    </h3>
                  </div>
                  <Smartphone className="w-6 h-6 text-gold-300" />
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-black/45 px-2 py-1.5 border border-white/10">
                    <p className="text-[9px] text-white/50 uppercase">Lives</p>
                    <p className="font-mono-num text-xs font-bold text-rose-300">
                      {save.lives}/{save.maxLives} ♥
                    </p>
                  </div>
                  <div className="rounded-lg bg-black/45 px-2 py-1.5 border border-white/10">
                    <p className="text-[9px] text-white/50 uppercase">Dex</p>
                    <p className="font-mono-num text-xs font-bold text-cyan-300">
                      {save.dexCaught.length}/{FULL_ROSTER_LIST.length}
                    </p>
                  </div>
                  <div className="rounded-lg bg-black/45 px-2 py-1.5 border border-white/10">
                    <p className="text-[9px] text-white/50 uppercase">Stashes</p>
                    <p className="font-mono-num text-xs font-bold text-amber-300">
                      {save.collectedStashes.length}/{WORLD_STASHES.length}
                    </p>
                  </div>
                </div>
              </div>

              {/* Primary Phone Apps Grid */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  {
                    id: 'garage' as PhoneApp,
                    label: 'Garage',
                    icon: Car,
                    bg: 'from-amber-500/35 to-orange-600/20 border-amber-400/50 text-amber-200',
                  },
                  {
                    id: 'contracts' as PhoneApp,
                    label: 'Contracts',
                    icon: ClipboardList,
                    bg: 'from-emerald-500/35 to-teal-700/20 border-emerald-400/50 text-emerald-200',
                    badge: claimableCount > 0 ? claimableCount : undefined,
                  },
                  {
                    id: 'radio' as PhoneApp,
                    label: 'Radio',
                    icon: Music,
                    bg: 'from-rose-500/35 to-pink-700/20 border-rose-400/50 text-rose-200',
                  },
                  {
                    id: 'camera' as PhoneApp,
                    label: 'Snapmatic',
                    icon: Camera,
                    bg: 'from-cyan-500/35 to-sky-700/20 border-cyan-400/50 text-cyan-200',
                  },
                  {
                    id: 'stats' as PhoneApp,
                    label: 'Stats',
                    icon: BarChart3,
                    bg: 'from-violet-500/35 to-purple-700/20 border-violet-400/50 text-violet-200',
                  },
                  {
                    id: 'home' as PhoneApp,
                    label: 'Summon GT',
                    icon: Zap,
                    bg: 'from-yellow-400/35 to-amber-700/20 border-yellow-300/50 text-yellow-100',
                    onClick: () => {
                      soundEngine.playJackpot();
                      onSummonCar(0);
                    },
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      onClick={() => {
                        soundEngine.playClick();
                        if (item.onClick) item.onClick();
                        else setApp(item.id);
                      }}
                      className={`relative rounded-2xl p-3 bg-gradient-to-br border flex flex-col items-center justify-center gap-1.5 hover:scale-[1.03] transition cursor-pointer ${item.bg}`}
                    >
                      {item.badge && (
                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-400 text-black text-[10px] font-bold flex items-center justify-center shadow">
                          {item.badge}
                        </span>
                      )}
                      <Icon className="w-6 h-6" />
                      <span className="text-[10px] font-bold tracking-wide text-white">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* System Shortcuts */}
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/45 font-bold mb-2">
                  City Quick-Launch
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onOpenModal('codex')}
                    className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs text-white flex items-center gap-2 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-gold-300" /> Codex [B]
                  </button>
                  <button
                    onClick={() => onOpenModal('squad')}
                    className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs text-white flex items-center gap-2 cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5 text-cyan-300" /> Squad &amp; Box [V]
                  </button>
                  <button
                    onClick={() => onOpenModal('map')}
                    className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs text-white flex items-center gap-2 cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5 text-emerald-300" /> Map [M]
                  </button>
                  <button
                    onClick={() => onOpenModal('graphics')}
                    className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs text-white flex items-center gap-2 cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5 text-rose-300" /> Graphics [G]
                  </button>
                  <button
                    onClick={() => onOpenModal('trophies')}
                    className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs text-white flex items-center justify-between gap-1 cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <Trophy className="w-3.5 h-3.5 text-amber-300" /> Trophies [T]
                    </span>
                    {evaluateAchievements(save).claimableCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-emerald-400 text-black text-[9px] font-black">
                        {evaluateAchievements(save).claimableCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => onOpenModal('matchup')}
                    className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs text-white flex items-center gap-2 cursor-pointer"
                  >
                    <Swords className="w-3.5 h-3.5 text-purple-300" /> Lab [L]
                  </button>
                  <button
                    onClick={() => onOpenModal('anika_series')}
                    className="col-span-2 px-3 py-2 rounded-xl bg-pink-500/20 hover:bg-pink-500/35 border border-pink-400/45 text-xs font-bold text-pink-100 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span>🎬 The Anika Series [K]</span>
                    <span className="text-[10px] font-mono text-amber-200">₽54M</span>
                  </button>
                  {onSummonOwner && (
                    <button
                      onClick={onSummonOwner}
                      className="px-3 py-2 rounded-xl bg-amber-400/18 hover:bg-amber-400/30 border border-amber-300/45 text-[11px] font-bold text-amber-100 cursor-pointer"
                    >
                      👑 THE OWNER
                    </button>
                  )}
                  {onTriggerAnikaChase && (
                    <button
                      onClick={onTriggerAnikaChase}
                      className="px-3 py-2 rounded-xl bg-rose-500/18 hover:bg-rose-500/30 border border-rose-300/45 text-[11px] font-bold text-rose-100 cursor-pointer"
                    >
                      🚨 Call Anika
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-xl p-2.5 bg-black/50 border border-white/10 text-[10px] text-white/60 leading-relaxed">
                <span className="text-gold-300 font-bold">TIP:</span> Hold{' '}
                <span className="font-mono-num text-white">SPACE</span> while steering a supercar to{' '}
                <strong className="text-white">drift</strong>, hit{' '}
                <strong className="text-cyan-300">Neon Stunt Ramps</strong> for big air, and enter{' '}
                <strong className="text-violet-300">Wild Rifts</strong> to catch Vices &amp; Fakémon!
              </div>
            </div>
          )}

          {app === 'garage' && (
            <div className="space-y-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-gold-300 font-bold mb-2">
                  Curbside Delivery
                </p>
                <div className="space-y-1.5">
                  {SUPERCAR_SPAWNS.map((c, idx) => (
                    <button
                      key={c.name}
                      onClick={() => {
                        soundEngine.playJackpot();
                        onSummonCar(idx);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-gold-400/15 border border-white/12 flex items-center justify-between text-xs text-white cursor-pointer"
                    >
                      <span className="font-semibold">{c.name}</span>
                      <span className="text-[10px] font-bold text-gold-300 uppercase">Summon</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-gold-300 font-bold mb-2">
                  Performance Tuning (Tier 1→3)
                </p>
                <div className="space-y-2">
                  {(
                    [
                      ['engineTier', 'Twin-Turbo V12', '+9% / +18% Top Speed', Flame],
                      ['nitroTier', 'Cryo Nitrous', 'Longer boost & fast regen', Zap],
                      ['handlingTier', 'Active Aero', 'Sharper cornering & drift', Car],
                      ['armorTier', 'Carbon Monocoque', 'Less speed loss on hits', Shield],
                    ] as const
                  ).map(([key, label, desc, Icon]) => {
                    const tier = save.garage[key];
                    const cost = tier < 3 ? GARAGE_UPGRADE_COSTS[(tier + 1) as 2 | 3] : 0;
                    return (
                      <div
                        key={key}
                        className="rounded-xl p-2.5 bg-white/[0.04] border border-white/10 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Icon className="w-4 h-4 text-gold-300 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">
                              {label}{' '}
                              <span className="font-mono-num text-gold-300">T{tier}/3</span>
                            </p>
                            <p className="text-[10px] text-white/55 truncate">{desc}</p>
                          </div>
                        </div>
                        {tier >= 3 ? (
                          <span className="px-2 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                            MAX
                          </span>
                        ) : (
                          <button
                            disabled={save.aurels < cost}
                            onClick={() => upgradeTier(key, label)}
                            className="btn-gold px-2.5 py-1 rounded-lg text-[10px] font-mono-num shrink-0 cursor-pointer"
                          >
                            ₽{cost}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-gold-300 font-bold mb-2">
                  Metallic Respray
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {GARAGE_PAINTS.map((p) => {
                    const active = save.garage.paintHex.toLowerCase() === p.hex.toLowerCase();
                    return (
                      <button
                        key={p.name}
                        disabled={!active && save.aurels < p.price}
                        onClick={() => {
                          if (active) return;
                          soundEngine.playCash();
                          onUpdateGarage({ ...save.garage, paintHex: p.hex }, p.price, p.name);
                        }}
                        title={`${p.name} (${p.price === 0 ? 'Free' : `₽${p.price}`})`}
                        className={`rounded-xl p-1.5 border flex flex-col items-center gap-1 cursor-pointer ${
                          active ? 'border-gold-300 bg-gold-400/15' : 'border-white/10 bg-white/[0.03]'
                        }`}
                      >
                        <span
                          className="w-7 h-7 rounded-full border border-white/30"
                          style={{ backgroundColor: p.hex }}
                        />
                        <span className="text-[9px] font-mono-num text-white/75">
                          {active ? 'ON' : p.price === 0 ? 'FREE' : `₽${p.price}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-cyan-300 font-bold mb-2">
                  Neon Underglow
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {GARAGE_UNDERGLOWS.map((u) => {
                    const active = save.garage.underglowHex.toLowerCase() === u.hex.toLowerCase();
                    return (
                      <button
                        key={u.name}
                        disabled={!active && save.aurels < u.price}
                        onClick={() => {
                          if (active) return;
                          soundEngine.playCash();
                          onUpdateGarage({ ...save.garage, underglowHex: u.hex }, u.price, `${u.name} Glow`);
                        }}
                        title={u.name}
                        className={`rounded-xl p-1.5 border flex flex-col items-center gap-1 cursor-pointer ${
                          active ? 'border-cyan-300 bg-cyan-400/15' : 'border-white/10 bg-white/[0.03]'
                        }`}
                      >
                        <span
                          className="w-6 h-6 rounded-full border border-white/30"
                          style={{
                            backgroundColor: u.hex,
                            boxShadow: u.hex !== '#000000' ? `0 0 10px ${u.hex}` : undefined,
                          }}
                        />
                        <span className="text-[9px] font-mono-num text-white/75">
                          {active ? 'ON' : u.price === 0 ? 'FREE' : `₽${u.price}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {app === 'contracts' && (
            <div className="space-y-2.5">
              {DAILY_CONTRACTS.map((c) => {
                const claimed = save.claimedContracts.includes(c.id);
                const val = Math.min(c.target, getMetric(c.metric));
                const ready = !claimed && val >= c.target;
                const pct = Math.round((val / c.target) * 100);
                return (
                  <div
                    key={c.id}
                    className={`rounded-2xl p-3 border ${
                      claimed
                        ? 'bg-emerald-500/8 border-emerald-400/30 opacity-75'
                        : ready
                        ? 'bg-gold-400/15 border-gold-300/60'
                        : 'bg-white/[0.04] border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[9px] uppercase tracking-[0.2em] text-gold-300 font-bold">
                          From {c.issuerName}
                        </p>
                        <h4 className="text-xs font-bold text-white">{c.title}</h4>
                      </div>
                      <span className="font-mono-num text-[11px] font-bold text-gold-200 shrink-0">
                        +₽{c.rewardAurels}
                      </span>
                    </div>
                    <p className="text-[11px] text-white/65 mt-1 leading-snug">{c.description}</p>
                    <div className="mt-2 h-1.5 rounded-full bg-black/60 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-gold-400 to-emerald-400 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="font-mono-num text-[10px] text-white/70">
                        {val} / {c.target}
                        {c.rewardItemId ? ` · +${c.rewardItemQty ?? 1}× bonus item` : ''}
                      </span>
                      {claimed ? (
                        <span className="text-[10px] font-bold text-emerald-300 flex items-center gap-1">
                          <Check className="w-3 h-3" /> Claimed
                        </span>
                      ) : ready ? (
                        <button
                          onClick={() => {
                            soundEngine.playJackpot();
                            onClaimContract(c);
                          }}
                          className="btn-gold px-3 py-1 rounded-lg text-[10px] cursor-pointer"
                        >
                          Claim
                        </button>
                      ) : (
                        <span className="text-[10px] text-white/40 uppercase font-semibold">
                          In Progress
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {app === 'radio' && (
            <div className="space-y-2.5">
              <div className="rounded-2xl p-4 bg-gradient-to-br from-rose-500/20 to-black/70 border border-rose-400/35 text-center">
                <div className="flex items-end justify-center gap-1 h-8 mb-2">
                  {[0.5, 0.9, 0.65, 1.0, 0.72, 0.88, 0.45].map((h, i) => (
                    <span
                      key={i}
                      className={`w-1.5 rounded-full bg-gradient-to-t from-gold-400 to-rose-400 ${
                        save.radio !== 'off' ? 'animate-pulse' : 'opacity-25'
                      }`}
                      style={{ height: `${save.radio === 'off' ? 20 : h * 100}%` }}
                    />
                  ))}
                </div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-rose-200">
                  {save.radio === 'off' ? 'Tuner Idle' : 'Now Broadcasting'}
                </p>
                <p className="font-display text-base font-bold text-white mt-0.5">
                  {RADIO_STATIONS.find((s) => s.id === save.radio)?.name}
                </p>
              </div>
              {RADIO_STATIONS.map((s) => {
                const active = save.radio === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      soundEngine.playClick();
                      onSetRadio(s.id);
                    }}
                    className={`w-full p-3 rounded-xl border flex items-center justify-between transition cursor-pointer ${
                      active
                        ? 'bg-white/15 border-gold-300 text-white'
                        : 'bg-white/[0.03] border-white/10 text-white/75 hover:bg-white/[0.08]'
                    }`}
                  >
                    <div className="text-left">
                      <p className="text-xs font-bold">{s.name}</p>
                      <p className="text-[10px] text-white/55">{s.genre}</p>
                    </div>
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{
                        backgroundColor: s.color,
                        boxShadow: active ? `0 0 10px ${s.color}` : undefined,
                      }}
                    />
                  </button>
                );
              })}
            </div>
          )}

          {app === 'camera' && (
            <div className="space-y-3">
              <p className="text-xs text-white/70 leading-relaxed">
                Apply live filmic filters to the 3D City of Gold and export a crisp PNG photo straight
                from the WebGL framebuffer.
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {PHOTO_FILTERS.map((f) => {
                  const active = save.photoFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      onClick={() => {
                        soundEngine.playClick();
                        onSetPhotoFilter(f.id);
                      }}
                      className={`px-3 py-2 rounded-xl border flex items-center justify-between text-xs cursor-pointer ${
                        active
                          ? 'bg-cyan-500/20 border-cyan-300 text-cyan-100'
                          : 'bg-white/[0.04] border-white/10 text-white/75'
                      }`}
                    >
                      <span className="font-bold">{f.label}</span>
                      <span className="text-[10px] text-white/55">{f.desc}</span>
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => {
                  soundEngine.playClick();
                  onTakeScreenshot();
                }}
                className="w-full btn-gold py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Capture &amp; Save PNG
              </button>
              <button
                onClick={() => {
                  soundEngine.playClick();
                  onEnterCleanPhotoMode();
                }}
                className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs text-white font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <EyeOff className="w-4 h-4" /> Hide HUD for Free Cam
              </button>
            </div>
          )}

          {app === 'stats' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2">
                {[
                  ['Battles Won', String(save.battlesWon)],
                  ['Tower Record', `Floor ${save.highestTowerFloor}/10`],
                  ['Wild Rifts Cleared', String(save.riftsCleared)],
                  ['Dex Registered', `${save.dexCaught.length}/${FULL_ROSTER_LIST.length}`],
                  ['Stashes Found', `${save.collectedStashes.length}/${WORLD_STASHES.length}`],
                  ['Stunt Jumps', String(save.completedStunts)],
                  ['Longest Jump', `${save.longestJumpMeters} m`],
                  ['Best Drift', `${save.bestDriftSeconds.toFixed(1)} s`],
                  ['Races Finished', String(save.racesCompleted)],
                  ['Casino Profit', `₽${save.casinoChipsWon.toLocaleString()}`],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="rounded-xl p-2.5 bg-white/[0.04] border border-white/10"
                  >
                    <p className="text-[9px] uppercase tracking-wider text-white/50">{k}</p>
                    <p className="font-mono-num text-sm font-bold text-gold-100 mt-0.5">{v}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl p-3 bg-gradient-to-br from-teal-500/15 to-black/60 border border-teal-400/35">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-teal-300 font-bold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Hidden Secret Stats
                  </span>
                  <span className="font-mono-num text-[10px] text-white/65">
                    Tonics: {save.inventory['aura-tonic'] ?? 0}
                  </span>
                </div>
                {(
                  [
                    ['Resolve (DMG Res)', save.secretStats.resolve, '#38bdf8'],
                    ['Luck (Crit/Catch)', save.secretStats.luck, '#fbbf24'],
                    ['Aura Sync (Energy)', save.secretStats.auraSync, '#c084fc'],
                    ['Ace Bond (Aura)', save.secretStats.bond, '#fb7185'],
                  ] as const
                ).map(([label, val, col]) => (
                  <div key={label} className="mb-1.5 last:mb-0">
                    <div className="flex justify-between text-[10px] text-white/80 mb-0.5">
                      <span>{label}</span>
                      <span className="font-mono-num font-bold">{val}/100</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-black/60 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${val}%`, backgroundColor: col }}
                      />
                    </div>
                  </div>
                ))}
                <button
                  disabled={(save.inventory['aura-tonic'] ?? 0) < 1}
                  onClick={() => {
                    soundEngine.playHeal();
                    onUseAuraTonic();
                  }}
                  className="mt-2.5 w-full py-1.5 rounded-lg bg-teal-500/25 hover:bg-teal-500/40 disabled:opacity-40 border border-teal-300/50 text-teal-100 text-[11px] font-bold cursor-pointer"
                >
                  Use Secret Aura Tonic (+6 All / +8 Bond)
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Home indicator bar */}
        <div className="py-2 flex justify-center bg-black/50 border-t border-white/5">
          <button
            onClick={() => setApp('home')}
            className="w-24 h-1 rounded-full bg-white/35 hover:bg-gold-300 transition cursor-pointer"
            title="Home"
          />
        </div>
      </m.div>
    </div>
  );
}
