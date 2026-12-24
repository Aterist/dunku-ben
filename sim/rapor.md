# Denge raporu

Mod **kisa**, tohum **1**, **406** run, oyun özeti `d7eaa39be9e0`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %12 (%6-24) | %18 | %67 | 10.9 |
| orta | 50 | %46 (%33-60) | %50 | %92 | 15.6 |
| iyi | 50 | %98 (%90-100) | %100 | %98 | 19 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %0 ▼ | %0 ▲ | %0 ▲ | %10 |
| Saçma | %0 ▲ | %0 | %0 ▲ | %0 ▼ | %0 ▼ | %0 |
| Testere | %0 ▲ | %50 ▼ | %0 | %50 ▲ | %50 ▼ | %30 |
| Dalga | %0 ▼ | %0 ▲ | %0 ▼ | %50 | %0 ▲ | %10 |
| Mayın | %0 ▼ | %0 ▲ | %50 ▲ | %0 ▼ | %0 | %10 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %0 ▼ | %0 ▲ | %0 ▲ | %10 |
| Saçma | %50 ▲ | %100 | %0 ▲ | %100 ▼ | %50 ▼ | %60 |
| Testere | %100 ▲ | %50 ▼ | %100 | %50 ▲ | %50 ▼ | %70 |
| Dalga | %0 ▼ | %100 ▲ | %50 ▼ | %50 | %50 ▲ | %50 |
| Mayın | %0 ▼ | %50 ▲ | %50 ▲ | %50 ▼ | %50 | %40 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %100 | %100 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %100 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %100 ▼ | %100 ▼ | %100 |
| Testere | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 ▼ | %100 |
| Dalga | %50 ▼ | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %90 |
| Mayın | %100 ▼ | %100 ▲ | %100 ▲ | %100 ▼ | %100 | %100 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %33 (%10-70) | %17 (%3-56) | 17 |
| Çivi > Mayın | %33 (%10-70) | %33 (%10-70) | 0 |
| Saçma > Testere | %33 (%10-70) | %67 (%30-90) | -33 |
| Saçma > Çivi | %50 (%19-81) | %67 (%30-90) | -17 |
| Testere > Çivi | %67 (%30-90) | %33 (%10-70) | 33 |
| Testere > Dalga | %67 (%30-90) | %50 (%19-81) | 17 |
| Dalga > Saçma | %67 (%30-90) | %67 (%30-90) | 0 |
| Dalga > Mayın | %50 (%19-81) | %50 (%19-81) | 0 |
| Mayın > Testere | %67 (%30-90) | %67 (%30-90) | 0 |
| Mayın > Saçma | %50 (%19-81) | %50 (%19-81) | 0 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %10 (%3-30) | %10 (%2-40) | %15 (%5-36) |
| orta | %45 (%26-66) | %60 (%31-83) | %40 (%22-61) |
| iyi | %100 (%84-100) | %100 (%72-100) | %95 (%76-99) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %40 (%25-58) | %43 | %40 (%25-58) |
| Saçma | %53 (%36-70) | %53 | %63 (%46-78) |
| Testere | %67 (%49-81) | %67 | %50 (%33-67) |
| Dalga | %50 (%33-67) | %63 | %57 (%39-73) |
| Mayın | %50 (%33-67) | %53 | %50 (%33-67) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %6 (%2-16) | %34 | %18 | 13.3 |
| iyi | 50 | %18 (%10-31) | %70 | %26 | 16.6 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %0 ▲ | %0 ▲ | %0 |
| Saçma | %0 ▲ | %0 | %0 ▲ | %0 ▼ | %0 ▼ | %0 |
| Testere | %0 ▲ | %0 ▼ | %50 | %0 ▲ | %0 ▼ | %10 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %0 ▲ | %0 ▲ | %0 ▼ | %0 | %0 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %50 ▲ | %0 ▲ | %10 |
| Saçma | %0 ▲ | %50 | %100 ▲ | %0 ▼ | %0 ▼ | %30 |
| Testere | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %20 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %50 ▲ | %0 ▲ | %0 ▼ | %0 | %10 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %25 (%5-70) | %0 (%0-49) | 25 |
| Çivi > Mayın | %0 (%0-49) | %0 (%0-49) | 0 |
| Saçma > Testere | %50 (%15-85) | %0 (%0-49) | 50 |
| Saçma > Çivi | %0 (%0-49) | %0 (%0-49) | 0 |
| Testere > Çivi | %50 (%15-85) | %0 (%0-49) | 50 |
| Testere > Dalga | %0 (%0-49) | %0 (%0-49) | 0 |
| Dalga > Saçma | %100 (%51-100) | %0 (%0-49) | 100 |
| Dalga > Mayın | %0 (%0-49) | %0 (%0-49) | 0 |
| Mayın > Testere | %0 (%0-49) | %0 (%0-49) | 0 |
| Mayın > Saçma | %25 (%5-70) | %0 (%0-49) | 25 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %10 (%3-30) | %10 (%2-40) | %0 (%0-16) |
| iyi | %40 (%22-61) | %10 (%2-40) | %0 (%0-16) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %5 (%1-24) | %35 | %10 (%3-30) |
| Saçma | %15 (%5-36) | %50 | %30 (%15-52) |
| Testere | %15 (%5-36) | %70 | %15 (%5-36) |
| Dalga | %20 (%8-42) | %65 | %5 (%1-24) |
| Mayın | %5 (%1-24) | %40 | %0 (%0-16) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %0 (%0-49). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Salgın | %75 (%30-95) | +75 | 2.25 | %60 (58) | %29 (192) |
| Çoğalma | %50 (%15-85) | +50 | 3 | %44 (142) | %25 (108) |
| Zehir | %50 (%15-85) | +50 | 3 | %45 (124) | %27 (126) |
| Buz | %25 (%5-70) | +25 | 2.75 | %28 (68) | %39 (182) |
| Son Nefes | %25 (%5-70) | +25 | 2.5 | %26 (57) | %39 (193) |
| Diken | %25 (%5-70) | +25 | 2.25 | %38 (56) | %36 (194) |
| Hırs | %25 (%5-70) | +25 | 2.25 | %37 (60) | %36 (190) |
| Ateş İzi | %25 (%5-70) | +25 | 2.25 | %24 (45) | %39 (205) |
| Kalkan | %25 (%5-70) | +25 | 2.5 | %41 (86) | %34 (164) |
| Sekme | %25 (%5-70) | +25 | 1 | %34 (83) | %37 (167) |
| Girdap | %0 (%0-49) | 0 | 2 | %34 (77) | %37 (173) |
| İkiz | %0 (%0-49) | 0 | 1.25 | %40 (120) | %32 (130) |
| Kırılma | %0 (%0-49) | 0 | 1 | %23 (13) | %37 (237) |
| Kumar | %0 (%0-49) | 0 | 2 | %23 (65) | %41 (185) |
| Patlama | %0 (%0-49) | 0 | 2 | %51 (112) | %24 (138) |
| Siper | %0 (%0-49) | 0 | 2.75 | %20 (56) | %41 (194) |
| Vampir | %0 (%0-49) | 0 | 0.5 | %28 (47) | %38 (203) |
| Zincir | %0 (%0-49) | 0 | 2.25 | %49 (127) | %23 (123) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 38 | 3 | 3 | 0 | 0 | 17 | 15 | 7 | 2 | 3 | Tükürücü 13, Yürüyen 9, Fitilli 8 |
| orta | 39 | 19 | 16 | 0 | 0 | 2 | 37 | 14 | 5 | 16 | Tükürücü 20, Rakibin mermisi 13, Dev 8 |
| iyi | 6 | 9 | 27 | 0 | 0 | 0 | 12 | 2 | 1 | 27 | Rakibin zehri 12, Rakibin mermisi 10, Rakibin bıçağı 5 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %0 (%0-43), ulaşma %0 | %0 (%0-43), ulaşma %40 | %80 (%38-96), ulaşma %100 |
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
| 5 | %0 (%0-66) | %50 (%9-91) |
| 8 | %0 (%0-66) | %100 (%34-100) |
