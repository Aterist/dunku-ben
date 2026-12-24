// Dünkü Ben otomatik testleri: sayfayı tarayıcı yerine jsdom'da açar, iki oyuncuyla düello ve rövanş turu oynatır,
// iki dilde de ekranları kontrol eder. Çalıştırma: npm test
const {JSDOM}=require('jsdom');const fs=require('fs');const path=require('path');const util=require('util');const nodeCrypto=require('crypto');
const FILE=process.argv[2]||path.join(__dirname,'..','index.html');
const html=fs.readFileSync(FILE,'utf8');
let fails=0;const ok=(c,m)=>{if(c)console.log('  ok  '+m);else{fails++;console.log('  FAIL '+m)}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const TRCH=/[ğüşıöçİĞÜŞÖÇ]/;
// Tarayıcı sesi yerine sahte bir AudioContext: düğümleri sayar, geçersiz değer gelirse hata atar (gerçek tarayıcı da atar)
function fakeAudio(w){const P=()=>({value:0,setValueAtTime(v,t){if(!isFinite(v)||!(t>=0))throw new Error('bad set '+v+' '+t)},exponentialRampToValueAtTime(v,t){if(!isFinite(v)||v<=0||!(t>=0))throw new Error('bad ramp '+v)},linearRampToValueAtTime(){},setTargetAtTime(v){if(!isFinite(v))throw new Error('bad target')},cancelScheduledValues(){}});
 const node=()=>({connect:n=>n,disconnect(){},start(t){if(t!==undefined&&!(t>=0))throw new Error('bad start')},stop(){},frequency:P(),gain:P(),Q:P(),playbackRate:P(),threshold:P(),knee:P(),ratio:P(),attack:P(),release:P(),type:''});
 w.__now=0;w.__src=0;
 w.AudioContext=class{constructor(){this.sampleRate=8000;this.destination={}}get currentTime(){return w.__now}resume(){}createOscillator(){w.__src++;return node()}createGain(){return node()}createBiquadFilter(){return node()}createBufferSource(){w.__src++;return node()}createDynamicsCompressor(){return node()}createBuffer(c,n){return{getChannelData:()=>new Float32Array(n)}}}}
function open(hash,lang,aud){
 const errors=[];
 const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://example.test/game/'+(hash?'#'+hash:''),
  beforeParse(w){w.TextEncoder=util.TextEncoder;w.TextDecoder=util.TextDecoder;
   if(!w.crypto||!w.crypto.getRandomValues)w.crypto={getRandomValues:a=>nodeCrypto.randomFillSync(a)};
   Object.defineProperty(w.navigator,'language',{value:lang||'en-US'});
   const noop=new Proxy(function(){},{get:(t,k)=>k==='canvas'?{}:noop,apply:()=>noop});
   w.HTMLCanvasElement.prototype.getContext=()=>noop;w.matchMedia=()=>({matches:false});
   if(aud)fakeAudio(w);w.addEventListener('error',e=>errors.push(e.message))},virtualConsole:new (require('jsdom').VirtualConsole)()});
 dom.window.errors=errors;return dom.window}
