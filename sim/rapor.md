# Denge raporu

Mod **kisa**, tohum **1**, **406** run, oyun özeti `955bbab6c883`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %8 (%3-19) | %10 | %80 | 10.5 |
| orta | 50 | %46 (%33-60) | %54 | %85 | 15.5 |
| iyi | 50 | %100 (%93-100) | %100 | %100 | 18.9 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %0 ▲ | %0 ▲ | %0 |
| Saçma | %0 ▲ | %100 | %0 ▲ | %0 ▼ | %0 ▼ | %20 |
| Testere | %0 ▲ | %0 ▼ | %0 | %0 ▲ | %50 ▼ | %10 |
| Dalga | %0 ▼ | %0 ▲ | %50 ▼ | %0 | %0 ▲ | %10 |
| Mayın | %0 ▼ | %0 ▲ | %0 ▲ | %0 ▼ | %0 | %0 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %0 ▼ | %0 ▲ | %50 ▲ | %20 |
| Saçma | %100 ▲ | %0 | %50 ▲ | %50 ▼ | %0 ▼ | %40 |
| Testere | %50 ▲ | %50 ▼ | %50 | %100 ▲ | %50 ▼ | %60 |
| Dalga | %50 ▼ | %100 ▲ | %50 ▼ | %50 | %100 ▲ | %70 |
| Mayın | %0 ▼ | %100 ▲ | %50 ▲ | %50 ▼ | %0 | %40 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %100 | %100 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %100 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %100 ▼ | %100 ▼ | %100 |
| Testere | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 ▼ | %100 |
| Dalga | %100 ▼ | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 |
| Mayın | %100 ▼ | %100 ▲ | %100 ▲ | %100 ▼ | %100 | %100 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %33 (%10-70) | %50 (%19-81) | -17 |
| Çivi > Mayın | %50 (%19-81) | %33 (%10-70) | 17 |
| Saçma > Testere | %50 (%19-81) | %50 (%19-81) | 0 |
| Saçma > Çivi | %67 (%30-90) | %50 (%19-81) | 17 |
| Testere > Çivi | %50 (%19-81) | %33 (%10-70) | 17 |
| Testere > Dalga | %67 (%30-90) | %67 (%30-90) | 0 |
| Dalga > Saçma | %67 (%30-90) | %50 (%19-81) | 17 |
| Dalga > Mayın | %67 (%30-90) | %50 (%19-81) | 17 |
| Mayın > Testere | %50 (%19-81) | %67 (%30-90) | -17 |
| Mayın > Saçma | %67 (%30-90) | %33 (%10-70) | 33 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %0 (%0-16) | %20 (%6-51) | %10 (%3-30) |
| orta | %70 (%48-85) | %20 (%6-51) | %35 (%18-57) |
| iyi | %100 (%84-100) | %100 (%72-100) | %100 (%84-100) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %40 (%25-58) | %40 | %47 (%30-64) |
| Saçma | %53 (%36-70) | %60 | %60 (%42-75) |
| Testere | %57 (%39-73) | %57 | %50 (%33-67) |
| Dalga | %60 (%42-75) | %67 | %50 (%33-67) |
| Mayın | %47 (%30-64) | %50 | %50 (%33-67) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %4 (%1-13) | %32 | %13 | 13 |
| iyi | 50 | %20 (%11-33) | %70 | %29 | 16.6 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %50 ▲ | %0 ▲ | %10 |
| Saçma | %0 ▲ | %0 | %0 ▲ | %0 ▼ | %0 ▼ | %0 |
| Testere | %0 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %0 |
| Dalga | %0 ▼ | %50 ▲ | %0 ▼ | %0 | %0 ▲ | %10 |
| Mayın | %0 ▼ | %0 ▲ | %0 ▲ | %0 ▼ | %0 | %0 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %50 ▲ | %0 ▲ | %10 |
| Saçma | %0 ▲ | %50 | %100 ▲ | %0 ▼ | %0 ▼ | %30 |
| Testere | %50 ▲ | %50 ▼ | %0 | %0 ▲ | %0 ▼ | %20 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %50 ▲ | %30 |
| Mayın | %0 ▼ | %0 ▲ | %50 ▲ | %0 ▼ | %0 | %10 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %50 (%15-85) | %0 (%0-49) | 50 |
| Çivi > Mayın | %0 (%0-49) | %0 (%0-49) | 0 |
| Saçma > Testere | %50 (%15-85) | %25 (%5-70) | 25 |
| Saçma > Çivi | %0 (%0-49) | %0 (%0-49) | 0 |
| Testere > Çivi | %25 (%5-70) | %0 (%0-49) | 25 |
| Testere > Dalga | %0 (%0-49) | %0 (%0-49) | 0 |
| Dalga > Saçma | %75 (%30-95) | %0 (%0-49) | 75 |
| Dalga > Mayın | %25 (%5-70) | %0 (%0-49) | 25 |
| Mayın > Testere | %25 (%5-70) | %0 (%0-49) | 25 |
| Mayın > Saçma | %0 (%0-49) | %0 (%0-49) | 0 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %10 (%3-30) | %0 (%0-28) | %0 (%0-16) |
| iyi | %40 (%22-61) | %10 (%2-40) | %5 (%1-24) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %10 (%3-30) | %40 | %5 (%1-24) |
| Saçma | %15 (%5-36) | %55 | %25 (%11-47) |
| Testere | %10 (%3-30) | %40 | %15 (%5-36) |
| Dalga | %20 (%8-42) | %70 | %10 (%3-30) |
| Mayın | %5 (%1-24) | %50 | %5 (%1-24) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %50 (%15-85). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Son Nefes | %75 (%30-95) | +25 | 2 | %26 (57) | %38 (193) |
| Çoğalma | %75 (%30-95) | +25 | 1.5 | %52 (129) | %18 (121) |
| Diken | %75 (%30-95) | +25 | 2 | %20 (40) | %39 (210) |
| Ateş İzi | %75 (%30-95) | +25 | 2.25 | %21 (56) | %40 (194) |
| Patlama | %75 (%30-95) | +25 | 3 | %52 (119) | %21 (131) |
| Girdap | %50 (%15-85) | 0 | 3 | %32 (96) | %38 (154) |
| Hırs | %50 (%15-85) | 0 | 1.5 | %26 (72) | %39 (178) |
| İkiz | %50 (%15-85) | 0 | 2 | %41 (118) | %31 (132) |
| Kalkan | %50 (%15-85) | 0 | 1.5 | %45 (92) | %30 (158) |
| Kırılma | %50 (%15-85) | 0 | 0.75 | %6 (17) | %38 (233) |
| Kumar | %50 (%15-85) | 0 | 2.25 | %31 (51) | %37 (199) |
| Salgın | %50 (%15-85) | 0 | 1.5 | %60 (53) | %29 (197) |
| Sekme | %50 (%15-85) | 0 | 3 | %33 (55) | %36 (195) |
| Vampir | %50 (%15-85) | 0 | 2.25 | %31 (51) | %37 (199) |
| Zehir | %50 (%15-85) | 0 | 2 | %41 (135) | %29 (115) |
| Zincir | %50 (%15-85) | 0 | 2.25 | %47 (137) | %21 (113) |
| Buz | %25 (%5-70) | -25 | 2.25 | %29 (65) | %38 (185) |
| Siper | %25 (%5-70) | -25 | 2.25 | %16 (51) | %41 (199) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 41 | 4 | 1 | 0 | 0 | 16 | 19 | 6 | 4 | 1 | Tükürücü 22, Fitilli 6, Yürüyen 6 |
| orta | 41 | 16 | 18 | 0 | 0 | 7 | 35 | 12 | 3 | 18 | Tükürücü 25, Rakibin mermisi 13, Rakibin zehri 10 |
| iyi | 7 | 8 | 25 | 0 | 0 | 0 | 9 | 6 | 0 | 25 | Rakibin mermisi 13, Rakibin zehri 6, Rakibin bıçağı 4 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %20 (%4-62), ulaşma %20 | %40 (%12-77), ulaşma %60 | %100 (%57-100), ulaşma %100 |
| Sütunlar | %0 (%0-43), ulaşma %0 | %60 (%23-88), ulaşma %60 | %100 (%57-100), ulaşma %100 |
| Bataklık | %0 (%0-43), ulaşma %20 | %40 (%12-77), ulaşma %60 | %80 (%38-96), ulaşma %100 |
| Fırtına | %0 (%0-43), ulaşma %0 | %20 (%4-62), ulaşma %60 | %100 (%57-100), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %50 (%9-91) | %100 (%34-100) |
| 1 | %50 (%9-91) | %100 (%34-100) |
| 3 | %50 (%9-91) | %100 (%34-100) |
| 5 | %50 (%9-91) | %50 (%9-91) |
| 8 | %0 (%0-66) | %50 (%9-91) |
