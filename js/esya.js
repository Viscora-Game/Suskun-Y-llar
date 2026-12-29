'use strict';
// Geniş dünya verisi: yeni eşyalar, nadirlik, ekler, geliştirme, ustalık, topluluklar, düşmanlar, yoldaşlar.

Object.assign(ITEMS, {
  sopa: { n: 'Çivili Sopa', type: 'weapon', melee: 1, dmg: [5, 9], ap: 3, w: 1.8, noise: 3, kan: 25, d: 'Çiviler et arar. Kanatır.' },
  balta: { n: 'Balta', type: 'weapon', melee: 1, dmg: [9, 14], ap: 3, w: 2, noise: 4, d: 'Odun için yapılmış. Odunla sınırlı kalmamış.' },
  balyoz: { n: 'Balyoz', type: 'weapon', melee: 1, dmg: [14, 21], ap: 5, w: 5, noise: 8, it: 1, d: 'Yavaş. Vurduğunu bir metre geri iter.' },
  mizrak: { n: 'Mızrak', type: 'weapon', melee: 1, dmg: [7, 12], ap: 3, reach: 2, w: 2.2, noise: 2, d: 'İki metre öteden vurur.' },
  kurek: { n: 'Kürek', type: 'weapon', melee: 1, dmg: [7, 10], ap: 3, w: 2.2, noise: 5, sers: 25, d: 'Mezar da kazar. Bazen sersemletir.' },
  altipatlar: { n: 'Altıpatlar', type: 'weapon', dmg: [11, 16], ap: 3, range: 8, mag: 6, ammo: 'mermi', w: 1.2, noise: 32, d: 'Ağır tepme, ağır yara.' },
  pompali: { n: 'Pompalı Tüfek', type: 'weapon', dmg: [19, 28], ap: 4, range: 5, mag: 4, ammo: 'mermi', w: 3.6, noise: 48, it: 1, d: 'Yakında yıkıcı. Vurduğunu geri iter.' },
  hafif: { n: 'Hafif Makineli', type: 'weapon', dmg: [6, 10], ap: 4, range: 7, mag: 12, ammo: 'mermi', seri: 2, w: 2.6, noise: 40, d: 'Her atışta iki kurşun.' },
  keskin: { n: 'Keskin Nişancı Tüfeği', type: 'weapon', dmg: [22, 33], ap: 6, range: 16, mag: 3, ammo: 'mermi', w: 4.2, noise: 50, d: 'Uzakta hata yapmaz.' },
  yay: { n: 'Bileşik Yay', type: 'weapon', dmg: [9, 13], ap: 3, range: 10, mag: 1, rl: 1, ammo: 'ok', w: 1.4, noise: 2, d: 'Sessiz. Çabuk doldurulur.' },
  palto: { n: 'Uzun Palto', type: 'armor', def: 2, w: 2.4, d: 'Kalın yün. 2 hasar düşürür.' },
  hurdazirh: { n: 'Hurda Zırh', type: 'armor', def: 5, w: 7, ses: 1.25, d: '5 hasar düşürür. Yürürken takırdar.' },
  raykaput: { n: 'Raylı Kaputu', type: 'armor', def: 3, w: 2.6, d: 'Gar bekçilerinin kaputu. 3 hasar düşürür.' },
  kislayelek: { n: 'Kışla Yeleği', type: 'armor', def: 4, w: 3.8, d: 'Asker işi plaka. 4 hasar düşürür.' },
  kurkmanto: { n: 'Kurt Kürkü', type: 'armor', def: 2, w: 2.2, ses: 0.75, d: '2 hasar düşürür, sesini boğar.' },
  kabukzirh: { n: 'Kök Kabuğu Zırh', type: 'armor', def: 6, w: 4.5, ses: 0.9, d: 'Uğultu Kökünden yontuldu. 6 hasar düşürür.' },
  bere: { n: 'Yün Bere', type: 'bas', def: 0, w: 0.1, ses: 0.9, d: 'Sıcak tutar. Sesini biraz boğar.' },
  migfer: { n: 'Miğfer', type: 'bas', def: 1, w: 1.2, d: '1 hasar düşürür, kritikleri yarıya indirir.' },
  raymigfer: { n: 'Lambalı Miğfer', type: 'bas', def: 1, w: 1, isik: 1, d: '1 hasar düşürür. Karanlıkta daha uzağı görürsün.' },
  tac: { n: 'Yankı Tacı', type: 'bas', def: 2, w: 0.6, sagir: 1, d: '2 hasar düşürür. Çığlıklar seni sağır etmez.' },
  gazmaskesi: { n: 'Gaz Maskesi', type: 'yuz', def: 1, w: 0.7, sagir: 1, d: '1 hasar düşürür. Çığlık ve sis işlemez.' },
  bezmaske: { n: 'Bez Maske', type: 'yuz', def: 0, w: 0.1, tehdit: 1, d: 'Yüzün görünmez. Tehditlerin daha inandırıcı.' },
  pul: { n: 'Karne Pulu', type: 'money', w: 0, d: 'Eski karnelerin pulları. Vadinin parası.' },
  et: { n: 'Kurutulmuş Et', type: 'food', food: 28, w: 0.3, d: 'Grubun açlığını 28 azaltır.' },
  sebze: { n: 'Taze Sebze', type: 'food', food: 22, w: 0.3, d: 'Cam Bahçe\'den. Açlığı 22 azaltır.' },
  deri: { n: 'Post', type: 'mat', w: 0.6, d: 'Kıyafet ve zırh malzemesi.' },
  odun: { n: 'Kereste', type: 'mat', w: 0.6, d: 'Kamp yapıları için.' },
  kirik: { n: 'Yankı Kırığı', type: 'mat', w: 0.1, d: 'Köklerden kopan, uğuldayan parça. Üst düzey geliştirmede kullanılır.' },
  saat: { n: 'Kurmalı Saat', type: 'throw', w: 0.3, d: 'Kur ve bırak: Suskunları uzun süre oyalar.' },
  ot: { n: 'Uyku Otu', type: 'mat', w: 0.1, d: 'Sakinleştirir. Çayı içilir, dumanı uyutur.' },
  dinamo: { n: 'Dinamo', type: 'key', w: 0, d: 'Fabrikadan çıkma ağır bir dinamo. Bir lokomotifi uyandırabilir.' },
  ors: { n: 'Küçük Örs', type: 'key', w: 0, d: 'Üzerinde BREN DEMİR yazıyor.' },
  ilac: { n: 'Serum Kutusu', type: 'key', w: 0, d: 'Hastane buzluğundan. Hâlâ soğuk.' },
  plaka1: { n: 'Ray Plakası', type: 'key', w: 0, d: 'Üzerinde altı rakam var. Gözlemevi\'nin üç anahtarından biri.' },
  plaka2: { n: 'Ses Plakası', type: 'key', w: 0, d: 'Kulağına tutunca mırıldanıyor. Üç anahtardan biri.' },
  plaka3: { n: 'Komuta Plakası', type: 'key', w: 0, d: 'Kışla mührü taşıyor. Üç anahtardan biri.' },
});
ITEMS.pala.kan = 15; ITEMS.bicak.kan = 20; ITEMS.levye.sers = 20; ITEMS.tufek.it = 0;
{ const V = { bicak: 14, levye: 22, pala: 34, sopa: 20, balta: 38, balyoz: 60, mizrak: 40, kurek: 18, arbalet: 48, yay: 58, tabanca: 60, altipatlar: 78, tufek: 90, pompali: 120, hafif: 135, keskin: 170, ceket: 24, palto: 40, yelek: 70, hurdazirh: 95, raykaput: 75, kislayelek: 110, kurkmanto: 80, kabukzirh: 220, bere: 8, migfer: 45, raymigfer: 70, tac: 160, gazmaskesi: 65, bezmaske: 8, bandaj: 6, ilkyardim: 22, konserve: 7, et: 6, sebze: 5, sise: 1, molotof: 14, mermi: 2, ok: 2, bez: 2, hurda: 3, alkol: 5, barut: 6, deri: 7, odun: 3, kirik: 28, saat: 12, ot: 5, pul: 1 }; for (const k in V) ITEMS[k].v = V[k]; }

