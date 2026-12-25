/* Lobi masasindaki oyuncaklar: stres carki, balon, para firlatma yarismasi, masaya davul. Masa (0,0,0) r=1.5, ustu y=0.78. */
(function(f){if(window.BVMini)return f(BVMini);(window.__bvMini=window.__bvMini||[]).push(f);if(!document.querySelector('script[src*="mini-ortak.js"]')){var s=document.createElement('script');s.src=((document.currentScript||{}).src||'lobi/x').replace(/[^\/]*$/,'')+'mini-ortak.js';document.head.appendChild(s);}})(function(M){
'use strict';
var T=THREE,PI=Math.PI,L,G,X,U,TY=.782,TR=1.5,sec='cark';
var _v=new T.Vector3(),_m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_b=new T.Vector3(1,1,1);
var RENK=['#ff6b5e','#3fa9f5','#ffc93c','#5ec26a','#b07cf2','#ff8fc0'];

/* ================= STRES CARKI ================= */
var cark={a:0,w:0,g:null,p:new T.Vector3(-.72,TY,.1),ug:null,tut:null,en:0,son:0};
function carkKur(){
  var g=new T.Group(),d=new T.Group();g.position.copy(cark.p);
  var ay=M.kati(M.birlestir([[M.torna([[0,0],[.15,0],[.16,.012],[.13,.03],[.05,.05],[.03,.075],[0,.075]],36),'#33434d',[0,0,0]]]),M.mat(.45),{sabit:true});
  var p=[],i;for(i=0;i<3;i++){var a=i*2*PI/3,x=Math.sin(a),z=Math.cos(a);p.push([M.disk(.088,.036,.013,36),RENK[[0,2,1][i]],[x*.165,0,z*.165]],[M.kutu(.095,.034,.14,.015,3),'#fff3dc',[x*.075,0,z*.075],[0,a,0]],[new T.TorusGeometry(.053,.012,10,30),'#dfe5e9',[x*.165,.012,z*.165],[PI/2,0,0]],[M.disk(.043,.042,.01,28),'#4a5a64',[x*.165,0,z*.165]]);}
  p.push([M.disk(.062,.046,.014,32),'#dfe5e9',[0,.004,0]],[M.disk(.044,.06,.016,28),'#ffd766',[0,.006,0]]);
  d.add(M.kati(M.birlestir(p),M.mat(.34,.08,{color:0xa8a8a8})));d.position.y=.1;
  var t=M.doku(M.tuval(256,256,function(c){[[0,'255,107,94'],[1,'255,201,60'],[2,'63,169,245']].forEach(function(k){for(var j=0;j<60;j++){var a=k[0]*2*PI/3+j/60*2.1;c.strokeStyle='rgba('+k[1]+','+(.75*Math.pow(1-j/60,1.2)).toFixed(3)+')';c.lineWidth=58;c.beginPath();c.arc(128,128,82,-a-.05,-a);c.stroke();}});}),L);
  cark.bl=new T.Mesh(new T.PlaneGeometry(.56,.56),new T.MeshBasicMaterial({map:t,transparent:true,opacity:0,depthWrite:false}));cark.bl.rotation.x=-PI/2;cark.bl.position.y=.123;cark.bl.visible=false;cark.bl.renderOrder=4;
  g.add(ay,d,cark.bl);cark.g=g;cark.d=d;G.add(g);cark.ug=M.ugultu();
}
function carkKare(dt){
  if(!cark.w&&!cark.tut)return;
  if(!cark.tut){var w=Math.abs(cark.w),y=Math.sign(cark.w);w=Math.max(0,w-(.35+.045*w)*dt);cark.w=w<.05?0:w*y;cark.a+=cark.w*dt;}
  var h=Math.abs(cark.w),k=M.sik((h-16)/22,0,1);cark.d.rotation.y=cark.a;cark.d.position.y=.1+Math.sin(cark.a*3)*.0012*k;cark.bl.visible=k>0;cark.bl.material.opacity=k*.8;cark.bl.rotation.z=cark.a*.13;
  var u=1/(1+Math.max(0,L.kamera.position.distanceTo(cark.p)-1.5)*.8);cark.ug(55+h*3.4,cark.w?Math.min(.055,h*.0012)*u:0);
  if(h>cark.en)cark.en=h;
}
function carkIt(w){cark.w=M.sik(cark.w+w,-70,70);M.ses('vuus',{v:.7,p:1+Math.abs(cark.w)*.012,pos:cark.p});L.yolla({k:'c',a:+(cark.a%(2*PI)).toFixed(2),w:+cark.w.toFixed(2)});}

/* ================= BALON ================= */
var bal={b:.12,es:1,r:0,v:0,s:0,p:new T.Vector3(.72,TY,.1),d:0,bas:false,ses:0,yol:0,gb:.12,pomp:0,yeni:0};
function balonKur(){
  var g=new T.Group();g.position.copy(bal.p);
  g.add(M.kati(M.birlestir([[M.disk(.15,.03,.012,32),'#33434d',[0,.015,0]],[M.torna([[0,.03],[.075,.03],[.075,.19],[.066,.2],[0,.2]],28),'#3fa9f5'],[M.sil(.077,.077,.02,28),'#ffd766',[0,.07,0]],[M.sil(.012,.016,.09,14),'#dfe5e9',[-.11,.22,0]],[M.torna([[0,.0],[.026,.0],[.026,.03],[.017,.05],[0,.05]],18),'#ff7a59',[-.11,.255,0]],[M.sil(.011,.011,.13,10),'#dfe5e9',[-.055,.18,0],[0,0,PI/2+.5]]]),M.mat(.4),{sabit:true}));
  bal.kol=M.kati(M.birlestir([[M.sil(.009,.009,.19,10),'#dfe5e9',[0,-.03,0]],[M.kutu(.19,.032,.036,.015),'#ff7a59',[0,.07,0]]]),M.mat(.4));bal.kol.position.set(0,.26,0);g.add(bal.kol);
  var s=new T.SphereGeometry(1,36,28),p=s.attributes.position,i;for(i=0;i<p.count;i++){var y=p.getY(i),k=y<0?1-.42*Math.pow(-y,2.2):1;p.setXYZ(i,p.getX(i)*k,y*1.14+1.14,p.getZ(i)*k);}s.computeVertexNormals();
  bal.m=new T.Mesh(s,new T.MeshStandardMaterial({color:M.renk(RENK[0]),roughness:.22,transparent:true,opacity:.97}));bal.m.castShadow=true;bal.dg=new T.Mesh(new T.ConeGeometry(.018,.03,12),bal.m.material);bal.dg.position.set(-.11,.312,0);bal.par=new T.Mesh(new T.SphereGeometry(1,12,10),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,depthWrite:false}));
  bal.m.position.set(-.11,.315,0);bal.par.scale.set(.09,.17,.05);bal.par.position.set(-.42,1.72,.72);bal.par.rotation.set(-.5,-.4,.4);bal.m.add(bal.par);g.add(bal.m,bal.dg);bal.g=g;G.add(g);balonYaz(0);
}
function balonYaz(dt){
  var u=bal.gb,ger=M.sik(u/bal.es,0,1),r=.045+.29*Math.pow(u,.62),tt=ger>.72&&bal.bas2>0?Math.sin(bal.yol*70)*.006*(ger-.72)*4:0;
  bal.m.scale.set(r*(1-bal.s*.5+tt),r*(1+bal.s-tt),r*(1-bal.s*.5+tt));bal.m.rotation.z=Math.sin(bal.yol*2.1)*.05*u+bal.s*.3;bal.m.material.opacity=.97-.25*ger;bal.kol.position.y=.26-.06*(.5-.5*Math.cos(bal.pomp*11));
}
function balonKare(dt){
  if(bal.yeni>0){bal.yeni-=dt;bal.m.visible=bal.dg.visible=bal.yeni<.35;if(bal.yeni<.35)bal.gb=.12*(1-Math.max(0,bal.yeni)/.35);if(bal.yeni<=0){bal.b=.12;}balonYaz(dt);return;}
  if(bal.bas){var e=dt*.13;bal.b+=e;bal.d+=e;bal.pomp+=dt;bal.bas2=.3;if((bal.ses-=dt)<=0){bal.ses=.29;M.ses('sis',{p:.7+bal.b*.75,pos:bal.p});bal.v+=.9;}
    if(bal.b>=bal.es){patlat(L.benId,true);return;}}
  if(bal.d>0&&(bal.yt=(bal.yt||0)+dt)>.18||(!bal.bas&&bal.d>0)){bal.yt=0;L.yolla({k:'b',d:+bal.d.toFixed(4)});bal.d=0;}
  bal.bas2=Math.max(0,(bal.bas2||0)-dt);
  var f=bal.b-bal.gb;if(Math.abs(f)<1e-4&&Math.abs(bal.v)<.002&&Math.abs(bal.s)<.001&&!bal.bas&&bal.bas2<=0)return;
  bal.yol+=dt;bal.gb+=f*(1-Math.exp(-9*dt));bal.v+=(-170*bal.s-7*bal.v)*dt;bal.s+=bal.v*dt;balonYaz(dt);
}
function patlat(kim,benden,es,r){
  var w=_v.set(bal.p.x-.11,bal.p.y+.32+.3*bal.gb,bal.p.z).clone(),c=RENK[bal.r%6];
  M.parca(L,{p:w,n:46,renk:[c,c,'#fff'],hiz:2.6,yer:4,omur:.8,boy:.05,dag:.25*bal.gb});M.konfeti(L,w,30);M.ses('patla',{pos:w});
  if(benden){es=.62+Math.random()*.6;r=(bal.r+1+(Math.random()*4|0))%6;L.yolla({k:'bp',es:+es.toFixed(3),r:r});}
  bal.es=es;bal.r=r;bal.b=.12;bal.gb=.001;bal.d=0;bal.bas=false;bal.v=bal.s=0;bal.yeni=1.1;bal.m.visible=bal.dg.visible=false;bal.m.material.color.copy(M.renk(RENK[r]));
  if(L.oyuncular)L.oyuncular.forEach(function(o,id){if(!o.eklentiSurer&&id!==L.benId&&o.pos&&Math.hypot(o.pos.x,o.pos.z)<4)M.oyna(L,id,'irkil',true);});
  if(X.acik&&sec==='balon'){X.kam.sar(.03);var o=L.oyuncular&&L.oyuncular.get(kim);X.ui.buyuk('Pat!',benden?'Sen patlattın':o?o.ad+' patlattı':'',1.1);}
}

