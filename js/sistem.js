'use strict';
// Dünya sistemleri: şüphe ve kovalama, kaçış, pazarlık, işler, kökler, kamp, dikkat dağıtma.

const HIZ = { kosucu: 4.7, dev: 2.3, ana: 2, koro: 1.5, kurt: 4.5, ayi: 3.9, tukuren: 2.9, cigirtkan: 3.7 };
const insanMi = a => a.kind === 'foe' && !!a.m.look && !a.m.monster && !a.m.echo && !a.m.hayvan;
const yakinFlood = (a, max = 26) => flood(G.map, a.tx, a.ty, (x, y) => G.map.blocked(x, y), max, true);

Object.assign(G, {
  // ---------- SES VE GÖRÜŞ ----------
  gizliMi() { const h = this.hero(); if (!h || !this.sneak) return false; const o = this.map.o[h.ty][h.tx]; return !!(o && (o.t === 'bush' || o.t === 'reed')); },
  noiseR() {
    const h = this.hero(), c = S.party.reduce((a, m) => a + giysiCarp(m), 0) / S.party.length;
    return (h.walk ? (this.sneak ? 2 : 5.5) : 1.4) * (1 - FX.rain * 0.3) * c * (1 - ustaLv('gizli') * 0.04) * (weight() > capacity() ? 1.25 : 1);
  },
  isPassive(a) { return !!(a.passive && a.passive()) || !!(S.baris && S.baris[a.g]); },
  detect() {
    const h = this.hero(), R = this.noiseR(), dt = 0.15, sakli = this.gizliMi(), night = this.amb() < 0.6; let av = 0;
    if (this.sneak && h.walk && this.actors.some(a => a.kind === 'foe' && this.active(a) && cheb(a, h) < 9)) usta('gizli', 0.05);
    for (const a of this.actors) {
      if (a.kind !== 'foe' || Math.abs(a.x - h.x) > 26 || Math.abs(a.y - h.y) > 26 || !this.active(a) || this.isPassive(a)) continue;
      const d = Math.hypot(a.x - h.x, a.y - h.y), see = d < 15 && los(this.map, Math.round(h.x), Math.round(h.y), a.tx, a.ty), mon = a.m.monster || a.m.echo; let g = 0;
      if (a.yorgun > 0) { a.yorgun -= dt; a.sus = Math.min(a.sus || 0, 0.25); continue; }
      const r = R * (a.sleep ? 0.55 : 1) * (see ? 1 : 0.5) * (mon ? 1 : 0.8); if (d <= r) g += 0.9 + (1 - d / r) * 2.4;
      if (!mon && !a.sleep && see) { // insan ve hayvan görür
        let q = Math.abs(dirAng(h.x - a.x, h.y - a.y) - (a.ang || 0)); q = Math.min(q, T2 - q); const V = (night ? 6 : 10) * (this.sneak ? 0.55 : 1); if (sakli ? d < 1.6 : (d < V && (q < 1.15 || d < 2.5))) g += 0.7 + (1 - d / V) * 2;
      }
      if (sakli && d > 1.6) g *= 0.25; const eski = a.sus || 0;
      if (a.type === 'geyik') { if (g > 0 && !a.path.length) { const f = yakinFlood(a, 10); let b = null; for (const i of f.q) { const x = i % f.W, y = i / f.W | 0, e = Math.hypot(x - h.x, y - h.y); if (!b || e > b[0]) b = [e, x, y]; } if (b) { a.path = duzle(a, trace(f, b[1], b[2]), (x, y) => this.map.blocked(x, y)); a.kosar = 1; } } a.alert = g > 0; continue; }
      a.sus = clamp(eski + (g ? g * dt * (a.av ? 2 : 1) : -dt * (a.av ? 0.22 : 0.14)), 0, 1.25); if (g > 0) a.iz = [Math.round(h.x), Math.round(h.y)];
      if (a.sleep && a.sus > 0.55) { a.sleep = 0; Snd.play('uyan'); }
      if (a.sus >= 1 && !a.av) { a.av = 1; a.path = []; Snd.play('fark'); this.text(a, '!', '#ff6a4a'); for (const b of this.actors) if (b !== a && b.kind === 'foe' && b.g === a.g && !b.sleep && cheb(a, b) < 10) { b.sus = Math.max(b.sus || 0, 0.9); b.iz = a.iz; } }
      if (a.av && a.sus < 0.45) { a.av = 0; a.path = []; a.sus = 0.4; if (!this.actors.some(b => b.kind === 'foe' && b.av)) { gainXp(6); usta('gizli', 4); UI.toast('İzini kaybettirdin', 'good'); } }
      a.alert = a.sus > 0.3; if (a.av && !a.ht) av++;
      const w = a.m.weapon && esya(a.m.weapon), deg = insanMi(a) && w && !w.melee && see ? 5.5 : 1.6; if (a.av && d <= deg && !canliMi(a)) { this.temas(a); return; }
    }
    if ((this.avda || 0) !== av) { this.avda = av; document.body.classList.toggle('kovala', av > 0); }
    if (sakli !== this.sakliydi) { this.sakliydi = sakli; UI.hud(); }
  },
  // Kovalayan yetişti: insanla önce konuşulabilir
  temas(a) {
    this.hero().path = []; this.intent = null; if (insanMi(a) && a.yol && !(S.kars || {})[a.g + S.day]) {
      S.kars = S.kars || {}; S.kars[a.g + S.day] = 1; const n = this.actors.filter(b => b.g === a.g).length, W = a.type.startsWith('kizil') ? 'kizil' : a.type === 'dinleyen' ? 'dinleyen' : 'asker', dost = { kizil: 'kizil', asker: 'kisla', dinleyen: 'dinleyen' }[W];
      if (rep(dost) >= 20) { this.baris(a.g, 0); return UI.toast('Seni tanıdılar ve yol verdiler', 'good'); }
      this.kars = { g: a.g, w: W, pul: 8 + n * 6, zor: 5 + (a.t || 0), t: { kizil: 'Yol bizim, tozu da bizim. Çantayı aç, içine birlikte bakalım.', asker: 'Dur. Sınır bölgesindesin. Ses çıkarmadan yere yat.', dinleyen: '(Mızrağını sana doğrultuyor. Parmağı dudağında.) Çok gürültülüsün.' }[W] }; return UI.dlg('kars_insan');
    }
    this.fightGroup(a.g);
  },
  baris(g, xp) { S.baris = S.baris || {}; S.baris[g] = S.day; for (const a of this.actors) if (a.g === g) { a.av = 0; a.sus = 0; a.path = []; } if (xp) gainXp(xp); },
  // Keşifte kaçış: grup düşmandan en uzak yere koşar
  kacis(g) {
    const h = this.hero(), F_ = this.actors.filter(a => a.kind === 'foe' && [].concat(g).includes(a.g)), f = yakinFlood(h, 24); let b = null;
    for (const i of f.q) { const x = i % f.W, y = i / f.W | 0, e = Math.min(...F_.map(a => Math.hypot(a.x - x, a.y - y)), 40) - f.dist[i] * 0.15; if (!b || e > b[0]) b = [e, x, y]; }
    if (b) h.path = duzle(h, trace(f, b[1], b[2]), (x, y) => this.map.blocked(x, y)); for (const a of F_) { a.yorgun = 1.8; a.av = 0; } if (this.sneak) UI.toggleSneak(); UI.banner('Koş');
  },
  gezinme(dt, h) {
    for (const a of this.actors) if (a.kind === 'foe' && !a.sleep && cheb(a, h) < 30 && !this.isPassive(a) && this.active(a)) {
      let sp = a.surude ? HIZ[a.type] * 0.62 || 2 : 1.1;
      if (a.kosar && a.path.length) sp = 5; else a.kosar = 0;
      if (a.av || (a.sus > 0.55 && a.iz)) {
        sp = a.av ? HIZ[a.type] || 3.25 : 1.9; a.tk = (a.tk || 0) - dt; const hed = a.av ? (a.ht ? [a.ht.tx, a.ht.ty] : [h.tx, h.ty]) : a.iz;
        if (a.tk <= 0) { a.tk = a.av ? 0.35 : 1.2; const f = yakinFlood(a, 30); let b = null; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const X = hed[0] + i, Y = hed[1] + j; if (!this.map.in(X, Y)) continue; const d = f.dist[Y * f.W + X]; if (d >= 0 && (!b || d < b[0])) b = [d, X, Y]; } if (b) a.path = duzle(a, trace(f, b[1], b[2]), (x, y) => this.map.blocked(x, y)); else if (a.av) a.sus -= 0.1; }
      } else if (a.iz && a.sus < 0.2 && !a.path.length && (a.tx !== a.hx || a.ty !== a.hy)) { a.iz = null; const p = trace(yakinFlood(a, 40), a.hx, a.hy); if (p) a.path = duzle(a, p, (x, y) => this.map.blocked(x, y)); }
      else {
        a.wander = (a.wander || 2 + Math.random() * 4) - dt;
        if (a.wander <= 0 && !a.path.length) { a.wander = 3 + Math.random() * 5; const x = a.hx + rnd(-3, 3), y = a.hy + rnd(-3, 3); if (this.map.in(x, y) && !this.map.blocked(x, y) && !this.at(x, y)) { const p = trace(flood(this.map, a.tx, a.ty, (p, q) => this.map.blocked(p, q), 8, true), x, y); if (p) a.path = duzle(a, p, (x, y) => this.map.blocked(x, y)); } }
      }
      this.yuru(a, dt, sp);
    }
    if (this.yem) { this.yem.t -= dt; if (this.yem.t <= 0) this.yem = null; else if ((this.yem.k = (this.yem.k || 0) - dt) <= 0) { this.yem.k = 1.2; Snd.play('tik'); this.fx.push({ type: 'wave', x: this.yem.x, y: this.yem.y, r: 4, t: 0, d: 0.9, col: '#9ec4cc' }); } }
  },
  // Keşifte şişe ya da saat atma
  atisMod() { const id = has('sise') ? 'sise' : has('saat') ? 'saat' : null; if (!id) return UI.toast('Atacak şişen ya da saatin yok'); this.atis = this.atis === 'sise' && has('saat') ? 'saat' : this.atis ? null : id; UI.araclar(); if (this.atis) UI.toast(`${ITEMS[this.atis].n}: nereye atacağına dokun`); },
  at_(x, y) {
    const h = this.hero(), id = this.atis; if (!this.map.in(x, y) || Math.hypot(x - h.x, y - h.y) > 11 || !los(this.map, h.tx, h.ty, x, y)) return UI.toast('Oraya atamazsın'); this.atis = null; take(id); UI.araclar(); this.face(h, x, y); this.animate(h, 'throw', 0.6); usta('gizli', 2);
    setTimeout(() => {
      Snd.play(id === 'sise' ? 'glass' : 'tik'); if (id === 'sise') FX.glass(x, y); else this.yem = { x, y, t: 9 }; this.fx.push({ type: 'wave', x, y, r: 7, t: 0, d: 1, col: '#9ec4cc' }); let n = 0;
      for (const a of this.actors) if (a.kind === 'foe' && this.active(a) && !this.isPassive(a) && a.type !== 'geyik' && Math.hypot(a.x - x, a.y - y) < (id === 'saat' ? 17 : 12)) { a.sleep = 0; a.av = 0; a.iz = [x, y]; a.sus = 0.85; a.yorgun = 0; a.tk = 0; a.path = []; a.yemde = 1; n++; }
      if (n) UI.toast(`${n} kişi sese yöneldi`, 'good');
    }, 450);
  },
  // Bölgeye yakın düşmanın yeniden doğması
  dogur() {
    const w = this.world(), h = this.hero(); if (!this.map || this.mode === 'combat') return;
    this.map.foes.forEach((f, i) => { if (!w.dead[i] || !f.re || S.day - w.dead[i] < f.re || (h && Math.hypot(f.x - h.x, f.y - h.y) < 26)) return; delete w.dead[i]; this.dusmanKoy(f, i); });
    w.bodies.splice(0, Math.max(0, w.bodies.length - 60));
  },
  dusmanKoy(f, i) { const d = FOES[f.type], q = this.foeStats(d, f); if (f.hp) q.hp = f.hp; this.actors.push(this.actor('foe', 'f' + i, f.x, f.y, q, { ...f, key: i, hx: f.x, hy: f.y, foe: d })); },
  foeStats(d, f = {}) {
    let look = d.look; const t = f.t || 0, hy = d.monster || d.hayvan, sk = hy ? 1 + t * 0.16 + t * t * 0.1 : 1 + t * 0.2; if (d.echo) { const o = S.party[f.type === 'yanki2' ? S.party.length - 1 : 0]; look = echoLook(o.look); }
    const hp = Math.round(d.hp * sk), own = d.w && { ...d.w, dmg: d.w.dmg.map(v => Math.round(v * (1 + t * 0.1 + t * t * 0.06))) }, m = { n: d.n, s: d.s, hp, max: hp, weapon: d.weapon ? newGear(d.weapon, d.lider ? 2 : 0, d.lider ? 2 : Math.max(0, t - 1)) : { id: 'yumruk', own, dur: 999, mag: own.mag || 0 }, def: d.def || 0, look, monster: d.monster, echo: d.echo, hayvan: d.hayvan, del: hy || d.echo ? t * 2 : t };
    if (m.weapon.mag !== undefined && !own) m.weapon.mag = ITEMS[d.weapon].mag || 0; if (d.giy) { if (d.giy[0]) m.armor = newGear(d.giy[0]); if (d.giy[1]) m[ITEMS[d.giy[1]].type] = newGear(d.giy[1]); } return m;
  },
});

