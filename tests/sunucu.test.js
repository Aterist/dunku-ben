// Düello sıralaması sunucusunun testleri: sunucu/worker.mjs'i Node'un kendi SQLite'ı üzerinde, ağa çıkmadan çalıştırır.
// Çalıştırma: npm test
process.removeAllListeners('warning');process.on('warning', (w) => { if (w.name !== 'ExperimentalWarning') console.warn(w); });
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

let fails = 0;
const ok = (c, m) => { if (c) console.log('  ok  ' + m); else { fails++; console.log('  FAIL ' + m); } };
const sema = fs.readFileSync(path.join(__dirname, '..', 'sunucu', 'sema.sql'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const OYUN = 'https://aterist.github.io';

// D1'in kullandığımız kadarı. Her sorgudan önce sıra başkasına geçer ki aynı anda gelen istekler gerçekten iç içe geçsin
const bekle = () => new Promise(setImmediate);
function d1() {
  const db = new DatabaseSync(':memory:');db.exec(sema);
  const hazirla = (sql, v = []) => ({
    bind: (...y) => hazirla(sql, y),
    first: async () => { await bekle();return db.prepare(sql).get(...v) ?? null; },
    all: async () => ({ results: db.prepare(sql).all(...v) }),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...v).changes) } }),
  });
  return { ham: db, prepare: (s) => hazirla(s), batch: async (l) => { db.exec('BEGIN');try { const r = [];for (const x of l) r.push(await x.run());db.exec('COMMIT');return r; } catch (h) { db.exec('ROLLBACK');throw h; } } };
}
const gizli = (n) => n.toString(16).padStart(32, '0');
const KOD = 'd-0110000000000-2-20g'; // civi, zehir 1 salgın 1, 2. nesil, 2608 can

