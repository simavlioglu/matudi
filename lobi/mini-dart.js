/* Lobi mini oyunu: DART. Tahta duvarda (-8.8, 1.62, -3.5), +x'e bakar. 301 ve Hizli 3 atis. */
(function(f){if(window.BVMini)return f(BVMini);(window.__bvMini=window.__bvMini||[]).push(f);if(!document.querySelector('script[src*="mini-ortak.js"]')){var s=document.createElement('script');s.src=((document.currentScript||{}).src||'lobi/x').replace(/[^\/]*$/,'')+'mini-ortak.js';document.head.appendChild(s);}})(function(M){
'use strict';
var T=THREE,PI=Math.PI,L,G,X,U,tab,govde,tuy;
var DX=-8.8,DY=1.62,DZ=-3.5,CIZGI=2.75;           // tahta merkezi, atis cizgisi uzakligi
var R={b2:.018,b1:.038,t1:.2,t2:.228,d1:.332,d2:.36,dis:.45};
var SIRA=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5],SURE_ATIS=20,SURE_HIZLI=30;
/* x sag, y yukari (tahta merkezine gore, metre) -> {p,c,ad} */
function puanla(x,y){
  var r=Math.hypot(x,y);if(r>R.d2)return {p:0,c:0,ad:'Boşa'};if(r<=R.b2)return {p:50,c:2,ad:'Tam orta! 50'};if(r<=R.b1)return {p:25,c:1,ad:'25'};
  var a=Math.atan2(x,y);if(a<0)a+=2*PI;var n=SIRA[Math.floor((a+PI/20)/(PI/10))%20];
  if(r>=R.t1&&r<=R.t2)return {p:n*3,c:3,ad:'Üçlü '+n};if(r>=R.d1)return {p:n*2,c:2,ad:'Çift '+n};return {p:n,c:1,ad:''+n};
}
function hedefNokta(n,h){var i=SIRA.indexOf(n),a=i*PI/10,r=h===3?(R.t1+R.t2)/2:h===2?(R.d1+R.d2)/2:.28;return [Math.sin(a)*r,Math.cos(a)*r];}

/* ---------- gorunum ---------- */
function tahtaDoku(){
  var N=1024;return M.doku(M.tuval(N,N,function(c){
    var o=N/2,k=o/R.dis,i,ray=function(r1,r2,a1,a2,f){c.beginPath();c.arc(o,o,r2*k,a1,a2);c.arc(o,o,r1*k,a2,a1,true);c.closePath();c.fillStyle=f;c.fill();};
    c.fillStyle='#17191c';c.fillRect(0,0,N,N);
    for(i=0;i<20;i++){var a=-PI/2-PI/20+i*PI/10,b=a+PI/10,d=i%2;ray(R.b1,R.d2,a,b,d?'#f3dfb4':'#1f2226');ray(R.t1,R.t2,a,b,d?'#2f9a5c':'#d8392f');ray(R.d1,R.d2,a,b,d?'#2f9a5c':'#d8392f');}
    ray(0,R.b1,0,7,'#2f9a5c');ray(0,R.b2,0,7,'#d8392f');
    // sisal lifi
    for(i=0;i<9000;i++){var x=Math.random()*N,y=Math.random()*N;c.fillStyle=Math.random()<.5?'rgba(0,0,0,.09)':'rgba(255,255,255,.055)';c.fillRect(x,y,1.6,1.6);}
    c.fillStyle='#fff6df';c.font='800 62px "Baloo 2",Nunito,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
    for(i=0;i<20;i++){var g=i*PI/10,q=(R.d2+.045)*k;c.fillText(SIRA[i],o+Math.sin(g)*q,o-Math.cos(g)*q+4);}
  }),L);
}
function kur(l){
  L=l;G=new T.Group();G.position.set(DX,DY,DZ);G.rotation.y=PI/2;L.sahne.add(G);G.updateMatrixWorld(true);
  // ahsap pano + halka + lamba
  G.add(M.kati(M.birlestir([[M.kutu(1.36,1.36,.06,.03,3),'#e2a973',[0,0,-.085]],[M.kutu(1.52,.1,.13,.03,3),'#a87148',[0,.71,-.115]],[M.kutu(1.52,.1,.13,.03,3),'#a87148',[0,-.71,-.115]],[M.kutu(.1,1.4,.12,.03,3),'#a87148',[-.71,0,-.115],null,1,1],[M.kutu(.1,1.4,.12,.03,3),'#a87148',[.71,0,-.115],null,1,1]]),M.ahsap(),{sabit:true}));
  var p=[[M.torna([[R.dis+.09,-.06],[R.dis+.085,0],[R.dis+.05,.022],[R.dis+.012,.018],[R.dis,0],[R.dis,-.06]],64),'#1d2126',[0,0,0],[PI/2,0,0]],
    [M.kutu(.86,.07,.1,.03),'#33393f',[0,.86,.16]],[M.kutu(.04,.05,.3,.015),'#33393f',[0,.84,.02]]];
  for(var i=0;i<4;i++)p.push([M.disk(.022,.02,.006,14),'#e2b354',[(i%2?1:-1)*.61,(i<2?1:-1)*.61,-.05],[PI/2,0,0]]);
  G.add(M.kati(M.birlestir(p),M.mat(.55),{sabit:true}));
  var is=new T.Mesh(M.kutu(.76,.022,.05,.01),new T.MeshBasicMaterial({color:new T.Color(3.2,2.6,1.6)}));is.position.set(0,.818,.16);G.add(is);
  var yuz=new T.Mesh(new T.CircleGeometry(R.dis,64),new T.MeshStandardMaterial({map:tahtaDoku(),roughness:.95}));yuz.receiveShadow=true;G.add(yuz);
  if(document.fonts&&document.fonts.load)document.fonts.load('800 60px "Baloo 2"').then(function(){yuz.material.map=tahtaDoku();yuz.material.needsUpdate=true;tab.yenile();},function(){});
  // teller
  var tel=[],hal=function(r){tel.push([new T.TorusGeometry(r,.0022,5,72),'#d6dade',[0,0,.002]]);};[R.b2,R.b1,R.t1,R.t2,R.d1,R.d2].forEach(hal);
  for(i=0;i<20;i++){var a=PI/20+i*PI/10,m=(R.b1+R.d2)/2;tel.push([new T.BoxGeometry(.0036,R.d2-R.b1,.0036),'#d6dade',[Math.sin(a)*m,Math.cos(a)*m,.002],[0,0,-a]]);}
  G.add(M.kati(M.birlestir(tel),M.mat(.35,.3),{sabit:true,golge:false}));
  // yerdeki serit ve paspas
  var yer=M.kati(M.birlestir([[M.kutu(1,.016,2.5,.008),'#2f4a52',[0,-DY+.008,1.5]],[M.kutu(1,.02,.07,.008),'#ffd766',[0,-DY+.012,CIZGI]]]),M.mat(.92),{sabit:true,golge:false});G.add(yer);
  tab=M.tabela(L,{w:1.0,h:.62});tab.g.position.set(0,1.36,-.14);G.add(tab.g);
  // oklar: iki InstancedMesh (celik+govde, renkli tuy)
  var ok=M.birlestir([[M.sil(.0035,.0008,.045,8),'#c9cfd6',[0,0,-.0225],[PI/2,0,0]],[M.torna([[0,0],[.006,.002],[.0105,.02],[.0105,.075],[.007,.092],[0,.094]],14),'#b98a3e',[0,0,0],[PI/2,0,0]],[M.sil(.0035,.005,.075,8),'#22272c',[0,0,.13],[PI/2,0,0]]]);
  var k=new T.Shape();k.moveTo(0,0);k.lineTo(.034,.02);k.lineTo(.034,.055);k.lineTo(0,.068);k.lineTo(-.034,.055);k.lineTo(-.034,.02);k.lineTo(0,0);var sg=new T.ShapeGeometry(k);
  var tg=M.birlestir([[sg,'#ffffff',[0,0,.15],[PI/2,0,0]],[sg,'#ffffff',[0,0,.15],[PI/2,PI/2,0]]]);
  govde=new T.InstancedMesh(ok,M.mat(.35,.3),32);tuy=new T.InstancedMesh(tg,new T.MeshStandardMaterial({roughness:.7,side:T.DoubleSide}),32);
  tuy.setColorAt(0,new T.Color(1,1,1));
  [govde,tuy].forEach(function(m){m.castShadow=true;m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);G.add(m);});
  X=M.sahne(L,{ad:'dart',kural:KURAL,tusBas:tusBas,tusBirak:tusBirak,gir:gir,hazir:function(){U.katil();ciz();},cik:cik});
  U=M.oturum(L,{botaDevret:1,enCok:8,yeni:function(S){S.mod='301';S.tur=0;S.d=[];},hareket:hareket,degisti:degisti,ayrildi:ayrildi});
  L.nokta({pos:[DX+CIZGI,0,DZ],r:1.6,etiket:'Dart',ikon:'🎯',ac:function(){X.ac();}});
  tabelaYaz();
}

