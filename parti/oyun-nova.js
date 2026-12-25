/* Gece Filosu. Her geminin hasarı ayrı, ana geminin zırhı ortak. */
(function(G){
'use strict';
const {oyun,kis,kart,katman,yol,daire,isik,yazi}=G.PK.arcade;
const buz='#53f7fa',ates='#ff516e',altin='#ffcf58',mor='#9655ff',beyaz='#e8fcff';
const {sin,cos,hypot,round:R}=Math;
function gemi(c,x,y,r,t,k=1){
 c.save();c.translate(x,y);c.scale(k,k);
 for(let i of [-1,1]){
  c.save();c.scale(i,1);
  yol(c,buz,4,13,12,13,7,26+4*sin(t*29));yol(c,'#f0ffff',5,13,10,13,7,21);
  yol(c,'#29305f',0,-18,9,-7,23,7,25,20,11,15,0,17);
  yol(c,r,2,-16,8,-5,21,7,22,15,7,10);
  yol(c,beyaz,12,0,18,-3,19,7,9,7);
  yol(c,'#6378a6',4,1,10,5,11,14,4,12);
  yol(c,beyaz,0,-24,7,0,5,12,0,15);
  c.restore()
 }
 yol(c,'#132049',0,-15,4,-2,0,3,-4,-2);daire(c,0,-4,2.7,buz);c.restore()
}
function dusman(c,x,y,t,boss,h){
 c.save();c.translate(x,y);
 const r=boss?ates:mor;
 if(boss)c.scale(3.5,2.65);
 for(let i of [-1,1]){
  c.save();c.scale(i,1);c.rotate(.045*sin(t*6));
  yol(c,'#130f2a',0,-19,18,-11,30,-18,28,2,18,19,13,6,0,18);
  yol(c,r,4,-15,14,-7,26,-13,22,5,17,14,14,0,4,8);
  yol(c,'#663ea8',3,-12,10,-9,16,-3,25,-10,17,5,11,1,0,10);
  yol(c,'#ffa6bb',12,-8,27,-14,24,-8,21,-10);
  if(boss)for(let a=0;a<4;a++){c.fillStyle=a<h*4?altin:'#471b51';c.fillRect(10+a*3,-5-a,2,3)}
  c.restore()
 }
 daire(c,0,0,11,'#261642');daire(c,0,0,8,r);daire(c,0,1,5,altin);daire(c,0,2,3,'#fff');c.restore()
}
const T=G.THREE,{model,etiket,ucBoyut}=G.PK.arcade,ink='#221b48',plak='#6579b6';
const X=x=>(x-500)*.025,Z=y=>(y-320)*.025;
function filo(O,m){
 const {box,ball,par,ring}=model(O);
 O.sahne.fog=new T.FogExp2(0x100a32,.007);
 const st=G.PK.zar(333),a=O.parca('sabit'),y=a.y;
 y.kutu([130,.12,98],'#0a0825',{p:[0,-7,0]});
 for(let i=0;i<620;i++)y.kure(.028+st()*.056,[buz,beyaz,mor,altin][i%4],{p:[st()*52-26,-6+st()*2,st()*38-19],isi:.84});
 for(let j of [-1,1]){
  y.kutu([.087,.11,16],buz,{p:[12.55*j,0,0],isi:.52});
  for(let i=-7;i<=7;i+=2){
   y.kutu([.49,.26,1.56],plak,{p:[12.91*j,0,i],r:.12});y.kutu([.3,.11,.58],mor,{p:[12.91*j,.16,i],isi:.44})
  }
 }
 a.bitir();
 ball(null,'#433481',-9,-3.96,-3,3.53,3.53,3.53);
 const r=ring(null,'#bb94ff',-9,-3.96,-3,4.2);r.rotation.set(.28,-.3,-.34);
 ball(null,'#dc5558',8,-3,4.3,1.9,1.9,1.9);
 m.pilotes=O.oy.map((p,i)=>{
  const g=new T.Group(),c=m.forma(O,i);O.sahne.add(g);
  const corps=par(g,new T.ConeGeometry(.48,1.74,7),beyaz,0,.11,-.19);corps.rotation.x=-Math.PI/2;
  ball(g,c,0,.21,.03,.33,.29,.69);ball(g,ink,0,.39,-.08,.25,.24,.41);
  ball(g,buz,0,.49,-.14,.19,.15,.32,.42);
  const jet=[];
  for(let k of [-1,1]){
   const aile=box(g,c,k*.48,.1,.19,.82,.15,.5);aile.rotation.y=-k*.55;aile.rotation.z=k*.19;
   box(g,beyaz,k*.79,.17,.34,.19,.21,.86);
   box(g,ink,k*.79,.22,.6,.24,.21,.27);
   jet.push(ball(g,buz,k*.79,.15,.98,.078,.1,.37,.78))
  }
  const shield=ball(g,buz,0,.12,0,1.12,.93,1.12,.32);
  shield.material.transparent=true;shield.material.opacity=.27;shield.material.depthWrite=false;
  const aura=ring(g,altin,0,0,0,1.16);aura.rotation.x=Math.PI/2;
  if(i===O.ben){const f=ring(g,altin,0,0,0,1.03);f.rotation.x=Math.PI/2;f.scale.y=1.12}
  const label=etiket(O,g,i,1.36);label.scale.set(1.62,.405,1);
  return {g,jet,shield,aura,label}
 });
 m.enemies=Array.from({length:20},(_,i)=>{
  const g=new T.Group();O.sahne.add(g);
  ball(g,i%2?mor:ates,0,.18,0,.59,.36,.5);
  ball(g,ink,0,.39,.11,.43,.18,.31);
  for(let j of [-1,1]){
   ball(g,altin,j*.18,.542,.16,.07,.062,.08,.66);
   box(g,plak,j*.49,.09,.1,.16,.24,.72).rotation.y=-j*.53
  }return g
 });
 const boss=m.boss=new T.Group();O.sahne.add(boss);
 ball(boss,ink,0,.29,0,2.33,.85,1.37);
 ball(boss,plak,0,.65,0,1.87,.64,1.14);
 const core=m.core=ball(boss,ates,0,1.1,.29,.68,.54,.68,.55);
 const anneau=m.orbite=ring(boss,altin,0,1.18,.27,.85,.65);anneau.rotation.x=1.12;
 m.blind=[];
 for(let k of [-1,1]){
  const a=new T.Group();boss.add(a);a.position.set(k*1.64,.45,.32);m.blind.push(a);
  for(let j=0;j<3;j++)box(a,j%2?ink:mor,k*(.24+j*.34),.07,-.58+j*.15,.42,.52,2-j*.19).rotation.y=k*.37;
  ball(a,ates,0,.2,0,.64,.59,.69);
  ball(a,altin,0,.54,.17,.46,.35,.45,.78);
  box(a,ink,0,.22,.87,.63,.62,.49);box(a,ates,0,.29,1.11,.39,.36,.12,.87)
 }
 m.beam=box(null,'#ff2455',0,.15,0,2.8,.08,15,.47);
 m.beam.material.transparent=true;m.beam.material.depthWrite=false;
 m.pulses=[];m.eclats=[];
 m.formeTir=i=>i<0?ball(null,ates,0,0,0,.166,.17,.21,.91):box(null,buz,0,0,0,.09,.1,.58,.68);
 m.formeFx=()=>{const r=ring(null,altin,0,0,0,.41);r.rotation.x=Math.PI/2;return r}
}

function espace(O,dt){
 const t=O.t;
 this.pilotes.forEach(({g,jet,shield,aura,label},i)=>{
  const p=this.pilot[i],[x,z]=this.konum(O,i,p.x,p.y,dt);
  g.rotation.z=kis((g.position.x-X(x))*1.25,-.55,.55);g.position.set(X(x),.22+.053*cos(t*5+i),Z(z));
  g.visible=p.h<=0||Math.floor(t*14)%3!==0;
  shield.visible=p.s>0;aura.visible=p.e>=10;label.visible=i===O.ben||O.n<=4;
  jet.forEach(b=>b.scale.z=.41+.12*sin(t*32+i))
 });
 this.enemies.forEach((g,i)=>{
  const d=this.dus[i];g.visible=!!d&&!d.b;
  if(g.visible){g.position.set(X(d.x),.16,Z(d.y));g.rotation.y=sin(t*3+i)*.21}
 });
 this.boss.visible=this.dalga===4&&!!this.dus.length&&this.hp>0;
 if(this.boss.visible){
  const d=this.dus[0];this.boss.position.set(X(d.x),.11,Z(d.y));
  this.blind.forEach((b,i)=>{b.visible=this.bouclier[i]>0;b.rotation.z=.11*sin(t*5+i*3.14)});
  this.orbite.rotation.y=.38*cos(t*4);this.core.scale.setScalar((this.hp<this.ilk/2?.75:.59)+.09*sin(t*11))
 }
 this.beam.visible=this.lazer>0;this.beam.position.set(X(this.lazerX),.14,0);
 this.beam.material.opacity=this.lazer<.45?.9:.18+.08*sin(t*25);
 for(const e of this.pulses)if(e)e.visible=false;
 this.mermi.forEach((b,j)=>{
  const i=j*2+(b.i<0?0:1),e=this.pulses[i]||(this.pulses[i]=this.formeTir(b.i));e.visible=true;e.position.set(X(b.x),.38,Z(b.y));
  if(b.i>=0)e.material.color.set(this.forma(O,b.i)).convertSRGBToLinear()
 });
 for(const r of this.eclats)r.visible=false;
 this.fx.forEach((f,i)=>{
  const e=this.eclats[i]||(this.eclats[i]=this.formeFx());e.visible=f.t<.42;e.position.set(X(f.x),.47,Z(f.y));
  e.material.color.set(f.k===1?beyaz:f.k===2?altin:buz).convertSRGBToLinear();e.scale.setScalar(.18+f.t*(f.k===1?3:f.k===2?8:22))
 })
}
function demo(i){return(c,t)=>{
 const f=sin(t*3)*65;
 for(let j=0;j<40;j++)daire(c,j*79%320,(j*33+t*40)%180,1,buz);
 if(i===2)dusman(c,160,57,t,true,.8);else for(let j=0;j<3;j++)dusman(c,85+j*75,45+sin(t*3+j)*12,t,false);
 for(let j=0;j<3;j++){c.fillStyle=i===1?altin:buz;c.fillRect(159+f,136-(t*180+j*40)%120,4,16)}
 if(i===1){c.strokeStyle=buz;c.lineWidth=3;c.beginPath();c.arc(160+f,145,30,0,7);c.stroke()}
 gemi(c,160+f,145,ates,t)
}}
oyun({
 ...ucBoyut,cizimKur:filo,id:'nova',ad:'Gece Filosu',alt:'Dalgaları aş, dev Güneş Yutan’ı indir',renk:'#7056ef',renk2:'#52e2fa',sure:75,
 tuslar:[['WASD','Uç'],['Boşluk','Kalkan'],['E','Nova']],tusAd:['Kalkan','Nova','',''],hareketAd:'Uç',
 kurallar:[
 kart('Filoyu dağıt','WASD ile uç. Lazerin otomatik ateş eder. Her isabet puan.',demo(0)),
 kart('Kalkan ve Nova','Boşluk ile mermiyi geri yansıt. 10 isabette E ile tüm düşman mermilerini sil.',demo(1)),
 kart('Güneş Yutan','Önce iki altın motoru kır. Sonra çekirdeği vur. Kırmızı çizgiden kaç!',demo(2))],
 hazirla(O){
   this.bouclier=[4+O.n*2,4+O.n*2];this.pilot=Array.from({length:O.n},(_,i)=>({x:500+(i-(O.n-1)/2)*90,y:520+(i%2)*40,k:0,s:0,e:0,h:0,n:0,a:0}));
   this.mermi=[];this.dus=[];this.fx=[];this.idno=0;this.dalga=0;this.at=0;this.lazer=-1;this.an=0;this.lazerX=0;
   this.hp=R(40+O.n*29);this.ilk=this.hp;this.yeni=.2
 },
 bot(O,p){
   const a=this.pilot[p.i],t=O.t,g=p.gir;
   let x=this.dus.reduce((r,d)=>Math.abs(d.x-a.x)<Math.abs(r.x-a.x)?d:r,{x:220+p.i*81}).x;
   if(this.dalga===4)x=500+sin((t-42+.39)*.8)*264+(this.bouclier[0]>0?-61:this.bouclier[1]>0?61:0);
   let m=this.mermi.find(b=>b.i<0&&b.y<a.y&&b.y>a.y-98&&Math.abs(b.x-a.x)<30);
   if(this.lazer>0&&Math.abs(a.x-this.lazerX)<110)x=a.x+(a.x>this.lazerX?140:-140);
   g.x=kis((x+sin(t+p.i)*55-a.x)/75,-1,1);g.z=kis((490+55*sin(t*1.2+p.i)-a.y)/60,-1,1);
   g.zip=m&&p.z.bec>.5?1:0;g.it=a.e>=10?1:0
 },
 pat(x,y,k){this.fx.push({x,y,k,t:0})},
 hasar(d,i,n,cote){
   if(d.h<=0)return; if(d.b&&this.bouclier.some(x=>x>0)){const k=cote??(this.pilot[i].x>d.x?1:0);if(this.bouclier[k]>0){this.puan[i]+=Math.min(n,this.bouclier[k])*2;this.bouclier[k]=Math.max(0,this.bouclier[k]-n);if(!this.bouclier[k])this.pat(d.x+(k?65:-65),d.y,2)}return}
   this.puan[i]+=Math.min(d.h,n)*2;d.h-=n;
   if(d.b)this.hp=Math.max(0,d.h);
   if(d.h<=0){
     this.puan[i]+=d.b?15:4;this.pat(d.x,d.y,2);
     if(d.b)this.sonAn=this.an+1.5
   }
 },
 oynat(O,dt){
   const t=this.an=O.t;
   if(this.sonAn&&t>this.sonAn)this.tamam=true;
   if(t>42&&this.dalga<4){
     this.dalga=4;this.dus=[{x:500,y:116,h:this.hp,b:1,id:++this.idno}];this.mermi=[];this.at=43;this.yeni=45
   }else if(t<42&&this.dalga<3&&t>=this.dalga*14+.1){
     this.dalga++;this.dus=[];
     const N=7+Math.min(3,O.n);
     for(let i=0;i<N*2;i++)this.dus.push({x:0,y:0,u:(i%N+.5)*820/N+90,v:74+Math.floor(i/N)*85,h:2+Math.floor(O.n/3),id:++this.idno});
     this.at=t+.95
   }
   const tir=(x,y,v,w,i)=>this.mermi.push({x,y,v,w,i,id:++this.idno});
   const sert=this.hp<=this.ilk*.5;
   for(let d of this.dus){
     d.x=d.b?500+sin((t-42)*.8)*264:d.u+sin(t*(.85+this.dalga*.32)+d.v)*57;
     d.y=d.b?116+sin(t*3)*16:d.v+cos(t*2+d.id*.74)*24+(this.dalga===3?52:22)*(1+sin(t*.8))
   }
   if(this.dus.length&&t>this.at){
     if(this.dalga===4){
       let d=this.dus[0];
       for(let i=-3;i<=3;i++){let a=i*.3+sin(t*3)*.36;tir(d.x,d.y+26,205*sin(a),234*cos(a),-1)}
       this.at=t+(sert?.48:.82)
     }else{
       for(let i=0;i<this.dalga+1;i++){
         let d=this.dus[Math.floor(O.sans()*this.dus.length)];
         tir(d.x,d.y,55*sin(t+d.id),168+this.dalga*28,-1)
       }
       this.at=t+.82
     }
   }
   this.lazer-=dt;
   if(this.dalga===4&&t>this.yeni&&this.hp){
     this.yeni=t+(sert?3:5);this.lazer=1.55;
     this.lazerX=this.pilot[Math.floor(O.sans()*O.n)].x
   }
   for(let p of O.oy){
     const a=this.pilot[p.i],g=p.gir;a.k-=dt;a.s-=dt;a.h-=dt;a.n-=dt;a.a-=dt;
     a.x=kis(a.x+g.x*350*dt,37,963);a.y=kis(a.y+g.z*350*dt,316,596);
     if(g.zip&&a.k<=0){a.k=4.6;a.s=1.16}
     if(g.it&&a.e>=10){
       a.e=0;a.n=.48;this.pat(a.x,a.y,3);this.mermi=this.mermi.filter(b=>b.i>=0);
       for(const d of this.dus)if(d.b||Math.abs(d.x-a.x)<180)this.hasar(d,p.i,d.b?6:2)
     }
     if(a.a<=0&&a.h<.55){tir(a.x,a.y-23,0,-745,p.i);a.a=.15}
     if(this.lazer>0&&this.lazer<.45&&Math.abs(a.x-this.lazerX)<56)this.vur(a,p.i)
   }
   this.mermi=this.mermi.filter(b=>{
     b.x+=b.v*dt;b.y+=b.w*dt;
     if(b.y<12||b.y>630||b.x<0||b.x>1000)return false;
     if(b.i<0){
       for(let i=0;i<O.n;i++){const a=this.pilot[i];if(hypot(a.x-b.x,a.y-b.y)<(a.s>0?40:21)){if(a.s>0){b.i=i;b.v*=-.6;b.w=-692;a.e=Math.min(10,a.e+2);this.puan[i]++;this.pat(b.x,b.y,1);return true}this.vur(a,i);return false}}
     }else for(let d of this.dus)if(d.h>0&&Math.abs(d.x-b.x)<(d.b?90:26)&&Math.abs(d.y-b.y)<(d.b?45:22)){
       this.pat(b.x,b.y,1);if(d.b&&this.bouclier.some(x=>x>0)&&Math.abs(d.x-b.x)<29)return false;this.hasar(d,b.i,1,b.x>d.x?1:0);let p=this.pilot[b.i];p.e=Math.min(10,p.e+1);return false
     }
     return true
   });
   this.fx=this.fx.filter(f=>(f.t+=dt)<.52);this.dus=this.dus.filter(d=>d.h>0)
 },
 vur(a,i){if(a.s>0||a.h>0)return;a.h=1.1;this.puan[i]=Math.max(0,this.puan[i]-4);this.pat(a.x,a.y,2)},
 paket(){
   return [this.dalga,this.hp,this.lazerX,R(this.lazer*100),this.pilot.map(p=>[R(p.x),R(p.y),R(p.s*10),R(p.k*10),p.e,R(p.h*10),R(p.n*10)]),
   this.dus.map(d=>[d.id,R(d.x),R(d.y)]),this.mermi.map(b=>[b.id,R(b.x),R(b.y),b.i]),this.fx.map(f=>[R(f.x),R(f.y),f.k,R(f.t*100)]),this.bouclier.slice()]
 },
 al(O,q){
   this.bouclier=q[8];this.dalga=q[0];this.hp=q[1];this.lazerX=q[2];this.lazer=q[3]/100;
   this.pilot=q[4].map(([x,y,s,k,e,h,n])=>({x,y,s:s/10,k:k/10,e,h:h/10,n:n/10}));
   this.dus=q[5].map(([id,x,y])=>({id,x,y,b:this.dalga===4}));
   this.mermi=q[6].map(([id,x,y,i])=>({id,x,y,i}));
   this.fx=q[7].map(([x,y,k,t])=>({x,y,k,t:t/100}))
 },
 kare:espace,
 kam(O,c){const d=Math.max(24.8,37/c.aspect);c.fov=44;c.updateProjectionMatrix();c.position.set(-2,d*.948,d*.32);c.lookAt(-2,0,.2)},
 bilgi(O,i){
  const a=this.pilot[i],u=this.bouclier,b=this.dalga===4;
  return [b?(!this.hp?'FİLO KURTULDU':u[0]+u[1]>0?'KANATLARI KIR   '+u.join('  /  '):'GÜNEŞ YUTAN  '+Math.ceil(this.hp*100/this.ilk)+'%'):'DALGA  '+Math.max(this.dalga,1)+' / 3   •   '+this.dus.length+' hedef',this.lazer>0?'Kırmızı hattan çık!':(a.s>0?'YANSIT!':a.k>0?'Kalkan '+Math.ceil(a.k)+' sn':'Boşluk  •  Kalkan')+'     '+(a.e>=10?'E  •  NOVA':a.e+' / 10  NOVA'),b?this.hp/this.ilk:a.e/10,b?ates:buz]
 }
})
})(typeof window==='undefined'?globalThis:window);