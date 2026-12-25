# Denge raporu

Mod **kisa**, tohum **1**, **406** run, oyun özeti `30f4c8ada293`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %34 (%22-48) | %36 | %94 | 12.5 |
| orta | 50 | %64 (%50-76) | %68 | %94 | 16.8 |
| iyi | 50 | %98 (%90-100) | %100 | %98 | 18.9 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %50 ▼ | %0 ▲ | %50 ▲ | %20 |
| Saçma | %100 ▲ | %50 | %0 ▲ | %50 ▼ | %0 ▼ | %40 |
| Testere | %50 ▲ | %50 ▼ | %50 | %50 ▲ | %50 ▼ | %50 |
| Dalga | %0 ▼ | %50 ▲ | %50 ▼ | %50 | %0 ▲ | %30 |
| Mayın | %0 ▼ | %0 ▲ | %100 ▲ | %0 ▼ | %50 | %30 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %50 ▼ | %50 ▲ | %50 ▲ | %40 |
| Saçma | %100 ▲ | %100 | %50 ▲ | %100 ▼ | %50 ▼ | %80 |
| Testere | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 ▼ | %100 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %50 | %100 ▲ | %50 |
| Mayın | %0 ▼ | %100 ▲ | %100 ▲ | %0 ▼ | %50 | %50 |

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
| Çivi > Dalga | %50 (%19-81) | %33 (%10-70) | 17 |
| Çivi > Mayın | %67 (%30-90) | %17 (%3-56) | 50 |
| Saçma > Testere | %50 (%19-81) | %83 (%44-97) | -33 |
| Saçma > Çivi | %100 (%61-100) | %50 (%19-81) | 50 |
| Testere > Çivi | %83 (%44-97) | %67 (%30-90) | 17 |
| Testere > Dalga | %83 (%44-97) | %50 (%19-81) | 33 |
| Dalga > Saçma | %83 (%44-97) | %83 (%44-97) | 0 |
| Dalga > Mayın | %67 (%30-90) | %33 (%10-70) | 33 |
| Mayın > Testere | %100 (%61-100) | %83 (%44-97) | 17 |
| Mayın > Saçma | %67 (%30-90) | %50 (%19-81) | 17 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %40 (%22-61) | %40 (%17-69) | %25 (%11-47) |
| orta | %85 (%64-95) | %60 (%31-83) | %45 (%26-66) |
| iyi | %100 (%84-100) | %100 (%72-100) | %95 (%76-99) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %53 (%36-70) | %53 | %53 (%36-70) |
| Saçma | %73 (%56-86) | %73 | %73 (%56-86) |
| Testere | %83 (%66-93) | %83 | %70 (%52-83) |
| Dalga | %60 (%42-75) | %70 | %63 (%46-78) |
| Mayın | %57 (%39-73) | %60 | %67 (%49-81) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %10 (%4-21) | %54 | %19 | 15.4 |
| iyi | 50 | %32 (%21-46) | %88 | %36 | 17.9 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %100 ▲ | %0 ▲ | %20 |
| Saçma | %0 ▲ | %0 | %0 ▲ | %0 ▼ | %0 ▼ | %0 |
| Testere | %50 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %10 |
| Dalga | %0 ▼ | %50 ▲ | %0 ▼ | %0 | %0 ▲ | %10 |
| Mayın | %0 ▼ | %50 ▲ | %0 ▲ | %0 ▼ | %0 | %10 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %0 ▼ | %50 ▲ | %100 ▲ | %40 |
| Saçma | %50 ▲ | %100 | %100 ▲ | %50 ▼ | %0 ▼ | %60 |
| Testere | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %20 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %100 ▲ | %0 ▲ | %0 ▼ | %0 | %20 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %75 (%30-95) | %0 (%0-49) | 75 |
| Çivi > Mayın | %50 (%15-85) | %0 (%0-49) | 50 |
| Saçma > Testere | %50 (%15-85) | %0 (%0-49) | 50 |
| Saçma > Çivi | %25 (%5-70) | %25 (%5-70) | 0 |
| Testere > Çivi | %75 (%30-95) | %0 (%0-49) | 75 |
| Testere > Dalga | %0 (%0-49) | %0 (%0-49) | 0 |
| Dalga > Saçma | %75 (%30-95) | %25 (%5-70) | 50 |
| Dalga > Mayın | %0 (%0-49) | %0 (%0-49) | 0 |
| Mayın > Testere | %0 (%0-49) | %0 (%0-49) | 0 |
| Mayın > Saçma | %75 (%30-95) | %0 (%0-49) | 75 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %25 (%11-47) | %0 (%0-28) | %0 (%0-16) |
| iyi | %60 (%39-78) | %20 (%6-51) | %10 (%3-30) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %30 (%15-52) | %70 | %20 (%8-42) |
| Saçma | %30 (%15-52) | %60 | %45 (%26-66) |
| Testere | %15 (%5-36) | %90 | %10 (%3-30) |
| Dalga | %15 (%5-36) | %65 | %20 (%8-42) |
| Mayın | %15 (%5-36) | %70 | %10 (%3-30) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %50 (%15-85). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Diken | %75 (%30-95) | +25 | 2.25 | %50 (60) | %47 (190) |
| Patlama | %75 (%30-95) | +25 | 2.25 | %60 (109) | %38 (141) |
| Vampir | %75 (%30-95) | +25 | 0.75 | %37 (51) | %50 (199) |
| Son Nefes | %50 (%15-85) | 0 | 2.75 | %47 (58) | %48 (192) |
| Çoğalma | %50 (%15-85) | 0 | 3 | %55 (139) | %39 (111) |
| Girdap | %50 (%15-85) | 0 | 2 | %43 (82) | %50 (168) |
| Hırs | %50 (%15-85) | 0 | 2.25 | %47 (66) | %48 (184) |
| İkiz | %50 (%15-85) | 0 | 1.25 | %54 (114) | %43 (136) |
| Ateş İzi | %50 (%15-85) | 0 | 2.25 | %37 (46) | %50 (204) |
| Siper | %50 (%15-85) | 0 | 3 | %33 (55) | %52 (195) |
| Salgın | %50 (%15-85) | 0 | 2.25 | %59 (61) | %44 (189) |
| Sekme | %50 (%15-85) | 0 | 1 | %47 (81) | %48 (169) |
| Zehir | %50 (%15-85) | 0 | 3 | %55 (138) | %38 (112) |
| Buz | %25 (%5-70) | -25 | 2.75 | %45 (73) | %49 (177) |
| Kalkan | %25 (%5-70) | -25 | 3 | %46 (87) | %48 (163) |
| Kırılma | %25 (%5-70) | -25 | 0.75 | %50 (12) | %47 (238) |
| Kumar | %25 (%5-70) | -25 | 2.5 | %44 (62) | %49 (188) |
| Zincir | %25 (%5-70) | -25 | 2.5 | %59 (133) | %35 (117) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 30 | 2 | 1 | 0 | 0 | 11 | 12 | 7 | 2 | 1 | Tükürücü 15, Dev 5, Fitilli 5 |
| orta | 27 | 12 | 24 | 0 | 0 | 2 | 20 | 11 | 6 | 24 | Rakibin zehri 14, Tükürücü 14, Dev 11 |
| iyi | 4 | 2 | 29 | 0 | 0 | 0 | 5 | 1 | 0 | 29 | Rakibin zehri 15, Rakibin bıçağı 8, Rakibin mermisi 6 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %20 (%4-62), ulaşma %20 | %60 (%23-88), ulaşma %100 | %80 (%38-96), ulaşma %100 |
| Sütunlar | %0 (%0-43), ulaşma %0 | %40 (%12-77), ulaşma %80 | %100 (%57-100), ulaşma %100 |
| Bataklık | %20 (%4-62), ulaşma %40 | %20 (%4-62), ulaşma %60 | %80 (%38-96), ulaşma %100 |
| Fırtına | %60 (%23-88), ulaşma %60 | %60 (%23-88), ulaşma %80 | %100 (%57-100), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %50 (%9-91) | %100 (%34-100) |
| 1 | %0 (%0-66) | %100 (%34-100) |
| 3 | %50 (%9-91) | %100 (%34-100) |
| 5 | %50 (%9-91) | %100 (%34-100) |
| 8 | %0 (%0-66) | %100 (%34-100) |
