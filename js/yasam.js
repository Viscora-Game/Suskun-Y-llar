'use strict';
// Yaşayan dünya: yerleşimlerde gezen insanlar, yollarda tek tük yolcu, kokan cesetler ve gömme.

// ---------- RASTGELE İNSANLAR ----------
const HALK_N = { kamp: 7, pazar: 14, cam: 9, gar: 10, rihtim: 5 }, YOLCU_N = 5;
const HALK_AD = ['Dena', 'Orlo', 'Sivra', 'Tamur', 'Petra', 'Hode', 'Lina', 'Vasko', 'Ruhi', 'Ezra', 'Marut', 'Selda', 'Kiran', 'Bado', 'Nesli', 'Osta', 'Yarin', 'Feza', 'Gorda', 'Melik', 'Tuva', 'Asel', 'Rasko', 'Zeyt'];
const HALK_IS = { kamp: ['Oduncu', 'Kuyucu', 'Aşçı', 'Bekçi', 'Terzi'], pazar: ['Pazarcı', 'Hamal', 'Alıcı', 'Göçmen', 'Tamirci', 'Kervancı'], cam: ['Bahçıvan', 'Tohumcu', 'Camcı', 'Sucu'], gar: ['Raylı', 'Yağcı', 'Kömürcü', 'Yolcu'], rihtim: ['Balıkçı', 'Tayfa', 'Ağcı'], yol: ['Yolcu', 'Hurdacı', 'Göçmen', 'Avcı'] };
{
  const ten = ['#c99873', '#a87450', '#d9ab88', '#8a5c40', '#b98662', '#e0bd9e'], sac = ['#2e2420', '#6d3322', '#17140f', '#8b8377', '#c7a25c', '#4a3626', '#d8d4cb'], ust = ['#6b5a44', '#4f6470', '#7a4a3a', '#5d6b4a', '#7d7360', '#5a4a5e', '#8a6a3c', '#46605a', '#6e6e6a'], alt = ['#3b3a36', '#2f3338', '#4a4034', '#3a3038'];
  for (let i = 0; i < 18; i++) {
    const r = k => hash(i * 7 + k, 91), se = (L, k) => L[r(k) * L.length | 0], kad = i % 2 === 1, coc = i >= 16, L = { skin: se(ten, 1), hair: se(sac, 2), coat: ust[i % ust.length], pants: se(alt, 4) };
    if (kad) { L.fem = 1; if (r(5) < 0.6) L.long = 1; else L.tail = 6; if (r(6) < 0.35) L.skirt = 1; } else if (!coc && r(5) < 0.5) L.beard = 1; if (coc) { L.small = 1; L.long = 0; L.skirt = 0; } else { if (r(7) < 0.4) L.scarf = se(['#a0523a', '#5c7a78', '#b99a5a', '#7a4a60'], 8); if (r(9) < 0.3) L.hat = se(['kep', 'hasir'], 10); if (r(11) < 0.35) L.pack = '#5f4c34'; if (r(12) < 0.25) L.shawl = se(['#8a6a7c', '#7d7a50', '#6a4a40'], 13); if (r(14) < 0.25) L.big = 1; if (r(15) < 0.25) L.old = 1; if (r(16) < 0.4) L.pockets = 1; }
    L.idle = se(['kavusuk', 'bel', 'cep', ''], 17); if (!L.idle) delete L.idle; LOOKS['yl' + i] = L;
  }
}
const HALK_SOZ = {
  kamp: ['Kuyu yine çamur verdi. İçmeden kaynat.', 'Çitin batısı gevşek. Kimse söylemek istemiyor.', 'Bugün kimse eksilmedi. İyi gün sayılır.', 'Ocağın başında yer var. Otur, ısın.'],
  pazar: ['Pul geçer, söz geçmez.', 'Sağlam bir balta gördün mü? Karşılığı bende var.', 'Kalabalık iyidir. Kalabalıkta kimse fısıldamaz.', 'Geçen hafta iki kervan geldi. Bu hafta hiç.', 'Hırsızlık yapan kapıdan döner. Bir daha giremez.'],
  cam: ['Camı silmeyi bırakırsak biber küser.', 'Tohum istersen çalılara bak. Kuşlar taşıyor.', 'Burada sesimizi alçak tutarız. Cam incedir.'],
  gar: ['Tren kalkarsa ilk vagona bineceğim.', 'Kömür az, laf çok.', 'Raylar boyunca yürü. Yolunu kaybetmezsin.', 'Gece peronda ayak sesi duyuyoruz. Bakmıyoruz.'],
  rihtim: ['Nehir bugün sakin. Ona güvenme.', 'Ağa balıktan çok ayakkabı takılıyor.', 'Sisli günde kıyıya inme. Biri türkü söylüyor.'],
  yol: ['Dur orada. Elini göreyim. ... Tamam, yolun açık olsun.', 'Yalnız yürümek zor. Kalabalık yürümek daha zor.', 'Arkamda bir şey vardı. Hâlâ var mı?', 'Karavan Pazarı\'na gidiyorum. Orada en azından ışık var.', 'Ormana girme. Orada kimse yok, sorun da bu.'],
  hep: ['Ölüyü ortada bırakma. Kokusu gece yürür.', 'Kürek taşı. Silahtan çok işe yarıyor.', 'Bir Suskun sana seslenirse cevabı düşünerek ver.', 'Koşucuyu duyarsın önce. Tırnakları taşa değer.', 'Yığın yavaştır. Kapıyı kapat, dolaş, unut.'],
  gece: ['Bu saatte dışarıda olma.', 'Uyku tutmadı. Tutanlara da imreniyorum.', 'Fısıltıyla konuş. Gece ses uzağa gider.'], yagmur: ['Yağmur sesi iyidir. Onlar da bizi duyamaz.', 'Fıçını dışarı koy. Bedava su.'],
};
const suAn = () => S.day * 24 + S.hour;
const geceMi = () => S.hour < 6 || S.hour >= 20.5;

