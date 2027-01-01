-- Kısa düello listesi ayrılmadan önce (v1.0.402'ye kadar) skor tablosuna yazılmış kısa düello skorlarını skor_kisa tablosuna taşır.
-- Satırda düellonun boyu yazmaz ama puanı hangi katsayıyla çıktıysa o boydadır: kısanınki hasar × 1,5, önlenen × 50, can × 25; normal boyunki × 0,1, × 10, × 5. İkisi birbirine karışmaz.
-- Sıra: sema.sql, worker.mjs (iki adrese birden), bu dosya, en son oyun. Oyun önce çıkarsa, listedeki kısa skorunu geçemeyen normal skor "düşük" sayılır ve bir daha gönderilmez. Yinelemek zararsızdır; kişinin iki tablodaki kısa skorundan yükseği kalır.
INSERT INTO skor_kisa SELECT kimlik, durum, puan, duello, kazandi, vur, koru, can, sure, gun, zaman FROM skor WHERE duello = 1 AND abs(puan - (1.5 * vur + 50 * koru + 25 * can) * (CASE kazandi WHEN 1 THEN 1.5 ELSE 1 END)) <= 1
  ON CONFLICT (kimlik, durum) DO UPDATE SET puan = excluded.puan, kazandi = excluded.kazandi, vur = excluded.vur, koru = excluded.koru, can = excluded.can, sure = excluded.sure, gun = excluded.gun, zaman = excluded.zaman WHERE excluded.puan > skor_kisa.puan;
INSERT OR IGNORE INTO skor_kisa_build SELECT b.kimlik, b.puan, b.kod FROM skor_build b JOIN skor_kisa k ON k.kimlik = b.kimlik AND k.puan = b.puan;
DELETE FROM skor WHERE duello = 1 AND abs(puan - (1.5 * vur + 50 * koru + 25 * can) * (CASE kazandi WHEN 1 THEN 1.5 ELSE 1 END)) <= 1;
DELETE FROM skor_build WHERE NOT EXISTS (SELECT 1 FROM skor s WHERE s.kimlik = skor_build.kimlik AND s.puan = skor_build.puan);
DELETE FROM skor_kisa_build WHERE NOT EXISTS (SELECT 1 FROM skor_kisa s WHERE s.kimlik = skor_kisa_build.kimlik AND s.puan = skor_kisa_build.puan);