(async () => {
  const sunucu = (await import('../sunucu/worker.mjs')).default;
  const kur = () => {
    const DB = d1();let n = 0;
    const iste = async (yol, govde, { ip, koken = OYUN, yontem } = {}) => {
      const h = { 'cf-connecting-ip': ip ?? `10.0.${++n >> 8}.${n & 255}` };if (koken) h.origin = koken;
      const c = await sunucu.fetch(new Request('https://liste.test' + yol, { method: yontem || (govde === undefined ? 'GET' : 'POST'), headers: h, body: govde === undefined ? undefined : typeof govde === 'string' ? govde : JSON.stringify(govde) }), { DB });
      const m = await c.text();return { kod: c.status, bas: c.headers, ...(m ? JSON.parse(m) : {}) };
    };
    return { DB, iste, sor: (s, ...v) => DB.ham.prepare(s).get(...v), yaz: (s, ...v) => DB.ham.prepare(s).run(...v) };
  };

  console.log('Katılma ve sayma');
  {
    const { iste, sor, DB } = kur();
    const a = await iste('/katil', { gizli: gizli(1), ad: '  Ali \u200b ' });
    ok(a.kod === 200 && /^[0-9a-f]{16}$/.test(a.kimlik) && a.ad === 'Ali' && !a.bekliyor, 'katılan kimliğini alır, ad temizlenir');
    ok(!JSON.stringify(sor('SELECT * FROM oyuncu')).includes(gizli(1)), 'gizli kod veritabanına yazılmaz');
    ok((await iste('/liste')).ilk.length === 0, 'galibiyeti olmayan listede görünmez');
    ok((await iste('/liste?kimlik=' + a.kimlik)).ben.sira === null, 'galibiyetsiz oyuncunun sırası boş');
    ok((await iste('/sonuc', { kimlik: a.kimlik, rakip: gizli(100), kod: KOD })).sayildi, 'yenilen ilk kişi sayılır');
    const t = await iste('/sonuc', { kimlik: a.kimlik, rakip: gizli(100), kod: 'd-1100000000000-3-2s0' });
    ok(!t.sayildi && t.neden === 'tekrar', 'aynı kişi başka build\'e yenilse de ikinci kez sayılmaz');
    ok((await iste('/sonuc', { kimlik: a.kimlik, rakip: gizli(101), kod: KOD })).sayildi, 'başka kişi sayılır');
    const ayni = await Promise.all([1, 2, 3].map(() => iste('/sonuc', { kimlik: a.kimlik, rakip: gizli(102), kod: KOD })));
    ok(ayni.filter((x) => x.sayildi).length === 1, 'aynı sonuç aynı anda üç kez gelirse bir kez sayılır');
    const l = await iste('/liste?kimlik=' + a.kimlik);
    ok(l.ilk.length === 1 && l.ilk[0].ad === 'Ali' && l.ilk[0].galibiyet === 3 && l.ilk[0].ben && l.ben.sira === 1, 'listede ad, 3 galibiyet ve kendi satırı');
    ok(!JSON.stringify(l).includes(a.kimlik), 'liste kimlikleri göstermez');
    ok(!DB.ham.prepare('SELECT rakip FROM galibiyet').all().some((r) => r.rakip === gizli(100)), 'yenilenin cihaz kodu olduğu gibi saklanmaz');
    ok((await iste('/sonuc', { kimlik: 'f'.repeat(16), rakip: gizli(1), kod: KOD })).neden === 'kayitsiz', 'listeye katılmamış kişiye galibiyet yazılmaz');
    ok((await iste('/katil', { gizli: gizli(1), ad: 'Veli' })).kimlik === a.kimlik && (await iste('/liste')).ilk[0].ad === 'Veli', 'ad değişir, galibiyetler kalır');
    ok((await iste('/ayril', { gizli: gizli(1) })).tamam && !sor('SELECT 1 FROM oyuncu') && !sor('SELECT 1 FROM galibiyet'), 'ayrılınca ad ve galibiyetler silinir');
    ok(!sor('SELECT 1 FROM yasak') && (await iste('/katil', { gizli: gizli(1), ad: 'Ali' })).kod === 200, 'ayrılan yeniden katılabilir');
  }

  console.log('Sıralama');
  {
    const { iste, yaz } = kur(), k = [];
    for (let i = 0; i < 14; i++) { k.push((await iste('/katil', { gizli: gizli(i + 1), ad: 'Oyun' + i })).kimlik);yaz('UPDATE oyuncu SET galibiyet = ?, son = ? WHERE kimlik = ?', i < 2 ? 50 : 40 - i, i ? 5 : 9, k[i]); }
    const l = await iste('/liste?kimlik=' + k[12]);
    ok(l.ilk.length === 10 && l.ilk[0].ad === 'Oyun1' && l.ilk[1].ad === 'Oyun0', 'ilk 10 gelir, eşitlikte o sayıya önce ulaşan üstte');
    ok(l.ben.sira === 13 && l.ben.galibiyet === 28, 'ilk 10 dışındaki kendi sırasını görür');
    yaz('UPDATE oyuncu SET durum = 1 WHERE kimlik = ?', k[1]);
    const g = await iste('/liste?kimlik=' + k[1]);
    ok(g.ilk[0].ad === 'Oyun0' && g.ben.sira === null && g.ben.gizli && (await iste('/liste?kimlik=' + k[12])).ben.sira === 12, 'gizlenen listeden düşer, arkasındakiler bir basamak çıkar');
  }

  console.log('Hile süzgeci');
  {
    const { iste, sor, yaz } = kur(), a = (await iste('/katil', { gizli: gizli(1), ad: 'Ali' })).kimlik;let r = 200;
    const dene = async (kod) => (await iste('/sonuc', { kimlik: a, rakip: gizli(r++), kod })).hata === 'build';
    ok(await dene('d-0111111100000-2-20g'), '6\'dan fazla farklı yükseltme reddedilir');
    ok(await dene('d-0010000000000-2-20g') && await dene('d-0000100000000-2-20g'), 'zehirsiz salgın ve buzsuz kırılma reddedilir');
    ok(await dene('d-5110000000000-2-20g') && await dene('d-0410000000000-2-20g'), 'olmayan silah ve 3\'ten büyük seviye reddedilir');
    ok(await dene('d-0110000000000-1-' + (20000).toString(36)) && !await dene('d-0110000000000-9-' + (20000).toString(36)), '1. nesilde 20000 can olmaz, 9. nesilde olur');
    ok(await dene('d-0110000000000-0-1uo') && await dene('d-0110000000000-2-zz') && await dene('merhaba') && await dene(KOD + '-416c69'), 'nesilsiz, canı düşük, bozuk ya da fazlalı kod reddedilir');
    // Oyunun kendi kuralıyla büyüyen can hiçbir nesilde takılmaz
    let hp = 2400, iyi = true;for (let g = 1; g < 12; g++) { hp = Math.round(hp * 1.35);iyi = iyi && !await dene(`d-0110000000000-${g}-${Math.min(20000, hp).toString(36)}`); }
    ok(iyi, 'oyunda ulaşılabilen en yüksek can her nesilde kabul edilir');
    hp = 2400;iyi = true;for (let g = 1; g < 12; g++) { hp = Math.round(hp * .95);iyi = iyi && !await dene(`d-0110000000000-${g}-${Math.max(1500, hp).toString(36)}`); }
    ok(iyi, 'oyunda ulaşılabilen en düşük can her nesilde kabul edilir');

    const b = (await iste('/katil', { gizli: gizli(2), ad: 'Hile' })).kimlik, ayni = [];
    for (let i = 0; i < 5; i++) ayni.push(await iste('/sonuc', { kimlik: b, rakip: gizli(500 + i), kod: KOD }, { ip: '2a02:ff0:1:2::' + (i + 1) }));
    ok(ayni.slice(0, 3).every((x) => x.sayildi) && ayni.slice(3).every((x) => x.neden === 'bakilacak'), 'aynı ağdan günde 3 galibiyet sayılır, fazlası bakılacaklara düşer');
    ok(sor('SELECT * FROM bakilacak WHERE ne = \'galibiyet\' AND kimlik = ?', b).adet === 2, 'bakılacak galibiyetler tek satırda toplanır');
    yaz('UPDATE galibiyet SET durum = 1 WHERE kimlik = ? AND durum = 0', b);ok(sor('SELECT galibiyet FROM oyuncu WHERE kimlik = ?', b).galibiyet === 5, 'elle onaylanan galibiyet sayıya eklenir');
    yaz('UPDATE galibiyet SET durum = 2 WHERE kimlik = ?', b);ok(sor('SELECT galibiyet FROM oyuncu WHERE kimlik = ?', b).galibiyet === 0, 'elle reddedilen sayıdan düşer');
    const c = (await iste('/katil', { gizli: gizli(3), ad: 'Hizli' })).kimlik;let say = 0;
    for (let i = 0; i < 25; i++) say += (await iste('/sonuc', { kimlik: c, rakip: gizli(600 + i), kod: KOD })).sayildi ? 1 : 0;
    ok(say === 20 && sor('SELECT neden FROM bakilacak WHERE kimlik = ?', c).neden === 'ani artış', 'günde 20\'den fazlası bakılacaklara düşer');

    const d = (await iste('/katil', { gizli: gizli(4), ad: 'Yaris' })).kimlik;
    const yaris = await Promise.all(Array.from({ length: 60 }, (_, i) => iste('/sonuc', { kimlik: d, rakip: gizli(700 + i), kod: KOD })));
    ok(yaris.filter((x) => x.sayildi).length === 20 && sor('SELECT galibiyet FROM oyuncu WHERE kimlik = ?', d).galibiyet === 20, 'aynı anda gelen 60 istek de günlük sınırı aşamaz');

    yaz('INSERT INTO yasak (kimlik) VALUES (?)', c);
    ok(!sor('SELECT 1 FROM oyuncu WHERE kimlik = ?', c) && !sor('SELECT 1 FROM galibiyet WHERE kimlik = ?', c), 'yasaklananın adı ve galibiyetleri silinir');
    ok((await iste('/katil', { gizli: gizli(3), ad: 'Hizli' })).hata === 'yasakli', 'yasaklanan aynı kimlikle dönemez');
    yaz('UPDATE oyuncu SET durum = 1 WHERE kimlik = ?', b);await iste('/ayril', { gizli: gizli(2) });
    ok((await iste('/katil', { gizli: gizli(2), ad: 'Hile' })).hata === 'yasakli' && !sor('SELECT 1 FROM oyuncu WHERE kimlik = ?', b), 'gizlenen ayrılıp temiz sayfa açamaz');
  }

  console.log('Aynı ev ve kendi galibiyeti');
  {
    const { iste, sor, yaz } = kur(), ev = { ip: '5.5.5.5' };
    const a = (await iste('/katil', { gizli: gizli(1), ad: 'Ali' }, ev)).kimlik, n = () => sor('SELECT galibiyet AS n FROM oyuncu WHERE kimlik = ?', a).n;
    const yenil = (r, y = ev) => iste('/sonuc', { kimlik: a, rakip: gizli(r), kod: KOD }, y);
    ok((await yenil(100)).sayildi && n() === 1 && (await iste('/liste')).ilk[0].ad === 'Ali', 'aynı evde oynayan kişiye karşı galibiyet onay beklemeden sayılır');
    ok((await yenil(100)).neden === 'tekrar' && n() === 1, 'evdeki aynı kişi de bir kez sayılır');
    ok((await yenil(1)).sayildi && n() === 2, 'dünkü halini yenmek sayılır');
    ok((await yenil(1)).neden === 'tekrar' && (await yenil(1, { ip: '6.6.6.6' })).neden === 'tekrar' && n() === 2, 'dünkü halini yenmek toplamda bir kez sayılır, ağ değişse de');
    await yenil(101);await yenil(102);ok(n() === 4 && (await yenil(103)).neden === 'bakilacak' && n() === 4, 'aynı evden günde 3 kişiden fazlası bakılacaklara düşer, dünkü halin bu 3\'ten yemez');
    ok((await iste('/sonuc', { kimlik: a, rakip: gizli(1), kod: 'd-0110000000000-0-1uo' })).kod === 400, 'dünkü halin için de geçersiz build reddedilir');
    ok(!sor("SELECT 1 FROM ag WHERE ne LIKE 'ev %' OR ne LIKE 'ile %'"), 'kişinin kendi ağı artık işaretlenmez');
    yaz("UPDATE ag SET gun = '2020-01-01'");yaz("UPDATE tuz SET gun = '2020-01-01'");await iste('/liste');
    ok(!sor('SELECT 1 FROM ag'), 'ağ sayaçları ertesi gün silinir');
  }

  console.log('Ad süzgeci');
  {
    const { iste, sor, yaz } = kur(), say = {};let n = 1;
    const bak = async (ad) => { const r = await iste('/katil', { gizli: gizli(n++), ad });return r.hata || (r.bekliyor ? 'bak' : 'uygun'); };
    const hepsi = async (l, b) => { const y = [];for (const ad of l) { say[b] = (say[b] || 0) + 1; const s = await bak(ad);if (s !== b) y.push(ad + ':' + s); }return y.join(' '); };
    let y = await hepsi(['orospu', 'OROSPU', '0r0spu', 'orrrospuu', 'o r o s p u', 'or.os.pu', 'S1kt1r', 'amına koyim', 'Piç', 'aq', 'göt', 'yarrak', 'fuck you', 'F.U.C.K', 'fuuuck', 'n1gger', 'b!tch', 'xXsiktirXx', 'Yarrağım', 'amını', 'amcığa', 'sikim', 'siktiğim', 'siker', 'götünü', 'taşaklı', 'oruspu', 'pezevengi', 'cocksucker', 'ｆｕｃｋ', 'SIKTIR', 'Piçin', 'OÇ', 'babasiktir', 'anamasiktir', 's i k', 'S.İ.K', 'puştlar', 'amınoğlu', 'orosbu'], 'ad_uygunsuz');
    ok(!y, 'açık küfür, rakamlı, noktalı ve uzatılmış hâli reddedilir ' + y);
    y = await hepsi(['Ali', 'Işık', 'Aşık Veysel', 'Şık', 'Klasik', 'Bisiklet', 'Nazife', 'Nâzım', 'Epic', 'Gotham', 'Fırat', 'Betül', 'Çağrı', 'İbrahim', 'Can34', 'Peacock', 'Picasso', 'Malik', 'Amir', 'Kampüs', 'Naziye', 'Adamkaya', 'Tamkan', 'Adamcık', 'Camcık', 'Akşamına', 'Sıktım', 'Sıkıştım', 'Eksiktir', 'Götür', 'Sikke', 'Siklon', 'Damla', 'Hamit', 'Samet', 'Emin', 'Yasin', 'Pınar', 'Pikachu', 'Kaşık', 'Isparta', 'Klasiktir', 'Şamil', 'Oçal', 'Ö.Ç.', 'Ram Çıkar', 'Götze', 'Cananım', 'Eksikler', 'José', 'Ayşe-Gül', 'Dr. Ömer', 'Eksik'], 'uygun');
    ok(!y, 'masum adlar takılmaz ' + y);
    y = await hepsi(['Amina', 'Nazi', 'pic', 'Scunthorpe', 'orspu', 'picler', 'Sikorski', 'sikinti', 'Ananı', 'GOT', 'SIKI', 'O.Ç.', 'A.Q.', 'skm', 'nazikpenis', 'nazimamk', 'ꜰᴜᴄᴋ', 'admin', 'Алекс', 'Ali🔥', 'or\u043espu'], 'bak');
    ok(!y, 'sınırda kalan adlar bakılacaklara düşer ' + y);
    y = await hepsi(['', 'a', '🔥🔥', 'Arkadaşın', 'ARKADAŞIN', 'Your friend', 'onüçharfliad1', null, 5], 'ad_kisa');
    ok(!y, 'boş, tek harfli, uzun ve varsayılan ad alınmaz ' + y);
    const k = (await iste('/katil', { gizli: gizli(900), ad: 'Amina' })).kimlik;await iste('/sonuc', { kimlik: k, rakip: gizli(901), kod: KOD });
    let l = await iste('/liste?kimlik=' + k);ok(l.ilk[0].ad === '' && l.ben.ad === '' && l.ben.sira === 1 && !JSON.stringify(l).includes('Amina'), 'bakılmamış ad listeye boş gider, galibiyeti sayılır');
    yaz('UPDATE oyuncu SET ad_durum = 0 WHERE kimlik = ?', k);await iste('/katil', { gizli: gizli(900), ad: 'Amina' });
    ok((await iste('/liste')).ilk[0].ad === 'Amina', 'onaylanan ad yeniden sorulmaz');
    yaz('UPDATE oyuncu SET ad_durum = 2 WHERE kimlik = ?', k);const t = await iste('/katil', { gizli: gizli(900), ad: 'Amina' });
    ok(t.bekliyor && (await iste('/liste')).ilk[0].ad === '', 'reddedilen ad yeniden gönderilince açılmaz');
    await iste('/katil', { gizli: gizli(900), ad: 'Baska' });const geri = await iste('/katil', { gizli: gizli(900), ad: 'Ayşe' });
    ok(geri.bekliyor && (await iste('/liste')).ilk[0].ad === '', 'adı reddedilen kişi ad değiştirerek süzgeci atlayamaz');
    ok(sor("SELECT count(*) AS n FROM bakilacak WHERE ne = 'ad'").n === say.bak + 1, 'bakılacak adlar ayrı listede');
  }

  console.log('İstek denetimi ve gizlilik');
  {
    const { DB, iste, sor, yaz } = kur(), a = (await iste('/katil', { gizli: gizli(1), ad: 'Ali' }, { ip: '1.2.3.4' })).kimlik;
    const r = await iste('/liste');ok(r.bas.get('access-control-allow-origin') === OYUN && r.bas.get('x-robots-tag') === 'noindex' && !r.bas.get('set-cookie'), 'yanıt yalnızca oyunun adresine açık, çerez yok');
    ok((await iste('/liste', undefined, { koken: 'https://baska.example' })).kod === 403 && (await iste('/liste', undefined, { koken: null })).kod === 200, 'başka siteden istek reddedilir, adresi doğrudan açmak çalışır');
    ok((await iste('/katil', undefined, { yontem: 'OPTIONS' })).kod === 204, 'ön kontrol isteği yanıtlanır');
    ok((await iste('/yok')).kod === 404 && (await iste('/katil')).kod === 405 && (await iste('/sonuc', 'bozuk{')).kod === 400 && (await iste('/sonuc', 'null')).kod === 400 && (await iste('/sonuc', '[]')).kod === 400, 'bilinmeyen yol, yanlış yöntem ve bozuk gövde hata verir, çökmez');
    ok((await iste('/katil', { gizli: gizli(1), ad: 'x'.repeat(5000) })).kod === 413, 'uzun gövde reddedilir');
    ok((await iste('/katil', { gizli: 'kisa', ad: 'Ali' })).kod === 400 && (await iste('/ayril', { gizli: ['a'] })).kod === 400 && (await iste('/sonuc', { kimlik: "' OR 1=1", rakip: gizli(2), kod: KOD })).kod === 400 && (await iste('/sonuc', { kimlik: [a], rakip: gizli(2), kod: KOD })).kod === 400, 'biçimsiz kimlik reddedilir');
    const dok = JSON.stringify(['oyuncu', 'galibiyet', 'ag', 'tuz', 'yasak'].map((t) => DB.ham.prepare('SELECT * FROM ' + t).all()));
    ok(!dok.includes('1.2.3.4'), 'IP adresi saklanmaz');
    yaz("UPDATE ag SET gun = '2020-01-01'");yaz("UPDATE tuz SET gun = '2020-01-01'");await iste('/sonuc', { kimlik: a, rakip: gizli(7), kod: KOD });
    ok(!sor("SELECT 1 FROM ag WHERE gun = '2020-01-01'") && sor('SELECT count(*) AS n FROM tuz').n === 1, 'yeni günde eski ağ özetleri ve tuz silinir');
    yaz("UPDATE ag SET gun = '2020-01-01'");yaz("UPDATE tuz SET gun = '2020-01-01'");await iste('/liste');
    ok(!sor('SELECT 1 FROM ag') && !sor("SELECT 1 FROM tuz WHERE gun = '2020-01-01'"), 'yalnızca listeye bakmak da dünün özetlerini sildirir');
    let kod;for (let i = 0; i < 301; i++) kod = (await iste('/sonuc', { kimlik: 'f'.repeat(16), rakip: gizli(9), kod: KOD }, { ip: '9.9.9.9' })).kod;
    ok(kod === 429 && (await iste('/ayril', { gizli: gizli(1) }, { ip: '9.9.9.9' })).tamam, 'çok istek atan ağ o gün durdurulur ama listeden çıkabilir');
    let kat;for (let i = 0; i < 31; i++) kat = (await iste('/katil', { gizli: gizli(1000 + i), ad: 'Ad' + i }, { ip: '8.8.8.8' })).kod;
    ok(kat === 429, 'bir ağdan günde en çok 30 yeni kayıt');
    const e = console.error;console.error = () => {};const c = await sunucu.fetch(new Request('https://liste.test/liste'), {});console.error = e;
    ok(c.status === 500 && await c.text() === '{"hata":"sunucu"}', 'iç hata ayrıntı sızdırmaz');
  }

  console.log('Sunucu oyunla uyumlu');
  {
    const src = fs.readFileSync(path.join(__dirname, '..', 'sunucu', 'worker.mjs'), 'utf8');
    const dizi = (ad) => JSON.parse(new RegExp(`\\b${ad}=(\\[[^\\]]*\\])`).exec(html)[1].replace(/'/g, '"')), UK = dizi('UK');
    ok(src.includes(`SILAH = ${dizi('WK').length}, YUKSELTME = ${UK.length}, EN_COK = 6`) && html.includes('own.length<6'), 'silah ve yükseltme sayısı oyunla aynı');
    const gerek = [...html.matchAll(/^ (\w+):\{n:'[^']*',need:'(\w+)'/gm)].map((m) => [UK.indexOf(m[1]), UK.indexOf(m[2])]);
    ok(gerek.length > 0 && src.includes('GEREK = ' + JSON.stringify(gerek).replace(/,/g, ', ')), 'birbirine bağlı yükseltmeler oyunla aynı');
    ok(/const FIRST=\{[^}]*\},hp:2400,gen:0\}/.test(html) && (html.match(/old\.hp\*1\.35\)/g) || []).length === 2 && src.includes('ILK_CAN = 2400, ARTIS = 1.35, CAN = [1500, 20000]') && html.includes('clamp(Math.round(v.hp),1500,20000)'), 'rakip canının başlangıcı ve artışı oyunla aynı');
  }

  console.log('Oyun ve sunucu birlikte');
  {
    const { JSDOM, VirtualConsole } = require('jsdom'), util = require('util'), { webcrypto } = require('crypto');
    const [, YENI, ESKI] = /const SIRA='https:\/\/([^']*)',YEDEK='https:\/\/([^']*)'/.exec(html);
    const { DB, sor, yaz } = kur(), giden = [];let ag = true, ip = 0, cevap = null;
    const dur = (n = 30) => new Promise((r) => setTimeout(r, n));
    const olana = async (f) => { for (let i = 0; i < 200 && !f(); i++) await dur(20); };
    // Her telefon ayrı ağdan bağlanır, istekleri gerçek sunucu koduna gider
    const ac = async (hash, { sayfa = html, kayitYok, dil = 'tr-TR', eski, fetchYok, evi } = {}) => {
      const adres = evi || '10.1.0.' + ++ip, hatalar = [];
      const w = new JSDOM(sayfa, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://aterist.github.io/dunku-ben/' + (hash ? '#' + hash : ''), virtualConsole: new VirtualConsole(), beforeParse(w) {
        if (eski) for (let i = 0; i < eski.localStorage.length; i++) w.localStorage.setItem(eski.localStorage.key(i), eski.localStorage.getItem(eski.localStorage.key(i)));
        if (kayitYok) w.Storage.prototype.setItem = () => { throw new Error('dolu'); };
        w.TextEncoder = util.TextEncoder;w.TextDecoder = util.TextDecoder;if (!w.crypto?.getRandomValues) w.crypto = webcrypto;
        Object.defineProperty(w.navigator, 'language', { value: dil });
        const bos = new Proxy(function () {}, { get: (t, k) => k === 'canvas' ? {} : bos, apply: () => bos });
        w.HTMLCanvasElement.prototype.getContext = () => bos;w.matchMedia = () => ({ matches: false });
        w.addEventListener('error', (e) => hatalar.push(e.message));w.addEventListener('unhandledrejection', (e) => hatalar.push(String(e.reason)));
        if (!fetchYok) w.fetch = async (u, o = {}) => {
          giden.push({ u, o });if (!ag) throw new TypeError('ağ yok');if (cevap) return cevap(u);
          const { signal, keepalive, ...is } = o;
          return sunucu.fetch(new Request(u, { ...is, headers: { origin: OYUN, 'cf-connecting-ip': adres } }), { DB });
        };
      } }).window;
      await dur();w.__t.TEKRAR.fill(5); // yeniden denemeler testte beklemesin
      return Object.assign(w, { hatalar, $: (i) => w.document.getElementById(i) });
    };
    // Finale kadar oynatır; kazan: true yener, false finalde yenilir, 'suru' finalden önce ölür
    const oyna = async (w, kazan) => {
      const t = w.__t;t.start('civi');const G = t.G;
      for (let i = 0; i < 40000 && !G.over; i++) {
        if (t.mode === 'level') { t.take(G.offer[0]);continue; }
        G.p.hp = G.p.max;
        if (kazan === 'suru') { G.p.inv = 0;t.hurt(1e6, 'Yürüyen');continue; }
        if (G.boss && !G.boss.dead) { if (kazan) { G.boss.hp = Math.min(G.boss.hp, 5);G.p.x = G.boss.x + 50;G.p.y = G.boss.y; } else { G.p.inv = 0;t.hurt(1e6, 'Rakibin mermisi', 1);continue; } }
        t.step(1 / 60);
      }
      await dur();return G;
    };
    const yazAd = (w, ad) => { w.$('topN').value = ad;w.$('topN').dispatchEvent(new w.Event('input')); };
    const katil = async (w, ad) => { w.document.querySelector('[data-ac=sira]').click();await dur();yazAd(w, ad);w.$('topJ').click();await dur(60); };
    const say = () => sor('SELECT galibiyet AS n FROM oyuncu WHERE ad = ?', 'Kaptan')?.n;

    const A = await ac();A.__t.S.rival = { w: 'sacma', b: { zehir: 2, buz: 1 }, gen: 3, hp: 3000 };A.__t.S.name = 'Gercek';A.__t.S.id = 'f1b2c3';
    ok(giden.length === 0, 'panel açılmadan ve düello yokken sunucuya hiçbir şey gitmez');
    ok(!/-k/.test(A.__t.enc(A.__t.S.rival)), 'katılmayanın bağlantısı eskisi gibi');
    const eskiBag = A.__t.enc(A.__t.S.rival);
    A.document.querySelector('[data-ac=sira]').click();await dur();ok(A.$('topN').value === '', 'düello adı listeye kendiliğinden yazılmaz');
    await katil(A, 'orospu');ok(/listeye alınamaz/.test(A.$('topMsg').textContent) && !A.__t.T.liste.k, 'kötü ad oyunda da geri çevrilir');
    await katil(A, 'A');ok(/En az 2 harf/.test(A.$('topMsg').textContent), 'kısa ad için açıklama çıkar');
    ag = false;await katil(A, 'Kaptan');ok(/ulaşılamadı/.test(A.$('topMsg').textContent) && !A.$('topX').hidden && /Yarım kalan/.test(A.$('topX').textContent), 'ağ yokken katılma açıklama verir, belirsiz kayıt silinebilir, düğmesi listedeymişsin gibi yazmaz');ag = true;
    cevap = () => new Response('{"hata":"yok"}', { status: 404 });await katil(A, 'Kaptan');ok(/kabul etmedi/.test(A.$('topMsg').textContent), 'sunucunun geri çevirmesi internet hatası gibi yazılmaz');
    cevap = () => new Response('bozuk', { status: 200 });await katil(A, 'Kaptan');const bozuk = A.$('topMsg').textContent;cevap = () => new Response('{"hata":"sunucu"}', { status: 500 });await katil(A, 'Kaptan');
    ok(/Sunucuda sorun/.test(A.$('topMsg').textContent) && /Sunucuda sorun/.test(bozuk), 'sunucu bozuksa bu yazılır');cevap = null;
    await katil(A, 'Kaptan');
    ok(A.__t.T.liste.k && /Listedesin/.test(A.$('topMe').textContent) && A.$('topOk').hidden && sor('SELECT count(*) AS n FROM oyuncu').n === 1, 'katılınca panel bunu söyler, tek kayıt oluşur');
    const bag = A.__t.enc(A.__t.S.rival), d = A.__t.dec(bag);
    ok(bag === eskiBag + '-k' + A.__t.T.liste.k && d.liste === A.__t.T.liste.k && d.code === eskiBag, 'bağlantının sonuna listedeki kimlik eklenir, düello kodu değişmez');
    ok(!bag.includes(A.__t.T.liste.g) && !JSON.stringify(giden.filter((g) => !/katil/.test(g.u))).includes(A.__t.T.liste.g), 'gizli kod bağlantıda ve listede yok');
    A.__t.face = { me: { toDataURL: () => '' }, rv: { toDataURL: () => '' }, px: '0'.repeat(192) };A.__t.S.sendFace = true;
    const yuz = A.__t.dec('Selam https://x.y/#' + A.__t.enc(A.__t.S.rival, { to: 'abcdef', t: 12, me: 1, them: 0 }) + ' hadi');
    ok(yuz.img && yuz.liste === A.__t.T.liste.k && yuz.to === 'abcdef' && yuz.code === eskiBag + '-abcdef-c-1-0', 'yüz, rövanş ve sıralama aynı bağlantıya sığar');
    A.__t.S.foes = { abc123: { me: 1, them: 0, n: 'Can', last: yuz.raw, at: 1 } };A.$('langB').click();A.$('langB').click();
    ok(A.document.querySelector('#foes [data-px]')?.dataset.px === '0'.repeat(192), 'rakip listesindeki yüz sıralama kimliğiyle de bulunur');
    A.__t.S.sendFace = false;A.__t.face = null;A.__t.S.foes = {};

    const eskiOyun = html.replace('(?:-k([0-9a-f]{16}))?', '');ok(eskiOyun !== html, 'eski sürüm hazırlandı');
    const O = await ac(bag, { sayfa: eskiOyun });ok(O.__t.D && O.__t.D.name === 'Gercek' && O.__t.D.hp === 3000 && O.__t.D.w === 'sacma', 'önbellekte kalmış eski sürüm de yeni bağlantıyı açar');
    // Açık kalmış ikinci sekme: kayıtlar ortak, bellek ayrı
    const A2 = await ac(null, { eski: A });const ilkKod = A.__t.T.liste.g;A.$('muteB').click();A.$('muteB').click();
    A2.__t.S.liste = undefined;A2.$('muteB').click();ok(A2.__t.T.liste.g === ilkKod && !JSON.stringify(A2.__t.S).includes(ilkKod), 'gizli kod oyun kaydından ayrı durur, başka sekmenin kaydı onu silmez');
    A2.localStorage.setItem('dunkuben_sira', '{"liste":{"g":"' + 'a'.repeat(32) + '","k":"' + 'b'.repeat(16) + '"}}');ok(/-kb{16}$/.test(A2.__t.enc(A2.__t.S.rival)), 'başka sekmede değişen kayıt hemen kullanılır');
    const Y = await ac(null, { kayitYok: true });let n0 = giden.length;await katil(Y, 'Kayitsiz');ok(/kayıt tutmuyor/.test(Y.$('topMsg').textContent) && !giden.slice(n0).some((x) => /katil/.test(x.u)), 'kayıt tutmayan tarayıcıdan katılınmaz');

    let once = giden.length;
    const B = await ac(bag);ok(/Yenilirsen Gercek sıralamada bir galibiyet alır/.test(B.$('rival').textContent), 'düelloyu açan kişi sonucun gideceğini görür');
    await oyna(B, 'suru');ok(giden.length === once, 'final gelmeden ölmek gönderilmez');
    B.__t.start('civi');const G = B.__t.G;while (!G.boss) { G.p.hp = G.p.max;if (B.__t.mode === 'level') B.__t.take(G.offer[0]);else B.__t.step(1 / 60); }
    B.$('quit').click();await new Promise((r) => setTimeout(r, 400));B.$('quit').click();await dur();ok(G.over && G.quit && giden.length === once, 'finalde run\'ı bırakmak gönderilmez');
    await oyna(B, true);ok(giden.length === once, 'finali kazanmak gönderilmez');
    await oyna(B, false);ok(say() === 1 && giden.length === once + 1, 'finalde yenilince bağlantıyı gönderene bir galibiyet yazılır');
    const g = JSON.parse(giden.at(-1).o.body);
    ok(Object.keys(g).join() === 'kimlik,rakip,kod' && g.kod === 'd-1201000000000-3-2bc' && g.rakip !== B.__t.S.id && giden.at(-1).o.keepalive, 'yalnızca kimlik, rastgele cihaz kodu ve build gider; ad ve yüz gitmez');
    ok(B.__t.T.bekle.length === 0, 'gönderilen sonuç bekleyenlerden silinir');
    await oyna(B, false);ok(say() === 1, 'aynı kişi yeniden yenilse de sayılmaz');
    once = giden.length;const E = await ac(eskiBag);ok(!/Yenilirsen/.test(E.$('rival').textContent), 'katılmamış kişinin düellosunda sıralama satırı yok');
    await oyna(E, false);ok(giden.length === once, 'listeye katılmamış kişinin düellosu gönderilmez');
    A.location.hash = bag;await dur(60);await oyna(A, false);ok(A.__t.D.mine && !giden.slice(once).some((x) => /sonuc/.test(x.u)), 'kendi bağlantına yenilmek gönderilmez');A.$('leave')?.click();
    const A3 = await ac(bag, { eski: A });A3.__t.D = { ...A3.__t.D, own: false, mine: false };once = giden.length;await oyna(A3, false);ok(giden.length === once, 'oyuncu kimliği değişmiş olsa da kendi sıralamana galibiyet yazamazsın');

    // Listedeyken dünkü halini yenmek bir kez sayılır
    const kaptan = A.__t.T.liste.k, benden = () => giden.slice(once).filter((x) => /sonuc/.test(x.u)).map((x) => JSON.parse(x.o.body));
    A.__t.D = null;once = giden.length;await oyna(A, false);ok(!benden().length, 'dünkü haline yenilmek gönderilmez');
    await oyna(A, true);await olana(() => !A.__t.T.bekle.length);ok(say() === 2 && benden().length === 1 && benden()[0].kimlik === kaptan && benden()[0].kod === 'd-1201000000000-3-2bc', 'listedeyken dünkü halini yenince bir galibiyet yazılır');
    await oyna(A, true);await olana(() => !A.__t.T.bekle.length);ok(say() === 2 && A.__t.S.rival.gen === 5, 'dünkü halini yeniden yenmek bir daha sayılmaz');
    const N = await ac();once = giden.length;await oyna(N, true);ok(N.__t.S.rival.gen === 1 && giden.length === once, 'listede olmayanın kendi galibiyeti gönderilmez');
    await katil(N, 'Yeni');N.__t.S.rival.gen = 0;once = giden.length;await oyna(N, true);ok(!benden().length, 'ilk rakip Yabancı\'yı yenmek sayılmaz');
    A.__t.S.rival = { w: 'sacma', b: { zehir: 2, buz: 1 }, gen: 3, hp: 3000 };yaz('DELETE FROM galibiyet WHERE kimlik = ? AND rakip = (SELECT rakip FROM galibiyet WHERE kimlik = ? ORDER BY zaman DESC LIMIT 1)', kaptan, kaptan);yaz('DELETE FROM oyuncu WHERE ad = ?', 'Yeni');

    ag = false;const C = await ac(bag);await oyna(C, false);ok(C.__t.T.bekle.length === 1 && say() === 1 && C.hatalar.length === 0, 'ağ yokken sonuç cihazda bekler, oyun aksamaz');
    ag = true;cevap = () => new Response('{"hata":"cok_istek"}', { status: 429 });const C1 = await ac(null, { eski: C });ok(C1.__t.T.bekle.length === 1, 'sunucu doluysa sonuç beklemeye devam eder');
    cevap = () => new Response('<html>bakım</html>', { status: 503 });const C2 = await ac(null, { eski: C });ok(C2.__t.T.bekle.length === 1 && C2.hatalar.length === 0, 'sunucu bozuksa sonuç bekler, sayfa hata vermez');
    cevap = null;const C3 = await ac(null, { eski: C });await olana(() => !C3.__t.T.bekle.length);ok(C3.__t.T.bekle.length === 0 && say() === 2, 'sonraki açılışta bekleyen sonuç gönderilir');
    cevap = () => new Response('{"hata":"build"}', { status: 400 });C3.location.hash = bag;await dur(60);await oyna(C3, false);ok(C3.__t.T.bekle.length === 0, 'reddedilen sonuç yeniden denenmez');cevap = null;
    ag = false;const baskasi = (i) => C3.__t.dec(eskiBag + '-k' + String(i).padStart(16, '0'));
    C3.__t.D = baskasi(99);await oyna(C3, false);for (let i = 0; i < 3; i++) { C3.__t.D = baskasi(1);await oyna(C3, false); }
    ok(C3.__t.T.bekle.length === 2 && /99$/.test(C3.__t.T.bekle[0].kimlik), 'aynı kişiye üst üste yenilmek başkasının bekleyen sonucunu düşürmez');
    for (let i = 2; i < 23; i++) { C3.__t.D = baskasi(i);await oyna(C3, false); }ok(C3.__t.T.bekle.length === 20, 'en çok 20 sonuç bekler');ag = true;
    const F = await ac(bag, { fetchYok: true });await oyna(F, false);ok(F.hatalar.length === 0 && F.__t.T.bekle.length === 1, 'internet işlevi olmayan yerde oyun hatasız');

    console.log('Sıralama paneli');
    for (let i = 0; i < 11; i++) yaz("INSERT INTO oyuncu (kimlik, ad, ad_durum, ad_red, katildi, galibiyet, son) VALUES (?, ?, ?, 0, 1, ?, 1)", 'e' + String(i).padStart(15, '0'), i ? 'Oyun' + i : '<b>x</b>', i === 1 ? 1 : 0, 50 - i);
    A.__t.S.mute = true;A.$('toMenu').click();A.$('langB').click();A.$('langB').click();A.document.querySelector('[data-ac=sira]').click();await dur(60);
    const sat = [...A.document.querySelectorAll('#topL .tr')].map((e) => e.textContent);
    ok(sat.length === 11 && sat[0] === '1<b>x</b>50' && sat[1] === '2Oyuncu49' && sat[10] === '12Kaptan2', 'ilk 10 ve kendi sıran görünür, bakılmamış ad "Oyuncu" yazar, adlar kod olarak çalışmaz');
    ok(A.document.querySelectorAll('#topL .tr.me').length === 1, 'kendi satırın işaretli');
    const I = await ac(null, { dil: 'en-US' });I.document.querySelector('[data-ac=sira]').click();await dur(60);
    ok(!/[ğüşıöçİĞÜŞÖÇ]/.test(I.$('topD').textContent) && /Player/.test(I.$('topL').textContent) && I.$('topN').placeholder === 'Your nickname', 'panel İngilizcede tamamen İngilizce');
    cevap = () => new Response('hata', { status: 500 });I.$('geriB').click();await dur();I.document.querySelector('[data-ac=sira]').click();await dur(60);ok(/could not be opened/.test(I.$('topL').textContent), 'liste açılmazsa açıklama çıkar');cevap = null;
    ag = false;I.$('geriB').click();await dur();I.document.querySelector('[data-ac=sira]').click();await dur(60);ok(/could not be reached.*private DNS/.test(I.$('topL').textContent), 'sunucuya hiç ulaşılamıyorsa liste yerinde de nedeni yazar');ag = true;
    // Yeniden deneme ve son açılan liste
    ok(I.document.querySelectorAll('#topL .tr').length === 10 && /last list that opened/.test(I.$('topL').textContent) && I.$('topR'), 'bağlantı yokken son açılan liste, nedeni ve yeniden dene düğmesi görünür');
    let n1 = giden.length;I.$('topR').click();await dur(80);ok(giden.length - n1 === 1 && !/last list that opened/.test(I.$('topL').textContent) && !I.$('topR'), 'ağ gelince düğme listeyi yeniler, uyarı kalkar');
    ag = false;n1 = giden.length;I.$('geriB').click();await dur();I.document.querySelector('[data-ac=sira]').click();await dur(80);{ const g = giden.slice(n1).map((x) => new URL(x.u).host);ok(g.length === 6 && g.filter((x) => x === YENI).length === 3 && g.filter((x) => x === ESKI).length === 3, 'ulaşılamayınca iki kez daha kendiliğinden denenir, her seferinde iki adres de'); }ag = true;
    let kac = 0;cevap = (u) => ++kac < 3 ? Promise.reject(new TypeError('koptu')) : sunucu.fetch(new Request(u, { headers: { origin: OYUN, 'cf-connecting-ip': '10.9.9.9' } }), { DB });
    I.$('topR').click();await dur(80);ok(kac === 3 && I.document.querySelectorAll('#topL .tr').length === 10 && !I.$('topR'), 'ilk deneme koparsa ikincisi listeyi kendiliğinden getirir');
    kac = 0;cevap = () => { kac++;return new Response('{"hata":"cok_istek"}', { status: 429 }); };I.$('geriB').click();await dur();I.document.querySelector('[data-ac=sira]').click();await dur(80);ok(kac === 1 && /could not be opened/.test(I.$('topL').textContent), 'sunucunun geri çevirdiği istek yinelenmez');cevap = null;
    // Yedek adres: iki adres de aynı kayda bakar
    { const Z = await ac(bag), gercek = (u) => { const o = giden.at(-1).o;return sunucu.fetch(new Request(u, { method: o.method || 'GET', body: o.body, headers: { origin: OYUN, 'cf-connecting-ip': '10.7.7.7' } }), { DB }); }, yol = (n) => giden.slice(n).map((x) => new URL(x.u).host);
      const ac2 = async () => { Z.$('geriB').click();await dur();Z.document.querySelector('[data-ac=sira]').click();await dur(80); };
      let n = giden.length;await ac2();ok(yol(n).join() === YENI, 'yeni adres yanıt verince eskisine gidilmez');
      cevap = (u) => u.includes(YENI) ? Promise.reject(new TypeError('koptu')) : gercek(u);
      n = giden.length;await ac2();ok(yol(n).join() === [YENI, ESKI].join() && Z.document.querySelectorAll('#topL .tr').length === 10 && !Z.$('topR'), 'yeni adrese ulaşılamazsa liste eski adresten gelir');
      n = giden.length;await ac2();ok(yol(n).join() === ESKI, 'yanıt veren adres sonraki istekte öne geçer');
      cevap = (u) => u.includes(ESKI) ? Promise.reject(new TypeError('koptu')) : gercek(u);
      n = giden.length;await ac2();ok(yol(n).join() === [ESKI, YENI].join(), 'o da kapanırsa öbürüne dönülür');
      cevap = (u) => u.includes(YENI) ? Promise.reject(new TypeError('koptu')) : new Response('{"hata":"sunucu"}', { status: 500 });
      n = giden.length;await ac2();ok(yol(n).join() === [YENI, ESKI, YENI, ESKI, YENI, ESKI].join(), 'bozuk yanıt veren yedek öne geçmez');
      { let bitti = 0;n = giden.length;const u0 = Date.now();
        cevap = () => new Promise((_, r) => giden.at(-1).o.signal.addEventListener('abort', () => { if (giden.length - n === 2) { bitti = Date.now();cevap = null; }r(new TypeError('süre doldu')); }));
        await ac2();for (let i = 0; i < 600 && !bitti; i++) await dur(20);const s = bitti - u0;
        ok(yol(n).slice(0, 2).join() === [YENI, ESKI].join() && s > 7000 && s < 9500, 'iki adres de yanıt vermezse toplam 8 saniyede bırakılır');await dur(120); }
      // İlk adres sonucu yazıp yanıt vermez: 5 saniye sonra yedeğe geçilir, galibiyet iki kez sayılmaz
      const once = say();cevap = (u) => u.includes(YENI) ? gercek(u).then(() => new Promise((_, r) => giden.at(-1).o.signal.addEventListener('abort', () => r(new TypeError('süre doldu'))))) : gercek(u);
      n = giden.length;const t0 = Date.now();await oyna(Z, false);for (let i = 0; i < 400 && Z.__t.T.bekle.length; i++) await dur(20);
      ok(yol(n).join() === [YENI, ESKI].join() && say() === once + 1 && !Z.__t.T.bekle.length && Date.now() - t0 < 9000, 'yanıtı kaybolan sonuç yedekten yinelenince tek galibiyet sayılır');
      const o = JSON.parse(giden.at(-1).o.body);cevap = null;ok(Z.hatalar.length === 0, 'adres değişirken sayfa hatası yok');yaz('DELETE FROM galibiyet WHERE kimlik = ? AND zaman = (SELECT max(zaman) FROM galibiyet WHERE kimlik = ?)', o.kimlik, o.kimlik); }
    const Kap = await ac(null, { eski: I });ag = false;Kap.document.querySelector('[data-ac=sira]').click();await dur(80);ok(Kap.document.querySelectorAll('#topL .tr').length === 10 && Kap.$('topR'), 'son açılan liste oyun kapanıp açılınca da durur');ag = true;
    const Bos = await ac();ag = false;Bos.document.querySelector('[data-ac=sira]').click();await dur(80);ok(!Bos.document.querySelector('#topL .tr') && /ulaşılamadı/.test(Bos.$('topL').textContent) && Bos.$('topR'), 'hiç liste açılmamışsa neden ve düğme görünür');ag = true;
    Bos.$('topR').click();await dur(80);ok(Bos.document.querySelectorAll('#topL .tr').length === 10, 'düğme ilk listeyi de getirir');
    const Kir = await ac(null, { eski: I });Kir.localStorage.setItem('dunkuben_liste', '{"ilk":[null]}');const Kir2 = await ac(null, { eski: Kir });ag = false;Kir2.document.querySelector('[data-ac=sira]').click();await dur(80);Kir2.$('langB').click();await dur();
    ok(Kir2.hatalar.length === 0 && Kir2.$('topR') && !Kir2.document.querySelector('#topL .tr'), 'bozuk saklanan liste paneli ve menüyü kırmaz');ag = true;
    yazAd(A, 'Reis');A.$('topJ').click();await dur(60);ok(sor('SELECT ad FROM oyuncu WHERE kimlik = ?', A.__t.T.liste.k).ad === 'Reis' && A.__t.T.liste.ad === 'Reis', 'ad değişir');
    const k = A.__t.T.liste.k;A.$('topX').click();await dur();ok(sor('SELECT 1 FROM oyuncu WHERE kimlik = ?', k) && /Emin misin/.test(A.$('topX').textContent), 'çıkmadan önce bir kez sorar');
    A.$('langB').click();A.$('langB').click();await dur();ok(A.$('topX').textContent === 'Listeden çık', 'menü yenilenince çıkma sorusu baştan başlar');A.$('topX').click();
    ag = false;A.$('topX').click();await dur(60);ok(A.__t.T.liste?.k === k && /ulaşılamadı/.test(A.$('topMsg').textContent), 'ağ yokken çıkma isteği kaybolmaz, kişi bilir');ag = true;
    { const C = await ac();await katil(C, 'Giden');
      yaz('UPDATE oyuncu SET galibiyet = 99 WHERE ad = ?', 'Giden');C.$('geriB').click();await dur();C.document.querySelector('[data-ac=sira]').click();await dur(80);ok(/Giden/.test(C.localStorage.getItem('dunkuben_liste')) && C.document.querySelector('#topL .tr.me'), 'listedeki kişi saklanan listede de durur');
      C.$('topX').click();await dur();cevap = (u) => /ayril/.test(u) ? sunucu.fetch(new Request(u, { method: 'POST', body: giden[giden.length - 1].o.body, headers: { origin: OYUN, 'cf-connecting-ip': '10.8.8.8' } }), { DB }) : Promise.reject(new TypeError('koptu'));
      C.$('topX').click();await dur(80);cevap = null;
      ok(/Listeden çıktın/.test(C.$('topMsg').textContent) && !C.document.querySelector('#topL .tr') && !C.localStorage.getItem('dunkuben_liste'), 'çıkınca liste açılamasa da adın ve işaretin cihazda kalmaz, sonuç beklemeden yazılır'); }
    yaz('DELETE FROM oyuncu WHERE kimlik = ?', k);A.$('geriB').click();await dur();A.document.querySelector('[data-ac=sira]').click();await dur(60);
    ok(!A.__t.T.liste.k && A.$('topJ').textContent === 'Listeye katıl' && !/-k/.test(A.__t.enc(A.__t.S.rival)), 'sunucu kaydı silmişse panel katılmaya döner');
    await katil(A, 'Reis');ok(A.__t.T.liste.k === k, 'yeniden katılınca aynı kimlik gelir');
    let birak;const gec = new Promise((z) => { birak = z; });cevap = async () => { await gec;return new Response('{"ilk":[],"ben":null}'); };A.$('langB').click();cevap = null;A.$('langB').click();await dur(60);birak();await dur(60);
    ok(A.__t.T.liste.k === k && A.document.querySelectorAll('#topL .tr').length > 0, 'geç gelen eski liste yanıtı yenisini ezmez');
    A.$('topX').click();A.$('topX').click();await dur(60);
    ok(!sor('SELECT 1 FROM oyuncu WHERE kimlik = ?', k) && !A.__t.T.liste && !/-k/.test(A.__t.enc(A.__t.S.rival)) && /Listeden çıktın/.test(A.$('topMsg').textContent), 'çıkınca kayıt silinir, yeni bağlantılar sayılmaz');
    ok([A, A2, A3, N, B, C, C3, E, F, I, O, Y].every((w) => w.hatalar.length === 0), 'bütün pencerelerde sayfa hatası yok ' + [A, A2, A3, N, B, C, C3, E, F, I, O, Y].flatMap((w) => w.hatalar).join('; '));
  }

  if (fails) { console.log(fails + ' test başarısız');process.exit(1); }
  console.log('Sunucu testleri geçti');process.exit(0);
})().catch((h) => { console.error(h);process.exit(1); });
