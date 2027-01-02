# Dünkü Ben / Yesterday's Me

Tarayıcıda oynanan bir roguelite. 5,5 dakika hayatta kalırsın, sonunda dünkü kazanan build'inle dövüşürsün. Arkadaşına build'ini bağlantıyla yollarsın, yenen rövanş gönderir, skor iki tarafta da tutulur. Oyun Türkçe ve İngilizce; telefonun diline göre açılır, menüdeki düğmeyle değişir.

## Ses ve görseller

Oyun, müzik ve efektleri Web Audio ile üretir. Yabancı’nın açılış sahnesindeki soru ve yanıtı Türkçe ve İngilizce olarak oyun dosyasına gömülüdür. Yalnızca seçili dilin kayıtları çözülür.

- Her arenanın ayrı bir müziği var (`arenaNota`). Meydan'da düzenli davullar, Sütunlar'da taş yankıları, Bataklık'ta kayan baslar, Fırtına'da kesik notalar, Gece'de seyrek çanlar duyulur. Geçitler'de ezgi iki kulak arasında gidip gelir.
- Müzik sekizer ölçülük dört bölümden oluşur. Run kızıştıkça tempo dakikada 104 vuruştan 144'e çıkar. Rakip geldiğinde 150 ve üzerine çıkar, arenanın ezgisine rakibin motifi karşılık verir. Can azalınca ve seviye seçerken müzik boğuklaşır.
- Ana ekranda Meydan'ın akorları daha sakin çalar (`menuNota`), tarayıcı izin vermediği için ilk dokunuşta başlar. Kazanınca bitiş ekranında zafer müziği çalar (`zaferNota`). Hangisinin çalacağına `tema()` karar verir.
- Altı silahın atış, isabet ve ölüm sesleri ayrıdır; rakip aynı silahın dört ses pesini ve kısığını çıkarır. Perdeli kısımları o anda çalan akora uyar (`ton`), böylece atışlar müziğin içinde kalır. Bu sesler bir kez hesaplanıp örnek olarak saklanır (`TARIF`), telefon hoparlöründe de duyulacak biçimde yazılmıştır.
- Efektler hasar türüne göre değişir: çivi ve saçma delme, testere kesme, ateş izi ve patlama yanma, zincir elektrik sesi çıkarır. Efektler müzikten kısıktır ve müziği kısmaz, menüdeki düğmeyle kısık, orta veya yüksek seçilir.
- Aynı türler karakterin üstünde de görünür: kesik izi, delik, alev, elektrik kıvılcımı, zehir kabarcıkları ve buz dikenleri. Hareketi azaltma ayarı açıksa titreme yapılmaz.

Çizim stili mürekkep ve suluboyadır: oyuncu kapüşonlu, atkılı, kâğıt beyazı bir figür; sürü mürekkep lekesi; rakip aynı figürün akan mürekkep hâlidir. Kan da mürekkeptir: düşman neyle öldüyse ona göre kesilir, parçalanır, yanar, erir ya da kırılır (`gore`) ve sesi de ona göre çıkar. Kırmızı kan yalnızca oyuncunundur, çünkü oyunda kırmızı tehlike demektir. Ölen düşmanlar zeminde iz bırakır. Her arenanın kendi rengi vardır. Resim dosyası yoktur, hepsi kodda çizilir (`sprite`, `paint`, `hero`, `shade`). Telefon yetişemezse çözünürlük kendiliğinden düşer.

Oyuncu menüden yüzünü çekip ya da galeriden seçip 1:1 kırparak karaktere koyabilir. "Dünkü sen" aynı fotoğrafın mürekkep hâlidir. Fotoğrafın aslı yalnızca o cihazın tarayıcısında saklanır; sunucuya, repoya ve bağlantılara gitmez. Oyuncu isterse (varsayılan kapalı) meydan okuma bağlantısının sonuna yüzünün 24x24 piksellik, 4 tonlu 8-bit hali eklenir (`pack`, `pixels`); arkadaşı onu rakibin yüzü olarak görür. Harf ve renk tablosu (`B64`, `PX`) değişirse eski yüzler bozulur.