// ---------- GÜN DÖNÜMÜ ----------
{ const old = pass; pass = h => { const g = S.day; old(h); if (S.day !== g && !G.demo) for (let i = g; i < S.day; i++) gun(); }; }
function gun() {
  kokGun(); if (G.map && G.mode !== 'combat') G.dogur(); const b = S.kampLv.bahce || 0; if (b) { S.ambar = (S.ambar || 0) + b * 2; } for (const g in S.baris || {}) if (S.day - S.baris[g] >= 3) delete S.baris[g];
  for (const id in TOPLUM) if (rep(id) < 0 && rep(id) > -60) S.rep[id]++;
}

// ---------- KÖKLER ----------
function kokAc(i) {
  G.kokNo = i; const t = KOKLER[i][2], n = 2 + Math.min(2, t); codex('kok'); UI.modal('Uğultu Kökü', [el('p', 'read', 'Toprağı yarıp çıkmış, nefes alan bir damar. Yaklaştıkça içindeki sesler seninkine benziyor.'), el('div', 'kokb', `<span>Kademe <b>${t + 1}</b></span><span>Dalga <b>${n}</b></span><span>Ganimet <b>${['iyi', 'iyi', 'çok iyi', 'olağanüstü'][t]}</b></span>`)],
    [el('button', 'btn main', 'Köke vur', () => { UI.close(); kokSavas(i); }), Object.assign(el('button', 'btn', `Uyut (1 Uyku Otu)`, () => { UI.close(); take('ot'); UI.dlg('kok_uyut'); }), { disabled: !has('ot') })], 'small');
}
const KOK_DALGA = [['suskun', 'suskun', 'cigirtkan', 'kosucu'], ['suskun', 'kosucu', 'cigirtkan', 'tukuren'], ['kosucu', 'suskun', 'tukuren', 'dev'], ['kosucu', 'tukuren', 'dev', 'dev']];
function kokBirim(i, no, k) {
  const [x, y, t] = KOKLER[i], f = flood(G.map, x + 1, y + 1, (a, b) => G.map.blocked(a, b), 7, true), L = f.q.filter(c => f.dist[c] >= 3 && !G.at(c % f.W, c / f.W | 0)), out = [], n = Math.min(4, 1 + Math.ceil(S.party.length * 0.6) + (no > 1 ? 1 : 0));
  for (let j = 0; j < n && L.length; j++) { const c = L.splice(rnd(0, L.length - 1), 1)[0], type = KOK_DALGA[t][Math.min(3, rnd(0, 1 + no))], d = FOES[type], a = G.actor('foe', 'kok' + i + no + j, c % f.W, c / f.W | 0, G.foeStats(d, { t: Math.max(0, t - 1) }), { type, foe: d, g: 'kok' + i, hx: x, hy: y }); FX.dust(a.x, a.y, 10, '#6d4a4a'); G.actors.push(a); out.push(a); } return out;
}
function kokSavas(i) { const [x, y, t] = KOKLER[i]; Snd.play('scream'); G.shake = 10; startCombat(kokBirim(i, 0), { kok: i, dalga: 1 + Math.min(2, t) }); }
function kokBitir(i, sessiz) {
  const [x, y, t] = KOKLER[i]; S.kok[i] = S.day; const m = G.map; if (m.o[y][x]) m.o[y][x] = { t: 'kokolu', x, y }; S.kokSay = (S.kokSay || 0) + 1; gainXp(sessiz ? 25 + t * 12 : 40 + t * 25); isSay('kok'); if (sessiz) usta('gizli', 10); G.shake = 8; FX.boom && FX.smoke(x, y, 10, 20, '#6b4a55', 0.8);
  const L = ganimet('kok', sessiz ? 1 : 2 + (t > 1 ? 1 : 0), t + 1, sessiz ? 20 : 100); if (!L.some(q => q[0] === 'kirik')) L.unshift(['kirik', 1 + (t > 1 ? 1 : 0)]); UI.loot('Kökün içinden çıkanlar', L);
}

