# Denge raporu

Mod **uzun**, tohum **1**, **1880** run, oyun özeti `c25986fabe39`.

Karşılık döngüsü: Çivi > Dalga ve Mayın; Saçma > Testere ve Çivi; Testere > Çivi ve Dalga; Dalga > Saçma ve Mayın; Mayın > Testere ve Saçma.

**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.

**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.

## 1. İlk rakip

Rakip her silahta aynı build'i taşır: Çoğalma 1, Sekme 1, 2400 can, nesil 0. Arena: Meydan. Hücre başına 8 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| acemi | 200 | %40 (%33-46) | %41 | %98 | 13.1 |
| orta | 200 | %68 (%61-74) | %72 | %95 | 17.2 |
| iyi | 200 | %99 (%96-99) | %100 | %99 | 19.2 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**acemi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %38 | %0 ▼ | %38 ▼ | %25 ▲ | %38 ▲ | %28 |
| Saçma | %50 ▲ | %38 | %13 ▲ | %13 ▼ | %13 ▼ | %25 |
| Testere | %50 ▲ | %63 ▼ | %50 | %63 ▲ | %100 ▼ | %65 |
| Dalga | %0 ▼ | %75 ▲ | %50 ▼ | %75 | %50 ▲ | %50 |
| Mayın | %13 ▼ | %38 ▲ | %50 ▲ | %25 ▼ | %25 | %30 |

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %38 | %38 ▼ | %50 ▼ | %38 ▲ | %63 ▲ | %45 |
| Saçma | %63 ▲ | %88 | %50 ▲ | %88 ▼ | %75 ▼ | %73 |
| Testere | %100 ▲ | %88 ▼ | %63 | %75 ▲ | %75 ▼ | %80 |
| Dalga | %38 ▼ | %100 ▲ | %63 ▼ | %88 | %100 ▲ | %78 |
| Mayın | %38 ▼ | %75 ▲ | %63 ▲ | %63 ▼ | %88 | %65 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %100 | %100 ▼ | %100 ▼ | %100 ▲ | %100 ▲ | %100 |
| Saçma | %100 ▲ | %100 | %100 ▲ | %100 ▼ | %100 ▼ | %100 |
| Testere | %100 ▲ | %100 ▼ | %100 | %88 ▲ | %100 ▼ | %98 |
| Dalga | %100 ▼ | %100 ▲ | %100 ▼ | %100 | %100 ▲ | %100 |
| Mayın | %75 ▼ | %100 ▲ | %100 ▲ | %100 ▼ | %100 | %95 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %54 (%35-72) | %46 (%28-65) | 8 |
| Çivi > Mayın | %67 (%47-82) | %42 (%24-61) | 25 |
| Saçma > Testere | %54 (%35-72) | %83 (%64-93) | -29 |
| Saçma > Çivi | %71 (%51-85) | %46 (%28-65) | 25 |
| Testere > Çivi | %83 (%64-93) | %63 (%43-79) | 21 |
| Testere > Dalga | %75 (%55-88) | %71 (%51-85) | 4 |
| Dalga > Saçma | %92 (%74-98) | %67 (%47-82) | 25 |
| Dalga > Mayın | %83 (%64-93) | %63 (%43-79) | 21 |
| Mayın > Testere | %71 (%51-85) | %92 (%74-98) | -21 |
| Mayın > Saçma | %71 (%51-85) | %63 (%43-79) | 8 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| acemi | %45 (%35-56) | %45 (%31-60) | %31 (%22-42) |
| orta | %73 (%62-81) | %73 (%57-84) | %61 (%50-71) |
| iyi | %99 (%93-100) | %100 (%91-100) | %98 (%91-99) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %57 (%49-66) | %57 | %60 (%51-68) |
| Saçma | %66 (%57-74) | %66 | %73 (%65-80) |
| Testere | %81 (%73-87) | %81 | %66 (%57-74) |
| Dalga | %76 (%67-83) | %82 | %69 (%60-77) |
| Mayın | %63 (%54-71) | %67 | %75 (%67-82) |

## 2. Gelişmiş rakip

Rakip her silahta aynı build'i taşır: Çoğalma 3, Zehir 3, Salgın 3, Patlama 3, Zincir 3, Sekme 3, 5000 can, nesil 3. Arena: Meydan. Hücre başına 8 run.

| Bot | Run | Kazanma | Rakibe ulaşma | Ulaşınca kazanma | Ort. seviye |
|---|---|---|---|---|---|
| orta | 200 | %18 (%13-23) | %54 | %33 | 15.2 |
| iyi | 200 | %46 (%39-53) | %94 | %49 | 18.6 |

Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.

