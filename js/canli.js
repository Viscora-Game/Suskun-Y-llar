'use strict';
// Gerçek zamanlı dövüş (Hayatta Kal modu). Suskunlar ve hayvanlar burada dövüşülür;
// insanlar, bosslar ve kökler combat.js içindeki sıra tabanlı dövüşte kalır.

const canliMi = a => { if (!S || S.mod !== 'serbest' || !a || a.kind !== 'foe') return false; if (a.cn === undefined) a.cn = G.actors.filter(q => q.kind === 'foe' && q.g === a.g).concat(a).every(q => (q.m.monster || q.m.hayvan) && !q.foe.boss && !q.m.echo && q.type !== 'jon'); return a.cn; };
const uzak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// İki gövde arasında vuruşu kesen engel var mı
function arasiAcik(a, b) {
  const x0 = Math.round(a.x), y0 = Math.round(a.y), x1 = Math.round(b.x), y1 = Math.round(b.y), m = G.map; if (x0 !== x1 && y0 !== y1 && m.blocked(x0, y1) && m.blocked(x1, y0)) return false;
  const n = Math.ceil(uzak(a, b) * 2); for (let i = 1; i < n; i++) { const X = Math.round(a.x + (b.x - a.x) * i / n), Y = Math.round(a.y + (b.y - a.y) * i / n); if ((X !== x0 || Y !== y0) && (X !== x1 || Y !== y1) && m.blocked(X, Y)) return false; } return true;
}
const aciFark = (a, b) => { let d = Math.abs(a - b) % T2; return Math.min(d, T2 - d); };
const erim = w => w.melee ? ((w.reach || 1) > 1 ? 2.4 : 1.65) : w.range;
const VURUS = { suskun: [0.55, 1.35], kosucu: [0.36, 1.05], dev: [0.85, 1.9], cigirtkan: [0.5, 1.4], tukuren: [0.75, 2.3], kurt: [0.34, 1.2], ayi: [0.65, 1.5] }; // [hazırlık, ara] saniye

