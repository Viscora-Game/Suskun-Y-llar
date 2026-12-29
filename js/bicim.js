'use strict';
// Canavar biçimleri: baştan çizilen Koşucu, soluk Çığırtkan ve Tüküren, on farklı Suskun, bozulmuş insan bosslar.

TUR.kosucu = { z: 1.06, sx: [1, 1, 1], ton: [1.02, 0.88, 0.82] };
TUR.cigirtkan.ton = [1.02, 0.9, 0.86]; TUR.tukuren = { z: 1.04, sx: [1.02, 1.06, 0.92], ton: [0.9, 0.92, 0.76] };

// Dört ayak koşan, kemikleri sayılan insan
function buildKosucu(p, ang) {
  const B = Body; B.begin(ang); const T = p.f / 12 * T2, sn = Math.sin(T), cs = Math.cos(T), at = p.atk || 0, w = p.walk, sl = p.sleep, SK = C3('#b8ab9a'), DK = C3('#5a463c'), KM = C3('#e6dcc4'), RED = C3('#6e1c1e'), IN = C3('#22080a'), BEZ = C3('#4a4d50');
  const g = w ? sn * 2.4 : sn * 0.35, al = sl ? -9 : 0, kal = [-11 + (w ? cs * 1.6 : 0), 0, 19 + al * 0.6 - g * 0.6], om = [6.5 + (w ? -cs * 1.4 : 0) + at * 5, 0, 20.5 + al + g + at * 11], or = V3.add(V3.mix(kal, om, 0.5), [0, 0, 6 + (w ? cs * 2 : 0)]);
  // arka bacaklar: diz sırttan yukarı kırılır
  for (const s of [-1, 1]) { const f = T + (s > 0 ? 0 : 0.7), ft = w ? [kal[0] + 3 + Math.cos(f) * 9, s * 4.2, 1.2 + Math.max(0, -Math.sin(f)) * 5] : [kal[0] + 4 + s, s * 5.4, 1.2], hp = V3.add(kal, [0, s * 2.6, 0]), [kn, an] = ik(hp, ft, 13.5, 13.5, [0.7, s * 0.8, 0.9]); B.limb(hp, kn, 2.5, 1.5, SK, 0.92); B.ball(kn, 1.8, SK, 1.05); B.limb(kn, an, 1.5, 0.9, SK, 0.9); B.limb(an, V3.add(an, [3.8, s * 0.5, -0.5]), 1.1, 0.6, DK, 0.9); B.limb(hp, V3.mix(hp, kn, 0.62), 3, 2.3, BEZ, 0.95); }
  // gövde: çökük karın, sayılan kaburga, sivri omurga
  const ax = [[0, 0, 1], [0, 1, 0], [1, 0, 0]]; B.loft([[V3.add(kal, [-1.5, 0, 0]), 2.4, 3.2], [V3.mix(kal, or, 0.55), 2.1, 2.7], [V3.add(or, [1, 0, -1]), 2.9, 3.6], [V3.add(V3.mix(or, om, 0.6), [0, 0, -0.8]), 3.9, 4.6], [V3.add(om, [1, 0, 0]), 2.8, 4]], ax, SK); B.ell(kal, B.AX, [3.2, 3.6, 3], BEZ, 0.95);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) B.ell(V3.add(V3.mix(or, om, i * 0.2), [0, s * 3.1, -1.6]), B.AX, [0.45, 1.7, 2.6], SK, i % 2 ? 0.72 : 1.08);
  for (let i = 0; i < 9; i++) { const q = i / 8, o = q < 0.5 ? V3.mix(kal, or, q * 2) : V3.mix(or, om, q * 2 - 1); B.limb(V3.add(o, [0, 0, 2.4]), V3.add(o, [-1.8, 0, 4.4 + (i % 2)]), 0.75, 0.25, KM, 0.95); }
  // uzun kollar, tırnaklar
  for (const s of [-1, 1]) { const f = T + Math.PI + (s > 0 ? 0 : 0.7), sh = V3.add(om, [0.5, s * 4, -0.4]), h = at > 0.15 ? [16 + at * 9, s * (5 - at * 2), 6 + at * 17] : w ? [om[0] + 5 + Math.cos(f) * 10, s * 4.6, 1.6 + Math.max(0, -Math.sin(f)) * 6] : sl ? [15, s * 5, 1.5] : [om[0] + 5 + s, s * 6.4, 1.6], [el, e] = ik(sh, h, 13, 13.5, [-0.8, s * 0.9, 0.5]); B.ball(sh, 2.1, SK); B.limb(sh, el, 1.8, 1.25, SK); B.ball(el, 1.45, SK, 1.05); B.limb(el, e, 1.25, 0.9, SK); for (const q of [-1, 0, 1]) { const k = V3.add(e, [2.2, q * 1.3, -0.4 + at]); B.limb(e, k, 0.6, 0.45, DK, 1.1); B.limb(k, V3.add(k, [2, q * 0.4, -0.9]), 0.42, 0.18, KM, 1.1); } }
  // öne uzanan boyun, geriye yatık kafa, kulağa kadar yarık ağız
  const hd = V3.add(om, [8.5 + at * 3, sn * 0.5, sl ? -3 : 3.4 - at * 1.5]); B.limb(V3.add(om, [1.6, 0, 0.6]), V3.add(hd, [-1.8, 0, 0]), 1.9, 1.5, SK, 0.92); const ac = 0.6 + Math.abs(cs) * 0.5 + at * 2.4; B.ell(hd, B.AX, [3.9, 2.6, 2.7], SK, 1.08); B.ell(V3.add(hd, [1.6, 0, -1.6 - ac * 0.5]), B.AX, [2.8, 2, 0.9 + ac * 0.6], IN, 1.2); B.ell(V3.add(hd, [1, 0, -2.4 - ac]), B.AX, [2.9, 1.9, 0.8], SK, 0.85); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { B.ball(V3.add(hd, [0.6 + i * 1, s * (2 - i * 0.35), -1.1]), 0.42, KM, 1.25); B.ball(V3.add(hd, [0.4 + i, s * (1.8 - i * 0.35), -1.9 - ac]), 0.4, KM, 1.2); } B.ell(V3.add(hd, [2.5, s * 1.2, 0.7]), B.AX, [0.7, 0.7, 0.5], DK, 0.7); }
  for (let i = -2; i <= 2; i++) B.limb(V3.add(hd, [-2, i * 0.9, 1.6]), V3.add(hd, [-6.5 - (w ? 2 : 0), i * 1.5 + sn * 0.4, (w ? 1 : -2.5) - (i & 1)]), 0.6, 0.2, C3('#2f2622'), 0.9); B.kafa = hd;
}

