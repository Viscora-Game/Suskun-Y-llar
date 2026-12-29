'use strict';
// Yatıştırma ve konuşma, boss hamleleri ve çizimleri, karakter rehberi, kayıt defteri, kayıt yuvaları.

// ---------- KEŞİFTE KARŞILAŞMA ----------
if (AYAR.sor === undefined) AYAR.sor = 1;
{ const D = DUKKAN; D.perla.l.push('ekmek', 'cay', 'bileme', 'sis'); D.eyla.l.push('ekmek', 'bal'); D.sefa.l.push('sis', 'siringa'); D.gar.l.push('bileme', 'siringa', 'cay'); D.umar.l.push('ekmek'); }
{
  const tap0 = G.tap, temas0 = G.temas, pas0 = G.isPassive, up0 = G.update;
  Object.assign(G, {
    denendi: {},
    isPassive(a) { return pas0.call(this, a) || !!(S.huzur && S.huzur[a.g]); },
    grup(g) { return this.actors.filter(a => a.kind === 'foe' && a.g === g && this.active(a)); },
    // Bir grubu kan dökmeden durdurur. Yeniden doğan gruplar üç gün, ötekiler bir daha hiç uyanmaz.
    huzur(g, xp = 0, say) {
      const L = this.actors.filter(a => a.kind === 'foe' && a.g === g); if (say) for (const a of L) isSay('kill', a.type);
      if (L.some(a => a.re)) this.baris(g, 0); else { S.huzur = S.huzur || {}; S.huzur[g] = S.day; } for (const a of L) { a.av = 0; a.sus = 0; a.alert = false; a.path = []; if (a.m.monster) a.sleep = 1; }
      S.yatis = (S.yatis || 0) + L.length; if (xp) gainXp(xp); Snd.play('good');
    },
    karsila(a, yakin) {
      if (!this.actors.includes(a)) return; const g = a.g;
      if (a.foe.bolge && !yakin) return UI.dlg('bs_' + a.type); if (a.type === 'ana' && !yakin) return UI.dlg('ana_bak');
      if (a.foe.boss || a.m.echo || a.type === 'geyik' || this.denendi[g] === S.day) return this.fightGroup(g, { surprise: !yakin && (this.sneak || a.sleep) && !a.av });
      if (insanMi(a)) { if (a.yol && !(S.kars || {})[g + S.day]) return temas0.call(this, a); return this.fightGroup(g, { surprise: !yakin && this.sneak && !a.av }); }
      const L = this.grup(g), n = L.length, hay = !!a.m.hayvan, ayi = L.some(q => q.type === 'ayi'), t = Math.max(...L.map(q => q.t || 0)), agir = L.some(q => ['dev', 'tukuren'].includes(q.type)) ? 1 : 0, c = CUMLE[Math.floor(hash(g.length * 7 + g.charCodeAt(g.length - 1), S.day, 21) * CUMLE.length)], kac = n > 1 ? `${n} ${hay ? 'hayvan' : 'Suskun'}. En öndeki` : { dev: 'Bir Yığın.', kosucu: 'Bir Koşucu.', cigirtkan: 'Bir Çığırtkan.', tukuren: 'Bir Tüküren.', kurt: 'Yalnız bir kurt.', ayi: 'Bir ayı.' }[a.type] || 'Bir Suskun.';
      this.kars = { g, w: a.type, c, hay, ayi, yakin: !!yakin, gafil: !yakin && (this.sneak || !!a.sleep) && !a.av, et: ayi ? 3 : Math.max(1, Math.ceil(n / 2)), zor: clamp(2 + t + Math.ceil(n / 2) + agir, 3, 8), xp: Math.round(L.reduce((s, q) => s + q.foe.xp * (1 + (q.t || 0) * 0.15), 0)),
        t: hay ? `${kac} ${yakin ? 'Dişleri görünüyor. Bir adım daha yok.' : 'Burnu havada. Seni tartıyor.'}` : `${kac} ${yakin ? 'Tam önünde durdu. ' : a.sleep ? 'Ayakta uyuyor, dudağı kıpırdıyor. ' : ''}${n > 1 ? 'aynı cümleyi tekrarlıyor' : 'Tekrarladığı tek bir cümle var'}: "${c[0]}"`,
        son: hay ? 'Eti kokluyor, sana son bir kez bakıyor. Sonra ağaçların arasına karışıyor.'.replace('Eti kokluyor', ayi ? 'Homurdanıyor' : 'Kulaklarını dikiyor') : `Başını yana eğiyor. "${c[1].split('.')[0]}..." diye fısıldıyor, senin söylediğin gibi. İlk kez yeni bir cümle. Sonra olduğu yere çöküp susuyor.` };
      codex(a.type); UI.dlg('kars_can');
    },
    tap(x, y, a, tam) {
      if (AYAR.sor && this.mode === 'explore' && !UI.paused() && !this.atis && a && a.kind === 'foe' && !this.isPassive(a) && a.type !== 'geyik') {
        const h = this.hero(); Snd.init(); if (Math.hypot(a.x - h.x, a.y - h.y) <= 7 && los(this.map, h.tx, h.ty, a.tx, a.ty)) { h.path = []; this.intent = null; return this.karsila(a); }
        if (!this.walkTo(a.tx, a.ty, true, () => this.karsila(a))) UI.toast('Oraya ulaşamıyorsun'); return;
      }
      return tap0.call(this, x, y, a, tam);
    },
    temas(a) { if ((a.m.monster || a.m.hayvan) && !a.foe.boss && a.type !== 'geyik') { this.hero().path = []; this.intent = null; return this.karsila(a, 1); } return temas0.call(this, a); },
    update(dt) { if (S && this.mode === 'explore' && !this.demo) S.sure = (S.sure || 0) + dt; return up0.call(this, dt); },
  });
  { const n = DLG.kars_ters; n.fx = () => { G.denendi[G.kars.g] = S.day; }; DLG.kars_sus.o = [{ t: 'Sessizce devam et.', fx: () => { const w = G.map.onWin[G.kars.g]; if (w) w(); } }]; }
  DLG.ana_bak = { w: 'ana', t: 'Doğu kanadının tamamı nefes alıyor. Yüzlerce kol, tek bir uyku. Hoparlör her "Doktor Aral" dediğinde hepsi birden kıpırdıyor.', fx: () => codex('ana'), o: [{ t: '(Uyurken saldır.)', fx: () => G.fightGroup('ana', { surprise: true }) }, { t: '(Geri çekil. Danışmadaki anons masasına bak.)' }] };
}

