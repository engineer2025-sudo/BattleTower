import React from 'react';
import { Flag, Flame, Trophy, X, RotateCcw, Timer } from 'lucide-react';
import { RACE_CHECKPOINTS } from '../data/raceCircuit';
import type { RaceResult, RaceTelemetry } from '../types/game';

export function formatRaceTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const cs = Math.floor((sec % 1) * 100);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

interface RaceHUDProps {
  race: RaceTelemetry;
  bestTimeSec: number | null;
  onCancel: () => void;
}

export const RaceHUD: React.FC<RaceHUDProps> = ({ race, bestTimeSec, onCancel }) => {
  const nextLabel = RACE_CHECKPOINTS[race.checkpointIndex]?.label ?? 'Finish Gate';
  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-4 sm:p-6">
      {/* Top center telemetry bar */}
      <div className="mx-auto flex flex-wrap items-center justify-center gap-3">
        <div className="glass-gold pointer-events-auto flex items-center gap-5 rounded-2xl px-5 py-3 border border-[#38e8ff]/45">
          <div>
            <div className="text-[9px] font-bold uppercase tracking-[0.24em] text-[#7efaff]">
              Carr&apos;s Grand Prix
            </div>
            <div className="font-mono-num text-2xl sm:text-3xl font-black text-white leading-none mt-0.5">
              {formatRaceTime(race.elapsedSeconds)}
            </div>
          </div>

          <div className="h-8 w-px bg-white/15" />

          <div className="text-center">
            <div className="text-[9px] font-bold uppercase tracking-widest text-white/50">Lap</div>
            <div className="font-mono-num text-lg font-bold text-[#ffd86b]">
              {race.lap}/{race.totalLaps}
            </div>
          </div>

          <div className="text-center">
            <div className="text-[9px] font-bold uppercase tracking-widest text-white/50">Gate</div>
            <div className="font-mono-num text-lg font-bold text-[#7efaff]">
              {race.checkpointIndex + 1}/{race.totalCheckpoints}
            </div>
          </div>

          {bestTimeSec !== null && (
            <div className="hidden sm:block text-center">
              <div className="text-[9px] font-bold uppercase tracking-widest text-white/50">Best</div>
              <div className="font-mono-num text-sm font-bold text-emerald-300">
                {formatRaceTime(bestTimeSec)}
              </div>
            </div>
          )}

          <button
            onClick={onCancel}
            className="ml-1 inline-flex items-center gap-1 rounded-xl border border-rose-400/40 bg-rose-500/20 px-3 py-1.5 text-[11px] font-bold text-rose-200 hover:bg-rose-500/35 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" /> Quit
          </button>
        </div>
      </div>

      {/* Giant center 3-2-1-GO countdown or split banner */}
      <div className="flex flex-col items-center justify-center">
        {race.phase === 'countdown' && (
          <div className="animate-bounce text-center">
            <div className="font-display text-7xl sm:text-8xl font-black text-gold-gradient drop-shadow-[0_0_40px_rgba(255,216,107,0.85)]">
              {race.countdownValue > 0 ? race.countdownValue : 'GO!'}
            </div>
            <div className="mt-1 rounded-full bg-black/65 px-4 py-1 text-xs font-bold uppercase tracking-[0.28em] text-[#7efaff]">
              Hold W to launch · Shift for Twin-Turbo Nitro
            </div>
          </div>
        )}
        {race.phase === 'racing' && race.lastSplitText && (
          <div className="rounded-full border border-[#ffd86b]/55 bg-black/75 px-5 py-1.5 font-mono-num text-xs font-bold tracking-wider text-[#ffe59c] shadow-xl">
            <Flag className="mr-1.5 inline h-3.5 w-3.5 text-[#38e8ff]" />
            {race.lastSplitText}
          </div>
        )}
      </div>

      {/* Bottom target gate & twin-turbo Nitro gauge */}
      <div className="mx-auto flex flex-col items-center gap-2 pb-2">
        <div className="rounded-full border border-white/15 bg-black/65 px-4 py-1 text-xs font-semibold text-white/90">
          Next Gate: <span className="text-[#ffd86b] font-bold">{nextLabel}</span>
        </div>
        <div className="glass-dark flex items-center gap-4 rounded-2xl px-5 py-2.5 border border-[#38e8ff]/40">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-[#38e8ff]" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#7efaff]">
              NITRO [SHIFT]
            </span>
          </div>
          <div className="h-3 w-44 overflow-hidden rounded-full bg-white/10 p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#00d9ff] via-[#7efaff] to-[#ffd86b] transition-all duration-75"
              style={{ width: `${race.nitro}%` }}
            />
          </div>
          <span className="font-mono-num text-sm font-black text-white w-20 text-right">
            {race.speedMph} MPH
          </span>
        </div>
      </div>
    </div>
  );
};

interface RaceStartModalProps {
  best1Lap: number | null;
  best2Lap: number | null;
  onStart: (laps: 1 | 2) => void;
  onClose: () => void;
}

