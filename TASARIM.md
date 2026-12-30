# Suskun Yıllar (geçici ad): tasarım özeti

## Verilen kararlar
| # | Konu | Karar |
|---|---|---|
| 1 | Çöküş | Bilinmeyen gizem, hikâye boyunca parça parça açılır |
| 2 | Tehdit | Özgün bir tür |
| 3 | Zaman | Çöküşten yaklaşık 50 yıl sonra |
| 4 | Mekân | Kurgusal dünya |
| 5 | Ton | Kimseye güvenilmez ama güvenenler sadıktır |
| 6 | Kahraman | Oyuncunun yarattığı karakter |
| 7 | Yoldaşlar | Güven düşükse savaşta terk eder veya taraf değiştirir, yüksekse senin için savaşır |
| 8 | Seçimler | Büyük etki, farklı sonlar |
| 9 | Diyalog | Yetenek yeterse kesin başarı, yetmezse zar |
| 10-12 | Dövüş | Aynı haritada, kare ızgara, aksiyon puanı |
| 13 | Ölüm | Yoldaşlar kalıcı ölür, oyuncu kayıttan döner |
| 14 | Hayatta kalma | Sade: açlık, yorgunluk, yara |
| 15-16 | Eşya | Ağırlık limiti, gerçekçi ve kıt loot, yıpranma |
| 17 | Üretim | Kamp ve basit üretim |
| 18 | Harita | Tek parça açık dünya (320x224 kare, 24 bölge), yürüyerek gezilir. Gidilen yere haritadan hızlı yolculuk yapılır |
| 19 | Platform | PC ve mobil |
| 20 | Hedef | Oynanabilir demo, beğenilirse devam |

## Demo için benim doldurduğum boşluklar (değiştirilebilir)
- **Sessizlik:** 50 yıl önce bir gece herkes aynı sesi duydu. Sabaha insanların çoğu yoktu.
- **Suskunlar:** Kör, sesle avlanan varlıklar. Aldıkları insanların son sözlerini onların sesiyle tekrar ederler. Yani dünyada bir sese bile güvenilmez.
- **Gürültü:** Ateşli silah güçlüdür ama gürültü göstergesi dolarsa yeni Suskunlar gelir.
- **Yoldaşlar:** Toren (eski yağmacı), Mira (şifacı), Kesh (hırsız).
- **Amaç:** Son Ocak yerleşiminin suyu için Pompa İstasyonu'ndaki çekirdeği bulmak.

## Güven kuralları (0-100)
- **75 ve üstü:** +1 AP, yakınındaysa oyuncuya gelen ölümcül darbeyi üstlenir.
- **40-74:** Emirleri dinler.
- **40 altı:** Dövüşte kendi kafasına göre davranır.
- **35 altı:** Dövüş kötü gidiyorsa kaçıp grubu terk edebilir.
- **20 altı:** İnsan düşmanlara karşı dövüşte taraf değiştirebilir.

