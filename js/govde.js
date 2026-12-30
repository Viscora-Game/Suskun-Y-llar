'use strict';
// Gövde: karakterler 3B iskeletle kurulur, 16 yöne döner ve oyunun piksel ızgarasına indirgenir.
// Yerel eksenler: f ileri, s sağ, u yukarı. Boy yaklaşık 50 birim. Her şey elipsoit ve kutulardan oluşur.

const V3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: a => Math.hypot(a[0], a[1], a[2]), mix: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};
const lerpKeys = (keys, q) => { // [[zaman, değer dizisi]...]
  for (let i = 1; i < keys.length; i++) if (q <= keys[i][0]) { const a = keys[i - 1], b = keys[i], t = ease((q - a[0]) / (b[0] - a[0] || 1)); return a[1].map((v, j) => v + (b[1][j] - v) * t); }
  return keys[keys.length - 1][1];
};

const Body = {
  cache: new Map(),
  Z: 2, SS: 2, W: 168, H: 168, OX: 84, OY: 132, z: null, col: null, nx: null,
  begin(ang) {
    const n = this.W * this.H * this.SS * this.SS; if (!this.z) { this.z = new Float32Array(n); this.r = new Float32Array(n * 3); }
    this.z.fill(-1e9); this.yuz = []; const c = Math.cos(ang), s = Math.sin(ang);
    // görünüm: x sağ, y yukarı (ekran), z kameraya
    this.view = ([f, r, u]) => { const x = f * c - r * s, g = f * s + r * c; return [x, u * 0.866 - g * 0.5, g * 0.866 + u * 0.5]; };
  },
  shade(i, col, nx, ny, nz, m) {
    const d = nx * -0.42 + ny * 0.72 + nz * 0.55, l = (0.64 + Math.max(-0.3, d) * 0.62) * m, w = d > 0.35 ? 1.04 : 0.97; // ışık sol üstten, gölge soğuk
    this.r[i * 3] = col[0] * l * w; this.r[i * 3 + 1] = col[1] * l; this.r[i * 3 + 2] = col[2] * l * (2 - w) + (d < 0 ? 5 : 0);
  },
  // Elipsoit: merkez, üç eksen (birim), yarıçaplar
  ell(p, ax, rd, col, m = 1) {
    const S = this.SS, W = this.W * S, H = this.H * S, c = V3.mul(this.view(p), this.Z), A = ax.map(a => this.view(a)); if (this.Z !== 1) rd = V3.mul(rd, this.Z); let xx = 0, xy = 0, yy = 0, xz = 0, yz = 0, zz = 0, ex = 0, ey = 0;
    for (let i = 0; i < 3; i++) { const a = A[i], q = 1 / (rd[i] * rd[i]); xx += a[0] * a[0] * q; xy += a[0] * a[1] * q; yy += a[1] * a[1] * q; xz += a[0] * a[2] * q; yz += a[1] * a[2] * q; zz += a[2] * a[2] * q; ex += a[0] * a[0] / q; ey += a[1] * a[1] / q; }
    ex = Math.sqrt(ex); ey = Math.sqrt(ey); const X0 = Math.max(0, Math.floor((c[0] - ex + this.OX) * S)), X1 = Math.min(W - 1, Math.ceil((c[0] + ex + this.OX) * S)), Y0 = Math.max(0, Math.floor((this.OY - c[1] - ey) * S)), Y1 = Math.min(H - 1, Math.ceil((this.OY - c[1] + ey) * S));
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const x = (X + 0.5) / S - this.OX - c[0], y = this.OY - (Y + 0.5) / S - c[1], b = xz * x + yz * y, q = b * b - zz * (xx * x * x + 2 * xy * x * y + yy * y * y - 1); if (q < 0) continue;
      const z = (-b + Math.sqrt(q)) / zz, i = Y * W + X; if (z + c[2] <= this.z[i]) continue; this.z[i] = z + c[2];
      const nx = xx * x + xy * y + xz * z, ny = xy * x + yy * y + yz * z, nz = xz * x + yz * y + zz * z, l = 1 / Math.hypot(nx, ny, nz); this.shade(i, col, nx * l, ny * l, nz * l, m);
    }
  },
  AX: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  ball(p, r, col, m) { this.ell(p, this.AX, typeof r === 'number' ? [r, r, r] : r, col, m); },
  // İki nokta arasında incelen uzuv
  limb(a, b, ra, rb, col, m) { const n = Math.max(2, Math.ceil(V3.len(V3.sub(b, a)) / Math.max(0.35, Math.min(ra, rb) * 0.4))); for (let i = 0; i <= n; i++) { const t = i / n; this.ball(V3.mix(a, b, t), ra + (rb - ra) * t, col, m); } },
  // Yassı kesitli gövde: her halka [nokta, yarıçap ön, yarıçap yan]
  loft(rings, ax, col, m) { for (let k = 1; k < rings.length; k++) { const a = rings[k - 1], b = rings[k], n = Math.max(2, Math.ceil(V3.len(V3.sub(b[0], a[0])) / 0.4)); for (let i = 0; i <= n; i++) { const t = i / n; this.ell(V3.mix(a[0], b[0], t), ax, [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, 1.7], col, m); } } },
  // Kutu: merkez, eksenler, yarı boylar
  box(p, ax, h, col, m = 1) {
    const S = this.SS, W = this.W * S, H = this.H * S, c = V3.mul(this.view(p), this.Z), A = ax.map(a => this.view(a)); if (this.Z !== 1) h = V3.mul(h, this.Z);
    for (let i = 0; i < 3; i++) for (const sg of [1, -1]) {
      const n = V3.mul(A[i], sg); if (n[2] <= 0.01) continue; const u = V3.mul(A[(i + 1) % 3], h[(i + 1) % 3]), v = V3.mul(A[(i + 2) % 3], h[(i + 2) % 3]), o = V3.add(c, V3.mul(n, h[i])), D = u[0] * v[1] - u[1] * v[0]; if (Math.abs(D) < 1e-5) continue;
      const ex = Math.abs(u[0]) + Math.abs(v[0]), ey = Math.abs(u[1]) + Math.abs(v[1]);
      for (let Y = Math.max(0, Math.floor((this.OY - o[1] - ey) * S)); Y <= Math.min(H - 1, Math.ceil((this.OY - o[1] + ey) * S)); Y++) for (let X = Math.max(0, Math.floor((o[0] - ex + this.OX) * S)); X <= Math.min(W - 1, Math.ceil((o[0] + ex + this.OX) * S)); X++) {
        const x = (X + 0.5) / S - this.OX - o[0], y = this.OY - (Y + 0.5) / S - o[1], a = (x * v[1] - y * v[0]) / D, b = (u[0] * y - u[1] * x) / D; if (a < -1 || a > 1 || b < -1 || b > 1) continue;
        const z = o[2] + u[2] * a + v[2] * b, q = Y * W + X; if (z <= this.z[q]) continue; this.z[q] = z; this.shade(q, col, n[0], n[1], n[2], m);
      }
    }
  },
  // Süper örneklenen görüntüyü piksele indirger: kumaş dokusu, kıvrımlar, kenar ışığı ve iki kat kontur
  finish(g, tone) {
    const S = this.SS, w = this.W, h = this.H, W = w * S, Z = this.Z, im = g.createImageData(w, h), d = im.data, dep = new Float32Array(w * h).fill(-1e9), need = S * S * 0.42;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let n = 0, R = 0, G = 0, B = 0, top = -1e9, cov = 0; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const z = this.z[(y * S + j) * W + x * S + i]; if (z > top) top = z; }
      if (top < -1e8) continue; // öndeki yüzey rengi belirler, renkler çamurlaşmaz
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const q = (y * S + j) * W + x * S + i, z = this.z[q]; if (z < -1e8) continue; cov++; if (z < top - 2.2 * Z) continue; n++; R += this.r[q * 3]; G += this.r[q * 3 + 1]; B += this.r[q * 3 + 2]; }
      if (cov < need) continue; const p = (y * w + x) * 4; R /= n; G /= n; B /= n;
      const lum = (R + G + B) / 3, ten = R > 105 && R > B * 1.32 && G > B * 1.02, X = x - this.OX, Y = y - this.OY; // ten pürüzsüz kalır, kumaş dokunur
      const doku = ten ? (hash(X, Y, 2) - 0.5) * 0.05 : (vnoise(X * 0.21 + Y * 0.07 + 90, Y * 0.13 + 40) - 0.5) * 0.3 + ((X + Y) & 1 ? 0.035 : -0.035) + (hash(X, Y, 6) - 0.5) * 0.09;
      const con = 1 + (lum - 92) / 92 * 0.16 + doku; R *= con; G *= con; B *= con; if (tone) [R, G, B] = tone(R, G, B);
      const mx = Math.max(R, G, B, 1), k = Math.max(8, Math.round(mx / 11) * 11) / mx; d[p] = R * k; d[p + 1] = G * k; d[p + 2] = B * k; d[p + 3] = 255; dep[y * w + x] = top;
    }
    const o = new Uint8ClampedArray(d), full = (x, y) => o[(y * w + x) * 4 + 3];
    for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
      const i = y * w + x, p = i * 4;
      if (d[p + 3]) {
        const m = Math.max(dep[i - 1], dep[i + 1], dep[i - w], dep[i + w]) - dep[i];
        if (m > 2.4 * Z && m < 1e6) { d[p] = o[p] * 0.55; d[p + 1] = o[p + 1] * 0.55; d[p + 2] = o[p + 2] * 0.6; } // iç kıvrım
        else if (!full(x - 2, y - 1) || !full(x, y - 2)) { d[p] = o[p] * 1.22 + 10; d[p + 1] = o[p + 1] * 1.19 + 8; d[p + 2] = o[p + 2] * 1.1 + 4; } // sol üstten kenar ışığı
        else if (!full(x + 2, y + 1)) { d[p] = o[p] * 0.72; d[p + 1] = o[p + 1] * 0.74; d[p + 2] = o[p + 2] * 0.84; }
      } else if (full(x - 1, y) || full(x + 1, y) || full(x, y - 1) || full(x, y + 1)) { d[p] = 12; d[p + 1] = 12; d[p + 2] = 15; d[p + 3] = 255; }
      else if (full(x - 2, y) || full(x + 2, y) || full(x, y - 2) || full(x, y + 2) || full(x - 1, y - 1) || full(x + 1, y - 1) || full(x - 1, y + 1) || full(x + 1, y + 1)) { d[p] = 8; d[p + 1] = 9; d[p + 2] = 12; d[p + 3] = 150; }
    }
    return im;
  },
};

// İki kemikli ters kinematik: a kökünden t hedefine, eklem pole yönüne bükülür
function ik(a, t, l1, l2, pole) {
  let d = V3.sub(t, a), L = V3.len(d); const mx = (l1 + l2) * 0.995; if (L > mx) { d = V3.mul(d, mx / L); L = mx; t = V3.add(a, d); } if (L < 0.5) L = 0.5;
  const n = V3.nrm(d), x = clamp((l1 * l1 - l2 * l2 + L * L) / (2 * L), -l1, l1), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); let k = V3.sub(pole, V3.mul(n, V3.dot(pole, n))); k = V3.nrm(k);
  return [V3.add(V3.add(a, V3.mul(n, x)), V3.mul(k, h)), t];
}
const HEX = {}, C3 = (h, k = 1) => { const c = HEX[h] || (HEX[h] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))); return k === 1 ? c : c.map(v => v * k); };