## Hikâye

Buradan çıkmanın tek yolu içeride bekleyen gölgeyi yenmektir; çıkanın kendi gölgesi içeride kalır. İlk gölge adını unutmuş bir Yabancı, sonrakiler dünkü sensin. Hikâye menüde "Hikâye" başlığında durur, oyunda gölgenin sözleriyle geçer: yoklamaya gelince, yaralanınca, finale inince, canı yarılanınca ve sonuç ekranında. Sözler altyazı olarak çıkar, oyunu durdurmaz. Dövüş sırasında oyun, altyazıdaki ünlüleri kısa bir mırıltıya çevirir. Açılış kaydı oynatılamazsa aynı yöntemi kullanır. Bütün sözler `index.html` içinde `SOZ` tablosundadır, İngilizceleri `EN` sözlüğündedir.

## Silahlar ve karşılık döngüsü

Beş silahın her biri ikisini yener, ikisine yenilir. Altıncısı Mızrak döngünün dışındadır: kimseye üstün değildir, kimse de ona.

| Silah | Yener |
|---|---|
| Testere | Çivi, Dalga |
| Çivi | Dalga, Mayın |
| Dalga | Saçma, Mayın |
| Saçma | Testere, Çivi |
| Mayın | Testere, Saçma |

- Testere çivinin mermilerini keser, kaçan çivicinin peşinden bıçak fırlatır.
- Çivi uzaktan vurur, iki düşmanı delip geçer ve rakibin mayınlarını patlatır.
- Dalga halkaları rakibi geri iter; saçma tanelerini, tükürüğü ve mayınları siler.
- Saçma taneleri testerenin bıçaklarından geçer, dipten vurunca daha sert.
- Mayın düşmanın önüne atılır, üstüne koşanı yakalar.
- Mızrak aynı hatta dizilenleri deler ve biraz iter, duvara çarpanı kısa süre oraya saplar. Yanındakine ve dibindekine değmez, ama dibine gireni birkaç saniyede bir sapıyla hasarsız iter ve yarım saniye sersemletir (rakibi de). Rakibinki hattını önce gösterir: yana bir adım kurtarır. Sayıları `MIZRAK` içinde.

Karşılık silahıyla rakibe %30 fazla vurursun, ondan %20 az yersin. Zayıf silahla %20 az vurur, %20 fazla yersin. Rakibin silahının aynısı %20 daha az hasar demek (Mızrak dışında: o kendisiyle de denktir). Menüde her silahın düğmesi o rakibe karşı güçlü mü zayıf mı yazar. Değerler `index.html` içinde `BEATS` ve `EDGE`.

## İçerik

