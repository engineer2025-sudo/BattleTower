import { useEffect, useRef, useState } from 'react';
import { m } from 'motion/react';
import { Crown, Play, RotateCcw, Sparkles, Volume2 } from 'lucide-react';

interface Props {
  username: string;
  onFinishAndVanish: () => void;
}

const BARS = Array.from({ length: 22 }, (_, i) => i);

/**
 * Epic cinematic encounter for THE OWNER.
 * Greets the player, plays the user's official attached voice recording
 * (/assets/owner-recording.ogg with 24kHz PCM .wav fallback for older macOS Safari),
 * then dramatically dissolves THE OWNER out of the City of Gold.
 */
export function OwnerEncounterOverlay({ username, onFinishAndVanish }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const vanishTimerRef = useRef<number | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'vanishing'>('ready');
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(6.42);
  const [needsClick, setNeedsClick] = useState(false);

  const triggerVanish = () => {
    setPhase('vanishing');
    if (vanishTimerRef.current) window.clearTimeout(vanishTimerRef.current);
    vanishTimerRef.current = window.setTimeout(() => {
      onFinishAndVanish();
    }, 1500);
  };

  const startPlayback = () => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = 0;
    setProgress(0);
    setNeedsClick(false);
    const p = el.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        setPhase('playing');
      }).catch(() => {
        setNeedsClick(true);
        setPhase('ready');
      });
    } else {
      setPhase('playing');
    }
  };

  useEffect(() => {
    // Attempt immediate auto-play; if browser autoplay policy holds audio, show prominent Play button
    const t = window.setTimeout(() => startPlayback(), 380);
    return () => {
      window.clearTimeout(t);
      if (vanishTimerRef.current) window.clearTimeout(vanishTimerRef.current);
      audioRef.current?.pause();
    };
  }, []);

  const fmt = (sec: number) => {
    const s = Math.max(0, Math.floor(sec));
    return `0:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/78 backdrop-blur-md">
      {/* Hidden cross-browser audio element (.ogg Opus primary + .wav PCM Safari fallback) */}
      <audio
        ref={audioRef}
        preload="auto"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => {
          const cur = e.currentTarget.currentTime;
          const dur = e.currentTarget.duration || duration || 6.42;
          setProgress(Math.min(1, cur / dur));
        }}
        onEnded={() => {
          setProgress(1);
          triggerVanish();
        }}
      >
        <source src="/assets/owner-recording.ogg" type="audio/ogg; codecs=opus" />
        <source src="/assets/owner-recording.wav" type="audio/wav" />
      </audio>

      <m.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={
          phase === 'vanishing'
            ? { opacity: 0, scale: 1.09, y: -38, filter: 'blur(12px)' }
            : { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }
        }
        transition={{ duration: phase === 'vanishing' ? 1.35 : 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-2xl rounded-3xl border border-amber-300/45 bg-gradient-to-b from-[#1a1326]/96 via-[#100c18]/97 to-[#09070f]/98 shadow-[0_0_90px_rgba(255,216,107,0.28)] overflow-hidden"
      >
        {/* Top radiant golden beam strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-transparent via-amber-300 to-transparent" />

        <div className="p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-center">
          {/* Portrait with floating crown frame */}
          <div className="relative shrink-0">
            <div className="absolute -inset-2 rounded-2xl bg-gradient-to-tr from-amber-500/35 via-yellow-200/20 to-amber-400/35 blur-lg animate-pulse" />
            <img
              src="/assets/portrait-the-owner.jpg"
              alt="THE OWNER"
              className="relative w-40 h-40 sm:w-44 sm:h-44 rounded-2xl object-cover border-2 border-amber-300/65 shadow-2xl"
            />
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-amber-300 text-black text-[10px] font-black tracking-widest uppercase flex items-center gap-1 shadow-lg">
              <Crown className="w-3 h-3" /> THE OWNER
            </div>
          </div>

          {/* Greeting + Live Recording Player */}
          <div className="flex-1 min-w-0 text-center sm:text-left space-y-4">
            <div>
              <div className="text-[10px] font-bold tracking-[0.26em] uppercase text-amber-300/90 flex items-center justify-center sm:justify-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Supreme Transmission · City of Gold
              </div>
              <h2 className="mt-1 text-2xl sm:text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-amber-300 to-yellow-200 font-['Cinzel']">
                THE OWNER
              </h2>
            </div>

            <p className="text-sm text-amber-50/90 leading-relaxed italic">
              {phase === 'vanishing'
                ? '“My work here is done. Enjoy the weak Pokédollars...” *dissolves into 24-karat stardust*'
                : `“Welcome to MY City of Gold, ${username}. Say nothing. Play the recording. Watch me vanish.”`}
            </p>

            {/* Recording Waveform Card */}
            <div className="rounded-2xl border border-amber-300/25 bg-black/45 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-amber-200/85">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Volume2 className={`w-3.5 h-3.5 ${phase === 'playing' ? 'text-amber-300 animate-pulse' : 'text-amber-200/60'}`} />
                  {phase === 'playing'
                    ? 'PLAYING OFFICIAL RECORDING...'
                    : phase === 'vanishing'
                    ? 'TRANSMISSION COMPLETE — VANISHING...'
                    : 'OFFICIAL OWNER RECORDING'}
                </span>
                <span>
                  {fmt(progress * duration)} / {fmt(duration)}
                </span>
              </div>

              {/* Animated bars */}
              <div className="flex items-end justify-between gap-1 h-9 px-1">
                {BARS.map((i) => {
                  const active = i / BARS.length <= progress;
                  const baseH = 26 + Math.abs(Math.sin(i * 1.15)) * 68;
                  return (
                    <div
                      key={i}
                      className={`flex-1 rounded-full transition-all duration-150 ${
                        active ? 'bg-gradient-to-t from-amber-500 to-yellow-200' : 'bg-white/15'
                      }`}
                      style={{
                        height:
                          phase === 'playing'
                            ? `${Math.max(18, Math.min(100, baseH * (0.65 + 0.35 * Math.sin(progress * 38 + i))))}%`
                            : '22%',
                      }}
                    />
                  );
                })}
              </div>

              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-300 transition-[width] duration-100"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-1">
              {phase !== 'playing' && phase !== 'vanishing' && (
                <button
                  onClick={startPlayback}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-400 hover:brightness-110 text-black font-black text-xs tracking-wider uppercase flex items-center gap-2 shadow-lg cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-black" />
                  {needsClick ? 'Click to Play Recording' : 'Play Recording'}
                </button>
              )}
              {phase === 'playing' && (
                <button
                  onClick={startPlayback}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-amber-100 flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Replay
                </button>
              )}
              {phase !== 'vanishing' && (
                <button
                  onClick={() => {
                    audioRef.current?.pause();
                    triggerVanish();
                  }}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/12 border border-amber-200/20 text-xs text-amber-200/80 cursor-pointer"
                >
                  Dismiss &amp; Vanish
                </button>
              )}
            </div>
          </div>
        </div>
      </m.div>
    </div>
  );
}
