/**
 * Handcrafted Web Audio API cinematic sound & ambient music engine.
 * Starts strictly after user interaction; zero external audio files required.
 */

class CinematicSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private isMuted = false;
  private isMusicPlaying = false;
  private musicTimer: number | null = null;
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.9;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.0001;
      this.musicGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Ignore browser autoplay interruption if triggered outside gesture
      });
    }
    return this.ctx;
  }

  public startAmbientMusic(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain || this.isMusicPlaying) return;

    this.isMusicPlaying = true;
    const now = ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setValueAtTime(Math.max(this.musicGain.gain.value, 0.0001), now);
    this.musicGain.gain.exponentialRampToValueAtTime(0.32, now + 2.2);

    // Warm cinematic progression in F major / D minor (nostalgic friendship warmth)
    // Frequencies in Hz
    const arpeggioPattern: number[][] = [
      [174.61, 261.63, 329.63, 440.0], // Fmaj7
      [220.0, 293.66, 349.23, 523.25], // Dm9
      [233.08, 349.23, 440.0, 523.25], // Bbmaj7
      [196.0, 261.63, 329.63, 392.0], // C6/G
    ];

    const playNextNote = () => {
      if (!this.isMusicPlaying || !this.ctx || !this.musicGain) return;
      const chordIdx = Math.floor(this.stepIndex / 4) % arpeggioPattern.length;
      const noteIdx = this.stepIndex % 4;
      const freq = arpeggioPattern[chordIdx][noteIdx];

      this.playWarmPianoTone(freq, noteIdx === 0 ? 3.8 : 2.6, noteIdx === 0 ? 0.19 : 0.12);

      // Gentle upper octave shimmer on occasional beats
      if (this.stepIndex % 8 === 3) {
        this.playWarmPianoTone(freq * 2, 3.2, 0.045);
      }

      this.stepIndex += 1;
      this.musicTimer = window.setTimeout(playNextNote, 1350);
    };

    playNextNote();
  }

  private playWarmPianoTone(freq: number, duration: number, peakGain: number): void {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.14, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + duration);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(this.musicGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.9, now, 0.12);
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public isPlaying(): boolean {
    return this.isMusicPlaying;
  }

  /**
   * Subtle velvet fabric swoosh + warm theatrical chord swell when curtains part.
   */
  public playCurtainRevealSound(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;

    const now = ctx.currentTime;
    const duration = 2.4;

    // 1. Soft filtered noise for heavy velvet sliding along brass rings
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = output[i];
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(220, now);
    bandpass.frequency.exponentialRampToValueAtTime(620, now + 0.9);
    bandpass.frequency.exponentialRampToValueAtTime(260, now + duration);
    bandpass.Q.value = 1.6;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.linearRampToValueAtTime(0.24, now + 0.45);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + duration);

    // 2. Warm golden reveal shimmer chord (Fmaj9)
    const revealChord = [261.63, 329.63, 440.0, 523.25, 659.25];
    revealChord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + 0.25 + idx * 0.11);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, now);

      const startTime = now + 0.25 + idx * 0.11;
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.06, startTime + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.8);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(startTime);
      osc.stop(startTime + 2.9);
    });
  }

  /**
   * Gentle soft tactile chime when opening the friendship letter or completing submission.
   */
  public playGentleChime(notes: number[] = [523.25, 659.25, 783.99]): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;

    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.09;
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 1.6);
    });
  }

  public stop(): void {
    this.isMusicPlaying = false;
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new CinematicSoundEngine();