const FAM = { yumruk: 'yumruk', bicak: 'bicak', mizrak: 'bicak', pala: 'bicak', levye: 'agir', sopa: 'agir', balta: 'agir', balyoz: 'agir', kurek: 'agir', arbalet: 'nisan', yay: 'nisan', tabanca: 'ates', altipatlar: 'ates', tufek: 'ates', pompali: 'ates', hafif: 'ates', keskin: 'ates' };
const USTA = {
  yumruk: ['Yumruk', 'Yumruk ve dipçik hasarı'], bicak: ['Kesici', 'Bıçak, pala ve mızrak'], agir: ['Ağır silah', 'Levye, sopa, balta, kürek, balyoz'], nisan: ['Sessiz nişan', 'Yay ve arbalet'], ates: ['Ateşli silah', 'Tabancadan tüfeğe'],
  gizli: ['Gizlenme', 'Sesin daha az duyulur'], konusma: ['Konuşma', 'Zarlarda ve pazarlıkta üstünlük'], tamir: ['Tamir', 'Geliştirme şansı ve tamir'],
};
const ustaLv = k => Math.min(10, Math.floor(Math.sqrt(((S.us || {})[k] || 0) / 12)));
function usta(k, n = 1) { if (!k || !S) return; const a = ustaLv(k); S.us[k] = (S.us[k] || 0) + n; const b = ustaLv(k); if (b > a) UI.toast(`${USTA[k][0]} ustalığı ${b}`, 'good'); }

