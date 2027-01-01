// Dünkü Ben sıralaması (düello galibiyetleri, en yüksek skorlar, günün gölgesi ve sınırsız mod): Cloudflare Workers üzerinde çalışan küçük sunucu (yedek adresi Pages), veriyi D1'de (env.DB, sema.sql) tutar.
// Oyundan ayrı yayınlanır; kurulum, yayın ve temizlik sunucu/README.md içinde. Dış paket kullanmaz.
//   POST /katil  {gizli, ad}         listeye katıl ya da ad değiştir
//   POST /ayril  {gizli}             adı, galibiyetleri, skoru ve günlük sonuçları sil
//   POST /sonuc  {kimlik, rakip, kod} kimlik'in build'i, bağlantıyı açan rakip'i finalde yendi. rakip kimlik'in kendi gizli koduysa kişi dünkü halini yenmiştir
//   POST /yendim {gizli, kimlik, kod} gizli kodun sahibi, listedeki kimlik'in build'ini finalde yendi
//   POST /skor   {gizli, duello, uzun?, kazandi, vur, koru, can, sure, kod?} run'ın istatistikleri; skoru sunucu hesaplar, kişinin en iyisi durur. kod: skorun yapıldığı build. Kısa düellonun skoru kendi listesine yazılır
//   POST /gunluk {gizli, hangi, uzun?, vur, koru, can, sure} hangi (YYYY-AA-GG) gününün gölgesi yenildi; kişinin o günkü en iyisi durur
//   POST /sinirsiz {gizli, sure, kesilen} sınırsız modda dayanılan saniye ve kesilen yaratık; puanı sunucu hesaplar, kişinin en iyisi durur
//   POST /oynandi {cihaz, hangi, run} oyuncu sayacı: bu cihaz hangi (YYYY-AA-GG) gününde şu ana kadar run kez oynadı
//   POST /gorus  {kod, metin, surum} oyuncunun yazdığı görüş; kod o yazıya özel rastgele koddur, yinelenen istek ikinci kez yazılmaz
//   GET  /liste?kimlik=              düello galibiyetleri: ilk 10 ve istenirse kendi sıran
//   GET  /skorlar?kimlik=            en yüksek skorlar: aynısı; build'i saklanan satırda ayrıca kod ve sahibinin kimlik'i
//   GET  /kisalar?kimlik=            kısa düello skorları: /skorlar ile aynı biçimde, kendi listesi
//   GET  /gunun?kimlik=              bugünün listesi: aynısı, yanında sunucunun günü (gun), saati (zaman) ve dünün birincisi (dun)
//   GET  /sinirsizlar?kimlik=        sınırsız modun skorları: aynısı, satırda süre ve kesilen yaratık
//   GET  /sayilar?a=                 oyuncu sayacının ve görüşlerin sayfası (HTML), yalnızca anahtarı bilene
// Yanıtta "hata" varsa aynı istek yeniden denenmez; 429 ve 5xx sonra yeniden denenebilir.

// Oyunun yayınlandığı adresler; başka siteden istek geri çevrilir. itch.io yüklenen oyunları ikincisinden sunar (sayfanın kendisi *.itch.io'dur, istek oradan gelmez)
const OYUN = 'https://aterist.github.io', ITCH = 'https://html-classic.itch.zone';
const LISTE = 10;            // listede görünen kişi
const SIRA_SON = 1000;       // kendi sıran en çok buraya kadar sayılır, sonrası "1000+"
const AG_AYNI = 3;           // aynı ağdan aynı kişiye günde bu kadar galibiyet sayılır, fazlası bakılacaklara düşer
const AG_YEN = 5;            // aynı ağdan bir kişiye, build yendiği için günde bu kadar galibiyet sayılır, fazlası bakılacaklara düşer
const GUN_SICRAMA = 20;      // bir kişinin günde bundan fazla galibiyeti bakılacaklara düşer
const AG_ISTEK = 300;        // bir ağdan günlük yazma isteği (mobil operatörde birçok kişi aynı ağdan görünür)
const AG_KATIL = 30;         // bir ağdan günlük yeni kayıt
const AG_OYNA = 3000;        // bir ağdan günlük oyuncu sayacı isteği (run başına bir tane); sıralamanın payından yemez
const AG_CIHAZ = 500;        // bir ağdan günlük yeni cihaz (reklamdan gelenler aynı mobil operatör adresinden görünebilir)
const RUN_UST = 300;         // bir cihazın bir günde sayılan en çok run'ı
const SAYAC_ILK = '2026-12-29', SAYAC_GERI = 30; // sayacın başladığı gün; bağlantısız oynanan gün en çok bu kadar geriden gelebilir
const GOVDE = 1000;          // istek gövdesi, karakter
const GORUS_UZUN = 2000, GORUS_GOVDE = 5000; // görüş ve onu taşıyan gövde, karakter. Uzunluk oyundaki GORUS_UZUN ile aynı kalmalı
const AG_GORUS = 40, GUN_GORUS = 500, GORUS_SAYFA = 200; // bir ağdan ve herkesten günlük görüş (yer dolmasın); sayfada görünen en yeni görüş

// ---------- Build denetimi: sayılar index.html ile aynı kalmalı (tests/sunucu.test.js karşılaştırır) ----------
const SILAH = 6, YUKSELTME = 20, EN_COK = 6;
const GEREK = [[1, 0], [3, 2]]; // salgın zehirsiz, kırılma buzsuz alınamaz
const ILK_CAN = 2400, ARTIS = 1.35, CAN = [1500, 20000];
function buildUygun(kod) {
  const m = /^d-(\d)([0-3]{12}(?:[0-3]{6}(?:[0-3]{2})?)?)-(\d{1,3})-([0-9a-z]{2,5})$/.exec(kod);
  if (!m || +m[1] >= SILAH) return false;
  const y = [...m[2].padEnd(YUKSELTME, '0')].map(Number), nesil = +m[3], can = parseInt(m[4], 36);
  if (nesil < 1 || y.filter(Boolean).length > EN_COK || GEREK.some(([a, b]) => y[a] && !y[b])) return false;
  // Her nesilde rakibin canı en çok 1,35 katına çıkar. Yuvarlama ve eski kayıtlar için %5 pay
  return can >= CAN[0] && can <= Math.min(CAN[1], ILK_CAN * ARTIS ** nesil * 1.05);
}

