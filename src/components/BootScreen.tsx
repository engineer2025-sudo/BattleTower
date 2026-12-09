import { useEffect, useRef, useState } from 'react';
import { Crown } from 'lucide-react';

interface Props {
  onDone: () => void;
}

const PRELOAD_ASSETS = [
  '/assets/hero-city-of-gold.jpg',
  '/assets/portrait-the-owner.jpg',
  '/assets/portrait-carr.jpg',
  '/assets/portrait-fabian.jpg',
  '/assets/portrait-radiance.jpg',
  '/assets/portrait-lord-context.jpg',
  '/assets/portrait-senior.jpg',
  '/assets/portrait-anika.jpg',
];

const TIPS = [
  'Tip: Your sole ACE deals 2.25× STAB damage when LOCKED-IN.',
  'Tip: Level 0 or 0/3 Lives means a permanent Battle T.O.W.E.R. ban.',
  'Tip: Anika screams AKSHAJ — sprint or press F to drive away.',
  "Tip: The Ancient Sword carries 1 TB of RAM. Yours could too.",
  'Tip: $1 equals ₽10,000 Pokédollars. The city is expensive.',
  'Tip: Watch THE OWNER — he glitters, then he is gone.',
];

/**
 * Luxury pre-title boot sequence: preloads key art + cast portraits with a
 * gold progress bar, then fades into the title screen.
 */
export function BootScreen({ onDone }: Props) {
  const [progress, setProgress] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(false);

  useEffect(() => {
    const total = PRELOAD_ASSETS.length;
    let loaded = 0;
    const bump = () => {
      loaded += 1;
      setProgress(Math.round((loaded / total) * 100));
    };
    PRELOAD_ASSETS.forEach((src) => {
      const img = new Image();
      img.onload = bump;
      img.onerror = bump;
      img.src = src;
    });

    const started = performance.now();
    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      setProgress(100);
      setLeaving(true);
      window.setTimeout(onDone, 620);
    };
    const check = window.setInterval(() => {
      const elapsed = performance.now() - started;
      if (loaded >= total || elapsed > 4200) {
        window.clearInterval(check);
        const remain = Math.max(0, 1150 - elapsed);
        window.setTimeout(finish, remain);
      } else {
        // Ease the bar forward so it never feels stalled on fast loads
        setProgress((p) => Math.max(p, Math.min(92, Math.floor((elapsed / 1150) * 88))));
      }
    }, 60);

    const tipTimer = window.setInterval(() => setTipIndex((i) => (i + 1) % TIPS.length), 2100);

    return () => {
      window.clearInterval(check);
      window.clearInterval(tipTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#07060a] transition-opacity duration-[600ms] ease-out ${
        leaving ? 'opacity-0' : 'opacity-100'
      }`}
      aria-hidden={leaving}
    >
      {/* Ambient glow */}
      <div
        className="absolute w-[42rem] h-[42rem] rounded-full animate-glow-orb pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(244,207,106,0.16) 0%, rgba(201,145,36,0.07) 42%, transparent 70%)',
        }}
      />
      <img
        src="/assets/hero-city-of-gold.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-25 blur-[10px] scale-110 pointer-events-none"
        draggable={false}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#07060a]/70 via-[#07060a]/40 to-[#07060a] pointer-events-none" />
      <div className="absolute inset-0 title-scanlines opacity-60 pointer-events-none" />

      {/* Logo lockup */}
      <div className="relative flex flex-col items-center">
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border border-gold-300/55 bg-black/60 backdrop-blur-md flex items-center justify-center shadow-[0_0_60px_rgba(244,207,106,0.35)] mb-6">
          <Crown className="w-8 h-8 sm:w-10 sm:h-10 text-gold-300" strokeWidth={1.6} />
        </div>
        <h1 className="font-display font-extrabold leading-[0.9] text-center tracking-[0.05em]">
          <span className="block text-6xl sm:text-7xl text-sheen">BATTLE</span>
          <span className="block text-6xl sm:text-7xl text-sheen">TOWER</span>
        </h1>
        <p className="mt-3 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.58em] text-white/75">
          City of Gold
        </p>

        {/* Progress rail */}
        <div className="mt-8 w-64 sm:w-80">
          <div className="flex items-end justify-between mb-1.5">
            <span className="text-[9px] uppercase tracking-[0.32em] text-gold-300/90 font-bold">
              Loading the City
            </span>
            <span className="font-mono-num text-[10px] text-gold-200">{progress}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-gold-600 via-gold-300 to-[#fff8dc] transition-[width] duration-150 ease-out shadow-[0_0_12px_rgba(244,207,106,0.65)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <p className="mt-5 h-4 text-[10px] sm:text-[11px] text-amber-100/55 tracking-wide transition-opacity duration-300">
          {TIPS[tipIndex]}
        </p>
      </div>

      <p className="absolute bottom-5 text-[8px] uppercase tracking-[0.34em] text-white/35">
        v5.2 · Build 52 · 3D PBR · Golden Hour Awaits
      </p>
    </div>
  );
}
