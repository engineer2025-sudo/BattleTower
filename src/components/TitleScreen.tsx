import { Crown, Play, RotateCcw, Sparkles } from 'lucide-react';
import { m } from 'motion/react';
import { soundEngine } from '../audio/soundEngine';
import type { GameSaveState } from '../types/game';
import { VICE_SPECIES } from '../data/vices';

interface Props {
  existingSave: GameSaveState | null;
  onNewGame: () => void;
  onContinue: () => void;
}

export function TitleScreen({ existingSave, onNewGame, onContinue }: Props) {
  const savedVice = existingSave ? existingSave.squad[existingSave.activeViceIndex] : null;
  const savedSpecies = savedVice ? VICE_SPECIES[savedVice.speciesId] : null;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#09080c] flex flex-col justify-between">
      {/* Full-bleed AAA Key Art Backdrop */}
      <img
        src="/assets/hero-city-of-gold.jpg"
        alt="The City of Gold"
        className="absolute inset-0 w-full h-full object-cover object-center scale-[1.03] transition-transform duration-[14000ms] ease-out"
      />

      {/* Rich Sunset Vignette & Bottom Readability Scrim */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(10,8,16,0.52) 0%, rgba(16,10,24,0.16) 40%, rgba(9,7,14,0.78) 80%, rgba(7,6,11,0.96) 100%)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 64% 28%, rgba(255, 200, 102, 0.16) 0%, transparent 56%)',
        }}
      />

      {/* Top Edition Bar */}
      <header className="relative z-10 flex items-center justify-between px-6 sm:px-12 pt-7">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full border border-gold-300/60 bg-black/45 backdrop-blur-md flex items-center justify-center shadow-[0_0_24px_rgba(244,207,106,0.35)]">
            <Crown className="w-4 h-4 text-gold-300" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.32em] text-gold-200/90 font-semibold">
              3D PBR · HDR Bloom Engine
            </p>
            <p className="text-xs text-white/60">Open-World Vice Battler RPG</p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-5 text-[11px] uppercase tracking-[0.22em] text-gold-100/80">
          <span>La Boutique</span>
          <span className="w-1 h-1 rounded-full bg-gold-400" />
          <span>El Dorado Casino</span>
          <span className="w-1 h-1 rounded-full bg-gold-400" />
          <span>10-Floor Tower</span>
        </div>
      </header>

      {/* Main Hero Lockup — Bottom Left GTA-6 Poster Framing */}
      <m.main
        initial={{ opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 180, damping: 24 }}
        className="relative z-10 px-6 sm:px-12 pb-10 sm:pb-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8"
      >
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/55 border border-gold-300/40 backdrop-blur-md mb-4">
            <Sparkles className="w-3.5 h-3.5 text-gold-300" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-200">
              Welcome to the City of Gold
            </span>
          </div>

          <h1
            className="font-display font-extrabold tracking-[0.06em] leading-[0.94] text-5xl sm:text-7xl lg:text-[84px] text-gold-gradient drop-shadow-[0_12px_36px_rgba(0,0,0,0.75)]"
          >
            BATTLE
            <br />
            TOWER
          </h1>

          <p className="mt-4 text-sm sm:text-base text-amber-50/85 max-w-xl leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            Bond with your signature <span className="text-gold-300 font-semibold">Vice</span>, roll your fate from{' '}
            <span className="font-mono-num text-gold-200">1–100</span> or pick your tier from{' '}
            <span className="font-mono-num text-gold-200">1–10</span>, tailor bespoke drip at{' '}
            <span className="text-white font-medium">La Boutique</span>, test your fortune at{' '}
            <span className="text-white font-medium">El Dorado Casino</span>, outplay{' '}
            <span className="text-gold-200">Carr</span> &amp; <span className="text-gold-200">Gentleman Fabian</span>,
            and ascend the gilded skyline.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            {existingSave ? (
              <>
                <button
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playClick();
                    onContinue();
                  }}
                  className="btn-gold px-7 py-3.5 rounded-xl flex items-center gap-3 text-sm cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Continue as {existingSave.username}
                </button>
                <button
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playClick();
                    onNewGame();
                  }}
                  className="px-6 py-3.5 rounded-xl glass-gold text-gold-100 hover:border-gold-300/70 transition flex items-center gap-2.5 text-sm font-semibold tracking-wider uppercase cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-gold-300" />
                  New Legend
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playClick();
                  onNewGame();
                }}
                className="btn-gold px-9 py-4 rounded-xl flex items-center gap-3 text-sm sm:text-base cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                Enter the City of Gold
              </button>
            )}
          </div>
        </div>

        {/* Character Cameo Strip / Resume Card */}
        <div className="flex flex-col items-start lg:items-end gap-3">
          {existingSave && savedVice && savedSpecies && (
            <div className="glass-gold rounded-2xl px-4 py-3 flex items-center gap-3.5 max-w-xs">
              <div className="w-11 h-11 rounded-xl overflow-hidden border border-gold-300/40 shrink-0 bg-black/50">
                {savedSpecies.portrait && (
                  <img
                    src={savedSpecies.portrait}
                    alt={savedSpecies.name}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.2em] text-gold-300 font-semibold">
                  Saved Profile
                </p>
                <p className="text-sm font-semibold text-white truncate">
                  {existingSave.username} · {savedSpecies.name} Lv.{savedVice.level}
                </p>
                <p className="text-xs text-white/65 font-mono-num">
                  ₽{existingSave.aurels.toLocaleString()} · Floor {existingSave.highestTowerFloor}/10
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { name: 'THE OWNER', src: '/assets/portrait-the-owner.jpg' },
              { name: 'Carr', src: '/assets/portrait-carr.jpg' },
              { name: 'Fabian', src: '/assets/portrait-fabian.jpg' },
              { name: 'Radiance', src: '/assets/portrait-radiance.jpg' },
              { name: 'Context (L)', src: '/assets/portrait-lord-context.jpg' },
              { name: 'Senior (L)', src: '/assets/portrait-senior.jpg' },
              { name: 'Anika', src: '/assets/portrait-anika.jpg' },
            ].map((c) => (
              <div
                key={c.name}
                className="group relative w-12 h-14 sm:w-14 sm:h-16 rounded-xl overflow-hidden border border-gold-300/45 shadow-lg bg-black/60"
                title={c.name}
              >
                <img
                  src={c.src}
                  alt={c.name}
                  className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-1 py-0.5 text-[9px] text-center font-semibold tracking-wider text-gold-100 uppercase">
                  {c.name}
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] tracking-[0.18em] uppercase text-white/50">
            WASD Move · Mouse Drag Camera · F Drive Supercar · E Interact
          </p>
        </div>
      </m.main>
    </div>
  );
}
