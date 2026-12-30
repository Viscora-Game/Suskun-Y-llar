'use strict';
// Sıra tabanlı dövüş. Birimler G.actors içindeki aktörlerin kendisidir; unit/side/ap alanları dövüşte eklenir.

let C = null;

// Menzilli silahla da vurulur: tüfek dipçiği, yay kolu. Silah yoksa ya da kırıksa yumruk
const YUMRUK = { n: 'Yumruk', melee: 1, dmg: [3, 6], ap: 2, noise: 1, sers: 12, el: 1 }, dipCache = {};
const dipcik = id => dipCache[id] || (dipCache[id] = (() => { const w = ITEMS[id].w, t = FAM[id] === 'nisan'; return { n: t ? 'Kabzayla vur' : 'Dipçik', melee: 1, dmg: [Math.round(4 + w * 1.1), Math.round(6 + w * 2)], ap: 3, noise: 3, sers: t ? 15 : 28, it: w > 3 ? 1 : 0, dip: 1 }; })());
let wpn = u => { const g = u.m.weapon; if (!g || g.dur <= 0) return YUMRUK; const e = esya(g); return !e.melee && u.yakin && !g.own ? dipcik(g.id) : e; };
const silahGor = g => !g || g.dur <= 0 || g.own ? null : g.id + '*' + ((g.lv || 0) >= 6 || g.q === 3 ? 2 : (g.lv || 0) >= 3 || g.q === 2 ? 1 : 0);
const menzil = w => w.melee ? w.reach || 1 : w.range;
const aile = u => { const w = wpn(u); return w.el || w.dip ? 'yumruk' : FAM[u.m.weapon.id]; };
const uLv = u => u.side === 'party' ? ustaLv(aile(u)) : 0;
// Bir vuruşun hasar aralığı: güç, ustalık, ekler ve hedefin zırhı dahil
function hasar(u, t, w = wpn(u)) {
  const mon = t.m.monster || t.m.echo || t.m.hayvan, b = w.melee && !u.m.monster && !u.m.hayvan ? Math.floor(u.m.s.str * (w.el ? 0.9 : w.dip ? 0.7 : 0.5)) : 0, k = (1 + uLv(u) * 0.04) * (mon ? 1 + (w.avci || 0) * 0.25 : 1 + (w.insan || 0) * 0.25), z = Math.max(0, armorOf(t) - (u.m.del || 0)); // yüksek kademe zırhı deler
  return w.dmg.map(v => Math.max(1, Math.round((v + b) * k) - z));
}
const isMelee = u => !!wpn(u).melee;
const alive = u => !u.gone;
const able = u => !u.gone && !u.down;
const enemiesOf = u => C.units.filter(t => able(t) && t.side !== u.side);
const occupied = (x, y, skip) => C.units.some(u => u !== skip && alive(u) && u.tx === x && u.ty === y) || G.actors.some(a => !a.unit && a !== skip && a.kind !== 'party' && G.active(a) && a.tx === x && a.ty === y);
const blockFor = u => (x, y) => G.map.blocked(x, y) || occupied(x, y, u);

function maxAP(u) {
  if (u.foe) return (u.foe.ap || 7) + 2;
  let a = 10 + (u.m.s.agi >= 5 ? 1 : 0) + (u.m.s.agi >= 7 ? 1 : 0) + (u.m.s.agi >= 9 ? 1 : 0);
  if (u.m.trust >= 75) a++;
  if (S.hunger > 75) a--; if (weight() > capacity()) a -= 2;
  return a;
}
// Tur başına bedava yürüyüş. Bitince her metre 1 AP yer
const hareket = u => u.foe ? (u.m.hayvan ? 6 : u.type === 'kosucu' ? 6 : u.type === 'dev' ? 3 : 4) : 5 + (u.m.s.agi >= 6 ? 1 : 0);
const yolu = u => yuvar((u.hr || 0) + u.ap), kalanAP = (u, q) => Math.min(u.ap, yuvar(yolu(u) - q));
function armorOf(u) { return (u.m.def || 0) + giysiTop(u.m, 'def'); }
// Hedefin, atıcı yönündeki komşu karesinde engel varsa siperdedir
function inCover(t, x, y) {
  const dx = x - t.tx, dy = y - t.ty;
  if (Math.abs(dx) >= Math.abs(dy) && dx && G.map.blocked(t.tx + Math.sign(dx), t.ty)) return true;
  return !!(Math.abs(dy) >= Math.abs(dx) && dy && G.map.blocked(t.tx, t.ty + Math.sign(dy)));
}
function hitPct(u, t, x = u.tx, y = u.ty) {
  const w = wpn(u), d = Math.hypot(t.tx - x, t.ty - y); let p;
  if (w.melee) p = 76 + u.m.s.agi * 2 - (t.m.s.agi || 0) * 2;
  else { p = 62 + u.m.s.per * 5 - Math.max(0, d - 4) * 5 - (d < 1.5 && !w.melee ? 15 : 0); if (inCover(t, x, y)) p -= 28; if (u.foe) p -= 12; }
  p += (w.isabet || 0) + uLv(u) * 1.5 - giysiTop(t.m, 'kac');
  if (C && C.sis > 0) p -= w.melee ? 15 : 35; if (t.guard) p -= 22; if (t.down) p += 30; if (t.sleep) p += 20;
  if (u.side === 'party' && S.fatigue > 70) p -= 10;
  return clamp(Math.round(p), 5, 97);
}
function canHit(u, t, x = u.tx, y = u.ty) {
  const w = wpn(u), d = Math.hypot(t.tx - x, t.ty - y);
  if (d > menzil(w) + 0.5) return false;
  if (w.melee && d < 1.5 && Math.abs(t.tx - x) && Math.abs(t.ty - y) && G.map.blocked(t.tx, y) && G.map.blocked(x, t.ty)) return false;
  return los(G.map, x, y, t.tx, t.ty);
}
const obeys = u => u.id === 'oyuncu' || (!u.konuk && u.m.trust >= 40);
const log = t => UI.log(t);

