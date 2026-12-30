'use strict';
// Akıcılık: grafik düzeyleri. 2 yüksek, 1 orta (dokunmatik başlangıcı), 0 düşük. Otomatikte kare süresi izlenir, kasarsa düzey düşer.
const Hiz = {
  d: 2, ort: 0, say: 0, isin: 1, ilk: 0, sure: 0, eksik: 0, cizer: false, bos: null, son: new Map(),
  dokun: (() => { try { return matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1 && !matchMedia('(pointer: fine)').matches; } catch (e) { return false; } })(),
  // Tuval çözünürlüğü: piksel sayısı sınırın altında kalan en keskin oran
  oran() { const D = window.devicePixelRatio || 1; if (this.d === 2) return Math.min(2, D); const s = this.d ? 1.35e6 : 0.95e6; for (const r of [2, 1.5]) if (r <= D && innerWidth * innerHeight * r * r <= s) return r; return Math.min(1, D); },
  uygula(d) { this.d = d; this.ort = 0; this.say = 0; document.body.classList.toggle('hafif', d < 2); G.kat = null; if (G.cv) G.resize(); },
  sec() { this.uygula(AYAR.grafik >= 0 ? AYAR.grafik : AYAR.oto >= 0 ? AYAR.oto : this.dokun ? 1 : 2); },
  // Son karelerin ortalaması sınırı aşarsa bir düzey in
  olc(dt) {
    if (AYAR.grafik >= 0 || !G.map || G.demo || document.hidden || dt > 0.4) { this.say = 0; this.ort = 0; return; } this.ort += dt; if (++this.say < 90) return;
    const o = this.ort / this.say; this.ort = 0; this.say = 0; if (this.isin > 0) { this.isin--; return; } if (o > 0.036 && this.d > 0) { AYAR.oto = this.d - 1; ayarla(); this.isin = 1; this.uygula(AYAR.oto); }
  },
};
if (AYAR.grafik === undefined) AYAR.grafik = -1;

// ---------- ÇÖZÜNÜRLÜK ----------
G.resize = function () {
  const d = Hiz.oran(), W = innerWidth, H = innerHeight, w = Math.round(W * d), h = Math.round(H * d); this.W = W; this.H = H; this.dpr = d; if (this.cv.width !== w) this.cv.width = w; if (this.cv.height !== h) this.cv.height = h;
  const k = (window.devicePixelRatio || 1) / d; this.cv.style.imageRendering = k > 1.01 && Math.abs(k - Math.round(k)) < 0.01 ? 'pixelated' : ''; this.zoom = this.userZoom ? this.snapZoom(this.zoomRaw) : this.zoomRaw = this.snapZoom(W < 600 ? 1.1 : 1.3);
};

