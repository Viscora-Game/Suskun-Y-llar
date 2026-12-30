'use strict';
// Yeni türler: Sürünen, Sırık, Şişkin, Kabuklu, Yapışık, yaban domuzu, başıboş köpek, Kızıl Kasap.

Object.assign(FOES, {
  surunen: { n: 'Sürünen', hp: 15, s: { str: 4, agi: 5, per: 1, cha: 0 }, w: { n: 'Tırnak', melee: 1, dmg: [4, 7], ap: 3, noise: 0, kan: 35 }, ap: 7, monster: 1, xp: 14 },
  sirik: { n: 'Sırık', hp: 27, s: { str: 5, agi: 4, per: 2, cha: 0 }, w: { n: 'Uzun kol', melee: 1, reach: 2, dmg: [6, 10], ap: 4, noise: 0 }, ap: 8, monster: 1, xp: 30 },
  siskin: { n: 'Şişkin', hp: 21, s: { str: 5, agi: 1, per: 1, cha: 0 }, w: { n: 'Gövde', melee: 1, dmg: [5, 8], ap: 4, noise: 0 }, ap: 6, monster: 1, xp: 22 },
  kabuk: { n: 'Kabuklu', hp: 34, s: { str: 7, agi: 1, per: 1, cha: 0 }, w: { n: 'Kafa', melee: 1, dmg: [8, 13], ap: 5, noise: 0, it: 1 }, ap: 7, monster: 1, def: 5, xp: 40 },
  ikiz: { n: 'Yapışık', hp: 42, s: { str: 6, agi: 4, per: 2, cha: 0 }, w: { n: 'Dört pençe', melee: 1, dmg: [6, 10], ap: 3, noise: 0 }, ap: 10, monster: 1, def: 1, xp: 42 },
  domuz: { n: 'Yaban Domuzu', hp: 28, s: { str: 6, agi: 5, per: 2, cha: 0 }, w: { n: 'Diş', melee: 1, dmg: [7, 11], ap: 4, noise: 0, it: 1 }, ap: 9, hayvan: 1, def: 1, xp: 18 },
  kopek: { n: 'Başıboş Köpek', hp: 12, s: { str: 3, agi: 8, per: 4, cha: 0 }, w: { n: 'Diş', melee: 1, dmg: [3, 6], ap: 3, noise: 0, kan: 15 }, ap: 10, hayvan: 1, xp: 9 },
  kizilkasap: { n: 'Kızıl Kasap', hp: 40, s: { str: 8, agi: 2, per: 2, cha: 1 }, weapon: 'balyoz', look: 'kizilkasap', def: 2, xp: 45, giy: ['deriyelek', 'bezmaske'] },
});
if (!ITEMS.deriyelek) FOES.kizilkasap.giy = ['ceket', 'bezmaske'];
LOOKS.kizilkasap = { skin: '#b07c5c', hair: '#1f1814', coat: '#6b2b26', pants: '#2b2624', scarf: '#c23a2c', big: 1, beard: 1, apron: '#8b7a62' };
Object.assign(HIZ, { surunen: 2.5, sirik: 3, siskin: 1.9, kabuk: 2.1, ikiz: 3.5, domuz: 4.4, kopek: 4.9 });
Object.assign(VURUS, { surunen: [0.45, 1.2], sirik: [0.75, 1.5], siskin: [0.7, 1.7], kabuk: [0.9, 1.9], ikiz: [0.42, 0.85], domuz: [0.5, 1.6], kopek: [0.3, 1.1] });
Object.assign(TUR, { surunen: { z: 1, sx: [1, 1, 1], ton: [1, 0.9, 0.84] }, sirik: { z: 1, sx: [1, 1, 1], ton: [0.86, 0.92, 1.04] }, siskin: { z: 1, sx: [1, 1, 1], ton: [0.98, 0.98, 0.78] }, kabuk: { z: 1, sx: [1, 1, 1], ton: [1, 0.96, 0.9] }, ikiz: { z: 1, sx: [1, 1, 1], ton: [1.04, 0.84, 0.86] } });
for (const k of ['surunen', 'sirik']) CANAVAR_P[k] = ['suskun', k === 'sirik' ? '#4a6a8a' : '#8a4a3a', 0.2]; CANAVAR_P.siskin = ['cigirtkan', '#b0b04a', 0.3]; CANAVAR_P.kabuk = ['koro', '#7a6a58', 0.25]; CANAVAR_P.ikiz = ['koro', '#a04a5a', 0.25]; CANAVAR_P.domuz = CANAVAR_P.ayi; CANAVAR_P.kopek = CANAVAR_P.kurt; if (typeof HAYVAN !== 'undefined') HAYVAN.push('domuz', 'kopek');
const YENI_TUR = ['surunen', 'sirik', 'siskin', 'kabuk', 'ikiz'];
Object.assign(CODEX, {
  surunen: { g: 'Yaratıklar', n: 'Sürünen', t: 'Bacakları kalmamış. Kollarıyla çeker kendini. Otların arasında geç görülür, bileğinden yakalar ve kanatır.\n\nÇabuk ölür. Asıl tehlike, ona bakarken arkandan geleni duymamak.' },
  sirik: { g: 'Yaratıklar', n: 'Sırık', t: 'İki insan boyunda, ince, eğik. Kolları dizinden aşağı iner. Sen ona yetişmeden o sana yetişir.\n\nDibine gir ya da uzaktan vur. En kötü yer tam ortası.' },
  siskin: { g: 'Yaratıklar', n: 'Şişkin', t: 'Karnı davul gibi gerilmiş. Yavaş yürür, içinden su sesi gelir.\n\nÖlünce patlar ve iki metre içindeki herkesi yakar. Diğer Suskunları da. Kalabalığın ortasında vurmak iyi bir fikirdir.' },
  kabuk: { g: 'Yaratıklar', n: 'Kabuklu', t: 'Yıllarca yıkıntının altında yatmış. Saclar, taşlar ve bir trafik levhası sırtına işlemiş. Zırhı 5.\n\nBıçak işlemez. Balyoz, tüfek ya da arkanı dönüp gitmek işler.' },
  ikiz: { g: 'Yaratıklar', n: 'Yapışık', t: 'Sırt sırta ölmüş iki kişi. Dört kol, iki ağız, tek açlık. Arkasından yaklaşamazsın çünkü arkası yok.\n\nHızlı vurur. Yalnızken uzak dur.' },
  domuz: { g: 'Yaratıklar', n: 'Yaban Domuzu', t: 'Bahçeleri kazan iri bir hayvan. Rahat bırakırsan bırakır. Hücuma kalkarsa seni yere iter. Eti boldur.' },
  kopek: { g: 'Yaratıklar', n: 'Başıboş Köpek', t: 'Sahipleri öldü, torunları sürü oldu. Tek başına korkak, üçü birden cesurdur.' },
  kizilkasap: { g: 'Yaratıklar', n: 'Kızıl Kasap', t: 'Kızıl Bez\'in et kesen iri adamları. Balyozu ağır, adımı kısadır. Vurduğunda yerinden oynarsın.' },
});

