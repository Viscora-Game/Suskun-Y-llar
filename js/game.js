'use strict';
// Keşif, kamera, çizim döngüsü ve girdi.

const cheb = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const sleep = ms => new Promise(r => setTimeout(r, G.fast ? 0 : ms));

// (x0,y0) ile (x1,y1) arasında görüş var mı? Uçlar engel sayılmaz.
function los(m, x0, y0, x1, y1) {
  let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy, x = x0, y = y0;
  for (;;) {
    if ((x !== x0 || y !== y0) && (x !== x1 || y !== y1) && m.opaque(x, y)) return false;
    if (x === x1 && y === y1) return true;
    const e2 = 2 * e; if (e2 >= dy) { e += dy; x += sx; } if (e2 <= dx) { e += dx; y += sy; }
  }
}
// Arama. diag açıkken uzaklık metredir: düz adım 1, çapraz adım 1,4. { dist, prev } döner.
// Diziler havuzdan gelir; f.q uzaklığa göre sıralı kareler. Sonuç sekiz arama boyunca geçerlidir.
const POOL = []; let poolI = 0;
const YON4 = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10]], YON8 = [...YON4, [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]];
function flood(m, sx, sy, blocked, max = 999, diag = false) {
  const W = m.w, N = W * m.h; let b = POOL[poolI = (poolI + 1) % 10]; if (!b || b.dist.length !== N) b = POOL[poolI] = { dist: new Float64Array(N).fill(-1), prev: new Int32Array(N).fill(-1), q: [], W }; else for (const i of b.q) { b.dist[i] = -1; b.prev[i] = -1; }
  const { dist, prev } = b, q = b.q = [], D = diag ? YON8 : YON4, K = [[sy * W + sx]], M = Math.round(max * 10); dist[sy * W + sx] = 0;
  for (let c10 = 0; c10 < K.length; c10++) for (const c of K[c10] || []) {
    if (Math.round(dist[c] * 10) !== c10) continue; q.push(c); const x = c % W, y = (c / W) | 0;
    for (const [a, e, g] of D) {
      const nx = x + a, ny = y + e, n = ny * W + nx, d = c10 + g;
      if (d > M || !m.in(nx, ny) || (dist[n] >= 0 && dist[n] * 10 <= d + 0.01) || blocked(nx, ny)) continue;
      if (a && e && (m.blocked(nx, y) || m.blocked(x, ny))) continue;
      dist[n] = d / 10; prev[n] = c; (K[d] || (K[d] = [])).push(n);
    }
  }
  return b;
}
// Gövde yarıçapı (metre): karakter bu kadar yer kaplar
const GOVDE = 0.28;
// (x0,y0)-(x1,y1) arası gövdeyle dümdüz yürünebilir mi?
function duzYol(x0, y0, x1, y1, bl) {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 0.2), R = GOVDE - 0.02;
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / (n || 1), y = y0 + (y1 - y0) * i / (n || 1); for (const a of [-R, R]) for (const b of [-R, R]) if (bl(Math.round(x + a), Math.round(y + b))) return false; }
  return true;
}
// Kare kare yolu düz çizgilere indirir
function duzle(a, p, bl) {
  const out = []; let x = a.x, y = a.y, i = 0; if (!p || !p.length) return p || [];
  if (!duzYol(x, y, p[0].x, p[0].y, bl)) { out.push({ x: a.tx, y: a.ty }); x = a.tx; y = a.ty; }
  while (i < p.length) { let j = i; while (j + 1 < p.length && j - i < 24 && duzYol(x, y, p[j + 1].x, p[j + 1].y, bl)) j++; out.push(p[j]); x = p[j].x; y = p[j].y; i = j + 1; }
  return out;
}
// Noktayı dolu karelerin dışına iter; duvar boyunca kaymayı da bu sağlar
function itele(x, y, bl) {
  for (let t = 0; t < 3; t++) {
    let ok = true; const X = Math.round(x), Y = Math.round(y);
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      if (!bl(X + i, Y + j)) continue; const px = clamp(x, X + i - 0.5, X + i + 0.5), py = clamp(y, Y + j - 0.5, Y + j + 0.5), dx = x - px, dy = y - py, d = Math.hypot(dx, dy);
      if (d >= GOVDE) continue; ok = false; if (d > 1e-6) { x = px + dx / d * GOVDE; y = py + dy / d * GOVDE; } else { x -= i * GOVDE; y -= j * GOVDE; }
    }
    if (ok) break;
  }
  return [x, y];
}
function trace(f, x, y) {
  let c = y * f.W + x; if (f.dist[c] < 0) return null;
  const p = []; while (f.prev[c] >= 0) { p.push({ x: c % f.W, y: (c / f.W) | 0 }); c = f.prev[c]; }
  return p.reverse();
}

