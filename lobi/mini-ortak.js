/* Lobi mini oyunlarinin ortak parcalari: malzeme, geometri, ses, parcacik, arayuz, oturum (kim oynuyor, sira kimde).
   mini-*.js dosyalari bunu kendileri de yukler; once eklenirse ikinci kez yuklenmez. */
(function(){
'use strict';
if(window.BVMini) return;
var KOK=((document.currentScript||{}).src||'lobi/x').replace(/[^\/]*$/,'');
var T=THREE, M=window.BVMini={surum:1};
var PI=Math.PI, sik=function(v,a,b){return v<a?a:v>b?b:v;}, kar=function(a,b,k){return a+(b-a)*k;};
M.sik=sik; M.kar=kar;
M.yum=function(k){k=sik(k,0,1);return k*k*(3-2*k);};
M.yak=function(a,b,hiz,dt){return b+(a-b)*Math.exp(-hiz*dt);};
M.gauss=function(){return Math.sqrt(-2*Math.log(1-Math.random()*.99999))*Math.cos(2*PI*Math.random());};
M.RENK=['#ff7a59','#3fa9f5','#ffc93c','#5ec26a','#b07cf2','#ff8fc0','#2fc4b2','#f0a35e'];
M.HAYVAN={ayi:'🐻',boga:'🐮',kopek:'🐶',kedi:'🐱',tilki:'🦊',baykus:'🦉',dinozor:'🦖',maymun:'🐵',robot:'🤖'};

/* ---------- lobi baglantisi ---------- */
M.eklenti=function(p){
  function dene(){ if(window.BVLobi&&BVLobi.eklenti){BVLobi.eklenti(p);return true;} return false; }
  if(!dene()){var n=0,s=setInterval(function(){if(dene()||++n>600)clearInterval(s);},100);}
};

/* ---------- malzeme ve geometri ---------- */
M.renk=function(h){return new T.Color(h).convertSRGBToLinear();};
var malz={};
M.mat=function(r,m,ek){
  var k=[r,m||0,ek?JSON.stringify(ek):''].join('|');
  if(!malz[k]) malz[k]=new T.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:r,metalness:m||0},ek||{}));
  return malz[k];
};
/* salonun ahsap dokusuyla ayni malzeme (dosya yoksa duz renk kalir) */
var ahsapM=null;
M.ahsap=function(){
  if(ahsapM)return ahsapM;ahsapM=new T.MeshStandardMaterial({vertexColors:true,roughness:.5});var y=new T.TextureLoader(),b=KOK+'doku/ahsap';
  [['map','.jpg'],['normalMap','_n.jpg'],['roughnessMap','_r.jpg']].forEach(function(a){y.load(b+a[1],function(t){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(a[0]==='map'){t.encoding=T.sRGBEncoding;}if(a[0]==='roughnessMap')ahsapM.roughness=.85;ahsapM[a[0]]=t;if(a[0]==='normalMap')ahsapM.normalScale.set(.6,.6);ahsapM.needsUpdate=true;},undefined,function(){});});
  return ahsapM;
};
var _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_v=new T.Vector3(),_s=new T.Vector3(),_n3=new T.Matrix3();
/* parcalar: [geometri, renk, [x,y,z], [rx,ry,rz], olcek] -> tek geometri (kose renkli) */
M.birlestir=function(parca){
  var nv=0,ni=0;
  parca.forEach(function(p){nv+=p[0].attributes.position.count;ni+=p[0].index?p[0].index.count:p[0].attributes.position.count;});
  var P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Float32Array(nv*3),V=new Float32Array(nv*2),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni),o=0,oi=0;
  parca.forEach(function(p){
    var g=p[0],a=p[2]||[0,0,0],r=p[3]||[0,0,0],s=p[4]==null?1:p[4],c=M.renk(p[1]),pa=g.attributes.position,na=g.attributes.normal,i;
    if(typeof s==='number')s=[s,s,s];
    _m.compose(_v.set(a[0],a[1],a[2]),_q.setFromEuler(_e.set(r[0],r[1],r[2])),_s.set(s[0],s[1],s[2]));
    _n3.getNormalMatrix(_m);
    for(i=0;i<pa.count;i++){
      // kutu izdusumu uv: ahsap damari parcanin uzun kenarina uyar
      var ax=Math.abs(na.getX(i)),ay=Math.abs(na.getY(i)),az=Math.abs(na.getZ(i)),px=pa.getX(i)*s[0],py=pa.getY(i)*s[1],pz=pa.getZ(i)*s[2],uu,vv;
      if(ay>=ax&&ay>=az){uu=px;vv=pz;}else if(ax>=az){uu=py;vv=pz;}else{uu=px;vv=py;}
      V[(o+i)*2]=(p[5]?vv:uu)*1.1+o*.0137;V[(o+i)*2+1]=(p[5]?uu:vv)*1.1+o*.0071;
      _v.fromBufferAttribute(pa,i).applyMatrix4(_m);P[(o+i)*3]=_v.x;P[(o+i)*3+1]=_v.y;P[(o+i)*3+2]=_v.z;
      _v.fromBufferAttribute(na,i).applyMatrix3(_n3).normalize();N[(o+i)*3]=_v.x;N[(o+i)*3+1]=_v.y;N[(o+i)*3+2]=_v.z;
      C[(o+i)*3]=c.r;C[(o+i)*3+1]=c.g;C[(o+i)*3+2]=c.b;
    }
    if(g.index)for(i=0;i<g.index.count;i++)I[oi++]=g.index.getX(i)+o;else for(i=0;i<pa.count;i++)I[oi++]=i+o;
    o+=pa.count;
  });
  var G=new T.BufferGeometry();
  G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(N,3));G.setAttribute('color',new T.BufferAttribute(C,3));G.setAttribute('uv',new T.BufferAttribute(V,2));
  G.setIndex(new T.BufferAttribute(I,1));G.computeBoundingSphere();return G;
};
/* kosesi yuvarlak kutu */
M.kutu=function(w,h,d,r,s){
  s=s||2;var n=s*2+1,g=new T.BoxGeometry(1,1,1,n,n,n),p=g.attributes.position,nr=g.attributes.normal,y=.5/n,i;
  r=Math.min(r,w/2,h/2,d/2);var bx=w/2-r,by=h/2-r,bz=d/2-r,sg=Math.sign;
  for(i=0;i<p.count;i++){
    var x=p.getX(i),yy=p.getY(i),z=p.getZ(i);
    _v.set(x-sg(x)*y,yy-sg(yy)*y,z-sg(z)*y).normalize();
    p.setXYZ(i,bx*sg(x)+_v.x*r,by*sg(yy)+_v.y*r,bz*sg(z)+_v.z*r);nr.setXYZ(i,_v.x,_v.y,_v.z);
  }
  return g;
};
M.torna=function(nk,seg){return new T.LatheGeometry(nk.map(function(a){return new T.Vector2(a[0],a[1]);}),seg||32);};
M.sil=function(r1,r2,h,seg){return new T.CylinderGeometry(r1,r2,h,seg||20);};
/* pahli silindir (Y ekseni, ortada) */
M.disk=function(r,h,p,seg){p=p||.01;return M.torna([[0,-h/2],[r-p,-h/2],[r-p*.3,-h/2+p*.3],[r,-h/2+p],[r,h/2-p],[r-p*.3,h/2-p*.3],[r-p,h/2],[0,h/2]],seg||40);};
M.kati=function(g,mat,o){o=o||{};var m=new T.Mesh(g,mat);m.castShadow=o.golge!==false;m.receiveShadow=o.al!==false;if(o.sabit){m.updateMatrix();m.matrixAutoUpdate=false;}return m;};
M.tuval=function(w,h,ciz){var c=document.createElement('canvas');c.width=w;c.height=h;if(ciz)ciz(c.getContext('2d'),w,h);return c;};
M.doku=function(c,L){var t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=L&&L.cizer?Math.min(8,L.cizer.capabilities.getMaxAnisotropy()):4;return t;};
var golgeDoku=null;
M.golge=function(w,d,k){
  if(!golgeDoku)golgeDoku=new T.CanvasTexture(M.tuval(128,128,function(x){var g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(0,0,0,.9)');g.addColorStop(.55,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);}));
  var m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:golgeDoku,transparent:true,opacity:k||.4,depthWrite:false,color:0x1a0f08,polygonOffset:true,polygonOffsetFactor:-1}));
  m.rotation.x=-PI/2;m.position.y=.006;m.renderOrder=1;return m;
};

