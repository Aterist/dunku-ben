// Dünkü Ben düello sıralaması: Cloudflare Pages üzerinde çalışan küçük sunucu, veriyi D1'de (env.DB, sema.sql) tutar.
// Oyundan ayrı yayınlanır; kurulum, yayın ve temizlik sunucu/README.md içinde. Dış paket kullanmaz.
//   POST /katil  {gizli, ad}         listeye katıl ya da ad değiştir
//   POST /ayril  {gizli}             adı ve galibiyetleri sil
//   POST /sonuc  {kimlik, rakip, kod} kimlik'in build'i, bağlantıyı açan rakip'i finalde yendi
//   GET  /liste?kimlik=              ilk 10 ve istenirse kendi sıran
// Yanıtta "hata" varsa aynı istek yeniden denenmez; 429 ve 5xx sonra yeniden denenebilir.

const OYUN = 'https://aterist.github.io';
const LISTE = 10;            // listede görünen kişi
const SIRA_SON = 1000;       // kendi sıran en çok buraya kadar sayılır, sonrası "1000+"
const AG_AYNI = 3;           // aynı ağdan aynı kişiye günde bu kadar galibiyet sayılır, fazlası bakılacaklara düşer
const GUN_SICRAMA = 20;      // bir kişinin günde bundan fazla galibiyeti bakılacaklara düşer
const AG_ISTEK = 300;        // bir ağdan günlük yazma isteği (mobil operatörde birçok kişi aynı ağdan görünür)
const AG_KATIL = 30;         // bir ağdan günlük yeni kayıt
const GOVDE = 1000;          // istek gövdesi, karakter

// ---------- Build denetimi: sayılar index.html ile aynı kalmalı (tests/sunucu.test.js karşılaştırır) ----------
const SILAH = 5, YUKSELTME = 18, EN_COK = 6;
const GEREK = [[1, 0], [3, 2]]; // salgın zehirsiz, kırılma buzsuz alınamaz
const ILK_CAN = 2400, ARTIS = 1.35, CAN = [1500, 20000];
function buildUygun(kod) {
  const m = /^d-(\d)([0-3]{12}(?:[0-3]{6})?)-(\d{1,3})-([0-9a-z]{2,5})$/.exec(kod);
  if (!m || +m[1] >= SILAH) return false;
  const y = [...m[2].padEnd(YUKSELTME, '0')].map(Number), nesil = +m[3], can = parseInt(m[4], 36);
  if (nesil < 1 || y.filter(Boolean).length > EN_COK || GEREK.some(([a, b]) => y[a] && !y[b])) return false;
  // Her nesilde rakibin canı en çok 1,35 katına çıkar. Yuvarlama ve eski kayıtlar için %5 pay
  return can >= CAN[0] && can <= Math.min(CAN[1], ILK_CAN * ARTIS ** nesil * 1.05);
}

// ---------- Ad süzgeci ----------
// red: listeye alınmaz. bak: listede "Oyuncu" görünür, oyunun sahibi bakar. Masum bir kelimenin içinde geçebilenler yalnızca tek başına aranır.
const RED_ICINDE = ['orospu', 'siktir', 'sikerim', 'sikeyim', 'sikecem', 'sikiyim', 'siktim', 'sikis', 'amcik', 'aminako', 'yarrak', 'dalyarak', 'gotveren', 'gotlek', 'pezevenk', 'kahpe', 'kaltak', 'yavsak', 'serefsiz', 'gavat', 'pust', 'ibne', 'tassak',
  'fuck', 'motherf', 'asshole', 'bitch', 'nigger', 'nigga', 'faggot', 'whore', 'pussy', 'blowjob', 'hitler', 'porno'];
