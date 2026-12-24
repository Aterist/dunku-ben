#!/usr/bin/env node
// İki raporu karşılaştırır (örneğin ana dal ile PR). Kullanım: npm run sim:fark -- eski/rapor.json yeni/rapor.json [--md dosya]
// Yalnızca en az 12 run'a dayanan ve 10 puan ya da daha çok değişen ölçüleri listeler. Güven aralıkları ayrışıyorsa "belirgin" der.
// Oynanışın zarını (R) tüketen her değişiklik bütün run'ları yeniden karar; küçük farklar bu yüzden gürültüdür.
const fs = require('fs');
const { aralik } = require('./ozet');
const { NESIL, KADEME, BOT } = require('./senaryolar');

// Karşılaştırılan ölçüler: [ad, rapordan {n,k} okuyan işlev]. Silah, yükseltme ve arena listeleri yeni rapordan alınır.
function olculer(B) {
  const { WK, UK, ARENA, ad: AD } = B.oyun, L = [];
  for (const kd of Object.keys(KADEME)) {
    const ka = KADEME[kd].ad;
    for (const b of KADEME[kd].bot) L.push([`${ka}: ${b} bot kazanma`, (R) => R.kademe[kd].genel[b]]);
    for (const w of WK) L.push([`${ka}: ${AD[w]} ile kazanma`, (R) => R.kademe[kd].silah[w]]);
    for (const w of WK) L.push([`${ka}: rakip ${AD[w]} iken kazanma`, (R) => R.kademe[kd].rakipSilah[w]]);
    for (const b of KADEME[kd].bot) for (const [k, e] of [['guclu', 'karşılık silahıyla'], ['zayif', 'zayıf silahla'], ['ayni', 'aynı silahla']]) L.push([`${ka}: ${b} bot ${e}`, (R) => R.kademe[kd].iliski[b][k]]);
  }
  L.push(['Yükseltme tabanı (rastgele seçim)', (R) => R.yukseltme.taban]);
  for (const y of UK) L.push([`${AD[y]} öncelikli kazanma`, (R) => R.yukseltme.oncelik[y]]);
  for (const a of ARENA) for (const b of BOT) L.push([`${AD[a]} arenası: ${b} bot kazanma`, (R) => R.arena[a][b]]);
  for (const g of NESIL) for (const b of ['orta', 'iyi']) L.push([`Nesil ${g}: ${b} bot kazanma`, (R) => R.nesil[g][b]]);
  return L;
}
const EN_AZ_RUN = 12;
const oku = (f, R) => { try { const s = f(R); return s && s.n ? s : null; } catch { return null; } };

function karsilastir(A, B) {
  const c = [];
  if (A.mod !== B.mod || A.tohum !== B.tohum) c.push(`> Uyarı: raporlar farklı ayarla üretilmiş (${A.mod}/${A.tohum} ve ${B.mod}/${B.tohum}); karşılaştırma güvenilir değil.`, '');
  if (A.oyun.ozet === B.oyun.ozet) { c.push(`Oyun dosyası aynı (\`${A.oyun.ozet}\`): denge ölçümleri değişmedi.`, ''); if (JSON.stringify(A) === JSON.stringify(B)) return c.join('\n'); }
  const sat = [], yeni = [];
  let az = 0;
  for (const [ad, f] of olculer(B)) {
    const a = oku(f, A), b = oku(f, B);
    if (b && !a) { yeni.push(ad); continue; }
    if (!a || !b) continue;
    const pa = a.k / a.n, pb = b.k / b.n, d = pb - pa;
    if (Math.abs(d) < 0.0999) continue;
    if (Math.min(a.n, b.n) < EN_AZ_RUN) { az++; continue; }
    const [la, ua] = aralik(a.k, a.n), [lb, ub] = aralik(b.k, b.n), ayri = ub < la || lb > ua;
    sat.push([ayri ? 1 : 0, Math.abs(d), `| ${ad} | %${Math.round(pa * 100)} | %${Math.round(pb * 100)} | ${d > 0 ? '+' : ''}${Math.round(d * 100)} | ${ayri ? '**belirgin**' : 'gürültü olabilir'} | ${b.n} |`]);
  }
  sat.sort((x, y) => y[0] - x[0] || y[1] - x[1] || (x[2] < y[2] ? -1 : 1));
  const belirgin = sat.filter((x) => x[0]).length;
  c.push(`Ana dal \`${A.oyun.ozet}\` → bu değişiklik \`${B.oyun.ozet}\`, mod ${B.mod}, tohum ${B.tohum}, ${B.runSayisi} run.`, '');
  c.push(belirgin ? `**${belirgin} ölçü belirgin biçimde değişti** (güven aralıkları ayrışıyor).` : '**Belirgin değişen ölçü yok** (hiçbir farkın güven aralığı ayrışmıyor).');
  if (sat.length) c.push('', `En az ${EN_AZ_RUN} run'a dayanan ve 10 puan ya da daha çok değişen ${sat.length} ölçü${sat.length > 15 ? ' (ilk 15)' : ''}:`, '', '| Ölçü | Ana dal | Bu değişiklik | Fark (puan) | Güven | Run |', '|---|---|---|---|---|---|', ...sat.slice(0, 15).map((x) => x[2]));
  if (az) c.push('', `${az} ölçü daha 10 puandan çok değişti ama ${EN_AZ_RUN} run'dan azına dayanıyor; listelenmedi.`);
  if (yeni.length) c.push('', `Ana dalda karşılığı olmayan ${yeni.length} yeni ölçü var (yeni içerik): ${yeni.slice(0, 8).join('; ')}${yeni.length > 8 ? '; ...' : ''}.`);
  c.push('', 'Oynanışın zarını (`R`) tüketen bir değişiklik bütün run\'ları yeniden karar; "gürültü olabilir" satırları tek başına bir denge değişikliği göstermez. Emin olmak için uzun simülasyonu çalıştır. Yalnızca süs (`V`) değişikliğinde hiçbir ölçü oynamamalı. Botlar insan değildir; bu tablo oyunun daha eğlenceli olup olmadığını göstermez.');
  return c.join('\n');
}

if (require.main === module) {
  const arg = process.argv.slice(2); let md = null;
  const i = arg.indexOf('--md'); if (i >= 0) { md = arg[i + 1]; arg.splice(i, 2); }
  if (arg.length < 2) { console.error('Kullanım: npm run sim:fark -- eski/rapor.json yeni/rapor.json [--md dosya]'); process.exit(2); }
  const m = karsilastir(JSON.parse(fs.readFileSync(arg[0], 'utf8')), JSON.parse(fs.readFileSync(arg[1], 'utf8')));
  if (md) fs.writeFileSync(md, m + '\n'); console.log(m);
}
module.exports = { karsilastir };
