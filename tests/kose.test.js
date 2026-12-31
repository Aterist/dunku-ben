// Köşe testleri: uzaktan vuran rakip duvara dayanıp kalmaz, sıyrılması da oyuncuya ek tehlike getirmez.
// Çalıştırma: node tests/kose.test.js (npm test'in parçası)
const fs = require('fs'), path = require('path');
const { pencere, ADIM, tohumla } = require('../sim/cekirdek');
const { olc, dovus } = require('../sim/kose');
let hata = 0; const ok = (c, m) => { if (c) console.log('  ok  ' + m); else { hata++; console.log('  FAIL ' + m); } };
const P = pencere(fs.readFileSync(process.argv[2] || path.join(__dirname, '..', 'index.html'), 'utf8')), t = P.t, ad = P.oyun.ad, K = t.KOSE, FIN = t.FIN, W = 1500;
const UZAK = P.oyun.WK.filter((w) => w !== 'testere');

console.log('Duvarda sıkışmaz');
// Eski oyunda bu oyuncu rakibi tek seferde 50 sn'den uzun tutuyordu; süre sıyrılma aralığıyla (KOSE.ara) sınırlıdır
for (const w of UZAK) {
  const r = olc(P, 'kovalayan', w, 5, 30, 'meydan', 1);
  ok(r.en < K.ara + 1 && r.sik / r.sn < 0.5, `${ad[w]}: hep üstüne yürünse de en çok ${r.en.toFixed(1)} sn duvarda kalır, sürenin %${Math.round(r.sik / r.sn * 100)}'i`);
  ok(r.sik / r.sn > 0.1, `${ad[w]}: duvara sıkıştırmak yine işe yarar (%${Math.round(r.sik / r.sn * 100)})`);
}
{ const r = olc(P, 'kovalayan', 'testere', 5, 20, 'meydan', 1); ok(!r.sivris, 'üstüne koşan Testere sıyrılmaz'); }
for (const ar of ['sutun', 'gecit', 'camur']) if (P.oyun.ARENA?.[ar] || t.ARENA?.[ar]) { const r = olc(P, 'kovalayan', 'civi', 6, 25, ar, 1); ok(r.en < K.ara + 1, `${ar}: burada da en çok ${r.en.toFixed(1)} sn`); }

// Köşeye konmuş rakip, yanında duran oyuncu
function kur(w, ek = {}, x = 40, y = 40) {
  P.rnd.kur(11); t.D = null; t.S = { ...JSON.parse(P.kayit), rival: { w, b: ek, hp: 5000, gen: 0 }, mute: true, mus: false, lang: 'tr', ar: 'meydan' };
  t.start('civi'); const G = t.G; G.visDone = true; G.magN = 99; G.spawn = 99; G.t = G.run; t.inp.x = t.inp.y = 0; t.step(ADIM);
  const b = G.boss; b.x = x; b.y = y; b.cd = 0; G.p.x = x + 60; G.p.y = y + 60; G.F = []; G.zone = []; G.B = []; return G;
}
const adim = (G) => { G.spawn = 99; G.xp = 0; G.B = []; G.cd = 9; G.boss.hp = G.boss.max * 0.6; G.over = false; t.step(ADIM); };
// Oyuncu hep köşeyi kapatır: rakibin ortaya bakan yanında durur
const kapat = (G) => { const b = G.boss, u = Math.hypot(W / 2 - b.x, W / 2 - b.y); G.p.x = b.x + (W / 2 - b.x) / u * 60; G.p.y = b.y + (W / 2 - b.y) / u * 60; };

