'use strict';
// Binilen araçlar: durum, yakıt, akü, bagaj, serbest sürüş, çarpma, motor sesi. Her şey S.arac içinde saklanır.
// Yerinden oynamamış araç haritadaki nesnesidir; ilk binişte S.arac kaydına döner ve her açıda çizilir.

Object.assign(ITEMS, {
  benzin: { n: 'Benzin Bidonu', type: 'mat', w: 2.5, v: 14, d: 'On litre. Aracın yanında durup depoya koyarsın.' },
  aku: { n: 'Akü', type: 'mat', w: 4, v: 22, d: 'Aküsü ölmüş aracı çalıştırır.' },
});
GANIMET.arac.push(['benzin', 4, 1, 1], ['aku', 2, 1, 1]); GANIMET.sanayi.push(['benzin', 3, 1, 1], ['aku', 1, 1, 1]);
RECIPES.push({ out: 'aku', q: 1, need: { hurda: 8, alkol: 2, bez: 1 } });
Object.assign(ICONS, {
  benzin: '............|...####.bb..|..#....#bb..|.rrrrrrrrr..|.rrrrrrrrrr.|.rr+rrr+rrr.|.rrr+r+rrrr.|.rrrr+rrrrr.|.rrr+r+rrrr.|.rr+rrr+rrr.|.rrrrrrrrrr.|............',
  araba: '............|............|...######...|..#......#..|.##......##.|.##########.|.##########.|.#+######+#.|.##########.|..##....##..|............|............',
  aku: '............|............|..gg....++..|..gg....++..|.dddddddddd.|.d########d.|.d#.##.#.#d.|.d#.##...#d.|.d#.##.#.#d.|.dddddddddd.|.dddddddddd.|............',
});

// don: dönüş (radyan/sn), ag: çarpma gücü, yum: toprak ve otta hız çarpanı, yak: metre başına litre
const ARAC = {
  car: { n: 'Otomobil', W: 3, D: 2, H: 36, hiz: 10.5, ivme: 5, don: 2.7, yum: 0.58, koltuk: 5, gur: 11, yak: 0.05, depo: 40, ag: 3.4, r: 0.58, cem: [-0.85, 0, 0.85], saglam: 0.4 },
  kamyonet: { n: 'Kamyonet', W: 4, D: 2, H: 46, hiz: 9, ivme: 4, don: 2.2, yum: 0.72, koltuk: 6, gur: 13, yak: 0.07, depo: 60, ag: 4.2, r: 0.62, cem: [-1.3, -0.45, 0.45, 1.3], saglam: 0.55 },
  jip: { n: 'Jip', W: 3, D: 2, H: 44, hiz: 9.8, ivme: 5, don: 2.7, yum: 0.88, koltuk: 5, gur: 13, yak: 0.065, depo: 50, ag: 4, r: 0.6, cem: [-0.8, 0, 0.8], saglam: 0.6, acik: 0.3 },
  traktor: { n: 'Traktör', W: 3, D: 2, H: 52, hiz: 4.8, ivme: 2.5, don: 2, yum: 1, koltuk: 6, gur: 14, yak: 0.04, depo: 40, ag: 6, r: 0.68, cem: [-0.65, 0.1, 0.7], saglam: 0.7, acik: 0.6 },
  motor: { n: 'Motosiklet', W: 2, D: 1, H: 34, hiz: 12.5, ivme: 7, don: 3.6, yum: 0.72, koltuk: 2, gur: 14, yak: 0.02, depo: 15, ag: 1.6, r: 0.3, cem: [-0.45, 0.45], saglam: 1, acik: 1, ust: 13 },
  bisiklet: { n: 'Bisiklet', W: 1, D: 1, H: 30, hiz: 6.6, ivme: 6, don: 4.2, yum: 0.78, koltuk: 1, gur: 3.4, yak: 0, depo: 0, ag: 0.8, r: 0.28, cem: [-0.25, 0.25], saglam: 1, acik: 1, ust: 14 },
};
VOX.motor = { w: 2, d: 1, h: 34, f(v) {
  const c = ['#8a3a30', '#3f6070', '#5d6644', '#2f3436'][v % 4];
  return (x, y, z) => {
    const Y = Math.abs(y - 11.5); for (const cx of [9, 38]) { const d = Math.hypot(x + 0.5 - cx, z - 7.5); if (Y < 2 && d < 8 && d > 5) return ['#1a1b1d', 1 + (Math.round(Math.atan2(z - 7.5, x - cx) * 5) & 1) * 0.3]; if (Y < 1 && d < 5 && (d < 1.6 || Math.round(d) % 3 === 0)) return ['#9aa1a2', 1]; if (Y < 3 && z > 14 && z < 17 && Math.abs(x - cx) < 7) return [c, 0.9]; }
    if (x > 17 && x < 30 && Y < 4 && z > 5 && z < 15) return z % 3 ? ['#6d7475', 0.9] : ['#3a3f40', 1]; if (y > 15 && y < 18 && x > 3 && x < 26 && z > 5 && z < 8) return ['#a9b0ae', 1.1];
    if (x > 21 && x < 33 && Y < 4.5 - Math.abs(z - 19) * 0.4 && z > 14 && z < 24) return [c, z > 21 ? 1.25 : 1]; if (x > 5 && x < 22 && Y < 3.6 && z > 17 && z < 21) return ['#2a211b', 1]; if (Math.abs(x - 38 + (z - 7) * 0.32) < 1.5 && Y < 2.4 && z > 7 && z < 28) return ['#9aa1a2', 0.9];
    if (z > 26 && z < 29 && Math.abs(x - 31) < 1.6 && Y < 9) return Y > 6 ? ['#1d1d1d', 1] : ['#9aa1a2', 1]; if (Math.hypot(x - 35, z - 23) < 3 && Y < 3) return x > 35 ? ['#e6dfb6', 1.2] : ['#3a3f40', 1]; return null;
  };
} };
OBJ.motor = { b: 1 }; OBJ.aracp = { b: 1 }; ARA.motor = ['Motosiklet', 'arac', 1];
const EZILIR = { fence: 1, cop: 1, posta: 1, bankp: 1, saksi: 1, sandbag: 1, bush: 1, cone: 1, manken: 1, sergi: 1 };
// Başlangıç yerlerinin yakınında duran, her zaman çalışan araçlar
const HAZIR_ARAC = [['ciftlik', 'bisiklet'], ['karaagac', 'car'], ['bag', 'motor'], ['liman', 'motor'], ['sehir', 'motor'], ['sazlik', 'bisiklet'], ['tesis', 'jip'], ['otobus', 'bisiklet'], ['kereste', 'kamyonet'], ['pazar', 'motor'], ['cam', 'bisiklet'], ['kamp', 'bisiklet']];

