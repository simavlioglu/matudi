/* Kapsül Avı. Her oyuncunun üç hakkı ve yerel koleksiyonu var.
   Tur sonuçları salonda gösterilir. Para veya envanter değişmez. */
(function(B,T,M){
'use strict';
const X=3.95,Z=27.89, altin='#ffdc60', mercan='#ff6977', mint='#55f4da', gece='#192345';
const renkler=['#ff708e','#6af3ce','#af8eff','#ffb64c','#53c7ff','#ffeb69'];
const isim=['Çilek','Nane','Lavanta','Mandalina','Buz','Limon'];
const renk=c=>new T.Color(c).convertSRGBToLinear(), sin=Math.sin, cos=Math.cos;
const sinir=x=>Math.max(0,Math.min(1,x)), yum=x=>(x=sinir(x),x*x*(3-2*x));
let L,kabin,kanca,ip,halka,ray,yan,onk,reklam,kamera,pano,sol,metin,buton,album,birak,hedef,sec,eski=0;
let asama=0,t=0,hak=3,puan=0,x=0,z=0,rekor=0,koleksiyon=0,sonuc='',tut=0;
const toplar=[],parmak=[],mal=new Map(),geo=new Map(),duyuru=new Map();
function obje(tur,olcu,c,a,b,d,ust=kabin,isik=false){
 const id=tur+olcu,m=c+isik;
 if(!geo.has(id))geo.set(id,new T[tur+'Geometry'](...olcu));
 if(!mal.has(m))mal.set(m,isik?new T.MeshBasicMaterial({color:renk(c)}):new T.MeshStandardMaterial({color:renk(c),roughness:.4,metalness:.1}));
 const q=new T.Mesh(geo.get(id),mal.get(m));q.position.set(a,b,d);ust.add(q);return q
}
function kutu(w,h,l,c,...a){return obje('Box',[w,h,l],c,...a)}
function top(r,c,...a){return obje('Sphere',[r,20,14],c,...a)}
function cember(r,b,c,...a){const q=obje('Torus',[r,b,7,40],c,...a);q.rotation.x=Math.PI/2;return q}
function tabela(){
 const v=document.createElement('canvas');v.width=1024;v.height=194;const g=v.getContext('2d');
 g.fillStyle=gece;g.beginPath();g.roundRect(5,5,1014,184,70);g.fill();g.strokeStyle=altin;g.lineWidth=10;g.stroke();
 g.font='1000 105px Arial';g.fillStyle='#fff3c8';g.textAlign='center';g.fillText('KAPSÜL AVI',512,133);
 for(let a of [93,931]){g.fillStyle=mint;g.beginPath();g.arc(a,97,27,0,7);g.fill()}
 const d=new T.CanvasTexture(v);d.encoding=T.sRGBEncoding;
 reklam=new T.Mesh(new T.PlaneGeometry(2.52,.48),new T.MeshBasicMaterial({map:d,transparent:true}));
 reklam.position.set(0,2.63,-.82);reklam.rotation.y=Math.PI;kabin.add(reklam)
}
function kur(l){
 L=l;kabin=new T.Group();kabin.position.set(X,0,Z);L.sahne.add(kabin);
 B.engel.KUT.push([X-1.21,X+1.21,Z-1.03,Z+.95,2.9]);
 kutu(2.4,.81,1.91,gece,0,.405,0);kutu(2.45,.12,1.97,mercan,0,.78,0);
 kutu(2.35,.07,1.89,altin,0,.12,0,kabin,true);
 kutu(1.12,.35,.07,'#101128',0,.44,-.961);kutu(.97,.04,.09,mint,0,.59,-.98,kabin,true);
 kutu(2.4,1.53,.11,gece,0,1.58,.91);
 for(let i of [-1,1]){
  kutu(.11,1.7,1.9,'#463978',i*1.14,1.5,0);
  kutu(.042,1.54,.04,mint,i*1.14,1.59,-.962,kabin,true);
  for(let j=0;j<5;j++)top(.047,j%2?altin:mercan,.22*j*i,.76,-.997,kabin,true)
 }
 for(let i=0;i<9;i++)kutu(.08,.4+.31*sin(i*1.6),.04,i%2?'#7957ad':'#f58bb1',-1+i*.25,1.35,.83,kabin,true);
 onk=kutu(2.46,.14,2,mercan,0,2.4,0);tabela();
 for(let i=0;i<12;i++){
  const a=(i%4-1.5)*.5,d=((i/4|0)-1)*.55,g=new T.Group(),id=(i%4+(i/4|0)*2)%6;
  g.position.set(a,1.035,d);kabin.add(g);top(.19,renkler[id],0,0,0,g);
  cember(.19,.009,'#fff3c7',0,-.038,0,g,true);
  for(let j of [-1,1]){
   top(.058,renkler[id],j*.108,.15,.016,g);
   top(.025,gece,j*.065,.035,-.173,g);
   top(.008,'#ffffff',j*.065+.006,.044,-.194,g,true)
  }
  const q=obje('Torus',[.032,.007,6,14,Math.PI],gece,0,.014,-.191,g);q.rotation.z=Math.PI;
  toplar.push({g,a,d,id}); 
 }
 ray=kutu(2.24,.045,.04,'#8a90cb',0,2.28,0);
 kanca=new T.Group();kabin.add(kanca);ip=kutu(.025,1,.025,'#fff7dc',0,1.9,0);
 obje('Cylinder',[.115,.14,.15,24],mercan,0,0,0,kanca);
 cember(.131,.018,altin,0,-.044,0,kanca,true);
 for(let i=0;i<3;i++){
  const g=new T.Group();g.rotation.y=i*Math.PI*2/3;kanca.add(g);
  const b=new T.Group();g.add(b);b.position.x=.09;parmak.push(b);
  const kurve=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(.123,-.142,0),new T.Vector3(.136,-.25,0),new T.Vector3(.03,-.37,0)]);
  const a=new T.Mesh(new T.TubeGeometry(kurve,16,.022,8,false),new T.MeshStandardMaterial({color:0xf8f3ff,metalness:.28}));b.add(a);
 }
 halka=cember(.223,.018,mint,0,.862,0,kabin,true);yan=cember(.242,.016,altin,0,.863,0,kabin,true);
 L.nokta({pos:[X,0,26.45],r:1.65,etiket:'Kapsül Avı',ikon:'🧸',kosul:()=>!document.body.classList.contains('turda'),ac});
 kamera=M.kam(L);
 pano=document.createElement('div');pano.id='kapsul';pano.hidden=true;
 pano.innerHTML='<header><div><small>KAPSÜL AVI</small><b></b></div><div class="vDurum"></div><button aria-label="Kapat">×</button></header><footer><b></b><button type="button"></button></footer>';
 document.body.append(pano);
 sol=pano.querySelector('header b');album=pano.querySelector('.vDurum');metin=pano.querySelector('footer b');buton=pano.querySelector('footer button');
 pano.querySelector('header button').onclick=cik;buton.onclick=bas;
 addEventListener('keydown',e=>{
  if(!birak||!['Space','Escape','KeyE','Enter','Tab'].includes(e.code))return;
  e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&e.code!=='Tab'){if(e.code==='Escape')cik();else bas()}
 },true);
 try{rekor=+localStorage.bvVincEn||0;koleksiyon=+localStorage.bvVincSet||0}catch{}
}
function bilgi(y,dugme){
 sol.textContent=puan+' puan   ·   '+hak+' hak';metin.textContent=y;buton.disabled=!dugme;buton.textContent=dugme||'Kıskaç iniyor…';
 album.replaceChildren();
 for(let i=0;i<6;i++){const n=document.createElement('i');n.style.background=koleksiyon&(1<<i)?renkler[i]:'#48516c';n.title=isim[i];album.append(n)}
}
function yeni(){
 asama=1;t=0;sec=null;x=-.94;z=0;
 const adaylar=toplar.filter(q=>q.g.visible&&q!==hedef);
 hedef=adaylar[Math.floor(Math.random()*adaylar.length)];
 yan.position.set(hedef.a,.88,hedef.d);yan.visible=halka.visible=true;
 bilgi('Altın hedef  ·  '+isim[hedef.id]+'  ×2','Boşluk   ·   Yatayda dur')
}
function ac(){
 if(birak||B.sinema||L.d.mod||L.d.duraklat)return;
 birak=L.modAl({ad:'kapsul',kamera:true,joystick:false,cik});if(!birak)return;
 document.body.classList.add('vincAcik');pano.hidden=false;
 kamera.ac();onk.visible=reklam.visible=false;puan=0;hak=3;yeni()
}
function sifirla(){
 for(const q of toplar){q.g.visible=true;q.g.position.set(q.a,1.035,q.d);q.g.rotation.set(0,0,0)}
}
function cik(){
 if(!birak)return;
 kamera.kapat();birak();birak=null;asama=0;sec=null;pano.hidden=true;
 document.body.classList.remove('vincAcik');onk.visible=reklam.visible=true;sifirla();L.d.giris.zipla=false
}
function bas(){
 if(!birak||performance.now()-eski<130)return;eski=performance.now();
 if(asama===1){asama=2;t=0;z=-.75;bilgi('Halkayı kapsülün altına getir','Boşluk   ·   Yakala');L.ses('ust')}
 else if(asama===2){
  asama=3;t=0;hak--;bilgi('Kıskaç kilitlendi');L.ses('tamam');
  const uzak=q=>Math.hypot(q.a-x,q.d-z);
  sec=toplar.filter(q=>q.g.visible&&uzak(q)<.241).sort((a,b)=>uzak(a)-uzak(b))[0];
 }else if(asama===5){puan=0;hak=3;sifirla();yeni()}
}
function topla(){
 if(sec){
  const ilk=!(koleksiyon&(1<<sec.id)),v=sec===hedef?20:10;
  koleksiyon|=1<<sec.id;puan+=v;sonuc=(ilk?'Yeni  ·  ':'')+isim[sec.id]+'   +'+v;
  sec.g.visible=false;L.ses('geldi');M.konfeti(L,new T.Vector3(X+x,1.64,Z+z),20)
 }else{sonuc='Kıl payı kaçtı';L.ses('ust')}
 asama=4;t=0;bilgi(sonuc);buton.textContent=hak?'Sıradaki kapsül…':'Tur bitti';
 if(!hak){
  rekor=Math.max(puan,rekor);L.yolla({puan});
 }
 try{localStorage.bvVincEn=String(rekor);localStorage.bvVincSet=String(koleksiyon)}catch{}
}
function kare(dt,s){
 const b=L.oyuncular.get(L.benId);
 kabin.visible=!!b&&b.pos.z>5;
 if(!kabin.visible&&!birak)return;
 t+=dt;
 let h=2.04,aciklik=.4;
 if(!birak){x=.74*sin(s*.83);z=.53*cos(s*.47);yan.visible=halka.visible=false}
 else{
  if(B.sinema||L.d.mod?.ad!=='kapsul'||document.body.classList.contains('oyunda'))return cik();
  L.oyuncular.forEach(p=>{if(Math.abs(p.pos.x-X)<2&&p.pos.z>23&&p.pos.z<Z)p.kok.visible=false});
  const ust=asama===2||(asama===3&&t<.58), uzak=Math.max(3.32,2.86/L.kamera.aspect);
  kamera.git(new T.Vector3(X,1.38+Math.min(2.01,uzak*(ust?.72:.45)),Z-uzak*(ust?.69:.89)),new T.Vector3(X,1.36,Z),ust?50:44,7);
  kamera.kare(dt);M.kare(L,dt,s);
  if(asama===1)x=-.94*cos(t*(1.72+.18*(3-hak)));
  if(asama===2)z=-.75*cos(t*(1.85+.15*(3-hak)));
  if(asama===3){
   const inis=yum(t/.62),kalk=yum((t-.83)/.76);
   h-=.8*(inis-kalk);aciklik*=1-yum((t-.55)/.29);
   if(sec&&t>.57){const a=yum((t-.57)/.34);sec.g.position.set(sec.a+(x-sec.a)*a,1.035+.8*kalk,sec.d+(z-sec.d)*a);sec.g.rotation.z=.18*sin(8*t)*kalk}
   if(t>1.8)topla()
  }
  if(asama===4&&t>.95){
   if(hak)yeni();else{asama=5;halka.visible=yan.visible=false;bilgi('Kişisel rekor  ·  '+rekor+' puan','Boşluk   ·   Tekrar oyna')}
  }
 }
 parmak.forEach(p=>p.rotation.z=aciklik);
 kanca.position.set(x,h,z);ip.position.set(x,(2.28+h)/2,z);ip.scale.y=2.28-h;ray.position.z=z;
 halka.position.set(x,.88,z);yan.scale.setScalar(1+.05*sin(5*s))
}
B.eklenti({ad:'kapsul',kur,kare,mesaj(id,m){
 const b=L.oyuncular.get(id);if(!b||!m||![10,20,30,40,50,60].includes(m.puan)||performance.now()<(duyuru.get(id)||0))return;
 duyuru.set(id,performance.now()+8000);L.ucur(id,'🧸 '+m.puan+' puan')
}})
})(BVLobi,THREE,BVMini);
