'use strict';
// Bütün görseller kodla çizilir. k: parlaklık (0-1).

const TW = 64, TH = 32;
const iso = (x, y) => ({ x: (x - y) * TW / 2, y: (x + y) * TH / 2 });
const hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

const shCache = new Map();
function sh(hex, k) {
  const q = Math.max(0, Math.min(40, Math.round(k * 24))), key = hex + q;
  let v = shCache.get(key);
  if (!v) {
    const n = parseInt(hex.slice(1), 16), f = q / 24;
    // karanlıkta renkler maviye kayar
    const r = Math.min(255, (n >> 16) * f + (1 - Math.min(1, f)) * 6), g = Math.min(255, ((n >> 8) & 255) * f + (1 - Math.min(1, f)) * 9), b = Math.min(255, (n & 255) * f + (1 - Math.min(1, f)) * 13);
    v = `rgb(${r | 0},${g | 0},${b | 0})`; shCache.set(key, v);
  }
  return v;
}
function poly(c, col, pts) { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill(); }
// İzometrik kutu: fx, fy kenar oranı, z taban yüksekliği, h yükseklik
function box(c, X, Y, fx, fy, z, h, col, k) {
  const ax = fx * 16, ay = fx * 8, bx = fy * 16, by = fy * 8; Y -= z;
  const N = [X - ax + bx, Y - ay - by], E = [X + ax + bx, Y + ay - by], So = [X + ax - bx, Y + ay + by], W = [X - ax - bx, Y - ay + by];
  poly(c, sh(col, k * 0.62), [W[0], W[1], So[0], So[1], So[0], So[1] - h, W[0], W[1] - h]);
  poly(c, sh(col, k * 0.82), [So[0], So[1], E[0], E[1], E[0], E[1] - h, So[0], So[1] - h]);
  poly(c, sh(col, k * 1.12), [N[0], N[1] - h, E[0], E[1] - h, So[0], So[1] - h, W[0], W[1] - h]);
}
function ell(c, x, y, rx, ry, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
function ln(c, col, w, ...p) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }

const GROUND = { grass: '#5c6647', dirt: '#76644e', road: '#5b5d62', wood: '#80664a', tile: '#8b9089', concrete: '#7a7d79', field: '#6e5e3e' };

function drawGround(c, t, x, y, X, Y, k) {
  const h = hash(x, y), kk = k * (0.9 + h * 0.16), col = GROUND[t];
  poly(c, sh(col, kk), [X, Y - 16.6, X + 33, Y, X, Y + 16.6, X - 33, Y]);
  if (k < 0.12) return;
  if (t === 'grass') {
    const n = h * 4 | 0;
    for (let i = 0; i < n; i++) { const a = X + (hash(x, y, i + 1) - 0.5) * 34, b = Y + (hash(x, y, i + 9) - 0.5) * 14; ln(c, sh(i % 2 ? '#7d8657' : '#474f36', k), 1.2, a, b, a + 1.5, b - 5 - h * 3); }
  } else if (t === 'road') {
    if (h > 0.7) ln(c, sh('#3d3e42', k), 1, X - 14 + h * 8, Y - 3, X - 2, Y + 2, X + 6, Y - 1);
    if (h < 0.12) ell(c, X, Y, 9, 4, sh('#4a5040', k));
  } else if (t === 'wood') {
    ln(c, sh('#5f4a34', k), 1, X - 16, Y - 8, X + 16, Y + 8); ln(c, sh('#5f4a34', k), 1, X - 32, Y, X, Y + 16);
  } else if (t === 'tile') {
    ln(c, sh('#6a6f69', k), 1, X - 32, Y, X, Y - 16, X + 32, Y);
    if (h > 0.85) ell(c, X + 4, Y, 10, 4, sh('#6d5a4a', k));
  } else if (t === 'field') {
    ln(c, sh('#4d4029', k), 3, X - 16, Y - 8, X + 16, Y + 8);
    if (h > 0.45) ln(c, sh('#a08c52', k), 1.4, X + h * 8, Y, X + h * 8 + 2, Y - 9);
  } else if (h > 0.8) ln(c, sh(t === 'dirt' ? '#5d4d3a' : '#5d605d', k), 1.2, X - 9, Y + 2, X + 2, Y - 1, X + 8, Y + 3);
}