/* sahnedeki puan tahtasi; yalniz degisince cizilir */
M.tabela=function(L,o){
  var W=512,H=Math.round(512*o.h/o.w),c=M.tuval(W,H),t=M.doku(c,L),g=new T.Group(),son='';
  g.add(M.kati(M.birlestir([[M.kutu(o.w+.1,o.h+.1,.07,.035),o.cerceve||'#d9a36c']]),o.cerceve?M.mat(.55):M.ahsap()));
  var p=new T.Mesh(new T.PlaneGeometry(o.w,o.h),new T.MeshStandardMaterial({map:t,roughness:.9,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.45}));
  p.position.z=.037;g.add(p);
  function ciz(d){
    var x=c.getContext('2d'),i,sat=d.satir||[],y0=H*.27,n=Math.max(4,sat.length),sh=(H-y0-14)/n;
    x.fillStyle='#1c3a40';x.fillRect(0,0,W,H);
    x.fillStyle='rgba(255,255,255,.035)';for(i=0;i<9;i++)x.fillRect(0,i*H/9,W,H/18);
    x.textBaseline='middle';x.fillStyle='#ffd766';x.font='800 '+Math.round(H*.135)+'px "Baloo 2",Nunito,sans-serif';x.textAlign='left';x.fillText(d.baslik||'',26,H*.14);
    if(d.sag){x.textAlign='right';x.fillStyle='#bfe3df';x.font='700 '+Math.round(H*.1)+'px "Baloo 2",Nunito,sans-serif';x.fillText(d.sag,W-26,H*.145);}
    sat.forEach(function(s,i){
      var y=y0+sh*(i+.5);
      if(s.on){x.fillStyle='rgba(255,215,102,.2)';yuv(x,14,y-sh*.46,W-28,sh*.92,12);x.fill();}
      x.fillStyle=s.renk||'#fff';x.beginPath();x.arc(40,y,Math.min(12,sh*.24),0,7);x.fill();
      x.font='700 '+Math.round(Math.min(sh*.62,H*.115))+'px "Baloo 2",Nunito,sans-serif';x.fillStyle=s.sol?'rgba(253,243,196,.4)':'#fdf3c4';x.textAlign='left';x.fillText(kisa(s.ad,13),64,y+2);
      x.textAlign='right';x.fillStyle=s.sol?'rgba(255,255,255,.4)':'#fff';x.fillText(s.puan==null?'':String(s.puan),W-28,y+2);
    });
    if(!sat.length&&d.yazi){x.textAlign='center';x.fillStyle='#cfe5e0';x.font='600 '+Math.round(H*.105)+'px Nunito,sans-serif';String(d.yazi).split('\n').forEach(function(s,i){x.fillText(s,W/2,H*.5+i*H*.15);});}
    t.needsUpdate=true;
  }
  if(document.fonts&&document.fonts.load)document.fonts.load('800 40px "Baloo 2"').then(function(){if(son)ciz(JSON.parse(son));},function(){});
  return {g:g,yaz:function(d){var k=JSON.stringify(d);if(k!==son){son=k;ciz(d);}},yenile:function(){if(son)ciz(JSON.parse(son));}};
};
function kisa(s,n){s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s;}
M.kisa=kisa;
function yuv(x,a,b,w,h,r){r=Math.min(r,w/2,h/2);x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();}
M.yuv=yuv;

/* ---------- kurmali robot (tek basina oynarken rakip) ---------- */
M.robot=function(renk,L){
  var g=new T.Group(),ic=new T.Group(),mt=M.mat(.42,.05);g.add(ic);
  var krem='#fff4dc',koyu='#2c3f4a';
  var goz=function(x){return [[new T.SphereGeometry(.062,14,10),'#1d2a33',[x,1.2,.205],null,[1,1.2,.5]],[new T.SphereGeometry(.02,8,6),'#ffffff',[x+.02,1.235,.235]]];};
  var gov=M.kati(M.birlestir([
    [M.kutu(.62,.6,.46,.17,3),renk,[0,.66,0]],[M.kutu(.4,.3,.06,.03),krem,[0,.68,.215]],
    [M.disk(.035,.03,.008,14),'#ff6b5e',[-.1,.74,.25],[PI/2,0,0]],[M.disk(.035,.03,.008,14),'#ffc93c',[0,.74,.25],[PI/2,0,0]],[M.disk(.035,.03,.008,14),'#5ec26a',[.1,.74,.25],[PI/2,0,0]],
    [M.kutu(.26,.05,.03,.012),koyu,[0,.61,.245]],[M.sil(.1,.12,.1,16),koyu,[0,.98,0]],
    [M.kutu(.56,.42,.44,.15,3),renk,[0,1.21,0]],[M.kutu(.44,.27,.06,.03,3),krem,[0,1.2,.2]],
    [M.sil(.014,.014,.16,8),koyu,[0,1.48,0]],[new T.SphereGeometry(.05,14,10),'#ffd766',[0,1.57,0]],
    [M.disk(.07,.05,.015,18),koyu,[-.3,1.2,0],[0,0,PI/2]],[M.disk(.07,.05,.015,18),koyu,[.3,1.2,0],[0,0,PI/2]]
  ].concat(goz(-.1),goz(.1))),mt);
  ic.add(gov);
  var an=M.kati(M.birlestir([[M.sil(.022,.022,.14,8),'#d9a93a',[0,0,.03],[PI/2,0,0]],[new T.TorusGeometry(.07,.022,8,18),'#ffd05a',[-.07,0,-.05]],[new T.TorusGeometry(.07,.022,8,18),'#ffd05a',[.07,0,-.05]]]),M.mat(.35,.35));
  an.position.set(0,.72,-.27);ic.add(an);
  function uzuv(x,y,w,h,d,rk,uc){var k=new T.Group();k.position.set(x,y,0);k.add(M.kati(M.birlestir([[M.kutu(w,h,d,w*.45),rk,[0,-h/2+.03,0]],uc]),mt));ic.add(k);return k;}
  var bl=uzuv(-.15,.38,.17,.32,.18,koyu,[M.kutu(.2,.11,.29,.05),krem,[0,-.32,.04]]),br=uzuv(.15,.38,.17,.32,.18,koyu,[M.kutu(.2,.11,.29,.05),krem,[0,-.32,.04]]);
  var kl=uzuv(-.37,.86,.13,.34,.13,renk,[new T.SphereGeometry(.085,14,10),krem,[0,-.35,0]]),kr=uzuv(.37,.86,.13,.34,.13,renk,[new T.SphereGeometry(.085,14,10),krem,[0,-.35,0]]);
  g.add(M.golge(.95,.95,.38));
  var r={g:g,dur:'bekle',f:Math.random()*6,z:0};
  r.oyna=function(d){if(r.dur!==d){r.dur=d;r.z=0;}};
  r.kare=function(dt){
    r.f+=dt;r.z+=dt;var f=r.f,k=1-Math.exp(-dt*12),y=0,b=0,d=r.dur,eg=0;
    if(d==='yuru'||d==='kos'){var h=d==='kos'?15:9;b=Math.sin(f*h)*.75;y=Math.abs(Math.sin(f*h))*.05;eg=d==='kos'?.16:.05;ic.rotation.z=Math.sin(f*h)*.05;}
    else{ic.rotation.z*=1-k;y=Math.sin(f*2.4)*.008;}
    var sag=-b,sol=b,kz=.1;
    if(d==='otur'){y=.17;bl.rotation.x=br.rotation.x=kar(bl.rotation.x,-1.45,k);}
    else{bl.rotation.x=kar(bl.rotation.x,b,k);br.rotation.x=kar(br.rotation.x,-b,k);}
    if(d==='sevin'){y=Math.abs(Math.sin(f*7))*.24;sol=sag=-2.7+Math.sin(f*14)*.25;kz=.35;}
    if(d==='uzul'){eg=.28;sol=sag=.2;y=-.02;}
    kl.rotation.x=kar(kl.rotation.x,sol,k);kr.rotation.x=kar(kr.rotation.x,sag,k);kl.rotation.z=kar(kl.rotation.z,-kz,k);kr.rotation.z=kar(kr.rotation.z,kz,k);
    ic.position.y=kar(ic.position.y,y,d==='sevin'?.6:k);ic.rotation.x=kar(ic.rotation.x,eg,k);an.rotation.z+=dt*(d==='uzul'?.4:3);
  };
  return r;
};
/* lobide yurunemeyen kutu: x0,x1,z0,z1,ust */
M.engel=function(L,k){if(L.engel&&L.engel.KUT)L.engel.KUT.push(k);};
/* tek robotluk yer tutucu: ihtiyac olunca kurulur, gizliyken is yapmaz */
M.robotYeri=function(L,renk,x,z,yon){
  var r=null;return {goster:function(v){if(v&&!r){r=M.robot(renk,L);r.g.position.set(x,0,z);r.g.rotation.y=yon;L.sahne.add(r.g);}if(r)r.g.visible=!!v;},oyna:function(d){if(r)r.oyna(d);},kare:function(dt){if(r&&r.g.visible)r.kare(dt);}};
};
M.BOTAD=['Tıkır','Zembil','Vidacan','Cıvata','Yaylı','Pırpır','Dişli'];