// ---------- DÖVÜŞTE KONUŞMAK ----------
const iknaOlur = t => t.side === 'foe' && able(t) && !t.foe.boss && !t.foe.lider && !['voss', 'jon', 'suret'].includes(t.type) && !(t.m.echo && t.g !== 'yanki');
const iknaUzak = (u, t) => Math.hypot(t.tx - u.tx, t.ty - u.ty) <= 6.5 && los(G.map, u.tx, u.ty, t.tx, t.ty);
function iknaSans(u, t) {
  const yara = 1 - t.m.hp / t.m.max, dost = C.units.filter(q => q.side === 'foe' && q !== t && able(q)).length, hep = C.units.filter(q => q.kind === 'foe').length; let p = 8 + yara * 45 + (hep - dost - 1) * 7 + (dost ? 0 : 12) - (t.t || 0) * 4 + ustaLv('konusma') * 2;
  if (t.m.hayvan) p += u.m.s.str * 3 + (has('et') ? 40 : 0) + (has('duduk') ? 8 : 0); else p += u.m.s.cha * 5 + (t.m.monster ? sakinEk() + (has('ot') ? 32 : 0) : 0); return clamp(Math.round(p), 5, 92);
}
const iknaBedel = t => t.m.hayvan ? has('et') ? 'et' : '' : t.m.monster && has('ot') ? 'ot' : '';
function ikna(t) {
  const u = C.active; if (!t || !iknaOlur(t)) return UI.toast(t && t.foe && (t.foe.boss || t.foe.lider) ? 'Artık seni dinlemiyor' : 'Yatıştıracağın birini seç'); if (!iknaUzak(u, t)) return UI.toast('Sesini duyacak kadar yakın değilsin'); if (u.ap < 4) return UI.toast('Yetersiz AP (4 gerekli)', 'bad');
  if (G.touch && !(C.sel && C.sel.t === t)) { C.sel = { x: t.tx, y: t.ty, t }; return UI.combat(); }
  locked(async () => {
    const s = iknaSans(u, t), b = iknaBedel(t); u.ap = yuvar(u.ap - 4); if (b) take(b); C.mode = null; G.face(u, t.tx, t.ty); G.animate(u, 'heal', 0.8); G.fx.push({ type: 'wave', x: u.x, y: u.y, r: 2, t: 0, d: 0.8, col: '#a8cf7c' }); const c = CUMLE[rnd(0, CUMLE.length - 1)]; G.text(u, t.m.monster ? c[1] : t.m.hayvan ? (b ? 'Al, senin olsun.' : 'Hoşt!') : 'Bırak silahını. Eve git.', '#cfe3b4'); await sleep(900);
    if (Math.random() * 100 < s) {
      usta('konusma', 4); gainXp(Math.round(t.foe.xp * (1 + (t.t || 0) * 0.15))); isSay('kill', t.type); S.yatis = (S.yatis || 0) + 1; Snd.play('good'); G.text(t, t.m.monster ? 'Susuyor' : t.m.hayvan ? 'Kaçıyor' : 'Bırakıyor', '#a8cf7c'); log(t.m.monster ? `${t.m.n} olduğu yere çöktü. Artık dinlemiyor.` : `${t.m.n} dövüşten çekildi.`); await sleep(500);
      t.gone = true; if (t.key !== undefined) G.world().dead[t.key] = S.day; G.actors = G.actors.filter(a => a !== t); if (!t.m.monster && !t.m.hayvan && !t.m.echo) trustAll(1);
    } else { usta('konusma', 1); G.text(t, t.m.monster ? 'Yanlış cevap' : 'Dinlemiyor', '#f0745f'); await sleep(400); }
  });
}
function sisAt() { locked(async u => { if (u.ap < 2) return UI.toast('Yetersiz AP', 'bad'); u.ap -= 2; take('sis'); C.sis = 2; G.animate(u, 'throw', 0.6); await sleep(300); FX.smoke(u.x, u.y, 12, 46, '#b9bdb6', 1.4); Snd.play('fire'); log('Sis yayıldı. İki tur boyunca kimse iyi göremeyecek.'); await sleep(500); }); }
function siringaVur() { locked(async u => { take('siringa'); u.ap = yuvar(u.ap + 4); u.m.hp = Math.min(u.m.max, u.m.hp + 6); S.fatigue = clamp(S.fatigue + 10, 0, 100); G.animate(u, 'heal', 0.7); Snd.play('good'); G.text(u, '+4 AP', '#7fb8c4'); UI.hud(); await sleep(500); }); }

