# Denge raporu

Mod **kisa**, tohum **1**, **444** run, oyun özeti `0b918f74a454`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %38 (%26-52) | %38 | %100 | 14.8 |
| orta | 50 | %72 (%58-83) | %72 | %100 | 18.8 |
| iyi | 50 | %100 (%93-100) | %100 | %100 | 21.5 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %50 ▼ | %0 ▲ | %50 ▲ | %30 |
| Saçma | %0 ▲ | %50 | %0 ▲ | %100 ▼ | %100 ▼ | %50 |
| Testere | %0 ▲ | %0 ▼ | %100 | %50 ▲ | %50 ▼ | %40 |
| Dalga | %0 ▼ | %50 ▲ | %0 ▼ | %0 | %50 ▲ | %20 |
| Mayın | %0 ▼ | %50 ▲ | %100 ▲ | %0 ▼ | %100 | %50 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %50 ▲ | %100 ▲ | %30 |
| Saçma | %50 ▲ | %50 | %100 ▲ | %100 ▼ | %100 ▼ | %80 |
| Testere | %100 ▲ | %100 ▼ | %50 | %100 ▲ | %50 ▼ | %80 |
| Dalga | %0 ▼ | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %80 |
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
| Çivi > Dalga | %50 (%19-81) | %33 (%10-70) | 17 |
| Çivi > Mayın | %83 (%44-97) | %67 (%30-90) | 17 |
| Saçma > Testere | %67 (%30-90) | %67 (%30-90) | 0 |
| Saçma > Çivi | %50 (%19-81) | %50 (%19-81) | 0 |
| Testere > Çivi | %67 (%30-90) | %50 (%19-81) | 17 |
| Testere > Dalga | %83 (%44-97) | %67 (%30-90) | 17 |
| Dalga > Saçma | %83 (%44-97) | %100 (%61-100) | -17 |
| Dalga > Mayın | %83 (%44-97) | %67 (%30-90) | 17 |
| Mayın > Testere | %100 (%61-100) | %67 (%30-90) | 33 |
| Mayın > Saçma | %67 (%30-90) | %100 (%61-100) | -33 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %35 (%18-57) | %50 (%24-76) | %35 (%18-57) |
| orta | %85 (%64-95) | %60 (%31-83) | %65 (%43-82) |
| iyi | %100 (%84-100) | %100 (%72-100) | %100 (%84-100) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %53 (%36-70) | %53 | %50 (%33-67) |
| Saçma | %77 (%59-88) | %77 | %67 (%49-81) |
| Testere | %73 (%56-86) | %73 | %73 (%56-86) |
| Dalga | %67 (%49-81) | %67 | %73 (%56-86) |
| Mayın | %80 (%63-90) | %80 | %87 (%70-95) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %30 (%19-44) | %64 | %47 | 18.5 |
| iyi | 50 | %62 (%48-74) | %92 | %67 | 20.8 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %50 ▼ | %50 ▲ | %50 ▲ | %30 |
| Saçma | %0 ▲ | %0 | %100 ▲ | %0 ▼ | %0 ▼ | %20 |
| Testere | %50 ▲ | %50 ▼ | %50 | %0 ▲ | %0 ▼ | %30 |
| Dalga | %0 ▼ | %50 ▲ | %50 ▼ | %0 | %50 ▲ | %30 |
| Mayın | %0 ▼ | %50 ▲ | %100 ▲ | %0 ▼ | %50 | %40 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %50 | %0 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %70 |
| Saçma | %50 ▲ | %100 | %100 ▲ | %100 ▼ | %0 ▼ | %70 |
| Testere | %100 ▲ | %50 ▼ | %0 | %50 ▲ | %50 ▼ | %50 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %100 ▲ | %40 |
| Mayın | %0 ▼ | %100 ▲ | %100 ▲ | %100 ▼ | %100 | %80 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %75 (%30-95) | %0 (%0-49) | 75 |
| Çivi > Mayın | %75 (%30-95) | %0 (%0-49) | 75 |
| Saçma > Testere | %100 (%51-100) | %50 (%15-85) | 50 |
| Saçma > Çivi | %25 (%5-70) | %0 (%0-49) | 25 |
| Testere > Çivi | %75 (%30-95) | %75 (%30-95) | 0 |
| Testere > Dalga | %25 (%5-70) | %25 (%5-70) | 0 |
| Dalga > Saçma | %75 (%30-95) | %50 (%15-85) | 25 |
| Dalga > Mayın | %75 (%30-95) | %50 (%15-85) | 25 |
| Mayın > Testere | %100 (%51-100) | %25 (%5-70) | 75 |
| Mayın > Saçma | %75 (%30-95) | %0 (%0-49) | 75 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %50 (%30-70) | %20 (%6-51) | %15 (%5-36) |
| iyi | %90 (%70-97) | %50 (%24-76) | %40 (%22-61) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %50 (%30-70) | %60 | %25 (%11-47) |
| Saçma | %45 (%26-66) | %90 | %50 (%30-70) |
| Testere | %40 (%22-61) | %70 | %65 (%43-82) |
| Dalga | %35 (%18-57) | %90 | %40 (%22-61) |
| Mayın | %60 (%39-78) | %80 | %50 (%30-70) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %75 (%30-95). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Ayna | %100 (%51-100) | +25 | 2.25 | - (0) | %60 (250) |
| Diken | %100 (%51-100) | +25 | 2.25 | %57 (53) | %61 (197) |
| Salgın | %100 (%51-100) | +25 | 1.5 | %89 (70) | %49 (180) |
| Vampir | %100 (%51-100) | +25 | 2.25 | %55 (47) | %62 (203) |
| Buz | %75 (%30-95) | 0 | 2.25 | %51 (80) | %65 (170) |
| Son Nefes | %75 (%30-95) | 0 | 3 | %49 (55) | %64 (195) |
| Girdap | %75 (%30-95) | 0 | 2.25 | %57 (83) | %62 (167) |
| Ateş İzi | %75 (%30-95) | 0 | 2.25 | %52 (62) | %63 (188) |
| Kalkan | %75 (%30-95) | 0 | 2.25 | %55 (71) | %63 (179) |
| Kumar | %75 (%30-95) | 0 | 2.25 | %47 (68) | %65 (182) |
| Patlama | %75 (%30-95) | 0 | 3 | %71 (123) | %50 (127) |
| Siper | %75 (%30-95) | 0 | 3 | %38 (52) | %66 (198) |
| Sekme | %75 (%30-95) | 0 | 1.5 | %61 (80) | %60 (170) |
| Zehir | %75 (%30-95) | 0 | 1.5 | %70 (129) | %50 (121) |
| Zincir | %75 (%30-95) | 0 | 1.5 | %71 (139) | %48 (111) |
| Çoğalma | %50 (%15-85) | -25 | 1.5 | %72 (147) | %44 (103) |
| Kırılma | %50 (%15-85) | -25 | 1.5 | %25 (12) | %62 (238) |
| Gölge Sürüsü | %50 (%15-85) | -25 | 3 | - (0) | %60 (250) |
| Hırs | %25 (%5-70) | -50 | 2.75 | %47 (64) | %65 (186) |
| İkiz | %25 (%5-70) | -50 | 1.5 | %69 (127) | %52 (123) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 29 | 2 | 0 | 0 | 0 | 4 | 12 | 12 | 3 | 0 | Dev 8, Fitilli 8, Koşucu 7 |
| orta | 30 | 2 | 17 | 0 | 0 | 1 | 11 | 10 | 9 | 18 | Dev 14, Rakibin dalgası 6, Tükürücü 6 |
| iyi | 4 | 0 | 15 | 0 | 0 | 0 | 0 | 4 | 0 | 15 | Rakibin mermisi 4, Rakibin yıldırımı 3, Dev 2 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %40 (%12-77), ulaşma %40 | %100 (%57-100), ulaşma %100 | %100 (%57-100), ulaşma %100 |
| Sütunlar | %20 (%4-62), ulaşma %20 | %40 (%12-77), ulaşma %60 | %100 (%57-100), ulaşma %100 |
| Bataklık | %40 (%12-77), ulaşma %40 | %40 (%12-77), ulaşma %60 | %100 (%57-100), ulaşma %100 |
| Fırtına | %0 (%0-43), ulaşma %0 | %80 (%38-96), ulaşma %100 | %80 (%38-96), ulaşma %100 |
| Gece | %40 (%12-77), ulaşma %40 | %100 (%57-100), ulaşma %100 | %100 (%57-100), ulaşma %100 |
| Geçitler | %40 (%12-77), ulaşma %60 | %60 (%23-88), ulaşma %80 | %100 (%57-100), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %50 (%9-91) | %100 (%34-100) |
| 1 | %0 (%0-66) | %100 (%34-100) |
| 3 | %0 (%0-66) | %100 (%34-100) |
| 5 | %50 (%9-91) | %100 (%34-100) |
| 8 | %50 (%9-91) | %100 (%34-100) |
