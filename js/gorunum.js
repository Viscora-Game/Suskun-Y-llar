'use strict';
// Görünüm katmanı: seçilen yüzler, türlere ayrı siluet, yön gölgesi, canlı su, panel çerçeveleri.

// ---------- YÜZ: gözler ve ağız, pişen karenin üstüne tek tek piksel basılır ----------
Body.yuzBas = function (d) {
  const w = this.W, S = this.SS, Z = this.Z, koy = (x, y, c) => { const p = (y * w + x) * 4; if (d[p + 3] === 255) { d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; } };
  const gor = q => { const x = Math.floor(this.OX + q[0] * Z), y = Math.floor(this.OY - q[1] * Z); if (x < 2 || y < 2 || x >= w - 2 || y >= this.H - 2) return null; return q[2] * Z >= this.z[(y * S) * w * S + x * S] - 1.3 * Z ? [x, y] : null; };
  for (const f of this.yuz || []) {
    const e = f.goz.map(gor), on = f.yon; if (on[2] < -0.1) continue; const dx = on[0] > 0.35 ? 1 : 0;
    for (const q of e) if (q) { const [x, y] = q, X = x - 1; koy(X, y - 2, f.kas); koy(X + 1, y - 2, f.kas); koy(X, y - 1, [240, 232, 214]); koy(X + 1, y - 1, [240, 232, 214]); koy(X, y, [214, 200, 180]); koy(X + 1, y, [214, 200, 180]); koy(X + dx, y - 1, [22, 17, 16]); koy(X + dx, y, [22, 17, 16]); }
    const a = gor(f.agiz); if (a && !f.sakal) { koy(a[0] - 1, a[1], f.dudak); koy(a[0], a[1], f.dudak); koy(a[0] + 1, a[1], f.dudak); }
  }
};

