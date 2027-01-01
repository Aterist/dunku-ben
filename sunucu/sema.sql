-- Düello sıralamasının, oyuncu sayacının ve oyuncu görüşlerinin veritabanı (Cloudflare D1). Kurulum ve temizlik komutları: sunucu/README.md
-- Galibiyet sayısını tetikleyiciler tutar: elle silinen ya da reddedilen galibiyet sayıdan kendiliğinden düşer.

-- durum: 0 açık, 1 gizli (listede görünmez). ad_durum: 0 uygun, 1 bakılacak, 2 reddedildi (1 ve 2 listede "Oyuncu" görünür). ad_red: 1 ise önceki bir adı reddedildi, yenilerine de bakılır
CREATE TABLE IF NOT EXISTS oyuncu (
  kimlik TEXT PRIMARY KEY,
  ad TEXT NOT NULL,
  ad_durum INTEGER NOT NULL DEFAULT 0,
  ad_red INTEGER NOT NULL DEFAULT 0,
  durum INTEGER NOT NULL DEFAULT 0,
  galibiyet INTEGER NOT NULL DEFAULT 0,
  son INTEGER NOT NULL DEFAULT 0,
  gun TEXT NOT NULL DEFAULT '',
  bugun INTEGER NOT NULL DEFAULT 0,
  katildi INTEGER NOT NULL
);

-- Yenilen her kişi bir galibiyet, aynı kişi ikinci kez sayılmaz. durum: 1 sayıldı, 0 bakılacak, 2 reddedildi
CREATE TABLE IF NOT EXISTS galibiyet (
  kimlik TEXT NOT NULL,
  rakip TEXT NOT NULL,
  durum INTEGER NOT NULL,
  neden TEXT NOT NULL DEFAULT '',
  gun TEXT NOT NULL,
  zaman INTEGER NOT NULL,
  PRIMARY KEY (kimlik, rakip)
) WITHOUT ROWID;

