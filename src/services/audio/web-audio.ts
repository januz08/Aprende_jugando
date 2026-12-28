class SoundEngine {
  private ctx: AudioContext | null = null;
  private volume = 1;

  setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
  }

  unlock(): void {
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = this.ctx ?? new AC();
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    } catch {
      // ignore
    }
  }

  private play(seq: readonly [freq: number, dur: number][]): void {
    if (this.volume <= 0.01) return;
    try {
      this.unlock();
      if (!this.ctx) return;
      let t = this.ctx.currentTime;
      for (const [f, d] of seq) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = f;
        gain.gain.setValueAtTime(0.16 * this.volume, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + d);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + d);
        t += d * 0.8;
      }
    } catch {
      // ignore
    }
  }

  ok = (): void =>
    this.play([
      [660, 0.12],
      [880, 0.12],
      [1175, 0.22]
    ]);

  bad = (): void =>
    this.play([
      [320, 0.16],
      [250, 0.22]
    ]);

  win = (): void =>
    this.play([
      [523, 0.15],
      [659, 0.15],
      [784, 0.15],
      [1047, 0.4]
    ]);
}

export const audioService = new SoundEngine();
