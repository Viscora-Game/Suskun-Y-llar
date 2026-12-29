'use strict';
// Hayatta kalma modu: serbest başlangıç, dünya ayarları, yol gösteren hedefler ve kampa inen sürüler.

const BASLA = {
  ciftlik: { n: 'Eski Çiftlik', d: 'Nehir, orman ve tarla yan yana. Suskunu az.', at: () => WORLD.ciftlik.at, z: 'Kolay' }, karaagac: { n: 'Karaağaç Sokağı', d: 'Dolu evler, bakkal, geniş boş arazi.', at: () => WORLD.karaagac.at, z: 'Orta' },
  bag: { n: 'Bağ Evleri', d: 'Kuyu, asmalar, sakin bir yamaç.', at: () => WORLD.bag.at, z: 'Kolay' }, liman: { n: 'Liman Mahallesi', d: 'Depolar ağzına kadar dolu. Sokaklar da.', at: () => WORLD.liman.at, z: 'Zor' },
  sehir: { n: 'Vareth Şehri', d: 'En iyi ganimet, en kalabalık sokaklar.', at: () => WORLD.sehir.at, z: 'Çok zor' }, rast: { n: 'Rastgele', d: 'Nerede uyanacağın belli olmaz.', at: () => { const K = ['ciftlik', 'karaagac', 'bag', 'liman', 'sazlik', 'karaagac']; return WORLD[K[rnd(0, 5)]].at; }, z: '?' },
};
const AY0 = { yog: 1, gan: 1, bas: 5 };

// ---------- YENİ OYUN ----------
{ const eski = UI.create, bas = UI.begin; Object.assign(UI, {
  create() {
    const w = el('div', 'cbox mod', '<h2>Nasıl yaşayacaksın?</h2>'), g = el('div', 'bgs modl'), k = (m, n, d, i) => { const c = el('button', 'bg', `<b>${n}</b><span>${d}</span>`, () => { this.mod = m; m === 'serbest' ? this.dunyaAyar() : eski.call(this); }), b = el('i', 'bgi'); for (const q of i) b.append(iconCanvas(q)); c.append(b); g.append(c); };
    k('serbest', 'Hayatta Kal', 'Ağaç kes, kamp kur, yağmala, tarlanı ek. Belirli gecelerde sürü iner. Görev yok, son yok. Vadinin insanları ve hikâyesi yine orada, ister uğra ister uğrama.', ['balta', 'odun', 'konserve']); k('hikaye', 'Hikâye', 'Son Ocak\'ın kuyusu kurudu. Yoldaşlar, kararlar ve iki perdelik bir yol. Kamp kurma ve yağma burada da açık.', ['tufek', 'plaka1', 'ot']);
    const a = el('div', 'acts'); a.append(el('button', 'btn', 'Geri', () => this.title())); w.append(g, a); this.screen('create', w);
  },
  dunyaAyar() {
    const A = this.ay = this.ay || { ...AY0 }, w = el('div', 'cbox mod', '<h2>Nerede uyanacaksın?</h2>'), g = el('div', 'bgs yerl'); this.yer = this.yer || 'ciftlik';
    for (const k in BASLA) { const B = BASLA[k]; g.append(el('button', 'bg' + (this.yer === k ? ' on' : ''), `<b>${B.n}</b><span>${B.d}</span><small>${B.z}</small>`, () => { this.yer = k; this.dunyaAyar(); })); }
    const s = el('div', 'ayl'), sec = (n, k, o) => { const d = el('div', 'ayar', `<b>${n}</b>`), q = el('div', 'secim'); for (const [t, v] of o) q.append(el('button', 'btn' + (A[k] === v ? ' on' : ''), t, () => { A[k] = v; this.dunyaAyar(); })); d.append(q); s.append(d); };
    sec('Suskun kalabalığı', 'yog', [['Seyrek', 0.5], ['Normal', 1], ['Kalabalık', 2]]); sec('Ganimet', 'gan', [['Kıt', 0.6], ['Normal', 1], ['Bol', 1.6]]); sec('Sürü baskını', 'bas', [['Kapalı', 0], ['3 günde bir', 3], ['5 günde bir', 5], ['7 günde bir', 7]]);
    const a = el('div', 'acts'); a.append(el('button', 'btn', 'Geri', () => this.create()), el('button', 'btn main', 'Devam', () => eski.call(this))); w.append(g, s, a); this.screen('create', w);
  },
  begin(name, bg, s) {
    if (this.mod !== 'serbest') return bas.call(this, name, bg, s); this.leaveScene(); S = newState(name, bg, s); S.mod = 'serbest'; S.ay = { ...AY0, ...this.ay }; S.tohum_ = rnd(1, 9999); S.hunger = 15; for (const [k, q] of [['su', 1], ['bez', 2]]) give(k, q); const at = BASLA[this.yer || 'ciftlik'].at(); G.enter('dunya', [...at]);
    this.modal('İlk gün', [el('p', 'read', 'Sabah. Rüzgâr var, ses yok. Çantanda iki konserve, bir şişe su. Kimse seni aramıyor.'), el('div', 'ilk', '<p><b>Topla.</b> Ağacın, kayanın, çalının yanında dur ve ekrandaki düğmeye bas.</p><p><b>Kur.</b> Çekiç simgesiyle <kbd>V</kbd> ateş, çadır, sandık, duvar kurarsın.</p><p><b>Yağmala.</b> Evlerdeki her dolap açılır. Sessiz yürü, gizlen.</p><p><b>Dövüş.</b> Dünya durmaz. Düşmana dokun ya da <kbd>Boşluk</kbd> ile vur, <kbd>F</kbd> ile it, nefesin bitince geri çekil. Arkasından gelirsen çok daha ağır vurursun.</p><p><b>Hazırlan.</b> ' + (S.ay.bas ? `Her ${S.ay.bas} günde bir gece, saat 22.00\'de bir sürü iner.` : 'Baskınlar kapalı. Yine de geceleri dikkat et.') + '</p>')], el('button', 'btn main', 'Uyan', () => this.close()), 'small');
  },
}); }