const WALL_H = 58;
function drawObj(c, o, X, Y, k, time, low) {
  const h = hash(o.x, o.y);
  switch (o.t) {
    case 'wall': {
      const H = low ? 12 : WALL_H; box(c, X, Y, 1.02, 1.02, 0, H, o.c, k * (0.96 + h * 0.08));
      if (!low && h > 0.5) { ln(c, sh('#2c2c2a', k), 1, X - 20 + h * 8, Y - 30, X - 14, Y - 22, X - 16, Y - 12); }
      if (!low && h < 0.25) poly(c, sh('#4d5a3a', k), [X - 32, Y, X - 20, Y + 6, X - 24, Y - 14, X - 30, Y - 9]);
      break;
    }
    case 'window': {
      if (low) { box(c, X, Y, 1.02, 1.02, 0, 12, o.c, k); break; }
      box(c, X, Y, 1.02, 1.02, 0, 22, o.c, k); c.globalAlpha *= 0.3; box(c, X, Y, 0.9, 0.9, 22, 22, '#9fb5b8', k); c.globalAlpha /= 0.3; box(c, X, Y, 1.02, 1.02, 44, 14, o.c, k); break;
    }
    case 'door': box(c, X, Y, 1, 0.5, 0, low ? 14 : 50, '#7c4a34', k); if (!low) ell(c, X + 6, Y - 18, 2, 2, sh('#d2b36a', k)); break;
    case 'palisade': for (let i = -1; i <= 1; i++) box(c, X + i * 9, Y + Math.abs(i) * 1, 0.42, 0.42, 0, (low ? 16 : 40) + hash(o.x, o.y, i) * 7, '#6b553c', k); break;
    case 'fence': box(c, X, Y, 0.2, 0.2, 0, 24, '#6b553c', k); box(c, X, Y, 0.12, 1, 14, 4, '#7a6246', k); break;
    case 'tree': {
      const s = 0.85 + h * 0.5, sway = Math.sin(time * 0.8 + o.x) * 1.5;
      ell(c, X, Y, 15 * s, 7 * s, 'rgba(0,0,0,.28)');
      if (h > 0.72) { const q = sh('#4a3f36', k); ln(c, q, 5, X, Y, X + sway, Y - 46 * s); ln(c, q, 2.5, X, Y - 24, X - 15, Y - 42 * s); ln(c, q, 2.5, X, Y - 30, X + 14, Y - 50 * s); ln(c, q, 2, X + sway, Y - 44 * s, X - 6, Y - 64 * s); ln(c, q, 2, X + sway, Y - 44 * s, X + 8, Y - 66 * s); break; }
      ln(c, sh('#4b3c2d', k), 6, X, Y, X, Y - 22);
      for (let i = 0; i < 4; i++) { const w = (25 - i * 5.5) * s, b = Y - (12 + i * 16) * s, q = X + sway * i * 0.5; poly(c, sh(i % 2 ? '#46583c' : '#3c4d36', k * (0.9 + i * 0.07)), [q - w, b, q, b + 7 * s, q + w, b, q, b - 27 * s]); poly(c, sh('#576a45', k), [q, b + 7 * s, q + w, b, q, b - 27 * s]); }
      break;
    }
    case 'bush': for (let i = 0; i < 4; i++) ell(c, X - 9 + i * 6, Y - 4 - hash(o.x, o.y, i) * 6, 7, 5.5, sh(i % 2 ? '#5b6a42' : '#4a5838', k)); break;
    case 'rubble': for (let i = 0; i < 6; i++) box(c, X - 13 + i * 5, Y - 3 + hash(o.x, i) * 8, 0.35, 0.3, 0, 5 + hash(o.y, i) * 9, i % 2 ? '#77736b' : '#66605a', k); break;
    case 'car': {
      const x = X + 16, y = Y + 8, col = ['#7a4436', '#4f6670', '#7d7452', '#5d5f5c'][h * 4 | 0];
      ell(c, x, y + 2, 44, 20, 'rgba(0,0,0,.3)');
      box(c, x, y, 1.9, 0.78, 5, 13, col, k); box(c, x - 3, y - 1, 1.05, 0.68, 18, 12, '#39464b', k); box(c, x - 3, y - 1, 0.95, 0.66, 30, 2.5, col, k);
      for (const [a, b] of [[-31, -2], [9, 18]]) ell(c, x + a + 6, y + b - 3, 6, 6, sh('#1d1d1d', k));
      ln(c, sh('#8b5a36', k), 2, x - 6, y + 2, x + 8, y + 8); break;
    }
    case 'carb': break;
    case 'crate': box(c, X, Y, 0.62, 0.62, 0, 21, '#8a6b44', k); ln(c, sh('#5b4529', k), 1.5, X - 18, Y - 3, X - 2, Y - 9); ln(c, sh('#5b4529', k), 1.5, X + 2, Y - 9, X + 18, Y - 3); break;
    case 'barrel': ell(c, X, Y, 11, 6, sh('#4a5a50', k * 0.7)); c.fillStyle = sh('#5c7064', k * 0.85); c.fillRect(X - 11, Y - 24, 22, 24); c.fillStyle = sh('#5c7064', k * 0.6); c.fillRect(X - 11, Y - 24, 8, 24); ln(c, sh('#8a5a3a', k), 2, X - 11, Y - 9, X + 11, Y - 9); ell(c, X, Y - 24, 11, 6, sh('#6f8577', k)); break;
    case 'table': box(c, X, Y, 0.12, 0.12, 0, 14, '#4c3a29', k); box(c, X, Y, 0.92, 0.8, 14, 4, '#866749', k); if (o.note) box(c, X, Y, 0.3, 0.24, 18, 1.5, '#e2d8bd', k * 1.1); break;
    case 'shelf': box(c, X, Y, 0.95, 0.5, 0, 40, '#7b7a6c', k); for (let i = 0; i < 3; i++) { ln(c, sh('#3c3b34', k), 2, X - 23, Y - 10 - i * 11, X + 7, Y + 5 - i * 11); if (hash(o.x, o.y, i) > 0.4) box(c, X - 9, Y - 1, 0.2, 0.14, 7 + i * 11, 6, ['#a0553a', '#5d7f7c', '#b59a55'][i], k); } break;
    case 'locker': box(c, X, Y, 0.6, 0.6, 0, 44, '#5f7077', k); ln(c, sh('#36434a', k), 1.5, X, Y + 8, X, Y - 32); ln(c, sh('#36434a', k), 1.5, X + 5, Y - 28, X + 13, Y - 32); break;
    case 'bed': box(c, X, Y, 0.95, 0.66, 0, 8, '#5e4833', k); box(c, X, Y, 0.88, 0.6, 8, 5, '#8c8574', k); box(c, X + 5, Y + 2.5, 0.55, 0.62, 13, 2, '#6b4038', k); break;
    case 'bench': box(c, X, Y, 0.95, 0.7, 0, 17, '#735637', k); box(c, X - 6, Y - 3, 0.25, 0.2, 17, 8, '#7e8a8c', k); ln(c, sh('#b9b3a3', k), 2.5, X + 2, Y - 15, X + 12, Y - 19); break;
    case 'tent': ell(c, X, Y + 2, 32, 15, 'rgba(0,0,0,.28)'); poly(c, sh('#6f6a50', k * 0.7), [X - 30, Y, X, Y + 15, X, Y - 36]); poly(c, sh('#827c5e', k), [X, Y + 15, X + 30, Y, X, Y - 36]); poly(c, sh('#1f1d18', k), [X + 9, Y + 10, X + 20, Y + 5, X + 6, Y - 16]); break;
    case 'sandbag': for (let r = 0; r < 3; r++) for (let i = -1; i <= 1; i++) ell(c, X + i * 11 + (r % 2 ? 4 : 0), Y - r * 7 + i * 0, 8.5, 5, sh(i ? '#8d7e5e' : '#a08f6b', k * (0.8 + r * 0.1))); break;
    case 'well': ell(c, X, Y, 20, 10, sh('#6f6d66', k * 0.6)); c.fillStyle = sh('#7d7a72', k * 0.8); c.fillRect(X - 20, Y - 14, 40, 14); ell(c, X, Y - 14, 20, 10, sh('#918e85', k)); ell(c, X, Y - 14, 14, 6.5, sh('#15181a', k)); ln(c, sh('#5e4933', k), 3, X - 17, Y - 14, X - 17, Y - 42); ln(c, sh('#5e4933', k), 3, X + 17, Y - 14, X + 17, Y - 42); ln(c, sh('#6f573d', k), 4, X - 20, Y - 42, X + 20, Y - 42); break;
    case 'tank': ell(c, X, Y, 24, 12, sh('#4d5c5b', k * 0.6)); c.fillStyle = sh('#62756f', k * 0.85); c.fillRect(X - 24, Y - 62, 48, 62); c.fillStyle = sh('#62756f', k * 0.55); c.fillRect(X - 24, Y - 62, 15, 62); ln(c, sh('#8b5b3b', k), 2, X - 24, Y - 20, X + 24, Y - 20); ln(c, sh('#8b5b3b', k), 2, X - 24, Y - 44, X + 24, Y - 44); ell(c, X, Y - 62, 24, 12, sh('#7b9089', k)); break;
    case 'pipe': box(c, X, Y, 1.02, 0.3, 6, 11, '#7a6350', k); box(c, X, Y, 0.18, 0.42, 3, 17, '#5f4c3d', k); break;
    case 'lamp': ell(c, X, Y, 7, 3.5, 'rgba(0,0,0,.3)'); ln(c, sh('#3b3f40', k), 3.5, X, Y, X, Y - 66, X + 13, Y - 70); ell(c, X + 14, Y - 68, 5, 3, '#ffdf9a'); break;
    case 'fire': {
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; ell(c, X + Math.cos(a) * 15, Y + Math.sin(a) * 7.5, 5, 3.6, sh('#6d6a64', k)); }
      ln(c, '#3a281b', 5, X - 9, Y + 2, X + 9, Y - 4); ln(c, '#3a281b', 5, X - 8, Y - 4, X + 9, Y + 2);
      for (let i = 0; i < 3; i++) { const f = 1 + Math.sin(time * 9 + i * 2) * 0.16, w = 9 - i * 2.6; c.fillStyle = ['#c9481f', '#ee8a2c', '#ffe08a'][i]; c.beginPath(); c.moveTo(X - w, Y - 2); c.quadraticCurveTo(X - w, Y - 16 * f, X + Math.sin(time * 6 + i) * 3, Y - (31 - i * 8) * f); c.quadraticCurveTo(X + w, Y - 14 * f, X + w, Y - 2); c.fill(); }
      break;
    }
    case 'core': {
      const p = 0.7 + Math.sin(time * 2.4) * 0.3; box(c, X, Y, 0.9, 0.9, 0, 18, '#52636a', k); box(c, X, Y, 0.5, 0.5, 18, 14, '#3f4d54', k);
      if (S && S.flags.finalSavas) break;
      ell(c, X, Y - 44, 13 + p * 5, 13 + p * 5, 'rgba(90,190,235,.22)'); ell(c, X, Y - 44, 7, 9, '#9be4ff'); ell(c, X, Y - 45, 3, 4, '#fff'); break;
    }
    case 'body': ell(c, X, Y, 17, 7, 'rgba(70,16,14,.55)'); if (o.mon) { ell(c, X, Y - 3, 14, 5, sh('#b3aca0', k)); ln(c, sh('#b3aca0', k), 3, X - 8, Y - 3, X - 20, Y + 3); } else { ell(c, X, Y - 4, 13, 5.5, sh('#4d3b34', k)); ell(c, X - 14, Y - 5, 4.5, 4, sh('#b78a69', k)); } break;
  }
}

