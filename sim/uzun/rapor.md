# Denge raporu

Mod **uzun**, tohum **1**, **1880** run, oyun özeti `47d597f2b977`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 8 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 200 | %18 (%13-23) | %22 | %81 | 11.1 |
| orta | 200 | %44 (%37-51) | %50 | %89 | 15.1 |
| iyi | 200 | %96 (%92-98) | %99 | %97 | 18.9 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %0 ▲ | %25 ▲ | %5 |
| Saçma | %0 ▲ | %25 | %25 ▲ | %25 ▼ | %0 ▼ | %15 |
| Testere | %25 ▲ | %50 ▼ | %50 | %63 ▲ | %0 ▼ | %38 |
| Dalga | %0 ▼ | %13 ▲ | %13 ▼ | %25 | %13 ▲ | %13 |
| Mayın | %0 ▼ | %25 ▲ | %25 ▲ | %38 ▼ | %0 | %18 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %38 ▼ | %38 ▼ | %13 ▲ | %0 ▲ | %18 |
| Saçma | %88 ▲ | %25 | %38 ▲ | %88 ▼ | %38 ▼ | %55 |
| Testere | %63 ▲ | %50 ▼ | %63 | %50 ▲ | %63 ▼ | %57 |
| Dalga | %0 ▼ | %75 ▲ | %75 ▼ | %100 | %63 ▲ | %63 |
| Mayın | %13 ▼ | %50 ▲ | %25 ▲ | %25 ▼ | %25 | %28 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %100 | %100 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %100 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %100 ▼ | %100 ▼ | %100 |
| Testere | %88 ▲ | %100 ▼ | %100 | %100 ▲ | %88 ▼ | %95 |
| Dalga | %63 ▼ | %100 ▲ | %88 ▼ | %100 | %100 ▲ | %90 |
| Mayın | %75 ▼ | %100 ▲ | %100 ▲ | %100 ▼ | %88 | %93 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %38 (%21-57) | %21 (%9-40) | 17 |
| Çivi > Mayın | %42 (%24-61) | %29 (%15-49) | 13 |
| Saçma > Testere | %54 (%35-72) | %67 (%47-82) | -12 |
| Saçma > Çivi | %63 (%43-79) | %46 (%28-65) | 17 |
| Testere > Çivi | %58 (%39-76) | %46 (%28-65) | 13 |
| Testere > Dalga | %71 (%51-85) | %58 (%39-76) | 13 |
| Dalga > Saçma | %63 (%43-79) | %71 (%51-85) | -8 |
| Dalga > Mayın | %58 (%39-76) | %54 (%35-72) | 4 |
| Mayın > Testere | %50 (%31-69) | %50 (%31-69) | 0 |
| Mayın > Saçma | %58 (%39-76) | %46 (%28-65) | 13 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %21 (%14-31) | %20 (%10-35) | %13 (%7-22) |
| orta | %46 (%36-57) | %43 (%29-58) | %43 (%32-53) |
| iyi | %99 (%93-100) | %98 (%87-100) | %91 (%83-96) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %41 (%32-50) | %41 | %41 (%32-50) |
| Saçma | %57 (%48-65) | %57 | %57 (%48-65) |
| Testere | %63 (%54-71) | %66 | %56 (%47-64) |
| Dalga | %55 (%46-64) | %68 | %62 (%53-70) |
| Mayın | %46 (%37-55) | %51 | %47 (%38-56) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 8 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 200 | %9 (%5-13) | %31 | %27 | 13 |
| iyi | 200 | %19 (%14-25) | %70 | %27 | 16.8 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %13 ▼ | %13 ▲ | %0 ▲ | %5 |
| Saçma | %0 ▲ | %13 | %38 ▲ | %0 ▼ | %0 ▼ | %10 |
| Testere | %50 ▲ | %25 ▼ | %0 | %13 ▲ | %0 ▼ | %18 |
| Dalga | %0 ▼ | %38 ▲ | %0 ▼ | %0 | %0 ▲ | %8 |
| Mayın | %0 ▼ | %13 ▲ | %0 ▲ | %0 ▼ | %0 | %3 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %25 ▼ | %63 ▲ | %0 ▲ | %18 |
| Saçma | %0 ▲ | %63 | %50 ▲ | %0 ▼ | %0 ▼ | %23 |
| Testere | %88 ▲ | %25 ▼ | %0 | %0 ▲ | %0 ▼ | %23 |
| Dalga | %0 ▼ | %88 ▲ | %0 ▼ | %0 | %0 ▲ | %18 |
| Mayın | %0 ▼ | %25 ▲ | %50 ▲ | %0 ▼ | %0 | %15 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %38 (%18-61) | %0 (%0-19) | 38 |
| Çivi > Mayın | %0 (%0-19) | %0 (%0-19) | 0 |
| Saçma > Testere | %44 (%23-67) | %25 (%10-49) | 19 |
| Saçma > Çivi | %0 (%0-19) | %0 (%0-19) | 0 |
| Testere > Çivi | %69 (%44-86) | %19 (%7-43) | 50 |
| Testere > Dalga | %6 (%1-28) | %0 (%0-19) | 6 |
| Dalga > Saçma | %63 (%39-82) | %0 (%0-19) | 63 |
| Dalga > Mayın | %0 (%0-19) | %0 (%0-19) | 0 |
| Mayın > Testere | %25 (%10-49) | %0 (%0-19) | 25 |
| Mayın > Saçma | %19 (%7-43) | %0 (%0-19) | 19 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %16 (%10-26) | %3 (%0-13) | %4 (%1-10) |
| iyi | %36 (%27-47) | %13 (%5-26) | %5 (%2-12) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %11 (%6-20) | %50 | %14 (%8-23) |
| Saçma | %16 (%10-26) | %49 | %29 (%20-39) |
| Testere | %20 (%13-30) | %55 | %18 (%11-27) |
| Dalga | %13 (%7-22) | %64 | %9 (%4-17) |
| Mayın | %9 (%4-17) | %35 | %0 (%0-5) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %25 (%11-47). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 20 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Zincir | %60 (%39-78) | +35 | 2.1 | %48 (536) | %24 (464) |
| Son Nefes | %55 (%34-74) | +30 | 2.3 | %36 (209) | %37 (791) |
| Patlama | %50 (%30-70) | +25 | 2.1 | %53 (427) | %25 (573) |
| Diken | %45 (%26-66) | +20 | 2.4 | %29 (180) | %39 (820) |
| Buz | %40 (%22-61) | +15 | 1.95 | %33 (290) | %39 (710) |
| Çoğalma | %35 (%18-57) | +10 | 2.6 | %49 (550) | %23 (450) |
| Vampir | %35 (%18-57) | +10 | 1.35 | %37 (187) | %37 (813) |
| Girdap | %30 (%15-52) | +5 | 2.05 | %34 (367) | %39 (633) |
| Hırs | %30 (%15-52) | +5 | 2.3 | %34 (231) | %38 (769) |
| Kalkan | %30 (%15-52) | +5 | 2.15 | %38 (364) | %36 (636) |
| Sekme | %30 (%15-52) | +5 | 2.3 | %33 (315) | %39 (685) |
| Kırılma | %25 (%11-47) | 0 | 1.25 | %21 (48) | %38 (952) |
| Salgın | %25 (%11-47) | 0 | 0.75 | %62 (233) | %29 (767) |
| Ateş İzi | %20 (%8-42) | -5 | 2.05 | %23 (176) | %40 (824) |
| Kumar | %20 (%8-42) | -5 | 2 | %27 (227) | %40 (773) |
| Siper | %20 (%8-42) | -5 | 1.5 | %15 (204) | %42 (796) |
| Zehir | %20 (%8-42) | -5 | 1.85 | %49 (514) | %24 (486) |
| İkiz | %10 (%3-30) | -15 | 1.7 | %42 (448) | %32 (552) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 147 | 10 | 8 | 0 | 1 | 62 | 59 | 30 | 5 | 8 | Tükürücü 58, Koşucu 27, Fitilli 23 |
| orta | 171 | 68 | 56 | 0 | 0 | 29 | 149 | 48 | 13 | 56 | Tükürücü 95, Rakibin mermisi 37, Rakibin zehri 32 |
| iyi | 31 | 32 | 108 | 0 | 0 | 0 | 42 | 10 | 11 | 108 | Rakibin zehri 62, Rakibin mermisi 39, Rakibin bıçağı 19 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %20 (%8-42), ulaşma %30 | %40 (%22-61), ulaşma %50 | %75 (%53-89), ulaşma %95 |
| Sütunlar | %0 (%0-16), ulaşma %0 | %45 (%26-66), ulaşma %60 | %75 (%53-89), ulaşma %95 |
| Bataklık | %10 (%3-30), ulaşma %25 | %35 (%18-57), ulaşma %55 | %75 (%53-89), ulaşma %100 |
| Fırtına | %0 (%0-16), ulaşma %0 | %25 (%11-47), ulaşma %40 | %80 (%58-92), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %30 (%11-60) | %100 (%72-100) |
| 1 | %40 (%17-69) | %90 (%60-98) |
| 3 | %30 (%11-60) | %100 (%72-100) |
| 5 | %40 (%17-69) | %80 (%49-94) |
| 8 | %30 (%11-60) | %50 (%24-76) |

