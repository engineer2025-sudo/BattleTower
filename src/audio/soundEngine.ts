import type { RadioStation, ViceElement } from '../types/game';

export type ThemeId = 'anthem' | 'fanfare' | 'battle' | 'race' | 'casino';

/**
 *  Bundled CC0 (public-domain) OpenGameArt tracks — see CREDITS.md.
 *  A user's own licensed copy at /assets/music (gitignored) always takes priority for the anthem.
 */
const THEME_FILES: Partial<Record<ThemeId, { user?: string; bundled?: string }>> = {
  anthem: {
    user: '/assets/music/dhurandhar.mp3',
    bundled: '/assets/score/a-newcomer-indian-tense-cc0.wav',
  },
  battle: { bundled: '/assets/score/danger-strong-boss-cc0.mp3' },
  race: { bundled: '/assets/score/8bit-spaceshooter-cc0.mp3' },
  casino: { bundled: '/assets/score/a-chill-fever-loopable-cc0.mp3' },
};

interface ThemeDef {
  bpm: number;
  chords: number[][]; // 4 bar pads/stabs (one per bar)
  bass: number[]; // 64 16th-steps, 0 = rest
  lead: number[]; // 64 steps, 0 = rest
  kick: number[];
  snare: number[];
  hat: number[];
  padOn: number[]; // within-bar steps where the pad fires
  stabOn: number[];
  padWave: OscillatorType;
  padCut: number;
  padVol: number;
  padDur: number;
  bassWave: OscillatorType;
  leadWave: OscillatorType;
  leadCut: number;
  leadVol: number;
}

const EVEN_STEPS = Array.from({ length: 32 }, (_, i) => i * 2);
const FOUR_ON_FLOOR = [0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60];
const BACKBEAT = [4, 12, 20, 28, 36, 44, 52, 60];
const DHOL_PATTERN = [0, 3, 6, 8, 11, 14, 16, 19, 22, 24, 27, 30, 32, 35, 38, 40, 43, 46, 48, 51, 54, 56, 59, 62];
const LONG_NOTES: number[] = [0, 16, 32, 48];

function bassFrom(roots: number[], offsets: number[], fifths: boolean): number[] {
  const out = new Array(64).fill(0);
  for (let bar = 0; bar < 4; bar++) {
    const r = roots[bar];
    offsets.forEach((off, i) => {
      const lift = fifths && i === 3 ? 12 : fifths && i === offsets.length - 1 ? 7 : 0;
      out[bar * 16 + off] = r + lift;
    });
  }
  return out;
}

function eighthBass(roots: number[]): number[] {
  const out = new Array(64).fill(0);
  for (let bar = 0; bar < 4; bar++) {
    for (let s = 0; s < 16; s += 2) out[bar * 16 + s] = roots[bar];
  }
  return out;
}

function sixteenthBass(pattern: number[]): number[] {
  const out: number[] = [];
  for (let bar = 0; bar < 4; bar++) out.push(...pattern);
  return out;
}

