#!/usr/bin/env node
// Ömür sayaçlarının hızı: bir run'da hangi silah ve güç kaç sayar? index.html'deki HEDEF (altın olma sayıları) buradan seçildi.
// Yalnızca o silahla ya da o güç varken oynanan run'lar sayılır. "run": hedefe ortalama kaç run'da varılır.
// Kullanım: node sim/omur.js [bot başına run=20]. Ekrana yazar; sim/rapor.* dosyalarına dokunmaz.
const fs = require('fs'), path = require('path');
const { pencere, oyna, tohumla } = require('./cekirdek');
const { BOTLAR } = require('./botlar');

const n = +process.argv[2] || 20, P = pencere(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8')), { t, oyun } = P;
const hedef = { ...t.HEDEF }, T = {};
for (const k in t.HEDEF) t.HEDEF[k] = Infinity; // ölçerken hiçbir şey altın olmasın
const ara = [];
for (const b of ['acemi', 'orta', 'iyi']) for (let i = 0; i < n; i++) {
  const silah = oyun.WK[i % oyun.WK.length], g = i % 3 ? { w: oyun.WK[(i * 7) % oyun.WK.length], b: { cok: 3, zehir: 3, zincir: 3 }, hp: 4000, gen: 3 } : oyun.FIRST;
  const r = oyna(P, { silah, rakip: g, arena: oyun.ARENA[i % 3], tohum: tohumla(1, `omur/${b}/${i}`), enGen: 9 }, BOTLAR[b]), o = t.omur();
  ara.push(o.k);
  for (const k of [silah, ...Object.keys(r.build)]) { const q = ((T[k] = T[k] || {})[b] = T[k][b] || []); q.push(o.s[k] || 0); }
}
const ort = (a) => (a && a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
console.log(`Run başına öldürme: ${Math.round(ort(ara))}\n\n| | acemi | orta | iyi | ortalama | hedef | run |\n|---|---|---|---|---|---|---|`);
for (const k in hedef) { const q = T[k] || {}, h = ort(Object.values(q).flat());
  console.log(`| ${oyun.ad[k]} | ${['acemi', 'orta', 'iyi'].map((b) => Math.round(ort(q[b]))).join(' | ')} | ${Math.round(h)} | ${hedef[k]} | ${h ? (hedef[k] / h).toFixed(1) : '-'} |`); }
P.kapat();
