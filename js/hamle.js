'use strict';
// Sıra tabanlı dövüşte hamleler: bir turda yürü, tekmele, biç, sert vur, pusuya yat. Hamle seçilince silahın yerine geçer.

// w: silah alanlarını değiştirir. k: hasar çarpanı, pct: isabet, krit: kritik şansı
const HAMLELER = {
  sert: { n: 'Sert vuruş', d: '1,7 kat hasar, sersemletir', olur: w => w.melee, w: w => ({ ap: w.ap + 2, sers: (w.sers || 0) + 35 }), k: 1.7, pct: -5 },
  bic: { n: 'Biç', d: 'Yanındaki bütün düşmanlara vurur', olur: w => w.melee, bir: 1, ap: w => w.ap + 1, git: bicme },
  kafa: { n: 'Kafasına', d: 'Zor tutturulur, ağır yaralar', olur: w => !w.seri, w: w => ({ ap: w.ap + 1 }), k: 1.35, pct: -22, krit: 40 },
  bacak: { n: 'Bacağına', d: 'Az hasar. Hedef sonraki tur yürüyemez', olur: () => 1, w: () => ({}), k: 0.6, yavas: 1 },
  tekme: { n: 'Tekme', d: 'İki kare iter, duvara çarparsa sersemler', olur: () => 1, bir: 1, w: () => ({ n: 'Tekme', melee: 1, reach: 1, dmg: [2, 4], ap: 2, noise: 1, sers: 0, kan: 0, it: 0, seri: 0, el: 1, dip: 0, sivi: 0 }), pct: 10, it: 2 },
  nisan: { n: 'Nişan al', d: 'Sonraki atışta +30 isabet, +25 kritik', olur: w => !w.melee, bir: 1, ap: () => 2, git: async u => { u.nisan = 1; G.animate(u, 'reload', 0.4); G.text(u, 'Nişan aldı', '#cfe3b4'); await sleep(300); } },
  atil: { n: 'Koş', d: '5 metre daha yürürsün', olur: () => 1, bir: 1, ap: () => 2, git: async u => { u.hr = yuvar((u.hr || 0) + 5); G.text(u, '+5 metre', '#9fd6e0'); FX.dust(u.x, u.y, 6); await sleep(200); } },
  emir: { n: 'Hadi!', d: 'Bir yoldaşa sonraki turunda +3 AP', olur: (w, u) => C.units.some(q => q !== u && q.side === 'party' && able(q)), bir: 1, ap: () => 2, git: hadi },
  pusu: { n: 'Pusuda bekle', d: 'Sırayı bitirir. Menziline girene vurursun', olur: (w, u) => w.melee || u.m.weapon.mag > 0, ap: w => w.ap, git: async u => { const w = wpn(u); u.pusu = Math.min(2, Math.floor(u.ap / w.ap)); C.pusu = 1; G.text(u, 'Pusuda', '#e8d3a0'); await sleep(200); u.pusuBit = 1; } },
};
const hamleBedel = (h, u, w) => h.ap ? h.ap(w) : { ...w, ...h.w(w) }.ap;
const kritEk = (u, w) => (u.mod && u.mod.krit || 0) + (C && u.nisan && !w.melee ? 25 : 0);
const komboK = (u, t) => C && u.kombo && u.kombo.t === t ? 1 + Math.min(3, u.kombo.n) * 0.1 : 1;
function turBasi(u) { u.mod = null; u.kullan = {}; u.kombo = null; u.akis = 0; u.nisan = 0; u.pusu = 0; u.pusuBit = 0; if (u.biriken) { u.ap += u.biriken; u.biriken = 0; } }

{ const o = wpn; wpn = u => { const w = o(u); return u.mod && u.mod.w ? { ...w, ...u.mod.w(w) } : w; }; }
{ const o = hitPct; hitPct = function (u, t, x, y) { const p = o(u, t, x, y); return u.mod || (C && u.nisan) ? clamp(p + (u.mod && u.mod.pct || 0) + (C && u.nisan && !wpn(u).melee ? 30 : 0), 5, 97) : p; }; }
{ const o = hasar; hasar = function (u, t, w) { const L = w ? o(u, t, w) : o(u, t), k = (u.mod && u.mod.k || 1) * komboK(u, t); return k === 1 ? L : L.map(v => Math.max(1, Math.round(v * k))); }; }

