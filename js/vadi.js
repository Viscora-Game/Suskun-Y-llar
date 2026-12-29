'use strict';
// Savaşsız çözümler, bölge boss'ları, ölen yoldaşın yerine gelen adaylar ve ek eşyalar. (Veri ve hikâye; davranış baris.js'te.)

// ---------- EK EŞYALAR ----------
Object.assign(ITEMS, {
  kazma: { n: 'Madenci Kazması', type: 'weapon', melee: 1, dmg: [11, 17], ap: 4, w: 3.4, noise: 6, kan: 15, sers: 15, v: 62, d: 'Sivri ucu zırhı da taşı da deler.' },
  orak: { n: 'Orak', type: 'weapon', melee: 1, dmg: [6, 9], ap: 2, w: 0.9, noise: 1, kan: 40, v: 32, d: 'Hızlı ve sessiz. Açtığı yara kapanmaz.' },
  zincir: { n: 'Ağır Zincir', type: 'weapon', melee: 1, dmg: [7, 11], ap: 3, reach: 2, w: 3, noise: 9, sers: 25, v: 44, d: 'İki metreye yetişir. Şıngırtısı da yetişir.' },
  nacak: { n: 'Nacak', type: 'weapon', melee: 1, dmg: [6, 10], ap: 2, w: 1.1, noise: 2, kan: 12, v: 36, d: 'Hafif balta. Bir turda üç kez savrulur.' },
  zipkin: { n: 'Zıpkın', type: 'weapon', melee: 1, dmg: [11, 16], ap: 4, reach: 2, w: 2, noise: 2, kan: 30, v: 85, d: 'Çengelli uç girdiği gibi çıkmaz.' },
  pence: { n: 'Ayı Pençesi', type: 'weapon', melee: 1, dmg: [8, 12], ap: 2, w: 1.2, noise: 1, kan: 35, v: 130, d: 'Koca Yaralı\'nın dört tırnağı. Yumruk ustalığıyla güçlenir.' },
  kasket: { n: 'Şoför Kasketi', type: 'bas', def: 1, w: 0.3, kac: 8, v: 90, d: '1 hasar düşürür. Düşman isabeti 8 azalır.' },
  aymaske: { n: 'Yüzsüz Maske', type: 'yuz', def: 1, w: 0.4, ses: 0.8, sakin: 15, v: 120, d: '1 hasar düşürür, sesini boğar. Suskunları yatıştırma şansı +15.' },
  bal: { n: 'Bal Kavanozu', type: 'food', food: 20, w: 0.5, v: 12, d: 'Açlığı 20 azaltır. Ayılar da bilir.' },
  ekmek: { n: 'Somun Ekmek', type: 'food', food: 26, w: 0.4, v: 5, d: 'Açlığı 26 azaltır. Bir günden fazla beklemez denir, bekler.' },
  cay: { n: 'Çay Tenekesi', type: 'food', food: 4, yor: 35, w: 0.3, v: 9, d: 'Yorgunluğu 35 azaltır.' },
  sis: { n: 'Sis Tüpü', type: 'use', w: 0.5, v: 20, heal: 0, d: 'Dövüşte iki tur sis: herkesin isabeti düşer, kaçış şansı çok artar.' },
  siringa: { n: 'Dürtü Şırıngası', type: 'use', w: 0.1, v: 18, heal: 6, d: 'Dövüşte +4 AP ve 6 can. Sonra yorar.' },
  bileme: { n: 'Bileği Taşı', type: 'mat', w: 0.6, v: 10, d: 'Yakın dövüş silahının durumunu 40 düzeltir. Çantada silahı seç.' },
  zil: { n: 'Küçük Çan', type: 'key', w: 0.2, v: 40, d: 'Suskunlara cevap verirken çalınır. Yatıştırma şansı +12.' },
  duduk: { n: 'Teneke Düdük', type: 'key', w: 0.1, v: 40, d: 'İki notası eksik. Hayvanları ürkütür, eski türküleri tamamlar.' },
});
Object.assign(FAM, { kazma: 'agir', orak: 'bicak', zincir: 'agir', nacak: 'agir', zipkin: 'bicak', pence: 'yumruk' });
EKIPMAN[0].push('orak', 'nacak'); EKIPMAN[1].push('zincir', 'orak', 'nacak'); EKIPMAN[2].push('kazma', 'zincir');
{ const G_ = GANIMET; G_.ev.push(['ekmek', 5, 1, 2], ['cay', 3, 1, 1]); G_.mutfak.push(['ekmek', 6, 1, 2], ['cay', 4, 1, 1], ['bal', 2, 1, 1]); G_.orman.push(['bal', 2, 1, 1]); G_.sanayi.push(['bileme', 3, 1, 1]); G_.asker.push(['sis', 3, 1, 2], ['siringa', 2, 1, 1]); G_.hastane.push(['siringa', 4, 1, 2]); G_.canta.push(['ekmek', 4, 1, 1], ['cay', 3, 1, 1]); G_.arac.push(['bileme', 2, 1, 1]); }
RECIPES.push({ out: 'nacak', q: 1, need: { odun: 1, hurda: 4 } }, { out: 'zincir', q: 1, need: { hurda: 9 } }, { out: 'sis', q: 1, need: { barut: 1, bez: 1, hurda: 1 } }, { out: 'bileme', q: 1, need: { hurda: 2, odun: 1 } }, { out: 'siringa', q: 1, need: { alkol: 2, ot: 2 } });

