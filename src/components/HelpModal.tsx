import { X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface Props {
  onClose: () => void;
  onResetGame: () => void;
}

export function HelpModal({ onClose, onResetGame }: Props) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="glass-gold rounded-3xl max-w-lg w-full p-6">
        <div className="flex items-center justify-between pb-3 border-b border-gold-300/25">
          <h2 className="font-display text-2xl font-bold text-gold-gradient">CONTROLS &amp; GUIDE</h2>
          <button
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5 text-sm">
          {[
            ['W A S D / Arrows', 'Walk around the City of Gold (or steer supercar)'],
            ['Shift', 'Sprint on foot / V12 Turbo Boost while driving'],
            ['Space (while driving)', 'Handbrake Drift w/ smoke trails (+City Heat stars)'],
            ['Tab', 'Open AurumOS Smartphone (Garage, Contracts, Radio, Snapmatic, Stats)'],
            ['Mouse Drag / Q & C', 'Orbit third-person camera freely'],
            ['Mouse Wheel', 'Zoom camera in & out'],
            ['E (or click prompt)', 'Talk to NPCs, enter 3D interiors, Wild Rifts & Carr’s Race'],
            ['F', 'Enter / Exit any parked luxury supercar'],
            ['B', 'Open Battle T.O.W.E.R. Codex (Classes, 17 Weapons, 23 Fakémon, 18×18 Types, Exams)'],
            ['V', 'Open Vice Squad & Storage Box'],
            ['K', 'Open THE ANIKA SERIES (6 Episodes · ₽54M Pokédollars!)'],
            ['T', 'Open Prestige & Trophies (36 Achievements)'],
            ['L', 'Open Tactical Matchup Lab (18×18 Counter Calculator & 1v1 Sim)'],
            ['M', 'Toggle City of Gold GPS Map (Rifts, Ramps, Stashes & Fast Travel)'],
            ['G', 'Open Graphics Studio (Exposure, Look Presets, Motion3D Mini Physics, Rain, Bloom)'],
            ['P', 'Toggle clean cinematic Photo Mode'],
            ['Esc', 'Close active window'],
            ['♪ Score', 'CC0 OpenGameArt tracks play automatically: A Newcomer on title · Fanfare on arrival · Danger!! Strong Boss in battle · Space Shooter while racing · A Chill Fever at the casino'],
          ].map(([key, desc]) => (
            <div key={key} className="flex items-center justify-between gap-4 py-1.5 border-b border-white/8 text-xs">
              <span className="font-mono-num font-bold text-gold-200 bg-black/50 px-2.5 py-1 rounded-lg border border-gold-300/30 shrink-0">
                {key}
              </span>
              <span className="text-white/75 text-right">{desc}</span>
            </div>
          ))}
        </div>

        <p className="mt-4 text-[11px] text-white/55 leading-relaxed">
          Progress auto-saves locally (v1 → v4 compatible). Walk inside <strong>La Boutique</strong> (with 3D T-shirts!), <strong>El Dorado Casino</strong>, <strong>Aurum Vice Mart</strong>, and the <strong>Battle Tower Atrium</strong> — enter <strong>6 Wild Dimensional Rifts</strong> to catch Vices &amp; Real-Time Fakémon with Pokédollar Orbs, launch off <strong>4 Neon Stunt Ramps</strong>, hunt <strong>12 Golden Vault Stashes</strong>, and customize your V12 supercar on your <strong>AurumOS Phone [Tab]</strong>!
        </p>

        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            onClick={() => {
              soundEngine.playClick();
              if (window.confirm('Start a brand new profile from the Character Creator?')) {
                onResetGame();
              }
            }}
            className="px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-200 text-xs font-semibold cursor-pointer"
          >
            New Character / Reset Save
          </button>
          <button
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="btn-gold px-6 py-2.5 rounded-xl text-xs cursor-pointer"
          >
            Back to City
          </button>
        </div>
      </div>
    </div>
  );
}
