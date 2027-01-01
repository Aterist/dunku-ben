# Android uygulaması

`index.html`'i olduğu gibi içine alan küçük bir kabuk. Kütüphane ve Gradle yok, yalnızca Android SDK araçları (`derle.sh`). En az Android 8.

- **Yeni sürüm uyarısı:** İnternet varsa uygulama GitHub'daki son sürüm numarasına bakar (saatte en çok bir kez). Kendisinden yeniyse ana ekrana "Güncelle" tuşu koyar (`assets/guncelle.js`).
- **Güncelleme** (`src/Guncelle.java`): Tuş yeni APK'yı tarayıcı açmadan indirir, yüzdeyi gösterir ve Android'in kurulum ekranını açar; son "Güncelle" onayı Android'indir. İlk seferde Android "bu uygulamadan yükleme" izni ister; izin verilip dönülünce inen dosyayla sürer. Kurulum ekranından önce dosyanın bu uygulamanın aynı anahtarla imzalı daha yeni sürümü olduğuna bakılır. Bağlantı koparsa, yer yoksa, izin verilmezse ya da vazgeçilirse oyun açık kalır, tuş nedenini yazar ve yeniden dener. Run sürerken inen dosya kurulum ekranını açmaz, tuş ana ekranda bekler. 1.0.226 ve öncesi bu sürüme bir kez eski "!" düğmesiyle, tarayıcıdan geçer.
- **İzinler:** İnternet ve kurulum ekranını açma (`REQUEST_INSTALL_PACKAGES`). Başka izin yok.
- **Sürüm yazısı:** Ana ekranın altındaki `v1.0.<sayı>`, yayında basılır (`derle.sh` ve `pages.yml`); depodaki `index.html`'de boştur.
- **İnternetsiz:** Oyun ve yazı tipleri uygulamanın içinde. Sayfa `https://aterist.github.io/dunku-ben/` adresiyle açılır ama bu adrese giden istek internete çıkmaz, `Ana.java` uygulamanın içindeki dosyayı verir. Bu yüzden düello bağlantıları doğru adresi taşır ve sıralama sunucusunda ayar gerekmez.
- **İnternet sıralama, oyuncu sayacı ve sürüm kontrolü için:** Oyunun gittiği tek yer sıralama sunucusudur (`Ana.java` içinde `SIRA`, ulaşılamazsa `YEDEK`; ikisi de oyundakiyle aynı olmalı). Bağlantı yokken biten düellonun sonucu ve oynanan run'ların sayısı bekler, sonra gönderilir. Deneme paketi sayaçta sayılmaz (`data-deneme`).
- **Kamera deliği:** Oyun alanı ekranın en ucuna uzanır. `Ana.java` kameranın kapattığı kenarları sayfaya `--ku` (üst), `--ky` (yan) ve `--ka` (alt) olarak yazar, `index.html` yazıları ve düğmeleri o kadar içeri çeker. Telefon dönünce ya da katlanınca yeniden yazılır. Web'de üçü de 0'dır.
- **APK tuşu:** Menünün sağ üstündeki indirme tuşu yalnız web'de görünür, uygulamada `assets/yazi/yazi.css` onu gizler.
- **Kayıtlar** uygulamanın kendi alanındadır; tarayıcıdaki kayıtla ortak değildir. Uygulama silinirse kayıtlar da silinir, üzerine güncelleme kurulursa kalır.
- **Geri düğmesi:** Run sırasında duraklatır, bitiş ekranında menüye döner, menüde uygulamayı arka plana alır (`assets/geri.js`).
- **Düello bağlantısı:** Uygulama kurulurken ya da güncellenirken Android `https://aterist.github.io/.well-known/assetlinks.json` dosyasına bakar (`autoVerify`); paket adı ve imza tutuyorsa bağlantılar sormadan uygulamada açılır. Dosya [aterist.github.io](https://github.com/Aterist/aterist.github.io) deposundadır, içindeki parmak izi `apk.yml`'deki `BEKLENEN_IMZA` ile aynıdır; paket adı ya da imza değişirse orası da değişir. Doğrulama yapılamadıysa (kurulumda internet yoksa, deneme paketinde) bağlantı Android 12 ve sonrasında tarayıcıda açılır. Uygulama yüklüyse oradaki sayfa "Uygulamada aç" tuşunu gösterir (`index.html`, `uygYaz()`), dokununca düello uygulamaya geçer. Yüklü olup olmadığını tarayıcı söyler; bunun için uygulama sitesini `res/values/site.xml`'de tanıtır. Chrome ve onun ailesinde çalışır, soruyu bilmeyen tarayıcıda (Firefox gibi) tuş çıkmaz. Elle açmak için: Ayarlar > Uygulamalar > Dünkü Ben > Varsayılan olarak aç > Desteklenen bağlantıları ekle. Bağlantı menüdeki kutuya yapıştırılınca da çalışır.
- **Fotoğraf:** Kamera izni istemez, telefonun kendi kamera uygulamasını açar. Çekilen dosya kısa süre sonra silinir; oyun yalnızca kendi küçük kopyasını saklar.

## Yayın

`main`'de oyun ya da bu klasör değişince `.github/workflows/apk.yml` testleri çalıştırır, APK'yı imzalar ve Releases'e `v1.0.<sayı>` olarak koyar. Sayı commit sayısıdır, kendiliğinden büyür.

Gereken iki gizli değer (Settings > Secrets and variables > Actions): `OYUN_KEYSTORE_B64` (oyun.p12'nin base64 metni) ve `OYUN_KEYSTORE_PASS` (parola). Anahtar yalnız bu oyunundur. Eklenmemişse APK yayınlanmaz, geri kalan her şey çalışır. İmza beklenen anahtarın değilse derleme durur. Anahtar kaybolursa telefondaki uygulama güncellenemez, silinip yeniden kurulur.

1.0.405 ve öncesi başka bir anahtarla imzalıydı. O sürümler yenisini kuramaz: "Güncelle" tuşları "İnen dosya doğru değil" der. Uygulama silinip yeniden kurulur, içindeki kayıtlar gider.

## Deneme

Bu klasörü değiştiren her PR'da sanal telefonda (Android 14) `deneme.mjs` çalışır: internetsiz ilk açılış, ses, geri düğmesi, kayıt, düello bağlantısı, kopyalama, galeri, kamera, sıralama sunucusu, güncelleme (izin, kopan indirme, dolu telefon, yabancı imza, vazgeçme, gerçek kurulum). Android 16'da yalnız sıralama ve güncelleme denenir. Tarayıcıdan uygulamaya geçiş ikisinde de, sanal telefonun kendi Chrome'unda denenir. Orada üretilen `Dunku-Ben-Deneme.apk` ayrı bir uygulama olarak kurulur ve güncellenmez.
