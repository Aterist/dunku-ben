// Run kayıtlarını rapor.json'a toplar ve rapor.md'yi yazar. İçinde tarih veya süre yoktur: aynı girdiler aynı dosyayı verir.
// Silah, yükseltme ve arena listeleri rapordaki "oyun" alanından (oyunun kendisinden) gelir.
const { BOT, NESIL, KADEME, MATRIS_ARENA } = require('./senaryolar');

const say = () => ({ n: 0, k: 0, u: 0 }); // n run, k galibiyet, u rakibe ulaşan
const ekle = (s, r) => { s.n++; if (r.kazandi) s.k++; if (r.evre === 'rakip') s.u++; return s; };
const topla = (a, b) => { a.n += b.n; a.k += b.k; a.u += b.u; return a; };
const yuvarla = (v, b = 3) => +v.toFixed(b);

function ozetle(L, sonuc, ust) {
  const { BEATS, WK: SILAH, UK: YUK, ARENA, ad: AD } = ust.oyun;
  const buildAdi = (r) => `${Object.keys(r.b).map((k) => AD[k] + ' ' + r.b[k]).join(', ') || 'yükseltmesiz'}, ${r.hp} can, nesil ${r.gen}`;
  const iliskiAdi = (w, rw) => (BEATS[w].includes(rw) ? 'guclu' : BEATS[rw].includes(w) ? 'zayif' : w === rw ? 'ayni' : 'notr');
  const R = { surum: 2, mod: ust.mod, tohum: ust.tohum, oyun: ust.oyun, runSayisi: 0, kademe: {}, olum: {}, yukseltme: {}, arena: {}, nesil: {}, zincir: {} };
  const G = { matris: [], yukseltme: [], nesil: [], arena: [], zincir: [] };
  L.forEach((is, i) => { const k = sonuc[i]; R.runSayisi += k.length; G[is.grup].push([is, k]); });
  const M = G.matris, Y = G.yukseltme, N = G.nesil, Z = G.zincir;

  // Silah matrisi: kademe > bot > oyuncu silahı > rakip silahı
  for (const kd of Object.keys(KADEME)) {
    const K = R.kademe[kd] = { rakip: buildAdi(KADEME[kd].rakip(ust.oyun)), genel: {}, matris: {}, iliski: {}, dongu: {}, silah: {}, rakipSilah: {} };
    for (const b of KADEME[kd].bot) { K.genel[b] = { ...say(), seviye: 0 }; K.iliski[b] = { guclu: say(), notr: say(), ayni: say(), zayif: say() }; K.matris[b] = {}; for (const w of SILAH) { K.matris[b][w] = {}; for (const rw of SILAH) K.matris[b][w][rw] = say(); } }
    for (const w of SILAH) { K.silah[w] = say(); K.rakipSilah[w] = say(); }
  }
  for (const b of BOT) R.olum[b] = { evre: { sürü: 0, yoklama: 0, rakip: 0, 'zaman aşımı': 0 }, dakika: [0, 0, 0, 0, 0, 0], neden: {} };
  const alan = {}, almayan = {};
  for (const y of YUK) { alan[y] = say(); almayan[y] = say(); }
  for (const [is, [r]] of M) {
    const K = R.kademe[is.kademe];
    ekle(K.matris[is.bot][is.silah][is.rakip.w], r); ekle(K.genel[is.bot], r); K.genel[is.bot].seviye += r.seviye;
    ekle(K.iliski[is.bot][iliskiAdi(is.silah, is.rakip.w)], r); ekle(K.silah[is.silah], r); ekle(K.rakipSilah[is.rakip.w], r);
    for (const y of YUK) ekle(r.build[y] ? alan[y] : almayan[y], r);
    if (!r.kazandi) { const o = R.olum[is.bot]; if (r.sonuc === 'zaman aşımı') o.evre['zaman aşımı']++; else { o.evre[r.evre]++; o.dakika[Math.min(5, Math.floor(r.sure / 60))]++; o.neden[r.olduren] = (o.neden[r.olduren] || 0) + 1; } }
  }
  for (const b of BOT) R.olum[b].neden = Object.fromEntries(Object.entries(R.olum[b].neden).sort((a, c) => c[1] - a[1] || (a[0] < c[0] ? -1 : 1)));
  for (const kd of Object.keys(KADEME)) {
    const K = R.kademe[kd];
    for (const b of Object.keys(K.genel)) { const g = K.genel[b]; g.seviye = g.n ? yuvarla(g.seviye / g.n, 1) : 0; }
    // Karşılık kenarları: "a>b" için a ile b'ye karşı (güçlü taraf) ve b ile a'ya karşı (zayıf taraf) kazanma, kademedeki botlar birlikte
    for (const a of SILAH) for (const z of BEATS[a]) { const g = say(), zt = say(); for (const b of Object.keys(K.matris)) { topla(g, K.matris[b][a][z]); topla(zt, K.matris[b][z][a]); } K.dongu[a + '>' + z] = { guclu: a, zayif: z, gucluTaraf: g, zayifTaraf: zt }; }
  }

  // Arenalar: ilk rakibe karşı, arena ve bot başına
  for (const a of ARENA) { R.arena[a] = {}; for (const b of BOT) R.arena[a][b] = say(); }
  for (const [is, [r]] of G.arena) ekle(R.arena[is.arena][is.bot], r);

  // Yükseltmeler: taban (rastgele seçim) ile o yükseltmeye öncelik veren run'lar aynı tohumlarla oynanır
  const taban = say(); const zor = {}; for (const y of YUK) zor[y] = { ...say(), duzey: 0 };
  for (const [is, [r]] of Y) { if (is.bot === 'rastgele') ekle(taban, r); else { const y = is.bot.slice(6); ekle(zor[y], r); zor[y].duzey += r.build[y] || 0; } }
  R.yukseltme = { taban, oncelik: {}, matristeAlan: alan, matristeAlmayan: almayan };
  for (const y of YUK) { const z = zor[y]; R.yukseltme.oncelik[y] = { n: z.n, k: z.k, u: z.u, duzey: z.n ? yuvarla(z.duzey / z.n, 2) : 0, fark: z.n && taban.n ? yuvarla(z.k / z.n - taban.k / taban.n) : null }; }

  // Nesil
  for (const g of NESIL) R.nesil[g] = { orta: say(), iyi: say() };
  for (const [is, [r]] of N) ekle(R.nesil[is.gen][is.bot], r);

  // Zincir: nesile göre kazanma, varılan nesil, rakibin can puanı
  for (const [is, kayit] of Z) {
    const ad = is.bot + '/' + is.politika;
    const z = R.zincir[ad] || (R.zincir[ad] = { zincir: 0, boy: is.boy, sonNesil: 0, nesil: {} });
    z.zincir++; let son = 0;
    for (const r of kayit) { const g = z.nesil[r.rakipNesil] || (z.nesil[r.rakipNesil] = { ...say(), can: 0 }); ekle(g, r); g.can += r.rakipCanPuan; if (r.yeniRakip) son = r.yeniRakip.gen; }
    z.sonNesil += son;
  }
  for (const z of Object.values(R.zincir)) { z.sonNesil = yuvarla(z.sonNesil / z.zincir, 1); for (const g of Object.values(z.nesil)) g.can = Math.round(g.can / g.n); }
  return R;
}

