# Denge raporu

Mod **kisa**, tohum **1**, **444** run, oyun özeti `ae4d81430e90`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %34 (%22-48) | %36 | %94 | 12.9 |
| orta | 50 | %66 (%52-78) | %68 | %97 | 17.2 |
| iyi | 50 | %98 (%90-100) | %100 | %98 | 19.4 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %50 ▼ | %0 ▲ | %0 ▲ | %10 |
| Saçma | %50 ▲ | %50 | %0 ▲ | %50 ▼ | %0 ▼ | %30 |
| Testere | %50 ▲ | %50 ▼ | %50 | %50 ▲ | %50 ▼ | %50 |
| Dalga | %0 ▼ | %50 ▲ | %100 ▼ | %50 | %50 ▲ | %50 |
| Mayın | %0 ▼ | %0 ▲ | %100 ▲ | %0 ▼ | %50 | %30 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %0 ▼ | %50 ▲ | %50 ▲ | %30 |
| Saçma | %100 ▲ | %100 | %50 ▲ | %100 ▼ | %100 ▼ | %90 |
| Testere | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 ▼ | %100 |
| Dalga | %100 ▼ | %100 ▲ | %50 ▼ | %50 | %100 ▲ | %80 |
| Mayın | %0 ▼ | %100 ▲ | %50 ▲ | %0 ▼ | %0 | %30 |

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
| Çivi > Dalga | %50 (%19-81) | %67 (%30-90) | -17 |
| Çivi > Mayın | %50 (%19-81) | %17 (%3-56) | 33 |
| Saçma > Testere | %50 (%19-81) | %83 (%44-97) | -33 |
| Saçma > Çivi | %83 (%44-97) | %50 (%19-81) | 33 |
| Testere > Çivi | %83 (%44-97) | %50 (%19-81) | 33 |
| Testere > Dalga | %83 (%44-97) | %83 (%44-97) | 0 |
| Dalga > Saçma | %83 (%44-97) | %83 (%44-97) | 0 |
| Dalga > Mayın | %83 (%44-97) | %33 (%10-70) | 50 |
| Mayın > Testere | %83 (%44-97) | %83 (%44-97) | 0 |
| Mayın > Saçma | %67 (%30-90) | %67 (%30-90) | 0 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %35 (%18-57) | %40 (%17-69) | %30 (%15-52) |
| orta | %80 (%58-92) | %50 (%24-76) | %60 (%39-78) |
| iyi | %100 (%84-100) | %100 (%72-100) | %95 (%76-99) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %47 (%30-64) | %47 | %57 (%39-73) |
| Saçma | %73 (%56-86) | %73 | %73 (%56-86) |
| Testere | %83 (%66-93) | %83 | %70 (%52-83) |
| Dalga | %77 (%59-88) | %83 | %63 (%46-78) |
| Mayın | %50 (%33-67) | %53 | %67 (%49-81) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %16 (%8-29) | %54 | %30 | 15 |
| iyi | 50 | %42 (%29-56) | %90 | %47 | 18.5 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %50 ▲ | %0 ▲ | %10 |
| Saçma | %0 ▲ | %0 | %0 ▲ | %0 ▼ | %0 ▼ | %0 |
| Testere | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %50 ▼ | %30 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %50 ▲ | %50 ▲ | %0 ▼ | %0 | %20 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %100 ▼ | %0 ▲ | %100 ▲ | %40 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %50 ▼ | %0 ▼ | %70 |
| Testere | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %20 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %50 ▲ | %30 |
| Mayın | %0 ▼ | %100 ▲ | %100 ▲ | %0 ▼ | %50 | %50 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %25 (%5-70) | %0 (%0-49) | 25 |
| Çivi > Mayın | %50 (%15-85) | %0 (%0-49) | 50 |
| Saçma > Testere | %50 (%15-85) | %0 (%0-49) | 50 |
| Saçma > Çivi | %50 (%15-85) | %0 (%0-49) | 50 |
| Testere > Çivi | %100 (%51-100) | %50 (%15-85) | 50 |
| Testere > Dalga | %0 (%0-49) | %0 (%0-49) | 0 |
| Dalga > Saçma | %100 (%51-100) | %25 (%5-70) | 75 |
| Dalga > Mayın | %25 (%5-70) | %0 (%0-49) | 25 |
| Mayın > Testere | %75 (%30-95) | %25 (%5-70) | 50 |
| Mayın > Saçma | %75 (%30-95) | %0 (%0-49) | 75 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %35 (%18-57) | %0 (%0-28) | %5 (%1-24) |
| iyi | %75 (%53-89) | %30 (%11-60) | %15 (%5-36) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %25 (%11-47) | %60 | %30 (%15-52) |
| Saçma | %35 (%18-57) | %70 | %45 (%26-66) |
| Testere | %25 (%11-47) | %90 | %35 (%18-57) |
| Dalga | %25 (%11-47) | %75 | %10 (%3-30) |
| Mayın | %35 (%18-57) | %65 | %25 (%11-47) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %50 (%15-85). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Gölge Sürüsü | %100 (%51-100) | +50 | 3 | - (0) | %51 (250) |
| Ayna | %75 (%30-95) | +25 | 2.25 | - (0) | %51 (250) |
| Son Nefes | %75 (%30-95) | +25 | 2.75 | %52 (56) | %51 (194) |
| Diken | %75 (%30-95) | +25 | 3 | %51 (63) | %51 (187) |
| İkiz | %75 (%30-95) | +25 | 1.5 | %54 (118) | %48 (132) |
| Patlama | %75 (%30-95) | +25 | 3 | %66 (104) | %40 (146) |
| Vampir | %75 (%30-95) | +25 | 1.5 | %47 (49) | %52 (201) |
| Çoğalma | %50 (%15-85) | 0 | 3 | %60 (134) | %41 (116) |
| Girdap | %50 (%15-85) | 0 | 1.25 | %53 (86) | %50 (164) |
| Hırs | %50 (%15-85) | 0 | 1.5 | %51 (74) | %51 (176) |
| Ateş İzi | %50 (%15-85) | 0 | 2.25 | %42 (50) | %54 (200) |
| Siper | %50 (%15-85) | 0 | 3 | %28 (58) | %58 (192) |
| Salgın | %50 (%15-85) | 0 | 2.25 | %71 (59) | %45 (191) |
| Sekme | %50 (%15-85) | 0 | 1 | %45 (78) | %54 (172) |
| Zincir | %50 (%15-85) | 0 | 2.5 | %63 (131) | %39 (119) |
| Buz | %25 (%5-70) | -25 | 2.75 | %45 (76) | %54 (174) |
| Kırılma | %25 (%5-70) | -25 | 1.5 | %40 (10) | %52 (240) |
| Kumar | %25 (%5-70) | -25 | 3 | %47 (57) | %52 (193) |
| Zehir | %25 (%5-70) | -25 | 3 | %62 (132) | %39 (118) |
| Kalkan | %0 (%0-49) | -50 | 3 | %48 (90) | %53 (160) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 31 | 1 | 1 | 0 | 0 | 11 | 13 | 6 | 2 | 1 | Tükürücü 17, Fitilli 5, Dev 4 |
| orta | 27 | 12 | 20 | 0 | 0 | 2 | 24 | 8 | 5 | 20 | Tükürücü 17, Rakibin zehri 9, Yürüyen 8 |
| iyi | 3 | 2 | 25 | 0 | 0 | 0 | 3 | 1 | 1 | 25 | Rakibin zehri 13, Rakibin mermisi 9, Rakibin birikintisi 3 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %20 (%4-62), ulaşma %20 | %60 (%23-88), ulaşma %80 | %80 (%38-96), ulaşma %100 |
| Sütunlar | %20 (%4-62), ulaşma %20 | %20 (%4-62), ulaşma %60 | %100 (%57-100), ulaşma %100 |
| Bataklık | %20 (%4-62), ulaşma %40 | %60 (%23-88), ulaşma %60 | %80 (%38-96), ulaşma %80 |
| Fırtına | %80 (%38-96), ulaşma %80 | %60 (%23-88), ulaşma %80 | %100 (%57-100), ulaşma %100 |
| Gece | %20 (%4-62), ulaşma %20 | %60 (%23-88), ulaşma %80 | %80 (%38-96), ulaşma %100 |
| Geçitler | %20 (%4-62), ulaşma %20 | %40 (%12-77), ulaşma %60 | %80 (%38-96), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %50 (%9-91) | %100 (%34-100) |
| 1 | %0 (%0-66) | %100 (%34-100) |
| 3 | %50 (%9-91) | %100 (%34-100) |
| 5 | %50 (%9-91) | %100 (%34-100) |
| 8 | %0 (%0-66) | %50 (%9-91) |
