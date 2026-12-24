# Dünkü Ben / Yesterday's Me

Tarayıcıda oynanan bir roguelite. 5 dakika hayatta kalırsın, sonunda dünkü kazanan build'inle dövüşürsün. Arkadaşına build'ini bağlantıyla yollarsın, yenen rövanş gönderir, skor iki tarafta da tutulur. Oyun Türkçe ve İngilizce; telefonun diline göre açılır, menüdeki düğmeyle değişir.

## Ses ve görseller

Müzik ve efektlerin hepsi tarayıcının Web Audio özelliğiyle kodda üretilir, ses dosyası ya da lisans gerektiren bir kaynak yoktur.

- Müzik elektronik bir ritimdir. Run kızıştıkça dakikada 104 vuruştan 144'e hızlanır, katmanlar eklenir, rakip gelince 150 üstüne çıkıp sertleşir. Can azalınca ve seviye seçerken boğuklaşır.
- Efektler hasar türüne göre değişir: çivi ve saçma delme, testere kesme, ateş izi ve patlama yanma, zincir elektrik sesi çıkarır. Efektler müzikten kısıktır, menüdeki düğmeyle kısık, orta veya yüksek seçilir.
- Aynı türler karakterin üstünde de görünür: kesik izi, delik, alev, elektrik kıvılcımı, zehir kabarcıkları ve buz dikenleri. Hareketi azaltma ayarı açıksa titreme yapılmaz.

## Silahlar ve karşılık döngüsü

Her silah birini yener, birine yenilir: **Testere > Çivi > Dalga > Saçma > Testere**.

- Testere çivinin mermilerini keser, kaçan çivicinin peşinden bıçak fırlatır.
- Çivi dalganın menzili dışından vurur. Her çivi iki düşmanı delip geçer, sürüde de yol açar.
- Dalga halkaları rakibi geri iter, saçmacı yaklaşamaz. Halka, rakibin saçma tanelerini ve tükürücülerin mermisini yolda siler.
- Saçma taneleri testerenin bıçaklarından geçer, dipten vurunca daha sert.

Karşılık silahıyla rakibe %30 fazla vurursun, ondan %20 az yersin. Zayıf silahla %20 az vurur, %20 fazla yersin. Rakibin silahının aynısı %20 daha az hasar demek. Menüde her silahın düğmesi o rakibe karşı güçlü mü zayıf mı yazar. Değerler `index.html` içinde `BEATS` ve `EDGE`.

## Hat nasıl çalışır

Her değişiklik aynı yoldan geçer: fikir → plan → kod → test → denge simülasyonu → inceleme → PR → yayın. Ayrıntısı ve kurallar `CLAUDE.md` içinde.

- `main` dalına her gönderimde GitHub Actions önce testleri çalıştırır (`npm test`).
- Testler geçerse oyun GitHub Pages'e yayınlanır. Geçmezse eski sürüm yayında kalır.
- Pull request'lerde testler ve kısa bir denge simülasyonu çalışır. Simülasyon ana dalla farkı PR'a yorum olarak yazar ve denge eşiklerini (`sim/esikler.json`) denetler.
- Uzun simülasyon elle başlatılır: Actions > Denge simülasyonu > Run workflow.

Testler oyunu gerçek tarayıcı yerine jsdom'da açar: iki oyuncuyla meydan okuma, rövanş ve geri rövanş oynatır, skoru, eski bağlantıların okunmasını, kayıp ve normal run'ı, müziğin hızlandığını, her hasar türünün sesini ve izini, efektlerin yüksek olmadığını, İngilizce ekranlarda Türkçe metin kalmadığını kontrol eder.

## Denge simülasyonu

Üç bot (acemi, orta, iyi) oyunu ekransız ve hızlandırılmış oynar. Aynı tohum her zaman aynı sonucu verir.

```
npm run sim        # kısa, sim/rapor.md
npm run sim:uzun   # uzun, sim/uzun/rapor.md
npm run sim:esik   # eşik denetimi
```

Rapor silah eşleşmelerini, yükseltmeleri, ölüm anı ve nedenini, rakip nesli arttıkça zorluğu ölçer. Botlar insan değildir: rapor oyunun dengesini gösterir, eğlenceli olup olmadığını göstermez.

## Kendi bilgisayarında

```
npm install
npm test
npm run sim
```

Oyunu açmak için `index.html` dosyasını tarayıcıda açman yeter.

## Yeni metin eklerken

Oyundaki her metin Türkçe yazılır ve `L('...')` içine alınır. İngilizcesi `EN` sözlüğüne eklenir. Eklemeyi unutursan test bunu yakalar.

## Not

Meydan okuma kodlarındaki silah ve yükseltme sırası (`WK`, `UK`) değişirse eski bağlantılar bozulur.
