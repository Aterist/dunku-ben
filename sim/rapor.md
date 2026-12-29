# Denge raporu

Mod **kisa**, tohum **1**, **444** run, oyun özeti `cdc280b52927`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %46 (%33-60) | %46 | %100 | 15.8 |
| orta | 50 | %68 (%54-79) | %70 | %97 | 18.7 |
| iyi | 50 | %100 (%93-100) | %100 | %100 | 21.5 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %50 ▼ | %0 ▲ | %50 ▲ | %30 |
| Saçma | %0 ▲ | %50 | %0 ▲ | %100 ▼ | %100 ▼ | %50 |
| Testere | %50 ▲ | %0 ▼ | %100 | %100 ▲ | %50 ▼ | %60 |
| Dalga | %0 ▼ | %50 ▲ | %0 ▼ | %0 | %50 ▲ | %20 |
| Mayın | %100 ▼ | %50 ▲ | %100 ▲ | %0 ▼ | %100 | %70 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %50 ▲ | %100 ▲ | %30 |
| Saçma | %50 ▲ | %50 | %100 ▲ | %100 ▼ | %100 ▼ | %80 |
| Testere | %50 ▲ | %100 ▼ | %50 | %100 ▲ | %50 ▼ | %70 |
| Dalga | %0 ▼ | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %80 |
| Mayın | %100 ▼ | %50 ▲ | %100 ▲ | %100 ▼ | %50 | %80 |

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
| Çivi > Mayın | %83 (%44-97) | %100 (%61-100) | -17 |
| Saçma > Testere | %67 (%30-90) | %67 (%30-90) | 0 |
| Saçma > Çivi | %50 (%19-81) | %50 (%19-81) | 0 |
| Testere > Çivi | %67 (%30-90) | %50 (%19-81) | 17 |
| Testere > Dalga | %100 (%61-100) | %67 (%30-90) | 33 |
| Dalga > Saçma | %83 (%44-97) | %100 (%61-100) | -17 |
| Dalga > Mayın | %83 (%44-97) | %67 (%30-90) | 17 |
| Mayın > Testere | %100 (%61-100) | %67 (%30-90) | 33 |
| Mayın > Saçma | %67 (%30-90) | %100 (%61-100) | -33 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %45 (%26-66) | %50 (%24-76) | %45 (%26-66) |
| orta | %80 (%58-92) | %50 (%24-76) | %65 (%43-82) |
| iyi | %100 (%84-100) | %100 (%72-100) | %100 (%84-100) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %53 (%36-70) | %53 | %57 (%39-73) |
| Saçma | %77 (%59-88) | %77 | %67 (%49-81) |
| Testere | %77 (%59-88) | %77 | %73 (%56-86) |
| Dalga | %67 (%49-81) | %70 | %77 (%59-88) |
| Mayın | %83 (%66-93) | %83 | %83 (%66-93) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %32 (%21-46) | %66 | %48 | 18.8 |
| iyi | 50 | %62 (%48-74) | %90 | %69 | 20.7 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %50 ▼ | %50 ▲ | %50 ▲ | %30 |
| Saçma | %0 ▲ | %0 | %100 ▲ | %0 ▼ | %0 ▼ | %20 |
| Testere | %100 ▲ | %0 ▼ | %50 | %0 ▲ | %50 ▼ | %40 |
| Dalga | %0 ▼ | %50 ▲ | %50 ▼ | %0 | %50 ▲ | %30 |
| Mayın | %0 ▼ | %50 ▲ | %100 ▲ | %0 ▼ | %50 | %40 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %60 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %100 ▼ | %0 ▼ | %80 |
| Testere | %100 ▲ | %50 ▼ | %0 | %50 ▲ | %50 ▼ | %50 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %100 ▲ | %40 |
| Mayın | %0 ▼ | %100 ▲ | %100 ▲ | %100 ▼ | %100 | %80 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %75 (%30-95) | %0 (%0-49) | 75 |
| Çivi > Mayın | %75 (%30-95) | %0 (%0-49) | 75 |
| Saçma > Testere | %100 (%51-100) | %25 (%5-70) | 75 |
| Saçma > Çivi | %50 (%15-85) | %0 (%0-49) | 50 |
| Testere > Çivi | %100 (%51-100) | %75 (%30-95) | 25 |
| Testere > Dalga | %25 (%5-70) | %25 (%5-70) | 0 |
| Dalga > Saçma | %75 (%30-95) | %50 (%15-85) | 25 |
| Dalga > Mayın | %75 (%30-95) | %50 (%15-85) | 25 |
| Mayın > Testere | %100 (%51-100) | %50 (%15-85) | 50 |
| Mayın > Saçma | %75 (%30-95) | %0 (%0-49) | 75 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %55 (%34-74) | %20 (%6-51) | %15 (%5-36) |
| iyi | %95 (%76-99) | %40 (%17-69) | %40 (%22-61) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %45 (%26-66) | %55 | %30 (%15-52) |
| Saçma | %50 (%30-70) | %90 | %45 (%26-66) |
| Testere | %45 (%26-66) | %70 | %65 (%43-82) |
| Dalga | %35 (%18-57) | %95 | %40 (%22-61) |
| Mayın | %60 (%39-78) | %80 | %55 (%34-74) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %50 (%15-85). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Ayna | %100 (%51-100) | +50 | 2.25 | - (0) | %62 (250) |
| Patlama | %100 (%51-100) | +50 | 3 | %73 (124) | %51 (126) |
| Salgın | %100 (%51-100) | +50 | 1.5 | %87 (67) | %52 (183) |
| Vampir | %100 (%51-100) | +50 | 2.25 | %62 (50) | %62 (200) |
| Diken | %75 (%30-95) | +25 | 2.25 | %63 (52) | %61 (198) |
| Girdap | %75 (%30-95) | +25 | 2.25 | %58 (90) | %64 (160) |
| İkiz | %75 (%30-95) | +25 | 1.5 | %70 (132) | %52 (118) |
| Ateş İzi | %75 (%30-95) | +25 | 2.25 | %49 (63) | %66 (187) |
| Kumar | %75 (%30-95) | +25 | 2.25 | %46 (69) | %67 (181) |
| Siper | %75 (%30-95) | +25 | 3 | %44 (52) | %66 (198) |
| Sekme | %75 (%30-95) | +25 | 1.5 | %61 (79) | %62 (171) |
| Gölge Sürüsü | %75 (%30-95) | +25 | 3 | - (0) | %62 (250) |
| Buz | %50 (%15-85) | 0 | 2.25 | %54 (79) | %65 (171) |
| Son Nefes | %50 (%15-85) | 0 | 3 | %56 (63) | %64 (187) |
| Çoğalma | %50 (%15-85) | 0 | 1.5 | %72 (141) | %48 (109) |
| Hırs | %50 (%15-85) | 0 | 3 | %49 (65) | %66 (185) |
| Kalkan | %50 (%15-85) | 0 | 2.25 | %55 (67) | %64 (183) |
| Zehir | %50 (%15-85) | 0 | 1.5 | %67 (126) | %56 (124) |
| Zincir | %50 (%15-85) | 0 | 1.5 | %71 (135) | %50 (115) |
| Kırılma | %25 (%5-70) | -25 | 1.5 | %27 (11) | %63 (239) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 26 | 1 | 0 | 0 | 0 | 4 | 9 | 11 | 2 | 1 | Dev 8, Tükürücü 8, Fitilli 6 |
| orta | 31 | 1 | 18 | 0 | 0 | 1 | 8 | 15 | 7 | 19 | Dev 11, Tükürücü 9, Rakibin mermisi 7 |
| iyi | 5 | 0 | 14 | 0 | 0 | 0 | 0 | 5 | 0 | 14 | Rakibin mermisi 4, Dev 3, Rakibin yıldırımı 3 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %80 (%38-96), ulaşma %80 | %100 (%57-100), ulaşma %100 | %100 (%57-100), ulaşma %100 |
| Sütunlar | %40 (%12-77), ulaşma %40 | %80 (%38-96), ulaşma %100 | %100 (%57-100), ulaşma %100 |
| Bataklık | %60 (%23-88), ulaşma %60 | %60 (%23-88), ulaşma %60 | %100 (%57-100), ulaşma %100 |
| Fırtına | %0 (%0-43), ulaşma %0 | %60 (%23-88), ulaşma %80 | %100 (%57-100), ulaşma %100 |
| Gece | %80 (%38-96), ulaşma %80 | %100 (%57-100), ulaşma %100 | %100 (%57-100), ulaşma %100 |
| Geçitler | %60 (%23-88), ulaşma %80 | %80 (%38-96), ulaşma %100 | %100 (%57-100), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %0 (%0-66) | %100 (%34-100) |
| 1 | %50 (%9-91) | %100 (%34-100) |
| 3 | %0 (%0-66) | %100 (%34-100) |
| 5 | %50 (%9-91) | %100 (%34-100) |
| 8 | %0 (%0-66) | %100 (%34-100) |
