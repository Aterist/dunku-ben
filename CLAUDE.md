# Dünkü Ben: çalışma kuralları

Tarayıcıda oynanan, tek dosyalık (`index.html`) roguelite. Oyuncu 5,5 dakika hayatta kalır, sonunda kendi önceki kazanan build'iyle dövüşür. Oyunun çekirdeği **"ölünce farklı bir seçimle tekrar deneme isteği"**. Her değişiklik bunu korumalı: tek bir build baskın olmamalı, oyun da fazla kolaylaşmamalı.

Türkçe ve kısa yaz.

## Hat

Her oyun değişikliği bu sırayla ilerler. Adım atlanmaz.

1. **Fikir**: ne değişecek, oyuncu ne hissedecek, bir cümle.
2. **Plan**: dokunulacak yerler, eklenecek test, beklenen denge etkisi. Kullanıcının onayını bekle.
3. **Kod**: yeni dalda (`ozellik/...`, `denge/...`, `duzeltme/...`).
4. **Test**: `npm test`. Yeni davranış için test ekle.
5. **Denge simülasyonu**: `npm run sim`, sonra `npm run sim:esik`. Değişen `sim/rapor.md` ve `sim/rapor.json` commit'e girer.
6. **İnceleme**: `/incele`. Kodu yazmamış ayrı bir ajan bakar.
7. **PR**: ne değişti, testler, denge farkı. GitHub kontrolleri geçince kullanıcıya sormadan birleştir, yayını kontrol et. Test ya da denge eşiği bozulursa birleştirme, kullanıcıya yaz.
8. **Yayın**: `main`'e birleşince GitHub Actions testleri çalıştırır, geçerse Pages'e yayınlar.

Komutlar: `/ozellik <fikir>` hattın tamamını yürütür, `/denge` denge sorunlarını bulur, `/incele` bağımsız inceleme yaptırır.

## Komutlar

| Komut | Ne yapar | Süre |
|---|---|---|
| `npm test` | Oyun, simülasyon, sunucu ve Android kabuğu testleri | ~40 sn |
| `npm run sim` | Kısa simülasyon (406 run), `sim/rapor.md` ve `sim/rapor.json` yazar | ~8 dk (2 çekirdek) |
| `npm run sim:uzun` | Uzun simülasyon (1880 run), `sim/uzun/` altına yazar | ~40 dk |
| `npm run sim:esik` | `sim/rapor.json`'u `sim/esikler.json` ile denetler; yeni ihlalde hata verir | anında |
| `npm run sim:esik -- sim/uzun/rapor.json` | Aynı denetim, uzun rapor için | anında |
| `node sim/secim.js 4` | "Bir daha sorma, en iyiyi seç" seçimini rastgele ve bot seçimleriyle karşılaştırır, ekrana yazar | ~30 dk (4 çekirdek) |
| `node sim/birlesim.js` | Birleşim arayan oyuncu eşi son boş yerde buluyor mu, finale kadar 3. düzeye yetişiyor mu (eski sürüm için: `node sim/birlesim.js 30 baska.html`) | ~2 dk |
| `node sim/guc.js 40` | Birleşimlerin gücünü ölçer: aynı run'lar birleşim açık ve kapalı oynanır, gizlenecekler (`GIZLI`) buna göre seçilir (tek birleşim için: `node sim/guc.js 40 ham.json anahtar`; altı güçte yanına sığan öbür birleşimlerin her biriyle: sonuna `hepsi`, yalnız biriyle: onun anahtarı) | ~20 dk (4 çekirdek) |
| `node sim/skor.js` | Skor listesinin katsayıları (`SKOR`) ne veriyor: kazanan ve kaybeden run ile düellonun tipik skoru, hasarın payı, en yüksek sayılar (sunucudaki `TAVAN` bunlara göre) | ~4 dk |
| `node sim/omur.js 20` | Bir run'da hangi silah ve güç kaç sayar, altın hedefine kaç run'da varılır (`HEDEF` buna göre seçilir) | ~3 dk |
| `node sim/omur.js hafta 3` | Sıfırdan başlayan biri 25 altının hepsini kaç run'da toplar: planlı ve plansız oyuncu (amaç 14-21 run) | ~5 dk |
| `npm run sim:kapi` | Rakibin atışlarında kaçış kalıyor mu, silah silah ölçer (`-- --dosya baska.html` ile eski sürüm) | ~10 sn |
| `npm run sim:kose` | Üstüne yürüyen oyuncu uzaktan vuran rakibi duvarda ne kadar tutabiliyor, silah silah ölçer (`-- --dosya baska.html` ile eski sürüm) | ~10 sn |
| `npm run sim:fark -- eski.json yeni.json` | İki raporu karşılaştırır | anında |

