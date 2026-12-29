'use strict';
// Dokunmatik düzen: sol başparmakta çubuk ve gizlenme, sağ başparmakta vuruş yelpazesi, üstte ince menü şeridi. Yerleşim style.css içinde.
Object.assign(ICONS, {
  d_it: '............|..#.#.#.....|..#.#.#.#...|..#.#.#.#...|..#######...|#.#######.b.|##.######.bb|.########bbb|..#######.bb|...#####..b.|...#####....|............',
  d_dol: '............|..b...b...b.|.bbb.bbb.bbb|.bbb.bbb.bbb|.###.###.###|.###.###.###|.###.###.###|.###.###.###|.###.###.###|............|.###.###.###|............',
  d_konus: '............|.##########.|############|##.##.##.###|##.##.##.###|############|############|.##########.|...###......|...##.......|...#........|............',
  d_dip: '............|..........##|.........##.|........##..|.......##...|......##....|....bbb.....|...bbbb.....|..bbbb......|.bbbb.......|.bbb........|............',
});
{ const o = UI.vurusKur; UI.vurusKur = function () { const k = o.call(this); for (const [c, i] of [['konus', 'd_konus'], ['sar', 'bandaj'], ['dol', 'd_dol'], ['dip', 'd_dip'], ['itb', 'd_it'], ['vur', 'levye']]) k.querySelector('.' + c).prepend(iconCanvas(i)); return k; }; }
{ const o = UI.vurus; UI.vurus = function () {
  o.call(this); const k = $('vurus'); if (!k || k.hidden) return; k.style.setProperty('--nf', Math.round(G.nefes) + '%'); const h = G.hero(), g = h && h.m.weapon, id = g && !g.own && ITEMS[g.id] ? g.id : 'yumruk', v = k.querySelector('.vur'); if (this.vurI === id) return; this.vurI = id; v.firstElementChild.replaceWith(iconCanvas(ICONS[id] ? id : 'd_it'));
}; }
// Araçta vuruş ve gizlenme düğmesi görünmez
{ const o = UI.hud; UI.hud = function () { o.call(this); document.body.classList.toggle('surus', !!binek()); }; }
