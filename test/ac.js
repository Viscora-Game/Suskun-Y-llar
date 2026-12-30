// Deneme yardımcıları: kur(x, y) boş kayıtla haritayı açar, gor() gizli sekmede tek kare çizer. Kayda dokunmaz.
window.ERR = []; addEventListener('error', e => ERR.push(e.message + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); addEventListener('unhandledrejection', e => ERR.push('söz: ' + (e.reason && e.reason.stack || e.reason)));
window.kur = (x, y, saat = 12) => { SLOT = 3; save = () => {}; G.demo = false; UI.leaveScene(); S = newState('Bot', 'muhafiz', { str: 5, agi: 4, per: 4, cha: 3 }); S.mod = 'serbest'; S.ay = { yog: 1, gan: 1, bas: 0 }; S.hour = saat; UI.close(); $('screen').hidden = true; G.enter('dunya', [x, y]); $('dlg').hidden = true; };
window.gor = () => { $('dlg').hidden = true; $('banner').classList.remove('show'); G.see(true); G.fade(1); G.snapCam(); G.render(); UI.eyT = null; UI.hud(); UI.eylem(); };
window.akit = (sn, f) => { for (let i = 0; i < sn * 20; i++) { $('dlg').hidden = true; if (f) f(i); G.update(0.05); } };
window.yukleT = async ad => (0, eval)(await (await fetch('test/' + ad + '.js', { cache: 'reload' })).text());
// Gizli sekmede zamanlayıcı saniyede bire düşer; hizli() kısa beklemeleri ileti kanalıyla geçer
window.hizli = () => { const o = window.setTimeout, K = new MessageChannel(), Q = []; K.port1.onmessage = () => { const f = Q.shift(); if (f) f(); }; window.setTimeout = (f, ms, ...a) => ms > 0 ? o(f, ms, ...a) : (Q.push(() => f(...a)), K.port2.postMessage(0), 0); };
