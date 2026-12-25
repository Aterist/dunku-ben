# Denge raporu

Mod **uzun**, tohum **1**, **1880** run, oyun özeti `9b286c33fae6`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 8 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 200 | %38 (%31-44) | %41 | %93 | 12.9 |
| orta | 200 | %67 (%60-73) | %74 | %91 | 17.2 |
| iyi | 200 | %98 (%94-99) | %99 | %98 | 18.9 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %38 | %0 ▼ | %38 ▼ | %25 ▲ | %63 ▲ | %33 |
| Saçma | %50 ▲ | %38 | %0 ▲ | %13 ▼ | %25 ▼ | %25 |
| Testere | %50 ▲ | %50 ▼ | %63 | %63 ▲ | %63 ▼ | %57 |
| Dalga | %0 ▼ | %75 ▲ | %38 ▼ | %75 | %38 ▲ | %45 |
| Mayın | %13 ▼ | %38 ▲ | %38 ▲ | %25 ▼ | %25 | %28 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %25 | %38 ▼ | %50 ▼ | %38 ▲ | %75 ▲ | %45 |
| Saçma | %63 ▲ | %88 | %63 ▲ | %88 ▼ | %88 ▼ | %78 |
| Testere | %100 ▲ | %88 ▼ | %88 | %75 ▲ | %88 ▼ | %88 |
| Dalga | %13 ▼ | %100 ▲ | %38 ▼ | %88 | %88 ▲ | %65 |
| Mayın | %38 ▼ | %75 ▲ | %50 ▲ | %63 ▼ | %75 | %60 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %100 | %100 ▼ | %88 ▼ | %100 ▲ | %100 ▲ | %98 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %100 ▼ | %100 ▼ | %100 |
| Testere | %100 ▲ | %100 ▼ | %100 | %88 ▲ | %100 ▼ | %98 |
| Dalga | %88 ▼ | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %98 |
| Mayın | %75 ▼ | %100 ▲ | %100 ▲ | %100 ▼ | %100 | %95 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %54 (%35-72) | %33 (%18-53) | 21 |
| Çivi > Mayın | %79 (%60-91) | %42 (%24-61) | 37 |
| Saçma > Testere | %54 (%35-72) | %79 (%60-91) | -25 |
| Saçma > Çivi | %71 (%51-85) | %46 (%28-65) | 25 |
| Testere > Çivi | %83 (%64-93) | %58 (%39-76) | 25 |
| Testere > Dalga | %75 (%55-88) | %58 (%39-76) | 17 |
| Dalga > Saçma | %92 (%74-98) | %67 (%47-82) | 25 |
| Dalga > Mayın | %75 (%55-88) | %63 (%43-79) | 13 |
| Mayın > Testere | %63 (%43-79) | %83 (%64-93) | -21 |
| Mayın > Saçma | %71 (%51-85) | %71 (%51-85) | 0 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %44 (%33-55) | %48 (%33-63) | %26 (%18-37) |
| orta | %73 (%62-81) | %73 (%57-84) | %59 (%48-69) |
| iyi | %99 (%93-100) | %100 (%91-100) | %95 (%88-98) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %58 (%49-67) | %59 | %57 (%48-65) |
| Saçma | %68 (%59-75) | %68 | %73 (%64-80) |
| Testere | %81 (%73-87) | %83 | %63 (%54-71) |
| Dalga | %69 (%60-77) | %81 | %69 (%60-77) |
| Mayın | %61 (%52-69) | %65 | %75 (%67-82) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 8 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 200 | %12 (%8-17) | %48 | %24 | 14.7 |
| iyi | 200 | %29 (%23-36) | %91 | %32 | 18.2 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %38 ▲ | %0 ▲ | %8 |
| Saçma | %25 ▲ | %13 | %50 ▲ | %0 ▼ | %0 ▼ | %18 |
| Testere | %38 ▲ | %25 ▼ | %13 | %0 ▲ | %0 ▼ | %15 |
| Dalga | %13 ▼ | %50 ▲ | %0 ▼ | %0 | %0 ▲ | %13 |
| Mayın | %0 ▼ | %25 ▲ | %0 ▲ | %0 ▼ | %0 | %5 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %13 ▼ | %0 ▼ | %88 ▲ | %63 ▲ | %33 |
| Saçma | %25 ▲ | %75 | %75 ▲ | %50 ▼ | %0 ▼ | %45 |
| Testere | %100 ▲ | %13 ▼ | %0 | %25 ▲ | %0 ▼ | %28 |
| Dalga | %0 ▼ | %88 ▲ | %0 ▼ | %0 | %25 ▲ | %23 |
| Mayın | %0 ▼ | %75 ▲ | %0 ▲ | %13 ▼ | %0 | %18 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %63 (%39-82) | %6 (%1-28) | 56 |
| Çivi > Mayın | %31 (%14-56) | %0 (%0-19) | 31 |
| Saçma > Testere | %63 (%39-82) | %19 (%7-43) | 44 |
| Saçma > Çivi | %25 (%10-49) | %6 (%1-28) | 19 |
| Testere > Çivi | %69 (%44-86) | %0 (%0-19) | 69 |
| Testere > Dalga | %13 (%3-36) | %0 (%0-19) | 13 |
| Dalga > Saçma | %69 (%44-86) | %25 (%10-49) | 44 |
| Dalga > Mayın | %13 (%3-36) | %6 (%1-28) | 6 |
| Mayın > Testere | %0 (%0-19) | %0 (%0-19) | 0 |
| Mayın > Saçma | %50 (%28-72) | %0 (%0-19) | 50 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %23 (%15-33) | %5 (%1-17) | %4 (%1-10) |
| iyi | %56 (%45-67) | %15 (%7-29) | %9 (%4-17) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %20 (%13-30) | %66 | %20 (%13-30) |
| Saçma | %31 (%22-42) | %66 | %38 (%28-48) |
| Testere | %21 (%14-31) | %85 | %14 (%8-23) |
| Dalga | %18 (%11-27) | %71 | %21 (%14-31) |
| Mayın | %11 (%6-20) | %56 | %9 (%4-17) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %50 (%30-70). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 20 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Patlama | %70 (%48-85) | +20 | 2.1 | %61 (463) | %38 (537) |
| Son Nefes | %65 (%43-82) | +15 | 2.3 | %48 (229) | %49 (771) |
| Diken | %65 (%43-82) | +15 | 2 | %51 (194) | %48 (806) |
| Vampir | %65 (%43-82) | +15 | 2.25 | %48 (189) | %49 (811) |
| Kalkan | %55 (%34-74) | +5 | 2.25 | %45 (345) | %50 (655) |
| Kumar | %55 (%34-74) | +5 | 2.2 | %43 (240) | %50 (760) |
| Çoğalma | %50 (%30-70) | 0 | 2.1 | %55 (565) | %40 (435) |
| Girdap | %50 (%30-70) | 0 | 2.3 | %45 (322) | %50 (678) |
| Hırs | %50 (%30-70) | 0 | 2.35 | %43 (267) | %50 (733) |
| İkiz | %50 (%30-70) | 0 | 2.05 | %53 (456) | %44 (544) |
| Siper | %50 (%30-70) | 0 | 2.05 | %32 (212) | %53 (788) |
| Buz | %45 (%26-66) | -5 | 2.75 | %46 (281) | %49 (719) |
| Salgın | %45 (%26-66) | -5 | 1.6 | %68 (246) | %42 (754) |
| Zehir | %45 (%26-66) | -5 | 2.4 | %58 (533) | %38 (467) |
| Zincir | %45 (%26-66) | -5 | 2.45 | %57 (550) | %38 (450) |
| Ateş İzi | %40 (%22-61) | -10 | 2.3 | %42 (226) | %50 (774) |
| Sekme | %40 (%22-61) | -10 | 1.85 | %47 (328) | %49 (672) |
| Kırılma | %35 (%18-57) | -15 | 1.6 | %34 (53) | %49 (947) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 110 | 9 | 6 | 0 | 0 | 46 | 42 | 24 | 7 | 6 | Tükürücü 56, Dev 21, Yürüyen 16 |
| orta | 108 | 50 | 85 | 0 | 0 | 13 | 89 | 35 | 21 | 85 | Tükürücü 57, Rakibin zehri 44, Rakibin mermisi 40 |
| iyi | 11 | 10 | 126 | 0 | 0 | 0 | 14 | 3 | 4 | 126 | Rakibin zehri 52, Rakibin mermisi 32, Rakibin bıçağı 27 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %20 (%8-42), ulaşma %30 | %50 (%30-70), ulaşma %75 | %95 (%76-99), ulaşma %100 |
| Sütunlar | %30 (%15-52), ulaşma %35 | %55 (%34-74), ulaşma %75 | %100 (%84-100), ulaşma %100 |
| Bataklık | %25 (%11-47), ulaşma %40 | %30 (%15-52), ulaşma %60 | %80 (%58-92), ulaşma %100 |
| Fırtına | %20 (%8-42), ulaşma %25 | %55 (%34-74), ulaşma %80 | %90 (%70-97), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %50 (%24-76) | %90 (%60-98) |
| 1 | %30 (%11-60) | %80 (%49-94) |
| 3 | %50 (%24-76) | %80 (%49-94) |
| 5 | %30 (%11-60) | %100 (%72-100) |
| 8 | %20 (%6-51) | %60 (%31-83) |

