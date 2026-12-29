'use strict';
// Zemin ayrıntısı: ot öbekleri, çiçek, yaprak, çakıl, çöp, yağ lekesi, lastik izi, kırık cam. Parça üretilirken bir kez işlenir.
// Yağmur birikintisi parıltısı ve bulut gölgeleri de burada.

Ground.sus = function (g, X0, Y0) {
  const m = this.map, S = this.S, P = (x, y, w, h, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.fillRect(Math.round(x - X0), Math.round(y - Y0), w, h); };
  const leke = (x, y, r, c, a, tohum) => { for (let j = -Math.ceil(r / 2); j <= r / 2; j++) { const w = Math.sqrt(Math.max(0, 1 - j * j * 4 / (r * r))) * r, k = (hash(tohum, j, 61) - 0.5) * r * 0.3; P(x - w + k, y + j, Math.max(1, Math.round(w * 2)), 1, c, a); } };
  const OT = ['#5d6b38', '#6f7d42', '#86904f', '#4a5830'], YP = ['#8d5a2c', '#a8743a', '#6f4a28', '#94652f', '#b0894a'], CC = [['#e6dfc8', '#d8b84a'], ['#d9b93f', '#8a5c1e'], ['#9d86b8', '#e6dfc8'], ['#b8503c', '#2b1a14']];
  const ot = (x, y, n, h, s, koyu) => { for (let i = 0; i < n; i++) { const a = hash(s, i, 31), b = hash(i, s, 32), H = Math.round(h * (0.55 + b * 0.6)), X = x + (a - 0.5) * n * 1.7, eg = a < 0.35 ? -1 : a > 0.65 ? 1 : 0, c = OT[(koyu ? 3 : 0) + (koyu ? 0 : b * 3 | 0)]; for (let j = 0; j < H; j++) P(X + (j > H * 0.6 ? eg : 0), y - j + ((i & 1) ? 1 : 0), 1, 1, j === 0 ? '#36411f' : c); } };
  const d0 = Math.floor((X0 - 40) / 24), d1 = Math.ceil((X0 + S + 40) / 24), s0 = Math.floor((Y0 - 30) / 12), s1 = Math.ceil((Y0 + S + 30) / 12);
  for (let s = s0; s <= s1; s++) for (let d = d0 + ((d0 ^ s) & 1); d <= d1; d += 2) {
    const x = (s + d) / 2, y = (s - d) / 2; if (!m.in(x, y)) continue; const t = m.g[y][x], o = m.o[y][x], r = hash(x, y, 201), q = hash(x, y, 202), u = hash(x, y, 203), X = d * 24 + (q - 0.5) * 22, Y = s * 12 + (u - 0.5) * 10, T = x * 512 + y;
    if (t === 'water') continue; const yan = (a, b) => m.in(x + a, y + b) ? m.g[y + b][x + a] : t, sert = v => v === 'road' || v === 'concrete' || v === 'dirt' || v === 'ray';
    if (o && o.t === 'tree') { leke(d * 24, s * 12, 23, '#10160b', 0.2, T); leke(d * 24 + 2, s * 12, 15, '#0c110a', 0.24, T + 1); const n = 9 + (q * 9 | 0); for (let i = 0; i < n; i++) { const a = hash(T, i, 41) * 6.28, e = 6 + hash(i, T, 42) * 22; P(d * 24 + Math.cos(a) * e, s * 12 + Math.sin(a) * e * 0.5, 1 + (i % 3 === 0 ? 1 : 0), 1, YP[i % 5], 0.85); } if (t === 'grass') { ot(d * 24 - 7, s * 12 + 4, 4, 6, T); ot(d * 24 + 8, s * 12 + 3, 3, 5, T + 7); } continue; }
    if (o && o.t !== 'bush' && OBJ[o.t].b) { if (t === 'grass' && ['wall', 'window', 'fence', 'rock', 'palisade', 'car', 'duvarcik', 'pole', 'tel'].includes(o.t) === false && r > 0.4) ot(X, Y + 6, 4, 5, T); continue; }
    if (t === 'grass') {
      const orm = m.forest && m.forest(x, y) > 0.56, kenar = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => sert(yan(a, b)));
      if (r < 0.62 || kenar) ot(X, Y, 4 + (q * 5 | 0), 5 + (u * 5 | 0), T, orm && q < 0.4); if (r > 0.3 && r < 0.6) ot(X + 13 - u * 26, Y + 5 - q * 9, 3 + (u * 3 | 0), 4 + (q * 4 | 0), T + 3);
      if (orm) { const n = 3 + (u * 8 | 0); for (let i = 0; i < n; i++) P(X + (hash(T, i, 43) - 0.5) * 34, Y + (hash(i, T, 44) - 0.5) * 16, 1 + (i & 1), 1, YP[i % 5], 0.9); if (r > 0.95) for (const [a, b] of [[0, 0], [5, 2], [-4, 3]]) { P(X + a, Y + b, 1, 3, '#d9d0b8'); P(X + a - 1, Y + b - 2, 3, 2, q > 0.5 ? '#a8432f' : '#9a7a52'); } if (r > 0.78 && r < 0.82) for (let i = 0; i < 12; i++) P(X - 6 + i, Y + (i / 2 | 0) - 3, 1, 1, i % 4 === 1 ? '#4a3826' : '#6d5438'); }
      else if (r > 0.86) { const [c, k] = CC[(vnoise(x * 0.15, y * 0.15) * 12 | 0) % 4], n = 3 + (q * 5 | 0); for (let i = 0; i < n; i++) { const a = X + (hash(T, i, 45) - 0.5) * 26, b = Y + (hash(i, T, 46) - 0.5) * 12; P(a, b, 1, 3, '#55652f'); P(a - 1, b - 1, 3, 1, c); P(a, b - 2, 1, 3, c); P(a, b - 1, 1, 1, k); } }
      if (r > 0.64 && r < 0.68) for (let i = 0; i < 3; i++) { const a = X + i * 5 - 5, b = Y + (i & 1) * 3; P(a, b, 3 + (i & 1), 2, '#77776c'); P(a, b, 2, 1, '#9a998c'); P(a, b + 2, 4, 1, '#262b1c', 0.6); }
    } else if (t === 'dirt') {
      if (r < 0.5) { const n = 2 + (q * 5 | 0); for (let i = 0; i < n; i++) { const a = X + (hash(T, i, 47) - 0.5) * 34, b = Y + (hash(i, T, 48) - 0.5) * 15, w = 1 + (hash(i, T, 49) * 3 | 0); P(a, b, w, 1, '#a59678'); P(a, b + 1, w, 1, '#4b3d2a', 0.8); } }
      if (r > 0.9) { leke(X, Y, 9 + q * 6, '#3f3223', 0.5, T); if (u > 0.5) { leke(X, Y, 6 + q * 4, '#33464a', 0.75, T); P(X - 3, Y - 1, 4, 1, '#7d979a', 0.8); } } else if (r > 0.84) ot(X, Y, 4, 5, T); if (r > 0.6 && r < 0.64) for (let i = 0; i < 5; i++) P(X + (hash(T, i) - 0.5) * 24, Y + (hash(i, T) - 0.5) * 10, 2, 1, YP[i]);
    } else if (t === 'road') {
      if (r < 0.06) { leke(X, Y, 10 + q * 7, '#1c1d20', 0.42, T); leke(X + 2, Y, 5 + q * 4, '#131417', 0.4, T + 1); } // yağ
      else if (r < 0.1) { for (let i = 0; i < 26; i++) for (const e of [0, 9]) P(X - 13 + i + e, Y - 7 + (i >> 1) - e / 3, 2, 1, '#26272a', 0.45); } // lastik izi
      else if (r < 0.13) { P(X - 4, Y - 2, 7, 4, '#c9c2ac'); P(X - 3, Y - 1, 4, 1, '#77726a'); P(X - 2, Y + 1, 4, 1, '#77726a'); P(X - 4, Y + 2, 7, 1, '#222', 0.5); } // gazete
      else if (r < 0.155) { P(X, Y, 4, 2, q > 0.5 ? '#a8432f' : '#5f8a8c'); P(X, Y, 1, 2, '#c6c8bd'); P(X, Y + 2, 4, 1, '#1b1c1e', 0.6); }
      else if (r < 0.17) { leke(d * 24, s * 12, 9, '#2c2e31', 1, 3); leke(d * 24, s * 12, 7, '#5f6163', 1, 3); for (let i = -4; i < 5; i += 2) P(d * 24 + i, s * 12 - 2, 1, 4, '#37393c'); } // rögar
      else if (r < 0.27) { let a = X - 8, b = Y; for (let i = 0; i < 18; i++) { P(a, b, 1, 1, '#26282b'); a++; b += hash(T, i, 51) > 0.66 ? 1 : hash(T, i, 51) < 0.3 ? -1 : 0; if (i % 5 === 2) P(a, b - 2, 1, 2, '#6f7d42'); } } // ot bitmiş çatlak
      else if (r > 0.9) for (let i = 0; i < 6; i++) P(X + (hash(T, i, 52) - 0.5) * 32, Y + (hash(i, T, 53) - 0.5) * 14, 2, 1, i & 1 ? YP[i % 5] : '#7b7a74');
    } else if (t === 'concrete') {
      if (r < 0.12) { const n = 5 + (q * 6 | 0); for (let i = 0; i < n; i++) P(X + (hash(T, i, 54) - 0.5) * 26, Y + (hash(i, T, 55) - 0.5) * 12, 1 + (i & 1), 1, i % 3 ? '#a8a79c' : '#4a4c4a'); } else if (r < 0.18) leke(X, Y, 8 + q * 6, '#4a5236', 0.4, T); else if (r < 0.21) { P(X - 3, Y - 1, 6, 3, '#c4bda6'); P(X - 2, Y, 3, 1, '#77726a'); } else if (r > 0.95) ot(X, Y, 3, 5, T);
    } else if (t === 'tile' || t === 'wood' || t === 'carpet') {
      if (r < 0.07) { for (const [a, b] of [[0, 0], [5, 2], [-4, 3]]) { P(X + a, Y + b, 5, 3, '#d6cfb8'); P(X + a + 1, Y + b + 1, 3, 1, '#8b857a'); } } else if (r < 0.12) for (let i = 0; i < 9; i++) P(X + (hash(T, i, 56) - 0.5) * 20, Y + (hash(i, T, 57) - 0.5) * 10, 1 + (i % 3 === 0 ? 1 : 0), 1, i & 1 ? '#b9d2d0' : '#7fa0a2'); // kırık cam
      else if (r < 0.145) { leke(X, Y, 8 + q * 5, '#4a1614', 0.55, T); for (let i = 0; i < 6; i++) P(X + (hash(T, i, 58) - 0.5) * 30, Y + (hash(i, T, 59) - 0.5) * 14, 2, 1, '#5b1c18', 0.7); } else if (r < 0.26) for (let i = 0; i < 7; i++) P(X + (hash(T, i, 60) - 0.5) * 28, Y + (hash(i, T, 61) - 0.5) * 13, 1, 1, i & 1 ? '#3a3128' : '#a89a80', 0.8);
    } else if (t === 'field') { if (r < 0.55) for (let i = 0; i < 3; i++) { const a = X - 9 + i * 8, b = Y - 4 + i * 4; P(a, b - 3, 1, 4, '#a08a4c'); P(a + 1, b - 5, 1, 5, '#b89f58'); } }
    else if (t === 'ash' && r < 0.4) for (let i = 0; i < 4; i++) P(X + (hash(T, i, 62) - 0.5) * 26, Y + (hash(i, T, 63) - 0.5) * 12, 3, 2, i & 1 ? '#15130f' : '#6b6257');
    else if (t === 'ford' && r < 0.3) { P(X, Y, 5, 2, '#8f978a'); P(X, Y - 1, 4, 1, '#b3b8a8'); P(X - 1, Y + 2, 7, 1, '#2f4644', 0.7); }
  }
  g.globalAlpha = 1;
};