// ---------- TÜRLER: her birinin uzaktan tanınan bir gövdesi var ----------
Object.assign(TUR, {
  cigirtkan: { z: 1.02, sx: [1, 1, 1.06], ton: [1.12, 0.74, 0.7] },
  kosucu: { z: 1, sx: [1, 0.82, 1], ton: [0.74, 0.5, 0.46], pose: ([f, r, u]) => { const k = Math.max(0, u - 21); return [f + k * 0.78 - 3, r * (1 + k * 0.012), u - k * 0.52]; } },
  dev: { z: 1.22, sx: [1.4, 1.72, 0.98], ton: [0.84, 0.72, 0.88], pose: ([f, r, u]) => { const k = Math.max(0, u - 27); return [f + k * 0.42, r, u - k * 0.24]; } },
  tukuren: { z: 1.02, sx: [1.02, 1.04, 0.88], ton: [0.82, 0.94, 0.62] },
});
buildTur = (type, p, ang) => {
  const T = TUR[type], B = Body, bg = B.begin, sn = Math.sin(p.f / 12 * T2), cs = Math.cos(p.f / 12 * T2), at = p.atk || 0, V = p.v || 0, SK = C3('#b9b2a2'), RED = C3('#7a2320'), DK = C3('#5a5047');
  if (T) { const [a, b, h] = T.sx.map(v => v * T.z), po = T.pose; B.begin = function (q) { bg.call(this, q); const w = this.view; this.view = v => { const [f, r, u] = po && !p.sleep ? po(v) : v; return w([f * a, r * b, u * h]); }; }; }
  try {
    buildSuskun(type === 'ana' ? 'koro' : T && type !== 'cigirtkan' ? 'suskun' : type, type === 'suskun' ? p : T ? { ...p, v: type === 'ana' ? 0 : 3 } : p, ang); const K = B.kafa || [2, 0, 52];
    if (type === 'suskun') { // eski hayatlarından kalanlar: palto, hırka, önlük, saç
      const c = C3(['#4f5f6e', '#7a5f3c', '#5f6b4a', '#7d7466', '#6a4548', '#3f4a48'][V % 6]), o = p.sleep ? -14 : 0;
      if (V % 6 !== 3) { B.loft([[[-2.6, 0, 18 + o], 2.9, 5.2], [[-1.8, 0, 27 + o], 2.7, 4.3], [[0.4, 0, 38 + o], 3, 5.2], [[0.6, 0, 41.5 + o], 2.2, 3.6]], B.AX, c, 0.98); for (const s of [-1, 1]) B.limb([1.6, s * 4.1, 38 + o], [0.6, s * 4.8, 19 + o + hash(V, s) * 4], 1.3, 1, c, 0.86); }
      const h = C3(['#2b2320', '#6b6058', '#4a2f22'][V % 3]); if (V % 6 !== 0) { B.ell(V3.add(K, [-1.2, 0, 1.6]), B.AX, [2.9, 2.8, 3], h); if (V & 1) for (let i = -2; i <= 2; i++) B.limb(V3.add(K, [-1.6, i * 1.1, 1]), V3.add(K, [-2.8 + Math.abs(i) * 0.7, i * 1.5 + sn * 0.3, -7 - hash(V, i + 4) * 4]), 0.95, 0.35, h, 0.85 + (i & 1) * 0.15); }
      return;
    }
    if (!T || p.sleep) return;
    if (type === 'cigirtkan') { // yelpaze gibi açılan et yelesi ve şişen gırtlak
      const n = 9, ac = 0.75 + at * 0.5 + Math.abs(cs) * 0.12, uc = []; for (let i = 0; i < n; i++) { const g = (i / (n - 1) - 0.5) * Math.PI * 1.35, R = 10.5 * ac, e = V3.add(K, [-2.6 - at, Math.sin(g) * R, Math.cos(g) * R * 0.95]); uc.push(e); B.limb(V3.add(K, [-1.6, Math.sin(g) * 2, Math.cos(g) * 2]), e, 0.85, 0.4, RED, 1.1); }
      for (let i = 1; i < n; i++) for (let k = 1; k < 7; k++) { const q = k / 7; B.limb(V3.mix(K, uc[i - 1], q), V3.mix(K, uc[i], q), 0.5, 0.5, C3('#a8584c'), 0.72 + q * 0.4); }
      B.ball(V3.add(K, [2.4, 0, -6.4]), 3 + at * 2.6 + Math.abs(cs) * 0.7, C3('#d08a70'), 1.1); B.ell(V3.add(K, [2.6, 0, -0.6]), B.AX, [1.3, 1.7, 2.4 + at * 1.4], C3('#1c0709'), 1); for (let i = 0; i < 8; i++) { const g = i / 8 * T2; B.ball(V3.add(K, [3.4, Math.sin(g) * 1.7, -0.6 + Math.cos(g) * (2.3 + at * 1.3)]), 0.45, C3('#efe6cf'), 1.2); }
    }
    if (type === 'kosucu') { // sırtı diken diken, elleri yere değen koşucu
      for (let i = 0; i < 8; i++) B.limb([-1.4, 0, 26 + i * 3], [-6.5 - (i % 2) * 2, (i % 2 ? 1 : -1) * 0.8, 29 + i * 3.1], 1, 0.2, C3('#e6dcc4'), 1.05); for (const s of [-1, 1]) { const o = [1, s * 4.6, 42], e = [10 + sn * s * 5 + at * 9, s * 6.4, 6 + at * 16 + Math.max(0, cs * s) * 5], d = V3.add(V3.mix(o, e, 0.5), [-3, s * 2.4, 3]); B.limb(o, d, 1.7, 1.2, SK); B.limb(d, e, 1.3, 0.9, SK); for (const q of [-1, 0, 1]) B.limb(e, V3.add(e, [3.4, q * 1.3, -2.6]), 0.55, 0.2, C3('#e6dcc4'), 1.1); } B.ell(V3.add(K, [3, 0, -2]), B.AX, [1.6, 1.5, 1.3 + at], C3('#2b0b0d'), 1.2);
    }
    if (type === 'dev') { // birkaç bedenin tek sırtta birleştiği yığın
      for (const [f, r, u, q] of [[-4, 0, 39, 5.4], [-3.4, -3.4, 35, 4.4], [-3.4, 3.4, 36, 4.6], [-2, 0, 45, 4], [-4.4, 0, 30, 4.4]]) B.ball([f, r, u], q + sn * 0.15, SK, 0.92); for (const [f, r, u, z] of [[-1.5, -4.8, 46, 1], [-3.6, 3.6, 46.5, 0.9], [2.4, 4.8, 39, 0.85]]) { B.ell([f, r, u + sn * 0.3], B.AX, [2.6 * z, 2.2 * z, 3.4 * z], SK, 1.06); B.ell([f + 2 * z, r, u - 1.2 * z], B.AX, [0.7, 0.8 * z, 1.3 * z], C3('#2b0b0d'), 1); }
      for (const s of [-1, 1]) { const o = [0, s * 5, 38], e = [6 + at * 12, s * 7.4, 9 + at * 20 + sn * s], d = V3.add(V3.mix(o, e, 0.45), [-1.6, s * 1.6, 0]); B.limb(o, d, 3, 2.6, SK, 0.98); B.limb(d, e, 2.6, 2.4, SK, 0.98); B.ball(e, 3.1, SK, 1.05); for (const q of [-1, 0, 1]) B.ball(V3.add(e, [2, q * 1.7, -1.6]), 1.2, DK, 1.1); }
      for (let i = 0; i < 6; i++) B.limb([-6, -4 + i * 1.6, 41 - i % 3 * 3], [-9, -5 + i * 2 + sn * 0.4, 36 - i % 2 * 4], 0.9, 0.5, SK, 0.85);
    }
    if (type === 'tukuren') { // sarkan zehir kesesi
      const G_ = C3('#b9c24e'), P_ = C3('#e4ea86'), sis = 1 + Math.abs(cs) * 0.05 + at * 0.1; B.ell([4.6, 0, 27], B.AX, [6.8 * sis, 7 * sis, 7.8 * sis], G_, 1); B.ell([5.6, 0, 20.5], B.AX, [4.4, 5, 3.4], G_, 0.8); for (let i = 0; i < 12; i++) { const g = hash(i, 1) * 3 - 1.5, u = hash(i, 2) * 11 - 5; B.ball([4.6 + Math.cos(g) * 6.4, Math.sin(g) * 6.6, 27 + u], 0.9 + hash(i, 3), P_, 1.25); }
      for (const s of [-1, 1]) B.ball(V3.add(K, [1.6, s * 2.8, -2.4]), 2.2 + at * 2, G_, 1.1); for (let i = 0; i < 3; i++) B.limb(V3.add(K, [3, i - 1, -3]), V3.add(K, [3.6, i - 1, -7 - i % 2 * 2 + sn]), 0.45, 0.25, P_, 1.2);
    }
    if (type === 'ana') for (let i = 0; i < 7; i++) { const g = i / 7 * T2, wv = Math.sin(p.f / 12 * T2 + i) * 2, e = [Math.cos(g) * (10 + at * 5), Math.sin(g) * (10 + at * 5), 56 + wv]; B.limb([Math.cos(g) * 4, Math.sin(g) * 4, 48], e, 1.1, 0.5, RED, 1); B.ball(e, 1.5, C3('#e2a54a'), 1.2); }
    if (type === 'bogulan') { // uzun kollar, yüze dökülen saç, sarkan yosun
      const OT = C3('#4c5a3c'); for (const s of [-1, 1]) { const o = [0, s * 5, 42], d = [5 + at * 8, s * 10, 26 + at * 14], e = [10 + at * 15, s * 8 + sn * s, 10 + at * 20]; B.limb(o, d, 2, 1.5, SK, 1); B.limb(d, e, 1.5, 1.2, SK, 1); for (const q of [-1, 0, 1]) B.limb(e, V3.add(e, [2.4 + at * 2, q * 1.7, -4.4 + at * 4]), 0.65, 0.3, SK, 0.85); for (let i = 0; i < 3; i++) { const m = V3.mix(o, d, 0.25 + i * 0.3); B.limb(m, V3.add(m, [0, 0, -5 - hash(i, s + 2) * 5]), 0.7, 0.3, OT, 0.9); } }
      for (let i = 0; i < 13; i++) { const g = i / 13 * T2, x = Math.cos(g) * 3.3, y = Math.sin(g) * 3.1; B.limb(V3.add(K, [x * 0.3, y * 0.3, 4]), V3.add(K, [x, y, 0.5]), 1.1, 0.9, OT, 0.85 + (i & 1) * 0.25); B.limb(V3.add(K, [x, y, 0.5]), V3.add(K, [x * 1.2, y * 1.25, -8 - hash(i, 3) * 8]), 0.85, 0.35, OT, 0.8 + (i & 1) * 0.25); }
    }
  } finally { B.begin = bg; }
};

