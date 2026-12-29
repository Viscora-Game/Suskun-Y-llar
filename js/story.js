'use strict';
// Hikâye. Düğüm: { w: konuşan, t: metin, o: seçenekler }
// Seçenek: { t, if, chk:[yetenek, eşik], go, fail, fx }  go yoksa konuşma biter.

const F = () => S.flags;

const NOTES = {
  karakol: { n: 'Karakol telsiz defteri', t: '"03.10. Bütün frekanslarda aynı ses var. Müzik değil, uğultu değil. Memur Hale annesinin sesi olduğunu söylüyor. Ben kendi oğlumu duyuyorum.\n\n03.25. Hale dışarı çıktı. Hepsi dışarı çıkıyor. Yürüyerek. Gülümseyerek. Hepsi kuleye doğru."\n\nDefterin kalanı boş.' },
  edo: { n: 'Edo\'nun mektubu', t: '"Karım Sessizlik gecesi istasyonda çalışıyordu. Bana son mektubunda şunu yazdı: Pompaların uğultusu onları uyutuyor Edo. Ninni gibi. Makine durursa uyanırlar."' },
  istasyon: { n: 'Mühendisin kaydı', t: '"Suskunlar bizi taklit etmiyor. Hatırlıyorlar. İçlerinde hâlâ birileri var.\n\nÇekirdeğin frekansı ters çevrilirse duydukları ses de tersine döner. Ama biri kolu sonuna kadar elinde tutmalı. Ben denedim. Elim titredi. Affedin."' },
  kasaba: { n: 'Bir çocuğun ödev defteri', t: '"Konu: Büyüyünce ne olacağım?\n\nBüyüyünce kulede çalışacağım. Babam dedi ki yeni makine herkese en sevdiği sesi duyuracakmış. Savaş çıkarsa kimse korkmasın diye. Ben Pamuk\'un miyavlamasını duymak istiyorum."\n\nÖğretmenin notu: "Çok güzel. Ama bunu sana kim anlattı?"' },
  sula: { n: 'Sula\'nın defteri', t: '"Kışın 3. ayı. Bugün biri kapının önünde durdu ve üç saat bekledi. İçeri girmeye çalışmadı. Mırıldandığım türküyü dinledi. Bitince gitti.\n\nOnlar ses avlamıyor. Bir ses arıyorlar. Hangisi olduğunu unutmuşlar."' },
  voss: { n: 'Voss\'un haraç defteri', t: '"Aşağı Dere: 14 hane. Ödemedi. Yakıldı.\nÇiftlik (Edo): yarım çuval un. Bir daha sıkma, adam zaten bitmiş.\nSon Ocak: 31 can. Bahara."\n\nEn altta, başka bir kalemle: "Lena bugün 9 yaşında olacaktı."' },
  kule: { n: 'Kule yayın defteri', t: '"NİNNİ TASARISI. Taşıyıcı frekans, dinleyene en sevdiği sesi duyurur. Panik anında halkı sakinleştirmek içindir. Tekrarlayıcı: Pompa İstasyonu çekirdeği.\n\nNöbet notu, 03.10: Yayın başladı. Düğmeye kimse basmadı. Tekrar ediyorum, kimse basmadı.\n\n03.40: Aşağıda binlerce kişi var. Yukarı bakıyorlar. Ninni onlara çalmıyor. Onlar bir şeye karşılık veriyor."' },
};

const SPEAK = {
  oyuncu: () => S.name, toren: () => F().torenGordu && !F().torenAd ? 'Yaralı adam' : 'Toren', mira: 'Mira', kesh: 'Kesh', nara: 'Nara Ana', voss: 'Voss', edo: 'Edo', halk: 'Bekçi Ilgaz', ses: 'Ahırdaki ses',
  yagmaci: 'Voss\'un adamı', sula: 'Sula', ruya: 'Rüya', gocmen: 'Göçmen kadın', jon: 'Jon\'un sesi', yanki: 'Kendi sesin',
};

// En çok güvenen yoldaş (eşik üstünde)
const loyal = min => S.party.slice(1).filter(m => m.trust >= min).sort((a, b) => b.trust - a.trust)[0];

