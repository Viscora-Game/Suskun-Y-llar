'use strict';
// Hacimli nesneler. Ölçü: 1 kare = 24 birim = 1 metre, insan 43 birim. Her nesne solid(x, y, z) işleviyle tanımlanır:
// dolu birimde [renk, çarpan], boşta null döner. Çok kareli nesneler kare kare çizilir; önünden ve arkasından yürünebilir.

function vox(g, H, f, cx = 0, cy = 0) {
  const X0 = cx * 24, Y0 = cy * 24, at = (x, y, z) => f(x + X0 | 0, y + Y0 | 0, z);
  for (let py = -12 - H; py < 12; py++) for (let px = -24; px < 24; px++) {
    let first = true;
    for (let z = H - 1; z >= 0; z--) {
      const s = 2 * (py + 12.25 + z), x = (px + 0.5 + s) / 2, y = (s - px - 0.5) / 2; if (x >= 24 || y >= 24) continue; if (x < 0 || y < 0) break;
      const xi = Math.floor(x), yi = Math.floor(y), t = at(xi, yi, z);
      if (t) {
        const F = !at(xi, yi, z + 1) ? 1.12 : !at(xi + 1, yi, z) ? 0.92 : !at(xi, yi + 1, z) ? 0.68 : 0;
        if (F || !first) { const alt = z < 2 ? 0.5 : 1; g.fillStyle = sh(t[0], (F || 1) * t[1] * alt); g.fillRect(px, py, 1, 1); } break;
      }
      first = false;
    }
  }
}
const RUST = '#7a4a2c', pas = (x, y, z, v, q = 0.64) => vnoise(x * 0.13 + v * 5.3, (y + z * 1.7) * 0.12 + v) > q;
const teker = (x, y, z, cx, r, side) => { const d = Math.hypot(x + 0.5 - cx, z + 0.5 - r); return d <= r && side ? (d < r * 0.5 ? ['#7d7a70', 1.05] : ['#1a1b1d', 1 + (Math.round(Math.atan2(z - r, x - cx) * 5) & 1) * 0.25]) : null; };
const CARC = ['#8a4238', '#4c6a78', '#8f8258', '#70756f', '#4d6852', '#a06a36', '#584a5e', '#b0ab9c'];