/* ================= DAVUL ================= */
var VUR=['bom','dum','tek','ka'],dv={kuy:[],oy:[],hal:[],t:0,bek:0},VR=['#ff7a59','#ffc93c','#3fa9f5','#5ec26a'],SIN=[.32,.72,1.12,1.5];
function davulKur(){
  dv.g=new T.Group();dv.g.visible=false;G.add(dv.g);
  VR.forEach(function(c,i){var m=new T.Mesh(new T.RingGeometry(i?SIN[i-1]+.012:0,SIN[i]-(i===3?.06:.012),64),new T.MeshBasicMaterial({color:M.renk(c),transparent:true,opacity:.2,depthWrite:false}));m.rotation.x=-PI/2;m.position.y=TY+.006;m.renderOrder=2;dv.g.add(m);});
  for(var i=0;i<8;i++){var h=new T.Mesh(new T.RingGeometry(.86,1,40),new T.MeshBasicMaterial({transparent:true,depthWrite:false}));h.rotation.x=-PI/2;h.position.y=TY+.012;h.visible=false;h.renderOrder=3;h.t=9;G.add(h);dv.hal.push(h);}
}
function vurus(i,x,z,yer){
  var h=dv.hal[dv.i=((dv.i||0)+1)%8];h.t=0;h.visible=true;h.position.x=x;h.position.z=z;h.material.color.copy(M.renk(VR[i]));h.bz=[.62,.42,.28,.2][i];
  if(yer)M.ses(VUR[i],{p:.97+Math.random()*.06});else M.ses(VUR[i],{pos:_v.set(x,TY,z),v:.85,p:.97+Math.random()*.06});
  if(dv.g.visible)dv.g.children[i].p=1;if(yer)X.kam.sar(i?.004:.01);
}
function davulBen(i,x,z){if(x==null){var a=[0,-1,1][1+((dv.el=-(dv.el||1))>0?1:0)]*.5+PI/2,r=[0,.52,.92,1.3][i];x=Math.cos(a)*r;z=Math.sin(a)*r;}vurus(i,x,z,true);dv.kuy.push([i,Math.round(dv.t*100),Math.round(x*50),Math.round(z*50)]);}
function davulKare(dt){
  dv.t+=dt;var i,h;for(i=0;i<8;i++){h=dv.hal[i];if(!h.visible)continue;h.t+=dt;var k=h.t/.42;if(k>=1){h.visible=false;continue;}h.scale.setScalar(.05+h.bz*(1-Math.pow(1-k,3)));h.material.opacity=.85*(1-k);}
  if(dv.g.visible)dv.g.children.forEach(function(m){m.p=(m.p||0)*Math.exp(-9*dt);m.material.opacity=.17+.45*m.p;});
  if(dv.kuy.length&&(dv.bek+=dt)>.13){var t0=dv.kuy[0][1];L.yolla({k:'v',h:dv.kuy.slice(0,12).map(function(v){return [v[0],v[1]-t0,v[2],v[3]];})});dv.kuy=[];dv.bek=0;}
  for(i=dv.oy.length-1;i>=0;i--){var o=dv.oy[i];if((o[1]-=dt)<=0){vurus(o[0],o[2],o[3],false);dv.oy.splice(i,1);}}
}

