// Offline Web Audio API synthesized sound effects (zero external assets)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensureCtx() { try {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx; } catch { return null; }
  }

  setMuted(m) {
    this.muted = !!m;
  }

  isMuted() {
    return this.muted;
  }

  _tone(freqStart, freqEnd, duration, type = 'sine', gainVal = 0.14) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playJump() {
    this._tone(240, 560, 0.14, 'triangle', 0.14);
  }

  playDoubleJump() {
    this._tone(380, 820, 0.16, 'sine', 0.15);
    setTimeout(() => this._tone(520, 980, 0.12, 'triangle', 0.1), 40);
  }

  playSlash() {
    this._tone(680, 140, 0.11, 'sawtooth', 0.13);
  }

  playPower(kind = 'fire') {
    if (kind === 'fire') this._tone(190, 480, 0.24, 'sawtooth', 0.16);
    else if (kind === 'ice') this._tone(920, 420, 0.22, 'sine', 0.15);
    else if (kind === 'shield') this._tone(300, 620, 0.28, 'triangle', 0.14);
    else if (kind === 'lightning') this._tone(1100, 260, 0.18, 'square', 0.13);
    else this._tone(420, 860, 0.2, 'sine', 0.14);
  }

  playChest() {
    this._tone(523, 659, 0.12, 'triangle', 0.15);
    setTimeout(() => this._tone(659, 784, 0.14, 'triangle', 0.15), 90);
    setTimeout(() => this._tone(784, 1046, 0.22, 'sine', 0.16), 180);
  }

  playCheckpoint() {
    this._tone(440, 880, 0.22, 'sine', 0.15);
    setTimeout(() => this._tone(660, 1320, 0.26, 'triangle', 0.13), 120);
  }

  playHit() {
    this._tone(180, 55, 0.2, 'sawtooth', 0.18);
  }

  playEnemyHit() {
    this._tone(320, 110, 0.12, 'square', 0.12);
  }

  playBossSlam() {
    this._tone(110, 38, 0.35, 'sawtooth', 0.22);
  }

  playVictory() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      setTimeout(() => this._tone(n, n * 1.02, 0.24, 'triangle', 0.15), i * 110);
    });
  }
}

export const sound = new SoundEngine();
