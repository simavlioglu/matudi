/* Lunapark vinçleri • pozisyonlar ve isabetler kurucudan gelir. */
(function(G){
'use strict';
const {PK,THREE:T}=G,{ag,kart,dogum,TUS}=PK.yeni,{PI,sin,cos,abs,hypot}=Math;
const lim=PK.kis, bir=x=>lim(x,0,1),nar='#ff485e',buz='#39edfc',bal='#ffcd36',mor='#9161ff',nane='#55ffab',ak='#fff6df',koyu='#24213f',renk=[nar,buz];
function parca(O,g,geo,c,x,y,z,isi=0){
 const b=ag(O,geo,c,isi?{emissive:new T.Color(c).multiplyScalar(isi)}:{});g.add(b);b.position.set(x,y,z);return b
}
function vinc(O,c){
 const g=new T.Group();O.sahne.add(g);
 const sil=(a,b,h,d,y,l)=>parca(O,g,new T.CylinderGeometry(a,b,h,24),d,0,y,0,l);
 sil(.6,.83,.61,c,.4);sil(.83,.85,.14,bal,.12,.48);sil(.47,.59,.19,koyu,.77);sil(.31,.31,.17,ak,.94,.25);
 sil(.055,.055,18,koyu,10);sil(.09,.09,1,bal,1.47);
 for(let i=-1;i<=1;i++)parca(O,g,new T.SphereGeometry(.108,10,8),ak,i*.34,.46,i?.6:.7,.45);
 const bras=[];
 for(let i=0;i<3;i++){
  const pivot=new T.Group(),b=new T.Group();g.add(pivot);pivot.rotation.y=i*2*PI/3+.23;pivot.add(b);b.position.x=.53;
  const pts=[[0,0],[.43,-.4],[.49,-.98],[.29,-1.45],[-.02,-1.63]].map(([x,y])=>new T.Vector3(x,y,0));
  parca(O,b,new T.TubeGeometry(new T.CatmullRomCurve3(pts),14,.107,8,false),'#e2f2ff',0,0,0);
  parca(O,b,new T.SphereGeometry(.165,12,8),c,-.02,-1.63,0);
  const joint=parca(O,b,new T.CylinderGeometry(.21,.21,.32,12),koyu,0,0,0);joint.rotation.x=PI/2;
  bras.push(b)
 }
 return (x,y,z,a)=>{g.position.set(x,y,z);for(const b of bras)b.rotation.z=.59-.8*a}
}
function halka(O,c,r,w=.065){
 const b=ag(O,new T.TorusGeometry(r,w,7,48),c,{emissive:new T.Color(c).multiplyScalar(.37)});
 b.rotation.x=PI/2;b.castShadow=false;return b
}
function tabla(a,x,z,w,d,c,zemin){
 a._c(G.RAPIER.ColliderDesc.cuboid(w/2,.5,d/2),{p:[x,-.5,z]});
 const y=a.y;if(!y)return;
 y.kutu([w+.14,1.06,d+.14],koyu,{p:[x,-.72,z],r:.24});
 y.kutu([w,.28,d],zemin,{p:[x,-.14,z],r:.12});
 for(const k of [-1,1]){
  y.kutu([.13,.1,d-.2],c,{p:[x+k*(w/2-.12),-.02,z],isi:.55});
  y.kutu([w-.2,.1,.13],c,{p:[x,-.02,z+k*(d/2-.12)],isi:.55});
  for(let j=0;j<Math.floor(w);j++)y.sil(.081,.04,ak,{p:[x+(j+.5)*w/Math.floor(w)-w/2,.02,z+k*(d/2-.31)],seg:8,isi:.7})
 }
}
function ciz(tur){
 return (c,w,h,t,u,Q)=>{
  const x=w*.68,y=h*.44,b=x+sin(t*3)*18;
  Q.k(c,x-52,y-42,104,85,12,koyu);
  for(let i=-2;i<3;i++)Q.k(c,x+i*18-8,y+15,16,19,4,i%2?mor:'#6759b4');
  Q.k(c,b-2,y-41,4,20,1,ak);Q.k(c,b-14,y-26,28,15,5,nar);Q.k(c,b-16,y-15,32,4,2,bal);
  c.save();c.strokeStyle=ak;c.lineWidth=3;c.beginPath();c.arc(b,y-5,16,-.9,1);c.moveTo(b-9,y-18);c.arc(b,y-5,16,PI+.9,PI-1,true);c.stroke();c.restore();
  Q.y(c,tur?x+32*cos(t*3):b,tur?y+17:y+3,10,buz);
  if(tur&&u>.6)Q.vurus(c,b,y+20,16)
 }
}
function hudKur(h,S,el){
 const d=el('div','pk-vinc','',h);
 d.style.cssText='position:absolute;bottom:4%;left:50%;transform:translateX(-50%);border:2px solid var(--fosfor);box-shadow:0 5px 0 #100e27,0 0 20px #22094866;border-radius:18px;background:#18142df2;color:#fff8ed;font-weight:900;font-size:clamp(14px,2.45vh,22px);text-align:center;max-width:92%;width:max-content;padding:8px 19px;line-height:1.3';
 el('div','','',d).style.cssText='color:var(--fosfor);font-size:.79em;letter-spacing:.05em';el('div','','',d)
}
function bilgi(h,c,a,b){
 const d=h.querySelector('.pk-vinc');d.style.setProperty('--fosfor',c);
 if(d.firstChild.textContent!==a)d.firstChild.textContent=a;
 if(d.lastChild.textContent!==b)d.lastChild.textContent=b
}
function tut(O,p,x,y,z){
 if(p.durum!==PK.D.BEKLE)O.durumYap(p,PK.D.BEKLE);
 p.b.setTranslation({x,y,z},true);p.p.set(x,y,z)
}
function sac(O,p,c,n){
 if(!O.sahne||!p)return;
 O.efekt.sac(p.p.x,p.p.y,p.p.z,18,[c,ak,bal],1.4);
 if(n)PK.UI.art(p.i,'+'+n,c);PK.ses(n?'basla':'vur',.47)
}
const merkez=k=>k?4.25:-4.25, TUR=17, say=8, BITIS=-33.6;
/* parkur: [x kayması, z merkezi, en, boy] — altı lav. İlk iki tabla vinç ve iniş alanı. */
const YOL=[[0,.7,7.8,4.3],[-1.2,-3.5,2.4,1.8],[1,-6.6,2.4,1.8],[-.8,-9.6,2.4,1.8],[0,-14.1,5,4.2],[0,-19.8,1.35,4.4],[0,-25.6,5.4,4.4],[1.3,-30.2,2,1.7],[0,-35,7.8,4.6]];
const GULLE=[-14.1,-19.8], KOL=-25.6, KONTROL=[[0,.65,0],[0,-12.6,4],[0,-24,6]];
/* bot yolu: her boşlukta kalkış ve iniş noktası */
const IZ=[];
for(let i=0;i<YOL.length-1;i++){
 const [ax,az,aw,ad]=YOL[i],[bx,bz,bw,bd]=YOL[i+1],ic=(x,c,w)=>Math.max(c-w/2+.35,Math.min(c+w/2-.35,x));
 IZ.push({x:ic(bx,ax,aw),z:az-ad/2+.32,zip:true,p:i},{x:ic(ax,bx,bw),z:bz+bd/2-.55,p:i+1})
}
const kolAci=(v,k,t)=>(t<v.stop?v.stop-1.22:t)*1.9*(k?-1:1);
function pad(k,n){return merkez(k)+[1.85,-1.8,.4,2.1,-.95,1.3,-2,0][n%8]}
function top(k,t){return merkez(k)+2.7*sin(t*2.35)}
function rol(O,k,n){
 const a=O.oy.filter(p=>p.takim===k);
 return {kos:a[n%a.length],at:a[(n+1)%a.length],a}
}
PK.oyun({
 id:'firlat',ad:'Fırlat Beni!',alt:'Vinçle fırlat, lavın üstündeki parkuru geç',renk:nar,renk2:'#2179de',takim:true,sure:TUR*say,ortam:'gece',tuslar:[['A / D','Nişan'],['Boşluk','Fırlat / Zıpla'],['E','Kalkan']],
 kamera:{yon:[0,1.6,1],min:25,max:32,fov:44,h:[0,1,0]},kz:0,sonK:0,
 kendiIpucu:true,sabitKamera:true,kam(O,c){
  const d=Math.max(26.9,31/c.aspect),n=Math.max(0,this.tur),k=O.ben%2,v=this.yol[k],p=rol(O,k,n).kos,h=v&&v.lance&&p?lim(p.R.z,-29,0):0;
  const simdi=performance.now(),dt=Math.min(.1,(simdi-this.sonK)/1000);this.sonK=simdi;this.kz+=(h-this.kz)*(1-Math.exp(-dt*4));
  c.fov=44;c.updateProjectionMatrix();c.position.set(0,d*.84,d*.55+this.kz);c.lookAt(0,1.1,this.kz+.65)},
 kurallar:[
  kart('Vinç sende','A / D ile altın halkayı hedefle. Boşluk ile fırlat! Tam iniş +2.',ciz(0),'zipla'),
  kart('Sıra sende','Aşağısı lav. Shift ile koş, taştan taşa zıpla, gülleden ve dönen koldan kaç. Kontrol noktası +1, finiş +4, önce varana +2.',ciz(1),'zipla'),
  kart('Destek ver','E ile gülleleri ve kolu kısa süre durdur. Tek kişilik takım iki rolü de oynar. Her atışta roller değişir.',ciz(0),'it')],
 dogum(O,i,n){return [merkez(i%2)+(Math.floor(i/2)-(Math.ceil((n-i%2)/2)-1)*.5)*1.55,0,6.65,PI]},
 kur(O){
  O.itYok=O.tutYok=true;this.skor=[0,0];this.tur=-1;this.kz=0;this.yol=[{},{}];this.g=[];
  const a=O.parca('sabit');
  for(const k of [0,1]){
   const x=merkez(k),c=renk[k],z=k?'#30518a':'#843c61';
   tabla(a,x,6.45,7.8,2.85,c,z);for(const [dx,zz,w,d] of YOL)tabla(a,x+dx,zz,w,d,c,z);
   if(!a.y)continue;
   const y=a.y;
   for(let i=-4;i<=4;i++)for(let j=0;j<2;j++)y.kutu([.79,.036,.51],(i+j)%2?ak:koyu,{p:[x+i*.8,.021,-35.2-j*.51]});
   for(let j of [-1,1]){
    y.sil(.15,2.5,bal,{p:[x+j*3.6,1.25,-35.9]});y.kure(.27,ak,{p:[x+j*3.6,2.57,-35.9],isi:.5});
    y.kutu([.9,.62,.12],c,{p:[x+j*3.98,2,-35.9]})
   }
   for(const [dx,zz] of KONTROL.slice(1))y.kutu([4.4,.04,.3],nane,{p:[x+dx,.03,zz],isi:.8});
   y.kutu([8.4,.3,46],'#ff5a1e',{p:[x,-3.1,-15],isi:.9});
   for(let i=0;i<22;i++){
    parca(O,O.sahne,new T.ConeGeometry(.42,1.5,7),koyu,x+((i*37)%13-6)*.55,-2.3,4-i*1.85);
    parca(O,O.sahne,new T.SphereGeometry(.3+(i%3)*.14,8,6),bal,x+((i*53)%11-5)*.66,-2.95,3-i*1.8,.8)
   }
   const toplar=GULLE.map(()=>{const ball=new T.Group();O.sahne.add(ball);parca(O,ball,new T.SphereGeometry(.81,24,16),bal,0,0,0);
    for(const j of [-1,1])parca(O,ball,new T.TorusGeometry(.75,.105,8,24),nar,0,0,j*.27);return ball});
   const kol=new T.Group();O.sahne.add(kol);kol.position.set(x,.55,KOL);
   const cubuk=parca(O,kol,new T.CylinderGeometry(.17,.17,5,10),nar,0,0,0,.3);cubuk.rotation.z=PI/2;
   parca(O,kol,new T.CylinderGeometry(.3,.4,.9,12),koyu,0,-.1,0);
   for(const j of [-1,1])parca(O,kol,new T.SphereGeometry(.34,12,8),bal,j*2.5,0,0,.3);
   this.g.push({arm:vinc(O,c),toplar,kol,cible:halka(O,bal,1.1,.13),vise:halka(O,ak,.62),centre:halka(O,bal,.4),aura:halka(O,nane,1)})
  }
  a.bitir()
 },
 debut(O,n){
  O.olay('vt',[n],true);
  for(const k of [0,1]){
   const {a,kos}=rol(O,k,n);
   a.forEach(p=>{O.isinla(p,...p.dogum);O.durumYap(p,PK.D.BEKLE)});
   O.isinla(kos,merkez(k),0,5.14,PI);O.durumYap(kos,PK.D.BEKLE)
  }
 },
 hakem(O,dt){
  if(O.t>=this.sure){O.bitti=PK.sirala(O.oy.map(p=>p.i),i=>this.skor[i%2]);return}
  const n=Math.floor(O.t/TUR);if(n!==this.tur)this.debut(O,n);
  const t=O.t-n*TUR;
  for(const k of [0,1]){
   const {kos:p,at:q,a}=rol(O,k,n),v=this.yol[k],x=merkez(k),cible=pad(k,n);
   if(v.fin)continue;
   if(!v.lance){
    const dx=q.bot?lim((cible-v.x+sin(n*11+k*2.72)*1.7*(1.3-q.z.bec))*3,-1,1):q.gir.x;
    v.x=lim(v.x+dx*dt*6.4,x-3.1,x+3.1);
    tut(O,p,v.x,.98+bir(t*1.8)*1.46,5.14);
    if(t>=2.65||t>.49&&(q.bot?t>1.23+.53*abs(sin(n+k)):q.gir.zip))O.olay('vl',[k,O.t,v.x],true);
    continue
   }
   const u=O.t-v.lance;
   if(!v.pose){
    const dx=p.bot?lim((cible-v.x)*1.2,-1,1):p.gir.x;
    v.x=lim(v.x+dx*dt*2.55,x-3.15,x+3.15);
    const f=bir(u/1.03);tut(O,p,v.x,2.44-1.42*f+2.25*sin(PI*f),5.14-4.44*f);
    if(f>=1){
     O.isinla(p,v.x,.07,.7,PI);
     if(abs(v.x-cible)<=1.1)q.vincPuan=(q.vincPuan||0)+2; O.olay('vp',[k,abs(v.x-cible)<=1.1?2:0,p.i],true)
    }
    continue
   }
   if(!v.stop&&a.some(r=>r.bot?(p.p.z< -12&&GULLE.some(g=>abs(p.p.z-g)<2.4&&abs(top(k,O.t)-p.p.x)<1.9)&&O.sans()<dt*2.2):r.gir.it))O.olay('vs',[k,O.t+1.22],true);
   if(p.p.y< -1.2||abs(p.p.x-x)>4.3){
    const [cx,cz,iz]=KONTROL[v.cp];v.wp=iz*2;O.olay('vr',[p.i]);O.isinla(p,x+cx,.15,cz,PI);continue
   }
   for(let c=v.cp+1;c<KONTROL.length;c++)if(p.p.z<KONTROL[c][1]&&p.p.y>.2){v.cp=c;O.olay('vc',[k,p.i],true)}
   if(p.p.z<BITIS&&p.p.y>.38){
    p.vincPuan=(p.vincPuan||0)+(this.yol[1-k].fin?1:2); O.olay('vf',[k,this.yol[1-k].fin?(this.yol[1-k].fin===O.t?6:4):6,p.i,O.t],true);O.durumYap(p,PK.D.BEKLE);continue
   }
   if(O.t<=(v.hit||0)||O.t<v.stop)continue;
   let carp=GULLE.some(g=>hypot(p.p.z-g,p.p.x-top(k,O.t))<1.18&&p.p.y<1.96),yx=0,yz=5.9;
   if(!carp&&p.p.y<1.2){
    const an=kolAci(v,k,O.t),ux=cos(an),uz=-sin(an),rx=p.p.x-x,rz=p.p.z-KOL,s2=lim(rx*ux+rz*uz,-2.6,2.6);
    if(hypot(rx-ux*s2,rz-uz*s2)<.5){carp=true;const l=hypot(rx,rz)||1;yx=rx/l*5.5;yz=rz/l*5.5}
   }
   if(carp){v.hit=O.t+1.1;O.darbe(p,yx,4.1,yz,1,.37);O.olay('vh',[p.i])}
  }
 },
 olay(O,e,d){
  if(e==='vt'){this.tur=d[0];this.yol=[0,1].map(k=>({x:merkez(k),stop:0,cp:0,wp:0}));return}
  if(e==='vr'){sac(O,O.oy[d[0]],bal);if(O.sahne)PK.UI.art(d[0],'LAV!',nar);return}
  if(e==='vh'){sac(O,O.oy[d[0]],nar);return}
  if(e==='vc'){this.skor[d[0]]+=1;sac(O,O.oy[d[1]],nane,1);return}
  const v=this.yol[d[0]];
  if(e==='vl'){v.lance=d[1];v.x=d[2];if(O.sahne)PK.ses('vur',.6)}
  if(e==='vs')v.stop=d[1];
  if(e==='vp'||e==='vf'){
   if(e==='vp')v.pose=true;else v.fin=d[3];
   this.skor[d[0]]+=d[1];if(d[1])sac(O,O.oy[d[2]],e==='vf'?nane:bal,d[1])
  }
 },
 bot(O,p,dt){
  const k=p.takim,v=this.yol[k],x=merkez(k);if(!v||!v.pose||v.fin)return;
  let h=IZ[v.wp];
  if(!h){PK.B.git(p,x,-37,.95,O);return}
  const hx=x+h.x,don=()=>{p.gir.x=p.gir.z=0};
  if(GULLE.some(g=>p.p.z-g>1.25&&p.p.z-g<2.2&&O.t>v.stop&&abs(top(k,O.t+.3)-x)<1.5)){don();return}
  PK.B.git(p,hx,h.z-(h.zip?.3:0),.95,O);
  const an=kolAci(v,k,O.t+.16),rx=p.p.x-x,rz=p.p.z-KOL,ux=cos(an),uz=-sin(an),s2=lim(rx*ux+rz*uz,-2.6,2.6);
  if(O.t>v.stop&&p.yerde&&hypot(rx-ux*s2,rz-uz*s2)<.75&&O.sans()<dt*(8+p.z.bec*25))PK.B.zip(p);
  if(h.zip){if(p.p.z<=h.z&&p.yerde){PK.B.zip(p);v.wp++}}
  else if(p.yerde&&hypot(p.p.x-hx,p.p.z-h.z)<.8)v.wp++
 },
 kare(O){
  this.g.forEach(({arm,toplar,kol,cible,vise,centre,aura},k)=>{
   const n=Math.max(0,this.tur),v=this.yol[k],p=rol(O,k,n).kos,pr=p.R,dx=pad(k,n);
   const u=v.lance?bir((O.t-v.lance)*2):0;
   arm(v.lance?v.x:pr.x,v.lance?3.5+u*1.5:pr.y+1.1,5.14,1-u);
   vise.visible=!v.pose;vise.position.set(pr.x,.12,.7);
   cible.position.set(dx,.08,.7);centre.position.set(dx,.07,.7);
   centre.scale.setScalar(.8+.23*sin(O.t*6));
   const gel=O.t<v.stop;
   toplar.forEach((ball,i)=>{ball.position.set(top(k,O.t),gel?-.86:.81,GULLE[i]);ball.rotation.z=-ball.position.x;ball.visible=!gel});
   kol.rotation.y=kolAci(v,k,O.t);
   aura.visible=gel;aura.position.set(merkez(k),.11,KOL)
  })
 },
 hudKur,hudKare(O,dt,h){
  const m=O.mod,k=O.ben%2,n=Math.max(0,m.tur),{kos:p,at:q}=rol(O,k,n),v=m.yol[k],ben=p.i===O.ben,op=q.i===O.ben;
  const a=v.fin?'Finiş! Roller değişiyor':!v.lance?(op?'A / D ile nişan al  ·  Boşluk ile fırlat':ben?q.ad+' seni fırlatacak':'Vinçte '+q.ad+'  ·  Koşucu '+p.ad):!v.pose&&ben?'A / D ile altına süzül':O.t<v.stop?'Yol açık!  ·  Shift ile koş':ben?'Shift ile koş  ·  Boşluk ile atla'+(!v.stop?'  ·  E kalkan':''):v.stop?'Koşucu  ·  '+p.ad:'E ile tuzakları durdur  ·  '+p.ad+' koşuyor';
  bilgi(h,renk[k],(k?'MAVİ':'KIRMIZI')+'   '+m.skor[0]+' − '+m.skor[1]+'   •   ATIŞ '+(n+1)+' / '+say+'   •   '+Math.ceil(Math.max(0,(n+1)*TUR-O.t))+' sn',a)
 },
 takimDeger(O,k){return this.skor[k]},deger(O,p,son){return son?this.skor[0]+' − '+this.skor[1]:''}
});

// Renk kodu: kırmızı pençe, mor piston, sarı gülle, turkuaz ağırlık.
function tehlike(O,j){
 const g=new T.Group();O.sahne.add(g);
 const c=[mor,bal,buz][j],r=[1.42,1,1.48][j],iz=halka(O,c,r,.088);
 if(j===0){
  parca(O,g,new T.CylinderGeometry(1.35,1.35,.65,12),mor,0,-.23,0);
  for(let i=-1;i<2;i++)for(let l=-1;l<2;l++)parca(O,g,new T.ConeGeometry(.27,.9,8),ak,i*.65,.52,l*.65)
 }else if(j===1){
  parca(O,g,new T.SphereGeometry(.86,20,14),bal,0,0,0);
  for(let i of [-1,1])parca(O,g,new T.TorusGeometry(.76,.12,8,24),nar,0,0,i*.36)
 }else{
  parca(O,g,new T.BoxGeometry(2,1.9,2),buz,0,0,0);
  for(let i of [-1,1])parca(O,g,new T.BoxGeometry(2.07,.22,2.07),koyu,0,i*.67,0);
  for(const a of [-1,1])parca(O,g,new T.BoxGeometry(.2,.24,2.05),koyu,a*.33,0,0);
  parca(O,g,new T.TorusGeometry(.31,.105,8,16),bal,0,1,0)
 }
 const iz2=j===1?ag(O,new T.BoxGeometry(14,.035,1.84),bal,{transparent:true,opacity:.28}):halka(O,c,r,.04);
 iz2.castShadow=false;return {g,iz,iz2}
}
function canli(O){return O.oy.filter(p=>p.canli)}
function gx(v,t){return v.yon*(8-16*bir((t-v.t)/v.d))}
function yasam(O,p){return Math.floor(Math.min(p.elT||O.t,O.mod.sure))}
PK.oyun({
 id:'pence',ad:'Pençeden Kaç',alt:'Üç can, dev bir pençe, kaçacak tek arena',renk:'#ab6cff',renk2:'#ff477e',sure:55,ortam:'gece',tuslar:[['WASD','Kaç'],['Boşluk','Zıpla / Kurtul']],kendiIpucu:true,
 kamera:{yon:[0,1.6,1],min:23,max:30,fov:44,h:[0,.5,0]},
 kurallar:[
  kart('Hedef sensin','Sarı halka peşinde. Kırmızıya dönünce koşarak içinden çık!',ciz(1)),
  kart('Sıkıştın mı?','Hızla 3 kez Boşluk tuşuna basarak sıyrıl. Başaramazsan bir can gider.',ciz(0),'zipla'),
  kart('Son kalan','Yerden piston, yandan gülle, üstten ağırlık! Saniyede +1 puan. Düşersen elenirsin.',ciz(1),'zipla')],
 dogum:dogum(4.9),
 kur(O){
  O.tutYok=O.itYok=true;
  this.can=Array(O.n).fill(3);this.vurT=Array(O.n).fill(0);this.tuzak=[];this.sonraki=[2.2,6.5,11];
  this.kol={t:3.5,i:O.tohum%O.n,r:1.74};this.esir=null;
  const a=O.parca('sabit');tabla(a,0,0,14,14,mor,'#34305e');
  if(a.y){
   const y=a.y;
   for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){
    y.kutu([1.86,.06,1.86],(x+z)%2?'#524278':'#615796',{p:[x*1.91,0,z*1.91],r:.025});
    y.sil(.095,.02,'#9996d9',{p:[x*1.91,.036,z*1.91],seg:8})
   }
   for(let k of [-1,1])for(let j=-3;j<=3;j++){
    y.kutu([.76,.76,1.68],koyu,{p:[k*7.51,-.05,2*j],r:.22});
    y.kutu([.32,.09,1.46],j%2?nar:bal,{p:[k*7.51,.37,2*j],isi:.5,r:.04});
    y.kutu([1.45,.25,.46],j%2?buz:mor,{p:[2*j,-.31,k*7.17],isi:.4})
   }
  }
  a.bitir();if(!O.sahne)return;
  this.arm=vinc(O,nar);this.marque=[halka(O,bal,1,.06),halka(O,nar,1,.065)];
  this.traps=[0,1,2].map(i=>tehlike(O,i))
 },
 cible(O){
  const v=this.kol;if(v.x!=null)return [v.x,v.z];
  const p=O.oy[v.i];return [lim(p.p.x,-6.5,6.5),lim(p.p.z,-6.5,6.5)]
 },
 hasar(O,p,x,z){
  if(!p.canli||this.vurT[p.i]>O.t)return;
  O.olay('ph',[p.i,this.can[p.i]-1,O.t+1.38],true);
  if(this.can[p.i]<=0)O.ele(p,'vur');else O.darbe(p,x,5,z,1,.35)
 },
 hakem(O,dt){
  const t=O.t,v=this.kol,k=v.t-t,f=bir(t/this.sure);
  let a=canli(O);
  if(!a.length){this.son(O);return}
  if(v.x==null&&k<=.88-.24*f)O.olay('pk',this.cible(O),true);
  if(k<=0&&!v.denendi){
   v.denendi=true;
   const uzak=p=>hypot(p.p.x-v.x,p.p.z-v.z);
   const p=a.filter(p=>this.vurT[p.i]<t&&uzak(p)<v.r).sort((p,q)=>uzak(p)-uzak(q))[0];
   if(p){O.olay('pt',[p.i,t],true);O.durumYap(p,PK.D.BEKLE)}
   else O.olay('pb',[v.x,v.z])
  }
  if(this.esir){
   const e=this.esir,p=O.oy[e.i],u=t-e.t;
   tut(O,p,v.x,1+2.65*bir(u/.93),v.z);
   const bas=p.bot?sin(u*(13+5*p.z.bec))>.3&&O.sans()<.55:!!p.gir.zip;
   if(bas&&!e.bas&&u>.1)O.olay('pc',[e.n+1]);e.bas=bas;
   if(e.n>=3||u>=1.27){
    const iyi=e.n>=3;O.isinla(p,v.x,1.2,v.z);O.olay('ps',[e.i,iyi,t],true);
    if(!iyi)this.hasar(O,p,-v.x*.4,-v.z*.4)
   }
  }
  if(k<-.5&&!this.esir){
   const d=a.filter(p=>p.i!==v.i&&p.canli),p=d.length?d[Math.floor(O.sans()*d.length)]:a[0];
   O.olay('pa',[t+2.65-f*1.12,p.i,1.76+.61*f],true)
  }
  for(let j=0;j<3;j++){
   if(t>=this.sonraki[j]){
    const p=a[Math.floor(O.sans()*a.length)],x=lim(p.p.x,-5.8,5.8),z=lim(p.p.z,-5.8,5.8);
    O.olay('pz',[j,t+1.12-.28*f,x,z,O.sans()<.5?-1:1,1.9-.67*f],true);
    this.sonraki[j]=t+[4,5,4.5][j]-f*[2.23,2.4,2.6][j]
   }
   const b=this.tuzak[j];if(!b)continue;
   const u=t-b.t;if(u<0||u>(j===1?b.d:.24))continue;
   for(const p of a){
    if(!p.canli||b.hits.has(p.i)||this.esir?.i===p.i||p.p.y<.1)continue;
    const dx=p.p.x-(j===1?gx(b,t):b.x),dz=p.p.z-b.z;
    if(hypot(dx,dz)>[1.45,1.14,1.51][j]||j!==2&&p.p.y>1.92)continue;
    b.hits.add(p.i);this.hasar(O,p,j===1?-b.yon*5:dx*3,dz*3)
   }
  }
  for(const p of a)if(p.canli&&p.p.y<-.65)O.ele(p,'dus');
  a=canli(O);
  if(a.length===1&&O.n>1&&!this.finalT)O.olay('pf',[t+4],true);
  if(!a.length||t>=this.sure||t>=this.finalT)this.son(O)
 },
 son(O){O.bitti=PK.sirala(O.oy.map(p=>p.i),i=>O.oy[i].elT||O.t+.01)},
 olay(O,e,d){
  if(e==='pa')this.kol={t:d[0],i:d[1],r:d[2]};
  if(e==='pk'){this.kol.x=d[0];this.kol.z=d[1]}
  if(e==='pt')this.esir={i:d[0],t:d[1],n:0};
  if(e==='pc'&&this.esir)this.esir.n=d[0];
  if(e==='pb'&&O.sahne)O.efekt.sac(d[0],.35,d[1],13,[nar,bal],1.3);
  if(e==='ps'){this.esir=null;if(d[1]){this.vurT[d[0]]=d[2]+1;sac(O,O.oy[d[0]],nane)}}
  if(e==='ph'){this.can[d[0]]=d[1];this.vurT[d[0]]=d[2];sac(O,O.oy[d[0]],nar)}
  if(e==='pz')this.tuzak[d[0]]={t:d[1],x:d[2],z:d[3],yon:d[4],d:d[5],hits:new Set()};
  if(e==='pf')this.finalT=d[0];
  if(e==='ele'&&O.oy[d[0]])O.oy[d[0]].elT=O.oy[d[0]].elT||O.t
 },
 bot(O,p,dt){
  const a=p.z,t=O.t,v=this.kol,s=t*(.63+a.bec*.28)+p.i*2.12;
  let x=4.95*cos(s),z=4.86*sin(s*1.28);
  const evite=(X,Z)=>{
   let b=Math.atan2(p.p.z-Z,p.p.x-X);if(hypot(p.p.x-X,p.p.z-Z)<.2)b=Math.atan2(-Z,-X);
   x=lim(X+cos(b)*4.2,-5.6,5.6);z=lim(Z+sin(b)*4.2,-5.6,5.6);
   if(hypot(x-X,z-Z)<2.6){x=X*.2;z=Z*.2}
  };
  this.tuzak.forEach((b,j)=>{
   const u=b.t-t;
   if(j===1){if(abs(p.p.z-b.z)<1.22&&u<0&&u> -b.d&&abs(p.p.x-gx(b,t))<2.35&&O.sans()<dt*11*a.bec)PK.B.zip(p)}
   else if(u<.3+a.bec*.44&&u>-.12&&hypot(p.p.x-b.x,p.p.z-b.z)<2)evite(b.x,b.z)
  });
  if(v.x!=null&&v.t-t<.16+.53*a.bec&&hypot(p.p.x-v.x,p.p.z-v.z)<v.r+.65)evite(v.x,v.z);
  PK.B.git(p,x,z,.53+.38*a.bec,O)
 },
 kare(O){
  const t=O.t,v=this.kol,u=t-v.t,[x,z]=this.cible(O);
  const monte=this.esir?bir(u/.93)*2.65:bir(u/.5)*3.05;
  this.arm(x,2.05+(u<0?3.05*bir(-u/.39):monte),z,bir((u+.11)*7)*(this.esir?1:1-bir(u/.5)));
  this.marque.forEach((b,i)=>{b.position.set(x,.115,z);b.visible=u<.15;b.scale.setScalar(v.r*(i?bir(-u/1.2):1));b.material.color.set(v.x==null?bal:nar).convertSRGBToLinear()});
  this.traps.forEach(({g,iz,iz2},j)=>{
   const b=this.tuzak[j],u=b?t-b.t:9;
   g.visible=iz.visible=iz2.visible=!!b&&u<(j===1?b.d:.54);if(!g.visible)return;
   iz.position.set(j===1?gx(b,t):b.x,.11,b.z);iz2.position.set(j===1?0:b.x,.09,b.z);
   if(j!==1)iz2.scale.setScalar(bir(-u));
   if(!j){g.position.set(b.x,-1.13+1.22*(1-bir((abs(u-.11)-.12)/.24)),b.z);g.visible=u>-.25}
   if(j===1){g.position.set(gx(b,t),.8,b.z);g.rotation.z=-g.position.x;iz2.visible=u<0}
   if(j===2){g.position.set(b.x,1+6*(1-bir(1+u/.79)**2)+Math.max(0,u)*2.4,b.z);g.rotation.y=u*.67;g.visible=u>-.79}
  })
 },
 hudKur,hudKare(O,dt,h){
  const m=O.mod,i=O.ben,v=m.kol,p=O.oy[i],e=m.esir,coeur=p.canli?'♥'.repeat(m.can[i])+'♡'.repeat(3-m.can[i]):'ELENDİN';
  const a=!p.canli?'Kalan oyuncu  ·  '+canli(O).length:e?.i===i?'Boşluk tuşuna bas!   '+e.n+' / 3':m.finalT?'Son kaçış  ·  '+Math.max(0,Math.ceil(m.finalT-O.t))+' sn':v.x!=null?'Kırmızıdan uzaklaş!':v.i===i?'Pençe peşinde!  ·  Koş':'Hedef  ·  '+O.oy[v.i].ad;
  bilgi(h,e?.i===i||v.x!=null?'#ff7886':bal,coeur+'   •   '+yasam(O,p)+' PUAN   •   '+(O.t<6.5?'PİSTONLAR':O.t<11?'GÜLLELER':O.t<35?'ÇAPRAZ ATEŞ':'TAM KAOS'),a)
 },
 deger(O,p,son){return yasam(O,p)+(son?' puan':'')}
});
})(typeof window==='undefined'?globalThis:window);
