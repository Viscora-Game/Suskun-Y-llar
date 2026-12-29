'use strict';
// Sığınak: girilen evin kapı ve pencerelerine barikat, geceleyin evi yoklayan Suskunlar, uyku riski.

Object.assign(YAPI, {
  barikat: { n: 'Barikat', g: 'Savunma', gizli: 1, t: 'barikat', m: { odun: 2, civi: 2 }, hp: 60, d: 'Kapıya ve pencereye çakılır.' },
  cam: { n: 'Pencere', g: '', gizli: 1, t: 'window', m: {}, hp: 22, d: '' },
});
OBJ.barikat = { b: 1, s: 1 }; OBJ.kirikcam = {}; GOLGESIZ.barikat = GOLGESIZ.kirikcam = 1; const TAHTA_HP = 55, DOLAP_HP = 40;
const barMax = e => (e.tah || 0) * TAHTA_HP + (e.esya ? DOLAP_HP : 0);
const MOBILYA = ['shelf', 'locker', 'fridge', 'sofa', 'table', 'bed', 'crate', 'dolapk', 'books', 'stove', 'bench'];
const camE = o => o.t !== 'window' ? null : o.cam || (o.cam = { k: 'cam', x: o.x, y: o.y, hp: 22 });

// ---------- ÇİZİM ----------
// n: tahta sayısı + 4 eşya + 8 yön (duvar y boyunca) + 16 pencere + 32 alçak
V1.barikat = [56, o => {
  const n = o.n, tah = n & 3, es = n & 4, yy = n & 8, pen = n & 16, al = n & 32; return (x0, y0, z) => {
    const x = yy ? y0 : x0, y = yy ? x0 : y0; if (al && z > 10) return null;
    const on = pen ? 21 : 13; for (let i = 0; i < tah; i++) { const zz = (pen ? 17 : 9) + i * (pen ? 9 : 14) + (i % 2 ? 1 : -1) * (x - 12) * 0.16; if (z >= zz && z < zz + 5 && y >= on && y < on + 3 && x > (i % 2 ? 0 : 1)) return (x === 3 || x === 20) && Math.abs(z - zz - 2) < 1 ? ['#c6cfd0', 1] : [i % 2 ? '#9a7950' : '#87683f', 0.85 + hash(x >> 2, i, z | 0) * 0.3]; }
    if (es && y > 2 && y < 13 && x > 1 && x < 22 && z < 44) return z > 41 ? ['#8a6a44', 1.1] : x === 11 || x === 12 ? ['#3d2c1d', 1] : z === 22 ? ['#4a3624', 1] : ['#75573a', 0.85 + hash(x >> 3, z >> 3) * 0.2]; return null;
  };
}];
{ const o = drawObj; drawObj = (c, q, X, Y, k, t, low) => {
  if (q.t === 'kirikcam') { if (low) return o(c, { ...q, t: 'window' }, X, Y, k, t, true); o(c, { ...q, t: 'wall' }, X, Y, k, t, false); const v = hash(q.x, q.y, 5) * 4 | 0, yy = q.yon; return Pix.put(c, Pix.bake(`KC${v}${yy}`, 54, 86, 27, 72, g => { // duvarda karanlık boşluk, kenarında cam kırıkları
    for (const yz of [0, 1]) for (let i = 5; i < 19; i++) for (let j = 11; j < 35; j++) { const kn = i < 7 || i > 16 || j < 13 || j > 32, cam = !kn && (j - 13 < 2 + hash(i >> 1, v) * 6 || 32 - j < hash(i >> 1, v + 3) * 5), x = yz ? i : -i - 1, y = 12 - (i >> 1) - j; g.fillStyle = kn ? (yz ? '#4a3c2e' : '#362b20') : cam ? (yz ? '#7d9ea6' : '#5b7780') : '#0a0d10'; g.fillRect(yz ? x : x, y, 1, 1); }
  }, { native: 1 }), X, Y, false, k); }
  if (q.t !== 'barikat') return o(c, q, X, Y, k, t, low); const e = q.yapi || {}; if (q.eski) o(c, q.eski, X, Y, k, t, low); if (q.eski && low) return; o(c, { t: 'barikat', x: 0, y: 0, n: (e.tah || 0) + (e.esya ? 4 : 0) + (q.yon ? 8 : 0) + (q.eski ? 16 : 0) + (low ? 32 : 0) }, X, Y, k, t, low);
}; }

