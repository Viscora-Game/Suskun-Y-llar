'use strict';
// Arazi: zemin piksel piksel hesaplanır (doğal geçişler, titretme) ve parçalar halinde önbelleğe alınır.
// Dokulu nesneler (duvar, çatı, ağaç, araç, mobilya) de burada piksel olarak kurulur.

const NT = new Float32Array(65536); for (let i = 0; i < 65536; i++) NT[i] = hash(i & 255, i >> 8, 77);
function vnoise(x, y) {
  const X = Math.floor(x), Y = Math.floor(y); let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = (X & 255) | ((Y & 255) << 8), b = ((X + 1) & 255) | ((Y & 255) << 8), c = (X & 255) | (((Y + 1) & 255) << 8), d = ((X + 1) & 255) | (((Y + 1) & 255) << 8);
  return (NT[a] * (1 - u) + NT[b] * u) * (1 - v) + (NT[c] * (1 - u) + NT[d] * u) * v;
}
const fbm = (x, y) => vnoise(x, y) * 0.6 + vnoise(x * 2.3 + 17, y * 2.3 + 5) * 0.28 + vnoise(x * 5.1 + 3, y * 5.1 + 41) * 0.12;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const PAL = Object.fromEntries(Object.entries({
  grass: ['#3e4a2c', '#4a5833', '#586639', '#677340', '#788049', '#8c8b55'],
  forest: ['#2f3a26', '#39452b', '#434f30', '#4e5936', '#5d6039', '#6f6a40'],
  dirt: ['#54432f', '#625038', '#715d42', '#806a4b', '#8f7858', '#9d8765'],
  road: ['#3f4146', '#484a4f', '#515357', '#5a5c5f', '#646567', '#707070'],
  concrete: ['#5f625e', '#6b6e69', '#777a74', '#83857e', '#8f9088', '#9b9b92'],
  wood: ['#553d28', '#654a31', '#75573a', '#856545', '#947351', '#a3825e'],
  tile: ['#606a67', '#707b77', '#808b86', '#909a93', '#9fa8a0', '#aeb5ac'],
  field: ['#463721', '#54432a', '#635032', '#735e3b', '#846d46', '#968054'],
  ash: ['#24221f', '#2f2c28', '#3a3631', '#46413a', '#544d44', '#645b50'],
  carpet: ['#4a2525', '#572c2a', '#653431', '#713c37', '#7d4640', '#8a524a'],
  ray: ['#54432f', '#625038', '#715d42', '#806a4b', '#8f7858', '#9d8765'],
  water: ['#10262f', '#16343f', '#1d4450', '#285761', '#386c70', '#558782'],
  ford: ['#3a5452', '#466260', '#54706a', '#627c72', '#728878', '#879680'],
}).map(([k, v]) => [k, v.map(rgb)]));
const HARD = { ray: 1, wood: 1, tile: 1, concrete: 1, carpet: 1 };

