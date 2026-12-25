# Denge raporu

Mod **kisa**, tohum **1**, **406** run, oyun özeti `e2670b5b6b55`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %30 (%19-44) | %34 | %88 | 12.6 |
| orta | 50 | %60 (%46-72) | %68 | %88 | 16.7 |
| iyi | 50 | %98 (%90-100) | %98 | %100 | 19 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %50 ▼ | %0 ▲ | %50 ▲ | %30 |
| Saçma | %50 ▲ | %50 | %0 ▲ | %50 ▼ | %0 ▼ | %30 |
| Testere | %0 ▲ | %0 ▼ | %0 | %50 ▲ | %50 ▼ | %20 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %50 | %50 ▲ | %40 |
| Mayın | %0 ▼ | %50 ▲ | %50 ▲ | %0 ▼ | %50 | %30 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %50 | %50 ▼ | %50 ▼ | %0 ▲ | %50 ▲ | %40 |
| Saçma | %100 ▲ | %100 | %0 ▲ | %100 ▼ | %50 ▼ | %70 |
| Testere | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 ▼ | %100 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %50 | %100 ▲ | %50 |
| Mayın | %0 ▼ | %100 ▲ | %50 ▲ | %0 ▼ | %50 | %40 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %100 | %100 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %100 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %100 ▼ | %100 ▼ | %100 |
| Testere | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 ▼ | %100 |
| Dalga | %100 ▼ | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 |
| Mayın | %100 ▼ | %50 ▲ | %100 ▲ | %100 ▼ | %100 | %90 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %33 (%10-70) | %33 (%10-70) | 0 |
| Çivi > Mayın | %67 (%30-90) | %33 (%10-70) | 33 |
| Saçma > Testere | %33 (%10-70) | %67 (%30-90) | -33 |
| Saçma > Çivi | %83 (%44-97) | %67 (%30-90) | 17 |
| Testere > Çivi | %67 (%30-90) | %67 (%30-90) | 0 |
| Testere > Dalga | %83 (%44-97) | %33 (%10-70) | 50 |
| Dalga > Saçma | %100 (%61-100) | %83 (%44-97) | 17 |
| Dalga > Mayın | %83 (%44-97) | %33 (%10-70) | 50 |
| Mayın > Testere | %67 (%30-90) | %83 (%44-97) | -17 |
| Mayın > Saçma | %67 (%30-90) | %50 (%19-81) | 17 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %40 (%22-61) | %30 (%11-60) | %20 (%8-42) |
| orta | %70 (%48-85) | %70 (%40-89) | %45 (%26-66) |
| iyi | %95 (%76-99) | %100 (%72-100) | %100 (%84-100) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %57 (%39-73) | %57 | %53 (%36-70) |
| Saçma | %67 (%49-81) | %67 | %77 (%59-88) |
| Testere | %73 (%56-86) | %73 | %53 (%36-70) |
| Dalga | %63 (%46-78) | %80 | %60 (%42-75) |
| Mayın | %53 (%36-70) | %57 | %70 (%52-83) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %10 (%4-21) | %54 | %19 | 15 |
| iyi | 50 | %24 (%14-37) | %86 | %28 | 17.8 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %50 ▲ | %0 ▲ | %10 |
| Saçma | %0 ▲ | %0 | %0 ▲ | %0 ▼ | %0 ▼ | %0 |
| Testere | %50 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %10 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %50 ▲ | %0 ▲ | %0 ▼ | %0 | %10 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %0 ▼ | %50 ▲ | %50 ▲ | %30 |
| Saçma | %0 ▲ | %100 | %100 ▲ | %0 ▼ | %0 ▼ | %40 |
| Testere | %50 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %10 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %100 ▲ | %0 ▲ | %0 ▼ | %0 | %20 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %50 (%15-85) | %0 (%0-49) | 50 |
| Çivi > Mayın | %25 (%5-70) | %0 (%0-49) | 25 |
| Saçma > Testere | %50 (%15-85) | %0 (%0-49) | 50 |
| Saçma > Çivi | %0 (%0-49) | %25 (%5-70) | -25 |
| Testere > Çivi | %50 (%15-85) | %0 (%0-49) | 50 |
| Testere > Dalga | %0 (%0-49) | %0 (%0-49) | 0 |
| Dalga > Saçma | %100 (%51-100) | %0 (%0-49) | 100 |
| Dalga > Mayın | %0 (%0-49) | %0 (%0-49) | 0 |
| Mayın > Testere | %0 (%0-49) | %0 (%0-49) | 0 |
| Mayın > Saçma | %75 (%30-95) | %0 (%0-49) | 75 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %25 (%11-47) | %0 (%0-28) | %0 (%0-16) |
| iyi | %45 (%26-66) | %20 (%6-51) | %5 (%1-24) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %20 (%8-42) | %55 | %10 (%3-30) |
| Saçma | %20 (%8-42) | %60 | %50 (%30-70) |
| Testere | %10 (%3-30) | %95 | %10 (%3-30) |
| Dalga | %20 (%8-42) | %70 | %10 (%3-30) |
| Mayın | %15 (%5-36) | %70 | %5 (%1-24) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %50 (%15-85). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| İkiz | %100 (%51-100) | +50 | 1.5 | %49 (110) | %41 (140) |
| Son Nefes | %75 (%30-95) | +25 | 2.75 | %39 (61) | %46 (189) |
| Çoğalma | %50 (%15-85) | 0 | 3 | %54 (136) | %32 (114) |
| Diken | %50 (%15-85) | 0 | 2.25 | %48 (61) | %43 (189) |
| Girdap | %50 (%15-85) | 0 | 2 | %45 (83) | %44 (167) |
| Hırs | %50 (%15-85) | 0 | 2.25 | %41 (61) | %46 (189) |
| Ateş İzi | %50 (%15-85) | 0 | 2.25 | %33 (45) | %47 (205) |
| Kalkan | %50 (%15-85) | 0 | 3 | %41 (90) | %46 (160) |
| Kırılma | %50 (%15-85) | 0 | 0.75 | %29 (14) | %45 (236) |
| Patlama | %50 (%15-85) | 0 | 2.25 | %58 (111) | %34 (139) |
| Siper | %50 (%15-85) | 0 | 3 | %24 (54) | %50 (196) |
| Salgın | %50 (%15-85) | 0 | 2.25 | %63 (64) | %38 (186) |
| Sekme | %50 (%15-85) | 0 | 0.75 | %46 (78) | %44 (172) |
| Vampir | %50 (%15-85) | 0 | 0.75 | %37 (51) | %46 (199) |
| Buz | %25 (%5-70) | -25 | 2.75 | %42 (73) | %45 (177) |
| Kumar | %25 (%5-70) | -25 | 1.75 | %32 (62) | %48 (188) |
| Zehir | %25 (%5-70) | -25 | 2.5 | %51 (136) | %36 (114) |
| Zincir | %0 (%0-49) | -50 | 2.5 | %57 (130) | %31 (120) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 31 | 2 | 2 | 0 | 0 | 11 | 11 | 8 | 3 | 2 | Tükürücü 18, Dev 7, Fitilli 4 |
| orta | 26 | 13 | 26 | 0 | 0 | 4 | 23 | 10 | 2 | 26 | Tükürücü 17, Rakibin zehri 10, Rakibin mermisi 9 |
| iyi | 6 | 2 | 31 | 0 | 0 | 0 | 5 | 1 | 2 | 31 | Rakibin zehri 15, Rakibin mermisi 11, Dev 3 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %0 (%0-43), ulaşma %0 | %40 (%12-77), ulaşma %80 | %80 (%38-96), ulaşma %100 |
| Sütunlar | %20 (%4-62), ulaşma %40 | %60 (%23-88), ulaşma %80 | %100 (%57-100), ulaşma %100 |
| Bataklık | %20 (%4-62), ulaşma %40 | %40 (%12-77), ulaşma %80 | %80 (%38-96), ulaşma %100 |
| Fırtına | %40 (%12-77), ulaşma %40 | %60 (%23-88), ulaşma %80 | %80 (%38-96), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %50 (%9-91) | %100 (%34-100) |
| 1 | %0 (%0-66) | %100 (%34-100) |
| 3 | %50 (%9-91) | %100 (%34-100) |
| 5 | %50 (%9-91) | %100 (%34-100) |
| 8 | %50 (%9-91) | %100 (%34-100) |
