'use strict';
// DOM arayüzü: HUD, diyalog, paneller, başlangıç ve bitiş ekranları.

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function el(tag, cls, html, on) { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; if (on) e.addEventListener('click', () => { Snd.init(); Snd.play('click'); on(); }); return e; }
const val = v => typeof v === 'function' ? v() : v;

const UI = {
  paused() { return !$('modal').hidden || !$('dlg').hidden || !$('screen').hidden; },
  talking() { return !$('dlg').hidden; },
  veil(on) { $('veil').classList.toggle('on', on); },
  toast(t, k = '') { const last = $('toasts').lastChild; if (last && last.textContent === t) return; const e = el('div', 'toast ' + k, esc(t)); $('toasts').append(e); while ($('toasts').children.length > 3) $('toasts').firstChild.remove(); if (k) Snd.play(k); setTimeout(() => e.remove(), 3000); },
  banner(t) { const b = $('banner'); b.textContent = t; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); },
  log(t) { const l = $('log'); l.textContent = t; l.classList.remove('show'); void l.offsetWidth; l.classList.add('show'); },

  // ---------- HUD ----------
  hud() {
    if (!S) return; $('hud').hidden = false;
    { const o = S.mod === 'serbest' ? hedef() : OBJECTIVE(), g = $('goal'); if (g.textContent !== o) { g.textContent = o; g.classList.remove('new'); void g.offsetWidth; g.classList.add('new'); } }
    // İhtiyaçlar yalnızca önemli olduğunda görünür
    const N = []; if (S.hunger > 50) N.push(['Aç', S.hunger > 75]); if (S.fatigue > 50) N.push(['Yorgun', S.fatigue > 70]); if (weight() > capacity()) N.push(['Aşırı yük', 1]);
    $('needs').innerHTML = N.map(([n, b]) => `<span class="${b ? 'bad' : ''}">${n}</span>`).join('');
    const P = $('party'); P.innerHTML = '';
    for (const m of S.party) {
      const t = m.trust, d = el('button', 'pc' + (C && C.active && C.active.m === m ? ' now' : ''), `<canvas></canvas><span class="hp"><b class="${m.hp / m.max < 0.35 ? 'low' : ''}" style="width:${clamp(m.hp / m.max * 100, 0, 100)}%"></b></span>${t === undefined ? '' : `<i class="tr ${t < 40 ? 'low' : t >= 75 ? 'hi' : ''}"></i>`}`, () => { if (G.mode === 'explore' && !this.paused()) this.people(); });
      if (m.id === 'oyuncu' && S.points) d.classList.add('dot'); d.setAttribute('aria-label', `${m.n}: ${Math.max(0, m.hp)}/${m.max} can${t === undefined ? '' : `, güven ${t}`}`); d.dataset.tip = d.getAttribute('aria-label'); portrait(d.firstChild, m.look, worn(m)); P.append(d);
    }
    this.araclar(); $('btnBook').classList.toggle('dot', !!(S.fresh.bilgi || S.fresh.kayit)); $('btnGo').classList.toggle('dot', !!S.fresh.harita);
  },
  toggleSneak() { G.sneak = !G.sneak; $('btnSneak').classList.toggle('on', G.sneak); $('btnSneak').setAttribute('aria-pressed', G.sneak); },

  // ---------- DÖVÜŞ ----------
  combat(on) {
    document.body.classList.toggle('fight', !!C); $('combat').hidden = !C; $('tools').hidden = !!C; this.lastInfo = null;
    if (!C) { $('info').hidden = true; $('log').classList.remove('show'); return; }
    const u = C.active, O = $('order'); O.innerHTML = '';
    if (C.order) for (const q of C.order) if (alive(q)) {
      const c = el('span', `ord ${q.side} ${q === u ? 'now' : ''} ${q.down ? 'dn' : ''}`); c.title = q.m.n; const cv = document.createElement('canvas');
      portrait(cv, q.m.look || q.type, worn(q.m)); c.append(cv); O.append(c);
    }
    $('noise').hidden = !G.map.suskun || C.noise < 5; $('noiseBar').style.width = C.noise + '%'; this.hud();
    const B = $('acts'); B.innerHTML = ''; $('combat').classList.toggle('wait', !C.input); if (!u || !C.input) { $('who').innerHTML = ''; return; }
    const w = wpn(u); $('who').innerHTML = `<span class="ap" aria-label="${sayi(u.ap)} aksiyon puanı">${Array.from({ length: Math.max(maxAP(u), Math.ceil(u.ap)) }, (_, i) => `<i class="${i + 0.95 < u.ap || i + 1 <= u.ap ? 'f' : i + 0.05 < u.ap ? 'y' : ''}"></i>`).join('')}</span><span class="wp">${w.melee ? (w.dip || w.el ? w.n : '') : u.m.weapon.mag + '/' + w.mag}</span><span class="wp yur" title="Bedava yürüyüş">${sayi(u.hr || 0)} m</span>`;
    const add = (ic, tip, ap, n, f, ok = true, on2) => { const b = el('button', 'ic' + (on2 ? ' on' : ''), n ? `<em>${n}</em>` : '', f); b.prepend(iconCanvas(ic)); b.disabled = !ok; b.dataset.tip = tip + (ap ? `, ${ap} AP` : ''); b.setAttribute('aria-label', b.dataset.tip); B.append(b); };
    { const g = u.m.weapon, e = g && g.dur > 0 ? esya(g) : null; if (e && !e.melee && g.mag < e.mag) add('doldur', 'Doldur (R)', e.rl || 2, S.inv[e.ammo] || '0', doReload, u.ap >= (e.rl || 2)); }
    for (const id of ['bandaj', 'ilkyardim']) if (has(id)) add(id, ITEMS[id].n, healCost(u), S.inv[id], () => setMode(id), u.ap >= healCost(u), C.mode === id);
    { const g = u.m.weapon; if (g && g.dur > 0 && !esya(g).melee) add('yumruk2', u.yakin ? 'Yeniden ateş et (F)' : `${dipcik(g.id).n} ile vur (F)`, 0, '', yakinGec, true, u.yakin); }
    for (const id of ['sise', 'saat', 'molotof']) if (has(id)) add(id, ITEMS[id].n, 3, S.inv[id], () => setMode(id), u.ap >= 3, C.mode === id);
    if (C.units.some(iknaOlur)) add('el', 'Yatıştır, konuş (T)', 4, '', () => setMode('sus'), u.ap >= 4, C.mode === 'sus'); if (has('sis')) add('sis', 'Sis Tüpü', 2, S.inv.sis, sisAt, u.ap >= 2); if (has('siringa')) add('siringa', 'Dürtü Şırıngası, +4 AP', 0, S.inv.siringa, siringaVur);
    add('kac', `Kaç, %${kacSans()} (Q)`, 4, '', kac, u.ap >= 4 && !kacNe()); this.hamleler(u); add('siper', 'Siper al ve sırayı bitir', 0, '', () => endTurn(true)); add('bitir', 'Sırayı bitir (Boşluk)', 0, '', () => endTurn());
  },
  // Bilgi etiketi panelde değil, imlecin gösterdiği karede durur
  tick() {
    const I = $('info'); if (!C || !C.input || C.busy) { I.hidden = true; return; }
    const t = combatInfo(), h = C.sel || G.hover; I.hidden = !t; if (!t || !h) return; if (t !== this.lastInfo) { this.lastInfo = t; I.innerHTML = t; }
    const q = h.t || h.a, p = G.toScreen(q ? q.tx : h.x, q ? q.ty : h.y); I.style.left = clamp(p.x, 90, G.W - 90) + 'px'; I.style.top = Math.max(60, p.y - (q ? 78 : 26) * G.zoom) + 'px';
  },

  // ---------- DİYALOG ----------
  dlg(key) { return new Promise(res => { this.dlgDone = res; this.node(key); }); },
  endDlg() { $('dlg').hidden = true; G.speaker = null; this.opts = null; const r = this.dlgDone; this.dlgDone = null; UI.hud(); if (S && G.mode === 'explore') save(); if (r) r(); },
  node(key) {
    const n = DLG[key]; if (!n) return this.endDlg();
    if (n.fx) n.fx();
    const w = val(n.w), text = val(n.t), opts = val(n.o).filter(o => !o.if || o.if());
    $('dlg').hidden = false; $('dlgName').textContent = w ? val(SPEAK[w]) : ''; if (w) { S.met[w] = 1; G.speaker = G.actors.find(a => a.m.look === w || a.type === w) || null; const h = G.hero(); if (G.speaker && h && G.speaker !== h) { G.face(h, G.speaker.x, G.speaker.y); if (!G.speaker.m.monster) G.face(G.speaker, h.x, h.y); } }
    const cv = $('dlgFace'), look = w === 'yanki' ? echoLook('oyuncu') : w; cv.hidden = !w || (!LOOKS[look] && !CANAVAR_P[look] && !['jon', 'suskun', 'cigirtkan', 'koro'].includes(w)); if (!cv.hidden) portrait(cv, look, worn(member(look) || (G.speaker && G.speaker.kind === 'foe' ? G.speaker.m : null)));
    $('dlgText').textContent = text; $('dlgText').className = w ? 'say' : ''; $('dlgText').scrollTop = 0; $('dice').hidden = true;
    const O = $('dlgOpts'); O.innerHTML = ''; this.opts = [];
    opts.forEach((o, i) => {
      let tag = ''; const k = o.chk;
      if (k) { const c = this.chance(k); tag = `<em class="${c >= 100 ? 'sure' : ''}">${STAT[k[0]]} ${k[1]}: ${c >= 100 ? 'kesin' : '%' + c}</em>`; }
      const f = () => this.choose(o); this.opts.push(f); O.append(el('button', 'opt', `<span class="num">${i + 1}</span><span>${esc(val(o.t))}</span>${tag}`, f));
    });
  },
  need: k => clamp(8 + (k[1] - hero().s[k[0]]) * 3 - (k[0] === 'cha' ? ustaLv('konusma') : k[0] === 'agi' ? ustaLv('gizli') >> 1 : 0) - (k[0] === 'str' && hero().yuz && hero().yuz.id === 'bezmaske' ? 2 : 0), 2, 20),
  chance(k) { return hero().s[k[0]] >= k[1] ? 100 : Math.round((21 - this.need(k)) / 20 * 100); },
  pickOption(i) { if (!$('dlg').hidden && this.opts && this.opts[i]) this.opts[i](); },
  async choose(o) {
    if (!this.opts) return; this.opts = null; let ok = true;
    if (o.chk) {
      if (hero().s[o.chk[0]] < o.chk[1]) {
        const r = rnd(1, 20), n = this.need(o.chk); ok = r >= n; $('dlgOpts').innerHTML = ''; const d = $('dice'); d.hidden = false; d.className = 'dice'; Snd.play('dice');
        for (let i = 0; i < 9; i++) { d.innerHTML = `<b>${rnd(1, 20)}</b><span>Gereken: ${n} veya üstü</span>`; await sleep(65); }
        d.innerHTML = `<b>${r}</b><span>Gereken: ${n} veya üstü. ${ok ? 'Başardın.' : 'Olmadı.'}</span>`; d.classList.add(ok ? 'ok' : 'no'); Snd.play(ok ? 'good' : 'bad'); await sleep(1300);
      }
      if (o.chk[0] === 'cha') usta('konusma', ok ? 4 : 2); if (ok) gainXp(10);
    }
    const go = ok ? val(o.go) : o.fail;
    if (go) { if (ok && o.fx) o.fx(); return this.node(go); }
    this.endDlg(); if (ok && o.fx) o.fx(); this.hud(); if (G.mode === 'explore') save();
  },

  // ---------- PANELLER ----------
  modal(title, body, foot, size = '') { $('modal').hidden = false; $('mBox').className = size; $('mTitle').textContent = title; const b = $('mBody'); const st = this.mKey === title ? b.scrollTop : 0; this.mKey = title; b.innerHTML = ''; b.append(...[].concat(body)); b.scrollTop = st; $('mFoot').innerHTML = ''; if (foot) $('mFoot').append(...[].concat(foot)); },
  close() { if (!$('modal').hidden) { $('modal').hidden = true; this.hud(); if (S && G.mode === 'explore') save(); } },
  itemInfo(id) { const it = ITEMS[id]; return it.type === 'weapon' ? `${it.dmg[0]}-${it.dmg[1]} hasar, ${it.ap} AP${it.melee ? '' : `, menzil ${it.range}`}${it.noise > 20 ? ', gürültülü' : ', sessiz'}` : it.d || ''; },
  cell(id, q, on, f) { const b = el('button', 'cell' + (on ? ' on' : ''), q > 1 ? `<em>${q}</em>` : '', f); b.prepend(iconCanvas(id)); b.title = ITEMS[id].n; b.setAttribute('aria-label', ITEMS[id].n + (q > 1 ? ', ' + q + ' adet' : '')); return b; },
  weightLine() { const w = weight(), c = capacity(); return el('p', 'wt' + (w > c ? ' bad' : ''), `Yük ${w.toFixed(1)} / ${c.toFixed(1)} kg${w > c ? '. Aşırı yük: dövüşte -2 AP' : ''}`); },

  loot(name, items) {
    const get = i => { const [id, q] = items[i]; items.splice(i, 1); give(id, q); if (id === 'anahtar') UI.toast('İstasyon Anahtarı bulundu', 'good'); }, g = el('div', 'grid big');
    items.forEach(([id, q], i) => { const c = this.cell(id, q, false, () => { get(i); if (items.length) this.loot(name, items); else this.close(); }); c.append(el('small', '', ITEMS[id].n)); g.append(c); });
    this.modal(name, items.length ? g : el('p', 'empty', 'Boş.'), items.length ? el('button', 'btn main', 'Hepsini al', () => { while (items.length) get(0); Snd.play('loot'); this.close(); }) : null, 'small');
  },
  bag() {
    const again = () => { this.hud(); this.bag(); }, m = S.party.find(x => x.id === this.sel) || hero(), tabs = el('div', 'tabs');
    if (S.party.length > 1) for (const x of S.party) { const b = el('button', 'tab' + (x === m ? ' on' : ''), '<canvas></canvas>', () => { this.sel = x.id; this.bag(); }); b.title = x.n; b.setAttribute('aria-label', x.n); portrait(b.firstChild, x.look, worn(x)); tabs.append(b); }
    const eq = el('div', 'eqs'), face = document.createElement('canvas'); face.width = 60; face.height = 66; face.className = 'doll'; face.title = 'Döndürmek için tıkla';
    // boydan görünüm: kuşanılan silah ve zırhla
    const turn = () => { const c = face.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 60, 66); c.scale(1 / PS, 1 / PS); drawPerson(c, 30 * PS, 57 * PS, LOOKS[m.look], { t: 0, ang: (this.turn || 0) * T2 / 8 + T2 * 0.19, k: 1.1, weapon: m.weapon ? m.weapon.id : null, armor: worn(m) }); }; turn(); face.addEventListener('click', () => { this.turn = ((this.turn || 0) + 1) % 8; turn(); }); eq.append(face, el('div', 'who', `<b>${esc(m.n)}</b><small>${Math.max(0, m.hp)}/${m.max} can</small>`));
    for (const k of ['weapon', 'armor']) { const g = m[k], c = g ? this.cell(g.id, 1, this.pickI === k, () => { this.pickI = k; this.bag(); }) : el('span', 'cell off'); eq.append(c); }
    const L = [...S.gear.map((g, i) => ({ key: 'g' + i, id: g.id, q: 1, g, i })), ...Object.keys(S.inv).map(id => ({ key: id, id, q: S.inv[id] }))], g = el('div', 'grid'); for (const e of L) g.append(this.cell(e.id, e.q, this.pickI === e.key, () => { this.pickI = e.key; this.bag(); }));
    const d = el('div', 'detail'), e = this.pickI === 'weapon' || this.pickI === 'armor' ? m[this.pickI] && { key: this.pickI, id: m[this.pickI].id, g: m[this.pickI], worn: 1 } : L.find(e => e.key === this.pickI);
    if (e) {
      const it = ITEMS[e.id], B = el('div', 'acts'); d.append(el('div', 'it', `<b>${it.n}</b><small>${esc(this.itemInfo(e.id))}${e.g && e.g.dur !== undefined ? `. Durum %${Math.round(e.g.dur)}${it.mag ? `, şarjör ${e.g.mag}/${it.mag}` : ''}` : ''}</small>`), B); const add = (t, f, c = 'btn main') => B.append(el('button', c, t, f));
      if (e.worn) add('Çıkar', () => { S.gear.push(e.g); m[e.key] = null; this.pickI = null; again(); }, 'btn');
      else {
        if (e.g) { const k = it.type; add('Kuşan', () => { S.gear.splice(e.i, 1); if (m[k]) S.gear.push(m[k]); m[k] = e.g; this.pickI = k; again(); }); }
        if (it.type === 'food') add('Ye', () => { take(e.id); S.hunger = Math.max(0, S.hunger - it.food); again(); }); if (it.type === 'use' && m.hp < m.max) add('Kullan', () => { take(e.id); m.hp = Math.min(m.max, m.hp + it.heal); again(); });
        if (it.type !== 'key') add('At', () => { if (e.g) { S.gear.splice(e.i, 1); this.pickI = null; } else take(e.id); again(); }, 'btn');
      }
    } else d.append(el('small', '', 'Bir eşya seç.'));
    this.modal('Çanta', [tabs, eq, g, d, this.weightLine()], null, 'small');
  },
  people() {
    const body = [];
    for (const m of S.party) {
      const c = el('div', 'person'), cv = document.createElement('canvas'); cv.width = cv.height = 128; portrait(cv, m.look, worn(m)); const i = el('div', 'pinfo');
      const role = m.id === 'oyuncu' ? `${BACKGROUNDS[S.bg].n}, seviye ${S.level} (${S.xp}/${S.level * 80} deneyim)` : COMPANIONS[m.id].role;
      i.append(el('h3', '', esc(m.n)), el('p', 'role', esc(role))); const st = el('div', 'stats');
      for (const k in STAT) { const s = el('span', 'stat', `${STAT[k]} <b>${m.s[k]}</b>`); s.title = STAT_INFO[k]; if (m.id === 'oyuncu' && S.points && m.s[k] < 9) s.append(el('button', 'plus', '+', () => { m.s[k]++; S.points--; if (k === 'str') { m.max += 2; m.hp += 2; } this.people(); })); st.append(s); } i.append(st);
      if (m.trust !== undefined) { const t = m.trust; i.append(el('div', 'trust', `<span>Güven ${t}</span><i><b class="${t < 40 ? 'low' : t >= 75 ? 'hi' : ''}" style="width:${t}%"></b></i><small>${t >= 75 ? 'Senin için ölür. +1 AP ve ölümcül darbeyi üstlenir.' : t >= 40 ? 'Dövüşte emirlerini dinler.' : t >= 35 ? 'Emir dinlemez.' : t >= 20 ? 'Emir dinlemez. İşler kötüye giderse kaçabilir.' : 'Emir dinlemez, kaçabilir, insanlara karşı taraf değiştirebilir.'}</small>`)); }
      if (m.id === 'oyuncu') i.append(el('div', 'usta', Object.keys(USTA).map(k => { const l = ustaLv(k), a = 12 * l * l, b = 12 * (l + 1) * (l + 1); return `<span title="${USTA[k][1]}">${USTA[k][0]} <b>${l}</b><i><u style="width:${l >= 10 ? 100 : clamp(((S.us[k] || 0) - a) / (b - a) * 100, 0, 100)}%"></u></i></span>`; }).join('')));
      c.append(cv, i); body.push(c);
    }
    if (S.points) body.unshift(el('p', 'hint', `Dağıtılacak ${S.points} yetenek puanın var.`));
    this.modal('Grup', body);
  },
  // ---------- GÜNLÜK: görevler, kişiler, bilgiler, kayıtlar ----------
  journal(tab = this.jt || 'gorev') {
    this.jt = tab; const T = { gorev: 'Görevler', kisi: 'Kişiler', toplum: 'Topluluklar', bilgi: 'Bilgiler', kayit: 'Kayıtlar' }, tabs = el('div', 'jtabs'), body = el('div', 'jbody');
    for (const k in T) tabs.append(el('button', 'jt' + (k === tab ? ' on' : '') + (S.fresh[k] && k !== tab ? ' dot' : ''), T[k], () => this.journal(k))); S.fresh[tab] = 0;
    if (tab === 'gorev') { const A = QUESTS.filter(q => q.if() && !q.done()), D = QUESTS.filter(q => q.if() && q.done()); for (const q of A) body.append(el('div', 'quest' + (q.main ? ' main' : ''), `<b>${q.n}</b><p>${esc(q.now())}</p>`)); if (S.jobs.length) { body.append(el('h3', '', 'İşler')); for (const j of S.jobs) body.append(el('div', 'quest', `<b>${esc(j.n)}</b><p>${isHazir(j) ? 'Hazır. Herhangi bir iş panosunda teslim et.' : `${j.tur === 'getir' ? S.inv[j.k] || 0 : j.s}/${j.q}`}</p>`)); } if (D.length) body.append(el('p', 'done', 'Biten: ' + D.map(q => q.n).join(', '))); }
    else if (tab === 'kisi') for (const id in PEOPLE) {
      if (!S.met[id] && !member(id)) continue; const d = el('div', 'person'), cv = document.createElement('canvas'), m = member(id), f = S.fate[id]; portrait(cv, id, worn(m));
      const st = bekleyen(id) ? 'Kampta bekliyor' : m ? `Yanında. Güven ${m.trust}` : { oldu: 'Öldü', gitti: 'Seni terk etti', ihanet: 'Sana ihanet etti', satildi: 'Voss\'a teslim ettin', ayrildi: 'Kendi yoluna gitti' }[f] || (id === 'edo' && S.flags.edoOlu ? 'Öldü' : id === 'voss' && S.flags.vossSavas && S.flags.kontrolBitti ? 'Öldü' : ''); d.append(cv, el('div', 'pinfo', `<h3>${esc(val(SPEAK[id]))}</h3><p>${esc(PEOPLE[id])}</p>${st ? `<p class="role">${st}</p>` : ''}`)); body.append(d);
    }
    else if (tab === 'toplum') { body.append(el('p', 'role', 'Seni ayrı ayrı tartarlar. Dostlar indirim yapar, kapı açar, sonda arkanda durur.')); for (const id in TOPLUM) { const T_ = TOPLUM[id], v = rep(id); body.append(el('div', 'toplum', `<b style="color:${T_.c}">${T_.n}</b><span>${repAd(v)}</span><i><u style="left:${Math.min(50, 50 + v / 2)}%;width:${Math.abs(v) / 2}%;background:${T_.c}"></u></i><small>${T_.d}</small>`)); } }
    else if (tab === 'bilgi') { const L = S.codex.filter(k => CODEX[k]), cur = L.includes(this.cx) ? this.cx : L[L.length - 1], nav = el('div', 'cnav'); for (const g of ['Yaratıklar', 'Dünya', 'Hayatta kalma']) { const G_ = L.filter(k => CODEX[k].g === g); if (!G_.length) continue; nav.append(el('small', '', g)); for (const k of G_) nav.append(el('button', 'cl' + (k === cur ? ' on' : ''), CODEX[k].n, () => { this.cx = k; this.journal(); })); }
      const c = CODEX[cur], pg = el('div', 'cpage', `<h2>${c.n}</h2><p class="read">${esc(c.t)}</p>`); if (c.g === 'Yaratıklar') { const cv = document.createElement('canvas'); cv.width = 110; cv.height = 84; const g = cv.getContext('2d'); g.scale(1 / PS * 1, 1 / PS * 1); g.translate(55 * PS, 78 * PS); if (HAYVAN.includes(cur)) drawHayvan(g, 0, 0, cur, { t: 0, dir: 1, k: 1 }); else if (cur === 'kok') { const q = document.createElement('canvas'); portrait(q, 'ana'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(q, 23, 10); } else if (cur === 'yanki' || LOOKS[cur]) drawPerson(g, 0, 0, LOOKS[cur === 'yanki' ? echoLook('oyuncu') : cur], { t: 0, k: 1, dir: 1, weapon: cur === 'yanki' ? 'levye' : FOES[cur] && FOES[cur].weapon || 'pala', ready: 1, armor: ((FOES[cur] || {}).giy || []).join('|') }); else drawSuskun(g, 0, 0, cur, { t: 0, dir: 1, k: 1, v: 1 }); pg.prepend(cv); } body.append(nav, pg); body.classList.add('split'); }
    else { if (!S.notes.length) body.append(el('p', 'empty', 'Henüz bir kayıt bulmadın. Masalara ve kitaplıklara bak.')); for (const id of S.notes) { const d = el('details', 'note', `<summary>${esc(NOTES[id].n)}</summary><p>${esc(NOTES[id].t)}</p>`); body.append(d); } }
    this.modal('Günlük', [tabs, body]); this.hud();
  },
  note(id) { this.modal(NOTES[id].n, el('p', 'note big', esc(NOTES[id].t))); },
  craft() {
    const body = [];
    for (const r of RECIPES) {
      const ok = Object.keys(r.need).every(k => has(k, r.need[k])), d = el('div', 'row', `<div class="it"><b>${ITEMS[r.out].n}${r.q > 1 ? ' x' + r.q : ''}</b><small>${Object.keys(r.need).map(k => `${ITEMS[k].n} ${S.inv[k] || 0}/${r.need[k]}`).join(', ')}</small></div>`);
      const b = el('button', 'btn', 'Üret', () => { for (const k in r.need) take(k, r.need[k]); give(r.out, r.q); this.craft(); }); b.disabled = !ok; d.append(b); body.push(d);
    }
    body.push(el('h3', '', 'Tamir (1 Hurda, +35)')); const all = [...S.party.map(m => m.weapon).filter(Boolean), ...S.gear.filter(g => g.dur !== undefined)];
    for (const g of all) { const d = el('div', 'row', `<div class="it"><b>${ITEMS[g.id].n}</b><small>Durum %${Math.round(g.dur)}</small></div>`), b = el('button', 'btn', 'Tamir et', () => { take('hurda'); g.dur = Math.min(100, g.dur + 35); this.craft(); }); b.disabled = !has('hurda') || g.dur >= 100; d.append(b); body.push(d); }
    this.modal('Tezgâh', body);
  },
  rest() {
    const n = Math.ceil(S.party.length / 2), ok = has('konserve', n);
    this.modal('Dinlen', el('p', '', `8 saat. ${n} Konserve ${ok ? 'yenecek' : '<b class="bad">gerekiyor, yok: güven düşer</b>'}.`), el('button', 'btn main', 'Ateşin başına otur', async () => {
      this.close(); const ev = nextNight(); if (ev) { S.events.push(ev); await this.dlg(ev); }
      this.veil(true); await sleep(700); pass(8); if (ok) { take('konserve', n); S.hunger = Math.max(0, S.hunger - 60); } else trustAll(-5); S.fatigue = 0; for (const m of S.party) m.hp = Math.min(m.max, m.hp + Math.ceil(m.max / 2));
      G.see(true); this.hud(); save(); await sleep(300); this.veil(false); this.toast('Dinlendiniz', 'good');
    }), 'small');
  },
  // Harita ekrandaki yönlerle aynı açıdadır; gezilen yerler açılır
  world() {
    G.keys = {}; S.fresh.harita = 0; const m = G.map, w = el('div', 'world'), cv = document.createElement('canvas'), W = m.w + m.h, H = W / 2; cv.width = W; cv.height = H; const g = cv.getContext('2d'), col = { grass: '#4c5835', dirt: '#7d6a4b', road: '#6b6c6c', concrete: '#7b7c75', wood: '#8a6c49', tile: '#8b958e', field: '#6f5b39', ash: '#3b3732', carpet: '#713c37', water: '#2b4c55', ford: '#5b7770' };
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { if (!G.seen[y * m.w + x]) continue; const o = m.o[y][x]; g.fillStyle = o && (o.t === 'wall' || o.t === 'window' || o.t === 'palisade') ? '#d8cbae' : o && o.t === 'tree' ? '#36432a' : col[m.g[y][x]]; g.fillRect(x - y + m.h, (x + y) / 2 | 0, 2, 1); }
    w.append(cv); const at = (x, y) => [(x - y + m.h) / W * 100, (x + y) / 2 / H * 100], h = G.hero();
    for (const id in WORLD) { if (!S.known[id]) continue; const p = WORLD[id], [x, y] = at(p.r[0] + p.r[2] / 2, p.r[1] + p.r[3] / 2), v = S.visited[id], here = G.place === id, b = el('button', `node ${v ? '' : 'lock'}`, `<i></i><b>${p.n}</b>`, () => { if (here) return this.close(); if (!v) return this.toast('Önce yürüyerek ulaşmalısın'); this.close(); G.travel(id); }); b.style.left = x + '%'; b.style.top = y + '%'; b.dataset.tip = here ? 'Buradasın' : v ? `${travelHours(id)} saat yürü` : 'Henüz gitmedin'; w.append(b); }
    { const [x, y] = at(h.x, h.y), me = el('span', 'me'); me.style.left = x + '%'; me.style.top = y + '%'; w.append(me); }
    const hh = Math.floor(S.hour), t = `${S.day}. gün, ${String(hh).padStart(2, '0')}:${String(Math.floor((S.hour - hh) * 6) * 10).padStart(2, '0')}`; this.modal('Vareth Vadisi', [w, el('p', 'empty', `${t}. Gittiğin bir yere tıklarsan grup oraya yürür.`)], null, 'wide'); $('mBody').scrollLeft = at(h.x, h.y)[0] / 100 * w.clientWidth - $('mBody').clientWidth / 2; this.hud();
  },
  menu() {
    const snd = el('button', 'btn', Snd.on ? 'Sesi kapat' : 'Sesi aç', () => { Snd.toggle(); this.menu(); });
    this.modal('Menü', [el('div', 'help', `<h3>Keşif</h3><p>Yürümek, konuşmak ve arama yapmak için tıkla veya dokun. Klavye: WASD yürü, E etkileşim, C gizlen, I çanta, J günlük, M harita, K grup. Fare tekeri yakınlaştırır.</p><h3>Dövüş</h3><p>Mavi alana tıkla: yürü. Düşmana tıkla: saldır. Dokunmatikte ikinci dokunuş onaylar. Boşluk sırayı bitirir, R doldurur.</p><p>Diğer her şey Günlük içindeki Bilgiler sayfasında.</p><h3>Kayıt</h3><p>Oyun keşif sırasında kendiliğinden kaydedilir.</p>`)], [snd, el('button', 'btn', 'Ana menü', () => { save(); location.reload(); })]);
  },

  // ---------- EKRANLAR ----------
  screen(cls, ...kids) { const s = $('screen'); s.hidden = false; s.className = cls; s.innerHTML = ''; s.append(...kids); s.scrollTop = 0; },
  // Başlığın arkasında oyunun kendi motoruyla çizilen gece kampı durur
  scene() {
    G.demo = 1; S = newState('', 'muhafiz', { str: 5, agi: 3, per: 4, cha: 2 }); S.hour = 20.2; S.fresh = {}; G.enter('dunya', [16, 66]); const h = G.hero(); h.dir = 1; G.mode = 'title'; G.pan = { x: innerWidth > 760 ? -150 : 0, y: innerWidth > 760 ? 0 : 60 }; document.body.classList.add('demo');
  },
  leaveScene() { G.demo = 0; G.pan = { x: 0, y: 0 }; document.body.classList.remove('demo'); $('screen').hidden = true; },
  title() {
    this.scene();
    const sv = loadSave(), box_ = el('div', 'tbox', '<h1>Suskun Yıllar</h1><p class="tag">Elli yıldır kimse bağırmadı.</p>');
    if (sv) box_.append(el('button', 'btn main', `Devam et <small>${esc(sv.name)}, ${sv.day}. gün</small>`, () => this.resume(sv)));
    box_.append(el('button', 'btn' + (sv ? '' : ' main'), 'Yeni oyun', () => this.create())); this.screen('title', box_);
  },
  resume(sv) { this.leaveScene(); S = sv; G.enter(S.map, S.pos); },
  create() {
    let bg = 'muhafiz', pts = 2, add = { str: 0, agi: 0, per: 0, cha: 0 }; const w = el('div', 'cbox');
    const nameI = document.createElement('input'); nameI.maxLength = 14; nameI.value = 'Aras'; nameI.id = 'nameI';
    const draw = () => {
      w.innerHTML = '<h2>Kimsin?</h2>'; const l = el('label', '', 'Adın'); l.htmlFor = 'nameI'; w.append(l, nameI); const g = el('div', 'bgs');
      for (const k in BACKGROUNDS) { const b = BACKGROUNDS[k]; g.append(el('button', 'bg' + (k === bg ? ' on' : ''), `<b>${b.n}</b><span>${b.d}</span><small>Başlangıç: ${ITEMS[b.weapon].n}${b.armor ? ', ' + ITEMS[b.armor].n : ''}</small>`, () => { bg = k; pts = 2; add = { str: 0, agi: 0, per: 0, cha: 0 }; draw(); })); } w.append(g);
      w.append(el('p', 'hint', `Dağıtılacak puan: ${pts}`)); const st = el('div', 'cst');
      for (const k in STAT) { const r = el('div', 'cs', `<b>${STAT[k]}</b><small>${STAT_INFO[k]}</small>`), m = el('button', 'plus', '−', () => { add[k]--; pts++; draw(); }), p = el('button', 'plus', '+', () => { add[k]++; pts--; draw(); }); m.disabled = !add[k]; p.disabled = !pts; m.setAttribute('aria-label', STAT[k] + ' azalt'); p.setAttribute('aria-label', STAT[k] + ' artır'); r.append(m, el('span', 'v', BACKGROUNDS[bg].s[k] + add[k]), p); st.append(r); } w.append(st);
      const go = el('button', 'btn main', pts ? `Önce ${pts} puan dağıt` : 'Oyuna başla', () => { const s = {}; for (const k in STAT) s[k] = BACKGROUNDS[bg].s[k] + add[k]; this.begin(nameI.value.trim() || 'Aras', bg, s); }); go.disabled = pts > 0; w.append(go);
    }; draw(); this.screen('create', w);
  },
  begin(name, bg, s) { this.leaveScene(); S = newState(name, bg, s); G.enter(); this.dlg('giris'); },
  gameOver(neden) {
    const b = el('div', 'tbox', '<h1>Ses kesildi</h1><p class="tag">' + (neden === 'Susuzluk' ? 'Ağzın kurudu, sonra sesin. Kimse duymadı.' : neden === 'Soğuk' ? 'Üşümeyi bıraktığında anlamalıydın. Kar sesini de örttü.' : neden === 'Açlık' ? 'Son günlerde artık acıkmıyordun.' : 'Son duyduğun şey, kendi sesinin karanlıkta tekrar edilmesiydi.') + '</p>'), sv = loadSave();
    if (sv) b.append(el('button', 'btn main', 'Son kayıttan devam et', () => this.resume(sv))); b.append(el('button', 'btn', 'Ana menü', () => this.title())); this.screen('title over', b);
  },
};

