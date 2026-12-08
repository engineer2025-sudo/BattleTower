import { useState } from 'react';
import { ArrowUpCircle, CheckCircle2, Circle, Crown, Heart, Shield, Sparkles, Star, Swords, X, Zap } from 'lucide-react';
import { ELEMENT_META, FULL_ROSTER_LIST, VICE_SPECIES, canEvolveVice, getEvolutionTier, xpForNextLevel } from '../data/vices';
import { SHOP_ITEMS } from '../data/items';
import { computeEleganceScore } from '../data/wardrobe';
import { TYPE_COLORS, TYPE_ORDER, getEffectivenessLabel, getPokemonTypeMultiplier } from '../data/typeChart';
import { VicePortrait } from './VicePortrait';
import { ViceTurntable } from './ViceTurntable';
import { soundEngine } from '../audio/soundEngine';
import type { GameSaveState, PokemonType } from '../types/game';

interface Props {
  save: GameSaveState;
  onClose: () => void;
  onSetActiveVice: (index: number) => void;
  onApplyItemToVice: (itemId: string, viceIndex: number) => void;
  onEvolveVice: (viceIndex: number) => void;
  onSwapWithVault?: (vaultUid: string, squadIndex: number) => void;
  onMoveVaultToSquad?: (vaultUid: string) => void;
}