function drawRoofTile(c, X, Y, col, k) { poly(c, sh(col, k * 0.95), [X, Y - 17 - WALL_H, X + 33, Y - WALL_H, X, Y + 17 - WALL_H, X - 33, Y - WALL_H]); ln(c, sh(col, k * 0.78), 1.2, X - 16, Y - 8 - WALL_H, X + 16, Y + 8 - WALL_H); }

// p: { t, walk, dir, down, atk, k, hurt, sneak }
function drawPerson(c, X, Y, L, p) {
  const k = p.k; c.save(); c.translate(X, Y);
  if (p.hurt) c.translate(Math.sin(p.t * 60) * 2, 0);
  ell(c, 0, 0, 12, 5.5, 'rgba(0,0,0,.33)');
  if (p.down) { c.translate(0, -5); c.rotate(-1.45); c.translate(0, 14); }
  c.scale((p.dir < 0 ? -1 : 1) * (L.big ? 1.1 : 1), L.big ? 1.06 : 1);
  const w = p.walk ? Math.sin(p.t * 11) : 0, bob = p.walk ? Math.abs(w) * 1.6 : Math.sin(p.t * 2) * 0.5, cr = p.sneak ? 6 : 0;
  const coat = sh(L.coat, k), dark = sh(L.coat, k * 0.7), skin = sh(L.skin, k), hair = sh(L.hair, k);
  ln(c, sh(L.pants, k * 0.8), 5.4, -2.5, -17 + cr, -3 - w * 5, -1); ln(c, sh(L.pants, k), 5.4, 2.5, -17 + cr, 3 + w * 5, -1);
  ln(c, sh('#1f1b18', k), 4.5, -3 - w * 5, -1, 0 - w * 5, -0.6); ln(c, sh('#1f1b18', k), 4.5, 3 + w * 5, -1, 6 + w * 5, -0.6);
  c.translate(0, cr - bob);
  ln(c, dark, 4.6, -5, -31, -7 + w * 3, -21, -4 + w * 4, -16);
  poly(c, coat, [-7, -34, 7, -34, 8, -13, -8, -13]); poly(c, dark, [-7, -34, -1, -34, -2, -13, -8, -13]);
  ln(c, sh('#2a221b', k), 2, -7.5, -19, 7.5, -19);
  // sırt çantası
  poly(c, sh('#5d4d38', k), [-7, -32, -12, -30, -12, -20, -7, -18]);
  if (L.scarf) ln(c, sh(L.scarf, k), 4.5, -5, -34.5, 5, -34.5);
  if (L.long) poly(c, hair, [-6, -44, -8, -31, -2, -31, 0, -42]);
  ell(c, 0.5, -40.5, 6, 6.6, skin);
  if (L.hood) { c.fillStyle = sh(L.hood, k); c.beginPath(); c.arc(-1.2, -41, 7.8, 1.5, 5.2); c.fill(); }
  else { c.fillStyle = hair; c.beginPath(); c.arc(-0.3, -42.3, 6.8, 2.6, 6.25); c.fill(); }
  if (L.beard) { c.fillStyle = hair; c.beginPath(); c.arc(1.8, -37.6, 4.7, -0.3, 2.9); c.fill(); }
  if (L.mask) ln(c, sh(L.mask, k), 5, -3, -37.5, 5, -37.5);
  ell(c, 3.6, -41, 0.95, 1.2, sh('#191412', k));
  // ön kol ve silah
  const it = p.weapon, gun = it === 'tabanca' || it === 'tufek' || it === 'arbalet', a = p.atk || 0;
  let hx = 7 - w * 3, hy = -18; if (gun) { hx = 11; hy = -28 + a * 2; } else if (a) { hx = 9 + a * 8; hy = -36 + a * 12; }
  ln(c, coat, 4.8, 5, -31, (5 + hx) / 2 + 1, (-31 + hy) / 2 + 1, hx, hy); ell(c, hx, hy, 2.3, 2.3, skin);
  if (it === 'bicak') ln(c, sh('#c8ccc9', k), 2, hx, hy, hx + 8, hy - 3);
  if (it === 'levye') ln(c, sh('#8d3b30', k), 2.6, hx - 3, hy + 3, hx + 10, hy - 12, hx + 13, hy - 10);
  if (it === 'pala') { ln(c, sh('#3f2f22', k), 3, hx - 1, hy + 1, hx + 2, hy - 2); ln(c, sh('#bfc4c0', k), 3.6, hx + 2, hy - 2, hx + 13, hy - 13); }
  if (it === 'tabanca') ln(c, sh('#26282a', k), 3, hx, hy, hx + 1, hy - 3, hx + 8, hy - 3);
  if (it === 'tufek') { ln(c, sh('#5e432c', k), 3.6, hx - 11, hy + 3, hx, hy); ln(c, sh('#2b2d2f', k), 2.5, hx, hy, hx + 17, hy - 3); }
  if (it === 'arbalet') { ln(c, sh('#5e432c', k), 3.2, hx - 8, hy + 1, hx + 11, hy - 1); ln(c, sh('#99a09d', k), 2, hx + 6, hy - 9, hx + 11, hy - 1, hx + 7, hy + 7); }
  c.restore();
}

