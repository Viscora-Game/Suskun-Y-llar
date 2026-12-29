'use strict';
// Suskunlar: gözsüz, uzun kollu, göğsünden konuşan varlıklar. Yerel piksellerle çizilir.

function pixSuskun(g, type, p) {
  const k = p.k, R = (x, y, w, h, c, m = 1) => { g.fillStyle = sh(c, k * m); g.fillRect(Math.round(x), Math.round(y), w, h); };
  const seg = (x0, y0, x1, y1, w0, w1, c, m = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) { const w = Math.max(1, Math.round(mix(w0, w1, i / n))), x = mix(x0, x1, i / n) - w / 2, y = mix(y0, y1, i / n) - w / 2; R(x, y, w, w, c, m * 0.72); if (w > 1) R(x + 1, y, w - 1, w, c, m); } };
  const ph = p.f / 12 * Math.PI * 2, sn = Math.sin(ph), cs = Math.cos(ph), at = p.atk || 0, sl = p.sleep, SK = type === 'cigirtkan' ? '#c9a294' : '#bdb5a5', DK = '#8c8478', V = p.v || 0;
  g.fillStyle = 'rgba(0,0,0,.45)'; const sw = type === 'koro' ? 27 : 11; for (let y = -4; y <= 4; y++) { const w = Math.round(Math.sqrt(1 - y * y / 20) * sw); g.fillRect(-w, y, w * 2, 1); }

  // göğüs ağzı: dişli yarık
  const maw = (x, y, h, open) => { for (let j = 0; j < h; j++) { const w = Math.max(1, Math.round(Math.sin((j + 0.5) / h * Math.PI) * open)); R(x - w, y + j, w * 2, 1, '#3a0d10'); R(x - w + 1, y + j, Math.max(0, w * 2 - 2), 1, '#7d1f22', 0.9 + sn * 0.2); if (j % 2) { R(x - w, y + j, 1 + (open > 3 ? 1 : 0), 1, '#eee4cf'); R(x + w - 1 - (open > 3 ? 1 : 0), y + j, 1 + (open > 3 ? 1 : 0), 1, '#eee4cf'); } else { R(x - w - 1, y + j, 1, 1, '#6a3a38'); R(x + w, y + j, 1, 1, '#6a3a38'); } } };
  const head = (x, y, s = 1, tilt = 0) => { const w = Math.round(7 * s), h = Math.round(10 * s); for (let j = 0; j < h; j++) { const q = Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((j - h * 0.45) / (h * 0.62), 2))) * w / 2 + 0.6), o = Math.round(tilt * (1 - j / h)); R(x - q + o, y + j, q * 2, 1, SK, 1); R(x - q + o, y + j, Math.ceil(q * 0.8), 1, SK, 0.68); R(x + q - 1 + o, y + j, 1, 1, SK, 1.2); } R(x + 1 + tilt * 0.5, y + h * 0.35, 1, h * 0.5, '#75695f'); R(x - 1 + tilt * 0.5, y + h * 0.42, 1, 1, '#75695f'); R(x + 2 + tilt * 0.5, y + h * 0.42, 1, 1, '#75695f'); };

  if (type === 'koro') { // iç içe geçmiş gövdeler
    const b = sl ? 0 : sn * 1.5; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + 0.3, X = Math.cos(a), Y = Math.sin(a), r = 24 + Math.sin(ph + i * 1.7) * (sl ? 1 : 3) + at * 6; const ex = X * r * 0.8, ey = -26 + Y * 16, hx = X * r * 1.25 + at * (X > 0 ? 8 : 0), hy = Math.min(1, -14 + Y * 22 + Math.sin(ph + i) * 3); seg(X * 9, -27 + Y * 9, ex, ey - 5, 6, 4, SK, 0.62 + (i % 3) * 0.14); seg(ex, ey - 5, hx, hy, 4, 3, SK, 0.7 + (i % 3) * 0.14); for (let q = -1; q <= 1; q++) seg(hx, hy, hx + X * 3 + q * 2, hy + 4, 1, 1, '#2f2723'); }
    for (let y = -48; y < 0; y++) { const t = (y + 48) / 48, w = Math.round(Math.sin(t * 2.5 + 0.35) * 17 + vnoise(y * 0.3, V) * 3); for (let x = -w; x < w; x++) { const n = vnoise(x * 0.22 + 9, y * 0.2 + b * 0.05); R(x, y + b * (1 - t), 1, 1, n > 0.68 ? '#7a4a45' : SK, 0.55 + (x + w) / (w * 2) * 0.5 + (n - 0.5) * 0.5); } }
    head(-10, -57 + b, 1.05, -2); head(9, -60 - b, 1.1, 2); head(0, -68 + b * 1.5, 1.35, 0); head(-15, -43 - b, 0.8, -3); head(15, -42 + b, 0.85, 3); maw(1, -46 + b, 27, 4 + Math.abs(cs) * (sl ? 0.5 : 2.5) + at * 5); maw(-10, -31, 11, 2 + at * 2); maw(11, -28, 12, 2 + at * 2);
    for (let i = 0; i < 12; i++) R(-15 + hash(i, 4) * 30, -10 + hash(4, i) * 8, 3, 5, ['#4a4a40', '#5a4238', '#3e4a52'][i % 3], 0.9); return;
  }
  const small = type === 'cigirtkan', dr = sl ? 12 : 0, crouch = small ? 7 : 0, wk = p.walk ? sn : 0, hip = -21 + crouch * 0.7 + dr, sh_ = -39 + crouch + dr + (p.walk ? Math.abs(cs) : sn * 0.6), lean = (small ? 5 : 2) + at * 4 + (sl ? 3 : 0), jon = type === 'jon';
  // bacaklar: ters diz
  for (const [o, m] of [[Math.PI, 0.7], [0, 1]]) { const fx = p.walk ? Math.sin(ph + o) * 8 : o ? -5 : 4, fy = -1 - (p.walk ? Math.max(0, Math.cos(ph + o)) * 4 : 0), hx = o ? -2 : 2, kx = (hx + fx) / 2 - 4, ky = Math.min(-3, (hip + fy) / 2 + 1); seg(hx, hip, kx, ky, 4, 3, SK, m); seg(kx, ky, fx, fy, 3, 2, SK, m); seg(fx, fy, fx + 5, fy + 1, 2, 1, '#6d655a', m); }
  // uzak kol
  const arm = (sx, m, o) => { const a = at, q = sl ? 0.2 : 1; let ex = sx + (o ? 7 : 4) + lean * 0.4 + a * 6, ey = sh_ + 11 - a * 10, hx = ex + 1 + a * 12 + (p.walk ? Math.sin(ph + o) * 4 : sn * 1.2 * q), hy = Math.min(1, sh_ + 29 - a * 22 + cs * q); seg(sx, sh_ + 2, ex, ey, 4, 3, SK, m); seg(ex, ey, hx, hy, 3, 2, SK, m); for (let i = 0; i < 4; i++) seg(hx, hy, hx + (a > 0.3 ? 6 : i * 1.6 - 1), hy + (a > 0.3 ? i * 2 - 3 : 6), 1, 1, i % 2 ? '#241d1a' : '#3b302b', 1); };
  arm(3 + lean, 0.66, 1);
  // gövde: kaburgalar, bel boşluğu
  for (let y = 0; y < hip - sh_; y++) { const t = y / (hip - sh_), w = Math.round(mix(small ? 7 : 6.5, 3, Math.pow(t, 0.7)) + (t > 0.85 ? 1 : 0)), x = lean * (1 - t); R(x - w, sh_ + y, w * 2, 1, SK); R(x - w, sh_ + y, Math.ceil(w * 0.8), 1, SK, 0.66); R(x + w - 1, sh_ + y, 1, 1, SK, 1.2); if (y % 3 === 1 && t < 0.72) { R(x - w + 1, sh_ + y, 3, 1, DK, 0.6); R(x + w - 3, sh_ + y, 2, 1, DK, 0.8); } }
  if (jon) for (let y = 0; y < hip - sh_ + 4; y++) { R(lean * 0.6 - 8, sh_ + y, 5, 1, '#46606a', y % 5 === 4 ? 0.6 : 0.8); R(lean * 0.6 + 4, sh_ + y, 4, 1, '#46606a', 1.05); }
  else if (V % 3) { const c = ['', '#4d5348', '#5d4337'][V % 3]; for (let i = 0; i < 12; i++) { const h = 2 + hash(i, V) * 6; R(-6 + i, hip - 3, 1, h + 3, c, i < 4 ? 0.65 : 1); } if (V % 2) for (let i = 0; i < 9; i++) seg(-5 + lean + i, sh_ + i, -5 + lean + i, sh_ + i + 1, 2, 2, c, 0.9); }
  maw(lean * 0.6 + 1, sh_ + 3, 13, 1.2 + (sl ? Math.abs(sn) * 0.6 : 0.6 + Math.abs(cs) * 1.1) + at * 3.4);
  // boyun, baş
  const hx = lean + 2 + (small ? 4 : 1) + (sl ? 3 : 0), hy = sh_ - 13 + (small ? 4 : 0) + (sl ? 6 : 0); seg(lean, sh_, hx, hy + 9, 4, 3, SK, 0.85);
  if (small) { disc(g, Math.round(lean + 5), Math.round(sh_ - 1), 4 + Math.round(at * 4 + Math.abs(cs)), (a, b) => sh('#a8665c', k * (0.8 + a * 0.3 - b * 0.3))); }
  head(hx, hy, small ? 0.92 : 1, sl ? 2 : Math.round(sn)); if (small) { R(hx + 1, hy + 6, 4, 3 + at * 4, '#3a0d10'); R(hx + 1, hy + 6, 4, 1, '#eee4cf'); }
  if (jon) { R(hx - 4, hy - 1, 8, 3, '#5a4630'); R(hx - 5, hy + 1, 3, 4, '#5a4630', 0.7); }
  arm(-3 + lean, 1, 0);
}

