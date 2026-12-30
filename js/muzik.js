'use strict';
// Uyarlanan müzik: hazır parça yok, notalar oyunun durumuna göre anında çalınır. Sakin, gece, gerilim ve dövüş arasında yumuşak geçer.
const Muzik = {
  g: null, t: 0, adim: 0, hal: '', akor: 0,
  // Durum: [vuruş süresi, kök frekans, dizi, nota olasılığı, kalın ses, vurmalı]
  HAL: {
    menu: { s: 0.62, k: 110, d: [0, 3, 7, 10, 12, 15], p: 0.3, pad: 0.05, vur: 0 }, gun: { s: 0.56, k: 130.8, d: [0, 3, 5, 7, 10, 12], p: 0.26, pad: 0.035, vur: 0 }, yaz: { s: 0.5, k: 146.8, d: [0, 2, 5, 7, 9, 12], p: 0.3, pad: 0.03, vur: 0 }, kis: { s: 0.74, k: 116.5, d: [0, 2, 3, 7, 8, 12, 14], p: 0.28, pad: 0.04, vur: 0, can: 1 },
    gece: { s: 0.8, k: 87.3, d: [0, 1, 5, 7, 8], p: 0.14, pad: 0.055, vur: 0 }, kamp: { s: 0.46, k: 146.8, d: [0, 3, 5, 7, 10, 12], p: 0.42, pad: 0.035, vur: 0, tel: 1 }, gerilim: { s: 0.44, k: 73.4, d: [0, 1, 6, 7], p: 0.1, pad: 0.06, vur: 1 }, savas: { s: 0.215, k: 82.4, d: [0, 1, 3, 6, 7, 12], p: 0.3, pad: 0.05, vur: 2 },
  },
  AKOR: [[0, 7, 12], [-4, 3, 8], [-2, 5, 10], [-5, 2, 7]],
  bak() {
    if (!S || G.demo || G.mode === 'title' || !G.map) return 'menu'; if (G.mode === 'combat' || G.suru) return 'savas'; const h = G.hero(); if (!h) return 'gun';
    let y = 0; for (const a of G.actors) if (a.kind === 'foe' && !a.sleep && a.type !== 'geyik' && a.av && Math.abs(a.x - h.x) < 13 && Math.abs(a.y - h.y) < 13 && !G.isPassive(a)) y = Math.max(y, uzak(a, h) < 7 ? 2 : 1); if (y === 2) return 'savas'; if (y) return 'gerilim';
    if (yerlesimMi(h.tx, h.ty) || (S.ev && Math.hypot(S.ev[0] - h.x, S.ev[1] - h.y) < 12)) return 'kamp'; if (geceMi()) return 'gece'; const m = mevsimNo(); return m === 1 ? 'kis' : m === 3 ? 'yaz' : 'gun';
  },
  nota(f, t, d, v, tur, kes = 1400) { const c = Snd.ctx, o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(); o.type = tur; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = kes; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(0.03, d * 0.2)); g.gain.exponentialRampToValueAtTime(0.0002, t + d); o.connect(l); l.connect(g); g.connect(this.g); o.start(t); o.stop(t + d + 0.05); },
  pad(f, t, d, v) { const c = Snd.ctx, g = c.createGain(), l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(240, t); l.frequency.linearRampToValueAtTime(620, t + d * 0.5); l.frequency.linearRampToValueAtTime(240, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + d * 1.15); l.connect(g); g.connect(this.g); for (const k of [-0.6, 0.7]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = k * 9; o.connect(l); o.start(t); o.stop(t + d * 1.2); } },
  vur(t, kalin, v) { const c = Snd.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(kalin ? 105 : 190, t); o.frequency.exponentialRampToValueAtTime(kalin ? 38 : 90, t + 0.14); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0005, t + (kalin ? 0.24 : 0.1)); o.connect(g); g.connect(this.g); o.start(t); o.stop(t + 0.3); },
  // Yarım saniyelik parçalar halinde ileriye yazar
  adimla() {
    const c = Snd.ctx; if (!c || c.state !== 'running' || !Snd.master) return; const ses = AYAR.muzik === undefined ? 0.7 : AYAR.muzik; if (!this.g) { this.g = c.createGain(); this.g.gain.value = 0; this.g.connect(Snd.master); } const hd = ses * 0.9; if (this.hd !== hd) { this.hd = hd; this.g.gain.setTargetAtTime(hd, c.currentTime, 0.6); } if (!ses) return;
    const y = this.bak(); if (y !== this.hal) { const sert = y === 'savas' || this.hal === 'savas'; if (sert || this.adim % 8 === 0) { this.hal = y; this.adim = 0; } } const H = this.HAL[this.hal || 'menu']; if (this.t < c.currentTime) this.t = c.currentTime + 0.05;
    while (this.t < c.currentTime + 0.5) {
      const i = this.adim++, t = this.t, A = this.AKOR[this.akor]; this.t += H.s; if (i % 16 === 0) { this.akor = (this.akor + 1 + (Math.random() < 0.25 ? 1 : 0)) % 4; for (const n of (Hiz.d ? this.AKOR[this.akor] : this.AKOR[this.akor].slice(0, 2))) this.pad(H.k * Math.pow(2, n / 12), t, H.s * 16, H.pad); }
      if (Math.random() < H.p * (i % 4 === 0 ? 1.7 : i % 2 ? 0.6 : 1)) { const n = H.d[Math.random() * H.d.length | 0] + (Math.random() < 0.3 ? 12 : 0) + 12, f = H.k * Math.pow(2, n / 12); if (H.can) { this.nota(f * 2, t, 2.6, 0.045, 'sine', 5000); this.nota(f * 5.4, t, 0.9, 0.012, 'sine', 8000); } else if (H.tel) { this.nota(f, t, 1.3, 0.075, 'triangle', 2100); if (Math.random() < 0.3) this.nota(f * 1.498, t + H.s / 2, 1, 0.045, 'triangle', 1900); } else this.nota(f, t, H.vur === 2 ? 0.28 : 2.1, H.vur === 2 ? 0.05 : 0.06, H.vur === 2 ? 'square' : 'triangle', H.vur === 2 ? 700 : 1300); }
      if (H.vur === 1) { if (i % 4 === 0) this.vur(t, 1, 0.2); if (i % 4 === 1) this.vur(t - H.s * 0.45, 1, 0.12); } if (H.vur === 2) { if (i % 8 === 0 || i % 8 === 3 || i % 8 === 6) this.vur(t, 1, 0.26); if (i % 8 === 4) this.vur(t, 0, 0.15); if (i % 2 === 0) this.nota(H.k * Math.pow(2, (A[0] + (i % 8 === 6 ? 1 : 0)) / 12), t, 0.17, 0.085, 'sawtooth', 420); }
    }
  },
};
setInterval(() => { if (!document.hidden) try { Muzik.adimla(); } catch (e) { Muzik.hata = e; } }, 180);

// ---------- UYGULAMA OLARAK KURMA ----------
// Önce internet: güncelleme hiç eskimez. İnternet yoksa son indirilen sürüm açılır. Yerel geliştirmede çalışmaz.
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
const Kur_ = { e: null }; addEventListener('beforeinstallprompt', e => { e.preventDefault(); Kur_.e = e; }); addEventListener('appinstalled', () => { Kur_.e = null; });
{ const o = UI.ayarlar; UI.ayarlar = function (geri) { const r = o.call(this, geri); if (!matchMedia('(display-mode: standalone)').matches) { const L = document.querySelectorAll('.ayar'), d = el('div', 'ayar', '<b>Uygulama</b>'), g = el('div', 'secim'); if (Kur_.e) g.append(el('button', 'btn', 'Cihaza kur', () => { const e = Kur_.e; Kur_.e = null; if (e) e.prompt(); })); else g.append(el('p', 'role', 'Tarayıcı menüsünden "Ana ekrana ekle" ya da "Uygulamayı yükle" ile kurulur, internetsiz de açılır.')); d.append(g); if (L.length) L[L.length - 1].after(d); } return r; }; }
