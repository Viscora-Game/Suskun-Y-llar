// Tarayıcıda çalışır: araçları vadide yollar boyunca sürer, takılma ve hata sayar. await surusTest()
async function surusTest(kez = 6, sn = 40) {
  const R = { kez: 0, metre: 0, takilma: 0, icinde: 0, inemedi: 0, enUzunMs: 0, topMs: 0, adim: 0, tip: {} }, KY = Object.keys(WORLD).filter(k => S.arac && WORLD[k].at);
  for (let k = 0; k < kez; k++) {
    const [p, t] = HAZIR_ARAC[k % HAZIR_ARAC.length], q = S.ekArac[p]; if (!q) continue; G.actors = G.actors.filter(a => a.kind !== 'foe'); const o = G.map.o[q[1]][q[0]], e = S.arac[q[0] + '_' + q[1]] || aracDur(o); G.hero().x = G.hero().tx = q[0]; G.hero().y = G.hero().ty = q[1]; if (!e.al || e.hp > 14) { e.hp = 100; e.yak = 40; G.bin(e); } if (!binek()) continue; R.kez++; let X = e.x, Y = e.y, m0 = R.metre, son = 0, i = 0;
    const T = KY.map(z => WORLD[z].at).sort((a, b) => Math.hypot(a[0] - e.x, a[1] - e.y) - Math.hypot(b[0] - e.x, b[1] - e.y))[2]; let sx = X, sy = Y;
    for (i = 0; i < sn * 20 && binek(); i++) {
      if (!G.aracHedef && i % 20 === 0) { const d = Math.hypot(T[0] - e.x, T[1] - e.y); if (d < 6) break; const u = Math.min(1, 26 / d); G.aracYol(Math.round(e.x + (T[0] - e.x) * u), Math.round(e.y + (T[1] - e.y) * u)); }
      const t0 = performance.now(); G.sur(G.hero(), 0.05, 0, 0); const ms = performance.now() - t0; R.topMs += ms; R.enUzunMs = Math.max(R.enUzunMs, ms); R.adim++; const g = Math.hypot(e.x - X, e.y - Y); R.metre += g; X = e.x; Y = e.y;
      if (i % 80 === 79) { if (Math.hypot(e.x - sx, e.y - sy) < 0.8) R.takilma++; sx = e.x; sy = e.y; } if (G.map.blocked(Math.round(e.x), Math.round(e.y))) R.icinde++; if (i % 200 === 0) await new Promise(r => setTimeout(r));
    }
    R.tip[t + '/' + p] = `${Math.round(R.metre - m0)} m, ${(i / 20).toFixed(0)} sn, hp ${Math.round(e.hp)}`; e.s = 0; if (binek() && !G.in_(1)) { R.inemedi++; S.binek = 0; }
  } R.topMs = +(R.topMs / R.adim).toFixed(3); R.enUzunMs = +R.enUzunMs.toFixed(1); return R;
}