// ---------- BOSS'LAR ----------
// bolge: isteğe bağlı bölge boss'u, kaçılabilir. ozel: baris.js'teki kendine özgü hamlesi. odul: ölünce ya da barışınca kalan parça
Object.assign(FOES, {
  madenci: { n: 'Kör Usta', hp: 92, s: { str: 8, agi: 2, per: 1, cha: 0 }, w: { n: 'Kazma', melee: 1, dmg: [10, 15], ap: 4, noise: 0, kan: 20 }, ap: 8, monster: 1, boss: 1, bolge: 1, ozel: 'gocuk', def: 2, xp: 130, odul: ['kazma', 2] },
  bogulan: { n: 'Dipteki', hp: 84, s: { str: 6, agi: 3, per: 2, cha: 0 }, w: { n: 'Uzun kol', melee: 1, dmg: [9, 14], ap: 4, noise: 0, reach: 2 }, ap: 8, monster: 1, boss: 1, bolge: 1, ozel: 'cek', def: 1, xp: 120, odul: ['zipkin', 2] },
  sofor: { n: 'Son Şoför', hp: 88, s: { str: 6, agi: 4, per: 2, cha: 0 }, w: { n: 'Direksiyon', melee: 1, dmg: [9, 14], ap: 4, noise: 0, sers: 25 }, ap: 8, monster: 1, boss: 1, bolge: 1, ozel: 'korna', def: 1, xp: 130, odul: ['kasket', 2] },
  yuzsuz: { n: 'Yüzsüz', hp: 62, s: { str: 5, agi: 6, per: 3, cha: 0 }, w: { n: 'İnce eller', melee: 1, dmg: [7, 10], ap: 4, noise: 0, kan: 20 }, ap: 8, monster: 1, boss: 1, bolge: 1, ozel: 'suret', def: 1, xp: 150, odul: ['aymaske', 2] },
  suret: { n: 'Boş yüz', hp: 9, s: { str: 3, agi: 6, per: 1, cha: 0 }, w: { n: 'İnce eller', melee: 1, dmg: [4, 7], ap: 4, noise: 0 }, ap: 8, monster: 1, xp: 4 },
  yarali: { n: 'Koca Yaralı', hp: 120, s: { str: 10, agi: 4, per: 3, cha: 0 }, w: { n: 'Pençe', melee: 1, dmg: [13, 19], ap: 5, noise: 0, kan: 40 }, ap: 9, hayvan: 1, boss: 1, bolge: 1, ozel: 'kudur', def: 2, xp: 170, odul: ['pence', 2] },
});
const BOSSLAR = { madenci: 'maden', bogulan: 'gol', sofor: 'araclar', yuzsuz: 'taskoy', yarali: 'orman', ana: 'hastane' };
const BOSS_YER = id => BOSSLAR[id] === 'orman' ? 'Kuzeydoğu ormanı' : WORLD[BOSSLAR[id]].n;
const BOSS_SOZ = { madenci: '"Vardiya bitti mi?"', bogulan: '"Bir dörtlük kaldı..."', sofor: '"Herkes bindi mi?"', yuzsuz: '"Benim adım neydi?"', yarali: '(Karda yarım pençe izi)', ana: '"Doktor Aral. Doktor Aral."' };
HAYVAN.push('yarali');
const bossBitti = id => id === 'ana' ? !!F().anaOldu : !!F()['bs_' + id];
function bossSavas(id) { F()['bk_' + id] = 1; G.fightGroup('bs_' + id); }
function bossHuzur(id) {
  const d = FOES[id]; F()['bs_' + id] = 2; codex(id); G.banish('bs_' + id); gainXp(d.xp); usta('konusma', 12); ekle(d.odul[0], d.odul[1]); give('kirik', 3); trustAll(5); isSay('kill', id);
}
Object.assign(SPEAK, { madenci: 'Kör Usta', bogulan: 'Dipteki', sofor: 'Son Şoför', yuzsuz: 'Yüzsüz', yarali: 'Koca Yaralı', ana: 'Ana Koro', cigirtkan: 'Çığırtkan', kosucu: 'Koşucu', dev: 'Yığın', tukuren: 'Tüküren', kurt: 'Kurt', ayi: 'Ayı' });
Object.assign(CODEX, {
  madenci: { g: 'Boss', n: 'Kör Usta', t: 'Karadamar\'da on dokuz kişilik vardiyanın ustası. Elli yıldır aynı damarı kazıyor.\n\nDövüşte: yere vurup taş düşürür. Turuncu yanan karelerden çık.\n\nSavaşsız: ona vardiyanın bittiğini söyle. Defterdeki on dokuz adı okursan inanır.' },
  bogulan: { g: 'Boss', n: 'Dipteki', t: 'Sis Gölü\'nün kuzey kıyısında, türküyü yarım bırakan kayıkçı.\n\nDövüşte: beş metre öteden bile tutup yanına çeker. Dağınık durun.\n\nSavaşsız: türkünün son dörtlüğünü çal. Bir düdük yeter.' },
  sofor: { g: 'Boss', n: 'Son Şoför', t: 'Tahliye otobüsünün şoförü. Annesinin sesine kapıyı açtı.\n\nDövüşte: korna çalıp yolcularını çağırır. Uzun sürerse kalabalıklaşır.\n\nSavaşsız: ona herkesin indiğini söyle. Son notunu okuduysan ne duymak istediğini bilirsin.' },
  yuzsuz: { g: 'Boss', n: 'Yüzsüz', t: 'Taş Köy adını sildi ki kimse çağıramasın. O, kendi adını da sildi.\n\nDövüşte: yarı cana inince çoğalır ve yer değiştirir. Gerçeğinin canı fazladır.\n\nSavaşsız: ona bir ad ver.' },
  yarali: { g: 'Boss', n: 'Koca Yaralı', t: 'Kuzeydoğu ormanının ayısı. Yüzündeki üç iz, onu vurmayı deneyen son avcıdan kaldı.\n\nDövüşte: yaralanınca kudurur, daha hızlı saldırır. Ateşten korkar: yanan yer onu durdurur.\n\nSavaşsız: bal ya da dört parça et bırak ve yavaşça çekil.' },
  ana: { g: 'Boss', n: 'Ana Koro', t: 'Hastanenin bütün hastaları, tek bir gövde. Anons her çaldığında kıpırdıyor.\n\nDövüşte: iki metreye uzanan kollar ve beş metrelik çığlık. Yayılın.\n\nSavaşsız: danışmadaki anons masasını onar ve doktorun mesaisini bitir.' },
  yatistir: { g: 'Hayatta kalma', n: 'Dövüşmeden çözmek', t: 'Bir Suskun\'a dokununca ne yapacağın sorulur. Tekrarladığı cümleye doğru cevabı verirsen durur. Uyku Otu bunu kesinleştirir.\n\nKurda ve ayıya et at ya da büyük görün.\n\nDövüş başladıktan sonra da el simgesiyle konuşabilirsin: yaralı ve yalnız kalan daha çabuk ikna olur. Yatıştırdığın düşman, öldürdüğün kadar deneyim verir.' },
  aday: { g: 'Hayatta kalma', n: 'Boş kalan yer', t: 'Bir yoldaşın ölür ya da giderse yerine birini bulabilirsin. Son Ocak, Karavan Pazarı, Cam Bahçe, Yedinci Gar ve Nehir Rıhtımı\'nda yola çıkmaya hazır biri olur.\n\nHer kayıp için bir kişi. Hepsinin bir isteği var ve sana kendiliğinden güvenmezler.' },
});

