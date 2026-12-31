#!/usr/bin/env node
// Köşe ölçümü: üstüne yürüyen oyuncu rakibi duvarda ne kadar tutabiliyor? Kullanım: node sim/kose.js [--dosya index.html] [--tohum 1] [--sure 60] [--arena meydan]
// "kovalayan" bir bot değil, ölçüm oyuncusudur: hep rakibin haritanın ortasına bakan yanında, silahının tam vurduğu yakınlıkta durur, mermiden kaçmaz.
// İki tarafın canı sabit tutulur, sürü yoktur. Sıkışık: rakip bir duvara DUVAR'dan, oyuncu rakibe YAKIN'dan yakın. Köşe: iki duvara birden.
const fs = require('fs');
const path = require('path');
const { pencere, uretec, tohumla, ADIM } = require('./cekirdek');
const { BOTLAR } = require('./botlar');

const W = 1500, YAKIN = 130, DUVAR = 60, TEPKI = 9, DUR = { civi: 60, sacma: 60, testere: 60, dalga: 60, mayin: 60, mizrak: 60 };
const kovalayan = {
  basla: () => ({}),
  yuru(G, inp) {
    const p = G.p, b = G.boss, l = Math.hypot(W / 2 - b.x, W / 2 - b.y) || 1, m = DUR[G.w] || 60;
    const x = b.x + ((W / 2 - b.x) / l) * m - p.x, y = b.y + ((W / 2 - b.y) / l) * m - p.y, u = Math.hypot(x, y);
    inp.x = u > 8 ? x / u : 0; inp.y = u > 8 ? y / u : 0;
  },
};
const OYUNCU = { kovalayan, ...BOTLAR };

function dovus(P, oyuncu, rw, silah, tohum, sure, arena, izle) {
  const { t, rnd } = P, bot = OYUNCU[oyuncu], bz = uretec(tohum ^ 0x9e3779b9), tepki = bot.tepki || TEPKI;
  rnd.kur(tohum); t.D = null;
  t.S = { ...JSON.parse(P.kayit), rival: { w: rw, b: { cok: 1, sekme: 1 }, hp: 2400, gen: 0 }, hist: [], foes: {}, enGen: 9, mute: true, mus: false, lang: 'tr', ar: arena };
  t.inp.x = t.inp.y = 0; t.start(silah);
  const G = t.G, d = bot.basla(G, bz), o = { n: 0, sik: 0, kose: 0, en: 0, enKose: 0, yakin: 0, atis: 0, sivris: 0 };
  G.visDone = true; G.magN = 99; G.olP = []; G.t = G.run;
  let ard = 0, ardK = 0, cd = 9, sy = 0;
  while (o.n * ADIM < sure) {
    G.spawn = 9; G.xp = 0;
    if (o.n % tepki === 0 && G.boss) bot.yuru(G, t.inp, d, bz);
    t.step(ADIM); o.n++;
    const b = G.boss, p = G.p; p.hp = p.max; b.hp = b.max * 0.6; b.fz = 0; G.over = false;
    const x = Math.min(b.x, W - b.x) < DUVAR, y = Math.min(b.y, W - b.y) < DUVAR, yk = Math.hypot(p.x - b.x, p.y - b.y) < YAKIN;
    if (yk) o.yakin++;
    if (yk && (x || y)) { o.sik++; ard++; } else ard = 0;
    if (yk && x && y) { o.kose++; ardK++; } else ardK = 0;
    o.en = Math.max(o.en, ard); o.enKose = Math.max(o.enKose, ardK);
    if (b.cd > cd + 0.2) o.atis++; cd = b.cd;
    if (b.sy > 0 && !(sy > 0)) o.sivris++; sy = b.sy || 0;
    if (izle) izle(G, o.n);
  }
  t.inp.x = t.inp.y = 0;
  return o;
}
// Bir rakip silahına karşı, oyuncunun bütün silahlarıyla
function olc(P, oyuncu, rw, tohum, sure, arena = 'meydan', tekrar = 3) {
  const T = { sn: 0, sik: 0, kose: 0, en: 0, enKose: 0, yakin: 0, atis: 0, sivris: 0 };
  for (const s of P.oyun.WK) for (let i = 0; i < tekrar; i++) {
    const r = dovus(P, oyuncu, rw, s, tohumla(tohum, `kose/${oyuncu}/${rw}/${s}/${i}`), sure, arena);
    T.sn += r.n * ADIM; for (const k of ['sik', 'kose', 'yakin']) T[k] += r[k] * ADIM; T.atis += r.atis; T.sivris += r.sivris;
    T.en = Math.max(T.en, r.en * ADIM); T.enKose = Math.max(T.enKose, r.enKose * ADIM);
  }
  return T;
}
module.exports = { olc, dovus, OYUNCU, YAKIN, DUVAR };

if (require.main === module) {
  const o = { dosya: path.join(__dirname, '..', 'index.html'), tohum: 1, sure: 60, arena: 'meydan', oyuncu: 'kovalayan,orta,iyi' };
  for (let i = 2; i < process.argv.length; i += 2) { const k = process.argv[i].replace(/^--/, ''); if (!(k in o)) throw new Error('Bilinmeyen seçenek: ' + process.argv[i]); o[k] = typeof o[k] === 'number' ? Number(process.argv[i + 1]) : process.argv[i + 1]; }
  const P = pencere(fs.readFileSync(o.dosya, 'utf8'));
  console.log('| Oyuncu | Rakip silahı | Duvarda sıkışık | En uzun | Köşede sıkışık | En uzun | Yakında geçen süre | Dakikada atış | Dakikada sıyrılma |\n|---|---|---|---|---|---|---|---|---|');
  for (const oy of o.oyuncu.split(',')) for (const rw of P.oyun.WK) {
    const r = olc(P, oy, rw, o.tohum, o.sure, o.arena), y = (v) => '%' + Math.round((v / r.sn) * 100);
    console.log(`| ${oy} | ${P.oyun.ad[rw]} | ${y(r.sik)} | ${r.en.toFixed(1)} sn | ${y(r.kose)} | ${r.enKose.toFixed(1)} sn | ${y(r.yakin)} | ${(r.atis / r.sn * 60).toFixed(0)} | ${(r.sivris / r.sn * 60).toFixed(1)} |`);
  }
  P.kapat();
}
