// Açık kapı testleri: rakibin uzak atışlarında, en üst yükseltmelerde bile, kaçılabilecek bir boşluk kalır ve duran oyuncu yine vurulur.
// Çalıştırma: node tests/kapi.test.js (npm test'in parçası)
const fs = require('fs'), path = require('path');
const { pencere, ADIM } = require('../sim/cekirdek');
const { olc, kurtaran, devOlc, TEPKI } = require('../sim/kapi');
let hata = 0; const ok = (c, m) => { if (c) console.log('  ok  ' + m); else { hata++; console.log('  FAIL ' + m); } };
const P = pencere(fs.readFileSync(process.argv[2] || path.join(__dirname, '..', 'index.html'), 'utf8')), t = P.t, ad = P.oyun.ad;

// Tek atışı gerçek oyunda oynatır. yan: 0 durur, +1/-1 rakibe dik yönde bir adım (22 px) kayıp durur. ug: rakip uğursuz (Kırık Ayna). Vurulduysa true döner.
function tekAtis(w, b, mesafe, tohum, yan, ug) {
  P.rnd.kur(tohum);
  t.D = null; t.S = { ...JSON.parse(P.kayit), rival: { w, b, hp: 5000, gen: 3 }, mute: true, mus: false, lang: 'tr', ar: 'meydan' };
  t.start('civi');
  const G = t.G, p = G.p; G.visDone = true; G.magN = 99; G.spawn = 99; G.t = G.run; t.inp.x = t.inp.y = 0; t.step(ADIM);
  const r = G.boss, aci = tohum * 2.4; r.x = p.x + Math.cos(aci) * mesafe; r.y = p.y + Math.sin(aci) * mesafe; r.vx = 0;
  G.F = []; G.zone = []; G.fr = []; G.spawn = 99; r.cd = w === 'sacma' ? 0.35 : w === 'mizrak' ? t.MIZRAK.r.nisan : 0; // saçma önce koniyi, mızrak hattını gösterir
  if (ug) r.ug = G.t + 9;
  const a = Math.atan2(p.y - r.y, p.x - r.x), can = p.hp = p.max;
  let atti = false;
  for (let i = 0; i < 1.6 / ADIM; i++) {
    const z = i * ADIM, yuru = yan && z >= TEPKI && z < TEPKI + 22 / 178;
    t.inp.x = yuru ? -Math.sin(a) * yan : 0; t.inp.y = yuru ? Math.cos(a) * yan : 0;
    G.spawn = 99; G.xp = 0; t.step(ADIM);
    if (G.F.length || G.zone.length || (w === 'mizrak' && G.sap.length)) { atti = true; r.cd = 99; } // yalnızca bu atış ölçülür
    if (p.hp < can) return true;
  }
  if (!atti) throw new Error('Atış olmadı: ' + w);
  return false;
}

