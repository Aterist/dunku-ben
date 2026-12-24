---
description: Bir oyun fikrini hattın tamamından geçirir (plan, onay, kod, test, simülasyon, inceleme, PR)
argument-hint: <fikir>
---
Fikir: $ARGUMENTS

Bu fikri CLAUDE.md'deki hattan geçir. Sırayı bozma, adım atlama. Türkçe ve kısa yaz.

1. **Hazırlık.** `git status` temiz mi ve `main` güncel mi bak. `index.html` içinde ilgili yerleri ve `sim/rapor.md`'yi oku.
2. **Plan.** Şunları yaz ve **onayı bekle, onay gelmeden kod yazma**:
   - Oyuncu ne görecek, "farklı bir seçimle tekrar deneme isteği"ne nasıl hizmet ediyor.
   - Dokunulacak yerler, eklenecek metinler (Türkçe ve İngilizce), eklenecek testler.
   - Beklenen denge etkisi: hangi eşleşme, yükseltme veya bot oranı hangi yönde değişir. Bu bir tahmindir, öyle yaz.
   - `WK`/`UK` sırası, tek dosya ve `L('...')` kurallarına uyduğunu doğrula. Denge sayısına dokunmak gerekiyorsa açıkça söyle.
3. **Dal.** `git switch -c ozellik/<kisa-ad>`. `main`'e asla doğrudan gönderme.
4. **Kod.** Değişikliği yap. Her yeni metin `L('...')` içinde Türkçe, karşılığı `EN` sözlüğünde.
5. **Test.** Yeni davranış için `tests/game.test.js`'e test ekle, `npm test` çalıştır. Geçmeyen testi gevşetme: ya kodu düzelt ya da nedenini söyleyip sor.
6. **Simülasyon.** Önce `cp sim/rapor.json /tmp/once.json`, sonra `npm run sim`, `npm run sim:fark -- /tmp/once.json sim/rapor.json` ve `npm run sim:esik`.
   - Planla uyuşmayan bir fark varsa dur ve söyle.
   - Yeni eşik ihlali varsa eşiği değiştirme; değişikliği düzelt ya da kullanıcıya sor.
   - Yeni silah ya da yükseltme eklediysen `sim/botlar.js` tablolarına ekle (eklemezsen `npm test` hata verir). Yeni tehlike türü ya da `window.__t` değişikliği varsa `sim/cekirdek.js` ve botların `alan` işlevini de güncelle.
7. **İnceleme.** `/incele` çalıştır. Bulunan sorunları düzelt, 5. ve 6. adımı tekrarla.
8. **Commit ve PR.** Kod, testler ve yenilenen `sim/rapor.*` birlikte commit edilir. `git push -u origin <dal>`, sonra `gh pr create`. PR metninde: ne değişti, test sonucu, denge farkı tablosu (ölçülen), bunun oyuncu için ne anlama gelebileceği (tahmin, öyle etiketle), incelemede bulunanlar. Birleştirme: GitHub kontrolleri geçince kullanıcıya sormadan; test ya da denge eşiği bozulursa birleştirme, kullanıcıya yaz.

Oyunun eğlenceli olup olmadığına karar verme; kullanıcıya yayın öncesi kendisinin oynayıp bakması gereken şeyi bir cümleyle söyle.
