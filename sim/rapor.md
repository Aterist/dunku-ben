# Denge raporu

Mod **kisa**, tohum **1**, **406** run, oyun özeti `2986f396f193`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %16 (%8-29) | %20 | %80 | 10.8 |
| orta | 50 | %52 (%39-65) | %56 | %93 | 16 |
| iyi | 50 | %100 (%93-100) | %100 | %100 | 18.9 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %50 ▼ | %0 ▲ | %50 ▲ | %20 |
| Saçma | %0 ▲ | %0 | %0 ▲ | %0 ▼ | %0 ▼ | %0 |
| Testere | %0 ▲ | %0 ▼ | %0 | %50 ▲ | %50 ▼ | %20 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %0 ▲ | %50 ▲ | %0 ▼ | %50 | %20 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %50 ▼ | %0 ▲ | %50 ▲ | %20 |
| Saçma | %50 ▲ | %50 | %100 ▲ | %50 ▼ | %0 ▼ | %50 |
| Testere | %100 ▲ | %50 ▼ | %100 | %100 ▲ | %50 ▼ | %80 |
| Dalga | %0 ▼ | %100 ▲ | %50 ▼ | %50 | %100 ▲ | %60 |
| Mayın | %0 ▼ | %100 ▲ | %50 ▲ | %50 ▼ | %50 | %50 |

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
| Çivi > Dalga | %33 (%10-70) | %33 (%10-70) | 0 |
| Çivi > Mayın | %67 (%30-90) | %33 (%10-70) | 33 |
| Saçma > Testere | %67 (%30-90) | %50 (%19-81) | 17 |
| Saçma > Çivi | %50 (%19-81) | %33 (%10-70) | 17 |
| Testere > Çivi | %67 (%30-90) | %67 (%30-90) | 0 |
| Testere > Dalga | %83 (%44-97) | %50 (%19-81) | 33 |
| Dalga > Saçma | %100 (%61-100) | %50 (%19-81) | 50 |
| Dalga > Mayın | %67 (%30-90) | %50 (%19-81) | 17 |
| Mayın > Testere | %67 (%30-90) | %67 (%30-90) | 0 |
| Mayın > Saçma | %67 (%30-90) | %33 (%10-70) | 33 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %25 (%11-47) | %10 (%2-40) | %10 (%3-30) |
| orta | %75 (%53-89) | %50 (%24-76) | %30 (%15-52) |
| iyi | %100 (%84-100) | %100 (%72-100) | %100 (%84-100) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %47 (%30-64) | %47 | %43 (%27-61) |
| Saçma | %50 (%33-67) | %50 | %60 (%42-75) |
| Testere | %67 (%49-81) | %67 | %63 (%46-78) |
| Dalga | %60 (%42-75) | %73 | %53 (%36-70) |
| Mayın | %57 (%39-73) | %57 | %60 (%42-75) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %6 (%2-16) | %44 | %14 | 14.4 |
| iyi | 50 | %30 (%19-44) | %74 | %41 | 16.9 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %50 ▲ | %0 ▲ | %10 |
| Saçma | %0 ▲ | %0 | %0 ▲ | %0 ▼ | %0 ▼ | %0 |
| Testere | %0 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %0 |
| Dalga | %0 ▼ | %50 ▲ | %0 ▼ | %0 | %0 ▲ | %10 |
| Mayın | %0 ▼ | %0 ▲ | %50 ▲ | %0 ▼ | %0 | %10 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %0 ▼ | %50 ▲ | %50 ▲ | %30 |
| Saçma | %50 ▲ | %100 | %100 ▲ | %50 ▼ | %0 ▼ | %60 |
| Testere | %50 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %10 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %50 | %0 ▲ | %30 |
| Mayın | %0 ▼ | %100 ▲ | %0 ▲ | %0 ▼ | %0 | %20 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %50 (%15-85) | %0 (%0-49) | 50 |
| Çivi > Mayın | %25 (%5-70) | %0 (%0-49) | 25 |
| Saçma > Testere | %50 (%15-85) | %0 (%0-49) | 50 |
| Saçma > Çivi | %25 (%5-70) | %25 (%5-70) | 0 |
| Testere > Çivi | %25 (%5-70) | %0 (%0-49) | 25 |
| Testere > Dalga | %0 (%0-49) | %0 (%0-49) | 0 |
| Dalga > Saçma | %75 (%30-95) | %25 (%5-70) | 50 |
| Dalga > Mayın | %0 (%0-49) | %0 (%0-49) | 0 |
| Mayın > Testere | %25 (%5-70) | %0 (%0-49) | 25 |
| Mayın > Saçma | %50 (%15-85) | %0 (%0-49) | 50 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %15 (%5-36) | %0 (%0-28) | %0 (%0-16) |
| iyi | %50 (%30-70) | %30 (%11-60) | %10 (%3-30) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %20 (%8-42) | %50 | %10 (%3-30) |
| Saçma | %30 (%15-52) | %60 | %40 (%22-61) |
| Testere | %5 (%1-24) | %70 | %15 (%5-36) |
| Dalga | %20 (%8-42) | %60 | %20 (%8-42) |
| Mayın | %15 (%5-36) | %55 | %5 (%1-24) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %0 (%0-49). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Salgın | %75 (%30-95) | +75 | 2.25 | %61 (64) | %34 (186) |
| Buz | %25 (%5-70) | +25 | 2.75 | %36 (72) | %43 (178) |
| Son Nefes | %25 (%5-70) | +25 | 2.75 | %39 (57) | %41 (193) |
| Çoğalma | %25 (%5-70) | +25 | 2.75 | %51 (144) | %27 (106) |
| Hırs | %25 (%5-70) | +25 | 2.25 | %37 (60) | %42 (190) |
| Ateş İzi | %25 (%5-70) | +25 | 2.25 | %24 (45) | %44 (205) |
| Kalkan | %25 (%5-70) | +25 | 2.75 | %48 (87) | %37 (163) |
| Sekme | %25 (%5-70) | +25 | 0.75 | %39 (79) | %42 (171) |
| Zehir | %25 (%5-70) | +25 | 2.25 | %50 (137) | %29 (113) |
| Diken | %0 (%0-49) | 0 | 2 | %36 (64) | %42 (186) |
| Girdap | %0 (%0-49) | 0 | 2 | %38 (78) | %42 (172) |
| İkiz | %0 (%0-49) | 0 | 0.75 | %47 (115) | %36 (135) |
| Kırılma | %0 (%0-49) | 0 | 1 | %15 (13) | %42 (237) |
| Kumar | %0 (%0-49) | 0 | 2 | %21 (61) | %47 (189) |
| Patlama | %0 (%0-49) | 0 | 2 | %59 (98) | %29 (152) |
| Siper | %0 (%0-49) | 0 | 2.75 | %20 (59) | %47 (191) |
| Vampir | %0 (%0-49) | 0 | 0.75 | %31 (49) | %43 (201) |
| Zincir | %0 (%0-49) | 0 | 2.25 | %55 (127) | %26 (123) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 39 | 1 | 2 | 0 | 0 | 14 | 19 | 7 | 0 | 2 | Tükürücü 17, Yürüyen 7, Koşucu 6 |
| orta | 40 | 10 | 21 | 0 | 0 | 2 | 30 | 14 | 4 | 21 | Tükürücü 22, Dev 11, Rakibin mermisi 11 |
| iyi | 5 | 8 | 22 | 0 | 0 | 0 | 11 | 2 | 0 | 22 | Rakibin zehri 14, Rakibin mermisi 7, Rakibin bıçağı 4 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %0 (%0-43), ulaşma %0 | %20 (%4-62), ulaşma %60 | %80 (%38-96), ulaşma %100 |
| Sütunlar | %0 (%0-43), ulaşma %0 | %0 (%0-43), ulaşma %40 | %100 (%57-100), ulaşma %100 |
| Bataklık | %20 (%4-62), ulaşma %40 | %20 (%4-62), ulaşma %40 | %60 (%23-88), ulaşma %100 |
| Fırtına | %20 (%4-62), ulaşma %20 | %40 (%12-77), ulaşma %60 | %80 (%38-96), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %0 (%0-66) | %100 (%34-100) |
| 1 | %0 (%0-66) | %100 (%34-100) |
| 3 | %0 (%0-66) | %100 (%34-100) |
| 5 | %0 (%0-66) | %100 (%34-100) |
| 8 | %0 (%0-66) | %100 (%34-100) |
