#!/usr/bin/env node
// Otomatik seçim ölçümü: aynı yürüyen bot, aynı tohumlar, yalnızca yükseltme seçme biçimi değişir.
// "otomatik" oyunun kendi best() işlevidir ("Bir daha sorma, en iyiyi seç"). Kullanım: node sim/secim.js [run sayısı/hücre=8] [html] [ayar.json: {ad: AUTO}]
// Çıktı ekrana yazılır; sim/rapor.* dosyalarına dokunmaz.
const fs = require('fs'), path = require('path'), os = require('os');
const { fork } = require('child_process');
const { pencere, oyna, tohumla } = require('./cekirdek');
const { BOTLAR, botBul } = require('./botlar');
const { KADEME } = require('./senaryolar');

const SEC = { rastgele: () => botBul('rastgele').sec, buyuten: () => BOTLAR.orta.sec, iyi: () => BOTLAR.iyi.sec, otomatik: (t) => (G, o) => t.best(o) };
const SEC_AD = { rastgele: 'rastgele', buyuten: 'elindekini büyüten (orta botun seçimi)', iyi: 'iyi botun seçimi', otomatik: 'otomatik' };
const bot = (t, yuru, sec) => ({ ...BOTLAR[yuru], sec: (SEC[sec] || SEC.otomatik)(t) });

if (process.argv[2] === '--isci') {
  const P = pencere(fs.readFileSync(process.argv[3], 'utf8')), asil = JSON.stringify(P.t.AUTO);
  process.on('message', (m) => {
    if (m.bitti) { P.kapat(); process.exit(0); }
    Object.assign(P.t.AUTO, JSON.parse(asil), m.is.ayar || {});
    const b = bot(P.t, m.is.yuru, m.is.sec);
    if (!m.is.boy) { const r = oyna(P, m.is, b); return process.send({ i: m.i, r: { k: r.kazandi, u: r.evre === 'rakip', build: r.build } }); }
    // Zincir: kazanan build sonraki rakip olur; art arda kazanan iki build'in ortak yükseltme payı
    let rakip = JSON.parse(JSON.stringify(P.oyun.FIRST)), arena = 'meydan', once = null; const ortak = []; let kaz = 0;
    for (let n = 0; n < m.is.boy; n++) {
      const r = oyna(P, { silah: m.is.silah, rakip, arena, enGen: rakip.gen, tohum: tohumla(m.is.tohum, 'adim' + n) }, b);
      arena = r.sonrakiArena; if (!r.yeniRakip) continue;
      kaz++; const y = Object.keys(r.build); if (once) ortak.push(y.filter((k) => once.includes(k)).length / Math.max(1, Math.min(y.length, once.length)));
      once = y; rakip = r.yeniRakip;
    }
    process.send({ i: m.i, r: { ortak, kaz } });
  });
  process.send({ hazir: true });
} else (async () => {
  const n = +process.argv[2] || 8, dosya = process.argv[3] || path.join(__dirname, '..', 'index.html');
  const ek = process.argv[4] ? JSON.parse(fs.readFileSync(process.argv[4], 'utf8')) : {};
  const P = pencere(fs.readFileSync(dosya, 'utf8')), oyun = P.oyun; P.kapat();
  const L = [], secimler = [...Object.keys(SEC), ...Object.keys(ek)];
  for (const kademe of Object.keys(KADEME)) for (const yuru of KADEME[kademe].bot) for (const sec of secimler) for (const silah of oyun.WK) for (const rw of oyun.WK) for (let i = 0; i < n; i++)
    L.push({ kademe, yuru, sec, ayar: ek[sec], silah, rakip: { ...KADEME[kademe].rakip(oyun), w: rw }, arena: 'meydan', tohum: tohumla(1, `secim/${kademe}/${yuru}/${silah}/${rw}/${i}`) });
  for (const sec of secimler) for (const silah of oyun.WK) for (let i = 0; i < Math.ceil(n / 2); i++) L.push({ kademe: 'zincir', yuru: 'iyi', sec, ayar: ek[sec], silah, boy: 8, tohum: tohumla(1, `secim/zincir/${silah}/${i}`) });
  let sira = 0;
  await Promise.all(Array.from({ length: Math.min(8, os.cpus().length) }, () => new Promise((tamam, ret) => {
    const c = fork(__filename, ['--isci', dosya]);
    c.on('message', (m) => { if (!m.hazir) L[m.i].r = m.r; if (sira < L.length) { const i = sira++; c.send({ i, is: L[i] }); } else c.send({ bitti: true }); });
    c.on('exit', (k) => (k ? ret(new Error('İşçi ' + k + ' koduyla kapandı')) : tamam()));
  })));
  const oran = (a) => { const N = a.length, p = a.filter(Boolean).length / N, z = 1.96, d = 1 + z * z / N, m = (p + z * z / (2 * N)) / d, h = z * Math.sqrt(p * (1 - p) / N + z * z / (4 * N * N)) / d; return `%${Math.round(p * 100)} (%${Math.round((m - h) * 100)}-${Math.round((m + h) * 100)})`; };
  for (const kademe of Object.keys(KADEME)) {
    const B = KADEME[kademe].bot;
    console.log(`\n${KADEME[kademe].ad}: kazanma, hücre başına ${25 * n} run\n\n| Seçim | ${B.map((b) => 'yürüyüş: ' + b).join(' | ')} |\n|---|${B.map(() => '---|').join('')}`);
    for (const s of secimler) console.log(`| ${SEC_AD[s] || s} | ${B.map((b) => oran(L.filter((o) => o.kademe === kademe && o.yuru === b && o.sec === s).map((o) => o.r.k))).join(' | ')} |`);
  }
  console.log('\nZincir (iyi yürüyüş, 8 run, kazanan build sonraki rakip): art arda kazanan iki build\'in ortak yükseltme payı\n\n| Seçim | Kazanma | Ortak pay |\n|---|---|---|');
  for (const s of secimler) { const z = L.filter((o) => o.kademe === 'zincir' && o.sec === s), or = z.flatMap((o) => o.r.ortak); console.log(`| ${SEC_AD[s] || s} | %${Math.round(z.reduce((a, o) => a + o.r.kaz, 0) / (z.length * 8) * 100)} | %${Math.round(or.reduce((a, b) => a + b, 0) / (or.length || 1) * 100)} (${or.length} çift) |`); }
})().catch((e) => { console.error(e); process.exit(1); });
