/* Ruh Düellosu • seçimler yalnızca süre dolduğunda açıklanır. */
(function(G){
'use strict';
const {THREE:T,PK:P}=G,{ag}=P.yeni,{PI,sin,cos}=Math;
const C=['#ff6b31','#38c8ff','#88ed52'],ad=['Köz','Dalga','Filiz'],keys=['A','S','D'],ikon=['🔥','💧','🌿'],devir=5.6,ac=3.6,N=9;
const sec=g=>Math.abs(g.x)>.3?(g.x<0?0:2):Math.abs(g.z)>.3?1:-1;
const yer=(i,n,r)=>[sin(2*PI*i/n)*r,cos(2*PI*i/n)*r];
function ciz(j){return{b:['Ruhunu seç','Herkes herkese','Gizli güç'][j],y:['A Köz, S Dalga, D Filiz. Köz filizi yakar, dalga közü söndürür, filiz suyu emer.','Yendiğin her rakip +2. Aynı seçim +1. Son ana kadar seçimini değiştirebilirsin.','Bir turda Boşluk ile seçimini kilitle. O tur kazandığın her düello için +1 daha!'][j],
 ciz(c,w,h,t){
  c.save();c.scale(w/320,h/180);c.fillStyle='#241747';c.fillRect(0,0,320,180);c.textAlign='center';
  const top=(x,y,r,i)=>{c.fillStyle=C[i];c.shadowColor=C[i];c.shadowBlur=18;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill();c.shadowBlur=0;c.font=Math.round(r*.95)+'px Segoe UI Emoji';c.fillStyle='#fff';c.fillText(ikon[i],x,y+r*.33)};
  if(j===1){const u=(t%1.6)/1.6,k=u<.6?u/.6:1;top(60+62*k,95,36,0);top(260-62*k,95,36,2);if(u>.6){c.font='900 44px Arial';c.fillStyle='#ffe066';c.fillText('+2',160,48-12*(u-.6));c.strokeStyle='#fff';c.lineWidth=4;for(let i=0;i<8;i++){const a=i*PI/4,r=16+70*(u-.6);c.beginPath();c.moveTo(160+cos(a)*r,95+sin(a)*r);c.lineTo(160+cos(a)*(r+14),95+sin(a)*(r+14));c.stroke()}}c.restore();return}
  if(j===2){const b=1+.06*sin(t*5);c.translate(160,82);c.scale(b,b);c.strokeStyle='#ffd23f';c.lineWidth=11;c.beginPath();c.arc(0,-14,24,PI,0);c.stroke();c.fillStyle='#ffd23f';c.fillRect(-38,-14,76,56);c.font='900 30px Arial';c.fillStyle='#241747';c.fillText('+1',0,25);c.fillStyle='#fff';c.fillRect(-56,56,112,26);c.font='900 14px Arial';c.fillStyle='#241747';c.fillText('BOŞLUK',0,74);c.restore();return}
  for(let i=0;i<3;i++){
   const x=160+sin(PI*2*i/3)*100,y=89-cos(PI*2*i/3)*52+6*sin(t*4+i);
   c.fillStyle=C[i];c.shadowColor=C[i];c.shadowBlur=20;c.beginPath();c.arc(x,y,33,0,PI*2);c.fill();c.shadowBlur=0;
   c.font='32px Segoe UI Emoji';c.fillText(ikon[i],x,y+6);c.font='900 14px Arial';c.fillStyle='#101634';c.fillText(keys[i],x,y+25)
  }c.restore()
 }}}
function ruh(O,j){
 const g=new T.Group();O.sahne.add(g);
 function mesh(geo,c,x,y,z,a=0){
  const b=ag(O,geo,c,{emissive:new T.Color(c).multiplyScalar(.15)});g.add(b);b.position.set(x,y,z);b.rotation.z=a;return b
 }
 const k=(r,...arg)=>mesh(new T.SphereGeometry(r,16,10),...arg);
 k(.88,C[j],0,0,0).scale.y=.92;
 for(const u of [-1,1]){
  k(.165,'#1f163e',u*.3,.09,.811).scale.y=1.32;
  k(.058,'#ffffff',u*.3-.04,.17,.96);
  k(.107,'#ffc0a0',u*.53,-.14,.65).scale.y=.53;
  if(j===2)k(.36,'#49cd58',u*.34,.98,0,-u*.72).scale.set(.65,1.7,.53);
  if(j===0)mesh(new T.ConeGeometry(.41,1.05,7),'#ffba2d',u*.39,.71,0,-u*.27);
  if(j===1)k(.27,'#a7faff',u*.86,.17,0)
 }
 if(j===0)mesh(new T.ConeGeometry(.49,1.62,8),'#ff5a32',0,.96,.05,-.15);
 if(j===1)k(.5,'#43d6ff',.07,.74,0,-.34).scale.y=1.45;
 mesh(new T.TorusGeometry(.16,.035,6,12,PI),'#321b47',0,-.16,.843,PI);
 const ring=mesh(new T.TorusGeometry(1.04,.045,7,30),C[j],0,-.37,0);ring.rotation.x=1.32;
 return g
}
function scene(O,m){
 const a=O.parca('sabit'),y=a.y;
 y.sil(8,.72,'#171739',{p:[0,-.42,0],seg:64});y.sil(7.94,.18,'#4b377a',{p:[0,-.07,0],seg:64});
 for(let i=0;i<48;i++){const [x,z]=yer(i,48,7.7);y.kure(.104,C[i%3],{p:[x,.09,z],isi:.65})}
 for(let i=0;i<O.n;i++){
  const [x,z]=yer(i,O.n,5.65);
  y.sil(1.5,.23,'#241947',{p:[x,.1,z],seg:24});y.sil(1.34,.09,'#7464b9',{p:[x,.22,z],seg:24})
 }
 a.bitir();
 m.voix=Array.from({length:O.n},(_,i)=>{
  const seal=ag(O,new T.OctahedronGeometry(.73),'#ffd876',{emissive:new T.Color(.38,.18,.03)});
  const line=ag(O,new T.TorusGeometry(1.34,.064,6,32),'#ffe687');line.rotation.x=PI/2;
  return {seal,line,forms:[0,1,2].map(j=>ruh(O,j))}
 });
 m.noyau=ag(O,new T.IcosahedronGeometry(1.32,0),'#f6c44c',{wireframe:true,emissive:new T.Color(.63,.42,.15)});
 m.rays=C.map((c,j)=>{const b=ag(O,new T.TorusGeometry(1.46+j*.14,.065,6,36),c);return b})
}
P.oyun({
 id:'ruhun',ad:'Ruh Düellosu',alt:'Köz, Dalga, Filiz • rakibin aklını oku',renk:'#945bff',renk2:'#ff7352',sure:N*devir,ortam:'gece',
 masaOyunu:true,tekAktor:true,kendiIpucu:true,sabitKamera:true,oturur:true,tusAd:['Güç','','',''],tuslar:[['A S D','Ruh seç'],['Boşluk','Güç']],kurallar:[0,1,2].map(ciz),
 kamera:{yon:[0,1.5,1],min:24,max:31,fov:42,h:[0,0,0]},
 kam(O,c){const d=Math.max(25.7,30/c.aspect);c.fov=43;c.updateProjectionMatrix();c.position.set(0,.77*d,.65*d);c.lookAt(0,1,1.75)},
 dogum(O,i,n){const [x,z]=yer(i,n,5.65);return[x,.32,z,0]},
 kur(O){
  this.puan=Array(O.n).fill(0);this.harcanan=Array(O.n).fill(false);this.tur=0;this.yenile(O);
  if(O.sahne)scene(O,this)
 },
 yenile(O){this.dizi=Array(O.n).fill(-1);this.kilit=Array(O.n).fill(false);this.son=null;this.ben=-1;this.guc=false},
 basla(O){
  for(const p of O.oy){
   p.b.setEnabled(false);p.gizli=true;
   if(!O.sahne)continue;
   const c=document.createElement('canvas');c.width=320;c.height=80;
   const ctx=c.getContext('2d'),ben=p.i===O.ben;
   ctx.fillStyle=ben?'#ffe075':'#211743';ctx.beginPath();ctx.roundRect(3,3,314,74,34);ctx.fill();ctx.strokeStyle=ben?'#fff5d4':'#b99af9';ctx.lineWidth=5;ctx.stroke();
   ctx.font='900 44px Segoe UI';ctx.fillStyle=ben?'#231238':'white';ctx.textAlign='center';ctx.fillText(ben?'SEN':p.ad,160,55,280);
   const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;
   const badge=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false}));
   const [x,z]=yer(p.i,O.n,5.65);badge.position.set(x,2.84,z);badge.scale.set(2.36,.59,1);badge.renderOrder=50;O.sahne.add(badge);this.voix[p.i].badge=badge
  }
 },
 kapat(){if(this.voix)for(const {badge} of this.voix){if(badge){badge.material.map.dispose();badge.material.dispose()}}},
 adim(O){
  const p=O.oy[O.ben];if(!p||this.son||this.guc)return;
  const v=sec(p.gir);if(v>=0)this.ben=v;
  if(p.gir.zip&&!this.harcanan[O.ben]&&this.ben>=0)this.guc=true
 },
 bot(O,p){
  const a=p.z,g=p.gir;g.x=g.z=g.zip=0;
  if(a.tur!==this.tur){
   a.tur=this.tur;a.an=.55+O.sans()*2.3;
   const prev=this.oncesi?.[Math.floor(O.sans()*O.n)];
   a.sec=prev>=0&&O.sans()<.42?(prev+1)%3:Math.floor(O.sans()*3);
   a.guc=O.sans()<1/(N-this.tur)
  }
  if(O.t-this.tur*devir>a.an){g.x=a.sec-1;g.z=a.sec===1?1:0;g.zip=a.guc?1:0}
 },
 hakem(O){
  const t=O.t-this.tur*devir;
  if(!this.son){
   O.oy.forEach((p,i)=>{
    if(this.kilit[i])return;
    const s=sec(p.gir);if(s>=0)this.dizi[i]=s;
    if(p.gir.zip&&this.dizi[i]>=0&&!this.harcanan[i])this.kilit[i]=true
   });
   if(t>=ac){
    const e=this.dizi.map((s,i)=>s<0?0:this.dizi.reduce((n,v,k)=>i===k?n:n+(v===s?1:v<0||(s-v+3)%3===1?this.kilit[i]?3:2:0),0));
    O.olay('rd',[this.dizi.slice(),this.kilit.slice(),e],true)
   }
  }
  if(t>=devir){
   if(this.tur===N-1)O.bitti=P.sirala(O.oy.map(p=>p.i),i=>this.puan[i]);
   else O.olay('rn',[this.tur+1],true)
  }
 },
 olay(O,k,d){
  if(k==='rn'){this.tur=d[0];this.yenile(O)}
  if(k!=='rd')return;
  this.oncesi=this.dizi=d[0];this.kilit=d[1];this.son=d[2];
  this.son.forEach((n,i)=>{this.puan[i]+=n;if(d[1][i])this.harcanan[i]=true});
  if(O.sahne){P.ses('vur',.65);O.efekt.sac(0,1,0,30,C,1.5)}
 },
 kare(O){
  const t=O.t,u=Math.max(0,t-this.tur*devir-ac),f=Math.min(1,u/.72),s=sin(PI*f);
  this.noyau.position.y=1.18;this.noyau.rotation.set(t,t*.74,0);this.noyau.scale.setScalar(1-.58*s);
  this.rays.forEach((b,j)=>{b.position.y=1.22;b.rotation.set(1+t*.65,j*2+t*.46,t);b.scale.setScalar(1+s*.7)});
  this.voix.forEach(({seal,line,forms},i)=>{
   const j=this.son?this.dizi[i]:i===O.ben?this.ben:-1;
   const [x,z]=yer(i,O.n,5.65),gagne=this.son&&this.son[i]===Math.max(...this.son);
   const fx=1-.68*s,y=1.47+.14*sin(4*t+i)+s*.74+(gagne?.45*absSin(t*6):0);
   line.position.set(x,.32,z);line.material.color.set(j<0?'#ffc043':C[j]).convertSRGBToLinear();
   seal.visible=j<0;seal.position.set(x,y,z);seal.rotation.set(.25,t*2,.1);
   forms.forEach((b,k)=>{b.visible=k===j;if(!b.visible)return;b.position.set(x*fx,y,z*fx);b.scale.setScalar((gagne?1.21:1)+s*.16);b.rotation.set(-.41,.27*sin(t*2+i)+f*PI*2,sin(t*4+i)*.12+s*.55)})
  })
 },
 hudKur(h,S,el){const b=el('div','pk-ruh','',h);el('strong','',null,b);const d=el('div','',null,b);for(let j=0;j<3;j++){const l=el('b','',keys[j]+'  '+ikon[j]+' '+ad[j],d);l.style.setProperty('--tip',C[j])}el('small','',null,b)},
 hudKare(O,dt,h){
  const m=O.mod,i=O.ben,d=h.querySelector('.pk-ruh'),u=O.t-m.tur*devir;
  d.firstChild.textContent=(m.tur+1)+' / '+N+'   •   '+(m.son?'+'+m.son[i]+' puan  ·  '+(ad[m.dizi[i]]||'Pas'):Math.max(0,ac-u).toFixed(1)+' sn  ·  Ruhunu seç');
  [...d.children[1].children].forEach((b,j)=>b.classList.toggle('aktif',j===(m.son?m.dizi[i]:m.ben)));
  d.lastChild.textContent=m.guc?'Güç kilitlendi!':m.ben>=0?ad[m.ben]+'  ›  '+ad[(m.ben+2)%3]+(m.harcanan[i]?'':'   •   Boşluk ile güçlendir'):'Köz › Filiz  •  Filiz › Dalga  •  Dalga › Köz'
 },
 deger(O,p,son){return this.puan[p.i]+(son?' puan':'')}
});
function absSin(t){return Math.abs(sin(t))}
})(typeof window==='undefined'?globalThis:window);
