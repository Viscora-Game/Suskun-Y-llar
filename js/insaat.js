'use strict';
// Kamp kurma: ağaç kesme, taş kırma, yapı yerleştirme, ateş, su, tarla, sandık. Her şey S.yapi ve S.kesik içinde saklanır.

Object.assign(ITEMS, {
  tas: { n: 'Taş', type: 'mat', w: 0.8, v: 1, d: 'Ateş çemberi, duvar ve kaba aletler için.' },
  pismiset: { n: 'Kızarmış Et', type: 'food', food: 46, w: 0.3, v: 11, d: 'Açlığı 46 azaltır. Ateşte pişer.' },
  sebzekoz: { n: 'Közlenmiş Sebze', type: 'food', food: 34, su: 6, w: 0.3, v: 8, d: 'Açlığı 34 azaltır. Ateşte pişer.' },
});
Object.assign(USTA, { odun: ['Odunculuk', 'Ağaçtan ve kayadan daha çok malzeme, daha çabuk'], insa: ['Yapı', 'Yapıların daha sağlam durur'], tarim: ['Çiftçilik', 'Tarladan daha çok ürün'] });
// yer: 'ates' yalnızca ateşte, 'el' her yerde yapılır
for (const r of RECIPES) if (['bandaj', 'sopa'].includes(r.out)) r.yer = 'el'; else if (['su', 'corba'].includes(r.out)) r.yer = 'ates';
RECIPES.push({ out: 'nacak', q: 1, yer: 'el', need: { tas: 3, odun: 2, bez: 1 } }, { out: 'kazma', q: 1, need: { tas: 4, odun: 3, hurda: 3 } }, { out: 'balta', q: 1, need: { hurda: 9, odun: 3, bileme: 1 } }, { out: 'pismiset', q: 1, yer: 'ates', need: { et: 1 } }, { out: 'sebzekoz', q: 1, yer: 'ates', need: { sebze: 1 } });

const YAPI = {
  ates: { n: 'Kamp ateşi', g: 'Kamp', t: 'fire', m: { tas: 4, odun: 3 }, hp: 60, d: 'Dinlenir, yemek pişirir, su kaynatırsın. Işık verir.', ek: { act: 'rest' } },
  cadir: { n: 'Çadır', g: 'Kamp', t: 'tent', m: { bez: 8, odun: 4 }, hp: 30, d: 'Barınak. Kampta dinlenince daha çok can dolar.', ek: { act: 'rest' } },
  yatak: { n: 'Yatak', g: 'Kamp', t: 'bed', m: { odun: 5, bez: 4, civi: 4 }, hp: 30, d: 'Dört duvar arasında uyumak için.', ek: { act: 'rest' } },
  sandik: { n: 'Sandık', g: 'Kamp', t: 'crate', m: { odun: 5, civi: 4 }, hp: 50, d: 'Eşya bırakırsın, yükün hafifler.' },
  tezgah: { n: 'Tezgâh', g: 'Kamp', t: 'bench', m: { odun: 6, civi: 6, hurda: 2 }, hp: 50, d: 'Silah, cephane ve giysi üretimi.', ek: { act: 'craft' } },
  lamba: { n: 'Lamba direği', g: 'Kamp', t: 'lamp', m: { odun: 2, hurda: 2, alkol: 1 }, hp: 25, d: 'Geceleri çevreyi aydınlatır.' },
  kazik: { n: 'Sivri kazık', g: 'Savunma', t: 'kazik', m: { odun: 3 }, hp: 45, d: 'Yolu keser, yaklaşanı yaralar.' },
  cit: { n: 'Tahta çit', g: 'Savunma', t: 'fence', m: { odun: 2, civi: 1 }, hp: 30, d: 'Ucuz engel. Üstünden görünür.' },
  duvar: { n: 'Ahşap duvar', g: 'Savunma', t: 'wall', m: { odun: 4, civi: 3 }, hp: 80, d: 'Görüşü ve sesi keser.', ek: { st: 'ahsap', c: '#8b6d4a' } },
  tasduvar: { n: 'Taş duvar', g: 'Savunma', t: 'wall', m: { tas: 8, odun: 1 }, hp: 190, d: 'En sağlamı. Ağır iş.', ek: { st: 'beton', c: '#777b78' } },
  kapi: { n: 'Kapı', g: 'Savunma', t: 'door', m: { odun: 5, civi: 4 }, hp: 70, d: 'Açılıp kapanır. Suskunlar kapı açamaz.' },
  kapan: { n: 'Kapan', g: 'Savunma', t: 'kapan', m: { hurda: 4, odun: 1 }, hp: 3, d: 'Üstüne basanı yaralar ve durdurur. Üç kez kurulur.' },
  fici: { n: 'Yağmur fıçısı', g: 'Geçim', t: 'fici', m: { odun: 5, civi: 4, hurda: 1 }, hp: 30, d: 'Her gün su biriktirir. Yağmurda dolar.' },
  tarla: { n: 'Ekim tahtası', g: 'Geçim', t: 'tarla', m: { odun: 3, tas: 1 }, hp: 20, d: 'Tohum ek, her gün sula. Üç günde ürün verir.' },
};
const KESIM = { agac: ['balta', 'nacak'], kaya: ['kazma', 'balyoz', 'kurek', 'levye'] }, YENIDEN = 25;