-- Kalıcı yasak: eklenen kimliğin adı ve galibiyetleri silinir, aynı kimlik bir daha katılamaz
CREATE TABLE IF NOT EXISTS yasak (kimlik TEXT PRIMARY KEY, neden TEXT NOT NULL DEFAULT '', zaman INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID;

-- Günlük bağlantı sayacı: IP adresi değil, o günün tuzuyla karılmış özeti durur. İkisi de sonraki günün ilk isteğinde silinir
CREATE TABLE IF NOT EXISTS tuz (gun TEXT PRIMARY KEY, tuz TEXT NOT NULL) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS ag (gun TEXT NOT NULL, ag TEXT NOT NULL, ne TEXT NOT NULL, sayi INTEGER NOT NULL, PRIMARY KEY (gun, ag, ne)) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS sira ON oyuncu (galibiyet DESC, son, kimlik) WHERE durum = 0 AND galibiyet > 0;

CREATE TRIGGER IF NOT EXISTS galibiyet_ekle AFTER INSERT ON galibiyet WHEN NEW.durum = 1 BEGIN UPDATE oyuncu SET galibiyet = galibiyet + 1, son = NEW.zaman, bugun = CASE WHEN gun = NEW.gun THEN bugun + 1 ELSE 1 END, gun = NEW.gun WHERE kimlik = NEW.kimlik; END;

CREATE TRIGGER IF NOT EXISTS galibiyet_degis AFTER UPDATE OF durum ON galibiyet WHEN (NEW.durum = 1) <> (OLD.durum = 1) BEGIN UPDATE oyuncu SET galibiyet = galibiyet + CASE WHEN NEW.durum = 1 THEN 1 ELSE -1 END, son = CASE WHEN NEW.durum = 1 THEN max(son, NEW.zaman) ELSE son END WHERE kimlik = NEW.kimlik; END;

CREATE TRIGGER IF NOT EXISTS galibiyet_sil AFTER DELETE ON galibiyet WHEN OLD.durum = 1 BEGIN UPDATE oyuncu SET galibiyet = galibiyet - 1 WHERE kimlik = OLD.kimlik; END;

CREATE TRIGGER IF NOT EXISTS yasak_ekle AFTER INSERT ON yasak BEGIN DELETE FROM oyuncu WHERE kimlik = NEW.kimlik; DELETE FROM galibiyet WHERE kimlik = NEW.kimlik; END;

CREATE VIEW IF NOT EXISTS bakilacak AS
  SELECT 'ad' AS ne, kimlik, ad, '' AS neden, 1 AS adet FROM oyuncu WHERE ad_durum = 1
  UNION ALL
  SELECT 'galibiyet', g.kimlik, o.ad, g.neden, count(*) FROM galibiyet g JOIN oyuncu o ON o.kimlik = g.kimlik WHERE g.durum = 0 GROUP BY g.kimlik, g.neden;

-- Skor listesi: kişinin en iyi skoru. durum: 1 sayıldı, 0 bakılacak; her birinden en çok bir satır. puan = sunucunun hesapladığı toplam, öbür sütunlar hangi sayılardan çıktığı
CREATE TABLE IF NOT EXISTS skor (
  kimlik TEXT NOT NULL,
  durum INTEGER NOT NULL,
  puan INTEGER NOT NULL,
  duello INTEGER NOT NULL,
  kazandi INTEGER NOT NULL,
  vur INTEGER NOT NULL,
  koru INTEGER NOT NULL,
  can INTEGER NOT NULL,
  sure INTEGER NOT NULL,
  gun TEXT NOT NULL,
  zaman INTEGER NOT NULL,
  PRIMARY KEY (kimlik, durum)
) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS skor_sira ON skor (puan DESC, zaman, kimlik) WHERE durum = 1;

-- Listeden çıkanın da yasaklananın da skoru silinir
CREATE TRIGGER IF NOT EXISTS oyuncu_sil AFTER DELETE ON oyuncu BEGIN DELETE FROM skor WHERE kimlik = OLD.kimlik; END;

CREATE VIEW IF NOT EXISTS bakilacak_skor AS
  SELECT b.kimlik, o.ad, b.puan, s.puan AS sayilan, b.duello, b.kazandi, b.vur, b.koru, b.can, b.sure, b.gun FROM skor b JOIN oyuncu o ON o.kimlik = b.kimlik LEFT JOIN skor s ON s.kimlik = b.kimlik AND s.durum = 1 WHERE b.durum = 0;

-- Skorun yapıldığı build. skor tablosuna sütun eklenmez, çünkü temizlik komutları (README) sütun sırasına dayanır. Skora puanıyla bağlanır, bu yüzden bakılacak skor onaylanınca build'i de kendiliğinden gelir.
-- Satırı olmayan skor: build saklanmadan önce yapılmış ya da oyunda kurulamayacak bir build göndermiş
CREATE TABLE IF NOT EXISTS skor_build (
  kimlik TEXT NOT NULL,
  puan INTEGER NOT NULL,
  kod TEXT NOT NULL,
  PRIMARY KEY (kimlik, puan)
) WITHOUT ROWID;

CREATE TRIGGER IF NOT EXISTS oyuncu_sil_build AFTER DELETE ON oyuncu BEGIN DELETE FROM skor_build WHERE kimlik = OLD.kimlik; END;

-- Kısa düello skorları: skor ile aynı biçimde ayrı liste, çünkü kısa düellonun katsayıları başkadır. v1.0.402'ye kadar iki boy tek listedeydi, o günlerin kısa skorlarını tasi-kisa.sql buraya taşıdı
CREATE TABLE IF NOT EXISTS skor_kisa (
  kimlik TEXT NOT NULL,
  durum INTEGER NOT NULL,
  puan INTEGER NOT NULL,
  duello INTEGER NOT NULL,
  kazandi INTEGER NOT NULL,
  vur INTEGER NOT NULL,
  koru INTEGER NOT NULL,
  can INTEGER NOT NULL,
  sure INTEGER NOT NULL,
  gun TEXT NOT NULL,
  zaman INTEGER NOT NULL,
  PRIMARY KEY (kimlik, durum)
) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS skor_kisa_sira ON skor_kisa (puan DESC, zaman, kimlik) WHERE durum = 1;

CREATE TABLE IF NOT EXISTS skor_kisa_build (
  kimlik TEXT NOT NULL,
  puan INTEGER NOT NULL,
  kod TEXT NOT NULL,
  PRIMARY KEY (kimlik, puan)
) WITHOUT ROWID;

CREATE TRIGGER IF NOT EXISTS oyuncu_sil_kisa AFTER DELETE ON oyuncu BEGIN DELETE FROM skor_kisa WHERE kimlik = OLD.kimlik; DELETE FROM skor_kisa_build WHERE kimlik = OLD.kimlik; END;

CREATE VIEW IF NOT EXISTS bakilacak_skor_kisa AS
  SELECT b.kimlik, o.ad, b.puan, s.puan AS sayilan, b.duello, b.kazandi, b.vur, b.koru, b.can, b.sure, b.gun FROM skor_kisa b JOIN oyuncu o ON o.kimlik = b.kimlik LEFT JOIN skor_kisa s ON s.kimlik = b.kimlik AND s.durum = 1 WHERE b.durum = 0;

-- Günün gölgesi: gün ve kişi başına en iyi galibiyet. durum ve sütunlar skor tablosundaki gibi, puan düello katsayılarıyla
CREATE TABLE IF NOT EXISTS gunluk (
  gun TEXT NOT NULL,
  kimlik TEXT NOT NULL,
  durum INTEGER NOT NULL,
  puan INTEGER NOT NULL,
  vur INTEGER NOT NULL,
  koru INTEGER NOT NULL,
  can INTEGER NOT NULL,
  sure INTEGER NOT NULL,
  zaman INTEGER NOT NULL,
  PRIMARY KEY (gun, kimlik, durum)
) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS gunluk_sira ON gunluk (gun, puan DESC, zaman, kimlik) WHERE durum = 1;
CREATE INDEX IF NOT EXISTS gunluk_kisi ON gunluk (kimlik);

-- Ayrı tetikleyici: oyuncu_sil yayındaki veritabanında zaten var, metni değişse de yenilenmezdi
CREATE TRIGGER IF NOT EXISTS oyuncu_sil_gunluk AFTER DELETE ON oyuncu BEGIN DELETE FROM gunluk WHERE kimlik = OLD.kimlik; END;

CREATE VIEW IF NOT EXISTS bakilacak_gunluk AS
  SELECT b.gun, b.kimlik, o.ad, b.puan, s.puan AS sayilan, b.vur, b.koru, b.can, b.sure FROM gunluk b JOIN oyuncu o ON o.kimlik = b.kimlik LEFT JOIN gunluk s ON s.gun = b.gun AND s.kimlik = b.kimlik AND s.durum = 1 WHERE b.durum = 0;

-- Sınırsız mod: kişinin en iyi skoru. durum skor tablosundaki gibi, puan = saniye × 10 + kesilen yaratık
CREATE TABLE IF NOT EXISTS sinirsiz (
  kimlik TEXT NOT NULL,
  durum INTEGER NOT NULL,
  puan INTEGER NOT NULL,
  sure INTEGER NOT NULL,
  kesilen INTEGER NOT NULL,
  gun TEXT NOT NULL,
  zaman INTEGER NOT NULL,
  PRIMARY KEY (kimlik, durum)
) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS sinirsiz_sira ON sinirsiz (puan DESC, zaman, kimlik) WHERE durum = 1;

CREATE TRIGGER IF NOT EXISTS oyuncu_sil_sinirsiz AFTER DELETE ON oyuncu BEGIN DELETE FROM sinirsiz WHERE kimlik = OLD.kimlik; END;

CREATE VIEW IF NOT EXISTS bakilacak_sinirsiz AS
  SELECT b.kimlik, o.ad, b.puan, s.puan AS sayilan, b.sure, b.kesilen, b.gun FROM sinirsiz b JOIN oyuncu o ON o.kimlik = b.kimlik LEFT JOIN sinirsiz s ON s.kimlik = b.kimlik AND s.durum = 1 WHERE b.durum = 0;

-- Oyuncu sayacı: cihaz ve gün başına tek satır. cihaz: oyunun yalnızca bunun için ürettiği rastgele kodun özeti (sıralamadaki kimlikle bağı yoktur), run: o gün oynadığı run sayısı
CREATE TABLE IF NOT EXISTS oynama (
  cihaz TEXT NOT NULL,
  gun TEXT NOT NULL,
  run INTEGER NOT NULL,
  PRIMARY KEY (cihaz, gun)
) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS oynama_gun ON oynama (gun, run);

-- Sunucunun ayarları. 'sayilar': sayı sayfasını açan anahtarın SHA-256 özeti (anahtarın kendisi hiçbir yerde durmaz)
CREATE TABLE IF NOT EXISTS ayar (ad TEXT PRIMARY KEY, deger TEXT NOT NULL) WITHOUT ROWID;

-- Oyuncuların oyunun içinden yazdığı görüşler. Kimin yazdığı saklanmaz. kod: o yazıya özel rastgele kod, aynı yazı iki kez gelirse bir kez yazılsın diye
CREATE TABLE IF NOT EXISTS gorus (
  no INTEGER PRIMARY KEY AUTOINCREMENT, -- silinen yazının numarası yeniden kullanılmaz
  kod TEXT NOT NULL UNIQUE,
  zaman INTEGER NOT NULL,
  surum TEXT NOT NULL,
  metin TEXT NOT NULL
);