/* ---------- oklar ---------- */
var oklar=[];  // {d:'ucus'|'sap'|'dus', x,y, i (renk), t, T, p0,v, ...}
var _p=new T.Vector3(),_q=new T.Quaternion(),_m=new T.Matrix4(),_b=new T.Vector3(1,1,1),_z=new T.Vector3(0,0,-1),_v=new T.Vector3(),_e=new T.Euler(),_c=new T.Color();
function firlat(o){ // {x,y,i,kim,p0}
  var a={d:'ucus',x:o.x,y:o.y,i:o.i,kim:o.kim,t:0,p0:o.p0.clone(),v:new T.Vector3(),son:o.son,sal:Math.random()*6};
  var h=_p.set(o.x,o.y,0).clone().sub(a.p0);a.T=M.sik(h.length()/6.8,.16,.44);a.v.set(h.x/a.T,(h.y+4.9*a.T*a.T)/a.T,h.z/a.T);oklar.push(a);if(oklar.length>31)oklar.shift();M.ses('vuus',{pos:G.position,p:.95+Math.random()*.1});return a;
}
function okKare(dt){
  var n=oklar.length,ha=false,i,a,g=9.8;
  for(i=0;i<n;i++){
    a=oklar[i];
    if(a.d==='ucus'){
      ha=true;a.t+=dt;
      if(a.t>=a.T){a.t=0;var dv=Math.max(Math.abs(a.x),Math.abs(a.y))>.68;a.d=dv?'dus':'sap';a.eg=Math.atan2(a.v.y-g*a.T,-a.v.z);a.yn=Math.atan2(a.v.x,-a.v.z);if(dv){a.v.set(a.v.x*.2,.3,.9);a.p0.set(a.x,a.y,.06);}vurdu(a);}
      else{_v.set(a.v.x,a.v.y-g*a.t,a.v.z);_p.copy(a.p0).addScaledVector(a.v,a.t);_p.y-=g/2*a.t*a.t;}
      if(a.d==='ucus'){var w=.09*Math.exp(-a.t*7);_v.normalize();_v.x+=Math.sin(a.t*60+a.sal)*w;_v.y+=Math.cos(a.t*60+a.sal)*w;_q.setFromUnitVectors(_z,_v.normalize());_q.multiply(_q2.setFromAxisAngle(_z,a.t*18));_m.compose(_p,_q,_b);}
    }
    if(a.d==='sap'){
      a.t+=dt;if(a.t<.9)ha=true;var s=Math.exp(-a.t*9)*.17*Math.sin(a.t*95);_e.set(a.eg*.5+.05+s,-a.yn*.5+s*.4,a.sal);_q.setFromEuler(_e);_m.compose(_p.set(a.x,a.y,.03),_q,_b);
    }
    if(a.d==='dus'){
      ha=true;a.t+=dt;a.v.y-=g*dt;a.p0.addScaledVector(a.v,dt);if(a.p0.y<-DY+.03){a.p0.y=-DY+.03;a.v.y*=-.3;a.v.x*=.6;a.v.z*=.6;}_e.set(a.v.length()>.4?a.t*9:0,a.sal,0);_m.compose(a.p0,_q.setFromEuler(_e),_b);
      if(a.t>2.2){oklar.splice(i,1);n--;i--;continue;}
    }
    govde.setMatrixAt(i,_m);tuy.setMatrixAt(i,_m);tuy.setColorAt(i,_c.copy(M.renk(M.RENK[a.i%8])));
  }
  if(el){ha=true;n=Math.min(31,n);_m.compose(el.p,el.q,_b);govde.setMatrixAt(n,_m);tuy.setMatrixAt(n,_m);tuy.setColorAt(n,_c.copy(M.renk(M.RENK[Math.max(0,U.bul(L.benId))%8])));n++;}
  if(ha||govde.count!==n){govde.count=tuy.count=n;govde.instanceMatrix.needsUpdate=tuy.instanceMatrix.needsUpdate=true;tuy.instanceColor.needsUpdate=true;}
  hareketli=ha;
}
var _q2=new T.Quaternion(),hareketli=false,el=null,yakin=0,yakinP=new T.Vector3();
function dunya(x,y,z){return new T.Vector3(x,y,z).applyMatrix4(G.matrixWorld);}
function vurdu(a){
  var s=puanla(a.x,a.y),w=dunya(a.x,a.y,.02),r=Math.hypot(a.x,a.y),bnm=a.kim===L.benId;
  if(a.d==='dus')M.ses('duvar',{pos:w});else M.ses('sapla',{pos:w,p:.92+Math.random()*.16});
  if([R.b1,R.t1,R.t2,R.d1,R.d2].some(function(q){return Math.abs(r-q)<.004;})&&r<R.dis)M.ses('telvur',{pos:w,v:.7});
  M.parca(L,{p:w,n:s.c===3||s.p===50?26:7,renk:s.p===50?['#ffd766','#ff7a59','#fff']:s.c===3?['#ffd766','#fff',M.RENK[a.i%8]]:['#e8cf9c','#cdb27c'],hiz:s.c===3||s.p===50?1.3:.5,yer:3,omur:.6,boy:.02});
  if(X.acik){
    X.kam.sar(s.p===50?.012:s.c===3?.008:.003);X.ui.uc(w,s.p?(s.c===3?'Üçlü! ':s.p===50?'Tam orta! ':s.c===2?'Çift! ':'')+s.p:'Boşa',s.c===3||s.p===50?'#ffd766':s.p?'#fff':'#ffb9a3');
    if(s.c===3||s.p===50)M.ses('puan',{p:s.p===50?1.3:1.1});if(bnm||U.S&&U.S.mod==='301'){yakin=.75;yakinP.set(a.x,a.y,0);}
  }
  if(bnm)M.oyna(L,a.kim,s.c===3||s.p===50?'sevin':'bekle',s.c===3||s.p===50);
  if(a.son)a.son();
}

