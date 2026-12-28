#!/usr/bin/env node
// Birleşimlerin gücü: hangisi en güçlü? Her birleşim için aynı run'lar iki kez oynanır: birleşim açıkken ve kapalıyken (iki eş güç ikisinde de 3. düzeye çıkar). Fark yalnızca birleşimin kendi katkısıdır.
// Eşler her iki seviyeden birinde sırayla verilir, gerisini bot seçer. Başka birleşimin üstüne kurulan (BIR'de "bir") üç ya da dört güç ister: dört seviyenin üçünde verilir, altındaki birleşimler iki kolda da açıktır. "durur": iyi botun aynısı, ama yakınında tehlike yokken durur (Siper'le oynayan insan gibi); öbür botlar neredeyse hiç durmaz.
// Kullanım: node sim/guc.js [hücre başına run=40] [ham.json] [birleşim anahtarı] [yanına anahtar ya da "hepsi"]. Yanına: ikinci bir birleşimin güçleri de verilir ve o iki kolda da açıktır (birlikte altı güce sığmayanlar atlanır). Ekrana yazar; sim/rapor.* dosyalarına dokunmaz.
const fs = require('fs'), path = require('path'), os = require('os');
const { fork } = require('child_process');
const { pencere, oyna, tohumla } = require('./cekirdek');
const { BOTLAR } = require('./botlar');

const DOSYA = path.join(__dirname, '..', 'index.html');
const RAKIP = { ilk: (o) => o.FIRST, gelismis: () => ({ w: 'civi', b: { cok: 3, zehir: 3, salgin: 3, patlama: 3, zincir: 3, sekme: 3 }, hp: 5000, gen: 3 }) };
const DURUR = { ...BOTLAR.iyi, yuru(G, inp, d, rnd) {
  BOTLAR.iyi.yuru(G, inp, d, rnd);
  const p = G.p, uz = (o) => Math.hypot(o.x - p.x, o.y - p.y);
  const tehlike = G.E.some((e) => !e.dead && !e.boss && uz(e) < e.r + p.r + 45) || G.F.some((f) => uz(f) < 130) || G.zone.some((z) => uz(z) < z.r + p.r + 22) || (G.sky || []).some((z) => !z.hit && uz(z) < z.r + p.r + 18) || G.fr.some((r) => !r.hit && Math.abs(uz(r) - r.r) < 150);
  if (!tehlike) { inp.x = 0; inp.y = 0; }
} };
const BOT = { orta: BOTLAR.orta, iyi: BOTLAR.iyi, durur: DURUR };

// Oyunun kendisi değişmez: yalnızca bu ölçümde, oyuncunun birleşimleri dışarıdan açılıp kapatılır
function ac(html) {
  const eski = 'bir=k=>birles(k,G.b)', yeni = html.replace(eski, eski + '&&window.__ac.includes(k)');
  if (yeni === html) throw new Error('bir() bulunamadı; sim/guc.js oyunla uyuşmuyor.');
  return pencere(yeni);
}

const gucler = (t, o) => [...new Set([...t.BIR[o.k].es, ...(o.yan ? t.BIR[o.yan].es : [])])];