const NADIR = [{ n: '', c: '#8d958f', k: 1 }, { n: 'Sağlam', c: '#8aa565', k: 1.12 }, { n: 'Nadir', c: '#6fb0d0', k: 1.26 }, { n: 'Yankılı', c: '#d59be0', k: 1.45 }];
const EKLER = {
  keskin: { n: 'Keskin', y: 'w', t: '+2 hasar', dmg: 2 }, dengeli: { n: 'Dengeli', y: 'w', t: '+8 isabet', isabet: 8 }, hizli: { n: 'Hızlı', y: 'w', t: '-1 AP', ap: -1 }, kanatan: { n: 'Kanatan', y: 'w', t: '%30 kanama', kan: 30 },
  avci: { n: 'Avcı', y: 'w', t: 'Suskunlara +%25', avci: 1 }, kuskucu: { n: 'Kuşkucu', y: 'w', t: 'İnsanlara +%25', insan: 1 }, susuz: { n: 'Susuz', y: 'w', t: 'Öldürünce 4 can', can: 4 }, boguk: { n: 'Boğuk', y: 'w', t: 'Gürültü yarıya iner', boguk: 1 },
  kalin: { n: 'Kalın', y: 'a', t: '+1 zırh', def: 1 }, dirençli: { n: 'Dirençli', y: 'a', t: '+6 can', hp: 6 }, sessiz: { n: 'Sessiz', y: 'a', t: 'Sesin %15 azalır', ses: 0.85 }, cepli: { n: 'Cepli', y: 'a', t: '+6 kg taşıma', yuk: 6 }, cevik: { n: 'Çevik', y: 'a', t: 'Düşman isabeti -6', kac: 6 },
};
const yer = id => { const t = ITEMS[id].type; return t === 'weapon' || t === 'armor' || t === 'bas' || t === 'yuz' ? t : null; };
newGear = (id, q = 0, lv = 0) => {
  const it = ITEMS[id], g = it.type === 'weapon' ? { id, dur: 100, mag: it.mag || 0 } : { id }; if (q) g.q = q; if (lv) g.lv = lv;
  if (q) { const P = Object.keys(EKLER).filter(k => EKLER[k].y === (it.type === 'weapon' ? 'w' : 'a') && !(k === 'boguk' && (it.noise || 0) < 20) && !(k === 'hizli' && it.ap < 3)); g.ek = []; for (let i = 0; i < q; i++) g.ek.push(P.splice(rnd(0, P.length - 1), 1)[0]); } return g;
};
const nadirlik = (sans = 0) => { const r = Math.random() * 100 - sans; return r < 3 ? 3 : r < 13 ? 2 : r < 38 ? 1 : 0; };
// Kuşanılmış parçanın gerçek değerleri
const gearCache = new Map();
function esya(g) {
  if (!g) return null; const b = g.own || ITEMS[g.id]; if (g.own || (!g.q && !g.lv)) return b; const key = g.id + (g.q || 0) + (g.lv || 0) + (g.ek || ''); let r = gearCache.get(key); if (r) return r;
  r = { ...b }; const lv = g.lv || 0, E = (g.ek || []).map(k => EKLER[k]), sum = k => E.reduce((a, e) => a + (e[k] || 0), 0);
  if (b.type === 'weapon') { const k = NADIR[g.q || 0].k * (1 + lv * 0.13); r.dmg = b.dmg.map(v => Math.round(v * k) + sum('dmg')); r.ap = Math.max(2, b.ap + sum('ap')); r.isabet = sum('isabet') + (lv >= 3 ? 5 : 0) + (lv >= 5 ? 5 : 0); r.kan = (b.kan || 0) + sum('kan'); r.avci = sum('avci'); r.insan = sum('insan'); r.can = sum('can'); if (sum('boguk')) r.noise = Math.round(b.noise / 2); r.yanki = lv >= 6; }
  else { r.def = b.def + Math.floor((g.q || 0) / 2 + lv * 0.6) + sum('def'); r.hp = sum('hp') + lv; r.ses = (b.ses || 1) * E.reduce((a, e) => a * (e.ses || 1), 1); r.yuk = sum('yuk'); r.kac = (b.kac || 0) + sum('kac'); }
  r.lv = lv; gearCache.set(key, r); return r;
}
const gearName = g => `${g.ek && g.ek.length ? EKLER[g.ek[0]].n + ' ' : g.q ? NADIR[g.q].n + ' ' : ''}${ITEMS[g.id].n}${g.lv ? ' +' + g.lv : ''}`;
const GIYSI = ['armor', 'bas', 'yuz'], giysiler = m => GIYSI.map(k => esya(m[k])).filter(Boolean);
const giysiTop = (m, k) => giysiler(m).reduce((a, e) => a + (e[k] || 0), 0), giysiCarp = m => giysiler(m).reduce((a, e) => a * (e.ses || 1), 1);
const gearValue = g => Math.round((ITEMS[g.id].v || 5) * [1, 1.7, 3, 5.5][g.q || 0] * (1 + (g.lv || 0) * 0.35) * (g.dur === undefined ? 1 : 0.4 + g.dur / 166));
// Zırhın verdiği canı günceller
function giy(m) { const n = giysiTop(m, 'hp'), d = n - (m.ekHp || 0); if (d) { m.max += d; m.hp = clamp(m.hp + d, 1, m.max); m.ekHp = n; } }

