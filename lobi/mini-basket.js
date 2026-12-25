/* Lobi mini oyunu: BASKET. Pota duvarda (-8.8, z=3), +x'e bakar. Sureli atis yarismasi, gercek top fizigi. */
(function(f){if(window.BVMini)return f(BVMini);(window.__bvMini=window.__bvMini||[]).push(f);if(!document.querySelector('script[src*="mini-ortak.js"]')){var s=document.createElement('script');s.src=((document.currentScript||{}).src||'lobi/x').replace(/[^\/]*$/,'')+'mini-ortak.js';document.head.appendChild(s);}})(function(M){
'use strict';
var T=THREE,PI=Math.PI,L,G,X,U,tab,cemG,file,fdoku,toplar=[],topGeo,topMat,hayMat,noktalar;
var DX=-8.8,DZ=3,RT=.122,CY=2.55,CR=.25,CB=.013,CZ=.42;      // top yaricapi, cember yuksekligi/yaricapi/boru/merkez
var PAN={x:.64,y0:2.4,y1:3.28,z:.05};                          // pano kutusu
var RA={z0:.06,z1:2.36,y0:.92,y1:.44,x:.72,h:1.55},ON={z:2.4,y:.66},SURE=45;
var EG=Math.atan((RA.y0-RA.y1)/(RA.z1-RA.z0)),EN=[0,Math.cos(EG),Math.sin(EG)];

/* ---------- gorunum ---------- */
function topDoku(){return M.doku(M.tuval(512,256,function(c,w,h){
  c.fillStyle='#e8762c';c.fillRect(0,0,w,h);for(var i=0;i<5200;i++){c.fillStyle=i%2?'rgba(120,45,5,.2)':'rgba(255,190,120,.16)';c.beginPath();c.arc(Math.random()*w,Math.random()*h,1.3,0,7);c.fill();}
  c.strokeStyle='#2b1a12';c.lineWidth=6;c.beginPath();c.moveTo(0,h/2);c.lineTo(w,h/2);[0,.5,1].forEach(function(u){c.moveTo(u*w,0);c.lineTo(u*w,h);});c.stroke();
  [.25,.75].forEach(function(u){c.beginPath();c.ellipse(u*w,h/2,w*.115,h*.36,0,0,7);c.stroke();});}),L);}
function kur(l){
  L=l;G=new T.Group();G.position.set(DX,0,DZ);G.rotation.y=PI/2;L.sahne.add(G);G.updateMatrixWorld(true);
  var mc='#ff7a59',kr='#fff3dc',lac='#264b5e',i,p=[];
  // pano
  p.push([M.kutu(1.44,1.02,.09,.045,3),lac,[0,2.84,-.045]],[M.kutu(PAN.x*2,PAN.y1-PAN.y0,.06,.03,3),kr,[0,2.84,.02]]);
  [[0,2.995,.5,.03],[0,2.635,.5,.03]].forEach(function(a){p.push([M.kutu(a[2],a[3],.012,.005),mc,[a[0],a[1],.049]]);});[-.235,.235].forEach(function(x){p.push([M.kutu(.03,.36,.012,.005),mc,[x,2.815,.049]]);});
  p.push([M.kutu(.3,.2,.06,.02),'#d8432c',[0,2.52,.07]]);
  // rampa govdesi, yan duvarlar, on tekne
  var orta=[(RA.z0+RA.z1)/2,(RA.y0+RA.y1)/2],uz=Math.hypot(RA.z1-RA.z0,RA.y0-RA.y1);
  p.push([M.kutu(1.46,.05,uz+.02,.02),'#3f8f7a',[0,orta[1]-.025,orta[0]],[EG,0,0]]);
  [-.77,.77].forEach(function(x){p.push([M.kutu(.09,1.0,2.52,.045,3),lac,[x,.52,1.25]],[M.kutu(.105,.07,2.54,.03),mc,[x,1.02,1.25]]);
    [.1,2.4].forEach(function(z){p.push([M.sil(.024,.024,.62,12),'#d9dee2',[x,1.33,z]]);});p.push([M.sil(.02,.02,2.32,10),'#d9dee2',[x,1.63,1.25],[PI/2,0,0]]);});
  p.push([M.kutu(1.6,.7,.09,.04,3),lac,[0,.35,2.47]],[M.kutu(1.62,.07,.11,.03),mc,[0,.7,2.47]]);
  for(i=0;i<3;i++)p.push([M.disk(.085,.02,.008,24),['#ffd766','#5ec26a','#3fa9f5'][i],[(i-1)*.36,.36,2.52],[PI/2,0,0]]);
  p.push([M.kutu(1.5,.016,.9,.008),'#2f4a52',[0,.008,3.15]]);
  G.add(M.kati(M.birlestir(p),M.mat(.5),{sabit:true}));var go=M.golge(2.3,3.3,.42);go.position.z=1.35;G.add(go);
  // yan fileler
  var ag=M.doku(M.tuval(64,64,function(c){c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.moveTo(0,0);c.lineTo(64,64);c.moveTo(64,0);c.lineTo(0,64);c.stroke();}),L);ag.wrapS=ag.wrapT=T.RepeatWrapping;
  var yag=ag.clone();yag.needsUpdate=true;yag.repeat.set(26,7);var ym=new T.MeshStandardMaterial({map:yag,alphaMap:null,transparent:true,opacity:.55,side:T.DoubleSide,roughness:.9,depthWrite:false});
  [-.77,.77].forEach(function(x){var m=new T.Mesh(new T.PlaneGeometry(2.3,.58),ym);m.position.set(x,1.33,1.25);m.rotation.y=PI/2;G.add(m);});
  // cember (vurunca esner) + file
  cemG=new T.Group();cemG.position.set(0,CY,.06);var c1=M.birlestir([[new T.TorusGeometry(CR,CB,12,48),'#f2542d',[0,0,CZ-.06],[PI/2,0,0]],[M.kutu(.1,.03,CZ-CR-.05,.012),'#f2542d',[0,-.005,(CZ-CR-.06)/2]]]);cemG.add(M.kati(c1,M.mat(.35,.25)));G.add(cemG);cemG.a=0;cemG.v=0;
  fdoku=ag.clone();fdoku.needsUpdate=true;fdoku.repeat.set(12,5);
  file={n:20,m:6,h:.44};var fg=new T.CylinderGeometry(1,1,1,file.n,file.m,true);file.g=fg;file.o=new Float32Array((file.n+1)*(file.m+1));file.ov=new Float32Array(file.o.length);file.y=0;file.yv=0;file.uy=true;
  var fm=new T.Mesh(fg,new T.MeshStandardMaterial({map:fdoku,alphaTest:.4,side:T.DoubleSide,roughness:.95}));fm.position.set(0,CY-.012,CZ);fm.castShadow=true;fm.frustumCulled=false;fm.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:fdoku,alphaTest:.4});G.add(fm);fileYaz();
  tab=M.tabela(L,{w:1.1,h:.62,cerceve:'#264b5e'});tab.g.position.set(0,3.74,-.14);G.add(tab.g);
  topGeo=new T.SphereGeometry(RT,28,20);topMat=new T.MeshStandardMaterial({map:topDoku(),roughness:.72});hayMat=topMat.clone();hayMat.transparent=true;hayMat.opacity=.45;
  // rampada bekleyen suslu toplar
  [[-.42,2.24],[.05,2.24],[.46,2.24]].forEach(function(a,i){var m=M.kati(topGeo,topMat);m.position.set(a[0],RA.y1+RT/Math.cos(EG)+(RA.z1-a[1])*Math.tan(EG),a[1]);m.rotation.set(i*2,i+1,i);m.updateMatrix();m.matrixAutoUpdate=false;G.add(m);});
  noktalar=new T.InstancedMesh(new T.SphereGeometry(.022,10,8),new T.MeshBasicMaterial({color:0xfff4d0,transparent:true,opacity:.9}),12);noktalar.visible=false;noktalar.frustumCulled=false;G.add(noktalar);
  X=M.sahne(L,{ad:'basket',kural:KURAL,tusBas:tusBas,tusBirak:tusBirak,gir:gir,hazir:function(){U.katil();ciz();},cik:cik});
  U=M.oturum(L,{enCok:8,yeni:function(S){S.tur=0;},hareket:hareket,degisti:degisti});
  L.nokta({pos:[DX+3.3,0,DZ],r:1.6,etiket:'Basket',ikon:'🏀',ac:function(){X.ac();}});tabelaYaz();M.engel(L,[-8.95,-6.27,2.2,3.8,1.05]);
}
function dunya(x,y,z){return new T.Vector3(x,y,z).applyMatrix4(G.matrixWorld);}
/* file: her dugumun disa acilmasi yayli */
function fileYaz(){
  var p=file.g.attributes.position,n=file.n+1,j,i;
  for(j=0;j<=file.m;j++){var v=j/file.m,r0=M.kar(CR-.004,.145,Math.pow(v,.75)),y=-v*(file.h+file.y);for(i=0;i<n;i++){var a=i/file.n*2*PI,r=r0+file.o[j*n+i%file.n];p.setXYZ(j*n+i,Math.sin(a)*r,y,Math.cos(a)*r);}}
  p.needsUpdate=true;file.g.computeVertexNormals();
}
function fileKare(dt,t){
  var n=file.n+1,k,i,j,e=0,uy=false;
  for(k=0;k<toplar.length;k++){var b=toplar[k],d=CY-b.p.y;if(d>-RT&&d<file.h+.2&&Math.hypot(b.p.x,b.p.z-CZ)<CR+.1){uy=true;
    for(j=1;j<=file.m;j++){var v=j/file.m,y=v*file.h,r0=M.kar(CR,.145,Math.pow(v,.75)),dy=y-d,h2=RT*RT-dy*dy;if(h2<=0)continue;var hr=Math.sqrt(h2)+.012;for(i=0;i<file.n;i++){var a=i/file.n*2*PI,s=Math.sin(a),c=Math.cos(a),pr=b.p.x*s+(b.p.z-CZ)*c,gen=pr+hr-r0;if(gen>file.o[j*n+i]){file.ov[j*n+i]=Math.max(0,file.ov[j*n+i]);file.o[j*n+i]=M.kar(file.o[j*n+i],gen,.5);}}}
    if(b.v.y<0&&d>0)file.yv+=dt*6;}}
  if(!uy&&!file.uy)return;
  for(j=1;j<=file.m;j++)for(i=0;i<file.n;i++){k=j*n+i;file.ov[k]+=(-190*file.o[k]-9*file.ov[k])*dt;file.o[k]+=file.ov[k]*dt;e+=Math.abs(file.o[k])+Math.abs(file.ov[k])*.05;}
  file.yv+=(-160*file.y-8*file.yv)*dt;file.y+=file.yv*dt;e+=Math.abs(file.y)*4;file.uy=e>.02;if(!file.uy){file.o.fill(0);file.ov.fill(0);file.y=file.yv=0;}
  fileYaz();
}