// ---------- KAYDEDİLEN DEĞİŞİKLİKLER ----------
{ const old = newState; newState = (n, bg, st) => Object.assign(old(n, bg, st), { yapi: [], kesik: {}, toplu: {}, susuz: 15, hasta: 0 }); }
const yapiHp = k => Math.round(YAPI[k].hp * (k === 'kapan' ? 1 : 1 + ustaLv('insa') * 0.06));
function yapiKoy(m, e) {
  const Y = YAPI[e.k]; if (!Y || !m.in(e.x, e.y)) return; const o = { t: Y.t, x: e.x, y: e.y, name: Y.n, yapi: e, ...Y.ek };
  if (e.k === 'kapi') o.t = e.acik ? 'acikkapi' : 'door'; if (e.k === 'tarla') o.n = tarlaBoy(e) + (e.su >= S.day ? 10 : 0); m.o[e.y][e.x] = o;
  if (Y.t === 'fire' || Y.t === 'lamp') m.lights.push({ x: e.x, y: e.y, t: Y.t, yapi: 1 });
}
{ const old = MAPS.dunya; MAPS.dunya = function () {
  const m = old.call(this); if (!S) return m; for (const k in S.kesik || {}) { const [g, tur] = S.kesik[k]; if (S.day - g > YENIDEN) { delete S.kesik[k]; continue; } const [x, y] = k.split('_').map(Number), o = m.in(x, y) && m.o[y][x]; if (o && !o.name && ['tree', 'rock', 'log', 'stump'].includes(o.t)) m.o[y][x] = tur ? null : { t: 'stump', x, y }; }
  for (const e of S.yapi || []) yapiKoy(m, e); return (S.yapi || []).length ? m.join() : m; }; }
const yapiAt = (x, y) => (S.yapi || []).find(e => e.x === x && e.y === y);
const tarlaBoy = e => !e.ek ? 0 : Math.min(3, 1 + Math.floor((e.boy || 0) / 1.5));

// ---------- İHTİYAÇLAR ----------
function yeIc(id) {
  const it = ITEMS[id]; take(id); if (it.food) S.hunger = clamp(S.hunger - it.food, 0, 100); if (it.su) S.susuz = clamp((S.susuz || 0) - it.su, 0, 100); if (it.yor) S.fatigue = Math.max(0, S.fatigue - it.yor);
  if (id === 'su' || id === 'kirlisu') give('sise'); if (id === 'cay' && S.hasta) { S.hasta = 0; UI.toast('Çay iyi geldi, ateşin düştü', 'good'); } if (it.kirli) kirliIc(); Snd.play(it.su ? 'su' : 'ye');
}
function kirliIc() { if (Math.random() < 0.3) { S.hasta = 14; UI.toast('Su mideni bozdu. Çay iç ya da dinlen.', 'bad'); } }
{ const old = pass; pass = h => {
  old(h); if (!S || G.demo) return; S.susuz = clamp((S.susuz || 0) + h * (S.hasta ? 5 : 3.6), 0, 100); if (S.hasta) S.hasta = Math.max(0, S.hasta - h);
  const z = (S.susuz >= 100 ? 2.2 : 0) + (S.hunger >= 100 ? 1.2 : 0) + (S.hasta ? 0.5 : 0), olum = S.mod === 'serbest'; S.zar = (S.zar || 0) + z * h; const n = Math.floor(S.zar); if (n > 0) { S.zar -= n; for (const m of S.party) m.hp = Math.max(olum && m.id === 'oyuncu' && S.hasta === 0 ? 0 : 1, m.hp - n); if (hero().hp <= 0 && G.mode === 'explore') G.oldu = S.susuz >= 100 ? 'Susuzluk' : 'Açlık'; }
}; }
{ const old = gun; gun = () => {
  old(); const yag = FX.rain > 0.2; for (const e of S.yapi || []) {
    if (e.k === 'fici') e.su = Math.min(12, (e.su || 0) + (yag ? 8 : 3)); if (e.k === 'tarla') { if (e.ek && (yag || e.su >= S.day - 1)) e.boy = (e.boy || 0) + 1; if (yag) e.su = S.day; }
    if (G.map && G.map.o[e.y][e.x] && G.map.o[e.y][e.x].yapi === e && e.k === 'tarla') G.map.o[e.y][e.x].n = tarlaBoy(e) + (e.su >= S.day ? 10 : 0);
  }
}; }

