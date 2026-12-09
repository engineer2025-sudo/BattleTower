import { useEffect, useRef, useState } from 'react';
import { Crown, Gamepad2, Play, RotateCcw, Sparkles, Swords, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import type { GameSaveState } from '../types/game';
import { VICE_SPECIES } from '../data/vices';

interface Props {
  existingSave: GameSaveState | null;
  onNewGame: () => void;
  onContinue: () => void;
}

const TICKER_ITEMS = [
  '23 REAL-TIME FAKÉMON',
  "CARR'S 12-CHECKPOINT STREET CIRCUIT",
  'EL DORADO GRAND CASINO',
  'LA BOUTIQUE COUTURE',
  'THE ANIKA SERIES · 6 EPISODES',
  'ANCIENT SWORD = 1 TB RAM',
  '₽10,000 = $1 POKÉDOLLARS',
  '10-FLOOR BATTLE TOWER',
  '3 LIVES · LEVEL 0 = BAN',
  'SAME SUN, SAME GOLD, SAME CITY',
];

const CAMEOS = [
  { name: 'THE OWNER', src: '/assets/portrait-the-owner.jpg' },
  { name: 'Carr', src: '/assets/portrait-carr.jpg' },
  { name: 'Fabian', src: '/assets/portrait-fabian.jpg' },
  { name: 'Radiance', src: '/assets/portrait-radiance.jpg' },
  { name: 'Context (L)', src: '/assets/portrait-lord-context.jpg' },
  { name: 'Senior (L)', src: '/assets/portrait-senior.jpg' },
  { name: 'Anika', src: '/assets/portrait-anika.jpg' },
];

/** Ambient golden ember field rendered on a lightweight 2D canvas (no WebGL cost on the title). */
function EmberCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    type Ember = {
      x: number; y: number; r: number; vy: number; sway: number;
      phase: number; speed: number; hue: number; alpha: number;
    };
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const spawn = (anywhereY: boolean): Ember => ({
      x: rand(0, width || window.innerWidth),
      y: anywhereY ? rand(0, height || window.innerHeight) : (height || window.innerHeight) + rand(4, 60),
      r: rand(0.7, 2.6),
      vy: rand(0.18, 0.62),
      sway: rand(12, 46),
      phase: rand(0, Math.PI * 2),
      speed: rand(0.4, 1.15),
      hue: rand(38, 52),
      alpha: rand(0.35, 0.95),
    });
    const COUNT = 90;
    const embers: Ember[] = Array.from({ length: COUNT }, () => spawn(true));
    let t = 0;

    const frame = () => {
      t += 0.016;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';
      for (const e of embers) {
        e.y -= e.vy;
        e.phase += 0.012 * e.speed;
        const sway = Math.sin(e.phase) * e.sway * 0.08;
        const flicker = 0.72 + 0.28 * Math.sin(t * 2.1 * e.speed + e.phase * 3);
        if (e.y < -12) {
          Object.assign(e, spawn(false));
          continue;
        }
        const glow = ctx.createRadialGradient(e.x + sway, e.y, 0, e.x + sway, e.y, e.r * 4.6);
        glow.addColorStop(0, `hsla(${e.hue}, 100%, 78%, ${e.alpha * flicker})`);
        glow.addColorStop(0.45, `hsla(${e.hue}, 95%, 58%, ${e.alpha * flicker * 0.42})`);
        glow.addColorStop(1, 'hsla(42, 90%, 50%, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(e.x + sway, e.y, e.r * 4.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
}

export function TitleScreen({ existingSave, onNewGame, onContinue }: Props) {
  const [musicMuted, setMusicMuted] = useState(() => soundEngine.isMusicMuted());
  const savedVice = existingSave ? existingSave.squad[existingSave.activeViceIndex] : null;
  const savedSpecies = savedVice ? VICE_SPECIES[savedVice.speciesId] : null;

  const primaryAction = existingSave ? onContinue : onNewGame;

  // Enter / Space launches the primary action, like a classic arcade "press start"
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        soundEngine.unlock();
        soundEngine.playClick();
        primaryAction();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existingSave]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#09080c] select-none">
      {/* Full-bleed AAA Key Art with slow Ken Burns drift */}
      <img
        src="/assets/hero-city-of-gold.jpg"
        alt="The City of Gold at sunset — gilded skyscrapers, the Battle Tower, and the marina"
        className="absolute inset-0 w-full h-full object-cover object-center animate-ken-burns"
        draggable={false}
      />

      {/* Cinematic grade: sky glow, bottom scrim, left readability vignette, scanlines, inner frame */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 63% 22%, rgba(255, 214, 118, 0.34) 0%, rgba(255, 190, 92, 0.10) 34%, transparent 62%)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(8,6,13,0.72) 0%, rgba(14,9,20,0.10) 26%, rgba(10,7,15,0.18) 52%, rgba(8,6,12,0.66) 78%, rgba(5,4,9,0.97) 100%)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(96deg, rgba(5,4,9,0.88) 0%, rgba(6,5,10,0.55) 30%, rgba(6,5,10,0.08) 58%, transparent 76%)',
        }}
      />
      <div className="absolute inset-0 pointer-events-none title-scanlines opacity-70" />
      <div className="absolute inset-0 pointer-events-none title-frame" />

      {/* Floating golden embers */}
      <EmberCanvas />

      {/* Breathing glow behind the title lockup */}
      <div
        className="absolute left-[-8%] bottom-[16%] w-[46rem] h-[46rem] rounded-full pointer-events-none animate-glow-orb"
        style={{
          background:
            'radial-gradient(circle, rgba(244,207,106,0.22) 0%, rgba(201,145,36,0.10) 38%, transparent 68%)',
        }}
      />

      {/* ═══ TOP BAR — edition + system chips ═══ */}
      <header className="absolute top-0 inset-x-0 z-10 flex items-center justify-between px-5 sm:px-10 pt-5 sm:pt-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl border border-gold-300/60 bg-black/55 backdrop-blur-md flex items-center justify-center shadow-[0_0_28px_rgba(244,207,106,0.4)]">
            <Crown className="w-5 h-5 text-gold-300" />
          </div>
          <div className="leading-tight">
            <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.34em] text-gold-200 font-bold">
              Battle Tower
            </p>
            <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.26em] text-white/55">
              City of Gold · Special Edition
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/55 border border-gold-300/30 backdrop-blur-md text-[9px] uppercase tracking-[0.22em] text-gold-200/90">
            <Swords className="w-3 h-3" /> 3D PBR · HDR Bloom · 60 FPS
          </span>
          <button
            onClick={() => {
              const next = !musicMuted;
              setMusicMuted(next);
              soundEngine.setMusicMuted(next);
              if (!next) {
                soundEngine.unlock();
                soundEngine.playClick();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/55 border border-gold-300/35 backdrop-blur-md text-[9px] uppercase tracking-[0.22em] text-gold-200/90 hover:border-gold-300/70 hover:text-gold-100 transition cursor-pointer"
            title={musicMuted ? 'Music off — tap to unmute the anthem' : 'Music on — tap to mute the anthem'}
          >
            {musicMuted ? <VolumeX className="w-3 h-3 text-gold-300" /> : <Volume2 className="w-3 h-3 text-gold-300" />}
            {musicMuted ? 'Score Off' : 'Score On'}
          </button>
        </div>
      </header>

      {/* ═══ MAIN LOCKUP — left poster column ═══ */}
      <main className="absolute inset-0 z-10 flex flex-col justify-end px-5 sm:px-10 lg:px-14 pb-16 sm:pb-20">
        <div className="max-w-2xl">
          <div className="animate-rise-in rise-d1 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/60 border border-gold-300/45 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-gold-300" />
            <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.3em] text-gold-200">
              Welcome to the City of Gold
            </span>
          </div>

          <h1 className="animate-rise-in rise-d2 mt-3 font-display font-extrabold leading-[0.88] tracking-[0.04em] drop-shadow-[0_14px_44px_rgba(0,0,0,0.85)]">
            <span className="block text-[64px] sm:text-8xl lg:text-[112px] text-sheen">BATTLE</span>
            <span className="block text-[64px] sm:text-8xl lg:text-[112px] text-sheen">TOWER</span>
          </h1>
          <p className="animate-rise-in rise-d2 mt-2 text-[10px] sm:text-xs font-bold uppercase tracking-[0.62em] text-white/80 pl-1">
            — City of Gold —
          </p>

          <p className="animate-rise-in rise-d3 mt-4 text-xs sm:text-sm text-amber-50/85 max-w-md leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
            Bond with your signature <span className="text-gold-300 font-semibold">Vice</span>, cruise supercars down
            Aurelia Grand Boulevard, outrun <span className="text-gold-200">Anika</span>, and ascend the gilded
            skyline — one floor at a time.
          </p>

          {/* CTA cluster */}
          <div className="animate-rise-in rise-d3 mt-6 flex flex-wrap items-center gap-3">
            {existingSave ? (
              <>
                <button
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playClick();
                    onContinue();
                  }}
                  className="btn-gold px-7 sm:px-8 py-4 rounded-2xl flex items-center gap-3 text-xs sm:text-sm cursor-pointer shadow-[0_16px_44px_rgba(212,156,42,0.4)]"
                >
                  <Play className="w-5 h-5 fill-current" />
                  Continue · {existingSave.username}
                </button>
                <button
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playClick();
                    onNewGame();
                  }}
                  className="px-5 sm:px-6 py-4 rounded-2xl glass-gold text-gold-100 hover:border-gold-300/70 hover:text-white transition flex items-center gap-2 text-[11px] sm:text-xs font-bold tracking-[0.18em] uppercase cursor-pointer"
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
                className="btn-gold px-8 sm:px-10 py-[1.1rem] rounded-2xl flex items-center gap-3 text-xs sm:text-base cursor-pointer shadow-[0_18px_48px_rgba(212,156,42,0.45)]"
              >
                <Play className="w-5 h-5 fill-current" />
                Enter the City of Gold
              </button>
            )}
            <div className="flex items-center gap-2 text-[9px] sm:text-[10px] uppercase tracking-[0.3em] text-gold-200/80 pl-1">
              <Gamepad2 className="w-4 h-4 text-gold-300" />
              <span className="animate-blink-soft">Press Enter</span>
            </div>
          </div>
          <p className="mt-3 text-[8px] sm:text-[9px] text-white/40 tracking-wide">
            Anthem: “Gold Rush” (original). Own the licensed track? Drop your copy at{' '}
            <span className="text-gold-200/70 font-mono-num">/assets/music/dhurandhar.mp3</span> — it plays automatically.
          </p>
        </div>
      </main>

      {/* ═══ RIGHT RAIL — save card + cast (anchored above the ticker) ═══ */}
      <aside className="absolute z-10 right-5 sm:right-10 lg:right-14 bottom-16 sm:bottom-20 flex flex-col items-end gap-3 max-w-xs">
        {existingSave && savedVice && savedSpecies && (
          <div className="animate-rise-in rise-d3 glass-gold rounded-2xl px-4 py-3 flex items-center gap-3 w-full">
            <div className="w-12 h-12 rounded-xl overflow-hidden border border-gold-300/45 shrink-0 bg-black/55">
              {savedSpecies.portrait && (
                <img src={savedSpecies.portrait} alt={savedSpecies.name} className="w-full h-full object-cover" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[9px] uppercase tracking-[0.24em] text-gold-300 font-bold">Saved Profile</p>
              <p className="text-xs sm:text-[13px] font-semibold text-white truncate">
                {existingSave.username} · {savedSpecies.name} Lv.{savedVice.level}
              </p>
              <p className="text-[10px] sm:text-[11px] text-white/60 font-mono-num">
                ₽{existingSave.aurels.toLocaleString()} · Tower {existingSave.highestTowerFloor}/10 · {existingSave.lives}/3 Lives
              </p>
            </div>
          </div>
        )}

        <div className="animate-rise-in rise-d4 hidden sm:flex items-end gap-1.5">
          {CAMEOS.map((c) => (
            <div
              key={c.name}
              className="group relative w-11 lg:w-12 h-14 lg:h-[4.25rem] rounded-xl overflow-hidden border border-gold-300/40 shadow-[0_10px_24px_rgba(0,0,0,0.6)] bg-black/60 transition-transform duration-300 hover:-translate-y-1.5 hover:border-gold-300/80"
              title={c.name}
            >
              <img
                src={c.src}
                alt={c.name}
                loading="lazy"
                className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-500"
                draggable={false}
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/35 to-transparent pt-3 pb-0.5 px-0.5 text-[8px] text-center font-bold tracking-wider text-gold-100 uppercase leading-tight">
                {c.name}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* ═══ BOTTOM TICKER — scrolling city bulletin ═══ */}
      <div className="absolute z-10 bottom-0 inset-x-0 h-9 sm:h-10 border-t border-gold-300/25 bg-black/80 backdrop-blur-md flex items-stretch overflow-hidden">
        <div className="hidden sm:flex items-center px-4 shrink-0 border-r border-gold-300/25 bg-gold-400/10">
          <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.3em] text-gold-300 whitespace-nowrap">
            Live Wire
          </span>
        </div>
        <div className="relative flex-1 flex items-center overflow-hidden">
          <div className="animate-ticker whitespace-nowrap flex items-center">
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
              <span key={i} className="mx-6 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.26em] text-amber-100/70">
                <span className="text-gold-400 mr-6">✦</span>
                {item}
              </span>
            ))}
          </div>
        </div>
        <div className="hidden sm:flex items-center px-4 shrink-0 border-l border-gold-300/25">
          <span className="text-[8px] uppercase tracking-[0.24em] text-white/45 whitespace-nowrap">
            v5.2 · Build 52 · WebGL Metal
          </span>
        </div>
      </div>
    </div>
  );
}