// Silah: P kabzadaki sağ el, D namlu/uç yönü, U silahın üstü. two: sol elin D boyunca yeri
const ARMS = {
  bicak: { two: 0 }, levye: { two: -3.8 }, pala: { two: 0 }, tabanca: { two: 0.4 }, tufek: { two: 9.6 }, arbalet: { two: 8.6 },
  sopa: { two: -3.6 }, balta: { two: -4.2 }, balyoz: { two: 6 }, kurek: { two: 6 }, mizrak: { two: 9 }, altipatlar: { two: 0.4 }, hafif: { two: 5.4 }, pompali: { two: 9.6 }, keskin: { two: 8.6 }, yay: { two: 8.8 },
  kazma: { two: 6 }, orak: { two: 0 }, zincir: { two: -3 }, nacak: { two: 0 }, zipkin: { two: 9 }, pence: { two: 0 },
};
// Tutuş ailesi: yeni silah hangi temel duruşu kullanır
const KIN = { sopa: 'levye', balta: 'levye', balyoz: 'levye', kurek: 'levye', mizrak: 'tufek', altipatlar: 'tabanca', hafif: 'tufek', pompali: 'tufek', keskin: 'tufek', yay: 'arbalet', kazma: 'levye', orak: 'bicak', zincir: 'levye', nacak: 'pala', zipkin: 'tufek', pence: 'bicak' };
const OMUZDA = { balyoz: 1, kurek: 1, kazma: 1, balta: 1, sopa: 1 }; // yürürken omuza dayanan uzun saplılar
function drawWeapon(id, P, D, U, glow = 0) {
  D = V3.nrm(D); U = V3.nrm(V3.sub(U, V3.mul(D, V3.dot(U, D)))); const R = V3.cross(D, U), ax = [D, U, R], at = (d, u = 0, r = 0) => V3.add(P, V3.add(V3.mul(D, d), V3.add(V3.mul(U, u), V3.mul(R, r)))), B = (d, u, hd, hu, hr, c, m) => Body.box(at(d, u), ax, [hd, hu, hr], C3(c), m), L = (a, b, r1, r2, c, m) => Body.limb(at(...a), at(...b), r1, r2, C3(c), m), O = (d, u, r, q, c, m) => Body.ball(at(d, u, r), q, C3(c), m);
  const st = glow > 1 ? '#9fe8ff' : glow ? '#d6ebf0' : '#c3ccce', sd = glow > 1 ? '#5aa4c0' : '#8b979a', dk = '#3f474d', bl = '#262b30', wd = '#94602f', wk = '#6b431f', rs = '#8a4a2c', cl = '#c0a273', kz = '#a5442f', br = '#b9924a';
  // sap: damar bantlı ahşap, uçta bilezik
  const sap = (a, b, r, c = wd, k = wk) => { L([a], [b], r, r, c); for (let d = a + 1.6; d < b; d += 2.7) O(d, r * 0.35, 0, r * 0.82, k, 0.95); }, sargi = (a, b, r, c = cl) => { for (let d = a, i = 0; d <= b; d += 0.85, i++) O(d, 0, 0, r, c, i & 1 ? 0.78 : 1.12); };
  // namlu: yuvarlak, üstü parlak, ağzı koyu
  const namlu = (a, b, u, r, c = dk) => { L([a, u], [b, u], r, r, c, 1.25); O(b + 0.3, u, 0, r * 0.85, '#0d0f11', 0.8); }, dipcik_ = (c = wd, uz = 1) => { L([-1.4, -0.2], [-4.2 * uz, -1], 0.95, 1.15, c); L([-4.2 * uz, -1], [-8 * uz, -1.9], 1.2, 1.65, c, 1.04); B(-8.9 * uz, -2, 0.45, 1.75, 0.85, bl, 1.1); L([-1.6, 0.55], [-6.6 * uz, -0.35], 0.35, 0.4, '#b98145', 1.1); };
  if (id === 'bicak') { sargi(-2, 1, 0.8, '#5d3c25'); O(-2.6, 0, 0, 0.75, br); B(1.6, 0, 0.36, 1.5, 0.75, br, 1.05); L([2, 0.1], [6.8, 0.1], 0.95, 0.85, sd); L([6.8, 0.1], [9.2, 0.75], 0.8, 0.2, st, 1.2); L([2.4, -0.62], [7.4, -0.5], 0.36, 0.3, '#f2f6f5', 1.3); }
  if (id === 'pala') { sargi(-2.6, 1.2, 0.88, '#4f331d'); O(-3.4, 0.2, 0, 0.95, dk); B(1.9, 0, 0.4, 1.9, 0.9, dk, 1.2); L([2.6, 0.2], [8, 0.45], 1.05, 1.3, sd); L([8, 0.45], [13, 1.15], 1.35, 1.65, sd, 1.05); L([13, 1.15], [15.6, 2.3], 1.5, 0.35, st, 1.15); L([3, -0.62], [9, -0.62], 0.42, 0.45, '#eef3f2', 1.25); L([9, -0.62], [14.6, 0.5], 0.45, 0.35, '#f7faf8', 1.3); for (const d of [5, 7.6]) O(d, 0.7, 0.9, 0.3, rs); }
  if (id === 'levye') { L([-6], [12.4], 0.78, 0.78, kz); L([-5, 0.4], [12, 0.4], 0.28, 0.28, '#d8755a', 1.2); L([12.4, 0], [14, 1.5], 0.8, 0.8, kz, 1.1); L([14, 1.5], [12.9, 3.7], 0.8, 0.7, kz, 1.15); L([12.9, 3.7], [10.9, 4.3], 0.72, 0.3, st, 1.15); L([-6, 0], [-8.4, -1.1], 0.8, 0.35, st, 1.05); sargi(-1.8, 1.8, 0.95, '#3a2a22'); }
  if (id === 'sopa') { sap(-5.6, 5, 0.78); L([5, 0], [15.4, 0], 0.95, 1.75, wd, 1.05); O(16, 0, 0, 1.6, '#b07a42', 1.05); sargi(-4.6, -0.6, 1); for (const d of [7.6, 12.6]) for (let i = 0; i < 6; i++) O(d, Math.cos(i * 1.05) * 1.45, Math.sin(i * 1.05) * 1.45, 0.42, bl, 1.3); for (let i = 0; i < 11; i++) { const a = i * 2.3, d = 9 + i * 0.66; L([d, Math.cos(a) * 1.2, Math.sin(a) * 1.2], [d + 0.3, Math.cos(a) * 3.1, Math.sin(a) * 3.1], 0.36, 0.18, '#dfe5e4', 1.2); } }
  if (id === 'balta') { sap(-6.4, 12.6, 0.78); O(-6.8, 0, 0, 1.05, wk); sargi(-5.4, -2.6, 0.95); B(12, -0.2, 1.5, 1.5, 0.95, dk, 1.3); L([12, 1.2], [12, 3], 1.1, 1.5, kz, 1.05); for (let i = -4; i <= 4; i++) L([12 + i * 0.4, 2.6], [12 + i * 0.86, 5.2 - Math.abs(i) * 0.16], 0.62, 0.45, i % 2 ? sd : '#9aa6a8', 1.05); for (let i = -4; i <= 4; i++) O(12 + i * 0.9, 5.7 - Math.abs(i) * 0.2, 0, 0.5, '#f4f8f7', 1.3); O(13.4, 0, 0, 0.8, wd); }
  if (id === 'balyoz') { sap(-8.4, 15.4, 0.86); sargi(-8, -4.4, 1.05); B(16.4, 0, 2.3, 4.6, 2.1, sd, 0.95); for (const q of [-1, 1]) { B(16.4, q * 4.7, 2.6, 0.7, 2.4, dk, 1.45); B(16.4, q * 3.2, 2.42, 0.22, 2.2, bl, 1.2); } B(18.9, 0, 0.3, 1, 0.9, wd, 1.1); }
  if (id === 'kurek') { sap(-6.8, 14, 0.76); L([-6.8, -2.2], [-6.8, 2.2], 0.75, 0.75, wk, 1.1); L([-6.8, -2], [-4.8, 0], 0.5, 0.6, dk, 1.2); L([-6.8, 2], [-4.8, 0], 0.5, 0.6, dk, 1.2); L([13, 0], [16, 0], 1, 0.9, dk, 1.3); B(18.4, 0, 2.8, 3, 0.45, sd, 1.05); for (let i = -3; i <= 3; i++) L([20.6, i * 0.95], [23.6 - Math.abs(i) * 0.75, i * 0.55], 0.55, 0.3, st, 1.15); L([16, 0], [21, 0], 0.7, 0.3, dk, 1.35); }
  if (id === 'mizrak') { sap(-12, 18, 0.66); sargi(4, 7.4, 0.88); sargi(16.4, 19.2, 1.05, '#a5583a'); for (const q of [-1, 1]) L([16.6, q * 0.8], [13.4, q * 1.8], 0.4, 0.22, '#a5442f', 1.1); L([19.4, 0], [22, 0], 0.9, 1.6, sd); L([22, 0], [27.6, 0], 1.55, 0.18, st, 1.2); L([20, 0, 0.5], [26, 0, 0.3], 0.3, 0.2, '#f4f8f7', 1.3); }
  if (id === 'kazma') { sap(-7.4, 15, 0.82); sargi(-7, -3.8, 1, '#66744a'); B(15.6, 0, 1.6, 1.6, 1.25, dk, 1.35); for (const s of [-1, 1]) { L([15.8, s * 1.2], [15.1, s * 5.2], 1.25, 1.05, sd, 1.05); L([15.1, s * 5.2], [12.4, s * 9.4], 1.05, 0.25, st, 1.2); } }
  if (id === 'orak') { sap(-3.4, 1.8, 0.85); B(2.2, 0, 0.5, 0.95, 0.9, br); let p = [2.6, 0]; for (let i = 1; i < 12; i++) { const a = -0.55 + i * 0.29, q = [7.2 - Math.cos(a) * 5, Math.sin(a) * 5.2 + 2.1]; L(p, q, i < 9 ? 0.92 : 0.6, i < 9 ? 0.88 : 0.2, i < 3 ? dk : sd, 1.05); if (i > 2) O(q[0] + Math.cos(a) * 0.8, q[1] - Math.sin(a) * 0.7, 0, 0.34, '#f4f8f7', 1.3); p = q; } }
  if (id === 'zincir') { sargi(-2.4, 1.8, 0.95); for (let i = 0; i < 11; i++) { const q = 2.8 + i * 1.65, d = -Math.sin(i / 10 * Math.PI) * 3; if (i & 1) L([q - 0.7, d], [q + 0.7, d], 0.62, 0.62, st, 1); else for (const s of [-1, 1]) L([q - 0.7, d, s * 0.75], [q + 0.7, d, s * 0.75], 0.45, 0.45, sd, 1); } O(21.6, -0.4, 0, 2.2, dk, 1.35); O(21, 0.6, 0.6, 0.7, st, 1.2); }
  if (id === 'nacak') { sap(-3.8, 7.6, 0.72); sargi(-3.4, -0.4, 0.9, '#66744a'); B(8, 0, 1.3, 1.1, 0.8, dk, 1.35); for (let i = -3; i <= 3; i++) L([8 + i * 0.35, 1], [8 + i * 0.75, 3.8 - Math.abs(i) * 0.12], 0.62, 0.42, sd, 1.05); for (let i = -3; i <= 3; i++) O(8 + i * 0.8, 4.2 - Math.abs(i) * 0.15, 0, 0.45, '#f4f8f7', 1.3); L([8, -1], [7.6, -2.8], 0.7, 0.3, dk, 1.4); }
  if (id === 'zipkin') { sap(-12, 16, 0.7, '#6f7f86', '#4f5d63'); sargi(4, 7.4, 0.92); for (let i = 0; i < 5; i++) O(-7 + i * 1.1, 0.4 + (i & 1) * 0.5, 0.5, 0.75, '#d6c08a', 1); L([16, 0], [25.6, 0], 0.62, 0.5, dk, 1.45); L([25, 0], [29, 0], 1.25, 0.15, st, 1.25); for (const s of [-1, 1]) L([25.8, s * 0.7], [21.8, s * 3.3], 0.62, 0.22, st, 1.2); }
  if (id === 'pence') { O(0.4, 0, 0, 2.3, '#6b3a28'); O(-2, 0, 0, 2, '#a5875a', 1.05); for (let i = -1.5; i <= 1.5; i++) { O(1.8, 0.8, i * 1, 0.8, '#4a2a1e'); L([1.8, 0.8, i], [5, 0.9, i * 1.25], 0.62, 0.5, '#e6d9b8', 1.1); L([5, 0.9, i * 1.25], [7.6, -1.2, i * 1.3], 0.5, 0.14, '#fff6dd', 1.2); } }
  if (id === 'altipatlar') { L([0, 0.4], [-1.3, -2.6], 0.95, 1.05, '#e4d8b6'); B(1.6, 1.6, 1.9, 0.95, 0.75, sd, 1.05); for (const s of [-1, 0, 1]) L([1, 1.6 + s * 0.65, s ? 0.4 : 0.85], [3, 1.6 + s * 0.65, s ? 0.4 : 0.85], 0.62, 0.62, s ? sd : dk, 1.15); namlu(3, 8.4, 2.1, 0.66, sd); L([3.2, 1.1], [7, 1.2], 0.32, 0.3, dk, 1.4); B(8, 2.95, 0.3, 0.4, 0.22, bl); B(-0.6, 2.8, 0.5, 0.6, 0.3, dk, 1.3); L([0.8, 0], [2.2, -0.2], 0.24, 0.24, dk, 1.4); }
  if (id === 'tabanca') { L([0, 0.4], [-0.9, -2.7], 1, 0.95, '#5f4128'); L([-0.3, -0.4, 0.8], [-0.9, -2.2, 0.8], 0.3, 0.3, '#8a6238', 1.1); B(2.8, 1.75, 3.9, 0.95, 0.78, dk, 1.45); B(2.8, 2.5, 3.7, 0.2, 0.6, sd, 1.05); B(5, 1.7, 0.18, 0.7, 0.82, bl); O(6.8, 1.75, 0, 0.42, '#0d0f11'); L([1.2, 0.2], [2.7, 0.1], 0.24, 0.24, dk, 1.5); B(6.2, 2.9, 0.26, 0.26, 0.2, bl); B(-0.7, 2.9, 0.3, 0.3, 0.4, bl); }
  if (id === 'hafif') { L([-1.6, 1.1], [-7, 0.9], 0.42, 0.42, dk, 1.4); L([-7, 1.6], [-7, -1.4], 0.55, 0.6, dk, 1.3); L([0, 0.2], [-0.9, -2.8], 0.95, 0.95, bl, 1.3); B(2.8, 1.4, 4.6, 1.25, 0.95, dk, 1.4); B(2.8, 2.5, 4.4, 0.22, 0.6, sd, 0.95); L([4.4, 0], [5.4, -4.8], 0.82, 0.8, bl, 1.5); L([4.8, -4.4], [5.5, -5], 0.85, 0.85, br, 0.8); namlu(7.4, 11.4, 1.5, 0.6); for (const d of [8, 9.2, 10.4]) O(d, 1.9, 0.3, 0.3, '#0d0f11'); B(1, 3.1, 0.6, 0.45, 0.3, bl, 1.3); B(6.6, 3, 0.25, 0.5, 0.25, bl, 1.3); }
  if (id === 'pompali') { dipcik_(); B(1.4, 0.5, 3, 1.2, 0.85, dk, 1.35); B(1.6, 0.8, 1, 0.45, 0.95, bl); namlu(4, 17, 1.05, 0.66); L([4.4, -0.3], [15.4, -0.3], 0.62, 0.62, dk, 1.15); L([7.4, -0.35], [12, -0.35], 1.1, 1.1, wd, 1.1); for (let d = 7.8; d < 12; d += 0.95) O(d, -0.35, 0, 1.16, wk, 1); for (let i = 0; i < 3; i++) L([0 + i * 1.3, 0.1, 1], [0 + i * 1.3, 1, 1], 0.42, 0.42, '#b83f30', 1.15); L([0.6, -0.8], [2.4, -0.9], 0.26, 0.26, dk, 1.4); O(16.6, 1.9, 0, 0.35, br, 1.2); }
  if (id === 'tufek') { dipcik_(); B(1, 0.4, 2.8, 1.1, 0.8, sd, 0.85); L([3.2, -0.3], [11, -0.1], 1, 0.8, wd, 1.06); L([4, -0.75], [10, -0.6], 0.42, 0.36, wk); for (const s of [-1, 1]) L([3.6, 0.95, s * 0.48], [18.4, 0.95, s * 0.48], 0.52, 0.5, '#58636a', 1.2); for (const s of [-1, 1]) O(18.8, 0.95, s * 0.48, 0.42, '#0d0f11'); O(18, 1.7, 0, 0.32, br, 1.2); L([0.4, -0.8], [2.2, -0.9], 0.26, 0.26, dk, 1.4); B(-1, 1.4, 0.5, 0.35, 0.3, dk, 1.4); for (let i = 0; i < 9; i++) { const t = i / 8; O(-7 + t * 17, -2.2 - Math.sin(t * Math.PI) * 2.3, 0.3, 0.36, '#6b5233'); } }
  if (id === 'keskin') { dipcik_('#5d6a48', 1.05); L([-2, 0], [8.4, 0], 1.05, 0.9, '#5d6a48', 1.05); for (let i = 0; i < 6; i++) O(-5 + i * 2.3, 0.3 + (i & 1) * 0.5, 0.7, 0.6, i & 1 ? '#424d33' : '#7f8a5c'); B(2.6, 0.9, 3.2, 0.6, 0.7, dk, 1.35); namlu(5, 21, 1, 0.52); L([20, 1], [22.4, 1], 0.86, 0.86, bl, 1.4); L([-0.4, 3.1], [6.6, 3.1], 0.72, 0.72, bl, 1.5); L([-1.4, 3.1], [-0.4, 3.1], 1.05, 0.9, bl, 1.4); L([6.6, 3.1], [8, 3.1], 0.9, 1.15, bl, 1.4); O(8.9, 3.1, 0, 0.8, '#a6e0ea', 1.15); for (const d of [1, 5]) B(d, 2, 0.4, 0.7, 0.4, dk, 1.4); L([1.4, 1.1, 0.8], [0.8, 0.5, 2.2], 0.32, 0.45, st); for (const s of [-1, 1]) L([12, 0.4], [10.6, -3.4, s * 1.6], 0.32, 0.3, dk, 1.5); }
  if (id === 'yay') { for (const s of [-1, 1]) { L([9.8, 1.4 * s], [9.4, 5 * s], 0.95, 0.8, '#53653f', 1.1); L([9.4, 5 * s], [6.6, 11 * s], 0.78, 0.55, '#6d8252', 1.05); O(6.2, 11.6 * s, 0, 1.15, dk, 1.45); O(6.2, 11.6 * s, 0.6, 0.5, br, 1.2); L([6, 12 * s], [0.4, 0], 0.22, 0.22, '#f0e8cf', 1.1); L([5.6, 10.8 * s], [6.4, -10.8 * s], 0.13, 0.13, '#c9bfa2'); } sargi(8.9, 10.4, 1.1); L([0.4, 0.15], [13.6, 0.15], 0.3, 0.3, '#dcc18a', 1.05); L([13.4, 0.15], [15.2, 0.15], 0.75, 0.15, st, 1.25); for (const s of [-1, 1]) L([0.8, 0.15], [2.8, 0.15 + s * 0.9], 0.3, 0.2, '#c0523a', 1.15); for (let i = 0; i < 3; i++) L([10.6, -1.8 - i * 0.8, 1], [6.6, -1.4 - i * 0.8, 1], 0.22, 0.22, '#dcc18a'); }
  if (id === 'arbalet') { dipcik_(wd, 0.86); L([-1.4, 0], [10.4, 0.1], 1.1, 0.95, wd, 1.03); L([-0.6, 0.85], [10, 0.95], 0.34, 0.34, wk); for (const s of [-1, 1]) { L([10, 0.6, 0], [9.2, 0.6, 3.6 * s], 0.88, 0.75, dk, 1.35); L([9.2, 0.6, 3.6 * s], [6.4, 0.6, 7.4 * s], 0.75, 0.42, sd, 1.05); L([6.4, 0.8, 7.4 * s], [1.8, 1.1, 0], 0.24, 0.24, '#f0e8cf', 1.1); } L([1.8, 1.35], [12, 1.35], 0.33, 0.33, '#dcc18a', 1.1); L([12, 1.35], [13.8, 1.35], 0.72, 0.16, st, 1.25); L([1.9, 1.4], [3.6, 2.1], 0.3, 0.2, '#c0523a', 1.1); L([11, 0, 0], [12.6, -1.2, 0], 0.5, 0.5, dk, 1.4); L([0.4, -0.8], [2, -1.4], 0.28, 0.28, dk, 1.4); }
}

