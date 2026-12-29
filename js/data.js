'use strict';
// Eşyalar, karakterler ve oyun durumu (S). S düz JSON'dur; olduğu gibi kaydedilir.

const STAT = { str: 'Güç', agi: 'Çeviklik', per: 'Algı', cha: 'İkna' };
const STAT_INFO = {
  str: 'Yakın dövüş hasarı, can ve taşıma kapasitesi',
  agi: 'Aksiyon puanı, sıra önceliği ve kaçınma',
  per: 'Nişan, kritik vuruş ve ayrıntıları fark etme',
  cha: 'İkna, yalan ve tehdit',
};

const ITEMS = {
  // silahlar
  yumruk: { n: 'Yumruk', type: 'weapon', melee: 1, dmg: [2, 4], ap: 2, w: 0, noise: 0, hidden: 1 },
  bicak: { n: 'Bıçak', type: 'weapon', melee: 1, dmg: [4, 7], ap: 2, w: 0.5, noise: 0, d: 'Hızlı ve sessiz.' },
  levye: { n: 'Levye', type: 'weapon', melee: 1, dmg: [6, 9], ap: 3, w: 2, noise: 3, d: 'Kapı da açar, kafa da.' },
  pala: { n: 'Pala', type: 'weapon', melee: 1, dmg: [8, 12], ap: 3, w: 1.5, noise: 3, d: 'Ağır ama keskin.' },
  arbalet: { n: 'Arbalet', type: 'weapon', dmg: [9, 14], ap: 4, range: 9, mag: 1, ammo: 'ok', w: 3, noise: 4, d: 'Sessiz. Her atıştan sonra doldurulur.' },
  tabanca: { n: 'Tabanca', type: 'weapon', dmg: [8, 13], ap: 3, range: 9, mag: 6, ammo: 'mermi', w: 1, noise: 30, d: 'Güvenilir ama sesi uzaklara gider.' },
  tufek: { n: 'Av Tüfeği', type: 'weapon', dmg: [14, 21], ap: 4, range: 12, mag: 2, ammo: 'mermi', w: 3.5, noise: 45, d: 'Durdurucu güç. Çok gürültülü.' },
  // zırhlar
  ceket: { n: 'Deri Ceket', type: 'armor', def: 1, w: 1.5, d: 'Her darbeden 1 hasar düşürür.' },
  yelek: { n: 'Polis Yeleği', type: 'armor', def: 3, w: 3, d: 'Her darbeden 3 hasar düşürür.' },
  // sarf
  bandaj: { n: 'Bandaj', type: 'use', heal: 12, w: 0.1, d: '12 can verir, kanamayı durdurur, yerdekini kaldırır.' },
  ilkyardim: { n: 'İlk Yardım Çantası', type: 'use', heal: 28, w: 0.8, d: '28 can verir, kanamayı durdurur.' },
  konserve: { n: 'Konserve', type: 'food', food: 35, w: 0.5, d: 'Grubun açlığını 35 azaltır.' },
  sise: { n: 'Boş Şişe', type: 'throw', w: 0.3, d: 'Dövüşte fırlat: Suskunlar bir tur sese gider.' },
  molotof: { n: 'Molotof', type: 'throw', w: 0.5, d: 'Dövüşte fırlat: 3x3 alana 9-14 hasar.' },
  mermi: { n: 'Mermi', type: 'ammo', w: 0.03, d: 'Tabanca ve tüfek için.' },
  ok: { n: 'Arbalet Oku', type: 'ammo', w: 0.08, d: 'Arbalet için.' },
  // malzeme
  bez: { n: 'Bez', type: 'mat', w: 0.1, d: 'Üretim malzemesi.' },
  hurda: { n: 'Hurda', type: 'mat', w: 0.4, d: 'Üretim ve tamir malzemesi.' },
  alkol: { n: 'Alkol', type: 'mat', w: 0.5, d: 'Yanıcı. Üretim malzemesi.' },
  barut: { n: 'Barut', type: 'mat', w: 0.2, d: 'Mermi üretimi için.' },
  anahtar: { n: 'İstasyon Anahtarı', type: 'key', w: 0, d: 'Üzerinde "Pompa İst. - Ana Salon" yazıyor.' },
};

