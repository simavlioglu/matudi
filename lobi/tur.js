/* Yıldız Turu. Oda kurucusu, hareket paketlerinden her koşuyu ayrı ölçer. */
(function (B,T,U) {
'use strict';
if(!B||!T||!U)return;
const bas=[-2,13.2], yol=[[-2.6,16.6],[-3.9,18.4],[-8.7,21.3],[-5.1,25.8],[1,23.1],[6.7,24.5],[9,18.6],[8.7,12.5],[5.9,9.1],bas];
const uzunluk=yol.length, limit=45000, kosular=new Map(), rekor=new Map();
let L, kok, yildiz, hale, tabela, ok, panel, baslik, bilgi, ben, oda, once, son=0, sonKim='', bekle=0;
function fark(p,a){return Math.hypot(p.x-a[0],p.z-a[1])}
function sn(ms){return (ms/1000).toFixed(2).replace('.',',')+' sn'}
function kur(l){
 L=l;kok=new T.Group();L.sahne.add(kok);
 const renk=c=>new T.Color(c).convertSRGBToLinear();
 const mal=c=>new T.MeshBasicMaterial({color:renk(c)});
 function ek(g,m,a=kok){const mesh=new T.Mesh(g,m);a.add(mesh);return mesh}
 const sekil=new T.Shape();
 for(let i=0;i<10;i++){
   let a=i*Math.PI/5, r=i%2?.31:.62;
   sekil[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
 }
 sekil.closePath();yildiz=new T.Group();kok.add(yildiz);
 ek(new T.ExtrudeGeometry(sekil,{steps:1,depth:.16,bevelSize:.055,bevelThickness:.06,bevelSegments:3}),[mal('#ffdf5b'),mal('#ff8e20')],yildiz).position.z=-.08;
 const goz=mal('#371838'), beyaz=mal('#fffbea');
 for(const x of [-.119,.119]){
   let e=ek(new T.SphereGeometry(.043,12,8),goz,yildiz);e.scale.y=1.9;e.position.set(x,.04,.15);
   ek(new T.SphereGeometry(.015,8,6),beyaz,yildiz).position.set(x+.008,.074,.19);
 }
 ek(new T.TorusGeometry(.068,.016,6,14,Math.PI),goz,yildiz).position.set(0,-.064,.153);
 yildiz.children.at(-1).rotation.z=Math.PI;
 const m=mal('#55ffe7');
 hale=ek(new T.RingGeometry(1.07,1.14,64),m);hale.rotation.x=-Math.PI/2;hale.position.y=.053;
 let ic=ek(new T.RingGeometry(.78,.83,64),mal('#ffe783'));ic.position.y=.05;ic.rotation.x=-Math.PI/2;
 let c=document.createElement('canvas');c.width=768;c.height=200;
 const g=c.getContext('2d');g.fillStyle='#211834';g.strokeStyle='#ffc34d';g.lineWidth=11;
 g.beginPath();g.roundRect(8,9,752,182,66);g.fill();g.stroke();
 g.fillStyle='#ffdb68';g.font='900 76px Arial';g.textAlign='center';g.fillText('YILDIZ TURU',384,94);
 g.fillStyle='#97ffe7';g.font='bold 44px Arial';g.fillText('10 yıldız  •  45 saniye',384,154);
 const d=new T.CanvasTexture(c);d.encoding=T.sRGBEncoding;
 tabela=new T.Sprite(new T.SpriteMaterial({map:d,transparent:true,depthWrite:false}));tabela.scale.set(2.72,.71,1);tabela.position.y=2.43;tabela.renderOrder=8;kok.add(tabela);
 const parc=new Float32Array(36);
 for(let i=0;i<12;i++)parc.set([Math.sin(i*2.4)*.93,.36+(i*7%12)*.135,Math.cos(i*2.4)*.93],3*i);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(parc,3));
 kok.add(new T.Points(geo,new T.PointsMaterial({color:renk('#fffbb0'),size:.063})));
 panel=document.createElement('div');panel.id='yildizTur';panel.hidden=true;
 ok=document.createElement('b');baslik=document.createElement('strong');bilgi=document.createElement('small');
 panel.append(ok,baslik,bilgi);document.getElementById('hud').appendChild(panel);
 L.nokta({pos:[bas[0],0,bas[1]],r:2.55,ikon:'⭐',etiket:()=>rekor.has(L.benId)?'Yıldız Turu  ·  '+sn(rekor.get(L.benId)):'Yıldız Turu başlat',canli:true,kosul:()=>!ben,ac:()=>iste('basla')});
 addEventListener('keydown',e=>{if(ben&&e.code==='KeyQ'&&!L.klavyeKapali())iste('cik')});
}
function iste(t){
 if(performance.now()<bekle)return;
 bekle=performance.now()+250;
 if(L.host())komut(L.benId,t);else L.yolla({t})
}
function komut(id,t){
 const b=L.oyuncular.get(id);
 if(!b||!U.uye.has(id))return;
 if(t==='basla'&&!kosular.has(id)&&fark(b.pos,bas)<3){
   kosular.set(id,{i:0,an:performance.now(),son:0});duyur(id,'kos');
 }else if(t==='cik'&&kosular.has(id))duyur(id,'iptal')
}
function duyur(id,t){
 const a=kosular.get(id),m={id,t,i:a.i,ms:Math.round(performance.now()-a.an)};
 if(t!=='kos')kosular.delete(id);
 L.yolla(m);al(m)
}
function al(m){
 if(!Number.isInteger(m.i)||m.i<0||m.i>uzunluk||!Number.isFinite(m.ms))return;
 const kendim=m.id===L.benId, an=performance.now();
 if(m.t==='bitti'){
   const iyi=m.ms<(rekor.get(m.id)||Infinity);
   if(iyi)rekor.set(m.id,m.ms);
   const en=Array.from(rekor).sort((a,b)=>a[1]-b[1])[0];
   let ad=U.uye.get(m.id)?.ad||'Misafir';
   L.bildir(ad+'  ★  '+sn(m.ms)+(iyi?'  ·  Yeni rekor!':''),'altin');
   if(kendim){son=an+5500;sonKim='Lider  ·  '+(U.uye.get(en[0])?.ad||'Sen')+'  '+sn(en[1]);baslik.textContent='10 / 10   ·   '+sn(m.ms);L.oyna(m.id,'dans',{tek:true})}
 }
 if(!kendim)return;
 if(m.t==='kos'&&m.i<uzunluk){
   ben={i:m.i,an:an-m.ms};son=0;
   if(m.i>0){L.ucur(L.benId,'⭐');panel.animate([{scale:'1.08'},{scale:1}],{duration:240})}
 }else{
   ben=null;if(m.t==='sure')L.bildir('Süre doldu  ·  '+m.i+' / 10 yıldız','altin')
 }
 document.body.classList.toggle('turda',!!ben);
}
function kare(dt,t){
 const b=L.oyuncular.get(L.benId),an=performance.now();
 if(!b)return;
 if(B.sinema)b.yon=Math.PI+.07;const masa=L.benId+'|'+U.kurucuId();
 if(masa!==oda){
   kosular.clear();rekor.clear();oda=masa;son=0;ben=null;document.body.classList.remove('turda')
 }
 if(L.host())kosular.forEach((a,id)=>{
   const p=L.oyuncular.get(id);
   if(!p||!U.uye.has(id)){kosular.delete(id);return}
   if(an-a.an>=limit){duyur(id,'sure');return}
   if(an-a.son>250&&fark(p.pos,yol[a.i])<=1.35&&p.pos.y<2.5){a.son=an;duyur(id,++a.i===uzunluk?'bitti':'kos')}
 });
 if(ben&&(an-ben.an>limit+1800||B.d.mod||an-once>4000)) {iste('cik');ben=null;document.body.classList.remove('turda')}
 once=an;
 const a=ben?yol[ben.i]:bas;
 kok.visible=!!ben||(!B.sinema&&b.pos.z>4&&Math.abs(b.pos.x)<14);
 if(kok.visible){
   kok.position.set(a[0],0,a[1]);tabela.visible=!ben;
   yildiz.rotation.y=Math.atan2(L.kamera.position.x-a[0],L.kamera.position.z-a[1])+.25*Math.sin(t*2);
   yildiz.rotation.z=.12*Math.sin(t*3);yildiz.position.y=1.31+.14*Math.sin(t*3);
   hale.scale.setScalar(1+.08*Math.sin(t*4));kok.children.at(-1).rotation.y=t
 }
 panel.hidden=!ben&&an>=son;
 if(ben){
   const r=Math.atan2(a[0]-b.pos.x,a[1]-b.pos.z);
   ok.style.transform='rotate('+(L.km.yaw+Math.PI-r)+'rad)';ok.textContent='↑';
   baslik.textContent=ben.i+' / 10  ·  '+Math.max(0,(limit-an+ben.an)/1000).toFixed(1).replace('.',',')+' sn';
   bilgi.textContent=Math.ceil(fark(b.pos,a))+' m   ·   Shift koş   ·   Q bırak';
 }else if(!panel.hidden){ok.style.transform='';ok.textContent='★';bilgi.textContent=sonKim}
}
B.eklenti({ad:'yildizTur',kur,kare,mesaj(id,m){
 if(!m)return;
 if(L.host())komut(id,m.t);
 else if(id===U.kurucuId()&&['kos','sure','bitti','iptal'].includes(m.t))al(m)
}})
})(window.BVLobi,window.THREE,window.BVUygulama);