/* ---------- top fizigi: 1/240 sn sabit adim ---------- */
var _r=new T.Vector3(),_t=new T.Vector3(),_w=new T.Vector3(),_q=new T.Quaternion();
function carp(b,nx,ny,nz,gir,e,mu){
  var v=b.v,w=b.w;b.p.x+=nx*gir;b.p.y+=ny*gir;b.p.z+=nz*gir;
  var vn=v.x*nx+v.y*ny+v.z*nz;if(vn>=0)return 0;var jn=-(1+(vn>-.25?0:e))*vn;v.x+=jn*nx;v.y+=jn*ny;v.z+=jn*nz;
  _r.set(-nx*RT,-ny*RT,-nz*RT);_t.copy(w).cross(_r).add(v);var tn=_t.x*nx+_t.y*ny+_t.z*nz;_t.x-=tn*nx;_t.y-=tn*ny;_t.z-=tn*nz;var h=_t.length();
  if(h>1e-5){var j=Math.min(mu*jn,.4*h);_t.multiplyScalar(-j/h);v.add(_t);_r.cross(_t).multiplyScalar(1/(.6667*RT*RT));w.add(_r);}
  return -vn;
}
function kutuCarp(b,x0,x1,y0,y1,z0,z1,e){
  var p=b.p,cx=M.sik(p.x,x0,x1),cy=M.sik(p.y,y0,y1),cz=M.sik(p.z,z0,z1),dx=p.x-cx,dy=p.y-cy,dz=p.z-cz,d=dx*dx+dy*dy+dz*dz;
  if(d>=RT*RT)return 0;if(d<1e-9)return carp(b,0,0,1,z1+RT-p.z,e,.3);d=Math.sqrt(d);return carp(b,dx/d,dy/d,dz/d,RT-d,e,.35);
}
function topAdim(b,h){
  var p=b.p,v=b.v,s,d;b.oy=p.y;
  v.y-=9.8*h;s=Math.exp(-.06*h);v.multiplyScalar(s);
  var dx=p.x,dz=p.z-CZ,yr=Math.hypot(dx,dz);
  // file icinde: yavaslar, ortaya toplanir
  if(p.y<CY-.03&&p.y>CY-file.h-.05&&yr<CR&&b.ust){s=Math.exp(-7*h);v.x=v.x*s-dx*22*h;v.z=v.z*s-dz*22*h;if(v.y<-2.3)v.y+=(-2.3-v.y)*9*h;}
  p.addScaledVector(v,h);
  // cember
  dx=p.x;dz=p.z-CZ;yr=Math.hypot(dx,dz);
  if(yr>1e-6&&Math.abs(p.y-CY)<RT+CB){var qx=dx/yr*CR,qz=dz/yr*CR,ax=dx-qx,ay=p.y-CY,az=dz-qz;d=Math.sqrt(ax*ax+ay*ay+az*az);if(d<RT+CB&&d>1e-6){s=carp(b,ax/d,ay/d,az/d,RT+CB-d,.52,.35);if(s>.25){b.cem=1;ses(b,'cember',s,.95+Math.random()*.1);cemG.v-=s*(dz>0?1.1:.3);b.dur=0;}}}
  s=kutuCarp(b,-PAN.x,PAN.x,PAN.y0,PAN.y1,-.1,PAN.z,.62);if(s>.3){b.pan=1;ses(b,'pano',s,1);panS=Math.min(1,s*.2);}
  kutuCarp(b,-.05,.05,CY-.02,CY+.01,0,CZ-CR,.4);
  if(p.z<RT-.0){s=carp(b,0,0,1,RT-p.z,.5,.4);if(s>.4)ses(b,'pano',s*.5,.8);}
  // sayi: cemberin icinden asagi
  if(b.oy>=CY&&p.y<CY&&v.y<0&&yr<CR-.02)b.ust=1;
  if(b.ust&&!b.say&&p.y<CY-.2){if(yr<CR){b.say=1;sayi(b);}else b.ust=0;}
  if(p.y>CY)b.ust=0;
  // rampa, yanlar, on tekne, yer
  if(p.y<RA.h+.1&&p.z<ON.z+.15){
    if(Math.abs(p.x)<RA.x+.1&&p.z<ON.z){var yr2=RA.y0-(p.z-RA.z0)*Math.tan(EG),uz=(p.y-yr2)*EN[1];if(uz<RT&&uz>-.25){s=carp(b,EN[0],EN[1],EN[2],RT-uz,.58,.5);if(s>.5)ses(b,'seksek',s,1.15);else{v.x*=1-.9*h;b.yer=1;}}
      if(Math.abs(p.x)>RA.x-RT){s=carp(b,p.x>0?-1:1,0,0,Math.abs(p.x)-RA.x+RT,p.y>1.05?.2:.5,.2);}
      }
    else if(Math.abs(p.x)>RA.x+.1&&p.y<1.05&&Math.abs(p.x)<.82+RT)carp(b,p.x>0?1:-1,0,0,.82+RT-Math.abs(p.x),.5,.3);
    if(p.y<ON.y+RT)kutuCarp(b,-.8,.8,0,ON.y,ON.z,ON.z+.12,.4);
  }
  if(p.y<RT){s=carp(b,0,1,0,RT-p.y,.68,.5);if(s>.4)ses(b,'seksek',s,1);b.yer=1;b.disari=1;}
  if(b.yer){s=Math.exp(-.5*h);v.x*=s;v.z*=s;}
}
function ses(b,ad,s,p){M.ses(ad,{v:M.sik(s*.2,.06,.9)*(b.bnm||!X.acik?1:.35),p:p,pos:dunya(b.p.x,b.p.y,b.p.z)});}
function toplarCarp(){for(var i=0;i<toplar.length;i++)for(var j=i+1;j<toplar.length;j++){var a=toplar[i],b=toplar[j];if(a.i!==b.i)continue;_t.copy(b.p).sub(a.p);var d=_t.length();if(d>=2*RT||d<1e-5)continue;_t.multiplyScalar(1/d);var g=(2*RT-d)/2;a.p.addScaledVector(_t,-g);b.p.addScaledVector(_t,g);var vn=_w.copy(b.v).sub(a.v).dot(_t);if(vn<0){vn*=-.85;a.v.addScaledVector(_t,-vn);b.v.addScaledVector(_t,vn);}}}
var adimla=M.sabit(1/240,30),panS=0;
function yeniTop(o){
  var m=havuz.pop()||M.kati(topGeo,topMat);m.material=o.bnm||!X.acik?topMat:hayMat;m.castShadow=true;m.visible=true;m.scale.setScalar(1);G.add(m);
  var b={p:new T.Vector3().copy(o.p),v:new T.Vector3().copy(o.v),w:new T.Vector3(-11,0,o.v.x*3),m:m,i:o.i,bnm:o.bnm,t:0,ust:0,say:0,cem:0,pan:0,alev:o.alev,iz:0,seri:0};m.quaternion.setFromAxisAngle(_t.set(0,1,0),PI/2);toplar.push(b);if(toplar.length>18)sil(0);M.ses('vuus',{v:o.bnm?.8:.3,p:.8,pos:G.position});return b;
}
var havuz=[];
function sil(i){var b=toplar[i];if(b.bnm&&!b.say)kacti(b);G.remove(b.m);havuz.push(b.m);toplar.splice(i,1);}
function topKare(dt){
  if(toplar.length){
    adimla(dt,function(h){for(var i=0;i<toplar.length;i++)topAdim(toplar[i],h);toplarCarp();});
    for(var i=toplar.length-1;i>=0;i--){var b=toplar[i];b.t+=dt;b.m.position.copy(b.p);var w=b.w.length();if(w>.01){_q.setFromAxisAngle(_t.copy(b.w).multiplyScalar(1/w),w*dt);b.m.quaternion.premultiply(_q);}
      if(b.bnm&&!b.say&&!b.bitti&&(b.p.y<CY-.5&&b.v.y<0&&b.t>.5)){kacti(b);}
      if(b.alev&&b.t<1.3&&(b.iz-=dt)<0){b.iz=.025;M.parca(L,{p:dunya(b.p.x,b.p.y,b.p.z),n:2,renk:['#ffb02e','#ff7a2e','#ffe08a'],hiz:.25,yukari:.3,yer:-.6,omur:.4,boy:.085,dag:.08});}
      if(b.t>4.2)b.m.scale.setScalar(Math.max(.01,1-(b.t-4.2)/.3));if(b.t>4.5||!isFinite(b.p.x))sil(i);}
  }
  if(cemG.a||cemG.v){cemG.v+=(-420*cemG.a-14*cemG.v)*dt;cemG.a=M.sik(cemG.a+cemG.v*dt,-.16,.16);if(Math.abs(cemG.a)+Math.abs(cemG.v)<.004)cemG.a=cemG.v=0;cemG.rotation.x=-cemG.a;}
  if(toplar.length||file.uy)for(var k=0,n=Math.ceil(dt/.012);k<n;k++)fileKare(dt/n);
}