/* ---------- ses: hepsi burada uretilir ---------- */
var A=null,ana=null,yanki=null,gurultu=null,Lses=null;
function sesAc(){
  if(!A){
    var K=window.AudioContext||window.webkitAudioContext;if(!K)return;
    try{A=new K();}catch(e){return;}
    ana=A.createGain();ana.gain.value=.8*duzey();var kp=A.createDynamicsCompressor();kp.threshold.value=-14;kp.ratio.value=5;ana.connect(kp);kp.connect(A.destination);
    var n=A.sampleRate,b=A.createBuffer(1,n,n),d=b.getChannelData(0),i;for(i=0;i<n;i++)d[i]=Math.random()*2-1;gurultu=b;
    var ib=A.createBuffer(2,n*.55|0,n);for(var c=0;c<2;c++){d=ib.getChannelData(c);for(i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3.4);}
    yanki=A.createConvolver();yanki.buffer=ib;var yg=A.createGain();yg.gain.value=.16;yanki.connect(yg);yg.connect(ana);
  }
  if(A.state==='suspended')A.resume();ana.gain.value=.8*duzey();
}
/* ses ayari uyg.js'teki 'Oyun sesi' surgusunden */
var surg=null;
function duzey(){
  if(window.BVSes&&BVSes.duzey&&!BVSes.duzey.mini){var d=BVSes.duzey;BVSes.duzey=function(v){surg=v;d(v);if(ana)ana.gain.value=.8*v/.8;};BVSes.duzey.mini=1;}
  if(surg==null){try{surg=JSON.parse(localStorage.getItem('bv_uyg')).ses;}catch(e){}}
  return typeof surg==='number'?surg/.8:1;
}
['pointerdown','keydown','touchend'].forEach(function(e){window.addEventListener(e,sesAc,{passive:true,capture:true});});
/* temel yapi taslari */
function cik(g,kuru){g.connect(ana);if(!kuru)g.connect(yanki);}
function nota(f,o){ // o: tip, v, s (sonme), f2, t
  var t=A.currentTime+(o.t||0),os=A.createOscillator(),g=A.createGain();os.type=o.tip||'sine';os.frequency.setValueAtTime(f,t);if(o.f2)os.frequency.exponentialRampToValueAtTime(o.f2,t+(o.fs||o.s));
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,o.v),t+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0001,t+o.s);
  os.connect(g);cik(g,o.kuru);os.start(t);os.stop(t+o.s+.03);
}
function hisi(o){ // filtreli gurultu
  var t=A.currentTime+(o.t||0),s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=gurultu;s.loop=true;f.type=o.tip||'bandpass';f.Q.value=o.q||1;
  f.frequency.setValueAtTime(o.f,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+o.s);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,o.v),t+(o.a||.003));g.gain.exponentialRampToValueAtTime(.0001,t+o.s);
  s.connect(f);f.connect(g);cik(g,o.kuru);s.start(t,Math.random()*.4);s.stop(t+o.s+.03);
}
var SES={
  tik:function(v,p){nota(900*p,{v:.12*v,s:.05,f2:500*p});},
  dugme:function(v,p){nota(420*p,{v:.2*v,s:.09,f2:620*p,tip:'triangle'});},
  vuus:function(v,p){hisi({f:500*p,f2:2400*p,v:.16*v,s:.2,a:.05,q:.9});},
  sapla:function(v,p){nota(190*p,{v:.55*v,s:.12,f2:70});hisi({f:1500,v:.3*v,s:.045,q:.7});nota(520*p,{v:.1*v,s:.2,f2:430,tip:'triangle'});},
  telvur:function(v,p){nota(2300*p,{v:.12*v,s:.3});nota(3420*p,{v:.07*v,s:.22});},
  duvar:function(v,p){nota(130*p,{v:.4*v,s:.12,f2:60});hisi({f:700,v:.2*v,s:.07});},
  cember:function(v,p){[410,1010,1630,2290].forEach(function(f,i){nota(f*p,{v:.2*v/(i+1),s:.5-.08*i});});nota(160,{v:.35*v,s:.1,f2:80});},
  pano:function(v,p){nota(210*p,{v:.45*v,s:.14,f2:120,tip:'triangle'});hisi({f:900,v:.2*v,s:.06,q:.8});},
  seksek:function(v,p){nota(120*p,{v:.6*v,s:.15,f2:62});hisi({f:420,v:.18*v,s:.05,q:.8});},
  file:function(v,p){hisi({f:2600*p,f2:900,v:.32*v,s:.3,a:.03,q:.7});},
  topvur:function(v,p){nota(620*p,{v:.35*v,s:.06,f2:300,tip:'triangle'});hisi({f:2400,v:.22*v,s:.03,q:1.2});},
  kenar:function(v,p){nota(330*p,{v:.3*v,s:.07,f2:190,tip:'triangle'});hisi({f:1200,v:.1*v,s:.03});},
  cubuk:function(v,p){hisi({f:1500*p,v:.06*v,s:.08,q:2});},
  gol:function(v){[523,659,784,1047].forEach(function(f,i){nota(f,{v:.2*v,s:.5,t:i*.075,tip:'triangle'});});nota(95,{v:.5*v,s:.3,f2:50});},
  puan:function(v,p){nota(660*p,{v:.2*v,s:.22,tip:'triangle'});nota(990*p,{v:.16*v,s:.3,t:.07,tip:'triangle'});},
  yazik:function(v){nota(392,{v:.2*v,s:.24,f2:330,tip:'triangle'});nota(294,{v:.2*v,s:.42,t:.17,f2:220,tip:'triangle'});},
  say:function(v,p){nota(523*p,{v:.26*v,s:.16,tip:'triangle'});nota(1046*p,{v:.1*v,s:.12});},
  basla:function(v){nota(1046,{v:.26*v,s:.45,tip:'triangle'});nota(1568,{v:.14*v,s:.4});},
  kazan:function(v){[[523,0],[659,.11],[784,.22],[1047,.33],[784,.46],[1047,.58]].forEach(function(a){nota(a[0],{v:.22*v,s:.4,t:a[1],tip:'triangle'});nota(a[0]*2,{v:.07*v,s:.3,t:a[1]});});nota(131,{v:.3*v,s:.5,t:.58,tip:'triangle'});},
  cizik:function(v){hisi({f:3200,f2:500,v:.35*v,s:.13,q:3});hisi({f:700,f2:2600,v:.3*v,s:.1,q:3,t:.12});},
  otur:function(v,p){nota(170*p,{v:.4*v,s:.12,f2:85});hisi({f:500,v:.2*v,s:.12,q:.6});},
  sis:function(v,p){hisi({f:900*p,f2:1500*p,v:.1*v,s:.17,a:.04,q:2});nota(230*p,{v:.035*v,s:.15,f2:260*p,tip:'triangle'});},
  patla:function(v){hisi({f:1700,f2:300,v:1*v,s:.16,q:.4,tip:'lowpass'});nota(210,{v:.7*v,s:.14,f2:50});},
  para:function(v,p){[2950,4420,6110].forEach(function(f,i){nota(f*p,{v:.1*v/(i+1),s:.34-.07*i});});hisi({f:5200,v:.06*v,s:.02});},
  dum:function(v,p){nota(118*p,{v:.95*v,s:.34,f2:58,fs:.12});hisi({f:300,v:.3*v,s:.05,q:.6});},
  tek:function(v,p){nota(330*p,{v:.45*v,s:.11,f2:235,fs:.05});hisi({f:2100*p,v:.4*v,s:.05,q:.9});},
  ka:function(v,p){hisi({f:3400*p,v:.38*v,s:.035,q:1.3});nota(610*p,{v:.22*v,s:.06,f2:480,tip:'triangle'});},
  bom:function(v,p){nota(82*p,{v:1*v,s:.5,f2:44,fs:.2});hisi({f:180,v:.35*v,s:.08,q:.5});}
};
var sonSes={};
/* M.ses('cember',{v:.6,p:1.1,pos:Vector3}) */
M.ses=function(ad,o){
  if(!A||A.state!=='running'||!SES[ad]||(Lses&&Lses.sessizMini))return;
  o=o||{};var v=o.v==null?1:o.v,s=A.currentTime;
  if(o.pos&&Lses)v*=1/(1+Math.max(0,Lses.kamera.position.distanceTo(o.pos)-2.5)*.4);
  if(v<.03||(sonSes[ad]&&s-sonSes[ad]<.022))return;sonSes[ad]=s;
  SES[ad](Math.min(v,1.3),o.p||1);
};
/* surekli ses (stres carki ugultusu) */
M.ugultu=function(){
  var o=null,g=null,f=null;
  return function(hz,v){
    if(!A||A.state!=='running')return;if(Lses&&Lses.sessizMini)v=0;
    if(v<.002){if(o){g.gain.setTargetAtTime(0,A.currentTime,.05);o.stop(A.currentTime+.3);o=null;}return;}
    if(!o){o=A.createOscillator();o.type='triangle';f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=700;g=A.createGain();g.gain.value=0;o.connect(f);f.connect(g);g.connect(ana);o.start();}
    o.frequency.setTargetAtTime(hz,A.currentTime,.05);g.gain.setTargetAtTime(v,A.currentTime,.05);
  };
};
/* neseli dongu (muzikli sandalye). 8 olcu, kendi bestemiz. */
M.calgi=function(){
  var sev=.62,ac=false,sira=0,sonraki=0,bus=null,zam=null,B=60/126/2; // sekizlik
  var AK=[[48,64,67,72],[45,60,64,69],[41,60,65,69],[43,62,65,71],[48,64,67,72],[52,64,67,71],[41,60,65,69],[43,62,67,71]];
  var EZ=[76,0,79,76,84,0,79,0, 81,0,79,76,72,0,74,76, 77,0,81,77,84,0,81,0, 79,0,77,74,71,0,74,0,
          76,79,84,79,88,0,84,0, 83,0,79,83,88,0,83,0, 81,84,81,77,74,0,77,81, 79,0,83,0,86,83,79,0];
  var hz=function(m){return 440*Math.pow(2,(m-69)/12);};
  function n(f,t,v,s,tip){var o=A.createOscillator(),g=A.createGain();o.type=tip;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+s);o.connect(g);g.connect(bus);o.start(t);o.stop(t+s+.02);}
  function h(t,f,v,s){var o=A.createBufferSource(),k=A.createBiquadFilter(),g=A.createGain();o.buffer=gurultu;k.type='bandpass';k.frequency.value=f;k.Q.value=1;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+s);o.connect(k);k.connect(g);g.connect(bus);o.start(t,Math.random()*.5,s+.02);}
  function adim(i,t){
    var o=(i>>3)%8,e=i%8,a=AK[o];if(e%2)t+=B*.14;
    if(e===0)n(hz(a[0]),t,.34,.3,'triangle');if(e===4)n(hz(a[0]-5),t,.3,.26,'triangle');
    if(e===2||e===6)for(var k=1;k<4;k++)n(hz(a[k]),t+k*.008,.075,.17,'triangle');
    if(e===3||e===7)n(hz(a[3]),t,.04,.09,'triangle');
    var m=EZ[i%64];if(m){n(hz(m),t,.15,.34,'sine');n(hz(m)*2,t,.05,.2,'sine');n(hz(m)*4,t,.018,.08,'sine');}
    if(e===0||e===4)n(105,t,.4,.1,'sine');if(e===2||e===6)h(t,1700,.2,.08);h(t,7600,e%2?.035:.06,.035);
  }
  function kur(){
    if(!ac||!A||A.state!=='running')return;
    if(!bus){bus=A.createGain();bus.gain.value=.62;bus.connect(ana);bus.connect(yanki);}
    bus.gain.value=(Lses&&Lses.sessizMini)?0:sev;
    if(sonraki<A.currentTime)sonraki=A.currentTime+.05;while(sonraki<A.currentTime+.28){adim(sira++,sonraki);sonraki+=B;}
  }
  return {
    cal:function(v){sev=v||.62;if(ac)return;ac=true;sonraki=0;kur();zam=setInterval(kur,90);},
    dur:function(){if(!ac)return;ac=false;clearInterval(zam);if(bus){var b=bus;b.gain.setTargetAtTime(0,A.currentTime,.012);setTimeout(function(){b.disconnect();},400);}bus=null;sira=(sira>>3)<<3;},
    calisiyor:function(){return ac;}
  };
};