/* ---------- oyun kurallari (oturum sahibi) ---------- */
var bekS=0,botS=0;
function basla(S){
  var tek=U.insan()===1;S.k=S.k.filter(function(p){return !p.bot;});if(tek&&S.mod==='301')S.k.push({id:'bot1',bot:1,ad:M.BOTAD[0],hayvan:'robot'});
  S.k.forEach(function(p){p.puan=S.mod==='301'?301:0;p.atis=0;p.ok=0;p.son=[];});S.durum='oyun';S.sira=0;S.tur++;S.d=[];S.bek=0;S.bas=S.mod==='301'?301:0;S.sure=S.mod==='301'?SURE_ATIS:SURE_HIZLI;S.kazanan=null;bekS=0;botS=1.4;U.yay();
}
function hareket(S,id,m){
  var i=U.bul(id),p=S.k[i];
  if(m.a==='mod'&&id===S.sahip&&S.durum!=='oyun'){S.mod=m.m==='hizli'?'hizli':'301';S.durum='bekle';U.yay();}
  else if(m.a==='basla'&&id===S.sahip&&S.durum!=='oyun')basla(S);
  else if(m.a==='at'&&p&&S.durum==='oyun'&&m.t===S.tur&&isFinite(m.x)&&isFinite(m.y)){
    if(S.mod==='301'?(S.sira!==i||S.bek||p.atis>=3):p.atis>=3)return;
    var s=puanla(m.x,m.y);S.d.push([+m.x.toFixed(4),+m.y.toFixed(4),i]);p.atis++;p.ok++;p.son.push(s.p);
    if(S.mod==='301'){
      S.sure=SURE_ATIS;
      if(p.puan-s.p<0){p.puan=S.bas;S.bek=2;S.yandi=1;bekS=2;}
      else{p.puan-=s.p;if(p.puan===0){bitir(S,i);return;}if(p.atis>=3){S.bek=1;bekS=1.5;}}
      botS=1+Math.random()*.7;
    }else{p.puan+=s.p;if(S.k.every(function(q){return q.atis>=3;})){S.bek=1;bekS=1.3;}}
    U.yay();
  }
}
function bitir(S,i){S.durum='bitti';S.bek=0;S.kazanan=i==null?null:S.k[i].id;U.yay();}
function sonraki(S){
  S.bek=0;S.yandi=0;
  if(S.mod==='hizli'){var e=-1,b=-1;S.k.forEach(function(p,i){if(p.puan>e){e=p.puan;b=i;}});bitir(S,b);return;}
  S.sira=(S.sira+1)%S.k.length;S.tur++;S.d=[];var p=S.k[S.sira];p.atis=0;p.son=[];S.bas=p.puan;S.sure=SURE_ATIS;botS=1.5;U.yay();
}
function ayrildi(S,id,i){
  if(S.durum!=='oyun')return;var kal=S.k.length-1;
  if(kal<2&&S.mod==='301'){S.k.splice(i,1);S.durum='bitti';S.bek=0;S.kazanan=S.k[0]&&S.k[0].id;return;}
  if(S.mod==='301'){if(i<S.sira)S.sira--;else if(i===S.sira){S.k.splice(i,1);S.sira=(S.sira-1+S.k.length)%S.k.length;sonraki(S);}}
}
function sahipKare(dt){
  var S=U.S;if(!S||S.durum!=='oyun'||!U.sahip())return;
  if(S.bek){bekS-=dt;if(bekS<=0)sonraki(S);return;}
  S.sure-=dt;
  if(S.sure<-1.2){if(S.mod==='301'){S.k[S.sira].atis=3;sonraki(S);}else{S.bek=1;bekS=.6;U.yay();}return;}
  var p=S.k[S.sira];
  if(S.mod==='301'&&p.bot&&(botS-=dt)<=0){botS=9;var h=botHedef(p.puan),x=h[0]+M.gauss()*.034,y=h[1]+M.gauss()*.034;atisYap(p.id,x,y,new T.Vector3(.25,-.1,CIZGI-.3));}
}
function botHedef(k){if(k<=20)return hedefNokta(k,1);if(k<=60&&k%3===0)return hedefNokta(k/3,3);if(k<=40&&k%2===0)return hedefNokta(k/2,2);if(k<60)return hedefNokta(Math.max(1,k-40>0?k-40:k-20),1);return hedefNokta(20,3);}
/* atisi herkese goster, saplaninca sahibe bildir */
function atisYap(kim,x,y,p0){
  var S=U.S,t=S.tur,i=U.bul(kim);L.yolla({k:'at',x:+x.toFixed(4),y:+y.toFixed(4),i:i,kim:kim});
  firlat({x:x,y:y,i:i,kim:kim,p0:p0,son:function(){if(!U.S)return;var m={a:'at',x:x,y:y,t:t};if(kim!==L.benId){if(U.sahip())hareket(U.S,kim,m);}else U.har(m);}});
}

