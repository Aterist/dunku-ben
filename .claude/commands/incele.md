---
description: Değişikliği, kodu yazmamış ayrı bir ajana inceletir
argument-hint: [dal veya commit aralığı]
---
Bu daldaki değişikliği bağımsız bir ajana inceletir. Kendi yazdığın kodu kendin onaylama.

1. Aralığı belirle: `$ARGUMENTS` verilmişse o, yoksa `git merge-base origin/main HEAD` ile `HEAD` arası (commit edilmemiş değişiklik varsa onu da kat).
2. `inceleyici` ajanını başlat. Ona **yalnızca** şunları ver: commit aralığı ve değişikliğin amacı tek cümleyle. Nasıl yazdığını, neden öyle yaptığını, hangi sorunlarla uğraştığını anlatma; ajan kodu görerek karar versin. Bu konuşmanın geçmişini aktarma.
3. Ajanın raporunu kullanıcıya olduğu gibi göster. Bulguları yumuşatma, eleme.
4. "Engel" bulgularını düzelt, `npm test` ve gerekiyorsa `npm run sim` ile doğrula, sonra aynı ajanı yalnızca düzeltmeler için bir kez daha çalıştır. Katılmadığın bulgu varsa düzeltmeden bırak ve nedenini kullanıcıya yaz; kararı o verir.
