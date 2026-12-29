'use strict';
// Tarayıcısız kontrol: node test/kontrol.js
// Diyalog bağlantıları, haritalarda ulaşılabilirlik ve loot kimlikleri.
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = ['data', 'esya', 'story', 'hikaye2', 'maps', 'bolgeler', 'vadi', 'mahalle', 'art', 'terrain0', 'voksel0', 'mobilya', 'fx', 'game'].map(f => f.endsWith('0') ? fs.readFileSync(path.join(__dirname, '../js/' + f.slice(0, -1) + '.js'), 'utf8').split('\n{\n  const old = drawObj')[0] : fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8')).join('\n');
const run = `
const errs = [], cakis = []; { const p0 = GameMap.prototype.put; GameMap.prototype.put = function (x, y, t, e) { const M = VOX[t], X = x + this.at[0], Y = y + this.at[1], [w, d] = M ? e && e.r ? [M.d, M.w] : [M.w, M.d] : [1, 1]; for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) { const q = this.in(X + i, Y + j) && this.o[Y + j][X + i]; if (q && (M || q.root || VOX[q.t]) && !['bush', 'tree', 'reed', 'bones'].includes(q.t)) cakis.push(t + ' ' + X + ',' + Y + ' üstüne ' + (q.root ? q.root.t : q.t) + ' ' + q.x + ',' + q.y); if (M && ['road', 'wood', 'tile'].includes(this.g[Y + j]?.[X + i])) cakis.yol = (cakis.yol || []).concat(t + ' ' + X + ',' + Y); } return p0.call(this, x, y, t, e); }; } const UI = new Proxy({}, { get: () => () => {} }), PS = 4 / 3, Pix = {}, codexOk = 1;
S = newState('Test', 'muhafiz', { str: 5, agi: 3, per: 4, cha: 4 });
for (const [k, n] of Object.entries(DLG)) {
  G.kars = { w: 'kizil', pul: 5, zor: 5, t: '', c: CUMLE[0], son: '' }; if (typeof n.t === 'function') n.t(); const opts = typeof n.o === 'function' ? n.o() : n.o;
  if (!opts || !opts.length) errs.push('Seçeneksiz düğüm: ' + k);
  for (const o of opts) {
    const go = typeof o.go === 'function' ? o.go() : o.go;
    if (go && !DLG[go]) errs.push(k + ' -> ' + go + ' yok');
    if (o.fail && !DLG[o.fail]) errs.push(k + ' -> ' + o.fail + ' yok');
    if (o.chk && !o.fail) errs.push(k + ': zar başarısızlığı tanımsız: ' + (typeof o.t === 'string' ? o.t : ''));
  }
}
for (const k in DLG) if (DLG[k].w && typeof DLG[k].w === 'string' && !SPEAK[DLG[k].w]) errs.push('Konuşan adı yok: ' + DLG[k].w);
for (const q of QUESTS) { q.if(); q.done(); q.now(); }
for (const flags of [{}, { ahirAcik: 1, salonAcik: 1, gozlemAcik: 1, madenAcik: 1 }]) for (const id in MAPS) {
  S.flags = flags; const m = MAPS[id](), f = flood(m, m.start[0], m.start[1], (x, y) => m.blocked(x, y), 999, true);
  const near = (x, y) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (m.in(x + a, y + b) && f.dist[(y + b) * m.w + x + a] >= 0) return true; return false; };
  if (m.blocked(...m.start)) errs.push(id + ': başlangıç dolu');
  const open = Object.keys(flags).length > 0;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const o = m.o[y][x]; if (!o) continue;
    for (const [i] of o.loot || []) if (!ITEMS[i]) errs.push(id + ': bilinmeyen eşya ' + i);
    if (open && (o.loot || o.lt || o.forge || o.pano || o.kok !== undefined || o.act || o.note || o.dlg) && !near(x, y)) errs.push(id + ': ulaşılmaz ' + (o.name || o.t) + ' ' + x + ',' + y); }
  for (const n of m.npcs) { if (n.if && !n.if()) continue; if (m.blocked(n.x, n.y)) errs.push(id + ': NPC engelde ' + n.id); if (!near(n.x, n.y)) errs.push(id + ': NPC ulaşılmaz ' + n.id); }
  for (const n of m.foes) { if (m.blocked(n.x, n.y)) errs.push(id + ': düşman engelde ' + n.type + ' ' + n.x + ',' + n.y); if (open && !near(n.x, n.y)) errs.push(id + ': düşman ulaşılmaz ' + n.type); }
  for (const w in WORLD) { const [x, y] = WORLD[w].at; if (m.blocked(x, y) || f.dist[y * m.w + x] < 0) errs.push('Yolculuk noktası ulaşılmaz: ' + w); }
  for (const o of m.o.flat()) if (o && o.dlg && !DLG[o.dlg]) errs.push('Diyalog yok: ' + o.dlg);
  for (const o of m.o.flat()) if (o && o.note && !NOTES[o.note]) errs.push('Kayıt yok: ' + o.note);
}
for (const c of new Set(cakis)) errs.push('Çakışma: ' + c); errs;`;
const errs = vm.runInNewContext(src + run, { console, Math, setTimeout });
console.log(errs.length ? errs.join('\n') : 'Tüm kontroller geçti.'); process.exit(errs.length ? 1 : 0);
