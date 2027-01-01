# Sıralama sunucusu

Bir oyuncu düello bağlantısı paylaşır. Bağlantıyı açan kişi finalde o build'e yenilirse paylaşan bir galibiyet kazanır. Yanında en yüksek skor listesi, kısa düelloların kendi skor listesi (oyunda "Kısa düello"), her gün sıfırdan başlayan günün gölgesi listesi ve sınırsız modun listesi vardır; hepsine tek katılmayla girilir. Listede ilk 10 ve kendi sıran görünür. Katılmak isteğe bağlıdır.

Aynı sunucu oyunu kaç cihazın, kaç run oynadığını da sayar (Oyuncu sayacı) ve oyuncuların oyunun içinden yazdığı görüşleri saklar (Görüşler).

Oyundan ayrıdır: `main`'e birleşmek bu sunucuyu yayınlamaz. Veritabanı bağının adı `DB`. Aynı kod aynı veritabanıyla iki adreste çalışır:

- **Asıl:** Workers betiği `liste`, adresi `https://liste.dunku-ben.workers.dev` (oyunda `SIRA`).
- **Yedek:** Pages projesi `dunku-ben-liste`, adresi `https://dunku-ben-liste.pages.dev` (oyunda `YEDEK`). `pages.dev` Türkiye'de engelli olduğu için artık asıl değildir. Eski sürümü kullananlar hâlâ buraya gelir, silme.

Sunucu tarayıcıdan yalnız oyunun yayınlandığı adreslerden istek alır (`worker.mjs`, `OYUN` ve `ITCH`): GitHub Pages ve itch.io'nun oyun dosyalarını sunduğu `html-classic.itch.zone`. O adresi itch.io'daki bütün oyunlar paylaşır; bu bir kimlik denetimi değildir, hile ve ad denetimi aynen çalışır. itch.io bu adresi değiştirirse oradaki oyunda sıralama açılmaz, listeye yenisi eklenir.

Oyun asıl adrese ulaşamazsa (5 saniye) yedeği dener. Hesabın workers.dev adı (`dunku-ben`) değişirse oyundaki adres kırılır.

## Ne sayılır