const RECIPES = [
  { out: 'bandaj', q: 1, need: { bez: 2 } },
  { out: 'molotof', q: 1, need: { sise: 1, alkol: 1, bez: 1 } },
  { out: 'mermi', q: 5, need: { hurda: 2, barut: 1 } },
  { out: 'ok', q: 4, need: { hurda: 2 } },
];

const BACKGROUNDS = {
  muhafiz: {
    n: 'Eski Muhafız', d: 'Yıllarca bir yerleşimin kapısını bekledin. Kapı düştü, sen kaldın.',
    s: { str: 5, agi: 3, per: 4, cha: 2 }, weapon: 'tabanca', armor: 'ceket', inv: { mermi: 10, bandaj: 1 },
  },
  izci: {
    n: 'İz Sürücü', d: 'Ormanda büyüdün. Sessizliğin ne zaman yalan söylediğini bilirsin.',
    s: { str: 3, agi: 5, per: 5, cha: 1 }, weapon: 'arbalet', armor: null, inv: { ok: 10, bandaj: 1, sise: 1 },
  },
  kacakci: {
    n: 'Kaçakçı', d: 'Her yerleşimde bir borcun, her yolda bir dostun var. Belki tersi.',
    s: { str: 3, agi: 4, per: 3, cha: 4 }, weapon: 'levye', armor: 'ceket', inv: { sise: 2, alkol: 1, bandaj: 1, konserve: 2 },
  },
  sifaci: {
    n: 'Gezgin Şifacı', d: 'Kurtardıklarını unutursun. Kurtaramadıkların seni unutmaz.',
    s: { str: 2, agi: 3, per: 4, cha: 5 }, weapon: 'bicak', armor: null, inv: { bandaj: 3, ilkyardim: 1, alkol: 1 },
  },
};

const LOOKS = {
  oyuncu: { skin: '#c99873', hair: '#2e2420', coat: '#5d6b52', pants: '#3b3a36', scarf: '#b5552f' },
  toren: { skin: '#b98662', hair: '#8b8780', coat: '#4a4038', pants: '#33302d', beard: 1, big: 1 },
  mira: { skin: '#d9ab88', hair: '#6d3322', coat: '#8a8f86', pants: '#3f4a50', long: 1, scarf: '#557a78' },
  kesh: { skin: '#a87450', hair: '#17140f', coat: '#6f5a32', pants: '#2f3330', hood: '#5b4a2a' },
  nara: { skin: '#c79c80', hair: '#d8d4cb', coat: '#5b4658', pants: '#3a3038', long: 1 },
  voss: { skin: '#c08f6e', hair: '#3a2a20', coat: '#5e2f28', pants: '#2b2a2a', beard: 1, big: 1 },
  edo: { skin: '#c49a78', hair: '#c9c4ba', coat: '#6a6248', pants: '#44403a', beard: 1 },
  yagmaci: { skin: '#b78a69', hair: '#29211c', coat: '#4d3b34', pants: '#2c2b2b', mask: '#1f2224' },
  sula: { skin: '#b98f70', hair: '#b9b4a8', coat: '#4f5b46', pants: '#3b382f', long: 1, scarf: '#a0703a' },
  ruya: { skin: '#cda07e', hair: '#26201d', coat: '#5a5d63', pants: '#38342f', long: 1 },
  gocmen: { skin: '#b88866', hair: '#4a3325', coat: '#7a5a48', pants: '#3c3a40', scarf: '#8d8a6a', long: 1 },
  cocuk: { skin: '#c4936f', hair: '#3a281d', coat: '#49606a', pants: '#3a3530', small: 1 },
  halk: { skin: '#c08c69', hair: '#4b382b', coat: '#58616a', pants: '#3a3835' },
};

