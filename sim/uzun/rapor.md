# Denge raporu

Mod **uzun**, tohum **1**, **1880** run, oyun özeti `955bbab6c883`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 8 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 200 | %12 (%8-17) | %16 | %77 | 10.7 |
| orta | 200 | %45 (%38-51) | %51 | %88 | 15.2 |
| iyi | 200 | %95 (%91-97) | %99 | %96 | 18.9 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %13 ▲ | %13 ▲ | %5 |
| Saçma | %13 ▲ | %50 | %0 ▲ | %13 ▼ | %0 ▼ | %15 |
| Testere | %0 ▲ | %13 ▼ | %13 | %13 ▲ | %13 ▼ | %10 |
| Dalga | %0 ▼ | %25 ▲ | %25 ▼ | %50 | %25 ▲ | %25 |
| Mayın | %0 ▼ | %0 ▲ | %25 ▲ | %0 ▼ | %0 | %5 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %13 | %13 ▼ | %38 ▼ | %13 ▲ | %13 ▲ | %18 |
| Saçma | %50 ▲ | %63 | %50 ▲ | %13 ▼ | %25 ▼ | %40 |
| Testere | %75 ▲ | %75 ▼ | %63 | %75 ▲ | %75 ▼ | %73 |
| Dalga | %25 ▼ | %88 ▲ | %38 ▼ | %75 | %75 ▲ | %60 |
| Mayın | %25 ▼ | %50 ▲ | %50 ▲ | %13 ▼ | %25 | %33 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %100 | %100 ▼ | %88 ▼ | %100 ▲ | %100 ▲ | %98 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %100 ▼ | %100 ▼ | %100 |
| Testere | %100 ▲ | %100 ▼ | %88 | %100 ▲ | %100 ▼ | %98 |
| Dalga | %50 ▼ | %100 ▲ | %88 ▼ | %100 | %100 ▲ | %88 |
| Mayın | %75 ▼ | %100 ▲ | %100 ▲ | %100 ▼ | %88 | %93 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %42 (%24-61) | %25 (%12-45) | 17 |
| Çivi > Mayın | %42 (%24-61) | %33 (%18-53) | 8 |
| Saçma > Testere | %50 (%31-69) | %63 (%43-79) | -12 |
| Saçma > Çivi | %54 (%35-72) | %38 (%21-57) | 17 |
| Testere > Çivi | %58 (%39-76) | %42 (%24-61) | 17 |
| Testere > Dalga | %63 (%43-79) | %50 (%31-69) | 13 |
| Dalga > Saçma | %71 (%51-85) | %42 (%24-61) | 29 |
| Dalga > Mayın | %67 (%47-82) | %38 (%21-57) | 29 |
| Mayın > Testere | %58 (%39-76) | %63 (%43-79) | -4 |
| Mayın > Saçma | %50 (%31-69) | %42 (%24-61) | 8 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %13 (%7-22) | %23 (%12-38) | %6 (%3-14) |
| orta | %54 (%43-64) | %48 (%33-63) | %34 (%24-45) |
| iyi | %100 (%95-100) | %95 (%83-99) | %90 (%81-95) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %40 (%32-49) | %42 | %42 (%33-51) |
| Saçma | %52 (%43-60) | %54 | %58 (%49-67) |
| Testere | %60 (%51-68) | %63 | %51 (%42-60) |
| Dalga | %57 (%49-66) | %68 | %52 (%43-60) |
| Mayın | %43 (%35-52) | %48 | %50 (%41-59) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 8 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 200 | %5 (%2-8) | %25 | %18 | 12.6 |
| iyi | 200 | %18 (%13-23) | %68 | %26 | 16.6 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %13 ▼ | %13 ▲ | %0 ▲ | %5 |
| Saçma | %0 ▲ | %0 | %13 ▲ | %0 ▼ | %0 ▼ | %3 |
| Testere | %13 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %3 |
| Dalga | %0 ▼ | %38 ▲ | %0 ▼ | %0 | %0 ▲ | %8 |
| Mayın | %0 ▼ | %13 ▲ | %13 ▲ | %0 ▼ | %0 | %5 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %13 ▼ | %63 ▲ | %13 ▲ | %18 |
| Saçma | %0 ▲ | %50 | %75 ▲ | %0 ▼ | %0 ▼ | %25 |
| Testere | %50 ▲ | %13 ▼ | %0 | %0 ▲ | %0 ▼ | %13 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %13 ▲ | %23 |
| Mayın | %0 ▼ | %25 ▲ | %25 ▲ | %0 ▼ | %0 | %10 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %38 (%18-61) | %0 (%0-19) | 38 |
| Çivi > Mayın | %6 (%1-28) | %0 (%0-19) | 6 |
| Saçma > Testere | %44 (%23-67) | %6 (%1-28) | 38 |
| Saçma > Çivi | %0 (%0-19) | %0 (%0-19) | 0 |
| Testere > Çivi | %31 (%14-56) | %13 (%3-36) | 19 |
| Testere > Dalga | %0 (%0-19) | %0 (%0-19) | 0 |
| Dalga > Saçma | %69 (%44-86) | %0 (%0-19) | 69 |
| Dalga > Mayın | %6 (%1-28) | %0 (%0-19) | 6 |
| Mayın > Testere | %19 (%7-43) | %0 (%0-19) | 19 |
| Mayın > Saçma | %19 (%7-43) | %0 (%0-19) | 19 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %10 (%5-19) | %0 (%0-9) | %1 (%0-7) |
| iyi | %36 (%27-47) | %10 (%4-23) | %3 (%1-9) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %11 (%6-20) | %38 | %6 (%3-14) |
| Saçma | %14 (%8-23) | %48 | %24 (%16-34) |
| Testere | %8 (%3-15) | %43 | %15 (%9-24) |
| Dalga | %15 (%9-24) | %61 | %8 (%3-15) |
| Mayın | %8 (%3-15) | %44 | %3 (%1-9) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %30 (%15-52). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 20 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Son Nefes | %50 (%30-70) | +20 | 1.85 | %32 (217) | %35 (783) |
| Patlama | %50 (%30-70) | +20 | 2.5 | %52 (446) | %20 (554) |
| Çoğalma | %45 (%26-66) | +15 | 2.3 | %47 (511) | %22 (489) |
| Diken | %45 (%26-66) | +15 | 2.3 | %24 (196) | %37 (804) |
| Ateş İzi | %45 (%26-66) | +15 | 2 | %26 (226) | %37 (774) |
| Zincir | %45 (%26-66) | +15 | 2.25 | %44 (526) | %25 (474) |
| Vampir | %40 (%22-61) | +10 | 2.25 | %31 (197) | %35 (803) |
| Salgın | %35 (%18-57) | +5 | 1.35 | %59 (211) | %28 (789) |
| Sekme | %35 (%18-57) | +5 | 2.4 | %35 (289) | %35 (711) |
| Girdap | %30 (%15-52) | 0 | 2.9 | %33 (321) | %36 (679) |
| Hırs | %30 (%15-52) | 0 | 1.7 | %27 (255) | %37 (745) |
| Kırılma | %30 (%15-52) | 0 | 0.5 | %20 (50) | %35 (950) |
| Kumar | %30 (%15-52) | 0 | 2.2 | %27 (228) | %37 (772) |
| Buz | %25 (%11-47) | -5 | 1.8 | %30 (271) | %36 (729) |
| İkiz | %25 (%11-47) | -5 | 2.3 | %42 (465) | %28 (535) |
| Kalkan | %25 (%11-47) | -5 | 2.05 | %37 (381) | %33 (619) |
| Zehir | %25 (%11-47) | -5 | 1.8 | %43 (514) | %26 (486) |
| Siper | %15 (%5-36) | -15 | 2.15 | %15 (203) | %40 (797) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 161 | 8 | 7 | 0 | 0 | 65 | 66 | 28 | 10 | 7 | Tükürücü 75, Dev 26, Fitilli 24 |
| orta | 179 | 70 | 53 | 0 | 0 | 28 | 151 | 51 | 19 | 53 | Tükürücü 93, Rakibin mermisi 40, Dev 38 |
| iyi | 34 | 32 | 109 | 0 | 0 | 0 | 40 | 18 | 8 | 109 | Rakibin zehri 49, Rakibin mermisi 43, Rakibin bıçağı 19 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %20 (%8-42), ulaşma %25 | %25 (%11-47), ulaşma %50 | %85 (%64-95), ulaşma %100 |
| Sütunlar | %15 (%5-36), ulaşma %20 | %45 (%26-66), ulaşma %50 | %85 (%64-95), ulaşma %95 |
| Bataklık | %5 (%1-24), ulaşma %15 | %35 (%18-57), ulaşma %55 | %85 (%64-95), ulaşma %100 |
| Fırtına | %5 (%1-24), ulaşma %10 | %25 (%11-47), ulaşma %40 | %85 (%64-95), ulaşma %95 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %30 (%11-60) | %90 (%60-98) |
| 1 | %10 (%2-40) | %90 (%60-98) |
| 3 | %20 (%6-51) | %80 (%49-94) |
| 5 | %20 (%6-51) | %70 (%40-89) |
| 8 | %0 (%0-28) | %50 (%24-76) |

