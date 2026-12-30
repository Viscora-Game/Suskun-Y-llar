'use strict';
// Mevsimler, hava ve vücut ısısı. Yıl 28 gün: güzle başlar, sonra kış, bahar, yaz. Hava zamandan hesaplanır, bu yüzden radyo doğru tahmin verebilir.
const MEVSIM = [{ n: 'Güz', isi: 11, d: 'Yapraklar dökülüyor. Kışa yedi gün var.' }, { n: 'Kış', isi: -3, d: 'Tarla uyur, su donar. Kalın giyin, ateşten uzaklaşma.' }, { n: 'Bahar', isi: 13, d: 'Kar çekildi. Toprak yeniden ekilir.' }, { n: 'Yaz', isi: 26, d: 'Gün sıcak. Suyunu iki katına çıkar.' }];
const HAVA = { acik: 'Açık', yagmur: 'Yağmur', firtina: 'Fırtına', kar: 'Kar', tipi: 'Tipi', sis: 'Sis' };
const mevsimNo = (gun_ = S.day) => Math.floor((Math.max(1, gun_) - 1) / 7) % 4, mevsimGun = (g = S.day) => (Math.max(1, g) - 1) % 7 + 1;
// Mutlak saatte hava: altı saatlik dilimler
function havaNe(t = S.day * 24 + S.hour) {
  if (t < 34) return 'acik'; const r = hash(Math.floor(t / 6), 77), m = mevsimNo(Math.floor(t / 24)), sec_ = (...L) => { let q = 0; for (const [k, p] of L) if (r < (q += p)) return k; return 'acik'; };
  return m === 0 ? sec_(['yagmur', 0.26], ['firtina', 0.06], ['sis', 0.14]) : m === 1 ? sec_(['kar', 0.34], ['tipi', 0.09], ['sis', 0.1]) : m === 2 ? sec_(['yagmur', 0.24], ['firtina', 0.05], ['sis', 0.1]) : sec_(['yagmur', 0.07], ['firtina', 0.08]);
}
const havaYag = () => { const h = havaNe(); return h === 'yagmur' || h === 'firtina' ? 1 : 0; };
const disIsi = (t = S.day * 24 + S.hour) => { const h = havaNe(t); return Math.round(MEVSIM[mevsimNo(Math.floor(t / 24))].isi + 5 * Math.cos((t % 24 - 15) / 24 * T2) - ({ yagmur: 3, firtina: 5, kar: 2, tipi: 7, sis: 2 }[h] || 0)); };
// Yerdeki kar: 0, 0.4, 0.75, 1
const karSev = (g = S.day) => { const m = mevsimNo(g), d = mevsimGun(g); return m === 1 ? [0, 0.4, 0.75, 1, 1, 1, 1, 0.75][d] : m === 2 && d === 1 && g > 7 ? 0.4 : 0; };

// ---------- KIYAFETİN SICAKLIĞI ----------
for (const [k, v] of Object.entries({ ceket: 5, palto: 9, yelek: 2, hurdazirh: 1, raykaput: 9, kislayelek: 4, kurkmanto: 13, kabukzirh: 4, bere: 4, migfer: 1, raymigfer: 1, bezmaske: 1, gazmaskesi: 1 })) if (ITEMS[k]) { ITEMS[k].isi = v; if (v > 1) ITEMS[k].d += ` Sıcaklık +${v}.`; }
for (const k in ITEMS) { const t = ITEMS[k]; if (t.isi === undefined && (t.type === 'armor' || t.type === 'bas')) { t.isi = t.type === 'armor' ? 4 : 2; t.d += ` Sıcaklık +${t.isi}.`; } }
const giyIsi = m => 4 + GIYSI.reduce((a, k) => a + (m[k] && ITEMS[m[k].id] && ITEMS[m[k].id].isi || 0), 0);