async function startCombat(foes, opts = {}) {
  if (C) return;
  Snd.play('fight'); G.mode = 'combat'; G.intent = null; G.pan = { x: 0, y: 0 };
  const party = G.actors.filter(a => a.kind === 'party'), konuk = konukBul(foes), used = [];
  const free = (a) => {
    const f = flood(G.map, a.tx, a.ty, (x, y) => G.map.blocked(x, y), 6); let b = null;
    for (const i of f.q) { const x = i % f.W, y = (i / f.W) | 0; if (!used.some(u => u[0] === x && u[1] === y) && !foes.some(q => q.tx === x && q.ty === y) && (!b || f.dist[i] < b[0])) b = [f.dist[i], x, y]; }
    if (b) { a.tx = b[1]; a.ty = b[2]; } used.push([a.tx, a.ty]);
  };
  for (const a of [...foes, ...party, ...konuk]) a.path = [];
  { const dolu = new Set(); for (const a of foes) { const k = a.tx + '_' + a.ty; if (dolu.has(k)) free(a); dolu.add(a.tx + '_' + a.ty); } }
  party.forEach(free); konuk.forEach(free);
  const foePos = []; for (const a of foes) foePos.push(a);
  C = { units: [...party, ...konuk, ...foes], round: 0, noise: 0, waves: 0, active: null, input: false, over: null, mode: null, burn: [], surprise: !!opts.surprise, loud: null, kok: opts.kok, dalga: opts.dalga || 0 };
  for (const u of C.units) Object.assign(u, { unit: true, side: u.kind === 'party' || konuk.includes(u) ? 'party' : 'foe', konuk: konuk.includes(u), gone: false, down: false, guard: false, stun: 0, lure: null, lureT: 0, yakin: false, healed: false, shielded: false, testing: false });
  const grow = 1 + (S.party.length - 1) * 0.2; for (const a of foes) { a.sleep = 0; a.alert = false; a.av = 0; a.sus = 0; if ((a.m.monster || a.m.echo) && a.m.hp === a.m.max && !a.buyudu) a.buyudu = a.m.hp = a.m.max = Math.round(a.m.max * grow); if (!a.dayanik) { a.dayanik = 1; const e = Math.round(a.m.max * 0.35); a.m.max += e; a.m.hp += e; } }
  for (const a of foes) codex(a.foe.echo ? 'yanki' : a.type === 'nisanci' || a.type === 'voss' ? 'yagmaci' : a.type); G.see();
  { const b = foes.find(a => a.foe.boss); if (b) await UI.bossGiris(b); } UI.combat(true); UI.banner(opts.surprise ? 'Gafil avladın' : 'Dövüş'); await sleep(900);
  if (konuk.length) ortakSes(konuk);
  const init = u => u.m.s.agi + Math.random() * 6;
  C.order = C.units.map(u => [init(u) + (u.side === 'party' ? 1.5 : 0), u]).sort((a, b) => b[0] - a[0]).map(q => q[1]);
  if (C.surprise) log('Düşmanlar ilk turu kaçırıyor.');
  while (!C.over) {
    C.round++;
    for (const u of [...C.order]) {
      if (C.over) break; if (!alive(u)) continue;
      if (C.surprise && C.round === 1 && u.side !== 'party') continue;
      await takeTurn(u); checkEnd();
    }
    for (const b of C.burn) b.t--; C.burn = C.burn.filter(b => b.t > 0); if (C.sis) C.sis--;
    if (!C.over && C.noise >= 100) await reinforce();
  }
  await sleep(600); finish();
}

function checkEnd() {
  if (C.over) { if (C.resolve) { const r = C.resolve; C.resolve = null; r(); } return true; }
  const h = C.units.find(u => u.id === 'oyuncu');
  if (h.gone || !C.units.some(u => u.side === 'party' && !u.konuk && able(u))) C.over = 'loss';
  else if (!C.units.some(u => u.side !== 'party' && able(u))) {
    if (C.dalga > 0) { C.dalga--; C.dn = (C.dn || 0) + 1; for (const a of kokBirim(C.kok, C.dn, 0)) { Object.assign(a, { unit: true, side: 'foe', gone: false, down: false, stun: 2 }); C.units.push(a); C.order.push(a); } if (C.units.some(u => u.side !== 'party' && able(u))) { Snd.play('scream'); G.shake = 9; UI.banner(C.dalga ? 'Yeni dalga' : 'Son dalga'); log('Kök yarılıyor. Topraktan yenileri çıkıyor.'); return false; } }
    C.over = 'win';
  }
  if (C.over && C.resolve) { const r = C.resolve; C.resolve = null; r(); }
  return !!C.over;
}

async function takeTurn(u) {
  C.active = u; C.mode = null; u.guard = false; G.pan = { x: 0, y: 0 }; UI.combat();
  if (C.burn.some(b => b.x === u.tx && b.y === u.ty)) { const d = rnd(3, 5); G.text(u, `-${d} yanık`, '#ff9a4a'); await wound(u, d); await sleep(300); if (!alive(u) || checkEnd()) return; }
  if (u.m.bleed && !u.down) { await sleep(250); const d = 2; u.m.bleed--; G.text(u, `-${d} kanama`, '#d8604f'); await wound(u, d); if (!able(u) || checkEnd()) return; }
  if (u.down) { u.downT--; G.text(u, u.downT > 0 ? 'Yardım bekliyor' : '', '#e8d3a0'); if (u.downT <= 0) { log(`${u.m.n} kan kaybından öldü.`); die(u); } await sleep(500); return; }
  if (!u.m.monster) u.yakin = u.side === 'party' ? !!u.yakin : false; u.ap = Math.max(1, maxAP(u) - u.stun + (u.ekAP || 0) - (u.yavas ? 2 : 0)); u.hr = u.yavas ? 0 : Math.max(0, hareket(u) - u.stun); u.stun = 0; u.ekAP = 0; u.yavas = 0; turBasi(u);
  if (u.side === 'party' && u.id !== 'oyuncu' && !u.konuk && await loyaltyCheck(u)) return;
  if (u.side === 'party' && obeys(u)) {
    C.input = true; C.path = null; C.sel = null; UI.combat();
    await new Promise(r => { C.resolve = r; }); C.input = false; UI.combat();
  } else {
    if (u.side === 'party' && !u.konuk) { G.text(u, 'Emir dinlemiyor', '#e8b04c'); log(`${u.m.n} sana güvenmiyor ve kendi başına hareket ediyor.`); await sleep(500); }
    await sleep(220); await ai(u);
  }
}