// Duruş hesabı: kalça, göğüs, baş, el ve ayak hedefleri
function poseOf(L, p) {
  const T = Math.PI * 2, w = KIN[p.weapon] || p.weapon, gun = w === 'tufek' || w === 'arbalet', q = p.q, act = p.act, fist = act === 'atk' && !p.weapon, o = { hipU: 26.5, hipF: 0, hipS: 0, lean: 0, side: 0, yaw: 0, head: 0, nod: 0, feet: null, R: null, Lh: null, wp: null, elbR: [-1, 0.22, -0.1], elbL: [-1, -0.22, -0.1] };
  const ph = p.f / 16 * T, br = p.walk ? 0 : Math.sin(p.f / 8 * T) * 0.3, cr = p.sneak ? 1 : 0, tt = p.f / 16;
  // Adım döngüsü: basış (topuktan parmağa) ve salınım. [ileri, kalkış, topuk açısı]
  const gait = (t0, st, duty, lift) => { const u = ((t0 % 1) + 1) % 1; if (u < duty) { const k = u / duty; return [st * (1 - 2 * k), 0, k > 0.62 ? (k - 0.62) / 0.38 * 0.9 : k < 0.12 ? -0.35 : 0]; } const k = (u - duty) / (1 - duty), e = ease(k); return [-st + 2 * st * e, Math.sin(k * Math.PI) * lift, 0.9 * (1 - k * 1.35)]; };
  let sw = 0;
  if (p.walk) {
    const run = p.run && !cr, st = cr ? 4.4 : run ? 8.4 : 5.8, du = cr ? 0.66 : run ? 0.4 : 0.6, li = cr ? 1.8 : run ? 6 : 2.4, a = gait(tt, st, du, li), b = gait(tt + 0.5, st, du, li);
    o.feet = [[a[0], 2.2, a[1], a[2]], [b[0], -2.2, b[1], b[2]]]; sw = Math.cos(ph); // sw: sağ ayak önde = +1
    const yk = 0.5 - 0.5 * Math.cos(ph * 2 + (run ? 0.9 : 0.15)); o.hipU += run ? -2.2 + yk * 2.4 : -1.5 + yk * 1.4; o.hipS = Math.sin(ph) * (run ? 0.4 : 0.85); o.side = Math.sin(ph) * (run ? 0.03 : 0.05); o.yaw = -sw * (run ? 0.2 : 0.16); o.twist = sw * (run ? 0.46 : 0.32); o.lean = (run ? 0.24 : 0.06) + yk * 0.02; o.nod = run ? -0.15 : -0.02; o.head = sw * 0.06; if (L.big) o.hipS *= 1.35;
  } else { const kay = Math.sin((p.f / 8 + 0.2) * T); o.feet = [[-0.6, 2.7, 0, 0], [0.9, -2.8, 0, 0]]; o.hipU += br * 0.6; o.hipS = 0.35 + kay * 0.3; o.side = 0.02 + kay * 0.012; o.head = kay * 0.05; }
  if (cr) { o.hipU -= 6.2; o.lean = 0.5; o.nod = -0.36; o.hipF = -1.8; if (!p.walk) o.feet = [[-3, 2.8, 0, 0.5], [3.4, -2.6, 0, 0]]; }
  // kollar, göğüs merkezine göre [ileri, sağ, yukarı]: bacağın tersine salınır, koşarken dirsek bükülür
  const hang = s => { const k = -s * sw; return p.walk && p.run && !cr ? [3 + k * 6.6, s * (6.3 - Math.max(0, k) * 2.6), -9.4 + k * 3.6] : [0.9 + k * 5.6 + (cr ? 4.4 : 0), s * (6.9 - Math.max(0, k) * 0.9), -16.4 + Math.max(0, k) * 2.6 + Math.max(0, -k) * 0.8 + (cr ? 3 : 0) + br]; };
  o.R = hang(1); o.Lh = hang(-1);
  if (!w && !act && !p.walk && !cr && !p.down) { // NPC'lerin kendi duruşları
    const g = L.idle; if (g === 'kavusuk') { o.R = [4.3, -3.2, -5.4 + br]; o.Lh = [5.2, 3, -6.4 + br]; o.elbR = [0.2, 1, -0.5]; o.elbL = [0.2, -1, -0.5]; }
    else if (g === 'bel') { o.R = [0.6, 5.2, -11.2 + br]; o.Lh = [0.6, -5.2, -11.2 + br]; o.elbR = [-0.3, 1, 0]; o.elbL = [-0.3, -1, 0]; }
    else if (g === 'cep') { o.R = [2.4, 5.2, -13]; o.Lh = [2.4, -5.2, -13]; }
    else if (g === 'sarilmis') { o.R = [4.2, -2, -7 + br]; o.Lh = [4.6, 2, -8.4 + br]; o.nod = 0.2; o.lean = 0.08; }
  }
  if (L.cane && !act) { o.R = [5.4, 6, -11]; o.cane = 1; }
  if (w) { // rahat taşıma
    if (gun) o.wp = [[1.2 + sw * 0.7, 5, -11.4 + br - (cr ? -2 : 0) + Math.abs(sw) * 0.5], [0.66, -0.72, 0.34], [0, 0.2, 1]];
    else if (w === 'tabanca') o.wp = [[o.R[0] + 0.6, 6.8, -13], [0.45, -0.05, -1], [1, 0, 0.4]];
    else if (w === 'bicak') o.wp = [[o.R[0] + 1, 6.8, -12.6], [1, -0.1, -0.35], [0, 0, 1]];
    else if (OMUZDA[p.weapon] && !cr) o.wp = [[4.6, 5, -6.2 + br - Math.abs(sw) * 0.5], [-0.62, 0.14 + sw * 0.03, 0.78], [-0.7, 0, -0.6]]; // omuzda
    else o.wp = [[o.R[0] + 1.2, 7.4, -12.6], w === 'levye' ? [0.8, 0.14, -0.5] : [0.92, 0.12, -0.28], [0.5, 0, 0.85]];
    o.hold = gun ? 1 : 0;
    if (p.ready) {
      o.hipU -= 1.7; o.lean = 0.13; o.feet = gun || w === 'tabanca' ? [[-3.6, 3.4, 0, 0], [3.4, -2.6, 0, 0]] : [[-3.8, 3.2, 0, 0.2], [4, -3, 0, 0]]; o.nod = -0.08;
      if (w === 'bicak') { o.wp = [[7.4, 4.2, -7 + br], [1, -0.35, 0.18], [0, 0, 1]]; o.Lh = [7.6, -3.6, -3.4 + br]; o.yaw = -0.35; }
      if (w === 'pala') { o.wp = [[7.6, 5.8, -5.4 + br], [0.62, -0.16, 0.78], [-0.78, 0, 0.62]]; o.Lh = [7.2, -3.6, -5 + br]; o.yaw = -0.3; }
      if (w === 'levye') { o.wp = [[7, 3.4, -7 + br], [0.5, 0.42, 0.8], [0.8, 0, -0.5]]; o.hold = 1; o.yaw = -0.4; }
      if (w === 'tabanca') { o.wp = [[10.2, 0.7, -3.6 + br], [1, 0, -0.1], [0, 0, 1]]; o.hold = 1; }
      if (gun) { o.wp = [[4.4, 3.6, -5.6 + br], [1, -0.42, -0.24], [0, 0, 1]]; o.hold = 1; o.yaw = -0.45; }
    }
  }
  if (!w && p.ready && !act) { o.hipU -= 1.6; o.lean = 0.12; o.feet = [[-3.6, 3.2, 0, 0.2], [3.8, -2.8, 0, 0]]; o.yaw = -0.35; o.R = [5.2, 4, -3.6 + br]; o.Lh = [7.6, -2.6, -2.8 + br]; } // yumruk nöbeti
  if (fist) { const v = lerpKeys([[0, [5.2, 4, -3.6, -0.35]], [0.25, [1.4, 6, -4, -0.8]], [0.45, [15, 0.4, 0.4, 0.55]], [0.62, [14, 0.6, 0, 0.5]], [1, [5.2, 4, -3.6, -0.35]]], q); o.R = v.slice(0, 3); o.yaw = v[3]; o.lean = 0.22; o.Lh = [5, -3.4, -3]; o.feet = [[-4, 3.2, 0, 0.5], [4.8, -2.8, 0, 0]]; o.hipU -= 1.8; o.hipF = 1; }
  if (act === 'dip' && w) { const v = lerpKeys([[0, [4.4, 3.6, -5.6, 1, -0.42, -0.24, -0.45]], [0.28, [0.6, 6, -3, 0.1, 0.3, 1, -0.85]], [0.46, [10, 1, -1.6, -0.75, 0.25, 0.8, 0.5]], [0.64, [9, 0, -3, -0.7, 0.4, 0.65, 0.5]], [1, [4.4, 3.6, -5.6, 1, -0.42, -0.24, -0.45]]], q); o.wp = [[v[0], v[1], v[2]], [v[3], v[4], v[5]], [0.7, 0, 0.7]]; o.yaw = v[6]; o.hold = gun ? 1 : 0; if (!gun) o.Lh = [4, -5, -5]; o.lean = 0.26; o.feet = [[-4, 3.3, 0, 0.4], [4.6, -2.9, 0, 0]]; o.hipU -= 1.6; }
  if (act === 'atk' && w) {
    const K = (k) => lerpKeys(k, q); let v;
    if (w === 'bicak') { v = K([[0, [7.4, 4.2, -7, 1, -0.35, 0.18, -0.35, 0.13]], [0.28, [0.4, 6.4, -6.4, 1, -0.2, 0.1, -0.75, 0.05]], [0.48, [12.6, 0.6, 0.6, 1, -0.05, 0.3, 0.5, 0.3]], [0.66, [12.2, 0.4, 0.2, 1, -0.05, 0.28, 0.45, 0.28]], [1, [7.4, 4.2, -7, 1, -0.35, 0.18, -0.35, 0.13]]]); o.hold = 0; o.Lh = [4 - q * 2, -5.6, -5]; }
    else if (p.weapon === 'mizrak' || p.weapon === 'zipkin') { v = K([[0, [4.4, 3.6, -5.6, 1, -0.3, -0.05, -0.45, 0.13]], [0.3, [-2.4, 5, -4.4, 1, -0.2, 0, -0.75, 0.02]], [0.47, [10.5, 1.6, -3, 1, -0.05, 0.08, 0.35, 0.34]], [0.62, [10, 1.6, -3.2, 1, -0.05, 0.06, 0.3, 0.32]], [1, [4.4, 3.6, -5.6, 1, -0.3, -0.05, -0.45, 0.13]]]); o.hold = 1; }
    else if (w === 'pala' || w === 'levye') { const z = w === 'levye', B0 = z ? [7, 3.4, -7, 0.5, 0.42, 0.8, -0.4, 0.13] : [7.6, 5.8, -5.4, 0.62, -0.16, 0.78, -0.3, 0.13]; v = z ? K([[0, B0], [0.16, [2, 6, 2, -0.1, 0.5, 1, -0.75, 0]], [0.34, [-3.4, 5.6, 9.4, -0.95, 0.25, 0.42, -0.85, -0.2]], [0.47, [9.8, 2, 3.4, 0.8, 0.1, 0.6, 0.05, 0.3]], [0.56, [9.4, -0.6, -7.4, 0.9, -0.3, -0.72, 0.5, 0.52]], [0.72, [8.6, -1, -8.6, 0.85, -0.35, -0.8, 0.5, 0.5]], [1, B0]]) : K([[0, B0], [0.16, [3, 7.4, 1, 0, 0.5, 1, -0.75, 0]], [0.32, [-3, 8, 5.4, -0.9, 0.7, 0.5, -1.1, -0.12]], [0.46, [9.6, 3, -1.4, 1, 0.5, 0.25, 0.1, 0.32]], [0.6, [7.4, -4, -6.6, 0.6, -1, -0.45, 0.72, 0.38]], [0.74, [5.6, -5, -8.6, 0.2, -1, -0.6, 0.72, 0.34]], [1, B0]]); o.hold = z ? 1 : 0; if (!z) o.Lh = [2, -7, -7]; }
    else { const rc = q > 0.28 && q < 0.7 ? Math.exp(-(q - 0.28) * 9) : 0, a = ease(clamp(q / 0.24, 0, 1)) * (1 - ease(clamp((q - 0.78) / 0.22, 0, 1))); v = w === 'tabanca' ? [10.2 + a * 1.6 - rc * 2.4, 0.5, -3.6 + a * 4.4 + rc * 1.8, 1, 0, -0.1 + a * 0.1 + rc * 0.55, 0, 0.13 - rc * 0.1] : [4.4 - a * 0.4 - rc * 2, 3.6 - a * 0.4, -5.6 + a * 6.2 + rc * 0.5, 1, -0.42 + a * 0.3, -0.24 + a * 0.24 + rc * 0.16, -0.45, 0.13 - rc * 0.14]; o.hold = 1; if (a > 0.5 && gun) o.head = 0.12; if (p.weapon === 'yay') { const g = ease(clamp(q / 0.34, 0, 1)), b = ease(clamp((q - 0.8) / 0.2, 0, 1)), k = q < 0.42 ? g : 1 - b, br_ = q > 0.42 && q < 0.6 ? 1 : 0; v = [4.6 - k * 4.4 + br_ * -1.2, 3.8, -5 + k * 7.4, 1, -0.38 + k * 0.34, -0.2 + k * 0.22, -0.45 - k * 0.5, 0.1 - k * 0.08]; o.elbR = [-1, 0.6, 0.5]; o.head = 0.5 * k; } }
    o.wp = [[v[0], v[1], v[2]], [v[3], v[4], v[5]], w === 'levye' || w === 'pala' ? (Math.abs(v[5]) > 0.75 ? [-1, 0, 0] : [0, 0, 1]) : [0, 0, 1]]; o.yaw = v[6]; o.lean = v[7];
    if (!gun && w !== 'tabanca') { const s = lerpKeys([[0, [0, 0]], [0.3, [-1.6, 0.4]], [0.5, [3.6, 1.6]], [0.75, [3, 1.3]], [1, [0, 0]]], q); o.hipF = s[0]; o.hipU -= 1.8 + s[1] * (w === 'levye' ? 1.5 : 1); if (!p.walk) o.feet = [[-4.2 - Math.max(0, s[0]) * 0.4, 3.3, 0, 0.15 + Math.max(0, s[0]) * 0.18], [3.6 + Math.max(0, s[0]) * 1.4, -3, q > 0.32 && q < 0.48 ? 1.4 : 0, 0]]; }
    else { o.hipU -= 1.6; if (!p.walk) o.feet = [[-4, 3.5, 0, 0.1], [3.8, -2.8, 0, 0]]; }
  }
  if (act === 'reload' && w) { const s = Math.sin(clamp((q - 0.08) / 0.84, 0, 1) * Math.PI), k = 0.5 - 0.5 * Math.cos(q * T * 2); o.wp = gun ? [[3.4, 3.8, -8.4], [1, -0.5, 0.25 + s * 0.3], [0, 0, 1]] : [[6, 2.2, -5.4], [1, -0.4, 0.45], [0, 0, 1]]; o.hold = 0; o.nod = 0.3 * s; o.Lh = gun ? lerpKeys([[0, [9, -1, -6]], [0.3, [3, -5.6, -13]], [0.5, [6.6, 1, -6.6]], [0.72, [3, -5.6, -13]], [0.9, [6.6, 1, -6.6]], [1, [9, -1, -6]]], q) : V3.mix([3, -5.6, -12.6], [6, 1.4, -8.2], k); }
  if (act === 'heal') { const k = Math.sin(q * T * 2); o.wp = null; o.noW = 1; o.hipU -= 9.5; o.feet = [[-5.6, 3, 0, 1], [4.6, -3, 0, 0]]; o.lean = 0.34; o.nod = 0.35; const m = Math.cos(q * T * 2); o.Lh = [7.4, -2.4, -7.4 + k * 0.5]; o.R = [7.2 + k * 2.4, -1 + m * 3.4, -5 + k * 2.4]; o.nod += k * 0.06; o.yaw = m * 0.1; }
  if (act === 'tekme') { const v = lerpKeys([[0, [0, 0, 0, 0]], [0.26, [3, 8, -0.1, -1]], [0.46, [20, 14.5, -0.32, 2]], [0.6, [19, 14, -0.3, 2]], [0.8, [5, 4, -0.05, 1]], [1, [0.5, 0, 0.05, 0]]], q); o.feet = [[v[0], 1.6, v[1], v[1] > 3 ? -0.7 : 0], [-1.6, -2.6, 0, 0]]; o.lean = v[2]; o.hipF = v[3] - 1; o.hipU -= 1; o.wp = null; o.noW = 1; o.R = [1.5, 8, -5 - v[1] * 0.2]; o.Lh = [6.6, -5.6, -3]; o.yaw = -0.25; }
  if (act === 'it') { const v = lerpKeys([[0, [3, -5, 0.05, 0]], [0.25, [1.4, -3.4, -0.06, -1.6]], [0.45, [13.4, -2, 0.4, 3.4]], [0.65, [12.8, -2.2, 0.36, 3.2]], [1, [3, -7, 0.06, 0]]], q); o.wp = null; o.noW = 1; o.R = [v[0], 2.8, v[1]]; o.Lh = [v[0], -2.8, v[1]]; o.lean = v[2]; o.hipF = v[3]; o.hipU -= 2; o.yaw = 0; if (!p.walk) o.feet = [[-5, 3, 0, 0.5], [4.6 + Math.max(0, v[3]), -3, 0, 0]]; }
  if (act === 'throw') { const v = lerpKeys([[0, [3, 6, -8, 0, 0.1]], [0.35, [-5.6, 6.4, 3.4, -0.8, -0.14]], [0.55, [9, 3, 5, 0.45, 0.24]], [0.75, [7, -2, -6, 0.6, 0.34]], [1, [2, 6, -12, 0, 0.05]]], q); o.wp = null; o.noW = 1; o.R = v.slice(0, 3); o.yaw = v[3]; o.lean = v[4]; o.Lh = [5, -5.6, -4 - q * 6]; o.feet = [[-4, 3, 0, 0.3], [4.4, -3, 0, 0]]; o.hipU -= 1.2; o.item = q < 0.5; }
  if (act === 'use') { const k = Math.sin(q * T * 3); o.lean = 0.3; o.nod = 0.25; o.hipU -= 2; o.wp = null; o.noW = 1; o.R = [8.6 + k, 2.4, -8 + k * 0.7]; o.Lh = [8.6 - k, -2.4, -8 - k * 0.7]; }
  if (act === 'talk') { const k = Math.sin(q * T * 2); o.R = [6.4, 4.6 + k, -6 + k * 1.4]; o.nod = k * 0.06; }
  if (p.hurt) { o.lean = -0.2; o.side = 0.12; o.nod = 0.3; if (!o.wp) { o.R = [4.6, 2, -8]; o.Lh = [5, -2, -7]; } o.hipU -= 1; }
  if (p.sit) { o.hipU = 8.5; o.hipF = -3; o.lean = 0.22; o.feet = [[8.6, 3.2, 0, 0], [7.6, -3.4, 0, 0]]; o.wp = null; o.noW = 1; o.R = [7.6, 3, -10.4 + br]; o.Lh = [7.4, -3, -10.8 + br]; o.nod = 0.16; }
  return o;
}