// ---------- BOSS HAMLELERİ ----------
function ekBirim(type, x, y, t, g) { const d = FOES[type], f = flood(G.map, x, y, (a, b) => G.map.blocked(a, b), 5, true), i = f.q.find(c => !occupied(c % f.W, c / f.W | 0)); if (i === undefined) return null; const a = G.actor('foe', 'ek' + C.units.length, i % f.W, i / f.W | 0, G.foeStats(d, { t }), { type, foe: d, g }); Object.assign(a, { unit: true, side: 'foe', gone: false, down: false, stun: 0, hx: x, hy: y }); G.actors.push(a); C.units.push(a); C.order.push(a); FX.dust(a.x, a.y, 10); return a; }
const isin = (a, b) => G.fx.push({ type: 'shot', x: a.x, y: a.y, x2: b.x, y2: b.y, col: '#8fa9a4', t: 0, d: 0.35 });
const HAMLE = {
  // Kör Usta: işaretlediği karelere bir tur sonra taş düşer
  async gocuk(u) {
    if (C.tehlike) { const L = C.tehlike; C.tehlike = null; Snd.play('agir'); G.shake = 14; for (const k of L) FX.dust(k.x, k.y, 7, '#7d6d58'); let n = 0; for (const q of [...C.units]) if (able(q) && q !== u && L.some(k => k.x === q.tx && k.y === q.ty)) { const d = rnd(10, 15); G.text(q, '-' + d, '#f0a24a'); await wound(q, d, u); n++; } log(n ? 'Taşlar düştü.' : 'Taşlar boş toprağa düştü.'); await sleep(500); if (checkEnd()) return true; }
    if (C.round % 2) { const T = enemiesOf(u).sort(() => Math.random() - 0.5).slice(0, 2), L = []; for (const t of T) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = t.tx + a, y = t.ty + b; if (G.map.in(x, y) && !G.map.blocked(x, y) && !L.some(k => k.x === x && k.y === y)) L.push({ x, y }); } C.tehlike = L; u.ap -= 3; G.animate(u, 'atk', 0.8); Snd.play('agir'); G.shake = 8; UI.banner('Tavan çatlıyor'); log('Turuncu karelere taş düşecek. Oradan çık.'); await sleep(900); }
  },
  // Dipteki: uzaktakini yanına çeker
  async cek(u) {
    if (u.cool > 0) { u.cool--; return; } const T = enemiesOf(u).filter(t => { const d = Math.hypot(t.tx - u.tx, t.ty - u.ty); return d > 2.4 && d <= 6.5 && los(G.map, u.tx, u.ty, t.tx, t.ty); }).sort((a, b) => Math.hypot(b.tx - u.tx, b.ty - u.ty) - Math.hypot(a.tx - u.tx, a.ty - u.ty)), t = T[0]; if (!t) return;
    let b = null; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const x = u.tx + i, y = u.ty + j; if ((i || j) && G.map.in(x, y) && !G.map.blocked(x, y) && !occupied(x, y)) { const d = Math.hypot(x - t.tx, y - t.ty); if (!b || d < b[0]) b = [d, x, y]; } } if (!b) return;
    u.ap -= 3; u.cool = 1; G.face(u, t.tx, t.ty); G.animate(u, 'atk', 0.7); isin(u, t); Snd.play('swing'); await sleep(250); t.tx = b[1]; t.ty = b[2]; G.text(t, 'Çekildi', '#9ec4cc'); log(`Dipteki, ${t.m.n} kişisini yanına çekti.`); await wound(t, rnd(2, 4), u); await sleep(500); return checkEnd();
  },
  // Son Şoför: korna yolcuları uyandırır
  async korna(u) {
    if (C.round % 3 !== 2 || C.units.filter(q => q.ek && able(q)).length >= 3) return; u.ap -= 4; G.animate(u, 'atk', 0.9); G.fx.push({ type: 'wave', x: u.x, y: u.y, r: 8, t: 0, d: 1.1 }); Snd.play('scream'); G.shake = 8; UI.banner('Son çağrı'); for (let i = 0; i < (S.party.length > 2 ? 2 : 1); i++) { const a = ekBirim('suskun', u.tx + rnd(-3, 3), u.ty + rnd(-3, 3), 0, u.g); if (a) a.ek = 1; } log('Arabaların kapıları açılıyor. Yolcular geliyor.'); await sleep(900);
  },
  // Yüzsüz: çoğalır, suretleriyle yer değiştirir
  async suret(u) {
    const L = C.units.filter(q => q.type === 'suret' && able(q)); if (!u.bol && u.m.hp < u.m.max * 0.55) { u.bol = 1; u.ap -= 2; Snd.play('yanki'); G.shake = 6; for (let i = 0; i < 2; i++) { const a = ekBirim('suret', u.tx + rnd(-2, 2), u.ty + rnd(-2, 2), 0, u.g); if (a) L.push(a); } UI.banner('Hangisi?'); log('Yüzsüz çoğaldı. Gerçeğinin canı daha fazla.'); await sleep(900); }
    if (u.bol && L.length && C.round % 2 === 0) { const a = L[rnd(0, L.length - 1)], x = a.tx, y = a.ty; FX.smoke(u.x, u.y, 6, 16, '#cfc8bc', 0.6); FX.smoke(a.x, a.y, 6, 16, '#cfc8bc', 0.6); a.tx = a.x = u.tx; a.ty = a.y = u.ty; u.tx = u.x = x; u.ty = u.y = y; await sleep(350); }
  },
  // Koca Yaralı: yaralanınca hızlanır, ateşten ürker
  async kudur(u) {
    if (!u.kudurdu && u.m.hp < u.m.max * 0.5) { u.kudurdu = 1; u.foe = { ...u.foe, ap: 12 }; u.ap += 3; Snd.play('scream'); G.shake = 12; UI.banner('Koca Yaralı kudurdu'); log('Artık daha hızlı saldırıyor. Ateşten hâlâ korkuyor.'); await sleep(900); }
    if (C.burn.some(b => Math.hypot(b.x - u.tx, b.y - u.ty) <= 2.9)) { G.text(u, 'Ateşten ürktü', '#ffb45a'); log('Koca Yaralı ateşe yaklaşamıyor.'); await sleep(700); return true; }
  },
};
{
  const ai0 = ai; ai = async u => { if (u.side === 'foe' && u.foe && u.foe.ozel && await HAMLE[u.foe.ozel](u)) return; if (!C || C.over || !able(u)) return; return ai0(u); };
  const ov0 = G.overlay; G.overlay = function (c, h) { ov0.call(this, c, h); if (C && C.tehlike) for (const k of C.tehlike) { const p = iso(k.x, k.y); poly(c, `rgba(240,140,40,${0.34 + Math.sin(this.time * 6) * 0.14})`, [p.x, p.y - 15, p.x + 30, p.y, p.x, p.y + 15, p.x - 30, p.y]); } if (C && C.mode === 'sus' && C.input && !C.busy) for (const t of C.units) if (iknaOlur(t) && iknaUzak(C.active, t)) { const p = iso(t.tx, t.ty); poly(c, 'rgba(150,200,110,.42)', [p.x, p.y - 15, p.x + 30, p.y, p.x, p.y + 15, p.x - 30, p.y]); } };
}