// Güven düşükse: taraf değiştirme veya kaçış
async function loyaltyCheck(u) {
  const t = u.m.trust, human = C.units.some(x => x.side === 'foe' && able(x) && !x.m.monster);
  if (t < 20 && human && !u.testing) {
    u.testing = true;
    if (Math.random() < 0.65) {
      u.side = 'foe'; u.traitor = true; leave(u.id, 'ihanet'); G.shake = 8; Snd.play('bad');
      UI.banner(`${u.m.n} taraf değiştirdi`); log(`${u.m.n}: "Sana hiçbir zaman güvenmedim."`); trustAll(-4); UI.hud(); await sleep(1300); return true;
    }
  }
  const P = C.units.filter(x => x.side === 'party' && alive(x)), avg = P.reduce((a, x) => a + Math.max(0, x.m.hp) / x.m.max, 0) / P.length;
  if (t < 35 && (avg < 0.5 || u.m.hp / u.m.max < 0.4) && Math.random() < 0.5) {
    u.gone = true; leave(u.id, 'gitti'); G.actors = G.actors.filter(a => a !== u); Snd.play('bad');
    UI.banner(`${u.m.n} seni terk etti`); log(`${u.m.n} dövüşten kaçtı. Geri dönmeyecek.`); UI.hud(); await sleep(1300); return true;
  }
  return false;
}

// ---------- EYLEMLER ----------
// Hareket puanı metreyle azalır: düz 1, çapraz 1,4
const yuvar = n => Math.round(n * 10) / 10, sayi = n => String(yuvar(n)).replace('.', ',');
async function moveStep(u, x, y) { if (!C || C.over || !able(u)) return; const uz = x !== u.tx && y !== u.ty ? 1.4 : 1, bd = Math.min(u.hr || 0, uz); u.hr = yuvar((u.hr || 0) - bd); u.ap = Math.max(0, yuvar(u.ap - uz + bd)); G.face(u, x, y); u.tx = x; u.ty = y; u.walk = 1; Snd.play('step'); if (FX.rain < 0.3) FX.dust(u.x, u.y, 2); await sleep(120 * uz); if (C && C.pusu) await pusuBak(u); if (C && C.burn.some(b => b.x === x && b.y === y)) { const d = rnd(2, 4); G.text(u, `-${d} yanık`, '#ff9a4a'); await wound(u, d); } }

const SES = { tabanca: 'shot', altipatlar: 'agirshot', tufek: 'agirshot', pompali: 'pompa', hafif: 'seri', keskin: 'agirshot', arbalet: 'bow', yay: 'bow', balyoz: 'agir', kurek: 'agir', levye: 'agir', sopa: 'agir', balta: 'agir', kazma: 'agir', zincir: 'agir' };
const SARS = { pompali: 13, keskin: 11, tufek: 9, altipatlar: 9, balyoz: 9, balta: 5, kurek: 5, kazma: 8, zincir: 5 };
async function attack(u, t) {
  const w = wpn(u), pct = hitPct(u, t), g = u.m.weapon, id = w.dip || w.el || !g || g.own ? '' : g.id, fam = u.side === 'party' ? aile(u) : null; u.ap = yuvar(u.ap - w.ap); G.face(u, t.tx, t.ty); G.animate(u, w.dip ? 'dip' : w.n === 'Tekme' ? 'tekme' : 'atk', w.melee ? (w.ap > 4 ? 0.72 : 0.55) : 0.4); if (w.melee) await sleep(w.ap > 4 ? 240 : 130);
  if (g && !g.own && !w.el && g.dur > 0 && u.side === 'party') { g.dur = Math.max(0, g.dur - (w.dip ? 0.7 : w.melee ? 1.4 : 1)); if (!g.dur) UI.toast(`${gearName(g)} kırıldı`, 'bad'); }
  if (w.noise) { C.noise = Math.min(100, C.noise + w.noise); if (w.noise > 20) C.loud = u; }
  let vurdu = 0;
  for (let n = 0; n < (w.seri || 1) && able(t); n++) {
    if (!w.melee) {
      if (g.mag <= 0) break; g.mag--; const kur = w.ammo === 'mermi'; G.fx.push({ type: 'shot', x: u.x, y: u.y, x2: t.x + (n ? 0.2 : 0), y2: t.y, gun: kur, col: w.sivi ? '#9fae4c' : kur ? '#ffe1a0' : '#c8b894', t: 0, d: 0.18 }); Snd.play(w.sivi ? 'bow' : SES[id] || 'shot'); if (kur) { G.shake = SARS[id] || 7; FX.muzzle(u, t); }
    } else Snd.play('swing');
    await sleep(w.melee ? 150 : 110);
    if (Math.random() * 100 < pct) {
      vurdu++; const crit = Math.random() * 100 < (5 + u.m.s.per * 2 + uLv(u) + kritEk(u, w)) * (t.m.bas && t.m.bas.id === 'migfer' ? 0.5 : 1), [a, b] = hasar(u, t, w), d = Math.round(rnd(a, b) * (crit ? 1.6 : 1));
      log(`${u.m.n}, ${t.m.n} hedefine ${d} hasar verdi${crit ? ' (kritik)' : ''}.`);
      G.text(t, (crit ? 'Kritik ' : '') + '-' + d, crit ? '#ffcf5a' : '#f0745f'); Snd.play(SES[id] === 'agir' || w.dip ? 'agir' : 'hit'); FX.blood(t, t.x - u.x, t.y - u.y, (crit ? 26 : 13) + (w.yanki ? 8 : 0), t.m.monster || t.m.echo); if (w.yanki) G.fx.push({ type: 'wave', x: t.x, y: t.y, r: 1.4, t: 0, d: 0.4, col: '#d59be0' });
      FX.freeze = crit ? 0.12 : w.ap > 4 ? 0.09 : 0.05; G.shake = Math.max(G.shake, crit ? 9 : (SARS[id] || 4)); const can = able(t);
      if (Math.random() * 100 < (w.kan || 0) + (crit ? 40 : 6) && (!t.m.monster || (w.kan > 0 && Math.random() < 0.6))) { t.m.bleed = 3; }
      if (w.sers && Math.random() * 100 < w.sers && !t.foe?.boss) { t.stun = Math.max(t.stun || 0, 3); G.text(t, 'Sersem', '#e8d3a0'); }
      if (w.it && !t.foe?.boss && t.type !== 'koro' && t.type !== 'dev') { const x = t.tx + Math.sign(t.tx - u.tx), y = t.ty + Math.sign(t.ty - u.ty); if (G.map.in(x, y) && !G.map.blocked(x, y) && !occupied(x, y, t)) { t.tx = x; t.ty = y; FX.dust(t.x, t.y, 5); } }
      await wound(t, d, u); if (w.can && can && !able(t) && able(u)) { u.m.hp = Math.min(u.m.max, u.m.hp + w.can); G.text(u, '+' + w.can, '#a8cf7c'); }
    } else { if (!w.melee) FX.impact(t); G.text(t, 'Iska', '#b9bdb6'); log(`${u.m.n} ıskaladı.`); }
    if (w.seri) await sleep(90);
  }
  if (fam && !u.konuk) usta(fam, vurdu ? 2 : 1);
  UI.combat(); await sleep(240);
}