const COMPANIONS = {
  toren: { n: 'Toren', role: 'Eski yağmacı', s: { str: 6, agi: 3, per: 3, cha: 2 }, hp: 42, weapon: 'pala', armor: 'ceket', trust: 45 },
  mira: { n: 'Mira', role: 'Şifacı', s: { str: 2, agi: 4, per: 5, cha: 4 }, hp: 30, weapon: 'tabanca', armor: null, trust: 40, healer: 1 },
  kesh: { n: 'Kesh', role: 'Hırsız', s: { str: 3, agi: 7, per: 4, cha: 3 }, hp: 28, weapon: 'bicak', armor: null, trust: 40 },
};

const FOES = {
  suskun: { n: 'Suskun', hp: 24, s: { str: 4, agi: 4, per: 1, cha: 0 }, w: { n: 'Pençe', melee: 1, dmg: [6, 9], ap: 4, noise: 0 }, ap: 7, monster: 1, xp: 15 },
  cigirtkan: { n: 'Çığırtkan', hp: 16, s: { str: 2, agi: 6, per: 1, cha: 0 }, w: { n: 'Pençe', melee: 1, dmg: [3, 6], ap: 4, noise: 0 }, ap: 8, monster: 1, scream: 3, xp: 20 },
  koro: { n: 'Koro', hp: 78, s: { str: 6, agi: 2, per: 1, cha: 0 }, w: { n: 'Kollar', melee: 1, dmg: [8, 13], ap: 4, noise: 0 }, ap: 8, monster: 1, scream: 5, boss: 1, def: 1, xp: 80 },
  jon: { n: 'Jon', hp: 26, s: { str: 4, agi: 3, per: 1, cha: 0 }, w: { n: 'Pençe', melee: 1, dmg: [5, 8], ap: 4, noise: 0 }, ap: 7, monster: 1, xp: 30 },
  yanki1: { n: 'Yankı', hp: 28, s: { str: 4, agi: 4, per: 3, cha: 0 }, weapon: 'levye', echo: 1, xp: 35 },
  yanki2: { n: 'Yankı', hp: 24, s: { str: 4, agi: 4, per: 3, cha: 0 }, weapon: 'bicak', echo: 1, xp: 35 },
  yagmaci: { n: 'Yağmacı', hp: 20, s: { str: 4, agi: 3, per: 3, cha: 1 }, weapon: 'pala', look: 'yagmaci', xp: 20 },
  nisanci: { n: 'Nişancı', hp: 17, ap: 5, s: { str: 3, agi: 3, per: 4, cha: 1 }, weapon: 'tabanca', look: 'yagmaci', xp: 20 },
  voss: { n: 'Voss', hp: 32, ap: 6, s: { str: 5, agi: 4, per: 5, cha: 5 }, weapon: 'tufek', look: 'voss', def: 2, xp: 50 },
};

let S = null; // oyun durumu
const SAVE_KEY = 'suskun-yillar-kayit-3';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const clone = o => JSON.parse(JSON.stringify(o));

let newGear = function(id) {
  const it = ITEMS[id];
  return it.type === 'weapon' ? { id, dur: 100, mag: it.mag || 0 } : { id };
};

let newState = function(name, bg, stats) {
  const b = BACKGROUNDS[bg], hp = 28 + stats.str * 2;
  return {
    name, bg, party: [{ id: 'oyuncu', n: name, s: { ...stats }, hp, max: hp, weapon: newGear(b.weapon), armor: b.armor ? newGear(b.armor) : null, look: 'oyuncu' }],
    inv: { konserve: 2, bez: 1, ...b.inv }, gear: [], hunger: 20, fatigue: 10, day: 1, hour: 8,
    flags: {}, fate: {}, notes: [], events: [], world: {}, map: 'dunya', pos: null, visited: {}, known: { kamp: 1, orsa: 1, pompa: 1, kontrol: 1 }, fog: {}, met: {}, codex: ['sessizlik', 'vadi', 'guven', 'siper', 'beden'], fresh: {}, barks: {},
    xp: 0, level: 1, points: 0, kills: 0,
  };
};

