#!/usr/bin/env node
// İki raporu karşılaştırır (örneğin ana dal ile PR). Kullanım: npm run sim:fark -- eski/rapor.json yeni/rapor.json [--md dosya]
// Yalnızca kayda değer değişiklikleri listeler: 10 puan ve üstü. Güven aralıkları ayrışıyorsa "belirgin" diye işaretler.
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
const oku = (f, R) => { try { const s = f(R); return s && s.n ? s : null; } catch { return null; } };

function karsilastir(A, B) {
  const c = [];
  if (A.mod !== B.mod || A.tohum !== B.tohum) c.push(`> Uyarı: raporlar farklı ayarla üretilmiş (${A.mod}/${A.tohum} ve ${B.mod}/${B.tohum}); karşılaştırma güvenilir değil.`, '');
  if (A.oyun.ozet === B.oyun.ozet) { c.push(`Oyun dosyası aynı (\`${A.oyun.ozet}\`): denge ölçümleri değişmedi.`, ''); if (JSON.stringify(A) === JSON.stringify(B)) return c.join('\n'); }
  const sat = [];
  const yeni = [];
  for (const [ad, f] of olculer(B)) {
    const a = oku(f, A), b = oku(f, B);
    if (b && !a) { yeni.push(ad); continue; }
    if (!a || !b) continue;
    const pa = a.k / a.n, pb = b.k / b.n, d = pb - pa;
    if (Math.abs(d) < 0.0999) continue;
    const [la, ua] = aralik(a.k, a.n), [lb, ub] = aralik(b.k, b.n), ayri = ub < la || lb > ua;
    sat.push([Math.abs(d), `| ${ad} | %${Math.round(pa * 100)} | %${Math.round(pb * 100)} | ${d > 0 ? '+' : ''}${Math.round(d * 100)} | ${ayri ? 'belirgin' : 'gürültü olabilir'} | ${b.n} |`]);
  }
  sat.sort((x, y) => y[0] - x[0] || (x[1] < y[1] ? -1 : 1));
  c.push(`Ana dal \`${A.oyun.ozet}\` → bu değişiklik \`${B.oyun.ozet}\`, mod ${B.mod}, tohum ${B.tohum}, ${B.runSayisi} run. İki taraf aynı tohumlarla oynandı.`, '');
  if (!sat.length) c.push('10 puan ve üstü değişen ölçü yok.');
  else c.push(`10 puan ve üstü değişen ${sat.length} ölçü${sat.length > 20 ? ' (en büyük 20)' : ''}:`, '', '| Ölçü | Ana dal | Bu değişiklik | Fark (puan) | Güven | Run |', '|---|---|---|---|---|---|', ...sat.slice(0, 20).map((s) => s[1]));
  if (yeni.length) c.push('', `Ana dalda karşılığı olmayan ${yeni.length} yeni ölçü var (yeni içerik): ${yeni.slice(0, 8).join('; ')}${yeni.length > 8 ? '; ...' : ''}.`);
  c.push('', 'Botlar insan değildir; bu tablo oyunun bot kurallarına göre nasıl değiştiğini gösterir, daha eğlenceli olup olmadığını göstermez.');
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