/* ================= PARA FIRLATMA (sirayla, ortaya en yakin kazanir) ================= */
var PR=.062,PH=.014,paralar=[],inst,hedef,PB={x:0,z:1.32,y:TY+.16},HAK=2,ilk={g:0,a:0,tut:null,z:0},elP=null,nok,dususSes=0;
function paraKur(){
  var a=M.birlestir([[M.disk(PR,PH,.004,30),'#ffffff'],[new T.TorusGeometry(PR*.74,.0026,6,28),'#e9e9e9',[0,PH/2,0],[PI/2,0,0]],[new T.TorusGeometry(PR*.74,.0026,6,28),'#e9e9e9',[0,-PH/2,0],[PI/2,0,0]],[M.kutu(.03,PH+.005,.03,.004),'#ffffff',[0,0,0],[0,PI/4,0]]]);
  inst=new T.InstancedMesh(a,M.mat(.3,.35),20);inst.setColorAt(0,new T.Color(1,1,1));inst.count=0;inst.castShadow=true;inst.frustumCulled=false;G.add(inst);
  hedef=new T.Mesh(new T.PlaneGeometry(1.5,1.5),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,map:M.doku(M.tuval(512,512,function(c){var r=[['rgba(63,169,245,.62)',240],['rgba(255,243,220,.9)',182],['rgba(255,122,89,.85)',124],['rgba(255,243,220,.95)',68],['rgba(255,201,60,1)',24]];r.forEach(function(a){M.dai(c,256,256,a[1],a[0]);});M.dai(c,256,256,5,'#7a3a12');}),L)}));hedef.rotation.x=-PI/2;hedef.position.y=TY+.005;hedef.visible=false;hedef.renderOrder=2;G.add(hedef);
  nok=new T.InstancedMesh(new T.SphereGeometry(.011,8,6),new T.MeshBasicMaterial({color:0xfff4d0,transparent:true,opacity:.95}),9);nok.visible=false;nok.frustumCulled=false;G.add(nok);
}
function paraHiz(g,a){var v=1.15+g*2.1;return [Math.sin(a)*v,1.25,-Math.cos(a)*v];}
/* 1/240 sabit adim; ayni girdiyle her makinede ayni sonuc */
function paraAdim(l,h){
  var i,j,a,b;
  for(i=0;i<l.length;i++){a=l[i];if(a.d==='dur'||a.d==='yok')continue;
    if(a.d==='uc'){a.vy-=9.8*h;a.x+=a.vx*h;a.y+=a.vy*h;a.z+=a.vz*h;a.f+=a.fw*h;
      var ic=Math.hypot(a.x,a.z)<TR;
      if(a.dus){if(a.y<PH){a.d='yok';a.y=PH/2;}continue;}
      if(ic&&a.y<TY+PH/2){a.y=TY+PH/2;if(paraSes&&a.vy<-.3)paraSes(a,-a.vy);if(a.vy<-.55){a.vy*=-.36;a.vx*=.8;a.vz*=.8;a.fw*=.5;}else{a.vy=0;a.d='kay';a.fw=0;a.eg=.35;}}
      else if(!ic&&a.y<TY)a.dus=1;
    }else{var s=Math.hypot(a.vx,a.vz),y=Math.max(0,s-1.75*h);if(s>0){a.vx*=y/s;a.vz*=y/s;}a.x+=a.vx*h;a.z+=a.vz*h;a.eg*=Math.exp(-9*h);
      if(Math.hypot(a.x,a.z)>TR-.01){a.d='uc';a.dus=1;a.vy=0;a.fw=7;}else if(y===0){a.d='dur';a.vx=a.vz=0;}}
  }
  for(i=0;i<l.length;i++)for(j=i+1;j<l.length;j++){a=l[i];b=l[j];if(a.d==='yok'||b.d==='yok'||a.dus||b.dus||a.y>TY+PH*1.6||b.y>TY+PH*1.6)continue;
    var dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>=2*PR||d<1e-6)continue;dx/=d;dz/=d;var g=(2*PR-d)/2;a.x-=dx*g;a.z-=dz*g;b.x+=dx*g;b.z+=dz*g;
    var v=(b.vx-a.vx)*dx+(b.vz-a.vz)*dz;if(v<0){v*=-.88;a.vx-=v*dx;a.vz-=v*dz;b.vx+=v*dx;b.vz+=v*dz;if(paraSes)paraSes(a,v*1.4);if(a.d==='dur')a.d='kay',a.eg=0;if(b.d==='dur')b.d='kay',b.eg=0;}}
}
var paraSes=null;
function paraYeni(i,g,a,x){var v=paraHiz(g,a);return {i:i,x:x||0,y:PB.y,z:PB.z,vx:v[0],vy:v[1],vz:v[2],f:0,fw:-15-g*6,d:'uc',eg:0,yn:i*1.3};}
var paraAdimla=M.sabit(1/240,40),yolda=null,yoldaT=0;
function firlatPara(kim,i,g,a,t){paralar.push(paraYeni(i,g,a,0));yolda={kim:kim,t:t};yoldaT=0;M.ses('vuus',{v:.5,p:1.4,pos:_v.set(0,TY,1.2)});paraG=true;}
var paraG=false;
function paraKare(dt){
  var S=U.S;if(yolda||paraG){
    paraSes=function(a,v){M.ses('para',{v:M.sik(v*.6,.1,1),p:.95+Math.random()*.1,pos:_v.set(a.x,a.y,a.z)});};
    paraAdimla(dt,function(h){paraAdim(paralar,h);});paraSes=null;yoldaT+=dt;var dur=paralar.every(function(p){return p.d==='dur'||p.d==='yok';});
    paraYaz();if(dur||yoldaT>7){if(yolda&&(yolda.kim===L.benId||U.sahip())){var y=yolda;if(y.kim===L.benId||(S&&S.k[U.bul(y.kim)]||{}).bot){var m={a:'dur',t:y.t,p:paralar.map(function(p){return [p.i,+p.x.toFixed(3),+p.z.toFixed(3),p.d==='yok'?1:0];})};if(y.kim===L.benId)U.har(m);else hareket(S,y.kim,m);}}
      yolda=null;paraG=false;paraYaz();}
  }
}
function paraYaz(){
  var n=0;paralar.forEach(function(p){if(p.d==='yok')return;_e.set(p.d==='uc'?p.f:p.eg*Math.sin(p.x*60+p.z*60),p.yn,p.d==='kay'?p.eg*.6:0);_m.compose(_v.set(p.x,p.d==='uc'?p.y:TY+PH/2+Math.abs(p.eg)*.03,p.z),_q.setFromEuler(_e),_b);inst.setMatrixAt(n,_m);inst.setColorAt(n,M.renk(M.RENK[p.i%8]));n++;});
  if(elP&&n<20){_m.compose(elP,_q.setFromEuler(_e.set(-.5-ilk.g*.5,0,0)),_b);inst.setMatrixAt(n,_m);inst.setColorAt(n,M.renk(M.RENK[Math.max(0,U.bul(L.benId))%8]));n++;}
  inst.count=n;inst.instanceMatrix.needsUpdate=true;if(inst.instanceColor)inst.instanceColor.needsUpdate=true;
}
function cm(p){return Math.round(Math.hypot(p[1],p[2])*1000)/10;}
function hareket(S,id,m){
  var i=U.bul(id),p=S.k[i];
  if(m.a==='basla'&&id===S.sahip&&S.durum!=='oyun'){S.k=S.k.filter(function(q){return !q.bot;});if(S.k.length<2)S.k.push({id:'bot1',bot:1,ad:M.BOTAD[5],hayvan:'robot'});S.k.forEach(function(q){q.at=0;q.en=null;});S.durum='oyun';S.tur++;S.sira=0;S.p=[];S.t=S.t+1;S.uc=0;S.kazanan=null;sureS=14;botT=1.6;U.yay();}
  else if(m.a==='at'&&S.durum==='oyun'&&S.sira===i&&!S.uc&&m.t===S.t){p.at++;S.uc=1;sureS=9;S.v++;}
  else if(m.a==='dur'&&S.durum==='oyun'&&S.sira===i&&m.t===S.t&&Array.isArray(m.p)){S.p=m.p.filter(function(q){return q.every(isFinite);}).slice(0,18);siradaki(S);}
}
var sureS=14,botT=0;
function puanla(S){S.k.forEach(function(q,i){var l=S.p.filter(function(p){return p[0]===i&&!p[3];}).map(cm);q.en=l.length?Math.min.apply(0,l):null;});}
function siradaki(S){
  puanla(S);S.uc=0;S.t++;sureS=14;botT=1.2+Math.random()*.6;var i,n=S.k.length,bul=-1,az=Math.min.apply(0,S.k.map(function(q){return q.at;}));
  if(az>=HAK){S.durum='bitti';var e=1e9;S.kazanan=null;S.k.forEach(function(q){if(q.en!=null&&q.en<e){e=q.en;S.kazanan=q.id;}});}
  else{for(i=1;i<=n;i++){var j=(S.sira+i)%n;if(S.k[j].at===az){bul=j;break;}}S.sira=bul;}
  U.yay();
}
function paraSahip(dt){
  var S=U.S;if(!S||S.durum!=='oyun'||!U.sahip())return;sureS-=dt;var p=S.k[S.sira];if(!p)return;
  if(sureS<=0){if(!S.uc)p.at++;S.uc=1;siradaki(S);return;}
  if(p.bot&&!S.uc&&(botT-=dt)<=0){var g=IDEAL+M.gauss()*.045,a=M.gauss()*.045;L.yolla({k:'pa',i:S.sira,g:+g.toFixed(3),a:+a.toFixed(3),t:S.t,id:p.id});firlatPara(p.id,S.sira,+g.toFixed(3),+a.toFixed(3),S.t);hareket(S,p.id,{a:'at',t:S.t});}
}
var IDEAL=.5;
(function(){var lo=0,hi=1;for(var k=0;k<24;k++){var g=(lo+hi)/2,l=[paraYeni(0,g,0,0)];for(var i=0;i<1600&&l[0].d!=='dur'&&l[0].d!=='yok';i++)paraAdim(l,1/240);if(l[0].d==='dur'&&l[0].z>0)lo=g;else hi=g;}IDEAL=(lo+hi)/2;})();
var pT=-1,pDur='',ptur=-1;
function degisti(S,once){
  var oy=S&&S.durum!=='bekle';
  if(!S){paralar=[];yolda=null;paraG=false;pDur='';pT=-1;elP=null;paraYaz();ekran();return;}
  if(S.tur!==ptur){ptur=S.tur;paralar=[];yolda=null;pT=-1;if(S.durum==='oyun'&&X.acik&&U.icinde())sekme('para');}
  if(S.durum==='oyun'||S.durum==='bitti'){
    if(S.t!==pT){pT=S.t;paralar=S.p.map(function(p){return {i:p[0],x:p[1],z:p[2],y:TY+PH/2,vx:0,vz:0,vy:0,f:0,eg:0,yn:p[0]*1.3,d:p[3]?'yok':'dur'};});yolda=null;paraG=false;paraYaz();
      if(S.durum==='oyun'&&S.k[S.sira]&&S.k[S.sira].id===L.benId&&X.acik){X.ui.buyuk('Sıra sende',S.k[S.sira].at===HAK-1?'Son paran':'',.9);M.ses('basla',{v:.6});}}
  }else{paralar=[];paraYaz();}
  if(S.durum!==pDur){var o=pDur;pDur=S.durum;if(S.durum==='bitti'&&o==='oyun')paraBitis(S);}
  ekran();
}
var prek=null;
function paraBitis(S){
  var k=S.k[U.bul(S.kazanan)],b=S.k[U.bul(L.benId)];M.konfeti(L,_v.set(0,TY+.5,0).clone(),X.acik?80:40);if(k&&!k.bot){M.oyna(L,k.id,'sevin',true);if(U.insan()>1)M.secim(L,k,'para');}
  if(b){var y=k&&k.id===L.benId;L.odul(y?10:3,y?'Para fırlatma birincisi':'Para fırlattın');prek=b.en!=null?M.rekor('para',b.en,true):null;if(X.acik)M.ses(y?'kazan':'yazik');}
}
function paraSirasi(){var S=U.S;return !!S&&S.durum==='oyun'&&!S.uc&&!yolda&&S.k[S.sira]&&S.k[S.sira].id===L.benId&&sec==='para'&&!X.kuralda;}
function paraAt(){if(!paraSirasi())return;var g=+ilk.g.toFixed(3),a=+ilk.a.toFixed(3),S=U.S,i=S.sira,t=S.t;L.yolla({k:'pa',i:i,g:g,a:a,t:t,id:L.benId});elP=null;firlatPara(L.benId,i,g,a,t);U.har({a:'at',t:t});ilk.g=0;ilk.a=0;}
function paraNisan(dt){
  var a=paraSirasi();if(!a){if(elP){elP=null;paraYaz();}nok.visible=false;return;}
  var k=X.tus.eks('ArrowLeft','ArrowRight','KeyA','KeyD');if(k)ilk.a=M.sik(ilk.a+k*dt*.4,-.6,.6);if(ilk.tut==='k'){ilk.z+=dt;ilk.g=.5-.5*Math.cos(ilk.z*2.3);}
  if(!elP)elP=new T.Vector3(0,PB.y,PB.z+.2);elP.x=M.yak(elP.x,0,12,dt);elP.y=PB.y;elP.z=M.yak(elP.z,PB.z+(ilk.tut?ilk.g*.1:0),12,dt);paraYaz();
  nok.visible=!!ilk.tut&&ilk.g>.05;if(nok.visible){var v=paraHiz(ilk.g,ilk.a);for(var i=0;i<9;i++){var t=(i+1)*.036,s=1-i*.07;_m.makeScale(s,s,s).setPosition(v[0]*t,Math.max(TY+.012,PB.y+v[1]*t-4.9*t*t),PB.z+v[2]*t);nok.setMatrixAt(i,_m);}nok.instanceMatrix.needsUpdate=true;}
}