let ending = function(id) {
  G.mode = 'over'; const e = ENDINGS[id], b = el('div', 'tbox end', `<p class="tag">Son</p><h1>${e.n}</h1>`);
  for (const p of e.t().split('\n\n')) b.append(el('p', '', esc(p)));
  for (const k in COMPANIONS) { const f = S.fate[k]; if (!f) continue; b.append(el('p', 'fate', esc(FATE[f](member(k), COMPANIONS[k].n)))); }
  if (S.flags.yayin) b.append(el('p', 'fate', 'O gece duyduğun sayı dizisini hâlâ hatırlıyorsun. Bir koordinat olduğunu yeni fark ettin. Yayın hâlâ sürüyor.'));
  b.append(el('p', 'tag', `${S.day} gün, ${S.kills} düşman, ${S.notes.length}/${Object.keys(NOTES).length} kayıt`), el('button', 'btn main', 'Ana menü', () => location.reload()));
  try { localStorage.removeItem(SAVE_KEY); } catch (_) { /* yok say */ }
  UI.screen('title', b);
};

// Diyalog veya panel açıkken HUD gizlenir
new MutationObserver(() => document.body.classList.toggle('talk', !$('dlg').hidden)).observe(document.getElementById('dlg'), { attributes: true });

addEventListener('DOMContentLoaded', () => {
  const on = (id, f) => $(id).addEventListener('click', () => { Snd.init(); Snd.play('click'); f(); });
  on('btnBag', () => UI.bag()); on('btnBook', () => UI.journal()); on('btnSneak', () => UI.toggleSneak()); on('btnGo', () => UI.world()); on('btnMenu', () => UI.menu()); on('mClose', () => UI.close());
  for (const b of document.querySelectorAll('[data-i]')) { b.append(iconCanvas(b.dataset.i)); b.dataset.tip = b.getAttribute('aria-label'); }
  setInterval(() => UI.tick(), 50); G.start();
});
