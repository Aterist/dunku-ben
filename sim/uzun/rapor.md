# Denge raporu

Mod **uzun**, tohum **1**, **2040** run, oyun özeti `ae4d81430e90`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 8 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 200 | %36 (%29-42) | %38 | %95 | 13 |
| orta | 200 | %71 (%64-76) | %74 | %95 | 17.5 |
| iyi | 200 | %99 (%96-100) | %100 | %99 | 19.4 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %13 | %0 ▼ | %25 ▼ | %25 ▲ | %38 ▲ | %20 |
| Saçma | %13 ▲ | %25 | %13 ▲ | %13 ▼ | %25 ▼ | %18 |
| Testere | %50 ▲ | %75 ▼ | %63 | %63 ▲ | %88 ▼ | %68 |
| Dalga | %0 ▼ | %63 ▲ | %63 ▼ | %50 | %50 ▲ | %45 |
| Mayın | %13 ▼ | %38 ▲ | %38 ▲ | %13 ▼ | %38 | %28 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %38 | %25 ▼ | %25 ▼ | %63 ▲ | %75 ▲ | %45 |
| Saçma | %75 ▲ | %88 | %75 ▲ | %100 ▼ | %88 ▼ | %85 |
| Testere | %100 ▲ | %88 ▼ | %100 | %75 ▲ | %63 ▼ | %85 |
| Dalga | %50 ▼ | %100 ▲ | %50 ▼ | %75 | %88 ▲ | %73 |
| Mayın | %50 ▼ | %75 ▲ | %63 ▲ | %63 ▼ | %75 | %65 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %100 | %100 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %100 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %100 ▼ | %100 ▼ | %100 |
| Testere | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 ▼ | %100 |
| Dalga | %100 ▼ | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 |
| Mayın | %75 ▼ | %100 ▲ | %100 ▲ | %100 ▼ | %100 | %95 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %63 (%43-79) | %50 (%31-69) | 13 |
| Çivi > Mayın | %71 (%51-85) | %46 (%28-65) | 25 |
| Saçma > Testere | %63 (%43-79) | %88 (%69-96) | -25 |
| Saçma > Çivi | %63 (%43-79) | %42 (%24-61) | 21 |
| Testere > Çivi | %83 (%64-93) | %50 (%31-69) | 33 |
| Testere > Dalga | %79 (%60-91) | %71 (%51-85) | 8 |
| Dalga > Saçma | %88 (%69-96) | %71 (%51-85) | 17 |
| Dalga > Mayın | %79 (%60-91) | %58 (%39-76) | 21 |
| Mayın > Testere | %67 (%47-82) | %83 (%64-93) | -17 |
| Mayın > Saçma | %71 (%51-85) | %71 (%51-85) | 0 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %39 (%29-50) | %38 (%24-53) | %31 (%22-42) |
| orta | %79 (%69-86) | %75 (%60-86) | %60 (%49-70) |
| iyi | %100 (%95-100) | %100 (%91-100) | %98 (%91-99) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %55 (%46-64) | %55 | %58 (%49-67) |
| Saçma | %68 (%59-75) | %68 | %72 (%63-79) |
| Testere | %84 (%77-90) | %84 | %68 (%59-75) |
| Dalga | %73 (%64-80) | %80 | %69 (%60-77) |
| Mayın | %63 (%54-71) | %66 | %75 (%67-82) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 8 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 200 | %19 (%14-25) | %51 | %38 | 15.1 |
| iyi | 200 | %46 (%39-53) | %94 | %49 | 18.8 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %25 ▲ | %13 ▲ | %8 |
| Saçma | %38 ▲ | %25 | %13 ▲ | %0 ▼ | %13 ▼ | %18 |
| Testere | %50 ▲ | %25 ▼ | %13 | %13 ▲ | %25 ▼ | %25 |
| Dalga | %0 ▼ | %75 ▲ | %0 ▼ | %0 | %25 ▲ | %20 |
| Mayın | %0 ▼ | %63 ▲ | %50 ▲ | %0 ▼ | %13 | %25 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %13 | %13 ▼ | %75 ▼ | %75 ▲ | %88 ▲ | %53 |
| Saçma | %38 ▲ | %100 | %100 ▲ | %63 ▼ | %25 ▼ | %65 |
| Testere | %100 ▲ | %25 ▼ | %0 | %25 ▲ | %13 ▼ | %33 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %13 | %75 ▲ | %38 |
| Mayın | %0 ▼ | %88 ▲ | %75 ▲ | %25 ▼ | %25 | %43 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %50 (%28-72) | %0 (%0-19) | 50 |
| Çivi > Mayın | %50 (%28-72) | %0 (%0-19) | 50 |
| Saçma > Testere | %56 (%33-77) | %25 (%10-49) | 31 |
| Saçma > Çivi | %38 (%18-61) | %6 (%1-28) | 31 |
| Testere > Çivi | %75 (%51-90) | %38 (%18-61) | 38 |
| Testere > Dalga | %19 (%7-43) | %0 (%0-19) | 19 |
| Dalga > Saçma | %88 (%64-97) | %31 (%14-56) | 56 |
| Dalga > Mayın | %50 (%28-72) | %13 (%3-36) | 38 |
| Mayın > Testere | %63 (%39-82) | %19 (%7-43) | 44 |
| Mayın > Saçma | %75 (%51-90) | %19 (%7-43) | 56 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %36 (%27-47) | %10 (%4-23) | %6 (%3-14) |
| iyi | %76 (%66-84) | %30 (%18-45) | %24 (%16-34) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %30 (%21-41) | %64 | %24 (%16-34) |
| Saçma | %41 (%31-52) | %71 | %51 (%40-62) |
| Testere | %29 (%20-39) | %86 | %33 (%23-43) |
| Dalga | %29 (%20-39) | %78 | %24 (%16-34) |
| Mayın | %34 (%24-45) | %63 | %31 (%22-42) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %45 (%26-66). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 20 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Gölge Sürüsü | %80 (%58-92) | +35 | 2.4 | - (0) | %54 (1000) |
| Ayna | %75 (%53-89) | +30 | 1.8 | - (0) | %54 (1000) |
| Patlama | %70 (%48-85) | +25 | 2.25 | %68 (454) | %42 (546) |
| Vampir | %65 (%43-82) | +20 | 2.25 | %56 (186) | %53 (814) |
| Hırs | %60 (%39-78) | +15 | 2.15 | %52 (290) | %55 (710) |
| Salgın | %60 (%39-78) | +15 | 1.55 | %74 (236) | %48 (764) |
| Diken | %55 (%34-74) | +10 | 2.25 | %56 (208) | %53 (792) |
| Girdap | %55 (%34-74) | +10 | 2.15 | %54 (340) | %54 (660) |
| Zincir | %55 (%34-74) | +10 | 2.3 | %63 (551) | %43 (449) |
| Buz | %50 (%30-70) | +5 | 2.75 | %51 (298) | %55 (702) |
| Son Nefes | %50 (%30-70) | +5 | 2.35 | %51 (227) | %55 (773) |
| İkiz | %50 (%30-70) | +5 | 2.2 | %58 (467) | %51 (533) |
| Ateş İzi | %50 (%30-70) | +5 | 2.3 | %44 (229) | %57 (771) |
| Kumar | %50 (%30-70) | +5 | 2.05 | %48 (237) | %56 (763) |
| Siper | %50 (%30-70) | +5 | 2.35 | %31 (215) | %60 (785) |
| Çoğalma | %45 (%26-66) | 0 | 1.85 | %63 (556) | %43 (444) |
| Kalkan | %45 (%26-66) | 0 | 2.35 | %52 (345) | %55 (655) |
| Sekme | %45 (%26-66) | 0 | 1.65 | %50 (329) | %56 (671) |
| Zehir | %45 (%26-66) | 0 | 2.45 | %65 (506) | %43 (494) |
| Kırılma | %40 (%22-61) | -5 | 1.7 | %37 (49) | %55 (951) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 117 | 8 | 4 | 0 | 0 | 46 | 49 | 24 | 6 | 4 | Tükürücü 64, Dev 21, Yürüyen 15 |
| orta | 114 | 37 | 70 | 0 | 0 | 12 | 79 | 40 | 20 | 70 | Tükürücü 55, Dev 35, Rakibin zehri 29 |
| iyi | 7 | 5 | 98 | 0 | 0 | 0 | 7 | 3 | 2 | 98 | Rakibin zehri 44, Rakibin mermisi 32, Rakibin yıldırımı 9 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %25 (%11-47), ulaşma %30 | %50 (%30-70), ulaşma %70 | %90 (%70-97), ulaşma %100 |
| Sütunlar | %35 (%18-57), ulaşma %40 | %50 (%30-70), ulaşma %70 | %95 (%76-99), ulaşma %100 |
| Bataklık | %25 (%11-47), ulaşma %40 | %55 (%34-74), ulaşma %65 | %90 (%70-97), ulaşma %95 |
| Fırtına | %25 (%11-47), ulaşma %30 | %60 (%39-78), ulaşma %80 | %90 (%70-97), ulaşma %95 |
| Gece | %25 (%11-47), ulaşma %30 | %50 (%30-70), ulaşma %70 | %90 (%70-97), ulaşma %100 |
| Geçitler | %25 (%11-47), ulaşma %30 | %35 (%18-57), ulaşma %60 | %90 (%70-97), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %50 (%24-76) | %100 (%72-100) |
| 1 | %30 (%11-60) | %90 (%60-98) |
| 3 | %50 (%24-76) | %100 (%72-100) |
| 5 | %30 (%11-60) | %90 (%60-98) |
| 8 | %30 (%11-60) | %70 (%40-89) |

