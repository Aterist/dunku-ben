// Uygulamada yeni sürüm varken ana ekranın üst sırasına "!" düğmesi ekler; dokununca açıklamayı Ana.java gösterir. index.html değişmez.
(()=>{const u=document.querySelector('.ana .ust');if(!u||document.getElementById('guncelleB'))return;
 const b=document.createElement('button');b.id='guncelleB';b.type='button';b.className='tus yuvar';b.textContent='!';
 b.setAttribute('aria-label',document.documentElement.lang==='en'?'New version':'Yeni sürüm');
 b.style.cssText='display:grid;place-items:center;padding:0;background:#ff6552;color:#0a1c20;font-size:28px;font-weight:800';
 b.onclick=()=>{location.href='dunku:guncelle'};u.insertBefore(b,u.children[1])})()