/* ---------- parcacik: tek cizim cagrisi, bosken gorunmez ---------- */
var P=null,PN=220;
function parcaKur(L){
  var g=new T.BufferGeometry(),i;P={p:new Float32Array(PN*3),c:new Float32Array(PN*4),b:new Float32Array(PN),v:new Float32Array(PN*3),o:new Float32Array(PN),om:new Float32Array(PN),g:new Float32Array(PN),b0:new Float32Array(PN),i:0,can:0};
  for(i=0;i<PN;i++)P.p[i*3+1]=-50;
  g.setAttribute('position',new T.BufferAttribute(P.p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('renk',new T.BufferAttribute(P.c,4).setUsage(T.DynamicDrawUsage));g.setAttribute('boy',new T.BufferAttribute(P.b,1).setUsage(T.DynamicDrawUsage));
  P.mt=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:600}},
    vertexShader:'attribute vec4 renk;attribute float boy;varying vec4 c;uniform float o;void main(){c=renk;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(90.,boy*o/max(.05,-m.z));gl_Position=projectionMatrix*m;}',
    fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.4,d);if(a*c.a<.01)discard;gl_FragColor=vec4(c.rgb,a*c.a);\n#include <encodings_fragment>\n}'});
  P.m=new T.Points(g,P.mt);P.m.frustumCulled=false;P.m.visible=false;P.m.renderOrder=5;L.sahne.add(P.m);
}
/* o: {p,n,renk:[],hiz,yukari,yer (yercekimi),omur,boy,dag,yon:Vector3} */
M.parca=function(L,o){
  if(!P)parcaKur(L);var n=o.n||10,i,k,r=o.renk||['#fff'];if(L.kalite==='dusuk')n=Math.ceil(n*.5);
  for(k=0;k<n;k++){
    i=P.i;P.i=(P.i+1)%PN;var a=Math.random()*2*PI,z=Math.random()*2-1,q=Math.sqrt(1-z*z),h=(o.hiz||1)*(.4+Math.random()*.8),c=M.renk(r[Math.random()*r.length|0]).multiplyScalar(1.15);
    P.p[i*3]=o.p.x+(Math.random()-.5)*(o.dag||0);P.p[i*3+1]=o.p.y+(Math.random()-.5)*(o.dag||0);P.p[i*3+2]=o.p.z+(Math.random()-.5)*(o.dag||0);
    P.v[i*3]=q*Math.cos(a)*h+(o.yon?o.yon.x:0);P.v[i*3+1]=z*h+(o.yukari||0)+(o.yon?o.yon.y:0);P.v[i*3+2]=q*Math.sin(a)*h+(o.yon?o.yon.z:0);
    P.c[i*4]=c.r;P.c[i*4+1]=c.g;P.c[i*4+2]=c.b;P.c[i*4+3]=1;P.b0[i]=(o.boy||.03)*(.6+Math.random()*.8);P.b[i]=P.b0[i];P.om[i]=P.o[i]=(o.omur||.7)*(.6+Math.random()*.7);P.g[i]=o.yer==null?4:o.yer;
  }
  P.can=Math.max(P.can,(o.omur||.7)*1.4);P.m.visible=true;
};
M.konfeti=function(L,p,n){M.parca(L,{p:p,n:n||70,renk:M.RENK,hiz:2.2,yukari:2.4,yer:3.2,omur:1.9,boy:.05,dag:.3});};
var sonT=-1;
function parcaKare(L,dt){
  if(!P||!P.m.visible)return;P.can-=dt;var i,s=Math.exp(-1.5*dt);
  for(i=0;i<PN;i++)if(P.o[i]>0){
    P.o[i]-=dt;P.v[i*3+1]-=P.g[i]*dt;P.v[i*3]*=s;P.v[i*3+1]*=s;P.v[i*3+2]*=s;P.p[i*3]+=P.v[i*3]*dt;P.p[i*3+1]+=P.v[i*3+1]*dt;P.p[i*3+2]+=P.v[i*3+2]*dt;
    var k=Math.max(0,P.o[i]/P.om[i]);P.c[i*4+3]=Math.min(1,k*2.2);P.b[i]=P.b0[i]*(.35+.65*k);if(P.o[i]<=0){P.p[i*3+1]=-50;P.b[i]=0;}
  }
  var a=P.m.geometry.attributes;a.position.needsUpdate=a.renk.needsUpdate=a.boy.needsUpdate=true;
  P.mt.uniforms.o.value=(L.cizer.domElement.height||800)/(2*Math.tan(L.kamera.fov*PI/360));
  if(P.can<=0)P.m.visible=false;
}
/* her eklentinin karesinde cagrilir, kare basina bir kez calisir */
M.kare=function(L,dt,t){Lses=L;if(t===sonT)return;sonT=t;parcaKare(L,dt);};