## 7. Zincir

Gerçek oyundaki gibi art arda run: kazanan build bir sonraki rakip olur, rakibin canı ve arena oyunun kuralıyla değişir. "karsilik" her run'da rakibi yenen iki silahtan birini seçer, "sabit" hep aynı silahla oynar. Parantez içi o nesildeki rakibin ortalama canıdır.

| Bot / silah seçimi | Zincir x run | Varılan nesil (ort.) | Rakip nesline göre kazanma |
|---|---|---|---|
| iyi/karsilik | 4 x 10 | 5.8 | 0: %100 n=4 (2400) · 1: %80 n=5 (3240) · 2: %50 n=8 (3863) · 3: %67 n=6 (4591) · 4: %80 n=5 (5105) · 5: %33 n=9 (6094) · 6: %0 n=3 (6751) |
| iyi/sabit | 4 x 10 | 2 | 0: %67 n=6 (2400) · 1: %17 n=18 (3045) · 2: %9 n=11 (3431) · 3: %0 n=5 (5905) |
| orta/karsilik | 4 x 10 | 4 | 0: %50 n=8 (2400) · 1: %36 n=11 (3221) · 2: %50 n=8 (3974) · 3: %30 n=10 (5301) · 4: %33 n=3 (5495) |
| orta/sabit | 4 x 10 | 1.5 | 0: %27 n=15 (2400) · 1: %5 n=21 (3170) · 2: %33 n=3 (4374) · 3: %0 n=1 (5905) |
