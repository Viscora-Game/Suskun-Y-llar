'use strict';
// Parçacıklar, geçici ışıklar, hava durumu. x, y kare; z sanat pikseli (yükseklik).
const FX = {
  P: [], L: [], flash: 0, red: 0, bolt: 0, rain: 0, freeze: 0,
  add(o) { if (this.P.length < 900) this.P.push({ z: 0, vx: 0, vy: 0, vz: 0, g: 0, t: 0, d: 1, s: 1, ...o }); },
  many(n, f) { for (let i = 0; i < n; i++) this.add(f(i)); },
  light(x, y, col, r, d) { this.L.push({ x, y, col, r, d, t: 0 }); },
  R: (a = 1) => (Math.random() - 0.5) * 2 * a,
  blood(t, dx, dy, n, mon) {
    const C = mon ? ['#5b1620', '#7d2129', '#3a0d14'] : ['#8f1f1c', '#b12a22', '#5f1413'], l = Math.hypot(dx, dy) || 1;
    this.many(n, i => ({ x: t.x, y: t.y, z: 18 + Math.random() * 10, vx: dx / l * 2.4 * Math.random() + this.R(0.9), vy: dy / l * 2.4 * Math.random() + this.R(0.9), vz: 20 + Math.random() * 45, g: 170, d: 0.9, s: 1 + i % 3, c: C[i % 3], stick: 1 }));
    Ground.stain(t.x + dx / l * 0.5, t.y + dy / l * 0.5, 13, C, n * 3);
  },
  dust(x, y, n = 5, c = '#a89a80') { this.many(n, () => ({ x: x + this.R(0.2), y: y + this.R(0.2), z: 1, vx: this.R(0.5), vy: this.R(0.5), vz: 6 + Math.random() * 7, d: 0.5 + Math.random() * 0.3, s: 2, c, a: 0.5, grow: 3 })); },
  smoke(x, y, z, n, c = '#6d6a66', r = 0.25) { this.many(n, () => ({ x: x + this.R(r), y: y + this.R(r), z: z + Math.random() * 5, vx: 0.12 + this.R(0.12), vy: -0.12 + this.R(0.12), vz: 11 + Math.random() * 12, d: 1.6 + Math.random(), s: 3, c, a: 0.3, grow: 4 })); },
  spark(x, y, z, n, c = ['#ffe9a8', '#ffb347', '#ff7a2c']) { this.many(n, i => ({ x, y, z, vx: this.R(2), vy: this.R(2), vz: 15 + Math.random() * 60, g: 150, d: 0.35 + Math.random() * 0.4, s: 1 + i % 2, c: c[i % 3], glow: 1 })); },
  muzzle(u, t) { const s = Math.sign((t.x - t.y) - (u.x - u.y)) || 1, l = Math.hypot(t.x - u.x, t.y - u.y) || 1, a = (t.x - u.x) / l, b = (t.y - u.y) / l; this.spark(u.x + a * 0.7, u.y + b * 0.7, 27, 9); this.smoke(u.x + a * 0.8, u.y + b * 0.8, 25, 5, '#b8b2a6', 0.1); this.light(u.x + a, u.y + b, [1.5, 1.1, 0.6], 7, 0.13); this.add({ x: u.x, y: u.y, z: 26, vx: -s * 0.8, vy: s * 0.8, vz: 40, g: 190, d: 1.4, s: 2, c: '#d8b356', bounce: 1 }); this.flash = 0.12; },
  impact(t) { this.dust(t.x + this.R(0.5), t.y + this.R(0.5), 6); this.spark(t.x, t.y, 6, 4); },
  glass(x, y) { this.many(22, i => ({ x, y, z: 4, vx: this.R(2.4), vy: this.R(2.4), vz: 20 + Math.random() * 45, g: 190, d: 0.8, s: 1 + i % 2, c: ['#cfe6dc', '#8fb5a6', '#ffffff'][i % 3], bounce: 1 })); },
  boom(x, y) { this.spark(x, y, 6, 46); this.smoke(x, y, 10, 22, '#4b4541', 0.9); this.light(x, y, [1.9, 1, 0.4], 11, 0.8); this.many(24, () => ({ x: x + this.R(0.8), y: y + this.R(0.8), z: 2, vx: this.R(0.7), vy: this.R(0.7), vz: 20 + Math.random() * 40, d: 0.4 + Math.random() * 0.4, s: 4, c: ['#ff9b3a', '#ffd772', '#e8541f'][Math.random() * 3 | 0], glow: 1, shrink: 1 })); Ground.stain(x, y, 30, ['#1d1a17', '#2a2521', '#14110f'], 420); this.flash = 0.25; },
  death(u) { const m = u.m.monster || u.m.echo; this.blood(u, this.R(), this.R(), m ? 20 : 14, m); if (m) this.many(34, i => ({ x: u.x + this.R(0.25), y: u.y + this.R(0.25), z: 6 + Math.random() * 38, vx: this.R(0.4), vy: this.R(0.4), vz: 8 + Math.random() * 20, d: 0.9 + Math.random() * 0.9, s: 1 + i % 3, c: ['#c9c1b2', '#8f8779', '#5d564c'][i % 3], a: 0.9 })); this.dust(u.x, u.y, 9); },
  heal(t) { this.many(14, i => ({ x: t.x + this.R(0.35), y: t.y + this.R(0.35), z: 4 + Math.random() * 20, vz: 14 + Math.random() * 14, d: 0.9, s: 1 + i % 2, c: i % 2 ? '#b9dc86' : '#eef3d6', glow: 1 })); },
  // Sürekli kaynaklar: ateş, yanan kare, su, yağmur
  ambient(dt, m, near) {
    for (const l of m.lights) { if (!near(l.x, l.y)) continue; if (l.t === 'fire') { if (Math.random() < dt * 9) this.add({ x: l.x + this.R(0.15), y: l.y + this.R(0.15), z: 12, vx: 0.15 + this.R(0.25), vy: this.R(0.25) - 0.1, vz: 22 + Math.random() * 20, d: 1.4 + Math.random(), s: 1, c: Math.random() < 0.5 ? '#ffb347' : '#ff7a2c', glow: 1 }); if (Math.random() < dt * 5) this.smoke(l.x, l.y, 26, 1, '#55524e', 0.1); } if (l.t === 'core' && !S.flags.finalSavas && Math.random() < dt * 8) this.add({ x: l.x + this.R(0.4), y: l.y + this.R(0.4), z: 14, vz: 16, d: 1.2, s: 1, c: '#9be4ff', glow: 1 }); }
    if (C && C.burn) for (const b of C.burn) { if (Math.random() < dt * 26) this.add({ x: b.x + this.R(0.4), y: b.y + this.R(0.4), z: 1, vz: 22 + Math.random() * 20, d: 0.45 + Math.random() * 0.3, s: 3 + (Math.random() * 3 | 0), c: ['#ff9b3a', '#ffd772', '#e8541f'][Math.random() * 3 | 0], glow: 1, shrink: 1 }); if (Math.random() < dt * 4) this.smoke(b.x, b.y, 14, 1, '#3d3936'); }
  },
  update(dt) {
    this.flash = Math.max(0, this.flash - dt); this.red = Math.max(0, this.red - dt * 1.6); this.bolt = Math.max(0, this.bolt - dt * 2.5);
    this.L = this.L.filter(l => (l.t += dt) < l.d);
    this.P = this.P.filter(p => { if ((p.t += dt) >= p.d) return false; if (p.rest) return true; p.x += p.vx * dt; p.y += p.vy * dt; p.vz -= p.g * dt; p.z += p.vz * dt; if (p.z < 0) { p.z = 0; if (p.stick) p.rest = 1; else if (p.bounce) { p.vz = Math.abs(p.vz) * 0.4; p.vx *= 0.5; p.vy *= 0.5; } else p.vz = 0; } return true; });
  },
  draw(c, glow) {
    for (const p of this.P) { if (!!p.glow !== glow) continue; const q = p.t / p.d, X = Math.round((p.x - p.y) * 24) * PS, Y = Math.round((p.x + p.y) * 12 - p.z) * PS, s = Math.max(1, Math.round(p.grow ? p.s + p.grow * q : p.shrink ? p.s * (1 - q) : p.s)) * PS; c.globalAlpha = (p.a || 1) * (q > 0.6 ? (1 - q) / 0.4 : 1); c.fillStyle = p.c; c.fillRect(X - s / 2, Y - s / 2, s, s); }
    c.globalAlpha = 1;
  },
  // Ekran katmanı: yağmur, sis, kırmızı uyarı, şimşek
  screen(c, W, H, time, cx, cy, night) {
    if (this.rain > 0.02) {
      c.strokeStyle = `rgba(168,190,205,${0.3 * this.rain})`; c.lineWidth = 1.5; c.beginPath(); const n = 150 * this.rain | 0;
      for (let i = 0; i < n; i++) { const s = 640 + (i % 5) * 90, x = ((hash(i, 1) * W * 1.2 - time * 90 - cx) % W + W) % W, y = ((hash(i, 2) * H + time * s - cy) % H + H) % H; c.moveTo(x, y); c.lineTo(x - 2.5, y + 17); } c.stroke();
    }
    c.fillStyle = `rgba(210,204,188,${0.3 * (1 - this.rain)})`; for (let i = 0; i < 38; i++) { const s = 7 + (i % 7) * 4, x = ((hash(i, 1) * W + time * s * 0.7 + Math.sin(time + i) * 12 - cx * 0.6) % W + W) % W, y = ((hash(i, 2) * H + time * s - cy * 0.6) % H + H) % H; c.fillRect(x | 0, y | 0, 2, 2); }
    if (this.bolt > 0) { c.fillStyle = `rgba(190,210,240,${this.bolt * 0.35})`; c.fillRect(0, 0, W, H); } if (this.flash > 0) { c.fillStyle = `rgba(255,226,170,${this.flash * 0.7})`; c.fillRect(0, 0, W, H); }
    if (this.red > 0) { const g = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.62); g.addColorStop(0, 'rgba(150,20,16,0)'); g.addColorStop(1, `rgba(150,20,16,${this.red * 0.75})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  },
};