// On ayrı eski hayat. V: 0 palto, 1 hırkalı kadın, 2 işçi, 3 çıplak, 4 hekim, 5 er, 6 ihtiyar, 7 iri, 8 takım elbiseli, 9 kapüşonlu
function giydirSuskun(p) {
  const B = Body, V = (p.v || 0) % 10, sl = p.sleep, K = B.kafa, U = B.ust, X = B.eks, sn = Math.sin(p.f / 12 * T2); if (V === 3 || !U) return;
  // Kıyafet gövdenin kendi eksenine oturur. Göğüs yarığı önden görünsün diye ön taraf açıktır
  const govde = (c, w = 1, alt = -1, k = 1) => { B.loft([[U([-0.5, 0, alt]), 2.7 * w, 4 * w], [U([-0.5, 0, 4]), 2.5 * w, 3.6 * w], [U([-0.4, 0, 9]), 3.1 * w, 4.7 * w], [U([-0.3, 0, 14]), 3.3, 5.4], [U([-0.3, 0, 16.4]), 2.2, 3.8]], X, c, k); for (const s of [-1, 1]) B.limb(U([2.6 * w, s * 3 * w, 13.6]), U([2.3 * w, s * 2.8 * w, alt + 1]), 1.15, 1.05, c, k * 0.86); };
  const etek = (c, boy, en = 4.6) => { const q = U([-0.4, 0, 1]), y = Math.max(2, q[2] - boy), f = (B.bac1[1][0] + B['bac-1'][1][0]) / 2; B.loft([[[f * 0.5 - 0.6, 0, y], 4.4, en + 1.2], [[q[0] - 0.4, 0, (y + q[2]) / 2], 3.5, en + 0.2], [q, 2.8, 4.1]], B.AX, c, 0.94); };
  const kol = (c, n = 0.9) => { for (const k of [B.kol1, B['kol-1']]) { B.ball(k[0], 2.1, c); B.limb(k[0], k[1], 1.95, 1.7, c, 0.95); if (n > 1) B.limb(k[1], V3.mix(k[1], k[2], n - 1), 1.65, 1.45, c, 0.92); } }, pac = (c, n = 1.8) => { for (const k of [B.bac1, B['bac-1']]) { B.limb(k[0], k[1], 2.8, 2.2, c, 0.94); if (n > 1) B.limb(k[1], V3.mix(k[1], k[2], n - 1), 2.1, 1.7, c, 0.9); } };
  const sac = (c, boy, dolu = 1) => { if (dolu) B.ell(V3.add(K, [-1.2, 0, 1.6]), B.AX, [2.9, 2.8, 3], c); for (let i = -2; i <= 2; i++) B.limb(V3.add(K, [-1.6, i * 1.1, 1]), V3.add(K, [-2.8 + Math.abs(i) * 0.7, i * 1.5 + sn * 0.3, -boy - hash(V, i + 4) * 3]), 0.95, 0.35, c, 0.85 + (i & 1) * 0.15); };
  if (V === 0) { const c = C3('#4f5f6e'); pac(C3('#3a3a38')); etek(c, 13); govde(c, 1.04); kol(c, 1.7); }
  if (V === 1) { const c = C3('#8a6a4e'); etek(C3('#6a4a58'), 15, 4.4); govde(c); kol(c, 1.4); sac(C3('#4a2f22'), 11); }
  if (V === 2) { const c = C3('#4a5f7c'), b = C3('#c08f34'); pac(c, 1.9); govde(c, 1, -1, 0.95); kol(C3('#8a7a5c'), 0.9); B.ell(V3.add(K, [-0.2, 0, 2.3]), B.AX, [3.5, 3.2, 2.6], b, 1.05); B.ell(V3.add(K, [0.4, 0, 1.1]), B.AX, [4.4, 3.8, 0.5], b, 0.85); }
  if (V === 4) { const c = C3('#d2cdbd'); pac(C3('#5a6264')); etek(c, 11); govde(c, 1.03); kol(c, 1.75); for (let i = 0; i < 6; i++) B.ball(U([2.9, hash(i, 2) * 6 - 3, 1 + i * 2]), 1.1, C3('#7d2a24'), 0.95); sac(C3('#6b6058'), 1); }
  if (V === 5) { const c = C3('#5d6a45'), m = C3('#454f36'); pac(c, 1.9); govde(c, 1.02); kol(c, 1.6); B.loft([[U([-0.5, 0, 5]), 3.5, 4.9], [U([-0.4, 0, 13]), 3.7, 5.6]], X, m, 0.92); for (const s of [-1, 1]) B.box(U([3, s * 3.2, 5.4]), X, [0.9, 1.2, 1.6], c, 0.85); B.ell(V3.add(K, [-0.3, 0, 1.9]), B.AX, [3.8, 3.5, 3], m, 1.05); }
  if (V === 6) { const c = C3('#8b8068'); pac(C3('#4d4a48'), 1.7); govde(c, 1.02, -4); kol(c, 1.6); B.ball(U([-2.8, 0, 13]), 3.4, c, 0.9); sac(C3('#cfcabd'), 6, 0); for (let i = -1; i <= 1; i++) B.limb(V3.add(K, [2, i, -3]), V3.add(K, [2.6, i * 0.8, -8]), 0.8, 0.3, C3('#cfcabd'), 0.95); }
  if (V === 7) { const c = C3('#8a5444'); pac(C3('#3d3d42'), 1.8); govde(c, 1.25); B.ell(U([1.4, 0, 3.6]), X, [4.8, 6.4, 5], c, 1); B.ell(U([4.6, 0, 0.4]), X, [1.8, 3.8, 1.8], C3('#b3a899'), 1); kol(c, 0.8); B.limb(U([0, 0, 15]), V3.add(K, [-0.6, 0, -2]), 2.8, 2.4, C3('#b3a899'), 0.95); }
  if (V === 8) { const c = C3('#3b3b46'); pac(c, 1.9); govde(c, 1.02, -3); kol(c, 1.8); B.limb(U([2.7, 0, 15]), U([4.6, sn * 0.4, 4]), 0.7, 1.1, C3('#9a322c'), 1.1); for (const s of [-1, 1]) B.limb(U([2.6, s * 0.8, 15.6]), U([2.9, s * 1.8, 12]), 0.8, 0.5, C3('#cfc8b8'), 1); sac(C3('#2b2320'), 1); }
  if (V === 9) { const c = C3('#7a6436'); pac(C3('#44505c'), 1.8); govde(c, 1.05); kol(c, 1.8); B.ell(V3.add(K, [-1.5, 0, 0.9]), B.AX, [3.5, 3.6, 4.4], c, 0.95); B.ell(U([-1.6, 0, 16]), X, [3, 4.4, 2.2], c, 0.85); }
}
{ const b0 = buildTur; buildTur = (type, p, ang) => {
  const T = TUR[type], B = Body; if (type === 'suskun') { buildSuskun(type, p, ang); return giydirSuskun(p); } if (type !== 'kosucu' && type !== 'cigirtkan' && type !== 'tukuren') return b0(type, p, ang);
  const bg = B.begin, sn = Math.sin(p.f / 12 * T2), cs = Math.cos(p.f / 12 * T2), at = p.atk || 0, [a, b, h] = T.sx.map(v => v * T.z); B.begin = function (q) { bg.call(this, q); const w = this.view; this.view = ([f, r, u]) => w([f * a, r * b, u * h]); };
  try {
    if (type === 'kosucu') return buildKosucu(p, ang); buildSuskun(type === 'cigirtkan' ? type : 'suskun', { ...p, v: 3 }, ang); const K = B.kafa, SK = C3('#c0ab9c'), IN = C3('#22080a'), KM = C3('#e8dec8'), RED = C3('#8a3a36');
    if (type === 'cigirtkan') { // çenesi ikiye yarılmış, boğazı göğsüne kadar açık
      const ac = 1 + at * 1.1 + Math.abs(cs) * 0.25; B.ell(V3.add(K, [2.2, 0, -3.6]), B.AX, [1.6, 1.7 * ac, 4.4 + at], IN, 1.2); B.ell(V3.add(K, [2.4, 0, -4.4]), B.AX, [1.3, 0.9 * ac, 2.8], RED, 1);
      for (const s of [-1, 1]) { const u = V3.add(K, [1.2, s * 2, -1.2]), e = V3.add(K, [3.6 + at, s * (2.6 + ac * 2.2), -7.4 + at * 1.5]); B.limb(u, e, 1.35, 0.9, SK, 1); for (let i = 0; i < 5; i++) { const q = V3.mix(u, e, 0.2 + i * 0.19); B.limb(q, V3.add(q, [0.9, -s * 1.7, 0.3]), 0.42, 0.15, KM, 1.25); } for (const [f, z] of [[0.5, 1], [0.8, -1]]) B.limb(V3.mix(u, e, f), V3.add(K, [0.6, s * 1.6, -8 + z]), 0.4, 0.3, RED, 0.9); }
      B.ball(V3.add(K, [0.8, 0, -8.6]), 2.4 + at * 2 + Math.abs(cs) * 0.5, C3('#a8746a'), 1); for (let i = -3; i <= 3; i++) B.limb(V3.add(K, [-1.4, i * 0.8, 2]), V3.add(K, [-4.4, i * 1.5 + sn * 0.4, -7 - (i & 1) * 3]), 0.7, 0.22, C3('#3a2a26'), 0.95);
    } else { // şişkin, damarlı zehir kesesi; ağızdan sızan balgam
      const G_ = C3('#8d8f5c'), P_ = C3('#c4c384'), DM = C3('#6a4f48'), sis = 1 + Math.abs(cs) * 0.04 + at * 0.1; if (p.sleep) return; B.ell([4, 0, 27], B.AX, [5.8 * sis, 6.4 * sis, 7.2 * sis], G_, 1); B.ell([4.8, 0, 20.8], B.AX, [3.8, 4.6, 3], G_, 0.8);
      for (let i = 0; i < 6; i++) { const g = -1.2 + i * 0.48, e = q => [4 + Math.cos(g) * 5.7 * sis * Math.cos(q), Math.sin(g) * 6.3 * sis * Math.cos(q), 27 + Math.sin(q) * 7]; B.limb(e(0.8), e(0.1), 0.4, 0.55, DM, 0.95); B.limb(e(0.1), e(-0.6), 0.55, 0.3, DM, 0.9); } for (let i = 0; i < 6; i++) { const g = hash(i, 1) * 2.4 - 1.2, u = hash(i, 2) * 9 - 4; B.ball([4 + Math.cos(g) * 5.5, Math.sin(g) * 6, 27 + u], 0.7 + hash(i, 3) * 0.7, P_, 1.1); }
      for (const s of [-1, 1]) B.ball(V3.add(K, [1.4, s * 2.2, -3]), 1.8 + at * 1.8, G_, 1); B.ell(V3.add(K, [2.6, 0, -2]), B.AX, [1, 1.3, 1.4 + at], IN, 1.1); for (let i = 0; i < 3; i++) B.limb(V3.add(K, [3, i - 1, -3]), V3.add(K, [3.4, i - 1, -7 - i % 2 * 2 + sn]), 0.42, 0.22, P_, 1.1);
    }
  } finally { B.begin = bg; }
}; }
// Yerde de aynı beden: her tür kendi gövdesiyle yatar
{ const o = drawCorpse; drawCorpse = (c, X, Y, b, k) => {
  if (b.mz || !['suskun', 'kosucu', 'cigirtkan', 'tukuren', 'dev', 'bogulan'].includes(b.mon)) return o(c, X, Y, b, k); const ty = b.mon, D = (hash(b.x, b.y, 4) * 16) | 0, v = ty === 'suskun' ? b.v === undefined ? hash(b.x, b.y) * 10 | 0 : b.v : 0, T = TUR[ty], yan = ty === 'kosucu'; let ox, oy;
  const s = bakeBody(`L${ty}${v}|${D}`, () => { const bg = Body.begin; ox = Body.OX; oy = Body.OY; Body.begin = function (a) { bg.call(this, a); const w = this.view, p = w([yan ? 0 : -26, 0, 3]); this.view = yan ? ([f, r, u]) => w([f, r * 1.1, u * 0.42]) : ([f, r, u]) => w([u, r, Math.max(0, f) * 0.7 + 1]); this.OX = Math.round(ox + p[0] * Body.Z); this.OY = Math.round(oy - p[1] * Body.Z); }; try { buildTur(ty, { f: 0, v, atk: 0 }, D / 16 * T2); } finally { Body.begin = bg; } }, { sh: 13, tone: T && ((r, g, b) => [Math.min(255, r * T.ton[0]), Math.min(255, g * T.ton[1]), Math.min(255, b * T.ton[2])]), after: () => { Body.OX = ox; Body.OY = oy; } });
  Pix.put(c, s, X, Y, false, k * 0.92); if (koku(b)) o(c, X, Y, { ...b, yalniz: 1 }, k);
}; }