// ---------- TİCARET ----------
const DUKKAN = {
  perla: { f: 'pazar', n: 'Perla\'nın tezgâhı', t: 1, l: ['konserve', 'bez', 'alkol', 'mermi', 'ok', 'sise', 'saat', 'hurda', 'bandaj'] }, sabo: { f: 'pazar', n: 'Sabo\'nun çantası', t: 0, l: ['bandaj', 'ilkyardim', 'ot', 'alkol', 'bez'], e: 0 },
  eyla: { f: 'cam', n: 'Cam Bahçe ambarı', t: 0, l: ['sebze', 'ot', 'bez', 'ok', 'odun'], e: 1 }, umar: { f: 'ocak', n: 'Umar\'ın sepeti', t: 0, l: ['et', 'deri', 'sise'], e: 0 }, sefa: { f: 'pazar', n: 'Teknedeki sandık', t: 2, l: ['molotof', 'mermi', 'barut', 'saat', 'alkol'] }, gar: { f: 'ray', n: 'Peron tezgâhı', t: 3, l: ['mermi', 'barut', 'hurda', 'ilkyardim', 'konserve', 'molotof'], e: 4 },
};
function stok(id) { const D = DUKKAN[id], s = S.shop[id]; if (s && S.day - s.g < 2) return s; const L = D.l.map(k => [k, ITEMS[k].type === 'ammo' ? rnd(12, 26) : rnd(1, 5)]); for (let i = 0, n = D.e === undefined ? 3 : D.e; i < n; i++) L.push(ekipman(D.t + (S.level > 5 ? 1 : 0))); return S.shop[id] = { g: S.day, l: L }; }
const deger = (id, g) => g ? gearValue(g) : ITEMS[id].v || 0;
const alis = (D, id, g) => Math.max(1, Math.ceil(deger(id, g) * clamp(1.5 - hero().s.cha * 0.025 - ustaLv('konusma') * 0.02 - rep(D.f) * 0.003, 1.05, 1.8))), satis = (D, id, g) => { const v = deger(id, g) * clamp(0.38 + hero().s.cha * 0.02 + ustaLv('konusma') * 0.015 + rep(D.f) * 0.0015, 0.3, 0.8); return v < 1 ? 0 : Math.max(1, Math.floor(v)); };

