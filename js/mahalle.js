'use strict';
// Yağmalanacak dünya: güneydeki Vareth Şehri, Üst Mahalle ve Liman ile boş arazideki mahalleler.
// Yapılar kurallardan türer: taban, bölme duvarları, odanın işine göre mobilya ve dolapların içi.

Object.assign(WORLD, {
  karaagac: { n: 'Karaağaç Sokağı', r: [143, 86, 48, 30], at: [147, 101], t: 1, d: 'İki sıra bahçeli ev. Kahvaltı masaları hâlâ kurulu.' },
  tesis: { n: 'Mola Tesisi', r: [240, 114, 27, 28], at: [238, 124], t: 2, d: 'Pompalar kuru, motelin ışığı bazı geceler yanıyor.' },
  cadirkent: { n: 'Karantina Kampı', r: [177, 2, 18, 34], at: [183, 34], t: 2, d: 'Hastalık sanılmıştı. Çadırlar numaralı, defter boş.' },
  bag: { n: 'Bağ Evleri', r: [74, 102, 34, 22], at: [92, 104], t: 0, d: 'Asmalar kimse toplamadan elli hasat verdi.' },
  kosk: { n: 'Dağ Köşkleri', r: [297, 117, 21, 22], at: [297, 128], t: 3, d: 'Zenginlerin yazlıkları. Kilerleri dolu, sahipleri evde.' },
  liman: { n: 'Liman Mahallesi', r: [20, 230, 93, 84], at: [40, 233], t: 1, d: 'Depolar, konteynerler, balık hali. Koku elli yılda geçmiş.' },
  sehir: { n: 'Vareth Şehri', r: [140, 226, 91, 92], at: [171, 229], t: 2, d: 'Otuz bin kişilik şehir. Okul, karakol, çarşı, apartmanlar. Hepsi dolu, hepsi sessiz.' },
  ust: { n: 'Üst Mahalle', r: [235, 226, 79, 84], at: [276, 262], t: 3, d: 'Otuz ev, otuz kapı. Çoğu içeriden sürgülü.' },
});
// ---------- YENİ EŞYA ----------
Object.assign(ITEMS, {
  su: { n: 'Su Şişesi', type: 'food', food: 0, su: 45, w: 0.5, v: 5, d: 'Temiz su. Susuzluğu 45 azaltır.' },
  kirlisu: { n: 'Dere Suyu', type: 'food', food: 0, su: 35, kirli: 1, w: 0.5, v: 1, d: 'Susuzluğu 35 azaltır. Kaynatmadan içersen hastalanabilirsin.' },
  uzum: { n: 'Üzüm', type: 'food', food: 14, su: 12, w: 0.2, v: 4, d: 'Açlığı 14, susuzluğu 12 azaltır.' },
  corba: { n: 'Sıcak Çorba', type: 'food', food: 45, su: 20, yor: 10, w: 0.6, v: 12, d: 'Açlığı 45, susuzluğu 20, yorgunluğu 10 azaltır.' },
  tohum: { n: 'Tohum Paketi', type: 'mat', w: 0.05, v: 6, d: 'Ekim tahtasına ekilir. Dört günde ürün verir.' },
  civi: { n: 'Çivi', type: 'mat', w: 0.02, v: 1, d: 'Yapı kurmak için.' },
  kitap: { n: 'El Kitabı', type: 'kitap', w: 0.4, v: 14, d: 'İki saatte okunur, bir ustalığını ilerletir.' },
});
RECIPES.push({ out: 'su', q: 1, need: { kirlisu: 1 } }, { out: 'civi', q: 8, need: { hurda: 1 } }, { out: 'corba', q: 1, need: { sebze: 1, su: 1 } }, { out: 'levye', q: 1, need: { hurda: 6, odun: 1 } }, { out: 'nacak', q: 1, need: { hurda: 5, odun: 2, bez: 1 } }, { out: 'mizrak', q: 1, need: { odun: 3, hurda: 2, bez: 1 } }, { out: 'sopa', q: 1, need: { odun: 2, civi: 8 } });
KOKLER.push([185, 283, 3], [98, 300, 1], [258, 257, 3], [30, 226, 1]);
Object.assign(TEMA, { karaagac: 'ev', tesis: 'arac', cadirkent: 'hastane', bag: 'orman', kosk: 'ev', liman: 'sanayi', sehir: 'ev', ust: 'ev' });
Object.assign(OBJ, { cop: { b: 1 }, bankp: { b: 1 }, posta: { b: 1 }, yakit: { b: 1 }, kasa: { b: 1 }, manken: { b: 1 }, sirao: { b: 1 }, tahta: { b: 1 }, lavabo: { b: 1 }, klozet: { b: 1 }, kuvet: { b: 1 }, tv: { b: 1 }, trafik: { b: 1 }, salincak: { b: 1 }, otomat: { b: 1, s: 1 }, ekin2: {}, asma: { b: 1 }, askida: { b: 1 }, bisiklet: { b: 1 }, lastik: { b: 1 }, dolapk: { b: 1, s: 1 } });
Object.assign(ARA, { cop: ['Çöp konteyneri', 'cop', 2], posta: ['Posta kutusu', 'canta', 1], kasa: ['Kasa', 'kasa', 1], sirao: ['Sıra gözü', 'okul', 1], lavabo: ['Lavabo altı', 'banyo', 1], tv: ['Televizyon dolabı', 'ev', 1], otomat: ['Otomat', 'market', 2], askida: ['Askı', 'giyim', 2], manken: ['Manken', 'giyim', 1], dolapk: ['Gardırop', 'giyim', 2] });

