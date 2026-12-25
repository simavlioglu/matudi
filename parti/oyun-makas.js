/* Trafik Amiri. Her makinistin masası aynı trenleri aynı sırada alır.
   Kurucu seçimleri ve erken çıkış bonusunu yayınlar. */
(function(G){
'use strict';
const {PK,THREE:T}=G,{puanOlay,puanVer,degerPuan,bitis}=PK.yeni;
const RENK=['#f65955','#238fdf','#ffbd24'],ISIM=['Kiraz','Dalga','Güneş'],SIMGE=['●','◆','▲'],TUS=['A','S','D'];
const krem='#fff2cd',mavi='#20334f',beyaz='#ffffff',cim='#91cc85',kahve='#815445',mentol='#64ffcc';
const {PI,sin,cos}=Math,kes=v=>PK.kis(v,0,1);
const sec=g=>Math.abs(g.x)>.32?(g.x<0?0:2):Math.abs(g.z)>.32?1:-1;
function program(seed){
 const s=PK.zar(seed),q=[];let t=0,a=[0,1,2];
 for(let i=0;i<22;i++){
  if(i&&i%4===0){
   const j=s()<.5?1:2;a=[a[j],a[(j+1)%3],a[(j+2)%3]]
  }
  const hedef=Math.floor(s()*3),bek=2.42-i*.056;
  q.push({t,hedef,hat:a.indexOf(hedef),a,kilit:t+bek,bit:t+bek+.98});
  t+=bek+.98
 }
 return q
}
function yol(h,u){
 const s=kes(u);return [(h-1)*5.1*s*s*(3-2*s),.42,.9-6.65*s]
}
function afis(O,gen,boy,x,y,z){
 const v=document.createElement('canvas');v.width=512;v.height=218;
 const c=v.getContext('2d'),d=new T.CanvasTexture(v);d.encoding=T.sRGBEncoding;
 const k=new T.Mesh(new T.PlaneGeometry(gen,boy),new T.MeshBasicMaterial({map:d,transparent:true,depthWrite:false}));
 O.sahne.add(k);k.position.set(x,y,z);k.rotation.x=-.68;
 let son='';
 return (sim,ad,r,acik)=>{
  const s=sim+ad+r+acik;if(son===s)return;son=s;c.clearRect(0,0,512,218);
  c.beginPath();c.roundRect(8,8,496,202,42);c.fillStyle=mavi;c.fill();c.lineWidth=14;c.strokeStyle=acik?mentol:'#fff2cd';c.stroke();
  c.fillStyle=r;c.beginPath();c.roundRect(26,29,155,155,35);c.fill();
  c.textAlign='center';c.fillStyle=beyaz;c.font='900 94px Arial';c.fillText(sim,104,139);
  c.font='900 64px Arial';c.fillText(ad,335,134,283);d.needsUpdate=true
 }
}
function masa(O,m){
 const a=O.parca('sabit'),y=a.y;
 y.kutu([21,.95,17.4],kahve,{p:[0,-.58,.5],r:.44});
 y.kutu([20.9,.32,17.3],cim,{p:[0,-.11,.5],r:.23});
 // Tahta traversler, makas rayları ve üç renkli peron.
 function ray(p,q){
  const dx=q[0]-p[0],dz=q[2]-p[2],l=Math.hypot(dx,dz),x=(q[0]+p[0])/2,z=(q[2]+p[2])/2;
  const r=PK.eul(0,Math.atan2(dx,dz),0);
  y.kutu([1.28,.08,.21],kahve,{p:[x,.086,z],q:r,r:.025});
  for(const k of [-1,1])y.kutu([.108,.11,l+.08],'#64717f',{p:[x+k*.38*dz/l,.16,z-k*.38*dx/l],q:r,r:.02})
 }
 for(let i=0;i<14;i++)ray([0,0,.9+i*.58],[0,0,.9+(i+1)*.58]);
 m.panel=[];
 for(let i=0;i<3;i++){
  for(let j=0;j<18;j++)ray(yol(i,j/18),yol(i,(j+1)/18));
  const x=(i-1)*5.1;
  y.kutu([4.4,.37,2],krem,{p:[x,.19,-6.53],r:.1});
  for(let k of [-1,1])y.kutu([.26,1.6,.26],kahve,{p:[x+k*1.4,1.1,-6.75]});
  y.kutu([4.1,.3,1.5],'#476488',{p:[x,1.88,-7],r:.17});
  m.panel.push(afis(O,3.63,1.55,x,2.57,-5.53));
  y.sil(.68,.13,mavi,{p:[x,.13,-4.8],seg:20})
 }
 const r=PK.zar(348);
 for(let i=0;i<33;i++){
  const x=(i%2?1:-1)*r.ar(7.5,9.86),z=r.ar(-7.1,8),h=r.ar(.63,1.23);
  y.sil(.12,h,kahve,{p:[x,h*.5,z],seg:7});
  y.sil([.06,.73*h],1.8*h,i%3?'#25877a':'#56ab5d',{p:[x,h*1.25,z],seg:9,r:.08});
  y.sil([.02,.52*h],1.1*h,'#87d277',{p:[x,h*1.82,z],seg:9})
 }
 for(const k of [-1,1]){
  y.kutu([4.55,.036,3.3],'#55c8d4',{p:[4.8*k,.065,5.9],r:.08});
  for(let j=0;j<6;j++)y.kutu([r.ar(.46,1.25),.018,.06],beyaz,{p:[k*r.ar(3.2,6.1),.09,4.68+.43*j]});
  for(let i=0;i<20;i++)y.kure(.085,i%2?krem:'#ff7995',{p:[k*r.ar(2.8,6.92),.14,r.ar(1,3.95)]})
 }
 a.bitir();
 const v=new PK.Yapi();
 v.kutu([1.36,.48,2.2],'#263049',{p:[0,.25,0],r:.11});
 v.kutu([1.28,.88,.97],mercan(),{p:[0,.94,.5],r:.13});
 v.kutu([1.47,.14,1.19],mavi,{p:[0,1.44,.5],r:.06});
 v.kutu([1.32,.48,.51],'#baf7ff',{p:[0,1.01,.53],r:.055});
 v.sil(.52,1.25,'#f65648',{p:[0,.76,-.42],q:PK.eul(PI/2,0,0),seg:20});
 v.sil(.22,.48,mavi,{p:[0,1.38,-.68],seg:14});
 for(let k of [-1,1])for(let i=0;i<3;i++)v.sil(.293,.15,altin(),{p:[k*.69,.14,-.72+i*.72],q:PK.eul(0,0,PI/2),seg:14});
 m.tren=v.mesh();O.sahne.add(m.tren);
 m.yuk=afis(O,2.35,1.02,0,0,0);
 m.yukMesh=O.sahne.children.at(-1);
 m.hat=[0,1,2].map(i=>{
  const nesne=PK.yeni.ag(O,new T.TorusGeometry(.76,.11,7,36),mentol,{emissive:new T.Color(.14,.48,.25)});
  nesne.rotation.x=PI/2;nesne.position.set((i-1)*5.1,.27,-4.76);return nesne
 });
 m.duman=Array.from({length:5},()=>PK.yeni.ag(O,new T.SphereGeometry(.19,9,7),krem,{transparent:true,opacity:.64,depthWrite:false}))
}
function mercan(){return '#f66344'}
function altin(){return '#ffc854'}
function kart(b,y,j){
 return {b,y,ciz(c,w,h,t){
  c.save();c.scale(w/320,h/180);c.fillStyle='#85bb95';c.fillRect(0,0,320,180);
  for(let i=0;i<3;i++){
   c.beginPath();c.moveTo(160,180);c.lineTo(160,118);c.lineTo(58+i*102,43);c.lineWidth=15;c.strokeStyle='#435465';c.stroke();
   c.lineWidth=6;c.strokeStyle=krem;c.setLineDash([3,7]);c.stroke();c.setLineDash([]);
   c.fillStyle=RENK[(i+j)%3];c.beginPath();c.roundRect(19+i*102,8,78,45,12);c.fill();
   c.font='900 23px Arial';c.textAlign='center';c.fillStyle='#fff';c.fillText(SIMGE[(i+j)%3]+' '+TUS[i],58+i*102,39)
  }
  const u=t%2/2;c.fillStyle=mavi;c.beginPath();c.roundRect(139+(j-1)*Math.max(0,u-.5)*196,156-106*u,42,42,9);c.fill();
  c.fillStyle='#fff';c.fillText(SIMGE[(2*j)%3],160+(j-1)*Math.max(0,u-.5)*196,185-106*u);c.restore()
 }}
}
PK.oyun({
 id:'makas',ad:'Trafik Amiri',alt:'Treni yönlendir, erken çıkışla seriyi büyüt',renk:'#29878f',renk2:'#ed9954',sure:62.2,ortam:'seker',
 masaOyunu:true,tekAktor:true,oturur:true,hareketAd:'Ray seç',tuslar:[['A S D','Sol • orta • sağ'],['Boşluk','Ekspres']],tusAd:['Ekspres','','',''],
 kamera:{yon:[0,1.28,1],min:20,max:30,fov:42,h:[0,0,0]},
 kurallar:[
  kart('İşareti eşleştir','Trenin üzerindeki şekli bul. A sol, S orta, D sağ peronu seçer.',0),
  kart('Ekspres gönder','Doğru hat 3 puan. Süre dolmadan Boşluk ile kilitle, 2 puan daha kazan.',1),
  kart('Peronlar değişiyor','Her dört trende tabelalar değişir. Üç doğru üst üste gelirse 3 puan daha alırsın.',2)
 ],
 dogum:(O,i)=>[i*2-7,0,0,0],
 kur(O){
  this.puan=Array(O.n).fill(0);this.plan=program(O.tohum);this.no=0;
  this.secim=Array(O.n).fill(-1);this.ek=Array(O.n).fill(false);this.seri=Array(O.n).fill(0);
  this.basili=Array(O.n).fill(false);this.karar=null;this.yerel=-1;this.ekYerel=false;
  if(O.sahne)masa(O,this)
 },
 basla(O){for(const p of O.oy){p.gizli=true;p.b.setEnabled(false)}},
 sabitKamera:true,kam(O,c){c.fov=42;c.updateProjectionMatrix();const d=Math.max(23.4,29.6/c.aspect);c.position.set(-.8,.84*d,.565*d);c.lookAt(-.8,.44,.44);return true},
 adim(O){
  const p=O.oy[O.ben];if(!p||p.bot||this.karar||this.ekYerel)return;
  const q=this.plan[this.no];if(!q)return;
  const i=sec(p.gir);if(i>=0)this.yerel=i;
  if(p.gir.zip&&!this.tus&&O.t<q.kilit-.46&&this.yerel>=0)this.ekYerel=true;
  this.tus=p.gir.zip
 },
 bot(O,p){
  const g=p.gir,a=p.z,q=this.plan[this.no];g.zip=0;g.x=g.z=0;if(!q)return;
  if(a.no!==this.no){
   a.no=this.no;a.an=q.t+.43+O.sans()*.45+.6*(1-a.bec);
   a.hedef=O.sans()<.52+.46*a.bec?q.hat:(q.hat+1+(p.i%2))%3;a.hiz=O.sans()<a.bec*.69
  }
  if(O.t>a.an){g.x=a.hedef-1;g.z=a.hedef===1?1:0;g.zip=a.hiz?1:0}
 },
 hakem(O){
  const q=this.plan[this.no];
  if(!q){O.bitti=PK.sirala(O.oy.map(p=>p.i),i=>this.puan[i]);return}
  if(!this.karar){
   O.oy.forEach((p,i)=>{
    const s=sec(p.gir);
    if(!this.ek[i]){
     if(s>=0)this.secim[i]=s;
     if(p.gir.zip&&!this.basili[i]&&this.secim[i]>=0&&O.t<=q.kilit-.4)this.ek[i]=true
    }
    this.basili[i]=p.gir.zip
   });
   if(O.t>=q.kilit){
    for(let i=0;i<O.n;i++){
     if(this.secim[i]===q.hat){
      this.seri[i]++;puanVer(O,this,i,3+(this.ek[i]?2:0)+(this.seri[i]%3===0?3:0))
     }else this.seri[i]=0
    }
    O.olay('hat',[this.no,this.secim.slice(),this.ek.slice(),this.seri.slice()],true)
   }
  }
  if(O.t>=q.bit)O.olay('tren',this.no+1,true);
  bitis(O,this)
 },
 olay(O,k,d){
  if(k==='pv')puanOlay(O,this,d);
  if(k==='hat'){
    this.no=d[0];this.karar=d[1];this.ek=d[2];this.seri=d[3];
    if(O.sahne&&this.karar[O.ben]!==this.plan[this.no].hat)PK.ses('vur',.4)
  }
  if(k==='tren'){
   this.no=d;this.karar=null;this.secim.fill(-1);this.ek.fill(false);this.yerel=-1;this.ekYerel=false;
   this.basili=O.oy.map(p=>!!p.gir.zip);this.tus=true
  }
 },
 deger:degerPuan,
 kare(O){
  const q=this.plan[this.no];if(!q)return;
  const i=O.ben||0,h=this.karar?this.karar[i]:this.yerel, g=O.t-q.kilit;
  for(let j=0;j<3;j++){
   const a=q.a[j];this.panel[j](SIMGE[a],TUS[j]+'  '+ISIM[a],RENK[a],j===h);this.hat[j].visible=h===j
  }
  const [x,y,z]=this.karar&&h>=0?yol(h,g/.98):[0,.42,.9+5.5*kes(-g/(q.kilit-q.t))];
  const t=this.tren;t.position.set(x,y,z);t.rotation.y=h<0?0:-(h-1)*.86*Math.sin(PI*kes(g/.98));
  this.yuk(SIMGE[q.hedef],ISIM[q.hedef],RENK[q.hedef],this.ekYerel);
  this.yukMesh.position.set(x,2.73,z+.2);this.yukMesh.visible=g<=.51;
  this.duman.forEach((b,j)=>{const u=(O.t*1.7+j/5)%1;b.position.set(x-.66*sin(t.rotation.y)+u*.44,2+u*1.3,z-.62+u);b.scale.setScalar(.43+u);b.material.opacity=.59*(1-u)})
 },
 hudKur(h,S,el){
  const p=el('div','pk-makas',null,h);
  p.style.cssText='position:absolute;right:2%;top:4%;background:#172b44ef;border:2px solid #f6db8a;color:white;font-size:clamp(13px,2.3vh,19px);padding:10px 16px;border-radius:16px;line-height:1.45;text-align:center;font-weight:900;white-space:pre-line'
 },
 hudKare(O,dt,h){
  const m=O.mod,i=O.ben||0,q=m.plan[m.no];if(!q)return;
  const s=m.karar?m.karar[i]===q.hat?'Doğru hat!':'Tren kaçtı':m.ekYerel?'Ekspres kilitli':q.kilit-O.t>.4?'Ekspres açık':'Son seçim';
  h.querySelector('.pk-makas').textContent='Tren '+(m.no+1)+' / 22  ·  Seri '+m.seri[i]+'\n'+s
 }
})
})(typeof window==='undefined'?globalThis:window);
