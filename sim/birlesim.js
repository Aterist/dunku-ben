#!/usr/bin/env node
// Birleşim ölçümü: birleşim kurmak isteyen oyuncu son (6.) boş yerde eksik eşi buluyor mu, bulursa iki güç finalden önce 3. düzeye yetişiyor mu.
// İki adım: (1) botlar gerçek run oynar, her seviyenin kaçıncı saniyede geldiği yazılır; (2) bu zamanların üstüne yalnızca teklif ve seçim binlerce kez oynatılır (oyunun kendi offer() işlevi).
// Kullanım: node sim/birlesim.js [yürüyüş başına run=30] [html] [zaman.json]. zaman.json varsa 1. adım oradan okunur, yoksa oraya yazılır. Ekrana yazar; sim/rapor.* dosyalarına dokunmaz.
const fs = require('fs'), path = require('path'), os = require('os');
const { fork } = require('child_process');
const { pencere, oyna, uretec, tohumla } = require('./cekirdek');
const { BOTLAR } = require('./botlar');

// Seçim biçimleri. ister: birleşimin yarısını görünce alır, eşini kaçırmaz, sonra ikisini büyütür; son yeri boş tutmaz.
// bekler: aynısı, ama eş gelene kadar son yere başka güç almaz, yeniden çekme hakkını da bunun için kullanır.
// hedef: tek bir birleşimi kafasına koymuştur, yalnızca onun iki gücünü kovalar. uc ve dort: başka birleşimin üstüne kurulan birleşimin (BIR'de "bir") üç ya da dört gücünü kovalar; Titiz: aynısı, ama yerleri onlara saklar ve yeniden çekme hakkını onlar için kullanır.
// buyuten: birleşim aramaz, elindekini büyütür. oto: oyunun otomatik seçimi.
const SEC = { ister: 'birleşim arar, son yeri bekletmez', bekler: 'birleşim arar, son yeri eşe saklar', hedef: 'tek bir birleşimi kovalar', uc: 'üç gücü birden kovalar', ucTitiz: 'üç gücü birden kovalar, yer ayırır', dort: 'dört gücü birden kovalar', dortTitiz: 'dört gücü birden kovalar, yer ayırır', buyuten: 'birleşim aramaz, elindekini büyütür', oto: 'otomatik seçim' };
const BOY = { uc: 3, ucTitiz: 3, dort: 4, dortTitiz: 4 }, HEDEFLI = ['hedef', ...Object.keys(BOY)];
const RAKIP = { ilk: (o) => ({ r: o.FIRST, gen: 0, ad: 'İlk rakip' }), gelismis: () => ({ r: { w: 'dalga', b: { cok: 3, zehir: 3, kalkan: 3, diken: 3, zincir: 3, patlama: 3 }, hp: 5000, gen: 7 }, gen: 7, ad: 'Gelişmiş rakip (Kalkan, Diken ve Zincir onda da var)' }) };
const TEKRAR = 3000;

function dene(t, sec, zaman, rnd, hedef) {
  const G = t.G, E = Object.values(t.BIR).filter((b) => !b.bir).map((b) => b.es), lv = (k) => G.b[k] || 0;
  const cift = () => E.filter((e) => e.every(lv)), yarim = () => E.flatMap(([x, y]) => (lv(x) && !lv(y) ? [y] : lv(y) && !lv(x) ? [x] : []));
  const son = () => Object.keys(G.b).length === 5 && !cift().length && yarim().length > 0;
  const iz = { ekran: 0, cikti: 0, al: null, hazir: null };
  G.b = {}; G.rer = G.hak ??= G.rer;
  for (const z of zaman) {
    const beklet = son(), es = yarim();
    let o = t.offer(); if (!o.length) break;
    const bak = () => { if (beklet) { iz.ekran++; if (o.some((k) => es.includes(k))) iz.cikti++; } };
    bak();
    while (sec === 'bekler' && beklet && G.rer > 0 && !o.some((k) => es.includes(k))) { G.rer--; o = t.offer(); bak(); }
    while (/Titiz$/.test(sec) && G.rer > 0 && hedef.some((k) => lv(k) < 3) && !o.some((k) => hedef.includes(k))) { G.rer--; o = t.offer(); }
    const c = cift().flat();
    const puan = {
      ister: (k) => (!lv(k) && es.includes(k) ? (c.length ? 60 : 100) : lv(k) && c.includes(k) ? 90 : !lv(k) ? (E.flat().includes(k) && !c.length ? 70 : 30 + rnd() * 20) : 40 + rnd() * 5),
      hedef: (k) => (hedef.includes(k) ? 100 : rnd() * 20),
      dort: (k) => (hedef.includes(k) ? 100 : rnd() * 20 + (lv(k) ? 10 : 0)),
      dortTitiz: (k) => (hedef.includes(k) ? 100 - lv(k) : lv(k) ? 50 : 0),
      buyuten: (k) => (lv(k) ? 10 : 0) + rnd(),
    };
    puan.uc = puan.dort; puan.ucTitiz = puan.dortTitiz;
    puan.bekler = (k) => (beklet && !lv(k) && !es.includes(k) ? 0 : puan.ister(k));
    const p = puan[sec], k = sec === 'oto' ? t.best(o) : o.map((q) => [p(q), q]).sort((a, b) => b[0] - a[0])[0][1];
    if (beklet && es.includes(k)) iz.al = z;
    G.b[k] = lv(k) + 1;
    if (!iz.hazir && E.some((e) => e.every((q) => lv(q) >= 3))) iz.hazir = z;
  }
  for (const n of [3, 4]) iz[n] = Object.values(t.BIR).some((b) => b.es.length === n && b.es.every((q) => lv(q) >= 3));
  iz.hedef = !!hedef && hedef.every((q) => lv(q) >= 3);
  iz.dolu = Object.keys(G.b).length === 6 && Object.values(G.b).every((v) => v >= 3);
  return iz;
}

