(function () {
  /**
   * Manages the looping background track (assets/senorita.mp4) at -20 dB (gain = 0.1)
   * plus subtle, gentle Web Audio sound effects (paper open, chime, firework sparkle).
   */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.bgmEl = null;
      this.bgmSource = null;
      this.bgmGain = null;
      this.muted = false;
      this.started = false;
    }

    init() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 1;
      this.masterGain.connect(this.ctx.destination);

      // Background track: looped, -20 dB (10^(-20/20) = 0.1)
      this.bgmEl = document.createElement('video');
      this.bgmEl.src = 'assets/senorita.mp4';
      this.bgmEl.loop = true;
      this.bgmEl.playsInline = true;
      this.bgmEl.preload = 'auto';
      this.bgmEl.volume = 1.0;

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.1; // Exact -20 dB attenuation

      try {
        if (location.protocol === 'file:') throw new Error('file');
        this.bgmSource = this.ctx.createMediaElementSource(this.bgmEl);
        this.bgmSource.connect(this.bgmGain);
        this.bgmGain.connect(this.masterGain);
      } catch (_) {
        // Fallback if MediaElementSource is restricted
        this.bgmEl.volume = 0.1;
      }
    }

    start() {
      this.init();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      if (!this.started && this.bgmEl) {
        this.started = true;
        this.bgmEl.play().catch(() => {
          this.started = false;
        });
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.05);
      }
      if (this.bgmEl && !this.bgmSource) {
        this.bgmEl.muted = this.muted;
      }
      return this.muted;
    }

    playEnvelopeOpen() {
      this.start();
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;

      // Soft warm chime + gentle paper whoosh
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        g.gain.setValueAtTime(0.0001, now + i * 0.07);
        g.gain.exponentialRampToValueAtTime(0.045, now + i * 0.07 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.9);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.95);
      });
    }

    playSparkle() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880 + Math.random() * 420, now);
      osc.frequency.exponentialRampToValueAtTime(1400, now + 0.18);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.028, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.38);
    }

    playFireworkPop() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const bufSize = this.ctx.sampleRate * 0.35;
      const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.08));
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(750, now);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      src.start(now);
    }
  }

  window.RomisaaApp = window.RomisaaApp || {};
  window.RomisaaApp.SoundEngine = SoundEngine;
})();
