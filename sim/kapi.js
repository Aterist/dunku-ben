#!/usr/bin/env node
// Açık kapı ölçümü: rakip her atış yaptığında "buradan kaçılır mıydı" diye bakar. Kullanım: node sim/kapi.js [--dosya index.html] [--tohum 1] [--sure 40]
// Yöntem: atış anında alandaki bütün mermi, halka ve yer tehlikeleri kopyalanır. Oyuncu TEPKI kadar durur, sonra 33 basit
// hareketten birini yapar: olduğu yerde kalır, 16 yönden birine ADIMLIK kayıp durur ya da o yöne düz yürür. UFUK boyunca hiçbir şeye
// değmeyen hareketler sayılır. Hiç yoksa o atış "kapalı"dır. Saçma ateşten 0,35 sn önce koniyi gösterdiği için onda tepki süresi sıfırdır.
// Rakibe YAKIN'dan daha yakınken yapılan atışlar ayrı sayılır: orada mermi tepki süresinden önce gelir, kaçış rakipten uzak durmaktır.
// Mızrak saplamadan önce hattını gösterir: hattın göründüğü an da ölçülür, tehlike o hatların saplanacağı andır.
// Sonraki atışlar ve rakibin kendi hareketi hesaba katılmaz; insan yolda yön de değiştirebilir.
const fs = require('fs');
const path = require('path');
const { pencere, uretec, tohumla, ADIM } = require('./cekirdek');
const { BOTLAR } = require('./botlar');

const W = 1500, HIZ = 178, TEPKI = 0.25, UFUK = 1.4, YON = 16, ADIMLIK = 26, YAKIN = 110;
const kirp = (v, a, b) => (v < a ? a : v > b ? b : v);

// En üst düzey atış yükseltmeleri. Zemin etkileri (yıldırım, zehir, bomba, girdap) ayrı senaryodadır.
const EN_UST = { cok: 3, sekme: 3, cam: 3, sabit: 3, hirs: 3 };
const SENARYO = {
  ilk: { ad: 'İlk rakip', b: { cok: 1, sekme: 1 }, gen: 0, can: 0.6 },
  gelismis: { ad: 'Gelişmiş rakip', b: { cok: 3, zehir: 3, salgin: 3, patlama: 3, zincir: 3, sekme: 3 }, gen: 3, can: 0.6 },
  enUst: { ad: 'En üst atış', b: EN_UST, gen: 8, can: 0.15 },
  ikizli: { ad: 'En üst atış ve İkiz', b: { ...EN_UST, ikiz: 3 }, gen: 8, can: 0.15 },
  // Güç birleşimleri (BIR): en üst atış yükseltmelerinin üstüne birer eş güç
  kirpi: { ad: 'En üst atış ve Kirpi', b: { ...EN_UST, kalkan: 3, diken: 3 }, gen: 8, can: 0.15 },
  hortum: { ad: 'En üst atış ve Ateş Hortumu', b: { ...EN_UST, girdap: 3, iz: 3 }, gen: 8, can: 0.15 },
  ucuz: { ad: 'En üst atış ve Üçüz', b: { ...EN_UST, ikiz: 3 }, gen: 8, can: 0.15 },
  paraton: { ad: 'En üst atış ve Paratoner', b: { ...EN_UST, zincir: 3 }, gen: 8, can: 0.15 },
  ordu: { ad: 'En üst atış ve Gölge Ordusu', b: { ...EN_UST, ikiz: 3, suru: 3 }, gen: 8, can: 0.15 },
  ikramiye: { ad: 'En üst atış ve İkramiye', b: { ...EN_UST, kumar: 3, sekme: 3 }, gen: 8, can: 0.15 },
  kumar: { ad: 'En üst atış, Kumar ve Buz', b: { ...EN_UST, sekme: 2, kumar: 3, buz: 3 }, gen: 8, can: 0.15 }, // sekme de 3 olunca İkramiye olur
  varyant: { ad: 'En üst atış ve Varyant', b: { ...EN_UST, zehir: 3, salgin: 3 }, gen: 8, can: 0.15 },
  kan: { ad: 'En üst atış ve Kan Bombası', b: { ...EN_UST, patlama: 3, vampir: 3 }, gen: 8, can: 0.15 },
  kirik: { ad: 'En üst atış ve Kırık Ayna', b: { ...EN_UST, cok: 2, buz: 1, kirilma: 3, ayna: 3 }, gen: 8, can: 0.15 }, // çoğalma da 3 olunca Ayna Salonu olur
  salon: { ad: 'En üst atış ve Ayna Salonu', b: { ...EN_UST, buz: 1, kirilma: 3, ayna: 3 }, gen: 8, can: 0.15 },
  gok: { ad: 'En üst atış ve dörtlü birleşim', b: { ...EN_UST, kalkan: 3, diken: 3, zincir: 3 }, gen: 8, can: 0.15 },
  kis: { ad: 'En üst atış ve beşinci birleşim', b: { ...EN_UST, buz: 3, cam: 3 }, gen: 8, can: 0.15 },
};

