// Botlar: acemi, orta, iyi. Her biri hem farklı yürür hem farklı yükseltme seçer.
// Botlar insan değildir: sabit kurallarla oynar, sıkılmaz, öğrenmez. Sonuçlar "bu kurallarla oynayan biri" için geçerlidir.
// Arayüz: { tepki: kaç adımda bir karar verir, basla(G), yuru(G, inp, durum, rnd), sec(G, teklif, durum, rnd, yenidenCek) }
const W = 1500;
const uz = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const kirp = (v, a, b) => (v < a ? a : v > b ? b : v);

// Aşağıdaki tablolar botların silah ve yükseltme bilgisidir. Oyuna yeni silah ya da yükseltme eklenince buraya da eklenir;
// eklenmezse bot VARSAYILAN ile oynar ve tests/sim.test.js "bot bu içeriği tanımıyor" diye hata verir.
const VARSAYILAN = { mesafe: 150, kacis: 100 };
// Rakiple dövüşürken tutulan mesafe, oyuncunun silahına göre
const MESAFE_ORTA = { civi: 300, sacma: 95, testere: 60, dalga: 105, mayin: 160, mizrak: 145 };
// İyi bot rakibin silahını da hesaba katar: [oyuncu silahı][rakip silahı]
const MESAFE_IYI = {
  civi: { civi: 370, sacma: 380, testere: 330, dalga: 360, mayin: 370, mizrak: 370 },
  sacma: { civi: 80, sacma: 80, testere: 165, dalga: 80, mayin: 80, mizrak: 80 },
  testere: { civi: 60, sacma: 60, testere: 60, dalga: 60, mayin: 60, mizrak: 60 },
  dalga: { civi: 105, sacma: 110, testere: 125, dalga: 105, mayin: 105, mizrak: 105 },
  mayin: { civi: 200, sacma: 200, testere: 175, dalga: 190, mayin: 200, mizrak: 200 },
  mizrak: { civi: 150, sacma: 170, testere: 170, dalga: 150, mayin: 170, mizrak: 160 },
};
// Sürüden ne kadar uzak durulur: yakın silahlar düşmanı yanına ister
const KACIS = { civi: 150, sacma: 105, testere: 62, dalga: 95, mayin: 120, mizrak: 105 };
// İyi botun yükseltme önceliği: önce silaha özel ikisi, sonra genel sıra (botu yazanın tahmini; ölçüm değil)
const ONCELIK_SILAH = { civi: ['cok', 'sekme'], sacma: ['cok', 'patlama'], testere: ['cok', 'zincir'], dalga: ['cok', 'zehir'], mayin: ['cok', 'patlama'], mizrak: ['cok', 'zincir'] };
const ONCELIK_GENEL = ['cok', 'zincir', 'zehir', 'salgin', 'patlama', 'ikiz', 'kalkan', 'girdap', 'suru', 'sekme', 'buz', 'kirilma', 'hirs', 'kumar', 'ayna', 'iz', 'cam', 'diken', 'vampir', 'sabit'];
const oncelik = (w) => [...new Set([...(ONCELIK_SILAH[w] || []), ...ONCELIK_GENEL])];
const mesafeOrta = (G) => MESAFE_ORTA[G.w] || VARSAYILAN.mesafe;
const mesafeIyi = (G) => (MESAFE_IYI[G.w] || {})[G.rv.w] || mesafeOrta(G);
// Botların tanıdığı içerik: testin "oyundaki her şey burada var mı" denetimi için
const TANINAN = { silah: Object.keys(MESAFE_ORTA).filter((w) => MESAFE_IYI[w] && KACIS[w] && ONCELIK_SILAH[w]), yukseltme: ONCELIK_GENEL };

function yaz(inp, x, y) {
  const l = Math.hypot(x, y);
  if (l < 0.05) { inp.x = 0; inp.y = 0; } else { inp.x = x / l; inp.y = y / l; }
}

