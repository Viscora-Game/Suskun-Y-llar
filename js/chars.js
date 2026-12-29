'use strict';
// Ayrıntılı pixel karakterler. Her şey tam sayı piksellerle kurulur (karakter ~38 px boyunda).
// Koordinat: (0,0) ayakların ortası, yukarısı eksi. Karakter sağa bakar.

// Kişiye özel ayrıntılar
Object.assign(LOOKS.oyuncu, { pack: '#6a5538', roll: '#8a7a55', pockets: 1 });
Object.assign(LOOKS.toren, { collar: '#7d6f5c', pads: '#6e6a62', tail: 4, scar: 1 });
Object.assign(LOOKS.mira, { tail: 7, band: '#3f8a86', satchel: '#6b4a30' });
Object.assign(LOOKS.kesh, { slim: 1, patches: '#8f5a3a', pockets: 1, pack: '#4a4030' });
Object.assign(LOOKS.nara, { bun: 1, long: 0, skirt: 1, shawl: '#8a6a7c', cane: 1 });
Object.assign(LOOKS.voss, { tail: 8, collar: '#a39480', eyepatch: 1, pads: '#3a3a3c' });
Object.assign(LOOKS.edo, { hat: 'hasir', braces: '#4a3526' });
Object.assign(LOOKS.yagmaci, { goggles: 1, pads: '#5c564e', pockets: 1 });
Object.assign(LOOKS.halk, { hat: 'kep', pockets: 1, collar: '#6d7780' });
Object.assign(LOOKS.mira, { fem: 1 }); Object.assign(LOOKS.nara, { fem: 1 }); Object.assign(LOOKS.sula, { fem: 1, idle: 'sarilmis' }); Object.assign(LOOKS.ruya, { fem: 1, idle: 'cep', tail: 5 }); Object.assign(LOOKS.gocmen, { fem: 1, idle: 'sarilmis', tail: 6 });
for (const n of ['toren', 'nara', 'edo', 'sula']) LOOKS[n].old = 1; LOOKS.mira.eye = '#4c6a58'; LOOKS.voss.eye = '#59636a'; LOOKS.sula.eye = '#5a7078';
LOOKS.voss.idle = 'kavusuk'; LOOKS.edo.idle = 'bel'; LOOKS.halk.idle = 'kavusuk'; LOOKS.toren.idle = 'kavusuk'; LOOKS.kesh.idle = 'cep';

const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);

// Omuza göre duruşlar. n: yakın el, f: uzak el, a: silah açısı (derece, eksi yukarı)
// rahat: keşif, hazir: dövüş. f yoksa uzak el silahı tutar (g: silah üzerindeki uzaklık)
const GRIP = {
  bicak: { rahat: { n: [1, 11], a: 62 }, hazir: { n: [6, 5], a: -22, f: [7, 2] }, tur: 'sapla' },
  levye: { rahat: { n: [0, 11], a: 74 }, hazir: { n: [4, 6], a: -62, g: 4 }, tur: 'savur' },
  pala: { rahat: { n: [5, 5], a: -128 }, hazir: { n: [6, 5], a: -52, f: [5, 8] }, tur: 'savur' },
  tabanca: { rahat: { n: [3, 9], a: 58, f: [4, 10] }, hazir: { n: [10, 2], a: 0, f: [10, 3] }, tur: 'ates' },
  tufek: { rahat: { n: [1, 9], a: -38, g: 8 }, hazir: { n: [5, 3], a: 0, g: 8 }, tur: 'ates' },
  arbalet: { rahat: { n: [1, 9], a: -30, g: 7 }, hazir: { n: [5, 3], a: 0, g: 7 }, tur: 'ates' },
};

