# Dünkü Ben / Yesterday's Me

Tarayıcıda oynanan bir roguelite. 5 dakika hayatta kalırsın, sonunda dünkü kazanan build'inle dövüşürsün. Arkadaşına build'ini bağlantıyla yollarsın, yenen rövanş gönderir, skor iki tarafta da tutulur. Oyun Türkçe ve İngilizce; telefonun diline göre açılır, menüdeki düğmeyle değişir.

## Hat nasıl çalışır

- `main` dalına her gönderimde GitHub Actions önce testleri çalıştırır (`npm test`).
- Testler geçerse oyun GitHub Pages'e yayınlanır. Geçmezse eski sürüm yayında kalır.
- Pull request'lerde yalnızca testler çalışır.

Testler oyunu gerçek tarayıcı yerine jsdom'da açar: iki oyuncuyla meydan okuma, rövanş ve geri rövanş oynatır, skoru, eski bağlantıların okunmasını, kayıp ve normal run'ı, İngilizce ekranlarda Türkçe metin kalmadığını kontrol eder.

## Kendi bilgisayarında

```
npm install
npm test
```

Oyunu açmak için `index.html` dosyasını tarayıcıda açman yeter.

## Yeni metin eklerken

Oyundaki her metin Türkçe yazılır ve `L('...')` içine alınır. İngilizcesi `EN` sözlüğüne eklenir. Eklemeyi unutursan test bunu yakalar.

## Not

Meydan okuma kodlarındaki silah ve yükseltme sırası (`WK`, `UK`) değişirse eski bağlantılar bozulur.