const binek = () => S && S.binek && S.arac ? S.arac[S.binek] : null;
const aciNorm = a => a - Math.round(a / T2) * T2;
const surulur = o => !!(o && ARAC[o.t] && !o.dlg && !o.once && !o.note && !o.id);
const aracDur = o => {
  S.arac = S.arac || {}; const k = o.x + '_' + o.y; if (S.arac[k]) return S.arac[k]; const T = ARAC[o.t], r = i => hash(o.x, o.y, 400 + i), sag = o.cal || r(1) < T.saglam, bis = o.t === 'bisiklet';
  return { k, t: o.t, v: o.v !== undefined ? o.v : hash(o.x, o.y, 7) * 40 | 0, x: o.x + ((o.r ? T.D : T.W) - 1) / 2, y: o.y + ((o.r ? T.W : T.D) - 1) / 2, a: o.r ? Math.PI / 2 : 0, hp: Math.round((o.cal ? 60 : 25) + r(2) * 40), yak: T.depo ? Math.min(T.depo * 0.8 | 0, Math.round((o.cal ? 12 : 0) + r(3) * 10)) : 0, aku: bis || o.cal || r(4) < 0.5 ? 1 : 0, hurda: sag ? 0 : 1, inv: {}, gear: [] };
};
const aracAt = (x, y) => { const o = G.objAt(x, y); return !o ? null : o.arac ? S.arac[o.arac] : surulur(o) ? aracDur(o) : null; };
// Gövde noktasına uzaklık: araç, merkez çizgisi üstündeki dairelerle temsil edilir
const govdeUz = (e, x, y) => { const T = ARAC[e.t], c = Math.cos(e.a), s = Math.sin(e.a); let b = 9; for (const u of T.cem) b = Math.min(b, Math.hypot(e.x + c * u - x, e.y + s * u - y) - T.r); return b; };

// ---------- HER AÇIDA ÇİZİM ----------
const AracM = { m: new Map(),
  model(t, v) {
    const k = t + v; if (this.m.has(k)) return this.m.get(k); const T = ARAC[t], W = T.W * 24, D = T.D * 24, H = T.H, f = t === 'bisiklet' ? V1.bisiklet[1]({}, 0) : VOX[t].f(v), P = [null], pal = new Map(), A = new Uint16Array(W * D * H);
    for (let z = 0; z < H; z++) for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) { const q = f(x, y, z); if (!q) continue; const c = q[0] + '|' + (Math.round(q[1] * 16) / 16); let i = pal.get(c); if (!i) { i = P.length; P.push([q[0], Math.round(q[1] * 16) / 16]); pal.set(c, i); } A[(z * D + y) * W + x] = i; }
    const M = { W, D, H, A, P }; this.m.set(k, M); if (this.m.size > 24) this.m.delete(this.m.keys().next().value); return M;
  },
  kare(t, v, a) {
    const N = 32, i = ((Math.round(a / T2 * N) % N) + N) % N, T = ARAC[t], hd = Math.hypot(T.W, T.D) * 12, rx = Math.ceil(hd * 1.42) + 3, ry = Math.ceil(hd * 0.72) + 3;
    return Pix.bake(`AR${t}${v}_${i}`, rx * 2, ry * 2 + T.H, rx, ry + T.H, g => {
      const { W, D, H, A, P } = this.model(t, v), an = i / N * T2, c = Math.cos(an), s = Math.sin(an), at = (x, y, z) => { if (z < 0 || z >= H) return 0; const u = Math.floor(x * c + y * s + W / 2), w = Math.floor(-x * s + y * c + D / 2); return u < 0 || w < 0 || u >= W || w >= D ? 0 : A[(z * D + w) * W + u]; };
      for (let py = -ry - H; py < ry; py++) for (let px = -rx; px < rx; px++) for (let z = H - 1; z >= 0; z--) {
        const q = 2 * (py + 0.25 + z), x = (px + 0.5 + q) / 2, y = (q - px - 0.5) / 2, n = at(x, y, z); if (!n) continue; const F = !at(x, y, z + 1) ? 1.12 : !at(x + 1, y, z) ? 0.92 : !at(x, y + 1, z) ? 0.68 : 0.8, p = P[n]; g.fillStyle = sh(p[0], F * p[1] * (z < 2 ? 0.5 : 1)); g.fillRect(px, py, 1, 1); break;
      }
    }, { native: 1, kenar: 1 });
  },
  ciz(c, e, X, Y, k) { Pix.put(c, this.kare(e.t, e.v, e.a), X, Y, false, k); },
};
// Araç dikey şeritlere bölünür; her şerit kendi derinliğinde sıralanır, insan önünden de arkasından da doğru görünür
G.aracCiz = function (L) {
  const h = this.lastHero, m = this.map; if (!S || !S.arac || !h) return; const ben = binek();
  for (const id in S.arac) {
    const e = S.arac[id]; if (!e.al || Math.abs(e.x - h.x) > 26 || Math.abs(e.y - h.y) > 26) continue; const k = Math.max(e === ben ? 0.4 : 0, this.k[Math.round(e.y) * m.w + Math.round(e.x)] || 0); if (k < 0.03) continue;
    const T = ARAC[e.t], s = AracM.kare(e.t, e.v, e.a), p = iso(e.x, e.y), tit = e === ben && Math.abs(e.s || 0) > 2 && Math.sin(this.time * 31) > 0.3 ? -PS : 0, X = Math.round(p.x / PS) * PS, Y = Math.round((p.y + tit) / PS) * PS, cv = Pix.dim(s, k), n = 24, co = Math.cos(e.a), si = Math.sin(e.a), yl = T.W / 2, yw = T.D / 2;
    L.push({ d: e.x + e.y - yl - yw - 0.6, f: c => { const q = (u, w) => iso(e.x + co * u - si * w + 0.12, e.y + si * u + co * w + 0.12), A = [[yl, yw], [yl, -yw], [-yl, -yw], [-yl, yw]].map(v => q(v[0] * 0.94, v[1] * 0.84)); poly(c, 'rgba(8,10,12,.42)', A.flatMap(v => [v.x, v.y])); } });
    for (let i = 0; i < s.w; i += n) {
      const g = Math.min(n, s.w - i), u = (i + g / 2 - s.ox) / 24, ax = u / 2, ay = -u / 2; let lo = -9, hi = 9; // p = (ax+t, ay+t)
      for (const [vx, vy, R] of [[co, si, yl], [-si, co, yw]]) { const b = ax * vx + ay * vy, d = vx + vy; if (Math.abs(d) < 1e-3) { if (Math.abs(b) > R) lo = 9; continue; } const t0 = (-R - b) / d, t1 = (R - b) / d; lo = Math.max(lo, Math.min(t0, t1)); hi = Math.min(hi, Math.max(t0, t1)); }
      L.push({ d: e.x + e.y + (lo < hi ? lo + hi : 0) + 0.05, f: c => { c.imageSmoothingEnabled = false; c.drawImage(cv, i, 0, g, s.h, X + (i - s.ox) * PS, Y - s.oy * PS, g * PS, s.h * PS); } });
    }
    if (e === ben && T.ust) L.push({ d: e.x + e.y + 0.45, f: c => this.surucu(c, e, T) });
  }
};
G.surucu = function (c, e, T) { const h = this.hero(); if (!h) return; const p = iso(e.x - Math.cos(e.a) * 0.18, e.y - Math.sin(e.a) * 0.18), k = Math.max(0.4, this.k[h.ty * this.map.w + h.tx]) * 1.1; drawPerson(c, p.x, p.y - T.ust, LOOKS[h.m.look], { t: this.time, v: 0, walk: 0, dir: h.dir, ang: h.ang, k, sit: 1, act: '', q: 0, atk: 0, armor: worn(h.m), hurt: h.hurt > 0, weapon: null }); };
{ const o = G.drawActor; G.drawActor = function (c, a) { if (a.kind === 'party' && a.icte && binek()) return; return o.call(this, c, a); }; }