**orta**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %0 ▼ | %25 ▼ | %38 ▲ | %0 ▲ | %13 |
| Saçma | %25 ▲ | %25 | %38 ▲ | %0 ▼ | %0 ▼ | %18 |
| Testere | %75 ▲ | %13 ▼ | %0 | %13 ▲ | %0 ▼ | %20 |
| Dalga | %0 ▼ | %63 ▲ | %0 ▼ | %0 | %25 ▲ | %18 |
| Mayın | %0 ▼ | %50 ▲ | %38 ▲ | %0 ▼ | %13 | %20 |

**iyi**

| Oyuncu \ Rakip | Çivi | Saçma | Testere | Dalga | Mayın | Toplam |
|---|---|---|---|---|---|---|
| Çivi | %0 | %13 ▼ | %63 ▼ | %88 ▲ | %75 ▲ | %48 |
| Saçma | %25 ▲ | %88 | %88 ▲ | %50 ▼ | %25 ▼ | %55 |
| Testere | %100 ▲ | %13 ▼ | %0 | %75 ▲ | %50 ▼ | %48 |
| Dalga | %0 ▼ | %100 ▲ | %0 ▼ | %0 | %75 ▲ | %35 |
| Mayın | %0 ▼ | %88 ▲ | %88 ▲ | %25 ▼ | %25 | %45 |

Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.

| Kenar | Güçlü taraf kazanma | Zayıf taraf kazanma | Fark (puan) |
|---|---|---|---|
| Çivi > Dalga | %63 (%39-82) | %0 (%0-19) | 63 |
| Çivi > Mayın | %38 (%18-61) | %0 (%0-19) | 38 |
| Saçma > Testere | %63 (%39-82) | %13 (%3-36) | 50 |
| Saçma > Çivi | %25 (%10-49) | %6 (%1-28) | 19 |
| Testere > Çivi | %88 (%64-97) | %44 (%23-67) | 44 |
| Testere > Dalga | %44 (%23-67) | %0 (%0-19) | 44 |
| Dalga > Saçma | %81 (%57-93) | %25 (%10-49) | 56 |
| Dalga > Mayın | %50 (%28-72) | %13 (%3-36) | 38 |
| Mayın > Testere | %63 (%39-82) | %25 (%10-49) | 38 |
| Mayın > Saçma | %69 (%44-86) | %13 (%3-36) | 56 |

| Bot | Karşılık silahıyla | Aynı silahla | Zayıf silahla |
|---|---|---|---|
| orta | %36 (%27-47) | %8 (%3-20) | %4 (%1-10) |
| iyi | %80 (%70-87) | %23 (%12-38) | %24 (%16-34) |

Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):

| Silah | Oyuncunun elinde kazanma | Rakibe ulaşma | Rakibin elindeyken oyuncu kazanma |
|---|---|---|---|
| Çivi | %30 (%21-41) | %66 | %23 (%15-33) |
| Saçma | %36 (%27-47) | %71 | %45 (%35-56) |
| Testere | %34 (%24-45) | %89 | %34 (%24-45) |
| Dalga | %26 (%18-37) | %79 | %29 (%20-39) |
| Mayın | %33 (%23-43) | %64 | %29 (%20-39) |

## 3. Yükseltmeler

Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma %55 (%34-74). "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına 20 run.

| Yükseltme | Öncelik verince kazanma | Tabandan fark (puan) | Ort. düzey | Matriste alanlar | Matriste almayanlar |
|---|---|---|---|---|---|
| Vampir | %75 (%53-89) | +20 | 2.25 | %53 (189) | %54 (811) |
| Patlama | %70 (%48-85) | +15 | 2.1 | %68 (462) | %42 (538) |
| Son Nefes | %65 (%43-82) | +10 | 2.3 | %51 (229) | %55 (771) |
| Çoğalma | %60 (%39-78) | +5 | 2.1 | %64 (565) | %41 (435) |
| Diken | %60 (%39-78) | +5 | 2 | %53 (199) | %54 (801) |
| Kalkan | %60 (%39-78) | +5 | 2.25 | %52 (346) | %55 (654) |
| Hırs | %55 (%34-74) | 0 | 2.35 | %50 (269) | %55 (731) |
| İkiz | %55 (%34-74) | 0 | 2.05 | %61 (461) | %47 (539) |
| Kumar | %55 (%34-74) | 0 | 2.2 | %43 (233) | %57 (767) |
| Siper | %55 (%34-74) | 0 | 2.05 | %29 (206) | %60 (794) |
| Girdap | %50 (%30-70) | -5 | 2.3 | %53 (321) | %54 (679) |
| Salgın | %50 (%30-70) | -5 | 1.6 | %71 (243) | %48 (757) |
| Zincir | %50 (%30-70) | -5 | 2.45 | %63 (547) | %43 (453) |
| Buz | %45 (%26-66) | -10 | 2.75 | %54 (291) | %54 (709) |
| Sekme | %45 (%26-66) | -10 | 1.85 | %52 (339) | %55 (661) |
| Zehir | %45 (%26-66) | -10 | 2.4 | %62 (527) | %44 (473) |
| Ateş İzi | %40 (%22-61) | -15 | 2.3 | %45 (228) | %56 (772) |
| Kırılma | %35 (%18-57) | -20 | 1.6 | %43 (56) | %55 (944) |

Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.