// ---------- Markdown ----------
const yuzde = (s, f = 'k') => (s.n ? '%' + Math.round((s[f] / s.n) * 100) : '-');
// %95 Wilson aralığı: az run'la ölçülen oranın gerçekte nerede olabileceği
function aralik(k, n) {
  if (!n) return [0, 1];
  const z = 1.96, p = k / n, d = 1 + (z * z) / n, m = (p + (z * z) / (2 * n)) / d, h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [Math.max(0, m - h), Math.min(1, m + h)];
}
const pm = (s) => { if (!s.n) return '-'; const [a, b] = aralik(s.k, s.n); return `${yuzde(s)} (%${Math.round(a * 100)}-${Math.round(b * 100)})`; };
const tablo = (bas, satirlar) => ['| ' + bas.join(' | ') + ' |', '|' + bas.map(() => '---').join('|') + '|', ...satirlar.map((s) => '| ' + s.join(' | ') + ' |')].join('\n');
const puan = (a, b) => (a.n && b.n ? Math.round((a.k / a.n - b.k / b.n) * 100) : '-');

function markdown(R) {
  const { BEATS, WK: SILAH, UK: YUK, ARENA, ad: AD } = R.oyun;
  const c = [];
  c.push(`# Denge raporu`, '', `Mod **${R.mod}**, tohum **${R.tohum}**, **${R.runSayisi}** run, oyun özeti \`${R.oyun.ozet}\`.`, '', `Karşılık döngüsü: ${SILAH.map((w) => BEATS[w].length ? `${AD[w]} > ${BEATS[w].map((z) => AD[z]).join(' ve ')}` : `${AD[w]} döngünün dışında`).join('; ')}.`, '',
    '**Ölçülen:** aşağıdaki sayılar, sabit kurallarla oynayan botların bu oyun sürümündeki sonuçlarıdır. Parantez içi %95 güven aralığıdır; run sayısı azsa aralık geniştir.', '',
    '**Tahmin:** botlar insan değildir. "Acemi", "orta" ve "iyi" birer kural setidir, gerçek oyuncuların dağılımı değildir. İyi botun yükseltme sırası botu yazanın tahminidir. Oyunun eğlenceli olup olmadığını bu rapor söylemez.', '');

  let no = 0;
  for (const kd of Object.keys(R.kademe)) {
    const K = R.kademe[kd], botlar = Object.keys(K.genel).filter((b) => K.genel[b].n);
    if (!botlar.length) continue;
    const hucre = K.matris[botlar[0]][SILAH[0]][SILAH[0]].n;
    c.push(`## ${++no}. ${KADEME[kd].ad}`, '', `Rakip her silahta aynı build'i taşır: ${K.rakip}. Arena: ${AD[MATRIS_ARENA] || MATRIS_ARENA}. Hücre başına ${hucre} run.`, '',
      tablo(['Bot', 'Run', 'Kazanma', 'Rakibe ulaşma', 'Ulaşınca kazanma', 'Ort. seviye'], botlar.map((b) => { const g = K.genel[b]; return [b, g.n, pm(g), yuzde(g, 'u'), g.u ? '%' + Math.round((g.k / g.u) * 100) : '-', g.seviye]; })), '',
      'Silah eşleşmeleri: satır oyuncunun, sütun rakibin silahı. ▲ karşılık silahı, ▼ zayıf silah.', '');
    for (const b of botlar) c.push(`**${b}**`, '', tablo(['Oyuncu \\ Rakip', ...SILAH.map((w) => AD[w]), 'Toplam'],
      SILAH.map((w) => { const t = say(); return [AD[w], ...SILAH.map((rw) => { const s = K.matris[b][w][rw]; topla(t, s); return yuzde(s) + (BEATS[w].includes(rw) ? ' ▲' : BEATS[rw].includes(w) ? ' ▼' : ''); }), yuzde(t)]; })), '');
    const kat = ['guclu', 'notr', 'ayni', 'zayif'].filter((k) => botlar.some((b) => K.iliski[b][k].n)), katAd = { guclu: 'Karşılık silahıyla', notr: 'Nötr silahla', ayni: 'Aynı silahla', zayif: 'Zayıf silahla' };
    c.push('Karşılık kenarları (bu kademedeki botlar birlikte). Güçlü taraf: soldaki silahla sağdakine karşı; zayıf taraf: tersi.', '', tablo(['Kenar', 'Güçlü taraf kazanma', 'Zayıf taraf kazanma', 'Fark (puan)'],
      Object.values(K.dongu).map((d) => [`${AD[d.guclu]} > ${AD[d.zayif]}`, pm(d.gucluTaraf), pm(d.zayifTaraf), puan(d.gucluTaraf, d.zayifTaraf)])), '',
      tablo(['Bot', ...kat.map((k) => katAd[k])], botlar.map((b) => [b, ...kat.map((k) => pm(K.iliski[b][k]))])), '',
      'Silah gücü (bu kademedeki botlar ve bütün eşleşmeler birlikte):', '', tablo(['Silah', 'Oyuncunun elinde kazanma', 'Rakibe ulaşma', 'Rakibin elindeyken oyuncu kazanma'],
        SILAH.map((w) => [AD[w], pm(K.silah[w]), yuzde(K.silah[w], 'u'), pm(K.rakipSilah[w])])), '');
  }

  const yk = R.yukseltme;
  if (yk.taban.n) {
    c.push(`## ${++no}. Yükseltmeler`, '', `Orta bot gibi yürüyen bot, oyunun ilk rakibine karşı, silahlar sırayla. Taban yükseltmeleri rastgele seçer: kazanma ${pm(yk.taban)}. "Öncelik" o yükseltmeyi her gördüğünde alır ve taban ile aynı tohumlarla oynar. Yükseltme başına ${yk.oncelik[YUK[0]].n} run.`, '',
      tablo(['Yükseltme', 'Öncelik verince kazanma', 'Tabandan fark (puan)', 'Ort. düzey', 'Matriste alanlar', 'Matriste almayanlar'],
        [...YUK].sort((a, b) => yk.oncelik[b].fark - yk.oncelik[a].fark || (a < b ? -1 : 1)).map((y) => { const o = yk.oncelik[y]; return [AD[y], pm(o), (o.fark > 0 ? '+' : '') + Math.round(o.fark * 100), o.duzey, `${yuzde(yk.matristeAlan[y])} (${yk.matristeAlan[y].n})`, `${yuzde(yk.matristeAlmayan[y])} (${yk.matristeAlmayan[y].n})`]; })), '',
      'Son iki sütun deney değil ilişkidir: uzun yaşayan run daha çok yükseltme toplar, o yüzden "alanlar" çoğu zaman daha iyi görünür.', '');
  }

  const olen = BOT.filter((b) => Object.values(R.olum[b].evre).some((v) => v));
  if (olen.length) c.push(`## ${++no}. Ölümler`, '', 'Silah matrisindeki (iki kademe birlikte) kaybedilen run\'lar: nerede, kaçıncı dakikada, kim öldürdü.', '', tablo(['Bot', 'Sürüde', 'Yoklamada', 'Rakipte', 'Zaman aşımı', '0-1 dk', '1-2', '2-3', '3-4', '4-5', '5+', 'En çok öldüren'],
    olen.map((b) => { const o = R.olum[b]; return [b, o.evre['sürü'], o.evre.yoklama, o.evre.rakip, o.evre['zaman aşımı'], ...o.dakika, Object.entries(o.neden).slice(0, 3).map(([k, v]) => `${k} ${v}`).join(', ') || '-']; })), '');

  if (ARENA.some((a) => BOT.some((b) => R.arena[a][b].n))) c.push(`## ${++no}. Arenalar`, '', 'İlk rakibe karşı, her silahla. Kazanma (rakibe ulaşma).', '',
    tablo(['Arena', ...BOT], ARENA.map((a) => [AD[a], ...BOT.map((b) => (R.arena[a][b].n ? `${pm(R.arena[a][b])}, ulaşma ${yuzde(R.arena[a][b], 'u')}` : '-'))])), '');

  if (R.nesil[NESIL[0]].orta.n) c.push(`## ${++no}. Nesil`, '', 'Oyunun ilk rakibinin build\'i, silahlar sırayla; yalnızca nesil sayısı değişir (rakibin canı sabit). Nesil çarpanlarının tek başına etkisi.', '',
    tablo(['Nesil', 'Orta bot', 'İyi bot'], NESIL.map((g) => [g, pm(R.nesil[g].orta), pm(R.nesil[g].iyi)])), '');
  const zk = Object.keys(R.zincir).sort();
  if (zk.length) c.push(`## ${++no}. Zincir`, '', 'Gerçek oyundaki gibi art arda run: kazanan build bir sonraki rakip olur, rakibin canı ve arena oyunun kuralıyla değişir. "karsilik" her run\'da rakibi yenen iki silahtan birini seçer, "sabit" hep aynı silahla oynar. Parantez içi o nesildeki rakibin ortalama canıdır.', '',
    tablo(['Bot / silah seçimi', 'Zincir x run', 'Varılan nesil (ort.)', 'Rakip nesline göre kazanma'], zk.map((k) => { const z = R.zincir[k]; return [k, `${z.zincir} x ${z.boy}`, z.sonNesil, Object.keys(z.nesil).sort((a, b) => a - b).map((g) => `${g}: ${yuzde(z.nesil[g])} n=${z.nesil[g].n} (${z.nesil[g].can})`).join(' · ')]; })), '');
  return c.join('\n');
}

module.exports = { ozetle, markdown, aralik, say, yuzde, pm };
