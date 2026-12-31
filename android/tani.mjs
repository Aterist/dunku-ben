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
const menude = async () => { await baglan(); await bekle(() => js('window.__t&&__t.mode==="menu"')); };
const durumYaz = async () => { console.log('     önde: ' + onde() + '\n     sayfa: ' + await js('document.visibilityState+", "+__t.mode+", "+document.getElementById("faceMsg").textContent').catch(e => e.message)); return false; };
const baglantiyla = u => sh(`am start -W -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d '${u}' -p ${PAKET}`);
// Ekrandaki bir düğmeyi adıyla ya da kimliğiyle bulup basar (galeri ve kamera uygulaması için)
async function uiBas(re, sn = 15) {
  return bekle(() => { const x = sh('uiautomator dump /sdcard/u.xml > /dev/null; cat /sdcard/u.xml'), d = x.split('<node').find(n => re.test(n)), m = d && /bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(d);
    if (!m) return null; console.log('     basılan: ' + ['resource-id', 'text', 'content-desc'].map(k => (new RegExp(` ${k}="([^"]*)"`).exec(d) || [])[1]).join(' | ')); sh(`input tap ${(+m[1] + +m[3]) >> 1} ${(+m[2] + +m[4]) >> 1}`); return true; }, sn);
}

// Geçici tanı: kopan indirme adımını yineler, dokunuşun nereye gittiğini ve indirmenin ne zaman bittiğini yazar.
const TUR = +process.env.TUR || 14, KAPI = 8123, KAYNAK = `http://127.0.0.1:${KAPI}/releases/latest`;
adb('install', '-r', APK); sh('settings put secure immersive_mode_confirmations confirmed'); ac(); await menude();
const SON = +/versionCode=(\d+)/.exec(sh(`dumpsys package ${PAKET}`))[1] + 1, iyi = readFileSync(process.env.YENI);
let inen = 0, kopan = 0;
const sunucu = createServer(async (i, y) => {
  if (i.url === '/releases/latest') return y.writeHead(302, { Location: `http://127.0.0.1:${KAPI}/releases/tag/v1.0.${SON}` }).end();
  if (i.url === '/releases/latest/download/Dunku-Ben.apk') return y.writeHead(302, { Location: '/dosya' }).end();
  if (i.url !== '/dosya') return y.writeHead(404).end();
  inen++; y.writeHead(200, { 'Content-Length': iyi.length }); const p = Math.ceil(iyi.length / 20);
  for (let n = 0; n < 8; n++) { y.write(iyi.subarray(n * p, (n + 1) * p)); await wait(50); }
  y.destroy(); kopan = Date.now();
});
await new Promise(r => sunucu.listen(KAPI, '127.0.0.1', r));
adb('reverse', `tcp:${KAPI}`, `tcp:${KAPI}`);
sh('svc wifi disable; svc data disable'); await bekle(() => sh('dumpsys connectivity').includes('Active default network: none'), 30); await wait(1000);
const durum = () => js('document.getElementById("guncelleB")?.dataset.d');
const OLC = `(()=>{const e=document.getElementById('guncelleB'),o=window.__olc={yer:[],olay:[],yuk:document.readyState,son:performance.getEntriesByType('navigation')[0]?.loadEventEnd|0,ilk:performance.now()|0};let on='';
  const f=()=>{const r=e.getBoundingClientRect(),s=[r.x,r.y,r.width,r.height].map(Math.round).join();if(s!==on){on=s;o.yer.push((performance.now()|0)+':'+s)}if(performance.now()-o.ilk<6000)requestAnimationFrame(f)};f();
  for(const k of ['touchstart','pointerdown','pointercancel','click'])addEventListener(k,v=>o.olay.push(k+'@'+(performance.now()|0)+' '+Math.round((v.touches?.[0]||v).clientX||0)+','+Math.round((v.touches?.[0]||v).clientY||0)+' '+(v.target.closest?.('[id]')?.id||v.target.tagName)),true);
  e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return[(r.x+r.width/2)*devicePixelRatio,(r.y+r.height/2)*devicePixelRatio]})()`;
let kayip = 0;
for (let t = 1; t <= TUR; t++) {
  const s0 = Date.now(), once = inen; kopan = 0;
  sh(`am force-stop ${PAKET}`); ac('--es', 'kaynak', KAYNAK); await menude();
  if (!await bekle(() => js('!!document.getElementById("guncelleB")'), 20)) { console.log(`#${t} tuş çıkmadı`); continue; }
  const s1 = Date.now(); await bekle(() => js('!document.getElementById("guncelleB").disabled'), 20);
  const [x, y] = await js(OLC); await wait(300); const s2 = Date.now(); sh(`input tap ${Math.round(x)} ${Math.round(y)}`); const s3 = Date.now(); await wait(500);
  let d, izi = []; const bas = Date.now(); while (Date.now() - bas < 20000) { const v = await durum().catch(e => 'HATA'); if (v !== d) { izi.push(v + '@' + (Date.now() - s2)); d = v; } if (v === 'ag') break; await wait(100); }
  const iyiMi = d === 'ag'; if (!iyiMi) kayip++;
  console.log(`#${t} ${iyiMi ? 'ok' : 'KAYIP'} açılış ${s1 - s0} ms, dokunma komutu ${s3 - s2} ms, istek ${inen - once}, kopma ${kopan ? kopan - s2 : '-'} ms, durum ${izi.join(' > ')}`);
  console.log('    ' + JSON.stringify(await js('window.__olc')).slice(0, 900));
  if (!iyiMi) { cek('kayip-' + t); console.log('    önde: ' + onde()); console.log(sh('logcat -d -t 400 | grep -iE "InputDispatcher|dunkuben|ANR|Choreographer|chromium" | tail -25 || true')); }
}
console.log(`kayıp ${kayip}/${TUR}`);

// Yabancı'nın kaydı: sahnede gerçekten çalarken oyunun ses çıkışı ölçülür
sh(`am force-stop ${PAKET}`); ac(); await menude(); await wait(1500);
if (await js('document.documentElement.lang!=="tr"')) await dokun('#langB'); await wait(500);
await dokun('#oynaB'); console.log('sahne ' + await bekle(() => js('!document.getElementById("yab").hidden'), 8));
console.log('ses ' + await js('JSON.stringify({fx:__t.AUD.fx,durum:__t.ac&&__t.ac.state,saat:__t.ac&&__t.ac.currentTime})'));
console.log(sh('dumpsys media.audio_flinger | grep -iE "Standby|active track|Frames written|Mixer|Suspended|yes " | head -30 || true')); cek('ses-1');
await wait(1500); console.log(sh('dumpsys audio | grep -iE "AudioPlaybackConfiguration" | tail -5 || true'));
sunucu.close(); sunucu.closeAllConnections(); process.exit(0);
