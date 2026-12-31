// Telefonun geri düğmesi. Oyunda bir adım geri gidildiyse 1, gidilecek yer yoksa (ana ekran, duraklatma, seviye seçimi) 0 döner; 0'da uygulama arka plana geçer.
(()=>{const acik=i=>!document.getElementById(i).hidden,bas=i=>{document.getElementById(i).click();return 1};
 if(acik('boy'))return bas('boyX');
 if(acik('yab'))return bas('yabG');
 if(acik('hik')){document.getElementById('hik').hidden=true;return 1}
 if(acik('face'))return bas('faceNo');
 if(window.__t.mode==='play')return bas('pauseB');
 if(window.__t.mode==='pause'&&acik('pAyar'))return bas('pGeri');
 if(window.__t.mode==='end')return bas('toMenu');
 if(window.__t.mode==='menu'&&acik('ekB'))return bas('geriB');
 return 0})()