// ---------- VÜCUT ISISI ----------
Object.assign(G, {
  // Çevrenin ısıya etkisi, saniyede bir hesaplanır
  isiYer(taze) {
    const h = this.hero(), m = this.map; if (!h || !m) return { ek: 0, ic: 0, ates: 0 }; if (!taze && this.isiO && this.time - this.isiO.t < 1 && this.time >= this.isiO.t) return this.isiO; let ek = 0, ic = 0, ates = 0; const e = typeof binek === 'function' && binek();
    if (e && !(ARAC[e.t].acik >= 0.5)) { ic = 1; ek += e.yak > 0 ? 12 : 7; } else if (m.rooms.some(r => !r.open && h.tx >= r.x && h.ty >= r.y && h.tx < r.x + r.w && h.ty < r.y + r.h)) { ic = 1; ek += 9; }
    for (const l of m.lights) if (l.t === 'fire') { const d = Math.hypot(l.x - h.x, l.y - h.y); if (d < 4.5) ates = Math.max(ates, d < 3 ? 1 : 0.6); } ek += ates * 15; if (!ic && (S.yapi || []).some(q => q.k === 'cadir' && Math.hypot(q.x - h.x, q.y - h.y) < 3)) ek += 5; if (yerlesimMi(h.tx, h.ty)) ek += 4;
    return this.isiO = { t: this.time, ek, ic, ates };
  },
  hissedilen(taze) { const Y = this.isiYer(taze); return Math.round((disIsi() + Y.ek + giyIsi(hero()) + (this.uyuyor_ ? 3 : this.hero() && this.hero().walk ? 3 : 0) - (S.islak || 0) * 0.09)); },
});
{ const old = pass; pass = h => {
  old(h); if (!S || G.demo || !G.map || !G.hero()) return; if (S.isi === undefined) { S.isi = 100; S.islak = 0; }
  for (let k = h; k > 1e-9; k -= 0.5) {
    const u = Math.min(0.5, k), Y = G.isiYer(h > 0.3), yag = !Y.ic && G.mode !== 'travel' ? FX.rain * 60 + (FX.kar || 0) * 14 : 0; S.islak = clamp(S.islak + u * (yag || -(16 + Y.ates * 70 + Y.ic * 12)), 0, 100);
    const g = G.hissedilen(), hed = clamp((g + 4) * 7, 0, 100), d = hed - S.isi; S.isi = clamp(S.isi + clamp(d, -15 * u, (Y.ates ? 90 : 40) * u), 0, 100); S.sicak = g > 37 ? 1 : 0;
    if (S.sicak) S.susuz = clamp((S.susuz || 0) + 2.4 * u, 0, 100); if (S.isi < 35) S.fatigue = clamp(S.fatigue + 1.6 * u, 0, 100);
    if (S.isi <= 4 && S.mod === 'serbest') { S.don = (S.don || 0) + 3 * u; const n = Math.floor(S.don); if (n) { S.don -= n; for (const m of S.party) m.hp = Math.max(m.id === 'oyuncu' ? 0 : 1, m.hp - n); if (hero().hp <= 0) { if (G.mode === 'explore') G.oldu = 'Soğuk'; else hero().hp = 1; } } }
  }
  const k = S.isi < 12 ? 2 : S.isi < 35 ? 1 : 0; if (k > (S.isU || 0) && G.mode === 'explore') UI.toast(k === 2 ? 'Donuyorsun. Ateş yak ya da bir eve gir.' : 'Üşüyorsun. Kalın giyin ya da ısın.', 'bad'); S.isU = k;
}; }
{ const old = gun; gun = () => {
  const m = mevsimNo(), T = (S.yapi || []).filter(e => e.k === 'tarla').map(e => [e, e.boy]); old(); if (m === 1) for (const [e, b] of T) if (e.boy !== b) { e.boy = b; const o = G.map && G.map.o[e.y][e.x]; if (o && o.yapi === e) o.n = tarlaBoy(e) + (e.su >= S.day ? 10 : 0); }
}; }

{ const o = G.update; G.update = function (dt) {
  o.call(this, dt); if (!S || !this.map || this.demo) return; const h = havaNe(), yak = (a, b) => a + clamp(b - a, -dt * 0.15, dt * 0.15); FX.kar = yak(FX.kar || 0, h === 'tipi' ? 1 : h === 'kar' ? 0.6 : 0); FX.sis = yak(FX.sis || 0, h === 'sis' ? 1 : h === 'tipi' ? 0.7 : 0);
  if (this.mvG !== S.day) { const yeni = this.mvG !== undefined && this.mvG !== S.day && mevsimNo(this.mvG) !== mevsimNo(); this.mvG = S.day; karKur(); if (yeni) { UI.banner(MEVSIM[mevsimNo()].n + ' geldi'); UI.toast(MEVSIM[mevsimNo()].d); if (S.fresh) { S.mvB = S.mvB || {}; if (!S.mvB[mevsimNo()]) S.mvB[mevsimNo()] = 1; } } }
}; }
{ const o = G.enter; G.enter = function (...a) { this.mvG = undefined; FX.kar = FX.sis = 0; this.isiO = null; karKur(); return o.apply(this, a); }; }
// Sis ve tipi görüşü kısaltır
const gorusK = () => 1 - clamp(FX.sis || 0, 0, 1) * 0.4;