// ---------- ODA VE AÇIKLIKLAR ----------
Object.assign(G, {
  odaIci(h = this.hero()) { const m = this.map; if (!h || !m) return null; const x = Math.round(h.x), y = Math.round(h.y); if (yerlesimMi(x, y) || m.placeAt(x, y) === 'gozlem') return null; let b = null; for (const r of m.rooms) if (!r.open && x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h && (!b || r.w * r.h < b.w * b.h)) b = r; return b; },
  // Evin dışa açılan her yeri. tur: kapi, cam, kirik; kapalı olanlar 'bar' ya da 'kapali'
  acikliklar(r) {
    const m = this.map, L = []; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      const kx = x === r.x || x === r.x + r.w - 1, ky = y === r.y || y === r.y + r.h - 1; if (kx === ky) continue; const o = m.o[y][x], q = { x, y, yon: kx ? 1 : 0, ic: kx ? [x === r.x ? x + 1 : x - 1, y] : [x, y === r.y ? y + 1 : y - 1], dis: kx ? [x === r.x ? x - 1 : x + 1, y] : [x, y === r.y ? y - 1 : y + 1] };
      if (!m.in(...q.dis)) continue; if (o && o.t === 'barikat') L.push({ ...q, tur: 'bar', e: o.yapi }); else if (o && o.t === 'window') L.push({ ...q, tur: m.blocked(...q.ic) ? 'kapali' : 'cam' }); // önünde dolap duran camdan geçilmez
      else if (o && o.t === 'kirikcam') L.push({ ...q, tur: 'kirik' }); else if (o && o.t === 'door') L.push({ ...q, tur: 'kapali' }); else if (!m.blocked(x, y)) L.push({ ...q, tur: 'kapi', yk: o && o.yapi }); }
    return L;
  },
  evDurum(r) { const L = this.acikliklar(r), s = t => L.filter(q => q.tur === t).length; return { L, kapi: s('kapi') + s('kirik'), cam: s('cam'), bar: s('bar') + s('kapali') }; },
  esyaVar(r) { let n = 0; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { const o = this.map.o[y][x]; if (o && MOBILYA.includes(o.t)) n++; } return n > this.acikliklar(r).filter(q => q.e && q.e.esya).length; },
  barYol(q, r) { if (q.yk) return 'kapa'; if (has('odun', 2) && has('civi', 2)) return 'tahta'; return q.tur === 'kapi' && this.esyaVar(r) ? 'esya' : ''; },
  // Bir açıklığı kapatır, bitince sonra() çalışır
  barikatCek(q, r, sonra) {
    const h = this.hero(), m = this.map; if (tehlike() && uzak(h, { x: q.x, y: q.y }) > 1.6) return UI.toast('Yakında düşman var'); const y = this.barYol(q, r); if (!y) return UI.toast(q.tur === 'kapi' ? 'Kapıya dayayacak eşya yok. 2 Kereste ve 2 Çivi gerek.' : 'Pencere için 2 Kereste ve 2 Çivi gerek');
    if (h.tx !== q.ic[0] || h.ty !== q.ic[1]) if (!m.blocked(...q.ic) && Math.hypot(h.x - q.ic[0], h.y - q.ic[1]) > 0.3 && (h.tx === q.x && h.ty === q.y || Math.hypot(h.x - q.x, h.y - q.y) > 1.5)) { if (!this.walkTo(q.ic[0], q.ic[1], false, () => this.barikatCek({ ...q, dn: (q.dn || 0) + 1 }, r, sonra)) || q.dn > 2) UI.toast('Oraya ulaşamıyorsun'); return; }
    if (y === 'kapa') { this.yapiKullan(q.yk); return sonra && sonra(); }
    this.ugras(q.x, q.y, y === 'tahta' ? (q.tur === 'kapi' ? 'Kapıya tahta çakılıyor' : 'Pencereye tahta çakılıyor') : 'Kapıya dolap dayanıyor', (y === 'tahta' ? 2.4 : 2.8) * (1 - ustaLv('insa') * 0.05), null, () => {
      if (y === 'tahta' && !(has('odun', 2) && has('civi', 2))) return; const bi = this.actors.find(a => a.tx === q.x && a.ty === q.y); if (bi && bi.kind !== 'party') return UI.toast('Arada biri var'); if (y === 'tahta') { take('odun', 2); take('civi', 2); }
      for (const a of this.actors) if (a.kind === 'party' && a !== h && (a.tx === q.x && a.ty === q.y || !this.odaIci(a))) { a.x = a.tx = h.tx; a.y = a.ty = h.ty; a.path = []; } // yoldaş dışarıda kalmaz
      const e = { k: 'barikat', x: q.x, y: q.y, g: S.day, yon: q.yon, tah: y === 'tahta' ? 1 : 0, esya: y === 'esya' ? 1 : 0 }; e.hp = barMax(e); S.yapi.push(e); yapiKoy(m, e); m.join(); usta('insa', 3); FX.dust(q.x, q.y, 8, '#8a7a5c'); Snd.play('cekic'); this.see(); UI.eyT = null; if (!S.barB) { S.barB = 1; codex('barikat'); } const D = this.evDurum(r); if (!D.kapi && !D.cam) { UI.banner('Ev kapandı'); gainXp(12); } save(); if (sonra) sonra();
    }, () => { Snd.play(y === 'tahta' ? 'cekic' : 'hisirti'); this.gurultu(q.x, q.y, y === 'tahta' ? 7 : 3); });
  },
  // Sırayla bütün açıklıkları kapatır: önce kapılar. Yürürsen durur
  evKapat(r = this.odaIci()) {
    if (!r) return; const h = this.hero(), L = this.acikliklar(r).filter(q => ['kapi', 'kirik', 'cam'].includes(q.tur) && this.barYol(q, r) && !(this.map.blocked(...q.ic))).sort((a, b) => (a.tur === 'cam') - (b.tur === 'cam') || Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y));
    if (!L.length) { const D = this.evDurum(r); return UI.toast(D.kapi + D.cam ? `Malzeme bitti. ${D.kapi} kapı, ${D.cam} pencere açık.` : 'Ev kapalı', D.kapi + D.cam ? 'bad' : 'good'); } this.barikatCek(L[0], r, () => this.evKapat(r));
  },
  barYakin() { const h = this.hero(), r = this.odaIci(); if (!r || this.is || this.kur) return null; let b = null; for (const q of this.acikliklar(r)) { const d = Math.hypot(q.x - h.x, q.y - h.y); if (d < 1.7 && (!b || d < b[0])) b = [d, q, r]; } return b; },
});
{ const o = yapiKoy; yapiKoy = function (m, e) {
  if (e.k !== 'barikat') return o(m, e); const v = m.in(e.x, e.y) && m.o[e.y][e.x], eski = v && (v.t === 'window' || v.t === 'kirikcam') ? v : v && v.eski || null; o(m, e); const q = m.o[e.y][e.x]; q.eski = eski; q.yon = e.yon; if (eski) { q.c = eski.c; q.st = eski.st; }
}; }
{ const o = G.yapiYok; G.yapiYok = function (e, iade) {
  const m = this.map; if (e.k === 'cam') { const q = m.o[e.y][e.x]; if (q && q.t === 'window') { m.o[e.y][e.x] = kirCam(q); (S.cam = S.cam || {})[e.x + '_' + e.y] = 1; } Snd.play('glass'); FX.dust(e.x, e.y, 10, '#a9c3c6'); this.gurultu(e.x, e.y, 6); this.see(); return; }
  if (e.k !== 'barikat') return o.call(this, e, iade); const q = m.o[e.y][e.x], es = q && q.eski; o.call(this, e, 0); if (es) { m.o[e.y][e.x] = iade ? es : kirCam(es); if (!iade) (S.cam = S.cam || {})[e.x + '_' + e.y] = 1; m.join(); this.see(); } if (iade && e.tah) { give('odun', e.tah); give('civi', e.tah); } save();
}; }
const kirCam = q => ({ t: 'kirikcam', x: q.x, y: q.y, c: q.c, st: q.st });
{ const o = MAPS.dunya; MAPS.dunya = function () { const m = o.call(this); for (const k in S && S.cam || {}) { const [x, y] = k.split('_').map(Number), q = m.in(x, y) && m.o[y][x]; if (q && q.t === 'window') m.o[y][x] = kirCam(q); else if (q && q.t === 'barikat' && q.eski && q.eski.t === 'window') q.eski = kirCam(q.eski); } return m; }; }
{ const o = G.hasat; G.hasat = function (x, y) { const q = this.map.in(x, y) && this.map.o[y][x]; return q && q.t === 'barikat' && q.yapi ? { n: 'Barikat', z: 0.35, f: () => UI.barikat(q.yapi) } : o.call(this, x, y); }; }
{ const o = G.usable; G.usable = function (e) { return e && e.t === 'barikat' ? false : o.call(this, e); }; }
{ const o = G.yakin; G.yakin = function () {
  const w = o.call(this); if (!S || binek() || this.is || this.kur || !this.hero() || (w && w.d === 0)) return w; const h = this.hero(); let c = w; const ek = (d, n, f) => { if (!c || d < c.d) c = { d, n, f }; };
  if (S.fatigue > 35 || geceMi()) for (let y = h.ty - 1; y <= h.ty + 1; y++) for (let x = h.tx - 1; x <= h.tx + 1; x++) { const q = this.map.in(x, y) && this.map.o[y][x]; if (q && q.t === 'bed' && !q.act && !q.dlg && !yerlesimMi(x, y)) ek(0.4 + Math.hypot(x - h.x, y - h.y) * 0.3, 'Yatakta uyu', () => UI.rest()); }
  const b = this.barYakin(); if (b) { const [d, q, r] = b; if (q.tur === 'cam') ek(0.75 + d * 0.3, 'Pencereyi kapat', () => this.barikatCek(q, r)); else if (q.tur === 'kapi' || q.tur === 'kirik') ek((geceMi() ? 0.3 : 0.6) + d * 0.3, q.yk ? 'Kapıyı kapat' : q.tur === 'kirik' ? 'Kırık camı kapat' : 'Kapıya barikat çek', () => this.barikatCek(q, r)); } return c;
}; }