const DLG = {
  // ---------- AÇILIŞ ----------
  giris: {
    t: 'Elli yıl önce, bir gece, herkes aynı sesi duydu. Sabah olduğunda insanların çoğu yoktu. Kimse nereye gittiklerini bilmiyor.\n\nO geceye Sessizlik dediler. Ardından gelenlere de Suskunlar: gözleri yok, seni sesinden bulurlar. Ve aldıkları insanların sesiyle konuşurlar.',
    o: [{ t: 'Devam', go: 'giris2' }],
  },
  giris2: {
    t: 'Son Ocak\'ta otuz bir kişi kaldı. Üç gündür kuyudan su yerine çamur geliyor. Nara Ana seni ateşin başına çağırdı.\n\nBurada kimse kimseye kolay güvenmez. Ama güvenen, sonuna kadar güvenir.',
    o: [{ t: 'Ateşin başına git' }],
  },
  // ---------- NARA ----------
  nara: { w: 'nara', t: () => !F().gorev ? 'Otur evlat. Yedi yaşındaydım Sessizlik geldiğinde. O günden beri ilk kez susuzluktan korkuyorum.' : F().gecis ? 'Karşıya geçmişsin diyorlar. İstasyondaki uğultu ben çocukken de vardı. Kestiğin gün ne olur, bilmiyorum. Bunu bilerek git.' : S.party.length > 1 ? 'Yanına insan almışsın. İyi. Yalnız yürüyenin sesini kimse hatırlamaz.' : 'Hâlâ buradasın. Su hâlâ yok. İkisinden biri değişmeli.',
    o: [
      { t: 'Kuyuya ne oldu?', if: () => !F().gorev, go: 'nara_kuyu' },
      { t: 'Bana ne verebilirsin?', if: () => F().gorev && !F().naraYardim, chk: ['cha', 4], go: 'nara_yardim', fail: 'nara_yok' },
      { t: 'Kulenin defterini buldum. Yayını biri başlatmamış.', if: () => S.notes.includes('kule') && !F().naraKule, go: 'nara_kule' },
      { t: 'Sessizlik gecesi ne duydun?', if: () => !F().naraGece, go: 'nara_gece' },
      { t: 'Gitmem gerek.' },
    ] },
  nara_kuyu: { w: 'nara', t: 'Filtre öldü. Yenisi tek yerde var: nehrin ötesindeki Pompa İstasyonu\'nda, büyük pompanın çekirdeği. Köprüyü Voss\'un adamları tutuyor. İstasyonun iç kapısı da kilitli. Anahtarı Orsa\'da, eski karakoldadır.',
    o: [{ t: 'Çekirdeği getireceğim.', fx: () => { F().gorev = 1; }, go: 'nara_yalniz' }, { t: 'Karşılığında ne var?', fx: () => { F().gorev = 1; F().cikarci = 1; }, go: 'nara_karsilik' }] },
  nara_karsilik: { w: 'nara', t: 'Otuz bir kişinin hayatı. Yetmediyse bir kap çorba. Bunu soranı da unutmam.', o: [{ t: 'Anlaştık.', go: 'nara_yalniz' }] },
  nara_yalniz: { w: 'nara', t: 'Yanına verecek kimsem yok. Yolda birine rastlarsan önce ellerine bak, sonra gözlerine. Bu vadide kimse kimseye güvenmez. Ama güvenirse, ölüsü bile yanından ayrılmaz.', o: [{ t: 'Yol nereden?', go: 'nara_yol' }, { t: 'Aklımda.' }] },
  nara_yol: { w: 'nara', t: 'Doğu kapısından çık, toprak yolu izle. Asfalta varınca kuzey Orsa, doğu köprü. Güneye inen patika Edo\'nun çiftliğine gider. Köprüyü geçemezsen sazlıkta sığ bir yer vardı. Annem orada çamaşır yıkardı.', fx: () => { S.known.sazlik = 1; }, o: [{ t: 'Döneceğim.' }] },
  nara_gece: { w: 'nara', t: 'Babamın sesini. Kapının dışından beni çağırıyordu. Ama babam yanımda, yatağında oturuyordu. İkimiz de aynı sesi duyduk. O kalktı, gitti. Ben yatağın altına girdim. Korkaklar yaşadı evlat.', fx: () => { F().naraGece = 1; }, o: [{ t: '...', go: 'nara' }] },
  nara_kule: { w: 'nara', t: 'Kimse basmamış ha. Elli yıldır birine kızıyordum. Meğer kızacak kimse yokmuş. ... Al şunu. Babamın düdüğüydü diyemem, ama yelek onundu. O gece giymemişti.', fx: () => { F().naraKule = 1; give('yelek'); gainXp(30); UI.toast('Polis Yeleği alındı', 'good'); }, o: [{ t: 'Teşekkür ederim.' }] },
  nara_yardim: { w: 'nara', t: 'Dilin tatlı. Al, bunlar kışlıktı. Geri dönmezsen zaten kışa ihtiyacımız kalmaz.', fx: () => { F().naraYardim = 1; give('konserve', 2); give('bandaj', 1); UI.toast('2 Konserve, 1 Bandaj alındı', 'good'); }, o: [{ t: 'Döneceğim.' }] },
  nara_yok: { w: 'nara', t: 'Herkesin elinde ne varsa boğazında. Sana verecek bir şeyim yok.', fx: () => { F().naraYardim = 1; }, o: [{ t: 'Anlıyorum.' }] },
  bekci: { w: 'halk', t: () => F().ilgazSoz ? 'Kapı açık. Gözüm yolda.' : 'Dışarı çıkıyorsan alçaktan yürü. Suskunlar görmez, duyar. Yağmur yağarsa şanslısın, adımlarını örter. Bir de şunu unutma: karanlıkta biri adını söylerse, cevap verme.', fx: () => { F().ilgazSoz = 1; codex('ses'); }, o: [{ t: 'Aklımda tutarım.' }] },

  // ---------- TOREN ----------
  toren_uzak: { t: 'Yolun ortasında devrilmiş bir at arabası. Arkasına bir adam çökmüş, eliyle kendi ağzını kapatıyor. Bacağından kan sızıyor.\n\nİki Suskun arabanın çevresinde dolanıyor. Adam seni görüyor. Başını iki yana sallıyor: Gelme.',
    o: [
      { t: '(Yanına koş ve dövüş)', fx: () => { F().torenYardim = 1; F().torenAd = 1; join('toren'); trust('toren', 10); G.syncParty(); G.fightGroup('arabalik'); } },
      { t: '(Uzağa bir şişe fırlat)', if: () => has('sise'), fx: () => { take('sise'); Snd.play('glass'); G.banish('arabalik'); F().torenYardim = 1; F().torenZeki = 1; gainXp(30); setTimeout(() => UI.dlg('toren_yol'), 900); } },
      { t: '(Sessizce uzaklaş)', fx: () => { F().torenBirak = 1; } },
    ] },
  toren_yol: { w: 'toren', fx: () => { F().torenAd = 1; }, t: () => F().torenZeki ? 'Şişe. Bir şişe. Ben iki saattir ölmeyi bekliyorum, sen şişe atıyorsun. ... Toren. Adım Toren.' : F().torenYardim ? 'Başımı salladım. Gelme dedim. Neden geldin? ... Neyse. Toren. Adım Toren.' : 'Gördüm seni. Gittiğini de gördüm, döndüğünü de. Toren. Hangisini hatırlayacağıma henüz karar vermedim.',
    o: [
      { t: 'Kimden kaçıyorsun?', if: () => !F().torenKacis, go: 'toren_gecmis1' },
      { t: 'Doğuya gidiyorum. Sırtımı kollayacak biri lazım.', fx: () => torenJoin(F().torenYardim ? 8 : -4) },
      { t: 'Bacağını sar, sonra konuşuruz. (1 Bandaj)', if: () => has('bandaj'), fx: () => { take('bandaj'); torenJoin(14); } },
      { t: 'Benimle gelirsin ama gözüm üstünde.', fx: () => torenJoin(-8) },
      { t: 'Yolun açık olsun.', fx: () => { F().torenKatil = 1; if (member('toren')) leave('toren', 'ayrildi'); else S.fate.toren = 'ayrildi'; G.syncParty(); } },
    ] },
  toren_gecmis1: { w: 'toren', t: 'Voss\'tan. Köprüdeki adam. Üç kış önce onun yanındaydım. Gerisini ateş başında, sen bana sırtını dönüp uyuyabildiğin gece anlatırım.', fx: () => { F().torenKacis = 1; }, o: [{ t: 'Adil.', go: 'toren_yol' }] },
  toren: { w: 'toren', t: () => trustOf('toren') >= 75 ? 'Sen neredeysen ben oradayım. Konuş.' : trustOf('toren') < 35 ? 'Ne var?' : 'Dinliyorum.',
    o: [
      { t: 'Voss\'un adamlarıyla ne yaşadın?', if: () => !F().torenSir, go: () => trustOf('toren') >= 50 ? 'toren_sir' : 'toren_kapali' },
      { t: 'Rüya hakkında konuşalım.', if: () => F().ruyaBitti && !F().torenRuya, go: 'toren_ruya' },
      { t: 'Yaran nasıl?', if: () => !F().torenYara, fx: () => { F().torenYara = 1; trust('toren', 5); }, go: 'toren_yara' },
      { t: 'Yola devam.' },
    ] },
  toren_kapali: { w: 'toren', t: 'Daha değil. Birbirimizi o kadar tanımıyoruz.', o: [{ t: 'Peki.' }] },
  toren_yara: { w: 'toren', t: 'Uzun zamandır soran olmamıştı. İyi. Eskisi kadar hızlı değilim ama hâlâ ağırım.', o: [{ t: 'Bana ağır lazım.' }] },
  toren_sir: { w: 'toren', t: 'Bir yerleşim vardı, Aşağı Dere. Voss yakılmasını emretti. Kapıyı ben tuttum. İçeriden sesler geldi. Suskun sandım. Öyle sanmak istedim. O gece kaçtım.', fx: () => { F().torenSir = 1; },
    o: [
      { t: 'O kapıyı bir daha tutmayacaksın. Bu yeter.', fx: () => trust('toren', 15) },
      { t: 'Bunu taşımayı hak ediyorsun.', fx: () => trust('toren', -5) },
      { t: 'Kaçman onları geri getirmez. Ama buradakiler yaşıyor.', chk: ['cha', 5], fx: () => trust('toren', 20), fail: 'toren_sir_kotu' },
    ] },
  toren_sir_kotu: { w: 'toren', t: 'Vaaz verme. Sadece dinlemen yeterdi.', o: [{ t: '...', fx: () => trust('toren', -3) }] },

  toren_dere: { w: 'toren', t: 'Dur. ... Burayı biliyorum. Aşağı Dere. O kapıyı ben tuttum. Şurada, tam orada duruyordum.\n\nBiri mezar kazıyor. Biri yaşamış.',
    o: [
      { t: 'Git, konuş onunla. Yanındayım.', fx: () => { F().dereSoyle = 1; trust('toren', 10); }, go: 'ruya_yuzles' },
      { t: 'Bilmesine gerek yok. Geçip gidelim.', fx: () => { F().dereSus = 1; trust('toren', -6); trust('mira', -4); } },
      { t: 'Bu senin kararın.', fx: () => trust('toren', 6), go: () => trustOf('toren') >= 45 ? 'ruya_yuzles' : 'toren_dere_kac' },
    ] },
  toren_dere_kac: { w: 'toren', t: 'Yapamam. Bugün değil. Yürüyelim. Lütfen.', o: [{ t: 'Peki.' }] },
  toren_ruya: { w: 'toren', t: 'On dört mezar kazdım o gün. Bana bir kere bile bakmadı. Giderken küreği almadı elimden. "Dönersen kullanırsın" dedi. Döneceğim. Bu iş bitince döneceğim.', fx: () => { F().torenRuya = 1; }, o: [{ t: 'Birlikte döneriz.', fx: () => trust('toren', 12) }, { t: 'Önce bunu bitirelim.', fx: () => trust('toren', 3) }] },

  // ---------- AŞAĞI DERE ----------
  dere_levha: { t: 'Kömürleşmiş bir tahta. Üzerine bıçakla on dört ad kazınmış. En alttaki satır boş bırakılmış.', o: [{ t: 'Adları oku.', fx: () => { if (!F().dereOku) { F().dereOku = 1; gainXp(10); trust('mira', 3); } } }] },
  ruya: { w: 'ruya', t: () => F().ruyaBitti ? 'Dereden su getiriyorum. Fidan diktim. Tutarsa söylerim.' : 'Su istersen kuyu kuru. Yemek istersen yok. Mezar istersen, bir tane boş var. Onu kendime ayırdım.',
    o: [
      { t: 'Burada ne oldu?', if: () => !F().ruyaAnlat, go: 'ruya_anlat' },
      { t: 'Toren\'in sana söyleyeceği bir şey var.', if: () => member('toren') && !F().ruyaBitti && (F().torenSir || F().dereGeldi), go: 'ruya_yuzles' },
      { t: 'Son Ocak\'a git. Nara Ana seni alır.', if: () => F().ruyaAnlat && !F().ruyaOcak, chk: ['cha', 5], go: 'ruya_ocak', fail: 'ruya_kal' },
      { t: 'Kolay gelsin.' },
    ] },
  ruya_anlat: { w: 'ruya', t: 'Üç kış önce adamlar geldi, kapıyı dışarıdan tuttu. Ateşi yaktılar. Ben kuyudaydım. İnsan sesiyle bağırdık ama dışarıdaki bizi Suskun sandı. Belki de öyle sanmak istedi.', fx: () => { F().ruyaAnlat = 1; }, o: [{ t: 'Adın ne?', go: 'ruya_ad' }] },
  ruya_ad: { w: 'ruya', t: 'Rüya. Annem koymuş. O sabah uyanıp burada olanları anlatınca "rüya görmüşsün" desin diye bekledim. Demedi.', o: [{ t: '...', go: 'ruya' }] },
  ruya_ocak: { w: 'ruya', t: 'Otuz bir kişi mi? Otuz iki olunca haber veririm. Önce bunları bitireyim.', fx: () => { F().ruyaOcak = 1; gainXp(25); trust('mira', 8); }, o: [{ t: 'Beklerler.' }] },
  ruya_kal: { w: 'ruya', t: 'Bunları kim bekleyecek? Git işine.', o: [{ t: 'Peki.' }] },
  ruya_yuzles: { w: 'ruya', t: 'Toren elleri açık, önünde duruyor. "Kapıyı ben tuttum" diyor. Başka bir şey söylemiyor.\n\nRüya uzun süre ona bakıyor. Sonra küreği uzatıyor. "On dört mezar. Dördünü kazabildim."',
    o: [
      { t: '(Hep birlikte kazın)', fx: () => { ruyaEnd(24); trustAll(6); pass(4); S.fatigue = Math.min(100, S.fatigue + 10); UI.toast('4 saat geçti'); } },
      { t: '(Toren\'i yalnız bırak, kazsın)', fx: () => { ruyaEnd(16); pass(6); UI.toast('6 saat geçti'); } },
      { t: 'Buna vaktimiz yok.', fx: () => { ruyaEnd(-18); trust('mira', -8); } },
    ] },

  // ---------- MIRA ----------
  mira_tanis: { w: 'mira', t: 'Dur! Bir adım daha atarsan vururum. Konuş. Bana daha önce duymadığım bir cümle söyle. Onlar sadece eskileri tekrar eder.',
    o: [
      { t: '"Bu otobüsün son durağında \'Hastane\' yazıyor ama yolcuların hepsi pijamalı değil."', chk: ['per', 5], go: 'mira_iyi', fail: 'mira_supheli' },
      { t: '"Elimi indiriyorum. Sen de öyle yap, ikimiz de titriyoruz."', chk: ['cha', 5], go: 'mira_iyi', fail: 'mira_supheli' },
      { t: 'Silahı indir, yoksa ben indiririm.', chk: ['str', 5], fx: () => { F().miraKorku = 1; }, go: 'mira_supheli', fail: 'mira_supheli' },
    ] },
  mira_iyi: { w: 'mira', t: 'Tamam. Tamam, insansın. Ben Mira. Üç arkadaşımla Orsa\'ya ilaç aramaya girdim. Yalnız ben çıktım. İkisi hâlâ orada konuşuyor. Ama artık onlar değiller.', fx: () => { F().miraIyi = 1; }, o: [{ t: 'Bizimle gel. Şifacıya ihtiyacımız var.', go: 'mira_katil' }, { t: 'Burada kalırsan ölürsün.', go: 'mira_katil' }] },
  mira_supheli: { w: 'mira', t: 'Bu... Bu bir insanın söyleyeceği kadar kötüydü. Silahımı indiriyorum. Ama gözüm sende. Adım Mira.', o: [{ t: 'Bizimle gel. Şifacıya ihtiyacımız var.', go: 'mira_katil' }, { t: 'Kendi başının çaresine bak.', fx: () => { F().miraBitti = 1; } }] },
  mira_katil: { w: 'mira', t: 'Gelirim. Bir şartım var: yolda yardım isteyen olursa duracağız. Hepsine yetemeyiz, biliyorum. Ama duracağız.',
    o: [
      { t: 'Söz veriyorum.', fx: () => { F().miraSoz = 1; miraJoin(8); } },
      { t: 'Söz veremem. Ama denerim.', fx: () => miraJoin(3) },
      { t: 'Kararları ben veririm.', fx: () => miraJoin(-6) },
    ] },
  mira: { w: 'mira', t: () => trustOf('mira') >= 75 ? 'Seninle yürürken geceleri uyuyabiliyorum. Bunun ne demek olduğunu bilirsin.' : 'Kimsenin kanaması yok. Demek ki iyi bir gün.',
    o: [
      { t: 'Grubu tedavi eder misin? (1 Bandaj)', if: () => has('bandaj') && S.party.some(m => m.hp < m.max), fx: () => { take('bandaj'); for (const m of S.party) { m.hp = Math.min(m.max, m.hp + 8); m.bleed = 0; } UI.toast('Herkes 8 can kazandı', 'good'); UI.hud(); } },
      { t: 'Jon\'dan sonra nasılsın?', if: () => F().jonBitti && !F().miraJonSon, go: 'mira_jon' },
      { t: 'Arkadaşlarını anlat.', if: () => !F().miraHikaye, go: 'mira_hikaye' },
      { t: 'Suskunlar hakkında ne biliyorsun?', if: () => !F().miraBilgi, go: 'mira_bilgi' },
      { t: 'Yola devam.' },
    ] },
  mira_hikaye: { w: 'mira', t: 'Jon\'un son sözü "Mira, koş" oldu. Üç gece eczanenin kapısında bunu söyledi durdu. Aynı sesle. Koşmamı isteyen o mu, yoksa beni dışarı çağıran şey mi?', fx: () => { F().miraHikaye = 1; },
    o: [{ t: 'Seni kurtarmak isteyen oydu. Öyle hatırla.', fx: () => trust('mira', 12) }, { t: 'Artık bir önemi yok. O öldü.', fx: () => trust('mira', -8) }, { t: '(Sessizce yanında otur.)', fx: () => trust('mira', 9) }] },
  mira_bilgi: { w: 'mira', t: 'Birini kesip inceledim. Ses telleri yok. Göğüslerinde bir boşluk var, o titreşiyor. Sanki içlerine bir radyo koymuşlar. Ve hepsi aynı yayını dinliyor.', fx: () => { F().miraBilgi = 1; }, o: [{ t: 'Yayını yapan kim?', go: 'mira_bilgi2' }] },
  mira_bilgi2: { w: 'mira', t: 'Bunu bilen kimseye rastlamadım. Rastladıysam da artık onların sesiyle konuşuyordu.', o: [{ t: '...', fx: () => trust('mira', 3) }] },

  mira_jon: { w: 'mira', t: 'Bugün ilk kez onun sesini unuttum. Birkaç dakika. Sonra hatırlayınca ağladım. Sence bu iyi bir şey mi?', fx: () => { F().miraJonSon = 1; }, o: [{ t: 'İkisi de iyi bir şey.', fx: () => trust('mira', 12) }, { t: 'Bilmiyorum. Ama buradasın.', fx: () => trust('mira', 10) }] },
  jon: { w: 'jon', t: () => member('mira') ? '"Mira, koş."\n\nEczanenin içinde uzun boylu bir gölge. Üzerinde yırtık mavi bir ceket var. Mira\'nın nefesi kesiliyor: "O Jon\'un ceketi."' : '"Mira, koş." Uzun boylu bir Suskun, mavi ceketiyle rafların arasında duruyor. Sana dönmüyor bile. "Mira, koş."',
    o: [
      { t: 'Mira, onunla konuş.', if: () => member('mira'), go: () => trustOf('mira') >= 55 ? 'jon_veda' : 'jon_erken' },
      { t: 'Çabuk olacak. (Saldır)', fx: () => jonFight() },
      { t: '(Sessizce çekil)', fx: () => { if (member('mira')) trust('mira', -3); } },
    ] },
  jon_erken: { w: 'mira', t: 'Yapamam. Sen... sen yanımdayken bile yapamam. Daha değil.', o: [{ t: 'O zaman ben hallederim. (Saldır)', fx: () => jonFight() }, { t: 'Hazır olunca döneriz.', fx: () => trust('mira', 6) }] },
  jon_veda: { w: 'mira', t: '"Koştum Jon. Bak, koştum. Yaşıyorum." Mira yavaşça yaklaşıyor. Suskun başını yana eğiyor. Göğsündeki yarık kapanıyor. İlk kez başka bir şey söylüyor: "...iyi."\n\nSonra dizlerinin üstüne çöküyor ve bir daha kalkmıyor.', fx: () => { F().jonBitti = 1; F().jonVeda = 1; G.banish('jon', 1); trust('mira', 25); gainXp(50); codex('hafiza'); }, o: [{ t: '(Mira\'nın elini tut)' }, { t: '(Dışarıda bekle)' }] },
  jon_son: { w: () => member('mira') ? 'mira' : '', t: () => member('mira') ? 'Bitti. Ceketini alacağım. Üşürdü hep. ... Teşekkür etmeyeceğim. Ama kızmıyorum da.' : 'Suskun yere yığılıyor. Son sesi bir cümle değil, bir nefes. Ceketinin cebinde bir fotoğraf var: dört genç, bir otobüsün önünde gülüyor.', fx: () => { trust('mira', 6); }, o: [{ t: 'Gidelim.' }] },

  // ---------- KESH ----------
  kesh_yol: { w: 'yagmaci', t: () => F().keshSavas ? '...' : 'Yürü, geç. Bu velet köprüden bir kasa konserve çaldı. Voss parmaklarını istiyor. Hangi eli olduğunu söylemedi, ikisini de götüreceğiz.',
    o: [
      { t: 'Çocuğu bırak. 2 Konserve veriyorum.', if: () => has('konserve', 2), fx: () => { take('konserve', 2); keshFree(); }, go: 'kesh_kurtuldu' },
      { t: 'Beni Voss gönderdi. Çocuğu ben alıyorum.', chk: ['cha', 5], fx: () => keshFree(), go: 'kesh_kurtuldu', fail: 'kesh_red' },
      { t: 'İki kişisiniz. Emin misiniz?', chk: ['str', 6], fx: () => keshFree(), go: 'kesh_kurtuldu', fail: 'kesh_red' },
      { t: 'Bırakın onu. (Saldır)', fx: () => { F().keshSavas = 1; trust('mira', 6); trust('toren', 5); G.fightGroup('keshci'); } },
      { t: 'Beni ilgilendirmez.', fx: () => { trust('mira', -10); trust('toren', -4); } },
    ] },
  kesh_red: { w: 'yagmaci', t: 'Seni tanımıyorum. Demek ki Voss da tanımıyor. Çantanı da bırak bari!', o: [{ t: 'Silahlara!', fx: () => { F().keshSavas = 1; G.fightGroup('keshci'); } }] },
  kesh_kurtuldu: { w: 'kesh', t: 'Vay be. Bunu beklemiyordum. Düğümü üç dakika önce çözmüştüm zaten, sadece doğru anı bekliyordum. ... Tamam. Çözmemiştim. Kesh ben.',
    o: [
      { t: 'Gerçekten bir kasa konserve mi çaldın?', if: () => !F().keshKasa, go: 'kesh_neden' },
      { t: 'Benimle gel. Kilitlerden anlıyor musun?', fx: () => keshJoin(10) },
      { t: 'Bana borçlusun.', fx: () => keshJoin(-4) },
      { t: 'Git. Bir daha yakalanma.', fx: () => { F().keshBitti = 1; S.fate.kesh = 'ayrildi'; trust('mira', 4); G.syncParty(); } },
    ] },
  kesh_neden: { w: 'kesh', t: 'Kasa boş çıktı. Yani teknik olarak kasa çaldım. İçinde bir kız çocuğu tokası vardı, o kadar. Voss\'un neden bu kadar kızdığını anlamadım.', fx: () => { F().keshKasa = 1; }, o: [{ t: '...', go: 'kesh_kurtuldu' }] },
  kesh_sula: { w: 'kesh', t: 'Şey. Belki şu ışığa gitmesek? Orada bir kadın var, Sula. Beni o büyüttü. Sonra ben... Kışlık yiyeceğini alıp gittim. Hepsini. On iki yaşındaydım. Dört yıl oldu.',
    o: [{ t: 'Gidip yüzüne söyleyeceksin.', fx: () => trust('kesh', 4) }, { t: 'İstemezsen girmeyiz.', fx: () => trust('kesh', 7) }, { t: 'Hâlâ hırsızsın yani.', fx: () => trust('kesh', -10) }] },
  sula: { w: 'sula', t: () => F().sulaIyi ? 'Öksürüğüm geçti. Yatağın altında ne sakladığını sorma ona, kendisi söylesin.' : member('kesh') ? 'Kapıyı kapat, soğuk giriyor. ... Kesh. Boyun uzamış. Karnın aç mı?' : 'Ateşin başına geç yabancı. Öksürüğüme aldırma. Kışı çıkarırsam geçer.',
    o: [
      { t: 'Kesh sana bir şey söyleyecek.', if: () => member('kesh') && !F().sulaOzur, go: 'sula_ozur' },
      { t: 'İlaç getirdik. (1 İlk Yardım Çantası)', if: () => !F().sulaIyi && has('ilkyardim'), fx: () => { take('ilkyardim'); F().sulaIyi = 1; trust('kesh', 20); trust('mira', 10); gainXp(40); give('ok', 6); addNote('sula'); }, go: 'sula_iyi' },
      { t: 'Suskunlar buraya gelmiyor mu?', if: () => !F().sulaTurku, go: 'sula_turku' },
      { t: 'Hoşça kal.' },
    ] },
  sula_ozur: { w: 'kesh', t: '"Yiyeceği ben aldım." Kesh yere bakıyor. "Geri getirecektim. Sonra kış bitti. Sonra utandım."\n\nSula bir tas daha çıkarıyor. "Biliyorum. Sana yetsin diye fazla koymuştum. Otur."', fx: () => { F().sulaOzur = 1; trust('kesh', 16); }, o: [{ t: '(Onları yalnız bırak)' }] },
  sula_iyi: { w: 'sula', t: 'Bunu bir yabancıdan almak ne garip. Defterimi de al. Dört kıştır onları izliyorum. Belki sana bir şey anlatır.', o: [{ t: 'Teşekkür ederim.' }] },
  sula_turku: { w: 'sula', t: 'Gelir. Kapının önünde durur, mırıldandığım türküyü dinler, giderler. Bir şeyi arıyorlar. Belki birini. Ben türküyü bilmesem de olurdu, yeter ki bir insan ağzından çıksın.', fx: () => { F().sulaTurku = 1; codex('hafiza'); gainXp(15); }, o: [{ t: 'Bunu unutmam.' }] },
  kesh: { w: 'kesh', t: () => trustOf('kesh') >= 75 ? 'Senden hiçbir şey çalmadım. Bu benim için bir ilk, haberin olsun.' : 'Ceplerin yerinde mi? Güzel. Demek ki bana güvenebilirsin. Şimdilik.',
    o: [
      { t: 'Sula seni affetti.', if: () => F().sulaOzur && !F().keshSulaSon, fx: () => { F().keshSulaSon = 1; trust('kesh', 8); }, go: 'kesh_affet' },
      { t: 'Neden hep çalıyorsun?', if: () => !F().keshHikaye, go: 'kesh_hikaye' },
      { t: 'Payını al. (1 Konserve)', if: () => !F().keshPay && has('konserve'), fx: () => { F().keshPay = 1; take('konserve'); trust('kesh', 12); } },
      { t: 'Yola devam.' },
    ] },
  kesh_affet: { w: 'kesh', t: 'Affetmedi. Hiç kızmamış. Bu daha kötü. Kızsaydı ödeşirdik. Şimdi iyi biri olmam lazım. Çok yorucu.', o: [{ t: 'Alışırsın.' }] },
  kesh_hikaye: { w: 'kesh', t: 'Beni büyüten kadın "istersen vermezler, alırsan söverler, en azından karnın doyar" derdi. Şimdi biri bana bir şey verince ne yapacağımı bilemiyorum.', fx: () => { F().keshHikaye = 1; },
    o: [{ t: 'Alış o zaman. Bizde paylaşılır.', fx: () => trust('kesh', 14) }, { t: 'Benden çalarsan elini kırarım.', fx: () => trust('kesh', -12) }] },

  // ---------- ÇİFTLİK ----------
  edo: { w: 'edo', t: () => F().ciftlikBitti ? (F().edoOlu ? '...' : 'Lale\'yi bahçeye gömdüm. Artık gece sessiz. İlk defa sessizlik iyi geliyor.') : 'Tanrıya şükür, birileri! Torunum Lale ahırda. Üç gündür içeriden sesleniyor. Kapı sıkışmış, gücüm yetmiyor. Ne olur açın!',
    o: () => F().ciftlikBitti ? [{ t: 'Başın sağ olsun.' }] : [
      { t: '(Sesi dikkatle dinle)', if: () => !F().sesAnladi, chk: ['per', 5], go: 'edo_anla', fail: 'edo_anlama' },
      { t: 'Edo, o ses Lale değil.', if: () => F().sesAnladi, chk: ['cha', 4], go: 'edo_kabul', fail: 'edo_red' },
      { t: 'Kapıyı açıyorum. Geri çekil.', fx: () => barn() },
      { t: 'Bu bizim işimiz değil.', fx: () => { trust('mira', F().miraSoz ? -18 : -8); trust('toren', -3); } },
    ] },
  edo_anla: { w: 'ses', t: '"Dede? Kapıyı açar mısın?" ... "Dede? Kapıyı açar mısın?"\n\nAynı cümle. Aynı duraklama. Aynı nefes. Bir insan aynı cümleyi iki kez böyle söyleyemez.', fx: () => { F().sesAnladi = 1; }, o: [{ t: '(Edo\'ya dön)', go: 'edo' }] },
  edo_anlama: { w: 'ses', t: '"Dede? Kapıyı açar mısın?"\n\nBir çocuk sesi. Korkmuş gibi. İçin sızlıyor.', o: [{ t: '(Edo\'ya dön)', go: 'edo' }] },
  edo_kabul: { w: 'edo', t: 'Biliyordum. İlk geceden biliyordum. Ama sesini bir daha duyamamaktan korktum. Onu... onu susturur musunuz? İkisi varlar içeride. Bunu al, hazırlıklı gir.', fx: () => { F().edoKabul = 1; give('molotof', 1); UI.toast('1 Molotof alındı', 'good'); trust('mira', 8); trust('toren', 5); }, o: [{ t: 'Hazırız. Kapıyı açıyorum.', fx: () => barn() }, { t: 'Önce hazırlanalım.' }] },
  edo_red: { w: 'edo', t: 'Yalan! Torunumun sesini senden mi öğreneceğim? Açmazsan ben açarım!', o: [{ t: 'Dur! Tamam, ben açıyorum.', fx: () => barn() }, { t: '(Kapıyı açmasına izin ver)', fx: () => { F().edoOlu = 1; trustAll(-10); barn(); } }] },
  edo_son: { w: 'edo', t: 'Bitti mi? ... Bitti. Karımın mektubunu al. İstasyonda çalışırdı. Bir de tüfeğimi. Bende duracağına, yaşayacak olanda dursun.', fx: () => { addNote('edo'); give('tufek'); give('mermi', 4); UI.toast('Av Tüfeği ve 4 Mermi alındı', 'good'); trust('mira', 6); }, o: [{ t: 'Kendine iyi bak Edo.' }] },
  edo_son_olu: { t: 'Edo kapının eşiğinde yatıyor. Cebinde karısından kalma bir mektup, duvarda bir av tüfeği var. İçeride bir ses, bu kez yaşlı bir adamınki, bir kez daha "Lale?" dedi ve sustu.', fx: () => { addNote('edo'); give('tufek'); give('mermi', 4); UI.toast('Av Tüfeği ve 4 Mermi alındı'); }, o: [{ t: 'Al ve git.' }] },

  // ---------- KONTROL NOKTASI ----------
  voss: { w: 'voss', t: () => F().kontrolBitti ? 'Yol açık dedim. Fikrimi değiştirmeden yürü.' : member('toren') ? 'Dur bakalım. Oh. Oh, bu güzel. Toren. Aşağı Dere\'nin kapıcısı. Üç yıldır seni arıyorum.' : F().yagmaciOldu ? 'Dur bakalım. Batı yolundaki iki adamım dönmedi. Sen o yoldan geldin. Tuhaf.' : 'Dur bakalım. Bu yol benim. Geçen öder, ödemeyen kalır.',
    o: () => F().kontrolBitti ? [{ t: 'Gidiyorum.' }] : [
      { t: 'Geçiş ücreti ne?', go: 'voss_ucret' },
      { t: 'İstasyon düzelirse senin de suyun olur Voss. Bizi durdurma.', chk: ['cha', 6], go: 'voss_ikna', fail: 'voss_red' },
      { t: 'Kaç adamını gömmeye hazırsın?', chk: ['str', 7], go: 'voss_korku', fail: 'voss_red' },
      { t: 'Kasadaki toka Lena\'nın mıydı?', if: () => F().keshKasa && S.notes.includes('voss'), go: 'voss_lena' },
      { t: 'Toren\'i al. Bizi geçir.', if: () => member('toren'), go: 'voss_sat' },
      { t: 'Konuşma bitti. (Saldır)', fx: () => vossFight() },
      { t: 'Sonra döneceğim. (Geri çekil)', fx: () => G.stepBack() },
    ] },
  voss_ucret: { w: 'voss', t: 'Üç konserve. Ya da bir tabanca dolusu mermi: on tane. Yarın sorarsan dört olur.',
    o: [
      { t: '3 Konserve ver.', if: () => has('konserve', 3), fx: () => { take('konserve', 3); vossPeace(); } },
      { t: '10 Mermi ver.', if: () => has('mermi', 10), fx: () => { take('mermi', 10); vossPeace(); } },
      { t: 'Başka bir yol bulalım.', go: 'voss' },
    ] },
  voss_lena: { w: 'voss', t: '... Bu adı nereden biliyorsun? Kızımdı. Aşağı Dere\'dekiler ekmek vermedi o kış. Dört gün. Sonra ben de onlara vermedim.\n\nGeç. Tokayı bulursan... Hayır. Sende kalsın. Geç.', o: [{ t: '(Sessizce geç)', fx: () => { vossPeace(); trustAll(8); gainXp(60); codex('vossk'); } }] },
  voss_ikna: { w: 'voss', t: 'Su. Hm. Benimkiler de çamur içiyor, doğru. Geç. Ama çekirdeği alıp kaybolursan Son Ocak\'ın yerini biliyorum.', o: [{ t: 'Anlaştık.', fx: () => { vossPeace(); trustAll(8); gainXp(40); } }] },
  voss_korku: { w: 'voss', t: '... Gözünde bir şey var. Daha önce gördüm. Onu gören adamların çoğu artık yok. Geçin. Çabuk geçin.', o: [{ t: 'Akıllıca.', fx: () => { vossPeace(); trustAll(6); gainXp(40); } }] },
  voss_red: { w: 'voss', t: 'Güldürme beni. Çocuklar, bunların çantalarında ne var bir bakın!', o: [{ t: 'Silahlara!', fx: () => vossFight() }] },
  voss_sat: { w: 'toren', t: 'Demek böyle. ... Biliyor musun, bu sefer kapının doğru tarafında duruyorum sanmıştım.',
    o: [
      { t: '(Toren\'i teslim et)', fx: () => { leave('toren', 'satildi'); trustAll(-30); vossPeace(); G.syncParty(); } },
      { t: 'Hayır. Blöftü. Voss, onu alamazsın.', fx: () => { trust('toren', 10); vossFight(); } },
    ] },
  voss_son: { t: 'Voss yere yığıldığında yol sessizleşti. Avucunda küçük, mavi bir çocuk tokası var. Köprü artık kimsenin değil.', o: [{ t: 'Tokayı onunla göm.', fx: () => trustAll(5) }, { t: 'Yürümeye devam et.' }] },

  // ---------- POMPA ----------
  kapi: { t: 'Ana salonun çelik kapısı. Arkasından derin, düzenli bir uğultu geliyor. Uğultunun içinde nefes sesleri var.',
    o: [
      { t: 'İstasyon Anahtarı\'nı kullan.', if: () => has('anahtar'), fx: () => openGate() },
      { t: 'Kesh, bu kilit sende.', if: () => member('kesh'), fx: () => { trust('kesh', 5); openGate(); } },
      { t: 'Kapıyı zorla.', chk: ['str', 6], fx: () => openGate(), fail: 'kapi_ses' },
      { t: 'Geri çekil.' },
    ] },
  kapi_ses: { t: 'Menteşeler kopuyor. Kapı büyük bir gürültüyle devriliyor. İçerideki nefes sesleri bir anlığına kesiliyor.', o: [{ t: 'Hazır olun!', fx: () => { openGate(); G.alarm('salon'); } }] },
  cekirdek: { t: () => 'Çekirdek, avucuna sığacak kadar küçük, mavi bir ışık. Pompa onun etrafında nefes alıp veriyor. Karanlıkta Koro duruyor: onlarca Suskun\'un iç içe geçmiş gövdesi. Uyuyor. Uğultu onu uyutuyor.' + (canReverse() ? '\n\nArtık biliyorsun: bu frekans ters çevrilebilir.' : ''),
    o: [
      { t: 'Çekirdeği sök. Son Ocak yaşayacak.', go: 'cek_al' },
      { t: 'Çekirdeği yerinde bırak. Bu şey uyanmamalı.', go: 'cek_birak' },
      { t: 'Frekansı ters çevir.', if: () => canReverse(), go: 'cek_ters' },
      { t: 'Çekirdeği kuleye bağla. Onlara insan sesi duyur.', if: () => F().kuleHazir, go: 'cek_kule' },
      { t: 'Henüz değil.' },
    ] },
  cek_al: { t: 'Elin çekirdeğe değdiği an uğultu kesiliyor. Elli yıldır ilk kez gerçek bir sessizlik.\n\nSonra yüzlerce ses, hepsi birden, senin adını söylüyor.', o: [{ t: 'Savaş!', fx: () => G.finalFight() }, { t: '(Elini çek)' }] },
  cek_birak: { t: 'Geri dönersen elin boş olacak. Son Ocak göç etmek zorunda kalacak. Ama Koro uyumaya devam edecek.', o: [{ t: 'Kararım bu.', fx: () => ending('ninni') }, { t: 'Bir daha düşüneyim.', go: 'cekirdek' }] },
  cek_ters: { t: 'Kol paslı ve ağır. Mühendis haklıydı: biri onu sonuna kadar tutmalı. Tutan kişi, salondaki bütün sesleri tek başına duyacak.',
    o: [
      { t: () => `${loyal(70).n} öne çıkıyor: "Ben tutarım."`, if: () => loyal(70), go: 'ters_yoldas' },
      { t: 'Kolu kendin tut.', fx: () => ending('uyanis_kendin') },
      { t: 'Bir daha düşüneyim.', go: 'cekirdek' },
    ] },
  cek_kule: { t: 'Kabloyu bağlıyorsun. Kule uyanıyor. Elli yıldır ninni çalan frekans şimdi boş, bir ses bekliyor.\n\nSula haklıysa aradıkları şey bir şarkı değil. Birinin gerçekten konuşması.',
    o: [{ t: 'Mikrofona adlarını oku. Bildiğin herkesin adını.', fx: () => ending('yayin') }, { t: 'Bir daha düşüneyim.', go: 'cekirdek' }] },
  // ---------- KULE ----------
  kule_masa: { w: () => F().yankiSavas ? '' : 'yanki', t: () => F().kuleHazir ? 'Masa sıcak. İbreler titriyor. Kule, istasyondaki çekirdekten gelecek sesi bekliyor.' : F().yankiSavas ? 'Yayın masası hâlâ çalışıyor. Hoparlörden yalnızca hışırtı geliyor. Verici kartı yanmış, ama elindeki hurdalarla onarılabilir gibi.' : '"Masaya dokunma." Hoparlörden gelen ses senin sesin. "Yorgunsun. Otur. Ben senin yerine yürürüm."\n\nCamın arkasında iki kişi duruyor. Birinin yüzü seninki.',
    o: [
      { t: '(Fişi çek)', if: () => !F().yankiSavas, fx: () => yankiFight() },
      { t: '"Sen ne istiyorsun?"', if: () => !F().yankiSavas, go: 'kule_ses' },
      { t: 'Vericiyi onar. (3 Hurda)', if: () => F().yankiBitti && !F().kuleHazir && has('hurda', 3), fx: () => { take('hurda', 3); F().kuleHazir = 1; gainXp(50); }, go: 'kule_onar' },
      { t: '(Uzaklaş)' },
    ] },
  kule_ses: { w: 'yanki', t: '"Hatırlanmak. Sen de öyle değil mi? Adını söyleyecek kaç kişi kaldı? Say. ... Ben sayarım. Hepsini bilirim."', fx: () => { codex('yanki'); }, o: [{ t: '(Fişi çek)', fx: () => yankiFight() }] },
  kule_acik: { t: 'Kendi yüzünle yerde yatan şey küle dönüşüyor. Hoparlör bir kez daha senin sesinle fısıldıyor: "Sıra sende." Sonra yalnızca hışırtı.', o: [{ t: 'Nefes al.' }] },
  kule_onar: { t: 'Verici kartı kıvılcım çıkarıyor, sonra ibreler bir bir kalkıyor. Kule artık yayın alabilir. İstasyondaki çekirdek bağlanırsa, bütün vadi duyar.', o: [{ t: 'İstasyona gitmeli.' }] },
  ters_yoldas: { w: () => loyal(70).id, t: 'İtiraz etme. Bu dünyada birine sırtımı dönebildim. Çoğu insan bunu yaşamadan gitti. Hadi, siz çıkın.',
    o: [{ t: 'Seni unutmayacağım.', fx: () => { const m = loyal(70); F().fedakar = m.n; leave(m.id, 'feda'); ending('uyanis_yoldas'); } }, { t: 'Hayır. Bu benim yüküm.', fx: () => ending('uyanis_kendin') }] },
};