/* ---------- sayi ve seri ---------- */
var ben={puan:0,seri:0,enSeri:0,isabet:0,atis:0};
function sayi(b){
  var w=dunya(b.p.x,b.p.y,b.p.z),temiz=!b.cem&&!b.pan;ses(b,'file',5,temiz?1.1:.95);
  M.parca(L,{p:w,n:temiz?22:12,renk:temiz?['#ffd766','#fff','#ff9c6b']:['#fff','#ffe3b0'],hiz:.9,yer:3,omur:.6,boy:.035});
  if(!b.bnm||bitmis())return;
  ben.seri++;ben.isabet++;ben.enSeri=Math.max(ben.enSeri,ben.seri);var alev=ben.seri>=3,p=2+(temiz?1:0)+(alev?1:0);ben.puan+=p;b.bitti=1;
  M.ses('puan',{p:1+Math.min(8,ben.seri-1)*.075});if(X.acik){X.ui.uc(dunya(0,CY+.25,CZ),(temiz?'Tertemiz ':'')+'+'+p,temiz?'#ffd766':'#fff');X.kam.sar(.006);if(ben.seri===3)X.ui.buyuk('Alev aldın!','Seri sürdükçe +1',.9);}
  if(ben.seri===3)M.oyna(L,L.benId,'sevin',true);bildir();
}
function kacti(b){if(b.bitti)return;b.bitti=1;if(ben.seri>=3&&X.acik){X.ui.ipucu('');M.ses('yazik',{v:.5});}if(ben.seri){ben.seri=0;bildir();}}
function bildir(){U.har({a:'sk',t:U.S&&U.S.tur,p:ben.puan,s:ben.seri,i:ben.isabet,n:ben.atis,e:ben.enSeri});}
function bitmis(){var S=U.S;return !S||S.durum!=='oyun'||U.bul(L.benId)<0;}

