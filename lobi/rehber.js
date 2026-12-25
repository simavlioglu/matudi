/* Salon haritası. Yalnız serbest dolaşırken kısa geçişler. */
(function(B){
const yerler=[
 ['01','Yıldız Turu','10 hedef • 45 saniye',-.55,11.88,Math.PI,'#ffd04b'],
 ['02','Bowling','Atış çizgisi',-6.6,9.38,Math.PI,'#ff9265'],
 ['03','Köstebek Vur','Refleks yarışı',4,11.4,-Math.PI/2,'#74f7b7'],
 ['04','Renk Pisti','Işıklı karolar',-2.9,17.6,-Math.PI/2,'#f89fd9'],
 ['05','Dans alanı','Disko ve DJ kabini',0,24.4,Math.PI,'#c59bff'],
 ['06','Langırt','Şöminenin yanı',4.7,4.2,0,'#ffbc84'],
 ['07','Buz hokeyi','Kış bahçesi',30,1,-Math.PI/2,'#8cdfff'],
 ['08','Atari köşesi','Üç oyun • E ile seç',-12.2,10.2,Math.PI/2,'#bfa2ff'],
 ['09','Kapsül Avı','Vinci durdur • 3 hak',3.65,26.55,Math.PI,'#ff8eb7'],
 ['10','Ana salon','Kupa masası ve bar',1.65,3.45,0,'#ffe2a7'],
 ['11','Fener Bahçesi','Av, halka ve melodi',48,0,-Math.PI/2,'#ffb6a0']
];
const kat=document.createElement('dialog');kat.id='salonRehber';kat.setAttribute('aria-label','Salon haritası');
kat.innerHTML='<header><div><small>BABAVANCE</small><h2>Nereye gidelim?</h2></div><button aria-label="Kapat">×</button></header><section></section>';
document.body.append(kat);
const dg=document.createElement('button');dg.type='button';dg.className='yv';dg.id='salonDg';dg.innerHTML='<i>⌖</i><kbd>G</kbd><span>Harita</span>';
document.querySelector('#hud .alt').prepend(dg);
const S=B.d;
function uygun(){
 const b=S.oyuncular.get(S.benId);
 return b&&!B.sinema&&!S.duraklat&&!S.mod&&b.oturdu==null&&!document.body.matches('.turda,.oyunda,.giriste')&&!B.klavyeKapali()
}
dg.onclick=()=>{if(!uygun())return;B.fareBirak();S.duraklat=true;kat.showModal()};
kat.onclose=()=>{S.duraklat=false;dg.blur()};
kat.querySelector('button').onclick=()=>kat.close();
kat.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Escape'||e.code==='KeyG'){e.preventDefault();kat.close()}});
addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat&&!e.ctrlKey&&!e.altKey)dg.click()});
for(const [no,ad,alt,x,z,yaw,renk] of yerler){
 const but=document.createElement('button');but.style.setProperty('--ton',renk);
 but.innerHTML='<i>'+no+'</i><span><b>'+ad+'</b><small>'+alt+'</small></span>';
 but.onclick=()=>{
  const p=S.oyuncular.get(S.benId);kat.close();if(!p||S.mod||p.oturdu!=null)return;
  p.pos.set(x,.05,z);p.hiz.set(0,0,0);p.yon=Math.PI+yaw;B.km.yaw=yaw;B.km.h.set(x,1.25,z);B.ucur(S.benId,'✦');
  document.getElementById('tuval').animate([{filter:'brightness(1.5)'},{filter:'none'}],{duration:340})
 };
 kat.querySelector('section').append(but)
}
})(BVLobi);