// ---------- BOSS ÇİZİMLERİ ----------
Object.assign(LOOKS, {
  madenci: { skin: '#a8997f', hair: '#4a4038', coat: '#7d6a50', pants: '#3a322b', braces: '#4a2f22', big: 1, bald: 1, olcek: 1.3 }, sofor: { skin: '#a3957e', hair: '#3a3028', coat: '#2f3440', pants: '#22252d', big: 1, olcek: 1.28 },
  yuzsuz: { skin: '#d2c6b4', hair: '#3f2c22', coat: '#7a3f30', pants: '#3b2a26', scarf: '#d8d0bc', long: 1, fem: 1, olcek: 1.18 },
}); LOOKS.suret = { ...LOOKS.yuzsuz, coat: '#8d6a60', olcek: 1.05 };
const BOSS_GIY = { madenci: ['kazma', '|raymigfer|bosyuz'], sofor: [null, 'raykaput|kasket|bosyuz'], yuzsuz: [null, '||aymaske'], suret: [null, '||aymaske'] };
TUR.bogulan = { z: 1.12, sx: [1.05, 1.05, 1], ton: [0.82, 0.92, 0.84] };
// Gözsüz, pürüzsüz ten: elli yıldır kimseyi görmemiş yüzler
HEADW.bosyuz = E => { const c = C3('#a39579'), d = C3('#5f5340'); E([1.5, 0, -0.5], [2.3, 2.7, 3.4], c, 1.05); for (const s of [-1, 0, 1]) E([3.7, s * 1.1, -0.6], [0.25, 0.22, 2.2 - Math.abs(s) * 0.5], d); };
{
  const dp0 = drawPerson; drawPerson = (c, X, Y, L, p) => { if (!L || !L.olcek) return dp0(c, X, Y, L, p); const B = Body, bg = B.begin, k = L.olcek; B.begin = function (q) { bg.call(this, q); const w = this.view; this.view = ([f, r, u]) => w([f * k, r * k, u * k]); }; try { dp0(c, X, Y, L, p); } finally { B.begin = bg; } };
  const ds0 = drawSuskun; drawSuskun = (c, X, Y, type, p) => { const g = BOSS_GIY[type]; if (g) return drawPerson(c, X, Y, LOOKS[type], { ...p, act: p.act === 'heal' ? '' : p.act, weapon: g[0], armor: g[1], sleep: 0, ready: 1 }); return ds0(c, X, Y, type, p); };
  const bt0 = buildTur; buildTur = (type, p, ang) => {
    bt0(type, p, ang); if (type !== 'bogulan' || p.sleep) return; const B = Body, SK = C3('#b9b2a2'), OT = C3('#4c5a3c'), sn = Math.sin(p.f / 12 * T2), at = p.atk || 0; // uzun kollar, yüze dökülen saç, sarkan yosun
    for (const s of [-1, 1]) { const o = [0, s * 7, 48], d = [5 + at * 8, s * 11.5, 28 + at * 16], e = [10 + at * 16, s * 9 + sn * s, 11 + at * 22]; B.limb(o, d, 2, 1.5, SK, 1); B.limb(d, e, 1.5, 1.2, SK, 1); for (const q of [-1, 0, 1]) B.limb(e, V3.add(e, [2.4 + at * 2, q * 1.7, -4.4 + at * 4]), 0.65, 0.3, SK, 0.85); for (let i = 0; i < 3; i++) { const m = V3.mix(o, d, 0.25 + i * 0.3); B.limb(m, V3.add(m, [0, 0, -5 - hash(i, s + 2) * 5]), 0.7, 0.3, OT, 0.9); } }
    for (let i = 0; i < 11; i++) { const g = (i / 10 - 0.5) * 4.4 + Math.PI, x = Math.cos(g) * 4.6, y = Math.sin(g) * 4.6; B.limb([x * 0.4, y * 0.4, 57], [x, y, 51], 1, 0.9, OT, 0.85 + (i & 1) * 0.2); B.limb([x, y, 51], [x * 1.2, y * 1.25, 40 - hash(i, 3) * 7], 0.9, 0.35, OT, 0.8 + (i & 1) * 0.2); }
  };
  const dc0 = drawCorpse; drawCorpse = (c, X, Y, b, k) => { const g = BOSS_GIY[b.mon]; if (g) return drawPerson(c, X, Y, LOOKS[b.mon], { t: 0, down: 1, ang: hash(b.x, b.y, 4) * T2, k: k * 0.92, armor: g[1] }); return dc0(c, X, Y, b, k); };
}
Object.assign(HIZ, { madenci: 2.2, bogulan: 2.4, sofor: 2.8, yuzsuz: 3.4, yarali: 4 });
const BOSSR = new Image(); BOSSR.src = GORSEL.boss;
const bossGor = (g, id, w, h = w) => { const i = GORSEL.bossSira.indexOf(id), ciz = () => { g.imageSmoothingEnabled = false; g.drawImage(BOSSR, i % 3 * 128, (i / 3 | 0) * 128, 128, 128, 0, 0, w, h); }; if (BOSSR.complete && BOSSR.naturalWidth) ciz(); else BOSSR.addEventListener('load', ciz, { once: true }); };
{ const p0 = portrait; CANAVAR_P.yarali = 1; for (const k of ['madenci', 'bogulan', 'sofor', 'yuzsuz', 'suret']) CANAVAR_P[k] = ['suskun', '#5f6a3e', 0.1]; portrait = (cv, look, armor) => { const id = look === 'suret' ? 'yuzsuz' : look; if (!GORSEL.bossSira.includes(id)) return p0(cv, look, armor); cv.width = cv.height = 128; bossGor(cv.getContext('2d'), id, 128); }; }

