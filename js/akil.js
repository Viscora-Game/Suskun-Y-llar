'use strict';
// İnsanların aklı: Suskun gelince silaha sarılırlar, birbirine sırt verirler. Sana düşman olan bile önce Suskun'a döner.

const HALK_SILAH = { kamp: ['balta', 'mizrak', 'nacak', 'yay'], pazar: ['pala', 'sopa', 'levye', 'tabanca'], cam: ['orak', 'mizrak', 'yay'], gar: ['levye', 'kurek', 'zincir', 'altipatlar'], rihtim: ['zipkin', 'mizrak', 'pala'], yol: ['sopa', 'bicak', 'yay', 'levye'], hep: ['levye', 'pala', 'balta'] };
const PANO_YER = { kamp: 'ocak', pazar: 'pazar', cam: 'cam', gar: 'ray' };
const BAGIR = { basla: ['Suskun! Silahlara!', 'Sırt sırta verin!', 'Geri çekilme, vur!', 'Kapıyı tutun!'], hasim: ['Seninle sonra konuşuruz. Önce şunlar!', 'Bana değil, ona vur!', 'Silahını bana çevirme, arkana bak!'], bit: ['Geçti. Herkes sağ mı?', 'Bugün de bizim olsun.', 'Kapatın gözlerini. Gömelim.'], hasimBit: ['Bugünlük ödeştik. Yoluna git.', 'İyi vurdun. Yarın yine düşmanız.'] };
const sec = L => L[Math.random() * L.length | 0];
const cocuk = a => !!(LOOKS[a.m.look] && LOOKS[a.m.look].small);
// Köylülerin üçte ikisi dövüşür, kalanı kaçar. Bekçiler hep dövüşür
const yurekli = a => a.kind === 'foe' || a.nob || !a.rast || (!cocuk(a) && hash(a.id.length * 7 + a.id.charCodeAt(a.id.length - 1), 61) < 0.66);
const insan = a => a.kind === 'npc' || (insanMi(a) && !a.m.echo);
function donat(a) {
  if (a.kind !== 'npc' || a.m.max) return; const L = HALK_SILAH[a.yer] || HALK_SILAH.hep, id = L[hash(a.id.charCodeAt(a.id.length - 1), a.id.length + 5) * L.length | 0], s = { str: 5, agi: 4, per: 5, cha: 3 };
  a.m.s = s; a.m.max = a.m.hp = a.nob ? 46 : a.rast ? 30 : 48; a.m.silah = ITEMS[id] && ITEMS[id].type === 'weapon' ? newGear(id) : newGear('levye'); if (a.m.silah.mag !== undefined) a.m.silah.mag = ITEMS[a.m.silah.id].mag; if (a.nob) a.m.weapon = a.m.silah;
}
const kusan = (a, ac) => { if (a.kind !== 'npc') return; donat(a); a.m.weapon = ac || a.nob ? a.m.silah : null; };

