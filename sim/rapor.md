# Denge raporu

Mod **kisa**, tohum **1**, **406** run, oyun özeti `83612bd28fa1`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %14 (%7-26) | %20 | %70 | 10.8 |
| orta | 50 | %44 (%31-58) | %50 | %88 | 15.1 |
| iyi | 50 | %96 (%87-99) | %100 | %96 | 18.9 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %0 ▲ | %0 ▲ | %0 |
| Saçma | %0 ▲ | %0 | %0 ▲ | %0 ▼ | %0 ▼ | %0 |
| Testere | %0 ▲ | %50 ▼ | %50 | %100 ▲ | %0 ▼ | %40 |
| Dalga | %0 ▼ | %0 ▲ | %0 ▼ | %0 | %0 ▲ | %0 |
| Mayın | %0 ▼ | %50 ▲ | %50 ▲ | %50 ▼ | %0 | %30 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %100 ▼ | %100 ▼ | %50 ▲ | %0 ▲ | %50 |
| Saçma | %50 ▲ | %50 | %0 ▲ | %50 ▼ | %50 ▼ | %40 |
| Testere | %100 ▲ | %50 ▼ | %50 | %50 ▲ | %0 ▼ | %50 |
| Dalga | %0 ▼ | %100 ▲ | %100 ▼ | %100 | %50 ▲ | %70 |
| Mayın | %0 ▼ | %50 ▲ | %0 ▲ | %0 ▼ | %0 | %10 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %100 | %100 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %100 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %100 ▼ | %100 ▼ | %100 |
| Testere | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 ▼ | %100 |
| Dalga | %50 ▼ | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %90 |
| Mayın | %50 ▼ | %100 ▲ | %100 ▲ | %100 ▼ | %100 | %90 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %50 (%19-81) | %17 (%3-56) | 33 |
| Çivi > Mayın | %33 (%10-70) | %17 (%3-56) | 17 |
| Saçma > Testere | %33 (%10-70) | %67 (%30-90) | -33 |
| Saçma > Çivi | %50 (%19-81) | %67 (%30-90) | -17 |
| Testere > Çivi | %67 (%30-90) | %67 (%30-90) | 0 |
| Testere > Dalga | %83 (%44-97) | %67 (%30-90) | 17 |
| Dalga > Saçma | %67 (%30-90) | %50 (%19-81) | 17 |
| Dalga > Mayın | %50 (%19-81) | %50 (%19-81) | 0 |
| Mayın > Testere | %50 (%19-81) | %33 (%10-70) | 17 |
| Mayın > Saçma | %67 (%30-90) | %50 (%19-81) | 17 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %20 (%8-42) | %10 (%2-40) | %10 (%3-30) |
| orta | %45 (%26-66) | %40 (%17-69) | %45 (%26-66) |
| iyi | %100 (%84-100) | %100 (%72-100) | %90 (%70-97) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %50 (%33-67) | %50 | %37 (%22-54) |
| Saçma | %47 (%30-64) | %47 | %63 (%46-78) |
| Testere | %63 (%46-78) | %70 | %57 (%39-73) |
| Dalga | %53 (%36-70) | %67 | %60 (%42-75) |
| Mayın | %43 (%27-61) | %50 | %40 (%25-58) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %10 (%4-21) | %26 | %38 | 12.8 |
| iyi | 50 | %14 (%7-26) | %70 | %20 | 16.8 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %50 ▼ | %0 ▲ | %0 ▲ | %10 |
| Saçma | %0 ▲ | %0 | %100 ▲ | %0 ▼ | %0 ▼ | %20 |
| Testere | %50 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %10 |
| Dalga | %0 ▼ | %50 ▲ | %0 ▼ | %0 | %0 ▲ | %10 |
| Mayın | %0 ▼ | %0 ▲ | %0 ▲ | %0 ▼ | %0 | %0 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %50 ▲ | %0 ▲ | %10 |
| Saçma | %0 ▲ | %50 | %50 ▲ | %0 ▼ | %0 ▼ | %20 |
| Testere | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %20 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %0 ▲ | %0 ▲ | %0 ▼ | %0 | %0 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %25 (%5-70) | %0 (%0-49) | 25 |
| Çivi > Mayın | %0 (%0-49) | %0 (%0-49) | 0 |
| Saçma > Testere | %75 (%30-95) | %0 (%0-49) | 75 |
| Saçma > Çivi | %0 (%0-49) | %0 (%0-49) | 0 |
| Testere > Çivi | %75 (%30-95) | %25 (%5-70) | 50 |
| Testere > Dalga | %0 (%0-49) | %0 (%0-49) | 0 |
| Dalga > Saçma | %75 (%30-95) | %0 (%0-49) | 75 |
| Dalga > Mayın | %0 (%0-49) | %0 (%0-49) | 0 |
| Mayın > Testere | %0 (%0-49) | %0 (%0-49) | 0 |
| Mayın > Saçma | %0 (%0-49) | %0 (%0-49) | 0 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %20 (%8-42) | %0 (%0-28) | %5 (%1-24) |
| iyi | %30 (%15-52) | %10 (%2-40) | %0 (%0-16) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %10 (%3-30) | %55 | %15 (%5-36) |
| Saçma | %20 (%8-42) | %50 | %20 (%8-42) |
| Testere | %15 (%5-36) | %40 | %20 (%8-42) |
| Dalga | %15 (%5-36) | %60 | %5 (%1-24) |
| Mayın | %0 (%0-16) | %35 | %0 (%0-16) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %75 (%30-95). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Zincir | %100 (%51-100) | +25 | 1.5 | %40 (142) | %30 (108) |
| Buz | %75 (%30-95) | 0 | 0.75 | %31 (72) | %38 (178) |
| Son Nefes | %75 (%30-95) | 0 | 3 | %33 (49) | %36 (201) |
| Kırılma | %75 (%30-95) | 0 | 0.75 | %12 (17) | %37 (233) |
| Patlama | %75 (%30-95) | 0 | 2.25 | %52 (106) | %24 (144) |
| Sekme | %75 (%30-95) | 0 | 2.25 | %30 (73) | %38 (177) |
| Vampir | %75 (%30-95) | 0 | 0.75 | %37 (43) | %35 (207) |
| Zehir | %75 (%30-95) | 0 | 2.25 | %45 (128) | %25 (122) |
| Çoğalma | %50 (%15-85) | -25 | 2.25 | %46 (142) | %21 (108) |
| Diken | %50 (%15-85) | -25 | 2.25 | %26 (46) | %38 (204) |
| Hırs | %50 (%15-85) | -25 | 2.25 | %44 (61) | %33 (189) |
| Ateş İzi | %50 (%15-85) | -25 | 2.75 | %23 (40) | %38 (210) |
| Kalkan | %50 (%15-85) | -25 | 2 | %44 (93) | %31 (157) |
| Kumar | %50 (%15-85) | -25 | 1.5 | %36 (53) | %36 (197) |
| Salgın | %50 (%15-85) | -25 | 0.75 | %60 (50) | %30 (200) |
| Girdap | %25 (%5-70) | -50 | 1.5 | %30 (88) | %39 (162) |
| İkiz | %25 (%5-70) | -50 | 2.25 | %41 (119) | %31 (131) |
| Siper | %25 (%5-70) | -50 | 2.75 | %16 (44) | %40 (206) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 38 | 2 | 3 | 0 | 0 | 21 | 9 | 8 | 2 | 3 | Tükürücü 17, Fitilli 7, Dev 6 |
| orta | 45 | 17 | 11 | 0 | 0 | 6 | 39 | 15 | 2 | 11 | Tükürücü 26, Rakibin mermisi 9, Fitilli 8 |
| iyi | 7 | 8 | 30 | 0 | 0 | 0 | 10 | 3 | 2 | 30 | Rakibin zehri 14, Rakibin mermisi 12, Rakibin bıçağı 5 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %20 (%4-62), ulaşma %40 | %60 (%23-88), ulaşma %60 | %60 (%23-88), ulaşma %80 |
| Sütunlar | %0 (%0-43), ulaşma %0 | %60 (%23-88), ulaşma %80 | %80 (%38-96), ulaşma %100 |
| Bataklık | %0 (%0-43), ulaşma %0 | %40 (%12-77), ulaşma %60 | %80 (%38-96), ulaşma %100 |
| Fırtına | %0 (%0-43), ulaşma %0 | %20 (%4-62), ulaşma %20 | %100 (%57-100), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %0 (%0-66) | %100 (%34-100) |
| 1 | %0 (%0-66) | %50 (%9-91) |
| 3 | %50 (%9-91) | %100 (%34-100) |
| 5 | %50 (%9-91) | %100 (%34-100) |
| 8 | %0 (%0-66) | %100 (%34-100) |