const Ground = {
  S: 256, chunks: new Map(), map: null,
  reset(m) { this.chunks.clear(); this.map = m; },
  // Bir sanat pikselinin zemin rengi. Dönüş: out dizisine yazar
  pixel(m, px, py, out) {
    const ax = (px + 0.5) / 24, ay = (py + 0.5) / 12, tx = (ax + ay) / 2, ty = (ay - ax) / 2, ix = Math.round(tx), iy = Math.round(ty);
    if (!m.in(ix, iy)) { out[0] = 9; out[1] = 13; out[2] = 16; return; }
    let t = m.g[iy][ix]; const n1 = vnoise(tx * 1.9, ty * 1.9), n2 = vnoise(tx * 1.9 + 60, ty * 1.9 + 90), fine = vnoise(tx * 7, ty * 7);
    let edge = 0;
    if (!HARD[t]) {
      const jx = Math.round(tx + (n1 - 0.5) * 0.95 + (fine - 0.5) * 0.25), jy = Math.round(ty + (n2 - 0.5) * 0.95 + (fine - 0.5) * 0.25);
      if (m.in(jx, jy) && !HARD[m.g[jy][jx]]) t = m.g[jy][jx];
      if (t === 'water' || t === 'ford') { const kx = Math.round(tx + (n1 - 0.5) * 0.95 - 0.22), ky = Math.round(ty + (n2 - 0.5) * 0.95 - 0.22); if (m.in(kx, ky) && m.g[ky][kx] !== 'water' && m.g[ky][kx] !== 'ford') edge = 1; }
    }
    const d = BAYER[(px & 3) + ((py & 3) << 2)], r = hash(px, py, 3); let v, mul = 1, P = PAL[t];
    switch (t) {
      case 'ray': { const u = ((tx + 0.5) % 1 + 1) % 1, w = ((ty * 3) % 1 + 1) % 1, q = ((ty + 0.5) % 1 + 1) % 1, side = m.g[iy][ix - 1] === 'ray' ? 1 : 0, rail = side ? Math.abs(u - 0.72) : Math.abs(u - 0.28); v = 0.35 + fine * 0.4 + (r - 0.5) * 0.5; P = PAL.concrete; if (rail < 0.035) { out[0] = 128; out[1] = 104; out[2] = 86; return; } if (rail < 0.07) { out[0] = 58; out[1] = 48; out[2] = 42; return; } if (w < 0.42 && (side ? u < 0.93 : u > 0.07)) { P = PAL.wood; v = 0.12 + n1 * 0.25; } else mul = 0.72; break; }
      case 'grass': {
        const f = m.forest ? m.forest(tx, ty) : 0; if (f + d * 0.25 > 0.56) P = PAL.forest;
        v = fbm(tx * 0.33, ty * 0.33) * 0.75 + fine * 0.25; if (r > 0.965) v += 0.24; else if (r < 0.045) v -= 0.2;
        // ot sapları: dikey iki piksel
        if (hash(px, py >> 1, 9) > 0.975) v += 0.3; if (P === PAL.forest && hash(px >> 1, py, 21) > 0.985) { out[0] = 122; out[1] = 84; out[2] = 46; return; }
        if (P === PAL.grass && hash(px, py, 31) > 0.9988) { out[0] = 205; out[1] = 190; out[2] = 140; return; } break;
      }
      case 'dirt': v = fbm(tx * 0.8, ty * 0.8) * 0.7 + fine * 0.3; if (r > 0.985) v += 0.35; if (r < 0.02) v -= 0.3; break;
      case 'ash': v = fbm(tx * 0.7, ty * 0.7); if (r > 0.9985) { out[0] = 214; out[1] = 96; out[2] = 34; return; } if (r > 0.97) v += 0.2; break;
      case 'road': {
        v = 0.42 + (fbm(tx * 0.45, ty * 0.45) - 0.5) * 0.7 + (r - 0.5) * 0.22; const cr = Math.abs(vnoise(tx * 0.9 + 9, ty * 0.9) - 0.5), c2 = Math.abs(vnoise(tx * 2.1 + 40, ty * 2.1 + 7) - 0.5);
        if (cr < 0.012 || (c2 < 0.01 && n1 > 0.5)) v = -0.1; else if (cr < 0.024) v += 0.12;
        if (n1 > 0.78 && fine > 0.5) P = PAL.grass; // çatlaktan çıkan ot
        for (const L of m.lanes) { const a = L.v ? tx : ty, b = L.v ? ty : tx; if (b > L.a && b < L.b && Math.abs(a - L.c) < 0.055 && ((b * 0.5) % 1) < 0.55 && n2 > 0.32) { out[0] = 172; out[1] = 144; out[2] = 74; return; } }
        const pu = vnoise(tx * 0.55 + 120, ty * 0.55 + 33); if (pu > 0.8) { const q = pu > 0.83 ? 1 : 0; out[0] = 44 + q * 12; out[1] = 58 + q * 14; out[2] = 70 + q * 18; return; } break;
      }
      case 'concrete': { const u = ((tx + 0.5) % 1 + 1) % 1, w = ((ty + 0.5) % 1 + 1) % 1; v = 0.5 + (fbm(tx * 0.6, ty * 0.6) - 0.5) * 0.9 + (hash(ix, iy, 2) - 0.5) * 0.1 + (r - 0.5) * 0.1; if (u < 0.05 || w < 0.05) v -= 0.32; else if (u < 0.09 || w < 0.09) v += 0.1; if (Math.abs(vnoise(tx * 1.3, ty * 1.3 + 50) - 0.5) < 0.012) v -= 0.4; break; }
      case 'tile': { const u = ((tx * 2 + 1) % 1 + 1) % 1, w = ((ty * 2 + 1) % 1 + 1) % 1, a = Math.floor(tx * 2 + 1), b = Math.floor(ty * 2 + 1); v = 0.62 + ((a + b) & 1 ? 0.12 : -0.08) + (hash(a, b) - 0.5) * 0.12; if (u < 0.08 || w < 0.08) v = 0.22; const g = fbm(tx * 0.7, ty * 0.7); if (g > 0.6) v -= (g - 0.6) * 2; if (hash(a, b, 6) > 0.95) P = PAL.concrete; break; }
      case 'wood': { const a = Math.floor(ty * 4), w = ((ty * 4) % 1 + 1) % 1, s = tx * 0.5 + hash(a, 7) * 3, e = ((s % 1) + 1) % 1; v = 0.48 + (hash(a, Math.floor(s)) - 0.5) * 0.45 + (vnoise(tx * 2, ty * 26) - 0.5) * 0.35; if (w < 0.14 || e < 0.02) v = 0; break; }
      case 'carpet': { v = 0.5 + (fbm(tx, ty) - 0.5) * 0.6 + (r - 0.5) * 0.14; break; }
      case 'field': { const w = ((ty * 2) % 1 + 1) % 1; v = 0.3 + Math.abs(w - 0.5) * 0.9 + (fine - 0.5) * 0.35; if (w > 0.4 && w < 0.6 && hash(px, py >> 2, 5) > 0.93) { out[0] = 158; out[1] = 136; out[2] = 74; return; } break; }
      case 'water': case 'ford': { let u = 3; for (let q = 1; q < 4 && u === 3; q++) for (const [a, b] of [[q, 0], [-q, 0], [0, q], [0, -q]]) if (m.in(ix + a, iy + b) && m.g[iy + b][ix + a] !== 'water') { u = q - 1; break; } v = fbm(tx * 0.5, ty * 1.2) * 0.62 + (fine - 0.5) * 0.1 + 0.3 - u * 0.13; } if (edge) { P = PAL.dirt; v = 0.05 + fine * 0.2; } if (t === 'ford' && fine > 0.74) { P = PAL.concrete; v = 0.35 + r * 0.2; } break;
    }
    // duvar diplerinde yumuşak gölge
    const oc = (x, y) => { const X = Math.round(x), Y = Math.round(y); if (!m.in(X, Y)) return 0; const o = m.o[Y][X]; return o && OBJ[o.t].b && o.t !== 'fire' && o.t !== 'lamp' ? (OBJ[o.t].s ? 1 : 0.5) : 0; };
    const self = m.o[iy][ix]; if (!self || !OBJ[self.t].b) { const A = Math.max(oc(tx - 0.42, ty), oc(tx, ty - 0.42)), B = Math.max(oc(tx - 0.24, ty), oc(tx, ty - 0.24)); mul = 1 - A * 0.16 - B * 0.2 - (oc(tx + 0.2, ty) + oc(tx, ty + 0.2)) * 0.06; }
    const q = P[clamp(Math.floor(v * 6 + d * 1.1), 0, 5)]; { const y = (q[0] * 0.3 + q[1] * 0.55 + q[2] * 0.15) * 0.16; mul *= 0.9; out[0] = (q[0] * 0.84 + y) * mul; out[1] = (q[1] * 0.84 + y) * mul; out[2] = (q[2] * 0.84 + y) * mul * 1.03; }
  },
  job: null,
  // Bir parçanın üretimini en çok ms kadar ilerletir
  step(ms) {
    const j = this.job; if (!j) return true; const S = this.S, d = j.im.data, out = [0, 0, 0], t0 = performance.now();
    while (j.y < S) { for (let x = 0, i = j.y * S * 4; x < S; x++, i += 4) { this.pixel(this.map, j.cx * S + x, j.cy * S + j.y, out); d[i] = out[0]; d[i + 1] = out[1]; d[i + 2] = out[2]; d[i + 3] = 255; } j.y++; if (!(j.y & 1) && performance.now() - t0 > ms) return false; }
    const cv = document.createElement('canvas'); cv.width = cv.height = S; { const g = cv.getContext('2d'); g.putImageData(j.im, 0, 0); if (this.sus) this.sus(g, j.cx * S, j.cy * S); } if (this.chunks.size > 110) this.chunks.delete(this.chunks.keys().next().value); this.chunks.set(j.cx + '_' + j.cy, cv); this.job = null; return true;
  },
  empty(cx, cy) { const S = this.S, X = [cx * S, (cx + 1) * S], Y = [cy * S, (cy + 1) * S], T = []; for (const x of X) for (const y of Y) T.push([(x / 24 + y / 12) / 2, (y / 12 - x / 24) / 2]); const m = this.map; return T.every(t => t[0] < -1) || T.every(t => t[1] < -1) || T.every(t => t[0] > m.w + 1) || T.every(t => t[1] > m.h + 1); },
  draw(c, x0, y0, x1, y1, ms = 6) {
    const W = this.S * PS; c.imageSmoothingEnabled = false; const mx = (x0 + x1) / 2 / W - 0.5, my = (y0 + y1) / 2 / W - 0.5, miss = []; let seen = 0;
    for (let cy = Math.floor(y0 / W) - 1; cy <= Math.floor(y1 / W) + 1; cy++) for (let cx = Math.floor(x0 / W) - 1; cx <= Math.floor(x1 / W) + 1; cx++) {
      const id = cx + '_' + cy, k = this.chunks.get(id), on = (cx + 1) * W > x0 && cx * W < x1 && (cy + 1) * W > y0 && cy * W < y1;
      if (k) { if (on) c.drawImage(k, cx * W, cy * W, W + 0.9, W + 0.9); this.chunks.delete(id); this.chunks.set(id, k); } else if (!this.empty(cx, cy)) { miss.push([on ? 0 : 9, Math.hypot(cx - mx, cy - my), cx, cy]); if (on) seen = 1; }
    }
    if (!miss.length) return; miss.sort((a, b) => a[0] + a[1] - b[0] - b[1]); const [, , cx, cy] = miss[0], j = this.job;
    if (!j || (seen && !miss.some(q => !q[0] && q[2] === j.cx && q[3] === j.cy))) this.job = { cx, cy, y: 0, im: new ImageData(this.S, this.S) }; this.step(seen ? 14 : ms);
  },
  // Bölgeye varırken ekranı doldur
  warm(X, Y, w, h) { const W = this.S * PS; for (let cy = Math.floor((Y - h) / W); cy <= Math.floor((Y + h) / W); cy++) for (let cx = Math.floor((X - w) / W); cx <= Math.floor((X + w) / W); cx++) if (!this.chunks.has(cx + '_' + cy) && !this.empty(cx, cy)) { this.job = { cx, cy, y: 0, im: new ImageData(this.S, this.S) }; this.step(1e9); } },
  // Kalıcı iz (kan, is): dünya konumuna piksel serper
  stain(x, y, r, cols, n) {
    const p = iso(x, y), X = p.x / PS, Y = p.y / PS;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = Math.pow(Math.random(), 1.6) * r, px = Math.round(X + Math.cos(a) * q), py = Math.round(Y + Math.sin(a) * q * 0.5), c = this.chunks.get(Math.floor(px / 256) + '_' + Math.floor(py / 256)); if (!c) continue; const g = c.getContext('2d'); g.fillStyle = cols[i % cols.length]; const w = q < r * 0.5 ? 2 + (i % 2) : 1; g.fillRect(((px % 256) + 256) % 256, ((py % 256) + 256) % 256, w, Math.max(1, w - 1)); }
  },
};