// Eklemler: kalçadan başlayıp omurga, omuz, dirsek, el ve ayağa kadar tek bir zincir.
// Oranlar 50 birimlik boya göre: baş 6.7, omuz genişliği 12, kalça eklemi 26, diz 14, bilek 24.
const BONE = { thigh: 12.3, shin: 11.7, upper: 9.1, fore: 7.8, spine: 14.4, shoulder: 5.7, hip: 2.6 };
function joints(L, p) {
  const o = poseOf(L, p), rot = (v, yaw, lean, side = o.side) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), f = v[0] * cy - v[1] * sy, s = v[0] * sy + v[1] * cy, cl = Math.cos(lean), sl = Math.sin(lean), f2 = f * cl + v[2] * sl, u2 = -f * sl + v[2] * cl; return [f2, s * Math.cos(side) + u2 * Math.sin(side), u2 * Math.cos(side) - s * Math.sin(side)]; };
  if (p.down) Object.assign(o, { feet: [[-1, 3.2, 0, 0], [1.6, -4, 0, 0]], R: [2.4, 9.6, -8], Lh: [0, -9, -11], wp: null, noW: 1, lean: 0, yaw: 0, twist: 0, hipU: 26.3 });
  const J = { o, rot, tY: o.yaw + (o.twist || 0), wide: L.big ? 1.09 : L.slim ? 0.9 : L.fem ? 0.9 : 1 }, wp = o.noW ? null : p.weapon && ARMS[p.weapon] && o.wp ? o.wp : null;
  J.hip = [o.hipF, o.hipS, o.hipU]; J.up = v => V3.add(J.hip, rot(v, o.yaw * 0.45, o.lean)); J.ch = V3.add(J.hip, rot([0, 0, BONE.spine], 0, o.lean)); J.at = v => V3.add(J.ch, rot(v, J.tY, o.lean * 0.85));
  J.hy = o.yaw * 0.25 + o.head; J.hl = o.lean * 0.45 + o.nod; J.neck = J.at([-0.1, 0, 2.2]); J.head = V3.add(J.neck, rot([0.9, 0, 5.3], J.hy, J.hl));
  J.leg = o.feet.map(([f, s, u, h], i) => { const sd = i ? -1 : 1, hj = V3.add(J.hip, rot([0, sd * BONE.hip * (L.fem ? 1.06 : J.wide), -0.5], o.yaw * 0.45, 0)), hh = Math.max(0, h), an = [f + hh * 0.9, s, 2.2 + u + hh * 2.2], [kn, a2] = ik(hj, an, BONE.thigh, BONE.shin, [1, sd * (p.sit ? 0.5 : 0.1), 0.2]), c = Math.cos(h), q = Math.sin(h); // ayak: topuk, parmak kökü, uç
    return { sd, hj, kn, an: a2, heel: V3.add(a2, [-1.5 * c, 0, -1 + 0.6 * q]), ball: V3.add(a2, [2.7 * c, sd * 0.35, -1.2 - 2.4 * q]), toe: V3.add(a2, [4.1 * c + Math.max(0, h) * 0.8, sd * 0.5, Math.max(-1.35 - u, -1.35 - 2.5 * q)]) }; });
  let P, D, U, rt = J.at(o.R), lt = J.at(o.Lh); if (wp) { P = J.at(wp[0]); D = V3.nrm(rot(wp[1], J.tY, o.lean * 0.5, 0)); U = rot(wp[2], J.tY, o.lean * 0.5, 0); rt = P; if (o.hold) lt = V3.add(P, V3.add(V3.mul(D, ARMS[p.weapon].two), (KIN[p.weapon] || p.weapon) === 'tabanca' ? [0.3, -0.5, -0.5] : [0, 0, -0.4])); }
  J.arm = [1, -1].map(s => { const sh = J.at([-0.3, s * BONE.shoulder * J.wide, -0.1]), [el, ha] = ik(sh, s > 0 ? rt : lt, BONE.upper, BONE.fore, rot(s > 0 ? o.elbR : o.elbL, J.tY, 0, 0)); return { s, cl: J.at([1, s * 0.9, 0.9]), sh, el, ha, dir: V3.nrm(V3.sub(ha, el)), grip: !!((wp && (s > 0 || o.hold)) || (s > 0 && o.cane)) }; });
  if (wp) { P = J.arm[0].ha; J.wp = [P, D, U]; } return J;
}
// Kuşanılan zırhlar. Her biri bedenin üstüne ayrı katman olarak giyilir; yeni zırh eklemek için buraya bir çizim yaz.
// sleeve: kolu da kaplıyorsa kol rengi, thick: üstüne gelen kayışların ne kadar dışarı alınacağı
const WEAR = {
  ceket({ B, wide, xf, up, at, Li, cAx, mAx, coat }) { // deri ceket: önü açık, devrik yaka, bel bandı, omuz dikişi
    const d = C3('#7a4a2c'), dk = C3('#3a2418'), hi = C3('#a0683f');
    B.loft([[xf(up([0.1, 0, 0.9])), 3.75, 5.2 * wide], [xf(up([0.45, 0, 4.8])), 3.35, 4.65 * wide], [xf(up([0.25, 0, 8.4])), 3.7, 5.1 * wide]], mAx, d); B.loft([[xf(at([0.25, 0, -6])), 3.7, 5.1 * wide], [xf(at([0.35, 0, -2.8])), 3.95, 5.5 * wide], [xf(at([0, 0, -0.4])), 3.3, 5.2 * wide]], cAx, d);
    B.loft([[xf(up([0.1, 0, 0.3])), 4, 5.45 * wide], [xf(up([0.1, 0, 0.7])), 4, 5.45 * wide]], mAx, dk); // bel bandı
    for (let u = -10; u < 0.8; u += 0.8) { B.ell(xf(at([3.55, 0, u])), cAx, [0.75, 1.5 + Math.max(0, u + 6) * 0.2, 0.8], coat); for (const s of [-1, 1]) B.ell(xf(at([3.75, s * (1.9 + Math.max(0, u + 6) * 0.2), u])), cAx, [0.7, 0.36, 0.7], u > -5 ? hi : dk); } // açık ön, altta kendi giysisi görünür
    for (const s of [-1, 1]) { Li(at([3.1, s * 1.9, -3.6]), at([1.6, s * 2.6, 1.2]), 0.75, 0.95, hi); B.box(xf(at([3.3, s * 3.1, -8])), cAx, [0.7, 1.05, 0.28], dk); }
    B.loft([[xf(at([-0.5, 0, 1])), 2.7, 3.5], [xf(at([-0.7, 0, 2.1])), 2.5, 3]], cAx, hi); for (let s = -4; s <= 4; s += 0.8) B.ell(xf(at([-3.55, s, -1.9])), cAx, [0.5, 0.55, 0.25], dk);
  },
  yelek({ B, wide, xf, at, Li, cAx }) { // polis yeleği: balistik ön ve arka plaka, omuz askıları, cepler, şerit
    const c = C3('#465b6c'), dk = C3('#27333d'), hi = C3('#5d7484'), tag = C3('#c9d0ca');
    B.loft([[xf(at([0.3, 0, -9.8])), 4, 5.5 * wide], [xf(at([0.3, 0, -5.4])), 4.3, 5.7 * wide], [xf(at([0.2, 0, -2])), 4.2, 5.3 * wide]], cAx, c);
    B.box(xf(at([4, 0, -4.4])), cAx, [0.65, 3, 2.7], c, 1.08); B.box(xf(at([-3.7, 0, -5])), cAx, [0.65, 3.4, 3.7], c, 0.98);
    for (const s of [-1, 1]) { Li(at([3.5, s * 2.7, -2]), at([1, s * 3.1, 1.3]), 1, 1.05, dk); Li(at([1, s * 3.1, 1.3]), at([-3, s * 2.7, -1.6]), 1.05, 1, dk); for (const u of [-5.4, -8]) Li(at([1.8, s * 4.9 * wide, u]), at([-1.6, s * 4.9 * wide, u]), 0.6, 0.6, dk); }
    for (const s of [-2.5, 0, 2.5]) { B.box(xf(at([4.6, s, -8.5])), cAx, [0.8, 1.02, 1.35], hi); B.box(xf(at([5, s, -7.5])), cAx, [0.6, 1.02, 0.4], dk); }
    B.box(xf(at([4.75, 1.4, -3.4])), cAx, [0.2, 1.2, 0.5], tag, 1.05); B.box(xf(at([-4.45, 0, -3.5])), cAx, [0.2, 2.3, 0.62], tag, 1.05);
  },
};
WEAR.ceket.sleeve = '#7a4a2c'; WEAR.ceket.thick = 0.7; WEAR.yelek.thick = 1.5;
// Bir kıyafetin renk değiştirilmiş kopyası
function boya(src, m, sleeve) { const f = a => { const t = c => c.map((v, i) => Math.min(255, v * m[i])), W = o => new Proxy(o, { get: (q, k) => k === 'ell' ? (p, x, r, c, z) => q.ell(p, x, r, t(c), z) : k === 'box' ? (p, x, r, c, z) => q.box(p, x, r, t(c), z) : k === 'loft' ? (r, x, c, z) => q.loft(r, x, t(c), z) : typeof q[k] === 'function' ? q[k].bind(q) : q[k] }); src({ ...a, B: W(a.B), Li: (p, q, r, s, c, z) => a.Li(p, q, r, s, t(c), z) }); }; f.thick = src.thick; f.sleeve = sleeve; return f; }
WEAR.palto = ({ B, L, wide, xf, up, at, Li, cAx, mAx, hipAx }) => { // uzun yün palto: geniş yaka, iki sıra düğme, dizde biten etek
  const c = C3('#6d6f6a'), dk = C3('#3f423f'), hi = C3('#85877f'), bt = C3('#c0a868');
  B.loft([[xf([0, 0, 13]), 5.2, 6.6 * wide], [xf(up([0, 0, -4])), 4.7, 6.1 * wide], [xf(up([0.2, 0, 2.4])), 3.9, 5.2 * wide]], hipAx, c, 0.95); B.loft([[xf(up([0.1, 0, 1])), 3.9, 5.2 * wide], [xf(up([0.3, 0, 5])), 3.7, 4.9 * wide], [xf(at([0.3, 0, -5])), 4, 5.4 * wide], [xf(at([0.2, 0, -1.6])), 4, 5.6 * wide], [xf(at([0, 0, 0.2])), 3.2, 5 * wide]], mAx, c);
  for (const s of [-1, 1]) { Li(at([4, s * 1.4, -5]), at([1.8, s * 3, 1.6]), 1, 1.35, hi); for (let i = 0; i < 4; i++) B.ball(xf(up([4.1, s * 1.3, 1 + i * 2.3])), 0.42, bt, 1.2); B.box(xf(up([3.6, s * 3.4, -2.6])), hipAx, [0.8, 1.3, 0.4], dk); }
  B.loft([[xf(at([-0.6, 0, 1.2])), 3, 3.9], [xf(at([-0.9, 0, 3.4])), 2.7, 3.3]], cAx, hi); for (let u = -4; u < 8; u += 0.9) B.ell(xf(up([4 + Math.max(0, -u) * 0.12, 0, u])), mAx, [0.4, 0.2, 0.6], dk); B.loft([[xf(up([0.1, 0, 0.8])), 4.15, 5.5 * wide], [xf(up([0.1, 0, 1.6])), 4.15, 5.5 * wide]], mAx, dk);
}; WEAR.palto.sleeve = '#6d6f6a'; WEAR.palto.thick = 0.9;
WEAR.hurdazirh = ({ B, wide, xf, up, at, Li, cAx }) => { // birbirine perçinlenmiş levhalar, omuz sacı, deri kayış
  const st = C3('#7f8583'), rs = C3('#96532f'), dk = C3('#3b3530'), lt = C3('#a9aba0'), le = C3('#5a4330');
  B.loft([[xf(at([0.2, 0, -10])), 3.9, 5.3 * wide], [xf(at([0.2, 0, -5])), 4, 5.5 * wide], [xf(at([0.1, 0, -1.6])), 3.9, 5.3 * wide]], cAx, le);
  [[4.3, -2, -2.8, 2.2, 1.9, rs], [4.5, 2.2, -3.2, 2, 2.2, st], [4.6, -1.8, -7, 2.4, 2, st], [4.4, 2.4, -7.4, 1.9, 1.8, rs], [4.9, 0.2, -5, 1.4, 1.2, lt]].forEach(([f, s, u, a, b, c], i) => { B.box(xf(at([f, s * wide, u])), cAx, [0.5, a, b], c, 1 + (i % 2) * 0.08); for (const p of [-1, 1]) B.ball(xf(at([f + 0.6, s * wide + p * (a - 0.5), u + b - 0.5])), 0.32, lt, 1.3); });
  B.box(xf(at([-3.9, 0, -4.6])), cAx, [0.55, 4, 3.6], st, 0.95); B.box(xf(at([-4.4, -1.4, -6])), cAx, [0.4, 1.8, 1.6], rs);
  for (const s of [-1, 1]) { B.ell(xf(at([-0.2, s * 6.5 * wide, 0.6])), cAx, [3, 2.6, 1.9], s > 0 ? st : rs, 1.08); B.ell(xf(at([-0.2, s * 7.6 * wide, -1.4])), cAx, [2.6, 1.6, 1.7], s > 0 ? rs : st); Li(at([3.8, s * 3, -2]), at([-3, s * 3, -1.6]), 0.7, 0.7, dk); }
  for (const s of [-1, 1]) B.box(xf(up([2.2, s * 2.6, -3])), cAx, [0.8, 1.9, 2.4], s > 0 ? rs : st);
}; WEAR.hurdazirh.thick = 1.9;
WEAR.raykaput = boya(WEAR.palto, [0.62, 0.72, 0.98], '#435064'); WEAR.kislayelek = boya(WEAR.yelek, [1.18, 1.12, 0.62]); WEAR.kabukzirh = boya(WEAR.hurdazirh, [1.25, 1.35, 1.55]); WEAR.kurkmanto = boya(WEAR.palto, [1.28, 0.98, 0.66], '#8b6d46');
// Baş ve yüz parçaları
const HEADW = {
  migfer(E) { const c = C3('#5f6a4c'), d = C3('#3c4433'); E([-0.3, 0, 1.9], [4.1, 3.9, 3.2], c, 1.05); E([-0.2, 0, 0.9], [4.5, 4.3, 0.7], d); E([1.6, 1.4, 3], [1, 1, 0.8], C3('#8a4a2c')); for (const s of [-1, 1]) E([0.8, s * 2.8, -1.6], [0.5, 0.4, 2.2], C3('#4a3826')); E([1.6, 0, -3.8], [1.2, 1.5, 0.4], C3('#4a3826')); },
  raymigfer(E) { const c = C3('#4b5a6e'); E([-0.3, 0, 1.9], [4.1, 3.9, 3.2], c, 1.05); E([-0.2, 0, 0.9], [4.6, 4.4, 0.6], C3('#2c3644')); E([3.4, 0, 2.6], [0.8, 1.1, 1.1], C3('#ffe09a'), 1.2); E([0, 0, 4.7], [3, 0.6, 0.6], C3('#b8923f')); },
  bere(E) { const c = C3('#7d3f36'); E([-0.5, 0, 2.1], [3.7, 3.5, 2.7], c); E([-0.3, 0, 0.8], [3.9, 3.7, 0.8], c, 0.75); },
  tac(E) { const c = C3('#7fd0e8'); E([-0.2, 0, 1.7], [3.7, 3.5, 0.6], C3('#6a5a58')); for (let i = -3; i <= 3; i++) E([Math.cos(i * 0.62) * 3.2, Math.sin(i * 0.62) * 3.1, 3.4 + (i % 2 ? 0 : 1.1)], [0.5, 0.5, 1.8], c, 1.25); },
  kasket(E) { const c = C3('#3a3e49'), g = C3('#c09a48'); E([-0.4, 0, 2.9], [4.6, 4.3, 1.5], c, 1.1); E([-0.2, 0, 1.6], [3.8, 3.6, 1.1], g, 0.9); E([3.4, 0, 1.1], [1.9, 2.8, 0.45], C3('#1f2229'), 1.1); E([3.7, 0, 1.9], [0.5, 0.7, 0.7], g, 1.3); },
  aymaske(E) { const c = C3('#e2dacb'); E([1.6, 0, -0.4], [2.2, 2.6, 3.5], c, 1.12); E([-0.6, 0, 0.4], [2.7, 2.95, 0.4], C3('#4a3a30')); for (const s of [-1, 1]) E([3.6, s * 1.1, 0.4], [0.35, 0.6, 0.35], C3('#2a2422')); },
  gazmaskesi(E) { const c = C3('#4d5148'), k = C3('#23262a'); E([1.5, 0, -0.6], [2.7, 2.8, 3.1], c); for (const s of [-1, 1]) { E([3.4, s * 1.35, 0.5], [0.9, 1.15, 1.15], k); E([3.9, s * 1.35, 0.6], [0.55, 0.8, 0.8], C3('#a9c9cc'), 1.15); E([-0.4, s * 2.9, 0], [2.6, 0.35, 0.5], k); } E([4, 0, -2.4], [1.3, 1.3, 1.3], k, 1.2); E([5, 0, -2.6], [0.5, 1, 1], C3('#7d8076'), 1.1); },
  bezmaske(E) { E([1.4, 0, -1.7], [2.4, 2.5, 1.9], C3('#8a7a5c')); E([-0.8, 0, -0.9], [2.6, 2.95, 0.6], C3('#8a7a5c'), 0.85); },
};
// İnsan gövdesi. ang: 0 ekranda sağ, pi/2 kameraya doğru. p.stage: 'kemik' yalnız iskelet, 'beden' yalnız çıplak beden
function buildHuman(L, p, ang) {
  const [ga, gh, gf] = (p.armor || '').split('|'), [gw, glow] = (p.weapon || '').split('*'); p = { ...p, armor: ga, weapon: gw || null }; if (gh && !p.stage) L = { ...L, hat: null, bun: 0 }; if (gf && !p.stage) L = { ...L, mask: null, goggles: null };
  const B = Body, J = joints(L, p), o = J.o, wide = J.wide, k0 = L.small ? 0.74 : 1, bare = p.stage === 'beden', wear = !bare && WEAR[p.armor], wt = wear ? wear.thick : 0; let xf = v => V3.mul(v, k0);
  if (p.down) { const a = p.downSide ? 1 : -1; xf = ([f, s, u]) => V3.mul([u - 24, f * 0.35 + s * 0.9 * a, 2.6 + f * a * -0.5 + Math.abs(s) * 0.05], k0); }
  B.begin(ang); const z0 = xf([0, 0, 0]), dir = v => V3.nrm(V3.sub(xf(v), z0)), { rot, up, at, hip, tY } = J;
  const Q = (a, r, c, m) => B.ball(xf(a), typeof r === 'number' ? r * k0 : V3.mul(r, k0), c, m), Li = (a, b, r1, r2, c, m) => B.limb(xf(a), xf(b), r1 * k0, r2 * k0, c, m);
  if (p.stage === 'kemik') { // iskeletin kendisi: eklem noktaları ve kemikler
    const bn = C3('#e2dcc8'), jt = C3('#d0703c'), S_ = (a, b, r = 0.55) => Li(a, b, r, r, bn), K = a => Q(a, 1.05, jt); S_(hip, up([0.5, 0, 4.6]), 0.7); S_(up([0.5, 0, 4.6]), up([-0.5, 0, 10]), 0.7); S_(up([-0.5, 0, 10]), J.neck, 0.7); S_(J.neck, J.head, 0.6); Q(J.head, [2.6, 2.3, 3.2], bn); for (const u of [7, 8.8, 10.6, 12.4]) for (const s of [-1, 1]) for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; Q(up([-0.8 + (1 - Math.cos(a)) * 1.6, s * Math.sin(a) * (4.2 - Math.abs(u - 9) * 0.22), u - i * 0.12]), 0.33, bn); }
    for (const l of J.leg) { S_(hip, l.hj, 0.8); S_(l.hj, l.kn); S_(l.kn, l.an); S_(l.an, l.heel, 0.5); S_(l.an, l.ball, 0.45); S_(l.ball, l.toe, 0.4); [l.hj, l.kn, l.an].forEach(K); } for (const a of J.arm) { S_(a.cl, a.sh, 0.45); S_(a.sh, a.el); S_(a.el, a.ha, 0.5); S_(a.ha, V3.add(a.ha, V3.mul(a.dir, 2)), 0.45); [a.sh, a.el, a.ha].forEach(K); } if (J.wp) drawWeapon(p.weapon, ...J.wp); return;
  }
  const sk0 = C3(L.skin), coat = bare ? C3('#8d8f86') : C3(L.coat), coatD = bare ? sk0 : C3(L.coat, 0.78), pants = bare ? C3('#5d6468') : C3(L.pants), skin = sk0, hair = C3(L.hair), boot = bare ? sk0 : C3('#2f2620');
  const arrAx = (yaw, lean) => [dir(rot([1, 0, 0], yaw, lean)), dir(rot([0, 1, 0], yaw, lean)), dir(rot([0, 0, 1], yaw, lean))], cAx = arrAx(tY, o.lean * 0.85), mAx = arrAx(o.yaw * 0.6, o.lean), hAx = arrAx(o.yaw * 0.3, o.lean * 0.5), kc = bare ? 0 : 0.28; if (bare) L = { skin: L.skin, hair: L.hair, big: L.big, slim: L.slim, fem: L.fem, small: L.small, long: L.long, beard: L.beard };
  // ---- BEDEN: bacak
  const knees = J.leg.map(l => l.kn); for (const l of J.leg) {
    const back = V3.mul(V3.nrm(V3.sub(V3.mix(l.hj, l.an, 0.5), l.kn)), 0.55), cf = V3.add(V3.mix(l.kn, l.an, 0.3), back);
    if (!L.skirt) { Li(l.hj, V3.mix(l.hj, l.kn, 0.45), (L.fem ? 3 : 2.85) * wide + kc, 2.55 * wide + kc, pants); Li(V3.mix(l.hj, l.kn, 0.45), l.kn, 2.55 * wide + kc, 1.95 + kc, pants); Q(V3.add(l.kn, V3.mul(back, -0.5)), 1.85 + kc, pants, 1.03); Li(l.kn, cf, 1.85 + kc, 2.05 + kc, pants); Li(cf, l.an, 2.05 + kc, 1.2 + kc * 1.6, pants); }
    if (!bare) Li(V3.mix(l.kn, l.an, 0.6), l.an, 1.85, 1.6, boot); const fr = bare ? 0.85 : 1; Li(l.an, l.heel, 1.35 * fr, 1.25 * fr, boot); Li(V3.mix(l.an, l.heel, 0.4), l.ball, 1.35 * fr, 1.25 * fr, boot); Li(l.ball, l.toe, 1.25 * fr, 0.95 * fr, boot, 1.06);
    if (L.pads && l.sd > 0) Q(V3.add(l.kn, V3.mul(back, -2.4)), [1, 1.5, 1.7], C3(L.pads));
  }
  if (L.skirt) { const mid = V3.mul(V3.add(knees[0], knees[1]), 0.5), ft = [(o.feet[0][0] + o.feet[1][0]) * 0.3, 0, 5]; B.loft([[xf(hip), 3.6, 4.6], [xf(V3.mix(mid, hip, 0.3)), 4.4, 5.2], [xf(ft), 5.2, 5.9]], hAx, C3(L.pants), 1); }
  // ---- BEDEN: leğen, bel, göğüs kafesi, omuz kuşağı, boyun
  const cl = 1, W2 = wide + kc * 0.06, hw = L.fem ? 1.05 : wide; B.loft([[xf(V3.add(hip, [0, 0, -1.6])), 2.5, 3.9 * hw], [xf(up([0, 0, 1.8])), 2.75, 4.1 * hw]], hAx, pants); for (const s of [-1, 1]) if (!L.skirt) Q(up([-1.2, s * 1.9, -0.8]), [2.2, 2.2, 2.5], pants, 0.98);
  B.loft([[xf(up([0.1, 0, 1.6])), 2.75 * cl + kc, 4 * W2 * cl], [xf(up([0.45, 0, 4.8])), 2.5 * cl + kc, (L.fem ? 3.45 : 3.75) * W2 * cl], [xf(up([0.25, 0, 8.4])), 3 * cl + kc, 4.55 * W2 * cl]], mAx, coat);
  B.loft([[xf(at([0.25, 0, -6])), 3 * cl + kc, 4.55 * W2 * cl], [xf(at([0.35, 0, -2.8])), 3.25 * cl + kc, 5 * W2 * cl], [xf(at([0, 0, -0.3])), 2.7 + kc, 4.9 * W2]], cAx, coat); if (L.fem) for (const s of [-1, 1]) Q(at([2.2, s * 2, -3.4]), [1.7, 1.9, 1.7], coat);
  Li(at([-0.2, 0, 0.6]), J.head, 1.75, 1.5, skin, 0.88); if (!bare) Li(at([-0.1, 0, 0.7]), at([0, 0, 2.4]), 2.3, 1.95, L.collar ? C3(L.collar) : coatD);
  // ceket eteği: bacakları izler
  const tl = L.skirt || bare ? 0 : L.tail ? 5 + L.tail * 0.8 : 3.2; if (tl) { const kc = V3.mul(V3.add(knees[0], knees[1]), 0.5), sp = Math.abs(knees[0][0] - knees[1][0]) * 0.25, e = V3.add(hip, V3.mul(V3.nrm(V3.sub(kc, hip)), tl)); B.loft([[xf(up([0, 0, 0.6])), 3.8, 5.7 * wide], [xf(e), 4.2 + sp * tl / 9, 6.2 * wide]], hAx, wear && wear.sleeve && !L.tail ? C3(wear.sleeve) : coat, 0.94); }
  // önde fermuar çizgisi ve kemer
  if (!bare && !L.shawl && !wear) for (const u of [-6.6, -4.6, -2.6, -0.6]) B.ell(xf(at([3.1 * cl, 0.1, u])), cAx, [0.7, 0.34, 1.2], C3(L.coat, 0.55)); if (!bare && !L.skirt) B.loft([[xf(up([0, 0, 1.9])), 3.75 * cl, 4.95 * wide * cl], [xf(up([0, 0, 2.2])), 3.75 * cl, 4.95 * wide * cl]], mAx, C3('#33271c'));
  if (L.pockets && !wear) for (const s of [-1, 1]) B.box(xf(at([2.9, s * 2.5, -3.2])), cAx, [0.7, 1.2, 1.1], C3(L.coat, 0.86));
  if (L.braces && !wear) for (const s of [-1, 1]) for (let u = -8; u < 1.5; u += 1) B.ell(xf(at([2.9, s * 2.1, u])), cAx, [0.75, 0.5, 0.8], C3(L.braces));
  if (wear) WEAR[p.armor]({ B, L, wide, xf, up, at, Li, Q, cAx, mAx, coat, hipAx: hAx, fem: L.fem });
  if (L.satchel) { for (let i = 0; i <= 14; i++) { const a = i / 14; B.ball(xf(at([(3 + wt) * Math.sin(a * 3.1) + 0.6, mix3(-4, 5, a), mix3(1.4, -10, a)])), 0.6, C3(L.satchel, 0.8)); } B.box(xf(at([-0.6, 6.2, -11.6])), cAx, [2.6, 1.1, 2.2], C3(L.satchel)); }
  if (L.pack) { B.box(xf(at([-5 - wt * 0.7, 0, -3.8])), cAx, [2.2, 3.5, 5], C3(L.pack)); B.box(xf(at([-7.5 - wt * 0.7, 0, -5.4])), cAx, [0.7, 2.4, 2.4], C3(L.pack, 0.85)); if (L.roll) for (let s = -4; s <= 4; s += 1) B.ball(xf(at([-4.9 - wt * 0.7, s, 2.4])), 1.7, C3(L.roll)); for (const s of [-1, 1]) for (let u = -5; u < 1.6; u += 0.9) B.ell(xf(at([2.7 + wt, s * 3, u])), cAx, [0.8, 0.55, 0.8], C3(L.pack, 0.7)); }
  // ---- BEDEN: kollar ve eller
  const base = coat; for (const a of J.arm) {
    const slv = wear && wear.sleeve, coat = slv ? C3(slv) : base, coatD = slv ? C3(slv, 0.6) : bare ? skin : C3(L.coat, 0.78); const { s, sh, el, ha: hd, dir: fd } = a, sl = (L.skirt ? 1.1 : 1) * (slv ? 1.07 : 1); Li(at([-0.5, s * 1.4, 1.8]), V3.add(sh, [0, -s * 0.5, 0.5]), 1.35, 1.75 * wide, coat); B.ell(xf(V3.add(sh, [0, s * 0.15, -0.2])), cAx, V3.mul([2.05 * wide + kc, 1.95 * wide + kc, 2.3 * wide + kc], k0), coat);
    Li(sh, V3.mix(sh, el, 0.55), 1.85 * wide * sl + kc, 1.8 * wide * sl + kc, coat); Li(V3.mix(sh, el, 0.55), el, 1.8 * wide * sl + kc, 1.4 * sl + kc, coat); const bl = V3.mix(el, hd, 0.28), wr = V3.mix(el, hd, 0.88), arm = bare ? skin : coat; Li(el, bl, 1.4 * sl + kc, 1.55 * sl + kc, arm); Li(bl, wr, 1.55 * sl + kc, 1 * sl + kc * 1.4, arm); if (!bare) Li(V3.mix(el, hd, 0.82), wr, 1.35 * sl, 1.35 * sl, coatD);
    if (L.pads && s > 0) B.ell(xf(V3.add(sh, [0, s * 0.7, 0.7])), cAx, V3.mul([2.8, 2.5, 2], k0), C3(L.pads)); if (L.patches && !(wear && wear.sleeve)) Q(V3.add(el, [-0.7, s * 0.5, 0]), 1.3, C3(L.patches)); if (L.band && s < 0) Li(V3.mix(sh, el, 0.6), V3.mix(sh, el, 0.75), 2.2, 2.15, C3(L.band));
    // el: kavrarken yumruk, boşken ayası, dört parmağı ve başparmağı
    Li(wr, hd, 0.9, 0.95, skin); if (a.grip) { const g = J.wp ? J.wp[1] : [0, 0, 1]; Q(hd, 1.25, skin); Li(V3.add(hd, V3.mul(g, -0.75)), V3.add(hd, V3.mul(g, 0.85)), 1.12, 1.02, skin, 1.05); }
    else { const pm = V3.add(hd, V3.mul(fd, 1.3)), curl = [0.35, -s * 0.12, -0.1]; Li(hd, pm, 0.98, 1.08, skin, 1.03); Li(pm, V3.add(pm, V3.add(V3.mul(fd, 1.9), curl)), 0.95, 0.55, skin, 1.03); Li(V3.add(hd, V3.mul(fd, 0.4)), V3.add(hd, V3.add(V3.mul(fd, 1.5), rot([1.1, -s * 0.5, 0], tY, 0, 0))), 0.5, 0.42, skin, 1.08); }
    if (s > 0 && o.item) B.box(xf(V3.add(hd, [0.6, 0, 1.6])), cAx, [0.8, 0.8, 1.7], C3('#5f7f6c'));
  }
  const rt = J.arm[0].ha; if (J.wp) { const [P, D, U] = J.wp; drawWeapon(p.weapon, k0 !== 1 ? V3.mul(P, k0) : P, D, U, +glow || 0); }
  if (o.cane) Li(V3.add(rt, [0.2, 0, 1.4]), [rt[0] + 1.4, rt[1] + 0.6, 0.4], 0.6, 0.5, C3('#6b4a2c'));
  // ---- BEDEN: baş (kafatası, çene, burun, kulak)
  const { hy, hl } = J, HA = arrAx(hy, hl), nk = at([0.4, 0, 2.4]), KF = 1.17, hc = V3.add(J.head, [0, 0, 0.7]), hp = v => xf(V3.add(hc, rot(V3.mul(v, KF), hy, hl))), E = (v, r, c, m) => B.ell(hp(v), HA, V3.mul(r, k0 * 0.95 * KF), c, m);
  E([0, 0, 0.5], [3.25, 2.75, 3.2], skin, 1.24); E([0.9, 0, -1.7], [2.2, 2, 2.1], skin, 1.22); E([3.1, 0, -0.5], [0.75, 0.55, 0.9], skin, 1.3); if (p.stage !== 'kemik') B.yuz.push({ goz: [-1, 1].filter(s => !(L.eyepatch && s > 0)).map(s => B.view(hp([3.05, s * 1.25, 0.35]))), agiz: B.view(hp([3.15, 0, -2.1])), yon: B.view(HA[0]), kas: C3(L.hair, 0.7), dudak: C3(L.skin, 0.55), sakal: L.beard || L.mask }); for (const s of [-1, 1]) { E([-0.2, s * 2.7, -0.3], [0.7, 0.4, 0.9], skin, 0.9); if (!(L.goggles && L.mask)) { E([2.72, s * 1.2, 0.35], [0.42, 0.62, 0.55], C3('#1d1815')); E([2.75, s * 1.2, 1.15], [0.45, 0.8, 0.3], hair, 0.85); } }
  E([2.75, 0, -2.15], [0.4, 0.85, 0.28], C3(L.skin, 0.62)); const hat = L.hat, hood = L.hood;
  if (!hood) { // saç
    E([-0.6, 0, 1.25], [3.3, 3.05, 3], hair); E([-1.7, 0, 0.3], [2.1, 2.7, 2.2], hair); E([1.7, 0.3, 2.75], [1.7, 2.3, 1.05], hair, 1.08); if (L.long) { E([-1.9, 0, -2.4], [1.8, 3.1, 3.6], hair, 0.95); E([-2, 0, -5.2], [1.5, 2.7, 2.6], hair, 0.88); for (const s of [-1, 1]) E([0.6, s * 2.6, -1.5], [1.1, 0.75, 2.8], hair); } if (L.bun) E([-3.3, 0, 2.3], [1.7, 1.7, 1.7], hair, 1.05);
  } else { const c = C3(hood); E([-0.9, 0, 0.8], [3.7, 3.6, 3.9], c); E([0.5, 0, 2.9], [2.9, 2.9, 1.6], c, 1.05); for (const s of [-1, 1]) E([0.8, s * 2.75, -0.6], [1.7, 0.85, 3], c, 0.95); E([-1.6, 0, -3], [2.6, 3.4, 1.7], c, 0.9); E([2.1, 0.5, 1.9], [0.9, 1.6, 0.6], hair); }
  if (L.beard) { E([1.7, 0, -2.7], [1.65, 1.95, 1.5], hair); E([2.65, 0, -1.6], [0.5, 1.1, 0.35], hair); for (const s of [-1, 1]) E([0.6, s * 2.2, -1.5], [1, 0.65, 1.5], hair); }
  if (L.scar) E([2.65, -1.9, -0.7], [0.3, 0.3, 1], C3('#7d4a3a')); if (L.eyepatch) { E([2.75, 1.25, 0.4], [0.6, 0.95, 0.85], C3('#15130f')); for (let i = 0; i < 12; i++) { const a = i / 12 * T2; E([Math.cos(a) * 3.2, Math.sin(a) * 2.95, 1.2], [0.4, 0.4, 0.35], C3('#15130f')); } }
  if (L.mask) { E([1.3, 0, -1.7], [2.3, 2.4, 1.95], C3(L.mask)); } if (L.goggles) { for (const s of [-1, 1]) E([2.8, s * 1.25, 2], [0.7, 1, 0.8], C3('#6d8a8c')); for (let i = 0; i < 14; i++) { const a = i / 14 * T2; E([Math.cos(a) * 3.3, Math.sin(a) * 3.1, 2], [0.45, 0.45, 0.5], C3('#2a2420')); } }
  if (hat === 'hasir') { const c = C3('#b39a5e'); for (let i = 0; i < 3; i++) E([0, 0, 2.2 + i * 0.12], [6 - i * 0.2, 5.8 - i * 0.2, 0.4], c); E([-0.2, 0, 3.5], [3.1, 3, 1.9], c, 1.05); E([-0.2, 0, 2.7], [3.35, 3.2, 0.5], C3('#5d3f28')); }
  if (hat === 'kep') { const c = C3('#56604a'); E([-0.3, 0, 2.6], [3.6, 3.3, 1.9], c); E([3, 0, 2], [2, 2.3, 0.4], c, 0.75); }
  if (!bare && HEADW[gh]) HEADW[gh](E, L); if (!bare && HEADW[gf]) HEADW[gf](E, L);
  if (L.scarf && gf !== 'gazmaskesi') { const c = C3(L.scarf); for (const s of [0, 0.9]) B.loft([[V3.add(xf(nk), V3.mul([0.3, 0, s - 0.5], k0)), 2.9 - s * 0.5, 3.1 - s * 0.5], [V3.add(xf(nk), V3.mul([0.4, 0, s + 0.4], k0)), 2.7 - s * 0.5, 2.9 - s * 0.5]], cAx, c, 1 + s * 0.06); const sw = p.walk ? Math.sin(p.f / 16 * T2) * 0.8 : 0; Li(at([2.6, -1.8, 1]), at([3.8 + sw, -2.4, -5.4]), 1.05, 0.85, c, 0.95); }
  if (L.collar) B.loft([[xf(at([-0.2, 0, 1.4])), 2.9, 3.9], [xf(at([-0.4, 0, 3.2])), 2.7, 3.2]], cAx, C3(L.collar)); if (L.shawl) { const c = C3(L.shawl); B.loft([[xf(at([0.2, 0, -5.4])), 4.2, 6.5], [xf(at([0.2, 0, -1])), 4, 6.3], [xf(at([0, 0, 2.4])), 2.6, 3.3]], cAx, c); }
}
const T2 = Math.PI * 2, mix3 = (a, b, t) => a + (b - a) * t;

