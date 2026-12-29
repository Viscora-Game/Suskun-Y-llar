'use strict';
// Vadinin güneyi ve nehrin ötesi: on dört yeni bölge. maps.js'teki dünya kurulurken çağrılır.

Object.assign(WORLD, {
  gol: { n: 'Sis Gölü', r: [10, 128, 32, 30], at: [38, 146], t: 0, d: 'Üstünde sis hiç kalkmayan göl. Kıyısında yaşlı bir balıkçı.' },
  pazar: { n: 'Karavan Pazarı', r: [46, 130, 40, 32], at: [60, 131], safe: 1, t: 0, d: 'Vadinin ortak pazarı. Silahlar kapıda susar, pullar konuşur.' },
  maden: { n: 'Karadamar Madeni', r: [88, 136, 26, 28], at: [90, 150], t: 1, d: 'Sessizlik gecesi içeride kalan vardiya hiç çıkmadı.' },
  kereste: { n: 'Kereste Kampı', r: [12, 174, 38, 34], at: [48, 178], t: 1, d: 'Kızıl Bez burada. Ormanı kesiyor, yolları kesiyorlar.' },
  cam: { n: 'Cam Bahçe', r: [58, 174, 40, 32], at: [76, 175], safe: 1, t: 1, d: 'Sağlam kalmış seralar. Kırk kişi cam altında yemek yetiştiriyor.' },
  rihtim: { n: 'Nehir Rıhtımı', r: [102, 180, 18, 22], at: [103, 191], safe: 1, t: 1, d: 'Kaptan Sefa ve batmamakta direnen teknesi.' },
  sanayi: { n: 'Sanayi Bölgesi', r: [150, 118, 46, 36], at: [152, 137], t: 2, d: 'Silolar, dökümhane, konteynerler. Makineler sustu, uğultu susmadı.' },
  araclar: { n: 'Araç Mezarlığı', r: [152, 178, 46, 28], at: [152, 191], t: 1, d: 'Sessizlik gecesi kaçmaya çalışanların kuyruğu. Kuyruk hiç ilerlemedi.' },
  gar: { n: 'Yedinci Gar', r: [198, 58, 50, 34], at: [200, 76], safe: 1, t: 2, d: 'Raylıların kalesi. Lokomotif elli yıldır kalkışa hazır.' },
  taskoy: { n: 'Taş Köy', r: [196, 12, 36, 32], at: [214, 41], t: 2, d: 'Haritalarda adı silinmiş köy. Kapılar içeriden kilitli.' },
  hastane: { n: 'Vareth Hastanesi', r: [204, 128, 40, 34], at: [222, 129], t: 3, d: 'Koridorlarda hâlâ anons yapılıyor. Hep aynı isim.' },
  kisla: { n: 'Sınır Kışlası', r: [260, 18, 44, 38], at: [282, 57], t: 3, d: 'Dikenli tel, projektör ve elli yıllık bir emir.' },
  tapinak: { n: 'Dinleyenler Tapınağı', r: [272, 86, 34, 30], at: [274, 101], t: 2, d: 'Suskunların arasında yürüyen insanlar. Bağırmak yasak.' },
  gozlem: { n: 'Gözlemevi', r: [268, 168, 38, 36], at: [270, 187], t: 3, d: 'Sayı dizisinin işaret ettiği yer. Kubbesi her gece dönüyor.' },
});

// Uğultu Kökü çıkabilecek noktalar: [x, y, kademe]
const KOKLER = [[70, 30, 0], [48, 74, 0], [76, 100, 0], [24, 90, 0], [100, 34, 0], [104, 128, 1], [40, 166, 1], [84, 212, 1], [140, 116, 1], [176, 104, 2], [144, 168, 1], [190, 164, 2], [244, 112, 2], [206, 50, 2], [252, 34, 3], [250, 146, 3], [260, 206, 3], [306, 140, 3], [176, 24, 2], [240, 204, 2]];
const KOK_AKTIF = 6;

Object.assign(GameMap.prototype, {
  foe(type, x, y, g, e = {}) { this.foes.push({ type, x: x + this.at[0], y: y + this.at[1], g, ...e }); return this; },
  kap(x, y, t, name, tab, n = 2, tier = 0, sans = 24) { return this.put(x, y, t, { name, lt: [tab, n, tier, sans] }); },
  halk(x, y, look, n, say, e = {}) { this.npcs.push({ id: 'h' + this.npcs.length, look, n, x: x + this.at[0], y: y + this.at[1], dlg: () => null, say, ...e }); return this; },
  kisi(id, x, y, n, dlg, cond) { this.npcs.push({ id: 'k_' + id, look: id, n, x: x + this.at[0], y: y + this.at[1], if: cond, dlg: () => dlg || id }); return this; },
  cit(x0, y0, x1, y1, t = 'tel', gaps = []) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) if ((x === x0 || x === x1 || y === y0 || y === y1) && !gaps.some(g => g[0] === x && g[1] === y)) this.put(x, y, t); return this; },
  sira(t, L, e = {}) { for (const [x, y, q] of L) this.put(x, y, t, { ...e, ...q }); return this; },
});