// ---------- DOKULU KUTU ----------
// Sol yüz x ekseni, sağ yüz y ekseni boyunca. tex(yüz, i, j) => [renk, çarpan] ya da null
function ibox(g, fx, fy, z, h, tex, k, ox = 0, oy = 0) {
  const ax = Math.round(fx * 12), ay = ax / 2, bx = Math.round(fy * 12), by = bx / 2, put = (X, Y, t, m) => { if (!t) return; g.fillStyle = sh(t[0], k * m * t[1]); g.fillRect(X, Y, 1, 1); };
  const Wx = ox - ax - bx, Wy = oy - ay + by, Sx = ox + ax - bx, Sy = oy + ay + by;
  for (let i = 0; i < ax * 2; i++) for (let j = 0; j < h; j++) put(Wx + i, Math.floor(Wy + i / 2) - z - 1 - j, tex('L', i, j), 0.68);
  for (let i = 0; i < bx * 2; i++) for (let j = 0; j < h; j++) put(Sx + i, Math.floor(Sy - (i + 1) / 2) - z - 1 - j, tex('R', i, j), 0.92);
  const X0 = -ax - bx, Y0 = -ay - by;
  for (let py = Math.floor(Y0); py <= -Y0; py++) for (let px = X0; px < -X0; px++) { const dx = px + 0.5, dy = (py + 0.5) * 2, a = (dx + dy) / 2, b = (dy - dx) / 2; if (Math.abs(a) <= ax && Math.abs(b) <= bx) put(ox + px, Math.floor(oy + py) - z - h, tex('T', a + ax, b + bx), 1.12); }
}
const flat = (c, r = 0.1) => (f, i, j) => [c, 1 + (hash(i, j, 5) - 0.5) * r];

