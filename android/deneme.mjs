// APK'yı sanal telefonda dener: internetsiz açılış, dokunma, ses, geri düğmesi, kayıt, düello bağlantısı, kopyalama, yüz fotoğrafı, sıralama, güncelleme, tarayıcıdan uygulamaya geçiş.
// Kullanım: node android/deneme.mjs <hata ayıklanabilir apk> <ekran görüntüsü klasörü>   (adb'ye bağlı bir telefon ister)
// Güncelleme denemesi iki paket daha ister: YENI (aynı anahtar, bir büyük sürüm) ve YABANCI (başka anahtar) ortam değişkenleri.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
const [, , APK, EKRAN] = process.argv, PAKET = 'io.github.aterist.dunkuben.deneme', ANA = PAKET + '/io.github.aterist.dunkuben.Ana', ADRES = 'https://aterist.github.io/dunku-ben/';
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1 << 26 }), sh = k => adb('shell', k).trim();
const wait = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { if (c) console.log('  ok  ' + m); else { fails++; console.log('  FAIL ' + m); } };
const bekle = async (f, sn = 15) => { const son = Date.now() + sn * 1000; do { try { const y = await f(); if (y) return y; } catch { } await wait(250); } while (Date.now() < son); return null; };
mkdirSync(EKRAN, { recursive: true });
const cek = ad => writeFileSync(`${EKRAN}/${ad}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 26 }));

let ws, no = 0; const yanit = new Map();
async function baglan() { // uygulamanın sayfasına tarayıcı araçlarıyla bağlan
  ws?.close(); ws = null;
  const u = await bekle(async () => {
    const pid = sh(`pidof ${PAKET}`); if (!pid) return null;
    adb('forward', 'tcp:9222', 'localabstract:webview_devtools_remote_' + pid);
    return (await (await fetch('http://127.0.0.1:9222/json')).json()).find(s => s.url.startsWith(ADRES))?.webSocketDebuggerUrl;
  }, 60);
  if (!u) throw new Error('sayfaya bağlanılamadı');
  ws = new WebSocket(u);
  ws.onmessage = e => { const m = JSON.parse(e.data); yanit.get(m.id)?.(m); yanit.delete(m.id); };
  await new Promise((r, h) => { ws.onopen = r; ws.onerror = () => h(new Error('bağlantı hatası')); });
}
const js = async (k, dokunusla = false) => {
  const id = ++no, y = await Promise.race([new Promise(r => { yanit.set(id, r); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: k, returnByValue: true, awaitPromise: true, userGesture: dokunusla } })); }), wait(30000).then(() => { throw new Error('yanıt yok: ' + k); })]);
  if (y.result?.exceptionDetails) throw new Error(k + ': ' + (y.result.exceptionDetails.exception?.description || y.result.exceptionDetails.text));
  return y.result.result.value;
};
async function dokun(sec) { // gerçek parmak dokunuşu
  const [x, y] = await js(`(()=>{const e=document.querySelector(${JSON.stringify(sec)});const b=e.closest('.ek[hidden]');if(b){document.getElementById('ekB').hidden||document.getElementById('geriB').click();b.dataset.ek&&document.querySelector('[data-ac="'+b.dataset.ek+'"]').click()}e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return[(r.x+r.width/2)*devicePixelRatio,(r.y+r.height/2)*devicePixelRatio]})()`);
  await wait(300); sh(`input tap ${Math.round(x)} ${Math.round(y)}`); await wait(500);
}
const geri = () => sh('input keyevent BACK');
const onde = () => sh('dumpsys activity activities | grep -m1 -E "topResumedActivity|mResumedActivity"');
const ac = (...e) => sh(['am start -W -n', ANA, ...e].join(' '));
// Ana ekrana çık, sonra Android'in bellek açmak için yaptığı gibi uygulamayı arka planda öldür
const oldur = () => { sh('input keyevent HOME; sleep 1.5'); const pid = sh(`pidof ${PAKET}`); sh(`run-as ${PAKET} kill -9 ${pid}; sleep 1`); if (sh(`pidof ${PAKET} || true`).split(' ').includes(pid)) throw new Error('uygulama kapanmadı'); };
const menude = async () => {
  await baglan(); await bekle(() => js('window.__t&&__t.mode==="menu"'));
  // Sanal telefon ilk kareyi yazılımla çizerken ekran 5-15 sn donabiliyor, oysa sayfa çoktan yanıt veriyor. O arada basılan tuşu Android "uygulama yanıt vermiyor" deyip
  // iptal ediyor: ilk dokunuş kayboluyordu. Kareler düzenli akana dek beklenir
  if (!await bekle(() => js('new Promise(r=>{let n=0,s=performance.now();const f=t=>{n=t-s<250?n+1:0;s=t;n>5?r(true):requestAnimationFrame(f)};requestAnimationFrame(f)})'), 40)) console.log('     ekran düzenli çizmeye başlamadı');
};
const durumYaz = async () => { console.log('     önde: ' + onde() + '\n     sayfa: ' + await js('document.visibilityState+", "+__t.mode+", "+document.getElementById("faceMsg").textContent').catch(e => e.message)); return false; };
// Seçilen resim açılmazsa nedeni kalsın: dosya okunabiliyor mu, çözülebiliyor mu, telefon ne yazmış
const resimIzle = () => js('document.addEventListener("change",e=>{if(e.target.files)window.__secilen=e.target.files[0]},{capture:true,once:true})');
const resimYaz = async () => { await durumYaz(); console.log('     dosya: ' + await js('(async()=>{const f=window.__secilen,de=e=>e.name+" "+e.message;if(!f)return"sayfaya dosya gelmedi";const o=await f.arrayBuffer().then(b=>b.byteLength+" bayt okundu",de),c=await createImageBitmap(f).then(b=>b.width+"x"+b.height+" açıldı",de);return[f.type,f.size,o,c].join(", ")})()').catch(e => e.message)
  + '\n' + sh(`logcat -d -b main,system | grep -iE "photopicker|MediaProvider|PickerUri|chromium|FileNotFound|SecurityException|EACCES|skia" | tail -25 || true`)); return false; };
const baglantiyla = u => sh(`am start -W -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d '${u}' -p ${PAKET}`);
// Ekrandaki bir düğmeyi adıyla ya da kimliğiyle bulup basar (galeri ve kamera uygulaması için)
async function uiBas(re, sn = 15) {
  return bekle(() => { const x = sh('uiautomator dump /sdcard/u.xml > /dev/null; cat /sdcard/u.xml'), d = x.split('<node').find(n => re.test(n)), m = d && /bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(d);
    if (!m) return null; console.log('     basılan: ' + ['resource-id', 'text', 'content-desc'].map(k => (new RegExp(` ${k}="([^"]*)"`).exec(d) || [])[1]).join(' | ')); sh(`input tap ${(+m[1] + +m[3]) >> 1} ${(+m[2] + +m[4]) >> 1}`); return true; }, sn);
}