/* ---------- durum degisince ekran ---------- */
var sonTur=-1,sonDurum='',rob=null;
function degisti(S,once){
  tabelaYaz();if(!rob&&S)rob=M.robotYeri(L,M.RENK[1],DX+CIZGI+.45,DZ+1,-PI/2);if(rob){rob.goster(S&&S.k[1]&&S.k[1].bot);if(S)rob.oyna(S.durum==='bitti'?(S.kazanan==='bot1'?'sevin':'uzul'):'bekle');}
  if(!S){oklar=[];sonTur=-1;sonDurum='';bil();return;}
  if(S.tur!==sonTur){sonTur=S.tur;oklar=oklar.filter(function(a){return a.d==='ucus';});S.d.forEach(function(d){oklar.push({d:'sap',x:d[0],y:d[1],i:d[2],t:1,eg:-.2,yn:0,sal:d[0]*40});});benAtis=0;tut=null;if(X.acik)siraYazi(S);}
  var bi=U.bul(L.benId);if(X.acik&&bi>=0)M.koy(L,L.benId,DX+CIZGI+.4+Math.floor(bi/3)*.9+(S.mod==='301'&&S.durum==='oyun'&&S.sira!==bi?.25:0),DZ+[0,.95,-.95][bi%3],-PI/2);
  if(S.durum!==sonDurum){
    var e=sonDurum;sonDurum=S.durum;
    if(S.durum==='bitti'&&e==='oyun')bitisGoster(S);
  }
  if(S.yandi&&S.bek===2&&X.acik&&yandiT!==S.tur){yandiT=S.tur;X.ui.buyuk('Fazla geldi!','Bu elin puanı silindi',1.4);M.ses('yazik');}
  bil();
}
var yandiT=-1,benAtis=0;
function siraYazi(S){
  if(S.durum!=='oyun')return;
  if(S.mod==='hizli'){X.ui.buyuk('Başla!','3 ok, en çok puan',1);M.ses('basla');return;}
  var p=S.k[S.sira];if(p.id===L.benId){X.ui.buyuk('Sıra sende','Kalan '+p.puan,1);M.ses('basla',{v:.7});}
}
function siraliK(S){return S.k.map(function(p,i){return {p:p,i:i};}).sort(function(a,b){return S.mod==='301'?a.p.puan-b.p.puan:b.p.puan-a.p.puan;}).map(function(a){return a.p;});}
var odulTur=-1;
function bitisGoster(S){
  var k=S.k[U.bul(S.kazanan)];if(!k)return;var ben=k.id===L.benId;
  M.konfeti(L,dunya(0,.2,.5),X.acik?80:40);if(!k.bot)M.oyna(L,k.id,'sevin',true);
  S.k.forEach(function(p){if(p.id!==k.id&&!p.bot)M.oyna(L,p.id,S.k.length>2?'alkis':'uzul',S.k.length<3);});
  var ii=U.bul(L.benId),b=S.k[ii];
  if(b&&odulTur!==S.tur){odulTur=S.tur;L.odul(ben&&S.k.length>1?12:4,ben&&S.k.length>1?'Dart birincisi':'Dart oynadın');rek=null;
    if(S.mod==='hizli')rek=M.rekor('dart-hizli',b.puan);else if(ben)rek=M.rekor('dart-301',b.ok,true);}
  if(X.acik){M.ses(ben||!b?'kazan':'yazik');}
}
var rek=null;
function bil(){if(X&&X.acik)ciz();}
function ciz(){
  var S=U.S,ui=X.ui;if(!ui||X.kuralda)return;if(!S){ui.kartKapat();return;}
  ui.skor(S.durum==='bekle'?[]:S.k.map(function(p,i){return {ad:p.id===L.benId?'Sen':p.ad,hayvan:p.hayvan,renk:M.RENK[i%8],puan:p.puan,on:S.durum==='oyun'&&S.mod==='301'&&S.sira===i};}));
  if(S.durum==='bekle')ui.bekle({baslik:'Dart',yazi:U.insan()>1?'Kim daha keskin?':S.mod==='301'?'Tek başınasın: rakibin kurmalı robot':'Tek başınasın: rekorunu kır',mod:S.mod,sahip:U.sahip(),kisiler:S.k,
    modlar:[{id:'301',ad:'301',yazi:'Sırayla at, sıfıra ilk inen kazanır'},{id:'hizli',ad:'Hızlı 3 atış',yazi:'Herkes aynı anda, en çok puan'}],sec:function(m){U.har({a:'mod',m:m});},basla:function(){U.har({a:'basla'});}});
  else if(S.durum==='bitti'){var k=S.k[U.bul(S.kazanan)],ben=k&&k.id===L.benId;
    ui.sonuc({baslik:S.k.length<2?S.k[0].puan+' puan':ben?'Kazandın!':(k?k.ad:'')+' kazandı',yazi:rek&&(rek.kirildi||rek.ilk)?'Yeni rekorun: '+rek.rekor+(S.mod==='301'?' ok':' puan'):rek&&rek.rekor!=null?'Rekorun: '+rek.rekor+(S.mod==='301'?' ok':' puan'):'',sira:siraliK(S),sahip:U.sahip(),tekrar:function(){U.har({a:'basla'});}});}
  else ui.kartKapat();
}
function ipucu(){
  var S=U.S,y='';if(!S||S.durum!=='oyun'){X.ui.ipucu('');return;}
  if(atabilir())y=S.sure<6?'Acele et! '+Math.max(0,Math.ceil(S.sure)):benAtis||tut?'':L.mobil?'Basılı tut, kaydırıp nişan al, bırakınca at':'Fareyle nişan al. Basılı tut, bırakınca at';
  else if(S.mod==='301'){var p=S.k[S.sira];if(p&&p.id!==L.benId)y=(U.icinde()?'':'İzliyorsun. ')+'Sıra: '+p.ad;}
  else y=U.icinde()?(S.k[U.bul(L.benId)].atis>=3?'Diğerleri atıyor…':''):'İzliyorsun, sonraki oyuna girersin';
  X.ui.ipucu(y);
}
function tabelaYaz(){
  var S=U&&U.S;if(!S||S.durum==='bekle'){var r=M.rekor('dart-hizli').rekor;tab.yaz({baslik:'DART',satir:[],yazi:S?'Oyuncular toplanıyor':'Yaklaş, oku kap'+(r?'\nRekorun '+r+' puan':'')});return;}
  tab.yaz({baslik:S.mod==='301'?'301':'HIZLI 3',sag:S.durum==='bitti'?'Bitti':'',satir:(S.durum==='bitti'?siraliK(S):S.k).map(function(p){var i=S.k.indexOf(p);return {ad:p.ad,renk:M.RENK[i%8],puan:p.puan,on:S.durum==='bitti'?p.id===S.kazanan:S.mod==='301'&&S.sira===i};})});
}

