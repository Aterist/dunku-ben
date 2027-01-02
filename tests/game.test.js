// Dünkü Ben otomatik testleri: sayfayı tarayıcı yerine jsdom'da açar, iki oyuncuyla düello ve rövanş turu oynatır,
// iki dilde de ekranları kontrol eder. Çalıştırma: npm test
const {JSDOM}=require('jsdom');const fs=require('fs');const path=require('path');const util=require('util');const nodeCrypto=require('crypto');
const FILE=process.argv[2]||path.join(__dirname,'..','index.html');
const html=fs.readFileSync(FILE,'utf8');
// jsdom her sekmede uzun Base64 metinlerini karakter karakter biriktirir. MP3'leri bir kez al,
// aynı baytları her sekmenin kendi metin düğümüne koy. Kayıtlar yalnızca sahne açılınca okunur.
const kayitlar=new Map();
const sayfa=html.replace(/(<script type="text\/plain" id="(yab(?:S|En)[01])">)([A-Za-z0-9+/=]+)(<\/script>)/g,
 (_,bas,id,mp3,son)=>{kayitlar.set(id,mp3);return bas+son});
let fails=0;const ok=(c,m)=>{if(c)console.log('  ok  '+m);else{fails++;console.log('  FAIL '+m)}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// Telefonun geri düğmesi: sabit süre yerine sayfanın haber almasını bekler, yavaş makinede erken bakılmasın. Haber gelmezse 5 saniyede vazgeçer, denetim kalır
const geriGit=async w=>{let g=0;w.addEventListener('popstate',()=>g=1,{once:true});w.history.back();for(let i=0;i<500&&!g;i++)await wait(10);await wait(20)};
// Run'ı bitiren tuşlar iki dokunuş ister ve hemen ardından geleni saymaz; bekleme yerine saat ileri alınır
const birakIki=w=>{const q=w.document.getElementById('quit'),p=w.performance,n=p.now;q.click();p.now=()=>n.call(p)+400;q.click();p.now=n};
const TRCH=/[ğüşıöçİĞÜŞÖÇ]/;
// Tarayıcı sesi yerine sahte bir AudioContext: düğümleri sayar, geçersiz değer gelirse hata atar (gerçek tarayıcı da atar)
function fakeAudio(w){const P=()=>({value:0,setValueAtTime(v,t){if(!isFinite(v)||!(t>=0))throw new Error('bad set '+v+' '+t)},exponentialRampToValueAtTime(v,t){if(!isFinite(v)||v<=0||!(t>=0))throw new Error('bad ramp '+v)},linearRampToValueAtTime(){},setTargetAtTime(v){if(!isFinite(v))throw new Error('bad target')},cancelScheduledValues(){}});
 const node=()=>({connect:n=>n,disconnect(){},start(t){if(t!==undefined&&!(t>=0))throw new Error('bad start')},stop(){},frequency:P(),gain:P(),Q:P(),playbackRate:P(),threshold:P(),knee:P(),ratio:P(),attack:P(),release:P(),delayTime:P(),pan:P(),curve:null,type:''});
 w.__now=0;w.__src=0;
 w.AudioContext=class{constructor(){this.sampleRate=8000;this.destination={}}get currentTime(){return w.__now}resume(){}createOscillator(){w.__src++;return node()}createGain(){return node()}createBiquadFilter(){return node()}createBufferSource(){w.__src++;return node()}createDynamicsCompressor(){return node()}createDelay(){return node()}createWaveShaper(){return node()}createStereoPanner(){return node()}createBuffer(c,n){return{getChannelData:()=>new Float32Array(n)}}}}
// zarSay ile açılan sekmede __zarAt verilirse zar oradan gelir (aynı run'ı iki kez oynatmak için).
// yer: sayfanın açıldığı adres (verilmezse example.test)
// kayit: verilirse tuvale basılan her resmi ve değişen her ayarı ona bildirir
// eski: verilirse o sekmenin adresi ve kayıtlarıyla açar (sayfayı yenilemek gibi). kapali: sekme kaydı (sessionStorage) kullanılamaz. zarSay: oynanış zarının kaç kez atıldığını __zar'da sayar
// yuklu: tarayıcının "bu sayfanın uygulaması yüklü mü" sorusuna yanıtı (null: hata verir, yoksa tarayıcı soruyu bilmez). fare: dokunmatik ekran yok
function open(hash,lang,aud,{eski,kapali,zarSay,kayit,yuklu,fare,sakin,yer}={}){
 const errors=[];
 const dom=new JSDOM(sayfa,{runScripts:'dangerously',pretendToBeVisual:true,url:eski?eski.location.href:(yer||'https://example.test/game/')+(hash?'#'+hash:''),
  beforeParse(w){if(zarSay){const z=w.Math.random;w.__zar=0;w.Math.random=()=>{w.__zar++;return w.__zarAt?w.__zarAt():z()}}
   if(eski)for(const k of kapali?['localStorage']:['localStorage','sessionStorage'])for(let i=0;i<eski[k].length;i++)w[k].setItem(eski[k].key(i),eski[k].getItem(eski[k].key(i)));
   if(kapali)Object.defineProperty(w,'sessionStorage',{get(){throw new Error('kapalı')}});
   w.TextEncoder=util.TextEncoder;w.TextDecoder=util.TextDecoder;
   if(!w.crypto||!w.crypto.getRandomValues)w.crypto={getRandomValues:a=>nodeCrypto.randomFillSync(a)};
   Object.defineProperty(w.navigator,'language',{value:lang||'en-US'});
   if(yuklu!==undefined){w.navigator.getInstalledRelatedApps=()=>yuklu?Promise.resolve(yuklu):Promise.reject(new Error('olmaz'));Object.defineProperty(w.navigator,'maxTouchPoints',{value:fare?0:5})}
   const noop=new Proxy(function(){},{get:(t,k)=>k==='canvas'?{}:noop,apply:()=>noop});
   // Gerçek tarayıcı gibi: eksi yarıçap hata verir (Dalga'yı donduran hata buydu)
   const yay=(ad,n)=>(...a)=>{for(let i=2;i<2+n;i++)if(a[i]<0)throw new Error(ad+': eksi yarıçap '+a[i])},cizer=new Proxy(function(){},{get:(t,k)=>k==='arc'?yay('arc',1):k==='ellipse'?yay('ellipse',2):kayit&&(k==='drawImage'||k==='moveTo'||k==='lineTo')?(...a)=>kayit(k,a):noop[k],set:(t,k,v)=>{if(kayit)kayit(k,v);return true}});
   w.HTMLCanvasElement.prototype.getContext=()=>cizer;w.matchMedia=q=>({matches:!!sakin&&/reduced-motion/.test(q)});
   if(aud)fakeAudio(w);w.addEventListener('error',e=>errors.push(e.message))},virtualConsole:new (require('jsdom').VirtualConsole)()});
 for(const [id,mp3] of kayitlar)dom.window.document.getElementById(id).textContent=mp3;
 dom.window.errors=errors;return dom.window}
function play(w,weapon,winIt){const t=w.__t;t.start(weapon);let i=0;
 while(!t.G.over&&i<40000){i++;const G=t.G;if(winIt)G.p.hp=G.p.max;else{G.p.inv=0}
  if(t.mode==='level'){t.take(G.offer[0]);continue}
  if(G.boss&&!G.boss.dead&&G.t-G.bossT>10){G.boss.hp=Math.min(G.boss.hp,5);G.p.x=G.boss.x+50;G.p.y=G.boss.y}// yakın silahlar da vurabilsin diye oyuncuyu rakibin yanına koy
  t.step(1/60)}
 return t.G}
// Sayfanın saatini kurar, oradan ilerler
const saatKur=(w,s)=>{const D0=w.__D0||(w.__D0=w.Date),f=Date.parse(s)-D0.now();w.Date=class extends D0{constructor(...a){super(...(a.length?a:[D0.now()+f]))}static now(){return D0.now()+f}}};
const dist2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const txt=(w,id)=>w.document.getElementById(id).textContent;
const setName=(w,n)=>{const e=w.document.getElementById('nick');e.value=n;e.dispatchEvent(new w.Event('input'))};
(async()=>{
 console.log('Sayfa yüklenir');
 const A=mk=open(null,'tr-TR');ok(A.errors.length===0,'Türkçe açılışta hata yok '+A.errors.join(';'));
 ok(A.document.documentElement.lang==='tr','telefon dili Türkçeyse oyun Türkçe açılır');
 ok(txt(A,'langB')==='English','dil düğmesi İngilizceyi gösterir');
 setName(A,'Ali');A.__t.S.rival={w:'sacma',b:{zehir:2,buz:1},gen:3,hp:3000};
 console.log('Eski bağlantılar');
 const old=A.__t.dec('d-0110000000000-2-3k8-416c69');ok(old&&old.name==='Ali'&&old.id==='','önceki sürümün kodu hâlâ okunuyor');
 console.log('Düello ve rövanş');
 const link=A.__t.enc(A.__t.S.rival);
 const B=open(link,'en-US');await wait(30);setName(B,'Ben');
 ok(B.document.documentElement.lang==='en','telefon dili İngilizceyse oyun İngilizce açılır');
 ok(B.__t.D&&B.__t.D.name==='Ali','B, Ali\'nin meydan okumasını aldı');
 let G=play(B,'civi',true);await wait(1300);
 ok(!B.document.getElementById('end').hidden&&G.rem,'B düelloyu kazandı, rövanş hazır');
 ok(txt(B,'eSend')==='Send rematch','rövanş düğmesi İngilizce');
 B.document.getElementById('eSend').click();await wait(30);
 const m1=B.document.querySelector('textarea.out').value;ok(/Score 1-0/.test(m1),'rövanş mesajında skor 1-0');
 B.__t.start('civi');play(B,'civi',true);ok(B.__t.S.foes[A.__t.S.id].me===1,'aynı kodu iki kez yenmek sayılmaz');
 A.location.hash=m1.split('#')[1];await wait(60);
 ok(/Ben senin build'ini yendi/.test(txt(A,'rival')),'A rövanşı Türkçe görür');
 ok(A.__t.S.foes[B.__t.S.id].them===1,'A tarafında skor 0-1');
 play(A,'testere',true);await wait(1300);A.document.getElementById('eSend').click();await wait(30);
 const m2=(A.document.querySelector('textarea.out')||{value:''}).value;ok(/Skor 1-1/.test(m2),'geri rövanşta skor 1-1');
 B.location.hash=m2.split('#')[1];await wait(60);
 const f=B.__t.S.foes[A.__t.S.id];ok(f.me===1&&f.them===1,'B tarafında skor 1-1');
 B.location.hash='x';B.location.hash=m2.split('#')[1];await wait(60);ok(f.me===1&&f.them===1,'aynı bağlantıyı tekrar açmak skoru değiştirmez');
 console.log('Düello bağlantısı karışmaz');
 {const ARK='d-1200000000000-3-1ul-41796c61-abc123',ARK2='d-3010000000000-2-1ul-43616e-def456',KENDI=/Bu senin kendi bağlantın/,yenile=(w,o)=>open(null,'tr-TR',false,{eski:w,...o});
  const P=open(ARK,'tr-TR');await wait(30);
  ok(P.__t.D&&P.__t.D.name==='Ayla'&&P.location.href==='https://example.test/game/','bağlantı açılınca düello başlar, adreste gönderenin bağlantısı kalmaz');
  ok(!KENDI.test(txt(P,'rival'))&&/Ayla sana meydan okuyor/.test(txt(P,'rival')),'arkadaşın bağlantısında kendi bağlantın uyarısı yok');
  let Y=yenile(P);await wait(30);ok(Y.__t.D&&Y.__t.D.name==='Ayla'&&Y.__t.D.w==='sacma'&&/Ayla sana/.test(txt(Y,'rival')),'sayfa yenilenince düello sürer');
  Y.document.getElementById('leave').click();ok(!Y.__t.D&&!/Ayla sana/.test(txt(Y,'rival')),'düellodan çıkınca normal oyuna döner');
  Y=yenile(Y);await wait(30);ok(!Y.__t.D,'çıkılan düello yenileyince geri gelmez');
  Y.location.hash=ARK;await wait(60);ok(Y.__t.D&&Y.__t.D.name==='Ayla'&&!Y.location.hash,'aynı bağlantı çıktıktan sonra yeniden açılır');
  Y.location.hash=ARK;await wait(60);ok(Y.__t.D&&Y.__t.D.name==='Ayla'&&!Y.location.hash,'aynı bağlantı düello sürerken de açılır, adres yine temizlenir');
  Y.location.hash=ARK2;await wait(60);ok(Y.__t.D.name==='Can'&&yenile(Y).__t.D.name==='Can','başka bağlantı öncekinin yerine geçer, yenileyince o sürer');
  Y.document.getElementById('resetB').click();Y.document.getElementById('resetB').click();ok(!Y.__t.D&&!yenile(Y).__t.D,'rakibi sıfırlamak düelloyu da bitirir');
  // Run sırasında açılan bağlantı run'ı bozmaz, kaybolmaz, menüye dönünce gelir
  Y.__t.start('civi');Y.location.hash=ARK;await wait(60);ok(Y.__t.mode==='play'&&!Y.__t.D&&Y.location.hash==='#'+ARK,'run sırasında açılan bağlantı run\'ı kesmez');
  ok(yenile(Y).__t.D.name==='Ayla','run sırasında açılan bağlantı yenileyince alınır');
  play(Y,'civi',false);Y.document.getElementById('toMenu').click();await wait(30);ok(Y.__t.D&&Y.__t.D.name==='Ayla'&&!Y.location.hash,'run bitip menüye dönünce bekleyen bağlantı alınır');
  Y.__t.start('civi');Y.location.hash=ARK2;await wait(60);play(Y,'civi',false);Y.document.getElementById('eMenu').click();await wait(30);ok(Y.__t.mode==='menu'&&Y.__t.D?.name==='Can'&&!Y.location.hash,'"Ana menüye dön" da bekleyen bağlantıyı alır');Y.location.hash=ARK;await wait(60);
  // Kendi bağlantın: adresten ya da yapıştırarak, iki dilde
  setName(P,'Deniz');P.__t.S.rival={w:'dalga',b:{buz:2},gen:2,hp:3000};const own=P.__t.enc(P.__t.S.rival);
  P.location.hash=own;await wait(60);ok(P.__t.D.own&&KENDI.test(txt(P,'rival'))&&/Rövanş gönder/.test(txt(P,'rival'))&&!P.location.hash,'kendi bağlantın geri gelirse oyun bunu söyler');
  Y=yenile(P);await wait(30);ok(KENDI.test(txt(Y,'rival')),'uyarı yenileyince de durur');
  Y.document.getElementById('langB').click();ok(/This is your own link/.test(txt(Y,'rival'))&&!TRCH.test(txt(Y,'rival')),'uyarı İngilizcede çevrili');
  P.document.getElementById('leave').click();const c=P.document.getElementById('code');c.value='Selam https://example.test/game/#'+own;c.oninput();ok(KENDI.test(txt(P,'rival')),'kendi bağlantını yapıştırınca da söyler');
  P.document.getElementById('leave').click();P.document.getElementById('selfB').click();P.document.querySelector('[data-boy="0"]').click();ok(P.__t.D.own&&!KENDI.test(txt(P,'rival'))&&/Düello: kendi build'in/.test(txt(P,'rival')),'"Kendi build\'inle düello" uyarı göstermez');
  // Sekme kaydı kapalıysa eski davranış: adres kalır ki yenileyince düello sürsün, çıkınca temizlenir
  const Z=open(ARK,'tr-TR',false,{kapali:true});await wait(30);ok(Z.__t.D&&Z.location.hash==='#'+ARK&&yenile(Z,{kapali:true}).__t.D,'sekme kaydı kapalıysa düello adresten sürer');
  const zc=Z.document.getElementById('code');zc.value=ARK2;zc.oninput();play(Z,'civi',false);Z.document.getElementById('toMenu').click();await wait(30);ok(Z.__t.D.name==='Can','sekme kaydı kapalıyken adreste kalan eski bağlantı, sonradan seçilen düellonun yerine geçmez');
  Z.document.getElementById('leave').click();ok(!Z.__t.D&&!Z.location.hash,'sekme kaydı kapalıyken de çıkmak adresi temizler');
  const hata=[P,Y,Z].flatMap(w=>w.errors);ok(!hata.length,'bağlantı akışında sayfa hatası yok '+hata.join(';'))}
 console.log('Düelloda kazanılan build sonradan gönderilir');
 {const ac=(w,l)=>open(null,l||'tr-TR',false,{eski:w}),el=(w,i)=>w.document.getElementById(i),gor=(w,i)=>!el(w,i).closest('[hidden]:not(.ek):not(#menu)'),ron=w=>w.document.querySelector('#foes [data-r]'),
   bas=async(w,b)=>{w.document.querySelectorAll('.out').forEach(e=>e.remove());b.click();await wait(30);return w.document.querySelector('textarea.out').value},kod=m=>m.split('#')[1],oyna=(w,c,win)=>{el(w,'code').value=c;el(w,'code').oninput();return play(w,'testere',win)};
  const F=open(null,'tr-TR'),id=F.__t.S.id;setName(F,'Fırat');F.__t.S.rival={w:'sacma',b:{zehir:2,buz:1},gen:3,hp:3000};const c1=F.__t.enc(F.__t.S.rival);
  let E=open(null,'tr-TR');ok(!gor(E,'mine')&&gor(E,'noMine')&&/henüz yok/.test(txt(E,'noMine'))&&!E.__t.S.sonD,'hiç galibiyeti olmayana ne yapacağı yazar, gönderme düğmesi yok');
  oyna(E,c1,false);ok(!E.__t.S.sonD&&!E.__t.S.foes[id].rem,'düelloyu kaybeden build saklamaz');
  const G1=oyna(E,c1,true),b1={...G1.b};ok(E.__t.S.foes[id].me===1&&!E.__t.S.rival.gen,'düello galibiyeti skoru yazar, asıl rakibi değiştirmez');
  // Bitiş ekranında göndermeden çıktı, sayfa da yenilendi
  E=ac(E);el(E,'leave')?.click();ok(gor(E,'mine')&&!gor(E,'noMine')&&gor(E,'sendD')&&!gor(E,'sendB')&&!gor(E,'selfB')&&gor(E,'nick'),'sayfa yenilense de Düello ekranında gönderme düğmesi var; asıl run kazanılmadıysa yalnız düello build\'i gider');
  ok(/Fırat/.test(txt(E,'duelS'))&&/Testere/.test(txt(E,'duelS'))&&!txt(E,'asilS'),'hangi build\'in gideceği yazar: '+txt(E,'duelS'));setName(E,'Eş');
  const m=await bas(E,ron(E)),d=F.__t.dec(kod(m));ok(/Fırat, build'ini yendim/.test(m)&&/Skor 1-0/.test(m)&&d.w==='testere'&&JSON.stringify(d.b)===JSON.stringify(F.__t.dec(F.__t.enc({...G1.rem,b:b1})).b)&&d.gen===4&&d.hp===G1.rem.hp&&d.to===id&&d.sme===1,'rövanş rakip kartından gider: kazanan build, skor ve alıcı doğru');
  const g=await bas(E,el(E,'sendD')),dg=F.__t.dec(kod(g));ok(dg.w==='testere'&&!dg.to&&dg.code.split('-').slice(0,4).join()===d.code.split('-').slice(0,4).join(),'aynı build başka birine de gönderilebilir');
  // Aynı build kaç kez, hangi yoldan, hangi ad ve skorla gelirse gelsin bir galibiyettir
  F.location.hash=kod(m);await wait(60);const eid=E.__t.S.id;ok(F.__t.S.foes[eid].them===1&&/yendi/.test(txt(F,'rival')),'karşı taraf rövanşı görür, skor 0-1');play(F,'dalga',true);
  setName(E,'Eşim');E.__t.S.foes[id].them=1;for(const x of [kod(m),kod(g),kod(await bas(E,ron(E))),kod(await bas(E,el(E,'sendD')))])oyna(F,x,true);
  ok(F.__t.S.foes[eid].me===1&&F.__t.S.foes[eid].them===1,'aynı build yeniden gönderilip yeniden yenilse de skor 1-1 kalır');
  // Bu özellikten önce kazananlar: galibiyet geçmişten bulunur
  const eski=(w,f)=>{const once=w.localStorage.getItem('dunkuben1'),s=JSON.parse(once);delete s.sonD;for(const x of Object.values(s.foes))delete x.rem;f?.(s);w.localStorage.setItem('dunkuben1',JSON.stringify(s));const y=ac(w);w.localStorage.setItem('dunkuben1',once);return y};
  let K=eski(E,s=>{s.foes[id].n='Yeni ad';s.foes.fffff1={me:0,them:0,n:'Fırat',last:'d-3010000000000-2-1ul-43616e-fffff1',at:1}}),r=K.__t.S.foes[id].rem;
  ok(r&&r.w==='testere'&&JSON.stringify(r.b)===JSON.stringify(b1)&&r.gen===4&&r.hp===3000&&r.t>=1&&r.t<=60&&!K.__t.S.foes.fffff1.rem&&K.__t.S.sonD?.n==='Fırat','eski sürümde kazanılan düello geçmişten geri gelir; rakip adını değiştirse de, aynı adlı başka rakip olsa da doğru kişiye bağlanır');
  {const x=F.__t.dec(kod(await bas(K,ron(K))));ok(x.w==='testere'&&x.to===id&&x.sme===1&&JSON.stringify(x.b)===JSON.stringify(d.b),'geri gelen build rövanş olarak gönderilir');
   K.__t.S.foes[id].rem.hp=d.hp+111;const y=kod(await bas(K,ron(K)));oyna(F,y,true);ok(F.__t.dec(y).hp!==d.hp&&F.__t.S.foes[eid].me===1,'rövanşını eskiden göndermiş olan geri gelen build\'i de gönderirse galibiyet ikinci kez sayılmaz')}
  K=eski(E,s=>{const f=s.foes[id],k=(b,hp,no)=>'d-3'+b+'0000000-4-'+hp+'--'+no,h=s.hist.find(h=>h.win);f.won=[k('10000','1ul',id),k('20000','2bc',id)];s.foes={[id]:f,fffff2:{me:1,them:0,n:'',won:[k('30000','34i','fffff2')],last:'d-3010000000000-2-1ul--fffff2',at:1}};s.hist=[{...h,w:'dalga',gen:4,vs:'Arkadaşın'},{...h,w:'mayin',gen:4,vs:'Arkadaşın'}]});
  ok(K.__t.S.foes[id].rem.hp===3000&&K.__t.S.foes[id].rem.w==='dalga','aynı nesilden iki build\'i yenilen rakipte son yenilen esas alınır');
  K=eski(E,s=>{s.foes={}});ok(K.__t.S.sonD?.w==='testere'&&K.__t.S.sonD.hp===2400&&gor(K,'sendD')&&!ron(K),'rakip kaydı silinmişse build yine başka birine gönderilebilir');
  K=eski(E,s=>{s.hist=s.hist.filter(h=>!h.win)});ok(!K.__t.S.sonD&&!ron(K)&&gor(K,'noMine')&&K.__t.S.foes[id].me===1,'galibiyet geçmişte de yoksa skor durur, düğme çıkmaz');
  K=eski(E,s=>{s.hist.forEach(h=>h.vs='kendisi')});ok(!K.__t.S.sonD,'kendi build\'ini yenmek düello galibiyeti sayılmaz');
  K=eski(E,s=>{s.sonD={w:'civi',b:{}};s.foes[id].rem={w:'civi',b:{olmayan:3}};s.foes[id].won='bozuk';s.hist=[]});ok(!K.__t.S.sonD&&!ron(K)&&!K.errors.length,'bozuk kayıt oyunu durdurmaz');
  // Hem run hem düello galibiyeti olan ikisini de gönderebilir
  E.__t.S.rival={w:'dalga',b:{buz:2},gen:2,hp:3000};E.localStorage.setItem('dunkuben1',JSON.stringify(E.__t.S));E=ac(E,'en-US');E.document.documentElement.lang==='en'||el(E,'langB').click();
  ok(gor(E,'sendB')&&gor(E,'sendD')&&gor(E,'selfB')&&/last run win/.test(txt(E,'asilS'))&&/last duel win/.test(txt(E,'duelS'))&&!TRCH.test((txt(E,'mine')+txt(E,'noMine')+ron(E).textContent).replace(/Fırat/g,'')),'iki build ayrı düğmelerle gider, yazılar İngilizcede çevrili');
  ok(F.__t.dec(kod(await bas(E,el(E,'sendB')))).w==='dalga'&&F.__t.dec(kod(await bas(E,el(E,'sendD')))).w==='testere','her düğme kendi build\'ini gönderir');
  const h=[E,F,K].flatMap(w=>w.errors);ok(!h.length,'sayfa hatası yok '+h.join(';'))}
 console.log('Düellonun süresi');
 {const ac=(w,h)=>open(h||null,'tr-TR',false,w?{eski:w}:{}),el=(w,i)=>w.document.getElementById(i),A=ac(),t=A.__t,intro=()=>txt(A,'intro');setName(A,'Fırat');t.S.rival={w:'sacma',b:{zehir:2,buz:1},gen:3,hp:3000};const c=t.enc(t.S.rival);
  const bak=(w,ad)=>{const t=w.__t;t.start('civi');const g=t.G;return[g.run,g.xm,!!g.kisa,g.rv.hp,g.rv.gen,g.duel].join()},UZUN=[t.RUN,1,false,3000,3,true].join(),KISA=[120,t.KISA.xm,true,3000,3,true].join(),sor=w=>!el(w,'boy').hidden,sec=(w,k,o)=>{const b=el(w,'boy').querySelector(`[data-boy="${k}"]`);o?b.dispatchEvent(new w.MouseEvent('click',{bubbles:true,...o})):b.click()};
  el(A,'selfB').click();ok(sor(A)&&!t.D&&/Kısa ve hızlı.*Tam düello/.test(el(A,'boy').textContent.replace(/\s+/g,' '))&&/kendi build/.test(txt(A,'boyS')),'düelloya basınca boyu sorulur, seçilmeden düello açılmaz');
  sec(A,1,{detail:1});ok(sor(A)&&!t.D,'iki kez basan ikinci dokunuşla seçmiş olmaz');el(A,'boyX').click();ok(!sor(A)&&!t.D,'vazgeçince düello açılmaz');
  el(A,'selfB').click();A.dispatchEvent(new A.KeyboardEvent('keydown',{code:'Escape'}));ok(!sor(A)&&!t.D,'Escape de vazgeçer');
  A.document.querySelector('[data-ac="duello"]').click();await wait(30);el(A,'selfB').click();A.history.back();await wait(60);ok(!sor(A)&&!t.D&&!A.document.querySelector('.ek[data-ek="duello"]').hidden,'geri düğmesi yalnız soruyu kapatır, Düello ekranında kalınır');
  el(A,'selfB').click();sec(A,0);ok(!sor(A)&&/5 buçuk/.test(intro())&&bak(A)===UZUN,'kendi build\'inle tam düello normal run kadar sürer, seviye hızı da onunkidir, rakip olduğu gibidir '+bak(A));
  el(A,'leave').click();el(A,'selfB').click();sec(A,1);ok(/^2 dakika/.test(intro())&&bak(A)===KISA,'kısa ve hızlı seçilince 2 dakika, hızlı seviye, rakip yine olduğu gibi '+bak(A));el(A,'leave').click();t.start('civi');ok(t.G.run===t.RUN&&!t.G.duel,'düellodan çıkınca normal run gelir');
  let B=ac(null,c);await wait(30);ok(B.__t.D&&sor(B)&&el(B,'boyX').hidden&&txt(B,'boyS')===txt(B,'oynaR')&&/meydan okuyor/.test(txt(B,'boyS')),'bağlantıyla gelen düelloda da boyu sorulur, kimin meydan okuduğu yazar');
  B.dispatchEvent(new B.KeyboardEvent('keydown',{code:'Escape'}));ok(!sor(B)&&B.__t.D&&bak(B)===UZUN,'seçmeden kapatılan bağlantı düellosu tamdır');
  {const Z=ac(null,c);await wait(30);sec(Z,1);ok(!sor(Z)&&/^2 dakika/.test(txt(Z,'intro'))&&bak(Z)===KISA&&Object.keys(Z.__t.S.foes).length===Object.keys(B.__t.S.foes).length,'bağlantıyla gelen düello kısa da oynanır');const R=ac(Z);await wait(30);ok(!sor(R)&&bak(R)===KISA&&!Z.errors.length,'yenileyince yeniden sorulmaz, kısa kalır');
   const Y=ac(null,c);await wait(30);const Y2=ac(Y);await wait(30);ok(sor(Y2)&&el(Y2,'boyX').hidden,'cevaplanmadan yenilenirse yeniden sorulur');const bas=(w,b,key,repeat)=>{const e=new w.KeyboardEvent('keydown',{key,repeat,bubbles:true,cancelable:true});b.dispatchEvent(e);return e.defaultPrevented},kis=el(Y2,'boy').querySelector('[data-boy="1"]');ok(bas(Y2,kis,'Enter',true)&&bas(Y2,el(Y2,'selfB'),'Enter',true)&&!bas(Y2,kis,'Enter',false)&&!bas(Y2,kis,'Tab',true),'basılı tutulan Enter soruyu ne cevaplar ne yeniden açar, tek basış ve Tab serbest');sec(Y2,0);const Y3=ac(Y2);await wait(30);ok(!sor(Y3)&&bak(Y3)===UZUN&&!Y3.errors.length,'tam seçilince de yeniden sorulmaz')}
  const dug=()=>[...B.document.querySelectorAll('#foes [data-f]')];const Y=w=>{const n=open(null,'tr-TR',false,{eski:w});return n};
  B.__t.D=null;el(B,'code').value='x';el(B,'code').value=c;el(B,'code').oninput();ok(sor(B)&&dug().length===1,'yapıştırılan kodda da sorulur, rakip satırında tek düello tuşu var');sec(B,0);
  dug()[0].click();ok(sor(B),'arkadaşın satırında da sorulur');sec(B,1);ok(/^2 dakika/.test(txt(B,'intro'))&&bak(B)===KISA,'arkadaşa kısa düello');B=Y(B);await wait(30);ok(B.__t.D&&bak(B)===KISA,'kısa düello yenileyince de kısa kalır');
  B.__t.menu('duello');dug()[0].click();sec(B,0);ok(bak(B)===UZUN,'aynı rakibe normal süreli düello');B=Y(B);await wait(30);ok(bak(B)===UZUN,'normal süreli olan yenileyince de öyle kalır');
  {const gun=(s,g)=>{saatKur(B,s);const t=B.__t;t.D=t.gunD();t.start('civi');return t.D.gun===g&&[t.G.run,t.G.xm,!!t.G.kisa].join()};
   ok(gun('2026-12-29T20:59:30Z','2026-12-29')==='120,2.6,true'&&gun('2026-12-29T21:00:00Z','2026-12-30')===[t.RUN,1,false].join()&&gun('2027-01-01T20:59:30Z','2027-01-01')===[t.RUN,1,false].join()&&gun('2027-01-01T21:00:00Z','2027-01-02')==='120,8,true'&&gun('2027-06-15T09:00:00Z','2027-06-15')==='120,8,true'&&el(B,'boy').hidden,'günün gölgesi 29 Aralık 2026\'ya kadar 2 dakikalıktır, 1 Ocak 2027\'ye kadar normal run kadar sürer, 2 Ocak\'tan beri kısa ve hızlıdır');B.Date=B.__D0}
  // Yoklama ve çekim noktaları: normal süreli düelloda run'daki gibi, kısa olanda yok
  const vis=k=>{t.D={w:'sacma',b:{},hp:3000,gen:3,name:'X',id:'',to:'',code:'',...(k&&{kisa:1})};t.start('civi');t.G.t=k?119:t.VIS.at;t.G.olP=[];for(const q of['yuru','damla','can','halka','yokla'])t.S.tips[q]=1;for(let i=0;i<90;i++){t.G.p.inv=9;t.step(1/60)}const soz=t.G.vis&&t.G.soz?.m;return t.G.vis?soz||'sus':''};ok(/^(X senden|Asıl dövüş)/.test(vis(0))&&!vis(1),'rakip normal süreli düelloda yarı yolda yoklar, kısa olanda yoklamaz');
  // Geçmiş hangi saniyede final başladığını yazar: kaybolan galibiyetin dövüş süresi iki boyda da doğru bulunur
  for(const [k,run] of [[0,t.RUN],[1,120]]){const Z=ac(null,null);el(Z,'code').value=c;el(Z,'code').oninput();if(k)Z.__t.D.kisa=1;play(Z,'testere',true);const s=Z.__t.S,h=s.hist[0],ft=Math.round(s.sonD.t),v=Z.__t.skor();ok(h.bas===run&&Math.abs(h.t-run-ft)<=1&&!!v.uzun===!k&&v.duello,'geçmişe finalin başladığı an, skora düellonun boyu yazılır '+[h.bas,h.t,ft]);
   s.sonD=null;for(const f of Object.values(s.foes))delete f.rem;Z.localStorage.setItem('dunkuben1',JSON.stringify(s));const K=ac(Z);ok(Math.abs(K.__t.S.sonD.t-ft)<=1,'geçmişten bulunan galibiyetin süresi doğru '+K.__t.S.sonD.t);if(k){delete s.hist[0].bas;Z.localStorage.setItem('dunkuben1',JSON.stringify(s));ok(Math.abs(ac(Z).__t.S.sonD.t-ft)<=1,'eski kayıtta 2 dakika sayılır')}}
  ok(!A.errors.length&&!B.errors.length,'sayfa hatası yok '+[...A.errors,...B.errors].join(';'))}
 console.log('Rakip oku');
 {const W=open(null,'tr-TR'),t=W.__t,el=i=>W.document.getElementById(i),ok2=()=>el('rakB').click(),ana=()=>!W.document.querySelector('.ana').hidden,kim=()=>txt(W,'oynaR'),vs=()=>el('cvVs').style.display!=='none',PX8='0'.repeat(192);
  ok(/Yabancı/.test(kim())&&txt(W,'oynaS')==='Yaklaşık 6 dakika'&&vs(),'ana ekranda rakip, tahmini süre ve yüzsüz rakibin yerinde VS var');
  ok2();ok(W.document.querySelector('[data-ek="duello"]').hidden===false&&!t.D,'arkadaş bağlantısı yokken ok Düello ekranını açar');el('geriB').click();await wait(60);
  // Üç arkadaş: Ayla (yüzlü), Can, bozuk kayıt. En son gelen önce
  const ayla='d-1200000000000-3-1ul-41796c61-abc123-f'+PX8+'z',can='d-3010000000000-2-1ul-43616e-abc456';
  t.S.rival={w:'sacma',b:{zehir:2},gen:3,hp:3000};t.S.foes={abc123:{me:2,them:1,n:'Ayla',last:ayla,at:30},ffffff:{me:0,them:0,n:'Bozuk',last:'bozuk',at:20},abc456:{me:0,them:0,n:'Can',last:can,at:10}};
  el('langB').click();el('langB').click();const sira=[];for(let i=0;i<7;i++){ok2();sira.push((/Ayla|Can|Dünkü sen/.exec(kim())||['?'])[0]+(ana()?'':'!')+(vs()?' VS':''))}
  ok(sira.join()==='Ayla,Can VS,Dünkü sen VS,Ayla,Can VS,Dünkü sen VS,Ayla','ok sırayla arkadaşlara, sonra asıl rakibe geçer, ana ekranda kalır, resim rakibi izler: '+sira.join());
  ok(t.S.foes.abc123.at===30&&t.S.foes.abc456.at===10&&t.S.foes.abc123.me===2,'ok arkadaşların sırasını ve skoru değiştirmez');
  ok(/Ayla/.test(el('rival').textContent)&&(t.start('civi'),t.G.duel&&!t.G.kisa&&t.G.run===t.RUN&&t.G.rv.name==='Ayla'),'okla seçilen arkadaşla normal süreli düello başlar');
  {const Y=open(null,'tr-TR',false,{eski:W});ok(Y.__t.D?.name==='Ayla'&&Y.__t.S.foes.abc456.at===10&&Y.__t.S.foes.abc123.at===30,'seçim yenileyince durur, sıra yine değişmez')}
  // Kısa düello ve kendi build'in okun sırasında yok, ok boyunu da sormaz
  const boy=k=>el('boy').querySelector(`[data-boy="${k}"]`).click();ok(el('boy').hidden,'okla seçilen rakipte boyu sorulmaz');
  el('toMenu').click();el('leave').click();W.document.querySelector('#foes [data-f="abc123"]').click();boy(1);el('geriB').click();await wait(60);ok(t.D.kisa&&txt(W,'oynaS')==='Yaklaşık 3 dakika','Düello ekranından seçilen kısa düelloda süre kısalır');
  ok2();ok(t.D.name==='Can'&&!t.D.kisa&&txt(W,'oynaS')==='Yaklaşık 6 dakika','ok kısa düellodan normal süreli olana geçer');
  for(const k of[0,1]){el('selfB').click();boy(k);el('geriB').click();await wait(60);ok2();ok(!t.D&&/Dünkü sen/.test(kim()),'kendi build\'inle düellodan ok asıl rakibe döndürür')}
  t.face={me:{toDataURL:()=>''},rv:{toDataURL:()=>''},px:PX8};el('langB').click();ok(!vs()&&txt(W,'oynaS')==='About 6 minutes'&&el('rakB').getAttribute('aria-label')==='Change rival','dünkü sen senin yüzünü taşır, yazılar İngilizcede çevrili');
  t.S.rival={w:'civi',b:{},gen:0,hp:2400};el('langB').click();ok(vs()&&el('cvE1').style.display==='none','Yabancı senin yüzünü taşımaz, VS yazar');
  ok(!W.document.querySelector('#cvG #cvVs')&&!W.errors.length,'VS yalnızca kapaktadır, hikâyedeki gölgeye karışmaz; sayfa hatası yok '+W.errors.join(';'))}
 console.log('Ana ekran ve alt ekranlar');
 {const M=open(null,'tr-TR'),d=M.document,acik=()=>[...d.querySelectorAll('.ek')].filter(e=>!e.hidden).map(e=>e.dataset.ek).join(),bas=k=>d.querySelector(`[data-ac="${k}"]`).click();
  ok(acik()===''&&!d.querySelector('.ana').hidden&&d.getElementById('ekB').hidden,'oyun ana ekranla açılır');
  const tus=[...d.querySelectorAll('[data-ac]')].map(b=>b.dataset.ac),bol=[...d.querySelectorAll('.ek')].map(e=>e.dataset.ek).filter(Boolean);
  ok(new Set(tus).size===tus.length&&[...tus].sort().join()===[...bol].sort().join(),'her tuşun ekranı, her ekranın tuşu var: '+tus.join(', '));
  let iyi=true;for(const k of tus){bas(k);if(acik()!==k||!txt(M,'ekT')||d.getElementById('ekB').hidden)iyi=false;d.getElementById('geriB').click();if(acik()!==''||d.getElementById('ekB').hidden!==true)iyi=false}
  ok(iyi,'tuşlar kendi ekranını açar, geri tuşu ana ekrana döner');await wait(500);
  bas('hikaye');await geriGit(M);ok(acik()==='','telefonun geri düğmesi alt ekrandan ana ekrana döner');
  bas('ayar');d.getElementById('geriB').click();bas('duello');await wait(60);ok(acik()==='duello','geri tuşundan hemen sonra açılan ekran kapanmaz');
  const Y=open(null,'tr-TR',false,{eski:M});ok(Y.document.querySelector('.ana').hidden===false,'yeni açılışta ana ekran gelir');
  M.location.hash='d-1200000000000-3-1ul-41796c61-abc123';await wait(60);ok(acik()==='silah'&&/Ayla sana/.test(txt(M,'oynaR')),'düello bağlantısı silah ekranını açar, Oyna tuşunda da yazar');
  d.getElementById('leave').click();ok(acik()==='silah'&&/Yabancı/.test(txt(M,'oynaR')),'düellodan çıkınca silah ekranında kalınır');
  M.__t.start('civi');await geriGit(M);ok(M.__t.mode==='pause','run sırasında tarayıcının geri düğmesi oyunu kapatmaz, duraklatır');
  birakIki(M);d.getElementById('toMenu').click();ok(acik()==='silah','"Silah değiştir" silah ekranını açar');
  bas('ayar');d.getElementById('resetB').click();d.getElementById('resetB').click();ok(acik()==='ayar'&&txt(M,'resetB')==='Rakip sıfırlandı','rakip sıfırlanınca ayarlarda kalır ve söyler');
  d.getElementById('geriB').click();await wait(60);bas('ayar');ok(txt(M,'resetB')==='Rakibi sıfırla','"Rakip sıfırlandı" yazısı ekrandan çıkınca gider');
  M.__t.start('civi');let kal=true;for(let i=0;i<3;i++){await geriGit(M);kal&&=M.__t.mode==='pause';d.getElementById('resume').click();kal&&=M.__t.mode==='play'&&!!M.history.state?.ek}ok(kal,'run sırasında geri düğmesi her seferinde duraklatır');
  d.getElementById('pauseB').click();for(let i=0;i<2;i++){await geriGit(M)}ok(M.__t.mode==='pause'&&!!M.history.state?.ek,'duraklatılmışken geri düğmesi run\'ı kaybettirmez');d.getElementById('resume').click();
  d.getElementById('pauseB').click();birakIki(M);d.getElementById('toMenu').click();bas('yuz');d.getElementById('face').hidden=false;await geriGit(M);
  ok(d.getElementById('face').hidden&&acik()==='yuz','yüz kırpma açıkken geri düğmesi yalnızca onu kapatır');
  // Oyunun geri tuşu, adımı oyun eklemediyse önceki siteye gitmemeli
  {const Z=open('d-0110000','tr-TR'),z=Z.document;ok(!Z.location.hash,'bozuk bağlantı adresten silinir');let n=0;const ge=Z.history.back.bind(Z.history);Z.history.back=()=>{n++;ge()};
   const boy=Z.history.length;z.querySelector('[data-ac="ayar"]').click();z.getElementById('geriB').click();await wait(60);ok(Z.history.length===boy+1&&n===1&&!z.querySelector('.ana').hidden,'bozuk bağlantıdan sonra alt ekran ve geri tuşu çalışır')}
  {const Z=open(null,'tr-TR'),z=Z.document,ge=Z.history.back.bind(Z.history);Z.history.back=()=>setTimeout(ge,700);z.querySelector('[data-ac="ayar"]').click();z.getElementById('geriB').click();z.querySelector('[data-ac="duello"]').click();await wait(900);
   ok(!z.querySelector('[data-ek="duello"]').hidden&&Z.history.state?.ek==='duello','yavaş telefonda geri haberi geç gelse de yeni açılan ekran kapanmaz')}
  {const Z=open(null,'tr-TR'),z=Z.document;let n=0;const ge=Z.history.back.bind(Z.history);Z.history.back=()=>{n++;ge()};z.querySelector('[data-ac="ayar"]').click();z.getElementById('geriB').click();z.getElementById('langB').click();await wait(60);ok(n===1&&!z.querySelector('.ana').hidden,'geri tuşundan hemen sonra dil değişince ikinci kez geri gidilmez')}
  {const Z=open('d-1200000000000-3-1ul-41796c61-abc123','tr-TR',false,{eski:open('d-1200000000000-3-1ul-41796c61-abc123','tr-TR',false,{eski:{location:{href:'https://example.test/game/#d-1200000000000-3-1ul-41796c61-abc123'},localStorage:{length:0},sessionStorage:{length:0}},kapali:true}),kapali:true}),z=Z.document;await wait(30);
   let n=0;Z.history.back=()=>n++;ok(!!Z.location.hash&&!z.getElementById('ekB').hidden,'sekme kaydı kapalıyken bağlantı adreste kalır');z.getElementById('geriB').click();ok(n===0&&!z.querySelector('.ana').hidden,'bağlantı adresteyken geri tuşu oyundan çıkarmaz')}
  ok(M.errors.length===0,'ekranlarda sayfa hatası yok '+M.errors.join(';'))}
 {const Z=open(null,'tr-TR'),a=Z.document.querySelector('.ana .ust>:last-child');ok(a.id==='apkB'&&/indir/.test(a.getAttribute('aria-label')),'APK indirme tuşu ana ekranın sağ üst köşesinde');
  Z.document.getElementById('langB').click();ok(/^Download/.test(a.getAttribute('aria-label')),'APK tuşunun adı İngilizceye çevrilir')}
 console.log('Uygulamada aç');
 {const UYG='io.github.aterist.dunkuben',kod=A.__t.enc(A.__t.S.rival),site='https://aterist.github.io/dunku-ben/';
  const ac=(h,yuklu,o={})=>open(h,'tr-TR',false,{...o,yuklu}),tus=w=>[...w.document.querySelectorAll('.uyg')],var1=[{platform:'play',id:UYG}];
  const coz=a=>{const m=/^intent:\/\/([^]*)#Intent;([^]*);end$/.exec(a.getAttribute('href')),o=Object.fromEntries(m[2].split(';').map(p=>[p.slice(0,p.indexOf('=')),p.slice(p.indexOf('=')+1)]));return{adres:o.scheme+'://'+m[1],paket:o.package,yedek:decodeURIComponent(o['S.browser_fallback_url'])}};
  for(const [ad,y,o] of [['bilmeyen tarayıcı',undefined],['uygulama yüklü değil',[]],['başka uygulama',[{platform:'play',id:'com.baska'}]],['dokunmatiği olmayan bilgisayar',var1,{fare:true}],['soruya hata veren tarayıcı',null]]){
   const w=ac(kod,y,o);await wait(20);ok(!tus(w).length&&!w.document.getElementById('apkB').hidden&&!w.errors.length,'tuş çıkmaz, APK tuşu durur: '+ad)}
  const w=ac(null,var1);await wait(20);const d=w.document;
  ok(tus(w).length===1&&tus(w)[0].parentNode.matches('.ana .ust')&&tus(w)[0].textContent==='Uygulamada aç'&&d.getElementById('apkB').hidden,'uygulama yüklüyse ana ekranda tek tuş çıkar, APK tuşu gider');
  {const c=coz(tus(w)[0]),l=JSON.parse(decodeURIComponent(d.querySelector('link[rel=manifest]').href.split(',')[1]));ok(c.adres===site&&c.paket===UYG&&c.yedek===site&&l.related_applications[0].id===UYG,'tuş oyunun adresini uygulamaya yollar, açılamazsa sayfaya döner')}
  d.getElementById('langB').click();ok(tus(w).length===1&&tus(w)[0].textContent==='Open in the app','dil değişince yazısı da değişir, tuş çoğalmaz');
  d.getElementById('selfB').click();d.querySelector('[data-boy="0"]').click();ok(w.__t.D?.own&&tus(w).length===1&&coz(tus(w)[0]).adres===site,'kendi build\'iyle düello bağlantı sayılmaz');
  const v=ac(kod,var1);await wait(20);ok(!v.location.hash&&tus(v).length===2&&tus(v)[1].nextElementSibling.id==='leave'&&tus(v).every(a=>{const c=coz(a);return c.adres===site+'#'+kod&&c.yedek===site+'#'+kod}),'adres temizlense de düello kartındaki ve ana ekrandaki tuş düelloyu taşır');
  const n=v.__t.dec(new URL(coz(tus(v)[1]).adres).hash);ok(n.name==='Ali'&&n.w==='sacma'&&n.b.zehir===2,'uygulamaya giden kod aynı düello');
  const y=ac(null,var1,{eski:v});await wait(20);ok(y.__t.D?.name==='Ali'&&tus(y).length===2&&coz(tus(y)[1]).adres===site+'#'+kod,'sayfa yenilenince de tuş düelloyu taşır');
  v.document.getElementById('leave').click();ok(tus(v).length===1&&coz(tus(v)[0]).adres===site,'düellodan çıkınca tuş yalnızca oyunu açar');
  v.document.querySelector('[data-ac="gunluk"]').click();v.document.querySelector('#gunB .go,#gunB button.go')?.click();ok(tus(v).every(a=>coz(a).adres===site),'günün gölgesi bağlantıya girmez')}
 console.log('Kayıp ve normal oyun');
 G=play(B,'civi',false);await wait(1300);ok(B.document.getElementById('eSend').hidden,'kaybedince rövanş düğmesi yok');
 {const e=B.document.getElementById('end');ok(!e.hidden&&B.document.getElementById('hud').hidden,'bitiş ekranı açılınca oyun göstergeleri kapanır');
  ok(e.dataset.son===(G.boss?'rakip':'suru')&&/Killed by/.test(txt(B,'eK'))&&/Time\d:\d\d/.test(txt(B,'eK'))&&!TRCH.test(e.textContent.replace(/Ali|Ben/g,'')),'kayıp ekranı doğru resmi ve bilgileri İngilizce gösterir: '+txt(B,'eK'));
  B.__t.D=null;B.__t.start('civi');B.document.getElementById('pauseB').click();birakIki(B);ok(e.dataset.son==='birak'&&!/Killed/.test(txt(B,'eK')),'bırakılan run ölüm nedeni göstermez');
  play(B,'dalga',true);ok(e.dataset.son==='kazan'&&txt(B,'eT')==='You won'&&/Fight time\d+ s/.test(txt(B,'eK'))&&!TRCH.test(e.textContent.replace(/Ali|Ben/g,'')),'kazanma ekranı: '+txt(B,'eK')+' '+txt(B,'eS'));
  for(const u of e.querySelectorAll('use'))ok(B.document.querySelector(u.getAttribute('href')),'bitiş resmindeki figür bulundu '+u.getAttribute('href'))}
 console.log('Kazanınca yeni gölgen ve ona güçlü iki silah');
 {const KUTU=['eArt','eT','eQ','eGK'],once=(a,b)=>!!(a.compareDocumentPosition(b)&4);
  // Sayfa çizilmeden yükseklik tahmini: yazı boyu, satır aralığı ve boşluklar CSS'ten okunur, harfler gerçekte olduğundan geniş sayılır.
  // Oynatan iki düğmenin alt kenarının ekranın neresine geldiğini söyler (gen, yuk: ekran)
  const altKenar=(w,gen,yuk)=>{const d=w.document,el=i=>d.getElementById(i),cs=e=>w.getComputedStyle(e),num=(e,p)=>parseFloat(cs(e)[p])||0,miras=(e,p)=>{for(;e;e=e.parentElement){const v=cs(e)[p];if(v&&!/normal|inherit|clamp/.test(v))return parseFloat(v)}return p==='fontSize'?17:1.5};
   const kenar=e=>num(e,'paddingTop')+num(e,'paddingBottom'),satir=(e,g,yazi=e.textContent)=>{const f=miras(e,'fontSize');let lh=miras(e,'lineHeight');if(lh<5)lh*=f;const sig=Math.floor(g/(f*.56));let n=1,x=0;for(const k of yazi.trim().split(/\s+/)){if(x&&x+1+k.length>sig){n++;x=k.length}else x+=(x?1:0)+k.length}return n*lh};
   const g=gen-32,kut=el('eGK'),ic=g-num(kut,'paddingLeft')-num(kut,'paddingRight'),ara=num(kut,'rowGap')||num(kut,'gap'),ol=d.querySelector('#end .olum'),gk=kut.querySelector('.gk'),ad=gk.querySelector('b'),p=kut.querySelector('p'),not=kut.querySelector('#eGK>small'),b=[...kut.querySelectorAll('button')];
   const [,enAz,oran,enCok]=html.match(yuk>700?/#eArt\{[^}]*height:clamp\((\d+)px,(\d+)vh,(\d+)px\)/:/max-height:700px\)\{#end:has\(#eG:not\(\[hidden\]\)\) #eArt\{height:clamp\((\d+)px,(\d+)vh,(\d+)px\)/).map(Number),resim=Math.min(enCok,Math.max(enAz,yuk*oran/100));
   const baslik=Math.min(40,Math.max(27,gen*.08))*1.2+17,bos=14,dugme=Math.max(...b.map(x=>kenar(x)+satir(x,ic/2,x.querySelector('span').firstChild.textContent)+satir(x.querySelector('small'),(ic-num(x.parentElement,'gap'))/2-12-28-6)));
   const y=20+(ol.hidden?0:satir(ol,g,'x')+kenar(ol)+bos)+resim+bos+baslik+bos+satir(el('eQ'),g)+bos+kenar(kut)+satir(kut.querySelector('b'),ic)+ara+satir(ad,ic-42)+satir(gk.querySelector('small'),ic-42)+ara+satir(p,ic)+ara+satir(not,ic)+ara+dugme;
   if(!(y>300))throw new Error('yükseklik okunamadı '+y);return y};
  for(const dil of ['tr-TR','en-US']){const w=open(null,dil),t=w.__t,d=w.document,el=i=>d.getElementById(i),en=dil==='en-US',g=i=>t.WEP[i].n;
   // En uzun hâl: rakibin mayınıyla biten dövüş, en uzun adlı altı güç, en uzun galibiyet sözü
   const uzun=Object.fromEntries(Object.keys(t.UP).sort((a,b)=>t.UP[b].n.length-t.UP[a].n.length).slice(0,6).map(k=>[k,3]));
   t.S.rival={w:'sacma',b:{zehir:2,buz:1},gen:4,hp:2600};t.S.bul={};t.start('mayin');t.G.visDone=true;t.G.t=t.G.run-.01;for(let i=0;i<9&&!t.G.boss;i++){t.G.p.hp=t.G.p.max;t.step(1/60)}t.G.b=uzun;t.G.bossT=t.G.t-45;
   for(let i=0;i<9e3&&!t.G.over;i++){const G=t.G;G.p.hp=G.p.max;G.boss.hp=Math.min(G.boss.hp,1);G.boss.alt=0;G.p.x=G.boss.x+45;G.p.y=G.boss.y;t.step(1/60)}
   ok(t.G.win&&t.S.rival.w==='mayin'&&t.S.rival.gen===5,'run kazanıldı, build yeni gölge oldu '+dil);
   const kutu=el('eGK').textContent,guclu=[...d.querySelectorAll('#eGK [data-gs]')],r=t.S.rival,hamle=t.IMZA[t.imza(r)].n;
   ok(!el('eG').hidden&&kutu.includes(g('mayin'))&&Object.keys(uzun).every(k=>kutu.includes(t.UP[k].n))&&kutu.includes(en?'When its health drops to half':'Canı yarıya inince')&&(en||kutu.includes(hamle)),'yeni gölgenin silahı, güçleri ve hamlesi yazar: '+kutu);
   ok(guclu.length===2&&guclu.every(b=>t.BEATS[b.dataset.gs].includes('mayin')&&b.textContent.includes(g(b.dataset.gs))&&b.textContent.includes(Math.round(t.EDGE.up*100-100)+(en?'%':''))&&b.classList.contains('go')),'ona güçlü iki silah doğru, fazla hasarı oyundaki sayıyla aynı');
   ok(guclu.every(b=>[el('eK'),el('eD'),el('eSend'),el('again')].every(x=>once(b,x)))&&once(el('again'),el('eK'))&&once(el('eK'),el('eSend')),'oynatan düğmeler sonuçların ve paylaşmanın üstünde');
   {const G=t.G,b=G.boss,vur=k=>{G.rv={...G.rv,w:k,b:{}};b.dead=false;b.shield=b.alt=0;b.hp=b.max=1e6;t.hit(b,100,'patlama',false);return 1e6-b.hp},ayni=vur('mayin'),notr=vur(t.BEATS.mayin[0])/t.EDGE.up,yazan=+/\d+/.exec(el('againC').textContent)[0];
    ok(ayni>0&&Math.abs(100*(1-ayni/notr)-yazan)<.01,`yazan ceza oyunun hesabıyla aynı: ${yazan}`)}
   ok(!el('again').classList.contains('go')&&!el('againC').hidden&&el('againC').textContent.includes('−'+(en?'20%':'%20')),'"Aynı silahla tekrar" ikincil ve cezasını söyler: '+el('again').textContent);
   ok(!Object.keys(t.BIR).some(k=>kutu.includes(t.BIR[k].n))&&(!en||!TRCH.test(el('end').textContent)),'kutuda yalnız güçlerin adı var, İngilizcede Türkçe kalmaz '+dil);
   el('eQ').lastElementChild.textContent=en?"Today you're better than me. Let's see if tomorrow you're better than yourself.":t.SOZ.kazan.ben.reduce((a,b)=>b.length>a.length?b:a);for(const e of d.querySelectorAll('.olum'))e.hidden=false;
   for(const [gn,yk] of [[360,740],[390,844],[390,664],[360,640]]){const y=altKenar(w,gn,yk);ok(y<yk,`${gn}×${yk} ekranda oynatan düğmeler kaydırmadan görünür, alt kenar en uzun yazılarla ${Math.round(y)} (${dil})`)}
   ok(w.errors.length===0,'hata yok '+w.errors.join(';'))}
  const w=open(null,'tr-TR'),t=w.__t,d=w.document,el=i=>d.getElementById(i),gs=()=>[...d.querySelectorAll('#eGK [data-gs]')];
  const sonda=m=>ok(el('eG').hidden&&!gs().length&&el('again').classList.contains('go')&&once(el('eK'),el('again'))&&once(el('eSend'),el('again'))&&once(el('eS'),el('eY'))&&once(el('eY'),el('eD')),m+': kutu yok, düğmeler eski yerinde');
  play(w,'testere',true);await wait(1300);const a=gs()[1],k=a.dataset.gs;a.click();ok(t.mode==='end','sonuç ekranı açılır açılmaz gelen dokunuş run başlatmaz');el('again').click();ok(t.mode==='end','aynısı "Aynı silahla tekrar" için de geçerli');
  await wait(450);a.click();ok(t.mode==='play'&&t.G.w===k&&t.G.rv.w==='testere'&&!t.G.duel&&el('end').hidden,'güçlü silaha dokununca o silahla yeni gölgeye karşı run başlar');
  play(w,k,false);sonda('yenilgi');ok(el('againC').hidden,'başka silahla ceza yazmaz');play(w,'testere',false);ok(!el('againC').hidden,'rakiple aynı silahla yenilince de ceza yazar');{const r=t.S.rival;t.S.rival={...r,w:'mizrak'};play(w,'mizrak',false);ok(el('againC').hidden,'Mızrak\'lı rakibe Mızrak\'la yenilince ceza yazmaz, çünkü yoktur');t.S.rival=r}
  t.start('testere');el('pauseB').click();birakIki(w);sonda('bırakılan run');
  for(const g of ['2026-12-29','2026-12-30','2027-01-02']){saatKur(w,g+'T09:00:00Z');t.D=t.gunD();play(w,t.D.w,true);sonda('günün gölgesi '+g)}w.Date=w.__D0;ok(!el('againC').hidden&&!!txt(w,'eS'),'günün gölgesinde de aynı silahın cezası yazar');
  t.D=t.dec('d-1200000000000-3-1ul-41796c61-abc123');play(w,'dalga',true);sonda('arkadaş düellosu');ok(/Dalga/.test(txt(w,'eD'))&&!el('eS').hidden,'düelloda build ve açıklama eskisi gibi');
  t.D=null;play(w,'dalga',true);ok(!el('eG').hidden&&gs().length===2&&el('eS').hidden&&once(el('again'),el('eK')),'sonraki asıl galibiyette kutu geri gelir');ok(!w.errors.length,'hata yok '+w.errors.join(';'))
  console.log('İlk yenilgide kendi gölgenle kısa dövüş');
  // Güçleri belli bir run'ı kaybettirir. Dövüş bitene kadar oynatır (kazan: gölge düşer)
  const kaybet=async(w,silah,b,an=60)=>{const t=w.__t;t.start(silah);t.G.b={...b};t.G.t=an;t.G.dmg={silah:10,...Object.fromEntries(Object.keys(b).map((k,i)=>[k,50-i]))};t.G.p.inv=0;t.hurt(1e4,'Yürüyen');await wait(1300);await wait(450)};
  const bitir=async(w,kazan)=>{const t=w.__t;for(let i=0;i<9e3&&!t.G.over;i++){const G=t.G;if(t.mode==='level'){t.take(G.offer[0]);continue}G.p.hp=G.p.max;if(G.boss&&G.t-G.bossT>1){if(!kazan){G.p.inv=0;t.hurt(1e4,'Rakibin mayını');break}G.boss.hp=Math.min(G.boss.hp,1);G.boss.alt=0;G.p.x=G.boss.x+45;G.p.y=G.boss.y}t.step(1/60)}t.draw();await wait(1300);await wait(450)};
  const GUC={zincir:2,buz:1,vampir:1},LISTE='dunkuben_sira',ozu=w=>{const{t:tas,...S}=JSON.parse(JSON.stringify(w.__t.S)),o=S.omur||{};return JSON.stringify([S.rival,S.hist,S.dene,S.enGen,S.ar,S.sonD,S.rem,S.foes,o.r,o.z,o.o,o.w,w.localStorage.getItem(LISTE)])};
  // Sekmeler yan yana oynar: bekleme süreleri üst üste binmez
  await Promise.all([['tr-TR',true],['tr-TR',false],['en-US',true],['en-US',false]].map(async([dil,kazan])=>{const w=open(null,dil),t=w.__t,d=w.document,el=i=>d.getElementById(i),en=dil==='en-US',ad=(en?'en':'tr')+(kazan?' kazanınca':' yenilince');w.localStorage.setItem(LISTE,JSON.stringify({bekle:[],liste:{k:'abcdefgh',g:'sahte',s:'x'}}));
   await kaybet(w,'dalga',GUC);const b=[...d.querySelectorAll('#eGK [data-gs]')],k=el('eGK').textContent;
   ok(!el('eG').hidden&&k.includes(t.WEP.dalga.n)&&Object.keys(GUC).every(g=>k.includes(t.UP[g].n))&&b.length===2&&b.every(x=>t.BEATS[x.dataset.gs].includes('dalga'))&&!t.S.ilk&&JSON.stringify(JSON.parse(w.localStorage.getItem('dunkuben1')).ilkB)===JSON.stringify({w:'dalga',b:GUC,imza:'zincir'}),'ilk yenilgide gölgen uyanır, kaybettiğin run\'daki build\'i ve ona güçlü iki silah yazar ('+ad+')');
   ok(!el('again').classList.contains('go')&&once(b[1],el('again'))&&el('eSend').hidden&&(!en||!TRCH.test(el('end').textContent)),'istemeyen eskisi gibi tekrar oynar ('+ad+')');
   if(kazan){const g=JSON.parse(JSON.stringify(t.G.b));t.G.b=Object.fromEntries(Object.keys(t.UP).sort((x,y)=>t.UP[y].n.length-t.UP[x].n.length).slice(0,6).map(q=>[q,3]));el('eGK').querySelector('small').textContent=Object.keys(t.G.b).map(q=>t.UP[q].n+' 3').join(', ');for(const [gn,yk] of [[360,740],[390,844],[390,664],[360,640]]){const y=altKenar(w,gn,yk);ok(y<yk,`${gn}×${yk} ekranda dövüş düğmeleri kaydırmadan görünür, alt kenar ${Math.round(y)} (${dil})`)}t.G.b=g}
   const once1=ozu(w);b[0].click();const G=t.G;
   {const k=JSON.parse(w.localStorage.getItem('dunkuben1'));ok(t.S.ilk===2&&k.ilk===2&&!k.ilkB&&!t.ilkBekler(),'hak dövüş başlayınca harcanır ('+ad+')')}
   ok(t.mode==='play'&&G.w===b[0].dataset.gs&&JSON.stringify(G.b)===JSON.stringify(GUC)&&JSON.stringify(G.rv.b)===JSON.stringify(GUC)&&G.rv.w==='dalga'&&G.rv.imza==='zincir'&&G.duel&&t.D===null&&G.p.max===90&&G.L===5,'iki taraf da aynı güçlerle başlar, dövüş menüde kalmaz ('+ad+')');
   for(let i=0;i<60*(t.ILK.bas+1)&&!t.G.boss;i++){G.p.hp=G.p.max;t.step(1/60)}
   ok(G.boss&&G.t<t.ILK.bas+.1&&el('bname').textContent.startsWith(en?'Your shadow':'Gölgen')&&!t.S.tips.final&&!G.tip,'gölge birkaç saniyede gelir, asıl finalin ipucu harcanmaz ('+ad+')');
   if(kazan){t.G.tq=['oto'];t.G.tt=0;t.step(1/60);ok(!!t.G.tip,'otomatik seçimin nereden kapanacağı kısa dövüşte de yazar ('+ad+')')}
   t.face={me:{toDataURL:()=>''},rv:{toDataURL:()=>''},px:'0'.repeat(192)};await bitir(w,kazan);ok(el('cvE2').style.display==='none','sonuç resmindeki gölge senin yüzünü taşır ('+ad+')');t.face=null;
   ok(t.mode==='end'&&t.G.win===kazan&&txt(w,'eT')===(en?(kazan?'You beat your own shadow.':'Your shadow won'):(kazan?'Kendi gölgeni yendin.':'Gölgen kazandı'))&&el('eQ').dataset.kim==='ilk'&&(kazan||d.querySelector('#end .olum .o').textContent===(en?'Your shadow':'Gölgen')),'dövüş biter ('+ad+')');
   ok(ozu(w)===once1&&!d.querySelector('#eK .skr'),'rakibe, geçmişe, denemelere, sayaçlara, skora ve sıralamaya yazılmaz ('+ad+')');
   ok(el('eG').hidden&&el('eSend').hidden&&el('again').classList.contains('go')&&/Yabancı|Stranger/.test(el('again').textContent)&&!el('eS').hidden&&(!en||!TRCH.test(el('end').textContent)),'sonunda asıl oyuna döner, paylaşma düğmesi yok ('+ad+')');
   el('again').click();ok(t.mode==='play'&&t.G.w==='dalga'&&!t.G.duel&&t.G.run===330&&!t.G.rv.gen&&!Object.keys(t.G.b).length,'"Yabancı\'ya dön" kaybettiği silahla asıl run\'ı açar ('+ad+')');
   await kaybet(w,'civi',GUC);ok(el('eG').hidden&&el('again').classList.contains('go')&&!/Yabancı/.test(el('again').textContent),'dövüştükten sonraki yenilgide bir daha çıkmaz ('+ad+')');el('toMenu').click();ok(el('alK').hidden&&!el('alK').textContent,'menüde de kalmaz ('+ad+')');ok(!w.errors.length,'hata yok '+w.errors.join(';'))}));
  {const w=open(null,'tr-TR'),t=w.__t,el=i=>w.document.getElementById(i),yok=m=>ok(el('eG').hidden&&!t.S.ilk&&!t.S.ilkB,m);
   await kaybet(w,'civi',{});yok('hiç gücü yokken düşene çıkmaz, sonraki yenilgiyi bekler');
   t.start('civi');t.G.b={...GUC};t.G.t=60;el('pauseB').click();birakIki(w);await wait(1300);yok('bırakılan run\'da çıkmaz');
   saatKur(w,'2026-12-30T09:00:00Z');t.D=t.gunD();await kaybet(w,'civi',GUC);yok('günün gölgesinde çıkmaz');w.Date=w.__D0;t.D=t.dec('d-1200000000000-3-1ul-41796c61-abc123');await kaybet(w,'civi',GUC);yok('arkadaş düellosunda çıkmaz');t.D=null;
   t.S.enGen=1;await kaybet(w,'civi',GUC);yok('eskiden kazanıp rakibi sıfırlamış oyuncuya çıkmaz');t.S.enGen=0;t.S.rival={w:'dalga',b:{},gen:2,hp:2000};await kaybet(w,'civi',GUC);yok('kendi gölgesiyle zaten dövüşene çıkmaz');
   t.S.rival={w:'sacma',b:{zehir:2,buz:1},gen:0,hp:1550};t.S.ilk=1;await kaybet(w,'civi',GUC);ok(!el('eG').hidden&&!!t.S.ilkB,'eski sürümde teklifi yalnızca görmüş oyuncuya sonraki yenilgisinde yine çıkar');
   [...w.document.querySelectorAll('#eGK [data-gs]')][0].click();const once1=ozu(w);t.G.t=1;el('pauseB').click();birakIki(w);await wait(400);ok(t.mode==='end'&&ozu(w)===once1&&el('eG').hidden,'kısa dövüşü bırakmak da hiçbir yere yazılmaz');ok(!w.errors.length,'hata yok '+w.errors.join(';'))}}
 console.log('Kullanılmayan alıştırma silah ekranında bekler');
 {const kaybet=async(w,silah,b)=>{const t=w.__t;t.start(silah);t.G.b={...b};t.G.t=60;t.G.dmg={silah:10,...Object.fromEntries(Object.keys(b).map((k,i)=>[k,50-i]))};t.G.p.inv=0;t.hurt(1e4,'Yürüyen');await wait(1300);await wait(450)};
  const GUC={buz:1,zincir:2,vampir:1},al2=w=>[...w.document.querySelectorAll('#alK [data-al]')].map(b=>b.dataset.al).join();
  await Promise.all(['tr-TR','en-US'].map(async dil=>{const w0=open(null,dil),en=dil==='en-US',al=w=>[...w.document.querySelectorAll('#alK [data-al]')],kutu=w=>w.document.getElementById('alK');
   ok(kutu(w0).hidden&&!kutu(w0).textContent,'hiç yenilmemiş oyuncuda kutu yok '+dil);
   await kaybet(w0,'dalga',GUC);w0.document.getElementById('toMenu').click();ok(!kutu(w0).hidden&&al(w0).length===2,'teklifi kullanmadan menüye dönünce kutu orada '+dil);
   const w=open(null,dil,false,{eski:w0}),t=w.__t,d=w.document,el=i=>d.getElementById(i);await wait(30);t.S.hik=1;
   ok(!kutu(w).hidden&&al(w).every(b=>t.BEATS[b.dataset.al].includes('dalga')&&b.textContent.includes(t.WEP[b.dataset.al].n))&&kutu(w).textContent.includes(t.WEP.dalga.n)&&Object.keys(GUC).every(k=>kutu(w).textContent.includes(t.UP[k].n))&&!!kutu(w).closest('[data-ek=silah]')&&(!en||!TRCH.test(kutu(w).textContent)),'oyunu kapatıp açınca da orada: '+kutu(w).textContent);
   {const a=()=>kutu(w).querySelector('details');ok(kutu(w).children.length===1&&a()&&!a().open&&txt(w,'alK').startsWith(en?'Practice with your shadow':'Gölgenle alıştırma')&&a().firstElementChild.tagName==='SUMMARY'&&al(w).every(b=>!b.closest('summary'))&&t.mode==='menu','kutu kapalı gelir, yalnız başlığı görünür '+dil);
    a().open=true;t.menu('silah');ok(!a().open,'silah ekranı yeniden açılınca yine kapalı '+dil)}
   await kaybet(w,'civi',{});el('toMenu').click();ok(kutu(w).textContent.includes(t.WEP.dalga.n),'güçsüz yenilgi bekleyen gölgeyi silmez '+dil);
   await kaybet(w,'mayin',{zehir:1});ok(!el('eG').hidden,'kullanılmadıkça her yenilgide teklif edilir '+dil);el('toMenu').click();ok(kutu(w).textContent.includes(t.WEP.mayin.n)&&kutu(w).textContent.includes(t.UP.zehir.n),'yeni yenilgi yeni gölge getirir '+dil);
   t.D=t.dec('d-1200000000000-3-1ul-41796c61-abc123');t.menu('silah');ok(kutu(w).hidden,'düelloda kutu çıkmaz '+dil);t.D=null;t.menu('silah');
   const s0=t.S.ilkB;for(const [ad,k] of [['tanınmayan silah',{w:'top',b:{buz:1}}],['tanınmayan güç',{w:'civi',b:{yok:1}}],['bozuk düzey',{w:'civi',b:{buz:9}}],['boş build',{w:'civi',b:{}}],['yazı','x'],['dizi',{w:'civi',b:[1]}]]){t.S.ilkB=k;t.menu('silah');ok(kutu(w).hidden,'bozuk kayıtta kutu çıkmaz: '+ad)}t.S.ilkB=s0;
   for(const [ad,k] of [['ilk galibiyetten',{rival:{...t.S.rival,gen:1}}],['eski bir galibiyetten',{enGen:1}]]){const e={rival:t.S.rival,enGen:t.S.enGen};Object.assign(t.S,k);t.menu('silah');ok(kutu(w).hidden,ad+' sonra kutu yok');Object.assign(t.S,e)}
   t.menu('silah');const r0=JSON.stringify([t.S.rival,t.S.hist,t.S.dene]),b=al(w)[0],k=b.dataset.al;b.click();
   ok(t.mode==='play'&&t.G.w===k&&t.G.rv.w==='mayin'&&t.G.rv.ilk===1&&JSON.stringify(t.G.b)==='{"zehir":1}'&&t.G.rv.imza==='zehir'&&t.D===null&&t.S.ilk===2&&!t.S.ilkB,'menüden dokununca kısa dövüş başlar, hak harcanır '+dil);
   el('pauseB').click();birakIki(w);await wait(1300);await wait(450);el('again').click();ok(t.mode==='play'&&t.G.w==='mayin'&&!t.G.duel,'sonunda yenildiği silahla asıl oyuna döner '+dil);
   el('pauseB').click();birakIki(w);await wait(1300);el('toMenu').click();ok(kutu(w).hidden&&JSON.stringify([t.S.rival,t.S.hist,t.S.dene])===r0,'dövüş bitince kutu gider, rakibe ve geçmişe yazılmaz '+dil);
   ok(!w.errors.length&&!w0.errors.length,'hata yok '+w.errors.join(';'))}));
  {const w=open(null,'tr-TR'),t=w.__t,gs=()=>[...w.document.querySelectorAll('#eGK [data-gs]')].map(b=>b.dataset.gs).join();await kaybet(w,'mizrak',GUC);
   ok(gs()==='civi,sacma','Mızrak\'la yenilene alıştırmada Çivi ile Saçma çıkar: '+gs());w.document.getElementById('toMenu').click();ok(al2(w)==='civi,sacma','silah ekranındaki kutuda da aynı ikisi: '+al2(w));
   for(const k of t.WK.filter(k=>k!=='mizrak'))ok(t.karsi(k,1).join()===t.karsi(k).join()&&t.karsi(k).every(q=>t.BEATS[q].includes(k)),'öbür silahlarda ikisi de aynı: '+k);
   play(w,'mizrak',true);await wait(30);ok(gs()==='civi,dalga','kazanınca sıradaki run için yine Çivi ile Dalga: '+gs());ok(!w.errors.length,'hata yok '+w.errors.join(';'))}
  const w=open(null,'tr-TR'),t=w.__t;await kaybet(w,'dalga',GUC);ok(!!t.S.ilkB,'galibiyetten önce bekleyen gölge var');play(w,'civi',true);await wait(30);ok(t.G.win&&!t.S.ilkB&&!('ilkB' in JSON.parse(w.localStorage.getItem('dunkuben1'))),'ilk galibiyet bekleyen gölgeyi kayıttan da siler')}
 console.log('Silah kartındaki ipuçları');
 {const w=open(null,'tr-TR'),e=open(null,'en-US'),t=w.__t,d=w.document;
  ok(t.WK.every(a=>t.WK.every(b=>a===b?!t.IPUCU[a][b]:t.IPUCU[a][b]?.length<=46)),'her silah çiftinin kısa bir ipucu var, aynı silahta yok');
  for(const r of t.WK)for(const [q,en] of [[w,0],[e,1]]){const T=q.__t;T.S.rival={w:r,b:{},gen:0,hp:2400};T.menu('silah');
   const kotu=T.WK.filter(k=>{const c=q.document.querySelector(`#weps [data-w=${k}]`),i=c.querySelector('.ipc');return k===r?!!i:!i||i.classList.contains('up')!==T.BEATS[k].includes(r)||(en?TRCH.test(i.textContent)||i.textContent===T.IPUCU[k][r]:i.textContent!==T.IPUCU[k][r])});ok(!kotu.length,`rakip ${r}: ipuçları doğru kartta${en?', İngilizce':''} ${kotu}`)}
  // Söylenen kural oyunda gerçekten işliyor mu
  const kur=(silah,rakip,b={})=>{t.S.rival={w:rakip,b,hp:2400,gen:0};t.start(silah);const G=t.G;G.spawn=1e9;G.magN=99;G.visDone=true;G.cd=1e9;G.p.inv=1e9;return G};
  // Rakibin duran mermisi (hv: saçma tanesi) ya da mayını oyuncunun 60 px yanına konur, silah bir süre çalışır
  const mermi=(silah,rakip,hv)=>{const G=kur(silah,rakip);G.F.push({x:G.p.x+60,y:G.p.y,vx:0,vy:0,d:9,life:99,boss:1,b:0,r:6,...(hv&&{hv:1})});if(silah==='dalga')G.cd=0;for(let i=0;i<90;i++)t.step(1/60);return G.F.length>0};
  const mayin=silah=>{const G=kur(silah,'mayin');G.zone.push({x:G.p.x+60,y:G.p.y,r:27,t:0,live:99,k:'mayin',d:1});if(silah==='dalga')G.cd=0;if(silah==='civi')G.B.push({x:G.p.x,y:G.p.y,vx:560,vy:0,d:1,life:.9,r:5,b:0,last:null});for(let i=0;i<90;i++)t.step(1/60);return G.zone.some(z=>z.k==='mayin'&&z.live>0)};
  ok(!mermi('testere','civi')&&mermi('testere','sacma',1),'Testere: çivileri keser, saçmaları kesmez');ok(!mermi('dalga','sacma',1)&&mermi('dalga','civi'),'Dalga: saçmaları siler, çivileri durdurmaz');
  ok(!mayin('civi')&&!mayin('dalga')&&mayin('testere'),'Çivi ve Dalga mayınları siler, Testere temizlemez');
  const benim=(rakip,ek)=>{const G=kur('mayin',rakip);G.mines.push({x:G.p.x+200,y:G.p.y,vx:0,vy:0,f:0,t:99,d:1});ek(G);for(let i=0;i<60;i++)t.step(1/60);return G.mines.length>0};
  ok(!benim('civi',G=>G.F.push({x:G.p.x+100,y:G.p.y,vx:265,vy:0,d:9,life:3,boss:1,b:0,r:6}))&&!benim('dalga',G=>G.fr.push({x:G.p.x,y:G.p.y+300,r:250,g:0,hit:1}))&&benim('sacma',G=>G.F.push({x:G.p.x+100,y:G.p.y,vx:265,vy:0,d:9,life:3,boss:1,b:0,r:6})),'Rakibin çivisi ve halkası senin mayınlarını siler');
  // Rakibin saçması Çivi'nin menzilinde seyrelir (Çoğalma'lı rakipte de), dönen bıçakları Saçma'nın menziline yetişmez
  const enUzak=(silah,rakip,bak,sn)=>{const G=kur(silah,rakip);G.t=G.run;let u=0;for(let i=0;i<60*sn;i++){G.p.hp=G.p.max;t.step(1/60);if(G.boss&&t.mode==='play'){u=Math.max(u,bak(G));G.p.x=300;G.p.y=300}}return u};
  const sey=m=>{const G=kur('civi','sacma',m?{multi:m}:{});G.t=G.run;const u={100:[],300:[]};for(let i=0;i<60*20;i++){G.p.hp=G.p.max;t.step(1/60);G.p.x=300;G.p.y=300;const F=G.F.filter(f=>f.hv);for(const f of F){f.x0??=f.x;f.y0??=f.y;f.no??=i}for(const f of F)for(const d in u)if(Math.abs(Math.hypot(f.x-f.x0,f.y-f.y0)-d)<4){const k=Math.min(...F.filter(g=>g!==f&&g.no===f.no).map(g=>Math.hypot(g.x-f.x,g.y-f.y)));if(k<1e9)u[d].push(k)}}const o=a=>a.reduce((x,y)=>x+y,0)/a.length;return u[100].length>20&&u[300].length>20?o(u[300])/o(u[100]):0},sy=[0,3].map(sey);
  const cv=(()=>{const G=kur('civi','sacma');G.cd=0;const y={k:'yuru',r:12,hp:1e6,max:1e6,sp:0,d:0,xp:1,cd:99,id:1,h:{}};G.E.push({...y,x:G.p.x+425,y:G.p.y});t.step(1/60);return G.B.length})();
  ok(cv>0&&sy.every(x=>x>2),'Çivi 425 px öteye atar, rakibin saçmaları uzakta seyrelir (100 yerine 300 px ötede ara '+sy.map(x=>x.toFixed(1))+' kat açık)');
  const bic=enUzak('sacma','testere',G=>Math.max(0,...(G.boss.bl||[]).map(b=>Math.hypot(b.x-G.boss.x,b.y-G.boss.y)+b.r)),12),sb=(()=>{const G=kur('sacma','testere');G.cd=0;const f={k:'yuru',r:15,hp:1e6,max:1e6,sp:0,d:0,xp:1,cd:99,id:1,h:{},x:G.p.x+200,y:G.p.y};G.E.push(f);for(let i=0;i<30;i++)t.step(1/60);return 1e6-f.hp})();
  ok(bic>90&&bic<150&&sb>0,'Saçma 200 px öteyi vurur, rakibin dönen bıçakları en çok '+Math.round(bic)+' px uzanır');
  ok(!w.errors.length&&!e.errors.length,'hata yok '+w.errors.join(';'))}
 console.log('Can çizgisinde sayılan hasar');
 {const w=open(null,'tr-TR'),t=w.__t,top=o=>Object.values(o).reduce((a,b)=>a+b,0),yakin=(a,b)=>Math.abs(a-b)<1e-6*Math.max(1,Math.abs(b));
  for(const gucler of [{},{kumar:2,cam:2,kirilma:1,buz:1}]){t.S.rival={w:'sacma',b:{},hp:2400,gen:0};t.start('civi');const G=t.G;G.b=gucler;G.p.hp=60;const o0=t.omur().d,b=G.boss={x:G.p.x+100,y:G.p.y,k:'boss',boss:1,r:20,hp:100,max:100,alt:80,sp:0,d:0,xp:0,h:{}};G.E.push(b);
   t.hit(b,60,'silah');const y1=top(G.dmg),al1=b.al;ok(b.hp===80&&yakin(y1,20)&&al1>20,'çizgiye inen vuruşun yalnız götürdüğü can sayılır');
   t.hit(b,60,'silah');t.hit(b,60,'zincir',false);ok(b.hp===80&&yakin(top(G.dmg),20)&&yakin(top(G.ist.vur),20)&&yakin(t.omur().d-o0,20)&&yakin(t.skor().vur,Math.round(20)),'çizgide dururken gelen vuruş skora ve istatistiğe yazılmaz');
   ok(b.al>al1*2,'finalin süresini ölçen sayaç vuruşların tamamını görür');b.alt=0;t.hit(b,500,'silah');ok(b.dead&&yakin(top(G.dmg),100),'rakip ölünce sayılan hasar tam canı kadar')}
  ok(!w.errors.length,'hata yok '+w.errors.join(';'))}
 B.__t.D=null;G=play(B,'dalga',true);ok(G.run===330&&B.__t.S.rival.gen>=2,'normal run 5 buçuk dakika, kazanınca rakip olursun');
 console.log('Son vuruşla aynı anda dolan seviye');
 {// Rakip düştüğü ya da oyuncu öldüğü adımda seviye de dolar: yerdeki damla o karede toplanmış gibi. Bitiş ekranı yine de açılır.
  const ARK='d-1200000000000-3-1ul-41796c61-abc123',an=(o,k,bitti,f)=>{let v=o[k];Object.defineProperty(o,k,{configurable:true,enumerable:true,get:()=>v,set(x){v=x;if(bitti(x))f()}})};
  const DUR=[...['civi','sacma','testere','dalga','mayin','mizrak'].map(w=>[w+' ile galibiyet',w,true]),['zehirle galibiyet','civi',true,{zehir:1}],['otomatik seçimle galibiyet','testere',true,{oto:1}],['alınacak güç kalmayınca galibiyet','testere',true,{dolu:1}],
   ['düelloda galibiyet','testere',true,{duello:1}],['kısa düelloda galibiyet','testere',true,{duello:1,kisa:1}],['sürüye yenilgi','civi',false,{sen:'suru'}],['rakibin mermisine yenilgi','civi',false,{sen:'mermi'}],['rakibin zehrine yenilgi','civi',false,{sen:'zehir'}],['düelloda yenilgi','civi',false,{sen:'mermi',duello:1}]];
  await Promise.all(DUR.map(async([ad,silah,kazan,o={}])=>{const w=open(o.duello?ARK:null,'tr-TR'),t=w.__t,el=i=>w.document.getElementById(i);await wait(30);if(o.kisa)t.D.kisa=1;t.start(silah);const G=t.G;t.setAuto(!!o.oto);
   if(o.dolu)G.b=Object.fromEntries(Object.keys(t.UP).slice(0,6).map(k=>[k,3]));
   let sv=0;const dol=()=>{G.xp=G.need;sv=G.L};an(G.p,'hp',h=>h<=0,dol);if(o.sen!=='suru')G.t=G.run;
   for(let i=0;i<3e3&&!G.over;i++){if(t.mode==='level'){t.take(G.offer[0]);continue}const b=G.boss;G.xp=0;G.spawn=9;if(kazan||!b&&o.sen!=='suru'){G.p.hp=G.p.max;G.p.inv=9}
    if(b&&!sv&&kazan){if(!b.izle){b.izle=1;an(b,'dead',x=>x,dol)}b.alt=0;b.cd=9;G.F=[];G.fr=[];G.zone=[];if(o.zehir){G.cd=9;G.B=[];b.po=6;b.pt=3;b.hp=.01}else{b.hp=1;G.p.x=b.x+45;G.p.y=b.y}}
    if(!kazan&&(b||o.sen==='suru')){G.p.inv=0;G.p.hp=.01;if(o.sen==='zehir')G.p.po=1;else if(o.sen==='mermi')G.F.push({x:G.p.x,y:G.p.y,vx:0,vy:0,d:9,life:3,boss:1,b:0,r:6});else G.E.push({k:'yuru',r:12,hp:1e6,max:1e6,sp:0,d:9,xp:1,cd:9,id:1,h:{},x:G.p.x,y:G.p.y})}
    t.step(1/60)}
   const m=t.mode;await wait(1300);await wait(450);
   ok(G.over&&G.win===kazan&&sv>0&&G.L===sv&&m==='end'&&t.mode==='end'&&!el('end').hidden&&el('level').hidden&&el('hud').hidden,`${ad}: bitiş ekranı açılır, seviye ekranı araya girmez (${[m,t.mode,el('end').hidden?'kapalı':'açık']})`);
   el('again').click();ok(t.mode==='play'&&t.G!==G&&!w.errors.length,ad+': sonra yeni oyun başlar '+w.errors.join(';'));w.close()}))}
 console.log('Rakip kartında denemeler');
 {const N=open(null,'tr-TR'),t=N.__t,kart=w=>(w.document.querySelector('#rival .dene')||{textContent:''}).textContent,ac=(w,l)=>open(null,l||'tr-TR',false,{eski:w});
  // Run'ı istenen yerde bitirir. can: rakibin kalan can oranı (verilmezse finale gelmeden ölür)
  const bitir=(sn,can,birak)=>{t.start('sacma');const G=t.G;G.visDone=true;if(can!==undefined){G.t=G.run;for(let i=0;i<30&&!G.boss;i++){G.p.hp=G.p.max;t.step(1/60)}G.boss.hp=G.boss.max*can}else G.t=sn;
   if(birak)birakIki(N);else{G.p.inv=0;G.p.po=1;G.p.hp=.001;for(let i=0;i<5&&!G.over;i++)t.step(1/60)}ok(G.over,'run bitti');N.document.getElementById('toMenu').click()};
  t.S.tips={yuru:1,damla:1,can:1,halka:1,yokla:1,final:1};
  ok(kart(N)==='','hiç denenmemiş rakipte satır yok');
  bitir(5,undefined,true);ok(kart(N)==='','20 saniyeden önce bırakılan run deneme sayılmaz');
  bitir(222.9);ok(kart(N)==='1 deneme, en iyi: 3:43 dayandın (final 5:30)','finale gelmeyen denemede süre yazar: '+kart(N));
  bitir(100);ok(/^2 deneme.*3:43/.test(kart(N)),'daha kısa run en iyi süreyi bozmaz');
  bitir(0,1);ok(kart(N)==='3 deneme, en iyi: finale ulaştın','finale gelip vuramayan bunu görür: '+kart(N));
  bitir(0,.115);ok(kart(N)==="4 deneme, en iyi: rakibin %12 canı kaldı",'finalde rakibin kalan canı yazar: '+kart(N));
  bitir(0,.6);bitir(60);ok(/^6 deneme.*%12/.test(kart(N)),'kötü deneme en iyi sonucu bozmaz');
  bitir(0,.0001,true);ok(/^7 deneme.*%1 /.test(kart(N)),'finalde bırakmak da deneme sayılır, can %0 yazmaz: '+kart(N));
  let Y=ac(N);ok(kart(Y)===kart(N),'yenileyince durur');Y=ac(N);Y.document.getElementById('langB').click();ok(kart(Y)==='Tries: 7. Best: rival left at 1% health','İngilizcesi: '+kart(Y));
  // Düello kartı başka bir rakibi gösterir, sayaç da değişmez
  t.D=t.dec('d-1200000000000-3-1ul-41796c61-abc123');play(N,'civi',false);N.document.getElementById('toMenu').click();ok(t.D&&kart(N)==='','düello kartında deneme satırı yok');
  N.document.getElementById('leave').click();ok(/^7 deneme/.test(kart(N)),'düello denemelere karışmaz');
  // Eski kayıt: sayaç yoksa aynı rakibe karşı son run'lardan sayılır
  const eski=h=>{const s=JSON.parse(N.localStorage.getItem('dunkuben1'));delete s.dene;s.rival={w:'dalga',b:{},gen:2,hp:2400};s.hist=h.map(x=>({w:'civi',b:{},win:false,vs:'',k:'',gen:2,...x}));N.localStorage.setItem('dunkuben1',JSON.stringify(s));return kart(ac(N))};
  ok(eski([])==='','geçmişi boş eski kayıt')
  ok(eski([{t:90},{t:80,vs:'Ayla'},{t:200},{t:310,win:true,gen:1},{t:250,gen:1}])==='2 deneme, en iyi: 3:20 dayandın (final 5:30)','eski kayıtta önceki rakibin run\'ları ve düellolar sayılmaz');
  ok(eski([{t:315},{t:200}])==='2 deneme, en iyi: finale ulaştın','eski kayıtta finale ulaşan run');
  {const s=JSON.parse(N.localStorage.getItem('dunkuben1'));s.dene={gen:1,n:9,t:50,can:4};N.localStorage.setItem('dunkuben1',JSON.stringify(s));ok(/^2 deneme.*finale/.test(kart(ac(N))),'önceki rakibin sayacı yeni rakibe geçmez')}
  bitir(100);play(N,'dalga',true);await wait(30);N.document.getElementById('toMenu').click();ok(t.S.rival.gen===1&&kart(N)==='','kazanınca yeni rakip sıfırdan başlar');
  bitir(100);ok(/^1 deneme/.test(kart(N)),'yeni rakipte yeniden sayar');const r=N.document.getElementById('resetB');r.click();r.click();ok(kart(N)==='','rakibi sıfırlamak denemeleri de siler');
  ok(!N.errors.length,'sayfa hatası yok '+N.errors.join(';'))}
 console.log('Çeviri kontrolü');
 for(const [w,lang] of [[B,'en']]){
  w.document.getElementById('toMenu').click();await wait(30);
  const seen=[];const chk=(id)=>{const t=w.document.getElementById(id).textContent.replace(/Ali|Ben|Dünkü Ben|Türkçe/g,'');if(TRCH.test(t))seen.push(id+': '+t.match(/.{0,30}[ğüşıöçİĞÜŞÖÇ].{0,30}/)[0])};
  chk('menu');w.__t.start('testere');const g=w.__t.G;while(w.__t.mode!=='level'){g.p.hp=g.p.max;w.__t.step(1/60)}
  w.document.getElementById('level').hidden||chk('level');
  ok(seen.length===0,'İngilizce ekranlarda Türkçe metin kalmadı '+seen.join(' | '))}
 {const ad=dil=>[...open(null,dil).document.querySelectorAll('#topT [data-tur]')].map(b=>b.dataset.tur+': '+b.textContent).join(', ');
  a=ad('tr-TR');b=ad('en-US');ok(a==='duello: Düello galibiyeti, skor: Run ve uzun düello, kisa: Kısa düello, gunluk: Günün gölgesi, snz: Sınırsız mod'&&b==="duello: Duel wins, skor: Runs and full duels, kisa: Short duels, gunluk: Today's shadow, snz: Endless mode",'Sıralama başlıkları hangi liste olduğunu söyler '+[a,b].join(' | '))}
 console.log('Silahları dinleme, seçim ve göstergeler');
 {const P=open(null,'tr-TR',true,{zarSay:true}),d=P.document,t=P.__t,$=id=>d.getElementById(id),tuslar=()=>[...d.querySelectorAll('[data-dinle]')];
  const basla=P.AudioContext.prototype.createBufferSource,duyulan=[];
  P.AudioContext.prototype.createBufferSource=function(){const s=basla.call(this);s.stop=()=>s.durdu=true;duyulan.push(s);return s};
  $('oynaB').click();const once=P.__zar,b=tuslar();
  ok(b.length===t.WK.length&&t.WK.every(k=>b.some(e=>e.dataset.dinle===k&&e.parentNode.querySelector('[data-w="'+k+'"] svg.isaret')&&e.getAttribute('aria-label').includes(t.WEP[k].n))),'her silahın simgesi ve kendi dinleme tuşu var');
  for(const e of b)e.querySelector('svg').dispatchEvent(new P.MouseEvent('click',{bubbles:true}));
  ok(duyulan.length===b.length&&duyulan.slice(0,-1).every(s=>s.durdu)&&!duyulan.at(-1).durdu&&d.querySelectorAll('.duy').length===1,'dinlerken önceki ses ve vurgusu kalkar');
  ok(P.__zar===once&&t.mode==='menu'&&$('hik').hidden&&!t.S.hik,'dinlemek oynanış zarını tüketmez, hikâyeyi ya da oyunu başlatmaz');
  duyulan.at(-1).onended();ok(!d.querySelector('.duy'),'örnek bitince işareti kalkar');
  $('muteB').click();const adet=duyulan.length;tuslar()[0].click();
  ok(tuslar().every(e=>e.disabled)&&duyulan.length===adet&&$('sesBilgi').textContent.includes('kapalı'),'kapalı ses önizlemeyle açılmaz');
  $('langB').click();ok(tuslar().every(e=>/^Preview /.test(e.getAttribute('aria-label')))&&/Sound is off/.test(txt(P,'sesBilgi')),'dinleme etiketleri ve ses uyarısı çevrilir');
  $('muteB').click();tuslar()[0].click();t.S.hik=1;d.querySelector('#weps [data-w="civi"]').click();
  ok(t.mode==='play'&&t.G.w==='civi'&&duyulan.at(-1).durdu&&!d.querySelector('.duy'),'oyuna girerken önizleme kesilir');
  const g=t.G;g.p.hp=24.4;g.xp=g.need/2;t.draw();
  ok(txt(P,'hpS')==='25 / 100'&&$('hp').classList.contains('az')&&$('hp').getAttribute('aria-label')==='Health 25 / 100'&&+$('xp').getAttribute('aria-valuenow')===50,'can ve XP güncel, düşük can işaretli');
  g.p.hp=100;g.xp=g.need;t.step(1/60);t.draw();
  const kartlar=[...$('picks').querySelectorAll('button')];
  ok(!d.querySelector('#hp.az')&&t.mode==='level'&&kartlar.length===3&&kartlar.every((e,i)=>e.querySelector('.isaret')&&e.querySelectorAll('.derece i').length===3&&e.querySelector('.yeni')&&+e.querySelector('kbd').textContent===i+1),'iyileşince uyarı kalkar, kartların simgesi, düzeyi ve kısayolu var');
  t.take(g.offer[0]);ok($('chips').querySelectorAll('.isaret').length===2,'seçilen güç ve silah ekranda simgeleriyle kalır');
  $('langB').click();t.start('civi');t.draw();
  ok($('hp').getAttribute('aria-label')==='Can 100 / 100','can aynı kalsa bile ekran okuyucu yeni turda seçilen dili kullanır');
  ok(!P.errors.length,'önizleme ve göstergelerde sayfa hatası yok '+P.errors.join(';'));P.close()}
 console.log('Müzik, ses efektleri ve hasar görselleri');
 // Aynı saat ve yoğunlukta her arenanın ilk sekiz ölçüsünü ve rakip bölümünü karşılaştır.
 {const M=open(null,'tr-TR',true,{zarSay:true}),t=M.__t,arenalar=Object.keys(t.ARENA);
  const iz=[],tek=new Set(),son=new Set(),yarat=M.AudioContext.prototype.createOscillator;
  M.AudioContext.prototype.createOscillator=function(){
   const o=yarat.call(this),ayarla=o.frequency.setValueAtTime;
   o.frequency.setValueAtTime=(v,z)=>{ayarla(v,z);iz.push([o.type,Math.round(v*100)])};
   return o
  };
  const cal=(sn,set)=>{
   iz.length=0;const zar=M.__zar;
   for(let i=0;i<sn*20;i++){M.__now+=.05;t.sched()}
   if(iz.length&&zar===M.__zar)set.add(JSON.stringify(iz))
  };
  for(const ar of arenalar){
   t.S.ar=ar;t.start('civi');t.G.t=t.G.run*.65;
   cal(20,tek);
   t.G.boss={};cal(15,son)
  }
  ok(tek.size===arenalar.length,'her arenanın ezgisi ayrı, oyun zarını tüketmiyor');
  ok(son.size===arenalar.length&&t.MU.b,'rakip müziğinde de arenalar ayırt ediliyor');
  ok(!t.AUD.err&&!M.errors.length,'tüm arenalarda nota ve geçişler hatasız');
  M.close()}
 const C=open(null,'tr-TR',true);await wait(30);
 // Bir run oynatır; sahte saat oyun saatiyle ilerler, müzik zamanlayıcısı ve çizim de çalışır
 function run(weapon,ups,until){const t=C.__t;t.start(weapon);const G=t.G;Object.assign(G.b,ups);const seen={},bpm={},t0=C.__now;let i=0,drawErr='';
  while(!G.over&&i<60000){i++;G.p.hp=G.p.max;if(t.mode==='level'){t.take(G.offer[0]);continue}
   if(G.boss&&G.t-G.bossT>6){G.boss.hp=Math.min(G.boss.hp,5);G.p.x=G.boss.x+50;G.p.y=G.boss.y}
   t.step(1/60);C.__now=t0+G.t;if(i%6===0)t.sched();
   for(const e of G.E)for(const k of ['cut','pin','burn','shock','wv'])if(e[k]>0)seen[k]=1;
   if(i%300===0){try{t.draw()}catch(e){drawErr=e.message}}
   const s=Math.round(G.t);if(s===20||s===150||s===285)bpm[s]=t.AUD.bpm;if(G.boss&&G.t-G.bossT>4)bpm.boss=t.AUD.bpm;if(until&&G.t>until)break}
  return{seen,bpm,drawErr}}
 let r=run('testere',{zincir:2,iz:2,patlama:1,zehir:1,buz:2});const A1=C.__t.AUD;
 ok(!r.drawErr,'efektler varken çizim hatasız '+r.drawErr);
 ok(A1.notes>500&&C.__src>2000,'müzik çalıyor ('+A1.notes+' nota)');
 ok(r.bpm[20]<r.bpm[150]&&r.bpm[150]<r.bpm[285]&&r.bpm[285]<r.bpm.boss,'müzik hızlanıyor: '+[r.bpm[20],r.bpm[150],r.bpm[285],r.bpm.boss].map(Math.round).join(' → ')+' vuruş/dk');
 ok(A1.fx.kes>0&&r.seen.cut,'testere kesme sesi ve kesik izi');
 ok(A1.fx.sok>0&&r.seen.shock,'zincir elektrik sesi ve çarpılma izi');
 ok(A1.fx.yan>0&&r.seen.burn,'ateş izi yanma sesi ve alev');
 ok(A1.fx.zehir>0&&A1.fx.buz>0&&A1.fx.boom>0,'zehir, buz ve patlama sesleri');
 ok(['o_kes','o_yan','o_eri'].some(k=>A1.fx[k]>0)&&A1.fx.o_kes>0,'ölüm sesleri silaha göre çalıyor');
 ok(A1.peak<=.2,'hiçbir efekt yüksek değil (en yüksek '+A1.peak+')');
 r=run('civi',{},60);ok(C.__t.AUD.fx.civi>0&&C.__t.AUD.fx.del>0&&r.seen.pin,'çivi atış ve delme sesi, delik izi');
 // Her silahın kendi atış sesi var; rakip de kendi silahının sesini çıkarır
 for(const w of Object.keys(C.__t.WEP)){const t=C.__t,f={...t.AUD.fx};run(w,{},25);ok(t.AUD.fx[w]>(f[w]||0),w+': kendi atış sesi çalıyor ('+((t.AUD.fx[w]||0)-(f[w]||0))+')')}
 {const t=C.__t;t.start('mizrak');t.G.p.x=t.G.p.y=750;t.spawn('kos');Object.assign(t.G.E[t.G.E.length-1],{x:775,y:750});const n=t.AUD.fx.savur||0;t.step(1/60);ok((t.AUD.fx.savur||0)>n,'Mızrak dibine gireni iterken sesi duyulur')}
 {const t=C.__t,yok=[];for(const b of [{sekme:1},{}])for(const w of Object.keys(t.WEP)){const k=w==='testere'&&!b.sekme?'r_don':'r_'+w,n=t.AUD.fx[k]||0;t.start('civi');t.G.rv={...t.G.rv,w,b};t.G.t=t.G.run-.1;for(let i=0;i<900&&!t.G.over;i++){t.G.p.hp=t.G.p.max;if(t.G.boss)t.G.boss.hp=t.G.boss.max;if(t.mode==='level'){t.take(t.G.offer[0]);continue}t.step(1/60);C.__now+=1/60}if(!((t.AUD.fx[k]||0)>n))yok.push(k)}
  ok(yok.length===0,'rakibin her silahı duyuluyor '+yok.join(', '))}
 // Örnekler: sayılar geçerli, tepe 1'i aşmaz, sonu tıklamadan biter; silah sesleri telefon hoparlöründe (300 Hz üstü) de duyulur
 // Silah sesleri değişse de düzeyi v1.0.242'dekini geçmez (enerji x ses ayarı, dB): "Sesler müziği bastırmasın"
 {const TAVAN={civi:-48.8,sacma:-43.3,dalga:-39.2,mayin:-43.4,testere:-41.2,mizrak:-44.2,savur:-44.2,r_civi:-50.9,r_sacma:-45.2,r_dalga:-41.1,r_mayin:-45.1,r_testere:-43.3,r_mizrak:-46.2},t=C.__t,duz={};
  for(const k in TAVAN){const o=k.replace('r_',''),v=+new RegExp(`\\b${k}:t=>cal\\(fBus,t,'${o}',([.\\d]+),`).exec(html)[1],n=t.TARIF[o][0];let e=0;for(let i=0;i<n;i++)e+=10*Math.log10(t.ham(o,i).reduce((a,x)=>a+x*x,0)/32000);duz[k]=+(e/n+20*Math.log10(v)).toFixed(1)}
  const as=Object.keys(TAVAN).filter(k=>!(duz[k]<=TAVAN[k]+.3));ok(!as.length,'silah sesleri eski düzeyinde, müziği bastırmaz '+(as.map(k=>k+' '+duz[k]).join(', ')||JSON.stringify(duz)))}
 {const t=C.__t,bozuk=[],pes=[];for(const k of Object.keys(t.TARIF))for(let i=0;i<t.TARIF[k][0];i++){const d=t.ham(k,i);let mx=0,top=0,ust=0,a=0,b=0;const c=1-Math.exp(-2*Math.PI*300/32000);
   for(const x of d){mx=Math.max(mx,Math.abs(x));if(!isFinite(x))mx=9;a+=(x-a)*c;const y=x-a;b+=(y-b)*c;const z=y-b;top+=x*x;ust+=z*z}
   if(!(mx>.5&&mx<=1.001)||Math.abs(d[d.length-1])>.01)bozuk.push(k+i);if((t.WEP[k]||['kes','del','boom'].includes(k))&&Math.sqrt(ust/top)<.3)pes.push(k+i)}
  ok(bozuk.length===0,'ses örnekleri temiz '+bozuk.join(', '));ok(pes.length===0,'silah sesleri telefon hoparlörü için fazla pes değil '+pes.join(', '))}
 ok(C.__t.AUD.err===0,'hiçbir ses ya da nota hata vermedi ('+C.__t.AUD.err+')');
 const n0=C.__t.AUD.notes;C.__t.S.mus=false;run('dalga',{},20);ok(C.__t.AUD.notes===n0&&C.__t.AUD.fx.dalga>0,'müzik kapalıyken nota yok, efektler sürüyor');
 C.__t.S.mus=true;
 // Menü ve zafer müziği: menüde ilk dokunuşla başlar, run'a geçince run müziği girer, kazanınca zafer çalar, kaybedince ve kapalıyken susar
 {const M=open(null,'tr-TR',true),t=M.__t,ses=[],Osc=M.AudioContext.prototype.createOscillator;M.AudioContext.prototype.createOscillator=function(){const o=Osc.call(this),b=o.start,d=o.stop;o.start=x=>{b(x);o.bas=x;ses.push(o)};o.stop=x=>{d(x);o.son=x};return o};
  const eski=(z,sn)=>ses.filter(o=>o.bas<z&&o.son>z+sn).length,cal=(sn,k)=>{const n=t.AUD.notes;for(let i=0;i<sn*40;i++){M.__now+=.025;t.sched()}return t.AUD.notes-n};
  ok(!t.ac&&cal(2)===0,'dokunmadan ses yok');M.document.body.dispatchEvent(new M.Event('pointerup',{bubbles:true}));
  ok(t.ac&&cal(45)>200&&t.MU.tema==='menu'&&Math.round(t.AUD.bpm)===96,'menü müziği ilk dokunuşta başlıyor');
  t.S.mus=false;ok(cal(3)===0,'müzik kapalıyken menü sessiz');t.S.mus=true;t.S.mute=true;ok(cal(3)===0,'ses kapalıyken menü sessiz');t.S.mute=false;ok(cal(3)>0,'açınca menü müziği geri geliyor');
  let z=M.__now;ok(eski(z,.3)>0,'menüde akor sürüyor');t.start('civi');ok(cal(3)>0&&eski(z,.3)===0,'run başlarken menünün akoru kesiliyor');ok(t.MU.tema==='run'&&t.AUD.bpm<106,'run başlayınca run müziği giriyor');
  const bitir=kazan=>{t.G.t=t.G.run-.01;for(let i=0;i<4000&&!t.G.over;i++){if(t.mode==='level'){t.take(t.G.offer[0]);continue}if(kazan){t.G.p.hp=t.G.p.max;if(t.G.boss&&!t.G.boss.dead)t.hit(t.G.boss,1e9,'silah')}else{t.G.p.inv=0;t.hurt(9999,'Yürüyen')}t.step(1/60);M.__now+=1/60}};
  bitir(true);ok(t.G.win===true&&cal(34)>200&&t.MU.tema==='zafer'&&Math.round(t.AUD.bpm)===124,'kazanınca zafer müziği çalıyor');
  t.start('civi');cal(1);bitir(false);ok(t.G.win===false&&t.mode==='end'&&cal(3)===0,'kaybedince müzik susuyor');
  M.document.getElementById('toMenu').click();ok(cal(3)>0&&t.MU.tema==='menu','menüye dönünce menü müziği');
  {const el=k=>M.document.getElementById(k),y=t.AUD.fx.yenilgi;t.start('civi');cal(1);el('pauseB').click();ok(cal(1)===0,'duraklatınca müzik susuyor');el('pMenu').click();await wait(400);el('pMenu').click();ok(y>0&&t.AUD.fx.yenilgi===y&&cal(3)>0&&t.MU.tema==='menu','duraklatmadan ana menüye dönünce menü müziği girer, yenilgi sesi üstüne binmez')}
  ok(t.AUD.err===0&&M.errors.length===0,'menü ve zafer müziği hata vermedi '+t.AUD.err+M.errors.join(';'))}
 ok(C.errors.length===0,'sesli oyunda sayfa hatası yok '+C.errors.join(';'));
 ok(A.errors.length===0&&B.errors.length===0,'oyun boyunca sayfa hatası yok '+A.errors.concat(B.errors).join(';'));
 console.log('Silah dengesi ve karşılık döngüsü');
 const K=open(null,'tr-TR');const k=K.__t,WS=Object.keys(k.WEP),DNG=WS.filter(w=>w!=='mizrak'); // Mızrak döngünün dışında, herkesle denk
 ok(DNG.length===5&&DNG.every(w=>k.BEATS[w].length===2&&WS.filter(v=>k.BEATS[v].includes(w)).length===2),'her silah tam ikisini yener, tam ikisine yenilir (Mızrak dışında)');
 ok(DNG.every(a=>DNG.every(b=>a===b?k.vs(a,b)===0:k.vs(a,b)===-k.vs(b,a)&&k.vs(a,b)!==0)),'her eşleşmenin tek bir güçlü tarafı var');
 // Rakip gelir, aynı darbeyi güçlü, nötr ve zayıf eşleşmede karşılaştırır
 function duel(w,rw){k.S.rival={w:rw,b:{},hp:2400,gen:0};k.start(w);const G=k.G;G.visDone=true;G.t=G.run;k.step(1/60);
  const b=G.boss,h0=b.hp;k.hit(b,100,'x');const dealt=h0-b.hp;G.p.inv=0;const p0=G.p.hp;k.hurt(10,'test',1);return{dealt,taken:p0-G.p.hp}}
 const up=duel('testere','civi'),wk=duel('mayin','civi'),nt=duel('civi','civi').taken;
 ok(Math.abs(up.dealt-130)<.01&&Math.abs(up.taken-nt*.8)<.01,'karşılık silahı rakibe %30 fazla vurur, %20 az yer');
 ok(Math.abs(wk.dealt-80)<.01&&Math.abs(wk.taken-nt*1.2)<.01,'zayıf silah rakibe %20 az vurur, %20 fazla yer');
 // Aynı silah rakibe %20 az vurur; döngünün dışındaki Mızrak'ta bu kesinti yoktur, ortak gücün %8'i ise herkeste sürer
 {const p=w=>duel(w,w).dealt;ok(DNG.every(w=>Math.abs(p(w)-80)<.01)&&Math.abs(p('mizrak')-100)<.01,'rakibin silahının aynısı %20 az vurur, Mızrak Mızrak\'a tam vurur');
  const ortak=w=>{k.S.rival={w,b:{hirs:1},hp:2400,gen:0};k.start(w);const G=k.G;G.visDone=true;G.t=G.run;k.step(1/60);G.b={hirs:1};const h0=G.boss.hp;k.hit(G.boss,100,'x');return h0-G.boss.hp};ok(Math.abs(ortak('mizrak')-92)<.01&&Math.abs(ortak('civi')-72)<.01,'ortak gücün kesintisi Mızrak\'ta da sürer')}
 // Rakibin vuruşu nesille yavaş artar ve tavanı vardır: ilk rakip güçsüz, eski bir rakip geçilmez olmasın
 {const v=g=>{k.S.rival={w:'civi',b:{},hp:2400,gen:g};k.start('civi');return k.rakipD(10)},d=[0,1,3,7,30].map(v);ok(Math.abs(d[0]-8.4)<.01&&Math.abs(d[3]-9.45)<.01&&d.every((x,i)=>!i||x>d[i-1])&&d[4]<=10.5+.01,'rakibin vuruşu nesille artar, tavanı aşmaz: '+d.map(x=>x.toFixed(1)))}
 // Testere dibine yapışan düşmanı da keser
 k.start('testere');let Gk=k.G;Gk.spawn=1e9;Gk.magN=99;Gk.visDone=true;const e={x:Gk.p.x+22,y:Gk.p.y,k:'yuru',r:12,hp:1e6,max:1e6,sp:0,d:0,xp:0,cd:99,id:999,h:{}};Gk.E.push(e);
 for(let i=0;i<180;i++){e.x=Gk.p.x+22;e.y=Gk.p.y;k.step(1/60)}ok(e.hp<1e6-100,'testere dibindeki düşmanı keser');
 // Saçma tanesi önündekini delip arkadakine de vurur
 k.start('sacma');Gk=k.G;Gk.spawn=1e9;Gk.magN=99;Gk.visDone=true;const a1={x:Gk.p.x+60,y:Gk.p.y,k:'dev',r:16,hp:1e6,max:1e6,sp:0,d:0,xp:0,cd:99,id:998,h:{}},a2={...a1,x:Gk.p.x+110,id:997,h:{}};Gk.E.push(a1,a2);
 for(let i=0;i<40;i++)k.step(1/60);ok(a1.hp<1e6&&a2.hp<1e6,'saçma öndekini delip arkadakine de vurur');
 // Çivi iki düşmanı delip üçüncüye de ulaşır
 k.start('civi');Gk=k.G;Gk.spawn=1e9;Gk.magN=99;Gk.visDone=true;const n1={x:Gk.p.x+80,y:Gk.p.y,k:'dev',r:16,hp:1e6,max:1e6,sp:0,d:0,xp:0,cd:99,id:996,h:{}},n2={...n1,x:Gk.p.x+130,id:995,h:{}},n3={...n1,x:Gk.p.x+180,id:994,h:{}};Gk.E.push(n1,n2,n3);
 for(let i=0;i<70;i++)k.step(1/60);ok(n1.hp<1e6&&n2.hp<1e6&&n3.hp<1e6,'çivi iki düşmanı delip üçüncüye vurur');
 // Dalga halkası rakibin saçma tanesini ve tükürücü mermisini siler, çivi mermisine dokunmaz
 k.start('dalga');Gk=k.G;Gk.spawn=1e9;Gk.magN=99;Gk.visDone=true;Gk.cd=0;const mkF=(o,ex)=>Object.assign({x:Gk.p.x+o,y:Gk.p.y,vx:0,vy:0,d:0,life:5,boss:1,b:0,r:6},ex);
 const pel=mkF(60,{hv:1}),spit=mkF(60,{boss:0,y:Gk.p.y+5}),nail=mkF(60,{y:Gk.p.y-5});Gk.F.push(pel,spit,nail);
 for(let i=0;i<15;i++){for(const f of [pel,spit,nail])if(f.life>0){f.x=Gk.p.x+60;f.life=5}k.step(1/60)}
 ok(pel.life<=0&&spit.life<=0&&nail.life>0,'dalga saçma tanesini ve tükürüğü siler, çivi mermisini silmez');
 // Menüde güçlü ve zayıf etiketleri, iki dilde
 const E=open(null,'en-US'); // ilk açılışta rakip Çivi
 const mt=K.document.getElementById('menu').textContent,me=E.document.getElementById('menu').textContent;
 ok(/güçlü/.test(mt)&&/zayıf/.test(mt)&&/Kim kimi yener/.test(mt),'menü karşılığı Türkçe gösteriyor');
 ok(/Strong against this rival/.test(me)&&/Who beats whom/.test(me)&&!TRCH.test(me.replace(/Ali|Ben|Dünkü Ben|Türkçe/g,'')),'menü karşılığı İngilizce gösteriyor');
 console.log('Mızrak ve testere vuruşlarının çizimi');
 // Concept by Fırat Yıldırım | Developed with ChatGPT
 for(const sakin of [false,true]){
  const M=open(null,'tr-TR',false,{zarSay:true,sakin}),t=M.__t;
  t.S.ar='meydan';t.start('testere');const g=t.G;g.spawn=g.tcd=1e6;g.visDone=true;g.p.x=g.p.y=750;g.ang=0;
  const hedef=(x,y,hp=120)=>{const o={k:'yuru',x,y,r:15,hp,max:hp,sp:0,d:0,xp:0,cd:99,id:800+g.E.length,h:{}};g.E.push(o);return o};
  const e=hedef(802,750),f=hedef(922,750,1),q=hedef(750,920);
  g.saws=[{x:940,y:750,vx:460,vy:0,t:.51,r:15,s:new Set()}];
  t.step(1/60);
  ok(e.bicak&&e.hp===90&&Math.abs(e.ca-g.ang-Math.PI/2)<1e-6,'dönen testerenin kesiği yörüngeye teğet');
  ok(f.dead&&g.kesiler.some(i=>i.o===f)&&g.gibs.length===2&&g.gibs.every(i=>Math.abs(Math.abs(i.rot)-Math.PI)<1e-6),'geri gelen bıçak sola keser, iki yarı kesikle aynı açıdan ayrılır');
  const n=g.kesiler.length;t.hit(q,1,'suru');ok(q.cut>0&&!q.bicak&&g.kesiler.length===n,'Sürü kendi kesik izini korur');
  for(let i=0;i<20;i++)t.hit(q,1,'sekme',false,i*.2);
  ok(g.kesiler.length===16,'yoğun vuruşta kesik sayısı sınırlı');
  g.p.inv=0;t.rakipSapla({x:500,y:750},0,t.MIZRAK.r,5);
  const s=g.sap[0];s.t=.1;const zar=M.__zar;t.draw();ok(zar===M.__zar&&s.v.includes(g.p),'efektler oynanış zarı kullanmaz');
  g.E=[];g.saws=[];for(let i=0;i<16;i++)t.step(1/60);
  ok(!g.kesiler.length&&!g.sap.length,'vuruş izleri zamanında silinir');
  // Gerçek tuval yolunu ölç: nişan sütunda biter, uç tam uzar, sonra geri çekilir.
  const H=t.SAHNE.mizrak(),R=t.MIZRAK.r,o={x:620,y:750},sap={...o,foe:1,ic:14,uz:180,t:.1,a:0,v:[]};
  let iz=false,uc=0,hat=0;
  const ctx=new Proxy(function(){},{get:(_,k)=>k==='canvas'?{}:k==='translate'?(x,y)=>{iz=x===o.x&&y===o.y}:k==='moveTo'?(x,y)=>{if(iz&&y===0)uc=Math.max(uc,x)}:k==='fillRect'?(x,y,w,h)=>{if(h===2*R.en&&y===-R.en)hat=Math.max(hat,w)}:ctx,apply:()=>ctx,set:()=>true});
  t.SAHNE.dene=()=>({...H,vis:undefined,ar:'sutun',obs:[{x:830,y:750,r:30}],sap:[sap]});
  const ciz=()=>{uc=0;t.resim({width:900,height:900,getContext:()=>ctx},'dene');return uc};
  const tam=ciz();sap.t=.03;const son=ciz();
  ok(tam===180&&(sakin?son===tam:son>14&&son<tam),'rakip saplaması tam uzar, yalnız hareket açıksa geri çekilir');
  t.SAHNE.dene=()=>({...H,ar:'sutun',obs:[{x:830,y:750,r:30}],sap:[],rv:{w:'mizrak',b:{}},vis:{...o,r:26,mz:[0],cd:.25,mzT:.5,hp:10,max:10}});
  ciz();ok(Math.abs(hat-(180-R.ic))<.01,'uyarı yakın güvenli alanı boş bırakır, sütunda biter ('+hat+')');
  delete t.SAHNE.dene;M.close()}
 console.log('Mızrak');
 {const M=open(null,'tr-TR',false,{zarSay:true}),t=M.__t,Z=t.MIZRAK,kur=(w,rw,b)=>{t.D=null;t.S.ar='meydan';t.S.rival={w:rw||'civi',b:b||{},hp:2400,gen:0};t.start(w);const G=t.G;G.spawn=1e9;G.magN=99;G.visDone=true;G.p.x=G.p.y=750;return G},
   koy=(G,x,y,o)=>{const e={x,y,k:'dev',r:16,hp:1e6,max:1e6,sp:0,d:0,xp:0,cd:99,id:800+G.E.length,h:{},...o};G.E.push(e);return e},adim=n=>{for(let i=0;i<n;i++)t.step(1/60)};
  ok(t.WK[5]==='mizrak'&&t.WK.slice(0,5).join()==='civi,sacma,testere,dalga,mayin','Mızrak sıranın sonunda: eski düello bağlantıları aynı silahı açar');
  ok(!t.BEATS.mizrak.length&&t.WK.every(w=>!t.BEATS[w].includes('mizrak')&&t.vs(w,'mizrak')===0&&t.vs('mizrak',w)===0),'Mızrak\'ın kimseye üstünlüğü yok, kimsenin de ona');
  // Tek saplama: hat üstündekilerin hepsi vurulur, yandaki, dipteki ve menzil dışındaki vurulmaz; vurulan geriye itilir
  let G=kur('mizrak');const a=koy(G,840,750),b=koy(G,900,750),c=koy(G,930,752),yan=koy(G,850,820),dip=koy(G,752,765,{r:10}),uzak=koy(G,750+Z.uz+40,750);G.cd=0;adim(1);
  ok([a,b,c].every(e=>1e6-e.hp===Z.d),'tek saplama hattaki herkesi bir kez deler');ok([yan,dip,uzak].every(e=>e.hp===1e6),'yanlar, dibi ve menzilin ötesi açık');
  ok(a.x>840+Z.it*.8&&Math.abs(a.y-750)<2&&yan.x===850,'vurduğunu kısa bir mesafe geriye iter, ötekine dokunmaz ('+(a.x-840).toFixed(0)+' px)');
  ok(a.mh===undefined,'açıkta itilen mıhlanmaz');
  // Hedef seçimi: yakındaki tek yaratık yerine çok dizilen hat
  G=kur('mizrak');const tek=koy(G,750,640),d=[0,1,2,3].map(i=>koy(G,850+i*25,750));G.cd=0;adim(1);ok(d.every(e=>e.hp<1e6)&&tek.hp===1e6,'dizilen kalabalığa saplar');
  // Sütunun arkasına boşa saplamaz: açıktakini seçer, yalnız arkadaki varsa bekler
  G=kur('mizrak');G.ar='sutun';G.obs=[{x:830,y:750,r:40}];const ark=[0,1,2].map(i=>koy(G,900+i*25,750)),on=koy(G,750,620);G.cd=0;adim(1);ok(on.hp<1e6&&ark.every(e=>e.hp===1e6),'sütunun arkasındaki kalabalık yerine açıktakine saplar');
  G.E=ark;G.sap=[];G.cd=0;adim(5);ok(!G.sap.length,'yalnız sütunun arkasında hedef varken boşa saplamaz');
  // Duvar: köşeye itilen kısa süre mıhlanır ve yürüyemez
  G=kur('mizrak');G.p.x=1360;const m=koy(G,1475,750,{sp:200});G.cd=0;adim(1);const mx=m.x;ok(m.mh>G.t&&m.mh<=G.t+Z.duv,'duvara çarpan kısa süre mıhlanır');G.cd=9;adim(Math.floor(Z.duv*60)-4);ok(Math.abs(m.x-mx)<.01,'mıhlıyken yürüyemez');adim(20);ok(m.x<mx-5,'süre dolunca yürür');
  // Rakip oyuncunun saplamalarıyla duvarda tutulup kalmaz
  G=kur('mizrak');G.t=G.run;t.step(1/60);{const r=G.boss;let mih=0,n=0;G.p.x=1330;G.p.y=750;for(let i=0;i<600;i++){r.x=Math.max(r.x,1440);r.y=750;r.cd=9;r.hp=r.max;G.p.hp=G.p.max;G.p.x=1330;G.p.y=750;G.E=[r];t.step(1/60);n++;if(r.mh>G.t)mih++}ok(mih>0&&mih/n<.25,'rakip duvarda ara sıra mıhlanır, kilitlenmez (%'+Math.round(mih/n*100)+')')}
  // Dibe giren: sapıyla hasarsız itip kısa süre sersemletir, sonra bekler
  {const D=Z.dip,yak=(w,k)=>{G=kur(w);G.cd=99;G.p.inv=0;return[0,1,2,3,4,5].slice(0,k).map(i=>koy(G,750+Math.cos(i*Math.PI/3)*40,750+Math.sin(i*Math.PI/3)*40,{k:'kos',r:9,sp:150,d:7}))},ara=e=>Math.hypot(e.x-G.p.x,e.y-G.p.y)-e.r,can=()=>G.p.max-G.p.hp;
   let L=yak('mizrak',6);for(let i=0;i<60&&!(G.dipT>0);i++)t.step(1/60);
   ok(G.dipT>0&&!can()&&L.every(e=>ara(e)>D.it*.8&&e.hp===1e6),'çevresini saran Koşucular değmeden, hasarsız itilir (en yakını '+Math.min(...L.map(ara)).toFixed(0)+' px)');
   const yer=L.map(e=>e.x);adim(Math.round(D.sn*60)-3);ok(L.every((e,i)=>Math.abs(e.x-yer[i])<9)&&!can(),D.sn+' sn sersem kalır, yürümez');
   adim(Math.round((D.cd-D.sn)*60)-5);ok(can()>0,'bekleme bitmeden yeniden itmez: sarılmak yine tehlikeli');L[0].sm=0;adim(20);ok(L.some(e=>e.sm>G.t),'bekleme ('+D.cd+' sn) bitince yeniden iter');
   yak('civi',6);adim(60);ok(can()>0&&G.E.every(e=>!e.sm),'öbür silahlarda itme yok');
   // Köşede: duvardaki gidemez ama sersemken vurmaz da
   G=kur('mizrak');G.cd=99;G.p.inv=0;G.p.x=G.p.y=32;const ko=koy(G,13,13,{k:'kos',r:9,sp:150,d:7});adim(Math.round(D.sn*60)-2);ok(ko.sm>G.t&&!can(),'köşeye sıkışan yaratık itilemese de sersemken vurmaz');
   // Sütunun içine girmez, öbür yanına geçmez
   G=kur('mizrak');G.cd=99;G.ar='sutun';G.obs=[{x:800,y:750,r:20}];const su=koy(G,767,750,{r:9});adim(1);ok(su.sm>G.t&&su.x<800&&Math.hypot(su.x-800,su.y-750)>=28.9,'itilen sütunu aşmaz');
   // Ateş eden ve iyileştiren de susar; uyuyan ve altın koşucu itmeyi harcamaz; yanan fitil sönmez
   G=kur('mizrak');G.cd=99;const tu=koy(G,770,750,{k:'tukur',r:13,cd:.1,d:5});G.E[0].cd=.1;adim(20);ok(!G.F.length&&tu.cd>0,'sersem Tükürücü ateş etmez');
   G=kur('mizrak');G.cd=99;koy(G,770,750,{uy:9});koy(G,730,750,{kacan:1,vx:0,vy:0,om:9});t.savur(G.p,1/60);ok(!(G.dipT>0),'uyuyan yaratık ve altın koşucu itmeyi harcamaz');
   G=kur('mizrak');G.cd=99;const fi=koy(G,772,750,{k:'fitil',r:13,d:1,fu:.3});adim(1);ok(fi.sm>G.t,'Fitilli de itilir');adim(25);ok(fi.dead,'yanan fitil sersemken de yanar');
   // Sayılar: kullanıcının istediği yarım saniye; sık olmaz ve rakip sürenin en çok sekizde birinde sersem kalır
   ok(D.sn===.5&&D.cd>=4&&D.sn/D.cd<=.125&&D.itR>=40,'yarım saniye sersemletir, '+D.cd+' sn\'de bir');
   // Sapın savruluşu ve yıldızlar çizilir
   G=kur('mizrak');G.cd=99;koy(G,772,750,{k:'kos',r:9});adim(1);{let c=0;const e=G.E[0];Object.defineProperty(e,'sm',{get(){c++;return G.t+1}});Object.defineProperty(G,'savur',{value:{x:750,y:750,get t(){c+=100;return G.t}},configurable:true});t.draw();ok(c>100,'savruluş ve sersemlik yıldızları hatasız çizilir')}
   // Rakip: itilir, hasar almaz, ateş etmez; dibinde duran oyuncu onu sersem tutamaz
   G=kur('mizrak');G.t=G.run;t.step(1/60);{const r=G.boss;G.cd=99;G.p.inv=0;G.p.x=G.p.y=750;r.x=784;r.y=750;r.cd=.1;r.sx=99;r.sy=0;const h=r.hp,n=G.F.length;t.step(1/60);ok(r.sm>G.t&&r.x>784+D.itR*.8&&r.hp===h,'rakip de hasarsız itilir ('+(r.x-784).toFixed(0)+' px)');const rx=r.x;G.cd=99;r.shield=.2;adim(Math.round(D.sn*60)-3);ok(r.x===rx&&G.F.length===n,'sersem rakip yürümez ve ateş etmez');ok(r.shield<=0,'sersemlik rakibin zırhını uzatmaz');G.dipT=0;r.sm=0;r.sy=.3;r.x=784;r.y=750;G.p.x=G.p.y=750;t.savur(G.p,1/60);ok(!(r.sm>G.t)&&r.x===784,'sıyrılan rakip durdurulmaz');r.sy=0;r.bl=[{x:r.x+80,y:750}];t.savur(G.p,1/60);ok(r.sm>G.t&&Math.abs(r.bl[0].x-r.x-80)<.01,'rakibin bıçakları onunla kayar');r.bl=[];
    for(const [ad,x] of [['açıkta',750],['duvarda',1410]]){let se=0,uz=0,once=0,n2=0;G.dipT=0;r.sm=0;for(let i=0;i<1800;i++){G.spawn=99;G.cd=99;r.hp=r.max;G.p.hp=G.p.max;G.F=[];r.x=Math.min(1470,ad==='duvarda'?Math.max(r.x,1440):r.x);G.p.x=ad==='duvarda'?r.x-36:x;if(ad==='açıkta'){G.p.x=r.x-34;if(G.p.x<100)r.x=750}G.p.y=r.y;t.step(1/60);n2++;if(r.sm>G.t){se++;once++;uz=Math.max(uz,once)}else once=0}
     ok(se>0&&se/n2<=D.sn/D.cd*1.15&&uz<=Math.round(D.sn*60)+1,ad+' hep dibinde durulan rakip sersem tutulamaz (sürenin %'+Math.round(se/n2*100)+'\'i)')}}
   // Yakınma: yavaşlamış oyuncu dibindeki geç Koşucu'dan kaçarken
   {const kac=cd=>{const c=D.cd;D.cd=cd;G=kur('mizrak');G.cd=99;G.p.inv=0;G.dipT=cd>99?cd:0;koy(G,724,750,{k:'kos',r:9,sp:150,d:7});t.inp.x=1;for(let i=0;i<240;i++){G.p.slow=1;t.step(1/60)}t.inp.x=0;D.cd=c;return can()};const e=kac(999),y=kac(D.cd);ok(e>=14&&y<=e/2,'yavaşken dibe giren Koşucu: itmeden önce '+e+', şimdi '+y+' hasar')}}
  // Rakibin Mızrak'ı: hattını önce gösterir, yana kayan kurtulur, duran vurulup itilir
  const rak=(yuru,b)=>{G=kur('civi','mizrak',b);G.t=G.run;t.step(1/60);const r=G.boss;r.x=950;r.y=750;r.cd=Z.r.nisan;r.sx=99;G.p.x=G.p.y=750;G.p.inv=0;G.cd=99;let gor=0;for(let i=0;i<60;i++){t.inp.y=yuru&&r.mz&&i>14?r.kp.s*(Math.cos(r.aim)<0?-1:1):0;if(r.mz)gor++;const s=G.sap.length;t.step(1/60);if(!s&&G.sap.length)break}t.inp.y=0;return{gor:gor/60,can:G.p.max-G.p.hp,x:G.p.x}};
  {const dur=rak(0),kac=rak(1);ok(dur.gor>=.4&&dur.can>0&&dur.x<750,'rakip hattını '+dur.gor.toFixed(2)+' sn önce gösterir, duranı vurup iter');ok(kac.can===0,'gösterdiği boş yana kayan kurtulur')}
  // Saplaması sırasında devrilen rakibin geri kalan hatları ve sekenleri çıkmaz; hattı çizildikten sonra uğursuzlanan ıskalar, başka yere saplamaz
  {const son=(b,f)=>{G=kur('civi','mizrak',b);G.t=G.run;t.step(1/60);const r=G.boss;r.x=950;r.y=750;r.cd=Z.r.nisan-.02;r.sx=99;G.p.x=G.p.y=750;G.p.inv=0;G.cd=99;let hat=null;for(let i=0;i<60&&!G.sap.length;i++){G.spawn=99;if(r.mz){hat=[...r.mz];if(r.cd<=1/60+.001)f(r)}t.step(1/60)}return{G,r,hat,uc:G.F.length,sap:G.sap.map(s=>s.a),can:G.p.max-G.p.hp}};
   const u=son({cok:2},r=>{r.ug=G.t+9});ok(!u.can&&u.hat&&u.sap.join()===u.hat.join(),'uğursuzlanan rakip gösterdiği hatta ıskalar ('+u.can+')');
   const y=son({cok:3,sekme:3},r=>{Object.defineProperty(r,'dead',{get:()=>G.sap.length>0,set(){},configurable:true})});ok(y.sap.length===1&&!y.uc,'devrilen rakibin saplaması yarıda kesilir ('+y.sap.length+', '+y.uc+')')}
  // Görüntünün ucu vurduğuna değer: vuruş menzil gövdenin kenarına değince sayılır, vurulan bir de itilir. Uç o anda ölçülür, hedef o kareden sonra da yürür
  {const uc=(i=0)=>t.sapUc(G.sap[i]),ara=(e,i)=>{const u=uc(i);return dist2(u,e)-e.r},sapa=e=>{const s=G.sap[0],u=uc(),l=Math.max(0,Math.min(u.l,(e.x-s.x)*Math.cos(u.a)+(e.y-s.y)*Math.sin(u.a)));return dist2({x:s.x+Math.cos(u.a)*l,y:s.y+Math.sin(u.a)*l},e)-e.r},tam=()=>{for(const s of G.sap)s.t=.1},zar=f=>{const n=M.__zar;f();return M.__zar-n},kol={silah:Z,ikiz:{...t.TWIN.mizrak},sekme:{uz:150,ic:0,en:11}};
   G=kur('mizrak');const u1=koy(G,750+Z.uz+13,750);G.cd=0;adim(1);adim(3);ok(u1.hp===1e6-Z.d&&u1.x>750+Z.uz+13+Z.it*.8&&ara(u1)<-3,'menzilin ucunda vurulup itilene uç değer ('+ara(u1).toFixed(0)+' px)');
   {let en=-99,n=0;for(const [src,T] of Object.entries(kol))for(const r of [10,16,26])for(const y of [-1,-.7,-.3,0,.3,.7,1])for(const q of [.5,.8,.97]){G=kur('mizrak');const e=koy(G,750+T.uz*q+r*.9,750+y*(T.en+r-1),{r});t.sapla({x:750,y:750},0,T,5,src);tam();if(e.hp===1e6)throw new Error('vurulmadı '+[src,r,y,q]);n++;en=Math.max(en,q>.9?ara(e):sapa(e))}ok(en<0,'kendi saplaması, İkiz ve Sekme: '+n+' yerleşimin hepsinde saplama vurulana değer, menzilin ucundakinin gövdesinde biter ('+en.toFixed(1)+' px)')}
   G=kur('mizrak');const o1=koy(G,750+Z.uz+10,750,{hp:1,max:10});G.cd=0;adim(1);tam();ok(o1.dead&&ara(o1)<0,'vurduğu yerde ölene de uç değer');
   G=kur('mizrak');const sira=[60,120,190,Z.uz+8].map((d,i)=>koy(G,750+d,750+(i%2?6:-6)));t.sapla({x:750,y:750},0,Z,5,'silah');tam();{const u=uc(),ca=Math.cos(u.a),sa=Math.sin(u.a);ok(ara(sira[3])<0&&sira.every(e=>Math.abs((e.y-750)*ca-(e.x-750)*sa)<e.r),'dizilen kalabalıkta uç en uzaktakinde, sap hepsinin üstünden geçer')}
   G=kur('mizrak');const ust=[90,120,150].map(d=>koy(G,750+d,750-Z.en-6)),uzak=koy(G,750+Z.uz+6,750+Z.en+6);t.sapla({x:750,y:750},0,Z,5,'silah');tam();ok(ust.every(e=>e.hp<1e6)&&uzak.hp<1e6&&ara(uzak)<0,'üç yakındaki bir yana, tek uzaktaki öbür yana düşse de uç uzaktakinde');
   {G=kur('mizrak');const e=koy(G,750+Z.uz,750);t.sapla({x:750,y:750},0,Z,5,'silah');tam();const a=uc();e.y+=30;const b=uc();ok(a.a===b.a&&a.l===b.l,'kendi saplamanın hattı vurduğu yerde kalır, yürüyenin peşinden savrulmaz');
    G=kur('mizrak');const g=koy(G,750+Z.uz,750);t.sapla({x:750,y:750},0,Z,5,'silah');g.x+=500;tam();ok(uc().l===Z.uz,'vurulan geçitten uzağa geçerse mızrak peşinden uzamaz');
    G=kur('mizrak');const d=koy(G,750+40,750);t.sapla({x:750,y:750},0,{uz:150,ic:0,en:11},5,'sekme');d.x=752;d.y=790;tam();ok(Math.abs(uc().a)<=1.01,'dipteki, hattın yanına itilse de mızrak yana dönmez ('+uc().a.toFixed(2)+')')}
   {G=kur('mizrak');for(let i=0;i<8;i++)koy(G,750+40+i*25,750+(i%3-1)*14);t.sapla({x:750,y:750},0,Z,5,'silah');tam();ok(zar(()=>{uc();t.draw();delete G.sap[0].n;uc()})===0&&G.sap[0].uz===Z.uz&&G.sap[0].a===0,'çizim oynanış zarı atmaz, saplamanın kendisini değiştirmez')}
   G=kur('mizrak');t.sapla({x:750,y:750},.4,Z,5,'silah');tam();ok(Math.abs(uc().l-Z.uz)<.01&&uc().a===.4,'kimseye değmeyen saplama menzilin sonunda biter');
   // Sütun: görüntü hiçbir zaman içinden geçmez
   {let n=0,kes=0,ic=-99;for(let i=0;i<300;i++){const f=k=>(Math.sin(i*12.9898+k*78.233)*43758.5453%1+1)%1;G=kur('mizrak');G.ar='sutun';G.obs=[{x:750+60+f(1)*190,y:750+(f(2)-.5)*120,r:30+f(3)*20}];const q=G.obs[0];for(let j=0;j<4;j++)koy(G,750+60+f(4+j)*180,750+(f(9+j)-.5)*70,{r:10+f(14+j)*16});t.sapla({x:750,y:750},0,Z,5,'silah');tam();
     const s=G.sap[0];if(!s.v.length)continue;n++;const u=uc();if(u.l<Z.uz-1)kes++;for(let l=0;l<=u.l;l+=2)ic=Math.max(ic,q.r-Math.hypot(750+Math.cos(u.a)*l-q.x,750+Math.sin(u.a)*l-q.y))}
    ok(n>150&&kes>40&&ic<.01,'sütunun önünde kesilen saplama resimde de sütuna girmez ('+n+' saplama, '+kes+' kesik)')}
   // Rakibinki: uzun menzilin ucunda ve yandan değen de, vurulan koşarken de
   {let en=-99;const R=Z.r;for(const y of [-1,-.5,0,.5,1])for(const q of [.3,.7,1])for(const yon of [[0,0],[1,0],[0,1],[0,-1]]){G=kur('civi','mizrak');const p=G.p,o={x:400,y:750};p.x=400+R.uz*q+6;p.y=750+y*(R.en+p.r-4);p.inv=0;const can=p.hp;t.rakipSapla(o,0,R,5);if(p.hp===can)throw new Error('rakip vuramadı '+[y,q]);G.sap[0].t=.13;for(let k=0;k<7;k++){p.x+=yon[0]*4;p.y+=yon[1]*4;G.sap[0].t-=1/60;if(q===1||!k)en=Math.max(en,q===1?dist2(uc(),p)-p.r:sapa(p))}}ok(en<0,'rakibin mızrağı vurduğu oyuncuya değer, menzilin ucundakini koşarken de bırakmaz ('+en.toFixed(1)+' px)')}
   {let boy=0,yan=0,n=0;const R=Z.r;for(let i=0;i<400;i++){const f=k=>(Math.sin(i*12.9898+k*78.233)*43758.5453%1+1)%1;G=kur('civi','mizrak');G.ar='sutun';G.obs=[{x:400+90+f(1)*280,y:750+(f(2)-.5)*170,r:30+f(3)*20}];const p=G.p,d=60+f(4)*(R.uz-50),yon=f(6)*6.28;p.x=400+d;p.y=750+(f(5)-.5)*40;p.inv=0;const can=p.hp;t.rakipSapla({x:400,y:750},0,R,5);if(p.hp===can)continue;n++;const s=G.sap[0];s.t=.08;let o=uc();for(let k=0;k<5;k++){p.x+=Math.cos(yon)*3;p.y+=Math.sin(yon)*3;const u=uc();boy=Math.max(boy,Math.abs(u.l-o.l));yan=Math.max(yan,dist2(u,o));o=u;s.t=.08}}
    ok(n>150&&boy<8&&yan<8,'sütunun yanında da rakibin mızrağı sıçramaz, oyuncudan hızlı savrulmaz ('+n+' vuruş, bir karede en çok '+yan.toFixed(1)+' px)')}
   G=kur('civi','mizrak');G.p.x=760+Z.r.uz+6;G.p.y=750+Z.r.en+6;G.p.inv=9;t.rakipSapla({x:760,y:750},0,Z.r,5);tam();ok(G.sap[0].v.length===0&&uc().l===Z.r.uz&&uc().a===0,'dokunulmazken vurmayan saplama eğilmez, uzamaz');
   // Çizilen gerçekten bu uç: tuvale giden çağrılar okunur
   {let T=null,a=0,en=0,eg=0;const c=new Proxy(function(){},{get:(_,k)=>k==='canvas'?{}:k==='translate'?(x,y)=>{T=[x,y];a=0}:k==='rotate'?q=>{a=q}:k==='moveTo'?(x,y)=>{if(T&&T[0]===700&&T[1]===800&&y===0)en=Math.max(en,x),eg=a}:c,apply:()=>c,set:(o,k,v)=>{o[k]=v;return true}}),e={x:700+Z.uz+34,y:826,r:16},s={x:700,y:800,a:0,ic:14,uz:Z.uz,t:.1,src:'silah',v:[e]};
    const H=t.SAHNE.mizrak();t.SAHNE.dene=()=>({...H,vis:undefined,sap:[s]});t.resim({width:900,height:900,getContext:()=>c},'dene');delete t.SAHNE.dene;const u=t.sapUc(s);ok(Math.abs(en-u.l)<.01&&eg===u.a&&u.a>.04&&dist2(u,e)<e.r&&s.uz===Z.uz,'çizilen uç ölçülen uçtur, eğimiyle ('+en.toFixed(0)+' px)')}}
  // Eski bağlantı, yeni bağlantı, eski kayıt
  {const k=t.dec(t.enc({w:'mizrak',b:{cok:2,zincir:1},gen:3,hp:3000}));ok(k&&k.w==='mizrak'&&k.b.cok===2,'Mızrak\'lı build bağlantıya sığar')}
  ok(['civi','sacma','testere','dalga','mayin'].every((w,i)=>t.dec('d-'+i+'100000000000-2-1uo--070707')?.w===w)&&t.dec('d-5100000000000-2-1uo--070707')&&!t.dec('d-6100000000000-2-1uo--070707'),'eski bağlantılar aynı silahı açar, olmayan silah açılmaz');
  ok(!t.GUN.silah.includes('mizrak'),'günün gölgesinin silah sırası değişmedi');
  // Yazılar: kimseye güçlü ya da zayıf demez
  for(const [w,en] of [[M,0],[open(null,'en-US'),1]]){const u=w.__t,x=w.document;u.D=null;u.S.rival={w:'mizrak',b:{},gen:0,hp:2400};u.menu('silah');const k=[...x.querySelectorAll('#weps [data-w] .tag')].map(e=>e.textContent);ok(k.length>=6&&k.filter(s=>s===(en?'Even against this rival':'Bu rakiple denk')).length===6&&!k.some(s=>en?/Strong|Weak|20/.test(s):/güçlü|zayıf|20/i.test(s))&&!/(The same weapon deals|aynısı) .*20/.test(x.getElementById('menu').textContent),'Mızrak\'lı rakibe karşı Mızrak dahil her silah denk görünür '+(en?'en':'tr'))}
  ok(!M.errors.length,'Mızrak sayfa hatası vermez '+M.errors.join('; '))}
 console.log('Yeni içerik');
 const N=open(null,'tr-TR'),n=N.__t,quiet=()=>{const G=n.G;G.spawn=1e9;G.magN=99;G.visDone=true;return G};
 const foe=(G,k,o,ex)=>{const e=Object.assign({x:G.p.x+o,y:G.p.y,k,r:n.FOE[k].r,hp:1e6,max:1e6,sp:0,d:n.FOE[k].d,xp:1,cd:99,id:900+G.E.length,h:{}},ex);G.E.push(e);return e};
 const stay=(e,G,o,t)=>{for(let i=0;i<t;i++){e.x=G.p.x+o;e.y=G.p.y;n.step(1/60)}};
 // Bir build en çok 6 güç taşır; 12. sıradan sonraki 8 güç ikişer üst üste binen iki build'le denenir
 const kur6=(a,s)=>{const b={};n.UK.forEach((u,i)=>{if(i>=a&&i<s)b[u]=1+i%3});return b},son=n.UK.length,all=kur6(12,son),sigar=b=>{const d=n.dec(n.enc({w:'mayin',b,gen:4,hp:3000}));return !!d&&d.w==='mayin'&&JSON.stringify(d.b)===JSON.stringify(b)};
 ok(sigar(kur6(12,18))&&sigar(kur6(son-6,son)),'yeni silah ve yükseltmeler bağlantıya sığıyor');ok(!sigar(kur6(12,19)),'6\'dan çok güçlü build bağlantıda geçmez');
 ok(/^d-0[0-3]{12}-/.test(n.enc({w:'civi',b:{iz:2},gen:1,hp:3000})),'yeni yükseltme yoksa bağlantı eski biçimde');
 n.start('mayin');let g=quiet(),q=foe(g,'yuru',120);stay(q,g,120,120);ok(q.hp<1e6&&g.dmg.silah>0,'mayın basan düşmanı patlatır');
 // Çoğalma alınca da ilk mayın hedefin yoluna düşer, fazlalar başka düşmanlara gider, yerdeki eski mayınlar silahı susturmaz
 {const ac=m=>{n.start('mayin');g=quiet();if(m)g.b.cok=m;g.cd=0};let iska='',yol='',dag='',sus='',cok='',kaz='',on=0;
  for(let m=0;m<=3;m++){
   for(const o of [90,150,200,250]){ac(m);q=foe(g,'yuru',o);for(let i=0;i<30;i++){q.x=g.p.x+o;q.y=g.p.y;n.step(1/60)}if(!(g.dmg.silah>0))iska+=m+':'+o+' ';
    ac(m);q=foe(g,'yuru',o,{sp:62});g.cd=0;n.step(1/60);g.cd=1e9;for(let i=0;i<240&&!(g.dmg.silah>0);i++)n.step(1/60);if(!(g.dmg.silah>0))yol+=m+':'+o+' '}
   const cev=[0,1,2,3].map(i=>[Math.cos(i*Math.PI/2)*(120+i*15),Math.sin(i*Math.PI/2)*(120+i*15)]);
   ac(m);let E=cev.map(()=>foe(g,'dev',120));const tut=()=>E.forEach((e,i)=>{e.x=g.p.x+cev[i][0];e.y=g.p.y+cev[i][1]});tut();n.step(1/60);g.cd=1e9;for(let i=0;i<30;i++){tut();n.step(1/60)}const vur=E.filter(e=>e.hp<1e6).length;if(vur!==m+1)dag+=m+':'+vur+' ';
   ac(m);E=cev.map(()=>foe(g,'dev',120));for(let i=0;i<600;i++){tut();n.step(1/60)}const top=g.dmg.silah;if(!(top>on*1.1))kaz+=m+':'+Math.round(on)+'>'+Math.round(top)+' ';on=top;
   ac(m);foe(g,'dev',200);const sinir=n.MINE.max+n.MINE.art*m;for(let i=0;i<sinir+5;i++)g.mines.push({x:20,y:20+i,vx:0,vy:0,f:0,t:9,no:i});g.mines.push({x:20,y:900,vx:0,vy:0,f:0,t:9,d:1,src:'ikiz'});n.step(1/60);
   const y=g.mines.filter(z=>!z.src),k=y.filter(z=>z.no!=null).map(z=>z.no);if(y.length-k.length!==m+1)sus+=m+' ';if(y.length!==sinir||k[k.length-1]!==sinir+4||k.some((z,i)=>i&&z!==k[i-1]+1)||!g.mines.some(z=>z.src))cok+=m+':'+y.length+' '}
  ok(!iska,'her Çoğalma düzeyinde bir mayın hedefe düşer '+iska);ok(!yol,'tek atıştaki mayınlardan biri üstüne yürüyen düşmanın yolundadır '+yol);ok(!dag,'Çoğalma\'nın her mayını başka bir düşmana gider '+dag);
  ok(!kaz,'dört düşman varken Çoğalma\'nın her düzeyi Mayın\'ı güçlendirir '+kaz);ok(!sus,'yerde eski mayın çokken de yeni mayın atılır '+sus);ok(!cok,'yerdeki mayın sayısı sınırlı, en eskisi yer açar, gölgeninki sayılmaz '+cok)}
 n.start('civi');g=quiet();g.b.kalkan=1;n.step(1/60);n.hurt(20,'Yürüyen');const h1=g.p.hp;g.p.inv=0;n.hurt(20,'Yürüyen');ok(h1===100&&g.p.hp===80,'kalkan bir darbeyi tutar, ikincisi geçer');
 n.start('dalga');g=quiet();g.b.diken=1;const nB=g.B.length;n.hurt(5,'Yürüyen');ok(g.B.length-nB===12,'diken hasar alınca saçılır');
 // Oyuncunun gölgesi, seçilen silahı kullanır; hasarı "ikiz" sayılır
 {const kind=G=>[G.B.some(b=>b.src==='ikiz'&&!b.pb)&&'civi',G.B.filter(b=>b.src==='ikiz'&&b.pb).length===5&&'sacma',(G.tb||[]).length===4&&'testere',G.rings.some(r=>r.src==='ikiz')&&'dalga',G.mines.some(m=>m.src==='ikiz')&&'mayin',G.sap.some(s=>s.src==='ikiz')&&'mizrak'].filter(Boolean).join();
  let kinds='',dmg='',up='';for(const w of WS){const run=l=>{n.start(w);g=quiet();g.p.hp=g.p.max=1e9;g.b.ikiz=l;q=foe(g,'dev',80);q.d=0;const seen=new Set();for(let i=0;i<900;i++){q.x=g.p.x+(w==='testere'?45:80);q.y=g.p.y;n.step(1/60);const z=kind(g);if(z)seen.add(z)}return[[...seen].join(),g.dmg]};
   const [z,d3]=run(3),d1=run(1)[1];if(z!==w)kinds+=w+':'+z+' ';if(!(d3.ikiz>0))dmg+=w+' ';if(!(d3.ikiz>d1.ikiz*1.3&&d3.ikiz<d3.silah))up+=w+':'+[d1.ikiz,d3.ikiz,d3.silah].map(Math.round)+' '}
  ok(!kinds,'ikiz her silahta o silahı kullanır '+kinds);ok(!dmg,'ikizin hasarı kendi hanesine yazılır '+dmg);ok(!up,'ikiz seviyeyle güçlenir, ana silahı geçmez '+up);
  // Gölgenin halkası gölgeden açılır: oyuncudan uzaktaki ama gölgenin dibindeki düşmana değer, ana halka değmez
  n.start('dalga');g=quiet();g.b.ikiz=3;g.cd=1e9;q=foe(g,'dev',0);const gx=g.p.x-300,gy=g.p.y;let own=false;for(let i=0;i<200;i++){g.path.fill({x:gx,y:gy});g.path=Array.from({length:54},()=>({x:gx,y:gy}));q.x=gx+60;q.y=gy;n.step(1/60);own=own||g.dmg.silah>0}ok(g.dmg.ikiz>0&&!own,'gölgenin halkası gölgenin çevresini vurur');
  // Gölgenin mayınları ana silahın mayın sınırını doldurmaz
  n.start('mayin');g=quiet();foe(g,'dev',200);for(let i=0;i<20;i++)g.mines.push({x:20,y:20,vx:0,vy:0,f:0,t:9,d:1,src:'ikiz'});g.cd=0;n.step(1/60);ok(g.mines.some(m=>!m.src),'gölgenin mayınları ana silahın mayın hakkını yemez')}
 // Rakibin gölgesi kendi silahını kullanır ve her saldırısında kaçacak yer bırakır
 {const setup=w=>{n.S.rival={w,b:{ikiz:3},hp:2400,gen:0};n.start('civi');g=quiet();g.p.hp=g.p.max=1e9;g.cd=1e9;g.t=g.run;n.step(1/60);const b=g.boss;b.x=g.p.x+400;b.y=g.p.y;b.cd=1e9;return b};
  const want={civi:()=>g.F.length===1&&!g.F[0].saw&&!g.F[0].hv,sacma:()=>g.F.length===4&&g.F.every(f=>f.hv),testere:()=>g.F.length===1&&g.F[0].saw,dalga:()=>g.fr.length===1&&g.F.length===0,mayin:()=>g.zone.length===1&&g.zone[0].k==='mayin'&&g.F.length===0,mizrak:()=>g.sap.length===1&&g.sap[0].foe===1&&g.F.length===0};let bad='';
  const fire=w=>{const b=setup(w);b.cl={x:g.p.x-240,y:g.p.y,cd:1};let warn=0,i=0;while(!g.F.length&&!g.fr.length&&!g.zone.length&&!g.sap.length&&i++<200){b.cd=1e9;b.x=g.p.x+400;g.spawn=1e9;n.step(1/60);if(b.cl.aim!=null)warn+=1/60}return warn};
  for(const w of WS){fire(w);if(!want[w]())bad+=w+' ';n.draw()}ok(!bad,'rakibin gölgesi rakibin silahını kullanır '+bad);
  const wr=fire('sacma'),as=g.F.map(f=>Math.atan2(f.vy,f.vx)).sort((a,b)=>a-b),gapPx=Math.min(...as.slice(1).map((a,i)=>a-as[i]))*200;ok(wr>.5&&gapPx>2*(g.p.r+6-3),'gölgenin saçması önceden görünür, tanelerin arasından geçilir ('+gapPx.toFixed(0)+' piksel)');
  fire('dalga');ok(g.fr[0].gap>=.85,'gölgenin halkasında boşluk ana halkadan belirgin geniş');
  // Hasar ve sıklık: rakibin ana silahının tek vuruşundan zayıf, 3. seviyede bile 1,2 saniyeden seyrek
  const FT=n.FTWIN,ana={civi:11,sacma:12,testere:14,dalga:14,mayin:15,mizrak:n.MIZRAK.r.d};ok(WS.every(w=>FT[w].d<ana[w]&&FT[w].cd-3*FT[w].cut>=1.2),'rakibin gölgesi ana silahından zayıf ve seyrek vurur');
  // Gölge kendi yerini bulur: duvar dibinde, köşede ve gölgeye yürürken bile yakından ateş etmez
  let yakin=0,atis=0;for(const w of WS)for(const [px,py,vx] of [[14,750,0],[14,14,0],[1486,1486,0],[750,750,1]]){const b=setup(w),seen=new Set();n.inp.x=vx;g.p.x=px;g.p.y=py;
   for(let i=0;i<60*14;i++){b.cd=1e9;g.spawn=1e9;g.p.y=py;if(!vx)g.p.x=px;b.x=vx?g.p.x-200:px<750?px+220:px-220;b.y=py;n.step(1/60);
    for(const o of [...g.F,...g.fr,...g.sap])if(!seen.has(o)){seen.add(o);atis++;if(dist2(b.cl,g.p)<(w==='sacma'?95:n.FNEAR-25))yakin++}
    if(w==='mayin')for(const z of g.zone)if(!seen.has(z)){seen.add(z);atis++;if(dist2(z,g.p)<z.r+g.p.r-8)yakin++}}}
  n.inp.x=0;ok(atis>60&&!yakin,'rakibin gölgesi duvarda ve köşede de dibinden vurmaz ('+atis+' saldırı, '+yakin+' yakın)');
  // Köşedeki oyuncu halkadan her zaman çıkabilir: 0,25 sn tepki, 178 piksel/sn, 24 yön ve bir yön değiştirme
  const TAU=Math.PI*2,yon=[null,...Array.from({length:24},(_,i)=>i*TAU/24)],sin=v=>Math.max(14,Math.min(1486,v));
  const vurur=(o,p0,y1,s1,y2)=>{let x=p0.x,y=p0.y,r=0;for(let i=0;r<o.max;i++){const T=i/60,d=T<.25?null:T<.25+s1?y1:y2;if(d!=null){x=sin(x+Math.cos(d)*178/60);y=sin(y+Math.sin(d)*178/60)}r+=195/60;
    if(Math.abs(Math.hypot(x-o.x,y-o.y)-r)<14){const q=Math.atan2(y-o.y,x-o.x)-o.g;if(Math.abs(Math.atan2(Math.sin(q),Math.cos(q)))>o.gap)return true}}return false};
  const kacar=(o,p0)=>yon.some(y1=>!vurur(o,p0,y1,9,y1))||yon.some(y1=>[.3,.6].some(s1=>yon.some(y2=>!vurur(o,p0,y1,s1,y2))));
  let halka=0,kacissiz=0;for(const [px,py] of [[14,14],[1486,14],[1486,1486],[14,1486],[14,120],[750,14]]){const b=setup('dalga'),seen=new Set();for(let i=0;i<60*75;i++){b.cd=1e9;g.spawn=1e9;g.p.x=px;g.p.y=py;b.x=px<750?px+220:px-220;b.y=py<750?py+90:py-90;n.step(1/60);for(const o of g.fr)if(!seen.has(o)){seen.add(o);halka++;if(!kacar(o,g.p))kacissiz++}}}
  ok(halka>150&&!kacissiz,'köşede ve duvarda gölgenin halkasından her zaman kaçılır ('+halka+' halka, '+kacissiz+' kaçışsız)');
  // Bekleme kuralı gölgeyi susturmaz: rakip oyuncuya yapışıkken ve oyuncu gölgeye yürürken de saldırır. Saçma ve Mızrak nişanını önceden gösterir ve geri çekilir, Mızrak'ın dibi zaten açıktır: yakınlık onlarda ölçülmez
  let sus=0,dip=1e9;for(const w of WS)for(const hal of ['yapisik','ustune','rakibe']){const b=setup(w),seen=new Set();let son=0;g.p.x=g.p.y=750;for(let i=0;i<60*25;i++){b.cd=1e9;g.spawn=1e9;const T=i/60;
    if(hal==='yapisik'){n.inp.x=Math.cos(T);n.inp.y=Math.sin(T);b.x=g.p.x+30*Math.cos(T*5);b.y=g.p.y+30*Math.sin(T*5)}else{const c=hal==='rakibe'?b:b.cl||b,q=Math.atan2(c.y-g.p.y,c.x-g.p.x);n.inp.x=Math.cos(q);n.inp.y=Math.sin(q)}
    n.step(1/60);for(const o of [...g.F,...g.fr,...g.zone,...g.sap])if(!seen.has(o)){seen.add(o);sus=Math.max(sus,T-son);son=T;if(w!=='sacma'&&w!=='mayin'&&w!=='mizrak')dip=Math.min(dip,dist2(b.cl,g.p))}}sus=Math.max(sus,25-son)}
  n.inp.x=n.inp.y=0;ok(sus<7,'rakibin gölgesi uzun süre susmaz (en uzun '+sus.toFixed(1)+' sn)');
  ok(dip>=n.FNEAR-25,'üstüne yürünen gölge yakından ateş etmez (en yakın '+Math.round(dip)+' piksel)');
  // Yoklamada da gölge gelir, rakip gidince saldırısı temizlenir
  n.S.rival={w:'testere',b:{ikiz:3},hp:2400,gen:0};n.start('civi');g=n.G;g.spawn=1e9;g.magN=99;g.p.hp=g.p.max=1e9;g.cd=1e9;g.t=150;let vs1=false;for(let i=0;i<60*16;i++){g.spawn=1e9;g.cd=1e9;n.step(1/60);vs1=vs1||!!(g.vis&&g.F.some(f=>f.saw))}ok(vs1&&!g.vis&&!g.F.some(f=>f.saw),'yoklamada da rakibin gölgesi saldırır, sonra iz kalmaz');
  let foot=0;for(let i=0;i<60;i++){fire('mayin');const z=g.zone[0];if(dist2(z,g.p)<z.r+g.p.r-8||z.t<.8)foot++}ok(!foot,'gölgenin mayını oyuncunun ayağının altına düşmez, önceden görünür');
  // Gölgenin mayını kendi kendine patlayınca mermi saçmaz, testeresi bıçak hasarı sayılır
  g.zone[0].t=.01;g.zone[0].x=g.p.x+300;let spr=0;for(let i=0;i<200;i++){g.boss.cd=1e9;g.boss.cl.cd=1e9;g.spawn=1e9;n.step(1/60);spr=Math.max(spr,g.F.length)}ok(spr===0,'gölgenin mayını parça saçmaz');
  fire('testere');g.p.hp=1;g.p.inv=0;Object.assign(g.F[0],{x:g.p.x,y:g.p.y});n.step(1/60);ok(g.over&&g.killer==='Rakibin bıçağı','gölgenin testeresi bıçak sayılır');n.S.rival={w:'civi',b:{},gen:0,hp:2400}}
 n.start('civi');g=quiet();g.b.girdap=3;g.vk=99;q=foe(g,'yuru',90);const near1=foe(g,'yuru',200);n.hit(q,2e6,'x',false);for(let i=0;i<70;i++)n.step(1/60);ok(g.dmg.girdap>0,'girdap sürüyü çekip ezer');
 n.start('civi');g=quiet();q=foe(g,'bolu',300);n.hit(q,2e6,'x',false);ok(g.E.filter(e=>e.k==='yavru').length===3,'bölünen üç yavruya ayrılır');
 n.start('dalga');g=quiet();g.cd=1e9;q=foe(g,'fitil',40);for(let i=0;i<70;i++)n.step(1/60);ok(q.dead&&g.p.hp<100,'fitilli yanında patlar');
 n.start('dalga');g=quiet();g.cd=1e9;q=foe(g,'sifa',220,{cd:0});const hr=foe(g,'yuru',240,{hp:10,max:100});n.step(1/60);ok(hr.hp>=29,'şifacı yanındakini iyileştirir');
 // Her arena ve her rakip silahı, bütün yeni yükseltmelerle baştan sona oynanır
 let bad='';for(const ar of Object.keys(n.ARENA))for(const w of WS){n.S.ar=ar;n.S.rival={w,b:{...all},gen:2,hp:2600};n.D=null;const t=play(N,WS[(WS.indexOf(w)+1)%5],true);
  if(!t.over||!isFinite(t.p.x)||!isFinite(t.p.hp)||t.ar!==ar)bad+=ar+'/'+w+' ';try{n.draw()}catch(e){bad+=e.message}}
 ok(!bad,'dört arena ve beş rakip silahı sonuna kadar oynanıyor '+bad);
 n.S.ar='sutun';n.D={w:'civi',b:{},gen:1,hp:2400,name:'Ali'};n.start('civi');ok(n.G.ar==='meydan','düello hep Meydan\'da');n.D=null;
 const EE=E.__t,left=[EE.WEP,EE.UP,EE.FOE,EE.ARENA].flatMap(o=>Object.values(o)).filter(v=>TRCH.test([v.n,v.d,v.r].join(' ')));ok(!left.length,'yeni içeriğin hepsi İngilizcede çevrili '+left.map(v=>v.n));
 // Ölüm, neyle geldiyse ona göre dağılır; parça sayısı sınırlı kalır
 n.start('testere');g=quiet();const how=(w,src,ex)=>{g.w=w;n.gore({k:'yuru',x:g.p.x+40,y:g.p.y,r:12,id:1,...ex},src);return g.last};
 ok([['testere','silah','kes'],['sacma','silah','sac'],['civi','silah','del'],['mayin','silah','pat'],['dalga','silah','ez'],['civi','iz','yan'],['civi','zehir','eri']].every(([w,q,h])=>how(w,q)===h)&&how('civi','silah',{fz:1})==='cam','her silahın kendi parçalanması var');
 ok(WS.every(w=>how(w,'ikiz')===how(w,'silah')),'ikizin öldürdüğü de silaha göre parçalanır');
 for(let i=0;i<200;i++)how('mayin','silah');ok(g.gibs.length<=64&&g.parts.length<=260,'kalabalıkta parça sayısı sınırlı');g.w='testere';for(let i=0;i<90;i++)n.step(1/60);n.draw();ok(g.gibs.length===0,'parçalar kısa sürede kaybolur');
 // Skor: A, B, tekrar A bağlantılarını yenmek 2 puandır, sayfa yenilense de
 {const mk=(b)=>'d-0'+b+'-1-1ul-416c69-abc123',win=(w,c)=>{const t=w.__t,d=t.dec(c);w.document.getElementById('code').value=c;w.document.getElementById('code').oninput();play(w,'testere',true);void d},P=open(null,'tr-TR'),c1=mk('110000000000'),c2=mk('220000000000');
  win(P,c1);win(P,c2);const kept=P.localStorage.getItem('dunkuben1');const Q=open(null,'tr-TR');Q.__t.S=JSON.parse(kept);win(Q,c1);ok(Q.__t.S.foes.abc123.me===2,'aynı meydan okuma araya başkası girse ve sayfa yenilense de bir kez sayılır')}
 // Kritik ses: kalabalıkta 22 yer doluyken bile hasar sesi çalar
 {const t=C.__t;C.__now=9999;t.start('civi');const f0=t.AUD.fx['acı']||0;C.__now+=1;for(const k of Object.keys({del:1,kes:1,sok:1,yan:1,boom:1,buz:1,kir:1,zehir:1,o_kes:1,o_sac:1,o_del:1,o_ez:1,o_pat:1,o_yan:1,o_eri:1,olum:1,xp:1,at:1,civi:1,sacma:1,dalga:1,girdap:1,cek:1}))t.sfx(k,0);
  const x0=t.AUD.fx.xp||0;t.sfx('xp',0);t.G.p.inv=0;t.hurt(5,'Yürüyen');const x1=t.AUD.fx.xp||0,f1=t.AUD.fx['acı']||0;ok(x1===x0&&f1===f0+1,'ses sınırı doluyken hasar sesi kaybolmaz')}
 // İpuçları ilk run'da sırayla çıkar, bir kez görünür
 {const P=open(null,'tr-TR'),t=P.__t;t.start('civi');const seen=new Set();for(let i=0;i<60*75;i++){t.G.p.hp=60;if(t.mode==='level'){t.take(t.G.offer[0]);continue}t.step(1/60);if(t.G.tip)seen.add(t.G.tip)}
  t.start('civi');let again=0;for(let i=0;i<300;i++){if(t.mode==='level'){t.take(t.G.offer[0]);continue}t.step(1/60);if(t.G.tip)again++}ok(seen.size===4&&!again,'ipuçları ilk run\'da çıkar, sonra tekrarlanmaz ('+seen.size+')')}
 // Hareket çubuğu: ayara dokunmayanda eskisiyle aynıdır; sabit çubuk ve hassasiyet yalnızca parmağın yolunu değiştirir, hızı değiştirmez
 {const ac=(o)=>open(null,'tr-TR',false,o),P=ac(),t=P.__t,D1=P.document,cv=D1.getElementById('c'),bas=(ad,x,y,id=1,w=P,c=cv)=>{const e=new w.Event(ad);Object.assign(e,{pointerId:id,clientX:x,clientY:y});c.dispatchEvent(e)},ekran=(g,y)=>{P.innerWidth=g;P.innerHeight=y;P.dispatchEvent(new P.Event('resize'))},yak=(a,b)=>Math.abs(a-b)<1e-9;
  ekran(390,844);t.start('civi');bas('pointerdown',200,600);let ex=200,ey=600,ay=t.inp.x===0&&t.inp.y===0;
  for(let i=1;i<=300;i++){const x=200+Math.sin(i*.31)*i*.6,y=600+Math.cos(i*.17)*i*.5;bas('pointermove',x,y); // eski sürümün hesabı
   const dx=x-ex,dy=y-ey,l=Math.hypot(dx,dy);if(l>55){ex+=dx*(1-55/l);ey+=dy*(1-55/l)}ay=ay&&t.inp.x===dx/45&&t.inp.y===dy/45&&t.joy.x===ex&&t.joy.y===ey}
  ok(ay&&t.yol()===45,'ayara dokunmayanda çubuk eskisiyle birebir aynı');
  bas('pointermove',0,0,2);ok(t.joy.x===ex&&t.joy.cx!==0,'ikinci parmak çubuğu oynatmaz');bas('pointerup',0,0,2);ok(t.joy,'ikinci parmağın kalkması çubuğu bırakmaz');bas('pointerup',0,0);ok(!t.joy&&t.inp.x===0&&t.inp.y===0,'parmak kalkınca durur');
  // Ayar: menüde ve duraklatmada aynı kayıt
  const kut=y=>D1.querySelector(y+' [data-cub]'),kay=y=>D1.querySelector(y+' [data-his]'),his=(y,v)=>{kay(y).value=v;kay(y).dispatchEvent(new P.Event('input'))};
  ok(!kut('#menu').checked&&!kut('#pAyar').checked&&kay('#menu').value==='5'&&kay('#pAyar').value==='5','ayarlar kapalı ve ortada başlar');
  const hiz=()=>{const p=t.G.p;t.G.obs=[];p.slow=p.gT=0;p.x=p.y=750;t.step(1/60);return Math.hypot(p.x-750,p.y-750)};let h0=0;
  for(const [v,q] of [[5,45],[9,22.5],[1,90]]){his('#pAyar',v);bas('pointerdown',200,400);bas('pointermove',200+q*.5,400);const yari=t.inp.x;bas('pointermove',200+q,400);const tam=t.inp.x,h=hiz();bas('pointermove',200+q*4,400);const cok=hiz();h0=h0||h;
   ok(t.yol()===q&&yari===.5&&tam===1&&h>2&&yak(h,h0)&&yak(cok,h0)&&yak(t.joy.cx-t.joy.x,q*11/9),'hassasiyet '+v+': tam hız '+q+' px ile gelir, en yüksek hız aynı');bas('pointerup',0,0)}
  ok(kay('#menu').value==='1'&&kay('#menu').parentNode.querySelector('b').textContent==='1','duraklatmadaki kaydırıcı menüdekini de değiştirir');his('#menu',5);
  // Sabit çubuk
  kut('#menu').click();ok(t.S.cubuk===true&&kut('#pAyar').checked,'sabit çubuk iki yerde birden açılır');
  let y=t.sabit();ok(y.x===195&&y.y===694&&y.y+t.yol()+3<844-70,'dik ekranda alt ortada, alt kenardan uzakta');
  bas('pointerdown',y.x+45,y.y);ok(t.inp.x===1&&t.inp.y===0&&t.joy.x===y.x,'sabit çubuğun yanına basmak o yöne yürütür');
  bas('pointermove',y.x-180,y.y);ok(t.joy.x===y.x&&t.joy.y===y.y&&t.inp.x===-4&&yak(hiz(),h0),'sabit çubuk parmağın peşinden gitmez, hız artmaz');bas('pointerup',0,0);ok(!t.joy&&t.inp.x===0,'sabit çubukta parmak kalkınca durur');
  bas('pointerdown',y.x,200);ok(!t.joy&&t.inp.y===0,'uzağa basmak yürütmez');bas('pointerdown',y.x,y.y-45,2);ok(t.inp.y===-1,'uzaktaki parmak çubuğu tutmaya engel olmaz');
  ekran(844,390);y=t.sabit();bas('pointermove',y.x,y.y+45,2);ok(y.x===125&&y.y===284&&t.inp.x===0&&t.inp.y===1&&t.joy.x===y.x,'ekran yatınca çubuk sol alta geçer, tutan parmak yeni yere göre okunur');bas('pointerup',0,0,2);
  const k=D1.documentElement.style;k.setProperty('--ky','40px');k.setProperty('--ka','20px');ok(t.sabit().x===165&&t.sabit().y===264,'kameranın kapattığı kenardan kaçar');k.removeProperty('--ky');k.removeProperty('--ka');
  let tasma='';for(const [g,b] of [[320,568],[360,640],[390,844],[559,900],[568,320],[640,360],[844,390],[712,768],[1280,800]])for(const v of [1,5,9]){ekran(g,b);his('#menu',v);const s=t.sabit(),r=t.yol()+3;if(s.x-r<8||s.x+r>g-8||s.y+r>b-8||s.y-r<120)tasma+=` ${g}x${b}/${v}`}
  ok(!tasma,'sabit çubuk her ekran boyunda kenardan ve üstteki düğmelerden uzak'+tasma);his('#menu',7);ekran(390,844);
  bas('pointerdown',195,694);t.draw();kut('#pAyar').click();ok(!t.joy&&t.inp.x===0,'ayar değişince basılı çubuk bırakılır');kut('#pAyar').click();
  const Q=ac({eski:P}),q=Q.__t;ok(q.S.cubuk===true&&q.S.his===7&&Q.document.querySelector('#pAyar [data-cub]').checked&&Q.document.querySelector('#menu [data-his]').value==='7','iki ayar da hatırlanır');
  let hal=[];for(const b of ['x',null,0,99,NaN,'3']){t.S.his=b;hal.push(t.yol())}ok(hal.slice(0,5).every(v=>v===45)&&hal[5]===45*2**.5,'bozuk kayıt orta hassasiyet sayılır');
  D1.getElementById('langB').click();ok(!TRCH.test(['#menu','#pAyar'].map(y=>kut(y).parentNode.textContent+kay(y).parentNode.textContent+kay(y).parentNode.nextElementSibling.textContent).join())&&/movement stick/.test(kut('#menu').parentNode.textContent),'ayarların İngilizcesi var');
  ok(!P.errors.length&&!Q.errors.length,'çubuk ayarlarında sayfa hatası yok '+P.errors.join(';'))}
 // Sabit çubuk ilk dokunuştan önce de çizilir, kapalıyken çizilmez
 {let say=0;const X=open(null,'tr-TR',false,{kayit:(k,v)=>{if(k==='fillStyle'&&v==='#08232938')say++}}),x=X.__t;x.start('civi');x.draw();const kapali=say;x.S.cubuk=true;x.draw();ok(!kapali&&say===1,'sabit çubuk dokunmadan da görünür, kapalıyken görünmez')}
 // Güç seçimi ve duraklatma pencereleri: duraklatmadan ayarlara girilir, ana menü ikinci dokunuşta run'ı bitirir
 {const P=open(null,'tr-TR'),t=P.__t,D1=P.document,el=i=>D1.getElementById(i),ses=k=>el('pAyar').querySelector('[data-es='+k+']'),esc=()=>P.dispatchEvent(new P.KeyboardEvent('keydown',{code:'Escape',key:'Escape'}));
  ok(['level','pause'].every(i=>el(i).classList.contains('pen')),'güç seçimi ve duraklatma pencere olarak açılır');
  t.start('civi');const G=t.G;G.t=60;el('pauseB').click();ok(!el('pause').hidden&&!el('pAna').hidden&&el('pAyar').hidden&&txt(P,'pMenu')==='Ana menüye dön','duraklatınca önce tuşlar görünür');
  el('pAyB').click();ok(t.mode==='pause'&&el('pAna').hidden&&!el('pAyar').hidden&&['muteB','musB','fxB'].every(k=>ses(k).textContent&&ses(k).textContent===txt(P,k)),'Ayarlar duraklatmanın içinde açılır, tuşları menüdekilerle aynı');
  ses('muteB').click();ses('musB').click();ok(t.S.mute===true&&t.S.mus===false&&ses('muteB').textContent==='Sesi aç'&&ses('musB').textContent==='Müziği aç','duraklatmada ses ve müzik kapanır, yazıları değişir');ses('muteB').click();ses('musB').click();
  el('pGeri').click();ok(t.mode==='pause'&&!el('pAna').hidden&&el('pAyar').hidden&&t.G===G&&!G.over,'geri tuşu duraklatmaya döner, run durur');
  el('pAyB').click();esc();ok(t.mode==='pause'&&!el('pAna').hidden,'Escape önce ayarları kapatır');esc();ok(t.mode==='play','sonra oyunu sürdürür');
  el('pauseB').click();el('pAyB').click();await geriGit(P);ok(t.mode==='pause'&&!el('pAna').hidden&&!!P.history.state?.ek,'telefonun geri düğmesi ayarları kapatır, run durur');
  const n=t.S.hist.length;el('pMenu').click();ok(t.mode==='pause'&&/Emin misin/.test(txt(P,'pMenu')),'ana menü önce sorar');el('pMenu').click();ok(t.mode==='pause'&&!G.over,'çift dokunuş run\'ı bitirmez');
  el('quit').click();el('quit').click();ok(t.mode==='pause'&&!G.over&&txt(P,'pMenu')==='Ana menüye dön'&&/Emin misin/.test(txt(P,'quit')),'bırakma tuşu da sorar, soru tek tuşta durur');
  el('resume').click();el('pauseB').click();ok(txt(P,'pMenu')==='Ana menüye dön'&&txt(P,'quit')==="Run'ı bırak",'vazgeçip yeniden duraklatınca soru sıfırlanır');
  el('pMenu').click();await wait(400);el('pMenu').click();await wait(400);ok(t.mode==='menu'&&!el('menu').hidden&&!D1.querySelector('.ana').hidden&&el('end').hidden&&el('pause').hidden&&G.over,'ikinci dokunuş ana ekrana götürür, bitiş ekranı üstüne açılmaz');
  ok(t.S.hist.length===n+1&&t.S.hist[0].k==='bırakıldı'&&!P.history.state?.ek,'bırakılan run geçmişe yazılır, geri düğmesi oyuna dönmez');
  const E=open(null,'en-US');E.__t.start('civi');E.document.getElementById('pauseB').click();E.document.getElementById('pMenu').click();E.document.getElementById('pAyB').click();E.document.getElementById('pGeri').click();E.document.getElementById('pMenu').click();ok(!TRCH.test(txt(E,'pause'))&&/Sure\?/.test(txt(E,'pMenu')),'pencereler İngilizcede çevrili');
  // Bitiş ekranında da aynı adlı tuş var ve ana ekrana götürür: tek dokunuş yeter, run zaten bitti
  t.start('civi');t.G.p.inv=0;t.G.t=30;t.hurt(1e6,'Yürüyen');await wait(1300);ok(t.mode==='end'&&!el('end').hidden&&txt(P,'eMenu')==='Ana menüye dön','bitiş ekranında ana menüye dönme tuşu var');
  const m=t.S.hist.length;el('eMenu').click();await wait(60);ok(t.mode==='menu'&&el('end').hidden&&!el('menu').hidden&&!D1.querySelector('.ana').hidden&&el('ekB').hidden&&t.S.hist.length===m&&!P.history.state?.ek,'bitişten ana ekrana döner, geri düğmesi oyuna dönmez');
  E.document.getElementById('resume').click();E.__t.G.p.inv=0;E.__t.hurt(1e6,'Yürüyen');await wait(1300);ok(txt(E,'eMenu')==='Back to main menu'&&E.document.getElementById('eMenu').click()===undefined&&E.__t.mode==='menu','bitişteki tuş İngilizcede çevrili');
  ok(!P.errors.length,'sayfa hatası yok '+P.errors.join(';'))}
 // Altı yuva ve alınmayan güçler
 for(const dil of['tr-TR','en-US']){const P=open(null,dil),t=P.__t,en=dil==='en-US',D2=P.document,el=i=>D2.getElementById(i),G0=()=>{t.start('civi');const G=t.G;G.rv={...G.rv,b:{}};return G},ac=G=>{G.xp=G.need;for(let i=0;i<5&&t.mode!=='level';i++){G.p.hp=G.p.max;t.step(1/60)}},
   yuva=()=>[...el('yuva').querySelectorAll('li')],bos=()=>yuva().filter(q=>/bos/.test(q.className)).length,liste=()=>[...el('kalanG').querySelectorAll('li')],sat=k=>liste().find(q=>q.dataset.k===k);
  let G=G0();ac(G);ok(yuva().length===6&&bos()===6&&!el('own').hidden,dil+': ilk seviyede altı yuva da boş, ilk ipucu durur');
  ok(liste().length===t.UK.length,'almadığın bütün güçler listede');
  ok(['ayna','suru'].every(k=>/kapali/.test(sat(k).className)&&new RegExp(en?'generation '+t.ACIL[k]+'|'+t.ACIL[k]:t.ACIL[k]+'\\. nesilde açılır').test(sat(k).textContent))&&liste().filter(q=>/kapali/.test(q.className)).length===2,'açılmamış güçler kilitli ve kaçıncı nesilde açılacağı yazılı: '+sat('ayna').textContent);
  ok(/sart/.test(sat('salgin').className)&&sat('salgin').textContent.includes(t.UP.zehir.n),'Salgın önce Zehir ister: '+sat('salgin').textContent);
  ok(/kapali/.test(liste().at(-1).className),'kilitliler sonda');
  t.take(G.offer[0]);G.b={zehir:2,buz:1};G.yasak=['iz'];G.rv.b={ayna:1};ac(G);
  ok(yuva().length===6&&bos()===4&&yuva()[0].textContent.replace(/\s+/g,' ')===t.UP.zehir.n+' 2','alınan güç yuvada düzeyiyle: '+yuva()[0].textContent);
  ok(el('yuva').getAttribute('aria-label')===(en?'Your power slots: 2 filled, 4 empty':'Güç yuvaların: 2 dolu, 4 boş'),'ekran okuyucu sayıyı söyler');
  ok(!sat('zehir')&&!sat('buz')&&!/sart/.test(sat('salgin').className),'alınan listeden çıkar, ön şartı tamam olan açılır');
  ok(/yasakli/.test(sat('iz').className)&&!/kapali/.test(sat('ayna').className),'yasaklanan ayrı görünür; rakibinde olan kilitli değildir, sana da çıkabilir');
  ok(Object.values(t.BIR).every(b=>!el('kalanG').textContent.includes(b.n)&&!el('yuva').textContent.includes(b.n)),'birleşimlerin adı geçmez');
  t.take(G.offer[0]);G.b=Object.fromEntries(['zehir','buz','zincir','cok','kumar','hirs'].map(k=>[k,1]));G.yasak=[];ac(G);
  ok(!bos()&&yuva().length===6&&(en?/slots are full/:/Yuvaların dolu/).test(el('kalanG').textContent)&&G.offer.every(k=>G.b[k]),'altısı dolunca boş yuva kalmaz, liste artık çıkmayacaklarını söyler');
  ok(!P.errors.length,'sayfa hatası yok '+P.errors.join(';'))}
 // Yasakla: run başına bir hak, iki adımlı; yasaklanan güç o run'da bir daha çıkmaz
 {const P=open(null,'tr-TR'),t=P.__t,el=i=>P.document.getElementById(i),kart=()=>[...el('picks').querySelectorAll('button')],ac=()=>{t.G.xp=t.G.need;for(let i=0;i<5&&t.mode!=='level';i++){t.G.p.hp=t.G.p.max;t.step(1/60)}};
  t.start('civi');t.G.rv={...t.G.rv,b:{}};ok(t.G.rer===4&&t.G.yas===1,'run 4 yeniden çekme ve 1 yasakla hakkıyla başlar');
  ac();ok(!el('yasB').hidden&&txt(P,'yasB')==='Yasakla (1)'&&txt(P,'reroll')==='Yeniden çek (4)','iki hak da seviye ekranında yazar');
  el('yasB').click();ok(!t.G.yasA,'ekran açılır açılmaz gelen dokunuş sayılmaz');await wait(300);
  el('yasB').click();ok(t.G.yasA&&t.G.yas===1&&/^Yasakla:/.test(txt(P,'lvT'))&&el('reroll').hidden&&txt(P,'yasB')==='Vazgeç'&&el('picks').className.includes('yasak'),'ilk basış yalnızca sorar, hak harcanmaz');
  const k0=t.G.offer[0];kart()[0].click();ok(t.mode==='level'&&!t.G.yasak.length,'çift dokunuş güç yasaklamaz');
  await wait(300);el('yasB').click();ok(!t.G.yasA&&t.G.yas===1&&/^Seviye/.test(txt(P,'lvT'))&&!el('reroll').hidden&&t.G.offer[0]===k0,'vazgeçince aynı teklif ve hak durur');
  await wait(300);kart()[1].click();ok(t.mode==='play'&&!t.G.yasak.length,'vazgeçtikten sonra dokunuş gücü alır');
  ac();await wait(300);el('yasB').click();await wait(300);const x=t.G.offer[2],once=JSON.stringify(t.G.b);kart()[2].click();
  ok(t.mode==='level'&&!t.G.yasA&&t.G.yas===0&&t.G.yasak[0]===x&&JSON.stringify(t.G.b)===once&&el('yasB').hidden&&t.G.rer===4&&kart().length===3&&!t.G.offer.includes(x),'yasaklanan güç gider, yerine yeni teklif gelir, yeniden çekme harcanmaz');
  let cik=0;for(let i=0;i<1500;i++)cik+=t.offer().includes(x);ok(!cik,'yasaklanan güç bir daha çıkmaz');
  t.G.yasak=['zehir'];t.G.b={};for(let i=0;i<800;i++)cik+=t.offer().some(k=>k==='zehir'||k==='salgin');ok(!cik,'yasaklanan gücün üstüne kurulan güç de çıkmaz');
  t.G.yasak=['cok'];t.G.b={cok:2,buz:3,zehir:3,hirs:3,ikiz:3,iz:3};ok(!t.offer().length,'elindeki yasaklanınca büyütülemez, havuz boşalabilir');t.G.xp=t.G.need;t.take(t.G.offer[0]);t.G.b={cok:2,buz:3,zehir:3,hirs:3,ikiz:3,iz:3};t.G.yas=1;t.G.yasak=['cok'];ac();
  ok(t.mode==='play'&&el('level').hidden&&t.G.yas===1&&t.G.rer===4,'havuz boşalınca pencere açılmaz, haklar durur');
  t.start('civi');t.G.rv={...t.G.rv,b:Object.fromEntries(['zincir','zehir','patlama','cok','kalkan','buz','cam','ikiz','sekme','hirs','kumar'].map(k=>[k,2]))};t.G.yasak=['iz'];let hep=0;for(let i=0;i<1500;i++)hep+=t.offer().every(k=>t.G.rv.b[k]);ok(!hep,'yasak varken de üçü birden kırmızı çıkmaz');
  t.start('civi');ok(t.G.yas===1&&!t.G.yasak.length,'yeni run hakkı ve gücü geri verir');
  t.D=t.dec('d-1200000000000-3-1ul-41796c61-abc123');t.start('civi');ok(t.G.duel&&t.G.yas===1&&t.G.rer===4,'düelloda da aynı haklar var');t.D=null;
  const E=open(null,'en-US');E.__t.start('civi');E.__t.G.xp=E.__t.G.need;E.__t.step(1/60);await wait(300);const d0=txt(E,'level');E.document.getElementById('yasB').click();ok(/Banish \(1\)/.test(d0)&&/Banish:[\s\S]*Cancel/.test(txt(E,'level'))&&!TRCH.test(txt(E,'level')),'yasakla İngilizcede çevrili');
  ok(!P.errors.length&&!E.errors.length,'yasaklarken sayfa hatası yok '+P.errors.join(';'))}
 // Alınacak güç kalmayınca: pencere açılmaz, eksik can dolar, can doluysa hiçbir şey olmaz, hak yanmaz (#79)
 for(const oto of [false,true]){const P=open(null,'tr-TR'),t=P.__t,el=i=>P.document.getElementById(i),ek=oto?' (otomatik seçim)':'',dolu=()=>({cok:3,buz:3,zehir:3,hirs:3,ikiz:3,iz:3});
  const kur=(hp,b=dolu())=>{t.S.oto=oto;t.start('civi');const G=t.G;G.rv={...G.rv,b:{}};G.b=b;G.E=[];G.spawn=1e9;G.p.hp=hp;G.xp=G.need;return G},adim=()=>{t.step(1/60);t.draw()};
  let G=kur(100),L0=G.L,zar=P.Math.random,z=0;ok(G.p.max===100,'azami can 100'+ek);P.Math.random=()=>{z++;return zar()};t.offer();P.Math.random=zar;ok(z===0,'boş havuz zar atmaz'+ek);
  adim();ok(G.L===L0+1&&t.mode==='play'&&el('level').hidden&&G.p.hp===100&&!/Nefes al/.test(txt(P,'chips'))&&!G.ist.can.nefes,'can doluyken seviye sessizce geçer'+ek);
  ok(G.rer===4&&G.yas===1,'yeniden çekme ve yasakla hakkı yanmaz'+ek);
  G=kur(50);adim();ok(t.mode==='play'&&el('level').hidden&&G.p.hp===80&&/Nefes al/.test(txt(P,'chips'))&&G.ist.can.nefes===30,'can eksikse 30 can kendiliğinden dolar, yazısı çıkar'+ek);
  ok(!G.tq?.includes('oto')&&G.tk!=='oto','kendiliğinden dolan can "güçlerin kendiliğinden seçiliyor" ipucunu açmaz'+ek);
  G.p.hp=90;G.xp=G.need;adim();ok(G.p.hp===100&&G.rer===4,'can azamiyi aşmaz'+ek);
  for(let i=0;i<60*3;i++){G.xp=0;G.p.hp=100;adim()}ok(!/Nefes al/.test(txt(P,'chips')),'yazı kaybolur'+ek);
  G=kur(50,{...dolu(),iz:2});adim();if(oto)ok(G.b.iz===3&&G.p.hp===50&&t.mode==='play','son düzey yine kendiliğinden alınır');else{ok(t.mode==='level'&&!el('level').hidden&&[...el('picks').querySelectorAll('button')].map(b=>b.dataset.k)+''==='iz','tek güç kalınca pencere yine açılır');
   await wait(300);el('yasB').click();await wait(300);el('picks').querySelector('button').click();ok(t.mode==='play'&&el('level').hidden&&G.yas===0&&G.b.iz===2&&G.p.hp===80,'son güç yasaklanınca pencere kapanır, can dolar')}
  ok(!P.errors.length,'sayfa hatası yok '+P.errors.join(';'))}
 // İpucu İstatistik düğmesini örtmez (#81). jsdom yerleşim hesaplamaz: yeri belirleyen kurallar ve sıra denetlenir
 {const D=open(null,'tr-TR').document,al=(r,ad)=>{const m=html.match(r);ok(m,ad+' kuralı var');return m?+m[1]:NaN},tip=D.getElementById('tip'),ist=D.getElementById('ist');
  const boy=al(/\nbutton\{[^}]*min-height:(\d+)px/,'düğme boyu'),ust=al(/#ist\{[^}]*margin-top:(\d+)px/,'panel payı'),dar=al(/@media \(max-width:559px\)\{#tip\{top:auto;margin-top:(\d+)px/,'dar ekran ipucu'),pay=al(/#tip\{position:absolute;[^}]*max-width:min\(420px,100% - (\d+)px - 2\*var\(--ky\)\)/,'geniş ekran ipucu');
  ok(tip.nextElementSibling===ist&&ist.previousElementSibling===tip&&tip.previousElementSibling.id==='bossbar','ipucu akışta can çubuğundan sonra, düğmeden hemen önce durur');
  ok(!/min-height|line-height/.test(html.match(/#hud #istB\{[^}]*\}/)[0])&&dar>=ust+boy+4,'dar ekranda (360, 390) ipucu düğmenin altında başlar: '+dar+' / '+(ust+boy));
  ok(pay/2>=125,'geniş ekranda düğmenin yanında yer kalır')}
 // Fırtına: yıldırım arada bir oyuncuya, ötekiler yakınına düşer
 {const t=open(null,'tr-TR').__t;t.S.ar='firtina';let vur=0,cak=0,yakin=0,ara=[];
  for(let n=0;n<8;n++){t.start('civi');const G=t.G;G.ar='firtina';G.obs=[];G.visDone=true;G.magN=99;G.spawn=1e9;let son=0;const gor=new Set();if(n%2){G.p.x=30;G.p.y=700}
   for(let i=0;i<60*60;i++){G.spawn=1e9;G.min=9;G.xp=0;const h=G.p.hp;t.step(1/60);for(const z of G.sky)if(!gor.has(z)){gor.add(z);cak++;if(Math.hypot(z.x-G.p.x,z.y-G.p.y)<=350)yakin++}if(G.p.hp<h){vur++;ara.push(G.t-son);son=G.t}G.p.hp=G.p.max}}
  ok(vur>=8*7&&vur<=8*10,'duran oyuncuya yıldırım düşer ama her seferinde değil ('+(vur/8).toFixed(1)+' / dakika)');ok(Math.min(...ara)>4.8,'iki yıldırım arasında duracak süre var (en az '+Math.min(...ara).toFixed(1)+' sn)');ok(cak>=8*50&&yakin===cak,'ötekiler yakınına düşmeyi sürdürür')}
 // Yoklama ve ikinci dakika
 {const P=open(null,'tr-TR'),t=P.__t,kur=vis=>{t.S.rival={w:'civi',b:{zehir:3},hp:3000,gen:7};t.start('civi');const G=t.G;G.spawn=1e9;G.magN=99;G.min=9;if(vis){G.t=t.VIS.at;t.step(1/60)}else G.visDone=true;G.p.po=4;G.p.hp=100;for(let i=0;i<60;i++){G.spawn=1e9;G.F=[];if(G.vis)G.vis.cd=9;t.step(1/60)}return G},a=100-kur(false).p.hp,G=kur(true),b=100-G.p.hp;
  ok(Math.abs(a-t.ZEH)<.1&&Math.abs(b/a-t.VIS.dmg)<.03,'yoklamada rakibin zehri de vuruşu gibi hafifler ('+a.toFixed(1)+' yerine '+b.toFixed(1)+')');
  G.p.po=4;G.vis.left=.001;t.step(1/60);ok(!G.vis&&!(G.p.po>0),'yoklama bitince zehri de gider');
  const pay=dk=>{t.start('civi');const G=t.G;G.magN=99;G.visDone=true;let n=0,tk=0;for(let i=0;i<4000;i++){G.t=dk*60;G.min=9;G.spawn=0;G.E=[];G.p.hp=G.p.max;G.xp=0;t.step(1/60);for(const e of G.E){n++;tk+=e.k==='tukur'}}return tk/n},p1=pay(1.5),p2=pay(2.5);
  ok(Math.abs(p1-t.TUK.pay)<.025&&t.TUK.pay<.12&&p2>.12,'Tükürücü 2. dakikada az, sonra her zamanki kadar gelir ('+p1.toFixed(2)+', '+p2.toFixed(2)+')')}
 // Otomatik seçim: seviye ve duraklatma ekranındaki kutucuk yalnız o run için geçerlidir (G.kendi), menüdeki Ayarlar kutucuğu kalıcıdır (S.oto)
 {const P=open(null,'tr-TR'),t=P.__t,D1=P.document,el=i=>D1.getElementById(i),kutu=i=>el(i).querySelector('[data-auto]'),bas=c=>c.click();
  const seviye=()=>{const L0=t.G.L;t.G.xp=t.G.need;for(let i=0;i<5&&t.G.L===L0;i++){t.G.p.hp=t.G.p.max;t.step(1/60)}},say=()=>Object.values(t.G.b).reduce((a,b)=>a+b,0);
  t.start('civi');ok(!t.S.oto&&!t.G.kendi&&D1.querySelectorAll('[data-auto]').length===3,'otomatik seçim kapalı başlar, seviye, duraklatma ve ayarlarda kutucuğu var');
  let hep=true;for(let i=0;i<3;i++){seviye();hep=hep&&t.mode==='level'&&!el('level').hidden&&!kutu('level').checked;t.take(t.G.offer[0])}ok(hep,'kapalıyken her seviyede ekran ve boş kutucuk çıkar');
  seviye();bas(kutu('level'));ok(t.mode==='level'&&!t.G.kendi&&!kutu('level').checked,'ekran açılır açılmaz gelen dokunuş kutucuğu işaretlemez');
  await wait(300);const n0=say(),en=t.best(t.G.offer);bas(kutu('level'));
  ok(t.mode==='play'&&el('level').hidden&&say()===n0+1&&t.G.b[en]&&t.G.kendi===true,'işaretleyince bu seviyenin en iyisi hemen alınır, oyun sürer');
  t.draw();ok(new RegExp(t.UP[en].n+' '+t.G.b[en]+' alındı').test(txt(P,'chips')),'alınan güç ekranda yazar');
  const n1=say(),r0=t.G.rer;let sor=false;for(let i=0;i<4;i++){seviye();sor=sor||t.mode!=='play'||!el('level').hidden}ok(!sor&&say()===n1+4&&t.G.rer===r0,'açıkken sormadan alır, yeniden çekme hakkını harcamaz');
  for(let i=0;i<60*12;i++){t.G.p.hp=t.G.p.max;t.G.xp=0;t.step(1/60);t.G.oto=t.G.oto||/Kapatmak için oyunu duraklat/.test(t.G.tip||'')}t.draw();ok(t.G.oto&&!/alındı/.test(txt(P,'chips')),'nereden kapatılacağı bir kez söylenir, alınan gücün yazısı kaybolur');
  seviye();const g1=t.G.gotL[0];seviye();ok(t.G.gotL.length===2&&txt(P,'chips').includes(g1+', '+t.G.gotL[1]+' alındı'),'art arda iki seviyede iki güç de yazar');
  {const O=open(null,'tr-TR'),o=O.__t;o.start('civi');o.setAuto(true);o.G.xp=o.G.need;o.step(1/60);o.G.vis={dead:true,left:9,hp:1,max:1,x:0,y:0,r:1};let i=0,once=0,oto=0;const sira=[];
   for(;i<60*20;i++){o.G.p.hp=o.G.p.max;o.G.xp=0;o.step(1/60);if(o.G.tip&&sira.at(-1)!==o.G.tip)sira.push(o.G.tip)}once=sira.findIndex(x=>/senin rakibin/.test(x));oto=sira.findIndex(x=>/Kapatmak için/.test(x));ok(once>=0&&oto>once,'rakip gelince kapatma ipucu silinmez, sonra çıkar')}
  {const kapat=/Kapatmak için/;const ac=()=>{const o=open(null,'tr-TR').__t;o.start('civi');o.S.tips={yuru:1,damla:1,can:1,halka:1};o.setAuto(true);o.G.xp=o.G.need;const yuru=n=>{const l=[];for(let i=0;i<60*n;i++){o.G.p.hp=o.G.p.max;o.step(1/60);o.G.xp=0;if(o.G.tip&&l.at(-1)!==o.G.tip)l.push(o.G.tip)}return l};return{o,yuru}};
   const a=ac();a.yuru(.5);const gorundu=kapat.test(a.o.G.tip);a.o.G.vis={dead:true,left:9,hp:1,max:1,x:0,y:0,r:1};const l=a.yuru(15);ok(gorundu&&/senin rakibin/.test(l[0]+l[1])&&kapat.test(l.at(-1))&&l.filter(x=>kapat.test(x)).length<=2,'ekrandaki kapatma ipucu yarıda kesilirse sonra bir kez daha çıkar');
   const b=ac();b.yuru(.5);b.o.setAuto(false);b.o.step(1/60);ok(!kapat.test(b.o.G.tip)&&!b.yuru(10).some(x=>kapat.test(x)),'otomatik seçim kapatılınca kapatma ipucu kalkar')}
  el('pauseB').click();ok(t.mode==='pause'&&kutu('pause').checked,'duraklatma ekranında işaretli görünür');bas(kutu('pause'));ok(!t.G.kendi&&t.mode==='pause','duraklatma ekranından kapanır');
  kutu('pause').dispatchEvent(new P.KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));ok(t.mode==='play','odak kutucuktayken Escape çalışır');
  // Yeni run hep menüdeki tercihle başlar: "Aynı silahla tekrar" ve duraklatmada işaretlenen de buna uyar
  {const bitir=()=>{t.G.sh=false;t.G.p.hp=1;t.G.p.inv=0;t.hurt(9999,'Yürüyen');t.step(1/60)},sorar=()=>{seviye();const e=t.mode==='level'&&!el('level').hidden&&!kutu('level').checked;if(t.mode==='level')t.take(t.G.offer[0]);return e};
   el('pauseB').click();bas(kutu('pause'));el('resume').click();ok(t.G.kendi&&!kutu('menu').checked,'duraklatmada işaretlenince bu run sormaz');bitir();ok(t.mode!=='play','run bitti');await wait(400);ok(!JSON.parse(P.localStorage.getItem('dunkuben1')).oto&&!t.S.oto&&!kutu('menu').checked,'run içinde işaretlenen kalıcı tercihe yazılmaz');
   el('again').click();ok(t.mode==='play'&&!t.G.kendi&&sorar(),'"Aynı silahla tekrar" yeni run sayılır: kutucuk boş, seviye ekranı çıkar');
   bas(kutu('menu'));ok(!t.G.kendi&&t.S.oto===true&&JSON.parse(P.localStorage.getItem('dunkuben1')).oto===true,'menüdeki kutucuk kalıcı tercihi saklar');
   t.start('civi');ok(t.G.kendi&&kutu('menu').checked,'menüde işaretliyse her run kendiliğinden seçerek başlar');const L=say();seviye();ok(t.mode==='play'&&say()===L+1,'menüdeki tercihle seviye ekranı çıkmaz');
   el('pauseB').click();ok(kutu('pause').checked,'menüden gelen tercih duraklatmada görünür');bas(kutu('pause'));el('resume').click();ok(!t.G.kendi&&t.S.oto===true&&sorar(),'run içinde kapatılınca yalnız bu run sorar, menüdeki tercih durur');
   t.start('civi');ok(t.G.kendi,'sonraki run yine menüdeki tercihle başlar');
   const Q=open(null,'en-US',false,{eski:P});ok(Q.__t.S.oto===true&&Q.document.querySelector('#menu [data-auto]').checked&&/this run/.test(txt(Q,'level'))&&/this run/.test(txt(Q,'pause'))&&/in any run/.test(txt(Q,'menu')),'menüdeki tercih sayfa yenilenince hatırlanır, kutucukların İngilizcesi farkı söyler');
   ok(/Bu run'da/.test(txt(P,'level'))&&/Bu run'da/.test(txt(P,'pause'))&&/Hiçbir run'da/.test(txt(P,'menu')),'kutucukların yazısı farkı söyler');
   bas(kutu('menu'));ok(!t.S.oto&&(t.start('civi'),!t.G.kendi),'menüden kapatılınca yeni run yine sorar');
   const E=open(null,'tr-TR');E.localStorage.setItem('dunkuben1',JSON.stringify({...E.__t.S,auto:true}));const F=open(null,'tr-TR',false,{eski:E});F.__t.start('civi');ok(!F.__t.G.kendi&&!F.__t.S.oto&&!('auto' in F.__t.S)&&!F.document.querySelector('#menu [data-auto]').checked,'eski sürümden kalan açık tercih yeni sürüme geçmez')}
  seviye();ok(t.mode==='level'&&!el('level').hidden&&!kutu('level').checked,'kapatınca seçim ekranı geri gelir');t.take(t.G.offer[0]);
  // Seçim kuralı
  t.start('civi');t.G.rv={...t.G.rv,b:{}};ok(t.best(['sabit','cok','hirs'])==='cok'&&t.best(['can'])==='can','silaha uyan güç öne geçer, tek seçenek alınır');
  t.G.b={buz:1};ok(t.best(['cam','buz'])==='buz','elindekini büyütür');t.G.b={};t.G.rv.b={zincir:3};ok(t.best(['zincir','zehir'])==='zehir','rakipte olan yeni güç alınmaz');
  ok(t.UK.every(k=>t.AUTO.all.includes(k))&&t.AUTO.all.length===t.UK.length&&t.WK.every(w=>t.AUTO.wep[w]&&t.AUTO.wep[w].every(k=>t.UP[k])),'otomatik seçim her silahı ve yükseltmeyi tanıyor');
  // Seçim zar atmaz: teklif aynı kalır
  {const zar=P.Math.random;let k=0;P.Math.random=()=>{k++;return zar()};t.best(['zincir','zehir','cam']);P.Math.random=zar;ok(k===0,'otomatik seçim zar atmaz')}
  // Bütün güçler dolunca da takılmaz
  t.start('dalga');t.setAuto(true);let dur=false;for(let i=0;i<30;i++){seviye();dur=dur||t.mode!=='play'}ok(!dur&&Object.keys(t.G.b).length<=6&&P.errors.length===0,'bütün güçler dolunca da oyun durmaz '+P.errors.join(';'))}
 // Seviye ekranı: üç seçenek birden "Rakibinde de var" uyarısı taşımaz. Güç zaten sendeyse uyarı çıkmaz, çünkü ceza güç başına bir kez işler
 {const P=open(null,'tr-TR'),t=P.__t,el=i=>P.document.getElementById(i),kart=()=>[...el('picks').querySelectorAll('button')],kir=b=>!!b.querySelector('.tag');
  // sen: elindeki güçler, rv: rakibinkiler. n kez "Yeniden çek" ile teklif alır, ekrandaki kartları sayar
  const dene=(sen,rv,n)=>{const kur=(a,v)=>Object.fromEntries(a.map(k=>[k,v]));t.start('civi');t.G.rv={...t.G.rv,b:kur(rv,2)};t.G.b=kur(sen,1);const r={hepsi:0,yanlis:0,ikisi:0,uc:0,elde:0};
   for(let i=0;i<n;i++){t.G.rer=1;el('reroll').click();const b=kart(),k=b.map(x=>x.dataset.k);if(b.every(kir))r.hepsi++;if(b.filter(kir).length===2)r.ikisi++;if(b.some((x,j)=>kir(x)!==(rv.includes(k[j])&&!sen.includes(k[j]))))r.yanlis++;if(new Set(k).size===3)r.uc++;if(k.some(x=>sen.includes(x)))r.elde++}return r};
  const rv=['zincir','diken','cam','zehir','kalkan','patlama'],a=dene(['hirs','sekme','buz','cok','ikiz'],rv,600),b=dene([],['zehir','buz','zincir','patlama','cok','sekme','cam','vampir','sabit','iz','kalkan','ikiz','kumar','hirs'],300);
  ok(!a.hepsi&&!b.hepsi&&a.uc===600&&b.uc===300,'üç seçenek birden kırmızı çıkmaz, üçü de farklıdır');
  ok(a.ikisi>0&&b.ikisi>200&&!a.yanlis&&!b.yanlis,'rakipte olan yeni güçler yine çıkar ve kırmızı uyarılıdır');
  const c=dene(rv,rv,50);ok(!c.hepsi&&!c.yanlis&&c.elde===50,'elindekini büyütürken kırmızı uyarı çıkmaz');
  // Uyarının dediği doğru mu: rakibe giden hasar gücü ilk alışta düşer, büyütünce düşmez
  t.start('dalga');t.G.rv={...t.G.rv,w:'civi',b:{diken:1}};const vur=()=>{const e={x:0,y:0,r:10,hp:1e6,max:1e6,boss:true};t.hit(e,100,'silah',false);return 1e6-e.hp};
  t.G.b={};const h0=vur();t.G.b={diken:1};const h1=vur();t.G.b={diken:3};const h3=vur();ok(h1<h0&&h3===h1,'rakipte olan güç hasarı bir kez düşürür, büyütmek yeniden düşürmez ('+[h0,h1,h3].map(x=>x.toFixed(1))+')')}
 // Destek: zorlanan oyuncuya sezdirmeden yardım eder, iyi gidenin oyununa dokunmaz
 {const P=open(null,'tr-TR'),t=P.__t,K=t.KOL,yakin=(a,b)=>Math.abs(a-b)<.02;
  // Güçleri, canı ve yarayı verip bir adım oynatır, desteğin gücünü döndürür
  const kur=({b={},hp=100,yara=0,w='civi'}={})=>{t.start(w);t.G.rv={...t.G.rv,b:{}};t.G.b={...b};t.G.p.hp=hp;t.G.yara=yara;t.step(1/60);return t.G.kol};
  ok(kur()===0&&kur({hp:60,yara:.2})===0&&kur({b:{cok:3,sekme:2,zehir:1,salgin:1}})===0,'sağlıklı oyuncuya destek yok');
  ok(kur({yara:.9})===1&&kur({yara:.5})>.3&&kur({yara:.5})<.7,'can hızlı gidince destek gelir, hız arttıkça büyür');
  ok(kur({hp:10})===1&&kur({hp:30})>.3&&kur({hp:30})<.7,'can azalınca da destek gelir');
  const kotu={iz:1,vampir:1,kirilma:1,diken:1},iki=kur({b:kotu,yara:.5});
  ok(yakin(kur({b:kotu}),K.ek)&&yakin(iki,kur({yara:.5})+K.ek)&&kur({b:{iz:1,vampir:1}})===0,'uyumsuz güçler tek başına az, zorlanmayla birlikte çok destek getirir; ilk iki güçte sayılmaz');
  ok(kur({b:kotu,hp:1,yara:9})===1,'destek üst sınırı aşmaz');
  kur({yara:.9});for(let i=0;i<60*K.omur*2;i++){t.G.p.hp=100;t.G.p.inv=1;t.G.E=[];t.G.xp=0;t.step(1/60)}ok(t.G.kol===0,'işler düzelince destek kendiliğinden biter');
  // Sürünün verdiği hasar sayılır, rakibinki sayılmaz
  kur();const y0=t.G.yara;t.G.p.inv=0;t.hurt(20,'yuru');const y1=t.G.yara;t.G.p.inv=0;t.hurt(20,'rakip',true);ok(yakin(y1-y0,.2)&&t.G.yara===y1&&t.G.p.hp<80,'sürünün aldığı can sayılır, rakibin aldığı sayılmaz');
  const son={};
  // Final: destek girişteki hâlinde donar
  for(const [yara,bek] of [[0,0],[.9,1]]){kur({yara});t.G.t=t.G.run-.01;t.step(1/60);t.step(1/60);const f=!!t.G.boss;t.G.p.hp=5;t.G.yara=yara?0:5;t.step(1/60);ok(f&&t.G.kol===bek,'finalde destek değişmez: '+(yara?'sürüde zorlanana kalır':'iyi gelene sonradan eklenmez'))}
  // Düello finali: başkasının build'ine karşı destek sıfırlanır (sıralama ve skor adil kalsın), kendi build'inle düelloda kalır
  for(const [own,bek] of [[false,0],[true,1]]){t.D={w:'civi',b:{},gen:1,hp:2400,name:'Ali',id:'',to:'',code:'',own};kur({yara:.9});const once=t.G.kol;t.G.t=t.G.run-.01;t.step(1/60);t.step(1/60);const f=!!t.G.boss;
   const e={x:0,y:0,r:10,hp:1e6,max:1e6,boss:true};t.G.raw=0;t.hit(e,100,'silah',false);const kat=(1e6-e.hp)/t.G.raw; // rakibe giden hasarın desteksiz ölçüye oranı
   ok(t.G.duel&&once===1&&f&&t.G.kol===bek,own?'kendi build\'inle düello finalinde destek kalır':'başkasının build\'ine karşı düello finali desteksiz');son[own]=kat}
  t.D=null;ok(yakin(son[true]/son[false],1+K.hasar),'düello finalinde destek hasarı da gider ('+(son[true]/son[false]).toFixed(2)+')');
  // Etkisi: daha çok hasar ve can damlası; sonraki rakibin canını belirleyen ölçü desteksiz kalır
  const vur=k=>{kur();t.G.kol=k;const e={x:0,y:0,r:10,hp:1e6,max:1e6,boss:true};t.hit(e,100,'silah',false);return [1e6-e.hp,t.G.raw]},v0=vur(0),v1=vur(1);
  ok(yakin(v1[0]/v0[0],1+K.hasar)&&yakin(v1[1],v0[1]),'destek hasarı artırır, sonraki rakibin canını artırmaz');
  const damla=k=>{kur();let n=0;for(let i=0;i<6000;i++){t.G.kol=k;t.G.E=[];t.spawn('yuru',false,{x:50,y:50});t.G.gems=[];t.hit(t.G.E.at(-1),1e6,'zehir',false);n+=t.G.gems.filter(g=>g.h).length;t.G.parts=[];t.G.gibs=[]}return n/6000},d0=damla(0),d1=damla(1);
  ok(d0>.006&&d0<.019&&d1>d0*1.8,'destekte daha çok can damlası düşer ('+[d0,d1].map(x=>(x*100).toFixed(1))+')');
  // Uyumlu güçler: yalnızca otomatik seçim açıkken ve destek varken daha sık gelir
  ok(t.UK.every(k=>t.UYUM.some(q=>q.includes(k)))&&t.UYUM.every(q=>q.length===2&&q.every(k=>t.UP[k])),'uyum listesi her yükseltmeyi tanıyor');
  const pay=(oto,kol)=>{kur({b:{zehir:1}});t.G.kendi=oto;t.G.kol=kol;let n=0;for(let i=0;i<1500;i++)n+=t.offer().filter(t.uyar).length;return n/4500},p=[pay(true,1),pay(true,0),pay(false,1)];
  ok(p[0]>p[1]*1.25&&p[0]>p[2]*1.25&&Math.abs(p[1]-p[2])<.05,'destek ve otomatik seçim birlikteyken uyumlu güçler sık gelir ('+p.map(x=>x.toFixed(2))+')');
  // Otomatik seçim kırmızıyı sevmez: kırmızısız seçenek varken hiç almaz, sahip olunan güç kırmızı sayılmaz
  let kir=0,var_=0;for(let i=0;i<600;i++){t.start(t.WK[i%t.WK.length]);const s=t.UK.map((k,j)=>[(i*7+j*13)%17,k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);t.G.rv={...t.G.rv,b:Object.fromEntries(s.slice(0,6).map(k=>[k,3]))};t.G.b=Object.fromEntries(s.slice(4,4+i%5).map(k=>[k,1]));t.G.kol=i%2;t.G.kendi=true;const o=t.offer(),k=t.best(o),red=q=>t.G.rv.b[q]&&!t.G.b[q];if(o.some(red))var_++;if(red(k))kir++}
  ok(var_>100&&kir===0,'otomatik seçim kırmızı uyarılı gücü hiç almaz ('+var_+' teklifte kırmızı vardı)');
  t.start('civi');t.G.rv={...t.G.rv,b:{cok:3,zincir:3}};t.G.b={cok:1};ok(t.best(['cok','zincir','sabit'])==='cok'&&t.best(['zincir'])==='zincir','rakipte de olan güç elindeyse büyütülür; tek seçenek kırmızıysa alınır');
  ok(P.errors.length===0,'destek hatasız '+P.errors.join(';'))}
 // Destek oyuncuya söylenmez: ne Türkçe ne İngilizce hiçbir metinde geçmez
 {const m=[...html.replace(/^\s*\/\/.*$/gm,'').replace(/[;}]\s*\/\/.*$/gm,';').matchAll(/(['"])((?:\\.|(?!\1).)*)\1/g)].map(x=>x[2]);ok(m.length>300&&m.some(x=>/Parmağını basılı/.test(x))&&!m.some(x=>/destek|kolaylık|zorlan|yardım|assist|struggl|easier|\bhelp/i.test(x)),'destek hiçbir metinde geçmez: ekran, ipucu, güç açıklaması, İngilizcesi')}
 // Her silah, her arena ve her rakiple her adım çizilir: tek bir çizim hatası oyunu dondurur
 {const P=open(null,'tr-TR'),t=P.__t,W=Object.keys(t.WEP),A=Object.keys(t.ARENA);let err='';
  W.forEach((w,i)=>{for(const t0 of [0,149.5,t.RUN-.5]){const all={};t.UK.forEach((u,j)=>{if((j+i)%3===0)all[u]=2});t.S.ar=A[(i+(t0|0))%A.length];t.S.rival={w:W[(i+2)%W.length],b:all,gen:2,hp:6000};t.start(w);const G=t.G;if(t0)t.UK.forEach((u,j)=>{if(j%5===i)G.b[u]=3});G.t=t0;
   for(let k=0;k<240&&!G.over;k++){G.p.hp=60;t.inp.x=Math.cos(k/40)*.7;t.inp.y=Math.sin(k/40)*.7;if(t0&&k%60===0)for(const q of Object.keys(t.FOE))t.spawn(q,false,{x:G.p.x+90,y:G.p.y-90});if(t.mode==='level'){t.take(t.G.offer[0]);continue}t.step(1/60);try{t.draw()}catch(e){if(!err.includes(w))err+=w+' '+e.message+'; '}}}});
  ok(!err,'her silah her adımda hatasız çizilir '+err)}
 // Harita sınırı yaratıklar için de geçerli: köşeye kovalanan, savrulan ya da itilen yaratık gövdesiyle içeride kalır, damlası da içeriye düşer
 {const P=open(null,'tr-TR'),t=P.__t,W=1500,kotu={},yer=[[40,750],[W-40,750],[750,40],[750,W-40],[40,40],[W-40,W-40]];let kovala=0,savrul=0,damla=0,vurus=0;
  const kur=()=>{t.S.ar='meydan';t.start('civi');const G=t.G;G.spawn=1e9;G.cd=1e9;G.min=99;G.t=20;return G},dis=(e,r)=>Math.max(r-e.x,e.x-W+r,r-e.y,e.y-W+r);
  const adim=G=>{G.p.hp=G.p.max;G.xp=0;t.step(1/60);for(const e of G.E)if(!e.boss&&dis(e,e.r)>1e-6)kotu[e.k]=Math.max(kotu[e.k]||0,Math.round(dis(e,e.r)))};
  for(const k of Object.keys(t.FOE))for(const [x,y] of yer)for(const iri of [false,true]){const G=kur(),ic=q=>q<200?q+110:q>W-200?q-110:q;G.p.x=ic(x);G.p.y=ic(y);t.spawn(k,iri,{x,y});for(let i=0;i<150;i++){adim(G);kovala++}}
  for(const k of Object.keys(t.FOE))for(const [x,y] of yer){const G=kur(),ic=q=>q<200?q+20:q>W-200?q-20:q;G.p.x=ic(x);G.p.y=ic(y);G.b.kalkan=1;G.sh=true;t.spawn(k,true,{x,y});const e=G.E[0],x0=e.x,y0=e.y;t.hurt(5,'Yürüyen');if(Math.hypot(e.x-x0,e.y-y0)>40)savrul++;adim(G);
   const g=kur();g.p.x=ic(x);g.p.y=ic(y);g.b.kalkan=1;g.sh=true;t.spawn(k,false,{x,y});g.E[0].hp=1;t.hurt(5,'Yürüyen');for(const m of g.gems){vurus++;if(dis(m,0)>0)damla++}}
  ok(kovala>10000&&savrul===Object.keys(t.FOE).length*yer.length&&!Object.keys(kotu).length,'hiçbir yaratık haritanın dışına çıkmaz '+JSON.stringify(kotu));ok(vurus>=savrul&&!damla,'kenarda ölenin damlası haritanın içine düşer ('+damla+'/'+vurus+' dışarıda)');
  // Köşeye sıkışan yaratık donmaz: duvar boyunca kaçar
  {const G=kur();G.p.x=150;G.p.y=700;t.spawn('tukur',false,{x:14,y:750});const e=G.E[0];for(let i=0;i<90;i++)adim(G);ok(e.y>765&&e.x===e.r,'duvara dayanan Tükürücü duvar boyunca kaymaya devam eder ('+Math.round(e.y-750)+' px)')}}
 // Yüz fotoğrafı sadece cihazda durur: meydan okuma koduna girmez, kaldırınca silinir
 N.localStorage.setItem('dunkuben_yuz','data:image/jpeg;base64,GIZLI');n.S.rival={w:'civi',b:{},gen:1,hp:2400};
 ok(!/GIZLI|data:/.test(n.enc(n.S.rival))&&!JSON.stringify(n.S).includes('GIZLI'),'yüz fotoğrafı bağlantıya ve kayda karışmaz');
 // 8-bit yüz: açık seçilirse bağlantının sonunda gider, karşıda çözülür, skoru şaşırtmaz
 const arr=Array.from({length:576},(_,i)=>(i*7+(i>>3))%4),px=n.pack(arr);ok(px.length===192&&n.unpack(px).join()===arr.join(),'8-bit yüz kayıpsız paketleniyor');
 n.face={me:{toDataURL:()=>''},rv:{toDataURL:()=>''},px};const plain=n.enc(n.S.rival);ok(!plain.includes(px),'yüz kapalıyken bağlantıya girmez');
 n.S.sendFace=true;const withF=n.enc(n.S.rival,{to:'abcdef',t:12,me:1,them:0}),df=n.dec('Selam https://x.y/#'+withF+' hadi');
 ok(df&&df.img&&df.raw===withF&&df.code===withF.slice(0,-195)&&df.sme===1&&withF.length<300,'yüzlü bağlantı çözülüyor ('+withF.length+' harf)');
 // Yüz çerçevesiz oturur: geçiş resim başına bir kez hazırlanır, menüde yüz varken yedek ağız ve gözler gizlenir
 {const D2=N.document,shown=i=>D2.getElementById(i).style.display!=='none',menuYuz=()=>{D2.getElementById('langB').click();return ['cvMe','cvRv','cvB1','cvE1','cvE2'].map(i=>+shown(i)).join('')};
  n.S.rival.own=true;const yuzlu=menuYuz();n.start('civi');n.step(1/60);const B2=n.G.p;n.G.vis={x:B2.x+60,y:B2.y,r:26,hp:9,max:9,id:3,bl:[]};n.G.rv.own=true;n.draw();
  const ce=D2.createElement;let yeni=0;D2.createElement=function(t){if(t==='canvas')yeni++;return ce.apply(this,arguments)};for(let i=0;i<5;i++)n.draw();const sabit=yeni;n.face={me:{toDataURL:()=>''},rv:{toDataURL:()=>''},px};n.draw();D2.createElement=ce;
  ok(sabit===0&&yeni===2,'yüz geçişi her karede değil, resim değişince hazırlanır ('+sabit+'/'+yeni+')');
  D2.getElementById('dropB').click();const yuzsuz=menuYuz();ok(yuzlu==='11000'&&yuzsuz==='00111','menüde yüz varken yedek çizim gizli, yüz kalkınca geri gelir ('+yuzlu+'/'+yuzsuz+')');
  n.face={me:{},rv:{},px};N.localStorage.setItem('dunkuben_yuz','data:image/jpeg;base64,GIZLI')}
 // Concept by Fırat Yıldırım | Developed with ChatGPT
 console.log('Rakibin başındaki can çizgisi');
 {let renk,kalin,uc,bas,iz=[];
  const w=open(null,'tr-TR',false,{zarSay:true,kayit:(k,v)=>{
   if(k==='strokeStyle')renk=v;if(k==='lineWidth')kalin=v;if(k==='lineCap')uc=v;
   if(k==='moveTo')bas=v;
   if(k==='lineTo'&&bas&&bas[1]===v[1]&&((renk==='#0a2523'&&kalin===8)||(renk==='#ff6552'&&kalin===4.5)))iz.push({renk,uc,x:bas[0],y:bas[1],en:v[0]-bas[0]})}}),
   t=w.__t,ust=w.document.getElementById('bossbar'),ciz=()=>{iz=[];t.draw();return iz};
  t.S.ar='meydan';t.start('civi');const g=t.G,p=g.p;
  g.b.ikiz=3;g.twin={x:630,y:750};g.twin2={x:670,y:750};g.goz={x:900,y:790,r:22,t:1};
  g.E=[{k:'yuru',x:840,y:810,r:14,hp:15,max:50,id:9}];
  const once=w.__zar;
  ok(ciz().length===1,'oyuncunun ayak çizgisi dışında yaratıklarda, ikizlerde ve hayalette sayaç yok');
  const b={boss:1,k:'boss',x:650,y:700,r:22,hp:75,max:100,id:3,cl:{x:770,y:615},cl2:{x:830,y:615}};
  g.vis=b;ust.hidden=false;ust.getBoundingClientRect=()=>({bottom:125});
  const [zemin,dolu,ayak,...fazla]=ciz();
  ok(!fazla.length&&ayak.y===p.y+25&&zemin.y<b.y-2*b.r&&zemin.uc==='round'&&dolu.renk==='#ff6552'&&Math.abs(dolu.en/zemin.en-.75)<1e-6,'yoklamada yalnız asıl gölgenin başında doğru doluluk');
  p.x=550;const don=ciz()[0];ok(don.x===zemin.x&&don.y===zemin.y,'yön değişince çizgi merkezde kalır');
  g.vis=null;g.boss=b;b.hp=25;b.x+=35;b.r=26;
  const [alt,can]=ciz();
  ok(alt.en>zemin.en&&Math.abs(alt.x+alt.en/2-b.x)<1e-6&&Math.abs(can.en/alt.en-.25)<1e-6&&ust.querySelector('i').style.width==='25%','finalde taşınan çizgi boyla ölçeklenir, üstteki can korunur');
  const z=Math.min(w.innerWidth,w.innerHeight)/560;b.y=p.y+(120-w.innerHeight/2)/z;
  const kenar=ciz()[0];ok(kenar.y>b.y+b.r&&w.innerHeight/2+(kenar.y-p.y-4)*z>125,'tepede isim ve kapüşonla çakışmaz');
  b.dead=true;ok(ciz().length===1&&w.__zar===once&&!w.errors.length,'ölü gölgede çizgi kalmaz, çizim oynanış zarını kullanmaz');w.close()}
 // Fenerci: feneri menüde, hikâyede ve bitiş ekranında da elinde; çizimi oynanış zarını hiç atmaz
 {const D2=N.document;ok(D2.querySelectorAll('#cvF use[href="#fnr"]').length===1&&D2.querySelectorAll('#cvG use[href="#fnr"]').length===1&&D2.querySelector('#cvG use').getAttribute('fill')==='#ff6552','menüde oyuncunun sarı, gölgenin kırmızı feneri var');
  ok([...D2.querySelectorAll('svg use')].every(u=>D2.querySelector(u.getAttribute('href'))),'resimlerin birbirinden aldığı parçalar yerinde');
  const Z=open(null,'tr-TR',false,{zarSay:true}),z=Z.__t;z.start('civi');z.step(1/60);const g=z.G,B2=g.p;g.b.ikiz=3;g.twin={x:B2.x-40,y:B2.y};g.twin2={x:B2.x-60,y:B2.y};g.vis={x:B2.x+60,y:B2.y,r:26,hp:9,max:9,id:3,bl:[],cl:{x:B2.x,y:B2.y+50}};g.goz={x:B2.x+90,y:B2.y,r:26,t:1};const z0=Z.__zar;let hata='';for(const f of [1,0,-1])try{B2.fx=f;z.draw()}catch(e){hata+=e.message}
  ok(!hata&&Z.__zar===z0&&!Z.errors.length,'Fenerci, ikizleri, gölgesi ve kopyası oynanış zarını atmadan çizilir '+hata+Z.errors.join(';'))
  // rakibin finalde aldığı hasar (al) çizimin saydamlığına karışmaz: tuval 0-1 dışındaki değeri yok sayar
  let say=null;const Q=open(null,'tr-TR',false,{kayit:(k,v)=>{if(k==='globalAlpha'&&say)say.push(v)}}),q=Q.__t;q.start('civi');q.step(1/60);const b=q.G;b.boss={boss:1,k:'boss',x:b.p.x+60,y:b.p.y,vx:0,vy:0,r:22,hp:900,max:1000,cd:9,id:9,bl:[]};
  const ciz=al=>{b.boss.al=al;b.parts.length=0;q.vseed=7;say=[];q.draw();const r=say;say=null;return r},yok=(ciz(undefined),ciz(undefined)),kotu=[.4,500].map(ciz);b.boss.cl={x:b.p.x+90,y:b.p.y};const yari=ciz(500).map(v=>+v.toFixed(3)); // kopya yarı saydam: parıltılar da yarıya iner
  ok(yok.length>5&&[yok,...kotu].flat().every(v=>v>=0&&v<=1)&&kotu.every(l=>l.join()===yok.join())&&yari.includes(.18)&&yari.includes(.08),'finalde hasar alan rakip de baştaki gibi çizilir, feneri parıltının altında kaybolmaz')}
 // Kırpma kılavuzu yalnızca ekrandadır, kesilen fotoğrafa karışmaz
 {const D2=N.document,k=D2.querySelector('.kirp'),y=()=>[...k.querySelectorAll('svg text')].map(e=>e.textContent).join();const tr=y();D2.getElementById('langB').click();const en=y();D2.getElementById('langB').click();
  ok(tr==='Gözler,Çene'&&en==='Eyes,Chin'&&k.querySelector('canvas#crop')&&!k.querySelector('#crop svg'),'kırpma ekranında göz ve çene kılavuzu var ('+tr+' / '+en+')')}
 N.document.getElementById('dropB').click();ok(N.localStorage.getItem('dunkuben_yuz')===null,'fotoğrafı kaldır düğmesi siler');
 ok(N.errors.length===0,'yeni içerikte sayfa hatası yok '+N.errors.join(';'));
 // Concept by Fırat Yıldırım | Developed with ChatGPT
 // Portre düzenleyicisi: gerçek dosya kullanmadan iki parmağı, iptali ve yerel kaydı sınar.
 {const Q=open(null,'tr-TR'),d=Q.document,t=Q.__t,$=k=>d.getElementById(k),ls=Q.localStorage;
  const taban='data:image/jpeg;base64,ESKI',kare=d.createElement('canvas');kare.width=kare.height=192;
  const ctx=kare.getContext('2d'),iz=[];
  Q.HTMLCanvasElement.prototype.getContext=function(){
   const data=(w,h)=>({data:new Q.Uint8ClampedArray(w*h*4).fill(128)});
   return new Proxy(ctx,{get:(c,k)=>k==='getImageData'?(_,y,w,h)=>data(w,h):k==='createImageData'?data:
    this.id==='crop'&&['rotate','scale','drawImage'].includes(k)?(...a)=>iz.push([k,...a]):c[k]})};
  Q.HTMLCanvasElement.prototype.toDataURL=function(){return 'data:image/'+(this.width===192?'jpeg':'png')+';base64,'+this.width};
  t.face={me:{},rv:{},px,kare};ls.setItem('dunkuben_yuz',taban);
  d.querySelector('[data-ac=yuz]').click();$('editB').click();
  const alan=$('crop'),dokun=(id,x,y)=>({button:0,pointerId:id,clientX:x,clientY:y});
  alan.onpointerdown(dokun(1,80,160));alan.onpointerdown(dokun(2,240,160));alan.onpointermove(dokun(2,320,160));
  ok(+$('zoom').value===1.5&&iz.at(-1)[2]===-80,'iki parmakla büyütürken orta nokta da taşınır');
  alan.onpointercancel(dokun(1));alan.onlostpointercapture(dokun(2));
  $('mirB').click();$('rotB').click();ok(iz.at(-3)[1]<0&&Math.abs(iz.at(-2)[1]-1.5*Math.PI)<1e-6,'aynalı portre ekranda sağa döner');
  $('resB').click();ok(+$('zoom').value===1&&$('mirB').getAttribute('aria-pressed')==='false'&&iz.at(-2)[1]===0,'ilk hizaya döner');
  $('realB').click();await wait(60);
  ok(['pvMe','pvRv'].every(k=>$(k).getAttribute('href')?.endsWith('320'))&&!$('cvMe').hasAttribute('href'),'iki kapüşonun önizlemesi menüye dokunmaz');
  $('faceNo').click();ok($('face').hidden&&!$('menu').inert&&ls.getItem('dunkuben_yuz')===taban&&!ls.getItem('dunkuben_yuz_dogal')&&!$('pvMe').hasAttribute('href'),'vazgeçince kırpma ve görünüm kaydedilmez');
  $('editB').click();$('realB').click();$('faceOk').click();
  ok(ls.getItem('dunkuben_yuz')===taban&&ls.getItem('dunkuben_yuz_dogal')==='1','yalnızca görünüm değiştiğinde JPEG yeniden sıkıştırılmaz');
  $('editB').click();ok($('realB').getAttribute('aria-pressed')==='true','son görünüm korunur');
  $('zoom').value=2;$('zoom').oninput();$('faceOk').click();
  ok(ls.getItem('dunkuben_yuz')==='data:image/jpeg;base64,192'&&!JSON.stringify(t.S).includes('data:image'),'yalnızca küçük kare cihazda tutulur');
  $('dropB').click();ok(!ls.getItem('dunkuben_yuz')&&!ls.getItem('dunkuben_yuz_dogal')&&$('editB').hidden&&!$('cvMe').hasAttribute('href')&&!Q.errors.length,'kaldırma portreyi, biçimi ve düzenleme seçeneğini temizler '+Q.errors.join(';'));
  Q.close()}
 // itch.io'da tarayıcı kaydı bütün oyunlarla ortaktır: fotoğraf o oturumda çalışır ama saklanmaz
 {const Q=open(null,'tr-TR',false,{yer:'https://html-classic.itch.zone/html/1/index.html'}),d=Q.document,t=Q.__t,$=k=>d.getElementById(k),kare=d.createElement('canvas');kare.width=kare.height=192;
  const ctx=kare.getContext('2d');Q.HTMLCanvasElement.prototype.getContext=()=>new Proxy(ctx,{get:(c,k)=>k==='getImageData'||k==='createImageData'?(...a)=>({data:new Q.Uint8ClampedArray(a.at(-2)*a.at(-1)*4).fill(128)}):c[k]});
  Q.HTMLCanvasElement.prototype.toDataURL=()=>'data:image/jpeg;base64,YUZ';t.face={me:{},rv:{},px,kare};d.querySelector('[data-ac=yuz]').click();
  $('editB').click();$('zoom').value=2;$('zoom').oninput();$('faceOk').click();
  ok(!$('editB').hidden&&/bu oturumda/.test($('faceMsg').textContent)&&!JSON.stringify({...Q.localStorage}).includes('YUZ')&&!Q.localStorage.getItem('dunkuben_yuz'),'itch.io\'da yüz fotoğrafı saklanmaz, yalnız o oturumda kullanılır ve oyuncuya söylenir');
  ok(!Q.errors.length,'itch.io adresinde sayfa hatası yok '+Q.errors.join(';'));Q.close()}
 console.log('Hikâye ve altyazı');
 {const Q=open(null,'tr-TR',true);await wait(30);const t=Q.__t,d=Q.document,TUM={yuru:1,damla:1,can:1,halka:1,yokla:1,final:1,oto:1};
  const sozler=Object.entries(t.SOZ).flatMap(([k,v])=>k==='silah'?v:Object.values(v).flat());
  ok(sozler.every(m=>html.split(m).length===3),'her sözün İngilizcesi var '+sozler.filter(m=>html.split(m).length!==3).join(' | '));
  ok(sozler.every(m=>m.length<=70),'sözler kısa, altyazıda en çok iki üç satır');
  // Oyuncu ölmeden ve seviye atlamadan sn saniye oynatır
  const oyna=(w,sn)=>{const t=w.__t;for(let i=0;i<sn*60&&!t.G.over;i++){const G=t.G;G.p.inv=9;G.p.hp=G.p.max;G.xp=0;w.__now=(w.__now||0)+1/60;t.step(1/60)}t.draw()};
  const alt=w=>w.document.getElementById('soz').hidden?'':txt(w,'soz').trim(),var_=(m,l)=>l.some(q=>m.endsWith(q));
  t.S.tips={...TUM};t.S.rival={w:'dalga',b:{buz:1},gen:2,hp:9000};t.start('civi');let G=t.G;oyna(Q,1);ok(alt(Q)==='','rakip yokken altyazı yok');
  G.t=150;const t0=G.t;oyna(Q,2);ok(alt(Q).startsWith('Dünkü sen:')&&var_(alt(Q),t.SOZ.yokla.ben),'rakip yoklamaya gelince konuşur: '+alt(Q));
  ok(t.mode==='play'&&Math.abs(G.t-t0-2)<.05,'konuşurken oyun durmaz');ok(t.AUD.fx.hece>3,'sözün mırıltısı çalar ('+t.AUD.fx.hece+' hece)');
  t.hit(G.vis,1e6,'zehir');oyna(Q,1);ok(var_(alt(Q),t.SOZ.yara.ben),'yaralanınca konuşur: '+alt(Q));oyna(Q,6);ok(alt(Q)==='','altyazı kendiliğinden kalkar');
  G.t=G.run;oyna(Q,2);ok(var_(alt(Q),t.SOZ.final.ben),'finale inince konuşur: '+alt(Q));
  G.boss.hp=G.boss.max*.45;oyna(Q,1);ok(var_(alt(Q),t.SOZ.yari.ben),'canı yarılanınca konuşur: '+alt(Q));
  G.boss.hp=G.boss.max*.4;oyna(Q,8);ok(alt(Q)==='','yarı can sözü bir kez söylenir');
  G.boss.alt=0/* en kısa süre dolmuş sayılır */;t.hit(G.boss,1e7,'zehir');ok(G.over&&var_(txt(Q,'eQ'),t.SOZ.kazan.ben)&&!d.getElementById('eQ').hidden,'sonuç ekranında son sözü durur: '+txt(Q,'eQ').trim());
  t.S.rival={w:'dalga',b:{},gen:3,hp:9000};t.start('civi');G=t.G;t.draw();ok(alt(Q)==='','yeni run altyazısız başlar');G.t=G.run;oyna(Q,2);ok(alt(Q).endsWith(t.SOZ.silah[2]),'ikinci finalde sıradaki söz gelir, silaha göre değişir: '+alt(Q));
  t.S.mute=true;const h0=t.AUD.fx.hece;t.start('civi');t.G.t=t.G.run;oyna(Q,3);ok(alt(Q)&&t.AUD.fx.hece===h0,'ses kapalıyken mırıltı yok, altyazı sürer');
  t.S.rival={...t.FIRST};t.S.tips={...TUM,final:0};t.start('civi');t.G.t=t.G.run;oyna(Q,2);ok(txt(Q,'tip')&&alt(Q)==='','ipucu okunurken söz bekler');
  oyna(Q,4);ok(alt(Q).startsWith('Yabancı:')&&var_(alt(Q),t.SOZ.final.yab),'ilk rakip Yabancı olarak konuşur: '+alt(Q));
  t.start('civi');t.G.p.inv=0;t.hurt(1e4,'Yürüyen');ok(var_(txt(Q,'eQ'),t.SOZ.suru.yab),'rakibe varmadan ölünce de sözü var: '+txt(Q,'eQ').trim());
  t.start('civi');t.G.t=150;oyna(Q,.1);t.G.p.inv=0;t.hurt(1e4,'Rakibin mermisi');ok(var_(txt(Q,'eQ'),t.SOZ.kaybet.yab),'yoklamada rakip öldürürse sürü sözü söylemez: '+txt(Q,'eQ').trim());
  d.getElementById('toMenu').click();const lore=d.getElementById('loreD');ok(lore&&lore.closest('.ek').hidden&&/gölge/.test(lore.textContent),'hikâye menüde kendi ekranında, kendiliğinden açılmaz');
  const F=open('d-1200000000000-3-1ul-41796c61-abc123','en-US',true);await wait(30);const f=F.__t;f.S.tips={...TUM};f.start('civi');f.G.t=f.G.run;oyna(F,2);
  ok(alt(F).startsWith('Ayla (shadow):')&&/Ayla sent me/.test(alt(F))&&!TRCH.test(alt(F)),'arkadaşın gölgesi onun adıyla ve İngilizce konuşur: '+alt(F));
  f.G.p.inv=0;f.hurt(1e4,'Rakibin mermisi',1);ok(f.G.over&&/Ayla/.test(txt(F,'eQ'))&&!TRCH.test(txt(F,'eQ')),'yenilince son söz arkadaşının gölgesinden: '+txt(F,'eQ').trim());
  {const k=w=>w.document.getElementById('eQ').dataset.kim;ok(k(F)==='dost'&&k(Q)==='yab','söz konuşanın renginde: '+k(F)+', '+k(Q))}
  F.document.getElementById('toMenu').click();ok(!TRCH.test(txt(F,'loreD')),'hikâye İngilizcede çevrili');
  ok(Q.errors.length===0&&F.errors.length===0&&!t.AUD.err&&!f.AUD.err,'hikâyede sayfa hatası yok '+Q.errors.concat(F.errors).join(';'))}
 console.log('Göndermeler');
 {const Q=open(null,'tr-TR');await wait(30);const t=Q.__t,d=Q.document,kayit=JSON.stringify(t.S),TUM={yuru:1,damla:1,can:1,halka:1,yokla:1,final:1,oto:1,goz:1};
  const cumle=[...Object.values(t.NADIR.yokla),t.NADIR.klon,...t.NADIR.komik];
  ok(cumle.length===5&&cumle.every(m=>m.length<=70&&html.split(m).length===3),'her göndermenin İngilizcesi var, kısa');
  ok(!cumle.some(m=>Object.values(t.BIR).some(b=>m.includes(b.n))),'göndermeler birleşim adı vermez');
  // rakip: {w,b,gen} ya da D; run'ı finale getirir
  const kur=(w,rv,D=null,tw=t)=>{tw.S={...JSON.parse(kayit),mute:true,tips:{...TUM},soz:tw.S.soz,name:tw.S.name,rival:{w:'dalga',b:{},gen:2,hp:9000,...rv}};tw.D=D;tw.start(w);const G=tw.G;G.magN=99;G.visDone=true;G.spawn=1e9;G.cd=1e9;return G},
   final=(G,tw=t)=>{G.t=G.run;tw.step(1/60);tw.step(1/60);G.boss.alt=0;return G},
   satir=(w=Q)=>[...w.document.querySelectorAll('.olum')].map(e=>e.hidden?'':[...e.querySelectorAll('bdi')].map(b=>b.className+':'+b.textContent).join(' ')),iki=(s,x)=>s.length===2&&s.every(q=>q===x);
  let G=final(kur('mayin'));ok(iki(satir(),''),'final sürerken öldürme satırı yok');t.hit(G.boss,1e7,'silah');ok(G.over&&iki(satir(),'sen:Ben o:Dünkü Ben'),'Mayın bitirince: mavi Ben, kırmızı Dünkü Ben ('+satir().join('|')+')');
  ok([...d.querySelectorAll('.olum')].every(e=>e.children.length===3&&e.children[1].tagName.toLowerCase()==='svg'&&e.getAttribute('aria-label')==='Ben · Mayın · Dünkü Ben'),'ortada mayın simgesi, ekran okuyucuya da söylenir');
  t.start('mayin');ok(iki(satir(),''),'yeni run\'da satır kalkar');
  G=final(kur('mayin'));t.hit(G.boss,1e7,'zehir');ok(G.over&&iki(satir(),''),'Mayın seçiliyken başka güç bitirirse çıkmaz');
  G=final(kur('civi'));t.hit(G.boss,1e7,'silah');ok(iki(satir(),''),'başka silah bitirirse çıkmaz');
  G=final(kur('mayin',{gen:0}));t.hit(G.boss,1e7,'silah');ok(iki(satir(),'sen:Ben o:Yabancı'),'ilk rakip Yabancı diye yazılır');
  G=final(kur('civi',{w:'mayin'}));G.p.inv=0;t.hurt(1e5,'Rakibin mayını',true);ok(G.over&&iki(satir(),'o:Dünkü Ben sen:Ben'),'rakip Mayın\'la öldürürse ters döner ('+satir()[0]+')');
  G=kur('civi',{w:'mayin'});G.tip='x';G.ban='y';G.banT=2;G.p.inv=0;t.hurt(1e5,'Rakibin mayını');t.draw();ok(iki(satir(),'o:Dünkü Ben sen:Ben')&&!txt(Q,'tip')&&!txt(Q,'banner'),'yoklamada mayınıyla öldürünce de çıkar, ipucu ve duyuru yerini ona bırakır');
  G=final(kur('civi',{w:'mayin'}));G.p.inv=0;t.hurt(1e5,'Rakibin mermisi',true);ok(iki(satir(),''),'rakibin başka atışında çıkmaz');
  birakIki((kur('mayin'),Q));ok(iki(satir(),''),'bırakılan run\'da çıkmaz');
  const du=(name,b)=>({w:'mayin',b:{},gen:3,hp:3000,name:name||'Arkadaşın',ad:name,id:'abcdef',...b});
  t.S.name='<b>Fırfır</b>';G=final(kur('mayin',{},du('<img src=x>')));t.hit(G.boss,1e7,'silah');ok(iki(satir(),'sen:<b>Fırfır</b> o:<img src=x>')&&!d.querySelector('.olum img,.olum b'),'düelloda iki ad düz yazı olarak yazılır, HTML çalışmaz');
  t.S.name='';G=final(kur('civi',{},du('')));G.p.inv=0;t.hurt(1e5,'Rakibin mayını',true);ok(iki(satir(),'o:Rakip sen:Ben'),'adsız düelloda Rakip ve Ben yazar ('+satir()[0]+')');
  G=final(kur('mayin',{},du('Ali',{own:true})));t.hit(G.boss,1e7,'silah');ok(iki(satir(),'sen:Ben o:Dünkü Ben'),'kendi build\'ine karşı düello normal yazılır');
  {const c=t.enc({w:'civi',b:{},gen:3,hp:3000});t.S.name='Ali';ok(t.dec(c).ad===''&&t.dec(t.enc({w:'civi',b:{},gen:3,hp:3000})).ad==='Ali','bağlantıdaki ad yoksa boş kalır');t.S.name=''}
  // Dans: Yabancı'da yok, sonra üç galibiyette bir
  const dans=()=>d.getElementById('end').hasAttribute('data-dans'),yen=rv=>{const G=final(kur('civi',rv));t.hit(G.boss,1e7,'zehir');return dans()};
  t.S.soz={};ok(![1,2,3,4].some(()=>yen({gen:0})),'Yabancı\'nın vedasında dans yok');const dl=[1,2,3,4,5,6,7].map(()=>+yen({})).join('');ok(dl==='1001001','dans üç galibiyette bir: '+dl);
  G=kur('civi');t.S.soz['~dans']=0;t.hurt(1e5,'Yürüyen');ok(G.over&&!dans()&&t.S.soz['~dans']===0,'yenilgide dans yok');{const dn=d.querySelector('#eArt .dn'),kul=[...dn.querySelectorAll('use')].map(u=>u.getAttribute('href')),cem=[...dn.querySelectorAll('circle')];
   ok(kul.includes('#cvB1')&&kul.includes('#cvMe')&&kul.includes('#fnr')&&d.getElementById('dGoz').closest('.dn'),'zafer sevincinde yüz bize dönük, fener elinde');
   ok(cem.length===1&&cem[0].closest('.dKol')&&!/dKalca|\.dY\b|@keyframes (kalca|yanak)\b/.test(html),'gövdede yuvarlak çizim yok, tek daire fenerin ışığı');
   const kl=['dSal','dPel','dAtk','dKol','dEl','dFnr'];ok(kl.every(k=>dn.querySelector('.'+k)&&html.includes('@keyframes '+k+'{')),'sallanan her parçanın hareketi tanımlı')}
  // Kalk: Gölge Sürüsü varken yenilen kendi gölgen bitiş ekranında kalkıp yanına gelir
  {const E=open('d-1200000000000-3-1ul-41796c61-abc123','en-US'),e=E.__t;await wait(30);const son=w=>w.document.getElementById('end'),kalk=(w=Q)=>son(w).hasAttribute('data-kalk'),soz=(w=Q)=>txt(w,'eKalk'),bit=(suru,rv,D=null,tw=t)=>{const G=final(kur('civi',rv,D,tw),tw);if(suru)G.b.suru=suru;tw.hit(G.boss,1e7,'zehir');return G};
   t.S.soz={};G=bit(1,{});ok(G.over&&G.win&&kalk()&&soz()==='Kalk'&&!dans()&&!('~dans' in t.S.soz),'Gölge Sürüsü\'yle dünkü beni yenince gölge kalkar, "Kalk" yazar; dans sırası harcanmaz');
   ok(son(Q).style.getPropertyValue('--kz')===t.SURU.renk&&JSON.stringify(t.S.rival.b)==='{"suru":1}'&&!/kalk/i.test(JSON.stringify(t.S)),'kalkan gölge sürünün renginde; kayda bir şey yazılmaz');
   const kutu=txt(Q,'eK');bit(0,{});ok(!kalk()&&soz()===''&&dans()&&t.S.soz['~dans']===1&&txt(Q,'eK')===kutu,'güç yokken söz ve sahne yok, dans eskisi gibi; skor ve sonuçlar aynı');
   t.S.soz={};ok([1,2,3,4].map(()=>(bit(0,{}),+dans())).join('')==='1001'&&!kalk(),'güç yokken dans yine üçte bir');
   t.S.soz={};bit(3,{gen:0});ok(!kalk()&&!soz(),'Yabancı\'nın vedası değişmez');
   bit(3,{},du('Ali'));ok(!kalk()&&!soz(),'arkadaşın gölgesi kalkmaz');bit(3,{},du('Ali',{own:true}));ok(kalk(),'kendi build\'ine karşı düelloda kalkar');
   bit(3,{},{...t.gunD()});ok(!kalk()&&!soz(),'günün gölgesi kalkmaz');bit(3,{},t.ilkD());ok(kalk(),'ilk yenilgiden sonraki kendi gölgen de kalkar');
   G=final(kur('civi'));G.b.suru=3;G.p.inv=0;t.hurt(1e5,'Rakibin mermisi',true);ok(G.over&&!G.win&&!kalk()&&!soz(),'yenilince kalkmaz');
   e.D=null;G=bit(2,{},null,e);ok(G.win&&kalk(E)&&soz(E)==='Rise','İngilizcede "Rise" yazar');E.close();
   const kk=d.querySelector('#eArt .kk');ok(kk.querySelectorAll('.kkG use').length===6&&[...kk.querySelectorAll('use')].every(u=>d.querySelector(u.getAttribute('href')))&&['kkG','kkR','kkI','kkD','kkS'].every(k=>html.includes('@keyframes '+k+'{')&&html.includes('animation:'+k+' ')),'kalkan gölgenin çizimi ve her hareketi tanımlı');
   ok(/@media \(max-height:520px\)\{#eArt\{display:none\}[^\n]*#end\[data-kalk\] #eArt\{display:block;position:absolute/.test(html),'yatık ekranda sahne başlığın yanına biner, düğmeleri itmez');
   const Z=open(null,'tr-TR',true),z=Z.__t;await wait(30);z.S.tips={...TUM};const ses=async cik=>{z.S.rival={w:'dalga',b:{},gen:2,hp:9000};z.start('civi');z.G.b.suru=1;z.G.visDone=true;z.G.t=z.G.run;z.step(1/60);z.step(1/60);z.G.boss.alt=0;z.hit(z.G.boss,1e7,'zehir');const h=z.AUD.fx.hece|0;await wait(1200);if(cik)Z.document.getElementById('toMenu').click();else ok(!son(Z).hidden&&!Z.document.getElementById('again').disabled,'bitiş ekranı ve düğmeleri beklemeden gelir');Z.__now=(Z.__now||0)+5;await wait(700);return (z.AUD.fx.hece|0)-h};
   ok(await ses()===1&&await ses(true)===0&&!Z.errors.length&&!z.AUD.err,'"Kalk" bir kez mırıldanılır, ekrandan çıkınca söylenmez '+Z.errors.join());Z.close()}
  // Gülünç ölüm: üçte bir
  const son=()=>txt(Q,'eQ'),komik=()=>t.NADIR.komik.findIndex(m=>son().endsWith(m)),ol=(who,ek=()=>{},rv={})=>{const G=kur('civi',rv);ek(G);G.p.inv=0;t.hurt(1e5,who);return komik()};
  t.S.soz={};const kl=[1,2,3,4,5,6,7].map(()=>ol('Fitilli')).join();ok(kl==='0,-1,-1,1,-1,-1,0','Fitilli\'ye yakalanınca üçte bir, sırayla: '+kl);
  t.S.soz={};ok(ol('Yürüyen')===-1,'sıradan ölümde çıkmaz');ok(ol('Yürüyen',G=>G.p.still=6)===0,'kıpırdamadan ölünce çıkar');t.S.soz={};ok(ol('Yürüyen',G=>{G.p.still=6;G.b.sabit=1})===-1,'Siper varken durmak gülünç sayılmaz');
  t.S.soz={};G=final(kur('civi'));G.p.still=6;G.p.inv=0;t.hurt(1e5,'Rakibin mermisi',true);ok(komik()===-1&&!t.S.soz['~komik'],'finalde gülünç ölüm sözü yok');
  // Yoklama sözü: ilki üçüncü yoklamada, sonra beşte bir
  const alt=()=>d.getElementById('soz').hidden?'':txt(Q,'soz').trim(),yokla=gen=>{const G=kur('civi',{gen});G.visDone=false;G.t=150;for(let i=0;i<120;i++){G.p.hp=G.p.max;G.p.inv=9;t.step(1/60)}t.draw();return +alt().endsWith(t.NADIR.yokla[gen?'ben':'yab'])};
  for(const [g,ad] of [[2,'dünkü ben'],[0,'Yabancı']]){t.S.soz={};const l=[1,2,3,4,5,6,7,8].map(()=>yokla(g)).join('');ok(l==='00100001',ad+' göndermeyi yoklamada arada bir söyler: '+l)}
  // İkiz ile Gölge Sürüsü buluşunca
  const klon=(ilk,iki,boss)=>{const G=kur('civi');if(boss)final(G);G.soz=null;G.b[ilk]=1;t.take(iki);for(let i=0;i<70;i++){G.p.hp=G.p.max;G.p.inv=9;t.step(1/60)}t.draw();return +alt().endsWith(t.NADIR.klon)};
  t.S.soz={};ok(klon('ikiz','suru',true)===0,'klon sözü finalde yok');const cl=[klon('ikiz','suru'),klon('suru','ikiz'),klon('ikiz','suru'),klon('suru','ikiz')].join('');ok(cl==='1001','iki gölge gücü buluşunca üçte bir: '+cl);
  // Çıkış sözü: finalde canın azken rakip yarıya inmişse, iki seferde bir, oyuncunun ağzından
  {const cik=(can,pay)=>{const G=kur('civi');final(G);G.soz=null;for(let i=0;i<70;i++){G.p.hp=can;G.p.inv=9;G.cd=G.boss.cd=1e9;G.boss.hp=G.boss.max*pay;G.yari=1;if(G.soz&&G.soz.k!=='cikis')G.soz=null;t.step(1/60)}t.draw();const a=alt();return +(a.endsWith(t.NADIR.cikis)&&a.startsWith('Sen:')&&d.getElementById('soz').dataset.kim==='sen')};
   t.S.soz={};const a=[cik(20,.4),cik(20,.4),cik(20,.4)].join('');t.S.soz={};ok(a==='101'&&!cik(90,.4)&&!cik(20,.8),'çıkış sözü yalnız canın azken ve rakip yarıdayken, iki seferde bir: '+a)}
  t.S.soz={};ok(klon('ikiz','buz')===0&&klon('suru','suru')===0,'başka güçte ve düzey artınca söylenmez');
  // Geçit renkleri
  {let c=null;const E=open(null,'tr-TR',false,{kayit:(k,v)=>{if(k==='strokeStyle'&&c)c.push(v)}}),e=E.__t,ciz=ar=>{e.S.enGen=9;e.S.ar=ar;c=[];e.start('civi');const [q]=e.G.obs;if(q){e.G.p.x=q.x+60;e.G.p.y=q.y}for(let i=0;i<3;i++){e.step(1/60);e.draw()}const r=e.KUYU.filter(k=>c.includes(k)).length;c=null;return r};
   ok(e.KUYU.length===2&&e.KUYU[0]!==e.KUYU[1]&&ciz('gecit')===2&&ciz('meydan')===0&&!E.errors.length,'Geçitler\'de kuyuların biri mavi, biri turuncu çizilir')}
  ok(!Q.errors.length,'göndermelerde sayfa hatası yok '+Q.errors.join());
  const F=open(null,'en-US');await wait(30);const f=F.__t;f.S.soz={};G=final(kur('mayin',{},null,f),f);f.hit(G.boss,1e7,'silah');ok(iki(satir(F),"sen:Me o:Yesterday's Me"),'öldürme satırı İngilizce de var: '+satir(F)[0]);
  G=kur('civi',{},null,f);G.p.inv=0;f.hurt(1e5,'Fitilli');ok(/clip material/.test(txt(F,'eQ')),'gülünç ölüm sözü İngilizce de var')}
 console.log('Giriş hikâyesi');
 // Concept by Fırat Yıldırım | Developed with ChatGPT
 {const W=open(null,'tr-TR',false,{zarSay:true});await wait(30);
  const d=W.document,$=i=>d.getElementById(i),kareler=[...d.querySelectorAll('#hikA>g')];
  d.querySelector('[data-ac="hikaye"]').click();const zar=W.__zar;
  ok($('hikB').querySelector('svg')&&/Hikâyeyi izle/.test(txt(W,'hikB')),'hikâyenin hareketli kapağı ve izleme düğmesi birlikte');
  ok([...d.querySelectorAll('#hikA use,#hikB use')].every(u=>$(u.getAttribute('href').slice(1))),'sahnelere bağlı çizimler mevcut');
  ok(![...d.querySelectorAll('#hikA *,#hikB *,svg defs *')].some(e=>/[^\x00-\x7f]/.test(e.id+e.getAttribute('class')+e.getAttribute('href'))),'çizim adlarında Türkçe harf yok, eski WebView de bulur');
  $('hikB').click();
  const tek=i=>kareler.length===4&&kareler.every((g,j)=>g.hasAttribute('hidden')===(j!==i));
  for(let i=0;i<4;i++){
   ok(tek(i)&&$('hikN').children[i].classList.contains('on'),'yalnız '+(i+1)+'. sahne ve adımı açık');
   $('hikA').dispatchEvent(new W.MouseEvent('click',{bubbles:true}))}
  $('hikB').click();ok(tek(0)&&$('hikT').textContent===$('loreD').querySelector('p').textContent,'yeniden izleme ilk sahneden başlar');
  $('hikG').click();ok(W.__zar===zar&&!W.__t.S.hik&&W.__t.mode==='menu'&&!W.errors.length,'izleme ve geçme ilk girişi, oyunu veya oynanış zarını değiştirmez');
  W.close()}
 {const W=open(null,'tr-TR');await wait(30);const d=W.document,$=i=>d.getElementById(i),t=W.__t,bas=()=>d.querySelector('#weps button').click(),acik=()=>!$('hik').hidden,m=()=>[...$('loreD').querySelectorAll('p')].map(p=>p.textContent);
  $('oynaB').click();ok(!acik(),'menüde kendiliğinden açılmaz');bas();ok(acik()&&t.mode==='menu','ilk silah seçiminde önce hikâye gelir, run henüz başlamaz');
  ok(m().length===4&&$('hikT').textContent===m()[0]&&$('hikA').dataset.k==='0'&&!$('hikG').hidden,'dört kare, ilki metni ve resmiyle');
  for(let i=1;i<4;i++){$('hikI').click();ok($('hikT').textContent===m()[i]&&$('hikA').dataset.k===''+i,(i+1)+'. kare')}
  ok($('hikI').textContent==='Başla'&&$('hikG').hidden,'son karede Başla');$('hikI').click();ok(!acik()&&t.mode==='play'&&t.S.hik===1,'Başla run\'ı açar');
  t.G.p.inv=0;t.hurt(1e4,'Yürüyen');await wait(1300);$('toMenu').click();bas();ok(!acik()&&t.mode==='play','ikinci girişte çıkmaz');
  ok(JSON.parse(W.localStorage.getItem('dunkuben1')).hik===1,'görüldüğü saklanır');
  t.G.p.inv=0;t.hurt(1e4,'Yürüyen');await wait(1300);$('toMenu').click();$('resetB').click();$('resetB').click();$('oynaB').click();bas();ok(!acik(),'rakibi sıfırlamak geri getirmez');
  birakIki(W);if(t.mode!=='menu')$('toMenu').click();d.querySelector('[data-ac="hikaye"]').click();$('hikB').click();ok(acik(),'Hikâye ekranından yeniden izlenir');
  for(let i=0;i<3;i++)$('hikI').click();ok($('hikI').textContent==='Kapat','izlerken son düğme Kapat');$('hikI').click();ok(!acik()&&t.mode==='menu','kapanınca menüde kalır, run açılmaz');
  ok(W.errors.length===0,'girişte hata yok '+W.errors.join(';'));
  const Y=open(null,'en-US');await wait(30);const y=Y.document;y.getElementById('oynaB').click();y.querySelector('#weps button').click();
  ok(!y.getElementById('hik').hidden&&!TRCH.test(y.getElementById('hik').textContent),'İngilizcede çevrili');
  y.getElementById('hikG').click();ok(y.getElementById('hik').hidden&&Y.__t.mode==='play'&&Y.__t.S.hik===1,'Geç doğrudan run\'ı başlatır');
  const Z=open(null,'tr-TR');await wait(30);const z=Z.document;z.getElementById('oynaB').click();await wait(30);z.querySelector('#weps button').click();await geriGit(Z);
  ok(z.getElementById('hik').hidden&&Z.__t.mode==='menu'&&!Z.__t.S.hik,'geri tuşu hikâyeyi kapatır, görülmüş sayılmaz');
  Z.document.querySelector('#weps button').click();Z.dispatchEvent(new Z.KeyboardEvent('keydown',{code:'Escape'}));ok(z.getElementById('hik').hidden&&Z.__t.mode==='menu'&&!z.querySelector('[data-ek="silah"]').hidden,'Escape yalnız hikâyeyi kapatır');
  {const V=open(null,'tr-TR');await wait(30);V.__t.S.enGen=2;V.document.querySelector('#weps button').click();ok(V.__t.mode==='play','eskiden kazanıp rakibi sıfırlamış oyuncuya çıkmaz')}
  const D2=open('d-1200000000000-3-1ul-41796c61-abc123','tr-TR');await wait(30);D2.document.querySelector('#weps button').click();ok(D2.document.getElementById('hik').hidden&&D2.__t.mode==='play','düelloda çıkmaz');
  for(const [ad,o] of [['ileri nesilde',{rival:{w:'dalga',b:{},gen:3,hp:9000}}],['daha önce oynamış olana',{hist:[{w:'civi',b:{},win:false,t:30,gen:0,vs:'',k:''}]}]]){const V=open(null,'tr-TR');await wait(30);Object.assign(V.__t.S,o);V.document.querySelector('#weps button').click();ok(V.document.getElementById('hik').hidden&&V.__t.mode==='play',ad+' çıkmaz')}}
 console.log('Yabancı adını sorar');
 {const kimin=(t,...a)=>t.replace(/\{(\d)\}/g,(_,i)=>a[i]),SORU={tr:'Kimsin sen?',en:'Who are you?'},SOYLE={tr:'{0}... Benim de bir adım vardı. O kadar uzun süredir buradayım ki unuttum.',en:"{0}... I had a name too. I've been here so long that I forgot it."};
  // Süreler testte kısalır, sıra aynı kalır. cal: çözülen kayıtları taklit eder (sahte ses kutusunda çözücü yoktur, oyun o zaman mırıltıya döner)
  const ac=async(lang='tr-TR',{o={},aud=true,cal=false,...r}={})=>{const w=open(null,lang,aud,r);await wait(30);Object.assign(w.__t.YABS,{gel:20,oku:260,git:30});Object.assign(w.__t.S,o);w.$=i=>w.document.getElementById(i);
   if(cal)w.AudioContext.prototype.decodeAudioData=function(b,ok){w.__coz=(w.__coz||[]).concat(b.byteLength);const s={duration:.3};if(ok)ok(s);return Promise.resolve(s)};
   w.acik=()=>!w.$('yab').hidden;w.sonu=async()=>{for(let i=0;i<500&&w.acik();i++)await wait(10)};w.oyna=async()=>{w.$('oynaB').dispatchEvent(new w.Event('pointerup',{bubbles:true}));w.$('oynaB').click();await wait(60)};w.yaz=ad=>{w.$('yabA').value=ad;w.$('yabA').dispatchEvent(new w.Event('input'))};
   w.soyle=()=>w.$('yabF').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));w.kayit=()=>JSON.parse(w.localStorage.getItem('dunkuben1'));return w};
  for(const [dil,lang] of [['tr','tr-TR'],['en','en-US']]){const W=await ac(lang,{zarSay:true});const zar=W.__zar;
   ok(!W.acik(),dil+': menüde kendiliğinden açılmaz');await W.oyna();
   ok(W.acik()&&txt(W,'yabT')===SORU[dil]&&W.$('yab').dataset.e==='1'&&!W.document.querySelector('[data-ek="silah"]').hidden,dil+': Oyna\'ya basınca sorar, silah ekranı arkasında bekler: '+txt(W,'yabT'));
   ok(dil==='tr'||!TRCH.test(W.$('yab').textContent+W.$('yabA').placeholder+W.$('yab').getAttribute('aria-label')),dil+': bütün yazıları çevrili');
   ok(txt(W,'yabF').includes(dil==='tr'?'Skor listesinde bu adla görünürsün.':'appear under on the score list.')&&!W.$('yabG').disabled,dil+': adın listede görüneceği yazılmadan önce söylenir, Geç yanında durur');
   const dus=W.$('yabF').querySelector('button');ok(dus.disabled,'ad yokken düğme kapalı');W.yaz('   ');W.soyle();ok(dus.disabled&&W.$('yab').dataset.e==='1'&&!W.__t.S.name,'boşluk ad sayılmaz');
   ok(!txt(W,'yabU'),'boşken uyarmaz');for(const k of ['C',' ş ','7','C!','😅😅']){W.yaz(k);W.soyle();ok(dus.disabled&&W.$('yab').dataset.e==='1'&&!W.__t.S.name&&txt(W,'yabU')===(dil==='tr'?'En az 2 harflik bir ad yaz.':'Type a name with at least 2 letters.'),dil+': kısa ad yazılırken uyarır, söylenmez: '+k)}
   for(const k of ['Ca','Ş1','Al!','Ⅳa'])W.yaz(k),ok(!dus.disabled&&!txt(W,'yabU'),dil+': iki harf olunca uyarı gider: '+k);W.yaz('');ok(dus.disabled&&!txt(W,'yabU'),'silinince uyarı da gider');
   ok(W.$('yabU').getAttribute('role')==='status'&&txt(W,'yabF').includes(dil==='tr'?'Takma ad yeter. Skor listesinde bu adla görünürsün.':'A nickname is enough. It is the name you will appear under on the score list.'),'eski not yerinde durur');
   W.yaz(' $&<b>x ');ok(!dus.disabled,'ad yazılınca düğme açılır');W.soyle();
   ok(txt(W,'yabT')===SOYLE[dil].split('{0}').join('$&<b>x')&&!W.$('yabT').querySelector('b')&&W.$('yabF').hidden,dil+': adı düz yazıyla söyler: '+txt(W,'yabT'));
   ok(W.kayit().name==='$&<b>x'&&W.$('nick').value==='$&<b>x'&&!W.localStorage.getItem('dunkuben_sira'),'ad saklanır, Düello ekranında da odur, sahnede listeye bir şey gitmez');
   ok(W.__t.enc({w:'civi',b:{},gen:1,hp:2400}).includes('-'+Buffer.from('$&<b>x').toString('hex')),'meydan okuma bağlantısı bu adla gider');
   await W.sonu();ok(!W.acik()&&W.__t.mode==='menu','karanlığa kendiliğinden döner, silah ekranı kalır');
   await W.oyna();ok(!W.acik(),'ikinci kez çıkmaz');ok(W.__zar===zar&&!W.errors.length,'oynanış zarı atılmaz, hata yok '+W.errors.join(';'));
   W.document.querySelector('#weps button').click();ok(!W.$('hik').hidden,'ilk silahta hikâye yine gelir');W.close()}
  {const W=await ac();await W.oyna();W.$('yabG').click();ok(!W.acik()&&!W.__t.S.name&&W.kayit().yab===1,'Geç hemen kapatır, ad istemez');await W.oyna();ok(!W.acik(),'geçen oyuncuya bir daha çıkmaz');
   W.$('resetB').click();await W.oyna();ok(!W.acik(),'sıfırlamaya bir kez basmak (onaylamamak) geri getirmez');W.close()}
  // Rakip sıfırlanınca bir kez daha çıkar: kutuda oyuncunun adı durur, aynısını onaylamak hiçbir kaydı değiştirmez
  const sifirla=W=>{if(W.__t.mode!=='menu')W.$('toMenu').click();W.$('resetB').click();W.$('resetB').click()},LISTE={g:'a'.repeat(32),k:'b'.repeat(16),ad:'Listedeki',s:1},iz=W=>{const s=JSON.parse(JSON.stringify(W.__t.S));delete s.yabT;delete s.hik;return JSON.stringify([s,W.__t.T])};
  for(const [dil,lang,boy] of [['tr','tr-TR','25072,69166'],['en','en-US','19687,64408']]){
   const o={name:'Can',yab:'Can',hik:1,enGen:4,omur:{a:84},pel:{k:'gok',v:{gok:50}},rival:{w:'dalga',b:{zehir:2},gen:3,hp:9000},hist:[{w:'civi',b:{},win:true,t:300,gen:3,vs:'',k:''}]},W=await ac(lang,{cal:true,zarSay:true,o});W.__now=5;
   W.__t.T.liste={...LISTE};W.__t.T.oto=1;W.localStorage.setItem('dunkuben_sira',JSON.stringify(W.__t.T));
   await W.oyna();ok(!W.acik(),dil+': sıfırlamadan çıkmaz');sifirla(W);const once=iz(W),zar=W.__zar,b=W.$('yabF').querySelector('button');
   ok(!W.__t.S.rival.gen&&W.__t.S.enGen===4&&W.__t.kalan()===34&&W.__t.pel().k==='gok'&&W.__t.S.name==='Can',dil+': sıfırlamak açılmış olanı kapatmaz, ad kalır');
   await W.oyna();ok(W.acik()&&txt(W,'yabT')===SORU[dil]&&W.__t.AUD.fx.yab===1,dil+': sıfırlayınca Yabancı yeniden sorar, kaydı çalar');
   ok(W.$('yabA').value==='Can'&&!b.disabled&&b.textContent===(dil==='tr'?'Onayla':'Confirm')&&txt(W,'yabNot').startsWith(dil==='tr'?'Adın hazır.':'Your name is ready.'),dil+': ad kutuda hazır, olduğu gibi onaylanır: '+txt(W,'yabNot'));
   W.yaz('Cem');ok(b.textContent===(dil==='tr'?'Söyle':'Tell him')&&txt(W,'yabNot').includes('Listedeki')&&(dil==='tr'||!TRCH.test(txt(W,'yabNot'))),dil+': ad değişirse listedeki adın kaldığını söyler: '+txt(W,'yabNot'));
   W.yaz('');ok(b.disabled,'boş ad onaylanmaz');W.yaz('Can');ok(!b.disabled,'eski ada dönünce yine onaylanır');
   W.soyle();await wait(30);ok(txt(W,'yabT')===SOYLE[dil].replace('{0}','Can')&&W.__t.AUD.fx.yab===2&&W.__coz.join()===boy,dil+': adı söyler, yanıtın kaydı da çalar: '+W.__coz.join());
   await W.sonu();ok(iz(W)===once&&W.__zar===zar&&W.kayit().name==='Can'&&W.kayit().yab==='Can',dil+': aynı adı onaylamak kayda, listeye ve zara dokunmaz');
   await W.oyna();ok(!W.acik(),dil+': sıfırlama başına bir kez çıkar');W.document.querySelector('#weps button').click();ok(W.$('hik').hidden&&W.__t.mode==='play'&&!W.errors.length,dil+': görülmüş hikâye geri gelmez, run başlar '+W.errors.join(';'));
   W.__t.G.quit=true;W.__t.finish(false);sifirla(W);await W.oyna();ok(W.acik()&&W.$('yabA').value==='Can',dil+': yeniden sıfırlayınca yine çıkar');W.close()}
  {const W=await ac('tr-TR',{o:{name:'Gercek Ad',yab:1}});sifirla(W);await W.oyna();W.soyle();W.$('yabG').click();ok(W.__t.S.name==='Gercek Ad'&&W.__t.S.yab===1,'Düello ekranında yazılan adı onaylamak onu listeye adaylamaz');
   sifirla(W);await W.oyna();W.yaz('Rumuz');ok(txt(W,'yabNot')==='Takma ad yeter. Skor listesinde bu adla görünürsün.','listede olmayan adını değiştirirken listede görüneceğini okur');W.soyle();W.$('yabG').click();ok(W.__t.S.name==='Rumuz'&&W.__t.S.yab==='Rumuz'&&W.$('nick').value==='Rumuz','değiştirilen ad saklanır');
   sifirla(W);await W.oyna();W.yaz('Baska');W.$('yabG').click();ok(W.__t.S.name==='Rumuz'&&!W.kayit().yabT,'Geç adı olduğu gibi bırakır');await W.oyna();ok(!W.acik(),'Geç diyene o sıfırlamada bir daha çıkmaz');W.close()}
  {const W=await ac('tr-TR',{o:{name:'Z',yab:1,mute:true},cal:true});sifirla(W);await W.oyna();ok(W.acik()&&!W.$('yabF').querySelector('button').disabled&&!txt(W,'yabU'),'tek harflik eski ad da değiştirilmeden onaylanır');W.soyle();ok(txt(W,'yabT').startsWith('Z... ')&&W.__t.S.name==='Z'&&!W.__coz&&!W.__t.AUD.fx.yab,'ses kapalıyken sahne sessizce, yazıyla gelir');W.close()}
  {const W=await ac('tr-TR',{o:{yab:1,enGen:2}});sifirla(W);await W.oyna();ok(W.acik()&&!W.$('yabA').value&&W.$('yabF').querySelector('button').disabled,'adı olmayana kutu boş gelir');W.close()}
  {const W=await ac('tr-TR',{o:{name:'Can',yab:'Can'}});sifirla(W);W.$('snzA').click();await wait(60);ok(!W.acik(),'sınırsız modda çıkmaz');W.$('leave').click();await wait(30);W.$('geriB').click();await wait(60);await W.oyna();ok(W.acik(),'asıl oyuna basınca çıkar');
   W.location.hash='d-1200000000000-3-1ul-41796c61-abc123';await wait(80);ok(!W.acik()&&W.__t.D&&W.__t.S.yabT===1,'düello onu kapatırsa görülmüş sayılmaz');W.close()}
  {const W=await ac();W.$('oynaB').click();W.$('yabG').click();ok(!W.acik(),'daha konuşmadan geçilebilir');await wait(60);ok(!W.acik()&&!txt(W,'yabT'),'geçilince sonradan konuşmaz');W.close()}
  {const W=await ac();await W.oyna();W.yaz('Can');W.soyle();W.$('yabG').click();ok(!W.acik()&&W.__t.S.name==='Can','Devam beklemeden kapatır, ad kalır');W.close()}
  {const W=await ac();await W.oyna();W.$('yabA').dispatchEvent(new W.KeyboardEvent('keydown',{code:'Escape',bubbles:true}));ok(!W.acik()&&W.__t.mode==='menu'&&!W.document.querySelector('[data-ek="silah"]').hidden,'Escape kutudayken de kapatır, silah ekranında kalır');W.close()}
  {const W=await ac();await W.oyna();await geriGit(W);ok(!W.acik()&&W.__t.mode==='menu'&&!W.document.querySelector('[data-ek="silah"]').hidden&&W.kayit().yab===1,'telefonun geri tuşu yalnız sahneyi kapatır');W.close()}
  {const W=await ac();await W.oyna();W.location.hash='d-1200000000000-3-1ul-41796c61-abc123';await wait(80);ok(!W.acik()&&W.__t.D&&!W.__t.S.yab,'sahne açıkken gelen düello onu kapatır, görülmüş sayılmaz');W.document.querySelector('#weps button').click();ok(W.__t.mode==='play','düello beklemeden başlar');W.close()}
  for(const [ad,o] of [['adı olana',{name:'Ali'}],['daha önce oynamış olana',{hist:[{w:'civi',b:{},win:false,t:30,gen:0,vs:'',k:''}]}],['ileri nesilde',{rival:{w:'dalga',b:{},gen:3,hp:9000}}],['kazanıp sıfırlamış olana',{enGen:2}]]){const W=await ac('tr-TR',{o});await W.oyna();ok(!W.acik(),ad+' çıkmaz');W.close()}
  {const W=await ac();W.__bot=true;await W.oyna();ok(!W.acik(),'botta çıkmaz');W.close()}
  // Ses
  for(const [lang,soru,yanit] of [['tr-TR',25072,69166],['en-US',19687,64408]]){
   const W=await ac(lang,{cal:true});W.__now=5;await W.oyna();
   ok(W.__t.AUD.fx.yab===1&&!W.__t.AUD.fx.hece,lang+' kayıt çalar, mırıltı çalmaz');
   W.yaz('Can');W.soyle();await wait(30);
   ok(W.__t.AUD.fx.yab===2&&W.__coz.join()===soru+','+yanit,lang+' yalnız seçilen dilin iki kaydı çözülür: '+W.__coz.join());
   await W.sonu();ok(!W.acik()&&!W.errors.length,lang+' kayıt bitince kapanır');W.close()
  }
  for(const lang of ['tr-TR','en-US']){const W=await ac(lang);W.__now=5;await W.oyna();await wait(80);ok(W.__t.AUD.fx.hece>0&&!W.__t.AUD.fx.yab&&!W.__coz&&!W.errors.length,lang+' kayıt çözülemezse mırıltı konuşur');W.close()}
  {const W=await ac('en-US',{cal:true,o:{mute:true}});await W.oyna();ok(!W.__coz&&!W.__t.AUD.fx.yab&&!W.__t.AUD.fx.hece,'sessizken Yabancı kaydı çözülmez ve ses çıkarmaz');W.close()}
  {const W=await ac('en-US');W.__now=5;await W.oyna();W.yaz('Can');W.soyle();Object.defineProperty(W.document,'hidden',{value:true,configurable:true});W.document.dispatchEvent(new W.Event('visibilitychange'));const n=W.__t.AUD.fx.hece;for(let i=0;i<20;i++){W.__now+=1;await wait(10)}ok(W.__t.AUD.fx.hece===n,'sekme gizlenince mırıltı susar');W.close()}
  {const W=await ac();await W.oyna();const bas=i=>{const e=new W.MouseEvent('mousedown',{bubbles:true,cancelable:true});W.$(i).dispatchEvent(e);return e.defaultPrevented};ok(bas('yabG')&&!bas('yabA'),'düğmeye basmak kutunun odağını almaz, klavye dokunuşun altından kaymaz');W.close()}
  {const W=await ac('tr-TR',{cal:true,o:{mute:true}});await W.oyna();W.yaz('Can');W.soyle();await W.sonu();ok(!W.acik()&&!W.__t.AUD.fx.hece&&!W.errors.length,'sessizde de aynı akış biter');W.close()}
  {const W=await ac('tr-TR',{aud:false});await W.oyna();W.yaz('Can');W.soyle();await W.sonu();ok(!W.acik()&&W.__t.S.name==='Can'&&!W.errors.length,'ses hiç yokken de akış biter');W.close()}}
 console.log('Bitiş ekranından listeye katılma');
 {const son=async(w,f)=>{f(w.__t);await wait(1200)},ol=t=>{t.start('civi');t.G.dmg.silah=5e3;t.G.ist.vur.silah=5e3;t.G.p.inv=0;t.hurt(1e5,'Yürüyen')},dus=w=>w.document.getElementById('eLB'),gor=w=>!!dus(w)&&!dus(w).hidden;
  for(const [dil,ad] of [['tr-TR','Skorunu listeye ekle'],['en-US','Add your score to the list']]){const W=open(null,dil),$=i=>W.document.getElementById(i),t=W.__t;await wait(30);Object.assign(t.S,{name:'Can',yab:'Can'});W.localStorage.setItem('dunkuben_sira','{"oto":1}');await son(W,ol);
   ok(gor(W)&&dus(W).textContent===ad&&$('eL').hidden,'listede olmayana skorun yanında çıkar: '+dus(W)?.textContent);
   dus(W).click();ok(!$('eL').hidden&&!gor(W)&&$('eLN').value==='Can'&&txt(W,'eLO')===txt(W,'topOk')&&txt(W,'eLO').length>60,'form Yabancı\'ya söylenen adı ve Sıralama ekranının onay yazısını gösterir');
   ok(!W.__t.T.liste,'form açılınca hiçbir şey kaydedilmez');ok(dil==='tr-TR'||!TRCH.test($('eL').textContent+$('eLN').getAttribute('aria-label')),'form çevrili');
   $('eLV').click();ok($('eL').hidden&&gor(W),'Vazgeç düğmeyi geri getirir');W.close()}
  {const W=open(null,'tr-TR'),$=i=>W.document.getElementById(i),t=W.__t;await wait(30);Object.assign(t.S,{name:'Gercek',yab:1});await son(W,ol);dus(W).click();ok($('eLN').value==='','Düello ekranında yazılmış ad önerilmez');W.close()}
  {const W=open(null,'tr-TR'),t=W.__t;await wait(30);W.localStorage.setItem('dunkuben_sira',JSON.stringify({liste:{g:'a'.repeat(32),k:'b'.repeat(16),s:1},bekle:[]}));await son(W,ol);ok(!gor(W)&&txt(W,'eK').includes('Skor'),'listede olana çıkmaz');W.close()}
  {const W=open(null,'tr-TR'),t=W.__t;await wait(30);await son(W,ol);ok(gor(W),'önce çıkıyor');t.start('civi');W.document.getElementById('pauseB').click();birakIki(W);await wait(400);ok(!gor(W),'bırakılan run\'da çıkmaz');W.close()}
  {const W=open(null,'tr-TR'),t=W.__t;await wait(30);await son(W,ol);t.ilkBasla('civi',t.ilkD());await son(W,()=>{t.G.ist.vur.silah=9e3;t.G.p.inv=0;t.hurt(1e5,'Yürüyen')});ok(t.G.rv.ilk&&!gor(W),'alıştırma dövüşünde çıkmaz');W.close()}}
 console.log('Yabancı ilk run\'da kısacık görünür');
 {const TUM={yuru:1,damla:1,can:1,halka:1,yokla:1,final:1,oto:1},hazir=async(lang,o)=>{const w=open(null,lang,true,o);await wait(30);w.__t.S.tips={...TUM};w.__t.start('civi');return w},alt=w=>w.document.getElementById('soz').hidden?'':txt(w,'soz').trim();
  // sn saniye oynatır; Yabancı göründüğü kare sayısını döndürür.
  const oyna=(w,sn)=>{const t=w.__t;let n=0;for(let i=0;i<Math.round(sn*60)&&!t.G.over;i++){const G=t.G;G.p.hp=G.p.max;G.xp=0;t.step(1/60);if(G.goz)n++;t.draw()}return n};
  const gec=(w,at,gordu)=>{if(!gordu)delete w.__t.S.tips.goz;w.__t.start('civi');w.__t.G.t=at||44.9;return oyna(w,7)};
  const Q=await hazir('tr-TR'),t=Q.__t;let G=t.G;G.t=44.5;ok(oyna(Q,.4)===0,'45. saniyeden önce görünmez');
  oyna(Q,1.5);G=t.G;ok(G.goz&&alt(Q).startsWith('Yabancı:')&&alt(Q).endsWith(t.SOZ.goz.yab[0]),'45. saniyede görünür ve konuşur: '+alt(Q));
  ok(!G.E.includes(G.goz)&&!G.E.some(e=>e.boss)&&!G.boss&&!G.vis&&Q.document.getElementById('bossbar').hidden,'yalnızca görüntüdür: sürüde yeri yok, can çubuğu açılmaz');
  {const u=dist2(G.goz,G.p);ok(u>90&&u<220,'oyuncunun yakınında, üstünde değil ('+Math.round(u)+')');G.p.x=G.p.y=40;oyna(Q,.2);ok(dist2(G.goz,G.p)<220&&G.goz.x>=30&&G.goz.y>=30&&Number.isFinite(G.goz.x),'oyuncu uzaklaşınca ekrandan çıkmaz, haritada kalır')}
  {const p=G.p;G.E=[];G.F=[];G.zone=[];G.sky=[];p.inv=0;p.x=G.goz.x;p.y=G.goz.y;p.hp=50;t.step(1/60);ok(p.hp===50,'dokununca can gitmez')}
  oyna(Q,5);ok(!t.G.goz&&t.G.t<60&&alt(Q)==='','60. saniyedeki sürüden önce kaybolur ('+t.G.t.toFixed(1)+')');ok(oyna(Q,20)===0,'aynı run\'da bir kez görünür');
  const run=o=>{t.S.hist=[{w:'civi',b:{},win:false,t:30,gen:0,vs:'',k:'',...o}]};
  ok(t.S.tips.goz===1&&gec(Q,0,1)===0,'gören oyuncuya bir daha görünmez');
  delete t.S.tips.goz;t.start('civi');t.G.t=44.9;oyna(Q,1);{const g=!!t.G.goz;t.G.p.inv=0;t.G.p.hp=1;t.hurt(1e4,'Yürüyen');ok(g&&t.G.over&&t.S.hist[0].t>=45&&gec(Q,0,1)>200,'sözünü duymadan ölen, sonraki run\'da yine görür')}
  run({});ok(gec(Q)>200,'45. saniyeden önce ölen, sonraki run\'da görür');
  run({t:80});ok(gec(Q)===0,'yenilikten önce epey oynamış olana çıkmaz');
  run({t:300,vs:'Ayla'});ok(gec(Q)>200,'düello geçmişi ilk run\'dan saymaz');
  t.S.hist=[];t.S.rival={w:'dalga',b:{buz:1},gen:1,hp:3000};ok(gec(Q)===0,'rakip dünkü sen olunca görünmez');t.S.rival={...t.FIRST};
  ok(gec(Q,150)===0,'zamanı geçtiyse sonradan çıkmaz');
  delete t.S.tips.goz;t.start('civi');t.G.t=44.9;t.G.tip='x';t.G.tt=3;oyna(Q,2);ok(!t.G.goz&&t.G.tip,'ekrandaki ipucunun bitmesini bekler');oyna(Q,2.5);ok(t.G.goz&&t.G.tip===''&&alt(Q),'ipucu bitince görünür, sözü ipucuyla çakışmaz');
  const F=open('d-1200000000000-3-1ul-41796c61-abc123','en-US',true);await wait(30);F.__t.S.tips={...TUM};ok(F.__t.D&&gec(F)===0,'düelloda görünmez');
  const E=await hazir('en-US');E.__t.G.t=44.9;oyna(E,1.5);ok(alt(E).startsWith('Stranger:')&&/Hang on/.test(alt(E))&&!TRCH.test(alt(E)),'İngilizcesi var: '+alt(E));
  // Oynanış zarı: aynı kareler Yabancı varken ve yokken aynı sayıda zar atar
  const zar=async g=>{const w=await hazir('tr-TR',{zarSay:true});if(!g)w.__t.S.hist=[{t:99}];w.__t.G.t=45;const z=w.__zar;let n=0;for(let i=0;i<320;i++){w.__t.goz(1/60);if(w.__t.G.goz)n++}return[w.__zar-z,n]};
  const [z1,n1]=await zar(true),[z0,n0]=await zar(false);ok(n1>200&&n0===0&&z1===0&&z0===0,'oynanışın zarını atmaz');
  t.S.tips.goz=1;t.S.hist=[];Q.document.getElementById('resetB').click();Q.document.getElementById('resetB').click();ok(!t.S.tips.goz,'rakibi sıfırlayınca yeniden görünür');
  ok(Q.errors.length+E.errors.length+F.errors.length===0&&!t.AUD.err,'Yabancı görünürken sayfa hatası yok '+Q.errors.concat(E.errors,F.errors).join(';'))}
 console.log('Alt çubukta bekleme ve birikim');
 // Concept by Fırat Yıldırım | Developed with ChatGPT
 for(const lang of ['tr-TR','en-US']){
  const w=open(null,lang,false,{zarSay:true}),t=w.__t,c=w.document.getElementById('chips'),el=k=>c.querySelector('[data-guc="'+k+'"]'),
   deger=k=>el(k)?.querySelector('b')?.textContent,pay=k=>Number(el(k).style.getPropertyValue('--pay')),aktif=k=>el(k).classList.contains('hazir'),
   kur=(b={},silah='civi')=>{t.S.ar='meydan';t.D=null;t.start(silah);const g=t.G;Object.assign(g.b,b);g.spawn=g.cd=1e6;g.visDone=true;t.take('can');return g},
   dusman=(g,d)=>{const e={x:g.p.x+d,y:g.p.y,k:'dev',r:18,hp:1000,max:1000,sp:0,d:0,xp:0,cd:99,id:999,h:{}};g.E.push(e);return e},
   ilerle=n=>{for(let i=0;i<n;i++)t.step(1/60);t.draw()};
  t.S.bul=[];let g=kur({buz:3,cam:3});ok(!el('kis'),'gizli birleşim otomatik seçimle görünmez');
  t.S.bul=[...t.GIZLI];g=kur({buz:3,cam:3});g.p.hp=40;ilerle(1);
  const once=el('kis');ok(deger('kis')==='12'&&!aktif('kis')&&pay('kis')===0,lang+' sayaç yalnızca sayı gösterir');
  g.p.hp=g.p.max;ilerle(360);ok(el('kis')===once&&deger('kis')==='6'&&pay('kis')===.5,'altı saniyede aynı etikette yarım dolum');
  const zar=w.__zar,icerik=c.innerHTML;t.draw();t.draw();ok(w.__zar===zar&&icerik===c.innerHTML,'oyun saati ilerlemezken sayaç ve oynanış zarı sabit');
  ilerle(330);ok(deger('kis')===(lang==='tr-TR'?'0,5':'0.5'),lang+' son saniye onda bir duyarlıkla görünür');
  ilerle(31);ok(aktif('kis')&&deger('kis')==='✓'&&pay('kis')===1,'hazır olduğunda süre kalkar');
  g=kur({kalkan:3,diken:3,zincir:3,sabit:3});ilerle(1);t.hurt(5,'Yürüyen');t.draw();
  const kalkan=['kalkan','kirpi','gok'];ok(kalkan.every(k=>!aktif(k)&&deger(k)==='9'),'kalkan kırılınca iki birleşim birlikte söner');
  g.p.still=1;dusman(g,150);ilerle(1);
  ok(kalkan.every(k=>pay(k)===pay('kirpi')&&pay(k)>.05)&&g.prT>0&&!deger('paraton'),'Paratoner sayaç göstermeden kalkanı ve birleşimleri hızlandırır');
  g.shT=.01;ilerle(1);ok(kalkan.every(aktif),'kalkan dönünce iki birleşim hazır');
  g=kur({kalkan:1});ilerle(1);t.hurt(5,'Yürüyen');ilerle(60);t.take('kalkan');
  ok(deger('kalkan')==='16'&&Math.abs(pay('kalkan')-1/17)<.001,'seviyesi artan kalkanın süren dolumu sıçramaz');
  g=kur({vampir:3,patlama:3});g.kan=7.99;t.draw();ok(!aktif('kan')&&deger('kan')==='7/40','Kan Bombası eşiğin altında hazır görünmez');
  g.kan=8;t.draw();ok(aktif('kan')&&pay('kan')===.2&&el('kan').style.getPropertyValue('--esik')==='20%','patlama eşiği dolumla aynı yerde');
  g.kan=24;t.draw();ok(aktif('kan')&&deger('kan')==='24/40'&&pay('kan')===.6,'Kan Bombası gerçek miktarı ve oranı gösterir');
  t.hurt(5,'Yürüyen');t.draw();ok(!aktif('kan')&&deger('kan')==='4/40','patlamadan sonra yalnızca harcanan miktar eksilir');
  const sade=['ayna','kirik','salon','ikiz','sabit','paraton','ucuz','ordu','hirs','zincir','girdap','hortum','suru'];
  g=kur(Object.fromEntries(Object.keys(t.UP).map(k=>[k,3])));
  const sayaclar=()=>[...c.querySelectorAll('.olcer')].map(e=>e.dataset.guc).sort().join();
  ok(sayaclar()==='gok,kalkan,kan,kirpi,kis',lang+' yalnızca beş güçte gösterge var');
  const etiketler=sade.map(k=>el(k)?.outerHTML),zar0=w.__zar;
  Object.assign(g,{ayT:.8,tw:.6,prT:.5,st:7,vk:4,hits:8,sk:2});g.p.still=.2;t.draw();
  sade.forEach((k,i)=>{const e=el(k);
   ok(e&&e.textContent.trim()&&!e.matches('.olcer,.hazir')&&!e.querySelector('b')&&!e.style.getPropertyValue('--pay')&&e.outerHTML===etiketler[i],lang+' sade etiket değişmez '+k)});
  ok(w.__zar===zar0,lang+' dolum ve sade etiketler oynanış zarını tüketmez');
  const gizliAdlar=t.GIZLI.map(k=>el(k).firstChild.textContent.trim());
  t.S.bul=[];t.take('can');t.draw();
  ok(t.GIZLI.every((k,i)=>!el(k)&&!c.textContent.includes(gizliAdlar[i]))&&sayaclar()==='kalkan,kan,kirpi',lang+' keşfedilmemiş birleşimlerin isimleri ve göstergeleri gizli');
  g=kur({ikiz:2,zehir:3,salgin:3,kumar:3,sekme:3},'testere');t.draw();
  ok(el('varyant')&&el('ikramiye')&&!c.querySelector('.olcer')&&!el('kis')&&!el('kirpi'),'yeni turda eski etiket yok, şansa ve hedefe bağlı güçlerde sahte süre yok');
  ok(!w.errors.length,lang+' alt çubukta sayfa hatası yok '+w.errors.join(';'));w.close()}
 console.log('Güç birleşimleri');
 {const Q=open(null,'tr-TR'),t=Q.__t,B=t.BIR,d=Q.document,$=i=>d.getElementById(i),es=(k,n=3)=>Object.fromEntries(B[k].es.map(q=>[q,n]));
  const kur=(b={},rb={},w='civi',final)=>{t.S.ar='meydan';t.S.rival={w:'civi',b:rb,hp:5000,gen:1};t.start(w);const G=t.G;Object.assign(G.b,b);G.spawn=1e9;G.magN=99;G.visDone=true;G.cd=1e9;t.inp.x=t.inp.y=0;if(final){G.t=G.run;t.step(1/60);G.boss.cd=1e9}return G},dusman=(G,x,ex)=>{const e={x:G.p.x+x,y:G.p.y,k:'dev',r:20,hp:1e6,max:1e6,sp:0,d:0,xp:1,cd:99,id:++G.id,h:{},...ex};G.E.push(e);return e},git=(G,sn,f)=>{for(let i=0;i<sn*60;i++){G.spawn=1e9;G.cd=1e9;G.xp=0;if(f)f(i);t.step(1/60)}};
  const ikili=Object.keys(B).filter(k=>!B[k].bir),uclu=Object.keys(B).filter(k=>B[k].tek),dortlu=Object.keys(B).filter(k=>B[k].bir&&!B[k].tek);
  ok(ikili.length===9&&ikili.every(k=>B[k].es.length===2&&B[k].es.every(q=>t.UP[q])&&t.UYUM.some(u=>B[k].es.every(q=>u.includes(q)))),'her ikili birleşim iki gerçek güçten oluşur, uyum listesinde de vardır');
  ok(new Set(ikili.flatMap(k=>B[k].es)).size===18,'bir güç yalnızca bir ikili birleşimin eşidir');
  ok(uclu.join()==='ordu,salon'&&uclu.every(k=>{const q=B[k];return!t.GIZLI.includes(k)&&q.bir.length===1&&ikili.includes(q.bir[0])&&!t.GIZLI.includes(q.bir[0])&&q.tek.length===1&&!ikili.some(i=>B[i].es.includes(q.tek[0]))&&q.es.join()===[...B[q.bir[0]].es,...q.tek].join()&&t.UYUM.some(u=>u.includes(q.tek[0])&&q.es.some(e=>e!==q.tek[0]&&u.includes(e)))}),'üçlü birleşim, görünen bir birleşimin üstüne başka hiçbir eşi olmayan bir güç ister');
  ok(dortlu.length===1&&dortlu.every(k=>t.GIZLI.includes(k)&&B[k].bir.length===2&&B[k].bir.every(q=>ikili.includes(q)&&!t.GIZLI.includes(q))&&new Set(B[k].es).size===4&&B[k].es.join()===B[k].bir.flatMap(q=>B[q].es).join()&&B[k].es.every(q=>!t.ACIL[q])),'birleşimlerin birleşimi gizlidir, dört ayrı güç ister');
  let G=kur();ok(Object.keys(B).every(k=>{G.b={...es(k),[B[k].es[1]]:2};const y=t.bir(k);G.b=es(k);return!y&&t.bir(k)}),'güçlerin hepsi 3 olunca açılır, 2 yetmez');
  // Kirpi: kalkan hazırken yakındakine değer, kırılınca fırlar
  const kirpi=n=>{const G=kur({kalkan:3,diken:n});G.sh=true;dusman(G,60);git(G,1);const don=G.dmg.diken||0;G.B=[];G.p.inv=0;t.hurt(5,'Yürüyen');return[don,G.B.filter(b=>b.src==='diken').length,G.p.hp]};
  let a=kirpi(3),b=kirpi(2);ok(a[0]>0&&a[1]===t.GUC.kirpi.n&&a[2]===100&&!b[0]&&!b[1],'Kirpi: dikenler kalkanın çevresinde vurur, kalkan kırılınca saçılır');
  // Ateş Hortumu
  const hortum=n=>{const G=kur({girdap:3,iz:n});G.vk=99;const o=dusman(G,200,{k:'yuru',hp:1});dusman(G,230);t.hit(o,9,'silah');git(G,1);return G.dmg.iz||0};
  ok(hortum(3)>0&&!hortum(2),'Ateş Hortumu: girdap çektiğini yakar');
  // Paratoner: yalnız durunca, menzildekine
  const par=(n,yuru,uz=150)=>{const G=kur({zincir:3,sabit:n});const e=dusman(G,uz);git(G,2,i=>{t.inp.x=yuru?(i%2?1:-1):0;e.x=G.p.x+uz;e.y=G.p.y});t.inp.x=0;return G.dmg.zincir||0};
  ok(par(3)>0&&!par(3,true)&&!par(2)&&!par(3,false,400),'Paratoner: durunca yakındakine yıldırım iner, yürürken ve uzağa inmez');
  // Kaldırılan Trafo'nun üç gücü (Zincir, Siper, Çoğalma) eskiden açardı: artık yalnız Paratoner açılır, Çoğalma yıldırıma hiçbir şey katmaz
  {const U={zincir:3,sabit:3,cok:3},yildirim=b=>{const G=kur(b),e=dusman(G,150),yan=dusman(G,150,{y:G.p.y+80}),uzak=dusman(G,270),D=[];let o=0;git(G,6,()=>{e.x=yan.x=G.p.x+150;e.y=G.p.y;yan.y=e.y+80;uzak.x=G.p.x+270;uzak.y=G.p.y;const v=G.prT||0;if(v>o+.1)D.push(G.t);o=v});t.draw();return[D.slice(1).every((q,i)=>Math.abs(q-D[i]-t.GUC.paraton.ara)<.03)&&D.length>5,uzak.hp===1e6,Object.keys(B).filter(t.bir).join()]};
   const y3=yildirim(U),y2=yildirim({...U,cok:2});ok(!('trafo' in B)&&Object.keys(B).filter(k=>B[k].es.includes('cok')).join()==='salon'&&y3.join()===y2.join()&&y3.join()==='true,true,paraton','Çoğalma 3 ile de Paratoner aynı kalır: sıklığı, menzili ve açılan birleşim '+[y3,y2].join(' | '))}
  // Üçüz: her silahta ikinci gölge; hasar alınca gider, kalkanın tuttuğu darbe götürmez
  let kotu='';for(const w of t.WK){const tek=(()=>{const G=kur({ikiz:3,hirs:2},{},w);const e=dusman(G,60);G.st=30;git(G,3.5,i=>{e.x=G.p.x+(w==='testere'?45:60);e.y=G.p.y});return G.twin2?1e9:G.dmg.ikiz})();
   const G=kur({ikiz:3,hirs:3},{},w);const e=dusman(G,60);G.st=t.GUC.ucuz.st-1;git(G,.5);const once=!!G.twin2;G.st=t.GUC.ucuz.st;git(G,3,i=>{e.x=G.p.x+(w==='testere'?45:60);e.y=G.p.y});const var_=!!G.twin2,iki=G.dmg.ikiz;G.sh=true;G.p.inv=0;t.hurt(5,'Yürüyen');git(G,.05);const kal=!!G.twin2;G.sh=false;G.p.inv=0;t.hurt(5,'Yürüyen');git(G,.05);if(once||!var_||!kal||G.twin2||!(iki>tek*1.2))kotu+=w+' '+[once,var_,kal,!!G.twin2,Math.round(iki),Math.round(tek)]+'; '}
  ok(!kotu,'Üçüz: vurulmadan öldürünce ikinci gölge çıkar ve vurur, hasar alınca gider '+kotu);
  // Kara Kış: can azalınca çevre donar, gelen mermi kırılır; bekleme süresi dolmadan yinelenmez, uzaktaki donmaz
  const kis=(n,can,sn=.1,uz=200)=>{const G=kur({buz:3,cam:n}),e=dusman(G,uz),T=[];let f={x:G.p.x+90,y:G.p.y,vx:-1,vy:0,d:5,life:9,r:6};G.F=[f];G.p.hp=can;git(G,sn,()=>{G.p.hp=can;G.p.inv=1;if(e.fz>0&&!T.v)T.push(G.t);T.v=e.fz>0});t.draw();return{don:T.length,kir:!G.F.includes(f),v:G.dmg.buz||0}};
  a=kis(3,40);ok(a.don===1&&a.kir&&a.v>0&&[kis(2,40),kis(3,60)].every(o=>!o.don&&!o.kir&&!o.v)&&!kis(3,40,.1,600).don,'Beşinci birleşim: can azalınca çevre donar, mermiler kırılır, uzaktaki donmaz');
  ok(kis(3,40,t.GUC.kis.ara-1).don===1&&kis(3,40,t.GUC.kis.ara+1).don===2,'Beşinci birleşim: bekleme süresi dolunca yinelenir');
  {const G=kur({buz:3,cam:3},{},'civi',true);G.p.hp=40;G.boss.x=G.p.x+200;G.boss.y=G.p.y;git(G,.1);ok(G.boss.fz>1&&G.ist.vur.buz>0,'Beşinci birleşim: rakibi de kısa süre dondurur, hasarı istatistikte buz satırına yazılır')}
  // Varyant: zehirli dokunduğuna bulaştırır, rakipte zehir sertleşir, rakibin yakınında zehirlenirsin
  {const yay=n=>{const G=kur({zehir:3,salgin:n}),a=dusman(G,60,{k:'yuru',hp:1e6}),b=dusman(G,60,{k:'yuru',hp:1e6});a.po=18;a.pt=9;git(G,.3,()=>{b.x=a.x+10;b.y=a.y});return b.po>0};ok(yay(3)&&!yay(2),'Varyant: zehir dokunduğuna bulaşır');
   const G=kur({zehir:3,salgin:3},{},'civi',true);G.boss.po=18;G.boss.pt=99;git(G,4,()=>{G.cd=1e9;G.boss.cd=1e9;G.p.hp=100});ok(G.boss.mu>.3&&G.boss.mu<=t.GUC.varyant.tavan,'Varyant: rakipte zehir giderek sertleşir '+G.boss.mu);
   const r=(n,uz)=>{const G=kur({},{zehir:3,salgin:n},'civi',true);git(G,.2,()=>{G.boss.cd=G.boss.sx=1e9;G.boss.x=G.p.x+uz;G.boss.y=G.p.y;G.p.po=Math.min(G.p.po||0,t.RGUC.varyant.po);G.F=[];G.zone=[]});return G.p.po>0};ok(r(3,60)&&!r(2,60)&&!r(3,200),'rakibin Varyant\'ı: yalnız yakınında zehirlenirsin')}
  // Varyant: sana değen yaratık, tükürüğü tutan Tükürücü ve vuran rakip de zehirlenir; Salgın 2 iken, uzaktakine ve ıskalayan tükürüğün sahibine olmaz
  {const Q=t.GUC.varyant,kr=(n,rb,w,final)=>{const G=kur({zehir:3,salgin:n},rb,w,final);G.p.hp=G.p.max=1e6;return G},
    deg=(n,uz,ex)=>{const G=kr(n),e=dusman(G,uz,{k:'yuru',hp:1e6,d:5,...ex});t.step(1/60);return e},
    tuk=(n,yan,sh)=>{const G=kr(n),e=dusman(G,150,{k:'tukur',r:13,cd:0,d:5});G.sh=!!sh;git(G,2,i=>{if(yan&&i===2)G.p.y+=90});return[e.po>0,G.p.hp<1e6]};
   const e=deg(3,25);ok(e.po===Q.deg&&Math.abs(e.pt-Q.sure)<.1&&!e.zs&&!(deg(2,25).po>0)&&!(deg(3,80).po>0),'Varyant: sana değen zehirlenir, uzaktaki zehirlenmez '+[e.po,e.pt]);
   ok(deg(3,25,{po:24,pt:1}).po===24&&deg(3,25,{po:2,pt:1}).po===Q.deg,'Varyant: az zehri tamamlar, çok zehri azaltmaz');
   ok(deg(3,25,{fz:2}).po>0&&deg(3,25,{k:'fitil'}).po>0,'Varyant: donmuş yaratık ve Fitilli de değince zehirlenir');
   ok(tuk(3).join()==='true,true'&&tuk(2).join()==='false,true'&&tuk(3,true).join()==='false,false','Varyant: tükürüğü sana değen Tükürücü zehirlenir, ıskalayan zehirlenmez '+[tuk(3),tuk(2),tuk(3,true)].join(' | '));
   ok(tuk(3,false,true).join()==='true,false','Varyant: kalkanın tuttuğu tükürüğün sahibi de zehirlenir');
   const rak=(n,ne)=>{const G=kr(n,{},'civi',true),b=G.boss;b.x=G.p.x+300;b.y=G.p.y;G.p.inv=0;ne(G,b);return b.po||0};
   const mer=(G,b)=>{G.F=[{x:G.p.x+4,y:G.p.y,vx:-1,vy:0,d:5,life:1,r:6,boss:1,b:0}];b.cd=b.sx=1e9;t.step(1/60)},yil=()=>t.hurt(5,'Yıldırım');
   ok(rak(3,mer)>0&&!rak(2,mer)&&!rak(3,yil),'Varyant: sana vuran rakip zehirlenir, arenanın yıldırımı kimseyi zehirlemez '+[rak(3,mer),rak(2,mer),rak(3,yil)]);
   const mu=(n,kac,once)=>{let m;rak(n,(G,b)=>{b.mu=once||0;b.hp=b.max=1e7;for(let i=0;i<kac;i++){G.p.inv=0;mer(G,b)}m=b.mu||0});return m};
   ok(Math.abs(mu(3,1)-Q.vur)<.02&&mu(3,2)>mu(3,1)+Q.vur*.9&&mu(3,20)===Q.ust&&mu(2,3)===0&&mu(3,1,Q.tavan)>Q.tavan+Q.vur*.9,'Varyant: rakip sana vurdukça zehri sertleşir, sınırı aşmaz '+[mu(3,1),mu(3,2),mu(3,20),mu(2,3),mu(3,1,Q.tavan)]);
   const G=kur({zehir:3,salgin:3});G.p.hp=G.p.max=1e6;const u=dusman(G,25,{k:'yuru',hp:30,d:5});let an=0;git(G,2,()=>{if(u.dead&&!an)an=G.t});ok(u.dead&&G.dmg.zehir>=29&&!(G.dmg.silah>0),'Varyant: değen yaratığı zehir öldürür, hasarı Zehir satırına yazılır '+an)}
  // İkramiye: tutan atış katlanır, rakipte en çok iki kat
  {const vur=(n,boss)=>{const G=kur({kumar:3,sekme:n},{},'civi',!!boss),e=boss?G.boss:dusman(G,200,{k:'yuru',hp:1e7});e.hp=e.max=1e7;let en=0,ilk=0;for(let i=0;i<600;i++){const h=e.hp;t.hit(e,10,'silah');const v=h-e.hp;if(!ilk||v<ilk)ilk=v;en=Math.max(en,v)}return Math.round(en/ilk*.94/3)};
   const a=[vur(3),vur(2),vur(3,1)];ok(a[0]===4&&a[1]===1&&a[2]===t.GUC.ikramiye.boss,'İkramiye: ×4\'e kadar katlanır, rakipte sınırlı '+a)}
  {const G=kur({kumar:3,sekme:3},{},'civi'),e=dusman(G,200,{k:'yuru',hp:1e9});e.hp=e.max=1e9;for(let i=0;i<300;i++)t.hit(e,10,'silah');const v=G.ist.vur,n=300*10*(1+t.KOL.hasar*G.kol)*(1+.05*(G.L-1));ok(Math.abs(v.silah/n-1)<.01&&Math.abs(v.silah+v.kumar-(1e9-e.hp))<1,'İkramiye\'nin katladığı hasar Kumar\'ın satırına yazılır, silahınki şişmez '+[v.silah,v.kumar,n].map(Math.round))}
  // Zehir her karede işler: düşman beyaz parlamaz, yeşil kalır; asıl vuruş yine parlatır
  {const bak=(boss,al)=>{const G=kur({zehir:1},{},'civi',boss),e=boss?G.boss:dusman(G,200,{k:'yuru',hp:1e6});if(al)t.omur().s.zehir=t.HEDEF.zehir;e.fl=0;e.po=6;e.pt=9;let ak=0;const h=e.hp;git(G,.5,()=>{G.cd=1e9;if(boss)e.cd=1e9;if(e.fl>0)ak++});const sk=t.skin(e),v=h-e.hp;t.hit(e,1,'silah');const s=t.skin(e);t.draw();t.omur().s.zehir=0;return[ak,v>0,sk,s].join()};
   const a=[bak(),bak(true),bak(false,true)];ok(a.every(q=>q==='0,true,po,fl'),'zehirli düşman beyazlamaz, yeşil görünür; vurulunca yine parlar '+JSON.stringify(a))}
  // Gölge Ordusu: ikinci gölge yanındayken sürü kalabalıklaşır; vurulunca olağana iner, kalkanın tuttuğu darbe dağıtmaz. Eski tarif (Gölge Sürüsü + Çoğalma) bir şey açmaz
  const topla=G=>{let en=0;for(let i=0;i<90;i++){const o=dusman(G,200,{k:'yuru',hp:1}),v=G.dost.length,st=G.st;t.hit(o,9,'silah');G.st=st;en=Math.max(en,G.dost.length-v)}return en},ordu=(b,st=t.GUC.ucuz.st)=>{const G=kur(b);G.st=st;git(G,.1);const en=topla(G),v=[en,G.dost.length];t.draw();G.sh=true;G.p.inv=0;t.hurt(5,'Yürüyen');git(G,.1);v.push(G.dost.length);G.sh=false;G.p.inv=0;t.hurt(5,'Yürüyen');git(G,.1);t.draw();return[...v,G.dost.length,!!G.twin2]};
  a=ordu(es('ordu'));b=[ordu({...es('ordu'),hirs:2}),ordu(es('ordu'),1),ordu({suru:3,cok:3})];ok(a.join()===[t.GUC.ordu.n,t.GUC.ordu.en,t.GUC.ordu.en,t.SURU.en[3],false].join()&&b.every(q=>q[0]===1&&q[1]===t.SURU.en[3]),'Gölge Ordusu: ikinci gölge varken sürü kalabalıklaşır, vurulunca eski hâline döner, eksik güçle ve ikinci gölge yokken büyümez '+JSON.stringify([a,b]));
  // Yedinci birleşim (gizli): etkileri açıkken var, bir gücü eksikken ve uzakta yok
  const dorder=n=>({...es('gok'),sabit:n}),dolum=(n,uz=150)=>{const G=kur(dorder(n)),e=dusman(G,uz);G.sh=false;G.shT=9;G.p.inv=0;let i=0;for(;i<900&&!G.sh;i++){G.spawn=1e9;G.cd=1e9;G.xp=0;G.p.hp=100;e.x=G.p.x+uz;e.y=G.p.y;t.step(1/60)}return i/60},bosalma=(n,uz)=>{const G=kur(dorder(n)),e=dusman(G,uz);G.sh=true;G.p.inv=0;t.hurt(5,'Yürüyen');const v=G.dmg.zincir||0;t.draw();return[v,G.p.hp]};
  a=[dolum(3),dolum(2),dolum(3,500)];ok(a[0]<a[1]*.75&&Math.abs(a[1]-9)<.1&&Math.abs(a[2]-9)<.1,'Yedinci birleşim: birinci etkisi yalnız dört güç de 3. düzeydeyken çalışır '+a.map(q=>q.toFixed(1)));
  a=[bosalma(3,150),bosalma(2,150),bosalma(3,600)];ok(a[0][0]>=t.GUC.gok.d*t.GUC.gok.n*.9&&!a[1][0]&&!a[2][0]&&a.every(q=>q[1]===100),'Yedinci birleşim: ikinci etkisi yalnız yakındakilere işler '+JSON.stringify(a));
  {const G=kur(dorder(3),{},'civi',true);G.boss.x=G.p.x+150;G.boss.y=G.p.y;G.boss.hp=1;G.boss.alt=0;G.E=[G.boss];G.sh=true;G.p.inv=0;t.hurt(5,'Rakibin mermisi',1);ok(G.over,'Yedinci birleşim: ikinci etkisi rakibi devirirse run hatasız biter')}
  // Kan Bombası: can doluyken artan iyileştirme birikir, hasar alınca çevrede patlar
  {const K=t.GUC.kan,kan=(n=3,rb,final)=>{const G=kur({patlama:n,vampir:3},rb,'civi',final);G.p.max=G.p.hp=76;return G},ol=(G,n)=>{for(let i=0;i<n;i++){const o=dusman(G,600,{k:'yuru',hp:1});t.hit(o,9,'silah')}};
   const bir_=(n,can,k=10)=>{const G=kan(n);G.p.hp=can;ol(G,k);return[G.kan||0,G.p.hp]};
   a=[bir_(3,76),bir_(2,76),bir_(3,40),bir_(3,76,200),bir_(3,75.5,1)];ok(Math.abs(a[0][0]-10.5)<.01&&!a[1][0]&&!a[2][0]&&Math.abs(a[2][1]-50.5)<.01&&a[3][0]===K.dolu&&Math.abs(a[4][0]-.55)<.01&&a[4][1]===76,'Kan Bombası: yalnız can doluyken artan iyileştirme birikir, sınırı aşmaz, eksik güçle birikmez '+JSON.stringify(a));
   const vur=(kn,{sh,d=30,uz=60,n=3}={})=>{const G=kan(n),e=dusman(G,uz),o=dusman(G,K.r+60,{y:G.p.y});G.kan=kn;G.sh=!!sh;G.p.inv=0;t.draw();t.hurt(d,'Yürüyen');const v=[Math.round(1e6-e.hp),Math.round(e.x-G.p.x-uz),Math.round(G.p.hp),Math.round(G.kan*10)/10,o.hp===1e6,G.over];if(!G.over)t.draw();return{v,G}};
   a=vur(K.dolu).v;ok(a[0]>0&&a[1]===K.it&&a[2]===Math.round(46+K.harca*K.can)&&a[3]===K.dolu-K.harca&&a[4]&&!a[5],'Kan Bombası: hasar alınca yakındakine vurur, iter ve can verir; uzaktakine değmez '+a);
   ok(vur(K.az-1).v.slice(0,3).join()==='0,0,46'&&vur(K.dolu,{sh:1}).v.slice(1,4).join()===[55,76,K.dolu].join(),'Kan Bombası: az birikimle ve kalkanın tuttuğu darbede patlamaz');
   ok(vur(K.dolu,{d:500}).v[5],'Kan Bombası: öldüren darbeyi geri almaz');
   {const {G}=vur(K.dolu);ok(G.ist.can.vampir===K.harca*K.can&&G.ist.vur.patlama>0,'Kan Bombası: istatistikte canı Vampir\'in, hasarı Patlama\'nın satırına yazılır')}
   {const G=kan(3,{},true);G.boss.x=G.p.x+70;G.boss.y=G.p.y;G.boss.hp=1;G.boss.alt=0;G.E=[G.boss];G.kan=K.dolu;G.p.inv=0;t.hurt(5,'Rakibin mermisi',1);ok(G.over,'Kan Bombası: patlaması rakibi devirirse run hatasız biter')}
   {const G=kan(3,{},true);G.p.x=60;G.boss.x=32;G.boss.y=G.p.y;G.boss.hp=G.boss.max=1e7;G.kan=K.dolu;G.p.inv=0;t.hurt(5,'Rakibin mermisi',1);ok(G.boss.x>=30&&G.boss.x<32,'Kan Bombası: itilen rakip haritadan çıkmaz')}
   {const G=kan(3,{zincir:3,patlama:3,cok:3});G.rv={...G.rv,w:'testere'};const b=G.vis={boss:1,visit:1,k:'boss',x:G.p.x+80,y:G.p.y,r:22,hp:1,max:1e3,cd:1,id:++G.id,left:99};G.E=[b];for(let i=0;i<90&&!b.dead;i++){G.kan=K.dolu;G.p.inv=0;b.cd=b.sx=.001;b.hp=1;G.cd=1e9;t.step(1/60)}ok(b.dead&&!G.vis&&!G.F.some(f=>f.boss)&&!G.zone.length,'Kan Bombası: patlaması yoklamadaki rakibi devirirse ardında saldırı kalmaz '+[b.dead,G.F.length,G.zone.length])}
   // Rakipte: bombasının parçası oyuncuya değince iyileşir; kaçınca, kalkanla ve eksik güçle iyileşmez
   const rak=(n,{uz=0,sh,inv=0}={})=>{const G=kur({},{patlama:n,vampir:3},'civi',true),b=G.boss;b.max=1e6;b.hp=5e5;b.cd=b.sx=1e9;b.x=G.p.x+400;b.y=G.p.y;G.F=[];G.zone=[{x:G.p.x-60,y:G.p.y,r:40,t:.01,live:0,k:'bomba'}];G.E=[b];G.p.y+=uz;let say=0;git(G,.6,i=>{G.p.inv=inv;if(!i)G.sh=!!sh;b.cd=b.sx=1e9;say=Math.max(say,G.F.filter(f=>f.kan).length)});t.draw();return[say,Math.round((b.hp-5e5)/1e4*10)/10]};
   a=[rak(3),rak(2),rak(3,{uz:300}),rak(3,{sh:1}),rak(3,{inv:9})];ok(a[0][0]===8&&a[0][1]>=t.RGUC.kan.pay*100&&!a[1][0]&&a[1][1]<a[0][1]&&a.slice(2).every(q=>q[0]===8&&q[1]===0),'rakibin Kan Bombası: parçası değince iyileşir, kaçınca ve kalkanla iyileşmez '+JSON.stringify(a))}
  // Kırık Ayna: geri yollanan mermi kırılır, camı değen uğursuzlanır ve ıskalar; hasar değişmez
  {const Q3=t.GUC.kirik,ayna=(n,f)=>{const G=kur({...es('kirik'),ayna:n===3?3:2,kirilma:n===3?3:3}),e=dusman(G,130),o=dusman(G,200,{y:G.p.y+30}),z=dusman(G,130,{y:G.p.y+400});G.F=[{x:G.p.x+60,y:G.p.y,vx:-300,vy:0,d:5,life:9,r:6}];let cam=0;git(G,1,()=>{cam=Math.max(cam,G.camlar.length);f&&f(G,e)});t.draw();return{cam,e:e.ug>G.t,o:o.ug>G.t,z:!!z.ug,v:G.dmg.ayna,can:G.p.hp,kalan:G.camlar.length}};
   const a=ayna(3),b=ayna(2);ok(a.cam===Q3.n&&a.e&&a.o&&!a.z&&!a.kalan&&!b.cam&&!b.e&&!b.o,'Kırık Ayna: dönen mermi kırılır, camı değenler uğursuzlanır, uzaktaki uğursuzlanmaz, eksik güçle kırılmaz '+JSON.stringify([a,b]));
   const say=n=>{const G=kur({kirilma:n,ayna:3}),e=dusman(G,130);dusman(G,190,{y:G.p.y+26});G.F=[{x:G.p.x+60,y:G.p.y,vx:-300,vy:0,d:5,life:9,r:6}];git(G,1.5);return Object.values(G.dmg).reduce((x,y)=>x+y,0)};ok(say(3)>0&&Math.abs(say(3)-say(2))<1e-6,'Kırık Ayna: camlar can götürmez, hasar aynı kalır '+[say(3),say(2)]);
   // Yaratık: tükürüğü yandan geçer, dokunuşu vurmaz; süre bitince ikisi de vurur
   const yar=(k,ug,uz)=>{const G=kur(),e=dusman(G,uz,{k,r:14,d:9,cd:0});if(ug)e.ug=G.t+Q3.sure;git(G,1.8,()=>{e.x=G.p.x+uz;e.y=G.p.y;if(G.F.length)e.cd=9;G.p.x=G.p.y=750});t.draw();return G.p.hp};
   ok(yar('tukur',1,180)===100&&yar('tukur',0,180)<100&&yar('yuru',1,20)===100&&yar('yuru',0,20)<100,'Uğursuz yaratık ıskalar');
   {const G=kur(),e=dusman(G,20,{k:'yuru',d:9});e.ug=G.t+Q3.sure;let ilk=0;git(G,Q3.sure+.3,()=>{e.x=G.p.x+20;e.y=G.p.y;if(G.p.hp<100&&!ilk)ilk=G.t});ok(ilk>=Q3.sure-.05&&ilk<Q3.sure+.3,'uğursuzluk süresi bitince yine vurur '+ilk.toFixed(2))}
   // Rakip: beş silahla da duran oyuncuyu ıskalar, süre bitince vurur; art arda uğursuzlanmaz
   const rk=(w,ug,sn=w==='dalga'?60:14,rb={},ks)=>{const G=kur({},rb,'civi',true),b=G.boss;t.S.rival.w=G.rv.w=w;b.cd=.4;const m=w==='testere'?55:170;let top=0;for(let i=0;i<sn*60;i++){G.spawn=1e9;G.cd=1e9;G.xp=0;G.p.x=G.p.y=ks?40:750;b.x=G.p.x+m;b.y=G.p.y;b.vx=0;b.hp=b.max;if(ug)b.ug=G.t+1;const h=G.p.hp;t.step(1/60);top+=Math.max(0,h-G.p.hp);G.p.hp=100;G.over=false}t.draw();return top};
   const R3=t.WK.map(w=>[w,rk(w,1),rk(w,0)]);ok(R3.every(q=>q[1]===0&&q[2]>0),'Uğursuz rakip beş silahla da duran oyuncuyu ıskalar '+JSON.stringify(R3));
   const R4=t.WK.flatMap(w=>[rk(w,1,20,{cok:3}),w==='testere'?0:rk(w,1,20,{sekme:3},1)]);ok(R4.every(v=>!v),'Uğursuz rakip Çoğalma 3 ile de, köşede Sekme 3 ile de ıskalar '+R4.map(v=>Math.round(v)));
   {const G=kur(es('kirik'),{},'civi',true),b=G.boss,vur=()=>{G.B=[{x:b.x,y:b.y,vx:9,vy:0,d:1,life:1,r:6,pr:1,src:'ayna'}]};let acik=0,n=0;git(G,2*Q3.ara,()=>{b.cd=b.sx=1e9;b.x=G.p.x+300;b.y=G.p.y;b.hp=b.max;G.p.hp=100;vur();n++;if(t.ugs(b))acik++});ok(acik/n>.3&&acik/n<=Q3.boss/Q3.ara+.05,'rakip sürekli uğursuz kalmaz: sürenin en çok '+Math.round(100*acik/n)+'%\'inde')}
   // Rakibin Kırık Ayna'sı: yolladığı mermi değince oyuncunun beş silahı da bir süre ıskalar; kalkan tutarsa ve eksik güçle olmaz
   const foe=(n,sh,at=1)=>{const G=kur({},{...es('kirik'),kirilma:n},'civi',true),b=G.boss;b.x=G.p.x+220;b.y=G.p.y;G.sh=!!sh;G.shT=99;let ug=0;git(G,5.5,i=>{if(!i)b.ay=at;b.cd=b.sx=1e9;b.x=G.p.x+220;b.y=G.p.y;if(t.ugs(G.p))ug+=1/60});t.draw();return[+ug.toFixed(2),G.p.hp]};
   const f3=foe(3),f2=foe(2),fs=foe(3,1);ok(Math.abs(f3[0]-t.RGUC.kirik.sure)<.05&&f3[1]===f2[1]&&f3[1]<100&&!f2[0]&&!fs[0]&&!foe(3,0,0)[0],'rakibin Kırık Ayna\'sı: mermisi değince kısa süre uğursuzlanırsın, fazladan can gitmez, kalkan korur '+[f3,f2,fs].join(' | '));
   const sil=(w,ug)=>{const G=kur({},{},w),u=w==='testere'?60:w==='mayin'?200:w==='dalga'?120:170,e=dusman(G,u,{r:16});G.cd=0;G.tcd=0;for(let i=0;i<180;i++){G.spawn=1e9;G.xp=0;G.p.x=G.p.y=750;e.x=750+u;e.y=750;if(ug)G.p.ug=G.t+1;t.step(1/60)}t.draw();return 1e6-e.hp};
   const S3=t.WK.map(w=>[w,Math.round(sil(w,1)),Math.round(sil(w,0))]);ok(S3.every(q=>q[1]===0&&q[2]>0),'uğursuz oyuncu bütün silahlarla da ıskalar '+JSON.stringify(S3));
   {const G=kur({},{},'testere'),f={x:G.p.x+60,y:G.p.y,vx:0,vy:0,d:5,life:9,r:30};G.p.ug=1e9;G.F=[f];git(G,1);ok(!G.F.includes(f),'uğursuzken de testere mermi siler')}}
  // Ayna Salonu: dönen mermi üç ayrı düşmana bölünür, toplam hasar artmaz
  {const A=t.AYNA,N=t.GUC.salon.n,tam=A.d+3*A.up,olc=(ex,yer,ug)=>{const G=kur({...es('salon'),...ex}),L=yer.map(([x,y])=>dusman(G,x,{y:G.p.y+y}));G.F=[{x:G.p.x+60,y:G.p.y,vx:-300,vy:0,d:5,life:9,r:6}];let B=[],cam=0;git(G,1,()=>{for(const b of G.B)if(b.src==='ayna'&&!B.includes(b)){b.ilk=b.d;B.push(b)}cam=Math.max(cam,G.camlar.length)});t.draw();return{n:B.length,top:B.reduce((q,b)=>q+b.ilk,0),can:L.map(e=>Math.round((1e6-e.hp)*10)/10),ug:L.map(e=>e.ug>G.t),cam,p:G.p.hp}},UC=[[190,0],[60,-170],[60,170]];
   const a=olc({},UC),b=olc({cok:2},UC),c=olc({},[[190,0]]),d1=olc({cok:2},[[190,0]]),e=olc({},[]),f=olc({},[...UC,[-220,-40],[-220,40]]);
   ok(a.n===N&&a.ug.every(q=>q)&&a.can.every(q=>Math.abs(q-tam/N)<.11)&&a.cam>t.GUC.kirik.n&&a.p===100,'Ayna Salonu: dönen mermi üç ayrı düşmana gider, üçü de uğursuzlanır '+JSON.stringify(a));
   ok(Math.abs(a.top-tam)<1e-6&&Math.abs(e.top-tam)<1e-6&&e.n===N,'Ayna Salonu: parçaların hasarı toplamda tek merminin hasarıdır, hedef yokken de '+[a.top,e.top,tam]);
   ok(b.n===1&&b.ug.filter(q=>q).length===1&&Math.abs(b.top-tam)<1e-6,'Ayna Salonu: eksik güçle bölünmez '+JSON.stringify(b));
   ok(c.n===N&&Math.abs(c.can[0]-d1.can[0])<.11,'Ayna Salonu: tek düşman varsa üç parça da ona gider, hasar aynı kalır '+[c.can,d1.can]);
   ok(f.can.filter(q=>q).length===N,'Ayna Salonu: bir mermi en çok üç düşmana gider '+f.can);
   // Aynı merminin parçaları bir düşmana bir kez güç işletir: Buz üç değmede dondurup kırmaz, Zehir üç kat yığılmaz
   const bz=n=>{const G=kur({...es('salon'),buz:3,zehir:3,cok:n}),e=dusman(G,190);G.F=[{x:G.p.x+60,y:G.p.y,vx:-300,vy:0,d:5,life:9,r:6}];git(G,.3);return[Math.round(G.dmg.ayna*10)/10,e.po||0,e.fz>0]},z3=bz(3),z2=bz(2);
   ok(Math.abs(z3[0]-z2[0])<.11&&z3[1]===z2[1]&&z3[2]===z2[2]&&z2[0]>0,"Ayna Salonu: Buz ve Zehir'le de tek düşmana tek mermi kadar vurur "+[z3,z2].join(' | '));
   const hz=olc({},[[190,0],[120,-14],[250,10],[60,-170],[60,170]]);ok(hz.ug.filter(q=>q).length>=N&&hz.ug[3]&&hz.ug[4],'Ayna Salonu: aynı hizadaki düşmanlara değil ayrı yönlere gider '+JSON.stringify(hz.ug));
   const ugb=n=>{const G=kur({...es('salon'),cok:n},{},'civi',true),b=G.boss;b.x=G.p.x+220;b.y=G.p.y;G.F=[{x:G.p.x+60,y:G.p.y,vx:-300,vy:0,d:5,life:9,r:6,boss:1}];let q;git(G,1,()=>{b.cd=b.sx=1e9;if(!q&&b.ug>G.t)q=[b.ug-G.t,b.ugA-G.t].map(x=>+x.toFixed(1))});return q||[0,0]},u3=ugb(3),u2=ugb(2);
   ok(Math.abs(u3[0]-t.GUC.salon.boss)<.06&&Math.abs(u2[0]-t.GUC.kirik.boss)<.06&&u3[1]===u2[1]&&t.GUC.salon.boss<t.GUC.kirik.ara,'Ayna Salonu: rakip daha uzun uğursuz kalır ama araları açık kalır '+[u3,u2].join(' | '));
   // Geri dönen dalga üç düşmanda kırılır
   const dal=n=>{const G=kur({...es('salon'),cok:n},{},'civi'),L=[[90,0],[0,-120],[0,120],[-150,0]].map(([x,y])=>dusman(G,x,{y:G.p.y+y}));G.rings.push({r:G.p.r,d:5,s:new Set(),o:{x:G.p.x,y:G.p.y},src:'ayna',max:A.dalga.rad});const B=new Set;git(G,1.2,()=>G.camlar.forEach(c=>B.add(c)));return[B.size,L.every(e=>e.ug>G.t)]},x3=dal(3),x2=dal(2);
   ok(x3[0]===N*t.GUC.kirik.n&&x2[0]===t.GUC.kirik.n&&x3[1],'Ayna Salonu: dönen dalga üç düşmanda kırılır, eksik güçle birinde '+[x3,x2]);
   // Rakipte: bir yanı açık yelpaze; her parçası uğursuz eder, sekmez, üst üste vurmaz
   const foe=(n,sh)=>{const G=kur({},{...es('salon'),cok:n,sekme:3},'civi',true),b=G.boss;G.sh=!!sh;G.shT=99;let F=[],ug=0;git(G,5.5,i=>{if(!i)b.ay=1;b.cd=b.sx=1e9;b.x=G.p.x+220;b.y=G.p.y;for(const f of G.F)if(!F.includes(f)){F.push(f);f.ilkB=f.b}if(t.ugs(G.p))ug+=1/60});t.draw();return[F.length,F.every(f=>f.ay&&!f.ilkB),+ug.toFixed(2),G.p.hp]},R=foe(3),R2=foe(2),RS=foe(3,1);
   ok(R[0]>1&&R[0]<=t.RGUC.salon.n&&R[1]&&R2[0]===1&&Math.abs(R[2]-t.RGUC.kirik.sure)<.05&&R[3]===R2[3]&&!RS[2],'rakibin Ayna Salonu: dönen mermisi yelpaze olur, duran oyuncuya yalnız biri değer, kalkan korur '+[R,R2,RS].join(' | '))}
  // Rakibin karşılıkları
  const rak=(k,n,f)=>{const G=kur({},{...es(k),[B[k].es[1]]:n},'civi',true);let v=0;G.boss.x=G.p.x+300;git(G,12,()=>{G.p.hp=G.p.max;G.boss.cd=1e9;G.p.x=G.p.y=750;v=Math.max(v,f(G))});return v},yanan=G=>G.zone.filter(z=>z.k==='ates'&&z.r===t.RGUC.hortum.r).length,yil=G=>G.zone.filter(z=>z.k==='yildirim'&&z.r===t.RGUC.paraton.r).length;
  ok(rak('kirpi',3,G=>G.F.length)>=t.RGUC.kirpi.n-3&&!rak('kirpi',2,G=>G.F.length),'rakibin Kirpi\'si: kalkan kapanınca diken saçar');
  ok(rak('hortum',3,yanan)>0&&!rak('hortum',2,yanan),'rakibin Ateş Hortumu: girdabının ortası yanar');
  ok(rak('paraton',3,yil)>0&&!rak('paraton',2,yil),'rakibin Paratoner\'i: siperdeyken çevresine yıldırım iner');
  {const turler=b=>{const G=kur({},b,'civi',true),r=new Set();G.boss.x=G.p.x+300;git(G,12,()=>{G.p.hp=G.p.max;G.boss.cd=1e9;G.p.x=G.p.y=750;for(const z of G.zone)if(z.k==='yildirim')r.add(z.r)});return[...r].sort().join()},U={zincir:3,sabit:3},h3=turler({...U,cok:3}),h1=turler(U);ok(h3===h1&&h3.split(',').includes(''+t.RGUC.paraton.r),'rakipte Çoğalma 3, Paratoner\'in yıldırımlarına yenisini katmaz '+[h3,h1].join(' | '))}
  const uc=n=>{const G=kur({},{ikiz:3,hirs:n},'civi',true);for(let i=0;i<4;i++){G.p.inv=0;G.p.hp=100;t.hurt(5,'Rakibin mermisi',1);git(G,1,()=>{G.F=[]})}t.draw();return!!G.boss.cl2};ok(uc(3)&&!uc(2),'rakibin Üçüz\'ü: art arda vurunca ikinci gölgesi çıkar');
  const kisR=(n,uz)=>{const G=kur({},{buz:3,cam:n},'civi',true),h=G.p.hp;G.yari=1;let g=0,s=0,ilk=0;G.boss.x=G.p.x+uz;G.boss.y=G.p.y;G.boss.max=1e6;G.boss.hp=4e5;git(G,3,()=>{G.boss.cd=G.boss.sx=1e9;G.boss.im=t.FIN.hazir+1;G.boss.hp=4e5;G.boss.x=G.p.x+uz;G.boss.y=G.p.y;const z=G.zone.find(z=>z.k==='kis');if(z&&!g){g=G.t;ilk=z.t}if(G.p.slow>0&&!s)s=G.t;t.draw()});return{uyari:ilk,ara:s-g,yavas:!!s,can:G.p.hp===h}};
  {const y=kisR(3,120),u=kisR(3,300);ok(y.uyari>1&&y.yavas&&y.ara>=1&&y.can&&u.uyari>1&&!u.yavas&&!kisR(2,120).uyari,'rakibin beşinci birleşimi: canı azalınca çevresi en az 1 sn önceden işaretlenir, içinde kalan yavaşlar, can gitmez '+JSON.stringify(y))}
  const cag=(n,x,g2=1)=>{const G=kur({},{ikiz:3,hirs:n,suru:3},'civi',true);G.boss.x=G.p.x+300;let g=0;for(;g<400&&!G.E.some(e=>e.rk);g++)git(G,1/60,()=>{G.boss.cd=1e9});const c=G.E.filter(e=>e.rk===1);G.boss.cl2=g2?{x:300,y:300,cd:99}:null;if(x)for(let i=0;i<13;i++)dusman(G,400+i);const v=G.E.length;t.hit(c[0],1e6,'silah');const y=G.E.filter(e=>e.k==='yavru');t.draw();const uy=y.every(e=>e.uy>0);if(y[0])t.hit(y[0],1e6,'silah');return[y.length,uy,G.E.filter(e=>e.k==='yavru').length,v]};
  a=cag(3);b=cag(2);ok(a[0]===t.RGUC.ordu.n&&a[1]&&a[2]===a[0]&&!b[0]&&!cag(3,1)[0]&&!cag(3,0,0)[0],'rakibin Gölge Ordusu: ikinci gölgesi varken çağırdığı ölünce ikiye bölünür, yavrusu bölünmez, ikinci gölge yokken ve alan doluyken çoğalmaz '+JSON.stringify([a,b]));
  // Eşi henüz açılmamış birleşim seviye kartında önerilmez; eş açılınca, oyuncuda ya da rakipte olunca yazar
  {const kart=(gen,rb={})=>{t.S.enGen=gen;const G=kur({},rb);G.xp=G.need;t.step(1/60);let g=0;while(!G.offer.includes('ikiz')&&g++<900){G.rer=9;$('reroll').click()}const q=d.querySelector('#picks [data-k="ikiz"]');return q?q.textContent.includes(B.ordu.n):null},q=[kart(0),kart(7),kart(0,{suru:3})];t.S.enGen=0;
   ok(q.join()==='false,true,true','seviye kartı eşi açılmamış birleşimi yazmaz '+q)}
  const halka=G=>G.zone.filter(z=>z.k==='yildirim'&&z.r===t.RGUC.gok.r&&z.t>1.02).length;ok(rak('gok',3,halka)>=4&&!rak('gok',2,halka),'rakibin yedinci birleşimi: kalkanı açılınca çevresine yıldırım çemberi işaretlenir');
  // Yoklamada da çalışır, bitince iz bırakmaz
  G=kur({},Object.assign({},...Object.keys(B).slice(0,3).map(k=>es(k))));G.visDone=false;G.t=150;git(G,20,()=>{G.p.hp=100;if(G.vis)G.vis.hp=G.vis.max;t.draw()});ok(!G.vis&&!G.zone.length&&!G.F.some(f=>f.boss),'yoklamada da çalışır, bitince alan temizdir');
  // Ekranlar (hepsi daha önce kurulmuş; gizli olanın kurulmadan önceki hâli bir sonraki bölümde)
  t.S.bul=Object.keys(B);
  G=kur({kalkan:3,diken:2});t.take('diken');t.draw();ok(txt(Q,'banner')==='Kirpi açıldı'&&/Kirpi/.test(txt(Q,'chips')),'açılınca yazısı çıkar, güç listesine eklenir');t.take('can');
  G.banT=0;G.b={kalkan:3,diken:2,zincir:1};G.xp=G.need;const R0=Q.Math.random;t.step(1/60);let g=0;while(!(G.offer.includes('diken')&&G.offer.some(k=>k!=='diken'&&/^(sabit|zincir|girdap|iz|ikiz|hirs)$/.test(k)))&&g++<400){G.rer=9;$('reroll').click()}Q.Math.random=R0;
  const kart=k=>d.querySelector(`#picks [data-k="${k}"]`).textContent,x=G.offer.find(k=>k!=='diken'&&/^(sabit|zincir|girdap|iz|ikiz|hirs)$/.test(k));ok(/Kirpi açılır!/.test(kart('diken'))&&/ 3 \+ .* 3: /.test(kart(x)),'seviye kartı eşi ve açılacak birleşimi yazar: '+kart(x).slice(0,160));
  t.S.rival={w:'civi',b:{...es('hortum'),kalkan:3,diken:2},hp:3000,gen:1};t.take('can');$('pauseB').click();birakIki(Q);await wait(400);$('toMenu').click();const li=$('rival').textContent;ok(/Ateş Hortumu:/.test(li)&&!/Kirpi:/.test(li),'rakibin birleşimi menüdeki kartında yazar');
  ok(!Q.errors.length,'birleşimlerde sayfa hatası yok '+Q.errors.join(';'))}
// ---------- Sekme silahın kendisi olarak seker, Ayna rakibin dalgasını da geri yollar ----------
 {console.log('Sekme ve geri yollanan dalga');const Q=open(null,'tr-TR',false,{zarSay:1}),t=Q.__t;t.setAuto(false);
  const kur=(w='civi',b={},rv)=>{t.S.rival={w:rv||'civi',b:{},hp:5000,gen:1};t.start(w);const G=t.G;Object.assign(G.b,b);Object.assign(G,{spawn:1e9,cd:1e9,magN:99,visDone:true});G.E=[];t.inp.x=t.inp.y=0;if(rv){G.t=G.run;t.step(1/60);G.boss.cd=G.boss.sx=1e9;G.fr=[];G.zone=[]}return G},
   koy=(G,x,y=0,ex)=>{const e={x:G.p.x+x,y:G.p.y+y,k:'dev',r:16,hp:1e6,max:1e6,sp:0,d:0,xp:1,cd:99,id:++G.id,h:{},...ex};G.E.push(e);return e},
   git=(G,sn,f)=>{for(let i=0;i<sn*60;i++){G.spawn=1e9;G.xp=0;G.p.x=G.p.y=750;f&&f(i);t.step(1/60);if(i%20===0)t.draw()}};
  // Her silah: yakın hedef vurulur, ötekine silahın kendisi seker
  const sek=(w,n,tek)=>{const G=kur(w,{sekme:n}),u={civi:120,sacma:90,testere:55,dalga:90,mayin:75,mizrak:100}[w],e=koy(G,u),o=tek?null:koy(G,u+45,60),g={bicak:0,halka:0,mayin:0,mermi:0,sap:0,r:0,uzak:0},B=new Set;G.cd=0;Q.__zarAt=()=>.01; // zar hep tutar
   git(G,8,()=>{e.x=750+u;e.y=750;if(o){o.x=795+u;o.y=810}for(const b of G.B)if(b.sh&&!B.has(b)){B.add(b);b.saw?g.bicak++:g.mermi++;g.r=Math.max(g.r,b.r)}for(const r of G.rings)if(r.src==='sekme'&&!B.has(r)){B.add(r);g.halka++}for(const s of G.sap)if(s.src==='sekme'&&!B.has(s)){B.add(s);g.sap++}const m=G.mines.filter(m=>m.src==='sekme');g.uzak=Math.max(g.uzak,m.length);for(const q of m)if(!B.has(q)){B.add(q);g.mayin++}});Q.__zarAt=null;return{...g,d:Math.round(G.dmg.sekme||0)}};
  const S={civi:'mermi',sacma:'mermi',testere:'bicak',dalga:'halka',mayin:'mayin',mizrak:'sap'},tur=['bicak','halka','mayin','mermi','sap'];
  for(const w of t.WK){const a=sek(w,3),b=sek(w,0),c=sek(w,3,1);ok(a[S[w]]>0&&tur.every(k=>k===S[w]||!a[k])&&a.d>0&&!b.d&&tur.every(k=>!b[k])&&!c.d&&tur.every(k=>!c[k]),'Sekme '+w+': seken de silahın kendisidir, güç yokken ve yakında yeni hedef yokken sekmez '+JSON.stringify([a,b,c]))}
  // Seken testere yolundaki tükürüğü keser, rakibin kaçılamaz mermisini kesmez
  {const G=kur('testere',{sekme:1}),f=(x,o)=>{const q={x:750+x,y:950,vx:0,vy:0,d:5,life:9,r:6,...o};G.F.push(q);return q},a=f(40),b=f(80,{hv:1,boss:1});G.B=[{x:750,y:950,vx:460,vy:0,d:14,life:.6,r:12,b:0,last:null,sh:1,saw:1}];git(G,.4);ok(!(a.life>0)&&b.life>0,'seken testere tükürüğü keser, saçma tanesini kesmez')}
  // Seken mayın yerde sınırlı durur, ikizin mayın sayısını yemez
  {const G=kur('mayin',{sekme:3});let en=0;const a=koy(G,10,150),z=koy(G,-190,150);Q.__zarAt=()=>.01;git(G,5,i=>{a.x=760;a.y=900;z.x=560+(i*9)%100;z.y=900+(i*7)%90;z.hp=1e6;G.mines.push({x:760,y:900,f:0,vx:0,vy:0,t:9});en=Math.max(en,G.mines.filter(m=>m.src==='sekme').length)});Q.__zarAt=null;ok(en>0&&en<=6,'yerde en çok 6 seken mayın durur '+en)}
  // Bir ana halka kalabalıkta bile en çok düzeyi kadar seker
  {const say=n=>{const G=kur('dalga',{sekme:n}),B=new Set;for(let i=0;i<8;i++)koy(G,Math.cos(i*.78)*90,Math.sin(i*.78)*90);Q.__zarAt=()=>.01;G.rings.push({r:10,d:5,s:new Set});git(G,1,()=>{G.cd=1e9;for(const r of G.rings)if(r.src==='sekme')B.add(r)});Q.__zarAt=null;return B.size},a=[0,1,2,3].map(say);ok(a.join()==='0,1,2,3','bir dalga en çok Sekme düzeyi kadar seker '+a)}
  // Seken mayın rakibin peşini bırakmaz: yanında başka hedef yokken de ona yeniden vurur
  {const G=kur('mayin',{sekme:3},'civi'),b=G.boss;Q.__zarAt=()=>.01;git(G,1.5,i=>{G.E=[b];b.x=900;b.y=750;b.cd=b.sx=1e9;b.hp=b.max;if(!i)G.mines.push({x:900,y:750,f:0,vx:0,vy:0,t:9})});Q.__zarAt=null;ok(G.dmg.silah>0&&G.dmg.sekme>0&&!G.mines.length,'seken mayın rakibe yeniden atlar '+JSON.stringify(G.dmg))}
  // Geri yollanan dalga
  const dal=(b,o={},rakip=1)=>{const G=kur('civi',b,rakip?'dalga':0),h=rakip?G.boss:koy(G,220);let n=0,cam=0;const uz=koy(G,-150,120,{r:14});git(G,2.2,i=>{h.x=750+220;h.y=750;uz.x=600;uz.y=870;h.cd=h.sx=1e9;if(rakip)h.hp=h.max;if(!i||(o.iki&&i===12))G.fr.push({x:970,y:750,r:0,g:o.bosluk?Math.PI:0,hit:0});if(o.dolu&&!i)G.ayT=9;n=Math.max(n,G.rings.filter(r=>r.src==='ayna').length);cam=Math.max(cam,G.camlar.length)});return{can:G.p.hp,geri:n,v:Math.round(G.dmg.ayna||0),cam,koru:G.ist.koru.ayna||0,ug:!!h.ug,uz:!!uz.ug,kalan:G.fr.length}},es={ayna:3,kirilma:3};
  {const a=dal(es),b=[dal({ayna:3,kirilma:2}),dal({ayna:2,kirilma:3}),dal({ayna:3})],c=dal(es,{bosluk:1}),e=dal(es,{dolu:1}),f=dal(es,{iki:1});
   ok(a.can===100&&a.geri===1&&a.v>0&&a.cam===t.GUC.kirik.n&&a.koru>0&&a.ug&&a.uz&&!a.kalan,'Ayna ve Kırılma 3: rakibin dalgası sana değmeden geri döner, vurur, cam gibi kırılır, değdiği uğursuzlanır '+JSON.stringify(a));
   ok(b.every(q=>!q.geri&&!q.v&&!q.cam&&q.can<100),'eksik güçle dalga geri dönmez, vurur '+JSON.stringify(b));
   ok(!c.geri&&c.can===100,'dalganın boşluğundayken Ayna boşa harcanmaz');ok(!e.geri&&e.can<100,'Ayna dolmadan dalgayı karşılayamaz');ok(f.geri===1&&f.can<100&&f.can>70,'art arda gelen iki dalganın yalnız ilki döner '+JSON.stringify(f))}
  // Rakibin Sekme'si de silahına benzer; gücü aynı kalır
  {const at=w=>{const G=kur('civi',{},w);G.boss.x=1100;G.boss.y=750;G.rv.b={sekme:3};let F=[];git(G,6,i=>{G.boss.x=1100;G.boss.y=750;G.boss.hp=G.boss.max;G.p.hp=100;if(!i)G.boss.cd=0;for(const f of G.F)if(!F.includes(f))F.push(f)});return F},a=at('testere'),b=at('dalga'),c=at('civi');
   ok(a.length&&a.every(f=>f.saw&&f.r===6&&f.d===9)&&b.length&&b.every(f=>f.yay&&f.r===6&&f.d===9)&&c.length&&c.every(f=>!f.saw&&!f.yay),'rakibin Sekme\'siyle attığı da silahı gibi görünür, hasarı ve boyu aynıdır '+[a.length,b.length,c.length])}
  ok(!Q.errors.length,'sekme ve dalga yansıtmada sayfa hatası yok '+Q.errors.join(';'))}
// ---------- Gizli birleşim: kurulana kadar hiçbir ekran onu ele vermez, kurulunca bir daha kapanmaz ----------
 console.log('Gizli birleşim');
 for(const [dil0,no] of [['tr-TR',0],['en-US',0],['tr-TR',1],['en-US',1],['tr-TR',2],['en-US',2]]){const Q=open(null,dil0),t=Q.__t,B=t.BIR,d=Q.document,$=i=>d.getElementById(i),tum=[...t.GIZLI],dil=dil0+' '+(no+1),k=tum[no],e2=B[k].es.at(-1),obur=n=>Object.fromEntries(B[k].es.slice(0,-1).map(q=>[q,n])),EN=dil0==='en-US';
  // Adı, açıklamaları ve "eş 3 + eş 3" satırı ekranda aranır; dilin karşılığı açık birleşimin kartından okunur
  const ansGuc=()=>{d.querySelector('[data-ac="ansiklopedi"]').click();$('ansT').children[2].click();return $('ansL')},kartlar=()=>[...ansGuc().querySelectorAll('.ak')];
  t.S.bul=Object.keys(B);const acikK=kartlar(),iz=tum.flatMap(q=>{const c=acikK.find(x=>x.querySelector('canvas').dataset.k===q);return[c.querySelector('b').textContent,c.querySelector('.bir').textContent,c.querySelector('span').textContent,c.querySelector('small:last-child').textContent.replace(/^[^:]*: /,'')]}),sizan=m=>iz.filter(z=>m.includes(z));
  ok(tum.length>=1&&tum.length<Object.keys(B).length&&tum.every(q=>B[q])&&iz.length===tum.length*4&&iz.every(z=>z.length>3),dil+': gizli birleşim var, hepsi gizli değil');
  t.S.bul=[];let K=kartlar(),L0=$('ansL').innerHTML;ok(!sizan(L0).length&&!tum.some(q=>L0.includes('data-k="'+q+'"'))&&K.filter(x=>x.classList.contains('gizli')).length===tum.length&&K.length===acikK.length&&!Object.keys(B).some(q=>!tum.includes(q)&&!L0.includes('data-k="'+q+'"')),dil+': ansiklopedi adını ve eşlerini yazmaz, bir gizli birleşim olduğunu gösterir, öbürleri görünür '+sizan(L0));
  // Rakibin kartı
  t.S.rival={w:'civi',b:{...obur(3),[e2]:3},hp:3000,gen:1};t.start('civi');$('pauseB').click();birakIki(Q);await wait(400);$('toMenu').click();ok(!sizan($('rival').textContent).length&&$('rival').querySelector('li'),dil+': rakibin kartında yazmaz '+sizan($('rival').textContent));
  // Seviye kartı: eşin yarısı varken de, bir sonraki düzey açacakken de
  t.S.rival={w:'civi',b:{},hp:3000,gen:1};t.start('civi');const G=t.G;G.spawn=1e9;G.cd=1e9;const goster=b=>{G.b={...b};G.xp=G.need;t.step(1/60);let g=0;while(!(G.offer.includes(e2)&&t.mode==='level')&&g++<900){G.rer=9;$('reroll').click()}return G.offer.includes(e2)?d.querySelector(`#picks [data-k="${e2}"]`):null};
  const tek=q=>!q.querySelector('.bir')||!!B[k].bir; // ikisi de görünen birleşimden doğuyorsa onların satırı yazar, kendisininki yazmaz
  let c=goster(obur(1));ok(c&&!sizan($('level').textContent).length&&tek(c),dil+': seviye kartı eşini yazmaz');t.take('can');
  c=goster({...obur(3),[e2]:2});ok(c&&!sizan($('level').textContent).length&&tek(c),dil+': açılmadan hemen önce de yazmaz');
  ok(!t.S.bul.length&&t.gizli(k),dil+': kurulmadan açılmaz');
  // Otomatik seçim kurarsa: güç çalışır ama hiçbir yazı ele vermez
  t.take('can');G.kendi=true;G.b={...obur(3),[e2]:2};G.tip='';G.xp=G.need;for(const q of t.UK.filter(q=>!B[k].es.includes(q)).slice(0,6-B[k].es.length))G.b[q]=3;for(let i=0;i<60&&G.b[e2]<3;i++){G.xp=G.need;t.step(1/60)}t.draw();ok(G.b[e2]===3&&t.bir(k)&&t.gizli(k)&&!sizan(txt(Q,'tip')+txt(Q,'chips')+G.ban).length,dil+': otomatik seçim kurarsa çalışır, ele verilmez '+sizan(txt(Q,'tip')+txt(Q,'chips')+G.ban));
  $('pauseB').click();ok(!sizan($('pOwn').textContent).length,dil+': o sırada duraklatma ekranında da yazmaz');birakIki(Q);await wait(400);$('toMenu').click();t.setAuto(false);
  t.start('civi');t.G.b={...obur(3),[e2]:2};
  // Kurulunca: haberi, güç listesi, kayıt, bütün ekranlar
  t.take(e2);t.step(1/60);t.draw();ok(sizan(txt(Q,'tip')).length>=2&&/Gizli|secret/.test(txt(Q,'tip'))&&(!EN||!TRCH.test(txt(Q,'tip'))),dil+': kurunca adı ve ne yaptığı yazılır');
  ok(sizan(txt(Q,'chips')).length===1&&JSON.parse(Q.localStorage.getItem('dunkuben1')).bul.includes(k)&&!t.gizli(k),dil+': güç listesine girer, hemen kaydedilir');
  $('pauseB').click();ok(sizan($('pOwn').textContent).length===1,dil+': duraklatma ekranında yazar');birakIki(Q);await wait(400);$('toMenu').click();
  $('resetB').click();$('resetB').click();ok(!t.gizli(k),dil+': rakibi sıfırlamak yeniden gizlemez');L0=(kartlar(),$('ansL').innerHTML);ok(L0.includes('data-k="'+k+'"')&&$('ansL').querySelectorAll('.gizli').length===tum.length-1,dil+': ansiklopedide açılır');
  t.start('civi');t.G.b={...obur(3),[e2]:2};t.G.tip='';t.take(e2);ok(!t.G.tip&&sizan(t.G.ban).length===1,dil+': ikinci kez kurunca her birleşim gibi kısa yazı çıkar');
  ok(!Q.errors.length,dil+': gizli birleşimde sayfa hatası yok '+Q.errors.join(';'))}
 {const oyn=(bul,no)=>{const Q=open(null,'tr-TR',false,{zarSay:true}),t=Q.__t;let zr=7;Q.__zarAt=()=>(zr=zr*16807%2147483647)/2147483647;t.S.bul=bul;t.S.rival={w:'civi',b:{},hp:3000,gen:1};t.start('civi');const z=Q.__zar,E=t.BIR[t.GIZLI[no]].es,e2=E.at(-1);t.G.b={...Object.fromEntries(E.map(q=>[q,3])),[e2]:2};t.take(e2);const o=[t.bir(t.GIZLI[no])];for(let i=0;i<600&&t.mode==='play';i++)t.step(1/60);return JSON.stringify([o,Q.__zar-z,t.G.E.length,t.G.p.hp,t.G.kills,t.G.dmg])},Q=open(null,'tr-TR').__t;ok(Q.GIZLI.every((k,i)=>oyn([],i)===oyn(Object.keys(Q.BIR),i)),'gizlilik oyunu değiştirmez: güç aynı çalışır, oynanışın zarı aynı kalır')}
 {const Q=open(null,'tr-TR'),K='dunkuben1',s=JSON.parse(Q.localStorage.getItem(K)),yeni=v=>{const o={...s,rival:{w:'civi',b:{},hp:3000,gen:2},bul:v};if(v===undefined)delete o.bul;Q.localStorage.setItem(K,JSON.stringify(o));return open(null,'tr-TR',false,{eski:Q}).__t},g=t=>t.gizli(t.GIZLI[0]);
  ok(g(yeni())&&g(yeni('bozuk'))&&!g(yeni([...yeni().GIZLI])),'eski ya da bozuk kayıtta gizli başlar, bulan oyuncuda sayfa yenilenince de açık kalır')}
// Kaldırılan birleşim eski kayıtta da (bulunanlar, rakip, geçmiş) eski düello bağlantısında da iz bırakmaz: build aynen yüklenir, yalnız Paratoner yazar
 {const U={zincir:3,sabit:3,cok:3},bos=m=>/undefined|NaN|Trafo|Transformer/.test(m);for(const dil of ['tr-TR','en-US']){const Q0=open(null,dil),K='dunkuben1',s=JSON.parse(Q0.localStorage.getItem(K));Object.assign(s,{bul:['paraton','trafo'],rival:{w:'civi',b:U,hp:3000,gen:2},hist:[{w:'dalga',b:U,win:true,t:400,gen:2,vs:'',k:''}]});Q0.localStorage.setItem(K,JSON.stringify(s));
  const Q=open(null,dil,false,{eski:Q0}),t=Q.__t,d=Q.document,P=dil==='tr-TR'?'Paratoner':'Lightning Rod',ayni=b=>Object.keys(t.UP).every(k=>(b[k]||0)===(U[k]||0));let m=d.getElementById('rival').textContent+d.getElementById('hist').textContent;ok(ayni(t.S.rival.b)&&m.includes(P)&&m.includes(t.UP.cok.n+' 3')&&!bos(m),dil+': eski kayıttaki rakip ve geçmiş yazılır, kaldırılan ad çıkmaz');
  d.querySelector('[data-ac="ansiklopedi"]').click();d.getElementById('ansT').children[2].click();m=d.getElementById('ansL').innerHTML;ok(m.includes('data-k="paraton"')&&!m.includes('data-k="trafo"')&&!bos(m),dil+': ansiklopedide kartı yok');
  const D=open(t.enc({w:'civi',b:U,gen:2,hp:3000}),dil),q=D.__t;await wait(30);
  for(const x of [t,q]){x.start('dalga');const G=x.G;Object.assign(G.b,U);G.visDone=true;G.t=G.run;for(let i=0;i<20*60;i++){G.p.hp=G.p.max;if(G.boss){G.boss.hp=G.boss.max;G.boss.x=G.p.x+300;G.boss.y=G.p.y}G.xp=0;x.step(1/60);if(!(i%60))x.draw()}ok(!!G.boss&&!G.over&&x.bir('paraton')&&x.rbir('paraton')&&ayni(G.rv.b),dil+(x===q?': eski düello bağlantısı':': eski kayıt')+' üç güçle yüklenir ve finalde oynanır')}
  Q.document.getElementById('pauseB').click();m=Q.document.getElementById('pOwn').textContent;ok(m.includes(P)&&!bos(m)&&!Q.errors.length&&!D.errors.length,dil+': duraklatma ekranında yalnız Paratoner yazar, sayfa hatası yok '+m+Q.errors.concat(D.errors).join(';'))}}
// ---------- Son boş yer: beş güç ve yarım birleşim varken eksik eş daha sık çıkar ----------
 {const P=open(null,'tr-TR'),t=P.__t,kur=(b,rv={},duel)=>{t.S={...t.S,enGen:9,rival:{w:'civi',b:rv,gen:0,hp:2400}};t.D=duel?{w:'civi',b:rv,gen:1,hp:2400,name:'Ali',id:'abcdef'}:null;t.start('civi');t.D=null;t.G.b={...b}};
  const es=(b,rv)=>{kur(b,rv);return t.eksikEs().sort().join()},bes={kalkan:2,vampir:1,suru:1,zehir:1,cok:1}; // eşi olmayan güç yalnız Sürü ve Çoğalma: beş güçte en az üç yarım bulunur
  ok(es(bes)==='diken,patlama,salgin','yarım birleşimin eksik eşi bulunur');
  ok(es({kalkan:1,iz:1,buz:1,sekme:1,zehir:1})==='cam,diken,girdap,kumar,salgin','birden çok yarım varsa hepsinin eşi aranır');
  ok(es({suru:1,cok:1,vampir:1,kalkan:1,ayna:1})==='diken,kirilma,patlama','üçlü birleşimin tek gücü eş aratmaz');
  ok(es({kalkan:1,cok:1,sekme:1,zehir:1})===''&&es({...bes,cam:1})==='','beş güçten azken ya da altı yer doluyken çalışmaz');
  ok(es({kalkan:1,diken:1,cok:1,sekme:1,zincir:1})==='','elinde bir çift varsa çalışmaz');
  ok(es({kumar:1,vampir:1,sekme:1,zehir:1,cok:1})===''&&es({vampir:1,patlama:1,kalkan:1,zehir:1,cok:1})==='','çiftin yanında yarım birleşimler de olsa çalışmaz');
  const pay=(b,k,rv,duel)=>{kur(b,rv,duel);let n=0;for(let i=0;i<4000;i++)n+=t.offer().includes(k);return n/4000},once=pay(bes,'girdap'),sonra=pay(bes,'diken'),kirmizi=pay(bes,'diken',{diken:3}),duello=pay(bes,'diken',{},true);
  ok(sonra>once*1.8&&sonra<.75,'son boş yerde eksik eş belirgin sık ama garanti değil çıkar ('+[once,sonra].map(x=>x.toFixed(2))+')');
  ok(kirmizi>once*1.8&&duello>once*1.8,'eş rakipte de varsa ve düelloda da öyle ('+[kirmizi,duello].map(x=>x.toFixed(2))+')');
  // Kırmızı kuralı: eş kırmızıyken de her ekranda kırmızısız bir seçenek kalır, otomatik seçim kırmızıyı almaz
  let hep=0,oto=0,esli=0;kur({kalkan:3,vampir:3,suru:3,zehir:3,cok:3},Object.fromEntries(t.UK.filter(k=>k!=='zincir').map(k=>[k,3])));t.G.kendi=true;
  for(let i=0;i<3000;i++){const o=t.offer(),red=k=>t.G.rv.b[k]&&!t.G.b[k];if(o.every(red))hep++;if(red(t.best(o)))oto++;if(o.includes('diken'))esli++;if(new Set(o).size!==3)hep++}
  ok(!hep&&!oto,'eş sık çıkarken de her ekranda kırmızısız bir seçenek kalır, otomatik seçim onu alır');ok(esli>3000*.3,'kırmızısız seçenek eklenirken aranan eş atılmaz ('+(esli/3000).toFixed(2)+')');
  ok(!P.errors.length,'son boş yerde sayfa hatası yok '+P.errors.join(';'))}
 console.log('Ansiklopedi');
 {const A2=open(null,'tr-TR',false,{zarSay:true}),t=A2.__t,d=A2.document,$=i=>d.getElementById(i),sekme=n=>$('ansT').children[n].click(),kartlar=()=>[...$('ansL').querySelectorAll('.ak')],kapali=()=>!!d.querySelector('[data-ek="ansiklopedi"]').hidden,ac=()=>d.querySelector('[data-ac="ansiklopedi"]').click(),anahtar=()=>kartlar().map(k=>k.querySelector('canvas').dataset.k);
  ok(kapali(),'açılışta kapalı');ac();ok(!kapali()&&d.querySelector('.ana').hidden&&A2.history.state?.ek==='ansiklopedi','menüdeki düğme açar, tarayıcı geçmişine bir adım ekler');
  const beklenen=[[...Object.keys(t.FOE),'rakip'],Object.keys(t.WEP),[...Object.keys(t.UP),...Object.keys(t.BIR).filter(k=>!t.gizli(k)),...t.GIZLI.map(()=>'gizli')],[...Object.keys(t.ARENA),'damla','can','halka','kirmizi','altin','akin','hazine']],zar=A2.__zar;
  ok(beklenen.every((b,n)=>{sekme(n);return anahtar().join()===b.join()}),'her yaratığın, silahın, gücün, birleşimin ve arenanın bir kartı var');
  const eksik=[...beklenen.flat(),...Object.keys(t.SAHNE)].filter(k=>{if(!t.SAHNE[k]||!beklenen.flat().includes(k)&&!t.GIZLI.includes(k))return true;try{t.resim(d.createElement('canvas'),k);return false}catch(e){return k+': '+e.message}});
  ok(!eksik.length,'her kartın resmi hatasız çiziliyor '+eksik.join());ok(Object.keys(t.FOE).every(k=>t.ANS[k]),'her yaratığın açıklaması var');
  ok(A2.__zar===zar,'resimler oynanışın zarını atmaz');
  const boş=[],turkce=[];const geriBas=async()=>{$('geriB').click();for(let i=0;i<100&&A2.history.state?.ek;i++)await wait(10);await wait(10)};await geriBas();ok(kapali()&&!d.querySelector('.ana').hidden&&!A2.history.state?.ek&&!$('ansL').children.length,'"Geri" düğmesi kapatır ve geçmişi toplar');
  for(const dil of ['tr','en']){if(dil==='en')$('langB').click();ac();for(let n=0;n<4;n++){sekme(n);for(const k of kartlar()){const y=k.querySelector('b').textContent,m=k.textContent;if(!y||m.length<y.length+15||/undefined|NaN|\{\d\}/.test(m))boş.push(y);if(dil==='en'&&TRCH.test(m))turkce.push(m)}if(dil==='en'&&TRCH.test(d.querySelector('[data-ek="ansiklopedi"]').textContent+$('ekT').textContent))turkce.push(n+'. sekme')}await geriBas()}
  ok(!boş.length,'her kartta ad ve açıklama var '+boş.join());ok(!turkce.length,'İngilizcede Türkçe metin kalmıyor '+turkce.join(' | '));
  sekme(1);ok(/Weak|Loses/.test($('ansL').textContent),'silah kartı kime yenildiğini yazar');const pop=f=>new Promise(r=>{A2.addEventListener('popstate',()=>setTimeout(r),{once:true});f()});
  $('geriB').click();await wait(0);ac();for(let i=0;i<100&&!A2.history.state?.ek;i++)await wait(10);ok(!kapali(),'kapatıp hemen açınca açık kalır');
  await pop(()=>A2.history.back());ok(kapali(),'tarayıcının geri tuşu kapatır');
  await pop(()=>A2.history.forward());ok(!kapali(),'ileri tuşu yeniden açar');await geriBas();ac();await pop(()=>A2.history.back());ok(kapali(),'ileri gidip açınca da geri tuşu kapatır');
  ac();t.start('civi');for(let i=0;i<120;i++)t.step(1/60);t.draw();const g=t.G,yer=g.p.x;t.resim(d.createElement('canvas'),'dalga');ok(t.G===g&&g.p.x===yer,'resim çizmek süren oyunun durumuna dokunmaz');t.draw();
  $('pauseB').click();birakIki(A2);await wait(400);$('toMenu').click();ok(kapali(),'menüye dönünce kapalı');ok(!A2.errors.length,'ansiklopedide sayfa hatası yok '+A2.errors.join(';'))}
 // Kamera deliği payı ekranların saydam kenarlığıdır: geçişli arka plan kenarlıktan başlamazsa tekrarlanıp üstte koyu bir şerit bırakır
 {const ov=[...open(null,'tr-TR').document.querySelectorAll('.ov')].map(e=>e.id),kotu=[...html.matchAll(/^\s*#(\w+)[^{\n ]*\{([^}]*)\}/gm)].filter(m=>ov.includes(m[1])&&/background:[^;]*gradient/.test(m[2])&&!/background:[^;]*border-box|background-origin:border-box/.test(m[2])).map(m=>m[1]);
  ok(ov.includes('end')&&!kotu.length,'geçişli arka planlı ekranlar kamera payını da boyar '+kotu)}
 console.log('Kalp, soluk leke, etiket zemini');
 {// Can, damladan şekliyle de ayrılır: yolunda kalp eğrileri vardır, XP damlasında yoktur
  const egri=[];const w=open(null,'tr-TR',false,{zarSay:true}),t=w.__t,g0=w.HTMLCanvasElement.prototype.getContext();w.HTMLCanvasElement.prototype.getContext=()=>new Proxy(g0,{get:(c,k)=>k==='bezierCurveTo'?(...a)=>egri.push(a):c[k]});const z=w.__zar,ciz=g=>{egri.length=0;t.SAHNE.deneme=()=>({gems:[{x:750,y:750,...g}]});t.resim(w.document.createElement('canvas'),'deneme');delete t.SAHNE.deneme;return egri.length};
  const xp=[1,3,10].map(v=>ciz({v})),can=ciz({v:0,h:1});
  ok(can>=4&&xp.every(n=>!n),'can damlası kalp, XP damlası damla çizilir ('+can+' / '+xp.join(' ')+')');
  ok(/Pembe kalp/.test(html)&&/pink heart/.test(html)&&!/Pembe damla/.test(html),'ansiklopedi can damlasını kalp diye anlatır');
  // Leke: aynı leke LEKE kadar soluk basılır, oynanış zarı atılmaz
  const al=[],q=open(null,'tr-TR',false,{zarSay:true,kayit:(k,v)=>{if(k==='globalAlpha')al.push(v)}}),s=q.__t;s.start('civi');const zar=q.__zar;al.length=0;s.stain(750,750,0,'#000',.4,2);s.splat({x:750,y:750,r:10});
  ok(s.LEKE>0&&s.LEKE<.6&&Math.abs(al[0]-.4*s.LEKE)<1e-9&&Math.abs(al[2]-.15*s.LEKE)<1e-9&&q.__zar===zar,'yerdeki lekeler soluk basılır, zar atmaz ('+al.join(' ')+')');
  ok(z===w.__zar&&!w.errors.length&&!q.errors.length,'kalp ve lekede sayfa hatası yok');
  // Zemin yalnızca güçlü ve zayıf etiketinde
  const z2=c=>new RegExp('#weps \\.tag\\.'+c+'\\{background:#[0-9a-f]{8}\\}').test(html);ok(z2('up')&&z2('eksi')&&!z2('ayni'),'güçlü ve zayıf etiketlerinin hafif renkli zemini var, denk olanın yok')}
 console.log('İstatistik paneli');
 {const Q=open(null,'tr-TR'),t=Q.__t,d=Q.document,$=i=>d.getElementById(i),bas=()=>{const e=new Q.Event('pointerdown',{bubbles:true});e.button=0;$('istB').dispatchEvent(e);$('istB').click()};
  const topla=o=>Object.values(o).reduce((a,b)=>a+b,0),yakin=(a,b)=>Math.abs(a-b)<1e-6*Math.max(1,Math.abs(b)),basla=(w,b)=>{t.S.rival={w:'civi',b:{},hp:2400,gen:0};t.start(w);Object.assign(t.G.b,b);t.G.spawn=1e9;t.G.magN=99;t.G.visDone=true;return t.G};
  const dusman=(G,ex)=>{const e={x:G.p.x+400,y:G.p.y,k:'yuru',r:12,hp:1e6,max:1e6,sp:0,d:0,xp:1,cd:99,id:1,h:{},...ex};G.E.push(e);return e};
  let G=basla('testere');t.draw();ok($('istL').hidden&&$('istB').getAttribute('aria-expanded')==='false'&&txt(Q,'istB')==='İstatistik','panel küçülmüş gelir');
  bas();ok(!$('istL').hidden&&$('ist').classList.contains('acik')&&/Verdiğin hasar0/.test(txt(Q,'istL')),'basınca büyür');bas();ok($('istL').hidden,'yeniden basınca küçülür');
  $('istB').focus();bas();bas();ok(d.activeElement!==$('istB'),'parmakla ya da fareyle basınca odak düğmede kalmaz');$('istB').focus();$('istB').click();ok(!$('istL').hidden&&d.activeElement===$('istB'),'klavyeyle de açılır, odak yerinde kalır');t.start('civi');ok(!$('istL').hidden&&t.S.istA===true,'açık bırakılan panel yeni run\'da açık gelir');
  {const Y=open(null,'tr-TR',false,{eski:Q});Y.__t.start('testere');ok(!Y.document.getElementById('istL').hidden,'uygulama kapanıp açılınca da açık gelir')}
  bas();t.start('civi');ok($('istL').hidden&&t.S.istA===false,'küçültülünce yeni run küçülmüş başlar');t.istAc(true);ok(!t.S.istA,'yalnız düğmeye basmak saklanır');t.istAc(false);
  const pe=e=>Q.getComputedStyle(e).pointerEvents;$('istB').click();ok(pe($('istB'))==='auto'&&pe($('hud'))==='none'&&!/#istL?\{[^}]*pointer-events/.test(html)&&!$('istL').querySelector('button'),'liste dokunuşu almaz, yalnız düğmesi alır');$('istB').click();
  {const k='dunkuben1',s=JSON.parse(Q.localStorage.getItem(k));Q.localStorage.setItem(k,JSON.stringify({...s,rival:{...s.rival,gen:4}}));bas();const y=JSON.parse(Q.localStorage.getItem(k));ok(y.rival.gen===4&&y.istA===true,'panel düğmesi yalnız kendi hâlini yazar, öbür sekmede ilerleyen rakibi ezmez');bas()}
  // Hasar
  G=basla('civi',{zehir:1,kumar:2,kirilma:1,cam:2,buz:1});G.p.hp=40;let e=dusman(G,{fz:99});for(let i=0;i<200;i++)t.hit(e,10,i%3?'silah':'zincir');
  ok(yakin(topla(G.ist.vur),topla(G.dmg))&&yakin(1e6-e.hp,topla(G.dmg)),'satırların toplamı düşmanın kaybettiği can kadar');
  ok(['silah','zincir','kumar','kirilma','cam'].every(k=>G.ist.vur[k]>0),'Kumar, Kırılma ve Son Nefes kendi payını gösterir');
  G=basla('civi');e=dusman(G,{hp:4});t.hit(e,500,'silah');ok(yakin(G.ist.vur.silah,4),'fazla vuruş sayılmaz');
  // Önlenen hasar: kalkanın tuttuğu, aynı darbenin kalkansız vurduğu kadar
  const darbe=(w,kalkan)=>{const G=basla(w,{kalkan:1});G.boss=dusman(G,{boss:1,k:'boss'});G.sh=kalkan;G.p.inv=0;const h=G.p.hp;t.hurt(20,'Rakibin mermisi',1);return{al:h-G.p.hp,...G.ist.koru}};
  let a1=darbe('mayin',false),a2=darbe('mayin',true);ok(a1.al>0&&a2.al===0&&yakin(a2.kalkan,a1.al)&&!a1.kalkan,'kalkanın engellediği, darbenin gerçek değeri ('+a2.kalkan+')');
  a1=darbe('testere',false);ok(yakin(a1.ustun,a1.al*.25)&&!darbe('mayin',false).ustun,'güçlü silahın eksilttiği hasar yazılır');
  const mermi=(w,ex)=>{const G=basla(w);t.step(1/60);const b=(G.blades||[])[0]||{x:G.p.x+40,y:G.p.y},a=Math.atan2(G.p.y-b.y,G.p.x-b.x);G.p.inv=0;G.F.push({x:b.x,y:b.y,vx:Math.cos(a)*190,vy:Math.sin(a)*190,d:9,life:3,boss:0,b:0,r:6,...(ex?ex(a):{})});t.step(1/60);return{G,n:topla(G.ist.koru)}};
  let m=mermi('testere');ok(m.G.F.length===0&&yakin(m.n,9)&&m.G.ist.koru.silah>0,'testerenin sana gelen mermiyi kesmesi sayılır');
  m=mermi('testere',a=>({vx:-Math.cos(a)*190,vy:-Math.sin(a)*190}));ok(m.G.F.length===0&&m.n===0,'senden uzaklaşan mermi sayılmaz');
  G=basla('testere');t.step(1/60);G.p.inv=0;{const b=G.blades[0],a=Math.atan2(G.p.y-b.y,G.p.x-b.x);for(let i=0;i<6;i++)G.F.push({x:b.x,y:b.y,vx:Math.cos(a)*190,vy:Math.sin(a)*190,d:9,life:3,boss:0,b:0,r:6});t.step(1/60)}ok(G.F.length===0&&yakin(topla(G.ist.koru),9),'aynı anda gelen altı mermi altı darbe sayılmaz');
  // İlk mermi 330 px ötede fırlayan bıçağa, ikincisi oyuncunun dibinde dönen bıçağa çarpar; ikisi ayrı anda vuracaktı
  G=basla('testere');t.step(1/60);G.p.inv=0;{const at=b=>{const a=Math.atan2(G.p.y-b.y,G.p.x-b.x);G.F.push({x:b.x,y:b.y,vx:Math.cos(a)*190,vy:Math.sin(a)*190,d:9,life:3,boss:0,b:0,r:6});t.step(1/60)};const uz={x:G.p.x+330,y:G.p.y};G.saws.push({...uz,vx:0,vy:0,t:0,r:20});at(uz);at(G.blades[0])}ok(G.F.length===0&&yakin(topla(G.ist.koru),18),'uzakta kesilen mermi yakındakini gizlemez ('+topla(G.ist.koru)+')');
  G=basla('civi',{kumar:1});G.ist.vur={silah:300,kumar:-18};ok(/Verdiğin hasar<\/span><b>282</.test(t.istYaz()),'eksiye düşen pay toplamı şişirmez');
  // Dolan can: azamiyi aşan kısmı sayılmaz
  G=basla('civi',{vampir:2});G.p.hp=G.p.max-5;G.gems.push({x:G.p.x,y:G.p.y,v:0,h:1});t.step(1/60);ok(yakin(G.ist.can.damla,5)&&G.p.hp===G.p.max,'can damlası gerçekten dolduğu kadar sayılır');
  G.p.hp=50;e=dusman(G,{hp:1});t.hit(e,9,'silah');ok(yakin(G.ist.can.vampir,.7)&&yakin(G.p.hp,50.7),'Vampir kendi satırında');t.take('can');ok(yakin(G.ist.can.nefes,30),'Nefes al sayılır');
  // Ekranlar
  G=basla('civi',{zincir:1});e=dusman(G);dusman(G,{x:G.p.x+300,id:2});for(let i=0;i<20;i++)t.hit(e,100,'silah');t.draw();$('istB').click();ok(/Çivi2\.\d{3}/.test(txt(Q,'istL'))&&/Zincir\d/.test(txt(Q,'istL')),'açık panelde güçlerin adı ve sayısı: '+txt(Q,'istL').slice(0,60));
  t.hit(e,100000,'zincir',false);G.t+=.3;t.draw();ok(/Zincir100\.\d{3}/.test(txt(Q,'istL')),'sayılar oyun sürerken yenilenir');
  const R0=Q.Math.random;let zar=0;Q.Math.random=()=>{zar++;return R0()};t.istYaz([6,3,3]);t.draw();Q.Math.random=R0;ok(zar===0,'panel oynanışın zarını atmaz');
  for(const u of t.UK)t.hit(e,1000,u,false);ok(t.istYaz([6,3,3]).split('<p>').length-1<=12&&/Diğer/.test(t.istYaz([6,3,3])),'çok güçte liste kısa kalır, kalanı Diğer olur');
  G.b={};for(const k of t.UK.slice(0,6))G.b[k]=1;G.xp=G.need;t.step(1/60);const kart=$('picks').textContent;ok(t.mode==='level'&&/Şimdiye kadar: .*hasar/.test(kart)&&/Verdiğin hasar/.test(txt(Q,'lvI')),'seviye ekranında güçlerin yaptığı görünür');
  t.take(G.offer[0]);$('pauseB').click();ok(/Verdiğin hasar/.test(txt(Q,'pI')),'duraklatınca tam liste görünür');
  // Yazı stili
  const sec=k=>d.querySelector('#pause [data-y='+k+']').click();ok($('ist').classList.contains('beyaz')&&d.querySelectorAll('#pause [data-y]').length===3,'üç yazı stili var, ilki beyaz');
  sec('sari');ok($('ist').classList.contains('sari')&&!$('ist').classList.contains('beyaz')&&JSON.parse(Q.localStorage.getItem('dunkuben1')).yazi==='sari','sarı seçilir ve saklanır');
  sec('kont');ok($('ist').classList.contains('kont')&&d.querySelector('#menu [data-y=kont]').getAttribute('aria-pressed')==='true','yüksek kontrast seçilir, menü ayarı da değişir');
  ok(open(null,'tr-TR',false,{eski:Q}).document.getElementById('ist').classList.contains('kont'),'yenileyince seçim kalır');$('resume').click();
  const I=open(null,'en-US'),i=I.__t;i.start('mayin');for(const k of ['vur','koru','can'])for(const q of ['silah','cevre','ustun','damla','nefes','yara','final','kalkan'])i.G.ist[k][q]=5;I.document.getElementById('istB').click();
  const iy=txt(I,'istB')+i.istYaz()+i.istYaz([6,3,3])+I.document.querySelector('#menu [data-yazi]').textContent;ok(!TRCH.test(iy)&&!/undefined/.test(iy)&&/Damage dealt/.test(iy)&&/High contrast/.test(iy),'panel İngilizcede çevrili');
  // DPS: son 5 saniyede giden can / 5
  G=basla('civi');e=dusman(G);ok(t.dps()===0&&/^<p class="bas"><span>DPS<\/span><b>0</.test(t.istYaz()),'DPS sıfırdan başlar');
  t.hit(e,500,'silah');ok(yakin(t.dps(),G.dmg.silah/5)&&yakin(G.dps.en,t.dps()),'run\'ın ilk vuruşu da 5 saniyeye bölünür, rekor şişmez ('+t.dps()+')');
  {const v=t.dps();G.t=4.8;ok(yakin(t.dps(),v),'vuruş 5 saniye boyunca sayılır');G.t=5.05;ok(yakin(t.dps(),0)&&yakin(G.dps.en,v),'5 saniye geçince anlık DPS\'ten düşer, en yüksek kalır')}
  G=basla('civi');e=dusman(G);{const V=[];let kotu=0,enY=0;for(let i=1;i<=60*40;i++){G.t=i/60;if(i%60<(i>1200&&i<1500?30:4)){const h=e.hp;t.hit(e,7,'silah',false);V.push([G.t,h-e.hp])}
    t.dps();    const n=V.reduce((q,[z,d])=>q+(z>G.t-4.9?d:0),0)/5,u=V.reduce((q,[z,d])=>q+(z>G.t-5.0001?d:0),0)/5,k=t.dps();enY=Math.max(enY,k);if(k<n-1e-6||k>u+1e-6)kotu++}
   ok(!kotu&&yakin(enY,G.dps.en)&&enY>3*topla(G.dmg)/G.t,'elle sayılanla aynı, en yüksek değer en yoğun 5 saniyenin ('+Math.round(enY)+')');ok(G.dps.k.length===t.DPS.goz,'vuruş arttıkça kayıt büyümez');G.t+=400;ok(t.dps()===0,'uzun aradan sonra sıfırlanır')}
  G=basla('civi',{kumar:3});e=dusman(G,{hp:40});for(let i=0;i<30;i++)t.hit(e,5000,'silah');ok(yakin(t.dps(),8),'Kumar\'ın fazlası sayılmaz: 40 canlıya en çok 40 yazılır');
  e=dusman(G,{alt:1e6-10,id:3});t.hit(e,900,'silah');ok(yakin(t.dps(),10),'canı çizgide duran düşmana giden yalnız gerçek can sayılır');
  {const R1=Q.Math.random;let z=0;Q.Math.random=()=>{z++;return R1()};G.dps.y+=5;t.dps();Q.Math.random=R1;ok(z===0,'DPS zar atmaz')}
  ok(/<span>DPS<\/span><b>11</.test(t.istYaz([1,1,1]))&&/<span>DPS<\/span>/.test(t.istYaz()),'DPS panelde, duraklatmada ve seviye ekranında yazar');
  // Küçük ekran: satırlar bitince başlıklar da sondan gizlenir. Ölçüler 14 px yazının satır boyu; binlik sayıda "Verdiğin hasar" iki satıra iner
  {G=basla('civi');const L=$('istL'),W=Q.innerWidth,H=Q.innerHeight,kutu=(x,y,w,h)=>({x,y,left:x,top:y,width:w,height:h,right:x+w,bottom:y+h}),olc=(gen,yuk,x,y,w,soz)=>{Q.innerWidth=gen;Q.innerHeight=yuk;L.getBoundingClientRect=()=>kutu(x,y,w,8+L.querySelectorAll('p').length*18.9+Math.max(0,L.querySelectorAll('.bas').length-1)*4+(/hasar<\/span><b>\d{3}\./.test(L.innerHTML)?18.9:0));
    $('soz').getBoundingClientRect=()=>soz?kutu(90,soz,460,58):kutu(0,0,0,0);t.istAc(true);return{alt:L.getBoundingClientRect().bottom,bas:[...L.querySelectorAll('.bas span')].map(e=>e.textContent).join()}};
   G.ist.vur={silah:123456,zehir:98765,zincir:54321};G.ist.koru={kalkan:1200,ustun:800};G.ist.can={damla:300,vampir:200};
   const dik=olc(360,640,12,182,166),yan=olc(640,360,46,149,180,236),genis=olc(412,915,12,171,180);
   ok(dik.alt<=286&&dik.bas==='DPS,Verdiğin hasar,Önlenen hasar','360×640: açık panel karakterin üstünde biter ('+dik.alt.toFixed(0)+' '+dik.bas+')');
   ok(yan.alt<=230&&/^DPS,Verdiğin hasar/.test(yan.bas),'640×360: açık panel iki satırlık altyazının üstünde biter ('+yan.alt.toFixed(0)+' '+yan.bas+')');
   ok(genis.alt<=423.5&&genis.bas==='DPS,Verdiğin hasar,Önlenen hasar,Dolan can'&&L.querySelectorAll('p').length>8,'geniş telefonda bütün başlıklar ve satırlar durur');
   delete L.getBoundingClientRect;delete $('soz').getBoundingClientRect;Q.innerWidth=W;Q.innerHeight=H;t.istAc(false)}
  // Oynanan bir run'da: panel hiç açılmasa da adımlar sayar, son vuruş da girer
  G=basla('civi');e=dusman(G,{x:G.p.x+120,hp:60,max:60});for(let i=0;i<600&&!e.dead;i++)t.step(1/60);ok(e.dead&&yakin(topla(G.dps.k)+G.dps.y,60)&&G.dps.en>0&&G.dps.en<=12+1e-6,'adımlar kendiliğinden sayar ('+G.dps.en+')');t.dps();ok(yakin(G.dps.en,12),'5 saniyede giden 60 can 12 eder');
  G=basla('civi');e=dusman(G);t.hit(e,1000,'silah');G.killer='Yürüyen';t.finish(false);ok(yakin(G.dps.en,200),'son vuruş da en yükseğe girer');
  // Bitiş ekranı: en yüksek ve ortalama
  const bitir=(w,win,ex={})=>{const g=w.__t;g.D=null;g.S.rival={w:'civi',b:{},hp:2400,gen:1};g.start('civi');const G=g.G;Object.assign(G,ex);G.t=100;G.dmg={silah:9000,cevre:1000};G.dps.en=1234.4;if(win){G.boss={hp:0,max:10};G.bossT=60}else G.killer='Yürüyen';return G};
  for(const [w,r] of [[Q,/En yüksek DPS \(5 sn\)1\.234Ortalama DPS100/],[I,/Peak DPS \(5 s\)1,234Average DPS100/]]){const c=w.document.getElementById('eD');for(const win of [true,false]){bitir(w,win);w.__t.finish(win);ok(r.test(c.textContent)&&c.querySelectorAll('.dps b').length===2&&(win?c.firstElementChild.className==='dps':c.firstElementChild.tagName==='B'),(win?'kazanınca':'kaybedince')+' en yüksek ve ortalama DPS yazar: '+c.textContent.slice(0,70))}}
  {const g=bitir(Q,false);g.t=2;g.dmg={silah:300};g.dps.en=60;t.finish(false);ok(/DPS \(5 sn\)60Ortalama DPS60/.test(txt(Q,'eD')),'çok kısa run\'da ortalama en yükseği geçmez')}
  {const g=bitir(Q,false);g.dmg={};t.finish(false);ok(!d.querySelector('#eD .dps'),'hiç vurmadan biten run\'da DPS yazmaz');const h=JSON.stringify(t.S);ok(!/"dps"/.test(h),'DPS kayda ve geçmişe girmez')}
  ok(Q.errors.length===0&&I.errors.length===0,'panelde sayfa hatası yok '+Q.errors.concat(I.errors).join(';'))}
 console.log('Sınırsız mod');
 {for(const dil of ['tr-TR','en-US']){const w=open(null,dil),t=w.__t,d=w.document,$=i=>d.getElementById(i),en=dil!=='tr-TR',dok=()=>{const S=JSON.parse(JSON.stringify(t.S));delete S.hist;delete S.omur;delete S.tips;return JSON.stringify(S)},
    ilerle=(sn,can=true)=>{const son=t.G.t+sn;while(!t.G.over&&t.G.t<son){if(can)t.G.p.hp=t.G.p.max;if(t.mode==='level')t.take(t.G.offer[0]);else t.step(1/60)}},ol=()=>{t.G.p.inv=0;t.G.sh=false;t.G.p.hp=1;t.hurt(1e6,'Yürüyen')};
   t.start('civi');ilerle(25);ol();$('toMenu').click();$('geriB').click();await wait(60); // önceden normal bir run var
   const S0=dok(),skor0=JSON.stringify(t.T.skor),w0=JSON.stringify([t.S.omur.r,t.S.omur.z,t.S.omur.w]);
   ok($('snzA').textContent.includes(en?'Endless mode':'Sınırsız mod')&&!$('snzA').hidden&&!!($('oynaB').compareDocumentPosition($('snzA'))&4),'ana ekranda Oyna\'nın altında sınırsız modun tuşu var '+dil);
   $('snzA').click();await wait(30);ok(t.D.snz&&/30/.test(txt(w,'rival'))&&txt(w,'rival').includes(en?'Colossus':'Azman')&&!/−%|−20/.test(d.getElementById('menu').textContent.replace(txt(w,'end'),'')),'silah ekranı modu anlatır, rakip ve karşılık yazmaz');
   $('leave').click();await wait(30);ok(!t.D&&JSON.stringify(t.S.rival)===JSON.stringify(JSON.parse(S0).rival),'normal oyuna dönülür, rakip yerinde');$('geriB').click();await wait(60);$('snzA').click();await wait(30);
   t.start('testere');ok(t.G.snz&&t.G.run===Infinity&&!t.G.duel===!t.D&&t.G.ar==='meydan','mod finalsiz ve düz arenada başlar');
   const say={},bak=()=>{for(const e of t.G.E)say[e.k+':'+e.id]=[e.k,t.dalgaNo()]};
   while(t.G.t<480&&!t.G.over){t.G.p.hp=t.G.p.max;t.G.p.inv=9;if(t.mode==='level'){t.take(t.G.offer[0]);continue}t.step(1/60);if(t.G.t%1<.02){bak();for(const e of t.G.E.slice())if(!e.dead)t.kill(e,'silah')}if(t.G.boss||t.G.vis)break}
   const ilk=k=>Math.min(...Object.values(say).filter(x=>x[0]===k).map(x=>x[1]));
   ok(t.G.t>=480&&!t.G.boss&&!t.G.vis&&!t.G.over,'8 dakika geçer: ne yoklama gelir ne rakip');ok(t.dalgaNo()===17&&ilk('dev')<=t.SNZ.dev.ilk&&ilk('azman')===t.SNZ.azman.ilk,'dalgalar sayılır, önce dev sonra daha güçlüsü gelir: '+[ilk('dev'),ilk('azman')]);
   t.draw();ok(/^8:0/.test(txt(w,'clock')),'saat geri saymaz, dayanılan süreyi gösterir');
   ol();await wait(1300);const o=t.T.snz;
   ok(dok()===S0&&JSON.stringify(t.T.skor)===skor0&&!t.T.kisa&&JSON.stringify([t.S.omur.r,t.S.omur.z,t.S.omur.w])===w0&&!t.S.dene===!JSON.parse(S0).dene,'rakibe, denemelere, galibiyet sayılarına ve öbür skorlara dokunmaz');
   ok(o.sure===Math.floor(t.G.t)&&o.kesilen===t.G.kills&&o.p===o.sure*10+o.kesilen&&o.p===t.puan(t.skor()),'puan: saniyede 10, yaratık başına 1');
   ok(txt(w,'eT')===(en?'You fell on wave 17':'17. dalgada düştün')&&$('eQ').hidden&&$('eG').hidden&&$('againC').hidden&&txt(w,'eK').includes(o.p.toLocaleString(en?'en-US':'tr'))&&!$('eSend').hidden,'sonuç ekranı dalgayı ve skoru yazar, yeni gölge ya da rakip sözü yok: '+txt(w,'eT'));
   ok(t.S.hist[0].snz===17&&!t.S.hist[0].win,'geçmişe dalgasıyla yazılır');
   if(en)ok(!TRCH.test($('end').textContent)&&!TRCH.test($('topT').textContent),'İngilizcede Türkçe kalmaz');
   $('eSend').click();await wait(60);ok(d.querySelector('[data-tur=snz]').getAttribute('aria-pressed')==='true'&&txt(w,'topMe').includes(o.p.toLocaleString(en?'en-US':'tr'))&&(!en||!TRCH.test($('topD').textContent.replace('Türkçe',''))),'"Sıralamaya bak" modun sekmesini açar, en iyi skorun yazar');
   $('geriB').click();await wait(60);$('snzA').click();await wait(30);t.start('sacma');ilerle(15);$('pauseB').click();birakIki(w);ok(t.T.snz.p===o.p,'20 saniyeden önce bırakılan ve düşük olan skor en iyiyi değiştirmez');
   ok(w.errors.length===0,'hata yok '+w.errors.join(';'))}
  {const w=open(null,'tr-TR'),t=w.__t;t.face={me:{toDataURL:()=>''},rv:{toDataURL:()=>''},px:'0'.repeat(192)};t.D=t.snzD();t.start('civi');for(let i=0;i<60*600&&!t.G.over;i++)t.mode==='level'?t.take(t.G.offer[0]):t.step(1/60);ok(t.G.over&&t.G.t<480&&t.T.snz.p<5000,'hiç yürümeyen uzun dayanamaz: '+Math.round(t.G.t)+' sn');await wait(1300);ok(!w.document.getElementById('eSend').hidden&&w.document.getElementById('eFace').hidden,'yüz bağlantıyla gitmediği için sonuçta yüz tuşu çıkmaz');}
  {const w=open(null,'tr-TR'),t=w.__t,G=()=>t.G,kur=()=>{t.D=t.snzD();t.start('civi');t.spawn('azman',0,{x:1000,y:1000});const e=G().E[G().E.length-1];G().p.x=1000;G().p.y=1250;G().p.inv=0;G().spawn=99;e.cd=0;return e},
    yuru=(n,f)=>{for(let i=0;i<n;i++){G().spawn=99;G().cd=99;f?.();t.step(1/60)}};
   // Hazine altını her dakika katlanır, x4'te durur; kat çember açılırken belirlenir ve ekranda yazar
   for(const dil of ['tr-TR','en-US']){const w=open(null,dil),t=w.__t,en=dil!=='tr-TR',kat=()=>txt(w,'kat');t.D=t.snzD();t.start('civi');const G=t.G;t.S.tips=new Proxy({},{get:()=>1});
    const ad=n=>{for(let i=0;i<n*60;i++){G.spawn=1e9;G.magN=99;G.xp=-1e9;G.p.hp=G.p.max;G.E=[];t.step(1/60)}},al=sn=>{const a=t.omur().a;G.t=sn;G.dlg=t.dalgaNo();G.olay=null;G.parts=[];G.olP=[{k:'hazine',at:sn}];ad(.05);const acil=G.ban,o=G.olay;t.draw();const ust=kat();let para=0;for(let i=0;i<900&&G.olay;i++){G.p.x=o.x;G.p.y=o.y;ad(1/60)}para=G.parts.filter(q=>q.para).length;return{n:t.omur().a-a,acil,dolu:G.ban,ust,para}};
    for(const [sn,k] of [[5,1],[65,2],[130,3],[200,4],[560,4],[1280,4]]){const r=al(sn),b=en?'Treasure x':'Hazine x';ok(r.n===14*k&&r.ust===b+k&&r.dolu.includes('+'+14*k)&&(k===1)===!/ \(x\d+\)$/.test(r.dolu)&&r.para===Math.min(14*k,42)&&(k===1||r.acil.endsWith('x'+k)),dil+' '+sn+'. saniyede hazine '+k+' kat: '+[r.n,r.ust,r.acil,r.dolu,r.para])}
    {const r=al(238);ok(r.n===56,dil+' dolarken dakika dönerse açıldığı kat geçerli kalır: '+r.n)}
    ok(!en||!TRCH.test([kat(),G.ban].join()),'kat yazıları çevrili');ok(!w.errors.length,'hata yok '+w.errors.join(';'));
    t.D=null;t.S.rival=t.FIRST;t.start('civi');t.G.t=200;t.draw();ok(t.altinKat()===1&&w.document.getElementById('kat').hidden&&!kat(),'normal oyunda kat yoktur, yazısı görünmez');w.close()}
   kur();yuru(3);ok(G().vurgu.length===1,'Azman vuracağı yeri önceden işaretler');const can=G().p.hp;yuru(75);ok(G().p.hp<can,'çemberde kalan hasar alır');
   kur();yuru(3);const c2=G().p.hp;G().p.y=1420;yuru(70);ok(G().p.hp===c2&&!G().vurgu.length,'çemberden çıkan kurtulur');
   const e=kur();yuru(3);const c3=G().p.hp;t.kill(e,'silah');yuru(75);ok(G().p.hp===c3,'Azman ölürse vuruşu gelmez');
   const e2=kur();yuru(3);const c4=G().p.hp;yuru(75,()=>{e2.sm=G().t+.2});ok(G().p.hp===c4,'sersemleyen Azman\'ın vuruşu gelmez');
   kur();G().b={suru:3};for(const k of Object.keys(t.FOE))G().dost.push({x:1000,y:1100,k,r:t.FOE[k].r,t:5,id:1,a:0});yuru(120);ok(!w.errors.length,'her yaratığın gölgesi dövüşebilir');}
  {const w=open(null,'tr-TR'),t=w.__t;t.start('civi');for(let i=0;i<60*200;i++){t.G.p.hp=t.G.p.max;t.mode==='level'?t.take(t.G.offer[0]):t.step(1/60)}ok(!t.G.E.some(e=>e.k==='azman')&&!t.G.vurgu.length,'normal oyunda Azman yok')}}
 console.log('Uzun final ve imza hamlesi');
 {const P=open(null,'tr-TR'),t=P.__t,F=t.FIN,I=t.IMZA,yakin=(a,b)=>Math.abs(a-b)<.02;
  const gir=(rv={},hp=2000)=>{t.S.mute=true;t.S.rival={w:'civi',b:{buz:2},gen:1,hp,...rv};t.D=null;t.start('civi');const G=t.G;G.visDone=true;G.magN=99;G.t=G.run-.01;t.step(1/60);t.step(1/60);G.boss.cd=99;G.boss.sx=99;return G};
  // dps hasarı aralıksız vurulur; oyuncu ölmez, silahı susar
  const dov=(G,dps,sn,f)=>{for(let i=0;i<sn*60&&G.boss.hp>0;i++){const b=G.boss;G.p.hp=G.p.max;G.B=[];G.wcd=G.cd=99;b.cd=99;b.sx=99;b.hp-=dps/60;b.al=(b.al||0)+dps/60;t.step(1/60);f&&f(b)}return G.t-G.bossT};
  let G=gir();const uz=dov(G,900,90);ok(uz>=35&&uz<=F.sure+2,'çok güçlü vurana karşı da final en az 35 sn sürer ('+uz.toFixed(0)+' sn)');
  // Hasar sona yığılsa ya da rakip yoklamadan yaralı gelse de süre tutar
  const gec=oran=>{G=gir();G.boss.hp*=oran;let i=0;for(;i<6000&&G.boss.hp>0;i++)dov(G,i<900?40:3000,1/60);return i/60},s1=gec(1),s2=gec(.7);ok(s1>=35&&s2>=35&&s1<60,'sonradan yüklenene ve yaralı rakibe karşı da en az 35 sn sürer ('+s1.toFixed(0)+' ve '+s2.toFixed(0)+' sn)');
  {G=gir();let i=0;for(;i<6000&&!G.over&&!G.boss.dead&&G.boss.hp>0;i++){dov(G,40,1/60);if(i>1200&&i%60===0)t.hit(G.boss,1e6,'silah')}ok(i/60>=35&&i/60<45,'tek vuruşta her şeyi deviren hasar da finali 35 sn dolmadan bitiremez ('+(i/60).toFixed(0)+' sn)')}
  G=gir({},5000);dov(G,60,20);ok(G.boss.max===5000&&!(G.yum<1),'zayıf vurana ek can gelmez');
  G=gir();dov(G,900,3);const o=G.boss.hp/G.boss.max,m0=G.boss.max;G.boss.al+=2000;t.step(1/60);ok(G.boss.max>m0&&yakin(G.boss.hp/G.boss.max,o),'can büyürken can çubuğundaki oran değişmez');
  ok(G.yum<1&&yakin(G.yum,(2000/G.boss.max)**F.yum),'can ne kadar büyürse alınan hasar o kadar hafifler');
  const can=k=>{G.yum=k;G.p.hp=G.p.max;G.p.inv=0;G.over=false;t.hurt(20,'Rakibin mermisi');return G.p.max-G.p.hp};ok(yakin(can(.5)*2,can(1)),'hafifleme finaldeki vuruşlara işler');
  {G.yum=.5;G.b.kalkan=1;G.sh=true;G.p.inv=0;const o=G.ist.koru.kalkan||0;t.hurt(20,'Rakibin mermisi');ok(yakin(G.ist.koru.kalkan-o,10),'istatistik panelinde kalkanın engellediği de hafiflemiş hasardır');G.b.kalkan=0;G.sh=false}
 // Rakip inince yerdeki damlalar oyuncuya akar
  {const yer=(damla,hp=100,o={})=>{t.S.mute=true;t.S.rival={w:'civi',b:{buz:2},gen:1,hp:2000};t.D=null;t.start('civi');const g=t.G;Object.assign(g,{visDone:true,magN:99,t:t.RUN-.01},o);g.p.hp=hp;g.gems=damla.map(q=>({v:0,...q}));t.step(1/60);if(!g.boss)t.step(1/60);g.boss.cd=g.boss.sx=99;return g},
    adim=(g,sn)=>{let n=0;for(let i=0;i<sn*60;i++){if(t.mode==='level'){n++;t.take(g.offer[0])}g.boss.cd=g.boss.sx=99;g.p.inv=9;t.step(1/60)}return n},R2=(i,n)=>({x:20+1460*(i*37%n)/n,y:20+1460*(i*61%n)/n});
   let g=yer(Array.from({length:300},(_,i)=>({...R2(i,300),v:1})));ok(g.gems.length>200&&g.gems.every(q=>q.m),'rakip inince yerdeki bütün damlalar oyuncuya akmaya başlar');adim(g,1.4);ok(!g.gems.length,'harita 1,4 sn içinde temizlenir ('+g.gems.length+' damla kaldı)');
   g=yer([{x:20,y:20,v:1000}],100,{L:18,need:333});ok(t.mode==='play','damla yoldayken seviye ekranı açılmaz');let ilk=null,son=null,n=0;for(let i=0;i<120;i++){if(t.mode==='level'){n++;ilk??=i;son=i;t.take(g.offer[0])}g.boss.cd=g.boss.sx=99;g.p.inv=9;t.step(1/60)}ok(n===1&&g.L===19&&Math.round(g.xp)===267,'çekilen XP çekim noktasındaki kadar sayılır, '+n+' seviye açılır (kalan '+g.xp+')');
   g=yer([{x:20,y:20,v:700},{x:1480,y:1480,v:700},{x:760,y:300,v:700}],100,{L:18,need:333});ilk=son=null;n=0;for(let i=0;i<150;i++){if(t.mode==='level'){n++;ilk??=i;son=i;t.take(g.offer[0])}g.boss.cd=g.boss.sx=99;g.p.inv=9;t.step(1/60)}ok(n>1&&son-ilk<=n&&ilk<84,'birden çok seviye gelirse ekranlar final başında art arda açılır ('+n+' seviye, '+(ilk/60).toFixed(1)+' sn)');
   // Can damlaları: eksik canı doldurur; can doluysa yalnızca biri saklanır ve can eksilince bir kez kullanılır
   const can5=Array.from({length:5},(_,i)=>({x:300+i*200,y:200,h:1}));
   g=yer(can5);adim(g,1.5);ok(g.p.hp===100&&g.cep===1&&!g.gems.length,'can doluyken gelen can damlaları haritada kalmaz, biri saklanır');
   g.p.hp=90;adim(g,.1);ok(g.p.hp===90&&g.cep===1,'saklanan damla az eksikte harcanmaz');g.p.hp=60;adim(g,.1);const c1=g.p.hp;adim(g,.5);ok(yakin(c1,75)&&yakin(g.p.hp,75)&&!g.cep,'can eksilince 15 can verir, bir kez kullanılır ('+g.p.hp+')');
   g=yer(can5.slice(0,3),40);adim(g,1.5);ok(yakin(g.p.hp,100)&&g.cep===1,'biri saklanınca öbürleri eksik canı doldurur ('+g.p.hp+')');
   g=yer(can5.slice(0,2),20);ok(yakin(g.p.hp,70),'final öncesi can dolumu aynı');adim(g,1.5);ok(yakin(g.p.hp,100)&&!g.cep,'can eksikken gelen damlalar doğrudan doldurur ('+g.p.hp+')');
   g=yer([]);g.gems.push({x:g.p.x>750?100:1400,y:750,v:3});adim(g,1);ok(g.gems.some(q=>!q.m),'final sırasında düşen damla yerinde kalır, yürüyüp toplanır');
   g=yer([{x:760,y:750,v:4,m:1}]);ok(!g.gems.some(q=>q.hiz)&&g.xp===4,'yakındayken çekilmeye başlamış damla tam değerinde kalır ('+g.xp+')');
   {t.D={w:'civi',b:{},gen:1,hp:2000,name:'A',id:'',to:'',code:''};t.start('civi');const d=t.G;d.t=d.run-.01;d.magN=99;d.gems=[{x:20,y:20,v:1},{x:1480,y:20,v:1}];t.step(1/60);if(!d.boss)t.step(1/60);adim(d,1.4);ok(d.boss&&!d.gems.length,'düelloda da harita temizlenir');t.D=null}
   t.start('civi');ok(!t.G.cep,'saklanan damla yeni run\'a geçmez')}
  // Yarı can: evre bir kez başlar, eski atışlar silinir, hamleler ara ara yinelenir
  G=gir({b:{zincir:2}});let n=0;G.F=[{x:1,y:1,vx:0,vy:0,t:9,d:1,r:5,boss:1}];const h=t.IMZA.zincir.f;t.IMZA.zincir.f=(...a)=>{n++;h(...a)};
  dov(G,900,4);ok(!G.yari&&n===0&&G.boss.im==null,'yarı candan önce hamle yok');G.boss.hp=G.boss.max*.49;t.step(1/60);ok(G.yari&&!G.F.some(f=>f.boss)&&/İmza hamlesi: Yıldırım yolu/.test(G.ban),'yarı canda ikinci evre açılır, hamlenin adı yazar');
  const pen=[];let ac=null;dov(G,0,F.ilk+F.ara+1,b=>{if(b.im<F.hazir){ac=ac||[b.x,b.y,0,0];ac[2]++;ac[3]=Math.max(ac[3],Math.hypot(b.x-ac[0],b.y-ac[1]))}else if(ac){pen.push(ac);ac=null}});ok(n===2,'hamle yinelenir ('+n+')');
  ok(pen.length===2&&pen.every(q=>q[2]>=F.hazir*60-3&&q[3]<.01),'her hamleden önce rakip '+F.hazir+' sn yerinde durup hazırlanır ('+pen.map(q=>q[2]+' adım, '+q[3].toFixed(1)+' px').join('; ')+')');t.IMZA.zincir.f=h;t.draw();ok(P.document.getElementById('bossbar').className==='yari','can çubuğu ikinci evreyi gösterir');
  // On hamlenin hepsi her düzeyde çalışır, çizilir ve bir tehlike bırakır
  const bos=[];for(const k in I)for(const l of [1,3]){G=gir({b:k==='cift'?{}:{[k]:l}});G.boss.hp=G.boss.max*.4;let g=0;for(let i=0;i<60*9;i++){G.p.hp=G.p.max;G.boss.hp=Math.max(G.boss.hp,G.boss.max*.3);G.boss.cd=99;G.boss.sx=99;t.step(1/60);if(i%4===0)t.draw();g=Math.max(g,G.F.filter(f=>f.boss).length+G.zone.length+G.fr.length)}if(!g||t.imza(G.rv)!==k)bos.push(k+l)}
  ok(!bos.length&&!P.errors.length,'on hamle de çalışır ve çizilir '+bos.join()+P.errors.join(';'));
  ok(Object.keys(I).every(k=>k==='cift'||t.UK.includes(k)),'hamleler var olan güçlere bağlı');
  // Hangi hamle: kayıtlı imza, yoksa en yüksek düzey, o da yoksa çift halka
  ok(t.imza({b:{buz:3,iz:1,zehir:2}})==='zehir'&&t.imza({b:{iz:1,zehir:2},imza:'iz'})==='iz'&&t.imza({b:{zehir:2},imza:'iz'})==='zehir'&&t.imza({b:{buz:3}})==='cift','eski kayıtta en yüksek güç, hiç yoksa çift halka');
  // Kazananın en çok hasar veren gücü gölgesine geçer, bağlantıda da gider
  G=gir();G.b={iz:1,zehir:3};G.dmg.iz=900;G.dmg.zehir=50;G.dmg.silah=5000;G.boss.hp=1;G.boss.al=1;t.hit(G.boss,1e5,'silah',false);t.step(1/60);
  ok(t.S.rival.imza==='iz','kazananın en çok hasar veren gücü gölgesinin imzası olur ('+t.S.rival.imza+')');
  const kod=t.enc(t.S.rival),g=t.dec('bak '+kod+' hadi'),eski=t.dec(kod.replace(/-i.$/,''));ok(/-i[0-9a-h]$/.test(kod)&&g.imza==='iz'&&g.raw===kod,'imza bağlantıda gider');
  ok(eski&&!eski.imza&&eski.code===g.code&&t.imza(eski)==='zehir','eski bağlantı da çalışır, aynı meydan okuma sayılır');
  t.D=g;t.start('civi');ok(t.imza(t.G.rv)==='iz','düelloda karşı tarafın imza hamlesi çıkar');t.D=null;
  ok(!P.errors.length,'finalde sayfa hatası yok '+P.errors.join(';'));
  const Q=open(null,'en-US'),q=Q.__t;q.S.mute=true;const kalan=[];for(const k in q.IMZA){q.S.rival={w:'civi',b:{[k]:1},gen:1,hp:2000};q.start('civi');q.G.visDone=true;q.G.t=q.G.run-.01;q.step(1/60);q.step(1/60);q.G.boss.hp=q.G.boss.max*.4;q.step(1/60);if(!/^Signature move: /.test(q.G.ban)||TRCH.test(q.G.ban)||q.G.ban.endsWith(q.IMZA[k].n))kalan.push(q.G.ban)}
  ok(!kalan.length,'hamle adları İngilizce de var '+kalan.join())}
 console.log('Sürpriz olaylar');
 {const Q=open(null,'tr-TR',false,{zarSay:true}),t=Q.__t,O=t.OLAY,ban=()=>t.G.ban,xp=()=>t.G.gems.reduce((a,g)=>a+g.v,0);t.S.mute=true;
  const kur=(k,o={})=>{t.D=null;t.S.ar='meydan';t.S.rival={w:'civi',b:{},hp:2400,gen:0};t.start('civi');const G=t.G;Object.assign(G,{spawn:1e9,magN:99,visDone:true,cd:1e9,min:99,t:25,olP:[{k,at:25}]},o);t.S.tips={yuru:1,damla:1,can:1,halka:1,yokla:1,final:1,oto:1,goz:1};t.inp.x=t.inp.y=0;return G},
   adim=(G,sn,fn)=>{for(let i=0;i<sn*60&&!G.over;i++){G.spawn=1e9;G.cd=1e9;if(fn)fn(G);t.step(1/60)}},son=(o,b=O.bekle)=>o.at+b+Math.max(O[o.k].sure,o.k==='hazine'?O.hazine.sure+O.hazine.n*O.hazine.ara:0);
  // Plan
  t.D=null;t.start('civi');const P=Array.from({length:4000},()=>t.olayPlan()),iki=P.filter(p=>p.length===2).length/4000,tur={};for(const p of P)for(const o of p)tur[o.k]=(tur[o.k]||0)+1;
  ok(P.every(p=>p.length===1||p.length===2&&p[0].k!==p[1].k&&p[0].at<p[1].at)&&iki>.5&&iki<.7,'her run\'da bir ya da iki, birbirinden farklı olay var (iki olay %'+Math.round(iki*100)+')');
  ok(['altin','akin','hazine'].every(k=>tur[k]>1000)&&new Set(P.map(p=>p.map(o=>o.k).join())).size===9,'üç olay da çıkar, bütün dizilişler görülür');
  ok(P.every(p=>p[0].at<100&&(p[0].at>30||p[0].k!=='akin')),'ilki ilk 100 saniyede gelir, en erken aralıkta akın çıkmaz');
  const dolu=[...t.MAG.at.map(a=>[a,a+t.MAG.life]),[t.VIS.at,t.VIS.at+t.VIS.len],[t.GOZ.at,t.GOZ.at+t.GOZ.len],...[60,120,180,240,300].map(a=>[a,a+3]),[t.RUN,1e9]];
  ok(P.every(p=>p.every(o=>dolu.every(([a,b])=>son(o)<=a||o.at>=b))),'ipucunu bekleyip en geç başlasa da çekim noktasına, yoklamaya, göz ucuna, dakika sürüsüne ve finale değmez');
  t.D={w:'civi',b:{},hp:2400,gen:0,name:'X',id:'',to:'',code:''};t.start('civi');t.step(1/60);{const z=Q.__zar,p=JSON.stringify(t.G.olP);ok(t.G.olP.length===O.uzun.length&&Array.from({length:20},()=>JSON.stringify(t.olayPlan())).every(q=>q===p)&&Q.__zar===z,'düelloda herkese aynı saniyede aynı olay çıkar');
   ok(O.uzun.length&&O.uzun.every(o=>dolu.every(([a,b])=>son(o,0)<=a||o.at>=b)),'düellodaki olaylar da başka anlara değmez');
   t.D.kisa=1;t.start('civi');t.step(1/60);ok(JSON.stringify(t.G.olP)===JSON.stringify(O.kisa)&&O.kisa.every(o=>t.MAG.kisa.every(a=>son(o,0)<=a||o.at>=a+t.MAG.life)&&(son(o,0)<=60||o.at>=63)&&son(o,0)<120),'kısa düellodaki olay da başka anlara değmez')}
  // Altın koşucu
  let G=kur('altin');G.b.kalkan=1;G.sh=true;G.st=9;adim(G,.1);let e=G.olay&&G.olay.e;ok(e&&e.kacan&&/Altın koşucu/.test(ban())&&Math.hypot(e.x-G.p.x,e.y-G.p.y)>200,'altın koşucu uzakta belirir, duyurulur');
  adim(G,3,()=>{G.p.x=e.x;G.p.y=e.y;G.E=G.E.filter(q=>q===e)});ok(G.p.hp===G.p.max&&G.sh&&G.st===9,'değince can almaz, kalkanı ve seriyi bozmaz');
  {let kac=[],dis=0;for(const [a,b,s] of [[750,750,1],[60,60,1],[1440,60,-1],[750,1460,1]]){G=kur('altin');G.p.x=a;G.p.y=b;adim(G,.1);e=G.olay.e;e.x=a+120*s;e.y=b;let uzak=0;adim(G,4,()=>{uzak=Math.max(uzak,Math.hypot(e.x-a,e.y-b))});kac.push(Math.round(uzak));adim(G,8,()=>{dis=Math.max(dis,e.r-e.x,e.r-e.y,e.x+e.r-1500,e.y+e.r-1500)})}ok(Math.min(...kac)>230&&dis<8,'oyuncudan kaçar, haritadan çıkmaz ('+kac+' px)')}
  G=kur('altin');adim(G,.1);e=G.olay.e;G.gems=[];t.hit(e,1e6,'silah',false);ok(!G.olay&&xp()>=G.need*O.altin.pay&&G.gems.some(g=>g.h)&&ban()==='Altın koşucuyu yakaladın! Deneyim ve can','vurulunca XP ve can damlası bırakır, afiş de bunu söyler: '+ban());
  G=kur('altin');adim(G,O.altin.sure+.3);ok(!G.olay&&!G.E.length&&!G.gems.length&&/kaçtı/.test(ban()),'vurulmazsa süresi dolunca kaçar, ödül kalmaz');
  // Koşucu akını
  G=kur('akin');let dal=0,uz=1e9,ilk=0,once=0;G.p.x=80;G.p.y=80;adim(G,9,()=>{G.p.inv=9;const a=G.E.filter(q=>q.ak);if(a.length>once){if(!dal)ilk=a.length;dal++;for(const q of a.slice(once))uz=Math.min(uz,Math.hypot(q.x-80,q.y-80))}once=a.length});
  ok(dal===O.akin.dalga&&ilk>=5&&uz>250&&G.E.every(q=>q.k==='kos'),'akın üç dalga koşucudur, köşedeki oyuncunun da dibinde belirmez ('+[dal,ilk,Math.round(uz)]+')');
  G=kur('akin');G.p.x=1000;adim(G,.1);G.olay.a=0;{let en=1e9,bas=G.E.length;adim(G,9,()=>{G.p.inv=9;G.p.x=Math.min(1485,G.p.x+4);const a=G.E.filter(q=>q.ak);for(const q of a.slice(bas))en=Math.min(en,Math.hypot(q.x-G.p.x,q.y-G.p.y));bas=Math.max(bas,a.length)});ok(en>250,'gelecekleri yöne doğru kenara yürüyen oyuncunun da dibinde belirmez ('+Math.round(en)+' px)')}
  {let en=1e9,don=0;for(const a0 of [2.3,2.45,-.8]){G=kur('akin',{t:280,olP:[{k:'akin',at:280}]});G.p.x=G.p.y=60;adim(G,.1);G.olay.a=a0;let a1=null,bas=G.E.length;adim(G,1.7,()=>{G.p.inv=9;const o=G.olay;if(o&&o.no===0){if(a1!==null&&Math.abs(a1-o.a)>.5)don++;a1=o.a}const q=G.E.filter(q=>q.ak);for(const e of q.slice(bas))en=Math.min(en,Math.hypot(e.x-60,e.y-60));bas=Math.max(bas,q.length)})}ok(en>250&&don<=3,'geç gelen büyük dalga köşede de uzakta belirir, ok dönüp durmaz ('+Math.round(en)+' px, '+don+')')}
  t.start('civi');t.G.t=t.G.run;t.step(1/60);ok(t.G.olP===undefined,'finalden açılınca olay planı yapılmaz');
  G=kur('akin');G.p.x=80;G.p.y=80;adim(G,9,()=>{G.p.inv=9});
  G.gems=[];const nd=G.need;for(const q of [...G.E])t.hit(q,1e6,'silah',false);const kosXp=xp();G.p.x=G.p.y=1400;adim(G,.1,()=>{G.xp=-1e9});ok(!G.olay&&/durdurdun/.test(ban())&&kosXp>0&&xp()-kosXp>=nd*O.akin.pay*.7,'hepsi bitince ödül düşer');
  G=kur('akin');adim(G,O.akin.sure+.3,()=>{G.p.inv=9;for(const q of G.E)q.fz=9});ok(!G.olay&&G.E.length>10&&!/durdurdun/.test(ban()),'zamanında bitmezse ödül yok, koşucular kalır');
  // Hazine çemberi
  G=kur('hazine');adim(G,.1);{const o=G.olay,ic=Math.min(o.x,o.y,1500-o.x,1500-o.y);let top=0;const gor=new Set();adim(G,8,()=>{G.p.x=o.x;G.p.y=o.y;G.xp=0;for(const g of G.gems)if(!gor.has(g)){gor.add(g);top+=g.v}});ok(ic>=90&&!G.olay&&gor.size===O.hazine.n&&top>=G.need*O.hazine.pay&&/senin/.test(ban()),'içinde durdukça XP yağar, dolunca kapanır')}
  G=kur('hazine');adim(G,O.hazine.sure+.3);ok(!G.olay&&!G.gems.length&&/kapandı/.test(ban()),'girilmezse sessizce kapanır');
  G=kur('hazine');adim(G,O.hazine.sure-1.5);{const o=G.olay;adim(G,9,()=>{G.p.x=o.x;G.p.y=o.y});ok(!G.olay&&/senin/.test(ban()),'süre biterken içindeysen dolana kadar kapanmaz')}
  {let kotu='';t.D={w:'civi',b:{},hp:2400,gen:0,name:'X',id:'',to:'',code:''};t.start('civi');for(let L=1;L<9;L++){t.G.gems=[];t.G.need=Math.round(5+L*3.8+L*L*.8);t.odul(t.G.p,O.altin.pay,8);const p=xp()*t.G.xm/t.G.need;if(Math.abs(p-O.altin.pay)>.02)kotu+=L+':'+p.toFixed(2)+' '}t.D=null;ok(!kotu,'ödül düelloda da her seviyede aynı paydadır '+kotu)}
  // Ortak
  for(const k of ['altin','akin','hazine']){G=kur(k);adim(G,2);G.t=G.run;adim(G,.1);ok(G.boss&&!G.olay&&!G.E.some(q=>q.kacan||q.ak),k+': rakip inince olay biter')}
  G=kur('altin',{tip:'x',tt:3});adim(G,2);const bek=!G.olay;adim(G,2);ok(bek&&G.olay,'ekrandaki ipucunun bitmesini bekler');
  G=kur('altin',{t:60});adim(G,1);ok(!G.olay&&!G.olP.length,'anı geçmiş olay sonradan çıkmaz');
  {const z=[];for(const k of ['altin','akin','hazine'])for(const ar of ['meydan','gece']){G=kur(k,{ar});adim(G,1);const n=Q.__zar;t.draw();z.push(Q.__zar-n);if(k==='altin'){G.p.x=100;G.p.y=100;G.olay.e.hp/=2;t.draw()}}ok(z.every(q=>q===0)&&!Q.errors.length,'çizimi hatasızdır ve oynanışın zarını atmaz '+Q.errors.join(';'))}
  {const v=()=>{const g=kur('hazine');adim(g,1,()=>{const o=g.olay;if(o){g.p.x=o.x;g.p.y=o.y}});return g};const xp1=()=>{const g=v();return g.xp+g.gems.reduce((a,q)=>a+q.v*g.xm,0)},tek=xp1();G=null;ok(tek>0,'çemberden gelen XP seviyeye yazılır')}}
 console.log('Toplama ve güçlenme hissi');
 {const Q=open(null,'tr-TR',false,{zarSay:true}),t=Q.__t,dis=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);t.S.mute=true;
  const kur=(o={})=>{t.D=null;t.S.ar='meydan';t.S.rival={w:'civi',b:{},hp:2400,gen:0};t.start('civi');const G=t.G;Object.assign(G,{spawn:1e9,magN:99,visDone:true,cd:1e9,t:25,olP:[]},o);t.S.tips=new Proxy({},{get:()=>1});t.inp.x=t.inp.y=0;return G},
   adim=(G,sn,fn)=>{for(let i=0;i<sn*60&&!G.over;i++){G.spawn=1e9;G.cd=1e9;G.need=1e9;if(fn)fn(G);t.step(1/60)}},yarat=(G,k,o={})=>{t.spawn(k,false,{x:G.p.x+90,y:G.p.y});return Object.assign(G.E.at(-1),{hp:1e5,max:1e5,sp:0},o)};
  // Hazine: uzakta kazanılan altın damlalar yürümeden gelir, tam değerinde sayılır; can damlası da gelir
  let G=kur();const yer={x:G.p.x+300,y:G.p.y-200},nd=G.need;t.odul(yer,.9,8);ok(G.gems.length===9,'ödül 8 altın ve bir can damlasıdır');adim(G,.2);ok(G.gems.every(g=>!g.m),'damlalar önce kazanılan yerde görünür');
  adim(G,1.6);ok(!G.gems.length&&Math.abs(G.xp-nd*.9)<1e-6,'hazine damlalarının hepsi oyuncuya uçar, değeri tamdır ('+G.xp.toFixed(2)+' / '+(nd*.9).toFixed(2)+')');
  G=kur();t.odul({x:G.p.x+300,y:G.p.y},.9,8);{let en=0;adim(G,3,()=>{G.p.x=Math.max(20,G.p.x-3);en=Math.max(en,...G.gems.filter(g=>!g.h).map(g=>dis(g,G.p)),0)});ok(!G.gems.length&&en<700,'kaçan oyuncuya da yetişir')}
  // Uçan can damlası: can doluyken boşa gitmez, biri saklanır ve 15 can eksilince bir kez kullanılır; can eksikse doğrudan doldurur
  G=kur();t.odul(yer,.9,8);adim(G,1.8);ok(G.cep===1&&G.p.hp===G.p.max,'can doluyken uçan can damlası saklanır');
  G.p.hp=G.p.max-10;adim(G,.1);ok(G.cep===1&&G.p.hp===G.p.max-10,'az eksikte harcanmaz');G.p.hp=G.p.max-20;adim(G,.1);ok(!G.cep&&Math.abs(G.p.hp-(G.p.max-5))<1e-6,'15 can eksilince kendiliğinden kullanılır');
  G=kur();G.p.hp=G.p.max-40;t.odul(yer,.9,8);adim(G,1.8);ok(!G.cep&&Math.abs(G.p.hp-(G.p.max-25))<1e-6,'can eksikken uçan damla hemen doldurur');
  G=kur();G.gems.push({x:G.p.x+30,y:G.p.y,v:0,h:1});adim(G,.5);ok(!G.gems.length&&!G.cep,'yürüyüp alınan sıradan can damlası saklanmaz');
  G=kur({olP:[{k:'hazine',at:25}]});adim(G,.1);{const o=G.olay;let git=0;adim(G,7,()=>{if(G.olay){G.p.x=o.x;G.p.y=o.y}else if(!git){git=1;G.p.x=o.x>750?o.x-400:o.x+400}});ok(git&&!G.olay&&!G.gems.length&&G.cep===1,'hazine çemberinin can damlası da yerde kalmaz')}
  G=kur();G.gems.push({x:G.p.x+200,y:G.p.y,v:1});adim(G,2);ok(G.gems.length===1&&!G.gems[0].m,'sıradan damla hâlâ yürüyüp toplanır');
  // Çember dolunca uçan süs damlaları XP vermez, karakterde biter
  G=kur({olP:[{k:'hazine',at:25}]});adim(G,.1);{const o=G.olay;let son=0,xp=0,n=0;adim(G,9,()=>{if(G.olay){G.p.x=o.x;G.p.y=o.y;G.gems=[]}else if(!n){n=G.parts.filter(q=>q.para).length;G.gems=[];xp=G.xp}for(const q of G.parts)if(q.para&&q.t<=1/60)son=Math.max(son,dis(q,G.p))});ok(n===t.UC.para&&son<8&&!G.parts.some(q=>q.para)&&G.xp===xp,'çember dolunca altınlar karaktere akar, süs olanı XP vermez ('+n+', '+son.toFixed(1)+' px)')}
  // Damlalar: boy değere göre artar
  ok(t.DAMLA.xp.every((s,i,a)=>s>=4.5&&(!i||s>a[i-1])),'en küçük damla da belirgindir, değerlisi daha büyüktür');
  // Güçlenme: 9. seviyeye kadar hiçbir şey değişmez, sonra büyür ve durur
  G=kur();const guc=L=>{G.L=L;return t.gos()};ok([1,5,9].every(L=>guc(L)===0)&&guc(10)>0&&guc(14)>guc(10)&&guc(t.GOS.dol)===1&&guc(40)===1,'gösteriş 9. seviyeden sonra başlar, '+t.GOS.dol+'. seviyede tavana varır');
  {const say=L=>{const g=kur();g.L=L;const e=yarat(g,'yuru',{hp:1,max:1});t.hit(e,50,'silah',true);return g.parts.length},az=say(9),cok=say(20);ok(cok>az,'öldürünce saçılan parça seviyeyle artar ('+az+' → '+cok+')')}
  {const g=kur({L:20});const e=yarat(g,'fitil',{hp:1,max:1,fu:.5});t.hit(e,50,'silah',false);adim(g,.2);const r=g.parts.filter(q=>q.ring);ok(r.length===1&&!r[0].k&&r[0].ring===72,'yanan Fitilli\'nin patlaması büyük görünmez, tehlikenin sınırı doğru okunur')}
  // Hasar sayıları: küçük vuruşta, zehirde yok; büyükte var; üst üste yağmaz
  const sayilar=g=>g.parts.filter(q=>q.say);
  G=kur();let e=yarat(G,'dev');t.hit(e,10,'silah',false);ok(!sayilar(G).length,'küçük vuruşta sayı çıkmaz');t.hit(e,80,'zehir',false);t.hit(e,80,'cevre',false);ok(!sayilar(G).length,'zehirde ve senin olmayan yıldırımda sayı çıkmaz');
  {const h=e.hp;t.hit(e,80,'silah',false);ok(sayilar(G).length===1&&sayilar(G)[0].yazi===''+Math.round(h-e.hp),'büyük vuruşta gerçekten giden can yazar')}
  t.hit(e,60,'silah',false);ok(sayilar(G).length===1,'hemen arkasından gelen daha küçüğü yazılmaz');t.hit(e,200,'silah',false);ok(sayilar(G).length===2,'daha büyüğü beklemeden yazılır');
  {let en=0,n=0;const g=kur({L:20}),d=yarat(g,'dev'),gor=new Set();adim(g,10,()=>{d.hp=d.max=1e5;for(let i=0;i<3;i++)t.hit(d,60,'silah',false);const s=sayilar(g);en=Math.max(en,s.length);for(const q of s)gor.add(q)});n=gor.size;ok(en<=t.SAYI.cok&&n>=5&&n<=30,'saniyede 180 büyük vuruşta bile ekran sayıyla dolmaz ('+n+' sayı, aynı anda en çok '+en+')')}
  {const g=kur({L:20});for(let i=0;i<400;i++)t.hit(yarat(g,'yuru',{hp:1,max:1}),50,'mayin',true);ok(g.parts.length<=260,'son seviyede de parça sayısı sınırlı ('+g.parts.length+')');const g2=kur({L:20});for(let i=0;i<20;i++)t.hit(yarat(g2,'yuru',{hp:1,max:1}),50,'mayin',true);ok(g2.parts.filter(q=>q.isi||q.k).length===t.GOS.ayni,'aynı anda en çok '+t.GOS.ayni+' ışık yanar');
   const s=open(null,'tr-TR',false,{sakin:true}).__t;s.S.mute=true;s.S.rival={w:'civi',b:{},hp:2400,gen:0};s.start('civi');Object.assign(s.G,{L:20,t:25,spawn:1e9,olP:[]});s.spawn('yuru',false,{x:s.G.p.x+90,y:s.G.p.y});s.G.E.at(-1).hp=1;s.G.boom.push({x:s.G.p.x+90,y:s.G.p.y,r:60,d:99,t:0});s.step(1/60);ok(s.G.parts.some(q=>q.ring)&&!s.G.E.some(e=>!e.dead)&&!s.G.parts.some(q=>q.isi||q.k),'hareketi azaltılmış ekranda ışık çıkmaz');const z=Q.__zar;t.draw();t.gos();ok(Q.__zar===z,'çizim oynanışın zarını atmaz')}
  ok(!Q.errors.length,'sayfa hatası yok '+Q.errors.join(';'))}
 console.log('Nesille açılan içerik');
 {const P=open(null,'tr-TR',false,{zarSay:true}),t=P.__t,A=t.ACIL,kayit=JSON.stringify(t.S),yeni=o=>{const s=JSON.parse(kayit);delete s.enGen;return {...s,mute:true,omur:{...s.omur,s:{...t.HEDEF}},...o}}; // her şey önceden altın: bitiş ekranındaki satır yalnızca açılan içeriği söyler
  ok(JSON.stringify(A)==='{"gece":1,"ayna":3,"gecit":5,"suru":7}'&&Object.keys(A).every(k=>t.ARENA[k]||t.UP[k]),'dört içerik var, her birinin nesli belli');
  ok(['zehir','girdap','meydan','sutun','camur','firtina'].every(k=>t.acik(k))&&Object.keys(A).every(k=>!t.acik(k)),'yeni başlayanda eskiler açık, yeniler kapalı');
  // Eski kayıt (enGen yok): rakibin nesli ve geçmiş. Sayfa yenilenir gibi açılır
  const yenile=s=>{P.localStorage.setItem('dunkuben1',JSON.stringify(s));return open(null,'tr-TR',false,{eski:P,zarSay:true})},E1=yenile(yeni({rival:{w:'civi',b:{buz:1},gen:3,hp:3000},ar:'sutun'}));
  ok(E1.__t.S.enGen===3&&E1.__t.acik('ayna')&&!E1.__t.acik('gecit')&&E1.__t.S.ar==='gece','eski kayıtta 3. nesil: Gece ve Ayna açılır, Gece ilk run\'a gelir');
  ok(txt(E1,'yeni')==='Yeni açıldı: Gece arenası, Ayna gücü.'&&!E1.document.getElementById('yeni').hidden,'menü ne açıldığını söyler ('+txt(E1,'yeni')+')');
  E1.__t.start('civi');ok(!E1.__t.S.yeni&&E1.__t.G.ar==='gece','run başlayınca duyuru kalkar');
  const E2=yenile(yeni({hist:[{w:'civi',b:{},win:true,vs:'',k:'',gen:4,t:310},{w:'civi',b:{},win:true,vs:'Ali',k:'',gen:8,t:310}]}));ok(E2.__t.S.enGen===5&&E2.__t.S.rival.gen===0,'rakip sıfırlanmışsa geçmişteki en yüksek nesil sayılır, düellolar sayılmaz');
  const E3=yenile({...yeni({}),enGen:7});ok(E3.__t.S.enGen===7&&!E3.__t.S.yeni&&E3.document.getElementById('yeni').hidden,'açılmış olan yeniden duyurulmaz, rakip 0. nesildeyken de açık kalır');
  // Kazanınca
  t.S=yeni({enGen:0});t.D=null;play(P,'civi',true);ok(t.S.enGen===1&&t.S.ar==='gece'&&txt(P,'eY')==='Yeni açıldı: Gece arenası.','ilk galibiyet Gece\'yi açar, sıradaki run orada, bitiş ekranı söyler ('+txt(P,'eY')+')');
  t.S=yeni({enGen:7});play(P,'civi',true);ok(t.S.enGen===7&&P.document.getElementById('eY').hidden,'sıfırdan başlayan ama önceden açmış olana yeniden duyurulmaz');
  t.S=yeni({enGen:0});play(P,'civi',false);ok(t.S.enGen===0&&P.document.getElementById('eY').hidden,'yenilgi bir şey açmaz');
  t.S=yeni({enGen:0});t.D={w:'civi',b:{},gen:9,hp:2400,name:'Ali',id:'abcdef'};play(P,'civi',true);ok(t.S.enGen===0,'düello galibiyeti nesil saymaz');t.D=null;
  {const gor=new Set(),don=g=>{t.S=yeni({enGen:g});for(let i=0;i<60;i++){t.start('civi');t.G.p.hp=0;t.G.p.inv=0;t.hurt(1e6,'Yankı',0);t.step(1/60);gor.add(t.S.ar)}};don(1);ok(gor.has('gece')&&!gor.has('gecit'),'sıradaki arena yalnız açık olanlardan seçilir ('+[...gor].join()+')');don(5);ok(gor.has('gecit'),'5. nesilde Geçitler de gelir')}
  // Teklif
  {const say=(g,D,b={})=>{t.S=yeni({enGen:g,rival:{w:'civi',b,gen:0,hp:2400}});t.D=D||null;t.start('civi');const s=new Set();for(let i=0;i<300;i++){for(const o of t.offer())s.add(o)}t.D=null;return s},dl=b=>({w:'civi',b,gen:1,hp:2400,name:'Ali',id:'abcdef'});
   let s=say(0);ok(!s.has('ayna')&&!s.has('suru')&&s.size>=15,'kapalı güç teklif edilmez');s=say(3);ok(s.has('ayna')&&!s.has('suru'),'3. nesilde yalnız Ayna teklif edilir');
   s=say(0,dl({suru:2}));ok(s.has('suru')&&!s.has('ayna'),'düelloda arkadaşının gücü sana da çıkar');s=say(0);ok(!s.has('suru'),'düello bitince yine kapalı')}
  // Bağlantı: 12, 18 ve 20 rakam
  {const r=b=>t.enc({w:'civi',b,gen:3,hp:3000}),n=c=>/^d-\d(\d+)-/.exec(c)[1].length,k1=r({buz:2}),k2=r({girdap:1}),k3=r({ayna:2,suru:3});
   ok(n(k1)===12&&n(k2)===18&&n(k3)===20,'yeni güç yoksa bağlantı eski biçimde kalır');ok(t.dec(k1).b.buz===2&&t.dec(k2).b.girdap===1&&JSON.stringify(t.dec(k3).b)==='{"ayna":2,"suru":3}','üçü de okunur')}
  // Ansiklopedi
  {t.S=yeni({enGen:3});const d=P.document,ad=[];d.querySelector('[data-ac="ansiklopedi"]').click();for(let i=0;i<4;i++){d.getElementById('ansT').children[i].click();for(const k of d.getElementById('ansL').querySelectorAll('.ak.kapali'))ad.push(k.querySelector('canvas').dataset.k+':'+/(\d+)\. nesilde açılır/.exec(k.textContent)?.[1])}
   ok(ad.sort().join()==='gecit:5,suru:7','ansiklopedide kapalı olanlar gölgede, kaçıncı nesilde açıldığı yazılı ('+ad.join()+')')}
  // Gece yalnız görüntü: aynı zarla Meydan'la birebir aynı run
  {const run=ar=>{let z=11;const rnd=()=>{z=(z*48271)%2147483647;return z/2147483647};P.__zarAt=rnd;t.S=yeni({enGen:9,ar,rival:{w:'dalga',b:{buz:1},gen:1,hp:2400}});t.start('testere');const G=t.G;let i=0;for(;i<60*40;i++){G.p.hp=G.p.max;if(t.mode==='level'){t.take(G.offer[0]);continue}t.inp.x=Math.cos(i/70);t.inp.y=Math.sin(i/70);t.step(1/60);if(i%30===0)t.draw()}t.inp.x=t.inp.y=0;P.__zarAt=null;return [G.p.x,G.p.y,G.E.length,G.kills,G.L,z].join()};
   ok(run('gece')===run('meydan'),'Gece oynanışı değiştirmez');}
  // Geçitler
  const kur=(ar,b={},rb={},final)=>{t.D=null;t.S=yeni({enGen:9,ar,rival:{w:'civi',b:rb,gen:1,hp:5000}});t.start('civi');const G=t.G;Object.assign(G.b,b);G.magN=99;G.visDone=true;G.spawn=1e9;G.cd=1e9;t.inp.x=t.inp.y=0;if(final){G.t=G.run;t.step(1/60);t.step(1/60);G.boss.cd=G.boss.sx=G.boss.sk=1e9;G.F=[];G.zone=[]}return G},adim=(G,sn,f)=>{for(let i=0;i<sn*60;i++){G.spawn=1e9;G.xp=0;f&&f(i);t.step(1/60)}};
  {const G=kur('gecit'),[q,s]=G.obs,p=G.p;ok(G.obs.length===2&&G.obs.every(o=>dist2(o,{x:750,y:750})>250&&o.x>150&&o.x<1350&&o.y>150&&o.y<1350),'iki kuyu, ortadan uzakta ve sahanın içinde');
   p.x=q.x-90;p.y=q.y;p.hp=p.max;t.inp.x=1;let g=-1;adim(G,1.5,i=>{if(g<0&&dist2(p,s)<120)g=i});ok(g>0&&dist2(p,s)<260&&p.x>s.x,'oyuncu birine girer, öbürünün karşı yanından çıkar');ok(p.gT>0,'hemen geri dönülmez');t.inp.x=0;p.x=s.x+70;p.y=s.y;p.gk=0;p.gT=2;t.inp.x=-1;let ic=99;adim(G,1.2,()=>ic=Math.min(ic,dist2(p,s)));ok(ic<20&&dist2(p,s)<260,'bekleme sürerken kuyunun üstünden yürünür');t.inp.x=0;
   G.F=[{x:q.x-30,y:q.y,vx:100,vy:0,d:5,r:5,life:5}];adim(G,.5);ok(G.F.length===1&&dist2(G.F[0],q)<60,'mermi geçmez');
   const e={...q,k:'kos',r:14,gk:0};t.G.p.x=s.x+40;t.G.p.y=s.y;ok(t.gec(e,t.GEC.bos)===false&&dist2(e,q)<1,'oyuncu çıkıştayken yaratık geçmez');t.G.p.x=s.x+200;t.G.p.y=s.y;ok(t.gec(e,t.GEC.bos)!==false&&dist2(e,s)<60,'çıkış oyuncuya yakınsa yaratık da geçer');
   const y={...q,k:'kos',r:14,gk:0};p.x=q.x;p.y=q.y;ok(t.gec(y,t.GEC.bos)===false,'oyuncu kuyunun içindeyken gelen yaratık öbür kuyuya atılmaz');
   const V=kur('gecit'),v=V.p,[k0]=V.obs;v.x=k0.x;v.y=k0.y;v.gk=1;for(let i=0;i<4;i++)t.spawn('yuru',false,{x:k0.x+160*Math.cos(i*1.6),y:k0.y+160*Math.sin(i*1.6)});v.hp=v.max;adim(V,6);ok(v.hp<v.max,'kuyunun ortasında durmak güvenli yer değildir')}
  {const G=kur('gecit',{},{},true),b=G.boss,[q]=G.obs,p=G.p,u=Math.hypot(q.x-750,q.y-750),nx=(q.x-750)/u,ny=(q.y-750)/u;G.rv.w='testere';b.gk=0;b.x=q.x-nx*150;b.y=q.y-ny*150;p.x=q.x+nx*75;p.y=q.y+ny*75;let uzak=0,yakin=1e9;const px=p.x,py=p.y;adim(G,10,()=>{p.x=px;p.y=py;p.hp=p.max;b.sk=1e9;const m=dist2(b,p);yakin=Math.min(yakin,m);if(m>300)uzak++});ok(uzak===0&&yakin<60,'rakip kuyunun arkasındaki oyuncuya ulaşır, geri atılmaz ('+uzak+', en yakın '+Math.round(yakin)+')')}
  ok(kur('meydan').obs.length===0&&t.hedef({x:0,y:0},0)===t.G.p,'öbür arenalarda kuyu yok');
  // Ayna
  {const at=(G,dx,vx,dy=0)=>{const f={x:G.p.x+dx,y:G.p.y+dy,vx,vy:0,d:20,r:6,life:5};G.F.push(f);return f};let G=kur('meydan',{ayna:1});G.p.hp=G.p.max;at(G,200,-300);adim(G,1);ok(G.p.hp===G.p.max&&G.dmg&&!G.F.length,'gelen mermi döner, vurmaz');
   at(G,150,-300);adim(G,.8);ok(G.p.hp<G.p.max,'hemen ardından gelen dönmez');adim(G,3);G.p.hp=G.p.max;at(G,200,-300,60);adim(G,1);ok(!(G.ayT>0),'yanından geçecek mermiye harcanmaz');
   G=kur('meydan',{ayna:3},{},true);const b=G.boss,h=b.hp;b.x=G.p.x+260;b.y=G.p.y;b.vx=b.vy=0;const f=at(G,120,-260);f.boss=1;adim(G,1.2);ok(b.hp<h&&G.dmg.ayna>0&&G.ist.koru.ayna>0,'dönen mermi rakibi vurur, sayılar panelde')}
  // Gölge Sürüsü
  {const G=kur('meydan',{suru:1}),n=t.SURU.her[1],ol=()=>{t.spawn('kos',false,{x:G.p.x+200,y:G.p.y});const e=G.E[G.E.length-1];t.kill(e,'silah');G.E=G.E.filter(q=>!q.dead)};
   for(let i=0;i<n-1;i++)ol();const once=G.dost.length;ol();ok(once===0&&G.dost.length===1,n+'. ölen yaratık yanına geçer');
   t.spawn('dev',false,{x:G.p.x+240,y:G.p.y});const e=G.E[G.E.length-1],h=e.hp;G.p.hp=G.p.max;adim(G,3,()=>{e.x=G.p.x+240;e.y=G.p.y});ok(e.hp<h&&G.dmg.suru>0&&G.dmg.suru<h,'dost yaratıklara vurur');adim(G,t.SURU.t);ok(!G.dost.length,'süresi dolunca dağılır');for(let i=0;i<n*(t.SURU.en[1]+2);i++)ol();ok(G.dost.length<=t.SURU.en[1],'sayısı sınırlı')}
  // Gelen mermi gölgede durur
  {const sah=(k,o={},n=1)=>{const G=kur('meydan',{suru:2}),p=G.p;G.E=[];p.hp=p.max;p.inv=0;G.dost=[{x:p.x+60,y:p.y,k,r:t.FOE[k].r,t:t.SURU.t,id:1,a:0}];for(let i=0;i<n;i++)G.F.push({x:p.x+110+i*12,y:p.y,vx:190,vy:0,d:8,life:3,r:6,b:0,...o,vx:-190});return G},dur=(G,sn)=>adim(G,sn,()=>{const o=G.dost[0];if(o){o.x=G.p.x+60;o.y=G.p.y}});
   for(const [ad,o] of [['tükürük',{}],['rakibin mermisi',{boss:1}],['saçma tanesi',{boss:1,hv:1}],['rakibin bıçağı',{boss:1,saw:1,r:11}]]){const G=sah('yuru',o),p=G.p;G.ist.son=[];dur(G,.8);ok(!G.F.length&&p.hp===p.max&&G.ist.koru.suru>0&&Math.abs(G.dost[0].t-(t.SURU.t-.8-t.SURU.siper))<.05,ad+' gölgede durur, gölge '+t.SURU.siper+' saniye ömür verir')}
   const fi=sah('fitil',{},12);fi.dost[0].fu=1;dur(fi,.35);ok(!fi.dost.length&&fi.F.length>=10,'yanan Fitilli gölgesi bedava siper olmaz: ilk mermide patlar '+fi.F.length);
   const ciplak=sah('yuru');ciplak.dost=[];adim(ciplak,.8);ok(ciplak.p.hp<ciplak.p.max,'gölge yokken aynı mermi sana vurur');
   const yan=sah('yuru');yan.F[0].y+=60;dur(yan,1);ok(yan.dost[0].t>t.SURU.t-1.1,'yanından geçen mermi gölgeye işlemez');
   const cok=sah('yuru',{},9);dur(cok,1.6);ok(!cok.dost.length&&cok.p.hp<cok.p.max,'art arda mermi gölgeyi dağıtır, kalanlar geçer');
   const bo=sah('bolu',{},1);bo.dost[0].t=1.5;dur(bo,.4);ok(bo.dost.length===3&&bo.dost.every(q=>q.k==='yavru'),'mermiyle dağılan Bölünen gölgesi yine yavrulara bölünür');}
  // Her gölge, öldüğü yaratık gibi saldırır
  {ok(Object.keys(t.FOE).every(k=>t.SURU.tur[k]),'her yaratığın gölgesinin bir saldırısı var');
   const dene=(k,sn,{uz=150,b={},n=1,can=100,yan}={})=>{const G=kur('meydan',{suru:3,...b}),p=G.p,E=[];p.hp=can;for(let i=0;i<n;i++){t.spawn('dev',false,{x:p.x+uz,y:p.y+i*50});const e=G.E[G.E.length-1];e.hp=e.max=1e6;E.push(e)}
     G.dost=[{x:p.x+40,y:p.y,k,r:t.FOE[k].r,t:t.SURU.t,id:1,a:0},...(yan?[{x:p.x-40,y:p.y,k:'yuru',r:12,t:3,id:2,a:0}]:[])];
     const v={vur:[],yakin:1e9,mermi:0,G,E};let h=E.map(e=>e.hp);adim(G,sn,()=>{E.forEach((e,i)=>{e.x=p.x+uz;e.y=p.y+i*50;e.fz=9;if(e.hp<h[i])v.vur.push(h[i]-e.hp);h[i]=e.hp});const o=G.dost[0];if(o&&o.id===1)v.yakin=Math.min(v.yakin,dist2(o,E[0]));v.mermi=Math.max(v.mermi,G.B.filter(q=>q.src==='suru').length);if(yan)v.omur=G.dost.find(q=>q.id===2)?.t;t.draw()});return v};
   const tu=dene('tukur',4,{b:{zehir:3,buz:3}}),ko=dene('kos',4),de=dene('dev',4),yu=dene('yuru',4);
   ok(tu.mermi>0&&tu.vur.length>=2&&tu.yakin>100&&!tu.G.F.length&&tu.G.dmg.suru>0&&!tu.G.dmg.silah,'Tükürücü gölgesi uzaktan tükürür (en yakın '+Math.round(tu.yakin)+')');ok(!(tu.E[0].po>0),'tükürüğü de öbür gölgeler gibi başka güçleri tetiklemez');
   ok(!ko.mermi&&ko.vur.length>de.vur.length*2&&de.vur[0]>ko.vur[0]*2&&yu.vur.length<ko.vur.length,'Koşucu gölgesi hafif ve sık, Dev gölgesi ağır ve seyrek vurur '+[ko,yu,de].map(q=>q.vur.length));
   const fi=dene('fitil',2.5,{uz:60,n:2});ok(fi.vur.length===2&&!fi.G.dost.length&&fi.G.p.hp===100,'Fitilli gölgesi patlar, birden çok düşmanı vurur, sana dokunmaz');
   const si=dene('sifa',2,{can:50,yan:1});ok(si.G.p.hp>50&&si.G.ist.can.suru>0&&si.omur>1.5,'Şifacı gölgesi seni ve öbür gölgeleri iyileştirir ('+(si.G.p.hp-50)+' can)');
   {const G=kur('meydan',{suru:3}),p=G.p;p.hp=1;G.dost=['sifa','sifa','sifa','sifa','yuru','yuru'].map((k,i)=>({x:p.x+i*12-30,y:p.y+30,k,r:12,t:t.SURU.t,id:i,a:0}));let son=0;adim(G,20,i=>{if(G.dost.length)son=i/60});const S=t.SURU.tur.sifa,en=(S.can+S.canUp*3)*(t.SURU.t/S.ara+1);ok(son<=t.SURU.t+S.en+.1&&p.hp>1&&p.hp-1<=en,'Şifacı gölgeleri birikince sürü kalıcı olmaz, can da katlanmaz ('+son.toFixed(1)+' sn, '+(p.hp-1).toFixed(1)+' can)')}
   {const G=kur('meydan',{suru:3});G.rv.w='mayin';G.B=[{x:300,y:300,vx:0,vy:0,d:1,life:9,r:6,b:0,last:null,src:'suru'}];G.zone=[{k:'mayin',x:300,y:300,r:40,t:-1,live:5}];t.step(1/60);ok(G.zone[0]?.live>0,'gölge tükürüğü rakibin mayınını temizlemez');ok(t.SURU.renk!=='#ff6552','gölge saldırısının rengi düşmanınki değildir')}
   const bo=dene('bolu',t.SURU.t+.1);ok(bo.G.dost.length===3&&bo.G.dost.every(q=>q.k==='yavru'),'Bölünen gölgesi dağılınca üç yavruya bölünür');adim(bo.G,2);ok(!bo.G.dost.length,'yavrular da dağılır');
   const G=kur('meydan',{suru:1}),M=t.SURU.en[1];G.dost=Array.from({length:M},(_,i)=>({x:G.p.x+i*30,y:G.p.y,k:'bolu',r:17,t:.5,id:i,a:0}));let en=0;adim(G,3,()=>en=Math.max(en,G.dost.length));ok(en<=M,'bölünme sayı sınırını aşmaz ('+en+')')}
  {const G=kur('meydan',{},{suru:2},true),p=G.p;let en=0,erken=0;adim(G,t.SURU.r.ilk+2,()=>{G.boss.cd=G.boss.sx=1e9;p.hp=p.max;const k=G.E.filter(q=>q.rk);en=Math.max(en,k.length);for(const q of k)if(q.uy>.1){q.x=p.x;q.y=p.y}});ok(en===t.SURU.r.n[2],'rakip finalde birkaç gölge çağırır ('+en+')')
   const H=kur('meydan',{},{suru:1},true);adim(H,t.SURU.r.ilk+.1,()=>{H.boss.cd=H.boss.sx=1e9});const g=H.E.find(q=>q.rk);if(g){H.p.hp=H.p.max;H.p.inv=0;g.x=H.p.x;g.y=H.p.y;t.step(1/60)}ok(g&&g.uy>0&&H.p.hp===H.p.max,'uyanana kadar zarar vermez')}
  // Rakibin Aynası: vurulmadan karşılık vermez
  {const G=kur('meydan',{},{ayna:3},true),b=G.boss;b.x=G.p.x+300;b.y=G.p.y;let c=0;adim(G,4,()=>{b.cd=b.sx=1e9;G.F=[];});c=G.F.length;t.hit(b,10,'silah',false);let v=0;adim(G,.3,()=>{b.cd=b.sx=1e9;v=Math.max(v,G.F.length)});ok(c===0&&v===1,'rakibin Aynası vurulunca tek mermiyle karşılık verir')}
  ok(![P,E1,E2,E3].some(w=>w.errors.length),'nesil içeriğinde sayfa hatası yok '+[P,E1,E2,E3].map(w=>w.errors.join()).join(';'));
  const Q=open(null,'en-US'),q=Q.__t;q.S.yeni=Object.keys(A);const y=q.yeniYaz();ok(y.startsWith('Newly opened: ')&&!TRCH.test(y)&&!/arenası|gücü/.test(y),'duyuru İngilizce de var ('+y+')')}
 console.log('Yılbaşı şapkası ve kar');
 {let sap=0,kar=0,alfa;const w=open(null,'tr-TR',false,{zarSay:true,kayit:(k,v)=>{if(k==='fillStyle'&&v==='#d92b34')sap++;if(k==='globalAlpha'&&v===alfa)kar++}}),t=w.__t,kapak=()=>w.document.getElementById('cvSap').style.display!=='none';alfa=t.KAR.alfa;
  const bak=s=>{saatKur(w,s);t.menu();const k=kapak();t.start('civi');const G=t.G;G.boss={boss:1,k:'boss',x:G.p.x+60,y:G.p.y,vx:0,vy:0,r:22,hp:900,max:1000,cd:9,id:9,b:{},bl:[]};sap=kar=0;const z=w.__zar;t.draw();return [k,sap,kar,w.__zar-z].join()};
  // Saat dilimi yazılmayan tarih cihazın kendi saatidir. Şapka tek: rakip sahnede ama takmaz
  ok(bak('2026-12-31T12:00:00')==='true,1,1,0','31 Aralık 2026: şapka kapakta ve yalnızca oyuncuda, kar yağar, oynanış zarı atılmaz');
  ok(bak('2027-01-01T23:59:30')==='true,1,1,0','1 Ocak 2027 bitene dek durur');
  ok(bak('2027-01-02T00:00:01')==='false,0,0,0'&&bak('2027-06-15T12:00:00')==='false,0,0,0','2 Ocak 2027\'de ikisi de kendiliğinden kalkar');
  // Gece yarısı oyun açıkken geçerse: dövüşte sonraki karede, menüde uygulamaya dönünce kalkar
  saatKur(w,'2027-01-01T23:59:30');t.start('civi');sap=kar=0;t.draw();const once=sap+kar;saatKur(w,'2027-01-02T00:00:01');sap=kar=0;t.draw();ok(once===2&&!sap&&!kar,'gece yarısı run sürerken geçerse kalkar');
  const boy=s=>{saatKur(w,s);t.menu();return w.document.getElementById('yuzModel').getAttribute('transform')};ok(boy('2027-01-01T12:00:00')!==boy('2027-01-02T12:00:00')&&html.includes('id="yuzModel" href="#cvF" transform="'+boy('2027-01-03T12:00:00')+'"'),'yüz ekranındaki figür şapkaya yer açar, süs kalkınca eski boyuna döner');
  saatKur(w,'2027-01-01T23:59:30');t.menu();const k1=kapak();saatKur(w,'2027-01-02T00:00:01');w.document.dispatchEvent(new w.Event('visibilitychange'));ok(k1&&!kapak(),'açık kalan menüye dönünce kapaktan da kalkar');
  saatKur(w,'2026-12-31T12:00:00');t.start('civi');t.G.b.ikiz=3;t.G.twin={x:t.G.p.x-40,y:t.G.p.y};t.G.p.fx=-1;sap=0;t.draw();ok(sap===2,'ikiz de şapkalıdır, sola dönünce de çizilir');
  t.menu();sap=kar=0;for(const k of Object.keys(t.ARENA))t.resim({width:232,height:232,getContext:()=>w.document.createElement('canvas').getContext('2d')},k);ok(!kar,'ansiklopedi resimlerine kar yağmaz');
  w.Date=w.__D0;ok(!w.errors.length,'yılbaşı süsünde sayfa hatası yok '+w.errors.join(';'))}
 console.log('Alev ve az can uyarısı');
 {const w=open(null,'tr-TR'),t=w.__t;t.start('civi');const G=t.G;
  // Kaydeden tuval: sahnenin hangi resmi nereye bastığını tutar
  const bas=s=>{const is=[],c=new Proxy({},{get:(_,k)=>k==='drawImage'?(...a)=>is.push(a):k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});t.SAHNE.deneme=s;t.resim({width:232,height:232,getContext:()=>c},'deneme');delete t.SAHNE.deneme;return is};
  const kare=k=>Array.from({length:t.KARE},(_,f)=>t.alevler(k,f)),sen=kare('sen'),rak=kare('rakip'),say=(is,d)=>is.filter(a=>d.includes(a[0])).length,o=[{x:750,y:750}];
  ok(new Set([...sen,...rak]).size===2*t.KARE&&sen[0]===t.alevler('sen',0),'alev kareleri bir kez çizilip saklanır');
  let is=bas(()=>({fire:[{x:750,y:750,r:20,t:1}]}));ok(say(is,sen)>=2&&!say(is,rak),'senin ateş izin alev resimleriyle çizilir ('+say(is,sen)+')');
  is=bas(()=>({zone:[{x:750,y:750,r:20,t:0,live:1,k:'ates'}]}));const canli=is.filter(a=>rak.includes(a[0]));ok(canli.length>=2&&!say(is,sen),'rakibin ateşi kendi alevleriyle çizilir, seninkiyle karışmaz');
  is=bas(()=>({zone:[{x:750,y:750,r:20,t:.8,k:'ates'}]}));const uy=is.filter(a=>rak.includes(a[0]));ok(uy.length===canli.length&&uy.every((a,i)=>a.slice(1).every(Number.isFinite)&&a[4]>0&&a[4]<canli[i][4]),'rakibin henüz yanmayan ateş işareti daha küçük alevle görünür');
  is=bas(()=>({fire:[{x:750,y:750,r:20,t:.05}]}));const son=is.filter(a=>sen.includes(a[0]));is=bas(()=>({fire:[{x:750,y:750,r:20,t:.9}]}));ok(son[0][4]<is.filter(a=>sen.includes(a[0]))[0][4]*.6,'sönen alev küçülür');
  const guc=h=>{G.p.hp=G.p.max*h;return t.kanGuc()};ok(guc(1)===0&&guc(t.KAN.esik)===0,'can yeterken ekran kenarı kızarmaz');ok(guc(.3)>0&&guc(.1)>guc(.2)&&guc(.2)>guc(.3)&&guc(.01)<=1,'can azaldıkça kızarıklık artar');
  G.over=true;ok(guc(.1)===0,'run bitince kızarıklık kalkar');G.over=false;
  // Can her karede azalırken (rakibin zehri) kenar titremez: kalp gibi yavaş atar
  const al=[];let ga=1;
  const f=open(null,'tr-TR',false,{kayit:(k,v)=>{if(k==='globalAlpha')ga=v;else if(k==='drawImage'&&v[1]===0&&v[2]===0&&v[3]===f.innerWidth&&v[4]===f.innerHeight)al.push(ga)}});
  f.__t.start('civi');const F=f.__t.G;F.t=340;for(let i=0;i<180;i++){F.t+=1/60;F.p.hp=F.p.max*(.3-i*.001);f.__t.draw()}
  const tepe=al.filter((v,i)=>i&&i<al.length-1&&v>al[i-1]&&v>=al[i+1]).length;ok(al.length>150&&tepe>0&&tepe<=4,'can akarken kırmızı kenar titremez (3 saniyede '+tepe+' atış)');
  f.__t.start('civi');al.length=0;for(let i=0;i<60;i++)f.__t.draw();ok(!al.length,'kırmızı kenar yeni run'+"'a taşınmaz");
  guc(.1);for(let i=0;i<30;i++)t.draw();ok(!w.errors.length&&!f.errors.length,'az canla çizim hatasız '+w.errors.concat(f.errors).join())}
 console.log('Ömür sayaçları ve altın');
 {const ac=(lang,veri,sek={})=>{const o=open(null,lang);o.localStorage.setItem('dunkuben1',JSON.stringify({rival:{w:'civi',b:{},gen:3,hp:3000},hist:[],...veri}));return open(null,lang,false,{eski:o,...sek})},kayitli=w=>JSON.parse(w.localStorage.getItem('dunkuben1'));
  // Eski ve bozuk kayıtlar
  let w=ac('tr-TR',{enGen:4,rival:{w:'civi',b:{},gen:3,hp:3000},hist:[{t:300,w:'mayin',b:{},win:1}]}),t=w.__t;
  ok(t.omur().k===0&&t.S.hist.length===1&&t.S.enGen===4&&!w.errors.length,'sayaçsız eski kayıt açılır, sıfırdan başlar');
  w=ac('tr-TR',{omur:{d:'x',k:-4,o:null,r:NaN,s:{mayin:7,yok:3,civi:'1',__proto__:null},w:{civi:5,mayin:[2,'a']},u:7}});t=w.__t;const m0=t.omur();
  ok(!w.errors.length&&m0.d===0&&m0.k===0&&m0.s.mayin===7&&!m0.s.yok&&m0.s.civi===0&&m0.w.civi[0]===0&&m0.w.mayin[0]===2&&m0.w.mayin[1]===0,'bozuk sayaç oyunu bozmaz');
  ok(Object.keys(t.HEDEF).sort().join()===[...t.WK,...t.UK].sort().join()&&Object.values(t.HEDEF).every(v=>v>0),'her silah ve gücün hedefi var');
  // Öldürme sahibine yazılır
  const kur=(silah,b={})=>{t.D=null;t.S.omur=undefined;t.start(silah);const G=t.G;Object.assign(G.b,b);G.magN=99;G.visDone=true;G.spawn=1e9;G.cd=1e9;G.E=[];G.p.still=0;G.xp=-1e9;return G},
   vur=(G,src,ek={},d=1e4)=>{t.spawn('yuru',false,{x:G.p.x+300,y:G.p.y});const e=G.E[G.E.length-1];Object.assign(e,ek);t.hit(e,d,src,false);G.E=G.E.filter(q=>!q.dead);return e},say=()=>JSON.stringify(t.omur().s);
  let G=kur('mayin');vur(G,'silah');vur(G,'silah');ok(say()==='{"mayin":2}'&&t.omur().k===2&&t.omur().d>0,'silahla öldürme o silaha yazılır');
  const h0=t.omur().d;vur(G,'silah',{hp:1e6,max:1e6},50);ok(t.omur().k===2&&t.omur().d-h0>10&&t.omur().d-h0<200,'öldürmeyen vuruş yalnızca toplam hasara girer');
  G=kur('civi');for(const k of ['iz','patlama','zincir','diken','girdap','ikiz','suru','ayna','sekme','zehir'])vur(G,k);ok(Object.keys(t.omur().s).sort().join()==='ayna,diken,girdap,ikiz,iz,patlama,sekme,suru,zehir,zincir'&&Object.values(t.omur().s).every(v=>v===1),'gücün kendi vuruşu o güce yazılır, silaha yazılmaz');
  G=kur('civi');vur(G,'cevre');ok(say()==='{}'&&t.omur().k===1,'arenanın öldürdüğü yalnızca toplama girer');
  G=kur('civi',{buz:1});vur(G,'silah');const b0=t.omur().s.buz||0;vur(G,'silah',{ch:1});ok(b0===0&&t.omur().s.buz===1,'Buz: yalnızca zaten yavaşlamışken ölen sayılır');
  G=kur('civi',{zehir:1,salgin:1});vur(G,'zehir',{po:3,pt:3});const s0=t.omur().s.salgin||0;vur(G,'zehir',{po:3,pt:3,zs:1});ok(s0===0&&t.omur().s.salgin===1&&t.omur().s.zehir===2,'Salgın: yalnızca sıçrayan zehir sayılır');
  G=kur('civi',{cok:1,sabit:1,hirs:1,cam:1});vur(G,'silah');let q=t.omur().s;ok(q.cok===1&&!q.sabit&&!q.hirs&&!q.cam,'Siper, Hırs ve Son Nefes koşulu yokken saymaz');
  G.p.still=1;G.st=12;G.p.hp=G.p.max*.3;vur(G,'silah');q=t.omur().s;ok(q.sabit===1&&q.hirs===1&&q.cam===1&&q.cok===2,'koşul varken sayar');
  G=kur('civi',{kalkan:1,vampir:1});G.sh=true;G.p.inv=0;t.hurt(12,'yuru');ok(t.omur().s.kalkan>0&&!t.omur().s.vampir,'Kalkan tuttuğu hasarı sayar');
  G.p.hp=20;for(let i=0;i<40;i++)vur(G,'silah');ok(t.omur().s.vampir>0,'Vampir doldurduğu canı sayar');
  // Kayıt: run sürerken aralıklarla, uygulama kapanınca hemen
  G=kur('mayin');vur(G,'silah');for(let i=0;i<13*60;i++){G.spawn=1e9;t.step(1/60)}ok(kayitli(w).omur.s.mayin===1,'run sürerken sayaç kaydedilir');
  vur(G,'silah');w.dispatchEvent(new w.Event('pagehide'));ok(kayitli(w).omur.s.mayin===2,'sayfa kapanırken kaydedilir');const w2=open(null,'tr-TR',false,{eski:w});ok(w2.__t.omur().s.mayin===2,'yeniden açılınca kaldığı yerden sayar');
  // İki sekme: duraklamış eski sekme kapanırken öbüründe ilerleyen kaydı ezmez, oynanmışsa yalnızca sayaçlarını yazar
  {const o=kayitli(w);w.localStorage.setItem('dunkuben1',JSON.stringify({...o,enGen:8,omur:{...o.omur,k:999}}));w.dispatchEvent(new w.Event('pagehide'));ok(kayitli(w).omur.k===999,'oynanmamış sekme kapanırken yazmaz');G.spawn=1e9;G.tt=9;G.tq=[];t.step(1/60);w.dispatchEvent(new w.Event('pagehide'));ok(kayitli(w).enGen===8&&kayitli(w).omur.k===t.omur().k,'oynanan sekme yalnızca sayaçları yazar')}
  // Hedef: o anda altın olur, bir kez duyurulur
  G=kur('mayin');t.omur().s.mayin=t.HEDEF.mayin-1;ok(!t.altin('mayin'),'hedefin bir eksiği altın değildir');vur(G,'silah');ok(t.altin('mayin')&&G.altin.join()==='mayin'&&G.ban==='Mayın altın oldu!'&&w.document.querySelector('#chips .alt').textContent==='Mayın','hedefte altın olur ve duyurulur');
  vur(G,'silah');ok(G.altin.length===1,'ikinci kez duyurulmaz');for(let i=0;i<9;i++)t.draw();
  birakIki(w);await wait(30);ok(/Altın oldu: Mayın\./.test(txt(w,'eY'))&&!w.document.getElementById('eY').hidden,'run sonunda da yazar');
  // Altın yalnızca görüntü ve sayım: aynı zarla aynı run
  {const z=v=>{let q=v;return()=>((q=q*16807%2147483647)/2147483647)},oyna=dolu=>{const o=ac('tr-TR',{enGen:9,tips:{}},{zarSay:true}),u=o.__t;u.S.omur=undefined;if(dolu)for(const k in u.HEDEF)u.omur().s[k]=u.HEDEF[k]-(dolu>1?3:0);o.__zarAt=z(77);o.__zar=0;u.start('mayin');Object.assign(u.G.b,{zehir:2,iz:2,ikiz:2,suru:2,cok:2,kalkan:2});for(let i=0;i<45*60;i++){if(u.mode==='level')u.take(u.G.offer[0]);u.G.p.hp=u.G.p.max;u.step(1/60);if(i%30===0)u.draw()}
    return[o.__zar,u.G.kills,u.G.p.x,JSON.stringify(u.G.dmg),o.errors.join()].join('|')},a=oyna(0);ok(oyna(1)===a&&oyna(2)===a&&a.endsWith('|'),'altın olmak zarı ve dövüşü değiştirmez')}
  // İstatistik bölümü
  const dolu={enGen:4,hist:[],omur:{d:1284210.4,k:38412,o:9,r:21,z:12,w:{mayin:[8,6],civi:[10,3],dalga:[1,1]},u:{zehir:9,cok:14},s:{mayin:t.HEDEF.mayin+12,civi:240,vampir:812.6}}};
  w=ac('tr-TR',dolu);t=w.__t;let y=txt(w,'omurD'),g=w.document.getElementById('altinD');
  ok(/1\.284\.210/.test(y)&&/38\.412/.test(y)&&/12 \/ 21 run/.test(y),'toplamlar yazar');ok(/En çok seçtiğin silahÇivi10 run/.test(y)&&/En çok aldığın güçÇoğalma14 run/.test(y),'en çok seçilenler yazar');
  ok(/En başarılı silahınMayın8 run'da 6 galibiyet, %75/.test(y),'tek run kazanmış silah en başarılı sayılmaz');
  ok(g.querySelectorAll('.oms').length===26&&g.querySelectorAll('.oms.alt').length===1&&/Altın: 1 \/ 26/.test(g.textContent)&&/Vampir812 \/ /.test(g.textContent)&&g.querySelector('[data-k=suru]').classList.contains('kapali')&&!g.querySelector('[data-k=ayna]').classList.contains('kapali'),'altın listesi: sayılar, altın olan ve henüz açılmayan');
  ok(w.document.querySelector('#weps .altk [data-w=mayin] .alte')&&!w.document.querySelector('#weps .altk [data-w=civi]'),'silah seçiminde altın olan belli');
  ok(!Object.keys(t.BIR).some(k=>g.textContent.includes(t.BIR[k].n)||y.includes(t.BIR[k].n)),'sayaçlar birleşimlerin adını vermez');
  w.document.getElementById('resetB').click();w.document.getElementById('resetB').click();ok(t.omur().s.civi===240&&t.omur().k===38412,'rakibi sıfırlamak sayaçlara dokunmaz');
  const e=ac('en-US',dolu);ok(!TRCH.test(txt(e,'omurD')+txt(e,'altinD'))&&/1,284,210/.test(txt(e,'omurD'))&&/Won 6 of 8, 75%/.test(txt(e,'omurD')),'istatistikler İngilizce de var '+(txt(e,'omurD')+txt(e,'altinD')).match(/\S*[ğüşıöçİĞÜŞÖÇ]\S*/g));
  const bos=ac('en-US',{});ok(!TRCH.test(txt(bos,'omurD'))&&/Not known yet/.test(txt(bos,'omurD')),'hiç run yokken de düzgün');
  // Çizim: altın olan mayın altın geçişle boyanır, olmayan boyanmaz
  {const boya=v=>{t.S.omur=undefined;if(v)t.omur().s.mayin=t.HEDEF.mayin;const r=[],c=new Proxy({},{get:(_,k)=>k==='createLinearGradient'?()=>({addColorStop:(a,b)=>r.push(b)}):k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});t.SAHNE.deneme=()=>({mines:[{x:750,y:750,t:1,f:0,r:11}]});t.resim({width:232,height:232,getContext:()=>c},'deneme');delete t.SAHNE.deneme;return r.includes('#f2b632')};ok(!boya(0)&&boya(1),'yalnızca hedefe gelen mayın altın çizilir')}
  // Rakip ve attıkları hiçbir zaman altın çizilmez: oyuncunun sahnede bir şeyi yokken çizim altına başvurmaz
  {let kac='';for(const s of t.WK){t.D=null;t.S.rival={w:s,b:Object.fromEntries(t.UK.map(k=>[k,3])),gen:3,hp:9000};t.S.omur=undefined;for(const k in t.HEDEF)t.omur().s[k]=t.HEDEF[k];t.start('dalga');const G=t.G;G.visDone=true;G.magN=99;G.t=G.run;for(let i=0;i<1200;i++){G.p.hp=G.p.max;G.cd=1e9;G.xp=-1e9;t.step(1/60);G.rings=[];if(i%6)continue;
     const H={...t.HEDEF},gor=[];for(const k in H)Object.defineProperty(t.HEDEF,k,{configurable:true,enumerable:true,get(){gor.push(k);return H[k]}});t.draw();for(const k in H)Object.defineProperty(t.HEDEF,k,{configurable:true,enumerable:true,writable:true,value:H[k]});if(gor.length)kac+=s+':'+[...new Set(gor)]+' ';if(G.parts.some(p=>p.al||p.yil))kac+=s+':parça '}ok(G.boss,'rakip '+s+' sahnede')}
   ok(!kac,'rakibin silahı ve güçleri altın çizilmez '+kac.slice(0,200))}
  // Bütün güçler altınken her silahla çizim hatasız
  let kotu='';for(const s of t.WK){t.S.omur=undefined;for(const k in t.HEDEF)t.omur().s[k]=t.HEDEF[k];t.S.enGen=9;t.start(s);for(const k of t.UK)t.G.b[k]=3;for(let i=0;i<900;i++){t.G.p.hp=t.G.p.max;if(t.mode==='level')t.take(t.G.offer[0]);t.step(1/60);if(i%5===0)try{t.draw()}catch(h){kotu+=s+':'+h.message;break}}}
  ok(!kotu&&!w.errors.length,'hepsi altınken çizim hatasız '+kotu+w.errors.join())}
 ok(K.errors.length===0&&E.errors.length===0,'denge denemesinde sayfa hatası yok '+K.errors.concat(E.errors).join(';'));
 console.log('Hazine altını ve pelerin renkleri');
 {const ac=(veri={},lang='tr-TR',sek={})=>{const o=open(null,lang);o.localStorage.setItem('dunkuben1',JSON.stringify({rival:{w:'civi',b:{},gen:3,hp:3000},hist:[],...veri}));return open(null,lang,false,{eski:o,...sek})},kayitli=w=>JSON.parse(w.localStorage.getItem('dunkuben1')),
   el=(w,i)=>w.document.getElementById(i),dokun=(w,k)=>w.document.querySelector(`#pelL [data-p=${k}]`).click(),yazi=(w,k)=>w.document.querySelector(`#pelL [data-p=${k}] small`).textContent,ekran=w=>w.document.querySelector('[data-ac=yuz]').click(),ton=w=>w.document.documentElement.style.getPropertyValue('--p2');
  // Eski ve bozuk kayıt beyazla açılır
  let w=ac({omur:{d:5,k:3,s:{},w:{},u:{}}}),t=w.__t;ok(t.omur().a===0&&t.omur().k===3&&t.pel().k==='beyaz'&&t.kalan()===0&&t.pelRenk()==='#fffef8'&&!ton(w)&&!w.errors.length,'altınsız eski kayıt açılır, pelerin beyazdır');
  w=ac({omur:{a:'9'},pel:{k:'yok',v:{yok:5,gul:'x',gok:-3,beyaz:0,kestane:null}}});ok(w.__t.kalan()===0&&w.__t.pel().k==='beyaz'&&!Object.keys(w.__t.pel().v).length&&!w.errors.length,'bozuk pelerin kaydı oyunu bozmaz');
  w=ac({omur:{a:10},pel:{k:'gul',v:{gul:60}}});ok(w.__t.kalan()===0&&w.__t.pel().k==='gul','altın eksiye düşmez, alınan renk kalır');
  w=ac({omur:{a:500},pel:{k:'gul',v:{gok:50}}});ok(w.__t.pel().k==='beyaz','alınmamış renk giyilemez');
  // Kazanılan hazine altın verir, kaçan vermez; hareket azaltılmışken de sayılır
  for(const sakin of [false,true]){w=ac({},'tr-TR',{sakin});t=w.__t;t.start('civi');const G=t.G,ad=n=>{for(let i=0;i<n*60;i++){G.spawn=1e9;G.magN=99;G.visDone=true;G.xp=-1e9;G.p.hp=G.p.max;G.E=G.E.filter(e=>e.kacan);t.step(1/60)}};
   t.S.tips={yuru:1,damla:1,can:1,halka:1,yokla:1,final:1,oto:1,goz:1};G.t=99;G.olP=[{k:'hazine',at:G.t}];ad(.1);const o=G.olay;G.p.x=o.x+o.r+120;G.p.y=o.y;if(!(G.p.x<1400))G.p.x=o.x-o.r-120;ad(t.OLAY.hazine.sure+.2);const kacan=t.omur().a;
   G.olP=[{k:'hazine',at:G.t}];ad(.1);for(let i=0;i<900&&G.olay;i++){G.p.x=G.olay.x;G.p.y=G.olay.y;ad(1/60)}
   ok(o.k==='hazine'&&kacan===0&&t.omur().a===t.UC.para&&/\+14 altın/.test(G.ban),'hazine dolunca altın yazılır, kaçınca yazılmaz'+(sakin?' (hareket azaltılmış)':'')+' '+[kacan,t.omur().a,G.ban]);
   if(sakin){w.dispatchEvent(new w.Event('pagehide'));const y=open(null,'tr-TR',false,{eski:w});ok(y.__t.omur().a===14&&/Hazine altını14/.test(txt(y,'omurD')),'altın kaydedilir, istatistikte yazar');
    y.document.getElementById('resetB').click();y.document.getElementById('resetB').click();ok(y.__t.omur().a===14,'rakibi sıfırlamak altına dokunmaz')}}
  // Ekran: önce dener, sonra alır
  w=ac({omur:{a:95}});t=w.__t;ekran(w);ok(txt(w,'pelA')==='95 altının var'&&yazi(w,'beyaz')==='Üstünde'&&yazi(w,'gumus')==='40 altın'&&el(w,'pelL').children.length===Object.keys(t.PEL).length,'ekranda altın, renkler ve fiyatları yazar');
  dokun(w,'gul');ok(t.kalan()===95&&t.pel().k==='beyaz'&&ton(w)!==''&&/bir daha dokun/.test(txt(w,'pelM')),'ilk dokunuş yalnızca dener');
  {const m=el(w,'yuzModel');dokun(w,'gumus');ok(el(w,'yuzModel')!==m&&el(w,'yuzModel').outerHTML===m.outerHTML,'renk değişince karakter çizimi yenilenir')}ok(t.kalan()===95&&t.pel().k==='beyaz','başka renge geçmek almaz');
  dokun(w,'gumus');ok(t.kalan()===95&&t.pel().k==='beyaz'&&/bir daha dokun/.test(txt(w,'pelM')),'hızlı çift dokunuş almaz');await wait(400);dokun(w,'gumus');ok(t.kalan()===55&&t.pel().k==='gumus'&&yazi(w,'gumus')==='Üstünde'&&/artık senin/.test(txt(w,'pelM')),'ikinci dokunuş alır ve giydirir');
  dokun(w,'fusya');await wait(400);dokun(w,'fusya');ok(t.kalan()===55&&t.pel().k==='gumus'&&/Şu an 55 altının var/.test(txt(w,'pelM')),'altın yetmezse denenir ama alınmaz');const dene=ton(w);el(w,'geriB').click();await wait(60);ok(ton(w)!==dene&&ton(w)!=='','ekrandan çıkınca giyilen renge döner');
  ekran(w);dokun(w,'beyaz');ok(t.pel().k==='beyaz'&&!ton(w)&&yazi(w,'gumus')==='Senin','beyaza bedava dönülür, alınan renk kalır');dokun(w,'gumus');ok(t.kalan()===55&&t.pel().k==='gumus','alınan renk yeniden ödenmeden giyilir');
  const y=open(null,'tr-TR',false,{eski:w});ok(y.__t.pel().k==='gumus'&&y.__t.kalan()===55&&ton(y)!=='','renk ve kalan altın kaydedilir');
  t.PEL.gumus.f=400;ok(t.kalan()===55,'fiyat değişse de eski alışverişin altını oynamaz');t.PEL.gumus.f=40;
  // Renk düello bağlantısına girmez, gölgeye geçmez, zar atmaz
  const kod=t.enc(t.S.rival);t.pel().k='beyaz';ok(t.enc(t.S.rival)===kod&&!/pel|gumus/.test(kod),'renk düello bağlantısına girmez');
  {const renk=(k,ek={},rv)=>{const b=[],o=ac({omur:{a:0},pel:{k,v:{[k]:1}}},'tr-TR',{zarSay:true,kayit:(q,v)=>{if(q==='fillStyle')b.push(v)}}),u=o.__t;u.D=null;u.start('civi');const G=u.G;Object.assign(G.p,ek);if(rv)G.boss={boss:1,k:'boss',x:G.p.x+60,y:G.p.y,vx:0,vy:0,r:22,hp:900,max:1000,cd:9,id:9,b:{},bl:[]};G.b.ikiz=2;G.twin={x:G.p.x-40,y:G.p.y};b.length=0;const z=o.__zar;u.draw();return{b,zar:o.__zar-z,h:o.errors.length}},say=(q,c)=>q.b.filter(v=>v===c).length;
   for(const k of Object.keys(t.PEL).slice(1)){const c=t.PEL[k].c,a=renk(k,{},1);ok(say(a,c)>=2&&!a.zar&&!a.h,k+': oyuncu ve ikizi bu renkte çizilir, oynanış zarı atılmaz')}
   const d=renk('beyaz',{},1),e=renk('gul',{},1),f=q=>q.b.filter(v=>typeof v==='string'&&v!==t.PEL.gul.c&&v!=='#fffef8'&&v!=='#f6fbf4').join();ok(f(d)===f(e),'başka hiçbir şeyin rengi değişmez, rakip aynı kalır');
   ok(renk('gul',{slow:1}).b.includes('#cdeeff')&&renk('gul',{po:1}).b.includes('#cfe98a'),'yavaşlama ve zehir pelerinde yine görünür')}
  // Renkler tehlikeden, gölge sürüsünden, altından, zehirden, arkadaş gölgesinden ve zeminlerden ayrılır (CIEDE2000)
  {const lab=h=>{const [r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4),f=v=>v>.008856?Math.cbrt(v):7.787*v+16/116,X=f((.4124*r+.3576*g+.1805*b)/.95047),Y=f(.2126*r+.7152*g+.0722*b),Z=f((.0193*r+.1192*g+.9505*b)/1.08883);return[116*Y-16,500*(X-Y),200*(Y-Z)]},
    de=(p,q)=>{const R=Math.PI/180,[l1,a1,b1]=lab(p),[l2,a2,b2]=lab(q),cm=(Math.hypot(a1,b1)+Math.hypot(a2,b2))/2,g=.5*(1-Math.sqrt(cm**7/(cm**7+25**7))),A1=a1*(1+g),A2=a2*(1+g),c1=Math.hypot(A1,b1),c2=Math.hypot(A2,b2),h=(a,b)=>(Math.atan2(b,a)/R+360)%360,h1=h(A1,b1),h2=h(A2,b2);let dh=h2-h1;if(dh>180)dh-=360;if(dh<-180)dh+=360;
     let hm=(h1+h2)/2;if(Math.abs(h1-h2)>180)hm+=180;const L=(l1+l2)/2,C=(c1+c2)/2,T=1-.17*Math.cos((hm-30)*R)+.24*Math.cos(2*hm*R)+.32*Math.cos((3*hm+6)*R)-.2*Math.cos((4*hm-63)*R),sl=1+.015*(L-50)**2/Math.sqrt(20+(L-50)**2),sc=1+.045*C,sh=1+.015*C*T,H=2*Math.sqrt(c1*c2)*Math.sin(dh*R/2),rt=-2*Math.sqrt(C**7/(C**7+25**7))*Math.sin(60*Math.exp(-(((hm-275)/25)**2))*R);
     return Math.sqrt(((l2-l1)/sl)**2+((c2-c1)/sc)**2+(H/sh)**2+rt*((c2-c1)/sc)*(H/sh))};
   ok(Math.abs(de('#ff0000','#00ff00')-86.6)<.5,'renk uzaklığı hesabı doğru');
   const yasak=['#ff6552','#d92b34','#c4baff','#f2b632','#ffc46b','#8df0a0','#b6f06a','#0a1c20'],zemin=Object.values(t.WASH).flat(9).filter(v=>/^#[0-9a-f]{6}$/.test(v)),K=Object.entries(t.PEL);
   ok(zemin.length>=18,'zemin renkleri okunur ('+zemin.length+')');for(const [k,v] of K){const a=Math.min(...yasak.map(q=>de(v.c,q))),b=Math.min(...zemin.map(q=>de(v.c,q))),c=Math.min(...K.filter(q=>q[0]!==k).map(q=>de(v.c,q[1].c)));ok(a>=15&&b>=20&&c>=15,`${k}: işaret renklerinden ${a.toFixed(0)}, zeminden ${b.toFixed(0)}, öbür pelerinlerden ${c.toFixed(0)} uzak`)}}
  w=ac({omur:{a:95}},'en-US');ekran(w);dokun(w,'gul');await wait(400);for(const k of ['gul','fusya','beyaz'])dokun(w,k);const g=w.document.querySelector('[data-ek=yuz]').textContent;ok(!TRCH.test(g)&&/You have 35 gold/.test(g)&&/Wearing/.test(g)&&!w.errors.length,'pelerin ekranı İngilizce de var '+(g.match(/\S*[ğüşıöçİĞÜŞÖÇ]\S*/g)||''))}
 console.log('Günün gölgesi');
 {const w=open(null,'tr-TR'),t=w.__t,d=w.document;saatKur(w,'2027-01-01T09:00:00Z');const GUNLER=Array.from({length:800},(_,i)=>t.gunKay('2026-12-20',i)),B=GUNLER.map(t.gunBuild),yaz=g=>{const b=t.gunBuild(g);return b.w+':'+Object.entries(b.b).join(';')+':'+b.hp+':'+b.gen};
  // Donuk liste: bu satırlar kırılırsa eski sürümdeki oyuncu aynı gün başka bir gölgeyle dövüşüyordur. Beklenen değeri değiştirme, ileri tarihli yeni liste yaz (30 Aralık 2026'da böyle yapıldı: uzun günler). 2 Ocak 2027'den beri yalnızca düellonun boyu değişti, build aynı hesapla sürer
  {const b=['2026-12-20','2026-12-28','2026-12-29'].map(yaz).join('|');ok(b==='civi:sabit,3;kumar,2;girdap,2;zincir,1:3000:1|sacma:cok,3;patlama,2;buz,2;sabit,1:3000:1|dalga:cam,3;hirs,2;zincir,2;iz,1:3000:1','kısa günlerin build\'i hep aynı kalır: '+b)}
  {const b=['2026-12-30','2027-01-01','2027-06-15'].map(yaz).join('|');ok(b==='civi:ikiz,3;hirs,2;sekme,2;kumar,2;cam,2;sabit,1:3000:1|testere:sekme,3;sabit,2;cok,2;diken,2;hirs,2;cam,1:3000:1|testere:vampir,3;girdap,2;sekme,2;zincir,2;cok,2;kalkan,1:3000:1','uzun günlerin build\'i sürümler arasında aynı kalır: '+b)}
  ok(GUNLER.every((g,i)=>JSON.stringify(t.gunBuild(g))===JSON.stringify(B[i])),'aynı gün hep aynı build');
  ok(B.every((b,i)=>Object.values(b.b).join()===(GUNLER[i]<'2026-12-30'?t.GUN:t.GUN.uzun).duzey.join()&&t.WK.includes(b.w)&&Object.keys(b.b).every(k=>t.UK.includes(k)&&(!t.UP[k].need||b.b[t.UP[k].need]))),'her gün farklı güçler (29 Aralık\'a kadar dört, sonra altı), ön koşulları tam');
  ok(!B.some(b=>Object.values(t.BIR).some(x=>x.es.every(k=>b.b[k]>=3))),'günün build\'inde birleşim açılmaz');
  ok(new Set(B.map(b=>b.w+JSON.stringify(b.b))).size>780&&t.GUN.havuz.every(k=>B.some(b=>b.b[k])),'günler birbirine benzemez, havuzdaki her güç çıkar');
  ok(t.gunAdi(Date.parse('2026-12-28T20:59:59Z'))==='2026-12-28'&&t.gunAdi(Date.parse('2026-12-28T21:00:00Z'))==='2026-12-29','gün herkes için aynı anda değişir');
  // Dövüş: Oyna normal oyun, günün gölgesi kendi ekranından
  const once=JSON.stringify(t.S.rival),sec=q=>d.querySelector(q).click();sec('[data-ac=gunluk]');ok(/oynamadın/.test(d.querySelector('#gunT [aria-current]').getAttribute('aria-label'))&&txt(w,'gunD')==='Dövüş','açılışta bugün oynanmamış');
  ok(/6 dakika/.test(txt(w,'gunB')),'günün ekranında dövüşün süresi yazar');sec('#gunD');ok(/5 buçuk/.test(txt(w,'intro')),'silah ekranında normal süre yazar');ok(t.D?.gun===t.bugun&&/Günün gölgesi/.test(d.getElementById('rival').textContent),'silah ekranı günün gölgesini gösterir');sec('#geriB');ok(/Yabancı/.test(txt(w,'oynaR')),'ana ekranda Oyna normal rakibi gösterir');sec('[data-ac=silah]');ok(t.D===null,'ana ekrandaki Oyna normal oyunu açar');
  {const A=open('d-1200000000000-3-1ul-41796c61-abc123','tr-TR'),a=A.document,b=q=>a.querySelector(q).click();b('#geriB');b('[data-ac=gunluk]');b('#gunD');ok(A.__t.D.gun,'arkadaş düellosu açıkken günün gölgesine girilir');b('#geriB');await wait(60);ok(A.__t.D?.name==='Ayla'&&/Ayla sana/.test(txt(A,'oynaR')),'çıkınca arkadaşın meydan okuması yerinde');
   b('[data-ac=gunluk]');b('#gunD');b('#leave');ok(A.__t.D?.name==='Ayla'&&!A.errors.length,'düellodan çık düğmesi de onu geri getirir')}
  // play(…,false) bazen kazanır (onuncu saniyede rakibin canını 5'e indirir): burada yenilgi kesin olmalı
  const yenil=()=>{t.start('dalga');while(!t.G.over){t.G.p.inv=0;t.G.sh=false;t.hurt(1e6,'Yürüyen')}return t.G};
  t.D=t.gunD();G=yenil();await wait(30);let k=t.gunler()[t.bugun];ok(k[0]===0&&k[1]===1&&txt(w,'eSend')==='Takvime bak'&&!d.getElementById('eSend').hidden&&/İstediğin kadar/.test(txt(w,'eS')),'yenilgi takvime yazılır, bitişte takvim düğmesi');
  t.start('dalga');d.getElementById('pauseB').click();birakIki(w);ok(t.gunler()[t.bugun][1]===1&&d.getElementById('eSend').textContent==='Takvime bak','bırakılan dövüş sayılmaz');
  G=play(w,'dalga',true);await wait(30);k=t.gunler()[t.bugun];ok(k[0]===1&&k[1]===2&&k[2]>0&&/dolunay/.test(txt(w,'eS')),'galibiyet takvime yazılır');
  ok(JSON.stringify(t.S.rival)===once&&!t.S.sonD&&!G.rem&&!Object.keys(t.S.foes||{}).length,'günün gölgesini yenmek kendi rakibini, düelloları ve rövanşı değiştirmez');
  {const D1=w.Date;t.start('dalga');const dun=t.G.rv.gun;w.Date=class extends D1{constructor(...a){super(...(a.length?a:[D1.now()+864e5]))}static now(){return D1.now()+864e5}};t.G.p.inv=0;t.G.sh=false;while(!t.G.over){t.G.p.inv=0;t.hurt(1e6,'Yürüyen')}await wait(30);
   ok(t.gunler()[dun][1]===3&&/O gün bitti/.test(txt(w,'eS')),'gece yarısını geçen dövüş başladığı güne yazılır');w.Date=D1;t.D=t.gunD()}
  // Yoklama: gölge 2:30'da gelir, konuşur, yaralanınca finale eksik canla iner
  {t.start('dalga');G=t.G;t.S.tips={yuru:1,damla:1,can:1,halka:1,yokla:1,final:1,oto:1};const ilerle=(sn,f)=>{for(let i=0;i<sn*60&&!f?.();i++){G.p.inv=9;G.p.hp=G.p.max;G.xp=0;t.step(1/60)}t.draw();return txt(w,'soz').trim()};G.t=149;
   const s1=ilerle(4);ok(G.vis&&t.SOZ.yokla.gun.some(m=>s1.endsWith(m))&&s1.startsWith('Günün gölgesi:'),'günün gölgesi yoklamaya gelir ve konuşur: '+s1);t.hit(G.vis,1e6,'zehir');const s2=ilerle(1);ok(G.wound&&t.SOZ.yara.gun.some(m=>s2.endsWith(m)),'yaralanınca konuşur: '+s2);
   G.t=G.run;ilerle(1);ok(G.boss&&G.boss.hp<G.boss.max&&G.boss.max>=t.GUN.hp,'finale eksik canla iner '+Math.round(G.boss.hp)+'/'+G.boss.max);t.G.over=true}
  G=yenil();await wait(30);ok(t.gunler()[t.bugun][0]===1&&!G.win&&/zaten kazanılmış/.test(txt(w,'eS')),'kazanılan gün sonraki yenilgiyle bozulmaz');
  sec('#eSend');ok(!d.querySelector('[data-ek=gunluk]').hidden&&/Bugünü kazandın/.test(txt(w,'gunB')),'takvim ekranı bugünü kazanılmış gösterir');
  // Takvim: üç hâl ayrı ayrı görünür
  t.GUN.ilk='2026-11-10';const D0=Date;w.Date=class extends D0{constructor(...a){super(...(a.length?a:[D0.parse('2027-01-14T09:00:00Z')]))}static now(){return D0.parse('2027-01-14T09:00:00Z')}};
  t.gunlerYaz(v=>{for(const g in v)delete v[g];v['2027-01-01']=[1,3,41200];v['2027-01-02']=[0,2,0];v['2027-01-05']=[1,1,38000]});sec('#geriB');await wait(60);sec('[data-ac=gunluk]');
  const g=x=>d.querySelector(`#gunT [data-g="2027-01-${x}"]`),N=()=>txt(w,'gunT');
  ok(t.bugun==='2027-01-14'&&/kazandın/.test(g('01').getAttribute('aria-label'))&&/kaybettin/.test(g('02').getAttribute('aria-label'))&&/oynamadın/.test(g('03').getAttribute('aria-label'))&&g('01').innerHTML!==g('02').innerHTML&&g('02').innerHTML!==g('03').innerHTML,'kazanılan, kaybedilen ve oynanmayan gün ayrı çizilir ve ayrı okunur');
  ok(/Kazandığın: 2/.test(N())&&/Kaybettiğin: 1/.test(N())&&/Oynamadığın: 10/.test(N()),'sayılar doğru, bugün oynanmamış sayılmaz');
  ok(!g('15')&&d.querySelectorAll('#gunT .gunG>span').length===17&&d.querySelectorAll('#gunT .gunG>i').length===7+4,'gelecek günlere basılmaz, ay doğru günden başlar');
  g('01').click();ok(/1 Ocak: kazandın/.test(txt(w,'gunS'))&&/3 deneme/.test(txt(w,'gunS'))&&/41\.200/.test(txt(w,'gunS')),'güne basınca build ve sonuç yazar');
  sec('[data-ay="-1"]');ok(/Aralık 2026/.test(N())&&/Oynamadığın: 31/.test(N()),'önceki ay');sec('[data-ay="-1"]');ok(/Kasım 2026/.test(N())&&d.querySelectorAll('#gunT [data-g]').length===21&&d.querySelector('[data-ay="-1"]').disabled,'ilk günden öncesine gidilmez');
  d.getElementById('langB').click();ok(/This is a short and fast duel, a fight takes about 3 minutes\./.test(txt(w,'gunB'))&&!TRCH.test(txt(w,'gunB')+txt(w,'gunT'))&&/November 2026/.test(N()),'takvim İngilizcede tamamen İngilizce '+(txt(w,'gunB')+txt(w,'gunT')).match(/\S*[ğüşıöçİĞÜŞÖÇ]\S*/g));d.getElementById('langB').click();
  // Gün, silah ekranı açıkken değişirse görülmemiş rakiple dövüş başlamaz
  sec('#gunD');w.Date=class extends D0{constructor(...a){super(...(a.length?a:[D0.parse('2027-01-14T21:30:00Z')]))}static now(){return D0.parse('2027-01-14T21:30:00Z')}};t.start('civi');ok(t.mode==='menu'&&t.D.gun==='2027-01-15'&&/yeni gölge/.test(txt(w,'yeni')),'gece yarısı geçince yeni gölge gösterilir');w.Date=D0;
  w.localStorage.setItem('dunkuben_takvim','{"2027-01-01":5,"x":[1,1,1],"2027-01-02":[1,"a",null]}');ok(Object.keys(t.gunler()).join()==='2027-01-02'&&t.gunler()['2027-01-02'].join()==='1,1,0','bozuk takvim kaydı oyunu bozmaz');
  w.localStorage.setItem('dunkuben_takvim','{"2027-01-01":[1,1,9]}');d.getElementById('resetB').click();d.getElementById('resetB').click();ok(t.gunler()['2027-01-01'],'rakibi sıfırlamak takvime dokunmaz');
  ok(!w.errors.length,'günün gölgesinde sayfa hatası yok '+w.errors.join(';'))
  // Üç dönem: 29 Aralık 2026'ya kadar kısa, 1 Ocak 2027'ye kadar normal süreli, 2 Ocak'tan beri "Kısa ve hızlı". Geçmiş günlerin dövüşü değişmez
  {const K=open(null,'tr-TR'),t=K.__t,q=s=>K.document.querySelector(s).click(),basla=D=>{if(D.gun)saatKur(K,D.gun+'T09:00:00Z');t.D=D;t.start('dalga');const{kisa,run,xm,rv,olay}=t.G;t.G.over=true;return{kisa,run,xm,hp:rv.hp,olay:JSON.stringify(olay??t.olayPlan())}},kim=g=>{const x=basla(t.gunD(g));return[x.kisa,x.run,x.xm,x.hp].join()};
   ok(['2026-12-28','2026-12-29'].every(g=>kim(g)==='true,120,2.6,3000')&&['2026-12-30','2026-12-31','2027-01-01'].every(g=>kim(g)==='false,330,1,3000')&&['2027-01-02','2027-01-03','2027-06-15'].every(g=>kim(g)==='true,120,8,3000'),'her dönemin günü kendi boyunda oynanır: '+['2026-12-29','2026-12-30','2027-01-01','2027-01-02'].map(kim).join(' | '));
   {const b=['2027-01-02','2027-01-03'].map(g=>{const b=t.gunBuild(g);return b.w+':'+Object.entries(b.b).join(';')}).join('|');ok(b==='sacma:patlama,3;cam,2;sekme,2;sabit,2;cok,2;ikiz,1|dalga:sabit,3;patlama,2;zincir,2;iz,2;vampir,2;ikiz,1','kısa ve hızlı günlerin build\'i hep aynı kalır: '+b)}
   {const g=t.gunD('2027-01-02'),{gun,...D}=g,a=basla(g),b=basla({...D,kisa:1});ok(JSON.stringify(a)===JSON.stringify(b)&&!('kisa' in t.gunD('2027-01-01')),'yeni günlerin dövüşü seçilen "Kısa ve hızlı" düelloyla aynı')}
   t.D=null;saatKur(K,'2027-01-01T20:59:30Z');q('[data-ac=gunluk]');ok(t.bugun==='2027-01-01'&&/6 dakika/.test(txt(K,'gunB'))&&!/3 dakika/.test(txt(K,'gunB')),'1 Ocak son dakikasına kadar normal süreli');q('#gunD');t.start('dalga');const G=t.G;
   saatKur(K,'2027-01-01T21:00:30Z');G.t=329;while(!G.boss){G.p.inv=9;t.step(1/60)}G.boss.alt=0;t.hit(G.boss,1e7,'zehir');await wait(30);ok(G.win&&!G.kisa&&t.gunler()['2027-01-01']?.[0]===1&&!t.gunler()['2027-01-02'],'1 Ocak\'ta başlayan dövüş gece yarısını geçse de uzun biter ve 1 Ocak\'a yazılır');
   q('#eSend');ok(t.bugun==='2027-01-02'&&/Kısa ve hızlı düello, bir dövüş yaklaşık 3 dakika sürer/.test(txt(K,'gunB'))&&!/6 dakika/.test(txt(K,'gunB')),'2 Ocak 00:00\'dan beri günün ekranında kısa ve hızlı yazar');q('#gunD');ok(/^2 dakika/.test(txt(K,'intro')),'silah ekranında da');
   const F=play(K,'dalga',true);await wait(30);ok(F.win&&F.kisa&&F.xm===t.KISA.xm&&t.gunler()['2027-01-02'][0]===1&&t.skor().kazandi&&!('uzun' in t.skor()),'yeni gün kısa oynanır ve kısa düello olarak puanlanır');
   ok(!K.errors.length,'dönem geçişinde sayfa hatası yok '+K.errors.join(';'))}}
 console.log(fails?`\n${fails} test başarısız`:'\nBütün testler geçti');process.exit(fails?1:0)})();
