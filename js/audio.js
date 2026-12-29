'use strict';
// Kodla üretilen sesler. İlk dokunuşta başlar.
const Snd = {
  ctx: null, master: null, on: true, hum: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    this.master = this.ctx.createGain(); this.master.gain.value = this.on ? 0.5 * (this.vol === undefined ? 1 : this.vol) : 0; this.master.connect(this.ctx.destination);
    const len = this.ctx.sampleRate; this.buf = this.ctx.createBuffer(1, len, len);
    const d = this.buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    // rüzgâr
    const n = this.ctx.createBufferSource(); n.buffer = this.buf; n.loop = true; n.playbackRate.value = 0.4;
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260;
    const g = this.ctx.createGain(); g.gain.value = 0.09; const l = this.ctx.createOscillator(), lg = this.ctx.createGain(); l.frequency.value = 0.09; lg.gain.value = 0.045; l.connect(lg); lg.connect(g.gain); l.start();
    n.connect(f); f.connect(g); g.connect(this.master); n.start();
    const rn = this.ctx.createBufferSource(), rf = this.ctx.createBiquadFilter(); rn.buffer = this.buf; rn.loop = true; rf.type = 'highpass'; rf.frequency.value = 1800; this.rain = this.ctx.createGain(); this.rain.gain.value = 0; rn.connect(rf); rf.connect(this.rain); this.rain.connect(this.master); rn.start();
    // istasyon uğultusu
    const o = this.ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = 52; this.hum = this.ctx.createGain(); this.hum.gain.value = 0; o.connect(this.hum); this.hum.connect(this.master); o.start();
  },
  toggle() { this.on = !this.on; if (this.master) this.master.gain.value = this.on ? 0.5 * (this.vol === undefined ? 1 : this.vol) : 0; return this.on; },
  setHum(v) { if (this.hum) this.hum.gain.setTargetAtTime(v ? 0.16 : 0, this.ctx.currentTime, 0.4); },
  setRain(v) { if (this.rain) this.rain.gain.setTargetAtTime(v * 0.07, this.ctx.currentTime, 1.5); },
  noise(dur, freq, vol, type = 'lowpass') {
    if (!this.ctx) return; const t = this.ctx.currentTime, n = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    n.buffer = this.buf; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    n.connect(f); f.connect(g); g.connect(this.master); n.start(t, Math.random() * 0.4); n.stop(t + dur);
  },
  tone(a, b, dur, vol, type = 'sine') {
    if (!this.ctx) return; const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur);
  },
  play(id) {
    switch (id) {
      case 'step': this.noise(0.06, 420, 0.1); break;
      case 'shot': this.noise(0.35, 1800, 0.9); this.tone(160, 40, 0.2, 0.6); break;
      case 'bow': this.noise(0.09, 2500, 0.25, 'highpass'); this.tone(300, 90, 0.1, 0.2); break;
      case 'agirshot': this.noise(0.5, 1300, 1); this.tone(110, 28, 0.32, 0.8); break;
      case 'pompa': this.noise(0.55, 900, 1.1); this.tone(90, 24, 0.4, 0.9); setTimeout(() => { this.noise(0.05, 2600, 0.3, 'bandpass'); }, 420); break;
      case 'seri': this.noise(0.16, 2200, 0.8); this.tone(190, 60, 0.1, 0.5); break;
      case 'agir': this.noise(0.18, 380, 0.8); this.tone(95, 34, 0.2, 0.75); break;
      case 'orsu': for (let i = 0; i < 3; i++) setTimeout(() => { this.tone(1450 + i * 120, 1300, 0.22, 0.13, 'triangle'); this.noise(0.05, 3200, 0.3, 'highpass'); }, i * 240); break;
      case 'tik': for (let i = 0; i < 4; i++) setTimeout(() => this.tone(1900, 1500, 0.03, 0.09, 'square'), i * 160); break;
      case 'tren': for (const f of [311, 370, 466]) this.tone(f, f * 0.97, 2, 0.12, 'sawtooth'); this.noise(1.6, 700, 0.35); break;
      case 'uyan': this.tone(150, 320, 0.5, 0.12, 'sawtooth'); break;
      case 'fark': this.tone(520, 780, 0.12, 0.13, 'triangle'); break;
      case 'pul': this.tone(1200, 1500, 0.07, 0.08); setTimeout(() => this.tone(1500, 1700, 0.09, 0.08), 70); break;
      case 'yanki': this.tone(220, 880, 0.9, 0.12); this.tone(330, 1320, 1.1, 0.08); break;
      case 'kir': this.noise(0.4, 2800, 0.5, 'bandpass'); this.tone(300, 60, 0.5, 0.2, 'sawtooth'); break;
      case 'swing': this.noise(0.13, 1100, 0.2, 'bandpass'); break;
      case 'hit': this.noise(0.13, 600, 0.6); this.tone(120, 50, 0.13, 0.5); break;
      case 'scream': this.tone(900, 190, 0.9, 0.22, 'sawtooth'); this.tone(960, 240, 0.8, 0.16, 'square'); break;
      case 'click': this.tone(620, 420, 0.05, 0.12); break;
      case 'loot': this.noise(0.12, 1500, 0.2, 'bandpass'); this.tone(330, 440, 0.12, 0.1); break;
      case 'good': this.tone(392, 392, 0.18, 0.12); setTimeout(() => this.tone(587, 587, 0.3, 0.12), 110); break;
      case 'bad': this.tone(220, 130, 0.4, 0.2, 'triangle'); break;
      case 'balta': this.noise(0.09, 900, 0.75); this.tone(210, 90, 0.09, 0.4, 'triangle'); this.noise(0.05, 2600, 0.18, 'highpass'); break;
      case 'devril': this.noise(0.9, 520, 0.9); this.tone(80, 30, 0.5, 0.6); setTimeout(() => this.noise(0.5, 1800, 0.25), 90); break;
      case 'tas': this.tone(1250, 700, 0.07, 0.2, 'square'); this.noise(0.08, 2400, 0.5, 'bandpass'); break;
      case 'cekic': this.tone(620, 300, 0.05, 0.3, 'square'); this.noise(0.06, 1500, 0.5); break;
      case 'hisirti': this.noise(0.22, 3200, 0.14, 'highpass'); break;
      case 'kapi': this.tone(190, 130, 0.22, 0.12, 'sawtooth'); this.noise(0.1, 500, 0.4); break;
      case 'kapan': this.tone(1700, 500, 0.08, 0.35, 'square'); this.noise(0.1, 2800, 0.5, 'highpass'); break;
      case 'su': for (let i = 0; i < 3; i++) setTimeout(() => this.tone(420 + i * 90, 620 + i * 90, 0.09, 0.12), i * 130); break;
      case 'ye': for (let i = 0; i < 3; i++) setTimeout(() => this.noise(0.05, 1700, 0.22, 'bandpass'), i * 140); break;
      case 'glass': this.noise(0.3, 4200, 0.4, 'highpass'); break;
      case 'fire': this.noise(0.9, 700, 0.6); break;
      case 'dice': for (let i = 0; i < 5; i++) setTimeout(() => this.noise(0.04, 2200, 0.25, 'bandpass'), i * 90); break;
      case 'fight': this.tone(70, 55, 1.2, 0.5, 'triangle'); this.tone(140, 105, 0.9, 0.2, 'sawtooth'); break;
    }
  },
};