/* ---------- oturum ---------- */
function hareket(S,id,m){
  var p=S.k[U.bul(id)];
  if(m.a==='basla'&&id===S.sahip&&S.durum!=='oyun'){S.k.forEach(function(q){q.puan=0;q.seri=0;q.isabet=0;q.atis=0;q.en=0;});S.durum='oyun';S.tur++;S.geri=3;S.sure=SURE;S.kazanan=null;U.yay();}
  else if(m.a==='sk'&&p&&S.durum==='oyun'&&m.t===S.tur){p.puan=Math.max(p.puan,m.p|0);p.seri=m.s|0;p.isabet=m.i|0;p.atis=m.n|0;p.en=m.e|0;U.yay();}
}
var sonDurum='',sonTur=-1,rek=null,sonSn=-1;
function siraliK(S){return S.k.slice().sort(function(a,b){return b.puan-a.puan||b.isabet-a.isabet;});}
function degisti(S,once){
  if(once&&S&&once!==S&&once.tur===S.tur&&S.durum==='oyun'&&Math.abs(once.sure-S.sure)<1&&Math.abs(once.geri-S.geri)<1){S.sure=once.sure;S.geri=once.geri;}
  if(S&&S.durum==='oyun'&&S.tur!==sonTur){sonTur=S.tur;ben={puan:0,seri:0,enSeri:0,isabet:0,atis:0};sonSn=-1;rek=null;tut=null;}
  if(S&&S.durum!==sonDurum){var e=sonDurum;sonDurum=S.durum;if(S.durum==='bitti'&&e==='oyun')bitis(S);}
  if(!S)sonDurum='';tabelaYaz();if(X.acik)ciz();
}
function bitis(S){
  var s=siraliK(S),k=s[0],b=S.k[U.bul(L.benId)];M.konfeti(L,dunya(0,CY,.6),X.acik?80:40);
  s.forEach(function(p,i){M.oyna(L,p.id,i===0?'sevin':S.k.length>2?'alkis':'uzul',true);});
  if(b){rek=M.rekor('basket',b.puan);var bir=k.id===b.id&&S.k.length>1;L.odul(bir?12:Math.min(8,2+Math.floor(b.puan/12)),bir?'Basket birincisi':'Basket oynadın');}
  if(X.acik)M.ses(!b||k.id===b.id?'kazan':'yazik');
}
function ciz(){
  var S=U.S,ui=X.ui;if(!ui||X.kuralda)return;if(!S){ui.kartKapat();return;}
  ui.skor(S.durum==='bekle'?[]:S.k.map(function(p,i){return {ad:p.id===L.benId?'Sen':p.ad,hayvan:p.hayvan,renk:M.RENK[i%8],puan:p.id===L.benId&&S.durum==='oyun'?ben.puan:p.puan,on:p.seri>=3};}));
  if(S.durum==='bekle'){var r=M.rekor('basket').rekor;ui.bekle({baslik:'Basket',yazi:SURE+' saniyede en çok sayı atan kazanır'+(r?'. Rekorun '+r:''),sahip:U.sahip(),kisiler:S.k,basla:function(){U.har({a:'basla'});}});}
  else if(S.durum==='bitti'){var s=siraliK(S),b=S.k[U.bul(L.benId)],yz=b?(rek&&rek.kirildi?'Yeni rekor! ':'')+b.isabet+'/'+b.atis+' isabet, en uzun seri '+b.en+(rek&&!rek.kirildi&&rek.rekor>b.puan?', rekorun '+rek.rekor:''):'';
    ui.sonuc({baslik:S.k.length<2?s[0].puan+' puan':s[0].id===L.benId?'Kazandın!':s[0].ad+' kazandı',yazi:yz,sira:s,sahip:U.sahip(),tekrar:function(){U.har({a:'basla'});}});}
  else ui.kartKapat();
}
function tabelaYaz(){
  var S=U.S,r=M.rekor('basket').rekor;if(!S||S.durum==='bekle'){tab.yaz({baslik:'BASKET',yazi:S?'Oyuncular toplanıyor':SURE+' saniye\nkaç sayı atarsın?'+(r?'\nRekorun '+r:'')});return;}
  tab.yaz({baslik:'BASKET',sag:S.durum==='bitti'?'Bitti':Math.max(0,Math.ceil(S.sure))+' sn',satir:siraliK(S).map(function(p){return {ad:p.ad+(p.seri>=3?' 🔥':''),renk:M.RENK[S.k.indexOf(p)%8],puan:p.puan,on:S.durum==='bitti'&&p===siraliK(S)[0]};})});
}

