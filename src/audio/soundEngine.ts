import type { RadioStation, ViceElement } from '../types/game';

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
    if (this.station !== 'off' && this.loopTimer === null) {
      this.startRadioLoop();
    }
  }

  public setRadioStation(station: RadioStation) {
    this.station = station;
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (station !== 'off' && this.unlocked) {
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
