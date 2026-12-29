'use strict';
// Tarayıcı konsolunda: canavarTablo() bütün düşmanları tek sayfaya çizer, tıklayınca kapanır.
function canavarTablo(H = 1330) {
  const W = 1300, cv = document.createElement('canvas'), out = []; cv.width = W; cv.height = H; cv.style.cssText = `position:fixed;inset:0;z-index:9999;width:${W}px;height:${H}px`; document.body.append(cv); cv.onclick = () => cv.remove();
  const c = cv.getContext('2d'), gz = G.zoom, gd = G.dpr; c.fillStyle = '#4b5440'; c.fillRect(0, 0, W, H); c.imageSmoothingEnabled = false; G.zoom = 3; G.dpr = 1;
  const ciz = (k, ad, x, y, s, o = {}) => { const d = FOES[k]; c.save(); c.translate(x, y); c.scale(s, s); try { const p = { t: 0.2, v: 1, k: 1, dir: 1, ang: T2 * 0.19, ready: 1, ...o }; if (o.olu) drawCorpse(c, 0, 0, { x: o.v || 3, y: 5, mon: k, v: o.v || 0, items: [] }, 1); else if (d.hayvan) drawHayvan(c, 0, 0, k, p); else if (d.monster) drawSuskun(c, 0, 0, k, p); else drawPerson(c, 0, 0, LOOKS[d.look], { ...p, weapon: d.weapon, armor: (d.giy || []).join('|') }); } catch (e) { out.push(k + ': ' + e.stack); } c.restore(); c.font = '600 16px Bahnschrift,sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#14180f'; c.strokeText(ad, x, y + 32); c.fillStyle = '#f1e6cc'; c.fillText(ad, x, y + 32); };
  const sira = (L, y, s, sol = 80) => L.forEach(([k, ad, o], i) => ciz(k, ad || FOES[k].n, sol + i * (W - 2 * sol) / (L.length - 1), y, s, o)), bas = (t, y) => { c.font = '700 21px Constantia,Georgia,serif'; c.textAlign = 'left'; c.fillStyle = '#e9b04c'; c.fillText(t, 20, y); };
  bas('Suskunlar: on ayrı eski hayat', 28); sira(['Paltolu', 'Kadın', 'İşçi', 'Çıplak', 'Hekim', 'Er', 'İhtiyar', 'İri', 'Memur', 'Kapüşonlu'].map((n, v) => ['suskun', n, { v }]), 205, 2.5, 70);
  bas('Türler', 268); sira([['kosucu', 'Koşucu'], ['kosucu', 'Koşarken', { walk: 1, t: 0.35 }], ['kosucu', 'Saldırırken', { atk: 1 }], ['cigirtkan'], ['cigirtkan', 'Çığlık', { atk: 1 }], ['tukuren'], ['dev']], 450, 2.7, 100);
  bas('Bosslar', 512); sira([['madenci'], ['sofor'], ['yuzsuz'], ['bogulan'], ['ana', 'Ana Koro'], ['yarali']], 745, 2.7, 110);
  bas('İnsanlar', 808); sira([['yagmaci'], ['kizil'], ['rakka'], ['voss'], ['asker'], ['karst'], ['dinleyen']], 1000, 2.7, 100);
  bas('Yerde yatanlar', 1062); sira([['suskun', 'Hekim', { olu: 1, v: 4 }], ['suskun', 'Er', { olu: 1, v: 5 }], ['kosucu', 0, { olu: 1 }], ['cigirtkan', 0, { olu: 1 }], ['tukuren', 0, { olu: 1 }], ['dev', 0, { olu: 1 }]], 1210, 2.6, 130);
  G.zoom = gz; G.dpr = gd; return out;
}
