import { useState } from 'react';
import { m } from 'motion/react';
import { Award, Check, Crown, Sparkles, Trophy, X } from 'lucide-react';
import {
  TOTAL_ACHIEVEMENT_POINTS,
  evaluateAchievements,
  type AchievementCategory,
  type AchievementDef,
  type AchievementRarity,
} from '../data/achievements';
import { soundEngine } from '../audio/soundEngine';
import type { GameSaveState } from '../types/game';

interface Props {
  save: GameSaveState;
  onClaim: (ach: AchievementDef) => void;
  onClose: () => void;
}

const CATEGORIES: { id: 'all' | AchievementCategory; label: string }[] = [
  { id: 'all', label: 'All (36)' },
  { id: 'combat', label: 'Combat' },
  { id: 'exploration', label: 'City & Rifts' },
  { id: 'racing', label: 'Racing' },
  { id: 'casino', label: 'Casino' },
  { id: 'style', label: 'Style' },
  { id: 'canon', label: 'Canon' },
];

const RARITY_STYLES: Record<AchievementRarity, string> = {
  bronze: 'border-amber-700/50 bg-amber-900/20 text-amber-300',
  silver: 'border-slate-400/50 bg-slate-500/15 text-slate-200',
  gold: 'border-gold-300/60 bg-gold-400/15 text-gold-200',
  sovereign: 'border-purple-400/65 bg-purple-500/20 text-purple-200',
};

export function TrophiesModal({ save, onClaim, onClose }: Props) {
  const [cat, setCat] = useState<'all' | AchievementCategory>('all');
  const summary = evaluateAchievements(save);

  const visible =
    cat === 'all' ? summary.items : summary.items.filter((i) => i.def.category === cat);

  const rankSpan = summary.nextRank
    ? Math.max(1, summary.nextRank.minPoints - summary.rank.minPoints)
    : 1;
  const rankPct = summary.nextRank
    ? Math.min(100, Math.round(((summary.earnedPoints - summary.rank.minPoints) / rankSpan) * 100))
    : 100;

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/72 backdrop-blur-md p-4"
    >
      <m.div
        initial={{ scale: 0.95, y: 18, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="glass-gold w-full max-w-4xl max-h-[86vh] rounded-3xl border border-gold-300/45 flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4 bg-black/35">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gold-400/15 border border-gold-300/40 flex items-center justify-center text-gold-300">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-gold-gradient leading-tight">
                PRESTIGE &amp; TROPHIES
              </h2>
              <p className="text-xs text-white/65">
                {summary.unlockedCount} / {summary.items.length} Unlocked ·{' '}
                <span className="font-mono-num text-gold-200">
                  {summary.earnedPoints} / {TOTAL_ACHIEVEMENT_POINTS} PTS
                </span>
                {summary.claimableCount > 0 && (
                  <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 font-bold text-[10px]">
                    {summary.claimableCount} READY TO CLAIM
                  </span>
                )}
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

        {/* Prestige Rank Banner */}
        <div className="px-6 py-3.5 bg-gradient-to-r from-[#1c1528]/90 via-[#15111f]/90 to-[#1d1610]/90 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center border-2 bg-black/50"
              style={{ borderColor: summary.rank.badgeHex, color: summary.rank.badgeHex }}
            >
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-white/55 font-bold">
                Rank {summary.rank.rank} of 8
              </div>
              <div className="font-display text-lg font-bold" style={{ color: summary.rank.badgeHex }}>
                {summary.rank.title}
              </div>
              <div className="text-[11px] text-white/65">{summary.rank.tagline}</div>
            </div>
          </div>

          <div className="sm:w-64">
            <div className="flex justify-between text-[10px] font-mono-num text-white/70 mb-1">
              <span>{summary.earnedPoints} pts</span>
              <span>
                {summary.nextRank
                  ? `Next: ${summary.nextRank.title} (${summary.nextRank.minPoints})`
                  : 'MAX RANK REACHED'}
              </span>
            </div>
            <div className="h-2 rounded-full bg-black/60 border border-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${rankPct}%`,
                  background: `linear-gradient(90deg, ${summary.rank.badgeHex}, #fde047)`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="px-6 py-2.5 flex items-center gap-1.5 overflow-x-auto border-b border-white/8 bg-black/25">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                soundEngine.playClick();
                setCat(c.id);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition cursor-pointer ${
                cat === c.id
                  ? 'border-gold-300 bg-gold-400/20 text-gold-100'
                  : 'border-white/10 bg-white/[0.04] text-white/65 hover:text-white hover:bg-white/10'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-2 gap-3">
          {visible.map(({ def, progress, pct, unlocked, claimed }) => (
            <div
              key={def.id}
              className={`rounded-2xl border p-4 flex flex-col justify-between gap-2.5 transition ${
                unlocked && !claimed
                  ? 'border-emerald-400/55 bg-emerald-500/10 shadow-[0_0_20px_rgba(16,185,129,0.12)]'
                  : claimed
                  ? 'border-gold-300/35 bg-gold-400/[0.06]'
                  : 'border-white/10 bg-black/40'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${RARITY_STYLES[def.rarity]}`}
                    >
                      {def.rarity}
                    </span>
                    <span className="text-[10px] font-mono-num text-white/55">+{def.points} pts</span>
                  </div>
                  <h3 className="mt-1 font-semibold text-sm text-white flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-gold-300 shrink-0" />
                    <span className="truncate">{def.title}</span>
                  </h3>
                  <p className="text-xs text-white/65 mt-0.5 leading-snug">{def.description}</p>
                </div>

                {unlocked && !claimed ? (
                  <button
                    onClick={() => {
                      soundEngine.playJackpot();
                      onClaim(def);
                    }}
                    className="shrink-0 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 text-black font-black text-[11px] uppercase tracking-wide flex items-center gap-1 cursor-pointer hover:brightness-110"
                  >
                    <Sparkles className="w-3 h-3" /> Claim
                  </button>
                ) : claimed ? (
                  <span className="shrink-0 px-2.5 py-1 rounded-xl bg-gold-400/15 border border-gold-300/35 text-gold-200 font-bold text-[10px] flex items-center gap-1">
                    <Check className="w-3 h-3" /> Claimed
                  </span>
                ) : (
                  <span className="shrink-0 font-mono-num text-[11px] text-white/50">
                    {progress}/{def.target}
                  </span>
                )}
              </div>

              <div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mb-1.5">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${pct}%`,
                      background: unlocked
                        ? 'linear-gradient(90deg, #34d399, #fde047)'
                        : 'rgba(244,207,106,0.55)',
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-white/60">
                  <span className="font-mono-num text-gold-200">
                    Reward: ₵{def.rewardAurels.toLocaleString()}
                    {def.secretStatBoost
                      ? ' · ' +
                        Object.entries(def.secretStatBoost)
                          .map(([k, v]) => `+${v} ${k}`)
                          .join(', ')
                      : ''}
                  </span>
                  <span className="font-mono-num">{pct}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </m.div>
    </m.div>
  );
}