export const RaceStartModal: React.FC<RaceStartModalProps> = ({
  best1Lap,
  best2Lap,
  onStart,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <div className="glass-gold w-full max-w-xl rounded-3xl p-6 border border-[#38e8ff]/45">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/assets/portrait-carr.jpg"
              alt="Carr"
              className="h-14 w-14 rounded-2xl object-cover object-top border border-[#ffd86b]/55"
            />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7efaff]">
                12-Checkpoint Street Circuit
              </div>
              <h2 className="font-display text-2xl font-black text-gold-gradient">
                CARR&apos;S GRAND PRIX
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border border-white/15 bg-white/5 p-2 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm text-[#e8dec6]/85">
          &ldquo;Follow the glowing golden arrow above your roof through all 12 City of Gold gates. Each checkpoint refills +22% Twin-Turbo Nitro — hold <span className="font-mono-num text-[#7efaff]">SHIFT</span> on the straights to ignite the exhaust!&rdquo;
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-2xl border border-[#ffd86b]/35 bg-black/45 p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-bold text-[#ffe59c]">1-Lap Sprint</span>
                <Timer className="h-4 w-4 text-[#ffd86b]" />
              </div>
              <div className="mt-2 space-y-1 text-xs text-white/75 font-mono-num">
                <div className="flex justify-between"><span>Carr&apos;s Record:</span><span className="text-fuchsia-300">&le; 00:34.00 (₽1,400)</span></div>
                <div className="flex justify-between"><span>Gold Trophy:</span><span className="text-[#ffd86b]">&le; 00:42.00 (₽950)</span></div>
                <div className="flex justify-between"><span>Silver Trophy:</span><span className="text-slate-200">&le; 00:54.00 (₽600)</span></div>
              </div>
              {best1Lap !== null && (
                <div className="mt-2 text-[11px] font-mono-num text-emerald-300">
                  Personal Best: {formatRaceTime(best1Lap)}
                </div>
              )}
            </div>
            <button
              onClick={() => onStart(1)}
              className="btn-gold mt-4 w-full rounded-xl py-2.5 text-xs font-black uppercase tracking-widest cursor-pointer"
            >
              Launch 1-Lap Sprint
            </button>
          </div>

          <div className="rounded-2xl border border-[#38e8ff]/40 bg-black/45 p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-bold text-[#7efaff]">2-Lap Grand Prix</span>
                <Trophy className="h-4 w-4 text-[#38e8ff]" />
              </div>
              <div className="mt-2 space-y-1 text-xs text-white/75 font-mono-num">
                <div className="flex justify-between"><span>Carr&apos;s Record:</span><span className="text-fuchsia-300">&le; 01:05.28 (₽2,688)</span></div>
                <div className="flex justify-between"><span>Gold Trophy:</span><span className="text-[#ffd86b]">&le; 01:20.64 (₽1,824)</span></div>
                <div className="flex justify-between"><span>Silver Trophy:</span><span className="text-slate-200">&le; 01:43.68 (₽1,152)</span></div>
              </div>
              {best2Lap !== null && (
                <div className="mt-2 text-[11px] font-mono-num text-emerald-300">
                  Personal Best: {formatRaceTime(best2Lap)}
                </div>
              )}
            </div>
            <button
              onClick={() => onStart(2)}
              className="mt-4 w-full rounded-xl border border-[#38e8ff]/60 bg-[#38e8ff]/20 py-2.5 text-xs font-black uppercase tracking-widest text-[#baf8ff] hover:bg-[#38e8ff]/35 cursor-pointer"
            >
              Launch 2-Lap GP
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface RaceFinishModalProps {
  result: RaceResult;
  onReplay: (laps: 1 | 2) => void;
  onClose: () => void;
}

export const RaceFinishModal: React.FC<RaceFinishModalProps> = ({ result, onReplay, onClose }) => {
  const medalColor =
    result.medal === 'record'
      ? 'text-fuchsia-300'
      : result.medal === 'gold'
      ? 'text-[#ffd86b]'
      : result.medal === 'silver'
      ? 'text-slate-100'
      : 'text-amber-500';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-lg p-4">
      <div className="glass-gold w-full max-w-md rounded-3xl p-6 text-center border border-[#ffd86b]/55">
        <Trophy className={`mx-auto h-12 w-12 ${medalColor}`} />
        <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.26em] text-[#7efaff]">
          {result.laps}-Lap City of Gold Circuit
        </div>
        <h2 className={`font-display text-2xl font-black mt-1 ${medalColor}`}>{result.medalLabel}</h2>

        <div className="mt-4 rounded-2xl border border-white/10 bg-black/50 py-4">
          <div className="text-[10px] uppercase tracking-widest text-white/50">Official Time</div>
          <div className="font-mono-num text-4xl font-black text-white mt-0.5">
            {formatRaceTime(result.timeSeconds)}
          </div>
          {result.isNewBest && (
            <div className="mt-1 inline-block rounded-full bg-emerald-500/25 border border-emerald-400/50 px-3 py-0.5 text-[10px] font-bold text-emerald-200">
              NEW PERSONAL BEST!
            </div>
          )}
        </div>

        <div className="mt-3 rounded-xl border border-[#ffd86b]/35 bg-[#ffd86b]/10 py-2.5 text-sm font-bold text-[#ffe59c]">
          Prize Payout:{' '}
          <span className="font-mono-num text-base">+₽{result.rewardAurels.toLocaleString()}</span> Pokédollars
        </div>

        <div className="mt-5 flex gap-2.5">
          <button
            onClick={() => onReplay((result.laps === 2 ? 2 : 1) as 1 | 2)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#38e8ff]/50 bg-[#38e8ff]/15 py-2.5 text-xs font-bold uppercase tracking-wider text-[#baf8ff] hover:bg-[#38e8ff]/30 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Run Again
          </button>
          <button
            onClick={onClose}
            className="btn-gold flex-1 rounded-xl py-2.5 text-xs font-black uppercase tracking-wider cursor-pointer"
          >
            Back to City
          </button>
        </div>
      </div>
    </div>
  );
};
