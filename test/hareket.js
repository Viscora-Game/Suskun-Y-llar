'use strict';
// Tarayıcı konsolunda: hareketGoster([['yürü', { walk: 1 }]], { L: LOOKS.toren }). Satır hareket, sütun kare. Tıklayınca kapanır.
function hareketGoster(sat, { L = LOOKS.toren, ang = 0.55, N = 8, W = 1200, hr = 150, s = 1.5 } = {}) {
  document.querySelectorAll('.hrk').forEach(e => e.remove()); const cv = document.createElement('canvas'), H = sat.length * hr + 10; cv.className = 'hrk'; cv.width = W; cv.height = H; cv.style.cssText = `position:fixed;left:0;top:0;z-index:9999;width:${W}px;height:${H}px`; document.body.append(cv); cv.onclick = () => cv.remove();
  const c = cv.getContext('2d'), gz = G.zoom, gd = G.dpr, err = []; G.zoom = 3; G.dpr = 1; c.fillStyle = '#5a6350'; c.fillRect(0, 0, W, H); c.imageSmoothingEnabled = false;
  sat.forEach(([ad, p, tur], j) => { for (let i = 0; i < N; i++) { c.save(); c.translate(100 + (i + 0.5) * (W - 100) / N, hr * (j + 1) - 24); c.scale(s, s); const q = i / N, a = p.ang === undefined ? ang : p.ang === 'don' ? i / N * T2 : p.ang, o = { t: tur ? i / N * 12 / (p.walk ? 13 : 6) + 0.01 : i / N * (p.walk ? 0.8 : 2.6) + 0.01, adim: p.walk && !tur ? q : undefined, k: 1, v: 1, dir: 1, ...p, ang: a, q: p.act ? (i + 0.5) / N : 0, atk: tur && p.atk ? Math.sin(Math.PI * (i + 0.5) / N) : 0 };
    try { if (tur && FOES[tur] && FOES[tur].hayvan) drawHayvan(c, 0, 0, tur, o); else if (tur) drawSuskun(c, 0, 0, tur, o); else drawPerson(c, 0, 0, p.L || L, o); } catch (e) { err.push(ad + ': ' + e.message); } c.restore(); }
    c.font = '600 14px Bahnschrift,sans-serif'; c.fillStyle = '#fff'; c.fillText(ad, 6, hr * j + 80); c.fillStyle = '#0004'; c.fillRect(0, hr * (j + 1), W, 1); }); G.zoom = gz; G.dpr = gd; return err;
}