// ---------- HARİTAYA YERLEŞTİRME ----------
Object.assign(G, {
  aracKoy(e, m = this.map) {
    const T = ARAC[e.t], c = Math.cos(e.a), s = Math.sin(e.a), L = []; for (let y = Math.floor(e.y - 2.6); y <= e.y + 2.6; y++) for (let x = Math.floor(e.x - 2.6); x <= e.x + 2.6; x++) { if (!m.in(x, y) || m.o[y][x]) continue; const dx = x - e.x, dy = y - e.y, u = dx * c + dy * s, w = -dx * s + dy * c; if (Math.abs(u) < T.W / 2 - 0.02 && Math.abs(w) < Math.max(0.52, T.D / 2 - 0.02)) L.push([Math.hypot(dx, dy), x, y]); }
    L.sort((a, b) => a[0] - b[0]); let R = null; for (const [, x, y] of L) { if (!R) { R = m.o[y][x] = { t: 'aracp', x, y, arac: e.k, name: T.n }; } else m.o[y][x] = { t: 'aracp', x, y, root: R }; }
  },
  aracKaldir(e, m = this.map) { for (let y = Math.floor(e.y - 3); y <= e.y + 3; y++) for (let x = Math.floor(e.x - 3); x <= e.x + 3; x++) { const o = m.in(x, y) && m.o[y][x]; if (o && o.t === 'aracp' && (o.root || o).arac === e.k) m.o[y][x] = null; } },
  // Haritadaki durağan nesneyi siler
  aracSok(e, m = this.map) { const [x, y] = e.k.split('_').map(Number), o = m.in(x, y) && m.o[y][x]; if (!o || o.t !== e.t) return; for (let j = y; j < y + 5; j++) for (let i = x; i < x + 5; i++) if (m.in(i, j) && m.o[j][i] && (m.o[j][i] === o || m.o[j][i].root === o)) m.o[j][i] = null; },
});
{ const old = MAPS.dunya; MAPS.dunya = function () {
  const m = old.call(this); if (!S) return m; S.arac = S.arac || {}; S.ekArac = S.ekArac || {}; m.org(0, 0);
  HAZIR_ARAC.forEach(([p, t]) => {
    if (!WORLD[p]) return; let q = S.ekArac[p]; const T = ARAC[t];
    if (!q) { const [cx, cy] = WORLD[p].at, B = []; for (let y = cy - 16; y <= cy + 16; y++) for (let x = cx - 16; x <= cx + 16; x++) { const u = Math.hypot(x - cx, y - cy); if (u < 5 || u > 16) continue; let ka = 0, yo = 0; for (let j = -2; j <= T.D + 1; j++) for (let i = -2; i <= T.W + 1; i++) { if (!m.in(x + i, y + j) || m.blocked(x + i, y + j)) ka++; else if (m.g[y + j][x + i] === 'road' || m.g[y + j][x + i] === 'dirt') yo++; } B.push([u * 0.6 + ka * 2.2 - yo * 0.35 + hash(x, y, 410) * 2, x, y]); } B.sort((a, b) => a[0] - b[0]);
      for (const [, x, y] of B) { let ok = 1; for (let j = -1; j <= T.D && ok; j++) for (let i = -1; i <= T.W && ok; i++) if (!m.in(x + i, y + j) || m.o[y + j][x + i] || ['water', 'ford', 'ray', 'field'].includes(m.g[y + j][x + i]) || m.npcs.some(n => n.x === x + i && n.y === y + j) || m.rooms.some(r => x + i >= r.x && y + j >= r.y && x + i < r.x + r.w && y + j < r.y + r.h)) ok = 0; if (ok) { q = [x, y]; break; } } if (!q) return; S.ekArac[p] = q; }
    if (!m.o[q[1]][q[0]] && !S.arac[q[0] + '_' + q[1]]) m.put(q[0], q[1], t, { cal: 1, name: T.n }); else if (S.arac[q[0] + '_' + q[1]] && !S.arac[q[0] + '_' + q[1]].al && !m.o[q[1]][q[0]]) m.put(q[0], q[1], t, { cal: 1, name: T.n });
  });
  for (const k in S.ezik || {}) { const [x, y] = k.split('_').map(Number), o = m.in(x, y) && m.o[y][x]; if (o && EZILIR[o.t] && !o.yapi) m.o[y][x] = null; }
  for (const k in S.arac) { const e = S.arac[k]; if (!e.al) continue; G.aracSok(e, m); } for (const k in S.arac) if (S.arac[k].al) G.aracKoy(S.arac[k], m); return m.join();
}; }
{ const o = G.enter; G.enter = function (...a) { Snd.motor(0); const e = S && S.binek && S.arac ? S.arac[S.binek] : null; if (S) S.binek = 0; const r = o.apply(this, a); this.aracF = null; if (e && this.hero()) { e.s = 0; const p = this.inisYeri(e); if (p) { this.placeParty(...p); this.see(true); this.snapCam(); } } return r; }; }

