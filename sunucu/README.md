# Sıralama sunucusu

Bir oyuncu düello bağlantısı paylaşır. Bağlantıyı açan kişi finalde o build'e yenilirse paylaşan bir galibiyet kazanır. Yanında bir de en yüksek skor listesi ve her gün sıfırdan başlayan günün gölgesi listesi vardır; hepsine tek katılmayla girilir. Listede ilk 10 ve kendi sıran görünür. Katılmak isteğe bağlıdır.

Oyundan ayrıdır: `main`'e birleşmek bu sunucuyu yayınlamaz. Veritabanı bağının adı `DB`. Aynı kod aynı veritabanıyla iki adreste çalışır:

- **Asıl:** Workers betiği `liste`, adresi `https://liste.dunku-ben.workers.dev` (oyunda `SIRA`).
- **Yedek:** Pages projesi `dunku-ben-liste`, adresi `https://dunku-ben-liste.pages.dev` (oyunda `YEDEK`). `pages.dev` Türkiye'de engelli olduğu için artık asıl değildir. Eski sürümü kullananlar hâlâ buraya gelir, silme.

Oyun asıl adrese ulaşamazsa (5 saniye) yedeği dener. Hesabın workers.dev adı (`dunku-ben`) değişirse oyundaki adres kırılır.

## Ne sayılır

