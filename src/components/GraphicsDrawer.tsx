import React from 'react';
import { m } from 'motion/react';
import { CloudRain, CloudLightning, Sun, Sparkles, Sliders, X, Monitor, Layers, Box, RotateCcw } from 'lucide-react';
import type { GraphicsQuality, GraphicsSettings, TimeOfDay, WeatherMode } from '../types/game';

interface Motion3DTelemetry {
  enabled: boolean;
  totalBodies: number;
  awakeBodies: number;
  propHits: number;
}

interface PerfTelemetry {
  renderScale: number;
  drawCalls: number;
  directRender: boolean;
  lowBandwidthGpu: boolean;
}

interface GraphicsDrawerProps {
  settings: GraphicsSettings;
  timeOfDay: TimeOfDay;
  fps: number;
  perf?: PerfTelemetry;
  motion3dStats?: Motion3DTelemetry;
  onChangeSettings: (next: GraphicsSettings) => void;
  onChangeTime: (tod: TimeOfDay) => void;
  onResetPhysicsProps?: () => void;
  onClose: () => void;
}

const LOOK_PRESETS: {
  id: string;
  label: string;
  exposure: number;
  bloom: number;
  lensFx: boolean;
  godRays: boolean;
}[] = [
  { id: 'cinematic', label: 'Cinematic', exposure: 0.86, bloom: 0.14, lensFx: true, godRays: true },
  { id: 'moody', label: 'Moody Noir', exposure: 0.72, bloom: 0.1, lensFx: true, godRays: false },
  { id: 'vivid', label: 'Vivid Vice', exposure: 0.96, bloom: 0.22, lensFx: true, godRays: true },
  { id: 'clean', label: 'Crisp Raw', exposure: 0.82, bloom: 0.06, lensFx: false, godRays: false },
];