/* ---------- nisan ---------- */
var nis={x:0,y:-.12},tut=null,zam=0,isa=null,halka=null,son=null,px=.001;
function atabilir(){var S=U.S,i=S?U.bul(L.benId):-1;if(i<0||S.durum!=='oyun'||S.bek||X.kuralda)return false;var p=S.k[i];benAtis=Math.max(benAtis,p.atis);return benAtis<3&&(S.mod==='hizli'?S.sure>0:S.sira===i&&benAtis===p.atis);}
function gir(){
  if(!halka){ // nisan halkasi: iki ince halka + nokta
    var h=function(r,k,c){return new T.Mesh(new T.RingGeometry(r-k,r,40),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.95,depthTest:false}));};
    halka=new T.Group();var a=h(1.1,.3,0x0c2c42),b=h(1,.16,0xffffff),n=new T.Mesh(new T.CircleGeometry(.0055,16),new T.MeshBasicMaterial({color:0xffd766,depthTest:false,transparent:true}));halka.dis=new T.Group();halka.dis.add(a,b);halka.add(halka.dis,n);halka.nk=n;[a,b,n].forEach(function(m,i){m.renderOrder=20+i;});halka.visible=false;G.add(halka);
  }
  M.oyna(L,L.benId,'bekle');
  nis.x=0;nis.y=-.12;yakin=0;
  M.isaret(X.ui.alan,{
    bas:function(p){if(!tut&&atabilir()){tut={t:0,id:p.id};son=p;if(!p.dok)fare(p);M.ses('tik',{p:.7});}},
    cek:function(p){if(!tut||tut.id!==p.id)return;if(p.dok){nis.x+=(p.x-son.x)*px*1.05;nis.y-=(p.y-son.y)*px*1.05;kisit();son=p;}else fare(p);},
    gez:fare,birak:function(p){if(tut&&tut.id===p.id)birak();},iptal:function(){tut=null;}
  });
  kamKoy(true);
}
var ray=new T.Raycaster(),duz=new T.Plane(new T.Vector3(1,0,0),-DX),_n=new T.Vector2();
function fare(p){_n.set(p.x/p.w*2-1,1-p.y/p.h*2);ray.setFromCamera(_n,L.kamera);var q=ray.ray.intersectPlane(duz,_v);if(q){G.worldToLocal(q);nis.x=q.x;nis.y=q.y;kisit();}}
function kisit(){nis.x=M.sik(nis.x,-.6,.6);nis.y=M.sik(nis.y,-.6,.6);}
/* titreme genligi: once toparlanir, uzun tutunca el yorulur */
function genlik(t){return t<.85?M.kar(.055,.012,M.yum(t/.85)):t<2.2?.012:Math.min(.07,.012+(t-2.2)*.026);}
function titre(t,g){return [g*(Math.sin(t*3.1+1)*.62+Math.sin(t*7.3)*.38),g*(Math.cos(t*2.7)*.62+Math.sin(t*6.1+2)*.38)];}
function birak(){
  if(!tut)return;var t=tut.t;tut=null;if(!atabilir()||t<.08)return;
  var g=genlik(t),s=titre(zam,g),x=nis.x+s[0]+M.gauss()*.003,y=nis.y+s[1]+M.gauss()*.003;benAtis++;var p0=el?el.p.clone():new T.Vector3(.1,-.2,1.4);el=null;atisYap(L.benId,x,y,p0);
}
function tusBas(c){if(c==='Space'&&!tut&&atabilir())tut={t:0,id:'k'};}
function tusBirak(c){if(c==='Space'&&tut&&tut.id==='k')birak();}
function kamKoy(ilk){
  var S=U.S,kart=S&&S.durum!=='oyun',f=42,d=Math.max(M.sigdir(L,1.0,1.24,f),1.55),x=0,y=0,h=ilk?3.4:5,dik=L.kamera.aspect<.8;
  if(kart||!S){d=M.sik(M.sigdir(L,1.7,2.5,f),2.3,2.42);y=dik?-.55:-.45;x=dik?.25:.3;}
  else if(yakin>0){X.kam.git(dunya(yakinP.x+.34,yakinP.y+.1,d*.42),dunya(yakinP.x*.95,yakinP.y*.95,.04),f,7);return;}
  else if(tut){d*=.87;x=nis.x*.3;y=nis.y*.3;}
  X.kam.git(dunya(x*.8,y*.8+.06,d),dunya(x,y,0),f,h);
  px=2*d*Math.tan(f*PI/360)/Math.max(1,X.ui.kok.clientHeight);
}
var _ep=new T.Vector3(),_eq=new T.Quaternion();
function nisanKare(dt){
  if(yakin>0)yakin-=dt;var a=atabilir()&&yakin<.1,S=U.S;
  var kx=X.tus.eks('ArrowLeft','ArrowRight','KeyA','KeyD'),ky=X.tus.eks('ArrowDown','ArrowUp','KeyS','KeyW');if(kx||ky){nis.x+=kx*dt*.42;nis.y+=ky*dt*.42;kisit();}
  zam+=dt;if(tut)tut.t+=dt;if(tut&&(tut.t>5.5)){birak();}
  halka.visible=a;
  if(a){
    var g=tut?genlik(tut.t):.03,s=titre(zam,tut?g:.012),r=.018+g*1.15;halka.position.set(nis.x+s[0],nis.y+s[1],.03);halka.dis.scale.setScalar(r);
    var gz=tut?.12*M.yum(tut.t/.35):0,kz=L.kamera.position.x-DX,p=_ep.set(-(L.kamera.position.z-DZ)*.8+nis.x*.2+.07,(L.kamera.position.y-DY)*.8+nis.y*.2-.1,kz-.5+gz);
    if(!el)el={p:p.clone().add(_v.set(.1,-.35,.2)),q:new T.Quaternion()};
    el.p.lerp(p,1-Math.exp(-14*dt));_v.set(halka.position.x,halka.position.y+.12,0).sub(el.p).normalize();el.q.setFromUnitVectors(_z,_v);
  }else el=null;
  ipucu();kamKoy();X.kam.kare(dt);
}
function cik(){U.ayril();tut=null;el=null;if(halka)halka.visible=false;sonTurSifir();}
function sonTurSifir(){if(!U.S){oklar=[];sonTur=-1;}}