// ---------- DÜNYA AYARLARI ----------
const ayar_ = k => S && S.ay ? S.ay[k] : AY0[k];
{ const o = G.dusmanKoy; G.dusmanKoy = function (f, i) {
  const y = S.mod === 'serbest' && f.re && !f.dlg ? ayar_('yog') : 1; if (y < 1 && hash(i, S.tohum_ || 1, 60) > y) return; o.call(this, f, i); if (y <= 1 || String(i).includes('b') || this.world().dead[i + 'b']) return;
  for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1]]) if (!this.map.blocked(f.x + a, f.y + b)) { this.actors.push(this.actor('foe', 'f' + i + 'b', f.x + a, f.y + b, this.foeStats(FOES[f.type], f), { ...f, key: i + 'b', hx: f.x + a, hy: f.y + b, foe: FOES[f.type] })); break; }
}; }
{ const o = G.dogur; G.dogur = function () { const w = this.world(); for (const k in w.dead) if (k.endsWith('b') && S.day - w.dead[k] >= 5) delete w.dead[k]; o.call(this); }; }
{ const o = ganimet; ganimet = (tab, n = 2, t = 0, s = 28) => { const g = S && S.mod === 'serbest' ? ayar_('gan') : 1, q = n * g, m = Math.floor(q) + (Math.random() < q % 1 ? 1 : 0); return o(tab, m, t, s * Math.min(1.4, g)); }; }