// Ortak "kuvvet alanı": tehlikeden kaç, hedefe yaklaş. A ayarları botun ne kadar şey gördüğünü belirler.
function alan(G, d, A) {
  const p = G.p;
  let x = 0, y = 0;
  const it = (o, k) => { const l = uz(p, o) || 1; x += ((p.x - o.x) / l) * k; y += ((p.y - o.y) / l) * k; };
  const kac = (KACIS[G.w] || VARSAYILAN.kacis) * A.kacis;
  let yakin = 0;
  for (const e of G.E) {
    if (e.dead || e.boss || e.kacan) continue; // altın koşucu vurmaz, ondan kaçılmaz
    const bos = uz(p, e) - e.r - p.r;
    const alanR = kac * (e.k === 'dev' ? 1.25 : 1);
    if (bos < alanR) { const k = 1 - Math.max(0, bos) / alanR; it(e, k * k * 2.2); yakin++; }
  }
  // Mermiler: iyi bot merminin yolunu hesaplar ve yana çekilir, orta bot yalnızca yakındakinden uzaklaşır
  for (const f of G.F) {
    const dx = p.x - f.x, dy = p.y - f.y, l = Math.hypot(dx, dy);
    if (l > A.mermiR) continue;
    if (A.ongoru) {
      const v2 = f.vx * f.vx + f.vy * f.vy || 1, tc = (dx * f.vx + dy * f.vy) / v2;
      if (tc < 0 || tc > 1.1) continue;
      const mx = dx - f.vx * tc, my = dy - f.vy * tc, m = Math.hypot(mx, my);
      const dar = f.r + p.r + 16;
      if (m > dar) continue;
      const k = 2.6 * (1 - tc / 1.1);
      if (m < 0.5) { const v = Math.sqrt(v2); x += (-f.vy / v) * k; y += (f.vx / v) * k; } else { x += (mx / m) * k; y += (my / m) * k; }
    } else if (l < 95) it(f, 1.1 * (1 - l / 95));
  }
  // Yerdeki tehlike alanları (yıldırım, bomba, ateş, birikinti, mayın, girdap) ve Fırtına arenasında düşecek yıldırımlar
  if (A.bolge) {
    for (const z of G.zone) { const l = uz(p, z); if (l < z.r + p.r + 22) it(z, 2.4); }
    for (const z of G.vurgu || []) { const l = uz(p, z); if (l < z.r + p.r + 18) it(z, 2.6); } // Azman'ın işaretlediği yer (sınırsız mod)
    for (const z of G.sky || []) { if (z.hit) continue; const l = uz(p, z); if (l < z.r + p.r + 18) it(z, 2.6); }
  }
  // Rakibin ve gölgesinin mızrak hattı: önceden görünür, hatta duran yana çekilir
  if (A.bolge && G.rv.w === 'mizrak') {
    const r = G.boss || G.vis;
    for (const [o, H] of r ? [[r, r.mz || []], ...[r.cl, r.cl2].map((c) => [c, c && c.aim != null ? [c.aim] : []])] : []) for (const a of H) {
      const dx = p.x - o.x, dy = p.y - o.y, on = dx * Math.cos(a) + dy * Math.sin(a), yan = dy * Math.cos(a) - dx * Math.sin(a);
      if (on < 0 || on > 400 || Math.abs(yan) > p.r + 18) continue;
      const s = yan < 0 ? -1 : 1; x += -Math.sin(a) * s * 3; y += Math.cos(a) * s * 3;
    }
  }
  // Sütunlar arenası: sütuna yapışma, yanından dolan
  if (A.bolge && G.ar === 'sutun') for (const q of G.obs || []) {
    const l = uz(p, q), bos = l - q.r - p.r;
    if (bos > 34) continue;
    const k = 1 - Math.max(0, bos) / 34, ux = (p.x - q.x) / (l || 1), uy = (p.y - q.y) / (l || 1);
    x += ux * k * 1.6; y += uy * k * 1.6;
    const yon = d.sutunYon || (d.sutunYon = d.rnd() < 0.5 ? -1 : 1); // hep aynı yandan dolan, kararsız kalma
    x += -uy * yon * k * 1.2; y += ux * yon * k * 1.2;
  }
  // Rakibin dalga halkası: iyi bot halkanın boşluğuna yürür
  if (A.halka) for (const r of G.fr) {
    if (r.hit) continue;
    const l = uz(p, r), fark = l - r.r;
    if (fark < -p.r || fark > 230) continue;
    let q = Math.atan2(p.y - r.y, p.x - r.x) - r.g; q = Math.atan2(Math.sin(q), Math.cos(q));
    if (Math.abs(q) < 0.45) continue; // zaten boşlukta
    const a = Math.atan2(p.y - r.y, p.x - r.x) + (q > 0 ? -1.5708 : 1.5708);
    x += Math.cos(a) * 3; y += Math.sin(a) * 3;
  }
  // Duvar ve köşe: sıkışmak ölümdür
  const kenar = A.duvar;
  if (kenar) {
    if (p.x < kenar) x += (1 - p.x / kenar) * 2.5; if (p.x > W - kenar) x -= (1 - (W - p.x) / kenar) * 2.5;
    if (p.y < kenar) y += (1 - p.y / kenar) * 2.5; if (p.y > W - kenar) y -= (1 - (W - p.y) / kenar) * 2.5;
  }
  const b = G.boss || G.vis;
  if (b && !b.dead) {
    // Rakip: silahın menzilinde kal, etrafında dön
    const ist = A.mesafe(G), l = uz(p, b) || 1, ux = (b.x - p.x) / l, uy = (b.y - p.y) / l;
    const r = kirp((l - ist) / 55, -1, 1) * A.rakipK;
    x += ux * r; y += uy * r;
    if (G.t > (d.donT || 0)) { d.don = d.rnd() < 0.5 ? -1 : 1; d.donT = G.t + 1.5 + d.rnd() * 2.5; }
    if (p.x < 110 || p.x > W - 110 || p.y < 110 || p.y > W - 110) { if (G.t > (d.duvarT || 0)) { d.don = -(d.don || 1); d.duvarT = G.t + 1.2; } }
    x += -uy * (d.don || 1) * A.donus; y += ux * (d.don || 1) * A.donus;
  } else {
    // Sürü evresi: çekim noktası, sonra XP
    // Sürpriz olaylar: hazine çemberine çekim noktası gibi girer, altın koşucunun peşinden silahının menziline kadar gider. Akın sürü gibidir, ayrıca davranmaz.
    const o = G.olay, av = o && o.e && !o.e.dead ? o.e : null, m = G.mag || (o && o.k === 'hazine' ? o : null);
    if (m && A.cekim) { const l = uz(p, m) || 1; const k = l < m.r * 0.5 ? 0.3 : A.cekim; x += ((m.x - p.x) / l) * k; y += ((m.y - p.y) / l) * k; }
    else if (av && A.cekim && yakin < 4) { const l = uz(p, av) || 1; if (l > (KACIS[G.w] || VARSAYILAN.kacis) * 0.75) { x += ((av.x - p.x) / l) * A.cekim; y += ((av.y - p.y) / l) * A.cekim; } }
    else if (A.xp && yakin < 3) {
      let en = null, ed = A.xpR;
      for (const g of G.gems) { if (g.m) continue; const l = uz(p, g); if (l < ed) { ed = l; en = g; } }
      if (en) { x += ((en.x - p.x) / (ed || 1)) * A.xp; y += ((en.y - p.y) / (ed || 1)) * A.xp; }
    }
    // Hiçbir şey yoksa ortaya doğru hafifçe süzül
    x += ((W / 2 - p.x) / W) * 0.25; y += ((W / 2 - p.y) / W) * 0.25;
  }
  return { x, y };
}