// ---------- KARE BÜTÇESİ: yeni resimler oyun akarken azar azar üretilir ----------
{
  const r0 = G.render; G.render = function () { Hiz.sure = 0; Hiz.cizer = Hiz.d < 2 && Hiz.ilk <= 0; if (Hiz.ilk > 0) Hiz.ilk--; try { r0.call(this); } finally { Hiz.cizer = false; } };
  const e0 = G.enter; G.enter = function () { Hiz.ilk = 2; Hiz.isin = 1; Hiz.ort = Hiz.say = 0; this.kat = null; return e0.apply(this, arguments); };
  const u0 = G.update; let once = 0; G.update = function (dt) { const t = performance.now(); if (once) Hiz.olc((t - once) / 1000); once = t; return u0.call(this, dt); };
  const b0 = Pix.bake; Pix.bake = function (key, w, h, ox, oy, fn, opt) {
    if (!Hiz.cizer || this.cache.has(key)) return b0.call(this, key, w, h, ox, oy, fn, opt);
    if (Hiz.sure > 8) { Hiz.eksik = 1; if (!Hiz.bos) { const cv = document.createElement('canvas'); cv.width = cv.height = 2; Hiz.bos = { cv, sil: cv, w: 2, h: 2, ox: 0, oy: 0, dims: Array(10).fill(cv) }; } return Hiz.bos; }
    const t = performance.now(), s = b0.call(this, key, w, h, ox, oy, fn, opt); Hiz.sure += performance.now() - t; return s;
  };
  // Kişi karesi hazır değilse aynı kişinin son karesi bir kare daha gösterilir
  const k0 = bakeBody; bakeBody = function (key, fn, opt) {
    const id = key.slice(0, key.indexOf('|')); if (!Hiz.cizer) return k0(key, fn, opt); let s;
    if (!Body.cache.has(key)) { s = Hiz.son.get(id); if (s && Hiz.sure > 0) return s; const t = performance.now(); s = k0(key, fn, opt); Hiz.sure += performance.now() - t; } else s = k0(key, fn, opt);
    Hiz.son.set(id, s); return s;
  };
  // Hafif düzeyde 8 yön ve 8 adım karesi: üretilecek resim dörtte bire iner
  const hafif = p => { const D = dir16(angOf(p)) & ~1, q = { ...p, ang: D / 16 * T2 }; if (p.walk && p.adim !== undefined) q.adim = Math.floor(p.adim * 8) / 8 + 0.001; return q; };
  const p0 = drawPerson; drawPerson = (c, X, Y, L, p) => p0(c, X, Y, L, Hiz.cizer ? hafif(p) : p);
  const s0 = drawSuskun; drawSuskun = (c, X, Y, t, p) => { if (!Hiz.cizer || p.hurt) return s0(c, X, Y, t, p); const r = p.walk ? (t === 'kosucu' ? 18 : 13) : p.sleep ? 3 : 6; return s0(c, X, Y, t, { ...hafif(p), t: (Math.floor(p.t * r / 2) * 2 + 0.5) / r }); };
  const d0 = Pix.dim; Pix.dim = function (s, q) { return d0.call(this, s, Hiz.cizer ? Math.round(q * 5) / 5 : q); };
  const g0 = Ground.step; Ground.step = function (ms) { return g0.call(this, Hiz.cizer ? Math.min(ms, ms > 6 ? 8 : 3) : ms); };
}

