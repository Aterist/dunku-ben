# Denge raporu

Mod **kisa**, tohum **1**, **444** run, oyun özeti `d21e47680beb`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 50 | %32 (%21-46) | %32 | %100 | 13.6 |
| orta | 50 | %68 (%54-79) | %72 | %94 | 18.8 |
| iyi | 50 | %100 (%93-100) | %100 | %100 | 21 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %0 ▲ | %50 ▲ | %10 |
| Saçma | %0 ▲ | %50 | %0 ▲ | %50 ▼ | %50 ▼ | %30 |
| Testere | %50 ▲ | %50 ▼ | %100 | %50 ▲ | %100 ▼ | %70 |
| Dalga | %0 ▼ | %50 ▲ | %50 ▼ | %50 | %0 ▲ | %30 |
| Mayın | %0 ▼ | %0 ▲ | %50 ▲ | %0 ▼ | %50 | %20 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %50 | %50 ▼ | %50 ▼ | %50 ▲ | %100 ▲ | %60 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %50 ▼ | %50 ▼ | %80 |
| Testere | %100 ▲ | %50 ▼ | %100 | %100 ▲ | %50 ▼ | %80 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %50 | %100 ▲ | %50 |
| Mayın | %0 ▼ | %100 ▲ | %50 ▲ | %100 ▼ | %100 | %70 |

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
| Çivi > Mayın | %83 (%44-97) | %33 (%10-70) | 50 |
| Saçma > Testere | %67 (%30-90) | %67 (%30-90) | 0 |
| Saçma > Çivi | %67 (%30-90) | %50 (%19-81) | 17 |
| Testere > Çivi | %83 (%44-97) | %50 (%19-81) | 33 |
| Testere > Dalga | %83 (%44-97) | %50 (%19-81) | 33 |
| Dalga > Saçma | %83 (%44-97) | %67 (%30-90) | 17 |
| Dalga > Mayın | %67 (%30-90) | %67 (%30-90) | 0 |
| Mayın > Testere | %67 (%30-90) | %83 (%44-97) | -17 |
| Mayın > Saçma | %67 (%30-90) | %67 (%30-90) | 0 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %25 (%11-47) | %50 (%24-76) | %30 (%15-52) |
| orta | %90 (%70-97) | %80 (%49-94) | %40 (%22-61) |
| iyi | %100 (%84-100) | %100 (%72-100) | %100 (%84-100) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %57 (%39-73) | %57 | %53 (%36-70) |
| Saçma | %70 (%52-83) | %70 | %70 (%52-83) |
| Testere | %83 (%66-93) | %83 | %67 (%49-81) |
| Dalga | %60 (%42-75) | %67 | %67 (%49-81) |
| Mayın | %63 (%46-78) | %63 | %77 (%59-88) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 50 | %20 (%11-33) | %56 | %36 | 17.3 |
| iyi | 50 | %62 (%48-74) | %96 | %65 | 20.6 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %0 ▼ | %0 ▲ | %0 ▲ | %0 |
| Saçma | %0 ▲ | %100 | %50 ▲ | %0 ▼ | %0 ▼ | %30 |
| Testere | %0 ▲ | %0 ▼ | %0 | %50 ▲ | %50 ▼ | %20 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %0 ▲ | %20 |
| Mayın | %0 ▼ | %50 ▲ | %50 ▲ | %0 ▼ | %50 | %30 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %50 ▼ | %100 ▲ | %100 ▲ | %60 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %100 ▼ | %0 ▼ | %80 |
| Testere | %100 ▲ | %100 ▼ | %0 | %100 ▲ | %50 ▼ | %70 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %100 ▲ | %40 |
| Mayın | %0 ▼ | %100 ▲ | %50 ▲ | %100 ▼ | %50 | %60 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %50 (%15-85) | %0 (%0-49) | 50 |
| Çivi > Mayın | %50 (%15-85) | %0 (%0-49) | 50 |
| Saçma > Testere | %75 (%30-95) | %50 (%15-85) | 25 |
| Saçma > Çivi | %50 (%15-85) | %25 (%5-70) | 25 |
| Testere > Çivi | %50 (%15-85) | %25 (%5-70) | 25 |
| Testere > Dalga | %75 (%30-95) | %0 (%0-49) | 75 |
| Dalga > Saçma | %100 (%51-100) | %50 (%15-85) | 50 |
| Dalga > Mayın | %50 (%15-85) | %50 (%15-85) | 0 |
| Mayın > Testere | %50 (%15-85) | %50 (%15-85) | 0 |
| Mayın > Saçma | %75 (%30-95) | %0 (%0-49) | 75 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %30 (%15-52) | %30 (%11-60) | %5 (%1-24) |
| iyi | %95 (%76-99) | %30 (%11-60) | %45 (%26-66) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %30 (%15-52) | %60 | %20 (%8-42) |
| Saçma | %55 (%34-74) | %75 | %70 (%48-85) |
| Testere | %45 (%26-66) | %90 | %30 (%15-52) |
| Dalga | %30 (%15-52) | %85 | %45 (%26-66) |
| Mayın | %45 (%26-66) | %70 | %40 (%22-61) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %50 (%15-85). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Ayna | %75 (%30-95) | +25 | 2 | - (0) | %56 (250) |
| Son Nefes | %75 (%30-95) | +25 | 2.75 | %52 (58) | %58 (192) |
| Çoğalma | %75 (%30-95) | +25 | 2.25 | %66 (136) | %45 (114) |
| Gölge Sürüsü | %75 (%30-95) | +25 | 2.25 | - (0) | %56 (250) |
| Diken | %50 (%15-85) | 0 | 3 | %60 (55) | %55 (195) |
| Hırs | %50 (%15-85) | 0 | 2.75 | %53 (68) | %58 (182) |
| İkiz | %50 (%15-85) | 0 | 1 | %60 (115) | %53 (135) |
| Kumar | %50 (%15-85) | 0 | 1.25 | %45 (55) | %59 (195) |
| Patlama | %50 (%15-85) | 0 | 3 | %73 (116) | %42 (134) |
| Siper | %50 (%15-85) | 0 | 3 | %22 (55) | %66 (195) |
| Salgın | %50 (%15-85) | 0 | 2.25 | %72 (72) | %50 (178) |
| Vampir | %50 (%15-85) | 0 | 1.5 | %44 (48) | %59 (202) |
| Zehir | %50 (%15-85) | 0 | 2.75 | %64 (144) | %46 (106) |
| Buz | %25 (%5-70) | -25 | 2.75 | %50 (74) | %59 (176) |
| Girdap | %25 (%5-70) | -25 | 1.5 | %58 (74) | %56 (176) |
| Ateş İzi | %25 (%5-70) | -25 | 1.25 | %52 (52) | %58 (198) |
| Kalkan | %25 (%5-70) | -25 | 2.5 | %51 (96) | %60 (154) |
| Kırılma | %25 (%5-70) | -25 | 1.5 | %40 (15) | %57 (235) |
| Sekme | %25 (%5-70) | -25 | 2.5 | %55 (92) | %57 (158) |
| Zincir | %25 (%5-70) | -25 | 2 | %66 (134) | %46 (116) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 34 | 0 | 0 | 0 | 0 | 8 | 13 | 11 | 2 | 0 | Tükürücü 11, Dev 9, Yürüyen 6 |
| orta | 34 | 2 | 20 | 0 | 0 | 1 | 11 | 13 | 6 | 25 | Dev 18, Tükürücü 11, Rakibin mermisi 7 |
| iyi | 2 | 0 | 17 | 0 | 0 | 0 | 1 | 0 | 0 | 18 | Rakibin mermisi 5, Rakibin zehri 5, Rakibin birikintisi 2 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %60 (%23-88), ulaşma %60 | %40 (%12-77), ulaşma %80 | %80 (%38-96), ulaşma %100 |
| Sütunlar | %20 (%4-62), ulaşma %20 | %40 (%12-77), ulaşma %60 | %100 (%57-100), ulaşma %100 |
| Bataklık | %40 (%12-77), ulaşma %60 | %60 (%23-88), ulaşma %60 | %100 (%57-100), ulaşma %100 |
| Fırtına | %20 (%4-62), ulaşma %20 | %40 (%12-77), ulaşma %60 | %80 (%38-96), ulaşma %100 |
| Gece | %60 (%23-88), ulaşma %60 | %40 (%12-77), ulaşma %80 | %80 (%38-96), ulaşma %100 |
| Geçitler | %20 (%4-62), ulaşma %40 | %40 (%12-77), ulaşma %80 | %100 (%57-100), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %50 (%9-91) | %100 (%34-100) |
| 1 | %50 (%9-91) | %100 (%34-100) |
| 3 | %100 (%34-100) | %100 (%34-100) |
| 5 | %50 (%9-91) | %100 (%34-100) |
| 8 | %0 (%0-66) | %100 (%34-100) |