console.log('Her atışta bir adımlık kapı');
// Mesafeler silahın menzili içindedir (saçma tanesi Çoğalma'sız yaklaşık 300, Çoğalma 3'te yaklaşık 400 px gider)
for (const w of ['civi', 'sacma', 'mayin', 'mizrak']) {
  let n = 0, kapali = 0, durunca = 0;
  for (const cok of [0, 1, 2, 3]) for (const sekme of [0, 3]) for (const m of w === 'mizrak' ? [130, 200, 290, 360] : w === 'sacma' ? [130, 160, 200, 240] : [130, 180, 240, 290]) for (let s = 1; s <= 5; s++) {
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

// Uğursuz rakip (Kırık Ayna): duran oyuncuyu ıskalar, bir yana tek adım yine kurtarır
for (const w of ['civi', 'sacma', 'mayin', 'mizrak']) {
  let n = 0, kapali = 0, durunca = 0;
  for (const cok of [0, 3]) for (const sekme of [0, 3]) for (const m of w === 'sacma' ? [130, 200, 240] : [130, 200, 290]) for (let s = 1; s <= 5; s++) {
    n++; const b = { cok, sekme }, T = s * 97 + m + cok;
    if (tekAtis(w, b, m, T, 1, 1) && tekAtis(w, b, m, T, -1, 1)) kapali++;
    if (tekAtis(w, b, m, T, 0, 1)) durunca++;
  }
  ok(!kapali && durunca <= n * 0.05, `${ad[w]}, uğursuz rakip: duran oyuncu ıskalanır (vurulan ${durunca}/${n}), tek adım da kurtarır (kapalı ${kapali})`);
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
for (const w of ['civi', 'sacma', 'mayin', 'mizrak']) {
  let enAz = 1e9, vuran = 0, yer = 0, n = 0, kapali = 0;
  for (const [x, y] of [[13, 13], [1487, 13], [1487, 1487], [13, 1487], [13, 750], [750, 13], [25, 25]]) {
    const G = kur(w, { cok: 1, sekme: 1 }, x, y, 31); let atis = 0, kayip = 0; yer++;
    for (let i = 0; i < 20 / ADIM; i++) { const c = G.boss.cd; G.spawn = 99; G.xp = 0; G.boss.hp = G.boss.max; t.step(ADIM); if (G.boss.cd > c + 0.6) atis++; kayip += G.p.max - G.p.hp; G.p.hp = G.p.max; G.over = false; }
    enAz = Math.min(enAz, atis); if (kayip > 0) vuran++;
    for (const sekme of [0, 3]) for (let s = 1; s <= 10; s++) { // tek atış: rakip arenanın içinde, silahın menzilinde
      const G = kur(w, { cok: 3, sekme }, x, y, s * 13), m = w === 'sacma' ? 160 : 200; let q = s * 2.4;
      while (Math.min(x + Math.cos(q) * m, y + Math.sin(q) * m) < 30 || Math.max(x + Math.cos(q) * m, y + Math.sin(q) * m) > 1470) q += 0.3;
      G.boss.x = x + Math.cos(q) * m; G.boss.y = y + Math.sin(q) * m; G.boss.cd = w === 'sacma' ? 0.35 : w === 'mizrak' ? t.MIZRAK.r.nisan : 0;
      for (let i = 0; i < 60 && !G.F.length && !G.boss.mz; i++) { G.spawn = 99; t.step(ADIM); }
      n++; if (!kurtaran(G, w === 'mizrak' && t.MIZRAK.r)) kapali++;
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

console.log('Güç birleşimleri');
// Birleşimin saldırısı gerçek oyunda çıkar; çıktığı anda, rakibin öbür atışları da havadayken, kaçıran hareket aranır.
// Oyuncu burada hiç kaçmadığı için o an zaten vurmak üzere olan bir mermi olabilir. Sayılan, birleşimin kapattığı kaçıştır: onun parçaları (yeni) olmasaydı açık olan.
const kapatti = (G, yeni) => { if (kurtaran(G)) return false; const o = [G.F, G.zone, G.fr]; for (const k of ['F', 'zone', 'fr']) G[k] = G[k].filter((q) => !yeni(q)); const v = kurtaran(G) > 0; [G.F, G.zone, G.fr] = o; return v; };
const es = (k) => Object.fromEntries(t.BIR[k].es.map((q) => [q, 3]));
{
  const an = { // saldırının çıktığı anı yakalar
    kirpi: (G, o) => { const v = o.v && !G.boss.dkn; o.v = G.boss.dkn; return v; },
    paraton: (G, o) => { const v = G.boss.prN > (o.v || 0); o.v = G.boss.prN; return v; },
    gok: (G, o) => { const v = G.boss.goN > (o.v || 0); o.v = G.boss.goN; return v; },
    kirik: (G, o) => { G.boss.ay = 1; const v = G.boss.ayT > (o.v ?? 9) + 0.5; o.v = G.boss.ayT; return v; },
    salon: (G, o) => { G.boss.ay = 1; const v = G.boss.ayT > (o.v ?? 9) + 0.5; o.v = G.boss.ayT; return v; },
    hortum: (G, o) => { const z = G.zone.find((z) => z.k === 'ates' && z.r === t.RGUC.hortum.r && !o[z.x]); if (z) o[z.x] = 1; return !!z; },
  };
  for (const k of Object.keys(an)) {
    let n = 0, kapali = 0, erken = 0;
    for (const w of P.oyun.WK) for (let s = 1; s <= 6; s++) for (const yer of [[750, 750], [40, 750], [30, 30]]) {
      const G = kur(w, es(k), yer[0], yer[1], s * 41), o = {}, eski = new Set(); let q = s * 2.4; const m = 115 + s * 22;
      while (Math.min(yer[0] + Math.cos(q) * m, yer[1] + Math.sin(q) * m) < 30) q += 0.3;
      G.boss.x = yer[0] + Math.cos(q) * m; G.boss.y = yer[1] + Math.sin(q) * m;
      for (let i = 0; i < 16 / ADIM; i++) {
        G.spawn = 99; G.xp = 0; G.p.hp = G.p.max; G.over = false; G.boss.hp = G.boss.max; G.B = []; for (const q of [...G.F, ...G.zone, ...G.fr]) eski.add(q); t.step(ADIM);
        if (!an[k](G, o)) continue;
        for (const z of G.zone) if (z.t > 0 && !z.g && (z.k === 'ates' || z.k === 'yildirim' && z.r === (t.RGUC[k] || t.RGUC.paraton).r)) { z.g = 1; if (z.t < 0.98) erken++; }
        if (Math.hypot(G.p.x - G.boss.x, G.p.y - G.boss.y) < 110) continue;
        n++; if (kapatti(G, (q) => !eski.has(q))) kapali++;
      }
    }
    ok(n >= 60 && kapali <= n * 0.05 && !erken, `${t.BIR[k].bir && !t.BIR[k].tek ? 'Dörtlü birleşim' : t.BIR[k].n}: ortada, duvarda ve köşede kaçış var, işaretler 1 sn önceden görünür (kapalı ${kapali}/${n})`);
  }
}
{ // Ateş Hortumu tam altında açılırsa: çekişe karşı yürüyen, yavaşlamışken bile yanmadan çıkar; duran yanar
  const dene = (aci, yavas) => {
    const G = kur('civi', es('hortum'), 750, 750, 7), p = G.p, b = G.boss; b.x = 750 - 400; b.y = 750;
    for (let i = 0; i < 200 && !G.zone.some((z) => z.k === 'girdap'); i++) { G.spawn = 99; b.cd = 99; if (yavas) p.slow = 9; t.step(ADIM); }
    const z = G.zone.find((z) => z.k === 'girdap'); if (!z) throw new Error('Girdap açılmadı');
    p.x = z.x; p.y = z.y; p.hp = p.max; G.B = [];
    for (let i = 0; i < 4 / ADIM; i++) { G.spawn = 99; b.cd = b.sx = 99; b.sk = 99; G.zone = G.zone.filter((q) => q.r !== 20); if (yavas) p.slow = 9; const y = aci != null && i * ADIM > TEPKI; t.inp.x = y ? Math.cos(aci) : 0; t.inp.y = y ? Math.sin(aci) : 0; t.step(ADIM); }
    t.inp.x = t.inp.y = 0; return p.max - p.hp;
  };
  ok([0, 1].every((y) => [0, 1.6, 3.1, 4.7].every((a) => !dene(a, y))) && dene(null, 0) > 0, 'Ateş Hortumu: ortasına düşen, yürüyünce yanmadan çıkar, duran yanar');
}
{ // Rakibin girdabı: yavaşlayan ve çamurdaki oyuncu da yürüyerek kurtulur, tutarken rakip daha seyrek vurur
  const cik = (yavas, camur) => {
    const G = kur('civi', { girdap: 3 }, 750, 750, 7), p = G.p, b = G.boss; if (camur) { G.ar = 'camur'; G.obs = [{ x: 750, y: 750, r: 900 }]; } b.x = 200; b.y = 750; G.zone = [{ x: 750, y: 750, r: 140, t: 0, live: 99, k: 'girdap' }]; p.x = 760; p.y = 750; const x0 = p.x;
    for (let i = 0; i < 1 / ADIM; i++) { G.spawn = 99; b.cd = b.sx = 99; if (yavas) p.slow = 9; t.inp.x = 1; t.inp.y = 0; t.step(ADIM); } t.inp.x = 0; return p.x - x0;
  }, h = cik(0, 0), oran = [cik(1, 0) / h / 0.62, cik(0, 1) / h / 0.7, cik(1, 1) / h / 0.434];
  ok(h > 60 && oran.every((o) => Math.abs(o - 1) < 0.1), `girdaptan yürüyerek çıkılır, yavaşken de aynı oranda (${h.toFixed(0)} px/sn; ${oran.map((o) => o.toFixed(2))})`);
  const at = (tut) => { const G = kur('civi', { girdap: 1 }, 750, 750, 7), b = G.boss; let n = 0; b.x = 750 - 270; b.y = 750; for (let i = 0; i < 20 / ADIM; i++) { G.spawn = 99; b.sx = 99; b.hp = b.max; G.B = []; G.p.hp = G.p.max; G.zone = tut ? [{ x: G.p.x, y: G.p.y, r: 95, t: 0, live: 9, k: 'girdap' }] : []; const f = G.F.length; t.step(ADIM); if (G.F.length > f) n++; G.F = []; } return n; }, a = at(0), y = at(1);
  ok(a > 10 && y < a * 0.65 && y > a * 0.35, `girdap tutarken rakip yarı hızda saldırır (${a} yerine ${y})`);
}
{ // Üçüz: art arda üç vuruşla çıkar, vuramazsa dağılır
  const G = kur('civi', es('ucuz'), 750, 750, 5), b = G.boss, R = t.RGUC.ucuz, bekle = (sn) => { for (let i = 0; i < sn / ADIM; i++) { G.spawn = 99; b.cd = 99; if (b.cl) b.cl.cd = 99; if (b.cl2) b.cl2.cd = 99; G.F = []; G.B = []; G.p.hp = G.p.max; b.hp = b.max; t.step(ADIM); } }, vur = () => { G.p.inv = 0; t.hurt(5, 'Rakibin mermisi', 1); };
  for (let i = 0; i < 6; i++) { vur(); bekle(R.ara + 0.5); } const seyrek = !!b.cl2;
  for (let i = 0; i < R.n; i++) { vur(); bekle(1); } const cikti = !!b.cl2; bekle(R.sure);
  ok(!seyrek && cikti && !b.cl2, 'Üçüz: aralıklı vuruşta ikinci gölge çıkmaz, art arda vurunca çıkar, bir süre vuramayınca dağılır');
}
for (const w of P.oyun.WK) { // iki gölge birden, rakip vurdukça
  let n = 0, kapali = 0;
  for (let s = 1; s <= 10; s++) {
    const G = kur(w, es('ucuz'), 750, 750, s * 17), b = G.boss, eski = new Set(); b.x = 750 + Math.cos(s) * 220; b.y = 750 + Math.sin(s) * 220; let o = 0;
    for (let i = 0; i < 20 / ADIM; i++) {
      G.spawn = 99; G.xp = 0; G.p.hp = G.p.max; G.over = false; b.hp = b.max; G.B = []; b.us = 3; b.uv = G.t; t.inp.x = Math.cos(i / 90 + s); t.inp.y = Math.sin(i / 90 + s); for (const q of [...G.F, ...G.zone, ...G.fr]) eski.add(q); t.step(ADIM);
      if (b.cl2.cd > o + 0.5 && Math.hypot(G.p.x - b.x, G.p.y - b.y) >= 110) { n++; if (kapatti(G, (q) => !eski.has(q) && (q.d && q.k === 'mayin' || Math.hypot(q.x - b.cl2.x, q.y - b.cl2.y) < 12))) kapali++; } o = b.cl2.cd;
    }
  }
  t.inp.x = t.inp.y = 0;
  ok(n >= 30 && kapali <= n * 0.05, `Üçüz, ${ad[w]}: iki gölge ve rakip birlikteyken de kaçış var (kapalı ${kapali}/${n})`);
}

{ // Ayna: vurdukça gelen tek mermi, öbür atışlarla üst üste gelse de kaçışı kapatmaz; çıktığı an duran oyuncu yana çekilip kurtulur
  for (const w of P.oyun.WK) {
    let n = 0, kapali = 0, enAz = 9;
    for (let s = 1; s <= 8; s++) {
      const G = kur(w, { ayna: 3, cok: 2 }, s % 2 ? 750 : 40, s % 3 ? 750 : 40, s * 23), b = G.boss, eski = new Set(); let o = 9, son = -9;
      for (let i = 0; i < 16 / ADIM; i++) {
        G.spawn = 99; G.xp = 0; G.p.hp = G.p.max; G.over = false; b.hp = b.max; G.B = []; b.ay = 1; t.inp.x = Math.cos(i / 80 + s); t.inp.y = Math.sin(i / 80 + s); for (const q of [...G.F, ...G.zone, ...G.fr]) eski.add(q); t.step(ADIM);
        if ((b.ayT ?? 0) > o + 0.5) { enAz = Math.min(enAz, G.t - son); son = G.t; if (Math.hypot(G.p.x - b.x, G.p.y - b.y) >= 110) { n++; if (kapatti(G, (q) => !eski.has(q))) kapali++; } } o = b.ayT ?? 0;
      }
    }
    t.inp.x = t.inp.y = 0;
    ok(n >= 25 && kapali <= n * 0.05 && enAz >= t.AYNA.r.ara[3] - 0.05, `Rakibin Aynası, ${ad[w]}: kaçış açık kalır, en sık ${enAz.toFixed(1)} sn'de bir (kapalı ${kapali}/${n})`);
  }
}

{ // Kumar: dev mermi tek başınayken bir yana tek adım kurtarır, yavaşlamışken de; duran oyuncu vurulur, hasar aynıdır
  const dev = (m, tohum, yan, yavas, ug) => {
    const G = kur('civi', { kumar: 3 }, 750, 750, tohum), p = G.p, b = G.boss, q = tohum * 2.4; b.x = 750 + Math.cos(q) * m; b.y = 750 + Math.sin(q) * m; b.ik = 1; b.ikT = 0; if (ug) b.ug = G.t + 9;
    const a = Math.atan2(p.y - b.y, p.x - b.x), can = p.hp = p.max, hiz = 178 * (yavas ? 0.62 : 1); let f = null, z = 0;
    for (let i = 0; i < 6 / ADIM; i++) {
      if (yavas) p.slow = 9; if (f) z += ADIM; const y = yan && f && z >= TEPKI && z < TEPKI + 32 / hiz; t.inp.x = y ? -Math.sin(a) * yan : 0; t.inp.y = y ? Math.cos(a) * yan : 0;
      G.spawn = 99; G.xp = 0; b.cd = b.sx = 99; G.B = []; t.step(ADIM); f = f || G.F.find((o) => o.r === 15); if (p.hp < can) break; if (f && !(f.life > 0)) break;
    }
    t.inp.x = t.inp.y = 0; if (!f) throw new Error('Dev mermi çıkmadı'); return { can: can - p.hp, d: f.d };
  };
  for (const yavas of [0, 1]) {
    let n = 0, kapali = 0, durunca = 0, ug = 0, d = new Set();
    for (const m of [130, 180, 240, 320, 420]) for (let s = 1; s <= 6; s++) { const T = s * 97 + m; n++; if (dev(m, T, 1, yavas).can && dev(m, T, -1, yavas).can) kapali++; const o = dev(m, T, 0, yavas); if (o.can) durunca++; d.add(o.d); if (dev(m, T, 0, yavas, 1).can) ug++; }
    ok(!kapali && durunca === n && !ug && [...d].join() === '19', `Rakibin Kumar'ı, oyuncu ${yavas ? 'yavaşlamışken' : 'normal hızda'}: dev mermiden tek adımla kaçılır (kapalı ${kapali}/${n}), duran vurulur (${durunca}/${n}), uğursuz rakip ıskalar (${ug}), hasar ${[...d]}`);
  }
}
for (const w of P.oyun.WK) { // dövüş içinde, öbür mermiler havadayken; oyuncu yavaşken de aynı sıklıkta atar
  const g = { cok: 2, kumar: 3 }, a = devOlc(P, g, w, 1, 40), y = devOlc(P, g, w, 1, 40, 1), i = devOlc(P, { ...g, sekme: 3 }, w, 1, 25, 1), u = a.uzak + y.uzak + i.uzak, k = a.kapali + y.kapali + i.kapali;
  ok(k <= u * 0.04 && a.atis >= 40 && y.atis >= 40, `Rakibin Kumar'ı, ${ad[w]}: dev mermi öbür mermiler iki yanı kapatmışken çıkmaz (kapalı ${k}/${u}), susmaz da (200 sn'de ${a.atis}, oyuncu hep yavaşken ${y.atis})`);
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