const hero = () => S.party[0];
const member = id => S.party.find(m => m.id === id);
const trustOf = id => { const m = member(id); return m ? m.trust : 0; };
const has = (id, q = 1) => (S.inv[id] || 0) >= q;
let give = function(id, q = 1) {
  const t = ITEMS[id].type;
  if (t === 'weapon' || t === 'armor') for (let i = 0; i < q; i++) S.gear.push(newGear(id));
  else S.inv[id] = (S.inv[id] || 0) + q;
};
function take(id, q = 1) { S.inv[id] = (S.inv[id] || 0) - q; if (S.inv[id] <= 0) delete S.inv[id]; }

let weight = function() {
  let w = 0;
  for (const k in S.inv) w += ITEMS[k].w * S.inv[k];
  for (const g of S.gear) w += ITEMS[g.id].w;
  for (const m of S.party) { if (m.weapon) w += ITEMS[m.weapon.id].w; if (m.armor) w += ITEMS[m.armor.id].w; }
  return w;
};
const capacity = () => kapasite();

const gain = d => d > 0 ? Math.ceil(d * 0.6) : d;
function trust(id, d, quiet) {
  const m = member(id);
  if (!m || !d) return; d = gain(d);
  m.trust = clamp(m.trust + d, 0, 100);
  if (!quiet) UI.toast(`${m.n}: güven ${d > 0 ? '+' : ''}${d}`, d > 0 ? 'good' : 'bad');
}
function trustAll(d) { const P = S.party.slice(1); if (!P.length) return; for (const m of P) trust(m.id, d, true); UI.toast(`${P.length > 1 ? 'Grup' : P[0].n}: güven ${d > 0 ? '+' : ''}${gain(d)}`, d > 0 ? 'good' : 'bad'); }

let join = function(id) {
  if (member(id)) return;
  const c = COMPANIONS[id];
  S.party.push({ id, n: c.n, s: { ...c.s }, hp: c.hp, max: c.hp, weapon: newGear(c.weapon), armor: c.armor ? newGear(c.armor) : null, look: id, trust: c.trust, healer: c.healer });
  S.fate[id] = 'yaninda';
  UI.toast(`${c.n} gruba katıldı`, 'good');
};
function leave(id, fate) {
  S.party = S.party.filter(m => m.id !== id);
  S.fate[id] = fate;
}
function gainXp(n) {
  S.xp += n;
  while (S.xp >= S.level * 80) {
    S.xp -= S.level * 80; S.level++; S.points++;
    for (const m of [...S.party, ...(S.kamp || [])]) { m.max += 3; m.hp += 3; if (m.trust !== undefined && S.level % 3 === 0) { const k = Object.keys(m.s).filter(q => m.s[q] < 9).sort((a, b) => m.s[b] - m.s[a])[0]; if (k) m.s[k]++; } }
    UI.toast(`Seviye ${S.level}: karakter ekranında 1 puanın var`, 'good');
  }
}
function pass(hours) {
  S.hour += hours; while (S.hour >= 24) { S.hour -= 24; S.day++; }
  S.hunger = clamp(S.hunger + hours * 3, 0, 100);
  S.fatigue = clamp(S.fatigue + hours * 3, 0, 100);
}
function codex(id) { if (!S.codex.includes(id)) { S.codex.push(id); S.fresh.bilgi = 1; UI.hud(); } }
function addNote(id) { if (!S.notes.includes(id)) { S.notes.push(id); S.fresh.kayit = 1; UI.toast('Yeni kayıt: ' + NOTES[id].n); UI.hud(); } }
let SLOT = 1; try { SLOT = +localStorage.getItem('suskun-slot') || 1; } catch (e) { /* özel mod */ }
const slotKey = n => SAVE_KEY + (n > 1 ? '-s' + n : '');
function setSlot(n) { SLOT = n; try { localStorage.setItem('suskun-slot', n); } catch (e) { /* özel mod */ } }
function save() { if (G.demo) return; try { localStorage.setItem(slotKey(SLOT), JSON.stringify(S)); } catch (e) { /* özel modda kayıt kapalı olabilir */ } }
function loadSave(n = SLOT) { try { return JSON.parse(localStorage.getItem(slotKey(n))); } catch (e) { return null; } }
function silSave(n = SLOT) { try { localStorage.removeItem(slotKey(n)); } catch (e) { /* özel mod */ } }
