'use strict';
// Kampına insan toplamak, iş vermek, doyurmak; telsiz direği ve vadide kendiliğinden olan olaylar.
const KOL_EN = 8, KOL_IS = {
  odun: ['Oduncu', 'Her gün 3 kereste ve 1 taş getirir.'], tarla: ['Çiftçi', 'Tarlaları sular, olgunlaşanı toplar.'], av: ['Avcı', 'Her gün et, bazen post getirir. Kışın eli boş dönebilir.'], bekci: ['Bekçi', 'Silahlı nöbet tutar. Uykuda basılma ihtimalini düşürür.'], usta: ['Tamirci', 'Hasarlı yapıları onarır, hurda ayıklar.'], asci: ['Aşçı', 'Aynı yemekle daha çok kişi doyar, moral yükselir.'],
};
const KOL_SOZ = { iyi: ['Dün gece uyudum. Gerçekten uyudum.', 'Burası ev gibi kokmaya başladı.', 'Çitin şu köşesini sağlamlaştırdım.'], orta: ['Bugün de ayaktayız.', 'Ateşi söndürme, sabaha karşı ayaz çıkıyor.', 'Dün gece dışarıda biri adımı söyledi. Cevap vermedim.'], kotu: ['Karnım doymuyor. Bunu daha ne kadar yaparım bilmiyorum.', 'Yola çıkmayı düşünüyorum.', 'Herkes birbirine bakıyor ama konuşmuyor.'] };
const YEMEK_KOL = ['corba', 'sebze', 'et', 'ekmek', 'konserve', 'uzum', 'bal'].filter(k => ITEMS[k]);
YAPI.telsiz = { n: 'Telsiz', g: 'Kamp', t: 'radio', m: { hurda: 8, civi: 4, odun: 2 }, hp: 40, d: 'Hava tahmini verir, vadideki yardım çağrılarını haritana işler, kervan çağırır.' };
const kolVar = () => S && S.koloni && S.koloni.L.length > 0, telsizVar = () => !!(S && ((S.yapi || []).some(e => e.k === 'telsiz') || (S.kampLv && S.kampLv.telsiz)));
// Halkın yaşadığı ateş: son kurulan kampın yanındaki ocak
function kolYer() { if (!S || !S.yapi) return null; const A = S.yapi.filter(e => e.k === 'ates'); if (!A.length) return null; const p = S.koloni && S.koloni.yer || S.ev || [A[0].x, A[0].y]; const a = A.sort((q, w) => Math.hypot(q.x - p[0], q.y - p[1]) - Math.hypot(w.x - p[0], w.y - p[1]))[0]; return Math.hypot(a.x - p[0], a.y - p[1]) < 14 ? [a.x, a.y] : null; }
const kolYatak = () => { const p = kolYer(); return p ? Math.min(KOL_EN, S.yapi.filter(e => ['cadir', 'yatak'].includes(e.k) && Math.hypot(e.x - p[0], e.y - p[1]) < 13).reduce((a, e) => a + (e.k === 'cadir' ? 2 : 1), 0)) : 0; };
const kolSandik = () => { const p = kolYer(); return p ? S.yapi.filter(e => e.k === 'sandik' && Math.hypot(e.x - p[0], e.y - p[1]) < 14) : []; };
const kolStok = L => kolSandik().reduce((a, e) => a + L.reduce((b, k) => b + (e.inv[k] || 0), 0), 0);
function kolAl(L, n) { for (const e of kolSandik()) for (const k of L) while (n > 0 && e.inv[k] > 0) { e.inv[k]--; if (!e.inv[k]) delete e.inv[k]; n--; } return n; }
function kolVer(k, n) { const e = kolSandik()[0]; if (!e || !ITEMS[k] || n <= 0) return 0; e.inv[k] = (e.inv[k] || 0) + n; return n; }
const kolMoral = (d, m) => { for (const k of m ? [m] : S.koloni.L) k.moral = clamp(k.moral + d, 0, 100); };

