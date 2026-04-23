class AudioManager {
  constructor() {
    this.ctx = null;
  }

  _init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _playTone(freq, type, duration, gainStart, gainEnd, delay) {
    if (!this.ctx) return;
    delay = delay || 0;
    const now = this.ctx.currentTime + delay;
    const osc  = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainStart, now);
    gain.gain.linearRampToValueAtTime(gainEnd, now + duration);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  _playFreqSweep(freqStart, freqEnd, type, duration, gainStart, gainEnd, delay) {
    if (!this.ctx) return;
    delay = delay || 0;
    const now = this.ctx.currentTime + delay;
    const osc  = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.linearRampToValueAtTime(freqEnd, now + duration);
    gain.gain.setValueAtTime(gainStart, now);
    gain.gain.linearRampToValueAtTime(gainEnd, now + duration);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  _playNoise(duration, filterFreq, gainVal, delay) {
    if (!this.ctx) return;
    delay = delay || 0;
    const bufSize = this.ctx.sampleRate * duration;
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const src    = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const gain   = this.ctx.createGain();
    src.buffer = buf;
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    gain.gain.setValueAtTime(gainVal, this.ctx.currentTime + delay);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + delay + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(this.ctx.currentTime + delay);
  }

  shoot() {
    this._init();
    this._playFreqSweep(880, 440, 'square', 0.08, 0.3, 0, 0);
  }

  enemyDie() {
    this._init();
    this._playNoise(0.2, 1200, 0.4, 0);
    this._playFreqSweep(300, 80, 'sawtooth', 0.15, 0.2, 0, 0);
  }

  playerHit() {
    this._init();
    this._playFreqSweep(200, 150, 'sawtooth', 0.12, 0.35, 0, 0);
    this._playNoise(0.1, 800, 0.2, 0);
  }

  levelUp() {
    this._init();
    const notes = [523, 659, 784, 1047];  // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      this._playTone(freq, 'sine', 0.12, 0.3, 0, i * 0.13);
    });
  }

  gameOver() {
    this._init();
    const notes = [400, 350, 300, 250, 180];
    notes.forEach((freq, i) => {
      this._playTone(freq, 'sine', 0.15, 0.25, 0, i * 0.16);
    });
  }

  victory() {
    this._init();
    const notes = [523, 659, 784, 880, 1047, 1047];
    notes.forEach((freq, i) => {
      this._playTone(freq, 'sine', 0.18, 0.3, 0, i * 0.15);
    });
  }
}
