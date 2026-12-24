---
description: Simülasyonu çalıştırır, en büyük 3 denge sorununu bulur, her biri için tek bir sayı değişikliği önerir
argument-hint: [uzun]
---
Denge durumunu ölç ve raporla. Oyuna dokunma; bu komut yalnızca öneri üretir. Türkçe ve kısa yaz.

1. `$ARGUMENTS` "uzun" ise `npm run sim:uzun` ve `npm run sim:esik -- sim/uzun/rapor.json`, değilse `npm run sim` ve `npm run sim:esik` çalıştır. Raporu (`rapor.md`) ve eşik sonuçlarını oku.
2. **En büyük 3 sorunu** seç. Öncelik sırası:
   - Karşılık döngüsünü bozan (zayıf taraf güçlü taraftan çok kazanıyor) veya galibiyeti garanti eden (karşılık silahıyla neredeyse hep, zayıf silahla neredeyse hiç) eşleşme.
   - Baskın silah veya yükseltme (diğerlerinden açık ara çok kazanan) ya da hiç seçilmeye değmeyen.
   - Fazla kolay ya da fazla sert oyun (acemi botun çok, iyi botun az kazanması; nesille artmayan zorluk).
   Yalnızca güven aralığı gürültüden ayrışan sorunları say. Kısa simülasyonda emin değilsen "uzun simülasyonla doğrulanmalı" de.
3. Her sorun için:
   - **Ölçülen:** rapordaki sayı, run sayısı ve güven aralığıyla.
   - **Neden (tahmin):** `index.html` içinde bu sonucu en çok etkileyen yeri bul (satırı göster). Gerekirse `npm run sim -- --grup matris --ham 1 --cikti /tmp/d` ile ham kayıtlara bak: öldüren, rakibin kalan canı, dövüş süresi.
   - **Öneri: tek bir sayı değişikliği.** Hangi sabit, hangi değerden hangi değere, beklenen yön. Birden fazla sayı önerme; bir sorun bir sayı.
   - **Yan etki riski:** bu sayı başka hangi ölçüyü oynatır.
4. İstenirse öneriyi doğrula: `index.html`'i `/tmp/deneme.html`'e kopyala, yalnızca o sayıyı değiştir, `npm run sim -- --dosya /tmp/deneme.html --cikti /tmp/deneme` ve `npm run sim:fark -- sim/rapor.json /tmp/deneme/rapor.json` çalıştır. Depodaki `index.html`'e dokunma.
5. Sonunda neyin ölçüldüğünü ve neyin tahmin olduğunu ayrı yaz. Botlar insan değildir; "daha eğlenceli olur" deme. Değişikliği uygulamak için kullanıcının onayını bekle; onay gelirse `/ozellik` hattıyla, `denge/<ad>` dalında ilerle.
