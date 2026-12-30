'use strict';
// Bütün oyun ekranları: ana menü, ayarlar, kayıt yuvaları, çanta, ticaret, demirhane, iş panosu, kamp, harita, sonlar.

const AYAR = Object.assign({ ses: 1, yazi: 1, sol: 0, cubuk: 1, sars: 1, surus: 1, muzik: 0.7 }, (() => { try { return JSON.parse(localStorage.getItem('suskun-ayar')) || {}; } catch (e) { return {}; } })());
function ayarla() { try { localStorage.setItem('suskun-ayar', JSON.stringify(AYAR)); } catch (e) { /* özel mod */ } Snd.vol = AYAR.ses; Snd.on = AYAR.ses > 0; if (Snd.master) Snd.master.gain.value = Snd.on ? 0.5 * AYAR.ses : 0; document.documentElement.style.setProperty('--olcek', AYAR.yazi); document.body.classList.toggle('sol', !!AYAR.sol); document.body.classList.toggle('cubuk', !!AYAR.cubuk); }
const DOKUN = matchMedia('(pointer: coarse)').matches;
const IPUCU = ['Çalıda çömelirsen görünmezsin. Çalı senin sesini saklamaz.', 'Uğultu Kökünü Uyku Otu ile sessizce sökebilirsin.', 'Boş silahla da vurulur. Dipçik kimsenin aklına gelmez.', 'Bir topluluğun dostu, ötekinin düşmanı olabilir.', 'Şişe kırıldığı yere çağırır. Saat daha uzun süre oyalar.', 'Yük fazlaysa daha çok ses çıkarırsın.', 'Güveni 75 olan bir yoldaş, sana gelen ölümü üstlenir.', '+4 ve sonrasında demir geri tepebilir. Önce tamirde ustalaş.', 'İnsanlarla kavga başlamadan konuşabilirsin.', 'Kökler üç gün sonra başka yerde yeniden biter.', 'Kaçmak ayıp değil. Kaçanlar da deneyim kazanır.', 'Mor adlı parçalar üç özellik taşır. Satmadan önce bak.'];
const ad = (id, g) => g ? `<b style="color:${NADIR[g.q || 0].c === '#8d958f' ? 'var(--bone)' : NADIR[g.q].c}">${gearName(g)}</b>` : `<b>${ITEMS[id].n}</b>`;
const ort = r => r.type === 'weapon' ? (r.dmg[0] + r.dmg[1]) / 2 * (r.seri || 1) : 0;
// Parçanın özellikleri; ikinci parça verilirse fark yeşil ya da kırmızı görünür
function ozellik(g, k) {
  const a = esya(g), b = k && esya(k), L = [], F_ = (n, v, w, u = '', ters) => { const d = b ? Math.round((v - (w || 0)) * 10) / 10 : 0; if (!v && !w) return; L.push(`<span>${n} <b>${v}${u}</b>${d ? `<i class="${(d > 0) !== !!ters ? 'iyi' : 'kotu'}">${d > 0 ? '+' : ''}${d}</i>` : ''}</span>`); };
  if (a.type === 'weapon') { const o = b && b.type === 'weapon' ? b : null, d = o ? Math.round((ort(a) - ort(o)) * 10) / 10 : 0; L.push(`<span>Hasar <b>${a.dmg[0]}-${a.dmg[1]}${a.seri ? ' x' + a.seri : ''}</b>${d ? `<i class="${d > 0 ? 'iyi' : 'kotu'}">${d > 0 ? '+' : ''}${d}</i>` : ''}</span>`); F_('AP', a.ap, o && o.ap, '', 1); F_('Menzil', menzil(a), o && menzil(o)); F_('İsabet', a.isabet || 0, o && o.isabet, ''); F_('Kanama', a.kan || 0, o && o.kan, '%'); F_('Sersem', a.sers || 0, o && o.sers, '%'); F_('Gürültü', a.noise || 0, o && o.noise, '', 1); if (g.dur !== undefined) L.push(`<span>Durum <b>%${Math.round(g.dur)}</b></span>`); if (a.mag) L.push(`<span>Şarjör <b>${g.mag}/${a.mag}</b></span>`); }
  else { F_('Zırh', a.def, b && b.def); F_('Can', a.hp || 0, b && b.hp); F_('Taşıma', a.yuk || 0, b && b.yuk, ' kg'); F_('Kaçınma', a.kac || 0, b && b.kac); const s = r => Math.round(((r && r.ses) || 1) * 100); F_('Ses', s(a), b ? s(b) : 100, '%', 1); }
  const E = (g.ek || []).map(e => `<em>${EKLER[e].n}: ${EKLER[e].t}</em>`); if (a.it) E.push('<em>Geri iter</em>'); return `<div class="oz">${L.join('')}</div>${E.length ? `<div class="ek">${E.join('')}</div>` : ''}`;
}

