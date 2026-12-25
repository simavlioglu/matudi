/* Ortak salon makinesi. Mantık 60 Hz kurucuda, çizim her cihazda yerel.
   Konumlar kısa diziler halinde gönderilir. Atlanan paket sonrakiyle düzelir. */
(function(G){
'use strict';
const PK=G.PK;
function yol(c,renk,...p){
 c.beginPath();c.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 c.closePath();c.fillStyle=renk;c.fill()
}
function daire(c,x,y,r,k){c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function isik(c,x,y,r,k){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');daire(c,x,y,r,g)
}
function yazi(c,y,x,z,r=18,k='#fff'){
 c.font='900 '+r+'px "Trebuchet MS",Arial,sans-serif';c.textAlign='center';c.fillStyle=k;
 c.lineWidth=4;c.lineJoin='round';c.strokeStyle='#0b0e23';c.strokeText(y,x,z);c.fillText(y,x,z)
}
function katman(w,h,fn){
 const e=document.createElement('canvas');e.width=w;e.height=h;fn(e.getContext('2d'));return e
}
function kart(b,y,fn){
 return {b,y,ciz(c,w,h,t){c.save();c.scale(w/320,h/180);c.fillStyle='#13162f';c.fillRect(0,0,320,180);fn(c,t);c.restore()}}
}
const kis=(x,a,b)=>Math.max(a,Math.min(x,b));
function oyun(tanim){
 PK.oyun(Object.assign({
  arcade:true,tekAktor:true,oturur:true,ortam:'gece',surgit:true,kamera:{yon:[0,1,1],min:16,max:26,fov:45,h:[0,0,0]},
  dogum:(O,i)=>[i*2-7,0,0,0],
  kur(O){
   this.puan=Array(O.n).fill(0);this.son=-1;this.sira=0;this.iz=new Map();
   this.hazirla(O)
  },
  basla(O){for(const p of O.oy){p.gizli=true;p.b.setEnabled(false)}},
  hakem(O,dt){
   this.oynat(O,dt);
   if(O.t>=this.sure||this.tamam)O.bitti=PK.sirala(O.oy.map(p=>p.i),i=>this.puan[i]);
   if(!O.sahne||(!O.bitti&&O.t-this.son<.049))return;
   this.son=O.t;O.olay('makine',[++this.sira,this.puan.slice(),this.paket(O)])
  },
  olay(O,k,d){
   if(O.host||k!=='makine'||d[0]<=this.sira)return;
   this.sira=d[0];this.puan=d[1];this.al(O,d[2])
  },
  deger:PK.yeni.degerPuan,
  hudKur(hud,S,el){
   hud.classList.add('makine');const v=el('canvas','pk-arcade','',hud);
   v.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  },
  hudKare(O,dt,hud){
   const m=O.mod,v=m.tuval||(m.tuval=hud.querySelector('.pk-arcade')),k=Math.min(devicePixelRatio||1,1.6);
   const W=Math.round(innerWidth*k),H=Math.round(innerHeight*k);
   if(v.width!==W||v.height!==H){v.width=W;v.height=H}
   const c=v.getContext('2d'),s=Math.min(W/1340,H/770);
   c.setTransform(1,0,0,1,0,0);c.fillStyle='#0a1022';c.fillRect(0,0,W,H);
   c.setTransform(s,0,0,s,W*.575-500*s,H*.5-320*s);
   m.ciz(O,c,dt);
   yazi(c,PK.dkSn(m.sure-O.t),962,14,23,m.sure-O.t<10?'#ff947c':'#fff')
  },
  konum(O,id,x,y,dt){
   const a=this.iz.get(id)||[x,y],f=O.host||Math.hypot(x-a[0],y-a[1])>120?1:1-Math.exp(-dt*26);
   a[0]+=(x-a[0])*f;a[1]+=(y-a[1])*f;this.iz.set(id,a);return a
  },
  forma(O,i){return PK.RENK[O.kadro?.[i]?.renk??i]}
 },tanim))
}
/* Üç boyutlu atari oyunları fizik yerine kendi araç dinamiğini çalıştırır. */
const T=G.THREE;
function model(O){
 const root=new T.Group();O.sahne.add(root);
 function par(g,geo,c,x,y,z,parlak=0){
  const b=PK.yeni.ag(O,geo,c,parlak?{emissive:new T.Color(c).multiplyScalar(parlak)}:{});if(g)g.add(b);b.position.set(x,y,z);return b
 }
 const box=(g,c,x,y,z,w,h,d,e)=>par(g,new T.BoxGeometry(w,h,d),c,x,y,z,e);
 const ball=(g,c,x,y,z,w,h,d,e)=>{const b=par(g,new T.SphereGeometry(1,14,10),c,x,y,z,e);b.scale.set(w,h,d);return b};
 const ring=(g,c,x,y,z,r,e=.3)=>par(g,new T.TorusGeometry(r,r*.07,7,32),c,x,y,z,e);
 return{root,box,ball,ring,par}
}
function etiket(O,g,i,h){
 const c=document.createElement('canvas');c.width=320;c.height=80;
 const ctx=c.getContext('2d'),ben=i===O.ben;
 ctx.fillStyle=ben?'#ffe680':'#1c193eee';ctx.beginPath();ctx.roundRect(5,4,310,72,33);ctx.fill();ctx.lineWidth=6;ctx.strokeStyle=ben?'#ffffff':O.mod.forma(O,i);ctx.stroke();
 ctx.font='900 42px Segoe UI';ctx.fillStyle=ben?'#211438':'#ffffff';ctx.textAlign='center';ctx.fillText(ben?'SEN':O.oy[i].ad,160,56,278);
 const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;
 const a=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));a.position.y=h;a.scale.set(2.05,.51,1);g.add(a);return a
}
const ucBoyut={arcade:false,masaOyunu:true,sabitKamera:true,kendiIpucu:true,surgit:false,
 basla(O){for(const p of O.oy){p.gizli=true;p.b.setEnabled(false)}if(O.sahne)this.cizimKur(O,this)},
 hudKur(h,S,el){const b=el('div','pk-yaris','',h);el('b','',null,b);el('span','',null,b);el('i','',null,b)},
 hudKare(O,dt,h){const [bas,alt,oran,r]=O.mod.bilgi(O,O.ben),b=h.querySelector('.pk-yaris');if(b.firstChild.textContent!==bas)b.firstChild.textContent=bas;if(b.children[1].textContent!==alt)b.children[1].textContent=alt;b.style.setProperty('--hat',r);b.lastChild.style.transform='scaleX('+kis(oran,0,1)+')'}
};
PK.arcade={model,etiket,ucBoyut,oyun,kis,kart,katman,yol,daire,isik,yazi}
})(typeof window==='undefined'?globalThis:window);
