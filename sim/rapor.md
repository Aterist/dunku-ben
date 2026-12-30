# Denge raporu

Mod **kisa**, tohum **1**, **444** run, oyun özeti `864f62712c88`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %40 (%28-54) | %40 | %100 | 15.4 |
| orta | 50 | %70 (%56-81) | %72 | %97 | 19 |
| iyi | 50 | %100 (%93-100) | %100 | %100 | 21.5 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %50 ▼ | %0 ▲ | %50 ▲ | %30 |
| Saçma | %0 ▲ | %100 | %0 ▲ | %100 ▼ | %100 ▼ | %60 |
| Testere | %50 ▲ | %0 ▼ | %100 | %100 ▲ | %50 ▼ | %60 |
| Dalga | %0 ▼ | %0 ▲ | %0 ▼ | %0 | %50 ▲ | %10 |
| Mayın | %50 ▼ | %50 ▲ | %50 ▲ | %0 ▼ | %50 | %40 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %50 | %0 ▼ | %0 ▼ | %50 ▲ | %100 ▲ | %40 |
| Saçma | %50 ▲ | %50 | %100 ▲ | %100 ▼ | %100 ▼ | %80 |
| Testere | %50 ▲ | %100 ▼ | %50 | %100 ▲ | %50 ▼ | %70 |
| Dalga | %0 ▼ | %100 ▲ | %100 ▼ | %100 | %50 ▲ | %70 |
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
| Çivi > Mayın | %83 (%44-97) | %83 (%44-97) | 0 |
| Saçma > Testere | %67 (%30-90) | %67 (%30-90) | 0 |
| Saçma > Çivi | %50 (%19-81) | %50 (%19-81) | 0 |
| Testere > Çivi | %67 (%30-90) | %50 (%19-81) | 17 |
| Testere > Dalga | %100 (%61-100) | %67 (%30-90) | 33 |
| Dalga > Saçma | %67 (%30-90) | %100 (%61-100) | -33 |
| Dalga > Mayın | %67 (%30-90) | %67 (%30-90) | 0 |
| Mayın > Testere | %83 (%44-97) | %67 (%30-90) | 17 |
| Mayın > Saçma | %67 (%30-90) | %100 (%61-100) | -33 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %35 (%18-57) | %50 (%24-76) | %40 (%22-61) |
| orta | %75 (%53-89) | %70 (%40-89) | %65 (%43-82) |
| iyi | %100 (%84-100) | %100 (%72-100) | %100 (%84-100) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %57 (%39-73) | %57 | %57 (%39-73) |
| Saçma | %80 (%63-90) | %80 | %67 (%49-81) |
| Testere | %77 (%59-88) | %77 | %70 (%52-83) |
| Dalga | %60 (%42-75) | %63 | %77 (%59-88) |
| Mayın | %77 (%59-88) | %77 | %80 (%63-90) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %36 (%24-50) | %70 | %51 | 19.4 |
| iyi | 50 | %66 (%52-78) | %90 | %73 | 20.8 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %50 ▲ | %50 ▲ | %20 |
| Saçma | %50 ▲ | %0 | %100 ▲ | %0 ▼ | %0 ▼ | %30 |
| Testere | %100 ▲ | %50 ▼ | %50 | %50 ▲ | %50 ▼ | %60 |
| Dalga | %0 ▼ | %50 ▲ | %0 ▼ | %0 | %50 ▲ | %20 |
| Mayın | %0 ▼ | %100 ▲ | %100 ▲ | %0 ▼ | %50 | %50 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %60 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %100 ▼ | %0 ▼ | %80 |
| Testere | %100 ▲ | %100 ▼ | %0 | %100 ▲ | %50 ▼ | %70 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %100 ▲ | %40 |
| Mayın | %0 ▼ | %100 ▲ | %100 ▲ | %100 ▼ | %100 | %80 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %75 (%30-95) | %0 (%0-49) | 75 |
| Çivi > Mayın | %75 (%30-95) | %0 (%0-49) | 75 |
| Saçma > Testere | %100 (%51-100) | %75 (%30-95) | 25 |
| Saçma > Çivi | %75 (%30-95) | %0 (%0-49) | 75 |
| Testere > Çivi | %100 (%51-100) | %50 (%15-85) | 50 |
| Testere > Dalga | %75 (%30-95) | %0 (%0-49) | 75 |
| Dalga > Saçma | %75 (%30-95) | %50 (%15-85) | 25 |
| Dalga > Mayın | %75 (%30-95) | %50 (%15-85) | 25 |
| Mayın > Testere | %100 (%51-100) | %50 (%15-85) | 50 |
| Mayın > Saçma | %100 (%51-100) | %0 (%0-49) | 100 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %70 (%48-85) | %20 (%6-51) | %10 (%3-30) |
| iyi | %100 (%84-100) | %40 (%17-69) | %45 (%26-66) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %40 (%22-61) | %60 | %35 (%18-57) |
| Saçma | %55 (%34-74) | %85 | %60 (%39-78) |
| Testere | %65 (%43-82) | %75 | %55 (%34-74) |
| Dalga | %30 (%15-52) | %95 | %50 (%30-70) |
| Mayın | %65 (%43-82) | %85 | %55 (%34-74) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %50 (%15-85). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Ayna | %100 (%51-100) | +50 | 2.25 | - (0) | %62 (250) |
| Patlama | %100 (%51-100) | +50 | 3 | %74 (130) | %50 (120) |
| Salgın | %100 (%51-100) | +50 | 1.5 | %88 (68) | %53 (182) |
| Sekme | %100 (%51-100) | +50 | 1.5 | %62 (81) | %63 (169) |
| Vampir | %100 (%51-100) | +50 | 2.25 | %60 (52) | %63 (198) |
| Buz | %75 (%30-95) | +25 | 2.25 | %55 (76) | %66 (174) |
| Son Nefes | %75 (%30-95) | +25 | 3 | %49 (59) | %66 (191) |
| Diken | %75 (%30-95) | +25 | 2.25 | %58 (53) | %63 (197) |
| Girdap | %75 (%30-95) | +25 | 2.25 | %57 (91) | %65 (159) |
| Hırs | %75 (%30-95) | +25 | 2.5 | %52 (69) | %66 (181) |
| İkiz | %75 (%30-95) | +25 | 1.5 | %72 (131) | %52 (119) |
| Ateş İzi | %75 (%30-95) | +25 | 2.25 | %52 (62) | %66 (188) |
| Kalkan | %75 (%30-95) | +25 | 2.25 | %56 (70) | %65 (180) |
| Kumar | %75 (%30-95) | +25 | 2.25 | %40 (67) | %70 (183) |
| Siper | %75 (%30-95) | +25 | 3 | %38 (55) | %69 (195) |
| Gölge Sürüsü | %75 (%30-95) | +25 | 3 | - (0) | %62 (250) |
| Çoğalma | %50 (%15-85) | 0 | 1.5 | %76 (140) | %45 (110) |
| Kırılma | %50 (%15-85) | 0 | 1.5 | %36 (11) | %64 (239) |
| Zehir | %50 (%15-85) | 0 | 1.5 | %71 (124) | %54 (126) |
| Zincir | %50 (%15-85) | 0 | 1.5 | %75 (131) | %49 (119) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 28 | 2 | 0 | 0 | 0 | 4 | 9 | 12 | 4 | 1 | Dev 9, Tükürücü 9, Fitilli 5 |
| orta | 29 | 0 | 18 | 0 | 0 | 1 | 7 | 11 | 7 | 21 | Dev 14, Rakibin mermisi 6, Yürüyen 6 |
| iyi | 5 | 0 | 12 | 0 | 0 | 0 | 0 | 5 | 0 | 12 | Rakibin mermisi 5, Dev 3, Rakibin yıldırımı 2 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %60 (%23-88), ulaşma %60 | %100 (%57-100), ulaşma %100 | %100 (%57-100), ulaşma %100 |
| Sütunlar | %40 (%12-77), ulaşma %40 | %80 (%38-96), ulaşma %100 | %100 (%57-100), ulaşma %100 |
| Bataklık | %60 (%23-88), ulaşma %60 | %100 (%57-100), ulaşma %100 | %100 (%57-100), ulaşma %100 |
| Fırtına | %20 (%4-62), ulaşma %20 | %80 (%38-96), ulaşma %80 | %100 (%57-100), ulaşma %100 |
| Gece | %60 (%23-88), ulaşma %60 | %100 (%57-100), ulaşma %100 | %100 (%57-100), ulaşma %100 |
| Geçitler | %60 (%23-88), ulaşma %80 | %80 (%38-96), ulaşma %100 | %100 (%57-100), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %50 (%9-91) | %100 (%34-100) |
| 1 | %0 (%0-66) | %100 (%34-100) |
| 3 | %0 (%0-66) | %100 (%34-100) |
| 5 | %50 (%9-91) | %100 (%34-100) |
| 8 | %50 (%9-91) | %100 (%34-100) |