// ---------- HEDEF SATIRI ----------
// Yeni oyuncuya sırayla yol gösterir, sonra gün ve sürü sayacına döner
function hedef() {
  const Y = k => S.yapi.some(e => k.includes(e.k)), v = (k, n) => `${ITEMS[k].n} ${Math.min(n, S.inv[k] || 0)}/${n}`; let t = '';
  if (!Y(['ates'])) t = has('tas', 4) && has('odun', 3) ? 'Ateşini kur: çekiç simgesi (V)' : `Ateş için topla: ${v('tas', 4)}, ${v('odun', 3)}`; else if (!aletBul(KESIM.agac)) t = 'Nacak yap: çantada "Elde üret" (3 taş, 2 kereste, 1 bez)'; else if (!Y(['cadir', 'yatak'])) t = 'Bir barınak kur: çadır ya da yatak'; else if (!Y(['sandik'])) t = 'Sandık kur, ganimetini kampta tut'; else if (!Y(['fici', 'tarla'])) t = 'Kendi suyunu ve yemeğini üret: fıçı ya da tarla'; else { const s = kampSev(...(S.ev || [0, 0])); if (s.n < 5) t = 'Kampının çevresini duvar ve kazıkla kapat'; }
  const b = surudenKalan(); return `${S.day}. gün, ${String(Math.floor(S.hour)).padStart(2, '0')}.00${b === null ? '' : b < 24 ? `. Sürü ${Math.max(1, Math.ceil(b))} saat sonra` : `. Sürüye ${Math.ceil(b / 24)} gün`}${t ? '\n' + t : ''}`;
}