// Güncelleme. Önce GitHub'daki gerçek son sürümle: deneme paketinin sayısı küçük, adı ayrı olduğu için tuş çıkmalı, inen dosya kurulmamalı.
// Sonra bilgisayardaki sunucuyla: kopan indirme, dolu telefon, yabancı imza, run sürerken indirme, izin, vazgeçme ve gerçek kurulum.
async function guncelleme() {
  const SON = +/versionCode=(\d+)/.exec(sh(`dumpsys package ${PAKET}`))[1] + 1, KAPI = 8123, KAYNAK = `http://127.0.0.1:${KAPI}/releases/latest`;
  const durum = () => js('document.getElementById("guncelleB")?.dataset.d'), yazi = () => js('document.getElementById("guncelleB").innerText.replace(/\\n/g," | ")');
  const ol = (d, sn = 20) => bekle(async () => await durum() === d, sn), artik = () => sh(`run-as ${PAKET} ls cache`).split(/\s+/).filter(f => f.endsWith('.apk')).join();
  const ekranda = (re, sn = 10) => bekle(() => re.test(sh('uiautomator dump /sdcard/u.xml > /dev/null; cat /sdcard/u.xml')), sn);
  const bas = async () => { await bekle(() => js('!document.getElementById("guncelleB").disabled'), 20); await dokun('#guncelleB'); };
  // Android 14'ün sanal telefonunda Google Play Hizmetleri internete kavuşunca kendini yeniden başlatıyor, Android de onun yazı tipi hizmetini kullanan her uygulamayı
  // "depends on provider ... in dying proc" diye kapatıyor: deneme yarıda kalıyordu. Orada yalnızca o yazı tipi hizmeti kapatılır (kurulumu denetleyen bölümü açık kalmalı).
  if (!process.env.KISA) {
    adb('root'); await wait(3000); adb('wait-for-device');
    console.log('     ' + sh('pm disable com.google.android.gms/.fonts.provider.FontsProvider'));
    adb('unroot'); await wait(3000); adb('wait-for-device');
  }
  console.log('Yeni sürüm: GitHub');
  sh('svc wifi enable; svc data enable');
  sh(`am force-stop ${PAKET}`); ac(); await menude();
  ok(await bekle(() => js('!!document.getElementById("guncelleB")'), 90), 'yeni sürüm varken ana ekranda "Güncelle" tuşu çıkar (' + await yazi().catch(() => 'yok') + ')');
  cek('guncelle-1');
  await bas(); ok(await ol('bozuk', 60) && !artik(), 'gerçek yayın yönlendirmeyle indi, bu paketin sürümü olmadığı için kurulmadı (' + await yazi() + ')'); cek('guncelle-2-baska-paket');
  sh('svc wifi disable; svc data disable'); await bekle(() => sh('dumpsys connectivity').includes('Active default network: none'), 30); await wait(1000);
  await bas(); ok(await ol('ag', 60) && await js('__t.mode') === 'menu', 'internet yokken söyledi, oyun açık kaldı (' + await yazi() + ')'); cek('guncelle-3-internet-yok');

  const kurulumYaz = () => { console.log('     önde: ' + onde() + '\n     ekranda: ' + [...sh('uiautomator dump /sdcard/u.xml > /dev/null; cat /sdcard/u.xml').matchAll(/ text="([^"]+)"/g)].map(m => m[1]).join(' | ') + '\n' + sh('logcat -d | grep -iE "PackageManager|PackageInstaller|verif" | tail -30 || true')); return false; };
  console.log('Yeni sürüm: indirme'); // buradan sonra telefonun interneti kapalı, sunucuya kabloyla ulaşılıyor
  const iyi = readFileSync(process.env.YENI), yabanci = readFileSync(process.env.YABANCI); let kip = 'iyi', inen = 0, sorulan = 0;
  const sunucu = createServer(async (i, y) => {
    sorulan++;
    if (i.url === '/releases/latest') return y.writeHead(302, { Location: `http://127.0.0.1:${KAPI}/releases/tag/v1.0.${SON}` }).end();
    if (i.url === '/releases/latest/download/Dunku-Ben.apk') return y.writeHead(302, { Location: '/dosya' }).end();
    if (i.url !== '/dosya') return y.writeHead(404).end();
    inen++; const d = kip === 'yabanci' ? yabanci : iyi;
    y.writeHead(200, { 'Content-Length': kip === 'dolu' ? 1e12 : d.length });
    if (kip === 'dolu') return y.flushHeaders();
    const parca = Math.ceil(d.length / 20), son = kip === 'kopuk' ? 8 : 20;
    for (let n = 0; n < son; n++) { y.write(d.subarray(n * parca, (n + 1) * parca)); if (kip !== 'iyi') await wait(kip === 'yavas' ? 500 : 50); }
    if (kip === 'kopuk') y.destroy(); else y.end();
  });
  await new Promise(r => sunucu.listen(KAPI, '127.0.0.1', r)); // adb komutları beklerken sunucu açılamaz, uygulama ondan önce sormasın
  const kaynakla = async () => { sh(`am force-stop ${PAKET}`); ac('--es', 'kaynak', KAYNAK); await menude(); if (!await bekle(() => js('!!document.getElementById("guncelleB")'), 20)) throw new Error(`Güncelle tuşu çıkmadı (sunucuya ${sorulan} istek geldi)`); };
  try {
    adb('reverse', `tcp:${KAPI}`, `tcp:${KAPI}`); await kaynakla();
    kip = 'kopuk'; await bas(); ok(await ol('ag') && !artik(), 'yarıda kopan indirme söylendi, yarım dosya kalmadı');
    kip = 'dolu'; await bas(); ok(await ol('yer') && !artik(), 'telefonda yer yokken söyledi (' + await yazi() + ')');
    kip = 'yabanci'; await bas(); ok(await ol('bozuk') && !artik(), 'başka anahtarla imzalı dosya kurulmadı (' + await yazi() + ')');
    kip = 'yavas'; await bas(); ok(await bekle(() => js('document.getElementById("guncelleB").disabled&&/[1-9]\\d?/.test(document.querySelector("#guncelleB b").textContent)'), 10), 'inerken yüzde görünüyor (' + await yazi() + ')'); cek('guncelle-4-iniyor');
    await js('__t.start("civi")'); ok(await ol('hazir', 30), 'run sürerken indirme bitti'); await wait(2000);
    ok(await js('__t.mode!=="menu"') && onde().includes(PAKET) && !await ekranda(/permission_primary|android:id\/button1/, 1), 'süren run bölünmedi');

    console.log('Yeni sürüm: izin');
    kip = 'iyi'; const once = inen; await kaynakla(); await bas();
    ok(await ekranda(/bir kez izin ister|permission once/) && inen === once, 'inmiş dosya yeniden inmedi, izin anlatıldı'); cek('guncelle-5-izin');
    ok(await uiBas(/text="(Sonra|Later|SONRA|LATER)"/) && await ol('izin'), 'sonraya bırakılınca tuş izin gerektiğini söylüyor (' + await yazi() + ')');
    const izinSayfasi = async () => { await bas(); return await uiBas(/text="(İzin sayfasını aç|Open permission page|İZİN SAYFASINI AÇ|OPEN PERMISSION PAGE)"/) && await bekle(() => !onde().includes(PAKET + '/'), 8); };
    ok(await izinSayfasi(), 'Android\'in izin sayfası açıldı'); await wait(1000); cek('guncelle-6-izin-sayfasi');
    geri(); ok(await bekle(() => onde().includes(PAKET + '/'), 8) && await ol('izin') && await js('__t.mode') === 'menu', 'izin verilmeden dönülünce oyun açık, tuş yeniden denenebiliyor');
    const kimlik = await js('__t.S.id'); await js('localStorage.guncelleme_denemesi="duruyor"');
    await izinSayfasi(); await uiBas(/text="Allow from this source"/); await wait(1500); geri();
    const KUR = /text="(Update|UPDATE|Install|INSTALL)"/;
    ok(await ekranda(KUR, 20) && inen === once, 'izin verilip dönülünce kurulum ekranı kendiliğinden geldi, yeniden inmedi'); cek('guncelle-7-kurulum');

    console.log('Yeni sürüm: kurulum');
    await uiBas(/text="(Cancel|CANCEL)"/); ok(await bekle(() => onde().includes(PAKET + '/'), 10), 'kurulumdan vazgeçilince oyuna dönüldü');
    await baglan(); ok(await ol('hazir') && await js('__t.mode') === 'menu', 'tuş kurmaya hazır bekliyor (' + await yazi() + ')'); cek('guncelle-8-vazgecti');
    await bas(); ok(await uiBas(KUR), 'yeniden dokununca kurulum ekranı geldi');
    ok(await bekle(() => sh(`dumpsys package ${PAKET}`).includes(`versionCode=${SON} `), 90) || kurulumYaz(), 'yeni sürüm eskisinin üzerine kuruldu'); await wait(1500); cek('guncelle-9-kuruldu');
    ok(await uiBas(/text="(Open|OPEN)"/), 'kurulumdan sonra "Aç" düğmesi ekranda'); await menude();
    ok(await js('document.getElementById("surum").textContent') === 'v1.0.' + SON, 'yeni sürüm açıldı'); cek('guncelle-10-yeni');
    ok(await js('__t.S.id') === kimlik && await js('localStorage.guncelleme_denemesi') === 'duruyor', 'kayıtlar duruyor');
    ok(await bekle(() => !artik(), 10), 'kurulan dosya telefondan silindi');
  } finally { sunucu.close(); sunucu.closeAllConnections(); sh('svc wifi enable; svc data enable'); }
}

// Oyun alanı ekranın ucundan ucuna, yazılar ve düğmeler kameranın kapattığı kenarın dışında. kenar: kapanan kenarın değişkeni (ku üst, ky yan)
async function kesik(ad, kimler, kenar) {
  const y = JSON.parse(await js(`(()=>{const k=n=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--'+n)),u=k('ku'),y=k('ky');return JSON.stringify({ku:u,ky:y,sayfa:[innerWidth,innerHeight],telefon:[screen.width,screen.height],
    altinda:${JSON.stringify(kimler)}.filter(i=>{const r=document.getElementById(i).getBoundingClientRect();return r.width&&(r.top<u||r.left<y||r.right>innerWidth-y)})})})()`));
  console.log('     ' + ad + ' ' + JSON.stringify(y));
  ok(y[kenar] > 10 && [0, 1].every(i => Math.abs(y.sayfa[i] - y.telefon[i]) <= 1) && !y.altinda.length, ad + ': sayfa kameranın altından ekranın ucuna uzanıyor, düğmeler kameranın dışında');
}

// Sıralamaya gerçekten katılır ve çıkar. Oyunun kullandığı gerçek sunucuda dener, kendi kaydını siler
async function siralama() {
  console.log('İnternet varken sıralama');
  sh('svc wifi enable; svc data enable');
  for (const a of ['liste.dunku-ben.workers.dev', 'dunku-ben-liste.pages.dev']) ok(await bekle(() => js(`fetch("https://${a}/liste",{signal:AbortSignal.timeout(8000)}).then(y=>y.status===200)`), 90), 'uygulama sıralama sunucusuna ulaştı: ' + a);
  const durum = () => js('document.getElementById("topMe").textContent+" | "+document.getElementById("topMsg").textContent');
  try {
    await js('document.getElementById("ekB").hidden||document.getElementById("geriB").click()'); await wait(600); await dokun('[data-ac=sira]'); await js('document.getElementById("topN").value="Deneme"'); await wait(1500);
    await dokun('#topJ');
    ok(await bekle(() => js('/^[0-9a-f]{16}$/.test(JSON.parse(localStorage.dunkuben_sira).liste?.k||"")&&!document.getElementById("topX").hidden'), 20), 'uygulamadan listeye katılındı (' + await durum() + ')'); cek('12-siralama');
  } finally {
    await js('document.activeElement?.blur()'); await wait(800);
    await js('document.getElementById("topX").click()'); await wait(300); await js('document.getElementById("topX").click()');
    ok(await bekle(() => js('!JSON.parse(localStorage.dunkuben_sira).liste'), 20), 'listeden çıkıldı, deneme kaydı silindi (' + await durum() + ')');
  }
}

// Telefonun kendi tarayıcısında: onaysız bağlantı tarayıcıda açılır, sayfadaki "Uygulamada aç" tuşu uygulamaya düelloyla geçer. Sayfa siteden değil bu klasörden gelir, içinde yalnızca paketin adı değişir
async function tarayici() {
  console.log('Tarayıcıdan uygulamaya');
  const CH = 'com.android.chrome', dizge = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), ac = u => sh(`am start -W -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d '${u}'`);
  const kod = await js('(()=>{const id=__t.S.id,n=__t.S.name;__t.S.id="abc123";__t.S.name="Ali";const k=__t.enc({w:"sacma",b:{zehir:2,buz:1},gen:3,hp:3000});__t.S.id=id;__t.S.name=n;return k})()');
  sh(`pm grant ${CH} android.permission.POST_NOTIFICATIONS || true; echo "chrome --disable-fre --no-first-run --no-default-browser-check" > /data/local/tmp/chrome-command-line; am set-debug-app --persistent ${CH}; am force-stop ${CH}; am force-stop ${PAKET}`);
  console.log('     tarayıcı ' + (/versionName=(\S+)/.exec(sh(`dumpsys package ${CH}`)) || [])[1]);
  const baglar = sh(`pm get-app-links ${PAKET}`); console.log('     ' + baglar.replace(/\s+/g, ' ')); ok(/aterist\.github\.io: \S+/.test(baglar) && !/aterist\.github\.io: verified/.test(baglar), 'Android bu sitenin bağlantılarını doğrulamaya alıyor, başka anahtarla imzalı deneme paketine onay vermiyor');
  ac(ADRES); ok(await bekle(() => onde().includes(CH), 20), 'onay verilmemişken Android bağlantıyı uygulamada değil tarayıcıda açıyor (' + onde() + ')');
  // Sayfaya bağlan, oyunu bu klasördeki dosyayla değiştir. paket: sayfanın aradığı uygulama
  let paket = PAKET;
  const sayfa = async () => {
    const u = await bekle(async () => { adb('forward', 'tcp:9223', 'localabstract:chrome_devtools_remote'); return (await (await fetch('http://127.0.0.1:9223/json')).json()).find(s => s.type === 'page' && s.url.startsWith(ADRES))?.webSocketDebuggerUrl; }, 60);
    if (!u) throw new Error('tarayıcıya bağlanılamadı');
    ws?.close(); ws = new WebSocket(u);
    const w = ws, yolla = (method, params = {}) => new Promise(r => { const id = ++no; yanit.set(id, r); w.send(JSON.stringify({ id, method, params })); });
    w.onmessage = e => { const m = JSON.parse(e.data); yanit.get(m.id)?.(m); yanit.delete(m.id);
      if (m.method === 'Fetch.requestPaused') yolla('Fetch.fulfillRequest', { requestId: m.params.requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'text/html; charset=utf-8' }], body: Buffer.from(dizge.replace("UYG='io.github.aterist.dunkuben'", `UYG='${paket}'`)).toString('base64') }); };
    await new Promise((r, h) => { w.onopen = r; w.onerror = () => h(new Error('bağlantı hatası')); });
    await yolla('Page.enable'); await yolla('Fetch.enable', { patterns: [{ urlPattern: ADRES + '*', resourceType: 'Document' }] });
    return yolla;
  };
  const tus = () => js('document.querySelectorAll(".uyg").length'), duello = () => js('window.__t&&__t.D&&__t.D.name==="Ali"');
  const bas = async (yolla, sec) => { const [x, y] = await js(`(()=>{const e=document.querySelector(${JSON.stringify(sec)});e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()`); await wait(500); yolla('Input.synthesizeTapGesture', { x, y }); };
  try {
    let y = await sayfa(); await y('Page.navigate', { url: ADRES + '?deneme#' + kod });
    ok(await bekle(duello, 30) && await js('location.hash') === '', 'tarayıcıda bağlantı düelloyu getirdi');
    ok(await bekle(async () => await tus() === 2, 15), 'tarayıcı uygulamanın yüklü olduğunu söyledi, düello kartında ve ana ekranda tuş var (' + await tus() + ')'); await wait(700); cek('13-tarayici-duello');
    const sigar = async (ad, sec) => { const o = JSON.parse(await js(`(()=>{const r=document.querySelector(${JSON.stringify(sec)}).getBoundingClientRect(),m=document.getElementById('menu'),b=document.getElementById('oynaB').getBoundingClientRect();return JSON.stringify({tus:[r.x,r.y,r.width,r.height].map(Math.round),ekran:[innerWidth,innerHeight],boy:[m.scrollWidth,m.scrollHeight],oyna:Math.round(b.bottom)})})()`));
      console.log('     ' + ad + ' ' + JSON.stringify(o)); ok(o.tus[0] >= 0 && o.tus[0] + o.tus[2] <= o.ekran[0] && o.tus[3] >= 44 && o.tus[3] <= 70 && o.boy[0] <= o.ekran[0] && o.oyna <= o.ekran[1], ad + ': tuş ekrana sığıyor, yana taşma yok'); };
    await js('document.querySelector("[data-boy=\\"0\\"]").click()'); await sigar('düello kartı', '#rival .uyg'); await js('document.getElementById("geriB").click()'); await wait(700); await sigar('ana ekran', '.ana .uyg'); cek('13a-tarayici-ana'); await js('document.getElementById("oynaB").click()'); await wait(500);
    await bas(y, '#rival .uyg'); ok(await bekle(() => onde().includes(PAKET + '/'), 60), 'tuşa dokununca uygulama açıldı (' + onde() + ')');
    await baglan(); ok(await bekle(duello, 20), 'düello uygulamaya geçti'); await wait(700); cek('13b-uygulamada');
    ok(await tus() === 0 && await js('!navigator.getInstalledRelatedApps'), 'uygulamanın içinde bu tuş yok');

    paket = PAKET + '.yok'; sh(`am start -W -n ${CH}/com.google.android.apps.chrome.Main`); y = await sayfa(); await y('Page.navigate', { url: ADRES + '?yok#' + kod });
    ok(await bekle(duello, 30), 'uygulama yüklü değilken de bağlantı düelloyu getirdi'); await wait(4000); ok(await tus() === 0, 'uygulama yüklü değilse tuş çıkmıyor'); cek('13c-tarayici-yuklu-degil');
    // Tuş çıktıktan sonra uygulama silinmiş olsa: tarayıcının yanıtı "yüklü" diye değiştirilir
    await y('Page.addScriptToEvaluateOnNewDocument', { source: `navigator.getInstalledRelatedApps=()=>Promise.resolve([{platform:'play',id:'${paket}'}])` });
    await y('Page.navigate', { url: ADRES + '?silindi#' + kod }); ok(await bekle(async () => await js('location.search') === '?silindi' && await tus() === 2, 30), 'silinmiş uygulama için tuş hazır'); await js('document.querySelector("[data-boy=\\"0\\"]").click()'); await wait(300); await bas(y, '#rival .uyg');
    ok(await bekle(() => js('location.search===""'), 40) && await bekle(duello, 20) && onde().includes(CH), 'uygulama açılamazsa tarayıcı oyuna düelloyla dönüyor (' + await js('location.href') + ')');

    sh(`pm set-app-links-user-selection --user 0 --package ${PAKET} true aterist.github.io`); sh(`am force-stop ${PAKET}`);
    ac(ADRES + '#' + kod); ok(await bekle(() => onde().includes(PAKET + '/'), 60), 'telefonun ayarından onay verilince bağlantı doğrudan uygulamada açılıyor'); await baglan(); ok(await bekle(duello, 20), 'düello da geldi');
  } finally { cek('13d-son'); sh(`am clear-debug-app; am force-stop ${CH}`); }
}