// ---------- GECE KUŞATMASI ----------
Object.assign(G, {
  // Dışarıda, görüş alanının dışında yaratık doğurur. x, y: evin ya da uyuyanın yanındaki açık kare
  dogurKus(n, x, y, az, cok, ek = {}) {
    const m = this.map, h = this.hero(), f = flood(m, x, y, (a, b) => m.blocked(a, b), cok + 6, true), T = f.q.map(i => [i % f.W, i / f.W | 0]).filter(([a, b]) => f.dist[b * f.W + a] >= az && Math.hypot(a - x, b - y) <= cok && !yerlesimMi(a, b) && !this.at(a, b) && !m.rooms.some(r => !r.open && a >= r.x && b >= r.y && a < r.x + r.w && b < r.y + r.h) && (ek.yakin || !this.vis[b * m.w + a])), t = Math.min(3, S.day / 8 | 0), id = 'kus' + S.day + '_' + (this.kno = (this.kno || 0) + 1); let k = 0;
    while (k < n && T.length) { const [a, b] = T.splice(rnd(0, T.length - 1), 1)[0], L = ['suskun', 'suskun', 'kosucu', ...(S.day > 4 ? ['cigirtkan', 'suskun'] : []), ...(S.day > 9 ? ['tukuren', 'dev'] : [])], ty = L[rnd(0, L.length - 1)]; this.actors.push(this.actor('foe', id + k, a, b, this.foeStats(FOES[ty], { t }), { type: ty, foe: FOES[ty], g: id, t, hx: a, hy: b, kus: 1, kokulu: 1, sus: 0.8, iz: [h.tx, h.ty], ...(ek.uyanik ? { av: 1, sus: 1.25, sers: 0.9 } : {}) })); k++; } return k;
  },
  disKare(r) { const L = this.acikliklar(r).map(q => q.dis).filter(q => !this.map.blocked(...q)); return L.length ? L[rnd(0, L.length - 1)] : null; },
  geceTik() { // oyun saatinde bir
    if (!S || S.mod !== 'serbest' || this.suru || !geceMi() || binek()) return; const r = this.odaIci(), h = this.hero(); if (!r || this.actors.filter(a => a.kus).length > 4) return; const p = clamp((S.day < 2 ? 0.08 : 0.2) * ayar_('yog') + kokuTop(h.tx, h.ty, 16) * 0.06, 0, 0.6); if (Math.random() > p) return;
    const d = this.disKare(r); if (d && this.dogurKus(rnd(1, S.day > 6 ? 4 : 2), d[0], d[1], 9, 20)) { Snd.play('uyan'); UI.toast('Dışarıda ayak sesleri var. Evi yokluyorlar.', 'bad'); }
  },
  kusatAdim(dt) {
    if (this.suru) return; const h = this.hero(), r = this.odaIci(); if (!r || S.mod !== 'serbest') { this.kusat = null; return; }
    const L = this.actors.filter(a => a.kind === 'foe' && (a.av || a.kus) && a.m.monster && !a.surude && Math.abs(a.x - h.x) < 24 && Math.abs(a.y - h.y) < 24 && canliMi(a) && this.active(a) && !this.isPassive(a) && !((a.kusS || 0) > this.time)); if (!L.length) { this.kusat = null; return; }
    let s = this.kusat; if (!s || (s.at -= dt) <= 0) { s = this.kusat = { x: h.tx, y: h.ty, cam: 1, at: 1.8 }; this.suruAlan(s); }
    for (const a of L) {
      a.kusT = a.kusT === undefined ? 35 + Math.random() * 30 : a.kusT - dt * (this.sneak || !h.walk ? 1.5 : 0.8); if (a.kusT <= 0 && !(this.shown(a) && uzak(a, h) < 3)) { a.av = 0; a.kus = 0; a.sus = 0.15; a.iz = null; a.path = []; a.kusS = this.time + 70; a.kusT = undefined; a.yorgun = 4; if (!L.some(b => b !== a && b.kusT > 0)) UI.toast('Vazgeçip uzaklaşıyorlar', 'good'); continue; }
      a.sleep = 0; a.sus = Math.max(a.sus || 0, a.av ? 0.9 : 0.62); a.iz = [h.tx, h.ty]; if (s.alan.d(a.tx, a.ty) < 1e8) this.suruBir(a, s, dt);
    }
  },
});
{ const o = G.update; G.update = function (dt) {
  o.call(this, dt); if (!S || !this.map || this.demo || this.mode !== 'explore' || UI.paused() || !this.hero()) return; this.kusatAdim(dt); const H = S.day * 24 + Math.floor(S.hour); if (this.gcT !== H) { if (this.gcT !== undefined) this.geceTik(); this.gcT = H; }
  if ((this.byT = (this.byT || 0) - dt) > 0) return; this.byT = 1; if (S.fatigue < 85) S.uykU = 0; else if (!S.uykU) { S.uykU = 1; UI.toast('Ayakta duramıyorsun. Güvenli bir yer bulup uyu.', 'bad'); } if (S.fatigue >= 100 && !tehlike() && !this.suru) { if (binek()) { this.in_(); return; } UI.toast('Olduğun yere yığıldın', 'bad'); UI.uyu(4, uykuYeri()); }
}; }