function bolgeler(m, f) {
  const yok = () => 1, once = (x, y, w, h, key, run, cond = yok) => m.triggers.push({ x: x + m.at[0], y: y + m.at[1], w, h, if: () => !f[key] && cond(), run: () => { f[key] = 1; run(); } });
  m.org(0, 0);
  // ---- Yollar, raylar, su ----
  m.path([[24, 134], [18, 141], [24, 148], [31, 142], [25, 137]], 6.2, 'dirt', 1).path([[24, 136], [19, 141], [24, 146], [29, 142], [25, 138]], 4.8, 'water', 0.8);
  m.path([[54, 103], [55, 118], [62, 131], [64, 146]], 1.2, 'dirt', 0.6); m.path([[56, 148], [44, 148], [37, 146]], 1, 'dirt', 0.5);
  m.path([[66, 156], [70, 168], [76, 180]], 1.2, 'dirt', 0.6); m.path([[60, 156], [54, 170], [46, 180], [36, 186]], 1.1, 'dirt', 0.6);
  m.path([[82, 146], [90, 150], [104, 156], [112, 156]], 1.1, 'dirt', 0.6); m.path([[136, 156], [144, 148], [150, 138], [164, 137]], 1.3, 'dirt', 0.6); m.path([[108, 156], [140, 156]], 1.9, 'ford', 0.4, ['water', 'dirt', 'grass']);
  m.path([[94, 190], [104, 191]], 1.1, 'dirt', 0.4); m.path([[136, 191], [152, 191], [198, 191]], 2, 'road'); m.path([[198, 191], [232, 190], [270, 187]], 1.3, 'road');
  m.path([[158, 63], [178, 68], [198, 76], [222, 76]], 1.6, 'road'); m.path([[222, 76], [248, 78], [264, 72], [282, 60], [282, 52]], 1.6, 'road'); m.path([[250, 80], [262, 92], [276, 101]], 1.1, 'dirt', 0.6);
  m.path([[222, 90], [221, 110], [222, 134]], 1.6, 'road'); m.path([[196, 138], [210, 145]], 1.4, 'road'); m.path([[172, 152], [172, 180]], 1.4, 'road'); m.path([[214, 62], [214, 40]], 1.2, 'dirt', 0.6); m.path([[290, 114], [292, 140], [288, 170]], 1, 'dirt', 0.6);
  for (const x of [232, 238]) for (let y = 0; y < 128; y++) for (const i of [0, 1]) { m.g[y][x + i] = 'ray'; m.keep[y * m.w + x + i] = 1; if (m.o[y][x + i]) m.o[y][x + i] = null; }
  for (let y = 76; y < 80; y++) for (const x of [232, 233, 238, 239]) m.g[y][x] = 'road';

  // ---- SİS GÖLÜ ----
  m.org(10, 128).zone(20, 12, 11, 14).room(23, 11, 6, 5, 'wood', '#6f6a5a', [[25, 15]], [[23, 13]], 'ahsap', '#47524c').put(27, 12, 'bed').box(24, 12, 'crate', 'Balık sandığı', [['et', 3], ['sise', 1]]);
  m.put(22, 18, 'boat', { name: 'Eski kayık', say: 'Dibinde bir avuç su ve bir çocuk ayakkabısı.' }).put(26, 19, 'fire', { name: 'Balıkçı ateşi', act: 'rest' }).put(28, 20, 'log').put(23, 22, 'odun').put(29, 17, 'bench', { name: 'Tezgâh', act: 'craft' });
  m.kisi('umar', 25, 21, 'Umar', 'umar'); m.kap(5, 4, 'crate', 'Batık sandık', 'orman', 3, 1, 60).foe('suskun', 4, 25, 'golkiyi', { re: 4 }).foe('suskun', 6, 26, 'golkiyi', { re: 4 });
  // ---- KARAVAN PAZARI ----
  m.org(46, 130).rect(5, 5, 30, 22, 'dirt').zone(3, 0, 34, 31).cit(4, 4, 35, 27, 'fence', [[13, 4], [14, 4], [15, 4], [16, 4], [17, 4], [4, 17], [4, 18], [4, 19], [35, 15], [35, 16], [35, 17], [13, 27], [14, 27], [15, 27], [19, 27], [20, 27], [21, 27]]);
  m.put(6, 6, 'karavan', { v: 0 }).put(26, 6, 'karavan', { v: 2 }).put(30, 20, 'karavan', { v: 1, r: 1 }).put(6, 22, 'karavan', { v: 3 }).put(22, 23, 'kamyonet', { v: 1 }).put(31, 11, 'tent').put(7, 13, 'tent').put(28, 24, 'odun');
  m.sira('sergi', [[12, 9, { v: 0 }], [16, 9, { v: 1 }], [21, 9, { v: 2 }], [12, 20, { v: 3 }], [24, 18, { v: 0 }]]).put(18, 14, 'fire', { name: 'Pazar ateşi', act: 'rest' }).put(16, 16, 'log').put(21, 13, 'bench', { name: 'Tezgâh', act: 'craft' }).put(9, 17, 'can', { name: 'Pazar çanı', say: 'Çanın dili sökülmüş. Kimse çalmak istemiyor.' });
  m.put(26, 13, 'sign', { name: 'İş panosu', pano: 'pazar' }).put(29, 15, 'jenerator').put(13, 12, 'lamp').put(24, 16, 'lamp').put(10, 24, 'barrel').put(11, 24, 'crate').put(33, 8, 'barrel').put(28, 11, 'demirci', { name: 'Demirhane', forge: 1 });
  m.kisi('hazar', 18, 11, 'Hazar').kisi('perla', 13, 10, 'Perla').kisi('sabo', 22, 10, 'Sabo').kisi('bren', 27, 12, 'Bren', 'bren', () => !member('bren') && !bekleyen('bren') && !S.fate.bren).kisi('lir', 19, 16, 'Lir');
  m.halk(14, 21, 'pazarci', 'Pazarcı', ['Dokunursan alırsın.', 'Batıdan mal gelmez oldu. Kızıl Bez yolu kesiyor.', 'Gar\'ın pulu Gar\'da geçer derler. Pul puldur.']).halk(25, 20, 'gocmen', 'Göçmen', ['Doğudan yürüdük. Hastanenin önünden geçmeyin.', 'Çocuklar uyurken konuşmuyoruz. Alışkanlık.']).halk(15, 5, 'pazarci', 'Kapıdaki adam', ['Silahın kınında kalsın.', 'Geceleri kapı kapanır. Bağırsan da açılmaz.']);
  // ---- KARADAMAR MADENİ ----
  m.org(88, 136).rect(4, 6, 18, 18, 'dirt').zone(1, 3, 24, 23).put(8, 4, 'portal', { name: 'Maden ağzı', dlg: 'maden_agzi' }).room(17, 8, 6, 5, 'wood', '#6a5a48', [[17, 10]], [], 'ahsap', '#46382e').kap(21, 9, 'locker', 'Vardiya dolabı', 'sanayi', 3, 1).put(20, 11, 'table', { name: 'Vardiya defteri', note: 'maden' });
  m.sira('cart', [[13, 10], [6, 13]]).sira('rock', [[4, 9], [15, 7], [22, 17], [5, 20]]).put(18, 17, 'tomruk').put(7, 18, 'lamp').kap(12, 19, 'crate', 'Barut sandığı', 'sanayi', 2, 1, 50).put(15, 21, 'jenerator').put(20, 21, 'rubble');
  m.kisi('dova', 9, 15, 'Dova', 'dova', () => f.madenAcik && !f.dovaGitti); m.foe('suskun', 11, 13, 'maden', { t: 1 }).foe('kosucu', 14, 15, 'maden', { t: 1 }).foe('suskun', 6, 16, 'maden', { t: 1, sleep: 1 });
  for (const [x, y, t] of [[9, 8, 'dev'], [11, 8, 'suskun'], [10, 9, 'tukuren']]) m.foe(t, x, y, 'madenic', { t: 1, hidden: () => !f.madenPatla }); m.onWin.madenic = () => { f.madenAcik = 1; G.refresh(); UI.dlg('dova_ilk'); };
  // ---- KERESTE KAMPI: KIZIL BEZ ----
  m.org(12, 174).rect(5, 5, 26, 24, 'dirt').zone(3, 3, 34, 28).cit(4, 4, 31, 29, 'palisade', [[31, 11], [31, 12], [31, 13], [14, 29], [15, 29]]).put(27, 7, 'tomruk', { r: 1 }).put(24, 7, 'tomruk', { r: 1 }).put(20, 7, 'tomruk', { r: 1 });
  m.room(7, 7, 9, 7, 'wood', '#6b4a34', [[11, 13]], [[9, 13], [13, 13]], 'ahsap', '#5b2f28').put(9, 9, 'table').kap(8, 8, 'locker', 'Rakka\'nın dolabı', 'asker', 3, 2, 70).put(14, 8, 'bed').kap(14, 11, 'crate', 'Yol kesme payı', 'ev', 3, 1).put(12, 8, 'books', { name: 'Rakka\'nın listesi', note: 'rakka' });
  m.put(18, 17, 'fire', { name: 'Kamp ateşi' }).sira('tent', [[8, 18], [12, 22], [22, 24], [26, 20]]).sira('odun', [[22, 13], [22, 15]]).put(27, 15, 'traktor', { r: 1 }).put(16, 19, 'log').put(20, 19, 'stump').kap(28, 26, 'barrel', 'Fıçı', 'orman', 2, 1).put(9, 25, 'bench', { name: 'Tezgâh', act: 'craft' });
  { const p = () => !f.kizilSavas, h = () => !!f.kizilGitti, e = { passive: p, hidden: h, dlg: 'rakka', t: 1 }; m.foe('rakka', 13, 16, 'kizil', e).foe('kizil', 16, 14, 'kizil', e).foe('kizil', 20, 16, 'kizil', e).foe('kizilok', 24, 18, 'kizil', e).foe('kizilok', 10, 20, 'kizil', e); m.onWin.kizil = () => { f.kizilBitti = 1; itibar('cam', 20); itibar('pazar', 15); UI.dlg('kizil_son'); }; }
  m.triggers.push({ x: 40, y: 182, w: 6, h: 9, block: 1, if: () => !f.kizilIzin && !f.kizilSavas && !f.kizilBitti && !f.kizilGitti, run: () => UI.dlg('kizil_kapi') });
  // ---- CAM BAHÇE ----
  m.org(58, 174).rect(6, 6, 28, 20, 'dirt').zone(2, 1, 37, 30); m.room(6, 7, 11, 8, 'field', '#8a9a90', [[11, 14]], [], 'cam', '#7d9c98').room(20, 7, 11, 8, 'field', '#8a9a90', [[25, 14]], [], 'cam', '#7d9c98').room(6, 19, 9, 7, 'wood', '#8d8468', [[14, 22]], [[9, 19], [11, 19]], 'ahsap', '#5a6a46');
  for (let x = 8; x < 16; x += 2) for (const y of [9, 11]) m.put(x, y, 'saksi'); for (let x = 22; x < 30; x += 2) for (const y of [9, 11]) m.put(x, y, 'saksi');
  m.put(18, 17, 'well', { name: 'Kuyu', say: 'Berrak. Son Ocak\'ın yarısı bunun için ağlardı.' }).put(20, 21, 'fire', { name: 'Ocak başı', act: 'rest' }).put(22, 20, 'log').put(24, 23, 'bench', { name: 'Tezgâh', act: 'craft' }).put(27, 20, 'sergi', { v: 1 }).put(17, 20, 'sign', { name: 'İş panosu', pano: 'cam' }).put(30, 23, 'traktor').put(12, 24, 'bed').put(7, 24, 'bed').put(7, 20, 'books', { name: 'Tohum defteri', note: 'tohum' }).kap(9, 24, 'crate', 'Ortak kiler', 'ev', 2, 0, 0);
  m.kisi('eyla', 17, 23, 'Eyla').kisi('yasna', 29, 17, 'Yasna', 'yasna', () => !member('yasna') && !bekleyen('yasna') && !S.fate.yasna).halk(28, 21, 'bahceci', 'Bahçıvan', ['Domates konuşmaz. O yüzden burada kaldım.', 'Cam çatlarsa hepimiz duyarız.', 'Hastanedeki serum olmazsa çocuklar kışı çıkaramaz.']).halk(12, 16, 'bahceci', 'Su taşıyan', ['Kızıl Bez hortumu kesti. Yine.', 'Sebze al, bozulmadan.']);
  // ---- NEHİR RIHTIMI ----
  m.org(102, 180).zone(0, 2, 18, 20).rect(12, 9, 9, 3, 'wood').rect(4, 6, 9, 9, 'dirt').room(4, 3, 6, 5, 'wood', '#5f6e72', [[7, 7]], [[5, 7]], 'ahsap', '#3e4c54').put(5, 4, 'bed').box(8, 4, 'locker', 'Halat dolabı', [['bez', 3], ['hurda', 2]]).sira('barrel', [[12, 13], [13, 14]]).put(11, 13, 'crate').put(9, 13, 'fire', { name: 'Rıhtım ateşi', act: 'rest' }).put(14, 7, 'lamp');
  m.kisi('sefa', 14, 10, 'Kaptan Sefa', 'sefa');
  // ---- SANAYİ BÖLGESİ ----
  m.org(150, 118).rect(2, 16, 44, 6, 'road').rect(6, 4, 34, 12, 'concrete').rect(6, 22, 34, 11, 'concrete').zone(1, 2, 45, 33); m.lanes.push({ v: 0, c: 137, a: 152, b: 196 });
  m.sira('silo', [[8, 5], [13, 5], [18, 5]]).room(24, 3, 15, 12, 'concrete', '#7a4f42', [[31, 14], [32, 14]], [[27, 14], [36, 14], [24, 8]], 'tugla', '#4a3f3a').put(27, 5, 'tank').put(30, 5, 'tank').put(34, 6, 'kazan').put(36, 9, 'pipe').put(27, 10, 'table', { name: 'Vardiya masası', note: 'fabrika' }).kap(37, 5, 'locker', 'Usta dolabı', 'sanayi', 4, 2, 60).put(28, 7, 'crate', { name: 'Örs sandığı', loot: [['ors', 1], ['hurda', 3]] });
  m.sira('konteyner', [[7, 24, { v: 0 }], [7, 28, { v: 1 }], [15, 25, { v: 2 }], [30, 30, { v: 3 }]]).put(23, 24, 'kamyon').put(33, 25, 'jenerator', { name: 'Dinamo yatağı', loot: [['dinamo', 1]] }).kap(38, 28, 'crate', 'Yedek parça', 'sanayi', 4, 2, 40).kap(14, 30, 'crate', 'Nakliye sandığı', 'sanayi', 3, 2, 40).put(22, 28, 'barrel').put(23, 29, 'barrel').put(10, 18, 'car').put(36, 18, 'kamyonet').put(20, 20, 'rubble').cit(6, 22, 40, 33, 'tel', [[20, 22], [21, 22], [22, 22], [27, 22], [28, 22], [20, 33], [21, 33], [22, 33], [23, 33]]).put(17, 12, 'sign', { name: 'Silo kapağı', dlg: 'silo' });
  m.foe('suskun', 12, 13, 'silo', { t: 2 }).foe('tukuren', 15, 13, 'silo', { t: 2 }).foe('dev', 31, 9, 'dokum', { t: 2 }).foe('suskun', 34, 11, 'dokum', { t: 2 }).foe('kosucu', 26, 11, 'dokum', { t: 2 }).foe('cigirtkan', 25, 28, 'konteyner', { t: 2, sleep: 1 }).foe('kosucu', 18, 29, 'konteyner', { t: 2, sleep: 1 }).foe('kosucu', 28, 27, 'konteyner', { t: 2, sleep: 1 });
  // ---- ARAÇ MEZARLIĞI ----
  m.org(152, 178).zone(0, 2, 46, 25); m.sira('car', [[4, 11], [9, 14], [15, 11], [22, 14], [28, 11], [34, 14], [39, 11]]).sira('car', [[12, 17], [31, 18]], { r: 1 }).put(18, 17, 'bus', { v: 1, name: 'Tahliye otobüsü', note: 'tahliye' }).put(26, 7, 'kamyon', { v: 2 }).put(8, 6, 'kamyonet').put(37, 6, 'karavan').put(14, 6, 'jip').put(5, 19, 'traktor').put(36, 19, 'kamyonet', { r: 1 });
  m.kap(7, 9, 'crate', 'Bagaj', 'ev', 3, 1, 30).kap(21, 10, 'crate', 'Dağılmış bavul', 'ev', 3, 1, 30).kap(33, 9, 'crate', 'Polis çantası', 'asker', 3, 2, 60).kap(40, 16, 'barrel', 'Bidon', 'sanayi', 2, 1).put(25, 20, 'bones').put(16, 9, 'bones').put(27, 21, 'cart', { name: 'Mühürlü sandıklar', dlg: 'kervan' });
  m.foe('suskun', 11, 12, 'arac1', { t: 1, sleep: 1, re: 4 }).foe('suskun', 14, 15, 'arac1', { t: 1, sleep: 1, re: 4 }).foe('kosucu', 30, 14, 'arac2', { t: 1, re: 4 }).foe('suskun', 27, 16, 'arac2', { t: 1, re: 4 }).foe('cigirtkan', 38, 14, 'arac3', { t: 1, sleep: 1, re: 4 });
  // ---- YEDİNCİ GAR ----
  m.org(198, 58).rect(4, 6, 42, 24, 'concrete').rect(2, 16, 46, 5, 'road').zone(0, 2, 50, 32); for (let y = 2; y < 34; y++) for (const x of [34, 35, 40, 41]) if (y < 16 || y > 20) m.g[y + 58][x + 198] = 'ray';
  m.room(8, 5, 16, 10, 'tile', '#6f7a8a', [[15, 14], [16, 14]], [[10, 14], [12, 14], [19, 14], [21, 14]], 'tugla', '#3f4e66').sira('pew', [[11, 9], [11, 11], [19, 9]]).put(21, 7, 'table').kap(22, 6, 'locker', 'Şef dolabı', 'asker', 2, 2, 40).put(9, 6, 'books', { name: 'Sefer çizelgesi', note: 'sefer' }).put(22, 11, 'locker', { name: 'Kilitli evrak dolabı', dlg: 'gar_dolap' });
  m.put(34, 3, 'lokomotif', { r: 1, name: 'Yedi Numara', dlg: 'lokomotif' }).put(40, 5, 'vagon', { r: 1, v: 1 }).put(40, 22, 'vagon', { r: 1, v: 2 }).put(34, 23, 'vagon', { r: 1, v: 3 }).room(8, 23, 9, 8, 'concrete', '#6b7682', [[12, 23]], [[10, 23]], 'beton', '#4c535a'); for (let y = 24; y < 30; y++) m.put(13, y, y === 27 ? 'bariyer' : 'tel');
  m.put(24, 26, 'fire', { name: 'Peron ateşi', act: 'rest' }).put(22, 27, 'bench', { name: 'Tezgâh', act: 'craft' }).put(26, 24, 'demirci', { name: 'Demirhane', forge: 1 }).put(20, 24, 'sergi', { v: 1 }).put(6, 14, 'sign', { name: 'İş panosu', pano: 'gar' }).sira('lamp', [[5, 12], [27, 12], [28, 22]]).sira('sandbag', [[2, 14], [2, 15], [2, 21], [2, 22]]).put(30, 26, 'odun').put(28, 8, 'konteyner', { r: 1, v: 1 }).put(4, 26, 'jip').put(15, 28, 'table');
  m.kisi('mavra', 20, 8, 'Şef Mavra', 'mavra').kisi('tolm', 32, 13, 'Tolm', 'tolm').kisi('dorn', 11, 28, 'Dorn', 'dorn', () => !member('dorn') && !bekleyen('dorn') && !S.fate.dorn && !f.dornSatildi);
  m.halk(4, 18, 'raybekci', 'Gar nöbetçisi', ['Bilet yok, yolcu yok, tren var. Bu da bir şey.', 'Kışla\'dan biriysen dön geri.', 'Peronda koşmak yasak. Elli yıldır.']).halk(21, 25, 'perla', 'Gar satıcısı', null, { dlg: () => 'gar_satici' }).halk(27, 19, 'raybekci', 'Makasçı', ['Rayları her sabah yağlarız. Paslanan umuttur.', 'Kuzeye giden ray Taş Köy\'ün üstünden geçer. Kimse gitmez.']);
  // ---- TAŞ KÖY ----
  m.org(196, 12).rect(4, 6, 28, 20, 'dirt').zone(2, 2, 32, 28); m.room(5, 5, 8, 7, 'wood', '#7a7a72', [[9, 11]], [[7, 11]], 'tugla', '#4b4a4c').room(20, 5, 9, 7, 'wood', '#82806f', [[24, 11]], [[22, 11], [27, 11]], 'tugla', '#554a44').room(6, 18, 8, 7, 'tile', '#8a8478', [[13, 21]], [[10, 18]], 'siva', '#5d5a55').room(22, 18, 7, 7, 'ash', '#3a332d', [[22, 21]], [], 'yanik');
  m.put(17, 14, 'heykel', { name: 'Yüzü kazınmış heykel', note: 'taskoy' }).put(16, 19, 'well').kap(6, 6, 'locker', 'Kilitli dolap', 'ev', 4, 2, 50).kap(28, 6, 'crate', 'Tavan arası sandığı', 'ev', 3, 2, 80).kap(7, 23, 'shelf', 'Köy dispanseri', 'hastane', 3, 2, 20).put(26, 9, 'bed').put(11, 6, 'bed').put(8, 9, 'table').sira('duvarcik', [[3, 14], [4, 14], [5, 14], [6, 14], [7, 14], [24, 14], [25, 14], [26, 14], [27, 14], [28, 14]]).sira('grave', [[29, 24], [31, 24], [29, 27], [31, 27]]).put(18, 24, 'candle');
  m.foe('dev', 17, 17, 'taskoy1', { t: 2 }).foe('suskun', 13, 15, 'taskoy1', { t: 2 }).foe('kosucu', 24, 8, 'taskoy2', { t: 2, sleep: 1 }).foe('kosucu', 26, 8, 'taskoy2', { t: 2, sleep: 1 }).foe('tukuren', 10, 21, 'taskoy3', { t: 2, sleep: 1 }).foe('suskun', 11, 23, 'taskoy3', { t: 2, sleep: 1 });
  // ---- HASTANE ----
  m.org(204, 128).rect(4, 4, 32, 28, 'concrete').zone(1, 1, 38, 32).room(6, 7, 28, 20, 'tile', '#a3aaa4', [[18, 7], [19, 7], [33, 17]], [[10, 7], [13, 7], [24, 7], [28, 7]], 'beton', '#59625f'); const hw = { c: '#a3aaa4', st: 'beton' };
  for (let x = 7; x < 33; x++) if (![11, 18, 19, 27].includes(x)) { m.put(x, 14, 'wall', hw); if (x !== 22) m.put(x, 20, 'wall', hw); } for (const [x, a, b] of [[15, 8, 14], [23, 8, 14], [16, 21, 26], [26, 21, 26]]) for (let y = a; y < b; y++) m.put(x, y, 'wall', hw); m.del(16, 23).del(26, 23).del(11, 20).del(27, 20);
  m.sira('bed', [[8, 9], [8, 11], [12, 9], [25, 9], [28, 9], [31, 9], [28, 23], [31, 23]]).kap(14, 12, 'shelf', 'İlaç dolabı', 'hastane', 4, 3, 20).kap(31, 12, 'locker', 'Doktor dolabı', 'hastane', 3, 3, 40).kap(8, 25, 'locker', 'Morg dolabı', 'ev', 3, 3, 90).put(29, 21, 'fridge', { name: 'Buzluk', loot: [['ilac', 1], ['ilkyardim', 1]] }).put(20, 10, 'table', { name: 'Danışma', note: 'hastane' }).put(9, 5, 'kamyonet', { v: 2 }).put(30, 4, 'car', { v: 7 }).put(14, 4, 'lamp').put(24, 4, 'lamp').put(12, 17, 'pew').put(26, 17, 'pew').put(8, 22, 'altar').kap(20, 25, 'crate', 'Yedek malzeme', 'hastane', 3, 3, 60);
  m.foe('suskun', 17, 11, 'hast1', { t: 3, sleep: 1 }).foe('tukuren', 21, 12, 'hast1', { t: 3, sleep: 1 }).foe('kosucu', 10, 12, 'hast2', { t: 3, sleep: 1 }).foe('kosucu', 27, 11, 'hast3', { t: 3 }).foe('cigirtkan', 29, 12, 'hast3', { t: 3 }).foe('ana', 21, 23, 'ana', { t: 1, sleep: 1 }).foe('suskun', 13, 23, 'ana', { t: 2, sleep: 1 }); m.onWin.ana = () => { f.anaOldu = 1; UI.dlg('ana_son'); };
  // ---- SINIR KIŞLASI ----
  m.org(260, 18).rect(4, 4, 36, 32, 'dirt').rect(20, 14, 5, 24, 'road').zone(1, 1, 42, 38).cit(3, 3, 40, 36, 'tel', [[21, 36], [22, 36], [23, 36], [3, 20], [3, 21]]);
  m.room(8, 6, 16, 8, 'wood', '#6d7158', [[16, 13]], [[10, 13], [13, 13], [20, 13]], 'beton', '#4a4f3a').room(28, 6, 9, 9, 'concrete', '#767a62', [[28, 11]], [[32, 14]], 'beton', '#454a38').room(7, 18, 11, 7, 'wood', '#70735a', [[17, 21]], [[10, 18], [13, 18]], 'ahsap', '#434736');
  m.put(21, 8, 'table', { name: 'Harekât masası', note: 'emir' }).put(20, 7, 'radio').put(22, 10, 'locker', { name: 'Komuta kasası', dlg: 'kisla_kasa' }).put(10, 8, 'bed').kap(34, 7, 'locker', 'Cephanelik', 'asker', 5, 3, 100).kap(30, 7, 'crate', 'Mühimmat sandığı', 'asker', 4, 3, 60).kap(35, 12, 'crate', 'Tayın sandığı', 'asker', 3, 2, 0).sira('bed', [[8, 20], [10, 20], [12, 20], [14, 20], [8, 23], [10, 23]]).kap(15, 23, 'locker', 'Asker dolabı', 'asker', 2, 2, 50);
  m.sira('jip', [[29, 18], [33, 18]]).put(28, 24, 'kamyon').put(36, 30, 'jenerator', { name: 'Projektör jeneratörü', dlg: 'kisla_jen' }).sira('sandbag', [[18, 33], [19, 33], [25, 33], [26, 33], [18, 32], [26, 32]]).sira('lamp', [[19, 30], [26, 28], [6, 15]]).put(13, 29, 'fire').put(11, 31, 'tent').put(8, 29, 'tent').put(16, 30, 'log');
  { const p = () => !f.kislaSavas, e = { passive: p, hidden: () => !!f.kislaBos, dlg: 'karst', t: 2 }; m.foe('karst', 18, 11, 'kislac', e).foe('asker', 15, 9, 'kislac', e).foe('asker', 21, 31, 'kisla', { ...e, dlg: 'kisla_kapi' }).foe('keskinci', 24, 30, 'kisla', { ...e, dlg: 'kisla_kapi' }).foe('asker', 14, 27, 'kisla', { ...e, dlg: 'kisla_kapi' }).foe('asker', 31, 22, 'kisla2', { ...e, dlg: 'kisla_kapi' }).foe('keskinci', 27, 11, 'kisla2', { ...e, dlg: 'kisla_kapi' }); m.onWin.kislac = () => { f.kislaBitti = 1; UI.dlg('karst_son'); }; }
  m.triggers.push({ x: 278, y: 47, w: 9, h: 5, block: 1, if: () => !f.kislaIzin && !f.kislaSavas && !f.kislaBos && !(G.sneak && f.kislaKaranlik), run: () => UI.dlg('kisla_kapi') }, { x: 264, y: 22, w: 36, h: 24, if: () => !f.kislaIzin && !f.kislaSavas && !f.kislaBos && !G.sneak && !f.kislaGoruldu, run: () => { f.kislaGoruldu = 1; UI.dlg('kisla_yakala'); } });
  // ---- DİNLEYENLER TAPINAĞI ----
  m.org(272, 86).rect(3, 4, 28, 22, 'grass').rect(12, 5, 10, 20, 'tile').zone(1, 1, 32, 28).room(11, 4, 12, 13, 'carpet', '#8c8698', [[16, 16], [17, 16]], [[13, 16], [20, 16]], 'siva', '#5e5670').put(16, 7, 'altar', { name: 'Sessiz sunak', dlg: 'sunak' }).put(14, 6, 'candle').put(19, 6, 'candle').sira('pew', [[13, 10], [13, 12], [19, 10], [19, 12]]);
  m.sira('tent', [[5, 8], [5, 13], [27, 8], [27, 13]]).put(16, 20, 'heykel', { name: 'Ağzı kapalı heykel', say: 'Dudaklarına parmağını bastırmış. Taş bile susuyor.' }).sira('candle', [[14, 19], [19, 21], [9, 18], [24, 18]]).put(8, 21, 'fire', { name: 'Kor ateşi', act: 'rest' }).put(25, 22, 'can', { name: 'Büyük çan', dlg: 'can' }).kap(28, 18, 'crate', 'Adak sandığı', 'kok', 1, 2, 60).sira('duvarcik', [[3, 24], [4, 24], [5, 24], [6, 24], [7, 24], [26, 26], [27, 26], [28, 26], [29, 26]]);
  m.kisi('izel', 17, 9, 'Anne İzel', 'izel', () => !f.dinSavas && !f.izelOlu).halk(15, 22, 'dinleyen', 'Dinleyen', ['(Parmağını dudağına götürüyor.)', 'Fısılda. Uyuyorlar.', 'Çan çalarsa hepsi gelir.'], { if: () => !f.dinSavas && !f.izelOlu }).halk(7, 11, 'dinleyen', 'Yaşlı dinleyen', ['Babam üç gece dinledi. Dördüncüde gülümsedi.', 'Onlar bizi aramıyor evlat. Kendilerini arıyorlar.'], { if: () => !f.dinSavas && !f.izelOlu });
  m.foe('suskun', 10, 25, 'kutsal', { t: 2, passive: () => !f.canCaldi, dlg: 'kutsal' }).foe('suskun', 22, 25, 'kutsal', { t: 2, passive: () => !f.canCaldi, dlg: 'kutsal' }).foe('dev', 25, 17, 'kutsal', { t: 1, passive: () => !f.canCaldi, dlg: 'kutsal' });
  for (const [x, y] of [[15, 20], [18, 19], [13, 14], [20, 14]]) m.foe('dinleyen', x, y, 'dinleyen', { t: 2, hidden: () => !f.dinSavas }); m.onWin.dinleyen = () => { f.izelOlu = 1; UI.dlg('din_son'); };
  // ---- GÖZLEMEVİ ----
  m.org(268, 168).rect(8, 8, 24, 22, 'concrete').zone(1, 1, 36, 34).room(12, 8, 16, 14, 'tile', '#8790a0', [[19, 21], [20, 21]], [[15, 21], [24, 21]], 'beton', '#6a7488').put(19, 21, 'door', { id: 'gozlemkapi', name: 'Üç yuvalı kapı', dlg: 'gozlem_kapi' }).put(20, 21, 'door', { id: 'gozlemkapi', name: 'Üç yuvalı kapı', dlg: 'gozlem_kapi' }); if (f.gozlemAcik) m.del(19, 21).del(20, 21);
  m.put(19, 11, 'core', { name: 'Uyanık ayna', dlg: 'ayna' }).put(14, 10, 'tank').put(25, 10, 'tank').put(15, 14, 'books', { name: 'Gözlem defteri', note: 'gozlem' }).put(24, 14, 'radio').kap(26, 19, 'locker', 'Gözlemci dolabı', 'kok', 3, 3, 100).sira('lamp', [[10, 24], [29, 24]]).put(6, 20, 'jip').sira('duvarcik', [[8, 30], [9, 30], [10, 30], [11, 30], [28, 30], [29, 30], [30, 30], [31, 30]]);
  m.kisi('ilkses', 21, 13, 'Çocuk', 'ilkses', () => f.gozlemAcik && !f.sonIki); m.foe('suskun', 13, 26, 'gozlem', { t: 3 }).foe('kosucu', 26, 27, 'gozlem', { t: 3 }).foe('dev', 30, 14, 'gozlem2', { t: 3 }); const ys = () => !f.aynaSavas; m.foe('yanki1', 17, 16, 'ayna', { t: 3, hidden: ys }).foe('yanki2', 22, 16, 'ayna', { t: 3, hidden: ys }).foe('yanki1', 15, 18, 'ayna', { t: 3, hidden: ys }); m.onWin.ayna = () => { f.aynaBitti = 1; UI.dlg('ayna_son'); };

  // ---- KAMPA EKLENENLER ----
  m.org(4, 52).put(18, 13, 'sign', { name: 'İş panosu', pano: 'kamp' }).put(12, 18, 'demirci', { name: 'Demirhane', forge: 1 }).put(14, 18, 'crate', { name: 'Yapı defteri', kamp: 1 });
  m.halk(9, 12, 'gocmen', 'Gül Teyze', ['Çorba bugün de sıcak. Yarını sorma.', 'Kuyudan ses geliyor diyorlar. Çamur sesi o.']).halk(18, 16, 'cocuk', 'Miro', ['Büyüyünce Raylı olacağım!', 'Fısıltı oyununda beni kimse yenemez.']);
  // ---- KIRDA GEZENLER ----
  m.org(0, 0);
  for (const [x, y, t, ...L] of [[36, 118, 0, 'kurt', 'kurt'], [92, 122, 1, 'suskun', 'suskun'], [8, 164, 1, 'kurt', 'kurt', 'kurt'], [104, 172, 1, 'suskun', 'kosucu'], [52, 212, 1, 'ayi'], [142, 130, 1, 'suskun', 'cigirtkan'], [140, 206, 1, 'kurt', 'kurt', 'kurt'], [186, 90, 2, 'kosucu', 'kosucu'], [178, 46, 2, 'suskun', 'tukuren'], [200, 108, 2, 'dev'], [256, 122, 2, 'suskun', 'suskun', 'kosucu'], [204, 176, 2, 'ayi'], [246, 172, 2, 'kosucu', 'tukuren'], [250, 56, 2, 'suskun', 'suskun', 'cigirtkan'], [308, 70, 3, 'kurt', 'kurt', 'ayi'], [256, 8, 3, 'dev', 'kosucu'], [300, 152, 3, 'dev', 'tukuren', 'kosucu'], [230, 214, 3, 'kosucu', 'kosucu', 'kosucu']]) L.forEach((q, i) => m.foe(q, x + i * 2, y + (i & 1), 'kir' + x + '_' + y, { t, re: 3 }));
  for (const [x, y, t, g, ...L] of [[62, 170, 1, 'kizilyol', 'kizil', 'kizilok'], [44, 158, 1, 'kizilyol2', 'kizil', 'kizil', 'kizilok'], [262, 66, 2, 'kislayol', 'asker', 'asker'], [252, 190, 2, 'kislayol2', 'asker', 'keskinci'], [262, 104, 2, 'dinyol', 'dinleyen', 'dinleyen']]) L.forEach((q, i) => m.foe(q, x + i * 2, y + (i & 1), g, { t: t - 1, re: 4, yol: 1 }));
  for (const [x, y] of [[62, 72], [18, 112], [96, 108], [46, 120], [100, 214], [150, 106], [166, 170], [186, 120], [260, 130], [246, 20], [22, 214], [308, 128]]) m.foe('geyik', x, y, 'av' + x, { re: 3 });
  for (const [x, y, t, n, tab, k] of [[96, 24, 'crate', 'Avcı saklısı', 'orman', 0], [14, 120, 'crate', 'Devrilmiş sepet', 'ev', 0], [80, 124, 'locker', 'Yol bakım dolabı', 'sanayi', 1], [6, 170, 'crate', 'Kürkçü sandığı', 'orman', 1], [54, 218, 'crate', 'Kaçak mal', 'asker', 1], [98, 206, 'crate', 'Bahçe aleti', 'orman', 1], [142, 176, 'crate', 'Sürüklenmiş sandık', 'ev', 1], [182, 56, 'crate', 'Ray bekçisi kutusu', 'sanayi', 2], [186, 14, 'crate', 'Paraşüt sandığı', 'asker', 2], [250, 100, 'crate', 'Adak', 'kok', 2], [196, 208, 'crate', 'Boşaltılmış minibüs', 'ev', 2], [312, 44, 'crate', 'Sınır ikmali', 'asker', 3], [312, 160, 'crate', 'Gözlemci kampı', 'hastane', 3], [252, 212, 'crate', 'Dağcı çantası', 'ev', 3], [250, 6, 'crate', 'Düşen uçak parçası', 'asker', 3]]) m.clear(x, y, 1).kap(x, y, t, n, tab, 3, k, 55);
  // yol üstünde terk edilmiş hayat
  m.sira('car', [[56, 112], [178, 65], [212, 104], [240, 187], [252, 74], [146, 193]]).put(142, 194, 'kamyonet').put(224, 116, 'bus', { r: 1 }).put(186, 188, 'jip').put(120, 40, 'log').sira('tomruk', [[40, 172], [36, 212]]).put(258, 95, 'cart').put(68, 164, 'cart');
  // kökler
  KOKLER.forEach(([x, y], i) => { m.clear(x, y, 3); m.kokler = m.kokler || []; m.kokler[i] = { x, y }; if (m.o[y][x]) m.o[y][x] = null; const k = S.kok && S.kok[i]; if (k === -1) m.put(x, y, 'kok', { name: 'Uğultu Kökü', kok: i }); else if (k > 0) m.put(x, y, 'kokolu', {}); });
}
// Kök takvimi: sönen kök üç gün sonra başka yerde uyanır
function kokGun() {
  if (!S.kok) return; for (const i in S.kok) if (S.kok[i] > 0 && S.day - S.kok[i] >= 3) delete S.kok[i]; let n = Object.values(S.kok).filter(v => v === -1).length; const L = KOKLER.map((_, i) => i).filter(i => S.kok[i] === undefined && KOKLER[i][2] <= Math.floor(S.level / 3) + 1);
  while (n < KOK_AKTIF && L.length) { S.kok[L.splice(rnd(0, L.length - 1), 1)[0]] = -1; n++; }
  if (G.map) KOKLER.forEach(([x, y], i) => { const m = G.map, o = m.o[y][x], k = S.kok[i], t = k === -1 ? 'kok' : k > 0 ? 'kokolu' : null; if ((o ? o.t : null) !== t && (!o || o.t === 'kok' || o.t === 'kokolu')) m.o[y][x] = t ? { t, x, y, ...(k === -1 ? { name: 'Uğultu Kökü', kok: i } : {}) } : null; });
}