// Ekrandaki 16 yönden biri. Oyun kare yönünü (dx, dy) açıya çevirir
const dirAng = (dx, dy) => Math.atan2(dx + dy, dx - dy), dir16 = a => ((Math.round(a / T2 * 16) % 16) + 16) % 16;
const angOf = p => p.ang !== undefined ? p.ang : p.dir < 0 ? Math.PI - 0.55 : 0.55;

function bakeBody(key, fn, opt = {}) {
  let s = Body.cache.get(key); if (s) { Body.cache.delete(key); Body.cache.set(key, s); return s; } while (Body.cache.size > 1900) Body.cache.delete(Body.cache.keys().next().value);
  const cv = document.createElement('canvas'); cv.width = Body.W; cv.height = Body.H; const g = cv.getContext('2d'); fn();
  const im = Body.finish(g, opt.flash ? (r, g2, b) => [r * 0.5 + 120, g2 * 0.4 + 60, b * 0.4 + 50] : opt.tone), d = im.data, w = Body.W; if (!opt.flash && Body.yuzBas) Body.yuzBas(d); if (opt.after) opt.after(); // yumuşak temas gölgesi
  const Z = Body.Z, rx = (opt.sh || 9) * Z * 1.15, ry = rx * 0.5; for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) { const e = x * x / (rx * rx) + y * y / (ry * ry); if (e > 1) continue; const p = ((Body.OY + y) * w + Body.OX + x) * 4; if (p >= 0 && p < d.length && d[p + 3] < 235) { d[p] = d[p + 1] = d[p + 2] = 0; d[p + 3] = Math.max(d[p + 3], e < 0.3 ? 165 : e < 0.62 ? 120 : 62); } }
  g.putImageData(im, 0, 0); s = { cv, w: Body.W, h: Body.H, ox: Body.OX, oy: Body.OY, den: Z }; Body.cache.set(key, s); return s;
}