Object.assign(G, {
  // Yakındaki kişi Suskunla dövüşebilir mi
  savasir(a) { return insan(a) && this.active(a) && !a.bitkin && !cocuk(a); },
  akilAn(dt) {
    const h = this.hero(); if (!h) return; const P = [], M = []; for (const a of this.actors) { if (Math.abs(a.x - h.x) > 19 || Math.abs(a.y - h.y) > 19) { a.ht = null; continue; } if (a.kind === 'npc' || a.kind === 'foe') { if (insan(a)) { if (this.savasir(a)) P.push(a); if (a.bitkin && (a.bitkin -= dt) <= 0) { a.bitkin = 0; a.m.hp = a.m.max * 0.5; } } else if (a.kind === 'foe' && a.type !== 'geyik' && canliMi(a) && this.active(a) && !this.isPassive(a)) M.push(a); } }
    if ((this.akT = (this.akT || 0) - dt) <= 0) {
      this.akT = 0.3; const bl = (x, y) => this.map.blocked(x, y);
      for (const m of M) { // Suskun en yakın insanın sesine döner
        if (m.ht && (!this.actors.includes(m.ht) || m.ht.bitkin || uzak(m, m.ht) > 11)) { m.ht = null; m.sus = Math.min(m.sus || 0, 0.7); } if (m.sleep || m.yorgun > 0) continue;
        let b = null; for (const p of P) { const d = uzak(m, p); if (d < (m.av || m.ht ? 9 : 5.5) && (!b || d < b[0]) && arasiAcik(m, p)) b = [d, p]; } if (b && (!m.av || m.ht || b[0] + 0.5 < uzak(m, h))) { m.ht = b[1]; m.av = 1; m.sus = 1.1; m.alert = 1; }
      }
      for (const p of P) {
        const uz = p.cenk > this.time ? 10 : 8; let b = null; for (const m of M) { if (m.sleep || m.m.hp <= 0) continue; const d = uzak(p, m); if (d < (m.av ? uz : 5) && (!b || d < b[0]) && los(this.map, p.tx, p.ty, m.tx, m.ty)) b = [d, m]; }
        if (b && !yurekli(p)) continue;
        if (b) {
          if (!(p.cenk > this.time)) { p.ev = [p.tx, p.ty]; kusan(p, 1); Snd.play('fark'); if (now_(this, 'bagT', 5)) this.say(p, sec(p.kind === 'foe' ? BAGIR.hasim : BAGIR.basla)); p.biz = 0; }
          p.cenk = this.time + 2.5; p.hed = b[1]; if (uzak(p, h) < 11) p.biz = 1; if (p.kind === 'foe') { p.av = 0; p.sus = 0; p.iz = null; } p.kac = 0;
          const w = wpn(p), t = p.hed; if (b[0] > erim(w) - 0.2) { const evden = p.rast || p.kind === 'foe' ? 14 : 7; if (Math.hypot(t.tx - p.ev[0], t.ty - p.ev[1]) < evden) { const q = b[0] < 3 && duzYol(p.x, p.y, t.x, t.y, bl) ? [{ x: t.x, y: t.y }] : trace(flood(this.map, p.tx, p.ty, bl, 13, true), t.tx, t.ty); if (q && q.length) p.path = q.length > 1 ? duzle(p, q, bl) : q; } } else p.path = [];
        } else if (p.hed) p.hed = null;
        if (p.ev && !(p.cenk > this.time)) this.cenkBit(p, bl);
      }
    }
    for (const p of P) if (p.cenk > this.time) {
      p.vb = (p.vb || 0) - dt; if (p.vur) { p.vur.t -= dt; if (p.vur.t <= 0) { const v = p.vur; p.vur = null; this.indir(p, v); } } const t = p.hed; p.hazir = 1; if (p.path.length) this.yuru(p, dt, 3.1); else if (p.walk) this.yuru(p, dt, 1); if (!t || t.m.hp <= 0 || !this.actors.includes(t)) { p.hed = null; continue; }
      const w = wpn(p), d = uzak(p, t); if (d > erim(w) || p.vb > 0 || !(w.melee ? arasiAcik(p, t) : los(this.map, p.tx, p.ty, t.tx, t.ty))) continue; if (!w.melee && p.m.weapon.mag <= 0) { p.m.weapon.mag = w.mag; p.vb = 2.2; this.animate(p, 'reload', 1); continue; }
      p.path = []; this.face(p, t.x, t.y); p.vb = 0.75 + w.ap * 0.36; p.vur = { t: 0.22, w, h: t, z: 0.75 }; this.animate(p, 'atk', 0.5); if (w.melee) Snd.play('swing');
    } else if (p.hazir) p.hazir = 0;
  },
  // Tehlike geçti: silah kınına, düşman bugünlük yoluna
  cenkBit(p, bl) {
    const ev = p.ev; p.ev = null; p.hed = p.vur = null; kusan(p, 0); if (p.m.max) p.m.hp = Math.min(p.m.max, p.m.hp + p.m.max * 0.3); const q = trace(yakinFlood(p, 20), ev[0], ev[1]); if (q && q.length) p.path = duzle(p, q, bl); if (p.kind === 'npc' && !p.rast) p.don = 1;
    if (p.kind === 'foe' && p.biz && !this.map.onWin[p.g] && !this.isPassive(p)) { this.baris(p.g, 5); S.baris[p.g] = S.day - 2 || -1; this.say(p, sec(BAGIR.hasimBit)); UI.toast('Ortak düşman bitti. Bugün sana dokunmayacaklar.', 'good'); }
    else if (p.kind === 'npc' && p.biz && now_(this, 'bitT', 20)) { this.say(p, sec(BAGIR.bit)); const T = PANO_YER[p.yer]; if (T) itibar(T, 2); }
  },
  npcYara(p, d) {
    donat(p); p.m.hp -= d; p.hurt = 1; p.canT = 4; this.text(p, '-' + d, '#e8a070'); FX.blood(p, 0.2, 0.2, 7, false); Snd.play('hit'); if (p.m.hp > 0) return;
    if (p.kind === 'foe') { p.sonVuran = { kind: 'sus' }; p.m.hp = 0; die(p); return; } if (!p.rast) { p.m.hp = 1; p.bitkin = 22; p.path = []; p.cenk = 0; p.ev = null; this.text(p, 'Çöktü', '#ffcf5a'); return; }
    die(p); if (uzak(p, this.hero()) < 14) UI.toast(`${p.m.n} öldü`, 'bad');
  },
});
{ const o = G.yaraAl; G.yaraAl = function (p, d, kan) { return p.kind === 'party' ? o.call(this, p, d, kan) : this.npcYara(p, d); }; }
{ const o = G.isPassive; G.isPassive = function (a) { return (insanMi(a) && a.cenk > this.time) || o.call(this, a); }; }
// Kovalayan insan yetişti ama ortalıkta Suskun var: kavga ertelenir
{ const o = G.temas; G.temas = function (a) {
  if (insanMi(a) && S.mod === 'serbest' && !a.foe.boss && this.actors.some(m => m.kind === 'foe' && !m.sleep && m.type !== 'geyik' && canliMi(m) && this.active(m) && !this.isPassive(m) && uzak(m, a) < (m.av ? 11 : 6))) { for (const b of this.actors) if (b.kind === 'foe' && b.g === a.g) { b.av = 0; b.sus = 0; b.path = []; b.yorgun = 1.2; } if (now_(this, 'ertT', 6)) this.say(a, sec(BAGIR.hasim)); this.akT = 0; return; }
  return o.call(this, a);
}; }
{ const o = G.update; G.update = function (dt) { o.call(this, dt); if (!S || S.mod !== 'serbest' || !this.map || this.demo || this.mode !== 'explore' || UI.paused()) return; this.akilAn(FX.freeze > 0 ? dt * 0.12 : dt); for (const a of this.actors) if (a.don) { if (a.path.length || a.walk) this.yuru(a, dt, 1.6); else { a.don = 0; a.tx = a.npc.x; a.ty = a.npc.y; a.x = a.tx; a.y = a.ty; } } }; }