function pixPerson(g, L, p) {
  const k = p.k, R = (x, y, w, h, hex, m = 1) => { g.fillStyle = sh(hex, k * m); g.fillRect(Math.round(x), Math.round(y), w, h); };
  const seg = (x0, y0, x1, y1, w, hex, m = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), o = Math.floor(w / 2); for (let i = 0; i <= n; i++) R(mix(x0, x1, i / n) - o, mix(y0, y1, i / n) - o, w, w, hex, m); };
  const joint = (ax, ay, bx, by, l, dir) => { const dx = bx - ax, dy = by - ay, d = Math.min(l * 2 - 0.1, Math.hypot(dx, dy)) || 1, h = Math.sqrt(Math.max(0, l * l - d * d / 4)), u = Math.hypot(dx, dy) || 1; return [ax + dx / 2 - dy / u * h * dir, ay + dy / 2 + dx / u * h * dir]; };
  const limb = (a, b, l, dir, w, hex, m) => { const j = joint(a[0], a[1], b[0], b[1], l, dir); for (const [s, q, v] of [[0, w, 0.72 * m], [1, w - 1, m]]) { seg(a[0] + s, a[1], j[0] + s, j[1], q, hex, v); seg(j[0] + s, j[1], b[0] + s, b[1], q, hex, v); } return j; };

  const act = p.act, q = p.q || 0, ph = p.f / 8 * Math.PI * 2, W = L.big ? 13 : L.slim ? 9 : 11, sw = p.walk ? Math.sin(ph) : 0;
  let lean = p.sneak ? 3 : p.ready ? 1 : 0, hip = p.sneak ? -11 : p.ready ? -14 : -15;
  if (act === 'heal') { hip += 3; lean += 1; }
  if (p.hurt) lean -= 3;

  // ---- eller ve silah ----
  const id = GRIP[p.weapon] ? p.weapon : null, G0 = id && GRIP[id]; let P = G0 ? { ...(p.ready ? G0.hazir : G0.rahat) } : p.ready ? { n: [6, 5], f: [7, 3] } : { n: [-2 - sw * 4, 12], f: [4 + sw * 4, 12] };
  P.n = [...P.n]; if (!p.ready && G0 && !P.g) P.n[0] -= sw * (id === 'pala' ? 0 : 2);
  const key = (...K) => { // [zaman, x, y, açı] anahtar kareleri
    let i = 0; while (i < K.length - 2 && q > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], t = ease(clamp((q - a[0]) / (b[0] - a[0]), 0, 1)); P.n = [mix(a[1], b[1], t), mix(a[2], b[2], t)]; P.a = mix(a[3], b[3], t);
  };
  let show = true;
  if (act === 'atk') {
    const h = P.n, a = P.a || 0, tur = G0 ? G0.tur : 'yumruk';
    if (tur === 'savur') { key([0, ...h, a], [0.32, -3, -5, -150], [0.52, 11, 4, 28], [0.68, 9, 8, 48], [1, ...h, a]); lean += q < 0.32 ? -1 : q < 0.7 ? 3 : 1; }
    else if (tur === 'sapla') { key([0, ...h, a], [0.28, -1, 5, -8], [0.48, 13, 3, 0], [0.62, 12, 3, 4], [1, ...h, a]); lean += q > 0.3 && q < 0.7 ? 3 : 0; }
    else if (tur === 'yumruk') { key([0, ...h, 0], [0.25, 1, 5, 0], [0.45, 13, 2, 0], [1, ...h, 0]); lean += q > 0.3 && q < 0.7 ? 2 : 0; }
    else { const r = q < 0.12 ? q / 0.12 : Math.max(0, 1 - (q - 0.12) / 0.5), s = id === 'arbalet' ? 0.4 : 1; P.n[0] -= 3 * r * s; P.a -= 16 * r * s; if (r > 0.5) lean -= 1; }
  } else if (act === 'reload') {
    const t = Math.abs(Math.sin(q * Math.PI * 2)); P = { n: [5, 5], a: id === 'tabanca' ? -48 : -24, f: [mix(id === 'tabanca' ? 5 : 9, 0, t), mix(6, 12, t)] };
  } else if (act === 'heal') { show = false; const t = q * Math.PI * 6; P = { n: [7 + Math.cos(t) * 2, 7 + Math.sin(t) * 2], f: [8, 9] }; }
  else if (act === 'throw') { show = false; key([0, 2, 9, 0], [0.38, -6, -5, 0], [0.55, 11, -4, 0], [0.75, 10, 6, 0], [1, 2, 9, 0]); P.f = [7, 4]; lean += q < 0.4 ? -2 : 2; }

  const breathe = !p.walk && p.f >= 2 && !act ? 1 : 0, bob = p.walk ? (Math.abs(Math.cos(ph)) > 0.7 ? 1 : 0) : 0, sy = hip - 13 + breathe + bob, hipY = hip + bob;
  const n = [P.n[0] + lean, P.n[1] + sy], A = (P.a || 0) * RAD, ca = Math.cos(A), sa = Math.sin(A), at = (d, o = 0) => [n[0] + ca * d - sa * o, n[1] + sa * d + ca * o];
  const f = P.f ? [P.f[0] + lean, P.f[1] + sy] : P.g ? at(P.g, 1) : [4 + lean + sw * 3, sy + 12];
  const sN = [lean - (L.big ? 4 : 3), sy + 2], sF = [lean + (L.big ? 4 : 3), sy + 2];

  // ---- gölge ----
  g.fillStyle = 'rgba(0,0,0,.42)'; for (let y = -3; y <= 3; y++) { const w = Math.round(Math.sqrt(1 - y * y / 13) * 10); g.fillRect(-w, y, w * 2, 1); }

  // ---- uzak kol, çanta ----
  limb(sF, f, 6.4, 1, 4, L.coat, 0.68); R(f[0] - 1, f[1] - 1, 3, 3, L.skin, 0.8);
  if (L.pack) { const x = lean - 11, y = sy + 1; R(x, y, 6, 12, L.pack, 0.8); R(x + 1, y, 5, 5, L.pack, 1.1); R(x + 1, y + 5, 5, 1, L.pack, 0.5); R(x + 2, y + 6, 2, 2, '#c9a65a'); R(x, y + 9, 3, 3, L.pack, 0.62); if (L.roll) { R(x - 1, y - 4, 8, 4, L.roll, 0.85); R(x, y - 4, 6, 1, L.roll, 1.2); R(x + 1, y - 3, 1, 3, L.pack, 0.5); R(x + 4, y - 3, 1, 3, L.pack, 0.5); } }

  // ---- bacaklar ----
  const foot = (o) => p.walk ? [Math.sin(ph + o) * 7 + 0.5, -2 - Math.max(0, Math.cos(ph + o)) * 3] : p.sneak ? [o ? -5 : 5, -2] : p.ready ? [o ? -5 : 4, -2] : [o ? -3 : 2, -2];
  const leg = (o, m) => { const h = [o ? -2 : 1, hipY + 1], t = foot(o); if (L.skirt) return R(t[0] - 1, -2, 4, 2, '#2a2320', m); const j = limb(h, t, 6.6, -1, 5, L.pants, m); if (L.pockets && !o) R(j[0] - 1, j[1] - 1, 3, 2, L.pants, m * 0.6); R(t[0] - 2, t[1] - 2, 5, 3, '#3a2c22', m); R(t[0] - 2, t[1] + 1, 7, 1, '#1a1512', m); R(t[0] + 1, t[1] - 1, 3, 2, '#4b392b', m); };
  leg(Math.PI, 0.7); leg(0, 1);
  if (L.skirt) for (let r = 0; r < 13; r++) { const w = 10 + Math.floor(r / 3); R(lean * (1 - r / 13) - w / 2, hipY + r, w, 1, L.pants, r % 4 === 3 ? 0.75 : 0.95); R(lean * (1 - r / 13) - w / 2, hipY + r, 3, 1, L.pants, 0.62); }

  // ---- gövde (satır satır, eğime göre) ----
  const H = 14, tx = r => Math.round(lean * (1 - r / H)) - Math.floor(W / 2);
  for (let r = 0; r < H; r++) {
    const inset = r === 0 ? 1 : 0, x = tx(r) + inset, w = W - inset * 2, y = sy + r;
    R(x, y, w, 1, L.coat); R(x, y, 3, 1, L.coat, 0.66); R(x + 3, y, 1, 1, L.coat, 0.84); R(x + w - 1, y, 1, 1, L.coat, 1.25);
    if (r > 1) R(tx(r) + Math.floor(W * 0.62), y, 1, 1, L.coat, 0.58);
  }
  if (L.pockets) { R(tx(5) + W - 4, sy + 5, 3, 3, L.coat, 1.18); R(tx(5) + W - 4, sy + 5, 3, 1, L.coat, 0.6); }
  if (L.patches) { R(tx(8) + 4, sy + 7, 3, 3, L.patches); R(tx(8) + 4, sy + 7, 1, 1, L.patches, 1.5); }
  if (L.braces) for (const o of [3, W - 3]) for (let r = 0; r < 12; r++) R(tx(r) + o, sy + r, 1, 1, L.braces);
  if (L.satchel) { for (let r = 1; r < 13; r++) R(tx(r) + Math.round(W - 2 - r * 0.6), sy + r, 1, 1, L.satchel, 0.8); R(lean * 0.2 - 7, hipY - 1, 6, 6, L.satchel); R(lean * 0.2 - 7, hipY - 1, 6, 2, L.satchel, 1.3); R(lean * 0.2 - 5, hipY + 1, 1, 1, '#d2b36a'); }
  if (p.armor === 'yelek') { for (let r = 1; r < 11; r++) { R(tx(r), sy + r, W, 1, '#33424f'); R(tx(r), sy + r, 3, 1, '#33424f', 0.65); } for (const o of [2, 5, 8]) if (o < W - 1) { R(tx(7) + o, sy + 6, 2, 3, '#465a69'); R(tx(7) + o, sy + 6, 2, 1, '#6a8193'); } R(tx(3) + W - 5, sy + 3, 4, 1, '#b8c0bd'); }
  else if (p.armor === 'ceket') { R(tx(1) + 1, sy + 1, 2, 5, '#5a3f2c', 0.8); R(tx(1) + W - 3, sy + 1, 2, 5, '#5a3f2c', 1.15); }
  // etek ve kemer
  if (L.tail) for (let r = 0; r < L.tail; r++) { const s = p.walk ? Math.round(Math.sin(ph) * r / 4) : 0; R(-W / 2 - (r > 3 ? 1 : 0) - s, hipY + r, 5, 1, L.coat, 0.72); R(W / 2 - 4 + (r > 3 ? 1 : 0) - s, hipY + r, 4, 1, L.coat, 1.02); }
  if (!L.skirt) { R(tx(H - 1), hipY - 1, W, 2, '#2e231b'); R(tx(H - 1) + Math.floor(W * 0.62), hipY - 1, 2, 2, '#c9a65a'); if (L.pockets) R(tx(H - 1), hipY, 3, 3, '#5a4630'); }
  if (L.shawl) for (let r = 0; r < 8; r++) { const w = W + 2 - Math.floor(r / 2); R(lean - w / 2 + r * 0.2, sy - 1 + r, w, 1, L.shawl, r % 3 === 2 ? 0.7 : 1); R(lean - w / 2 + r * 0.2, sy - 1 + r, 3, 1, L.shawl, 0.62); }
  if (L.collar) { R(lean - 6, sy - 1, 13, 3, L.collar, 0.9); for (let i = 0; i < 6; i++) R(lean - 6 + i * 2 + (i % 2), sy - 2 + (i % 2) * 3, 1, 1, L.collar, 1.2); R(lean - 6, sy, 4, 2, L.collar, 0.62); }

  // ---- baş ----
  const hx = lean + (p.hurt ? -1 : 0), hy = sy - 11, X = (x, y, w, h, c, m) => R(hx + x, hy + y, w, h, c, m), hc = L.hair;
  if (L.long) { X(-6, 2, 4, 13, hc, 0.72); X(-5, 3, 2, 11, hc); X(-7 - (p.walk ? Math.round(sw) : 0), 10, 3, 6, hc, 0.85); }
  if (L.bun) { X(-8, 1, 4, 4, hc, 0.8); X(-7, 1, 2, 2, hc, 1.05); }
  X(-1, 10, 4, 2, L.skin, 0.62);
  X(-4, 1, 9, 8, L.skin); X(-3, 9, 7, 1, L.skin); X(-1, 10, 4, 1, L.skin, 0.9); X(-4, 2, 2, 7, L.skin, 0.72); X(5, 5, 1, 2, L.skin, 1.12); X(3, 6, 2, 1, L.skin, 1.12);
  X(-2, 5, 2, 3, L.skin, 0.86); X(-2, 6, 1, 1, L.skin, 0.6);
  X(2, 4, 2, 2, '#ece6d8'); X(3, 4, 1, 2, '#1c1713'); X(1, 3, 4, 1, hc, 0.7); X(2, 8, 3, 1, L.skin, 0.55);
  if (L.scar) { X(1, 5, 1, 3, '#d99a86'); }
  if (L.beard) { X(-2, 7, 7, 3, hc, 0.9); X(0, 10, 5, 2, hc, 0.78); X(1, 7, 4, 1, hc, 1.15); X(2, 8, 2, 1, '#5a3a30'); }
  if (L.hood) { X(-5, -2, 10, 3, L.hood, 1.1); X(-6, 0, 4, 11, L.hood, 0.8); X(-6, 1, 2, 9, L.hood, 0.6); X(-2, 1, 1, 3, L.hood, 0.7); X(3, 0, 3, 2, L.hood, 1.2); X(-5, 10, 9, 2, L.hood, 0.95); X(1, 2, 3, 1, hc); }
  else { X(-4, -1, 9, 3, hc); X(-5, 0, 3, 6, hc, 0.76); X(-3, 2, 2, 2, hc, 0.85); X(3, 1, 2, 2, hc, 0.92); X(0, -1, 4, 1, hc, 1.35); X(-2, 0, 2, 1, hc, 1.2); }
  if (L.eyepatch) { X(1, 4, 4, 2, '#17130f'); X(-4, 3, 6, 1, '#17130f'); }
  if (L.mask) { X(-1, 6, 7, 5, L.mask, 1.3); X(-3, 6, 2, 4, L.mask, 0.9); X(4, 8, 4, 3, '#5d615c'); X(5, 9, 2, 1, '#23282a'); X(0, 6, 5, 1, L.mask, 1.9); }
  if (L.goggles) { X(-4, 3, 9, 1, '#2a211a'); X(1, 3, 5, 3, '#3a2f24'); X(2, 4, 3, 1, '#e2a13f'); X(2, 4, 1, 1, '#ffe2a0'); }
  if (L.hat === 'hasir') { X(-8, 0, 17, 1, '#c9ac68', 1.1); X(-8, 1, 17, 1, '#c9ac68', 0.7); X(-4, -4, 9, 4, '#c9ac68'); X(-4, -4, 3, 4, '#c9ac68', 0.75); X(-4, -1, 9, 1, '#6a4a30'); }
  if (L.hat === 'kep') { X(-5, -2, 10, 4, '#4d5b52'); X(-5, -2, 4, 4, '#4d5b52', 0.75); X(4, 1, 4, 1, '#323c36'); X(1, -1, 2, 2, '#c9a65a'); }
  if (L.scarf) { R(lean - 5, sy - 1, 11, 3, L.scarf); R(lean - 5, sy - 1, 4, 3, L.scarf, 0.68); R(lean, sy - 1, 5, 1, L.scarf, 1.25); const s = p.walk ? Math.round(sw * 2) : breathe; R(lean - 7 - s, sy + 1, 4, 2, L.scarf, 0.85); R(lean - 9 - s, sy + 2 + (s > 0 ? 1 : 0), 3, 2, L.scarf, 0.7); }

  // ---- silah ----
  const W_ = (a, b, o, w, hex, m) => { const s = at(a, o), e = at(b, o); seg(s[0], s[1], e[0], e[1], w, hex, m); };
  if (id && show) {
    if (id === 'bicak') { W_(-2, 1, 0, 2, '#4a3324'); W_(2, 2, 0, 3, '#8d8468'); W_(3, 9, 0, 2, '#aeb6b6'); W_(3, 10, -1, 1, '#eef3f0'); }
    if (id === 'pala') { W_(-3, 2, 0, 2, '#4a3324'); W_(-3, -3, 0, 3, '#2d2018'); W_(3, 3, 0, 4, '#8d8468'); W_(4, 15, 0, 3, '#8f9a9b'); W_(4, 16, -1, 1, '#edf2ef'); W_(6, 13, 1, 1, '#5f6a6c'); W_(9, 11, 0, 2, '#8a4a38', 0.9); }
    if (id === 'levye') { W_(-4, 12, 0, 2, '#9b3d30'); W_(-4, 12, -1, 1, '#cf6350'); const a = at(12, 0), b = at(13, 4); seg(a[0], a[1], b[0], b[1], 2, '#9b3d30'); W_(-5, -4, 0, 2, '#55595a'); }
    if (id === 'tabanca') { const a = at(0, 0), b = at(-1, 3); seg(a[0], a[1], b[0], b[1], 3, '#3a2a20'); W_(0, 8, -2, 3, '#33373a'); W_(0, 8, -3, 1, '#70787b'); W_(8, 8, -2, 1, '#111'); W_(3, 3, 0, 1, '#1c1e20'); }
    if (id === 'tufek') { W_(-9, -2, 1, 4, '#6e4a2e'); W_(-9, -3, -1, 1, '#a0724a'); W_(-10, -9, 1, 3, '#2b211b'); W_(-2, 4, 0, 3, '#3a3f42'); W_(4, 20, -1, 2, '#3a3f42'); W_(4, 20, -2, 1, '#7f888b'); W_(6, 12, 1, 2, '#7d5535'); W_(20, 20, -2, 2, '#1a1c1d'); }
    if (id === 'arbalet') { W_(-8, 11, 0, 3, '#6e4a2e'); W_(-8, 10, -1, 1, '#a0724a'); W_(10, 11, 0, 3, '#4b4f50'); const a = at(11, 0), u = at(8, -8), d = at(8, 8), s = at(p.act === 'atk' && q > 0.05 ? 8 : 2, 0); seg(a[0], a[1], u[0], u[1], 2, '#7b8486'); seg(a[0], a[1], d[0], d[1], 2, '#5a6264'); seg(u[0], u[1], s[0], s[1], 1, '#d9d2bd'); seg(d[0], d[1], s[0], s[1], 1, '#d9d2bd'); if (!(p.act === 'atk' && q > 0.05)) W_(2, 13, -1, 1, '#e9dfc2'); }
  }
  if (L.cane) { seg(lean + 9, sy + 9, lean + 11, -1, 2, '#6e4a2e'); n[0] = lean + 9; n[1] = sy + 9; }
  // ---- yakın kol ----
  const j = limb(sN, n, 6.6, 1, 4, L.coat, 1.08); R(n[0] - 1, n[1] - 1, 3, 3, L.skin); R(n[0], n[1] - 1, 2, 1, L.skin, 1.2);
  if (L.band) { const m = [(sN[0] + j[0]) / 2, (sN[1] + j[1]) / 2]; R(m[0] - 2, m[1] - 1, 5, 3, L.band); R(m[0], m[1], 2, 1, '#e8e2d2'); }
  if (L.pads) { R(sN[0] - 3, sN[1] - 3, 6, 4, L.pads); R(sN[0] - 2, sN[1] - 3, 4, 1, L.pads, 1.4); R(sN[0] - 3, sN[1], 6, 1, L.pads, 0.6); }
  if (act === 'heal') { R(n[0] - 1, n[1] - 1, 4, 3, '#efe9da'); seg(n[0], n[1], f[0], f[1], 2, '#efe9da', 0.9); }
  if (act === 'throw' && q < 0.5) { R(n[0] - 1, n[1] - 6, 3, 6, '#7fa08c'); R(n[0], n[1] - 8, 1, 2, '#a9c4b0'); }
}