Object.assign(G, {
  // Bir karenin çevresi yeterince boşsa insan orada durabilir: kapı ve dar geçit tıkanmaz
  acikYer(x, y) { const m = this.map; if (!m.in(x, y) || m.blocked(x, y) || ['water', 'ford'].includes(m.g[y][x])) return false; let n = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((a || b) && m.in(x + a, y + b) && !m.blocked(x + a, y + b)) n++; return n >= 6 && !m.rooms.some(r => !r.open && x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h); },
  halkKoy(x, y, yer, no, look) {
    const is = HALK_IS[yer], ad = HALK_AD[hash(no, S.day + 3) * HALK_AD.length | 0], L = LOOKS[look], n = L.small ? 'Çocuk' : `${is[hash(no, 17) * is.length | 0]} ${ad}`;
    const npc = { id: 'r' + yer + no, look, n, x, y, dlg: () => null, get say() { const T = [...HALK_SOZ[yer], ...HALK_SOZ.hep]; if (geceMi()) T.push(...HALK_SOZ.gece); if (FX.rain > 0.4) T.push(...HALK_SOZ.yagmur); return L.small ? ['Sen dışarıdan mısın?', 'Annem yabancılarla konuşma dedi. Ama sen iyi birine benziyorsun.', 'Bir Suskun\'a taş attım. Kaçtım tabii.', 'Fısıltı oyunu oynayalım mı?'] : T; } };
    const a = this.actor('npc', npc.id, x, y, { n, look, s: {} }, { npc, rast: 1, yer, hx: x, hy: y, bekle: Math.random() * 6 }); this.actors.push(a); return a;
  },
  // Günün ve saatin kalabalığını kurar. Ekrandaki insanlara dokunmaz
  halkKur() {
    if (!S || this.demo || !this.map || !WORLD.pazar) return; const m = this.map, h = this.hero(); if (!h) return; this.halkV = S.day + (geceMi() ? 'g' : 'd'); const gece = geceMi();
    this.actors = this.actors.filter(a => !a.rast || (Math.abs(a.x - h.x) < 22 && Math.abs(a.y - h.y) < 22)); const dolu = new Set(this.actors.map(a => a.ty * m.w + a.tx)), kal = {}; for (const a of this.actors) if (a.rast) kal[a.yer] = (kal[a.yer] || 0) + 1;
    let no = S.day * 100 + (gece ? 50 : 0); const uygun = (x, y) => !dolu.has(y * m.w + x) && this.acikYer(x, y), yakinda = (x, y) => Math.hypot(x - h.x, y - h.y) < 13;
    for (const id in HALK_N) {
      const W = WORLD[id], [rx, ry, rw, rh] = W.r, f = flood(m, W.at[0], W.at[1], (x, y) => m.blocked(x, y), 60, true), T = []; for (let y = ry + 1; y < ry + rh - 1; y++) for (let x = rx + 1; x < rx + rw - 1; x++) if (f.dist[y * m.w + x] >= 0 && uygun(x, y) && !yakinda(x, y)) T.push([x, y]);
      for (let i = (kal[id] || 0), n = Math.round(HALK_N[id] * (gece ? 0.35 : 1)); i < n && T.length; i++) { const [x, y] = T.splice(Math.random() * T.length | 0, 1)[0]; dolu.add(y * m.w + x); this.halkKoy(x, y, id, no++, 'yl' + ((no * 5 + i) % (gece ? 16 : 18))); }
    }
    if (gece) return; // yolcular gündüz ve yollarda; ıssız yerde en çok bir kişi
    const f = flood(m, m.start[0], m.start[1], (x, y) => m.blocked(x, y), 9999, true), yer = Object.keys(HALK_N).map(k => WORLD[k].at); let izbe = 0;
    for (let i = (kal.yol || 0), d = 0; i < YOLCU_N && d < 1500; d++) {
      const x = rnd(4, m.w - 5), y = rnd(4, m.h - 5); if (m.g[y][x] !== 'road' || f.dist[y * m.w + x] < 0 || !uygun(x, y) || yakinda(x, y) || m.placeAt(x, y)) continue; const uz = Math.min(...yer.map(p => Math.hypot(p[0] - x, p[1] - y))); if (uz > 55 && (izbe || Math.random() < 0.7)) continue;
      if (this.actors.some(a => (a.kind === 'foe' && Math.hypot(a.x - x, a.y - y) < 15) || (a.yer === 'yol' && Math.hypot(a.x - x, a.y - y) < 12))) continue; if (uz > 55) izbe++; dolu.add(y * m.w + x); this.halkKoy(x, y, 'yol', no++, 'yl' + (no * 3 % 16)); i++;
    }
  },
  halkAdim(dt) {
    const m = this.map, h = this.hero(), bl = (x, y) => m.blocked(x, y), v = S.day + (geceMi() ? 'g' : 'd'); if (v !== this.halkV) this.halkKur();
    for (const a of this.actors) {
      if (!a.rast || a.cenk > this.time || Math.abs(a.x - h.x) > 28 || Math.abs(a.y - h.y) > 28) continue; const d = Math.hypot(a.x - h.x, a.y - h.y); a.kt = (a.kt || Math.random()) - dt;
      if (a.kt <= 0) { a.kt = 0.7; const t = this.actors.find(q => q.kind === 'foe' && q.av && Math.hypot(q.x - a.x, q.y - a.y) < 8); // tehlikeden kaçar
        if (t && !a.kac) { const f = yakinFlood(a, 12); let b = null; for (const i of f.q) { const x = i % f.W, y = i / f.W | 0, e = Math.hypot(x - t.x, y - t.y); if (!b || e > b[0]) b = [e, x, y]; } if (b) { a.path = duzle(a, trace(f, b[1], b[2]), bl); a.kac = 1; a.hx = b[1]; a.hy = b[2]; if (d < 12) this.say(a, ['Kaç!', 'Geliyorlar!', 'Bu tarafa değil!'][rnd(0, 2)]); } } }
      if (d < 1.5 && !a.kac) { a.path = []; a.bekle = Math.max(a.bekle, 1.2); }
      if (a.path.length) { this.yuru(a, dt, a.kac ? 3.6 : LOOKS[a.m.look].small ? 1.6 : 1.15); continue; } if (a.walk) this.yuru(a, dt, 1); a.kac = 0; if ((a.bekle -= dt) > 0) continue; a.bekle = 3 + Math.random() * 7;
      const es = this.actors.find(q => q.rast && q !== a && !q.path.length && Math.hypot(q.x - a.x, q.y - a.y) < 2.6); // yan yana gelenler laflar
      if (es && Math.random() < 0.5) { this.face(a, es.x, es.y); this.face(es, a.x, a.y); a.bekle = es.bekle = 5 + Math.random() * 3; if (d < 9 && !this.sneak && !this.fx.some(f => f.type === 'say')) { const L = a.npc.say; this.say(a, L[rnd(0, L.length - 1)]); } continue; }
      const f = yakinFlood(a, a.yer === 'yol' ? 16 : 9); let hed = null; for (let i = 0; i < 14 && !hed; i++) { const q = f.q[rnd(0, f.q.length - 1)], x = q % f.W, y = q / f.W | 0; if ((x === a.tx && y === a.ty) || !this.acikYer(x, y) || this.at(x, y)) continue; if (a.yer === 'yol' ? m.g[y][x] !== 'road' : a.kol ? Math.hypot(x - S.koloni.yer[0], y - S.koloni.yer[1]) > 8 : m.placeAt(x, y) !== a.yer) continue; hed = [x, y]; }
      if (hed) { const p = trace(f, hed[0], hed[1]); if (p) a.path = duzle(a, p, bl); }
    }
  },
});
// Yolcular bazen bilmediğin bir yeri haritana işaretler
{ const o = G.talk; G.talk = function (a) {
  if (!a.rast) return o.call(this, a); a.path = []; a.bekle = 6; if (!a.anlatti && !LOOKS[a.m.look].small) { a.anlatti = 1; const L = Object.keys(WORLD).filter(k => !S.known[k] && k !== 'gozlem'); if (L.length && Math.random() < (a.yer === 'yol' ? 0.6 : 0.18)) { const k = L.sort((p, q) => Math.hypot(WORLD[p].at[0] - a.x, WORLD[p].at[1] - a.y) - Math.hypot(WORLD[q].at[0] - a.x, WORLD[q].at[1] - a.y))[0]; S.known[k] = 1; S.fresh.harita = 1; this.face(a, this.hero().x, this.hero().y); this.say(a, `${WORLD[k].n} diye bir yer var. Haritana çizeyim.`); UI.toast(`Haritana işlendi: ${WORLD[k].n}`, 'good'); return UI.hud(); } } o.call(this, a);
}; }
{ const o = G.refresh; G.refresh = function () { const L = this.actors.filter(a => a.rast); o.call(this); this.actors.push(...L); }; }
{ const o = G.enter; G.enter = function (...a) { const r = o.apply(this, a); this.kokuT = 0; this.halkKur(); return r; }; }