Object.assign(UI, {
  // Boss dövüşü açılışı: sahne, ad ve söz
  async bossGiris(u) {
    if (G.fast || !GORSEL.bossSira.includes(u.type)) return; const d = el('div', 'bgiris'), cv = document.createElement('canvas'); cv.width = cv.height = 128; bossGor(cv.getContext('2d'), u.type, 128); d.append(cv, el('div', '', `<small>${esc(BOSS_YER(u.type))}</small><h2>${esc(u.m.n)}</h2><p>${esc(BOSS_SOZ[u.type])}</p>`)); document.body.append(d); await new Promise(r => { const t = setTimeout(r, 2600); d.addEventListener('pointerdown', () => { clearTimeout(t); r(); }); }); d.classList.add('git'); setTimeout(() => d.remove(), 350);
  },
  bossCan() { let b = $('bossbar'); if (!b) { b = el('div', '', '<b></b><i><u></u></i>'); b.id = 'bossbar'; document.body.append(b); } const u = C && C.units && C.units.find(q => q.foe && q.foe.boss && alive(q)); b.hidden = !u; if (!u) return; b.firstChild.textContent = u.m.n; b.querySelector('u').style.width = clamp(u.m.hp / u.m.max * 100, 0, 100) + '%'; },
});
{ const c0 = UI.combat, h0 = UI.hud; UI.combat = function (on) { c0.call(this, on); this.bossCan(); }; UI.hud = function () { h0.call(this); this.bossCan(); }; }