// Araç kasası. Boy x, en y ekseni
const VOX = {
  car: { w: 3, d: 2, h: 36, f(v) {
    const c = CARC[v % 8], van = v % 4 === 2, y0 = 5, y1 = 43, hood = v % 5 === 3;
    return (x, y, z) => {
      if (x < 1 || x > 70 || y < y0 - 1 || y > y1) return null; const side = y < y0 + 6 || y > y1 - 7;
      for (const cx of [14.5, 56.5]) { const w = teker(x, y, z, cx, v % 7 === 5 && cx > 20 ? 5.5 : 7, side); if (w) return w; if (side && Math.hypot(x + 0.5 - cx, z - 6.5) < 9) return null; }
      const bump = Math.max(0, x - 66) * 0.6 + Math.max(0, 5 - x) * 0.6; if (y < y0 + bump || y >= y1 - bump) return null;
      if (z < 5) return null; const top = x > 48 ? 20 - (x - 48) * 0.09 : 20;
      if (z < top) {
        if ((x > 68 || x < 3) && z < 10) return ['#5d6262', pas(x, y, z, v, 0.6) ? 0.7 : 1];
        if (x > 67 && z > 11 && z < 17) { if (y < y0 + 9 || y > y1 - 10) return ['#ddd6ae', 1.15]; return ['#26292b', y % 3 ? 0.9 : 1.6]; }
        if (x < 4 && z > 12 && z < 16 && (y < y0 + 8 || y > y1 - 9)) return ['#9c2f26', 1.1];
        if (side && z > 6 && (x === 27 || x === 44)) return [c, 0.5]; if (side && z === 15 && (x === 31 || x === 40)) return ['#c9c4b4', 1];
        if (hood && x > 50 && x < 66 && y > y0 + 4 && y < y1 - 4 && z > 15) return z > 17 ? null : ['#2a2c2c', 0.8 + hash(x >> 2, y >> 2) * 0.6];
        if (z >= top - 1.2 && v % 3 === 0 && vnoise(x * 0.2 + v, y * 0.2) > 0.6) return ['#66733f', 0.9 + hash(x, y) * 0.4];
        return pas(x, y, z, v) ? [RUST, 0.85 + hash(x, y, z) * 0.25] : [c, z < 8 ? 0.7 : z > 17 && z < 19 && side ? 1.12 : 1];
      }
      const q = z - 20, ins = 2.5 + q * 0.22, xa = (van ? 3 : 13) + q * (van ? 0.15 : 0.55), xb = 50 - q * 0.75; if (z > 33 || x < xa || x > xb || y < y0 + ins || y >= y1 - ins) return null;
      if (z > 31) return pas(x, y, z, v, 0.6) ? [RUST, 0.95] : [c, 1.05];
      const pil = x < xa + 2 || x > xb - 2 || Math.abs(x - 29) < 1.2 || (van && Math.abs(x - 15) < 1), sd = y < y0 + ins + 1.5 || y >= y1 - ins - 1.5; if (sd && pil) return [c, 0.85]; if (!sd && (y < y0 + ins + 3.5 || y >= y1 - ins - 3.5)) return [c, 0.85];
      if (z === 20) return [c, 0.6]; return vnoise(x * 0.22 + v * 3, z * 0.3 + y * 0.12) > 0.62 ? ['#0d1113', 1] : (x + z) % 13 < 2 ? ['#a3bdc0', 1.1] : ['#35505a', 1.15];
    };
  } },
  kamyonet: { w: 4, d: 2, h: 46, f(v) {
    const c = CARC[(v + 3) % 8];
    return (x, y, z) => {
      if (x < 2 || x > 93 || y < 3 || y > 44) return null; const side = y < 10 || y > 37;
      for (const cx of [20.5, 76.5]) { const w = teker(x, y, z, cx, 8, side); if (w) return w; if (side && Math.hypot(x + 0.5 - cx, z - 7.5) < 10.5) return null; } if (z < 7) return null;
      if (x < 48) { if (z < 13) return pas(x, y, z, v) ? [RUST, 0.8] : [c, 0.8]; if (z < 25) return x < 4 || x > 45 || y < 6 || y > 41 ? (pas(x, y, z, v) ? [RUST, 1] : [c, side && z > 22 ? 1.15 : x % 12 === 0 ? 0.7 : 1]) : z < 15 ? ['#6a5238', (y % 5 === 0 ? 0.6 : 1)] : x > 12 && x < 30 && y > 12 && y < 32 && z < 22 ? ['#8a6a40', (z % 4 === 0 ? 0.6 : 1)] : null; return null; }
      const top = x > 72 ? 25 - (x - 72) * 0.12 : 25; if (z < top) { if (x > 91 && z < 12) return ['#5d6262', 1]; if (x > 90 && z > 14 && z < 21) return y < 13 || y > 34 ? ['#ddd6ae', 1.1] : ['#26292b', y % 3 ? 0.9 : 1.6]; if (side && (x === 50 || x === 70)) return [c, 0.5]; return pas(x, y, z, v) ? [RUST, 0.95] : [c, z < 10 ? 0.7 : 1]; }
      const q = z - 25, xb = 74 - q * 0.6; if (z > 42 || x > xb || y < 6 + q * 0.15 || y > 41 - q * 0.15) return null; if (z > 39) return [c, 1.05]; if (x < 50 || x > xb - 2 && (y < 10 || y > 37) || Math.abs(x - 61) < 1.2) return [c, 0.85];
      return vnoise(x * 0.2 + v * 4, z * 0.3 + y * 0.1) > 0.64 ? ['#0d1113', 1] : (x + z) % 13 < 2 ? ['#a3bdc0', 1.1] : ['#35505a', 1.15];
    };
  } },
  kamyon: { w: 6, d: 2, h: 72, big: 1, f(v) {
    const c = ['#5a6a48', '#8a4238', '#4c6a78'][v % 3], t = ['#8d8568', '#6f7a6a', '#8a7a5c'][v % 3];
    return (x, y, z) => {
      if (x < 1 || x > 141 || y < 2 || y > 45) return null; const side = y < 11 || y > 36;
      for (const cx of [20.5, 41.5, 120.5]) { const w = teker(x, y, z, cx, 9.5, side); if (w) return w; if (side && Math.hypot(x + 0.5 - cx, z - 9) < 11.5) return null; } if (z < 10) return null;
      if (z < 16) return ['#3a3d3c', 0.9]; if (x < 98) { const e = Math.max(0, z - 58) * 0.9, r = 23.5 - Math.abs(y - 23.5); if (z > 68 || r < e * 1.1) return null; if (z < 27) return pas(x, y, z, v) ? [RUST, 0.9] : ['#6a5238', x % 14 === 0 || z === 21 ? 0.55 : 1]; if (x < 3) return y > 8 && y < 39 ? ['#1a1c1c', 1] : [t, 0.8]; return [t, (x % 16 < 1 ? 1.15 : 0.9) + (vnoise(x * 0.09, z * 0.14 + v) - 0.5) * 0.35]; }
      if (x < 102) return null; const top = x > 128 ? 34 : 60 - Math.max(0, x - 124) * 3; if (z > top) return null; if (x > 139 && z < 22) return ['#5d6262', 1]; if (x > 139 && z < 30) return y < 12 || y > 35 ? ['#ddd6ae', 1.1] : ['#26292b', y % 3 ? 0.9 : 1.6];
      if (z > 38 && z < 55) { if (side && x > 105 && x < 122 || x > 122 && y > 6 && y < 41 && y !== 23) return vnoise(x * 0.2, z * 0.2 + v) > 0.66 ? ['#0d1113', 1] : ['#35505a', 1.15]; } return pas(x, y, z, v) ? [RUST, 0.95] : [c, side && x === 104 ? 0.5 : 1];
    };
  } },
  bus: { w: 7, d: 2, h: 70, big: 1, f(v) {
    return (x, y, z) => {
      if (x < 1 || x > 165 || y < 1 || y > 46) return null; const side = y < 9 || y > 38;
      for (const cx of [32.5, 128.5]) { const w = teker(x, y, z, cx, 10, side); if (w) return w; if (side && Math.hypot(x + 0.5 - cx, z - 9.5) < 12) return null; } if (z < 7) return null; const e = Math.max(0, z - 60); if (z > 66 || y < 1 + e || y > 46 - e || x < 1 + e * 0.5 || x > 165 - e * 0.5) return null;
      if (z > 62) return pas(x, y, 0, v, 0.6) ? [RUST, 0.95] : x % 40 > 14 && x % 40 < 26 && y > 16 && y < 32 ? ['#8f8a7a', 1] : ['#c19a45', 1.05];
      if (side && x > 144 && x < 158 && z > 8 && z < 54) return ['#101416', 1]; if (z > 32 && z < 54) { if (side && x > 5 && x < 142) { if (x % 17 < 2) return ['#a8863c', 0.85]; return vnoise((x / 17 | 0) * 3.1 + v, 2) > 0.66 ? ['#0d1113', 1] : (x + z) % 15 < 3 ? ['#a9c3c6', 1] : ['#334b55', 1.15]; } if (x > 163 && y > 4 && y < 43 && y !== 23) return (y + z) % 14 < 3 ? ['#a9c3c6', 1] : ['#334b55', 1.15]; }
      if (x > 163 && z > 14 && z < 20 && (y < 10 || y > 37)) return ['#ddd6ae', 1.1]; if (z > 23 && z < 27) return ['#5c3a2a', 1]; if (z < 10) return ['#3a3d3c', 1]; return pas(x, y, z, v) ? [RUST, 0.95] : ['#b8923f', 1];
    };
  } },
  traktor: { w: 3, d: 2, h: 52, f(v) {
    return (x, y, z) => {
      const s1 = y < 11 || y > 36, big = Math.hypot(x + 0.5 - 18, z + 0.5 - 16); if (big <= 16 && s1 && y > 1 && y < 46) return big < 8 ? ['#b8923f', 0.95] : ['#1a1b1d', 1 + (Math.round(Math.atan2(z - 16, x - 18) * 7) & 1) * 0.35]; const w = teker(x, y, z, 58, 8, (y > 5 && y < 12) || (y > 35 && y < 42)); if (w) return w;
      if (x > 28 && x < 66 && y > 14 && y < 33 && z > 12 && z < 30) return x > 64 ? ['#26292b', y % 3 ? 1 : 1.6] : pas(x, y, z, v, 0.58) ? [RUST, 0.95] : ['#8a3f30', 1]; if (Math.hypot(x - 52, y - 28) < 1.6 && z < 44 && z > 28) return ['#3a3d3c', 1];
      if (x > 6 && x < 30 && y > 11 && y < 36) { if (z > 12 && z < 22) return ['#8a3f30', 0.8]; if (x < 14 && z < 34 && z > 20 && y > 15 && y < 32) return ['#2f2b26', 1]; if (z > 48 && z < 51) return ['#8a3f30', 1]; if ((x < 9 || x > 27) && (y < 14 || y > 33) && z < 49 && z > 20) return ['#5d6262', 1]; } return null;
    };
  } },
  karavan: { w: 4, d: 2, h: 62, big: 1, f(v) {
    return (x, y, z) => { if (x < 3 || x > 90 || y < 3 || y > 44) return null; const side = y < 9 || y > 38, w = teker(x, y, z, 46, 7, side); if (w) return w; if (side && Math.hypot(x - 46, z - 6.5) < 9) return null; if (z < 8) return (x === 12 || x === 84) && y > 8 && y < 39 ? ['#5d6262', 1] : null;
      const rx = Math.min(x - 3, 90 - x), e = Math.max(0, z - 48); if (z > 58 || rx < e * 0.8 || y < 3 + e * 0.25 || y > 44 - e * 0.25) return null; if (z > 24 && z < 29) return [['#a8553c', '#4c7a78', '#8a8a48'][v % 3], 1]; if (y > 38 && x > 58 && x < 72 && z < 48) return z > 32 && z < 42 && x > 61 && x < 69 ? ['#35505a', 1.1] : ['#8b8878', x === 59 || x === 71 ? 0.5 : 0.92]; if (z > 32 && z < 46 && ((side && x > 14 && x < 48 && x !== 31) || (rx < 4 && y > 11 && y < 36))) return (x + y + z) % 13 < 2 ? ['#a9c3c6', 1.1] : ['#35505a', 1.1]; return pas(x, y, z, v, 0.68) ? [RUST, 0.95] : ['#bdb8a4', 0.98]; };
  } },
  konteyner: { w: 5, d: 2, h: 62, big: 1, f(v) { const c = ['#7d3d30', '#3f6272', '#4c6a4c', '#8f7a3c'][v % 4]; return (x, y, z) => { if (x < 1 || x > 118 || y < 2 || y > 45 || z > 58) return null; const k = z < 3 || z > 55 || x < 3 || x > 116; if (x > 116 && z > 3 && z < 55) return [c, y === 23 || y === 24 ? 0.4 : y % 11 === 0 ? 0.65 : 1]; if (!k && (x >> 2) % 2 && y > 43) return null; return pas(x, y, z, v, 0.66) ? [RUST, 0.9] : [c, k ? 1.1 : (x >> 2) % 2 ? 0.86 : 1]; }; } },
  vagon: { w: 8, d: 2, h: 80, big: 1, f(v) {
    const c = ['#6a3c30', '#4a5a4c', '#5a5148'][v % 3];
    return (x, y, z) => { if (x < 1 || x > 190 || y < 1 || y > 46) return null; const side = (y > 5 && y < 10) || (y > 37 && y < 42); for (const cx of [22, 42, 150, 170]) { const w = teker(x, y, z, cx, 8, side); if (w) return w; } if (z < 12) return z > 6 && x > 14 && x < 178 && y > 12 && y < 35 && (x < 50 || x > 142) ? ['#2c2e2e', 1] : null; if (z < 17) return ['#3a3d3c', 1]; const e = Math.max(0, z - 66); if (x < 4 || x > 187 || z > 74 || y < 2 + e * 1.7 || y > 45 - e * 1.7) return null; if (z > 66) return pas(x, y, z, v, 0.6) ? [RUST, 0.8] : ['#4e5452', 1]; if (y > 43 && x > 78 && x < 112 && z < 60) return v % 2 ? ['#14181a', 1] : [c, x % 6 === 0 ? 0.55 : 0.85]; if (x % 6 === 0) return [c, 0.6]; if (z === 40 || x === 77 || x === 113) return ['#3a3d3c', 1.2]; return pas(x, y, z, v, 0.7) ? ['#4a3426', 0.9] : [c, 0.92 + hash(x / 6 | 0, v) * 0.2]; };
  } },
  lokomotif: { w: 8, d: 2, h: 86, big: 1, f(v) {
    return (x, y, z) => { if (x < 1 || x > 190 || y < 1 || y > 46) return null; const side = (y > 4 && y < 10) || (y > 37 && y < 43); for (const cx of [24, 46, 68]) { const w = teker(x, y, z, cx, 11, side); if (w) return w[0] === '#1a1b1d' ? w : ['#8a3f30', 1]; } for (const cx of [130, 150]) { const w = teker(x, y, z, cx, 7, side); if (w) return w; } if (z < 13) return z > 6 && x > 10 && x < 185 && y > 12 && y < 35 ? ['#23282a', 1] : x > 178 && z < 13 && y > 6 && y < 41 ? ['#7a3228', 1] : null; if (z < 18) return ['#2f3436', 1];
      if (x < 56) { if (z > 78) return null; if (z > 72) return ['#3c4446', 1]; if (z > 48 && z < 66 && ((x > 12 && x < 44 && (y < 4 || y > 43)) || (x > 53 && y > 6 && y < 41 && Math.abs(y - 23) > 9))) return ['#101416', 1]; return pas(x, y, z, v, 0.66) ? [RUST, 0.9] : ['#3f4c4c', x % 20 === 0 ? 0.7 : 1]; }
      const r = Math.hypot(y - 23.5, z - 38); if (x < 180 && r < 17) return x > 177 ? (r < 5 ? ['#b8923f', 1] : ['#23282a', 1.2]) : x % 30 < 2 ? ['#b8923f', 0.8] : pas(x, y, z, v, 0.62) ? [RUST, 0.85] : ['#333b3d', 1.05]; if (Math.hypot(x - 164, y - 23.5) < 5 && z < 74) return ['#23282a', z > 70 ? 1.6 : 1.1]; if (Math.hypot(x - 104, y - 23.5) < 7 && z < 62) return ['#8a6a34', 1]; if (x > 174 && x < 182 && y > 19 && y < 28 && z > 54 && z < 63) return ['#ddd6ae', 1.1]; return null; };
  } },
  jip: { w: 3, d: 2, h: 44, f(v) { return (x, y, z) => { if (x < 1 || x > 69 || y < 4 || y > 43) return null; const side = y < 11 || y > 36; for (const cx of [14.5, 55.5]) { const w = teker(x, y, z, cx, 8, side); if (w) return w; if (side && Math.hypot(x + 0.5 - cx, z - 7.5) < 10) return null; } if (z < 8) return null; const c = '#5c6644'; if (z < 23) { if (x > 14 && x < 40 && y > 9 && y < 38 && z > 13) return z < 19 && (x < 22 || (x > 28 && x < 36)) ? ['#3a3a2c', 1] : null; if (x > 67 && z > 12) return y < 13 || y > 34 ? ['#ddd6ae', 1.1] : ['#26292b', y % 4 ? 0.9 : 1.7]; return pas(x, y, z, v, 0.68) ? [RUST, 0.9] : [c, 1]; } if (x > 40 && x < 43 && y > 8 && y < 39 && z < 36) return z > 34 || y < 11 || y > 36 ? [c, 0.8] : ['#35505a', 1.1]; if (x > 12 && x < 15 && (y < 10 || y > 37) && z < 40) return ['#3a3d3c', 1]; if (x > 12 && x < 15 && z > 38 && z < 41 && y > 7 && y < 40) return ['#3a3d3c', 1]; if (x > 1 && x < 5 && Math.hypot(y - 23.5, z - 24) < 8) return ['#1a1b1d', 1.1]; return null; }; } },
  tomruk: { w: 3, d: 2, h: 34, f(v) { return (x, y, z) => { for (const [cy, cz, i] of [[9, 8, 0], [24, 8, 1], [39, 8, 2], [16.5, 20, 3], [31.5, 20, 4]]) { const d = Math.hypot(y + 0.5 - cy, z + 0.5 - cz), a = 2 + hash(i, v) * 5, b = 70 - hash(v, i) * 5; if (d < 7.8 && x > a && x < b) return x > b - 1.5 || x < a + 1.5 ? ['#b8945f', (d | 0) % 3 === 0 ? 0.72 : 1.05] : ['#5d4936', 0.75 + vnoise(x * 0.12 + i * 9, Math.atan2(z - cz, y - cy) * 3) * 0.6]; } return null; }; } },
  odun: { w: 2, d: 1, h: 34, f(v) { return (x, y, z) => { if (x < 2 || x > 46) return null; if ((x < 4 || x > 44) && y > 6 && y < 18 && z < 33) return ['#5b4530', 1]; if (y < 3 || y > 21 || x < 4 || x > 44) return null; const r = z / 6 | 0, X = x - 4 + (r & 1) * 3.5, i = X / 7 | 0, d = Math.hypot(X % 7 - 3.5, z % 6 - 3); if (r > 4 - (hash(i, v) > 0.7 ? 1 : 0) || d > 3.6) return z < 28 && z > 0 && r < 4 && y < 19 ? ['#241c14', 1] : null; return y > 19 ? ['#c09a64', d > 2.4 ? 0.62 : (hash(i, r, v) * 0.25 + 0.85)] : ['#66503a', 0.8 + hash(i, r) * 0.35]; }; } },
  // pazar tezgâhı: tenteli
  sergi: { w: 2, d: 1, h: 58, f(v) { const c = ['#8f3f34', '#4d6f70', '#8a7a3c', '#5f5a80'][v % 4]; return (x, y, z) => { if ((x < 3 || x > 44) && (y < 3 || y > 20) && z < (y < 10 ? 54 : 46)) return ['#5b4530', 1]; if (y > 3 && y < 19 && x > 2 && x < 45) { if (z > 16 && z < 20) return ['#8a6a44', y % 5 ? 1 : 0.7]; if (z >= 20 && z < 27) { const i = x / 7 | 0; const d = Math.hypot(x % 7 - 3.5, (y - 3) % 8 - 4); if (d < 3 && z < 22 + hash(i, y >> 3, v) * 6) return [['#a8553c', '#c0a45c', '#6f8a4c', '#8fa0a0', '#c9bfa4'][hash(i, y >> 3, v + 2) * 5 | 0], 1.05]; } if (z < 17 && z > 2 && x % 12 > 2 && y > 7) return ['#6a5238', z % 6 === 0 ? 0.6 : 0.9]; } const h = 54 - y * 0.36; if (z <= h && z > h - 2) return (x >> 3) % 2 ? ['#c9bfa4', 1] : [c, 1.05]; if (y > 22 && z <= 46 && z > 42 && x % 6 < 5) return (x >> 3) % 2 ? ['#c9bfa4', 0.9] : [c, 1]; return null; }; } },
  silo: { w: 3, d: 3, h: 150, big: 1, f(v) { return (x, y, z) => { const d = Math.hypot(x - 35.5, y - 35.5), r = z > 122 ? 33 - (z - 122) * 1.35 : 33; if (d > r) return null; if (z > 122) return ['#8a918c', 0.95 + (Math.round(Math.atan2(y - 35, x - 35) * 6) & 1) * 0.1]; if (Math.abs(Math.atan2(y - 35, x - 35) - 0.8) < 0.09 && d > 31) return ['#4c524f', z % 5 ? 0.7 : 1.4]; return pas(x + y, z * 0.3, 0, v, 0.66) ? [RUST, 0.95] : ['#9aa09a', z % 12 < 1 ? 0.65 : 0.92 + (vnoise(Math.atan2(y - 35, x - 35) * 9, z * 0.02) - 0.5) * 0.25]; }; } },
  // maden ağzı
  portal: { w: 3, d: 2, h: 76, big: 1, f() { return (x, y, z) => { const hill = 64 - Math.abs(x - 35) * 0.55 + vnoise(x * 0.14, y * 0.14) * 14; if (y > 40) { if ((x > 13 && x < 19 || x > 52 && x < 58) && z < 52) return ['#6a5238', 0.9 + (z % 9 === 0 ? -0.3 : 0)]; if (z >= 46 && z < 53 && x > 9 && x < 62) return ['#7a5f40', 1]; return null; } if (z > hill - (y > 34 ? 6 : 0)) return null; if (x > 18 && x < 53 && z < 46 && y > 22) return y < 25 ? ['#0a0c0d', 1] : null; return [vnoise(x * 0.2, (y + z) * 0.2) > 0.55 ? '#5a5a52' : '#6d6a5e', 0.8 + vnoise(x * 0.5, y * 0.5 + z * 0.5) * 0.45]; }; } },
};
// Tek kareli hacimler. o.n: komşu bağlantıları (1 +x, 2 -x, 4 +y, 8 -y)
const link = (n, x, y, t) => ((n & 1) && x >= 12 && Math.abs(y - 11.5) < t) || ((n & 2) && x < 12 && Math.abs(y - 11.5) < t) || ((n & 4) && y >= 12 && Math.abs(x - 11.5) < t) || ((n & 8) && y < 12 && Math.abs(x - 11.5) < t);
const V1 = {
  fence: [34, (o, v) => (x, y, z) => { const p = Math.max(Math.abs(x - 11.5), Math.abs(y - 11.5)); if (p < 2.6 && z < 30 - (v === 3 ? 6 : 0)) return ['#6b5238', z > 28 ? 1.25 : 0.85 + (vnoise(z * 0.2, v) - 0.5) * 0.4]; const sag = v === 5 ? (x + y) * 0.12 : 0; for (const h of [9, 20]) if (z >= h - sag && z < h + 4 - sag && link(o.n || 3, x, y, 1.1) && !(v === 6 && h === 20 && x + y > 26)) return ['#8a6d4a', 0.85 + hash((x + y) >> 3, h, v) * 0.3]; return null; }],
  tel: [50, (o, v) => (x, y, z) => { const p = Math.hypot(x - 11.5, y - 11.5); if (p < 2 && z < 46) return ['#6f7674', pas(x, z, 0, v, 0.6) ? 0.7 : 1.05]; if (z < 44 && z > 1 && link(o.n || 3, x, y, 0.6)) { const s = x + y; if (z > 41 || z === 20 || (s + z) % 6 === 0 || (s - z + 60) % 6 === 0) return vnoise(s * 0.2 + v, z * 0.12) > 0.72 && z < 38 ? null : ['#8d9490', 0.95]; } if (z > 43 && z < 48 && link(o.n || 3, x, y, 0.6) && (x + y + z) % 5 === 0) return ['#6a5648', 1.1]; return null; }],
  duvarcik: [30, (o, v) => (x, y, z) => z < 21 + (vnoise((x + y) * 0.2 + v, 2) > 0.7 ? -7 : 0) && (link(o.n || 3, x, y, 5) || Math.max(Math.abs(x - 11.5), Math.abs(y - 11.5)) < 5) ? (() => { const r = z / 5 | 0, s = (x + y + r * 4) % 10; return s === 0 || z % 5 === 0 ? ['#4a4a44', 0.8] : [hash((x + y + r * 4) / 10 | 0, r, v) > 0.8 ? '#6a6f52' : '#7d7a70', 0.82 + hash((x + y + r * 4) / 10 | 0, r, v) * 0.35]; })() : null],
  bariyer: [26, (o, v) => (x, y, z) => { const t = z < 6 ? 6 : z < 12 ? 6 - (z - 6) * 0.5 : 3; return z < 22 && link(o.n || 3, x, y, t) ? [vnoise((x + y) * 0.2, z * 0.2 + v) > 0.68 ? '#6d5f4a' : '#97968c', z > 14 && z < 19 && ((x + y) >> 2) % 2 ? 0.7 : 1] : null; }],
  log: [16, (o, v) => (x, y, z) => { const d = Math.hypot(y - 11.5 + Math.sin(x * 0.2) * 0.7, z - 6); return d < 6.4 ? x > 22 || x < 1 ? ['#b8945f', (d | 0) % 3 === 0 ? 0.72 : 1.05] : z > 9 && vnoise(x * 0.25 + v, y * 0.3) > 0.56 ? ['#5f6e3a', 0.95] : ['#5d4936', 0.75 + vnoise(x * 0.12 + v, (z + y) * 0.5) * 0.6] : null; }],
  barrel: [30, (o, v) => (x, y, z) => { const d = Math.hypot(x - 11.5, y - 11.5); return z < 24 && d < (z === 8 || z === 16 ? 8.6 : 8) ? z > 22 && d < 6.6 ? [v % 3 ? '#4a4f4c' : '#1c2a2c', 1] : pas(x, y, z, v, 0.56) ? [RUST, 0.95] : [['#4f665a', '#7d4236', '#4a6272', '#8a7a48'][v % 4], 1] : null; }],
  sandbag: [30, (o, v) => (x, y, z) => { const r = z / 6 | 0; if (r > 3 || y < 4 + r || y > 19 - r) return null; const X = x + (r & 1) * 6, e = Math.hypot((X % 12) - 5.5, ((z % 6) - 2.8) * 1.9); return e > 6.3 ? null : ['#96855f', 0.8 + hash(X / 12 | 0, r, v) * 0.3 + (z % 6 > 4 ? 0.1 : 0)]; }],
  tent: [46, (o, v) => (x, y, z) => { const h = 40 - Math.abs(y - 11.5) * 3.3; if (z > h || x < 1 || x > 22) return null; const c = ['#7d7857', '#5f7060', '#86694c'][v % 3]; if (x > 20 && Math.abs(y - 11.5) < 6 - z * 0.17) return x > 21 ? null : ['#14130f', 1]; return [c, (x % 7 === 0 ? 0.8 : 1) + (vnoise(x * 0.3 + v, z * 0.2) - 0.5) * 0.25]; }],
  table: [26, (o, v) => (x, y, z) => { if (z < 16) return (x < 4 || x > 19) && (y < 5 || y > 18) && x > 1 && x < 22 && y > 2 && y < 21 ? ['#4a3828', 1] : null; if (x < 1 || x > 22 || y < 2 || y > 21) return null; if (z < 19) return ['#8d6c4a', y % 5 === 0 ? 0.68 : 0.95 + hash(y / 5 | 0, v) * 0.15]; if (o.note) return z < 21 && x > 7 && x < 16 && y > 7 && y < 14 ? ['#e8dfc4', x > 9 && x < 14 && y % 2 ? 0.8 : 1.1] : null; return v % 2 ? (Math.hypot(x - 8, y - 9) < 2.2 && z < 23 ? ['#7f9aa0', 1] : Math.hypot(x - 15, y - 14) < 3.4 && z < 20 ? ['#c4bda6', 1] : null) : Math.hypot(x - 14, y - 9) < 1.8 && z < 25 ? ['#5a7a55', 1.1] : null; }],
  bench: [32, (o, v) => (x, y, z) => { if (x < 1 || x > 22 || y < 3 || y > 21) return null; if (z < 16) return (x < 4 || x > 19) && (y < 6 || y > 18) || z > 4 && z < 7 ? ['#5b4530', 1] : null; if (z < 20) return ['#7a5c3a', y % 6 === 0 ? 0.65 : 1]; if (x > 3 && x < 10 && y > 7 && y < 14 && z < 27) return ['#79868a', z > 24 ? 1.2 : 0.95]; if (y > 15 && y < 17 && x > 9 && z < 22) return ['#9b3d30', 1.1]; if (x > 13 && x < 18 && y > 6 && y < 11 && z < 24) return ['#8a7a48', 1]; return null; }],
  saksi: [30, (o, v) => (x, y, z) => { if (z < 9) return x < 1 || x > 22 || y < 1 || y > 22 ? null : ['#6f5538', z === 4 ? 0.7 : 1]; if (x < 2 || x > 21 || y < 2 || y > 21) return null; if (z < 11) return ['#3c2f22', 1]; const i = x / 7 | 0, j = y / 7 | 0, h = 10 + hash(i, j, v) * 12, d = Math.hypot(x % 7 - 3, y % 7 - 3); if (z < 11 + h && d < 3.4 - Math.abs(z - 11 - h * 0.6) * 0.16) return hash(x, y, z) > 0.94 ? [['#b8442f', '#d0a040', '#8a4a78'][v % 3], 1.1] : [['#5f7c3c', '#4d6b38', '#7a8a44'][v % 3], 0.8 + hash(x, z, y) * 0.45]; return null; }],
  can: [60, () => (x, y, z) => { if ((x < 3 || x > 20) && Math.abs(y - 11.5) < 2 && z < 56) return ['#5b4530', 1]; if (z > 52 && z < 57 && Math.abs(y - 11.5) < 2.5) return ['#6b5238', 1]; const h = 50 - z; if (h > 0 && h < 22 && Math.hypot(x - 11.5, y - 11.5) < 2.6 + h * 0.13 + Math.max(0, h - 16) * 0.5) return ['#b08d3e', z === 32 ? 1.4 : 0.95]; return null; }],
  jenerator: [34, (o, v) => (x, y, z) => { if (x < 1 || x > 22 || y < 4 || y > 19 || z > 25) return z > 24 && z < 32 && Math.hypot(x - 5, y - 9) < 1.8 ? ['#2c2e2e', 1] : null; if (z < 3) return ['#26292b', 1]; if (y > 18 && x > 3 && x < 13 && z > 7 && z < 20) return ['#26292b', z % 3 ? 0.9 : 1.5]; if (y > 18 && x > 15 && x < 20 && z > 14 && z < 20) return ['#c9bfa4', 1]; return pas(x, y, z, v, 0.64) ? [RUST, 1] : ['#b8923f', 1]; }],
  heykel: [84, () => (x, y, z) => { if (z < 18) return Math.max(Math.abs(x - 11.5), Math.abs(y - 11.5)) < (z < 4 ? 11 : 9) ? ['#8b8c84', z === 10 ? 0.75 : 1] : null; const d = Math.hypot(x - 11.5, y - 11.5); if (z < 58 && d < 6.4 - Math.abs(z - 44) * 0.09) return ['#7c8078', 0.9 + (Math.round(Math.atan2(y - 11, x - 11) * 4) & 1) * 0.12]; if (Math.hypot(d, (z - 65) * 0.8) < 5) return ['#8b8f86', x > 14 && z > 62 && z < 65 ? 0.6 : 1.05]; return null; }],
  // demirci ocağı: arkada tuğla ocak, önde örs
  demirci: [48, () => (x, y, z) => { if (x > 13 && y > 11 && x < 23 && y < 23) { if (z < 9) return x > 15 && y > 13 && x < 21 && y < 21 ? ['#6a4b30', 1] : null; if (z < 12) return x > 16 && y > 14 && x < 20 && y < 20 ? ['#6f797d', 0.8] : null; return z < 16 && y > 13 && y < 21 && (x > 14 || (y > 15 && y < 19)) ? ['#a3b0b4', z > 14 ? 1.3 : 0.9] : null; } if (x > 14 || y > 21 || x < 1 || y < 1) return null; if (z > 27) return x > 2 && x < 9 && y > 4 && y < 13 && z < 46 ? ['#6b4a3e', z % 5 === 0 ? 0.6 : 1] : null; if (x > 11 && y > 5 && y < 17 && z > 7 && z < 19) return x > 12 ? null : ['#ff9a3a', 1.1 + vnoise(y * 0.5, z * 0.5) * 0.5]; const r = z / 5 | 0; return z % 5 === 0 || (x + y + r * 4) % 8 === 0 ? ['#4c342c', 0.9] : ['#8a5644', 0.85 + hash((x + y + r * 4) / 8 | 0, r) * 0.3]; }],
  canta: [20, (o, v) => (x, y, z) => { const c = ['#7a5a34', '#4c5f46', '#6d3f38', '#44566a'][v % 4], d = Math.hypot((x - 11.5) / 5.6, (y - 11.5) / 4.4); if (z > 15 || d > 1 - Math.max(0, z - 11) * 0.12) return null; if (y > 14 && z > 1 && z < 8 && x > 7 && x < 16) return [c, z === 7 ? 0.6 : 1.25]; return (x === 8 || x === 15) && y > 11 ? ['#2f261c', 1] : [c, z > 11 ? 1.2 : z === 10 ? 0.65 : 0.95]; }],
  valiz: [20, (o, v) => (x, y, z) => { const c = ['#7d4a32', '#58616a', '#6a6a3c'][v % 3]; if (y < 8 || y > 15) return null; if (z > 11) return z < 15 && y > 10 && y < 13 && x > 8 && x < 15 && (z === 14 || x === 9 || x === 14) ? ['#2a2420', 1] : null; if (x < 3 || x > 20) return null; return x === 6 || x === 17 ? ['#3a2a1e', 1] : z === 6 ? [c, 0.6] : [c, z > 10 ? 1.25 : 1]; }],
  torba: [20, (o, v) => (x, y, z) => { const r = 7.5 - Math.abs(z - 4) * 0.62 + (vnoise(x * 0.5 + v, y * 0.5 + z * 0.3) - 0.5) * 2.4, d = Math.hypot(x - 11.5, y - 11.5); if (z > 14 || d > (z > 11 ? 2 : r)) return null; return [['#8a7a5c', '#5c6458', '#6f5a48'][v % 3], z > 11 ? 0.7 : 0.8 + vnoise(x * 0.6, z * 0.6 + v) * 0.5]; }],
  kazan: [30, () => (x, y, z) => { const d = Math.hypot(x - 11.5, y - 11.5); if (z < 5) return d < 9 && d > 5 && hash(x >> 2, y >> 2) > 0.3 ? ['#3a281b', 1] : null; return z < 21 && d < 8.5 + (z > 18 ? 1 : 0) ? z > 19 && d < 7.5 ? ['#7a8a4a', 1.1] : ['#2c2e2e', 1.1] : null; }],
};
// Uğultu Kökü: yerden çıkan, nabız gibi atan taş ve et karışımı
const kokF = (f, dead) => (x, y, z) => { const d = Math.hypot(x - 11.5, y - 11.5), b = dead ? 0 : Math.sin(f / 6 * Math.PI * 2); if (z < 4) return d < 11.5 - z * 0.7 + (vnoise(x * 0.5, y * 0.5) - 0.5) * 3 ? ['#4a2c2c', 0.8 + hash(x, y) * 0.5] : null; const h = dead ? 18 : 62, w = 7.6 - z * 0.085 + Math.sin(z * 0.35) * 1.1, tw = Math.sin(z * 0.12) * 1.8; if (z > h - (vnoise(x * 0.4, y * 0.4) * 10) || Math.hypot(x - 11.5 - tw, y - 11.5) > w) return null; const cr = vnoise(Math.atan2(y - 11.5, x - 11.5 - tw) * 2.6 + z * 0.05, z * 0.11); return !dead && Math.abs(cr - 0.5) < 0.05 + b * 0.012 ? ['#e0563a', 1.35 + b * 0.35] : ['#6a5a58', 0.72 + cr * 0.6]; };