Object.assign(G, {
  nefes: 100,
  // Kırık ya da boş silahla elde ne varsa onunla vurulur
  elde(h, d = 9) { const g = h.m.weapon, w = wpn(h); return !w.melee && g.mag <= 0 && (!has(w.ammo) || d < 1.65) ? dipcik(g.id) : w; },
  dusmanlar(r, p = this.hero()) { return this.actors.filter(a => a.kind === 'foe' && Math.abs(a.x - p.x) < r && Math.abs(a.y - p.y) < r && uzak(a, p) < r && canliMi(a) && this.active(a) && !this.isPassive(a)); },
  hedefSec(h, w) { let b = null; for (const a of this.dusmanlar(erim(w) + 0.1, h)) { const d = uzak(a, h) + (a.type === 'geyik' ? 4 : 0) + (a.av ? 0 : 1) + aciFark(dirAng(a.x - h.x, a.y - h.y), h.ang || 0) * 0.5; if ((!b || d < b[0]) && this.shown(a) && (w.melee ? arasiAcik(h, a) : los(this.map, h.tx, h.ty, a.tx, a.ty))) b = [d, a]; } return b && b[1]; },
  bedel(w) { return w.melee ? w.ap * 3.3 : 2; },
  vur(t) {
    const h = this.hero(); if (!h || h.vb > 0 || this.mode !== 'explore' || UI.paused()) return false; if (this.is) this.is = null; h.side = 'party';
    let w = this.elde(h, t ? uzak(t, h) : 9); if (!t) { t = this.hedefSec(h, w); if (t) w = this.elde(h, uzak(t, h)); } if (!w.melee && h.m.weapon.mag <= 0) return this.doldur(); if (!w.melee && !t) { this.uyar_('Menzilde hedef yok'); return false; }
    const c = this.bedel(w), yor = this.nefes < c, k = (yor ? 1.65 : 1) * (weight() > capacity() ? 1.2 : 1) * (1 - h.m.s.agi * 0.02); h.vb = (0.12 + w.ap * 0.23) * k; this.nefes = Math.max(0, this.nefes - c); this.nfb = 0.55;
    if (t) this.face(h, t.x, t.y); h.vur = { t: w.melee ? h.vb * 0.4 : 0.09, w, h: t, z: yor ? 0.6 : 1 }; this.animate(h, w.dip ? 'dip' : 'atk', Math.min(0.72, h.vb * 0.85)); if (w.melee) Snd.play('swing'); return true;
  },
  uyar_(t) { if (this.time - (this.uyt || -9) > 1.6) { this.uyt = this.time; UI.toast(t); } },
  yipranma(u, w) { const g = u.m.weapon; if (!g || g.own || w.el || g.dur <= 0) return; g.dur = Math.max(0, g.dur - (w.dip ? 0.6 : w.melee ? 0.9 : 0.8)); if (!g.dur) { UI.toast(`${gearName(g)} kırıldı`, 'bad'); UI.hud(); } },
  // Vuruşun değdiği an
  indir(u, v) {
    const { w } = v, id = u.m.weapon && u.m.weapon.id, ben = u.id === 'oyuncu'; let n = 0;
    if (w.melee) {
      const R = erim(w), yon = v.h ? dirAng(v.h.x - u.x, v.h.y - u.y) : u.want === undefined ? u.ang || 0 : u.want, L = this.dusmanlar(R + 0.15, u).filter(a => arasiAcik(u, a) && (a === v.h || aciFark(dirAng(a.x - u.x, a.y - u.y), yon) < 0.95)).sort((a, b) => (b === v.h) - (a === v.h) || uzak(a, u) - uzak(b, u)).slice(0, w.ap >= 4 ? 3 : w.ap === 3 && !w.dip ? 2 : 1);
      for (const a of L) { const gaf = !a.av && ben ? (a.sleep ? 3 : 2) * (w.ap < 3 ? 1.3 : 1) : 1; this.isabet(u, a, w, v.z * (n ? 0.6 : 1) * gaf, gaf > 1); n++; } if (n) this.yipranma(u, w); if (ben && w.noise) this.gurultu(u.x, u.y, 2 + w.noise * 0.6);
    } else {
      const g = u.m.weapon, a = v.h, kur = w.ammo === 'mermi'; for (let i = 0; i < (w.seri || 1) && g.mag > 0; i++) {
        g.mag--; if (!this.actors.includes(a)) break; this.fx.push({ type: 'shot', x: u.x, y: u.y, x2: a.x + i * 0.2, y2: a.y, gun: kur, col: kur ? '#ffe1a0' : '#c8b894', t: 0, d: 0.16 }); if (kur) { this.shake = SARS[id] || 7; FX.muzzle(u, a); }
        if (los(this.map, u.tx, u.ty, a.tx, a.ty) && Math.random() * 100 < hitPct(u, a) - (u.walk ? 14 : 0)) { this.isabet(u, a, w, a.av || !ben ? 1 : 1.5, !a.av && ben); n++; } else { FX.impact(a); this.text(a, 'Iska', '#b9bdb6'); }
      } Snd.play(SES[id] || 'shot'); this.yipranma(u, w); if (kur && u.kind === 'party') this.gurultu(u.x, u.y, 6 + w.noise * 0.4);
    }
    if (n && ben) usta(aile(u), 1);
  },
  isabet(u, a, w, k, gafil) {
    a.side = 'foe'; const kr = Math.random() * 100 < 5 + u.m.s.per * 2 + uLv(u), [x, y] = hasar(u, a, w), d = Math.max(1, Math.round(rnd(x, y) * (w.melee ? 0.75 : 0.95) * k * (kr ? 1.5 : 1))); this.text(a, (gafil ? 'Gafil ' : kr ? 'Kritik ' : '') + '-' + d, kr || gafil ? '#ffcf5a' : '#f0745f'); Snd.play(w.dip || w.ap > 3 ? 'agir' : 'hit'); FX.blood(a, a.x - u.x, a.y - u.y, kr ? 22 : 12, a.m.monster); FX.freeze = Math.max(FX.freeze || 0, kr ? 0.07 : 0.035); this.shake = Math.max(this.shake, kr ? 6 : 3);
    if (Math.random() * 100 < (w.kan || 0)) a.m.bleed = 4; const dev = a.type === 'dev' || a.type === 'ayi'; const sert = w.sers && Math.random() * 100 < w.sers; if (sert || kr || gafil || ((!dev || d > 13) && !(a.sd > this.time))) { a.sd = this.time + 1.7; a.hz = 0;  a.sers = Math.max(a.sers || 0, sert ? 1.3 : dev ? 0.2 : 0.3); } this.savur(a, u, (w.it ? 5 : 1.6) * (dev ? 0.3 : 1)); a.sonVuran = u; this.incit(a, d); if (a.m.hp > 0) { if (u.kind === 'party') this.uyandir(a); else { a.sleep = 0; a.av = 1; a.sus = 1.1; a.ht = a.ht || u; } }
  },
  savur(a, u, v) { const d = uzak(a, u) || 1; a.sx = (a.x - u.x) / d * v; a.sy = (a.y - u.y) / d * v; },
  incit(a, d) { a.m.hp -= d; a.hurt = 1; a.canT = 4; if (a.m.hp <= 0 && this.actors.includes(a)) this.oldur(a); },
  oldur(a) { die(a); if (this.hedef === a) this.hedef = null; const w = this.map.onWin[a.g]; if (w && !this.actors.some(q => q.kind === 'foe' && q.g === a.g)) w(); },
  uyandir(a) { const h = this.hero(); for (const b of this.actors) if (b === a || (b.kind === 'foe' && b.g === a.g && uzak(a, b) < 9)) { if (b.type === 'geyik') { b.sus = 1; continue; } b.sleep = 0; b.yorgun = 0; b.iz = [h.tx, h.ty]; if (!b.av) { b.av = 1; b.path = []; this.text(b, '!', '#ff6a4a'); } b.sus = 1.25; } },
  it() {
    const h = this.hero(); if (!h || h.vb > 0 || UI.paused() || this.mode !== 'explore') return; if (this.nefes < 8) return this.uyar_('Nefesin yetmiyor'); this.is = null; const L = this.dusmanlar(1.85, h).filter(a => arasiAcik(h, a)).sort((a, b) => uzak(a, h) - uzak(b, h)), t = L[0]; if (t) this.face(h, t.x, t.y); const yon = t ? dirAng(t.x - h.x, t.y - h.y) : 0;
    h.vb = 0.5; this.nefes -= 11; this.nfb = 0.5; this.animate(h, 'it', 0.42); Snd.play('swing'); for (const a of L.filter(a => aciFark(dirAng(a.x - h.x, a.y - h.y), yon) < 1.25).slice(0, 3)) { const dev = a.type === 'dev' || a.type === 'ayi'; a.hz = 0; a.sers = dev ? 0.35 : 1.15; this.savur(a, h, (dev ? 1.6 : 7) + h.m.s.str * 0.2); FX.dust(a.x, a.y, 6); Snd.play('hit'); this.uyandir(a); }
  },
  doldur() {
    const h = this.hero(), g = h.m.weapon, w = g && !g.own && g.dur > 0 ? esya(g) : null; if (!w || w.melee || h.vb > 0 || g.mag >= w.mag) return false; const n = Math.min(w.mag - g.mag, S.inv[w.ammo] || 0); if (!n) { this.uyar_(`${ITEMS[w.ammo].n} kalmadı`); return false; } take(w.ammo, n); g.mag += n; h.vb = 0.35 + (w.rl || 2) * 0.45; this.animate(h, 'reload', h.vb); Snd.play('click'); this.text(h, 'Dolduruluyor', '#cfd6cf'); return true;
  },
  yarali() { const h = this.hero(); return this.actors.find(a => a.kind === 'party' && a.down && uzak(a, h) < 1.9); },
  sar() {
    const h = this.hero(), y = this.yarali(), t = y || h, ek = t.m.max - t.m.hp; if (h.vb > 0 || UI.paused()) return; if (!y && ek < 1 && !t.m.bleed) return this.uyar_('Yaran yok'); const id = (ek > 22 && has('ilkyardim')) || !has('bandaj') ? 'ilkyardim' : 'bandaj'; if (!has(id)) return this.uyar_('Bandajın yok'); take(id); h.vb = 1.1; h.vur = null; this.hedef = null; this.animate(h, 'heal', 1); const n = ITEMS[id].heal + (h.m.healer ? 6 : 0); t.m.hp = Math.min(t.m.max, Math.max(0, t.m.hp) + n); t.m.bleed = 0; t.down = false; t.canT = 4; FX.heal(t); this.text(t, '+' + n, '#a8cf7c'); Snd.play('good'); if (y) trust(t.id, 5); UI.hud();
  },
  konusulur() { const h = this.hero(); let b = null; for (const a of this.dusmanlar(6)) if (a.type !== 'geyik' && !a.surude && this.denendi[a.g] !== S.day && this.shown(a) && (!b || uzak(a, h) < uzak(b, h))) b = a; return b; },
  konus() { const a = this.konusulur(); if (!a) return this.uyar_('Seni dinleyecek kimse yok'); this.hedef = null; this.hero().path = []; this.karsila(a, a.av); },
  // Dosttan can eksilt
  yaraAl(p, d, kan) {
    if (p.down) return; p.m.hp -= d; p.hurt = 1; p.canT = 4; this.text(p, '-' + d, '#f0745f'); FX.blood(p, 0.2, 0.2, 8, false); if (kan && Math.random() * 100 < kan) { p.m.bleed = 4; this.text(p, 'Kanıyor', '#d8604f'); } Snd.play('hit');
    if (p.id === 'oyuncu') { FX.red = Math.max(FX.red || 0, 0.32); this.shake = Math.max(this.shake, 6); this.is = null; if (p.m.hp <= 0) { p.m.hp = 0; this.oldu = 'Suskun'; } }
    else if (p.m.hp <= 0) { p.m.hp = 0; p.down = true; p.dt = 40; p.path = []; p.m.bleed = 0; UI.toast(`${p.m.n} yere düştü. Yanına gidip yarasını sar.`, 'bad'); Snd.play('bad'); }
    else if (p.m.trust < 35 && p.m.hp < p.m.max * 0.4 && Math.random() < 0.3) { leave(p.id, 'gitti'); this.actors = this.actors.filter(a => a !== p); UI.banner(`${p.m.n} seni terk etti`); }
    UI.hud();
  },
  dusmanAn(a, dt, hazir) {
    const h = this.hero(), H = VURUS[a.type] || VURUS.suskun, w = wpn(a); a.vb = (a.vb || 0) - dt; a.side = 'foe'; if (a.sers > 0) { a.sers -= dt; a.path = []; a.tk = 0.1; return; } if (a.yorgun > 0 || !a.av) { a.hz = 0; return; }
    let t = a.ht || h; for (const p of this.actors) if (p.kind === 'party' && !p.down && uzak(p, a) + 0.3 < uzak(t, a)) t = p; const d = uzak(a, t), R = w.melee ? ((w.reach || 1) > 1 ? 2.2 : 1.45) : 6.5; if (uzak(a, h) < 3.6 && arasiAcik(a, h)) a.sus = Math.max(a.sus, 0.95);
    if (a.hz > 0) {
      a.path = []; a.tk = 0.12; a.hz -= dt; if (a.hz > 0) return; a.vb = H[1] * (0.85 + Math.random() * 0.4);
      if (a.cig) { a.cig = 0; this.fx.push({ type: 'wave', x: a.x, y: a.y, r: 7, t: 0, d: 0.9 }); Snd.play('scream'); this.shake = 8; if (d < 6) this.nefes = Math.max(0, this.nefes - 30); for (const b of this.dusmanlar(17, a)) if (b.type !== 'geyik' && !b.av) { b.sleep = 0; b.sus = 0.9; b.iz = [h.tx, h.ty]; b.tk = 0; } return; }
      if (!w.melee) { const [x, y] = a.nis; this.fx.push({ type: 'shot', x: a.x, y: a.y, x2: x, y2: y, col: '#9fae4c', t: 0, d: 0.2 }); Snd.play('bow'); FX.dust(x, y, 8, '#8c9a3e'); for (const p of this.actors) if ((p.kind === 'party' || p === t) && Math.hypot(p.x - x, p.y - y) < 0.8) this.yaraAl(p, this.canliHasar(a, p, w)); return; }
      if (d <= R + 0.2 && arasiAcik(a, t)) { if (Math.random() * 100 < 92 - (t.m.s.agi || 0) * 2 - giysiTop(t.m, 'kac')) { this.yaraAl(t, this.canliHasar(a, t, w), w.kan); if (w.it) this.savur(t, a, 4); } else this.text(t, 'Sıyrıldın', '#cfe3b4'); } return;
    }
    a.cool = (a.cool || 0) - dt; if (a.foe.scream && a.cool <= 0 && d < 8 && this.shown(a)) { a.cool = 14; a.cig = 1; a.hz = 0.9; this.animate(a, 'atk', 1.1); this.text(a, 'Nefes alıyor', '#e8d3a0'); return; }
    if (d <= R - 0.05 && (w.melee ? arasiAcik(a, t) : los(this.map, a.tx, a.ty, t.tx, t.ty))) { a.path = []; a.tk = 0.12; this.face(a, t.x, t.y); if (a.vb <= 0 && (a.ht || hazir() < 2)) { a.hz = H[0]; a.nis = [t.x, t.y]; this.animate(a, 'atk', H[0] * 1.6); } }
    else if (d < 3.6 && duzYol(a.x, a.y, t.x, t.y, (x, y) => this.map.blocked(x, y))) { a.path = [{ x: t.x, y: t.y }]; a.tk = 0.15; } // son metrelerde kareye değil gövdeye yürür
  },
  canliHasar(a, p, w) { const [x, y] = hasar(a, p, w); return Math.max(1, Math.round(rnd(x, y) * 0.8)); },
  yoldasAn(p, i, dt, L) {
    const h = this.hero(); p.side = 'party'; p.vb = (p.vb || 0) - dt; if (p.m.hp <= 0 && !p.down) { p.down = true; p.dt = 40; }
    if (p.down) { p.path = []; p.tk = 1; p.canT = 1; p.dt -= dt; if (!L.some(a => a.av && uzak(a, p) < 14)) { p.kk = (p.kk || 0) + dt; if (p.kk > 4) { p.down = false; p.kk = 0; p.m.hp = 1; UI.hud(); } } else p.kk = 0; if (p.dt <= 0) { die(p); UI.hud(); } return; }
    if (p.vur) { p.vur.t -= dt; if (p.vur.t <= 0) { const v = p.vur; p.vur = null; this.indir(p, v); } } if (p.m.trust < 20 || this.sneak && !L.some(a => a.av)) return; const g = p.m.weapon; let w = wpn(p); if (!w.melee && g.mag <= 0 && !has(w.ammo)) w = dipcik(g.id);
    let b = null; for (const a of L) if (a.av && uzak(a, h) < 8 && (!b || uzak(a, p) < uzak(b, p))) b = a; if (!b) return; const d = uzak(b, p); if (!w.melee && g.mag <= 0) { if (p.vb <= 0) { const n = Math.min(w.mag, S.inv[w.ammo] || 0); take(w.ammo, n); g.mag = n; p.vb = 2; this.animate(p, 'reload', 1); } return; }
    if (d <= erim(w) - 0.15 && (w.melee ? arasiAcik(p, b) : los(this.map, p.tx, p.ty, b.tx, b.ty))) { p.path = []; p.tk = 0.3; this.face(p, b.x, b.y); if (p.vb <= 0) { p.vb = 0.5 + w.ap * 0.36; p.vur = { t: 0.22, w, h: b, z: 0.8 }; this.animate(p, w.dip ? 'dip' : 'atk', 0.5); if (w.melee) Snd.play('swing'); } }
    else if (w.melee && uzak(b, h) < 4.5) { p.tk = 0.4; p.yt = (p.yt || 0) - dt; if (p.yt <= 0) { p.yt = 0.35; const bl = (x, y) => this.map.blocked(x, y), q = trace(flood(this.map, p.tx, p.ty, bl, 12, true), b.tx, b.ty); if (q && q.length) p.path = duzle(p, q, bl); } }
  },
  canliAn(dt) {
    const h = this.hero(); if (!h) return; if (FX.freeze > 0) dt *= 0.12; const L = this.dusmanlar(16), bl = (x, y) => this.map.blocked(x, y); const hazir = () => { let n = 0; for (const a of L) if (a.hz > 0 && !a.cig) n++; return n; };
    if (!this.is && h.alet) h.alet = null; h.side = 'party'; h.vb = Math.max(0, (h.vb || 0) - dt); if (h.vur) { h.vur.t -= dt; if (h.vur.t <= 0) { const v = h.vur; h.vur = null; this.indir(h, v); } } this.yvs = h.vb > 0 ? 0.5 : 1; this.nfb = (this.nfb || 0) - dt; if (this.nfb <= 0) this.nefes = Math.min(S.fatigue > 75 ? 65 : 100, this.nefes + dt * (h.walk && !this.sneak ? 11 : 22));
    for (const a of L) if (!a.sleep && a.type !== 'geyik' && this.actors.includes(a)) this.dusmanAn(a, dt, hazir);
    this.actors.filter(a => a.kind === 'party' && a !== h).forEach((p, i) => this.yoldasAn(p, i, dt, L));
    // savrulma, kanama, üst üste binmeme
    for (const a of [...L, ...this.actors.filter(a => a.kind === 'party')]) {
      if (a.canT > 0) a.canT -= dt; a.hazir = a.kind === 'party' ? !a.down && L.some(q => q.av) : 0; if (a.sx || a.sy) { const X = a.x + a.sx * dt, Y = a.y + a.sy * dt; const [x, y] = itele(X, Y, bl); if (!bl(Math.round(x), Math.round(y))) { a.x = x; a.y = y; a.tx = Math.round(x); a.ty = Math.round(y); } const s = Math.exp(-dt * 7); a.sx *= s; a.sy *= s; if (Math.hypot(a.sx, a.sy) < 0.15) a.sx = a.sy = 0; }
      if (a.m.bleed > 0) { a.kn = (a.kn || 0) + dt; if (a.kn > 1.6) { a.kn = 0; a.m.bleed--; if (a.kind === 'foe') { this.text(a, '-2', '#d8604f'); this.incit(a, 2); } else if (!a.down) this.yaraAl(a, 1); } }
    }
    const A = L.filter(a => a.av && uzak(a, h) < 9); for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const a = A[i], b = A[j], d = uzak(a, b); if (d > 0.85) continue; const e = d < 0.01 ? Math.random() * T2 : Math.atan2(b.y - a.y, b.x - a.x), k = Math.min(0.85 - d, dt * 2) / 2; for (const [q, s] of [[a, -1], [b, 1]]) { const [x, y] = itele(q.x + Math.cos(e) * k * s, q.y + Math.sin(e) * k * s, bl); if (!bl(Math.round(x), Math.round(y))) { q.x = x; q.y = y; q.tx = Math.round(x); q.ty = Math.round(y); } } }
    // hedefe kilitli saldırı ve basılı tutma
    const K = this.keys, yur = K.jx !== undefined || K.w || K.a || K.s || K.d; if (this.vurBas) { this.hedef = null; if (h.vb <= 0) this.vur(); } const t = this.hedef; if (!t) return; if (yur || this.is || !this.actors.includes(t) || this.isPassive(t)) { this.hedef = null; return; } if (h.vb > 0) return;
    const w = this.elde(h, uzak(t, h)); if (uzak(t, h) <= erim(w) - (w.melee ? 0.1 : 0) && this.shown(t) && (w.melee ? arasiAcik(h, t) : los(this.map, h.tx, h.ty, t.tx, t.ty))) { h.path = []; this.face(h, t.x, t.y); if (this.nefes >= this.bedel(w)) this.vur(t); return; }
    this.hdk = (this.hdk || 0) - dt; if (this.hdk <= 0) { this.hdk = 0.25; if (uzak(t, h) < 3.6 && duzYol(h.x, h.y, t.x, t.y, bl)) h.path = [{ x: t.x, y: t.y }]; else if (!this.walkTo(t.tx, t.ty, true, null)) { this.hedef = null; UI.toast('Oraya ulaşamıyorsun'); } }
  },
});
{ const o = G.update; G.update = function (dt) { o.call(this, dt); if (S && S.mod === 'serbest' && this.map && !this.demo && this.mode === 'explore' && !UI.paused()) this.canliAn(dt); else { this.vurBas = 0; this.yvs = 1; } }; }
{ const o = G.enter; G.enter = function (...a) { this.hedef = null; this.vurBas = 0; this.nefes = 100; this.oldu = null; return o.apply(this, a); }; }
{ const o = G.tap; G.tap = function (x, y, a, tam) { this.hedef = null; if (S && this.mode === 'explore' && !UI.paused() && !this.atis && !this.kur && canliMi(a) && !this.isPassive(a)) { Snd.init(); this.is = null; this.intent = null; this.hedef = a; this.hdk = 0; return; } return o.call(this, x, y, a, tam); }; }
{ const o = G.temas; G.temas = function (a) { if (!canliMi(a)) return o.call(this, a); }; }
{ const o = G.fightGroup; G.fightGroup = function (g, k) { const L = this.actors.filter(a => a.kind === 'foe' && [].concat(g).includes(a.g)); if (!L.length || !L.every(canliMi)) return o.call(this, g, k); const s = k && k.surprise; for (const a of L) { this.uyandir(a); if (s) a.sers = 1.6; } }; }
{ const o = G.yakin; G.yakin = function () { const y = S && S.mod === 'serbest' && !this.is && !this.kur && this.yarali(); return y ? { d: 0, n: `${y.m.n}: yarasını sar`, f: () => this.sar() } : o.call(this); }; }