/* ================= SAHNE ================= */
var gor=1;
function kur(l){
  L=l;G=new T.Group();L.sahne.add(G);carkKur();balonKur();davulKur();paraKur();
  X=M.sahne(L,{ad:'oyuncak',kural:KURAL,hayvanKal:true,tusBas:tusBas,tusBirak:tusBirak,gir:gir,hazir:function(){sekme(U.S&&U.S.durum==='bekle'?'para':sec==='para'?'cark':sec);},cik:function(){bal.bas=false;cark.tut=null;ilk.tut=null;elP=null;nok.visible=false;dv.g.visible=false;U.ayril();paraYaz();}});
  U=M.oturum(L,{botaDevret:1,enCok:8,yeni:function(S){S.tur=0;S.t=0;S.p=[];},hareket:hareket,degisti:degisti,ayrildi:function(S,id,i){
    if(S.durum!=='oyun')return;S.p=S.p.filter(function(p){return p[0]!==i;}).map(function(p){return p[0]>i?[p[0]-1].concat(p.slice(1)):p;});S.k.splice(i,1);if(S.k.length<2){puanla(S);S.durum='bitti';S.kazanan=S.k[0]?S.k[0].id:null;return;}var s=i===S.sira;if(i<=S.sira)S.sira=(S.sira-1+S.k.length)%S.k.length;if(s)siradaki(S);}});
  L.nokta({pos:[0,0,-2.9],r:1.3,etiket:'Oyuncaklar',ikon:'🎈',ac:function(){X.ac();}});
}
var SEK=[['cark','🌀','Çark'],['balon','🎈','Balon'],['davul','🥁','Davul'],['para','🪙','Para']],tepsi=null;
function gir(){
  var o=L.oyuncular.get(L.benId);if(o&&o.pos&&o.oturdu==null&&Math.hypot(o.pos.x,o.pos.z)<4)o.yon=Math.atan2(-o.pos.x,-o.pos.z);
  tepsi=document.createElement('div');tepsi.className='bm-modlar';tepsi.style.cssText='pointer-events:auto;margin:0;width:min(430px,100%);gap:8px';
  tepsi.innerHTML=SEK.map(function(s){return '<button class="bm-mod" data-s="'+s[0]+'" style="padding:8px 4px"><span style="font-size:26px;display:block">'+s[1]+'</span>'+s[2]+'</button>';}).join('');
  tepsi.querySelectorAll('button').forEach(function(b){b.onclick=function(){M.ses('dugme');sekme(b.dataset.s);b.blur();};});X.ui.alt.appendChild(tepsi);
  M.isaret(X.ui.alan,{bas:pBas,cek:pCek,birak:pBirak,iptal:pBirak});kamera(0);
}
function sekme(s){
  if(!X.acik)return;var e=sec;sec=s;bal.bas=false;cark.tut=null;ilk.tut=null;dv.g.visible=s==='davul';
  if(s==='para')U.katil();else if(U.S&&U.icinde())U.ayril();ekran();
}
function ekran(){
  if(!X||!X.acik||!X.ui)return;var S=U.S,ui=X.ui,pa=sec==='para';
  tepsi.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.s===sec);});
  tepsi.style.display=pa&&S&&S.durum!=='bekle'||pa&&S?'none':'';
  if(!pa||!S){ui.kartKapat();ui.skor([]);if(pa&&!S)ui.kartKapat();return;}
  ui.skor(S.durum==='bekle'?[]:S.k.map(function(p,i){return {ad:p.id===L.benId?'Sen':p.ad,hayvan:p.hayvan,renk:M.RENK[i%8],puan:p.en==null?'–':p.en+' cm',on:S.durum==='oyun'&&S.sira===i};}));
  if(S.durum==='bekle')ui.bekle({baslik:'Para fırlat',yazi:'İkişer para. Ortaya en yakın olan kazanır'+(U.insan()>1?', oyunu seçer':''),sahip:U.sahip(),kisiler:S.k,basla:function(){U.har({a:'basla'});}});
  else if(S.durum==='bitti'){var k=S.k[U.bul(S.kazanan)],l=S.k.slice().sort(function(a,b){return (a.en==null?1e9:a.en)-(b.en==null?1e9:b.en);});
    ui.sonuc({baslik:!k?'Kimse masada kalmadı':k.id===L.benId?'Kazandın!':k.ad+' kazandı',yazi:(k&&U.insan()>1&&!k.bot?(k.id===L.benId?'Sıradaki oyunu sen seçiyorsun':'Sıradaki oyunu '+k.ad+' seçiyor'):'')||(prek&&prek.rekor!=null?(prek.kirildi?'Yeni rekor: ':'En iyin: ')+prek.rekor+' cm':''),sira:l.map(function(p){return {ad:p.ad,hayvan:p.hayvan,puan:p.en==null?'–':p.en+' cm'};}),sahip:U.sahip(),tekrar:function(){U.har({a:'basla'});}});}
  else ui.kartKapat();
}
/* girdi */
var ray=new T.Raycaster(),duz=new T.Plane(new T.Vector3(0,1,0),-TY),_n=new T.Vector2();
function masada(p){_n.set(p.x/p.w*2-1,1-p.y/p.h*2);ray.setFromCamera(_n,L.kamera);return ray.ray.intersectPlane(duz,new T.Vector3());}
var dvP={};
function pBas(p){
  if(X.kuralda)return;var q=masada(p);
  if(sec==='cark'&&q&&!cark.tut){cark.tut={id:p.id,a:Math.atan2(q.x-cark.p.x,q.z-cark.p.z),h:0,t:performance.now()};cark.hz=0;}
  else if(sec==='balon'&&bal.yeni<=0){bal.bas=true;bal.ses=0;}
  else if(sec==='davul'&&q){var r=Math.hypot(q.x,q.z);if(r<1.75){var i=r<SIN[0]?0:r<SIN[1]?1:r<SIN[2]?2:3;davulBen(i,q.x,q.z);}}
  else if(sec==='para'&&paraSirasi()&&!ilk.tut)ilk={g:0,a:0,tut:p.id,x:p.x,y:p.y,h:p.h,z:0};
}
function pCek(p){
  if(cark.tut&&cark.tut.id===p.id){var q=masada(p);if(!q)return;var a=Math.atan2(q.x-cark.p.x,q.z-cark.p.z),d=a-cark.tut.a,n=performance.now(),dt=Math.max(.004,(n-cark.tut.t)/1000);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;cark.tut.a=a;cark.tut.t=n;cark.a+=d;cark.hz=M.kar(cark.hz||0,d/dt,.45);cark.w=M.sik(cark.hz,-40,40);}
  if(ilk.tut===p.id&&ilk.h){var dy=ilk.y-p.y,dx=p.x-ilk.x;ilk.g=M.sik(dy/(ilk.h*.42),0,1);ilk.a=M.sik(Math.atan2(dx,Math.max(dy,ilk.h*.08))*.5,-.6,.6);}
}
function pBirak(p){
  if(cark.tut&&cark.tut.id===p.id){var bek=performance.now()-cark.tut.t>90;cark.tut=null;cark.w=0;if(!bek&&cark.hz)carkIt(M.sik(cark.hz*1.7,-70,70));else L.yolla({k:'c',a:+(cark.a%(2*PI)).toFixed(2),w:0});}
  bal.bas=false;if(ilk.tut===p.id){ilk.tut=null;if(ilk.g>.08)paraAt();}
}
var TUS={Space:0,KeyF:1,KeyJ:1,KeyD:2,KeyK:2,KeyS:3,KeyL:3};
function tusBas(c){
  var n=['Digit1','Digit2','Digit3','Digit4'].indexOf(c);if(n>=0&&(!U.S||!U.icinde()||U.S.durum==='bekle')){sekme(SEK[n][0]);return;}
  if(sec==='davul'&&TUS[c]!=null)davulBen(TUS[c]);else if(c==='Space'){if(sec==='cark')carkIt(cark.w<0?-9:9);else if(sec==='balon'&&bal.yeni<=0){bal.bas=true;bal.ses=0;}else if(sec==='para'&&paraSirasi()&&!ilk.tut)ilk={g:0,a:ilk.a,tut:'k',z:0};}
}
function tusBirak(c){if(c==='Space'){bal.bas=false;if(ilk.tut==='k'){ilk.tut=null;paraAt();}}}
var _c=new T.Vector3(),_h=new T.Vector3();
function kamera(dt){
  var dik=L.kamera.aspect<.8,f=44,s=sec,b=dik?-.12:-.06;
  if(s==='cark')X.kam.git(_c.set(cark.p.x,TY+(dik?1.15:.86),cark.p.z+(dik?.75:.62)),_h.set(cark.p.x,TY+b,cark.p.z+.04),f,6);
  else if(s==='balon')X.kam.git(_c.set(bal.p.x-.05,TY+(dik?.95:.7),bal.p.z+(dik?2.1:1.75)),_h.set(bal.p.x-.07,TY+(dik?.32:.38),bal.p.z),f,6);
  else if(s==='davul')X.kam.git(_c.set(0,TY+(dik?3.1:1.9),dik?3:2.45),_h.set(0,TY-(dik?.35:.2),dik?.15:.1),dik?50:f,6);
  else X.kam.git(_c.set(0,TY+(dik?1.55:1.2),dik?2.95:2.5),_h.set(0,TY-(dik?.25:.12),.3),f,6);
  if(dt)X.kam.kare(dt);
}
var snM=0;
function kare(dt){
  var S=U.S,oy=S&&S.durum!=='bekle',hg=oy?0:1;
  if(gor!==hg){gor=M.sik(gor+(hg?1:-1)*dt*3,0,1);var k=Math.max(.001,M.yum(gor));cark.g.scale.setScalar(k);bal.g.scale.setScalar(k);cark.g.visible=bal.g.visible=gor>0;hedef.visible=gor<1;hedef.material.opacity=1-k;}
  carkKare(dt);balonKare(dt);if(dv.g.visible||dv.kuy.length||dv.oy.length||dv.hal.some(function(h){return h.visible;}))davulKare(dt);
  if(S){if(S.durum==='oyun')paraSahip(dt);paraKare(dt);}
  if(X.acik){
    if(sec==='para')paraNisan(dt);
    if((snM-=dt)<0){snM=.12;var y='';
      if(sec==='cark'){var d=Math.round(Math.abs(cark.w)*60/(2*PI));y=d>5?d+' tur/dk':L.mobil?'Parmağınla savur':'Fareyle savur ya da Boşluk tuşuna bas';}
      else if(sec==='balon')y=bal.yeni>0?'':bal.gb>.75*bal.es?'Patlayacak!':'Basılı tut, şişir';
      else if(sec==='davul')y=L.mobil?'Masaya vur':'Tıkla ya da Boşluk, F J, D K, S L';
      else if(S&&S.durum==='oyun'){var p=S.k[S.sira];y=paraSirasi()?(ilk.tut?'':L.mobil?'Yukarı kaydır, bırak':'Yukarı çekip bırak ya da Boşluk tuşunu tut'):p&&!yolda?'Sıra: '+(p.id===L.benId?'Sen':p.ad):'';if(!U.icinde())y='İzliyorsun. '+y;}
      X.ui.ipucu(y);}
    kamera(dt);
  }
}