// ---------- ARANACAK EŞYA ----------
// Elle konan sandıklara ek olarak odaları döşer, araçları ve mobilyayı aranabilir yapar, yollara eşya bırakır.
// Yerler kare numarasından türediği için her açılışta aynıdır.
const TEMA = { asagidere: 'ev', orsa: 'ev', otobus: 'canta', ciftlik: 'ev', kulube: 'orman', kontrol: 'asker', sazlik: 'canta', kule: 'sanayi', pompa: 'sanayi', gol: 'orman', maden: 'sanayi', kereste: 'orman', sanayi: 'sanayi', araclar: 'arac', taskoy: 'ev', hastane: 'hastane', kisla: 'asker', tapinak: 'ev', gozlem: 'sanayi' };
const ARA = { car: ['Araba bagajı', 'arac', 2], kamyonet: ['Kamyonet kasası', 'arac', 2], jip: ['Jip', 'asker', 2], kamyon: ['Kamyon kasası', 'sanayi', 3], bus: ['Otobüs', 'canta', 3], karavan: ['Karavan', 'ev', 3], traktor: ['Traktör', 'arac', 1], konteyner: ['Konteyner', 'sanayi', 3], vagon: ['Vagon', 'sanayi', 3], cart: ['El arabası', 0, 1], crate: ['Sandık', 0, 2], barrel: ['Varil', 'arac', 1], shelf: ['Raf', 0, 2], locker: ['Dolap', 0, 2], fridge: ['Buzdolabı', 'mutfak', 2], stove: ['Ocak', 'mutfak', 1], table: ['Masa', 0, 1], bed: ['Yatak altı', 'canta', 1], sofa: ['Koltuk arası', 'canta', 1], books: ['Kitaplık', 0, 1], tent: ['Çadır', 'canta', 2], rubble: ['Moloz', 'arac', 1], bones: ['Kalıntılar', 'canta', 1], canta: ['Sırt çantası', 'canta', 2], valiz: ['Valiz', 'ev', 2], torba: ['Torba', 'canta', 1] };
const DOSE = { ev: ['shelf', 'crate', 'fridge', 'locker', 'canta', 'valiz'], hastane: ['locker', 'shelf', 'crate', 'canta', 'locker'], asker: ['locker', 'crate', 'crate', 'canta', 'shelf'], sanayi: ['crate', 'locker', 'barrel', 'shelf', 'torba'], orman: ['crate', 'shelf', 'torba', 'canta'], canta: ['valiz', 'canta', 'crate'], arac: ['crate', 'locker', 'torba'] };
function esyala(m) {
  m.org(0, 0); const bolge = (x, y) => m.placeAt(x, y), dolu = new Set([...m.npcs, ...m.foes].map(n => n.y * m.w + n.x)); for (const k in WORLD) dolu.add(WORLD[k].at[1] * m.w + WORLD[k].at[0]); dolu.add(m.start[1] * m.w + m.start[0]); for (const [x, y] of KOKLER) dolu.add(y * m.w + x);
  const icerik = (o, p) => { const A = ARA[o.t]; if (!A) return; o.name = o.name || A[0]; o.oto = 1; o.lt = [A[1] || TEMA[p] || 'canta', A[2], p ? WORLD[p].t || 0 : 0, { locker: 14, crate: 12, jip: 14, kamyon: 14, konteyner: 16, vagon: 14, canta: 10 }[o.t] || 6]; };
  // zaten duran mobilya ve araçlar
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const o = m.o[y][x]; if (!o || o.root || ['loot', 'lt', 'act', 'dlg', 'note', 'say', 'pano', 'forge', 'kamp', 'kok', 'id', 'once'].some(k => o[k] !== undefined)) continue; const p = bolge(x, y); if (p && WORLD[p].safe) continue; icerik(o, p); }
  const koy = (x, y, t, p) => { m.put(x, y, t); icerik(m.o[y][x], p); }, bos = (x, y) => m.in(x, y) && !m.blocked(x, y);
  // Kare dolunca çevresindeki geçiş kopmamalı: komşu boşluklar tek parça kalır
  const kopmaz = (x, y) => { const R = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([a, b]) => bos(x + a, y + b)); let n = 0; for (let i = 0; i < 8; i++) if (R[i] && !R[(i + 1) % 8]) n++; return n === 1; };
  // odalar: duvar dibine
  for (const r of m.rooms) {
    const p = bolge(r.x, r.y); if (p && WORLD[p].safe) continue; const L = [], T = DOSE[TEMA[p]] || DOSE.ev;
    for (let y = r.y + 1; y < r.y + r.h - 1; y++) for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
      if (m.o[y][x] || dolu.has(y * m.w + x)) continue; let duvar = 0, kapi = 0;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const X = x + a, Y = y + b, o = m.o[Y][X], kenar = X === r.x || Y === r.y || X === r.x + r.w - 1 || Y === r.y + r.h - 1; if (o && o.t === 'wall' && (!a || !b)) duvar = 1; if (kenar && (!o || o.t === 'door' || !['wall', 'window'].includes(o.t))) kapi = 1; }
      if (duvar && !kapi) L.push([hash(x, y, 71), x, y]);
    }
    L.sort((a, b) => a[0] - b[0]); let n = clamp(Math.round(r.w * r.h / 16), 2, 16);
    for (const [h, x, y] of L) { if (!n) break; const t = T[hash(x, y, 72) * T.length | 0]; if (OBJ[t].b && !kopmaz(x, y)) continue; koy(x, y, t, p); n--; }
  }
  // açık alanlar
  const acik = (x, y) => m.in(x, y) && !m.o[y][x] && m.g[y][x] !== 'water' && m.g[y][x] !== 'ford' && !dolu.has(y * m.w + x) && !m.rooms.some(r => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h);
  for (const p in WORLD) {
    const [X, Y, w, h] = WORLD[p].r; let n = WORLD[p].safe ? 3 : clamp(Math.round(w * h / 110), 4, 12);
    for (let i = 0; i < 90 && n; i++) { const x = X + 1 + (hash(X + i, Y, 73) * (w - 2) | 0), y = Y + 1 + (hash(X, Y + i, 74) * (h - 2) | 0); if (!acik(x, y)) continue; const t = ['canta', 'torba', 'crate', 'valiz', 'barrel', 'torba'][hash(x, y, 75) * 6 | 0]; if (OBJ[t].b) { let q = 1; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (!bos(x + a, y + b)) q = 0; if (!q) continue; } m.clear(x, y, 1); koy(x, y, t, p); n--; }
  }
  // yol kenarları
  for (let Y = 6; Y < m.h - 12; Y += 11) for (let X = 6; X < m.w - 12; X += 11) for (let i = 0; i < 12; i++) { const x = X + (hash(X, Y, 80 + i) * 11 | 0), y = Y + (hash(X, Y, 100 + i) * 11 | 0); if (bolge(x, y) || !['road', 'dirt'].includes(m.g[y][x]) || !acik(x, y)) continue; m.clear(x, y, 1); koy(x, y, ['canta', 'valiz', 'torba', 'bones'][hash(x, y, 76) * 4 | 0], null); break; }
}
