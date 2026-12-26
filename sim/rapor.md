# Denge raporu

Mod **kisa**, tohum **1**, **444** run, oyun özeti `20641f48f690`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %32 (%21-46) | %34 | %94 | 12.8 |
| orta | 50 | %68 (%54-79) | %68 | %100 | 17.1 |
| iyi | 50 | %98 (%90-100) | %100 | %98 | 19.4 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %50 ▼ | %0 ▲ | %0 ▲ | %10 |
| Saçma | %50 ▲ | %50 | %0 ▲ | %50 ▼ | %0 ▼ | %30 |
| Testere | %50 ▲ | %50 ▼ | %50 | %50 ▲ | %100 ▼ | %60 |
| Dalga | %0 ▼ | %50 ▲ | %50 ▼ | %50 | %0 ▲ | %30 |
| Mayın | %0 ▼ | %0 ▲ | %100 ▲ | %0 ▼ | %50 | %30 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %50 ▼ | %50 ▲ | %50 ▲ | %40 |
| Saçma | %100 ▲ | %100 | %50 ▲ | %100 ▼ | %50 ▼ | %80 |
| Testere | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 ▼ | %100 |
| Dalga | %100 ▼ | %100 ▲ | %100 ▼ | %50 | %100 ▲ | %90 |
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
| Testere > Çivi | %83 (%44-97) | %67 (%30-90) | 17 |
| Testere > Dalga | %83 (%44-97) | %83 (%44-97) | 0 |
| Dalga > Saçma | %83 (%44-97) | %83 (%44-97) | 0 |
| Dalga > Mayın | %67 (%30-90) | %33 (%10-70) | 33 |
| Mayın > Testere | %83 (%44-97) | %100 (%61-100) | -17 |
| Mayın > Saçma | %67 (%30-90) | %50 (%19-81) | 17 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %30 (%15-52) | %40 (%17-69) | %30 (%15-52) |
| orta | %80 (%58-92) | %50 (%24-76) | %65 (%43-82) |
| iyi | %100 (%84-100) | %100 (%72-100) | %95 (%76-99) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %50 (%33-67) | %50 | %57 (%39-73) |
| Saçma | %70 (%52-83) | %70 | %73 (%56-86) |
| Testere | %87 (%70-95) | %87 | %73 (%56-86) |
| Dalga | %73 (%56-86) | %77 | %63 (%46-78) |
| Mayın | %50 (%33-67) | %53 | %63 (%46-78) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %16 (%8-29) | %64 | %25 | 15.7 |
| iyi | 50 | %40 (%28-54) | %90 | %44 | 18.4 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %50 ▲ | %0 ▲ | %10 |
| Saçma | %0 ▲ | %0 | %0 ▲ | %0 ▼ | %0 ▼ | %0 |
| Testere | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %20 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %100 ▲ | %50 ▲ | %0 ▼ | %0 | %30 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %50 ▼ | %50 ▲ | %100 ▲ | %40 |
| Saçma | %0 ▲ | %100 | %100 ▲ | %50 ▼ | %50 ▼ | %60 |
| Testere | %100 ▲ | %0 ▼ | %0 | %100 ▲ | %50 ▼ | %50 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %100 ▲ | %50 ▲ | %0 ▼ | %0 | %30 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %50 (%15-85) | %0 (%0-49) | 50 |
| Çivi > Mayın | %50 (%15-85) | %0 (%0-49) | 50 |
| Saçma > Testere | %50 (%15-85) | %0 (%0-49) | 50 |
| Saçma > Çivi | %0 (%0-49) | %0 (%0-49) | 0 |
| Testere > Çivi | %100 (%51-100) | %25 (%5-70) | 75 |
| Testere > Dalga | %50 (%15-85) | %0 (%0-49) | 50 |
| Dalga > Saçma | %100 (%51-100) | %25 (%5-70) | 75 |
| Dalga > Mayın | %0 (%0-49) | %0 (%0-49) | 0 |
| Mayın > Testere | %50 (%15-85) | %25 (%5-70) | 25 |
| Mayın > Saçma | %100 (%51-100) | %25 (%5-70) | 75 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %40 (%22-61) | %0 (%0-28) | %0 (%0-16) |
| iyi | %70 (%48-85) | %20 (%6-51) | %20 (%8-42) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %25 (%11-47) | %70 | %20 (%8-42) |
| Saçma | %30 (%15-52) | %70 | %50 (%30-70) |
| Testere | %35 (%18-57) | %95 | %25 (%11-47) |
| Dalga | %20 (%8-42) | %80 | %25 (%11-47) |
| Mayın | %30 (%15-52) | %70 | %20 (%8-42) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %50 (%15-85). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Diken | %100 (%51-100) | +50 | 2.25 | %47 (59) | %52 (191) |
| Gölge Sürüsü | %100 (%51-100) | +50 | 3 | - (0) | %51 (250) |
| Ayna | %75 (%30-95) | +25 | 1.75 | - (0) | %51 (250) |
| Çoğalma | %75 (%30-95) | +25 | 3 | %61 (139) | %38 (111) |
| Patlama | %75 (%30-95) | +25 | 2.25 | %64 (109) | %40 (141) |
| Siper | %75 (%30-95) | +25 | 3 | %30 (56) | %57 (194) |
| Salgın | %75 (%30-95) | +25 | 2.25 | %63 (59) | %47 (191) |
| Vampir | %75 (%30-95) | +25 | 0.75 | %46 (50) | %52 (200) |
| Son Nefes | %50 (%15-85) | 0 | 2.75 | %46 (56) | %52 (194) |
| Girdap | %50 (%15-85) | 0 | 2 | %54 (84) | %49 (166) |
| Hırs | %50 (%15-85) | 0 | 2.25 | %47 (68) | %52 (182) |
| İkiz | %50 (%15-85) | 0 | 1.25 | %55 (112) | %47 (138) |
| Ateş İzi | %50 (%15-85) | 0 | 2.25 | %40 (47) | %53 (203) |
| Sekme | %50 (%15-85) | 0 | 1 | %48 (80) | %52 (170) |
| Zehir | %50 (%15-85) | 0 | 3 | %60 (136) | %40 (114) |
| Zincir | %50 (%15-85) | 0 | 2.5 | %64 (130) | %37 (120) |
| Buz | %25 (%5-70) | -25 | 2.75 | %49 (74) | %52 (176) |
| Kalkan | %25 (%5-70) | -25 | 3 | %49 (91) | %52 (159) |
| Kırılma | %25 (%5-70) | -25 | 0.75 | %56 (16) | %50 (234) |
| Kumar | %25 (%5-70) | -25 | 2.5 | %45 (58) | %53 (192) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 32 | 1 | 1 | 0 | 0 | 11 | 12 | 9 | 1 | 1 | Tükürücü 15, Dev 5, Fitilli 4 |
| orta | 23 | 11 | 24 | 0 | 0 | 2 | 20 | 9 | 3 | 24 | Tükürücü 16, Rakibin zehri 13, Rakibin mermisi 6 |
| iyi | 3 | 2 | 26 | 0 | 0 | 0 | 4 | 1 | 0 | 26 | Rakibin zehri 9, Rakibin mermisi 8, Rakibin yıldırımı 5 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %20 (%4-62), ulaşma %20 | %80 (%38-96), ulaşma %100 | %80 (%38-96), ulaşma %100 |
| Sütunlar | %0 (%0-43), ulaşma %0 | %40 (%12-77), ulaşma %80 | %100 (%57-100), ulaşma %100 |
| Bataklık | %20 (%4-62), ulaşma %40 | %20 (%4-62), ulaşma %60 | %100 (%57-100), ulaşma %100 |
| Fırtına | %60 (%23-88), ulaşma %60 | %80 (%38-96), ulaşma %100 | %100 (%57-100), ulaşma %100 |
| Gece | %20 (%4-62), ulaşma %20 | %80 (%38-96), ulaşma %100 | %80 (%38-96), ulaşma %100 |
| Geçitler | %20 (%4-62), ulaşma %20 | %40 (%12-77), ulaşma %60 | %80 (%38-96), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %50 (%9-91) | %100 (%34-100) |
| 1 | %0 (%0-66) | %100 (%34-100) |
| 3 | %50 (%9-91) | %100 (%34-100) |
| 5 | %50 (%9-91) | %100 (%34-100) |
| 8 | %0 (%0-66) | %100 (%34-100) |
