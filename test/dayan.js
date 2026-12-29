// Dayanıklılık testi: her kişi, her nesne, rastgele cevaplar. Tarayıcıda: await dayan(1)
async function dayan(tur = 1, perde = 2) {
  G.fast = true; const out = [], hata = (n, e) => out.push(n + ': ' + (e.stack || e).slice(0, 260)); let n = 0, sav = 0; const fg = G.fightGroup, ks = kokSavas, en = ending; G.fightGroup = () => { sav++; }; kokSavas = () => { sav++; }; ending = id => { out['son_' + id] = 1; };
  try {
    for (let t = 0; t < tur; t++) {
      UI.leaveScene(); S = newState('Bot', Object.keys(BACKGROUNDS)[t % 6], { str: 5, agi: 5, per: 5, cha: 5 }); if (perde > 1) Object.assign(S.flags, { gorev: 1, torenAd: 1, torenKatil: 1, miraBitti: 1, son: 'su', perde2: 1, gozlemAcik: 1, ahirAcik: 1, salonAcik: 1, madenAcik: 1 }); for (const k in COMPANIONS) join(k); give('pul', 500); for (const k in ITEMS) if (ITEMS[k].type === 'key') give(k); G.enter('dunya', [16, 66]);
      const coz = async ad => { for (let i = 0; i < 40; i++) { if (UI.talking()) { if (!UI.opts) { await new Promise(r => setTimeout(r, 0)); continue; } const b = $('dlgOpts').querySelectorAll('.opt').length; if (!b) break; try { UI.pickOption(rnd(0, b - 1)); } catch (e) { hata(ad, e); UI.endDlg(); break; } await new Promise(r => setTimeout(r, 0)); } else if (!$('modal').hidden) { const L = [...$('mBody').querySelectorAll('button:not([disabled])')]; try { if (L.length && i < 6) L[rnd(0, L.length - 1)].click(); else UI.close(); } catch (e) { hata(ad, e); UI.close(); } } else break; } UI.endDlg(); UI.close(); G.mode = 'explore'; n++; };
      for (const a of [...G.actors]) if (a.kind === 'npc') for (let i = 0; i < 4; i++) { try { G.talk(a); } catch (e) { hata(a.id, e); } await coz(a.id); }
      for (const f of [...G.actors]) if (f.kind === 'foe' && f.dlg) { try { UI.dlg(typeof f.dlg === 'function' ? f.dlg() : f.dlg); } catch (e) { hata(f.type, e); } await coz(f.type); }
      for (const o of G.map.o.flat()) if (o && G.usable(o)) { const ad = (o.name || o.t) + ' ' + o.x + ',' + o.y; try { G.use(o); } catch (e) { hata(ad, e); } await coz(ad); }
      for (let i = 0; i < 12; i++) pass(9);
    }
  } finally { G.fightGroup = fg; kokSavas = ks; ending = en; G.fast = false; } return [n + ' etkileşim, ' + sav + ' dövüş çağrısı', Object.keys(out).filter(k => /^son_/.test(k)), ...new Set(out)];
}