// İtilen gövde engele çarparsa sersemler
async function itele_(u, t, n) {
  if (t.foe && t.foe.boss) return; const a = Math.sign(t.tx - u.tx), b = Math.sign(t.ty - u.ty);
  for (let i = 0; i < n; i++) { const x = t.tx + a, y = t.ty + b; if (!G.map.in(x, y) || G.map.blocked(x, y) || occupied(x, y, t)) { t.stun = Math.max(t.stun || 0, 4); G.text(t, 'Çarptı', '#e8d3a0'); FX.dust(t.x, t.y, 9); Snd.play('agir'); G.shake = Math.max(G.shake, 7); await wound(t, rnd(3, 6), u); return; } t.tx = x; t.ty = y; FX.dust(t.x, t.y, 4); await sleep(110); }
}
{ const o = attack; attack = async function (u, t) {
  const w0 = wpn(u); let m = u.mod; // artan AP'yi boşa harcamayan düşman da sert vurur
  if (!m && !C.bot && w0.melee && !w0.dip && C.active === u && (u.side !== 'party' || !obeys(u)) && u.ap >= w0.ap + 2 && u.ap < w0.ap * 2 && Math.random() < 0.35) { m = u.mod = HAMLELER.sert; G.text(u, 'Sert vuruş', '#ffb45a'); }
  const can = t.m.hp, sag = able(t); u.kombo = u.kombo && u.kombo.t === t ? u.kombo : { t, n: 0 };
  try { await o(u, t); } finally { u.mod = null; if (m && m.bir && u.kullan) for (const k in HAMLELER) if (HAMLELER[k] === m) u.kullan[k] = 1; if (!w0.melee) u.nisan = 0; }
  if (!C) return; if (t.m.hp < can || !able(t)) { u.kombo.n++; if (m && able(t)) { if (m.yavas) { t.yavas = 1; G.text(t, 'Topallıyor', '#9ec4cc'); } if (m.it) await itele_(u, t, m.it); } }
  if (sag && !able(t) && u.side === 'party' && C.active === u && (u.akis || 0) < 2) { u.akis = (u.akis || 0) + 1; u.ap = yuvar(u.ap + 2); G.text(u, 'Akış +2 AP', '#ffe08a'); Snd.play('fark'); }
  UI.combat();
}; }
async function bicme(u) {
  const L = C.units.filter(t => able(t) && t.side !== u.side && canHit(u, t)); G.shake = 5;
  for (const t of L) { if (!able(t) || !able(u) || C.over) continue; u.mod = { k: 0.8, w: () => ({ ap: 0 }) }; await attack(u, t); }
}
async function hadi(u) {
  const L = C.units.filter(q => q !== u && q.side === 'party' && able(q)), i = C.order.indexOf(u), sira = q => (C.order.indexOf(q) - i + C.order.length) % C.order.length, t = L.sort((a, b) => sira(a) - sira(b))[0]; if (!t) return;
  t.ekAP = (t.ekAP || 0) + 3; G.say(u, 'Hadi, şimdi!'); G.text(t, '+3 AP', '#ffe08a'); Snd.play('good'); await sleep(350);
}
// Yürüyen birinin pusuya girmesi
async function pusuBak(u) {
  for (const p of C.units) { if (!(p.pusu > 0) || p.side === u.side || !able(p) || !able(u) || !canHit(p, u)) continue; const w = wpn(p); if (!w.melee && p.m.weapon.mag <= 0) continue; p.pusu--; const ap = p.ap; p.ap = w.ap; G.text(p, 'Pusu!', '#ffe08a'); await attack(p, u); if (!C) return; p.ap = ap; }
}