// ---------- GÖRÜNÜM ----------
// Kar ve yeşillik, hazır karelerin üstüne bir kez işlenir; mevsim değişince kareler yeniden üretilir
const Kar = { v: -1, m: -1, tur: null };
const KARLI = { tree: 1, bush: 1, rock: 1, fence: 1, tent: 1, car: 1, bus: 1, kamyon: 1, kamyonet: 1, jip: 1, karavan: 1, konteyner: 1, vagon: 1, lokomotif: 1, traktor: 1, tomruk: 1, odun: 1, silo: 1, duvarcik: 1, palisade: 1, saman: 1, kutuk: 1, heykel: 1, sandbag: 1, mezar: 1, wall: 1, window: 1 };
function karKur() {
  if (!S) return; const v = karSev(), m = mevsimNo(); if (Kar.v === v && Kar.m === m) return; const ilk = Kar.v < 0; Kar.v = v; Kar.m = m; if (ilk && !v && !m) return;
  for (const k of [...Pix.cache.keys()]) if (/^[onRV]/.test(k) || !/^[Spsg]|^AR|^KC/.test(k)) Pix.cache.delete(k); Ground.eski = Ground.map === G.map ? new Map(Ground.chunks) : null; Ground.chunks.clear(); Ground.job = null; G.kat = null;
}
{
  const o = drawObj; drawObj = function (c, q) { const e = Kar.tur; Kar.tur = (Kar.v > 0 || Kar.m > 1) && KARLI[q.t] ? q.t : null; try { o.apply(null, arguments); } finally { Kar.tur = e; } };
  const r = drawRoofTile; drawRoofTile = function () { const e = Kar.tur; Kar.tur = Kar.v > 0 ? 'cati' : null; try { r.apply(null, arguments); } finally { Kar.tur = e; } };
  const b = Pix.bake; Pix.bake = function (key, w, h, ox, oy, fn, opt) {
    if (!Kar.tur || this.cache.has(key)) return b.call(this, key, w, h, ox, oy, fn, opt); const s = b.call(this, key, w, h, ox, oy, fn, opt), t = Kar.tur, v = Kar.v, g = s.cv.getContext('2d'), W = s.cv.width, H = s.cv.height, im = g.getImageData(0, 0, W, H), d = im.data, D = s.den || 1, bitki = t === 'tree' || t === 'bush';
    const kal = Math.round((t === 'cati' ? 3 : bitki ? 4 : 3) * v * D), dolu = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) dolu[i] = d[i * 4 + 3] > 200 ? 1 : 0;
    for (let x = 0; x < W; x++) for (let y = 0, u = 99; y < H; y++) {
      const p = y * W + x, i = p * 4; if (!dolu[p]) { u = 0; continue; } u++; const L = (d[i] * 2 + d[i + 1] * 3 + d[i + 2]) / 6;
      if (bitki && Kar.m > 1 && d[i] > 96 && d[i] > d[i + 1] * 1.12 && d[i + 1] > d[i + 2] * 1.25) { const q = d[i]; d[i] = q * (Kar.m === 3 ? 0.5 : 0.56); d[i + 1] = q * (Kar.m === 3 ? 0.56 : 0.66); d[i + 2] = q * 0.27; }
      if (!v) continue; const z = hash(x / D | 0, y / D | 0, 61), ust = u > 1 && u <= 1 + kal + (z > 0.6 ? D : 0), beyaz = t === 'cati' ? (L > 26 && z < v * 0.96 ? 0.82 : 0) : ust && L > 14 ? 0.92 : bitki && L > 62 && z < v * 0.5 ? 0.8 : 0;
      if (beyaz) { const q = 176 + Math.min(52, L * 0.45) + (z > 0.7 ? 8 : 0); d[i] += (q * 0.95 - d[i]) * beyaz; d[i + 1] += (q * 0.99 - d[i + 1]) * beyaz; d[i + 2] += (Math.min(255, q * 1.06) - d[i + 2]) * beyaz; }
    }
    g.putImageData(im, 0, 0); return s;
  };
  // Zemin: karın kalınlığı gürültüyle dağılır, altından ot ve toprak görünür
  const p = Ground.pixel; Ground.pixel = function (m, px, py, out) {
    p.call(this, m, px, py, out); const v = Kar.v, s = Kar.m; if (v <= 0 && s < 2) return; const ax = (px + 0.5) / 24, ay = (py + 0.5) / 12, tx = (ax + ay) / 2, ty = (ay - ax) / 2, ix = Math.round(tx), iy = Math.round(ty); if (!m.in(ix, iy)) return; const t = m.g[iy][ix]; if (t === 'wood' || t === 'tile' || t === 'carpet') return;
    if (v <= 0) { if (t === 'grass') { if (s === 2) { out[0] *= 0.84; out[1] *= 1.07; out[2] *= 0.88; } else { out[0] *= 1.02; out[1] *= 1.03; out[2] *= 0.78; } } return; }
    if (t === 'concrete' && !this.disari(m, ix, iy)) return; if (t === 'water' || t === 'ford') { const n = fbm(tx * 0.8 + 9, ty * 0.8); if (n > 0.62 - v * 0.2) { out[0] += (138 - out[0]) * 0.55 * v; out[1] += (164 - out[1]) * 0.55 * v; out[2] += (178 - out[2]) * 0.55 * v; } return; }
    const yol = t === 'road' || t === 'concrete' || t === 'ray' || t === 'dirt', n = fbm(tx * 0.55 + 31, ty * 0.55 + 7) * 0.7 + vnoise(tx * 3, ty * 3) * 0.3 + (BAYER[(px & 3) + ((py & 3) << 2)] - 0.5) * 0.1; if (n < (yol ? 0.78 : 0.62) - v * (yol ? 0.36 : 0.5)) return;
    const L = (out[0] + out[1] + out[2]) / 3, q = 150 + Math.min(34, L * 0.32) + (vnoise(tx * 1.3, ty * 1.3) - 0.5) * 26 + (hash(px, py, 8) > 0.94 ? 10 : 0), k = yol ? 0.72 : 0.9; out[0] += (q * 0.93 - out[0]) * k; out[1] += (q * 0.985 - out[1]) * k; out[2] += (q * 1.08 - out[2]) * k;
  };
  // Mevsim dönerken eski parça, yenisi hazır olana dek yerinde kalır
  const dr = Ground.draw; Ground.draw = function (c, x0, y0, x1, y1) { dr.apply(this, arguments); const E = this.eski; if (!E) return; if (this.eskiM !== this.map) { if (this.eskiM) { this.eski = this.eskiM = null; return; } this.eskiM = this.map; } const W = this.S * PS; let n = 0; for (let cy = Math.floor(y0 / W); cy <= Math.floor(y1 / W); cy++) for (let cx = Math.floor(x0 / W); cx <= Math.floor(x1 / W); cx++) { const id = cx + '_' + cy; if (this.chunks.has(id)) { E.delete(id); continue; } const k = E.get(id); if (k) { n = 1; c.imageSmoothingEnabled = false; c.drawImage(k, cx * W, cy * W, W + 0.9, W + 0.9); } } if (!n) this.eski = this.eskiM = null; };
  Ground.disari = (m, x, y) => !(m.rooms || []).some(r => !r.open && x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h);
  const sk = G.sky; G.sky = function () { const k = sk.call(this); if (!S || this.demo) return k; const m = Kar.m, f = FX.sis || 0, r = FX.kar || 0; if (m === 1) return [k[0] * (1 - r * 0.08), k[1] * 0.94, k[2] * 0.98, Math.min(255, k[3] * 1.07)]; if (f > 0.05) { const o = (k[1] + k[2] + k[3]) / 3; return [k[0] * (1 - f * 0.06), k[1] + (o - k[1]) * f * 0.5, k[2] + (o - k[2]) * f * 0.5, k[3] + (o - k[3]) * f * 0.5]; } return m === 3 ? [k[0], k[1], k[2], k[3] * 0.96] : k; };
  const fs = FX.screen; FX.screen = function (c, W, H, time, cx, cy, night) {
    const hf = Hiz.d < 2, f = this.sis || 0, r = this.kar || 0;
    if (f > 0.03) { const a = (night ? 0.16 : 0.26) * f, R = night ? '96,108,124' : '176,184,186'; c.fillStyle = `rgba(${R},${a * 0.7})`; c.fillRect(0, 0, W, H); if (!hf) for (let i = 0; i < 5; i++) { const w = W * 0.7, x = ((hash(i, 3) * W * 1.7 + time * (9 + i * 4) - cx * 0.8) % (W * 1.7) + W * 1.7) % (W * 1.7) - w * 0.5, y = H * (0.12 + i * 0.19), g = c.createRadialGradient(x, y * 2.6, 10, x, y * 2.6, w * 0.5); g.addColorStop(0, `rgba(${R},${a})`); g.addColorStop(1, `rgba(${R},0)`); c.save(); c.scale(1, 1 / 2.6); c.fillStyle = g; c.fillRect(x - w, 0, w * 2, H * 2.6); c.restore(); } }
    if (r > 0.02) { const n = (hf ? 70 : 170) * r | 0, ruz = 26 + r * r * 170; c.fillStyle = `rgba(236,242,248,${night ? 0.6 : 0.85})`; for (let i = 0; i < n; i++) { const s = 46 + (i % 6) * 18 + r * 60, x = ((hash(i, 1) * W * 1.1 - time * ruz * (0.6 + (i % 4) * 0.2) + Math.sin(time * 1.3 + i) * 14 - cx) % W + W) % W, y = ((hash(i, 2) * H + time * s - cy) % H + H) % H, b = i % 5 === 0 ? 4 : i % 2 ? 2 : 3; c.fillRect(x | 0, y | 0, b, b); } }
    fs.call(this, c, W, H, time, cx, cy, night);
  };
}

