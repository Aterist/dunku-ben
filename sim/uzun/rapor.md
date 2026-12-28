# Denge raporu

Mod **uzun**, tohum **1**, **2040** run, oyun özeti `86c8da9779cc`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 8 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 200 | %45 (%38-52) | %48 | %95 | 15.3 |
| orta | 200 | %74 (%68-80) | %75 | %99 | 19.2 |
| iyi | 200 | %100 (%97-100) | %100 | %100 | 21.4 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %50 ▼ | %13 ▲ | %50 ▲ | %33 |
| Saçma | %25 ▲ | %38 | %25 ▲ | %38 ▼ | %75 ▼ | %40 |
| Testere | %38 ▲ | %50 ▼ | %63 | %75 ▲ | %75 ▼ | %60 |
| Dalga | %0 ▼ | %75 ▲ | %63 ▼ | %25 | %50 ▲ | %43 |
| Mayın | %25 ▼ | %63 ▲ | %63 ▲ | %50 ▼ | %50 | %50 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %38 | %38 ▼ | %25 ▼ | %38 ▲ | %63 ▲ | %40 |
| Saçma | %75 ▲ | %88 | %100 ▲ | %100 ▼ | %100 ▼ | %93 |
| Testere | %100 ▲ | %75 ▼ | %88 | %100 ▲ | %88 ▼ | %90 |
| Dalga | %13 ▼ | %100 ▲ | %88 ▼ | %75 | %100 ▲ | %75 |
| Mayın | %63 ▼ | %75 ▲ | %75 ▲ | %75 ▼ | %75 | %73 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %100 | %100 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %100 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %100 ▼ | %100 ▼ | %100 |
| Testere | %100 ▲ | %100 ▼ | %100 | %88 ▲ | %100 ▼ | %98 |
| Dalga | %100 ▼ | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 |
| Mayın | %100 ▼ | %100 ▲ | %100 ▲ | %100 ▼ | %100 | %100 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %50 (%31-69) | %38 (%21-57) | 13 |
| Çivi > Mayın | %71 (%51-85) | %63 (%43-79) | 8 |
| Saçma > Testere | %75 (%55-88) | %75 (%55-88) | 0 |
| Saçma > Çivi | %67 (%47-82) | %63 (%43-79) | 4 |
| Testere > Çivi | %79 (%60-91) | %58 (%39-76) | 21 |
| Testere > Dalga | %88 (%69-96) | %83 (%64-93) | 4 |
| Dalga > Saçma | %92 (%74-98) | %79 (%60-91) | 13 |
| Dalga > Mayın | %83 (%64-93) | %75 (%55-88) | 8 |
| Mayın > Testere | %79 (%60-91) | %88 (%69-96) | -8 |
| Mayın > Saçma | %79 (%60-91) | %92 (%74-98) | -12 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %48 (%37-58) | %35 (%22-50) | %48 (%37-58) |
| orta | %83 (%73-89) | %73 (%57-84) | %66 (%55-76) |
| iyi | %99 (%93-100) | %100 (%91-100) | %100 (%95-100) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %57 (%49-66) | %60 | %58 (%49-67) |
| Saçma | %78 (%69-84) | %78 | %77 (%68-83) |
| Testere | %83 (%75-88) | %83 | %76 (%67-83) |
| Dalga | %73 (%64-80) | %76 | %72 (%63-79) |
| Mayın | %74 (%66-81) | %74 | %82 (%74-88) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 8 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 200 | %38 (%32-45) | %66 | %58 | 18.3 |
| iyi | 200 | %65 (%58-71) | %97 | %67 | 21.1 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %25 ▼ | %50 ▲ | %63 ▲ | %28 |
| Saçma | %0 ▲ | %50 | %88 ▲ | %0 ▼ | %38 ▼ | %35 |
| Testere | %75 ▲ | %63 ▼ | %38 | %50 ▲ | %25 ▼ | %50 |
| Dalga | %0 ▼ | %75 ▲ | %25 ▼ | %0 | %63 ▲ | %33 |
| Mayın | %0 ▼ | %75 ▲ | %100 ▲ | %13 ▼ | %38 | %45 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %25 | %38 ▼ | %88 ▼ | %100 ▲ | %100 ▲ | %70 |
| Saçma | %38 ▲ | %100 | %100 ▲ | %88 ▼ | %63 ▼ | %78 |
| Testere | %100 ▲ | %38 ▼ | %0 | %88 ▲ | %63 ▼ | %57 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %25 | %100 ▲ | %45 |
| Mayın | %0 ▼ | %100 ▲ | %100 ▲ | %88 ▼ | %88 | %75 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %75 (%51-90) | %0 (%0-19) | 75 |
| Çivi > Mayın | %81 (%57-93) | %0 (%0-19) | 81 |
| Saçma > Testere | %94 (%72-99) | %50 (%28-72) | 44 |
| Saçma > Çivi | %19 (%7-43) | %19 (%7-43) | 0 |
| Testere > Çivi | %88 (%64-97) | %56 (%33-77) | 31 |
| Testere > Dalga | %69 (%44-86) | %13 (%3-36) | 56 |
| Dalga > Saçma | %88 (%64-97) | %44 (%23-67) | 44 |
| Dalga > Mayın | %81 (%57-93) | %50 (%28-72) | 31 |
| Mayın > Testere | %100 (%81-100) | %44 (%23-67) | 56 |
| Mayın > Saçma | %88 (%64-97) | %50 (%28-72) | 38 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %64 (%53-73) | %25 (%14-40) | %19 (%12-29) |
| iyi | %93 (%85-97) | %48 (%33-63) | %46 (%36-57) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %49 (%38-60) | %64 | %24 (%16-34) |
| Saçma | %56 (%45-67) | %86 | %64 (%53-73) |
| Testere | %54 (%43-64) | %88 | %56 (%45-67) |
| Dalga | %39 (%29-50) | %88 | %50 (%39-61) |
| Mayın | %60 (%49-70) | %81 | %64 (%53-73) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %65 (%43-82). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 20 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Patlama | %80 (%58-92) | +15 | 2.2 | %78 (472) | %52 (528) |
| Çoğalma | %75 (%53-89) | +10 | 2.25 | %75 (563) | %51 (437) |
| Gölge Sürüsü | %75 (%53-89) | +10 | 2.5 | - (0) | %64 (1000) |
| Zehir | %75 (%53-89) | +10 | 1.9 | %72 (529) | %55 (471) |
| Ayna | %70 (%48-85) | +5 | 1.95 | - (0) | %64 (1000) |
| Son Nefes | %70 (%48-85) | +5 | 2.4 | %59 (218) | %66 (782) |
| Diken | %70 (%48-85) | +5 | 1.95 | %65 (211) | %64 (789) |
| Sekme | %70 (%48-85) | +5 | 2 | %67 (315) | %63 (685) |
| Vampir | %70 (%48-85) | +5 | 2.25 | %60 (197) | %65 (803) |
| Kumar | %65 (%43-82) | 0 | 2.3 | %54 (265) | %68 (735) |
| Salgın | %65 (%43-82) | 0 | 1.1 | %87 (293) | %55 (707) |
| Zincir | %65 (%43-82) | 0 | 1.95 | %73 (583) | %53 (417) |
| Siper | %60 (%39-78) | -5 | 2.5 | %38 (195) | %71 (805) |
| Girdap | %55 (%34-74) | -10 | 1.8 | %61 (321) | %66 (679) |
| Ateş İzi | %55 (%34-74) | -10 | 2.45 | %53 (243) | %68 (757) |
| Kalkan | %55 (%34-74) | -10 | 2.6 | %63 (321) | %65 (679) |
| Buz | %50 (%30-70) | -15 | 2.2 | %55 (271) | %68 (729) |
| İkiz | %50 (%30-70) | -15 | 2.1 | %69 (505) | %59 (495) |
| Kırılma | %50 (%30-70) | -15 | 1.2 | %39 (62) | %66 (938) |
| Hırs | %45 (%26-66) | -20 | 2.15 | %53 (273) | %69 (727) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 99 | 6 | 5 | 0 | 0 | 26 | 44 | 27 | 6 | 7 | Tükürücü 36, Dev 26, Fitilli 19 |
| orta | 104 | 15 | 57 | 0 | 0 | 7 | 40 | 43 | 20 | 66 | Dev 45, Tükürücü 33, Rakibin mermisi 20 |
| iyi | 7 | 0 | 64 | 0 | 0 | 0 | 1 | 6 | 0 | 64 | Rakibin mermisi 21, Rakibin zehri 13, Rakibin bıçağı 11 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %35 (%18-57), ulaşma %35 | %85 (%64-95), ulaşma %90 | %100 (%84-100), ulaşma %100 |
| Sütunlar | %35 (%18-57), ulaşma %35 | %50 (%30-70), ulaşma %70 | %100 (%84-100), ulaşma %100 |
| Bataklık | %25 (%11-47), ulaşma %35 | %45 (%26-66), ulaşma %60 | %100 (%84-100), ulaşma %100 |
| Fırtına | %15 (%5-36), ulaşma %20 | %65 (%43-82), ulaşma %85 | %95 (%76-99), ulaşma %100 |
| Gece | %35 (%18-57), ulaşma %35 | %85 (%64-95), ulaşma %90 | %100 (%84-100), ulaşma %100 |
| Geçitler | %25 (%11-47), ulaşma %35 | %70 (%48-85), ulaşma %75 | %95 (%76-99), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %60 (%31-83) | %100 (%72-100) |
| 1 | %50 (%24-76) | %90 (%60-98) |
| 3 | %40 (%17-69) | %100 (%72-100) |
| 5 | %50 (%24-76) | %100 (%72-100) |
| 8 | %40 (%17-69) | %100 (%72-100) |