function play(w,weapon,winIt){const t=w.__t;t.start(weapon);let i=0;
 while(!t.G.over&&i<40000){i++;const G=t.G;if(winIt)G.p.hp=G.p.max;else{G.p.inv=0}
  if(t.mode==='level'){t.take(G.offer[0]);continue}
  if(G.boss&&!G.boss.dead&&G.t-G.bossT>10){G.boss.hp=Math.min(G.boss.hp,5);G.p.x=G.boss.x+50;G.p.y=G.boss.y}// yakın silahlar da vurabilsin diye oyuncuyu rakibin yanına koy
  t.step(1/60)}
 return t.G}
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
 let G=play(B,'civi',true);await wait(500);
 ok(!B.document.getElementById('end').hidden&&G.rem,'B düelloyu kazandı, rövanş hazır');
 ok(txt(B,'eSend')==='Send rematch','rövanş düğmesi İngilizce');
 B.document.getElementById('eSend').click();await wait(30);
 const m1=B.document.querySelector('textarea.out').value;ok(/Score 1-0/.test(m1),'rövanş mesajında skor 1-0');
 B.__t.start('civi');play(B,'civi',true);ok(B.__t.S.foes[A.__t.S.id].me===1,'aynı kodu iki kez yenmek sayılmaz');
 A.location.hash=m1.split('#')[1];await wait(60);
 ok(/Ben senin build'ini yendi/.test(txt(A,'rival')),'A rövanşı Türkçe görür');
 ok(A.__t.S.foes[B.__t.S.id].them===1,'A tarafında skor 0-1');
 play(A,'testere',true);await wait(500);A.document.getElementById('eSend').click();await wait(30);
 const m2=(A.document.querySelector('textarea.out')||{value:''}).value;ok(/Skor 1-1/.test(m2),'geri rövanşta skor 1-1');
 B.location.hash=m2.split('#')[1];await wait(60);
 const f=B.__t.S.foes[A.__t.S.id];ok(f.me===1&&f.them===1,'B tarafında skor 1-1');
 B.location.hash='x';B.location.hash=m2.split('#')[1];await wait(60);ok(f.me===1&&f.them===1,'aynı bağlantıyı tekrar açmak skoru değiştirmez');
 console.log('Kayıp ve normal oyun');
 G=play(B,'civi',false);await wait(500);ok(B.document.getElementById('eSend').hidden,'kaybedince rövanş düğmesi yok');
 B.__t.D=null;G=play(B,'dalga',true);ok(G.run===300&&B.__t.S.rival.gen>=1,'normal run 5 dakika, kazanınca rakip olursun');
 console.log('Çeviri kontrolü');
 for(const [w,lang] of [[B,'en']]){
  w.document.getElementById('toMenu').click();await wait(30);
  const seen=[];const chk=(id)=>{const t=w.document.getElementById(id).textContent.replace(/Ali|Ben|Dünkü Ben|Türkçe/g,'');if(TRCH.test(t))seen.push(id+': '+t.match(/.{0,30}[ğüşıöçİĞÜŞÖÇ].{0,30}/)[0])};
  chk('menu');w.__t.start('testere');const g=w.__t.G;while(w.__t.mode!=='level'){g.p.hp=g.p.max;w.__t.step(1/60)}
  w.document.getElementById('level').hidden||chk('level');
  ok(seen.length===0,'İngilizce ekranlarda Türkçe metin kalmadı '+seen.join(' | '))}
 console.log('Müzik, ses efektleri ve hasar görselleri');
 const C=open(null,'tr-TR',true);await wait(30);
 // Bir run oynatır; sahte saat oyun saatiyle ilerler, müzik zamanlayıcısı ve çizim de çalışır
 function run(weapon,ups,until){const t=C.__t;t.start(weapon);const G=t.G;Object.assign(G.b,ups);const seen={},bpm={};let i=0,drawErr='';
  while(!G.over&&i<60000){i++;G.p.hp=G.p.max;if(t.mode==='level'){t.take(G.offer[0]);continue}
   if(G.boss&&G.t-G.bossT>6){G.boss.hp=Math.min(G.boss.hp,5);G.p.x=G.boss.x+50;G.p.y=G.boss.y}
   t.step(1/60);C.__now=G.t;if(i%6===0)t.sched();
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
 ok(A1.peak<=.4,'hiçbir efekt yüksek değil (en yüksek '+A1.peak+')');
 r=run('civi',{},60);ok(C.__t.AUD.fx.civi>0&&C.__t.AUD.fx.del>0&&r.seen.pin,'çivi atış ve delme sesi, delik izi');
 const n0=C.__t.AUD.notes;C.__t.S.mus=false;run('dalga',{},20);ok(C.__t.AUD.notes===n0&&C.__t.AUD.fx.dalga>0,'müzik kapalıyken nota yok, efektler sürüyor');
 C.__t.S.mus=true;
 ok(C.errors.length===0,'sesli oyunda sayfa hatası yok '+C.errors.join(';'));
 ok(A.errors.length===0&&B.errors.length===0,'oyun boyunca sayfa hatası yok '+A.errors.concat(B.errors).join(';'));
 console.log('Silah dengesi ve karşılık döngüsü');
 const K=open(null,'tr-TR');const k=K.__t,WS=['civi','sacma','testere','dalga'];
 ok(WS.every(w=>WS.filter(v=>k.BEATS[v]===w).length===1&&k.BEATS[w]!==w&&WS.includes(k.BEATS[w])),'her silah tam birini yener, tam birine yenilir');
 let c=k.BEATS.testere,loop=['testere'];while(c!=='testere'&&loop.length<5){loop.push(c);c=k.BEATS[c]}
 ok(loop.length===4,'dört silah tek bir döngü: '+loop.join(' > ')+' > testere');
 // Rakip gelir, aynı darbeyi güçlü, nötr ve zayıf eşleşmede karşılaştırır
 function duel(w,rw){k.S.rival={w:rw,b:{},hp:2400,gen:0};k.start(w);const G=k.G;G.visDone=true;G.t=G.run;k.step(1/60);
  const b=G.boss,h0=b.hp;k.hit(b,100,'x');const dealt=h0-b.hp;G.p.inv=0;const p0=G.p.hp;k.hurt(10,'test',1);return{dealt,taken:p0-G.p.hp}}
 const up=duel('testere','civi'),mid=duel('sacma','civi'),wk=duel('civi','testere'),nt=duel('civi','sacma');
 ok(Math.abs(up.dealt/mid.dealt-1.3)<.01&&Math.abs(up.taken/mid.taken-.8)<.01,'karşılık silahı rakibe %30 fazla vurur, %20 az yer');
 ok(Math.abs(wk.dealt/nt.dealt-.8)<.01&&Math.abs(wk.taken/nt.taken-1.2)<.01,'zayıf silah rakibe %20 az vurur, %20 fazla yer');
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
 ok(K.errors.length===0&&E.errors.length===0,'denge denemesinde sayfa hatası yok '+K.errors.concat(E.errors).join(';'));
 console.log(fails?`\n${fails} test başarısız`:'\nBütün testler geçti');process.exit(fails?1:0)})();