Object.assign(GANIMET, {
  market: [['konserve', 9, 1, 3], ['su', 9, 1, 3], ['ekmek', 3, 1, 1], ['cay', 3, 1, 1], ['sise', 4, 1, 2], ['alkol', 3, 1, 1], ['tohum', 3, 1, 2], ['bal', 1, 1, 1]],
  banyo: [['bandaj', 6, 1, 2], ['bez', 5, 1, 2], ['alkol', 4, 1, 1], ['ot', 2, 1, 1], ['ilkyardim', 1, 1, 1]],
  giyim: [['bez', 9, 2, 5], ['deri', 3, 1, 2], ['pul', 3, 3, 10]],
  hirdavat: [['civi', 10, 5, 14], ['odun', 6, 2, 5], ['hurda', 6, 2, 5], ['tohum', 4, 1, 3], ['bileme', 2, 1, 1]],
  okul: [['kitap', 3, 1, 1], ['bez', 5, 1, 1], ['su', 4, 1, 1], ['pul', 4, 1, 5], ['civi', 2, 2, 4]],
  kitap: [['kitap', 6, 1, 1], ['pul', 4, 2, 8], ['bez', 3, 1, 1]],
  silah: [['mermi', 9, 6, 16], ['barut', 5, 1, 3], ['ok', 5, 4, 9], ['bileme', 2, 1, 1]],
  cop: [['sise', 8, 1, 3], ['bez', 5, 1, 2], ['hurda', 6, 1, 3], ['konserve', 2, 1, 1]],
  kasa: [['pul', 10, 12, 40]],
});
GANIMET.mutfak.push(['su', 7, 1, 2], ['tohum', 2, 1, 1]); GANIMET.ev.push(['civi', 4, 2, 6], ['su', 4, 1, 1], ['kitap', 1, 1, 1]); GANIMET.sanayi.push(['civi', 7, 4, 12]); GANIMET.orman.push(['tohum', 3, 1, 2]); GANIMET.canta.push(['su', 4, 1, 1]); GANIMET.arac.push(['civi', 3, 2, 5], ['su', 3, 1, 1]);