// ---------- HER GÜN ----------
{ const old = gun; gun = () => {
  old(); if (!kolVar()) return; const K = S.koloni, L = K.L, is = k => L.filter(m => m.is === k).length, p = kolYer(), N = []; if (!p) { kolMoral(-25); N.push('Ateş söndü'); } const kis = mevsimNo() === 1;
  if (p) {
    for (const m of L) { const g = m.moral < 30 ? 0.5 : 1; if (m.is === 'odun') { kolVer('odun', Math.round(3 * g)); kolVer('tas', 1); } if (m.is === 'av' && Math.random() < (kis ? 0.5 : 0.85) * g) { kolVer('et', rnd(1, 2)); if (Math.random() < 0.35) kolVer('deri', 1); } if (m.is === 'usta') { kolVer('hurda', 1); let k = 45; for (const e of S.yapi) if (k > 0 && Math.hypot(e.x - p[0], e.y - p[1]) < 14 && e.hp < yapiHp(e.k)) { const d = Math.min(k, yapiHp(e.k) - e.hp); e.hp += d; k -= d; } } }
    if (is('tarla')) for (const e of S.yapi) if (e.k === 'tarla' && Math.hypot(e.x - p[0], e.y - p[1]) < 14) { if (e.ek) { e.su = S.day; if (tarlaBoy(e) === 3) { kolVer('sebze', rnd(2, 3)); e.boy = 0; } } else if (!kis && !kolAl(['tohum'], 1)) { e.ek = 1; e.boy = 0; e.su = S.day; } const o = G.map && G.map.o[e.y][e.x]; if (o && o.yapi === e) o.n = tarlaBoy(e) + (e.su >= S.day ? 10 : 0); }
    const ist = Math.max(1, Math.ceil(L.length * (is('asci') ? 0.6 : 1) * 0.75)), ac = kolAl(YEMEK_KOL, ist); K.ac = ac; if (ac) { kolMoral(-14 * ac / ist); N.push('Halk aç yattı'); } else kolMoral(4 + (is('asci') ? 3 : 0));
    if (kis) { const y = kolAl(['odun'], Math.ceil(L.length / 3)); if (y) { kolMoral(-9); N.push('Yakacak bitti'); } } const s = kampSev(...p).n; kolMoral(s >= 4 ? 2 : s < 2 ? -3 : 0); if (kolYatak() < L.length) kolMoral(-6); if (!kolSandik().length) N.push('Sandık yok, getirilenler yitiyor');
  }
  for (const m of [...L]) if (m.moral < 12) { L.splice(L.indexOf(m), 1); G.kolSil(m); N.push(`${m.n} gitti`); } if (N.length) UI.toast('Kamp: ' + N.slice(0, 2).join('. '), 'bad'); if (S.koloni.L.length !== L.length || L.length) G.kolKur && G.map && G.kolKur();
}; }

