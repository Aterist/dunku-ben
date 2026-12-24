// Simülasyon testleri: aynı tohum aynı sonucu verir, farklı tohum farklı sonuç verir, botlar oyunu hatasız oynar.
// Çalıştırma: npm test (oyun testlerinden sonra çalışır)
const fs = require('fs');
const path = require('path');
const { pencere, oyna, tohumla } = require('../sim/cekirdek');
const { botBul, TANINAN } = require('../sim/botlar');
const { isler, MOD } = require('../sim/senaryolar');
const { ozetle, markdown } = require('../sim/ozet');
const { denetle } = require('../sim/esik');
const { karsilastir } = require('../sim/fark');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let fails = 0;
const ok = (c, m) => { if (c) console.log('  ok  ' + m); else { fails++; console.log('  FAIL ' + m); } };
const rakip = { w: 'civi', b: { cok: 1, sekme: 1 }, hp: 2400, gen: 0 };
// Dört arena ve yeni silah da denensin diye işler farklı arenalarda
const IS = [
  { silah: 'civi', bot: 'acemi', rakip, arena: 'meydan', tohum: tohumla(7, 'a') },
  { silah: 'testere', bot: 'orta', rakip, arena: 'sutun', tohum: tohumla(7, 'b') },
  { silah: 'mayin', bot: 'iyi', rakip: { ...rakip, w: 'mayin' }, arena: 'firtina', tohum: tohumla(7, 'c') },
  { silah: 'sacma', bot: 'zorla:salgin', rakip, arena: 'camur', tohum: tohumla(7, 'd') },
];
const tur = (P, n = IS.length) => JSON.stringify(IS.slice(0, n).map((is) => oyna(P, is, botBul(is.bot, P.oyun))));

