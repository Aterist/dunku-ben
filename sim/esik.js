#!/usr/bin/env node
// Denge eşikleri denetimi. Kullanım: npm run sim:esik -- [rapor.json] [esikler.json] [--hepsi] [--md dosya]
// Sonuçlar: tamam, sınırda (ölçüm eşiğin dışında ama run sayısı kesin demeye yetmiyor), ihlal (güven aralığı tümüyle eşiğin dışında),
// ölçülemedi (sayılar geçerli ama run sayısı az), bozuk (raporda ölçü yok ya da sayıları geçersiz).
// "bilinen" listesinde olmayan ihlal ve her bozuk ölçü çıkış kodunu 1 yapar.
const fs = require('fs');
const path = require('path');
const { aralik } = require('./ozet');

const al = (R, yol) => yol.split('.').reduce((o, k) => (o == null ? o : o[k]), R);
const yz = (v) => (v < 0 ? '-' : '') + '%' + Math.round(Math.abs(v) * 100);
const pu = (v) => Math.round(v * 100) + ' puan';

// İki oranın farkı için Newcombe aralığı
function farkAralik(a, b) {
  const [la, ua] = aralik(a.k, a.n), [lb, ub] = aralik(b.k, b.n), pa = a.k / a.n, pb = b.k / b.n, d = pa - pb;
  return [d - Math.sqrt((pa - la) ** 2 + (ub - pb) ** 2), d + Math.sqrt((ua - pa) ** 2 + (pb - lb) ** 2)];
}
function karar(deger, alt, ust, k) {
  const e = 1e-9; // 0,1 gibi sınırlar kayan noktada tam tutmaz; sınırın üstündeki değer içeride sayılır
  const altta = k.enAz != null && deger < k.enAz - e, ustte = k.enCok != null && deger > k.enCok + e;
  if (!altta && !ustte) return 'tamam';
  if ((altta && ust < k.enAz) || (ustte && alt > k.enCok)) return 'ihlal';
  return 'sınırda';
}

// Geçerli ölçü: n run'dan k galibiyet. n=0 geçerlidir (o bölüm oynatılmamıştır), eksik ya da sayı olmayan değer değildir.
const gecerli = (o) => !!o && Number.isInteger(o.n) && Number.isInteger(o.k) && o.k >= 0 && o.k <= o.n;
// Yıldızlı düzeyde bulunması gereken anahtarlar oyundan gelir; rapordan silinen ölçünün kuralı böylece kaybolmaz.
const BEKLENEN = {
  dongu: (g) => Object.keys(g.BEATS || {}).flatMap((a) => g.BEATS[a].map((z) => a + '>' + z)),
  oncelik: (g) => g.UK || [],
};

// Yolda * varsa kural o düzeydeki her anahtar için ayrı ayrı uygulanır (her silah, her yükseltme); adın sonuna anahtar eklenir.
function ac(R, k) {
  const alanlar = ['olcu', 'a', 'b'].filter((f) => typeof k[f] === 'string' && k[f].includes('*'));
  if (!alanlar.length) return [k];
  const y = k[alanlar[0]], yol = y.slice(0, y.indexOf('.*')), bek = BEKLENEN[yol.split('.').pop()];
  const anahtar = [...new Set([...Object.keys(al(R, yol) || {}), ...(bek ? bek(R.oyun || {}) : [])])];
  if (!anahtar.length) return [k]; // yıldız açılamadı: kural adıyla kalır ve "bozuk" çıkar
  return anahtar.map((key) => { const AD = (R.oyun && R.oyun.ad) || {}, etiket = key.split('>').map((x) => AD[x] || x).join(' > ');
    const n = { ...k, ad: `${k.ad} [${etiket}]` }; for (const f of alanlar) n[f] = k[f].replace('*', key); return n; });
}
const oran = (o, k) => ({ n: o.n, k: o[k.alan || 'k'] }); // alan: 'u' rakibe ulaşma oranını ölçer