Object.assign(DLG, {
  bs_madenci: { w: 'madenci', t: 'Kamburu çıkmış dev bir adam, göçüğün yanındaki kayaya vuruyor. Yüzünde göz yok, yalnızca baretin gölgesi. Durmadan soruyor: "Vardiya bitti mi?"', fx: () => codex('madenci'), o: [
    { t: '(On dokuz adı defterden tek tek oku.) "Vardiya bitti."', if: () => S.notes.includes('maden'), go: 'bs_madenci_iyi' },
    { t: '"Bitti usta. Yukarı çık."', if: () => !S.notes.includes('maden'), chk: ['cha', 8], go: 'bs_madenci_iyi', fail: 'bs_madenci_kotu' },
    { t: '(Silahını çek.)', fx: () => bossSavas('madenci') }, { t: '(Sessizce uzaklaş.)' }] },
  bs_madenci_iyi: { w: 'madenci', t: '"On dokuz," diyor. "Tamam. Hepsi tamam." Kazmasını duvara dayıyor, baretini çıkarıp göğsüne tutuyor ve olduğu yere oturuyor. Bir daha kalkmıyor.', fx: () => bossHuzur('madenci'), o: [{ t: 'Kazmayı al.' }] },
  bs_madenci_kotu: { w: 'madenci', t: '"Yalan. Zil çalmadı." Kazma omzuna kalkıyor.', o: [{ t: 'Hazır ol!', fx: () => bossSavas('madenci') }, { t: 'Koş!', chk: ['agi', 5], go: 'bs_kactin', fail: 'bs_yetisti' }] },
  bs_bogulan: { w: 'bogulan', t: 'Sazların arasında, boyunu aşan kollarıyla biri duruyor. Üstünden su süzülüyor. Aynı ezgiyi mırıldanıyor ve hep aynı yerde susuyor: "Bir dörtlük kaldı..."', fx: () => codex('bogulan'), o: [
    { t: '(Düdükle türkünün sonunu çal.)', if: () => has('duduk'), go: 'bs_bogulan_iyi' },
    { t: '(Umar\'dan duyduğun son dörtlüğü söyle.)', if: () => F().golBitti === 1, go: 'bs_bogulan_iyi' },
    { t: '(Sonunu uydur, sesin titremeden söyle.)', chk: ['cha', 7], go: 'bs_bogulan_iyi', fail: 'bs_bogulan_kotu' },
    { t: '(Silahını çek.)', fx: () => bossSavas('bogulan') }, { t: '(Kıyıdan uzaklaş.)' }] },
  bs_bogulan_iyi: { w: 'bogulan', t: 'Son nota sisin içinde asılı kalıyor. Uzun kollar yavaşça iniyor. "Böyleymiş," diyor. "Unutmuştum." Suya yürüyor. Göl kapanıyor, sis ilk kez aralanıyor.', fx: () => bossHuzur('bogulan'), o: [{ t: 'Kıyıda bıraktığını al.' }] },
  bs_bogulan_kotu: { w: 'bogulan', t: '"Öyle bitmiyordu." Parmakları suyun içinden sana uzanıyor.', o: [{ t: 'Hazır ol!', fx: () => bossSavas('bogulan') }, { t: 'Koş!', chk: ['agi', 5], go: 'bs_kactin', fail: 'bs_yetisti' }] },
  bs_sofor: { w: 'sofor', t: 'Otobüsün önünde kasketli biri dimdik bekliyor. Elleri havada, görünmeyen bir direksiyonu tutuyor. "Herkes bindi mi? Kapıyı kapatıyorum. Herkes bindi mi?"', fx: () => codex('sofor'), o: [
    { t: '"Annen inmiş. Herkes indi. Kapıyı kapatabilirsin."', if: () => S.notes.includes('tahliye'), go: 'bs_sofor_iyi' },
    { t: '"Son durak burası."', if: () => !S.notes.includes('tahliye'), chk: ['cha', 8], go: 'bs_sofor_iyi', fail: 'bs_sofor_kotu' },
    { t: '(Silahını çek.)', fx: () => bossSavas('sofor') }, { t: '(Otobüsün arkasından dolaş.)' }] },
  bs_sofor_iyi: { w: 'sofor', t: 'Elleri direksiyondan ayrılıyor. "Son durak," diye tekrarlıyor. Kasketini çıkarıp sana uzatıyor. Sonra otobüsün basamağına oturup başını cama yaslıyor.', fx: () => bossHuzur('sofor'), o: [{ t: 'Kasketi al.' }] },
  bs_sofor_kotu: { w: 'sofor', t: '"Biletin yok." Korna sesi göğsünden geliyor. Arabaların içinde bir şeyler kıpırdıyor.', o: [{ t: 'Hazır ol!', fx: () => bossSavas('sofor') }, { t: 'Koş!', chk: ['agi', 5], go: 'bs_kactin', fail: 'bs_yetisti' }] },
  bs_yuzsuz: { w: 'yuzsuz', t: 'Heykelin yanında duruyor. Üstü başı düzgün, saçları taranmış. Yüzünün olması gereken yerde pürüzsüz, bomboş bir maske var. "Benim adım neydi?"', fx: () => codex('yuzsuz'), o: [
    { t: '"Bilmiyorum. Ama sana bir ad verebilirim."', if: () => S.notes.includes('taskoy'), go: 'bs_yuzsuz_ad' },
    { t: '(Rastgele bir ad söyle.)', if: () => !S.notes.includes('taskoy'), chk: ['cha', 9], go: 'bs_yuzsuz_iyi', fail: 'bs_yuzsuz_kotu' },
    { t: '(Silahını çek.)', fx: () => bossSavas('yuzsuz') }, { t: '(Gözünü ayırmadan geri çekil.)' }] },
  bs_yuzsuz_ad: { w: 'yuzsuz', t: '"Bir ad," diyor. Köyün bütün kapıları aynı anda gıcırdıyor. "Kimin adı?"', o: [
    { t: '"Lale."', if: () => F().ciftlikBitti, go: 'bs_yuzsuz_iyi' }, { t: () => `"${S.name}. Benimkini al, ikimize de yeter."`, fx: () => trustAll(4), go: 'bs_yuzsuz_iyi' }, { t: '"Taş."', go: 'bs_yuzsuz_iyi' }] },
  bs_yuzsuz_iyi: { w: 'yuzsuz', t: 'Adı fısıldıyor. Bir daha. Üçüncüde maske ortasından çatlayıp düşüyor. Altında sıradan, yorgun, ağlayan bir yüz var. "Teşekkür ederim," diyor ve köyden çıkan yola doğru yürüyor.', fx: () => bossHuzur('yuzsuz'), o: [{ t: 'Maskeyi yerden al.' }] },
  bs_yuzsuz_kotu: { w: 'yuzsuz', t: '"O benim değil. O senin de değil." Heykelin gölgesinden bir tane daha çıkıyor.', o: [{ t: 'Hazır ol!', fx: () => bossSavas('yuzsuz') }, { t: 'Koş!', chk: ['agi', 6], go: 'bs_kactin', fail: 'bs_yetisti' }] },
  bs_yarali: { t: 'Çamların arasında bir tepe kıpırdıyor. Tepe değil. Sırtında kar, yüzünde üç eski yara. Seni gördü. Henüz karar vermedi.', fx: () => codex('yarali'), o: [
    { t: 'Bal kavanozunu aç ve yere bırak.', if: () => has('bal'), fx: () => take('bal'), go: 'bs_yarali_iyi' }, { t: 'Dört parça et bırak.', if: () => has('et', 4), fx: () => take('et', 4), go: 'bs_yarali_iyi' },
    { t: 'Gözünü kaçır, yavaşça yana yürü.', chk: ['per', 8], go: 'bs_yarali_iyi', fail: 'bs_yarali_kotu' }, { t: '(Silahını çek.)', fx: () => bossSavas('yarali') }, { t: '(Geldiğin yoldan dön.)' }] },
  bs_yarali_iyi: { t: 'Burnunu kaldırıyor, uzun uzun kokluyor. Sonra sana sırtını dönüyor. Bir ayının verebileceği en büyük söz bu. Ağacın dibinde, kopmuş pençesinin gömülü olduğu eski bir av kapanı duruyor.', fx: () => bossHuzur('yarali'), o: [{ t: 'Pençeyi al, izini bırak.' }] },
  bs_yarali_kotu: { t: 'Bir dal kırılıyor. Koca Yaralı arka ayaklarının üstüne kalkıyor ve güneşi kapatıyor.', o: [{ t: 'Hazır ol!', fx: () => bossSavas('yarali') }, { t: 'Koş!', chk: ['agi', 6], go: 'bs_kactin', fail: 'bs_yetisti' }] },
  bs_kactin: { t: 'Ardına bakmadan koşuyorsunuz. Ses arkanızda küçülüyor. Peşinizden gelmedi.', o: [{ t: 'Soluklan.' }] },
  bs_yetisti: { t: 'Ayağın takılıyor. Döndüğünde gölgesi üstünde.', fx: () => { hero().hp = Math.max(1, hero().hp - 5); }, o: [{ t: 'Dövüş.', fx: () => { const a = G.actors.filter(q => q.kind === 'foe' && /^bs_/.test(q.g)).sort((p, q) => cheb(p, G.hero()) - cheb(q, G.hero()))[0]; if (a) bossSavas(a.g.slice(3)); } }] },
  bs_son: { t: 'Ses kesiliyor. Bölge ilk kez gerçekten sessiz. Bu, alışık olduğunuz sessizlik değil.', o: [{ t: 'Etrafı ara.' }] },

  // ---- Hastane: Ana Koro'yu uyandırmadan bitirmek ----
  anons: { t: () => F().anaOldu ? 'Anons masası sustu. Mikrofonun ışığı sönük.' : F().anonsOnar ? 'Mikrofonun ışığı yanıyor. Hoparlörler nefes alır gibi hışırdıyor.' : 'Danışmanın anons masası. Kablosu kopmuş ama hoparlör yine de aynı adı çağırıyor: "Doktor Aral. Doktor Aral."', o: [
    { t: 'Kabloyu onar. (3 Hurda)', if: () => !F().anaOldu && !F().anonsOnar && has('hurda', 3), fx: () => { take('hurda', 3); F().anonsOnar = 1; usta('tamir', 4); }, go: 'anons' },
    { t: '"Doktor Aral, mesainiz bitti."', if: () => F().anonsOnar && !F().anaOldu && S.notes.includes('hastane'), go: 'anons_iyi' },
    { t: '"Bütün hastalar taburcu edildi."', if: () => F().anonsOnar && !F().anaOldu && !S.notes.includes('hastane'), chk: ['cha', 8], go: 'anons_iyi', fail: 'anons_kotu' }, { t: 'Dokunma.' }] },
  anons_iyi: { t: 'Sesin bütün koridorlarda yankılanıyor. Doğu kanadında yüzlerce ayak aynı anda kıpırdıyor. Çığlık yok. Yataklar gıcırdıyor, sonra sırayla bir iç çekiş. Koca gövde uykusunda dağılıyor.', fx: () => { codex('ana'); G.banish('ana'); F().anaOldu = 1; gainXp(180); usta('konusma', 14); }, o: [{ t: 'Mikrofonu kapat.', go: 'ana_son' }] },
  anons_kotu: { t: 'Hoparlör bir an susuyor. Sonra doğu kanadından yüzlerce ses birden cevap veriyor: "Hayır."', o: [{ t: 'Geliyor!', fx: () => G.fightGroup('ana') }] },

  // ---- Hikâye dövüşlerinin savaşsız yolları ----
  kule_sus: { w: 'yanki', t: '"..."\n\nSenin yüzünle sana bakıyor ve ağzını açıyor. Söyleyecek yeni bir şey bulamıyor. "Bunu," diyor sonunda, "hiç duymamıştım." Camın arkasındaki iki şekil, radyo gibi yavaşça kısılıyor.', fx: () => { F().yankiSavas = 1; F().yankiBitti = 1; codex('yanki'); G.banish('yanki'); gainXp(80); }, o: [{ t: 'Nefes al.' }] },
  kule_tekrar: { w: 'yanki', t: '"Bunu dün de söyledin." Söylememiştin. Ama artık emin değilsin. Kapı arkandan kapanıyor.', o: [{ t: '(Fişi çek)', fx: () => yankiFight() }] },
  edo_ninni: { w: 'edo', t: 'Kapıyı açmadan mı? ... Ninnisini biliyorum. Annesi söylerdi. Üç gündür kapıyı dinliyorum da, bir kere olsun cevap vermedim.', o: [
    { t: '(Uyku Otu\'nu kapının altından tüttür, Edo söylesin.)', if: () => has('ot'), fx: () => take('ot'), go: 'edo_sustu' }, { t: 'Söyle Edo. Ben yanındayım.', chk: ['cha', 5], go: 'edo_sustu', fail: 'edo_olmadi' }, { t: 'Vazgeç, kapıyı açalım.', fx: () => barn() }] },
  edo_sustu: { w: 'edo', t: 'Söylüyor. Sesi çatlıyor ama durmuyor. İçeriden "Dede? Kapıyı..." geliyor ve cümle ilk kez yarıda kalıyor. Sonra ikinci ses de susuyor. Edo alnını kapıya dayıyor. "Uyudu," diyor.', fx: () => { F().edoNinni = 1; F().ciftlikBitti = 1; G.banish('ahir'); gainXp(55); trust('mira', 10); trust('toren', 4); }, o: [{ t: '(Bir süre sessizce bekle.)', go: 'edo_son' }] },
  edo_olmadi: { w: 'edo', t: 'Sesi ilk dizede kırılıyor. İçeriden biri kapıya vuruyor. Bir kez daha, daha sert. Menteşe atıyor.', o: [{ t: 'Geri çekil Edo!', fx: () => barn() }] },
  maden_cevap: { t: 'Taşa vuruyorsun: üç uzun, bir kısa. Duraklama. Sonra hızlı bir cevap, soldan, daha alçaktan. Eski havalandırma bacası. Ağzı yalnızca iki kalasla kapalı.', fx: () => { F().madenAcik = 1; gainXp(55); G.refresh(); }, o: [{ t: 'Kalasları sök, elini uzat.', go: 'dova_ilk' }] },
  maden_toz: { t: 'Yere yapışıyorsunuz. Tozun içinden üç gölge çıkıyor, patlamanın yankısına doğru, dereye yürüyorlar. Ayaklarından biri elinin bir karış yanına basıyor. Sonra gidiyorlar.', fx: () => { F().madenPatla = 1; F().madenAcik = 1; G.banish('madenic'); gainXp(45); G.refresh(); }, o: [{ t: 'Göçüğe gir.', go: 'dova_ilk' }] },
  can_sar: { t: 'Çanın dilini iki elinle tutup keçeyi yeniden sarıyorsun. Titreşim kemiklerinde sönüyor. Kalkan Suskunlar bir an duruyor, sonra birer birer çöküyor.', fx: () => { G.huzur('kutsal', 60); }, o: [{ t: 'Yavaşça uzaklaş.' }] },
  can_gec: { t: 'Çanın dili elini eziyor. Bir vuruş daha. Artık hepsi ayakta.', fx: () => { hero().hp = Math.max(1, hero().hp - 6); }, o: [{ t: 'Dövüş!', fx: () => G.fightGroup('kutsal') }] },
  ayna_say: { t: 'Kollarını indiriyorsun. "Beni de say," diyorsun. "Ama bir kere." Üç el havada duruyor. Çocuk parmağını kaldırıyor: "Bir." Eller camın içine geri çekiliyor. Ayna ince bir çizgiyle çatlıyor.', fx: () => { F().aynaBitti = 1; F().aynaSavas = 1; codex('yanki'); G.banish('ayna'); gainXp(120); }, o: [{ t: 'Yaklaş.', go: 'ayna' }] },
  ayna_yok: { t: '"Saydım bile." Eller bileğini kavrıyor.', o: [{ t: 'Savun!', fx: () => { F().aynaSavas = 1; codex('yanki'); G.fightGroup('ayna'); } }] },

  // ---- Yolda karşılaşma: Suskun ve hayvan ----
  kars_can: { w: () => G.kars.w, t: () => G.kars.t, o: () => kmSec() },
  kars_sus: { w: () => G.kars.w, t: () => G.kars.son, fx: () => { G.huzur(G.kars.g, G.kars.xp, 1); usta('konusma', 4); codex('yatistir'); }, o: [{ t: 'Sessizce devam et.' }] },
  kars_ters: { w: () => G.kars.w, t: () => G.kars.hay ? 'Kulakları yatıyor. Üstüne geliyor.' : 'Cümlesi yarıda kesiliyor. Göğsündeki yarık açılıyor. Yanlış cevap.', o: [{ t: 'Dövüş.', fx: () => G.fightGroup(G.kars.g) }, { t: 'Koş!', fx: () => G.kacis(G.kars.g) }] },
});
// Suskunların tekrarladığı cümleler ve onları durduran cevap
const CUMLE = [
  ['Ocağı kapattın mı?', 'Kapattım. Sen yat.'], ['Anahtar paspasın altında.', 'Buldum. Kapıyı kilitledim.'], ['Geç kaldın.', 'Geldim işte. Buradayım.'], ['Üşüdün mü?', 'Üşümedim. Hırkam üstümde.'], ['Kim o?', 'Yabancı değil.'], ['Yarın gidelim mi?', 'Gideriz. Söz.'], ['Işığı açık bırak.', 'Açık. Sabaha kadar yanacak.'], ['Beni bekle.', 'Bekliyorum. Acele etme.'],
  ['Mektup geldi mi?', 'Geldi. İyiymişler.'], ['Bir tabak daha koyayım.', 'Doydum. Eline sağlık.'], ['Tren kaçta?', 'Kalktı. Artık koşmana gerek yok.'], ['Sesini çok özledim.', 'Buradayım. Duyuyorsun.'], ['Kapıyı çalan var.', 'Ben baktım. Kimse yok.'], ['Uyudun mu?', 'Uyuyorum. Sen de uyu.'],
];
const sakinEk = () => (has('zil') ? 12 : 0) + (hero().yuz && hero().yuz.id === 'aymaske' ? 15 : 0);
function kmSec() {
  const K = G.kars, z = [K.hay ? 'str' : 'cha', Math.max(2, K.zor - Math.floor(sakinEk() / 12))], o = [];
  if (!K.hay) { o.push({ t: `"${K.c[1]}"`, chk: z, go: 'kars_sus', fail: 'kars_ters' }); if (has('ot')) o.push({ t: 'Uyku Otu yak ve cevap ver. (1 Uyku Otu)', fx: () => take('ot'), go: 'kars_sus' }); }
  else { const n = K.et; if (has('et', n)) o.push({ t: `Et at ve geri çekil. (${n} Et)`, fx: () => take('et', n), go: 'kars_sus' }); if (K.ayi && has('bal')) o.push({ t: 'Bal kavanozunu bırak.', fx: () => take('bal'), go: 'kars_sus' }); if (has('duduk')) o.push({ t: 'Düdüğü çal.', chk: ['per', Math.max(2, K.zor - 2)], go: 'kars_sus', fail: 'kars_ters' }); o.push({ t: 'Kollarını aç, bağırmadan üstüne yürü.', chk: z, go: 'kars_sus', fail: 'kars_ters' }); }
  o.push({ t: K.gafil ? 'Fark etmeden saldır.' : 'Dövüş.', fx: () => G.fightGroup(K.g, { surprise: K.gafil }) });
  o.push(K.yakin ? { t: 'Koş!', fx: () => G.kacis(K.g) } : { t: 'Uzak dur.' }); return o;
}
// Var olan konuşmalara yeni seçenek ekler (en sondaki "uzaklaş" seçeneğinden önce)
function secEkle(id, ...L) { const n = DLG[id], e = n.o; n.o = () => { const o = typeof e === 'function' ? e() : e; return [...o.slice(0, -1), ...L, o[o.length - 1]]; }; }
secEkle('kule_ses', { t: '"Bana ilk kez söyleyeceğin bir şey söyle."', chk: ['cha', 6], go: 'kule_sus', fail: 'kule_tekrar' }, { t: '(Yayın defterindeki adları ona oku.)', if: () => S.notes.includes('kule'), go: 'kule_sus' });
secEkle('edo_kabul', { t: 'Kapıyı açmasak? Belki sen ona cevap verebilirsin.', go: 'edo_ninni' });
secEkle('maden_agzi', { t: 'Aynı ritimle cevap ver ve dinle.', if: () => !F().madenAcik, chk: ['per', 6], go: 'maden_cevap', fail: 'maden_yorgun' });
secEkle('maden_patla', { t: 'Yere yatın! Tozun geçmesini bekle.', chk: ['agi', 5], go: 'maden_toz', fail: 'maden_kacamaz' });
DLG.maden_kacamaz = { t: 'Biri öksürüyor. Üç kafa birden size dönüyor.', o: [{ t: 'Hazır ol!', fx: () => { F().madenPatla = 1; G.fightGroup('madenic'); } }] };
secEkle('can_cal', { t: 'Pişman oldun: çanın dilini tut, keçeyi geri sar.', chk: ['agi', 6], go: 'can_sar', fail: 'can_gec' });
secEkle('ayna_saldir', { t: '"Beni de say. Ama bir kere."', chk: ['cha', 7], go: 'ayna_say', fail: 'ayna_yok' });

