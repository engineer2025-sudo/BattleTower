import React, { useEffect, useState } from 'react';
import { Sparkles, ArrowRight, Crown, Check } from 'lucide-react';
import { getEvolutionTier, VICE_SPECIES } from '../data/vices';
import { ViceTurntable } from './ViceTurntable';
import type { EvolutionStage, ViceId } from '../types/game';

export interface EvolutionEventData {
  speciesId: ViceId;
  fromStage: EvolutionStage;
  toStage: EvolutionStage;
  oldStats: { maxHp: number; atk: number; def: number; spd: number };
  newStats: { maxHp: number; atk: number; def: number; spd: number };
}

interface EvolutionOverlayProps {
  event: EvolutionEventData;
  onClose: () => void;
}

export const EvolutionOverlay: React.FC<EvolutionOverlayProps> = ({ event, onClose }) => {
  const [revealed, setRevealed] = useState(false);
  const [flash, setFlash] = useState(false);

  const sp = VICE_SPECIES[event.speciesId];
  const fromTier = getEvolutionTier(event.speciesId, event.fromStage);
  const toTier = getEvolutionTier(event.speciesId, event.toStage);

  useEffect(() => {
    const t1 = window.setTimeout(() => setFlash(true), 1150);
    const t2 = window.setTimeout(() => setRevealed(true), 1450);
    const t3 = window.setTimeout(() => setFlash(false), 1850);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [event]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 backdrop-blur-xl p-4">
      {flash && (
        <div className="pointer-events-none fixed inset-0 z-50 bg-gradient-to-br from-[#fff5cc] via-[#ffd86b] to-white animate-pulse" />
      )}

      <div className="glass-gold relative w-full max-w-2xl rounded-3xl p-6 sm:p-8 text-center border border-[#f4cf6a]/55 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            background: `radial-gradient(circle at 50% 35%, ${sp.emissiveColor}, transparent 65%)`,
          }}
        />

        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#f4cf6a]/15 border border-[#f4cf6a]/45 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.26em] text-[#ffe59c] mb-3">
            {event.toStage === 3 ? <Crown className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
            {revealed ? `EVOLUTION COMPLETE · STAGE ${event.toStage}` : 'ASCENDANCY IN PROGRESS...'}
          </div>

          <h2 className="font-display text-3xl sm:text-4xl font-black text-gold-gradient tracking-wider">
            {revealed ? toTier.formName.toUpperCase() : fromTier.formName.toUpperCase()}
          </h2>
          <p className="text-sm text-[#e7dcc0]/80 mt-1">
            {revealed
              ? `${toTier.titleSuffix} · +${Math.round(toTier.ultimateBonus * 100)}% Ultimate Power`
              : `${sp.name} is resonating with golden-hour energy...`}
          </p>

          <div className="relative mx-auto mt-5 h-72 w-full max-w-md rounded-2xl border border-[#f4cf6a]/30 bg-black/50 overflow-hidden">
            <ViceTurntable
              speciesId={event.speciesId}
              evolutionStage={revealed ? event.toStage : event.fromStage}
              scale={revealed ? 0.86 : 0.96}
              className="h-full w-full"
            />
            {!revealed && (
              <div className="pointer-events-none absolute inset-0 bg-[#ffd86b]/15 animate-pulse" />
            )}
          </div>

          {revealed ? (
            <>
              <div className="mt-5 grid grid-cols-4 gap-2.5 text-center">
                {(
                  [
                    { label: 'MAX HP', o: event.oldStats.maxHp, n: event.newStats.maxHp, c: 'text-emerald-300' },
                    { label: 'ATTACK', o: event.oldStats.atk, n: event.newStats.atk, c: 'text-amber-300' },
                    { label: 'DEFENSE', o: event.oldStats.def, n: event.newStats.def, c: 'text-sky-300' },
                    { label: 'SPEED', o: event.oldStats.spd, n: event.newStats.spd, c: 'text-fuchsia-300' },
                  ] as const
                ).map((row) => (
                  <div key={row.label} className="rounded-xl border border-white/10 bg-black/45 p-2.5">
                    <div className="text-[9px] font-bold tracking-widest text-white/50">{row.label}</div>
                    <div className="mt-1 flex items-center justify-center gap-1 font-mono text-xs text-white/60">
                      <span>{row.o}</span>
                      <ArrowRight className="h-3 w-3 text-[#f4cf6a]" />
                      <span className={`font-bold text-sm ${row.c}`}>{row.n}</span>
                    </div>
                    <div className="text-[10px] font-mono text-emerald-300">+{row.n - row.o}</div>
                  </div>
                ))}
              </div>

              <p className="mt-3 text-xs text-white/70">
                3D model updated in exploration, walk-in interiors &amp; Battle Tower penthouse arena:{' '}
                <span className="text-[#ffe399]">{toTier.auraDescription}</span>
              </p>

              <button
                onClick={onClose}
                className="btn-gold mt-5 inline-flex items-center gap-2 rounded-2xl px-8 py-3 text-sm font-black uppercase tracking-widest"
              >
                <Check className="h-4 w-4" /> Continue with {toTier.formName}
              </button>
            </>
          ) : (
            <div className="mt-5 text-xs uppercase tracking-[0.25em] text-[#ffd86b] animate-pulse">
              Forging Stage {event.toStage} 3D Aura Geometry...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
