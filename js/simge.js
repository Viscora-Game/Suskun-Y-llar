'use strict';
// Eşya simgeleri: atlas (gorsel.js) ve atlasta olmayanlar için kodla çizilen 48x48 parçalar.

const ATLAS = new Image(); ATLAS.src = GORSEL.simge;
const RENK = { pismiset: ['et', '#7a3a18', 0.5], sebzekoz: ['sebze', '#6a3a1a', 0.45], su: ['sise', '#58b4ee', 0.5], kirlisu: ['sise', '#6b5626', 0.6], tohum: ['ot', '#d8b050', 0.6], uzum: ['sebze', '#6b3488', 0.65], corba: ['konserve', '#c87a30', 0.45] };
const CIZIM = {
  tas: [['#6f746f', [[6, 32], [12, 20], [24, 15], [35, 20], [40, 32], [32, 41], [13, 41]]], ['#a2a79f', [[12, 21], [24, 16], [34, 21], [25, 27]]], ['#878c85', [[12, 21], [25, 27], [24, 40], [13, 40], [7, 32]]], ['#565b57', [[34, 21], [39, 32], [32, 40], [25, 40], [26, 27]]]],
  civi: [['#8f999b', [[8, 34], [28, 14], [31, 17], [11, 37], [6, 39]]], ['#c6cfd0', [[24, 10], [35, 21], [32, 24], [21, 13]]], ['#77807f', [[20, 40], [36, 26], [38, 29], [23, 42], [18, 44]]], ['#aeb8b8', [[33, 22], [42, 32], [39, 35], [30, 25]]]],
  kitap: [['#8a3f34', [[9, 10], [33, 6], [40, 12], [40, 38], [15, 43], [9, 37]]], ['#d9cfae', [[15, 41], [39, 36], [39, 40], [16, 45], [11, 40]]], ['#d8b050', [[16, 17], [31, 14], [31, 18], [16, 21]]], ['#5f2a24', [[9, 10], [14, 14], [15, 42], [9, 37]]]],
  yumruk: [['#c0906c', [[10, 18], [16, 11], [36, 13], [41, 22], [38, 36], [24, 41], [12, 36]]], ['#96694a', [[14, 27], [30, 26], [30, 30], [14, 32]]]],
};
const simgeC = {};
function simge(id) {
  if (simgeC[id]) return simgeC[id]; const c = document.createElement('canvas'), N = c.width = c.height = 48, g = c.getContext('2d'), al = RENK[id], i = GORSEL.sira.indexOf(al ? al[0] : id);
  if (i >= 0) { if (!ATLAS.complete || !ATLAS.naturalWidth) return null; g.drawImage(ATLAS, i % GORSEL.sutun * N, (i / GORSEL.sutun | 0) * N, N, N, 0, 0, N, N); if (al) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = al[2]; g.fillStyle = al[1]; g.fillRect(0, 0, N, N); } return simgeC[id] = c; }
  const D = CIZIM[id]; if (!D) return null; const A = new Uint8Array(N * N);
  for (const [h, pts] of D) { const R = Px.ramp(h), q = pts.map(([x, y]) => [x / 48 * 64, y / 48 * 64]), M = Px.mask(q); for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) if (M[(y / 48 * 64 + 1 | 0) * 64 + (x / 48 * 64 + 1 | 0)]) { const u = M[(Math.max(0, y - 2) / 48 * 64 + 1 | 0) * 64 + (x / 48 * 64 + 1 | 0)], b = M[(Math.min(46, y + 2) / 48 * 64 + 1 | 0) * 64 + (x / 48 * 64 + 1 | 0)]; g.fillStyle = R[clamp(Math.round(3 + (x - y) * 0.03 + (hash(x, y, 3) - 0.5) * 1.3 + (!u ? 1 : 0) - (!b ? 1.4 : 0)), 0, 5)]; g.fillRect(x, y, 2, 2); A[y * N + x] = 1; } }
  g.fillStyle = '#14100e'; for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) if (!A[y * N + x] && [[2, 0], [-2, 0], [0, 2], [0, -2]].some(([a, b]) => x + a >= 0 && x + a < N && A[(y + b) * N + x + a])) g.fillRect(x, y, 2, 2);
  return simgeC[id] = c;
}
{ const eski = iconCanvas; iconCanvas = (id, dark) => { const c = document.createElement('canvas'); c.width = c.height = 48; c.className = 'icon'; const ciz = () => { const s = simge(id); if (s) c.getContext('2d').drawImage(s, 0, 0); else if (ICONS[id]) { const k = c.getContext('2d'); k.imageSmoothingEnabled = false; k.drawImage(eski(id, dark), 0, 0, 48, 48); } }; if (!ATLAS.complete || !ATLAS.naturalWidth) ATLAS.addEventListener('load', ciz, { once: true }); ciz(); return c; }; }
Object.assign(ICONS, {
  yumruk2: '............|...######...|..########..|.##.##.##.#.|.##.##.##.#.|.##########.|.##########.|..#########.|...########.|...#######..|...#######..|............',
  kac: '......##....|......##....|....####....|...##.###...|..#..##..#..|.....##.....|....#####...|...##...##..|..##.....##.|.##.......#.|............|............',
  at: '......+++...|....++...+..|...+......+.|..+........+|............|.##.........|.###........|####........|####........|.##.........|............|............',
  el: '....#.#.....|....#.#.#...|..#.#.#.#...|..#.#.#.#...|..#.#####...|..#######.#.|..#########.|..########..|...#######..|....#####...|....#####...|............',
});