// ---------- İŞ YAPMA ----------
const aletBul = L => { for (const id of L) { const g = [...S.party.map(m => m.weapon), ...S.gear].find(g => g && g.id === id && (g.dur === undefined || g.dur > 0)); if (g) return g; } return null; };
const yerlesimMi = (x, y) => { const p = G.map.placeAt(x, y); return !!(p && WORLD[p].safe); };
Object.assign(G, {
  // Yakındaki kulakları işin sesine çeker
  gurultu(x, y, r) { this.fx.push({ type: 'wave', x, y, r: r * 0.7, t: 0, d: 0.8, col: '#c9b48a' }); for (const a of this.actors) if (a.kind === 'foe' && a.type !== 'geyik' && this.active(a) && !this.isPassive(a) && Math.hypot(a.x - x, a.y - y) < r * (a.sleep ? 0.6 : 1)) { a.sleep = 0; a.iz = [x, y]; a.sus = Math.max(a.sus || 0, 0.7); a.tk = 0; } },
  // sure saniye süren iş. Yürümek işi bırakır
  ugras(x, y, n, sure, alet, f, vur) { const h = this.hero(); h.path = []; this.intent = null; this.face(h, x, y); this.is = { x, y, n, d: sure, t: 0, v: 0, alet, f, vur: vur || null, hx: h.x, hy: h.y }; UI.eyT = null; },
  isGit(dt) {
    const w = this.is, h = this.hero(); if (!w) return; if (!h || this.mode !== 'explore' || UI.paused() || Math.hypot(h.x - w.hx, h.y - w.hy) > 0.12) { if (h) h.alet = null; this.is = null; return; }
    w.t += dt; w.v -= dt; h.alet = w.alet; if (w.v <= 0) { w.v = 0.72; this.animate(h, w.alet ? 'atk' : 'throw', 0.62); if (w.vur) setTimeout(() => { if (this.is === w) w.vur(); }, 330); }
    if (w.t >= w.d) { h.alet = null; this.is = null; w.f(); UI.hud(); this.see(); }
  },
  // Doğadan toplama: karede yapılabilecek iş
  hasat(x, y) {
    const m = this.map; if (!m.in(x, y)) return null; const o = m.o[y][x], k = x + '_' + y, lv = ustaLv('odun'), hiz = 1 - lv * 0.05;
    if (!o) return m.g[y][x] === 'water' ? { n: 'Su al', z: 0.7, f: () => UI.su(0) } : null;
    if (o.yapi) return o.yapi.k === 'tarla' || o.yapi.hp < yapiHp(o.yapi.k) || ['kapi', 'sandik', 'fici'].includes(o.yapi.k) ? { n: this.yapiAdi(o.yapi), z: 0, f: () => this.yapiKullan(o.yapi) } : null;
    if (o.t === 'well' && !o.dlg && !o.act && !o.note) return { n: 'Kuyudan su al', z: 0, f: () => UI.su(1) };
    if (o.name || o.id || o.dlg || o.act || o.say || o.kok !== undefined) return null; if (x < 3 || y < 3 || x > m.w - 4 || y > m.h - 4) return null;
    const bit = (tur, L, us) => () => { S.kesik[k] = [S.day, tur]; m.o[y][x] = tur ? null : { t: 'stump', x, y }; let i = 0; for (const [id, q] of L()) if (q > 0) { give(id, q); this.text({ x, y: y + i++ * 0.01 }, `+${q} ${ITEMS[id].n}`, '#e8d3a0'); } usta('odun', us); save(); };
    const yipran = g => { if (g && g.dur !== undefined) { g.dur = Math.max(0, g.dur - 1.2); if (g.dur <= 0) UI.toast(`${gearName(g)} kırıldı. Tamir et ya da yenisini yap.`, 'bad'); } };
    if (o.t === 'tree') { const g = aletBul(KESIM.agac); if (!g) return { n: 'Kuru dal topla', z: 0.6, f: () => this.topla(x, y, () => [['odun', 1]], 'Bu ağaçta kuru dal kalmadı. Kesmek için balta ya da nacak gerek.') }; const bal = g.id === 'balta' ? 0.7 : 1;
      return { n: 'Ağacı kes', z: 0.55, f: () => { if (yerlesimMi(x, y)) return UI.toast('Bu ağaç yerleşimin. Kesersen kızarlar.'); this.ugras(x, y, 'Ağaç kesiliyor', 5.6 * hiz * bal, g, () => { yipran(g); const h = this.hero(); this.fx.push({ type: 'devril', x, y, o: { ...o }, yon: (x - y) - (h.x - h.y) >= 0 ? 1 : -1, t: 0, d: 0.95 }); setTimeout(() => { Snd.play('devril'); this.shake = 5; FX.dust(x, y, 14, '#6a6a44'); }, 780); bit(0, () => [['odun', 3 + (lv / 3 | 0) + rnd(0, 2)], ['tohum', Math.random() < 0.12 ? 1 : 0]], 5)(); this.gurultu(x, y, 11 - lv * 0.4); }, () => { Snd.play('balta'); FX.dust(x, y, 3, '#c9a273'); this.sars_ = { x, y, t: 0.25 }; this.gurultu(x, y, 8 - lv * 0.3); }); } }; }
    if (o.t === 'log' || o.t === 'stump') { const g = aletBul(KESIM.agac) || (o.t === 'stump' && aletBul(['kurek'])); if (!g) return null; const kut = o.t === 'log'; return { n: kut ? 'Kütüğü parçala' : 'Kökü sök', z: 0.5, f: () => this.ugras(x, y, kut ? 'Kütük parçalanıyor' : 'Kök sökülüyor', 3.4 * hiz, g, () => { yipran(g); bit(1, () => [['odun', kut ? 3 + (lv / 4 | 0) : 1]], 3)(); }, () => { Snd.play('balta'); FX.dust(x, y, 3, '#c9a273'); this.gurultu(x, y, 6); }) }; }
    if (o.t === 'rock') { const g = aletBul(KESIM.kaya); if (!g) return { n: 'Taş topla', z: 0.55, f: () => this.topla(x, y, () => [['tas', 2]], 'Kopacak taş kalmadı. Kazma, balyoz ya da levyeyle kaya kırılır.') }; const iyi = ['kazma', 'balyoz'].includes(g.id);
      return { n: 'Kayayı kır', z: 0.55, f: () => this.ugras(x, y, 'Kaya kırılıyor', (iyi ? 4.6 : 7) * hiz, g, () => { yipran(g); FX.dust(x, y, 14, '#8a8d88'); bit(1, () => [['tas', 5 + (lv / 3 | 0) + rnd(0, 2)], ['hurda', Math.random() < 0.15 ? 1 : 0]], 5)(); this.gurultu(x, y, 11); }, () => { Snd.play('tas'); FX.spark(x, y, 12, 5); FX.dust(x, y, 3, '#a9aca4'); this.gurultu(x, y, 9 - lv * 0.3); }) }; }
    if (o.t === 'bush') return { n: 'Çalıyı ara', z: 0.65, f: () => this.topla(x, y, () => [['odun', 1], ['ot', Math.random() < 0.22 ? 1 : 0], ['tohum', Math.random() < 0.15 ? 1 : 0], ['uzum', Math.random() < 0.14 ? 1 : 0]], 'Bu çalıda bir şey kalmadı. Üç gün sonra yine bak.') };
    return null;
  },
  topla(x, y, L, bos) { const k = x + '_' + y; if (S.toplu[k] && S.day - S.toplu[k] < 3) return UI.toast(bos); this.ugras(x, y, 'Aranıyor', 1.7, null, () => { S.toplu[k] = S.day; let i = 0; for (const [id, q] of L()) if (q > 0) { give(id, q); this.text({ x, y: y + i++ * 0.01 }, `+${q} ${ITEMS[id].n}`, '#e8d3a0'); } usta('odun', 1); }, () => Snd.play('hisirti')); },

  // ---------- YAPILAR ----------
  yapiAdi(e) { if (e.k === 'tarla') return !e.ek ? 'Tohum ek' : tarlaBoy(e) === 3 ? 'Ürünü topla' : e.su >= S.day ? 'Toprak ıslak' : 'Sula'; if (e.hp < yapiHp(e.k) && !['kapi', 'sandik', 'fici'].includes(e.k)) return 'Onar'; return e.k === 'kapi' ? (e.acik ? 'Kapıyı kapat' : 'Kapıyı aç') : e.k === 'fici' ? `Fıçı (${e.su || 0} şişe su)` : YAPI[e.k].n; },
  yapiKullan(e) {
    const m = this.map, o = m.o[e.y][e.x]; if (e.k === 'sandik') return UI.depo(e); if (e.k === 'fici') return UI.su(2, e);
    if (e.k === 'kapi') { if (e.acik && this.at(e.x, e.y)) return UI.toast('Kapının arasında biri var'); e.acik = e.acik ? 0 : 1; o.t = e.acik ? 'acikkapi' : 'door'; Snd.play('kapi'); this.see(); UI.eyT = null; return save(); }
    if (e.k === 'tarla') {
      const b = tarlaBoy(e), yaz = () => { o.n = tarlaBoy(e) + (e.su >= S.day ? 10 : 0); UI.eyT = null; save(); };
      if (!e.ek) { if (!has('tohum')) return UI.toast('Tohum gerek. Evlerde, çalılarda ve hırdavatçıda bulunur.'); return this.ugras(e.x, e.y, 'Ekiliyor', 1.8, null, () => { take('tohum'); e.ek = S.day; e.boy = 0; usta('tarim', 3); yaz(); }, () => Snd.play('hisirti')); }
      if (b === 3) return this.ugras(e.x, e.y, 'Toplanıyor', 1.8, null, () => { const n = 4 + rnd(0, 2) + (ustaLv('tarim') / 2 | 0), t = Math.random() < 0.75 ? rnd(1, 2) : 0; give('sebze', n); if (t) give('tohum', t); this.text(e, `+${n} ${ITEMS.sebze.n}`, '#b9d08a'); e.ek = 0; e.boy = 0; usta('tarim', 8); yaz(); }, () => Snd.play('hisirti'));
      if (e.su >= S.day) return UI.toast('Bugün sulandı. Yarın yine bak.'); const f = (S.yapi || []).find(q => q.k === 'fici' && q.su > 0 && Math.hypot(q.x - e.x, q.y - e.y) < 9), s = has('kirlisu') ? 'kirlisu' : has('su') ? 'su' : null; if (!f && !s) return UI.toast('Sulamak için bir şişe su ya da yakında dolu bir fıçı gerek.');
      return this.ugras(e.x, e.y, 'Sulanıyor', 1.3, null, () => { if (f) f.su--; else { take(s); give('sise'); } for (const q of S.yapi) if (q.k === 'tarla' && q.ek && Math.hypot(q.x - e.x, q.y - e.y) < 1.6) { q.su = S.day; const r = m.o[q.y][q.x]; if (r) r.n = tarlaBoy(q) + 10; } usta('tarim', 2); yaz(); }, () => Snd.play('su'));
    }
    if (e.hp < yapiHp(e.k)) { if (!has('odun')) return UI.toast('Onarmak için 1 Kereste gerek'); return this.ugras(e.x, e.y, 'Onarılıyor', 1.8, null, () => { take('odun'); e.hp = Math.min(yapiHp(e.k), e.hp + 45); usta('insa', 2); Snd.play('cekic'); }, () => Snd.play('cekic')); }
  },
  // Kurulabilir mi? Olmuyorsa nedenini döner
  kurEngel(k, x, y) {
    const m = this.map, h = this.hero(); if (!m.in(x, y) || x < 2 || y < 2 || x > m.w - 3 || y > m.h - 3) return 'Buraya olmaz'; const o = m.o[y][x]; if (o && o.t !== 'stump' && !(o.t === 'bush' && !o.name)) return o.yapi ? 'Burada zaten bir yapı var' : 'Önce burayı boşalt'; if (['water', 'ford'].includes(m.g[y][x])) return 'Suya kurulmaz';
    if (yerlesimMi(x, y)) return 'Burası bir yerleşim. Kampını dışarıya kur.'; if (WORLD.gozlem && m.placeAt(x, y) === 'gozlem') return 'Burada olmaz'; if (k === 'tarla' && !['grass', 'dirt', 'field', 'ash'].includes(m.g[y][x])) return 'Tarla toprak ister'; if (h.tx === x && h.ty === y) return 'Üstünde duruyorsun'; if (this.at(x, y)) return 'Orada biri var'; if (m.npcs.some(n => n.x === x && n.y === y)) return 'Buraya olmaz'; return '';
  },
  yerlestir(x, y) {
    const k = this.kur; if (k === 'sok') { const e = yapiAt(x, y); if (!e) return UI.toast('Sökmek için kendi yapına dokun'); if (!this.walkTo(x, y, true, () => this.ugras(x, y, 'Sökülüyor', 1.6, null, () => { this.yapiYok(e, 1); }, () => Snd.play('cekic')))) UI.toast('Oraya ulaşamıyorsun'); return; }
    const Y = YAPI[k], en = this.kurEngel(k, x, y); if (en) return UI.toast(en); if (!Object.keys(Y.m).every(i => has(i, Y.m[i]))) { UI.toast('Malzeme bitti'); return this.kurMod(null); }
    if (!this.walkTo(x, y, true, () => { const e2 = this.kurEngel(k, x, y); if (e2) return UI.toast(e2); this.ugras(x, y, Y.n + ' kuruluyor', k === 'tasduvar' ? 2.8 : 1.9, null, () => {
      if (!Object.keys(Y.m).every(i => has(i, Y.m[i]))) return; if (this.at(x, y)) return UI.toast('Orada biri var'); for (const i in Y.m) take(i, Y.m[i]); const e = { k, x, y, hp: yapiHp(k), g: S.day }; if (k === 'fici') e.su = 2; if (k === 'sandik') { e.inv = {}; e.gear = []; } S.yapi.push(e); yapiKoy(this.map, e); this.map.join(); if (Y.t === 'fire' || Y.t === 'lamp') this.isikla(); if (['ates', 'yatak', 'cadir'].includes(k)) S.ev = [x, y];
      FX.dust(x, y, 8, '#8a7a5c'); usta('insa', 3); if ((S.kurdu = (S.kurdu || 0) + 1) <= 12) gainXp(4); Snd.play('cekic'); const s = kampSev(x, y); if (s.n > (S.kampEn || 0)) { S.kampEn = s.n; gainXp(8 * s.n); UI.banner(['', 'Ocak yandı', 'Küçük kamp', 'Düzenli kamp', 'Sağlam kamp', 'Kale'][s.n]); } save(); UI.kurBar();
    }, () => Snd.play('cekic')); })) UI.toast('Oraya ulaşamıyorsun');
  },
  yapiYok(e, iade) { S.yapi = S.yapi.filter(q => q !== e); const m = this.map; if (iade) { for (const i in YAPI[e.k].m) { const n = Math.floor(YAPI[e.k].m[i] / 2 + 0.5); give(i, n); } if (e.inv) { for (const i in e.inv) give(i, e.inv[i]); S.gear.push(...e.gear); } } m.o[e.y][e.x] = null; m.lights = m.lights.filter(l => !(l.yapi && l.x === e.x && l.y === e.y)); m.join(); this.isikla(); FX.dust(e.x, e.y, 12, '#8a7a5c'); this.see(); if (S.ev && S.ev[0] === e.x && S.ev[1] === e.y) { const q = S.yapi.find(q => ['ates', 'yatak', 'cadir'].includes(q.k)); S.ev = q ? [q.x, q.y] : null; } save(); UI.kurBar(); },
  isikla() { const m = this.map; this.light.fill(0); for (const l of m.lights) { const R = l.t === 'candle' ? 4 : 7; for (let y = Math.max(0, l.y - R); y <= Math.min(m.h - 1, l.y + R); y++) for (let x = Math.max(0, l.x - R); x <= Math.min(m.w - 1, l.x + R); x++) { const d = Math.hypot(x - l.x, y - l.y); if (d < R && los(m, l.x, l.y, x, y)) this.light[y * m.w + x] += (1 - d / R) * 0.95; } } },
  kurMod(k) { this.kur = k; UI.kurBar(); },
  // Kapana basan yaratık
  kapanBak() { for (const e of S.yapi) if (e.k === 'kapan') { const a = this.actors.find(a => a.kind === 'foe' && a.tx === e.x && a.ty === e.y && this.active(a) && !this.isPassive(a) && a.kapan !== e); if (!a) continue; a.kapan = e; a.path = []; a.yorgun = 4; a.av = 0; Snd.play('kapan'); this.yarala(a, 14); if (--e.hp <= 0) this.yapiYok(e); return; } },
  // Dövüş dışında hasar
  yarala(a, n) { a.m.hp -= n; a.hurt = 1; this.text(a, '-' + n, '#e07a5a'); FX.dust(a.x, a.y, 6, '#7a2f2a'); if (a.m.hp > 0) return false; const w = this.world(); if (a.key !== undefined) w.dead[a.key] = S.day; w.bodies.push({ x: a.tx, y: a.ty, mon: a.m.monster ? a.type : 0, hay: a.m.hayvan ? a.type : 0, look: a.m.look, items: ganimet('canta', 1, a.t || 0, 10) }); this.actors = this.actors.filter(q => q !== a); S.kills++; gainXp(Math.ceil((a.foe && a.foe.xp || 8) * 0.6)); return true; },
});
// Ateşin çevresindeki kampın düzeyi
function kampSev(x, y) {
  const L = (S.yapi || []).filter(e => Math.hypot(e.x - x, e.y - y) < 11), v = (...k) => L.filter(e => k.includes(e.k)).length, q = [['Ateş', v('ates') > 0], ['Barınak', v('cadir', 'yatak') > 0], ['Sandık', v('sandik') > 0], ['Su ya da tarla', v('fici', 'tarla') > 0], ['Çevre (8 parça)', v('duvar', 'tasduvar', 'cit', 'kazik', 'kapi') >= 8]]; let n = 0; if (q[0][1]) n = q.filter(e => e[1]).length; return { n, q };
}