// ---------- YOL OLAYLARI ----------
const EVENTS = {
  gocmen: { w: 'gocmen', t: 'Yaklaşma. Bıçağım var. ... Titrediğine bakma, soğuktan. Oğlum iki gündür yemedi. Bir şey istemiyorum. Sadece söylüyorum.',
    o: [
      { t: '1 Konserve ver.', if: () => has('konserve'), fx: () => { take('konserve'); trust('mira', 10); trust('kesh', 6); trust('toren', 5); gocEnd(); } },
      { t: 'Bir şey söylemeden geç.', fx: () => { trust('mira', F().miraSoz ? -12 : -6); } },
      { t: 'Yolu sor.', chk: ['cha', 4], go: 'gocmen_bilgi', fail: 'gocmen_kacar' },
    ] },
  gocmen_bilgi: { t: '"İstasyonun oradan geldik. Alçaktan yürüyün, uyuyorlar. Çocuklar bunu bulmuştu, işinize yarar." Sana iki şişe ve bir bandaj uzatıyor.', fx: () => { give('sise', 2); give('bandaj'); gocEnd(); }, o: [{ t: 'Teşekkür et.' }] },
  gocmen_kacar: { t: 'Kadın çocuğu kolundan tutup ağaçların arasına koşuyor.', fx: () => gocEnd(), o: [{ t: 'Devam et.' }] },
  ses: { t: 'Ağaçların arasından biri adını söylüyor. Ses, yıllar önce kaybettiğin birine ait.',
    o: [
      { t: 'Cevap verme. Herkesi sustur.', fx: () => trustAll(4) },
      { t: 'Sesin ne dediğini anlamaya çalış.', chk: ['per', 5], go: 'ses_iyi', fail: 'ses_kotu' },
      { t: 'Sese doğru yürü.', go: 'ses_kotu' },
    ] },
  ses_iyi: { t: 'Ses adını söylüyor, sonra bir sayı dizisi. Aynı dizi, tekrar tekrar. Sanki bir yerden yayın alıyor. Aklına yazıyorsun.', fx: () => { F().yayin = 1; gainXp(25); }, o: [{ t: 'Sessizce uzaklaş.' }] },
  ses_kotu: { t: 'Bir el seni yakandan yakalayıp geri çekiyor. Bir pençe yüzünün önünden geçiyor. Koşuyorsunuz.', fx: () => { hero().hp = Math.max(5, hero().hp - 7); trustAll(-4); UI.toast('7 can kaybettin', 'bad'); }, o: [{ t: 'Nefes al.' }] },
  araba: { t: 'Devrilmiş eski bir kamyonet. Kasası kapalı, altından bir tıkırtı geliyor.',
    o: [
      { t: 'Kasayı zorla.', chk: ['str', 5], go: 'araba_iyi', fail: 'araba_kotu' },
      { t: 'Kesh açsın.', if: () => member('kesh'), fx: () => trust('kesh', 4), go: 'araba_iyi' },
      { t: 'Bulaşma, geç.' },
    ] },
  araba_iyi: { t: 'Tıkırtı gevşek bir levhaymış. İçeride eski bir avcının malzemeleri var.', fx: () => { F().arabaBitti = 1; give('konserve', 2); give('mermi', 5); give('ok', 4); give('alkol', 1); UI.toast('2 Konserve, 5 Mermi, 4 Ok, 1 Alkol', 'good'); }, o: [{ t: 'Topla ve devam et.' }] },
  araba_kotu: { t: 'Kapak elinin üstüne kapanıyor. Boşuna, üstelik canın yanıyor.', fx: () => { F().arabaBitti = 1; hero().hp = Math.max(5, hero().hp - 4); }, o: [{ t: 'Söverek devam et.' }] },
  ates: { t: 'Mola verdiniz. Ateşin başında uzun bir sessizlik oldu. Biri "Neden bize güveniyorsun?" diye sordu.',
    if: () => S.party.length > 1,
    o: [
      { t: '"Güvenmiyorum. Deniyorum."', fx: () => trustAll(6) },
      { t: '"Çünkü başka kimsem yok."', fx: () => trustAll(9) },
      { t: '"Size ihtiyacım var, o kadar."', fx: () => trustAll(-5) },
    ] },
};
// Yalnızca ateş başında, dinlenirken yaşanan sahneler
Object.assign(EVENTS, {
  gece_toren: { w: 'toren', t: 'Uyumadın. Ben de. ... Sırtını bana dönmüş yatıyordun. Fark ettim. Söz vermiştim, anlatayım mı?', if: () => trustOf('toren') >= 50 && !F().torenSir, o: [{ t: 'Anlat.', go: 'toren_sir' }, { t: 'Yarın.', fx: () => trust('toren', 2) }] },
  gece_kavga: { w: 'mira', t: 'Aşağı Dere\'yi yakanlardan biriymiş! Haberin var mıydı? Ben o köyde bir kadının yarasını dikmiştim. Şimdi aynı ateşin başında oturuyorum onunla.', if: () => member('mira') && member('toren') && F().torenSir,
    o: [
      { t: 'Mira haklı. Toren, bunu ona sen söylemeliydin.', fx: () => { trust('mira', 10); trust('toren', -4); } },
      { t: 'O gece kaçan adamla bugünkü aynı değil.', fx: () => { trust('toren', 12); trust('mira', -5); } },
      { t: 'İkiniz de beni sağ tuttunuz. Bunu birlikte taşıyacağız.', chk: ['cha', 5], fx: () => trustAll(10), fail: 'gece_kavga_kotu' },
    ] },
  gece_kavga_kotu: { w: 'mira', t: 'Güzel laflarla kapanmaz bu. İyi geceler.', fx: () => trust('mira', -3), o: [{ t: '...' }] },
  gece_kesh: { w: 'kesh', t: 'Şşt. Uyuyor musun? Çantandan bir şey aldım. Sonra geri koydum. Bunu niye söylediğimi bilmiyorum.', if: () => member('kesh') && trustOf('kesh') >= 45, o: [{ t: 'Teşekkür ederim.', fx: () => trust('kesh', 10) }, { t: 'Ne aldın?', go: 'gece_kesh2' }, { t: 'Uyu Kesh.', fx: () => trust('kesh', 2) }] },
  gece_kesh2: { w: 'kesh', t: 'Fotoğrafını. Kim olduklarını sormayacaktım. ... Kimler?', o: [{ t: '(Anlat)', fx: () => { trust('kesh', 14); gainXp(10); } }, { t: 'Artık yoklar.', fx: () => trust('kesh', 6) }] },
  gece_ses: { w: 'yanki', t: '"Hâlâ uyumadın mı?"\n\nSes çadırın dışından geliyor. Senin sesin. Herkes uyuyor.', if: () => S.day >= 2, o: [{ t: '(Kıpırdamadan bekle)', fx: () => { gainXp(15); codex('yanki'); } }, { t: '"Kimsin?"', fx: () => { S.fatigue = 25; codex('yanki'); UI.toast('Sabaha kadar uyuyamadın', 'bad'); } }] },
});
Object.assign(DLG, EVENTS);
const NIGHTS = ['gece_toren', 'ates', 'gece_kavga', 'gece_kesh', 'gece_ses'];
const nextNight = () => NIGHTS.find(e => !S.events.includes(e) && (!EVENTS[e].if || EVENTS[e].if()));

