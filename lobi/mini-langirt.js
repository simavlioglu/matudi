/* Lobi mini oyunu: LANGIRT. Masa (6,0,3.6), uzun kenari z. Fizik otoritesi: oyuncu ise oda sahibi, degilse masayi acan. */
(function(f){if(window.BVMini)return f(BVMini);(window.__bvMini=window.__bvMini||[]).push(f);if(!document.querySelector('script[src*="mini-ortak.js"]')){var s=document.createElement('script');s.src=((document.currentScript||{}).src||'lobi/x').replace(/[^\/]*$/,'')+'mini-ortak.js';document.head.appendChild(s);}})(function(M){
'use strict';
var T=THREE,PI=Math.PI,L,G,X,U,tab,top,topG,boncuk,cubuk=[];
var MX=6,MZ=3.6,FY=.86,HW=.5,HL=.9,GW=.165,R=.027,RH=.137,LEN=.116,FW=.025,FT=.014,HEDEF=5;
var TR=['#ff6b4a','#2f8fe0'];
/* cubuklar: z, takim, adam yerleri (x), kayma payi. Takim 0 -z'ye, takim 1 +z'ye hucum eder. */
var CB=[[1,[0]],[1,[-.15,.15]],[0,[-.26,0,.26]],[1,[-.36,-.18,0,.18,.36]],[0,[-.36,-.18,0,.18,.36]],[1,[-.26,0,.26]],[0,[-.15,.15]],[0,[0]]].map(function(c,i){return {z:-.7875+i*.225,k:c[0],a:c[1],pay:HW-.035-FW-Math.max.apply(0,c[1])>.3?.3:HW-.035-FW-Math.max.apply(0,c[1])};});
CB[0].pay=CB[7].pay=.21;
var YON=[-1,1];

/* ---------- fizik (gorunumden bagimsiz) ---------- */
function yeniOyun(){return {b:{x:0,z:0,vx:0,vz:0,var:0},s:[0,0],sv:[0,0],g:[{x:0,c:0,v:0},{x:0,c:0,v:0}],vg:[0,0],kz:[-1,-1],th:[0,0,0,0,0,0,0,0],om:[0,0,0,0,0,0,0,0],dur:0,oz:0,dok:[9,9],olay:null};}
function servis(F,r){var b=F.b;b.x=-HW+R+.01;b.z=(r()-.5)*.05;b.vx=1.05+r()*.35;b.vz=(r()-.5)*.36;b.var=1;F.dur=0;}
function cubukAdim(F,h){
  var k,i,b=F.b;
  for(k=0;k<2;k++){
    var g=F.g[k],o=F.s[k],hz=M.sik((g.x-o)*26,-5.2,5.2);F.s[k]=M.sik(o+hz*h,-1,1);F.sv[k]=(F.s[k]-o)/h;
    if(g.v!==F.vg[k]){F.vg[k]=g.v;F.kz[k]=0;if(F.olay)F.olay('vur',k);}
    if(F.kz[k]>=0){F.kz[k]+=h;if(F.kz[k]>.27)F.kz[k]=-1;}
  }
  for(i=0;i<8;i++){
    var c=CB[i],y=YON[c.k],kz=F.kz[c.k],hd=0,hiz=13,t=F.th[i],on=(b.z-c.z)*y;
    if(kz>=0&&kz<.11){hd=1.2;hiz=kz<.09?31:0;}
    else if(kz>=0){hd=0;hiz=9;}
    else if(b.var&&on<-.005&&on>-.62&&b.vz*y>.45){hd=1.42;hiz=17;}          // arkadan gelen kendi topuna ayak kaldir
    else if(F.g[c.k].c)hd=-.85;
    var d=M.sik(hd-t,-hiz*h,hiz*h);F.th[i]=t+d;F.om[i]=d/h;
  }
}
function topAdim(F,h){
  var b=F.b,i,j,s;if(!b.var)return;
  s=Math.hypot(b.vx,b.vz);if(s>7.2){b.vx*=7.2/s;b.vz*=7.2/s;s=7.2;}
  if(s>1e-4){var f=Math.max(0,s-(.07+.13*s)*h)/s;b.vx*=f;b.vz*=f;}
  if(Math.abs(b.z)>.7&&Math.abs(b.x)>.2){b.vz-=Math.sign(b.z)*1.1*h;b.vx-=Math.sign(b.x)*.5*h;}   // kose rampalari
  i=M.sik(Math.round((b.z+.7875)/.225),0,7);j=b.z-CB[i].z;if(Math.abs(j)<.05)b.vz+=(j>=0?1:-1)*.42*h;   // saha cubuk altlarinda hafif bombeli: top altta kalmaz
  b.x+=b.vx*h;b.z+=b.vz*h;
  // adamlar: kure ile donen kutu
  for(i=0;i<8;i++){
    var c=CB[i],dz=b.z-c.z;if(Math.abs(dz)>LEN+R)continue;var y=YON[c.k],th=F.th[i],sn=y*Math.sin(th),cs=Math.cos(th),dy=R-RH,al=-cs*dy+sn*dz,pe=sn*dy+cs*dz;
    var donus=F.kz[c.k]>=.11&&th>.3;if(donus)continue;
    var ca=M.sik(al,.03,LEN),cp=M.sik(pe,-FT,FT),da=al-ca,dp=pe-cp,sl=F.s[c.k]*c.pay;
    if(da*da+dp*dp>=R*R)continue;
    for(j=0;j<c.a.length;j++){
      var dx=b.x-c.a[j]-sl,cx=M.sik(dx,-FW,FW),ex=dx-cx,d2=ex*ex+da*da+dp*dp;if(d2>=R*R)continue;
      var nz=sn*da+cs*dp,nx=ex,n=Math.hypot(nx,nz),gir;
      if(n<1e-4||d2<1e-10){nx=0;nz=pe>=0?1:-1;gir=R+FT-Math.abs(pe);n=1;}else gir=(R-Math.sqrt(d2))*Math.min(2.5,Math.sqrt(d2)/n);
      nx/=n;nz/=n;var vz=F.om[i]*ca*cs*y,vx=F.sv[c.k]*c.pay,rn=(b.vx-vx)*nx+(b.vz-vz)*nz;
      b.x+=nx*gir;b.z+=nz*gir;
      if(rn<0){var jn=-(1.18+.26*Math.abs(nz))*rn;b.vx+=jn*nx;b.vz+=jn*nz;var tx=-nz,tz=nx,rt=(b.vx-vx)*tx+(b.vz-vz)*tz,jt=M.sik(-rt*.5,-.22*jn,.22*jn);b.vx+=jt*tx;b.vz+=jt*tz;F.dok[c.k]=0;if(F.olay&&-rn>.25)F.olay('top',-rn);}
      break;
    }
  }
  // duvarlar, kale direkleri
  var lx=HW-R,lz=HL-R,ge=Math.abs(b.x)<GW-R*.35;
  if(Math.abs(b.x)>lx&&Math.abs(b.z)<HL+.001){s=Math.sign(b.x);b.x=s*lx;if(b.vx*s>0){if(F.olay&&b.vx*s>.3)F.olay('kenar',b.vx*s);b.vx*=-.72;b.vz*=.985;}}
  if(Math.abs(b.z)>lz){
    s=Math.sign(b.z);
    if(!ge&&Math.abs(b.z)<HL+R*.8){
      var px=b.x-Math.sign(b.x)*GW,pz=b.z-s*HL;
      if(Math.abs(b.x)<GW){var dd=Math.hypot(px,pz);if(dd<R&&dd>1e-5){px/=dd;pz/=dd;b.x+=px*(R-dd);b.z+=pz*(R-dd);var v=b.vx*px+b.vz*pz;if(v<0){if(F.olay)F.olay('kenar',-v*1.3);b.vx-=1.7*v*px;b.vz-=1.7*v*pz;}}}
      else{b.z=s*lz;if(b.vz*s>0){if(F.olay&&b.vz*s>.3)F.olay('kenar',b.vz*s);b.vz*=-.7;b.vx*=.985;}}
    }
    if(Math.abs(b.z)>HL+R*.9){b.var=0;if(F.olay)F.olay('gol',b.z>0?1:0);return;}
  }
  b.x=M.sik(b.x,-lx,lx);
  // takilan top
  if(Math.abs(b.z-F.oz)<.13){F.dur+=h;if(F.dur>(Math.hypot(b.vx,b.vz)<.06?2.5:6)){F.dur=0;b.vx=(Math.random()-.5)*.8;b.vz=(b.z>0?-1:1)*(.5+Math.random()*.5);}}else{F.dur=0;F.oz=b.z;}
  F.dok[0]+=h;F.dok[1]+=h;
}
function adimAt(F,h){cubukAdim(F,h);topAdim(F,h);}

/* ---------- robot rakip ---------- */
function yeniBot(z){return {h:0,s:0,t:0,b:0,z:z||1};}
function botKare(B,F,k,dt){
  var b=F.b,y=YON[k],g=F.g[k],en=null,ed=9,i;
  B.t-=dt;if(B.t<=0){B.t=.22+Math.random()*.3;B.h=M.gauss()*.021/B.z;}
  if(!b.var){g.x=M.yak(g.x,0,3,dt);g.c=0;return;}
  for(i=0;i<8;i++)if(CB[i].k===k){var on=(b.z-CB[i].z)*y;if(on>-.03&&on<ed){ed=on;en=CB[i];}}
  if(!en)en=CB[k?0:7];
  var ust=(en.z-b.z)/(b.vz||1e-3),px=b.x+(ust>0&&ust<.5?b.vx*ust:b.vx*.05);if(Math.abs(px)>HW-R)px=Math.sign(px)*(2*(HW-R)-Math.abs(px));
  var iyi=null,im=9;en.a.forEach(function(a){var t=(px+B.h-a)/en.pay;var m=Math.abs(t-F.s[k])+(Math.abs(t)>1?5:0);if(m<im){im=m;iyi=t;}});
  g.x=M.sik(iyi==null?0:iyi,g.x-3.1*B.z*dt*1.1,g.x+3.1*B.z*dt*1.1);g.x=M.sik(g.x,-1,1);
  var yakin=ed<.115&&ed>-.01&&en.a.some(function(a){return Math.abs(a+F.s[k]*en.pay-b.x)<.036;});
  if(yakin&&F.kz[k]<0){B.b+=dt;if(B.b>.05)g.c=1;if(B.b>.2/B.z+B.s){g.v++;g.c=0;B.b=0;B.s=Math.random()*.16;}}else{B.b=Math.max(0,B.b-dt*2);if(!yakin)g.c=0;}
}

/* ---------- gorunum ---------- */
function kur(l){
  L=l;G=new T.Group();G.position.set(MX,0,MZ);L.sahne.add(G);G.updateMatrixWorld(true);
  var a='#b87a50',ak='#d39a68',kr='#f3e4c6',p=[],ah=[],i,j,h=FY+.17;
  p.push([M.kutu(1.2,.3,2.0,.05,3),a,[0,FY-.2,0]],[M.kutu(1.24,.03,2.04,.014),'#ffd766',[0,FY-.06,0]]);
  [-1,1].forEach(function(s){
    p.push([M.kutu(.09,.3,2.0,.035,3),ak,[s*(HW+.045),h-.15,0]],[M.kutu(.11,.024,2.02,.012),kr,[s*(HW+.045),h,0]]);
    // uc duvarlar: ortada kale agzi
    [-1,1].forEach(function(x){p.push([M.kutu(HW-GW+.02,.25,.09,.012),ak,[x*(GW+(HW-GW)/2),h-.125,s*(HL+.045)]]);});
    p.push([M.kutu(2*GW+.04,.085,.09,.012),ak,[0,h-.0425,s*(HL+.045)]],[M.kutu(1.19,.024,.11,.012),kr,[0,h,s*(HL+.045)]]);
    // kale kutusu
    p.push([M.kutu(.42,.2,.12,.04),'#23323b',[0,FY+.02,s*(HL+.13)]],[M.kutu(2*GW,.1,.01,.004),'#101a20',[0,FY+.05,s*(HL+.075)]]);
    [-1,1].forEach(function(x){p.push([M.torna([[.0,-.42],[.045,-.42],[.05,-.4],[.045,-.36],[.055,0],[.06,.05],[0,.05]],18),a,[x*.48,.42,s*.84]],[M.disk(.055,.03,.01,18),'#2b343a',[x*.48,.016,s*.84]]);
      // kose rampasi
      var g=new T.BufferGeometry(),v=[x*HW,.03,s*HL, x*(HW-.17),.0015,s*HL, x*HW,.0015,s*(HL-.17)];if(x*s<0)v=v.slice(0,3).concat(v.slice(6),v.slice(3,6));g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();p.push([g,'#3fa06a',[0,FY,0]]);});
  });
  p=p.filter(function(q){if(q[1]===a||q[1]===ak){ah.push(q);return false;}return true;});G.add(M.kati(M.birlestir(ah),M.ahsap(),{sabit:true}));G.add(M.kati(M.birlestir(p),M.mat(.42),{sabit:true}));G.add(M.golge(2,2.9,.5));
  var saha=new T.Mesh(new T.PlaneGeometry(2*HW,2*HL),new T.MeshStandardMaterial({roughness:.6,map:M.doku(M.tuval(512,922,function(c,w,h){
    for(var i=0;i<10;i++){c.fillStyle=i%2?'#35995f':'#3da769';c.fillRect(0,i*h/10,w,h/10+1);}
    c.strokeStyle='rgba(255,255,255,.88)';c.lineWidth=5;c.strokeRect(12,12,w-24,h-24);c.beginPath();c.moveTo(12,h/2);c.lineTo(w-12,h/2);c.stroke();c.beginPath();c.arc(w/2,h/2,78,0,7);c.stroke();M.dai(c,w/2,h/2,9,'#fff');
    [0,1].forEach(function(u){c.strokeRect(w/2-130,u?h-12-120:12,260,120);c.strokeRect(w/2-80,u?h-12-52:12,160,52);c.beginPath();c.arc(w/2,u?h-132:132,46,u?PI:0,u?0:PI);c.stroke();});
  }),L)}));saha.rotation.x=-PI/2;saha.position.y=FY;saha.receiveShadow=true;G.add(saha);
  // cubuklar
  CB.forEach(function(c,i){
    var q=[],r=TR[c.k],ks=c.k?'#1f5f9c':'#b9402a',yn=c.k?-1:1;
    q.push([M.sil(.0095,.0095,1.72,14),'#dfe4e8',[yn*.1,0,0],[0,0,PI/2]],[M.torna([[0,-.085],[.02,-.085],[.029,-.07],[.026,-.02],[.03,.05],[.022,.085],[0,.085]],18),'#2b343a',[yn*.98,0,0],[0,0,yn*-PI/2]],[M.disk(.03,.014,.005,18),r,[yn*.9,0,0],[0,0,PI/2]],[M.disk(.016,.03,.006,14),'#2b343a',[-yn*.75,0,0],[0,0,PI/2]]);
    [-1,1].forEach(function(s){q.push([M.disk(.017,.024,.006,14),'#2b343a',[s*(Math.max.apply(0,c.a.map(Math.abs))+.042),0,0],[0,0,PI/2]]);});
    c.a.forEach(function(x){var yz=YON[c.k];q.push([M.kutu(.05,.04,.03,.009),'#2b343a',[x,-LEN+.02,yz*.002]],[M.kutu(.038,.06,.024,.01),kr,[x,-.062,0]],[M.kutu(.062,.078,.042,.018),r,[x,-.004,0]],[M.kutu(.064,.018,.044,.008),ks,[x,-.034,0]],
      [new T.SphereGeometry(.0245,16,12),'#f3c79e',[x,.058,0]],[new T.SphereGeometry(.0258,16,8,0,2*PI,0,PI*.5),c.k?'#3a2a20':'#5b3216',[x,.062,-yz*.003],[yz*-.25,0,0]],
      [new T.SphereGeometry(.0034,6,5),'#22272c',[x-.009,.06,yz*.0235]],[new T.SphereGeometry(.0034,6,5),'#22272c',[x+.009,.06,yz*.0235]]);});
    var m=M.kati(M.birlestir(q),M.mat(.38,.08));m.position.set(0,FY+RH,c.z);G.add(m);cubuk.push(m);
  });
  top=M.kati(new T.SphereGeometry(R,22,16),new T.MeshStandardMaterial({roughness:.4,map:M.doku(M.tuval(256,128,function(c,w,h){c.fillStyle='#fffaf0';c.fillRect(0,0,w,h);[[32,64],[96,30],[96,98],[160,64],[224,30],[224,98]].forEach(function(a){M.dai(c,a[0],a[1],14,'#ff9c3f');});}),L)}));top.visible=false;G.add(top);
  topG=M.golge(.085,.085,.55);topG.visible=false;G.add(topG);
  // boncuklu sayac: iki ucta
  boncuk=new T.InstancedMesh(M.disk(.024,.03,.009,16),M.mat(.4),HEDEF*2);boncuk.geometry=M.birlestir([[M.disk(.024,.03,.009,16),'#ffffff',[0,0,0],[0,0,PI/2]]]);for(i=0;i<HEDEF*2;i++)boncuk.setColorAt(i,M.renk(TR[i<HEDEF?0:1]));boncuk.castShadow=true;G.add(boncuk);
  var tl=[];[0,1].forEach(function(k){var z=k?-HL-.045:HL+.045;tl.push([M.sil(.005,.005,.66,8),'#dfe4e8',[0,h+.05,z],[0,0,PI/2]]);[-.33,.33].forEach(function(x){tl.push([M.sil(.008,.008,.06,8),'#dfe4e8',[x,h+.03,z]]);});});G.add(M.kati(M.birlestir(tl),M.mat(.35,.3),{sabit:true}));
  boncukYaz([0,0]);
  tab=M.tabela(L,{w:.95,h:.62});var ay=new T.Group();ay.position.set(1.35,0,1.85);ay.rotation.y=-2.2;tab.g.position.set(0,1.32,0);tab.g.rotation.x=-.12;ay.add(tab.g);   // ayakli skor tahtasi
  ay.add(M.kati(M.birlestir([[M.kutu(.05,1.66,.04,.015),'#c48a58',[-.4,.8,-.06],[-.1,0,.05]],[M.kutu(.05,1.66,.04,.015),'#c48a58',[.4,.8,-.06],[-.1,0,-.05]],[M.kutu(.05,1.6,.04,.015),'#a06a42',[0,.78,-.3],[.2,0,0]],[M.kutu(.84,.05,.08,.02),'#d9a36c',[0,.94,.05]]]),M.ahsap(),{sabit:true}));var gt=M.golge(1.2,.9,.35);gt.position.z=-.12;ay.add(gt);G.add(ay);
  X=M.sahne(L,{ad:'langirt',kural:KURAL,tusBas:tusBas,tusBirak:tusBirak,gir:gir,hazir:function(){U.katil();ciz();},cik:cik});
  U=M.oturum(L,{enCok:2,yeni:function(S){S.tur=0;S.gol=[0,0];},hareket:hareket,degisti:degisti,ayrildi:function(S,id,i){if(S.durum==='oyun'){S.durum='bitti';S.kazanan=1-i;S.kacti=1;S.k.splice(i,1);if(S.gol)S.tek=1;}}});
  L.nokta({pos:[MX-1.3,0,MZ],r:1.6,etiket:'Langırt',ikon:'⚽',ac:function(){X.ac();}});tabelaYaz();M.engel(L,[MX-.62,MX+.62,MZ-1.03,MZ+1.03,.99]);
}
var _m=new T.Matrix4(),_q=new T.Quaternion(),_v=new T.Vector3();
function boncukYaz(g){for(var i=0;i<HEDEF*2;i++){var k=i<HEDEF?0:1,n=i%HEDEF,s=k?-1:1,sol=n<g[k];_m.makeTranslation(s*(sol?-.29+n*.034:.29-(HEDEF-1-n)*.034),FY+.22,s*(HL+.045));boncuk.setMatrixAt(i,_m);}boncuk.instanceMatrix.needsUpdate=true;}

/* ---------- oturum ---------- */
var F=yeniOyun(),bot=null,bkl=0,otoriter=false,yay=0,gx=0,gz=0,takim=-1,golZ=0,canli=false,rob=null;
function hareket(S,id,m){
  if(m.a==='basla'&&id===S.sahip&&S.durum!=='oyun'){
    S.k=S.k.filter(function(p){return !p.bot;}).slice(0,2);if(S.k.length<2)S.k.push({id:'bot1',bot:1,ad:M.BOTAD[1],hayvan:'robot'});
    var h=S.k.filter(function(p){return p.h&&!p.bot;})[0];S.oto=h?h.id:S.sahip;S.gol=[0,0];S.durum='oyun';S.tur++;S.kazanan=null;S.kacti=0;U.yay();
  }else if(m.a==='gol'&&S.durum==='oyun'&&m.t===S.tur&&m.n===S.gol[0]+S.gol[1]&&(id===S.oto)){
    S.gol[m.g?1:0]++;if(S.gol[m.g?1:0]>=HEDEF){S.durum='bitti';S.kazanan=m.g?1:0;}U.yay();
  }
}
var sonTur=-1,sonDurum='',sonGol='0,0',rek=null;
function degisti(S,once){
  if(!S){canli=false;F.b.var=0;if(rob)rob.goster(false);sonDurum='';sonGol='0,0';sonTur=-1;boncukYaz([0,0]);tabelaYaz();if(X.acik)ciz();return;}
  takim=U.bul(L.benId);
  if(S.durum==='oyun'&&S.tur!==sonTur){sonTur=S.tur;F=yeniOyun();F.olay=olay;bot=S.k[1]&&S.k[1].bot?yeniBot(1):null;bkl=2.2;canli=true;gx=gz=0;sonGol='0,0';rek=null;top.visible=topG.visible=false;if(X.acik){X.ui.buyuk('Hazır mısın?',HEDEF+' gol atan kazanır',1.6);M.ses('basla');}}
  otoriter=S.oto===L.benId;
  var g=S.gol.join(',');if(g!==sonGol&&S.durum!=='bekle'){var e=sonGol.split(',');sonGol=g;boncukYaz(S.gol);golGoster(S,S.gol[0]>+e[0]?0:1);}
  if(S.durum!==sonDurum){var o=sonDurum;sonDurum=S.durum;if(S.durum==='bitti'&&o==='oyun')bitis(S);if(S.durum==='bekle')boncukYaz([0,0]);}
  if(!rob)rob=M.robotYeri(L,TR[1],MX-1.55,MZ-.2,PI/2);rob.goster(S.k[1]&&S.k[1].bot);if(S.durum==='oyun'&&!bkl)rob.oyna('bekle');
  tabelaYaz();if(X.acik)ciz();
}
function golGoster(S,g){
  F.b.var=0;bkl=2.1;golZ=1;var w=_v.set(MX,FY+.15,MZ+(g?1:-1)*HL).clone();M.parca(L,{p:w,n:34,renk:[TR[g],'#ffd766','#fff'],hiz:1.5,yukari:1.6,yer:3.4,omur:.9,boy:.035});
  M.ses('gol',{pos:X.acik?null:w});var p=S.k[g];if(S.k[1]&&S.k[1].bot)rob.oyna(g?'sevin':'uzul');if(p&&!p.bot)M.oyna(L,p.id,'sevin',true);
  if(X.acik){X.kam.sar(.018);if(S.durum==='oyun')X.ui.buyuk('Gol!',S.k[g]?(p.id===L.benId?'Senden':p.ad)+'  '+(takim===1?S.gol[1]+' - '+S.gol[0]:S.gol[0]+' - '+S.gol[1]):'',1.3);}
}
function bitis(S){
  canli=false;F.b.var=0;var b=U.bul(L.benId),kz=S.tek?0:S.kazanan,k=S.k[kz];M.konfeti(L,new T.Vector3(MX,FY+.6,MZ),X.acik?70:40);
  S.k.forEach(function(p,i){if(!p.bot)M.oyna(L,p.id,i===kz?'sevin':'uzul',true);});
  if(b>=0){var y=b===kz;L.odul(y?12:4,y?'Langırt galibiyeti':'Langırt oynadın');if(y&&S.k[1]&&S.k[1].bot)rek=M.rekor('langirt-seri',(M.rekor('langirt-seri').rekor||0)+1);}
  if(X.acik)M.ses(b<0||b===kz?'kazan':'yazik');
}
function ciz(){
  var S=U.S,ui=X.ui;if(!ui||X.kuralda)return;if(!S){ui.kartKapat();return;}
  ui.skor(S.durum==='bekle'?[]:S.k.map(function(p,i){return {ad:p.id===L.benId?'Sen':p.ad,hayvan:p.hayvan,renk:TR[i],puan:S.tek?null:S.gol[i]};}));
  if(S.durum==='bekle')ui.bekle({baslik:'Langırt',yazi:U.insan()>1?HEDEF+' gol atan kazanır':'Tek başınasın: rakibin kurmalı robot',sahip:U.sahip(),kisiler:S.k,basla:function(){U.har({a:'basla'});}});
  else if(S.durum==='bitti'){var kz=S.tek?0:S.kazanan,k=S.k[kz],l=S.k.map(function(p,i){return {ad:p.ad,hayvan:p.hayvan,puan:S.tek?'':S.gol[i],s:i===kz?0:1};}).sort(function(a,b){return a.s-b.s;});
    ui.sonuc({baslik:k&&k.id===L.benId?'Kazandın!':(k?k.ad:'')+' kazandı',yazi:S.kacti?'Rakip masadan ayrıldı':'',sira:l,sahip:U.sahip(),tekrar:function(){U.S.tek=0;U.har({a:'basla'});}});}
  else ui.kartKapat();
}
function tabelaYaz(){var S=U.S;if(!S||S.durum==='bekle'){tab.yaz({baslik:'LANGIRT',yazi:S?'Rakip bekleniyor':'Çubukların başına geç'});return;}
  tab.yaz({baslik:'LANGIRT',sag:S.durum==='bitti'?'Bitti':'',satir:S.k.map(function(p,i){return {ad:p.ad,renk:TR[i],puan:S.tek?'':S.gol[i],on:S.durum==='bitti'&&(S.tek||S.kazanan===i)};})});}
function olay(ad,v){
  var w=_v.set(MX+F.b.x,FY,MZ+F.b.z);
  if(ad==='top'){M.ses('topvur',{v:M.sik(v*.22,.1,1),p:.9+Math.random()*.2,pos:w});if(v>2.6)M.parca(L,{p:w.clone().setY(FY+.03),n:5,renk:['#fff','#ffe7b0'],hiz:.45,yer:1.5,omur:.3,boy:.016});}
  else if(ad==='kenar')M.ses('kenar',{v:M.sik(v*.25,.08,.9),p:.9+Math.random()*.2,pos:w});
  else if(ad==='vur')M.ses('cubuk',{pos:w,v:v===takim?1:.6});
  else if(ad==='gol'){golZ=1;M.ses('duvar',{pos:w});if(otoriter)U.har({a:'gol',g:v?1:0,t:U.S.tur,n:U.S.gol[0]+U.S.gol[1]});}
}

/* ---------- girdi: fare/parmak kaydirir, basili tut = ayak geri, birak = vur ---------- */
var parm={},vurB=false,kx=0,basT=0;
function benG(){return takim>=0?F.g[takim]:null;}
function ekranX(v){return takim===1?-v:v;}
function oynar(){return canli&&takim>=0&&!X.kuralda;}
function vur(){var g=benG();if(!g||!oynar())return;g.c=0;if(F.kz[takim]<0){g.v++;gonder(true);}}
function cek(){var g=benG();if(g&&oynar()){g.c=1;}}
function gir(){
  var dug=null;
  M.isaret(X.ui.alan,{gez:function(p){kay((p.x/p.w-.5)*2.9*Math.max(1,p.w/p.h*.62));},
    bas:function(p){if(p.dok){parm[p.id]={x:p.x,y:p.y,o:kx};}else cek();},
    cek:function(p){if(!p.dok){kay((p.x/p.w-.5)*2.9*Math.max(1,p.w/p.h*.62));return;}var a=parm[p.id];if(a)kay(a.o+(p.x-a.x)/(p.w*.24));},
    birak:function(p){if(p.dok)delete parm[p.id];else vur();},iptal:function(p){delete parm[p.id];}});
  if(L.mobil||matchMedia('(pointer:coarse)').matches){dug=X.ui.dugme('Vur',function(){});dug.style.cssText='align-self:flex-end;width:104px;height:104px;border-radius:50%;font-size:28px';dug.onpointerdown=function(e){e.preventDefault();cek();};dug.onpointerup=dug.onpointercancel=function(){vur();};X.dug=dug;}else X.dug=null;
  kx=0;
}
function kay(v){kx=M.sik(v,-1,1);var g=benG();if(g)g.x=ekranX(kx);}
function tusBas(c){if(c==='Space'||c==='KeyW'||c==='ArrowUp')cek();}
function tusBirak(c){if(c==='Space'||c==='KeyW'||c==='ArrowUp')vur();}
function gonder(hemen){
  if(!U.S||U.S.k.length<2)return;var bt=U.S.k[1].bot;if(bt&&L.oyuncular.size<2)return;var g=benG(),b=F.b,m={k:'d'};
  if(g)m.g=[takim,+g.x.toFixed(3),g.c?1:0,g.v];if(otoriter){m.b=b.var?[+b.x.toFixed(4),+b.z.toFixed(4),+b.vx.toFixed(3),+b.vz.toFixed(3)]:0;if(bt){var q=F.g[1];m.h=[1,+q.x.toFixed(3),q.c?1:0,q.v];}}
  L.yolla(m);yay=0;
}
function al(kim,m){
  if(!canli)return;var S=U.S;[m.g,m.h].forEach(function(a){if(a&&(a[0]===0||a[0]===1)&&a[0]!==takim&&isFinite(a[1])){var g=F.g[a[0]];g.x=M.sik(a[1],-1,1);g.c=a[2]?1:0;if(a[3]!==g.v&&isFinite(a[3]))g.v=a[3];}});
  if(kim!==S.oto||otoriter||m.b===undefined)return;
  var b=F.b;if(!m.b){return;}if(!m.b.every(isFinite))return;
  if(golZ&&!b.var&&bkl>.3)return;
  if(takim>=0&&F.dok[takim]<.2&&b.var)return;                                  // kendi vurusun once sende gorunur
  var x=M.sik(m.b[0]+m.b[2]*.04,-HW+R,HW-R),z=m.b[1]+m.b[3]*.04,ox=b.x+gx,oz=b.z+gz,yn=!b.var;b.x=x;b.z=M.sik(z,-HL,HL);b.vx=m.b[2];b.vz=m.b[3];b.var=1;golZ=0;
  gx=ox-b.x;gz=oz-b.z;if(yn||Math.hypot(gx,gz)>.5)gx=gz=0;
}

/* ---------- kare ---------- */
var adimla=M.sabit(1/480,30),_o=new T.Vector3();
function kare(dt){
  var S=U.S,i;if(rob&&S)rob.kare(dt);if(!canli&&!X.acik)return;
  if(canli&&S){
    if(bkl>0){bkl-=dt;if(bkl<=0&&rob)rob.oyna('bekle');if(bkl<=0&&otoriter){servis(F,Math.random);golZ=0;M.ses('kenar',{v:.6});}}
    if(oynar()){var k=X.tus.eks('ArrowLeft','ArrowRight','KeyA','KeyD');if(k)kay(kx+k*dt*3.4);}
    if(bot&&otoriter)botKare(bot,F,1,dt);
    var ox=F.b.x,oz=F.b.z;adimla(dt,function(h){adimAt(F,h);});
    gx=M.yak(gx,0,14,dt);gz=M.yak(gz,0,14,dt);
    for(i=0;i<8;i++){var c=CB[i];cubuk[i].position.x=F.s[c.k]*c.pay;cubuk[i].rotation.x=-YON[c.k]*F.th[i];}
    top.visible=topG.visible=!!F.b.var;
    if(F.b.var){top.position.set(F.b.x+gx,FY+R,F.b.z+gz);topG.position.set(F.b.x+gx,FY+.003,F.b.z+gz);var dx=F.b.x-ox,dz=F.b.z-oz,d=Math.hypot(dx,dz);if(d>1e-5&&d<.5){_q.setFromAxisAngle(_o.set(dz/d,0,-dx/d),d/R);top.quaternion.premultiply(_q);}}
    yay+=dt;if((takim>=0||otoriter)&&yay>.112)gonder();
  }else if(top.visible)top.visible=topG.visible=false;
  if(X.acik){
    if(X.dug)X.dug.style.display=oynar()?'':'none';
    X.ui.ipucu(S&&S.durum==='oyun'?(takim<0?'İzliyorsun, masa boşalınca oynarsın':S.gol[0]+S.gol[1]===0&&!L.mobil&&F.g[takim].v<3?'Fareyle kaydır. Basılı tut, bırakınca vur':''):S&&takim<0?'Masa dolu, sıradaki sensin':'');
    var f=38,yn=takim===1?-1:1,oy=S&&S.durum==='oyun',dik=L.kamera.aspect<.8,u=oy?Math.max(M.sigdir(L,1.16,dik?1.62:1.86,f),1.9):2.7,e=dik?1.22:.98;
    if(takim<0&&S)X.kam.git(_v.set(MX-2.1,2.5,MZ+.9),_o.set(MX,FY,MZ),46,4);
    else if(!oy)X.kam.git(_v.set(MX-(dik?.9:1.1),FY+1.75,MZ+yn*(dik?2.4:1.9)),_o.set(MX,FY-(dik?.45:.2),MZ),46,4);
    else X.kam.git(_v.set(MX,FY+Math.sin(e)*u,MZ+yn*(Math.cos(e)*u+.06)),_o.set(MX,FY-(dik?.05:0),MZ+yn*.05),f,5);
    var t=takim>=0?takim:-1;if(t!==X.yer){X.yer=t;if(t>=0)M.koy(L,L.benId,MX+(t?-1.7:1.7),MZ+(t?-.3:.3),t?PI/2:-PI/2);else M.koy(L,L.benId,MX-2.2,MZ-.8,PI/2);}
    X.kam.kare(dt);
  }else X.yer=-2;
}
function cik(){U.ayril();parm={};takim=-1;}

/* ---------- kurallar ---------- */
function adam(c,x,y,r,a){c.save();c.translate(x,y);c.rotate(a||0);c.fillStyle='#2b343a';M.yuv(c,-5,16,10,8,2);c.fill();c.fillStyle='#fff0d2';M.yuv(c,-4,6,8,11,2);c.fill();c.fillStyle=r;M.yuv(c,-7,-7,14,15,4);c.fill();M.dai(c,0,-12,5.4,'#f3c79e');c.restore();}
function cubukC(c,y){c.strokeStyle='#9fb0ba';c.lineWidth=3.4;c.beginPath();c.moveTo(4,y);c.lineTo(96,y);c.stroke();}
var KURAL=[
  {baslik:'Çubukları kaydır',yazi:'Fareyi **sağa sola** götür. Bütün adamların birlikte kayar.',ciz:M.kartCiz(function(c,t){c.fillStyle='#3da769';M.yuv(c,2,10,96,64,8);c.fill();cubukC(c,40);var x=Math.sin(t*2)*13;[-27,0,27].forEach(function(a){adam(c,50+a+x,40,TR[0]);});M.ok(c,50+x*.3,86,50+x*1.8+(Math.cos(t*2)>0?12:-12),86);})},
  {baslik:'Basılı tut, bırak, vur',yazi:'Tutunca ayaklar **geri açılır**, bırakınca **şut**. Boşluk tuşu da olur.',ciz:M.kartCiz(function(c,t){var f=t%2,a=f<1?-.9*M.yum(f*2):f<1.12?-.9+(f-1)/.12*2:1.1*(1-M.yum((f-1.12)/.4)),u=f>1.06?Math.min(1,(f-1.06)*2.4):0;c.fillStyle='#3da769';M.yuv(c,2,66,96,14,4);c.fill();adam(c,34,40,TR[0],-a);M.dai(c,46+u*46,61,5,'#fffaf0','#ff9c3f',2);if(f<1)M.el(c,72,24,true);})},
  {baslik:HEDEF+' gol atan kazanır',yazi:'Arkandan gelen topa adamların **ayak kaldırır**. Takılan top kendiliğinden kıpırdar.',ciz:M.kartCiz(function(c,t){c.fillStyle='#3da769';M.yuv(c,8,30,84,60,6);c.fill();c.fillStyle='#101a20';M.yuv(c,34,20,32,13,4);c.fill();var f=t%1.8,u=Math.min(1,f*1.6);M.dai(c,30+u*20,80-u*54,5,'#fffaf0','#ff9c3f',2);if(f>.7)M.yaz(c,'Gol!',50,60,24,'#fff');})}
];
M.eklenti({ad:'langirt',kur:kur,kare:function(dt,t){M.kare(L,dt,t);if(U.S||U.istek)U.kare(dt);kare(dt);},
  mesaj:function(kim,m){if(U.mesaj(kim,m))return;if(m.k==='d')al(kim,m);},uyeDegisti:function(){U.uye();},kapat:function(){X.cik();}});
window.BVMiniLangirt={yeniOyun:yeniOyun,servis:servis,adimAt:adimAt,yeniBot:yeniBot,botKare:botKare,CB:CB,ic:function(){return {U:U,X:X,F:F,otoriter:otoriter,takim:takim,g:[gx,gz],bot:bot};}};
});