Object.assign(G, {
  kolSil(m) { this.actors = this.actors.filter(a => a.kol !== m); },
  // Halkı ateşin çevresine yerleştirir
  kolKur() {
    if (!kolVar() || !this.map || this.demo) return; const p = kolYer(); if (!p) return; S.koloni.yer = p; const m = this.map, var_ = new Set(this.actors.filter(a => a.kol).map(a => a.kol)), Q = []; for (let r = 1; r < 8; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r && m.in(p[0] + a, p[1] + b) && !m.blocked(p[0] + a, p[1] + b) && !this.at(p[0] + a, p[1] + b)) Q.push([p[0] + a, p[1] + b]);
    for (const k of S.koloni.L) { if (var_.has(k) || !Q.length) continue; const [x, y] = Q.splice(k.is === 'bekci' ? Math.min(Q.length - 1, 30) : rnd(0, Math.min(18, Q.length - 1)), 1)[0]; const npc = { id: 'kol' + k.no, look: k.look, n: k.n, x, y, dlg: () => null, get say() { return KOL_SOZ[k.moral > 65 ? 'iyi' : k.moral > 30 ? 'orta' : 'kotu']; } }; const a = this.actor('npc', npc.id, x, y, { n: k.n, look: k.look, s: {} }, { npc, rast: 1, yer: 'koloni', kol: k, hx: x, hy: y, bekle: Math.random() * 5, nob: k.is === 'bekci' ? 1 : 0 }); if (a.nob) donat(a); this.actors.push(a); }
  },
  kolKat(a) {
    const K = S.koloni = S.koloni || { L: [], no: 0 }, m = { no: ++K.no, n: a.m.n.split(' ').pop(), look: a.m.look, is: ['odun', 'av', 'bekci', 'usta', 'tarla', 'asci'][K.L.length % 6], moral: 62 }; K.yer = kolYer(); K.L.push(m); this.actors = this.actors.filter(q => q !== a); this.kolKur(); gainXp(12); UI.toast(`${m.n} kampına yürüdü`, 'good'); Snd.play('good'); if (K.L.length === 1) UI.banner('Artık yalnız değilsin'); UI.hud(); save();
  },
});
{ const o = G.halkKur; G.halkKur = function () { const L = this.actors.filter(a => a.kol && S.koloni && S.koloni.L.includes(a.kol)); o.call(this); for (const a of L) if (!this.actors.includes(a)) this.actors.push(a); this.kolKur(); }; }
{ const o = die; die = function (p) { o(p); if (p.kol && S.koloni) { S.koloni.L = S.koloni.L.filter(k => k !== p.kol); kolMoral(-12); } }; }
{ const o = uykuYeri; uykuYeri = function (e, s) { const R = o(e, s), h = G.hero(), p = kolVar() && kolYer(); if (p && !R.guv && Math.hypot(p[0] - h.x, p[1] - h.y) < 13) { const n = S.koloni.L.filter(k => k.is === 'bekci').length; if (n) { R.bas *= Math.pow(0.55, n); R.olum *= Math.pow(0.4, n); R.not.push(`${n} bekçin nöbette.`); } else R.bas *= 0.85; } return R; }; }

// ---------- KONUŞMA ----------
{ const o = G.talk; G.talk = function (a) {
  if (a.kol) { this.face(a, this.hero().x, this.hero().y); return UI.kolKart(a.kol); } const ev = S.olay && S.olay.t === 'kurtar' && a.olay;
  if (a.kervan) { this.face(a, this.hero().x, this.hero().y); return UI.shop('kervan'); }
  if (!a.rast || a.nob || cocuk(a) || S.mod !== 'serbest' || (!ev && a.sordu === S.day)) return o.call(this, a); const p = kolYer(); if (!p && !ev) return o.call(this, a);
  this.face(a, this.hero().x, this.hero().y); a.path = []; a.bekle = 8; const yer = p ? kolYatak() - (S.koloni ? S.koloni.L.length : 0) : 0, L = a.npc.say, t = ev ? 'Üç gündür telsize konuşuyorum. Gelen olmaz sanmıştım.' : L[rnd(0, L.length - 1)], B = [];
  if (p) { const b = el('button', 'btn main', 'Kampıma gel', () => { UI.close(); a.sordu = S.day; if (yer <= 0) return UI.toast('Kampında boş yatak yok. Çadır ya da yatak kur.', 'bad'); const s = ev ? 1 : (a.yer === 'yol' ? 0.55 : 0.2) + hero().s.cha * 0.04 + kampSev(...p).n * 0.05 + (kolStok(YEMEK_KOL) > 3 ? 0.1 : 0); if (Math.random() < s) { this.say(a, 'Yer varsa gelirim. Elimden iş gelir.'); setTimeout(() => { if (S && this.actors.includes(a)) { if (ev) olayBit(1); this.kolKat(a); } }, 1300); } else this.say(a, ['Burada iyiyim. Yarın sor.', 'Seni tanımıyorum. Henüz değil.', 'Duvarların sağlam mı? Önce onu duymak isterim.'][rnd(0, 2)]); }); B.push(b); }
  if (ev) B.push(el('button', 'btn', 'Yolun açık olsun', () => { UI.close(); olayBit(1); this.say(a, 'Bunu al. Bende durmasının anlamı yok.'); const G_ = ganimet('kasa', 2, 1, 50); for (const [id, q, g] of G_) give(id, q, g); UI.toast('Aldın: ' + G_.map(q => q[2] ? gearName(q[2]) : `${q[1]} ${ITEMS[q[0]].n}`).join(', '), 'good'); }));
  B.push(el('button', 'btn', ev ? 'Sonra konuşuruz' : 'Vedalaş', () => { UI.close(); if (!ev) a.sordu = S.day; })); UI.modal(a.m.n, [el('p', 'read', esc(t)), p ? el('p', 'role', yer > 0 ? `Kampında ${yer} boş yatak var.` : 'Kampında boş yatak yok.') : el('p', 'role', 'Ateşi ve barınağı olan bir kampın yok.')], B, 'small');
}; }

