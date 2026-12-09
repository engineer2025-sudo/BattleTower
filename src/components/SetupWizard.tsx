import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Crown, Dices, Shield, SlidersHorizontal, Sparkles, Swords, User, Zap } from 'lucide-react';
import {
  ELEMENT_META,
  FEATURED_STARTER_IDS,
  VICE_SPECIES,
  computeViceStats,
  getLevelTierLabel,
} from '../data/vices';
import { POKEMON_TYPES, TOWER_FAKEMON_LIST } from '../data/towerCanon';
import { VicePortrait } from './VicePortrait';
import { ViceTurntable } from './ViceTurntable';
import { soundEngine } from '../audio/soundEngine';
import type { LevelMode, ViceId } from '../types/game';

interface Props {
  onBack: () => void;
  onComplete: (config: {
    username: string;
    viceId: ViceId;
    levelMode: LevelMode;
    level: number;
    startingRank?: number;
    startingRoll?: number;
  }) => void;
}

const SUGGESTED_NAMES = ['Akshaj', 'Carr', 'Fabian', 'Radiance', 'Senior', 'Noob'];

export function SetupWizard({ onBack, onComplete }: Props) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [username, setUsername] = useState('');
  const [viceId, setViceId] = useState<ViceId>('taybel');
  const [rosterTab, setRosterTab] = useState<'core' | 'fakemon'>('core');

  // Level selection state — supports BOTH Random (1-100) AND Choose from (1-10, 10 highest)
  const [levelMode, setLevelMode] = useState<LevelMode>('random100');
  const [rolledLevel, setRolledLevel] = useState<number | null>(null);
  const [displayRoll, setDisplayRoll] = useState<number>(77);
  const [isRolling, setIsRolling] = useState(false);
  const [rollsUsed, setRollsUsed] = useState(0);
  const [chosenRank, setChosenRank] = useState<number>(7);
  const rollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rollTimerRef.current) window.clearTimeout(rollTimerRef.current);
    };
  }, []);

  const effectiveLevel =
    levelMode === 'random100' ? (rolledLevel ?? 1) : chosenRank * 10;

  const selectedSpecies = VICE_SPECIES[viceId];
  const elementMeta = ELEMENT_META[selectedSpecies.element];
  const previewStats = computeViceStats(viceId, effectiveLevel);
  const tierMeta = getLevelTierLabel(effectiveLevel);

  const spinRandomLevel = () => {
    if (isRolling) return;
    soundEngine.unlock();
    setIsRolling(true);
    setRolledLevel(null);

    const target = Math.floor(Math.random() * 100) + 1;
    let tick = 0;
    const totalTicks = 24;

    const nextTick = () => {
      tick++;
      if (tick >= totalTicks) {
        setDisplayRoll(target);
        setRolledLevel(target);
        setIsRolling(false);
        setRollsUsed((r) => r + 1);
        if (target >= 75) soundEngine.playJackpot();
        else soundEngine.playCash();
        return;
      }
      const fake = Math.floor(Math.random() * 100) + 1;
      setDisplayRoll(fake);
      soundEngine.playTick(440 + (tick / totalTicks) * 420);
      const delay = 36 + Math.pow(tick / totalTicks, 2.3) * 195;
      rollTimerRef.current = window.setTimeout(nextTick, delay);
    };
    nextTick();
  };

  const canProceed =
    step === 1
      ? username.trim().length >= 2
      : step === 2
        ? Boolean(viceId)
        : levelMode === 'rank10' || (rolledLevel !== null && !isRolling);

  const handleLaunch = () => {
    const cleanName = username.trim() || 'Akshaj';
    soundEngine.playLevelUp();
    onComplete({
      username: cleanName,
      viceId,
      levelMode,
      level: effectiveLevel,
      startingRank: levelMode === 'rank10' ? chosenRank : undefined,
      startingRoll: levelMode === 'random100' ? (rolledLevel ?? 1) : undefined,
    });
  };

  return (
    <div className="relative w-full h-full overflow-y-auto bg-[#09080f] flex flex-col">
      {/* Soft blurred sunset city backdrop */}
      <img
        src="/assets/hero-city-of-gold.jpg"
        alt=""
        className="fixed inset-0 w-full h-full object-cover opacity-28 blur-[6px] scale-105 pointer-events-none"
      />
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 18%, rgba(229,178,66,0.12), rgba(9,8,15,0.92) 72%)',
        }}
      />

      {/* Header & Progress */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-4 flex flex-wrap items-center justify-between gap-4 animate-rise-in">
        <button
          onClick={() => {
            soundEngine.playClick();
            if (step === 1) onBack();
            else setStep((s) => (s - 1) as 1 | 2 | 3);
          }}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gold-200/80 hover:text-gold-100 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {step === 1 ? 'Title Screen' : 'Back'}
        </button>

        <div className="flex items-center gap-2 sm:gap-4">
          {[
            { num: 1, label: 'Identity' },
            { num: 2, label: 'Choose Vice' },
            { num: 3, label: 'Power Level' },
          ].map((item) => {
            const active = step === item.num;
            const done = step > item.num;
            return (
              <button
                key={item.num}
                disabled={item.num > step && !(step === 1 && username.trim().length >= 2)}
                onClick={() => {
                  if (item.num <= step) {
                    soundEngine.playClick();
                    setStep(item.num as 1 | 2 | 3);
                  }
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase transition cursor-pointer ${
                  active
                    ? 'bg-gold-400/20 border border-gold-300 text-gold-100'
                    : done
                      ? 'bg-emerald-500/15 border border-emerald-400/40 text-emerald-200'
                      : 'bg-white/5 border border-white/10 text-white/40'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-black/40 flex items-center justify-center text-[10px]">
                  {done ? <Check className="w-3 h-3" /> : item.num}
                </span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="font-display text-sm tracking-[0.2em] text-gold-300 hidden md:block">
          BATTLE TOWER
        </div>
      </header>

      {/* Step Content */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 pb-8 flex items-center justify-center animate-rise-in rise-d2">
        {/* === STEP 1: USERNAME === */}
        {step === 1 && (
          <div className="w-full max-w-xl glass-gold rounded-3xl p-7 sm:p-10 text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gold-400/15 border border-gold-300/45 flex items-center justify-center mb-5 shadow-[0_0_30px_rgba(244,207,106,0.2)]">
              <User className="w-7 h-7 text-gold-300" />
            </div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-gold-300 font-semibold">
              Step 01 · VIP Passport
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-gold-gradient">
              Choose Your Username
            </h2>
            <p className="mt-2 text-sm text-white/65">
              Every challenger in the City of Gold is engraved on the Battle Tower registry.
            </p>

            <div className="mt-7">
              <input
                type="text"
                maxLength={18}
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && username.trim().length >= 2) {
                    soundEngine.playClick();
                    setStep(2);
                  }
                }}
                placeholder="Enter your alias..."
                className="w-full px-5 py-4 rounded-2xl bg-black/60 border border-gold-300/40 focus:border-gold-300 focus:outline-none text-center text-xl font-semibold tracking-wider text-gold-100 placeholder:text-white/25 shadow-inner"
              />
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {SUGGESTED_NAMES.map((alias) => (
                  <button
                    key={alias}
                    onClick={() => {
                      soundEngine.playClick();
                      setUsername(alias);
                    }}
                    className="px-3 py-1 rounded-full text-xs bg-white/5 hover:bg-gold-400/20 border border-white/10 hover:border-gold-300/50 text-white/75 hover:text-gold-100 transition cursor-pointer"
                  >
                    {alias}
                  </button>
                ))}
              </div>
            </div>

            <button
              disabled={!canProceed}
              onClick={() => {
                soundEngine.playClick();
                setStep(2);
              }}
              className="mt-8 w-full btn-gold py-4 rounded-xl flex items-center justify-center gap-2.5 text-sm cursor-pointer"
            >
              Continue to Vice Selection
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* === STEP 2: CHOOSE YOUR VICE === */}
        {step === 2 && (
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left: 6 Vice Cards */}
            <div className="lg:col-span-7 glass-gold rounded-3xl p-5 sm:p-6 flex flex-col">
              <div className="flex items-end justify-between mb-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.28em] text-gold-300 font-semibold">
                    Step 02 · Partner Companion
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-gold-gradient">
                    Select Your Vice
                  </h2>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      setRosterTab('core');
                    }}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border cursor-pointer transition ${
                      rosterTab === 'core'
                        ? 'bg-gold-400/20 border-gold-300 text-gold-100'
                        : 'bg-white/5 border-white/12 text-white/60 hover:text-white'
                    }`}
                  >
                    Featured Picks (6)
                  </button>
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      setRosterTab('fakemon');
                    }}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border cursor-pointer transition ${
                      rosterTab === 'fakemon'
                        ? 'bg-cyan-500/20 border-cyan-300 text-cyan-100'
                        : 'bg-white/5 border-white/12 text-white/60 hover:text-white'
                    }`}
                  >
                    All Fakémon (23)
                  </button>
                </div>
              </div>

              {rosterTab === 'core' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {FEATURED_STARTER_IDS.map((fid) => VICE_SPECIES[fid]).map((sp) => {
                    const active = sp.id === viceId;
                    const el = ELEMENT_META[sp.element];
                    return (
                      <button
                        key={sp.id}
                        onClick={() => {
                          soundEngine.playClick();
                          setViceId(sp.id);
                        }}
                        className={`group relative rounded-2xl overflow-hidden text-left border transition-all duration-200 cursor-pointer ${
                          active
                            ? 'border-gold-300 ring-2 ring-gold-300/40 scale-[1.02] shadow-[0_12px_32px_rgba(229,178,66,0.28)]'
                            : 'border-white/12 hover:border-gold-300/45 opacity-85 hover:opacity-100'
                        }`}
                      >
                        <div className="aspect-square w-full bg-[#120e1b] overflow-hidden relative">
                          <VicePortrait
                            speciesId={sp.id}
                            className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#09080f] via-transparent to-black/25" />
                          <span
                            className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase border border-white/15"
                            style={{ backgroundColor: el.bg, color: el.color }}
                          >
                            {el.label}
                          </span>
                          {!sp.isStarter && (
                            <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase bg-gold-400/90 text-black">
                              VIP
                            </span>
                          )}
                        </div>
                        <div className="p-2.5 bg-[#0e0b16]">
                          <p className="font-display font-bold text-sm text-gold-100 leading-tight">
                            {sp.name}
                          </p>
                          <p className="text-[11px] text-white/55 truncate">{sp.title}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[420px] overflow-y-auto pr-1">
                  {TOWER_FAKEMON_LIST.map((fk, idx) => {
                    const active = fk.id === viceId;
                    return (
                      <button
                        key={fk.id}
                        onClick={() => {
                          soundEngine.playClick();
                          setViceId(fk.id);
                        }}
                        className={`p-3 rounded-2xl text-left border transition cursor-pointer ${
                          active
                            ? 'bg-gold-400/20 border-gold-300 ring-1 ring-gold-300/40'
                            : 'bg-[#0e0b16]/90 border-white/12 hover:border-cyan-300/50'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[9px] font-mono-num text-white/45">
                          <span>#{String(idx + 1).padStart(2, '0')}</span>
                          <span style={{ color: fk.accentColor }}>3D READY</span>
                        </div>
                        <p className="font-display font-bold text-xs text-white truncate mt-1">
                          {fk.name}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {fk.pokemonTypes?.map((pt) => {
                            const meta = POKEMON_TYPES.find((t) => t.name === pt);
                            return (
                              <span
                                key={pt}
                                className="text-[8px] font-bold uppercase px-1.5 py-0.5 rounded"
                                style={{ backgroundColor: meta?.bg, color: meta?.color }}
                              >
                                {pt}
                              </span>
                            );
                          })}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              <p className="mt-4 text-xs text-white/50">
                Tip: You start with <strong className="text-rose-300">3 Lives</strong>, a free <strong className="text-gold-200">Battle T.O.W.E.R. T-Shirt</strong>, and your starter designated as your sole <strong className="text-gold-200">ACE</strong>! Open <span className="text-cyan-300">[B] T.O.W.E.R. Codex</span> anytime for all 23 Fakémon, 6 Classes &amp; 17 Weapons.
              </p>
            </div>

            {/* Right: Live 3D Rotating Preview & Stats */}
            <div className="lg:col-span-5 glass-gold rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div>
                    <span
                      className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase"
                      style={{ backgroundColor: elementMeta.bg, color: elementMeta.color }}
                    >
                      {elementMeta.label} TYPE
                    </span>
                    <h3 className="mt-1 font-display text-3xl font-bold text-white">
                      {selectedSpecies.name}
                    </h3>
                    <p className="text-xs text-gold-200/80">{selectedSpecies.title}</p>
                  </div>
                  <span className="text-[10px] uppercase tracking-widest text-white/45 border border-white/15 rounded-lg px-2 py-1">
                    Drag 3D
                  </span>
                </div>

                <div className="mt-2 h-52 sm:h-56 w-full rounded-2xl bg-gradient-to-b from-black/35 via-[#181226]/55 to-black/65 border border-gold-300/20 overflow-hidden relative">
                  <ViceTurntable speciesId={viceId} className="w-full h-full" />
                  <div className="absolute bottom-2 right-3 text-[10px] uppercase tracking-widest text-gold-200/60 pointer-events-none">
                    Live PBR Model
                  </div>
                </div>

                <p className="mt-3 text-xs text-white/75 leading-relaxed">{selectedSpecies.lore}</p>

                {/* Base stat bars */}
                <div className="mt-3.5 space-y-2">
                  {[
                    { label: 'HP', val: selectedSpecies.baseStats.hp, col: '#52e594' },
                    { label: 'ATK', val: selectedSpecies.baseStats.atk, col: '#ff9d3b' },
                    { label: 'DEF', val: selectedSpecies.baseStats.def, col: '#4ea8ff' },
                    { label: 'SPD', val: selectedSpecies.baseStats.spd, col: '#38e8ff' },
                  ].map((s) => (
                    <div key={s.label} className="flex items-center gap-3 text-xs">
                      <span className="w-8 font-mono-num text-white/60 font-bold">{s.label}</span>
                      <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(100, (s.val / 135) * 100)}%`, backgroundColor: s.col }}
                        />
                      </div>
                      <span className="w-8 text-right font-mono-num text-gold-100">{s.val}</span>
                    </div>
                  ))}
                </div>

                {/* Move preview pills */}
                <div className="mt-3.5 grid grid-cols-2 gap-1.5">
                  {selectedSpecies.moves.map((m) => (
                    <div
                      key={m.id}
                      className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[11px] flex items-center justify-between"
                    >
                      <span className="text-white/90 font-medium truncate">{m.name}</span>
                      <span className="font-mono-num text-[10px] text-gold-300 ml-1">
                        {m.power > 0 ? m.power : m.category.toUpperCase()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  soundEngine.playClick();
                  setStep(3);
                }}
                className="mt-5 w-full btn-gold py-3.5 rounded-xl flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                Lock In {selectedSpecies.name}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* === STEP 3: LEVEL ROLL (1-100) OR CHOOSE RANK (1-10, 10 HIGHEST) === */}
        {step === 3 && (
          <div className="w-full max-w-3xl glass-gold rounded-3xl p-6 sm:p-9">
            <div className="text-center">
              <p className="text-[11px] uppercase tracking-[0.3em] text-gold-300 font-semibold">
                Step 03 · Starting Power
              </p>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-gold-gradient">
                Set Your Starting Level
              </h2>
              <p className="mt-1.5 text-sm text-white/65">
                Spin the Golden Vault for a <span className="text-gold-200">random level (1–100)</span>, or manually{' '}
                <span className="text-gold-200">choose your form/rank (1–10)</span> where <strong>10 is the highest</strong>.
              </p>
            </div>

            {/* Mode Toggle */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 p-1.5 rounded-2xl bg-black/55 border border-gold-300/25">
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setLevelMode('random100');
                }}
                className={`py-3 px-4 rounded-xl flex items-center justify-center gap-2.5 text-xs sm:text-sm font-semibold uppercase tracking-wider transition cursor-pointer ${
                  levelMode === 'random100'
                    ? 'bg-gradient-to-r from-gold-400/30 to-amber-500/20 border border-gold-300 text-gold-100 shadow-lg'
                    : 'text-white/55 hover:text-white/85'
                }`}
              >
                <Dices className="w-4 h-4 text-gold-300" />
                Random Roll (1–100)
              </button>
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setLevelMode('rank10');
                }}
                className={`py-3 px-4 rounded-xl flex items-center justify-center gap-2.5 text-xs sm:text-sm font-semibold uppercase tracking-wider transition cursor-pointer ${
                  levelMode === 'rank10'
                    ? 'bg-gradient-to-r from-gold-400/30 to-amber-500/20 border border-gold-300 text-gold-100 shadow-lg'
                    : 'text-white/55 hover:text-white/85'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4 text-gold-300" />
                Choose Form (1–10)
              </button>
            </div>

            {/* Mode A: Random 1-100 Tumbler */}
            {levelMode === 'random100' ? (
              <div className="mt-6 rounded-2xl bg-black/50 border border-gold-300/30 p-6 text-center">
                <div className="inline-flex flex-col items-center justify-center w-44 h-44 rounded-full border-4 border-gold-300/70 bg-gradient-to-b from-[#241b33] via-[#120e1b] to-[#0a0810] shadow-[0_0_55px_rgba(244,207,106,0.28)] relative">
                  <span className="text-[10px] uppercase tracking-[0.28em] text-gold-300/80">
                    {isRolling ? 'ROLLING' : rolledLevel !== null ? 'YOUR LEVEL' : '1 – 100'}
                  </span>
                  <span className="font-mono-num font-bold text-6xl text-gold-gradient leading-none my-1">
                    {rolledLevel !== null || isRolling ? displayRoll : '??'}
                  </span>
                  {rolledLevel !== null && !isRolling && (
                    <span
                      className="text-[10px] font-bold uppercase tracking-[0.18em] px-2 py-0.5 rounded-full bg-black/60"
                      style={{ color: tierMeta.color }}
                    >
                      {tierMeta.label}
                    </span>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    disabled={isRolling}
                    onClick={spinRandomLevel}
                    className="btn-gold px-7 py-3 rounded-xl inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer"
                  >
                    <Dices className={`w-4 h-4 ${isRolling ? 'animate-spin' : ''}`} />
                    {isRolling
                      ? 'Spinning Vault...'
                      : rolledLevel === null
                        ? 'Roll Random Level (1–100)'
                        : `Roll Again (${rollsUsed} rolled)`}
                  </button>
                </div>
              </div>
            ) : (
              /* Mode B: Choose Form / Rank 1-10 where 10 is highest */
              <div className="mt-6 rounded-2xl bg-black/50 border border-gold-300/30 p-5 sm:p-6">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-white/60">
                      Form Tier Selection · 1 = Starter, <span className="text-gold-300 font-semibold">10 = Highest</span>
                    </p>
                    <p className="font-display text-2xl font-bold text-gold-100 mt-0.5 flex items-center gap-2">
                      Form {chosenRank} / 10
                      {chosenRank === 10 && <Crown className="w-5 h-5 text-gold-300" />}
                      <span className="text-sm font-sans font-mono-num text-gold-300">
                        (Power Lv. {chosenRank * 10})
                      </span>
                    </p>
                  </div>
                  <span
                    className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-black/70 border border-white/15"
                    style={{ color: tierMeta.color }}
                  >
                    {tierMeta.label}
                  </span>
                </div>

                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 mt-4">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                    const active = chosenRank === num;
                    const isMax = num === 10;
                    return (
                      <button
                        key={num}
                        onClick={() => {
                          soundEngine.playTick(420 + num * 60);
                          setChosenRank(num);
                        }}
                        className={`h-14 rounded-xl font-mono-num font-bold text-lg flex flex-col items-center justify-center border transition-all cursor-pointer ${
                          active
                            ? 'bg-gradient-to-b from-gold-300 to-gold-500 text-black border-gold-100 scale-105 shadow-[0_0_24px_rgba(244,207,106,0.5)]'
                            : isMax
                              ? 'bg-gold-500/15 border-gold-300/50 text-gold-200 hover:bg-gold-400/25'
                              : 'bg-white/5 border-white/12 text-white/80 hover:border-gold-300/45'
                        }`}
                      >
                        <span>{num}</span>
                        {isMax && (
                          <span className={`text-[8px] uppercase font-sans font-bold ${active ? 'text-black' : 'text-gold-300'}`}>
                            MAX
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Live Stat Preview Strip */}
            <div className="mt-5 rounded-2xl bg-white/[0.04] border border-white/10 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-xl overflow-hidden border border-gold-300/45 shrink-0">
                  <VicePortrait speciesId={viceId} className="w-full h-full" />
                </div>
                <div>
                  <p className="text-xs text-white/60">
                    Challenger <span className="text-white font-semibold">{username.trim() || 'Akshaj'}</span>
                  </p>
                  <p className="font-display font-bold text-lg text-gold-100">
                    {selectedSpecies.name}{' '}
                    <span className="font-mono-num text-sm text-gold-300">
                      {levelMode === 'random100' && rolledLevel === null
                        ? 'Lv. ??'
                        : `Lv. ${effectiveLevel}`}
                    </span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3 text-center font-mono-num text-xs">
                <div className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/10">
                  <p className="text-[10px] text-emerald-300 flex items-center justify-center gap-1">
                    <Sparkles className="w-2.5 h-2.5" /> HP
                  </p>
                  <p className="font-bold text-white mt-0.5">
                    {levelMode === 'random100' && rolledLevel === null ? '—' : previewStats.maxHp}
                  </p>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/10">
                  <p className="text-[10px] text-orange-300 flex items-center justify-center gap-1">
                    <Swords className="w-2.5 h-2.5" /> ATK
                  </p>
                  <p className="font-bold text-white mt-0.5">
                    {levelMode === 'random100' && rolledLevel === null ? '—' : previewStats.atk}
                  </p>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/10">
                  <p className="text-[10px] text-sky-300 flex items-center justify-center gap-1">
                    <Shield className="w-2.5 h-2.5" /> DEF
                  </p>
                  <p className="font-bold text-white mt-0.5">
                    {levelMode === 'random100' && rolledLevel === null ? '—' : previewStats.def}
                  </p>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/10">
                  <p className="text-[10px] text-cyan-300 flex items-center justify-center gap-1">
                    <Zap className="w-2.5 h-2.5" /> SPD
                  </p>
                  <p className="font-bold text-white mt-0.5">
                    {levelMode === 'random100' && rolledLevel === null ? '—' : previewStats.spd}
                  </p>
                </div>
              </div>
            </div>

            <button
              disabled={!canProceed}
              onClick={handleLaunch}
              className="mt-6 w-full btn-gold py-4 rounded-xl flex items-center justify-center gap-2.5 text-sm sm:text-base cursor-pointer"
            >
              <Crown className="w-5 h-5" />
              {levelMode === 'random100' && rolledLevel === null
                ? 'Roll Your Level First to Launch'
                : 'Arrive in the City of Gold'}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
