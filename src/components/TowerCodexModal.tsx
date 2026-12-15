import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Crown,
  Eye,
  Heart,
  Lock,
  Shield,
  Sparkles,
  Star,
  Swords,
  X,
} from 'lucide-react';
import {
  ASSESSMENT1_ANSWER_KEY,
  EXAM_QUESTIONS,
  EXTRA_RULE_TOPICS,
  EXTRA_STUDY_TOPICS,
  FINAL_EXAM_ANSWER_KEY,
  POKEMON_TYPES,
  STUDY_GUIDE_IMPORTANCE_NOTE,
  TOWER_CLASSES,
  TOWER_CLASS_LIST,
  TOWER_FAKEMON_LIST,
  TOWER_POKEDEX_FACTS,
  TOWER_WEAPON_LIST,
} from '../data/towerCanon';
import { getShopItem } from '../data/items';
import { VICE_SPECIES, getEvolutionTier } from '../data/vices';
import { ViceTurntable } from './ViceTurntable';
import { VicePortrait } from './VicePortrait';
import { soundEngine } from '../audio/soundEngine';
import type { GameSaveState, ShopItem, TowerClassId, ViceId, WeaponDefinition } from '../types/game';

interface Props {
  save: GameSaveState;
  onClose: () => void;
  onSwitchClass: (classId: TowerClassId) => void;
  onSetAceVice: (uid: string) => void;
  onBuyClassItem: (item: ShopItem) => void;
  onBuyOrEquipWeapon: (weapon: WeaponDefinition) => void;
  onUnequipWeapon: () => void;
  onAdoptFakemon: (speciesId: ViceId, price: number) => void;
  onPassExam: (exam: 'assessment1' | 'final') => void;
  onTriggerTestBan?: (reason: 'level0' | 'lives') => void;
}

type CodexTab = 'classes' | 'weapons' | 'fakemon' | 'types' | 'exams';