// 48x48 yüz portresi: diyalog ve grup kartları için
function pixPortrait(g, L) {
  const R = (x, y, w, h, hex, m = 1) => { g.fillStyle = sh(hex, m); g.fillRect(x, y, w, h); }, s = L.skin, c = L.hair, wide = L.big ? 1 : 0;
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x += 2) { const d = (x / 2 + y) % 2 ? 0.05 : 0; R(x, y, 2, 1, '#46555a', 0.5 + (1 - y / 48) * 0.35 + (x > 28 ? 0.1 : 0) + d); }
  if (L.long) { R(10, 14, 28, 27, c, 0.62); R(11, 16, 4, 24, c, 0.9); R(34, 16, 3, 22, c, 1.05); }
  // omuzlar
  for (let y = 36; y < 48; y++) { const w = Math.min(44, 24 + (y - 36) * 4) + wide * 2; R(24 - w / 2, y, w, 1, L.coat); R(24 - w / 2, y, w * 0.3 | 0, 1, L.coat, 0.66); R(24 + w / 2 - 4, y, 4, 1, L.coat, 1.22); }
  R(19, 32, 10, 8, s, 0.62); R(23, 40, 2, 8, L.coat, 0.5);
  if (L.pads) { R(3, 41, 10, 7, L.pads, 0.8); R(35, 41, 10, 7, L.pads, 1.2); R(4, 41, 8, 1, L.pads, 1.4); }
  // yüz
  const x0 = 15 - wide, fw = 18 + wide * 2; R(x0, 12, fw, 17, s); R(x0 + 1, 29, fw - 2, 3, s); R(x0 + 3, 32, fw - 6, 2, s); R(x0 + 5, 34, fw - 10, 1, s, 0.85);
  R(x0, 13, 4, 17, s, 0.74); R(x0 + 4, 14, 2, 16, s, 0.9); R(x0 + 2, 30, 4, 2, s, 0.7); R(x0 + fw - 3, 14, 2, 12, s, 1.13); R(x0 - 2, 20, 2, 6, s, 0.7); R(x0 + fw, 20, 2, 6, s, 1.02); R(x0 + fw, 22, 1, 2, s, 0.7);
  // gözler
  for (const [x, m] of [[18, 0.92], [26, 1]]) { R(x, 20, 5, 3, '#ebe4d4', m); R(x + 2, 20, 2, 3, L.goz || '#4a5a4a'); R(x + 2, 21, 1, 1, '#100d0b'); R(x, 19, 5, 1, s, 0.5); R(x, 23, 5, 1, s, 0.78); R(x - 1, 17, 6, 1 + wide, c, 0.7); }
  R(23, 21, 2, 6, s, 1.1); R(22, 26, 1, 2, s, 0.66); R(23, 27, 3, 1, s, 0.6); R(21, 30, 7, 1, '#7a3f35'); R(22, 31, 5, 1, s, 1.08);
  R(18, 25, 3, 1, s, 0.82); R(28, 26, 2, 1, s, 0.85);
  if (L.bun || L.beard) { R(18, 24, 3, 1, s, 0.66); R(27, 24, 4, 1, s, 0.72); R(19, 14, 10, 1, s, 0.8); }
  if (L.scar) { R(29, 15, 1, 3, '#dca08c'); R(30, 18, 1, 9, '#dca08c'); }
  if (L.beard) { R(x0, 27, fw, 6, c, 0.8); R(x0 + 2, 33, fw - 4, 4, c, 0.72); R(x0 + 5, 37, fw - 10, 2, c, 0.6); R(19, 28, 11, 2, c, 1.05); R(21, 30, 7, 1, '#5a3028'); for (let i = 0; i < 7; i++) R(x0 + 2 + i * 2 + i % 2, 32 + (i * 3) % 5, 1, 2, c, 1.15); }
  // saç ve başlık
  if (L.hood) { R(10, 5, 28, 8, L.hood); R(8, 9, 7, 28, L.hood, 0.66); R(33, 9, 7, 28, L.hood, 1.05); R(13, 4, 22, 3, L.hood, 1.2); R(14, 12, 19, 2, L.hood, 0.45); R(12, 35, 24, 4, L.hood, 0.85); R(17, 14, 5, 3, c); R(22, 14, 4, 2, c, 1.2); }
  else { R(14 - wide, 6, 20 + wide * 2, 7, c); R(16, 4, 16, 3, c, 1.08); R(13 - wide, 9, 4, 11, c, 0.72); R(32 + wide, 9, 3, 10, c, 1.05); R(18, 12, 6, 3, c, 0.88); R(25, 12, 5, 2, c); R(21, 5, 8, 1, c, 1.45); R(24, 7, 6, 1, c, 1.3); if (L.bun) { R(18, 0, 12, 6, c, 0.85); R(21, 1, 6, 2, c, 1.1); } if (L.long) { R(13, 12, 3, 20, c, 0.85); R(33, 12, 3, 20, c, 1.15); } }
  if (L.eyepatch) { R(25, 18, 7, 6, '#15110e'); R(13, 15, 13, 2, '#15110e'); R(31, 17, 4, 2, '#15110e'); R(26, 19, 4, 1, '#3a322b'); }
  if (L.mask) { R(x0, 25, fw, 10, L.mask, 1.3); R(x0, 25, 4, 10, L.mask, 0.8); R(20, 28, 9, 8, '#5d615c'); R(22, 30, 5, 4, '#23282a'); R(x0, 25, fw, 1, L.mask, 2); }
  if (L.goggles) { R(13, 18, 22, 7, '#3a2f24'); for (const x of [16, 26]) { R(x, 19, 7, 5, '#c98a30'); R(x + 1, 20, 3, 1, '#ffe2a0'); } }
  if (L.hat === 'hasir') { R(2, 10, 44, 3, '#c9ac68', 1.05); R(2, 13, 44, 1, '#c9ac68', 0.55); R(12, 1, 24, 9, '#c9ac68'); R(12, 1, 7, 9, '#c9ac68', 0.75); R(12, 8, 24, 2, '#6a4a30'); for (let i = 0; i < 14; i++) R(4 + i * 3, 11, 1, 1, '#c9ac68', 0.7); }
  if (L.hat === 'kep') { R(12, 3, 24, 9, '#4d5b52'); R(12, 3, 8, 9, '#4d5b52', 0.72); R(10, 11, 29, 3, '#323c36'); R(22, 6, 4, 3, '#c9a65a'); }
  if (L.scarf) { R(12, 35, 24, 6, L.scarf); R(12, 35, 8, 6, L.scarf, 0.66); R(16, 37, 18, 1, L.scarf, 0.75); R(24, 35, 11, 1, L.scarf, 1.25); }
  if (L.collar) { R(9, 36, 30, 6, L.collar, 0.9); for (let i = 0; i < 15; i++) R(9 + i * 2, 35 + (i * 5) % 3, 1, 5, L.collar, i % 3 ? 1.2 : 0.65); }
  if (L.shawl) { for (let y = 34; y < 48; y++) { R(12 - (y - 34), y, 12, 1, L.shawl, y % 3 ? 0.8 : 0.6); R(25, y, 11 + (y - 34), 1, L.shawl, y % 3 ? 1.05 : 0.8); } }
  if (L.braces) { R(12, 40, 3, 8, L.braces); R(33, 40, 3, 8, L.braces); }
}