// ---------- SIRA TABANLI DÖVÜŞE KATILANLAR ----------
const suskunMu = a => a.m.monster || a.m.echo || a.m.hayvan;
function konukBul(foes) {
  const h = G.hero(), sus = foes.some(suskunMu); if (S.flags.finalSavas && !S.flags.son) return []; const L = G.actors.filter(a => !foes.includes(a) && insan(a) && G.active(a) && !a.bitkin && !cocuk(a) && Math.hypot(a.x - h.x, a.y - h.y) < 9.5 && yurekli(a) && (sus ? a.kind === 'npc' || (!G.map.onWin[a.g] && !a.foe.boss) : a.nob)).sort((a, b) => uzak(a, h) - uzak(b, h)).slice(0, 3);
  for (const a of L) { kusan(a, 1); a.dusmandi = a.kind === 'foe' && !G.isPassive(a); a.av = 0; } return L;
}
function ortakSes(L) { const d = L.some(a => a.dusmandi); G.say(L[0], sec(d ? BAGIR.hasim : BAGIR.basla)); log(d ? 'Düşmanın olan insanlar da Suskunlara karşı silah çekti.' : `${L.map(a => a.m.n).join(', ')} yanında dövüşüyor.`); }
// İnsanlarla dövüşürken Suskunlar gelirse kavga biter, herkes onlara döner
async function ortakDusman(yeni) {
  const I = C.units.filter(u => u.side === 'foe' && u.kind === 'foe' && able(u) && !suskunMu(u) && !yeni.includes(u)); if (!yeni.length || !I.length) return;
  if (I.some(u => u.foe.boss || G.map.onWin[u.g])) { for (const u of yeni) u.side = 'sus'; UI.banner('Üç taraf'); log('Suskunlar kimseyi ayırmıyor. Onlar da saldırıyor, onlara da saldırılıyor.'); return sleep(900); }
  for (const u of I) { u.side = 'party'; u.konuk = true; u.dusmandi = 1; } UI.banner('Ortak düşman'); G.say(I[0], sec(BAGIR.hasim)); log('İnsanlar silahını senden çevirdi. Önce Suskunlar.'); await sleep(1300);
}
function konukBit(L) {
  const G_ = new Set(); for (const u of L) if (u.konuk) { u.konuk = false; u.side = null; if (u.gone) continue; if (u.kind === 'npc') kusan(u, 0); else if (u.dusmandi) G_.add(u.g); u.dusmandi = 0; }
  for (const g of G_) { G.baris(g, 0); S.baris[g] = S.day - 2 || -1; } if (G_.size) UI.toast('Bugünlük ödeştiniz. Bu grup yarına kadar sana dokunmaz.', 'good');
}
// ---------- BEKÇİLER ----------
{ const o = G.halkKoy; G.halkKoy = function (x, y, yer, no, look) { const a = o.call(this, x, y, yer, no, look), n = this.actors.filter(q => q.nob && q.yer === yer).length; if (yer !== 'yol' && n < 3 && !cocuk(a)) { a.nob = 1; a.m.n = a.npc.n = 'Bekçi ' + HALK_AD[hash(no, 23) * HALK_AD.length | 0]; donat(a); } return a; }; }

