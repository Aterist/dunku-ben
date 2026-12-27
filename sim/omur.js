#!/usr/bin/env node
// Ömür sayaçlarının hızı: bir run'da hangi silah ve güç kaç sayar? index.html'deki HEDEF (altın olma sayıları) buradan seçildi:
// günde 2-3 run oynayan biri 25 altının hepsini bir haftada (14-21 run) toplar, hiçbiri tek run'da dolmaz.
// Kullanım: node sim/omur.js [bot başına run=20] [tohum=1]        run başına sayılar. Yalnızca o silahla ya da o güç varken oynanan run'lar sayılır;
//                                                   "run": hedefe ortalama kaç run'da varılır, "tek run": hedefi tek başına dolduran run'ların payı.
//           node sim/omur.js hafta [kişi=6] [tohum=1]   sıfırdan başlayıp hepsi altın olana dek art arda run oynar, kaç run sürdüğünü yazar.
// Ekrana yazar; sim/rapor.* dosyalarına dokunmaz.
const fs = require('fs'), path = require('path');
const { pencere, oyna, tohumla, uretec } = require('./cekirdek');
const { BOTLAR } = require('./botlar');

const hafta = process.argv[2] === 'hafta', [n, tohum] = hafta ? [+process.argv[3] || 6, +process.argv[4] || 1] : [+process.argv[2] || 20, +process.argv[3] || 1];
const P = pencere(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8')), { t, oyun } = P;
const hedef = { ...t.HEDEF }, T = {};
for (const k in t.HEDEF) t.HEDEF[k] = Infinity; // ölçerken hiçbir şey altın olmasın
const ort = (a) => (a && a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const rakip = (i) => (i % 3 ? { w: oyun.WK[(i * 7) % oyun.WK.length], b: { cok: 3, zehir: 3, zincir: 3 }, hp: 4000, gen: 3 } : oyun.FIRST);

function hiz() {
  const ara = [];
  for (const b of ['acemi', 'orta', 'iyi']) for (let i = 0; i < n; i++) {
    const silah = oyun.WK[i % oyun.WK.length];
    const r = oyna(P, { silah, rakip: rakip(i), arena: oyun.ARENA[i % 3], tohum: tohumla(tohum, `omur/${b}/${i}`), enGen: 9 }, dur(BOTLAR[b])), o = t.omur();
    ara.push(o.k);
    for (const k of [silah, ...Object.keys(r.build)]) { const q = ((T[k] = T[k] || {})[b] = T[k][b] || []); q.push(o.s[k] || 0); }
  }
  console.log(`Run başına öldürme: ${Math.round(ort(ara))}\n\n| | acemi | orta | iyi | ortalama | en çok | hedef | run | tek run |\n|---|---|---|---|---|---|---|---|---|`);
  for (const k in hedef) { const q = T[k] || {}, hep = Object.values(q).flat(), h = ort(hep);
    console.log(`| ${oyun.ad[k]} | ${['acemi', 'orta', 'iyi'].map((b) => Math.round(ort(q[b]))).join(' | ')} | ${Math.round(h)} | ${Math.round(Math.max(0, ...hep))} | ${hedef[k]} | ${h ? (hedef[k] / h).toFixed(1) : '-'} | %${Math.round(100 * ort(hep.map((v) => +(v >= hedef[k]))))} |`); }
  if (process.env.HAM) fs.writeFileSync(process.env.HAM, JSON.stringify(T));
}

// Siper duranı ödüllendirir ama botlar hiç durmaz; insan durur. Siper varken yakında düşman yoksa zamanın yarısında, "hep" doğruysa her fırsatta durur.
const dur = (bot, hep = () => false) => ({ ...bot, yuru(G, inp, d, z) { bot.yuru(G, inp, d, z);
  if (G.b.sabit && !G.boss && (hep() || G.t % 3 < 1.5) && !G.E.some((e) => !e.dead && Math.hypot(e.x - G.p.x, e.y - G.p.y) - e.r < 45)) inp.x = inp.y = 0; } });

// Orta bot gibi yürür. Planlı: en geride kalan silahı, altın olmamış güçleri ve onların açılması için gerekeni seçer. Plansız: silahı da gücü de rastgele seçer.
function kampanya() {
  for (const plan of [true, false]) { const S = [];
    for (let j = 0; j < n; j++) { const s = {}, ne = {}, eksik = (k) => (s[k] || 0) < hedef[k], rnd = uretec(tohumla(tohum, `hafta/${plan}/${j}`));
      const geri = (k) => (eksik(k) ? 2 - (s[k] || 0) / hedef[k] : 0); // altına ne kadar uzak
      const sec = (G, teklif, d, z, yeniden) => { if (!plan) return teklif[(z() * teklif.length) | 0];
        const p = (k) => Math.max(geri(k), ...Object.keys(oyun.need).filter((q) => oyun.need[q] === k && !G.b[k]).map(geri)) + (G.b[k] ? 0.5 : 0);
        if (G.rer > 0 && !teklif.some((k) => p(k) >= 1)) teklif = yeniden();
        return [...teklif].sort((a, b) => p(b) - p(a))[0]; };
      let i = 0; for (; i < 60 && Object.keys(hedef).some(eksik); i++) {
        const W = oyun.WK, silah = plan ? [...W].sort((a, b) => (s[a] || 0) / hedef[a] - (s[b] || 0) / hedef[b])[0] : W[(rnd() * W.length) | 0];
        oyna(P, { silah, rakip: rakip(i), arena: oyun.ARENA[i % 3], tohum: tohumla(tohum, `hafta/${plan}/${j}/${i}`), enGen: 9 }, dur({ ...BOTLAR.orta, sec }, () => plan && eksik('sabit')));
        const o = t.omur().s; for (const k in o) s[k] = (s[k] || 0) + o[k];
        for (const k in hedef) if (!eksik(k) && !ne[k]) ne[k] = i + 1;
      }
      S.push(i); const son = Object.keys(hedef).sort((a, b) => (ne[b] || 99) - (ne[a] || 99)).slice(0, 6).map((k) => `${oyun.ad[k]} ${ne[k] || '-'}`);
      console.log(`${plan ? 'planlı' : 'plansız'} ${j + 1}: ${i} run (en son dolanlar: ${son.join(', ')}; 14 run'da ${Object.values(ne).filter((v) => v <= 14).length}, 21 run'da ${Object.values(ne).filter((v) => v <= 21).length} altın)`);
    }
    S.sort((a, b) => a - b); console.log(`${plan ? 'Planlı' : 'Plansız'}: ortanca ${S[S.length >> 1]} run, en az ${S[0]}, en çok ${S[S.length - 1]}`); }
}

if (hafta) kampanya(); else hiz();
P.kapat();
