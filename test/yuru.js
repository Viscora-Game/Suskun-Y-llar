// Serbest yürüyüş testi. Tarayıcıda: await yuruTest()
// Rastgele yönlere ve rastgele noktalara yürür; gövde hiçbir zaman dolu kareye girmemeli.
async function yuruTest(tur = 40) {
  const out = { hata: [], git: 0, takil: 0, tikla: 0, ulas: 0, aci: {} }, fg = G.fightGroup, tm = G.temas; G.fightGroup = () => {}; G.temas = () => {}; const tr = G.map.triggers; G.map.triggers = [];
  const bak = n => { const h = G.hero(), R = GOVDE - 0.03; for (const a of S.party.map(m => G.actors.find(q => q.m === m)).concat(h)) if (a && G.map.blocked(Math.round(a.x), Math.round(a.y))) out.hata.push(n + ' ' + a.id + ' ' + a.x.toFixed(2) + ',' + a.y.toFixed(2)); for (const [i, j] of [[-R, 0], [R, 0], [0, -R], [0, R]]) if (G.map.blocked(Math.round(h.x + i), Math.round(h.y + j))) out.hata.push(n + ' gövde ' + h.x.toFixed(2) + ',' + h.y.toFixed(2)); };
  // aynı hız her açıda
  G.placeParty(26, 65); for (let q = 0; q < 16; q++) { const h = G.hero(); h.x = 26; h.y = 65; const a = q / 16 * Math.PI * 2; G.serbest(h, Math.cos(a), Math.sin(a), 0.05, 3.8); out.aci[q] = +Math.hypot(h.x - 26, h.y - 65).toFixed(3); }
  const YER = Object.values(WORLD).map(w => w.at);
  for (let t = 0; t < tur && out.hata.length < 8; t++) {
    G.placeParty(...YER[t % YER.length]); G.see(true);
    for (let k = 0; k < 12; k++) { const a = Math.random() * 6.283; G.keys = { jx: Math.cos(a), jy: Math.sin(a) }; const h = G.hero(), x = h.x, y = h.y; for (let i = 0; i < 40; i++) { G.update(0.016 + Math.random() * 0.034); bak('çubuk'); } const g = Math.hypot(h.x - x, h.y - y); out.git += g; if (g < 0.1) out.takil++; } G.keys = {};
    for (let k = 0; k < 5; k++) { const h = G.hero(), tx = h.tx + rnd(-12, 12), ty = h.ty + rnd(-12, 12); if (!G.map.in(tx, ty) || G.map.blocked(tx, ty)) continue; const tam = { x: tx + Math.random() * 0.9 - 0.45, y: ty + Math.random() * 0.9 - 0.45 }; if (!G.walkTo(tx, ty, false, null, tam)) continue; out.tikla++; for (let i = 0; i < 1500 && h.path.length; i++) { G.update(0.04); bak('tıkla'); } if (h.tx === tx && h.ty === ty) out.ulas++; else out.hata.push('ulaşmadı ' + [tx, ty, h.x, h.y]); }
    await new Promise(r => setTimeout(r));
  }
  G.fightGroup = fg; G.temas = tm; G.map.triggers = tr; out.git = Math.round(out.git); return out;
}
