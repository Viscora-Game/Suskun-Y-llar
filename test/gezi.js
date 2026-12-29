// Hikâyeyi yürüyerek oynayan bot. Tarayıcıda: await gezi(ROTA.kopru)
// Adımlar: [x, y] yürü | 'npc:id' konuş | 'obj:Ad' kullan | 'dinlen' | işlev
const bekle = () => new Promise(q => setTimeout(q, 0));
async function gezi(steps, tercih, opt = {}) {
  G.fast = true; const L = [], hit = {}; let fights = 0; const say = t => L.push(t);
  if (!opt.devam) { S = newState('Bot', opt.bg || 'muhafiz', opt.s || { str: 5, agi: 3, per: 4, cha: 4 }); UI.leaveScene(); G.enter(); UI.dlg('giris'); }
  const settle = async () => {
    for (let t = 0; t < 60000; t++) {
      if (!$('screen').hidden) return 'EKRAN: ' + $('screen').textContent.slice(0, 90);
      if (C) {
        if (C.input && !C.busy) {
          C.busy = true; const u = C.active; C.input = false; const dn = C.units.find(q => q.down && q.side === 'party' && !q.gone && cheb({ x: q.tx, y: q.ty }, { x: u.tx, y: u.ty }) <= 1);
          if (dn && has('bandaj')) { take('bandaj'); dn.down = false; dn.m.hp = 12; u.ap -= 2; } await ai(u);
          if (C) { C.busy = false; C.input = true; checkEnd(); if (C.resolve) { const q = C.resolve; C.resolve = null; q(); } }
        } await bekle(); continue;
      }
      if (UI.talking()) {
        if (!UI.opts) { await bekle(); continue; }
        const B = [...$('dlgOpts').querySelectorAll('.opt')], T = B.map(b => b.querySelectorAll('span')[1].textContent), at = $('dlgText').textContent;
        let i = -1; for (const r of tercih) { i = T.findIndex(x => r.test(x) && !(hit[at + x] > 1)); if (i >= 0) break; }
        if (i < 0) { i = T.findIndex(x => !hit[at + x]); if (i < 0) i = T.length - 1; } hit[at + T[i]] = (hit[at + T[i]] || 0) + 1; UI.pickOption(i); await bekle(); continue;
      }
      if (!$('modal').hidden) { const o = [...$('mFoot').querySelectorAll('button')].find(b => /Hepsini al|Ateşin başına/.test(b.textContent)); if (o) o.click(); else UI.close(); await bekle(); continue; }
      if (G.mode !== 'explore') { await bekle(); continue; }
      return null;
    } return 'TAKILDI';
  };
  let e = await settle(); if (e) return [e];
  for (const st of steps) {
    if (typeof st === 'function') { st(); e = await settle(); if (e) { say(e); break; } continue; }
    let go;
    if (Array.isArray(st)) go = () => (G.hero().tx === st[0] && G.hero().ty === st[1]) || G.walkTo(st[0], st[1], !!st[2]);
    else if (st === 'dinlen') go = () => { UI.rest(); return true; };
    else { const [k, id] = st.split(':'); if (k === 'npc') go = () => { const a = G.actors.find(a => a.id === id || (a.npc && a.npc.id === id)); return a && G.walkTo(a.tx, a.ty, true, () => { G.done = 1; G.talk(a); }); };
      else if (k === 'foe') go = () => { const a = G.actors.find(a => a.type === id && G.active(a)); return a && G.walkTo(a.tx, a.ty, true, () => { G.done = 1; G.tap(a.tx, a.ty, a); }); };
      else go = () => { const o = G.map.o.flat().find(o => o && o.name === id); return o && G.walkTo(o.x, o.y, true, () => { G.done = 1; G.use(o); }); }; }
    G.done = 0; let ok = false, no = 0;
    for (let tries = 0; tries < 25 && !ok; tries++) {
      if (!go()) { no++; if (no > 2) break; await settle(); continue; }
      for (let i = 0; i < 9000; i++) {
        if (C || UI.paused() || G.mode !== 'explore') { if (C) fights++; break; } const h = G.hero(); if (!h.path.length && h.x === h.tx && h.y === h.ty && !G.intent) break; G.update(0.06); if (i % 60 === 0) await bekle();
      }
      e = await settle(); if (e) break; const h = G.hero(); for (const m of S.party) if (m.hp < m.max * 0.5 && has('bandaj')) { take('bandaj'); m.hp = Math.min(m.max, m.hp + 12); }
      ok = Array.isArray(st) ? cheb({ x: h.tx, y: h.ty }, { x: st[0], y: st[1] }) <= (st[2] ? 1 : 0) : st === 'dinlen' || !!G.done;
    }
    say(`${ok ? '+' : 'X'} ${st}  [${S.party.map(m => m.id.slice(0, 3) + Math.round(m.hp) + (m.trust === undefined ? '' : '/g' + m.trust)).join(' ')}] gün ${S.day} ${S.hour.toFixed(1)} açlık ${Math.round(S.hunger)}`); if (e) { say(e); break; }
  }
  G.fast = false; say(`dövüş ${fights}, düşman ${S && S.kills}, kayıt ${S && S.notes.length}, seviye ${S && S.level}`); return L;
}
// Test kurulumu: denge.js, gezi.js yüklendikten sonra çalıştırılır
const ISTEK = [/getireceğim/, /ne verebilirsin/, /Yol nereden/, /koş ve dövüş/, /Bacağını sar/, /sırtımı kollayacak|Sırtımı/, /elimi indiriyorum|Elimi/i, /Benimle gel/, /Çocuğu bırak/, /Bırakın onu/, /konuş onunla/, /Hep birlikte kazın/, /Mira, onunla konuş/, /ilaç getirdik/i, /Kesh sana/, /Vericiyi onar/, /Fişi çek/, /ücret/, /3 Konserve ver/, /10 Mermi/, /Anlat/, /Konuşma bitti/];
const IYILES = () => { for (const m of S.party) m.hp = m.max; give('mermi', 12); };
const SONLAR = { ninni: [/bırak|Geri dön/i, /Kararım bu/], yayin: [/kuleye bağla/, /Mikrofona/], kendin: [/ters çevir/, /Kolu kendin/], yoldas: [/ters çevir/, /Seni unutmayacağım/, /tutsun|yoldaş|izin ver/i], su: [/Savaş!/, /Çekirdeği sök/] };
// Çekirdeğin başından her sonu dener
async function sonlar(only = Object.keys(SONLAR)) {
  const out = [], base = JSON.stringify(S);
  for (const k of only) { S = JSON.parse(base); UI.leaveScene(); C = null; G.enter('dunya', [159, 42]); IYILES(); if (k === 'yayin') S.flags.kuleHazir = 1; for (const m of S.party.slice(1)) m.trust = 90; const r = await gezi(['obj:Çekirdek'], SONLAR[k], { devam: 1 }); out.push(k + ' -> ' + r.join(' | ')); }
  return out;
}
const ROTA = {
  sazlik: ['npc:nara', [40, 66], [58, 54], IYILES, [66, 26], IYILES, 'obj:Telsiz masası', 'obj:Kitaplık', 'obj:Amir dolabı', [86, 54], IYILES, [92, 86], 'obj:Sula\'nın defterleri', 'dinlen', [112, 97], IYILES, [136, 97], IYILES, 'dinlen', [159, 62], IYILES, 'obj:Ana salon kapısı', 'obj:Mühendis masası', IYILES],
  kopru: ['npc:nara', 'npc:bekci', 'obj:Erzak sandığı', [30, 66], [40, 66], 'npc:npc_toren', [31, 38], 'npc:ruya', [58, 54], 'npc:npc_mira', [75, 42], [66, 26], 'obj:Telsiz masası', 'obj:Amir dolabı', 'obj:Silah dolabı', [86, 54], 'npc:npc_kesh', [92, 86], 'npc:sula', [60, 100], 'npc:edo', 'obj:Alet sandığı', 'npc:edo', [104, 54], [128, 54], [149, 24], 'obj:Yayın defteri', 'obj:Yayın masası', 'obj:Yayın masası', [159, 60], 'obj:Ana salon kapısı', 'obj:Mühendis masası', 'obj:Çekirdek'],
};
// İkinci perde: birinci perde bitmiş bir kayıt kurar, üç plakayı ve gözlemevini oynar
const GIT = id => () => { C = null; const [x, y] = WORLD[id].at; S.known[id] = 1; G.placeParty(x, y); G.see(true); IYILES(); for (const m of S.party) m.trust !== undefined && (m.trust = Math.max(m.trust, 70)); };
const PLAKALAR = [/Kapat ve git|Çık buradan/, /yerleştir/, /dizisi arıyorum/, /Dinamo burada/, /Getireceğim/, /Emri geri alma dilekçesini/, /Emri veren herkes/, /Gözlemevi'nin plakası/, /Sayıları. Ve plakayı/, /Ayine hazırım|Şimdi yapalım/, /cevap ver|Cevap ver/i, /Sus/, /Örsünü getiririm/, /Örsün burada/, /Neye ihtiyacınız/, /Su yeniden/, /neden öksürüyor/, /Serumu getirdim/, /suyunu bırak/];
const PERDE2 = ['npc:nara', GIT('pazar'), 'npc:k_hazar', 'npc:k_bren', GIT('gar'), 'npc:k_mavra', GIT('sanayi'), 'obj:Dinamo yatağı', GIT('gar'), 'npc:k_mavra', GIT('cam'), 'npc:k_eyla', GIT('tapinak'), 'npc:k_izel', () => { F().dilekce = 1; F().kislaIzin = 1; }, GIT('kisla'), 'foe:karst', GIT('gozlem'), 'obj:Üç yuvalı kapı', 'npc:k_ilkses', 'obj:Uyanık ayna', 'obj:Uyanık ayna'];
async function perde2(son, bg = 'muhafiz') {
  G.fast = true; UI.leaveScene(); S = newState('Bot', bg, { str: 5, agi: 4, per: 5, cha: 6 }); Object.assign(S.flags, { gorev: 1, torenKatil: 1, torenAd: 1, miraBitti: 1, ahirAcik: 1, salonAcik: 1, vossSavas: 1, keshGordu: 1, keshSavas: 1, jonGordu: 1, jonSavas: 1, yankiSavas: 1, finalSavas: 1, son: 'su' });
  for (const k of ['toren', 'mira', 'bren']) if (COMPANIONS[k]) join(k); gainXp(3000); give('mermi', 60); give('bandaj', 12); for (const [i, L] of [['balta', 'kislayelek', 'migfer'], ['balyoz', 'kislayelek'], ['hafif', 'yelek'], ['balta', 'yelek']].entries()) if (S.party[i]) for (const id of L) { S.party[i][yer(id)] = Object.assign(newGear(id, 2), { lv: 4 }); giy(S.party[i]); }
  for (const m of S.party) m.hp = m.max; G.enter('dunya', [16, 66]); UI.dlg('perde2'); return gezi(PERDE2, [...son, ...PLAKALAR, ...ISTEK], { devam: 1 });
}