async function wound(t, d, by) {
  if (by) t.sonVuran = by;
  // Sadık yoldaş ölümcül darbeyi üstlenir
  if (t.id === 'oyuncu' && !t.down && t.m.hp - d <= 0) {
    const s = C.units.find(a => a.side === 'party' && a !== t && able(a) && a.m.trust >= 75 && !a.shielded && cheb({ x: a.tx, y: a.ty }, { x: t.tx, y: t.ty }) <= 4);
    if (s) { s.shielded = true; UI.banner(`${s.m.n} önüne atıldı`); log(`${s.m.n} sana gelen darbeyi üstlendi.`); G.text(s, '-' + d, '#f0745f'); await sleep(700); t = s; }
  }
  t.m.hp -= d; t.hurt = 1; if (t.id === 'oyuncu') FX.red = 0.8; UI.hud();
  if (t.m.hp > 0) return;
  if (t.side === 'party' && !t.down && !t.konuk) { t.m.hp = 0; t.down = true; t.downT = 3; t.m.bleed = 0; G.text(t, 'Yere düştü', '#ffcf5a'); log(`${t.m.n} yere düştü. Üç tur içinde bandaj yapılmazsa ölecek.`); Snd.play('bad'); }
  else if (t.side !== 'party' || t.konuk) die(t, by);
}

// Son darbeyi biz mi vurduk? Başkasının avı deneyim vermez
const bizden = v => !v || (v.kind === 'party' || v.side === 'party') && !v.konuk;
function die(u) {
  FX.death(u); u.gone = true; G.actors = G.actors.filter(a => a !== u); const items = [], w = G.world();
  if (u.kind === 'foe') {
    if (u.key !== undefined) w.dead[u.key] = S.day; if (bizden(u.sonVuran)) { S.kills++; gainXp(Math.round(u.foe.xp * (1 + (u.t || 0) * 0.15))); isSay('kill', u.type); } const t = u.t || 0;
    if (u.m.hayvan) items.push(['et', u.type === 'kurt' ? 1 : u.type === 'ayi' ? 4 : 3], ['deri', u.type === 'ayi' ? 4 : u.type === 'kurt' ? 1 : 2]);
    else if (u.m.monster) { if (Math.random() < 0.55) items.push([['bez', 'hurda', 'sise'][rnd(0, 2)], rnd(1, 2)]); if (Math.random() < 0.07 + t * 0.04) items.push(['kirik', 1]); if (Math.random() < (u.foe.boss ? 1 : u.type === 'dev' ? 0.45 : 0.09 + t * 0.02)) items.push(ekipman(Math.min(3, t), u.foe.boss ? 80 : 12)); if (u.foe.boss) items.push(['kirik', 5], ['pul', 80]); }
    if (u.foe.odul) items.push([u.foe.odul[0], 1, newGear(u.foe.odul[0], u.foe.odul[1])]);
    else { if (u.m.weapon && !u.m.weapon.own) { const g = u.m.weapon; if (g.dur) g.dur = Math.min(g.dur, rnd(45, 85)); items.push([g.id, 1, g]); } if (!u.m.echo) { const a = u.m.weapon && ITEMS[u.m.weapon.id].ammo; items.push([a || 'mermi', rnd(2, 5)], ['pul', rnd(4, 12) + t * 4]); } for (const k of GIYSI) if (u.m[k] && (u.foe.lider || Math.random() < 0.3)) items.push([u.m[k].id, 1, u.m[k]]); if (Math.random() < 0.4) items.push(['konserve', 1]); const T = u.type.startsWith('kizil') || u.type === 'rakka' ? 'kizil' : ['asker', 'keskinci', 'karst'].includes(u.type) ? 'kisla' : u.type === 'dinleyen' ? 'dinleyen' : null; if (T && bizden(u.sonVuran)) itibar(T, -4, 1); }
    Snd.play(u.m.monster ? 'scream' : 'hit');
  } else if (u.konuk || u.kind === 'npc') { items.push(['pul', rnd(2, 9)]); if (u.m.weapon && !u.m.weapon.own && Math.random() < 0.5) items.push([u.m.weapon.id, 1, u.m.weapon]); Snd.play('bad');
  } else if (u.id !== 'oyuncu') {
    for (const k of ['weapon', ...GIYSI]) if (u.m[k]) items.push([u.m[k].id, 1, u.m[k]]);
    if (!u.traitor) { leave(u.id, 'oldu'); UI.banner(`${u.m.n} öldü`); Snd.play('bad'); trustAll(-3); }
  }
  w.bodies.push({ x: u.tx, y: u.ty, mon: u.m.monster ? u.type : 0, hay: u.m.hayvan ? u.type : 0, look: u.m.look, v: u.gv, items }); UI.hud();
}