const canReverse = () => (S.notes.includes('istasyon') && S.notes.length >= 4) || (F().miraBilgi && trustOf('mira') >= 60 && S.notes.includes('istasyon'));

function miraJoin(d) { F().miraBitti = 1; join('mira'); if (F().miraIyi) d += 5; if (F().miraKorku) d -= 10; trust('mira', d); G.syncParty(); }
function torenJoin(d) { F().torenKatil = 1; F().torenAd = 1; join('toren'); trust('toren', d); G.syncParty(); }
function keshFree() { F().keshBitti = 1; gainXp(30); trust('mira', 6); G.refresh(); }
function keshJoin(d) { F().keshBitti = 1; join('kesh'); trust('kesh', d); trust('mira', 6); G.syncParty(); }
function vossPeace() { F().kontrolBitti = 1; F().gecis = 1; UI.toast('Köprü açıldı', 'good'); G.refresh(); }
function vossFight() { F().vossSavas = 1; G.fightGroup('voss'); }
function jonFight() { F().jonSavas = 1; G.fightGroup('jon'); }
function yankiFight() { F().yankiSavas = 1; codex('yanki'); G.fightGroup('yanki'); }
function ruyaEnd(d) { F().ruyaBitti = 1; F().torenSir = 1; trust('toren', d); gainXp(40); }
function gocEnd() { F().gocmenBitti = 1; G.refresh(); }
function barn() { F().ahirAcik = 1; G.removeObj('ahirkapi'); G.fightGroup('ahir'); }
function openGate() { F().salonAcik = 1; G.removeObj('salonkapi'); UI.toast('Ana salon açıldı'); save(); }

