# Denge raporu

Mod **kisa**, tohum **1**, **406** run, oyun özeti `a56a2bde2be0`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %34 (%22-48) | %36 | %94 | 12.7 |
| orta | 50 | %66 (%52-78) | %68 | %97 | 16.9 |
| iyi | 50 | %98 (%90-100) | %100 | %98 | 19.1 |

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
| Dalga | %50 ▼ | %100 ▲ | %0 ▼ | %50 | %100 ▲ | %60 |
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
| Çivi > Dalga | %50 (%19-81) | %50 (%19-81) | 0 |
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
| orta | %85 (%64-95) | %60 (%31-83) | %50 (%30-70) |
| iyi | %100 (%84-100) | %100 (%72-100) | %95 (%76-99) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %53 (%36-70) | %53 | %57 (%39-73) |
| Saçma | %73 (%56-86) | %73 | %73 (%56-86) |
| Testere | %83 (%66-93) | %83 | %70 (%52-83) |
| Dalga | %63 (%46-78) | %70 | %63 (%46-78) |
| Mayın | %57 (%39-73) | %60 | %67 (%49-81) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %14 (%7-26) | %54 | %26 | 15.4 |
| iyi | 50 | %36 (%24-50) | %88 | %41 | 17.9 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %100 ▲ | %0 ▲ | %20 |
| Saçma | %0 ▲ | %0 | %0 ▲ | %0 ▼ | %0 ▼ | %0 |
| Testere | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %0 ▼ | %20 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %50 ▲ | %0 ▲ | %0 ▼ | %0 | %10 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %50 ▼ | %50 ▲ | %100 ▲ | %50 |
| Saçma | %0 ▲ | %100 | %50 ▲ | %50 ▼ | %0 ▼ | %40 |
| Testere | %100 ▲ | %0 ▼ | %0 | %100 ▲ | %0 ▼ | %40 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %50 ▲ | %30 |
| Mayın | %0 ▼ | %100 ▲ | %0 ▲ | %0 ▼ | %0 | %20 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %75 (%30-95) | %0 (%0-49) | 75 |
| Çivi > Mayın | %50 (%15-85) | %0 (%0-49) | 50 |
| Saçma > Testere | %25 (%5-70) | %0 (%0-49) | 25 |
| Saçma > Çivi | %0 (%0-49) | %25 (%5-70) | -25 |
| Testere > Çivi | %100 (%51-100) | %25 (%5-70) | 75 |
| Testere > Dalga | %50 (%15-85) | %0 (%0-49) | 50 |
| Dalga > Saçma | %100 (%51-100) | %25 (%5-70) | 75 |
| Dalga > Mayın | %25 (%5-70) | %0 (%0-49) | 25 |
| Mayın > Testere | %0 (%0-49) | %0 (%0-49) | 0 |
| Mayın > Saçma | %75 (%30-95) | %0 (%0-49) | 75 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %35 (%18-57) | %0 (%0-28) | %0 (%0-16) |
| iyi | %65 (%43-82) | %20 (%6-51) | %15 (%5-36) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %35 (%18-57) | %70 | %20 (%8-42) |
| Saçma | %20 (%8-42) | %60 | %50 (%30-70) |
| Testere | %30 (%15-52) | %90 | %10 (%3-30) |
| Dalga | %25 (%11-47) | %65 | %30 (%15-52) |
| Mayın | %15 (%5-36) | %70 | %15 (%5-36) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %50 (%15-85). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Çoğalma | %75 (%30-95) | +25 | 3 | %56 (139) | %41 (111) |
| Patlama | %75 (%30-95) | +25 | 2.25 | %61 (109) | %41 (141) |
| Siper | %75 (%30-95) | +25 | 3 | %33 (55) | %54 (195) |
| Salgın | %75 (%30-95) | +25 | 2.25 | %62 (61) | %46 (189) |
| Vampir | %75 (%30-95) | +25 | 0.75 | %39 (51) | %52 (199) |
| Son Nefes | %50 (%15-85) | 0 | 2.75 | %47 (58) | %51 (192) |
| Diken | %50 (%15-85) | 0 | 2.25 | %52 (60) | %49 (190) |
| Girdap | %50 (%15-85) | 0 | 2 | %48 (82) | %51 (168) |
| Hırs | %50 (%15-85) | 0 | 2.25 | %50 (66) | %49 (184) |
| İkiz | %50 (%15-85) | 0 | 1.25 | %58 (114) | %43 (136) |
| Ateş İzi | %50 (%15-85) | 0 | 2.25 | %41 (46) | %51 (204) |
| Sekme | %50 (%15-85) | 0 | 1 | %51 (81) | %49 (169) |
| Zehir | %50 (%15-85) | 0 | 3 | %56 (138) | %42 (112) |
| Buz | %25 (%5-70) | -25 | 2.75 | %51 (73) | %49 (177) |
| Kalkan | %25 (%5-70) | -25 | 3 | %47 (87) | %51 (163) |
| Kırılma | %25 (%5-70) | -25 | 0.75 | %58 (12) | %49 (238) |
| Kumar | %25 (%5-70) | -25 | 2.5 | %44 (62) | %52 (188) |
| Zincir | %25 (%5-70) | -25 | 2.5 | %59 (133) | %39 (117) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 30 | 2 | 1 | 0 | 0 | 11 | 12 | 7 | 2 | 1 | Tükürücü 15, Dev 5, Fitilli 5 |
| orta | 27 | 12 | 21 | 0 | 0 | 2 | 20 | 11 | 6 | 21 | Tükürücü 14, Dev 11, Rakibin zehri 10 |
| iyi | 4 | 2 | 27 | 0 | 0 | 0 | 5 | 1 | 0 | 27 | Rakibin zehri 12, Rakibin mermisi 8, Rakibin bıçağı 6 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %20 (%4-62), ulaşma %20 | %80 (%38-96), ulaşma %100 | %80 (%38-96), ulaşma %100 |
| Sütunlar | %0 (%0-43), ulaşma %0 | %40 (%12-77), ulaşma %80 | %100 (%57-100), ulaşma %100 |
| Bataklık | %20 (%4-62), ulaşma %40 | %20 (%4-62), ulaşma %60 | %100 (%57-100), ulaşma %100 |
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
