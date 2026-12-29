'use strict';
// Tek parça açık dünya: Vareth Vadisi. b: yürümeyi engeller, s: görüşü engeller. Engelleyen her şey siper sayılır.

const OBJ = {
  wall: { b: 1, s: 1 }, window: { b: 1 }, fence: { b: 1 }, palisade: { b: 1, s: 1 },
  tree: { b: 1 }, bush: {}, rubble: { b: 1 }, car: { b: 1 }, carb: { b: 1 },
  crate: { b: 1 }, barrel: { b: 1 }, table: { b: 1 }, shelf: { b: 1, s: 1 }, locker: { b: 1, s: 1 },
  bed: { b: 1 }, tent: { b: 1, s: 1 }, fire: { b: 1 }, bench: { b: 1 }, sandbag: { b: 1 },
  door: { b: 1, s: 1 }, core: { b: 1 }, tank: { b: 1, s: 1 }, pipe: { b: 1 }, well: { b: 1 }, lamp: { b: 1 }, body: {},
};

class GameMap {
  constructor(id, n, w, h, base) {
    Object.assign(this, { id, n, w, h, rooms: [], npcs: [], foes: [], triggers: [], onWin: {}, lights: [], lanes: [], start: [2, 2] });
    this.g = Array.from({ length: h }, () => Array(w).fill(base));
    this.o = Array.from({ length: h }, () => Array(w).fill(null));
    this.keep = new Uint8Array(w * h); // ağaç dikilmeyecek kareler
    this.at = [0, 0];
  }
  // Sonraki koordinatlar (x, y) noktasına göre verilir
  org(x, y) { this.at = [x, y]; return this; }
  in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  rect(x, y, w, h, g) { x += this.at[0]; y += this.at[1]; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (this.in(i, j)) this.g[j][i] = g; return this; }
  put(x, y, t, extra) {
    x += this.at[0]; y += this.at[1]; if (!this.in(x, y)) return this;
    this.o[y][x] = { t, x, y, ...extra };
    const M = VOX[t]; // çok kareli nesne: öteki kareler köke bağlı parçalardır
    if (M) { const R = this.o[y][x], [w, d] = R.r ? [M.d, M.w] : [M.w, M.d]; for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) if ((i || j) && this.in(x + i, y + j)) this.o[y + j][x + i] = { t: M.big ? 'parcab' : 'parca', x: x + i, y: y + j, root: R }; }
    if (t === 'fire' || t === 'lamp' || t === 'core' || t === 'candle' || t === 'radio') this.lights.push({ x, y, t });
    return this;
  }
  del(x, y) { this.o[y + this.at[1]][x + this.at[0]] = null; return this; }
  box(x, y, t, name, loot) { return this.put(x, y, t, { name, loot }); }
  room(x, y, w, h, floor, color, doors, wins = [], st = 'siva', roof = '#5d4a40') {
    this.rect(x, y, w, h, floor); const [ox, oy] = this.at;
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++)
      this.o[j + oy][i + ox] = i === x || j === y || i === x + w - 1 || j === y + h - 1 ? { t: 'wall', x: i + ox, y: j + oy, c: color, st } : null;
    for (const [i, j] of wins) this.o[j + oy][i + ox] = { t: 'window', x: i + ox, y: j + oy, c: color, st };
    for (const [i, j] of doors) { this.o[j + oy][i + ox] = null; this.clear(i, j, 1); }
    this.rooms.push({ x: x + ox, y: y + oy, w, h, c: roof, wc: color, st, k: 0, a: 1, open: st === 'yanik' });
    return this;
  }
  // Çitleri komşularına bağlar
  join() { const at = (x, y) => { const o = this.in(x, y) && this.o[y][x]; return o && (JOIN[o.t] || o.t === 'wall' || o.t === 'window' || o.t === 'palisade'); }; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const o = this.o[y][x]; if (o && JOIN[o.t]) o.n = (at(x + 1, y) ? 1 : 0) | (at(x - 1, y) ? 2 : 0) | (at(x, y + 1) ? 4 : 0) | (at(x, y - 1) ? 8 : 0); } return this; }
  clear(x, y, r) { x += this.at[0]; y += this.at[1]; for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) if (this.in(i, j)) this.keep[j * this.w + i] = 1; return this; }
  zone(x, y, w, h) { x += this.at[0]; y += this.at[1]; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (this.in(i, j)) this.keep[j * this.w + i] = 1; return this; }
  // Kıvrılan yol: noktalar arasından geçen eğri. over: üzerine yazılabilen zeminler
  path(pts, r, g, wob = 0, over = null) {
    const P = i => pts[clamp(i, 0, pts.length - 1)];
    for (let s = 0; s < pts.length - 1; s++) {
      const [a, b, c, d] = [P(s - 1), P(s), P(s + 1), P(s + 2)], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 3), f = (k, t) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      for (let i = 0; i <= n; i++) {
        const x = f(0, i / n), y = f(1, i / n), q = r + (hash(Math.round(x / 3), Math.round(y / 3), 8) - 0.5) * wob;
        for (let Y = Math.floor(y - q - 1); Y <= y + q + 1; Y++) for (let X = Math.floor(x - q - 1); X <= x + q + 1; X++) {
          if (!this.in(X, Y)) continue; const e = Math.hypot(X - x, Y - y); if (e <= q + 1) this.keep[Y * this.w + X] = 1;
          if (e <= q && (!over || over.includes(this.g[Y][X]))) this.g[Y][X] = g;
        }
      }
    }
    return this;
  }
  blocked(x, y) { if (!this.in(x, y)) return true; const o = this.o[y][x]; return !!(o && OBJ[o.t].b) || this.g[y][x] === 'water'; }
  opaque(x, y) { if (!this.in(x, y)) return true; const o = this.o[y][x]; return !!(o && OBJ[o.t].s); }
  // Bulunulan yer
  placeAt(x, y) { for (const id in WORLD) { const p = WORLD[id]; if (x >= p.r[0] && y >= p.r[1] && x < p.r[0] + p.r[2] && y < p.r[1] + p.r[3]) return id; } return null; }
  get suskun() { return !['kamp', 'kontrol'].includes(G.place); }
}