// ---------- İNSAN BOSSLAR VE KARST ----------
WEAR.karst = boya(WEAR.palto, [0.86, 0.92, 0.62], '#5f6648'); WEAR.karst.thick = WEAR.palto.thick;
HEADW.karst = E => { const c = C3('#4d5538'), k = C3('#1d1f1c'), g = C3('#c9a24a'); E([-0.5, 0, 3.6], [4.9, 4.8, 1.3], c, 1.08); E([-0.3, 0, 2.2], [3.8, 3.6, 1.2], C3('#8a2f28'), 1); E([3.5, 0, 1.5], [2, 2.9, 0.45], k, 1.2); E([4, 0, 3], [0.6, 1, 1], g, 1.3); };
const EKLE = {
  karst(B) { const g = C3('#c9a24a'), r = C3('#9a3228'); for (const s of [-1, 1]) { B.ell([0, s * 6, 42.5], B.AX, [2.4, 2, 0.9], g, 1.1); for (let i = -1; i <= 1; i++) B.limb([i * 1.2, s * 7.4, 42], [i * 1.3, s * 7.8, 39.6], 0.45, 0.35, g, 1); } B.limb([3, -4.4, 41], [3.8, 4, 27], 1.1, 1.1, r, 1.05); for (let i = 0; i < 3; i++) B.ball([4.3, 1.6 + i * 1.3, 37.5], 0.7, i % 2 ? C3('#b8bcc0') : g, 1.25); },
  madenci(B, sn, at) { // sırtına kaya işlemiş, sol kolu taş olmuş
    const T = C3('#6a665f'), K = C3('#3b3936'), M = C3('#d8883a'); for (let i = 0; i < 11; i++) { const y = (hash(i, 1) - 0.5) * 13, u = 28 + hash(i, 2) * 15; B.box([-4.6 - hash(i, 3) * 3.4, y, u], [V3.nrm([1, hash(i, 4) - 0.5, 0.4]), V3.nrm([0.4 - hash(i, 5), 1, 0]), [0, 0, 1]], [2 + hash(i, 6) * 1.8, 1.8 + hash(i, 7) * 1.6, 2 + hash(i, 8) * 2.4], i % 4 ? T : K, 0.9 + hash(i, 9) * 0.3); } for (let i = 0; i < 4; i++) B.ball([-7.6, -4 + i * 2.6, 30 + (i * 5) % 11], 0.8, M, 1.4);
    const o = [0, -6.4, 40], d = [1.5, -11, 28 + sn * 0.4], e = [6 + at * 6, -10.5, 13 + at * 14]; B.ball(o, 3.8, T, 0.95); B.limb(o, d, 3, 2.8, T, 0.95); B.limb(d, e, 3, 3.6, K, 1.2); B.ball(e, 4.6, T, 1); for (const q of [-1, 0, 1]) B.ball(V3.add(e, [3, q * 2.6, -1.8]), 1.7, T, 1.12);
  },
  sofor(B, sn, at) { // binen kimse inmedi: sırtından yolcuların elleri uzanıyor
    const S = C3('#b3a694'), D = C3('#7d7263'); for (let i = 0; i < 7; i++) { const s = i % 2 ? 1 : -1, u = 26 + i * 2.6, w = Math.sin(sn * 1.4 + i) * 1.6, a = [-3, s * 3, u], d = [-8 - i % 3 * 2, s * (9 + i % 3 * 2), u + 5 + w], e = [-1 + (i % 3) * 3 + at * 8, s * (11 + i % 2 * 3), u + 10 + i % 3 * 3 + w - at * 6]; B.limb(a, d, 1.5, 1.2, i % 3 ? S : D, 0.95); B.limb(d, e, 1.2, 0.85, i % 3 ? S : D, 1); for (const q of [-1, 0, 1]) B.limb(e, V3.add(e, [2.2, q * 1.1 - s * 0.6, 1.2]), 0.5, 0.25, S, 1.05); }
    const dm = C3('#2a2b2e'), m = [7.5, 0, 31]; for (let i = 0; i < 14; i++) { const a = i / 14 * T2, b = (i + 1) / 14 * T2, R = 5.2; B.limb([m[0], Math.cos(a) * R, m[2] + Math.sin(a) * R], [m[0], Math.cos(b) * R, m[2] + Math.sin(b) * R], 0.8, 0.8, dm, 1.3); } for (const a of [0.5, 2.6, 4.7]) B.limb(m, [m[0], Math.cos(a) * 5, m[2] + Math.sin(a) * 5], 0.6, 0.6, dm, 1.1); B.ball(m, 1.2, C3('#8d8f94'), 1.1);
  },
  yuzsuz(B, sn) { // çaldığı yüzleri üstünde taşır
    const M = C3('#e2dacb'), K = C3('#2a2422'), IP = C3('#6a4a3a'); for (let i = 0; i < 7; i++) { const a = i / 7 * T2 + 0.5, R = 6.8, u = 17 + (i * 7) % 20 + sn * 0.3, f = Math.cos(a), r = Math.sin(a), q = [f * R * 0.8, r * R, u]; B.limb([f * 3, r * 4, u + 4], q, 0.45, 0.45, IP, 1); const ax = [V3.nrm([f, r, 0.1]), V3.nrm([-r, f, 0]), [0, 0, 1]]; B.ell(q, ax, [0.9, 2.1, 2.8], M, 1.05 - (i % 3) * 0.12); for (const s of [-1, 1]) B.ell(V3.add(q, V3.add(V3.mul(ax[0], 0.8), V3.add(V3.mul(ax[1], s * 0.8), [0, 0, 0.6]))), ax, [0.4, 0.45, 0.35], K, 1); B.ell(V3.add(q, V3.add(V3.mul(ax[0], 0.8), [0, 0, -1.3])), ax, [0.35, 0.5, 0.6], K, 1); }
    for (const s of [-1, 1]) { const o = [-1, s * 4.6, 37], d = [-1, s * 11, 27], e = [5 + sn, s * 12, 9]; B.limb(o, d, 1.1, 0.9, M, 0.85); B.limb(d, e, 0.9, 0.6, M, 0.85); for (const q of [-1, 0, 1]) B.limb(e, V3.add(e, [1.8, q * 1.4, -5]), 0.45, 0.18, M, 0.95); }
  },
};
LOOKS.karst.giyG = 'karst|karst'; LOOKS.madenci.olcek = 1.36; LOOKS.sofor.olcek = 1.34; LOOKS.yuzsuz.olcek = 1.24; for (const k in EKLE) LOOKS[k].ekle = k;
{ const o = buildHuman; buildHuman = function (L, p, ang) { o(L, p, ang); if (L.ekle && !p.down && !p.stage) EKLE[L.ekle](Body, Math.sin(p.f / 8 * T2), p.act === 'atk' ? Math.sin(p.q * Math.PI) : 0); }; }
{ const o = drawPerson; drawPerson = (c, X, Y, L, p) => o(c, X, Y, L, L && L.giyG ? { ...p, armor: L.giyG } : p); }
