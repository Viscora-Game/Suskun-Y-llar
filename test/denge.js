// Tarayıcı konsolunda: await denge('yol',['toren'],20)
// Oyuncu tarafını da basit yapay zekâ oynar; gerçek oyuncu bundan iyi sonuç alır.
async function denge(group, comps, n = 20, bg = 'muhafiz', gear = {}) {
  G.fast = true; const R = { win: 0, loss: 0, lost: 0, rounds: 0, hp: 0, fled: 0 };
  for (let i = 0; i < n; i++) {
    const b = BACKGROUNDS[bg].s; S = newState('Bot', bg, { ...b, per: b.per + 1, agi: b.agi + 1 }); UI.leaveScene();
    Object.assign(S.flags, { gorev: 1, torenKatil: 1, torenAd: 1, miraBitti: 1, ahirAcik: 1, salonAcik: 1, vossSavas: 1, keshGordu: 1, keshSavas: 1, jonGordu: 1, jonSavas: 1, yankiSavas: 1, finalSavas: group === 'koro' ? 1 : 0 }); for (const c of comps) join(c);
    if (!gear.fakir) { give('mermi', 20); give('bandaj', 3); } if (gear.armor) hero().armor = newGear(gear.armor); if (gear.xp) { gainXp(gear.xp); for (const m of S.party) { m.hp = m.max; } } for (const [i, ...L] of gear.tak || []) for (const [id, q, lv] of L) { const m = S.party[i]; if (!m) continue; m[yer(id)] = Object.assign(newGear(id, q), { lv }); giy(m); } if (gear.xp) for (const m of S.party) m.hp = m.max; if (gear.trust !== undefined) for (const m of S.party.slice(1)) m.trust = gear.trust;
    { const m = MAPS.dunya(), t = m.foes.find(q => q.g === group), f = flood(m, ...m.start, (x, y) => m.blocked(x, y), 999, true); let best = null;
      for (let y = t.y - 7; y <= t.y + 7; y++) for (let x = t.x - 7; x <= t.x + 7; x++) if (m.in(x, y) && f.dist[y * m.w + x] >= 0 && !m.foes.some(q => cheb(q, { x, y }) < 3) && los(m, x, y, t.x, t.y)) { const e = Math.abs(cheb({ x, y }, t) - 5); if (!best || e < best[0]) best = [e, x, y]; }
      if (!best) return group + ': yer yok'; G.enter('dunya', [best[1], best[2]]); } const before = S.party.length; G.fightGroup(group); let r = 0;
    for (let t = 0; t < 20000 && C; t++) {
      r = C.round; if (C.input && !C.busy) {
        C.busy = true; const u = C.active; C.input = false;
        const dn = C.units.find(q => q.down && q.side === 'party' && !q.gone && cheb({ x: q.tx, y: q.ty }, { x: u.tx, y: u.ty }) <= 1);
        if (dn && has('bandaj')) { take('bandaj'); dn.down = false; dn.m.hp = 12; u.ap -= 2; }
        await ai(u); if (!C) break; C.busy = false; C.input = true; checkEnd(); if (C && C.resolve) { const q = C.resolve; C.resolve = null; q(); }
      } await new Promise(q => setTimeout(q, 0));
    }
    if (C) return 'TAKILDI ' + JSON.stringify({ i, round: C.round, over: C.over, act: C.active && C.active.m.n });
    if (G.mode === 'over' && hero().hp <= 1 || !$('screen').hidden && $('screen').textContent.includes('Ses kesildi')) R.loss++; else { R.win++; R.hp += S.party.reduce((a, m) => a + m.hp / m.max, 0) / S.party.length; R.lost += before - S.party.length; }
    R.rounds += r; $('screen').hidden = true; UI.endDlg(); UI.close();
  }
  G.fast = false; return `${group} [${comps}] kazanma ${R.win}/${n}, tur ${(R.rounds / n).toFixed(1)}, kalan can %${Math.round(R.hp / Math.max(1, R.win) * 100)}, kaybedilen yoldaş ${R.lost}`;
}
