// audio.js — every sound is a Web Audio oscillator, no audio files at all.
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.16;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.16;
    return this.muted;
  }

  blip(freqStart, freqEnd, duration, type, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), t0 + duration);
    gain.gain.setValueAtTime(0.9, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  gobble() {
    // Tom's signature: two quick descending gobbles.
    this.blip(420, 180, 0.09, 'sawtooth');
    this.blip(380, 150, 0.11, 'sawtooth', 0.1);
  }

  jump() {
    this.blip(300, 640, 0.14, 'sine');
  }

  corn() {
    this.blip(880, 880, 0.07, 'triangle');
    this.blip(1320, 1320, 0.09, 'triangle', 0.07);
  }

  goldenCorn() {
    this.blip(660, 660, 0.08, 'triangle');
    this.blip(880, 880, 0.08, 'triangle', 0.08);
    this.blip(1320, 1320, 0.14, 'triangle', 0.16);
  }

  thud() {
    this.blip(160, 55, 0.22, 'square');
  }

  farmerGrumble() {
    this.blip(140, 90, 0.3, 'sawtooth');
    this.blip(120, 70, 0.3, 'sawtooth', 0.28);
  }

  knifeWhizz() {
    this.blip(1400, 300, 0.18, 'sine');
  }

  fanfare() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => this.blip(freq, freq, 0.22, 'triangle', i * 0.13));
  }

  caughtSting() {
    const notes = [392, 330, 262, 196];
    notes.forEach((freq, i) => this.blip(freq, freq * 0.94, 0.3, 'sawtooth', i * 0.16));
  }
}
