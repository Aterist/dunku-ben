// Açık kapı testleri: rakibin uzak atışlarında, en üst yükseltmelerde bile, kaçılabilecek bir boşluk kalır ve duran oyuncu yine vurulur.
// Çalıştırma: node tests/kapi.test.js (npm test'in parçası)
const fs = require('fs'), path = require('path');
const { pencere, ADIM } = require('../sim/cekirdek');
const { olc, kurtaran, TEPKI } = require('../sim/kapi');
let hata = 0; const ok = (c, m) => { if (c) console.log('  ok  ' + m); else { hata++; console.log('  FAIL ' + m); } };
const P = pencere(fs.readFileSync(process.argv[2] || path.join(__dirname, '..', 'index.html'), 'utf8')), t = P.t, ad = P.oyun.ad;

// Tek atışı gerçek oyunda oynatır. yan: 0 durur, +1/-1 rakibe dik yönde bir adım (22 px) kayıp durur. Vurulduysa true döner.
function tekAtis(w, b, mesafe, tohum, yan) {
  P.rnd.kur(tohum);
  t.D = null; t.S = { ...JSON.parse(P.kayit), rival: { w, b, hp: 5000, gen: 3 }, mute: true, mus: false, lang: 'tr', ar: 'meydan' };
  t.start('civi');
  const G = t.G, p = G.p; G.visDone = true; G.magN = 99; G.spawn = 99; G.t = G.run; t.inp.x = t.inp.y = 0; t.step(ADIM);
  const r = G.boss, aci = tohum * 2.4; r.x = p.x + Math.cos(aci) * mesafe; r.y = p.y + Math.sin(aci) * mesafe; r.vx = 0;
  G.F = []; G.zone = []; G.fr = []; G.spawn = 99; r.cd = w === 'sacma' ? 0.35 : 0; // saçma önce koniyi gösterir
  const a = Math.atan2(p.y - r.y, p.x - r.x), can = p.hp = p.max;
  let atti = false;
  for (let i = 0; i < 1.6 / ADIM; i++) {
    const z = i * ADIM, yuru = yan && z >= TEPKI && z < TEPKI + 22 / 178;
    t.inp.x = yuru ? -Math.sin(a) * yan : 0; t.inp.y = yuru ? Math.cos(a) * yan : 0;
    G.spawn = 99; G.xp = 0; t.step(ADIM);
    if (G.F.length || G.zone.length) { atti = true; r.cd = 99; } // yalnızca bu atış ölçülür
    if (p.hp < can) return true;
  }
  if (!atti) throw new Error('Atış olmadı: ' + w);
  return false;
}

console.log('Her atışta bir adımlık kapı');
// Mesafeler silahın menzili içindedir (saçma tanesi Çoğalma'sız yaklaşık 300, Çoğalma 3'te yaklaşık 400 px gider)
for (const w of ['civi', 'sacma', 'mayin']) {
  let n = 0, kapali = 0, durunca = 0;
  for (const cok of [0, 1, 2, 3]) for (const sekme of [0, 3]) for (const m of w === 'sacma' ? [130, 160, 200, 240] : [130, 180, 240, 290]) for (let s = 1; s <= 5; s++) {
    n++; const b = { cok, sekme }, T = s * 97 + m + cok;
    if (tekAtis(w, b, m, T, 1) && tekAtis(w, b, m, T, -1)) kapali++;
    if (tekAtis(w, b, m, T, 0)) durunca++;
  }
  ok(!kapali, `${ad[w]}: ${n} atışın hepsinde bir yana tek adım kurtarıyor (kapalı ${kapali})`);
  ok(durunca >= n * 0.9, `${ad[w]}: duran oyuncu hâlâ vuruluyor (${durunca}/${n})`);
}

{ // Çoğalma'yla uzayan Saçma uzakta da kapı bırakır
  let n = 0, kapali = 0;
  for (const cok of [2, 3]) for (const sekme of [0, 3]) for (const m of [320, 400]) for (let s = 1; s <= 10; s++) {
    n++; const b = { cok, sekme }, T = s * 97 + m + cok;
    if (tekAtis('sacma', b, m, T, 1) && tekAtis('sacma', b, m, T, -1)) kapali++;
  }
  ok(!kapali, `${ad.sacma}: uzaktan (320 ve 400 px) atılınca da tek adım kurtarıyor (kapalı ${kapali}/${n})`);
}

