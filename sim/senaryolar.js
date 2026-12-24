// Hangi run'lar oynanacak. Her iş kendi tohumunu ana tohumdan ve adından alır.
const { tohumla } = require('./cekirdek');

const SILAH = ['civi', 'sacma', 'testere', 'dalga']; // oyundaki WK ile aynı sıra
const YUK = ['zehir', 'salgin', 'buz', 'kirilma', 'zincir', 'patlama', 'cok', 'sekme', 'cam', 'vampir', 'sabit', 'iz']; // UK ile aynı sıra
const BOT = ['acemi', 'orta', 'iyi'];
const ILK_RAKIP = { w: 'civi', b: { cok: 1, sekme: 1 }, hp: 2400, gen: 0 }; // oyundaki FIRST
const NESIL = [0, 1, 3, 5, 8];
// Matris rakipleri. "ilk": oyunun ilk rakibinin build'i. "gelismis": zincir senaryosunda iyi botun 3. nesilde tipik bıraktığı build
// (altı yükseltme, hepsi 3. düzey, yaklaşık 5000 can). Acemi bot bu rakibe neredeyse hiç ulaşamadığı için gelişmiş kademede oynamaz.
const KADEME = {
  ilk: { ad: 'İlk rakip', rakip: ILK_RAKIP, bot: BOT },
  gelismis: { ad: 'Gelişmiş rakip', rakip: { w: 'civi', b: { cok: 3, zehir: 3, salgin: 3, patlama: 3, zincir: 3, sekme: 3 }, hp: 5000, gen: 3 }, bot: ['orta', 'iyi'] },
};

// Run sayıları: hücre başına tekrar. kısa PR'da, uzun elle çalışır.
const MOD = {
  duman: { matris: 1, matris2: 0, yukseltme: 0, nesil: 0, zincir: 0, zincirBoy: 0, matrisBot: ['orta'] }, // yalnızca "çalışıyor mu" testi
  kisa: { matris: 3, matris2: 3, yukseltme: 2, nesil: 1, zincir: 0, zincirBoy: 0 },
  uzun: { matris: 12, matris2: 12, yukseltme: 8, nesil: 4, zincir: 4, zincirBoy: 10 },
};

function isler(mod, ana, grup) {
  const M = MOD[mod];
  if (!M) throw new Error('Bilinmeyen mod: ' + mod + ' (' + Object.keys(MOD).join(', ') + ')');
  const L = [];
  const ekle = (o) => { o.tohum = tohumla(ana, o.ad); L.push(o); };
  // 1) Silah matrisi, iki kademe rakibe karşı. Rakip her silahta aynı build'i taşır, böylece fark silah eşleşmesinden gelir.
  //    Yükseltmesiz rakip fazla kolaydı: iyi bot her hücrede kazanıyor, eşleşme farkı görünmüyordu.
  for (const kademe of Object.keys(KADEME)) for (const bot of M.matrisBot || KADEME[kademe].bot) for (const silah of SILAH) for (const rw of SILAH) for (let i = 0; i < (kademe === 'ilk' ? M.matris : M.matris2); i++)
    ekle({ grup: 'matris', kademe, bot, silah, rakip: { ...KADEME[kademe].rakip, w: rw }, ad: `matris/${kademe}/${bot}/${silah}/${rw}/${i}` });
  // 2) Yükseltmeler: orta bot gibi yürür; "rastgele" taban, "zorla:x" o yükseltmeyi her gördüğünde alır. Rakip oyunun ilk rakibi.
  for (const y of ['rastgele', ...YUK.map((k) => 'zorla:' + k)]) for (const silah of SILAH) for (let i = 0; i < M.yukseltme; i++)
    ekle({ grup: 'yukseltme', bot: y, silah, rakip: ILK_RAKIP, ad: `yukseltme/${y}/${silah}/${i}`, tohumAd: `yukseltme/${silah}/${i}` });
  // Taban ile zorlanan run aynı tohumu paylaşır: aynı sürü, aynı teklifler; fark yalnızca seçimden gelir
  for (const o of L) if (o.tohumAd) o.tohum = tohumla(ana, o.tohumAd);
  // 3) Nesil: aynı rakip build'i, yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarını tek başına ölçer.
  for (const gen of NESIL) for (const bot of ['orta', 'iyi']) for (const silah of SILAH) for (let i = 0; i < M.nesil; i++)
    ekle({ grup: 'nesil', bot, silah, rakip: { ...ILK_RAKIP, gen }, gen, ad: `nesil/${gen}/${bot}/${silah}/${i}` });
  // 4) Zincir: gerçek oyundaki gibi art arda run. Kazanan build bir sonraki rakip olur, rakibin canı oyunun kuralıyla büyür.
  for (const bot of ['orta', 'iyi']) for (const politika of ['karsilik', 'sabit']) for (let i = 0; i < M.zincir; i++)
    ekle({ grup: 'zincir', bot, politika, sabitSilah: SILAH[i % 4], boy: M.zincirBoy, ad: `zincir/${bot}/${politika}/${i}` });
  return grup ? L.filter((o) => o.grup === grup) : L;
}

module.exports = { isler, MOD, SILAH, YUK, BOT, ILK_RAKIP, NESIL, KADEME };