/* ================= KURALLAR ================= */
var KURAL=[
  {baslik:'Çevir, şişir, vur',yazi:'Alttan oyuncağı seç. Çarkı **savur**, balonu **şişir**, masaya vurup **davul** çal.',ciz:M.kartCiz(function(c,t){c.save();c.translate(28,40);c.rotate(t*5);for(var i=0;i<3;i++){c.rotate(2*PI/3);c.fillStyle=RENK[[0,2,1][i]];c.fillRect(-4,-14,8,14);M.dai(c,0,-15,7,RENK[[0,2,1][i]]);M.dai(c,0,-15,3.4,'#dfe5e9');}M.dai(c,0,0,4.5,'#ffd766');c.restore();var r=9+9*M.yum((t%2)/1.7);if(t%2<1.75){c.fillStyle='#ff6b5e';c.beginPath();c.ellipse(74,48-r,r*.9,r,0,0,7);c.fill();}else for(i=0;i<8;i++)M.dai(c,74+Math.cos(i*.8)*18,32+Math.sin(i*.8)*18,2.6,'#ff6b5e');c.strokeStyle='#134c6e';c.lineWidth=1.6;c.beginPath();c.moveTo(74,48);c.lineTo(74,62);c.stroke();var k=(t*2)%1;M.dai(c,50,80,6+k*13,null,'rgba(255,122,89,'+(1-k)+')',3);M.dai(c,50,80,6,'#8a5232');})},
  {baslik:'Balon kimde patlar?',yazi:'Balonu **sırayla** şişirebilirsiniz. Ne zaman patlayacağı **belli olmaz**.',ciz:M.kartCiz(function(c,t){var f=t%2.4,r=16+10*M.yum(f/2),tt=f>1.4&&f<2?Math.sin(t*60)*1.2:0;if(f<2){c.fillStyle='#3fa9f5';c.beginPath();c.ellipse(50+tt,46,r,r*1.14,0,0,7);c.fill();M.dai(c,43+tt,36,4,'rgba(255,255,255,.7)');}else M.yaz(c,'Pat!',50,46,26,'#ff7a59');M.el(c,50,80,f<2);})},
  {baslik:'Para: ortaya en yakın',yazi:'**Yukarı çek**, bırak. Rakibin parasına çarpıp itebilirsin. **Ortaya en yakın** olan sıradaki oyunu seçer.',ciz:M.kartCiz(function(c,t){[[36,'#3fa9f5'],[27,'#fff3dc'],[18,'#ff7a59'],[9,'#ffc93c']].forEach(function(a){M.dai(c,50,40,a[0],a[1]);});var u=M.yum((t%1.9)/.9);M.dai(c,62,34,6,'#5ec26a','#2f7a3e',1.4);M.dai(c,50+2*u,92-50*u-14*Math.sin(u*PI),6,'#ffd766','#b98a1e',1.4);})}
];
M.eklenti({ad:'oyuncak',kur:kur,kare:function(dt,t){M.kare(L,dt,t);if(U.S||U.istek)U.kare(dt);kare(dt);},
  mesaj:function(kim,m){
    if(U.mesaj(kim,m))return;
    if(m.k==='c'&&isFinite(m.w)&&isFinite(m.a)){if(!cark.tut){cark.a=+m.a;cark.w=M.sik(+m.w,-70,70);cark.d.rotation.y=cark.a;if(!cark.w){cark.bl.visible=false;cark.ug(60,0);}}}
    else if(m.k==='b'&&m.d>0&&m.d<.2){if(bal.yeni<=0){bal.b=Math.min(bal.es-.002,bal.b+m.d);bal.pomp+=.18;bal.bas2=.35;bal.v+=.4;M.ses('sis',{p:.7+bal.b*.75,pos:bal.p});}}
    else if(m.k==='bp'&&isFinite(m.es))patlat(kim,false,M.sik(+m.es,.4,1.4),(m.r|0)%6);
    else if(m.k==='v'&&Array.isArray(m.h))m.h.slice(0,12).forEach(function(v){if(v.every(isFinite)&&dv.oy.length<40)dv.oy.push([M.sik(v[0]|0,0,3),M.sik(v[1]/100,0,.4),v[2]/50,v[3]/50]);});
    else if(m.k==='pa'&&U.S&&U.S.durum==='oyun'&&m.t===U.S.t&&isFinite(m.g)&&isFinite(m.a))firlatPara(m.id,m.i|0,M.sik(+m.g,-.2,1.2),M.sik(+m.a,-.7,.7),m.t);
    else if(m.k==='hal'){bal.b=bal.gb=M.sik(+m.b||.12,.1,1.3);bal.es=M.sik(+m.es||1,.4,1.4);bal.r=(m.r|0)%6;bal.m.material.color.copy(M.renk(RENK[bal.r]));balonYaz(0);if(!cark.tut&&isFinite(m.w)){cark.a=+m.a||0;cark.w=+m.w;}}
  },
  uyeDegisti:function(){U.uye();if(L.host&&L.host()&&L.oyuncular.size>1)L.yolla({k:'hal',b:+bal.b.toFixed(3),es:bal.es,r:bal.r,a:+(cark.a%(2*PI)).toFixed(2),w:+cark.w.toFixed(2)});},
  kapat:function(){X.cik();}});
window.BVMiniOyuncak={IDEAL:IDEAL,paraAdim:paraAdim,paraYeni:paraYeni,ic:function(){return {U:U,X:X,cark:cark,bal:bal,dv:dv,paralar:paralar,sekme:sekme,sec:sec,at:function(g,a){ilk.g=g;ilk.a=a;paraAt();},sirada:paraSirasi};}};
});