// ---------- ARAYÜZ ----------
{ const o = UI.hud; UI.hud = function () { o.call(this); if (!S || G.demo) return; const n = $('needs'), ek = (t, b) => n.append(el('span', b ? 'bad' : '', t)); if (S.isi < 12) ek('Donuyor', 1); else if (S.isi < 35) ek('Üşüyor', 0); if (S.islak > 45 && disIsi() < 14) ek('Islak', 0); if (S.sicak) ek('Sıcak', 0); }; }
const havaYazi = () => `${MEVSIM[mevsimNo()].n}, ${mevsimGun()}. gün. ${HAVA[havaNe()]}, ${disIsi()}°. Hissettiğin ${G.hissedilen(1)}°.`;
{ const o = uykuYeri; uykuYeri = function (e, s) { const R = o(e, s), Y = G.isiYer(1), T = S.day * 24 + S.hour; let en = 99; for (let i = 0; i < 8; i += 2) en = Math.min(en, disIsi(T + i)); if (en + Y.ek + giyIsi(hero()) + 3 < 2 && !R.guv) { R.not.unshift(`Gece ${en}° olacak. ${Y.ates ? 'Ateş tek başına yetmez, kalın giyin.' : 'Ateşsiz uyursan donarsın.'}`); if (S.mod === 'serbest') R.olum = clamp(R.olum + 0.06, 0, 0.6); } return R; }; }
{ const o = UI.rest; UI.rest = function (e) { const r = o.call(this, e), b = document.querySelector('.uykr'); if (b) b.after(el('p', 'role', esc(havaYazi()))); return r; }; }
Object.assign(CODEX, { mevsim: { g: 'Hayatta kalma', n: 'Mevsimler ve soğuk', t: 'Yıl dört mevsim, her biri yedi gün: güz, kış, bahar, yaz.\n\nKışın sıcaklık eksiye iner ve tarla büyümez. Palto, kürk ve yün bere seni sıcak tutar. Ateşin yanı, kapalı ev ve arabanın içi ısıtır. Yağmurda ıslanırsan daha çabuk üşürsün, ateş kurutur.\n\nYazın kalın giyinirsen iki kat susarsın. Siste ve tipide görüşün kısalır.' } });