// ---------- KARAKTER REHBERİ ----------
const DURUM = id => { const m = member(id), f = S.fate[id]; return bekleyen(id) ? ['Kampta bekliyor', ''] : m ? ['Yanında', 'iyi'] : { oldu: ['Öldü', 'kotu'], feda: ['Senin için öldü', 'kotu'], gitti: ['Seni terk etti', 'kotu'], ihanet: ['Sana ihanet etti', 'kotu'], satildi: ['Voss\'a teslim ettin', 'kotu'], ayrildi: ['Kendi yoluna gitti', ''] }[f] || (id === 'edo' && F().edoOlu || id === 'voss' && F().vossSavas && F().kontrolBitti ? ['Öldü', 'kotu'] : ['', '']); };
const YERI = { nara: 'Son Ocak', toren: 'Son Ocak yolu', mira: 'Orsa', kesh: 'Nehir yolu', voss: 'Voss\'un köprüsü', edo: 'Edo\'nun çiftliği', sula: 'Korucu kulübesi', ruya: 'Aşağı Dere', bren: 'Karavan Pazarı', hazar: 'Karavan Pazarı', yasna: 'Cam Bahçe', eyla: 'Cam Bahçe', dorn: 'Yedinci Gar', mavra: 'Yedinci Gar', izel: 'Dinleyenler Tapınağı', karst: 'Sınır Kışlası', rakka: 'Kereste Kampı', umar: 'Sis Gölü', sefa: 'Nehir Rıhtımı', lir: 'Karavan Pazarı', dova: 'Karadamar Madeni', ilkses: 'Gözlemevi', tarin: 'Son Ocak', oska: 'Karavan Pazarı', selka: 'Cam Bahçe', varn: 'Yedinci Gar', lume: 'Nehir Rıhtımı', gocmen: 'Batı yolu', halk: 'Son Ocak' };
const SEVER = { toren: ['Sözünde durmanı, zayıfı korumanı', 'Yalanı ve pazarlığı'], mira: ['Yaralıya yardım etmeni, kan dökmemeni', 'Gereksiz ölümü'], kesh: ['Kurnazlığı ve dinlenmeyi', 'Ona hırsız denmesini'], bren: ['Emeğe saygıyı', 'Gürültülü kahramanlığı'], yasna: ['Sabrı ve sessizliği', 'Ormana zarar vermeni'], dorn: ['Emir vermeden önce sormanı', 'Kışla\'yla anlaşmanı'], tarin: ['Ona bir şey öğretmeni', 'Geride bırakılmayı'], oska: ['Borcunu ödeyeni', 'Çocuklara el kalkmasını'], selka: ['Bitkiye ve yaraya vakit ayırmanı', 'Aceleyi'], varn: ['Söz verdiğin saatte orada olmanı', 'Boş vaadi'], lume: ['Alçak sesle konuşmanı', 'Tapınağa geri dönmeyi'] };
const guvenSoz = t => t >= 75 ? 'Senin için ölür. +1 AP, ölümcül darbeyi üstlenir.' : t >= 40 ? 'Dövüşte emirlerini dinler.' : t >= 35 ? 'Emir dinlemez.' : t >= 20 ? 'Emir dinlemez, işler kötüyse kaçabilir.' : 'Kaçabilir, insanlara karşı taraf değiştirebilir.';
const olcu = (n, v, k = '') => `<span class="olcu"><em>${n}</em><i><u class="${k}" style="width:${clamp(v, 0, 100)}%"></u></i></span>`;
function boyDoll(look, armor, weapon, hay) { const cv = document.createElement('canvas'), Q = 132; cv.width = cv.height = Q; cv.className = 'doll'; let t = 1; const ciz = () => { const c = cv.getContext('2d'), z = (hay || look === 'koro' || look === 'ana' || (LOOKS[look] && LOOKS[look].olcek) || TUR[look] ? 1.72 : 2.36) / PS, gz = G.zoom, gd = G.dpr, o = { t: 0, ang: t * T2 / 8 + T2 * 0.06, k: 1.1, v: 1, weapon, armor: armor || '', ready: 1, dir: 1 }; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, Q, Q); c.scale(z, z); G.zoom = 2.25; G.dpr = 1; if (hay) drawHayvan(c, Q / 2 / z, 112 / z, look, o); else if (FOES[look] && FOES[look].monster) drawSuskun(c, Q / 2 / z, 122 / z, look, o); else drawPerson(c, Q / 2 / z, 124 / z, LOOKS[look], o); G.zoom = gz; G.dpr = gd; }; ciz(); cv.title = 'Döndürmek için dokun'; cv.addEventListener('click', () => { t = (t + 1) % 8; ciz(); }); return cv; }
UI.rehber = function (body) {
  const Y = Object.keys(COMPANIONS), bil = id => S.met[id] || member(id) || bekleyen(id) || S.fate[id], can = ['suskun', 'cigirtkan', 'kosucu', 'tukuren', 'dev', 'koro', 'jon', 'yanki', 'yagmaci', 'kurt', 'ayi', 'geyik'].filter(k => S.codex.includes(k));
  const T = { yoldas: ['Yoldaşlar', Y.filter(bil)], insan: ['İnsanlar', Object.keys(PEOPLE).filter(k => !Y.includes(k) && S.met[k])], boss: ['Eski sesler', Object.keys(BOSSLAR)], canli: ['Yaratıklar', can] }, k = T[this.rk] ? this.rk : 'yoldas', L = [...T[k][1]]; if (k === 'yoldas') L.unshift('oyuncu');
  const f = el('div', 'suz'); for (const q in T) f.append(el('button', 'jt' + (q === k ? ' on' : ''), `${T[q][0]} <small>${q === 'boss' ? T[q][1].filter(b => S.codex.includes(b)).length + '/' : ''}${T[q][1].length}</small>`, () => { this.rk = q; this.ri = null; this.journal('kisi'); })); body.append(f);
  if (!L.length) return body.append(el('p', 'empty', k === 'canli' ? 'Henüz bir yaratıkla karşılaşmadın.' : 'Henüz kimseyle tanışmadın.'));
  const id = L.includes(this.ri) ? this.ri : L[0], sol = el('div', 'rliste'), kart = el('div', 'rkart'), gizli = q => k === 'boss' && !S.codex.includes(q), adi = q => q === 'oyuncu' ? S.name : gizli(q) ? 'Bilinmiyor' : k === 'canli' ? CODEX[q].n : k === 'boss' ? FOES[q].n : val(SPEAK[q]);
  for (const q of L) { const b = el('button', 'ry' + (q === id ? ' on' : '') + (gizli(q) ? ' giz' : ''), `<canvas></canvas><span>${esc(adi(q))}</span>`, () => { this.ri = q; this.journal('kisi'); }), m = member(q) || bekleyen(q); portrait(b.firstChild, q === 'yanki' ? echoLook('oyuncu') : q, worn(q === 'oyuncu' ? hero() : m)); if ((k === 'boss' && bossBitti(q)) || DURUM(q)[1] === 'kotu') b.classList.add('son'); sol.append(b); }
  const cv = document.createElement('canvas'), ust = el('div', 'rust'), m = id === 'oyuncu' ? hero() : member(id) || bekleyen(id); portrait(cv, id === 'yanki' ? echoLook('oyuncu') : id, worn(m)); cv.className = 'ryuz' + (gizli(id) ? ' giz' : ''); ust.append(cv); const S_ = (a, b) => b ? `<p class="rs"><b>${a}</b>${b}</p>` : '';
  if (k === 'yoldas') {
    const c = COMPANIONS[id], s = m ? m.s : c.s, w = m ? silahGor(m.weapon) : c.weapon; ust.append(boyDoll(id, m ? worn(m) : c.armor || '', w)); const [d, ds] = id === 'oyuncu' ? ['', ''] : DURUM(id), t = m && m.trust, sv = SEVER[id];
    kart.append(ust, el('div', '', `<h2>${esc(adi(id))}</h2><p class="role">${id === 'oyuncu' ? `${BACKGROUNDS[S.bg].n}, seviye ${S.level}` : c.role}${d ? ` <span class="${ds}">${d}</span>` : ''}</p><p class="read">${id === 'oyuncu' ? BACKGROUNDS[S.bg].d : esc(PEOPLE[id])}</p>${t !== undefined && t !== null ? olcu(`Güven ${t}`, t, t < 40 ? 'low' : t >= 75 ? 'hi' : '') + `<small>${guvenSoz(t)}</small>` : ''}<div class="stats">${Object.keys(STAT).map(q => `<span class="stat" title="${STAT_INFO[q]}">${STAT[q]} <b>${s[q]}</b></span>`).join('')}${m ? `<span class="stat">Can <b>${Math.max(0, m.hp)}/${m.max}</b></span>` : ''}</div>${m ? S_('Kuşandığı', ['weapon', ...GIYSI].map(q => m[q] && gearName(m[q])).filter(Boolean).join(', ') || 'Hiçbir şey') : ''}${sv ? S_('Sever', sv[0]) + S_('Sevmez', sv[1]) : ''}${id !== 'oyuncu' ? S_('Tanıştığın yer', YERI[id]) : S_('Yolculuk', `${S.day} gün, ${S.kills} düşman, ${S.yatis || 0} yatıştırma`)}`));
  } else if (k === 'insan') { const [d, ds] = DURUM(id); if (LOOKS[id]) ust.append(boyDoll(id)); kart.append(ust, el('div', '', `<h2>${esc(adi(id))}</h2><p class="role">${YERI[id] || ''}${d ? ` <span class="${ds}">${d}</span>` : ''}</p><p class="read">${esc(PEOPLE[id])}</p>`)); }
  else { const D = FOES[id] || FOES[id === 'yanki' ? 'yanki1' : id], B = k === 'boss', w = D && (D.w || (D.weapon && ITEMS[D.weapon])), son = B && bossBitti(id); if (!gizli(id)) ust.append(HAYVAN.includes(id) ? boyDoll(id, '', null, 1) : id === 'yanki' ? boyDoll(echoLook('oyuncu'), '', 'levye') : boyDoll(id, (D.giy || []).join('|'), D.weapon));
    kart.append(ust, el('div', '', gizli(id) ? `<h2>Bilinmiyor</h2><p class="role">${BOSS_YER(id)}</p><p class="read">Bu bölgede eski bir ses dolaşıyor. Tekrarladığı söz:\n\n${esc(BOSS_SOZ[id])}</p>` : `<h2>${esc(adi(id))}</h2><p class="role">${B ? BOSS_YER(id) : D.hayvan ? 'Hayvan' : D.monster ? 'Suskun' : 'İnsan'}${son ? ` <span class="iyi">${F()['bs_' + id] === 2 ? 'Huzura erdi' : 'Sustu'}</span>` : ''}</p>${olcu('Can', D.hp / 1.3)}${w ? olcu('Hasar', (w.dmg[0] + w.dmg[1]) * 3) : ''}${olcu('Hız', (D.ap || 7) * 8)}<p class="read">${esc(CODEX[id] ? CODEX[id].t : '')}</p>${B && D.odul ? S_('Bıraktığı', ITEMS[D.odul[0]].n) : ''}`)); }
  const g = el('div', 'rehber'); g.append(sol, kart); body.append(g);
};
// ---------- KAYIT DEFTERİ ----------
const NOT_YER = { maden: 'Karadamar Madeni', rakka: 'Kereste Kampı', tohum: 'Cam Bahçe', fabrika: 'Sanayi Bölgesi', tahliye: 'Araç Mezarlığı', sefer: 'Yedinci Gar', taskoy: 'Taş Köy', hastane: 'Vareth Hastanesi', emir: 'Sınır Kışlası', gozlem: 'Gözlemevi', kasaba: 'Orsa', kule: 'Yayın Kulesi', istasyon: 'Pompa İstasyonu', edo: 'Çiftlik' };
UI.kayitlar = function (body) {
  const H = Object.keys(NOTES), L = [...S.notes].reverse(); S.okun = S.okun || {}; body.append(el('div', 'ksay', olcu(`${S.notes.length}/${H.length} kayıt bulundu`, S.notes.length / H.length * 100, 'hi')));
  if (!L.length) return body.append(el('p', 'empty', 'Henüz bir kayıt bulmadın. Masalara, kitaplıklara ve duvar yazılarına bak. Bazıları bir dövüşü başlamadan bitirir.'));
  const id = L.includes(this.ki) ? this.ki : L.find(q => !S.okun[q]) || L[0]; S.okun[id] = 1; const sol = el('div', 'kliste'), sag = el('article', 'kagit', `<small>${NOT_YER[id] || 'Vareth Vadisi'}</small><h2>${esc(NOTES[id].n)}</h2><p>${esc(NOTES[id].t)}</p>`);
  for (const q of L) sol.append(el('button', 'cl' + (q === id ? ' on' : '') + (S.okun[q] ? '' : ' yeni'), `<b>${esc(NOTES[q].n)}</b><small>${NOT_YER[q] || 'Vareth Vadisi'}</small>`, () => { this.ki = q; this.journal('kayit'); }));
  for (let i = 0; i < Math.min(3, H.length - L.length); i++) sol.append(el('span', 'cl bos', '<b>Bulunmadı</b>')); const g = el('div', 'rehber kayit'); g.append(sol, sag); body.append(g);
};
{ const j0 = UI.journal; UI.journal = function (tab = this.jt || 'gorev') {
  j0.call(this, tab); const t = $('mBody').querySelector('.jtabs'), b = $('mBody').querySelector('.jbody'); for (const x of t.children) if (x.textContent === 'Kişiler') x.textContent = 'Rehber'; $('mBox').className = tab === 'kisi' || tab === 'kayit' ? 'wide' : '';
  if (tab === 'kisi') { b.innerHTML = ''; this.rehber(b); } if (tab === 'kayit') { b.innerHTML = ''; this.kayitlar(b); }
}; }

