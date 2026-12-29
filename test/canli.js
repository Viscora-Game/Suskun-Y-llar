// Gerçek zamanlı dövüş dengesi. Tarayıcı konsolunda dosyayı yükle: canliTest(['suskun','suskun'], 'levye', 'acemi', 20)
// acemi: durduğu yerde vurur. usta: düşman kolunu kaldırınca iter ya da geri çekilir.
function canliTest(tipler, silah = null, tarz = 'acemi', n = 20, t = 0, ek = {}) {
  const R = { kazan: 0, olum: 0, uzun: 0, can: 0, sure: 0 }, go = UI.gameOver, X0 = 30, Y0 = 88; const sv = save; save = () => {}; UI.gameOver = () => { R._ = 1; G.oldu = null; };
  for (let i = 0; i < n; i++) {
    R._ = 0; S = newState('Bot', 'muhafiz', { str: 5, agi: 4, per: 4, cha: 3, ...ek.s }); S.mod = 'serbest'; S.ay = { yog: 1, gan: 1, bas: 0 }; UI.close(); for (let y = Y0 - 9; y < Y0 + 10; y++) for (let x = X0 - 9; x < X0 + 10; x++) S.kesik[x + '_' + y] = [1, 1]; S.party[0].weapon = silah ? newGear(silah) : null; if (ek.mermi) give('mermi', ek.mermi);
    for (const k of ek.dost || []) join(k); if (!i) G.enter('dunya', [X0, Y0]); else { G.placeParty(X0, Y0); G.nefes = 100; G.hedef = null; G.mode = 'explore'; } G.actors = G.actors.filter(a => a.kind === 'party'); FX.freeze = 0;
    tipler.forEach((k, j) => { const a = j / tipler.length * 1.6, x = Math.round(X0 + Math.cos(a) * 6), y = Math.round(Y0 + Math.sin(a) * 6), q = G.actor('foe', 't' + j, x, y, G.foeStats(FOES[k], { t }), { type: k, foe: FOES[k], g: 't', t, hx: x, hy: y }); G.actors.push(q); }); const F = () => G.actors.filter(a => a.kind === 'foe'); F().forEach(a => G.uyandir(a)); let s = 0;
    for (; s < 90 && !R._; s += 0.05) {
      const h = G.hero(); h.vb = h.vb || 0; const L = F().sort((a, b) => uzak(a, h) - uzak(b, h)); if (!L.length) break; G.keys = {}; const y = L[0], d = uzak(y, h);
      if (tarz === 'usta') { if (y.type === 'tukuren') { if (!G.hedef) G.hedef = y; G.update(0.05); continue; } const hz = L.filter(a => a.hz > 0 && uzak(a, h) < 1.8 && !a.cig); if (h.vb <= 0 && hz.length && G.nefes > 11) G.it(); else if (h.vb <= 0 && d < erim(G.elde(h, d)) && G.nefes >= G.bedel(G.elde(h, d))) G.vur(y); else if (h.vb <= 0 && G.nefes > 60 && d > 1.6) G.keys = { jx: ((y.x - h.x) - (y.y - h.y)) / d, jy: ((y.x - h.x) + (y.y - h.y)) / d }; else if (d < 2.2) { const vx = h.x - y.x + (X0 - h.x) * 0.12, vy = h.y - y.y + (Y0 - h.y) * 0.12, u = Math.hypot(vx, vy) || 1; G.keys = { jx: (vx - vy) / u, jy: (vx + vy) / u }; } }
      else if (!G.hedef) G.hedef = y; G.update(0.05);
    }
    if (R._) R.olum++; else if (F().length) R.uzun++; else R.kazan++; R.can += Math.max(0, S.party[0].hp) / S.party[0].max; R.sure += s;
  }
  UI.gameOver = go; save = sv; G.keys = {}; return `${tipler.join('+')} t${t} ${silah || 'yumruk'} ${tarz}: kazan ${R.kazan} ölüm ${R.olum} uzun ${R.uzun}, kalan can %${Math.round(R.can / n * 100)}, ${(R.sure / n).toFixed(0)} sn`;
}