// ---------- CESETLER: KOKU VE GÖMME ----------
// Ceset altı saat sonra kokmaya başlar, bir günde en ağır hâline gelir, altı günde kurur
const koku = b => { if (!b || b.mz || b.z === undefined || !S) return 0; const y = suAn() - b.z; return y < 6 || y > 144 ? 0 : (y < 24 ? 0.3 + (y - 6) / 18 * 0.7 : y < 96 ? 1 : 1 - (y - 96) / 60) * (['dev', 'ayi', 'yarali', 'koro', 'ana'].includes(b.mon || b.hay) ? 1.8 : 1); };
const kokuTop = (x, y, r) => G.bodies.reduce((n, b) => n + (Math.hypot(b.x - x, b.y - y) < r ? koku(b) : 0), 0);
const tehlike = () => G.actors.some(a => a.kind === 'foe' && a.av && cheb(a, G.hero()) < 9);
const gomulur = b => !b.mz && (!b.items.length || b.bak);

Object.assign(G, {
  gom(b) {
    if (tehlike()) return UI.toast('Yakında düşman var'); const g = aletBul(['kurek']), L = this.bodies.filter(q => gomulur(q) && Math.hypot(q.x - b.x, q.y - b.y) < 2.3); if (!L.includes(b)) return;
    this.ugras(b.x, b.y, L.length > 1 ? `${L.length} ceset gömülüyor` : 'Gömülüyor', (g ? 3.6 : 9) + (L.length - 1) * (g ? 1.2 : 2.6), g, () => {
      const w = this.world(), top = ['grass', 'dirt', 'field', 'ash'].includes(this.map.g[b.y][b.x]); for (const q of L) { const i = w.bodies.indexOf(q); if (i >= 0) w.bodies.splice(i, 1); } const yr = L.find(q => !this.map.o[q.y][q.x]) || b; if (top) w.bodies.push({ x: yr.x, y: yr.y, mz: 1, z: suAn(), items: [] }); this.bodies = w.bodies;
      if (g) g.dur = Math.max(1, g.dur - 0.8); S.gomulu = (S.gomulu || 0) + L.length; gainXp(3 * L.length); if (L.some(q => !q.mon && !q.hay)) trustAll(1); FX.dust(b.x, b.y, 14, '#6a553c'); UI.toast(top ? (L.length > 1 ? `${L.length} ceset gömüldü. Koku kesildi.` : 'Toprağa verildi. Koku kesildi.') : 'Dışarı taşıyıp gömdün. Koku kesildi.', 'good'); UI.eyT = null; save();
    }, () => { Snd.play('hisirti'); FX.dust(b.x, b.y, 4, '#6a553c'); });
  },
  gomYakin() { const h = this.hero(); let b = null; if (!h || this.is || this.kur || this.mode !== 'explore' || tehlike()) return null; for (const q of this.bodies) if (gomulur(q)) { const d = Math.hypot(q.x - h.x, q.y - h.y); if (d < 1.6 && (!b || d < b[0])) b = [d, q]; } return b && b[1]; },
  // Leş kokusu: yakındaki canavar ve yırtıcılar kokuya yürür, uzun kalırsa yenileri gelir
  kokuAdim() {
    const h = this.hero(), m = this.map, now = suAn(), w = this.world(), sil = [];
    for (const b of w.bodies) { if (b.z === undefined) b.z = now; else if (!b.mz && now - b.z > (b.items.length ? 30 : 9) && yerlesimMi(b.x, b.y) && Math.hypot(b.x - h.x, b.y - h.y) > 14) sil.push(b); } for (const b of sil) w.bodies.splice(w.bodies.indexOf(b), 1); // yerleşimin ölüsünü yerleşimliler kaldırır
    if (S.mod !== 'serbest') return; const L = this.bodies.filter(b => Math.hypot(b.x - h.x, b.y - h.y) < 32 && koku(b) > 0.05 && !yerlesimMi(b.x, b.y)); if (!L.length) { S.kk = 0; return; }
    if (!S.kokuB) { S.kokuB = 1; UI.toast('Cesetler kokmaya başladı. Gömmezsen koku yaratıkları çeker.', 'bad'); codex('leskoku'); }
    for (const a of this.actors) {
      if (a.kind !== 'foe' || a.koku || a.av || a.surude || a.type === 'geyik' || !canliMi(a) || !this.active(a) || this.isPassive(a) || cheb(a, h) > 29) continue; const b = L.filter(q => Math.hypot(q.x - a.x, q.y - a.y) < 24).sort((p, q) => koku(q) / (3 + Math.hypot(q.x - a.x, q.y - a.y)) - koku(p) / (3 + Math.hypot(p.x - a.x, p.y - a.y)))[0]; if (!b || Math.random() > 0.14 * koku(b)) continue; this.kokuyaYuru(a, b);
    }
    if (!S.kk) S.kk = now + 3; if (now < S.kk || this.suru || yerlesimMi(h.tx, h.ty)) return; const top = L.reduce((n, b) => n + koku(b), 0); if (top < 0.5) return; S.kk = now + clamp(9 - top, 4, 8) / (geceMi() ? 1.6 : 1); if (this.actors.filter(a => a.kokulu).length >= 6) return; this.kokuDogur(L[rnd(0, L.length - 1)], top);
  },
  kokuyaYuru(a, b) { const f = yakinFlood(a, 42); for (const [i, j] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1]]) { const x = b.x + i, y = b.y + j; if (!this.map.in(x, y) || this.map.blocked(x, y) || !(f.dist[y * f.W + x] >= 0)) continue; const p = trace(f, x, y); a.koku = 1; a.sleep = 0; a.iz = null; a.hx = x; a.hy = y; a.wander = 8; if (p) a.path = duzle(a, p, (X, Y) => this.map.blocked(X, Y)); return true; } return false; },
  kokuDogur(b, top) {
    const m = this.map, h = this.hero(), f = flood(m, b.x, b.y, (x, y) => m.blocked(x, y), 34, true), T = f.q.map(i => [i % f.W, i / f.W | 0]).filter(([x, y]) => f.dist[y * f.W + x] > 15 && Math.hypot(x - h.x, y - h.y) > 14 && !this.vis[y * m.w + x] && !yerlesimMi(x, y) && !m.rooms.some(r => !r.open && x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h)); if (!T.length) return;
    const [x, y] = T[rnd(0, T.length - 1)], kurt = Math.random() < 0.25 && !b.mon, n = 1 + (top > 2) + (top > 5), id = 'koku' + S.day + '_' + (this.kno = (this.kno || 0) + 1), t = Math.min(2, S.day / 8 | 0); let k = 0;
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) { if (k >= n) break; if (!m.in(x + i, y + j) || m.blocked(x + i, y + j)) continue; const ty = kurt ? 'kurt' : ['suskun', 'suskun', 'suskun', 'kosucu', ...(S.day > 5 ? ['cigirtkan', 'tukuren'] : [])][rnd(0, S.day > 5 ? 5 : 3)], a = this.actor('foe', id + k, x + i, y + j, this.foeStats(FOES[ty], { t }), { type: ty, foe: FOES[ty], g: id, t, hx: x + i, hy: y + j, kokulu: 1 }); this.actors.push(a); this.kokuyaYuru(a, b); k++; }
    if (k) { Snd.play('uyan'); if (now_(this, 'kokuU', 60)) UI.toast('Leş kokusu bir şeyleri buraya çekti', 'bad'); }
  },
});
const now_ = (o, k, s) => { if (o.time - (o[k] === undefined ? -1e9 : o[k]) < s) return false; o[k] = o.time; return true; };
Object.assign(CODEX, { leskoku: { g: 'Hayatta kalma', n: 'Leş kokusu', t: 'Ortada kalan her ceset altı saat sonra kokmaya başlar. Koku yakındaki Suskunları ve kurtları kendine çeker, uzun kalırsa uzaktan yenileri gelir. Kampının yakınındaysa gelecek sürü de büyür.\n\nCesedin yanında durup göm. Kürekle birkaç saniye, elle çok daha uzun sürer. Yan yana yatanlar tek mezara girer, o yüzden önce bir araya düşenlerden başla.\n\nAltı gün sonra geriye koku kalmaz. Yerleşimlerde ölüyü yerleşimliler kaldırır.\n\nKokuyu tuzak olarak da kullanabilirsin: gelenler cesede bakar, sana değil.' } });
{ const o = G.update; G.update = function (dt) {
  if (this.mode === 'combat') for (const a of this.actors) if (a.rast) a.path = []; o.call(this, dt); if (!S || !this.map || this.demo || this.mode !== 'explore' || UI.paused() || !this.hero()) return; this.halkAdim(dt); if ((this.kokuT = (this.kokuT || 0) - dt) <= 0) { this.kokuT = 2; this.kokuAdim(); }
}; }
{ const o = G.suruBasla; G.suruBasla = function () { o.call(this); const s = this.suru; if (!s) return; const n = Math.min(5, Math.floor(kokuTop(s.x, s.y, 16) / 2)); if (!n) return; s.top += n; s.bek.push({ t: 10, a: Math.random() * T2, n: Math.min(3, n) }); if (n > 3) s.bek.push({ t: 24, a: Math.random() * T2, n: n - 3 }); setTimeout(() => UI.toast('Gömülmemiş cesetler sürüyü büyüttü', 'bad'), 2500); }; }
{ const o = G.yakin; G.yakin = function () { const w = o.call(this), b = this.gomYakin(); if (!b) return w; const d = Math.hypot(b.x - this.hero().x, b.y - this.hero().y) * 0.3 + 0.35; return w && w.d <= d ? w : { d, n: 'Cesedi göm', f: () => this.gom(b) }; }; }
{ const o = G.tap; G.tap = function (x, y, a, tam) {
  if (a && a.rast) { a.path = []; a.bekle = 8; } if (this.mode === 'explore' && !UI.paused() && !this.atis && !this.kur && (!a || a === this.hero()) && !this.bodies.some(b => b.x === x && b.y === y && b.items.length && !b.bak)) { const b = this.bodies.find(b => b.x === x && b.y === y && gomulur(b) && !b.items.length); if (b && !tehlike()) { this.hedef = null; this.is = null; if (this.walkTo(x, y, true, () => this.gom(b))) return; } } return o.call(this, x, y, a, tam);
}; }
{ const o = UI.loot; UI.loot = function (n, L) { const b = S && G.bodies.find(b => b.items === L); if (b) b.bak = 1; return o.call(this, n, L); }; }
// Mezar tümseği, sinekler ve leşin üstündeki ağır hava
const mezarK = v => bakeBody('MZ' + v, () => { // toprak tümsek, sopalardan haç
  const B = Body; B.begin(0.5 + v * 0.35); const T = C3('#6f5539'), K = C3('#543f2a'), O = C3('#8d6c45'); B.ell([0, 0, 0.6], B.AX, [12, 6.4, 4], T, 1); for (let i = 0; i < 26; i++) { const q = hash(i, v) * T2, r = 0.4 + hash(i, v + 3) * 0.62; B.ball([Math.cos(q) * 12 * r, Math.sin(q) * 6.4 * r, 4 * Math.sqrt(Math.max(0, 1 - r * r))], 0.9 + hash(i, v + 5) * 1.1, i % 3 ? T : K, 0.85 + hash(i, v + 7) * 0.35); }
  B.limb([-9, 0, 1], [-9.6, 0.6, 18], 1.1, 0.9, O, 1); B.limb([-9.3, -5, 12.6], [-9.3, 5, 13.6], 0.95, 0.85, O, 1.08); B.ball([-9.2, 0.2, 13], 1.5, C3('#b7a27a'), 1);
}, { sh: 13 });
{ const o = drawCorpse; drawCorpse = (c, X, Y, b, k) => {
  if (b.mz) return Pix.put(c, mezarK(hash(b.x, b.y, 8) * 4 | 0), X, Y, false, k); if (!b.yalniz) o(c, X, Y, b, k); const q = koku(b); if (!q || k < 0.25) return; const t = G.time, s = b.x * 7 + b.y * 3, P = v => Math.round(v / PS) * PS; c.save();
  for (let i = 0; i < 10 + q * 9; i++) { const u = (t * (0.14 + hash(s, i) * 0.1) + hash(i, s)) % 1, z = u < 0.5 ? 2 : 1; c.globalAlpha = Math.sin(u * Math.PI) * 0.75 * Math.min(1, k); c.fillStyle = i % 3 ? '#b9c765' : '#e2e8a0'; c.fillRect(P(X + (hash(i, 7) - 0.5) * 34 + Math.sin(t * 1.1 + i) * 4), P(Y - 4 - u * 44), PS * z, PS * z); }
  c.globalAlpha = 1; for (let i = 0; i < 4 + q * 4; i++) { const a = t * (2.1 + i * 0.37) + i * 2.4 + s, x = P(X + Math.cos(a) * (9 + i * 2)), y = P(Y - 14 + Math.sin(a * 1.7) * 11); c.fillStyle = '#0c0b08'; c.fillRect(x, y, PS * 2, PS * 2); c.fillStyle = '#e8e5d4'; c.fillRect(x + (Math.sin(t * 40 + i) > 0 ? -PS : PS * 2), y - PS, PS, PS); } c.restore();
}; }