// ---------- BİNME, İNME ----------
Object.assign(G, {
  aracYakin() { const h = this.hero(); let b = null; if (!h) return null; const gor = new Set(); for (let y = h.ty - 2; y <= h.ty + 2; y++) for (let x = h.tx - 2; x <= h.tx + 2; x++) { const o = this.map.in(x, y) && this.objAt(x, y); if (!o || gor.has(o)) continue; gor.add(o); const e = aracAt(x, y); if (!e) continue; const d = govdeUz(e, h.x, h.y); if (d < 0.95 && (!b || d < b[0])) b = [d, e, o]; } return b; },
  engelBin(e) { const T = ARAC[e.t]; return e.hurda ? 'Bu araç bir daha çalışmaz' : !e.aku ? 'Aküsü ölü' : e.hp < 15 ? 'Çok hasarlı, önce tamir et' : T.depo && e.yak <= 0 ? 'Depo boş' : ''; },
  bin(e) {
    const en = this.engelBin(e); if (en) return UI.toast(en); const h = this.hero(), T = ARAC[e.t]; if (this.is) this.is = null;
    if (!e.al) { const [x, y] = e.k.split('_').map(Number), o = this.map.o[y][x]; if (o && (o.lt || o.loot)) for (const [id, q, g] of this.loot(o) || []) if (g) e.gear.push(g); else e.inv[id] = (e.inv[id] || 0) + q; if (o) this.world().loot[e.k] = []; this.aracSok(e); e.al = 1; } else this.aracKaldir(e);
    S.arac[e.k] = e; S.binek = e.k; e.s = 0; h.path = []; this.intent = null; this.hedef = null; this.aracHedef = null; if (this.sneak) UI.toggleSneak(); h.x = e.x; h.y = e.y; h.tx = Math.round(e.x); h.ty = Math.round(e.y); h.walk = 0; h.sx = h.sy = 0;
    this.actors.filter(a => a.kind === 'party').forEach((a, i) => { a.icte = i < T.koltuk; if (a.icte && a !== h) { a.path = []; a.x = h.x; a.y = h.y; a.tx = h.tx; a.ty = h.ty; } }); Snd.play(T.yak ? 'mars' : 'click'); if (T.yak) this.gurultu(h.x, h.y, T.gur * 0.8); this.see(); UI.eyT = null; UI.hud(); document.body.classList.add('surus');
    if (S.party.length > T.koltuk && now_(this, 'koltU', 60)) UI.toast('Herkese yer yok. Yavaş sür, arkandan koşuyorlar.'); if (!S.surdum) { S.surdum = 1; UI.toast(T.yak ? 'Motor sesi uzağa gider. Suskunlar duyar.' : 'Bisiklet neredeyse sessizdir', T.yak ? 'bad' : 'good'); codex('araclar'); }
  },
  inisYeri(e) {
    const m = this.map, T = ARAC[e.t], L = []; for (let y = Math.floor(e.y - 5); y <= e.y + 5; y++) for (let x = Math.floor(e.x - 5); x <= e.x + 5; x++) { if (!m.in(x, y) || m.blocked(x, y) || (m.o[y][x] && m.o[y][x].t === 'aracp')) continue; const d = govdeUz(e, x, y); if (d < 0.3 || this.at(x, y) && this.at(x, y).kind !== 'party') continue; const u = (x - e.x) * Math.cos(e.a) + (y - e.y) * Math.sin(e.a); let ac = 1; const n = 8; for (let i = 1; i < n; i++) { const X = Math.round(e.x + (x - e.x) * i / n), Y = Math.round(e.y + (y - e.y) * i / n), o = m.in(X, Y) && m.o[Y][X]; if (o && o.t !== 'aracp' && m.blocked(X, Y)) ac = 0; } L.push([d + Math.abs(u) * 0.35 + (ac ? 0 : 20), x, y]); }
    L.sort((a, b) => a[0] - b[0]); return L[0] && [L[0][1], L[0][2]];
  },
  in_(zorla) {
    const e = binek(); if (!e) return true; if (!zorla && Math.abs(e.s || 0) > 5) { this.frenle = 1; return false; } const p = this.inisYeri(e); if (!p) { UI.toast('Burada inecek yer yok'); return false; }
    S.binek = 0; e.s = 0; this.aracHedef = null; this.frenle = 0; Snd.motor(0); this.aracKoy(e); const dis = this.actors.filter(a => a.kind === 'party' && !a.icte); for (const a of this.actors) if (a.kind === 'party') a.icte = 0; if (dis.length) for (const a of dis) a.path = []; const an = this.hero().ang; this.partiDiz(p[0], p[1]); const h = this.hero(); h.ang = an; this.face(h, e.x, e.y); this.last = null; this.see(); S.pos = p; UI.eyT = null; document.body.classList.remove('surus'); UI.hud(); save(); return true;
  },
  // Grubu yeni aktör yaratmadan bir noktanın çevresine dizer
  partiDiz(x, y) { const f = flood(this.map, x, y, (a, b) => this.map.blocked(a, b), 4), Q = [...f.q].sort((a, b) => f.dist[a] - f.dist[b]); this.actors.filter(a => a.kind === 'party').sort((a, b) => S.party.indexOf(a.m) - S.party.indexOf(b.m)).forEach((a, i) => { const q = Q[Math.min(i, Q.length - 1)], X = q === undefined ? x : q % f.W, Y = q === undefined ? y : q / f.W | 0; a.x = a.tx = X; a.y = a.ty = Y; a.path = []; a.walk = 0; }); this.trail = []; },
  // Aracın bir noktada engele girip girmediği
  aracItme(e, x, y, a) {
    const m = this.map, T = ARAC[e.t], c = Math.cos(a), s = Math.sin(a), H = this.hero(); let px = 0, py = 0, ez = null, can = null, duv = 0;
    for (let tur = 0; tur < 3; tur++) { let ok = 1;
      for (const u of T.cem) {
        let X = x + px + c * u, Y = y + py + s * u; const X0 = Math.round(X), Y0 = Math.round(Y);
        for (let j = Y0 - 1; j <= Y0 + 1; j++) for (let i = X0 - 1; i <= X0 + 1; i++) {
          if (!m.blocked(i, j)) continue; const qx = clamp(X, i - 0.42, i + 0.42), qy = clamp(Y, j - 0.42, j + 0.42), dx = X - qx, dy = Y - qy, d = Math.hypot(dx, dy); if (d >= T.r - 1e-4) continue; const o = m.in(i, j) && m.o[j][i]; if (o && EZILIR[o.t] && !o.yapi && !o.name && !o.id && !o.dlg) { ez = [i, j, o]; if (Math.abs(e.s) > 1.8) continue; }
          ok = 0; duv = 1; let ix, iy; if (d > 1e-5) { ix = dx / d * (T.r - d); iy = dy / d * (T.r - d); } else { ix = -c * 0.2 * Math.sign(e.s || 1); iy = -s * 0.2 * Math.sign(e.s || 1); } px += ix; py += iy; X += ix; Y += iy;
        }
        for (const q of this.actors) { if (q.kind !== 'npc' || Math.abs(q.x - X) > 2 || Math.abs(q.y - Y) > 2) continue; const dx = X - q.x, dy = Y - q.y, d = Math.hypot(dx, dy), R = T.r + 0.35; if (d < R && d > 1e-5) { ok = 0; can = q; px += dx / d * (R - d); py += dy / d * (R - d); X += dx / d * (R - d); Y += dy / d * (R - d); } }
      } if (ok) return { px, py, ez, can, duv, tik: 0, kal: 0 }; }
    let kal = 0; for (const u of T.cem) { const X = x + px + c * u, Y = y + py + s * u; for (let j = Math.round(Y) - 1; j <= Math.round(Y) + 1; j++) for (let i = Math.round(X) - 1; i <= Math.round(X) + 1; i++) if (m.blocked(i, j)) kal = Math.max(kal, T.r - Math.hypot(X - clamp(X, i - 0.42, i + 0.42), Y - clamp(Y, j - 0.42, j + 0.42))); } return { px, py, ez, can, duv, kal, tik: kal > 0.12 };
  },
  // Zaten sıkışmışsa, sıkışmayı artırmayan her hareket serbesttir
  aracAdim(e, x, y, a) { const r = this.aracItme(e, x, y, a); if (r.tik && r.kal <= this.aracItme(e, e.x, e.y, e.a).kal + 0.004) r.tik = 0; return r; },
  aracHasar(e, n) { e.hp = Math.max(0, e.hp - n); if (e.hp <= 0 && binek() === e) { Snd.play('kir'); this.shake = 9; FX.dust(e.x, e.y, 20, '#4a4a48'); UI.toast(`${ARAC[e.t].n} çalışmaz oldu`, 'bad'); this.in_(1); } },
  // Sürüş: vx, vy dünya yönü. Araç yönelmek istediğin yere doğru döner; arkasını istersen geri gelir
  sur(h, dt, vx, vy) {
    const e = binek(), T = ARAC[e.t], m = this.map; let w = Math.hypot(vx, vy); if (this.frenle) { w = 0; if (Math.abs(e.s) < 1) { this.frenle = 0; this.in_(1); return 'idle'; } }
    if (w > 1e-3) this.aracHedef = null; else if (this.aracHedef && !this.frenle) { const A = this.aracHedef; while (A.length > 1 && Math.hypot(A[0].x - e.x, A[0].y - e.y) < 1.7) A.shift(); const q = A[0], d = Math.hypot(q.x - e.x, q.y - e.y); if (d < (A.length > 1 ? 1.7 : 1.1) || (A.t = (A.t || 0) + dt) > 40) this.aracHedef = null; else { vx = q.x - e.x; vy = q.y - e.y; w = 1; } }
    const g = m.g[clamp(h.ty, 0, m.h - 1)][clamp(h.tx, 0, m.w - 1)], sert = g === 'road' || g === 'concrete' || g === 'wood' || g === 'tile'; let maks = T.hiz * (sert ? 1 : g === 'dirt' ? (1 + T.yum) / 2 : g === 'ford' ? 0.4 : T.yum) * (e.hp < 30 && T.yak ? 0.7 : 1); if (S.party.length > T.koltuk) maks = Math.min(maks, 5.2); if (yerlesimMi(h.tx, h.ty)) maks = Math.min(maks, 3.6); if (T.yak && e.yak <= 0) maks = 0; if (this.aracHedef) maks = Math.min(maks, 1.6 + Math.hypot(this.aracHedef[0].x - e.x, this.aracHedef[0].y - e.y) * 1.6);
    let want = w > 1e-3 ? Math.atan2(vy, vx) : e.a; const yrd = w > 1e-3 && this.surusYardim(e, T, want); if (yrd) { want = yrd.a; maks = Math.min(maks, yrd.v); } const df = aciNorm(want - e.a), F = Math.abs(df); let hed = 0, geri = 0; e.tak = Math.max(0, (e.tak || 0) - dt); if (w > 1e-3) { geri = (e.kurt || 0) > 0 || (F > 2.5 && e.s < 1.5) || (e.tak > 0 && F > 0.9); hed = geri ? -Math.min(3, maks) : maks * (F < 0.6 ? 1 : F < 1.3 ? 0.74 : 0.45); }
    e.s = (e.s || 0) + clamp(hed - e.s, -(w > 1e-3 || this.frenle ? 15 : 6.5) * dt, (e.s < 0 ? 9 : T.ivme) * dt); const dn = T.don * 1.55 * dt * clamp(Math.abs(e.s) / 1.8, w > 1e-3 && (!T.yak || e.yak > 0) ? 0.5 : 0, 1) * (e.s < 0 ? 0.6 : 1 - clamp((Math.abs(e.s) - 7) / 14, 0, 0.4)); let na = e.a + clamp(df, -dn, dn);
    const yol = e.s * dt, n = Math.max(1, Math.ceil(Math.abs(yol) / 0.18)); let git = 0;
    for (let i = 0; i < n; i++) {
      const c = Math.cos(na), s = Math.sin(na), x = e.x + c * yol / n, y = e.y + s * yol / n; let r = this.aracAdim(e, x, y, na); if (r.tik && na !== e.a) { na = e.a; r = this.aracAdim(e, x, y, na); }
      if (r.ez && Math.abs(e.s) > 1.8) { const [X, Y, o] = r.ez; m.o[Y][X] = null; (S.ezik = S.ezik || {})[X + '_' + Y] = 1; m.join(); FX.dust(X, Y, 12, '#8a6d4a'); Snd.play('kir'); this.shake = 5; e.s *= 0.9; if (T.yak) this.aracHasar(e, 0.4); if (!binek()) return 'idle'; this.see(); }
      if (r.can) { e.s = Math.min(e.s, 0.4); if (now_(this, 'dikU', 5)) this.say(r.can, ['Önüne bak!', 'Beni ezecektin!', 'Yavaş, burada insan var.'][rnd(0, 2)]); }
      const nx = x + (r.tik ? e.x - x : r.px), ny = y + (r.tik ? e.y - y : r.py); if (r.duv || r.tik) { const L = Math.hypot(r.px, r.py) || 1, v = r.tik ? Math.abs(e.s) : Math.max(0, -(r.px * c + r.py * s) / L * Math.sign(e.s)) * Math.abs(e.s); if (v > 0.6) e.tak = 1.1; if (v > 4.6) { this.shake = Math.min(12, v * 1.3); Snd.play('carp'); FX.dust(e.x + c * T.W / 2, e.y + s * T.W / 2, 10, '#8a8478'); FX.spark(Math.round(e.x + c * T.W / 2), Math.round(e.y + s * T.W / 2), 14, 8); this.aracHasar(e, Math.round((v - 3.6) * 1.1)); if (v > 8.5) for (const a of this.actors) if (a.icte) this.yaraAl(a, Math.round(v * (T.acik ? 0.8 : 0.4))); if (!binek()) return 'idle'; } e.s *= Math.max(0, 1 - (r.tik ? 1 : v / (Math.abs(e.s) + 0.01))); }
      git += Math.hypot(nx - e.x, ny - e.y); e.x = nx; e.y = ny; if (r.tik) break;
    }
    e.a = aciNorm(na); if (w > 1e-3 && !geri && git < 0.04 && Math.abs(e.s) < 4) { // köşeye takılınca boş yana kay
      const c = Math.cos(e.a), s = Math.sin(e.a), bos = (u, l) => { const r = this.aracItme(e, e.x + c * u - s * l, e.y + s * u + c * l, e.a); return !r.duv && !r.can; }; for (const l of Math.sin(df) >= 0 ? [1, -1] : [-1, 1]) if ((bos(0.35, l * 0.45) || bos(0.35, l * 0.9)) && bos(0, l * dt * 1.8)) { e.x -= s * l * dt * 1.8; e.y += c * l * dt * 1.8; git += dt * 1.8; break; }
    }
    if (this.aracHedef) { const A = this.aracHedef; e.kurt = Math.max(0, (e.kurt || 0) - dt); A.du = (A.du || 0) + dt; if (A.du > 0.9) { if (A.px !== undefined && Math.hypot(e.x - A.px, e.y - A.py) < 0.35) { if ((A.dn || 0) >= 4) { this.aracHedef = null; UI.toast('Araç buradan geçmiyor'); } else if (e.kurt <= 0) { const h0 = A[A.length - 1], dn = (A.dn || 0) + 1; e.kurt = 0.8; if (dn % 2 === 0) { this.aracYol(h0.x, h0.y); } if (this.aracHedef) this.aracHedef.dn = dn; } } if (this.aracHedef) { const B = this.aracHedef; B.px = e.x; B.py = e.y; B.du = 0; } } } else e.kurt = 0;
    this.ezme(e, T); if (!binek()) return 'idle';
    if (T.yak) { const y0 = e.yak; e.yak = Math.max(0, e.yak - git * T.yak - dt * 0.004); if (y0 > 0 && e.yak <= 0) { UI.toast('Benzin bitti', 'bad'); Snd.motor(0); } } S.km = (S.km || 0) + git; if (T.yak && e.yak > 0) Snd.motor(0.35 + Math.abs(e.s) / T.hiz, e.t); if (!sert && Math.abs(e.s) > 4 && Math.random() < dt * 14) FX.dust(e.x - Math.cos(e.a) * T.W / 2, e.y - Math.sin(e.a) * T.W / 2, 2, g === 'grass' ? '#6b6a48' : '#8d7a5c'); if (e.hp < 30 && T.yak && Math.random() < dt * 5) FX.dust(e.x + Math.cos(e.a) * T.W / 2.4, e.y + Math.sin(e.a) * T.W / 2.4, 2, '#3a3a3a');
    h.x = e.x; h.y = e.y; h.tx = Math.round(e.x); h.ty = Math.round(e.y); this.yon(h, Math.cos(e.a), Math.sin(e.a)); h.walk = 0; h.hiz_ = Math.abs(e.s); for (const a of this.actors) if (a.kind === 'party' && a !== h && a.icte) { a.x = h.x; a.y = h.y; a.tx = h.tx; a.ty = h.ty; a.path = []; }
    e.iz = (e.iz || 0) + git; if (e.iz > 1) { e.iz = 0; this.trail.unshift({ x: h.x, y: h.y }); this.trail.length = Math.min(this.trail.length, 12); } this.farlar(e, T); return git > 1e-4 ? 'move' : 'idle';
  },
  // Sürüş yardımı: gittiğin yön kapalıysa en yakın açık yöne kırar, açık yer yoksa çarpmadan yavaşlar
  surusYardim(e, T, want) {
    if (AYAR.surus === 0 || (e.kurt || 0) > 0 || Math.abs(aciNorm(want - e.a)) > 2.4) return null; const uz = clamp(Math.abs(e.s) * 0.5, 1, 4.6), acik = a => { const c = Math.cos(a), s = Math.sin(a); let d = 0; for (let u = 0.7; u <= uz + 0.01; u += 0.65) { const r = this.aracItme(e, e.x + c * u, e.y + s * u, a); if (r.can || r.tik || (r.duv && Math.hypot(r.px, r.py) > 0.16)) break; d = u; } return d; };
    const d0 = acik(want); if (d0 >= uz - 0.66) return null; let b = { a: want, d: d0, p: d0 }; for (const k of [0.22, 0.44, 0.7, 1]) for (const s of (e.yd || 1) > 0 ? [1, -1] : [-1, 1]) { const d = acik(want + k * s), p = d - k * 1.1; if (p > b.p + 0.2) b = { a: want + k * s, d, p, s }; } if (b.s) e.yd = b.s;
    return { a: b.a, v: Math.max(1.6, 1.4 + b.d * 2.1) };
  },
  farlar(e, T) { const am = this.amb(); if (!T.yak || am > 0.62 || e.yak <= 0) { if (this.aracF) { FX.L = FX.L.filter(l => !this.aracF.includes(l)); this.aracF = null; } return; } if (!this.aracF) this.aracF = [0, 1].map(() => ({ x: 0, y: 0, r: 5, t: 0, d: 1, col: [1, 0.9, 0.62] })); this.aracF.forEach((l, i) => { const u = i ? 7 : 3; l.x = e.x + Math.cos(e.a) * u; l.y = e.y + Math.sin(e.a) * u; l.r = i ? 6 : 4; l.t = 0.35; if (!FX.L.includes(l)) FX.L.push(l); }); },
  // Önüne çıkan: hızlıysan ezilir, yavaşsan itilir
  ezme(e, T) {
    const v = Math.abs(e.s), bl = (x, y) => this.map.blocked(x, y); for (const a of [...this.actors]) {
      if (a.kind !== 'foe' || Math.abs(a.x - e.x) > 3 || Math.abs(a.y - e.y) > 3 || !this.active(a) || (a.ezT || 0) > this.time) continue; const d = govdeUz(e, a.x, a.y); if (d > 0.28) continue;
      if (v > 2.4 && !this.isPassive(a) && canliMi(a)) {
        a.ezT = this.time + 0.55; const dev = a.type === 'dev' || a.type === 'ayi', n = Math.max(1, Math.round(v * T.ag * (0.8 + Math.random() * 0.4) * (dev ? 0.6 : 1))); this.text(a, '-' + n, '#ffcf5a'); FX.blood(a, a.x - e.x, a.y - e.y, 18, a.m.monster); Snd.play('agir'); this.shake = Math.max(this.shake, 5); a.sleep = 0; a.sers = 1.4; this.savur(a, e, 5 + v * 0.5); this.incit(a, n); if (a.m.hp > 0) this.uyandir(a); e.s *= dev ? 0.25 : T.ag < 2 ? 0.55 : 0.84; this.aracHasar(e, (dev ? 11 : 1.5) * (T.ag < 2 ? 1.6 : 1)); if (T.acik === 1 && v > 6 && Math.random() < 0.3) { this.yaraAl(this.hero(), rnd(2, 5)); this.uyar_('Sarsıldın'); } if (!binek()) return; continue;
      }
      if (v > 2.4 && !this.isPassive(a) && !canliMi(a)) { e.s = 0; this.temas(a); return; } const q = Math.hypot(a.x - e.x, a.y - e.y) || 1, [x, y] = itele(a.x + (a.x - e.x) / q * (0.3 - d), a.y + (a.y - e.y) / q * (0.3 - d), bl); if (!bl(Math.round(x), Math.round(y))) { a.x = x; a.y = y; a.tx = Math.round(x); a.ty = Math.round(y); }
    }
  },
  // Dokunulan yere sürmek için geniş gövdeyle yol bulur
  aracYol(x, y) {
    const e = binek(), m = this.map; let b = null, f, dolu;
    for (const gen of ARAC[e.t].r > 0.5 ? [1] : [1, 0]) { // önce geniş geçitler, olmazsa dar olanlar
      dolu = (i, j) => m.blocked(i, j) || !!gen && Math.hypot(i - e.x, j - e.y) > 1.8 && (m.blocked(i + 1, j) || m.blocked(i - 1, j) || m.blocked(i, j + 1) || m.blocked(i, j - 1)); f = flood(m, h_(e.x), h_(e.y), dolu, 90, true); b = null;
      for (const i of f.q) { const X = i % f.W, Y = i / f.W | 0, d = Math.hypot(X - x, Y - y) * 3 + f.dist[i] * 0.02; if (!b || d < b[0]) b = [d, X, Y]; } if (b && b[0] < 12) break;
    }
    if (!b || b[0] > 24) return UI.toast('Araçla oraya gidilmez'); const p = trace(f, b[1], b[2]); if (!p || !p.length) return; this.aracHedef = duzle({ x: e.x, y: e.y, tx: h_(e.x), ty: h_(e.y) }, p, dolu); this.fx.push({ type: 'mark', x: b[1], y: b[2], t: 0, d: 0.5 });
  },
});
const h_ = Math.round;