// ---------- BULUT GÖLGESİ: gündüz haritanın üstünden ağır ağır geçer ----------
G.bulut = function (c, x0, y0, w, h, am) {
  if (AYAR.golge === 0 || am < 0.6) return; if (!this.bk) { const N = 128, cv = this.bk = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { // kenarları birleşen gürültü
    const a = x / N, b = y / N, f = (u, v) => vnoise(u * 5 + 7, v * 5 + 3) * 0.7 + vnoise(u * 13 + 40, v * 13 + 9) * 0.3, n = (f(a, b) * (1 - a) + f(a - 1, b) * a) * (1 - b) + (f(a, b - 1) * (1 - a) + f(a - 1, b - 1) * a) * b; im.data[(y * N + x) * 4 + 2] = 14; im.data[(y * N + x) * 4 + 3] = clamp((n - 0.5) * 900, 0, 255); } g.putImageData(im, 0, 0); }
  const B = 2600, H = B / 2, kx = this.time * 16, ky = this.time * 5; c.save(); c.globalAlpha = (am - 0.55) * 0.42; c.imageSmoothingEnabled = true; for (let i = Math.floor((x0 - kx) / B); i <= Math.floor((x0 + w - kx) / B); i++) for (let j = Math.floor((y0 - ky) / H); j <= Math.floor((y0 + h - ky) / H); j++) c.drawImage(this.bk, i * B + kx, j * H + ky, B + 1, H + 1); c.restore();
};
