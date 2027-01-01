# Denge raporu

Mod **kisa**, tohum **1**, **572** run, oyun özeti `c6a5d7ab87ec`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma; Mızrak döngünün dışında.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 72 | %44 (%34-56) | %44 | %100 | 15.9 |
| orta | 72 | %74 (%62-82) | %74 | %100 | 19.2 |
| iyi | 72 | %100 (%95-100) | %100 | %100 | 21.5 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Mızrak | Toplam |
|---|---|---|---|---|---|---|---|
| Çivi | %0 | %50 ▼ | %50 ▼ | %0 ▲ | %50 ▲ | %0 | %25 |
| Saçma | %0 ▲ | %100 | %0 ▲ | %100 ▼ | %100 ▼ | %50 | %58 |
| Testere | %50 ▲ | %0 ▼ | %100 | %100 ▲ | %50 ▼ | %50 | %58 |
| Dalga | %0 ▼ | %0 ▲ | %0 ▼ | %0 | %50 ▲ | %50 | %17 |
| Mayın | %50 ▼ | %100 ▲ | %50 ▲ | %50 ▼ | %100 | %100 | %75 |
| Mızrak | %0 | %50 | %100 | %0 | %50 | %0 | %33 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Mızrak | Toplam |
|---|---|---|---|---|---|---|---|
| Çivi | %50 | %0 ▼ | %0 ▼ | %50 ▲ | %100 ▲ | %100 | %50 |
| Saçma | %50 ▲ | %50 | %100 ▲ | %100 ▼ | %100 ▼ | %50 | %75 |
| Testere | %50 ▲ | %100 ▼ | %50 | %100 ▲ | %50 ▼ | %100 | %75 |
| Dalga | %50 ▼ | %100 ▲ | %100 ▼ | %100 | %50 ▲ | %100 | %83 |
| Mayın | %100 ▼ | %50 ▲ | %100 ▲ | %100 ▼ | %100 | %50 | %83 |
| Mızrak | %100 | %50 | %50 | %100 | %100 | %50 | %75 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Mızrak | Toplam |
|---|---|---|---|---|---|---|---|
| Çivi | %100 | %100 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %100 | %100 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %100 ▼ | %100 ▼ | %100 | %100 |
| Testere | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 ▼ | %100 | %100 |
| Dalga | %100 ▼ | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 | %100 |
| Mayın | %100 ▼ | %100 ▲ | %100 ▲ | %100 ▼ | %100 | %100 | %100 |
| Mızrak | %100 | %100 | %100 | %100 | %100 | %100 | %100 |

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

| Bot | Karşılık silahıyla | Nötr silahla | Aynı silahla | Zayıf silahla |
|---|---|---|---|---|
| acemi | %40 (%22-61) | %45 (%26-66) | %50 (%25-75) | %45 (%26-66) |
| orta | %75 (%53-89) | %80 (%58-92) | %67 (%39-86) | %70 (%48-85) |
| iyi | %100 (%84-100) | %100 (%84-100) | %100 (%76-100) | %100 (%84-100) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %58 (%42-73) | %58 | %61 (%45-75) |
| Saçma | %78 (%62-88) | %78 | %69 (%53-82) |
| Testere | %78 (%62-88) | %78 | %72 (%56-84) |
| Dalga | %67 (%50-80) | %67 | %78 (%62-88) |
| Mayın | %86 (%71-94) | %86 | %83 (%68-92) |
| Mızrak | %69 (%53-82) | %69 | %72 (%56-84) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 2 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 72 | %42 (%31-53) | %75 | %56 | 19.5 |
| iyi | 72 | %68 (%57-78) | %93 | %73 | 21 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Mızrak | Toplam |
|---|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %50 ▼ | %50 ▲ | %50 ▲ | %0 | %25 |
| Saçma | %50 ▲ | %0 | %100 ▲ | %0 ▼ | %0 ▼ | %100 | %42 |
| Testere | %100 ▲ | %0 ▼ | %50 | %50 ▲ | %50 ▼ | %100 | %58 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %50 ▲ | %50 | %33 |
| Mayın | %0 ▼ | %100 ▲ | %100 ▲ | %0 ▼ | %50 | %100 | %58 |
| Mızrak | %50 | %50 | %50 | %0 | %0 | %50 | %33 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Mızrak | Toplam |
|---|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %100 | %67 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %50 ▼ | %50 ▼ | %100 | %83 |
| Testere | %100 ▲ | %100 ▼ | %0 | %50 ▲ | %50 ▼ | %50 | %58 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %100 ▲ | %0 | %33 |
| Mayın | %0 ▼ | %100 ▲ | %100 ▲ | %50 ▼ | %100 | %100 | %75 |
| Mızrak | %50 | %100 | %100 | %100 | %100 | %100 | %92 |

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