// Odanın işi: [eşya, ad, içindekiler, kaç çekiliş, ekipman şansı]
const ODA = {
  salon: [['sofa'], ['tv'], ['books', 'Kitaplık', 'kitap', 1, 4], ['table'], ['sofa'], ['locker', 'Vitrin', 'ev', 2, 14]],
  mutfak: [['fridge'], ['stove'], ['shelf', 'Mutfak rafı', 'mutfak', 2, 2], ['table', 'Mutfak masası', 'mutfak', 1, 3]],
  yatak: [['bed'], ['dolapk'], ['locker', 'Komodin', 'ev', 1, 12]],
  banyo: [['lavabo', 'Ecza dolabı', 'banyo', 2, 0], ['klozet'], ['kuvet']],
  depo: [['crate', 'Sandık', 'sanayi', 2, 14], ['shelf', 'Depo rafı', 'sanayi', 2, 8], ['crate', 'Sandık', 'hirdavat', 2, 8], ['barrel'], ['crate']],
  sinif: [['locker', 'Öğretmen dolabı', 'okul', 2, 8], ['books', 'Sınıf kitaplığı', 'kitap', 1, 0]],
  ofis: [['table', 'Çalışma masası', 'kasa', 1, 3], ['locker', 'Evrak dolabı', 'okul', 2, 6], ['books', 'Dosyalık', 'kitap', 1, 0], ['otomat']],
  silahlik: [['locker', 'Silah dolabı', 'silah', 3, 70], ['locker', 'Silah dolabı', 'silah', 2, 60], ['crate', 'Cephane sandığı', 'asker', 3, 30]],
  hucre: [['bed'], ['klozet'], ['bones']],
  itfa: [['locker', 'İtfaiyeci dolabı', 'hirdavat', 2, 45], ['locker', 'İtfaiyeci dolabı', 'hastane', 2, 30], ['shelf', 'Alet rafı', 'hirdavat', 3, 25], ['bed']],
  eczane: [['shelf', 'İlaç rafı', 'hastane', 3, 0], ['shelf', 'İlaç rafı', 'hastane', 3, 0], ['locker', 'Kilitli dolap', 'hastane', 3, 12], ['kasa'], ['fridge', 'İlaç buzluğu', 'hastane', 2, 0]],
  lokanta: [['table'], ['table'], ['table'], ['kasa'], ['sofa'], ['otomat']],
  banka: [['kasa'], ['kasa'], ['locker', 'Kiralık kasa', 'kasa', 3, 30], ['locker', 'Kiralık kasa', 'kasa', 3, 30], ['table']],
  kitapci: [['books', 'Kitap rafı', 'kitap', 2, 0], ['books', 'Kitap rafı', 'kitap', 1, 0], ['books', 'Kitap rafı', 'kitap', 1, 0], ['kasa'], ['sofa']],
  giyim: [['askida'], ['askida'], ['manken'], ['dolapk'], ['manken'], ['kasa'], ['locker', 'Kabin', 'giyim', 1, 40]],
  hirdavat: [['shelf', 'Alet rafı', 'hirdavat', 3, 35], ['shelf', 'Çivi rafı', 'hirdavat', 3, 10], ['crate', 'Mal sandığı', 'hirdavat', 3, 12], ['bench', 'Tezgâh', 0], ['kasa']],
  bar: [['kasa'], ['table'], ['table'], ['sofa'], ['shelf', 'İçki rafı', 'mutfak', 3, 0], ['otomat']],
};
// z: zemin, st: duvar, en: en küçük oda, oda: büyükten küçüğe odaların işi, sec: orta alan dizilişi
const BINA = {
  ev: { z: 'wood', st: ['ahsap', 'siva', 'tugla'], c: ['#8b7a5c', '#8f8a78', '#7d6450', '#6f7f7a', '#8a5f4c'], cati: ['#6b3f33', '#4e4a48', '#5d4a38', '#48545a', '#6a5236'], en: 3, oda: ['salon', 'yatak', 'mutfak', 'banyo', 'yatak'] },
  apart: { z: 'wood', st: ['siva', 'tugla', 'beton'], c: ['#8f887a', '#7c5a4a', '#747a7a'], cati: ['#4a4d4c'], en: 4, oda: ['salon', 'mutfak', 'yatak', 'yatak', 'banyo', 'salon', 'yatak', 'banyo'] },
  okul: { z: 'tile', st: ['tugla'], c: ['#8a5442'], cati: ['#4a4d4c'], duz: 1, en: 5, oda: ['sinif', 'sinif', 'sinif', 'ofis', 'lokanta', 'depo'], ad: 'İlkokul' },
  karakol: { z: 'tile', st: ['beton'], c: ['#5f6f7c'], cati: ['#3f464a'], en: 4, oda: ['ofis', 'silahlik', 'hucre', 'depo'], ad: 'Merkez Karakolu' },
  itfaiye: { z: 'concrete', st: ['tugla'], c: ['#8f4034'], cati: ['#4a4d4c'], duz: 1, en: 4, oda: ['itfa', 'salon', 'mutfak', 'depo'], ad: 'İtfaiye' },
  market: { z: 'tile', st: ['siva'], c: ['#8f9288'], cati: ['#53585a'], en: 99, oda: [], sec: 'market', ad: 'Bereket Market' },
  avm: { z: 'tile', st: ['beton'], c: ['#84867c'], cati: ['#4c5254'], en: 99, oda: [], sec: 'avm', ad: 'Vareth Çarşısı' },
  eczane: { z: 'tile', st: ['siva'], c: ['#8fa096'], cati: ['#4e5a55'], en: 99, oda: ['eczane'], ad: 'Eczane' },
  lokanta: { z: 'tile', st: ['tugla'], c: ['#8a6a48'], cati: ['#5a4034'], duz: 1, en: 4, oda: ['lokanta', 'mutfak'], ad: 'Lokanta' },
  banka: { z: 'tile', st: ['beton'], c: ['#8b8c84'], cati: ['#4c5254'], en: 99, oda: ['banka'], ad: 'Emek Bankası' },
  kitapci: { z: 'wood', st: ['ahsap'], c: ['#6f5a48'], cati: ['#4b3f38'], en: 99, oda: ['kitapci'], ad: 'Kitabevi' },
  giyim: { z: 'carpet', st: ['siva'], c: ['#94827c'], cati: ['#554a48'], en: 99, oda: ['giyim'], ad: 'Giyim' },
  hirdavat: { z: 'concrete', st: ['tugla'], c: ['#7a6248'], cati: ['#4d463c'], duz: 1, en: 99, oda: ['hirdavat'], ad: 'Hırdavat' },
  silahci: { z: 'wood', st: ['tugla'], c: ['#5f5148'], cati: ['#3d3a38'], duz: 1, en: 99, oda: ['silahlik'], ad: 'Av Bayii' },
  kutuphane: { z: 'carpet', st: ['tugla'], c: ['#7d6a58'], cati: ['#49423c'], en: 99, oda: ['kitapci'], sec: 'kitap', ad: 'Şehir Kütüphanesi' },
  otel: { z: 'carpet', st: ['tugla'], c: ['#85604c'], cati: ['#4d3a34'], duz: 1, en: 4, oda: ['bar', 'yatak', 'yatak', 'yatak', 'banyo', 'yatak', 'yatak', 'banyo'], ad: 'Vadi Oteli' },
  motel: { z: 'wood', st: ['ahsap'], c: ['#7f8f8a'], cati: ['#5d3f36'], en: 4, oda: ['yatak', 'yatak', 'yatak', 'banyo'], ad: 'Motel' },
  depob: { z: 'concrete', st: ['beton'], c: ['#6f7672'], cati: ['#4a5050'], en: 99, oda: ['depo'], sec: 'depo', ad: 'Depo' },
  kulube: { z: 'wood', st: ['ahsap'], c: ['#6b573f'], cati: ['#4a3a2c'], en: 99, oda: ['yatak', 'depo'] },
};
const TABELA = { market: '#7a2f28', avm: '#2f4a5a', eczane: '#2f6a48' };