// 12x12 arayüz simgeleri. #: ana, +: vurgu
const ICONS = {
  el: '....w.w.....|..w.w.w.w...|..w.w.w.w...|..w.w.w.w...|..w.w.w.w...|..wwwwwww.w.|..wwwwwwwww.|..wwwwwwww..|..wwwwwww...|...wwwww....|...+++++....|............',
  defter: '............|.#########..|.##++++++#..|.#########..|.##.....##..|.#########..|.##....###..|.#########..|.##.....##..|.#########..|.+++++++++..|............',
  harita: '............|###..###..##|#.####.####.#|#..##...##..#|#..##.+.##..#|#..##+++##..#|#..##.+.##..#|#..##...##..#|#.####.####.#|###..###..##|............|............',
  konserve: '............|...gggggg...|..gggggggg..|..dddddddd..|..rrrrrrrr..|..rrwwwwrr..|..rrwrrwrr..|..rrwwwwrr..|..rrrrrrrr..|..gggggggg..|...dddddd...|............',
  mermi: '............|....+..+....|...+++++++..|...+++++++..|...bb+bb+b..|...bb+bb+b..|...++++++++.|...++++++++.|...++++++++.|...++++++++.|...dddddddd.|............',
  ok: '..........gg|.........ggg|........ggg.|.......bb...|......bb....|.....bb.....|....bb......|...bb.......|.rrb........|.rr.........|rr..........|............',
  bez: '............|...wwwwww...|..w######w..|.w########w.|.w#rr#####w.|.w########w.|.w#####rr#w.|.w########w.|..w######w..|...wwwwww...|............|............',
  hurda: '............|....gg.gg...|...ggggggg..|..ggdddddgg.|..gd.....dg.|.ggd.....dgg|..gd.....dg.|..ggdddddgg.|...ggggggg..|....gg.gg...|............|............',
  alkol: '.....bb.....|.....bb.....|.....ii.....|....iiii....|...iiiiii...|...iiiiii...|...wwwwww...|...wrrrrw...|...wwwwww...|...iiiiii...|...iiiiii...|............',
  barut: '............|....bbbb....|...bb..bb...|....bbbb....|...bbbbbb...|..bbbbbbbb..|..bbddddbb..|..bbddddbb..|..bbbbbbbb..|..bbbbbbbb..|...bbbbbb...|............',
  anahtar: '............|..++++......|.++..++.....|.+....+.....|.++..++.....|..++++......|....++......|.....++.....|......++....|.....+.++...|......+.++..|............',
  ceket: '............|...bb..bb...|..bbbddbbb..|.bbbb++bbbb.|.bbbb+dbbbb.|.bb.b+db.bb.|.bb.b+db.bb.|.bb.b+db.bb.|.bb.b+db.bb.|....b+db....|....bbbb....|............',
  yelek: '............|...ii..ii...|...iiddii...|..iiiiiiii..|..iwwwwwwi..|..iiiiiiii..|..iddiiddi..|..iddiiddi..|..iiiiiiii..|..iiiiiiii..|...iiiiii...|............',
  bicak: '..........ww|.........wwg|........wwg.|.......wwg..|......wwg...|.....wwg....|....wwg.....|...dwg......|...dd.......|..bb........|.bb.........|............',
  levye: '........rrr.|.......rr.rr|......rr....|.....rr.....|.....rr.....|....rr......|...rr.......|...rr.......|..rr........|.rrr........|.r.r........|............',
  pala: '.........www|........wwwg|.......wwwg.|......wwwg..|.....wwwg...|....wwwg....|...wwwg.....|...dwg......|..bbd.......|.bb.........|bb..........|............',
  arbalet: '.....w......|...bbbbb....|..bb.w.bb...|.bb..w..bb..|.g...w...g..|..g..b..g...|...g.b.g....|....gbg.....|.....b......|.....b......|....bbb.....|............',
  tabanca: '............|............|.ggggggggg..|.gwwwwwwgg..|.ggggggggg..|...dd.dbbb..|...d.d.bbb..|....d..bbb..|.......bbb..|............|............|............',
  tufek: '..........gg|.........gg.|........gg..|.......gg...|......bb....|.....bbd....|....bb.d....|...bbb......|..bbb.......|.bbbb.......|.bbb........|............',
  gizlen: '............|...######...|.##......##.|#...####...#|#..##++##..#|#..##++##..#|#...####...#|.##......##.|...######...|............|............|............',
  canta: '....####....|...#....#...|..########..|.##########.|.#........#.|.##########.|.####++####.|.####++####.|.##########.|.##########.|..########..|............',
  grup: '............|...##.......|..####..##..|..####.####.|...##..####.|........##..|.######.....|########.##.|########.###|########.###|########.###|............',
  yol: '.....++.....|....++++....|.....++.....|............|..########..|.##.#..#.##.|.##.#..#.##.|##..#..#..##|##........##|############|############|............',
  menu: '............|.##########.|.##########.|............|............|.##########.|.##########.|............|............|.##########.|.##########.|............',
  doldur: '..+...+...+.|.+++.+++.+++|.###.###.###|.###.###.###|.###.###.###|.###.###.###|.###.###.###|.###.###.###|............|.###.###.###|............|............',
  bandaj: '............|........###.|.......#####|......##+##.|.....#+###..|....###+#...|...##+##....|..###+#.....|.##+##......|#####.......|.###........|............',
  ilkyardim: '............|....####....|....#..#....|.##########.|.####++####.|.####++####.|.##++++++##.|.##++++++##.|.####++####.|.####++####.|.##########.|............',
  sise: '.....##.....|.....##.....|.....##.....|....####....|...##..##...|...#....#...|...#....#...|...#++++#...|...#++++#...|...#++++#...|...######...|............',
  molotof: '......+.....|.....+++....|....++.+....|.....##.....|.....##.....|....####....|...######...|...#++++#...|...#++++#...|...#++++#...|...######...|............',
  siper: '.##########.|.####++####.|.####++####.|.####++####.|.##++++++##.|.##++++++##.|.####++####.|..###++###..|..###++###..|...##++##...|....####....|.....##.....',
  bitir: '............|.##....##...|.###...###..|.####..####.|.#####.#####|.######.####|.#####.#####|.####..####.|.###...###..|.##....##...|............|............',
};
let iconCanvas = function(id, dark) {
  const c = document.createElement('canvas'); c.width = c.height = 12; c.className = 'icon'; const g = c.getContext('2d');
  ICONS[id].split('|').forEach((r, y) => [...r].forEach((q, x) => { if (q !== '.') { g.fillStyle = { '+': '#e9b04c', r: '#c8604a', g: '#94a0a2', d: '#4a5458', b: '#96704a', i: '#7fb8c4', w: '#f2ecdd' }[q] || '#e3dbc8'; g.fillRect(x, y, 1, 1); } })); return c;
};
