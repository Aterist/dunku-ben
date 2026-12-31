#!/usr/bin/env node
// Skor kaç çıkar? Oyundaki SKOR katsayıları (index.html) ve sunucunun üst sınırları (sunucu/worker.mjs) buradan seçildi.
// Normal run'ı, düelloyu ve kısa düelloyu üç botla, beş silahla, ilk ve gelişmiş rakibe karşı oynar; kazanan ve kaybeden için skoru ve parçalarının payını yazar.
// Kullanım: node sim/skor.js [hücre başına run=2] [tohum=1]     HAM=dosya verilirse ham sayıları da yazar, TUR=kisa (ya da uzun, run) yalnızca o türü oynar.
// Ekrana yazar; sim/rapor.* dosyalarına dokunmaz.
const fs = require('fs'), path = require('path');
const { pencere, oyna, tohumla } = require('./cekirdek');
const { BOTLAR } = require('./botlar');
const { KADEME } = require('./senaryolar');

const n = +process.argv[2] || 2, tohum = +process.argv[3] || 1;
const P = pencere(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8')), { t, oyun } = P;
const ham = [], TURLER = [false, 'uzun', 'kisa'].filter((d) => !process.env.TUR || process.env.TUR === (d || 'run'));
for (const duello of TURLER) for (const kademe of ['ilk', 'gelismis']) for (const b of ['acemi', 'orta', 'iyi']) for (const silah of oyun.WK) for (let i = 0; i < n; i++) {
  const r = oyna(P, { silah, rakip: KADEME[kademe].rakip(oyun), arena: 'meydan', duello, enGen: kademe === 'ilk' ? 0 : 9, tohum: tohumla(tohum, `skor/${duello}/${kademe}/${b}/${silah}/${i}`) }, BOTLAR[b]);
  ham.push({ tur: duello || 'run', kademe, b, silah, kaz: r.kazandi, evre: r.evre, sure: r.sure, sev: r.seviye, ...t.skor(), sure: r.sure, build: r.build, ol: t.G.kills });
}
if (process.env.HAM) fs.writeFileSync(process.env.HAM, JSON.stringify(ham));
const orta = (l, q = .5) => l.length ? l.slice().sort((a, b) => a - b)[Math.min(l.length - 1, l.length * q | 0)] : 0, bin = (x) => (x / 1000).toFixed(1).padStart(6);
console.log(`Skor (bin puan), ${ham.length} run, tohum ${tohum}\n                      run  yüzde 10   ortanca  yüzde 90  en yüksek   hasarın payı`);
for (const duello of TURLER) for (const kaz of [true, false]) {
  const l = ham.filter((h) => h.tur === (duello || 'run') && h.kaz === kaz), p = l.map((h) => t.puan({ ...h, kazandi: kaz })), k = t.SKOR[duello === 'kisa' ? 'duello' : 'kosu'][0];
  if (l.length) console.log(`${{ uzun: 'Düello', kisa: 'Kısa  ' }[duello] || 'Run   '} ${kaz ? 'kazanan  ' : 'kaybeden '} ${String(l.length).padStart(6)}    ${bin(orta(p, .1))}    ${bin(orta(p))}    ${bin(orta(p, .9))}     ${bin(Math.max(...p))}        yüzde ${Math.round(orta(l.map((h) => h.vur * k / Math.max(1, t.puan({ ...h, kazandi: false })))) * 100)}`);
}
for (const [ad, i] of [['verilen hasar', 'vur'], ['önlenen hasar', 'koru'], ['dolan can', 'can']]) console.log(`En yüksek ${ad}: ${[['run', 'run'], ['uzun', 'düello'], ['kisa', 'kısa düello']].map(([k, ad]) => ad + ' ' + Math.max(...ham.filter((h) => h.tur === k).map((h) => h[i]))).join(', ')}`);
P.kapat();
