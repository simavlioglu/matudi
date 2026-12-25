/* Uygulama salonunun ışığı ve oyun önizlemeleri. */
(function(){
'use strict';
const T=THREE, azalt=matchMedia('(prefers-reduced-motion:reduce)');
const ikon={
 hazir:'M4 12l5 5L20 6',
 hareket:'M11 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M3 6l5 5 6-1 7-5M12 11l-2 4-5 6m5-6 7 1 2 5',
 ses:'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4',
 tepki:'M4 17c-1-1-2-3-2-6a10 8 0 1 1 10 8H9l-5 3zM7 11h.1m4.9 0h.1m4.9 0h.1',
 mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6',
 kam:'M5 5h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M16 10l6-3v10l-6-3',
 ayar:'M3 5h3m4 0h11M3 12h11m4 0h3M3 19h3m4 0h11M6 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M14 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0'
};
for(const [ad,d] of Object.entries(ikon))document.querySelector('#'+ad+'Dg i').innerHTML='<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';

const kaynak={'parti.html':'zemin','parti.html?oyun=parkur':'parkur','saklan.html':'saklan','kacis.html':'kacis','kadro.html':'kadro','okey3d.html':'okey'};
const url=(k,i)=>'lobi/onizleme/'+k+i+'.jpg';
const ekranlar=[];
window.BVSunum={
 kart(b,o){
   const k=kaynak[o.href];
   if(k){
     b.classList.add('resimli');
     const im=new Image();im.src=url(k,0);im.alt='';im.draggable=false;
     b.prepend(im);
     if(!azalt.matches)b.onmouseenter=()=>{im.src=url(k,1);};
     b.onmouseleave=()=>{im.src=url(k,0)};
   }
 },
 kapi(c,o){
   const k=kaynak[o.href];if(!k)return false;
   const resimler=[0,1,2].map(i=>{const im=new Image();im.src=url(k,i);return im});
   ekranlar.push({c,resimler,son:-1});
   return true
 }
};
let L,sonAdim=-10,sonKare=-1,go,gm;
const once=new WeakMap();
function kur(l){
 L=l;
 const c=document.createElement('canvas');c.width=c.height=128;
 const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'white');g.addColorStop(.46,'rgba(255,255,255,.47)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
 const doku=new T.CanvasTexture(c);
 go=new T.PlaneGeometry(1,1);go.rotateX(-Math.PI/2);
 gm=new T.MeshBasicMaterial({map:doku,color:0x100a12,transparent:true,depthWrite:false,opacity:.59});
 function ay(lat,lon,y,w,h,renk,op){
   const m=new T.Mesh(go,new T.MeshBasicMaterial({map:doku,color:renk,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:op}));
   m.position.set(lat,y,lon);m.scale.set(w,1,h);L.sahne.add(m);
 }
 ay(0,0,.056,7.6,7.6,0xff9c47,.17);
 ay(7,0,.048,5.5,12,0x7ab8ff,.16);
 if(L.kalite!=='dusuk')for(const [a,b,c,d,e,f] of [[0,2.7,0,0xffc07b,.82,5],[8,2,-.3,0x98caff,.78,6]]){
  const isik=new T.PointLight(d,e,f,1.5);isik.position.set(a,b,c);L.sahne.add(isik)
 }
}
function goster(t){
 const kare=Math.floor(t*2.4);if(kare===sonKare)return;sonKare=kare;
 for(const a of ekranlar){
   if(!a.tex)L.sahne.traverse(n=>{const d=n.material?.uniforms?.im?.value;if(d?.image===a.c)a.tex=d});
   const i=azalt.matches||L.kalite==='dusuk'?0:[0,1,2,1][kare%4],im=a.resimler[i];
   if(!a.tex||i===a.son||!im.naturalWidth)continue;
   const x=a.c.getContext('2d');x.clearRect(0,0,256,256);x.save();
   x.beginPath();x.roundRect(4,4,248,248,[120,120,29,29]);x.clip();
   x.drawImage(im,120,0,400,400,4,4,248,248);x.strokeStyle='#fff2c1';x.lineWidth=9;x.stroke();x.restore();
   a.tex.needsUpdate=true;a.son=i;
 }
}
function kare(dt,t){
 goster(t);
 for(const p of L.oyuncular.values()){
   let r=once.get(p);
   if(!r){
     const s=new T.Mesh(go,gm);s.scale.set(1.48,1,1.18);p.kok.add(s);
     r={s,yon:p.yon,ot:p.oturdu,pos:p.pos.clone(),f:new T.Vector3()};once.set(p,r);
   }
   r.s.position.y=.022;r.s.visible=p.oturdu==null&&Math.abs(p.hiz.y)<.3;
   const d=p.yon-r.yon;r.yon+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*17));
   p.ic.rotation.y=azalt.matches||p.takla?0:r.yon-p.yon;
   if(r.ot!==p.oturdu){r.ot=p.oturdu;r.f.subVectors(r.pos,p.pos);if(r.f.length()>1.8)r.f.setScalar(0)}
   if(!azalt.matches&&!p.takla&&r.f.lengthSq()>.0001){
     r.f.multiplyScalar(Math.exp(-dt*11));
     const c=Math.cos(p.yon),s=Math.sin(p.yon);
     p.ic.position.set(c*r.f.x-s*r.f.z,r.f.y,s*r.f.x+c*r.f.z)
   }
   r.pos.copy(p.pos);
   if(p.id===L.benId&&Math.hypot(p.hiz.x,p.hiz.z)>.35)sonAdim=t;
 }
 document.getElementById('yurut').classList.toggle('sessiz',t-sonAdim<5||document.getElementById('ipucu').classList.contains('ac'));
}
BVLobi.eklenti({ad:'sunum',kur,kare});
})();