- Yenilen her kişi bir kez sayılır, build değişse de.
- Bir ağdan aynı kişiye günde 3, bir kişiye toplam günde 20 galibiyet sayılır. Fazlası kaybolmaz, bakılacaklara düşer.
- Aynı evden oynayan da onay beklemeden sayılır.
- Listedeki kişi dünkü halini yenerse o da sayılır, toplamda bir kez. Ağ sınırından yemez.
- Kendi bağlantını gizli pencerede ya da ikinci cihazda açıp yenilmek ayrı kişi gibi sayılır, hesap açtırmadan ayırt edilemez. Bunu bir ağdan günde 3 ve toplam günde 20 sınırı tutar.
- Oyunda kurulamayacak build reddedilir (6'dan fazla yükseltme, zehirsiz salgın, nesline göre fazla can).
- Sonucu oyuncunun tarayıcısı bildirir. Süzgeç kaba hileyi durdurur, kod yazmayı bilen biri yine de sahte galibiyet gönderebilir. Kalanı elle temizlenir.

### Skor

- Run'ın istatistikleri katsayıyla çarpılıp toplanır: normal run'da verdiğin hasar × 0,1, önlenen × 10, dolan can × 5; kısa düelloda ve günün gölgesinde × 1,5, × 50, × 25. Normal süreli düello (`uzun: true`) normal run gibi sayılır; `uzun` göndermeyen düello (kısa düello ve eski sürümler) 2 dakikalıktır, galibiyeti 120. saniyeden önce olamaz. Kazananınki 1,5 katı sayılır. Katsayılar oyunda `SKOR`, burada `KATSAYI`; test ikisini karşılaştırır. Nereden geldikleri: `node sim/skor.js`.
- Oyun sayıları gönderir, puanı sunucu hesaplar. Kişinin yalnızca en iyi skoru durur.
- Bir run'da olamayacak sayılar reddedilir, botların ulaştığının epey üstündekiler (`TAVAN`) bakılacaklara düşer; kişinin sayılmış skoru yerinde kalır.
- Skoru da oyuncunun tarayıcısı bildirir: sınırların içinde uydurulmuş bir skor ayırt edilemez.

### Günün gölgesi

- Herkes o gün aynı build'e karşı oynar. Build'i oyun tarihten hesaplar (`gunBuild`), sunucu yalnızca günü bilir.
- Gün herkes için Türkiye saatiyle (UTC+3) gece yarısı değişir ve listede sunucunun saati geçerlidir. Cihazın saati yanlışsa oyun sunucunun gününe uyar.
- Yalnızca galibiyet gelir. Puan kısa düello skoruyla aynı hesaplanır, sınırları da aynıdır. Deneme sınırı yok, kişinin o günkü en iyisi durur, eşitlikte önce ulaşan üsttedir.
- Bugünün ve dünün sonucu kabul edilir (gece yarısını geçen dövüş, bağlantısız oynayan). Daha eskisi ve ileri tarih reddedilir.
- `/gunluk` öbür iki listeye dokunmaz ve düello galibiyeti yazmaz. Oyun aynı dövüşün skorunu her düelloda olduğu gibi `/skor`'a da gönderir; en iyi skorsa oraya düello olarak yazılır.
- Eski günler silinmez, oyun yalnızca bugünü ve dünü gösterir. Yer açmak gerekirse: `DELETE FROM gunluk WHERE gun < 'YYYY-AA-GG';`

## Ne saklanır

- Takma ad, herkese açık kimlik, galibiyet sayısı, yenilen cihazın rastgele kodunun özeti ve tarih. En iyi skor için puan, çıktığı sayılar (hasar, önlenen, can, süre), düello mu, kazanıldı mı ve tarih. Günün gölgesi için gün başına en iyi puan, aynı sayılar ve tarih.
- IP adresi saklanmaz. O güne özel tuzla karılmış özeti durur; sonraki gün listeye ilk bakıldığında ya da ilk istek geldiğinde tuzla birlikte silinir.
- Listeden çıkanın adı, galibiyetleri, skoru ve günlük sonuçları silinir. Başkasına yenildiği düellolarda cihaz kodunun özeti o kişinin kaydında kalır. Gizlenmişken çıkanın yalnızca kimliği yasak listesinde kalır.
- Cloudflare veritabanının son 7 gününü (ücretli planda 30) geri yüklenebilir tutar (D1 Time Travel, kapatılamaz). Silinen bilgi bu yedekten aynı süre sonunda çıkar.
- Bağlantı kimliği taşıdığı için bağlantıyı bilen, sahibinin listedeki adını ve sayısını görebilir.
- Son açılan liste (ilk 10 takma ad ve sayıları) oyuncunun cihazında da durur; sunucuya ulaşılamazsa o gösterilir. Tarayıcı verisi silinince gider.
- Oyuncunun gizli kodu yalnızca kendi cihazındadır, tarayıcı verisi silinirse kaydı elle silmek gerekir.

## Kurulum

1. AB bölgesinde bir D1 veritabanı aç (bölge yalnızca açılışta seçilir), `sema.sql` içindeki komutları tek tek çalıştır. `SELECT count(*) FROM sqlite_master WHERE type = 'trigger'` 6 vermeli. Var olan veritabanına da aynı dosya uygulanır: komutların hepsi `IF NOT EXISTS`, kayıtlara dokunmaz.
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
-- Bakılacak skorlar, hangi sayılardan çıktıklarıyla. duello = 1 iki boyu da kapsar: puan, hasarın 0,1 katı dolayındaysa düello normal boydadır, 1,5 katıysa kısa
SELECT * FROM bakilacak_skor;
-- Bekleyen skoru onayla (ikisi birlikte) ya da yalnızca son satırla reddet
INSERT OR REPLACE INTO skor SELECT kimlik, 1, puan, duello, kazandi, vur, koru, can, sure, gun, zaman FROM skor b WHERE kimlik = 'KIMLIK' AND durum = 0
  AND puan > coalesce((SELECT puan FROM skor WHERE kimlik = b.kimlik AND durum = 1), 0); -- bu arada daha yükseği sayıldıysa ona dokunmaz
DELETE FROM skor WHERE kimlik = 'KIMLIK' AND durum = 0;
-- Sayılmış skoru sil (oyuncu listede kalır)
DELETE FROM skor WHERE kimlik = 'KIMLIK' AND durum = 1;
-- Günün gölgesinde bakılacaklar; onaylamak (ikisi birlikte) ya da yalnızca son satırla reddetmek
SELECT * FROM bakilacak_gunluk;
INSERT OR REPLACE INTO gunluk SELECT gun, kimlik, 1, puan, vur, koru, can, sure, zaman FROM gunluk b WHERE gun = 'GUN' AND kimlik = 'KIMLIK' AND durum = 0
  AND puan > coalesce((SELECT puan FROM gunluk WHERE gun = b.gun AND kimlik = b.kimlik AND durum = 1), 0);
DELETE FROM gunluk WHERE gun = 'GUN' AND kimlik = 'KIMLIK' AND durum = 0;
-- Kalıcı yasak: adı, galibiyetleri, skoru ve günlük sonuçları siler (yalnızca 7 günlük yedekten döner)
INSERT INTO yasak (kimlik, neden) VALUES ('KIMLIK', 'hile');
```