const OBJECTIVE = () => { const q = QUESTS.find(q => q.main && !q.done()); return q ? q.now() : ''; };

// ---------- GÜNLÜK ----------
const QUESTS = [
  { main: 1, n: 'Kuruyan kuyu', if: () => 1, done: () => F().gorev, now: () => 'Nara Ana ile ateşin başında konuş' },
  { main: 1, n: 'İstasyonun anahtarı', if: () => F().gorev, done: () => has('anahtar') || F().salonAcik, now: () => 'Orsa\'daki karakolda istasyon anahtarını ara' },
  { main: 1, n: 'Nehrin ötesi', if: () => F().gorev, done: () => S.visited.pompa, now: () => F().gecis ? 'Köprüyü geç ve Pompa İstasyonu\'na ulaş' : 'Nehri geç: Voss\'un köprüsü ya da güneydeki sazlık' },
  { main: 1, n: 'Büyük pompa', if: () => S.visited.pompa, done: () => F().salonAcik, now: () => 'İstasyonun ana salonuna gir' },
  { main: 1, n: 'Çekirdek', if: () => F().salonAcik, done: () => 0, now: () => 'Çekirdeğe ulaş ve karar ver' },
  { n: 'Arabanın ardındaki adam', if: () => F().torenGordu, done: () => F().torenKatil, now: () => 'Son Ocak yolunda bir adam iki Suskun\'un arasında kaldı.' },
  { n: 'On dört mezar', if: () => member('toren') && (F().torenSir || F().dereGeldi), done: () => F().ruyaBitti, now: () => 'Toren\'in geçmişi Aşağı Dere\'de. Köy, Son Ocak yolunun kuzeyinde.' },
  { n: 'Mira, koş', if: () => F().miraHikaye || F().jonGordu, done: () => F().jonBitti, now: () => 'Jon\'un sesi hâlâ Orsa\'daki eczaneden geliyor. Mira hazır olmadan onunla konuşamaz.' },
  { n: 'Kışlık', if: () => F().sulaGeldi || F().keshHikaye, done: () => F().sulaOzur && F().sulaIyi, now: () => F().sulaOzur ? 'Sula hasta. Bir İlk Yardım Çantası işe yarar.' : 'Kesh\'i büyüten Sula, ormandaki korucu kulübesinde yaşıyor.' },
  { n: 'Ahırdaki ses', if: () => S.visited.ciftlik, done: () => F().ciftlikBitti, now: () => 'Edo, torununun ahırda kilitli kaldığını söylüyor.' },
  { n: 'Kimse basmadı', if: () => S.visited.kule || S.notes.includes('kasaba'), done: () => F().kuleHazir, now: () => F().yankiBitti ? 'Yayın masasını 3 Hurda ile onar' : 'Nehrin ötesinde, kuzeydeki Yayın Kulesi\'ni araştır' },
];
// Bilgiler: karşılaşınca açılır
const CODEX = {
  suskun: { g: 'Yaratıklar', n: 'Suskun', t: 'Gözleri yok. Sesle avlanır. Göğsündeki yarıktan, aldığı insanların sesiyle konuşur. Gizlenerek yaklaş, şişe atıp dikkatini dağıt.\n\nGrup büyüdükçe daha uzun dayanır. 24 ila 38 can, pençe 6-9 hasar.' },
  cigirtkan: { g: 'Yaratıklar', n: 'Çığırtkan', t: 'Küçük ve hızlı. Üç metre içindeki herkesi sağır eden bir çığlık atar: 3 AP kaybedersin. Önce onu sustur.\n\n16 ila 26 can, pençe 3-6 hasar.' },
  koro: { g: 'Yaratıklar', n: 'Koro', t: 'Onlarca Suskun\'un iç içe geçmiş gövdesi. Yavaş ama kolları uzun ve çığlığı beş metreye ulaşır. İstasyonun uğultusu onu uyutuyor.\n\n78 ila 125 can, 8-13 hasar.' },
  yanki: { g: 'Yaratıklar', n: 'Yankı', t: 'Kulenin, bakanın kendi suretini verdiği Suskun. Yüzü senin yüzün, sesi senin sesin. Eksik olan tek şey, bir şeyi ilk kez söyleyebilmek.' },
  jon: { g: 'Yaratıklar', n: 'Jon', t: 'Mira\'nın arkadaşıydı. Tek cümlesi kaldı: "Mira, koş."' },
  yagmaci: { g: 'Yaratıklar', n: 'Voss\'un adamları', t: 'İnsan. Siper alır, ateş eder, korkar. Suskunlardan farkı, ne yaptığını bilmesi. Güveni düşük yoldaşların onların tarafına geçebilir.' },
  sessizlik: { g: 'Dünya', n: 'Sessizlik', t: 'Elli yıl önce, bir gece saat 03.10\'da herkes en sevdiği insanın sesini duydu ve evinden çıktı. Sabah insanların çoğu yoktu.' },
  vadi: { g: 'Dünya', n: 'Vareth Vadisi', t: 'Batıda Son Ocak, ortada Orsa, doğuda nehrin ötesinde Pompa İstasyonu. İki yakayı yalnızca köprü ve güneydeki sazlık birleştirir.' },
  hafiza: { g: 'Dünya', n: 'Ne arıyorlar?', t: 'Suskunlar öldürmek için değil, bir ses bulmak için geliyor. Hangi ses olduğunu unutmuşlar. İnsan ağzından çıkan yeni bir cümle onları durdurabiliyor.' },
  vossk: { g: 'Dünya', n: 'Lena', t: 'Voss\'un kızı. Aşağı Dere\'nin ekmek vermediği kış öldü. Köy ertesi kış yandı.' },
  ses: { g: 'Hayatta kalma', n: 'Ses ve gizlenme', t: 'Yürürken çevrendeki halka sesinin ulaştığı yeri gösterir. Gizlenince küçülür, yağmurda daha da küçülür. Gizliyken ya da uyurken yakalanan düşman ilk turunu kaybeder. Ateşli silahlar yeni Suskunlar çeker.' },
  guven: { g: 'Hayatta kalma', n: 'Güven', t: 'Her yoldaş seni ayrı değerlendirir.\n\n75 ve üstü: senin için ölür.\n40 altı: dövüşte emir dinlemez.\n35 altı: işler kötüyse kaçar.\n20 altı: insanlara karşı taraf değiştirebilir.' },
  siper: { g: 'Hayatta kalma', n: 'Siper ve dövüş', t: 'Önünde engel olan karakter siperdedir ve menzilli atışla zor vurulur. Yan tarafına geçersen siperi boşa çıkar. Her kare 1 AP harcar.' },
  beden: { g: 'Hayatta kalma', n: 'Açlık ve yorgunluk', t: 'Açlık 75\'i geçerse 1 AP kaybedersin. Yorgunluk 70\'i geçerse isabetin düşer. Yatakta ya da kamp ateşinde dinlen.' },
};
const PEOPLE = {
  nara: 'Son Ocak\'ın en yaşlısı. Sessizlik gecesini hatırlayan son insanlardan.', halk: 'Son Ocak\'ın kapısını bekliyor.', toren: 'Eski yağmacı. Üç kış önce Voss\'tan kaçtı.', mira: 'Şifacı. Orsa\'dan sağ çıkan tek kişi.', kesh: 'Hırsız. Açamadığı kilit az, tutabildiği söz daha az.',
  voss: 'Köprünün sahibi. Defterinde vadideki herkesin borcu yazılı.', edo: 'Çiftçi. Karısı istasyonda çalışıyordu.', sula: 'Ormanda yaşıyor. Kesh\'i o büyüttü.', ruya: 'Aşağı Dere\'den sağ kalan tek kişi. Mezarları tek başına kazıyor.', gocmen: 'Oğluyla birlikte batıya yürüyor.',
};
// Yürürken yoldaşların kendi kendine söyledikleri
const BARKS = {
  toren: { orsa: 'Pencerelere bakma. Kapılara bak.', kontrol: 'Köprüde hâlâ aynı bayrak. Aynı koku.', ciftlik: 'Bacadan duman çıkıyorsa ya umut vardır ya aptallık.', otobus: 'Bagajlar burada. İnsanlar yok.', pompa: 'Uğultuyu dişlerimde hissediyorum.', kamp: 'Demek bir kapının içi böyle görünüyor.', sazlik: 'Suyun sesi iyi. Bizi örter.', kule: 'Işık hâlâ yanıyor. Kim için?' },
  mira: { orsa: 'Buradan çıkarken arkama bakmamıştım.', kontrol: 'Silahını göster ama doğrultma.', ciftlik: 'Edo\'yu tanırım. Torunu vardı, Lale.', kulube: 'Bir baca, bir ışık. Biri burada hâlâ yaşıyor.', asagidere: 'Kül kokusu üç yılda gitmez mi?', pompa: 'Bu ses... Göğüslerindeki titreşimle aynı.', kamp: 'Çocuk sesi. Unutmuşum nasıl olduğunu.', sazlik: 'Çizmelerinizi sıkı bağlayın.' },
  kesh: { orsa: 'Market benim. Şey, yani, önden ben bakarım.', kontrol: 'Kafam görünmüyor değil mi? Eğileyim.', kulube: 'Çatıyı onarmış. Tek başına.', pompa: 'Bu kilitleri kim yapmışsa beni seviyormuş.', kamp: 'Bir sürü çadır, sıfır kilit. Garip insanlar.', kule: 'Tırmanabilirim. İster misin? İsteme.', asagidere: 'Burada çalacak bir şey yok. İyi.' },
};