// ---------- BEDENLER ----------
const TURK = {
  surunen(p, ang) {
    const B = Body; B.begin(ang); const T = p.f / 12 * T2, sn = Math.sin(T), cs = Math.cos(T), at = p.atk || 0, w = p.walk, sl = p.sleep, SK = C3('#b5a797'), DK = C3('#5a463c'), ET = C3('#8a3430'), IN = C3('#22080a'), KM = C3('#e6dcc4'), BEZ = C3('#54606c');
    const kal = [-7 + (w ? sn : 0), sn * 0.8, 4], om = [6 + at * 3, sn * 0.5, 7.5 + at * 5 + (w ? Math.abs(cs) * 1.4 : 0) - (sl ? 3 : 0)], ax = [[0, 0, 1], [0, 1, 0], [1, 0, 0]];
    for (let i = 0; i < 5; i++) { const y = (i - 2) * 1.7; let a = [-8, y * 0.7, 3]; for (let k = 1; k < 5; k++) { const b = [-8 - k * (3 + (i & 1)), y + Math.sin(T + i + k) * 1.3, Math.max(0.7, 3 - k)]; B.limb(a, b, 1.3 - k * 0.2, 1.1 - k * 0.2, i % 2 ? ET : IN, 1.1); a = b; } }
    B.loft([[V3.add(kal, [-1.5, 0, 0]), 2, 3], [V3.mix(kal, om, 0.4), 2.5, 3.3], [V3.mix(kal, om, 0.8), 3.6, 5], [V3.add(om, [1.5, 0, 0]), 2.8, 4.4]], ax, SK); B.loft([[V3.add(kal, [0, 0, 0.3]), 2.7, 3.6], [V3.mix(kal, om, 0.55), 3.2, 4.4]], ax, BEZ, 0.95);
    for (let i = 0; i < 7; i++) B.ball(V3.add(V3.mix(kal, om, i / 6), [0, 0, 3.4]), 0.85, KM, 0.95);
    for (const s of [-1, 1]) { const f = T + (s > 0 ? 0 : Math.PI), sh = V3.add(om, [0.6, s * 4.4, 0]), h = at > 0.15 ? [17 + at * 6, s * (5 - at * 2), 3 + at * 13] : sl ? [15, s * 5, 1] : [om[0] + 8 + (w ? Math.cos(f) * 6 : s), s * 6.6, 1 + (w ? Math.max(0, -Math.sin(f)) * 5 : 0)], [e, a] = ik(sh, h, 10.5, 11, [-0.4, s, 0.9]); B.ball(sh, 2, SK); B.limb(sh, e, 1.8, 1.3, SK); B.ball(e, 1.5, SK, 1.05); B.limb(e, a, 1.3, 0.95, SK); for (const q of [-1, 0, 1]) { const k = V3.add(a, [2.3, q * 1.2, -0.3]); B.limb(a, k, 0.6, 0.4, DK); B.limb(k, V3.add(k, [1.7, q * 0.3, -0.6]), 0.4, 0.2, KM, 1.1); } }
    const hd = V3.add(om, [6.5 + at * 2, sn * 0.8, sl ? -2 : 3.6]); B.limb(om, hd, 1.8, 1.5, SK, 0.9); B.ell(hd, B.AX, [3.1, 2.7, 3.3], SK, 1.06); B.ell(V3.add(hd, [2, 0, -1.9 - at]), B.AX, [1.6, 1.5, 1.1 + at * 1.5], IN, 1.2); for (const s of [-1, 1]) B.ell(V3.add(hd, [2.5, s * 1.1, 0.7]), B.AX, [0.6, 0.8, 0.6], DK, 0.7); for (let i = -2; i <= 2; i++) B.limb(V3.add(hd, [-1.4, i, 2.2]), V3.add(hd, [-4.5, i * 2, -3]), 0.7, 0.3, C3('#3a2c24')); B.kafa = hd;
  },
  sirik(p, ang) {
    const B = Body; B.begin(ang); const T = p.f / 12 * T2, sn = Math.sin(T), cs = Math.cos(T), at = p.atk || 0, w = p.walk, sl = p.sleep, SK = C3('#a9adb0'), DK = C3('#4e5358'), IN = C3('#1a0c10'), KM = C3('#e6dcc4'), BEZ = C3('#5c5148'), SAC = C3('#24201f'), AX = B.AX, H = sl ? 14 : 34 - (w ? Math.abs(cs) : 0);
    const kal = [-3, 0, H], om = [2 + at * 4 + (sl ? 6 : 0), sn * 0.6, H + 17 - at * 3 - (sl ? 5 : 0)];
    for (const s of [-1, 1]) { const f = T + (s > 0 ? 0 : Math.PI), ft = w ? [Math.cos(f) * 8, s * 2.6, 1.2 + Math.max(0, -Math.sin(f)) * 5] : [s * 1.5, s * 3.4, 1.2], hp = V3.add(kal, [0, s * 2, 0]), [k, a] = ik(hp, ft, 17.5, 17.5, [1, s * 0.3, 0.2]); B.limb(hp, k, 1.9, 1.15, SK, 0.9); B.ball(k, 1.6, SK); B.limb(k, a, 1.15, 0.8, SK, 0.9); B.limb(a, V3.add(a, [4, s * 0.6, -0.5]), 0.95, 0.55, DK); B.limb(hp, V3.mix(hp, k, 0.7), 2.4, 1.9, BEZ, 0.9); }
    B.loft([[V3.add(kal, [0, 0, -1]), 1.8, 2.7], [V3.mix(kal, om, 0.4), 1.5, 2.1], [V3.mix(kal, om, 0.75), 2.3, 3.4], [om, 2.1, 3.7]], AX, SK); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) B.ell(V3.add(V3.mix(kal, om, 0.42 + i * 0.09), [1.5, s * 1.9, 0]), AX, [0.7, 1.3, 0.35], SK, 0.7);
    for (let i = 0; i < 7; i++) { const y = (i - 3) * 1; B.limb(V3.add(V3.mix(kal, om, 0.5), [1.6, y, 0]), V3.add(kal, [2 + sn * 0.6, y * 1.4, -7 - hash(i, 4) * 7]), 0.9, 0.35, BEZ, 0.85 + (i & 1) * 0.2); }
    for (const s of [-1, 1]) { const f = T + (s > 0 ? Math.PI : 0), sh = V3.add(om, [0, s * 4, -0.6]), h = sl ? [12, s * 6, 1.5] : [6 + (w ? Math.cos(f) * 6 : sn) + at * 20, s * (5.6 - at * 2), mix3(H - 19, H + 6, at)], [e, a] = ik(sh, h, 19, 20, [-1, s * 0.7, 0]); B.ball(sh, 1.7, SK); B.limb(sh, e, 1.3, 1, SK); B.ball(e, 1.35, SK, 1.05); B.limb(e, a, 1.05, 0.75, SK); const d = V3.nrm(V3.sub(a, e)); for (let q = -1.5; q <= 1.5; q++) { const k = V3.add(a, V3.add(V3.mul(d, 3.8), [0.4, q, 0])); B.limb(a, k, 0.55, 0.4, SK, 0.85); B.limb(k, V3.add(k, V3.mul(d, 3)), 0.4, 0.2, DK, 1.1); } }
    const hd = V3.add(om, [5 + at * 3, sn * 1.2, sl ? 1 : 5.5]); B.limb(om, V3.add(hd, [-1, 0, -1.6]), 1.4, 1.1, SK, 0.9); B.ell(hd, AX, [2.6, 2.2, 3.7], SK, 1.08); B.ell(V3.add(hd, [2.1, 0, -1.7 - at * 0.8]), AX, [0.8, 1, 1.5 + at * 1.6], IN, 1.2); for (const s of [-1, 1]) B.ell(V3.add(hd, [2.1, s, 0.8]), AX, [0.6, 0.7, 0.8], IN, 1.1); for (let i = -3; i <= 3; i++) B.limb(V3.add(hd, [-0.8, i * 0.7, 2.8]), V3.add(hd, [-1.8 + Math.abs(i) * 0.7, i * 1.15 + sn * 0.4, -8 - hash(i + 4, 2) * 4]), 0.95, 0.4, SAC, 0.9 + (i & 1) * 0.2); B.kafa = hd;
  },
  siskin(p, ang) {
    const B = Body; B.begin(ang); const T = p.f / 12 * T2, sn = Math.sin(T), cs = Math.cos(T), at = p.atk || 0, w = p.walk, sl = p.sleep, SK = C3('#bcb08c'), DK = C3('#6d6648'), IRN = C3('#c9c24a'), KZ = C3('#9a4a3a'), IN = C3('#2a100c'), BEZ = C3('#4b5560'), AX = B.AX, u = (sl ? 13 : 23) + (w ? Math.abs(cs) * 1.2 : 0), sal = w ? cs * 1.4 : 0, k = 1 + sn * 0.035;
    for (const s of [-1, 1]) { const f = T + (s > 0 ? 0 : Math.PI), ft = w ? [Math.cos(f) * 4.5, s * 5, 1.3 + Math.max(0, -Math.sin(f)) * 3] : [0.5 * s, s * 5.6, 1.3], hp = [0, s * 4, u - 6]; B.limb(hp, V3.mix(hp, ft, 0.55), 3.6, 2.8, BEZ, 0.9); B.limb(V3.mix(hp, ft, 0.5), ft, 2.6, 2.1, SK, 0.9); B.ell(V3.add(ft, [1.6, 0, -0.2]), AX, [3, 1.9, 1.2], DK, 0.85); }
    B.ell([1, sal, u + 1], AX, [11.4 * k, 11.8 * k, 11.2 * k], SK, 1); B.ell([0, sal, u - 7], AX, [8.6, 9.4, 4], BEZ, 0.9); B.ell([-1, sal * 0.6, u + 11.5], AX, [6, 8, 4.4], SK, 0.98);
    for (let i = 0; i < 16; i++) { const a = (hash(i, 2) - 0.5) * 2.6, z = hash(i, 3) * 1.5 - 0.55, r = 11.2 * k, c = Math.cos(z); B.ball([1 + Math.cos(a) * c * r, sal + Math.sin(a) * c * r, u + 1 + Math.sin(z) * r], 0.9 + hash(i, 5) * 1.7 + (i % 3 ? 0 : sn * 0.35), i % 4 ? IRN : KZ, 1.15); }
    for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.36; B.limb([1 + Math.cos(a) * 11.2 * k, sal + Math.sin(a) * 11.2 * k, u + 4], [1 + Math.cos(a) * 10 * k, sal + Math.sin(a) * 10.4 * k, u - 5], 0.45, 0.3, KZ, 0.9); }
    for (const s of [-1, 1]) { const sh = [0, s * 8, u + 11], h = [7 + at * 10 + (w ? Math.cos(T + (s > 0 ? Math.PI : 0)) * 2 : 0), s * (13 - at * 5), u + 1 + at * 9], [e, a] = ik(sh, h, 8.5, 9, [-0.3, s, -0.5]); B.limb(sh, e, 2.7, 2.1, SK); B.limb(e, a, 2, 1.5, SK, 0.95); for (const q of [-1, 0, 1]) B.limb(a, V3.add(a, [2.4, q, -1.2]), 0.65, 0.4, DK); }
    const hd = [4 + at * 2, sal * 0.7, u + 16.5 + sn * 0.3 - (sl ? 2 : 0)]; B.ell(hd, AX, [3.3, 3.2, 3.6], SK, 1.08); B.ell(V3.add(hd, [0, 0, -2.6]), AX, [4, 4.6, 2.2], SK, 0.94); B.ell(V3.add(hd, [2.7, 0, -1.4 - at]), AX, [1.1, 1.8, 0.8 + at * 1.6], IN, 1.2); for (const s of [-1, 1]) B.ell(V3.add(hd, [2.6, s * 1.3, 0.9]), AX, [0.6, 0.7, 0.45], DK, 0.7); B.kafa = hd;
  },
  kabuk(p, ang) {
    const B = Body; B.begin(ang); const T = p.f / 12 * T2, sn = Math.sin(T), cs = Math.cos(T), at = p.atk || 0, w = p.walk, sl = p.sleep, SK = C3('#a89a88'), DK = C3('#4e443a'), IN = C3('#22080a'), PAS = C3('#8a4f30'), SAC = C3('#6e7a80'), TAS = C3('#77726a'), KRM = C3('#b03a2e'), BYZ = C3('#d8d4c6'), AX = B.AX, u = (sl ? 7 : 13) + (w ? Math.abs(cs) * 0.9 : sn * 0.2), lg = at * 5;
    for (const [f, s, o] of [[1, 1, 0], [1, -1, 0.5], [-1, 1, 0.5], [-1, -1, 0]]) { const c = T + o * T2, hx = f * 7.5 + (f > 0 ? lg * 0.5 : 0), hp = [hx, s * 7, u], ft = [hx + (w ? Math.cos(c) * 4 : f * 1.5) + (f > 0 ? 2 : -2), s * 10, 1.2 + (w ? Math.max(0, -Math.sin(c)) * 3.4 : 0)], [k, a] = ik(hp, ft, 8.5, 9, [f * 0.3, s * 1.2, 0.8]); B.limb(hp, k, 3, 2.3, SK, 0.9); B.ball(k, 2.3, SK); B.limb(k, a, 2.2, 1.6, SK, 0.9); for (const q of [-1, 0, 1]) B.limb(a, V3.add(a, [2.6, q * 1.3, -0.3]), 0.8, 0.4, DK); }
    B.ell([lg * 0.3, 0, u + 1], AX, [13, 9.4, 6], SK, 0.88); B.ell([-1 + lg * 0.3, 0, u + 4], AX, [13.4, 10.6, 9.6], TAS, 0.72);
    const pl = (a, e, by, c, m = 1) => { const n = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)], t = V3.nrm([-Math.sin(a), Math.cos(a), 0]), q = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]], P = [-1 + lg * 0.3 + n[0] * 13.2, n[1] * 10.6, u + 4 + n[2] * 9.6]; B.box(P, [n, t, q], by, c, m); };
    for (let i = 0; i < 9; i++) pl(i / 9 * T2 + 0.2, 0.22, [1, 3.6, 3.4], [PAS, SAC, TAS][i % 3], 0.85 + hash(i, 3) * 0.3); for (let i = 0; i < 6; i++) pl(i / 6 * T2, 0.82, [1.1, 3.9, 3.6], [SAC, TAS, PAS][i % 3], 0.95 + hash(i, 5) * 0.25); pl(0, 1.5, [1.2, 4.4, 4.4], PAS, 1.12); for (let i = 0; i < 9; i++) pl(hash(i, 8) * T2, 0.3 + hash(i, 9), [1.9, 0.8, 0.8], TAS, 1.1);
    const L = [-5, 3, u + 13]; B.limb(L, V3.add(L, [-3, 2, 11]), 0.6, 0.6, SAC, 1.1); const M = V3.add(L, [-3.4, 2.4, 13.4]); B.ell(M, [V3.nrm([1, -0.5, 0.2]), V3.nrm([0.5, 1, 0]), [0, 0, 1]], [0.6, 4.4, 4.4], KRM, 1.1); B.ell(V3.add(M, [0.6, -0.3, 0]), [V3.nrm([1, -0.5, 0.2]), V3.nrm([0.5, 1, 0]), [0, 0, 1]], [0.4, 3, 0.9], BYZ, 1.2);
    const hd = [15 + lg + (sl ? -3 : 0), sn * 0.8, u + 1.5 + at * 2]; B.limb([10, 0, u + 1], hd, 3, 2.3, SK, 0.86); B.ell(hd, AX, [3.6, 3, 3], SK, 1.08); B.ell(V3.add(hd, [1.2, 0, 2]), AX, [3, 3.1, 1.6], TAS, 0.95); B.ell(V3.add(hd, [2.6, 0, -1.4 - at]), AX, [1.4, 1.7, 0.8 + at * 1.4], IN, 1.2); for (const s of [-1, 1]) B.ell(V3.add(hd, [3, s * 1.2, 0.5]), AX, [0.5, 0.6, 0.5], DK, 0.7); B.kafa = hd;
  },
  ikiz(p, ang) { // sırt sırta kaynamış iki beden
    const B = Body, bg = B.begin; let w; B.begin = function (q) { bg.call(this, q); w = this.view; this.view = ([f, r, u]) => w([f * 1.05 + 3.4, r, u]); };
    try { buildSuskun('suskun', { ...p, v: 1 }, ang); const K = B.kafa; B.begin = function () { this.view = ([f, r, u]) => w([-f * 1.05 - 3.4, -r, u * 0.93]); }; buildSuskun('suskun', { ...p, v: 2, f: (p.f + 5) % 12, atk: (p.atk || 0) * 0.7 }, ang); B.view = w; const ET = C3('#8c4a44'), DK = C3('#a8776c'), z = p.sleep ? 14 : 27; for (let i = 0; i < 14; i++) B.ell([(hash(i, 1) - 0.5) * 6, (hash(i, 2) - 0.5) * 8, z + hash(i, 3) * 17], B.AX, [2.6 + hash(i, 4) * 1.6, 2.2, 2.2 + hash(i, 5) * 1.6], i % 3 ? DK : ET, 0.95); for (let i = 0; i < 5; i++) B.limb([-3, -3 + i * 1.5, z + 3 + i * 3], [3, 3 - i * 1.5, z + 5 + i * 2.6], 0.6, 0.6, ET, 1.15); B.kafa = K; } finally { B.begin = bg; }
  },
};
{ const o = buildTur; buildTur = (type, p, ang) => TURK[type] ? TURK[type](p, ang) : o(type, p, ang); }
{ const o = drawCorpse; drawCorpse = (c, X, Y, b, k) => {
  if (b.mz || !TURK[b.mon]) return o(c, X, Y, b, k); const ty = b.mon, D = (hash(b.x, b.y, 4) * 16) | 0, dik = ty === 'sirik' || ty === 'ikiz', bas = ty === 'siskin' ? 0.34 : 0.6, T = TUR[ty]; let ox, oy;
  const s = bakeBody(`LT${ty}|${D}`, () => { const B = Body, bg = B.begin; ox = B.OX; oy = B.OY; B.begin = function (a) { bg.call(this, a); const w = this.view, q = w([dik ? -26 : 0, 0, 3]); this.view = dik ? ([f, r, u]) => w([u, r, Math.max(0, f) * 0.7 + 1]) : ([f, r, u]) => w([f, r * 1.12, u * bas]); this.OX = Math.round(ox + q[0] * B.Z); this.OY = Math.round(oy - q[1] * B.Z); }; try { TURK[ty]({ f: 0, atk: 0, sleep: ty === 'surunen' ? 1 : 0 }, D / 16 * T2); } finally { B.begin = bg; } }, { sh: 13, tone: (r, g, b) => [Math.min(255, r * T.ton[0] * 0.85), Math.min(255, g * T.ton[1] * 0.85), Math.min(255, b * T.ton[2] * 0.85)], after: () => { Body.OX = ox; Body.OY = oy; } });
  Pix.put(c, s, X, Y, false, k * 0.92); if (koku(b)) o(c, X, Y, { ...b, yalniz: 1 }, k);
}; }