// ---------- KANCALAR ----------
{ const o = G.serbest; G.serbest = function (h, vx, vy, dt, sp) { return binek() && h === this.hero() ? this.sur(h, dt, vx, vy) : o.call(this, h, vx, vy, dt, sp); }; }
{ const o = G.yuru; G.yuru = function (a, dt, sp) { if (a.kind === 'party' && binek()) { if (a === this.hero()) return this.sur(a, dt, 0, 0); if (a.icte) return 'idle'; sp = Math.max(sp, 6); } return o.call(this, a, dt, sp); }; }
{ const o = G.tap; G.tap = function (x, y, a, tam) { if (!binek() || this.mode !== 'explore' || UI.paused()) return o.call(this, x, y, a, tam); Snd.init(); if (a && a.kind === 'party') return this.in_(); this.aracYol(x, y); }; }
{ const o = G.walkTo; G.walkTo = function (x, y, near, then, tam) { if (binek()) { this.aracYol(x, y); return true; } return o.call(this, x, y, near, then, tam); }; }
{ const o = G.usable; G.usable = function (e) { return e && e.arac ? true : o.call(this, e); }; }
{ const o = G.use; G.use = function (q) { const e = q.arac ? S.arac[q.arac] : surulur(q) ? aracDur(q) : null; return e ? UI.aracAc(e, q) : o.call(this, q); }; }
{ const o = G.yakin; G.yakin = function () {
  if (binek()) return this.kur ? null : { d: 0, n: `${ARAC[binek().t].n}: in`, f: () => this.in_() }; const w = o.call(this); if (this.is || this.kur) return w; const b = this.aracYakin(); if (!b) return w; const [d, e, q] = b; if (w && w.d === 0) return w;
  return w && w.d < 0.9 && !surulur(q) && !q.arac ? w : { d: 0.6 + d * 0.2, n: e.hurda ? `${ARAC[e.t].n} hurdası` : ARAC[e.t].n, f: () => UI.aracAc(e, q) };
}; }
{ const o = G.noiseR; G.noiseR = function () { const e = binek(); if (!e) return o.call(this); const T = ARAC[e.t], v = Math.abs(e.s || 0) / T.hiz; return (T.yak ? e.yak > 0 ? T.gur * (0.5 + v * 0.5) : 2 : 1.2 + T.gur * v) * (1 - FX.rain * 0.25); }; }
{ const o = G.gizliMi; if (o) G.gizliMi = function () { return binek() ? false : o.call(this); }; }
{ const o = G.focus; G.focus = function () { const e = binek(); if (!e || this.mode !== 'explore' || UI.talking()) return o.call(this); const u = (e.s || 0) * 0.32; return iso(e.x + Math.cos(e.a) * u, e.y + Math.sin(e.a) * u); }; }
{ const o = G.dusmanAn; G.dusmanAn = function (a, dt, hazir) {
  const e = binek(); if (!e || a.sers > 0 || a.yorgun > 0 || !a.av) return o.call(this, a, dt, hazir); const T = ARAC[e.t], d = govdeUz(e, a.x, a.y); a.vb = (a.vb || 0) - dt; a.hz = 0; if (d > 0.85 || Math.abs(e.s) > 4) return; a.path = []; a.tk = 0.2; this.face(a, e.x, e.y); if (a.vb > 0) return; a.vb = 1.25 + Math.random() * 0.4; this.animate(a, 'atk', 0.6); const dev = a.type === 'dev' || a.type === 'ayi';
  if (Math.random() < (T.acik || (e.hp < 40 ? 0.3 : 0))) return this.yaraAl(this.hero(), Math.ceil(this.canliHasar(a, this.hero(), wpn(a)) * (T.acik === 1 ? 1 : 0.6))); Snd.play('tas'); this.text({ x: e.x, y: e.y }, '-' + (dev ? 9 : 3), '#c9b48a'); this.shake = Math.max(this.shake, 3); this.aracHasar(e, dev ? 9 : 3);
}; }
for (const k of ['vur', 'it', 'doldur']) { const o = G[k]; G[k] = function (...a) { if (binek()) { this.vurBas = 0; return false; } return o.apply(this, a); }; }
{ const o = startCombat; startCombat = async function (...a) { if (binek()) G.in_(1); return o.apply(this, a); }; }
{ const o = UI.gameOver; UI.gameOver = function (n) { if (S) S.binek = 0; Snd.motor(0); document.body.classList.remove('surus'); return o.call(this, n); }; }
{ const o = pass; pass = h => o(G.mode === 'travel' && G.yolK ? h * G.yolK : h); }
for (const k of ['travel', 'yolda']) { const o = G[k]; G[k] = async function (...a) { // haritadan yolculuk araçla üç kat kısa sürer
  const e = binek(); if (!e) return o.apply(this, a); const T = ARAC[e.t], [X, Y] = k === 'travel' ? WORLD[a[0]].at : a, ben = Math.hypot(e.x - X, e.y - Y) * 1.25 * T.yak, hepsi = S.party.length <= T.koltuk; if (ben > e.yak) return UI.toast(`Yol ${Math.ceil(ben)} litre ister, depoda ${Math.floor(e.yak)} var`); const x0 = e.x, y0 = e.y; S.binek = 0; this.yolK = hepsi ? (T.yak ? 0.33 : 0.6) : 1; document.body.classList.remove('surus'); for (const q of this.actors) q.icte = 0; Snd.motor(0);
  try { await o.apply(this, a); } finally { this.yolK = 0; } const h = this.hero(); if (!h) return; if (Math.hypot(h.x - x0, h.y - y0) < 2) { S.binek = e.k; this.actors.filter(q => q.kind === 'party').forEach((q, i) => { q.icte = i < T.koltuk; }); document.body.classList.add('surus'); return; }
  e.yak = Math.max(0, e.yak - ben); e.s = 0; const f = flood(this.map, h.tx, h.ty, (x, y) => this.map.blocked(x, y), 14, true); for (const i of f.q) { const x = i % f.W, y = i / f.W | 0; if (f.dist[i] < 2) continue; let ok = 0; for (const an of [0, Math.PI / 2]) { const r = this.aracItme(e, x, y, an); if (!r.px && !r.py && !r.duv && govdeUz({ ...e, x, y, a: an }, h.x, h.y) > 0.5) { e.x = x; e.y = y; e.a = an; ok = 1; break; } } if (ok) break; } this.aracKoy(e); UI.toast(`${T.n} yanında duruyor`); save();
}; }
// Benzin pompası
{ const o = G.hasat; G.hasat = function (x, y) { const q = this.map.in(x, y) && this.map.o[y][x]; if (!q || q.t !== 'yakit') return o.call(this, x, y); const k = x + '_' + y, P = S.pompa = S.pompa || {}; return { n: 'Benzin çek', z: 0.4, f: () => { if ((P[k] || 0) >= 5) return UI.toast('Bu pompa kurumuş'); this.ugras(x, y, 'Benzin çekiliyor', 2.6, null, () => { P[k] = (P[k] || 0) + 1; give('benzin'); this.text({ x, y }, '+1 Benzin Bidonu', '#e8d3a0'); if (P[k] >= 5) UI.toast('Son damlası da çıktı'); }, () => Snd.play('su')); } }; }; }