const WTEX = {
  tugla: (c, v) => (f, i, j) => { if (f === 'T') return [c, 0.66 + (hash(i | 0, j | 0) - 0.5) * 0.08]; const r = j >> 2; if (j < 3) return ['#6d6a62', 0.8 + hash(i >> 2, 1) * 0.2]; if (j > 55) return [c, 1.25]; if ((j & 3) === 3 || (i + (r & 1) * 4) % 8 === 7) return [c, 0.6]; const n = hash((i + (r & 1) * 4) >> 3, r, v); return n > 0.96 ? ['#4a4640', 0.9] : [c, 0.86 + n * 0.3]; },
  siva: (c, v) => (f, i, j) => { if (f === 'T') return [c, 0.66]; const p = vnoise(i * 0.13 + v * 11 + (f === 'R' ? 50 : 0), j * 0.13 + v * 3); if (p > 0.72) { const r = j >> 2; return (j & 3) === 3 || (i + (r & 1) * 4) % 8 === 7 ? ['#5a4438', 0.8] : ['#8a5a45', 0.85 + hash(i >> 3, r, v) * 0.25]; } if (p > 0.695) return [c, 1.25]; if (j < 9) return [c, 0.72 + j * 0.02 + (hash(i, j, v) > 0.8 ? -0.08 : 0)]; if (j > 55) return [c, 1.22]; return [c, 0.97 + (vnoise(i * 0.4, j * 0.05 + v) - 0.5) * 0.18 + (hash(i, j, v) - 0.5) * 0.05]; },
  ahsap: (c, v) => (f, i, j) => { if (f === 'T') return [c, 0.66]; const p = i / 6 | 0; if (i % 6 === 0) return [c, 0.5]; if (j > 55 || (j > 19 && j < 22)) return [c, 1.12 + hash(i, 3) * 0.08]; if ((j === 52 || j === 5) && i % 6 === 3) return ['#2c241c', 1]; return [c, 0.84 + hash(p, v, f === 'L' ? 1 : 2) * 0.26 + (vnoise(i * 0.9, j * 0.12 + p * 9) - 0.5) * 0.22]; },
  beton: (c, v) => (f, i, j) => { if (f === 'T') return [c, 0.7]; if (j === 21 || i === 0) return [c, 0.62]; if (j > 55) return [c, 1.18]; const st = vnoise(i * 0.5 + v * 7, 1.5); if (st > 0.72 && j > 12) return ['#6b5038', 0.8 + (j / 44) * 0.3]; return [c, 0.92 + (vnoise(i * 0.2 + v, j * 0.2) - 0.5) * 0.28 + (hash(i, j, v) - 0.5) * 0.06]; },
  yanik: (c, v) => (f, i, j) => { const top = 26 + vnoise(i * 0.18 + v * 5 + (f === 'R' ? 30 : 0), v) * 26; if (f === 'T' || j > top) return null; return ['#3a332d', 0.75 + hash(i / 6 | 0, v) * 0.35 + (hash(i, j) > 0.985 ? 2 : 0) + (j > top - 3 ? -0.3 : 0)]; },
};
const wtex = (o, v) => (WTEX[o.st] || WTEX.siva)(o.c || '#77736b', v);

// ---------- NESNELER (yerel piksel) ----------
const P2 = g => (x, y, w, h, c, k) => { g.fillStyle = sh(c, k); g.fillRect(Math.round(x), Math.round(y), w, h); };
function shade(g, rx, ry, a = 0.34, ox = 0, oy = 0) { g.fillStyle = `rgba(0,0,0,${a})`; for (let y = -ry; y <= ry; y++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - y * y / (ry * ry + 0.5))) * rx); g.fillRect(ox - w, oy + y, w * 2, 1); } }
const plank = (c, n = 4) => (f, i, j) => f === 'T' ? [c, (j | 0) % n === 0 ? 0.62 : 1 + (hash(j / n | 0, 3) - 0.5) * 0.24] : [c, j % n === 0 ? 0.6 : 0.95 + (hash(j / n | 0, f === 'L' ? 1 : 2) - 0.5) * 0.2];
const disc = (g, X, Y, r, fn) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const q = x * x + y * y; if (q <= r * r - (hash(x + X, y + Y, 4) * r * 0.9)) { const t = fn(x / r, y / r); if (t) { g.fillStyle = t; g.fillRect(X + x, Y + y, 1, 1); } } } };