// Güneş gün boyu döner: sabah gölge sağa, öğlen ayakucuna, akşam sola uzar
Pix.gx = 0.72; Pix.gy = 0.27;
// ---------- YÖN GÖLGESİ: bütün gölgeler ayrı bir katmanda toplanır, üst üste binince kararmaz ----------
Object.assign(Pix, {
  silu(s) {
    if (s.sil) return s.sil; const cv = document.createElement('canvas'), w = cv.width = s.w >> 1, h = cv.height = s.h >> 1, g = cv.getContext('2d', { willReadFrequently: true }), k = document.createElement('canvas'); k.width = s.w; k.height = s.h; const q = k.getContext('2d', { willReadFrequently: true }); q.drawImage(s.cv, 0, 0);
    const a = q.getImageData(0, 0, s.w, s.h).data, im = g.createImageData(w, h), d = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * 2 * s.w + x * 2) * 4; if (a[i + 3] > 240) d[(y * w + x) * 4 + 3] = 255; } g.putImageData(im, 0, 0); return s.sil = cv;
  },
  golgeDus(c, s, X, Y, flip) { const u = PS / (s.den || 1), v = this.silu(s); c.save(); c.transform(1, 0, -this.gx, -this.gy, X, Y); if (flip) c.scale(-1, 1); c.drawImage(v, -s.ox * u, -s.oy * u, s.w * u, s.h * u); c.restore(); },
});
{ const p0 = Pix.put; Pix.put = function (c, s, X, Y, flip, q) { if (this.golge) return this.golgeDus(c, s, X, Y, flip); return p0.call(this, c, s, X, Y, flip, q); }; }
const GOLGESIZ = { wall: 1, window: 1, door: 1, fire: 1, candle: 1, reed: 1, bones: 1, busb: 1, carb: 1, rubble: 1, ekin: 1, log: 1 }; for (const k of GOLGESIZ_EK) GOLGESIZ[k] = 1;
G.golgeler = function (c, L) {
  const am = this.amb(), gece = am < 0.56, guc = gece ? 0.42 : clamp((am - 0.36) * 0.95, 0, 0.44), gs = clamp((S ? S.hour : 9) - 5.5, 0, 15) / 15; if (AYAR.golge === 0) return; const sx = Math.cos(gs * Math.PI) * 1.15, sy = 0.2 + Math.sin(gs * Math.PI) * 0.14; Pix.gx = sx; Pix.gy = sy; const o = 0.5 * this.dpr, W = Math.ceil(this.W * o), H = Math.ceil(this.H * o); if (!this.gk) { this.gk = document.createElement('canvas'); this.gc = this.gk.getContext('2d'); } if (this.gk.width !== W || this.gk.height !== H) { this.gk.width = W; this.gk.height = H; }
  const g = this.gc, t = c.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(t.a / 2, 0, 0, t.d / 2, t.e / 2, t.f / 2); g.imageSmoothingEnabled = false; const h = this.lastHero;
  Pix.golge = 1; try {
    if (gece) { // karanlıkta gölgeyi ateş ve lamba düşürür
      const I = this.map.lights.filter(l => Math.abs(l.x - h.x) < 20 && Math.abs(l.y - h.y) < 20 && l.t !== 'candle' && this.vis[l.y * this.map.w + l.x]); if (!I.length) return;
      for (const i of L) { const q = i.a || i.o; if (!q || (i.o && (GOLGESIZ[i.o.t] || i.o.t === 'lamp' || i.o.t === 'core')) || (i.a && i.a.down)) continue; let b = null; for (const l of I) { const d = Math.hypot(l.x - q.x, l.y - q.y); if (d > 0.4 && d < 8 && (!b || d < b[0])) b = [d, l]; } if (!b) continue; const X = (q.x - b[1].x) - (q.y - b[1].y), Y = (q.x - b[1].x) + (q.y - b[1].y), n = Math.hypot(X, Y) || 1, u = 0.35 + b[0] * 0.13; Pix.gx = X / n * u; Pix.gy = Y / n * u * 0.5 || 0.05; g.globalAlpha = clamp(1.15 - b[0] / 8, 0, 1); if (i.a) this.drawActor(g, i.a); else drawObj(g, i.o, i.X, i.Y, 1, this.time, false); } g.globalAlpha = 1; return;
    }
    // yapı gölgesi: taban ile güneş yönünde kaymış tabanın birleşimi
    g.fillStyle = '#000'; for (const r of this.map.rooms) if (Math.abs(r.x - h.x) < 45 && Math.abs(r.y - h.y) < 45) { const bo = r.open ? 40 : 84, vx = sx * bo, vy = sy * bo, P = [[r.x - 0.5, r.y - 0.5], [r.x + r.w - 0.5, r.y - 0.5], [r.x + r.w - 0.5, r.y + r.h - 0.5], [r.x - 0.5, r.y + r.h - 0.5]].map(q => iso(q[0], q[1])), D = Q => { g.beginPath(); Q.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); }; D(P.map(q => [q.x + vx, q.y + vy])); for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; D([[a.x, a.y], [b.x, b.y], [b.x + vx, b.y + vy], [a.x + vx, a.y + vy]]); } }
    for (const i of L) if (i.a) { if (!i.a.down) this.drawActor(g, i.a); } else if (i.o && !GOLGESIZ[i.o.t]) drawObj(g, i.o, i.X, i.Y, 1, this.time, false);
  } finally { Pix.golge = 0; if (gece) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = guc; c.imageSmoothingEnabled = true; c.drawImage(this.gk, 0, 0, W / o * this.dpr, H / o * this.dpr); c.restore(); } } if (guc < 0.03 || gece) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = guc; c.imageSmoothingEnabled = true; c.drawImage(this.gk, 0, 0, W / o * this.dpr, H / o * this.dpr); c.restore();
};
// Bir canlının önünü kapatan ağaç ve yapılar saydamlaşır
const ORTER = { tree: 1, tent: 1, parcab: 1, bus: 1, vagon: 1, lokomotif: 1, kamyon: 1, karavan: 1, konteyner: 1, silo: 1, tower: 1, tank: 1, shelf: 1, books: 1, heykel: 1, kamyonet: 1 };
G.orter = (o, X, Y, L) => { if (!ORTER[o.t]) return false; const by = o.t === 'tree' ? 44 : 60; for (const q of L) { const dy = Y - q.y; if (dy > 6 && dy < (o.t === 'tree' ? 190 : 100) && Math.abs(X - q.x) < by) return true; } return false; };