// Geliştirme: +1..+6. [şans, hurda, kırık, pul]
const GELIS = [[100, 2, 0, 5], [92, 3, 0, 10], [80, 5, 0, 20], [66, 7, 1, 35], [52, 9, 2, 60], [38, 12, 4, 100]];
const gelisSans = lv => Math.min(100, GELIS[lv][0] + ustaLv('tamir') * 3 + (member('bren') ? 8 : 0));

give = (id, q = 1, g) => { if (yer(id)) { if (g && typeof g === 'object') S.gear.push(g); else for (let i = 0; i < q; i++) S.gear.push(newGear(id)); } else S.inv[id] = (S.inv[id] || 0) + q; };
weight = () => { let w = 0; for (const k in S.inv) w += ITEMS[k].w * S.inv[k]; for (const g of S.gear) w += ITEMS[g.id].w; for (const m of S.party) for (const k of ['weapon', ...GIYSI]) if (m[k]) w += ITEMS[m[k].id].w; return w; };
const kapasite = () => S.party.reduce((a, m) => a + 9 + m.s.str * 1.8 + giysiTop(m, 'yuk'), 0);

// ---------- TOPLULUKLAR ----------
const TOPLUM = {
  ocak: { n: 'Son Ocak', d: 'Otuz bir kişi, bir ateş. Senin insanların.', c: '#e9b04c' },
  pazar: { n: 'Karavan Pazarı', d: 'Kimsenin yanında değiller. Herkese satarlar.', c: '#c98f4a' },
  cam: { n: 'Cam Bahçe', d: 'Cam altında yemek yetiştiren kırk kişi. Silahları az, sözleri çok.', c: '#8fbf6a' },
  ray: { n: 'Raylılar', d: 'Yedinci Gar\'ı tutuyorlar. Trenin bir gün yine yürüyeceğine inanıyorlar.', c: '#6f8fc0' },
  dinleyen: { n: 'Dinleyenler', d: 'Suskunların kutsal olduğuna inanıyorlar. Fısıltıyla konuşuyorlar.', c: '#b79ad0' },
  kisla: { n: 'Kışla', d: 'Elli yıl önceki emri hâlâ uygulayan askerlerin torunları.', c: '#a0a08a' },
  kizil: { n: 'Kızıl Bez', d: 'Kereste kampındaki yağmacılar. Aç, kalabalık, bölünmüş.', c: '#c8483c' },
};
const rep = id => (S.rep && S.rep[id]) || 0;
const repAd = v => v >= 60 ? 'Müttefik' : v >= 20 ? 'Dost' : v > -20 ? 'Tarafsız' : v > -60 ? 'Soğuk' : 'Düşman';
function itibar(id, d, sus) { const a = repAd(rep(id)); S.rep[id] = clamp(rep(id) + d, -100, 100); const b = repAd(rep(id)); if (!sus) UI.toast(`${TOPLUM[id].n}: ${d > 0 ? '+' : ''}${d}${a !== b ? ', artık ' + b.toLocaleLowerCase('tr') : ''}`, d > 0 ? 'good' : 'bad'); }