drawPerson = (c, X, Y, L, p) => {
  const D = dir16(angOf(p)), f = p.walk ? Math.floor(p.adim !== undefined ? p.adim * 16 : p.t * (p.run ? 26 : p.sneak ? 14 : 20)) & 15 : Math.floor(p.t * 3) & 7, a = p.act ? Math.floor(clamp(p.q, 0, 0.999) * 16) : 0, fl = p.hurt && Math.floor(p.t * 14) % 2, rd = p.ready && !p.walk, id = L.key || (L.key = 'k' + (drawPerson.n = (drawPerson.n || 0) + 1));
  const s = bakeBody(`P${id}|${D}|${p.weapon || ''}|${p.armor || ''}|${p.walk ? 'w' : rd ? 'r' : 'i'}${p.run ? 'u' : ''}${p.sneak ? 's' : ''}${p.sit ? 't' : ''}${f}|${p.act || ''}${a}|${p.down ? 'd' : ''}${p.hurt ? 'h' : ''}${fl ? 'f' : ''}${p.stage || ''}`, () => buildHuman(L, { ...p, f, q: (a + 0.5) / 16, ready: rd, act: p.act, hurt: p.hurt && !p.down }, D / 16 * T2), { flash: fl, sh: p.down ? 13 : L.small ? 7 : 9 });
  Pix.put(c, s, X, Y, false, p.k);
};

