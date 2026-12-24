# Denge raporu

Mod **kisa**, tohum **1**, **406** run, oyun özeti `ef1af2b5dfc8`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %10 (%4-21) | %16 | %63 | 10.7 |
| orta | 50 | %42 (%29-56) | %44 | %95 | 15 |
| iyi | 50 | %96 (%87-99) | %98 | %98 | 18.9 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %0 ▲ | %0 ▲ | %0 |
| Saçma | %0 ▲ | %0 | %0 ▲ | %0 ▼ | %0 ▼ | %0 |
| Testere | %0 ▲ | %50 ▼ | %0 | %50 ▲ | %50 ▼ | %30 |
| Dalga | %0 ▼ | %0 ▲ | %0 ▼ | %50 | %0 ▲ | %10 |
| Mayın | %0 ▼ | %0 ▲ | %50 ▲ | %0 ▼ | %0 | %10 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %0 ▼ | %0 ▲ | %0 ▲ | %10 |
| Saçma | %50 ▲ | %100 | %0 ▲ | %50 ▼ | %0 ▼ | %40 |
| Testere | %100 ▲ | %0 ▼ | %100 | %50 ▲ | %50 ▼ | %60 |
| Dalga | %50 ▼ | %100 ▲ | %50 ▼ | %50 | %100 ▲ | %70 |
| Mayın | %0 ▼ | %50 ▲ | %50 ▲ | %50 ▼ | %0 | %30 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %100 | %100 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %100 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %100 ▼ | %100 ▼ | %100 |
| Testere | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 ▼ | %100 |
| Dalga | %50 ▼ | %100 ▲ | %100 ▼ | %100 | %50 ▲ | %80 |
| Mayın | %100 ▼ | %100 ▲ | %100 ▲ | %100 ▼ | %100 | %100 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %33 (%10-70) | %33 (%10-70) | 0 |
| Çivi > Mayın | %33 (%10-70) | %33 (%10-70) | 0 |
| Saçma > Testere | %33 (%10-70) | %50 (%19-81) | -17 |
| Saçma > Çivi | %50 (%19-81) | %50 (%19-81) | 0 |
| Testere > Çivi | %67 (%30-90) | %33 (%10-70) | 33 |
| Testere > Dalga | %67 (%30-90) | %50 (%19-81) | 17 |
| Dalga > Saçma | %67 (%30-90) | %50 (%19-81) | 17 |
| Dalga > Mayın | %50 (%19-81) | %50 (%19-81) | 0 |
| Mayın > Testere | %67 (%30-90) | %67 (%30-90) | 0 |
| Mayın > Saçma | %50 (%19-81) | %33 (%10-70) | 17 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %10 (%3-30) | %10 (%2-40) | %10 (%3-30) |
| orta | %50 (%30-70) | %50 (%24-76) | %30 (%15-52) |
| iyi | %95 (%76-99) | %100 (%72-100) | %95 (%76-99) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %37 (%22-54) | %40 | %43 (%27-61) |
| Saçma | %47 (%30-64) | %47 | %57 (%39-73) |
| Testere | %63 (%46-78) | %63 | %50 (%33-67) |
| Dalga | %53 (%36-70) | %63 | %53 (%36-70) |
| Mayın | %47 (%30-64) | %50 | %43 (%27-61) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %6 (%2-16) | %34 | %18 | 13 |
| iyi | 50 | %18 (%10-31) | %66 | %27 | 16.4 |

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
| Çivi | %0 | %0 ▼ | %0 ▼ | %100 ▲ | %0 ▲ | %20 |
| Saçma | %0 ▲ | %50 | %100 ▲ | %0 ▼ | %0 ▼ | %30 |
| Testere | %50 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %10 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %0 ▲ | %50 ▲ | %0 ▼ | %0 | %10 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %50 (%15-85) | %0 (%0-49) | 50 |
| Çivi > Mayın | %0 (%0-49) | %0 (%0-49) | 0 |
| Saçma > Testere | %50 (%15-85) | %0 (%0-49) | 50 |
| Saçma > Çivi | %0 (%0-49) | %0 (%0-49) | 0 |
| Testere > Çivi | %25 (%5-70) | %0 (%0-49) | 25 |
| Testere > Dalga | %0 (%0-49) | %0 (%0-49) | 0 |
| Dalga > Saçma | %100 (%51-100) | %0 (%0-49) | 100 |
| Dalga > Mayın | %0 (%0-49) | %0 (%0-49) | 0 |
| Mayın > Testere | %50 (%15-85) | %0 (%0-49) | 50 |
| Mayın > Saçma | %0 (%0-49) | %0 (%0-49) | 0 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %15 (%5-36) | %0 (%0-28) | %0 (%0-16) |
| iyi | %40 (%22-61) | %10 (%2-40) | %0 (%0-16) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %10 (%3-30) | %40 | %5 (%1-24) |
| Saçma | %15 (%5-36) | %45 | %25 (%11-47) |
| Testere | %5 (%1-24) | %50 | %20 (%8-42) |
| Dalga | %20 (%8-42) | %65 | %10 (%3-30) |
| Mayın | %10 (%3-30) | %50 | %0 (%0-16) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %0 (%0-49). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Salgın | %75 (%30-95) | +75 | 2.25 | %60 (58) | %27 (192) |
| Çoğalma | %50 (%15-85) | +50 | 3 | %43 (138) | %24 (112) |
| Zehir | %50 (%15-85) | +50 | 3 | %43 (129) | %26 (121) |
| Buz | %25 (%5-70) | +25 | 2.75 | %33 (76) | %35 (174) |
| Son Nefes | %25 (%5-70) | +25 | 2.75 | %27 (51) | %36 (199) |
| Diken | %25 (%5-70) | +25 | 2.25 | %31 (51) | %35 (199) |
| Hırs | %25 (%5-70) | +25 | 2.25 | %32 (62) | %35 (188) |
| İkiz | %25 (%5-70) | +25 | 1 | %37 (120) | %32 (130) |
| Ateş İzi | %25 (%5-70) | +25 | 2.25 | %19 (47) | %38 (203) |
| Kalkan | %25 (%5-70) | +25 | 2.5 | %43 (86) | %30 (164) |
| Sekme | %25 (%5-70) | +25 | 0.75 | %39 (76) | %32 (174) |
| Girdap | %0 (%0-49) | 0 | 2 | %33 (75) | %35 (175) |
| Kırılma | %0 (%0-49) | 0 | 1 | %21 (14) | %35 (236) |
| Kumar | %0 (%0-49) | 0 | 2 | %17 (59) | %40 (191) |
| Patlama | %0 (%0-49) | 0 | 2 | %50 (106) | %23 (144) |
| Siper | %0 (%0-49) | 0 | 2.75 | %16 (56) | %40 (194) |
| Vampir | %0 (%0-49) | 0 | 0.5 | %23 (48) | %37 (202) |
| Zincir | %0 (%0-49) | 0 | 2.25 | %49 (125) | %20 (125) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 41 | 1 | 3 | 0 | 0 | 18 | 14 | 8 | 2 | 3 | Tükürücü 13, Yürüyen 12, Dev 6 |
| orta | 41 | 20 | 15 | 0 | 0 | 3 | 41 | 14 | 3 | 15 | Tükürücü 24, Rakibin mermisi 13, Dev 7 |
| iyi | 10 | 8 | 25 | 0 | 0 | 0 | 13 | 3 | 2 | 25 | Rakibin mermisi 12, Rakibin zehri 10, Rakibin bıçağı 6 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %0 (%0-43), ulaşma %0 | %0 (%0-43), ulaşma %40 | %80 (%38-96), ulaşma %100 |
| Sütunlar | %0 (%0-43), ulaşma %0 | %60 (%23-88), ulaşma %60 | %80 (%38-96), ulaşma %100 |
| Bataklık | %0 (%0-43), ulaşma %20 | %20 (%4-62), ulaşma %40 | %60 (%23-88), ulaşma %100 |
| Fırtına | %20 (%4-62), ulaşma %20 | %40 (%12-77), ulaşma %60 | %80 (%38-96), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %0 (%0-66) | %100 (%34-100) |
| 1 | %0 (%0-66) | %100 (%34-100) |
| 3 | %0 (%0-66) | %100 (%34-100) |
| 5 | %0 (%0-66) | %100 (%34-100) |
| 8 | %0 (%0-66) | %50 (%9-91) |