## 7. Zincir

Gerçek oyundaki gibi art arda run: kazanan build bir sonraki rakip olur, rakibin canı ve arena oyunun kuralıyla değişir. "karsilik" her run'da rakibi yenen iki silahtan birini seçer, "sabit" hep aynı silahla oynar. Parantez içi o nesildeki rakibin ortalama canıdır.

| Bot / silah seçimi | Zincir x run | Varılan nesil (ort.) | Rakip nesline göre kazanma |
|---|---|---|---|
| iyi/karsilik | 4 x 10 | 5.3 | 0: %100 n=4 (2400) · 1: %80 n=5 (3240) · 2: %40 n=10 (4108) · 3: %50 n=8 (5442) · 4: %43 n=7 (5469) · 5: %40 n=5 (6262) · 6: %0 n=1 (6619) |
| iyi/sabit | 4 x 10 | 2 | 0: %100 n=4 (2400) · 1: %20 n=15 (3240) · 2: %6 n=18 (4374) · 3: %0 n=3 (5905) |
| orta/karsilik | 4 x 10 | 3 | 0: %100 n=4 (2400) · 1: %44 n=9 (3240) · 2: %20 n=15 (4374) · 3: %10 n=10 (5809) · 4: %0 n=2 (4694) |
| orta/sabit | 4 x 10 | 1.5 | 0: %20 n=20 (2400) · 1: %11 n=19 (3189) · 2: %0 n=1 (4374) |
