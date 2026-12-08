import { useMemo, useState } from 'react';
import { m } from 'motion/react';
import { Crosshair, Flame, Play, Shield, Sparkles, Swords, X } from 'lucide-react';
import { VICE_SPECIES } from '../data/vices';
import { TOWER_CLASS_LIST, TOWER_WEAPON_LIST } from '../data/towerCanon';
import { TYPE_COLORS } from '../data/typeChart';
import { BATTLE_DIMENSIONS, DISTANCE_META } from '../data/openWorldExtras';
import { SPECIES_FIELD_NOTES } from '../data/speciesLore';
import {
  calculateTacticalDamage,
  computeDefensiveProfile,
  computeEffectiveStats,
  getSpeciesPokemonTypes,
  rankBestCounters,
  simulateMatchup1v1,
  type SimulationSummary,
  type TacticalFighterInput,
} from '../engine/battleEngine';
import { soundEngine } from '../audio/soundEngine';
import type {
  BattleDimensionId,
  CombatDistance,
  EvolutionStage,
  TowerClassId,
  ViceId,
  WeaponId,
} from '../types/game';

interface Props {
  initialAttacker?: ViceId;
  initialLevel?: number;
  onClose: () => void;
}

const ALL_SPECIES_IDS = Object.keys(VICE_SPECIES) as ViceId[];
const DIMENSION_LIST = Object.values(BATTLE_DIMENSIONS);