// ---------- Acemi: rastgele gezer, yalnızca dibine geleni fark eder, önüne gelen kartı alır ----------
const acemi = {
  ad: 'acemi', tepki: 24, // 0,4 saniyede bir karar
  basla: (G, rnd) => ({ rnd, yon: rnd() * 6.283, yonT: 0 }),
  yuru(G, inp, d, rnd) {
    const p = G.p;
    if (G.t > d.yonT) { d.yon = rnd() * 6.283; d.dur = rnd() < 0.18; d.yonT = G.t + 0.6 + rnd() * 1.6; }
    let x = d.dur ? 0 : Math.cos(d.yon), y = d.dur ? 0 : Math.sin(d.yon);
    let en = null, ed = 70;
    for (const e of G.E) { if (e.dead || e.boss || e.kacan) continue; const l = uz(p, e) - e.r; if (l < ed) { ed = l; en = e; } }
    if (en) { const l = uz(p, en) || 1; x += ((p.x - en.x) / l) * 1.6; y += ((p.y - en.y) / l) * 1.6; }
    const b = G.boss || G.vis;
    if (b && !b.dead) { const l = uz(p, b) || 1, ist = mesafeOrta(G); const k = l > ist + 80 ? 0.9 : l < ist - 60 ? -0.6 : 0; x += ((b.x - p.x) / l) * k; y += ((b.y - p.y) / l) * k; }
    if (p.x < 60) x += 1; if (p.x > W - 60) x -= 1; if (p.y < 60) y += 1; if (p.y > W - 60) y -= 1;
    yaz(inp, x, y);
  },
  sec: (G, teklif, d, rnd) => teklif[(rnd() * teklif.length) | 0],
};