// ---------- İŞ PANOSU ----------
const PANO = { kamp: 'ocak', pazar: 'pazar', cam: 'cam', gar: 'ray' };
const ADAY = { kill: [['suskun', 5], ['kosucu', 3], ['cigirtkan', 2], ['tukuren', 3], ['kurt', 4], ['dev', 1]], getir: [['hurda', 8], ['odun', 8], ['deri', 4], ['bez', 8], ['ot', 4], ['kirik', 2], ['konserve', 5], ['alkol', 4]] };
function isUret(p) {
  const f = PANO[p], tur = ['kill', 'getir', 'paket', 'kok'][rnd(0, 3)], lv = 1 + Math.floor(S.level / 3), id = p + S.day + rnd(100, 999);
  if (tur === 'kill') { const [k, n] = ADAY.kill[rnd(0, Math.min(5, 1 + S.level))], q = n + rnd(0, 2); return { id, p, f, tur, k, q, s: 0, pul: q * (8 + FOES[k].xp * 0.45) | 0, xp: 20 + q * 5, n: `${q} ${FOES[k].n} temizle` }; }
  if (tur === 'getir') { const [k, n] = ADAY.getir[rnd(0, 7)], q = n + rnd(0, 3); return { id, p, f, tur, k, q, s: 0, pul: Math.ceil(q * (ITEMS[k].v || 3) * 1.6) + 6, xp: 20, n: `${q} ${ITEMS[k].n} getir` }; }
  if (tur === 'paket') { const K = Object.keys(WORLD).filter(k => WORLD[k].t !== undefined && WORLD[k].t <= lv && k !== p && k !== 'gozlem'), k = K[rnd(0, K.length - 1)], d = Math.hypot(WORLD[k].at[0] - WORLD[G.place || 'kamp'].at[0], WORLD[k].at[1] - WORLD[G.place || 'kamp'].at[1]); return { id, p, f, tur, k, q: 1, s: 0, pul: 15 + d * 0.35 | 0, xp: 25, n: `${WORLD[k].n} bölgesine paket bırak` }; }
  return { id, p, f, tur, q: 1 + (S.level > 4 ? 1 : 0), s: 0, pul: 45 + S.level * 4, xp: 50, n: `${1 + (S.level > 4 ? 1 : 0)} Uğultu Kökü sök` };
}
function pano(p) { const s = S.pano[p]; if (s && S.day - s.g < 2) return s.l; const l = [isUret(p), isUret(p), isUret(p)]; S.pano[p] = { g: S.day, l }; return l; }
function isSay(tur, k) { for (const j of S.jobs) if (j.tur === tur && (!j.k || j.k === k) && j.s < j.q) { j.s++; UI.toast(`${j.n}: ${j.s}/${j.q}`, j.s >= j.q ? 'good' : ''); } }
const isHazir = j => j.tur === 'getir' ? has(j.k, j.q) : j.s >= j.q;
function isTeslim(j) { if (j.tur === 'getir') take(j.k, j.q); S.jobs = S.jobs.filter(q => q !== j); give('pul', j.pul); gainXp(j.xp); itibar(j.f, 5); S.isSay = (S.isSay || 0) + 1; if (S.isSay % 4 === 0) { const e = ekipman(clamp(1 + Math.floor(S.level / 4), 0, 3), 20); S.gear.push(e[2]); UI.toast('Armağan: ' + gearName(e[2]), 'good'); } }