// ---------- PANEL ----------
Object.assign(UI, {
  aracAc(e, o) {
    if (binek()) return; const T = ARAC[e.t], h = G.hero(), en = G.engelBin(e), tut = () => { S.arac[e.k] = e; }, yer = [Math.round(e.x), Math.round(e.y)], is = (n, s, f, ses) => { this.close(); G.ugras(...yer, n, s, null, () => { tut(); f(); save(); UI.eyT = null; if (!tehlike()) this.aracAc(e, o); }, () => Snd.play(ses)); };
    const cv = el('canvas', 'aracres'); cv.width = 300; cv.height = 170; { const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.translate(150, T.W > 2 ? 112 : 118); const z = T.W > 2 ? 1.5 : 2.2; c.scale(z, z); const K = G.zoom; AracM.ciz(c, { ...e, a: 0.35 }, 0, 0, 1); G.zoom = K; }
    const cub = (n, v, t, az) => `<div class="olcu${az ? ' az' : ''}"><span>${n}</span><b>${t}</b><i><u style="width:${clamp(v, 0, 100)}%"></u></i></div>`, hrd = 3, bak = el('div', 'aracb', e.hurda ? '<p class="read">Motoru dağılmış, bir daha çalışmaz. Sökersen işe yarar parça çıkar.</p>' : cub('Durum', e.hp, `%${Math.round(e.hp)}`, e.hp < 30) + (T.depo ? cub('Benzin', e.yak / T.depo * 100, `${Math.round(e.yak)} / ${T.depo} litre`, e.yak < 5) : '') + `<p class="role">${T.depo ? (e.aku ? 'Aküsü çalışıyor. ' : '<b class="bad">Aküsü ölü. </b>') : 'Benzin istemez, ses çıkarmaz. '}${T.koltuk} kişilik.</p>${en ? `<p class="bad">${en}.</p>` : ''}`);
    const B = [], b = (n, f, ok = true, ana) => B.push(Object.assign(el('button', 'btn' + (ana ? ' main' : ''), n, f), { disabled: !ok }));
    if (e.hurda) { const g = aletBul(['levye', 'balyoz', 'kazma']); b(e.sok ? 'Söküldü' : g ? 'Sök' : 'Elle sök', () => is('Sökülüyor', g ? 4.5 : 9, () => { e.sok = 1; const P = [['hurda', rnd(5, 9)], ['civi', rnd(2, 6)]]; if (Math.random() < 0.3) P.push(['aku', 1]); if (Math.random() < 0.45) P.push(['benzin', 1]); P.forEach(([id, q], i) => { give(id, q); G.text({ x: yer[0], y: yer[1] + i * 0.01 }, `+${q} ${ITEMS[id].n}`, '#e8d3a0'); }); G.gurultu(...yer, 8); }, 'tas'), !e.sok, 1); }
    else { b('Bin', () => { this.close(); tut(); G.bin(e); }, !en, 1); if (e.hp < 96) b(`Tamir et (${hrd} hurda)`, () => is('Tamir ediliyor', 3.2, () => { take('hurda', hrd); e.hp = Math.min(100, e.hp + 18 + ustaLv('tamir') * 2); usta('tamir', 3); }, 'cekic'), has('hurda', hrd)); if (T.depo && e.yak < T.depo - 2) b(`Benzin koy (${S.inv.benzin || 0})`, () => is('Dolduruluyor', 1.6, () => { take('benzin'); e.yak = Math.min(T.depo, e.yak + 10); }, 'su'), has('benzin')); if (!e.aku) b(`Akü tak (${S.inv.aku || 0})`, () => is('Akü takılıyor', 2.4, () => { take('aku'); e.aku = 1; Snd.play('good'); }, 'cekic'), has('aku')); }
    if (e.t !== 'bisiklet') { if (e.al) b('Bagaj', () => { tut(); this.depo(Object.assign(e, { ad: `${T.n} bagajı` })); }); else if (o && (o.lt || o.loot)) b('Bagajı ara', () => { Snd.play('loot'); this.loot(o.name || 'Bagaj', G.loot(o)); }, (G.loot(o) || []).length > 0); }
    if (!e.hurda && ['car', 'kamyonet', 'jip'].includes(e.t) && this.rest) b('İçinde uyu', () => this.rest({ arac: e })); this.modal(T.n, [cv, bak], B, 'small aracp');
  },
});
{ const o = UI.eylem; UI.eylem = function () { o.call(this); const e = binek(), a = !!e && G.mode === 'explore' && !this.paused(); let g = $('gosterge'); if (!g) { g = el('div'); g.id = 'gosterge'; g.hidden = true; document.body.append(g); } g.hidden = !a; if (!a) { if (e) Snd.motor(0); return; } const T = ARAC[e.t], t = `<b>${Math.round(Math.abs(e.s || 0) * 6)}</b><span>km/sa</span>${T.depo ? `<i class="${e.yak < 5 ? 'az' : ''}"><u style="width:${e.yak / T.depo * 100}%"></u></i><small>Benzin</small>` : ''}<i class="${e.hp < 30 ? 'az' : ''}"><u style="width:${e.hp}%"></u></i><small>Durum</small>`; if (t !== this.gosT) { this.gosT = t; g.innerHTML = t; } }; }
// Motor sesi: hıza göre incelen alçak uğultu
Snd.motor = function (v, t) {
  if (!this.ctx) return; if (!this.mo) { if (!v) return; const o = this.ctx.createOscillator(), p = this.ctx.createOscillator(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); o.type = 'sawtooth'; p.type = 'square'; f.type = 'lowpass'; f.frequency.value = 320; g.gain.value = 0; o.connect(f); p.connect(f); f.connect(g); g.connect(this.master); o.start(); p.start(); this.mo = { o, p, f, g }; }
  const n = this.ctx.currentTime, k = t === 'motor' ? 1.7 : t === 'traktor' ? 0.7 : 1; this.mo.g.gain.setTargetAtTime(v ? 0.075 : 0, n, 0.12); if (v) { this.mo.o.frequency.setTargetAtTime((30 + v * 48) * k, n, 0.15); this.mo.p.frequency.setTargetAtTime((15 + v * 24) * k, n, 0.15); this.mo.f.frequency.setTargetAtTime(220 + v * 420, n, 0.15); }
};
{ const o = Snd.play; Snd.play = function (id) { if (id === 'mars') { for (let i = 0; i < 4; i++) setTimeout(() => this.tone(70, 95, 0.09, 0.22, 'sawtooth'), i * 110); setTimeout(() => this.noise(0.35, 300, 0.5), 460); return; } if (id === 'carp') { this.noise(0.35, 1100, 0.9); this.tone(120, 35, 0.3, 0.7); setTimeout(() => this.noise(0.2, 3600, 0.3, 'highpass'), 60); return; } return o.call(this, id); }; }
Object.assign(CODEX, { araclar: { g: 'Hayatta kalma', n: 'Araçlar', t: 'Yolda duran araçların çoğu hurda, birkaçı hâlâ çalışır. Yanında dur ve bak: durumu, benzini ve aküsü yazar. Hurdaları sökersen parça, bazen akü ve benzin çıkar.\n\nBenzin eski pompalarda, garajlarda ve bagajlarda bulunur. Akü bulamazsan tezgâhta yaparsın.\n\nMotor sesi çok uzaktan duyulur. Hızlı giderken Suskunları ezersin ama araç da yıpranır. Durursan etrafını sararlar. Bisiklet ve motosiklet seni açıkta bırakır; bisikletin sesi neredeyse yoktur.\n\nAsfaltta hızlı, otta yavaş gidersin. Jip ve traktör araziden etkilenmez. Aracın içinde uyuyabilir, bagajında eşya taşıyabilirsin.' } });