// Atış anındaki tehlikelerden kaçıran hareket sayısı (0..33). miz: rakip hattını gösterirken MIZRAK.r verilir
function kurtaran(G, miz) {
  const p = G.p, dt = 1 / 30, n = Math.round(UFUK / dt), r = p.r;
  const yol = [{ vx: 0, vy: 0, x: p.x, y: p.y, dur: 0, ok: true }], tepki = G.rv.w === 'sacma' ? 0 : TEPKI;
  for (let k = 0; k < YON; k++) for (const dur of [ADIMLIK / HIZ, 9]) yol.push({ vx: Math.cos((k * 2 * Math.PI) / YON) * HIZ, vy: Math.sin((k * 2 * Math.PI) / YON) * HIZ, x: p.x, y: p.y, dur, ok: true });
  const F = G.F.filter((f) => f.life > 0).map((f) => ({ x: f.x, y: f.y, vx: f.vx, vy: f.vy, life: f.life, b: f.b, r: f.r }));
  const H = G.fr.filter((h) => !h.hit).map((h) => ({ x: h.x, y: h.y, r: h.r, g: h.g, gap: h.gap || 0.62, max: h.max || 430 }));
  // 'kis' alanı can götürmez, yalnızca yavaşlatır; bu yüzden kaçılacak tehlike sayılmaz
  const Z = G.zone.filter((z) => z.k !== 'kis').map((z) => ({ x: z.x, y: z.y, r: z.r, k: z.k, t: z.t, live: z.t > 0 ? (z.k === 'yildirim' ? 0.15 : z.k === 'bomba' ? 0.1 : z.life || 3.5) : z.live }));
  const b = G.boss, HAT = miz && b.mz ? b.mz : [], an = miz ? Math.round(miz.nisan / dt) : -1;
  for (let i = 1; i <= n; i++) {
    for (const f of F) {
      f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt;
      if (f.x < 0 || f.x > W || f.y < 0 || f.y > W) {
        if (f.b > 0) { f.b--; if (f.x < 0 || f.x > W) f.vx *= -1; else f.vy *= -1; f.x = kirp(f.x, 1, W - 1); f.y = kirp(f.y, 1, W - 1); f.life += 0.8; } else f.life = 0;
      }
    }
    for (const h of H) h.r += 195 * dt;
    for (const z of Z) { if (z.t > 0) z.t -= dt; else z.live -= dt; }
    for (const y of yol) {
      if (!y.ok) continue;
      if (i * dt > tepki && i * dt <= tepki + y.dur) { y.x = kirp(y.x + y.vx * dt, r, W - r); y.y = kirp(y.y + y.vy * dt, r, W - r); }
      if (F.some((f) => f.life > 0 && Math.hypot(f.x - y.x, f.y - y.y) < f.r + r - 3)) { y.ok = false; continue; }
      if (i === an && HAT.some((a) => { const dx = y.x - b.x, dy = y.y - b.y, on = dx * Math.cos(a) + dy * Math.sin(a), q = r - 3; return on > 0 && on - q < miz.uz && Math.hypot(dx, dy) - q >= miz.ic && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < miz.en + q; })) { y.ok = false; continue; }
      if (Z.some((z) => z.t <= 0 && z.live > 0 && z.k !== 'girdap' && Math.hypot(z.x - y.x, z.y - y.y) < z.r + r - (z.k === 'mayin' ? 8 : 6))) { y.ok = false; continue; }
      if (H.some((h) => { if (h.r <= 0 || h.r >= h.max || Math.abs(Math.hypot(h.x - y.x, h.y - y.y) - h.r) >= r) return false; const q = Math.atan2(y.y - h.y, y.x - h.x) - h.g; return Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) > h.gap; })) y.ok = false;
    }
  }
  return yol.filter((y) => y.ok).length;
}

