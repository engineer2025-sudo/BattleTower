import { Ban, RotateCcw, ShieldCheck } from 'lucide-react';

interface Props {
  username: string;
  reason: string;
  onStartFresh: () => void;
  onPardon: () => void;
}

export function BannedOverlay({ username, reason, onStartFresh, onPardon }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/94 backdrop-blur-xl p-4">
      <div className="w-full max-w-lg rounded-3xl border-2 border-rose-500/75 bg-gradient-to-b from-[#2a0710] via-[#13060a] to-black p-7 text-center shadow-[0_0_80px_rgba(244,63,94,0.45)]">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-400/60 flex items-center justify-center">
          <Ban className="w-9 h-9 text-rose-400" />
        </div>

        <div className="mt-4 text-[10px] font-mono-num font-bold uppercase tracking-[0.35em] text-rose-400">
          OFFICIAL BATTLE T.O.W.E.R. ENFORCEMENT
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-black text-white tracking-wider mt-1">
          YOU ARE BANNED
        </h1>
        <p className="mt-2 text-xs font-mono-num text-rose-200/80">
          CHALLENGER: <span className="font-bold text-white">{username}</span>
        </p>

        <div className="mt-5 rounded-2xl border border-rose-400/35 bg-black/60 p-4 text-sm text-rose-100 leading-relaxed">
          {reason}
        </div>

        <p className="mt-3 text-[11px] text-white/50">
          Assessment I Rule: Running out of all 3 lives <strong>OR</strong> dropping below Level 1 (reaching Level 0) results in an official Battle T.O.W.E.R. ban.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
          <button
            onClick={onStartFresh}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-500 py-3 px-4 text-xs font-black uppercase tracking-wider text-white cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> New Save (3 Lives)
          </button>
          <button
            onClick={onPardon}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-gold-300/50 bg-gold-400/15 hover:bg-gold-400/25 py-3 px-4 text-xs font-bold uppercase tracking-wider text-gold-100 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" /> Appeal Ban (+3 Lives)
          </button>
        </div>
      </div>
    </div>
  );
}