const NAT = {
  wall(g, o, v, k, f, low) { ibox(g, 1, 1, 0, low ? 7 : 58, low ? (F_, i, j) => F_ === 'T' ? ['#23272a', 0.9] : j > 5 ? [o.c || '#777', 1.2] : wtex(o, v)(F_, i, j) : wtex(o, v), k); if (!low && v % 7 === 3 && o.st !== 'yanik') { for (let i = 0; i < 26; i++) { const x = -22 + hash(i, v) * 16, y = -hash(v, i) * 30; g.fillStyle = sh(i % 3 ? '#4d5c34' : '#66733f', k); g.fillRect(x | 0, (y + (x + 24) / 2) | 0, 2, 2); } } if (!low && v === 5 && o.st !== 'yanik') { const p = P2(g); for (let i = 0; i < 10; i++) for (let j = 0; j < 13; j++) p(7 + i, 12 - (7 + i) / 2 - 24 + j - 4, 1, 1, j === 0 || i === 0 ? '#8c8468' : (j % 3 === 1 && i > 1 && i < 8) ? '#5a4a3a' : '#c4b78f', k * 0.9); } },
  window(g, o, v, k, f, low) { const w = wtex(o, v); if (low) return NAT.wall(g, o, 0, k, f, 1); const boards = v % 3 === 0; ibox(g, 1, 1, 0, 58, (F_, i, j) => { if (F_ === 'T' || i < 4 || i > 19 || j < 21 || j > 47) return w(F_, i, j); if (i < 6 || i > 17 || j < 23 || j > 45) return ['#4a3c2e', 1.1]; if (boards && ((j + (i >> 2)) % 7 < 4)) return ['#7a5f40', 0.8 + hash(j / 7 | 0, v) * 0.35]; if (i === 11 || i === 12 || j === 34) return ['#4a3c2e', 1]; if (vnoise(i * 0.35 + v * 9, j * 0.35) > 0.62) return ['#0f1417', 1]; return (i + j) % 11 < 2 ? ['#a9c3c6', 0.95] : ['#3d5860', 0.9 + (j - 21) * 0.012]; }, k); },
  palisade(g, o, v, k, f, low) { for (const [x, i] of [[-13, 0], [-5, 1], [3, 2], [11, 3]]) { const h = (low ? 10 : 50) + (hash(v, i) * 7 | 0), y = 2 + ((i % 2) * 2); for (let b = 0; b < 7; b++) for (let j = 0; j < h + 4; j++) { const tip = j - h; if (tip > 0 && Math.abs(b - 3) > 3 - tip) continue; g.fillStyle = sh('#745a3e', k * ([0.55, 0.72, 0.9, 1.05, 1.12, 1, 0.8][b] + (vnoise(b * 0.8 + i * 5, j * 0.18 + v) - 0.5) * 0.3)); g.fillRect(x + b - 2, y - j, 1, 1); } if (!low) { g.fillStyle = sh('#a08a62', k * 0.8); g.fillRect(x - 2, y - 16, 7, 2); g.fillRect(x - 2, y - 38, 7, 2); } } },
  fence(g, o, v, k) { const p = P2(g); p(-1, -16, 3, 18, '#745c40', k); p(1, -16, 1, 18, '#745c40', k * 1.3); for (const h of [-13, -7]) for (let i = -12; i < 12; i++) p(o.r ? i : -i, h + i / 2, 1, 2, '#866b4b', k * (0.85 + hash(i >> 2, v) * 0.3)); },
  door(g, o, v, k, f, low) { ibox(g, 1, 0.35, 0, low ? 8 : 52, (F_, i, j) => F_ === 'T' ? ['#4d4034', 1] : j > 17 && j < 21 ? ['#5b6163', 1] : i % 6 === 0 ? ['#7a4a34', 0.6] : i === 19 && j > 21 && j < 25 ? ['#d8b86a', 1.2] : ['#7a4a34', 0.9 + hash(i / 6 | 0, v) * 0.2], k); },
  tree(g, o, v, k, f) {
    const s = [0, 1, 1, 0, -1, -1][f], kind = v % 7; shade(g, 18, 8); const p = P2(g);
    if (kind === 6) { const br = (x, y, a, l, w) => { for (let i = 0; i < l; i++) { x += Math.cos(a); y += Math.sin(a); p(x + (y < -40 ? s : 0), y, w, w, '#5a5048', k * (0.75 + (i % 3) * 0.12)); } if (w > 1 || l > 9) { br(x, y, a - 0.5, l * 0.62, Math.max(1, w - 1)); br(x, y, a + 0.42, l * 0.58, Math.max(1, w - 1)); } }; br(-1, 0, -1.6, 36, 5); return; }
    if (kind >= 4) { // yapraklı
      for (let y = 0; y < 44; y++) { const w = 7 - (y > 18 ? 2 : y > 4 ? 1 : 0); for (let i = 0; i < w; i++) p(i - w / 2, -y, 1, 1, '#5d4a37', k * (0.6 + i / w * 0.6 + (hash(i, y) - 0.5) * 0.25)); }
      const pal = v === 4 ? ['#3b4426', '#4d5730', '#626a3a', '#7c7f48'] : ['#57401f', '#74562a', '#936d33', '#b28a45']; const B = [[-17, -46, 13], [16, -45, 13], [-8, -61, 16], [10, -64, 15], [0, -47, 16], [1, -78, 13]];
      for (const [x, y, r] of B) disc(g, x + s, y, r, (a, b) => { const q = 0.5 + (a * 0.35 - b * 0.55) + (hash(a * 50 | 0, b * 50 | 0, v) - 0.5) * 0.55; return hash(a * 40 | 0, b * 40 | 0, 8) > 0.965 ? null : sh(pal[clamp(q * 4 | 0, 0, 3)], k); }); return;
    }
    const H = 92 + v * 9, pal = ['#26342a', '#30422f', '#3e5237', '#516341', '#667449']; p(-2, -9, 2, 10, '#4a392b', k * 0.7); p(0, -9, 2, 10, '#5d4836', k);
    for (let j = 7; j < H; j++) { const t = (j - 7) / (H - 7), layer = (j - 7) / 13 % 1, w = Math.max(0.5, (1 - t) * 22 * (1.18 - layer * 0.55)) + hash(j, v) * 1.5, off = Math.round(s * t * 1.3); for (let x = -Math.floor(w); x <= w; x++) { const e = x / (w + 0.1); let q = 0.42 + e * 0.32 - (1 - layer) * 0.26 + (hash(x, j, v) - 0.5) * 0.42 + 0.1; if (layer < 0.12) q -= 0.25; if (Math.abs(e) > 0.86 && hash(x, j, 2) > 0.5) continue; p(x + off, -j, 1, 1, pal[clamp(q * 5 | 0, 0, 4)], k); } }
  },
  bush(g, o, v, k) { shade(g, 9, 4, 0.25); const pal = v % 3 ? ['#34402a', '#465434', '#5a673e', '#74794a'] : ['#4a3a22', '#66502c', '#836838', '#a08448']; for (const [x, y, r] of [[-5, -4, 6], [5, -4, 6], [0, -8, 7]]) disc(g, x, y, r, (a, b) => sh(pal[clamp((0.5 + a * 0.3 - b * 0.5 + (hash(a * 30 | 0, b * 30 | 0, v) - 0.5) * 0.6) * 4 | 0, 0, 3)], k)); if (v % 3 === 1) for (let i = 0; i < 5; i++) { g.fillStyle = sh('#a8432f', k); g.fillRect(-7 + i * 3, -5 - (i * 5) % 8, 2, 2); } },
  reed(g, o, v, k, f) { const p = P2(g), s = [0, 1, 1, 0, -1, -1][f]; for (let i = 0; i < 13; i++) { const x = -13 + i * 2 + hash(i, v) * 2, h = 9 + hash(v, i) * 13; for (let j = 0; j < h; j++) p(x + (j > h * 0.6 ? s : 0), -j + (i % 3) * 2, 1, 1, i % 3 ? '#7d7a45' : '#93894f', k * (0.65 + j / h * 0.5)); if (i % 4 === 0 && o.wet) p(x + s - 1, -h - 1, 2, 5, '#6a452c', k); } },
  rock(g, o, v, k) { shade(g, 18, 8); const R = [[0, -8, 15], [-9, -4, 9], [9, -4, 10], [2, -17, 10 + v % 3 * 3]]; for (const [x, y, r] of R) disc(g, x, y, r, (a, b) => { const q = 0.5 + a * 0.4 - b * 0.55 + (vnoise(a * 4 + x, b * 4 + v) - 0.5) * 0.7; return sh(['#3c403f', '#4e5250', '#646762', '#7b7c74', '#929086'][clamp(q * 5 | 0, 0, 4)], k); }); },
  stump(g, o, v, k) { shade(g, 9, 4); ibox(g, 0.42, 0.42, 0, 7, (f, i, j) => f === 'T' ? ['#b0915f', (Math.hypot(i - 5, j - 5) | 0) % 2 ? 0.8 : 1] : ['#5d4a37', 0.8 + hash(i, 2) * 0.35], k); },
  log(g, o, v, k) { shade(g, 20, 6); ibox(g, 1.3, 0.3, 0, 8, (f, i, j) => f === 'R' ? ['#b0915f', (i + j) % 3 ? 1 : 0.75] : ['#5d4a37', 0.75 + vnoise(i * 0.15, j * 0.8) * 0.5], k); },
  crate(g, o, v, k) { shade(g, 17, 8, 0.25); ibox(g, 0.62, 0.62, 0, 16, (f, i, j) => { const e = 14; if (f === 'T') return i < 2 || j < 2 || i > e - 1 || j > e - 1 ? ['#a5814f', 1.05] : ['#8a6a40', (j | 0) % 4 === 0 ? 0.65 : 1]; if (i < 2 || i > 11 || j < 2 || j > 13) return ['#a07b4a', 1.05]; if (Math.abs(i * 0.92 - j + 1) < 1.3) return ['#a07b4a', 0.98]; return ['#7a5c37', j % 4 === 0 ? 0.6 : 0.85 + hash(j >> 2, v) * 0.25]; }, k); },
  shelf(g, o, v, k) { shade(g, 20, 9, 0.25); const cols = ['#a0553a', '#5d7f7c', '#b59a55', '#7d6a8a', '#c4bda6', '#6b7f4a']; ibox(g, 0.94, 0.42, 0, 44, (f, i, j) => { if (f !== 'L') return ['#6d6a5e', 0.95 + (hash(i | 0, j | 0) - 0.5) * 0.1]; const row = j % 11; if (row < 2 || i < 1 || i > 20) return ['#8a8674', 1.35]; const it = i / 3 | 0, r = j / 11 | 0, q = hash(it + v * 7, r, 3); if (q > 0.42 && row < 3 + q * 7) return [cols[(q * 97 | 0) % 6], 1.5 + (i % 3 === 0 ? -0.4 : 0)]; return ['#2c2a26', 1]; }, k); },
  books(g, o, v, k) { NAT.shelf(g, o, v + 20, k); },
  locker(g, o, v, k) { shade(g, 15, 7, 0.25); ibox(g, 0.58, 0.58, 0, 44, (f, i, j) => { if (f === 'T') return ['#6b7d84', 1]; if (i === 0 || j < 2 || i === 6) return ['#4a5a61', 0.7]; if (j > 25 && j < 31 && j % 2 && i !== 6) return ['#39464c', 0.8]; if (i === 9 && j > 15 && j < 19) return ['#d5cdb5', 1.1]; if (vnoise(i * 0.3 + v * 5, j * 0.2) > 0.74) return ['#7d5236', 0.95]; return ['#65787f', 0.95 + (hash(i, j) - 0.5) * 0.08]; }, k); },
  table(g, o, v, k) { for (const [x, y] of [[-15, 0], [15, 0], [0, 7]]) { const p = P2(g); p(x - 1, y - 10, 2, 11, '#4a3828', k); } ibox(g, 0.92, 0.7, 9, 3, plank('#8d6c4a'), k); const p = P2(g); if (o.note) { p(-4, -16, 8, 4, '#e8dfc4', k * 1.1); p(-2, -15, 5, 1, '#8b7f66', k); } else if (v % 2) { p(-7, -17, 4, 4, '#7f9aa0', k); p(3, -15, 6, 2, '#c4bda6', k); } else { p(2, -18, 2, 6, '#5a7a55', k); } },
  bed(g, o, v, k) { shade(g, 21, 10, 0.25); ibox(g, 0.95, 0.62, 0, 6, flat('#5e4833'), k); ibox(g, 0.9, 0.58, 6, 4, (f, i, j) => f === 'T' && i < 6 ? ['#d8d0ba', 1.1] : i > 7 || f === 'R' ? [['#6b4038', '#4a5a66', '#5f6a44'][v % 3], 0.95 + ((i + j | 0) % 5 === 0 ? 0.2 : 0)] : ['#a59d88', 1], k); },
  sofa(g, o, v, k) { shade(g, 20, 9, 0.25); const c = ['#6a4a3c', '#4c5a58', '#6a6244'][v % 3]; ibox(g, 0.95, 0.62, 0, 9, (f, i, j) => [c, f === 'T' ? (Math.abs(i - 11) < 1 ? 0.6 : 1) : j < 2 ? 0.5 : 0.95 + hash(i, j) * 0.08], k); ibox(g, 0.95, 0.14, 0, 19, flat(c), k, 6, -3); },
  stove(g, o, v, k) { ibox(g, 0.6, 0.6, 0, 22, (f, i, j) => f === 'T' ? (Math.hypot((i % 7) - 3.5, (j % 7) - 3.5) < 2.4 ? ['#1c1e1f', 1] : ['#a8a79c', 1]) : j > 4 && j < 13 && i > 2 && i < 12 ? ['#23282a', 1] : ['#b9b7aa', vnoise(i * 0.3, j * 0.3 + v) > 0.7 ? 0.6 : 1], k); },
  fridge(g, o, v, k) { ibox(g, 0.58, 0.58, 0, 42, (f, i, j) => f === 'L' && j === 23 ? ['#6d7270', 0.7] : f === 'L' && i === 11 && (j > 26 || (j > 13 && j < 21)) ? ['#5c6264', 1] : vnoise(i * 0.25 + v, j * 0.16) > 0.73 ? ['#8a6a4a', 1] : ['#c6c8bd', 1], k); },
  bench(g, o, v, k) { shade(g, 20, 9, 0.25); ibox(g, 0.94, 0.64, 0, 12, plank('#735637'), k); const p = P2(g); p(-10, -21, 9, 5, '#79868a', k); p(-12, -23, 5, 2, '#94a1a4', k); p(4, -20, 9, 2, '#9b3d30', k); p(3, -17, 3, 3, '#c9c1aa', k); p(9, -15, 4, 1, '#c9c1aa', k); },
  car(g, o, v, k) {
    const X = 12, Y = 6, c = ['#8a4a3c', '#55707c', '#8a8058', '#6a6e6c', '#4f6652', '#9a6a3c', '#5b4e60'][v]; shade(g, 38, 16, 0.4, X, Y + 1); const p = P2(g);
    for (const [x, y] of [[-20, 4], [6, 17], [27, 6]]) disc(g, X + x, Y + y - 4, 5, (a, b) => sh(Math.hypot(a, b) < 0.45 ? '#77756c' : '#17181a', k));
    ibox(g, 1.72, 0.76, 3, 10, (f, i, j) => { const r = vnoise(i * 0.16 + v * 5, j * 0.22 + (f === 'T' ? 9 : 0)) > 0.66; if (f === 'R' && j > 4 && j < 8 && (i < 4 || i > 13)) return ['#e0d9b0', 1]; if (f === 'R' && j > 3 && j < 8) return ['#2b2d2e', 1]; if (f === 'L' && (i === 13 || i === 27) && j > 1) return [c, 0.55]; return r ? ['#7a4a2c', 0.95] : [c, j < 2 && f !== 'T' ? 0.7 : 1]; }, k, X, Y);
    ibox(g, 0.98, 0.66, 13, 8, (f, i, j) => { if (f === 'T') return [c, vnoise(i * 0.2 + v, j * 0.2) > 0.7 ? 0.7 : 1.05]; if (i < 1 || i % 11 === 0 || j < 1) return [c, 0.7]; return vnoise(i * 0.4 + v * 3, j * 0.4) > 0.64 ? ['#0f1315', 1] : (i + j) % 9 < 2 ? ['#9fb8bb', 1.1] : ['#3a5158', 1.1]; }, k, X - 5, Y - 2);
    if (v % 3 === 0) for (let i = 0; i < 16; i++) p(X - 26 + hash(i, v) * 44, Y - 2 - hash(v, i) * 14, 2, 2, i % 2 ? '#566338' : '#6c7844', k);
  },
  bus(g, o, v, k) { const X = 24, Y = 12; shade(g, 62, 24, 0.4, X, Y); for (const [x, y] of [[-40, -4], [-14, 9], [14, 22], [40, 12]]) disc(g, X + x, Y + y - 4, 6, (a, b) => sh(Math.hypot(a, b) < 0.45 ? '#77756c' : '#17181a', k)); ibox(g, 2.9, 0.9, 4, 34, (f, i, j) => { const rust = vnoise(i * 0.1, j * 0.14 + (f === 'T' ? 7 : 0)) > 0.66; if (f !== 'T' && j > 15 && j < 28) { if (i % 11 < 2) return ['#a8863c', 0.8]; return vnoise(i * 0.3, j * 0.3) > 0.62 ? ['#0f1315', 1] : (i + j) % 13 < 3 ? ['#a9c3c6', 1] : ['#38505a', 1.1]; } if (f === 'L' && i > 52 && i < 63) return j < 28 ? ['#14181a', 1] : ['#a8863c', 0.8]; if (j > 9 && j < 12 && f !== 'T') return ['#5c3a2a', 1]; return rust ? ['#7a4a2c', 0.95] : ['#b8923f', 1]; }, k, X, Y); },
  roof(g, o, v, k) { const c = o.c; for (let py = -12; py < 12; py++) for (let px = -24; px < 24; px++) { const dx = px + 0.5, dy = (py + 0.5) * 2, a = (dx + dy) / 2 + 12, b = (dy - dx) / 2 + 12; if (a < -0.3 || b < -0.3 || a > 24.3 || b > 24.3) continue; let m = 1; const A = Math.floor(a), B = Math.floor(b); if (o.st === 'beton' || o.st === 'siva') { m = 0.8 + (vnoise(A * 0.2 + v * 6, B * 0.2) - 0.5) * 0.3; if (A % 24 === 0 || B % 24 === 0) m = 0.6; if (vnoise(A * 0.3 + v * 13, B * 0.3 + 4) > 0.8) { g.fillStyle = sh('#55633a', k); g.fillRect(px, py - 44, 1, 1); continue; } } else { const r = B >> 2, s = (A + (r & 1) * 3) % 6; m = 0.78 + hash((A + (r & 1) * 3) / 6 | 0, r, v) * 0.3; if (B % 4 === 0) m *= 0.62; else if (s < 1) m *= 0.75; if (hash((A + (r & 1) * 3) / 6 | 0, r, v + 9) > 0.965) { g.fillStyle = sh('#1b1a18', k); g.fillRect(px, py - 44, 1, 1); continue; } } g.fillStyle = sh(c, k * m); g.fillRect(px, py - 44, 1, 1); } },
  grave(g, o, v, k) { shade(g, 12, 5, 0.3); if (v % 2) { const p = P2(g); p(-1, -20, 3, 21, '#77603f', k); p(-6, -15, 13, 3, '#77603f', k * 1.1); p(0, -20, 1, 20, '#96794f', k); } else ibox(g, 0.42, 0.14, 0, 16, (f, i, j) => j > 13 && f !== 'T' && (i < 2 || i > 7) ? null : j > 5 && j < 12 && j % 3 === 0 && i > 2 && i < 8 ? ['#50534f', 1] : ['#8b8c84', 0.9 + hash(i | 0, j | 0, v) * 0.2], k); },
  candle(g, o, v, k, f) { const p = P2(g); for (let i = 0; i < 5; i++) { const x = -9 + i * 4, y = -(i % 2) * 3 + 2, h = 4 + hash(i, v) * 7; p(x, y - h, 2, h, '#d9ceac', k); p(x, y - h - 3 - (f + i) % 2, 2, 3, '#ffcf6a', 1.3); p(x, y - h - 1, 1, 1, '#fff2c0', 1.4); } },
  altar(g, o, v, k) { shade(g, 22, 10, 0.3); ibox(g, 0.95, 0.6, 0, 17, (f, i, j) => f === 'T' ? ['#8c3a36', (i | 0) % 6 === 0 ? 0.8 : 1] : j > 9 ? ['#8c3a36', j === 10 ? 1.3 : 0.95] : ['#8b8c84', 0.9], k); const p = P2(g); p(-1, -38, 3, 18, '#c9a65a', k); p(-6, -33, 13, 3, '#c9a65a', k); },
  pew(g, o, v, k) { ibox(g, 0.98, 0.3, 0, 8, plank('#6b4d33'), k); ibox(g, 0.98, 0.08, 0, 17, plank('#7a5a3c'), k, 3, -2); },
  pole(g, o, v, k) { shade(g, 6, 3); const p = P2(g); for (let j = 0; j < 128; j++) p(-2, -j, 4, 1, '#5f4b38', k * (0.85 + hash(j >> 2, v) * 0.25)); p(1, -128, 1, 128, '#8a7052', k); for (let i = -13; i < 14; i++) p(i, -118 + i / 2, 1, 3, '#5f4b38', k); for (const i of [-12, -5, 6, 12]) p(i, -122 + i / 2, 2, 4, '#9fb0a8', k); },
  sign(g, o, v, k) { const p = P2(g); p(-1, -34, 2, 35, '#63503a', k); p(-15, -40, 30, 13, '#86694a', k); p(-15, -40, 30, 1, '#b08f65', k); p(-15, -28, 30, 1, '#4e3b28', k); for (let i = 0; i < 5; i++) p(-12 + i * 5, -36, 3, 2, '#e6dcc0', k); p(-11, -32, 16, 1, '#e6dcc0', k * 0.8); },
  radio(g, o, v, k, f) { ibox(g, 0.95, 0.6, 0, 34, (F_, i, j) => { if (F_ === 'L' && j > 13 && j < 23 && i > 2 && i < 13) { const w = 18 + Math.sin(i * 0.9 + f * 1.05) * 3; return Math.abs(j - w) < 1 ? ['#8ff0c0', 2] : ['#12302a', 1.6]; } if (F_ === 'L' && j > 4 && j < 11 && i > 2 && i < 21 && i % 3 && j % 3) return [(i * j + f) % 7 === 0 ? '#e0603a' : '#aeb3a8', 1.4]; if (F_ === 'L' && Math.hypot(i - 17, j - 18) < 3.4) return ['#c9c1aa', 1.4]; return ['#55625f', 1]; }, k); },
  tower(g, o, v, k, f) { shade(g, 26, 12); const p = P2(g), H = 160, W = j => 20 * (1 - j / H) + 2; for (let j = 0; j < H; j++) { const w = W(j); p(-w, -j + 5, 2, 1, '#77807e', k * 0.8); p(w, -j + 5, 2, 1, '#98a19d', k); p(0, -j + 10 * (1 - j / H), 2, 1, '#868f8c', k); const s = 22, q = (j % s) / s; p(-w + q * w, -j + 6, 1, 1, '#6b7472', k); p(w - q * w, -j + 6, 1, 1, '#6b7472', k); if (j % s === 0) for (let x = -w; x < w; x++) p(x, -j + 6, 1, 1, '#6b7472', k); } p(-1, -H - 10, 3, 16, '#98a19d', k); if (f % 6 < 3) { p(-2, -H - 13, 5, 4, '#ff5a3c', 1.5); } },
  beam(g, o, v, k) { shade(g, 18, 7, 0.4); const p = P2(g); for (let i = 0; i < 4; i++) { const a = hash(i, v) * 3; for (let j = 0; j < 26; j++) p(-13 + j * Math.cos(a * 0.3) + i * 2, -j * (0.2 + hash(v, i) * 0.7) + i * 3 - 2, 3, 3, i % 2 ? '#2c2723' : '#3d3630', k * (0.8 + hash(j >> 2, i) * 0.4)); } },
  bones(g, o, v, k) { const p = P2(g); p(-7, -4, 5, 5, '#d5cdb4', k); p(-6, -2, 1, 1, '#2b2620', k); p(-4, -2, 1, 1, '#2b2620', k); for (let i = 0; i < 4; i++) p(1 + i * 3, -3 + (i % 2), 1, 5, '#bdb499', k); p(-1, 0, 13, 1, '#c9c0a5', k); },
  cart(g, o, v, k) { shade(g, 22, 10, 0.35); ibox(g, 0.95, 0.66, 8, 9, plank('#7a5c3c'), k); for (const [x, y] of [[-13, 2], [9, 5]]) disc(g, x, y - 5, 8, (a, b) => { const r = Math.hypot(a, b); return r > 0.72 || Math.abs(a) < 0.13 || Math.abs(b) < 0.13 ? sh('#4c3826', k) : null; }); },
  boat(g, o, v, k) { shade(g, 26, 9, 0.35); for (let i = -24; i < 24; i++) { const h = 6 + Math.pow(Math.abs(i) / 24, 2) * 7, w = 7 * Math.sqrt(1 - i * i / 600); for (let j = 0; j < h; j++) { g.fillStyle = sh('#6f5439', k * (j > h - 2 ? 1.4 : 0.7 + (j % 3) * 0.1)); g.fillRect(i, Math.round(i / 3 + w - j), 1, 1); } g.fillStyle = sh('#2e2419', k); g.fillRect(i, Math.round(i / 3 - w * 0.2 - h + w), 1, Math.max(1, Math.round(w * 0.9))); } },
};
// Zeminden ayrılsın diye koyu kenar ve temas gölgesi alan nesneler: gölge yarıçapı
const KENAR = { rock: 17, stump: 11, bush: 13, crate: 15, cart: 24, boat: 26, grave: 13, sign: 8, bones: 12, tree: 17, reed: 8, rubble: 18, locker: 14, shelf: 20, fridge: 14, stove: 14, sofa: 20, bed: 20, books: 20, radio: 18, altar: 18, pew: 16, candle: 6, lamp: 7, well: 20, tank: 22, pole: 6, beam: 18 };
const NANIM = { tree: 6, reed: 6, candle: 2, radio: 6, tower: 6 };
const BIG = { tower: [120, 200, 60, 180], bus: [150, 110, 52, 64], tree: [90, 172, 45, 160], pole: [50, 146, 25, 136] };
Object.assign(OBJ, {
  rock: { b: 1, s: 1 }, reed: {}, stump: { b: 1 }, log: { b: 1 }, books: { b: 1, s: 1 }, sofa: { b: 1 }, stove: { b: 1 }, fridge: { b: 1, s: 1 }, bus: { b: 1, s: 1 }, busb: { b: 1, s: 1 }, grave: { b: 1 }, candle: { b: 1 }, altar: { b: 1 }, pew: { b: 1 }, pole: { b: 1 }, sign: { b: 1 }, radio: { b: 1, s: 1 }, tower: { b: 1 }, beam: { b: 1 }, bones: {}, cart: { b: 1 }, boat: { b: 1 },
});

