import { AlertTriangle, HeartPulse, ShieldCheck, Skull, Syringe } from 'lucide-react';

interface Props {
  chaseActive: boolean;
  chaseDistance: number;
  chaseLine: string;
  virusActive: boolean;
  virusPhase: 'alive' | 'dead' | 'revived';
  virusCycle: number;
  virusMaxCycles: number;
  totalVirusDeaths: number;
  statusBannerText: string;
  patchCount: number;
  tonicCount: number;
  onCureWithPatch: () => void;
  onOpenSeries: () => void;
}

/**
 * Non-blocking comedic HUD overlay for:
 *  1) Anika yelling "AKSHAJ!!" and actively chasing the player through the City of Gold.
 *  2) The Anika Virus (hilarious fake-death & instant-revive loop — canon 3 lives stay 100% protected!).
 */
export function AnikaVirusOverlay({
  chaseActive,
  chaseDistance,
  chaseLine,
  virusActive,
  virusPhase,
  virusCycle,
  virusMaxCycles,
  totalVirusDeaths,
  statusBannerText,
  patchCount,
  tonicCount,
  onCureWithPatch,
  onOpenSeries,
}: Props) {
  if (!chaseActive && !virusActive) return null;

  return (
    <>
      {/* Dramatic glitch tint when fake-dead or freshly revived */}
      {virusActive && virusPhase === 'dead' && (
        <div
          className="fixed inset-0 z-30 pointer-events-none flex items-center justify-center transition-opacity duration-150"
          style={{
            background:
              'radial-gradient(circle at center, rgba(236,72,153,0.18) 0%, rgba(120,10,55,0.58) 100%)',
          }}
        >
          <div className="px-8 py-5 rounded-3xl border-2 border-pink-400/80 bg-black/82 backdrop-blur-md text-center shadow-[0_0_60px_rgba(236,72,153,0.55)] animate-bounce">
            <div className="flex items-center justify-center gap-2 text-pink-400 text-xs font-black tracking-[0.28em] uppercase">
              <Skull className="w-4 h-4" /> ANIKA VIRUS · FAKE DEATH #{totalVirusDeaths}
            </div>
            <div className="mt-1 text-3xl sm:text-5xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-pink-300 via-rose-400 to-amber-300 font-['Cinzel']">
              AKSHAJ&apos;D!
            </div>
            <div className="mt-1.5 text-xs sm:text-sm text-pink-100/95 font-semibold">
              {statusBannerText}
            </div>
            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-bold text-emerald-200">
              <ShieldCheck className="w-3 h-3" /> Canon 3 Lives Protected · Auto-Reviving...
            </div>
          </div>
        </div>
      )}

      {virusActive && virusPhase === 'revived' && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
          <div className="px-5 py-2.5 rounded-2xl border border-emerald-300/60 bg-black/80 backdrop-blur-md text-center shadow-[0_0_35px_rgba(52,211,153,0.4)]">
            <div className="flex items-center justify-center gap-1.5 text-emerald-300 font-black text-sm tracking-wider uppercase">
              <HeartPulse className="w-4 h-4 animate-pulse" /> REVIVED!! (Cycle {virusCycle}/{virusMaxCycles})
            </div>
            <div className="text-[11px] text-emerald-100/90 mt-0.5">{statusBannerText}</div>
          </div>
        </div>
      )}

      {/* Active Anika "AKSHAJ!!" Chase Alert Pill */}
      {chaseActive && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-30 pointer-events-auto max-w-md w-[92vw]">
          <div className="rounded-2xl border-2 border-pink-400/80 bg-[#1a0715]/92 backdrop-blur-md px-3.5 py-2.5 shadow-[0_0_40px_rgba(236,72,153,0.5)] flex items-center gap-3">
            <img
              src="/assets/portrait-anika.jpg"
              alt="Anika"
              className="w-11 h-11 rounded-xl object-cover border border-pink-300/80 animate-pulse shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-pink-300 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> ANIKA CHASE ACTIVE
                </span>
                <span className="text-[11px] font-mono font-bold text-amber-200">
                  {chaseDistance}m / 52m escape
                </span>
              </div>
              <div className="text-sm font-black text-white truncate">“{chaseLine}”</div>
              <div className="text-[10px] text-pink-100/75">
                Sprint <kbd className="px-1 rounded bg-white/15">Shift</kbd> or drive{' '}
                <kbd className="px-1 rounded bg-white/15">F</kbd> + Nitro to escape!
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Compact Virus Status / Quick-Cure Pill */}
      {virusActive && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
          <div className="rounded-2xl border border-pink-400/60 bg-black/85 backdrop-blur-md px-4 py-2 flex flex-wrap items-center gap-3 shadow-2xl">
            <span className="text-xs font-bold text-pink-200 flex items-center gap-1.5">
              <Skull className="w-3.5 h-3.5 text-pink-400 animate-spin" />
              Anika Virus ({virusCycle}/{virusMaxCycles})
            </span>
            {patchCount > 0 || tonicCount > 0 ? (
              <button
                onClick={onCureWithPatch}
                className="px-3 py-1 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-black text-[11px] font-black flex items-center gap-1 cursor-pointer"
              >
                <Syringe className="w-3 h-3" />
                {patchCount > 0 ? `Use Patch (${patchCount})` : `Use Tonic (${tonicCount})`}
              </button>
            ) : (
              <span className="text-[10px] text-white/70">
                Touch Fountain or ride it out!
              </span>
            )}
            <button
              onClick={onOpenSeries}
              className="px-2.5 py-1 rounded-lg bg-pink-500/25 hover:bg-pink-500/40 border border-pink-400/40 text-[10px] font-bold text-pink-100 cursor-pointer"
            >
              Series [K]
            </button>
          </div>
        </div>
      )}
    </>
  );
}