/* ---------- kamera ---------- */
M.kam=function(L){
  var k={p:new T.Vector3(),b:new T.Vector3(),hp:new T.Vector3(),hb:new T.Vector3(),fov:50,hf:50,hiz:6,acik:false,sars:0,f0:0,z:0};
  k.ac=function(){if(k.acik)return;k.acik=true;k.f0=L.kamera.fov;k.fov=L.kamera.fov;k.p.copy(L.kamera.position);L.kamera.getWorldDirection(_v);k.b.copy(k.p).addScaledVector(_v,3);k.hp.copy(k.p);k.hb.copy(k.b);};
  k.git=function(p,b,f,h){k.hp.copy(p);k.hb.copy(b);k.hf=f||k.hf;k.hiz=h||6;};
  k.sar=function(v){k.sars=Math.min(.05,Math.max(k.sars,v));};
  k.kare=function(dt){
    if(!k.acik)return;k.z+=dt;var s=1-Math.exp(-k.hiz*dt);k.p.lerp(k.hp,s);k.b.lerp(k.hb,s);k.fov+=(k.hf-k.fov)*s;
    var c=L.kamera;c.position.copy(k.p);if(k.sars>.0003){c.position.x+=Math.sin(k.z*71)*k.sars;c.position.y+=Math.sin(k.z*83+1)*k.sars;c.position.z+=Math.sin(k.z*67+2)*k.sars;k.sars*=Math.exp(-8*dt);}
    c.up.set(0,1,0);c.lookAt(k.b);if(Math.abs(c.fov-k.fov)>.01){c.fov=k.fov;c.updateProjectionMatrix();}c.updateMatrixWorld();
  };
  k.kapat=function(){if(!k.acik)return;k.acik=false;L.kamera.fov=k.f0;L.kamera.updateProjectionMatrix();};
  return k;
};
/* w x h alan ekrana sigsin diye gereken uzaklik */
M.sigdir=function(L,w,h,fov){var t=Math.tan(fov*PI/360);return Math.max(h/2/t,w/2/(t*L.kamera.aspect));};

/* ---------- oyuncularin hayvanlari ---------- */
var DONGU={bekle:1,yuru:1,kos:1,otur:1,dans:1,alkis:1,uzan:1,saksafon:1};
/* donguler L.oyna ile durus olarak kalir, tek seferlikler dogrudan calinir */
M.oyna=function(L,id,klip,tek){var o=L.oyuncular&&L.oyuncular.get(id);if(!o)return;try{if(!tek&&DONGU[klip]&&typeof L.oyna==='function'){if(klip!=='bekle'||!o.tek)o.tek&&o.tek.fadeOut&&o.tek.fadeOut(.12),o.tek=null;L.oyna(id,klip);}else if(o.oyna){if(!DONGU[klip]&&o.poz==='otur')o.poz=null;o.oyna(klip,{tek:!!tek});}}catch(e){}};
/* sur: konumu surekli eklenti veriyor (lobi dokunmaz). hx,hz: yuru/kos klibi icin hiz */
M.koy=function(L,id,x,z,yon,sur,hx,hz){
  var o=L.oyuncular&&L.oyuncular.get(id);if(!o)return;if(o.oturdu!=null&&L.oturt)L.oturt(id,null);
  var y=typeof L.zemin==='function'?Math.min(.12,L.zemin(x,z,.3)):0;if(sur){o.tut=true;o.eklentiSurer='mini';if(o.hiz)o.hiz.set(hx||0,0,hz||0);}
  o.pos.set(x,y,z);o.yon=yon;if(o.kok){o.kok.position.set(x,y,z);o.kok.rotation.y=yon;}
};
M.sal=function(L,id){var o=L.oyuncular&&L.oyuncular.get(id);if(o){o.eklentiSurer=null;o.tut=false;}};
M.ben=function(L){var o=L.oyuncular&&L.oyuncular.get(L.benId);var b={id:L.benId,ad:(o&&o.ad)||'Sen',hayvan:(o&&o.hayvan)||'ayi'};if(L.host&&L.host())b.h=1;return b;};
M.rekor=function(ad,yeni,kucukIyi){var k='bv-mini-'+ad,e=null;try{e=localStorage.getItem(k);e=e==null?null:+e;}catch(x){}if(yeni!=null&&(e==null||(kucukIyi?yeni<e:yeni>e))){try{localStorage.setItem(k,yeni);}catch(x){}return {rekor:yeni,kirildi:e!=null,ilk:e==null};}return {rekor:e,kirildi:false};};

/* ---------- oturum: kim oynuyor. Sahibi (ilk gelen) karar verir, digerleri durumu alir. ----------
   o:{enCok, yeni(S), hareket(S,id,m), degisti(S,once), katildi(S,id), ayrildi(S,id,i)} */
M.oturum=function(L,o){
  var U={S:null,istek:false},bek=0,kirli=false,son=0,hos=0;
  var bul=function(id){return U.S?U.S.k.findIndex(function(p){return p.id===id;}):-1;};
  U.bul=bul;U.sahip=function(){return !!U.S&&U.S.sahip===L.benId;};U.icinde=function(){return bul(L.benId)>=0;};
  U.insan=function(){return U.S?U.S.k.filter(function(p){return !p.bot;}).length:0;};
  function haber(once){o.degisti(U.S,once);}
  U.yay=function(){if(!U.S)return;U.S.v++;kirli=true;haber(U.S);};
  function gonder(){kirli=false;son=0;L.yolla({k:'s',s:U.S});}
  U.katil=function(){
    U.istek=true;var b=M.ben(L);
    if(!U.S){U.S={v:1,sahip:L.benId,durum:'bekle',k:[b]};if(o.yeni)o.yeni(U.S);haber(null);gonder();}
    else if(bul(L.benId)<0){if(U.sahip())ekle(b);else{L.yolla({k:'kat',b:b});bek=1.6;}}
  };
  /* kopanın satırı durur: yerine bot oynar, aynı adla dönünce puanıyla geri alır */
  function geriAl(b){
    var q=U.S.k.filter(function(p){return p.bot&&p.giden&&p.giden===b.ad;})[0];if(!q)return false;
    var eski=q.id;q.id=b.id;q.bot=0;delete q.giden;q.hayvan=b.hayvan;q.h=b.h;
    Object.keys(U.S).forEach(function(k){if(U.S[k]===eski)U.S[k]=b.id;});U.yay();return true;
  }
  function ekle(b){
    if(!U.S||!b||bul(b.id)>=0||geriAl(b))return;if(U.S.durum==='oyun'||U.insan()>=o.enCok){kirli=true;return;}
    U.S.k=U.S.k.filter(function(p){return !p.bot;});U.S.k.push({id:b.id,ad:String(b.ad||'?').slice(0,18),hayvan:b.hayvan,h:b.h});if(o.katildi)o.katildi(U.S,b.id);U.yay();
  }
  function cikar(id){
    var S=U.S,i=bul(id);if(!S||i<0&&S.sahip!==id)return;
    if(S.sahip===id){var y=S.k.filter(function(p){return !p.bot&&p.id!==id;})[0];if(!y){U.S=null;haber(S);return;}S.sahip=y.id;}
    if(i>=0){if(o.ayrildi&&S.sahip===L.benId)o.ayrildi(S,id,i);i=bul(id);if(i>=0)S.k.splice(i,1);}
    if(S.sahip===L.benId)U.yay();else haber(S);
  }
  U.ayril=function(){
    U.istek=false;if(!U.S||(!U.icinde()&&!U.sahip()))return;
    L.yolla({k:'ayr'});cikar(L.benId);
  };
  /* 'basla' once herkeste 3-2-1 gosterir, oyun sayac bitince baslar */
  function uygulaHareket(kim,m){if(m.a!=='basla'){o.hareket(U.S,kim,m);return;}if(say321.acik)return;L.yolla({k:'321'});say321(function(){if(U.S&&U.sahip())o.hareket(U.S,kim,m);});}
  U.har=function(m){if(U.sahip())uygulaHareket(L.benId,m);else if(U.S)L.yolla({k:'h',m:m});};
  U.mesaj=function(kim,m){
    if(m.k==='s'){
      if(!m.s||!m.s.k)return true;
      if(U.S&&U.S.sahip!==m.s.sahip&&kim!==U.S.sahip){ // iki kisi ayni anda acti: kucuk kimlik kazanir
        if(U.sahip()){if(String(L.benId)<String(m.s.sahip)){kirli=true;return true;}}
        else if(L.oyuncular.has(U.S.sahip)&&String(U.S.sahip)<String(m.s.sahip))return true;
      }
      var e=U.S;U.S=m.s;haber(e);if(U.istek&&bul(L.benId)<0)bek=.3;return true;
    }
    if(m.k==='kat'){if(U.sahip())ekle(m.b);return true;}
    if(m.k==='ayr'){cikar(kim);return true;}
    if(m.k==='321'){if(!U.sahip())say321();return true;}
    if(m.k==='h'){if(U.sahip()&&m.m)uygulaHareket(kim,m.m);return true;}
    return false;
  };
  U.uye=function(){
    if(!U.S||!L.oyuncular)return;hos=.5;
    U.S.k.filter(function(p){return !p.bot&&p.id!==L.benId&&!L.oyuncular.has(p.id);}).forEach(function(p){
      if(o.botaDevret&&U.sahip()&&U.S.durum==='oyun'&&U.insan()>1){p.bot=1;p.giden=p.ad;U.yay();}else cikar(p.id);
    });
    if(U.S&&U.S.sahip!==L.benId&&!L.oyuncular.has(U.S.sahip))cikar(U.S.sahip);
  };
  var ben0=L.benId;
  U.kare=function(dt){
    if(ben0!==L.benId){var e0=ben0;ben0=L.benId;if(U.S){if(U.S.sahip===e0)U.S.sahip=ben0;U.S.k.forEach(function(p){if(p.id===e0)p.id=ben0;});}}   // odaya baglaninca kimlik degisir
    son+=dt;if(U.S&&U.sahip()){if(hos>0&&(hos-=dt)<=0)kirli=true;if(kirli&&son>.1)gonder();}
    if(U.istek&&bek>0&&(bek-=dt)<=0&&bul(L.benId)<0){if(!U.S)U.katil();else{L.yolla({k:'kat',b:M.ben(L)});bek=1.6;}}
  };
  return U;
};