// Suskun gövdesi: aynı motor, bozulmuş oranlar. Göz yok, boyun uzun, kollar dize iner, göğüs dikey yarılır
function buildSuskun(type, p, ang) {
  const B = Body; B.begin(ang); const T = p.f / 12 * T2, sn = Math.sin(T), cs = Math.cos(T), at = p.atk || 0, V = p.v || 0, sl = p.sleep, SK = C3(type === 'cigirtkan' ? '#c4a094' : ['#b9b2a2', '#aeab9d', '#b8a89a'][V % 3]), DK = C3('#6f675c'), RED = C3('#6e1c1e'), IN = C3('#2b0b0d'), TH = C3('#e6dcc4');
  const maw = (P, ax, h, open) => { B.ell(P, ax, [1.1, 0.7 + open, h], IN, 1.2); B.ell(V3.add(P, V3.mul(ax[0], 0.35)), ax, [0.95, Math.max(0.15, open * 0.62), h * 0.78], RED, 1 + sn * 0.12); for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) B.ell(V3.add(P, V3.add(V3.mul(ax[0], 0.9), V3.add(V3.mul(ax[1], s * (0.45 + open * 0.75) * (1 - Math.abs(i) * 0.2)), V3.mul(ax[2], i * h * 0.34)))), ax, [0.5, 0.55, 0.32], TH, 1.15); };
  const head = (c, tilt, s = 1) => { const a = [V3.nrm([1, 0, -tilt]), [0, 1, 0], V3.nrm([tilt, 0, 1])], o = v => V3.add(c, V3.add(V3.mul(a[0], v[0] * s), V3.add(V3.mul(a[1], v[1] * s), V3.mul(a[2], v[2] * s)))); B.ell(c, a, [3 * s, 2.5 * s, 4.1 * s], SK, 1.05); B.ell(o([0.8, 0, -2.6]), a, [1.9 * s, 1.6 * s, 2 * s], SK); for (const q of [-1, 1]) B.ell(o([2.5, q * 1, 0.5]), a, [0.6 * s, 0.75 * s, 0.6 * s], SK, 0.66); B.ell(o([2.7, 0, -1.4]), a, [0.4, 0.2, 1.7 * s], DK, 0.7); return o; };
  if (type === 'koro') { // birbirine kaynamış bedenler
    const br = sl ? 0.4 : 1.2; B.loft([[[0, 0, 3], 11, 13], [[0, 0, 14], 12.5 + sn * br * 0.5, 14], [[-1, 0, 27], 10.5, 11.5], [[-1, 0, 36], 6.5, 8]], B.AX, SK); for (let i = 0; i < 26; i++) { const a = hash(i, 3) * T2, u = 4 + hash(i, 5) * 28, r = 12.4 - Math.max(0, u - 14) * 0.24; B.ball([Math.cos(a) * r * 0.9, Math.sin(a) * r, u], 1.6 + hash(i, 8) * 2.2, hash(i, 9) > 0.6 ? C3('#8c5a52') : SK, 0.85 + hash(i, 4) * 0.2); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * T2 + 0.3, r = 13, wv = Math.sin(T + i * 1.7) * (sl ? 0.6 : 2.4), S0 = [Math.cos(a) * 9, Math.sin(a) * 10, 22 + (i % 3) * 3], tg = [Math.cos(a) * (r + 8 + at * 6), Math.sin(a) * (r + 7 + at * 5), Math.max(1.2, 5 + (i % 3) * 5 + wv + at * 9)], [el, h] = ik(S0, tg, 11, 11, [Math.cos(a), Math.sin(a), 1.2]); B.limb(S0, el, 2.1, 1.5, SK, 0.95); B.limb(el, h, 1.5, 1, SK, 0.95); for (const q of [-1, 0, 1]) B.limb(h, V3.add(h, [Math.cos(a + q * 0.4) * 2.6, Math.sin(a + q * 0.4) * 2.6, -1.4]), 0.5, 0.3, DK, 0.7); }
    head([3, -6, 39 + sn * br], 0.25); head([2, 6, 41 - sn * br], 0.1); head([-1, 0, 47 + cs * br], 0, 1.25); head([7, -9, 27], 0.5, 0.9); head([8, 8, 24 - sn * br], 0.4, 0.95); B.limb([-1, 0, 36], [-1, 0, 43], 2.6, 2, SK); maw([11.4, 0, 19], [[1, 0, 0.1], [0, 1, 0], [0, 0, 1]], 8.5, (sl ? 0.4 : 1 + Math.abs(cs)) + at * 2.6); maw([7.6, -8.8, 15], [V3.nrm([1, -0.9, 0]), V3.nrm([0.9, 1, 0]), [0, 0, 1]], 4, 0.6 + at); maw([7.6, 9, 13], [V3.nrm([1, 0.9, 0]), V3.nrm([-0.9, 1, 0]), [0, 0, 1]], 4, 0.6 + at);
    for (let i = 0; i < 14; i++) { const a = i / 14 * T2; B.box([Math.cos(a) * 12.4, Math.sin(a) * 14, 2 + hash(i, 6) * 2], B.AX, [1.4, 1.6, 2.2], C3(['#474a40', '#54403a', '#3f4a50'][i % 3])); } return;
  }
  const sm = type === 'cigirtkan', jon = type === 'jon', wk = p.walk, st = 6.4, lean = (sm ? 0.62 : 0.24) + at * 0.35 + (sl ? 0.25 : 0), yaw = wk ? cs * 0.16 : sn * 0.05 - at * 0.3, H = (sm ? 21 : 28) - (sl ? 14 : 0) - (wk ? Math.abs(cs) * 0.8 : 0), hip = [sl ? -2 : -0.8 + at * 2, wk ? sn * 0.8 : 0.4, H], rot = v => { const f = v[0] * Math.cos(lean) + v[2] * Math.sin(lean), u = -v[0] * Math.sin(lean) + v[2] * Math.cos(lean), s = v[1]; return [f * Math.cos(yaw) - s * Math.sin(yaw), f * Math.sin(yaw) + s * Math.cos(yaw), u]; }, up = v => V3.add(hip, rot(v)), ax = [rot([1, 0, 0]), rot([0, 1, 0]), rot([0, 0, 1])], ch = 15.5;
  for (const s of [1, -1]) { const c = Math.cos(T + (s > 0 ? 0 : Math.PI)), l = Math.sin(T + (s > 0 ? 0 : Math.PI)), ft = sl ? [6 + s, s * 3.6, 1.4] : wk ? [c * st, s * 2.5, 1.6 + Math.max(0, -l) * 3] : [s * -1.8 + at * (s < 0 ? 4 : -2), s * 3, 1.6], hj = V3.add(hip, [0, s * 2, -0.6]), [kn, an] = ik(hj, ft, 13.6, 13.6, [1, s * 0.35, 0.3]); B['bac' + s] = [hj, kn, an]; B.limb(hj, kn, 2.2, 1.5, SK, 0.92); B.ball(kn, 1.75, SK); B.limb(kn, an, 1.5, 0.95, SK, 0.92); B.limb(an, V3.add(an, [3.6, s * 0.6, -0.7]), 1.05, 0.6, SK, 0.82); if (jon || V % 3) B.limb(hj, V3.mix(hj, kn, jon ? 1 : 0.55 + hash(V, s) * 0.4), 2.7, 2.1, C3(jon ? '#3f3d3a' : ['', '#4d5348', '#5d4337'][V % 3])); }
  B.loft([[up([0, 0, -1]), 2.2, 3.1], [up([0, 0, 4]), 1.9, 2.5], [up([0.3, 0, 9]), 2.7, 3.9], [up([0.3, 0, ch - 1.5]), 3, 4.7], [up([0, 0, ch + 1]), 1.9, 3.4]], ax, SK); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) B.ell(up([2.1, s * 2.5, 6.6 + i * 2]), ax, [0.9, 1.5, 0.45], SK, 0.72); for (let i = 0; i < 6; i++) B.ball(up([-2.6 - (i > 2 ? 0.4 : 0), 0, 2 + i * 2.4]), 0.75, SK, 1.1);
  if (V % 2 && !jon) for (let i = 0; i <= 10; i++) B.ell(up([2.4 - Math.abs(i - 5) * 0.28, -4 + i * 0.8, ch - i * 1.1]), ax, [1.3, 0.8, 1.1], C3('#5d5444')); if (jon) { B.loft([[up([-0.2, 0, 1]), 2.9, 3.9], [up([0, 0, ch - 1]), 3.4, 5.1]], ax, C3('#46606a')); }
  maw(up([jon ? 3.5 : 3, 0, 9.4]), ax, 5, (sl ? 0.15 + Math.abs(sn) * 0.2 : 0.3 + Math.abs(cs) * 0.45) + at * 1.8);
  for (const s of [1, -1]) { const sh = up([0, s * 4.7, ch - 0.6]), w = Math.cos(T + (s > 0 ? Math.PI : 0)), tg = up(sl ? [5, s * 4, -2] : [3.4 + (wk ? w * 5 : sn * 0.7) + at * 13, s * (5.4 - at * 2.4), mix3(-7.5, 12, at) - (s < 0 ? 1.5 : 0)]), [el, h] = ik(sh, [tg[0], tg[1], Math.max(1.4, tg[2])], 12, 12.4, rot([-1, s * 0.5, -0.1])), d = V3.nrm(V3.sub(h, el)); B['kol' + s] = [sh, el, h]; B.ust = up; B.eks = ax; if (jon) B.limb(sh, V3.mix(sh, el, 0.9), 2.1, 1.8, C3('#46606a')); else B.ball(sh, 1.8, SK); B.limb(sh, el, 1.45, 1.1, SK); B.ball(el, 1.3, SK); B.limb(el, h, 1.15, 0.8, SK); for (let q = -1.5; q <= 1.5; q++) { const k = V3.add(h, V3.add(V3.mul(d, 2.6), [0.4, q * 0.8, 0])); B.limb(h, k, 0.6, 0.45, SK, 0.85); B.limb(k, V3.add(k, V3.add(V3.mul(d, 1.6), [0.7, q * 0.2, -0.2])), 0.42, 0.25, C3('#2f2621'), 1.1); } }
  const nl = sm ? 5 : 8.5, nk = up([0, 0, ch + 0.6]), hc = V3.add(nk, [(sm ? 4 : 2.6) + at * 1.5 + (sl ? 3 : 0), sn * (sl ? 0.2 : 0.8), nl - (sl ? 4 : 0)]); B.limb(nk, V3.add(hc, [-0.8, 0, -3]), 1.55, 1.25, SK, 0.9); if (sm) B.ball(V3.add(V3.mix(nk, hc, 0.4), [1.4, 0, 0]), 2.3 + at * 2.4 + Math.abs(cs) * 0.5, C3('#a8665c')); const o = (Body.kafa = hc, head)(hc, 0.12 + (sl ? 0.4 : 0) + sn * 0.05 - at * 0.3, sm ? 0.95 : 1.05); if (sm) { B.ball(o([2, 0, -3]), [1.2, 1, 0.8 + at * 1.6], IN, 1.2); } if (jon) { B.ell(o([-0.8, 0, 1.6]), B.AX, [3, 2.8, 3], C3('#5a4630')); }
}
// Türler aynı bedenden bozulur: oran, renk ve eklentiler değişir
const TUR = { kosucu: { z: 0.94, sx: [0.86, 0.8, 1.08], ton: [1.06, 0.86, 0.8] }, dev: { z: 1.34, sx: [1.5, 1.62, 0.94], ton: [0.86, 0.9, 0.8] }, tukuren: { z: 1, sx: [1.12, 1.1, 0.9], ton: [0.86, 1.02, 0.66] }, ana: { z: 1.12, sx: [1, 1, 1], ton: [1.12, 0.8, 0.86] } };
let buildTur = function(type, p, ang) {
  const T = TUR[type]; if (!T) return buildSuskun(type, p, ang); const B = Body, bg = B.begin, [a, b, h] = T.sx.map(v => v * T.z);
  B.begin = function (q) { bg.call(this, q); const w = this.view; this.view = ([f, r, u]) => w([f * a, r * b, u * h]); };
  try {
    buildSuskun(type === 'ana' ? 'koro' : 'suskun', p, ang); const sn = Math.sin(p.f / 12 * T2), at = p.atk || 0, RED = C3('#7a2320'), SK = C3('#b9b2a2');
    if (type === 'tukuren' && !p.sleep) { for (const s of [-1, 1]) B.ball([4.2, s * 2.6, 41], 2.6 + at * 2.6 + sn * 0.3, C3('#a5ad4e'), 1.05); B.ell([5.5, 0, 36], B.AX, [3, 4.4, 5], C3('#8f9a48'), 1); for (let i = 0; i < 6; i++) B.ball([5 + hash(i, 2) * 3, -3 + hash(i, 3) * 6, 33 + hash(i, 4) * 7], 0.9, C3('#d2d673'), 1.15); }
    if (type === 'dev' && !p.sleep) { for (let i = 0; i < 9; i++) B.ball([-1 + hash(i, 1) * 5, -6 + hash(i, 2) * 12, 29 + hash(i, 3) * 13], 2 + hash(i, 5) * 1.8, hash(i, 7) > 0.6 ? C3('#8c5a52') : SK, 0.85 + hash(i, 6) * 0.2); B.ell([3, -5, 44], B.AX, [2.4, 2, 3], SK, 0.95); B.ell([2, 5.4, 41], B.AX, [2.2, 2, 2.8], SK, 0.9); }
    if (type === 'kosucu' && !p.sleep) for (let i = 0; i < 5; i++) B.limb([-3, 0, 30 + i * 2.6], [-6.4, 0, 32 + i * 2.8], 0.7, 0.2, RED, 0.9);
    if (type === 'ana') for (let i = 0; i < 7; i++) { const g = i / 7 * T2, wv = Math.sin(p.f / 12 * T2 + i) * 2; B.limb([Math.cos(g) * 4, Math.sin(g) * 4, 48], [Math.cos(g) * (10 + at * 5), Math.sin(g) * (10 + at * 5), 56 + wv], 1.1, 0.5, RED, 1); B.ball([Math.cos(g) * (10 + at * 5), Math.sin(g) * (10 + at * 5), 56 + wv], 1.5, C3('#e2a54a'), 1.2); }
  } finally { B.begin = bg; }
}
drawSuskun = (c, X, Y, type, p) => {
  const big = type === 'koro' || type === 'ana', D = big ? 2 : dir16(angOf(p)), f = Math.floor(p.t * (p.walk ? (type === 'kosucu' ? 18 : 13) : p.sleep ? 3 : 6)) % 12, a = Math.ceil((p.atk || 0) * 5) / 5, fl = p.hurt && Math.floor(p.t * 14) % 2, v = big ? 0 : type === 'suskun' ? p.v || 0 : (p.v || 0) % 2, T = TUR[type];
  const s = bakeBody(`S${type}${v}|${D}|${p.walk ? 'w' : 'i'}${f}|${a}${p.sleep ? 'z' : ''}${fl ? 'f' : ''}`, () => buildTur(type, { ...p, f, atk: a, v }, D / 16 * T2), { flash: fl, sh: big ? 24 : type === 'dev' ? 16 : 9, tone: T && ((r, g, b) => [Math.min(255, r * T.ton[0]), Math.min(255, g * T.ton[1]), Math.min(255, b * T.ton[2])]) });
  Pix.put(c, s, X + (p.hurt ? Math.sin(p.t * 60) * 2 : 0), Y, false, p.k);
};
// ---------- HAYVANLAR ----------
function buildHayvan(type, p, ang) {
  const B = Body; B.begin(ang); const T = p.f / 12 * T2, sn = Math.sin(T), at = p.atk || 0, w = p.walk, H = { kurt: { u: 12, l: 9, r: 3.5, c: '#7d7a74', k: '#4a4845', b: '#a8a196' }, ayi: { u: 14, l: 11, r: 7.4, c: '#5d4433', k: '#38281e', b: '#80604a' }, geyik: { u: 19, l: 9.5, r: 3.9, c: '#a37a50', k: '#5a4230', b: '#d8c4a0' }, yarali: { u: 18, l: 14.5, r: 10, c: '#4a424c', k: '#2a262e', b: '#8d7a68' }, domuz: { u: 9.5, l: 9.5, r: 5.6, c: '#5b4a3f', k: '#2c241f', b: '#86705e' }, kopek: { u: 11, l: 7.6, r: 3, c: '#94704a', k: '#4a3626', b: '#c9b088' } }[type], C = C3(H.c), K = C3(H.k), L = C3(H.b), ay = type === 'ayi' || type === 'yarali', gy = type === 'geyik', bob = w ? Math.abs(sn) * 1.1 : sn * 0.25, u = H.u - (p.sleep ? H.u * 0.55 : 0) + bob, lg = at * (ay ? 5 : 4);
  for (const [f, s, o] of [[1, 1, 0], [1, -1, 0.5], [-1, 1, 0.5], [-1, -1, 0]]) { const c = Math.cos(T + o * T2), z = Math.max(0, -Math.sin(T + o * T2)), hx = f * H.l * 0.82 + lg * 0.4, hy = s * H.r * 0.62, ft = [hx + (w ? c * (ay ? 4.5 : 5.5) : f * 0.4), hy, 0.9 + (w ? z * 3.2 : 0)], hp = [hx, hy, u - 0.6], kn = V3.add(V3.mix(hp, ft, 0.5), [f > 0 ? 0.9 : -1.6, 0, 0.4]); B.limb(hp, kn, ay ? 3 : gy ? 1.6 : 1.7, ay ? 2.3 : 1, C, 0.86); B.limb(kn, ft, ay ? 2.3 : 1, ay ? 1.9 : 0.75, gy ? C : K, 0.84); B.ell(V3.add(ft, [0.8, 0, -0.1]), B.AX, [ay ? 2.4 : 1.3, ay ? 1.8 : 0.9, 0.8], K, 0.85); }
  B.loft([[[-H.l - 1.5, 0, u + 0.6], H.r * 0.55, H.r * 0.55], [[-H.l * 0.6, 0, u + 0.8], H.r * 0.95, H.r * 0.92], [[0, 0, u + 0.6], H.r * (gy ? 0.9 : 0.86), H.r * 0.86], [[H.l * 0.6 + lg * 0.4, 0, u + (ay ? 2.2 : 1)], H.r * 1.08, H.r], [[H.l + 1.4 + lg * 0.5, 0, u + 1.8], H.r * 0.62, H.r * 0.6]], [[0, 0, 1], [0, 1, 0], [1, 0, 0]], C); B.ell([0, 0, u - H.r * 0.55], B.AX, [H.l * 0.8, H.r * 0.55, H.r * 0.4], L, 0.9); if (!gy) for (let i = -3; i < 5; i++) B.ball([i * H.l / 4, 0, u + H.r * 0.95], ay ? 1.6 : 0.95, K, 0.95);
  const n0 = [H.l * 0.9 + lg * 0.5, 0, u + 1.8], hd = [H.l + (gy ? 5.4 : ay ? 7 : 5.8) + lg, sn * (w ? 0.2 : 0.7), u + (gy ? 9.5 + sn * 0.4 : ay ? 2.4 : 3.4) - at * 1.6]; B.limb(n0, hd, gy ? 2.4 : H.r * 0.72, gy ? 1.7 : H.r * 0.5, C); const h = v => V3.add(hd, v), q = type === 'yarali' ? 2 : ay ? 1.45 : type === 'domuz' ? 1.35 : 1; if (type === 'domuz') { for (let i = 0; i < 9; i++) B.limb([-7 + i * 2, 0, u + H.r * 0.8], [-8.4 + i * 2, 0, u + H.r * 1.35], 0.8, 0.3, K, 1.1); for (const s of [-1, 1]) { B.limb(h([5.4, s * 1.4, -2]), h([6.6, s * 2.4, 1]), 0.55, 0.2, C3('#efe6cf'), 1.25); } B.ell(h([7.4, 0, -1.4]), B.AX, [0.8, 1.4, 1.3], C3('#8a6458'), 1); } if (type === 'yarali') { for (const s of [-1, 0, 1]) B.limb(h([4.4, s * 1.3 + 0.6, 3.6]), h([5.4, s * 1.3 - 0.8, -0.2]), 0.42, 0.3, C3('#c58a78'), 1.2); for (let i = 0; i < 9; i++) B.ball([-9 + i * 2.4, (hash(i, 4) - 0.5) * 9, u + H.r * 0.98], 1.7, C3('#d9dde0'), 1); }
  B.ell(hd, B.AX, [2.7 * q, 2.2 * q, 2.2 * q], C, 1.05); B.limb(h([1.6 * q, 0, -0.4]), h([5 * q, 0, -1.2 * q]), 1.35 * q, 0.85 * q, ay ? L : C, 1); B.ball(h([5.6 * q, 0, -1 * q]), 0.65 * q, C3('#191513')); for (const s of [-1, 1]) { B.ball(h([1.9 * q, s * 1.5 * q, 0.6 * q]), 0.5, C3(gy ? '#1c1512' : '#d9b14a'), 1.3); if (ay) B.ball(h([-1.2, s * 2.2, 2.6]), 1.1, K); else B.limb(h([-0.8, s * 1.4, 1.6]), h([gy ? -1.8 : -0.9, s * (gy ? 3.4 : 1.9), gy ? 2.6 : 4.4]), 0.85, 0.25, K, 1); if (gy) { const a = h([0, s * 0.9, 2]), b = h([-1.6, s * 3.6, 6.6]), e = h([0.6, s * 5, 10.6]); B.limb(a, b, 0.6, 0.45, L, 0.95); B.limb(b, e, 0.45, 0.25, L, 1); B.limb(b, h([1.8, s * 3, 9]), 0.4, 0.2, L, 1); } }
  if (at > 0.2 && !gy) { B.limb(h([1.4 * q, 0, -1.6 * q]), h([4 * q, 0, -3.4 * q]), 0.9 * q, 0.5 * q, C3('#7a2320')); for (const s of [-1, 1]) B.ball(h([4.3 * q, s * 0.6, -1.9 * q]), 0.4, C3('#efe6cf'), 1.3); } if (ay) B.ball([-H.l - 2, 0, u + 2], 1.4, K); else B.limb([-H.l - 1.4, 0, u + 1.5], [-H.l - (gy ? 3 : 8), sn * 1.4, u - (gy ? 0.6 : 3 - at * 5)], gy ? 1 : 1.5, 0.6, gy ? L : K);
}
const hayvanK = (type, p, D, f, a, fl) => bakeBody(`H${type}|${D}|${p.walk ? 'w' : 'i'}${f}|${a}${p.sleep ? 'z' : ''}${fl ? 'f' : ''}`, () => buildHayvan(type, { ...p, f, atk: a }, D / 16 * T2), { flash: fl, sh: type === 'yarali' ? 20 : type === 'ayi' ? 15 : 11 });
function drawHayvan(c, X, Y, type, p) { const D = dir16(angOf(p)), f = Math.floor(p.t * (p.walk ? 15 : 4)) % 12, a = Math.ceil((p.atk || 0) * 5) / 5, fl = p.hurt && Math.floor(p.t * 14) % 2; Pix.put(c, hayvanK(type, p, D, f, a, fl), X + (p.hurt ? Math.sin(p.t * 60) * 2 : 0), Y, false, p.k); }
// Yerde yatan bedenler
let drawCorpse = function(c, X, Y, b, k) {
  const D = (hash(b.x, b.y, 4) * 16) | 0; if (b.hay) { const s = hayvanK(b.hay, { sleep: 1, t: 0 }, D, 0, 0, 0); return Pix.put(c, s, X, Y, false, k * 0.7); } if (b.mon) { const v = hash(b.x, b.y) * 6 | 0; const ty = typeof b.mon === 'string' ? b.mon === 'ana' ? 'koro' : b.mon : 'suskun', s = bakeBody(`C${ty}${v}|${D}`, () => {
    const bg = Body.begin, ox = Body.OX, oy = Body.OY; Body.begin = function (a) { bg.call(this, a); const w = this.view, o = w([ty === 'koro' ? -16 : -26, 0, 3]); this.view = ([f, r, u]) => w([u, r, f * 0.7]); this.OX = Math.round(ox + o[0] * Body.Z); this.OY = Math.round(oy - o[1] * Body.Z); };
    buildSuskun(TUR[ty] ? 'suskun' : ty, { f: 0, v, atk: 0 }, D / 16 * T2); Body.begin = bg; Body.dx = [ox, oy]; }, { sh: 13, after: () => { [Body.OX, Body.OY] = Body.dx; } }); return Pix.put(c, s, X, Y, false, k * 0.92); }
  drawPerson(c, X, Y, LOOKS[b.look] || LOOKS.yagmaci, { t: 0, down: 1, downSide: D & 1, ang: D / 16 * T2, k: k * 0.92 });
}