Simülasyon seçenekleri: `npm run sim -- --tohum 7 --grup matris --cikti /tmp/x --ham 1 --dosya baska.html`. `--grup` yalnızca bir bölümü oynatır (`matris`, `yukseltme`, `nesil`, `arena`, `zincir`), `--ham 1` her run'ın kaydını `ham.json`'a yazar. Depodaki raporlar her zaman tohum 1 ile üretilir. Her raporun başında ölçtüğü oyunun özeti yazar; `sim/uzun/rapor.md` daha eski bir sürümü ölçüyor olabilir, denge kararından önce yenile.

## Kurallar

- **`main`'e doğrudan gönderme.** `main`'e giden her şey yayına çıkar. Dal ve PR kullan; kontroller geçince sormadan birleştir.
- **Oyun tek `index.html` olarak kalır.** Derleme adımı, paket, ayrı JS veya CSS dosyası ekleme. Sıralama sunucusu bunun dışındadır, `sunucu/` içinde durur; sunucu kapalıyken de oyun eksiksiz çalışmalı.
- **Nesille açılan içerik `ACIL` listesindedir** (ad: nesil). Açık mı diye yalnızca `acik(k)` ile bakılır. Ölçü `S.enGen`'dir (ulaşılan en yüksek nesil; düello saymaz, azalmaz). Zaten açık olan bir şeyi sonradan kilitleme. Kapalı güç `offer()`'da çıkmaz ama düelloda rakipte varsa çıkar; kapalı arena sıraya girmez. `npm run sim` run'ları `enGen` 0 ile oynar, yalnızca o gücün kendi ölçümü (`zorla:ayna` gibi) ve zincir senaryosu açar.
- **Ömür sayaçları ve altın yalnızca görüntüdür.** `S.omur` bütün run'ların toplamıdır (alanları kodda yazılı), `sayac(k)` ile artar, `HEDEF[k]`'ye gelince `altin(k)` doğru olur. Yeni silah ya da güç eklerken `HEDEF`'e hedef yaz, kendisi vurmuyorsa `oldur()`'da ne saydığını ve `SAYIM`'da açıklamasını ekle, altın çizimini `altin(k)`'ye bağla. Hedefi sonradan yükseltme: oyuncunun altını geri gider. Altın yalnızca oyuncunun eşyasındadır, rakipte ve onun attıklarında asla. Sayaçlar `R` kullanmaz.
- **`WK` ve `UK` sırasını değiştirme.** Eski meydan okuma bağlantıları bozulur. Yeni silah veya yükseltme sona eklenir.
- **Her metin `L('...')` içinde Türkçe yazılır**, İngilizcesi `EN` sözlüğüne eklenir. Silah, yükseltme ve düşman adları `EN_WEP`, `EN_UP`, `EN_FOE` içindedir.
- **Testi geçirmek için testi veya eşiği gevşetme.** Değişmesi gerekiyorsa nedenini söyle ve sor. `sim/esikler.json` içindeki `bilinen` listesine kullanıcı onayı olmadan kayıt ekleme.
- **Testler geçmeden yayın olmaz.** `.github/workflows/pages.yml` içindeki `deploy` işi `test` işine bağlı kalır.
- **Denge sayısı değiştiren iş ile başka iş aynı PR'da olmaz.** Özellik PR'ı sayıya dokunmak zorundaysa bunu planda söyle.
- **Rakibin uzak atışlarında neredeyse her zaman bir açık kapı kalır** (110 px'ten uzakta; üst üste binen atışlarda %5 kadarı kapanabilir, dibindeki atıştan tepki süresinde kaçılmaz). Yeni bir rakip atışı `kapi` ve `yelpaze` ile yazılır, imza hamleleri de bu kurala uyar; `tests/kapi.test.js` en üst yükseltmelerde de denetler.
- **Zorlanan oyuncuya destek (`KOL`, `destek`) sezdirilmez**: hiçbir ekranda, ipucunda ya da uyarıda yazmaz. Yalnızca ekler, iyi oynayandan bir şey almaz; `G.kol` 0 iken oyun desteksiz hâliyle birebir aynı kalmalı (aynı sayıda `R`). Başkasının build'ine karşı düelloda destek final başlarken sıfırlanır: final dövüşünde destek yoktur (finale kadar olan destek sürer).
- **Android uygulaması `android/` içindedir ve oyunu değiştirmeden sarar.** `index.html`'e uygulamaya özel kod ekleme; oyun yeni bir internet adresi ya da yazı tipi kullanırsa `android/` da güncellenir (`tests/android.test.js` denetler). İmza anahtarı ve parolası depoya asla girmez. Uygulamanın paket adı ve imzası değişmez, değişirse telefondaki sürüm güncellenemez.

## Simülasyonu okurken

- Botlar insan değildir. Raporda **ölçülen** (botların sonuçları) ile **tahmin** (bunun insan oyuncu için anlamı) ayrı tutulur. "Eğlenceli mi" kararı kullanıcınındır; simülasyondan bu sonucu çıkarma.
- Üç bot var: acemi (rastgele gezer, rastgele seçer), orta (sürüden kaçar, elindekini büyütür), iyi (mermi yolunu görür, rakibe göre mesafe tutar, kombo kurar). İyi botun yükseltme sırası (`sim/botlar.js` içinde `ONCELIK`) bir tahmindir.
- Parantez içindeki aralık %95 güven aralığıdır. Kısa simülasyonda hücre başına 2 run vardır; tek hücreye bakıp karar verme, toplamlara ve uzun rapora bak.
- Eşik sonuçları: **tamam**, **sınırda** (ölçüm eşiğin dışında ama run sayısı kesin demeye yetmiyor; uzun simülasyonla bak), **ihlal** (güven aralığı tümüyle eşiğin dışında), **bilinen ihlal** (kullanıcının bildiği, düzeltilmeyi bekleyen sorun), **ölçülemedi** (run az), **bozuk** (raporda ölçü yok ya da sayısı geçersiz; komut hata verir, raporu yeniden üret).
- **Oyunda iki zar var: oynanış `R`, süs `V`.** Parçacık, leke, parça saçılması, titreme ve ses tınısı `V` kullanır; düşman, mermi, teklif, arena gibi sonucu etkileyen her şey `R` kullanır. Yeni bir görsel ya da ses efekti yazarken `V` kullan: `R` kullanırsan oynanışın zar sırası kayar ve bütün ölçümler oynar. `V` ile yazılan süs değişikliğinde `sim:fark` "değişmedi" demeli (oyun özeti dışında); demiyorsa bir yere `R` karışmıştır.
- Oynanışta `R` tüketen bir değişiklik (yeni düşman, yeni zar atışı) bütün run'ları yeniden karar. Bu durumda kısa simülasyon yalnızca büyük kaymaları yakalar; `sim:fark` çıktısında "gürültü olabilir" satırları tek başına denge değişikliği sayılmaz, kuşkuluysa uzun simülasyona bak.
- Aynı tohum, aynı `index.html` ve aynı Node sürümü her zaman aynı raporu verir. Vermiyorsa oynanışa tohumsuz rastgelelik girmiştir: oynanışın zarı yalnızca `R` (`Math.random`) olmalı; `V`, `Date.now()` ve `crypto` oynanışı etkilememeli.
- Simülasyon oyuna yalnızca `window.__t`, `window.__bot` ve `Math.random` üzerinden dokunur. Oyunda bunlardan birini değiştirirsen `sim/cekirdek.js` ve testleri de güncelle.
- Silah, yükseltme ve arena listeleri oyundan okunur (`WK`, `UK`, `ARENA`, `BEATS`, `FIRST`). **Yeni silah ya da yükseltme ekleyince `sim/botlar.js` içindeki tablolara da ekle** (`MESAFE_ORTA`, `MESAFE_IYI`, `KACIS`, `ONCELIK_SILAH`, `ONCELIK_GENEL`); eklemezsen `npm test` hata verir. Oyundaki otomatik seçimin sırasına da ekle (`index.html` içinde `AUTO`) ve birlikte işe yaradığı güçlerle `UYUM` listesine de yaz. Aynı şekilde `sunucu/worker.mjs` başındaki `SILAH`, `YUKSELTME`, `GEREK` ve can sayıları da oyunla aynı kalmalı. Yeni bir tehlike türü (yerde alan, engel) eklediysen botların onu görüp görmediğine bak (`alan` işlevi).
- **Yeni silahın sesi de olur**: `index.html` içinde `TARIF`'e örnek, `SFX`'e silahın anahtarıyla aynı adda atış sesi ve `r_` ile başlayan rakip sesi eklenir; `npm test` üçünü de denetler. Ses 300 Hz üstünde de duyulmalı (telefon hoparlörü altını vermez). Silah sesi müziği bastırmaz: düzeyi `tests/game.test.js` içindeki `TAVAN`'ı geçmez.
- **Yeni silah ve gücün simgesi de olur**: `SIMGE` tablosuna rengi ve çizgisi yazılır (`simge(k)`); silah ekranı, seviye kartı ve oyundaki güç listesi onu kullanır.
- **Ekranın kenarına yazı ya da düğme koyarken** `--ku` (üst), `--ky` (yan) ve `--ka` (alt) payını ekle: uygulamada kameranın kapattığı yerdir, `Ana.java` yazar, web'de 0'dır. `.ov` ekranlarında pay kendiliğinden vardır.
- **Efektler müziği bastırmaz**: müziğin altında kalır, müziği kısmaz ve onunla aynı notaya basar. Perdeli kısım `nota` katmanıyla La ve oktavlarında yazılır, çalarken `ton(t)` ile çalan akora taşınır; perdesi kayan pes gövde (`govde`) kullanılmaz, akortsuz davul gibi duyulur.
- **Ansiklopedi oyunun kendi verisinden ve çiziminden oluşur.** Yeni silah, yükseltme, yaratık ya da arena ekleyince `index.html` içindeki `SAHNE`'ye resmini de ekle (yaratığın metni `ANS`'ta); `npm test` eksikleri söyler. Dünyayı `sahne()` çizer, göstergeleri `draw()` ekler.
- Silah matrisi Meydan arenasında oynanır; arenaların etkisi raporun "Arenalar" bölümündedir.
- Adım süresi 1/60 saniyedir ve değişmez; büyütmek oyunun dengesini değiştirir.

