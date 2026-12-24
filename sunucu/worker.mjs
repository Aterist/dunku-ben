// Dünkü Ben düello sıralaması: Cloudflare Pages üzerinde çalışan küçük sunucu, veriyi D1'de (env.DB, sema.sql) tutar.
// Oyundan ayrı yayınlanır; kurulum, yayın ve temizlik sunucu/README.md içinde. Dış paket kullanmaz.
//   POST /katil  {gizli, ad}         listeye katıl ya da ad değiştir
//   POST /ben    {gizli}             bugünkü ağını işaretle, o ağdan gelen galibiyet sayılmasın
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

// Kişinin bugün bağlandığı ağı işaretler. Aynı ağdan gelen galibiyet gizli pencereyle ya da ikinci cihazla kendine yazılmış olabilir, elle bakılır
const EV = 'ev ', ILE = 'ile ';
async function evIsaretle(db, gun, ag, kimlik) {
  await say(db, gun, ag, EV + kimlik);
  // Galibiyet işaretten önce geldiyse geri çekilir. Elle onaylananın nedeni dolu kaldığı için ona dokunulmaz
  await db.prepare(`UPDATE galibiyet SET durum = 0, neden = 'kendi ağı' WHERE kimlik = ?1 AND durum = 1 AND neden = ''
    AND rakip IN (SELECT substr(ne, ${ILE.length + 18}) FROM ag WHERE gun = ?2 AND ag = ?3 AND substr(ne, 1, ${ILE.length + 17}) = '${ILE}' || ?1 || ' ')`).bind(kimlik, gun, ag).run();
}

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
  await evIsaretle(db, gun, ag, kimlik);
  return { kimlik, ad, bekliyor: bak > 0 };
}

// Oyun açılınca ve bağlantı paylaşılınca gelir
async function ben({ db, v, gun, ag }) {
  if (!gizliMi(v.gizli)) throw new Hata(400, 'istek');
  const kimlik = await kimlikYap(v.gizli);
  if (await db.prepare('SELECT 1 FROM oyuncu WHERE kimlik = ?').bind(kimlik).first()) await evIsaretle(db, gun, ag, kimlik);
  return { tamam: true };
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
  if (await kimlikYap(v.rakip) === v.kimlik) return { sayildi: false, neden: 'kendisi' };
  if (!await db.prepare('SELECT 1 FROM oyuncu WHERE kimlik = ?').bind(v.kimlik).first()) return { sayildi: false, neden: 'kayitsiz' };
  const rakip = (await ozet('dunku-ben rakip ' + v.rakip)).slice(0, 32); // cihaz kodunun kendisi saklanmaz
  if (await db.prepare('SELECT 1 FROM galibiyet WHERE kimlik = ? AND rakip = ?').bind(v.kimlik, rakip).first()) return { sayildi: false, neden: 'tekrar' };
  const agDolu = (await say(db, gun, ag, v.kimlik)) > AG_AYNI ? 1 : 0;
  await say(db, gun, ag, ILE + v.kimlik + ' ' + rakip); // kişi bu ağa sonradan bağlanırsa galibiyet bulunabilsin, ertesi gün silinir
  // Karar ekleme ile aynı komutta verilir ki aynı anda gelen istekler günlük sınırı aşamasın. Oyuncu bu arada ayrıldıysa satır eklenmez
  const r = await db.prepare(`INSERT OR IGNORE INTO galibiyet (kimlik, rakip, durum, neden, gun, zaman)
    SELECT kimlik, ?1, neden = '', neden, ?2, ?3 FROM (SELECT kimlik, CASE WHEN durum <> 0 THEN 'gizli oyuncu' WHEN EXISTS (SELECT 1 FROM ag WHERE gun = ?2 AND ag = ?6 AND ne = '${EV}' || ?5) THEN 'kendi ağı' WHEN ?4 THEN 'aynı ağ' WHEN gun = ?2 AND bugun >= ${GUN_SICRAMA} THEN 'ani artış' ELSE '' END AS neden FROM oyuncu WHERE kimlik = ?5)
    RETURNING neden`).bind(rakip, gun, zaman, agDolu, v.kimlik, ag).first();
  if (!r) return { sayildi: false, neden: 'tekrar' };
  return r.neden ? { sayildi: false, neden: 'bakilacak' } : { sayildi: true };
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

const YAZ = { '/katil': katil, '/ben': ben, '/ayril': ayril, '/sonuc': sonuc };
async function cevapla(istek, env) {
  const url = new URL(istek.url), db = env.DB, is = YAZ[url.pathname];
  if (url.pathname === '/liste' && istek.method === 'GET') {
    // Dünden kalan ağ özeti varsa listeye bakmak da sildirir
    const gun = bugun(Date.now());
    if (await db.prepare('SELECT 1 FROM tuz WHERE gun < ?1 UNION ALL SELECT 1 FROM ag WHERE gun < ?1 LIMIT 1').bind(gun).first()) await gunTuzu(db, gun, true);
    return liste(db, url.searchParams.get('kimlik') || '');
  }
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