## 7. Zincir

Gerçek oyundaki gibi art arda run: kazanan build bir sonraki rakip olur, rakibin canı ve arena oyunun kuralıyla değişir. "karsilik" her run'da rakibi yenen iki silahtan birini seçer, "sabit" hep aynı silahla oynar. Parantez içi o nesildeki rakibin ortalama canıdır.

| Bot / silah seçimi | Zincir x run | Varılan nesil (ort.) | Rakip nesline göre kazanma |
|---|---|---|---|
| iyi/karsilik | 4 x 10 | 5.5 | 0: %100 n=4 (2400) · 1: %100 n=4 (3240) · 2: %36 n=11 (4177) · 3: %60 n=5 (4846) · 4: %100 n=3 (4682) · 5: %60 n=5 (6519) · 6: %13 n=8 (5949) |
| iyi/sabit | 4 x 10 | 3 | 0: %100 n=4 (2400) · 1: %10 n=20 (3177) · 2: %67 n=3 (4374) · 3: %100 n=2 (5581) · 4: %22 n=9 (6979) · 5: %0 n=2 (5183) |
| orta/karsilik | 4 x 10 | 5.3 | 0: %100 n=4 (2400) · 1: %50 n=8 (3240) · 2: %67 n=6 (4113) · 3: %67 n=6 (4874) · 4: %27 n=11 (5824) · 5: %25 n=4 (6232) · 6: %100 n=1 (5670) |
| orta/sabit | 4 x 10 | 3 | 0: %40 n=10 (2400) · 1: %30 n=10 (2873) · 2: %22 n=9 (4161) · 3: %29 n=7 (5658) · 4: %25 n=4 (7097) |
