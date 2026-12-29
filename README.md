# Suskun Yıllar

Elli yıldır kimse bağırmadı. Suskunlar sesle avlanıyor ve aldıkları insanların son sözlerini onların sesiyle tekrarlıyor.

İzometrik piksel rol yapma oyunu: açık dünya, zar ve yetenekle ilerleyen diyaloglar, güvene bağlı yoldaşlar, sıra tabanlı dövüş ve istemezsen kaçınabileceğin çatışmalar. Saf JavaScript ve Canvas, kurulum gerektirmez.

![Ana menü](img/menu.jpg)
![Karavan Pazarı](img/pazar.jpg)
![Dövüş](img/dovus.jpg)

## Oynamak
`index.html` dosyasını tarayıcıda aç. Bilgisayarda fare ve klavye, telefonda dokunma ve yürüme çubuğu ile oynanır.

| Tuş | İş |
|---|---|
| WASD / tıklama | Yürü |
| E | Etkileşim |
| C | Gizlen |
| B | Şişe at |
| I, J, K, M | Çanta, günlük, grup, harita |
| Boşluk, R, F, T, Q | Dövüşte: sırayı bitir, doldur, dipçik, yatıştır, kaç |

Tasarım kararları `TASARIM.md` içinde. Kontrol: `node test/kontrol.js`

`test/baris.js` savaşsız yolları dener: tarayıcı konsolunda dosyayı yükleyip `await barisTest()` yaz.