- 6 silah, 20 yükseltme (bir run'da en fazla 6 farklısı), 7 düşman türü ve bölünenden çıkan yavrular.
- 6 arena: Meydan, Sütunlar, Bataklık, Fırtına, Gece (yalnızca çevreni görürsün) ve Geçitler (iki kuyudan birine giren öbüründen çıkar). Arena her run'dan sonra değişir ve menüde silah seçmeden önce görünür. Düello hep Meydan'da oynanır.
- Düelloya basınca oyun boyunu sorar. Tam düello normal run kadar sürer. Kısa ve hızlı olanda final 2. dakikada gelir, seviyeler çok daha hızlı atlanır. İkisinin skor listesi ayrıdır. Günün gölgesi 2 Ocak 2027'den beri kısa ve hızlı.
- Nesil ilerledikçe dört içerik açılır: 1. nesilde Gece arenası, 3. nesilde Ayna gücü, 5. nesilde Geçitler arenası, 7. nesilde Gölge Sürüsü gücü. Ulaşılan en yüksek nesil sayılır, rakibi sıfırlamak açılanı kapatmaz. Düelloda arkadaşının henüz açmadığın gücü o run'da sana da çıkar. Açılmayanlar Ansiklopedi'de gölge hâlinde durur.
- Hepsi `index.html` başındaki `WEP`, `UP`, `FOE` ve `ARENA` tablolarında.

## Hat nasıl çalışır

Her değişiklik aynı yoldan geçer: fikir → plan → kod → test → denge simülasyonu → inceleme → PR → yayın. Ayrıntısı ve kurallar `CLAUDE.md` içinde.

- `main` dalına her gönderimde GitHub Actions önce testleri çalıştırır (`npm test`).
- Testler geçerse oyun GitHub Pages'e yayınlanır. Geçmezse eski sürüm yayında kalır.
- Pull request'lerde testler ve kısa bir denge simülasyonu çalışır. Simülasyon ana dalla farkı PR'a yorum olarak yazar ve denge eşiklerini (`sim/esikler.json`) denetler.
- Uzun simülasyon elle başlatılır: Actions > Denge simülasyonu > Run workflow.

Testler oyunu gerçek tarayıcı yerine jsdom'da açar: iki oyuncuyla meydan okuma, rövanş ve geri rövanş oynatır, skoru, eski bağlantıların okunmasını, gelen bağlantının adresten silinip düellonun yenilemede sürmesini, kendi bağlantın uyarısını, kayıp ve normal run'ı, müziğin hızlandığını, her hasar türünün sesini ve izini, efektlerin yüksek olmadığını, İngilizce ekranlarda Türkçe metin kalmadığını kontrol eder.

## Denge simülasyonu

Üç bot (acemi, orta, iyi) oyunu ekransız ve hızlandırılmış oynar. Aynı tohum her zaman aynı sonucu verir.

```
npm run sim        # kısa, sim/rapor.md
npm run sim:uzun   # uzun, sim/uzun/rapor.md
npm run sim:esik   # eşik denetimi
```

Rapor silah eşleşmelerini, yükseltmeleri, ölüm anı ve nedenini, rakip nesli arttıkça zorluğu ölçer. Botlar insan değildir: rapor oyunun dengesini gösterir, eğlenceli olup olmadığını göstermez.

## Android uygulaması

Oyun, içindeki her şeyle birlikte bir APK olarak da kurulur ve internetsiz oynanır. Son sürüm: [Dunku-Ben.apk](https://github.com/Aterist/dunku-ben/releases/latest/download/Dunku-Ben.apk) (oyunun web menüsünde sağ üstteki APK tuşu da bunu indirir). Uygulama yüklüyken oyun bağlantıları doğrudan uygulamada açılır. Bağlantı yine de tarayıcıda açılırsa APK tuşunun yerine "Uygulamada aç" tuşu gelir, düello da birlikte geçer. Nasıl derlendiği ve imzalandığı `android/README.md` içinde.

## Kendi bilgisayarında

```
npm install
npm test
npm run sim
```

Oyunu açmak için `index.html` dosyasını tarayıcıda açman yeter.

## Okunaklılık kuralları

- Süs parçaları her zaman mermilerin ve oyuncunun altında çizilir. Tehlike işaretleri (`warn`) renk olmadan da ayırt edilir: mayın çentikli çember, yıldırım zikzak, bomba daralan halka, zehir kabarcık, ateş üçgen.
- Ses sınırı dolunca hasar, kalkan, rakip mayını ve bitiş sesleri için ayrılmış iki yer vardır (`CRIT`).
- Yeni oyuncuya kurallar oyun içinde, sırası gelince bir kez gösterilir (`TIPS`). Menüde uzun metin açılır bölümlerdedir.

## Yeni metin eklerken

Oyundaki her metin Türkçe yazılır ve `L('...')` içine alınır. İngilizcesi `EN` sözlüğüne eklenir. Eklemeyi unutursan test bunu yakalar.

## Not

Meydan okuma kodlarındaki silah ve yükseltme sırası (`WK`, `UK`) değişirse eski bağlantılar bozulur. Yenileri hep sona ekle.
