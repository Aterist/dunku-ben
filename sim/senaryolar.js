// Hangi run'lar oynanacak. Silah, yükseltme ve arena listeleri oyundan okunur (cekirdek.js içindeki "oyun").
// Her iş kendi tohumunu ana tohumdan ve adından alır.
const { tohumla } = require('./cekirdek');

const BOT = ['acemi', 'orta', 'iyi'];
const NESIL = [0, 1, 3, 5, 8];
// Matris rakipleri. Rakip her silahta aynı build'i taşır, böylece fark silah eşleşmesinden gelir.
// "ilk": oyunun ilk rakibinin (FIRST) build'i. "gelismis": zincir senaryosunda iyi botun 3. nesilde tipik bıraktığı build
// (altı yükseltme, hepsi 3. düzey, yaklaşık 5000 can). Acemi bot bu rakibe neredeyse hiç ulaşamadığı için gelişmiş kademede oynamaz.
const KADEME = {
  ilk: { ad: 'İlk rakip', rakip: (oyun) => oyun.FIRST, bot: BOT },
  gelismis: { ad: 'Gelişmiş rakip', rakip: () => ({ w: 'civi', b: { cok: 3, zehir: 3, salgin: 3, patlama: 3, zincir: 3, sekme: 3 }, hp: 5000, gen: 3 }), bot: ['orta', 'iyi'] },
};
const MATRIS_ARENA = 'meydan'; // matris tek arenada oynanır (düello arenası); arenaların etkisi ayrıca ölçülür

// Run sayıları. matris: hücre başına; yukseltme: yükseltme başına; nesil: nesil ve bot başına; arena: arena, bot ve silah başına.
const MOD = {
  duman: { matris: 1, matris2: 0, yukseltme: 0, nesil: 0, arena: 0, zincir: 0, zincirBoy: 0, matrisBot: ['orta'] }, // yalnızca "çalışıyor mu" denemesi
  kisa: { matris: 2, matris2: 2, yukseltme: 4, nesil: 2, arena: 1, zincir: 0, zincirBoy: 0 },
  uzun: { matris: 8, matris2: 8, yukseltme: 20, nesil: 10, arena: 4, zincir: 4, zincirBoy: 10 },
};

function isler(mod, ana, oyun, grup) {
  const M = MOD[mod];
  if (!M) throw new Error('Bilinmeyen mod: ' + mod + ' (' + Object.keys(MOD).join(', ') + ')');
  const { WK, UK, ARENA, FIRST } = oyun, L = [];
  const ekle = (o) => { o.tohum = tohumla(ana, o.tohumAd || o.ad); L.push(o); };
  // 1) Silah matrisi, iki kademe rakibe karşı
  for (const kademe of Object.keys(KADEME)) for (const bot of M.matrisBot || KADEME[kademe].bot) for (const silah of WK) for (const rw of WK) for (let i = 0; i < (kademe === 'ilk' ? M.matris : M.matris2); i++)
    ekle({ grup: 'matris', kademe, bot, silah, rakip: { ...KADEME[kademe].rakip(oyun), w: rw }, arena: MATRIS_ARENA, ad: `matris/${kademe}/${bot}/${silah}/${rw}/${i}` });
  // Nesille açılan içerik (oyun.ACIL) yalnızca kendi ölçüldüğü run'da açıktır; öbür gruplar yeni başlayan oyuncunun havuzuyla oynanır.
  // 2) Yükseltmeler: orta bot gibi yürür; "rastgele" taban, "zorla:x" o yükseltmeyi her gördüğünde alır. Rakip oyunun ilk rakibi, silah sırayla döner.
  //    Taban ile zorlanan run aynı tohumu paylaşır: aynı sürü, aynı ilk teklifler; fark seçimden gelir.
  //    Nesille açılan güçte (Ayna, Gölge Sürüsü) havuz da büyür; onlarda ilk teklifler tabandan ayrılabilir.
  for (const y of ['rastgele', ...UK.map((k) => 'zorla:' + k)]) for (let i = 0; i < M.yukseltme; i++)
    ekle({ grup: 'yukseltme', bot: y, silah: WK[i % WK.length], rakip: FIRST, arena: MATRIS_ARENA, enGen: (oyun.ACIL || {})[y.slice(6)] || 0, ad: `yukseltme/${y}/${i}`, tohumAd: `yukseltme/${i}` });
  // 3) Nesil: aynı rakip build'i, yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarını tek başına ölçer.
  for (const gen of NESIL) for (const bot of ['orta', 'iyi']) for (let i = 0; i < M.nesil; i++)
    ekle({ grup: 'nesil', bot, silah: WK[i % WK.length], rakip: { ...FIRST, gen }, gen, arena: MATRIS_ARENA, ad: `nesil/${gen}/${bot}/${i}`, tohumAd: `nesil/${bot}/${i}` });
  // 4) Arena: ilk rakibe karşı her arenada, her silahla
  for (const arena of ARENA) for (const bot of BOT) for (const silah of WK) for (let i = 0; i < M.arena; i++)
    ekle({ grup: 'arena', bot, silah, rakip: FIRST, arena, ad: `arena/${arena}/${bot}/${silah}/${i}`, tohumAd: `arena/${bot}/${silah}/${i}` });
  // 5) Zincir: gerçek oyundaki gibi art arda run. Kazanan build bir sonraki rakip olur, rakibin canı ve arena oyunun kuralıyla değişir.
  for (const bot of ['orta', 'iyi']) for (const politika of ['karsilik', 'sabit']) for (let i = 0; i < M.zincir; i++)
    ekle({ grup: 'zincir', bot, politika, sabitSilah: WK[i % WK.length], boy: M.zincirBoy, ad: `zincir/${bot}/${politika}/${i}` });
  return grup ? L.filter((o) => o.grup === grup) : L;
}

module.exports = { isler, MOD, BOT, NESIL, KADEME, MATRIS_ARENA };