// Suskun: gözsüz yüz, göğsünde açılan ağız
function drawSuskun(c, X, Y, type, p) {
  const k = p.k, boss = type === 'koro', s = boss ? 1.75 : type === 'cigirtkan' ? 0.86 : 1.05;
  c.save(); c.translate(X, Y); if (p.hurt) c.translate(Math.sin(p.t * 60) * 2.5, 0);
  c.scale(s * (p.dir < 0 ? -1 : 1), s); ell(c, 0, 0, 14, 6, 'rgba(0,0,0,.4)');
  const tw = Math.sin(p.t * 3 + X) * 1.4, w = p.walk ? Math.sin(p.t * 9) : 0, a = p.atk || 0, sl = p.sleep ? 9 : 0;
  const sk = sh(type === 'cigirtkan' ? '#c9a99c' : '#c4bdb0', k), dk = sh('#8b857a', k), in_ = sh('#5a1c1c', k);
  if (boss) for (let i = 0; i < 7; i++) { const q = i / 7 * 6.28; ln(c, dk, 3, 0, -26, Math.cos(q) * (17 + tw), -26 + Math.sin(q) * 14, Math.cos(q) * 22, -20 + Math.sin(q) * 21 + tw); if (i % 2) ell(c, Math.cos(q) * 15, -30 + Math.sin(q) * 14, 4.5, 5, dk); }
  ln(c, dk, 4, -3, -22 + sl, -6, -11, -4 - w * 5, 0); ln(c, sk, 4, 3, -22 + sl, 6, -11, 4 + w * 5, 0);
  c.translate(0, sl);
  ln(c, dk, 3.4, -6, -40, -13, -26 + tw, -11 + w * 3, -6 - sl);
  poly(c, sk, [-8, -43, 8, -43, 5, -20, -5, -20]); poly(c, dk, [-8, -43, -3, -43, -2, -20, -5, -20]);
  const open = 2.2 + Math.abs(tw) * (p.sleep ? 0.3 : 1) + a * 4; ell(c, 1.5, -32, open, 8, in_);
  for (let i = -2; i <= 2; i++) { ln(c, sh('#e6dfd0', k), 1, 1.5 - open, -32 + i * 3, 2.2 - open * 0.3, -31.5 + i * 3); }
  ln(c, sk, 3, 0, -43, 2 + tw, -48); ell(c, 2.5 + tw, -52, 5, 7.4, sk); ell(c, 0.8 + tw, -52, 3, 6.6, dk);
  if (type === 'cigirtkan') ell(c, 4 + tw, -49, 2.6, 4.2, in_);
  const hx = a ? 14 + a * 10 : 13, hy = a ? -34 + a * 8 : -5 - sl; ln(c, sk, 3.6, 7, -40, 13, -26 - tw, hx, hy);
  for (let i = -1; i <= 1; i++) ln(c, sh('#2b2622', k), 1.5, hx, hy, hx + (a ? 5 : i * 2.5), hy + (a ? i * 3 : 6));
  c.restore();
}

function portrait(canvas, look, opts = {}) {
  const c = canvas.getContext('2d'), L = LOOKS[look]; c.clearRect(0, 0, canvas.width, canvas.height);
  if (!L) return;
  c.save(); c.scale(canvas.width / 64, canvas.height / 64); c.translate(31, 134); c.scale(2.5, 2.5);
  drawPerson(c, 0, 0, L, { t: 0, dir: 1, k: opts.k || 1.08 }); c.restore();
}