try {
  if (process.env.KISA) { // daha yeni Android'de yalnızca sıralama, güncelleme ve tarayıcıdan geçiş denenir
    adb('install', '-r', APK); sh('settings put secure immersive_mode_confirmations confirmed'); ac(); await menude();
    console.log('     tarayıcı: ' + await js('navigator.userAgent.match(/Chrome\\/[0-9.]+/)[0]'));
    await siralama(); await guncelleme(); await tarayici(); bitir();
  }
  console.log('İnternetsiz ilk açılış');
  adb('install', '-r', APK);
  sh('cmd overlay enable com.android.internal.display.cutout.emulation.tall'); await wait(12000); // telefon ayar değişince uygulamalarını yeniden başlatır, durulması beklenir; denemenin tamamı üst ortası kamerayla kapalı bir ekranda geçer
  sh('settings put global window_animation_scale 0; settings put secure immersive_mode_confirmations confirmed');
  sh('svc wifi disable; svc data disable'); await wait(3000);
  ok(/Unreachable|unreachable|100% packet loss|bad address/i.test(sh('ping -c 1 -W 2 8.8.8.8 2>&1 || true')), 'telefonda internet yok');
  ac(); await baglan();
  ok(await bekle(() => js('window.__t&&__t.mode==="menu"')), 'oyun menüsü açıldı');
  const t0 = Date.now(), cizim = await bekle(() => js('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))'), 60); // yeni açılmış sanal telefonda ilk çizim sayfayı 10 saniyeyi aşkın meşgul edebiliyor
  ok(cizim, 'ilk ekran çizildi (' + ((Date.now() - t0) / 1000).toFixed(1) + ' sn)');
  ok(await js('location.href') === ADRES, 'adres oyunun kendi adresi');
  const yaziTipi = () => js('[...document.fonts].filter(f=>f.status==="loaded").map(f=>f.family.replace(/"/g,"")).join()');
  ok(await bekle(async () => { const y = await yaziTipi(); return /Rubik/.test(y) && /Unbounded/.test(y); }, 45), 'oyunun yazı tipleri internetsiz yüklendi');
  console.log('     yazı tipleri: ' + await js('document.readyState+" "+document.fonts.status+" "+[...document.fonts].map(f=>f.family+f.weight+":"+f.status).join()'));
  ok(await bekle(() => js('new Promise(r=>{let n=0;const s=performance.now(),f=()=>++n<30?requestAnimationFrame(f):r(performance.now()-s<5000);f();setTimeout(()=>r(false),6000)})'), 45), 'ekran akıcı çiziliyor');
  console.log('     tarayıcı: ' + await js('navigator.userAgent.match(/Chrome\\/[0-9.]+/)[0]') + ', ekran ' + await js('innerWidth+"x"+innerHeight+" (telefon "+screen.width+"x"+screen.height+")"'));
  await wait(1000); cek('1-menu');
  await kesik('dik ekran, menü', ['langB', 'oynaB'], 'ku');
  ok(await js('getComputedStyle(document.getElementById("apkB")).display') === 'none', 'APK indirme tuşu uygulamada gizli');

  console.log('Oynama ve geri düğmesi');
  for (const [i, k] of ['duello', 'sira', 'yuz', 'hikaye', 'ansiklopedi', 'gecmis', 'nasil', 'ayar', 'gorus'].entries()) {
    await dokun(`[data-ac=${k}]`); const acti = await js(`!document.querySelector('.ek[data-ek=${k}]').hidden&&document.querySelector('.ana').hidden`); if (i % 2 === 0) cek('1' + 'abcdefgij'[i] + '-' + k);
    geri(); ok(acti && await bekle(() => js('!document.querySelector(".ana").hidden'), 5) && onde().includes(PAKET), `${k} tuşu ekranını açtı, geri düğmesi ana ekrana döndü`); await wait(500);
  }
  // Yabancı ilk Oyna'da adını sorar; kutu gerçek klavyenin üstünde kalmalı
  // Sahne Türkçe denenir: ses kaydı yalnız Türkçede çalar, gerçek WebView onu çözebilmeli
  const cevir = await js('document.documentElement.lang!=="tr"'); if (cevir) await dokun('#langB'); await wait(500);
  await dokun('#oynaB'); ok(await bekle(() => js('!document.getElementById("yab").hidden&&document.getElementById("yab").dataset.e==="1"'), 6), 'Yabancı adını sordu'); await wait(1200); cek('1h-yabanci');
  ok(await js('__t.AUD.fx.yab===1&&!__t.AUD.fx.hece'), 'Yabancı kayıtla konuştu, mırıltıyla değil');
  // Dosyaların başlığı 2.38 ve 7.89 sn der; baştaki kodlama boşluğu atılınca sesin kendisi 2.33 ve 7.85 sn'dir
  await js('Promise.all([0,1].map(__t.yabKlip)).then(k=>window.__sure=k.map(b=>b.duration.toFixed(1)).join())'); ok(await bekle(() => js('window.__sure==="2.3,7.9"'), 10), 'telefon iki kaydı da eksiksiz çözdü (' + await js('window.__sure||"yok"') + ' saniye)');
  const ustte = i => js(`(()=>{const v=window.visualViewport,r=document.getElementById(${JSON.stringify(i)}).getBoundingClientRect();return r.height>0&&r.top>=0&&r.bottom<=Math.min(innerHeight,v?v.offsetTop+v.height:1e9)+1})()`);
  ok(await ustte('yabG') && await js('/listesinde bu adla/.test(document.getElementById("yabF").textContent)'), 'adın listede görüneceği yazıyor, Geç görünüyor');
  await dokun('#yabA'); await wait(1500); cek('1h2-yabanci-klavye'); ok(await ustte('yabA') && await ustte('yabT'), 'klavye açıkken soru ve ad kutusu görünüyor');
  console.log('     klavye açıkken görünen yükseklik ' + await js('Math.round(visualViewport.height)+", dar "+(document.getElementById("yab").dataset.dar||"-")'));
  await js('__t.YABS.oku=60000'); sh('input text C'); await wait(1200); cek('1h3a-yabanci-kisa');
  ok(await js('document.getElementById("yabU").textContent==="En az 2 harflik bir ad yaz."&&document.querySelector("#yabF button").disabled') && await ustte('yabU'), 'tek harfte uyarı klavyenin üstünde görünüyor, Söyle kapalı');
  sh('input text an'); await wait(400); await dokun('#yabF button'); await wait(600); cek('1h3-yabanci-cevap');
  ok(await js('__t.S.name==="Can"&&/^Can\\.\\.\\. /.test(document.getElementById("yabT").textContent)&&!__t.T.liste'), 'adı söyledi, sakladı, listeye yazmadı');
  ok(await js('__t.AUD.fx.yab===2'), 'ikinci cümle de kayıtla');
  geri(); ok(await bekle(() => js('document.getElementById("yab").hidden&&!document.querySelector(".ek[data-ek=silah]").hidden'), 5) && onde().includes(PAKET), 'geri düğmesi yalnız Yabancı\'yı kapattı'); await wait(700);
  cek('1h4-silah'); await dokun('#weps button');
  ok(await js('!document.getElementById("hik").hidden&&__t.mode==="menu"'), 'ilk silah seçiminde giriş hikâyesi geldi'); cek('1i-hikaye');
  geri(); ok(await bekle(() => js('document.getElementById("hik").hidden'), 5) && onde().includes(PAKET), 'geri düğmesi hikâyeyi kapattı'); await wait(500);
  await dokun('#weps button'); await dokun('#hikG');
  ok(await js('__t.mode') === 'play', 'hikâye geçilince run başladı');
  ok(await bekle(() => js('__t.ac&&__t.ac.state==="running"&&__t.ac.currentTime>0')), 'ses çalışıyor');
  const p0 = await js('__t.G.p.x'); sh('input swipe 250 750 450 750 1500');
  ok(await js('__t.G.p.x') > p0 + 20, 'sürükleyince oyuncu yürüdü');
  await wait(2500); if (await js('__t.mode') === 'level') await js('document.querySelector("#picks button").click()');
  const z0 = await js('__t.G.t'); await wait(3000); console.log('     3 saniyede oyun saati ' + (await js('__t.G.t') - z0).toFixed(2) + ' sn ilerledi'); cek('2-oyun');
  if (await js('__t.mode') === 'level') await js('document.querySelector("#picks button").click()');
  // İstatistik paneli: gerçek dokunuşla açılır, üstünden sürükleyince oyuncu yürür
  await js('(()=>{const G=__t.G;G.p.max=G.p.hp=9999;G.need=1e9;Object.assign(G.b,{zehir:1,zincir:2,patlama:1,kalkan:1,vampir:1})})()');
  ok(await js('document.getElementById("istL").hidden'), 'istatistik paneli küçülmüş geldi'); cek('2a-panel-kucuk');
  await dokun('#istB'); ok(await js('!document.getElementById("istL").hidden'), 'dokununca panel büyüdü');
  // En kalabalık an: liste dolu, rakip çubuğu, afiş, altı güç ve iki satır altyazı birlikte. Panel hiçbirine değmemeli
  const yer = async ad => {
    const y = JSON.parse(await js(`(()=>{const $=i=>document.getElementById(i),G=__t.G,o={vur:G.ist.vur,koru:G.ist.koru,can:G.ist.can},html=['istL','soz','banner','chips'].map(i=>[i,$(i).innerHTML]),gizli=['soz','bossbar'].map(i=>[i,$(i).hidden]);
      G.ist.vur={silah:123456,zehir:98765,zincir:54321,patlama:43210,salgin:32100,girdap:21000,kumar:9000,cam:8000};G.ist.koru={kalkan:1200,ustun:800,silah:300,ikiz:90};G.ist.can={damla:300,vampir:200,nefes:90,final:50};
      $('soz').innerHTML='<b>Dünkü sen:</b> <span>'+'Bugün daha iyisin sandın, '.repeat(3)+'</span>';$('banner').textContent='Rakibin seni yokluyor';$('chips').innerHTML='<span>Zincir Yıldırım 3</span>'.repeat(6);for(const[i]of gizli)$(i).hidden=false;__t.istAc(true);
      const r=e=>e.getBoundingClientRect(),p=r($('istL')),b=r($('istB')),q=document.createRange();q.selectNodeContents($('banner'));
      const kesis=(a,c)=>a.width&&c.width&&Math.min(a.right,c.right)-Math.max(a.left,c.left)>0&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>0;
      const kim={duraklat:r($('pauseB')),sure:r($('clock')),cubuk:r($('bossbar')),altyazi:r($('soz')),gucler:r($('chips')),afis:q.getBoundingClientRect()};
      const c={degen:Object.keys(kim).filter(k=>kesis(p,kim[k])||kesis(b,kim[k])),satir:$('istL').children.length,panel:[p.x,p.y,p.width,p.height].map(Math.round),dugme:[b.x,b.y,b.width,b.height].map(Math.round),ekran:[innerWidth,innerHeight],orta:kesis(p,{left:innerWidth/2-24,right:innerWidth/2+24,top:innerHeight/2-30,bottom:innerHeight/2+30,width:48}),kesik:[...$('istL').querySelectorAll('span')].filter(e=>e.scrollWidth>e.clientWidth).map(e=>e.textContent),altta:p.bottom>innerHeight};
      Object.assign(G.ist,o);for(const[i,h]of html)$(i).innerHTML=h;for(const[i,h]of gizli)$(i).hidden=h;__t.istAc(true);return JSON.stringify(c)})()`));
    console.log('     panel ' + JSON.stringify(y)); ok(!y.degen.length && !y.orta && !y.altta && !y.kesik.length, ad + ': dolu panel düğmelere, çubuğa, afişe, altyazıya ve güçlere değmiyor, karakteri örtmüyor');
  };
  await yer('dik ekran');
  await kesik('dik ekran, oyun', ['clock', 'pauseB', 'istB'], 'ku');
  await wait(12000); cek('2b-panel-acik');
  const pr = await js('(()=>{const r=document.getElementById("istL").getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2].map(v=>Math.round(v*devicePixelRatio))})()'), px = await js('__t.G.p.x');
  sh(`input swipe ${pr[0]} ${pr[1]} ${pr[0] + 200} ${pr[1]} 1200`); ok(Math.abs(await js('__t.G.p.x') - px) > 20 && await js('!document.getElementById("istL").hidden'), 'panelin üstünden sürükleyince oyuncu yürüdü, panel açık kaldı');
  await js('__t.G.t=Math.max(__t.G.t,150)'); await wait(900); cek('2c-panel-rakip');
  await js('document.querySelector("#pause [data-y=sari]").click()'); await wait(2500); cek('2d-panel-sari');
  await js('document.querySelector("#pause [data-y=kont]").click()'); await wait(400); cek('2e-panel-kontrast');
  sh('settings put system accelerometer_rotation 0; settings put system user_rotation 1'); await wait(2500); cek('2f-panel-yatay'); await yer('yatay ekran'); await kesik('yatay ekran, oyun', ['clock', 'pauseB', 'istB'], 'ky');
  sh('wm size 473x840'); await wait(2500); await yer('küçük telefon, yatay'); sh('settings put system user_rotation 0'); await wait(2500); await yer('küçük telefon, dik'); cek('2h-panel-kucuk-telefon');
  sh('wm size reset'); await wait(2500); await js('document.querySelector("#pause [data-y=beyaz]").click()');
  await js('(()=>{const G=__t.G;G.xp=G.need=1})()'); ok(await bekle(() => js('__t.mode==="level"'), 5), 'seviye ekranı açıldı'); await wait(500); cek('2g-seviye');
  // Altı yuva ile üç seçenek kaydırmadan görünmeli; küçük telefonda ölçü yalnız yazılır, resmi alınır
  const sev = () => js('(()=>{const q=s=>[...document.querySelectorAll(s)].map(e=>e.getBoundingClientRect()),y=q("#yuva li"),p=q("#picks button"),a=q("#yasB")[0];return JSON.stringify({yuva:y.length,ust:Math.round(y[0].top),secenekAlt:Math.round(p.at(-1).bottom),dugmeAlt:Math.round(a.bottom),ekran:innerHeight,tasan:y.some(r=>r.left<0||r.right>innerWidth)})})()').then(JSON.parse);
  const s1 = await sev(); console.log('     seviye ekranı ' + JSON.stringify(s1)); ok(s1.yuva === 6 && s1.ust >= 0 && s1.secenekAlt <= s1.ekran && !s1.tasan, 'altı yuva ve üç seçenek kaydırmadan ekranda');
  sh('wm size 473x840'); await wait(2500); console.log('     seviye ekranı, küçük telefon ' + JSON.stringify(await sev())); cek('2g2-seviye-kucuk-telefon'); sh('wm size reset'); await wait(2500);
  await js('__t.G.need=1e9;document.querySelector("#picks button").click()'); await dokun('#istB');
  geri(); ok(await bekle(() => js('__t.mode==="pause"'), 5), 'geri düğmesi run\'ı duraklattı'); cek('3-duraklat');
  await dokun('#pAyB'); ok(await js('!document.getElementById("pAyar").hidden'), 'duraklatmada ayarlar açıldı'); cek('3a-ayarlar');
  geri(); ok(await bekle(() => js('__t.mode==="pause"&&!document.getElementById("pAna").hidden'), 5), 'ayarlardayken geri: duraklatmaya döndü');
  geri(); await wait(1500); ok(!onde().includes(PAKET), 'duraklatılmışken geri: uygulama arka plana geçti');
  ac(); await wait(1000); ok(await js('__t.mode') === 'pause', 'dönünce run aynı yerde duruyor');
  await dokun('#resume'); ok(await js('__t.mode') === 'play', 'devam etti');
  sh('input keyevent HOME');
  ok(await bekle(() => js('__t.mode!=="play"'), 5), 'ana ekrana çıkınca run durdu'); ok(await bekle(() => js('__t.ac.state==="suspended"'), 5), 'arka planda ses sustu');
  ac(); ok(await bekle(() => js('__t.ac.state==="running"'), 5), 'dönünce ses geri geldi');
  await js('__t.mode==="level"&&document.querySelector("#picks button").click()'); if (await js('__t.mode') === 'play') { geri(); await wait(800); }
  await js('__t.G.t=Math.max(__t.G.t,25)'); // oyun 20 saniyeden kısa bırakılan run'ı geçmişe yazmaz
  await dokun('#quit'); ok(await js('__t.mode') === 'pause', 'bırakma tuşu önce sordu'); await dokun('#quit'); await bekle(() => js('!document.getElementById("end").hidden'), 5);
  geri(); ok(await bekle(() => js('__t.mode==="menu"'), 5), 'bitiş ekranında geri: menüye döndü');
  ok(await js('document.getElementById("surum").hasAttribute("data-deneme")&&!localStorage.dunkuben_oynama'), 'deneme paketinin run\'ı oyuncu sayacına yazılmadı');
  geri(); ok(await bekle(() => js('!document.querySelector(".ana").hidden'), 5), 'silah ekranında geri: ana ekrana döndü'); await wait(600);

  console.log('Bitiş ekranından listeye katılma');
  await js('(()=>{__t.start("civi");const G=__t.G;G.t=95;G.dmg.silah=G.ist.vur.silah=7400;G.p.inv=0;G.p.sh=0;__t.hurt(1e7,"Yürüyen")})()');
  ok(await bekle(() => js('!document.getElementById("end").hidden&&!!document.getElementById("eLB")&&!document.getElementById("eLB").hidden'), 8), 'listede olmayan oyuncuya düğme çıktı'); await wait(2500); cek('3b-bitis');
  await dokun('#eLB'); await wait(500); cek('3c-bitis-katil'); ok(await js('document.getElementById("eLN").value==="Can"&&!document.getElementById("eL").hidden&&document.getElementById("eLO").textContent.length>60'), 'Yabancı\'ya söylenen ad ve onay yazısı formda');
  await dokun('#eLN'); await wait(1500); cek('3d-bitis-klavye'); ok(await ustte('eLN'), 'klavye açıkken takma ad kutusu görünüyor');
  await js('document.activeElement.blur()'); await wait(900); await dokun('#eLV'); ok(await js('document.getElementById("eL").hidden&&!document.getElementById("eLB").hidden&&!__t.T.liste'), 'vazgeçince hiçbir şey yazılmadı');
  geri(); await bekle(() => js('__t.mode==="menu"'), 5); await wait(500); geri(); ok(await bekle(() => js('!document.querySelector(".ana").hidden'), 5), 'bitişten ana ekrana döndü'); await wait(600);
  if (cevir) await dokun('#langB'); await wait(500); // sonraki bölümler telefonun kendi dilinde

  console.log('Sınırsız mod ve beş sekme');
  ok(await ustte('snzA') && await js('(()=>{const a=document.getElementById("oynaB").getBoundingClientRect(),b=document.getElementById("snzA").getBoundingClientRect();return b.height>=44&&b.top>=a.bottom-1&&b.left>=0&&b.right<=innerWidth+1})()'), 'ana ekranda sınırsız modun tuşu Oyna\'nın altında, ekrana sığıyor'); cek('3e-ana');
  await dokun('[data-ac=sira]'); await wait(900);
  for (const t of ['skor', 'snz']) { await dokun(`[data-tur=${t}]`); await wait(900);
    ok(await js('(()=>{const B=[...document.querySelectorAll("#topT button")].map(b=>[b,b.getBoundingClientRect()]);return B.length===5&&B.every(([b,r],i)=>r.height>=44&&r.left>=0&&r.right<=innerWidth+1&&b.scrollWidth<=b.clientWidth+1&&B.every(([,q],j)=>j<=i||q.left>=r.right-1||q.top>=r.bottom-1))})()'), `beş sekme yan yana sığıyor, üst üste binmiyor, yazıları kesilmiyor (${t})`); cek('3f-sekme-' + t); }
  geri(); await bekle(() => js('!document.querySelector(".ana").hidden'), 5); await wait(600);
  await dokun('#snzA'); await wait(900); ok(await js('!!__t.D&&!!__t.D.snz'), 'tuş modun silah ekranını açtı'); cek('3g-silah');
  await js('(()=>{__t.start("civi");const G=__t.G;G.t=395;G.p.max=G.p.hp=1e5;G.need=1e9;__t.spawn("azman",0,{x:G.p.x+90,y:G.p.y-150});G.E[G.E.length-1].cd=.2})()');
  await bekle(() => js('__t.G.vurgu.length>0'), 20); cek('3h-oyun'); ok(await js('__t.G.snz&&!__t.G.boss&&/^6:/.test(document.getElementById("clock").textContent)'), 'mod oynanıyor, saat dayanılan süreyi gösteriyor');
  await js('(()=>{const G=__t.G;G.p.inv=0;G.p.sh=0;__t.hurt(1e7,"Azman")})()'); ok(await bekle(() => js('!document.getElementById("end").hidden&&!document.getElementById("eSend").hidden'), 8), 'bitiş ekranı açıldı'); await wait(2500); cek('3i-bitis');
  geri(); await bekle(() => js('__t.mode==="menu"'), 5); await wait(500); if (await js('!!document.querySelector(".ana").hidden')) geri(); ok(await bekle(() => js('!document.querySelector(".ana").hidden&&!__t.D'), 5), 'moddan ana ekrana döndü'); await wait(600);

  console.log('Kayıt');
  await dokun('#langB'); const dil = await js('document.documentElement.lang'), kimlik = await js('__t.S.id'), gecmis = await js('__t.S.hist.length');
  const durum = `[__t.S.id===${JSON.stringify(kimlik)},__t.S.hist.length,document.documentElement.lang].join()`;
  ok(gecmis > 0, 'biten run geçmişe yazıldı');
  await wait(500); oldur(); ac(); await menude();
  const simdi = await js(durum); ok(simdi === ['true', gecmis, dil].join(), 'değişiklikten hemen sonra ana ekrana çıkılıp uygulama bellekten atılınca kayıt duruyor (' + simdi + ')');

  console.log('Düello bağlantısı');
  const kod = await js('(()=>{const id=__t.S.id,n=__t.S.name;__t.S.id="abc123";__t.S.name="Ali";const k=__t.enc({w:"sacma",b:{zehir:2,buz:1},gen:3,hp:3000});__t.S.id=id;__t.S.name=n;return k})()');
  baglantiyla(ADRES + '#' + kod); ok(await bekle(() => js('__t.D&&__t.D.name==="Ali"'), 8), 'uygulama açıkken bağlantı düelloyu getirdi');
  ok(await js('location.hash') === '', 'adres temizlendi'); cek('4-duello');
  await kesik('düellonun boyu sorulurken', ['boyT'], 'ku');
  ok(await js('[...document.querySelectorAll("#boy button:not([hidden])")].every(b=>{const r=b.getBoundingClientRect();return r.height>=48&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})'), 'iki seçenek de ekrana sığıyor');
  await dokun('[data-boy="1"]'); ok(await js('document.getElementById("boy").hidden&&__t.D.kisa===1'), 'kısa ve hızlı düello seçildi'); cek('4b-duello-kisa');
  await dokun('#leave'); ok(await js('!__t.D'), 'düellodan çıkıldı');
  sh(`am force-stop ${PAKET}`); baglantiyla(ADRES + '#' + kod); await baglan();
  ok(await bekle(() => js('window.__t&&__t.D&&__t.D.name==="Ali"')), 'uygulama kapalıyken bağlantı düelloyla açtı');
  await wait(1500); geri(); ok(await bekle(() => js('document.getElementById("boy").hidden&&__t.D&&!__t.D.kisa'), 8) && onde().includes(PAKET), 'geri düğmesi soruyu kapatır, düello tam kalır');
  await js('document.getElementById("leave").click()');
  oldur(); ac(); await menude(); await wait(500);
  ok(await js('!__t.D'), 'Android uygulamayı bellekten atınca bırakılan düello geri gelmedi');

  console.log('Kopyala ve yapıştır');
  await js('(()=>{__t.S.rival={w:"civi",b:{zehir:1},gen:1,hp:3000};const e=document.getElementById("nick");e.value="Deneme";e.dispatchEvent(new Event("input"));document.getElementById("toMenu").click()})()');
  await dokun('#sendB'); const yazi = await js('document.getElementById("sendB").textContent');
  ok(/Kopyalandı|Copied/.test(yazi) && !await js('!!document.querySelector("textarea.out")'), 'meydan okuma panoya kopyalandı (' + yazi + ')');
  await dokun('#code'); await wait(1500); cek('5-klavye');
  ok(await js('(()=>{const r=document.getElementById("code").getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>=0})()'), 'klavye açıkken yazı kutusu görünüyor');
  sh('input keyevent 279'); ok(await bekle(() => js('__t.D&&__t.D.mine'), 5), 'panodaki bağlantı kutuya yapışınca oyun tanıdı');
  await js('document.activeElement.blur();document.getElementById("leave")?.click()'); await wait(800);

  console.log('Yüz fotoğrafı');
  cek('6-resim'); sh('mkdir -p /sdcard/Pictures');
  adb('push', `${EKRAN}/6-resim.png`, '/sdcard/Pictures/deneme-yuz.png'); sh('am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Pictures/deneme-yuz.png > /dev/null'); await wait(2000);
  await resimIzle(); await dokun('#pickB'); ok(await bekle(() => !onde().includes(PAKET), 8), 'galeri seçici açıldı'); await wait(2500); cek('7-galeri');
  let secildi = false; for (let i = 0; i < 4 && !secildi; i++) secildi = await uiBas(/deneme-yuz|Photo taken|content-desc="[^"]*(photo|Photo|image|Image)[^"]*"[^>]*clickable="true"|thumbnail/) && await bekle(() => onde().includes(PAKET), 6);
  if (!secildi) cek('7-galeri-kaldi'); ok(secildi, 'galeriden resim seçildi');
  ok(await bekle(() => js('!document.getElementById("face").hidden'), 15) || await resimYaz(), 'seçilen resim kırpma ekranına geldi'); await wait(500); cek('8-kirpma');
  geri(); ok(await bekle(() => js('document.getElementById("face").hidden'), 5) && onde().includes(PAKET), 'geri düğmesi kırpma ekranını kapattı');
  await dokun('#snapB'); ok(await bekle(() => /camera/i.test(onde()), 10), 'kamera açıldı'); await wait(4000); cek('9-kamera');
  for (let i = 0; i < 4 && !(await uiBas(/resource-id="[^"]*(shutter_button|done_button)"/, 3) && await bekle(() => onde().includes(PAKET), 6)); i++) await uiBas(/text="(NEXT|Next|While using the app|WHILE USING THE APP|OK)"|resource-id="[^"]*(confirm_button|permission_allow_foreground_only_button|done_button)"/, 3);
  ok(await bekle(() => js('!document.getElementById("face").hidden'), 15) || await durumYaz(), 'çekilen fotoğraf kırpma ekranına geldi'); cek('10-cekilen');
  await dokun('#faceOk'); await wait(500); ok(await js('!document.getElementById("dropB").hidden'), 'yüz karaktere kondu'); cek('11a-yuz-ekrani'); geri(); await wait(800); cek('11-yuzlu-menu');

  await siralama();
  await guncelleme();
  await tarayici();
} catch (e) {
  fails++; console.log('  FAIL beklenmedik: ' + e.message);
  try { // takılan sayfa mı, bağlantı mı, telefon mu
    cek('hata'); await durumYaz(); await baglan().catch(e => console.log('     ' + e.message)); await durumYaz();
    console.log(sh(`logcat -d -b main,system,events,crash | grep -iE "am_kill|am_proc_died|am_crash|am_anr|am_low_memory|lmkd|lowmemorykiller|has died|Killing [0-9]|render process|Force stopping|ANR in|killinfo|Fatal signal|tombstone" | tail -40 || true; cat /proc/meminfo | head -3; dumpsys activity exit-info ${PAKET} | head -60 || true`));
  } catch { }
}
bitir();
function bitir() {
  const cokme = sh(`logcat -d -b crash | grep -A 12 ${PAKET} | head -40 || true`);
  ok(!cokme, 'uygulama hiç çökmedi ' + cokme);
  console.log(fails ? `\n${fails} HATA` : '\nSanal telefon denemesi geçti'); process.exit(fails ? 1 : 0);
}