/* ---------- atis ---------- */
var tut=null,sx=0,hx=0,bekle=0,elTop=null,guc=0,aci=0,tz=0;
function atabilir(){var S=U.S;return !!S&&S.durum==='oyun'&&S.geri<=0&&S.sure>0&&U.icinde()&&!X.kuralda;}
/* guc 0..1, aci yatay sapma; cembere dogru egik atis */
function hizla(g,a){var dx=-hx,dz=CZ-2.72,n=Math.hypot(dx,dz),v=4.35+g*3.6,yy=v*Math.sin(PI/3),yt=v*Math.cos(PI/3),c=Math.cos(a),s=Math.sin(a);dx/=n;dz/=n;return new T.Vector3((dx*c-dz*s)*yt,yy,(dz*c+dx*s)*yt);}
function gir(){
  if(!elTop){elTop=M.kati(topGeo,topMat);elTop.visible=false;G.add(elTop);}
  M.isaret(X.ui.alan,{bas:function(p){if(!tut&&atabilir()){tut={id:p.id,x:p.x,y:p.y,h:p.h};guc=0;aci=0;}},
    cek:function(p){if(!tut||tut.id!==p.id)return;var dy=tut.y-p.y,dx=p.x-tut.x;guc=M.sik(dy/(tut.h*.42),0,1);aci=M.sik(Math.atan2(dx,Math.max(dy,tut.h*.08))*.45,-.45,.45);},
    birak:function(p){if(tut&&tut.id===p.id){tut=null;if(guc>.1)at();}},iptal:function(){tut=null;}});
  kamKoy(3.4);
}
function tusBas(c){if(c==='Space'&&!tut&&atabilir()){tut={id:'k'};guc=0;tz=0;}}
function tusBirak(c){if(c==='Space'&&tut&&tut.id==='k'){tut=null;at();}}
function at(){
  if(!atabilir()||bekle>0){return;}var i=U.bul(L.benId),v=hizla(guc,aci),p=new T.Vector3(hx,1.3,2.72),al=ben.seri>=3;ben.atis++;
  yeniTop({p:p,v:v,i:i,bnm:true,alev:al});L.yolla({k:'at',x:+hx.toFixed(3),v:[+v.x.toFixed(3),+v.y.toFixed(3),+v.z.toFixed(3)],i:i,al:al?1:0});
  bekle=.42;sx=(Math.random()*2-1)*.34;guc=0;
}
var _m=new T.Matrix4(),_v=new T.Vector3();
function elKare(dt){
  var S=U.S,a=atabilir();bekle=Math.max(0,bekle-dt);hx=M.yak(hx,sx,9,dt);
  var k=X.tus.eks('ArrowLeft','ArrowRight','KeyA','KeyD');if(k)aci=M.sik(aci+k*dt*.45,-.45,.45);
  if(tut&&tut.id==='k'){tz+=dt;guc=.5-.5*Math.cos(tz*2.6);}
  var oyun=S&&S.durum==='oyun'&&U.icinde();elTop.visible=!!oyun&&bekle<.25;
  if(elTop.visible){var g=M.yum(1-bekle/.25);elTop.scale.setScalar(Math.max(.01,g));elTop.position.set(hx,1.3-.14*(1-g)-(tut?.05*guc:0),2.72+(tut?guc*.1:0));elTop.rotation.x=tut?-guc*1.2:0;elTop.rotation.y=PI/2;}
  noktalar.visible=!!(tut&&a&&guc>.08&&bekle<=.1);
  if(noktalar.visible){var v=hizla(guc,aci),n=noktalar.count;for(var i=0;i<n;i++){var t=(i+1)*.052,b=1-.6*i/n;_m.makeScale(b,b,b).setPosition(hx+v.x*t,1.3+v.y*t-4.9*t*t,2.72+v.z*t);noktalar.setMatrixAt(i,_m);}noktalar.instanceMatrix.needsUpdate=true;}
  X.ui.ipucu(!oyun?(S&&S.durum==='oyun'?'İzliyorsun, sonraki oyuna girersin':''):S.geri<=0&&ben.atis<2&&!tut?(L.mobil?'Topu tut, yukarı kaydır, bırak':'Topu yukarı çekip bırak (ya da Boşluk tuşunu basılı tut)'):ben.seri>=2?'Seri '+ben.seri:'');
}
function kamKoy(h){
  var S=U.S,oyun=S&&S.durum==='oyun',dik=L.kamera.aspect<.8;
  if(oyun)X.kam.git(dunya(hx*.55,1.74,4.02),dunya(hx*.2,1.98,.4),dik?54:50,h||6);
  else X.kam.git(dunya(dik?.1:.9,2.0,4.3),dunya(dik?.1:.35,dik?1.55:1.75,.3),52,h||4);
}
function saatKare(dt){
  var S=U.S,o;if(!S||S.durum!=='oyun'){if(X.acik)X.ui.saat('');return;}
  if(S.geri>0){S.geri-=dt;o=Math.ceil(S.geri);if(o!==sonSn&&X.acik){sonSn=o;if(o>0){X.ui.buyuk(o,'',.7);M.ses('say');}else{X.ui.buyuk('At!','',.7);M.ses('basla');}}if(X.acik)X.ui.saat(SURE);return;}
  S.sure-=dt;o=Math.max(0,Math.ceil(S.sure));if(o!==sonSn){sonSn=o;tabelaYaz();if(X.acik){X.ui.saat(o,o<=10);if(o<=5&&o>0)M.ses('say',{p:1.2,v:.7});if(o===0)X.ui.buyuk('Süre bitti','',1);}}
  if(window.bvEk)bvEk.sayac(X.acik?S.sure:null);
  if(U.sahip()&&S.sure<-2.2){S.durum='bitti';U.yay();}
}
function cik(){U.ayril();tut=null;elTop.visible=false;noktalar.visible=false;for(var i=toplar.length-1;i>=0;i--)if(toplar[i].bnm)toplar[i].bitti=1;}

