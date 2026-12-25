// APK'yı sanal telefonda dener: internetsiz açılış, dokunma, ses, geri düğmesi, kayıt, düello bağlantısı, kopyalama, yüz fotoğrafı, sıralama.
// Kullanım: node android/deneme.mjs <hata ayıklanabilir apk> <ekran görüntüsü klasörü>   (adb'ye bağlı bir telefon ister)
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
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
  const id = ++no, y = await Promise.race([new Promise(r => { yanit.set(id, r); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: k, returnByValue: true, awaitPromise: true, userGesture: dokunusla } })); }), wait(10000).then(() => { throw new Error('yanıt yok: ' + k); })]);
  if (y.result?.exceptionDetails) throw new Error(k + ': ' + (y.result.exceptionDetails.exception?.description || y.result.exceptionDetails.text));
  return y.result.result.value;
};
async function dokun(sec) { // gerçek parmak dokunuşu
  const [x, y] = await js(`(()=>{const e=document.querySelector(${JSON.stringify(sec)});const b=e.closest('.ek[hidden]');if(b){document.getElementById('ekB').hidden||document.getElementById('geriB').click();b.dataset.ek&&document.querySelector('[data-ac="'+b.dataset.ek+'"]').click()}e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return[(r.x+r.width/2)*devicePixelRatio,(r.y+r.height/2)*devicePixelRatio]})()`);
  const kenar = await js('Math.round(screen.height*devicePixelRatio-innerHeight*devicePixelRatio)'); // üstte kamera deliği varsa sayfa aşağıdan başlar
  await wait(300); sh(`input tap ${Math.round(x)} ${Math.round(y + kenar)}`); await wait(500);
}
const geri = () => sh('input keyevent BACK');
const onde = () => sh('dumpsys activity activities | grep -m1 -E "topResumedActivity|mResumedActivity"');
const ac = (...e) => sh(['am start -W -n', ANA, ...e].join(' '));
// Ana ekrana çık, sonra Android'in bellek açmak için yaptığı gibi uygulamayı arka planda öldür
const oldur = () => { sh('input keyevent HOME; sleep 1.5'); const pid = sh(`pidof ${PAKET}`); sh(`run-as ${PAKET} kill -9 ${pid}; sleep 1`); if (sh(`pidof ${PAKET} || true`).split(' ').includes(pid)) throw new Error('uygulama kapanmadı'); };
const menude = async () => { await baglan(); await bekle(() => js('window.__t&&__t.mode==="menu"')); };
const durumYaz = async () => { console.log('     önde: ' + onde() + '\n     sayfa: ' + await js('document.visibilityState+", "+__t.mode+", "+document.getElementById("faceMsg").textContent').catch(e => e.message)); return false; };
const baglantiyla = u => sh(`am start -W -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d '${u}' -p ${PAKET}`);
// Ekrandaki bir düğmeyi adıyla ya da kimliğiyle bulup basar (galeri ve kamera uygulaması için)
async function uiBas(re, sn = 15) {
  return bekle(() => { const x = sh('uiautomator dump /sdcard/u.xml > /dev/null; cat /sdcard/u.xml'), d = x.split('<node').find(n => re.test(n)), m = d && /bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(d);
    if (!m) return null; console.log('     basılan: ' + ['resource-id', 'text', 'content-desc'].map(k => (new RegExp(` ${k}="([^"]*)"`).exec(d) || [])[1]).join(' | ')); sh(`input tap ${(+m[1] + +m[3]) >> 1} ${(+m[2] + +m[4]) >> 1}`); return true; }, sn);
}