// ---------- DAVRANIŞ ----------
// Şişkin ölünce patlar
{ const o = die; die = function (u) {
  o(u); if (u.type !== 'siskin') return; Snd.play('agir'); G.shake = 9; FX.smoke(u.x, u.y, 14, 34, '#aab04a', 1); FX.dust(u.x, u.y, 12, '#8c9a3e'); G.fx.push({ type: 'wave', x: u.x, y: u.y, r: 2.2, t: 0, d: 0.5, col: '#c9c24a' });
  for (const q of [...G.actors]) { if (q === u || !G.active(q) || Math.hypot(q.x - u.x, q.y - u.y) > 2.2) continue; const d = rnd(6, 10); if (C) { if (q.unit && able(q)) { G.text(q, `-${d} yanık`, '#c9c24a'); wound(q, d, u.sonVuran); } } else if (q.kind === 'party' || (q.kind === 'npc' && q.m.max)) G.yaraAl(q, d); else if (q.kind === 'foe' && canliMi(q) && !G.isPassive(q)) { q.sonVuran = u.sonVuran; G.text(q, '-' + d, '#c9c24a'); G.incit(q, d); } }
}; }
const cesit = (ty, r, t = 0) => ty === 'suskun' ? r < 0.13 ? 'surunen' : r < 0.21 ? 'siskin' : r < 0.29 ? 'sirik' : ty : ty === 'kosucu' ? r < 0.14 && t > 0 ? 'ikiz' : r < 0.24 ? 'surunen' : ty : ty === 'dev' ? r < 0.35 ? 'kabuk' : ty : ty === 'tukuren' ? r < 0.2 ? 'siskin' : ty : ty === 'kurt' ? r < 0.35 ? 'kopek' : ty : ty;
// Sonradan doğanlar: sürü, koku, gece baskını, kök
{ const o = G.actor; G.actor = function (kind, id, x, y, m, e) { if (kind === 'foe' && e && e.type && e.key === undefined && S && !G.demo && (S.mod === 'serbest' || S.level > 2)) { const ty = cesit(e.type, Math.random(), e.t || (S.day > 4 ? 1 : 0)); if (ty !== e.type) { m = this.foeStats(FOES[ty], { t: e.t || 0 }); e = { ...e, type: ty, foe: FOES[ty] }; } } return o.call(this, kind, id, x, y, m, e); }; }
{ const o = MAPS.dunya; MAPS.dunya = function () {
  const m = o.call(this), ilk = ['yol', 'market', 'karakol', 'arabalik', 'ahir'], say = {}; for (const f of m.foes) say[f.g + f.type] = (say[f.g + f.type] || 0) + 1;
  for (const f of m.foes) { if (f.dlg || f.passive || ilk.includes(f.g) || FOES[f.type].boss) continue; if (f.type === 'kizil' && say[f.g + 'kizil'] > 1) { say[f.g + 'kizil'] = 0; f.type = 'kizilkasap'; continue; } f.type = cesit(f.type, hash(f.x, f.y, 71), f.t || 0); }
  let n = 0; for (const f of m.foes.filter(f => f.type === 'geyik')) { if (n >= 5) break; for (let i = 0; i < 40; i++) { const x = f.x + (hash(i, f.x) * 24 - 12 | 0), y = f.y + (hash(i, f.y, 3) * 24 - 12 | 0); if (!m.in(x, y) || m.blocked(x, y) || m.placeAt(x, y) || Math.hypot(x - f.x, y - f.y) < 7 || m.g[y][x] !== 'grass') continue; m.foes.push({ type: 'domuz', x, y, g: 'domuz' + n, re: 4, t: f.t || 0 }); n++; break; } }
  return m;
}; }
