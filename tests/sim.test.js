// Simülasyon testleri: aynı tohum aynı sonucu verir, farklı tohum farklı sonuç verir, botlar oyunu hatasız oynar.
// Çalıştırma: npm test (oyun testlerinden sonra çalışır)
const fs = require('fs');
const path = require('path');
const { pencere, oyna, tohumla } = require('../sim/cekirdek');
const { botBul } = require('../sim/botlar');
const { isler, MOD } = require('../sim/senaryolar');
const { ozetle, markdown } = require('../sim/ozet');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let fails = 0;
const ok = (c, m) => { if (c) console.log('  ok  ' + m); else { fails++; console.log('  FAIL ' + m); } };
const rakip = { w: 'civi', b: { cok: 1, sekme: 1 }, hp: 2400, gen: 0 };
const IS = [
  { silah: 'civi', bot: 'acemi', rakip, tohum: tohumla(7, 'a') },
  { silah: 'testere', bot: 'orta', rakip, tohum: tohumla(7, 'b') },
  { silah: 'dalga', bot: 'iyi', rakip, tohum: tohumla(7, 'c') },
  { silah: 'sacma', bot: 'zorla:salgin', rakip, tohum: tohumla(7, 'd') },
];
const tur = (P, n = IS.length) => JSON.stringify(IS.slice(0, n).map((is) => oyna(P, is, botBul(is.bot))));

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
const d = JSON.stringify(oyna(P2, { ...IS[0], tohum: tohumla(8, 'a') }, botBul('acemi')));
ok(d !== JSON.stringify(r[0]), 'farklı tohum farklı sonuç verir');
ok(P1.hatalar.length === 0 && P2.hatalar.length === 0, 'botlar oynarken sayfa hatası yok ' + P1.hatalar.concat(P2.hatalar).join(';'));
// İş listesi ve rapor
for (const m of Object.keys(MOD)) { const L = isler(m, 1), L2 = isler(m, 1); ok(JSON.stringify(L) === JSON.stringify(L2) && new Set(L.map((x) => x.ad)).size === L.length, `"${m}" iş listesi sabit ve adları tekil (${L.length} iş)`); }
const L = isler('duman', 1);
const sahte = L.map((is, i) => [{ ...r[i % r.length] }]);
const oyun = { BEATS: { ...P1.t.BEATS }, EDGE: { ...P1.t.EDGE }, ozet: 'test' };
const R = ozetle(L, sahte, { mod: 'duman', tohum: 1, oyun });
ok(R.runSayisi === L.length && markdown(R).includes('Silah eşleşmeleri'), 'rapor üretilir');
// Simülasyonun sabitleri oyunla aynı mı (WK, UK sırası ve ilk rakip)
const { SILAH, YUK, ILK_RAKIP } = require('../sim/senaryolar');
ok(/WK=\['civi','sacma','testere','dalga'\]/.test(html) && SILAH.join() === 'civi,sacma,testere,dalga', 'simülasyonun silah listesi oyundaki WK ile aynı');
const uk = /UK=\[([^\]]+)\]/.exec(html);
ok(uk && uk[1].replace(/'/g, '') === YUK.join(','), 'simülasyonun yükseltme listesi oyundaki UK ile aynı');
ok(JSON.stringify(P1.t.FIRST) === JSON.stringify(ILK_RAKIP), 'simülasyonun ilk rakibi oyundaki FIRST ile aynı');
P1.kapat(); P2.kapat();
console.log(fails ? `\n${fails} simülasyon testi başarısız` : '\nBütün simülasyon testleri geçti');
process.exit(fails ? 1 : 0);
