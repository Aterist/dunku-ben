// Android kabuğu ile oyunun uyumu. APK derlemez, Android SDK istemez; telefondaki davranışı android/deneme.mjs dener.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const path=require('path');const util=require('util');const nodeCrypto=require('crypto');
const oku=(...p)=>fs.readFileSync(path.join(__dirname,'..',...p),'utf8');
let fails=0;const ok=(c,m)=>{if(c)console.log('  ok  '+m);else{fails++;console.log('  FAIL '+m)}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// Run'ı bitiren tuşlar iki dokunuş ister ve hemen ardından geleni saymaz; bekleme yerine saat ileri alınır
const birakIki=w=>{const q=w.document.getElementById('quit'),p=w.performance,n=p.now;q.click();p.now=()=>n.call(p)+400;q.click();p.now=n};
const html=oku('index.html'),ana=oku('android','src','Ana.java'),yeni=oku('android','src','Guncelle.java'),man=oku('android','AndroidManifest.xml'),css=oku('android','assets','yazi','yazi.css'),geri=oku('android','assets','geri.js');
const sabit=ad=>(new RegExp('\\b'+ad+' = "([^"]*)"').exec(ana+yeni)||[])[1];
(async()=>{
 console.log('Adresler');
 const site=sabit('SITE'),yol=sabit('YOL'),sira=sabit('SIRA'),yedek=sabit('YEDEK'),yazi=sabit('YAZI');
 ok(html.includes(`:'https://${site}${yol}',WK=`),'uygulama oyunu, bağlantılarda yazan adresle açıyor');
 ok(html.includes(`const SIRA='https://${sira}',YEDEK='https://${yedek}'`)&&/SIRA\.equals\(site\) \|\| YEDEK\.equals\(site\)\) return null/.test(ana),'sıralama sunucusunun iki adresi de oyundakiyle aynı ve açık');
 ok(oku('sunucu','worker.mjs').includes(`const OYUN = 'https://${site}'`),'sunucu uygulamanın adresini kabul ediyor');
 ok(man.includes(`android:host="${site}"`)&&man.includes(`android:pathPrefix="${yol.slice(0,-1)}"`),'düello bağlantısının adresi uygulamaya tanıtılmış');
 ok(/<intent-filter android:autoVerify="true"><action android:name="android\.intent\.action\.VIEW"\/>/.test(man)&&(man.match(/android:host=/g)||[]).length===1&&/BEKLENEN_IMZA: [0-9a-f]{64}\s/.test(oku('.github','workflows','apk.yml')),'Android bağlantıları doğrulasın diye işaretli, tek site var ve imza sabit');
 const dis=[...new Set([...html.matchAll(/https?:\/\/([a-z0-9.-]+)/g)].map(m=>m[1]))].filter(h=>h!=='www.w3.org');
 const APK='https://github.com/Aterist/dunku-ben/releases/latest/download/Dunku-Ben.apk';
 ok(dis.filter(h=>h!=='github.com').every(h=>[site,sira,yedek,yazi].includes(h)),'oyun uygulamanın tanımadığı bir adrese gitmiyor: '+dis.join(', '));
 ok((html.match(/github\.com/g)||[]).length===1&&html.includes(`<a id="apkB" class="tus yuvar" href="${APK}"`),"tek GitHub adresi menüdeki APK tuşunda ve son sürümü gösteriyor");
 ok(oku('.github','workflows','apk.yml').includes('android/cikti/'+APK.split('/').pop()),'tuşun indirdiği dosya yayınlananla aynı adda');
 ok(/get ac\(\)\{return ac\}/.test(html),'uygulama arka planda sesi durdurabiliyor (__t.ac)');
 {const t=/<string name="site"[^>]*>(.*)<\/string>/.exec(oku('android','res','values','site.xml'))[1],[k]=JSON.parse(t.replace(/\\"/g,'"')),PKT=/const UYG='([^']+)'/.exec(html)[1];
  ok(/<application[^>]*>[^]*<meta-data android:name="asset_statements" android:resource="@string\/site"\/>[^]*<\/application>/.test(man)&&!/[^\\]"/.test(t)&&k.target.namespace==='web'&&k.target.site===`https://${site}`&&k.relation[0]==='delegate_permission/common.handle_all_urls','uygulama kendi sitesini tanıtıyor (sayfadaki "Uygulamada aç" tuşu)');
  ok(man.includes(`package="${PKT}"`)&&html.includes('`intent://'+site+yol+'${k}#Intent;scheme=https;package=${UYG};'),'"Uygulamada aç" bu uygulamayı ve bu adresi açıyor')}
 console.log('Yazı tipleri uygulamanın içinde');
 const ist=/fonts\.googleapis\.com\/css2\?([^"]*)"/.exec(html)[1].split('&').filter(p=>p.startsWith('family=')).map(p=>p.slice(7).split(':wght@'));
 for(const [ad,kal] of ist)for(const k of kal.split(';'))for(const h of ['ğ','a']){const c=h.codePointAt(0);
  ok(css.split('@font-face').some(f=>f.includes(`'${ad.replace(/\+/g,' ')}'`)&&f.includes(`font-weight: ${k};`)&&[...f.matchAll(/U\+([0-9A-F]+)(?:-([0-9A-F]+))?/g)].some(m=>c>=parseInt(m[1],16)&&c<=parseInt(m[2]||m[1],16))),`${ad} ${k}: "${h}" harfi var`)}
 const dosya=[...css.matchAll(/url\((.*?)\)/g)].map(m=>m[1]);
 ok(dosya.length>0&&dosya.every(u=>u.startsWith(`https://${site}${yol}yazi/`)&&/^[a-z-]+\.woff2$/.test(u.split('/').pop())&&fs.existsSync(path.join(__dirname,'..','android','assets','yazi',u.split('/').pop()))),'yazı dosyalarının hepsi yerinde');
 console.log('Sürüm');
 ok(sabit('SURUMLER')+sabit('APK')===APK,'uygulamanın indirdiği adres de aynı dosya');
 const derle=oku('android','derle.sh'),pages=oku('.github','workflows','pages.yml'),gun=oku('android','assets','guncelle.js'),BOS='<small id="surum"></small>';
 ok(html.split(BOS).length===2,'sürüm yazısının yeri oyunda bir kez ve boş');
 ok([derle,pages].every(d=>d.includes('<small id=\\"surum\\"></small>|'))&&pages.includes('fetch-depth: 0'),'APK ve web yayını sürümü aynı yere basıyor');
 ok(pages.includes('v1.0.$(git rev-list --count HEAD)')&&oku('.github','workflows','apk.yml').includes('V="v1.0.$(git rev-list --count HEAD)"')&&sabit('ETIKET')==='/releases/tag/v1.0.','uygulamanın okuduğu etiket yayınlananla aynı biçimde');
 {const d=new JSDOM(html,{url:`https://${site}${yol}`,runScripts:'outside-only'}).window,h=d.document,ciz=(s,y=0)=>d.eval(gun+`({v:999,d:'${s}',y:${y}})`),yaz=()=>[...h.querySelectorAll('#guncelleB b,#guncelleB small')].map(e=>e.textContent).join('|');
  ok(!html.includes('guncelleB'),"web'de güncelleme tuşu yok");
  ciz('');ciz('');ok(h.querySelectorAll('.ana .ust #guncelleB').length===1&&yaz()==='Güncelle|Yeni sürüm hazır: 1.0.999','"Güncelle" tuşu ana ekrana bir kez eklenir ve sürümü yazar');
  const drm=[...new Set([...yeni.matchAll(/durum\("(\w*)"\)|Sorun\("(\w+)"\)|\? "(yer)" : "(ag)"/g)].flatMap(m=>m.slice(1).filter(x=>x!==undefined)).concat('hazir'))],gor=new Set;
  for(const dil of ['tr','en'])for(const s of drm){h.documentElement.lang=dil;ciz(s,42);const m=yaz();gor.add(m);if(!/^[^|]+\|[^|]+$/.test(m)||/undefined/.test(m))gor.add('eksik')}
  ok(drm.length===7&&gor.size===14&&!gor.has('eksik'),'uygulamanın her durumunun iki dilde ayrı yazısı var: '+drm.map(s=>s||'yeni').join(', '));
  ciz('iniyor',42);const b=h.getElementById('guncelleB');ok(b.disabled&&yaz().startsWith('Downloading 42%'),'inerken yüzde yazar, yeniden basılamaz');
  ciz('ag');h.documentElement.lang='tr';await wait(0);ok(!b.disabled&&yaz().startsWith('Güncelle|İnmedi'),'inmezse yeniden basılır, dil değişince yazı da değişir')}
 ok(ana.includes('"dunku".equals')&&gun.includes("'dunku:guncelle'"),'düğme ile uygulama aynı adreste anlaşıyor');
 {const ad=d=>[...oku('android','res',d,'metin.xml').matchAll(/name="(\w+)"/g)].map(m=>m[1]).join();ok(ad('values')===ad('values-en')&&[...(ana+yeni).matchAll(/R\.string\.(\w+)/g)].every(m=>ad('values').split(',').includes(m[1])),'uygulamanın kendi metinleri iki dilde de var')}
 ok(/FLAG_DEBUGGABLE\) == 0 \? null : a\.getIntent/.test(yeni)&&man.includes('usesCleartextTraffic="false"')&&/if \[ "\$\{HATA_AYIKLA:-\}" = 1 \]; then sed -i 's\/usesCleartextTraffic/.test(derle)&&!/HATA_AYIKLA/.test(oku('.github','workflows','apk.yml').split('yayin:')[1]),'deneme sunucusu ve şifresiz bağlantı yayınlanan uygulamada kapalı');
 console.log('İzinler');
 ok([...man.matchAll(/uses-permission android:name="([^"]*)"/g)].map(m=>m[1]).join()==='android.permission.INTERNET,android.permission.REQUEST_INSTALL_PACKAGES','izinler: internet ve kurulum ekranı');
 ok(man.includes('android:allowBackup="false"'),'yüz fotoğrafı bulut yedeğine gitmiyor');
 console.log('Kamera deliği');
 {const kok=/:root\{[^}]*\}/.exec(html)[0],ad=[...new Set([...html.matchAll(/var\((--k[uya])\)/g)].map(m=>m[1]))].sort().join();
  ok(ad==='--ka,--ku,--ky'&&ad.split(',').every(k=>kok.includes(k+':0px')&&ana.includes(`setProperty('${k}'`)),"kapalı kenarları uygulama yazar, web'de hepsi 0");
  ok(/v\.setPadding\(0, 0, 0, klavye\)/.test(ana)&&!/setPadding\([^)]*(ust|yan|SafeInset)/.test(ana),'oyun alanı kameranın altına uzanır, üstte boş bant kalmaz')}
 console.log('Geri düğmesi');
 const w=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:`https://${site}${yol}`,virtualConsole:new VirtualConsole(),beforeParse(w){
  w.TextEncoder=util.TextEncoder;w.TextDecoder=util.TextDecoder;if(!w.crypto||!w.crypto.getRandomValues)w.crypto={getRandomValues:a=>nodeCrypto.randomFillSync(a)};w.fetch=async()=>{throw new Error('ağ yok')};
  const noop=new Proxy(function(){},{get:(t,k)=>k==='canvas'?{}:noop,apply:()=>noop});w.HTMLCanvasElement.prototype.getContext=()=>noop;w.matchMedia=()=>({matches:false})}}).window;
 const $=i=>w.document.getElementById(i),bas=()=>w.eval(geri);
 ok(bas()===0,'menüde: uygulama arka plana geçer');
 w.document.querySelector('[data-ac=ayar]').click();ok(!$('ekB').hidden&&bas()===1&&$('ekB').hidden&&w.__t.mode==='menu','alt ekranda: ana ekrana döner');await wait(30);ok(bas()===0,'ana ekranda yine arka plana geçer');
 {const s=w.document.createElement('style');s.textContent=css;ok(w.getComputedStyle($('apkB')).display!=='none',"web'de APK tuşu görünür");w.document.head.append(s);ok(w.getComputedStyle($('apkB')).display==='none','uygulamanın içinde APK tuşu gizli');
  const u=w.document.createElement('a');u.className='tus uyg';w.document.querySelector('.ana .ust').append(u);ok(w.getComputedStyle(u).display==='none','uygulamanın içinde "Uygulamada aç" tuşu görünmez');u.remove();s.remove()}
 $('oynaB').click();ok(!$('yab').hidden&&bas()===1&&$('yab').hidden&&!$('ekB').hidden,'Yabancı adını sorarken: yalnız sahne kapanır');ok(bas()===1&&$('ekB').hidden,'sonra silah ekranından ana ekrana döner');await wait(30);
 w.document.querySelector('[data-ac="duello"]').click();$('selfB').click();ok(!$('boy').hidden&&bas()===1&&$('boy').hidden&&!w.__t.D&&!$('selfB').closest('.ek').hidden,'düellonun boyu sorulurken: yalnız soru kapanır, Düello ekranında kalınır');ok(bas()===1&&bas()===0,'sonra ana ekrana, oradan arka plana');await wait(30);
 {const c=w.__t.enc({w:'sacma',b:{zehir:2},gen:3,hp:3000,t:0});w.location.hash=c.split('#')[1]||c;await wait(60);ok(w.__t.D&&!$('boy').hidden&&bas()===1&&$('boy').hidden&&w.__t.D&&!w.__t.D.kisa&&!$('weps').closest('.ek').hidden,'bağlantıyla gelen düelloda: soru kapanır, tam düello silah ekranında durur');$('leave').click();w.__t.menu('');await wait(30)}
 $('hik').hidden=false;ok(bas()===1&&$('hik').hidden&&w.__t.mode==='menu','giriş hikâyesi kapanır');
 $('face').hidden=false;ok(bas()===1&&$('face').hidden,'yüz kırpma ekranı kapanır');
 w.document.querySelector('[data-ac="ansiklopedi"]').click();ok($('ansL').children.length>0&&bas()===1&&!$('ansL').children.length,'ansiklopedi kapanır');
 w.__t.start('civi');ok(bas()===1&&w.__t.mode==='pause'&&!$('pause').hidden,'run sırasında: duraklatır');
 $('pAyB').click();ok(bas()===1&&w.__t.mode==='pause'&&$('pAyar').hidden&&!$('pAna').hidden,'duraklatmanın ayarlarında: duraklatmaya döner');
 ok(bas()===0&&w.__t.mode==='pause','duraklatılmışken: run durur, uygulama arka plana geçer');
 birakIki(w);await wait(400);ok(w.__t.mode==='end'&&bas()===1&&w.__t.mode==='menu','bitiş ekranından menüye döner');ok(!$('weps').closest('.ek').hidden&&bas()===1&&bas()===0,'silah ekranından ana ekrana, oradan arka plana');
 console.log(fails?`\n${fails} HATA`:'\nAndroid testleri geçti');process.exit(fails?1:0)})();