export const GraphicsDrawer: React.FC<GraphicsDrawerProps> = ({
  settings,
  timeOfDay,
  fps,
  perf,
  motion3dStats,
  onChangeSettings,
  onChangeTime,
  onResetPhysicsProps,
  onClose,
}) => {
  const toggle = (key: 'reflections' | 'lensFx' | 'godRays') => {
    onChangeSettings({ ...settings, [key]: !settings[key] });
  };
  const motionEnabled = settings.motion3d !== false;

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-40 flex items-center justify-end bg-black/55 backdrop-blur-sm p-4"
    >
      <m.div
        initial={{ x: 36, opacity: 0, scale: 0.98 }}
        animate={{ x: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
        className="glass-gold h-full max-h-[720px] w-full max-w-sm rounded-3xl p-5 flex flex-col justify-between overflow-y-auto border border-[#f4cf6a]/45"
      >
        <div>
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="rounded-xl bg-[#f4cf6a]/15 p-2 text-[#ffd86b]">
                <Sliders className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-gold-gradient leading-tight">
                  GRAPHICS STUDIO
                </h2>
                <div className="text-[10px] font-mono-num text-emerald-300">
                  WEBGL2 · {perf?.directRender ? 'FAST DIRECT' : 'HDR BLOOM'} · {fps} FPS
                </div>
                {perf && (
                  <div className="text-[9px] font-mono text-white/55">
                    Scale {perf.renderScale}% · {perf.drawCalls} draw calls
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-xl border border-white/15 bg-white/5 p-1.5 text-white/70 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Instant 60 FPS Turbo Boost & Auto-Scaler */}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              onClick={() =>
                onChangeSettings({
                  ...settings,
                  quality: 'balanced',
                  reflections: false,
                  lensFx: false,
                  godRays: false,
                  bloomStrength: 0,
                  autoFps: true,
                })
              }
              className="rounded-xl border border-emerald-400/55 bg-emerald-500/20 hover:bg-emerald-500/30 px-3 py-2 text-[11px] font-black uppercase tracking-wider text-emerald-200 cursor-pointer"
            >
              ⚡ 60 FPS Turbo
            </button>
            <button
              onClick={() =>
                onChangeSettings({
                  ...settings,
                  autoFps: settings.autoFps === false ? true : false,
                })
              }
              className={`rounded-xl border px-3 py-2 text-[11px] font-bold uppercase tracking-wider cursor-pointer ${
                settings.autoFps !== false
                  ? 'border-cyan-400/55 bg-cyan-500/20 text-cyan-100'
                  : 'border-white/15 bg-black/40 text-white/55'
              }`}
            >
              Auto-FPS: {settings.autoFps !== false ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Time of Day */}
          <div className="mt-4">
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/60 mb-2">
              Atmosphere &amp; Sky Shader
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'golden', label: 'Golden Hour' },
                  { id: 'sunset', label: 'Vice Sunset' },
                  { id: 'midnight', label: 'Midnight Neon' },
                  { id: 'noon', label: 'High Noon' },
                ] as { id: TimeOfDay; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => onChangeTime(t.id)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                    timeOfDay === t.id
                      ? 'border-[#ffd86b] bg-[#ffd86b]/20 text-[#fff2c2]'
                      : 'border-white/10 bg-black/40 text-white/70 hover:bg-white/10'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Weather */}
          <div className="mt-4">
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/60 mb-2">
              Dynamic Weather &amp; Puddles
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'clear', label: 'Clear', Icon: Sun },
                  { id: 'drizzle', label: 'Drizzle', Icon: CloudRain },
                  { id: 'storm', label: 'Storm', Icon: CloudLightning },
                ] as { id: WeatherMode; label: string; Icon: React.FC<{ className?: string }> }[]
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => onChangeSettings({ ...settings, weather: id })}
                  className={`flex flex-col items-center gap-1 rounded-xl border py-2.5 text-xs font-semibold transition cursor-pointer ${
                    settings.weather === id
                      ? 'border-[#38e8ff] bg-[#38e8ff]/20 text-[#d0fbff]'
                      : 'border-white/10 bg-black/40 text-white/70 hover:bg-white/10'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Resolution / Quality preset */}
          <div className="mt-4">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/60 mb-2">
              <Monitor className="h-3.5 w-3.5" /> Render Resolution &amp; Shadows
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['balanced', 'high', 'ultra'] as GraphicsQuality[]).map((q) => (
                <button
                  key={q}
                  onClick={() => onChangeSettings({ ...settings, quality: q })}
                  className={`rounded-xl border py-2 text-[11px] font-bold uppercase tracking-wider transition cursor-pointer ${
                    settings.quality === q
                      ? 'border-[#ffd86b] bg-[#ffd86b]/20 text-[#ffe59c]'
                      : 'border-white/10 bg-black/40 text-white/65 hover:bg-white/10'
                  }`}
                >
                  {q === 'balanced' ? 'Bal 1×' : q === 'high' ? 'High 1.5×' : 'Ultra 2×'}
                </button>
              ))}
            </div>
          </div>

          {/* Feature Toggles */}
          <div className="mt-4 space-y-2">
            {(
              [
                {
                  key: 'reflections',
                  title: 'Planar Mirror Reflections',
                  sub: 'Wet boulevard & La Boutique real-time mirrors',
                },
                {
                  key: 'godRays',
                  title: 'Volumetric Sun God-Rays',
                  sub: 'Diagonal golden-hour skyline shafts',
                },
                {
                  key: 'lensFx',
                  title: 'Cinematic Lens Shader',
                  sub: 'Chromatic aberration, vignette & 35mm grain',
                },
              ] as const
            ).map((row) => (
              <button
                key={row.key}
                onClick={() => toggle(row.key)}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-black/45 px-3.5 py-2.5 text-left hover:bg-white/5 cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-white">{row.title}</div>
                  <div className="text-[10px] text-white/55">{row.sub}</div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                    settings[row.key]
                      ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40'
                      : 'bg-white/10 text-white/45'
                  }`}
                >
                  {settings[row.key] ? 'ON' : 'OFF'}
                </span>
              </button>
            ))}
          </div>

          {/* One-Click Visual Look Presets */}
          <div className="mt-4">
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/60 mb-2">
              Calibrated Look Preset
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {LOOK_PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() =>
                    onChangeSettings({
                      ...settings,
                      exposure: p.exposure,
                      bloomStrength: p.bloom,
                      lensFx: p.lensFx,
                      godRays: p.godRays,
                    })
                  }
                  className={`rounded-xl border py-1.5 px-1 text-[10px] font-bold transition cursor-pointer ${
                    Math.abs((settings.exposure ?? 0.86) - p.exposure) < 0.025 &&
                    Math.abs(settings.bloomStrength - p.bloom) < 0.025
                      ? 'border-[#ffd86b] bg-[#ffd86b]/20 text-[#ffe59c]'
                      : 'border-white/10 bg-black/40 text-white/65 hover:bg-white/10'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* ACES Exposure Slider */}
          <div className="mt-3 rounded-xl border border-white/10 bg-black/45 p-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="flex items-center gap-1.5 font-bold text-white">
                <Sun className="h-3.5 w-3.5 text-[#ffd86b]" /> ACES Exposure
              </span>
              <span className="font-mono-num text-[#ffd86b]">
                {(settings.exposure ?? 0.86).toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0.55}
              max={1.25}
              step={0.02}
              value={settings.exposure ?? 0.86}
              onChange={(e) =>
                onChangeSettings({ ...settings, exposure: parseFloat(e.target.value) })
              }
              className="w-full accent-[#f4cf6a] cursor-pointer"
            />
          </div>

          {/* Bloom Intensity Slider */}
          <div className="mt-3 rounded-xl border border-white/10 bg-black/45 p-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="flex items-center gap-1.5 font-bold text-white">
                <Sparkles className="h-3.5 w-3.5 text-[#ffd86b]" /> HDR UnrealBloom
              </span>
              <span className="font-mono-num text-[#ffd86b]">{settings.bloomStrength.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={0.45}
              step={0.01}
              value={Math.min(0.45, settings.bloomStrength)}
              onChange={(e) =>
                onChangeSettings({ ...settings, bloomStrength: parseFloat(e.target.value) })
              }
              className="w-full accent-[#f4cf6a] cursor-pointer"
            />
          </div>
          {/* Motion3D Mini Physics Engine Card (cannon-es) */}
          <div className="mt-3 rounded-xl border border-cyan-400/25 bg-cyan-500/8 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Box className="h-3.5 w-3.5 text-cyan-300" />
                <div>
                  <div className="text-xs font-bold text-white">Motion3D Mini Engine</div>
                  <div className="text-[10px] font-mono-num text-cyan-200/75">
                    cannon-es · {motion3dStats?.totalBodies ?? 24} props ·{' '}
                    {motion3dStats?.propHits ?? 0} hits
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {onResetPhysicsProps && motionEnabled && (
                  <button
                    onClick={onResetPhysicsProps}
                    title="Reset knocked street cones, crates & boardwalk balls"
                    className="rounded-lg border border-white/15 bg-black/40 p-1.5 text-white/70 hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                )}
                <button
                  onClick={() => onChangeSettings({ ...settings, motion3d: !motionEnabled })}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase cursor-pointer ${
                    motionEnabled
                      ? 'bg-cyan-400/25 text-cyan-200 border border-cyan-300/40'
                      : 'bg-white/10 text-white/45'
                  }`}
                >
                  {motionEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-[#f4cf6a]/25 bg-[#f4cf6a]/5 p-3 text-[11px] text-[#e7dcc0]/80">
          <div className="flex items-center gap-1.5 font-bold text-[#ffd86b]">
            <Layers className="h-3.5 w-3.5" /> Unreal Engine 5.4+ Starter Included
          </div>
          <p className="mt-1 leading-relaxed text-white/65">
            For native desktop Lumen GI &amp; Nanite ray tracing, open{' '}
            <span className="font-mono-num text-[#ffe59c]">unreal/BattleTowerUE5/</span> with synced JSON/CSV DataTables.
          </p>
        </div>
      </m.div>
    </m.div>
  );
};