console.log('Duvar dibinde ve köşede');
// Oyuncu (x, y)'de durur, rakip gelmiştir
function kur(w, b, x, y, tohum) {
  P.rnd.kur(tohum);
  t.D = null; t.S = { ...JSON.parse(P.kayit), rival: { w, b, hp: 5000, gen: 0 }, mute: true, mus: false, lang: 'tr', ar: 'meydan' };
  t.start('civi');
  const G = t.G; G.visDone = true; G.magN = 99; G.spawn = 99; G.t = G.run; t.inp.x = t.inp.y = 0; G.p.x = x; G.p.y = y; t.step(ADIM); G.F = []; G.zone = []; G.fr = [];
  return G;
}
for (const w of ['civi', 'sacma', 'mayin']) {
  let enAz = 1e9, vuran = 0, yer = 0, n = 0, kapali = 0;
  for (const [x, y] of [[13, 13], [1487, 13], [1487, 1487], [13, 1487], [13, 750], [750, 13], [25, 25]]) {
    const G = kur(w, { cok: 1, sekme: 1 }, x, y, 31); let atis = 0, kayip = 0; yer++;
    for (let i = 0; i < 20 / ADIM; i++) { const c = G.boss.cd; G.spawn = 99; G.xp = 0; G.boss.hp = G.boss.max; t.step(ADIM); if (G.boss.cd > c + 0.6) atis++; kayip += G.p.max - G.p.hp; G.p.hp = G.p.max; G.over = false; }
    enAz = Math.min(enAz, atis); if (kayip > 0) vuran++;
    for (const sekme of [0, 3]) for (let s = 1; s <= 10; s++) { // tek atış: rakip arenanın içinde, silahın menzilinde
      const G = kur(w, { cok: 3, sekme }, x, y, s * 13), m = w === 'sacma' ? 160 : 200; let q = s * 2.4;
      while (Math.min(x + Math.cos(q) * m, y + Math.sin(q) * m) < 30 || Math.max(x + Math.cos(q) * m, y + Math.sin(q) * m) > 1470) q += 0.3;
      G.boss.x = x + Math.cos(q) * m; G.boss.y = y + Math.sin(q) * m; G.boss.cd = w === 'sacma' ? 0.35 : 0;
      for (let i = 0; i < 60 && !G.F.length; i++) { G.spawn = 99; t.step(ADIM); }
      n++; if (!kurtaran(G)) kapali++;
    }
  }
  ok(enAz >= 8 && vuran === yer, `${ad[w]}: köşe ve duvar sığınak değil, duran oyuncuya ateş edilir (20 sn'de en az ${enAz} atış, ${vuran}/${yer} yerde vuruldu)`);
  ok(kapali <= n * 0.05, `${ad[w]}: duvar dibinde de kaçış var (kapalı ${kapali}/${n})`);
}

console.log('Dövüş içinde, üst üste atışlarla');
for (const w of P.oyun.WK) {
  const ilk = olc(P, 'ilk', w, 1, 40), ust = olc(P, 'enUst', w, 1, 40);
  ok(ilk.kapali <= 0.05 && ust.kapali <= 0.08, `${ad[w]}: kaçışsız atış ilk rakipte %${Math.round(ilk.kapali * 100)}, en üst düzeyde %${Math.round(ust.kapali * 100)} (110 px'ten uzak ${ilk.atis} ve ${ust.atis} atış)`);
  ok(ust.enKisa >= 0.55 && ust.ara < ilk.ara * 0.75, `${ad[w]}: atış aralığı en üstte ${ust.enKisa.toFixed(2)} sn, yükseltmeler yine hızlandırıyor (ilk rakip ${ilk.ara.toFixed(2)} sn)`);
}
ok(!P.hatalar.length, 'sayfa hatası yok ' + P.hatalar.join('; '));
P.kapat();
console.log(hata ? `\n${hata} kapı testi başarısız` : '\nKapı testleri geçti'); process.exit(hata ? 1 : 0);