// ---------- DÜŞMANLAR ----------
Object.assign(FOES, {
  kosucu: { n: 'Koşucu', hp: 20, s: { str: 4, agi: 7, per: 1, cha: 0 }, w: { n: 'Pençe', melee: 1, dmg: [5, 8], ap: 3, noise: 0 }, ap: 11, monster: 1, xp: 22 },
  dev: { n: 'Yığın', hp: 62, s: { str: 8, agi: 1, per: 1, cha: 0 }, w: { n: 'Yumruk', melee: 1, dmg: [11, 17], ap: 5, noise: 0, it: 1 }, ap: 7, monster: 1, def: 2, xp: 45 },
  tukuren: { n: 'Tüküren', hp: 18, s: { str: 2, agi: 4, per: 4, cha: 0 }, w: { n: 'Balgam', dmg: [5, 9], range: 7, ap: 4, noise: 0, mag: 99, sivi: 1 }, ap: 7, monster: 1, xp: 25 },
  ana: { n: 'Ana Koro', hp: 130, s: { str: 7, agi: 2, per: 2, cha: 0 }, w: { n: 'Kollar', melee: 1, dmg: [11, 17], ap: 4, noise: 0, reach: 2 }, ap: 9, monster: 1, scream: 5, boss: 1, def: 2, xp: 180 },
  kurt: { n: 'Kurt', hp: 17, s: { str: 4, agi: 7, per: 3, cha: 0 }, w: { n: 'Diş', melee: 1, dmg: [5, 8], ap: 4, noise: 0, kan: 30 }, ap: 10, hayvan: 1, xp: 14 },
  ayi: { n: 'Ayı', hp: 60, s: { str: 9, agi: 3, per: 2, cha: 0 }, w: { n: 'Pençe', melee: 1, dmg: [12, 18], ap: 5, noise: 0, kan: 30 }, ap: 9, hayvan: 1, def: 1, xp: 45 },
  geyik: { n: 'Geyik', hp: 14, s: { str: 2, agi: 8, per: 5, cha: 0 }, w: { n: 'Boynuz', melee: 1, dmg: [2, 4], ap: 4, noise: 0 }, ap: 9, hayvan: 1, av: 1, xp: 8 },
  kizil: { n: 'Kızıl Bezli', hp: 24, s: { str: 5, agi: 4, per: 3, cha: 1 }, weapon: 'balta', look: 'kizil', xp: 24, giy: ['ceket', 'bezmaske'] },
  kizilok: { n: 'Kızıl Okçu', hp: 19, ap: 6, s: { str: 3, agi: 5, per: 4, cha: 1 }, weapon: 'yay', look: 'kizil', xp: 24, giy: ['', 'bezmaske'] },
  rakka: { n: 'Rakka', hp: 48, ap: 8, s: { str: 7, agi: 5, per: 4, cha: 5 }, weapon: 'balyoz', look: 'rakka', def: 1, xp: 80, giy: ['hurdazirh', ''], lider: 1 },
  asker: { n: 'Kışla Eri', hp: 26, ap: 6, s: { str: 4, agi: 4, per: 5, cha: 1 }, weapon: 'hafif', look: 'asker', xp: 32, giy: ['kislayelek', 'migfer'] },
  keskinci: { n: 'Kışla Nişancısı', hp: 21, ap: 6, s: { str: 3, agi: 4, per: 6, cha: 1 }, weapon: 'keskin', look: 'asker', xp: 34, giy: ['kislayelek', 'bere'] },
  karst: { n: 'Binbaşı Karst', hp: 56, ap: 8, s: { str: 6, agi: 5, per: 6, cha: 6 }, weapon: 'altipatlar', look: 'karst', def: 1, xp: 120, giy: ['kislayelek', 'migfer'], lider: 1 },
  dinleyen: { n: 'Dinleyen', hp: 22, s: { str: 4, agi: 5, per: 3, cha: 3 }, weapon: 'mizrak', look: 'dinleyen', xp: 24, giy: ['', ''] },
});
const HAYVAN = ['kurt', 'ayi', 'geyik'];
Object.assign(LOOKS, {
  hazar: { skin: '#b98a66', hair: '#cfc7b8', coat: '#7d4a2e', pants: '#3b332c', long: 1, scarf: '#d0a24a' }, perla: { skin: '#d8ab88', hair: '#2b211c', coat: '#4a6a62', pants: '#3a3a3c', long: 1, scarf: '#b5523c' }, sabo: { skin: '#c49a78', hair: '#8b8377', coat: '#9aa19a', pants: '#3a3d40', beard: 1 }, lir: { skin: '#a87450', hair: '#1d1713', coat: '#6a4a72', pants: '#2f2c30', beard: 1, scarf: '#c9a65a' },
  bren: { skin: '#b07e5c', hair: '#5a2c1c', coat: '#5a4a3c', pants: '#2f2d2b', big: 1, scarf: '#9a4a30' }, yasna: { skin: '#c99a78', hair: '#c7a25c', coat: '#50683f', pants: '#3c3a2c', long: 1, hood: '#3f5232' }, dorn: { skin: '#8a5c40', hair: '#1c1714', coat: '#5a5e4a', pants: '#34362c', beard: 1, big: 1 },
  mavra: { skin: '#a5745a', hair: '#6d6a68', coat: '#3f4e66', pants: '#272b34', long: 1, scarf: '#a03c34' }, tolm: { skin: '#c69674', hair: '#a35a2c', coat: '#4a5668', pants: '#2f3238', beard: 1 }, eyla: { skin: '#b58362', hair: '#dcd6ca', coat: '#6d8450', pants: '#4a4434', long: 1, scarf: '#d6c27a' }, izel: { skin: '#d6b79c', hair: '#1e1b20', coat: '#8a7a96', pants: '#4a4250', long: 1, hood: '#a99ab4' },
  karst: { skin: '#b88a6c', hair: '#77736a', coat: '#4d5340', pants: '#2c2f26', beard: 1, big: 1 }, rakka: { skin: '#9c6a4a', hair: '#16110e', coat: '#6a2a24', pants: '#2a2524', long: 1, big: 1, scarf: '#c03a2c' }, umar: { skin: '#b07c58', hair: '#e0dace', coat: '#50666a', pants: '#3c3b36', beard: 1 }, dova: { skin: '#a77656', hair: '#33271f', coat: '#6a5a40', pants: '#33302a', beard: 1 }, sefa: { skin: '#c08e6a', hair: '#54422f', coat: '#34506a', pants: '#2b2f36', beard: 1, scarf: '#d8d0bc' },
  kizil: { skin: '#a87a5a', hair: '#241c18', coat: '#5a3a32', pants: '#2d2a2a', scarf: '#b5342a' }, asker: { skin: '#b98b6b', hair: '#3a2f26', coat: '#5a6048', pants: '#383b2e' }, dinleyen: { skin: '#cfae94', hair: '#2a2428', coat: '#8f839c', pants: '#544c5a', hood: '#a99ab4' }, raybekci: { skin: '#b08060', hair: '#2f2620', coat: '#435064', pants: '#2a2e36' }, pazarci: { skin: '#c39270', hair: '#4a3222', coat: '#8a6a3c', pants: '#3a342c', scarf: '#6a8a70' }, bahceci: { skin: '#c8987a', hair: '#7a4a28', coat: '#7c9058', pants: '#4a463a', long: 1 }, ilkses: { skin: '#dcd2c4', hair: '#e8e4dc', coat: '#c9d6da', pants: '#8fa4ac', long: 1, small: 1 },
});
LOOKS.nara.old = 1; for (const k of ['hazar', 'eyla', 'umar']) LOOKS[k].old = 1; for (const k of ['hazar', 'perla', 'bren', 'yasna', 'mavra', 'eyla', 'izel', 'rakka', 'bahceci', 'ilkses']) LOOKS[k].fem = 1; for (const k of ['karst', 'rakka', 'dorn', 'kizil', 'asker', 'raybekci']) LOOKS[k].stern = 1;