const G = {
  mode: 'title', map: null, actors: [], fx: [], bodies: [], time: 0, sneak: false, zoom: 1.35, cam: { x: 0, y: 0 }, pan: { x: 0, y: 0 },
  hover: null, keys: {}, fast: false, trail: [], shake: 0,

  hero() { return this.actors.find(a => a.kind === 'party' && a.id === 'oyuncu'); },
  world() { return S.world[S.map] || (S.world[S.map] = { loot: {}, dead: {}, bodies: [] }); },

  // S.map her zaman 'dunya': bütün vadi tek haritadır
  enter(id, pos) {
    const m = this.map = MAPS.dunya(); S.map = 'dunya'; this.place = null;
    const w = this.world(); this.actors = []; this.fx = []; FX.P = []; FX.L = []; this.bodies = w.bodies; this.pan = { x: 0, y: 0 }; this.intent = null;
    const N = m.w * m.h; this.k = new Float32Array(N); this.seen = new Uint8Array(N); this.vis = new Uint8Array(N); this.light = new Float32Array(N); this.dark = new Float32Array(N).fill(1);
    for (const key in S.fog) { const c = +key, FW = m.w >> 2, X = c % FW * 4, Y = (c / FW | 0) * 4; for (let y = Y; y < Math.min(m.h, Y + 4); y++) for (let x = X; x < Math.min(m.w, X + 4); x++) this.seen[y * m.w + x] = 1; }
    for (const l of m.lights) { const R = l.t === 'candle' ? 4 : 7; for (let y = Math.max(0, l.y - R); y <= Math.min(m.h - 1, l.y + R); y++) for (let x = Math.max(0, l.x - R); x <= Math.min(m.w - 1, l.x + R); x++) { const d = Math.hypot(x - l.x, y - l.y); if (d < R && los(m, l.x, l.y, x, y)) this.light[y * m.w + x] += (1 - d / R) * 0.95; } }
    for (const r of m.rooms) if (!r.open) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) this.dark[y * m.w + x] = 0.72;
    const [sx, sy] = pos || m.start; this.trail = []; Ground.reset(m); this.placeParty(sx, sy);
    if (!Object.keys(S.kok || {}).length && !this.demo) kokGun();
    m.foes.forEach((f, i) => { if (w.dead[i] && !(f.re && S.day - w.dead[i] >= f.re)) return; delete w.dead[i]; this.dusmanKoy(f, i); });
    this.refresh(); this.mode = 'explore'; this.see(true); this.snapCam(); Ground.warm(this.cam.x, this.cam.y, this.W / 2 / this.zoom, this.H / 2 / this.zoom);
    S.pos = [sx, sy]; this.safe = [sx, sy]; this.inTrig = null; this.last = null; this.setPlace(sx, sy); this.fade(1); save(); UI.hud();
  },
  setPlace(x, y) {
    const id = this.map.placeAt(x, y); if (id === this.place) return; this.place = id; Snd.setHum(id === 'pompa' && !S.flags.finalSavas); if (!id) return;
    if (!S.visited[id]) { gainXp(8); S.fresh.harita = 1; } S.visited[id] = 1; S.known[id] = 1; UI.banner(WORLD[id].n); if (!this.demo) isSay('paket', id); UI.hud();
    const L = this.actors.filter(a => a.kind === 'party' && BARKS[a.id] && BARKS[a.id][id] && !S.barks[a.id + id]); if (L.length) { const a = L[rnd(0, L.length - 1)]; S.barks[a.id + id] = 1; setTimeout(() => { if (S && this.mode === 'explore' && S.party.includes(a.m)) this.say(a, BARKS[a.id][id]); }, 1800); }
  },
  say(a, txt) { this.fx = this.fx.filter(f => f.type !== 'say'); this.fx.push({ type: 'say', a, txt, t: 0, d: 2 + txt.length * 0.07 }); },
  // Bir düşman grubunu dövüşmeden dünyadan çıkarır
  banish(g, body) { const w = this.world(); for (const a of this.actors.filter(a => a.kind === 'foe' && a.g === g)) { w.dead[a.key] = S.day; if (body) w.bodies.push({ x: a.tx, y: a.ty, mon: a.m.monster ? a.type : 0, look: a.m.look, items: [] }); } this.actors = this.actors.filter(a => !(a.kind === 'foe' && a.g === g)); },
  actor(kind, id, x, y, m, extra) { return { kind, id, x, y, tx: x, ty: y, path: [], dir: 1, walk: 0, t0: Math.random() * 9, m, ...extra }; },
  placeParty(sx, sy) {
    this.actors = this.actors.filter(a => a.kind !== 'party');
    const f = flood(this.map, sx, sy, (x, y) => this.map.blocked(x, y), 4), spots = [];
    for (const i of f.q) spots.push([f.dist[i], i % f.W, (i / f.W) | 0]);
    spots.sort((a, b) => a[0] - b[0]);
    S.party.forEach((m, i) => { const p = spots[Math.min(i, spots.length - 1)]; this.actors.push(this.actor('party', m.id, p[1], p[2], m)); });
    this.trail = [];
  },
  syncParty() {
    const h = this.hero();
    this.actors = this.actors.filter(a => a.kind !== 'party' || S.party.includes(a.m));
    for (const m of S.party) if (!this.actors.some(a => a.m === m)) {
      const npc = this.actors.find(a => a.kind === 'npc' && a.id === 'npc_' + m.id);
      this.actors.push(this.actor('party', m.id, npc ? npc.x : h.tx, npc ? npc.y : h.ty, m));
    }
    this.refresh(); UI.hud(); save();
  },
  refresh() {
    this.actors = this.actors.filter(a => a.kind !== 'npc');
    for (const n of this.map.npcs) if (!n.if || n.if()) this.actors.push(this.actor('npc', n.id, n.x, n.y, { n: n.n, look: n.look, s: {} }, { npc: n }));
    UI.hud();
  },
  removeObj(id) { const m = this.map; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.o[y][x] && m.o[y][x].id === id) m.o[y][x] = null; this.see(); },
  active(a) { return a.kind !== 'foe' || !(a.hidden && a.hidden()); },
  at(x, y, skip) { return this.actors.find(a => a !== skip && a.tx === x && a.ty === y && this.active(a)); },

  see(instant) {
    const m = this.map; this.vis.fill(0); const day = this.amb();
    for (const a of this.actors) {
      if (a.kind !== 'party' || (a.id !== 'oyuncu' && this.mode !== 'combat')) continue; const R = a.id === 'oyuncu' ? (day > 0.6 ? 17 : 13 + (a.m.bas && a.m.bas.id === 'raymigfer' ? 4 : 0)) : 8, X = Math.round(a.x), Y = Math.round(a.y);
      for (let y = Math.max(0, Y - R); y <= Math.min(m.h - 1, Y + R); y++) for (let x = Math.max(0, X - R); x <= Math.min(m.w - 1, X + R); x++) {
        const i = y * m.w + x; if (!this.vis[i] && Math.hypot(x - X, y - Y) <= R && los(m, X, Y, x, y)) { this.vis[i] = 1; if (!this.seen[i]) { this.seen[i] = 1; S.fog[(y >> 2) * (m.w >> 2) + (x >> 2)] = 1; } }
      }
    }
    if (instant) this.fade(1);
  },
  // Günün saatine göre [parlaklık, r, g, b]
  sky() {
    const K = [[0, 0.4, 118, 140, 205], [5, 0.4, 118, 140, 205], [7, 0.82, 255, 205, 170], [9.5, 1, 255, 247, 230], [16.5, 1, 255, 244, 222], [19, 0.85, 255, 198, 158], [21, 0.46, 130, 145, 205], [24, 0.4, 118, 140, 205]], h = S ? S.hour : 9; let i = 0; while (i < K.length - 2 && h >= K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3, 4].map(j => a[j] + (b[j] - a[j]) * t);
  },
  amb() { return this.sky()[0] * (1 - FX.rain * 0.16); },
  fade(f) {
    const m = this.map, h = this.hero(), am = this.amb(); if (!h) return; const X = Math.round(h.x), Y = Math.round(h.y), R = 30, lamp = clamp(0.95 - am, 0, 0.5);
    for (let y = Math.max(0, Y - R); y < Math.min(m.h, Y + R); y++) for (let x = Math.max(0, X - R); x < Math.min(m.w, X + R); x++) {
      const i = y * m.w + x; let t = 0;
      if (this.vis[i]) { const d = Math.hypot(x - h.x, y - h.y), dk = this.dark[i]; t = am * dk + this.light[i] * (1.15 - am * 0.75) + (d < 6 ? (1 - d / 6) * (lamp + (1 - dk) * 0.5) : 0); for (const l of FX.L) { const q = Math.hypot(x - l.x, y - l.y); if (q < l.r) t += (1 - q / l.r) * (1 - l.t / l.d) * 0.7; } if (C && C.burn) for (const b of C.burn) { const q = Math.hypot(x - b.x, y - b.y); if (q < 5) t += (1 - q / 5) * 0.22; } t = Math.min(1.08, t); }
      else t = this.seen[i] ? am * 0.42 * this.dark[i] + this.light[i] * 0.12 : am * 0.17;
      this.k[i] += (t - this.k[i]) * f;
    }
    for (const r of m.rooms) {
      if (Math.abs(r.x - X) > 50 || Math.abs(r.y - Y) > 50) continue; let v = 0; for (let x = r.x; x < r.x + r.w; x++) for (const y of [r.y, r.y + r.h - 1]) v = Math.max(v, this.k[y * m.w + x]);
      for (let y = r.y; y < r.y + r.h; y++) for (const x of [r.x, r.x + r.w - 1]) v = Math.max(v, this.k[y * m.w + x]);
      r.k += (Math.min(v, am) - r.k) * f; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (x === r.x || y === r.y || x === r.x + r.w - 1 || y === r.y + r.h - 1) { const i = y * m.w + x; if (this.k[i] < r.k * 0.8) this.k[i] = r.k * 0.8; }
      const inside = h.x > r.x - 0.6 && h.x < r.x + r.w - 0.4 && h.y > r.y - 0.6 && h.y < r.y + r.h - 0.4, behind = !inside && h.x < r.x + r.w && h.y < r.y + r.h && h.x > r.x - 6 && h.y > r.y - 6;
      r.in = inside; r.a += ((inside || this.mode === 'combat' ? 0 : behind ? 0.25 : 1) - r.a) * f;
    }
  },

  // ---------- HAREKET ----------
  walkTo(x, y, near, then, tam) {
    const h = this.hero(), m = this.map, occ = new Set(this.actors.filter(o => o.kind !== 'party' && this.shown(o)).map(o => o.ty * m.w + o.tx)), bl = (a, b) => m.blocked(a, b) || occ.has(b * m.w + a);
    this.intent = null;
    if (near && cheb({ x: h.tx, y: h.ty }, { x, y }) <= 1) { h.path = []; this.intent = then; this.face(h, x); return true; }
    const f = flood(m, h.tx, h.ty, bl, 999, true); let best = null;
    if (near) { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const X = x + a, Y = y + b; if (!m.in(X, Y)) continue; const d = f.dist[Y * m.w + X]; if (d >= 0 && (!best || d + (a && b ? 0.5 : 0) < best.d)) best = { x: X, y: Y, d: d + (a && b ? 0.5 : 0) }; } }
    else if (f.dist[y * m.w + x] >= 0) best = { x, y };
    if (!best) return false;
    h.path = duzle(h, trace(f, best.x, best.y), bl); if (tam && !near) { const [X, Y] = itele(clamp(tam.x, x - 0.49, x + 0.49), clamp(tam.y, y - 0.49, y + 0.49), bl), L = h.path, o = L[L.length - 2] || h; if (L.length && duzYol(o.x, o.y, X, Y, bl)) L[L.length - 1] = { x: X, y: Y }; else L.push({ x: X, y: Y }); } this.intent = then ? () => { this.face(h, x); then(); } : null; this.pan = { x: 0, y: 0 };
    return true;
  },
  face(a, x, y) { if (y === undefined) y = a.y; if (x !== a.x || y !== a.y) a.want = dirAng(x - a.x, y - a.y); const s = (x - a.x) - ((y === undefined ? a.y : y) - a.y); if (s) a.dir = s > 0 ? 1 : -1; },
  stepActor(a, dt, speed) {
    const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy), s = speed * dt; a.run = speed > 2.6;
    if (d <= s) {
      a.x = a.tx; a.y = a.ty;
      if (a.path.length) { const n = a.path.shift(); a.tx = n.x; a.ty = n.y; a.want = dirAng(a.tx - a.x, a.ty - a.y); const v = (a.tx - a.x) - (a.ty - a.y); if (v) a.dir = v > 0 ? 1 : -1; a.walk = 1; return 'step'; }
      a.walk = 0; return 'idle';
    }
    a.x += dx / d * s; a.y += dy / d * s; a.walk = 1; this.adimla(a, s); return 'move';
  },

  // Keşif yürüyüşü: konum süreklidir, tx/ty yalnızca üstünde durulan kareyi söyler
  yuru(a, dt, speed) {
    let s = speed * dt, git = 0; a.run = speed > 2.6;
    while (s > 0 && a.path.length) {
      const n = a.path[0], dx = n.x - a.x, dy = n.y - a.y, d = Math.hypot(dx, dy); if (d > 0.02) this.yon(a, dx, dy);
      if (d <= s) { a.x = n.x; a.y = n.y; a.path.shift(); s -= d; git += d; } else { a.x += dx / d * s; a.y += dy / d * s; git += s; s = 0; }
    }
    return this.adim(a, git);
  },
  // Bacak döngüsü alınan yola bağlıdır: ayak yerde kaymaz
  adimla(a, git) { a.adimi = ((a.adimi === undefined ? hash(a.t0, 3) : a.adimi) + git / (a.run ? 1.85 : a.kind === 'party' && this.sneak ? 1 : 0.9)) % 1; },
  yon(a, dx, dy) { a.want = dirAng(dx, dy); const v = dx - dy; if (Math.abs(v) > 0.01) a.dir = v > 0 ? 1 : -1; },
  adim(a, git) { a.tx = Math.round(a.x); a.ty = Math.round(a.y); if (git < 1e-5) { a.walk = 0; return 'idle'; } a.walk = 1; this.adimla(a, git); a.metre = (a.metre || 0) + git; if (a.metre >= 1) { a.metre -= 1; return 'step'; } return 'move'; },
  // Tuş ya da çubukla serbest yürüyüş. vx, vy dünya yönü
  serbest(h, vx, vy, dt, speed) {
    const m = this.map, L = this.actors.filter(o => o.kind !== 'party' && this.shown(o) && Math.abs(o.x - h.x) < 3 && Math.abs(o.y - h.y) < 3), bl = (x, y) => m.blocked(x, y), d = Math.hypot(vx, vy), x0 = h.x, y0 = h.y; h.run = speed > 2.6;
    let x = h.x + vx / d * speed * dt, y = h.y + vy / d * speed * dt;
    for (const o of L) { const e = Math.hypot(x - o.x, y - o.y); if (e < 0.55 && e > 1e-6) { x = o.x + (x - o.x) / e * 0.55; y = o.y + (y - o.y) / e * 0.55; } }
    [x, y] = itele(x, y, bl); if (bl(Math.round(x), Math.round(y))) { x = x0; y = y0; }
    h.x = x; h.y = y; this.yon(h, vx, vy); const g = Math.hypot(x - x0, y - y0); return this.adim(h, g < speed * dt * 0.08 ? 0 : g);
  },

  update(dt) {
    if (!S || !this.map) { this.time += dt; return; }
    if (FX.freeze > 0) { FX.freeze -= dt; dt *= 0.12; } FX.update(dt);
    this.time += dt;
    for (const a of this.actors) { if (a.ang === undefined) a.ang = a.want !== undefined ? a.want : hash(a.hx || a.x, a.hy || a.y, 12) * 1.8 + 0.4; if (a.want !== undefined) { let d = a.want - a.ang; d -= Math.round(d / T2) * T2; a.ang += Math.abs(d) < 0.05 ? d : d * Math.min(1, dt * 13); } }
    for (const a of this.actors) { if (a.anim && (a.anim.q += dt / a.anim.d) >= 1) a.anim = null; if (a.hurt) a.hurt = Math.max(0, a.hurt - dt * 3); }
    this.fx = this.fx.filter(f => (f.t += dt) < f.d); this.shake = Math.max(0, this.shake - dt * 14);
    if (!this.map) return;
    this.fade(Math.min(1, dt * 7)); { const h = this.hero(); if (h) FX.ambient(dt, this.map, (x, y) => Math.abs(x - h.x) < 18 && Math.abs(y - h.y) < 18 && this.vis[y * this.map.w + x]); }
    { const wet = S.day * 24 + S.hour > 34 && hash(Math.floor(S.hour / 3) + S.day * 8, 5) > 0.68 ? 1 : 0; FX.rain += clamp(wet - FX.rain, -dt * 0.15, dt * 0.15); if (wet && FX.rain > 0.8 && Math.random() < dt * 0.03) { FX.bolt = 1; setTimeout(() => Snd.noise(1.8, 160, 0.5), 700); } if (Math.abs((this.rs || 0) - FX.rain) > 0.1) { this.rs = FX.rain; Snd.setRain(FX.rain); } }
    if (this.mode === 'combat') { for (const a of this.actors) this.stepActor(a, dt, 7); return; }
    if (this.mode !== 'explore' || UI.paused()) return;
    { const H = Math.floor(S.hour); pass(dt / 45); if (Math.floor(S.hour) !== H) { UI.hud(); this.see(); if (S.hunger >= 95) for (const m of S.party) m.hp = Math.max(3, m.hp - 2); } }
    const h = this.hero(), sp = (this.sneak ? 1.9 : 3.8) * (this.yvs || 1);
    const K = this.keys, a = K.jx !== undefined ? K.jx : (K.d ? 1 : 0) - (K.a ? 1 : 0), b = K.jx !== undefined ? K.jy : (K.s ? 1 : 0) - (K.w ? 1 : 0); let st;
    if (a || b) { this.intent = null; h.path = []; this.pan = { x: 0, y: 0 }; st = this.serbest(h, a + b, b - a, dt, sp); } else st = this.yuru(h, dt, sp);
    if (st === 'step') { this.trail.unshift({ x: h.x, y: h.y }); this.trail.length = Math.min(this.trail.length, 12); if (!this.sneak) { Snd.play('step'); const g = this.map.g[h.ty][h.tx]; if (['dirt', 'ash', 'field'].includes(g) && FX.rain < 0.3) FX.dust(h.x, h.y, 2); if (g === 'ford' || FX.rain > 0.5) FX.dust(h.x, h.y, 3, '#9fb8bb'); } }
    { const key = h.tx + '_' + h.ty; if (key !== this.last) { this.last = key; this.onTile(h.tx, h.ty); } }
    if (this.mode !== 'explore' || UI.paused()) return;
    if (st === 'idle' && this.intent) { const f = this.intent; this.intent = null; f(); if (this.mode !== 'explore') return; }
    // yoldaşlar iz takip eder
    this.actors.filter(a => a.kind === 'party' && a !== h).forEach((a, i) => {
      const g = this.trail[(i + 1) * 2 - 1];
      a.tk = (a.tk || 0) - dt;
      if (g && a.tk <= 0 && Math.hypot(a.x - h.x, a.y - h.y) > 1.4 + i * 0.9) {
        a.tk = 0.3; const bl = (x, y) => this.map.blocked(x, y);
        if (duzYol(a.x, a.y, g.x, g.y, bl)) a.path = [{ x: g.x, y: g.y }]; else { const p = trace(flood(this.map, a.tx, a.ty, bl, 60, true), Math.round(g.x), Math.round(g.y)); if (p) a.path = duzle(a, p, bl).slice(0, 3); }
      }
      this.yuru(a, dt, sp * (cheb(a, h) > 5 ? 1.7 : 1.08));
    });
    this.gezinme(dt, h);
    this.det = (this.det || 0) - dt; if (this.det <= 0) { this.det = 0.15; this.detect(); }
  },
  onTile(x, y) {
    this.see(); S.pos = [x, y]; const m = this.map; this.setPlace(x, y); if ((this.steps = (this.steps || 0) + 1) % 15 === 0) save();
    const L = m.triggers.filter(t => x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h && t.if()), t = L[0];
    if (!L.some(q => q.block)) this.safe = [x, y];
    if (t && t !== this.inTrig) { this.inTrig = t; this.hero().path = []; this.intent = null; t.run(); } else this.inTrig = t || null;
  },
  fightGroup(g, opts) {
    const first = this.actors.filter(a => a.kind === 'foe' && [].concat(g).includes(a.g));
    if (!first.length) { const w = this.map.onWin[g]; if (w) w(); return; }
    const near = this.actors.filter(a => a.kind === 'foe' && !first.includes(a) && this.active(a) && !this.isPassive(a) && !a.sleep && first.some(f => cheb(a, f) < 6 && los(this.map, a.tx, a.ty, f.tx, f.ty)));
    startCombat([...first, ...near], opts);
  },
  alarm(g) { this.fightGroup(g); },
  finalFight() { S.flags.finalSavas = 1; Snd.setHum(0); Snd.play('scream'); this.fightGroup(['koro', 'salon']); },
  stepBack() { this.placeParty(...this.safe); this.see(true); this.last = null; this.inTrig = null; },

  // ---------- ETKİLEŞİM ----------
  objAt(x, y) { const o = this.map.in(x, y) && this.map.o[y][x]; return o && o.root ? o.root : o; },
  // Döşeme eşyası boşaldıktan beş gün sonra yeniden biraz dolar
  loot(o) { const w = this.world(), k = o.x + '_' + o.y; if (o.oto) { w.lg = w.lg || {}; if (w.loot[k] && !w.loot[k].length && S.day - (w.lg[k] || 0) >= 5) delete w.loot[k]; if (!w.loot[k]) w.lg[k] = S.day; } return w.loot[k] || (o.loot ? (w.loot[k] = clone(o.loot)) : o.lt ? (w.loot[k] = ganimet(...o.lt)) : null); },
  usable(o) { return !!(o && !(o.once && S.flags[o.once]) && (o.loot || o.lt || o.act || o.dlg || o.note || o.say || o.pano || o.forge || o.kamp || o.kok !== undefined)); },
  use(o) {
    if (o.kok !== undefined) return kokAc(o.kok); if (o.pano) return UI.pano(o.pano); if (o.forge) return UI.demir(); if (o.kamp) return UI.kamp();
    if (o.loot || o.lt) { Snd.play('loot'); UI.loot(o.name, this.loot(o)); }
    else if (o.act === 'craft') UI.craft(); else if (o.act === 'rest') UI.rest();
    else if (o.note) { addNote(o.note); UI.note(o.note); } else if (o.dlg) UI.dlg(o.dlg); else if (o.say) UI.toast(o.say);
  },
  talk(a) {
    if (a.kind === 'party') { if (DLG[a.id]) UI.dlg(a.id); return; }
    const k = a.npc.dlg(); if (k) UI.dlg(k); else { const L = a.npc.say || ['...']; a.npc.i = ((a.npc.i === undefined ? rnd(0, 9) : a.npc.i) + 1) % L.length; this.face(a, this.hero().x, this.hero().y); this.say(a, L[a.npc.i]); }
  },
  tap(x, y, a, tam) {
    if (UI.paused()) return;
    if (this.mode === 'combat') return combatTap(x, y, a);
    if (this.mode !== 'explore') return;
    const h = this.hero(); Snd.init(); if (this.atis) return this.at_(x, y);
    if (a && a !== h) {
      if (a.kind === 'foe') {
        if (this.isPassive(a)) { if (a.dlg) this.walkTo(a.tx, a.ty, true, () => UI.dlg(a.dlg)); return; }
        const surprise = this.sneak || a.sleep; const D = cheb(a, h), W = esya(h.m.weapon), men = W && !W.melee && h.m.weapon.mag > 0 ? W.range : 2; if (D > men) return this.walkTo(a.tx, a.ty, true, () => this.fightGroup(a.g, { surprise: this.sneak && !a.av })); return this.fightGroup(a.g, { surprise: surprise && !a.av });
      }
      this.walkTo(a.tx, a.ty, true, () => this.talk(a)); return;
    }
    const b = this.bodies.find(b => b.x === x && b.y === y && b.items.length);
    if (b) return this.walkTo(x, y, true, () => { Snd.play('loot'); UI.loot('Ceset', b.items); });
    const o = this.objAt(x, y);
    if (this.usable(o)) { if (!this.walkTo(o.x, o.y, true, () => this.use(o))) UI.toast('Oraya ulaşamıyorsun'); return; }
    if (!this.map.in(x, y) || this.map.blocked(x, y)) return;
    if (this.walkTo(x, y, false, null, tam)) this.fx.push({ type: 'mark', x: tam ? tam.x : x, y: tam ? tam.y : y, t: 0, d: 0.5 });
  },
  yakin() {
    const h = this.hero(); if (!h) return null; let b = null; const q = (d, n, f) => { if (d <= 1.5 && (!b || d < b.d)) b = { d, n, f }; };
    for (const a of this.actors) if (a.kind === 'npc') q(cheb(a, h), a.m.n, () => this.talk(a)); else if (a.kind === 'foe' && a.dlg && this.active(a) && a.passive && a.passive()) q(cheb(a, h) + 0.1, a.m.n, () => this.tap(a.tx, a.ty, a));
    for (const o of this.bodies) if (o.items.length) q(cheb(o, h) + 0.2, 'Ceset', () => UI.loot('Ceset', o.items));
    for (let y = h.ty - 1; y <= h.ty + 1; y++) for (let x = h.tx - 1; x <= h.tx + 1; x++) { const o = this.objAt(x, y); if (!this.usable(o) || ((o.loot || (o.lt && this.world().loot[o.x + '_' + o.y])) && !this.loot(o).length)) continue; q(cheb({ x, y }, h) + (o.note && S.notes.includes(o.note) ? 0.4 : 0), o.name || 'Bak', () => this.use(o)); } return b;
  },
  nearest() { const n = this.yakin(); if (n) { UI.eyT = null; n.f(); } },
  async travel(id) {
    const h = this.hero(); if (this.actors.some(a => a.kind === 'foe' && this.active(a) && !this.isPassive(a) && !a.sleep && cheb(a, h) < 11)) return UI.toast('Yakında düşman var');
    UI.veil(true); this.mode = 'travel'; pass(travelHours(id)); await sleep(1500); h.path = []; this.placeParty(...WORLD[id].at); this.mode = 'explore'; this.last = null; this.inTrig = null; this.see(true); this.snapCam(); Ground.warm(this.cam.x, this.cam.y, this.W / 2 / this.zoom, this.H / 2 / this.zoom); UI.hud(); UI.veil(false); save();
  },

  // ---------- KAMERA VE ÇİZİM ----------
  focus() {
    const a = this.mode === 'combat' && C && C.active ? C.active : this.hero() || this.lastHero; if (!a) return { x: 0, y: 0 };
    const s = this.speaker; if (s && UI.talking()) return iso((a.x + s.x) / 2, (a.y + s.y) / 2); return iso(a.x, a.y);
  },
  cy() { this.cyv = this.cyv === undefined ? 0.5 : this.cyv + ((UI.talking() ? 0.36 : this.mode === 'combat' ? 0.45 : 0.5) - this.cyv) * 0.08; return Math.round(this.H * this.cyv); },
  snapCam() { this.cam = this.focus(); },
  toScreen(x, y) { const p = iso(x, y); return { x: (p.x - this.cam.x - this.pan.x) * this.zoom + this.W / 2, y: (p.y - this.cam.y - this.pan.y) * this.zoom + this.cyp }; },
  toTile(sx, sy) { const a = ((sx - this.W / 2) / this.zoom + this.cam.x + this.pan.x) / 32, b = ((sy - this.cyp) / this.zoom + this.cam.y + this.pan.y) / 16; const x = (a + b) / 2, y = (b - a) / 2; return { x: Math.round(x), y: Math.round(y), tam: { x, y } }; },
  pick(sx, sy) {
    const t = this.toTile(sx, sy); let best = null;
    for (const a of this.actors) {
      if (!this.shown(a)) continue; const p = this.toScreen(a.x, a.y), big = a.type === 'koro' || a.type === 'ana' ? 1.7 : 1, dx = (sx - p.x) / this.zoom, dy = (sy - p.y) / this.zoom;
      if (Math.abs(dx) < 15 * big && dy < 8 && dy > -54 * big && (!best || a.x + a.y > best.x + best.y)) best = a;
    }
    return { ...t, a: best };
  },
  shown(a) { if (!this.active(a)) return false; if (a.kind === 'party') return true; const m = this.map, i = Math.round(a.y) * m.w + Math.round(a.x); return !!this.vis[i]; },
  resize() { const d = Math.min(2, window.devicePixelRatio || 1); this.W = innerWidth; this.H = innerHeight; this.dpr = d; this.cv.width = this.W * d; this.cv.height = this.H * d; if (!this.userZoom) this.zoom = this.zoomRaw = this.snapZoom(this.W < 600 ? 1.1 : 1.3); else this.zoom = this.snapZoom(this.zoomRaw); },

  render() {
    const c = this.c, m = this.map; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#06090d'; c.fillRect(0, 0, this.W, this.H);
    const cyp = this.cyp = this.cy(); if (!m) return;
    const f = this.focus(); this.cam.x += (f.x - this.cam.x) * 0.1; this.cam.y += (f.y - this.cam.y) * 0.1;
    const q = this.shake * AYAR.sars; c.translate(Math.round(this.W / 2) + (Math.random() - 0.5) * q, cyp + (Math.random() - 0.5) * q); c.scale(this.zoom, this.zoom); { const z = this.zoom * this.dpr; c.translate(-Math.round((this.cam.x + this.pan.x) * z) / z, -Math.round((this.cam.y + this.pan.y) * z) / z); }
    const cx = this.cam.x + this.pan.x, cy = this.cam.y + this.pan.y, vx = this.W / 2 / this.zoom, y0 = cy - cyp / this.zoom, y1 = y0 + this.H / this.zoom, h = this.lastHero = this.hero() || this.lastHero, fight = this.mode === 'combat', L = [];
    Ground.draw(c, cx - vx, y0, cx + vx, y1);
    // ışık haritası: kare başına bir nokta, yumuşatılarak çarpılır
    const N = 64, ox = Math.round((cx / 32 + (y0 + y1) / 32) / 2) - 32, oy = Math.round(((y0 + y1) / 32 - cx / 32) / 2) - 32; if (!this.lm) { this.lm = document.createElement('canvas'); this.lm.width = this.lm.height = N; this.lc = this.lm.getContext('2d'); this.li = this.lc.createImageData(N, N); }
    const D = this.li.data; for (let j = 0, i = 0; j < N; j++) for (let e = 0; e < N; e++, i += 4) { const X = ox + e, Y = oy + j, k = m.in(X, Y) ? Math.min(1, this.k[Y * m.w + X]) : 0; D[i] = 5 + k * 250; D[i + 1] = 7 + k * 248; D[i + 2] = 11 + k * 244; D[i + 3] = 255; }
    this.lc.putImageData(this.li, 0, 0); c.save(); const lp = iso(ox - 0.5, oy - 0.5); c.imageSmoothingEnabled = true; c.globalCompositeOperation = 'multiply'; c.transform(32, 16, -32, 16, lp.x, lp.y); c.drawImage(this.lm, 0, 0); c.restore();
    // görünen kareler
    const d0 = Math.floor((cx - vx - 100) / 32), d1 = Math.ceil((cx + vx + 100) / 32), s0 = Math.floor(y0 / 16) - 2, s1 = Math.ceil((y1 + 130) / 16);
    for (let s = s0; s <= s1; s++) for (let d = d0 + ((d0 ^ s) & 1); d <= d1; d += 2) {
      const x = (s + d) / 2, y = (s - d) / 2; if (!m.in(x, y)) continue; const o = m.o[y][x]; if (!o) continue; const k = this.k[y * m.w + x]; if (k < 0.03) continue;
      L.push({ d: x + y, o, X: (x - y) * 32, Y: (x + y) * 16, k });
    }
    this.overlay(c, h);
    for (const b of this.bodies) { if (Math.abs(b.x - h.x) > 26 || Math.abs(b.y - h.y) > 26) continue; const k = this.k[b.y * m.w + b.x]; if (k > 0.02) { const p = iso(b.x, b.y); drawCorpse(c, p.x, p.y, b, k); } }
    for (const r of m.rooms) if (!r.open && r.a > 0.02 && r.k > 0.02 && Math.abs(r.x - h.x) < 50 && Math.abs(r.y - h.y) < 50) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { const X = (x - y) * 32, Y = (x + y) * 16; if (Math.abs(X - cx) < vx + 40 && Y > y0 && Y < y1 + 80) L.push({ d: x + y + 0.5, r, x, y, X, Y }); }
    for (const a of this.actors) if (Math.abs(a.x - h.x) < 26 && Math.abs(a.y - h.y) < 26 && this.shown(a)) L.push({ d: a.x + a.y + 0.15, a });
    if (this.aracCiz && !this.demo) this.aracCiz(L); L.sort((a, b) => a.d - b.d); if (this.golgeler) this.golgeler(c, L); const canli = L.filter(i => i.a).map(i => ({ ...iso(i.a.x, i.a.y), d: i.d })); const near = m.rooms.filter(r => r.in);
    for (const i of L) {
      if (i.f) i.f(c);
      else if (i.r) { c.globalAlpha = i.r.a; drawRoofTile(c, i.X, i.Y, i.r, i.r.k, i.x, i.y); c.globalAlpha = 1; }
      else if (i.a) this.drawActor(c, i.a);
      else {
        const o = i.o, dx = o.x - h.x, dy = o.y - h.y, front = dx > -0.6 && dy > -0.6 && dx + dy > 0.4 && dx + dy < 6 && Math.abs(dx - dy) < 3.4;
        const wall = o.t === 'wall' || o.t === 'window' || o.t === 'barikat' || o.t === 'kirikcam' || o.t === 'door' || o.t === 'palisade', inRoom = wall && near.some(r => (o.y === r.y + r.h - 1 && o.x >= r.x && o.x < r.x + r.w) || (o.x === r.x + r.w - 1 && o.y >= r.y && o.y < r.y + r.h));
        const low = wall && (fight || front || inRoom); if (!wall && (front || (fight && ['tree', 'tent', 'parcab', 'bus', 'vagon', 'lokomotif', 'kamyon', 'karavan', 'konteyner', 'silo', 'tower'].includes(o.t))) && ['tree', 'tank', 'tent', 'shelf', 'books', 'locker', 'fridge', 'parcab', 'rock', 'tower', 'radio', 'silo', 'kok', 'heykel', 'bus', 'vagon', 'lokomotif', 'kamyon', 'karavan', 'konteyner'].includes(o.t)) c.globalAlpha = 0.42;
        if (c.globalAlpha === 1 && this.orter && this.orter(o, i.X, i.Y, canli)) c.globalAlpha = 0.5; drawObj(c, o, i.X, i.Y, i.k, this.time, low); c.globalAlpha = 1;
      }
    }
    FX.draw(c, false);
    // gökyüzü rengi bütün sahneyi boyar, ışıklar üstüne eklenir
    const [, sr, sg, sb] = this.sky(), am = this.amb(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgb(${sr | 0},${sg | 0},${sb | 0})`; c.fillRect(cx - vx - 20, y0 - 20, vx * 2 + 40, y1 - y0 + 40); c.globalCompositeOperation = 'source-over'; if (this.bulut) this.bulut(c, cx - vx, y0, vx * 2, y1 - y0, am);
    c.globalCompositeOperation = 'lighter'; const glow = (x, y, z, R, col, a) => { const p = iso(x, y), Y = p.y - z, g = c.createRadialGradient(p.x, Y, 2, p.x, Y, R); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.4, `rgba(${col},${a * 0.38})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(p.x - R, Y - R, R * 2, R * 2); };
    const str = 1.25 - am * 0.8;
    for (const l of m.lights) {
      if (Math.abs(l.x - h.x) > 26 || Math.abs(l.y - h.y) > 26) continue; const k = Math.min(1, this.k[l.y * m.w + l.x]); if (k < 0.1 || !this.vis[l.y * m.w + l.x] || (l.t === 'core' && S.flags.finalSavas)) continue;
      const fl = l.t === 'fire' || l.t === 'candle' ? 0.86 + Math.sin(this.time * 9 + l.x) * 0.07 + Math.sin(this.time * 23 + l.y) * 0.05 : 1; if (l.t === 'lamp') glow(l.x, l.y, 62, 120, '255,205,120', 0.34 * str); else glow(l.x, l.y, 18, (l.t === 'candle' ? 90 : 190) * fl, l.t === 'core' ? '60,150,215' : l.t === 'radio' ? '70,190,140' : '235,120,42', (l.t === 'radio' ? 0.2 : 0.42) * str * fl);
    }
    if (am < 0.7 && h) glow(h.x, h.y, 26, 130, '225,160,90', (0.7 - am) * 0.55);
    for (const l of FX.L) glow(l.x, l.y, 20, l.r * 34, l.col.map(v => Math.min(255, v * 140) | 0).join(','), 0.6 * (1 - l.t / l.d)); if (C && C.burn) for (const b of C.burn) glow(b.x, b.y, 12, 75 + Math.sin(this.time * 11 + b.x) * 8, '240,110,35', 0.22);
    FX.draw(c, true); c.globalCompositeOperation = 'source-over';
    this.labels(c, h); this.drawFx(c); c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); FX.screen(c, this.W, this.H, this.time, cx, cy, am < 0.6);
  },
  drawActor(c, a) {
    const m = this.map, p = iso(a.x, a.y), k = Math.max(0.34, this.k[Math.round(a.y) * m.w + Math.round(a.x)]) * 1.1;
    if (C && C.active === a) { c.strokeStyle = a.side === 'party' ? '#e9b04c' : '#c8483c'; c.lineWidth = 2; c.beginPath(); c.ellipse(p.x, p.y, 20 + Math.sin(this.time * 5) * 1.5, 10, 0, 0, 7); c.stroke(); }
    const o = { t: this.time + a.t0, adim: a.adimi, v: a.gv === undefined ? a.gv = hash(a.hx || 0, a.hy || 0, 6) * 10 | 0 : a.gv, walk: a.walk, dir: a.dir, ang: a.ang, run: a.run, sit: a.sit, k, act: a.anim ? a.anim.type : '', q: a.anim ? a.anim.q : 0, atk: a.anim ? Math.sin(a.anim.q * Math.PI) : 0, ready: (this.mode === 'combat' && a.unit) || a.hazir, armor: a.m.look ? worn(a.m) : '', hurt: a.hurt > 0, down: a.down, sleep: a.sleep || (a.type === 'koro' && !S.flags.finalSavas), sneak: a.kind === 'party' && this.sneak && !C, weapon: a.m.weapon && a.kind !== 'npc' ? silahGor(a.m.weapon) : null };
    if (a.m.hayvan) drawHayvan(c, p.x, p.y, a.type, o); else if (a.m.monster) drawSuskun(c, p.x, p.y, a.type, o); else { drawPerson(c, p.x, p.y, LOOKS[a.m.look], o); if (o.act === 'atk' && !Pix.golge) this.savrul(c, p, a, o.q); }
  },
  // Yakın dövüş silahının havada bıraktığı yay
  savrul(c, p, a, q) {
    const w = a.m.weapon, it = w && w.id !== 'yumruk' ? ITEMS[w.id] : null; if (!it || !it.melee || w.dur <= 0 || q < 0.3 || q > 0.78) return; const dur = it.reach > 1 && w.id !== 'zincir', agir = it.ap > 3, ang = a.ang || 0, R = dur ? 52 : agir ? 44 : it.ap < 3 ? 29 : 37, u = clamp((q - 0.3) / 0.3, 0, 1), s = clamp((q - 0.42) / 0.36, 0, 1), Q = PS, nok = (t, r, z) => { const e = ang + t; return [Math.round((p.x + Math.cos(e) * r) / Q) * Q, Math.round((p.y - Math.sin(e) * r * -0.5 - z) / Q) * Q]; };
    c.save(); if (dur) { for (let i = 0; i < 14; i++) { const [x, y] = nok(0, 16 + (R - 6) * u * i / 13, 28); c.globalAlpha = (1 - s) * i / 13 * 0.8; c.fillStyle = i > 9 ? '#ffffff' : '#cfdcdf'; c.fillRect(x, y, Q * 2, Q); } }
    else for (let i = 0; i < 46; i++) { const k = i / 45; if (k > u || k < s) continue; const t = 1.25 - k * 2.5, al = (k - s) / Math.max(0.05, u - s), kal = agir ? 5 : 3; for (let j = 0; j < kal; j++) { const [x, y] = nok(t, R - j * 2.6, 40 - k * 24); c.globalAlpha = al * (j ? 0.42 - j * 0.07 : 0.9); c.fillStyle = j ? '#b9cbd0' : '#ffffff'; c.fillRect(x, y, Q * 2, Q); } }
    c.restore();
  },
  overlay(c, h) {
    const dia = (x, y, col, s = 1) => { const p = iso(x, y); poly(c, col, [p.x, p.y - 16 * s, p.x + 32 * s, p.y, p.x, p.y + 16 * s, p.x - 32 * s, p.y]); };
    if (this.mode === 'explore' && h.walk && this.actors.some(a => a.kind === 'foe' && cheb(a, h) < 16 && this.active(a) && !this.isPassive(a))) { const p = iso(h.x, h.y), R = this.noiseR(); c.strokeStyle = 'rgba(217,210,192,.22)'; c.lineWidth = 1.5; c.setLineDash([5, 6]); c.beginPath(); c.ellipse(p.x, p.y, R * 45, R * 22.6, 0, 0, 7); c.stroke(); c.setLineDash([]); }
    if (C && C.input) combatOverlay(c, dia);
  },
  labels(c, h) {
    c.textAlign = 'center'; const m = this.map, T = (t, x, y, col, s = 12) => { c.font = `600 ${s}px Bahnschrift,"Roboto Condensed","Arial Narrow",sans-serif`; c.lineWidth = 3.5; c.strokeStyle = 'rgba(6,9,12,.85)'; c.lineJoin = 'round'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
    if (UI.talking()) return;
    if (this.mode === 'explore') {
      const hv = this.hover; let nm = null;
      for (let y = Math.max(0, Math.round(h.y) - 7); y < Math.min(m.h, h.y + 8); y++) for (let x = Math.max(0, Math.round(h.x) - 7); x < Math.min(m.w, h.x + 8); x++) {
        const o = m.o[y][x]; if (!this.usable(o) || !this.vis[y * m.w + x]) continue; if ((o.loot || (o.lt && this.world().loot[o.x + '_' + o.y])) && !this.loot(o).length) continue; if (o.note && S.notes.includes(o.note)) continue;
        const e_ = Math.hypot(x - h.x, y - h.y); if (o.oto && e_ > 5) continue; const p = iso(x, y), d = cheb({ x, y }, h), b = Math.sin(this.time * 4 + x) * 2, top = ['shelf', 'locker', 'door'].includes(o.t) ? 56 : 36;
        { const s = o.oto ? 3 : 5; c.globalAlpha = o.oto ? clamp((5 - e_) / 1.5, 0, 0.85) : 1; poly(c, o.oto ? '#d8cfb4' : '#e9b04c', [p.x, p.y - top - s + b, p.x + s * 0.8, p.y - top + b, p.x, p.y - top + s + b, p.x - s * 0.8, p.y - top + b]); c.globalAlpha = 1; }
        if (o.name) { const over = hv && hv.x === x && hv.y === y, e = over ? -1 : Math.hypot(x - h.x, y - h.y); if ((over || d <= 1.5) && (!nm || e < nm.e)) nm = { e, n: o.name, x: p.x, y: p.y - top - 11 + b }; }
      }
      if (nm) T(nm.n, nm.x, nm.y, '#e8e0cc');
      for (const b of this.bodies) if (b.items.length && cheb(b, h) < 7) { const p = iso(b.x, b.y); poly(c, '#e9b04c', [p.x, p.y - 23, p.x + 4, p.y - 18, p.x, p.y - 13, p.x - 4, p.y - 18]); }
    }
    for (const a of this.actors) {
      if (!this.shown(a)) continue; const p = iso(a.x, a.y), big = a.type === 'koro' || a.type === 'ana' ? 46 : a.type === 'dev' ? 20 : 0;
      if (a.kind === 'npc' && (cheb(a, h) < 3 || (this.hover && this.hover.a === a))) T(a.m.n, p.x, p.y - 60, '#e8d3a0');
      if (this.mode === 'explore' && a.kind === 'foe') { if (a.av) T('!', p.x, p.y - 68 - big, '#ff6048', 26); else if (a.alert) { T('?', p.x, p.y - 66 - big, '#f0b24a', 22); c.fillStyle = 'rgba(6,9,12,.8)'; c.fillRect(p.x - 13, p.y - 62 - big, 26, 4); c.fillStyle = '#f0b24a'; c.fillRect(p.x - 12, p.y - 61 - big, 24 * Math.min(1, a.sus), 2); } else if (a.sleep && cheb(a, h) < 9) T('z', p.x + 8 + Math.sin(this.time * 2) * 2, p.y - 52, '#9aa8ac', 13); }
      if ((this.mode === 'combat' && a.unit && (a.m.hp < a.m.max || a.down || (C && C.active === a) || (this.hover && this.hover.a === a) || a.stun || a.guard)) || (this.mode === 'explore' && a.canT > 0)) {
        const w = 34, hp = clamp(a.m.hp / a.m.max, 0, 1), y = p.y - 64 - big; c.fillStyle = 'rgba(6,9,12,.85)'; c.fillRect(p.x - w / 2 - 1, y - 1, w + 2, 6); c.fillStyle = a.side === 'party' ? '#8aa565' : '#c04a3c'; c.fillRect(p.x - w / 2, y, w * hp, 4);
        const tag = a.down ? 'YERDE' : a.stun ? 'SAĞIR' : a.guard ? 'SİPER' : a.m.bleed ? 'KANAMA' : ''; if (tag) T(tag, p.x, y - 4, '#e8d3a0', 10);
      }
    }
  },
  animate(a, type, d) { a.anim = { type, d, q: 0 }; },
  text(a, txt, col = '#f1e9d6') { this.fx.push({ type: 'text', x: a.x, y: a.y, txt, col, t: 0, d: 1.3, o: this.fx.filter(f => f.type === 'text' && f.t < 0.4 && f.x === a.x && f.y === a.y).length * 14 }); },
  drawFx(c) {
    for (const f of this.fx) {
      const q = f.t / f.d, p = iso(f.x, f.y);
      if (f.type === 'text') { c.globalAlpha = Math.min(1, (1 - q) * 2.5); c.font = '700 16px Bahnschrift,"Roboto Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(6,9,12,.9)'; c.strokeText(f.txt, p.x, p.y - 68 - q * 24 - f.o); c.fillStyle = f.col; c.fillText(f.txt, p.x, p.y - 68 - q * 24 - f.o); }
      else if (f.type === 'say') { const e = iso(f.a.x, f.a.y); c.globalAlpha = Math.min(1, f.t * 4, (1 - q) * 6); c.font = 'italic 14px Constantia,"Palatino Linotype",Georgia,serif'; c.textAlign = 'center'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = 'rgba(6,9,12,.9)'; const W = f.txt.split(' '), R = ['']; for (const w of W) { if ((R[R.length - 1] + w).length > 30) R.push(''); R[R.length - 1] += w + ' '; } { const g = Math.max(...R.map(l => c.measureText(l.trim()).width)) / 2 + 8, X = this.cam.x + this.pan.x, V = this.W / 2 / this.zoom; e.x = clamp(e.x, X - V + g, Math.max(X - V + g, X + V - g)); } R.forEach((l, i) => { const y = e.y - 66 - (R.length - 1 - i) * 17; c.strokeText(l.trim(), e.x, y); c.fillStyle = '#efe6d2'; c.fillText(l.trim(), e.x, y); }); }
      else if (f.type === 'mark') { c.globalAlpha = 1 - q; c.strokeStyle = '#e9b04c'; c.lineWidth = 2; c.beginPath(); c.ellipse(p.x, p.y, 16 * (1 - q * 0.6), 8 * (1 - q * 0.6), 0, 0, 7); c.stroke(); }
      else if (f.type === 'shot') { const e = iso(f.x2, f.y2); c.globalAlpha = 1 - q; ln(c, f.col, 2, p.x + Math.sign(e.x - p.x) * 24, p.y - 36, e.x, e.y - 26); }
      else if (f.type === 'wave') { c.globalAlpha = (1 - q) * 0.8; c.strokeStyle = f.col || '#d9c9c0'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(p.x, p.y - 10, f.r * 45 * Math.max(0, q - i * 0.12), f.r * 22 * Math.max(0, q - i * 0.12), 0, 0, 7); c.stroke(); } }
      c.globalAlpha = 1;
    }
  },

  start() {
    this.cv = document.getElementById('game'); this.c = this.cv.getContext('2d'); this.resize(); addEventListener('resize', () => this.resize());
    const P = new Map(); let moved = 0, pinch = 0; const cv = this.cv;
    cv.addEventListener('pointerdown', e => { P.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = P.size > 1 ? 99 : 0; pinch = 0; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* sentetik olay */ } });
    cv.addEventListener('pointermove', e => {
      const o = P.get(e.pointerId); if (e.pointerType === 'mouse' && this.map) this.hover = this.pick(e.clientX, e.clientY);
      if (!o) return; const dx = e.clientX - o.x, dy = e.clientY - o.y;
      if (P.size === 2) { o.x = e.clientX; o.y = e.clientY; const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) this.setZoom(this.zoomRaw * d / pinch); pinch = d; return; }
      if (moved < 9 && Math.hypot(dx, dy) < 9) return; moved = 99; this.pan.x -= dx / this.zoom; this.pan.y -= dy / this.zoom; o.x = e.clientX; o.y = e.clientY;
    });
    const up = e => { if (!P.delete(e.pointerId)) return; if (moved < 9 && e.type === 'pointerup' && this.map) { this.touch = e.pointerType !== 'mouse'; const t = this.pick(e.clientX, e.clientY); this.tap(t.x, t.y, t.a, t.tam); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); this.setZoom(this.zoomRaw * (e.deltaY < 0 ? 1.12 : 0.89)); }, { passive: false });
    const code = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' };
    addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT') return; if (code[e.code]) { this.keys[code[e.code]] = 1; return; } if (e.repeat) return;
      if (e.code === 'Escape') { if (this.atis) { this.atis = null; return UI.araclar(); } return $('modal').hidden && !UI.paused() && this.mode === 'explore' ? UI.menu() : UI.close(); }
      if (UI.paused()) { const n = +e.key; if (n) UI.pickOption(n - 1); return; }
      if (this.mode === 'explore') { if (e.code === 'KeyE') this.nearest(); if (e.code === 'KeyC') UI.toggleSneak(); if (e.code === 'KeyI') UI.bag(); if (e.code === 'KeyK') UI.people(); if (e.code === 'KeyJ') UI.journal(); if (e.code === 'KeyM') UI.world(); if (e.code === 'KeyB') this.atisMod(); }
      else if (this.mode === 'combat') { if (e.code === 'Space') { e.preventDefault(); endTurn(); } if (e.code === 'KeyR') doReload(); if (e.code === 'KeyF') yakinGec(); if (e.code === 'KeyT' && C && C.input && !C.busy && C.units.some(iknaOlur)) { C.mode = C.mode === 'sus' ? null : 'sus'; C.sel = null; UI.combat(); } if (e.code === 'KeyQ') kac(); }
    });
    addEventListener('contextmenu', e => { if (e.target === cv) e.preventDefault(); }); addEventListener('keyup', e => { if (code[e.code]) this.keys[code[e.code]] = 0; }); addEventListener('blur', () => { this.keys = {}; });
    let last = performance.now(); const loop = t => { const dt = Math.min(0.05, (t - last) / 1000); last = t; requestAnimationFrame(loop); this.update(dt); this.render(); }; requestAnimationFrame(loop);
    const keep = () => { if (S && this.mode === 'explore') save(); }; addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
    UI.title();
  },
  // Sanat pikselleri ekranda hep tam sayı boyutta dursun
  snapZoom(z) { const u = PS * this.dpr; return Math.max(1, Math.round(clamp(z, 0.75, 3) * u)) / u; },
  setZoom(z) { this.zoomRaw = clamp(z, 0.75, 3); this.zoom = this.snapZoom(z); this.userZoom = true; },
};