Object.assign(UI, {
  cell(id, q, on, f, g) { const b = el('button', 'cell' + (on ? ' on' : '') + (g && g.q ? ' n' + g.q : ''), (q > 1 ? `<em>${q}</em>` : '') + (g && g.lv ? `<u>+${g.lv}</u>` : ''), f); b.prepend(iconCanvas(id)); b.title = g ? gearName(g) : ITEMS[id].n; b.setAttribute('aria-label', b.title + (q > 1 ? ', ' + q + ' adet' : '')); return b; },
  veil(on) { const v = $('veil'); v.classList.toggle('on', on); v.innerHTML = on && S && G.map && !G.demo ? `<p>${IPUCU[rnd(0, IPUCU.length - 1)]}</p>` : ''; },
  detay(id, g, kars) { const it = ITEMS[id]; return el('div', 'it', `${ad(id, g)}<small>${esc(it.d || '')}</small>${g ? ozellik(g, kars) : ''}`); },

  // ---------- HUD EKLERİ ----------
  araclar() { const b = $('btnAt'); b.classList.toggle('on', !!G.atis); b.hidden = !S || !(has('sise') || has('saat')); },
  eylem() {
    const B = $('btnUse'), n = S && G.mode === 'explore' && !this.paused() && !G.demo ? G.yakin() : null, t = n ? n.n : ''; if (t === this.eyT) return; this.eyT = t; B.hidden = !t; $('useAd').textContent = t;
  },

  loot(name, items) {
    const get = i => { const [id, q, x] = items[i]; items.splice(i, 1); give(id, q, x); if (id === 'pul') Snd.play('pul'); if (id === 'anahtar') UI.toast('İstasyon Anahtarı bulundu', 'good'); }, g = el('div', 'grid big');
    items.forEach(([id, q, x], i) => { const c = this.cell(id, q, false, () => { get(i); if (items.length) this.loot(name, items); else this.close(); }, x); const s = el('small', '', x ? gearName(x) : ITEMS[id].n); if (x && x.q) s.style.color = NADIR[x.q].c; c.append(s); g.append(c); }); if (items.some(q => q[2] && q[2].q === 3)) Snd.play('yanki');
    this.modal(name, items.length ? [g, this.weightLine()] : el('p', 'empty', 'Boş.'), items.length ? el('button', 'btn main', 'Hepsini al', () => { while (items.length) get(0); Snd.play('loot'); this.close(); }) : null, 'small');
  },

  bag() {
    const again = () => { giy(m); this.hud(); this.bag(); }, m = S.party.find(x => x.id === this.sel) || hero(), tabs = el('div', 'tabs');
    if (S.party.length > 1) for (const x of S.party) { const b = el('button', 'tab' + (x === m ? ' on' : ''), '<canvas></canvas>', () => { this.sel = x.id; this.pickI = null; this.bag(); }); b.title = x.n; b.setAttribute('aria-label', x.n); portrait(b.firstChild, x.look, worn(x)); tabs.append(b); }
    const sol = el('div', 'bsol'), sag = el('div', 'bsag'), face = document.createElement('canvas'), Q = 132; face.width = Q; face.height = Q; face.className = 'doll'; face.title = 'Döndürmek için tıkla';
    const ciz = () => { const c = face.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, Q, Q); const z = 3 / PS, gz = G.zoom, gd = G.dpr; c.scale(z, z); G.zoom = 2.25; G.dpr = 1; drawPerson(c, Q / 2 / z, 124 / z, LOOKS[m.look], { t: 0, ang: (this.turn || 0) * T2 / 8 + T2 * 0.19, k: 1.1, weapon: silahGor(m.weapon), armor: worn(m), ready: 1 }); G.zoom = gz; G.dpr = gd; }; ciz(); face.addEventListener('click', () => { this.turn = ((this.turn || 0) + 1) % 8; ciz(); });
    const yuv = k => { const g = m[k], n = { weapon: 'Silah', armor: 'Gövde', bas: 'Baş', yuz: 'Yüz' }[k], c = g ? this.cell(g.id, 1, this.pickI === k, () => { this.pickI = k; this.bag(); }, g) : el('span', 'cell off'); if (!g) c.append(iconCanvas({ weapon: 'levye', armor: 'ceket', bas: 'kasket', yuz: 'aymaske' }[k])); const w = el('div', 'yuva'); w.append(c, el('small', '', n)); return w; }, sahne = el('div', 'sahne'), s1 = el('div', 'yuvs'), s2 = el('div', 'yuvs'); s1.append(yuv('bas'), yuv('yuz')); s2.append(yuv('weapon'), yuv('armor')); sahne.append(s1, face, s2);
    const df = giysiTop(m, 'def') + (m.def || 0); sol.append(tabs, sahne, el('p', 'kim', `<b>${esc(m.n)}</b><span>${Math.max(0, m.hp)}/${m.max} can</span><span>${df} zırh</span><span class="pul">${S.inv.pul || 0} pul</span>`));
    const F_ = { hepsi: 'Hepsi', silah: 'Silah', giysi: 'Giysi', sarf: 'Sarf', malz: 'Malzeme' }, tur = id => { const t = ITEMS[id].type; return t === 'weapon' ? 'silah' : yer(id) ? 'giysi' : ['food', 'use', 'throw', 'ammo'].includes(t) ? 'sarf' : 'malz'; }, ft = this.bf || 'hepsi', fb = el('div', 'suz'); for (const k in F_) fb.append(el('button', 'jt' + (k === ft ? ' on' : ''), F_[k], () => { this.bf = k; this.bag(); }));
    const L = [...S.gear.map((g, i) => ({ key: 'g' + i, id: g.id, q: 1, g, i })).sort((a, b) => gearValue(b.g) - gearValue(a.g)), ...Object.keys(S.inv).filter(id => id !== 'pul').map(id => ({ key: id, id, q: S.inv[id] }))].filter(e => ft === 'hepsi' || tur(e.id) === ft), g = el('div', 'grid'); for (const e of L) g.append(this.cell(e.id, e.q, this.pickI === e.key, () => { this.pickI = e.key; this.bag(); }, e.g)); if (!L.length) g.append(el('p', 'empty', 'Burada bir şey yok.'));
    const d = el('div', 'detail'), takili = ['weapon', ...GIYSI].includes(this.pickI), e = takili ? m[this.pickI] && { key: this.pickI, id: m[this.pickI].id, g: m[this.pickI], worn: 1 } : L.find(e => e.key === this.pickI);
    if (e) {
      const it = ITEMS[e.id], B = el('div', 'acts'), k = yer(e.id); d.append(this.detay(e.id, e.g, e.g && !e.worn ? m[k] : null), B); const add = (t, f, c = 'btn main') => B.append(el('button', c, t, f));
      if (e.g && it.melee && e.g.dur < 100 && has('bileme')) add('Bile (1 Bileği Taşı)', () => { take('bileme'); e.g.dur = Math.min(100, e.g.dur + 40); Snd.play('orsu'); again(); });
      if (e.worn) add('Çıkar', () => { S.gear.push(e.g); m[e.key] = null; this.pickI = null; again(); }, 'btn');
      else {
        if (e.g) add('Kuşan', () => { S.gear.splice(e.i, 1); if (m[k]) S.gear.push(m[k]); m[k] = e.g; this.pickI = k; Snd.play('loot'); again(); });
        if (it.type === 'food') add(it.food ? 'Ye' : 'İç', () => { yeIc(e.id); again(); }); if (it.type === 'kitap') add('Oku (2 saat)', () => { okuKitap(); again(); }); if (it.type === 'use' && it.heal && m.hp < m.max) add('Kullan', () => { take(e.id); m.hp = Math.min(m.max, m.hp + it.heal); again(); });
        if (it.type !== 'key') add('At', () => { if (e.g) { S.gear.splice(e.i, 1); this.pickI = null; } else take(e.id); again(); }, 'btn');
      }
    } else d.append(el('small', '', 'Bir eşya seç. Kuşandığın her parça karakterinin üstünde görünür.'));
    sag.append(fb, g, d, this.weightLine()); this.modal('Çanta', el('div', 'canta', ''), [el('button', 'btn', 'Elde üret', () => this.craft('el')), el('button', 'btn', 'Kamp kur', () => { if (G.mode === 'explore') this.insa(); })], 'wide'); $('mBody').firstChild.append(sol, sag); if (e && !e.worn && innerWidth <= 760) { const b = $('mBody'), on = g.querySelector('.cell.on'); if (on) { const r = on.getBoundingClientRect(), t = b.getBoundingClientRect(), alt = t.bottom - d.offsetHeight; if (r.top < t.top + 60 || r.bottom > alt - 6) b.scrollTop += r.top - t.top - 76; } }
  },

  // ---------- TİCARET ----------
  shop(id, sat = 0) {
    const D = DUKKAN[id], st = stok(id), t = el('div', 'jtabs'), g = el('div', 'grid big'), d = el('div', 'detail'), L = sat ? [...S.gear.map(x => [x.id, 1, x]), ...Object.keys(S.inv).filter(k => k !== 'pul' && ITEMS[k].type !== 'key').map(k => [k, S.inv[k]])] : st.l; const git = s => { this.sk = null; this.shop(id, s); };
    t.append(el('button', 'jt' + (sat ? '' : ' on'), 'Satın al', () => git(0)), el('button', 'jt' + (sat ? ' on' : ''), 'Sat', () => git(1)), el('span', 'kese', `${S.inv.pul || 0} pul`));
    L.forEach((e, i) => { const p = sat ? satis(D, e[0], e[2]) : alis(D, e[0], e[2]), c = this.cell(e[0], e[1], this.sk === i, () => { this.sk = i; this.shop(id, sat); }, e[2]); c.append(el('small', !sat && !has('pul', p) ? 'bad' : '', `${p} pul`)); g.append(c); });
    const e = L[this.sk]; if (e) {
      const p = sat ? satis(D, e[0], e[2]) : alis(D, e[0], e[2]), B = el('div', 'acts'), k = yer(e[0]); d.append(this.detay(e[0], e[2], e[2] && !sat ? hero()[k] : null), B);
      const yap = n => { if (sat) { if (e[2]) S.gear.splice(S.gear.indexOf(e[2]), 1); else take(e[0], n); give('pul', p * n); st.l.push([e[0], n, e[2]]); } else { take('pul', p * n); give(e[0], n, e[2]); e[1] -= n; if (e[1] <= 0) st.l.splice(st.l.indexOf(e), 1); } usta('konusma', Math.min(2, 0.2 + p * n * 0.02)); if (!e[2] && (sat ? has(e[0]) : e[1] > 0)) { /* seçim kalır */ } else this.sk = null; Snd.play('pul'); this.shop(id, sat); };
      const b1 = el('button', 'btn main', `${sat ? 'Sat' : 'Al'}: ${p} pul`, () => yap(1)); b1.disabled = !sat && !has('pul', p); B.append(b1); if (e[1] > 1) { const n = sat ? e[1] : Math.min(e[1], Math.floor((S.inv.pul || 0) / p), 10); if (n > 1) B.append(el('button', 'btn', `${n} tane: ${p * n}`, () => yap(n))); }
    } else d.append(el('small', '', `${TOPLUM[D.f].n} ile aran: ${repAd(rep(D.f))}. Dostlara daha ucuz. Mallar iki günde bir yenilenir.`));
    this.modal(D.n, [t, g, d, this.weightLine()], null, 'orta');
  },

  // ---------- DEMİRHANE ----------
  demir(son) {
    const L = [...S.party.flatMap(m => ['weapon', ...GIYSI].filter(k => m[k]).map(k => ({ g: m[k], m }))), ...S.gear.map(g => ({ g }))], sec = L.find(e => e.g === this.dg) || L[0], sol = el('div', 'grid'), sag = el('div', 'ocak ' + (son || '')), ust = demirUst(); if (!sec) return this.modal('Demirhane', el('p', 'empty', 'Dövülecek bir şey yok.')); const g = this.dg = sec.g, lv = g.lv || 0;
    for (const e of L) { const c = this.cell(e.g.id, 1, e.g === g, () => { this.dg = e.g; this.demir(); }, e.g); if (e.m) c.append(el('s', '', e.m.n[0])); sol.append(c); }
    const buy = el('div', 'buyuk n' + (g.q || 0)); buy.append(iconCanvas(g.id)); if (lv) buy.append(el('u', '', '+' + lv)); sag.append(buy, el('div', 'it', ad(g.id, g)), el('div', 'basamak', Array.from({ length: 6 }, (_, i) => `<i class="${i < lv ? 'on' : i === lv ? 'sira' : ''}"></i>`).join('')));
    if (son) sag.append(el('p', 'sonuc', son === 'oldu' ? 'Demir tuttu.' : lv >= 4 || this.dustu ? 'Demir geri tepti. Bir basamak düştü.' : 'Demir tutmadı.'));
    const B = el('div', 'acts'), y = { ...g, lv: lv + 1 };
    if (lv >= 6) sag.append(el('div', '', ozellik(g)), el('p', 'hint', 'Son basamak. Bu parça artık uğulduyor.'));
    else {
      const [, h, k, p] = GELIS[lv], ok = has('hurda', h) && (!k || has('kirik', k)) && has('pul', p) && lv < ust, ist = (id, n) => n ? `<span class="${has(id, n) ? '' : 'bad'}">${ITEMS[id].n} ${S.inv[id] || 0}/${n}</span>` : '';
      sag.append(el('div', '', ozellik(y, g)), el('p', 'gider', ist('hurda', h) + ist('kirik', k) + ist('pul', p)), el('p', 'sans', `Şans <b>%${gelisSans(lv)}</b>${lv >= 4 ? ' <span class="bad">Başarısız olursa +' + (lv - 1) + '</span>' : ''}`));
      const b = el('button', 'btn main', `+${lv + 1} yap`, async () => { if (this.dov) return; this.dov = 1; sag.classList.remove('oldu', 'olmadi'); sag.classList.add('dov'); Snd.play('orsu'); await sleep(850); this.dov = 0; const r = gelistir(g); this.dustu = !r && lv >= 4; Snd.play(r ? (g.lv >= 6 ? 'yanki' : 'good') : 'kir'); if (!$('modal').hidden) this.demir(r ? 'oldu' : 'olmadi'); }); b.disabled = !ok; B.append(b); if (lv >= ust) sag.append(el('p', 'bad', `Bu demirhane +${ust} üstünü dövemez. Kampta geliştir ya da daha iyi bir ocak bul.`));
    }
    if (g.dur !== undefined && g.dur < 100) { const b = el('button', 'btn', 'Onar (1 Hurda)', () => { take('hurda'); g.dur = Math.min(100, g.dur + 35 + ustaLv('tamir') * 4); usta('tamir', 1); Snd.play('orsu'); this.demir(); }); b.disabled = !has('hurda'); B.append(b); }
    if (!sec.m) B.append(el('button', 'btn', 'Sök', () => { if (this.sok !== g) { this.sok = g; return UI.toast(`Emin misin? ${gearName(g)} parçalanacak. Tekrar bas.`); } S.gear.splice(S.gear.indexOf(g), 1); give('hurda', 1 + (g.q || 0) * 2 + lv * 2); if (g.q >= 2 || lv >= 4) give('kirik', g.q >= 3 ? 3 : 1); this.dg = null; Snd.play('kir'); usta('tamir', 1); this.demir(); })); sag.append(B);
    const w = el('div', 'canta'), s0 = el('div', 'bsol'); s0.append(sol, el('p', 'role', `Tamir ustalığı ${ustaLv('tamir')}${member('bren') ? '. Bren yanında: +%8 şans' : ''}`)); w.append(s0, sag); this.modal('Demirhane', w, null, 'wide');
  },

  craft(yer_ = 'tezgah') {
    const g = el('div', 'uret'); const L = RECIPES.filter(r => (r.yer || 'tezgah') === yer_ || (yer_ === 'tezgah' && r.yer === 'el')).map((r, i) => ({ r, i, ok: Object.keys(r.need).every(k => has(k, r.need[k]) || (yer(k) && S.gear.some(q => q.id === k))) })).sort((a, b) => b.ok - a.ok);
    for (const { r, ok } of L) { const d = el('div', 'row'), c = el('span', 'cell'); c.append(iconCanvas(r.out)); d.append(c, el('div', 'it', `<b>${ITEMS[r.out].n}${r.q > 1 ? ' x' + r.q : ''}</b><small>${Object.keys(r.need).map(k => { const n = yer(k) ? S.gear.filter(q => q.id === k).length : S.inv[k] || 0; return `<span class="${n >= r.need[k] ? '' : 'bad'}">${ITEMS[k].n} ${n}/${r.need[k]}</span>`; }).join(', ')}</small>`));
      const b = el('button', 'btn', 'Üret', () => { for (const k in r.need) if (yer(k)) S.gear.splice(S.gear.findIndex(q => q.id === k), 1); else take(k, r.need[k]); if (yer(r.out)) { const x = newGear(r.out, nadirlik(ustaLv('tamir') * 4)); S.gear.push(x); UI.toast(gearName(x) + ' yaptın', 'good'); } else give(r.out, r.q); usta('tamir', 1); Snd.play('loot'); this.craft(yer_); }); b.disabled = !ok; d.append(b); g.append(d); }
    this.modal({ ates: 'Ateşte pişir', el: 'Elde üret' }[yer_] || 'Tezgâh', g, el('button', 'btn main', 'Demirhane', () => this.demir()), 'orta'); if (yer_ !== 'tezgah') return void ($('mFoot').innerHTML = ''); if (G.place !== 'kamp' && !WORLD[G.place]?.safe) $('mFoot').innerHTML = '';
  },

  // ---------- İŞ PANOSU ----------
  pano(p) {
    const L = pano(p), body = [el('p', 'role', `${TOPLUM[PANO[p]].n}: ${repAd(rep(PANO[p]))} (${rep(PANO[p])}). İlanlar iki günde bir değişir.`)], satir = (j, b, alt) => { const d = el('div', 'row ilan'), c = el('span', 'cell'); if (j.tur === 'getir') c.append(iconCanvas(j.k)); else if (j.tur === 'kill' || j.tur === 'kok') { const cv = document.createElement('canvas'); portrait(cv, j.k || 'koro'); cv.className = 'icon'; c.append(cv); } else c.append(iconCanvas('harita')); d.append(c, el('div', 'it', `<b>${esc(j.n)}</b><small>${alt}</small>`), b); body.push(d); };
    if (S.jobs.length) { body.push(el('h3', '', `Aldığın işler (${S.jobs.length}/5)`)); for (const j of S.jobs) { const h = isHazir(j), b = el('button', 'btn' + (h ? ' main' : ''), h ? 'Teslim et' : 'Bırak', () => { if (h) { isTeslim(j); Snd.play('pul'); } else S.jobs = S.jobs.filter(q => q !== j); this.pano(p); }); satir(j, b, `${j.tur === 'getir' ? Math.min(j.q, S.inv[j.k] || 0) : j.s}/${j.q}. ${j.pul} pul, ${TOPLUM[j.f].n}`); } }
    body.push(el('h3', '', 'İlanlar')); if (!L.length) body.push(el('p', 'empty', 'Panoda yalnızca paslı çiviler kalmış.')); for (const j of L) { const b = el('button', 'btn main', 'Üstlen', () => { L.splice(L.indexOf(j), 1); S.jobs.push(j); if (j.tur === 'paket') S.known[j.k] = 1; this.pano(p); }); b.disabled = S.jobs.length >= 5; satir(j, b, `${j.pul} pul, ${j.xp} deneyim`); }
    this.modal('İş panosu', body, null, 'orta');
  },

  // ---------- KAMP ----------
  kamp() {
    const body = []; if (S.ambar) body.push((() => { const d = el('div', 'row'), c = el('span', 'cell'); c.append(iconCanvas('sebze')); d.append(c, el('div', 'it', `<b>Ambar</b><small>${S.ambar} sebze seni bekliyor.</small>`), el('button', 'btn main', 'Al', () => { give('sebze', S.ambar); S.ambar = 0; this.kamp(); })); return d; })());
    for (const k in KAMP) { const K = KAMP[k], lv = S.kampLv[k] || 0, m = K.m[lv], d = el('div', 'row yapi', `<div class="it"><b>${K.n}${lv ? ' ' + 'I'.repeat(lv) : ''}</b><small>${K.d[Math.min(lv, K.d.length - 1)]}</small>${m ? `<p class="gider">Sonraki: ${K.d[lv + 1]}</p><p class="gider">${Object.keys(m).map(i => `<span class="${has(i, m[i]) ? '' : 'bad'}">${ITEMS[i].n} ${S.inv[i] || 0}/${m[i]}</span>`).join('')}</p>` : ''}</div>`); if (m) { const b = el('button', 'btn main', lv ? 'Büyüt' : 'Kur', () => { kampYap(k); this.kamp(); }); b.disabled = !Object.keys(m).every(i => has(i, m[i])); d.append(b); } else d.append(el('span', 'role', 'Tamam')); body.push(d); }
    this.modal('Son Ocak', body, S.kamp.length || S.party.length > 1 ? el('button', 'btn', 'Yoldaşlar', () => this.ekip()) : null, 'orta');
  },
  ekip() {
    const body = [el('p', 'role', `Yanında en çok ${EKIP - 1} yoldaş olabilir. Kalanlar kampta bekler, güvenleri değişmez.`)], k = (m, t, f, ok = true) => { const d = el('div', 'person'), cv = document.createElement('canvas'), b = el('button', 'btn', t, () => { f(); G.syncParty(); this.hud(); this.ekip(); }); portrait(cv, m.look, worn(m)); b.disabled = !ok; d.append(cv, el('div', 'pinfo', `<h3>${esc(m.n)}</h3><p class="role">${COMPANIONS[m.id].role}. Güven ${m.trust}, ${m.hp}/${m.max} can</p>`), b); body.push(d); };
    for (const m of S.party.slice(1)) k(m, 'Kampta kal', () => { S.party.splice(S.party.indexOf(m), 1); S.kamp.push(m); }); for (const m of S.kamp) k(m, 'Yanıma gel', () => { S.kamp.splice(S.kamp.indexOf(m), 1); S.party.push(m); }, S.party.length < EKIP); this.modal('Yoldaşlar', body, null, 'orta');
  },
  rest() {
    const kmp = kampSev(G.hero().x, G.hero().y).n, n = Math.ceil(S.party.length / 2), Y = ['pismiset', 'sebzekoz', 'corba', 'ekmek', 'konserve', 'sebze', 'et'], var_ = Y.reduce((a, k) => a + (S.inv[k] || 0), 0), ok = var_ >= n, evde = G.place === 'kamp', f = [el('button', 'btn main', 'Ateşin başına otur', async () => {
      this.close(); const ev = nextNight(); if (ev) { S.events.push(ev); await this.dlg(ev); }
      this.veil(true); await sleep(1400); { const k = S.mod === 'serbest' ? surudenKalan() : null; if (k !== null && k < 8) { pass(Math.max(0.05, k + 0.02)); G.see(true); this.hud(); await sleep(200); this.veil(false); return this.toast('Bir çığlıkla uyandın', 'bad'); } } pass(8); while (S.susuz > 25 && has('su')) yeIc('su'); if (S.hasta) S.hasta = 0; if (ok) { let q = n; for (const k of Y) while (q && has(k)) { take(k); q--; } S.hunger = Math.max(0, S.hunger - 60); } else trustAll(-5); S.fatigue = 0; for (const m of S.party) m.hp = Math.min(m.max, m.hp + Math.ceil(m.max * (evde && S.kampLv.revir ? 1 : 0.5 + kmp * 0.1))); if (evde) for (const m of S.kamp || []) m.hp = m.max;
      G.see(true); this.hud(); save(); await sleep(300); this.veil(false); this.toast('Dinlendiniz', 'good');
    }), el('button', 'btn', 'Pişir, su kaynat', () => this.craft('ates'))]; if (evde && (S.kamp || []).length) f.unshift(el('button', 'btn', 'Yoldaşlar', () => this.ekip()));
    this.modal('Dinlen', el('p', 'read', `8 saat. ${n} öğün yemek ${ok ? 'yenecek' : `<b class="bad">gerekiyor, yok${S.party.length > 1 ? ': güven düşer' : ''}</b>`}. ${kmp ? `Kampının düzeni canı %${50 + kmp * 10} doldurur.` : 'Can yarı yarıya dolar.'}`), f, 'small');
  },

  // ---------- HARİTA ----------
  world() {
    G.keys = {}; S.fresh.harita = 0; const m = G.map, w = el('div', 'world'), cv = document.createElement('canvas'), W = m.w + m.h, H = W / 2; cv.width = W; cv.height = H; const g = cv.getContext('2d'), col = { grass: '#4c5835', dirt: '#7d6a4b', road: '#6b6c6c', concrete: '#7b7c75', wood: '#8a6c49', tile: '#8b958e', field: '#6f5b39', ash: '#3b3732', carpet: '#713c37', water: '#2b4c55', ford: '#5b7770', ray: '#9a7a5a' };
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const o = m.o[y][x]; if (!G.seen[y * m.w + x]) { const wt = m.g[y][x] === 'water' || m.g[y][x] === 'ford', n = fbm(x * 0.09, y * 0.09); g.fillStyle = wt ? '#17242a' : n > 0.56 ? '#262b22' : n > 0.46 ? '#22271f' : '#1e231d'; g.fillRect(x - y + m.h, (x + y) / 2 | 0, 2, 1); continue; } g.fillStyle = o && (o.t === 'wall' || o.t === 'window' || o.t === 'palisade') ? '#d8cbae' : o && o.t === 'tree' ? '#36432a' : col[m.g[y][x]] || '#4c5835'; g.fillRect(x - y + m.h, (x + y) / 2 | 0, 2, 1); }
    w.append(cv); const at = (x, y) => [(x - y + m.h) / W * 100, (x + y) / 2 / H * 100], h = G.hero(), koy = (e, x, y) => { const [a, b] = at(x, y); e.style.left = a + '%'; e.style.top = b + '%'; w.append(e); };
    KOKLER.forEach(([x, y, t], i) => { if (S.kok[i] === -1 && (S.kampLv.telsiz || G.seen[y * m.w + x])) { const e = el('span', 'kokn'); e.title = `Uğultu Kökü, kademe ${t + 1}`; koy(e, x, y); } });
    for (const id in WORLD) { if (!S.known[id]) continue; const p = WORLD[id], v = S.visited[id], here = G.place === id, is = S.jobs.some(j => j.tur === 'paket' && j.k === id && j.s < j.q), b = el('button', `node ${v ? '' : 'lock'}${p.safe ? ' guv' : ''}${is ? ' is' : ''}`, `<i></i><b>${p.n}</b>`, () => { if (here) return this.close(); if (!v) return this.toast('Önce yürüyerek ulaşmalısın'); this.close(); G.travel(id); }); b.dataset.tip = here ? 'Buradasın' : v ? `${travelHours(id)} saat yürü` : 'Henüz gitmedin'; koy(b, p.r[0] + p.r[2] / 2, p.r[1] + p.r[3] / 2); }
    koy(el('span', 'me'), h.x, h.y); const z = this.hz || (innerWidth < 760 ? 1100 : 0), kap = el('div', 'hkap'); if (z) w.style.width = z + 'px'; kap.append(w); { let q = null; kap.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') q = [e.clientX, e.clientY, kap.scrollLeft, kap.scrollTop]; }); kap.addEventListener('pointermove', e => { if (q && e.buttons) { kap.scrollLeft = q[2] + q[0] - e.clientX; kap.scrollTop = q[3] + q[1] - e.clientY; } else q = null; }); }
    const hh = Math.floor(S.hour), t = `${S.day}. gün, ${String(hh).padStart(2, '0')}:${String(Math.floor((S.hour - hh) * 6) * 10).padStart(2, '0')}`, buy = d => { this.hz = clamp((w.clientWidth || 1000) * d, 640, 2600); this.world(); }; this.modal('Vareth Vadisi', [kap, el('p', 'empty', `${t}. Gittiğin bir yere dokunursan grup oraya yürür.`)], [el('button', 'btn', 'Uzaklaş', () => buy(0.7)), el('button', 'btn', 'Yaklaş', () => buy(1.45))], 'wide'); const [px, py] = at(h.x, h.y); kap.scrollLeft = px / 100 * w.clientWidth - kap.clientWidth / 2; kap.scrollTop = py / 100 * w.clientHeight - kap.clientHeight / 2; this.hud();
  },

  // ---------- DURAKLAT, AYAR, YARDIM ----------
  menu() {
    const L = el('div', 'dikey'), b = (t, f, c = 'btn') => L.append(el('button', c, t, f)); b('Oyuna dön', () => this.close(), 'btn main'); b('Kaydet', () => { save(); this.toast('Kaydedildi', 'good'); }); b('Kayıt yuvaları', () => this.yuvalar()); b('Ayarlar', () => this.ayarlar(() => this.menu())); b('Nasıl oynanır', () => this.yardim(() => this.menu())); b('Ana menüye dön', () => { save(); location.reload(); });
    this.modal('Mola', [el('p', 'role', `${esc(S.name)}, seviye ${S.level}. ${S.day}. gün. ${S.pos ? WORLD[G.place] ? WORLD[G.place].n : 'Yolda' : ''}`), L], null, 'small');
  },
  ayarlar(geri) {
    const b = [], sec = (n, k, o) => { const d = el('div', 'ayar', `<b>${n}</b>`), g = el('div', 'secim'); for (const [t, v] of o) g.append(el('button', 'btn' + (AYAR[k] === v ? ' on' : ''), t, () => { AYAR[k] = v; ayarla(); this.ayarlar(geri); })); d.append(g); b.push(d); };
    sec('Ses', 'ses', [['Kapalı', 0], ['Kısık', 0.4], ['Orta', 0.7], ['Tam', 1]]); sec('Müzik', 'muzik', [['Kapalı', 0], ['Kısık', 0.35], ['Orta', 0.7], ['Tam', 1]]); sec('Yazı boyu', 'yazi', [['Küçük', 0.9], ['Normal', 1], ['Büyük', 1.15], ['Çok büyük', 1.3]]); sec('Tuşlar', 'sol', [['Sağ el', 0], ['Sol el', 1]]); sec('Yürüme çubuğu (dokunmatik)', 'cubuk', [['Açık', 1], ['Kapalı', 0]]); sec('Düşmana dokununca', 'sor', [['Ne yapacağımı sor', 1], ['Hemen saldır', 0]]); sec('Sürüş yardımı', 'surus', [['Açık', 1], ['Kapalı', 0]]); sec('Ekran sarsıntısı', 'sars', [['Açık', 1], ['Az', 0.35], ['Kapalı', 0]]);
    this.modal('Ayarlar', b, el('button', 'btn main', 'Tamam', () => geri ? geri() : this.close()), 'orta');
  },
  yardim(geri) {
    this.modal('Nasıl oynanır', el('div', 'help', `<h3>Yürümek ve bakmak</h3><p>Dokun ya da tıkla: oraya yürürsün. İki parmakla ya da tekerle yakınlaştır. Bir şeyin yanındayken ekranda ne yapabileceğin yazar.</p><p class="tuslar"><kbd>WASD</kbd> yürü <kbd>E</kbd> etkileşim <kbd>C</kbd> gizlen <kbd>V</kbd> kamp kur <kbd>B</kbd> şişe at <kbd>I</kbd> çanta <kbd>J</kbd> günlük <kbd>M</kbd> harita <kbd>K</kbd> grup <kbd>Esc</kbd> mola</p><h3>Hayatta kalmak</h3><p>Ağacın, kayanın, çalının ya da suyun yanında dur ve ekrandaki düğmeye bas. Aletsiz kuru dal ve taş toplanır; 3 taş, 2 kereste ve 1 bez bir nacak eder, nacak ağacı keser. Kesme sesi Suskunları çeker.</p><p>Çekiç simgesinden ateş, çadır, sandık, duvar, kapı, kapan, tarla ve su fıçısı kurarsın. Yapına "Yapı sök" ile dokunursan malzemenin yarısı döner. Hasarlı yapıyı 1 kereste onarır.</p><p>Nehir suyunu ateşte kaynat, yoksa hastalanabilirsin. Tarlayı her gün sula. Hayatta Kal modunda belirli geceler saat 22.00\'de sürü iner: en zayıf yerden girmeye çalışır, şafakta dağılır.</p><p>Cesetleri ortada bırakma. Altı saat sonra kokmaya başlar, koku yakındaki yaratıkları çeker ve inecek sürüyü büyütür. Üstünü aradıktan sonra yanında durup göm: kürekle birkaç saniye, elle daha uzun. Yan yana yatanlar tek mezara girer.</p><h3>Araç, ev ve uyku</h3><p>Duran bir aracın yanında düğmeye bas: durumunu, benzinini ve aküsünü görürsün. Çalışıyorsa bin, yürür gibi sür; dokunduğun yere kendisi de gider. İnmek için yine aynı düğme. Motor sesi Suskunları çeker, bisiklet çekmez.</p><p>Girdiğin evde kapının ya da pencerenin yanında dur ve kapat. Çekiç simgesindeki "Evi kapat" hepsini sırayla yapar. Tahta başına 2 kereste ve 2 çivi gider, kapıya dolap da dayanır.</p><p>Uyumak için çekiç simgesindeki "Burada uyu"yu seç. Ekranda uykuda basılma ve uyanamama ihtimali yazar: Hayatta Kal modunda açıkta uyuyan ölebilir.</p><h3>Hayatta Kal modunda dövüş</h3><p>Suskunlarla ve hayvanlarla dövüş gerçek zamanlıdır. Düşmana dokununca peşinden gidip vurursun; <kbd>Boşluk</kbd> vurur ya da ateş eder, <kbd>F</kbd> iter, <kbd>R</kbd> doldurur, <kbd>G</kbd> dipçiğe geçer, <kbd>H</kbd> yara sarar, <kbd>T</kbd> yatıştırmayı dener.</p><p>Her vuruş nefes harcar. Düşman kolunu kaldırınca geri adım at: vuruşu boşa gider. İnsanlar, bosslar ve kökler sıra tabanlı dövüşülür.</p><h3>Dövüşmek zorunda değilsin</h3><p>Bir Suskun\'a dokun: tekrarladığı cümleye cevap verebilir, hayvana et atabilirsin. Dövüş başladıysa el simgesi (<kbd>T</kbd>) aynı işi yapar. Eski seslerin her birinin de savaşsız bir yolu var; ipuçları kayıtlarda.</p><p>Soru işareti: biri bir şey duydu. Ünlem: seni gördü ve geliyor. Çalıya çömel, bir şişe at ya da koş. İnsanlarla kavgadan önce konuşabilirsin.</p><h3>Dövüş</h3><p>Mavi alana yürürsün, düşmana dokunmak saldırır. Dokunmatikte ikinci dokunuş onaylar. Yumruk simgesi ateşli silahla vurmanı sağlar, koşan adam kaçmayı dener.</p><p class="tuslar"><kbd>Boşluk</kbd> sırayı bitir <kbd>R</kbd> doldur <kbd>F</kbd> dipçik <kbd>Q</kbd> kaç</p><h3>Güçlenmek</h3><p>Uğultu Köklerini sök, panodan iş al, demirhanede ekipmanını +6'ya kadar döv. Ne yaparsan onda ustalaşırsın. Hikâye bunların hiçbirini şart koşmaz.</p><h3>Kayıt</h3><p>Oyun keşif sırasında kendiliğinden kaydedilir.</p>`), el('button', 'btn main', 'Tamam', () => geri ? geri() : this.close()), 'orta');
  },

  // ---------- ANA MENÜ ----------
  scene() { G.demo = 0; S = null; G.map = null; G.actors = []; G.mode = 'title'; $('hud').hidden = true; },
  leaveScene() { G.demo = 0; G.pan = { x: 0, y: 0 }; document.body.classList.remove('demo'); $('screen').hidden = true; },
  title() {
    this.scene(); const L = [1, 2, 3].map(n => [n, loadSave(n)]).filter(q => q[1]), sv = loadSave() || (L[0] && L[0][1]), w = el('div', 'ana'), box_ = el('div', 'tbox', '<h1>Suskun<br>Yıllar</h1><p class="tag">Elli yıldır kimse bağırmadı.</p>'), nav = el('nav', 'anav'), b = (t, f, c = '') => nav.append(el('button', 'mb ' + c, t, f));
    if (sv) b(`Devam et<small>${esc(sv.name)}, ${sv.day}. gün, seviye ${sv.level}</small>`, () => { if (!loadSave()) setSlot(L[0][0]); this.resume(sv); }, 'ilk'); b('Yeni oyun', () => { const bos = [1, 2, 3].find(n => !loadSave(n)); if (bos) { setSlot(bos); this.create(); } else this.yuvalar(1); }, sv ? '' : 'ilk'); if (L.length) b('Kayıtlar', () => this.yuvalar()); b('Ayarlar', () => this.ayarlar()); b('Nasıl oynanır', () => this.yardim());
    const img = new Image(); img.src = GORSEL.menu; img.className = 'ars'; img.alt = ''; box_.append(nav); w.append(img, el('div', 'kor'), box_); this.screen('title ana', w);
  },
  yuvalar(yeni) {
    const body = [1, 2, 3].map(n => { const s = loadSave(n), d = el('div', 'person yuvac'), cv = document.createElement('canvas'); if (s) portrait(cv, 'oyuncu', worn(s.party[0])); d.append(cv, el('div', 'pinfo', s ? `<h3>${esc(s.name)}</h3><p class="role">Seviye ${s.level}, ${s.day}. gün. ${s.party.length - 1} yoldaş, ${Object.keys(s.visited).length}/${Object.keys(WORLD).length} bölge</p>` : `<h3>Boş yuva</h3>`));
      const B = el('div', 'acts'); if (s && !yeni) B.append(el('button', 'btn main', 'Yükle', () => { this.close(); setSlot(n); this.resume(s); })); if (!s) B.append(el('button', 'btn main', 'Yeni oyun', () => { this.close(); setSlot(n); this.create(); })); if (s) B.append(el('button', 'btn', 'Sil', () => { if (this.silN !== n) { this.silN = n; return this.toast('Geri alınamaz. Silmek için tekrar bas.'); } silSave(n); this.silN = 0; this.title(); this.yuvalar(yeni); })); d.append(B); return d; }); this.modal(yeni ? 'Bütün yuvalar dolu' : 'Kayıtlar', body, null, 'orta');
  },
  create() {
    let bg = 'muhafiz', pts = 2, add = { str: 0, agi: 0, per: 0, cha: 0 }; const w = el('div', 'cbox'), nameI = document.createElement('input'); nameI.maxLength = 14; nameI.value = 'Aras'; nameI.id = 'nameI';
    const draw = () => {
      w.innerHTML = '<h2>Kimsin?</h2>'; const B0 = BACKGROUNDS[bg], sol = el('div', 'csol'), sag = el('div', 'csag'), cv = document.createElement('canvas'), bd = document.createElement('canvas'); portrait(cv, 'oyuncu', B0.armor || ''); cv.className = 'cyuz'; bd.width = bd.height = 132; bd.className = 'doll'; { const c = bd.getContext('2d'), z = 3 / PS, gz = G.zoom, gd = G.dpr; c.scale(z, z); G.zoom = 2.25; G.dpr = 1; drawPerson(c, 66 / z, 124 / z, LOOKS.oyuncu, { t: 0, ang: T2 * 0.19, k: 1.1, weapon: B0.weapon, armor: B0.armor || '', ready: 1 }); G.zoom = gz; G.dpr = gd; }
      const l = el('label', '', 'Adın'), yz = el('div', 'cyz'); l.htmlFor = 'nameI'; yz.append(cv, bd); sol.append(yz, l, nameI); const g = el('div', 'bgs');
      for (const k in BACKGROUNDS) { const b = BACKGROUNDS[k], c = el('button', 'bg' + (k === bg ? ' on' : ''), `<b>${b.n}</b><span>${b.d}</span>`, () => { bg = k; pts = 2; add = { str: 0, agi: 0, per: 0, cha: 0 }; draw(); }), i = el('i', 'bgi'); i.append(iconCanvas(b.weapon)); if (b.armor) i.append(iconCanvas(b.armor)); c.append(i); g.append(c); }
      const st = el('div', 'cst'); st.append(el('p', 'hint', `Dağıtılacak puan: ${pts}`)); for (const k in STAT) { const r = el('div', 'cs', `<b>${STAT[k]}</b><small>${STAT_INFO[k]}</small>`), m = el('button', 'plus', '−', () => { add[k]--; pts++; draw(); }), p = el('button', 'plus', '+', () => { add[k]++; pts--; draw(); }); m.disabled = !add[k]; p.disabled = !pts; m.setAttribute('aria-label', STAT[k] + ' azalt'); p.setAttribute('aria-label', STAT[k] + ' artır'); r.append(m, el('span', 'v', BACKGROUNDS[bg].s[k] + add[k]), p); st.append(r); } sol.append(st);
      const go = el('button', 'btn main', pts ? `Önce ${pts} puan dağıt` : 'Oyuna başla', () => { const s = {}; for (const k in STAT) s[k] = BACKGROUNDS[bg].s[k] + add[k]; this.begin(nameI.value.trim() || 'Aras', bg, s); }); go.disabled = pts > 0; const alt = el('div', 'acts'); alt.append(el('button', 'btn', 'Geri', () => this.title()), go); sag.append(g); const iki = el('div', 'canta'); iki.append(sol, sag); w.append(iki, alt);
    }; draw(); this.screen('create', w);
  },
  resume(sv) { this.leaveScene(); S = Object.assign(newState(sv.name, sv.bg, sv.party[0].s), sv); G.enter(S.map, S.pos); },
});