function hamleSec(k) {
  if (!C || !C.input || C.busy) return; const u = C.active, h = HAMLELER[k]; if (u.mod === h) { u.mod = null; C.sel = null; return UI.combat(); } u.mod = null; const w = wpn(u); if (!h.olur(w, u) || (h.bir && u.kullan[k])) return UI.combat();
  if (u.ap < hamleBedel(h, u, w)) { UI.toast(`Yetersiz AP (${hamleBedel(h, u, w)} gerekli)`, 'bad'); return UI.combat(); }
  C.mode = null; C.sel = null; if (h.w) { u.mod = h; return UI.combat(); }
  if (k === 'bic' && !C.units.some(t => able(t) && t.side !== 'party' && canHit(u, t))) return UI.toast('Yanında düşman yok');
  locked(async () => { if (k !== 'pusu') u.ap = yuvar(u.ap - h.ap(w)); if (h.bir) u.kullan[k] = 1; await h.git(u); if (u.pusuBit && C && C.resolve) { u.pusuBit = 0; u.ap = 0; const r = C.resolve; C.resolve = null; r(); } });
}
// Kullanılmayan AP'nin en çok ikisi sonraki tura kalır
{ const o = endTurn; endTurn = function (g) { if (C && C.input && !C.busy && !UI.paused()) { const u = C.active; u.mod = null; u.biriken = Math.min(2, Math.floor(u.ap)); } o(g); }; }
{ const o = setMode; setMode = function (m) { if (C && C.active) C.active.mod = null; o(m); }; }
{ const o = finish; finish = function () { for (const u of C.units) { u.mod = u.kombo = null; u.nisan = u.pusu = u.yavas = u.ekAP = u.biriken = 0; } return o(); }; }
{ const o = combatInfo; combatInfo = function () { const t = o(), u = C && C.active; if (!t || !u || !t.includes('hasar')) return t; const h = C.sel || G.hover, q = h && (h.t || h.a), k = q ? komboK(u, q) : 1; return (u.mod && u.mod.n ? `${u.mod.n}<br>` : '') + t + (k > 1 ? `<br>seri +%${Math.round((k - 1) * 100)}` : ''); }; }

UI.hamleler = function (u) {
  const H = $('hamle'); H.innerHTML = ''; const m = u.mod; u.mod = null; const w = wpn(u); let i = 0;
  for (const k in HAMLELER) { const h = HAMLELER[k]; if (!h.olur(w, u)) continue; const b = hamleBedel(h, u, w), e = el('button', 'hm' + (m === h ? ' on' : ''), `<b>${h.n}</b><i>${b}</i>`, () => hamleSec(k)); i++; e.disabled = u.ap < b || !!(h.bir && u.kullan && u.kullan[k]); e.dataset.tip = `${h.d} (${i})`; e.dataset.no = i; e.setAttribute('aria-label', `${h.n}, ${b} AP. ${h.d}`); H.append(e); } u.mod = m;
  if (m && m.d) H.prepend(el('span', 'hma', `${m.d}. Hedefini seç.`));
};
{ const o = UI.combat; UI.combat = function (on) { $('hamle').innerHTML = ''; return o.call(this, on); }; }
addEventListener('keydown', e => { if (!C || !C.input || e.repeat || UI.paused() || e.target.tagName === 'INPUT') return; const n = /^Digit([1-9])$/.exec(e.code); if (n) { const b = document.querySelector(`#hamle [data-no="${n[1]}"]`); if (b && !b.disabled) b.click(); } if (e.code === 'Escape' && C.active.mod) { e.stopImmediatePropagation(); C.active.mod = null; UI.combat(); } }, true);
Object.assign(CODEX, { hamleler: { g: 'Hayatta kalma', n: 'Dövüş hamleleri', t: 'Her turda önce bedava yürürsün: ekranda metre olarak yazar. Yürüyüşün bitince her metre 1 AP yer. AP vuruşlara ve hamlelere kalır.\n\nAynı düşmana üst üste vurdukça hasarın artar. Bir düşmanı devirince 2 AP geri alırsın, turda en çok iki kez. Kullanmadığın 2 AP sonraki tura kalır.\n\nTekme iter: duvarın önündeki düşman çarpıp sersemler. Bacağına vurduğun, sonraki tur sana yetişemez. Pusuda beklersen menziline ilk giren iki kişiye sen vurursun.' } });
{ const o = startCombat; startCombat = async function (...a) { if (!C && S && !G.demo) codex('hamleler'); return o.apply(this, a); }; }
