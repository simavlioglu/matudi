/* Lobi mini oyunu: MUZIKLI SANDALYE. Ortadaki yuvarlak masa (0,0,0), 8 sandalye r=2.25. Oturum sahibi karar verir.
   Sandalyeler lobinin (L.sandalye: {m,x,z,kim}); oyun surerken hepsi ayrilir (kim='oyun'), kapali olanlar gizlenir, bitince geri verilir. */
(function(f){if(window.BVMini)return f(BVMini);(window.__bvMini=window.__bvMini||[]).push(f);if(!document.querySelector('script[src*="mini-ortak.js"]')){var s=document.createElement('script');s.src=((document.currentScript||{}).src||'lobi/x').replace(/[^\/]*$/,'')+'mini-ortak.js';document.head.appendChild(s);}})(function(M){
'use strict';
var T=THREE,PI=Math.PI,L,G,X,U,ACI0=0,minder,koni,halka,hedefH,calgi;
var RS=2.25,RO=3.15,W=.62,HIZ=4.6,GRACE=.28,SURE=7;
var P={},robotlar={},dt0=0,faz='',ft=0,kilit=0,benF=1,yay=0,el=-1,tur=-1,sonDurum='',muzikCaliyor=false;
var fark=function(a,b){var d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d;};
function sAci(i){return ACI0+i*PI/4;}
function kur(l){
  L=l;if(L.sandalye&&L.sandalye[0])ACI0=Math.atan2(L.sandalye[0].x,L.sandalye[0].z);G=new T.Group();G.visible=false;L.sahne.add(G);calgi=M.calgi();
  minder=new T.InstancedMesh(M.birlestir([[M.disk(.23,.07,.03,28),'#d99a2b',[0,0,0]],[M.disk(.05,.02,.008,14),'#d8562f',[0,.036,0]]]),M.mat(.95),8);
  koni=new T.InstancedMesh(M.birlestir([[M.kutu(.32,.03,.32,.014),'#e8552d',[0,.015,0]],[M.sil(.03,.12,.36,20),'#ff7a3c',[0,.2,0]],[M.sil(.068,.09,.085,20),'#fff3dc',[0,.215,0],null,[1.03,1,1.03]]]),M.mat(.6),8);
  minder.castShadow=koni.castShadow=true;minder.frustumCulled=koni.frustumCulled=false;G.add(minder,koni);
  var hm=function(c){return new T.MeshBasicMaterial({color:M.renk(c),transparent:true,opacity:.9,depthWrite:false});};
  halka=new T.Mesh(new T.RingGeometry(.44,.53,40),hm('#ffd766'));hedefH=new T.Mesh(new T.RingGeometry(.34,.42,40),hm('#7be08a'));[halka,hedefH].forEach(function(m){m.rotation.x=-PI/2;m.position.y=.05;m.visible=false;m.renderOrder=3;G.add(m);});
  X=M.sahne(L,{ad:'sandalye',kural:KURAL,tusBas:function(c){if(c==='Space')bas(-1);},gir:gir,hazir:function(){U.katil();ciz();},cik:function(){U.ayril();}});
  U=M.oturum(L,{botaDevret:1,enCok:8,yeni:function(S){S.tur=0;S.el=0;},hareket:hareket,degisti:degisti,ayrildi:function(S,id,i){if(S.durum==='oyun'&&S.faz==='kos')setTimeout(function(){if(U.S===S&&U.sahip())elBak(S,true);},0);}});
  L.nokta({pos:[0,0,2.95],r:1.3,etiket:'Müzikli sandalye',ikon:'🪑',ac:function(){X.ac();}});
}

/* ---------- oturum sahibi ---------- */
var talep={},bitT=0,botP={};
function acikSec(n){var a=[],b=Math.random()*8|0;for(var j=0;j<n;j++)a.push((b+Math.round(j*8/n))%8);return a.sort();}
function hareket(S,id,m){
  if(m.a==='basla'&&id===S.sahip&&S.durum!=='oyun'){
    S.k=S.k.filter(function(p){return !p.bot;});var n=S.k.length,h=n===1?5:Math.max(n,4),i;
    L.oyuncular.forEach(function(o,id){if(o.bot&&S.k.length<h)S.k.push({id:id,bot:1,ad:o.ad,hayvan:o.hayvan});});   // salonda gezen hayvanlar da katilir
    n=S.k.length;for(i=0;n+i<h;i++)S.k.push({id:'bot'+i,bot:1,ad:M.BOTAD[i],hayvan:'robot'});
    S.k.forEach(function(p){p.can=1;p.c=-1;p.y=0;});S.durum='oyun';S.tur++;S.el=0;S.kazanan=null;S.elenen=[];yeniEl(S);
  }else if(m.a==='kos'&&S.durum==='oyun'&&S.faz==='kos'&&m.e===S.el){
    var p=S.k[U.bul(id)];if(!p||!p.can||p.c>=0||S.ac.indexOf(m.c)<0||dolu(S,m.c))return;
    var r=M.sik(+m.r||0,.05,SURE),t=M.sik(+m.t||0,.12,2.5);talep[id]={c:m.c,v:Math.max(r+t,ft-.9)};
  }
}
function dolu(S,c){return S.k.some(function(p){return p.can&&p.c===c;});}
function yeniEl(S){
  var a=S.k.filter(function(p){return p.can;}),b=Math.random()*2*PI;S.el++;S.faz='muzik';S.ac=acikSec(a.length-1);
  a.forEach(function(p,i){p.c=-1;p.b=+((b+i*2*PI/a.length)%(2*PI)).toFixed(3);});bitT=(S.el===1?6:4.5)+Math.random()*7;talep={};botP={};U.yay();
}
function sahipKare(dt){
  var S=U.S;
  if(S.faz==='muzik'){bitT-=dt;if(bitT<=0){S.faz='kos';talep={};botP={};S.k.forEach(function(p){if(p.bot&&p.can)botP[p.id]=.34+Math.random()*.5;});U.yay();}}
  else if(S.faz==='kos'){
    S.k.forEach(function(p){if(p.bot&&p.can&&p.c<0&&!talep[p.id]&&ft>=botP[p.id]){var q=P[p.id];if(!q)return;var c=enYakin(q.x,q.z,Math.random()<.2);if(c<0)return;var m={k:'kos',id:p.id,a:'kos',c:c,e:S.el,r:ft,t:yol(q.x,q.z,c)/HIZ};L.yolla(m);hareket(S,p.id,m);kosBasla(p.id,c,m.t);}});
    elBak(S,false);
  }else if(S.faz==='sonuc'){bitT-=dt;if(bitT<=0){var k=S.k.filter(function(p){return p.can;});if(k.length<=1){S.durum='bitti';S.faz='';S.kazanan=k[0]?k[0].id:null;U.yay();}else yeniEl(S);}}
}
/* erken varan oturur; ag gecikmesi icin kisa pay birakilir */
function elBak(S,zorla){
  if(S.faz!=='kos')return;var d=false,id,sira=Object.keys(talep).sort(function(a,b){return talep[a].v-talep[b].v;});
  sira.forEach(function(id){var t=talep[id];if(!t)return;var p=S.k[U.bul(id)];if(!p||!p.can||p.c>=0){delete talep[id];return;}
    if(dolu(S,t.c)){delete talep[id];p.y=(p.y||0)+1;d=true;if(p.bot)botP[id]=ft+.12+Math.random()*.3;return;}
    if(ft>=t.v+GRACE){p.c=t.c;delete talep[id];d=true;}});
  var can=S.k.filter(function(p){return p.can;}),ot=can.filter(function(p){return p.c>=0;}),bos=can.length-ot.length;
  if(can.length<=1||bos===0&&can.length>1||ot.length>=S.ac.length||ft>SURE){
    var el=can.length<=1?[]:can.filter(function(p){return p.c<0;});if(ot.length===0)el=[];
    el.forEach(function(p){p.can=0;S.elenen.unshift(p.id);});S.faz='sonuc';S.son=el.map(function(p){return p.id;});bitT=2.8;d=true;
  }
  if(d||zorla)U.yay();
}

/* ---------- herkes: canlandirma ---------- */
function yol(x,z,c){var a=sAci(c);return Math.max(.4,Math.hypot(x-Math.sin(a)*RS,z-Math.cos(a)*RS));}
function enYakin(x,z,sapma){var S=U.S,e=[];S.ac.forEach(function(c){if(!dolu(S,c))e.push([yol(x,z,c),c]);});e.sort(function(a,b){return a[0]-b[0];});return e.length?(sapma&&e[1]?e[1][1]:e[0][1]):-1;}
function klip(id,ad,tek){var q=P[id];if(!q||q.kl===ad)return;q.kl=ad;var r=robotlar[id];if(r)r.oyna(ad==='uzan'?'uzul':ad);else M.oyna(L,id,ad,tek);}
function kosBasla(id,c,t){var q=P[id];if(!q||q.m==='el')return;var a=sAci(c);q.m='kos';q.t=0;q.T=Math.max(.12,t);q.x0=q.x;q.z0=q.z;q.x1=Math.sin(a)*RS;q.z1=Math.cos(a)*RS;q.c=c;klip(id,'kos');}
function robotBak(p){if(!p.bot||L.oyuncular.has(p.id))return;var r=robotlar[p.id];if(!r){r=robotlar[p.id]=M.robot(M.RENK[(U.bul(p.id)+8)%8],L);L.sahne.add(r.g);}r.g.visible=true;}
function yerler(S){ // yeni el: herkes halkaya
  S.k.forEach(function(p){
    robotBak(p);
    if(!p.can)return;var q=P[p.id]||(P[p.id]={x:Math.sin(p.b)*RO,z:Math.cos(p.b)*RO});q.m='don';q.a=p.b;q.f=1;q.c=-1;q.kl='';q.gx=q.x;q.gz=q.z;q.gk=1;klip(p.id,'yuru');});
}
function degisti(S,once){
  if(!S||S.durum!=='oyun'){muzik(false);}
  if(!S){temizle();sonDurum='';el=-1;tur=-1;faz='';if(X.acik)ciz();return;}
  if(S.durum==='oyun'){
    G.visible=true;
    if(S.tur!==tur){tur=S.tur;el=-1;benElendi=false;P={};}
    if(S.el!==el){el=S.el;faz='';yerler(S);}
    if(S.faz!==faz){
      faz=S.faz;ft=0;
      if(faz==='muzik'){muzik(true);kilit=0;benF=1;if(X.acik&&benCan())X.ui.buyuk(S.el===1?'Dön dön!':S.ac.length===1?'Son sandalye!':S.ac.length+' sandalye','',1);}
      else if(faz==='kos'){muzik(false);M.ses('cizik',{v:X.acik?1:.3});if(X.acik&&benCan())X.ui.buyuk('Otur!','',.8);S.k.forEach(function(p){if(p.can){var q=P[p.id];if(q&&q.m==='don'){q.m='bos';klip(p.id,'bekle');}}});}
      else if(faz==='sonuc')sonuc(S);
    }
    if(faz==='kos'||faz==='sonuc')S.k.forEach(function(p){var q=P[p.id];if(!q||q.m==='el')return;
      if(p.can&&p.c>=0&&q.c!==p.c)kosBasla(p.id,p.c,.18);
      if(p.can&&p.c<0&&q.c>=0&&dolu(S,q.c))kapildi(p.id);});
  }
  if(S.durum==='oyun')sandalyeYaz(S);
  if(S.durum!==sonDurum){var o=sonDurum;sonDurum=S.durum;if(S.durum==='bitti'&&o==='oyun')bitis(S);if(S.durum==='bekle')temizle();}
  if(X.acik)ciz();
}
var benElendi=false;
function benCan(){var S=U.S,p=S&&S.k[U.bul(L.benId)];return !!p&&!!p.can;}
function kapildi(id){var q=P[id],a=sAci(q.c);q.c=-1;q.m='bos';q.gx=q.x;q.gz=q.z;q.gk=1;q.hx=Math.sin(a+.16)*2.95;q.hz=Math.cos(a+.16)*2.95;q.git=1;klip(id,robotlar[id]?'bekle':'sendele',true);if(id===L.benId&&X.acik){X.ui.buyuk('Kapıldı!','Başka sandalye bul',.8);M.ses('yazik',{v:.6});kilit=.15;}}
function sonuc(S){
  (S.son||[]).forEach(function(id){var q=P[id];if(!q)return;var n=S.elenen.length,a=2.55+((n*.36)%1.45);q.m='el';q.t=0;q.x0=q.x;q.z0=q.z;q.x1=Math.sin(a)*3.95;q.z1=Math.cos(a)*3.95;klip(id,robotlar[id]?'uzul':'uzul',true);
    M.parca(L,{p:new T.Vector3(q.x,1.2,q.z),n:16,renk:['#cfd8dd','#fff'],hiz:.9,yer:.5,omur:.7,boy:.09});});
  if(!X.acik)return;var ben=(S.son||[]).indexOf(L.benId)>=0,k=S.k.filter(function(p){return S.son.indexOf(p.id)>=0;}).map(function(p){return p.ad;});
  if(ben){X.ui.buyuk('Elendin','İzlemeye devam et',1.6);M.ses('yazik');}else if(k.length){X.ui.buyuk(benCan()?'Oturdun!':'',k.join(', ')+' elendi',1.6);if(benCan())M.ses('puan');}
}
function bitis(S){
  var k=S.k[U.bul(S.kazanan)];if(!k)return;var q=P[k.id];M.konfeti(L,new T.Vector3(q?q.x:0,1.9,q?q.z:0),X.acik?90:45);if(q){q.kl='';q.m='kaz';var a=Math.atan2(q.x,q.z);q.hx=Math.sin(a)*2.95;q.hz=Math.cos(a)*2.95;q.a=a;klip(k.id,'sevin',false);}
  if(!k.bot&&U.insan()>1)M.secim(L,k,'sandalye');
  var b=S.k[U.bul(L.benId)];if(b){var y=k.id===L.benId;L.odul(y?14:4,y?'Müzikli sandalye birincisi':'Müzikli sandalye oynadın');if(X.acik)M.ses(y?'kazan':'yazik');}else if(X.acik)M.ses('kazan');
  G.visible=false;sandalyeGor(null);
}
function temizle(){
  G.visible=false;sandalyeGor(null);Object.keys(robotlar).forEach(function(i){robotlar[i].g.visible=false;});Object.keys(P).forEach(function(i){M.sal(L,i);if(i!==L.benId)M.oyna(L,i,'bekle');});P={};
}
var ayrik=false;
function sandalyeGor(ac){
  var s=L.sandalye;if(!s)return;
  if(ac&&!ayrik){ayrik=true;L.oyuncular.forEach(function(o,id){if(o.oturdu!=null&&L.oturt){L.oturt(id,null);if(id===L.benId){o.pos.x*=1.4;o.pos.z*=1.4;if(L.durumDegisti)L.durumDegisti();}}});s.forEach(function(q){q.kim='oyun';});}
  s.forEach(function(q,i){q.m.visible=!ac||ac.indexOf(i)>=0;if(!ac&&ayrik&&q.kim==='oyun')q.kim=null;});if(!ac)ayrik=false;
}
var _m=new T.Matrix4(),_v=new T.Vector3();
function sandalyeYaz(S){
  for(var i=0;i<8;i++){var a=sAci(i),ac=S.ac.indexOf(i)>=0;_m.makeRotationY(a);_m.setPosition(Math.sin(a)*RS,(ac?.555:.52)+(L.sandalye?.03:0),Math.cos(a)*RS);var g=!ac&&!L.sandalye;if(!ac||dolu(S,i)||S.faz!=='kos'&&S.faz!=='muzik')_m2.makeScale(0,0,0);else _m2.copy(_m);minder.setMatrixAt(i,_m2);if(g)_m2.copy(_m);else _m2.makeScale(0,0,0);koni.setMatrixAt(i,_m2);}
  minder.instanceMatrix.needsUpdate=koni.instanceMatrix.needsUpdate=true;sandalyeGor(S.ac);
}
var _m2=new T.Matrix4();
/* ortak calma listesi (BVMuzik) caliyorsa o durur/surer, yoksa kendi neseli dongumuz */
var kendiM=true;
function muzik(ac){
  if(ac===muzikCaliyor)return;muzikCaliyor=ac;var m=window.BVMuzik;
  if(ac){if(U.S.el===1){var c=null;try{c=m&&m.duraklat&&m.calan();}catch(e){}kendiM=!(c&&c.caliyor);}if(kendiM)calgi.cal(X.acik?.62:.2);else if(U.S.el>1)m.devam();}
  else if(kendiM)calgi.dur();else if(m)(U.S&&U.S.durum==='oyun'?m.duraklat:m.devam).call(m);
}

/* ---------- oyuncu girdisi ---------- */
function gir(){
  M.isaret(X.ui.alan,{bas:function(p){ // sandalyeye tiklarsan ona, baska yere tiklarsan en yakina
    var S=U.S;if(!S||S.durum!=='oyun')return;var e=-1,ed=1e9;if(S.faz==='kos')S.ac.forEach(function(c){if(dolu(S,c))return;var a=sAci(c);_v.set(Math.sin(a)*RS,.5,Math.cos(a)*RS).project(L.kamera);var d=Math.hypot((_v.x*.5+.5)*p.w-p.x,(-_v.y*.5+.5)*p.h-p.y);if(d<ed){ed=d;e=c;}});bas(ed<Math.min(p.w,p.h)*.13?e:-1);}});
}
function bas(c){
  var S=U.S,q=P[L.benId];if(!S||S.durum!=='oyun'||!q||!benCan()||X.kuralda)return;
  if(S.faz==='muzik'){if(kilit<=0){kilit=1.1;q.kl='';klip(L.benId,'sendele',true);X.ui.buyuk('Erken!','Müzik daha susmadı',.7);M.ses('duvar',{v:.7});}return;}
  if(S.faz!=='kos'||kilit>0||q.m==='kos'||q.c>=0)return;
  if(c<0||dolu(S,c))c=enYakin(q.x,q.z);if(c<0)return;var t=yol(q.x,q.z,c)/HIZ,m={a:'kos',c:c,e:S.el,r:+ft.toFixed(3),t:+t.toFixed(3)};
  M.ses('vuus',{v:.6});kosBasla(L.benId,c,t);if(U.sahip())L.yolla(Object.assign({k:'kos',id:L.benId},m));U.har(m);
}

/* ---------- kare ---------- */
var kz=0;
function kare(dt){
  var S=U.S;if(!S||S.durum==='bekle')return;ft+=dt;if(kilit>0)kilit-=dt;
  if(S.durum==='oyun'&&U.sahip())sahipKare(dt);S=U.S;
  if(X.acik&&faz==='muzik'&&benCan()&&P[L.benId]){var k=X.tus.eks('ArrowLeft','ArrowRight','KeyA','KeyD'),f=kilit>0?.3:1+k*.42;benF=M.yak(benF,f,8,dt);P[L.benId].f=benF;yay+=dt;if(yay>.25){yay=0;L.yolla({k:'p',a:+(P[L.benId].a%(2*PI)).toFixed(3),f:+benF.toFixed(2),e:S.el});}
    if(kilit<=0&&P[L.benId].kl==='sendele')klip(L.benId,'yuru');}
  S.k.forEach(function(p){
    var q=P[p.id];if(!q)return;var x=q.x,z=q.z,h=0,ox=x,oz=z;
    if(q.m==='don'){
      // onundekine carpma
      var f=q.f;S.k.forEach(function(o){var r=P[o.id];if(o!==p&&r&&r.m==='don'){var d=fark(r.a,q.a);if(d>0&&d<.3)f=Math.min(f,.25+d*1.5);}});
      if(q.ha!=null){var e=fark(q.ha,q.a);q.a+=e*Math.min(1,dt*4);q.ha+=W*q.f*dt;}q.a+=W*f*dt;var tx=Math.sin(q.a)*RO,tz=Math.cos(q.a)*RO;
      if(q.gk>0){q.gk=Math.max(0,q.gk-dt*1.6);var g=M.yum(q.gk);tx=tx+(q.gx-tx)*g;tz=tz+(q.gz-tz)*g;}x=tx;z=tz;h=q.a+PI/2;
    }else if(q.m==='kos'){
      q.t+=dt;var u=Math.min(1,q.t/q.T);x=M.kar(q.x0,q.x1,u);z=M.kar(q.z0,q.z1,u);h=Math.atan2(q.x1-q.x0,q.z1-q.z0);
      if(u>=1){q.m='otur';klip(p.id,'otur');M.ses('otur',{pos:_v.set(x,.5,z),v:p.id===L.benId?1:.6});M.parca(L,{p:_v.set(x,.5,z).clone(),n:6,renk:['#ffe9b8','#fff'],hiz:.6,yer:1,omur:.4,boy:.05});}
    }else if(q.m==='otur'){h=Math.atan2(-x,-z);}
    else if(q.m==='bos'){if(q.git){var s=1-Math.exp(-7*dt);x+=(q.hx-x)*s;z+=(q.hz-z)*s;if(Math.hypot(q.hx-x,q.hz-z)<.03){q.git=0;klip(p.id,'bekle');}}h=Math.atan2(-x,-z);}
    else if(q.m==='el'){q.t+=dt;var v=M.yum((q.t-.9)/1.3);x=M.kar(q.x0,q.x1,v);z=M.kar(q.z0,q.z1,v);h=v>0&&v<1?Math.atan2(q.x1-q.x0,q.z1-q.z0):Math.atan2(-x,-z);if(q.t>.9&&q.t<2.2)klip(p.id,'yuru');else if(q.t>=2.2){klip(p.id,S.durum==='bitti'&&!robotlar[p.id]?'alkis':'bekle');}}
    else if(q.m==='kaz'){var w=1-Math.exp(-5*dt);x+=(q.hx-x)*w;z+=(q.hz-z)*w;h=q.a;}
    q.x=x;q.z=z;q.h=q.h==null?h:q.h+fark(h,q.h)*(1-Math.exp(-14*dt));
    if(p.bot&&!robotlar[p.id])robotBak(p);var r=robotlar[p.id],hr=q.m==='otur'||dt<=0||q.gk>.98?0:1/dt;if(r&&!L.oyuncular.has(p.id)){r.g.position.set(x,L.sandalye?.03:0,z);r.g.rotation.y=q.h;r.kare(dt);}else M.koy(L,p.id,x,z,q.h,true,(x-ox)*hr,(z-oz)*hr);
  });
  if(X.acik){
    kz+=dt;var b=P[L.benId],oy=S.durum==='oyun'&&benCan()&&b;halka.visible=!!oy&&b.m!=='otur';if(halka.visible){halka.position.x=b.x;halka.position.z=b.z;halka.scale.setScalar(1+Math.sin(kz*5)*.05);}
    var c=oy&&faz==='kos'&&(b.m==='bos')?enYakin(b.x,b.z):-1;hedefH.visible=c>=0;if(c>=0){var a=sAci(c);hedefH.position.set(Math.sin(a)*RS,.62,Math.cos(a)*RS);hedefH.scale.setScalar(1+Math.sin(kz*12)*.1);}
    X.ui.ipucu(S.durum!=='oyun'?'':!U.icinde()?'İzliyorsun, sonraki oyuna girersin':!benCan()?'':faz==='muzik'?(S.el<3?(L.mobil?'Müzik susunca ekrana dokun':'Müzik susunca Boşluk. A / D ile yavaşla, hızlan'):''):faz==='kos'&&b.m==='bos'?(L.mobil?'Dokun!':'Boşluk!'):'');
  }else halka.visible=hedefH.visible=false;
}
function kamera(dt){
  var S=U.S,dik=L.kamera.aspect<.8,b=P[L.benId],a=0,f=dik?70:54;if(S&&S.durum==='oyun'&&b&&benCan())a=Math.sin(Math.atan2(b.x,b.z))*.22;
  var y=dik?3.9:3.35,r=6.6;if(S&&S.durum!=='oyun')r-=.4;X.kam.git(_v.set(Math.sin(a)*r,y,Math.cos(a)*r).clone(),_h.set(0,S&&S.durum==='oyun'?.3:-.45,.35),f,3);X.kam.kare(dt);
}
var _h=new T.Vector3();
function ciz(){
  var S=U.S,ui=X.ui;if(!ui||X.kuralda)return;if(!S){ui.kartKapat();return;}
  ui.skor(S.durum==='bekle'?[]:S.k.map(function(p,i){return {ad:p.id===L.benId?'Sen':p.ad,hayvan:p.hayvan,renk:M.RENK[i%8],sol:!p.can,on:p.can&&p.c>=0};}));
  if(S.durum==='bekle')ui.bekle({baslik:'Müzikli sandalye',yazi:U.insan()>1?'Sona kalan, sıradaki oyunu seçer':'Tek başınasın: kurmalı robotlarla oyna',sahip:U.sahip(),kisiler:S.k,basla:function(){U.har({a:'basla'});}});
  else if(S.durum==='bitti'){var k=S.k[U.bul(S.kazanan)],l=[k].concat(S.elenen.map(function(id){return S.k[U.bul(id)];})).filter(Boolean).map(function(p){return {ad:p.ad,hayvan:p.hayvan};});
    ui.sonuc({baslik:k&&k.id===L.benId?'Kazandın!':(k?k.ad:'')+' kazandı',yazi:k&&!k.bot&&U.insan()>1?(k.id===L.benId?'Sıradaki oyunu sen seçiyorsun':'Sıradaki oyunu '+k.ad+' seçiyor'):'',sira:l,sahip:U.sahip(),tekrar:function(){U.har({a:'basla'});}});}
  else ui.kartKapat();
}

/* ---------- kurallar ---------- */
function san(c,x,y,r){c.fillStyle=r;M.yuv(c,x-8,y-20,16,17,4);c.fill();M.yuv(c,x-10,y-5,20,6,3);c.fill();c.strokeStyle=r;c.lineWidth=3;c.beginPath();c.moveTo(x-7,y);c.lineTo(x-7,y+11);c.moveTo(x+7,y);c.lineTo(x+7,y+11);c.stroke();}
function kafa(c,x,y,r){M.dai(c,x-5,y-6,3.4,r);M.dai(c,x+5,y-6,3.4,r);M.dai(c,x,y,8,r);M.dai(c,x-3,y-1,1.2,'#22272c');M.dai(c,x+3,y-1,1.2,'#22272c');M.dai(c,x,y+2.4,1.8,'#22272c');}
function notaC(c,x,y,r){c.strokeStyle=c.fillStyle=r;c.lineWidth=2.4;c.beginPath();c.moveTo(x+3,y);c.lineTo(x+3,y-14);c.lineTo(x+11,y-11);c.stroke();c.beginPath();c.ellipse(x,y,4,3,0,0,7);c.fill();}
var KURAL=[
  {baslik:'Müzik çalarken dön',yazi:'Herkes masanın etrafında yürür. **A** yavaşlatır, **D** hızlandırır.',ciz:M.kartCiz(function(c,t){M.dai(c,50,52,17,'#8a5232');for(var i=0;i<4;i++){var a=t*.9+i*PI/2;kafa(c,50+Math.cos(a)*34,52+Math.sin(a)*30,['#8a5a35','#f08a3c','#8d8f99','#c9a36a'][i]);}notaC(c,46,56+Math.sin(t*4)*2,'#ffd766');})},
  {baslik:'Müzik susunca otur',yazi:'**Boşluk** tuşuna bas, en yakın sandalyeye koşarsın. **Erken basan** sendeler.',ciz:M.kartCiz(function(c,t){var f=t%2,u=M.yum((f-.5)/.6);san(c,74,66,'#c98a4e');kafa(c,20+54*u,u>=1?46:58-Math.abs(Math.sin(u*9))*4,'#8a5a35');if(f<.5){notaC(c,44,30,'#ff7a59');}else{notaC(c,44,30,'#b9c6cd');c.strokeStyle='#d8392f';c.lineWidth=3.4;c.beginPath();c.moveTo(34,14);c.lineTo(62,38);c.stroke();}})},
  {baslik:'Ayakta kalan elenir',yazi:'Her elde **bir sandalye** eksilir. Sona kalan **sıradaki oyunu seçer**.',ciz:M.kartCiz(function(c,t){var n=3-Math.floor(t*.8)%3;for(var i=0;i<3;i++){c.globalAlpha=i<n?1:.18;san(c,24+i*26,74,'#c98a4e');c.globalAlpha=1;}kafa(c,n===1?24:50,n===1?52:28,'#8a5a35');if(n===1){c.fillStyle='#ffd766';c.strokeStyle='#b98a1e';c.lineWidth=1.4;c.beginPath();c.moveTo(16,42);c.lineTo(15,31);c.lineTo(20,36);c.lineTo(24,29);c.lineTo(28,36);c.lineTo(33,31);c.lineTo(32,42);c.closePath();c.fill();c.stroke();}})}
];
M.eklenti({ad:'sandalye',kur:kur,kare:function(dt,t){M.kare(L,dt,t);if(U.S||U.istek)U.kare(dt);kare(dt);if(X.acik)kamera(dt);},
  mesaj:function(kim,m){
    if(m.k==='kos'||(m.k==='h'&&m.m&&m.m.a==='kos')){var o=m.k==='kos'?m:m.m,id=m.k==='kos'?m.id:kim,q=P[id];if(q&&q.m!=='otur'&&U.S&&U.S.faz==='kos'&&o.e===U.S.el&&o.c>=0&&o.c<8)kosBasla(id,o.c|0,M.sik(+o.t||.3,.12,2.5)*.9);if(m.k==='kos')return;}
    if(U.mesaj(kim,m))return;
    if(m.k==='p'){var r=P[kim];if(r&&U.S&&m.e===U.S.el&&isFinite(m.a)){r.ha=+m.a;r.f=M.sik(+m.f||1,.2,1.5);}}
  },uyeDegisti:function(){U.uye();},kapat:function(){X.cik();}});
window.BVMiniSandalye={ic:function(){return {U:U,X:X,P:P,talep:talep,ft:ft,bas:bas,bitT:function(v){bitT=v;}};}};
});