// ---------- KANCALAR ----------
{ const o = G.update; G.update = function (dt) { o.call(this, dt); if (!S || !this.map || this.demo) return; if (this.mode === 'explore' && !UI.paused()) { this.isGit(dt); this.kpt = (this.kpt || 0) - dt; if (this.kpt <= 0) { this.kpt = 0.25; if (S.yapi && S.yapi.length) this.kapanBak(); } if (this.oldu) { const n = this.oldu; this.oldu = null; UI.gameOver(n); } } else if (this.is) this.isGit(dt); if (this.sars_ && (this.sars_.t -= dt) <= 0) this.sars_ = null; }; }
{ const o = G.tap; G.tap = function (x, y, a, tam) {
  if (this.mode !== 'explore' || UI.paused()) return o.call(this, x, y, a, tam); if (this.kur) return this.yerlestir(x, y); if (this.atis) return o.call(this, x, y, a, tam); const h = this.hero(), q = this.map.in(x, y) && this.map.o[y][x];
  if ((!a || a === h) && !this.usable(this.objAt(x, y)) && !this.bodies.some(b => b.x === x && b.y === y && b.items.length)) { if (q && q.t === 'bush') return o.call(this, x, y, a, tam); const w = this.hasat(x, y); if (w && !(q && q.yapi && !this.map.blocked(x, y) && q.yapi.k !== 'kapi')) { if (!this.walkTo(x, y, true, () => { const e = this.hasat(x, y); if (e) e.f(); })) UI.toast('Oraya ulaşamıyorsun'); return; } } return o.call(this, x, y, a, tam);
}; }
{ const o = G.yakin; G.yakin = function () { if (this.is || this.kur) return null; const b = o.call(this), h = this.hero(); if (!h || (b && b.d < 0.5)) return b; let w = b ? { d: b.d, n: b.n, f: b.f } : null; for (let y = h.ty - 1; y <= h.ty + 1; y++) for (let x = h.tx - 1; x <= h.tx + 1; x++) { const q = this.hasat(x, y); if (!q) continue; const d = Math.hypot(x - h.x, y - h.y) * 0.3 + q.z + (b ? 0.6 : 0); if (!w || d < w.d) w = { d, n: q.n, f: q.f }; } return w; }; }
{ const o = G.usable; G.usable = function (e) { return e && e.yapi && ['kapi', 'sandik', 'fici', 'tarla'].includes(e.yapi.k) ? false : o.call(this, e); }; }
{ const o = G.drawActor; G.drawActor = function (c, a) { if (!a.alet) return o.call(this, c, a); const w = a.m.weapon; a.m.weapon = a.alet; try { o.call(this, c, a); } finally { a.m.weapon = w; } }; }
{ const o = drawObj; drawObj = (c, q, X, Y, k, t, low) => { const s = G.sars_; o(c, q, s && q.x === s.x && q.y === s.y ? X + Math.sin(s.t * 60) * 2 * PS : X, Y, k, t, low); }; }
{ const o = G.drawFx; G.drawFx = function (c) {
  for (const f of this.fx) if (f.type === 'devril') { const p = iso(f.x, f.y), q = clamp(f.t / 0.8, 0, 1), k = Math.min(1, this.k[f.y * this.map.w + f.x] || 0.5) * (0.35 + this.amb() * 0.65); c.save(); c.globalAlpha = f.t > 0.8 ? clamp(1 - (f.t - 0.8) / 0.15, 0, 1) : 1; c.translate(p.x, p.y); c.rotate(f.yon * q * q * 1.45); drawObj(c, f.o, 0, 0, k, 0, false); c.restore(); }
  o.call(this, c); const w = this.is, h = this.hero(); if (w && h) { const p = iso(h.x, h.y), Q = clamp(w.t / w.d, 0, 1); c.fillStyle = 'rgba(6,9,12,.85)'; c.fillRect(p.x - 25, p.y - 74, 50, 7); c.fillStyle = '#e9b04c'; c.fillRect(p.x - 24, p.y - 73, 48 * Q, 5); c.font = '600 12px Bahnschrift,"Roboto Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.lineWidth = 3.5; c.strokeStyle = 'rgba(6,9,12,.85)'; c.strokeText(w.n, p.x, p.y - 80); c.fillStyle = '#f1e9d6'; c.fillText(w.n, p.x, p.y - 80); }
}; }
{ const o = G.labels; G.labels = function (c, h) {
  if (this.kur && this.mode === 'explore' && this.hover && !UI.paused()) { const { x, y } = this.hover, p = iso(x, y), sok = this.kur === 'sok', ok = sok ? !!yapiAt(x, y) : !this.kurEngel(this.kur, x, y); poly(c, ok ? 'rgba(138,190,101,.38)' : 'rgba(200,72,60,.4)', [p.x, p.y - 16, p.x + 32, p.y, p.x, p.y + 16, p.x - 32, p.y]); if (!sok && ok) { const Y = YAPI[this.kur]; c.globalAlpha = 0.62; drawObj(c, { t: Y.t, x, y, ...Y.ek, n: 0 }, p.x, p.y, 1, this.time, false); c.globalAlpha = 1; } }
  o.call(this, c, h);
}; }

// ---------- EKRANLAR ----------
const gider = m => `<p class="gider">${Object.keys(m).map(i => `<span class="${has(i, m[i]) ? '' : 'bad'}">${ITEMS[i].n} ${S.inv[i] || 0}/${m[i]}</span>`).join('')}</p>`;
Object.assign(UI, {
  insa(g = this.insaG || 'Kamp') {
    this.insaG = g; G.keys = {}; const h = G.hero(), T = el('div', 'jtabs'), body = [T]; for (const k of ['Kamp', 'Savunma', 'Geçim']) T.append(el('button', 'jt' + (k === g ? ' on' : ''), k, () => this.insa(k)));
    const e = S.ev && Math.hypot(S.ev[0] - h.x, S.ev[1] - h.y) < 14 ? S.ev : [h.tx, h.ty], s = kampSev(...e); body.push(el('p', 'kampl', s.q.map(([n, v]) => `<span class="${v ? 'iyi' : ''}">${v ? '✓' : '○'} ${n}</span>`).join('')));
    if (!S.yapi.length) body.push(el('p', 'role', 'Kamp ateşle başlar. Kayalardan taş, çalılardan ve ağaçlardan odun topla: ağacın ya da kayanın yanında dur, ekrandaki düğmeye bas. Üç taş, iki odun ve bir bezle nacak yaparsan ağaç da kesersin.'));
    const L = el('div', 'uret'); for (const k in YAPI) { const Y = YAPI[k]; if (Y.g !== g || Y.gizli) continue; const ok = Object.keys(Y.m).every(i => has(i, Y.m[i])), d = el('div', 'row yapi'), c = el('canvas', 'yres'); c.width = 96; c.height = 96; { const x = c.getContext('2d'); x.imageSmoothingEnabled = false; const z = Y.t === 'lamp' ? 0.8 : 1.15; x.translate(48, Y.t === 'lamp' ? 88 : 76); x.scale(z, z); drawObj(x, { t: Y.t, x: 5, y: 5, ...Y.ek, n: 0 }, 0, 0, 1, 0, false); } const b = el('button', 'btn main', 'Kur', () => { this.close(); G.kurMod(k); }); b.disabled = !ok; d.append(c, el('div', 'it', `<b>${Y.n}</b><small>${Y.d}</small>${gider(Y.m)}`), b); L.append(d); } body.push(L);
    this.modal('Kamp kur', body, [el('button', 'btn', 'Elde üret', () => this.craft('el')), Object.assign(el('button', 'btn', 'Yapı sök', () => { this.close(); G.kurMod('sok'); }), { disabled: !S.yapi.length })], 'orta');
  },
  kurBar() { let b = $('kurbar'); if (!b) { b = el('div'); b.id = 'kurbar'; document.body.append(b); } const k = G.kur; b.hidden = !k; document.body.classList.toggle('kuruyor', !!k); if (!k) return; b.innerHTML = ''; const Y = YAPI[k]; b.append(el('div', 'it', k === 'sok' ? '<b>Yapı sök</b><small>Yapına dokun. Malzemenin yarısı geri gelir.</small>' : `<b>${Y.n}</b>${gider(Y.m)}`), el('button', 'btn', 'Değiştir', () => { G.kurMod(null); this.insa(); }), el('button', 'btn main', 'Bitir', () => G.kurMod(null))); },
  // kay: 0 nehir, 1 kuyu, 2 fıçı
  su(kay, e) {
    const temiz = kay > 0, n = S.inv.sise || 0, kal = e ? e.su || 0 : 99, dol = Math.min(n, kal, 20), id = temiz ? 'su' : 'kirlisu', bak = () => this.su(kay, e);
    this.modal(['Nehir', 'Kuyu', 'Yağmur fıçısı'][kay], [el('p', 'read', temiz ? (e ? `İçinde ${kal} şişelik temiz su var.` : 'Su soğuk ve berrak.') : 'Su bulanık. Kaynatmadan içersen hastalanabilirsin. Ateşte kaynatınca temizlenir.'), el('p', 'role', `Susuzluk ${Math.round(S.susuz || 0)}/100. Boş şişe: ${n}.`)],
      [Object.assign(el('button', 'btn main', 'İç', () => { if (e) e.su--; S.susuz = Math.max(0, (S.susuz || 0) - (temiz ? 60 : 45)); Snd.play('su'); if (!temiz) kirliIc(); this.hud(); bak(); }), { disabled: kal < 1 || (S.susuz || 0) < 3 }), Object.assign(el('button', 'btn', dol ? `${dol} şişe doldur` : 'Şişe doldur', () => { take('sise', dol); give(id, dol); if (e) e.su -= dol; Snd.play('su'); bak(); }), { disabled: !dol })], 'small');
  },
  depo(e) {
    const yol = el('div', 'canta depo'), sol = el('div', 'bsol'), sag = el('div', 'bsag'), G1 = el('div', 'grid'), G2 = el('div', 'grid'), hep = this.depoH ? 1 : 0, mv = (id, q, a, b) => { const n = hep ? q : 1; a[id] -= n; if (a[id] <= 0) delete a[id]; b[id] = (b[id] || 0) + n; Snd.play('loot'); this.depo(e); };
    S.gear.forEach((g, i) => G1.append(this.cell(g.id, 1, false, () => { S.gear.splice(i, 1); e.gear.push(g); this.depo(e); }, g))); for (const id in S.inv) if (id !== 'pul' && ITEMS[id].type !== 'key') G1.append(this.cell(id, S.inv[id], false, () => mv(id, S.inv[id], S.inv, e.inv)));
    e.gear.forEach((g, i) => G2.append(this.cell(g.id, 1, false, () => { e.gear.splice(i, 1); S.gear.push(g); this.depo(e); }, g))); for (const id in e.inv) G2.append(this.cell(id, e.inv[id], false, () => mv(id, e.inv[id], e.inv, S.inv))); if (!G1.children.length) G1.append(el('p', 'empty', 'Çantan boş.')); if (!G2.children.length) G2.append(el('p', 'empty', 'Boş.'));
    sol.append(el('h3', '', 'Çantan'), G1, this.weightLine()); sag.append(el('h3', '', e.ad || 'Sandık'), G2); yol.append(sol, sag); const mal = ['tas', 'odun', 'hurda', 'civi', 'bez', 'deri', 'barut', 'tohum'];
    this.modal(e.ad || 'Sandık', yol, [el('button', 'btn' + (hep ? ' on' : ''), hep ? 'Yığın yığın taşı' : 'Tek tek taşı', () => { this.depoH = !hep; this.depo(e); }), el('button', 'btn main', 'Malzemeyi bırak', () => { for (const id of mal) if (S.inv[id]) { e.inv[id] = (e.inv[id] || 0) + S.inv[id]; delete S.inv[id]; } Snd.play('loot'); this.depo(e); })], 'wide');
  },
});
{ const o = UI.hud; UI.hud = function () { o.call(this); if (!S || G.demo) return; const n = $('needs'), ek = (t, b) => n.append(el('span', b ? 'bad' : '', t)); if (S.susuz > 50) ek('Susuz', S.susuz > 75); if (S.hasta > 0) ek('Hasta', 1); }; }
function okuKitap() { take('kitap'); pass(2); const L = Object.keys(USTA), k = L[rnd(0, L.length - 1)]; usta(k, 14 + ustaLv(k) * 5); S.kitap = (S.kitap || 0) + 1; UI.toast(`${USTA[k][0]} üzerine bir şeyler öğrendin`, 'good'); }

// ---------- SES, SİMGE, TUŞ ----------
Object.assign(ICONS, { cekic: '............|...#######..|..#########.|..#########.|...#####.##.|.....++.....|.....++.....|.....++.....|.....++.....|.....++.....|.....++.....|............' });
addEventListener('DOMContentLoaded', () => { $('btnKur').addEventListener('click', () => { Snd.play('click'); if (G.kur) return G.kurMod(null); if (G.mode === 'explore' && !UI.paused()) UI.insa(); }); });
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.repeat || !S || G.demo || G.mode !== 'explore') return; if (e.code === 'Escape' && G.kur) { e.stopImmediatePropagation(); return G.kurMod(null); } if (e.code === 'KeyV' && !UI.paused()) { if (G.kur) G.kurMod(null); else UI.insa(); } }, true);