## 7. Zincir

Gerçek oyundaki gibi art arda run: kazanan build bir sonraki rakip olur, rakibin canı ve arena oyunun kuralıyla değişir. "karsilik" her run'da rakibi yenen iki silahtan birini seçer, "sabit" hep aynı silahla oynar. Parantez içi o nesildeki rakibin ortalama canıdır.

| Bot / silah seçimi | Zincir x run | Varılan nesil (ort.) | Rakip nesline göre kazanma |
|---|---|---|---|
| iyi/karsilik | 4 x 10 | 8 | 0: %100 n=4 (2400) · 1: %100 n=4 (3240) · 2: %100 n=4 (4374) · 3: %100 n=4 (5468) · 4: %100 n=4 (5396) · 5: %100 n=4 (7285) · 6: %67 n=6 (9769) · 7: %25 n=8 (10385) · 8: %100 n=1 (11607) · 9: %100 n=1 (15669) |
| iyi/sabit | 4 x 10 | 4 | 0: %100 n=4 (2400) · 1: %80 n=5 (3240) · 2: %27 n=11 (4374) · 3: %22 n=9 (5905) · 4: %33 n=6 (6205) · 5: %100 n=1 (7848) · 6: %0 n=4 (10595) |
| orta/karsilik | 4 x 10 | 5.5 | 0: %100 n=4 (2400) · 1: %100 n=4 (3240) · 2: %36 n=11 (4374) · 3: %40 n=10 (5148) · 4: %100 n=3 (4791) · 5: %40 n=5 (6367) · 6: %33 n=3 (6368) |
| orta/sabit | 4 x 10 | 3 | 0: %50 n=8 (2400) · 1: %57 n=7 (2691) · 2: %15 n=13 (4175) · 3: %17 n=12 (5905) |