## 4. Ölümler

Silah matrisindeki (iki kademe birlikte) kaybedilen run'lar: nerede, kaçıncı dakikada, kim öldürdü.

| Bot | Sürüde | Yoklamada | Rakipte | Zaman aşımı | 0-1 dk | 1-2 | 2-3 | 3-4 | 4-5 | 5+ | En çok öldüren |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acemi | 110 | 9 | 2 | 0 | 0 | 46 | 43 | 24 | 6 | 2 | Tükürücü 59, Dev 16, Yürüyen 15 |
| orta | 112 | 38 | 79 | 0 | 0 | 13 | 77 | 43 | 17 | 79 | Tükürücü 53, Rakibin mermisi 33, Dev 32 |
| iyi | 8 | 5 | 98 | 0 | 0 | 0 | 7 | 3 | 3 | 98 | Rakibin zehri 39, Rakibin mermisi 31, Rakibin bıçağı 12 |

## 5. Arenalar

İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).

| Arena | acemi | orta | iyi |
|---|---|---|---|
| Meydan | %20 (%8-42), ulaşma %30 | %55 (%34-74), ulaşma %75 | %90 (%70-97), ulaşma %100 |
| Sütunlar | %30 (%15-52), ulaşma %35 | %60 (%39-78), ulaşma %75 | %100 (%84-100), ulaşma %100 |
| Bataklık | %30 (%15-52), ulaşma %40 | %30 (%15-52), ulaşma %60 | %95 (%76-99), ulaşma %100 |
| Fırtına | %20 (%8-42), ulaşma %25 | %65 (%43-82), ulaşma %80 | %95 (%76-99), ulaşma %100 |

## 6. Nesil

Oyunun ilk rakibinin build'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.

| Nesil | Orta bot | İyi bot |
|---|---|---|
| 0 | %50 (%24-76) | %90 (%60-98) |
| 1 | %30 (%11-60) | %80 (%49-94) |
| 3 | %50 (%24-76) | %100 (%72-100) |
| 5 | %30 (%11-60) | %100 (%72-100) |
| 8 | %30 (%11-60) | %70 (%40-89) |

## 7. Zincir

Gerçek oyundaki gibi art arda run: kazanan build bir sonraki rakip olur, rakibin canı ve arena oyunun kuralıyla değişir. "karsilik" her run'da rakibi yenen iki silahtan birini seçer, "sabit" hep aynı silahla oynar. Parantez içi o nesildeki rakibin ortalama canıdır.

| Bot / silah seçimi | Zincir x run | Varılan nesil (ort.) | Rakip nesline göre kazanma |
|---|---|---|---|
| iyi/karsilik | 4 x 10 | 7.8 | 0: %100 n=4 (2400) · 1: %100 n=4 (3240) · 2: %100 n=4 (4011) · 3: %100 n=4 (5302) · 4: %80 n=5 (5135) · 5: %57 n=7 (6389) · 6: %57 n=7 (6370) · 7: %75 n=4 (6266) · 8: %0 n=1 (9095) |
| iyi/sabit | 4 x 10 | 2.5 | 0: %100 n=4 (2400) · 1: %23 n=13 (3240) · 2: %6 n=16 (4374) · 3: %50 n=2 (5905) · 4: %25 n=4 (7972) · 5: %0 n=1 (10762) |
| orta/karsilik | 4 x 10 | 4.5 | 0: %100 n=4 (2400) · 1: %80 n=5 (3240) · 2: %67 n=6 (4158) · 3: %30 n=10 (4330) · 4: %22 n=9 (5274) · 5: %25 n=4 (5432) · 6: %0 n=2 (5378) |
| orta/sabit | 4 x 10 | 2.3 | 0: %33 n=12 (2400) · 1: %15 n=13 (2683) · 2: %13 n=8 (4374) · 3: %25 n=4 (5905) · 4: %33 n=3 (7972) |