if (process.argv[2] === '--isci') {
  const P = ac(fs.readFileSync(DOSYA, 'utf8'));
  process.on('message', (m) => {
    if (m.bitti) { P.kapat(); process.exit(0); }
    const o = m.is, es = gucler(P.t, o), bot = BOT[o.bot];
    let acildi = null; P.w.__ac = [o.k, o.yan].flatMap((k) => (k && P.t.BIR[k].bir) || []).concat(o.yan || [], o.acik ? [o.k] : []);
    const r = oyna(P, o, { ...bot, sec: (G, teklif, ...a) => {
      const s = es.filter((q) => (G.b[q] || 0) < 3).sort((x, y) => (G.b[x] || 0) - (G.b[y] || 0))[0];
      if (s && (es.length > 2 ? G.L % 4 : G.L % 2 === 0)) { if (es.reduce((x, q) => x + (G.b[q] || 0), 0) === es.length * 3 - 1) acildi = +G.t.toFixed(1); return s; }
      const kalan = teklif.filter((q) => !es.includes(q) && (G.b[q] || Object.keys(G.b).filter((z) => !es.includes(z)).length < 6 - es.length));
      return kalan.length ? bot.sec(G, kalan, ...a) : teklif[0];
    } });
    process.send({ i: m.i, r: { ...r, acildi } });
  });
  process.send({ hazir: true });
} else (async () => {
  const n = +process.argv[2] || 40, P = ac(fs.readFileSync(DOSYA, 'utf8')), { oyun, t } = P, L = [], K = Object.keys(t.BIR).filter((k) => !process.argv[4] || k === process.argv[4]);
  const yanlar = (k) => (!process.argv[5] ? [undefined] : Object.keys(t.BIR).filter((q) => q !== k && (process.argv[5] === 'hepsi' || q === process.argv[5]) && !(t.BIR[k].bir || []).includes(q) && !(t.BIR[q].bir || []).includes(k) && gucler(t, { k, yan: q }).length <= 6));
  for (const k of K) for (const yan of yanlar(k)) for (const rk of Object.keys(RAKIP)) for (const bot of Object.keys(BOT)) for (let i = 0; i < n; i++) for (const acik of [true, false])
    L.push({ k, yan, rk, bot, acik, silah: oyun.WK[i % 5], rakip: RAKIP[rk](oyun), arena: 'meydan', tohum: tohumla(1, `guc/${rk}/${bot}/${i}`) });
  let sira = 0, biten = 0;
  await Promise.all(Array.from({ length: Math.min(8, os.cpus().length) }, () => new Promise((tamam, ret) => {
    const c = fork(__filename, ['--isci']);
    c.on('message', (m) => { if (!m.hazir) { L[m.i].r = m.r; if (++biten % 100 === 0) console.error(`${biten}/${L.length}`); } if (sira < L.length) { const i = sira++; c.send({ i, is: L[i] }); } else c.send({ bitti: true }); });
    c.on('exit', (q) => (q ? ret(new Error('İşçi ' + q + ' koduyla kapandı')) : tamam()));
  })));
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(L));
  const ort = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN), y = (v) => (Number.isNaN(v) ? '-' : (v * 100).toFixed(0));
  const kazanc = (l) => y(ort(l.map((o) => +o.r.kazandi))), final_ = (l) => y(ort(l.map((o) => +(o.r.evre === 'rakip')))), can = (l) => y(ort(l.map((o) => (o.r.rakipCan === null ? 1 : o.r.rakipCan))));
  console.log('Her hücre: birleşim açık / kapalı.\n\n| Birleşim | Rakip | Bot | Kazanma % | Finale ulaşan % | Rakibin kalan canı % (ulaşamayan 100) |\n|---|---|---|---|---|---|');
  const satir = (k, rk, bot, yan) => {
    const l = L.filter((o) => o.k === k && o.yan === yan && (!rk || o.rk === rk) && (!bot || o.bot === bot)), a = l.filter((o) => o.acik), b = l.filter((o) => !o.acik);
    console.log(`| ${t.BIR[k].n}${yan ? ' + ' + t.BIR[yan].n : ''} | ${rk || 'hepsi'} | ${bot || 'hepsi'} | ${kazanc(a)} / ${kazanc(b)} | ${final_(a)} / ${final_(b)} | ${can(a)} / ${can(b)} |`);
  };
  for (const k of K) for (const yan of yanlar(k)) { for (const rk of Object.keys(RAKIP)) for (const bot of Object.keys(BOT)) satir(k, rk, bot, yan); satir(k, null, null, yan); }
  P.kapat();
})().catch((e) => { console.error(e); process.exit(1); });
