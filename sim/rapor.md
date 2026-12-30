# Denge raporu

Mod **kisa**, tohum **1**, **444** run, oyun özeti `4a008486adda`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %46 (%33-60) | %46 | %100 | 16 |
| orta | 50 | %72 (%58-83) | %72 | %100 | 19 |
| iyi | 50 | %100 (%93-100) | %100 | %100 | 21.5 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %50 ▼ | %0 ▲ | %50 ▲ | %30 |
| Saçma | %0 ▲ | %100 | %0 ▲ | %100 ▼ | %100 ▼ | %60 |
| Testere | %50 ▲ | %0 ▼ | %100 | %100 ▲ | %50 ▼ | %60 |
| Dalga | %0 ▼ | %0 ▲ | %0 ▼ | %0 | %50 ▲ | %10 |
| Mayın | %50 ▼ | %100 ▲ | %50 ▲ | %50 ▼ | %100 | %70 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %50 | %0 ▼ | %0 ▼ | %50 ▲ | %100 ▲ | %40 |
| Saçma | %50 ▲ | %50 | %100 ▲ | %100 ▼ | %100 ▼ | %80 |
| Testere | %50 ▲ | %100 ▼ | %50 | %100 ▲ | %50 ▼ | %70 |
| Dalga | %50 ▼ | %100 ▲ | %100 ▼ | %100 | %50 ▲ | %80 |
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
| Çivi > Dalga | %50 (%19-81) | %50 (%19-81) | 0 |
| Çivi > Mayın | %83 (%44-97) | %83 (%44-97) | 0 |
| Saçma > Testere | %67 (%30-90) | %67 (%30-90) | 0 |
| Saçma > Çivi | %50 (%19-81) | %50 (%19-81) | 0 |
| Testere > Çivi | %67 (%30-90) | %50 (%19-81) | 17 |
| Testere > Dalga | %100 (%61-100) | %67 (%30-90) | 33 |
| Dalga > Saçma | %67 (%30-90) | %100 (%61-100) | -33 |
| Dalga > Mayın | %67 (%30-90) | %83 (%44-97) | -17 |
| Mayın > Testere | %83 (%44-97) | %67 (%30-90) | 17 |
| Mayın > Saçma | %83 (%44-97) | %100 (%61-100) | -17 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %40 (%22-61) | %60 (%31-83) | %45 (%26-66) |
| orta | %75 (%53-89) | %70 (%40-89) | %70 (%48-85) |
| iyi | %100 (%84-100) | %100 (%72-100) | %100 (%84-100) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %57 (%39-73) | %57 | %60 (%42-75) |
| Saçma | %80 (%63-90) | %80 | %70 (%52-83) |
| Testere | %77 (%59-88) | %77 | %70 (%52-83) |
| Dalga | %63 (%46-78) | %63 | %80 (%63-90) |
| Mayın | %87 (%70-95) | %87 | %83 (%66-93) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %38 (%26-52) | %74 | %51 | 19.5 |
| iyi | 50 | %62 (%48-74) | %90 | %69 | 20.8 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %50 ▼ | %50 ▲ | %50 ▲ | %30 |
| Saçma | %50 ▲ | %0 | %100 ▲ | %0 ▼ | %0 ▼ | %30 |
| Testere | %100 ▲ | %0 ▼ | %50 | %50 ▲ | %50 ▼ | %50 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %50 ▲ | %30 |
| Mayın | %0 ▼ | %100 ▲ | %100 ▲ | %0 ▼ | %50 | %50 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %60 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %50 ▼ | %50 ▼ | %80 |
| Testere | %100 ▲ | %100 ▼ | %0 | %50 ▲ | %50 ▼ | %60 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %100 ▲ | %40 |
| Mayın | %0 ▼ | %100 ▲ | %100 ▲ | %50 ▼ | %100 | %70 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %75 (%30-95) | %0 (%0-49) | 75 |
| Çivi > Mayın | %75 (%30-95) | %0 (%0-49) | 75 |
| Saçma > Testere | %100 (%51-100) | %50 (%15-85) | 50 |
| Saçma > Çivi | %75 (%30-95) | %0 (%0-49) | 75 |
| Testere > Çivi | %100 (%51-100) | %75 (%30-95) | 25 |
| Testere > Dalga | %50 (%15-85) | %0 (%0-49) | 50 |
| Dalga > Saçma | %100 (%51-100) | %25 (%5-70) | 75 |
| Dalga > Mayın | %75 (%30-95) | %25 (%5-70) | 50 |
| Mayın > Testere | %100 (%51-100) | %50 (%15-85) | 50 |
| Mayın > Saçma | %100 (%51-100) | %25 (%5-70) | 75 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %75 (%53-89) | %20 (%6-51) | %10 (%3-30) |
| iyi | %95 (%76-99) | %40 (%17-69) | %40 (%22-61) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %45 (%26-66) | %60 | %35 (%18-57) |
| Saçma | %55 (%34-74) | %90 | %60 (%39-78) |
| Testere | %55 (%34-74) | %75 | %60 (%39-78) |
| Dalga | %35 (%18-57) | %100 | %35 (%18-57) |
| Mayın | %60 (%39-78) | %85 | %60 (%39-78) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %50 (%15-85). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Ayna | %100 (%51-100) | +50 | 2.25 | - (0) | %64 (250) |
| Salgın | %100 (%51-100) | +50 | 1.5 | %87 (71) | %54 (179) |
| Sekme | %100 (%51-100) | +50 | 1.5 | %62 (78) | %65 (172) |
| Gölge Sürüsü | %100 (%51-100) | +50 | 3 | - (0) | %64 (250) |
| Vampir | %100 (%51-100) | +50 | 2.25 | %69 (54) | %62 (196) |
| Buz | %75 (%30-95) | +25 | 2.25 | %58 (72) | %66 (178) |
| Son Nefes | %75 (%30-95) | +25 | 3 | %56 (57) | %66 (193) |
| Çoğalma | %75 (%30-95) | +25 | 2.25 | %75 (145) | %48 (105) |
| Diken | %75 (%30-95) | +25 | 2.25 | %60 (55) | %65 (195) |
| Girdap | %75 (%30-95) | +25 | 2.25 | %60 (89) | %66 (161) |
| İkiz | %75 (%30-95) | +25 | 1.5 | %69 (130) | %57 (120) |
| Ateş İzi | %75 (%30-95) | +25 | 2.25 | %51 (63) | %68 (187) |
| Kırılma | %75 (%30-95) | +25 | 1.5 | %45 (11) | %64 (239) |
| Kumar | %75 (%30-95) | +25 | 2.25 | %43 (67) | %71 (183) |
| Patlama | %75 (%30-95) | +25 | 3 | %76 (131) | %50 (119) |
| Siper | %75 (%30-95) | +25 | 3 | %43 (53) | %69 (197) |
| Hırs | %50 (%15-85) | 0 | 2.5 | %51 (70) | %68 (180) |
| Kalkan | %50 (%15-85) | 0 | 2.25 | %57 (69) | %66 (181) |
| Zehir | %50 (%15-85) | 0 | 1.5 | %71 (120) | %57 (130) |
| Zincir | %50 (%15-85) | 0 | 1.5 | %73 (135) | %52 (115) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 25 | 2 | 0 | 0 | 0 | 4 | 9 | 9 | 4 | 1 | Tükürücü 9, Dev 7, Fitilli 5 |
| orta | 27 | 0 | 18 | 0 | 0 | 1 | 7 | 10 | 7 | 20 | Dev 13, Rakibin zehri 6, Rakibin mermisi 5 |
| iyi | 5 | 0 | 14 | 0 | 0 | 0 | 0 | 5 | 0 | 14 | Rakibin zehri 5, Rakibin mermisi 4, Dev 3 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %60 (%23-88), ulaşma %60 | %100 (%57-100), ulaşma %100 | %100 (%57-100), ulaşma %100 |
| Sütunlar | %40 (%12-77), ulaşma %40 | %80 (%38-96), ulaşma %100 | %100 (%57-100), ulaşma %100 |
| Bataklık | %60 (%23-88), ulaşma %60 | %100 (%57-100), ulaşma %100 | %100 (%57-100), ulaşma %100 |
| Fırtına | %0 (%0-43), ulaşma %0 | %80 (%38-96), ulaşma %80 | %100 (%57-100), ulaşma %100 |
| Gece | %60 (%23-88), ulaşma %60 | %100 (%57-100), ulaşma %100 | %100 (%57-100), ulaşma %100 |
| Geçitler | %40 (%12-77), ulaşma %60 | %80 (%38-96), ulaşma %100 | %100 (%57-100), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %0 (%0-66) | %100 (%34-100) |
| 1 | %0 (%0-66) | %100 (%34-100) |
| 3 | %0 (%0-66) | %100 (%34-100) |
| 5 | %50 (%9-91) | %100 (%34-100) |
| 8 | %50 (%9-91) | %100 (%34-100) |