// ---------- Orta: sürüden kaçar, çekim noktasına gider, elindeki yükseltmeyi büyütür ----------
const ORTA_AYAR = { kacis: 1, mermiR: 95, ongoru: false, bolge: true, halka: false, duvar: 110, cekim: 1.3, xp: 0.5, xpR: 190, rakipK: 1.1, donus: 0.55, mesafe: mesafeOrta };
const orta = {
  ad: 'orta', tepki: 15, // 0,25 saniye
  basla: (G, rnd) => ({ rnd }),
  yuru(G, inp, d) { const v = alan(G, d, ORTA_AYAR); yaz(inp, v.x, v.y); },
  sec(G, teklif, d, rnd) {
    const var_ = teklif.filter((k) => G.b[k]);
    const h = var_.length ? var_ : teklif;
    return h[(rnd() * h.length) | 0];
  },
};

// ---------- İyi: merminin yolunu görür, halkanın boşluğunu bulur, rakibe göre mesafe tutar, kombo kurar ----------
const IYI_AYAR = { kacis: 1.1, mermiR: 300, ongoru: true, bolge: true, halka: true, duvar: 150, cekim: 1.6, xp: 0.8, xpR: 300, rakipK: 1.4, donus: 0.75, mesafe: mesafeIyi };
const iyi = {
  ad: 'iyi', tepki: 9, // 0,15 saniye: hızlı bir insanın tepkisi, daha hızlısı insanüstü olurdu
  basla: (G, rnd) => ({ rnd }),
  yuru(G, inp, d) { const v = alan(G, d, IYI_AYAR); yaz(inp, v.x, v.y); },
  sec(G, teklif, d, rnd, yenidenCek) {
    const sira = oncelik(G.w), orta_ = sira.length / 2;
    // Tanımadığı yükseltmeyi sıranın ortasına koyar. Rakipte de olan yükseltme ona karşı %8 az vurur; sırada biraz geriye atar.
    const puan = (k) => { const i = sira.indexOf(k); return (i < 0 ? orta_ : i) + (G.rv.b[k] ? 2.5 : 0) - (G.b[k] ? 1.5 : 0); };
    let t = teklif;
    if (G.rer > 0 && Math.min(...t.map(puan)) > 5) t = yenidenCek();
    return [...t].sort((a, b) => puan(a) - puan(b))[0];
  },
};

// ---------- Yükseltme ölçümü için: orta bot gibi yürür, verilen yükseltmeyi (ve ön şartını) her gördüğünde alır, gerisini rastgele seçer ----------
const zorla = (hedef, onsart) => ({
  ad: hedef ? 'öncelik:' + hedef : 'rastgele seçim', tepki: orta.tepki, basla: orta.basla, yuru: orta.yuru,
  sec(G, teklif, d, rnd) {
    const sec = teklif[(rnd() * teklif.length) | 0]; // zar her durumda atılır, akış aynı kalsın
    if (!hedef) return sec;
    if (teklif.includes(hedef)) return hedef;
    if (onsart && !G.b[hedef] && !G.b[onsart] && teklif.includes(onsart)) return onsart;
    return sec;
  },
});

const BOTLAR = { acemi, orta, iyi };
// oyun: cekirdek.js'in oyundan okuduğu içerik (ön şartlar için)
function botBul(ad, oyun) {
  if (BOTLAR[ad]) return BOTLAR[ad];
  if (ad === 'rastgele') return zorla(null);
  if (ad.startsWith('zorla:')) { const h = ad.slice(6); return zorla(h, oyun && oyun.need[h]); }
  throw new Error('Bilinmeyen bot: ' + ad);
}
module.exports = { BOTLAR, botBul, zorla, TANINAN };