// ---------- KAYIT YUVALARI ----------
{ const s0 = save; save = () => { if (S) S.kayitT = Date.now(); s0(); }; }
const sureYaz = s => { const d = Math.floor((s || 0) / 60); return d >= 60 ? `${Math.floor(d / 60)} sa ${d % 60} dk` : `${d} dk`; };
const zamanYaz = t => { if (!t) return ''; const d = new Date(t), b = new Date(), sa = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); return (d.toDateString() === b.toDateString() ? 'Bugün' : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })) + ' ' + sa; };
const kayitGecer = s => !!(s && typeof s === 'object' && Array.isArray(s.party) && s.party[0] && s.party[0].id === 'oyuncu' && s.party.every(m => m && m.s && (m.id === 'oyuncu' || COMPANIONS[m.id])) && BACKGROUNDS[s.bg] && s.flags && s.inv && Array.isArray(s.gear) && s.gear.every(g => g && ITEMS[g.id]) && Object.keys(s.inv).every(k => ITEMS[k]) && typeof s.name === 'string');
UI.yuvalar = function (yeni) {
  const oyunda = !!S && !!G.map && $('screen').hidden, tekrar = () => this.yuvalar(yeni), body = [1, 2, 3].map(n => {
    const s = loadSave(n), su = oyunda && n === SLOT, d = el('div', 'yuvak' + (su ? ' su' : '') + (s ? '' : ' bos')), ust = el('div', 'yust'), B = el('div', 'acts');
    if (s) {
      const yuz = el('div', 'yyuz'); for (const m of s.party.slice(0, 4)) { const c = document.createElement('canvas'); portrait(c, m.look, worn(m)); c.title = m.n; yuz.append(c); } const p = Object.keys(WORLD).find(k => { const [x, y, w, h] = WORLD[k].r; return s.pos && s.pos[0] >= x && s.pos[0] < x + w && s.pos[1] >= y && s.pos[1] < y + h; });
      ust.append(yuz, el('div', 'pinfo', `<h3>${esc(s.name)}${su ? ' <em>şu anki</em>' : ''}</h3><p class="role">${(s.flags.perde2 ? 'İkinci perde' : 'Birinci perde')}, seviye ${+s.level}, ${+s.day}. gün. ${p ? WORLD[p].n : 'Yolda'}</p><p class="role">${sureYaz(s.sure)} oynandı. ${zamanYaz(s.kayitT)}</p>`)); d.append(ust, el('div', '', olcu(`Bölge ${Object.keys(s.visited).length}/${Object.keys(WORLD).length}`, Object.keys(s.visited).length / Object.keys(WORLD).length * 100), olcu(`Kayıt ${s.notes.length}/${Object.keys(NOTES).length}`, s.notes.length / Object.keys(NOTES).length * 100)));
      if (!yeni && !su) B.append(el('button', 'btn main', 'Yükle', () => { if (oyunda) save(); this.close(); setSlot(n); if (oyunda) this.scene(); this.resume(loadSave(n)); }));
    } else { ust.append(el('div', 'pinfo', `<h3>Yuva ${n}</h3><p class="role">Boş</p>`)); d.append(ust); if (!oyunda) B.append(el('button', 'btn main', 'Yeni oyun', () => { this.close(); setSlot(n); this.create(); })); }
    if (oyunda) B.append(el('button', 'btn' + (su ? ' main' : ''), su ? 'Kaydet' : s ? 'Üstüne yaz' : 'Buraya kopyala', () => { if (C) return this.toast('Dövüşte kaydedilmez'); if (s && !su && this.yazN !== n) { this.yazN = n; return this.toast('Bu yuvadaki oyun silinecek. Onaylamak için tekrar bas.'); } this.yazN = 0; save(); if (!su) try { localStorage.setItem(slotKey(n), JSON.stringify(S)); } catch (e) { return this.toast('Kaydedilemedi: tarayıcı izin vermiyor', 'bad'); } this.toast('Kaydedildi', 'good'); tekrar(); }));
    if (s) B.append(el('button', 'btn', 'Dosyaya al', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(s)], { type: 'application/json' })); a.download = `suskun-yillar-${n}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }));
    if (!su) B.append(el('button', 'btn', 'Dosyadan yükle', () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = async () => { try { const v = JSON.parse(await i.files[0].text()); if (!kayitGecer(v)) throw 0; if (s && this.yazN !== n) { this.yazN = n; return this.toast('Bu yuva dolu. Üstüne yazmak için dosyayı tekrar seç.'); } this.yazN = 0; localStorage.setItem(slotKey(n), JSON.stringify(v)); this.toast('Kayıt alındı', 'good'); tekrar(); } catch (e) { this.toast('Bu dosya geçerli bir kayıt değil', 'bad'); } }; i.click(); }));
    if (s && !su) B.append(el('button', 'btn dim', 'Sil', () => { if (this.silN !== n) { this.silN = n; return this.toast('Geri alınamaz. Silmek için tekrar bas.'); } silSave(n); this.silN = 0; if (!oyunda) this.title(); tekrar(); })); d.append(B); return d;
  }); const w = el('div', 'yuvag'); w.append(...body); this.modal(yeni ? 'Bütün yuvalar dolu' : 'Kayıt yuvaları', [el('p', 'role', yeni ? 'Yeni oyun için bir yuvayı boşalt.' : 'Oyun gezerken kendiliğinden kaydedilir. Dosyaya alıp telefonunda açabilirsin.'), w], oyunda ? el('button', 'btn', 'Geri', () => this.menu()) : null, 'wide');
};