- Yenilen her kişi bir kez sayılır, build değişse de.
- Öbür yön de sayılır: listedeki kişi, listedeki başka birinin build'ini finalde yenerse (`/yendim`) galibiyet ona yazılır, yendiği kişi başına bir kez. Build'in bağlantıdan mı, skor listesinden mi geldiği fark etmez. Listede olmayan yenerse hiçbir şey gönderilmez.
- Build yendiği için bir ağdan bir kişiye günde en çok 5 galibiyet sayılır, fazlası bakılacaklara düşer; aşağıdaki toplam günlük sınır bunları da kapsar.
- Bir ağdan aynı kişiye günde 3, bir kişiye toplam günde 20 galibiyet sayılır. Fazlası kaybolmaz, bakılacaklara düşer.
- Aynı evden oynayan da onay beklemeden sayılır.
- Listedeki kişi dünkü halini yenerse o da sayılır, toplamda bir kez. Ağ sınırından yemez.
- Kendi bağlantını gizli pencerede ya da ikinci cihazda açıp yenilmek ayrı kişi gibi sayılır, hesap açtırmadan ayırt edilemez. Bunu bir ağdan günde 3 ve toplam günde 20 sınırı tutar.
- Oyunda kurulamayacak build reddedilir (6'dan fazla yükseltme, zehirsiz salgın, nesline göre fazla can).
- Sonucu oyuncunun tarayıcısı bildirir. Süzgeç kaba hileyi durdurur, kod yazmayı bilen biri yine de sahte galibiyet gönderebilir. Kalanı elle temizlenir.

### Skor

- Run'ın istatistikleri katsayıyla çarpılıp toplanır: normal run'da verdiğin hasar × 0,1, önlenen × 10, dolan can × 5; kısa düelloda ve normal süreli olmayan günün gölgesinde (29 Aralık 2026'ya kadar ve 2 Ocak 2027'den beri) × 1,5, × 50, × 25. Normal süreli düello (`uzun: true`) normal run gibi sayılır; `uzun` göndermeyen düello (kısa düello ve eski sürümler) 2 dakikalıktır, galibiyeti 120. saniyeden önce olamaz. Kazananınki 1,5 katı sayılır. Katsayılar oyunda `SKOR`, burada `KATSAYI`; test ikisini karşılaştırır. Nereden geldikleri: `node sim/skor.js`.
- Kısa düellonun skoru ayrı listededir (`/kisalar`, tablosu `skor_kisa`, build'leri `skor_kisa_build`): katsayıları başka olduğu için iki boy yan yana sıralanmaz. Aşağıdaki kuralların hepsi iki listede de geçerlidir.
- v1.0.402 ve öncesi kısa düelloda `uzun` göndermez ve tek liste bilir. Skoru kısa listesine yazılır, yanıt `ayri` der; böylece eski sürüm bu puanı normal listedeki en iyisi sanmaz.
- Tek liste günlerinden kalan kısa skorlar `tasi-kisa.sql` ile taşınır (sıra: `sema.sql`, sunucunun iki adresi, `tasi-kisa.sql`, en son oyun): satırda boy yazmaz ama puan hangi katsayıyla çıktıysa düello o boydadır, iki katsayı 5 ile 15 kat ayrı olduğu için karışmaz. O günlerde kişinin yalnızca en yüksek satırı tutulduğundan, kısa skoru yüksek olanın normal skoru hiç saklanmamıştır; normal listeye bir sonraki skoruyla girer.
- Oyun sayıları gönderir, puanı sunucu hesaplar. Kişinin her listede yalnızca en iyi skoru durur.
- Skorla birlikte yapıldığı build de gelir (`kod`: silah, güçler, nesil, can) ve listede o build'le düello tuşu çıkar. Build de `buildUygun` denetiminden geçer; uygun değilse yalnızca build atılır, skor yine sayılır. Build saklanmadan önce yapılmış skorun satırında tuş yoktur. Oyun, geçmişinde o skora uyan tek bir run bulursa oyuncuya sorar; onaylarsa aynı skoru build'iyle bir kez daha yollar ve satır tamamlanır.
- Build ayrı tablodadır (`skor_build`) ve skora puanıyla bağlanır: bakılacak skor aşağıdaki komutla onaylanınca build'i de listeye geçer.
- Bir run'da olamayacak sayılar reddedilir, botların ulaştığının epey üstündekiler (`TAVAN`) bakılacaklara düşer; kişinin sayılmış skoru yerinde kalır.
- Skoru da oyuncunun tarayıcısı bildirir: sınırların içinde uydurulmuş bir skor ayırt edilemez.

### Günün gölgesi

- Herkes o gün aynı build'e karşı oynar. Build'i oyun tarihten hesaplar (`gunBuild`), sunucu yalnızca günü bilir.
- Gün herkes için Türkiye saatiyle (UTC+3) gece yarısı değişir ve listede sunucunun saati geçerlidir. Cihazın saati yanlışsa oyun sunucunun gününe uyar.
- Yalnızca galibiyet gelir. Düellonun boyu güne bağlıdır. 30 Aralık 2026 (`GUN_UZUN`) ile 1 Ocak 2027 arasında normal sürelidir: sonuç `uzun: true` ile gelir, puanı ve sınırları normal run'ınkidir. 2 Ocak 2027'den (`GUN_KISA`) beri "Kısa ve hızlı" düellodur: sonuç `uzun: false` ile gelir, puanı ve sınırları kısa düellonunkidir. 29 Aralık'a kadarki günler de kısadır ama `uzun` göndermez. Günle uyuşmayan sonuç `surum` hatası (400) alır: yeni kısa günlerde `uzun` göndermeyen de geri çevrilir, çünkü o çok eski sürümdür ve daha zayıf bir build'le dövüşür. Güncellemeyen oyuncu böylece listeye girmez, oyun da sonucu yeniden göndermez. Deneme sınırı yok, kişinin o günkü en iyisi durur, eşitlikte önce ulaşan üsttedir.
- Bugünün ve dünün sonucu kabul edilir (gece yarısını geçen dövüş, bağlantısız oynayan). Daha eskisi ve ileri tarih reddedilir.
- `/gunluk` öbür listelere dokunmaz ve düello galibiyeti yazmaz. Oyun aynı dövüşün skorunu her düelloda olduğu gibi `/skor`'a da gönderir; en iyi skorsa oraya düello olarak yazılır (2 Ocak 2027'den beri günün gölgesi kısa düello olduğundan kısa listeye, `/kisalar`).
- Eski günler silinmez, oyun yalnızca bugünü ve dünü gösterir. Yer açmak gerekirse: `DELETE FROM gunluk WHERE gun < 'YYYY-AA-GG';`

### Sınırsız mod

- Gölge gelmez, yaratıklar dalga dalga gelir. Oyun dayanılan saniyeyi ve kesilen yaratık sayısını gönderir (`/sinirsiz`), puanı sunucu hesaplar: saniye başına 10, yaratık başına 1. Katsayılar oyundaki `SNZ.puan` ile aynı kalmalı.
- Listesi ayrıdır (`/sinirsizlar`, tablosu `sinirsiz`) ve öbürlerine dokunmaz. Kişinin yalnızca en iyi skoru durur.
- Kaç yaratık kesilebileceğini gelen yaratık belirler (`snzSinir`, her gelen anında kesilerek ölçüldü). Aşan ya da 20 dakikadan uzun süren skor bakılacaklara düşer, sınırın bir buçuk katını ya da bir saati aşan reddedilir. Dalgalar değişirse yeniden ölçülmeli.
- Skoru oyuncunun tarayıcısı bildirir: sınırların içinde uydurulmuş bir skor ayırt edilemez.

### Oyuncu sayacı

- **Oyuncu:** o gün en az bir run oynayan cihaz, günde bir kez sayılır. Oyunu yalnızca açmak sayılmaz. Site ile uygulamanın kayıtları ayrı olduğu için ikisinde de oynayan kişi iki oyuncu görünür; tarayıcı verisini silen, gizli pencerede açan ya da sitesinin kaydını tarayıcı silen de yeniden sayılır. Yani toplam oyuncu gerçek kişi sayısından biraz yüksektir.
- **Run:** 20 saniyeyi geçen ya da daha önce sonuçlanan oyun, düellolar ve günün gölgesi dahil. İlk yenilgideki alıştırma dövüşü sayılmaz.
- Oyun `/oynandi`'ye yalnızca bu iş için ürettiği rastgele kodu, günü ve o günkü toplam run sayısını yollar. Büyük olan sayı kalır, yinelenen istek iki kez saymaz. İnternetsiz oynanan gün bağlantı gelince kendi gününe yazılır (en çok 30 gün geriye; daha eskisi ve günü tutmayan bugüne yazılır). Saati yanlış cihazda gün değişirken bir iki run fazla ya da eksik sayılabilir.
- Sayaçtan önceki sürümler sayılmaz: uygulamadaki oyuncu, uygulamayı güncelleyince sayılmaya başlar.
- Sayılmayan: botlar ve testler, otomatik tarayıcılar, sürüm yazısı basılmamış sayfa, kayıt tutmayan tarayıcı, deneme APK'sı (`data-deneme`) ve sonunda `?deneme` olan adres. **Yayındaki oyunu denerken `https://aterist.github.io/dunku-ben/?deneme` aç.**
- Şişirmeye karşı: bir ağdan günde 500 yeni cihaz, 3000 istek; bir cihazdan günde 300 run. Kod yazmayı bilen biri yine de sayıyı bir miktar şişirebilir.
- **Sayıların sayfası:** `/sayilar?a=ANAHTAR`. İçinde sayaçtan yalnızca toplamlar, altında oyuncuların görüşleri vardır; görüşte ad ya da e-posta geçebilir, bağlantıyı kimseyle paylaşma. Anahtarın kendisi hiçbir yerde durmaz, veritabanında (`ayar`) yalnızca özeti vardır. Anahtar kaybolur ya da yayılırsa yenisi kurulur (Temizlik'teki komut), eskisi o an geçersiz olur.

### Görüşler

- Ana ekranın üstündeki konuşma balonundan yazılır, sayıların sayfasının altında okunur (`/sayilar?a=ANAHTAR`, en yeni 200 yazı). Sayfanın başında toplam ve bugün gelen yazar. Listede ya da oyunda kimseye gösterilmez.
- Yazıyla birlikte oyunun sürümü ve o yazıya özel rastgele kod gelir; kod, bağlantı kopunca yeniden gönderilen yazı iki kez saklanmasın diyedir. Kimin yazdığı bilinmez, yanıt verilemez.
- Yazı en çok 2000 karakter. Bir ağdan günde 40, herkesten toplam günde 500 yazı alınır; fazlası oyuncunun cihazında bekler, oyun sonra yeniden dener.
- Yazıları yabancılar yazar: sayfaya yalnızca düz yazı olarak girer, içlerindeki bağlantılar tıklanmaz.

## Ne saklanır

- Takma ad, herkese açık kimlik, galibiyet sayısı, yenilen cihazın rastgele kodunun ya da yenilen build'in sahibinin kimliğinin özeti ve tarih. Normal ve kısa listedeki en iyi skoru için puan, çıktığı sayılar (hasar, önlenen, can, süre), düello mu, kazanıldı mı, yapıldığı build ve tarih. Günün gölgesi için gün başına en iyi puan, aynı sayılar ve tarih. Sınırsız mod için en iyi puan, süre, kesilen yaratık ve tarih.
- Oyuncu sayacı için cihazın yalnızca bu işe yarayan rastgele kodunun özeti, gün ve run sayısı. Sıralamadaki ad ve kimlikle bağı yoktur, kişiyi göstermez.
- Görüş için yazı, oyunun sürümü, geliş zamanı ve o yazıya özel rastgele kod. Ad, kimlik, cihaz ya da ağ bilgisi yazıyla birlikte saklanmaz.
- IP adresi saklanmaz. O güne özel tuzla karılmış özeti durur; sonraki gün listeye ilk bakıldığında ya da ilk istek geldiğinde tuzla birlikte silinir.
- Listeden çıkanın adı, galibiyetleri, skorları ve günlük sonuçları silinir. Başkasına yenildiği düellolarda cihaz kodunun, build'i yenildiyse kimliğinin özeti o kişinin kaydında kalır. Gizlenmişken çıkanın yalnızca kimliği yasak listesinde kalır.
- Cloudflare veritabanının son 7 gününü (ücretli planda 30) geri yüklenebilir tutar (D1 Time Travel, kapatılamaz). Silinen bilgi bu yedekten aynı süre sonunda çıkar.
- Bağlantı kimliği taşıdığı için bağlantıyı bilen, sahibinin listedeki adını ve sayısını görebilir. Skor listesinde build'i olan satır da aynı kimliği taşır; kimlik yalnızca galibiyet yazdırmaya yarar, kişinin gizli kodu değildir.
- Son açılan liste (ilk 10 takma ad ve sayıları) oyuncunun cihazında da durur; sunucuya ulaşılamazsa o gösterilir. Tarayıcı verisi silinince gider.
- Oyuncunun gizli kodu yalnızca kendi cihazındadır, tarayıcı verisi silinirse kaydı elle silmek gerekir.

## Kurulum

1. AB bölgesinde bir D1 veritabanı aç (bölge yalnızca açılışta seçilir), `sema.sql` içindeki komutları tek tek çalıştır. `SELECT count(*) FROM sqlite_master WHERE type = 'trigger'` 9 vermeli. Var olan veritabanına da aynı dosya uygulanır: komutların hepsi `IF NOT EXISTS`, kayıtlara dokunmaz.
2. Workers'ta `liste` betiğini `worker.mjs` ile aç, veritabanını `DB` adıyla bağla, workers.dev adresini aç.
3. Yedek için Pages projesinin üretim ayarında veritabanını `DB` adıyla bağla, aynı dosyayı `_worker.js` adıyla yükle.

`worker.mjs` değişince ikisine de yükle. Oyunun gönderdiği alanlar ya da skor hesabı değiştiyse önce sunucu, sonra oyun yayınlanır; tablo da değiştiyse en başta veritabanı.

Yayından önce `npm test`.

## Temizlik

Cloudflare panelinde D1 > veritabanı > Console. `KIMLIK` yerine satırdaki kimliği yaz. Galibiyet sayısı kendiliğinden düzelir.

```sql
-- Bakılacak adlar ve galibiyetler
SELECT * FROM bakilacak;
-- Listenin başı, kimlikleriyle
SELECT kimlik, ad, galibiyet, bugun FROM oyuncu ORDER BY galibiyet DESC LIMIT 30;

-- Adı onayla (0) ya da reddet (2, listede "Oyuncu" görünür)
UPDATE oyuncu SET ad_durum = 0 WHERE kimlik = 'KIMLIK';
-- Bekleyen galibiyetleri onayla (1) ya da reddet (2)
UPDATE galibiyet SET durum = 1 WHERE kimlik = 'KIMLIK' AND durum = 0;
-- Listeden gizle, geri alınabilir (0 geri açar)
UPDATE oyuncu SET durum = 1 WHERE kimlik = 'KIMLIK';
-- Bakılacak skorlar, hangi sayılardan çıktıklarıyla. Kısa düellonunkiler için bu bölümdeki skor tablolarının adına _kisa ekle: bakilacak_skor_kisa, skor_kisa, skor_kisa_build
SELECT * FROM bakilacak_skor;
-- Bekleyen skoru onayla (ikisi birlikte) ya da yalnızca son satırla reddet
INSERT OR REPLACE INTO skor SELECT kimlik, 1, puan, duello, kazandi, vur, koru, can, sure, gun, zaman FROM skor b WHERE kimlik = 'KIMLIK' AND durum = 0
  AND puan > coalesce((SELECT puan FROM skor WHERE kimlik = b.kimlik AND durum = 1), 0); -- bu arada daha yükseği sayıldıysa ona dokunmaz
DELETE FROM skor WHERE kimlik = 'KIMLIK' AND durum = 0;
-- Yalnızca skorun build'ini sil (skor kalır, düello tuşu kalkar)
DELETE FROM skor_build WHERE kimlik = 'KIMLIK';
-- Sayılmış skoru sil (oyuncu listede kalır)
DELETE FROM skor WHERE kimlik = 'KIMLIK' AND durum = 1;
-- Günün gölgesinde bakılacaklar; onaylamak (ikisi birlikte) ya da yalnızca son satırla reddetmek
SELECT * FROM bakilacak_gunluk;
INSERT OR REPLACE INTO gunluk SELECT gun, kimlik, 1, puan, vur, koru, can, sure, zaman FROM gunluk b WHERE gun = 'GUN' AND kimlik = 'KIMLIK' AND durum = 0
  AND puan > coalesce((SELECT puan FROM gunluk WHERE gun = b.gun AND kimlik = b.kimlik AND durum = 1), 0);
DELETE FROM gunluk WHERE gun = 'GUN' AND kimlik = 'KIMLIK' AND durum = 0;
-- Sınırsız modda bakılacaklar; onaylamak (ikisi birlikte) ya da yalnızca son satırla reddetmek
SELECT * FROM bakilacak_sinirsiz;
INSERT OR REPLACE INTO sinirsiz SELECT kimlik, 1, puan, sure, kesilen, gun, zaman FROM sinirsiz b WHERE kimlik = 'KIMLIK' AND durum = 0
  AND puan > coalesce((SELECT puan FROM sinirsiz WHERE kimlik = b.kimlik AND durum = 1), 0);
DELETE FROM sinirsiz WHERE kimlik = 'KIMLIK' AND durum = 0;
-- Kalıcı yasak: adı, galibiyetleri, skoru ve günlük sonuçları siler (yalnızca 7 günlük yedekten döner)
INSERT INTO yasak (kimlik, neden) VALUES ('KIMLIK', 'hile');

-- Oyuncu sayacı: günün cihazları, en çok run'dan başlayarak; şüpheli ya da deneme olan cihazı bütün günleriyle silmek
SELECT cihaz, run FROM oynama WHERE gun = 'GUN' ORDER BY run DESC;
DELETE FROM oynama WHERE cihaz = 'CIHAZ';
-- Görüşü sil. NO: sayfada yazının üstünde yazan sayı
DELETE FROM gorus WHERE no = NO;
-- Sayfaya sığmayan eski görüşler; bir numara aralığını toplu silmek
SELECT no, datetime(zaman / 1000 + 10800, 'unixepoch') AS saat, metin FROM gorus WHERE no < NO ORDER BY no DESC LIMIT 200;
DELETE FROM gorus WHERE no BETWEEN ILK AND SON;
-- Sayı sayfasına yeni anahtar. ANAHTAR: 32 karakter, 0-9 ve a-f, rastgele. OZET: "dunku-ben sayilar ANAHTAR" metninin SHA-256 özeti (hex)
INSERT OR REPLACE INTO ayar (ad, deger) VALUES ('sayilar', 'OZET');
```