// ---------- KAMP HALKI EKRANI ----------
Object.assign(UI, {
  halk() {
    const K = S.koloni || { L: [] }, st = kolStok(YEMEK_KOL), od = kolStok(['odun']), body = [el('p', 'role', `${K.L.length} kişi, ${kolYatak()} yatak. Sandıkta ${st} yemek, ${od} kereste. ${K.L.length ? `Günde ${Math.max(1, Math.ceil(K.L.length * (K.L.some(m => m.is === 'asci') ? 0.6 : 1) * 0.75))} yemek yenir${mevsimNo() === 1 ? `, ${Math.ceil(K.L.length / 3)} kereste yakılır` : ''}.` : ''}`)];
    if (!K.L.length) body.push(el('p', 'read', 'Yolda ve yerleşimlerde karşılaştığın insanlarla konuş, kampına çağır. Ateş, boş yatak ve içinde yemek olan bir sandık gerekir.')); if (K.L.length && !kolSandik().length) body.push(el('p', 'bad', 'Kampta sandık yok. Halk getirdiğini koyacak yer bulamıyor.'));
    for (const m of K.L) { const d = el('div', 'person kolk'), cv = document.createElement('canvas'), i = el('div', 'pinfo', `<h3>${esc(m.n)}</h3><p class="role">${KOL_IS[m.is][0]}. Moral ${Math.round(m.moral)}</p><span class="mrl"><b style="width:${m.moral}%"></b></span>`); portrait(cv, m.look, ''); d.append(cv, i, el('button', 'btn', 'İşi değiştir', () => this.kolKart(m, 1))); body.push(d); }
    this.modal('Kamp halkı', body, null, 'orta');
  },
  kolKart(m, geri) {
    const g = el('div', 'secim isler'); for (const k in KOL_IS) { const b = el('button', 'btn' + (m.is === k ? ' on' : ''), KOL_IS[k][0], () => { m.is = k; const a = G.actors.find(q => q.kol === m); if (a) { a.nob = k === 'bekci' ? 1 : 0; donat(a); if (a.m.silah) a.m.weapon = a.nob ? a.m.silah : null; } Snd.play('click'); save(); this.kolKart(m, geri); }); g.append(b); }
    const cv = document.createElement('canvas'), d = el('div', 'person'); portrait(cv, m.look, ''); d.append(cv, el('div', 'pinfo', `<p class="read">${esc(KOL_SOZ[m.moral > 65 ? 'iyi' : m.moral > 30 ? 'orta' : 'kotu'][m.no % 3])}</p><p class="role">Moral ${Math.round(m.moral)}</p>`));
    this.modal(m.n, [d, g, el('p', 'role', KOL_IS[m.is][1])], [el('button', 'btn main', 'Tamam', () => geri ? this.halk() : this.close()), geri ? null : el('button', 'btn', 'Bütün halk', () => this.halk())].filter(Boolean), 'small');
  },
  telsiz() {
    const t = S.day * 24 + S.hour, L = el('div', 'tahmin'); for (let i = 0; i < 4; i++) { const q = t + i * 6, h = Math.floor(q % 24); L.append(el('span', '', `<i>${i ? String(h).padStart(2, '0') + '.00' : 'Şimdi'}</i><b>${HAVA[havaNe(q)]}</b>${disIsi(q)}°`)); }
    const O = S.olay, b = surudenKalan(), body = [L, el('p', 'read', O ? olayYazi(O) : ['Cızırtı. Uzakta biri sayı sayıyor, hep aynı yerde duruyor.', 'Boş frekans. Arada bir nefes sesi.', 'Bir kadın hava durumunu okuyor. Kayıt elli yıllık.'][S.day % 3])]; if (b !== null) body.push(el('p', 'role', b < 24 ? `Sürü ${Math.max(1, Math.ceil(b))} saat sonra iner.` : `Sürüye ${Math.ceil(b / 24)} gün var.`));
    const kd = (S.kervanG || 0) + 4 - S.day; this.modal('Telsiz', body, [Object.assign(el('button', 'btn main', kd > 0 ? `Kervan ${kd} gün sonra` : 'Kervan çağır', () => { this.close(); kervanCagir(); }), { disabled: kd > 0 || !kolYer() }), el('button', 'btn', 'Kapat', () => this.close())], 'small');
  },
});
{ const o = UI.insa; UI.insa = function (g) { const r = o.call(this, g), f = $('mFoot'); if (f && S.mod === 'serbest') { f.prepend(el('button', 'btn', `Kamp halkı${kolVar() ? ` (${S.koloni.L.length})` : ''}`, () => this.halk())); } return r; }; }
{ const o = G.hasat; G.hasat = function (x, y) { const q = this.map.in(x, y) && this.map.o[y][x]; if (q && q.yapi && q.yapi.k === 'telsiz' && q.yapi.hp >= yapiHp('telsiz')) return { n: 'Telsizi dinle', z: 0, f: () => UI.telsiz() }; return o.call(this, x, y); }; }
{ const o = G.usable; G.usable = function (e) { return e && e.yapi && e.yapi.k === 'telsiz' ? false : o.call(this, e); }; }