const RED_TEK = ['amk', 'amq', 'aq', 'oc', 'sik', 'sikik', 'got', 'gotum', 'gotun', 'tasak', 'cunt', 'cock', 'shit', 'slut', 'rape', 'rapist', 'penis', 'porn', 'fag'];
const RED_HARF = /amına|piç/;  // noktalı/noktasız harf ayrımı burada önemli: Amina ve epic masum
const BAK_ICINDE = ['amk', 'orosp', 'gotver', 'nazi', 'cunt', 'shit', 'penis', 'vagina', 'porn', 'rapist', 'sikik', 'sikici', 'yarak', 'surtuk', 'fahise', 'terorist', 'admin', 'moderator', 'yonetici'];
const BAK_TEK = ['amina', 'pic', 'am', 'ibine', 'mal', 'gerizekali', 'salak', 'pkk', 'isis', 'isid', 'feto', 'kkk', 'sex', 'seks', 'anal', 'anus', 'mk', 'mod', 'dick'];
const MASUM = /nazi[fklmr]\w*/g;
const RAKAM = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g', '@': 'a', $: 's', '!': 'i', '|': 'i', '€': 'e' };
const HARF = { ı: 'i', ğ: 'g', ş: 's', ç: 'c', ö: 'o', ü: 'u', ß: 'ss', æ: 'ae', ø: 'o', đ: 'd', ł: 'l' };
const kucuk = (t) => t.replace(/İ/g, 'i').toLowerCase().normalize('NFC');
const duz = (t) => [...kucuk(t)].map((c) => RAKAM[c] ?? HARF[c] ?? c).join('').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// "orrrospu" gibi uzatmalar da yakalansın: her harf bir ya da daha çok kez geçebilir, çift harf en az iki kez
const kalip = (k) => duz(k).replace(/(.)\1*/g, (s, c) => c + (s.length > 1 ? '{2,}' : '+'));
const icinde = (l) => new RegExp(l.map(kalip).join('|'));
const tek = (l) => new RegExp('^(?:' + l.map(kalip).join('|') + ')$');
const K = { redI: icinde(RED_ICINDE), redT: tek(RED_TEK), bakI: icinde(BAK_ICINDE), bakT: tek(BAK_TEK) };