// ---------- GÖLGE KATMANI: hafif düzeyde yalnız duran şeylerin gölgesi, kamera kayınca yenilenir ----------
{
  const g0 = G.golgeler, PAY = 56; G.golgeler = function (c, L) {
    if (Hiz.d === 2) return g0.call(this, c, L); if (Hiz.d === 0 || AYAR.golge === 0) return; const am = this.amb(); if (am < 0.56) return; const guc = clamp((am - 0.36) * 0.95, 0, 0.44), z = this.zoom * this.dpr / 2, cx = this.cam.x + this.pan.x, cy = this.cam.y + this.pan.y;
    let K = this.kat; const t = performance.now(), n = L.reduce((x, i) => x + (i.o ? 1 : 0), 0);
    if (!K || K.z !== z || K.W !== this.W || K.H !== this.H || Math.abs(cx - K.x) > PAY * 0.8 || Math.abs(cy - K.y) > PAY * 0.8 || Math.abs(this.cyp - K.cyp) > 1 || Math.abs(S.hour - K.s) > 0.25 || (t - K.t > 1500 && Math.abs(n - K.n) > 0) || t - K.t > 6000 || (K.eksik && t - K.t > 150)) {
      Hiz.eksik = 0;
      // asıl çizici kendi tuvaline basar; biz tuvali biraz geniş açıp saklarız
      const W0 = this.W, H0 = this.H, sahte = document.createElement('canvas').getContext('2d'); sahte.canvas.width = sahte.canvas.height = 1; this.W = W0 + PAY * 2 * this.zoom; this.H = H0 + PAY * 2 * this.zoom;
      const m = this.zoom * this.dpr; sahte.setTransform(m, 0, 0, m, (W0 / 2 + PAY * this.zoom) * this.dpr - cx * m, (this.cyp + PAY * this.zoom) * this.dpr - cy * m);
      try { g0.call(this, sahte, L.filter(i => i.o)); } finally { this.W = W0; this.H = H0; } K = this.kat = { x: cx, y: cy, z, W: W0, H: H0, cyp: this.cyp, s: S.hour, t, n, eksik: Hiz.eksik };
    }
    if (guc < 0.03) return; c.save(); c.globalAlpha = guc; c.imageSmoothingEnabled = false; c.drawImage(this.gk, K.x - (this.W / 2) / this.zoom - PAY, K.y - K.cyp / this.zoom - PAY, this.gk.width / z, this.gk.height / z); c.restore();
  };
  const b0 = G.bulut; G.bulut = function (c, x0, y0, w, h) {
    if (Hiz.d === 2) return b0.apply(this, arguments); const e = s0.call(this).slice(1).map(v => Math.max(0, v * 1.17 - 255) / 43 * 11 | 0); if (!e[0] && !e[1]) return;
    c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgb(${e})`; c.fillRect(x0 - 20, y0 - 20, w + 40, h + 40); c.globalCompositeOperation = 'source-over';
  };
  // CSS süzgeci yerine aynı parlaklık gökyüzü renginden verilir
  const s0 = G.sky; G.sky = function () { const k = s0.call(this); return Hiz.cizer ? [k[0], ...k.slice(1).map(v => Math.min(255, v * 1.17))] : k; };
}

// ---------- KABA ZEMİN: asıl parça yetişene kadar görünen boşluğu 1/16 maliyetle doldurur ----------
{
  const M = new Map(), N = 64, out = [0, 0, 0]; let harita = null; const d0 = Ground.draw; Ground.draw = function (c, x0, y0, x1, y1, ms) {
    d0.call(this, c, x0, y0, x1, y1, ms); if (!Hiz.cizer) return; if (harita !== this.map) { harita = this.map; M.clear(); } const W = this.S * PS, k = this.S / N; let hak = 1;
    for (let cy = Math.floor(y0 / W); cy <= Math.floor(y1 / W); cy++) for (let cx = Math.floor(x0 / W); cx <= Math.floor(x1 / W); cx++) {
      const id = cx + '_' + cy; if (this.chunks.has(id)) { M.delete(id); continue; } if (this.empty(cx, cy)) continue; let s = M.get(id);
      if (!s) { if (!hak) continue; hak = 0; s = document.createElement('canvas'); s.width = s.height = N; const g = s.getContext('2d'), im = g.createImageData(N, N), d = im.data; for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) { this.pixel(this.map, cx * this.S + x * k + 2, cy * this.S + y * k + 2, out); d[i] = out[0]; d[i + 1] = out[1]; d[i + 2] = out[2]; d[i + 3] = 255; } g.putImageData(im, 0, 0); M.set(id, s); }
      c.imageSmoothingEnabled = false; c.drawImage(s, cx * W, cy * W, W + 0.9, W + 0.9);
    }
  };
}

// ---------- AYAR ----------
{
  const o = UI.ayarlar; UI.ayarlar = function (geri) {
    const r = o.call(this, geri), ilk = document.querySelector('.ayar'); if (!ilk) return r; const d = el('div', 'ayar', '<b>Grafik</b>'), g = el('div', 'secim');
    for (const [t, v] of [['Otomatik', -1], ['Düşük', 0], ['Orta', 1], ['Yüksek', 2]]) g.append(el('button', 'btn' + (AYAR.grafik === v ? ' on' : ''), t, () => { AYAR.grafik = v; AYAR.oto = -1; ayarla(); Hiz.sec(); this.ayarlar(geri); })); d.append(g); ilk.before(d); return r;
  };
  Hiz.sec();
}