// ---------- OLAYLAR ----------
// S.olay: { t, x, y, bit } aynı anda tek olay. Günde en çok bir tane; gelecek hâlâ gözünün önünde olanlardan bağımsızdır.
const OLAY_AD = { paket: 'Yardım sandığı', kurtar: 'Yardım çağrısı', kervan: 'Kervan' };
const olayYon = o => { const h = G.hero(), dx = o.x - h.x, dy = o.y - h.y, Y = ['doğuda', 'güneydoğuda', 'güneyde', 'güneybatıda', 'batıda', 'kuzeybatıda', 'kuzeyde', 'kuzeydoğuda']; return `${Math.round(Math.hypot(dx, dy))} metre ${Y[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8]}`; };
const olayYazi = o => `${{ paket: 'Bir uçak sandık bıraktı. Turuncu dumanı hâlâ tütüyor.', kurtar: '"Duyan var mı? Etrafım sarılı. Pilim bitiyor."', kervan: 'Kervan kampında bekliyor.' }[o.t]} ${o.t === 'kervan' ? '' : `Buradan ${olayYon(o)}.`} ${Math.max(1, Math.ceil(o.bit - (S.day * 24 + S.hour)))} saat sürer.`;
const olayIsaret = () => S.olay && S.olay.bilinir ? [S.olay] : [];
function olayYeri(a, b) { const m = G.map, h = G.hero(), f = flood(m, m.start[0], m.start[1], (x, y) => m.blocked(x, y), 9999, true); for (let i = 0; i < 900; i++) { const w = Math.random() * 6.283, r = a + Math.random() * (b - a), x = Math.round(h.x + Math.cos(w) * r), y = Math.round(h.y + Math.sin(w) * r); if (!m.in(x, y) || f.dist[y * m.w + x] < 0 || m.o[y][x] || !['grass', 'dirt', 'field', 'road'].includes(m.g[y][x]) || m.placeAt(x, y) || !G.acikYer(x, y)) continue; return [x, y]; } return null; }
function olaySur(o, n) { const T = ['suskun', 'suskun', 'surunen', 'kosucu', 'sirik'].filter(k => FOES[k]); let i = 0; for (let r = 2; r < 7 && i < n; r++) for (let a = 0; a < 8 && i < n; a++) { const x = Math.round(o.x + Math.cos(a * 0.785 + r) * r), y = Math.round(o.y + Math.sin(a * 0.785 + r) * r); if (!G.map.in(x, y) || G.map.blocked(x, y) || G.at(x, y)) continue; if (G.world().dead['ol' + S.day + '_' + i] !== undefined) { i++; continue; } const ty = T[rnd(0, T.length - 1)], d = FOES[ty], t = Math.min(3, S.day / 7 | 0); G.actors.push(G.actor('foe', 'ol' + S.day + '_' + i, x, y, G.foeStats(d, { t }), { type: ty, foe: d, g: 'ol' + S.day, t, hx: x, hy: y, olayY: 1, key: 'ol' + S.day + '_' + i })); i++; a++; } }
// Olayın dünyadaki karşılığını kurar (yüklemede de çağrılır)
function olayKur(taze) {
  const o = S.olay, m = G.map; if (!o || !m) return; if (o.t === 'paket') { if (!m.o[o.y][o.x]) { m.o[o.y][o.x] = { t: 'crate', x: o.x, y: o.y, name: 'Yardım sandığı', loot: o.L, olay: 1 }; m.join(); } if (taze && !o.temiz) olaySur(o, 4 + Math.min(4, S.day / 5 | 0)); }
  if (o.t === 'kurtar' && !G.actors.some(a => a.olay)) { const a = G.halkKoy(o.x, o.y, 'yol', 900 + S.day, o.look); a.olay = 1; a.nob = 0; donat(a); if (taze && !o.temiz) olaySur(o, 3); }
  if (o.t === 'kervan' && !G.actors.some(a => a.kervan)) { const p = kolYer(); if (!p) return; let q = null; for (let r = 2; r < 7 && !q; r++) for (let a = -r; a <= r && !q; a++) for (let b = -r; b <= r && !q; b++) if (!m.blocked(p[0] + a, p[1] + b) && !G.at(p[0] + a, p[1] + b)) q = [p[0] + a, p[1] + b]; if (!q) return; const a = G.halkKoy(q[0], q[1], 'yol', 950 + S.day, 'yl9'); a.kervan = 1; a.m.n = 'Kervancı'; a.bekle = 1e9; a.nob = 0; }
}
function olayBas(t) {
  let o = null; const son = S.day * 24 + S.hour; if (t === 'heli') return heliBas(); const p = olayYeri(34, 80); if (!p) return; o = { t, x: p[0], y: p[1], bit: son + 30, bilinir: 0 };
  if (t === 'paket') { const L = {}; for (const [id, q] of [...ganimet('kasa', 3, 1, 0), ['konserve', 3], ['su', 2], ['bandaj', 2], ['mermi', rnd(8, 16)], ...(mevsimNo() < 2 ? [['palto', 1]] : [['ilkyardim', 1]])]) if (ITEMS[id]) L[id] = (L[id] || 0) + q; o.L = Object.entries(L); o.bilinir = 1; UI.toast('Bir uçak geçti ve bir şey bıraktı. Haritana bak.', 'good'); Snd.noise(3, 210, 0.5); S.fresh.harita = 1; }
  if (t === 'kurtar') { o.look = 'yl' + rnd(0, 15); if (telsizVar()) { o.bilinir = 1; S.fresh.harita = 1; UI.toast('Telsizde biri yardım istiyor. Yeri haritanda.', 'good'); Snd.play('fark'); } }
  S.olay = o; olayKur(1); save();
}
function olayBit(ok) { const o = S.olay; if (!o) return; S.olay = null; if (o.t === 'paket' && G.map.o[o.y][o.x] && G.map.o[o.y][o.x].olay) { G.map.o[o.y][o.x] = null; G.map.join(); } for (const a of G.actors) if (a.olay) a.olay = 0; G.actors = G.actors.filter(a => !a.kervan || uzak(a, G.hero()) < 0); if (ok && o.t === 'kurtar') { gainXp(30); itibar('ocak', 4); } if (!ok && o.bilinir) UI.toast({ paket: 'Yardım sandığını başkaları aldı', kurtar: 'Telsizdeki ses sustu', kervan: 'Kervan yoluna gitti' }[o.t]); }
function kervanCagir() { if (S.olay) return UI.toast('Telsiz meşgul. Önce süren işi bitir.'); const p = kolYer(); if (!p) return; S.kervanG = S.day; delete S.shop.kervan; S.olay = { t: 'kervan', x: p[0], y: p[1], bit: S.day * 24 + S.hour + 20, bilinir: 1 }; olayKur(1); UI.toast('Kervan kampına uğradı. Bir gün kalacak.', 'good'); Snd.play('good'); save(); }
DUKKAN.kervan = { f: 'pazar', n: 'Kervanın yükü', t: 2, l: ['konserve', 'su', 'mermi', 'ok', 'barut', 'civi', 'tohum', 'bez', 'ilkyardim', 'saat', 'hurda'].filter(k => ITEMS[k]), e: 5 };
// Helikopter: bütün Suskunlar başını kaldırır, açıktaysan sana doğru gelir
function heliBas() { const h = G.hero(), a = Math.random() * 6.283; G.heli = { t: 0, d: 13, x: h.x - Math.cos(a) * 30, y: h.y - Math.sin(a) * 30, vx: Math.cos(a) * 60 / 13, vy: Math.sin(a) * 60 / 13, v: 0 }; UI.toast('Helikopter! Ses bütün vadiyi ayağa kaldırıyor. Bir eve gir.', 'bad'); }
{ const o = G.update; G.update = function (dt) {
  o.call(this, dt); if (!S || !this.map || this.demo || S.mod !== 'serbest') return;
  if (this.heli) { const H = this.heli; H.t += dt; H.x += H.vx * dt; H.y += H.vy * dt; if ((H.v -= dt) <= 0) { H.v = 0.13; Snd.noise(0.09, 170, 0.5 * Math.max(0.15, 1 - Math.hypot(H.x - this.hero().x, H.y - this.hero().y) / 34)); } if (!H.ok && H.t > H.d / 2) { H.ok = 1; const h = this.hero(), ic = this.isiYer(1).ic; this.shake = 4; for (const a of this.actors) if (a.kind === 'foe' && a.m.monster && !a.m.boss && this.active(a) && !this.isPassive(a) && uzak(a, h) < (ic ? 16 : 38)) { a.sleep = 0; const r = ic ? 10 : 3, w = Math.random() * 6.28; a.iz = [Math.round(h.x + Math.cos(w) * r), Math.round(h.y + Math.sin(w) * r)]; a.sus = Math.max(a.sus || 0, ic ? 0.4 : 0.75); a.tk = 0; } } if (H.t > H.d) this.heli = null; }
  if (this.mode !== 'explore' || UI.paused()) return; if ((this.olT = (this.olT || 0) - dt) > 0) return; this.olT = 1; const t = S.day * 24 + S.hour, O = S.olay;
  if (O) { const h = this.hero(), d = Math.hypot(O.x - h.x, O.y - h.y); if (O.t === 'paket' && d < 34) for (let i = 0; i < 3; i++) FX.dust(O.x, O.y, 3, i ? '#c8623a' : '#e0b08a'); if (d < 9) O.bilinir = 1; if (O.t === 'paket') { const k = this.world().loot[O.x + '_' + O.y]; if (k && !k.length) { gainXp(20); S.olay = null; } } if (O.t === 'kurtar' && !this.actors.some(a => a.olay)) { S.olay = null; if (O.bilinir) UI.toast('Geç kaldın', 'bad'); } if (S.olay && t > O.bit) olayBit(0); if (!this.actors.some(a => a.olayY)) O.temiz = 1; }
  if (S.olG === undefined) S.olG = 2; if (S.day > S.olG && S.hour >= 9 && S.hour < 18 && !this.suru) { S.olG = S.day; const r = hash(S.day, 113); if (O || S.day < 3) return; if (r < 0.3) olayBas('paket'); else if (r < 0.62) olayBas('kurtar'); else if (r < 0.78 && S.day > 4) olayBas('heli'); else if (r < 0.88 && telsizVar() && kolYer()) kervanCagir(); }
}; }
{ const o = G.enter; G.enter = function (...a) { this.heli = null; const r = o.apply(this, a); if (S && !this.demo && S.mod === 'serbest') { this.kolKur(); olayKur(1); } return r; }; }
// Helikopterin gölgesi ve gövdesi
{ const o = G.drawFx; G.drawFx = function (c) {
  const H = this.heli; if (H) { const p = iso(H.x, H.y), a = Math.atan2((H.vx + H.vy) * 0.5, H.vx - H.vy); c.save(); c.translate(p.x, p.y); c.fillStyle = 'rgba(6,9,12,.4)'; c.beginPath(); c.ellipse(0, 0, 46, 16, a, 0, 7); c.fill(); c.translate(0, -230); c.scale(PS, PS); const R = (x, y, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), w, h); }, s = Math.cos(a) >= 0 ? 1 : -1; c.scale(s, 1); R(-22, -9, 40, 18, '#0d0e12'); R(-21, -8, 38, 16, '#4c5a3e'); R(-21, -8, 38, 4, '#66774f'); R(-21, 4, 38, 4, '#35402c'); R(17, -5, 6, 11, '#0d0e12'); R(8, -6, 11, 8, '#9fc0c4'); R(8, -6, 11, 2, '#d3e6e4'); R(-54, -7, 33, 6, '#0d0e12'); R(-53, -6, 32, 4, '#4c5a3e'); R(-57, -15, 5, 13, '#35402c'); R(-14, 9, 26, 2, '#1c1e20'); R(-2, -13, 4, 5, '#2a2d2e'); const w = Math.abs(Math.sin(this.time * 34)) * 44 + 14; c.globalAlpha = 0.75; R(-w, -15, w * 2, 2, '#c9cdc6'); c.globalAlpha = 1; R(-6, -4, 6, 4, '#c8b04a'); c.restore(); }
  o.call(this, c);
}; }
Object.assign(CODEX, {
  koloni: { g: 'Hayatta kalma', n: 'Kamp halkı', t: 'Yolda ve yerleşimlerde tanıştığın insanları kampına çağırabilirsin. Her biri için boş bir yatak gerekir: çadır iki, yatak bir kişilik.\n\nHerkese iş ver: oduncu, çiftçi, avcı, bekçi, tamirci, aşçı. Getirdikleri kampın sandığına girer, yemeği de oradan yerler. Kışın ateş için kereste yakarlar.\n\nAç kalan ya da üşüyen halkın morali düşer, çok düşerse gider. Sürü gelince silaha sarılırlar.' },
  telsiz_: { g: 'Hayatta kalma', n: 'Telsiz ve olaylar', t: 'Kampına telsiz kurarsan hava tahminini, yardım çağrılarını ve sürünün saatini duyarsın. Dört günde bir kervan çağırabilirsin.\n\nUçaktan düşen sandığın dumanı Suskunları toplar. Helikopter sesi hepsini ayağa kaldırır, o sırada bir eve gir.' },
});