// ---------- Skor ----------
// Oyundaki SKOR ile aynı olmalı (test karşılaştırır). [verdiğin hasar, önlenen hasar, dolan can] katsayıları; kazananın toplamı KAZANAN katı sayılır.
const KATSAYI = { kosu: [.1, 10, 5], duello: [1.5, 50, 25] }, KAZANAN = 1.5;
// Finalin başladığı saniye (sure) ve bir run'da görülebilecek en yüksek sayılar. Botların ulaştığı en yüksekler (sim/skor.js, 800 run): run 424 bin / 3064 / 2656, kısa düello 44 bin / 389 / 179. İnsan botu geçebiliyor: kısa düelloda seviye 2,6 kat hızlıyken bot 30 bin, listedeki en iyi 45 bin vurmuştu.
// Üstüne çıkan skor kaybolmaz, bakılacaklara düşer; iki katını aşan ya da süresine sığmayan reddedilir.
const TAVAN = { kosu: { sure: 330, en: [600e3, 6000, 6000] }, duello: { sure: 120, en: [90e3, 1200, 800] } }, EN_UZUN = 3600;
// Düellonun iki boyu var: uzun olan normal run kadar sürer ve onun gibi sayılır. uzun göndermeyen (kısa düello ve eski sürümler) 2 dakikalıktır
const tur = (v) => v.duello && !v.uzun ? 'duello' : 'kosu';
// Kısa düellonun skorları ayrı listededir. İki listenin tabloları aynı biçimdedir (build'ler adı _build ile bitende), sorgular da ortaktır
const TABLO = { kosu: 'skor', duello: 'skor_kisa' };
const puan = (v) => Math.round([v.vur, v.koru, v.can].reduce((t, n, i) => t + n * KATSAYI[tur(v)][i], 0) * (v.kazandi ? KAZANAN : 1));
// '' uygun, 'bak' bakılacak, 'red' oyunda olamaz
function skorBak(v) {
  const { sure, en } = TAVAN[tur(v)], n = [v.vur, v.koru, v.can];
  if (![...n, v.sure].every((x) => Number.isInteger(x) && x >= 0) || v.sure > EN_UZUN || (v.kazandi && v.sure < sure)) return 'red';
  // Erken biten run'da az hasar verilir: sürü zamanla hem çoğalır hem güçlenir. Baştaki pay ilk saniyeler içindir
  const oran = Math.min(1, v.sure / sure), sinir = [en[0] * (.02 + oran ** 2.5), en[1] * (.1 + oran), en[2] * (.1 + oran)];
  return n.some((x, i) => x > sinir[i] * 2) ? 'red' : n.some((x, i) => x > sinir[i]) ? 'bak' : '';
}

// Sınırsız mod. PUAN oyundaki SNZ.puan ile aynı olmalı (test karşılaştırır): [saniye başına, kesilen yaratık başına]
// En çok kaç yaratık kesilebileceğini gelen yaratık belirler: her gelen anında kesilirse 1. dakikada 131, 5.'de 2092, 7.'de 4478, 15.'de 13922 (ölçüldü). snzSinir her an bunun en az onda bir üstünden geçer.
// Aşan ya da SURE_BAK'tan uzun süren bakılacaklara düşer (en iyi bot 11:40 dayandı), sınırın bir buçuk katını aşan reddedilir
const SINIRSIZ = { puan: [10, 1], SURE_BAK: 1200 };
const snzSinir = (sn) => { const a = Math.min(sn, 360);return 40 + 1.5 * a + .028 * a * a + 22 * (sn - a); };
const snzPuan = (v) => v.sure * SINIRSIZ.puan[0] + v.kesilen * SINIRSIZ.puan[1];
function snzBak(v) {
  if (![v.sure, v.kesilen].every((x) => Number.isInteger(x) && x >= 0) || v.sure > EN_UZUN || v.kesilen > snzSinir(v.sure) * 1.5) return 'red';
  return v.sure > SINIRSIZ.SURE_BAK || v.kesilen > snzSinir(v.sure) ? 'bak' : '';
}

// ---------- Ad süzgeci ----------
// red: listeye alınmaz. bak: listede "Oyuncu" görünür, oyunun sahibi bakar. Emin olunmayan her şey "bak" olur.
// Turkce: Türkçe harfleri duran hâlde aranır, çünkü sık/sik, aşık/asik gibi çiftleri yalnızca harf ayırır. Duz: harfler sadeleşmiş hâlde aranır.
const RED_TURKCE = /^(s+i+k+(?!k*e+$)(e+[rymc]|t+i|i+[mşyk]|m|$)|a+m+ı+n|a+m+c+[ıi]+[kğ]|g+ö+t+(?!ü+r|z|h)|p+i+ç|o+ç+$)|p+u+ş+t|s+i+k+(t+i+[rmğg]|e+r+i+m|e+y+i+m|e+c+e|i+y+i+m|i+[şs]|m+e+k)/;
const RED_DUZ = ['orospu', 'oruspu', 'orosbu', 'aminako', 'yarrak', 'yarrag', 'gotveren', 'gotlek', 'pezevenk', 'pezeveng', 'kahpe', 'kaltak', 'yavsak', 'serefsiz', 'gavat', 'ibne', 'tasak',
  'fuck', 'motherf', 'asshole', 'bitch', 'nigger', 'nigga', 'faggot', 'whore', 'pussy', 'blowjob', 'cocksuck', 'hitler', 'porno'];
const RED_TEK = ['amk', 'amq', 'aq', 'pust', 'cunt', 'cock', 'shit', 'slut', 'rape', 'rapist', 'penis', 'porn', 'fag'];
const BAK_DUZ = ['amk', 'orsp', 'picler', 'vajina', 'sokam', 'sokayi', 'amina', 'amcik', 'amcig', 'siktir', 'siker', 'sikey', 'sikik', 'orosp', 'gotver', 'nazi', 'cunt', 'shit', 'penis', 'vagina', 'porn', 'rapist', 'yarak', 'yarag', 'surtuk', 'fahise', 'terorist', 'admin', 'moderator', 'yonetici'];
const BAK_TEK = ['sik', 'niga', 'fuk', 'fuq', 'siki', 'sikim', 'skm', 'skrm', 'sktr', 'skerim', 'got', 'gotu', 'gotum', 'gotun', 'gotunu', 'pic', 'pici', 'oc', 'am', 'ami', 'amini', 'amin', 'mal', 'gerizekali', 'salak', 'pkk', 'isis', 'isid', 'feto', 'kkk', 'sex', 'seks', 'anal', 'anus', 'mk', 'mq', 'mod', 'dick'];
const MASUM_TURKCE = /^(ek|kla)sik|[ıaâ]?şık|sıkı(?!m)/g; // eksik, klasik, ışık, âşık, sıkı
const MASUM_DUZ = /naz(?=i[fklmry])|aksam|adam|damc|camc|tam(?=ka)|sikis/g;              // Nazif, Naziye, akşam, adamcık, camcı, Tamkan, sıkış
const RAKAM = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g', '@': 'a', $: 's', '!': 'i', '|': 'i', '€': 'e' };
const HARF = { ı: 'i', ğ: 'g', ş: 's', ç: 'c', ö: 'o', ü: 'u' }, OZEL = { ß: 'ss', æ: 'ae', ø: 'o', đ: 'd', ł: 'l' };
const kucuk = (t) => t.replace(/İ/g, 'i').toLowerCase().normalize('NFC');
const turkce = (t) => [...kucuk(t)].map((c) => RAKAM[c] ?? OZEL[c] ?? (HARF[c] ? c : c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))).join('');
const duz = (t) => [...t].map((c) => HARF[c] ?? c).join('');
// "orrrospu" gibi uzatmalar da yakalansın: her harf bir ya da daha çok kez geçebilir, çift harf en az iki kez
const kalip = (l) => l.map((k) => k.replace(/(.)\1*/g, (h, c) => c + (h.length > 1 ? '{2,}' : '+'))).join('|');
const redDuz = new RegExp(kalip(RED_DUZ) + '|^(?:' + kalip(RED_TEK) + ')$'), bakDuz = new RegExp('^anani|' + kalip(BAK_DUZ) + '|^(?:' + kalip(BAK_TEK) + ')$');
const kotu = (t) => RED_TURKCE.test(t.replace(MASUM_TURKCE, 'x')) || redDuz.test(duz(t));