## Dosyalar

- Menü ekranları `index.html` içinde `#menu` altındadır: ana ekranda `data-ac="ad"` tuşu, aynı adlı `data-ek="ad"` bölümünü açar, başlığı `EK` tablosundadır. Yeni ekran için üçü birden eklenir (`tests/game.test.js` denetler); geri tuşu ve telefonun geri düğmesi kendiliğinden çalışır.
- Güç seçimi (`#level`) ve duraklatma (`#pause`) `.pen` sınıfıyla duran oyunun üstünde ortalanmış pencere olarak açılır; sığmazsa pencerenin içi kayar. O sırada `loop()` sahneyi yeniden çizmez (`dur`). Duraklatmadaki ses tuşları (`data-es`) menüdeki eşlerine basar.
- `index.html`: oyunun tamamı. Denge sayıları en üstte: `WEP`, `UP`, `FOE`, `FIRST`, `BEATS`, `EDGE`; ayrıca `KAPI` (rakip atışlarının boşluğu ve hız tavanı), `BIR` (birleşimler: iki gücü de 3 olunca `bir`/`rbir` ile açılır; düelloda ayrı alan taşımaz, düzeylerden bulunur; `es` yerine `bir` yazılırsa birleşimlerden doğar, `tek` ile yanına tek bir güç eklenir, `es` listesi bunlardan kurulur ve hepsi 3 olmalıdır, `eksikEs` onu saymaz), `GUC` ve `RGUC` (birleşimlerin oyuncudaki ve rakipteki sayıları), `GIZLI` (gizli birleşimler: en güçlüler; `gizli(k)` doğruysa hiçbir ekran adını, eşlerini ve ne yaptığını yazmaz, yalnızca var olduğu görünür; `S.bul` oyuncunun kurduklarını tutar, kendi seçip kurunca açılır, otomatik seçim kurarsa çalışır ama ele verilmez; yalnız yazıyı saklar, gücü ve teklifi değiştirmez; PR, commit ve belgede adları yazılmaz, oyuncu kendi bulsun), `SONES` (beş güç varken hiç çift yoksa eksik eşin teklif ağırlığı; eşleri `eksikEs` bulur), `VIS` (yoklama; `dmg` rakibin zehrine de işler, nesil payı yoklamada eklenmez), `ZEH`, `INV` ve `VAM` (rakibin zehri, vuruşundan sonraki dokunulmazlık ve Vampir'inin iyileştirmesi; nesil payı `rakipD` içinde), `GIR` (rakibin girdabı: çekişi oyuncu yavaşlayınca aynı oranda azalır, tutarken rakip daha seyrek saldırır), `SIM` (Fırtına: kaç çakışta biri oyuncuyu hedefler), `TUK` (ikinci dakikada Tükürücü payı), `RUN` (finale kadar geçen süre), `GOZ` (Yabancı'nın ilk run'da kısacık görünmesi; yalnızca görüntü, `R` kullanmaz), `KAN` (can azalınca kızaran ekran kenarı; yalnızca görüntü), `ALEV` (oyuncunun altın, rakibin mürekkep çerçeveli kızıl alevi; ikisi karışmamalı), `FENER` (oyuncunun sarı, dünkü benin mercan feneri; yalnızca görüntü; çizen `figure`, menüdeki eşi `#cvF` ve `#cvG`), `YUZ` ve `buyut` (yüz fotoğrafını düz renk ve mürekkep çizgiye çeviren `cizim`'in ayarları ve yüzün başlığı ne kadar doldurduğu; hepsi cihazda yapılır, bağlantıyla giden 8-bit kare `px` ayrıdır ve değişmez), `hazir` (bir kez çizilip `SPR`'de saklanan resimler), `MAG` (çekim noktası), `OLAY` (sürpriz olaylar: altın koşucu, koşucu akını, hazine çemberi; `olayPlan` run başında bir ya da ikisini seçer, `olay` yürütür, `yer` aralıkları başka anlara değmez, `duel` düelloda herkese aynı; altın koşucunun işareti `e.kacan`), `KOL` (zorlanan oyuncuya destek), `KOSE` (geri çekilen rakip duvar boyunca kayar, dibinde tutulursa işaret verip sıyrılır; `kacis`, `siyril`; sıyrılırken ateş etmez, gövdesi vurmaz, zar atmaz), `FIN` (finalin süresi, ikinci evre ve başta damlaların akma süresi; akıtan `topla`), `IMZA` (rakibin yarı canda açtığı hamleler), `ACIL` (nesille açılan güç ve arenalar), `GEC` (Geçitler kuyuları; geçiren `gec`, yaratığa yolu seçen `hedef`), `AYNA` ve `SURU` (iki gücün oyuncudaki ve `r` altında rakipteki sayıları), `GECE` (karanlık; yalnızca görüntü, `R` kullanmaz), `spawn`, `hit`, `hurt`, `resist`, `bossAI`, `finish` içindeki çarpanlar. Ömür sayaçları: `omur`, `oldur`, `altinOldu`; istatistik bölümü `omurYaz()` (menüde Geçmiş); altın çizim `ALT`, `altinB`, `alti`, `parilda`, `pirilti` ve CSS'te `.alt`, `.altk`.
- **Otomatik seçim** iki yerde durur: `G.kendi` yalnız o run (seviye ve duraklatma ekranındaki kutucuk), `S.oto` kalıcı (menüdeki Ayarlar kutucuğu; her run onunla başlar). Run içinde işaretlenen sonraki run'a geçmez.
- **Yasakla**: run başına bir hak (`G.yas`), seviye ekranında `#yasB`. İlk basış yalnızca kipi açar (`G.yasA`), sonra dokunulan güç `G.yasak`'a girer ve `offer()` onu o run'da bir daha vermez. Otomatik seçim ve botlar kullanmaz; düelloda da aynıdır.
- Alınacak güç kalmayınca seçim penceresi açılmaz: `levelUp()` `nefes()`'i çağırır, can eksikse kendiliğinden iyileştirir, doluysa sessizce geçer; yeniden çekme ve yasaklama hakkı harcanmaz.
- İpuçları (`#tip`) İstatistik düğmesini örtmez. Dar ekranda yeri akıştan gelir, bu yüzden `#tip` her zaman `#ist`'ten hemen önce durur.
- Gölgenin sözleri `index.html` içinde `SOZ` tablosundadır (kim: `ben`, `yab`, `dost`, `gun`; `{0}` arkadaşın adı). Yeni söz en çok 70 harf olur, İngilizcesi `EN` sözlüğüne eklenir; oyunu durdurmaz, `R` kullanmaz.
- Göndermeler (oyunlara, animelere, yayınlara küçük selamlar) `NADIR` tablosundadır; sıklığını `arada(k, kac, ilk)` sayar (sayaç `S.soz` içinde, zar atmaz). Kural: yalnızca gerçekten yakıştığı yerde, kendi sözümüzle; başka oyunun çizimi, logosu, birebir repliği olmaz ve ciddi finalde çıkmaz. Zafer sevinci `#eArt .dn` (üç galibiyette bir, `data-dans`; yüz hep bize dönük, gövdeye yuvarlak ya da ortadan çizgi eklenmez), Geçitler'in renkleri `KUYU`, Mayın'la biten run'ın sağ üstteki satırı `olumYaz()` (adları oyuncular yazar: yalnızca `textContent`).
- Hikâye sahneleri `#hikA .h0`-`.h3`, Hikâye sayfasının kapağı `#hikB`; ortak çizimler `h...` adlı `defs` parçalarıdır. Hareketler yalnızca CSS'tir, duran hâl de aynı olayı anlatır (hareket azaltma). Çizim adlarında Türkçe harf kullanma.
- `S.dene`: şimdiki asıl rakibe karşı denemeler (sayı, en uzun süre, rakibin en az kalan canı). `finish()` yazar, kazanınca ve sıfırlayınca başa döner, düello saymaz; rakip kartında görünür.
- Asıl run kazanılınca bitiş ekranının üstünde yeni gölge kutusu (`#eG`, yazan `golgeYaz`) durur: yeni gölgenin silahı, güçleri, hamlesi ve ona güçlü iki silah; bu iki düğme run'ı hemen başlatır. Kutuda yalnız güçlerin adı yazar. Aynı silahın %20 cezası her sonuçta `#again` düğmesinde yazar. Bitiş ekranı açıldıktan sonraki 0,4 saniyede dokunuş run başlatmaz (`yine`, `G.sonAt`).
- Düelloda kazanılan build saklanır: `S.foes[id].rem` (o rakibe rövanş), `S.sonD` (en son düello galibiyeti, herkese gönderilebilir). `finish()` yazar, `S.rival`'a dokunmaz. `kurtar()` açılışta bunlardan önceki galibiyetleri `S.hist`'ten bulur. Aynı build'i yenmek bir kez sayılır (`ayni()`: silah, güçler, nesil; can bakılmaz, çünkü geri getirilenin canı yaklaşıktır). Sunucuya giden kimlik canı da taşır (`ozet`). Gönderme düğmelerinin yazısını yalnızca `gonderYaz()` yazar.
- Günün gölgesi: o gün herkes aynı build'le düello yapar. Build tarihten hesaplanır (`gunBuild`), listeleri ve sayıları `GUN` içinde donuktur: değişirse eski sürümdeki oyuncu başka bir gölgeyle dövüşür (test kırılır). Yeni silah ya da güç için ileri tarihten geçerli ikinci bir liste yaz. Gün UTC+3 gece yarısı değişir, `bugun()` sunucudakiyle aynıdır; cihaz saati `gunSaat()` ile sunucuya göre düzelir, bağlantı yokken cihaz saati geçerlidir. Sonuçlar `S`'de değil `dunkuben_takvim` kaydındadır (`gunler`, `gunlerYaz`), `finish()` içinden `gunBitti()` yazar. `D.gun` olan düello `S.rival`, `S.foes`, `S.sonD` ve rövanşa dokunmaz. Listedeki kişinin en iyi galibiyeti `T.gunY`'de bekler, `gunYolla()` gönderir.
- İstatistik paneli `index.html` içindedir: sayaçlar `G.ist` (`vur` verilen hasar, `koru` engellenen hasar, `can` dolan can), yazanlar `pay`, `sildi`, `doldur`, gösteren `istYaz`. Yeni bir hasar, koruma ya da can kaynağı ekleyince satırını da yaz; sayaç hiçbir sonucu değiştirmez ve `R` kullanmaz. Yazı stilleri `YAZI` içindedir. Açık ya da küçük oluşu `S.istA`'da durur, yalnız düğmesine basınca değişir, yeni run öyle başlar.
- `tests/game.test.js`: oyun testleri (düello, rövanş, çeviri, ses, karşılık döngüsü).
- `tests/kose.test.js`, `sim/kose.js`: rakibin duvarda sıkışmaması testi ve ölçümü.
- `tests/sim.test.js`: simülasyon testleri (aynı tohum aynı sonuç).
- `tests/kapi.test.js`, `sim/kapi.js`: rakibin atışlarında kaçış boşluğu testi ve ölçümü.
- `sim/cekirdek.js`: oyunu jsdom'da açar, tek run oynatır. `sim/botlar.js`: botlar. `sim/senaryolar.js`: hangi run'lar oynanır. `sim/calistir.js`: komut. `sim/ozet.js`: rapor. `sim/secim.js`: otomatik seçim ölçümü. `sim/birlesim.js`: birleşim eşini bulma ölçümü. `sim/guc.js`: birleşimlerin gücü. `sim/omur.js`: ömür sayaçlarının hızı. `sim/esik.js`, `sim/fark.js`: denetim ve karşılaştırma.
- `sim/esikler.json`: denge eşikleri ve gerekçeleri. `sim/rapor.*`: kısa rapor. `sim/uzun/rapor.*`: uzun rapor.
- `sunucu/`: sıralamanın (düello galibiyetleri, en yüksek skorlar ve günün gölgesi) Cloudflare sunucusu (`worker.mjs`), veritabanı (`sema.sql`), kurulum ve temizlik (`README.md`). Oyunla birlikte yayınlanmaz, ayrı yayınlanır. `SKOR` katsayıları ve `RUN` değişirse sunucudaki `KATSAYI` ve `TAVAN` da değişir (test karşılaştırır): önce sunucu, sonra oyun.
- `tests/sunucu.test.js`: sunucu testleri (sayma, hile ve ad süzgeci, gizlilik, oyunla uyum) ve oyunun sunucuyla birlikte denendiği testler (katılma, bağlantı, sonuç gönderme, panel).
- `android/`: Android uygulaması (`src/Ana.java`), uygulama içi güncelleme (`src/Guncelle.java`, tuşu `assets/guncelle.js`), derleme (`derle.sh`), sanal telefon denemesi (`deneme.mjs`), açıklama (`README.md`). `tests/android.test.js`: uygulamanın oyunla uyumu.
- `.github/workflows/apk.yml`: PR'da sanal telefon denemesi, `main`'de imzalı APK'yı Releases'e koyma.
- `.github/workflows/pages.yml`: test ve yayın. `.github/workflows/denge.yml`: PR'da kısa simülasyon ve fark yorumu; elle uzun simülasyon.