## İkinci sürüm: dünya ve hikâye
- **On yer:** Son Ocak, Aşağı Dere, Orsa Kasabası, Son Otobüs, Edo'nun çiftliği, Korucu kulübesi, Voss'un Köprüsü, Sazlık Geçit, Yayın Kulesi, Pompa İstasyonu. Listesi `js/maps.js` içinde `WORLD`.
- **Nehri geçmenin iki yolu:** Voss'un köprüsü (öde, ikna et, dövüş, Lena'yı sor) ya da güneydeki sazlık.
- **Yoldaşlarla yolda tanışılır:** Toren (Son Ocak'ın hemen doğusu, devrilmiş araba), Mira (Son Otobüs), Kesh (batı yolu, iki yağmacının elinde). Üçü de alınmayabilir.
- **Kişisel görevler:** Toren ve Rüya (On dört mezar), Mira ve Jon (Mira, koş), Kesh ve Sula (Kışlık).
- **Kamp geceleri:** ateş başında dinlenince güvene ve olaylara göre sahneler açılır (`NIGHTS`).
- **Sessizlik'in sırrı:** Yayın Kulesi'nde. Ninni Tasarısı, taşıyıcı frekans, yayını kimsenin başlatmamış olması.
- **Beş son:** Su, Ninni, Uyanış (kendin ya da yoldaşın), Yayın (kule onarılırsa).

## Üçüncü sürüm: koca vadi
- **24 bölge.** İlk on yere eklenenler: Sis Gölü, Karavan Pazarı, Karadamar Madeni, Kereste Kampı, Cam Bahçe, Nehir Rıhtımı, Sanayi Bölgesi, Araç Mezarlığı, Yedinci Gar, Taş Köy, Vareth Hastanesi, Sınır Kışlası, Dinleyenler Tapınağı, Gözlemevi. Yerleşimi `js/bolgeler.js`.
- **Yedi topluluk ve itibar:** Son Ocak, Karavan Pazarı, Cam Bahçe, Raylılar, Dinleyenler, Kışla, Kızıl Bez. Dostluk indirim getirir, kapı açar, sonu değiştirir. Hepsi dost, tarafsız ya da düşman olabilir.
- **İkinci perde:** Birinci perdenin sonundan sonra "sayan ses" başlar. Üç plaka (Raylılar, Dinleyenler, Kışla) Gözlemevi'ni açar. Her plakanın dövüşsüz bir yolu vardır. Dört büyük son: Kır, Buradayız, Buradayım, Sayan.
- **Yeni yoldaşlar:** Bren (dökmeci), Yasna (avcı), Dorn (kaçak asker). Yanında en çok üç yoldaş gezer, kalanlar kampta bekler.
- **Gelişme döngüsü (isteğe bağlı):** Uğultu Kökleri dalga dalga savaşılır ya da Uyku Otu ile sessizce sökülür. Parçalar dört nadirlikte düşer, özellik taşır, demirhanede +6'ya kadar dövülür. Sekiz ustalık yaptıkça artar. Hikâye bunları şart koşmaz.
- **Dört kuşanma yeri:** silah, gövde, baş, yüz. Hepsi karakterin üstünde ve portresinde görünür.
- **Dövüşten kaçınma:** şüphe, arama, kovalama basamakları; çalıda gizlenme; şişe ve saat; konuşma, rüşvet, tehdit; dövüş içinde kaçış.
- **Boş el yok:** Her silahla dipçik ya da kabza, silahsız yumruk vurulur (F).
- **Kamp:** Demirhane, bahçe, revir, telsiz, duvar kurulur ve büyütülür. İş panoları dört yerleşimde durur.
- **Zorluk kademesi:** Bölgeler 0-3 arası kademelidir. Yüksek kademe canavarlar zırh deler.

## Dördüncü sürüm: konuşan vadi
- **Dövüşmeden çözmek:** Suskun'a cevap, hayvana et, dövüş içinde yatıştırma (T). Hikâye dövüşlerinin de barışçıl yolu var; final hariç.
- **Altı boss:** Kör Usta, Dipteki, Son Şoför, Yüzsüz, Koca Yaralı, Ana Koro. Her birinin kendi hamlesi ve savaşsız yolu var.
- **Boş kalan yer:** Yoldaş kaybedilince beş adaydan biri bulunur; her kayıp için bir kişi.
- **Görünüm (`js/gorunum.js`):** seçilir yüzler, tür siluetleri, yön gölgesi, canlı su, panel çerçeveleri. Davranış `js/baris.js`, hikâye `js/vadi.js`.

## Beşinci sürüm: hayatta kalma
- **Ana odak hayatta kalmak, hikâye isteğe bağlı.** Yeni oyunda iki seçenek var. Hayatta Kal modunda başlangıç yeri, Suskun kalabalığı, ganimet ve baskın sıklığı seçilir. Vadideki hikâye orada da oynanabilir.
- **Toplama ve inşa (`js/insaat.js`):** Ağaç, kütük, kaya ve çalıdan malzeme. Ateş 4 taş ve 3 kereste ister. 14 yapı, dayanıklılık, onarım, söküm. Kesme sesi Suskunları çeker.
- **Su ve tarla:** Susuzluk, kirli su ve hastalık, yağmur fıçısı, üç günde olgunlaşan tarla.
- **Sürü (`js/hayat.js`):** Seçilen aralıkla saat 22.00'de iner. Açık varsa oradan, yoksa en zayıf yapıdan girer; şafakta dağılır.
- **Dünya (`js/mahalle.js`):** 320x320 kare. Vareth Şehri, Üst Mahalle, Liman, Karaağaç, Bağ Evleri ve diğerleri.
- **Harita ekranı (`js/harita.js`):** Kuş bakışı, sürüklenir, yakınlaşır, işaret konur.

## Altıncı sürüm: iki dövüş sistemi
- **Hayatta Kal modunda gerçek zamanlı (`js/canli.js`):** Suskunlar ve hayvanlarla dövüşte dünya durmaz. Vuruş nefes harcar; düşman vurmadan önce kolunu kaldırır, itmek ya da geri adım atmak vuruşu boşa çıkarır. Fark etmeyene ve uyuyana gafil vuruş 2-4 kat. Aynı anda en çok iki düşman vurur.
- **Sıra tabanlı kalanlar:** Hikâye modu, insanlar, bosslar, Yankılar ve Uğultu Kökleri.
- **Yoldaşlar** kendiliğinden dövüşür, düşerse 40 saniye içinde yarası sarılmalı. Güveni 20'nin altındaki dövüşmez, 35'in altındaki ağır yaralanınca kaçabilir.
- **Denge:** `test/canli.js` iki bot oynatır. Üç Suskun'a karşı durup vuran canının yarısından fazlasını kaybeder, itip çekilen neredeyse yarasız çıkar.

## Yedinci sürüm: yaşayan dünya, kokan ölüler
- **Rastgele insanlar (`js/yasam.js`):** Her gün yeniden kurulur. Pazar 14, Gar 10, Cam Bahçe 9, Son Ocak 7, Rıhtım 5 kişi. Yollarda en çok 5 yolcu, ıssız yerde en çok 1. Gece yerleşimler seyrelir, yollar boşalır. Gezer, laflar, düşmandan kaçar; bazen haritana bilmediğin bir yeri işlerler.
- **Leş kokusu (yalnız Hayatta Kal):** Ceset 6 saat sonra kokar, 24 saatte en ağır hâline gelir, 6 günde biter. Yakındaki Suskun ve yırtıcılar kokuya yürür, uzun kalırsa yenileri gelir, kampın yanındaki cesetler sürüyü en çok 5 kişi büyütür.
- **Gömme (iki modda da):** Üstü aranmış cesedin yanında durulur. Kürekle 3,6 saniye, elle 9 saniye. 2 metre içindekiler tek mezara girer. Yerleşimlerde ölüyü yerleşimliler kaldırır.
- **Canavar biçimleri (`js/bicim.js`):** On farklı Suskun, dört ayak koşan Koşucu, çenesi yarık Çığırtkan, soluk Tüküren, bozulmuş insan bosslar, paltolu Karst. `test/canavarlar.js` hepsini tek sayfaya dizer.

## Sekizinci sürüm: araçlar, sığınak, uyku
- **Araçlar (`js/arac.js`):** Otomobil, kamyonet, jip, traktör, motosiklet, bisiklet. Haritadaki duran araçların bir bölümü çalışır, gerisi sökülür. Durum, benzin, akü, bagaj saklanır. On iki bölgede çalışan bir araç hazır bekler. Yol hızlı, ot yavaş; motor sesi 11-14 metreden duyulur, bisiklet neredeyse sessiz. Hızlı çarpma Suskunları savurur ama aracı yıpratır. Haritadan yolculuk araçla üç kat kısa sürer ve benzin yer.
- **Araç çizimi:** Voksel model 32 açıda pişirilir, dikey şeritlerle derinliğe göre sıralanır.
- **Sığınak (`js/siginak.js`):** Kapı ve pencereye barikat (en çok üç tahta, kapıya dolap). Yerleşimlerde kurulmaz. Gece Suskunlar evi yoklar: açık yerden girer, yoksa cam kırar ya da barikatı döver; ses çıkmazsa 35-65 saniyede vazgeçer. Tek tahta iki Suskun'a yaklaşık yarım dakika dayanır.
- **Uyku:** Basılma ve uyanamama ihtimali uyumadan önce gösterilir. Yerleşim 0, kapalı ev en düşük, sonra çevrili kamp, araç, çadır, açık arazi. Koku, yakındaki yaratıklar ve gece artırır; nöbet tutan yoldaş azaltır. Ölüm yalnız Hayatta Kal modunda. Yorgunluk 100 olunca karakter olduğu yere yığılır.
- **Dokunmatik düzen (`js/dokunma.js`):** Solda çubuk ve gizlenme, sağda büyük vuruş düğmesi ve çevresinde yay biçimli küçük düğmeler. Vuruş düğmesinin halkası nefesi gösterir. Çanta, inşaat, günlük ve harita üst şeritte.
- **Test:** `test/ac.js` ve `test/surus.js`: on iki aracı yol bulmayla sürer. Dar ormanda geniş araçlar bazen yol bulamaz.

## Dokuzuncu sürüm: mevsimler, kamp halkı, ortak düşman

- **Sıra tabanlı dövüş (`js/hamle.js`):** Her turda 10 hamle puanı ve bunlardan ayrı 5-6 metre bedava yürüyüş var. Sekiz özel hamle: Sert vuruş, Biç, Kafasına, Bacağına, Tekme, Koş, Hadi, Pusuda bekle. Art arda isabet hasarı artırır, devirmek 2 puan geri verir, 2 puana kadar sonraki tura kalır. Düşmanlar da 2 puan fazla alır ve %35 daha dayanıklıdır.
- **İnsanların aklı (`js/akil.js`):** Suskun gelince yerleşimciler silaha sarılır, çocuklar kaçar. Sana düşman insanlar bile önce Suskun'a döner, tehlike bitince o günlük barış olur. Suskunlar yerleşimlerden uzağa taşındı, kapılara bekçi kondu.
- **Yeni düşmanlar (`js/turler.js`):** Sürünen, Sırık, Şişkin (ölünce patlar), Kabuklu, Yapışık, yaban domuzu, yabani köpek, Kızıl kasap.
- **Mevsimler (`js/mevsim.js`):** 28 günlük yıl güzle başlar. Hava zamandan hesaplanır, bu yüzden telsizin tahmini doğrudur. Vücut ısısı kıyafete, ateşe, eve, araca ve ıslaklığa bakar. Kışın tarla büyümez.
- **Kamp halkı ve telsiz (`js/koloni.js`):** En çok 8 kişi. Altı iş: oduncu, çiftçi, avcı, bekçi, tamirci, aşçı. Yemek ve kereste kampın sandığından gider, moral 12'nin altına inen gider. Olaylar: yardım sandığı, yardım çağrısı, helikopter, kervan. Aynı anda tek olay sürer.
- **Müzik ve kurulum (`js/muzik.js`, `sw.js`):** Müzik anında üretilir ve duruma göre değişir. Oyun uygulama olarak kurulur; önce internete bakar, yoksa son indirilen kopyayı açar.
- **Sürüş:** Araç yerinde daha hızlı döner, yolun kapalıysa kendisi açık yana kırar, küçük çarpmalar hasar vermez. Ayarlardan kapatılır.

## Teknik
Saf JavaScript ve Canvas; dış bağımlılık yok. Karakterler, binalar, araçlar ve sesler kodla üretilir. Eşya simgelerinin bir bölümü ile ana menü resmi ChatGPT ile üretilip piksele indirgenmiştir (`js/gorsel.js`).
Oyunu açmak için `index.html` dosyasına çift tıkla.
`js/data.js` eşya ve karakterler, `js/story.js` hikâye, `js/maps.js` bölgeler, `js/art.js` temel çizimler, `js/terrain.js` zemin ve eşya dokuları, `js/creatures.js` Suskunlar, `js/fx.js` kan, duman, yağmur ve ışık,
`js/chars.js` karakterler, silah tutuşları (GRIP tablosu) ve simgeler, `js/pixel.js` pixel kareleri,
`js/govde.js` iskelet, giysi, canavar ve hayvanlar, `js/portre.js` portreler, `js/voksel.js` araç, çatı ve yapılar, `js/simge.js` simgeler,
`js/esya.js` ekipman, nadirlik, ustalık, `js/hikaye2.js` ikinci perde, `js/sistem.js` ticaret, iş, kök, kamp, demirhane, `js/ekran.js` ekranlar ve ayarlar,
`js/game.js` keşif, `js/combat.js` dövüş, `js/ui.js` arayüz.

Kontroller: `node test/kontrol.js` (diyalog ve haritalar), `test/duruslar.html` (bütün duruşlar), `test/denge.js` (dövüş dengesi).

Testler: `node test/kontrol.js` bağlantıları ve ulaşılabilirliği denetler. Tarayıcıda `test/yukle.js` yüklenip `await yukle()` denince `gezi(ROTA.kopru, ISTEK)` hikâyeyi yürüyerek oynar, `sonlar()` sonları, `denge(grup, yoldaşlar, sayı)` dövüş zorluğunu ölçer.

`perde2([/Aynaya yaklaş/, /Buradayız/, /seslen/])` ikinci perdeyi oynar. `test/dayan.js` içindeki `dayan(tur, perde)` haritadaki her kişi ve nesneyi rastgele cevaplarla dener.