export function TowerCodexModal({
  save,
  onClose,
  onSwitchClass,
  onSetAceVice,
  onBuyClassItem,
  onBuyOrEquipWeapon,
  onUnequipWeapon,
  onAdoptFakemon,
  onPassExam,
  onTriggerTestBan,
}: Props) {
  const [tab, setTab] = useState<CodexTab>('classes');
  const [selectedFakemonId, setSelectedFakemonId] = useState<ViceId>('taybel');
  const [fakemonQuery, setFakemonQuery] = useState('');

  // Exam quiz state
  const [activeExam, setActiveExam] = useState<'assessment1' | 'final'>('assessment1');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showKey, setShowKey] = useState(false);
  const [submittedExam, setSubmittedExam] = useState<Record<string, boolean>>({});

  const selectedFakemon = VICE_SPECIES[selectedFakemonId] ?? TOWER_FAKEMON_LIST[0];
  const ownedIds = new Set(save.squad.map((v) => v.speciesId));
  const filteredFakemon = TOWER_FAKEMON_LIST.filter((f) =>
    f.name.toLowerCase().includes(fakemonQuery.trim().toLowerCase())
  );

  const examQs = EXAM_QUESTIONS.filter((q) => q.exam === activeExam);
  const examScore = examQs.filter((q) => answers[q.id] === q.correctIndex).length;
  const allAnswered = examQs.every((q) => answers[q.id] !== undefined);
  const isSubmitted = Boolean(submittedExam[activeExam]);

  const handleSubmitExam = () => {
    setSubmittedExam((p) => ({ ...p, [activeExam]: true }));
    if (examScore >= examQs.length - 1) {
      soundEngine.playJackpot();
      onPassExam(activeExam);
    } else {
      soundEngine.playClick();
    }
  };

  const activeClassDef = TOWER_CLASSES[save.activeClass];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-2.5 sm:p-5 bg-black/82 backdrop-blur-md">
      <div className="glass-gold rounded-3xl w-full max-w-6xl max-h-[94vh] overflow-hidden flex flex-col border border-[#f4cf6a]/50">
        {/* Header */}
        <header className="px-5 py-3.5 border-b border-gold-300/25 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#140e1f] via-[#1d152a] to-[#140e1f]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gold-400/20 border border-gold-300/50 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-gold-200" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-gold-300 font-semibold flex items-center gap-2">
                <span>Class: {activeClassDef.name}</span>
                <span>·</span>
                <span className="text-rose-300 inline-flex items-center gap-1">
                  <Heart className="w-3 h-3 fill-current" /> {save.lives}/{save.maxLives} Lives
                </span>
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-gold-gradient leading-none mt-0.5">
                BATTLE T.O.W.E.R. CODEX &amp; STUDY GUIDE
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="px-3 py-1.5 rounded-xl bg-black/55 border border-gold-300/40 font-mono-num text-xs sm:text-sm font-bold text-gold-100">
              ₽ {save.aurels.toLocaleString()}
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
        </header>

        {/* Tabs */}
        <div className="px-5 py-2.5 border-b border-white/10 flex items-center gap-1.5 overflow-x-auto bg-black/30">
          {(
            [
              { id: 'classes', label: 'Classes & Ace (6)', icon: Crown },
              { id: 'weapons', label: 'Weapons Armory (17)', icon: Swords },
              { id: 'fakemon', label: 'Fakémon Dex (23)', icon: Sparkles },
              { id: 'types', label: '18 Types & Laws', icon: Shield },
              { id: 'exams', label: 'Assessment I & Final Exam', icon: Award },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => {
                soundEngine.playClick();
                setTab(id);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border flex items-center gap-1.5 shrink-0 transition cursor-pointer ${
                tab === id
                  ? 'bg-gold-400/20 border-gold-300 text-gold-100'
                  : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* TAB 1: CLASSES & SINGLE-ACE */}
          {tab === 'classes' && (
            <div className="space-y-5">
              {/* Single-Ace Selector Banner */}
              <div className="rounded-2xl border border-[#ffd86b]/45 bg-gradient-to-r from-[#241a08]/90 via-[#1b1424]/90 to-[#241a08]/90 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#ffd86b]">
                      OFFICIAL ACE CLASS RULE · MAX 1 ACE AT A TIME
                    </span>
                    <h3 className="font-display text-lg font-bold text-white">
                      Designate Your Sole Ace Companion (LOCKED-IN + Extra 1.5× S.T.A.B. = 2.25×!)
                    </h3>
                    <p className="text-xs text-white/70 mt-0.5">
                      Basic rules of the Ace class forbid having multiple Aces at once. When active with the <strong>ACE</strong> class, your chosen Ace enters <strong>LOCKED-IN</strong> (omni-boost, +16% crit, 16% dodge, +10% accuracy, 1-HP fatal tough-out, and stacked 2.25× S.T.A.B.).
                    </p>
                  </div>
                  {save.activeClass !== 'ace' && (
                    <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold uppercase text-amber-200">
                      Switch to ACE class to activate in battle
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {save.squad.map((v) => {
                    const isAce = save.aceViceUid === v.uid;
                    const nm = getEvolutionTier(v.speciesId, v.evolutionStage ?? 1).formName;
                    return (
                      <button
                        key={v.uid}
                        onClick={() => {
                          soundEngine.playClick();
                          onSetAceVice(v.uid);
                        }}
                        className={`p-2 rounded-xl border flex items-center gap-2 text-left transition cursor-pointer ${
                          isAce
                            ? 'bg-gold-400/25 border-[#ffd86b] shadow-[0_0_16px_rgba(255,216,107,0.3)]'
                            : 'bg-black/45 border-white/12 hover:border-gold-300/50'
                        }`}
                      >
                        <VicePortrait speciesId={v.speciesId} className="w-9 h-9 rounded-lg shrink-0" />
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-white truncate">{nm}</div>
                          <div className="text-[9px] font-mono-num text-gold-200 flex items-center gap-1">
                            {isAce ? (
                              <>
                                <Star className="w-2.5 h-2.5 fill-current text-[#ffd86b]" /> SOLE ACE
                              </>
                            ) : (
                              `Lv.${v.level} · Set Ace`
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* All 6 Classes Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {TOWER_CLASS_LIST.map((cls) => {
                  const isUnlocked = save.unlockedClasses.includes(cls.id) || cls.requiredItemId === null;
                  const isActive = save.activeClass === cls.id;
                  const bagQty = cls.requiredItemId ? save.inventory[cls.requiredItemId] ?? 0 : 0;
                  const canUnlock =
                    !isUnlocked && cls.requiredItemId !== null && bagQty >= cls.requiredItemQty;
                  const shopItem = cls.requiredItemId ? getShopItem(cls.requiredItemId) : undefined;

                  return (
                    <div
                      key={cls.id}
                      className={`rounded-2xl p-4 border flex flex-col justify-between transition ${
                        isActive
                          ? 'bg-gold-400/12 border-[#ffd86b]'
                          : 'bg-white/[0.035] border-white/12 hover:border-white/25'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="text-[10px] font-mono-num font-black uppercase px-2 py-0.5 rounded-full border"
                            style={{
                              borderColor: `${cls.accentColor}66`,
                              color: cls.accentColor,
                              backgroundColor: `${cls.accentColor}1c`,
                            }}
                          >
                            {cls.shortCode}
                          </span>
                          <span className="text-[10px] font-mono-num text-white/60">
                            Item: <strong className="text-gold-200">{cls.requiredItemLabel}</strong>
                          </span>
                        </div>

                        <h3 className="font-display text-xl font-bold text-white mt-2">{cls.name}</h3>
                        <p className="text-xs text-white/70 mt-1 leading-relaxed">{cls.summary}</p>

                        <div
                          className="mt-2.5 rounded-xl px-3 py-2 text-[11px] font-semibold bg-black/45 border border-white/10"
                          style={{ color: cls.accentColor }}
                        >
                          {cls.passiveLabel}
                        </div>

                        <div className="mt-2.5 space-y-1 text-[11px]">
                          {cls.pros.slice(0, 2).map((p) => (
                            <div key={p} className="text-emerald-300/90">+ {p}</div>
                          ))}
                          {cls.cons.slice(0, 1).map((c) => (
                            <div key={c} className="text-rose-300/80">− {c}</div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/10 space-y-2">
                        {cls.requiredItemId && !isUnlocked && (
                          <div className="flex items-center justify-between text-[11px] font-mono-num text-white/65">
                            <span>
                              In Bag: <strong className="text-white">{bagQty}/{cls.requiredItemQty}</strong>
                            </span>
                            {shopItem && (
                              <button
                                disabled={save.aurels < shopItem.price}
                                onClick={() => onBuyClassItem(shopItem)}
                                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 text-gold-200 font-bold text-[10px] cursor-pointer"
                              >
                                Buy 1 (₽{shopItem.price})
                              </button>
                            )}
                          </div>
                        )}

                        {isActive ? (
                          <div className="w-full py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/45 text-center text-xs font-bold uppercase text-emerald-200 flex items-center justify-center gap-1.5">
                            <Check className="w-3.5 h-3.5" /> Active Class
                          </div>
                        ) : isUnlocked || canUnlock ? (
                          <button
                            onClick={() => onSwitchClass(cls.id)}
                            className="btn-gold w-full py-2 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                          >
                            {isUnlocked ? `Switch to ${cls.name}` : `Unlock & Switch (${cls.requiredItemLabel})`}
                          </button>
                        ) : (
                          <div className="w-full py-2 rounded-xl bg-black/50 border border-white/10 text-center text-[11px] text-white/45 flex items-center justify-center gap-1.5">
                            <Lock className="w-3.5 h-3.5" /> Need {cls.requiredItemLabel}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: ALL 17 PLAYER-ACCESSIBLE WEAPONS */}
          {tab === 'weapons' && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    Official Battle T.O.W.E.R. Armory — All 17 Player-Accessible Weapons
                  </h3>
                  <p className="text-xs text-white/65">
                    Equipped weapon boosts your active Vice/Fakémon&apos;s live battle stats &amp; synergizes with your active Class!
                  </p>
                </div>
                {save.equippedWeapon && (
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      onUnequipWeapon();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white/80 cursor-pointer"
                  >
                    Unequip Current
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {TOWER_WEAPON_LIST.map((w) => {
                  const owned = save.ownedWeapons.includes(w.id);
                  const equipped = save.equippedWeapon === w.id;
                  const canAfford = save.aurels >= w.price;
                  const synMatch = w.synergyClass === save.activeClass;
                  return (
                    <div
                      key={w.id}
                      className={`rounded-2xl p-3.5 border flex flex-col justify-between transition ${
                        equipped
                          ? 'bg-gold-400/18 border-[#ffd86b]'
                          : 'bg-white/[0.035] border-white/12 hover:border-white/25'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-black/50 border border-white/10"
                            style={{ color: w.accentColor }}
                          >
                            {w.category} · {w.rangeTag}
                          </span>
                          {w.synergyClass && (
                            <span
                              className={`text-[9px] font-mono-num uppercase px-1.5 py-0.5 rounded ${
                                synMatch ? 'bg-emerald-500/25 text-emerald-200 font-bold' : 'text-white/45'
                              }`}
                            >
                              {TOWER_CLASSES[w.synergyClass].shortCode}
                            </span>
                          )}
                        </div>
                        <h4 className="font-display text-base font-bold text-white mt-1.5">{w.name}</h4>
                        <p className="text-[11px] text-white/60 mt-1 leading-snug">{w.description}</p>
                        <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono-num text-[10px]">
                          {w.atkBonus !== 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-orange-500/15 text-orange-200">
                              +{w.atkBonus} ATK
                            </span>
                          )}
                          {w.defBonus !== 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-200">
                              +{w.defBonus} DEF
                            </span>
                          )}
                          {w.spdBonus !== 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-200">
                              {w.spdBonus > 0 ? `+${w.spdBonus}` : w.spdBonus} SPD
                            </span>
                          )}
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-200">
                            +{Math.round(w.critBonus * 100)}% CRIT
                          </span>
                          {w.healBonus && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-200">
                              +{Math.round(w.healBonus * 100)}% HEAL
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-white/10">
                        {equipped ? (
                          <div className="w-full py-1.5 rounded-lg bg-emerald-500/25 border border-emerald-400/50 text-center text-[10px] font-bold uppercase text-emerald-100">
                            Equipped
                          </div>
                        ) : (
                          <button
                            disabled={!owned && !canAfford}
                            onClick={() => onBuyOrEquipWeapon(w)}
                            className={`w-full py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer disabled:opacity-35 ${
                              owned
                                ? 'bg-gold-400/25 hover:bg-gold-400/40 border border-gold-300/50 text-gold-100'
                                : 'btn-gold'
                            }`}
                          >
                            {owned ? 'Equip Weapon' : `Buy · ₽${w.price.toLocaleString()}`}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: ALL 23 REAL-TIME BATTLE T.O.W.E.R. FAKÉMON */}
          {tab === 'fakemon' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-white/70">
                    All <strong className="text-gold-200">23 Real-Time Battle T.O.W.E.R. Fakémon</strong> — live sculpted 3D models &amp; 3-stage evolutions!
                  </p>
                  <input
                    value={fakemonQuery}
                    onChange={(e) => setFakemonQuery(e.target.value)}
                    placeholder="Filter Fakémon..."
                    className="px-3 py-1.5 rounded-xl bg-black/55 border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-gold-300"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[52vh] overflow-y-auto pr-1">
                  {filteredFakemon.map((fk, idx) => {
                    const active = fk.id === selectedFakemon.id;
                    const inSquad = ownedIds.has(fk.id);
                    return (
                      <button
                        key={fk.id}
                        onClick={() => {
                          soundEngine.playClick();
                          setSelectedFakemonId(fk.id);
                        }}
                        className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                          active
                            ? 'bg-gold-400/18 border-[#ffd86b]'
                            : 'bg-white/[0.035] border-white/10 hover:border-white/30'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[9px] font-mono-num text-white/45">
                          <span>#{String(idx + 1).padStart(2, '0')}</span>
                          {inSquad && <span className="text-emerald-300 font-bold">IN SQUAD</span>}
                        </div>
                        <div className="font-display font-bold text-xs text-white truncate mt-0.5">
                          {fk.name}
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {fk.pokemonTypes?.map((pt) => {
                            const meta = POKEMON_TYPES.find((t) => t.name === pt);
                            return (
                              <span
                                key={pt}
                                className="text-[8px] font-bold uppercase px-1.5 py-0.5 rounded"
                                style={{
                                  backgroundColor: meta?.bg ?? 'rgba(255,255,255,0.1)',
                                  color: meta?.color ?? '#fff',
                                }}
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
              </div>

              {/* 3D Live Turntable Inspector & Adopt */}
              <div className="lg:col-span-5 rounded-2xl border border-gold-300/35 bg-black/50 p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gold-300">
                      {selectedFakemon.fakemonTier ?? 'Real-Time'} Fakémon
                    </span>
                    <div className="flex gap-1">
                      {selectedFakemon.pokemonTypes?.map((pt) => {
                        const meta = POKEMON_TYPES.find((t) => t.name === pt);
                        return (
                          <span
                            key={pt}
                            className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: meta?.bg, color: meta?.color }}
                          >
                            {pt}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white mt-1">
                    {selectedFakemon.name}
                  </h3>
                  <p className="text-xs text-gold-200/80">{selectedFakemon.title}</p>

                  <div className="my-3 h-52 rounded-xl overflow-hidden border border-white/10 bg-gradient-to-b from-[#171126] to-black">
                    <ViceTurntable speciesId={selectedFakemon.id} scale={0.95} className="w-full h-full" />
                  </div>

                  <p className="text-xs text-white/75 leading-relaxed">{selectedFakemon.lore}</p>

                  <div className="mt-3 grid grid-cols-4 gap-2 text-center font-mono-num text-xs">
                    <div className="rounded-lg bg-white/5 p-1.5">
                      <div className="text-[9px] text-emerald-300">HP</div>
                      <div className="font-bold text-white">{selectedFakemon.baseStats.hp}</div>
                    </div>
                    <div className="rounded-lg bg-white/5 p-1.5">
                      <div className="text-[9px] text-orange-300">ATK</div>
                      <div className="font-bold text-white">{selectedFakemon.baseStats.atk}</div>
                    </div>
                    <div className="rounded-lg bg-white/5 p-1.5">
                      <div className="text-[9px] text-sky-300">DEF</div>
                      <div className="font-bold text-white">{selectedFakemon.baseStats.def}</div>
                    </div>
                    <div className="rounded-lg bg-white/5 p-1.5">
                      <div className="text-[9px] text-cyan-300">SPD</div>
                      <div className="font-bold text-white">{selectedFakemon.baseStats.spd}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10">
                  {ownedIds.has(selectedFakemon.id) ? (
                    <div className="w-full py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/45 text-center text-xs font-bold uppercase text-emerald-200">
                      Already In Your Squad! (Open Squad to set Active)
                    </div>
                  ) : save.squad.length >= 6 ? (
                    <div className="w-full py-2.5 rounded-xl bg-white/10 text-center text-xs text-white/60">
                      Squad Full (6/6)
                    </div>
                  ) : (
                    <button
                      disabled={save.aurels < selectedFakemon.adoptPrice}
                      onClick={() => onAdoptFakemon(selectedFakemon.id, selectedFakemon.adoptPrice)}
                      className="btn-gold w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-wider disabled:opacity-35 cursor-pointer"
                    >
                      Adopt {selectedFakemon.name} · ₽{selectedFakemon.adoptPrice.toLocaleString()}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ALL 18 POKÉMON TYPES & OFFICIAL LAWS */}
          {tab === 'types' && (
            <div className="space-y-5">
              {/* Official Stat Counters */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                {[
                  { label: 'Total Pokédex', val: TOWER_POKEDEX_FACTS.totalPokedex.toLocaleString(), col: 'text-[#ffd86b]' },
                  { label: 'Legendary Pokémon', val: String(TOWER_POKEDEX_FACTS.totalLegendaries), col: 'text-amber-300' },
                  { label: 'Mythical Pokémon', val: String(TOWER_POKEDEX_FACTS.totalMythicals), col: 'text-fuchsia-300' },
                  { label: 'Starting Lives', val: `${TOWER_POKEDEX_FACTS.startingLives} Lives`, col: 'text-rose-300' },
                ].map((c) => (
                  <div key={c.label} className="rounded-2xl border border-gold-300/25 bg-black/45 p-3.5">
                    <div className={`font-mono-num text-2xl font-black ${c.col}`}>{c.val}</div>
                    <div className="text-[10px] uppercase tracking-widest text-white/60 mt-1">{c.label}</div>
                  </div>
                ))}
              </div>

              {/* All 18 Pokémon Types */}
              <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-4">
                <h3 className="font-display text-base font-bold text-gold-200 mb-3">
                  All 18 Canonical Pokémon Types
                </h3>
                <div className="flex flex-wrap gap-2">
                  {POKEMON_TYPES.map((t) => (
                    <span
                      key={t.name}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider border border-white/10"
                      style={{ backgroundColor: t.bg, color: t.color }}
                    >
                      {t.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Fakémon vs Conceptual + Extra Study Guide Topics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="rounded-2xl border border-cyan-400/35 bg-cyan-500/10 p-4">
                  <h4 className="font-display text-sm font-bold text-cyan-200">
                    Fakémon vs Conceptual Fakémon
                  </h4>
                  <p className="text-xs text-white/80 mt-1.5 leading-relaxed">
                    {TOWER_POKEDEX_FACTS.fakemonVsConceptualNote}
                  </p>
                </div>
                {EXTRA_RULE_TOPICS.map((t) => (
                  <div key={t.title} className="rounded-2xl border border-white/12 bg-black/45 p-4">
                    <h4 className="font-display text-sm font-bold text-gold-200">{t.title}</h4>
                    <p className="text-xs text-white/75 mt-1.5 leading-relaxed">{t.text}</p>
                  </div>
                ))}
              </div>

              {/* Preview canonical Ban Rules safely */}
              {onTriggerTestBan && (
                <div className="rounded-2xl border border-rose-500/35 bg-rose-950/25 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-xs text-rose-200">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>
                      <strong>Canonical Ban Enforcement:</strong> Losing all 3 lives or dropping to Level 0 triggers the official BANNED screen (pardonable anytime).
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onTriggerTestBan('level0')}
                      className="px-3 py-1.5 rounded-xl border border-rose-400/45 bg-rose-500/20 hover:bg-rose-500/35 text-[10px] font-bold uppercase text-rose-100 cursor-pointer"
                    >
                      Simulate Lv.0 Ban
                    </button>
                    <button
                      onClick={() => onTriggerTestBan('lives')}
                      className="px-3 py-1.5 rounded-xl border border-rose-400/45 bg-rose-500/20 hover:bg-rose-500/35 text-[10px] font-bold uppercase text-rose-100 cursor-pointer"
                    >
                      Simulate 0-Lives Ban
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: INTERACTIVE ASSESSMENT I & FINAL EXAM + STUDY GUIDE KEY */}
          {tab === 'exams' && (
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveExam('assessment1')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold uppercase border cursor-pointer flex items-center gap-1.5 ${
                      activeExam === 'assessment1'
                        ? 'bg-gold-400/20 border-gold-300 text-gold-100'
                        : 'bg-white/5 border-white/10 text-white/60'
                    }`}
                  >
                    {save.quests.passedAssessment1 && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                    Assessment I (+₽500 &amp; 2× Shards)
                  </button>
                  <button
                    onClick={() => setActiveExam('final')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold uppercase border cursor-pointer flex items-center gap-1.5 ${
                      activeExam === 'final'
                        ? 'bg-cyan-500/20 border-cyan-300 text-cyan-100'
                        : 'bg-white/5 border-white/10 text-white/60'
                    }`}
                  >
                    {save.quests.passedFinalExam && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                    Final Exam (+₽900 &amp; Scroll)
                  </button>
                </div>

                <button
                  onClick={() => setShowKey((k) => !k)}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-gold-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {showKey ? 'Hide Official Answer Key' : 'Peek Study Guide Key'}
                </button>
              </div>

              <div className="space-y-3">
                {examQs.map((q, qi) => {
                  const chosen = answers[q.id];
                  return (
                    <div key={q.id} className="rounded-2xl border border-white/12 bg-black/45 p-4">
                      <div className="text-sm font-bold text-white">
                        {qi + 1}. {q.question}
                      </div>
                      <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oi) => {
                          const isPick = chosen === oi;
                          const isCorrect = oi === q.correctIndex;
                          let style = 'border-white/12 bg-white/5 text-white/80 hover:border-gold-300/50';
                          if (isSubmitted || showKey) {
                            if (isCorrect) style = 'border-emerald-400 bg-emerald-500/20 text-emerald-100 font-bold';
                            else if (isPick && !isCorrect) style = 'border-rose-400 bg-rose-500/20 text-rose-100';
                          } else if (isPick) {
                            style = 'border-gold-300 bg-gold-400/20 text-gold-100 font-bold';
                          }
                          return (
                            <button
                              key={opt}
                              onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                              className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${style}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {(isSubmitted || showKey) && (
                        <p className="mt-2 text-[11px] text-gold-200/90 italic">
                          Key: {q.answerKeyNote}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                {isSubmitted ? (
                  <div className="text-sm font-bold text-white">
                    Score:{' '}
                    <span className={examScore >= examQs.length - 1 ? 'text-emerald-300' : 'text-rose-300'}>
                      {examScore} / {examQs.length}
                    </span>{' '}
                    {examScore >= examQs.length - 1 ? '— PASSED! Rewards awarded!' : '— Need at least 5/6 to pass. Retry!'}
                  </div>
                ) : (
                  <span className="text-xs text-white/55">Answer all questions (pass with 5/6 or better) — good luck!</span>
                )}
                <button
                  disabled={!allAnswered}
                  onClick={handleSubmitExam}
                  className="btn-gold px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider disabled:opacity-35 cursor-pointer"
                >
                  {isSubmitted ? 'Re-Grade Exam' : 'Submit Exam'}
                </button>
              </div>
            </div>
          )}

          {/* OFFICIAL FULL STUDY GUIDE ANSWER KEY (Assessment I + Final Exam) */}
          {tab === 'exams' && showKey && (
            <div className="mt-5 max-w-3xl mx-auto rounded-2xl border border-red-500/45 bg-red-950/20 p-4 sm:p-5">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-red-300">
                  Official Study Guide — Full Answer Key (STUDY_GUIDE.md)
                </p>
                <h3 className="font-display text-lg font-bold text-white">
                  Battle T.O.W.E.R. Assessment I &amp; Final Exam
                </h3>
              </div>

              <p className="mt-2 text-xs font-black uppercase tracking-wider text-red-300">
                {STUDY_GUIDE_IMPORTANCE_NOTE}
              </p>

              <div className="mt-3 grid gap-3">
                <section className="rounded-xl border border-white/12 bg-black/45 p-3">
                  <h4 className="text-xs font-black uppercase tracking-widest text-gold-200">
                    Assessment I — Answer Key
                  </h4>
                  <ol className="mt-2 space-y-2">
                    {ASSESSMENT1_ANSWER_KEY.map((q, i) => (
                      <li key={q.id} className="text-[11px] leading-snug">
                        <span className="font-bold text-white">{i + 1}. {q.question}</span>
                        <span className="block text-emerald-200/95 italic mt-0.5">↳ {q.answer}</span>
                      </li>
                    ))}
                  </ol>
                </section>

                <section className="rounded-xl border border-white/12 bg-black/45 p-3">
                  <h4 className="text-xs font-black uppercase tracking-widest text-cyan-200">
                    Final Exam — Answer Key
                  </h4>
                  <ol className="mt-2 space-y-2">
                    {FINAL_EXAM_ANSWER_KEY.map((q, i) => (
                      <li key={q.id} className="text-[11px] leading-snug">
                        <span className="font-bold text-white">{i + 1}. {q.question}</span>
                        <span className="block text-emerald-200/95 italic mt-0.5">↳ {q.answer}</span>
                      </li>
                    ))}
                  </ol>
                </section>

                <section className="rounded-xl border border-fuchsia-400/30 bg-fuchsia-500/10 p-3">
                  <h4 className="text-xs font-black uppercase tracking-widest text-fuchsia-200">
                    *Extra — Learn the rules of
                  </h4>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {EXTRA_STUDY_TOPICS.map((topic) => (
                      <span
                        key={topic}
                        className="px-2 py-1 rounded-lg border border-fuchsia-300/35 bg-fuchsia-500/15 text-[10px] font-bold uppercase tracking-wide text-fuchsia-100"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
