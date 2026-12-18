export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensureContext() {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _tone(freq, duration, type = 'sine', gainVal = 0.12) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  playPulse() {
    this._tone(420, 0.12, 'triangle', 0.12);
  }

  playUnlock() {
    this._tone(660, 0.14, 'sine', 0.14);
    setTimeout(() => this._tone(880, 0.18, 'sine', 0.12), 70);
  }

  playBlocked() {
    this._tone(160, 0.22, 'sawtooth', 0.12);
  }

  playFrictionToggle(isZero) {
    this._tone(isZero ? 540 : 280, 0.1, 'sine', 0.09);
  }

  playWin() {
    this._tone(523.25, 0.14, 'sine', 0.14);
    setTimeout(() => this._tone(659.25, 0.14, 'sine', 0.14), 100);
    setTimeout(() => this._tone(783.99, 0.28, 'sine', 0.14), 200);
  }

  playLose() {
    this._tone(220, 0.2, 'sawtooth', 0.12);
    setTimeout(() => this._tone(140, 0.35, 'sawtooth', 0.12), 160);
  }
}
