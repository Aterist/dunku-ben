// Simülasyon çekirdeği: oyunu (index.html) jsdom'da ekransız açar ve tek bir run'ı baştan sona oynatır.
// Oyuna dokunmaz: yalnızca window.__t, window.__bot ve Math.random üzerinden çalışır.
const { JSDOM, VirtualConsole } = require('jsdom');
const util = require('util');

const ADIM = 1 / 60; // oyunun kendi adımı; büyütülürse denge değişir, o yüzden sabit
const RAKIP_SURE_SINIRI = 150; // rakip dövüşü bu kadar saniyede bitmezse "zaman aşımı" sayılır
const SINIRSIZ_SURE_SINIRI = 3600; // sınırsız modda run bu kadar sürerse "zaman aşımı" sayılır: mod bitmiyor demektir

// Tohumlu rastgele sayı üreteci (mulberry32)
function uretec(tohum) {
  let a = tohum >>> 0;
  const f = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.kur = (s) => { a = s >>> 0; };
  return f;
}
// Ana tohum ve işin adından run tohumu üretir; böylece her run diğerlerinden bağımsızdır, sıra ve işçi sayısı sonucu değiştirmez
function tohumla(ana, anahtar) {
  let h = 2166136261 >>> 0;
  const s = ana + '|' + anahtar;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}

// Oyunu açar. Oyun R=Math.random'ı yüklenirken aldığı için üreteç sayfa çalışmadan önce yerleştirilir.
function pencere(html) {
  const rnd = uretec(1);
  const hatalar = [];
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    url: 'https://example.test/sim/',
    virtualConsole: new VirtualConsole(),
    beforeParse(w) {
      w.Math.random = rnd;
      w.__bot = true; // oyun seviye ve bitiş ekranlarını çizmez
      w.TextEncoder = util.TextEncoder; w.TextDecoder = util.TextDecoder;
      if (!w.crypto || !w.crypto.getRandomValues) w.crypto = { getRandomValues: (a) => a.fill(7) };
      Object.defineProperty(w.navigator, 'language', { value: 'tr-TR' });
      const bos = new Proxy(function () {}, { get: (t, k) => (k === 'canvas' ? {} : bos), apply: () => bos });
      w.HTMLCanvasElement.prototype.getContext = () => bos;
      w.matchMedia = () => ({ matches: false });
      w.requestAnimationFrame = () => 0; // gerçek zamanlı döngü çalışmaz, adımları simülasyon atar
      w.setInterval = () => 0; // müzik zamanlayıcısı gerekmez
      w.addEventListener('error', (e) => hatalar.push(e.message));
    },
  });
  const w = dom.window, t = w.__t;
  if (!t) throw new Error('Oyun açılamadı: window.__t yok. ' + hatalar.join('; '));
  for (const k of ['WK', 'UK', 'WEP', 'UP', 'ARENA', 'BEATS', 'FIRST']) if (!t[k]) throw new Error('Bu oyun sürümü window.__t içinde ' + k + ' vermiyor; simülasyon içeriği oyundan okur.');
  // İçerik oyundan okunur: yeni silah, yükseltme veya arena eklenince simülasyon kendiliğinden kapsar
  const kopya = (o) => JSON.parse(JSON.stringify(o));
  const ad = {};
  for (const o of [t.WEP, t.UP, t.ARENA]) for (const k of Object.keys(o)) ad[k] = o[k].n;
  const oyun = {
    WK: [...t.WK], UK: [...t.UK], ARENA: Object.keys(t.ARENA), FIRST: kopya(t.FIRST), EDGE: kopya(t.EDGE),
    BEATS: Object.fromEntries(t.WK.map((k) => [k, [].concat(kopya(t.BEATS[k]))])), // her silahın yendikleri, dizi olarak
    need: Object.fromEntries(t.UK.filter((k) => t.UP[k].need).map((k) => [k, t.UP[k].need])), ad,
    ACIL: kopya(t.ACIL || {}), // nesille açılan içerik ve açıldığı nesil
  };
  // Oyunun ilk açılıştaki kaydı: her run bunun temiz bir kopyasıyla başlar, böylece oyun kayda yeni alan eklerse simülasyon bozulmaz
  const kayit = JSON.stringify(t.S);
  return { w, t, rnd, hatalar, oyun, kayit, kapat: () => w.close() };
}