// Sıralamaya gerçekten katılır ve çıkar. Oyunun kullandığı gerçek sunucuda dener, kendi kaydını siler
async function siralama() {
  console.log('İnternet varken sıralama');
  sh('svc wifi enable; svc data enable');
  ok(await bekle(() => js('fetch("https://dunku-ben-liste.pages.dev/liste",{signal:AbortSignal.timeout(8000)}).then(y=>y.status===200)'), 90), 'uygulama sıralama sunucusuna ulaştı');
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

// Menüdeki indirme tuşu son APK'yı telefonun tarayıcısında açmalı, uygulama arkada bozulmadan kalmalı
async function indirme() {
  console.log('Son sürümü indirme tuşu');
  await js('document.activeElement?.blur();document.getElementById("ekB").hidden||document.getElementById("geriB").click()'); await wait(600); cek('13-ana');
  sh('logcat -c'); await dokun('#apkB');
  ok(await bekle(() => !onde().includes(PAKET), 15), 'tuş uygulamanın dışında açıldı: ' + onde());
  const g = sh('logcat -d -s ActivityTaskManager | grep "START u0" | grep -m1 "android.intent.action.VIEW" || true');
  ok(/dat=https:\/\/github\.com/.test(g), 'indirme adresine gitti: ' + g.slice(0, 260)); await wait(8000); cek('14-indirme');
  ac(); ok(await bekle(() => js('__t.mode==="menu"&&location.href===' + JSON.stringify(ADRES)), 10), 'dönünce oyun aynı yerde');
}

try {
  if (process.env.YALNIZ_SIRALAMA) { // daha yeni Android'de yalnızca sıralama denenir
    adb('install', '-r', APK); sh('settings put secure immersive_mode_confirmations confirmed'); ac(); await menude();
    console.log('     tarayıcı: ' + await js('navigator.userAgent.match(/Chrome\\/[0-9.]+/)[0]'));
    await siralama(); await indirme(); await bitir();
  }
  console.log('İnternetsiz ilk açılış');
  adb('install', '-r', APK);
  sh('settings put global window_animation_scale 0; settings put secure immersive_mode_confirmations confirmed');
  sh('svc wifi disable; svc data disable'); await wait(3000);
  ok(/Unreachable|unreachable|100% packet loss|bad address/i.test(sh('ping -c 1 -W 2 8.8.8.8 2>&1 || true')), 'telefonda internet yok');
  ac(); await baglan();
  ok(await bekle(() => js('window.__t&&__t.mode==="menu"')), 'oyun menüsü açıldı');
  ok(await js('location.href') === ADRES, 'adres oyunun kendi adresi');
  ok(await js('document.fonts.ready.then(()=>[...document.fonts].filter(f=>f.status==="loaded").map(f=>f.family.replace(/"/g,"")).join())').then(y => /Rubik/.test(y) && /Unbounded/.test(y)), 'oyunun yazı tipleri internetsiz yüklendi');
  console.log('     tarayıcı: ' + await js('navigator.userAgent.match(/Chrome\\/[0-9.]+/)[0]') + ', ekran ' + await js('innerWidth+"x"+innerHeight+" (telefon "+screen.width+"x"+screen.height+")"'));
  await wait(1000); cek('1-menu');

  console.log('Oynama ve geri düğmesi');
  for (const [i, k] of ['duello', 'sira', 'yuz', 'hikaye', 'ansiklopedi', 'gecmis', 'nasil', 'ayar'].entries()) {
    await dokun(`[data-ac=${k}]`); const acti = await js(`!document.querySelector('.ek[data-ek=${k}]').hidden&&document.querySelector('.ana').hidden`); if (i % 2 === 0) cek('1' + 'abcdefgi'[i] + '-' + k);
    geri(); ok(acti && await bekle(() => js('!document.querySelector(".ana").hidden'), 5) && onde().includes(PAKET), `${k} tuşu ekranını açtı, geri düğmesi ana ekrana döndü`); await wait(500);
  }
  await dokun('#oynaB'); cek('1h-silah'); await dokun('#weps button');
  ok(await js('__t.mode') === 'play', 'silaha dokununca run başladı');
  ok(await bekle(() => js('__t.ac&&__t.ac.state==="running"&&__t.ac.currentTime>0')), 'ses çalışıyor');
  const p0 = await js('__t.G.p.x'); sh('input swipe 500 1500 900 1500 1500');
  ok(await js('__t.G.p.x') > p0 + 20, 'sürükleyince oyuncu yürüdü');
  await wait(2500); if (await js('__t.mode') === 'level') await js('document.querySelector("#picks button").click()');
  const z0 = await js('__t.G.t'); await wait(3000); console.log('     3 saniyede oyun saati ' + (await js('__t.G.t') - z0).toFixed(2) + ' sn ilerledi'); cek('2-oyun');
  if (await js('__t.mode') === 'level') await js('document.querySelector("#picks button").click()');
  geri(); ok(await bekle(() => js('__t.mode==="pause"'), 5), 'geri düğmesi run\'ı duraklattı'); cek('3-duraklat');
  geri(); await wait(1500); ok(!onde().includes(PAKET), 'duraklatılmışken geri: uygulama arka plana geçti');
  ac(); await wait(1000); ok(await js('__t.mode') === 'pause', 'dönünce run aynı yerde duruyor');
  await dokun('#resume'); ok(await js('__t.mode') === 'play', 'devam etti');
  sh('input keyevent HOME');
  ok(await bekle(() => js('__t.mode!=="play"'), 5), 'ana ekrana çıkınca run durdu'); ok(await bekle(() => js('__t.ac.state==="suspended"'), 5), 'arka planda ses sustu');
  ac(); ok(await bekle(() => js('__t.ac.state==="running"'), 5), 'dönünce ses geri geldi');
  await js('__t.mode==="level"&&document.querySelector("#picks button").click()'); if (await js('__t.mode') === 'play') { geri(); await wait(800); }
  await js('__t.G.t=Math.max(__t.G.t,25)'); // oyun 20 saniyeden kısa bırakılan run'ı geçmişe yazmaz
  await dokun('#quit'); await bekle(() => js('!document.getElementById("end").hidden'), 5);
  geri(); ok(await bekle(() => js('__t.mode==="menu"'), 5), 'bitiş ekranında geri: menüye döndü');
  geri(); ok(await bekle(() => js('!document.querySelector(".ana").hidden'), 5), 'silah ekranında geri: ana ekrana döndü'); await wait(600);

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
  await dokun('#leave'); ok(await js('!__t.D'), 'düellodan çıkıldı');
  sh(`am force-stop ${PAKET}`); baglantiyla(ADRES + '#' + kod); await baglan();
  ok(await bekle(() => js('window.__t&&__t.D&&__t.D.name==="Ali"')), 'uygulama kapalıyken bağlantı düelloyla açtı');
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
  await dokun('#pickB'); ok(await bekle(() => !onde().includes(PAKET), 8), 'galeri seçici açıldı'); await wait(2500); cek('7-galeri');
  let secildi = false; for (let i = 0; i < 4 && !secildi; i++) secildi = await uiBas(/deneme-yuz|Photo taken|content-desc="[^"]*(photo|Photo|image|Image)[^"]*"[^>]*clickable="true"|thumbnail/) && await bekle(() => onde().includes(PAKET), 6);
  if (!secildi) cek('7-galeri-kaldi'); ok(secildi, 'galeriden resim seçildi');
  ok(await bekle(() => js('!document.getElementById("face").hidden'), 15) || await durumYaz(), 'seçilen resim kırpma ekranına geldi'); await wait(500); cek('8-kirpma');
  geri(); ok(await bekle(() => js('document.getElementById("face").hidden'), 5) && onde().includes(PAKET), 'geri düğmesi kırpma ekranını kapattı');
  await dokun('#snapB'); ok(await bekle(() => /camera/i.test(onde()), 10), 'kamera açıldı'); await wait(4000); cek('9-kamera');
  for (let i = 0; i < 4 && !(await uiBas(/resource-id="[^"]*(shutter_button|done_button)"/, 3) && await bekle(() => onde().includes(PAKET), 6)); i++) await uiBas(/text="(NEXT|Next|While using the app|WHILE USING THE APP|OK)"|resource-id="[^"]*(confirm_button|permission_allow_foreground_only_button|done_button)"/, 3);
  ok(await bekle(() => js('!document.getElementById("face").hidden'), 15) || await durumYaz(), 'çekilen fotoğraf kırpma ekranına geldi'); cek('10-cekilen');
  await dokun('#faceOk'); await wait(500); ok(await js('!document.getElementById("dropB").hidden'), 'yüz karaktere kondu'); cek('11a-yuz-ekrani'); geri(); await wait(800); cek('11-yuzlu-menu');

  await siralama();
  await indirme();
} catch (e) { fails++; console.log('  FAIL beklenmedik: ' + e.message); try { cek('hata'); } catch { } }
bitir();
function bitir() {
  const cokme = sh(`logcat -d -b crash | grep -A 12 ${PAKET} | head -40 || true`);
  ok(!cokme, 'uygulama hiç çökmedi ' + cokme);
  console.log(fails ? `\n${fails} HATA` : '\nSanal telefon denemesi geçti'); process.exit(fails ? 1 : 0);
}
