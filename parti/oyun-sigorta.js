/* Sigorta Attı • kurucu nişanı kilitler, bütün ekranlar aynı şeritleri gösterir. */
(function(G){
'use strict';
const {PK,THREE:T}=G,{kart,dogum,puanVer,puanOlay,bitis,degerPuan,ag,TUS,renkI}=PK.yeni;
const buz='#56fbf3',ates='#ff5867',altin='#ffcf49',mor='#aa87ff', PI=Math.PI;
const kisa=x=>PK.kis(Math.round(x/2),-3,3)*2;
function kartCiz(i){return(c,w,h,t,u,Q,z)=>{
 const x=w*.7, y=h*.42;
 Q.k(c,x-44,y-35,88,70,10,'#28254a');
 for(let j=-2;j<3;j++)for(let k=-2;k<3;k++)Q.k(c,x+j*16-7,y+k*12-5,14,10,2,j===0||k===0?(u>.6?ates:altin):'#565482');
 Q.y(c,x+(i===1?24:0),y+(i===1?16:0),6,buz);if(u>.69)Q.vurus(c,x,y,20)
}}
function panel(h,S,el){
 const d=el('div','pk-akim','',h);
 d.style.cssText='position:absolute;top:3%;left:77%;translate:-50% 0;background:#171435ec;border:2px solid #7dfaf2;border-radius:18px;padding:6px 15px;color:white;font-weight:900;font-size:clamp(13px,2.4vh,20px);white-space:nowrap'
}
function guc(t){return t<38?1:1.24}
PK.oyun({
 id:'sigorta',ad:'Sigorta Attı',alt:'Nişanı bırak, son anda zıpla',renk:'#ff6452',renk2:'#8a63dc',sure:59,ortam:'gece',tuslar:TUS,
 kamera:{yon:[0,1.65,1],min:22,max:29,fov:41,h:[0,.25,0]},
 kurallar:[
  kart('Sıra kimde?', 'Altın işaret seni izliyorsa rakiplerle aynı hizaya gel.',kartCiz(0)),
  kart('Kırmızıda kaç', 'Şeritler kilitlenince yana kaç ya da akımın üstünden zıpla.',kartCiz(1),'zipla'),
  kart('Çifte tuzak', 'Kaçış 1, akımın üzerinden atlamak 2 puan. İşaretliyken her isabet 2 puan.',kartCiz(2),'it')],
 dogum:dogum(5.2),
 kur(O){
  this.puan=Array(O.n).fill(0);this.sira=PK.zar(O.tohum).kar(Array.from({length:O.n},(_,i)=>i));
  this.n=0;this.kilit=null;this.vakit=3.3;this.cak=-1;this.son=[0,0];
  const a=O.parca('sabit');
  a._c(G.RAPIER.ColliderDesc.cuboid(7,.5,7),{p:[0,-.5,0]});
  if(a.y){
   const y=a.y;
   y.kutu([14.16,1,14.16],'#272349',{p:[0,-.65,0],r:.22});
   for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
    y.kutu([1.955,.3,1.955],(i+j)%2?'#464472':'#555384',{p:[i*2,-.15,j*2],r:.095});
    for(let k of [-1,1])y.sil(.063,.022,'#afbdd6',{p:[i*2+k*.75,0,j*2+k*.75],seg:6})
   }
   for(let k of [-1,1]){
    for(let v of [0,1]){
     const pos=(l,h,r)=>v?[k*r,h,l]:[l,h,k*r];
     for(let j=-3;j<=3;j++){
      y.kutu(v?[.21,.12,1.48]:[1.48,.12,.21],j%2?buz:mor,{p:pos(j*2,-.08,7.06),isi:.74,r:.045});
      y.kutu(v?[.34,.54,1.97]:[1.97,.54,.34],'#262040',{p:pos(j*2,-.46,7.14),r:.055});
     }
    }
    for(let z of [-6.7,0,6.7]){
     const x=k*8.18;
     y.sil(.64,2,'#21284b',{p:[x,-.09,z],seg:12});
     for(let j=0;j<4;j++)y.sil(.5-j*.044,.14,j%2?mor:buz,{p:[x,.99+j*.22,z],seg:16,isi:.45});
     y.kure(.34,'#ffe875',{p:[x,1.95,z],isi:.76});
    }
   }
  }
  a.bitir();if(!O.sahne)return;
  this.bar=[0,1].map(i=>{
   const g=ag(O,new T.BoxGeometry(i?14:2,.035,i?2:14),altin,{transparent:true,opacity:.45,depthWrite:false});
   const f=ag(O,new T.BoxGeometry(i?14:.09,.08,i?.09:14),buz,{emissive:new T.Color(.12,.6,.8)});
   g.castShadow=f.castShadow=false;return {g,f}
  });
  this.halka=ag(O,new T.TorusGeometry(.84,.062,8,36),altin,{emissive:new T.Color(.62,.32,0)});this.halka.rotation.x=PI/2;
  this.ok=ag(O,new T.ConeGeometry(.29,.44,6),altin,{emissive:new T.Color(.63,.27,.01)});this.ok.rotation.z=PI;
 },
 sahip(){return this.sira[this.n%this.sira.length]},
 iz(O){
  if(this.kilit)return this.kilit;
  const p=O.oy[this.sahip()];
  return [kisa(p.p.x),kisa(p.p.z)]
 },
 hakem(O){
  for(const p of O.oy)if(!p.gizli&&p.p.y<-2)O.dogur(p,.55,p.dogum);
  if(this.vakit<=this.sure&&!this.kilit&&O.t>=this.vakit-.96/guc(O.t))O.olay('kil',this.iz(O),true);
  if(this.kilit&&O.t>=this.vakit){
   const [x,z]=this.kilit,i=this.sahip(),vuran=[];
   for(const p of O.oy){
    if(p.gizli||p.p.y<.27||Math.max(Math.abs(p.p.x),Math.abs(p.p.z))>7.18)continue;
    const risk=Math.min(Math.abs(p.p.x-x),Math.abs(p.p.z-z))<=1;
    if(!risk||p.p.y>1.48){puanVer(O,this,p.i,risk?2:1);continue}
    vuran.push(p.i);O.darbe(p,-p.p.x*.35,5.4,-p.p.z*.35,2,.55)
   }
   const n=vuran.filter(j=>j!==i).length;
   if(n)puanVer(O,this,i,n*2);
   O.olay('akim',[this.n+1,this.vakit+3.25/guc(O.t),x,z,vuran,O.t],true)
  }
  bitis(O,this)
 },
 olay(O,k,d){
  if(k==='pv')puanOlay(O,this,d);
  if(k==='kil')this.kilit=d;
  if(k==='akim'){
   this.n=d[0];this.vakit=d[1];this.son=d.slice(2,4);this.cak=d[5];this.kilit=null;
   if(O.sahne&&Math.abs(O.t-this.cak)<.6){
    PK.ses('vur',.55);
    for(const i of d[4]){const p=O.oy[i];O.efekt.sac(p.p.x,.7,p.p.z,14,[buz,'#ffffff',mor],1.25)}
   }
  }
 },
 bot(O,p,dt){
  const q=PK.B.yakin(O,p),k=this.vakit-O.t,[x,z]=this.iz(O),a=p.z;
  if(!q||p.gizli)return;
  if(this.kilit){
   if(a.tepkiNo!==this.n){a.tepkiNo=this.n;a.bas=O.t+.14+.38*(1-a.bec)+O.sans()*.21;a.risk=O.sans()<.54}
   if(O.t<a.bas)return;
   if(a.risk&&Math.min(Math.abs(p.p.x-x),Math.abs(p.p.z-z))<=1){PK.B.dur(p);if(k<.31&&k>.13&&O.sans()<dt*(5+10*a.bec))PK.B.zip(p);return}
   const kac=(s,u)=>PK.kis(u+(s>u?1:-1)*(Math.abs(u)===6?0:2),-5.6,5.6);
   const git=(s,u)=>Math.abs(s-u)>1.3?s:(Math.abs(u)===6?u*.6:kac(s,u));
   PK.B.git(p,git(p.p.x,x),git(p.p.z,z),1,O);
   if(k<.31&&k>.14&&a.bec>.62&&O.sans()<dt*10)PK.B.zip(p)
  }else if(p.i===this.sahip()){
   PK.B.git(p,q.p.x,q.p.z,.87,O);if(a.yd<1.33&&O.sans()<dt*1.5)PK.B.it(p)
  }else{
   const r=O.oy[this.sahip()],u=O.t*.64+p.i*2.39;
   PK.B.git(p,4.7*Math.sin(u)-r.p.x*.1,4.3*Math.cos(u)-r.p.z*.1,.65,O);
   if(a.yd<1.44&&O.sans()<dt*1.7)PK.B.it(p)
  }
 },
 kare(O){
  const pat=O.t-this.cak<.25,[x,z]=pat?this.son:this.iz(O);
  const p=O.oy[this.sahip()],ton=pat?buz:this.kilit?ates:altin;
  this.bar.forEach(({g,f},j)=>{
   g.position.set(j?0:x,.042+j*.012,j?z:0);g.material.color.set(ton).convertSRGBToLinear();
   g.material.opacity=pat?.93:this.kilit?.53+.14*Math.sin(O.t*29):.31;
   f.visible=pat||!!this.kilit;f.position.copy(g.position);f.position.y=pat?.4:.1;f.scale.y=pat?7:.6
  });
  this.ok.visible=this.halka.visible=!p.gizli&&!pat;
  this.halka.position.set(p.R.x,.12,p.R.z);this.ok.position.set(p.R.x,p.R.y+1.54+.1*Math.sin(O.t*6),p.R.z)
 },
 hudKur:panel,hudKare(O,dt,h){
  const m=O.mod,b=h.querySelector('.pk-akim'),i=m.sahip(),sn=Math.max(0,m.vakit-O.t).toFixed(1).replace('.',',');
  b.style.borderColor=m.kilit?ates:altin;
  b.textContent=m.vakit>m.sure?'Devre kapandı':(m.kilit?'Akım geliyor':i===O.ben?'İşaret sende':O.oy[i].ad+' hedefte')+'  ·  '+sn+' sn'
 },deger:degerPuan
})
})(typeof window==='undefined'?globalThis:window);