const THEME_DEFS: Record<ThemeId, ThemeDef> = {
  // ——— "GOLD RUSH" — original high-octane Dhurandhar-STYLE anthem (no film audio used!) ———
  anthem: {
    bpm: 142,
    chords: [
      [50, 53, 57], // Dm
      [51, 55, 58], // Eb (phrygian bII menace)
      [50, 53, 57], // Dm
      [48, 52, 55], // C
    ],
    bass: sixteenthBass([38, 38, 38, 41, 39, 38, 38, 36, 38, 38, 38, 41, 39, 38, 41, 36]),
    lead: [
      74, 0, 72, 0, 70, 0, 69, 0, 72, 0, 74, 0, 76, 0, 74, 0,
      74, 0, 70, 0, 72, 0, 70, 0, 69, 0, 0, 0, 67, 0, 69, 0,
      74, 0, 72, 0, 70, 0, 69, 0, 64, 0, 0, 0, 67, 0, 65, 0,
      69, 0, 0, 0, 70, 0, 69, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    ],
    kick: DHOL_PATTERN,
    snare: BACKBEAT,
    hat: EVEN_STEPS,
    padOn: [],
    stabOn: BACKBEAT,
    padWave: 'sawtooth',
    padCut: 900,
    padVol: 0.0,
    padDur: 0,
    bassWave: 'square',
    leadWave: 'sawtooth',
    leadCut: 2300,
    leadVol: 0.085,
  },
  // ——— "CITY OF GOLD FANFARE" — sweeping orchestral-gold arrival theme ———
  fanfare: {
    bpm: 96,
    chords: [
      [50, 54, 57], // D
      [55, 59, 62], // G
      [59, 62, 66], // Bm
      [57, 61, 64], // A
    ],
    bass: bassFrom([38, 43, 47, 45], [0, 3, 6, 8, 11, 14], true),
    lead: [
      0, 0, 74, 0, 0, 0, 78, 0, 81, 0, 0, 0, 78, 0, 76, 0,
      0, 0, 79, 0, 0, 0, 83, 0, 81, 0, 79, 0, 74, 0, 0, 0,
      0, 0, 74, 0, 0, 0, 81, 0, 83, 0, 0, 0, 81, 0, 79, 0,
      83, 0, 81, 0, 78, 0, 76, 0, 74, 0, 0, 0, 0, 0, 0, 0,
    ],
    kick: [0, 8, 16, 24, 32, 40, 48, 56],
    snare: BACKBEAT,
    hat: EVEN_STEPS,
    padOn: LONG_NOTES,
    stabOn: [],
    padWave: 'sawtooth',
    padCut: 950,
    padVol: 0.055,
    padDur: 4.6,
    bassWave: 'triangle',
    leadWave: 'sawtooth',
    leadCut: 2500,
    leadVol: 0.07,
  },
  // ——— "TOWER SHOWDOWN" — battle theme ———
  battle: {
    bpm: 132,
    chords: [
      [45, 52, 57], // Am
      [41, 48, 53], // F
      [43, 50, 55], // G
      [40, 44, 47], // E
    ],
    bass: eighthBass([45, 41, 43, 40]),
    lead: [
      69, 0, 0, 72, 0, 74, 0, 0, 79, 0, 74, 0, 72, 0, 69, 0,
      69, 0, 0, 72, 0, 76, 0, 0, 77, 0, 76, 0, 72, 0, 0, 0,
      77, 0, 0, 74, 0, 72, 0, 0, 74, 0, 72, 0, 69, 0, 0, 0,
      69, 0, 67, 0, 69, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    ],
    kick: FOUR_ON_FLOOR,
    snare: BACKBEAT,
    hat: EVEN_STEPS,
    padOn: LONG_NOTES,
    stabOn: [8, 24, 40, 56],
    padWave: 'sawtooth',
    padCut: 700,
    padVol: 0.05,
    padDur: 2.2,
    bassWave: 'triangle',
    leadWave: 'sawtooth',
    leadCut: 2000,
    leadVol: 0.078,
  },
  // ——— "AURELIA CIRCUIT" — race theme ———
  race: {
    bpm: 148,
    chords: [
      [52, 55, 59], // Em
      [48, 52, 55], // C
      [50, 54, 57], // D
      [52, 55, 59], // Em
    ],
    bass: bassFrom([40, 36, 38, 40], [0, 3, 6, 8, 11, 14], false),
    lead: [
      64, 0, 67, 0, 71, 0, 67, 0, 72, 0, 71, 0, 67, 0, 64, 0,
      67, 0, 64, 0, 60, 0, 64, 0, 67, 0, 64, 0, 60, 0, 67, 0,
      69, 0, 67, 0, 64, 0, 62, 0, 64, 0, 67, 0, 71, 0, 74, 0,
      71, 0, 67, 0, 64, 0, 62, 0, 64, 0, 0, 0, 0, 0, 0, 0,
    ],
    kick: FOUR_ON_FLOOR,
    snare: BACKBEAT,
    hat: EVEN_STEPS,
    padOn: LONG_NOTES,
    stabOn: [],
    padWave: 'square',
    padCut: 800,
    padVol: 0.042,
    padDur: 1.8,
    bassWave: 'sawtooth',
    leadWave: 'square',
    leadCut: 2600,
    leadVol: 0.06,
  },
  // ——— "EL DORADO VELVET" — casino lounge groove ———
  casino: {
    bpm: 92,
    chords: [
      [51, 55, 58, 62], // Ebmaj7
      [48, 51, 55, 58], // Cm7
      [53, 56, 60, 63], // Fm7
      [46, 50, 53, 56], // Bb7
    ],
    bass: bassFrom([39, 36, 41, 34], [0, 6, 8], false),
    lead: [
      0, 0, 0, 0, 63, 0, 0, 0, 65, 0, 63, 0, 0, 0, 58, 0,
      0, 0, 0, 0, 58, 0, 0, 0, 60, 0, 63, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 65, 0, 0, 0, 63, 0, 60, 0, 0, 0, 58, 0,
      0, 0, 56, 0, 58, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    ],
    kick: [0, 8, 16, 24, 32, 40, 48, 56],
    snare: BACKBEAT,
    hat: [2, 6, 10, 14, 18, 22, 26, 30, 34, 38, 42, 46, 50, 54, 58, 62],
    padOn: LONG_NOTES,
    stabOn: [],
    padWave: 'sine',
    padCut: 1300,
    padVol: 0.05,
    padDur: 4.2,
    bassWave: 'sine',
    leadWave: 'sine',
    leadCut: 1800,
    leadVol: 0.09,
  },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private station: RadioStation = 'synthwave';
  private loopTimer: number | null = null;
  private step = 0;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private unlocked = false;
  // ——— Theme music (original scores + optional licensed local file) ———
  private theme: ThemeId | null = null;
  private themeTimer: number | null = null;
  private themeStep = 0;
  private noiseBuffer: AudioBuffer | null = null;
  private fileAudio: HTMLAudioElement | null = null;
  private musicMuted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.52;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.2;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.55;
      this.sfxGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
    if (this.station !== 'off' && this.loopTimer === null && !this.theme && !this.fileAudio) {
      this.startRadioLoop();
    }
  }

  public setRadioStation(station: RadioStation) {
    this.station = station;
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (station !== 'off' && this.unlocked && !this.theme && !this.fileAudio) {
      this.ensureContext();
      this.startRadioLoop();
    }
  }

  public getStation(): RadioStation {
    return this.station;
  }

  private startRadioLoop() {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.station === 'off') return;

    const bpm =
      this.station === 'synthwave'
        ? 106
        : this.station === 'lounge'
          ? 84
          : this.station === 'pulse'
            ? 124
            : 76;
    const stepMs = (60 / bpm / 2) * 1000;

    // Warm Miami sunset chord roots (MIDI)
    const progressions: Record<Exclude<RadioStation, 'off'>, number[][]> = {
      synthwave: [
        [53, 57, 60, 64], // Fmaj7
        [50, 53, 57, 60], // Dm7
        [57, 60, 64, 67], // Am7
        [55, 59, 62, 67], // G6
      ],
      lounge: [
        [51, 55, 58, 62], // Ebmaj7
        [48, 51, 55, 58], // Cm7
        [53, 56, 60, 63], // Fm7
        [46, 50, 53, 56], // Bb7
      ],
      pulse: [
        [45, 48, 52, 57], // Am
        [41, 45, 48, 53], // F
        [48, 52, 55, 60], // C
        [43, 47, 50, 55], // G
      ],
      coast: [
        [52, 56, 59, 63], // Emaj7
        [49, 52, 56, 59], // C#m7
        [45, 49, 52, 56], // Amaj7
        [47, 51, 54, 59], // B
      ],
    };

    this.loopTimer = window.setInterval(() => {
      if (this.station === 'off' || !this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const chordIdx = Math.floor(this.step / 8) % 4;
      const subStep = this.step % 8;
      const chord = progressions[this.station][chordIdx];

      // Lush pad on chord change
      if (subStep === 0) {
        chord.forEach((midi, idx) => {
          this.playTone(
            this.midiToFreq(midi),
            this.station === 'lounge' ? 'triangle' : 'sawtooth',
            (stepMs * 7.6) / 1000,
            0.055 - idx * 0.008,
            now,
            this.musicGain!,
            this.station === 'synthwave' ? 950 : this.station === 'lounge' ? 680 : 1200
          );
        });
      }

      // Deep warm bass pulse
      if (subStep % 2 === 0 || (this.station === 'pulse' && subStep % 1 === 0)) {
        const bassMidi = chord[0] - 12;
        this.playTone(
          this.midiToFreq(bassMidi),
          this.station === 'lounge' ? 'sine' : 'triangle',
          (stepMs * 1.4) / 1000,
          this.station === 'pulse' ? 0.14 : 0.1,
          now,
          this.musicGain!,
          420
        );
      }

      // Sparkle arpeggio
      if (
        (this.station === 'synthwave' && subStep % 2 === 1) ||
        (this.station === 'coast' && (subStep === 2 || subStep === 5)) ||
        (this.station === 'pulse' && subStep % 2 === 0)
      ) {
        const note = chord[(subStep + chordIdx) % chord.length] + 12;
        this.playTone(
          this.midiToFreq(note),
          'sine',
          0.32,
          0.045,
          now,
          this.musicGain!,
          2400
        );
      }

      // Soft kick on beats 0 and 4
      if (this.station !== 'coast' && (subStep === 0 || subStep === 4)) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(105, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.12);
        g.gain.setValueAtTime(0.16, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.connect(g);
        g.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 0.15);
      }

      this.step = (this.step + 1) % 32;
    }, stepMs);
  }

  private midiToFreq(midi: number) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  private playTone(
    freq: number,
    type: OscillatorType,
    duration: number,
    volume: number,
    startTime: number,
    dest: AudioNode,
    lowpassHz?: number
  ) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + Math.min(0.03, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    if (lowpassHz) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(lowpassHz, startTime);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  public playClick() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    this.playTone(720, 'sine', 0.06, 0.12, now, this.sfxGain);
    this.playTone(1080, 'triangle', 0.04, 0.06, now + 0.015, this.sfxGain);
  }

  public playTick(pitch = 560) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    this.playTone(pitch, 'triangle', 0.045, 0.11, ctx.currentTime, this.sfxGain);
  }

  public playCash() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [880, 1174.66, 1567.98].forEach((f, i) => {
      this.playTone(f, 'triangle', 0.18, 0.14, now + i * 0.055, this.sfxGain!);
    });
  }

  public playJackpot() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => {
      this.playTone(f, 'triangle', 0.36, 0.18, now + i * 0.07, this.sfxGain!);
    });
  }

  public playHeal() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, 'sine', 0.28, 0.14, now + i * 0.065, this.sfxGain!);
    });
  }

  /** Dramatic comedic siren + optional browser TTS shout when Anika yells "AKSHAJ!!" */
  public playAnikaScream(speakText = true) {
    const ctx = this.ensureContext();
    if (ctx && this.sfxGain) {
      const now = ctx.currentTime;
      [587.33, 880, 1174.66].forEach((f, i) => {
        this.playTone(f, 'sawtooth', 0.16, 0.11, now + i * 0.055, this.sfxGain!);
      });
    }
    if (speakText && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance('Akshaj!');
        u.rate = 1.25;
        u.pitch = 1.35;
        u.volume = 0.85;
        window.speechSynthesis.speak(u);
      } catch {
        // Ignore browsers blocking Web Speech API
      }
    }
  }

  /** Comedic descending retro-arcade fake-death sound for the Anika Virus loop. */
  public playAnikaOof() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [420, 320, 210, 130].forEach((f, i) => {
      this.playTone(f, 'square', 0.13, 0.09, now + i * 0.055, this.sfxGain!);
    });
  }

  /** Sparkly instant revive chime for the Anika Virus loop. */
  public playAnikaRevive() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [440, 659.25, 987.77, 1318.5].forEach((f, i) => {
      this.playTone(f, 'triangle', 0.2, 0.12, now + i * 0.045, this.sfxGain!);
    });
  }

  /** Celestial golden chord when THE OWNER descends into the plaza. */
  public playOwnerAppear() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [130.81, 196.0, 261.63, 392.0, 523.25, 659.25].forEach((f, i) => {
      this.playTone(f, 'sine', 1.15, 0.11, now + i * 0.07, this.sfxGain!);
    });
  }

  /** Shimmering dissolve whoosh when THE OWNER vanishes into golden dust. */
  public playOwnerVanish() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [1046.5, 987.77, 783.99, 659.25, 523.25, 392.0].forEach((f, i) => {
      this.playTone(f, 'triangle', 0.35, 0.09, now + i * 0.06, this.sfxGain!);
    });
  }

  public playAttack(element: ViceElement, isUltimate = false) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    const baseFreq: Record<ViceElement, number> = {
      solar: 210,
      cyber: 620,
      abyss: 310,
      flora: 460,
      shadow: 165,
      steel: 280,
    };

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = element === 'cyber' ? 'sawtooth' : element === 'shadow' ? 'square' : 'triangle';
    const startF = baseFreq[element] * (isUltimate ? 1.45 : 1);
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(startF * 0.28, now + (isUltimate ? 0.42 : 0.24));

    gain.gain.setValueAtTime(isUltimate ? 0.32 : 0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isUltimate ? 0.45 : 0.26));

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isUltimate ? 2800 : 1800, now);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.48);

    // Impact sub punch
    this.playTone(isUltimate ? 95 : 120, 'sine', isUltimate ? 0.34 : 0.18, 0.28, now + 0.06, this.sfxGain);
  }

  public playLevelUp() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.5];
    notes.forEach((f, i) => {
      this.playTone(f, 'triangle', 0.4, 0.18, now + i * 0.08, this.sfxGain!);
    });
  }

  public playEvolution() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const climb = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    climb.forEach((f, i) => {
      this.playTone(f, i >= 6 ? 'sawtooth' : 'triangle', 0.55, 0.15, now + i * 0.095, this.sfxGain!, 2600);
    });
  }

  public playCheckpoint(comboIndex = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const base = 587.33 + Math.min(12, comboIndex) * 34;
    this.playTone(base, 'triangle', 0.16, 0.18, now, this.sfxGain);
    this.playTone(base * 1.5, 'sine', 0.24, 0.14, now + 0.055, this.sfxGain);
  }

  public playCountdown(isGo: boolean) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    if (isGo) {
      this.playTone(880, 'sawtooth', 0.42, 0.22, now, this.sfxGain, 2200);
      this.playTone(1318.5, 'triangle', 0.48, 0.18, now + 0.03, this.sfxGain);
    } else {
      this.playTone(440, 'triangle', 0.18, 0.19, now, this.sfxGain, 1200);
    }
  }

  public playDoorEnter() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    this.playTone(392, 'sine', 0.16, 0.12, now, this.sfxGain);
    this.playTone(587.33, 'triangle', 0.24, 0.12, now + 0.06, this.sfxGain);
  }

  // ——— Theme music engine ———

  public getTheme(): ThemeId | null {
    return this.fileAudio ? 'anthem' : this.theme;
  }

  public isMusicMuted(): boolean {
    return this.musicMuted;
  }

  public setMusicMuted(muted: boolean) {
    this.musicMuted = muted;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(muted ? 0.0001 : 0.2, this.ctx.currentTime, 0.08);
    }
    if (this.fileAudio) this.fileAudio.volume = muted ? 0 : 0.55;
  }

  /**
   * Play an original game theme (or the user's own licensed local file when present).
   * Pauses the radio while active; resumes it on stopTheme().
   */
  public playTheme(id: ThemeId) {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;
    this.stopTheme(true);
    const local = THEME_FILES[id];
    if (local) {
      const startBundled = () => {
        if (local.bundled) this.startFileAudio(local.bundled, () => this.startSynthTheme(id));
        else this.startSynthTheme(id);
      };
      if (local.user) {
        this.probeLocalFile(local.user, startBundled);
        return;
      }
      startBundled();
      return;
    }
    this.startSynthTheme(id);
  }

  public stopTheme(keepRadioStopped = false) {
    if (this.themeTimer !== null) {
      window.clearInterval(this.themeTimer);
      this.themeTimer = null;
    }
    this.theme = null;
    this.themeStep = 0;
    if (this.fileAudio) {
      try {
        this.fileAudio.pause();
        this.fileAudio.src = '';
      } catch {
        // Ignore audio-element teardown errors
      }
      this.fileAudio = null;
    }
    if (!keepRadioStopped && this.station !== 'off' && this.unlocked && this.loopTimer === null) {
      this.startRadioLoop();
    }
  }

  private probeLocalFile(url: string, fallback: () => void) {
    try {
      fetch(url, { method: 'HEAD' })
        .then((res) => {
          if (res.ok) {
            this.startFileAudio(url);
          } else {
            fallback();
          }
        })
        .catch(() => fallback());
    } catch {
      fallback();
    }
  }

  private startFileAudio(url: string, onFailure?: () => void) {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    const fallback = onFailure ?? (() => this.startSynthTheme('anthem'));
    try {
      const audio = new Audio(url);
      audio.loop = true;
      audio.volume = this.musicMuted ? 0 : 0.55;
      audio.addEventListener('error', () => {
        this.fileAudio = null;
        fallback();
      });
      void audio.play().catch(() => {
        this.fileAudio = null;
        fallback();
      });
      this.fileAudio = audio;
    } catch {
      fallback();
    }
  }

  private startSynthTheme(id: ThemeId) {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    this.theme = id;
    this.themeStep = 0;
    const stepMs = (60 / THEME_DEFS[id].bpm / 4) * 1000; // 16th notes
    this.themeTimer = window.setInterval(() => this.themeTick(), stepMs);
  }

  private getNoiseBuffer(): AudioBuffer | null {
    if (!this.ctx) return null;
    if (!this.noiseBuffer) {
      const len = this.ctx.sampleRate;
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    return this.noiseBuffer;
  }

  private playKick(now: number, vol: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(39, now + 0.13);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  private playSnare(now: number, vol: number) {
    if (!this.ctx || !this.musicGain) return;
    const noise = this.getNoiseBuffer();
    if (noise) {
      const src = this.ctx.createBufferSource();
      src.buffer = noise;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1900;
      bp.Q.value = 0.9;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.musicGain);
      src.start(now, Math.random() * 0.4, 0.14);
    }
    this.playTone(196, 'triangle', 0.08, vol * 0.5, now, this.musicGain, 900);
  }

  private playHat(now: number, vol: number) {
    if (!this.ctx || !this.musicGain) return;
    const noise = this.getNoiseBuffer();
    if (!noise) return;
    const src = this.ctx.createBufferSource();
    src.buffer = noise;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7600;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.musicGain);
    src.start(now, Math.random() * 0.5, 0.04);
  }

  private themeTick() {
    if (!this.theme || !this.ctx || !this.musicGain) return;
    if (this.ctx.state !== 'running') return; // wait for user gesture unlock
    const now = this.ctx.currentTime;
    const s = this.themeStep % 64;
    const bar = Math.floor(s / 16);
    const step = s % 16;
    const def = THEME_DEFS[this.theme];

    if (def.padOn.includes(step)) {
      def.chords[bar].forEach((m, i) => {
        this.playTone(this.midiToFreq(m), def.padWave, def.padDur, def.padVol - i * 0.011, now, this.musicGain!, def.padCut);
        this.playTone(this.midiToFreq(m + 12), def.padWave, def.padDur * 0.96, (def.padVol - i * 0.011) * 0.5, now, this.musicGain!, def.padCut * 1.4);
      });
    }
    if (def.stabOn.includes(step)) {
      def.chords[bar].forEach((m) => {
        this.playTone(this.midiToFreq(m + 12), 'sawtooth', 0.17, 0.048, now, this.musicGain!, 1500);
      });
    }
    const b = def.bass[s];
    if (b) {
      this.playTone(this.midiToFreq(b), def.bassWave, 0.19, def.bassWave === 'sine' ? 0.15 : 0.115, now, this.musicGain!, 520);
    }
    const l = def.lead[s];
    if (l) {
      this.playTone(this.midiToFreq(l), def.leadWave, 0.24, def.leadVol, now, this.musicGain!, def.leadCut);
    }
    if (def.kick.includes(s)) this.playKick(now, this.theme === 'anthem' ? 0.44 : 0.3);
    if (def.snare.includes(s)) this.playSnare(now, this.theme === 'anthem' ? 0.3 : 0.22);
    if (def.hat.includes(s)) this.playHat(now, s % 4 === 2 ? 0.13 : 0.075);

    this.themeStep += 1;
  }

  public updateCarEngine(active: boolean, speedRatio: number) {
    if (!active) {
      if (this.engineGain && this.ctx) {
        this.engineGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.1);
      }
      return;
    }
    if (!this.unlocked || !this.ctx || !this.sfxGain) return;
    if (!this.engineOsc || !this.engineGain) {
      this.engineOsc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 260;
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0.0001;
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 58;
      this.engineOsc.connect(filter);
      filter.connect(this.engineGain);
      this.engineGain.connect(this.sfxGain);
      this.engineOsc.start();
    }
    const targetFreq = 54 + Math.min(1, Math.abs(speedRatio)) * 96;
    const targetVol = 0.045 + Math.min(1, Math.abs(speedRatio)) * 0.065;
    this.engineOsc.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.08);
    this.engineGain.gain.setTargetAtTime(targetVol, this.ctx.currentTime, 0.08);
  }
}

export const soundEngine = new SoundEngine();