console.log('Simülasyon');
const P1 = pencere(html);
const a = tur(P1), b = tur(P1); // aynı pencerede art arda
const P2 = pencere(html);
const c = tur(P2, 2); // yeni pencerede, ilk iki iş
ok(a === b, 'aynı tohum aynı pencerede aynı sonucu verir');
ok(JSON.stringify(JSON.parse(a).slice(0, 2)) === c, 'aynı tohum yeni pencerede aynı sonucu verir');
const r = JSON.parse(a);
ok(r.every((x) => x.sure > 5 && x.seviye >= 1 && ['kazandı', 'öldü', 'zaman aşımı'].includes(x.sonuc)), 'her run bir sonuçla biter: ' + r.map((x) => x.sonuc + ' ' + x.sure).join(', '));
ok(r.filter((x) => !x.kazandi && x.sonuc === 'öldü').every((x) => x.olduren && x.olduren !== '?'), 'ölen run\'da öldüren yazıyor');
const d = JSON.stringify(oyna(P2, { ...IS[0], tohum: tohumla(8, 'a') }, botBul('acemi', P2.oyun)));
ok(d !== JSON.stringify(r[0]), 'farklı tohum farklı sonuç verir');
// Görsel zar (V) oynanışı etkilemez: aynı oynanış tohumu, farklı görsel tohum, aynı sonuç
const gor = (is, v) => { P2.t.vseed = v; return JSON.stringify(oyna(P2, is, botBul(is.bot, P2.oyun))); };
const GELISMIS = { silah: 'dalga', bot: 'zorla:kumar', rakip: { w: 'sacma', b: { cok: 3, zehir: 3, salgin: 3, patlama: 3, zincir: 3, sekme: 3 }, hp: 5000, gen: 3 }, arena: 'meydan', tohum: tohumla(7, 'e') };
ok(gor(IS[1], 1) === gor(IS[1], 987654321) && gor(IS[1], 5) === JSON.stringify(r[1]) && gor(GELISMIS, 1) === gor(GELISMIS, 42), 'görsel rastgelelik değişince run sonucu değişmez');
ok(P1.hatalar.length === 0 && P2.hatalar.length === 0, 'botlar oynarken sayfa hatası yok ' + P1.hatalar.concat(P2.hatalar).join(';'));
ok(r.every((x, i) => x.arena === IS[i].arena), 'her run istenen arenada oynanır');
// İş listesi, rapor, eşik denetimi ve karşılaştırma
const oyun = { ...P1.oyun, ozet: 'test' };
for (const m of Object.keys(MOD)) { const L = isler(m, 1, oyun), L2 = isler(m, 1, oyun); ok(JSON.stringify(L) === JSON.stringify(L2) && new Set(L.map((x) => x.ad)).size === L.length, `"${m}" iş listesi sabit ve adları tekil (${L.length} iş)`); }
const L = isler('kisa', 1, oyun);
const sahte = L.map((is, i) => [{ ...r[i % r.length] }]);
const R = ozetle(L, sahte, { mod: 'kisa', tohum: 1, oyun });
const md = markdown(R);
ok(R.runSayisi === L.length && md.includes('Silah eşleşmeleri') && md.includes('Arenalar') && !/undefined|NaN/.test(md), 'rapor üretilir, içinde boş değer yok');
const E = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'sim', 'esikler.json'), 'utf8'));
const S = denetle(R, E);
ok(S.length >= E.kurallar.length && S.every((x) => x.olcum !== 'yok'), 'her eşik kuralı raporda bir ölçü buluyor ' + S.filter((x) => x.olcum === 'yok').map((x) => x.ad).join('; '));
ok(new Set(S.map((x) => x.ad)).size === S.length && (E.bilinen || []).every((b) => S.some((x) => x.ad === b.kural)), 'kural adları tekil, bilinen ihlaller var olan kurallara bağlı');
// Bozuk rapor sessizce geçmez: eksik ölçünün kuralı kaybolmaz, geçersiz sayı "tamam" sayılmaz; az run'lı geçerli ölçü ayrı kalır
const boz = (f) => { const X = JSON.parse(JSON.stringify(R)); f(X); return denetle(X, E); };
const bozuklar = (L) => L.filter((x) => x.sonuc === 'bozuk');
const donguSayisi = S.filter((x) => x.ad.startsWith('Gelişmiş rakip: karşılık kenarı')).length;
ok(!bozuklar(S).length, 'sağlam raporda bozuk ölçü yok');
const e1 = boz((X) => { delete X.kademe.gelismis.dongu; }), e2 = boz((X) => { delete X.kademe.gelismis.dongu['sacma>civi']; }), e3 = boz((X) => { delete X.yukseltme.oncelik; });
ok(e1.length === S.length && bozuklar(e1).length === donguSayisi && donguSayisi === 20, 'silinen karşılık tablosunun her kuralı bozuk çıkar');
ok(e2.length === S.length && bozuklar(e2).length === 2 && bozuklar(e2).every((x) => x.ad.includes('Saçma > Çivi')), 'silinen tek kenar bozuk çıkar');
ok(e3.length === S.length && bozuklar(e3).length === P1.oyun.UK.length, 'silinen yükseltme tablosunun her kuralı bozuk çıkar');
const kBoz = (v) => { const L = boz((X) => { const g = X.kademe.ilk.genel.acemi; g.n = 50; if (v === undefined) delete g.k; else g.k = v; }); return L.find((x) => x.ad === 'İlk rakip: acemi bot kazanma').sonuc; };
ok([undefined, null, 'x', -1, 51].every((v) => kBoz(v) === 'bozuk') && kBoz(10) === 'tamam', 'eksik ya da geçersiz galibiyet sayısı "tamam" sayılmaz');
const az = boz((X) => { Object.assign(X.kademe.ilk.genel.acemi, { n: 3, k: 1 }); }).find((x) => x.ad === 'İlk rakip: acemi bot kazanma');
ok(az.sonuc === 'ölçülemedi' && az.olcum === 'n=3', 'geçerli ama az run\'lı ölçü "ölçülemedi" kalır');
// Komutun çıkış kodu: sağlam rapor 0, bozuk rapor 1
const gecici = fs.mkdtempSync(path.join(require('os').tmpdir(), 'esik-'));
const cikis = (X, ad) => { const f = path.join(gecici, ad); fs.writeFileSync(f, JSON.stringify(X)); return require('child_process').spawnSync(process.execPath, [path.join(__dirname, '..', 'sim', 'esik.js'), f], { encoding: 'utf8' }); };
const depo = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'sim', 'rapor.json'), 'utf8')), eksik = JSON.parse(JSON.stringify(depo));
delete eksik.kademe.ilk.genel.acemi.k;
const c0 = cikis(depo, 'saglam.json'), c1 = cikis(eksik, 'bozuk.json');
fs.rmSync(gecici, { recursive: true });
ok(c0.status === 0 && c1.status === 1 && c1.stderr.includes('Bozuk rapor'), 'eşik komutu bozuk raporda hata verir');
ok(karsilastir(R, R).includes('değişmedi'), 'aynı raporun farkı "değişmedi" der');
// Simülasyon içeriği oyundan okur; botların tanımadığı silah ya da yükseltme kalmasın
ok(JSON.stringify(P1.oyun.WK) === JSON.stringify([...P1.t.WK]) && JSON.stringify(P1.oyun.UK) === JSON.stringify([...P1.t.UK]), 'simülasyonun silah ve yükseltme listesi oyundaki WK ve UK ile aynı');
const yok = [...P1.oyun.WK.filter((w) => !TANINAN.silah.includes(w)), ...P1.oyun.UK.filter((u) => !TANINAN.yukseltme.includes(u))];
ok(!yok.length, 'botlar oyundaki her silahı ve yükseltmeyi tanıyor (yenisi sim/botlar.js tablolarına eklenir) ' + yok.join(', '));
ok(P1.oyun.WK.every((w) => P1.oyun.BEATS[w].every((z) => P1.oyun.WK.includes(z) && z !== w)), 'karşılık tablosu oyundan okunuyor');
P1.kapat(); P2.kapat();
console.log(fails ? `\n${fails} simülasyon testi başarısız` : '\nBütün simülasyon testleri geçti');
process.exit(fails ? 1 : 0);