/* ---------- arayuz ---------- */
var stil='\
.bm{position:fixed;inset:0;pointer-events:none;z-index:40;font-family:var(--m-f,Nunito,system-ui,sans-serif);color:var(--m-ink,#0f3048);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overflow:hidden}\
.bm *{box-sizing:border-box}.bm-alan{position:absolute;inset:0;pointer-events:auto;touch-action:none}\
.bm-yuv{pointer-events:auto;position:absolute;top:calc(12px + env(safe-area-inset-top));width:48px;height:48px;border-radius:50%;border:0;background:var(--m-field,#f4fbff);color:var(--m-ink,#0f3048);box-shadow:0 4px 0 var(--m-edge,#68aed0),0 8px 18px var(--m-shade,rgba(0,0,0,.2));font:800 22px/1 var(--m-fb,sans-serif);cursor:pointer;display:grid;place-items:center;transition:transform .1s;padding:0}\
.bm-yuv:active,.bm-btn:active{transform:translateY(3px)}.bm-cik{left:12px}.bm-bil{right:12px}.bm-yuv svg{width:22px;height:22px}\
.bm-yuv:focus-visible,.bm-btn:focus-visible,.bm-mod:focus-visible{outline:3px solid var(--m-pri,#134c6e);outline-offset:3px}\
.bm-skor{position:absolute;top:calc(12px + env(safe-area-inset-top));left:68px;right:68px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center}\
.bm-kisi{display:flex;align-items:center;gap:7px;padding:4px 12px 4px 6px;border-radius:24px;background:var(--m-field,#f4fbff);box-shadow:0 3px 10px var(--m-shade,rgba(0,0,0,.2));min-height:42px;border:3px solid transparent;transition:border-color .2s,transform .2s}\
.bm-kisi.on{border-color:var(--m-tab,#ffd766);transform:scale(1.05)}.bm-kisi.sol{opacity:.5}.bm-kisi i{font-style:normal;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:17px}\
.bm-kisi b{font:700 13px/1.2 var(--m-f,sans-serif);max-width:84px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bm-kisi s{text-decoration:none;font:800 23px/1 var(--m-fb,sans-serif);font-variant-numeric:tabular-nums;padding-top:3px}\
.bm-cok .bm-kisi{min-height:32px;padding:1px 9px 1px 3px;gap:4px}.bm-cok .bm-kisi i{width:22px;height:22px;font-size:13px}.bm-cok .bm-kisi b{font-size:11px;max-width:52px}.bm-cok .bm-kisi s{font-size:17px}\
.bm-saat{position:absolute;left:0;right:0;top:calc(66px + env(safe-area-inset-top));text-align:center;font:800 46px/1 var(--m-fb,sans-serif);color:#fff;text-shadow:0 3px 0 rgba(12,44,66,.7),0 0 4px rgba(12,44,66,.8);font-variant-numeric:tabular-nums}.bm-saat.az{color:#ffd766;animation:bmAz .5s ease-in-out infinite alternate}@keyframes bmAz{to{transform:scale(1.13)}}\
.bm-orta{position:absolute;left:0;right:0;top:17%;display:grid;place-items:center;text-align:center}\
.bm-buyuk{font:800 clamp(42px,13vw,84px)/1 var(--m-fb,sans-serif);color:#fff;text-shadow:0 3px 0 rgba(12,44,66,.75),0 0 3px rgba(12,44,66,.9),0 8px 26px rgba(0,0,0,.45);animation:bmPop .42s cubic-bezier(.2,1.7,.4,1) both;padding:0 14px}\
.bm-buyuk small{display:block;font:800 clamp(17px,4.6vw,26px)/1.25 var(--m-f,sans-serif);margin-top:6px}.bm-buyuk.git{animation:bmGit .3s ease-in both}\
@keyframes bmPop{from{transform:scale(.35);opacity:0}}@keyframes bmGit{to{transform:translateY(-26px) scale(.9);opacity:0}}\
.bm-alt{position:absolute;left:0;right:0;bottom:calc(20px + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:10px;padding:0 14px}\
.bm-ipucu{background:rgba(12,34,50,.8);color:#fff;border-radius:22px;padding:9px 18px;font-weight:800;font-size:16px;text-align:center;max-width:440px}.bm-ipucu:empty{display:none}\
.bm-btn{pointer-events:auto;border:0;border-radius:22px;min-height:58px;padding:8px 26px 6px;background:var(--m-tab,#ffd766);color:var(--m-tink,#3a2c00);box-shadow:0 5px 0 var(--m-tedge,#dfae35);font:800 23px/1.1 var(--m-fb,sans-serif);cursor:pointer;transition:transform .1s;touch-action:manipulation}\
.bm-btn.iki{background:var(--m-box,#93cae6);color:var(--m-ink,#0f3048);box-shadow:0 5px 0 var(--m-edge,#68aed0);font-size:19px}.bm-btn[disabled]{opacity:.5;pointer-events:none}\
.bm-kart{pointer-events:auto;position:absolute;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(430px,calc(100% - 24px));max-height:70%;overflow:auto;background:var(--m-card,#d8eef8);border-radius:28px;padding:18px 18px 22px;box-shadow:0 18px 44px var(--m-shade,rgba(0,0,0,.3));animation:bmKart .35s cubic-bezier(.2,1.3,.4,1) both}\
@keyframes bmKart{from{transform:translate(-50%,40px);opacity:0}}\
.bm-kart h2{font:800 28px/1.1 var(--m-fb,sans-serif);margin:0 0 4px;text-align:center}.bm-kart p{margin:0 0 12px;text-align:center;font-weight:700;font-size:16px;color:var(--m-soft,#2b526a)}\
.bm-modlar{display:flex;gap:10px;margin-bottom:12px}.bm-mod{flex:1;border:3px solid transparent;border-radius:20px;background:var(--m-field,#f4fbff);color:inherit;padding:10px 8px;cursor:pointer;font:800 19px/1.1 var(--m-fb,sans-serif)}\
.bm-mod small{display:block;font:700 13px/1.25 var(--m-f,sans-serif);color:var(--m-soft,#2b526a);margin-top:3px}.bm-mod.on{border-color:var(--m-tedge,#dfae35);background:var(--m-tab,#ffd766);color:var(--m-tink,#3a2c00)}.bm-mod.on small{color:inherit}\
.bm-liste{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;margin-bottom:14px}.bm-liste span{background:var(--m-field,#f4fbff);border-radius:18px;padding:6px 13px 6px 8px;font-weight:800;font-size:15px}\
.bm-sira{display:grid;gap:6px;margin-bottom:14px}.bm-sira div{display:flex;align-items:center;gap:10px;background:var(--m-field,#f4fbff);border-radius:16px;padding:7px 14px;font-weight:800;font-size:17px}.bm-sira div:first-child{background:var(--m-tab,#ffd766);color:var(--m-tink,#3a2c00)}\
.bm-sira em{font:800 20px/1 var(--m-fb,sans-serif);font-style:normal;width:22px}.bm-sira u{text-decoration:none;margin-left:auto;font:800 21px/1 var(--m-fb,sans-serif)}\
.bm-tus{display:flex;gap:10px}.bm-tus .bm-btn{flex:1}.bm-tus .bm-btn.iki{flex:0 0 34%}\
.bm-uc{position:absolute;left:0;top:0;font:800 34px/1 var(--m-fb,sans-serif);color:#fff;text-shadow:0 2px 0 rgba(12,44,66,.8),0 0 4px rgba(12,44,66,.9);white-space:nowrap;animation:bmUc 1.1s ease-out both}\
@keyframes bmUc{0%{opacity:0;margin-top:14px;scale:.5}18%{opacity:1;scale:1.12;margin-top:0}30%{scale:1}75%{opacity:1}100%{opacity:0;margin-top:-64px}}\
/* uygulamanin (uyg.css) renkleri */\
.bm-uyg{--m-ink:#fff3da;--m-soft:#bfdcd6;--m-box:#35797b;--m-edge:#1b4a50;--m-tab:#ffcf4a;--m-tedge:#c98a10;--m-tink:#432c00;--m-field:rgba(255,255,255,.1);--m-card:#1b444b;--m-shade:rgba(0,0,0,.4);--m-pri:#ffcf4a}\
.bm-uyg .bm-kart{background:linear-gradient(#1d4a50,#15363c);box-shadow:inset 0 0 0 2px rgba(255,255,255,.08),0 30px 70px rgba(0,0,0,.45)}.bm-uyg .bm-kart h2{color:#ffcf4a;font-size:32px}.bm-uyg .bm-btn{background:linear-gradient(#ffd964,#ffb92e)}.bm-uyg .bm-btn.iki{background:linear-gradient(#3f8586,#2f6a6d);color:#fff3da}\
.bm-uyg .bm-kisi,.bm-uyg .bm-yuv{background:#fff3da;color:#1c3338}.bm-uyg .bm-yuv{box-shadow:0 4px 0 #c9b48c,0 8px 18px rgba(0,0,0,.35)}.bm-uyg>.bm-alt .bm-mod{background:#fff3da;color:#1c3338}.bm-uyg .bm-mod.on{background:#ffcf4a;color:#432c00}.bm-uyg .bm-ipucu{background:rgba(14,36,42,.88);color:#fff3da}\
.bm-bitti .bm-skor{visibility:hidden}\
.bm-btn:hover,.bm-yuv:hover{transform:translateY(-2px)}\
@media (max-height:480px){.bm-buyuk{font-size:44px}.bm-kart{max-height:86%}.bm-orta{top:22%}}\
@media (prefers-reduced-motion:reduce){.bm-kart,.bm-buyuk{animation-duration:.01s}}';
var kac=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
M.kac=kac;
var stilVar=false;
M.arayuz=function(L,cikis,bilgi){
  if(!stilVar){stilVar=true;var s=document.createElement('style');s.textContent=stil;document.head.appendChild(s);}
  var k=document.createElement('div');k.className='bm'+(document.getElementById('hud')?' bm-uyg':'');
  k.innerHTML='<div class="bm-alan"></div><div class="bm-skor"></div><div class="bm-saat"></div><div class="bm-orta"></div><div class="bm-alt"><div class="bm-ipucu"></div></div>'+
    '<button class="bm-yuv bm-cik" aria-label="Çık"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'+(bilgi?'<button class="bm-yuv bm-bil" aria-label="Nasıl oynanır">?</button>':'');
  L.katman.appendChild(k);
  var q=function(s){return k.querySelector(s);},U={kok:k,alan:q('.bm-alan'),alt:q('.bm-alt')},skorK='',zam=0,kart=null;
  if(L.cikDugmesi)q('.bm-cik').style.display='none';
  q('.bm-cik').onclick=function(){M.ses('dugme',{p:.8});cikis();};if(bilgi)q('.bm-bil').onclick=function(){M.ses('dugme');bilgi();};
  U.skor=function(l){
    var a=JSON.stringify(l);if(a===skorK)return;skorK=a;q('.bm-skor').classList.toggle('bm-cok',l.length>3);
    q('.bm-skor').innerHTML=l.map(function(p){return '<div class="bm-kisi'+(p.on?' on':'')+(p.sol?' sol':'')+'"><i style="background:'+p.renk+'">'+(M.HAYVAN[p.hayvan]||'🙂')+'</i><b>'+kac(p.ad)+'</b>'+(p.puan==null?'':'<s>'+kac(p.puan)+'</s>')+'</div>';}).join('');
  };
  U.buyuk=function(y,alt,sure){
    clearTimeout(zam);var o=q('.bm-orta');o.innerHTML='';if(!y)return;var d=document.createElement('div');d.className='bm-buyuk';d.innerHTML=kac(y)+(alt?'<small>'+kac(alt)+'</small>':'');o.appendChild(d);
    if(sure!==0)zam=setTimeout(function(){d.classList.add('git');zam=setTimeout(function(){d.remove();},300);},(sure||1.1)*1000);
  };
  U.ipucu=function(y){var e=q('.bm-ipucu');if(e.textContent!==(y||''))e.textContent=y||'';};
  U.saat=function(y,az){var e=q('.bm-saat');y=y==null?'':String(y);if(e.textContent!==y)e.textContent=y;e.classList.toggle('az',!!az);};
  var _p=new T.Vector3();
  U.uc=function(pos,y,renk){_p.copy(pos).project(L.kamera);if(_p.z>1)return;var d=document.createElement('div');d.className='bm-uc';d.textContent=y;if(renk)d.style.color=renk;d.style.transform='translate('+Math.round((_p.x*.5+.5)*k.clientWidth)+'px,'+Math.round((-_p.y*.5+.5)*k.clientHeight)+'px) translate(-50%,-130%)';k.appendChild(d);setTimeout(function(){d.remove();},1150);};
  U.kart=function(h,bag){U.kartKapat();kart=document.createElement('div');kart.className='bm-kart';kart.innerHTML=h;k.appendChild(kart);if(bag)bag(kart);return kart;};
  U.kartKapat=function(){k.classList.remove('bm-bitti');if(kart){kart.remove();kart=null;}U.kk='';};
  U.dugme=function(y,f,c){var b=document.createElement('button');b.className='bm-btn '+(c||'');b.textContent=y;b.onclick=function(e){f(e);};U.alt.appendChild(b);return b;};
  /* baslamadan onceki kart. o:{baslik,yazi,modlar:[{id,ad,yazi}],mod,sahip,kisiler,basla,basAd,sec} */
  U.bekle=function(o){
    var a=JSON.stringify([o.baslik,o.yazi,o.mod,o.sahip,o.kisiler,o.basAd]);if(U.kk===a)return;
    U.kart('<h2>'+kac(o.baslik)+'</h2><p>'+kac(o.yazi)+'</p>'+(o.modlar?'<div class="bm-modlar">'+o.modlar.map(function(m){return '<button class="bm-mod'+(m.id===o.mod?' on':'')+'" data-m="'+m.id+'"'+(o.sahip?'':' disabled')+'>'+kac(m.ad)+'<small>'+kac(m.yazi)+'</small></button>';}).join('')+'</div>':'')+
      '<div class="bm-liste">'+o.kisiler.map(function(p){return '<span>'+(M.HAYVAN[p.hayvan]||'🙂')+' '+kac(p.ad)+'</span>';}).join('')+'</div>'+(o.sahip?'<div class="bm-tus"><button class="bm-btn" data-b>'+kac(o.basAd||'Başla')+'</button></div>':'<p style="margin:0">'+kac(o.bekYazi||'Oyunu açan kişi başlatınca başlar')+'</p>'),
      function(c){c.querySelectorAll('.bm-mod').forEach(function(b){b.onclick=function(){M.ses('dugme');o.sec(b.dataset.m);};});var b=c.querySelector('[data-b]');if(b)b.onclick=function(){M.ses('dugme');o.basla();};kartHayvan(c,'bekle',o.kisiler);});
    U.kk=a;
  };
  /* karttaki kişilerin 3D hayvanları (yalnız uygulama salonunda) */
  function kartHayvan(c,yer,kisiler){var A=window.BVUygulama;if(!A||!A.vitrin||!kisiler||!kisiler.length)return;var v=A.vitrin('kart-'+yer,kisiler.map(function(p){return p.hayvan;}).filter(Boolean));if(v)c.prepend(v);}
  /* sonuc karti. o:{baslik,yazi,sira:[{ad,hayvan,puan}],sahip,tekrar} */
  U.sonuc=function(o){
    if(U.kk==='sonuc'+JSON.stringify([o.baslik,o.yazi,o.sira,o.sahip]))return;U.buyuk('');
    U.kart('<h2>'+kac(o.baslik)+'</h2>'+(o.yazi?'<p>'+kac(o.yazi)+'</p>':'')+'<div class="bm-sira">'+o.sira.slice(0,5).map(function(p,i){return '<div><em>'+(i+1)+'</em>'+(M.HAYVAN[p.hayvan]||'🙂')+' '+kac(M.kisa(p.ad,14))+'<u>'+kac(p.puan==null?'':p.puan)+'</u></div>';}).join('')+'</div><div class="bm-tus"><button class="bm-btn iki" data-c>Çık</button>'+(o.sahip?'<button class="bm-btn" data-t>Tekrar oyna</button>':'<button class="bm-btn" disabled>Tekrar bekleniyor</button>')+'</div>',
      function(c){c.querySelector('[data-c]').onclick=function(){M.ses('dugme',{p:.8});cikis();};var b=c.querySelector('[data-t]');if(b)b.onclick=function(){M.ses('dugme');o.tekrar();};kartHayvan(c,'sonuc',o.sira.slice(0,4));});
    k.classList.add('bm-bitti');U.kk='sonuc'+JSON.stringify([o.baslik,o.yazi,o.sira,o.sahip]);
  };
  U.kapat=function(){clearTimeout(zam);k.remove();};
  return U;
};
/* isaretci: f.bas(p) f.cek(p) f.birak(p) f.gez(p); p:{x,y (px), id, dok (dokunmatik mi), w,h} */
M.isaret=function(el,f){
  var p=function(e){return {x:e.clientX,y:e.clientY,id:e.pointerId,dok:e.pointerType!=='mouse',w:el.clientWidth,h:el.clientHeight};},ac={};
  el.addEventListener('contextmenu',function(e){e.preventDefault();});
  el.addEventListener('pointerdown',function(e){if(e.button>0)return;e.preventDefault();try{el.setPointerCapture(e.pointerId);}catch(x){}ac[e.pointerId]=1;if(f.bas)f.bas(p(e));});
  el.addEventListener('pointermove',function(e){if(ac[e.pointerId]){if(f.cek)f.cek(p(e));}else if(f.gez&&e.pointerType==='mouse')f.gez(p(e));});
  el.addEventListener('pointerup',function(e){if(!ac[e.pointerId])return;delete ac[e.pointerId];if(f.birak)f.birak(p(e));});
  el.addEventListener('pointercancel',function(e){if(!ac[e.pointerId])return;delete ac[e.pointerId];(f.iptal||f.birak||function(){})(p(e));});
};
/* klavye: basili tuslar; acikken tuslar lobiye gitmez (Esc haric) */
M.klavye=function(bas,birak){
  var k={},kd=function(e){if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.code==='Escape')return;if(/^(Arrow|Space|Key|Digit|Enter)/.test(e.code)&&!e.ctrlKey&&!e.metaKey){if((e.code==='Enter'||e.code==='Space')&&e.target&&e.target.tagName==='BUTTON'){e.stopPropagation();return;}e.preventDefault();e.stopPropagation();if(!k[e.code]){k[e.code]=1;if(bas)bas(e.code);}}},
      ku=function(e){if(k[e.code]){delete k[e.code];if(birak)birak(e.code);}},bl=function(){for(var c in k){delete k[c];if(birak)birak(c);}};
  window.addEventListener('keydown',kd,true);window.addEventListener('keyup',ku,true);window.addEventListener('blur',bl);
  /* oyun kolu: sol cubuk/yon tuslari = oklar, A = Bosluk, B = cik (sahne bakar) */
  var g={x:0,y:0,a:0,b:0};
  function kol(){
    var l=navigator.getGamepads?navigator.getGamepads():[],p=null,i;for(i=0;i<l.length;i++)if(l[i]&&l[i].connected){p=l[i];break;}
    if(!p){g.x=g.y=0;return g;}var d=function(n){return p.buttons[n]&&p.buttons[n].pressed?1:0;},o=function(v){return Math.abs(v||0)<.16?0:v;};
    g.x=sik(o(p.axes[0])+d(15)-d(14),-1,1);g.y=sik(-o(p.axes[1])+d(12)-d(13),-1,1);
    var a=d(0)||d(7),b=d(1);if(a!==g.a){g.a=a;if(a){var q=document.querySelector('.kural .bas')||document.querySelector('.bm-kart .bm-btn:not(.iki):not([disabled])');if(q)q.click();else if(!k.Space){k.Space=1;if(bas)bas('Space');}}else if(k.Space){delete k.Space;if(birak)birak('Space');}}
    g.bb=b&&!g.b;g.b=b;return g;
  }
  return {k:k,kol:kol,eks:function(a,b,c,d){var v=(k[b]||k[d]?1:0)-(k[a]||k[c]?1:0);return v||(a==='ArrowLeft'?g.x:a==='ArrowDown'?g.y:0);},kapat:function(){window.removeEventListener('keydown',kd,true);window.removeEventListener('keyup',ku,true);window.removeEventListener('blur',bl);}};
};
/* bir oyuna giris/cikis kalibi. o:{ad,kural,tusBas,tusBirak,gir,hazir,cik} */
M.sahne=function(L,o){
  var X={acik:false,ui:null,kam:M.kam(L),tus:null,kuralda:false},birak=null,esc=null,gorulen=false;
  var kacinci=0;
  function kural(){   // '?' ile yeniden acilinca farkli kimlik: lobi ayni karti ikinci kez gostermiyor
    if(!L.kurallar||X.kuralda)return Promise.resolve();X.kuralda=true;var kim=o.ad+(kacinci++?'-'+kacinci:'');
    var bit=function(){X.kuralda=false;};return Promise.resolve().then(function(){return L.kurallar(kim,o.kural);}).then(bit,bit);
  }
  X.ac=function(){
    if(X.acik)return;birak=L.modAl({ad:o.ad,kamera:true,joystick:false,cik:function(){X.cik();}});if(!birak)return;X.acik=true;var e=document.activeElement;if(e&&e.blur)e.blur();
    X.kam.ac();X.ui=M.arayuz(L,X.cik,kural);X.tus=M.klavye(function(c){if(!X.kuralda&&o.tusBas)o.tusBas(c);},o.tusBirak);
    esc=function(e){if(e.code==='Escape'&&!X.kuralda)X.cik();};window.addEventListener('keydown',esc);
    var kk=X.kam.kare;if(!X.sar){X.sar=true;X.kam.kare=function(dt){kk(dt);var c=L.kamera.position;   // kameranin dibindeki hayvan goruntuyu kapatmasin
      L.oyuncular.forEach(function(p){if(p.kok&&p.pos){var dx=p.pos.x-c.x,dy=p.pos.y+1.1-c.y,dz=p.pos.z-c.z;if(dx*dx+dy*dy+dz*dz<1.9)p.kok.visible=false;}});
      if(X.tus&&X.tus.kol().bb&&!X.kuralda)setTimeout(X.cik,0);};}
    var g=function(){if(X.acik&&o.hazir)o.hazir();};
    o.gir();if(!gorulen){gorulen=true;kural().then(g);}else g();
  };
  X.cik=function(){
    if(!X.acik)return;X.acik=false;window.removeEventListener('keydown',esc);X.tus.kapat();o.cik();X.ui.kapat();X.ui=null;X.kam.kapat();
    M.sal(L,L.benId);if(!o.hayvanKal)M.oyna(L,L.benId,'bekle');var b=birak;birak=null;if(typeof b==='function')b();
  };
  (M.oyunlar=M.oyunlar||{})[o.ad]=X;return X;
};
/* secme hakki: muzikli sandalye ve para yarisi kazanani oyunu secer. Her istemcide bir kez olay cikar. */
M.secim=function(L,kisi,kaynak){
  var d={tur:'secimHakki',id:kisi.id,ad:kisi.ad,kaynak:kaynak};
  if(typeof L.olay==='function')try{L.olay('secimHakki',d);}catch(e){}
  try{window.dispatchEvent(new CustomEvent('bv-secim-hakki',{detail:d}));}catch(e){}
};
/* sabit adimli fizik */
M.sabit=function(h,ust){var b=0;return function(dt,f){b=Math.min(b+dt,h*(ust||40));while(b>=h){f(h);b-=h;}return b/h;};};