{
  const old = drawObj;
  drawObj = (c, o, X, Y, k, time, low) => {
    const f = NAT[o.t]; if (o.t === 'busb' || o.t === 'carb') return; if (!f) return old(c, o, X, Y, k, time, low);
    const v = hash(o.x, o.y, 7) * 7 | 0, n = NANIM[o.t], fr = n ? Math.floor(time * (o.t === 'tree' || o.t === 'reed' ? 2.2 : 6) + (o.t === 'tree' ? o.x * 0.6 : v)) % n : 0, b = BIG[o.t] || [100, 100, 46, 74];
    const s = Pix.bake(`n${o.t}${o.c || ''}${o.st || ''}${o.note ? 'n' : ''}${o.wet || ''}${o.r || ''}${v}_${fr}${low ? 'l' : ''}`, b[0], b[1], b[2], b[3], g => { if (KENAR[o.t]) shade(g, KENAR[o.t], KENAR[o.t] >> 1, 0.4); f(g, o, v, 1, fr, low); }, { native: 1, kenar: KENAR[o.t] });
    Pix.put(c, s, X, Y, false, o.t === 'candle' || o.t === 'radio' ? Math.max(k, 0.75) : k);
  };
  drawRoofTile = (c, X, Y, r, k, x, y) => { const v = hash(x, y, 7) * 5 | 0; Pix.put(c, Pix.bake(`R${r.c}${r.st}${v}`, 50, 70, 25, 57, g => NAT.roof(g, r, v, 1), { native: 1 }), X, Y, false, k); };
}
