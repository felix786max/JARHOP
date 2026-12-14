class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.12, slideTo?: number, delay = 0) {
    try {
      const ctx = this.ensureContext();
      if (!ctx || ctx.state === 'closed') return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), now);
      if (slideTo && slideTo > 0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      }

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore Web Audio errors on restricted WebViews
    }
  }

  playClick() {
    this.playTone(540, 0.06, 'triangle', 0.08, 680);
  }

  playDrop() {
    this.playTone(320, 0.09, 'sine', 0.1, 190);
  }

  playBounce() {
    this.playTone(170, 0.045, 'triangle', 0.035, 120);
  }

  playMerge(value: number, doubleZone: boolean) {
    const tier = Math.max(1, Math.log2(value));
    const baseFreq = Math.min(980, 260 + tier * 52);
    this.playTone(baseFreq, 0.14, 'triangle', 0.13, baseFreq * 1.28);
    if (doubleZone) {
      this.playTone(baseFreq * 1.5, 0.18, 'sine', 0.1, baseFreq * 2.0, 0.05);
    }
  }

  playBank() {
    this.playTone(523.25, 0.1, 'triangle', 0.1, undefined, 0);
    this.playTone(659.25, 0.1, 'triangle', 0.1, undefined, 0.06);
    this.playTone(783.99, 0.16, 'sine', 0.12, undefined, 0.12);
  }

  playFluffy() {
    this.playTone(620, 0.08, 'sine', 0.1, 880, 0);
    this.playTone(760, 0.11, 'sine', 0.1, 1020, 0.08);
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.12, undefined, idx * 0.09);
    });
  }

  playGameOver() {
    this.playTone(392, 0.18, 'triangle', 0.1, 310, 0);
    this.playTone(293.66, 0.28, 'sine', 0.1, 220, 0.14);
  }
}

export const soundEngine = new SoundEngine();