export function SquadModal({
  save,
  onClose,
  onSetActiveVice,
  onApplyItemToVice,
  onEvolveVice,
  onSwapWithVault,
  onMoveVaultToSquad,
}: Props) {
  const [tab, setTab] = useState<'squad' | 'vault' | 'quests' | 'types'>('squad');
  const [calcAtk, setCalcAtk] = useState<PokemonType>('Fire');
  const [calcDef1, setCalcDef1] = useState<PokemonType>('Grass');
  const [calcDef2, setCalcDef2] = useState<PokemonType | ''>('Steel');
  const [inspectIdx, setInspectIdx] = useState(save.activeViceIndex);
  const vice = save.squad[inspectIdx] ?? save.squad[0];
  const sp = VICE_SPECIES[vice.speciesId];
  const stage = vice.evolutionStage ?? 1;
  const tier = getEvolutionTier(vice.speciesId, stage);
  const evoCheck = canEvolveVice(vice, save.inventory);
  const nextTier = evoCheck.nextStage ? getEvolutionTier(vice.speciesId, evoCheck.nextStage) : null;
  const el = ELEMENT_META[sp.element];
  const xpNeed = xpForNextLevel(vice.level);
  const elegance = computeEleganceScore(save.outfit);

  const questList = [
    { label: 'Walk inside a 3D building interior (Boutique, Casino, Mart, or Tower)', done: Boolean(save.quests.enteredInterior), reward: 'Explorable Rooms' },
    { label: 'Challenge rival Carr on Aurelia Boulevard', done: save.quests.beatCarr, reward: '₵550 + Respect' },
    { label: "Finish Carr's 12-Checkpoint Supercar Street Race", done: Boolean(save.quests.completedRace), reward: 'Up to ₵2,688' },
    { label: "Beat Carr's Grand Prix Record Time", done: Boolean(save.quests.beatCarrRaceRecord), reward: 'Apex Driver' },
    { label: 'Evolve a Vice to Ascended (Stage II) or Sovereign (Stage III)', done: Boolean(save.quests.evolvedVice), reward: '3D Aura & +48% Stats' },
    { label: 'Browse bespoke drip inside La Boutique', done: save.quests.visitedBoutique, reward: 'Live 3D Outfits' },
    { label: 'Reach 55% Elegance & impress Gentleman Fabian', done: save.quests.impressedFabian, reward: '₵750 Gift' },
    { label: 'Win a refined duel against Gentleman Fabian', done: save.quests.beatFabian, reward: '₵820 + Title' },
    { label: 'Visit El Dorado Grand Casino', done: save.quests.visitedCasino, reward: '3 Table Games' },
    { label: 'Hit a VIP Jackpot or Blackjack 21', done: save.quests.wonCasinoJackpot, reward: 'High-Roller Cred' },
    { label: 'Drive a matte-gold supercar (Press F)', done: save.quests.droveSupercar, reward: 'Boulevard King' },
    { label: 'Pass Battle T.O.W.E.R. Assessment I Study Guide [B]', done: Boolean(save.quests.passedAssessment1), reward: '+₵500 & 2× Shards' },
    { label: 'Pass Battle T.O.W.E.R. Final Exam [B]', done: Boolean(save.quests.passedFinalExam), reward: '+₵900 & Scroll' },
    { label: 'Equip one of the 17 T.O.W.E.R. Weapons [B]', done: Boolean(save.quests.equippedWeapon), reward: 'Bonus Battle Stats' },
    { label: 'Adopt a Real-Time Fakémon from the 23-entry Dex [B]', done: Boolean(save.quests.adoptedFakemon), reward: 'Live 3D Companion' },
    { label: 'Capture a wild Vice or Fakémon inside a Dimensional Rift', done: Boolean(save.quests.caughtWildRift), reward: 'PC Box / Dex' },
    { label: 'Launch a supercar off a Neon Stunt Jump Ramp', done: Boolean(save.quests.completedStuntJump), reward: '+₵180–₵450' },
    { label: 'Collect all 12 Golden Aurel Vault Stashes', done: Boolean(save.quests.collectedAllStashes), reward: '+₵2,500 Contract' },
    { label: 'Defeat Champion Elena Sol (Tower Floor 10)', done: save.highestTowerFloor >= 10, reward: '₵5,000 Sovereign' },
  ];

  const careItems = SHOP_ITEMS.filter((i) => i.category === 'heal' || i.category === 'xp');

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/78 backdrop-blur-md">
      <div className="glass-gold rounded-3xl w-full max-w-5xl max-h-[92vh] overflow-hidden flex flex-col">
        <header className="px-6 py-4 border-b border-gold-300/25 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-gold-300 font-semibold">
              {save.username} · Elegance {elegance}% · Battles Won: {save.battlesWon}
            </p>
            <h2 className="font-display text-2xl font-bold text-gold-gradient leading-none mt-0.5">
              VICE SQUAD &amp; PROFILE
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {(['squad', 'vault', 'quests', 'types'] as const).map((t) => (
              <button
                key={t}
                onClick={() => {
                  soundEngine.playClick();
                  setTab(t);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider border transition cursor-pointer ${
                  tab === t
                    ? 'bg-gold-400/20 border-gold-300 text-gold-100'
                    : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
                }`}
              >
                {t === 'squad'
                  ? `Squad (${save.squad.length}/6)`
                  : t === 'vault'
                  ? `PC Box (${save.vault.length})`
                  : t === 'quests'
                  ? 'Quests'
                  : '18×18 Types'}
              </button>
            ))}
            <button
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="ml-1 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'squad' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Squad List */}
              <div className="lg:col-span-4 space-y-2.5">
                {save.squad.map((v, idx) => {
                  const s = VICE_SPECIES[v.speciesId];
                  const m = ELEMENT_META[s.element];
                  const isActive = idx === save.activeViceIndex;
                  const isSelected = idx === inspectIdx;
                  return (
                    <button
                      key={v.uid}
                      onClick={() => {
                        soundEngine.playClick();
                        setInspectIdx(idx);
                      }}
                      className={`w-full p-3 rounded-2xl border flex items-center gap-3 text-left transition cursor-pointer ${
                        isSelected
                          ? 'bg-gold-400/15 border-gold-300'
                          : 'bg-white/[0.04] border-white/10 hover:border-gold-300/45'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/15 shrink-0">
                        <VicePortrait speciesId={v.speciesId} className="w-full h-full" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-display font-bold text-sm text-white truncate">
                            {getEvolutionTier(v.speciesId, v.evolutionStage ?? 1).formName}
                          </span>
                          <span className="font-mono-num text-xs text-gold-200 font-bold">
                            Lv.{v.level}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span
                            className="text-[9px] font-bold uppercase px-1.5 rounded"
                            style={{ backgroundColor: m.bg, color: m.color }}
                          >
                            {m.label}
                          </span>
                          <span className="text-[9px] font-mono-num font-bold uppercase px-1.5 rounded bg-gold-400/15 text-gold-200">
                            STG {v.evolutionStage ?? 1}
                          </span>
                          {isActive && (
                            <span className="text-[9px] font-bold uppercase text-gold-300 flex items-center gap-0.5">
                              <Star className="w-2.5 h-2.5 fill-current" /> Following
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 h-1.5 rounded-full bg-black/50 overflow-hidden">
                          <div
                            className="h-full bg-emerald-400 rounded-full"
                            style={{ width: `${(v.currentHp / v.maxHp) * 100}%` }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
                {save.squad.length < 6 && (
                  <p className="text-[11px] text-white/45 px-2 pt-1">
                    {6 - save.squad.length} open slot(s). Adopt more Vices at Aurum Vice Mart!
                  </p>
                )}
              </div>

              {/* Detail & 3D Turntable */}
              <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-black/45 border border-gold-300/25 p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: el.bg, color: el.color }}
                        >
                          {el.label}
                        </span>
                        <span className="text-[10px] font-mono-num font-bold uppercase px-2 py-0.5 rounded-full bg-gold-400/20 text-gold-200 border border-gold-300/35">
                          Stage {stage}/3
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-2xl font-bold text-white">{tier.formName}</h3>
                      <p className="text-xs text-gold-200/75">
                        {stage > 1 ? `${tier.titleSuffix} · +${Math.round(tier.ultimateBonus * 100)}% Ult` : sp.title}
                      </p>
                    </div>
                    <div className="text-right font-mono-num">
                      <p className="text-2xl font-bold text-gold-gradient">Lv.{vice.level}</p>
                      <p className="text-[10px] text-white/50">
                        {vice.level >= 100 ? 'MAX' : `${vice.xp}/${xpNeed} XP`}
                      </p>
                    </div>
                  </div>

                  <div className="my-3 h-52 rounded-xl overflow-hidden bg-gradient-to-b from-black/30 to-black/70 border border-white/10">
                    <ViceTurntable
                      speciesId={vice.speciesId}
                      evolutionStage={stage}
                      scale={stage === 3 ? 0.84 : stage === 2 ? 0.9 : 0.96}
                      className="w-full h-full"
                    />
                  </div>

                  {/* Evolution Upgrade Panel */}
                  <div className="mb-2.5 rounded-xl border border-gold-300/30 bg-gold-400/10 p-2.5">
                    {nextTier ? (
                      evoCheck.canEvolve ? (
                        <button
                          onClick={() => onEvolveVice(inspectIdx)}
                          className="btn-gold w-full py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer animate-pulse"
                        >
                          <ArrowUpCircle className="w-4 h-4" />
                          Evolve → {nextTier.formName} ({evoCheck.method === 'level' ? `Free Lv.${evoCheck.requiredLevel}` : 'Use Stone'})
                        </button>
                      ) : (
                        <div className="text-[11px] text-white/75 flex items-center justify-between gap-2">
                          <span>
                            Next: <strong className="text-gold-200">{nextTier.formName}</strong>
                          </span>
                          <span className="font-mono-num text-[10px] text-white/55">
                            Lv.{evoCheck.requiredLevel} or Mart Stone
                          </span>
                        </div>
                      )
                    ) : (
                      <div className="text-center text-[11px] font-bold uppercase tracking-wider text-gold-200 flex items-center justify-center gap-1.5">
                        <Crown className="w-3.5 h-3.5 text-gold-300" /> Sovereign Apex Achieved (Max Form)
                      </div>
                    )}
                  </div>

                  {inspectIdx !== save.activeViceIndex ? (
                    <button
                      onClick={() => {
                        soundEngine.playClick();
                        onSetActiveVice(inspectIdx);
                      }}
                      className="btn-gold py-2.5 rounded-xl text-xs cursor-pointer"
                    >
                      Set as Active City Partner
                    </button>
                  ) : (
                    <div className="py-2 rounded-xl text-center text-xs font-bold uppercase tracking-wider bg-emerald-500/15 border border-emerald-400/40 text-emerald-200">
                      Currently Walking With You
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  {/* Stats */}
                  <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 grid grid-cols-2 gap-2.5 font-mono-num text-xs">
                    <div className="p-2.5 rounded-xl bg-black/45">
                      <p className="text-[10px] text-emerald-300 flex items-center gap-1">
                        <Heart className="w-3 h-3" /> HP
                      </p>
                      <p className="text-base font-bold text-white mt-0.5">
                        {vice.currentHp} / {vice.maxHp}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-black/45">
                      <p className="text-[10px] text-orange-300 flex items-center gap-1">
                        <Swords className="w-3 h-3" /> ATK
                      </p>
                      <p className="text-base font-bold text-white mt-0.5">{vice.atk}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-black/45">
                      <p className="text-[10px] text-sky-300 flex items-center gap-1">
                        <Shield className="w-3 h-3" /> DEF
                      </p>
                      <p className="text-base font-bold text-white mt-0.5">{vice.def}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-black/45">
                      <p className="text-[10px] text-cyan-300 flex items-center gap-1">
                        <Zap className="w-3 h-3" /> SPD
                      </p>
                      <p className="text-base font-bold text-white mt-0.5">{vice.spd}</p>
                    </div>
                  </div>

                  {/* Use Care / XP Items */}
                  <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                    <h4 className="text-[11px] uppercase tracking-[0.2em] text-gold-300 font-semibold flex items-center gap-1.5 mb-2.5">
                      <Sparkles className="w-3.5 h-3.5" /> Use Bag Items on {sp.name}
                    </h4>
                    <div className="space-y-1.5">
                      {careItems.map((it) => {
                        const qty = save.inventory[it.id] ?? 0;
                        const disabled =
                          qty <= 0 ||
                          (it.category === 'heal' && vice.currentHp >= vice.maxHp) ||
                          (it.category === 'xp' && vice.level >= 100);
                        return (
                          <div
                            key={it.id}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-black/40 border border-white/8 text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span>{it.icon}</span>
                              <span className="text-white/90 font-medium truncate">{it.name}</span>
                              <span className="font-mono-num text-[10px] text-white/45">×{qty}</span>
                            </div>
                            <button
                              disabled={disabled}
                              onClick={() => onApplyItemToVice(it.id, inspectIdx)}
                              className="px-2.5 py-1 rounded-lg bg-gold-400/20 hover:bg-gold-400/35 disabled:opacity-30 border border-gold-300/40 text-gold-100 font-bold text-[10px] uppercase cursor-pointer"
                            >
                              Use
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Moves */}
                  <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                    <h4 className="text-[11px] uppercase tracking-[0.2em] text-gold-300 font-semibold mb-2">
                      Signature Moves
                    </h4>
                    <div className="space-y-1.5">
                      {sp.moves.map((m) => (
                        <div key={m.id} className="text-xs flex items-center justify-between">
                          <span className="text-white font-medium">{m.name}</span>
                          <span className="font-mono-num text-[10px] text-white/55">
                            {m.power > 0 ? `PWR ${m.power}` : m.category.toUpperCase()} ·{' '}
                            {m.energyCost > 0 ? `${m.energyCost} EN` : `+${m.energyGain} EN`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'quests' && (
            <div className="max-w-2xl mx-auto space-y-2.5">
              <div className="flex items-center justify-between px-1 mb-3 text-xs text-white/65">
                <span className="flex items-center gap-1.5 text-gold-200 font-semibold">
                  <Crown className="w-4 h-4 text-gold-300" /> City of Gold Milestones
                </span>
                <span className="font-mono-num">
                  {questList.filter((q) => q.done).length} / {questList.length} Completed
                </span>
              </div>
              {questList.map((q) => (
                <div
                  key={q.label}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                    q.done
                      ? 'bg-emerald-500/12 border-emerald-400/35'
                      : 'bg-white/[0.04] border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {q.done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-white/30 shrink-0" />
                    )}
                    <span className={`text-sm ${q.done ? 'text-emerald-100 line-through opacity-85' : 'text-white'}`}>
                      {q.label}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono-num text-gold-200 shrink-0">{q.reward}</span>
                </div>
              ))}
            </div>
          )}

          {tab === 'vault' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl bg-violet-500/10 border border-violet-400/35">
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    Aurum Storage Vault (PC Box)
                  </h3>
                  <p className="text-xs text-white/65">
                    Dex Registered:{' '}
                    <span className="font-mono-num text-gold-200 font-bold">
                      {save.dexCaught.length} / {FULL_ROSTER_LIST.length}
                    </span>{' '}
                    (6 Core Vices + 23 Real-Time Fakémon). Capture extras in the 6 Wild Dimensional Rifts!
                  </p>
                </div>
                <span className="font-mono-num text-xs px-3 py-1 rounded-full bg-black/50 border border-white/15 text-violet-200">
                  Stored: {save.vault.length}
                </span>
              </div>
              {save.vault.length === 0 ? (
                <div className="p-10 rounded-2xl bg-white/[0.03] border border-white/10 text-center text-sm text-white/60">
                  Your Storage Vault is empty. Any Vice or Fakémon you catch or adopt beyond your 6 active squad slots lands safely right here!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {save.vault.map((v) => {
                    const vs = VICE_SPECIES[v.speciesId];
                    const vel = ELEMENT_META[vs.element];
                    return (
                      <div
                        key={v.uid}
                        className="p-3 rounded-2xl bg-white/[0.04] border border-white/12 flex flex-col justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/15 shrink-0">
                            <VicePortrait speciesId={v.speciesId} className="w-full h-full" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-display font-bold text-sm text-white truncate">
                              {getEvolutionTier(v.speciesId, v.evolutionStage ?? 1).formName}
                            </p>
                            <p className="text-[11px] font-mono-num text-gold-200">
                              Lv.{v.level} · HP {v.maxHp} · ATK {v.atk}
                            </p>
                            <span
                              className="inline-block mt-0.5 text-[9px] font-bold px-1.5 rounded uppercase"
                              style={{ backgroundColor: vel.bg, color: vel.color }}
                            >
                              {vs.pokemonTypes ? vs.pokemonTypes.join(' / ') : vel.label}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {save.squad.length < 6 && onMoveVaultToSquad ? (
                            <button
                              onClick={() => {
                                soundEngine.playClick();
                                onMoveVaultToSquad(v.uid);
                              }}
                              className="flex-1 btn-gold py-1.5 rounded-lg text-[11px] cursor-pointer"
                            >
                              Add to Squad
                            </button>
                          ) : (
                            onSwapWithVault && (
                              <button
                                onClick={() => {
                                  soundEngine.playClick();
                                  onSwapWithVault(v.uid, inspectIdx);
                                }}
                                className="flex-1 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-300/50 text-cyan-100 text-[11px] font-bold cursor-pointer"
                              >
                                Swap w/ {VICE_SPECIES[vice.speciesId].name}
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'types' && (
            <div className="space-y-5">
              {/* Interactive 18x18 Canonical Pokémon Type Calculator */}
              {(() => {
                const defTuple: [PokemonType, PokemonType?] =
                  calcDef2 && calcDef2 !== calcDef1 ? [calcDef1, calcDef2] : [calcDef1];
                const mult = getPokemonTypeMultiplier(calcAtk, defTuple);
                const badge = getEffectivenessLabel(mult);
                return (
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-[#1b142a] to-black/70 border border-gold-300/40">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.24em] text-gold-300 font-bold">
                          Canonical 18×18 Pokémon Type Engine
                        </p>
                        <h4 className="font-display text-lg font-bold text-white">
                          Dual-Type Effectiveness Calculator
                        </h4>
                      </div>
                      <div className="px-4 py-2 rounded-xl bg-black/65 border border-white/20 text-center">
                        <span
                          className="font-mono-num text-xl font-extrabold"
                          style={{ color: badge?.color ?? '#ffffff' }}
                        >
                          {mult}×
                        </span>
                        <p className="text-[10px] uppercase tracking-wider text-white/75">
                          {badge?.label ?? 'NEUTRAL (1×)'}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <label className="space-y-1">
                        <span className="text-white/65 font-semibold">Attacking Type</span>
                        <select
                          value={calcAtk}
                          onChange={(e) => setCalcAtk(e.target.value as PokemonType)}
                          className="w-full px-3 py-2 rounded-xl bg-black/70 border border-white/20 text-white font-semibold"
                          style={{ borderColor: TYPE_COLORS[calcAtk] }}
                        >
                          {TYPE_ORDER.map((pt) => (
                            <option key={pt} value={pt}>
                              {pt}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="space-y-1">
                        <span className="text-white/65 font-semibold">Defender Primary Type</span>
                        <select
                          value={calcDef1}
                          onChange={(e) => setCalcDef1(e.target.value as PokemonType)}
                          className="w-full px-3 py-2 rounded-xl bg-black/70 border border-white/20 text-white font-semibold"
                          style={{ borderColor: TYPE_COLORS[calcDef1] }}
                        >
                          {TYPE_ORDER.map((pt) => (
                            <option key={pt} value={pt}>
                              {pt}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="space-y-1">
                        <span className="text-white/65 font-semibold">Defender Secondary (Opt.)</span>
                        <select
                          value={calcDef2}
                          onChange={(e) => setCalcDef2(e.target.value as PokemonType | '')}
                          className="w-full px-3 py-2 rounded-xl bg-black/70 border border-white/20 text-white font-semibold"
                        >
                          <option value="">None (Single Type)</option>
                          {TYPE_ORDER.map((pt) => (
                            <option key={pt} value={pt}>
                              {pt}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {Object.entries(ELEMENT_META).map(([key, meta]) => (
                  <div
                    key={key}
                    className="p-4 rounded-2xl bg-white/[0.04] border border-white/12 space-y-2.5"
                  >
                    <span
                      className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest"
                      style={{ backgroundColor: meta.bg, color: meta.color }}
                    >
                      {meta.label}
                    </span>
                    <div className="text-xs">
                      <p className="text-emerald-300 font-semibold">Strong (1.75×) vs:</p>
                      <p className="text-white/80 uppercase font-mono-num mt-0.5">
                        {meta.strongAgainst.map((e) => ELEMENT_META[e].label).join(', ')}
                      </p>
                    </div>
                    <div className="text-xs">
                      <p className="text-rose-300 font-semibold">Resisted (0.65×) by:</p>
                      <p className="text-white/65 uppercase font-mono-num mt-0.5">
                        {meta.weakAgainst.map((e) => ELEMENT_META[e].label).join(', ')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