/* ---------- kurallar ---------- */
function pota(c,x,y){c.fillStyle='#fff3dc';c.strokeStyle='#264b5e';c.lineWidth=3;M.yuv(c,x-20,y-26,40,28,4);c.fill();c.stroke();c.strokeStyle='#ff7a59';c.lineWidth=2;c.strokeRect(x-8,y-16,16,12);c.lineWidth=3.4;c.strokeStyle='#f2542d';c.beginPath();c.ellipse(x,y+3,11,3.4,0,0,7);c.stroke();c.strokeStyle='#9fb8c4';c.lineWidth=1.3;for(var i=-3;i<=3;i++){c.beginPath();c.moveTo(x+i*3.4,y+6);c.lineTo(x+i*2.1,y+19);c.stroke();}}
function topC(c,x,y,r){M.dai(c,x,y,r,'#e8762c','#2b1a12',1.6);c.beginPath();c.moveTo(x-r,y);c.lineTo(x+r,y);c.moveTo(x,y-r);c.lineTo(x,y+r);c.lineWidth=1.2;c.stroke();}
var KURAL=[
  {baslik:'Topu yukarı kaydır',yazi:'Topu **yukarı çek**, bırak. Uzun çekersen güçlü gider. **Noktalar** yolu gösterir.',ciz:M.kartCiz(function(c,t){pota(c,50,34);var f=t%2.2,k=M.yum(f/1.1);if(f<1.2){topC(c,50,82,9);M.ok(c,68,86,68,86-26*k);M.el(c,68,86-26*k,true);}else{var u=M.sik((f-1.2)/.8,0,1);topC(c,50,82-44*u-30*Math.sin(u*PI),9-3*u);}})},
  {baslik:'Üst üste sok, alev al',yazi:'**3 isabetten** sonra her sayı **+1**. Kaçırınca seri sıfırlanır.',ciz:M.kartCiz(function(c,t){pota(c,50,36);var n=Math.floor(t*1.4)%4;for(var i=0;i<3;i++){topC(c,26+i*24,82,9);if(i<n)M.yaz(c,'✓',26+i*24,64,13,'#2f9a5c');}if(n===3)M.yaz(c,'+1',84,40,18,'#ff7a59');})},
  {baslik:SURE+' saniye',yazi:'Herkes **aynı anda** atar. Çembere değmeden giren top **fazladan 1 puan**.',ciz:M.kartCiz(function(c,t){M.dai(c,50,50,34,'#fff','#264b5e',5);c.beginPath();c.moveTo(50,50);c.arc(50,50,29,-PI/2,-PI/2+2*PI*(1-(t*.25)%1));c.closePath();c.fillStyle='#ffd766';c.fill();M.yaz(c,Math.ceil(SURE*(1-(t*.25)%1)),50,52,26);})}
];