// ---------- CANLI SU ----------
const SU_KARE = 8, SuK = { m: new Map(), son: 0 };
{
  const r0 = Ground.reset; Ground.reset = function (m) { r0.call(this, m); SuK.m.clear(); };
  // Bir zemin parçasının su maskesi ve kıyıya uzaklığı
  const maske = (cx, cy) => {
    const S = Ground.S, P = 12, W = S + P * 2, m = Ground.map; let su = 0;
    for (let y = -P; y < S + P && !su; y += 4) for (let x = -P; x < S + P && !su; x += 8) { const a = (cx * S + x) / 24, b = (cy * S + y) / 12, i = Math.round((a + b) / 2), j = Math.round((b - a) / 2); for (let q = -1; q < 2 && !su; q++) for (let r = -1; r < 2; r++) if (m.in(i + q, j + r) && m.g[j + r][i + q] === 'water') { su = 1; break; } } if (!su) return null; su = 0;
    const d = new Float32Array(W * W); const su_ = (px, py) => { const ax = (px + 0.5) / 24, ay = (py + 0.5) / 12, tx = (ax + ay) / 2, ty = (ay - ax) / 2, ix = Math.round(tx), iy = Math.round(ty); if (!m.in(ix, iy)) return 0; const yakin = m.g[iy][ix] === 'water' || m.g[Math.max(0, iy - 1)][ix] === 'water' || m.g[Math.min(m.h - 1, iy + 1)][ix] === 'water' || m.g[iy][Math.max(0, ix - 1)] === 'water' || m.g[iy][Math.min(m.w - 1, ix + 1)] === 'water'; if (!yakin || HARD[m.g[iy][ix]]) return 0; const n1 = vnoise(tx * 1.9, ty * 1.9), n2 = vnoise(tx * 1.9 + 60, ty * 1.9 + 90), f = vnoise(tx * 7, ty * 7), jx = Math.round(tx + (n1 - 0.5) * 0.95 + (f - 0.5) * 0.25), jy = Math.round(ty + (n2 - 0.5) * 0.95 + (f - 0.5) * 0.25); if (!m.in(jx, jy) || m.g[jy][jx] !== 'water') return 0; const kx = Math.round(tx + (n1 - 0.5) * 0.95 - 0.22), ky = Math.round(ty + (n2 - 0.5) * 0.95 - 0.22); return !m.in(kx, ky) || m.g[ky][kx] === 'water' || m.g[ky][kx] === 'ford' ? 1 : 0; };
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (su_(cx * S + x - P, cy * S + y - P)) { d[y * W + x] = 99; su = 1; } if (!su) return null;
    for (let y = 1; y < W - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - W] + 2); } for (let y = W - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + W] + 2); }
    const o = new Uint8Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) o[y * S + x] = Math.min(60, d[(y + P) * W + x + P]); return o;
  };
  const kare = (k, cx, cy, f) => {
    const S = Ground.S, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), im = g.createImageData(S, S), d = im.data, a = f / SU_KARE * T2, ca = Math.cos(a) * 0.32, sa = Math.sin(a) * 0.32;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = k.mask[y * S + x]; if (!u) continue; const X = cx * S + x, Y = cy * S + y, i = (y * S + x) * 4, n = vnoise(X * 0.045 + ca, Y * 0.11 + sa), n2 = vnoise(X * 0.09 - sa + 40, Y * 0.2 + ca + 9), kp = 3.4 + Math.sin(a + X * 0.05) * 1.7 + (n2 - 0.5) * 3; let r = 0, q = 0, b = 0, A = 0;
      if (u < 1.8 || (u < kp && u > kp - 1.5)) { r = 206; q = 222; b = 208; A = u < 1.8 ? 95 : 105; } // köpük
      else { const h = Math.abs(n - 0.5), p = Math.abs(n2 - 0.52); if (h < 0.022 && n2 > 0.42) { r = 138; q = 192; b = 188; A = 58; } else if (h < 0.05 && n2 > 0.5) { r = 86; q = 148; b = 150; A = 46; } else if (p < 0.014 && n > 0.72) { r = 214; q = 232; b = 220; A = 95; } else if (n < 0.33) { r = 6; q = 20; b = 32; A = 62; } if (u < 11 && !A) { r = 96; q = 142; b = 124; A = Math.round((11 - u) * 5); } }
      if (A) { d[i] = r; d[i + 1] = q; d[i + 2] = b; d[i + 3] = A; }
    }
    g.putImageData(im, 0, 0); k.k[f] = cv;
  };
  const d0 = Ground.draw; Ground.draw = function (c, x0, y0, x1, y1, ms) {
    d0.call(this, c, x0, y0, x1, y1, ms); const W = this.S * PS, t = Hiz.d < 2 ? Math.floor(G.time * 2.5) * 2 % SU_KARE : Math.floor(G.time * 5) % SU_KARE; let is = 1;
    for (let cy = Math.floor(y0 / W); cy <= Math.floor(y1 / W); cy++) for (let cx = Math.floor(x0 / W); cx <= Math.floor(x1 / W); cx++) {
      const id = cx + '_' + cy; if (!this.chunks.has(id)) continue; let k = SuK.m.get(id); if (!k) { if (!is) continue; is = 0; if (SuK.m.size > 60) SuK.m.delete(SuK.m.keys().next().value); k = { mask: maske(cx, cy), k: [] }; SuK.m.set(id, k); } if (!k.mask) continue;
      if (!k.k[t] && is) { is = 0; kare(k, cx, cy, t); } let f = k.k[t]; if (!f) f = k.k.find(Boolean); if (f) c.drawImage(f, cx * W, cy * W, W + 0.9, W + 0.9);
    }
  };
}

