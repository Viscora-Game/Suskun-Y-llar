// Tarayıcı konsolunda: await barisTest()
// Savaşsız yolları uçtan uca oynar: boss konuşmaları, yolda karşılaşma, dövüşte yatıştırma, yedek yoldaşlar.
async function barisTest() {
  G.fast = true; const R = [], bek = n => new Promise(q => setTimeout(q, n)), ol = async (f, ms = 6000) => { const t = Date.now(); while (!f() && Date.now() - t < ms) await bek(20); return !!f(); };
  const kur = (n, yol = ['toren', 'mira', 'kesh']) => { UI.leaveScene(); UI.endDlg(); UI.close(); C = null; S = newState('Bot', 'muhafiz', { str: n, agi: n, per: n, cha: n }); Object.assign(S.flags, { gorev: 1, torenKatil: 1, torenAd: 1, miraBitti: 1, ahirAcik: 1, salonAcik: 1, son: 'su', perde2: 1 }); for (const c of yol) join(c); $('screen').hidden = true; UI.combat(false); G.enter('dunya', MAPS.dunya().start); G.mode = 'explore'; UI.hud(); };
  const ac = o => val(o.go) || '', sec = async hedef => { // hedef düğüme giden seçenekleri izler
    for (let i = 0; i < 12 && !$('dlg').hidden; i++) { await ol(() => UI.opts || $('dlg').hidden); if ($('dlg').hidden) break; const O = [...$('dlgOpts').children], k = O.findIndex(b => hedef.test(b.textContent)); UI.pickOption(k < 0 ? 0 : k); await bek(5); await ol(() => UI.opts || $('dlg').hidden); } };
  // Boss'lar: her düğümde barış yoluna giden seçeneği düğüm tablosundan bul
  for (const id of ['madenci', 'bogulan', 'sofor', 'yuzsuz', 'yarali']) for (const not of [0, 1]) {
    kur(10); if (not) { for (const n in NOTES) S.notes.push(n); give('bal', 1); give('et', 4); } const a = G.actors.find(q => q.type === id); if (!a) { R.push(id + ': haritada yok'); continue; }
    const once = S.gear.length; G.karsila(a); let d = 'bs_' + id, iz = [];
    for (let i = 0; i < 10 && !$('dlg').hidden; i++) { await ol(() => UI.opts); const L = val(DLG[d].o).filter(o => !o.if || o.if()), k = Math.max(0, L.findIndex(o => /_iyi$/.test(ac(o)))), q = L[k].go ? k : Math.max(0, L.findIndex(o => o.go)), h = ac(L[q]); iz.push(d); UI.pickOption(q); await bek(5); if (!h) { await ol(() => $('dlg').hidden); break; } d = h; }
    const ok = S.flags['bs_' + id] && G.mode === 'explore' && !C; R.push(`${id}${not ? ' (notlu)' : ''}: ${ok ? 'barış' : 'OLMADI ' + G.mode} [${iz.join('>')}], ödül ${S.gear.length - once}`);
    G.enter('dunya', [G.hero().tx, G.hero().ty]); const b = G.actors.find(q => q.type === id); if (b && !b.sleep && !G.isPassive(b)) R.push(id + ': GERİ GELDİ');
  }
  // Yolda karşılaşma
  for (const tur of ['suskun', 'kurt']) { kur(10); const a = G.actors.find(q => q.kind === 'foe' && q.type === tur && !G.isPassive(q)); if (!a) { R.push(tur + ': yok'); continue; } G.karsila(a); await ol(() => UI.opts); const L = val(DLG.kars_can.o).filter(o => !o.if || o.if()), k = L.findIndex(o => ac(o) === 'kars_sus'); UI.pickOption(k); await ol(() => UI.opts || $('dlg').hidden); UI.pickOption(0); await ol(() => $('dlg').hidden); R.push(`karşılaşma ${tur}: ${G.isPassive(a) && G.mode === 'explore' ? 'barış' : 'OLMADI'}`); }
  // Dövüşte yatıştırma
  { kur(10, ['toren']); const a = G.actors.find(q => q.type === 'suskun' && !q.re && !G.isPassive(q)); const h = G.hero(), m = G.map; let y = null; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = a.tx + i, z = a.ty + j; if (!y && Math.abs(i) + Math.abs(j) > 3 && m.in(x, z) && !m.blocked(x, z) && los(m, x, z, a.tx, a.ty)) y = [x, z]; } G.enter('dunya', y); G.fightGroup(a.g, { surprise: true }); let n = 0; const kalan = () => C ? C.units.filter(iknaOlur).length : 0, bas = kalan();
    for (let i = 0; i < 60 && C && !C.over; i++) { if (!await ol(() => !C || C.over || (C.input && !C.busy), 8000)) { R.push('yatıştırma TAKILDI'); break; } if (!C || C.over) break; const u = C.active, t = C.units.filter(q => iknaOlur(q) && iknaUzak(u, q))[0]; if (t && u.ap >= 4) { C.sel = { x: t.tx, y: t.ty, t }; u.m.hp = u.m.max; ikna(t); n++; } else { u.m.hp = u.m.max; endTurn(); } await bek(30); }
    await ol(() => !C); R.push(`dövüşte yatıştırma: ${bas} düşman, ${n} deneme, sonuç ${C ? 'SÜRÜYOR' : G.mode}`); }
  // Yedek yoldaşlar
  for (const id of ADAYLAR) { kur(10); if (G.actors.some(q => q.m.look === id)) R.push(id + ': ERKEN GÖRÜNDÜ'); const m = member('kesh'); S.party.splice(S.party.indexOf(m), 1); S.fate.kesh = KAYIP[0]; give('pul', 60); give('ot', 3); give('bandaj', 2); give('ekmek', 3); G.enter('dunya', MAPS.dunya().start); const v = G.map.npcs.find(q => q.id === 'k_' + id), g = G.actors.find(q => q.m.look === id); UI.dlg(id); await ol(() => UI.opts); const L = val(DLG[id].o).filter(o => !o.if || o.if()); UI.pickOption(0); await ol(() => member(id), 1500); R.push(`${id}: ${member(id) ? 'katıldı' : 'KATILMADI'}, haritada ${v && g ? 'var' : 'YOK'}, ${L.length} seçenek`); UI.endDlg(); if (yerAcik()) R.push(id + ': YER HÂLÂ AÇIK'); }
  G.fast = false; UI.scene ? UI.scene() : 0; return R;
}