M.eklenti({ad:'basket',kur:kur,
  kare:function(dt,t){M.kare(L,dt,t);if(U.S||U.istek)U.kare(dt);if(U.S&&U.S.durum==='oyun')saatKare(dt);if(toplar.length||file.uy||cemG.a||cemG.v)topKare(dt);if(X.acik){var bi=U.bul(L.benId);if(bi>=0&&bi!==X.yer){X.yer=bi;M.koy(L,L.benId,DX+4.75+Math.floor(bi/3)*.9,DZ+[0,.95,-.95][bi%3]*-1,-PI/2);}elKare(dt);kamKoy();X.kam.kare(dt);if(U.S&&U.S.durum!=='oyun')X.ui.saat('');}else X.yer=-1;},
  mesaj:function(kim,m){if(U.mesaj(kim,m))return;if(m.k==='at'&&m.v&&m.v.every(isFinite))yeniTop({p:new T.Vector3(M.sik(+m.x||0,-.5,.5),1.3,2.72),v:new T.Vector3(m.v[0],m.v[1],m.v[2]),i:m.i|0,bnm:false,alev:m.al});},
  uyeDegisti:function(){U.uye();},kapat:function(){X.cik();}});
window.BVMiniBasket={ic:function(){return {U:U,X:X,toplar:toplar,ben:ben,at:function(g,a){bekle=0;guc=g;aci=a||0;at();},atabilir:atabilir,yeniTop:yeniTop,topAdim:topAdim,sx:function(v){sx=hx=v;},tut:function(v){tut=v?{id:'t'}:null;guc=v||0;}};}};
});
