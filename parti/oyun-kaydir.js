/* Drift Gecesi. Hız vektörü lastik tutuşuna göre yönü gecikerek izler. */
(function(G){
'use strict';
const {oyun,kis,kart,katman,yol,daire,isik,yazi}=G.PK.arcade;
const {sin,cos,atan2,PI,hypot,round:R}=Math,TAU=2*PI;
function arac(c,x,y,a,k,drift,nitro){
 c.save();c.translate(x,y);c.rotate(a);
 if(nitro)yol(c,'#5ff5ff',-20,-8,-49,0,-20,8);
 c.fillStyle='#0a1123';c.beginPath();c.roundRect(-25,-14,50,29,7);c.fill();
 c.fillStyle=k;c.beginPath();c.roundRect(-23,-14,46,26,6);c.fill();
 yol(c,'#142446',-15,-11,8,-11,15,-8,15,7,8,10,-15,10,-18,6,-18,-7);
 c.fillStyle=k;c.fillRect(-10,-9,16,17);c.fillStyle='#fff8';c.fillRect(-21,-3,43,4);
 c.fillStyle='#13152e';c.fillRect(-24,-14,4,26);
 for(let y of [-9,7]){daire(c,20,y,2.7,'#fffbba');daire(c,-19,y,2.5,drift?'#ff304d':'#7c1c38')}
 c.restore()
}
function demo(i){return(c,t)=>{
 c.strokeStyle='#505979';c.lineWidth=90;c.beginPath();c.ellipse(160,158,119,102,0,0,TAU);c.stroke();
 const a=t%3+PI;arac(c,160+119*cos(a),158+102*sin(a),a+1.99,'#ffc743',true,i===2);yazi(c,['GAZ','D R İ F T','NİTRO'][i],160,150,22)
}}
const {model,etiket,ucBoyut}=G.PK.arcade,T=G.THREE;
const gol='#ffcb46',tur='#42fbed',mer='#ff526b',koyu='#25223e',ak='#fff6d6';
const PIST=new T.CatmullRomCurve3([[0,2,54],[38,3,52],[70,5,25],[48,3,-6],[60,6,-42],[21,9,-58],[-9,6,-30],[-48,2,-48],[-74,3,-14],[-49,5,17],[-46,4,43]].map(a=>new T.Vector3(...a)),true,'catmullrom',.51);
PIST.arcLengthDivisions=1400;
const L=PIST.getLength(),K=560;
const ornek=Array.from({length:K},(_,i)=>{
 const d=PIST.getTangentAt(i/K),a=PIST.getPointAt(i/K),q=PIST.getTangentAt((i+2)%K/K);
 return {x:a.x,y:a.y,z:a.z,h:atan2(-d.x,-d.z),k:kis((d.x*q.z-d.z*q.x)*7,-1,1)}
});
function iz(u,x=0){
 const i=(u%L/L+1)%1*K,a=ornek[Math.floor(i)%K],b=ornek[(Math.floor(i)+1)%K],f=i%1;
 const h=a.h+atan2(sin(b.h-a.h),cos(b.h-a.h))*f,k=a.k+(b.k-a.k)*f;
 return{x:a.x+(b.x-a.x)*f+cos(h)*x,z:a.z+(b.z-a.z)*f-sin(h)*x,y:a.y+(b.y-a.y)*f-.07*k*x,h,k}
}
const yuz=(m,u,x,y)=>{const a=iz(u,x);m.position.set(a.x,a.y+y,a.z);m.rotation.order='YXZ';m.rotation.y=a.h;m.rotation.z=-.07*a.k;return m};
const nokta=j=>[-3,2.9,0,-2.8,3,0][((j%6)+6)%6];
function pistKur(O,m){
 const a=O.parca('sabit'),y=a.y;
 O.sahne.fog=new T.FogExp2(0xffac9a,.009);
 function serit(x,z,h,c){
  const v=[],idx=[];
  for(let i=0;i<=K;i++){
   for(const w of [x,z]){const p=iz(i*L/K,w);v.push(p.x,p.y+h,p.z)}
   const j=i*2;if(i<K)idx.push(j,j+1,j+2,j+1,j+3,j+2)
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();
  const b=G.PK.yeni.ag(O,geo,c,{side:T.DoubleSide});b.receiveShadow=true;b.castShadow=false
 }
 serit(-6.1,6.1,0,'#44405e');serit(-4.85,-4.68,.024,gol);serit(4.68,4.85,.024,gol);
 const s=G.PK.zar(O.tohum);
 for(let i=0;i<160;i++){
  const u=i/160*L;
  for(let k of [-1,1]){
   const p=iz(u,k*5.69);
   y.kutu([.64,1.05,L/160+.23],i%2?ak:mer,{p:[p.x,p.y+.18,p.z],q:G.PK.eul(0,p.h,0),r:.08});
   if(i%8===0){
    const l=iz(u,k*6.35);y.sil(.125,3,koyu,{p:[l.x,l.y+1.1,l.z]});y.kure(.32,i%16?tur:gol,{p:[l.x,l.y+2.64,l.z],isi:.77})
   }
   if(i%2===0){const l=iz(u,k*1.66);y.kutu([.095,.028,1.58],ak,{p:[l.x,l.y+.022,l.z],q:G.PK.eul(0,l.h,0)})}
  }
  if(i%4===0){
   const p=iz(u,10+s()*8);
   y.sil([1.4,2.6],9,'#bf635c',{p:[p.x,p.y-1.8,p.z],seg:7});
   y.sil(.29,4,'#7a3939',{p:[p.x,p.y+3.5,p.z]});
   for(const j of [-1,1])y.kutu([3,.52,1.3],j===1?'#51cc88':'#30ad7e',{p:[p.x+j,p.y+5.3,p.z],q:G.PK.eul(0,i,j*.26),r:.25})
  }
 }
 for(let j=0;j<60;j++){
  const ang=j/60*TAU,h=9+s()*29,x=cos(ang)*113,z=sin(ang)*111;
  y.kutu([10,h,11],['#c67083','#6a5083','#835791'][j%3],{p:[x,h*.5-6,z],r:.72});
  y.kutu([10.25,.54,11.25],j%3?gol:tur,{p:[x,h-7,z],isi:.55,r:.17})
 }
 y.sil(180,.45,'#318ab3',{p:[0,-4.4,0],seg:64});
 const p=iz(0);
 for(let j=-5;j<=5;j++)for(let k=0;k<2;k++){const a=iz(k*.86,j*.88);y.kutu([.88,.1,.86],(j+k)%2?ak:koyu,{p:[a.x,a.y+.01,a.z],q:G.PK.eul(0,a.h,0)})}
 for(const j of [-1,1]){const a=iz(0,5.3);y.sil(.23,6,ak,{p:[p.x+j*5.3*cos(a.h),p.y+3,p.z-j*5.3*sin(a.h)]})}
 y.kutu([11.3,1.15,.42],mer,{p:[p.x,p.y+5.65,p.z],q:G.PK.eul(0,p.h,0),r:.2});
 a.bitir();
 const ctx=model(O),{box,ball,ring,par}=ctx;m.pads=[];
 for(let i=1;i<=12;i++){
  const g=new T.Group();O.sahne.add(g);yuz(g,i*L/12,nokta(i),.08);
  const c=i%3?tur:gol;
  box(g,koyu,0,.03,0,2.93,.14,3.65);
  for(let j of [-1,1]){
   box(g,c,j*1.36,.12,0,.19,.13,3.7,.53);
   for(let q of [-1,0,1])box(g,c,j*.48,.13,q,1.28,.1,.29,.55).rotation.y=-j*.5
  }
  const b=ring(g,c,0,1.5,0,1.42,.68);m.pads.push(b)
 }
 m.auto=O.oy.map((p,i)=>{
  const c=m.forma(O,i),g=new T.Group();O.sahne.add(g);
  box(g,koyu,0,.33,0,1.58,.38,2.5);ball(g,c,0,.61,0,.98,.53,1.38);
  box(g,c,0,.51,-1.18,1.67,.34,.62);box(g,ak,0,.69,-1.17,.34,.03,.62);
  box(g,koyu,0,.79,1,.96,.45,.37);box(g,c,0,1.09,1.1,1.95,.11,.52);
  box(g,c,0,.46,-1.78,2.21,.14,.42);box(g,c,0,.51,-1.46,.49,.3,1.08);
  const roues=[],jet=[];
  for(let k of [-1,1]){
   ball(g,ak,k*.54,.55,-1.49,.18,.13,.09,.72);box(g,mer,k*.55,.61,1.28,.32,.16,.11,.8);
   box(g,c,k*.83,.77,1.1,.12,.62,.44);
   for(let z of [-.82,.82]){
    const b=par(g,new T.CylinderGeometry(.38,.38,.36,14),'#1c1730',k*.86,.39,z);b.rotation.z=PI/2;roues.push(b);
    par(g,new T.CylinderGeometry(.2,.2,.38,12),gol,k*.86,.39,z).rotation.z=PI/2
   }
   jet.push(ball(g,tur,k*.32,.35,1.59,.15,.12,.56,.77))
  }
  const badge=etiket(O,g,i,2.45);badge.visible=i!==O.ben;
  const fx=Array.from({length:7},()=>ball(null,ak,0,0,0,.21,.21,.21));
  return{g,roues,jet,fx,badge}
 })
}
oyun({
 ...ucBoyut,id:'kaydir',ad:'Drift Gecesi',alt:'Grand Prix • 2 yarış, 3’er tur',renk:'#ff7b48',renk2:'#00afa8',suruculer:true,raund:2,sure:115,ortam:'seker',
 tuslar:[['A D','Direksiyon'],['Boşluk','Drift'],['E','Zıpla'],['Q','Ödül'],['C','Kamera']],tusAd:['Drift','Zıpla','Ödül','Kamera'],
 kurallar:[kart('Kıyı rallisi','2 yarış, üçer tur. A/D yön, W gaz, S fren. C ile üstten bak.',demo(0)),kart('Kay ve bırak','Virajda Boşluk tut ve dön. Gösterge dolunca bırak, ileri fırla!',demo(1)),kart('Halkayı yakala','Halkadan ödül kap, Q ile kullan. Altın halkada E ile zıpla. İlk bitiren kazanır.',demo(2))],
 hazirla(O){this.arac=Array.from({length:O.n},(_,i)=>({u:-(i>>1)*3.35-2,x:i%2?1.36:-1.36,v:0,b:0,w:0,d:0,f:0,h:0,k:0,sk:0,item:0,slow:0,guard:0,fin:0,j:1,ef:0,bas:false}))},
 cizimKur:pistKur,
 bot(O,p){
  const a=this.arac[p.i],s=p.z.bec,t=O.t,g=p.gir,k=iz(a.u+5).k,u=a.j*L/12-a.u;
  g.x=kis((nokta(a.j)-a.x-a.w*.19)*.55+sin(t*2+p.i)*(.92-s)-k*.11,-1,1);
  g.z=-.16-s*.69;g.zip=Math.abs(k)>.32&&a.d<.82&&u>6?1:0;g.tut=a.item&&O.sans()<.035?1:0;g.it=a.j%3===0&&u<8&&s>.56?1:0
 },
 oynat(O,dt){
  this.arac.forEach((a,i)=>{
   const g=O.oy[i].gir,k=iz(a.u).k,dx=kis(g.x*1.63,-1,1),vol=g.zip&&a.v>9;
   if(a.fin)return;
   a.slow-=dt;a.guard-=dt;
   if(g.tut&&a.item&&!a.pressed){
    const b=this.arac.filter(o=>!o.fin&&o.u>a.u).sort((x,y)=>x.u-y.u)[0];
    if(a.item===1&&b){if(b.guard<=0){b.slow=.93;b.v*=.76;b.guard=3.5}else b.guard=0}
    else if(a.item===2)a.guard=6;else a.b=2.3;
    a.item=0
   }
   a.pressed=g.tut;
   a.b-=dt;a.f-=dt;a.ef-=dt;a.k-=dt;a.h=Math.max(0,a.h-dt);
   if(g.it&&a.k<=0){a.h=.72;a.k=2.8}
   if(vol&&Math.abs(k)>.14&&Math.abs(dx)>.12&&a.h<=0)a.d=Math.min(1,a.d+dt*(.56+Math.abs(k)*.88));
   if(!g.zip&&a.bas){if(a.d>=.27){a.b=.39+a.d*1.17;a.sk+=Math.round(7*a.d)}a.d=0}
   a.bas=!!g.zip;
   const cible=(a.b>0?33:20.5-g.z*3.8)*(vol?.89:1)*(a.slow>0?.62:1);
   a.v+=(cible-a.v)*dt*(a.b>0?5:2.4);
   a.w+=((dx*(vol?10:8)+k*a.v*.13)-a.w)*dt*(vol?3.65:8.9);
   a.u+=dt*a.v;a.x+=dt*a.w;
   if(Math.abs(a.x)>4.69){
    a.x=Math.sign(a.x)*4.63;a.w*=-.37;
    if(a.f<=0){a.v*=.58;a.b=a.d=0;a.f=.58}
   }
   while(a.u>=a.j*L/12){
    if(Math.abs(a.x-nokta(a.j))<1.63){
     const bon=a.j%3===0&&a.h>.07&&a.h<.68;
     if(!a.item)a.item=bon?3:1+Math.floor(O.sans()*3);a.b=Math.max(a.b,bon?1.24:.47);a.ef=.59
    }
    a.j++
   }
   if(a.u>=3*L){a.fin=O.t;a.u=3*L;a.v=0}this.puan[i]=a.fin?100000-R(a.fin*100):Math.max(0,R(a.u*10))
  });
  if(this.arac.every(a=>a.fin))this.tamam=true;
  for(let i=0;i<O.n;i++)for(let j=i+1;j<O.n;j++){
   const a=this.arac[i],b=this.arac[j];if(a.fin||b.fin||a.h>.08||b.h>.08)continue;
   if(Math.abs(a.u-b.u)<2.45&&Math.abs(a.x-b.x)<1.83){
    const f=(a.x>b.x?1:-1)*(1.84-Math.abs(a.x-b.x))*.39;
    a.x+=f;b.x-=f;a.w+=f*1.9;b.w-=f*1.9
   }
  }
 },
 paket(){return this.arac.map(a=>[a.u,a.x,a.v,a.w,a.d,a.b,a.f,a.h,a.k,a.ef,a.j,a.item,a.slow,a.guard,a.fin].map(v=>R(v*100)))},

 al(O,q){q.forEach((v,i)=>{const [u,x,vv,w,d,b,f,h,k,ef,j,item,slow,guard,fin]=v.map(n=>n/100);Object.assign(this.arac[i],{u,x,v:vv,w,d,b,f,h,k,ef,j,item,slow,guard,fin})})},
 kare(O,dt){
  for(const b of this.pads)b.scale.setScalar(1+.06*sin(O.t*4));
  this.auto.forEach(({g,jet,fx,badge},i)=>{
   const a=this.arac[i],[u,x]=this.konum(O,i,a.u,a.x,dt),s=sin(a.h/.72*PI);
   yuz(g,u,x,.07+s*1.54);g.rotation.y-=a.w*(a.d>0?.075:.034);g.rotation.z-=a.w*.013;g.rotation.x=s*.18;
   const k=O.suruculer?.[i];
   if(k){if(k.kok.parent!==g)g.add(k.kok);k.kok.visible=true;k.kok.position.set(0,.46,.12);k.kok.rotation.set(0,PI,0);k.kok.scale.setScalar(.84)}
   g.visible=!a.fin||i===O.ben;
   if(i===O.ben){this.vue={u,x};const eg=O.oy[i].gir.egil;if(eg&&!this.eg)this.ust=!this.ust;this.eg=eg}
   badge.visible=i!==O.ben&&Math.abs(a.u-this.arac[O.ben].u)<48;
   jet.forEach(b=>{b.visible=a.b>0;b.scale.z=.7+.3*sin(O.t*32)});
   fx.forEach((b,j)=>{
    b.visible=a.b>0||a.f>0||a.d>.05;if(!b.visible)return;
    const d=(O.t*2.2+j/7)%1,pt=iz(u-1-d*5,x+(j%2?1:-1)*(.8+d));
    b.position.set(pt.x,pt.y+.31+d*.66,pt.z);b.scale.setScalar(.26*(1-d)+.06);b.material.color.set(a.b>0?tur:a.f>0?mer:ak).convertSRGBToLinear()
   })
  })
 },
 kam(O,c){
  const a=this.arac[O.ben],{u,x}=this.vue||a,p=iz(u-9,x*.8),q=iz(u+10,x*.46);
  if(this.ust){const t=iz(u-3,x*.3),v=iz(u+6);c.fov=56;c.updateProjectionMatrix();c.position.set(t.x,t.y+22,t.z);c.lookAt(v.x,v.y,v.z);return}c.fov=61+Math.max(0,a.v-24)*.65;c.updateProjectionMatrix();c.position.set(p.x,p.y+5.1,p.z);c.lookAt(q.x,q.y+.73,q.z)
 },
 bilgi(O,i){
  const a=this.arac[i],g=a.j%3===0;
  return [a.fin?'FİNİŞ  •  '+a.fin.toFixed(2)+' sn':'TUR '+Math.min(3,1+Math.floor(Math.max(0,a.u)/L))+' / 3   •   '+R(a.v*5)+' km/sa   •   '+(a.slow>0?'YAVAŞ':a.b>0?'TURBO':a.d>.27?'BIRAK!':a.guard>0?'KALKAN':'DRİFT'),(a.item?'Q  •  '+['','Öndekini yavaşlat','Kalkan','Roket'][a.item]:'Halka kap  •  E zıpla')+'   C kamera',a.d||a.b/2.3,g?gol:tur]
 },deger(O,p,son){const a=this.arac[p.i];return a.fin?(son?a.fin.toFixed(2)+' sn':'100%'):Math.floor(100*Math.max(0,a.u)/(3*L))+'%'
 }
})
})(typeof window==='undefined'?globalThis:window);