// ---------- SÜRÜ ----------
function surudenKalan() { const n = S.ay ? S.ay.bas : 0; if (!n || S.mod !== 'serbest') return null; let g = Math.max(n, Math.ceil(S.day / n) * n); if ((S.surdu || 0) >= g || (S.day === g && S.hour >= 23.9)) g += n; const k = (g - S.day) * 24 + 22 - S.hour; return k < 0 ? 0 : k; }
Object.assign(G, {
  suruBasla() {
    const n = S.ay.bas, h = this.hero(); S.surdu = Math.max(n, Math.ceil(S.day / n) * n); S.surN = (S.surN || 0) + 1; const no = S.surN, uzak = S.ev && Math.hypot(S.ev[0] - h.x, S.ev[1] - h.y) > 40;
    if (yerlesimMi(h.tx, h.ty)) { if (S.ev) this.uzakSuru(no); return UI.toast('Sürü yerleşimin duvarlarında dağıldı', 'good'); } if (uzak) this.uzakSuru(no);
    const [X, Y] = S.ev && !uzak ? S.ev : [h.tx, h.ty], top = Math.min(18, 3 + no * 2 + S.party.length), gr = Math.ceil(top / 3), yon = Math.random() * 6.3; this.suru = { x: X, y: Y, no, t: 0, bek: [], top, alan: null, at: 0 };
    for (let i = 0; i < gr; i++) this.suru.bek.push({ t: i * (14 - Math.min(8, no)), a: yon + i * (no < 3 ? 0.5 : 1.9), n: Math.min(3, top - i * 3) }); Snd.play('scream'); this.shake = 8; UI.banner('Sürü geliyor'); UI.toast('Uzaktan bir çığlık yayılıyor. Hazır ol.', 'bad'); UI.hud();
  },
  // Kamp uzaktaysa sürü yapıların bir kısmını hırpalar
  uzakSuru(no) { let k = 0; for (const e of [...S.yapi]) if (Math.hypot(e.x - S.ev[0], e.y - S.ev[1]) < 13 && !['ates', 'tarla'].includes(e.k) && Math.random() < 0.3) { e.hp -= 25 + no * 8; if (e.hp <= 0 && e.k !== 'sandik') { this.yapiYok(e); k++; } else e.hp = Math.max(5, e.hp); } if (k) UI.toast(`Sen yokken sürü kampından ${k} parça yıktı`, 'bad'); },
  suruDogur(g) {
    const s = this.suru, m = this.map, T = ['suskun', 'suskun', 'kosucu', ...(s.no > 1 ? ['cigirtkan', 'suskun'] : []), ...(s.no > 2 ? ['tukuren', 'kosucu'] : []), ...(s.no > 4 ? ['dev'] : [])], f = this.suruAlan(); let x = 0, y = 0, ok = 0;
    for (let r = 25; r > 12 && !ok; r--) for (let i = 0; i < 24 && !ok; i++) { const a = g.a + (i & 1 ? 1 : -1) * i * 0.13; x = Math.round(s.x + Math.cos(a) * r); y = Math.round(s.y + Math.sin(a) * r); if (m.in(x, y) && !m.blocked(x, y) && f.d(x, y) < 1e8) ok = 1; } if (!ok) return;
    const id = 'suru' + S.day + '_' + s.bek.length, t = Math.min(3, Math.floor(s.no / 2)); let n = 0; for (let r = 0; r < 4 && n < g.n; r++) for (let a = -r; a <= r && n < g.n; a++) for (let b = -r; b <= r && n < g.n; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r && !m.blocked(x + a, y + b) && f.d(x + a, y + b) < 1e8) { const ty = T[rnd(0, T.length - 1)], d = FOES[ty]; this.actors.push(this.actor('foe', id + n, x + a, y + b, this.foeStats(d, { t }), { type: ty, foe: d, g: id, t, hx: x + a, hy: y + b, surude: 1 })); n++; } Snd.play('uyan');
  },
  // Hedefe olan uzaklık alanı. Yapılar geçilebilir ama pahalıdır: açık varsa oradan girerler
  suruAlan(s = this.suru) {
    const m = this.map, R = 32, W = R * 2 + 1, x0 = s.x - R, y0 = s.y - R, D = new Float64Array(W * W).fill(1e9), Q = [[R * W + R]]; D[R * W + R] = 0; const eng = (x, y) => { if (!m.blocked(x, y)) return 1; const o = m.in(x, y) && m.o[y][x]; return !o ? 0 : o.yapi ? 9 : o.t === 'window' && s.cam ? 7 : 0; };
    for (let c = 0; c < Q.length; c++) for (const i of Q[c] || []) { if (D[i] !== c) continue; const X = i % W, Y = i / W | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const U = X + a, V_ = Y + b; if (U < 0 || V_ < 0 || U >= W || V_ >= W) continue; const e = eng(x0 + U, y0 + V_); if (!e) continue; const j = V_ * W + U; if (c + e < D[j]) { D[j] = c + e; (Q[c + e] = Q[c + e] || []).push(j); } } }
    return s.alan = { d: (x, y) => { const X = x - x0, Y = y - y0; return X < 0 || Y < 0 || X >= W || Y >= W ? 1e9 : D[Y * W + X]; } };
  },
  suruAdim(dt) {
    const s = this.suru, m = this.map, h = this.hero(); s.t += dt; for (const g of s.bek.filter(g => g.t <= s.t)) { s.bek.splice(s.bek.indexOf(g), 1); this.suruDogur(g); } s.at -= dt; if (s.at <= 0 || !s.alan) { s.at = 2.5; if (!S.ev || Math.hypot(S.ev[0] - h.x, S.ev[1] - h.y) < 16) { s.x = h.tx; s.y = h.ty; } else [s.x, s.y] = S.ev; s.cam = !!this.odaIci(); this.suruAlan(); }
    const L = this.actors.filter(a => a.surude); if (!L.length && !s.bek.length) return this.suruBitir(1); if (S.hour >= 5 && S.hour < 21) return this.suruBitir(0);
    for (const a of L) { if (this.isPassive(a)) { FX.dust(a.x, a.y, 8, '#5a4a4a'); this.actors = this.actors.filter(q => q !== a); continue; } this.suruBir(a, s, dt); }
  },
  // Tek yaratığın bir adımı: açık yol yoksa önündeki yapıya ya da cama vurur
  suruBir(a, s, dt) {
    const m = this.map, h = this.hero(); do {
      if (a.hz > 0 || a.sers > 0 || (a.av && uzak(a, h) < 1.6 && arasiAcik(a, h))) continue;
      if (a.yorgun > 0) { if (!a.path.length) a.yorgun -= dt * 0.5; continue; } a.hx = a.tx; a.hy = a.ty; a.wander = 9; if (a.av && Math.hypot(a.x - h.x, a.y - h.y) < 12 && a.path.length) continue; if (a.path.length) continue;
      a.vk = (a.vk || 0) - dt; let b = null; const d0 = s.alan.d(a.tx, a.ty); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = a.tx + i, y = a.ty + j, d = s.alan.d(x, y); if (d >= d0 || (i && j && (m.blocked(a.tx + i, a.ty) || m.blocked(a.tx, a.ty + j) || m.blocked(x, y)))) continue; if (!m.blocked(x, y) && this.actors.some(q => q !== a && q.surude && q.tx === x && q.ty === y)) continue; if (!b || d < b[0]) b = [d, x, y]; }
      if (b && !m.blocked(b[1], b[2])) { a.path = [{ x: b[1], y: b[2] }]; continue; } let e = b && m.o[b[2]][b[1]] && (m.o[b[2]][b[1]].yapi || camE(m.o[b[2]][b[1]])); if (!e && d0 < 4 && !s.cam) e = S.yapi.find(q => Math.hypot(q.x - a.x, q.y - a.y) < 1.8 && !['ates', 'kapan', 'tarla'].includes(q.k));
      if (!e || e.k === 'ates' || a.vk > 0) continue; a.vk = 1.15; this.face(a, e.x, e.y); this.animate(a, 'atk', 0.6); e.hp -= (a.type === 'dev' ? 22 : 7 + (a.t || 0) * 2) * (e.k === 'barikat' ? 0.2 : 1); FX.dust(e.x, e.y, 4, '#b08a5c'); Snd.play(e.k === 'tasduvar' ? 'tas' : 'balta'); this.sars_ = { x: e.x, y: e.y, t: 0.2 };
      if (e.k === 'kazik' && this.yarala(a, 5)) continue; if (e.hp <= 0) { if (e.k === 'sandik') { e.hp = 10; continue; } Snd.play('kir'); UI.toast(e.k === 'cam' ? 'Bir cam kırıldı' : `${YAPI[e.k].n} yıkıldı`, 'bad'); this.yapiYok(e); this.suruAlan(s); }
    } while (0);
  },
  suruBitir(hepsi) {
    const s = this.suru; this.suru = null; for (const a of this.actors.filter(a => a.surude)) FX.dust(a.x, a.y, 8, '#5a4a4a'); this.actors = this.actors.filter(a => !a.surude); gainXp(30 + s.no * 15 + (hepsi ? 20 : 0)); S.surSag = (S.surSag || 0) + 1; UI.banner(hepsi ? 'Sürü kırıldı' : 'Şafak söktü'); UI.toast(hepsi ? 'Hiçbiri kalmadı. Gece senin.' : 'Güneş doğdu, sürü dağıldı.', 'good');
    if (hepsi) { const L = ganimet('kok', 1 + Math.min(2, s.no / 2 | 0), Math.min(3, 1 + (s.no / 3 | 0)), 60); for (const [id, q, g] of L) give(id, q, g); UI.toast('Kalıntılardan: ' + L.map(q => q[2] ? gearName(q[2]) : `${q[1]} ${ITEMS[q[0]].n}`).join(', '), 'good'); } UI.hud(); save();
  },
});
{ const o = G.update; G.update = function (dt) {
  o.call(this, dt); if (!S || !this.map || this.demo || S.mod !== 'serbest' || this.mode !== 'explore' || UI.paused()) return; if (this.suru) return this.suruAdim(dt);
  this.srt = (this.srt || 0) - dt; if (this.srt > 0) return; this.srt = 1; const k = surudenKalan(); if (k === null) return; if (k <= 0) return this.suruBasla(); if (k <= 10 && S.uyari !== S.day && S.hour >= 12) { S.uyari = S.day; UI.toast('Bu gece sürü inecek. Duvarlarına bak.', 'bad'); }
}; }
{ const o = G.enter; G.enter = function (...a) { this.suru = null; this.is = null; if (this.kur) this.kurMod(null); return o.apply(this, a); }; }

// ---------- ÖLÜM ----------
{ const o = UI.gameOver; UI.gameOver = function (neden) { G.kur = null; UI.kurBar(); o.call(this, neden); if (!S || S.mod !== 'serbest') return; G.mode = 'over'; const b = document.querySelector('#screen .tbox'); if (b) b.querySelector('.tag').insertAdjacentHTML('afterend', `<p class="olum"><b>${S.day}</b> gün dayandın. <b>${S.kills}</b> düşman, <b>${S.surSag || 0}</b> sürü, <b>${S.kurdu || 0}</b> yapı, <b>${Object.keys(S.visited).length}</b> bölge.</p>`); }; }