// ---------- KAMP ----------
const KAMP = {
  demir: { n: 'Demirhane', d: ['Kampta +2\'ye kadar geliştirme.', '+4\'e kadar geliştirme.', '+6\'ya kadar geliştirme.'], m: [{ hurda: 12, odun: 8 }, { hurda: 24, odun: 10, kirik: 3 }] }, bahce: { n: 'Bahçe', d: ['Toprak boş.', 'Ambara her gün 2 sebze.', 'Ambara her gün 4 sebze.'], m: [{ odun: 10, sebze: 3 }, { odun: 16, sebze: 6, hurda: 6 }] },
  revir: { n: 'Revir', d: ['Dinlenince canın yarısı dolar.', 'Dinlenince can tamamen dolar.'], m: [{ odun: 12, bez: 10, ilkyardim: 1 }] }, telsiz: { n: 'Telsiz direği', d: ['Kökler yalnızca görünce işaretlenir.', 'Etkin kökler haritada görünür.'], m: [{ hurda: 16, odun: 6, kirik: 1 }] }, duvar: { n: 'Taş duvar', d: ['Çit eski.', 'Son Ocak kışı güvenle geçirir. İtibar +20.'], m: [{ odun: 24, hurda: 20 }] },
};
function kampYap(k) { const lv = S.kampLv[k] || 0, m = KAMP[k].m[lv]; for (const i in m) take(i, m[i]); S.kampLv[k] = lv + 1; itibar('ocak', k === 'duvar' ? 20 : 8); gainXp(40); usta('tamir', 8); Snd.play('orsu'); UI.toast(`${KAMP[k].n} kuruldu`, 'good'); }
const demirUst = () => G.place === 'kamp' ? [2, 4, 6][S.kampLv.demir || 0] : 6;

// ---------- GELİŞTİRME ----------
function gelistir(g) {
  const lv = g.lv || 0, [, h, k, p] = GELIS[lv]; take('hurda', h); if (k) take('kirik', k); take('pul', p); usta('tamir', 3 + lv); const ok = Math.random() * 100 < gelisSans(lv);
  if (ok) g.lv = lv + 1; else if (lv >= 4) g.lv = lv - 1; for (const m of S.party) giy(m); return ok;
}