async function reinforce() {
  if (!G.map.suskun || C.waves >= 2) { C.noise = 60; return; }
  C.noise = 0; C.waves++; const h = C.units.find(u => u.id === 'oyuncu'), f = flood(G.map, h.tx, h.ty, (x, y) => G.map.blocked(x, y), 14), L = [];
  for (const i of f.q) if (f.dist[i] >= 9) { const x = i % f.W, y = (i / f.W) | 0; if (!occupied(x, y)) L.push([x, y]); }
  if (!L.length) return; const yeni = [];
  for (let i = 0; i < 2; i++) {
    const [x, y] = L[rnd(0, L.length - 1)]; if (occupied(x, y)) continue; const d = FOES.suskun, a = G.actor('foe', 'dalga' + C.waves + i, x, y, G.foeStats(d), { type: 'suskun', foe: d, g: 'dalga' });
    Object.assign(a, { unit: true, side: 'foe', gone: false, stun: 0 }); G.actors.push(a); C.units.push(a); C.order.push(a); yeni.push(a);
  }
  UI.banner('Gürültü onları çekti'); log('Silah sesleri yeni Suskunları çağırdı.'); Snd.play('scream'); await sleep(1100); await ortakDusman(yeni);
}

function reload(u) {
  const g = u.m.weapon, w = g && g.dur > 0 ? esya(g) : YUMRUK; if (w.melee || u.ap < (w.rl || 2) || g.mag >= w.mag) return false;
  if (u.side === 'party' && !u.konuk) { const n = Math.min(w.mag - g.mag, S.inv[w.ammo] || 0); if (!n) { if (C.input) UI.toast(`${ITEMS[w.ammo].n} kalmadı`, 'bad'); return false; } take(w.ammo, n); g.mag += n; } else g.mag = w.mag;
  u.ap -= w.rl || 2; u.yakin = false; G.animate(u, 'reload', 0.8); Snd.play('click'); G.text(u, 'Dolduruldu', '#cfd6cf'); return true;
}

// ---------- YAPAY ZEKÂ ----------
let ai = async function(u) {
  const d = u.foe;
  if (d && d.scream && !u.cool) {
    const near = enemiesOf(u).filter(t => cheb({ x: t.tx, y: t.ty }, { x: u.tx, y: u.ty }) <= d.scream);
    if (near.length && u.ap >= 3) { u.ap -= 3; u.cool = 3; G.animate(u, 'atk', 0.8); G.fx.push({ type: 'wave', x: u.x, y: u.y, r: d.scream, t: 0, d: 0.9 }); Snd.play('scream'); G.shake = 9; log(`${u.m.n} çığlık attı. Yakındakiler 3 AP kaybediyor.`); for (const t of near) { if (giysiler(t.m).some(e => e.sagir)) { G.text(t, 'Korundu', '#a8cf7c'); continue; } t.stun = 3; G.text(t, 'Sağır', '#e8d3a0'); } await sleep(800); }
  } else if (u.cool) u.cool--;
  if (d && d.av) { // geyik dövüşmez, kaçar
    const f = flood(G.map, u.tx, u.ty, blockFor(u), yolu(u), true); let b = null; for (const i of f.q) { const x = i % f.W, y = i / f.W | 0, e = Math.min(...enemiesOf(u).map(t => Math.hypot(t.tx - x, t.ty - y))); if (!b || e > b[0]) b = [e, x, y]; }
    if (b) for (const p of trace(f, b[1], b[2])) await moveStep(u, p.x, p.y); if (b && b[0] > 9) { u.gone = true; if (u.key !== undefined) G.world().dead[u.key] = S.day; G.actors = G.actors.filter(a => a !== u); log('Geyik gözden kayboldu.'); } return;
  }
  if (u.lure) {
    const L = u.lure; if (u.lureT > 0) u.lureT--; else u.lure = null; G.text(u, 'Sese gidiyor', '#9ec4cc');
    const f = flood(G.map, u.tx, u.ty, blockFor(u), 45, true); let b = null;
    for (let x = L.x - 1; x <= L.x + 1; x++) for (let y = L.y - 1; y <= L.y + 1; y++) if (G.map.in(x, y)) { const q = f.dist[y * f.W + x]; if (q >= 0 && (!b || q < b.q)) b = { x, y, q }; }
    if (b) for (const p of trace(f, b.x, b.y)) { if (yolu(u) < (p.x !== u.tx && p.y !== u.ty ? 1.4 : 1)) break; await moveStep(u, p.x, p.y); }
    return;
  }
  let placed = false;
  for (let guard = 0; guard < 40 && !C.over && able(u); guard++) {
    const T = enemiesOf(u); if (!T.length) return; { const g = u.m.weapon, e = g && !g.own && g.dur > 0 ? esya(g) : null, dip = T.some(t => cheb({ x: t.tx, y: t.ty }, { x: u.tx, y: u.ty }) <= 1); u.yakin = !!(e && !e.melee && ((g.mag <= 0 && (dip || u.kuru)) || (dip && u.ap < e.ap) || (dip && e.range > 8 && g.mag > 0 && Math.random() < 0.5))); } const w = wpn(u);
    if (!w.melee && u.m.weapon.mag <= 0) { if (reload(u)) { await sleep(750); continue; } if (!u.kuru && u.side === 'party') { u.kuru = 1; continue; } return; }
    const f = flood(G.map, u.tx, u.ty, blockFor(u), 45, true);
    if (!w.melee && !placed) {
      // Ateş hattı ve siper veren en iyi kareyi bul
      placed = true; let best = null;
      for (const i of f.q) {
        const q = f.dist[i]; if (q > yolu(u)) break; const x = i % f.W, y = (i / f.W) | 0; let s = -q * 2.5, shot = 0;
        for (const t of T) { if (canHit(u, t, x, y)) shot = Math.max(shot, hitPct(u, t, x, y)); if (inCover({ tx: x, ty: y }, t.tx, t.ty)) s += 16 / T.length; if (cheb({ x, y }, { x: t.tx, y: t.ty }) <= 1) s -= 20; }
        s += kalanAP(u, q) >= w.ap ? shot : shot * 0.25; if (!shot) s -= Math.min(...T.map(t => Math.hypot(t.tx - x, t.ty - y)));
        if (!best || s > best.s) best = { s, x, y, q };
      }
      if (best && best.q) { for (const p of trace(f, best.x, best.y)) await moveStep(u, p.x, p.y); continue; }
    }
    const can = T.filter(t => canHit(u, t)).sort((a, b) => hitPct(u, b) - hitPct(u, a) || a.m.hp - b.m.hp);
    if (can.length && u.ap >= w.ap) { await attack(u, u.m.monster && C.loud && can.includes(C.loud) ? C.loud : can[0]); continue; }
    if (can.length || !w.melee || yolu(u) < 1) return;
    let goal = null;
    const M = menzil(w); for (const t of T) for (let a = -M; a <= M; a++) for (let b = -M; b <= M; b++) {
      if (!a && !b) continue; const x = t.tx + a, y = t.ty + b; if (!G.map.in(x, y)) continue; let q = f.dist[y * f.W + x]; if (q < 0 || !canHit(u, t, x, y)) continue;
      if (u.m.monster && t === C.loud) q -= 5; if (!goal || q < goal.q) goal = { q, x, y };
    }
    if (!goal) return; const p = trace(f, goal.x, goal.y); if (!p.length || yolu(u) < (p[0].x !== u.tx && p[0].y !== u.ty ? 1.4 : 1)) return; await moveStep(u, p[0].x, p[0].y);
  }
}