if (process.argv[2] === '--isci') {
  const P = pencere(fs.readFileSync(process.argv[3], 'utf8'));
  process.on('message', (m) => {
    if (m.bitti) { P.kapat(); process.exit(0); }
    const z = [];
    const r = oyna(P, m.is, { ...BOTLAR[m.is.yuru], sec: (G, ...a) => { if (!G.boss) z.push(+G.t.toFixed(1)); return BOTLAR.orta.sec(G, ...a); } });
    process.send({ i: m.i, r: r.evre === 'rakip' ? z : null });
  });
  process.send({ hazir: true });
} else (async () => {
  const n = +process.argv[2] || 30, dosya = process.argv[3] || path.join(__dirname, '..', 'index.html'), kayit = process.argv[4];
  const P = pencere(fs.readFileSync(dosya, 'utf8')), { t, oyun } = P;
  let L;
  if (kayit && fs.existsSync(kayit)) L = JSON.parse(fs.readFileSync(kayit, 'utf8'));
  else {
    L = []; for (const yuru of ['orta', 'iyi']) for (let i = 0; i < n; i++) L.push({ yuru, silah: oyun.WK[i % 5], rakip: { ...oyun.FIRST, hp: 1 }, arena: 'meydan', tohum: tohumla(1, `birlesim/${yuru}/${i}`) });
    let sira = 0;
    await Promise.all(Array.from({ length: Math.min(8, os.cpus().length) }, () => new Promise((tamam, ret) => {
      const c = fork(__filename, ['--isci', dosya]);
      c.on('message', (m) => { if (!m.hazir) L[m.i].z = m.r; if (sira < L.length) { const i = sira++; c.send({ i, is: L[i] }); } else c.send({ bitti: true }); });
      c.on('exit', (k) => (k ? ret(new Error('İşçi ' + k + ' koduyla kapandı')) : tamam()));
    })));
    if (kayit) fs.writeFileSync(kayit, JSON.stringify(L));
  }
  const Z = L.filter((o) => o.z); if (!Z.length) throw new Error('Finale ulaşan run yok; run sayısını artır.');
  const orta = (a) => (a.length ? Math.round([...a].sort((x, y) => x - y)[a.length >> 1]) : '-');
  const pay = (a, N) => (N ? `%${Math.round((a / N) * 100)}` : '-');
  console.log(`Finale ulaşan ${Z.length} run. Finalden önce alınan güç düzeyi: en az ${Math.min(...Z.map((o) => o.z.length))}, ortanca ${orta(Z.map((o) => o.z.length))} (hepsi dolu olması için 18). 10. seviye ortanca ${orta(Z.map((o) => o.z[9]).filter(Boolean))}. saniyede.`);
  for (const rk of Object.keys(RAKIP)) {
    const { r, gen, ad } = RAKIP[rk](oyun);
    console.log(`\n${ad}\n\n| Seçim | Finalden önce birleşim | Son yere birleşimsiz gelen | Bir ekranda eş çıkma | Eşi gören | Eşi alan | Alanlardan yetişen | Alma saniyesi | Altı güç de 3 | Finalden önce üçlü birleşim | Dörtlü |\n|---|---|---|---|---|---|---|---|---|---|---|`);
    for (const sec of Object.keys(SEC)) {
      t.D = null; t.S = { ...JSON.parse(P.kayit), rival: JSON.parse(JSON.stringify(r)), enGen: gen, oto: sec === 'oto', auto: sec === 'oto', mute: true, lang: 'tr' };
      const olur = (n) => Object.values(t.BIR).filter((b) => b.es.length === n && b.es.every((k) => !(t.ACIL[k] > gen))), H = olur(sec === 'hedef' ? 2 : BOY[sec]);
      if (HEDEFLI.includes(sec) && !H.length) continue; // o boyda, bu nesilde açık birleşim yok
      P.rnd.kur(7); const rnd = uretec(11), a = [];
      for (let i = 0; i < TEKRAR; i++) {
        const o = Z[i % Z.length];
        t.start(oyun.WK[(i / Z.length | 0) % 5]);
        a.push(dene(t, sec, o.z, rnd, HEDEFLI.includes(sec) ? H[i % H.length].es : null));
      }
      const x = a.filter((q) => q.ekran), al = x.filter((q) => q.al !== null), s = (l, f) => l.filter(f).length;
      console.log(`| ${SEC[sec]} | ${pay(s(a, (q) => (HEDEFLI.includes(sec) ? q.hedef : q.hazir)), a.length)} | ${pay(x.length, a.length)} | ${pay(x.reduce((q, y) => q + y.cikti, 0), x.reduce((q, y) => q + y.ekran, 0))} | ${pay(s(x, (q) => q.cikti), x.length)} | ${pay(al.length, x.length)} | ${pay(s(al, (q) => q.hazir), al.length)} | ${orta(al.map((q) => q.al))} | ${pay(s(a, (q) => q.dolu), a.length)} | ${pay(s(a, (q) => q[3]), a.length)} | ${pay(s(a, (q) => q[4]), a.length)} |`);
    }
  }
  P.kapat();
})().catch((e) => { console.error(e); process.exit(1); });