// Kumar'ın dev mermisi duran oyuncuyu yerinden kaldırır: rakibe dik iki yandan kaçında, tek adım (dev merminin eninden az fazlası) kayıp durmak kurtarır (0..2).
// Oyuncunun o anki hızıyla ölçülür (Buz %38 yavaşlatır); tepki insan için biraz uzun tutulur. Yalnızca havadaki mermilere bakar.
const DEV_R = 15, DEV_ADIM = 32, DEV_TEPKI = 0.3;
function tekAdim(G) {
  const p = G.p, b = G.boss, r = p.r, a = Math.atan2(p.y - b.y, p.x - b.x), dt = 1 / 30, hiz = HIZ * (p.slow > 0 ? 0.62 : 1);
  const yol = [1, -1].map((s) => ({ vx: -Math.sin(a) * s * hiz, vy: Math.cos(a) * s * hiz, x: p.x, y: p.y, ok: true }));
  const F = G.F.filter((f) => f.life > 0).map((f) => ({ x: f.x, y: f.y, vx: f.vx, vy: f.vy, life: f.life, r: f.r }));
  for (let i = 1; i <= 66; i++) {
    for (const f of F) { f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt; if (f.x < 0 || f.x > W || f.y < 0 || f.y > W) f.life = 0; }
    for (const y of yol) {
      if (i * dt > DEV_TEPKI && i * dt <= DEV_TEPKI + DEV_ADIM / hiz) { y.x = kirp(y.x + y.vx * dt, r, W - r); y.y = kirp(y.y + y.vy * dt, r, W - r); }
      if (F.some((f) => f.life > 0 && Math.hypot(f.x - y.x, f.y - y.y) < f.r + r - 3)) y.ok = false;
    }
  }
  return yol.filter((y) => y.ok).length;
}

// Dövüş içinde her dev mermi çıktığında iki yana bakar. yavas: oyuncu dövüş boyunca yavaşlamıştır. YAKIN'dan yakındakiler sayılmaz.
function devOlc(P, b, rakipSilah, tohum, sure, yavas) {
  const { t, rnd } = P, bot = BOTLAR.iyi, o = { atis: 0, uzak: 0, kapali: 0 };
  for (const silah of P.oyun.WK) {
    const h = tohumla(tohum, `dev/${rakipSilah}/${silah}`), bz = uretec(h ^ 0x9e3779b9), gor = new Set(); rnd.kur(h);
    t.D = null; t.S = { ...JSON.parse(P.kayit), rival: { w: rakipSilah, b: { ...b }, hp: 5000, gen: 5 }, hist: [], foes: {}, mute: true, mus: false, lang: 'tr', ar: 'meydan' };
    t.start(silah);
    const G = t.G, d = bot.basla(G, bz); G.visDone = true; G.magN = 99; G.t = G.run;
    for (let n = 0; n * ADIM < sure; n++) {
      G.spawn = 9; G.xp = 0; if (yavas) G.p.slow = 9;
      if (n % bot.tepki === 0) bot.yuru(G, t.inp, d, bz);
      t.step(ADIM); G.p.hp = G.p.max; G.boss.hp = G.boss.max * 0.6; G.boss.fz = 0; G.over = false;
      for (const f of G.F) if (f.r === DEV_R && !gor.has(f)) { gor.add(f); o.atis++; if (Math.hypot(G.p.x - G.boss.x, G.p.y - G.boss.y) >= YAKIN) { o.uzak++; if (!tekAdim(G)) o.kapali++; } }
    }
    t.inp.x = 0; t.inp.y = 0;
  }
  return o;
}

// Bir rakip dövüşünü oynatır; iki tarafın canı sabit tutulur, her atışta kapıya bakılır
function dovus(P, senaryo, rakipSilah, silah, tohum, sure) {
  const { t, rnd } = P, S = SENARYO[senaryo], bot = BOTLAR.iyi, bz = uretec(tohum ^ 0x9e3779b9);
  rnd.kur(tohum);
  t.D = null;
  t.S = { ...JSON.parse(P.kayit), rival: { w: rakipSilah, b: { ...S.b }, hp: 5000, gen: S.gen }, hist: [], foes: {}, mute: true, mus: false, lang: 'tr', ar: 'meydan' };
  t.start(silah);
  const G = t.G, d = bot.basla(G, bz), K = [], dip = [], ara = [];
  G.visDone = true; G.magN = 99; G.t = G.run;
  let n = 0, onceki = 9, son = 0, hat = null, mermi = 0, mermiEn = 0;
  while (n * ADIM < sure) {
    G.spawn = 9; G.xp = 0; // yalnızca rakip
    if (n % bot.tepki === 0) bot.yuru(G, t.inp, d, bz);
    t.step(ADIM); n++;
    const b = G.boss;
    G.p.hp = G.p.max; b.hp = b.max * S.can; b.fz = 0; G.over = false;
    mermi += G.F.length; mermiEn = Math.max(mermiEn, G.F.length);
    if (b.cd > onceki + 0.2) { (Math.hypot(G.p.x - b.x, G.p.y - b.y) >= YAKIN ? K : dip).push(kurtaran(G)); if (son) ara.push((n - son) * ADIM); son = n; }
    if (b.mz && b.mz !== hat) (Math.hypot(G.p.x - b.x, G.p.y - b.y) >= YAKIN ? K : dip).push(kurtaran(G, t.MIZRAK.r)); // hat göründü
    onceki = b.cd; hat = b.mz;
  }
  t.inp.x = 0; t.inp.y = 0;
  return { K, dip, ara, mermi: mermi / n, mermiEn };
}