// ---------- OYUNCU GİRDİSİ ----------
async function locked(fn) { if (!C || !C.input || C.busy) return; C.busy = true; C.sel = null; try { await fn(C.active); } finally { if (C) { C.busy = false; checkEnd(); UI.combat(); } } }
function endTurn(guard) { if (!C || !C.input || C.busy || UI.paused()) return; if (guard) { C.active.guard = true; G.text(C.active, 'Siper aldı', '#cfd6cf'); } const r = C.resolve; C.resolve = null; if (r) r(); }
function yakinGec() { if (!C || !C.input || C.busy) return; const u = C.active, g = u.m.weapon; if (!g || g.dur <= 0 || esya(g).melee) return; u.yakin = !u.yakin; C.sel = null; UI.toast(u.yakin ? `${dipcik(g.id).n}: yakındakine silahınla vurursun` : 'Ateş etmeye geçtin'); UI.combat(); }
// Dövüşten kaçış: uzaklık ve çeviklik şansı artırır
function kacSans() { const h = C.units.find(u => u.id === 'oyuncu'), E = enemiesOf(h), d = Math.min(...E.map(t => Math.hypot(t.tx - h.tx, t.ty - h.ty)), 20), hiz = Math.max(...E.map(t => t.m.s.agi || 0), 0); return clamp(Math.round(28 + h.m.s.agi * 5 + d * 7 - hiz * 4 + ustaLv('gizli') * 3 + (C.sis > 0 ? 40 : 0)), 8, 95); }
const kacNe = () => C.units.some(u => u.side === 'party' && alive(u) && u.down) ? 'Yerde yatanı bırakamazsın' : (S.flags.finalSavas && !S.flags.son) || C.units.some(u => u.foe && u.foe.boss && !u.foe.bolge && able(u)) ? 'Buradan kaçış yok' : '';
function kac() {
  if (!C || !C.input || C.busy) return; const ne = kacNe(); if (ne) return UI.toast(ne, 'bad'); if (C.active.ap < 4) return UI.toast('Kaçmak için 4 AP gerekli', 'bad');
  locked(async u => { const s = kacSans(); u.ap = 0; if (Math.random() * 100 < s) { UI.banner('Kaçtınız'); C.over = 'kac'; } else { G.text(u, 'Yolun kesildi', '#f0745f'); log('Kaçamadınız.'); await sleep(500); const r = C.resolve; C.resolve = null; if (r) r(); } });
}
function doReload() { locked(async u => { if (reload(u)) await sleep(750); }); }
function setMode(m) { if (!C || !C.input) return; C.mode = C.mode === m ? null : m; C.sel = null; UI.combat(); }

const healCost = u => u.m.healer ? 1 : 2;
function throwOk(u, x, y) { return G.map.in(x, y) && !G.map.opaque(x, y) && Math.hypot(u.tx - x, u.ty - y) <= 7.5 && los(G.map, u.tx, u.ty, x, y); }