## 7. Zincir

Gerçek oyundaki gibi art arda run: kazanan build bir sonraki rakip olur, rakibin canı ve arena oyunun kuralıyla değişir. "karsilik" her run'da rakibi yenen iki silahtan birini seçer, "sabit" hep aynı silahla oynar. Parantez içi o nesildeki rakibin ortalama canıdır.

| Bot / silah seçimi | Zincir x run | Varılan nesil (ort.) | Rakip nesline göre kazanma |
|---|---|---|---|
| iyi/karsilik | 4 x 10 | 8.3 | 0: %100 n=4 (2400) · 1: %80 n=5 (3240) · 2: %100 n=4 (4303) · 3: %100 n=4 (5182) · 4: %80 n=5 (5393) · 5: %80 n=5 (6832) · 6: %80 n=5 (6514) · 7: %75 n=4 (6811) · 8: %33 n=3 (6357) · 9: %100 n=1 (6421) |
| iyi/sabit | 4 x 10 | 3.5 | 0: %100 n=4 (2400) · 1: %23 n=13 (3240) · 2: %75 n=4 (4241) · 3: %20 n=10 (5053) · 4: %25 n=4 (5739) · 5: %20 n=5 (10762) |
| orta/karsilik | 4 x 10 | 6.3 | 0: %100 n=4 (2400) · 1: %80 n=5 (3240) · 2: %50 n=8 (4221) · 3: %44 n=9 (4442) · 4: %67 n=6 (5007) · 5: %50 n=6 (6203) · 6: %100 n=2 (5395) |
| orta/sabit | 4 x 10 | 2.5 | 0: %80 n=5 (2400) · 1: %25 n=12 (2600) · 2: %13 n=15 (4374) · 3: %13 n=8 (5905) |
