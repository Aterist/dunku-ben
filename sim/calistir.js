#!/usr/bin/env node
// Denge simülasyonu. Kullanım: npm run sim -- [--mod kisa|uzun] [--tohum 1] [--dosya index.html] [--cikti sim] [--isci N] [--grup matris|yukseltme|nesil|arena|zincir] [--ham 1]
// --ham 1: her run'ın kaydını da ham.json'a yazar (git'e girmez), ayrıntılı inceleme için.
// Aynı mod, tohum ve index.html her zaman aynı rapor.json ve rapor.md dosyasını üretir.
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { fork } = require('child_process');
const { pencere, oyna, tohumla } = require('./cekirdek');
const { botBul } = require('./botlar');
const { isler } = require('./senaryolar');

function secenekler(argv) {
  const o = { mod: 'kisa', tohum: 1, dosya: path.join(__dirname, '..', 'index.html'), cikti: __dirname, isci: Math.max(1, Math.min(8, os.cpus().length)), grup: '', ham: 0 };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i].replace(/^--/, '');
    if (!(k in o)) throw new Error('Bilinmeyen seçenek: ' + argv[i]);
    const v = argv[++i];
    o[k] = typeof o[k] === 'number' ? Number(v) : v;
  }
  if (!Number.isInteger(o.tohum) || !Number.isInteger(o.isci) || o.isci < 1) throw new Error('--tohum ve --isci tam sayı olmalı');
  return o;
}

// Bir işi oynatır. Zincir işi art arda run'lardır: rakip ve arena oyunun kendi kuralıyla değişir.
function isYap(P, is) {
  if (is.grup !== 'zincir') return [oyna(P, is, botBul(is.bot, P.oyun))];
  const { BEATS, WK, FIRST } = P.oyun, kayit = [];
  let rakip = JSON.parse(JSON.stringify(FIRST)), arena = 'meydan';
  for (let n = 0; n < is.boy; n++) {
    // "karsilik": rakibi yenen silahlardan biri (sırayla), "sabit": hep aynı silah
    const yenenler = WK.filter((k) => BEATS[k].includes(rakip.w));
    const silah = is.politika === 'karsilik' && yenenler.length ? yenenler[n % yenenler.length] : is.sabitSilah;
    const r = oyna(P, { silah, rakip, arena, enGen: rakip.gen, tohum: tohumla(is.tohum, 'adim' + n) }, botBul(is.bot, P.oyun));
    kayit.push({ ...r, adim: n, silah, rakipNesil: rakip.gen, rakipCanPuan: rakip.hp, rakipSilah: rakip.w });
    if (r.yeniRakip) rakip = r.yeniRakip;
    arena = r.sonrakiArena;
  }
  return kayit;
}

// ---------- İşçi süreç ----------
if (process.argv[2] === '--isciSureci') {
  const P = pencere(fs.readFileSync(process.argv[3], 'utf8'));
  process.on('message', (m) => {
    if (m.bitti) { P.kapat(); process.exit(0); }
    try { process.send({ i: m.i, kayit: isYap(P, m.is), hata: P.hatalar.splice(0) }); } catch (e) { process.send({ i: m.i, cokme: String(e && e.stack || e) }); }
  });
  process.send({ hazir: true });
  return;
}

// ---------- Ana süreç ----------
async function calistir(o) {
  const html = fs.readFileSync(o.dosya, 'utf8');
  const P = pencere(html);
  const oyun = { ...P.oyun, ozet: crypto.createHash('sha256').update(html).digest('hex').slice(0, 12) };
  P.kapat();
  const L = isler(o.mod, o.tohum, oyun, o.grup);
  if (!L.length) throw new Error('Bu mod ve grupta iş yok');
  const sonuc = new Array(L.length);
  let sira = 0, biten = 0;
  const t0 = Date.now();
  const hatalar = [];
  await new Promise((tamam, ret) => {
    const n = Math.min(o.isci, L.length);
    let acik = n;
    for (let k = 0; k < n; k++) {
      const c = fork(__filename, ['--isciSureci', o.dosya]);
      const ver = () => { if (sira < L.length) { const i = sira++; c.send({ i, is: L[i] }); } else c.send({ bitti: true }); };
      c.on('message', (m) => {
        if (m.hazir) return ver();
        if (m.cokme) return ret(new Error('Run çöktü (' + L[m.i].ad + '): ' + m.cokme));
        sonuc[m.i] = m.kayit; biten++;
        for (const h of m.hata) hatalar.push(L[m.i].ad + ': ' + h);
        if (process.stderr.isTTY || biten % 25 === 0 || biten === L.length) process.stderr.write(`\r${biten}/${L.length} iş, ${Math.round((Date.now() - t0) / 1000)} sn `);
        ver();
      });
      c.on('exit', (kod) => { if (kod) ret(new Error('İşçi ' + kod + ' koduyla kapandı')); if (--acik === 0) tamam(); });
    }
  });
  process.stderr.write('\n');
  if (hatalar.length) throw new Error('Oyun sayfa hatası verdi:\n' + hatalar.slice(0, 5).join('\n'));
  const { ozetle, markdown } = require('./ozet');
  const rapor = ozetle(L, sonuc, { mod: o.mod + (o.grup ? '/' + o.grup : ''), tohum: o.tohum, oyun });
  fs.mkdirSync(o.cikti, { recursive: true });
  fs.writeFileSync(path.join(o.cikti, 'rapor.json'), JSON.stringify(rapor, null, 1) + '\n');
  fs.writeFileSync(path.join(o.cikti, 'rapor.md'), markdown(rapor));
  if (o.ham) fs.writeFileSync(path.join(o.cikti, 'ham.json'), JSON.stringify(L.map((is, i) => ({ is, kayit: sonuc[i] }))) + '\n');
  console.log(`${rapor.runSayisi} run oynandı (${o.mod}, tohum ${o.tohum}). Rapor: ${path.relative(process.cwd(), path.join(o.cikti, 'rapor.md'))}`);
  return rapor;
}

if (require.main === module) calistir(secenekler(process.argv.slice(2))).catch((e) => { console.error(e.message); process.exit(1); });
module.exports = { calistir };