/* kural karti cizim yardimcilari: 0..100 birimlik kare icinde */
M.kartCiz=function(f){return function(c,w,h,t){c.save();var s=Math.min(w,h)/100;c.translate((w-100*s)/2,(h-100*s)/2);c.scale(s,s);c.lineCap=c.lineJoin='round';f(c,t||0);c.restore();};};
M.el=function(c,x,y,bas){c.save();c.translate(x,y);if(bas){c.scale(.92,.92);c.strokeStyle='rgba(255,156,107,.9)';c.lineWidth=2;c.beginPath();c.arc(0,0,9,0,7);c.stroke();}c.fillStyle='#fff';c.strokeStyle='#134c6e';c.lineWidth=2.2;
  c.beginPath();c.moveTo(-3.6,1);c.arc(0,0,3.6,PI,0);c.lineTo(3.6,12);c.quadraticCurveTo(13,12,13,18);c.quadraticCurveTo(13,29,4,30);c.quadraticCurveTo(-5,30,-9,20);c.quadraticCurveTo(-10,15,-3.6,18);c.closePath();c.fill();c.stroke();c.restore();};
M.ok=function(c,x,y,x2,y2,r){var a=Math.atan2(y2-y,x2-x);c.strokeStyle=c.fillStyle=r||'#ff7a59';c.lineWidth=3.4;c.beginPath();c.moveTo(x,y);c.lineTo(x2-Math.cos(a)*4,y2-Math.sin(a)*4);c.stroke();c.save();c.translate(x2,y2);c.rotate(a);c.beginPath();c.moveTo(2,0);c.lineTo(-7,-5);c.lineTo(-7,5);c.closePath();c.fill();c.restore();};
M.yaz=function(c,s,x,y,b,r){c.fillStyle=r||'#134c6e';c.font='800 '+b+'px "Baloo 2",Nunito,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y);};
M.dai=function(c,x,y,r,f,s,k){c.beginPath();c.arc(x,y,r,0,7);if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=k||2;c.stroke();}};

(window.__bvMini||[]).splice(0).forEach(function(f){f(M);});
})();