function kopmazMi(m, x, y) { const R = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([a, b]) => m.in(x + a, y + b) && !m.blocked(x + a, y + b)); let n = 0; for (let i = 0; i < 8; i++) if (R[i] && !R[(i + 1) % 8]) n++; return n === 1; }
function bina(m, X, Y, w, h, tip, yon = 'g', e = {}) {
  m.org(0, 0); const T = BINA[tip], v = hash(X, Y, 300), sc = (L, k) => L[hash(X, Y, k) * L.length | 0], yan = yon === 'g' || yon === 'k', gen = ['market', 'avm', 'okul', 'depob', 'itfaiye'].includes(tip) ? 2 : 1, kx = yan ? X + clamp(2 + (v * (w - 5) | 0), 2, w - 3 - gen) : yon === 'd' ? X + w - 1 : X, ky = yan ? (yon === 'g' ? Y + h - 1 : Y) : Y + clamp(2 + (v * (h - 5) | 0), 2, h - 3 - gen), D = [], W = [];
  for (let i = 0; i < gen; i++) D.push(yan ? [kx + i, ky] : [kx, ky + i]); const kapi = (x, y) => D.some(d => Math.abs(d[0] - x) + Math.abs(d[1] - y) < 2);
  for (let i = 2; i < w - 1; i += 3) for (const y of [Y, Y + h - 1]) if (!kapi(X + i, y) && i < w - 1) W.push([X + i, y]); for (let j = 2; j < h - 1; j += 3) for (const x of [X, X + w - 1]) if (!kapi(x, Y + j)) W.push([x, Y + j]);
  const c = e.c || sc(T.c, 301), st = e.st || sc(T.st, 302); m.zone(X - 1, Y - 1, w + 2, h + 2).room(X, Y, w, h, T.z, c, D, W, st, sc(T.cati, 303)); const R = m.rooms[m.rooms.length - 1]; R.ad = e.ad || T.ad; R.tip = tip; R.duz = T.duz; R.kap = D[0];
  const yasak = new Set(), gec = D.map(d => d.join()); const yas = (x, y) => { for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) yasak.add((x + a) + ',' + (y + b)); }; D.forEach(d => yas(...d));
  // Bölme duvarları
  const oda = [], bol = (x, y, rw, rh, n) => {
    const dik = rw >= rh, L = dik ? rw : rh; if (n < 1 || L < T.en * 2 + 1 || Math.min(rw, rh) < 3) return oda.push([x, y, rw, rh]); const say = L - T.en * 2;
    for (let q = 0; q < say; q++) { const k = T.en + ((hash(x + n, y, 304) * say | 0) + q) % say, cx = x + k, cy = y + k; if (dik ? gec.includes(cx + ',' + (y - 1)) || gec.includes(cx + ',' + (y + rh)) : gec.includes((x - 1) + ',' + cy) || gec.includes((x + rw) + ',' + cy)) continue;
      const g = 1 + (hash(x, y + n, 305) * Math.max(1, (dik ? rh : rw) - 2) | 0); for (let i = 0; i < (dik ? rh : rw); i++) { if (i === g) continue; dik ? m.put(cx, y + i, 'wall', { c, st }) : m.put(x + i, cy, 'wall', { c, st }); } const gx = dik ? cx : x + g, gy = dik ? y + g : cy; gec.push(gx + ',' + gy); yas(gx, gy);
      if (dik) { bol(x, y, k, rh, n - 1); bol(cx + 1, y, rw - k - 1, rh, n - 1); } else { bol(x, y, rw, k, n - 1); bol(x, cy + 1, rw, rh - k - 1, n - 1); } return; }
    oda.push([x, y, rw, rh]);
  };
  bol(X + 1, Y + 1, w - 2, h - 2, w * h > 180 ? 3 : w * h > 60 ? 2 : 1); oda.sort((a, b) => b[2] * b[3] - a[2] * a[3]);
  const koy = (x, y, t, ad, tab, n = 1, sans = 0) => { const ek = {}; if (ad) ek.name = ad; if (tab) { ek.lt = [tab, n, e.t || 0, sans]; ek.oto = 1; } if (t === 'bench') { ek.act = 'craft'; } m.put(x, y, t, ek); };
  // Orta alan dizilişleri: koridorlu raflar
  const S = T.sec; if (S) for (let y = Y + 3; y < Y + h - 3; y += S === 'avm' ? 4 : 3) for (let x = X + 3; x < X + w - 3; x++) { if ((x - X) % 9 > 6 || yasak.has(x + ',' + y)) continue; const z = hash((x - X) / 9 | 0, y, 306); if (S === 'depo') { if ((x - X) % 3 === 0) continue; koy(x, y, z > 0.5 ? 'crate' : 'shelf', z > 0.5 ? 'Koli' : 'Depo rafı', z > 0.7 ? 'hirdavat' : z > 0.35 ? 'sanayi' : 'market', 2, 8); } else if (S === 'kitap') koy(x, y, 'books', 'Kitap rafı', 'kitap', 1, 0); else if (S === 'market' || z < 0.4) koy(x, y, 'shelf', 'Market rafı', 'market', 2, 0); else if (z < 0.7) { if (x & 1) continue; koy(x, y, z < 0.55 ? 'askida' : 'manken'); } else koy(x, y, 'shelf', 'Ev gereçleri', z < 0.85 ? 'hirdavat' : 'ev', 2, 8); }
  if (S === 'market' || S === 'avm') for (let x = X + 1, n = S === 'avm' ? 6 : 3; x < X + w - 1 && n; x++) { const y = yon === 'k' ? Y + h - 2 : Y + 1; if (!yasak.has(x + ',' + y) && !m.o[y][x]) { koy(x, y, 'fridge', 'Soğuk dolap', 'market', 3, 0); n--; } }
  if (S === 'market' || S === 'avm') oda.push([X + 1, Y + 1, w - 2, h - 2, 'kasalar']);
  oda.forEach((r, i) => {
    const is = r[4] || T.oda[i % (T.oda.length || 1)]; if (!is) return; const L = is === 'kasalar' ? [['kasa'], ['kasa'], ['otomat']] : ODA[is], [x0, y0, rw, rh] = r, A = [];
    if (is === 'sinif') { for (let y = y0 + 2; y < y0 + rh - 1; y += 2) for (let x = x0 + 1; x < x0 + rw - 1; x += 2) if (!yasak.has(x + ',' + y)) koy(x, y, 'sirao'); }
    for (let y = y0; y < y0 + rh; y++) for (let x = x0; x < x0 + rw; x++) { const du = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const o = m.o[y + b][x + a]; return o && (o.t === 'wall' || o.t === 'window'); }); if (du && !yasak.has(x + ',' + y)) A.push([hash(x, y, 307), x, y]); } A.sort((a, b) => a[0] - b[0]);
    const kac = Math.min(L.length + (rw * rh > 40 ? L.length : 0), Math.max(2, Math.round(rw * rh / 4.5))); for (let k = 0; k < kac; k++) { const f = L[k % L.length]; for (const q of A) { const [, x, y] = q; if (m.o[y][x] || !kopmazMi(m, x, y)) continue; koy(x, y, ...f); break; } }
    if (is === 'sinif') for (const q of A) if (q[2] === y0 && !m.o[q[2]][q[1]] && kopmazMi(m, q[1], q[2])) { koy(q[1], q[2], 'tahta'); break; }
  });
  return R;
}
// Düz sokak: asfalt, iki yanda kaldırım, orta çizgi
function sokak(m, x0, y0, x1, y1, r = 1, kal = 1) {
  m.org(0, 0); const v = x0 === x1, a = v ? Math.min(y0, y1) : Math.min(x0, x1), b = v ? Math.max(y0, y1) : Math.max(x0, x1), c = v ? x0 : y0;
  for (let i = a; i <= b; i++) for (let j = -r - kal; j <= r + kal; j++) { const x = v ? c + j : i, y = v ? i : c + j; if (!m.in(x, y)) continue; m.keep[y * m.w + x] = 1; const g = m.g[y][x]; if (Math.abs(j) <= r) m.g[y][x] = 'road'; else if (g !== 'road') m.g[y][x] = 'concrete'; const o = m.o[y][x]; if (o && Math.abs(j) <= r && !o.root) m.o[y][x] = null; }
  m.lanes.push({ v: v ? 1 : 0, c, a: a + 2, b: b - 2 });
}
const bosMu = (m, x, y) => m.in(x, y) && !m.o[y][x] && m.g[y][x] !== 'water';
const serp = (m, L) => { for (const [x, y, t, e] of L) { const M = VOX[t]; let ok = 1; if (M) { const [w, d] = e && e.r ? [M.d, M.w] : [M.w, M.d]; for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) if (!bosMu(m, x + i, y + j)) ok = 0; } else ok = bosMu(m, x, y); if (ok) m.org(0, 0).put(x, y, t, e); } };
// Bahçeli ev: ön bahçe çiti, posta kutusu, çalı, bazen araba ya da salıncak
function evli(m, X, Y, w, h, yon, t, tip = 'ev') {
  const v = hash(X, Y, 310), R = bina(m, X, Y, w, h, tip, yon, { t, st: v > 0.93 ? 'yanik' : undefined }), [kx] = R.kap, on = yon === 'g' ? Y + h + 1 : Y - 2, L = [];
  for (let x = X; x < X + w; x++) if (Math.abs(x - kx) > 1) L.push([x, on, v > 0.5 ? 'fence' : 'duvarcik']); L.push([kx + 2, on + (yon === 'g' ? -1 : 1), 'posta']); m.rect(kx, yon === 'g' ? Y + h : Y - 2, 1, 2, 'concrete');
  serp(m, L); if (v < 0.3) serp(m, [[X + w, Y + 2, 'cop']]); else if (v < 0.5) serp(m, [[X - 1, Y + h - 2, 'bisiklet']]);
}
// Bir bölgeye sürü serper. Konum hash'ten gelir, her açılışta aynıdır
function serpDusman(m, id, n, T, t) {
  const [X, Y, w, h] = WORLD[id].r, at = WORLD[id].at; let k = 0; for (let i = 0; i < n * 14 && k < n; i++) {
    const x = X + 1 + (hash(X + i, Y, 320) * (w - 2) | 0), y = Y + 1 + (hash(X, Y + i, 321) * (h - 2) | 0); if (m.blocked(x, y) || Math.hypot(x - at[0], y - at[1]) < 9 || m.foes.some(f => Math.abs(f.x - x) + Math.abs(f.y - y) < 7)) continue;
    const ic = m.rooms.some(r => x > r.x && y > r.y && x < r.x + r.w && y < r.y + r.h), q = 1 + (hash(i, X, 322) * 2.6 | 0); let j = 0; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0]]) { if (j >= q) break; if (m.blocked(x + a, y + b)) continue; m.foe(T[hash(i, j, 323) * T.length | 0], x + a, y + b, id + 'k' + k, { t, re: 5, sleep: ic || hash(i, Y, 324) < 0.45 ? 1 : 0 }); j++; } k++;
  }
}

