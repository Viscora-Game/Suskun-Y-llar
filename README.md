# Suskun Yıllar

Elli yıldır kimse bağırmadı. Suskunlar sesle avlanıyor ve aldıkları insanların son sözlerini onların sesiyle tekrarlıyor.

İzometrik piksel hayatta kalma ve rol yapma oyunu. **Hayatta Kal** modunda ağaç keser, kamp kurar, tarla eker, evleri yağmalar ve gece inen sürülere dayanırsın. **Hikâye** modunda: açık dünya, zar ve yetenekle ilerleyen diyaloglar, güvene bağlı yoldaşlar, sıra tabanlı dövüş ve istemezsen kaçınabileceğin çatışmalar. Saf JavaScript ve Canvas, kurulum gerektirmez.

![Ana menü](img/menu.jpg)
![Karavan Pazarı](img/pazar.jpg)
![Dövüş](img/dovus.jpg)
![Barikatlı ev](img/barikat.jpg)

<img src="img/telefon.jpg" width="260" alt="Telefonda dövüş düğmeleri"> <img src="img/arac.jpg" width="260" alt="Telefonda motosiklet sürüşü">

## Oynamak
**[Tarayıcıda hemen oyna](https://viscora-game.github.io/Suskun-Y-llar/)** ya da depoyu indirip `index.html` dosyasını aç. Bilgisayarda fare ve klavye, telefonda dokunma ve yürüme çubuğu ile oynanır.

| Tuş | İş |
|---|---|
| WASD / tıklama | Yürü |
| E | Etkileşim |
| C | Gizlen |
| B | Şişe at |
| V | Kamp kur: ateş, çadır, sandık, duvar, kapı, kapan, tarla |
| I, J, K, M | Çanta, günlük, grup, harita |
| Boşluk, F, R, G, H, T | Hayatta Kal dövüşü: vur, it, doldur, dipçik, yara sar, yatıştır |
| Boşluk, R, F, T, Q | Sıra tabanlı dövüş: sırayı bitir, doldur, dipçik, yatıştır, kaç |

Hayatta Kal modunda cesetleri göm: kokuları yaratıkları çeker. Geceyi kapısı ve pencereleri kapatılmış bir evde geçir, açıkta uyuyan ölebilir. Yolda çalışan araç bulursan binebilirsin.

Yolda tanıştığın insanları kampına çağır, onlara iş ver. Sekizinci gün kış başlar: palto, ateş ve kereste biriktir.

Telefona ya da bilgisayara kurmak için tarayıcı menüsünden "Uygulamayı yükle" ya da "Ana ekrana ekle" seç.

Tasarım kararları `TASARIM.md` içinde. Kontrol: `node test/kontrol.js`

`test/baris.js` savaşsız yolları dener: tarayıcı konsolunda dosyayı yükleyip `await barisTest()` yaz.
