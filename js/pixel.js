'use strict';
// Pixel art katmanı. art.js'teki çizimleri yarı çözünürlükte karelere (sprite) dönüştürür,
// kenarları keskinleştirir, renkleri azaltır ve önbelleğe alır. 1 sanat pikseli = 4/3 dünya birimi.

const PS = 4 / 3;
const Pix = {
  cache: new Map(),
  // opt: outline (koyu kontur), flash (vuruş anında beyaz kare)
  bake(key, w, h, ox, oy, fn, opt = {}) {
    let s = this.cache.get(key); if (s) return s;
    if (this.cache.size > 6000) { let n = 1200; for (const k of this.cache.keys()) { this.cache.delete(k); if (!--n) break; } }
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true });
    c.translate(ox, oy); if (!opt.native) c.scale(1 / PS, 1 / PS); fn(c);
    const im = c.getImageData(0, 0, w, h), d = im.data, solid = new Uint8Array(w * h), st = 10;
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      const a = d[i + 3], dark = d[i] + d[i + 1] + d[i + 2] < 24;
      if (a >= 118 && !(dark && a < 245)) { solid[p] = 1; if (opt.native && !opt.flash) { d[i + 3] = 255; continue; } const m = Math.max(d[i], d[i + 1], d[i + 2], 1), r = Math.max(st / 2, Math.round(m / st) * st) / m; for (let j = 0; j < 3; j++) d[i + j] = opt.flash ? 245 : Math.min(255, d[i + j] * r); d[i + 3] = 255; } // ton korunur, parlaklık basamaklanır
      else if (a > 44 && dark) { d[i] = d[i + 1] = d[i + 2] = 0; d[i + 3] = (p % w + ((p / w) | 0)) % 2 ? 130 : 40; } // gölge: dama deseni
      else d[i + 3] = 0;
    }
    if (opt.kenar) { const e = new Uint8Array(w * h); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const p = y * w + x; if (!solid[p] && (solid[p - 1] || solid[p + 1] || solid[p - w] || solid[p + w])) e[p] = 1; else if (solid[p] && !solid[p - w]) { const i = p * 4; for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, d[i + j] * 1.18 + 8); } } for (let p = 0; p < w * h; p++) if (e[p]) { const i = p * 4; d[i] = 12; d[i + 1] = 13; d[i + 2] = 16; d[i + 3] = 235; } }
    if (opt.outline) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = y * w + x; if (solid[p]) continue;
      if ((x && solid[p - 1]) || (x < w - 1 && solid[p + 1]) || (y && solid[p - w]) || (y < h - 1 && solid[p + w])) { const i = p * 4; d[i] = 13; d[i + 1] = 14; d[i + 2] = 18; d[i + 3] = 255; }
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.putImageData(im, 0, 0);
    s = { cv, w, h, ox, oy }; this.cache.set(key, s); return s;
  },
  // Aynı karenin karartılmış kopyası (yeniden çizmeden)
  dim(s, q) {
    q = Math.round(clamp(q, 0, 1) * 10); if (q >= 10) return s.cv; const D = s.dims || (s.dims = []); if (D[q]) return D[q];
    const cv = document.createElement('canvas'); cv.width = s.w; cv.height = s.h; const g = cv.getContext('2d'); g.drawImage(s.cv, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(5,8,14,${1 - q / 10})`; g.fillRect(0, 0, s.w, s.h); return D[q] = cv;
  },
  put(c, s, X, Y, flip, q = 1) {
    const cv = this.dim(s, q), u = PS / (s.den || 1); c.imageSmoothingEnabled = !!s.den && G.zoom * G.dpr * u < 0.95; X = Math.round(X / u) * u; Y = Math.round(Y / u) * u;
    if (!flip) return c.drawImage(cv, X - s.ox * u, Y - s.oy * u, s.w * u, s.h * u);
    c.save(); c.translate(X, Y); c.scale(-1, 1); c.drawImage(cv, -s.ox * u, -s.oy * u, s.w * u, s.h * u); c.restore();
  },
  lv: k => Math.round(clamp(k, 0, 1.6) * 12) / 12,
};

{
  const ground = drawGround, obj = drawObj, roof = drawRoofTile, person = drawPerson, suskun = drawSuskun;
  const ANIM = { fire: [6, 9], tree: [6, 3], core: [8, 6] }; // [kare sayısı, saniyedeki kare]

  drawGround = (c, t, x, y, X, Y, k) => {
    const v = hash(x, y, 5) * 10 | 0, q = Pix.lv(k);
    Pix.put(c, Pix.bake(`g${t}${v}_${q}`, 54, 36, 27, 18, g => ground(g, t, v * 3 + 1, v * 5 + 2, 0, 0, q)), X, Y);
  };
  drawObj = (c, o, X, Y, k, time, low) => {
    const v = hash(o.x, o.y, 7) * 7 | 0, q = 1, A = ANIM[o.t], f = A ? Math.floor(time * A[1] + v) % A[0] : 0;
    const off = o.t === 'core' && S.flags.finalSavas ? 1 : 0;
    const key = `o${o.t}${o.c || ''}${o.mon || ''}${o.note ? 'n' : ''}${v}_${q}_${f}${low ? 'l' : ''}${off}`;
    // döngünün başı ve sonu birleşsin diye her nesnenin kendi periyodu
    const per = o.t === 'fire' ? 2.0944 : o.t === 'tree' ? 7.854 : 2.618;
    Pix.put(c, Pix.bake(key, 120, 114, 51, 87, g => obj(g, { ...o, x: v * 3 + 1, y: v * 2 + 3 }, 0, 0, q, A ? f / A[0] * per : 0, low)), X, Y, false, o.t === 'fire' || o.t === 'core' ? 1 : k);
  };
  drawRoofTile = (c, X, Y, col, k) => { const q = Pix.lv(k); Pix.put(c, Pix.bake(`r${col}_${q}`, 54, 81, 27, 63, g => roof(g, 0, 0, col, q)), X, Y); };

  drawPerson = (c, X, Y, L, p) => {
    const q = 1, f = p.walk ? Math.floor(p.t * 13) % 8 : Math.floor(p.t * 1.6) % 4, a = p.act ? Math.floor(clamp(p.q, 0, 0.999) * 10) : 0, fl = p.hurt && Math.floor(p.t * 14) % 2, ready = p.ready && !p.walk;
    const key = `p${L.small || ''}${L.coat}${L.hair}${p.weapon}${p.armor}_${q}_${p.walk ? 'w' : ready ? 'r' : 'i'}${f}_${p.act || ''}${a}${p.down ? 'd' : ''}${p.sneak ? 's' : ''}${p.hurt ? 'h' : ''}${fl ? 'f' : ''}`;
    const s = Pix.bake(key, 76, 76, 34, 60, g => {
      if (p.down) { g.translate(-18, -5); g.rotate(Math.PI / 2 * -1); g.translate(0, 34); g.translate(-4, 0); }
      if (L.small) { g.beginPath(); g.rect(-40, -60, 90, 63); g.clip(); g.translate(0, 8); }
      pixPerson(g, L, { ...p, k: q, f, q: a / 9, ready, hurt: p.hurt && !p.down });
    }, { outline: 1, flash: fl, native: 1 });
    Pix.put(c, s, X, Y, p.dir < 0, p.k);
  };
  drawSuskun = (c, X, Y, type, p) => {
    const q = Pix.lv(p.k), f = Math.floor(p.t * (p.walk ? 14 : p.sleep ? 4 : 8)) % 12, a = Math.ceil((p.atk || 0) * 4) / 4, fl = p.hurt && Math.floor(p.t * 14) % 2;
    const key = `s${type}_${q}_${p.walk ? 'w' : 'i'}${f}_${a}${p.sleep ? 'z' : ''}${fl ? 'h' : ''}`;
    Pix.put(c, Pix.bake(key, 108, 108, 54, 90, g => suskun(g, 0, 0, type, { ...p, k: q, t: f / 12 * 2.0944, atk: a, hurt: 0, dir: 1 }), { outline: 1, flash: fl }), X + (p.hurt ? Math.sin(p.t * 60) * 3 : 0), Y, p.dir < 0);
  };
  portrait = (canvas, look) => {
    const L = LOOKS[look]; canvas.width = canvas.height = 48; const c = canvas.getContext('2d'); if (L) pixPortrait(c, L);
  };
}