// ---------- YAŞAM ALANLARI ----------
// Suskunlar insanların dibinde yuva tutmaz: yakına düşenler harita kurulurken uzaklaştırılır
{ const o = MAPS.dunya; MAPS.dunya = function () {
  const m = o.call(this), bl = (x, y) => m.blocked(x, y), I = [...m.npcs.map(n => [n.x, n.y]), ...m.foes.filter(f => { const d = FOES[f.type]; return !d.monster && !d.echo && !d.hayvan; }).map(f => [f.x, f.y])], yak = (x, y) => I.reduce((b, p) => Math.min(b, Math.hypot(p[0] - x, p[1] - y)), 99), dolu = new Set(m.foes.map(f => f.y * m.w + f.x));
  for (const f of m.foes) { const d = FOES[f.type]; if (!d.monster || d.boss || f.dlg || f.passive || ['arabalik', 'ahir'].includes(f.g)) continue; const p = m.placeAt(f.x, f.y), guv = p && WORLD[p].safe; if (yak(f.x, f.y) >= 11 && !guv) continue;
    const q = flood(m, f.x, f.y, bl, 34, true); let b = null; for (const i of q.q) { const x = i % q.W, y = i / q.W | 0; if (dolu.has(i)) continue; const pp = m.placeAt(x, y); if (pp && WORLD[pp].safe) continue; const y_ = yak(x, y), s = Math.min(y_, 13) * 3 - q.dist[i] * 0.5; if (!b || s > b[0]) b = [s, x, y, i]; }
    if (b && yak(b[1], b[2]) > yak(f.x, f.y)) { dolu.add(b[3]); f.x = b[1]; f.y = b[2]; } }
  // Dinleyenler tuttuklarını ağıla kapatır
  const K = m.foes.filter(f => f.g === 'kutsal' && FOES[f.type].monster); if (K.length) { const cx = Math.min(...K.map(f => f.x)), ex = Math.max(...K.map(f => f.x)); for (const f of K) for (const [a, b] of [[-2, -1], [-2, 0], [-2, 1], [2, -1], [2, 0], [2, 1], [-1, -2], [0, -2], [1, -2]]) { const x = f.x + a, y = f.y + b; if (m.in(x, y) && !m.o[y][x] && !m.blocked(x, y) && !I.some(p => p[0] === x && p[1] === y) && !dolu.has(y * m.w + x) && ['grass', 'dirt', 'ash', 'field'].includes(m.g[y][x])) m.put(x, y, 'fence', { r: a ? 0 : 1 }); } }
  return m;
}; }
Object.assign(CODEX, { ortak: { g: 'Hayatta kalma', n: 'Ortak düşman', t: 'Suskun, kimin kiminle kavgalı olduğuna bakmaz. Bunu herkes bilir.\n\nYerleşimlerde bekçiler nöbet tutar. Bir Suskun yaklaşırsa silahı olan herkes ona döner, çocuklar ve korkanlar kaçar. Yanlarında dövüşürsen seni unutmazlar.\n\nYağmacılar ve erler için de böyledir: üstünüze Suskun gelirse silahlarını senden çevirirler. İş bitince o gün sana dokunmazlar, ertesi gün eski düşmanlık sürer.' } });
