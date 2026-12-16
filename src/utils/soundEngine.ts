/**
 * Web Audio API synthesizer for upbeat, dopamine-boosting cyber-runner BGM & SFX.
 * Zero external audio files required — works 100% offline in the browser.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private stepTimer: number | null = null;
  private step = 0;

  // 132 BPM -> 16th note = ~113.6ms
  private readonly stepDurationMs = 114;

  // Uplifting C-major / A-minor euphoric synthwave progression (Hz)
  // Chords: Fmaj7 -> G6 -> Em7 -> Am7 (classic J-pop / arcade dopamine progression!)
  private readonly bassRoots = [
    174.61, 174.61, 174.61, 174.61, // F3
    196.0, 196.0, 196.0, 196.0,     // G3
    164.81, 164.81, 164.81, 164.81, // E3
    220.0, 220.0, 220.0, 220.0,     // A3
  ];

  // Sparkling 16-step arpeggio notes (Hz)
  private readonly arpPattern = [
    523.25, 659.25, 783.99, 1046.5, // C5 E5 G5 C6
    587.33, 783.99, 987.77, 1174.66, // D5 G5 B5 D6
    493.88, 659.25, 783.99, 987.77, // B4 E5 G5 B5
    523.25, 659.25, 880.0, 1046.5,  // C5 E5 A5 C6
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.24;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public startBgm(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isPlaying) return;

    this.isPlaying = true;
    this.step = 0;

    this.stepTimer = window.setInterval(() => {
      if (!this.isPlaying) return;
      this.playStep(this.step);
      this.step = (this.step + 1) % 64;
    }, this.stepDurationMs);
  }

  public stopBgm(): void {
    this.isPlaying = false;
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  private playStep(step: number): void {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const barIdx = Math.floor(step / 4) % 16;
    const beatInBar = step % 4;

    // 1. Punchy 4-on-the-floor Kick (every quarter note: step 0, 4, 8, 12...)
    if (beatInBar === 0) {
      this.triggerKick(ctx, master, now);
    }

    // 2. Crisp off-beat Hi-Hat (step 2, 6, 10, 14...)
    if (beatInBar === 2) {
      this.triggerHiHat(ctx, master, now, 0.08);
    } else if (step % 2 === 1) {
      this.triggerHiHat(ctx, master, now, 0.03);
    }

    // 3. Driving Synth Bass on 8th notes
    if (step % 2 === 0) {
      const root = this.bassRoots[barIdx];
      const freq = beatInBar === 2 ? root * 2 : root;
      this.triggerBass(ctx, master, now, freq);
    }

    // 4. Sparkling Dopamine Arpeggio (16th notes)
    const chordGroup = Math.floor(step / 16) % 4;
    const arpNote = this.arpPattern[chordGroup * 4 + (step % 4)];
    this.triggerArp(ctx, master, now, arpNote);

    // 5. Euphoric Lead accent on bar downbeats & syncopation
    if (step % 16 === 0 || step % 16 === 6 || step % 16 === 10) {
      this.triggerLead(ctx, master, now, arpNote * 1.5 > 1600 ? arpNote : arpNote * 1.0);
    }
  }

  private triggerKick(ctx: AudioContext, dest: AudioNode, time: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);

    gain.gain.setValueAtTime(0.65, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.15);
  }

  private triggerHiHat(
    ctx: AudioContext,
    dest: AudioNode,
    time: number,
    volume: number
  ): void {
    const bufferSize = Math.floor(ctx.sampleRate * 0.04);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 7500;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(time);
    noise.stop(time + 0.045);
  }

  private triggerBass(
    ctx: AudioContext,
    dest: AudioNode,
    time: number,
    freq: number
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq / 2, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, time);
    filter.frequency.exponentialRampToValueAtTime(180, time + 0.16);

    gain.gain.setValueAtTime(0.26, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.19);
  }

  private triggerArp(
    ctx: AudioContext,
    dest: AudioNode,
    time: number,
    freq: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.14, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.11);
  }

  private triggerLead(
    ctx: AudioContext,
    dest: AudioNode,
    time: number,
    freq: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, time);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1800;

    gain.gain.setValueAtTime(0.07, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.23);
  }

  /** Pachinko-style "キュイン！" dramatic cut-in sound */
  public playCutIn(): void {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime;

    // Rising laser sweep ("キュイーン！")
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(1980, now + 0.18);
    osc.frequency.setValueAtTime(1560, now + 0.19);
    osc.frequency.exponentialRampToValueAtTime(2480, now + 0.42);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;

    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  /** Upbeat fanfare SFX for achievements, 10-stamp milestones, and race finish */
  public playFanfare(): void {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      const t = now + i * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }
}

export const soundEngine = new SoundEngine();