// ---------- DÜĞMELER ----------
Object.assign(UI, {
  vurusKur() {
    const k = el('div'); k.id = 'vurus'; k.hidden = true; const nf = el('div', 'nfs', '<i></i>'); nf.setAttribute('aria-label', 'Nefes'); const b = (id, ad, t, f) => { const q = el('button', 'vb ' + id, `<b>${ad}</b><kbd>${t}</kbd>`); q.dataset.v = id; q.addEventListener('pointerdown', e => { e.preventDefault(); Snd.init(); f(1); }); q.addEventListener('click', e => { if (!e.detail) f(0); }); return q; };
    const vur = b('vur', 'Vur', 'Boşluk', p => { if (p) G.vurBas = 1; G.vur(); }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) vur.addEventListener(t, () => { G.vurBas = 0; });
    k.append(nf, b('konus', 'Konuş', 'T', () => G.konus()), b('sar', 'Sar', 'H', () => G.sar()), b('dol', 'Doldur', 'R', () => G.doldur()), b('dip', 'Dipçik', 'G', () => this.dipcikle()), b('itb', 'İt', 'F', () => G.it()), vur); k.addEventListener('contextmenu', e => e.preventDefault()); document.body.append(k); return k;
  },
  dipcikle() { const h = G.hero(), g = h && h.m.weapon; if (!g || g.own || esya(g).melee) return; h.yakin = !h.yakin; G.uyt = -9; G.uyar_(h.yakin ? 'Yakından vuracaksın, ses çıkmaz' : 'Yeniden ateş edeceksin'); },
  vurus() {
    const k = $('vurus') || this.vurusKur(), h = S && S.mod === 'serbest' && !G.demo && G.mode === 'explore' && !this.paused() && !G.kur ? G.hero() : null, L = h ? G.dusmanlar(10).filter(a => a.av || G.shown(a)) : [], ac = !!h && (L.length > 0 || G.nefes < 97 || h.m.bleed > 0); k.hidden = !ac; document.body.classList.toggle('canli', ac); document.body.classList.toggle('savas', ac && !G.yarali() && L.some(a => a.av && uzak(a, h) < 6)); if (!ac) return;
    const nf = k.firstElementChild; nf.firstElementChild.style.width = G.nefes + '%'; nf.classList.toggle('az', G.nefes < 25); const g = h.m.weapon, men = g && !g.own && g.dur > 0 && !esya(g).melee, W = men && esya(g), v = (c, d) => { k.querySelector('.' + c).hidden = !d; };
    v('dol', men && g.mag < W.mag && has(W.ammo)); v('dip', men); k.querySelector('.dip').classList.toggle('on', !!h.yakin); v('sar', (h.m.hp < h.m.max * 0.7 || h.m.bleed > 0 || G.yarali()) && (has('bandaj') || has('ilkyardim'))); v('konus', !!G.konusulur()); k.querySelector('.vur b').textContent = men && !h.yakin && (g.mag || has(W.ammo)) ? `Ateş ${g.mag}/${W.mag}` : 'Vur';
  },
});
{ const o = UI.eylem; UI.eylem = function () { o.call(this); this.vurus(); }; }
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || !S || S.mod !== 'serbest' || G.demo || G.mode !== 'explore' || UI.paused()) return; if (e.code === 'Space') { e.preventDefault(); if (e.repeat) return; if (document.activeElement) document.activeElement.blur(); G.vurBas = 1; G.vur(); return; } if (e.repeat) return;
  const f = { KeyF: () => G.it(), KeyR: () => G.doldur(), KeyH: () => G.sar(), KeyT: () => G.konus(), KeyG: () => UI.dipcikle() }[e.code]; if (f) f();
}, true);
addEventListener('keyup', e => { if (e.code === 'Space') G.vurBas = 0; }); addEventListener('blur', () => { G.vurBas = 0; });