// ---------- UYKU ----------
// Bulunulan yerin güvenliği. bas: uyurken basılma olasılığı (8 saat), olum: basılınca uyanamama olasılığı
function uykuYeri(o = {}, saat = 8) {
  const h = G.hero(), m = G.map, x = h.tx, y = h.ty, R = { ad: '', bas: 0, olum: 0, not: [], kapali: 0, oda: null, arac: o.arac || null }; if (yerlesimMi(x, y)) { R.ad = 'Yerleşimin içindesin'; R.not.push('Nöbetçiler kapıda.'); R.guv = 1; return R; }
  const r = !o.arac && G.odaIci(); if (o.arac) { R.ad = 'Aracın içinde'; R.bas = 0.3; R.olum = 0.05; R.not.push('Camlar ince ama kapılar kilitli.'); }
  else if (r) { const D = G.evDurum(r); R.oda = r; R.ad = r.ad ? `Bina: ${r.ad}` : 'Bir evin içinde'; R.bas = 0.1 + 0.22 * Math.min(2, D.kapi) + 0.045 * Math.min(5, D.cam); R.olum = D.kapi ? 0.24 : D.cam ? 0.07 : 0; R.kapali = !D.kapi && !D.cam ? 1 : 0; R.not.push(R.kapali ? 'Bütün kapı ve pencereler kapalı. Gelen olursa gürültüsüne uyanırsın.' : `Açık duran ${[D.kapi && `${D.kapi} kapı`, D.cam && `${D.cam} pencere`].filter(Boolean).join(' ve ')} var.`); }
  else { const f = flood(m, x, y, (a, b) => m.blocked(a, b), 18, true); let acik = 0; for (const i of f.q) if (f.dist[i] > 15) { acik = 1; break; } const ks = kampSev(x, y).n, ca = (S.yapi || []).some(e => ['cadir', 'yatak'].includes(e.k) && Math.hypot(e.x - x, e.y - y) < 6);
    if (!acik) { R.ad = 'Çevrili kampın içinde'; R.bas = 0.14; R.olum = 0.05; R.not.push('Duvarların açık yeri yok.'); } else if (ca) { R.ad = 'Çadırda, kampın açık'; R.bas = 0.52 - ks * 0.05; R.olum = 0.2; R.not.push('Çevreni duvarla kapatırsan çok daha güvenli olur.'); } else { R.ad = 'Açıkta'; R.bas = ks ? 0.68 : 0.8; R.olum = 0.42; R.not.push('Seni saklayan hiçbir şey yok. Bir eve gir ya da çadır kur.'); } }
  const n = S.party.length - 1; if (n > 0) { R.bas *= Math.pow(0.93, n); R.olum *= Math.pow(0.72, n); R.not.push('Yoldaşların sırayla nöbet tutar.'); } const kk = kokuTop(x, y, 20); if (kk > 0.4) { R.bas += Math.min(0.2, kk * 0.06); R.not.push('Yakında kokan ceset var.'); } const yk = G.actors.filter(a => a.kind === 'foe' && canliMi(a) && a.type !== 'geyik' && !G.isPassive(a) && Math.hypot(a.x - x, a.y - y) < 24).length; if (yk) { R.bas += Math.min(0.2, yk * 0.05); R.not.push('Yakında dolaşan bir şeyler var.'); }
  let ge = 0; for (let i = 0; i < saat; i++) { const H = (S.hour + i) % 24; if (H < 6 || H >= 20) ge++; } R.bas *= (0.4 + 0.6 * ge / saat) * (0.35 + 0.65 * saat / 8) * (S.day < 2 ? 0.6 : 1) * (0.7 + 0.3 * ayar_('yog')); if (ge > saat / 2) R.not.push('Gece uyuyorsun. Suskunlar gece dolaşır.'); if (S.mod !== 'serbest') { R.bas *= 0.4; R.olum = 0; }
  R.bas = clamp(R.bas, 0, 0.92); return R;
}
Object.assign(UI, {
  rest(o = {}) {
    if (tehlike()) return this.toast('Yakında düşman var'); const h = G.hero(), evde = G.place === 'kamp', n = Math.ceil(S.party.length / 2), Y = OGUN_, var_ = Y.reduce((a, k) => a + (S.inv[k] || 0), 0), ok = var_ >= n, R = uykuYeri(o), yz = v => `%${Math.round(v * 100)}`, kmp = kampSev(h.x, h.y).n, ol = R.bas * R.olum, T = el('div', 'uykr');
    T.append(el('b', '', R.ad), el('div', 'uykk', `<span class="${R.bas > 0.4 ? 'bad' : R.bas < 0.15 ? 'iyi' : ''}"><i>${yz(R.bas)}</i>Uykuda basılma</span><span class="${ol > 0.1 ? 'bad' : ol < 0.01 ? 'iyi' : ''}"><i>${yz(ol)}</i>Uyanamama</span>`), el('p', '', R.not.join(' ')));
    const f = [el('button', 'btn main', '8 saat uyu', () => { this.close(); this.uyu(8, uykuYeri(o)); }), el('button', 'btn', '4 saat kestir', () => { this.close(); this.uyu(4, uykuYeri(o, 4)); })]; if (R.oda && !R.kapali) f.unshift(el('button', 'btn', 'Önce evi kapat', () => { this.close(); G.evKapat(R.oda); })); if (kmp) f.push(el('button', 'btn', 'Pişir, su kaynat', () => this.craft('ates'))); if (evde && (S.kamp || []).length) f.unshift(el('button', 'btn', 'Yoldaşlar', () => this.ekip()));
    this.modal('Uyu', [T, el('p', 'role', `${n} öğün yemek ${ok ? 'yenecek' : `<b class="bad">gerekiyor, yok${S.party.length > 1 ? ': güven düşer' : ''}</b>`}. ${kmp ? `Kampının düzeni canı %${50 + kmp * 10} doldurur.` : 'Can yarı yarıya dolar.'}`)], f, 'small');
  },
  async uyu(saat, R) {
    if (this.uyuyor) return; this.uyuyor = 1; try {
      const h = G.hero(), evde = G.place === 'kamp', kmp = kampSev(h.x, h.y).n, Y = OGUN_, gm = G.mode; G.is = null; h.path = []; G.keys = {}; if (R.guv || kmp) { const ev = saat === 8 && nextNight(); if (ev) { S.events.push(ev); await this.dlg(ev); } } if (!S || G.mode === 'over') return;
      G.mode = 'travel'; this.veil(true); await sleep(1400); const sk = S.mod === 'serbest' ? surudenKalan() : null; let t = saat, bas = Math.random() < R.bas; if (bas) t = 1 + Math.random() * Math.max(0.5, saat - 2); let cig = 0; if (sk !== null && sk < t) { t = Math.max(0.05, sk + 0.02); bas = false; cig = 1; } const oran = t / 8; pass(t); while (S.susuz > 25 && has('su')) yeIc('su');
      const n = Math.ceil(S.party.length / 2); if (oran > 0.45 && !cig) { if (Y.reduce((a, k) => a + (S.inv[k] || 0), 0) >= n) { let q = n; for (const k of Y) while (q && has(k)) { take(k); q--; } S.hunger = Math.max(0, S.hunger - 60 * Math.min(1, oran)); } else trustAll(-5); } S.fatigue = Math.max(0, S.fatigue - 105 * oran); if (S.hasta && oran >= 0.95) S.hasta = 0;
      for (const m of S.party) m.hp = Math.min(m.max, m.hp + Math.ceil(m.max * oran * (evde && S.kampLv.revir ? 1 : 0.5 + kmp * 0.1))); if (evde) for (const m of S.kamp || []) m.hp = m.max; G.mode = gm === 'over' ? 'over' : 'explore'; G.gcT = undefined; G.see(true);
      if (bas && Math.random() < R.olum && S.mod === 'serbest') { this.veil(false); S.party[0].hp = 0; G.oldu = R.oda || R.arac ? 'UykuEv' : 'Uyku'; return; }
      if (bas) this.baskin(R); this.hud(); if (!bas) save(); await sleep(300); this.veil(false); if (cig) this.toast('Bir çığlıkla uyandın', 'bad'); else if (!bas) this.toast(saat === 8 ? 'Dinlendiniz' : 'Biraz kestirdin', 'good');
    } finally { this.uyuyor = 0; if (G.mode === 'travel') G.mode = 'explore'; $('veil').classList.remove('on'); }
  },
  // Uykuda basılma: kapalı evde kapı yumruklanır, açıkta yaralı uyanırsın
  baskin(R) {
    const h = G.hero(), ser = S.mod === 'serbest', k = S.day > 8 ? 4 : S.day > 3 ? 3 : 2; Snd.play('scream'); G.shake = 9;
    if (R.kapali) { const d = ser && G.disKare(R.oda); if (d) G.dogurKus(k, d[0], d[1], 3, 12, { yakin: 1 }); return this.toast('Kapı yumruklanıyor. Barikat seni uyandırdı.', 'bad'); }
    for (const m of S.party) m.hp = Math.max(1, m.hp - Math.ceil(m.max * (m.id === 'oyuncu' ? 0.2 + Math.random() * 0.25 : 0.1 + Math.random() * 0.15))); if (R.arac) { R.arac.hp = Math.max(5, R.arac.hp - rnd(12, 28)); }
    if (ser) { h.hurt = 1; FX.red = 0.5; let q = [h.tx, h.ty]; if (R.oda) q = G.disKare(R.oda) || q; G.dogurKus(k, q[0], q[1], R.oda ? 1 : 3, R.oda ? 5 : 6, { yakin: 1, uyanik: 1 }); } this.banner('Uyan'); this.toast(ser ? 'Bir el boğazına yapıştı. Kendini zor kurtardın.' : 'Gece bir şey üstünüze geldi, sonra kayboldu.', 'bad');
  },
  barikat(e) {
    const mx = barMax(e), b = e.tah || 0, tam = b >= 3; this.modal('Barikat', [el('div', 'olcu' + (e.hp < mx * 0.35 ? ' az' : ''), `<span>Sağlamlık</span><b>${Math.ceil(e.hp)} / ${mx}</b><i><u style="width:${clamp(e.hp / mx * 100, 0, 100)}%"></u></i>`), el('p', 'read', `${b ? `${b} tahta çakılı` : 'Yalnız dolap dayalı'}${e.esya && b ? ', arkasında dolap var' : ''}. Üç tahtaya kadar güçlenir.`)], [
      Object.assign(el('button', 'btn main', tam ? 'Onar (1 kereste)' : 'Tahta çak (2 kereste, 2 çivi)', () => { this.close(); G.ugras(e.x, e.y, 'Tahta çakılıyor', 2.2, null, () => { if (tam) { take('odun'); e.hp = Math.min(mx, e.hp + 60); } else { take('odun', 2); take('civi', 2); e.tah = b + 1; e.hp += TAHTA_HP; } usta('insa', 2); UI.eyT = null; save(); }, () => { Snd.play('cekic'); G.gurultu(e.x, e.y, 7); }); }), { disabled: tam ? !has('odun') || e.hp >= mx : !(has('odun', 2) && has('civi', 2)) }),
      el('button', 'btn', 'Sök', () => { this.close(); G.ugras(e.x, e.y, 'Barikat sökülüyor', 1.6, null, () => { G.yapiYok(e, 1); UI.eyT = null; }, () => Snd.play('cekic')); })], 'small');
  },
});
const OGUN_ = ['pismiset', 'sebzekoz', 'corba', 'ekmek', 'konserve', 'sebze', 'et'];
{ const o = UI.insa; UI.insa = function (g) {
  o.call(this, g); const r = G.odaIci(), F = $('mFoot'); F.append(el('button', 'btn', 'Burada uyu', () => this.rest())); if (!r) return; const D = G.evDurum(r), t = D.kapi + D.cam; const s = el('div', 'evdur', `<div class="it"><b>${t ? 'Ev açık' : 'Ev kapalı'}</b><small>${t ? `${D.kapi} kapı ve ${D.cam} pencere kapanmamış. Tahta başına 2 kereste, 2 çivi. Kapıya dolap da dayanır.` : 'İçeri girmek isteyen önce barikatı kırmak zorunda.'}</small></div>`); if (t) s.append(el('button', 'btn main', 'Evi kapat', () => { this.close(); G.evKapat(r); })); $('mBody').prepend(s);
}; }
{ const o = UI.gameOver; UI.gameOver = function (n) { o.call(this, n); const p = document.querySelector('#screen .tag'); if (p && (n === 'Uyku' || n === 'UykuEv')) p.textContent = n === 'Uyku' ? 'Açıkta uyudun. Sabahı görmedin.' : 'Kapı açıktı. Ayak seslerini rüyanda sandın.'; }; }
Object.assign(CODEX, {
  barikat: { g: 'Hayatta kalma', n: 'Evi kapatmak', t: 'Bir eve girince kapının ya da pencerenin yanında dur, ekrandaki düğmeyle kapat. Her tahta 2 kereste ve 2 çivi ister, üst üste üç tahta çakılır. Malzemen yoksa kapıya dolap dayarsın.\n\nÇekiç menüsündeki "Evi kapat" bütün açıklıkları sırayla kapatır.\n\nGece Suskunlar evleri yoklar. Açık kapıdan girerler, yoksa camı kırar ya da barikatı döverler. Sessiz kalırsan bir süre sonra vazgeçerler. Çakma sesi de duyulur, işini hava kararmadan bitir.' },
  uyku: { g: 'Hayatta kalma', n: 'Uyku', t: 'Uyumadan önce ekranda iki sayı görürsün: uykuda basılma ve uyanamama ihtimali. Açıkta uyumak gerçekten öldürür.\n\nEn güvenlisi yerleşimler ve her yeri kapatılmış evlerdir. Çevrili kamp ondan sonra gelir. Çadır tek başına az korur. Kokan ceset, yakındaki yaratıklar ve gece riski artırır, nöbet tutan yoldaş azaltır.\n\nYorgunluk dolarsa olduğun yere yığılırsın.' },
});
