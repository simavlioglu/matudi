/* Yorganı Silkele · gerilim, dalga ve sepetler kurucunun 60 Hz saatinde.
   Aynı yüzey fonksiyonu hem fizik teması hem yorgan ağı için örneklenir. */
(function(G){
'use strict';
const {PK,THREE:T}=G,{sin,cos,PI,hypot,exp,atan2,abs}=Math,{eul:E,kis}=PK;
const R=5.62,TAU=2*PI,zem=-1.95,aci=(i,n)=>i*TAU/n,duz=E(PI/2,0,0);
const beyaz='#fff2d7',sari='#ffc238',lac='#322752',pembe='#ff6483',mavi='#48bfe0';
const yon=a=>atan2(sin(a),cos(a));
function yukseklik(m,x,z,t){
  let h=.38+.009*(x*x+z*z);
  for(const p of m.el){
    if(p.guc>.005){
      const dx=x-p.x,dz=z-p.z;
      h-=p.guc*1.22*exp(-(dx*dx+dz*dz)*.047);
    }
  }
  for(const w of m.dalgalar){
    const yas=t-w.t;if(yas<0||yas>1.42)continue;
    const f=hypot(x-w.x,z-w.z)-yas*9.65;
    if(abs(f)<3)h+=w.g*(1-yas*.62)*exp(-f*f*.88);
  }
  return kis(h,-1.08,2.12);
}
function elYeri(e,i,n){
  e.a=aci(i,n)+e.kay;e.x=sin(e.a)*R;e.z=cos(e.a)*R;
}
function firlat(m,o,b){
  const a=o.rnd()*TAU,d=o.rnd()*2.4;
  b.isinla(d*sin(a),3.5+o.rnd()*1.6,d*cos(a));
  b.b.setLinvel({x:1.65*cos(a),z:-1.65*sin(a),y:0},true);
  b.b.setRotation(E(0,a,0),true);b.b.setAngvel({x:0,y:1.16,z:0},true);
  b.goster(true);b.donus=0;
}
// Görsel mesh ile temas yüzeyi aynı. Hareketli yüzeyin dikey hızı, eğim ve
// nesnenin bağıl hızı sekmeyi belirler. Rapier nesne-nesne temasını çözer.
function temas(m,o,b,dt){
  if(!b.var){if(o.t>=b.donus)firlat(m,o,b);return}
  const {x,y,z}=b.p,v=b.b.linvel(),d=hypot(x,z),a=atan2(x,z),t=o.t;
  let vx=v.x,vy=v.y,vz=v.z;
  const h=yukseklik(m,x,z,t)+b.yar;
  if(y<=h+.045){
    const hx=(yukseklik(m,x+.06,z,t)-yukseklik(m,x-.06,z,t))/.12;
    const hz=(yukseklik(m,x,z+.06,t)-yukseklik(m,x,z-.06,t))/.12;
    const dh=kis((h-b.yar-yukseklik(m,x,z,t-dt))/dt,-3,5);
    const j=kis((dh-vy+hx*vx+hz*vz)*1.09/(1+hx*hx+hz*hz),0,12);
    vx=(vx-j*hx)*.991;vz=(vz-j*hz)*.991;vy+=j;
    if(y<h)b.b.setTranslation({x,y:h,z},true);
  }
  if(d>=R-.33){
    const e=m.el.find(p=>abs(yon(a-p.a))<.214);
    if(e&&y<1.76&&vx*x+vz*z>0){
      const puan=b.or?3:1;
      m.puan[e.i]+=puan;
      o.olay('sepet',[e.i,puan,m.puan.slice(),x,y,z]);
      b.goster(false);b.donus=t+(b.or?2.2:.97);return;
    }
    const hiz=(vx*x+vz*z)/d;
    if(hiz>0){vx-=1.75*hiz*x/d;vz-=1.75*hiz*z/d}
    b.b.setTranslation({x:x*(R-.36)/d,y:Math.max(h,y),z:z*(R-.36)/d},true);
  }
  const k=Math.min(1,9/(hypot(vx,vz)||1));
  b.b.setLinvel({x:vx*k,y:kis(vy,-14,7.6),z:vz*k},true);
}
function kontrol(m,o,p,dt){
  const i=p.i,e=m.el[i],g=p.gir;
  if(o.host||!p.uzak){
    e.kay=kis(e.kay+g.x*dt*1.16,-m.sinir,m.sinir);elYeri(e,i,o.n);
    const bas=!!(g.it||g.zip);
    if(e.bot!==p.bot){e.tut=0;e.once=false;e.bot=p.bot}
    if(bas&&!e.once&&o.t>e.bekle)e.tut=o.t;
    e.once=bas;
    if(e.tut){
      const u=o.t-e.tut;
      e.guc=Math.min(1,.14+u*1.72);
      if(!bas||u>.82){
        if(o.host){
          const dalga={x:e.x,z:e.z,t:o.t,g:.24+e.guc*.81};
          o.olay('silk',[i,dalga]);
        }
        e.tut=0;e.bekle=o.t+.33;
      }
    }else e.guc*=.83;
    const x=sin(e.a)*6.88,z=cos(e.a)*6.88;
    p.yaw=e.a+PI;p.zipO=true;p.zT=9;g.egil=0;g.x=g.z=0;
    p.b.setTranslation({x,y:PK.K.YUK-.32-e.guc*.24,z},true);
    p.b.setRotation(E(.07*e.guc,p.yaw,0),true);
    p.b.setLinvel({x:0,y:0,z:0},true);p.b.setAngvel({x:0,y:0,z:0},true);
  }
}
function oyuncak(o,i){
  const b=o.nesne([0,5+i*1.45,0]);b.or=i===0;b.yar=b.or?.54:.36;
  b.kure(b.yar,null,{agir:b.or?3:1.7,surt:.18,sek:.54});
  b.b.setAngularDamping(1.48);
  const g=b.y;
  if(g&&b.or){
    g.kure(.57,sari,{s:[1,.83,1.15],seg:24});
    g.kure(.415,sari,{p:[0,.49,.21]});
    g.kure(.24,'#ff7133',{p:[0,.43,.61],s:[1,.44,.68]});
    for(const j of [-1,1]){
      g.kure(.069,lac,{p:[j*.185,.56,.563],seg:12});
      g.kure(.24,'#f99a1e',{p:[j*.49,0,-.1],s:[.56,.87,1.55]});
    }
    g.sil(.23,.13,mavi,{p:[0,.89,.2],r:.03});
    g.sil(.28,.048,beyaz,{p:[0,.84,.2]});
  }else if(g){
    const c=[pembe,mavi,'#8d63ff','#5ceda5'][i%4];
    if(i%2){
      g.kure(.36,c,{seg:20});
      for(let j=0;j<4;j++)g.halka(.346,.027,beyaz,{q:E(j*.7,.28*j,0),seg:20});
    }else{
      g.kap(.205,.47,c,{p:[0,.045,0]});
      g.kap(.21,.31,c,{p:[0,-.195,.135],q:duz});
      g.sil(.218,.114,beyaz,{p:[0,.29,0],r:.03});
      g.kure(.19,beyaz,{p:[0,-.19,.33]});
    }
  }
  b.bitir();b.goster(false);b.donus=.28+i*.46;return b;
}

// Tek dinamik ağ, renkli yamalar, dikişler ve düğmeler tek bir yerel dokuda.
function yorgan(o,m){
  const c=document.createElement('canvas');c.width=c.height=1024;
  const f=c.getContext('2d'),renk=['#3759b4','#775fce','#428ad2','#4647ab'];
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=i*128,y=j*128;
    f.fillStyle=renk[(i+3*j+(i*j)%2)%4];f.fillRect(x,y,128,128);
    f.strokeStyle='#fff5cf77';f.lineWidth=2.6;f.setLineDash([7,6]);f.strokeRect(x+5,y+5,118,118);
    f.save();f.translate(x+64,y+64);f.rotate(i+j);f.fillStyle='#fce8ff32';
    f.beginPath();for(let k=0;k<10;k++){const r=k%2?11:26;f.lineTo(r*sin(k*PI/5),r*cos(k*PI/5))}f.fill();f.restore();
  }
  for(const [r,b,k] of [[491,44,'#201c57'],[489,27,'#ff8d70'],[487,6,'#ffffec'],[125,7,'#fffbd6']]){
    f.beginPath();f.arc(512,512,r,0,TAU);f.lineWidth=b;f.strokeStyle=k;f.setLineDash(b>10?[]:[9,7]);f.stroke();
  }
  const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;
  const geo=new T.RingGeometry(.001,R,64,19);
  geo.rotateX(-PI/2);
  const pos=geo.attributes.position;pos.setUsage(T.DynamicDrawUsage);
  const q=new T.Mesh(geo,new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:.93}));
  q.receiveShadow=true;q.frustumCulled=false;o.sahne.add(q);m.orgu=geo;
}
function oda(o,m){
  const g=new PK.Yapi();
  g.sil(24,.4,'#71517b',{p:[0,zem-.3,0],seg:36});
  for(let i=-10;i<=10;i++)g.kutu([37,.18,1.85],i%2?'#ce8157':'#daa267',{p:[0,zem-.08,i*1.88],r:.05});
  g.sil(9.85,.15,'#f5949f',{p:[0,zem+.06,0],seg:60});
  g.sil(9.4,.16,'#813e6c',{p:[0,zem+.08,0],seg:60});
  const r=PK.zar(134);
  for(let i=0;i<32;i++){
    const a=i*TAU/32,x=sin(a),z=cos(a);
    g.kure(.29,beyaz,{p:[9.58*x,zem+.12,9.58*z],seg:10,seg2:6,s:[1,.5,1]});
    g.kutu([3.7,8,1.6],i%2?'#5964a1':'#7073b4',{p:[x*15,1,z*15],q:E(0,a,0),r:.4});
    g.kure(.15,i%2?sari:beyaz,{p:[x*14,2+sin(3*a)*.27,z*14],isi:1.5});
    if(i%3===0){
      for(let j=0;j<3;j++)g.kutu([3.35,.63,2.14],[pembe,mavi,sari][j],{p:[x*12,zem+.4+j*.56,z*12],q:E(0,a+r()*.48,0),r:.27});
    }else{
      g.kutu([1.56,1.56,1.56],i%2?mavi:beyaz,{p:[x*11.52,zem+.78,z*11.52],q:E(0,a+.4,0),r:.26});
      g.kure(.37,i%2?sari:pembe,{p:[x*11.52,zem+1.55,z*11.52],s:[1,.18,1]});
    }
  }
  g.sil(7.97,1.57,'#472f5b',{p:[0,-2.3,0],seg:72,r:.28});
  g.halka(7.77,.18,sari,{p:[0,-.4,0],q:duz,seg:80});
  g.sil(6.35,1.45,'#201c46',{p:[0,-2.25,0],seg:64});
  o.sahne.add(g.mesh({golge:false}));
  m.sepet=m.el.map(e=>{
    const y=new PK.Yapi(),c=PK.RENK[o.kadro[e.i].renk];
    y.kutu([2.33,.59,1.06],c,{p:[0,-.44,0],r:.19});
    y.kutu([2.14,.1,.9],lac,{p:[0,-.14,0],r:.045});
    for(let j of [-1,1]){
      y.kutu([.14,.44,1.06],beyaz,{p:[j*1.11,-.15,0],r:.06});
      y.kure(.134,sari,{p:[j*1.11,.06,.38],isi:.7});
    }
    y.kutu([2.36,.21,.15],c,{p:[0,-.04,.45],r:.07});
    for(let i=0;i<3;i++)y.kure(.09,beyaz,{p:[(i-1)*.27,.06,.45],seg:9,seg2:6});
    const a=y.mesh();o.sahne.add(a);return a;
  });
  yorgan(o,m);
}
function kart(b,y,j){
  return {b,y,ciz(c,w,h,t){
    const q=PK.ciz,u=t*4,z=h*.65;
    for(let i=0;i<15;i++)q.k(c,w*(.1+i*.055),z+sin(i*.55-u)*7,w*.061,13,4,i%2?'#7454bc':'#5db5fe');
    const x=w*(.5+.24*sin(u*.45));
    q.y(c,x,z-22-abs(sin(u))*24,16,j===2?sari:pembe);
    if(j===2){q.y(c,x+9,z-35-abs(sin(u))*24,11,sari);q.y(c,x+10,z-37-abs(sin(u))*24,2,lac)}
    q.ayi(c,w*.17,z-6,.81,mavi,'sevin',t);
    q.ayi(c,w*.87,z-6,.81,pembe,'sevin',t+.3);
  }};
}
PK.oyun({
 id:'yorgan',ad:'Yorganı Silkele',alt:'Yorganı ger, dalga gönder, ördeği kap!',renk:'#7b5bdf',renk2:'#ffad65',
 sure:65,ortam:'seker',muzik:330,taze:true,oturur:true,sabitKamera:true,kendiIpucu:true,
 kamera:{yon:[0,1,1],min:15,max:31,fov:46,h:[0,0,0]},
 tuslar:[['A / D','Sepeti kaydır'],['E / Boşluk','Basılı tut ve bırak']],
 kurallar:[kart('Sepetini kaydır','A ve D ile kendi kenarında hareket et. Sepetin renkli ağzını oyuncağa çevir.',0),
  kart('Çek, sonra bırak','E veya Boşluk ile kumaşı alçalt. Bıraktığında karşıya bir dalga gider. Tekrar çekmek için tuşu bırak.',1),
  kart('Ördek üç puan','Çorap ve yün topu birer puan. Ördek üç puan. En çok oyuncağı topla!',2)],
 dogum(o,i,n){const a=aci(i,n);return [6.88*sin(a),-.32,6.88*cos(a),a+PI]},
 kur(o){
   o.tutYok=o.itYok=true;
   this.puan=Array(o.n).fill(0);this.dalgalar=[];this.sinir=Math.min(.97,PI/o.n-.225);
   this.el=Array.from({length:o.n},(_,i)=>{
     const e={i,kay:0,guc:0,tut:0,bekle:0};elYeri(e,i,o.n);return e;
   });
   this.esya=Array.from({length:Math.min(9,4+o.n)},(_,i)=>oyuncak(o,i));
   this.paket=0;if(o.sahne)oda(o,this);
 },
 basla(o){for(const p of o.oy)p.c.setSensor(true)},
 adim(o,dt){
   this.dalgalar=this.dalgalar.filter(w=>o.t-w.t<1.42);
   for(const p of o.oy)kontrol(this,o,p,dt);
 },
 bot(o,b){
   const e=this.el[b.i],g=b.gir,z=b.z;
   if(!(z.karar>o.t)){
     z.karar=o.t+.11+(1-z.bec)*.19;
     let en=Infinity,hedef=0;
     for(const q of this.esya)if(q.var){
       const v=q.b.linvel(),x=q.p.x+v.x*.3,z1=q.p.z+v.z*.3;
       const d=hypot(x-e.x,z1-e.z)*(q.or?.73:1);
       if(d<en){en=d;hedef=yon(atan2(x,z1)-aci(b.i,o.n))}
     }
     z.hedef=kis(hedef,-this.sinir,this.sinir);
     if(!(z.yine>o.t)&&en<9){
       z.bas=o.t+o.sans.ar(.38,.78);z.yine=z.bas+o.sans.ar(.45,1.18);
     }
   }
   g.x=kis((z.hedef-e.kay)*6,-1,1);g.it=z.bas>o.t?1:0;
 },
 hakem(o,dt){
   for(const b of this.esya)temas(this,o,b,dt);
   if(o.t>=this.paket){
     this.paket=o.t+.08;
     o.olay('orgu',[this.puan.slice(),this.el.map(e=>[Math.round(e.kay*1000),Math.round(e.guc*100)]),this.dalgalar.map(w=>[+w.t.toFixed(3),+w.x.toFixed(2),+w.z.toFixed(2),+w.g.toFixed(2)])]);
   }
   if(o.t>=this.sure)o.bitti=PK.sirala(o.oy.map(p=>p.i),i=>this.puan[i]);
 },
 olay(o,ad,d){
   if(ad==='orgu'&&!o.host){
     this.puan=d[0];this.dalgalar=d[2].map(([t,x,z,g])=>({t,x,z,g}));
     d[1].forEach(([k,g],i)=>{if(i===o.ben)return;const e=this.el[i];e.kay=k/1000;e.guc=g/100;elYeri(e,i,o.n)});
   }
   if(ad==='silk'){
     this.dalgalar.push(d[1]);
     if(o.sahne&&d[0]===o.ben)PK.ses('yay',.55);
   }
   if(ad==='sepet'){
     const [i,n,p,x,y,z]=d;this.puan=p;
     if(o.sahne){PK.UI.art(i,'+'+n,n===3?sari:beyaz);PK.ses(n===3?'gol':'puan',i===o.ben?.9:.34);
       o.efekt.sac(x,y,z,n===3?28:11,[sari,beyaz,PK.RENK[o.kadro[i].renk]],1.15)}
   }
 },
 deger(o,p){return this.puan[p.i]},
 kam(o,c){
   const a=aci(o.ben,o.n),d=1/Math.min(1,c.aspect*.92);
   c.position.set(12.6*d*sin(a),17.65*d,12.6*d*cos(a));c.fov=48;c.lookAt(0,.13,0);c.updateProjectionMatrix();
   o.ort.golge(0,0,0,12);
 },
 kare(o,dt){
   const pos=this.orgu.attributes.position,t=o.host?o.t:o.t-(PK.Ag?.rtt||0)-.11;
   for(let i=0;i<pos.count;i++)pos.setY(i,yukseklik(this,pos.getX(i),pos.getZ(i),t));
   pos.needsUpdate=true;this.orgu.computeVertexNormals();
   this.el.forEach((e,i)=>{
     const a=this.sepet[i],h=yukseklik(this,e.x,e.z,t);
     a.position.set(5.83*sin(e.a),h,5.83*cos(e.a));a.rotation.y=e.a;
     const k=o.kar[i];k.poz='silkele';k.gerilim=e.guc;
   });
 },
 hudKur(h,S,el){
   const a=el('div','orguHud',null,h);this.yazi=el('b','','',a);
   const b=el('div','orguBar',null,a);this.cubuk=el('i','',null,b);
 },
 hudKare(o){
   const e=o.mod.el[o.ben],t=e.tut?'Bırak  •  Dalga gönder':e.once?'Tuşu bırak':e.bekle>o.t?'Toparlanıyor…':'A / D  •  Kay     E  •  Çek ve bırak';
   if(this.yazi.textContent!==t)this.yazi.textContent=t;
   this.cubuk.style.width=e.guc*100+'%';
 }
});
})(typeof window==='undefined'?globalThis:window);