const ENDINGS = {
  su: { n: 'Su', t: () => 'Çekirdek çantanda, hâlâ sıcak. Üç gün sonra Son Ocak\'ın kuyusundan ilk temiz su geldi. Çocuklar bağırarak güldü ve kimse onları susturmadı.\n\nAma doğudaki uğultu artık yok. O gece nöbetçiler, ufukta yüzlerce sesin birlikte uyandığını duydu.' },
  ninni: { n: 'Ninni', t: () => 'Eli boş döndün ve gerçeği söyledin. Bazıları sana küfretti. Nara Ana sadece başını salladı.\n\nOtuz bir kişi ilk karla birlikte güneye yürüdü. Arkalarında istasyon mırıldanmaya devam etti ve Koro uyudu. Kimse yaptığını bilmeyecek.' },
  uyanis_kendin: { n: 'Uyanış', t: () => 'Kolu tuttun. Bütün sesler içinden geçti: anneler, bekçiler, Lale, Jon. Sonra hepsi aynı anda sustu.\n\nKaranlıkta bir Suskun dizlerinin üstüne çöktü ve elli yıldır ilk kez kendi sesiyle konuştu: "Neredeyim?"\n\nSen cevap veremedin. Sesin artık sende değildi.' },
  uyanis_yoldas: { n: 'Uyanış', t: () => `${F().fedakar} kolu bırakmadı. Kapının dışından önce çığlıkları, sonra sessizliği duydun.\n\nSonra bir Suskun sendeleyerek dışarı çıktı, ellerine baktı ve kendi sesiyle sordu: "Neredeyim?"\n\nSon Ocak\'ta artık bir ateş daha yanıyor. Yanında kimse oturmuyor. Herkes kimin yeri olduğunu biliyor.` },
};
ENDINGS.yayin = { n: 'Yayın', t: () => 'Önce kendi adını söyledin. Sonra Nara\'yı, Edo\'yu, Lale\'yi, Jon\'u, Lena\'yı. Aşağı Dere\'deki on dört adı. Sesin kısılana kadar.\n\nVadinin her yerinde Suskunlar durdu ve kuleye döndü. Kimse koşmadı. Kimse çığlık atmadı. Sabaha karşı biri, sonra bir başkası, kendi adını fısıldadı.\n\nPompa çalışmaya devam ediyor. Kuyuda su var. Her gece saat 03.10\'da birisi kuleye çıkıp adları okuyor. Bu gece sıra sende.' };
const FATE = {
  ayrildi: (m, n) => `${n} kendi yoluna gitti. Bazen batı yolunda onu gördüğünü söyleyenler oluyor.`,
  yaninda: m => m.trust >= 75 ? `${m.n} yanından hiç ayrılmadı. Sorana "ailem" dedi.` : m.trust >= 40 ? `${m.n} bir süre daha seninle kaldı. Her sabah gitmediğine biraz şaşırdın.` : `${m.n} ilk gece kimseye haber vermeden gitti.`,
  oldu: (m, n) => `${n} yolda öldü. Mezarını yalnızca sen biliyorsun.`,
  gitti: (m, n) => `${n} dövüşün ortasında seni bıraktı. Nerede olduğunu kimse bilmiyor.`,
  ihanet: (m, n) => `${n} sana silah çekti. Bunu neden yaptığını bazen hâlâ düşünüyorsun.`,
  satildi: (m, n) => `${n} Voss'un kapısında kaldı. Adını bir daha kimse anmadı, sen de.`,
  feda: (m, n) => `${n} sana güvendi. Sonuna kadar.`,
};