function combatTap(x, y, a) {
  if (!C || !C.input || C.busy) return; const u = C.active, same = C.sel && C.sel.x === x && C.sel.y === y;
  if (C.mode === 'sus') return ikna(a && a.unit && a.side !== 'party' ? a : C.units.find(q => able(q) && q.side !== 'party' && q.tx === x && q.ty === y));
  if (C.mode === 'bandaj' || C.mode === 'ilkyardim') {
    const t = C.units.find(q => alive(q) && q.side === 'party' && (q === a || (q.tx === x && q.ty === y)));
    if (!t || cheb({ x: u.tx, y: u.ty }, { x: t.tx, y: t.ty }) > 1) return UI.toast('Kendine veya yanındaki birine tıkla');
    const id = C.mode; return locked(async () => {
      if (u.ap < healCost(u)) return UI.toast('Yetersiz AP', 'bad'); u.ap -= healCost(u); take(id); C.mode = null; if (t !== u) G.face(u, t.tx, t.ty); G.animate(u, 'heal', 0.9); await sleep(800);
      const n = ITEMS[id].heal + (u.m.healer ? 6 : 0); t.down = false; t.m.bleed = 0; t.m.hp = Math.min(t.m.max, t.m.hp + n); FX.heal(t); G.text(t, '+' + n, '#a8cf7c'); Snd.play('good');
      if (t !== u && t.id !== 'oyuncu' && !t.konuk && !t.healed) { t.healed = true; trust(t.id, 5); } UI.hud(); await sleep(300);
    });
  }
  if (['sise', 'molotof', 'saat'].includes(C.mode)) {
    if (!throwOk(u, x, y)) return UI.toast('Oraya atamazsın'); if (G.touch && !same) { C.sel = { x, y }; return UI.combat(); }
    const id = C.mode; return locked(async () => {
      if (u.ap < 3) return UI.toast('Yetersiz AP', 'bad'); u.ap -= 3; take(id); C.mode = null; G.face(u, x, y); G.animate(u, 'throw', 0.6); await sleep(310); G.fx.push({ type: 'shot', x: u.x, y: u.y, x2: x, y2: y, col: '#a9c4bd', t: 0, d: 0.25 }); await sleep(250);
      if (id === 'saat') { Snd.play('tik'); G.fx.push({ type: 'wave', x, y, r: 6, t: 0, d: 1, col: '#9ec4cc' }); let n = 0; for (const q of C.units) if (alive(q) && q.m.monster && !q.foe.boss) { q.lure = { x, y }; q.lureT = 1; n++; } log(`Saat tıklıyor. ${n} Suskun iki tur ona yürüyecek.`); await sleep(500); return; }
      Snd.play('glass');
      FX.glass(x, y); if (id === 'sise') { G.fx.push({ type: 'wave', x, y, r: 4, t: 0, d: 0.8, col: '#9ec4cc' }); let n = 0; for (const q of C.units) if (alive(q) && q.m.monster && cheb({ x: q.tx, y: q.ty }, { x, y }) <= 10) { q.lure = { x, y }; n++; } log(`Şişe kırıldı. ${n} Suskun sese dönecek.`); }
      else { Snd.play('fire'); G.shake = 12; FX.boom(x, y); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (G.map.in(x + a, y + b) && !G.map.blocked(x + a, y + b)) C.burn.push({ x: x + a, y: y + b, t: 2 }); C.noise = Math.min(100, C.noise + 25); for (const q of [...C.units]) if (alive(q) && cheb({ x: q.tx, y: q.ty }, { x, y }) <= 1) { const d = rnd(9, 14); G.text(q, '-' + d, '#ff9a4a'); await wound(q, d, u); } }
      await sleep(500);
    });
  }
  const t = a && a.unit && a.side !== 'party' ? a : C.units.find(q => able(q) && q.side !== 'party' && q.tx === x && q.ty === y);
  if (t) {
    let w = wpn(u); if (!w.melee && u.m.weapon.mag <= 0 && cheb({ x: u.tx, y: u.ty }, { x: t.tx, y: t.ty }) <= 1) { u.yakin = true; w = wpn(u); }
    if (G.touch && !(C.sel && C.sel.t === t)) { C.sel = { x: t.tx, y: t.ty, t }; return UI.combat(); }
    if (!w.melee && u.m.weapon.mag <= 0) return UI.toast('Şarjör boş. Doldur (R) ya da silahınla vur (F).', 'bad');
    if (u.ap < w.ap) return UI.toast(`Yetersiz AP (${w.ap} gerekli)`, 'bad');
    if (canHit(u, t)) return locked(() => attack(u, t));
    if (!w.melee) return UI.toast('Menzil dışında veya görüş yok', 'bad');
    // yakın dövüşte yürü ve vur
    const f = flood(G.map, u.tx, u.ty, blockFor(u), yolu(u), true); let b = null;
    const M = menzil(w); for (let i = -M; i <= M; i++) for (let j = -M; j <= M; j++) { const X = t.tx + i, Y = t.ty + j; if (!G.map.in(X, Y)) continue; const q = f.dist[Y * f.W + X]; if (q >= 0 && canHit(u, t, X, Y) && (!b || q < b.q)) b = { x: X, y: Y, q }; }
    if (!b || kalanAP(u, b.q) < w.ap) return UI.toast('Bu tur yetişemezsin', 'bad');
    return locked(async () => { for (const p of trace(f, b.x, b.y)) await moveStep(u, p.x, p.y); if (able(u) && able(t)) await attack(u, t); });
  }
  const f = flood(G.map, u.tx, u.ty, blockFor(u), yolu(u), true), p = G.map.in(x, y) && trace(f, x, y); if (!p || !p.length) return;
  if (G.touch && !same) { C.sel = { x, y }; return UI.combat(); }
  locked(async () => { for (const s of p) await moveStep(u, s.x, s.y); });
}