function olc(P, senaryo, rw, tohum, sure) {
  const K = [], ara = []; let m = 0, en = 0, dip = 0;
  for (const silah of P.oyun.WK) { const r = dovus(P, senaryo, rw, silah, tohumla(tohum, `kapi/${senaryo}/${rw}/${silah}`), sure); K.push(...r.K); dip += r.dip.length; ara.push(...r.ara); m += r.mermi / P.oyun.WK.length; en = Math.max(en, r.mermiEn); }
  const ort = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  return { atis: K.length, dip, kapali: K.filter((k) => !k).length / (K.length || 1), dar: K.filter((k) => k < 3).length / (K.length || 1), yon: ort(K), ara: ort(ara), enKisa: Math.min(...ara), mermi: m, mermiEn: en };
}

module.exports = { kurtaran, tekAdim, devOlc, dovus, olc, SENARYO, TEPKI, UFUK, YON };

if (require.main === module) {
  const o = { dosya: path.join(__dirname, '..', 'index.html'), tohum: 1, sure: 40 };
  for (let i = 2; i < process.argv.length; i += 2) { const k = process.argv[i].replace(/^--/, ''); if (!(k in o)) throw new Error('Bilinmeyen seçenek: ' + process.argv[i]); o[k] = typeof o[k] === 'number' ? Number(process.argv[i + 1]) : process.argv[i + 1]; }
  const P = pencere(fs.readFileSync(o.dosya, 'utf8'));
  console.log('| Rakip | Silahı | Atış (dipten) | Atış arası (en kısa) | Alandaki mermi (en çok) | Kapalı atış | 3 hareketten az | Ort. kurtaran hareket (33 üzerinden) |\n|---|---|---|---|---|---|---|---|');
  for (const s of Object.keys(SENARYO)) for (const rw of P.oyun.WK) {
    const r = olc(P, s, rw, o.tohum, o.sure);
    if (!r.atis) { console.log(`| ${SENARYO[s].ad} | ${P.oyun.ad[rw]} | 0 (${r.dip}) | | ${r.mermi.toFixed(1)} (${r.mermiEn}) | | | |`); continue; }
    console.log(`| ${SENARYO[s].ad} | ${P.oyun.ad[rw]} | ${r.atis} (${r.dip}) | ${r.ara.toFixed(2)} sn (${r.enKisa.toFixed(2)}) | ${r.mermi.toFixed(1)} (${r.mermiEn}) | %${Math.round(r.kapali * 100)} | %${Math.round(r.dar * 100)} | ${r.yon.toFixed(1)} |`);
  }
  console.log('\nKumar: dev mermi çıktığında iki yana tek adım da kapalı mı (110 px\'ten uzakta; bütün oyuncu silahlarıyla)\n\n| Rakibin gücü | Silahı | Dev mermi (uzaktan) | Kapalı |\n|---|---|---|---|');
  for (const [ad, b, y] of [['Kumar', { cok: 2, kumar: 3 }, 0], ['Kumar, oyuncu yavaşlamış', { cok: 2, kumar: 3 }, 1], ['İkramiye, oyuncu yavaşlamış', { cok: 2, kumar: 3, sekme: 3 }, 1]]) for (const rw of P.oyun.WK) {
    const r = devOlc(P, b, rw, o.tohum, o.sure, y); console.log(`| ${ad} | ${P.oyun.ad[rw]} | ${r.atis} (${r.uzak}) | %${Math.round((r.kapali / (r.uzak || 1)) * 100)} |`);
  }
  P.kapat();
}