// Görünmez karakterleri atar, boşlukları toplar
const adTemizle = (ad) => (typeof ad === 'string' ? ad : '').normalize('NFC').replace(/[\p{C}\u00ad\u034f\u115f\u1160\u3164\uffa0]/gu, '').replace(/\s+/g, ' ').trim();
function adBak(ad) {
  if ([...ad].length > 12 || [...ad].filter((c) => /[\p{L}\p{N}]/u.test(c)).length < 2) return 'uzunluk';
  if (/^arkada[sş][iı]n$|^your friend$/i.test(kucuk(ad))) return 'uzunluk'; // adını yazmamış oyuncuya oyunun verdiği ad
  const kelime = duz(kucuk(ad).replace(/şık/g, 'x')).split(/[^\p{L}]+/u).filter(Boolean), butun = kelime.join(''); // şık, ışık, âşık masum
  const aralikli = kelime.length > 1 && kelime.every((k) => k.length <= 2); // "o r o s p u"
  if (RED_HARF.test(kucuk(ad)) || kelime.some((k) => K.redI.test(k) || K.redT.test(k)) || (aralikli && (K.redI.test(butun) || K.redT.test(butun)))) return 'red';
  const sade = kelime.map((k) => k.replace(MASUM, ''));
  if (sade.some((k) => K.bakI.test(k) || K.bakT.test(k)) || K.redI.test(butun) || K.redT.test(butun)) return 'bak';
  if (/[^\p{Script=Latin}\p{N} ._\-'!?*+&]/u.test(ad)) return 'bak'; // başka alfabe, simge
  return 'uygun';
}

// ---------- Yardımcılar ----------
const onalti = (b) => [...new Uint8Array(b)].map((c) => c.toString(16).padStart(2, '0')).join('');
const ozet = async (t) => onalti(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
const kimlikYap = async (gizli) => (await ozet('dunku-ben kimlik ' + gizli)).slice(0, 16);
const GIZLI = /^[0-9a-f]{32}$/, KIMLIK = /^[0-9a-f]{16}$/;
const bugun = (z) => new Date(z + 3 * 3600e3).toISOString().slice(0, 10); // Türkiye saatiyle gün

// IPv6'da bir evin bütün cihazları aynı /64 içindedir, ilk dört parça yeter
function agAdi(ip) {
  if (!ip.includes(':')) return ip;
  const [bas, son] = ip.split('::'), a = bas ? bas.split(':') : [], b = son ? son.split(':') : [];
  const tam = ip.includes('::') ? [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b] : a;
  return tam.slice(0, 4).map((p) => parseInt(p || '0', 16).toString(16)).join(':');
}

// O günün tuzu; yeni günün ilk isteğinde eski tuz ve bütün ağ özetleri silinir
async function gunTuzu(db, gun) {
  let s = await db.prepare('SELECT tuz FROM tuz WHERE gun = ?').bind(gun).first();
  if (!s) {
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
  if (!GIZLI.test(v.gizli)) throw new Hata(400, 'istek');
  const ad = adTemizle(v.ad), sonuc = adBak(ad);
  if (sonuc === 'uzunluk') throw new Hata(400, 'ad_kisa');
  if (sonuc === 'red') throw new Hata(400, 'ad_uygunsuz');
  const kimlik = await kimlikYap(v.gizli);
  if (await db.prepare('SELECT 1 FROM yasak WHERE kimlik = ?').bind(kimlik).first()) throw new Hata(403, 'yasakli');
  const eski = await db.prepare('SELECT ad, ad_durum FROM oyuncu WHERE kimlik = ?').bind(kimlik).first();
  let bak = sonuc === 'bak' ? 1 : 0;
  if (eski && eski.ad === ad) bak = eski.ad_durum; // aynı ad yeniden gelirse verilmiş karar kalır
  else {
    if (!eski && (await say(db, gun, ag, 'katil')) > AG_KATIL) throw new Hata(429, 'cok_istek');
    await db.prepare('INSERT INTO oyuncu (kimlik, ad, ad_durum, katildi) VALUES (?, ?, ?, ?) ON CONFLICT (kimlik) DO UPDATE SET ad = excluded.ad, ad_durum = excluded.ad_durum').bind(kimlik, ad, bak, zaman).run();
  }
  return { kimlik, ad, bekliyor: bak > 0 };
}

async function ayril({ db, v, zaman }) {
  if (!GIZLI.test(v.gizli)) throw new Hata(400, 'istek');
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
  if (!KIMLIK.test(v.kimlik) || !GIZLI.test(v.rakip) || typeof v.kod !== 'string') throw new Hata(400, 'istek');
  if (!buildUygun(v.kod)) throw new Hata(400, 'build');
  const o = await db.prepare('SELECT durum, gun, bugun FROM oyuncu WHERE kimlik = ?').bind(v.kimlik).first();
  if (!o) return { sayildi: false, neden: 'kayitsiz' };
  const rakip = (await ozet('dunku-ben rakip ' + v.rakip)).slice(0, 32); // cihaz kodunun kendisi saklanmaz
  if (await db.prepare('SELECT 1 FROM galibiyet WHERE kimlik = ? AND rakip = ?').bind(v.kimlik, rakip).first()) return { sayildi: false, neden: 'tekrar' };
  const neden = (await say(db, gun, ag, v.kimlik)) > AG_AYNI ? 'aynı ağ' : o.gun === gun && o.bugun >= GUN_SICRAMA ? 'ani artış' : o.durum ? 'gizli oyuncu' : '';
  // Oyuncu bu arada ayrıldıysa satır eklenmez
  const r = await db.prepare('INSERT OR IGNORE INTO galibiyet (kimlik, rakip, durum, neden, gun, zaman) SELECT kimlik, ?, ?, ?, ?, ? FROM oyuncu WHERE kimlik = ?').bind(rakip, neden ? 0 : 1, neden, gun, zaman, v.kimlik).run();
  if (!r.meta.changes) return { sayildi: false, neden: 'tekrar' };
  return neden ? { sayildi: false, neden: 'bakilacak' } : { sayildi: true };
}

// Bakılmamış ya da reddedilmiş ad boş gider, oyun yerine "Oyuncu" yazar
async function liste(db, kimlik) {
  const ilk = (await db.prepare(`SELECT kimlik, CASE WHEN ad_durum = 0 THEN ad ELSE '' END AS ad, galibiyet FROM oyuncu WHERE durum = 0 AND galibiyet > 0 ORDER BY galibiyet DESC, son, kimlik LIMIT ${LISTE}`).all()).results;
  const cikti = { ilk: ilk.map((o, i) => ({ sira: i + 1, ad: o.ad, galibiyet: o.galibiyet, ben: o.kimlik === kimlik })), ben: null };
  if (!KIMLIK.test(kimlik)) return cikti;
  const b = await db.prepare('SELECT ad, ad_durum, durum, galibiyet, son FROM oyuncu WHERE kimlik = ?').bind(kimlik).first();
  if (!b) return cikti;
  let sira = null;
  if (!b.durum && b.galibiyet > 0) {
    const yer = ilk.findIndex((o) => o.kimlik === kimlik);
    sira = yer >= 0 ? yer + 1 : 1 + (await db.prepare(`SELECT count(*) AS n FROM (SELECT 1 FROM oyuncu WHERE durum = 0 AND galibiyet > 0 AND (galibiyet > ?1 OR (galibiyet = ?1 AND (son < ?2 OR (son = ?2 AND kimlik < ?3)))) ORDER BY galibiyet DESC, son, kimlik LIMIT ${SIRA_SON})`).bind(b.galibiyet, b.son, kimlik).first()).n;
  }
  cikti.ben = { sira: sira > SIRA_SON ? SIRA_SON + '+' : sira, ad: b.ad_durum ? '' : b.ad, galibiyet: b.galibiyet, gizli: !!b.durum };
  return cikti;
}

const YAZ = { '/katil': katil, '/ayril': ayril, '/sonuc': sonuc };
async function cevapla(istek, env) {
  const url = new URL(istek.url), db = env.DB, is = YAZ[url.pathname];
  if (url.pathname === '/liste' && istek.method === 'GET') return liste(db, url.searchParams.get('kimlik') || '');
  if (!is) throw new Hata(404, 'yok');
  if (istek.method !== 'POST') throw new Hata(405, 'yontem');
  if (+istek.headers.get('content-length') > GOVDE * 4) throw new Hata(413, 'istek');
  const metin = await istek.text();
  if (metin.length > GOVDE) throw new Hata(413, 'istek');
  let v; try { v = JSON.parse(metin); } catch { v = null; }
  if (!v || typeof v !== 'object') throw new Hata(400, 'istek');
  const zaman = Date.now(), gun = bugun(zaman);
  const ag = (await ozet(await gunTuzu(db, gun) + ' ' + agAdi(istek.headers.get('cf-connecting-ip') || ''))).slice(0, 20);
  // Silme isteği sınıra takılmaz: kişi her zaman çıkabilmeli
  if (is !== ayril && (await say(db, gun, ag, 'istek')) > AG_ISTEK) throw new Hata(429, 'cok_istek');
  return is({ db, v, gun, ag, zaman });
}

export default {
  async fetch(istek, env) {
    const koken = istek.headers.get('origin'), izinli = koken === OYUN;
    const bas = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex', 'x-content-type-options': 'nosniff', vary: 'Origin' };
    if (izinli) bas['access-control-allow-origin'] = OYUN;
    const yaz = (g, durum) => new Response(JSON.stringify(g), { status: durum, headers: bas });
    if (istek.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...bas, 'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
    if (koken && !izinli) return yaz({ hata: 'koken' }, 403);
    try { return yaz(await cevapla(istek, env), 200); } catch (h) {
      if (h instanceof Hata) return yaz({ hata: h.message }, h.durum);
      console.error(h && h.message);
      return yaz({ hata: 'sunucu' }, 500);
    }
  },
};
