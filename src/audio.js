// Offline Web Audio API synthesized sound effects + BGM loop (zero external assets)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmActive = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.bgmGain = null;
  }

  _ensureCtx() {
    try {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.ctx && !this.bgmGain) {
        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = 1;
        this.bgmGain.connect(this.ctx.destination);
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.muted) {
      this._clearBgmTimer();
      if (this.bgmGain && this.ctx) {
        this.bgmGain.gain.setValueAtTime(0, this.ctx.currentTime);
      }
    } else {
      const ctx = this._ensureCtx();
      if (ctx && this.bgmGain) {
        this.bgmGain.gain.setValueAtTime(1, ctx.currentTime);
      }
      if (this.bgmActive) {
        this._startBgmLoop();
      }
    }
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

  _bgmNote(freq, duration, type = 'triangle', gainVal = 0.045) {
    if (this.muted || !freq) return;
    const ctx = this._ensureCtx();
    if (!ctx || !this.bgmGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.bgmGain);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  _clearBgmTimer() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  _startBgmLoop() {
    this._clearBgmTimer();
    if (this.muted || !this.bgmActive) return;

    // Upbeat adventure melody (16-step loop)
    const melody = [
      523.25, 659.25, 783.99, 659.25,
      880.00, 783.99, 659.25, 587.33,
      523.25, 587.33, 659.25, 783.99,
      659.25, 587.33, 523.25, 0
    ];
    const bass = [
      130.81, 0, 196.00, 0,
      146.83, 0, 196.00, 0,
      130.81, 0, 164.81, 0,
      196.00, 0, 130.81, 0
    ];

    this.bgmTimer = setInterval(() => {
      if (!this.bgmActive || this.muted) return;
      const idx = this.bgmStep % melody.length;
      const mFreq = melody[idx];
      const bFreq = bass[idx];
      if (mFreq > 0) this._bgmNote(mFreq, 0.17, 'triangle', 0.045);
      if (bFreq > 0) this._bgmNote(bFreq, 0.22, 'sine', 0.055);
      this.bgmStep = (this.bgmStep + 1) % melody.length;
    }, 190);
  }

  startBGM() {
    this.bgmActive = true;
    this._ensureCtx();
    if (!this.muted) {
      this._startBgmLoop();
    }
  }

  stopBGM() {
    this.bgmActive = false;
    this._clearBgmTimer();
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
    const k = String(kind).toLowerCase();
    if (k === 'fire') this._tone(190, 480, 0.24, 'sawtooth', 0.16);
    else if (k === 'ice') this._tone(920, 420, 0.22, 'sine', 0.15);
    else if (k === 'shield') this._tone(300, 620, 0.28, 'triangle', 0.14);
    else if (k === 'lightning') this._tone(1100, 260, 0.18, 'square', 0.13);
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