// ---------- PANEL ÇERÇEVELERİ: çelik dolap kapağı, piksel piksel ----------
{
  const tuval = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn((x, y, W, H, col) => { g.fillStyle = col; g.fillRect(x, y, W, H); }); return `url(${c.toDataURL()})`; }, kok = document.documentElement.style;
  const cerceve = (N, dis, ust, ana, alt, ic, perc) => tuval(N, N, P => {
    P(0, 0, N, N, dis); P(1, 1, N - 2, N - 2, ana); P(1, 1, N - 2, 1, ust); P(1, 1, 1, N - 2, ust); P(1, N - 2, N - 2, 1, alt); P(N - 2, 1, 1, N - 2, alt); P(5, 5, N - 10, N - 10, alt); P(6, 6, N - 12, N - 12, dis); g0(P, N, dis);
    if (perc) for (const [x, y] of [[3, 3], [N - 5, 3], [3, N - 5], [N - 5, N - 5]]) { P(x, y, 2, 2, ust); P(x + 1, y + 1, 1, 1, dis); }
  });
  const g0 = (P, N, dis) => { P(0, 0, 1, 1, dis); };
  const tus = (dis, ust, ana, alt) => tuval(12, 12, P => { P(1, 0, 10, 12, dis); P(0, 1, 12, 10, dis); P(1, 1, 10, 10, ana); P(1, 1, 10, 1, ust); P(1, 1, 1, 9, ust); P(1, 9, 10, 2, alt); });
  kok.setProperty('--cerceve', cerceve(26, '#0a0c0a', '#8b8c74', '#565a4b', '#30342b', '#14181a', 1)); kok.setProperty('--tus', tus('#0a0c0a', '#6d705d', '#3b4037', '#23271f')); kok.setProperty('--tusu', tus('#0a0c0a', '#a39a72', '#4d5243', '#2b2f26')); kok.setProperty('--tusa', tus('#241604', '#ffdc8c', '#e0a640', '#93641c')); kok.setProperty('--goz', tuval(12, 12, P => { P(0, 0, 12, 12, '#0a0c0a'); P(1, 1, 10, 10, '#4a4f43'); P(1, 1, 9, 9, '#090b0a'); P(2, 2, 8, 8, '#1d221f'); }));
  kok.setProperty('--doku', tuval(96, 96, P => { P(0, 0, 96, 96, '#1a1e1b'); for (let i = 0; i < 700; i++) { const x = hash(i, 1) * 96 | 0, y = hash(i, 2) * 96 | 0, h = hash(i, 3); P(x, y, h > 0.94 ? 3 : 1, 1, h > 0.94 ? '#232822' : h > 0.5 ? '#1d221e' : '#171b18'); } }));
}
// Sekmelere simge
{ const j0 = UI.journal, SMG = { Görevler: 'defter', Rehber: 'grup', Topluluklar: 'pul', Bilgiler: 'gizlen', Kayıtlar: 'harita' }; UI.journal = function (t) { j0.call(this, t); for (const x of $('mBody').querySelectorAll('.jtabs .jt')) { const id = SMG[x.textContent.trim()]; if (id && (ICONS[id] || GORSEL.sira.includes(id))) x.prepend(iconCanvas(id)); } }; }