// ---------- ÖLEN YOLDAŞIN YERİNE ----------
const KAYIP = ['oldu', 'gitti', 'ihanet', 'satildi', 'feda'], ADAYLAR = ['tarin', 'oska', 'selka', 'varn', 'lume'];
const kayipSay = () => Object.keys(S.fate).filter(k => KAYIP.includes(S.fate[k])).length, alinanSay = () => ADAYLAR.filter(k => S.fate[k]).length;
const yerAcik = () => kayipSay() > alinanSay();
const adayVar = id => yerAcik() && !member(id) && !bekleyen(id) && !S.fate[id];
Object.assign(COMPANIONS, {
  tarin: { n: 'Tarin', role: 'Çit bekçisi', s: { str: 4, agi: 4, per: 4, cha: 3 }, hp: 32, weapon: 'mizrak', armor: 'ceket', trust: 40, aday: 1 },
  oska: { n: 'Oska', role: 'Eski dövüşçü', s: { str: 8, agi: 4, per: 2, cha: 2 }, hp: 48, weapon: 'zincir', armor: null, trust: 36, aday: 1 },
  selka: { n: 'Selka', role: 'Otacı', s: { str: 2, agi: 5, per: 5, cha: 4 }, hp: 30, weapon: 'orak', armor: null, trust: 38, healer: 1, aday: 1 },
  varn: { n: 'Varn', role: 'Ray bekçisi', s: { str: 5, agi: 3, per: 7, cha: 2 }, hp: 38, weapon: 'altipatlar', armor: 'raykaput', trust: 38, aday: 1 },
  lume: { n: 'Lume', role: 'Tapınak kaçağı', s: { str: 4, agi: 7, per: 5, cha: 2 }, hp: 30, weapon: 'nacak', armor: 'palto', trust: 34, aday: 1 },
});
Object.assign(LOOKS, {
  tarin: { skin: '#c4936f', hair: '#7a4a26', coat: '#6f6a48', pants: '#3a3833', scarf: '#8a9a5a' }, oska: { skin: '#8f5f42', hair: '#17120f', coat: '#7a3a34', pants: '#2c2b2d', beard: 1, big: 1, braces: '#3a2c22' },
  selka: { skin: '#d2a382', hair: '#a8552e', coat: '#5f7a5a', pants: '#43403a', long: 1, shawl: '#b99a5a', fem: 1 }, varn: { skin: '#b98b6b', hair: '#9a958c', coat: '#46587a', pants: '#2b2f38', beard: 1, stern: 1 }, lume: { skin: '#dcc0a6', hair: '#2a2230', coat: '#7a6a8a', pants: '#3f3846', hood: '#5e5070', gaunt: 1 },
});
const ADAY_YER = { tarin: ['kamp', 'Son Ocak'], oska: ['pazar', 'Karavan Pazarı'], selka: ['cam', 'Cam Bahçe'], varn: ['gar', 'Yedinci Gar'], lume: ['rihtim', 'Nehir Rıhtımı'] };
Object.assign(SPEAK, { tarin: 'Tarin', oska: 'Oska', selka: 'Selka', varn: 'Varn', lume: 'Lume' });
Object.assign(PEOPLE, { tarin: 'Son Ocak\'ın çitinde büyüdü. Kapının öte yanını hep merak etti.', oska: 'Pazarda para için dövüşürdü. Borcu, kazandığından uzun yaşadı.', selka: 'Cam Bahçe\'nin otacısı. Bitkilere fısıldar, insanlara bağırır.', varn: 'Otuz yıl aynı makası bekledi. Hiç tren geçmedi.', lume: 'Dinleyenler\'den kaçtı. Sessizliği sevdiği için değil, sevmediği için.' });
Object.assign(BARKS, {
  tarin: { orsa: 'Vay be. Binalar gerçekten bu kadar yüksekmiş.', pompa: 'Eve bu ses kadar uzak olmamıştım hiç.', gar: 'Bu tren mi? Hep daha küçük sanırdım.' }, oska: { pazar: 'Şu tezgâhtakine hâlâ borcum var. Yüzünü çevir.', kereste: 'Bunlar kötü dövüşür. Kalabalık dövüşür.', hastane: 'Dikişlerim burada atılmıştı. Kötü atılmıştı.' },
  selka: { orsa: 'Asfaltın arasından papatya çıkmış. Kazanıyorlar.', tapinak: 'Uyku otu kokuyor. Çok fazla.', cam: 'Domateslerime dokunan oldu mu?' }, varn: { gar: 'Makas yağlanmış. Güzel.', araclar: 'Rayda olsalardı varırlardı.', kisla: 'Bu tel benim gençliğimden eski.' }, lume: { tapinak: 'Beni görmesinler. Lütfen.', gozlem: 'Burada herkes aynı şeyi dinliyor. Duyuyor musun?', gol: 'Suyun altında biri nefes tutuyor.' },
});
FATE.yerine = (m, n) => `${n} başkasının yerine geldi, kendi yerini açtı.`;
const adayKat = (id, d = 0) => { join(id); if (d) trust(id, d); gainXp(20); G.syncParty(); };
const KAYIP_AD = () => { const k = Object.keys(S.fate).filter(k => KAYIP.includes(S.fate[k])); return k.length ? COMPANIONS[k[k.length - 1]].n : 'O'; };
const tok = (id, ilk, son) => ({ w: id, t: () => member(id) ? son : ilk() });
Object.assign(DLG, {
  tarin: { ...tok('tarin', () => `${KAYIP_AD()} için üzgünüm. Nara Ana kimseyi yollamam dedi. Ben kimse değilim, çitteyim. Mızrak tutmayı biliyorum. Birini vurmayı bilmiyorum daha.`, 'Bir şey mi oldu? Arkana bakıyordum zaten.'), o: [
    { t: 'Bir gün burada çalışalım, sonra gidelim. (8 saat)', if: () => adayVar('tarin'), fx: () => { pass(8); adayKat('tarin', 6); } }, { t: 'Hemen çıkıyoruz.', if: () => adayVar('tarin'), fx: () => adayKat('tarin', -4) },
    { t: 'Korkuyor musun?', if: () => member('tarin') && !F().tarinSoz, go: 'tarin_soz' }, { t: 'Sonra konuşuruz.' }] },
  tarin_soz: { w: 'tarin', t: 'Her gece. Ama çitin içinde de korkuyordum. Burada hiç değilse neden korktuğumu görüyorum.', fx: () => { F().tarinSoz = 1; trust('tarin', 10); }, o: [{ t: 'Bu iyi bir cevap.' }] },
  oska: { ...tok('oska', () => `Birini kaybetmişsin. Yüzünden belli, bende de vardı o yüz. Yumruğum sağlam, borcum da. Kırk beş pul. Öde, borcum sana geçsin.`, 'Kimi tutayım?'), o: [
    { t: 'Borcunu öde. (45 pul)', if: () => adayVar('oska') && pul(45), fx: () => { ode(45); adayKat('oska', 5); } }, { t: '"Bu eşikte ölürsen borç da ölür. Yürürsen sen ödersin."', if: () => adayVar('oska'), chk: ['cha', 7], go: 'oska_evet', fail: 'oska_hayir' },
    { t: 'Neden dövüşmeyi bıraktın?', if: () => member('oska') && !F().oskaSoz, go: 'oska_soz' }, { t: 'Sonra konuşuruz.' }] },
  oska_evet: { w: 'oska', t: 'Ha. Güzel laf. Alacaklıma da aynısını söylerim. Yürü.', fx: () => adayKat('oska'), o: [{ t: 'Yürüyoruz.' }] }, oska_hayir: { w: 'oska', t: 'Laf karın doyurmuyor. Kırk beş pul.', o: [{ t: 'Döneceğim.' }] },
  oska_soz: { w: 'oska', t: 'Son rakibim on altı yaşındaydı. Kazandım. O paraya dokunmadım. Borç oradan.', fx: () => { F().oskaSoz = 1; trust('oska', 12); }, o: [{ t: '(Elini omzuna koy.)' }] },
  selka: { ...tok('selka', () => 'Yaranı kötü sarmışlar. Kim sardı, sen mi? Belli. Yanında biri yok demek. Gelirim ama eli boş çıkmam: üç uyku otu, iki bandaj. Yol için, kendim için değil.', 'Dilini çıkar. Şaka. Ama su iç.'), o: [
    { t: 'Al: 3 Uyku Otu, 2 Bandaj.', if: () => adayVar('selka') && has('ot', 3) && has('bandaj', 2), fx: () => { take('ot', 3); take('bandaj', 2); adayKat('selka', 8); } }, { t: 'Eyla sana kefil olur mu diye sorsam?', if: () => adayVar('selka') && rep('cam') >= 20, fx: () => adayKat('selka') },
    { t: 'Neden seradan ayrıldın?', if: () => member('selka') && !F().selkaSoz, go: 'selka_soz' }, { t: 'Sonra konuşuruz.' }] },
  selka_soz: { w: 'selka', t: 'Bir çocuk öldü. Doğru otu biliyordum, elimde yoktu. Ot yolda büyüyor, camın altında değil.', fx: () => { F().selkaSoz = 1; trust('selka', 12); }, o: [{ t: 'Bundan sonra yolda ararız.' }] },
  varn: { ...tok('varn', () => 'Otuz yıldır bir makası bekliyorum. Dün sabah kendime sordum: tren gelse ne yapacağım? Bilmiyorum. Mavra bırakır beni, ama tanımadığı birine değil.', 'Saat kaç? Önemli değil. Alışkanlık.'), o: [
    { t: 'Mavra beni tanır.', if: () => adayVar('varn') && rep('ray') >= 20, fx: () => adayKat('varn', 6) }, { t: 'Yerine nöbet tutalım, sen vedalaş. (12 saat)', if: () => adayVar('varn'), fx: () => { pass(12); itibar('ray', 6); adayKat('varn', 4); } }, { t: '"Makas da bekler. İnsan beklemez."', if: () => adayVar('varn'), chk: ['cha', 7], go: 'varn_evet', fail: 'varn_hayir' },
    { t: 'Hiç tren gördün mü?', if: () => member('varn') && !F().varnSoz, go: 'varn_soz' }, { t: 'Sonra konuşuruz.' }] },
  varn_evet: { w: 'varn', t: '... Doğru. Lambayı söndüreyim, gelirim.', fx: () => adayKat('varn'), o: [{ t: 'Bekliyorum.' }] }, varn_hayir: { w: 'varn', t: 'Öyle diyen çok oldu. Hepsi gitti, makas burada.', o: [{ t: 'Başka zaman.' }] },
  varn_soz: { w: 'varn', t: 'Rüyamda. Boştu. Her vagonun ışığı yanıyordu. Selam verdim, düdük çaldı. En güzel nöbetimdi.', fx: () => { F().varnSoz = 1; trust('varn', 12); }, o: [{ t: '(Gülümse.)' }] },
  lume: { ...tok('lume', () => '(Fısıldıyor.) Bağırma. Lütfen. Tekneyi bekliyorum ama param yok. Dinleyenler\'den geliyorum. Geri dönmem. İki gündür bir şey yemedim.', '(Fısıldıyor.) Buradayım. Hep arkandayım, duymuyorsun.'), o: [
    { t: 'Al, ye. Bizimle yürü. (3 öğün)', if: () => adayVar('lume') && ogun() >= 3, fx: () => { ogunYe(3); adayKat('lume', 10); } }, { t: 'İzel seni arıyor mu?', if: () => adayVar('lume'), go: 'lume_izel' },
    { t: 'Orada ne duydun?', if: () => member('lume') && !F().lumeSoz, go: 'lume_soz' }, { t: 'Sonra konuşuruz.' }] },
  lume_izel: { w: 'lume', t: 'Arar. Kızmaz ama arar. Bu daha kötü. Yanına alırsan bunu bil.', o: [{ t: 'Biliyorum. Gel.', if: () => adayVar('lume'), fx: () => { itibar('dinleyen', -10); adayKat('lume', 4); } }, { t: 'Düşüneceğim.' }] },
  lume_soz: { w: 'lume', t: 'Kendimi. Üç gece dinledim, dördüncüde benim sesimle biri bana iyi geceler dedi. Herkes ağladı, sevinçten. Ben koştum.', fx: () => { F().lumeSoz = 1; trust('lume', 12); }, o: [{ t: 'İyi ki koşmuşsun.' }] },
  // Son Ocak'taki anma taşı
  anma: { t: () => { const L = Object.keys(S.fate).filter(k => ['oldu', 'feda'].includes(S.fate[k])); return L.length ? `Taşa kazınmış adlar:\n\n${L.map(k => COMPANIONS[k].n).join('\n')}\n\nAltında yeni adlar için yer bırakılmış. Kimse o boşluğa bakmıyor.` : 'Düz bir taş. Üstüne henüz bir ad kazınmamış. Böyle kalsın diye yanından sessizce geçiyorlar.'; }, o: [
    { t: 'Adını yüksek sesle oku.', if: () => Object.keys(S.fate).some(k => ['oldu', 'feda'].includes(S.fate[k]) && !F()['an_' + k]), fx: () => { for (const k in S.fate) if (['oldu', 'feda'].includes(S.fate[k])) F()['an_' + k] = 1; trustAll(5); gainXp(15); } }, { t: 'Uzaklaş.' }] },
});
const OGUN = ['ekmek', 'konserve', 'sebze', 'et', 'bal'], ogun = () => OGUN.reduce((a, k) => a + (S.inv[k] || 0), 0), ogunYe = n => { for (const k of OGUN) while (n > 0 && has(k)) { take(k); n--; } };
QUESTS.push({ n: 'Boş kalan yer', if: () => kayipSay() > 0, done: () => !yerAcik(), now: () => `${KAYIP_AD()} artık yok. Yola çıkmaya hazır biri olabilir: ${ADAYLAR.filter(k => !S.fate[k]).map(k => ADAY_YER[k][1]).join(', ')}.` });
QUESTS.push({ n: 'Vadinin eski sesleri', if: () => Object.keys(BOSSLAR).some(k => S.codex.includes(k)), done: () => Object.keys(BOSSLAR).every(bossBitti), now: () => { const L = Object.keys(BOSSLAR); return `${L.filter(bossBitti).length}/${L.length} sustu. Bilinen: ${L.filter(k => S.codex.includes(k) && !bossBitti(k)).map(k => `${FOES[k].n} (${BOSS_YER(k)})`).join(', ') || 'yok'}.`; } });