/* ---------- kural kartlari ---------- */
function mini(c,x,y,r){M.dai(c,x,y,r,'#22272c');for(var i=0;i<20;i++){c.beginPath();c.moveTo(x,y);c.arc(x,y,r*.84,-PI/2-PI/20+i*PI/10,-PI/2+PI/20+i*PI/10);c.fillStyle=i%2?'#f3dfb4':'#1f2226';c.fill();}for(i=0;i<20;i++)[[.84,.78],[.54,.47]].forEach(function(k){c.beginPath();c.arc(x,y,r*(k[0]+k[1])/2,-PI/2-PI/20+i*PI/10,-PI/2+PI/20+i*PI/10);c.strokeStyle=i%2?'#2f9a5c':'#d8392f';c.lineWidth=r*(k[0]-k[1])*1.2;c.lineCap='butt';c.stroke();});c.lineCap='round';M.dai(c,x,y,r*.12,'#2f9a5c');M.dai(c,x,y,r*.06,'#d8392f');}
var KURAL=[
  {baslik:'Basılı tut, nişan al',yazi:'Fareyle nişan al, **basılı tut**. Halka küçülünce **bırak**. Çok beklersen elin titrer.',ciz:M.kartCiz(function(c,t){mini(c,50,42,38);var f=t%2.6,g=f<1.6?14-9*M.yum(f/1.2):5,x=50+Math.sin(t*3)*2,y=42;M.dai(c,x,y,g,null,'#fff',2.6);if(f>1.7)M.dai(c,50,42,3,'#ffd766','#3a2c00',1.4);M.el(c,58,64,f<1.6);})},
  {baslik:'İnce halkalar değerli',yazi:'Dıştaki halka puanı **ikiye**, içteki **üçe** katlar. Tam orta **50**.',ciz:M.kartCiz(function(c,t){mini(c,50,50,44);var k=Math.floor(t%3);M.dai(c,50,50,k===0?35.6:k===1?22.2:3,null,'#ffd766',4);M.yaz(c,['x2','x3','50'][k],50,k===2?26:50,20,'#fff');})},
  {baslik:'301: tam sıfırda bitir',yazi:'Sırayla **3 ok** atılır, puanlar düşer. Fazla gelirse o el sayılmaz. Hızlı 3 atışta **en çok puan** kazanır.',ciz:M.kartCiz(function(c,t){var s=[301,241,120,40,0],i=Math.floor(t*1.1)%6;c.fillStyle='#1c3a40';M.yuv(c,12,18,76,64,10);c.fill();M.yaz(c,s[Math.min(4,i)],50,46,34,i>=4?'#ffd766':'#fdf3c4');M.yaz(c,i>=4?'Kazandın!':'kalan',50,70,11,'#bfe3df');})}
];

/* ---------- eklenti ---------- */
M.eklenti({ad:'dart',kur:kur,
  kare:function(dt,t){M.kare(L,dt,t);if(rob&&U.S)rob.kare(dt);if(U.S){U.kare(dt);if(U.S&&U.S.durum==='oyun'){if(U.sahip())sahipKare(dt);else U.S.sure-=dt;}}else if(U.istek)U.kare(dt);if(oklar.length||el||govde.count)if(hareketli||el||oklar.length!==govde.count||oklar.some(ucan))okKare(dt);if(X.acik)nisanKare(dt);},
  mesaj:function(kim,m){if(U.mesaj(kim,m))return;if(m.k==='at'&&isFinite(m.x)&&isFinite(m.y))firlat({x:+m.x,y:+m.y,i:m.i|0,kim:m.kim,p0:new T.Vector3(.2,-.1,CIZGI-.3)});},
  uyeDegisti:function(){U.uye();},kapat:function(){X.cik();}});
function ucan(a){return a.d!=='sap'||a.t<.9;}
window.BVMiniDart={puanla:puanla,R:R,SIRA:SIRA,ic:function(){return {U:U,X:X,oklar:oklar,nis:nis,atabilir:atabilir,atisYap:atisYap};}};
});
