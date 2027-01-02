// Sıralama (düello galibiyetleri ve skorlar) sunucusunun testleri: sunucu/worker.mjs'i Node'un kendi SQLite'ı üzerinde, ağa çıkmadan çalıştırır.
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
const KILICLAR = (h) => /data-ac="duello"><svg.*?<\/svg>/.exec(h)[0].match(/#[0-9a-f]{6}/g);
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

  console.log('Skor listesi');
  {
    const { DB, iste, sor, yaz } = kur(), a = (await iste('/katil', { gizli: gizli(1), ad: 'Ali' })).kimlik;
    const RUN = { duello: false, kazandi: true, vur: 270000, koru: 150, can: 200, sure: 390 }, DUEL = { duello: true, kazandi: true, vur: 18000, koru: 30, can: 16, sure: 170 };
    const yolla = (n, v, y) => iste('/skor', { gizli: gizli(n), ...v }, y), durum = (n) => sor('SELECT * FROM skor WHERE kimlik = ? AND durum = 1', n);
    const eski = JSON.stringify((await iste('/liste?kimlik=' + a)));
    let y = await yolla(1, RUN);ok(y.sayildi && y.puan === 44250 && durum(a).puan === 44250, 'run skoru: (270000 × 0,1 + 150 × 10 + 200 × 5) × 1,5');
    ok((await yolla(1, { ...RUN, kazandi: false, vur: 100000 })).neden === 'dusuk' && durum(a).puan === 44250, 'düşük skor eskisinin yerine geçmez');
    y = await yolla(1, { ...DUEL, uzun: false });ok(y.puan === 43350 && y.sayildi && durum(a).puan === 44250 && sor('SELECT puan FROM skor_kisa WHERE kimlik = ?', a).puan === 43350, 'kısa düello skoru: (18000 × 1,5 + 30 × 50 + 16 × 25) × 1,5, kendi tablosuna yazılır');
    y = await yolla(1, { ...RUN, duello: true, uzun: true });ok(y.puan === 44250 && y.neden === 'dusuk', 'normal süreli düello normal run gibi sayılır');
    ok((await yolla(1, { ...RUN, duello: true, uzun: true, sure: 170 })).kod === 400 && (await yolla(1, { ...RUN, duello: true })).kod === 400 && (await yolla(1, { ...DUEL, uzun: 1 })).kod === 400, 'normal süreli düello erken kazanılamaz, uzun demeyen düello kısa sayılır, bozuk alan reddedilir');
    const hep = await Promise.all([300000, 310000, 290000].map((vur) => yolla(1, { ...RUN, vur })));
    ok(hep.some((x) => x.sayildi) && durum(a).puan === 50250 && sor('SELECT count(*) AS n FROM skor').n === 1, 'aynı anda gelen skorların en yükseği kalır, tek satır');
    ok((await yolla(1, { ...RUN, vur: 310000 })).neden === 'dusuk', 'yinelenen skor bir şey değiştirmez');
    ok(JSON.stringify(await iste('/liste?kimlik=' + a)) === eski, 'düello listesi skordan etkilenmez, yanıtın biçimi aynı');
    let l = await iste('/skorlar?kimlik=' + a);
    ok(l.kod === 200 && l.ilk.length === 1 && JSON.stringify(l.ilk[0]) === '{"sira":1,"ad":"Ali","puan":50250,"duello":false,"ben":true}' && l.ben.sira === 1 && l.ben.puan === 50250 && !l.ben.bekliyor && !JSON.stringify(l).includes(a), 'skor listesinde ad, skor ve kendi satırı; kimlik görünmez');
    ok((await yolla(2, RUN)).neden === 'kayitsiz' && !(await iste('/skorlar?kimlik=' + 'f'.repeat(16))).ben, 'listeye katılmamış kişinin skoru yazılmaz');

    const red = async (v) => (await yolla(1, v)).kod === 400;
    ok(await red({ ...RUN, vur: 1.5 }) && await red({ ...RUN, vur: -1 }) && await red({ ...RUN, can: '5' }) && await red({ ...RUN, koru: null }) && await red({ ...RUN, sure: 1e9 }) && await red({ ...RUN, duello: 1 }) && await red({ ...RUN, kazandi: undefined }) && await red({ ...RUN, vur: 0, koru: 0, can: 0 }) && (await iste('/skor', { ...RUN, gizli: 'x' })).kod === 400, 'bozuk, eksik ve boş skor reddedilir');
    ok(await red({ ...RUN, vur: 1300000 }) && await red({ ...DUEL, vur: 270000 }) && await red({ ...RUN, sure: 200 }) && await red({ ...RUN, kazandi: false, sure: 30, vur: 270000 }), 'oyunda olamayacak hasar, erken galibiyet ve süresine sığmayan hasar reddedilir');
    ok((await yolla(1, { ...RUN, puan: 9e9 })).puan === 44250, 'puanı sunucu hesaplar, gönderilen puana bakmaz');
    y = await yolla(1, { ...RUN, vur: 700000 });l = await iste('/skorlar?kimlik=' + a);
    ok(y.neden === 'bakilacak' && l.ilk[0].puan === 50250 && l.ben.bekliyor && sor('SELECT * FROM bakilacak_skor').sayilan === 50250, 'görülmemiş kadar yüksek skor bakılacaklara düşer, sayılmış skor yerinde kalır');
    yaz('DELETE FROM skor WHERE kimlik = ? AND durum = 1', a);yaz('UPDATE skor SET durum = 1 WHERE kimlik = ? AND durum = 0', a);
    l = await iste('/skorlar?kimlik=' + a);ok(l.ilk[0].puan === 108750 && !l.ben.bekliyor, 'elle onaylanan skor listeye geçer');

    const k = [];for (let i = 0; i < 13; i++) { k.push((await iste('/katil', { gizli: gizli(50 + i), ad: 'Oyun' + i })).kimlik);await yolla(50 + i, { ...RUN, vur: 260000 - (i < 2 ? 0 : i) * 1000 }); }
    yaz('UPDATE skor SET zaman = 9 WHERE kimlik = ?', k[0]);yaz('UPDATE skor SET zaman = 5 WHERE kimlik = ?', k[1]);
    l = await iste('/skorlar?kimlik=' + k[12]);ok(l.ilk.length === 10 && l.ilk[1].ad === 'Oyun1' && l.ilk[2].ad === 'Oyun0' && l.ben.sira === 14 && l.ben.ad === 'Oyun12', 'ilk 10 gelir, eşitlikte önce ulaşan üstte, dışındaki kendi sırasını görür');
    yaz('UPDATE oyuncu SET durum = 1 WHERE kimlik = ?', k[1]);l = await iste('/skorlar?kimlik=' + k[1]);
    ok(l.ilk[1].ad === 'Oyun0' && l.ben.gizli && l.ben.sira === null && (await iste('/skorlar?kimlik=' + k[12])).ben.sira === 13, 'gizlenen skor listesinden de düşer');
    yaz('UPDATE oyuncu SET ad_durum = 1 WHERE kimlik = ?', k[0]);ok((await iste('/skorlar')).ilk[1].ad === '', 'bakılmamış ad skor listesine de boş gider');
    yaz('INSERT INTO yasak (kimlik) VALUES (?)', k[2]);await iste('/ayril', { gizli: gizli(1) });
    ok(!durum(k[2]) && !durum(a) && sor('SELECT count(*) AS n FROM skor').n === 12, 'yasaklananın ve listeden çıkanın skoru silinir, başkalarınınki durur');
    await yolla(53, { ...RUN, vur: 280000 }, { ip: '1.2.3.4' });ok(!JSON.stringify(DB.ham.prepare('SELECT * FROM skor').all()).match(/1\.2\.3\.4|0000000035/), 'skorda IP adresi ve gizli kod saklanmaz');
    ok((await iste('/skorlar', {})).kod === (await iste('/liste', {})).kod && (await iste('/skorlar', {})).kod >= 404 && (await iste('/skor')).kod === 405 && (await iste('/skorlar', undefined, { koken: 'https://baska.example' })).kod === 403, 'skor yolları da yanlış yöntemi ve başka siteyi geri çevirir');
    // Var olan veritabanına şemayı yeniden uygulamak kayıtlara dokunmaz
    const n = () => JSON.stringify(['oyuncu', 'galibiyet', 'skor'].map((t) => DB.ham.prepare('SELECT * FROM ' + t).all())), once = n();DB.ham.exec(sema);ok(n() === once, 'şema yeniden uygulanınca kayıtlar aynı kalır');
  }

  console.log('Sınırsız mod listesi');
  {
    const { DB, iste, sor, yaz } = kur(), a = (await iste('/katil', { gizli: gizli(1), ad: 'Ali' })).kimlik, yolla = (n, v, y) => iste('/sinirsiz', { gizli: gizli(n), ...v }, y), durum = (k) => sor('SELECT * FROM sinirsiz WHERE kimlik = ? AND durum = 1', k);
    const obur = async () => JSON.stringify([await iste('/liste?kimlik=' + a), await iste('/skorlar?kimlik=' + a), await iste('/kisalar?kimlik=' + a), await iste('/gunun?kimlik=' + a)].map((x) => ({ ...x, zaman: 0 }))), eski = await obur();
    let y = await yolla(1, { sure: 420, kesilen: 3100, puan: 9e9 });ok(y.sayildi && y.puan === 7300 && durum(a).puan === 7300, 'puanı sunucu hesaplar: 420 × 10 + 3100');
    ok((await yolla(1, { sure: 400, kesilen: 3000 })).neden === 'dusuk' && (await yolla(1, { sure: 420, kesilen: 3100 })).neden === 'dusuk' && durum(a).sure === 420, 'düşük ve yinelenen skor eskisinin yerine geçmez');
    ok((await Promise.all([3300, 3500, 3400].map((kesilen) => yolla(1, { sure: 430, kesilen })))).some((x) => x.sayildi) && durum(a).puan === 7800 && sor('SELECT count(*) AS n FROM sinirsiz').n === 1, 'aynı anda gelenlerin en yükseği kalır, tek satır');
    let l = await iste('/sinirsizlar?kimlik=' + a);
    ok(l.kod === 200 && JSON.stringify(l.ilk) === '[{"sira":1,"ad":"Ali","puan":7800,"sure":430,"kesilen":3500,"ben":true}]' && l.ben.sira === 1 && l.ben.sure === 430 && l.ben.kesilen === 3500 && !l.ben.bekliyor && !JSON.stringify(l).includes(a), 'listede ad, puan, süre ve kesilen yaratık, kimlik yok');
    ok(await obur() === eski, 'öbür listelerin hiçbirine dokunmaz');
    ok((await yolla(2, { sure: 300, kesilen: 900 })).neden === 'kayitsiz' && !(await iste('/sinirsizlar?kimlik=' + 'f'.repeat(16))).ben, 'listeye katılmamış kişinin skoru yazılmaz');
    const red = async (v) => (await yolla(1, v)).kod === 400;
    ok(await red({ sure: 1.5, kesilen: 1 }) && await red({ sure: -1, kesilen: 1 }) && await red({ sure: 60, kesilen: '5' }) && await red({ sure: 60 }) && await red({ sure: 60, kesilen: null }) && await red({ sure: 3601, kesilen: 10 }) && await red({ sure: 0, kesilen: 0 }) && (await iste('/sinirsiz', { gizli: 'x', sure: 60, kesilen: 5 })).kod === 400, 'bozuk, eksik ve aşırı uzun sonuç reddedilir');
    ok(await red({ sure: 60, kesilen: 500 }) && await red({ sure: 300, kesilen: 5000 }) && await red({ sure: 900, kesilen: 30000 }), 'o süreye gelen yaratıktan çok fazlasını kesen reddedilir');
    y = await yolla(1, { sure: 300, kesilen: 3300 });ok(y.neden === 'bakilacak' && sor('SELECT * FROM bakilacak_sinirsiz').sayilan === 7800, 'gelen yaratıktan biraz fazlası bakılacaklara düşer');
    y = await yolla(1, { sure: 1500, kesilen: 9000 });l = await iste('/sinirsizlar?kimlik=' + a);ok(y.neden === 'bakilacak' && l.ilk[0].puan === 7800 && l.ben.bekliyor && sor('SELECT * FROM bakilacak_sinirsiz').puan === 24000, '20 dakikadan uzun süren de bakılacaklara düşer, sayılmış skor durur');
    // Ölçülen en yüksek sayılar ve en iyi bot sınırın altında kalır (sim/sinirsiz.js)
    for (const [sure, kesilen] of [[20, 31], [60, 131], [180, 868], [300, 2092], [420, 4478], [540, 6667], [700, 9651], [900, 13922]]) { const n = 100 + sure;await iste('/katil', { gizli: gizli(n), ad: 'Oyun' + sure });y = await yolla(n, { sure, kesilen });if (!y.sayildi) break; }ok(y.sayildi, 'oyunda görülen en yüksek sayılar sınıra takılmaz');
    const onay = fs.readFileSync(path.join(__dirname, '..', 'sunucu', 'README.md'), 'utf8').match(/INSERT OR REPLACE INTO sinirsiz[^;]*;\nDELETE[^;]*;/)[0];DB.ham.exec(onay.replaceAll('KIMLIK', a));
    l = await iste('/sinirsizlar?kimlik=' + a);ok(l.ben.puan === 24000 && !l.ben.bekliyor && l.ben.sira === 1, 'README\'deki onay komutu bekleyen skoru listeye geçirir');
    for (let i = 0; i < 6; i++) { await iste('/katil', { gizli: gizli(50 + i), ad: 'Son' + i });await yolla(50 + i, { sure: 30 + i, kesilen: 1 }); }
    const son = sor("SELECT kimlik FROM oyuncu WHERE ad = 'Son0'").kimlik;l = await iste('/sinirsizlar?kimlik=' + son);ok(l.ilk.length === 10 && l.ben.sira === 14, 'ilk 10 gelir, dışındaki kendi sırasını görür');
    yaz('UPDATE oyuncu SET durum = 1 WHERE kimlik = ?', a);l = await iste('/sinirsizlar?kimlik=' + a);ok(l.ilk[0].ad === 'Oyun900' && l.ben.gizli && l.ben.sira === null, 'gizlenen listeden düşer');
    yaz('INSERT INTO yasak (kimlik) VALUES (?)', son);await iste('/ayril', { gizli: gizli(51) });ok(!durum(son) && sor('SELECT count(*) AS n FROM sinirsiz').n === 13, 'yasaklananın ve listeden çıkanın skoru silinir');
    ok((await iste('/sinirsiz')).kod === 405 && (await iste('/sinirsizlar', undefined, { koken: 'https://baska.example' })).kod === 403, 'yollar da yalnızca oyundan ve doğru yöntemle açılır');
    const once = JSON.stringify(DB.ham.prepare('SELECT * FROM sinirsiz').all());DB.ham.exec(sema);ok(JSON.stringify(DB.ham.prepare('SELECT * FROM sinirsiz').all()) === once && DB.ham.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type = 'trigger'").get().n === 9, 'şema yeniden uygulanınca kayıtlar durur, tetikleyici sayısı README\'dekiyle aynı');
  }

  console.log('Kısa düello listesi');
  {
    const { DB, iste, sor, yaz } = kur(), kat = async (n) => (await iste('/katil', { gizli: gizli(n), ad: 'Oyun' + n })).kimlik, a = await kat(1), b = await kat(2);
    const KISA = { duello: true, uzun: false, kazandi: true, vur: 18000, koru: 30, can: 16, sure: 170 }, RUN = { duello: false, kazandi: true, vur: 270000, koru: 150, can: 200, sure: 390 }, K1 = 'd-4333300000000-3-3k0', K2 = 'd-1202020000000-2-2s0';
    const yolla = (n, v) => iste('/skor', { gizli: gizli(n), ...v }), say = (t) => sor('SELECT count(*) AS n FROM ' + t).n;
    await yolla(1, { ...KISA, kod: K1 });await yolla(1, { ...RUN, kod: K2 });await yolla(2, { ...KISA, vur: 20000 });
    let k = await iste('/kisalar?kimlik=' + a), l = await iste('/skorlar?kimlik=' + a);
    ok(k.kod === 200 && k.ilk.map((o) => o.ad + o.puan).join() === 'Oyun247850,Oyun143350' && k.ben.sira === 2 && k.ben.kod === K1 && k.ilk[1].kimlik === a && l.ilk.length === 1 && l.ilk[0].puan === 44250 && l.ben.kod === K2, 'iki liste ayrıdır, her birinde kendi sırası ve kendi build\'i');
    ok((await yolla(1, { ...KISA, vur: 10000 })).neden === 'dusuk' && (await iste('/kisalar')).ilk[1].puan === 43350, 'düşük kısa skor eskisinin yerine geçmez');
    ok((await yolla(1, { ...KISA, vur: 95000, koru: 1100, can: 700 })).neden === 'bakilacak' && (await iste('/kisalar?kimlik=' + a)).ben.bekliyor && !(await iste('/skorlar?kimlik=' + a)).ben.bekliyor && sor('SELECT * FROM bakilacak_skor_kisa').sayilan === 43350 && !sor('SELECT * FROM bakilacak_skor'), 'görülmemiş kadar yüksek kısa skor kendi bakılacaklarına düşer');
    // Eski sürüm uzun göndermez, kısa düelloyu tek listenin skoru sanır
    { const { uzun, ...ESKI } = KISA, y = await yolla(2, { ...ESKI, vur: 21000 });ok(y.kod === 200 && !y.sayildi && y.neden === 'ayri' && (await iste('/kisalar')).ilk[0].puan === 50100 && !(await iste('/skorlar?kimlik=' + b)).ben.puan, 'eski sürümün kısa skoru kısa listesine yazılır, yanıt normal listeye sayıldı demez'); }
    await iste('/ayril', { gizli: gizli(1) });ok(say('skor_kisa') === 1 && say('skor_kisa_build') === 0 && say('skor') === 0 && say('skor_build') === 0, 'listeden çıkanın iki listedeki skoru ve build\'leri silinir');

    // Tek liste günlerinden kalan kısa skorların taşınması
    const c = await kat(3), d = await kat(4), e = await kat(5), tasi = fs.readFileSync(path.join(__dirname, '..', 'sunucu', 'tasi-kisa.sql'), 'utf8');
    const koy = (n, durum, puan, duello, kazandi, vur, koru, can, sure, kod) => { yaz("INSERT INTO skor VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '2026-12-28', 7)", n, durum, puan, duello, kazandi, vur, koru, can, sure);if (kod) yaz('INSERT INTO skor_build VALUES (?, ?, ?)', n, puan, kod); };
    yaz('DELETE FROM skor_kisa');koy(a, 1, 1, 0, 0, 10, 0, 0, 40);yaz('DELETE FROM skor');
    koy(b, 1, 43350, 1, 1, 18000, 30, 16, 170, K1);koy(b, 0, Math.round((1.5 * 95001 + 50 * 1100 + 25 * 701) * 1.5), 1, 1, 95001, 1100, 701, 175, K2); // kısa: sayılmış ve bakılacak
    koy(c, 1, 44250, 1, 1, 270000, 150, 200, 390, K1); // tam düello
    koy(d, 1, 44250, 0, 1, 270000, 150, 200, 390, K2); // run
    koy(e, 1, Math.round(1.5 * 12001 + 50 * 7 + 25 * 3), 1, 0, 12001, 7, 3, 130, K1);yaz("INSERT INTO skor_kisa VALUES (?, 1, 50000, 1, 1, 1, 1, 1, 170, '2026-12-31', 9)", e); // kısa, yenilgi; bu arada yeni listede daha yükseği var
    const dok = () => JSON.stringify(['skor', 'skor_build', 'skor_kisa', 'skor_kisa_build'].map((t) => DB.ham.prepare('SELECT * FROM ' + t).all()));DB.ham.exec(tasi);
    const kisa = DB.ham.prepare('SELECT * FROM skor_kisa ORDER BY kimlik, durum').all();
    ok(DB.ham.prepare('SELECT kimlik FROM skor').all().map((o) => o.kimlik).sort().join() === [c, d].sort().join() && say('skor_build') === 2, 'tam düello ve run skorları build\'leriyle yerinde kalır');
    ok(kisa.length === 3 && kisa.find((o) => o.kimlik === b && o.durum === 1).puan === 43350 && kisa.find((o) => o.kimlik === b && o.durum === 1).zaman === 7 && kisa.find((o) => o.kimlik === b && !o.durum).can === 701 && kisa.find((o) => o.kimlik === e).puan === 50000, 'kısa skorlar bütün sayılarıyla taşınır, iki tablodakinin yükseği kalır');
    ok(DB.ham.prepare('SELECT kimlik, kod FROM skor_kisa_build').all().every((o) => o.kimlik === b) && say('skor_kisa_build') === 2 && (await iste('/kisalar')).ilk.find((o) => o.puan === 43350).kod === K1, 'build\'leri de birlikte gider');
    const once = dok();DB.ham.exec(tasi);DB.ham.exec(sema);ok(dok() === once, 'taşımayı ve şemayı yinelemek bir şey değiştirmez');
  }

  console.log('Skorun build\'i ve build\'i yenenin galibiyeti');
  {
    const { DB, iste, sor, yaz } = kur(), kat = async (n) => (await iste('/katil', { gizli: gizli(n), ad: 'Oyun' + n })).kimlik, a = await kat(1), b = await kat(2);
    const RUN = { duello: false, kazandi: true, vur: 270000, koru: 150, can: 200, sure: 390 }, yolla = (n, v) => iste('/skor', { gizli: gizli(n), ...v }), kodlar = () => DB.ham.prepare('SELECT puan, kod FROM skor_build ORDER BY puan').all().map((o) => o.puan + ' ' + o.kod).join();
    const K1 = 'd-4333300000000-3-3k0', K2 = 'd-1202020000000-2-2s0', bilgi = async (k) => (await iste('/skorlar?kimlik=' + (k || ''))).ilk[0];
    ok((await yolla(1, { ...RUN, kod: K1 })).sayildi && (await bilgi()).kod === K1 && (await bilgi()).kimlik === a, 'skorla gelen build saklanır, satırda build ve sahibinin kimliği gider');
    await yolla(1, { ...RUN, vur: 200000, kod: K2 });await yolla(1, { ...RUN, kod: K2 });ok(kodlar() === '44250 ' + K1, 'düşük ya da yinelenen skor saklanmış build\'i değiştirmez');
    await yolla(1, { ...RUN, vur: 280000 });ok(!('kod' in await bilgi()) && !('kimlik' in await bilgi()), 'build göndermeyen eski sürüm skoru yükseltince satırda eski skorun build\'i görünmez');
    await yolla(1, { ...RUN, vur: 280000, kod: K2 });ok((await bilgi()).kod === K2 && kodlar() === '45750 ' + K2, 'aynı skor build\'iyle yeniden gelince eksik build tamamlanır, geçilmiş skorunki silinir');
    let l = await iste('/skorlar?kimlik=' + a);ok(l.ben.kod === K2 && l.ben.kimlik === a, 'kendi satırında da build var');
    let uygunsuz = 0;for (const kod of ['d-4333300000000-1-3k0', 'd-4333333300000-3-3k0', 'd-0010000000000-0-1us', K1 + '-61', "<b>'", 5, null, {}]) { const y = await yolla(1, { ...RUN, vur: 290000 + ++uygunsuz * 10, kod });if (!y.sayildi || 'kod' in await bilgi()) uygunsuz = -99; }
    ok(uygunsuz === 8, 'oyunda kurulamayacak build saklanmaz, skoru yine sayılır');
    await yolla(1, { ...RUN, vur: 700000, kod: K1 });ok(!('kod' in await bilgi()) && sor('SELECT kod FROM skor_build WHERE puan = 108750').kod === K1, 'bakılacak skorun build\'i de bekler, sayılmış satıra karışmaz');
    yaz("INSERT OR REPLACE INTO skor SELECT kimlik, 1, puan, duello, kazandi, vur, koru, can, sure, gun, zaman FROM skor b WHERE kimlik = ? AND durum = 0 AND puan > coalesce((SELECT puan FROM skor WHERE kimlik = b.kimlik AND durum = 1), 0)", a);yaz('DELETE FROM skor WHERE kimlik = ? AND durum = 0', a);
    ok((await bilgi()).kod === K1 && (await bilgi()).puan === 108750, 'README\'deki onay komutu build\'i de getirir');
    // Build'i yenen
    const yen = (n, kimlik, kod = K1, o) => iste('/yendim', { gizli: gizli(n), kimlik, kod }, o), say = (k) => sor('SELECT galibiyet FROM oyuncu WHERE kimlik = ?', k).galibiyet;
    ok((await yen(2, a)).sayildi && say(b) === 1 && say(a) === 0, 'listedekinin build\'ini yenen bir galibiyet alır');
    ok((await yen(2, a, K2)).neden === 'tekrar' && say(b) === 1, 'aynı kişiyi başka build\'iyle yenmek yeniden sayılmaz');
    ok((await iste('/sonuc', { kimlik: b, rakip: gizli(77), kod: K1 })).sayildi && (await iste('/sonuc', { kimlik: a, rakip: gizli(78), kod: K1 })).sayildi && say(b) === 2 && say(a) === 1, 'build\'ine yenilenler eskisi gibi ayrıca sayılır');
    ok((await yen(1, a)).kod === 400 && (await yen(9, a)).neden === 'kayitsiz' && (await yen(2, 'f'.repeat(16))).neden === 'kayitsiz' && say(a) === 1, 'kendi build\'i, listede olmayan yenen ve listede olmayan sahip sayılmaz');
    ok((await yen(2, a, 'd-4333333300000-3-3k0')).kod === 400 && (await yen(2, 'x')).kod === 400 && (await iste('/yendim', { gizli: 'x', kimlik: a, kod: K1 })).kod === 400 && (await iste('/yendim', { gizli: gizli(2), kimlik: a })).kod === 400 && (await iste('/yendim')).kod === 405, 'bozuk istek ve olamayacak build reddedilir');
    const c = await kat(3), cok = [];for (let i = 0; i < 30; i++) { const k = await kat(100 + i);cok.push(await yen(3, k, K1, { ip: i < 12 ? '10.9.0.1' : '10.1.' + i + '.1' })); }
    ok(cok.slice(0, 5).every((y) => y.sayildi) && cok.slice(5, 12).every((y) => y.neden === 'bakilacak') && cok.slice(12, 27).every((y) => y.sayildi) && cok[27].neden === 'bakilacak' && say(c) === 20, 'bir ağdan günde 5, toplam günde 20 build galibiyeti sayılır, fazlası bakılacaklara düşer');
    const e = await Promise.all([1, 2, 3].map(() => yen(1, c)));ok(e.filter((y) => y.sayildi).length === 1 && say(a) === 2, 'aynı anda yinelenen istek bir kez sayılır');
    ok(!JSON.stringify(DB.ham.prepare('SELECT * FROM galibiyet').all()).includes(gizli(3)) && !sor('SELECT 1 FROM galibiyet WHERE rakip = ?', a), 'galibiyette gizli kod ve yenilenin kimliği açık durmaz');
    await iste('/ayril', { gizli: gizli(1) });ok(!sor('SELECT 1 FROM skor_build') && !sor('SELECT 1 FROM galibiyet WHERE kimlik = ?', a) && say(b) === 2, 'listeden çıkanın build\'i de silinir');
  }

  console.log('Günün gölgesi listesi');
  {
    const { DB, iste, sor, yaz } = kur(), gercek = Date.now, an = (s) => { Date.now = () => Date.parse(s); };
    try {
      an('2026-12-28T20:59:59Z'); // İstanbul'da 23:59:59
      const a = (await iste('/katil', { gizli: gizli(1), ad: 'Ali' })).kimlik, V = { vur: 18000, koru: 30, can: 16, sure: 170 };
      const yolla = (n, hangi, v) => iste('/gunluk', { gizli: gizli(n), hangi, ...V, ...v }), eski = JSON.stringify([await iste('/liste?kimlik=' + a), await iste('/skorlar?kimlik=' + a)]);
      let l = await iste('/gunun?kimlik=' + a);
      ok(l.kod === 200 && l.gun === '2026-12-28' && l.zaman === Date.now() && !l.ilk.length && l.dun === null && l.ben.puan === 0 && l.ben.sira === null && l.ben.ad === 'Ali', 'boş gün: sunucunun günü ve saati, kendi satırın sırasız');
      let y = await yolla(1, '2026-12-28');ok(y.sayildi && y.puan === 43350, 'günün galibiyeti düello puanıyla yazılır');
      ok((await yolla(1, '2026-12-28', { vur: 17000 })).neden === 'dusuk' && (await yolla(1, '2026-12-28', { vur: 20000 })).puan === 47850 && sor('SELECT count(*) AS n FROM gunluk').n === 1, 'kişinin o günkü en iyisi kalır, tek satır');
      ok((await yolla(1, '2026-12-27')).sayildi && (await yolla(1, '2026-12-26')).kod === 400 && (await yolla(1, '2026-12-29')).kod === 400, 'dünün sonucu alınır, daha eskisi ve yarın reddedilir');
      ok((await Promise.all([null, 5, '2026-12-8', "2026-12-28' OR 1", ['2026-12-28']].map((h) => yolla(1, h)))).every((x) => x.kod === 400), 'bozuk gün reddedilir');
      ok((await yolla(1, '2026-12-28', { vur: 270000 })).kod === 400 && (await yolla(1, '2026-12-28', { sure: 60 })).kod === 400 && (await yolla(1, '2026-12-28', { vur: 0, koru: 0, can: 0 })).kod === 400 && (await yolla(1, '2026-12-28', { vur: '9' })).kod === 400 && (await iste('/gunluk', { gizli: 'x', hangi: '2026-12-28', ...V })).kod === 400, 'olamayacak, boş ve bozuk sonuç reddedilir');
      ok((await yolla(1, '2026-12-28', { puan: 9e9, kazandi: false })).puan === 43350, 'puanı sunucu hesaplar');
      ok((await yolla(2, '2026-12-28')).neden === 'kayitsiz', 'listeye katılmayanın sonucu yazılmaz');
      ok(JSON.stringify([await iste('/liste?kimlik=' + a), await iste('/skorlar?kimlik=' + a)]) === eski, 'öbür iki liste günlükten etkilenmez');
      l = await iste('/gunun?kimlik=' + a);ok(JSON.stringify(l.ilk) === '[{"sira":1,"ad":"Ali","puan":47850,"ben":true}]' && l.ben.sira === 1 && l.dun.ad === 'Ali' && l.dun.puan === 43350 && l.dun.ben && !JSON.stringify(l).includes(a), 'günün listesi, kendi sıran ve dünün birincisi; kimlik görünmez');
      an('2026-12-28T21:00:00Z');l = await iste('/gunun?kimlik=' + a);
      ok(l.gun === '2026-12-29' && !l.ilk.length && l.ben.puan === 0 && l.dun.puan === 47850, 'gün İstanbul gece yarısında değişir, liste baştan başlar, dün saklı kalır');
      ok((await yolla(1, '2026-12-28', { vur: 21000 })).sayildi && (await iste('/gunun')).dun.puan === 50100, 'gece yarısını geçen dövüş başladığı güne yazılır');

      const k = [];for (let i = 0; i < 12; i++) { k.push((await iste('/katil', { gizli: gizli(50 + i), ad: 'Oyun' + i })).kimlik);await yolla(50 + i, '2026-12-29', { vur: 20000 - (i < 2 ? 0 : i) * 100 }); }
      yaz("UPDATE gunluk SET zaman = 9 WHERE gun = '2026-12-29' AND kimlik = ?", k[0]);yaz("UPDATE gunluk SET zaman = 5 WHERE gun = '2026-12-29' AND kimlik = ?", k[1]);
      l = await iste('/gunun?kimlik=' + k[11]);ok(l.ilk.length === 10 && l.ilk[0].ad === 'Oyun1' && l.ilk[1].ad === 'Oyun0' && l.ben.sira === 12, 'ilk 10 gelir, eşitlikte önce ulaşan üstte, dışındaki sırasını görür');
      yaz('UPDATE oyuncu SET durum = 1 WHERE kimlik = ?', k[1]);yaz('UPDATE oyuncu SET ad_durum = 1 WHERE kimlik = ?', k[0]);l = await iste('/gunun?kimlik=' + k[1]);
      ok(l.ilk[0].ad === '' && l.ben.gizli && l.ben.sira === null && (await iste('/gunun?kimlik=' + k[11])).ben.sira === 11, 'gizlenen kişi günün listesinden düşer, bakılmamış ad boş gider');
      const yuksek = await yolla(1, '2026-12-29', { vur: 100000, koru: 200, can: 200, sure: 180 });l = await iste('/gunun?kimlik=' + a);
      ok(yuksek.neden === 'bakilacak' && l.ben.bekliyor && l.ben.sira === null && sor('SELECT count(*) AS n FROM bakilacak_gunluk').n === 1, 'görülmemiş kadar yüksek sonuç listeye girmez, bakılacaklara düşer');
      await iste('/ayril', { gizli: gizli(1) });yaz('INSERT INTO yasak (kimlik) VALUES (?)', k[2]);
      ok(sor('SELECT count(*) AS n FROM gunluk WHERE kimlik IN (?, ?)', a, k[2]).n === 0 && sor('SELECT count(*) AS n FROM gunluk').n === 11, 'çıkanın ve yasaklananın günleri silinir, başkalarınınki durur');
      ok(!JSON.stringify(DB.ham.prepare('SELECT * FROM gunluk').all()).includes(gizli(50)), 'gizli kod saklanmaz');
      ok((await iste('/gunun', {})).kod >= 404 && (await iste('/gunluk')).kod === 405 && (await iste('/gunun', undefined, { koken: 'https://baska.example' })).kod === 403, 'günlük yollar da yanlış yöntemi ve başka siteyi geri çevirir');
      const n = () => JSON.stringify(['oyuncu', 'gunluk'].map((t) => DB.ham.prepare('SELECT * FROM ' + t).all())), once = n();DB.ham.exec(sema);ok(n() === once, 'şema yeniden uygulanınca günlük kayıtlar aynı kalır');
    } finally { Date.now = gercek; }
  console.log('Günün gölgesi listesi: normal süreli günler');
  {
    const { DB, iste, sor } = kur(), gercek = Date.now, an = (s) => { Date.now = () => Date.parse(s); };
    try {
      an('2026-12-29T12:00:00Z');
      const a = (await iste('/katil', { gizli: gizli(1), ad: 'Ali' })).kimlik;await iste('/katil', { gizli: gizli(2), ad: 'Eski' });
      const KISA = { vur: 18000, koru: 30, can: 16, sure: 170 }, UZUN = { uzun: true, vur: 270000, koru: 150, can: 80, sure: 372 }, yolla = (n, hangi, v) => iste('/gunluk', { gizli: gizli(n), hangi, ...v });
      ok((await yolla(1, '2026-12-29', UZUN)).kod === 400 && (await yolla(1, '2026-12-29', KISA)).puan === 43350, '29 Aralık kısa düellodur, sayısı değişmez');
      an('2026-12-29T21:00:30Z'); // İstanbul'da 30 Aralık 00:00:30
      const e = await yolla(2, '2026-12-30', KISA);ok(e.kod === 400 && e.hata === 'surum' && !(await iste('/gunun')).ilk.length, '30 Aralık\'tan sonra 2 dakikalık oynayan eski sürüm listeye girmez, sonucu yeniden göndermez');
      ok((await yolla(2, '2026-12-29', { ...KISA, vur: 19000 })).sayildi && (await iste('/gunun')).dun.ad === 'Eski', 'gece yarısını geçen kısa dövüş yine 29 Aralık\'a yazılır');
      let y = await yolla(1, '2026-12-30', UZUN);ok(y.sayildi && y.puan === 43350 && (await iste('/gunun?kimlik=' + a)).ben.sira === 1, 'normal süreli galibiyet normal run katsayısıyla sayılır');
      ok((await yolla(1, '2026-12-30', { ...UZUN, sure: 170 })).kod === 400 && (await yolla(1, '2026-12-30', { ...UZUN, uzun: 1 })).kod === 400 && (await yolla(1, '2026-12-30', { ...UZUN, vur: 1300000 })).kod === 400, 'erken galibiyet, bozuk alan ve olamayacak hasar reddedilir');
      ok((await yolla(1, '2026-12-30', { ...UZUN, vur: 700000 })).neden === 'bakilacak' && (await yolla(1, '2026-12-30', { ...UZUN, vur: 200000 })).neden === 'dusuk' && (await yolla(1, '2026-12-30', { ...UZUN, vur: 300000 })).puan === 47850 && sor("SELECT count(*) AS n FROM gunluk WHERE gun = '2026-12-30' AND durum = 1").n === 1, 'üst sınırlar normal run\'ınki, en iyisi kalır');
      an('2026-12-30T21:05:00Z');ok((await yolla(2, '2026-12-30', UZUN)).sayildi && (await yolla(2, '2026-12-30', KISA)).hata === 'surum' && (await iste('/gunun')).dun.puan === 47850, 'gece yarısını geçen uzun dövüş dünün listesine yazılır, kısa sonuç dünün de listesine girmez');
      // 2 Ocak 2027'den beri "Kısa ve hızlı": sonuç açıkça uzun: false der. Uzun oynayan v1.0.403 ve uzun hiç göndermeyen daha eskisi başka bir dövüştür
      const HIZLI = { ...KISA, uzun: false };
      an('2027-01-01T20:59:00Z');ok((await yolla(1, '2027-01-01', UZUN)).puan === 43350 && (await yolla(2, '2027-01-01', HIZLI)).hata === 'surum' && (await yolla(1, '2027-01-02', HIZLI)).kod === 400, '1 Ocak son dakikasına kadar normal sürelidir, yarının sonucu kabul edilmez');
      an('2027-01-01T21:00:30Z');ok((await yolla(1, '2027-01-02', UZUN)).hata === 'surum' && (await yolla(1, '2027-01-02', KISA)).hata === 'surum' && (await yolla(1, '2027-01-02', { ...KISA, uzun: 0 })).hata === 'surum' && !(await iste('/gunun')).ilk.length, '2 Ocak\'tan sonra uzun oynayan ve boyunu söylemeyen eski sürümler listeye girmez');
      y = await yolla(1, '2027-01-02', HIZLI);ok(y.sayildi && y.puan === 43350 && (await iste('/gunun?kimlik=' + a)).ben.sira === 1, 'kısa ve hızlı galibiyet kısa düellonun katsayısıyla sayılır');
      ok((await yolla(2, '2027-01-01', UZUN)).sayildi && (await yolla(2, '2027-01-01', HIZLI)).hata === 'surum' && (await iste('/gunun')).dun.puan === 43350, 'gece yarısını geçen uzun dövüş 1 Ocak\'ın listesine yazılır');
      ok((await yolla(1, '2027-01-02', { ...HIZLI, sure: 110 })).kod === 400 && (await yolla(1, '2027-01-02', { ...HIZLI, vur: 270000 })).kod === 400 && (await yolla(1, '2027-01-02', { ...HIZLI, vur: 100000 })).neden === 'bakilacak', 'yeni günlerin sınırları kısa düellonunkidir');
      an('2027-06-15T12:00:00Z');ok((await yolla(1, '2027-06-15', HIZLI)).sayildi && (await yolla(1, '2027-06-15', UZUN)).hata === 'surum', 'sonraki günlerde de öyle');
    } finally { Date.now = gercek; }
  }
  }

  console.log('Hile süzgeci');
  {
    const { iste, sor, yaz } = kur(), a = (await iste('/katil', { gizli: gizli(1), ad: 'Ali' })).kimlik;let r = 200;
    const dene = async (kod) => (await iste('/sonuc', { kimlik: a, rakip: gizli(r++), kod })).hata === 'build';
    ok(await dene('d-0111111100000-2-20g'), '6\'dan fazla farklı yükseltme reddedilir');
    ok(await dene('d-0010000000000-2-20g') && await dene('d-0000100000000-2-20g'), 'zehirsiz salgın ve buzsuz kırılma reddedilir');
    ok(await dene('d-6110000000000-2-20g') && !await dene('d-5110000000000-2-20g') && await dene('d-0410000000000-2-20g'), 'olmayan silah ve 3\'ten büyük seviye reddedilir');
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
    { const ITCH = 'https://html-classic.itch.zone', i = await iste('/liste', undefined, { koken: ITCH }), red = [];
      for (const koken of ['https://itch.io', 'https://birisi.itch.io', 'https://itch.zone', 'https://html.itch.zone', 'http://html-classic.itch.zone', 'https://html-classic.itch.zone.baska.example', 'https://x.html-classic.itch.zone', 'null']) { const y = await iste('/liste', undefined, { koken });if (y.kod !== 403 || y.bas.get('access-control-allow-origin')) red.push(koken); }
      ok(i.kod === 200 && i.bas.get('access-control-allow-origin') === ITCH && i.bas.get('vary') === 'Origin' && !red.length, 'itch.io\'nun oyunu sunduğu adres çalışır, yanıt yalnız isteyen adrese açılır; itch.io\'nun başka adresleri ve benzerleri reddedilir ' + red);
      const g = await iste('/ol-maz', {}, { koken: ITCH });ok(g.kod === 404 && g.bas.get('access-control-allow-origin') === ITCH, 'hata yanıtı da itch.io\'daki oyuna okunur'); }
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
    ok(src.includes(`SILAH = ${dizi('WK').length}, YUKSELTME = ${UK.length}, EN_COK = 6`) && html.includes('YUVA=6;') && html.includes('own.length<YUVA'), 'silah ve yükseltme sayısı oyunla aynı');
    const gerek = [...html.matchAll(/^ (\w+):\{n:'[^']*',need:'(\w+)'/gm)].map((m) => [UK.indexOf(m[1]), UK.indexOf(m[2])]);
    ok(gerek.length > 0 && src.includes('GEREK = ' + JSON.stringify(gerek).replace(/,/g, ', ')), 'birbirine bağlı yükseltmeler oyunla aynı');
    const S = /const SKOR=\{kosu:(\[[^\]]*\]),duello:(\[[^\]]*\]),kazanan:([\d.]+),/.exec(html);
    ok(S && src.includes(`KATSAYI = { kosu: ${S[1].replace(/,/g, ', ')}, duello: ${S[2].replace(/,/g, ', ')} }, KAZANAN = ${S[3]};`), 'skor katsayıları oyunla aynı');
    ok(src.includes(`kosu: { sure: ${/\bRUN=(\d+)/.exec(html)[1]},`) && /\brun:kisaMi\(D\)\?KISA\.run:RUN,/.test(html) && src.includes(`duello: { sure: ${/\bKISA=\{run:(\d+),/.exec(html)[1]},`), 'finalin başladığı saniye oyunla aynı');
    ok(src.includes(`SINIRSIZ = { puan: ${/\bSNZ=\{puan:(\[[^\]]*\])/.exec(html)[1].replace(/,/g, ', ')},`), 'sınırsız modun puan katsayıları oyunla aynı');
    ok(src.includes(`GUN_UZUN = '${/uzun:\{ilk:'([\d-]+)'/.exec(html)[1]}'`), 'günün gölgesinin uzadığı gün oyunla aynı');
    ok(src.includes(`GUN_KISA = '${/kisa:\{ilk:'([\d-]+)'/.exec(html)[1]}'`), 'günün gölgesinin kısa ve hızlı olduğu gün oyunla aynı');
    ok(/const FIRST=\{[^}]*\},hp:2400,gen:0\}/.test(html) && (html.match(/old\.hp\*1\.35\)/g) || []).length === 1 && (html.match(/old\.hp\*\.95/g) || []).length === 1 && html.includes('FIRST.hp*1.35**gen') && src.includes('ILK_CAN = 2400, ARTIS = 1.35, CAN = [1500, 20000]') && html.includes('clamp(Math.round(v.hp),1500,20000)'), 'rakip canının başlangıcı ve artışı oyunla aynı');
  }

  console.log('Görüşler');
  {
    const { DB, iste, sor, yaz } = kur(), gercek = Date.now, ANAHTAR = gizli(0xabc), src = fs.readFileSync(path.join(__dirname, '..', 'sunucu', 'worker.mjs'), 'utf8');
    const sayfa = async (a = ANAHTAR) => (await sunucu.fetch(new Request('https://liste.test/sayilar?a=' + a), { DB })).text(), yolla = (n, metin, y, surum = 'v1.0.9') => iste('/gorus', { kod: gizli(n), metin, surum }, y), hep = () => DB.ham.prepare('SELECT metin FROM gorus ORDER BY no').all().map((o) => o.metin);
    try {
      Date.now = () => Date.parse('2027-01-05T20:59:00Z');yaz("INSERT INTO ayar (ad, deger) VALUES ('sayilar', ?)", require('crypto').createHash('sha256').update('dunku-ben sayilar ' + ANAHTAR).digest('hex'));
      ok(/Görüşler: 0<\/a>/.test(await sayfa()) && /Henüz görüş yok/.test(await sayfa()), 'görüş yokken sayfa açılır');
      const es = await Promise.all([1, 1, 1].map(() => yolla(1, 'Çok güzel')));ok(es.every((x) => x.tamam) && (await yolla(1, 'Çok güzel')).tamam && hep().join('|') === 'Çok güzel', 'yinelenen istek bir kez yazılır');
      ok(Object.keys(sor('SELECT * FROM gorus')).join() === 'no,kod,zaman,surum,metin' && !/10\.0\./.test(JSON.stringify(sor('SELECT * FROM gorus'))), 'yalnızca yazı, sürüm, saat ve yazının kodu saklanır');
      const kotu = '<script>alert(1)</script> "&\' <img src=x onerror=a>';await yolla(2, kotu);await yolla(3, '  a\r\nb\n\n\n\nc\u202e\u200b\u0007\td 👩‍🌾  ', {}, '<b>');
      ok(hep()[2] === 'a\nb\n\nc d 👩‍🌾' && sor('SELECT surum FROM gorus ORDER BY no DESC LIMIT 1').surum === '', 'görünmez ve ters çeviren karakterler atılır, satır ve emoji kalır, bozuk sürüm yazılmaz');
      const p = await sayfa();ok(!/<script|<img|<b>/.test(p) && p.includes('&#60;script&#62;alert(1)&#60;/script&#62; &#34;&#38;&#39;') && /Görüşler: 3, bugün 3 yeni/.test(p) && p.indexOf('👩‍🌾') < p.indexOf('Çok güzel') && !p.includes(ANAHTAR), 'yazı sayfaya yalnızca düz yazı olarak girer, en yenisi üstte');
      ok(!/Çok güzel/.test(await sayfa(gizli(5))) && !JSON.stringify(await iste('/liste')).includes('Çok güzel') && (await iste('/gorus')).kod === 405, 'anahtarı bilmeyen görüşleri okuyamaz');
      ok((await yolla(4, 'x'.repeat(2000))).tamam && (await yolla(4.5 | 0, 'y')).tamam && (await Promise.all([['x'.repeat(2001)], [''], [' \n\u200b\u200d '], [null], [5], [{}]].map(([m], i) => yolla(20 + i, m)))).every((x) => x.kod === 400) && (await iste('/gorus', { kod: 'x', metin: 'a' })).kod === 400 && (await yolla(30, 'x'.repeat(6000))).kod === 413 && hep().length === 4, 'boş, çok uzun ve bozuk istek reddedilir');
      ok((await yolla(31, '\n'.repeat(1) + '"'.repeat(1990))).tamam, 'kaçış karakterli uzun yazı da sığar');
      ok(+/GORUS_UZUN=(\d+)/.exec(html)[1] === +/GORUS_UZUN = (\d+)/.exec(src)[1] && html.includes(`id="gorT" maxlength="${/GORUS_UZUN=(\d+)/.exec(html)[1]}"`), 'uzunluk sınırı oyunla aynı');
      Date.now = () => Date.parse('2027-01-05T21:00:00Z');const q = await sayfa();ok(/Görüşler: 5<\/a>/.test(q) && /5 Oca Sal 2027? ?23:59|5 Oca Sal 23:59/.test(q), 'gün Türkiye saatiyle değişir');
      const ev = { ip: '5.5.5.5' };let son;for (let i = 0; i < 41; i++) son = await yolla(100 + i, 'a' + i, ev);
      ok(son.kod === 429 && (await yolla(200, 'başka ağ')).tamam && (await iste('/katil', { gizli: gizli(1), ad: 'Ali' }, ev)).kod === 200, 'bir ağdan günlük sınır, başkaları ve sıralama etkilenmez');
      yaz("UPDATE ag SET sayi = 500 WHERE ag = 'herkes'");ok((await yolla(201, 'dolu')).kod === 429 && (await yolla(200, 'başka ağ')).tamam, 'herkes için günlük sınır');
      for (let i = 0; i < 205; i++) yaz("INSERT INTO gorus (kod, zaman, surum, metin) VALUES (?, 0, '', 'çok')", gizli(1000 + i));ok(((await sayfa()).match(/<article/g) || []).length === 200 && /En yeni 200 görüş/.test(await sayfa()), 'sayfada en yeni 200 görüş');
      const n = hep().length;DB.ham.exec(sema);ok(hep().length === n, 'şema yeniden uygulanınca görüşler kalır');
    } finally { Date.now = gercek; }
  }

  console.log('Oyuncu sayacı');
  {
    const { DB, iste, sor, yaz } = kur(), gercek = Date.now, an = (s) => { Date.now = () => Date.parse(s); }, ANAHTAR = gizli(0xabc), hep = () => DB.ham.prepare('SELECT gun, run FROM oynama ORDER BY gun, run').all().map((o) => o.gun + ':' + o.run).join();
    const sayfa = async (a = ANAHTAR, y) => { const c = await sunucu.fetch(new Request('https://liste.test/sayilar?a=' + a, y), { DB });return { kod: c.status, bas: c.headers, m: await c.text() }; };
    const yolla = (n, hangi, run, y) => iste('/oynandi', { cihaz: gizli(n), hangi, run }, y);
    try {
      an('2027-01-05T20:59:59Z'); // İstanbul'da 23:59:59
      ok((await sayfa()).kod === 404 && (await sayfa('')).kod === 404, 'anahtar kurulmadan sayfa açılmaz');
      yaz("INSERT INTO ayar (ad, deger) VALUES ('sayilar', ?)", require('crypto').createHash('sha256').update('dunku-ben sayilar ' + ANAHTAR).digest('hex'));
      let p = await sayfa();ok(p.kod === 200 && /text\/html/.test(p.bas.get('content-type')) && /Toplam<\/h2><p class="n">0</.test(p.m) && !/NaN|undefined/.test(p.m), 'boşken de açılır');
      ok((await yolla(1, '2027-01-05', 1)).tamam && (await yolla(1, '2027-01-05', 2)).tamam && (await yolla(1, '2027-01-05', 2)).tamam && (await yolla(1, '2027-01-05', 1)).tamam && hep() === '2027-01-05:2', 'cihaz günde bir satır, yinelenen ve geç gelen istek run sayısını bozmaz');
      await yolla(1, '2027-01-03', 4);await yolla(2, '2027-01-05', 1);ok(hep() === '2027-01-03:4,2027-01-05:1,2027-01-05:2', 'bağlantısız oynanan gün sonradan kendi gününe yazılır');
      for (const [i, h] of ['2027-01-06', '2026-12-28', '2026-11-01', '2027-02-31', 'x', null, 5].entries()) await yolla(10 + i, h, 1);
      ok(sor("SELECT count(*) AS n FROM oynama WHERE gun = '2027-01-05'").n === 9 && sor('SELECT count(*) AS n FROM oynama').n === 10, 'ileri, sayaçtan önceki ve bozuk gün bugüne yazılır');yaz('DELETE FROM oynama WHERE run = 1');await yolla(2, '2027-01-05', 1);
      ok((await Promise.all([0, -1, 1.5, '2', null, undefined, 1e99].map((r) => yolla(3, '2027-01-05', r)))).filter((x) => x.kod === 400).length === 6 && (await iste('/oynandi', { cihaz: 'x', hangi: '2027-01-05', run: 1 })).kod === 400, 'bozuk istek reddedilir');
      ok(sor('SELECT max(run) AS n FROM oynama').n === 300, 'bir cihazın günlük run sayısının tavanı var');yaz('DELETE FROM oynama WHERE run = 300');
      an('2027-01-05T21:00:00Z');await yolla(1, '2027-01-06', 3);p = await sayfa();
      ok(/Bugün<\/h2><p class="n">1<small> oyuncu<\/small><\/p><p class="r">3 run<\/p><p class="s">0 kişi ilk kez/.test(p.m) && /Toplam<\/h2><p class="n">2<small> oyuncu<\/small><\/p><p class="r">10 run<\/p><p class="s">Son 7 günde 2 oyuncu/.test(p.m), 'sayfada bugün ve toplam: aynı cihaz toplamda bir kez');
      const sat = [...p.m.matchAll(/<tr><td>([^<]*)<\/td>.*?<\/td><td>(\d+)<\/td><td>(\d+)<\/td><td>(\d+)<\/td><\/tr>/g)].map((m) => m.slice(1).join(' '));
      ok(sat.length === 9 && sat[0] === '6 Oca Çar 1 0 3' && sat[1] === '5 Oca Sal 2 1 3' && sat[2] === '4 Oca Pzt 0 0 0' && sat[3] === '3 Oca Paz 1 1 4' && sat[8] === '29 Ara Sal 0 0 0', 'günler sırayla, boş gün sıfır, sayaç başlamadan önceki gün yok');
      ok(p.bas.get('x-robots-tag') === 'noindex' && p.bas.get('cache-control') === 'no-store' && p.bas.get('referrer-policy') === 'no-referrer' && !p.bas.get('access-control-allow-origin') && !/https?:/.test(p.m) && !p.m.includes(ANAHTAR), 'sayfa arama motoruna ve önbelleğe girmez, dışarı bağlantı vermez, anahtarı yazmaz');
      ok((await sayfa(gizli(0xabd))).kod === 404 && (await sayfa("' OR 1=1 --")).kod === 404 && !/oyuncu/.test((await sayfa(gizli(5))).m) && (await iste('/sayilar', {})).kod === 404 && (await iste('/sayilar?a=' + ANAHTAR, undefined, { koken: 'https://baska.example' })).kod === 403, 'yanlış anahtar ve başka site sayıları göremez');
      const dok = JSON.stringify(['oynama', 'ag', 'ayar'].map((t) => DB.ham.prepare('SELECT * FROM ' + t).all()));ok(!/10\.0\.|0{20}/.test(dok) && Object.keys(sor('SELECT * FROM oynama')).join() === 'cihaz,gun,run', 'IP adresi, cihaz kodu ve anahtar olduğu gibi saklanmaz');
      // Ağ sınırları: yeni cihaz sınırlı, tanınan cihaz sürer, sıralamanın payı ayrı
      const ev = { ip: '5.5.5.5' };let son;for (let i = 0; i < 501; i++) son = await yolla(1000 + i, '2027-01-06', 1, ev);
      ok(son.kod === 429 && (await yolla(1000, '2027-01-06', 2, ev)).tamam && (await yolla(1501, '2027-01-06', 1)).tamam, 'bir ağdan günde en çok 500 yeni cihaz, tanınan cihaz ve başka ağ etkilenmez');
      for (let i = 0; i < 120; i++) await yolla(1000, '2027-01-06', 3, ev);ok((await iste('/katil', { gizli: gizli(1), ad: 'Ali' }, ev)).kod === 200 && sor("SELECT max(sayi) AS n FROM ag WHERE ne = 'istek'").n === 1, 'sayaç sıralamanın günlük istek payından yemez');
      yaz("UPDATE ag SET sayi = 3000 WHERE ne = 'oyna'");ok((await yolla(1000, '2027-01-06', 4, ev)).kod === 429, 'bir ağdan gelen istek sınırlı');
      const n = hep();DB.ham.exec(sema);ok(hep() === n && (await sayfa()).kod === 200, 'şema yeniden uygulanınca sayılar ve anahtar kalır');
    } finally { Date.now = gercek; }
  }

  console.log('Oyun ve sunucu birlikte');
  {
    const { JSDOM, VirtualConsole } = require('jsdom'), util = require('util'), { webcrypto } = require('crypto');
    const [, YENI, ESKI] = /const SIRA='https:\/\/([^']*)',YEDEK='https:\/\/([^']*)'/.exec(html);
    const { DB, sor, yaz } = kur(), giden = [];let ag = true, ip = 0, cevap = null;
    // Tek uzun bekleme yerine 5 ms'lik adımlar: makine takılırsa bekleme, sayfanın sıradaki işleri yapılmadan bitmez
    const dur = async (n = 30) => { for (let i = 0; i < n; i += 5) await new Promise((r) => setTimeout(r, 5)); };
    const olana = async (f) => { for (let i = 0; i < 200 && !f(); i++) await dur(20); };
    // Liste yüklenirken ya da yeniden denenirken bekler: yavaş bilgisayarda sabit süre yetmeyebilir
    const otur = (w) => olana(() => !/Liste yükleniyor|Yeniden deneniyor|Loading the list|Trying again/.test(w.$('topL').textContent));
    // Her telefon ayrı ağdan bağlanır, istekleri gerçek sunucu koduna gider
    const ac = async (hash, { sayfa = html, kayitYok, dil = 'tr-TR', eski, fetchYok, evi, soru = '' } = {}) => {
      const adres = evi || '10.1.0.' + ++ip, hatalar = [];
      const w = new JSDOM(sayfa, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://aterist.github.io/dunku-ben/' + soru + (hash ? '#' + hash : ''), virtualConsole: new VirtualConsole(), beforeParse(w) {
        if (eski) for (let i = 0; i < eski.localStorage.length; i++) w.localStorage.setItem(eski.localStorage.key(i), eski.localStorage.getItem(eski.localStorage.key(i)));
        if (kayitYok) w.Storage.prototype.setItem = () => { throw new Error('dolu'); };
        w.Date.now = () => Date.now(); // sunucuyla aynı saat; testler saati buradan değiştirir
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
    // Yenilgi darbesinden önce kalkan iner: kalkana gelseydi 1 milyon hasar önlenmiş sayılır, sunucu o skoru haklı olarak reddederdi
    const oyna = async (w, kazan) => {
      const t = w.__t;t.start('civi');const G = t.G;
      for (let i = 0; i < 40000 && !G.over; i++) {
        if (t.mode === 'level') { t.take(G.offer[0]);continue; }
        G.p.hp = G.p.max;
        if (kazan === 'suru') { G.p.inv = 0;t.hurt(1e6, 'Yürüyen');continue; }
        if (G.boss && !G.boss.dead) { if (kazan) { G.boss.hp = Math.min(G.boss.hp, 5);G.p.x = G.boss.x + 50;G.p.y = G.boss.y; } else { G.p.inv = 0;G.sh = false;t.hurt(1e6, 'Rakibin mermisi', 1);continue; } }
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
    const B = await ac(bag);ok(/Finalde yenilirsen Gercek sıralamada bir galibiyet alır/.test(B.$('rival').textContent), 'düelloyu açan kişi sonucun gideceğini görür');
    await oyna(B, 'suru');ok(giden.length === once, 'final gelmeden ölmek gönderilmez');
    B.__t.start('civi');const G = B.__t.G;while (!G.boss) { G.p.hp = G.p.max;if (B.__t.mode === 'level') B.__t.take(G.offer[0]);else B.__t.step(1 / 60); }
    B.$('quit').click();await new Promise((r) => setTimeout(r, 400));B.$('quit').click();await dur();ok(G.over && G.quit && giden.length === once, 'finalde run\'ı bırakmak gönderilmez');
    await oyna(B, true);ok(giden.length === once, 'finali kazanmak gönderilmez');
    await oyna(B, false);await olana(() => !B.__t.T.bekle.length);ok(say() === 1 && giden.length === once + 1, 'finalde yenilince bağlantıyı gönderene bir galibiyet yazılır');
    const g = JSON.parse(giden.at(-1).o.body);
    ok(Object.keys(g).join() === 'kimlik,rakip,kod' && g.kod === 'd-1201000000000-3-2bc' && g.rakip !== B.__t.S.id && giden.at(-1).o.keepalive, 'yalnızca kimlik, rastgele cihaz kodu ve build gider; ad ve yüz gitmez');
    ok(B.__t.T.bekle.length === 0, 'gönderilen sonuç bekleyenlerden silinir');
    await oyna(B, false);await olana(() => !B.__t.T.bekle.length);ok(say() === 1, 'aynı kişi yeniden yenilse de sayılmaz');
    once = giden.length;const E = await ac(eskiBag);ok(!/Yenilirsen/.test(E.$('rival').textContent), 'katılmamış kişinin düellosunda sıralama satırı yok');
    await oyna(E, false);ok(giden.length === once, 'listeye katılmamış kişinin düellosu gönderilmez');
    A.location.hash = bag;await dur(60);await oyna(A, false);ok(A.__t.D.mine && !giden.slice(once).some((x) => /sonuc/.test(x.u)), 'kendi bağlantına yenilmek gönderilmez');A.$('leave')?.click();
    const A3 = await ac(bag, { eski: A });A3.__t.D = { ...A3.__t.D, own: false, mine: false };once = giden.length;await oyna(A3, false);ok(!giden.slice(once).some((x) => /sonuc/.test(x.u)), 'oyuncu kimliği değişmiş olsa da kendi sıralamana galibiyet yazamazsın');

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
    ag = false;const baskasi = (i) => ({ ...C3.__t.dec(eskiBag + '-k' + String(i).padStart(16, '0')), kisa: 1 });
    C3.__t.D = baskasi(99);await oyna(C3, false);for (let i = 0; i < 3; i++) { C3.__t.D = baskasi(1);await oyna(C3, false); }
    ok(C3.__t.T.bekle.length === 2 && /99$/.test(C3.__t.T.bekle[0].kimlik), 'aynı kişiye üst üste yenilmek başkasının bekleyen sonucunu düşürmez');
    for (let i = 2; i < 23; i++) { C3.__t.D = baskasi(i);await oyna(C3, false); }ok(C3.__t.T.bekle.length === 20, 'en çok 20 sonuç bekler');ag = true;
    const F = await ac(bag, { fetchYok: true });await oyna(F, false);ok(F.hatalar.length === 0 && F.__t.T.bekle.length === 1, 'internet işlevi olmayan yerde oyun hatasız');

    console.log('Sıralama paneli');
    for (let i = 0; i < 11; i++) yaz("INSERT INTO oyuncu (kimlik, ad, ad_durum, ad_red, katildi, galibiyet, son) VALUES (?, ?, ?, 0, 1, ?, 1)", 'e' + String(i).padStart(15, '0'), i ? 'Oyun' + i : '<b>x</b>', i === 1 ? 1 : 0, 50 - i);
    A.__t.S.mute = true;A.$('toMenu').click();A.$('langB').click();A.$('langB').click();A.document.querySelector('[data-ac=sira]').click();await dur(60);await otur(A);
    const sat = [...A.document.querySelectorAll('#topL .tr')].map((e) => e.textContent);
    ok(sat.length === 11 && sat[0] === '1<b>x</b>50' && sat[1] === '2Oyuncu49' && sat[10] === '12Kaptan2', 'ilk 10 ve kendi sıran görünür, bakılmamış ad "Oyuncu" yazar, adlar kod olarak çalışmaz');
    ok(A.document.querySelectorAll('#topL .tr.me').length === 1, 'kendi satırın işaretli');
    const I = await ac(null, { dil: 'en-US' });I.document.querySelector('[data-ac=sira]').click();await dur(60);await otur(I);
    ok(!/[ğüşıöçİĞÜŞÖÇ]/.test(I.$('topD').textContent) && /Player/.test(I.$('topL').textContent) && I.$('topN').placeholder === 'Your nickname', 'panel İngilizcede tamamen İngilizce');
    cevap = () => new Response('hata', { status: 500 });I.$('geriB').click();await dur();I.document.querySelector('[data-ac=sira]').click();await dur(60);await otur(I);ok(/could not be opened/.test(I.$('topL').textContent), 'liste açılmazsa açıklama çıkar');cevap = null;
    ag = false;I.$('geriB').click();await dur();I.document.querySelector('[data-ac=sira]').click();await dur(60);await otur(I);ok(/could not be reached.*private DNS/.test(I.$('topL').textContent), 'sunucuya hiç ulaşılamıyorsa liste yerinde de nedeni yazar');ag = true;
    // Yeniden deneme ve son açılan liste
    ok(I.document.querySelectorAll('#topL .tr').length === 10 && /last list that opened/.test(I.$('topL').textContent) && I.$('topR'), 'bağlantı yokken son açılan liste, nedeni ve yeniden dene düğmesi görünür');
    let n1 = giden.length;I.$('topR').click();await dur(80);await otur(I);ok(giden.length - n1 === 1 && !/last list that opened/.test(I.$('topL').textContent) && !I.$('topR'), 'ağ gelince düğme listeyi yeniler, uyarı kalkar');
    ag = false;n1 = giden.length;I.$('geriB').click();await dur();I.document.querySelector('[data-ac=sira]').click();await dur(80);await otur(I);{ const g = giden.slice(n1).map((x) => new URL(x.u).host);ok(g.length === 6 && g.filter((x) => x === YENI).length === 3 && g.filter((x) => x === ESKI).length === 3, 'ulaşılamayınca iki kez daha kendiliğinden denenir, her seferinde iki adres de'); }ag = true;
    let kac = 0;cevap = (u) => ++kac < 3 ? Promise.reject(new TypeError('koptu')) : sunucu.fetch(new Request(u, { headers: { origin: OYUN, 'cf-connecting-ip': '10.9.9.9' } }), { DB });
    I.$('topR').click();await dur(80);await otur(I);ok(kac === 3 && I.document.querySelectorAll('#topL .tr').length === 10 && !I.$('topR'), 'ilk deneme koparsa ikincisi listeyi kendiliğinden getirir');
    kac = 0;cevap = () => { kac++;return new Response('{"hata":"cok_istek"}', { status: 429 }); };I.$('geriB').click();await dur();I.document.querySelector('[data-ac=sira]').click();await dur(80);await otur(I);ok(kac === 1 && /could not be opened/.test(I.$('topL').textContent), 'sunucunun geri çevirdiği istek yinelenmez');cevap = null;
    // Yedek adres: iki adres de aynı kayda bakar
    { const Z = await ac(bag), gercek = (u) => { const o = giden.at(-1).o;return sunucu.fetch(new Request(u, { method: o.method || 'GET', body: o.body, headers: { origin: OYUN, 'cf-connecting-ip': '10.7.7.7' } }), { DB }); }, yol = (n) => giden.slice(n).map((x) => new URL(x.u).host);
      const ac2 = async () => { Z.$('geriB').click();await dur();Z.document.querySelector('[data-ac=sira]').click();await dur(80);await otur(Z); };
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
      n = giden.length;Z.__t.D.kisa = 1;const t0 = Date.now();await oyna(Z, false);for (let i = 0; i < 400 && Z.__t.T.bekle.length; i++) await dur(20);
      ok(yol(n).join() === [YENI, ESKI].join() && say() === once + 1 && !Z.__t.T.bekle.length && Date.now() - t0 < 9000, 'yanıtı kaybolan sonuç yedekten yinelenince tek galibiyet sayılır');
      const o = JSON.parse(giden.at(-1).o.body);cevap = null;ok(Z.hatalar.length === 0, 'adres değişirken sayfa hatası yok');yaz('DELETE FROM galibiyet WHERE kimlik = ? AND zaman = (SELECT max(zaman) FROM galibiyet WHERE kimlik = ?)', o.kimlik, o.kimlik); }
    const Kap = await ac(null, { eski: I });ag = false;Kap.document.querySelector('[data-ac=sira]').click();await dur(80);await otur(Kap);ok(Kap.document.querySelectorAll('#topL .tr').length === 10 && Kap.$('topR'), 'son açılan liste oyun kapanıp açılınca da durur');ag = true;
    const Bos = await ac();ag = false;Bos.document.querySelector('[data-ac=sira]').click();await dur(80);await otur(Bos);ok(!Bos.document.querySelector('#topL .tr') && /ulaşılamadı/.test(Bos.$('topL').textContent) && Bos.$('topR'), 'hiç liste açılmamışsa neden ve düğme görünür');ag = true;
    Bos.$('topR').click();await dur(80);await otur(Bos);ok(Bos.document.querySelectorAll('#topL .tr').length === 10, 'düğme ilk listeyi de getirir');
    const Kir = await ac(null, { eski: I });Kir.localStorage.setItem('dunkuben_liste', '{"ilk":[null]}');const Kir2 = await ac(null, { eski: Kir });ag = false;Kir2.document.querySelector('[data-ac=sira]').click();await dur(80);await otur(Kir2);Kir2.$('langB').click();await dur();await otur(Kir2);
    ok(Kir2.hatalar.length === 0 && Kir2.$('topR') && !Kir2.document.querySelector('#topL .tr'), 'bozuk saklanan liste paneli ve menüyü kırmaz');ag = true;
    yazAd(A, 'Reis');A.$('topJ').click();await dur(60);ok(sor('SELECT ad FROM oyuncu WHERE kimlik = ?', A.__t.T.liste.k).ad === 'Reis' && A.__t.T.liste.ad === 'Reis', 'ad değişir');
    const k = A.__t.T.liste.k;A.$('topX').click();await dur();ok(sor('SELECT 1 FROM oyuncu WHERE kimlik = ?', k) && /Emin misin/.test(A.$('topX').textContent), 'çıkmadan önce bir kez sorar');
    A.$('langB').click();A.$('langB').click();await dur();ok(A.$('topX').textContent === 'Listeden çık', 'menü yenilenince çıkma sorusu baştan başlar');A.$('topX').click();
    ag = false;A.$('topX').click();await dur(60);ok(A.__t.T.liste?.k === k && /ulaşılamadı/.test(A.$('topMsg').textContent), 'ağ yokken çıkma isteği kaybolmaz, kişi bilir');ag = true;
    { const C = await ac();await katil(C, 'Giden');
      yaz('UPDATE oyuncu SET galibiyet = 99 WHERE ad = ?', 'Giden');C.$('geriB').click();await dur();C.document.querySelector('[data-ac=sira]').click();await dur(80);await otur(C);ok(/Giden/.test(C.localStorage.getItem('dunkuben_liste')) && C.document.querySelector('#topL .tr.me'), 'listedeki kişi saklanan listede de durur');
      C.$('topX').click();await dur();cevap = (u) => /ayril/.test(u) ? sunucu.fetch(new Request(u, { method: 'POST', body: giden[giden.length - 1].o.body, headers: { origin: OYUN, 'cf-connecting-ip': '10.8.8.8' } }), { DB }) : Promise.reject(new TypeError('koptu'));
      C.$('topX').click();await dur(80);cevap = null;
      ok(/Listeden çıktın/.test(C.$('topMsg').textContent) && !C.document.querySelector('#topL .tr') && !C.localStorage.getItem('dunkuben_liste'), 'çıkınca liste açılamasa da adın ve işaretin cihazda kalmaz, sonuç beklemeden yazılır'); }
    yaz('DELETE FROM oyuncu WHERE kimlik = ?', k);A.$('geriB').click();await dur();A.document.querySelector('[data-ac=sira]').click();await dur(60);await otur(A);
    ok(!A.__t.T.liste.k && A.$('topJ').textContent === 'Listeye katıl' && !/-k/.test(A.__t.enc(A.__t.S.rival)), 'sunucu kaydı silmişse panel katılmaya döner');
    await katil(A, 'Reis');ok(A.__t.T.liste.k === k, 'yeniden katılınca aynı kimlik gelir');
    let birak;const gec = new Promise((z) => { birak = z; });cevap = async () => { await gec;return new Response('{"ilk":[],"ben":null}'); };A.$('langB').click();cevap = null;A.$('langB').click();await dur(60);birak();await dur(60);
    ok(A.__t.T.liste.k === k && A.document.querySelectorAll('#topL .tr').length > 0, 'geç gelen eski liste yanıtı yenisini ezmez');
    A.$('topX').click();A.$('topX').click();await dur(60);
    ok(!sor('SELECT 1 FROM oyuncu WHERE kimlik = ?', k) && !A.__t.T.liste && !/-k/.test(A.__t.enc(A.__t.S.rival)) && /Listeden çıktın/.test(A.$('topMsg').textContent), 'çıkınca kayıt silinir, yeni bağlantılar sayılmaz');

    console.log('Oyunda skor');
    const skorlar = () => giden.slice(once).filter((x) => /\/skor$/.test(x.u)).map((x) => JSON.parse(x.o.body)), satir = (ad) => sor('SELECT s.* FROM skor s JOIN oyuncu o ON o.kimlik = s.kimlik WHERE o.ad = ? AND s.durum = 1', ad);
    const sekme = async (w, t) => { if (w.$('ekB').hidden) w.document.querySelector('[data-ac=sira]').click();await dur();w.document.querySelector(`[data-tur=${t}]`).click();await dur(80);await otur(w); };
    const S = await ac(null, {});once = giden.length;S.__t.start('civi');for (let i = 0; i < 1800; i++) { const G = S.__t.G;G.p.hp = G.p.max;if (S.__t.mode === 'level') S.__t.take(G.offer[0]);else S.__t.step(1 / 60); }S.__t.G.p.inv = 0;S.__t.G.sh = false;while (!S.__t.G.over) { S.__t.G.p.inv = 0;S.__t.hurt(1e6, 'Yürüyen'); }const s0 = S.__t.T.skor;
    ok(s0.p > 0 && s0.p === S.__t.puan(s0) && !s0.kazandi && !s0.duello && s0.sure === Math.floor(S.__t.G.t) && S.$('eK').textContent.includes('Skor' + s0.p.toLocaleString('tr')) && !/rekorun/.test(S.$('eK').textContent), 'run bitince skor görünür ve cihazda saklanır, ilk skora rekor denmez');
    const topla = (o) => Math.round(Object.values(o).reduce((x, y) => x + y, 0)), g1 = await oyna(S, true), s1 = S.__t.T.skor;
    ok(s1.kazandi && s1.p > s0.p && s1.vur === topla(g1.ist.vur) && s1.koru === topla(g1.ist.koru) && s1.can === topla(g1.ist.can) && /Yeni rekorun!/.test(S.$('eK').textContent), 'skor istatistik ekranındaki toplamlardan çıkar, geçince rekor yazar');
    ok(!skorlar().length, 'listede olmayanın skoru hiçbir yere gitmez');
    S.__t.start('civi');S.__t.G.ist.vur.silah = 9e5;S.$('quit').click();await new Promise((r) => setTimeout(r, 400));S.$('quit').click();await dur();ok(S.__t.G.quit && S.__t.T.skor.p === s1.p && !/Skor/.test(S.$('eK').textContent), 'bırakılan run skor sayılmaz');
    { const t = S.__t;t.start('civi');const G = t.G;while (!G.boss) { G.p.hp = G.p.max;if (t.mode === 'level') t.take(G.offer[0]);else t.step(1 / 60); }
      const p0 = t.puan(t.skor());G.ist.vur.silah += 1e4;const p1 = t.puan(t.skor());G.bossT -= t.SKOR.final;G.p.hp = G.p.max;t.step(1 / 60);const p2 = t.puan(t.skor());G.ist.vur.silah += 1e5;G.ist.can.yesil = 1e5;
      ok(p1 === p0 + 1000 && p2 >= p1 && t.puan(t.skor()) === p2, 'finalin ilk 2 dakikasından sonrası sayılmaz, dövüşü uzatmak skor getirmez');G.p.hp = 0;G.p.inv = 0;t.hurt(1e6, 'Yürüyen'); }
    S.$('toMenu').click();await dur();const en = S.__t.T.skor;once = giden.length;await katil(S, 'Skorcu');await dur(60);
    ok(skorlar().length === 1 && satir('Skorcu').puan === en.p && S.__t.T.skorG === en.p, 'katılınca cihazdaki en iyi skor listeye gider, sunucu aynı puanı bulur');
    ok(Object.keys(skorlar()[0]).sort().join() === 'can,duello,gizli,kazandi,kod,koru,sure,vur', 'yalnızca sayılar, build ve listenin kendi kodu gider');
    await sekme(S, 'skor');
    ok(S.document.querySelector('#topL .tr.me').textContent === '1Skorcu' + en.p.toLocaleString('tr') && S.document.querySelector('[data-tur=skor]').getAttribute('aria-pressed') === 'true' && S.document.querySelector('[data-tur=duello]').getAttribute('aria-pressed') === 'false', 'skor sekmesi listeyi gösterir');
    ok(/× 0,1,.*× 10,.*× 5\. .*1,5 katına.*ilk 2 dakikası.*listesi ayrıdır/.test(S.$('topA').textContent) && S.$('topMe').textContent.includes('en iyi skorun: ' + en.p.toLocaleString('tr')), 'hesap ve cihazdaki en iyi skor yazar');
    await sekme(S, 'duello');ok(/Bağlantını açan/.test(S.$('topA').textContent) && S.document.querySelectorAll('#topL .tr').length === 10 && !/düello/.test(S.$('topL').textContent), 'düello sekmesi eskisi gibi');
    once = giden.length;ok(!S.__t.skorYaz({ ...en, vur: 5 }) && (await dur(60), !skorlar().length), 'düşük skor gönderilmez');
    const yeni = { duello: true, uzun: true, kazandi: true, vur: 440000, koru: 60, can: 40, sure: 375 };ag = false;S.__t.skorYaz(yeni);await dur(60);ok(S.__t.T.skorG === en.p && satir('Skorcu').puan === en.p, 'ağ yokken skor cihazda bekler');ag = true;
    const S2 = await ac(null, { eski: S });await dur(80);ok(satir('Skorcu').puan === S.__t.puan(yeni) && S2.__t.T.skorG === S.__t.puan(yeni), 'sonraki açılışta gider');
    await sekme(S2, 'skor');ok(S2.document.querySelector('#topL .tr.me').textContent === '1Skorcudüello' + S.__t.puan(yeni).toLocaleString('tr'), 'düelloda yapılan skor işaretli');
    cevap = () => new Response('{"hata":"skor"}', { status: 400 });once = giden.length;S2.__t.skorYaz({ ...yeni, vur: 449000 });await dur(60);cevap = null;const S3 = await ac(null, { eski: S2 });await dur(60);ok(skorlar().length === 1 && S3.hatalar.length === 0, 'geri çevrilen skor yeniden denenmez');
    S3.__t.skorYaz({ ...yeni, vur: 443000 });await dur(60);ok(satir('Skorcu').vur === 443000 && S3.__t.T.skor.vur === 449000, 'geri çevrilen skor, listedekini geçen sonraki skorun önünü kesmez');
    // Kısa düellonun skoru ayrı tutulur, ayrı listeye gider
    { const k1 = { duello: true, kazandi: true, vur: 18000, koru: 30, can: 16, sure: 170 }, t = S3.__t, asil = JSON.stringify([t.T.skor, t.T.skorG]);once = giden.length;ok(t.skorYaz(k1) === false && t.T.kisa.p === 43350 && JSON.stringify([t.T.skor, t.T.skorG]) === asil, 'kısa düellonun ilk skoru cihazda ayrı durur, rekor denmez');
      await dur(80);ok(skorlar().length === 1 && skorlar()[0].uzun === false && t.T.kisaG === 43350 && sor("SELECT s.puan FROM skor_kisa s JOIN oyuncu o ON o.kimlik = s.kimlik WHERE o.ad = 'Skorcu'").puan === 43350 && satir('Skorcu').vur === 443000, 'kısa listesine gider, normal listedeki skor durur');
      ok(t.skorYaz({ ...k1, vur: 19000 }), 'geçince rekor');await dur(80);await sekme(S3, 'kisa');
      ok(S3.document.querySelector('#topL .tr.me').textContent === '1Skorcu' + (45600).toLocaleString('tr') && /× 1,5,.*× 50,.*× 25\..*yalnızca kısa ve hızlı/.test(S3.$('topA').textContent) && S3.$('topMe').textContent.includes('en iyi skorun: ' + (45600).toLocaleString('tr')), 'Kısa düello sekmesi kendi listesini, hesabını ve en iyi skorunu gösterir');
      S3.$('langB').click();await dur(80);ok(!/[ğüşıöçİĞÜŞÖÇ]/.test(S3.$('topD').textContent.replace('Skorcu', '')), 'kısa sekmesi İngilizcede tamamen İngilizce');S3.$('langB').click();await dur(80);await sekme(S3, 'skor');ok(!S3.$('topL').textContent.includes((45600).toLocaleString('tr')), 'normal listeye karışmaz');
      // v1.0.402'den kalan kayıt: cihazdaki tek rekor kısa düellonunkiyse kendi yerine geçer
      const T0 = t.T, Tk = { ...T0, skor: { ...k1, p: 43350, kod: 'x' }, skorG: 43350, skorY: { ...k1, vur: 20000, p: t.puan({ ...k1, vur: 20000 }) } };delete Tk.kisa;delete Tk.kisaG;delete Tk.kisaY;S3.localStorage.setItem('dunkuben_sira', JSON.stringify(Tk));const T1 = t.T;
      ok(!T1.skor && !T1.skorG && !T1.skorY && T1.kisa.p === 43350 && T1.kisa.kod === 'x' && T1.kisaG === 43350 && T1.kisaY.vur === 20000, 'eski kısa rekor ve gönderilmeyi bekleyen skor kaybolmaz, kısa listenin olur');S3.localStorage.setItem('dunkuben_sira', JSON.stringify(T0));t.T; }
    { const Z = await ac();Z.__t.skorYaz(yeni);Z.__t.skorYaz({ duello: true, kazandi: true, vur: 21000, koru: 30, can: 16, sure: 170 });Z.document.querySelector('[data-ac=sira]').click();await sekme(Z, 'kisa');yazAd(Z, 'Ikiboy');Z.$('topJ').click();await dur(150);
      ok([...Z.document.querySelectorAll('#topL .tr.me')].some((r) => r.textContent.includes((50100).toLocaleString('tr'))) && sor("SELECT 1 FROM skor s JOIN oyuncu o ON o.kimlik = s.kimlik WHERE o.ad = 'Ikiboy'") && !Z.hatalar.length, 'iki boyda da skoru olan kısa sekmesinden katılınca iki skoru da gider, kendi satırını hemen görür');yaz("DELETE FROM oyuncu WHERE ad = 'Ikiboy'"); }
    // Sınırsız modun skoru: kendi kaydı, kendi adresi, kendi sekmesi
    { const Z = await ac(), t = Z.__t, mod = () => giden.slice(once).filter((x) => /\/sinirsiz$/.test(x.u)).map((x) => JSON.parse(x.o.body)), satirZ = () => sor("SELECT s.* FROM sinirsiz s JOIN oyuncu o ON o.kimlik = s.kimlik WHERE o.ad = 'Dalgaci'");once = giden.length;
      const oynaZ = (sn) => { t.D = t.snzD();t.start('civi');while (t.G.t < sn) { t.G.p.hp = t.G.p.max;if (t.mode === 'level') t.take(t.G.offer[0]);else t.step(1 / 60); }while (!t.G.over) { t.G.p.inv = 0;t.G.sh = false;t.hurt(1e6, 'Yürüyen'); } };
      oynaZ(40);await dur(60);const z = t.T.snz;ok(z.p === z.sure * 10 + z.kesilen && z.kesilen > 0 && !t.T.skor && !t.T.kisa && !mod().length, 'sınırsız modun skoru cihazda ayrı durur, listede olmayanınki gönderilmez');
      Z.$('toMenu').click();await dur();if (Z.$('ekB').hidden === false) Z.$('geriB').click();await dur(30);Z.document.querySelector('[data-ac=sira]').click();await sekme(Z, 'snz');yazAd(Z, 'Dalgaci');Z.$('topJ').click();await dur(150);
      ok(mod().length === 1 && Object.keys(mod()[0]).sort().join() === 'gizli,kesilen,sure' && satirZ().puan === z.p && satirZ().sure === z.sure && satirZ().kesilen === z.kesilen && !skorlar().length && !sor("SELECT 1 FROM skor s JOIN oyuncu o ON o.kimlik = s.kimlik WHERE o.ad = 'Dalgaci'"), 'katılınca yalnız süre ve yaratık sayısı gider, sunucu aynı puanı bulur, öbür listelere yazılmaz');
      const r = Z.document.querySelector('#topL .tr.me').textContent;ok(r.includes('Dalgaci') && r.includes(z.p.toLocaleString('tr')) && r.includes('0:' + String(z.sure).padStart(2, '0')) && r.includes(z.kesilen + ' yaratık') && !Z.document.querySelector('#topL [data-dl]'), 'sekmede puan, süre ve yaratık sayısı yazar: ' + r);
      Z.$('langB').click();await dur(80);ok(!/[ğüşıöçİĞÜŞÖÇ]/.test(Z.$('topD').textContent), 'sınırsız mod sekmesi İngilizcede tamamen İngilizce');Z.$('langB').click();await dur(80);
      ag = false;once = giden.length;t.skorYaz({ snz: 1, sure: 90, kesilen: 150 });await dur(60);ok(satirZ().puan === z.p, 'ağ yokken bekler');ag = true;const Z2 = await ac(null, { eski: Z });await dur(80);ok(satirZ().puan === 1050 && Z2.__t.T.snz.p === 1050, 'sonraki açılışta gider');
      Z2.document.querySelector('[data-ac=sira]').click();await sekme(Z2, 'snz');Z2.$('topX').click();Z2.$('topX').click();await dur(80);ok(!sor('SELECT 1 FROM sinirsiz') && Z2.__t.T.snz.p === 1050 && !Z.hatalar.length && !Z2.hatalar.length, 'listeden çıkınca silinir, cihazdaki rekorun durur');
      // Yalnızca düello için katılmış eski üye: bu sekme yalnız bu modun skorunu gönderir, öbür skor kendi listesi okunmadan gitmez
      const E = await ac();yazAd(E, 'Eskiuye');E.document.querySelector('[data-ac=sira]').click();await dur();yazAd(E, 'Eskiuye');E.$('topJ').click();await dur(150);
      { const T = E.__t.T;delete T.liste.s;T.skor = T.skorY = { ...yeni, p: S.__t.puan(yeni) };T.snz = T.snzY = { snz: 1, sure: 70, kesilen: 90, p: 790 };E.localStorage.setItem('dunkuben_sira', JSON.stringify(T)); }
      const E2 = await ac(null, { eski: E });once = giden.length;await dur(60);ok(!mod().length && !skorlar().length, 'eski üyenin skorları haberi olmadan gitmez');
      E2.document.querySelector('[data-ac=sira]').click();await sekme(E2, 'snz');await dur(80);ok(mod().length === 1 && !skorlar().length && !E2.__t.T.liste.s && E2.__t.T.skorY, 'Sınırsız mod sekmesi yalnız bu modun skorunu gönderir');
      await sekme(E2, 'skor');await dur(80);ok(skorlar().length === 1 && E2.__t.T.liste.s === 1, 'öbür skor kendi sekmesi açılınca gider');yaz("DELETE FROM oyuncu WHERE ad = 'Eskiuye'"); }
    // Daha önce yalnızca düello için katılmış kişi: skoru, skor listesini açıp okumadan gitmez
    { const t = S3.__t.T;delete t.liste.s;delete t.skorG;t.skor = t.skorY = { ...yeni, p: S.__t.puan(yeni) };S3.localStorage.setItem('dunkuben_sira', JSON.stringify(t));yaz('DELETE FROM skor');once = giden.length;
      const D = await ac(null, { eski: S3 });await dur(60);D.__t.skorYaz({ ...yeni, vur: 445000 });await sekme(D, 'duello');ok(!skorlar().length && !sor('SELECT 1 FROM skor'), 'eski üyenin skoru haberi olmadan listeye çıkmaz');
      await sekme(D, 'skor');ok(skorlar().length === 1 && D.document.querySelector('#topL .tr.me') && D.__t.T.liste.s === 1, 'skor listesini açınca gider ve görünür');
      ag = false;D.$('geriB').click();await dur();D.document.querySelector('[data-ac=sira]').click();await dur(80);await otur(D);ok(D.document.querySelectorAll('#topL .tr').length === 1 && D.$('topR') && JSON.parse(D.localStorage.getItem('dunkuben_liste')).ilk.length === 10, 'bağlantı yokken son açılan skor listesi durur, düello listesiyle karışmaz');ag = true;
      D.$('langB').click();await dur(80);ok(!/[ğüşıöçİĞÜŞÖÇ]/.test(D.$('topD').textContent.replace('Skorcu', '')) && /× 0\.1,/.test(D.$('topA').textContent) && /duel/.test(D.$('topL').textContent), 'skor sekmesi İngilizcede tamamen İngilizce');D.$('langB').click();
      D.$('topX').click();ok(/skorun silinir/.test(D.$('topX').textContent), 'çıkarken skorun da silineceği yazar');D.$('topX').click();await dur(80);
      ok(!sor('SELECT 1 FROM skor') && !D.__t.T.liste && !D.__t.T.skorG && D.__t.T.skor.p && !/Skorcu/.test(D.localStorage.getItem('dunkuben_skorlar')) && D.hatalar.length === 0, 'çıkınca skor listeden silinir, cihazdaki rekorun durur'); }
    console.log('Skor listesinden düello');
    { let n = giden.length;const gov = (yol) => giden.slice(n).filter((x) => x.u.endsWith(yol)).map((x) => JSON.parse(x.o.body)), gal = (ad) => sor('SELECT galibiyet AS n FROM oyuncu WHERE ad = ?', ad).n, kodu = (ad) => sor('SELECT b.kod FROM skor_build b JOIN skor s ON s.kimlik = b.kimlik AND s.puan = b.puan AND s.durum = 1 JOIN oyuncu o ON o.kimlik = b.kimlik WHERE o.ad = ?', ad)?.kod;
      const boy = (w, k = 0) => w.document.querySelector(`[data-boy="${k}"]`).click(), tus = (w) => [...w.document.querySelectorAll('#topL [data-dl]')], cizgi = (w, ad) => [...w.document.querySelectorAll('#topL .tr')].find((e) => e.querySelector('span').textContent === ad), kisalt = async (w, kazan) => { w.__t.D.kisa = 1;return oyna(w, kazan); };yaz('DELETE FROM skor');
      // Build'in sahibi: skor build'iyle gider, eski skorun satırında tuş yoktur
      const P = await ac(), pt = P.__t;await katil(P, 'Sahip');pt.S.rival = { w: 'sacma', b: { zehir: 2, buz: 1 }, gen: 2, hp: 3000 };pt.start('civi');pt.G.b = { zehir: 3, salgin: 1, buz: 2 };n = giden.length;
      { const G = pt.G;G.ist.vur.silah = 9e4;for (let i = 0; i < 40000 && !G.over; i++) { if (pt.mode === 'level') { pt.take(G.offer[0]);continue; }G.p.hp = G.p.max;if (G.boss) { G.p.inv = 0;G.sh = false;pt.hurt(1e6, 'Rakibin mermisi', 1); } else pt.step(1 / 60); }await dur(80);
        const g = gov('/skor')[0], m = /^d-0([0-3]{12,20})-3-([0-9a-z]+)$/.exec(g.kod);ok(m && pt.UK.every((k, i) => +(m[1][i] || 0) === (G.b[k] || 0)) && parseInt(m[2], 36) >= 2850 && parseInt(m[2], 36) <= 4050 && kodu('Sahip') === g.kod && pt.T.skor.kod === g.kod, 'run bitince skor, yapıldığı build ile gider: silah, güçler, bir sonraki nesil ve can; kaybedilen run da'); }
      yaz("INSERT INTO oyuncu (kimlik, ad, ad_durum, ad_red, katildi, galibiyet, son) VALUES ('d000000000000000', 'Eskisi', 0, 0, 1, 0, 0)");yaz("INSERT INTO skor (kimlik, durum, puan, duello, kazandi, vur, koru, can, sure, gun, zaman) VALUES ('d000000000000000', 1, 99000, 1, 1, 600000, 400, 400, 380, '2026-12-27', 1)");
      const Q = await ac(), qt = Q.__t;await sekme(Q, 'skor');
      ok(tus(Q).length === 1 && cizgi(Q, 'Sahip').lastElementChild === tus(Q)[0] && tus(Q)[0].getAttribute('aria-label') === 'Sahip: bu build ile düello yap' && !cizgi(Q, 'Eskisi').querySelector('button') && /Kılıçlara dokun.*Kılıç yoksa/.test(Q.$('topB').textContent) && !Q.$('topB').hidden, 'build\'i olan satırın sağında düello tuşu var, eski skorda yok ve nedeni yazar');
      Q.$('langB').click();await dur(80);ok(!/[ğüşıöçİĞÜŞÖÇ]/.test(Q.$('topD').textContent) && tus(Q)[0].getAttribute('aria-label') === 'Sahip: duel this build' && /swords/.test(Q.$('topB').textContent), 'tuş ve açıklaması İngilizcede İngilizce');Q.$('langB').click();await dur(80);
      await sekme(Q, 'duello');ok(!tus(Q).length && Q.$('topB').hidden, 'öbür listelerde tuş yok');await sekme(Q, 'skor');n = giden.length;tus(Q)[0].firstElementChild.dispatchEvent(new Q.Event('click', { bubbles: true }));await dur();ok(!Q.$('boy').hidden && !qt.D && /^Sahip/.test(Q.$('boyS').textContent), 'kılıçlara basınca düellonun boyu sorulur');boy(Q);await dur();
      { const zemin = /\.tr button\.tk\{[^}]*background:(#[0-9a-f]{6})/.exec(html)?.[1], ton = (r) => [1, 3, 5].reduce((n, i) => n + parseInt(r.slice(i, i + 2), 16), 0);ok(zemin && [...KILICLAR(html)].every((r) => Math.abs(ton(r) - ton(zemin)) > 60), 'iki kılıç da tuşun zemininde seçilir'); }
      const D = qt.D, sk = kodu('Sahip');ok(D && !D.kisa && !D.own && D.name === 'Sahip' && qt.enc({ ...D }).startsWith(sk) && D.liste === pt.T.liste.k && !Q.document.querySelector('[data-ek=silah]').hidden && !Object.keys(qt.S.foes).length && giden.length === n, 'tuş, o build\'le normal süreli düelloyu silah ekranında açar; kişi arkadaşlara karışmaz');
      ok(/Düello: Sahip, listedeki build'i/.test(Q.$('oynaR').textContent) && !/meydan okuyor|ilk kez yenersen/.test(Q.$('rival').textContent) && /Finalde yenilirsen Sahip/.test(Q.$('rival').textContent), 'rakip kartı build\'in listeden geldiğini yazar');
      const once2 = gal('Sahip');await kisalt(Q, true);await dur(60);ok(!giden.slice(n).length && /Sıralamaya katılırsan/.test(Q.$('eS').textContent) && Q.$('eSend').textContent === 'Arkadaşına meydan oku' && !Q.$('eSend').hidden, 'listede olmayan yenince hiçbir şey gitmez, katılırsa sayılacağı yazar, rövanş yerine meydan okuma çıkar');
      await kisalt(Q, false);await dur(60);ok(gov('/sonuc').length === 1 && gal('Sahip') === once2 + 1, 'listedeki build\'e yenilince sahibi bir galibiyet alır');
      Q.$('toMenu').click();await dur();ok(qt.D?.liste === pt.T.liste.k, 'bitişten sonra düello sürer');
      // Listedeki kişi yenince galibiyet kendisine yazılır, bir kez; skoru da listeye gider
      Q.$('geriB').click();await dur();await katil(Q, 'Yenen');await sekme(Q, 'skor');tus(Q).find((b) => /^Sahip/.test(b.getAttribute('aria-label'))).click();boy(Q);await dur();ok(/Onu ilk kez yenersen Düello galibiyeti listesinde bir galibiyet alırsın/.test(Q.$('rival').textContent), 'listedekine galibiyet alacağı önceden yazar');
      yaz('DELETE FROM skor WHERE kimlik = ?', qt.T.liste.k);n = giden.length;ag = false;await kisalt(Q, true);await dur(60);ok(qt.T.bekle.length === 1 && Object.keys(qt.T.bekle[0]).sort().join() === 'gizli,kimlik,kod' && qt.T.bekle[0].kod === sk && gal('Yenen') === 0, 'bağlantı yokken galibiyet cihazda bekler');
      await kisalt(Q, false);await dur(60);ok(qt.T.bekle.length === 2, 'aynı kişiye yenilmek bekleyen galibiyeti silmez');ag = true;const Q2 = await ac(null, { eski: Q });for (let i = 0; i < 100 && Q2.__t.T.bekle.length; i++) await dur();
      ok(gal('Yenen') === 1 && !Q2.__t.T.bekle.length && gal('Sahip') === once2 + 1, 'sonraki açılışta ikisi de gider: yenen bir galibiyet alır, sahibi aynı cihazdan ikinci kez almaz');
      await sekme(Q2, 'skor');tus(Q2).find((b) => /^Sahip/.test(b.getAttribute('aria-label'))).click();boy(Q2, 1);await dur();ok(Q2.__t.D.kisa === 1, 'kılıçla kısa düello da açılır');await kisalt(Q2, true);await dur(80);ok(gal('Yenen') === 1 && /Onu ilk kez yendiysen/.test(Q2.$('eS').textContent), 'aynı kişiyi yeniden yenmek ikinci galibiyeti yazmaz');
      // Arkadaş bağlantısı da aynı kurala uyar
      { pt.S.id = 'ab12cd';pt.S.name = 'Dost';const F = await ac(pt.enc({ w: 'dalga', b: { buz: 2 }, gen: 1, hp: 2600 }));F.document.querySelector('[data-ac=silah]')?.click();F.$('geriB').click();await dur();await katil(F, 'Dostu');F.__t.D || ok(false, 'bağlantı açık kalır');await kisalt(F, true);await dur(80);ok(gal('Dostu') === 1 && /rövanş gönder.*Onu ilk kez yendiysen/.test(F.$('eS').textContent) && F.$('eSend').textContent === 'Rövanş gönder', 'bağlantıyla gelen build\'i yenmek de sayılır, rövanş durur');ok(!F.hatalar.length, 'sayfa hatası yok ' + F.hatalar.join('; ')); }
      // Kendi satırın: kendi build'inle düello, yenilemede de öyle kalır
      n = giden.length;P.$('toMenu').click();await dur();P.$('geriB').click();await dur();await sekme(P, 'skor');const kendi = cizgi(P, 'Sahip').querySelector('button');ok(kendi.getAttribute('aria-label') === "Kendi build'inle düello", 'kendi satırında da tuş var');kendi.click();boy(P);await dur();ok(pt.D.own && !pt.D.mine && /kendi build'in/.test(P.$('oynaR').textContent) && !/galibiyet al/.test(P.$('rival').textContent), 'kendi build\'in kendine karşı düello sayılır');
      // Build saklanmadan önce yapılmış rekor: geçmişte ona uyan tek run varsa oyuncuya sorulur, kendiliğinden eklenmez
      { const eskit = (w, f) => { const T = w.__t.T, s = w.__t.S;delete T.skor.kod;delete T.skorY;f?.(s.hist, T.skor);w.localStorage.setItem('dunkuben_sira', JSON.stringify(T));w.localStorage.setItem('dunkuben1', JSON.stringify(s)); };
        eskit(P, (h, k) => h.push({ ...h.find((x) => !!x.win === !!k.kazandi && (x.t === k.sure || x.t === k.sure + 1)), snz: 5 }));/* aynı süren sınırsız mod run'ı adaydan sayılmaz */yaz('DELETE FROM skor_build');n = giden.length;const R = await ac(null, { eski: P });await sekme(R, 'skor');const E = R.$('topE');
        ok(!gov('/skor').length && !tus(R).length && !E.hidden && /^Rekorunu \d+:\d\d sonra biten Çivi run'ında mı yaptın\? Build'ini ekle$/.test(E.textContent), 'eski rekorun build\'i kendiliğinden eklenmez, oyuncuya sorulur');
        E.click();await dur(100);ok(gov('/skor').length === 1 && kodu('Sahip')?.split('-').slice(0, 3).join('-') === sk.split('-').slice(0, 3).join('-') && E.hidden && tus(R).length === 1, 'onaylayınca build eklenir ve tuş çıkar');
        n = giden.length;const R2 = await ac(null, { eski: R });await sekme(R2, 'skor');ok(!gov('/skor').length && R2.$('topE').hidden, 'tamamlanan build yeniden sorulmaz');
        const sorar = async (f) => { eskit(R2, f);const w = await ac(null, { eski: R2 });await sekme(w, 'skor');ok(!w.hatalar.length, 'sayfa hatası yok');return !w.$('topE').hidden; };
        ok(await sorar(() => {}) && await sorar((h) => h.push({ ...h[0], w: 'dalga', win: false, k: 'bırakıldı' })), 'bırakılan run rekor sayılmaz, sorunun önüne geçmez');
        ok(!await sorar((h) => h.push({ ...h[0], w: 'dalga', k: '' })) && !await sorar((h) => { h.length = 1;h[0].t += 5; }) && !await sorar((h, s) => { h[0].t = s.sure;h[0].win = !h[0].win; }), 'uyan run iki taneyse, süresi ya da sonucu tutmuyorsa sorulmaz'); }
      // Bozuk build tuş çıkarmaz; listeden çıkınca bekleyen galibiyet de silinir
      yaz("UPDATE skor_build SET kod = 'd-9<img>' WHERE 1");await sekme(Q2, 'duello');await sekme(Q2, 'skor').catch(() => {});ok(Q2.document.querySelectorAll('#topL .tr').length >= 2 && !tus(Q2).length && /önce yapıldı\. Yeni skorların/.test(Q2.$('topB').textContent), 'okunamayan build\'de tuş çıkmaz, liste kırılmaz; hiç tuş yokken nedeni yazar');
      ok(![P, Q, Q2].some((w) => w.hatalar.length), 'listeden düelloda sayfa hatası yok ' + [P, Q, Q2].flatMap((w) => w.hatalar).join('; '));yaz("DELETE FROM oyuncu WHERE ad IN ('Sahip', 'Yenen', 'Eskisi', 'Dostu')"); }
    console.log('Oyunda günün gölgesi');
    { const gercek = Date.now, an = (s) => { const f = Date.parse(s) - gercek();Date.now = () => gercek() + f; };an('2027-03-10T09:00:00Z');
     try { const gunler = (n) => giden.slice(n).filter((x) => /\/gunluk$/.test(x.u)).map((x) => JSON.parse(x.o.body)), gunun = (n) => giden.slice(n).filter((x) => /\/gunun/.test(x.u)).length;
      const P = await ac(), t = P.__t, bas = (q) => P.document.querySelector(q).click();let n = giden.length;
      bas('[data-ac=gunluk]');await dur(80);ok(gunun(n) === 1 && giden.length === n + 1, 'günlük ekran açılınca liste bir kez istenir');
      P.$('langB').click();P.$('langB').click();await dur(80);ok(giden.length === n + 1, 'dil değişince yeniden istenmez');
      bas('#gunD');ok(t.D.gun === t.bugun && !P.document.querySelector('[data-ek=silah]').hidden, 'Dövüş, günün gölgesiyle silah ekranını açar');
      n = giden.length;await oyna(P, true);const b1 = t.gunler()[t.bugun];ok(b1[0] === 1 && b1[1] === 1 && b1[2] > 0 && !gunler(n).length && giden.length === n, 'listede olmayanın günü takvime yazılır, hiçbir yere gitmez');
      P.$('eSend').click();await dur(80);ok(!P.document.querySelector('[data-ek=gunluk]').hidden, 'bitişte Takvime bak günlük ekranı açar');
      P.$('gunL').click();await dur(80);ok(!P.document.querySelector('[data-ek=sira]').hidden && P.document.querySelector('[data-tur=gunluk]').getAttribute('aria-pressed') === 'true' && /Bugünkü en iyi skorun/.test(P.$('topMe').textContent), 'günün sıralaması kendi sekmesinde açılır');
      ok(/Kısa düello listesindeki gibi/.test(P.$('topA').textContent), 'kısa ve hızlı günün listesi, skorun nasıl hesaplandığını doğru yazar');
      n = giden.length;yazAd(P, 'Gunluk');P.$('topJ').click();await dur(120);
      ok(gunler(n).length === 1 && Object.keys(gunler(n)[0]).sort().join() === 'can,gizli,hangi,koru,sure,uzun,vur' && sor("SELECT g.puan FROM gunluk g JOIN oyuncu o ON o.kimlik = g.kimlik WHERE o.ad = 'Gunluk'").puan === b1[2], 'katılınca bugünkü en iyi sonuç gider, sunucu aynı puanı bulur');
      ok(P.document.querySelector('#topL .tr.me')?.textContent === '1Gunluk' + b1[2].toLocaleString('tr'), 'günün listesinde kendi satırın');
      n = giden.length;t.gunBitti(t.bugun, true, { duello: true, kazandi: true, vur: 1000, koru: 1, can: 1, sure: 160 });t.gunBitti(t.bugun, false, {});await dur(80);ok(giden.length === n && t.gunler()[t.bugun][0] === 1 && t.gunler()[t.bugun][1] === 3, 'daha düşük galibiyet ve yenilgi gönderilmez, kazanılan gün kazanılmış kalır');
      ag = false;t.gunBitti(t.bugun, true, { duello: true, kazandi: true, vur: 58000, koru: 120, can: 80, sure: 175 });await dur(80);ag = true;const P2 = await ac(null, { eski: P });await dur(100);
      ok(sor("SELECT g.vur FROM gunluk g JOIN oyuncu o ON o.kimlik = g.kimlik WHERE o.ad = 'Gunluk'").vur === 58000, 'bağlantı yokken kazanılan, sonraki açılışta gider');
      n = giden.length;const P3 = await ac(null, { eski: P2 });await dur(80);ok(!gunler(n).length, 'giden sonuç yeniden gönderilmez');
      // Günlük liste gelmeden önce katılmış kişi: metni görmeden sonucu herkese açılmaz
      { const T = P3.__t.T;delete T.liste.d;for (const g in T.gunY) delete T.gunY[g].ok;P3.localStorage.setItem('dunkuben_sira', JSON.stringify(T));yaz('DELETE FROM gunluk');n = giden.length;const E = await ac(null, { eski: P3 });await dur(80);E.document.querySelector('[data-ac=gunluk]').click();await dur(80);ok(!gunler(n).length, 'eski üyenin günlük sonucu haberi olmadan gitmez');
        E.$('geriB').click();await dur();await sekme(E, 'duello');yazAd(E, 'Gunluk2');E.$('topJ').click();await dur(100);ok(E.__t.T.liste.ad === 'Gunluk2' && !gunler(n).length, 'eski üye yalnızca adını değiştirince de gitmez');E.$('geriB').click();await dur();E.document.querySelector('[data-ac=gunluk]').click();await dur(80);
        E.$('gunL').click();await dur(150);ok(gunler(n).length === 1 && E.document.querySelector('#topL .tr.me') && /günün gölgesi sonuçların/.test(E.$('topOk').textContent), 'günün listesini açınca gider');
        E.$('langB').click();await dur(80);ok(!/[ğüşıöçİĞÜŞÖÇ]/.test(E.$('topD').textContent) && /starts over every day/.test(E.$('topA').textContent), 'günlük sekme İngilizcede tamamen İngilizce');E.$('langB').click();await dur(80);
        E.$('topX').click();E.$('topX').click();await dur(100);ok(!sor('SELECT 1 FROM gunluk') && !/Gunluk/.test(E.localStorage.getItem('dunkuben_gunun')) && E.__t.gunler()[E.__t.bugun][0] === 1 && !E.hatalar.length, 'çıkınca günlük sonuçlar silinir, takvim cihazda durur'); }
      // İncelenen sonuç, sonraki daha düşük galibiyetin önünü kesmez
      { const R = await ac(), v = { duello: true, kazandi: true, vur: 18000, koru: 30, can: 16, sure: 170 }, satirR = () => sor("SELECT g.puan FROM gunluk g JOIN oyuncu o ON o.kimlik = g.kimlik WHERE o.ad = 'Bakilan' AND g.durum = 1")?.puan;await katil(R, 'Bakilan');
        R.__t.gunBitti(R.__t.bugun, true, { ...v, vur: 100000 });await dur(80);ok(satirR() === undefined, 'görülmemiş kadar yüksek sonuç listeye çıkmaz');R.__t.gunBitti(R.__t.bugun, true, v);await dur(80);ok(satirR() === 43350, 'sonraki olağan galibiyet listeye çıkar');
        n = giden.length;R.__t.gunBitti(R.__t.bugun, true, { ...v, vur: 17000 });await dur(80);ok(!gunler(n).length, 'listedekinden düşük olan gönderilmez');yaz("DELETE FROM oyuncu WHERE ad = 'Bakilan'"); }
      // Liste geç gelince düğmeler yeniden kurulmaz; gün değişince dünün listesi bugün diye durmaz
      { const L1 = await ac();yaz("INSERT INTO oyuncu (kimlik, ad, ad_durum, ad_red, katildi, galibiyet, son) VALUES ('c000000000000000', 'Birinci', 0, 0, 1, 0, 0)");yaz("INSERT INTO gunluk (gun, kimlik, durum, puan, vur, koru, can, sure, zaman) VALUES (?, 'c000000000000000', 1, 43350, 18000, 30, 16, 170, 1)", L1.__t.bugun);
        L1.document.querySelector('[data-ac=gunluk]').click();const dugme = L1.$('gunD');await dur(80);ok(L1.$('gunD') === dugme && /birinci: Birinci, 43\.350/.test(L1.$('gunK').textContent) && !L1.$('gunK').hidden, 'birinci, düğmelere dokunmadan eklenir');
        L1.$('gunL').click();await dur(80);ok(/Birinci/.test(L1.$('topL').textContent), 'günün birincisi listede');const g = L1.Date.now;L1.Date.now = () => g() + 864e5;ag = false;L1.$('langB').click();L1.$('langB').click();ok(!/Birinci/.test(L1.$('topL').textContent), 'gün değişince dünün listesi gösterilmez');ag = true;n = giden.length;L1.document.dispatchEvent(new L1.Event('visibilitychange'));L1.$('topT').querySelector('[data-tur=skor]').click();L1.$('topT').querySelector('[data-tur=gunluk]').click();await dur(150);ok(/Birinci/.test(L1.$('topL').textContent) && giden.length - n < 8, 'saat sunucudan düzelince liste gelir, istekler durur');yaz("DELETE FROM oyuncu WHERE ad = 'Birinci'"); }
      // Cihaz saati bir hafta ileride: gün sunucununkine döner
      { const X = await ac(), g = X.Date.now;X.Date.now = () => g() + 7 * 864e5;const yanlis = X.__t.bugun;X.__t.gunlerYaz((v) => { v[yanlis] = [1, 1, 5]; });X.document.querySelector('[data-ac=gunluk]').click();await dur(100);
        ok(X.__t.bugun === X.__t.gunAdi(Date.now()) && X.__t.bugun !== yanlis && !X.__t.gunler()[yanlis] && X.document.querySelectorAll('#gunT [aria-current]').length === 1, 'cihaz saati yanlışsa gün sunucuya göre düzelir, gelmemiş güne yazılan düşer'); }
      ag = false;const O2 = await ac();O2.document.querySelector('[data-ac=gunluk]').click();await dur(80);ok(O2.$('gunD') && O2.document.querySelectorAll('#gunT [data-g]').length >= 1 && !O2.hatalar.length, 'bağlantı yokken takvim ve dövüş açık');ag = true;
      // 29 Aralık'tan 30 Aralık'a geçiş: gece yarısından önce başlayan dövüş kısa biter ve kendi gününe gider; eski sürümle kazanılmış uzun gün yeni galibiyetin önünü kesmez
      { yaz('DELETE FROM gunluk');an('2026-12-29T20:59:00Z');const Z = await ac(), t = Z.__t, satirZ = () => sor("SELECT g.puan, g.sure FROM gunluk g JOIN oyuncu o ON o.kimlik = g.kimlik WHERE o.ad = 'Gece' AND g.gun = ?", t.bugun);await katil(Z, 'Gece');
        Z.document.querySelector('[data-ac=gunluk]').click();await dur(60);ok(!/6 dakika/.test(Z.$('gunB').textContent), '29 Aralık\'ın gölgesinde süre yazısı yok');Z.$('gunD').click();ok(/^2 dakika/.test(Z.$('intro').textContent), '29 Aralık\'ın gölgesi 2 dakikalıktır');
        n = giden.length;t.start('civi');ok(t.G.kisa && t.G.run === 120, 'dövüş kısa başlar');an('2026-12-29T21:05:00Z');const G = t.G;G.t = 119;while (!G.boss) t.step(1 / 60);G.boss.alt = 0;t.hit(G.boss, 1e7, 'zehir');await dur(100);
        ok(G.win && t.gunler()['2026-12-29'][0] === 1 && !t.gunler()['2026-12-30'] && gunler(n).length === 1 && gunler(n)[0].hangi === '2026-12-29' && !('uzun' in gunler(n)[0]) && sor("SELECT count(*) AS n FROM gunluk WHERE gun = '2026-12-29' AND durum = 1").n === 1, 'gece yarısını geçen kısa dövüş 29 Aralık\'a yazılır ve sayılır');
        Z.document.querySelector('[data-ac=gunluk]') && Z.$('eSend').click();await dur(80);ok(t.bugun === '2026-12-30' && /6 dakika/.test(Z.$('gunB').textContent), 'yeni günde sürenin 6 dakika olduğu yazar');Z.$('gunD').click();ok(/5 buçuk/.test(Z.$('intro').textContent), '30 Aralık\'ın gölgesi normal sürelidir');
        const T = t.T;T.gunY['2026-12-30'] = { vur: 20000, koru: 30, can: 16, sure: 170, p: 47850 };t.gunlerYaz((v) => { v['2026-12-30'] = [1, 1, 47850]; });Z.localStorage.setItem('dunkuben_sira', JSON.stringify(T));
        const Y = await ac(null, { eski: Z });await dur(100);Y.document.querySelector('[data-ac=gunluk]').click();await dur(40);const eskiSoz = () => /eski sürümünden, listede görünmez/.test(Y.$('gunB').textContent);ok(eskiSoz(), 'eski sürümün kısa galibiyetinin listede görünmediği yazar');ok(!satirZ() && Y.__t.T.gunY['2026-12-30'].ok, 'eski sürümün kısa sonucu listeye girmez, bir daha da gönderilmez');
        Y.__t.gunBitti('2026-12-30', true, { duello: true, uzun: true, kazandi: true, vur: 270000, koru: 150, can: 80, sure: 372 });await dur(80);Y.document.querySelector('[data-ac=gunluk]').click();await dur(40);ok(satirZ()?.puan === 43350 && Y.__t.gunler()['2026-12-30'].join() === '1,2,43350' && !eskiSoz() && !Y.hatalar.length && !Z.hatalar.length, 'güncelleyip yenen, eski skoru daha yüksek olsa da listeye girer '+Z.hatalar.join(';'));yaz("DELETE FROM oyuncu WHERE ad = 'Gece'"); }
      // 1 Ocak'tan 2 Ocak'a geçiş: gece yarısından önce başlayan dövüş uzun biter ve 1 Ocak'a gider; yeni gün kısa oynanır; güncellemeyenin uzun galibiyeti listeye girmez, güncelleyince yenisinin önünü kesmez
      { yaz('DELETE FROM gunluk');an('2027-01-01T20:59:00Z');const Z = await ac(), t = Z.__t, satirZ = (g) => sor("SELECT g.puan, g.sure, g.vur FROM gunluk g JOIN oyuncu o ON o.kimlik = g.kimlik WHERE o.ad = 'Gece' AND g.gun = ?", g);await katil(Z, 'Gece');
        Z.document.querySelector('[data-ac=gunluk]').click();await dur(60);ok(/6 dakika/.test(Z.$('gunB').textContent), '1 Ocak\'ın gölgesi normal sürelidir');Z.$('gunL').click();await dur(80);ok(/Run ve uzun düello listesindeki gibi/.test(Z.$('topA').textContent), 'uzun günün listesi normal skor katsayısını yazar');Z.$('geriB').click();await dur();Z.document.querySelector('[data-ac=gunluk]').click();await dur(60);Z.$('gunD').click();
        n = giden.length;t.start('civi');ok(!t.G.kisa && t.G.run === 330, 'dövüş uzun başlar');an('2027-01-01T21:05:00Z');const G = t.G;G.t = 329;while (!G.boss) { G.p.inv = 9;t.step(1 / 60); }G.boss.alt = 0;t.hit(G.boss, 1e5, 'zehir');await dur(100);
        ok(G.win && gunler(n).length === 1 && gunler(n)[0].hangi === '2027-01-01' && gunler(n)[0].uzun === true && satirZ('2027-01-01') && !t.gunler()['2027-01-02'], 'gece yarısını geçen uzun dövüş 1 Ocak\'a yazılır ve sayılır');
        Z.$('eSend').click();await dur(80);ok(t.bugun === '2027-01-02' && /yaklaşık 3 dakika/.test(Z.$('gunB').textContent), 'yeni günde kısa ve hızlı olduğu yazar');
        // v1.0.403 o günü uzun oynar: cihazda uzun: true durur, sunucu geri çevirir
        const T = t.T;T.gunY['2027-01-02'] = { vur: 580000, koru: 600, can: 400, sure: 375, uzun: true, p: 99000 };t.gunlerYaz((v) => { v['2027-01-02'] = [1, 1, 99000]; });Z.localStorage.setItem('dunkuben_sira', JSON.stringify(T));
        n = giden.length;const Y = await ac(null, { eski: Z });await dur(100);Y.document.querySelector('[data-ac=gunluk]').click();await dur(40);const eskiSoz = () => /eski sürümünden, listede görünmez/.test(Y.$('gunB').textContent);
        ok(eskiSoz() && !satirZ('2027-01-02') && gunler(n).length === 1 && Y.__t.T.gunY['2027-01-02'].ok && Y.__t.gunler()['2027-01-02'][0] === 1, 'güncellemeden uzun kazanılan gün listeye girmez, takvimde kazanılmış kalır ve nedeni yazar');
        n = giden.length;Y.$('gunD').click();const F = await oyna(Y, true);await dur(100);ok(F.win && F.kisa && F.xm === 8 && gunler(n).length === 1 && gunler(n)[0].uzun === false && satirZ('2027-01-02')?.puan === Y.__t.gunler()['2027-01-02'][2], 'güncelleyip kısa dövüşü yenen listeye girer, sunucu aynı puanı bulur');
        Y.document.querySelector('[data-ac=gunluk]').click();await dur(40);ok(!eskiSoz() && !Y.hatalar.length && !Z.hatalar.length, 'uyarı kalkar, sayfa hatası yok ' + [...Z.hatalar, ...Y.hatalar].join(';'));yaz("DELETE FROM oyuncu WHERE ad = 'Gece'"); }
      ok(!P.hatalar.length && !P2.hatalar.length && !P3.hatalar.length, 'günlük akışta sayfa hatası yok ' + P.hatalar.join('; '));
     } finally { Date.now = gercek; } }
    // Bitiş ekranından listeye katılma: aynı onay, aynı kapı, aynı süzgeç
    { const J = await ac(null, {}), jt = J.__t, lb = () => J.$('eLB'), yolla = async (ad) => { J.$('eLN').value = ad;J.$('eLN').dispatchEvent(new J.Event('input'));J.$('eL').dispatchEvent(new J.Event('submit', { bubbles: true, cancelable: true }));await olana(() => !J.$('eLJ').disabled);await dur(60); };
      const say = (ad) => sor('SELECT COUNT(*) n FROM oyuncu WHERE ad = ?', ad)?.n || 0;let n = giden.length;jt.S.name = jt.S.yab = 'Bitisci';J.localStorage.setItem('dunkuben_sira', '{"oto":1}');
      jt.start('civi');jt.G.dmg.silah = 5e3;jt.G.ist.vur.silah = 5e3;jt.G.p.inv = 0;jt.hurt(1e6, 'Yürüyen');await dur(1200);ok(lb() && !lb().hidden && giden.length === n, 'listede olmayana düğme çıkar, sunucuya bir şey gitmez');
      lb().click();await dur(60);ok(J.$('eLN').value === 'Bitisci' && giden.length === n && !say('Bitisci'), 'form açılınca ad hazır, yine bir şey gitmez');
      await yolla('orospu');ok(!jt.T.liste?.k && !say('orospu') && J.$('eLM').textContent.length > 5 && !J.$('eL').hidden, 'uygunsuz ad burada da geri çevrilir: ' + J.$('eLM').textContent);
      ag = false;await yolla('Bitisci');ok(!jt.T.liste?.k && J.$('eLM').textContent.length > 5 && !J.$('eL').hidden, 'bağlantı yokken söyler, form kalır: ' + J.$('eLM').textContent);ag = true;
      await yolla('Bitisci');ok(jt.T.liste?.ad === 'Bitisci' && say('Bitisci') === 1 && J.$('eL').hidden && lb().hidden && /^Listedesin/.test(J.$('eLM').textContent), 'katılınca listede, düğme ve form gider: ' + J.$('eLM').textContent);
      await olana(() => satir('Bitisci'));ok(satir('Bitisci')?.puan === jt.T.skor.p, 'az önceki skor listeye kendiliğinden gider');
      J.$('toMenu').click();await dur();jt.start('civi');jt.G.dmg.silah = 5e3;jt.G.ist.vur.silah = 5e3;jt.G.p.inv = 0;jt.hurt(1e6, 'Yürüyen');await dur(1200);ok(!lb() || lb().hidden, 'sonraki run\'da düğme çıkmaz');
      const J2 = await ac(null, { kayitYok: true });J2.__t.start('civi');J2.__t.G.ist.vur.silah = 5e3;J2.__t.G.p.inv = 0;J2.__t.hurt(1e6, 'Yürüyen');await dur(1200);n = giden.length;J2.$('eLB').click();J2.$('eLN').value = 'Kayitsiz2';J2.$('eL').dispatchEvent(new J2.Event('submit', { bubbles: true, cancelable: true }));await olana(() => J2.$('eLM').textContent);ok(/kayıt tutmuyor/.test(J2.$('eLM').textContent) && giden.length === n && !J2.$('eL').hidden, 'kayıt tutmayan tarayıcıda katılamadığını söyler: ' + J2.$('eLM').textContent);
      ok(!J.hatalar.length && !J2.hatalar.length, 'bitişten katılmada sayfa hatası yok ' + [J, J2].flatMap((w) => w.hatalar).join('; ')); }
    // Yabancı'ya adını söyleyen kendiliğinden katılır
    { const say = (ad) => sor('SELECT COUNT(*) n FROM oyuncu WHERE ad = ?', ad)?.n || 0, lb = (w) => !!w.$('eLB') && !w.$('eLB').hidden, L = (w) => w.$('eLM').textContent, kat = (i) => giden.slice(i).filter((x) => x.u.endsWith('/katil')).length, T = (w) => JSON.parse(w.localStorage.getItem('dunkuben_sira'));
      const olur = async (w, ms = 250) => { if (w.__t.mode === 'end') { w.$('toMenu').click();await dur(); }const t = w.__t;t.start('civi');t.G.dmg.silah = 5e3;t.G.ist.vur.silah = 5e3;t.G.p.inv = 0;t.hurt(1e6, 'Yürüyen');const hemen = lb(w);await dur(ms);return hemen; };
      const yeni = async (S, ek = {}) => { const w = await ac(null, ek);Object.assign(w.__t.S, S);return w; };let n = giden.length;
      const A = await yeni({ name: 'Sahneden', yab: 'Sahneden' });ok(!(await olur(A)) && !lb(A) && A.$('eL').hidden && say('Sahneden') === 1 && /^Listedesin/.test(L(A)), 'adını söyleyen run bitince düğmesiz listede: ' + L(A));
      await olana(() => satir('Sahneden'));ok(satir('Sahneden')?.puan === A.__t.T.skor.p && !T(A).liste.d && kat(n) === 1, 'skoru da gider, günün gölgesi sonuçları kendi listesi açılana dek bekler');
      n = giden.length;await olur(A);ok(!lb(A) && !L(A) && !kat(n), 'sonraki run\'da yeniden katılmaz');
      A.$('toMenu').click();await dur();A.document.querySelector('[data-ac=sira]').click();await dur(80);await otur(A);A.$('topX').click();A.$('topX').click();await dur(100);ok(!T(A).liste && !say('Sahneden'), 'listeden çıkar');A.$('geriB').click();await dur();
      n = giden.length;await olur(A);ok(lb(A) && !kat(n) && !say('Sahneden'), 'çıkan kendiliğinden geri katılmaz, düğmesi durur');const A2 = await ac(null, { eski: A });n = giden.length;await olur(A2);ok(lb(A2) && !kat(n), 'uygulama yeniden açılınca da katılmaz');
      const B = await yeni({ name: 'Gercek Ad', yab: 1 });n = giden.length;await olur(B);ok(lb(B) && !kat(n) && !say('Gercek Ad'), 'Düello ekranında yazılan ad kendiliğinden girmez, düğme çıkar');
      const C = await yeni({ name: 'Baska', yab: 'Sahneden' });n = giden.length;await olur(C);ok(lb(C) && !kat(n), 'adını sonradan Düello ekranında değiştiren de girmez');
      const D = await yeni({ name: '', yab: 1 });n = giden.length;await olur(D);ok(lb(D) && !kat(n), 'Geç diyen düğmeyi görür');
      const E = await yeni({ name: 'orospu', yab: 'orospu' });n = giden.length;await olur(E);ok(lb(E) && /başka bir ad/.test(L(E)) && !say('orospu') && T(E).oto === 1, 'uygunsuz ad geri çevrilir, düğme kalır: ' + L(E));n = giden.length;await olur(E);ok(lb(E) && !L(E) && !kat(n), 'geri çevrilen ad yeniden gönderilmez');
      const F = await yeni({ name: 'Kopuk', yab: 'Kopuk' });ag = false;await olur(F);ok(lb(F) && !L(F) && !T(F).oto && !say('Kopuk'), 'bağlantı yokken sessizce düğmeye döner');ag = true;await olur(F);ok(!lb(F) && say('Kopuk') === 1 && /^Listedesin/.test(L(F)), 'bağlantı gelince sonraki run\'ın sonunda girer');
      const H = await yeni({ name: 'Birakan', yab: 'Birakan' });n = giden.length;H.__t.start('civi');H.__t.G.quit = true;H.__t.finish(false);await dur(150);ok(!kat(n) && !lb(H), 'bırakılan run kimseyi listeye sokmaz');
      const K = await yeni({ name: 'Kayitsiz', yab: 'Kayitsiz' }, { kayitYok: true });n = giden.length;await olur(K);ok(lb(K) && !kat(n), 'kayıt tutmayan tarayıcıda girmez');
      const M = await yeni({ name: 'Denek', yab: 'Denek' });M.$('surum').setAttribute('data-deneme', '');n = giden.length;await olur(M);ok(lb(M) && !kat(n), 'deneme paketi herkese açık listeye ad yazmaz');
      const hep = [A, A2, B, C, D, E, F, H, K, M];ok(hep.every((w) => !w.hatalar.length), 'kendiliğinden katılmada sayfa hatası yok ' + hep.flatMap((w) => w.hatalar).join('; '));yaz("DELETE FROM oyuncu WHERE ad = 'Kopuk'"); }
    // Oyuncunun görüşü
    { const hep = () => DB.ham.prepare('SELECT metin, surum FROM gorus ORDER BY no').all().map((o) => o.metin + o.surum).join('|'), kayit = (w) => JSON.parse(w.localStorage.getItem('dunkuben_gorus')), ac1 = (w) => { if (w.$('ekB').hidden === false) w.$('geriB').click();w.$('gorB').click(); };
      const yazi = (w, m) => { w.$('gorT').value = m;w.$('gorT').dispatchEvent(new w.Event('input')); }, m = (w) => w.$('gorM').textContent, bitti = (w) => olana(() => w.$('gorG').textContent !== 'Gönderiliyor…');
      const V = await ac(null, { sayfa: html.replace('<small id="surum"></small>', '<small id="surum">v1.0.999</small>') });ok(!V.$('hosN').hidden && !V.document.querySelector('.ana').hidden && !kayit(V), 'ilk açılışta karşılama ana ekranda durur, oyunu kapatmaz');
      let n = giden.length;V.$('hosB').click();await dur(60);ok(!V.document.querySelector('[data-ek=gorus]').hidden && V.$('ekT').textContent === 'Görüşünü yaz' && V.$('gorG').disabled && giden.length === n, 'karşılamaya dokununca görüş ekranı açılır, boş yazı gönderilmez');
      yazi(V, '  Silahlar <b>çok</b> iyi\nama ');ok(!V.$('gorG').disabled && kayit(V).yazi === '  Silahlar <b>çok</b> iyi\nama ', 'yazarken taslak saklanır');
      V.$('gorG').click();V.$('gorG').click();ok(V.$('gorG').disabled && V.$('gorG').textContent === 'Gönderiliyor…', 'gönderirken düğme kapanır');await bitti(V);
      const g = giden.slice(n).filter((x) => /gorus/.test(x.u));ok(hep() === 'Silahlar <b>çok</b> iyi\namav1.0.999' && g.length === 1 && Object.keys(JSON.parse(g[0].o.body)).join() === 'kod,metin,surum' && /ulaştı/.test(m(V)) && !V.$('gorT').value && !kayit(V).bekle.length, 'yazı, sürüm ve yazının kodu gider, başka bir şey gitmez');
      V.$('geriB').click();ok(V.$('hosN').hidden, 'görüş ekranı açılınca karşılama kapanır');V.document.querySelector('[data-ac=ayar]').click();V.$('resetB').click();V.$('resetB').click();ac1(V);yazi(V, 'yarım');
      const V2 = await ac(null, { eski: V });ok(V2.$('hosN').hidden, 'karşılama bir daha çıkmaz');ac1(V2);ok(V2.$('gorT').value === 'yarım' && !m(V2), 'yarım kalan yazı sonraki açılışta kutuda, eski ileti yok');
      ag = false;yazi(V2, 'çevrimdışı');V2.$('gorG').click();await bitti(V2);ok(/sonra kendiliğinden/.test(m(V2)) && !V2.$('gorT').value && kayit(V2).bekle.length === 1, 'bağlantı yokken yazı cihazda bekler');yazi(V2, 'ikinci');V2.$('gorG').click();await bitti(V2);ok(kayit(V2).bekle.length === 2, 'arkasından yazılan da bekler');
      const V3 = await ac(null, { eski: V2 });ag = true;V3.dispatchEvent(new V3.Event('online'));await olana(() => !kayit(V3).bekle.length);ok(hep().endsWith('|çevrimdışı|ikinci') && !kayit(V3).bekle.length, 'bağlantı gelince sırayla gider');
      ag = false;yazi(V3, 'bekleyen');V3.$('gorG').click();await bitti(V3);yazi(V3, 'yeni');ag = true;V3.dispatchEvent(new V3.Event('online'));V3.$('gorG').click();ok(!V3.$('gorT').value && kayit(V3).bekle.length === 2, 'bekleyen giderken yazılan yenisi de kuyruğa girer');await olana(() => !kayit(V3).bekle.length);await bitti(V3);ok(hep().endsWith('|bekleyen|yeni') && /ulaştı/.test(m(V3)), 'ikisi de gider');
      ag = false;yazi(V3, 'eski');V3.$('gorG').click();await bitti(V3);yazi(V3, 'daha göndermedim');ag = true;V3.dispatchEvent(new V3.Event('online'));await olana(() => !kayit(V3).bekle.length);await dur(60);ok(!m(V3) && V3.$('gorT').value === 'daha göndermedim' && !V3.$('gorG').disabled, 'eski yazı gidince kutudaki yeni yazı gitmiş gibi görünmez');
      const V4 = await ac(null, { eski: V2 });await olana(() => !kayit(V4).bekle.length);ok(hep().split('|').length === 6, 'sonraki açılışta yeniden denenen aynı yazı ikinci kez yazılmaz');
      for (const s of [404, 429, 503]) { cevap = () => new Response('{"hata":"x"}', { status: s });ac1(V4);yazi(V4, 's' + s);V4.$('gorG').click();await bitti(V4); }ok(kayit(V4).bekle.length === 3 && /sonra kendiliğinden/.test(m(V4)), 'sunucu eskiyse, doluysa ya da bozuksa yazı bekler');
      cevap = () => new Response('{"hata":"istek"}', { status: 400 });yazi(V4, 'taslak');ac1(V4);await olana(() => /alınamadı/.test(m(V4)));ok(!kayit(V4).bekle.length && /taslak/.test(V4.$('gorT').value) && ['s404', 's429', 's503'].every((x) => V4.$('gorT').value.includes(x)) && kayit(V4).yazi === V4.$('gorT').value && /alınamadı/.test(m(V4)), 'geri çevrilen yazı kutuya döner, hiçbir şey kaybolmaz');cevap = null;
      const V5 = await ac(null, { kayitYok: true });V5.$('hosX').click();ok(V5.$('hosN').hidden && V5.document.querySelector('[data-ek=gorus]').hidden, 'çarpı karşılamayı kapatır, başka ekran açmaz');ac1(V5);ag = false;yazi(V5, 'kayıtsız');V5.$('gorG').click();await bitti(V5);ok(V5.$('gorT').value === 'kayıtsız' && /yeniden dene/.test(m(V5)), 'kayıt tutmayan tarayıcıda gidemeyen yazı kutuda kalır');ag = true;V5.$('gorG').click();await bitti(V5);ok(hep().endsWith('|kayıtsız') && !V5.$('gorT').value, 'yeniden deneyince gider');
      const V6 = await ac(null, { dil: 'en-US' });ok(/^Welcome! Your feedback/.test(V6.$('hosB').textContent) && V6.$('gorB').textContent === 'Ideas', 'İngilizce karşılama');V6.$('hosB').click();yazi(V6, 'x'.repeat(1900));ok(!V6.$('gorS').hidden && V6.$('gorS').textContent === '1900 / 2000' && V6.$('gorG').textContent === 'Send', 'sınıra yaklaşınca sayaç çıkar');
      ok([V, V2, V3, V4, V5, V6].every((w) => !w.hatalar.length), 'görüşte sayfa hatası yok ' + [V, V2, V3, V4, V5, V6].flatMap((w) => w.hatalar).join('; ')); }
    // Oyuncu sayacı: yalnızca sürüm yazısı basılmış (yayınlanan) sayfa sayar
    { const yayin = html.replace('<small id="surum"></small>', '<small id="surum">v1.0.999</small>'), oyn = (i = 0) => giden.slice(i).filter((x) => /oynandi/.test(x.u)), sat = () => DB.ham.prepare('SELECT run FROM oynama ORDER BY run').all().map((o) => o.run).join(), kayit = (w) => JSON.parse(w.localStorage.getItem('dunkuben_oynama'));
      ok(!oyn().length, 'sürümü basılmamış sayfa ve testler sayılmaz');
      const K = await ac(null, { sayfa: yayin });let n = giden.length;ok(!oyn().length && !kayit(K), 'oyunu açmak sayılmaz');
      K.__t.start('civi');K.__t.G.t = 5;await dur(60);ok(!oyn(n).length, 'ilk saniyelerde sayılmaz');K.__t.G.t = 21;await olana(() => sat() === '1');await dur(60);
      ok(sat() === '1' && oyn(n).length === 1, '20 saniyeyi geçen run bitmeden bir kez sayılır');
      const g = JSON.parse(oyn(n)[0].o.body);ok(Object.keys(g).join() === 'cihaz,hangi,run' && /^[0-9a-f]{32}$/.test(g.cihaz) && g.hangi === K.__t.bugun && ![K.__t.T.cihaz, K.__t.T.liste?.g].includes(g.cihaz) && !JSON.stringify(giden.filter((x) => !/oynandi/.test(x.u))).includes(g.cihaz), 'yalnızca sayaca özel rastgele kod, gün ve sayı gider');
      K.__t.G.p.inv = 0;K.__t.hurt(1e6, 'Yürüyen');await dur();ok(K.__t.G.over && oyn(n).length === 1, 'aynı run bitince ikinci kez sayılmaz');
      await oyna(K, 'suru');await olana(() => sat() === '2');ok(sat() === '2', '20 saniyeden önce sonuçlanan run da sayılır');
      K.__t.ilkBasla('civi', K.__t.ilkD());K.__t.G.t = 30;await dur(60);ok(sat() === '2' && oyn(n).length === 2, 'alıştırma dövüşü ayrı run sayılmaz');
      ag = false;await oyna(K, 'suru');await oyna(K, 'suru');await dur(60);ok(sat() === '2' && K.__t.mode === 'end' && kayit(K).g[K.__t.bugun].join() === '4,2', 'bağlantı yokken oyun sürer, run cihazda bekler');ag = true;
      const K2 = await ac(null, { sayfa: yayin, eski: K });await olana(() => sat() === '4');ok(sat() === '4' && kayit(K2).g[K2.__t.bugun].join() === '4,4', 'sonraki açılışta tek istekle gider, aynı cihaz kalır');
      cevap = (u) => { if (/oynandi/.test(u)) return new Response('{"hata":"yok"}', { status: 404 }); };await oyna(K2, 'suru');await dur(60);ok(kayit(K2).g[K2.__t.bugun].join() === '5,4' && K2.__t.mode === 'end', 'sunucu bozuksa bekler, oyun etkilenmez');cevap = null;
      n = giden.length;for (const [ad, y] of [['deneme paketi', { sayfa: yayin.replace('<small id="surum">', '<small id="surum" data-deneme>') }], ['kayıt tutmayan tarayıcı', { sayfa: yayin, kayitYok: true }], ['fetch olmayan tarayıcı', { sayfa: yayin, fetchYok: true }]]) { const D = await ac(null, y);await oyna(D, 'suru');D.__t.start('civi');D.__t.G.t = 21;await dur(60);ok(!oyn(n).length && !D.hatalar.length, ad + ' sayılmaz, hata vermez'); }
      const oto = await ac(null, { sayfa: yayin.replace('const OKEY=', "Object.defineProperty(navigator,'webdriver',{value:true});const OKEY=") }), dn = await ac(null, { sayfa: yayin, soru: '?deneme' });for (const w of [oto, dn]) { await oyna(w, 'suru');w.__t.start('civi');w.__t.G.t = 21;await dur(60); }
      ok(!oyn(n).length && !kayit(oto) && !kayit(dn), 'otomatik tarayıcı ve ?deneme ile açılan sayfa sayılmaz');
      const Z = await ac(null, { sayfa: yayin });Z.__t.start('civi');Object.defineProperty(Z.crypto, 'getRandomValues', { value: () => { throw new Error('zar yok'); }, configurable: true });Z.__t.G.t = 21;await dur(80);const zt = Z.__t.G.t;await dur(80);ok(Z.__t.G.oynS === 1 && Z.__t.G.t > zt && !oyn(n).length && !Z.hatalar.length, 'sayaçtaki hata oyunu durdurmaz');
      ok(!K.hatalar.length && !K2.hatalar.length, 'sayaçta sayfa hatası yok ' + [K, K2].flatMap((w) => w.hatalar).join('; ')); }
    ok(S.hatalar.length === 0 && S2.hatalar.length === 0, 'skorda sayfa hatası yok ' + [S, S2].flatMap((w) => w.hatalar).join('; '));
    ok([A, A2, A3, N, B, C, C3, E, F, I, O, Y].every((w) => w.hatalar.length === 0), 'bütün pencerelerde sayfa hatası yok ' + [A, A2, A3, N, B, C, C3, E, F, I, O, Y].flatMap((w) => w.hatalar).join('; '));
  }

  if (fails) { console.log(fails + ' test başarısız');process.exit(1); }
  console.log('Sunucu testleri geçti');process.exit(0);
})().catch((h) => { console.error(h);process.exit(1); });