| Bot | Karşılık silahıyla | Nötr silahla | Aynı silahla | Zayıf silahla |
|---|---|---|---|---|
| orta | %75 (%53-89) | %50 (%30-70) | %25 (%9-53) | %10 (%3-30) |
| iyi | %95 (%76-99) | %80 (%58-92) | %50 (%25-75) | %40 (%22-61) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %46 (%28-65) | %58 | %38 (%21-57) |
| Saçma | %63 (%43-79) | %92 | %63 (%43-79) |
| Testere | %58 (%39-76) | %79 | %63 (%43-79) |
| Dalga | %33 (%18-53) | %100 | %38 (%21-57) |
| Mayın | %67 (%47-82) | %88 | %58 (%39-76) |
| Mızrak | %63 (%43-79) | %88 | %71 (%51-85) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %50 (%15-85). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 4 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Ayna | %100 (%51-100) | +50 | 2.25 | - (0) | %66 (360) |
| Salgın | %100 (%51-100) | +50 | 1.5 | %88 (103) | %56 (257) |
| Sekme | %100 (%51-100) | +50 | 1.5 | %60 (104) | %68 (256) |
| Gölge Sürüsü | %100 (%51-100) | +50 | 3 | - (0) | %66 (360) |
| Vampir | %100 (%51-100) | +50 | 2.25 | %67 (82) | %65 (278) |
| Buz | %75 (%30-95) | +25 | 2.25 | %60 (107) | %68 (253) |
| Son Nefes | %75 (%30-95) | +25 | 3 | %60 (80) | %67 (280) |
| Çoğalma | %75 (%30-95) | +25 | 2.25 | %77 (209) | %50 (151) |
| Diken | %75 (%30-95) | +25 | 2.25 | %62 (78) | %67 (282) |
| Girdap | %75 (%30-95) | +25 | 2.25 | %64 (121) | %67 (239) |
| İkiz | %75 (%30-95) | +25 | 1.5 | %72 (178) | %59 (182) |
| Ateş İzi | %75 (%30-95) | +25 | 2.25 | %52 (85) | %70 (275) |
| Kırılma | %75 (%30-95) | +25 | 1.5 | %52 (21) | %66 (339) |
| Kumar | %75 (%30-95) | +25 | 2.25 | %47 (93) | %72 (267) |
| Patlama | %75 (%30-95) | +25 | 3 | %79 (183) | %52 (177) |
| Siper | %75 (%30-95) | +25 | 3 | %40 (78) | %73 (282) |
| Hırs | %50 (%15-85) | 0 | 2.5 | %56 (107) | %70 (253) |
| Kalkan | %50 (%15-85) | 0 | 2.25 | %62 (109) | %67 (251) |
| Zehir | %50 (%15-85) | 0 | 1.5 | %75 (173) | %57 (187) |
| Zincir | %50 (%15-85) | 0 | 1.5 | %75 (200) | %54 (160) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 38 | 2 | 0 | 0 | 0 | 4 | 15 | 14 | 5 | 2 | Tükürücü 14, Dev 12, Fitilli 5 |
| orta | 36 | 1 | 24 | 0 | 0 | 1 | 10 | 14 | 9 | 27 | Dev 15, Rakibin zehri 8, Tükürücü 6 |
| iyi | 5 | 0 | 18 | 0 | 0 | 0 | 0 | 5 | 0 | 18 | Rakibin zehri 6, Rakibin mermisi 5, Rakibin yıldırımı 4 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %50 (%19-81), ulaşma %50 | %100 (%61-100), ulaşma %100 | %100 (%61-100), ulaşma %100 |
| Sütunlar | %33 (%10-70), ulaşma %33 | %67 (%30-90), ulaşma %83 | %100 (%61-100), ulaşma %100 |
| Bataklık | %67 (%30-90), ulaşma %67 | %83 (%44-97), ulaşma %83 | %100 (%61-100), ulaşma %100 |
| Fırtına | %0 (%0-39), ulaşma %0 | %83 (%44-97), ulaşma %83 | %100 (%61-100), ulaşma %100 |
| Gece | %50 (%19-81), ulaşma %50 | %100 (%61-100), ulaşma %100 | %100 (%61-100), ulaşma %100 |
| Geçitler | %33 (%10-70), ulaşma %50 | %83 (%44-97), ulaşma %100 | %100 (%61-100), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %0 (%0-66) | %100 (%34-100) |
| 1 | %0 (%0-66) | %100 (%34-100) |
| 3 | %0 (%0-66) | %100 (%34-100) |
| 5 | %50 (%9-91) | %100 (%34-100) |
| 8 | %50 (%9-91) | %100 (%34-100) |
