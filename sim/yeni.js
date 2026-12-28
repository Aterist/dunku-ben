#!/usr/bin/env node
// Yeni oyuncu ölçümü (GitHub #80): sıfırdan başlayan biri ilk galibiyetine ve kendi gölgesine kaçıncı run'da, kaçıncı dakikada varır; ilk yenilgisi nerede olur;
// ilk yenilgiden sonraki kısa dövüş (index.html'deki ILK) ne kadar sürer, kaçı kazanır?
// Kullanım: node sim/yeni.js [bot başına kişi=40] [tohum=1] [bot: hepsi|acemi|orta|iyi]
//           CAN=800,1200,1600 node sim/yeni.js ...   kısa dövüşü başka canlarla da dener
// Her kişi run başına rastgele bir silah seçer, gölgesini görene ya da EN_COK run'a kadar oynar. Süre yalnızca oynanan süredir; menü ve seviye ekranı sayılmaz.
// Botlar öğrenmez ve sıkılıp bırakmaz: gerçek oyuncunun ne kadarının bıraktığını bu ölçüm söyleyemez. Ekrana yazar; sim/rapor.* dosyalarına dokunmaz.
const fs = require('fs'), path = require('path'), os = require('os');
const { fork } = require('child_process');
const { pencere, oyna, tohumla, uretec } = require('./cekirdek');
const { BOTLAR } = require('./botlar');

const [n, tohum, hangi] = [+process.argv[2] || 40, +process.argv[3] || 1, process.argv[4] || 'hepsi'], EN_COK = 15;
const CAN = process.env.CAN && process.env.CAN.split(',').map(Number);

// Kişileri işlemlere bölüşen işçi: bas'tan başlayıp adim adim gider, sonucu ana işleme yollar
function olc(b, bas, adim) {
  const P = pencere(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8')), { t, oyun } = P, canlar = CAN || [t.ILK.hp];
  const kisi = [], kayip = [], dovus = canlar.map(() => []);
  for (let i = bas; i < n; i += adim) {
    const z = uretec(tohumla(tohum, `yeni/${b}/${i}`)), k = { runGal: Infinity, sureGal: Infinity, runGolge: Infinity, sureGolge: Infinity };
    let rakip = oyun.FIRST, sure = 0, arena = 'meydan', enGen = 0, ilk = true;
    for (let r = 1; r <= EN_COK; r++) {
      const silah = oyun.WK[(z() * oyun.WK.length) | 0], s = oyna(P, { silah, rakip, arena, enGen, tohum: tohumla(tohum, `yeni/${b}/${i}/${r}`) }, BOTLAR[b]);
      if (rakip.gen && s.sure >= t.VIS.at) { k.runGolge = r; k.sureGolge = sure + t.VIS.at; break; } // gölge ilk kez yoklamada görünür
      sure += s.sure; arena = s.sonrakiArena;
      if (s.kazandi) { if (!rakip.gen) { k.runGal = r; k.sureGal = sure; } rakip = s.yeniRakip; enGen = Math.max(enGen, rakip.gen); ilk = false; continue; }
      if (ilk) { ilk = false; kayip.push(s); const g = Object.keys(s.build).length ? t.ilkD() : null, W = oyun.WK.filter((w) => oyun.BEATS[w].includes(silah)), w = W[(z() * W.length) | 0];
        if (g) canlar.forEach((hp, c) => dovus[c].push(oyna(P, { silah: w, rakip: oyun.FIRST, ilk: { ...g, hp }, tohum: tohumla(tohum, `yeni/${b}/${i}/golge`) }, BOTLAR[b]))); }
    }
    kisi.push(k);
  }
  P.kapat();
  return { kisi, kayip: kayip.map(({ evre, sure, build }) => ({ evre, sure, guc: Object.keys(build).length })), dovus: dovus.map((d) => d.map(({ kazandi, evre, sure, sonuc }) => ({ kazandi, evre, sure, sonuc }))), canlar, hata: P.hatalar.slice(0, 3) };
}

const yuzde = (a, b) => (b ? '%' + Math.round((100 * a) / b) : '-');
const dilim = (a, q) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : NaN; };
const uc = (a, f = (v) => (v === Infinity ? '15 run+' : v)) => !a.length ? '-' : [0.25, 0.5, 0.75].map((q) => f(dilim(a, q))).join(' / ');
const dk = (s) => (s === Infinity ? '15 run+' : (s / 60).toFixed(1));


function yaz(b, { kisi, kayip, dovus, canlar }) {
  console.log(`\n## ${b} (${n} kişi)`);
  console.log(`İlk galibiyet, run (çeyrek / ortanca / dörtte üç): ${uc(kisi.map((k) => k.runGal))}; oynanan dakika: ${uc(kisi.map((k) => k.sureGal), dk)}; ilk run'da kazanan ${yuzde(kisi.filter((k) => k.runGal === 1).length, n)}, ${EN_COK} run'da hiç kazanamayan ${yuzde(kisi.filter((k) => k.runGal === Infinity).length, n)}`);
  console.log(`Kendi gölgesini ilk görüş, run: ${uc(kisi.map((k) => k.runGolge))}; dakika: ${uc(kisi.map((k) => k.sureGolge), dk)}`);
  const e = (v) => yuzde(kayip.filter((s) => s.evre === v).length, kayip.length);
  console.log(`Kaybedilen ilk run'lar (${kayip.length}): sürüde ${e('sürü')}, yoklamada ${e('yoklama')}, finalde ${e('rakip')}; yenilgi dakikası ${uc(kayip.map((s) => s.sure), dk)}; güç sayısı ${uc(kayip.map((s) => s.guc))}`);
  canlar.forEach((hp, c) => { const D = dovus[c]; if (D.length) console.log(`Kısa dövüş, can ${hp}: ${D.length} kişiden ${yuzde(D.filter((s) => s.kazandi).length, D.length)} kazanır; gölgeyi gören ${yuzde(D.filter((s) => s.evre === 'rakip').length, D.length)}; süre (sn) ${uc(D.map((s) => s.sure), Math.round)}, kazanınca ${uc(D.filter((s) => s.kazandi).map((s) => s.sure), Math.round)}; zaman aşımı ${D.filter((s) => s.sonuc === 'zaman aşımı').length}`); });
}

if (process.send) process.once('message', ([b, bas, adim]) => process.send(olc(b, bas, adim), () => process.exit(0)));
else (async () => {
  const adim = Math.max(1, Math.min(os.cpus().length, n));
  for (const b of hangi === 'hepsi' ? ['acemi', 'orta', 'iyi'] : [hangi]) {
    const parca = await Promise.all([...Array(adim).keys()].map((bas) => new Promise((tamam, olmadi) => {
      const c = fork(__filename, process.argv.slice(2), { serialization: 'advanced' }); // Infinity bozulmadan geçsin
      c.once('message', tamam); c.once('error', olmadi); c.once('exit', (k) => k && olmadi(new Error('işlem kapandı: ' + k))); c.send([b, bas, adim]);
    })));
    const h = parca.flatMap((p) => p.hata);
    if (h.length) { console.error('Oyun hatası: ' + h.slice(0, 3).join('; ')); process.exitCode = 1; }
    yaz(b, { kisi: parca.flatMap((p) => p.kisi), kayip: parca.flatMap((p) => p.kayip), dovus: parca[0].canlar.map((_, c) => parca.flatMap((p) => p.dovus[c])), canlar: parca[0].canlar });
  }
})();
