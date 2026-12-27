# Denge raporu

Mod **kisa**, tohum **1**, **444** run, oyun özeti `70a5818b8c6d`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %34 (%22-48) | %36 | %94 | 14.5 |
| orta | 50 | %76 (%63-86) | %76 | %100 | 19.1 |
| iyi | 50 | %100 (%93-100) | %100 | %100 | 21.5 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %50 ▼ | %0 ▲ | %50 ▲ | %30 |
| Saçma | %0 ▲ | %0 | %0 ▲ | %50 ▼ | %100 ▼ | %30 |
| Testere | %0 ▲ | %0 ▼ | %100 | %50 ▲ | %50 ▼ | %40 |
| Dalga | %0 ▼ | %50 ▲ | %0 ▼ | %0 | %50 ▲ | %20 |
| Mayın | %0 ▼ | %50 ▲ | %100 ▲ | %0 ▼ | %100 | %50 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %50 ▲ | %100 ▲ | %30 |
| Saçma | %50 ▲ | %50 | %100 ▲ | %100 ▼ | %100 ▼ | %80 |
| Testere | %50 ▲ | %100 ▼ | %50 | %100 ▲ | %100 ▼ | %80 |
| Dalga | %100 ▼ | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 |
| Mayın | %100 ▼ | %50 ▲ | %100 ▲ | %100 ▼ | %100 | %90 |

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
| Çivi > Dalga | %50 (%19-81) | %67 (%30-90) | -17 |
| Çivi > Mayın | %83 (%44-97) | %67 (%30-90) | 17 |
| Saçma > Testere | %67 (%30-90) | %67 (%30-90) | 0 |
| Saçma > Çivi | %50 (%19-81) | %50 (%19-81) | 0 |
| Testere > Çivi | %50 (%19-81) | %50 (%19-81) | 0 |
| Testere > Dalga | %83 (%44-97) | %67 (%30-90) | 17 |
| Dalga > Saçma | %83 (%44-97) | %83 (%44-97) | 0 |
| Dalga > Mayın | %83 (%44-97) | %67 (%30-90) | 17 |
| Mayın > Testere | %100 (%61-100) | %83 (%44-97) | 17 |
| Mayın > Saçma | %67 (%30-90) | %100 (%61-100) | -33 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %35 (%18-57) | %40 (%17-69) | %30 (%15-52) |
| orta | %80 (%58-92) | %60 (%31-83) | %80 (%58-92) |
| iyi | %100 (%84-100) | %100 (%72-100) | %100 (%84-100) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %53 (%36-70) | %53 | %53 (%36-70) |
| Saçma | %70 (%52-83) | %70 | %63 (%46-78) |
| Testere | %73 (%56-86) | %73 | %73 (%56-86) |
| Dalga | %73 (%56-86) | %77 | %70 (%52-83) |
| Mayın | %80 (%63-90) | %80 | %90 (%74-97) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %24 (%14-37) | %62 | %39 | 18.1 |
| iyi | 50 | %62 (%48-74) | %92 | %67 | 20.7 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %50 ▼ | %50 ▲ | %50 ▲ | %30 |
| Saçma | %0 ▲ | %0 | %100 ▲ | %0 ▼ | %0 ▼ | %20 |
| Testere | %0 ▲ | %50 ▼ | %0 | %0 ▲ | %0 ▼ | %10 |
| Dalga | %0 ▼ | %50 ▲ | %0 ▼ | %0 | %50 ▲ | %20 |
| Mayın | %0 ▼ | %50 ▲ | %100 ▲ | %0 ▼ | %50 | %40 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %60 |
| Saçma | %50 ▲ | %100 | %100 ▲ | %100 ▼ | %0 ▼ | %70 |
| Testere | %100 ▲ | %100 ▼ | %0 | %50 ▲ | %50 ▼ | %60 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %100 ▲ | %40 |
| Mayın | %0 ▼ | %100 ▲ | %100 ▲ | %100 ▼ | %100 | %80 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %75 (%30-95) | %0 (%0-49) | 75 |
| Çivi > Mayın | %75 (%30-95) | %0 (%0-49) | 75 |
| Saçma > Testere | %100 (%51-100) | %75 (%30-95) | 25 |
| Saçma > Çivi | %25 (%5-70) | %0 (%0-49) | 25 |
| Testere > Çivi | %50 (%15-85) | %75 (%30-95) | -25 |
| Testere > Dalga | %25 (%5-70) | %0 (%0-49) | 25 |
| Dalga > Saçma | %75 (%30-95) | %50 (%15-85) | 25 |
| Dalga > Mayın | %75 (%30-95) | %50 (%15-85) | 25 |
| Mayın > Testere | %100 (%51-100) | %25 (%5-70) | 75 |
| Mayın > Saçma | %75 (%30-95) | %0 (%0-49) | 75 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %45 (%26-66) | %10 (%2-40) | %10 (%3-30) |
| iyi | %90 (%70-97) | %40 (%17-69) | %45 (%26-66) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %45 (%26-66) | %60 | %15 (%5-36) |
| Saçma | %45 (%26-66) | %90 | %55 (%34-74) |
| Testere | %35 (%18-57) | %70 | %55 (%34-74) |
| Dalga | %30 (%15-52) | %85 | %40 (%22-61) |
| Mayın | %60 (%39-78) | %80 | %50 (%30-70) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %75 (%30-95). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Ayna | %100 (%51-100) | +25 | 2.25 | - (0) | %59 (250) |
| Diken | %100 (%51-100) | +25 | 2.25 | %55 (56) | %60 (194) |
| Salgın | %100 (%51-100) | +25 | 1.5 | %88 (66) | %49 (184) |
| Buz | %75 (%30-95) | 0 | 2.25 | %54 (80) | %62 (170) |
| Son Nefes | %75 (%30-95) | 0 | 3 | %46 (57) | %63 (193) |
| Girdap | %75 (%30-95) | 0 | 2.25 | %57 (77) | %60 (173) |
| Ateş İzi | %75 (%30-95) | 0 | 2.25 | %45 (64) | %64 (186) |
| Kalkan | %75 (%30-95) | 0 | 2.25 | %60 (70) | %59 (180) |
| Kumar | %75 (%30-95) | 0 | 2.25 | %46 (68) | %64 (182) |
| Patlama | %75 (%30-95) | 0 | 3 | %70 (123) | %49 (127) |
| Siper | %75 (%30-95) | 0 | 3 | %38 (52) | %65 (198) |
| Sekme | %75 (%30-95) | 0 | 1.5 | %62 (78) | %58 (172) |
| Vampir | %75 (%30-95) | 0 | 2.25 | %55 (49) | %60 (201) |
| Zehir | %75 (%30-95) | 0 | 1.5 | %70 (127) | %48 (123) |
| Zincir | %75 (%30-95) | 0 | 1.5 | %67 (139) | %50 (111) |
| Çoğalma | %50 (%15-85) | -25 | 1.5 | %71 (146) | %42 (104) |
| Kırılma | %50 (%15-85) | -25 | 1.5 | %25 (12) | %61 (238) |
| Gölge Sürüsü | %50 (%15-85) | -25 | 3 | - (0) | %59 (250) |
| Hırs | %25 (%5-70) | -50 | 2.75 | %41 (70) | %66 (180) |
| İkiz | %25 (%5-70) | -50 | 1.5 | %69 (124) | %50 (126) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 30 | 2 | 1 | 0 | 0 | 4 | 14 | 12 | 2 | 1 | Fitilli 8, Tükürücü 8, Dev 7 |
| orta | 29 | 2 | 19 | 0 | 0 | 1 | 11 | 11 | 8 | 19 | Dev 12, Tükürücü 8, Rakibin dalgası 7 |
| iyi | 4 | 0 | 15 | 0 | 0 | 0 | 0 | 4 | 0 | 15 | Rakibin mermisi 5, Rakibin zehri 4, Dev 3 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %40 (%12-77), ulaşma %60 | %100 (%57-100), ulaşma %100 | %100 (%57-100), ulaşma %100 |
| Sütunlar | %40 (%12-77), ulaşma %40 | %40 (%12-77), ulaşma %60 | %100 (%57-100), ulaşma %100 |
| Bataklık | %60 (%23-88), ulaşma %60 | %60 (%23-88), ulaşma %60 | %100 (%57-100), ulaşma %100 |
| Fırtına | %0 (%0-43), ulaşma %0 | %80 (%38-96), ulaşma %100 | %100 (%57-100), ulaşma %100 |
| Gece | %40 (%12-77), ulaşma %60 | %100 (%57-100), ulaşma %100 | %100 (%57-100), ulaşma %100 |
| Geçitler | %40 (%12-77), ulaşma %60 | %60 (%23-88), ulaşma %80 | %100 (%57-100), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %50 (%9-91) | %100 (%34-100) |
| 1 | %50 (%9-91) | %100 (%34-100) |
| 3 | %0 (%0-66) | %100 (%34-100) |
| 5 | %50 (%9-91) | %100 (%34-100) |
| 8 | %50 (%9-91) | %100 (%34-100) |