Object.assign(COMPANIONS, {
  bren: { n: 'Bren', role: 'Dökmeci', s: { str: 8, agi: 2, per: 3, cha: 3 }, hp: 50, weapon: 'balyoz', armor: 'ceket', trust: 48 },
  yasna: { n: 'Yasna', role: 'Avcı', s: { str: 3, agi: 6, per: 7, cha: 2 }, hp: 32, weapon: 'yay', armor: null, trust: 42 },
  dorn: { n: 'Dorn', role: 'Kaçak asker', s: { str: 6, agi: 4, per: 5, cha: 2 }, hp: 44, weapon: 'pompali', armor: 'kislayelek', trust: 40 },
});
const EKIP = 4; // yanındakilerle birlikte en çok dört kişi, kalanı kampta bekler
const bekleyen = id => (S.kamp || []).find(m => m.id === id);
join = id => {
  if (member(id) || bekleyen(id)) return; const c = COMPANIONS[id], lv = S.level - 1, m = { id, n: c.n, s: { ...c.s }, hp: c.hp + lv * 3, max: c.hp + lv * 3, weapon: newGear(c.weapon), armor: c.armor ? newGear(c.armor) : null, look: id, trust: c.trust, healer: c.healer };
  S.fate[id] = 'yaninda'; if (S.party.length >= EKIP) { S.kamp.push(m); UI.toast(`${c.n} Son Ocak'ta seni bekleyecek`, 'good'); } else { S.party.push(m); UI.toast(`${c.n} gruba katıldı`, 'good'); }
};