Object.assign(OBJ, { canta: {}, valiz: {}, torba: {}, tel: { b: 1 }, duvarcik: { b: 1 }, bariyer: { b: 1 }, saksi: { b: 1 }, can: { b: 1 }, jenerator: { b: 1 }, heykel: { b: 1, s: 1 }, kazan: { b: 1 }, demirci: { b: 1 }, kok: { b: 1, s: 1 }, kokolu: { b: 1 } });
for (const k in VOX) { OBJ[k] = { b: 1, ...(VOX[k].big ? { s: 1 } : {}) }; } OBJ.parca = { b: 1 }; OBJ.parcab = { b: 1, s: 1 };
const JOIN = { fence: 1, tel: 1, duvarcik: 1, bariyer: 1 };

{
  const old = drawObj, W = 58, bake = (key, h, fn, kenar) => Pix.bake(key, 54, h + 28, 27, h + 14, fn, { native: 1, kenar });
  drawObj = (c, o, X, Y, k, time, low) => {
    if (o.t === 'parca' || o.t === 'parcab' || VOX[o.t]) {
      const r = o.root || o, M = VOX[r.t], v = r.v !== undefined ? r.v : hash(r.x, r.y, 7) * 40 | 0, i = o.x - r.x, j = o.y - r.y;
      const s = bake(`V${r.t}${v}${r.r ? 'r' : ''}${i}_${j}`, M.h, g => { const f = M.f(v), D = M.d * 24; vox(g, M.h, r.r ? (x, y, z) => f(y, D - 1 - x, z) : f, i, j); }); return Pix.put(c, s, X, Y, false, k);
    }
    const q = V1[o.t]; if (q) { const v = hash(o.x, o.y, 7) * 7 | 0; return Pix.put(c, bake(`v${o.t}${v}n${o.n || 0}${o.note ? 'k' : ''}`, q[0], g => { if (!JOIN[o.t]) shade(g, 13, 6, 0.25); vox(g, q[0], q[1](o, v)); }, !JOIN[o.t]), X, Y, false, k); }
    if (o.t === 'kok' || o.t === 'kokolu') { const f = o.t === 'kok' ? Math.floor(time * 5) % 6 : 0; return Pix.put(c, bake(o.t + f, 70, g => { shade(g, 20, 9, 0.35); vox(g, 70, kokF(f, o.t === 'kokolu')); }), X, Y, false, Math.max(k, o.t === 'kok' ? 0.6 : 0)); }
    old(c, o, X, Y, k, time, low);
  };
  // Çatılar: ahşap ve tuğla evlerde beşik çatı, betonarmede korkuluklu düz dam
  const roofF = (r, x0, y0) => {
    const w = r.w * 24, d = r.h * 24, flat = r.st === 'beton' || r.st === 'siva' || r.duz, along = r.w >= r.h, S = along ? d : w, sl = r.st === 'cam' ? 0.3 : 0.42, v = hash(r.x, r.y) * 90 | 0;
    if (flat) return (x, y, z) => { x += x0; y += y0; if (x < 0 || y < 0 || x >= w || y >= d || z > 10) return null; const e = Math.min(x, y, w - 1 - x, d - 1 - y); if (e < 4) return z < 8 ? [r.wc || r.c, z > 5 ? 1.15 : 0.9] : null; if (z > 1) { const a = x - w * 0.6, b = y - d * 0.4; return Math.abs(a) < 13 && Math.abs(b) < 9 && z < 9 ? ['#7d8380', z > 6 ? 1.05 : (x % 4 ? 0.9 : 0.6)] : null; } if (vnoise(x * 0.05 + v, y * 0.05) > 0.7) return ['#55633a', 0.85 + hash(x, y) * 0.3]; return [r.c, (x % 72 === 0 || y % 72 === 0 ? 0.66 : 0.88) + (vnoise(x * 0.09, y * 0.09 + v) - 0.5) * 0.35]; };
    return (x, y, z) => {
      x += x0; y += y0; if (x < 0 || y < 0 || x >= w || y >= d) return null; const a = along ? y : x, l = along ? x : y, L = along ? w : d, u = Math.min(a, S - 1 - a), top = 3 + u * sl;
      if (z > top) { const cx = L * 0.3, near = Math.abs(l - cx) < 7 && Math.abs(a - S * 0.32) < 7; return near && r.st !== 'cam' && z < 3 + S * 0.5 * sl + 12 ? ['#6d5a50', (z + (l >> 2)) % 5 === 0 ? 0.6 : 0.95] : null; }
      if (z < top - 3) return l < 3 || l > L - 4 ? [r.wc || r.c, l % 6 === 0 || a % 6 === 0 ? 0.68 : 0.95] : ['#1c1a18', 1];
      if (r.st === 'cam') return l % 12 < 1 || a % 24 < 1 ? ['#8d9490', 1] : vnoise(l * 0.08 + v, a * 0.08) > 0.66 ? ['#5f7c4c', 0.8] : ['#7d9c98', (l + a) % 17 < 3 ? 1.25 : 0.95];
      const row = u / 5 | 0, s = (l + (row & 1) * 4) / 8 | 0, n = hash(s, row, v); if (vnoise(l * 0.045 + v, a * 0.045) > 0.76) return n > 0.4 ? ['#17171a', 1] : ['#4a3a2c', 1]; if (u > S / 2 - 3) return [r.c, 1.25]; return [vnoise(l * 0.07 + 9, a * 0.07 + v) > 0.68 ? '#5a6440' : r.c, (u % 5 === 0 ? 0.62 : (l + (row & 1) * 4) % 8 === 0 ? 0.78 : 0.86 + n * 0.3)];
    };
  };
  drawRoofTile = (c, X, Y, r, k, x, y) => { const i = x - r.x, j = y - r.y, H = r.H || (r.H = r.st === 'beton' || r.st === 'siva' || r.duz ? 12 : Math.ceil(Math.min(r.w, r.h) * 12 * 0.42 + 18)); Pix.put(c, bake(`R${r.x}_${r.y}_${i}_${j}`, H, g => vox(g, H, roofF(r, i * 24, j * 24))), X, Y - W * PS, false, k); };
}
