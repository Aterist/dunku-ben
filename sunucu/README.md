# Düello sıralaması sunucusu

Bir oyuncu düello bağlantısı paylaşır. Bağlantıyı açan kişi finalde o build'e yenilirse paylaşan bir galibiyet kazanır. Listede ilk 10 ve kendi sıran görünür. Katılmak isteğe bağlıdır.

Oyundan ayrıdır: `main`'e birleşmek bu sunucuyu yayınlamaz. Cloudflare Pages projesinin adı `dunku-ben-liste`, veritabanı bağının adı `DB`.

## Ne sayılır

- Yenilen her kişi bir kez sayılır, build değişse de.
- Bir ağdan aynı kişiye günde 3, bir kişiye toplam günde 20 galibiyet sayılır. Fazlası kaybolmaz, bakılacaklara düşer.
- Kişinin o gün kendisinin de bağlandığı ağdan gelen galibiyet bakılacaklara düşer (nedeni `kendi ağı`). Gizli pencereyle ya da ikinci cihazla kendine yenilmeyi bu durdurur. Aynı evdeki gerçek kişi de elle onaylanana kadar sayılmaz.
- Kendine yenilen kişi farklı ağ kullanırsa (biri ev interneti, biri mobil veri) bu yakalanmaz, hesap açtırmadan ayırt edilemez.
- Oyunda kurulamayacak build reddedilir (6'dan fazla yükseltme, zehirsiz salgın, nesline göre fazla can).
- Sonucu oyuncunun tarayıcısı bildirir. Süzgeç kaba hileyi durdurur, kod yazmayı bilen biri yine de sahte galibiyet gönderebilir. Kalanı elle temizlenir.

## Ne saklanır

- Takma ad, herkese açık kimlik, galibiyet sayısı, yenilen cihazın rastgele kodunun özeti ve tarih.
- IP adresi saklanmaz. O güne özel tuzla karılmış özeti durur; sonraki gün listeye ilk bakıldığında ya da ilk istek geldiğinde tuzla birlikte silinir.
- Kişinin kendi ağının ve yenilenin ağının özeti de aynı gün tutulur, birlikte silinir.
- Listeden çıkanın adı ve galibiyetleri silinir. Başkasına yenildiği düellolarda cihaz kodunun özeti o kişinin kaydında kalır. Gizlenmişken çıkanın yalnızca kimliği yasak listesinde kalır.
- Cloudflare veritabanının son 7 gününü (ücretli planda 30) geri yüklenebilir tutar (D1 Time Travel, kapatılamaz). Silinen bilgi bu yedekten aynı süre sonunda çıkar.
- Bağlantı kimliği taşıdığı için bağlantıyı bilen, sahibinin listedeki adını ve sayısını görebilir.
- Oyuncunun gizli kodu yalnızca kendi cihazındadır, tarayıcı verisi silinirse kaydı elle silmek gerekir.

## Kurulum

1. AB bölgesinde bir D1 veritabanı aç (bölge yalnızca açılışta seçilir), `sema.sql` içindeki komutları tek tek çalıştır. `SELECT count(*) FROM sqlite_master WHERE type = 'trigger'` 4 vermeli.
2. Pages projesinin üretim ayarında veritabanını `DB` adıyla bağla.
3. `worker.mjs` dosyasını `_worker.js` adıyla yükle.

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
-- Yalnızca kendi ağından gelenleri onayla, örneğin aynı evde gerçekten oynayan biri
UPDATE galibiyet SET durum = 1 WHERE kimlik = 'KIMLIK' AND durum = 0 AND neden = 'kendi ağı';
-- Listeden gizle, geri alınabilir (0 geri açar)
UPDATE oyuncu SET durum = 1 WHERE kimlik = 'KIMLIK';
-- Kalıcı yasak: adı ve galibiyetleri siler (yalnızca 7 günlük yedekten döner)
INSERT INTO yasak (kimlik, neden) VALUES ('KIMLIK', 'hile');
```