console.log('Sıyrılma');
for (const w of UZAK) {
  const G = kur(w), b = G.boss; let n = 0, basla = [], once = 0, eskiF = new Set(), yeni = 0, govde = 0, isaretYol = 0, uzak = 0, x0, y0;
  for (let i = 0; i < 20 / ADIM; i++) {
    const s0 = b.sy > 0, dash = b.sy > 0 && b.sy < K.sure; if (!s0) kapat(G);
    const p = G.p, x = b.x, y = b.y; p.hp = p.max; p.inv = 0; for (const q of [...G.F, ...G.zone]) eskiF.add(q); if (s0) { G.F = G.F.filter((q) => !eskiF.has(q)); G.zone = []; if (dash) { p.x = b.x; p.y = b.y; } }
    adim(G);
    if (s0) { if ([...G.F, ...G.zone].some((q) => !eskiF.has(q))) yeni++; if (p.hp < p.max) govde++; if (b.sy >= K.sure) isaretYol = Math.max(isaretYol, Math.hypot(b.x - x, b.y - y)); }
    if (b.sy > 0 && !(once > 0)) { basla.push(G.t); x0 = b.x; y0 = b.y; if (!G.parts.some((q) => q.ring)) isaretYol = 99; }
    if (!(b.sy > 0) && once > 0) uzak = Math.max(uzak, Math.hypot(b.x - x0, b.y - y0));
    once = b.sy;
  }
  const ara = basla.slice(1).map((v, i) => v - basla[i]);
  ok(basla.length >= 2 && Math.min(...ara) >= K.ara - 0.05, `${ad[w]}: ${basla.length} kez sıyrıldı, iki sıyrılma arası en az ${Math.min(...ara).toFixed(1)} sn`);
  ok(isaretYol < 1, `${ad[w]}: önce yerinde durup işaret verir`);
  ok(!yeni && !govde, `${ad[w]}: sıyrılırken ateş etmez, içinden geçtiği oyuncuya vurmaz (${yeni}, ${govde})`);
  ok(uzak > 120, `${ad[w]}: sıyrılınca duvardan ayrılır (${Math.round(uzak)} px)`);
}
{ // Öbür güçleri de bekler: sayaçları dolmuş olsa bile sıyrılırken ve hemen ardından vurmaz, sonra kaldığı yerden sürer
  const G = kur('civi', { ayna: 3, kalkan: 3, diken: 3, suru: 3, iz: 3 }), b = G.boss, p = G.p; let n = 0, kac = 0, hasar = 0, sonra = 0;
  for (let i = 0; i < 20 / ADIM; i++) {
    const s = b.sy > 0 || b.syS > 0; if (!s) kapat(G); else { p.x = b.x + 20; p.y = b.y; n++; b.ay = 1; b.ayT = 0; b.dkn = 1; b.shield = 0; b.dkT = 0; b.suT = 0; G.F = []; G.zone = []; }
    G.E = [b]; p.hp = p.max; p.inv = 0; adim(G);
    if (b.sy > 0 || b.syS > 2 * ADIM) { if (s) { kac += G.F.length + G.zone.length + G.E.length - 1; if (p.hp < p.max) hasar++; } } else sonra += G.E.length - 1 + G.F.length;
  }
  ok(n > 60 && !kac && !hasar && sonra > 0, `sıyrılırken Ayna, Kirpi, Gölge Sürüsü ve Ateş İzi de bekler (${kac}, ${hasar}; ${n} adım), sonra sürer (${sonra})`);
}
{ // Hızlanmış Mızrak da sıyrılırken nişana girip durmaz
  const G = kur('mizrak', { hirs: 3, cam: 3, cok: 1 }), b = G.boss; let n = 0, nis = 0, yol = 0, sonra = 0;
  for (let i = 0; i < 20 / ADIM; i++) { const s = b.sy > 0, x = b.x, y = b.y; kapat(G); if (s) { G.p.x += 90; G.p.y += 90; } G.p.hp = G.p.max; G.p.inv = 0; b.hs = 6; G.rv.gen = 8; adim(G); b.hp = b.max * 0.3; if (s) { n++; if (b.mz) nis++; yol += Math.hypot(b.x - x, b.y - y); } else if (b.mz) sonra++; }
  ok(n > 60 && !nis && yol > 240 && sonra > 0, `hızlanmış Mızrak sıyrılırken nişan almaz (${nis}/${n}, ${Math.round(yol)} px), sonra yine alır`);
}
{ // İşaretten önce oyuncunun gerçekten sıkıştırması gerekir, uzaktan yürüyünce başlamaz
  const G = kur('civi'), b = G.boss; let n = 0; for (let i = 0; i < 6 / ADIM; i++) { b.x = 40; b.y = 40; G.p.x = 40 + 220; G.p.y = 40; G.p.hp = G.p.max; adim(G); if (b.sy > 0) n++; } ok(!n, 'oyuncu uzaktayken sıyrılma başlamaz');
  const g = kur('civi'), c = g.boss; let m = 0; for (let i = 0; i < 6 / ADIM; i++) { c.x = 40; c.y = 40; kapat(g); c.fz = 1; g.p.hp = g.p.max; adim(g); if (c.sy > 0) m++; } ok(!m, 'donmuş rakip sıyrılamaz');
}
{ // İmza hamlesi sıyrılmayla üst üste binmez
  const G = kur('civi', { cok: 3, sekme: 2 }), b = G.boss; let ust = 0, im = 0, sy = 0; for (let i = 0; i < 40 / ADIM; i++) { if (!(b.sy > 0)) kapat(G); if (b.sy > K.sure && b.hp > b.max * 0.5) b.hp = b.max * 0.45; G.p.hp = G.p.max; G.spawn = 99; G.xp = 0; G.B = []; G.cd = 9; G.over = false; t.step(ADIM); const h = b.im != null && b.im <= FIN.hazir; if (b.sy > 0) { sy++; if (h) ust++; } if (h) im++; } ok(sy > 0 && !ust, 'sıyrılırken imza hamlesine başlamaz');
}
{ // Aynı tohumla aynı dövüş: sıyrılma zar atmaz, süs tarafı sonucu değiştirmez
  const a = JSON.stringify(dovus(P, 'kovalayan', 'civi', 'sacma', tohumla(3, 'z'), 12, 'meydan')), b = JSON.stringify(dovus(P, 'kovalayan', 'civi', 'sacma', tohumla(3, 'z'), 12, 'meydan')); ok(a === b, 'aynı tohumla aynı dövüş çıkar');
}
P.kapat?.();
console.log(hata ? `\n${hata} test başarısız` : '\nTüm köşe testleri geçti'); process.exit(hata ? 1 : 0);