export function MatchupLabModal({
  initialAttacker = 'solflare',
  initialLevel = 50,
  onClose,
}: Props) {
  const [atkId, setAtkId] = useState<ViceId>(initialAttacker);
  const [defId, setDefId] = useState<ViceId>('dayrazaqaz');
  const [level, setLevel] = useState<number>(Math.max(1, Math.min(100, initialLevel)));
  const [stage, setStage] = useState<EvolutionStage>(
    initialLevel >= 65 ? 3 : initialLevel >= 30 ? 2 : 1
  );
  const [atkClass, setAtkClass] = useState<TowerClassId | ''>('ace');
  const [aceLocked, setAceLocked] = useState<boolean>(true);
  const [atkWeapon, setAtkWeapon] = useState<WeaponId | ''>('lava-sword');
  const [dimension, setDimension] = useState<BattleDimensionId>('sky_deck');
  const [distance, setDistance] = useState<CombatDistance>('mid');
  const [simResult, setSimResult] = useState<SimulationSummary | null>(null);
  const [simSeed, setSimSeed] = useState<number>(20261207);

  const attacker: TacticalFighterInput = useMemo(
    () => ({
      speciesId: atkId,
      level,
      evolutionStage: stage,
      classId: atkClass === '' ? null : atkClass,
      isAceLockedIn: atkClass === 'ace' && aceLocked,
      weaponId: atkWeapon === '' ? null : atkWeapon,
    }),
    [atkId, level, stage, atkClass, aceLocked, atkWeapon]
  );

  const defender: TacticalFighterInput = useMemo(
    () => ({
      speciesId: defId,
      level,
      evolutionStage: stage,
      classId: null,
      isAceLockedIn: false,
      weaponId: null,
    }),
    [defId, level, stage]
  );

  const atkSpecies = VICE_SPECIES[atkId];
  const defSpecies = VICE_SPECIES[defId];
  const atkStats = useMemo(() => computeEffectiveStats(attacker), [attacker]);
  const defStats = useMemo(() => computeEffectiveStats(defender), [defender]);
  const defProfile = useMemo(() => computeDefensiveProfile(defId), [defId]);
  const counters = useMemo(
    () => rankBestCounters(defId, level, dimension, 5),
    [defId, level, dimension]
  );
  const atkLore = SPECIES_FIELD_NOTES[atkId];
  const defLore = SPECIES_FIELD_NOTES[defId];

  const moveRows = useMemo(
    () =>
      atkSpecies.moves.map((mv) => ({
        move: mv,
        bd: calculateTacticalDamage(attacker, defender, mv, dimension, distance),
      })),
    [atkSpecies, attacker, defender, dimension, distance]
  );

  const runSim = () => {
    soundEngine.playClick();
    const nextSeed = simSeed + 17;
    setSimSeed(nextSeed);
    setSimResult(simulateMatchup1v1(attacker, defender, dimension, distance, 100, nextSeed));
  };

  const renderTypeBadge = (t: keyof typeof TYPE_COLORS) => (
    <span
      key={t}
      className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white border border-white/20"
      style={{ backgroundColor: `${TYPE_COLORS[t]}cc` }}
    >
      {t}
    </span>
  );

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
    >
      <m.div
        initial={{ scale: 0.95, y: 18, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="glass-gold w-full max-w-5xl max-h-[88vh] rounded-3xl border border-gold-300/45 flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-black/35">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-400/15 border border-cyan-300/40 flex items-center justify-center text-cyan-300">
              <Swords className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-gold-gradient leading-tight">
                TACTICAL MATCHUP LAB
              </h2>
              <p className="text-xs text-white/60">
                18×18 Counter Calculator · Ace 2.25× Stacked S.T.A.B. · 100-Trial Deterministic Simulator
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scroll body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Fighter & Arena Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {/* Attacker */}
            <div className="rounded-2xl border border-gold-300/30 bg-black/45 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-300 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" /> Your Attacker
                </span>
                <div className="flex gap-1">
                  {getSpeciesPokemonTypes(atkId).map((t) => t && renderTypeBadge(t))}
                </div>
              </div>

              <select
                value={atkId}
                onChange={(e) => {
                  setAtkId(e.target.value as ViceId);
                  setSimResult(null);
                }}
                className="w-full rounded-xl bg-[#13101d] border border-white/15 px-3 py-2 text-xs text-white"
              >
                {ALL_SPECIES_IDS.map((id) => (
                  <option key={id} value={id}>
                    {VICE_SPECIES[id].name} {VICE_SPECIES[id].isFakemon ? '(Fakémon)' : '(Core Vice)'}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={atkClass}
                  onChange={(e) => {
                    const next = e.target.value as TowerClassId | '';
                    setAtkClass(next);
                    if (next === 'ace') setAceLocked(true);
                    setSimResult(null);
                  }}
                  className="rounded-xl bg-[#13101d] border border-white/15 px-2.5 py-1.5 text-[11px] text-white"
                >
                  <option value="">No Class</option>
                  {TOWER_CLASS_LIST.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={atkWeapon}
                  onChange={(e) => {
                    setAtkWeapon(e.target.value as WeaponId | '');
                    setSimResult(null);
                  }}
                  className="rounded-xl bg-[#13101d] border border-white/15 px-2.5 py-1.5 text-[11px] text-white"
                >
                  <option value="">Unarmed</option>
                  {TOWER_WEAPON_LIST.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.rangeTag})
                    </option>
                  ))}
                </select>
              </div>

              {atkClass === 'ace' && (
                <button
                  onClick={() => {
                    setAceLocked((v) => !v);
                    setSimResult(null);
                  }}
                  className={`w-full rounded-xl border py-1.5 text-[11px] font-bold uppercase tracking-wider cursor-pointer ${
                    aceLocked
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-white/15 bg-white/5 text-white/60'
                  }`}
                >
                  ACE LOCKED-IN (2.25× S.T.A.B.): {aceLocked ? 'ACTIVE' : 'OFF'}
                </button>
              )}

              <div className="grid grid-cols-4 gap-1.5 pt-1 text-center font-mono-num text-[10px]">
                <div className="rounded-lg bg-white/5 p-1.5">
                  <div className="text-white/50">HP</div>
                  <div className="text-white font-bold">{atkStats.maxHp}</div>
                </div>
                <div className="rounded-lg bg-white/5 p-1.5">
                  <div className="text-white/50">ATK</div>
                  <div className="text-gold-200 font-bold">{atkStats.attack}</div>
                </div>
                <div className="rounded-lg bg-white/5 p-1.5">
                  <div className="text-white/50">DEF</div>
                  <div className="text-cyan-200 font-bold">{atkStats.defense}</div>
                </div>
                <div className="rounded-lg bg-white/5 p-1.5">
                  <div className="text-white/50">SPD</div>
                  <div className="text-emerald-200 font-bold">{atkStats.speed}</div>
                </div>
              </div>
              <p className="text-[11px] text-white/65 leading-snug">{atkLore.signatureTip}</p>
            </div>

            {/* Arena Rules */}
            <div className="rounded-2xl border border-white/15 bg-black/45 p-4 space-y-2.5 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300 flex items-center gap-1">
                  <Crosshair className="w-3.5 h-3.5" /> Arena Conditions
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-white/75 mb-1">
                    <span>Level &amp; Stage</span>
                    <span className="font-mono-num text-gold-200">
                      Lv. {level} · Stage {stage}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={100}
                    value={level}
                    onChange={(e) => {
                      const v = parseInt(e.target.value, 10);
                      setLevel(v);
                      setStage(v >= 65 ? 3 : v >= 30 ? 2 : 1);
                      setSimResult(null);
                    }}
                    className="w-full accent-[#f4cf6a] cursor-pointer"
                  />
                </div>

                <select
                  value={dimension}
                  onChange={(e) => {
                    setDimension(e.target.value as BattleDimensionId);
                    setSimResult(null);
                  }}
                  className="w-full rounded-xl bg-[#13101d] border border-white/15 px-3 py-1.5 text-xs text-white"
                >
                  {DIMENSION_LIST.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.ruleTag})
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-3 gap-1.5">
                  {(['close', 'mid', 'far'] as CombatDistance[]).map((dist) => (
                    <button
                      key={dist}
                      onClick={() => {
                        setDistance(dist);
                        setSimResult(null);
                      }}
                      className={`rounded-xl border py-1.5 text-[11px] font-bold uppercase cursor-pointer ${
                        distance === dist
                          ? 'border-cyan-300 bg-cyan-400/20 text-cyan-100'
                          : 'border-white/10 bg-white/5 text-white/60'
                      }`}
                    >
                      {DISTANCE_META[dist].label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={runSim}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#d4a02c] via-[#f4cf6a] to-[#ffd86b] text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-110"
              >
                <Play className="w-3.5 h-3.5 fill-black" /> Simulate 100 Battles
              </button>
            </div>

            {/* Defender */}
            <div className="rounded-2xl border border-rose-400/30 bg-black/45 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-rose-300 flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5" /> Opponent
                </span>
                <div className="flex gap-1">
                  {getSpeciesPokemonTypes(defId).map((t) => t && renderTypeBadge(t))}
                </div>
              </div>

              <select
                value={defId}
                onChange={(e) => {
                  setDefId(e.target.value as ViceId);
                  setSimResult(null);
                }}
                className="w-full rounded-xl bg-[#13101d] border border-white/15 px-3 py-2 text-xs text-white"
              >
                {ALL_SPECIES_IDS.map((id) => (
                  <option key={id} value={id}>
                    {VICE_SPECIES[id].name} {VICE_SPECIES[id].isFakemon ? '(Fakémon)' : '(Core Vice)'}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-4 gap-1.5 text-center font-mono-num text-[10px]">
                <div className="rounded-lg bg-white/5 p-1.5">
                  <div className="text-white/50">HP</div>
                  <div className="text-white font-bold">{defStats.maxHp}</div>
                </div>
                <div className="rounded-lg bg-white/5 p-1.5">
                  <div className="text-white/50">ATK</div>
                  <div className="text-rose-200 font-bold">{defStats.attack}</div>
                </div>
                <div className="rounded-lg bg-white/5 p-1.5">
                  <div className="text-white/50">DEF</div>
                  <div className="text-cyan-200 font-bold">{defStats.defense}</div>
                </div>
                <div className="rounded-lg bg-white/5 p-1.5">
                  <div className="text-white/50">SPD</div>
                  <div className="text-emerald-200 font-bold">{defStats.speed}</div>
                </div>
              </div>

              <div className="text-[11px] text-white/65 leading-snug">
                <strong className="text-white/85">{defLore.combatRole}</strong> · {defLore.habitat}
                <div className="mt-1 text-white/55">{defLore.archiveEntry}</div>
              </div>
            </div>
          </div>

          {/* Monte-Carlo Sim Result Banner */}
          {simResult && (
            <div className="rounded-2xl border border-gold-300/45 bg-gradient-to-r from-gold-400/12 via-cyan-500/10 to-purple-500/12 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-gold-300" />
                <div>
                  <div className="text-xs font-bold text-white">
                    {atkSpecies.name} vs {defSpecies.name} ({simResult.trials} simulated matches)
                  </div>
                  <div className="text-[11px] text-white/65">
                    Avg length {simResult.avgTurns} turns · Ace 1-HP tough-outs:{' '}
                    <span className="font-mono-num text-amber-200">{simResult.aceToughOutsTriggered}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4 font-mono-num">
                <div className="text-right">
                  <div className="text-[10px] text-white/55">WIN RATE</div>
                  <div
                    className={`text-xl font-black ${
                      simResult.winRatePct >= 55
                        ? 'text-emerald-300'
                        : simResult.winRatePct <= 45
                        ? 'text-rose-300'
                        : 'text-gold-200'
                    }`}
                  >
                    {simResult.winRatePct}%
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-white/55">RECORD</div>
                  <div className="text-sm font-bold text-white">
                    {simResult.attackerWins}W – {simResult.defenderWins}L
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Move Damage Table */}
          <div className="rounded-2xl border border-white/12 bg-black/45 p-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/70 mb-3">
              {atkSpecies.name} Move Damage Breakdown vs {defSpecies.name}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {moveRows.map(({ move, bd }) => (
                <div
                  key={move.id}
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{move.name}</div>
                    <div className="text-[10px] text-white/60 flex items-center gap-1.5 flex-wrap mt-0.5">
                      <span className="uppercase font-mono-num">{move.category}</span>
                      <span>· Pow {move.power}</span>
                      <span>· {bd.moveType}</span>
                      {bd.stabMultiplier > 1 && (
                        <span className="text-amber-300 font-bold">
                          S.T.A.B. {bd.stabMultiplier.toFixed(2)}×
                        </span>
                      )}
                      {bd.distanceMultiplier !== 1 && (
                        <span className="text-cyan-300">
                          Dist {bd.distanceMultiplier.toFixed(2)}×
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right font-mono-num shrink-0">
                    {move.category === 'heal' || move.category === 'buff' ? (
                      <span className="text-xs font-bold text-emerald-300">UTILITY</span>
                    ) : bd.isImmune ? (
                      <span className="text-xs font-black text-slate-400">IMMUNE 0×</span>
                    ) : (
                      <>
                        <div className="text-sm font-black text-gold-200">
                          {bd.minDamage}–{bd.maxDamage}
                        </div>
                        <div className="text-[10px] text-white/55">
                          {bd.typeMultiplier}× · Crit {bd.critDamage} ({Math.round(bd.critChance * 100)}%)
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 18-Type Defensive Weaknesses + Top 5 Counters */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/12 bg-black/45 p-4 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">
                {defSpecies.name} 18-Type Defensive Chart
              </h3>
              {(
                [
                  ['4× Ultra Weak', defProfile.quadWeak, 'text-yellow-300'],
                  ['2× Weak', defProfile.weak, 'text-emerald-300'],
                  ['0.5× Resists', defProfile.resist, 'text-amber-300'],
                  ['0.25× Quad Resist', defProfile.quadResist, 'text-orange-300'],
                  ['0× Immune', defProfile.immune, 'text-slate-300'],
                ] as const
              )
                .filter(([, list]) => list.length > 0)
                .map(([label, list, cls]) => (
                  <div key={label} className="flex items-start gap-2 text-xs">
                    <span className={`w-28 shrink-0 font-bold text-[10px] uppercase pt-0.5 ${cls}`}>
                      {label}
                    </span>
                    <div className="flex flex-wrap gap-1">{list.map((t) => renderTypeBadge(t))}</div>
                  </div>
                ))}
            </div>

            <div className="rounded-2xl border border-white/12 bg-black/45 p-4 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">
                Top 5 Canonical Counters vs {defSpecies.name}
              </h3>
              <div className="space-y-1.5">
                {counters.map((c, idx) => (
                  <button
                    key={c.speciesId}
                    onClick={() => {
                      setAtkId(c.speciesId);
                      setSimResult(null);
                    }}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] px-3 py-2 flex items-center justify-between text-xs cursor-pointer"
                  >
                    <span className="text-white font-semibold">
                      <span className="font-mono-num text-gold-300 mr-2">#{idx + 1}</span>
                      {c.name}{' '}
                      <span className="text-[10px] text-white/50">
                        {c.isFakemon ? 'Fakémon' : 'Core Vice'}
                      </span>
                    </span>
                    <span className="font-mono-num text-emerald-300 font-bold">
                      {c.bestMult}× · ~{c.peakDamage} dmg
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </m.div>
    </m.div>
  );
}
