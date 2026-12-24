# Denge raporu

Mod **kisa**, tohum **1**, **406** run, oyun özeti `75d0e076b7cd`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %14 (%7-26) | %20 | %70 | 11.1 |
| orta | 50 | %50 (%37-63) | %54 | %93 | 15.8 |
| iyi | 50 | %96 (%87-99) | %100 | %96 | 19 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %0 ▼ | %0 ▲ | %0 ▲ | %10 |
| Saçma | %0 ▲ | %0 | %0 ▲ | %0 ▼ | %0 ▼ | %0 |
| Testere | %0 ▲ | %50 ▼ | %0 | %50 ▲ | %50 ▼ | %30 |
| Dalga | %0 ▼ | %50 ▲ | %0 ▼ | %50 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %0 ▲ | %50 ▲ | %0 ▼ | %0 | %10 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %50 ▼ | %0 ▲ | %0 ▲ | %20 |
| Saçma | %50 ▲ | %100 | %0 ▲ | %100 ▼ | %50 ▼ | %60 |
| Testere | %100 ▲ | %50 ▼ | %100 | %50 ▲ | %50 ▼ | %70 |
| Dalga | %0 ▼ | %100 ▲ | %50 ▼ | %50 | %100 ▲ | %60 |
| Mayın | %0 ▼ | %50 ▲ | %50 ▲ | %50 ▼ | %50 | %40 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %100 | %100 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %100 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %100 ▼ | %100 ▼ | %100 |
| Testere | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 ▼ | %100 |
| Dalga | %0 ▼ | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %80 |
| Mayın | %100 ▼ | %100 ▲ | %100 ▲ | %100 ▼ | %100 | %100 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %33 (%10-70) | %0 (%0-39) | 33 |
| Çivi > Mayın | %33 (%10-70) | %33 (%10-70) | 0 |
| Saçma > Testere | %33 (%10-70) | %67 (%30-90) | -33 |
| Saçma > Çivi | %50 (%19-81) | %67 (%30-90) | -17 |
| Testere > Çivi | %67 (%30-90) | %50 (%19-81) | 17 |
| Testere > Dalga | %67 (%30-90) | %50 (%19-81) | 17 |
| Dalga > Saçma | %83 (%44-97) | %67 (%30-90) | 17 |
| Dalga > Mayın | %67 (%30-90) | %50 (%19-81) | 17 |
| Mayın > Testere | %67 (%30-90) | %67 (%30-90) | 0 |
| Mayın > Saçma | %50 (%19-81) | %50 (%19-81) | 0 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %15 (%5-36) | %10 (%2-40) | %15 (%5-36) |
| orta | %50 (%30-70) | %60 (%31-83) | %45 (%26-66) |
| iyi | %100 (%84-100) | %100 (%72-100) | %90 (%70-97) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %43 (%27-61) | %47 | %37 (%22-54) |
| Saçma | %53 (%36-70) | %53 | %67 (%49-81) |
| Testere | %67 (%49-81) | %67 | %53 (%36-70) |
| Dalga | %53 (%36-70) | %70 | %57 (%39-73) |
| Mayın | %50 (%33-67) | %53 | %53 (%36-70) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %4 (%1-13) | %34 | %12 | 13.3 |
| iyi | 50 | %20 (%11-33) | %72 | %28 | 16.7 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %0 ▲ | %0 ▲ | %0 |
| Saçma | %0 ▲ | %0 | %0 ▲ | %0 ▼ | %0 ▼ | %0 |
| Testere | %0 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %0 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %0 ▲ | %0 ▲ | %0 ▼ | %0 | %0 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %50 ▲ | %0 ▲ | %10 |
| Saçma | %0 ▲ | %50 | %100 ▲ | %0 ▼ | %0 ▼ | %30 |
| Testere | %100 ▲ | %50 ▼ | %0 | %0 ▲ | %0 ▼ | %30 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %50 ▲ | %0 ▲ | %0 ▼ | %0 | %10 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %25 (%5-70) | %0 (%0-49) | 25 |
| Çivi > Mayın | %0 (%0-49) | %0 (%0-49) | 0 |
| Saçma > Testere | %50 (%15-85) | %25 (%5-70) | 25 |
| Saçma > Çivi | %0 (%0-49) | %0 (%0-49) | 0 |
| Testere > Çivi | %50 (%15-85) | %0 (%0-49) | 50 |
| Testere > Dalga | %0 (%0-49) | %0 (%0-49) | 0 |
| Dalga > Saçma | %100 (%51-100) | %0 (%0-49) | 100 |
| Dalga > Mayın | %0 (%0-49) | %0 (%0-49) | 0 |
| Mayın > Testere | %0 (%0-49) | %0 (%0-49) | 0 |
| Mayın > Saçma | %25 (%5-70) | %0 (%0-49) | 25 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %10 (%3-30) | %0 (%0-28) | %0 (%0-16) |
| iyi | %40 (%22-61) | %10 (%2-40) | %5 (%1-24) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %5 (%1-24) | %40 | %10 (%3-30) |
| Saçma | %15 (%5-36) | %50 | %35 (%18-57) |
| Testere | %15 (%5-36) | %70 | %10 (%3-30) |
| Dalga | %20 (%8-42) | %65 | %5 (%1-24) |
| Mayın | %5 (%1-24) | %40 | %0 (%0-16) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %0 (%0-49). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Çoğalma | %50 (%15-85) | +50 | 3 | %45 (143) | %26 (107) |
| Salgın | %50 (%15-85) | +50 | 2.25 | %61 (62) | %29 (188) |
| Zehir | %50 (%15-85) | +50 | 3 | %45 (128) | %29 (122) |
| Buz | %25 (%5-70) | +25 | 2.75 | %29 (68) | %40 (182) |
| Son Nefes | %25 (%5-70) | +25 | 2.75 | %30 (56) | %39 (194) |
| Diken | %25 (%5-70) | +25 | 2.25 | %35 (60) | %37 (190) |
| Hırs | %25 (%5-70) | +25 | 2.25 | %36 (58) | %37 (192) |
| Ateş İzi | %25 (%5-70) | +25 | 2.25 | %26 (47) | %39 (203) |
| Kalkan | %25 (%5-70) | +25 | 3 | %45 (83) | %33 (167) |
| Sekme | %25 (%5-70) | +25 | 0.75 | %37 (81) | %37 (169) |
| Girdap | %0 (%0-49) | 0 | 2 | %32 (77) | %39 (173) |
| İkiz | %0 (%0-49) | 0 | 1 | %42 (120) | %32 (130) |
| Kırılma | %0 (%0-49) | 0 | 1 | %21 (14) | %38 (236) |
| Kumar | %0 (%0-49) | 0 | 2 | %26 (61) | %40 (189) |
| Patlama | %0 (%0-49) | 0 | 2 | %51 (108) | %26 (142) |
| Siper | %0 (%0-49) | 0 | 2.75 | %24 (55) | %41 (195) |
| Vampir | %0 (%0-49) | 0 | 0.5 | %28 (50) | %39 (200) |
| Zincir | %0 (%0-49) | 0 | 2.5 | %47 (126) | %27 (124) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 38 | 2 | 3 | 0 | 0 | 16 | 16 | 6 | 2 | 3 | Tükürücü 15, Fitilli 8, Yürüyen 8 |
| orta | 36 | 20 | 17 | 0 | 0 | 2 | 37 | 12 | 5 | 17 | Tükürücü 20, Rakibin mermisi 13, Dev 6 |
| iyi | 6 | 8 | 28 | 0 | 0 | 0 | 10 | 4 | 0 | 28 | Rakibin zehri 13, Rakibin mermisi 11, Rakibin bıçağı 6 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %0 (%0-43), ulaşma %0 | %0 (%0-43), ulaşma %40 | %60 (%23-88), ulaşma %100 |
| Sütunlar | %0 (%0-43), ulaşma %0 | %40 (%12-77), ulaşma %60 | %80 (%38-96), ulaşma %100 |
| Bataklık | %0 (%0-43), ulaşma %20 | %20 (%4-62), ulaşma %40 | %60 (%23-88), ulaşma %100 |
| Fırtına | %20 (%4-62), ulaşma %20 | %40 (%12-77), ulaşma %60 | %80 (%38-96), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %50 (%9-91) | %100 (%34-100) |
| 1 | %0 (%0-66) | %100 (%34-100) |
| 3 | %0 (%0-66) | %100 (%34-100) |
| 5 | %0 (%0-66) | %100 (%34-100) |
| 8 | %0 (%0-66) | %100 (%34-100) |
