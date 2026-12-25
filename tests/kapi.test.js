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

console.log('İmza hamleleri');
// Hamle gerçek oyunda oynatılır (girdabın çekişi, geç düşen yıldırım ve bomba dahil): oyuncu TEPKI kadar durur, sonra bir yöne belli bir süre yürür.
// Hiçbir şeye değmeden atlatan bir hareket varsa hamle açıktır. Rakibin öbür saldırıları burada susar; hepsi bir aradayken hamlenin çıktığı anı ikinci döngü ölçer.
function hamleAc(k, lv, yer, tohum, yavas) {
  const oyna = (aci, sure) => {
    const G = kur('civi', k === 'cift' ? {} : { [k]: lv }, yer[0], yer[1], tohum), p = G.p, b = G.boss; let q = tohum * 2.4, m = 130 + (tohum * 37) % 130;
    while (Math.min(yer[0] + Math.cos(q) * m, yer[1] + Math.sin(q) * m) < 30 || Math.max(yer[0] + Math.cos(q) * m, yer[1] + Math.sin(q) * m) > 1470) q += 0.3;
    b.x = yer[0] + Math.cos(q) * m; b.y = yer[1] + Math.sin(q) * m; b.hp = b.max * 0.4;
    let z = -1, o = 9; t.inp.x = t.inp.y = 0;
    for (let i = 0; i < 12 / ADIM && z < 5; i++) {
      G.spawn = 99; G.xp = 0; G.over = false; b.cd = 99; b.sx = 99; b.hp = Math.max(b.hp, b.max * 0.3); if (b.cl) b.cl.cd = 99; if (yavas) p.slow = 9;
      if (z < 0) { p.hp = p.max; p.inv = 0; p.x = yer[0]; p.y = yer[1]; G.B = []; } else { z += ADIM; b.im = 9; const y = z >= TEPKI && z < TEPKI + sure; t.inp.x = y ? Math.cos(aci) : 0; t.inp.y = y ? Math.sin(aci) : 0; }
      t.step(ADIM);
      if (z < 0) { if (b.im > o + 1) z = 0; o = b.im == null ? 9 : b.im; } else if (p.hp < p.max - 0.5) return false;
    }
    if (z < 0) throw new Error('Hamle çıkmadı: ' + k);
    return true;
  };
  for (const sure of [0.8, 0.15, 1.6, 9, 0.4]) for (let i = 0; i < 16; i++) if (oyna((i * 7 % 16) * Math.PI / 8, sure)) return true;
  return oyna(0, 0);
}
for (const k of Object.keys(t.IMZA)) {
  let n = 0, kapali = 0;
  for (const yer of [[750, 750], [750, 20], [20, 20], [1480, 1480], [1480, 600]]) for (const lv of [1, 3]) for (const yavas of [0, 1]) for (let s = 1; s <= 2; s++) { n++; if (!hamleAc(k, lv, yer, s * 13 + lv, yavas)) kapali++; }
  ok(!kapali, `${t.IMZA[k].n}: ortada, duvarda ve köşede, yavaşlamışken de kaçış var (kapalı ${kapali}/${n})`);
}
// Beş silahın hepsiyle, havadaki mermi ve testereler varken
for (const k of Object.keys(t.IMZA)) {
  let n = 0, kapali = 0, dar = 0;
  for (const w of P.oyun.WK) for (const lv of [1, 3]) for (let s = 1; s <= 8; s++) {
    const G = kur(w, k === 'cift' ? {} : { [k]: lv }, 750, 750, s * 31), m = 120 + s * 22, q = s * 2.4;
    G.boss.x = 750 + Math.cos(q) * m; G.boss.y = 750 + Math.sin(q) * m; G.boss.hp = G.boss.max * 0.4; let o = 9;
    for (let i = 0; i < 8 / ADIM; i++) { // rakip öbür saldırılarını da yapar; kaçış, hamle çıktığı anda ölçülür
      G.spawn = 99; G.xp = 0; G.p.hp = G.p.max; G.over = false; t.step(ADIM); const im = G.boss.im;
      if (im > o + 1) { if (Math.hypot(G.p.x - G.boss.x, G.p.y - G.boss.y) >= 110) { n++; const c = kurtaran(G); if (!c) kapali++; if (c < 3) dar++; } break; }
      o = im == null ? 9 : im;
    }
  }
  ok(n >= 40 && kapali <= n * 0.05 && dar <= n * 0.1, `${t.IMZA[k].n}: rakibin öbür saldırılarıyla birlikte de kaçış var (kapalı ${kapali}/${n}, dar ${dar})`);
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
