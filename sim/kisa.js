#!/usr/bin/env node
// Kısa düello adil mi? Rakip bitmiş build'iyle gelir; oyuncu 2 dakikada kendi güçlerini tamamlayabiliyor mu, kaçta kaç kazanıyor? Tam düelloyla yan yana yazar.
// KISA.xm (seviye hızı) buradan seçildi. Başka hızları denemek için: XM=tam,2.6,3.5 node sim/kisa.js 4
// Kullanım: node sim/kisa.js [hücre başına run=4] [tohum=1]     Ekrana yazar; sim/rapor.* dosyalarına dokunmaz.
const fs = require('fs'), path = require('path');
const { pencere, oyna, tohumla } = require('./cekirdek');
const { BOTLAR } = require('./botlar');
const { KADEME } = require('./senaryolar');

const n = +process.argv[2] || 4, tohum = +process.argv[3] || 1;
const P = pencere(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8')), { t, oyun } = P, oyundaki = t.KISA.xm;
const orta = (l) => (l.length ? l.slice().sort((a, b) => a - b)[l.length >> 1] : 0), yuz = (a, b) => (b ? String(Math.round((a / b) * 100)).padStart(3) : '  -');
console.log(`Hücre başına ${n} run, tohum ${tohum}. "Tam güç": 3. düzeye gelmiş güç sayısı. Gelişmiş rakibin 6 gücü de tamdır.\ndüello          rakip     bot     run  finale%  kazanma%  süre  seviye  güç  tam güç  altısı da tam%`);
for (const xm of (process.env.XM || 'tam,' + oyundaki).split(',').map((v) => (v === 'tam' ? v : +v))) for (const kademe of ['ilk', 'gelismis']) for (const b of ['acemi', 'orta', 'iyi']) {
  t.KISA.xm = xm === 'tam' ? oyundaki : xm;
  const L = [];
  for (const silah of oyun.WK) for (let i = 0; i < n; i++) L.push(oyna(P, { silah, rakip: KADEME[kademe].rakip(oyun), duello: xm === 'tam' ? 'uzun' : 'kisa', enGen: kademe === 'ilk' ? 0 : 9, tohum: tohumla(tohum, `kisa/${kademe}/${b}/${silah}/${i}`) }, BOTLAR[b]));
  const F = L.filter((r) => r.evre === 'rakip'), tam = (r) => Object.values(r.build).filter((d) => d === 3).length;
  console.log(`${(xm === 'tam' ? 'tam' : `kısa, hız ${xm}`).padEnd(15)} ${(kademe === 'ilk' ? 'ilk' : 'gelişmiş').padEnd(9)} ${b.padEnd(6)} ${String(L.length).padStart(4)}     ${yuz(F.length, L.length)}       ${yuz(L.filter((r) => r.kazandi).length, L.length)}   ${String(Math.round(orta(L.map((r) => r.sure)))).padStart(3)}     ${String(orta(F.map((r) => r.seviye))).padStart(3)}  ${String(orta(F.map((r) => Object.keys(r.build).length))).padStart(3)}      ${String(orta(F.map(tam))).padStart(3)}             ${yuz(F.filter((r) => tam(r) === 6).length, F.length)}`);
}
P.kapat();