Object.assign(BACKGROUNDS, {
  demirci: { n: 'Köy Demircisi', d: 'Demirin sesini bilirsin. Ocak sönünce yola düştün.', s: { str: 6, agi: 2, per: 3, cha: 3 }, weapon: 'balta', armor: 'ceket', inv: { hurda: 6, bandaj: 1 } },
  avci: { n: 'Dağ Avcısı', d: 'Günlerce kıpırdamadan bekleyebilirsin. İnsanlar seni daha çok yorar.', s: { str: 3, agi: 4, per: 6, cha: 1 }, weapon: 'yay', armor: null, inv: { ok: 14, et: 2, bandaj: 1 } },
});
{ const old = newState; newState = (n, bg, st) => Object.assign(old(n, bg, st), { rep: { ocak: 10 }, jobs: [], pano: {}, us: {}, kok: {}, kamp: [], kampLv: {}, shop: {}, done: {}, ayar: 1 }); newState.v = 3; }
RECIPES.push({ out: 'saat', q: 1, need: { hurda: 3, bez: 1 } }, { out: 'ilkyardim', q: 1, need: { bandaj: 2, alkol: 1, ot: 1 } }, { out: 'sopa', q: 1, need: { odun: 2, hurda: 1 } }, { out: 'mizrak', q: 1, need: { odun: 3, bicak: 1 } }, { out: 'bezmaske', q: 1, need: { bez: 2 } }, { out: 'palto', q: 1, need: { bez: 6, deri: 2 } }, { out: 'kurkmanto', q: 1, need: { deri: 7, bez: 2 } }, { out: 'hurdazirh', q: 1, need: { hurda: 14, deri: 3 } }, { out: 'migfer', q: 1, need: { hurda: 7, bez: 1 } }, { out: 'kabukzirh', q: 1, need: { kirik: 10, deri: 4, hurda: 8 } }, { out: 'tac', q: 1, need: { kirik: 7, hurda: 2 } });