// Tam genişlikli harfleri düzeltir, görünmez karakterleri atar, boşlukları toplar
const adTemizle = (ad) => (typeof ad === 'string' ? ad : '').normalize('NFKC').replace(/[\p{C}\u00ad\u034f\u115f\u1160\u3164\uffa0]/gu, '').replace(/\s+/g, ' ').trim();
function adBak(ad) {
  if ([...ad].length > 12 || [...ad].filter((c) => /[\p{L}\p{N}]/u.test(c)).length < 2) return 'uzunluk';
  if (/^arkada[sş][iı]n$|^your friend$/.test(kucuk(ad))) return 'uzunluk'; // adını yazmamış oyuncuya oyunun verdiği ad
  const kelime = turkce(ad).split(/[^\p{L}]+/u).filter(Boolean), butun = kelime.join('');
  const aralikli = kelime.length > 1 && (kelime.length > 2 || butun.length > 3) && kelime.every((k) => k.length <= 2); // "o r o s p u"; "A. Q." ise ad kısaltması olabilir
  if (kelime.some(kotu) || (aralikli && kotu(butun))) return /I/.test(ad) && !/ı|İ/.test(ad) && !kelime.some((k) => redDuz.test(duz(k)) || /sikt[iı]r|siker/.test(k)) ? 'bak' : 'red'; // büyük I hem ı hem i olabilir: SIKI
  if (kelime.some((k) => /^sik(?!k?e$|l)/.test(k) || bakDuz.test(duz(k.replace(MASUM_TURKCE, 'x')).replace(MASUM_DUZ, 'x'))) || (kelime.length > 1 && kotu(butun))) return 'bak';
  if (/[^a-zA-Z0-9\u00c0-\u017f ._\-'!?*+&]/.test(ad)) return 'bak'; // başka alfabe, simge, süslü harf
  return 'uygun';
}

// ---------- Yardımcılar ----------
const onalti = (b) => [...new Uint8Array(b)].map((c) => c.toString(16).padStart(2, '0')).join('');
const ozet = async (t) => onalti(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
const kimlikYap = async (gizli) => (await ozet('dunku-ben kimlik ' + gizli)).slice(0, 16);
const gizliMi = (t) => typeof t === 'string' && /^[0-9a-f]{32}$/.test(t), kimlikMi = (t) => typeof t === 'string' && /^[0-9a-f]{16}$/.test(t);
const bugun = (z) => new Date(z + 3 * 3600e3).toISOString().slice(0, 10); // Türkiye saatiyle gün

// IPv6'da bir evin bütün cihazları aynı /64 içindedir, ilk dört parça yeter
function agAdi(ip) {
  if (!ip.includes(':')) return ip;
  const [bas, son] = ip.split('::'), a = bas ? bas.split(':') : [], b = son ? son.split(':') : [];
  const tam = ip.includes('::') ? [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b] : a;
  return tam.slice(0, 4).map((p) => parseInt(p || '0', 16).toString(16)).join(':');
}

// O günün tuzu; yeni günün ilk isteğinde eski tuz ve bütün ağ özetleri silinir
async function gunTuzu(db, gun, temizle) {
  let s = await db.prepare('SELECT tuz FROM tuz WHERE gun = ?').bind(gun).first();
  if (!s || temizle) {
    await db.batch([
      db.prepare('INSERT OR IGNORE INTO tuz (gun, tuz) VALUES (?, ?)').bind(gun, onalti(crypto.getRandomValues(new Uint8Array(16)))),
      db.prepare('DELETE FROM tuz WHERE gun < ?').bind(gun),
      db.prepare('DELETE FROM ag WHERE gun < ?').bind(gun),
    ]);
    s = await db.prepare('SELECT tuz FROM tuz WHERE gun = ?').bind(gun).first();
  }
  return s.tuz;
}
const say = async (db, gun, ag, ne) =>
  (await db.prepare('INSERT INTO ag (gun, ag, ne, sayi) VALUES (?, ?, ?, 1) ON CONFLICT (gun, ag, ne) DO UPDATE SET sayi = sayi + 1 RETURNING sayi').bind(gun, ag, ne).first()).sayi;

class Hata extends Error { constructor(durum, kod) { super(kod); this.durum = durum; } }

// ---------- İşler ----------
async function katil({ db, v, gun, ag, zaman }) {
  if (!gizliMi(v.gizli)) throw new Hata(400, 'istek');
  const ad = adTemizle(v.ad), sonuc = adBak(ad);
  if (sonuc === 'uzunluk') throw new Hata(400, 'ad_kisa');
  if (sonuc === 'red') throw new Hata(400, 'ad_uygunsuz');
  const kimlik = await kimlikYap(v.gizli);
  if (await db.prepare('SELECT 1 FROM yasak WHERE kimlik = ?').bind(kimlik).first()) throw new Hata(403, 'yasakli');
  const eski = await db.prepare('SELECT ad, ad_durum, ad_red FROM oyuncu WHERE kimlik = ?').bind(kimlik).first();
  const red = eski && (eski.ad_red || eski.ad_durum === 2) ? 1 : 0; // adı bir kez reddedilenin sonraki adlarına da bakılır
  let bak = sonuc === 'bak' || red ? 1 : 0;
  if (eski && eski.ad === ad) bak = eski.ad_durum; // aynı ad yeniden gelirse verilmiş karar kalır
  else {
    if (!eski && (await say(db, gun, ag, 'katil')) > AG_KATIL) throw new Hata(429, 'cok_istek');
    await db.prepare('INSERT INTO oyuncu (kimlik, ad, ad_durum, ad_red, katildi) VALUES (?, ?, ?, ?, ?) ON CONFLICT (kimlik) DO UPDATE SET ad = excluded.ad, ad_durum = excluded.ad_durum, ad_red = excluded.ad_red').bind(kimlik, ad, bak, red, zaman).run();
  }
  return { kimlik, ad, bekliyor: bak > 0 };
}

async function ayril({ db, v, zaman }) {
  if (!gizliMi(v.gizli)) throw new Hata(400, 'istek');
  const kimlik = await kimlikYap(v.gizli);
  await db.batch([
    // Gizlenmiş kişi silip yeniden katılarak kurtulamasın: adı silinir, kimliği yasakta kalır
    db.prepare("INSERT OR IGNORE INTO yasak (kimlik, neden, zaman) SELECT kimlik, 'gizliyken ayrıldı', ? FROM oyuncu WHERE kimlik = ? AND durum <> 0").bind(zaman, kimlik),
    db.prepare('DELETE FROM oyuncu WHERE kimlik = ?').bind(kimlik),
    db.prepare('DELETE FROM galibiyet WHERE kimlik = ?').bind(kimlik),
  ]);
  return { tamam: true };
}

async function sonuc({ db, v, gun, ag, zaman }) {
  if (!kimlikMi(v.kimlik) || !gizliMi(v.rakip) || typeof v.kod !== 'string') throw new Hata(400, 'istek');
  if (!buildUygun(v.kod)) throw new Hata(400, 'build');
  if (!await db.prepare('SELECT 1 FROM oyuncu WHERE kimlik = ?').bind(v.kimlik).first()) return { sayildi: false, neden: 'kayitsiz' };
  const rakip = (await ozet('dunku-ben rakip ' + v.rakip)).slice(0, 32); // cihaz kodunun kendisi saklanmaz
  if (await db.prepare('SELECT 1 FROM galibiyet WHERE kimlik = ? AND rakip = ?').bind(v.kimlik, rakip).first()) return { sayildi: false, neden: 'tekrar' };
  const kendi = await kimlikYap(v.rakip) === v.kimlik; // dünkü halini yenmek zaten bir kez sayılır, ev halkının günlük payından düşmez
  return galibiyetYaz({ db, gun, zaman }, v.kimlik, rakip, !kendi && (await say(db, gun, ag, v.kimlik)) > AG_AYNI);
}
// Öbür yön: listedeki kişi, listedeki başka birinin build'ini yendi. Kişi başına bir kez sayılır, build değişse de. Gizli kod, sonucu yenenin kendisinin gönderdiğini gösterir
async function yendim({ db, v, gun, ag, zaman }) {
  if (!gizliMi(v.gizli) || !kimlikMi(v.kimlik) || typeof v.kod !== 'string') throw new Hata(400, 'istek');
  if (!buildUygun(v.kod)) throw new Hata(400, 'build');
  const ben = await kimlikYap(v.gizli);
  if (ben === v.kimlik) throw new Hata(400, 'kendi');
  if ((await db.prepare('SELECT count(*) AS n FROM oyuncu WHERE kimlik IN (?, ?)').bind(ben, v.kimlik).first()).n < 2) return { sayildi: false, neden: 'kayitsiz' };
  const rakip = (await ozet('dunku-ben yenen ' + v.kimlik)).slice(0, 32);
  if (await db.prepare('SELECT 1 FROM galibiyet WHERE kimlik = ? AND rakip = ?').bind(ben, rakip).first()) return { sayildi: false, neden: 'tekrar' };
  return galibiyetYaz({ db, gun, zaman }, ben, rakip, (await say(db, gun, ag, 'yen ' + ben)) > AG_YEN);
}
async function galibiyetYaz({ db, gun, zaman }, kimlik, rakip, agDolu) {
  // Karar ekleme ile aynı komutta verilir ki aynı anda gelen istekler günlük sınırı aşamasın. Oyuncu bu arada ayrıldıysa satır eklenmez
  const r = await db.prepare(`INSERT OR IGNORE INTO galibiyet (kimlik, rakip, durum, neden, gun, zaman)
    SELECT kimlik, ?1, neden = '', neden, ?2, ?3 FROM (SELECT kimlik, CASE WHEN durum <> 0 THEN 'gizli oyuncu' WHEN ?4 THEN 'aynı ağ' WHEN gun = ?2 AND bugun >= ${GUN_SICRAMA} THEN 'ani artış' ELSE '' END AS neden FROM oyuncu WHERE kimlik = ?5)
    RETURNING neden`).bind(rakip, gun, zaman, agDolu ? 1 : 0, kimlik).first();
  if (!r) return { sayildi: false, neden: 'tekrar' };
  return r.neden ? { sayildi: false, neden: 'bakilacak' } : { sayildi: true };
}

// Kişinin yalnızca en iyi skoru durur. Gizli kod, skoru kişinin kendisinin gönderdiğini gösterir; puanı oyun değil sunucu hesaplar.
// Bakılacak skor ayrı satırda bekler (durum 0), sayılmış olanın (durum 1) yerine geçmez
async function skor({ db, v, gun, zaman }) {
  if (!gizliMi(v.gizli) || typeof v.duello !== 'boolean' || v.uzun !== undefined && typeof v.uzun !== 'boolean' || typeof v.kazandi !== 'boolean') throw new Hata(400, 'istek');
  const bak = skorBak(v), kimlik = await kimlikYap(v.gizli), p = puan(v), t = TABLO[tur(v)];
  if (bak === 'red' || !p) throw new Hata(400, 'skor');
  if (!await db.prepare('SELECT 1 FROM oyuncu WHERE kimlik = ?').bind(kimlik).first()) return { sayildi: false, neden: 'kayitsiz' };
  // Karar ekleme ile aynı komutta verilir: aynı anda gelen iki skordan yükseği kalır, kişi bu arada ayrıldıysa satır eklenmez
  const r = await db.prepare(`INSERT INTO ${t} (kimlik, durum, puan, duello, kazandi, vur, koru, can, sure, gun, zaman)
    SELECT kimlik, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11 FROM oyuncu WHERE kimlik = ?1
    ON CONFLICT (kimlik, durum) DO UPDATE SET puan = excluded.puan, duello = excluded.duello, kazandi = excluded.kazandi, vur = excluded.vur, koru = excluded.koru, can = excluded.can, sure = excluded.sure, gun = excluded.gun, zaman = excluded.zaman WHERE excluded.puan > ${t}.puan
    RETURNING puan`).bind(kimlik, bak ? 0 : 1, p, +v.duello, +v.kazandi, v.vur, v.koru, v.can, v.sure, gun, zaman).first();
  // Skorun build'i. Uygun değilse skor yine durur, yalnızca build'i olmaz. Aynı puan yeniden gelirse eksik build tamamlanır, saklanmış olan değişmez
  if (typeof v.kod === 'string' && buildUygun(v.kod)) await db.batch([
    db.prepare(`INSERT INTO ${t}_build (kimlik, puan, kod) SELECT kimlik, puan, ?3 FROM ${t} WHERE kimlik = ?1 AND durum = ?4 AND puan = ?2 ON CONFLICT DO NOTHING`).bind(kimlik, p, v.kod, bak ? 0 : 1),
    db.prepare(`DELETE FROM ${t}_build WHERE kimlik = ?1 AND puan NOT IN (SELECT puan FROM ${t} WHERE kimlik = ?1)`).bind(kimlik), // geçilmiş skorların build'leri
  ]);
  // v1.0.402 ve öncesi tek liste bilir ve kısa düelloda "uzun" göndermez: yazılan puanı listedeki en iyisi sayıp ondan düşük normal skorlarını bir daha yollamazdı. Skoru yazılır, yanıt onu saydırmaz
  if (v.duello && v.uzun === undefined && !bak) return { sayildi: false, neden: 'ayri', puan: p };
  return bak ? { sayildi: false, neden: 'bakilacak', puan: p } : r ? { sayildi: true, puan: p } : { sayildi: false, neden: 'dusuk', puan: p };
}

// Build'i olan satırda sahibinin kimliği de gider: o build'e yenilen, galibiyeti sahibine yazdırabilsin (düello bağlantısındaki -k ile aynı bilgi)
const buildEk = (kod, kimlik) => kod ? { kod, kimlik } : {};
async function skorlar(db, kimlik, gun, t = TABLO.kosu) {
  const ilk = (await db.prepare(`SELECT s.kimlik, CASE WHEN o.ad_durum = 0 THEN o.ad ELSE '' END AS ad, s.puan, s.duello, d.kod FROM ${t} s JOIN oyuncu o ON o.kimlik = s.kimlik LEFT JOIN ${t}_build d ON d.kimlik = s.kimlik AND d.puan = s.puan WHERE s.durum = 1 AND o.durum = 0 ORDER BY s.puan DESC, s.zaman, s.kimlik LIMIT ${LISTE}`).all()).results;
  const cikti = { ilk: ilk.map((o, i) => ({ sira: i + 1, ad: o.ad, puan: o.puan, duello: !!o.duello, ben: o.kimlik === kimlik, ...buildEk(o.kod, o.kimlik) })), ben: null };
  if (!kimlikMi(kimlik)) return cikti;
  const b = await db.prepare(`SELECT o.ad, o.ad_durum, o.durum, s.puan, s.duello, s.zaman, (SELECT kod FROM ${t}_build WHERE kimlik = s.kimlik AND puan = s.puan) AS kod, (SELECT puan FROM ${t} WHERE kimlik = o.kimlik AND durum = 0) AS bekleyen
    FROM oyuncu o LEFT JOIN ${t} s ON s.kimlik = o.kimlik AND s.durum = 1 WHERE o.kimlik = ?`).bind(kimlik).first();
  if (!b) return cikti;
  let sira = null;
  if (!b.durum && b.puan) {
    const yer = ilk.findIndex((o) => o.kimlik === kimlik);
    sira = yer >= 0 ? yer + 1 : 1 + (await db.prepare(`SELECT count(*) AS n FROM (SELECT 1 FROM ${t} s JOIN oyuncu o ON o.kimlik = s.kimlik
      WHERE s.durum = 1 AND o.durum = 0 AND (s.puan > ?1 OR (s.puan = ?1 AND (s.zaman, s.kimlik) < (?2, ?3))) LIMIT ${SIRA_SON})`).bind(b.puan, b.zaman, kimlik).first()).n;
  }
  cikti.ben = { sira: sira > SIRA_SON ? SIRA_SON + '+' : sira, ad: b.ad_durum ? '' : b.ad, puan: b.puan || 0, duello: !!b.duello, gizli: !!b.durum, bekliyor: (b.bekleyen || 0) > (b.puan || 0), ...buildEk(b.kod, kimlik) };
  return cikti;
}

// ---------- Günün gölgesi: o gün herkesin dövüştüğü aynı build ----------
// Hangi gün olduğuna sunucu karar verir (bugun, herkes için aynı an). Dünün sonucu da alınır: gece yarısını geçen dövüş ve bağlantısız oynayan için. Daha eskisi ve ileri tarih geri çevrilir.
// Yalnızca galibiyet gelir. GUN_UZUN'dan GUN_KISA'ya kadar gölge normal süreli düellodur ve normal run gibi puanlanır; önceki ve sonraki günler 2 dakikalıktır (oyunda GUN.uzun.ilk ve GUN.kisa.ilk, test karşılaştırır).
// Uzun günlerde "uzun" göndermeyen eski sürümdür: 2 dakikalık, daha zayıf bir gölgeyi yenmiştir, listeye alınmaz (400; eski sürüm bunu bir daha göndermez, kendi takviminde galibiyeti durur).
// GUN_KISA'dan beri sonuç açıkça uzun: false olmalıdır. v1.0.403'e kadarki sürümler o günleri de uzun oynar (uzun: true), 30 Aralık'tan önceki sürümler kısa ama daha zayıf gölgeyle oynar (uzun hiç yok): ikisi de başka bir dövüştür, aynı 400'ü alır.
// Bir günde kişi başına tek sayılan satır (durum 1) ve en çok bir bakılacak satır (durum 0)
const GUN_UZUN = '2026-12-30', GUN_KISA = '2027-01-02';
const dunku = (gun) => new Date(Date.parse(gun) - 864e5).toISOString().slice(0, 10);
async function gunluk({ db, v, gun, zaman }) {
  if (!gizliMi(v.gizli)) throw new Hata(400, 'istek');
  if (v.hangi !== gun && v.hangi !== dunku(gun)) throw new Hata(400, 'gun');
  const kisa = v.hangi >= GUN_KISA, uzun = v.hangi >= GUN_UZUN && !kisa;
  if (kisa ? v.uzun !== false : (v.uzun === true) !== uzun) throw new Hata(400, 'surum');
  const g = { duello: true, uzun, kazandi: true, vur: v.vur, koru: v.koru, can: v.can, sure: v.sure }, bak = skorBak(g), kimlik = await kimlikYap(v.gizli), p = puan(g);
  if (bak === 'red' || !p) throw new Hata(400, 'skor');
  if (!await db.prepare('SELECT 1 FROM oyuncu WHERE kimlik = ?').bind(kimlik).first()) return { sayildi: false, neden: 'kayitsiz' };
  const r = await db.prepare(`INSERT INTO gunluk (gun, kimlik, durum, puan, vur, koru, can, sure, zaman)
    SELECT ?2, kimlik, ?3, ?4, ?5, ?6, ?7, ?8, ?9 FROM oyuncu WHERE kimlik = ?1
    ON CONFLICT (gun, kimlik, durum) DO UPDATE SET puan = excluded.puan, vur = excluded.vur, koru = excluded.koru, can = excluded.can, sure = excluded.sure, zaman = excluded.zaman WHERE excluded.puan > gunluk.puan
    RETURNING puan`).bind(kimlik, v.hangi, bak ? 0 : 1, p, v.vur, v.koru, v.can, v.sure, zaman).first();
  return bak ? { sayildi: false, neden: 'bakilacak', puan: p } : r ? { sayildi: true, puan: p } : { sayildi: false, neden: 'dusuk', puan: p };
}

async function gunun(db, kimlik, gun) {
  const oku = async (g, n) => (await db.prepare(`SELECT s.kimlik, CASE WHEN o.ad_durum = 0 THEN o.ad ELSE '' END AS ad, s.puan FROM gunluk s JOIN oyuncu o ON o.kimlik = s.kimlik WHERE s.gun = ? AND s.durum = 1 AND o.durum = 0 ORDER BY s.puan DESC, s.zaman, s.kimlik LIMIT ${n}`).bind(g).all()).results;
  const ilk = await oku(gun, LISTE), [d] = await oku(dunku(gun), 1);
  const cikti = { gun, zaman: Date.now(), ilk: ilk.map((o, i) => ({ sira: i + 1, ad: o.ad, puan: o.puan, ben: o.kimlik === kimlik })), ben: null, dun: d ? { ad: d.ad, puan: d.puan, ben: d.kimlik === kimlik } : null };
  if (!kimlikMi(kimlik)) return cikti;
  const b = await db.prepare(`SELECT o.ad, o.ad_durum, o.durum, s.puan, s.zaman, (SELECT puan FROM gunluk WHERE gun = ?2 AND kimlik = o.kimlik AND durum = 0) AS bekleyen
    FROM oyuncu o LEFT JOIN gunluk s ON s.gun = ?2 AND s.kimlik = o.kimlik AND s.durum = 1 WHERE o.kimlik = ?1`).bind(kimlik, gun).first();
  if (!b) return cikti;
  let sira = null;
  if (!b.durum && b.puan) {
    const yer = ilk.findIndex((o) => o.kimlik === kimlik);
    sira = yer >= 0 ? yer + 1 : 1 + (await db.prepare(`SELECT count(*) AS n FROM (SELECT 1 FROM gunluk s JOIN oyuncu o ON o.kimlik = s.kimlik
      WHERE s.gun = ?4 AND s.durum = 1 AND o.durum = 0 AND (s.puan > ?1 OR (s.puan = ?1 AND (s.zaman, s.kimlik) < (?2, ?3))) LIMIT ${SIRA_SON})`).bind(b.puan, b.zaman, kimlik, gun).first()).n;
  }
  cikti.ben = { sira: sira > SIRA_SON ? SIRA_SON + '+' : sira, ad: b.ad_durum ? '' : b.ad, puan: b.puan || 0, gizli: !!b.durum, bekliyor: (b.bekleyen || 0) > (b.puan || 0) };
  return cikti;
}

// ---------- Sınırsız mod: gölge gelmez, dalgalara ne kadar dayanıldığı sayılır ----------
// Skor listesiyle aynı düzen: kişi başına tek sayılan satır (durum 1) ve en çok bir bakılacak satır (durum 0). Öbür listelere dokunmaz
async function sinirsiz({ db, v, gun, zaman }) {
  if (!gizliMi(v.gizli)) throw new Hata(400, 'istek');
  const bak = snzBak(v), kimlik = await kimlikYap(v.gizli), p = snzPuan(v);
  if (bak === 'red' || !p) throw new Hata(400, 'skor');
  if (!await db.prepare('SELECT 1 FROM oyuncu WHERE kimlik = ?').bind(kimlik).first()) return { sayildi: false, neden: 'kayitsiz' };
  const r = await db.prepare(`INSERT INTO sinirsiz (kimlik, durum, puan, sure, kesilen, gun, zaman)
    SELECT kimlik, ?2, ?3, ?4, ?5, ?6, ?7 FROM oyuncu WHERE kimlik = ?1
    ON CONFLICT (kimlik, durum) DO UPDATE SET puan = excluded.puan, sure = excluded.sure, kesilen = excluded.kesilen, gun = excluded.gun, zaman = excluded.zaman WHERE excluded.puan > sinirsiz.puan
    RETURNING puan`).bind(kimlik, bak ? 0 : 1, p, v.sure, v.kesilen, gun, zaman).first();
  return bak ? { sayildi: false, neden: 'bakilacak', puan: p } : r ? { sayildi: true, puan: p } : { sayildi: false, neden: 'dusuk', puan: p };
}

async function sinirsizlar(db, kimlik) {
  const ilk = (await db.prepare(`SELECT s.kimlik, CASE WHEN o.ad_durum = 0 THEN o.ad ELSE '' END AS ad, s.puan, s.sure, s.kesilen FROM sinirsiz s JOIN oyuncu o ON o.kimlik = s.kimlik WHERE s.durum = 1 AND o.durum = 0 ORDER BY s.puan DESC, s.zaman, s.kimlik LIMIT ${LISTE}`).all()).results;
  const cikti = { ilk: ilk.map((o, i) => ({ sira: i + 1, ad: o.ad, puan: o.puan, sure: o.sure, kesilen: o.kesilen, ben: o.kimlik === kimlik })), ben: null };
  if (!kimlikMi(kimlik)) return cikti;
  const b = await db.prepare(`SELECT o.ad, o.ad_durum, o.durum, s.puan, s.sure, s.kesilen, s.zaman, (SELECT puan FROM sinirsiz WHERE kimlik = o.kimlik AND durum = 0) AS bekleyen
    FROM oyuncu o LEFT JOIN sinirsiz s ON s.kimlik = o.kimlik AND s.durum = 1 WHERE o.kimlik = ?`).bind(kimlik).first();
  if (!b) return cikti;
  let sira = null;
  if (!b.durum && b.puan) {
    const yer = ilk.findIndex((o) => o.kimlik === kimlik);
    sira = yer >= 0 ? yer + 1 : 1 + (await db.prepare(`SELECT count(*) AS n FROM (SELECT 1 FROM sinirsiz s JOIN oyuncu o ON o.kimlik = s.kimlik
      WHERE s.durum = 1 AND o.durum = 0 AND (s.puan > ?1 OR (s.puan = ?1 AND (s.zaman, s.kimlik) < (?2, ?3))) LIMIT ${SIRA_SON})`).bind(b.puan, b.zaman, kimlik).first()).n;
  }
  cikti.ben = { sira: sira > SIRA_SON ? SIRA_SON + '+' : sira, ad: b.ad_durum ? '' : b.ad, puan: b.puan || 0, sure: b.sure || 0, kesilen: b.kesilen || 0, gizli: !!b.durum, bekliyor: (b.bekleyen || 0) > (b.puan || 0) };
  return cikti;
}

// ---------- Oyuncu sayacı ----------
// Oyun o günkü toplam run sayısını yollar, büyük olan kalır: yanıtı kaybolup yinelenen istek iki kez sayılmaz.
// Bağlantısız oynanan gün sonradan gelebilir. Günü tutmayan (cihaz saati yanlış, çok eski, ileri tarihli) kayıt bugüne yazılır.
const gunMu = (t) => typeof t === 'string' && /^\d{4}-\d\d-\d\d$/.test(t) && Number.isFinite(Date.parse(t)) && new Date(Date.parse(t)).toISOString().slice(0, 10) === t;
const gunEkle = (gun, n) => new Date(Date.parse(gun) + n * 864e5).toISOString().slice(0, 10);
async function oynandi({ db, v, gun, ag }) {
  if (!gizliMi(v.cihaz) || !Number.isInteger(v.run) || v.run < 1) throw new Hata(400, 'istek');
  const cihaz = (await ozet('dunku-ben oynama ' + v.cihaz)).slice(0, 32); // kodun kendisi saklanmaz
  if (!await db.prepare('SELECT 1 FROM oynama WHERE cihaz = ? LIMIT 1').bind(cihaz).first() && (await say(db, gun, ag, 'cihaz')) > AG_CIHAZ) throw new Hata(429, 'cok_istek');
  const hangi = gunMu(v.hangi) && v.hangi <= gun && v.hangi >= SAYAC_ILK && v.hangi >= gunEkle(gun, -SAYAC_GERI) ? v.hangi : gun;
  await db.prepare('INSERT INTO oynama (cihaz, gun, run) VALUES (?, ?, ?) ON CONFLICT (cihaz, gun) DO UPDATE SET run = excluded.run WHERE excluded.run > oynama.run').bind(cihaz, hangi, Math.min(v.run, RUN_UST)).run();
  return { tamam: true };
}

// Oyuncunun görüşü. Yazı olduğu gibi saklanır; yalnızca görünmez ve yönü ters çeviren karakterler atılır (satır sonu ve bileşik emoji kalır)
const yaziTemizle = (t) => (typeof t === 'string' ? t : '').replace(/\r\n?/g, '\n').replace(/\t/g, ' ').normalize('NFC').replace(/[^\P{C}\n\u200d]/gu, '').replace(/\n{3,}/g, '\n\n').trim();
async function gorus({ db, v, gun, zaman }) {
  const metin = yaziTemizle(v.metin);
  if (!gizliMi(v.kod) || !metin.replace(/\u200d/g, '') || metin.length > GORUS_UZUN) throw new Hata(400, 'istek');
  if (await db.prepare('SELECT 1 FROM gorus WHERE kod = ?').bind(v.kod).first()) return { tamam: true };
  if ((await say(db, gun, 'herkes', 'gorus')) > GUN_GORUS) throw new Hata(429, 'cok_istek');
  await db.prepare('INSERT OR IGNORE INTO gorus (kod, zaman, surum, metin) VALUES (?, ?, ?, ?)').bind(v.kod, zaman, /^v\d[\d.]{0,14}$/.test(v.surum) ? v.surum : '', metin).run();
  return { tamam: true };
}

// Yalnızca oyunun sahibinin gördüğü sayfa: sayaçta toplamlar, altında görüşler. Anahtar yanlışsa böyle bir adres yokmuş gibi yanıt verir.
// Görüşleri yabancılar yazar: sayfaya yalnızca düz yazı olarak girer (htmlYaz)
const htmlYaz = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
async function sayilar(db, anahtar) {
  if (!gizliMi(anahtar) || !await db.prepare("SELECT 1 FROM ayar WHERE ad = 'sayilar' AND deger = ?").bind(await ozet('dunku-ben sayilar ' + anahtar)).first()) throw new Hata(404, 'yok');
  const zaman = Date.now(), gun = bugun(zaman), oku = async (s, ...b) => (await db.prepare(s).bind(...b).all()).results;
  const gunler = new Map((await oku('SELECT gun, count(*) AS oyuncu, sum(run) AS run FROM oynama GROUP BY gun ORDER BY gun')).map((o) => [o.gun, { ...o, yeni: 0 }]));
  for (const o of await oku('SELECT ilk, count(*) AS n FROM (SELECT min(gun) AS ilk FROM oynama GROUP BY cihaz) GROUP BY ilk')) if (gunler.has(o.ilk)) gunler.get(o.ilk).yeni = o.n; // iki sorgunun arasında yeni gün başlamış olabilir
  const [hafta] = await oku('SELECT count(DISTINCT cihaz) AS n FROM oynama WHERE gun > ?', gunEkle(gun, -7)), hep = [...gunler.values()], top = (k) => hep.reduce((t, o) => t + o[k], 0);
  const liste = [];for (let g = gun; g >= SAYAC_ILK && liste.length < 30; g = gunEkle(g, -1)) liste.push(gunler.get(g) || { gun: g, oyuncu: 0, run: 0, yeni: 0 });
  const go = await db.prepare('SELECT count(*) AS hep, coalesce(sum(zaman >= ?), 0) AS yeni FROM gorus').bind(Date.parse(gun) - 3 * 3600e3).first(); // gün Türkiye saatiyle başlar
  const gorusler = (await db.prepare('SELECT no, zaman, surum, metin FROM gorus ORDER BY no DESC LIMIT ?').bind(GORUS_SAYFA).all()).results;
  const enCok = Math.max(1, ...liste.map((o) => o.oyuncu)), yaz = (n) => n.toLocaleString('tr-TR'), bu = liste[0] || { oyuncu: 0, run: 0, yeni: 0 };
  const AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'], HAFTA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const ad = (g) => `${+g.slice(8)} ${AY[+g.slice(5, 7) - 1]} ${HAFTA[new Date(Date.parse(g)).getUTCDay()]}`, saat = (z) => new Date(z + 3 * 3600e3).toISOString().slice(11, 16);
  const kutu = (b, n, r, not) => `<section><h2>${b}</h2><p class="n">${yaz(n)}<small> oyuncu</small></p><p class="r">${yaz(r)} run</p><p class="s">${not}</p></section>`;
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="color-scheme" content="dark"><title>Dünkü Ben sayıları</title><style>
*{box-sizing:border-box}body{margin:0;background:#17130f;color:#f3eadb;font:16px/1.45 system-ui,sans-serif}main{max-width:560px;margin:0 auto;padding:20px 16px 40px}
h1{font-size:22px;margin:0}.saat{color:#b5a894;margin:2px 0 16px;font-size:14px}a{color:#f0a35c;display:inline-block;padding:4px 0}.git{font-size:18px;font-weight:600;padding:0 0 14px}
article{background:#241e18;border-radius:14px;padding:12px 14px;margin-top:10px}article.yeni{border-left:4px solid #e8743b}article small{color:#b5a894;font-size:13px}article p{white-space:pre-wrap;overflow-wrap:anywhere;margin-top:4px}#gorusler{color:inherit;font-size:16px;margin-top:26px}
.iki{display:grid;grid-template-columns:1fr 1fr;gap:12px}section{background:#241e18;border-radius:14px;padding:14px}h2{font-size:15px;margin:0;color:#b5a894;font-weight:600}
p{margin:0}.n{font-size:38px;font-weight:700;line-height:1.2}.n small{font-size:15px;font-weight:400}.r{font-size:18px}.s{color:#b5a894;font-size:14px;margin-top:6px}
table{width:100%;border-collapse:collapse;margin-top:22px;font-variant-numeric:tabular-nums}caption{text-align:left;font-weight:600;padding-bottom:6px}th{color:#b5a894;font-size:13px;font-weight:600}th,td{text-align:right;padding:7px 0 7px 10px;border-top:1px solid #382f26}th:first-child,td:first-child{text-align:left;padding-left:0;white-space:nowrap}
td.c{width:34%}i{display:block;height:10px;border-radius:5px;background:#e8743b;min-width:2px}.not{color:#b5a894;font-size:14px;margin-top:22px}.not p{margin-top:8px}
</style></head><body><main><h1>Dünkü Ben sayıları</h1><p class="saat">Bugün saat ${saat(zaman)} itibarıyla. <a href="">Yenile</a></p>
<a class="git" href="#gorusler">Görüşler: ${yaz(go.hep)}${go.yeni ? `, bugün ${yaz(go.yeni)} yeni` : ''}</a>
<div class="iki">${kutu('Bugün', bu.oyuncu, bu.run, `${yaz(bu.yeni)} kişi ilk kez`)}${kutu('Toplam', top('yeni'), top('run'), `Son 7 günde ${yaz(hafta.n)} oyuncu`)}</div>
<table><caption>Son günler</caption><thead><tr><th>Gün</th><th></th><th>Oyuncu</th><th>İlk kez</th><th>Run</th></tr></thead><tbody>${liste.map((o) => `<tr><td>${ad(o.gun)}</td><td class="c">${o.oyuncu ? `<i style="width:${Math.max(3, Math.round(o.oyuncu / enCok * 100))}%"></i>` : ''}</td><td>${yaz(o.oyuncu)}</td><td>${yaz(o.yeni)}</td><td>${yaz(o.run)}</td></tr>`).join('')}</tbody></table>
<div class="not"><p>Oyuncu: o gün en az bir run oynayan cihaz. Site ile uygulamada oynayan kişi iki oyuncu görünür.</p><p>Run: en az 20 saniye süren ya da sonuna kadar oynanan oyun, düellolar dahil.</p><p>${ad(SAYAC_ILK).slice(0, -4)} ${SAYAC_ILK.slice(0, 4)} günü başladı, öncesi sayılmadı. İnternetsiz oynanan run bağlantı gelince kendi gününe eklenir.</p></div>
<h2 id="gorusler">Oyuncuların görüşleri</h2>${gorusler.map((o) => { const g = bugun(o.zaman);return `<article${g === gun ? ' class="yeni"' : ''}><small>${g === gun ? 'Bugün' : ad(g) + (g.slice(0, 4) === gun.slice(0, 4) ? '' : ' ' + g.slice(0, 4))} ${saat(o.zaman)}${o.surum ? ' · ' + htmlYaz(o.surum) : ''} · no ${o.no}</small><p dir="auto">${htmlYaz(o.metin)}</p></article>`; }).join('') || '<p class="s">Henüz görüş yok.</p>'}
<div class="not"><p>${go.hep > gorusler.length ? `En yeni ${yaz(gorusler.length)} görüş görünüyor. ` : ''}Yazılar oyunculardan olduğu gibi gelir, içlerindeki bağlantı ve isteklere dikkatli yaklaş.</p></div></main></body></html>`;
}

// Bakılmamış ya da reddedilmiş ad boş gider, oyun yerine "Oyuncu" yazar
async function liste(db, kimlik) {
  const ilk = (await db.prepare(`SELECT kimlik, CASE WHEN ad_durum = 0 THEN ad ELSE '' END AS ad, galibiyet FROM oyuncu WHERE durum = 0 AND galibiyet > 0 ORDER BY galibiyet DESC, son, kimlik LIMIT ${LISTE}`).all()).results;
  const cikti = { ilk: ilk.map((o, i) => ({ sira: i + 1, ad: o.ad, galibiyet: o.galibiyet, ben: o.kimlik === kimlik })), ben: null };
  if (!kimlikMi(kimlik)) return cikti;
  const b = await db.prepare('SELECT ad, ad_durum, durum, galibiyet, son FROM oyuncu WHERE kimlik = ?').bind(kimlik).first();
  if (!b) return cikti;
  let sira = null;
  if (!b.durum && b.galibiyet > 0) {
    const yer = ilk.findIndex((o) => o.kimlik === kimlik);
    sira = yer >= 0 ? yer + 1 : 1 + (await db.prepare(`SELECT
      (SELECT count(*) FROM (SELECT 1 FROM oyuncu WHERE durum = 0 AND galibiyet > 0 AND galibiyet > ?1 LIMIT ${SIRA_SON})) +
      (SELECT count(*) FROM (SELECT 1 FROM oyuncu WHERE durum = 0 AND galibiyet > 0 AND galibiyet = ?1 AND (son, kimlik) < (?2, ?3) LIMIT ${SIRA_SON})) AS n`).bind(b.galibiyet, b.son, kimlik).first()).n;
  }
  cikti.ben = { sira: sira > SIRA_SON ? SIRA_SON + '+' : sira, ad: b.ad_durum ? '' : b.ad, galibiyet: b.galibiyet, gizli: !!b.durum };
  return cikti;
}

const YAZ = { '/katil': katil, '/ayril': ayril, '/sonuc': sonuc, '/yendim': yendim, '/skor': skor, '/gunluk': gunluk, '/sinirsiz': sinirsiz, '/oynandi': oynandi, '/gorus': gorus }, OKU = { '/liste': liste, '/skorlar': skorlar, '/kisalar': (db, kimlik, gun) => skorlar(db, kimlik, gun, TABLO.duello), '/gunun': gunun, '/sinirsizlar': sinirsizlar }; // eski sürümler /liste yanıtının biçimine güvenir, değiştirme
async function cevapla(istek, env) {
  const url = new URL(istek.url), db = env.DB, is = YAZ[url.pathname], oku = OKU[url.pathname];
  if (oku && istek.method === 'GET') {
    // Dünden kalan ağ özeti varsa listeye bakmak da sildirir
    const gun = bugun(Date.now());
    if (await db.prepare('SELECT 1 FROM tuz WHERE gun < ?1 UNION ALL SELECT 1 FROM ag WHERE gun < ?1 LIMIT 1').bind(gun).first()) await gunTuzu(db, gun, true);
    return oku(db, url.searchParams.get('kimlik') || '', gun);
  }
  if (!is) throw new Hata(404, 'yok');
  if (istek.method !== 'POST') throw new Hata(405, 'yontem');
  const govde = is === gorus ? GORUS_GOVDE : GOVDE;
  if (+istek.headers.get('content-length') > govde * 4) throw new Hata(413, 'istek');
  const metin = await istek.text();
  if (metin.length > govde) throw new Hata(413, 'istek');
  let v; try { v = JSON.parse(metin); } catch { v = null; }
  if (!v || typeof v !== 'object') throw new Hata(400, 'istek');
  const zaman = Date.now(), gun = bugun(zaman);
  const ag = (await ozet(await gunTuzu(db, gun) + ' ' + agAdi(istek.headers.get('cf-connecting-ip') || ''))).slice(0, 20);
  // Silme isteği sınıra takılmaz: kişi her zaman çıkabilmeli. Oyuncu sayacının ve görüşlerin payı ayrıdır, sıralamanınkini tüketmesinler
  if (is === oynandi) { if ((await say(db, gun, ag, 'oyna')) > AG_OYNA) throw new Hata(429, 'cok_istek'); }
  else if (is === gorus) { if ((await say(db, gun, ag, 'gorus')) > AG_GORUS) throw new Hata(429, 'cok_istek'); }
  else if (is !== ayril && (await say(db, gun, ag, 'istek')) > AG_ISTEK) throw new Hata(429, 'cok_istek');
  return is({ db, v, gun, ag, zaman });
}

export default {
  async fetch(istek, env) {
    const koken = istek.headers.get('origin'), izinli = koken === OYUN || koken === ITCH;
    const bas = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex', 'x-content-type-options': 'nosniff', vary: 'Origin' };
    if (izinli) bas['access-control-allow-origin'] = koken;
    const yaz = (g, durum) => new Response(JSON.stringify(g), { status: durum, headers: bas });
    if (istek.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...bas, 'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
    if (koken && !izinli) return yaz({ hata: 'koken' }, 403);
    try {
      const url = new URL(istek.url);
      if (url.pathname === '/sayilar' && istek.method === 'GET') return new Response(await sayilar(env.DB, url.searchParams.get('a') || ''), { headers: { ...bas, 'content-type': 'text/html; charset=utf-8', 'referrer-policy': 'no-referrer', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" } });
      return yaz(await cevapla(istek, env), 200);
    } catch (h) {
      if (h instanceof Hata) return yaz({ hata: h.message }, h.durum);
      console.error(h && h.message);
      return yaz({ hata: 'sunucu' }, 500);
    }
  },
};