// ---------- HARİTAYA EKLENENLER ----------
function vadi(m, f) {
  const boss = (id, x, y) => { m.clear(x, y, id === 'yarali' ? 4 : 2); m.foe(id, x, y, 'bs_' + id, { t: 0, passive: () => !f['bk_' + id], hidden: () => !!f['bs_' + id], dlg: 'bs_' + id }); m.onWin['bs_' + id] = () => { f['bs_' + id] = 1; UI.dlg('bs_son'); }; };
  m.org(0, 0); boss('madenci', 100, 156); boss('bogulan', 17, 133); boss('sofor', 175, 199); boss('yuzsuz', 212, 32); boss('yarali', 300, 78);
  m.org(204, 128).put(20, 11, 'radio', { name: 'Anons masası', dlg: 'anons' });
  m.org(0, 0); const a = (id, x, y) => m.npcs.push({ id: 'k_' + id, look: id, n: COMPANIONS[id].n, x, y, if: () => adayVar(id), dlg: () => id });
  a('tarin', 20, 60); a('oska', 64, 152); a('selka', 78, 196); a('varn', 224, 84); a('lume', 112, 188);
  m.put(10, 72, 'heykel', { name: 'Anma taşı', dlg: 'anma' });
  m.clear(30, 150, 1).box(30, 150, 'crate', 'Çalgıcının kutusu', [['duduk', 1], ['ekmek', 1]]); m.clear(280, 112, 1).box(280, 112, 'crate', 'Kaçağın bohçası', [['zil', 1], ['ot', 2]]); m.clear(290, 84, 1).box(290, 84, 'crate', 'Arıcının dolabı', [['bal', 2], ['bez', 1]]);
}
