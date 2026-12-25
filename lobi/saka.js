/* Salon şakaları • yalnızca gönüllü yolcunun kendi ekranı konumuna karar verir. */
(function(B,T){
'use strict';
const D=B.d,p=id=>D.oyuncular.get(id),ben=()=>p(D.benId),simdi=()=>performance.now();
let davet,istek,surucu,yolcu,son=0,yeniden=0,bitis=0;
const mesafe=o=>o&&ben()?o.pos.distanceTo(ben().pos):99;
function temizle(){
 davet=istek=surucu=yolcu=null;son=0;yeniden=simdi()+1800
}
function uygun(o){return o&&o.oturdu==null&&!o.gec&&o.dur!=='kay'&&o.dur!=='atla'}
B.sakaKur=function(gonder,bildir,izin){
 const yaz=s=>bildir(s,'altin');
 const uygunBen=()=>izin()&&!D.mod&&!B.sinema&&uygun(ben());
 const haber=(k,a)=>gonder({t:'sirt',k,a});
 B.sakaAl=function(id,m){
  if(m.k!==D.benId||id===D.benId||!ben())return;
  const o=p(id),t=simdi();
  if(m.a==='in'&&(id===surucu||id===yolcu)){temizle();return}
  if(!uygunBen()||!uygun(o)||mesafe(o)>2.6)return;
  if(m.a==='at'&&id===surucu&&t<bitis){
   temizle();B.savur(D.benId,4.1*Math.sin(o.yon),4.1*Math.cos(o.yon));
   ben().hiz.y=5.35;ben().yer=false;B.ucur(ben(),'💫');return
  }
  if(t<yeniden||yolcu||surucu)return;
  if(m.a==='gel'&&t>son&&mesafe(o)<1.95&&!istek){
   davet=id;son=t+3800;yaz((o.ad||'Bir arkadaşın')+' seni taşımak istiyor  ·  H ile kabul et')
  }else if(m.a==='bin'&&id===istek&&t<son){
   yolcu=id;istek=null;bitis=t+2600;B.ucur(ben(),'💪');yaz('H ile öne fırlat!');haber(id,'tamam')
  }else if(m.a==='tamam'&&davet===id&&t<son&&bekleyen===id){
   surucu=id;davet=bekleyen=null;bitis=t+2700;B.ucur(ben(),'✨');yaz('İnmek için Boşluk')
  }
 };
 let bekleyen;
 B.sirtTus=function(){
  if(!uygunBen()){yaz('Salonda omuz etkileşimini açıp ayakta dur.');return}
  const t=simdi();
  if(surucu){haber(surucu,'in');temizle();return}
  if(yolcu){haber(yolcu,t<bitis?'at':'in');temizle();return}
  if(t<yeniden)return;
  if(davet&&t<son){bekleyen=davet;haber(davet,'bin');return}
  if(t<son)return;
  davet=istek=bekleyen=null;
  const o=[...D.oyuncular.values()].filter(q=>q!==ben()&&!q.bot&&uygun(q)&&mesafe(q)<1.85).sort((a,b)=>mesafe(a)-mesafe(b))[0];
  if(!o){yaz('Bir arkadaşının yanına gel ve H’ye bas.');return}
  son=t+3800;istek=o.id;haber(o.id,'gel');yaz('Davet gitti  ·  Arkadaşın H ile katılabilir')
 };
 B.sirtKare=function(q){
  if(!surucu&&!yolcu)return;
  const id=surucu||yolcu,o=p(id);
  if(!uygunBen()||!uygun(o)||simdi()>bitis||mesafe(o)>3.6||surucu&&D.giris.zipla){
   haber(id,'in');temizle();D.giris.zipla=false;return
  }
  if(!surucu)return;
  q.pos.set(o.pos.x-.37*Math.sin(o.yon),o.pos.y+.93,o.pos.z-.37*Math.cos(o.yon));
  q.yon=o.yon;q.yer=false;q.hiz.set(0,0,0);return true
 }
};
B.saksafon=function(o){
 if(!o.kok)return;
 let g=o.sakaSaks;
 if(!g){
  g=o.sakaSaks=new T.Group();o.kok.add(g);
  const altin=new T.MeshStandardMaterial({color:0xffad22,metalness:.47,roughness:.28,emissive:0x623309});
  const pirinc=new T.MeshStandardMaterial({color:0xffed88,metalness:.3}),siyah=new T.MeshStandardMaterial({color:0x321e39});
  function ekle(geo,m,x,y,z){const b=new T.Mesh(geo,m);g.add(b);b.position.set(x,y,z);return b}
  const r=new T.CatmullRomCurve3([[0,.16,0],[.16,.13,.08],[.18,-.27,.12],[.3,-.38,.14],[.41,-.3,.15],[.42,-.1,.15]].map(a=>new T.Vector3(...a)));
  ekle(new T.TubeGeometry(r,24,.049,10,false),altin,0,0,0);
  ekle(new T.CylinderGeometry(.155,.056,.23,20),altin,.42,.005,.15);
  ekle(new T.CylinderGeometry(.137,.137,.016,20),siyah,.42,.121,.15);
  ekle(new T.TorusGeometry(.151,.019,8,24),pirinc,.42,.13,.15).rotation.x=Math.PI/2;
  for(let k=0;k<4;k++)ekle(new T.SphereGeometry(.031,8,6),pirinc,.178,.064-.073*k,.165);
  g.position.set(.06,.72,.31);g.scale.setScalar(1.22)
 }
 const start=o.saxT=simdi();g.visible=true;
 function bouge(t){
  if(o.saxT!==start)return;
  if(t-start>2270||!D.oyuncular.has(o.id)){g.visible=false;return}
  g.rotation.x=.35+.24*Math.sin((t-start)*.012);g.rotation.z=.12*Math.cos((t-start)*.01);requestAnimationFrame(bouge)
 }
 requestAnimationFrame(bouge);
 for(let i=1;i<4;i++)setTimeout(()=>{if(o.saxT===start&&p(o.id)===o)B.ucur(o,i%2?'♫':'♪')},420*i)
}
})(window.BVLobi,window.THREE);