function combatInfo() {
  const u = C.active, h = C.sel || (!G.touch && G.hover); if (!h || !C.input) return ''; const w = wpn(u);
  const t = h.t || (h.a && h.a.unit && h.a.side !== 'party' ? h.a : C.units.find(q => able(q) && q.side !== 'party' && q.tx === h.x && q.ty === h.y)), again = G.touch ? '<br>onay için tekrar dokun' : '';
  if (C.mode === 'sus') { if (!t || !iknaOlur(t)) return 'Kimi yatıştıracaksın?'; const b = iknaBedel(t); return iknaUzak(u, t) ? `<b>%${iknaSans(u, t)}</b> yatıştır, 4 AP${b ? '<br>1 ' + ITEMS[b].n : ''}${again}` : 'Çok uzak'; }
  if (C.mode) return C.mode === 'sise' || C.mode === 'molotof' || C.mode === 'saat' ? 'Buraya at' + again : 'Kimi tedavi edeceksin?';
  if (t && alive(t)) { const [a, b] = hasar(u, t, w); return `<b>%${hitPct(u, t)}</b> ${w.seri ? w.seri + ' x ' : ''}${a}-${b} hasar, ${w.ap} AP${w.dip || w.el ? '<br>' + w.n : ''}${!w.melee && inCover(t, u.tx, u.ty) ? '<br>siperde' : ''}${again}`; }
  const f = flood(G.map, u.tx, u.ty, blockFor(u), yolu(u), true), q = G.map.in(h.x, h.y) ? f.dist[h.y * f.W + h.x] : -1; return q > 0 ? `${sayi(q)} metre<br>${sayi(kalanAP(u, q))} AP kalır${again}` : '';
}

function combatOverlay(c, dia) {
  const u = C.active, h = C.sel || (!G.touch && G.hover); if (C.busy) return;
  if (C.mode === 'sise' || C.mode === 'molotof' || C.mode === 'saat') {
    for (let y = u.ty - 7; y <= u.ty + 7; y++) for (let x = u.tx - 7; x <= u.tx + 7; x++) if (throwOk(u, x, y)) dia(x, y, 'rgba(226,140,60,.13)', 0.92);
    if (h && throwOk(u, h.x, h.y)) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (C.mode === 'molotof' || (!a && !b)) dia(h.x + a, h.y + b, 'rgba(240,120,50,.45)', 0.9); return;
  }
  if (C.mode === 'sus') return;
  if (C.mode) { for (const q of C.units) if (alive(q) && q.side === 'party' && cheb({ x: u.tx, y: u.ty }, { x: q.tx, y: q.ty }) <= 1) dia(q.tx, q.ty, 'rgba(150,200,110,.45)', 0.92); return; }
  const f = flood(G.map, u.tx, u.ty, blockFor(u), yolu(u), true), w = wpn(u);
  const alan = (n, dol, ciz) => { // n metreye kadar gidilebilen yer
    const ic = (x, y) => { const d = G.map.in(x, y) ? f.dist[y * f.W + x] : -1; return d >= 0 && d <= n + 0.01; }; c.fillStyle = dol; c.beginPath(); const kenar = [];
    for (const i of f.q) { const x = i % f.W, y = (i / f.W) | 0; if (!ic(x, y)) continue; const p = iso(x, y); c.moveTo(p.x, p.y - 16); c.lineTo(p.x + 32, p.y); c.lineTo(p.x, p.y + 16); c.lineTo(p.x - 32, p.y); c.closePath(); if (!ic(x + 1, y)) kenar.push([p.x + 32, p.y, p.x, p.y + 16]); if (!ic(x - 1, y)) kenar.push([p.x, p.y - 16, p.x - 32, p.y]); if (!ic(x, y + 1)) kenar.push([p.x, p.y + 16, p.x - 32, p.y]); if (!ic(x, y - 1)) kenar.push([p.x + 32, p.y, p.x, p.y - 16]); }
    c.fill(); c.strokeStyle = ciz; c.lineWidth = 1.5; c.beginPath(); for (const k of kenar) { c.moveTo(k[0], k[1]); c.lineTo(k[2], k[3]); } c.stroke();
  };
  alan(yolu(u), 'rgba(127,184,196,.08)', 'rgba(127,184,196,.35)'); if (u.ap >= w.ap) alan(yuvar(yolu(u) - w.ap), 'rgba(127,184,196,.10)', 'rgba(160,214,224,.6)');
  for (const t of C.units) if (able(t) && t.side !== 'party' && canHit(u, t)) dia(t.tx, t.ty, 'rgba(200,72,60,.4)', 0.95);
  if (h && G.map.in(h.x, h.y)) { const p = trace(f, h.x, h.y); if (p && p.length) { const s = p[p.length - 1], q = iso(s.x, s.y); let o = iso(u.tx, u.ty); c.strokeStyle = 'rgba(233,176,76,.85)'; c.lineWidth = 2.5; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(o.x, o.y); for (const e of duzle({ x: u.tx, y: u.ty, tx: u.tx, ty: u.ty }, p, blockFor(u))) { o = iso(e.x, e.y); c.lineTo(o.x, o.y); } c.stroke(); c.setLineDash([]); c.beginPath(); c.ellipse(q.x, q.y, 14, 7, 0, 0, 7); c.stroke(); } if (h.t) dia(h.t.tx, h.t.ty, 'rgba(240,90,70,.5)', 1); }
}

function finish() {
  const res = C.over, units = C.units, groups = [...new Set(units.filter(u => u.kind === 'foe' && !u.konuk).map(u => u.g))], kok = C.kok; C = null; UI.combat(false);
  for (const u of units) { u.unit = false; if (u.down) { u.down = false; u.m.hp = Math.max(1, u.m.hp); } u.guard = false; }
  if (res === 'loss') { G.mode = 'over'; Snd.play('bad'); return UI.gameOver(); }
  konukBit(units); G.mode = 'explore'; G.trail = []; G.last = null;
  for (const m of S.party) m.bleed = 0;
  if (res === 'kac') { for (const u of units) if (u.kind === 'foe' && u.g && u.g.startsWith('kok')) { u.gone = true; G.actors = G.actors.filter(a => a !== u); } gainXp(8); UI.hud(); G.kacis(groups); return save(); }
  trustAll(3); S.fatigue = clamp(S.fatigue + 4, 0, 100); Snd.play('good'); UI.hud(); G.see(); const h = G.hero(); S.pos = [h.tx, h.ty];
  if (S.flags.finalSavas && !S.flags.son) return ending('su');
  if (kok !== undefined) { kokBitir(kok); return save(); }
  for (const g of groups) if (G.map.onWin[g]) { G.map.onWin[g](); }
  save();
}