// Ganimet tabloları: [eşya, ağırlık, en az, en çok]
const GANIMET = {
  ev: [['konserve', 6, 1, 2], ['bez', 7, 1, 3], ['alkol', 4, 1, 1], ['sise', 5, 1, 2], ['bandaj', 3, 1, 2], ['odun', 4, 1, 3], ['pul', 5, 4, 14]],
  sanayi: [['hurda', 10, 2, 6], ['barut', 4, 1, 2], ['odun', 4, 2, 4], ['alkol', 3, 1, 2], ['mermi', 3, 3, 8], ['pul', 4, 6, 18]],
  asker: [['mermi', 10, 5, 14], ['barut', 5, 1, 3], ['bandaj', 5, 1, 2], ['ilkyardim', 3, 1, 1], ['konserve', 4, 1, 3], ['pul', 5, 10, 30]],
  hastane: [['bandaj', 8, 1, 3], ['ilkyardim', 5, 1, 2], ['alkol', 6, 1, 3], ['ot', 5, 1, 3], ['bez', 5, 2, 4], ['pul', 3, 8, 20]],
  orman: [['odun', 8, 2, 5], ['deri', 4, 1, 2], ['ok', 6, 3, 7], ['ot', 5, 1, 2], ['et', 4, 1, 2]],
  arac: [['hurda', 8, 1, 4], ['sise', 5, 1, 2], ['bez', 5, 1, 2], ['alkol', 3, 1, 1], ['konserve', 3, 1, 1], ['mermi', 3, 2, 5], ['barut', 2, 1, 1], ['pul', 4, 3, 10]],
  mutfak: [['konserve', 9, 1, 2], ['sise', 6, 1, 3], ['alkol', 4, 1, 1], ['ot', 3, 1, 2], ['bez', 3, 1, 2]],
  canta: [['konserve', 6, 1, 1], ['bez', 5, 1, 2], ['bandaj', 4, 1, 1], ['pul', 6, 4, 12], ['ot', 3, 1, 2], ['mermi', 3, 2, 6], ['ok', 3, 2, 4], ['sise', 4, 1, 1]],
  kok: [['kirik', 10, 1, 3], ['hurda', 5, 3, 6], ['pul', 8, 15, 45], ['mermi', 5, 5, 12], ['ilkyardim', 2, 1, 1]],
};
const EKIPMAN = [['bicak', 'levye', 'sopa', 'kurek', 'bere', 'bezmaske', 'ceket', 'arbalet'], ['pala', 'balta', 'mizrak', 'tabanca', 'yay', 'palto', 'migfer', 'ceket'], ['balyoz', 'altipatlar', 'tufek', 'yelek', 'raykaput', 'gazmaskesi', 'kurkmanto', 'raymigfer'], ['pompali', 'hafif', 'keskin', 'hurdazirh', 'kislayelek', 'raymigfer', 'gazmaskesi']];
const ekipman = (t, sans = 0) => { const L = EKIPMAN[clamp(t - (Math.random() < 0.4 ? 1 : 0), 0, 3)], id = L[rnd(0, L.length - 1)], g = newGear(id, nadirlik(sans + t * 2)); if (g.dur) g.dur = rnd(55, 100); return [id, 1, g]; };
function ganimet(tab, n = 2, t = 0, sans = 28) { const L = GANIMET[tab], out = []; for (let i = 0; i < n; i++) { let r = Math.random() * L.reduce((a, q) => a + q[1], 0); for (const [id, w, a, b] of L) if ((r -= w) <= 0) { const e = out.find(q => q[0] === id); if (e) e[1] += rnd(a, b); else out.push([id, rnd(a, b)]); break; } } if (Math.random() * 100 < sans) out.push(ekipman(t)); return out; }