function mahalleler(m, f) {
  m.org(0, 0); const dik = (L, q) => { for (const [x, y] of L) if (bosMu(m, x, y)) m.put(x, y, q); };
  // ---- BAĞLANTI YOLLARI ----
  m.path([[172, 204], [171, 216], [171, 232]], 1.6, 'road'); m.path([[288, 202], [282, 216], [276, 230]], 1.4, 'road'); m.path([[36, 206], [40, 218], [40, 234]], 1.1, 'dirt', 0.6); m.path([[103, 200], [102, 216], [103, 234]], 1.1, 'dirt', 0.6);

  // ---- KARAAĞAÇ SOKAĞI ----
  sokak(m, 146, 101, 219, 101); m.path([[146, 90], [145, 96], [147, 101]], 1.2, 'dirt', 0.4);
  for (const [x, w] of [[149, 10], [161, 9], [172, 10]]) evli(m, x, 89, w, 9, 'g', 1); for (const [x, w] of [[149, 9], [160, 10], [181, 9]]) evli(m, x, 105, w, 9, 'k', 1); bina(m, 183, 91, 8, 7, 'market', 'g', { t: 1, ad: 'Köşe Bakkal' });
  serp(m, [[158, 100, 'car'], [170, 102, 'kamyonet'], [173, 108, 'salincak'], [171, 111, 'bankp'], [190, 100, 'car'], [146, 104, 'cop'], [206, 100, 'jip']]);

  // ---- MOLA TESİSİ ----
  sokak(m, 223, 124, 262, 124); m.rect(243, 127, 21, 6, 'concrete').zone(241, 115, 25, 26); bina(m, 246, 115, 9, 7, 'market', 'g', { t: 2, ad: 'Yol Market' }); bina(m, 243, 134, 20, 7, 'motel', 'k', { t: 2 }); serp(m, [[247, 128, 'yakit'], [251, 128, 'yakit'], [255, 128, 'yakit'], [258, 129, 'kamyon'], [243, 130, 'car'], [258, 116, 'karavan'], [257, 120, 'cop'], [264, 131, 'otomat'], [240, 122, 'trafik'], [249, 131, 'lastik']]);

  // ---- KARANTİNA KAMPI ----
  m.path([[171, 17], [178, 18], [184, 22], [183, 36], [190, 42], [197, 42]], 1, 'dirt', 0.5); m.rect(179, 5, 14, 26, 'dirt').zone(178, 3, 16, 32); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) serp(m, [[180 + i * 3 + (i > 1 ? 2 : 0), 8 + j * 4, 'tent', { name: `Çadır ${i * 5 + j + 1}`, lt: [j % 2 ? 'hastane' : 'canta', 2, 2, 8], oto: 1 }]]);
  bina(m, 180, 26, 11, 7, 'eczane', 'k', { t: 2, ad: 'Sahra Hastanesi' }); serp(m, [[185, 6, 'jenerator'], [178, 14, 'sandbag'], [178, 15, 'sandbag'], [178, 21, 'sandbag'], [192, 34, 'jip'], [185, 24, 'crate', { name: 'Yardım kolisi', lt: ['hastane', 4, 2, 20], oto: 1 }]]);

  // ---- BAĞ EVLERİ ----
  m.path([[100, 95], [96, 101], [92, 106], [92, 114]], 0.9, 'dirt', 0.5); m.rect(76, 104, 13, 14, 'field').zone(75, 103, 32, 20); for (let y = 105; y < 118; y += 3) for (let x = 77; x < 88; x++) if (x !== 82) serp(m, [[x, y, 'asma', { name: 'Asma', lt: ['bagbahce', 1, 0, 0], oto: 1 }]]);
  bina(m, 95, 103, 10, 8, 'ev', 'b', { t: 0 }); bina(m, 94, 115, 9, 7, 'depob', 'b', { t: 0, ad: 'Şaraphane' }); serp(m, [[90, 119, 'traktor'], [105, 113, 'well', { name: 'Kuyu', su: 1 }]]);

  // ---- DAĞ KÖŞKLERİ ----
  m.path([[292, 140], [295, 130], [300, 128], [306, 128]], 1, 'dirt', 0.5); evli(m, 299, 119, 9, 7, 'g', 3); evli(m, 309, 131, 8, 7, 'k', 3); bina(m, 310, 119, 8, 7, 'kulube', 'g', { t: 3 }); serp(m, [[300, 131, 'odun'], [303, 129, 'jip']]);

  // ================= VARETH ŞEHRİ =================
  m.zone(140, 226, 91, 92); m.rect(145, 234, 82, 80, 'concrete'); for (const x of [143, 171, 199, 227]) sokak(m, x, 230, x, 316); for (const y of [232, 290, 314]) sokak(m, 141, y, 229, y);
  sokak(m, 22, 262, 312, 262, 2); // ana cadde
  bina(m, 147, 236, 21, 13, 'okul', 'g', { t: 2 }); m.rect(146, 250, 23, 9, 'grass'); serp(m, [[149, 253, 'salincak'], [152, 253, 'salincak'], [158, 252, 'bankp'], [164, 253, 'bankp'], [161, 256, 'heykel'], [148, 257, 'bisiklet'], [150, 257, 'bisiklet'], [166, 230, 'bus']]); for (let x = 146; x < 169; x++) if (x < 156 || x > 158) serp(m, [[x, 258, 'fence']]);
  bina(m, 174, 236, 11, 11, 'karakol', 'g', { t: 3 }); bina(m, 187, 236, 10, 11, 'itfaiye', 'g', { t: 2 }); serp(m, [[175, 250, 'jip'], [180, 250, 'jip'], [188, 250, 'kamyon'], [175, 255, 'car'], [181, 254, 'car'], [186, 255, 'kamyonet'], [193, 254, 'car'], [174, 248, 'bariyer'], [175, 248, 'bariyer'], [183, 248, 'bariyer'], [184, 248, 'bariyer']]);
  bina(m, 202, 236, 11, 11, 'apart', 'g', { t: 2, ad: 'Lale Apartmanı' }); bina(m, 214, 236, 11, 11, 'apart', 'g', { t: 2, ad: 'Çınar Apartmanı' }); bina(m, 202, 251, 23, 8, 'apart', 'k', { t: 2, ad: 'Bahar Sitesi' }); serp(m, [[203, 249, 'cop'], [223, 248, 'cop'], [212, 249, 'bankp'], [214, 249, 'saksi']]);
  serp(m, [[147, 265, 'car', { r: 1 }], [150, 265, 'car', { r: 1 }], [154, 265, 'kamyonet', { r: 1 }], [160, 265, 'car', { r: 1 }], [164, 265, 'car', { r: 1 }], [167, 266, 'cop']]); bina(m, 146, 271, 23, 16, 'avm', 'k', { t: 2 });
  m.rect(174, 265, 23, 23, 'grass').rect(184, 265, 3, 23, 'concrete').rect(174, 275, 23, 3, 'concrete').put(185, 276, 'heykel', { name: 'Kurtuluş Anıtı', say: 'Kaidede bir yazı: "Bu şehir sustuğu gün düşmedi. Sustuğu gün anlaşıldı."' });
  dik([[177, 267], [180, 270], [176, 272], [194, 268], [191, 271], [195, 273], [177, 280], [175, 285], [193, 281], [195, 286], [190, 268]], 'tree'); serp(m, [[182, 268, 'bankp'], [188, 268, 'bankp'], [182, 279, 'bankp'], [188, 279, 'bankp'], [178, 283, 'tent'], [180, 285, 'tent'], [192, 284, 'tent'], [190, 274, 'saksi'], [180, 274, 'saksi'], [180, 279, 'well', { name: 'Park çeşmesi', su: 1 }], [178, 286, 'bones']]);
  bina(m, 202, 265, 7, 9, 'eczane', 'k', { t: 2 }); bina(m, 210, 265, 8, 9, 'lokanta', 'k', { t: 2 }); bina(m, 219, 265, 7, 9, 'banka', 'k', { t: 2 }); bina(m, 202, 279, 7, 9, 'kitapci', 'g', { t: 2 }); bina(m, 210, 279, 8, 9, 'giyim', 'g', { t: 2 }); bina(m, 219, 279, 7, 9, 'hirdavat', 'g', { t: 2 }); serp(m, [[204, 275, 'cop'], [212, 276, 'cop'], [220, 275, 'barrel'], [216, 277, 'lastik'], [224, 276, 'bones']]);
  bina(m, 146, 293, 11, 11, 'apart', 'k', { t: 2, ad: 'Zambak Apartmanı' }); bina(m, 158, 293, 11, 11, 'apart', 'k', { t: 2, ad: 'Menekşe Apartmanı' }); m.rect(146, 305, 23, 7, 'grass'); dik([[148, 308], [153, 307], [159, 309], [165, 307]], 'tree'); serp(m, [[156, 308, 'bankp'], [162, 306, 'salincak'], [150, 306, 'cop']]);
  bina(m, 174, 293, 13, 12, 'kutuphane', 'k', { t: 2 }); bina(m, 189, 293, 8, 9, 'silahci', 'k', { t: 3 }); serp(m, [[175, 308, 'car'], [181, 307, 'kamyonet'], [190, 306, 'karavan'], [188, 310, 'cop'], [178, 310, 'lastik']]);
  bina(m, 202, 293, 23, 13, 'otel', 'k', { t: 2 }); serp(m, [[204, 308, 'car'], [210, 309, 'car'], [218, 308, 'jip'], [224, 307, 'cop']]);
  for (const x of [143, 171, 199, 227]) for (const y of [232, 262, 290]) serp(m, [[x + (y === 262 ? 3 : 2), y - (y === 262 ? 3 : 2), 'trafik']]); for (const y of [240, 250, 270, 282, 298, 308]) for (const x of [145, 173, 201, 225]) serp(m, [[x, y, 'pole']]);
  // sokakta kalan hayat
  serp(m, [[150, 261, 'car'], [156, 263, 'car'], [163, 261, 'kamyonet'], [176, 261, 'bus'], [188, 263, 'car'], [204, 261, 'car'], [209, 263, 'jip'], [216, 261, 'kamyon'], [142, 244, 'car', { r: 1 }], [170, 244, 'car', { r: 1 }], [198, 252, 'kamyonet', { r: 1 }], [226, 270, 'car', { r: 1 }], [170, 278, 'car', { r: 1 }], [198, 300, 'car', { r: 1 }], [152, 289, 'car'], [180, 290, 'car'], [212, 289, 'car'], [150, 231, 'car'], [186, 232, 'car'], [210, 231, 'kamyonet'], [140, 260, 'bariyer'], [140, 264, 'bariyer'], [139, 261, 'sandbag']]);

  // ================= ÜST MAHALLE =================
  m.zone(235, 226, 79, 84); for (const x of [240, 276, 311]) sokak(m, x, 234, x, 306); for (const y of [238, 290]) sokak(m, 240, y, 311, y); m.rect(232, 260, 1, 5, 'road');
  const SX = [[243, 10], [255, 9], [265, 9], [279, 10], [291, 9], [301, 8]];
  for (const [i, [x, w]] of SX.entries()) { evli(m, x, 226, w, 8, 'g', 3); if (i !== 1) evli(m, x, 243, w, 9, 'k', 3); evli(m, x, 267, w, 9, 'k', 3); if (i !== 4) evli(m, x, 278, w, 8, 'g', 3); evli(m, x, 295, w, 9, 'k', 3); }
  bina(m, 291, 279, 9, 7, 'market', 'g', { t: 3, ad: 'Mahalle Bakkalı' }); serp(m, [[255, 245, 'salincak'], [259, 245, 'salincak'], [262, 247, 'bankp'], [255, 249, 'bankp'], [260, 250, 'heykel']]);
  serp(m, [[246, 237, 'car'], [258, 239, 'car'], [283, 237, 'jip'], [296, 239, 'car'], [248, 261, 'car'], [262, 263, 'kamyonet'], [285, 261, 'car'], [300, 263, 'bus'], [250, 289, 'car'], [270, 291, 'car'], [286, 289, 'karavan'], [303, 291, 'car'], [239, 250, 'car', { r: 1 }], [275, 250, 'car', { r: 1 }], [310, 280, 'car', { r: 1 }], [275, 300, 'kamyonet', { r: 1 }], [254, 255, 'cop'], [289, 255, 'cop'], [253, 306, 'cop'], [278, 306, 'well', { name: 'Bahçe tulumbası', su: 1 }]]);
  for (const x of [252, 264, 288, 300]) for (const y of [236, 265, 288]) serp(m, [[x, y, 'pole']]);

  // ================= LİMAN MAHALLESİ =================
  m.zone(20, 230, 93, 84); sokak(m, 40, 234, 40, 306); sokak(m, 103, 234, 103, 296); m.rect(44, 234, 56, 25, 'concrete').rect(44, 266, 56, 20, 'concrete');
  for (const [x, y, w, h, y2, ad] of [[45, 236, 16, 11, 'g', 'Liman Deposu 1'], [64, 236, 16, 11, 'g', 'Liman Deposu 2'], [83, 236, 15, 11, 'g', 'Buzhane'], [45, 272, 16, 11, 'k', 'Liman Deposu 3'], [64, 272, 14, 11, 'k', 'Gümrük']]) bina(m, x, y, w, h, 'depob', y2, { t: 1, ad }); bina(m, 82, 272, 15, 10, 'lokanta', 'k', { t: 1, ad: 'Balıkçılar Lokali' });
  serp(m, [[46, 250, 'konteyner'], [52, 250, 'konteyner'], [46, 254, 'konteyner'], [60, 251, 'konteyner'], [66, 254, 'konteyner'], [74, 250, 'kamyon'], [84, 251, 'konteyner'], [90, 254, 'konteyner'], [94, 249, 'kamyonet'], [60, 256, 'cop'], [80, 255, 'barrel'], [81, 255, 'barrel'], [46, 267, 'car'], [56, 268, 'kamyon'], [70, 267, 'konteyner'], [88, 267, 'car'], [96, 268, 'bankp']]);
  for (const [x, y] of [[106, 236], [106, 246], [106, 268], [106, 278], [106, 288]]) bina(m, x, y, 7, 7, 'kulube', 'b', { t: 1, ad: 'Balıkçı kulübesi' });
  bina(m, 24, 236, 9, 8, 'ev', 'd', { t: 1 }); bina(m, 25, 248, 9, 9, 'ev', 'd', { t: 1 }); bina(m, 26, 266, 9, 8, 'market', 'd', { t: 1, ad: 'Liman Bakkalı' }); bina(m, 24, 278, 10, 9, 'ev', 'd', { t: 1 }); serp(m, [[36, 240, 'cop'], [22, 246, 'odun'], [38, 270, 'car', { r: 1 }]]);
  sokak(m, 40, 290, 100, 290); m.rect(44, 294, 34, 18, 'field'); for (let y = 295; y < 311; y += 2) for (let x = 45; x < 77; x++) if (x % 8 && hash(x, y, 330) > 0.25) m.put(x, y, 'ekin2'); bina(m, 82, 294, 11, 9, 'ev', 'k', { t: 1, ad: 'Çiftlik Evi' }); bina(m, 82, 306, 10, 7, 'depob', 'd', { t: 1, ad: 'Ambar' }); serp(m, [[79, 296, 'traktor'], [95, 305, 'well', { name: 'Kuyu', su: 1 }], [47, 292, 'cart'], [62, 292, 'tomruk']]);
  bina(m, 24, 294, 12, 10, 'ev', 'd', { t: 1 }); m.rect(22, 306, 15, 7, 'grass'); for (let i = 0; i < 12; i++) serp(m, [[23 + (i % 6) * 2, 307 + (i / 6 | 0) * 3, 'grave']]);
  // nehir köprüsü ve iskele
  m.org(0, 0); for (let y = 260; y < 265; y++) for (let x = 108; x < 138; x++) { if (m.g[y][x] === 'water' || m.g[y][x] === 'ford') m.g[y][x] = 'wood'; } for (let x = 108; x < 138; x++) for (const y of [259, 265]) if (m.g[y][x] === 'water') m.put(x, y, 'fence', { r: 1 }); serp(m, [[117, 261, 'car'], [128, 263, 'jip']]);

  // ---- SAKİNLER ----
  const S1 = ['suskun', 'suskun', 'suskun', 'kosucu', 'cigirtkan'], S2 = ['suskun', 'suskun', 'kosucu', 'cigirtkan', 'tukuren'], S3 = ['suskun', 'kosucu', 'tukuren', 'dev', 'cigirtkan'];
  serpDusman(m, 'karaagac', 6, S1, 0); serpDusman(m, 'bag', 2, ['suskun'], 0); serpDusman(m, 'tesis', 4, S2, 1); serpDusman(m, 'cadirkent', 5, S2, 1); serpDusman(m, 'kosk', 3, S3, 2); serpDusman(m, 'liman', 16, S1, 1); serpDusman(m, 'sehir', 30, S2, 2); serpDusman(m, 'ust', 22, S3, 3);
  // Yapı üstüne denk gelen eski yaratıklar en yakın boş kareye kayar
  for (const n of m.foes) if (m.blocked(n.x, n.y)) { dis: for (let r = 1; r < 12; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (!m.blocked(n.x + a, n.y + b) && !m.rooms.some(q => n.x + a > q.x && n.y + b > q.y && n.x + a < q.x + q.w && n.y + b < q.y + q.h)) { n.x += a; n.y += b; break dis; } }
  m.org(0, 0);
}
GANIMET.bagbahce = [['uzum', 10, 1, 3], ['tohum', 2, 1, 1]];