// Yerler. r: [x, y, w, h], at: hızlı yolculukta varılan kare
const WORLD = {
  kamp: { n: 'Son Ocak', r: [6, 54, 24, 24], at: [26, 65], safe: 1, d: 'Vadinin son yerleşimi. Otuz bir kişi, bir ateş ve kurumuş bir kuyu.' },
  asagidere: { n: 'Aşağı Dere', r: [16, 16, 28, 26], at: [31, 41], d: 'Üç kış önce Voss\'un adamlarının yaktığı köy. Kimse gömülenleri saymadı.' },
  orsa: { n: 'Orsa Kasabası', r: [54, 10, 46, 32], at: [75, 42], d: 'Vadinin eski merkezi. Karakol, eczane, market. Şimdi yalnızca sesler oturuyor.' },
  otobus: { n: 'Son Otobüs', r: [58, 48, 14, 10], at: [58, 54], d: 'Sessizlik gecesi kasabadan ayrılan son otobüs. Yolcuları inmiş. Bagajları inmemiş.' },
  ciftlik: { n: 'Eski Çiftlik', r: [40, 88, 32, 26], at: [55, 90], d: 'Edo\'nun çiftliği. Bacasından hâlâ duman çıkıyor.' },
  kulube: { n: 'Korucu Kulübesi', r: [82, 78, 16, 14], at: [89, 91], d: 'Ormanın içinde tek ışık. Sula adında bir kadın yaşıyor.' },
  kontrol: { n: 'Voss\'un Köprüsü', r: [102, 42, 22, 26], at: [97, 54], d: 'Nehri geçen tek sağlam köprü. Voss\'un adamları geçenden haraç alıyor.' },
  sazlik: { n: 'Sazlık Geçit', r: [114, 90, 26, 18], at: [112, 97], d: 'Nehrin yürüyerek geçilebildiği tek yer. Suskunlar da burayı biliyor.' },
  kule: { n: 'Yayın Kulesi', r: [138, 4, 24, 20], at: [149, 24], d: 'Sessizlik\'ten önce vadiye müzik yayını yapardı. Işığı hâlâ yanıp sönüyor.' },
  pompa: { n: 'Pompa İstasyonu', r: [141, 34, 38, 34], at: [158, 67], d: 'Büyük pompanın uğultusu elli yıldır kesilmedi.' },
};