function denetle(R, E) {
  return E.kurallar.flatMap((k) => ac(R, k)).map((k) => {
    const enAzRun = k.enAzRun || E.enAzRun || 1; // kural kendi alt sınırını verebilir
    const bic = k.tur === 'oran' ? yz : pu;
    const s = { ad: k.ad, sinir: [k.enAz != null ? 'en az ' + bic(k.enAz) : '', k.enCok != null ? 'en çok ' + bic(k.enCok) : ''].filter(Boolean).join(', ') };
    const bozuk = (L) => ({ ...s, sonuc: 'bozuk', olcum: L.some((o) => o == null) ? 'yok' : 'geçersiz sayı' });
    if (k.tur === 'oran') {
      const o0 = al(R, k.olcu), o = o0 && oran(o0, k);
      if (!gecerli(o)) return bozuk([o]);
      if (o.n < enAzRun) return { ...s, sonuc: 'ölçülemedi', olcum: `n=${o.n}` };
      const [a, u] = aralik(o.k, o.n), d = o.k / o.n;
      return { ...s, deger: d, sonuc: karar(d, a, u, k), olcum: `${yz(d)} (${yz(a)}-${yz(u).slice(1)}, n=${o.n})` };
    }
    if (k.tur === 'fark') {
      const x = al(R, k.a), y = al(R, k.b);
      if (!gecerli(x) || !gecerli(y)) return bozuk([x, y]);
      if (x.n < enAzRun || y.n < enAzRun) return { ...s, sonuc: 'ölçülemedi', olcum: `n=${x.n}, ${y.n}` };
      const [a, u] = farkAralik(x, y), d = x.k / x.n - y.k / y.n;
      return { ...s, deger: d, sonuc: karar(d, a, u, k), olcum: `${yz(x.k / x.n)} - ${yz(y.k / y.n)} = ${Math.round(d * 100)} puan (n=${x.n}, ${y.n})` };
    }
    if (k.tur === 'yayilim') { // en yüksek ile en düşük oran arasındaki fark
      const L = k.olculer.map((y) => al(R, y));
      if (!L.every(gecerli)) return bozuk(L);
      if (L.some((o) => o.n < enAzRun)) return { ...s, sonuc: 'ölçülemedi', olcum: 'n az' };
      const P = L.map((o) => o.k / o.n), i = P.indexOf(Math.max(...P)), j = P.indexOf(Math.min(...P));
      const [a, u] = i === j ? [0, 0] : farkAralik(L[i], L[j]), d = P[i] - P[j];
      return { ...s, deger: d, sonuc: karar(d, Math.max(0, a), u, k), olcum: `${yz(P[j])} ile ${yz(P[i])} arası, ${Math.round(d * 100)} puan (n=${L[i].n})` };
    }
    throw new Error('Bilinmeyen kural türü: ' + k.tur);
  });
}

// Tabloda yalnızca sınırda ve ihlal olan kurallar görünür; hepsi=true bütün kuralları listeler.
function markdown(S, E, hepsi) {
  const bilinen = new Set((E.bilinen || []).map((b) => b.kural));
  const etiket = (s) => (s.sonuc === 'ihlal' ? (bilinen.has(s.ad) ? 'bilinen ihlal' : '**YENİ İHLAL**') : s.sonuc === 'bozuk' ? '**BOZUK**' : s.sonuc);
  const say = (x) => S.filter((s) => s.sonuc === x).length;
  const L = hepsi ? S : S.filter((s) => s.sonuc !== 'tamam' && s.sonuc !== 'ölçülemedi');
  const c = [`${S.length} kural: ${say('tamam')} tamam, ${say('sınırda')} sınırda, ${say('ihlal')} ihlal (${S.filter((s) => s.sonuc === 'ihlal' && bilinen.has(s.ad)).length} bilinen), ${say('ölçülemedi')} ölçülemedi.`];
  if (say('bozuk')) c.push('', `**${say('bozuk')} kuralın ölçüsü raporda yok ya da geçersiz.** Rapor bozuk; denetim sonucu kullanılamaz.`);
  if (say('ölçülemedi')) c.push('', 'Ölçülemeyen kurallar için run sayısı az; bunları uzun simülasyon denetler.');
  if (E.durum) c.push('', `Eşiklerin durumu: ${E.durum}`);
  if (L.length) c.push('', '| Kural | Eşik | Ölçüm | Sonuç |', '|---|---|---|---|', ...L.map((s) => `| ${s.ad} | ${s.sinir} | ${s.olcum} | ${etiket(s)} |`));
  return c.join('\n') + '\n';
}

if (require.main === module) {
  const arg = process.argv.slice(2); let md = null;
  const i = arg.indexOf('--md'); if (i >= 0) { md = arg[i + 1]; arg.splice(i, 2); }
  const h = arg.indexOf('--hepsi'); if (h >= 0) arg.splice(h, 1);
  const R = JSON.parse(fs.readFileSync(arg[0] || path.join(__dirname, 'rapor.json'), 'utf8'));
  const E = JSON.parse(fs.readFileSync(arg[1] || path.join(__dirname, 'esikler.json'), 'utf8'));
  const S = denetle(R, E), m = markdown(S, E, h >= 0);
  if (md) fs.writeFileSync(md, m); console.log(m);
  const bilinen = new Set((E.bilinen || []).map((b) => b.kural));
  const yeni = S.filter((s) => s.sonuc === 'ihlal' && !bilinen.has(s.ad));
  const bozuk = S.filter((s) => s.sonuc === 'bozuk');
  if (bozuk.length) console.error('Bozuk rapor, ölçüsü olmayan ya da geçersiz kurallar: ' + bozuk.map((s) => s.ad).join('; '));
  if (yeni.length) console.error('Yeni eşik ihlali: ' + yeni.map((s) => s.ad).join('; '));
  if (bozuk.length || yeni.length) process.exit(1);
}
module.exports = { denetle, markdown, al };
