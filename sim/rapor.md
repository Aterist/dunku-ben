# Denge raporu

Mod **kisa**, tohum **1**, **406** run, oyun özeti `9ef452c7e5e9`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %14 (%7-26) | %18 | %78 | 11.1 |
| orta | 50 | %44 (%31-58) | %52 | %85 | 15.6 |
| iyi | 50 | %98 (%90-100) | %100 | %98 | 19 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %0 ▼ | %0 ▲ | %50 ▲ | %20 |
| Saçma | %0 ▲ | %0 | %0 ▲ | %0 ▼ | %0 ▼ | %0 |
| Testere | %0 ▲ | %50 ▼ | %0 | %50 ▲ | %0 ▼ | %20 |
| Dalga | %0 ▼ | %50 ▲ | %0 ▼ | %50 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %0 ▲ | %50 ▲ | %0 ▼ | %0 | %10 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %50 ▼ | %0 ▲ | %50 ▲ | %30 |
| Saçma | %50 ▲ | %50 | %0 ▲ | %50 ▼ | %0 ▼ | %30 |
| Testere | %100 ▲ | %50 ▼ | %50 | %100 ▲ | %50 ▼ | %70 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %50 | %100 ▲ | %50 |
| Mayın | %0 ▼ | %50 ▲ | %50 ▲ | %100 ▼ | %0 | %40 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %100 | %100 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %100 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %100 ▼ | %100 ▼ | %100 |
| Testere | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 ▼ | %100 |
| Dalga | %100 ▼ | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 |
| Mayın | %50 ▼ | %100 ▲ | %100 ▲ | %100 ▼ | %100 | %90 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %33 (%10-70) | %33 (%10-70) | 0 |
| Çivi > Mayın | %67 (%30-90) | %17 (%3-56) | 50 |
| Saçma > Testere | %33 (%10-70) | %67 (%30-90) | -33 |
| Saçma > Çivi | %50 (%19-81) | %67 (%30-90) | -17 |
| Testere > Çivi | %67 (%30-90) | %50 (%19-81) | 17 |
| Testere > Dalga | %83 (%44-97) | %33 (%10-70) | 50 |
| Dalga > Saçma | %83 (%44-97) | %50 (%19-81) | 33 |
| Dalga > Mayın | %67 (%30-90) | %67 (%30-90) | 0 |
| Mayın > Testere | %67 (%30-90) | %50 (%19-81) | 17 |
| Mayın > Saçma | %50 (%19-81) | %33 (%10-70) | 17 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %20 (%8-42) | %10 (%2-40) | %10 (%3-30) |
| orta | %60 (%39-78) | %30 (%11-60) | %35 (%18-57) |
| iyi | %100 (%84-100) | %100 (%72-100) | %95 (%76-99) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %50 (%33-67) | %50 | %40 (%25-58) |
| Saçma | %43 (%27-61) | %47 | %63 (%46-78) |
| Testere | %63 (%46-78) | %63 | %47 (%30-64) |
| Dalga | %57 (%39-73) | %70 | %60 (%42-75) |
| Mayın | %47 (%30-64) | %53 | %50 (%33-67) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %6 (%2-16) | %40 | %15 | 13.9 |
| iyi | 50 | %24 (%14-37) | %78 | %31 | 17.2 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %0 ▲ | %0 ▲ | %0 |
| Saçma | %0 ▲ | %0 | %0 ▲ | %0 ▼ | %0 ▼ | %0 |
| Testere | %0 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %0 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %0 ▲ | %50 ▲ | %0 ▼ | %0 | %10 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %0 ▼ | %50 ▲ | %50 ▲ | %30 |
| Saçma | %0 ▲ | %50 | %100 ▲ | %0 ▼ | %50 ▼ | %40 |
| Testere | %50 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %10 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %50 | %0 ▲ | %30 |
| Mayın | %0 ▼ | %50 ▲ | %0 ▲ | %0 ▼ | %0 | %10 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %25 (%5-70) | %0 (%0-49) | 25 |
| Çivi > Mayın | %25 (%5-70) | %0 (%0-49) | 25 |
| Saçma > Testere | %50 (%15-85) | %0 (%0-49) | 50 |
| Saçma > Çivi | %0 (%0-49) | %25 (%5-70) | -25 |
| Testere > Çivi | %25 (%5-70) | %0 (%0-49) | 25 |
| Testere > Dalga | %0 (%0-49) | %0 (%0-49) | 0 |
| Dalga > Saçma | %100 (%51-100) | %0 (%0-49) | 100 |
| Dalga > Mayın | %0 (%0-49) | %0 (%0-49) | 0 |
| Mayın > Testere | %25 (%5-70) | %0 (%0-49) | 25 |
| Mayın > Saçma | %25 (%5-70) | %25 (%5-70) | 0 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %15 (%5-36) | %0 (%0-28) | %0 (%0-16) |
| iyi | %40 (%22-61) | %20 (%6-51) | %10 (%3-30) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %15 (%5-36) | %50 | %5 (%1-24) |
| Saçma | %20 (%8-42) | %55 | %35 (%18-57) |
| Testere | %5 (%1-24) | %70 | %15 (%5-36) |
| Dalga | %25 (%11-47) | %65 | %10 (%3-30) |
| Mayın | %10 (%3-30) | %55 | %10 (%3-30) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %0 (%0-49). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Hırs | %50 (%15-85) | +50 | 2.25 | %29 (59) | %40 (191) |
| Salgın | %50 (%15-85) | +50 | 2.25 | %63 (64) | %28 (186) |
| Son Nefes | %25 (%5-70) | +25 | 2.75 | %30 (57) | %39 (193) |
| Çoğalma | %25 (%5-70) | +25 | 2.75 | %46 (143) | %25 (107) |
| Diken | %25 (%5-70) | +25 | 2.25 | %31 (61) | %39 (189) |
| Ateş İzi | %25 (%5-70) | +25 | 2.25 | %23 (43) | %40 (207) |
| Kalkan | %25 (%5-70) | +25 | 3 | %44 (89) | %34 (161) |
| Kumar | %25 (%5-70) | +25 | 2 | %21 (63) | %43 (187) |
| Siper | %25 (%5-70) | +25 | 2.75 | %21 (57) | %42 (193) |
| Sekme | %25 (%5-70) | +25 | 0.75 | %41 (75) | %35 (175) |
| Zehir | %25 (%5-70) | +25 | 3 | %49 (131) | %24 (119) |
| Buz | %0 (%0-49) | 0 | 2.75 | %32 (69) | %39 (181) |
| Girdap | %0 (%0-49) | 0 | 2 | %33 (79) | %39 (171) |
| İkiz | %0 (%0-49) | 0 | 1 | %42 (116) | %33 (134) |
| Kırılma | %0 (%0-49) | 0 | 1 | %17 (12) | %38 (238) |
| Patlama | %0 (%0-49) | 0 | 2 | %52 (103) | %27 (147) |
| Vampir | %0 (%0-49) | 0 | 0.75 | %31 (49) | %39 (201) |
| Zincir | %0 (%0-49) | 0 | 2.5 | %48 (129) | %26 (121) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 40 | 1 | 2 | 0 | 0 | 16 | 12 | 9 | 4 | 2 | Tükürücü 15, Dev 8, Yürüyen 8 |
| orta | 40 | 14 | 21 | 0 | 0 | 2 | 30 | 18 | 4 | 21 | Tükürücü 25, Rakibin mermisi 12, Rakibin zehri 8 |
| iyi | 5 | 6 | 28 | 0 | 0 | 0 | 9 | 2 | 0 | 28 | Rakibin zehri 15, Rakibin mermisi 7, Rakibin dalgası 4 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %0 (%0-43), ulaşma %0 | %20 (%4-62), ulaşma %60 | %80 (%38-96), ulaşma %100 |
| Sütunlar | %20 (%4-62), ulaşma %40 | %0 (%0-43), ulaşma %40 | %100 (%57-100), ulaşma %100 |
| Bataklık | %0 (%0-43), ulaşma %20 | %40 (%12-77), ulaşma %60 | %60 (%23-88), ulaşma %100 |
| Fırtına | %20 (%4-62), ulaşma %20 | %40 (%12-77), ulaşma %60 | %100 (%57-100), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %0 (%0-66) | %100 (%34-100) |
| 1 | %0 (%0-66) | %100 (%34-100) |
| 3 | %0 (%0-66) | %100 (%34-100) |
| 5 | %0 (%0-66) | %100 (%34-100) |
| 8 | %0 (%0-66) | %100 (%34-100) |