// ---------- SONLAR ----------
const PERDE = ['su', 'ninni', 'yayin', 'uyanis_yoldas'];
ending = id => {
  G.mode = 'over'; const e = ENDINGS[id], ara = PERDE.includes(id) && !F().son, iki = ['kir', 'burada', 'buradayarim', 'sayan'].includes(id), b = el('div', 'tbox end', `<p class="tag">${ara ? 'Birinci perde' : 'Son'}</p><h1>${e.n}</h1>`); if (iki) F().sonIki = id;
  for (const p of e.t().split('\n\n')) b.append(el('p', '', esc(p)));
  for (const k in COMPANIONS) { const f = S.fate[k]; if (!f || !FATE[f]) continue; const q = member(k) || bekleyen(k); if (iki && q && f === 'yaninda' && EPILOG[k]) { b.append(el('p', 'fate', EPILOG[k][q.trust >= 75 ? 0 : 1])); continue; } b.append(el('p', 'fate', esc(FATE[f](member(k) || bekleyen(k) || { n: COMPANIONS[k].n, trust: 50 }, COMPANIONS[k].n)))); } if (iki) b.append(el('div', 'sonrep', Object.keys(TOPLUM).map(k => `<span style="--c:${TOPLUM[k].c}">${TOPLUM[k].n}<b>${repAd(rep(k))}</b></span>`).join('')));
  if (S.flags.yayin && ara) b.append(el('p', 'fate', 'O gece duyduğun sayı dizisini hâlâ hatırlıyorsun. Yayın hâlâ sürüyor.')); b.append(el('p', 'tag', `${S.day} gün, ${S.kills} düşman, ${S.kokSay || 0} kök, ${S.notes.length}/${Object.keys(NOTES).length} kayıt`));
  if (ara) b.append(el('button', 'btn main', 'Hikâyeye devam et', () => perdeGec(id))); if (iki) b.append(el('button', 'btn main', 'Vadide yaşamaya devam et', () => { UI.leaveScene(); G.enter('dunya', [16, 66]); G.refresh(); save(); }));
  b.append(el('button', 'btn' + (ara || iki ? '' : ' main'), 'Ana menü', () => { if (ara) perdeKur(id); location.reload(); })); if (!ara && !iki) silSave(); $('toasts').innerHTML = ''; UI.screen('title over', b);
};
// Son perdede yanında kalan her yoldaşın kendi sonu: [güven 75 ve üstü, altı]
const EPILOG = {
  tarin: ['Tarin artık çitin değil, yolun bekçisi. Çocuklar ondan ormanı soruyor.', 'Tarin çitine döndü. Kapıyı açık bırakıyor.'],
  oska: ['Oska borcunu bir kez daha ödedi: pazarda çocuklara düşmeyi öğretiyor.', 'Oska yine dövüşüyor. Bu kez kendi için, diyor.'],
  selka: ['Selka\'nın otları vadinin her yolunda büyüyor. Kimin diktiğini soran yok.', 'Selka yola devam etti. Çantanda senin için bıraktığı bir demet uyku otu var.'],
  varn: ['Varn makasa döndü. İlk tren geçerken selam verdi. Tren düdük çaldı.', 'Varn lambasını sana bıraktı. Yerini kimseye söylemedi.'],
  lume: ['Lume artık yüksek sesle gülüyor. İlk duyduğunda kendisi de korktu.', 'Lume bir gece sessizce gitti. Kapıyı kapatırken çıkardığı ses, bilerek çıkarılmıştı.'],
  toren: ['Toren, Aşağı Dere\'deki on dört mezara bakıyor. Bir sabah Rüya ona kürek değil, çay uzattı.', 'Toren bir sabah palasını masana bırakıp gitti. Yanındaki notta tek kelime vardı: "Ödeştik."'],
  mira: ['Mira, vadinin ilk okulunu açtı. İlk ders: yara nasıl temizlenir. İkinci ders: ninni nasıl söylenir.', 'Mira yeniden yola çıktı. Uğradığı herkese seni soruyor, ama önce yaralarına bakıyor.'],
  kesh: ['Kesh yakalanmadan geçirdiği yılların hepsini sana anlattı. Yarısı yalandı. Kalmayı seçtiği kısım değildi.', 'Kesh bir gece kayboldu. Çantandan hiçbir şey eksik değildi. Bir şey fazlaydı: eski bir anahtar.'],
  bren: ['Bren\'in örsü Son Ocak\'ın ortasında. Vadi artık her sabah o sesle uyanıyor ve kimse saklanmıyor.', 'Bren örsünü sırtlanıp yola çıktı. Dövdüğü her parçanın altına adının ilk harfini kazıyor.'],
  yasna: ['Yasna yayını duvara astı. Kardeşi sorunca "belki yarın" diyor. Yarın da asılı duruyor.', 'Yasna ormana döndü. Bazen kapının önünde temizlenmiş bir geyik buluyorsun.'],
  dorn: ['Dorn\'un üstündeki emir yırtıldı. Kendine yeni bir emir yazdı: burada kal.', 'Dorn hâlâ sırtı duvara dönük uyuyor. Ama artık uyuyor.'],
};
function perdeKur(id) { F().son = id; pass(24); S.pos = [16, 66]; for (const m of S.party) m.hp = m.max; gainXp(150); save(); }
function perdeGec(id) { perdeKur(id); UI.leaveScene(); G.enter('dunya', [16, 66]); UI.dlg('perde2'); }

// ---------- DOKUNMATİK ÇUBUK VE BAŞLATMA ----------
addEventListener('DOMContentLoaded', () => {
  ayarla(); if (DOKUN) document.body.classList.add('dokun'); const c = $('cubuk'), t = c.firstElementChild; let id = null; const bitir = () => { id = null; G.keys = {}; t.style.transform = ''; };
  const kur = e => { const r = c.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y), k = Math.min(1, 34 / (d || 1)); t.style.transform = `translate(${x * k}px,${y * k}px)`; if (d < 11) { G.keys = {}; return; } G.keys = { jx: x / d, jy: y / d }; };
  c.addEventListener('pointerdown', e => { id = e.pointerId; c.setPointerCapture(id); Snd.init(); kur(e); }); c.addEventListener('pointermove', e => { if (e.pointerId === id) kur(e); }); c.addEventListener('pointerup', bitir); c.addEventListener('pointercancel', bitir);
  $('btnUse').addEventListener('click', () => { Snd.init(); G.touch = DOKUN; G.nearest(); }); $('btnAt').addEventListener('click', () => { Snd.init(); G.atisMod(); }); setInterval(() => UI.eylem(), 150);
});
