#!/usr/bin/env node
// Sınırsız mod nasıl bitiyor? Botlar ne kadar dayanıyor, kaç yaratık kesiyor, puanın ne kadarı süreden geliyor, duran oyuncu ne yapıyor?
// SNZ ve AZMAN sayıları buradan seçildi. Kullanım: node sim/sinirsiz.js [hücre başına run=8] [tohum=1]     Ekrana yazar; sim/rapor.* dosyalarına dokunmaz.
const fs = require('fs'), path = require('path'), os = require('os'), { fork } = require('child_process');
const { pencere, oyna, tohumla } = require('./cekirdek');
const { BOTLAR } = require('./botlar');

const DURAN = { ...BOTLAR.orta, yuru: (G, inp) => { inp.x = 0; inp.y = 0; } }; // hiç yürümeden güç seçen oyuncu
const BOT = { duran: DURAN, acemi: BOTLAR.acemi, orta: BOTLAR.orta, iyi: BOTLAR.iyi };
const html = () => fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

if (process.send) {
  const P = pencere(html());
  process.on('message', (is) => {
    if (!is) { P.kapat(); process.exit(0); }
    const r = oyna(P, { silah: is.silah, rakip: P.oyun.FIRST, sinirsiz: 1, enGen: 9, tohum: tohumla(is.tohum, `sinirsiz/${is.bot}/${is.silah}/${is.i}`) }, BOT[is.bot]);
    process.send({ bot: is.bot, silah: is.silah, ...r, puan: P.t.SNZ.puan ? [r.sure * P.t.SNZ.puan[0], r.kesilen * P.t.SNZ.puan[1]] : [0, 0] });
  });
} else {
  const n = +process.argv[2] || 8, tohum = +process.argv[3] || 1, secili = (process.env.BOT || 'duran,acemi,orta,iyi').split(',');
  const P = pencere(html()), WK = P.oyun.WK, is = [], L = [];
  P.kapat();
  for (let i = 0; i < n; i++) for (const bot of secili) for (const silah of WK) is.push({ bot, silah, i, tohum });
  const kac = Math.min(is.length, +process.env.ISCI || os.cpus().length);
  let acik = kac;
  for (let k = 0; k < kac; k++) {
    const c = fork(__filename, [], { env: process.env });
    c.on('message', (r) => { L.push(r); c.send(is.shift() || 0); });
    c.on('exit', () => { if (!--acik) yaz(); });
    c.send(is.shift());
  }
  const yaz = () => {
    const q = (l, p) => { const s = l.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))] || 0; };
    const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`.padStart(6);
    const satir = (ad, l) => {
      const sure = l.map((r) => r.sure), pu = l.map((r) => Math.round(r.puan[0] + r.puan[1])), pay = l.reduce((a, r) => a + r.puan[0], 0) / (pu.reduce((a, b) => a + b, 0) || 1);
      console.log(`${ad.padEnd(16)}${String(l.length).padStart(4)}  ${[0, .25, .5, .75, 1].map((p) => fmt(q(sure, p))).join('')}   ${String(q(l.map((r) => r.kesilen), .5)).padStart(6)}  ${[.1, .5, .9, 1].map((p) => String(q(pu, p)).padStart(7)).join('')}   ${String(Math.round(pay * 100)).padStart(3)}   ${String(q(l.map((r) => r.seviye), .5)).padStart(3)}`);
    };
    console.log(`Hücre başına ${n} run, tohum ${tohum}. Süre: en kısa, %25, ortanca, %75, en uzun. Puan: %10, ortanca, %90, en yüksek.\nbot              run      süre                            kesilen     puan                          süre%  seviye`);
    for (const b of secili) { satir(b, L.filter((r) => r.bot === b)); if (process.env.SILAH) for (const s of WK) satir('  ' + s, L.filter((r) => r.bot === b && r.silah === s)); }
    for (const b of secili) { const o = {}; for (const r of L) if (r.bot === b) o[r.olduren || r.sonuc] = (o[r.olduren || r.sonuc] || 0) + 1; console.log(b.padEnd(8) + Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ${v}`).join(', ')); }
  };
}