const MAPS = {
  dunya() {
    const W = 320, H = 320, m = new GameMap('dunya', 'Vareth Vadisi', W, H, 'grass'), f = S.flags;
    // Orman yoğunluğu: yerleşimlerin çevresi açık, aralar sık
    const den = (x, y) => vnoise(x * 0.075 + 3, y * 0.075 + 8) * 0.75 + vnoise(x * 0.21 + 40, y * 0.21) * 0.25;
    m.forest = den;

    // ---- Nehir ----
    const river = [[133, -4], [129, 14], [131, 32], [127, 48], [128, 62], [124, 78], [127, 94], [121, 110], [124, 130], [118, 150], [126, 172], [122, 196], [125, 228], [121, 248], [124, 270], [119, 294], [124, 326]];
    m.path(river, 5.2, 'dirt', 1.2).path(river, 3.6, 'water', 0.9);
    m.path([[24, 136], [33, 112], [26, 100], [14, 94], [-4, 96]], 3, 'dirt', 1).path([[24, 136], [33, 112], [26, 100], [14, 94], [-4, 96]], 1.9, 'water', 0.8);
    // ---- Yollar ----
    m.path([[46, 65], [54, 60], [64, 54], [80, 52], [96, 54], [110, 54], [134, 54]], 1.6, 'road');
    m.path([[134, 54], [141, 58], [148, 63], [158, 63]], 1.6, 'road');
    m.path([[24, 65], [36, 66], [46, 65]], 1.3, 'dirt', 0.8);
    m.path([[75, 52], [75, 40]], 1.6, 'road');
    m.path([[47, 65], [53, 74], [56, 84], [55, 96], [54, 103]], 1.1, 'dirt', 0.7);            // çiftlik
    m.path([[36, 65], [33, 54], [31, 46], [31, 34]], 1.1, 'dirt', 0.8);                       // Aşağı Dere
    m.path([[58, 86], [70, 90], [80, 94], [89, 91], [100, 95], [112, 97]], 0.9, 'dirt', 0.7);   // orman yolu
    m.path([[89, 91], [89, 87]], 0.9, 'dirt');
    m.path([[90, 54], [92, 66], [88, 78], [94, 92]], 0.8, 'dirt', 0.6);                        // korucu patikası
    m.path([[134, 97], [146, 90], [156, 78], [158, 66]], 0.9, 'dirt', 0.8);
    m.path([[136, 54], [140, 40], [144, 30], [149, 22]], 1, 'dirt', 0.7);                      // kule
    m.path([[156, 20], [164, 20], [171, 17]], 0.5, 'dirt', 0.4);
    m.path([[112, 97], [134, 97]], 1.7, 'ford', 0.4, ['water', 'dirt']);
    // köprü
    m.org(0, 0).rect(122, 53, 12, 3, 'wood'); for (let x = 122; x < 134; x++) { m.put(x, 52, 'fence', { r: 1 }); m.put(x, 56, 'fence', { r: 1 }); }

    // ---- SON OCAK ----
    m.org(4, 52).rect(5, 5, 17, 16, 'dirt').zone(3, 3, 24, 21);
    for (let x = 4; x <= 22; x++) { m.put(x, 4, 'palisade'); m.put(x, 21, 'palisade'); }
    for (let y = 4; y <= 21; y++) { m.put(4, y, 'palisade'); if (y < 12 || y > 14) m.put(22, y, 'palisade'); }
    m.room(6, 6, 6, 5, 'wood', '#7a6549', [[9, 10]], [[7, 10]], 'ahsap', '#5a4636');
    m.box(7, 7, 'crate', 'Erzak sandığı', [['konserve', 1], ['bez', 2]]).put(10, 7, 'bed');
    m.put(13, 13, 'fire', { name: 'Ateş' }).put(12, 15, 'log').put(15, 14, 'stump').put(11, 12, 'stump');
    m.put(8, 14, 'bench', { name: 'Tezgâh', act: 'craft' }).put(16, 17, 'bed', { name: 'Yatak', act: 'rest' });
    m.put(17, 7, 'tent').put(19, 9, 'tent').put(10, 18, 'tent').put(7, 18, 'tent').put(19, 18, 'tent');
    m.put(17, 11, 'well', { name: 'Kuyu', say: 'Kovayı çekiyorsun. Koyu, kokan bir çamur.' });
    m.box(20, 16, 'barrel', 'Fıçı', [['sise', 1], ['alkol', 1]]).put(14, 6, 'crate').put(15, 6, 'barrel').put(6, 13, 'cart');
    m.npcs.push({ id: 'nara', look: 'nara', n: 'Nara Ana', x: 17, y: 63, dlg: () => 'nara' }, { id: 'bekci', look: 'halk', n: 'Bekçi Ilgaz', x: 25, y: 63, dlg: () => 'bekci' });
    m.start = [16, 66];

    // ---- YOLDA: TOREN ----
    m.org(0, 0).put(39, 63, 'cart').put(37, 68, 'crate').put(41, 68, 'barrel').clear(39, 65, 4);
    m.npcs.push({ id: 'npc_toren', look: 'toren', n: 'Yaralı adam', x: 40, y: 64, if: () => !f.torenKatil && !S.fate.toren, dlg: () => 'toren_yol' });
    m.foes.push({ type: 'suskun', x: 44, y: 67, g: 'arabalik', hidden: () => !f.gorev }, { type: 'suskun', x: 43, y: 62, g: 'arabalik', hidden: () => !f.gorev });
    m.triggers.push({ x: 33, y: 60, w: 4, h: 12, if: () => f.gorev && !f.torenGordu, run: () => { f.torenGordu = 1; UI.dlg('toren_uzak'); } });
    m.onWin.arabalik = () => { if (!f.torenKatil) UI.dlg('toren_yol'); };

    // ---- AŞAĞI DERE ----
    m.org(16, 16).rect(3, 4, 22, 18, 'ash').zone(2, 2, 25, 24);
    m.room(4, 5, 7, 6, 'ash', '#3a332d', [[7, 10]], [], 'yanik').room(15, 4, 8, 7, 'ash', '#3a332d', [[18, 10]], [], 'yanik').room(4, 15, 6, 6, 'ash', '#3a332d', [[9, 17]], [], 'yanik');
    m.put(6, 7, 'beam').put(20, 6, 'beam').put(17, 8, 'beam').put(6, 18, 'beam').put(9, 8, 'bones').put(19, 8, 'bones').put(7, 17, 'bones');
    m.box(21, 9, 'crate', 'Yanmış sandık', [['hurda', 3], ['barut', 1]]).box(8, 6, 'locker', 'İsli dolap', [['alkol', 2], ['bez', 2]]);
    for (const [x, y] of [[19, 15], [21, 15], [23, 15], [19, 18], [21, 18], [23, 18], [20, 21], [22, 21]]) m.put(x, y, 'grave');
    m.put(21, 13, 'candle').put(12, 12, 'well').put(13, 22, 'palisade').put(18, 22, 'palisade').put(14, 7, 'cart');
    m.put(17, 16, 'sign', { name: 'Tahta levha', dlg: 'dere_levha' });
    m.npcs.push({ id: 'ruya', look: 'ruya', n: 'Mezarcı', x: 36, y: 32, dlg: () => 'ruya' });
    m.triggers.push({ x: 28, y: 34, w: 7, h: 6, if: () => member('toren') && !f.dereGeldi, run: () => { f.dereGeldi = 1; UI.dlg('toren_dere'); } });

    // ---- ORSA ----
    m.org(54, 10).rect(0, 16, 46, 3, 'road').rect(20, 2, 3, 30, 'road').rect(0, 15, 46, 1, 'concrete').rect(0, 19, 46, 1, 'concrete').zone(0, 2, 46, 30);
    m.lanes.push({ v: 0, c: 27, a: 54, b: 100 }, { v: 1, c: 75, a: 12, b: 50 });
    m.room(7, 5, 9, 10, 'tile', '#7f8f88', [[11, 14]], [[9, 14], [13, 14], [7, 9]], 'siva', '#5a6663');
    m.box(8, 6, 'shelf', 'İlaç rafı', [['bandaj', 2], ['alkol', 1]]).box(14, 6, 'shelf', 'Eczane dolabı', [['ilkyardim', 1]]).put(10, 9, 'table').put(11, 9, 'table').put(12, 6, 'shelf').box(14, 12, 'crate', 'Karton kutu', [['bez', 3]]);
    m.room(26, 4, 12, 11, 'tile', '#a08a63', [[31, 14]], [[28, 14], [29, 14], [34, 14], [35, 14]], 'tugla', '#5f5148');
    m.box(28, 7, 'shelf', 'Market rafı', [['konserve', 2]]).put(29, 7, 'shelf').put(30, 7, 'shelf').box(33, 7, 'shelf', 'Market rafı', [['konserve', 1], ['sise', 2]]).put(34, 7, 'shelf').put(28, 11, 'shelf').box(29, 11, 'shelf', 'Market rafı', [['alkol', 1], ['bez', 1]]).box(36, 5, 'locker', 'Depo dolabı', [['konserve', 2], ['ok', 4]]).put(33, 12, 'table').put(34, 12, 'table').put(27, 5, 'fridge');
    m.room(5, 21, 10, 9, 'wood', '#8a5a4a', [[10, 21]], [[7, 21], [12, 21], [14, 25]], 'tugla', '#6b4336');
    m.put(6, 28, 'bed', { name: 'Eski yatak' }).box(13, 28, 'locker', 'Gardırop', [['bez', 2], ['ceket', 1]]).put(10, 25, 'table').box(6, 23, 'crate', 'Mutfak dolabı', [['konserve', 1], ['bicak', 1]]).put(6, 22, 'stove').put(8, 22, 'fridge').put(8, 28, 'sofa').put(11, 28, 'books', { name: 'Kitaplık', note: 'kasaba' });
    m.room(27, 21, 13, 10, 'concrete', '#6b7682', [[33, 21]], [[29, 21], [37, 21]], 'beton', '#4c535a');
    for (let x = 28; x <= 38; x++) if (x !== 31) m.put(x, 25, 'wall', { c: '#6b7682', st: 'beton' });
    m.put(35, 23, 'table').put(36, 23, 'table').box(28, 23, 'locker', 'Evrak dolabı', [['hurda', 2]]);
    m.box(38, 29, 'locker', 'Silah dolabı', [['tabanca', 1], ['mermi', 8], ['yelek', 1]]).box(36, 29, 'locker', 'Amir dolabı', [['anahtar', 1], ['barut', 1]]).put(29, 29, 'table', { name: 'Telsiz masası', note: 'karakol' });
    m.put(3, 17, 'car').put(15, 16, 'car').put(27, 18, 'car').put(20, 8, 'car', { r: 1 }).put(38, 16, 'car').box(18, 19, 'crate', 'Terk edilmiş bavul', [['bez', 1], ['hurda', 1], ['konserve', 1]]);
    m.put(17, 15, 'lamp').put(24, 20, 'lamp').put(41, 15, 'lamp').put(17, 25, 'rubble').put(24, 6, 'rubble').put(25, 14, 'barrel').put(2, 14, 'pole').put(18, 14, 'pole').put(43, 14, 'pole');
    m.foes.push({ type: 'suskun', x: 78, y: 25, g: 'yol' }, { type: 'suskun', x: 80, y: 27, g: 'yol' }, { type: 'cigirtkan', x: 85, y: 16, g: 'market' }, { type: 'suskun', x: 89, y: 20, g: 'market' }, { type: 'suskun', x: 84, y: 33, g: 'karakol' }, { type: 'suskun', x: 87, y: 38, g: 'karakol' });
    m.foes.push({ type: 'jon', x: 66, y: 21, g: 'jon', passive: () => !f.jonSavas, hidden: () => !!f.jonBitti && !f.jonSavas, dlg: 'jon' });
    m.triggers.push({ x: 60, y: 24, w: 11, h: 4, if: () => member('mira') && !f.jonBitti && !f.jonGordu, run: () => { f.jonGordu = 1; UI.dlg('jon'); } });
    m.onWin.jon = () => { f.jonBitti = 1; UI.dlg('jon_son'); };

    // ---- SON OTOBÜS: MIRA ----
    m.org(0, 0).put(63, 51, 'bus', { name: 'Otobüs', loot: [['konserve', 1], ['bez', 2], ['sise', 1]] }).put(68, 56, 'car').box(60, 50, 'crate', 'Saçılmış bavullar', [['bez', 2], ['alkol', 1]]).put(69, 50, 'sign', { name: 'Yol levhası', say: 'Orsa kuzeyde. Köprü doğuda. Son Ocak batıda. Biri altına kazımış: "Hepsi aynı yere çıkıyor."' }).clear(64, 53, 3);
    m.npcs.push({ id: 'npc_mira', look: 'mira', n: 'Silahlı kadın', x: 65, y: 53, if: () => !f.miraBitti, dlg: () => 'mira_tanis' });
    m.triggers.push({ x: 57, y: 49, w: 14, h: 10, if: () => !f.miraBitti && !f.miraGordu, run: () => { f.miraGordu = 1; UI.dlg('mira_tanis'); } });

    // ---- YOLDA: KAMYONET, GÖÇMENLER ----
    m.put(49, 61, 'car', { name: 'Devrilmiş kamyonet', dlg: 'araba', once: 'arabaBitti' });
    m.npcs.push({ id: 'gocmen', look: 'gocmen', n: 'Göçmen kadın', x: 57, y: 80, if: () => !f.gocmenBitti, dlg: () => 'gocmen' }, { id: 'cocuk', look: 'cocuk', n: 'Çocuk', x: 58, y: 81, if: () => !f.gocmenBitti, dlg: () => 'gocmen' });

    // ---- YOLDA: KESH ----
    m.clear(89, 57, 4).put(92, 58, 'log').put(86, 56, 'car').put(94, 52, 'crate').put(90, 51, 'rubble');
    m.npcs.push({ id: 'npc_kesh', look: 'kesh', n: 'Bağlı çocuk', x: 91, y: 56, if: () => !f.keshBitti && !S.fate.kesh, dlg: () => 'kesh_yol' });
    const kp = () => !f.keshSavas; m.foes.push({ type: 'yagmaci', x: 90, y: 55, g: 'keshci', passive: kp, dlg: 'kesh_yol', hidden: () => !!f.keshBitti && !f.keshSavas }, { type: 'nisanci', x: 92, y: 55, g: 'keshci', passive: kp, dlg: 'kesh_yol', hidden: () => !!f.keshBitti && !f.keshSavas });
    m.triggers.push({ x: 82, y: 50, w: 5, h: 10, if: () => !f.keshBitti && !f.keshSavas && !f.keshGordu, run: () => { f.keshGordu = 1; UI.dlg('kesh_yol'); } });
    m.onWin.keshci = () => { f.yagmaciOldu = 1; UI.dlg('kesh_kurtuldu'); };

    // ---- ÇİFTLİK ----
    m.org(38, 84).rect(17, 19, 8, 2, 'dirt').rect(3, 14, 7, 11, 'field').rect(22, 22, 10, 6, 'field').zone(5, 3, 26, 26);
    m.room(7, 5, 9, 7, 'wood', '#a08a68', [[11, 11]], [[9, 11], [13, 11]], 'ahsap', '#6b4b38');
    m.box(8, 6, 'crate', 'Kiler', [['konserve', 2], ['sise', 1]]).put(14, 6, 'bed').put(11, 8, 'table').box(14, 9, 'locker', 'Dolap', [['bez', 2], ['barut', 1]]).put(8, 9, 'stove').put(10, 6, 'sofa');
    m.room(20, 8, 10, 10, 'dirt', '#8c4636', [], [], 'ahsap', '#4e3a30').put(24, 17, 'door', { id: 'ahirkapi', name: 'Ahır kapısı', dlg: 'edo' });
    if (f.ahirAcik) m.del(24, 17);
    m.box(28, 9, 'crate', 'Alet sandığı', [['hurda', 3], ['levye', 1]]).put(21, 9, 'barrel').put(22, 13, 'crate').put(27, 14, 'crate').box(21, 16, 'barrel', 'Fıçı', [['alkol', 1]]);
    for (let y = 14; y < 25; y++) if (y % 4) m.put(2, y, 'fence'); for (let x = 3; x < 10; x++) if (x % 3) m.put(x, 25, 'fence', { r: 1 });
    m.box(12, 22, 'car', 'Eski araba', [['hurda', 2], ['bez', 1]]).put(18, 13, 'well').put(13, 14, 'stump').put(5, 9, 'log');
    m.npcs.push({ id: 'edo', look: 'edo', n: 'Edo', x: 60, y: 103, if: () => !f.edoOlu, dlg: () => 'edo' });
    m.foes.push({ type: 'suskun', x: 61, y: 95, g: 'ahir', hidden: () => !f.ahirAcik }, { type: 'suskun', x: 64, y: 96, g: 'ahir', hidden: () => !f.ahirAcik });
    m.onWin.ahir = () => { f.ciftlikBitti = 1; UI.dlg(f.edoOlu ? 'edo_son_olu' : 'edo_son'); };

    // ---- KORUCU KULÜBESİ ----
    m.org(82, 78).zone(1, 1, 14, 12).room(4, 2, 7, 6, 'wood', '#6f5a42', [[7, 7]], [[5, 7], [9, 7]], 'ahsap', '#4b4a35');
    m.put(9, 3, 'bed').put(5, 3, 'stove').put(5, 5, 'table').box(9, 5, 'locker', 'Korucu dolabı', [['ok', 6], ['konserve', 1]]).put(7, 3, 'books', { name: 'Sula\'nın defterleri', note: 'sula' });
    m.put(4, 10, 'fire', { name: 'Kamp ateşi', act: 'rest' }).put(2, 10, 'log').put(12, 9, 'stump').put(13, 4, 'log').put(12, 11, 'bench', { name: 'Tezgâh', act: 'craft' });
    m.npcs.push({ id: 'sula', look: 'sula', n: 'Sula', x: 88, y: 82, dlg: () => 'sula' });
    m.triggers.push({ x: 82, y: 86, w: 14, h: 7, if: () => member('kesh') && !f.sulaGeldi, run: () => { f.sulaGeldi = 1; UI.dlg('kesh_sula'); } });

    // ---- VOSS'UN KÖPRÜSÜ ----
    m.org(88, 42).rect(20, 3, 13, 21, 'dirt').rect(14, 11, 20, 3, 'road').zone(14, 0, 21, 26);
    for (let y = 1; y < 25; y++) if (y < 11 || y > 13) m.put(20, y, y > 7 && y < 18 ? 'sandbag' : 'palisade');
    m.put(15, 10, 'car').put(14, 14, 'crate').put(17, 9, 'sandbag').put(17, 14, 'sandbag').put(18, 14, 'sandbag').put(16, 15, 'barrel');
    m.put(24, 8, 'fire').put(26, 6, 'tent').put(29, 4, 'tent').put(23, 5, 'tent').put(19, 15, 'lamp').put(31, 10, 'lamp');
    m.room(24, 16, 8, 7, 'wood', '#75604c', [[27, 16]], [[29, 16]], 'ahsap', '#4a3a32');
    m.box(25, 21, 'locker', 'Voss\'un dolabı', [['mermi', 8], ['konserve', 3]]).box(30, 21, 'crate', 'Yağma sandığı', [['pala', 1], ['ilkyardim', 1], ['barut', 1]]).put(28, 19, 'table', { name: 'Haraç defteri', note: 'voss' });
    const pas = () => !f.vossSavas;
    m.foes.push({ type: 'voss', x: 107, y: 54, g: 'voss', passive: pas, dlg: 'voss' }, { type: 'nisanci', x: 109, y: 52, g: 'voss', passive: pas, dlg: 'voss' }, { type: 'yagmaci', x: 106, y: 55, g: 'voss', passive: pas, dlg: 'voss' }, { type: 'nisanci', x: 109, y: 57, g: 'voss', passive: pas, dlg: 'voss' });
    m.triggers.push({ x: 102, y: 42, w: 21, h: 26, block: 1, if: () => !f.kontrolBitti && !f.vossSavas, run: () => UI.dlg('voss') });
    m.onWin.voss = () => { vossPeace(); UI.dlg('voss_son'); };

    // ---- SAZLIK ----
    m.org(0, 0); for (let y = 86; y < 110; y++) for (let x = 112; x < 142; x++) if (['dirt', 'ford'].includes(m.g[y][x]) && !m.o[y][x] && hash(x, y, 14) > (m.g[y][x] === 'ford' ? 0.86 : 0.45)) m.put(x, y, 'reed', { wet: 1 });
    m.clear(117, 100, 2).put(116, 101, 'boat', { name: 'Kayık', loot: [['molotof', 1], ['ok', 4], ['konserve', 1]] }).put(118, 94, 'bones').put(133, 100, 'bones');
    m.foes.push({ type: 'suskun', x: 119, y: 96, g: 'saz', sleep: 1 }, { type: 'suskun', x: 125, y: 98, g: 'saz2', sleep: 1 }, { type: 'cigirtkan', x: 133, y: 95, g: 'saz2', sleep: 1 });

    // ---- YAYIN KULESİ ----
    m.org(138, 4).rect(3, 3, 17, 15, 'concrete').zone(1, 1, 22, 20).put(8, 7, 'tower').put(4, 5, 'fence').put(4, 6, 'fence').put(4, 7, 'fence').put(4, 9, 'fence');
    m.room(12, 4, 8, 8, 'concrete', '#7a7468', [[14, 11]], [[17, 11]], 'beton', '#4a4d4c');
    m.put(17, 5, 'radio', { name: 'Yayın masası', dlg: 'kule_masa' }).put(18, 9, 'table', { name: 'Yayın defteri', note: 'kule' }).box(13, 5, 'locker', 'Teknisyen dolabı', [['hurda', 3], ['ilkyardim', 1], ['mermi', 6]]).put(8, 14, 'car').box(18, 14, 'crate', 'Kablo sandığı', [['hurda', 2], ['alkol', 1]]);
    m.foes.push({ type: 'suskun', x: 145, y: 17, g: 'kule' }, { type: 'suskun', x: 155, y: 19, g: 'kule' });
    const yk = () => !f.yankiSavas; m.foes.push({ type: 'yanki1', x: 152, y: 14, g: 'yanki', hidden: yk }, { type: 'yanki2', x: 154, y: 12, g: 'yanki', hidden: yk });
    m.onWin.yanki = () => { f.yankiBitti = 1; UI.dlg('kule_acik'); };

    // ---- POMPA İSTASYONU ----
    m.org(134, 30).rect(8, 28, 32, 6, 'concrete').rect(23, 28, 3, 8, 'road').zone(9, 3, 32, 32);
    const pc = '#5f7376';
    m.room(13, 5, 24, 23, 'concrete', pc, [[24, 27], [25, 27]], [[17, 27], [18, 27], [31, 27], [32, 27]], 'beton', '#46504f');
    for (let x = 14; x < 36; x++) if (x !== 24) m.put(x, 16, 'wall', { c: pc, st: 'beton' });
    m.put(24, 16, 'door', { id: 'salonkapi', name: 'Ana salon kapısı', dlg: 'kapi' }); if (f.salonAcik) m.del(24, 16);
    for (let y = 17; y < 23; y++) m.put(19, y, 'wall', { c: pc, st: 'beton' });
    for (let x = 14; x < 19; x++) if (x !== 16) m.put(x, 22, 'wall', { c: pc, st: 'beton' });
    m.put(15, 18, 'table', { name: 'Mühendis masası', note: 'istasyon' }).box(18, 18, 'locker', 'Mühendis dolabı', [['ilkyardim', 1], ['alkol', 1], ['sise', 1]]).put(15, 20, 'bed');
    m.put(23, 20, 'pipe').put(24, 20, 'pipe').put(25, 20, 'pipe').put(29, 18, 'tank').put(32, 18, 'tank').put(35, 24, 'crate').put(30, 23, 'crate').box(34, 26, 'locker', 'Güvenlik dolabı', [['mermi', 8], ['bandaj', 1]]).put(21, 24, 'barrel').box(14, 25, 'crate', 'Alet kutusu', [['hurda', 2], ['bez', 2]]);
    m.put(25, 10, 'core', { name: 'Çekirdek', dlg: 'cekirdek' });
    for (const [x, y] of [[21, 8], [29, 8], [17, 7], [33, 7]]) m.put(x, y, 'tank');
    m.put(22, 10, 'pipe').put(23, 10, 'pipe').put(27, 10, 'pipe').put(28, 10, 'pipe').put(20, 13, 'crate').put(30, 13, 'crate').box(15, 14, 'crate', 'Eski sandık', [['molotof', 1], ['mermi', 6]]).box(35, 14, 'crate', 'Eski sandık', [['bandaj', 2], ['ok', 5]]);
    m.put(22, 29, 'lamp').put(12, 31, 'car').put(33, 30, 'car').put(28, 30, 'crate');
    const kapali = () => !f.salonAcik;
    m.foes.push({ type: 'suskun', x: 156, y: 52, g: 'on1', sleep: 1 }, { type: 'suskun', x: 151, y: 55, g: 'on1', sleep: 1 }, { type: 'suskun', x: 165, y: 51, g: 'on2', sleep: 1 }, { type: 'cigirtkan', x: 168, y: 49, g: 'on2', sleep: 1 });
    m.foes.push({ type: 'suskun', x: 152, y: 40, g: 'salon', sleep: 1, hidden: kapali }, { type: 'suskun', x: 166, y: 40, g: 'salon', sleep: 1, hidden: kapali }, { type: 'koro', x: 159, y: 37, g: 'koro', passive: () => !f.finalSavas, hidden: kapali });

    // ---- KIRDA GEZENLER ----
    m.org(0, 0);
    m.foes.push({ type: 'suskun', x: 48, y: 44, g: 'kir1' }, { type: 'suskun', x: 76, y: 74, g: 'kir2' }, { type: 'cigirtkan', x: 78, y: 76, g: 'kir2' }, { type: 'suskun', x: 104, y: 84, g: 'kir3' }, { type: 'suskun', x: 148, y: 84, g: 'kir4' }, { type: 'suskun', x: 141, y: 44, g: 'kir5' });
    m.triggers.push({ x: 60, y: 66, w: 40, h: 14, if: () => S.party.length > 1 && !f.sesDuydu, run: () => { f.sesDuydu = 1; UI.dlg('ses'); } });
    for (const [x, y, n, L] of [[112, 24, 'Avcı sandığı', [['ok', 6], ['bicak', 1]]], [70, 112, 'Gömülü teneke', [['mermi', 6], ['barut', 1]]], [12, 46, 'Yıkık kümes', [['konserve', 2]]], [104, 112, 'Balıkçı sandığı', [['bandaj', 2], ['sise', 2]]], [176, 84, 'Düşmüş çanta', [['ilkyardim', 1], ['mermi', 5]]], [172, 16, 'Mühimmat kutusu', [['mermi', 10]]]]) m.clear(x, y, 1).box(x, y, 'crate', n, L);
    for (let i = 0; i < 9; i++) { const x = 49 + i * 7, y = Math.round([62, 58, 55, 50, 50, 49, 50, 51, 51][i]); if (!m.o[y][x] && m.g[y][x] === 'grass') m.put(x, y, 'pole'); }

    bolgeler(m, f); vadi(m, f); mahalleler(m, f); esyala(m);
    // ---- BİTKİ ÖRTÜSÜ ----
    for (const n of m.npcs) m.clear(n.x, n.y, 1); for (const n of m.foes) m.clear(n.x, n.y, 1);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (m.o[y][x]) continue; const r = hash(x, y, 50), d = den(x, y), g = m.g[y][x], edge = Math.min(x, y, W - 1 - x, H - 1 - y);
      if (edge < 1 && g !== 'water') { m.put(x, y, 'tree'); continue; }
      if (g !== 'grass') { if (g === 'dirt' && !m.keep[y * W + x] && r > 0.93) m.put(x, y, 'bush'); continue; }
      const k = m.keep[y * W + x], p = clamp((d - 0.42) * 1.5, 0.015, 0.42) + (edge < 5 ? 0.35 : 0);
      if (!k && r < p) m.put(x, y, 'tree'); else if (!k && r > 0.994) m.put(x, y, 'rock'); else if (!k && r > 0.988) m.put(x, y, r > 0.991 ? 'log' : 'stump'); else if (r > (k ? 0.95 : 0.9)) m.put(x, y, 'bush');
    }
    return m.join();
  },
};
const travelHours = (id) => { const h = G.hero(), p = WORLD[id].at; return Math.max(1, Math.round(Math.hypot(h.x - p[0], h.y - p[1]) / 14)); };