// Tek run. is: {silah, rakip:{w,b,hp,gen}, arena, tohum, duello, ilk, enGen}. sinirsiz: sınırsız mod, rakip verilse de kullanılmaz. enGen: oyuncunun ulaştığı en yüksek nesil; verilmezse 0'dır, nesille açılan güçler teklif edilmez. ilk: verilirse run yerine ilk yenilgiden sonraki kısa dövüş oynanır (oyundaki ilkD() çıktısı). duello: rakip bir meydan okuma gibi oynanır (normal run kadar, Meydan); 'kisa' ise 2 dakika, hızlı seviye. Kaydı döndürür; S.rival ve S.ar oyunun kendi kuralıyla güncellenir.
function oyna(P, is, bot) {
  const { t, rnd, w } = P;
  rnd.kur(is.tohum);
  const botRnd = uretec(is.tohum ^ 0x9e3779b9); // botun kararları oyunun zar akışını bozmasın diye ayrı akış
  t.D = null;
  t.S = { ...JSON.parse(P.kayit), rival: JSON.parse(JSON.stringify(is.rakip)), hist: [], foes: {}, enGen: is.enGen || 0, mute: true, mus: false, lang: 'tr', ar: is.arena || 'meydan' };
  t.inp.x = 0; t.inp.y = 0;
  if (is.duello) t.D = { ...JSON.parse(JSON.stringify(is.rakip)), ...(is.duello === 'kisa' && { kisa: 1 }), name: 'Rakip', id: '', to: '', code: '' };
  if (is.sinirsiz) t.D = t.snzD();
  if (is.ilk) t.ilkBasla(is.silah, JSON.parse(JSON.stringify(is.ilk))); else t.start(is.silah);
  const G = t.G;
  const durum = bot.basla ? bot.basla(G, botRnd, is) : {};
  const yeniden = () => { w.document.getElementById('reroll').click(); return G.offer; };
  let n = 0, zamanAsimi = false, enAzCan = 1, yoklamaGordu = false, rakipteCan = null;
  while (!G.over) {
    if (t.mode === 'level') { t.take(bot.sec(G, G.offer, durum, botRnd, yeniden)); continue; }
    if (n % bot.tepki === 0) bot.yuru(G, t.inp, durum, botRnd);
    t.step(ADIM); n++;
    if (G.vis) yoklamaGordu = true;
    if (is.sinirsiz && G.t >= SINIRSIZ_SURE_SINIRI) { zamanAsimi = true; break; }
    if (G.boss) {
      if (rakipteCan === null) rakipteCan = G.p.hp / G.p.max;
      if (G.t - G.bossT > RAKIP_SURE_SINIRI) { zamanAsimi = true; break; }
    } else enAzCan = Math.min(enAzCan, G.p.hp / G.p.max);
  }
  t.inp.x = 0; t.inp.y = 0;
  const kazandi = !!(G.over && G.boss && G.boss.dead);
  const top = Object.values(G.dmg).reduce((a, b) => a + b, 0) || 1;
  const hasar = {};
  for (const k of Object.keys(G.dmg).sort()) hasar[k] = +(G.dmg[k] / top).toFixed(3);
  return {
    kazandi,
    sonuc: kazandi ? 'kazandı' : zamanAsimi ? 'zaman aşımı' : 'öldü',
    evre: G.boss ? 'rakip' : G.vis ? 'yoklama' : 'sürü', // run nerede bitti
    sure: +G.t.toFixed(1),
    rakipSure: G.boss ? +(G.t - G.bossT).toFixed(1) : null,
    olduren: kazandi || zamanAsimi ? '' : G.killer || '?',
    seviye: G.L,
    ...(is.sinirsiz && { kesilen: G.kills, kalabalik: G.E.length }),
    arena: G.ar,
    build: { ...G.b },
    rakipCan: G.boss ? +(Math.max(0, G.boss.hp) / G.boss.max).toFixed(3) : null,
    kalanCan: +(Math.max(0, G.p.hp) / G.p.max).toFixed(3),
    enAzCan: +enAzCan.toFixed(3),
    rakibeGelisCan: rakipteCan === null ? null : +rakipteCan.toFixed(3),
    yaraladi: !!G.wound,
    yoklamaGordu,
    hasar,
    yeniRakip: kazandi ? JSON.parse(JSON.stringify(t.S.rival)) : null,
    sonrakiArena: t.S.ar,
  };
}

module.exports = { pencere, oyna, uretec, tohumla, ADIM, RAKIP_SURE_SINIRI };
