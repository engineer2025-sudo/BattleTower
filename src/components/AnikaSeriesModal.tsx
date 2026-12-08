import { useState } from 'react';
import { m } from 'motion/react';
import { Check, Clapperboard, Play, Sparkles, Trophy, X } from 'lucide-react';
import {
  ANIKA_SERIES_EPISODES,
  ANIKA_SERIES_TOTAL_PAYOUT,
  type AnikaEpisode,
} from '../data/anikaSeries';
import { formatPoke, formatUsdEquiv } from '../data/currency';
import type { GameSaveState } from '../types/game';

interface Props {
  save: GameSaveState;
  onClaimEpisode: (ep: AnikaEpisode) => void;
  onQuickAction: (action: AnikaEpisode['quickAction']) => void;
  onClose: () => void;
}

export function AnikaSeriesModal({ save, onClaimEpisode, onQuickAction, onClose }: Props) {
  const claimed = save.claimedAnikaEpisodes ?? [];
  const [selectedId, setSelectedId] = useState<string>(ANIKA_SERIES_EPISODES[0].id);
  const activeEp =
    ANIKA_SERIES_EPISODES.find((e) => e.id === selectedId) ?? ANIKA_SERIES_EPISODES[0];
  const activeProg = activeEp.checkProgress(save);
  const activeClaimed = claimed.includes(activeEp.id);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/78 backdrop-blur-md">
      <m.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-5xl max-h-[90vh] flex flex-col rounded-3xl border border-pink-400/35 bg-gradient-to-b from-[#1a0b1e]/97 via-[#100a18]/98 to-[#09070f]/99 shadow-[0_0_80px_rgba(236,72,153,0.22)] overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4 bg-gradient-to-r from-pink-500/15 via-transparent to-amber-400/10">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src="/assets/portrait-anika.jpg"
              alt="The Anika Series"
              className="w-12 h-12 rounded-2xl object-cover border border-pink-300/60 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-[10px] font-black uppercase tracking-[0.24em] text-pink-300 flex items-center gap-1.5">
                <Clapperboard className="w-3.5 h-3.5" /> Battle Tower Originals · Season 1
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white font-['Cinzel'] truncate">
                THE ANIKA SERIES
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <div className="text-[10px] uppercase tracking-wider text-amber-200/75">
                Full Season Payout
              </div>
              <div className="text-sm font-black font-mono text-amber-300">
                {formatPoke(ANIKA_SERIES_TOTAL_PAYOUT)}{' '}
                <span className="text-[10px] text-white/55 font-normal">
                  ({formatUsdEquiv(ANIKA_SERIES_TOTAL_PAYOUT)})
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-white cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Stats ribbon */}
        <div className="px-6 py-2.5 bg-black/35 border-b border-white/8 flex flex-wrap items-center gap-4 text-[11px] font-mono text-white/80">
          <span>
            Episodes Claimed:{' '}
            <strong className="text-pink-300">
              {claimed.length}/{ANIKA_SERIES_EPISODES.length}
            </strong>
          </span>
          <span>
            “Akshaj!” Chases:{' '}
            <strong className="text-amber-300">{save.anikaChasesTriggered ?? 0}</strong>
          </span>
          <span>
            Virus Fake Deaths:{' '}
            <strong className="text-rose-300">{save.anikaVirusDeaths ?? 0}</strong>
          </span>
          <span>
            Chases Escaped:{' '}
            <strong className="text-emerald-300">{save.anikaChasesEscaped ?? 0}</strong>
          </span>
          <span className="ml-auto text-emerald-300/90 hidden md:inline">
            Note: Anika Virus never drains your 3 canonical Battle T.O.W.E.R. lives!
          </span>
        </div>

        {/* Body split: Episode list + Script / Launch pane */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 overflow-y-auto md:overflow-hidden">
          <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-white/10 p-4 space-y-2.5 md:overflow-y-auto">
            {ANIKA_SERIES_EPISODES.map((ep) => {
              const prog = ep.checkProgress(save);
              const isClaimed = claimed.includes(ep.id);
              const isSel = ep.id === activeEp.id;
              return (
                <button
                  key={ep.id}
                  onClick={() => setSelectedId(ep.id)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer ${
                    isSel
                      ? 'bg-pink-500/18 border-pink-300/65 shadow-lg'
                      : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-pink-300">
                      EP {ep.episodeNumber} · {ep.season}
                    </span>
                    {isClaimed ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 text-[9px] font-black flex items-center gap-1">
                        <Check className="w-2.5 h-2.5" /> CLAIMED
                      </span>
                    ) : prog.completed ? (
                      <span className="px-2 py-0.5 rounded-full bg-amber-300 text-black text-[9px] font-black animate-pulse">
                        CLAIM READY
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-white/50">
                        {prog.current}/{prog.target}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-sm font-bold text-white">{ep.title}</div>
                  <div className="mt-0.5 text-[11px] font-mono text-amber-300/90">
                    +{formatPoke(ep.rewardPoke)} ({formatUsdEquiv(ep.rewardPoke)})
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right detail panel */}
          <div className="md:col-span-7 p-6 space-y-5 md:overflow-y-auto">
            <div>
              <div className="text-[11px] font-black uppercase tracking-[0.22em] text-pink-300">
                Episode 0{activeEp.episodeNumber} · {activeEp.season}
              </div>
              <h3 className="mt-1 text-2xl font-black text-white font-['Cinzel']">
                {activeEp.title}
              </h3>
              <p className="text-xs text-amber-200/80 mt-0.5">{activeEp.subtitle}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeEp.starring.map((cast) => (
                  <span
                    key={cast}
                    className="px-2.5 py-0.5 rounded-full bg-white/8 border border-white/12 text-[10px] font-semibold text-white/85"
                  >
                    ★ {cast}
                  </span>
                ))}
              </div>
            </div>

            <p className="text-sm text-white/85 leading-relaxed">{activeEp.synopsis}</p>

            {/* Funny Screenplay Excerpt */}
            <div className="rounded-2xl border border-pink-300/25 bg-black/45 p-4 space-y-2.5">
              <div className="text-[10px] font-black uppercase tracking-widest text-pink-300 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3" /> Official Episode Transcript
              </div>
              {activeEp.scriptLines.map((row, idx) => (
                <div key={idx} className="text-xs leading-relaxed">
                  <span className="font-black text-amber-300">{row.speaker}: </span>
                  <span className="text-white/90">{row.line}</span>
                </div>
              ))}
            </div>

            {/* Objective & Reward Card */}
            <div className="rounded-2xl border border-amber-300/30 bg-amber-400/[0.06] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-100">
                  Objective: {activeEp.objectiveLabel}
                </span>
                <span className="text-xs font-mono font-bold text-amber-300">
                  {activeProg.current}/{activeProg.target}
                </span>
              </div>
              <div className="h-2 rounded-full bg-black/50 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-pink-400 to-amber-300 transition-all"
                  style={{
                    width: `${Math.round((activeProg.current / Math.max(1, activeProg.target)) * 100)}%`,
                  }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-white/60">Reward</div>
                  <div className="text-base font-black font-mono text-amber-300">
                    {formatPoke(activeEp.rewardPoke)}{' '}
                    <span className="text-[11px] font-normal text-white/60">
                      ({formatUsdEquiv(activeEp.rewardPoke)})
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => onQuickAction(activeEp.quickAction)}
                    className="px-4 py-2 rounded-xl bg-pink-500/25 hover:bg-pink-500/40 border border-pink-300/50 text-xs font-bold text-pink-100 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" /> {activeEp.quickActionLabel}
                  </button>
                  {activeProg.completed && !activeClaimed && (
                    <button
                      onClick={() => onClaimEpisode(activeEp)}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-400 hover:brightness-110 text-black text-xs font-black flex items-center gap-1.5 shadow-lg cursor-pointer"
                    >
                      <Trophy className="w-3.5 h-3.5" /> Claim Reward
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </m.div>
    </div>
  );
}
