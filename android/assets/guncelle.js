// Uygulamada yeni sürüm varken ana ekranın üst sırasının altına "Güncelle" tuşunu koyar. index.html değişmez, web'de görünmez.
// Guncelle.java bunu her değişiklikte {v: sürüm, d: durum, y: yüzde} ile çağırır; dokununca işi o yapar.
(d=>{const u=document.querySelector('.ana .ust');if(!u)return;
 let b=document.getElementById('guncelleB');
 if(!b){b=document.createElement('button');b.id='guncelleB';b.type='button';b.className='tus';
  b.style.cssText='flex:1 0 100%;min-height:62px;padding:8px 14px;display:flex;align-items:center;justify-content:center;gap:12px;color:#0a1c20;text-align:left';
  b.innerHTML='<svg width="34" height="34" viewBox="0 0 48 48" aria-hidden="true"><path fill="#fffef8" d="M17 5h14v16h10L24 38 7 21h10z"/><path fill="none" d="M8 44h32"/></svg><span><b style="display:block;font:800 19px/1.15 Unbounded,sans-serif"></b><small style="display:block;color:inherit;font:600 13px/1.25 Rubik,sans-serif"></small></span>';
  b.onclick=()=>{location.href='dunku:guncelle'};
  u.style.flexWrap='wrap';u.append(b);
  new MutationObserver(()=>b.yaz()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})}
 b.yaz=()=>{const en=document.documentElement.lang==='en',i=d.d==='iniyor',m={
   '':['Yeni sürüm hazır: 1.0.'+d.v,'New version ready: 1.0.'+d.v],
   iniyor:['Oynamaya devam edebilirsin','You can keep playing'],
   hazir:['İndi, kurmak için dokun','Downloaded, tap to install'],
   izin:['Kurmak için izin gerekli, dokun','Needs permission to install, tap'],
   ag:['İnmedi. İnternetine bakıp yeniden dokun','Download failed. Check your internet and tap again'],
   yer:['Telefonda yer yok. Yer açıp yeniden dokun','No space on the phone. Free some up and tap again'],
   bozuk:['İnen dosya doğru değil, kurulmadı. Yeniden dokun','The file was not right, so it was not installed. Tap again']}[d.d];
  b.dataset.d=d.d;b.disabled=i;b.style.background=i?`linear-gradient(90deg,#ff6552 ${d.y}%,#c4594c 0)`:'#ff6552';
  b.querySelector('b').textContent=i?(en?'Downloading ':'İndiriliyor %')+d.y+(en?'%':''):en?'Update':'Güncelle';
  b.querySelector('small').textContent=m[+en]};
 b.yaz()})
