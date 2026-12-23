// Dünkü Ben otomatik testleri: sayfayı tarayıcı yerine jsdom'da açar, iki oyuncuyla düello ve rövanş turu oynatır,
// iki dilde de ekranları kontrol eder. Çalıştırma: npm test
const {JSDOM}=require('jsdom');const fs=require('fs');const path=require('path');const util=require('util');const nodeCrypto=require('crypto');
const FILE=process.argv[2]||path.join(__dirname,'..','index.html');
const html=fs.readFileSync(FILE,'utf8');
let fails=0;const ok=(c,m)=>{if(c)console.log('  ok  '+m);else{fails++;console.log('  FAIL '+m)}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const TRCH=/[ğüşıöçİĞÜŞÖÇ]/;
function open(hash,lang){
 const errors=[];
 const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://example.test/game/'+(hash?'#'+hash:''),
  beforeParse(w){w.TextEncoder=util.TextEncoder;w.TextDecoder=util.TextDecoder;
   if(!w.crypto||!w.crypto.getRandomValues)w.crypto={getRandomValues:a=>nodeCrypto.randomFillSync(a)};
   Object.defineProperty(w.navigator,'language',{value:lang||'en-US'});
   const noop=new Proxy(function(){},{get:(t,k)=>k==='canvas'?{}:noop,apply:()=>noop});
   w.HTMLCanvasElement.prototype.getContext=()=>noop;w.matchMedia=()=>({matches:false});
   w.addEventListener('error',e=>errors.push(e.message))},virtualConsole:new (require('jsdom').VirtualConsole)()});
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
 ok(A.errors.length===0&&B.errors.length===0,'oyun boyunca sayfa hatası yok '+A.errors.concat(B.errors).join(';'));
 console.log(fails?`\n${fails} test başarısız`:'\nBütün testler geçti');process.exit(fails?1:0)})();
