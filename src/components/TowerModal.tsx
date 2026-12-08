import { useState } from 'react';
import { Check, Crown, Lock, Scale, Swords, X } from 'lucide-react';
import { TOWER_FLOORS } from '../data/tower';
import { ELEMENT_META, VICE_SPECIES } from '../data/vices';
import { soundEngine } from '../audio/soundEngine';
import type { GameSaveState, TowerFloor } from '../types/game';

interface Props {
  save: GameSaveState;
  onClose: () => void;
  onChallengeFloor: (floor: TowerFloor, dynamicScale: boolean) => void;
}

export function TowerModal({ save, onClose, onChallengeFloor }: Props) {
  const [dynamicScale, setDynamicScale] = useState(true);
  const playerLevel = save.squad[save.activeViceIndex]?.level ?? 1;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/78 backdrop-blur-md">
      <div className="glass-gold rounded-3xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col">
        <header className="px-6 py-4 border-b border-gold-300/30 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#191224] via-[#2a1f16] to-[#191224]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gold-400/20 border border-gold-300/60 flex items-center justify-center shadow-[0_0_24px_rgba(244,207,106,0.3)]">
              <Crown className="w-6 h-6 text-gold-300" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.32em] text-gold-300 font-semibold">
                City of Gold · Sovereign Ascent
              </p>
              <h2 className="font-display text-2xl font-bold text-gold-gradient leading-none mt-0.5">
                THE BATTLE TOWER
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                soundEngine.playClick();
                setDynamicScale((v) => !v);
              }}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold border flex items-center gap-1.5 transition cursor-pointer ${
                dynamicScale
                  ? 'bg-gold-400/20 border-gold-300 text-gold-100'
                  : 'bg-white/5 border-white/15 text-white/65'
              }`}
              title="Toggle between levels balanced around your Vice vs classic 1-100 ladder"
            >
              <Scale className="w-3.5 h-3.5 text-gold-300" />
              {dynamicScale ? 'Balanced Scale (ON)' : 'Classic Lv.5–100'}
            </button>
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

        <div className="p-5 flex-1 overflow-y-auto space-y-2.5">
          <div className="flex items-center justify-between text-xs text-white/65 px-1 mb-2">
            <span>
              Cleared Floors:{' '}
              <strong className="font-mono-num text-gold-200">{save.highestTowerFloor} / 10</strong>
            </span>
            <span>
              Active Partner: <strong className="text-white">Lv. {playerLevel}</strong>
            </span>
          </div>

          {TOWER_FLOORS.map((fl) => {
            const cleared = fl.floor <= save.highestTowerFloor;
            const unlocked = fl.floor <= save.highestTowerFloor + 1;
            const isChampion = fl.floor === 10;
            const displayLv = dynamicScale
              ? Math.max(1, Math.min(100, playerLevel - 3 + Math.round((fl.floor - 1) * 0.9)))
              : fl.baseLevel;

            return (
              <div
                key={fl.floor}
                className={`rounded-2xl p-3.5 sm:p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                  isChampion
                    ? 'bg-gradient-to-r from-[#261c10]/90 via-[#1d1528]/90 to-[#261c10]/90 border-gold-300/65'
                    : unlocked
                      ? 'bg-white/[0.045] border-white/14 hover:border-gold-300/50'
                      : 'bg-black/35 border-white/6 opacity-55'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border flex items-center justify-center font-display font-bold text-lg bg-black/60"
                    style={{ borderColor: fl.accentColor, color: fl.accentColor }}
                  >
                    {fl.portrait ? (
                      <img
                        src={fl.portrait}
                        alt={fl.trainerName}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <span>{String(fl.floor).padStart(2, '0')}</span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="font-mono-num text-[10px] font-bold uppercase tracking-widest"
                        style={{ color: fl.accentColor }}
                      >
                        FLOOR {String(fl.floor).padStart(2, '0')}
                      </span>
                      {cleared && (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                          <Check className="w-2.5 h-2.5" /> Cleared
                        </span>
                      )}
                      {isChampion && (
                        <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-gold-400 text-black">
                          PENTHOUSE BOSS
                        </span>
                      )}
                    </div>
                    <h4 className="font-display font-bold text-base text-white truncate">
                      {fl.name}{' '}
                      <span className="font-sans font-normal text-xs text-white/65">
                        — {fl.trainerName}
                      </span>
                    </h4>
                    <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                      {fl.team.map((tm, i) => {
                        const sp = VICE_SPECIES[tm.speciesId];
                        const el = ELEMENT_META[sp.element];
                        return (
                          <span
                            key={i}
                            className="text-[10px] px-2 py-0.5 rounded-full border border-white/10 font-medium"
                            style={{ backgroundColor: el.bg, color: el.color }}
                          >
                            {sp.name}
                          </span>
                        );
                      })}
                      <span className="font-mono-num text-[10px] text-white/55 ml-1">
                        ~Lv.{displayLv}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <div className="text-left sm:text-right font-mono-num text-xs">
                    <p className="text-gold-200 font-bold">+₵{fl.rewardAurels.toLocaleString()}</p>
                    <p className="text-[10px] text-white/50">+{fl.rewardXp} XP</p>
                  </div>

                  <button
                    disabled={!unlocked}
                    onClick={() => {
                      soundEngine.playClick();
                      onChallengeFloor(fl, dynamicScale);
                    }}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
                      unlocked
                        ? 'btn-gold'
                        : 'bg-white/5 text-white/35 border border-white/10 cursor-not-allowed'
                    }`}
                  >
                    {unlocked ? (
                      <>
                        <Swords className="w-3.5 h-3.5" />
                        {cleared ? 'Rematch' : 'Ascend'}
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" /> Locked
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