drawSuskun = (c, X, Y, type, p) => {
  const q = 1, f = Math.floor(p.t * (p.walk ? 14 : p.sleep ? 4 : 8)) % 12, a = Math.ceil((p.atk || 0) * 4) / 4, fl = p.hurt && Math.floor(p.t * 14) % 2, v = p.v || 0, big = type === 'koro';
  const s = Pix.bake(`S${type}${big ? 0 : v}_${q}_${p.walk ? 'w' : 'i'}${f}_${a}${p.sleep ? 'z' : ''}${fl ? 'h' : ''}`, big ? 110 : 80, big ? 100 : 76, big ? 55 : 36, big ? 84 : 62, g => pixSuskun(g, type, { ...p, k: q, f, atk: a, v }), { outline: 1, flash: fl, native: 1 });
  Pix.put(c, s, X + (p.hurt ? Math.sin(p.t * 60) * 3 : 0), Y, p.dir < 0, p.k);
};

// Yankı: Yayın Kulesi'nin, bakanların kendi suretini verdiği Suskunlar
function echoLook(id) {
  const key = 'yanki_' + id; if (LOOKS[key]) return key; const L = LOOKS[id], o = {};
  for (const n in L) { if (typeof L[n] === 'string' && L[n][0] === '#') { const [r, g, b] = rgb(L[n]), m = (r + g + b) / 3; o[n] = '#' + [m * 0.62 + 8, m * 0.78 + 14, m * 0.9 + 24].map(q => Math.min(255, q | 0).toString(16).padStart(2, '0')).join(''); } else o[n] = L[n]; }
  LOOKS[key] = o; return key;
}
