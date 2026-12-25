// Telefonun geri düğmesi. Oyunda bir adım geri gidildiyse 1, gidilecek yer yoksa (menü, duraklatma, seviye seçimi) 0 döner; 0'da uygulama arka plana geçer.
(()=>{const acik=i=>!document.getElementById(i).hidden,bas=i=>{document.getElementById(i).click();return 1};
 if(acik('face'))return bas('faceNo');
 if(acik('ans'))return bas('ansX');
 if(window.__t.mode==='play')return bas('pauseB');
 if(window.__t.mode==='end')return bas('toMenu');
 return 0})()
