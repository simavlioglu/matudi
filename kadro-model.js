/* Transfer Gecesi • Oyuncu_Deneme iskeleti. Sadece maç çizimi.
   Fizik, temas, kart etkileri ve tekrar bandı eski poz sürücüsünü kullanır. */
(() => {
  'use strict';
  const T = window.THREE, D = window.TGModelVeri;
  if (!T || !D || !window.DecompressionStream) return;
  const clamp = x => Math.max(0, Math.min(1, x));
  const rgb = c => new T.Color(c).convertSRGBToLinear();
  const image = async src => {
    const im = new Image();
    im.src = 'data:image/jpeg;base64,' + src;
    await im.decode();
    const t = new T.Texture(im);
    t.encoding = T.sRGBEncoding; t.anisotropy = 4; t.needsUpdate = true;
    return t;
  };
  const unpack = async () => {
    let raw;
    if(Uint8Array.fromBase64)raw=Uint8Array.fromBase64(D.blob);
    else{
      const str=atob(D.blob);raw=new Uint8Array(str.length);
      for(let i=0;i<str.length;i++)raw[i]=str.charCodeAt(i);
    }
    const stream = new Blob([raw]).stream();
    return new Response(stream.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
  };
  let buffer, skin, eyes, relief;
  const numberFont=new FontFace('TGForma114','url(data:font/woff2;base64,'+D.font+')',{weight:'900'});
  const fontReady=numberFont.load().then(font=>document.fonts.add(font)).catch(()=>null);
  delete D.font;
  Promise.all([unpack(), image(D.cilt), image(D.goz),image(D.kab),fontReady]).then(values => {
    [buffer, skin, eyes, relief] = values; relief.encoding=T.LinearEncoding;delete D.kab;
    delete D.blob; delete D.cilt; delete D.goz;
  }).catch(e => console.warn('Maçta standart figürler kullanılacak.', e));

  // Renk, saç ve boy kadrodaki profilin kendisinden gelir. Yüz indeksi, kesim ve omuz oranı.
  const looks = {
    'Lionel Messi':[2,'yana',.99], 'Cristiano Ronaldo':[3,'taranmis',1.05],
    'Kylian Mbappé':[4,'kazitma',1.03], 'Erling Haaland':[6,'topuz',1.06],
    'Victor Osimhen':[5,'kisa',1.01], 'Mauro Icardi':[3,'taranmis',1.04],
    'Lamine Yamal':[4,'kivircik',.93], 'Mohamed Salah':[1,'kivircik',1.01],
    'Virgil van Dijk':[5,'topuz',1.09], 'Kevin De Bruyne':[0,'yana',1.02],
    'Luka Modrić':[1,'uzun',.93], 'Arda Güler':[2,'kisa',.94],
    'Harry Kane':[6,'yana',1.06], 'Kenan Yıldız':[3,'taranmis',.98],
    'Neymar':[5,'kivircik',.96], 'İlkay Gündoğan':[1,'yana',1],
    'Rodri':[0,'kisa',1.04], 'Jude Bellingham':[4,'kazitma',1.02],
    'Lucas Torreira':[3,'kisa',1], 'Thibaut Courtois':[6,'yana',.99]
  };
  function profile(f) {
    const p = f.o.p, {gr, seed, width} = f.kit;
    const styles = window.tarzlar?.(p) || [], role = window.kartRolu?.(p) || '';
    const strength = (...keys) => styles.reduce((a,t) => keys.includes(t.k) && !t.kotu ?
      Math.max(a, t.altin ? 1 : t.seviye === 'iyi' ? .72 : t.seviye === 'orta' ? .32 : 0) : a, 0);
    const build = strength('duvar','kafa'), pace = strength('hiz','pres'), touch = strength('calim','ilk');
    const scan = Math.max(strength('pas','uzun','orta'), /oyun kurucu|Pas istasyonu/.test(role) ? .81 : 0);
    const [face,hair,body] = looks[p[0]] || [seed % 7,
      ['kisa',seed % 2 ? 'yana':'taranmis','topuz','uzun','kivircik','kel','kazitma','uzun'][gr.sac] || 'kisa',
      Math.min(1.1,Math.max(.92,width + .046*build - .026*touch))];
    const rol=window.tarzMotor?.(p)?.rol;
    const patlayici=rol==='sprinter'||rol==='derin';
    const teknik=rol==='iceKat'||rol==='yaratici';
    const guclu=rol==='sur'||rol==='duvar'||rol==='arkaDirek';
    // Adım açıklığı ve kol kullanımı kartın hız puanını değiştirmez.
    const takip=rol==='avci'||rol==='bindir';
    const uzun=clamp(.42+.31*(body-1)+.34*Number(patlayici)+.16*pace-.29*Number(teknik)-.23*touch+((seed>>>7)%11-5)*.027);
    const denge=clamp(.14+.46*build+.24*Number(guclu)+.26*Number(takip)+((seed>>>12)%5)*.05);
    return {face,hair,body,build,pace,touch,scan,role,gr,seed,rol,uzun,denge,takip,
      ritim:((seed>>>5)%17-8)*.0028, durus:((seed>>>10)%19-9)*.004,
      sprint:clamp(.69*pace+(patlayici?.55:0)),
      kisa:clamp(.76*touch+(teknik?.49:0)),
      agir:clamp(.74*build+(guclu?.45:0)+(body-1)*1.4)};
  }

  // Oyuncu_Deneme dosyasının dokuma, tutam ve sakal üreticileri (yerel, sabit tohumlu).
  const TAU=Math.PI*2, cl=(v,a,b)=>Math.max(a,Math.min(b,v)), mix=(a,b,k)=>a+(b-a)*k;
  const ss=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)}, G=(v,m,s)=>Math.exp(-(((v-m)/s)**2));
  const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const tuval=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
  function orme(n=256,g=16){const H=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/n*g,v=j/n*g,a=Math.floor(v)&1?.5:0,x=((u+a)%1)-.5,y=(v%1)-.5;H[j*n+i]=ss(.20,.42,Math.hypot(x*1.0,y*1.15))+.15*Math.cos(u*TAU*2)}return H}
  function kisaDoku(seed=5,W=1024,H=256){const[c,x]=tuval(W,H),r=rnd(seed),s=W/8;for(let k=0;k<8;k++)for(let i=0;i<7;i++){const a=(k+.08+.84*(i+r()*.8)/7)*s,e=(r()-.5)*s*.25,bo=H*(.55+.45*r()),v=120+r()*135;x.strokeStyle=`rgb(${v},${v},${v})`;let px=a,py=0;for(let q=1;q<=8;q++){const t=q/8,X=a+e*t*t,Y=bo*t;x.lineWidth=5.6*(1-t*.7);x.beginPath();x.moveTo(px,py);x.lineTo(X,Y);x.stroke();px=X;py=Y}}return c}
  function tutamDoku(seed=3,W=1024,H=512,kalin=1){const[c,x]=tuval(W,H),r=rnd(seed);x.clearRect(0,0,W,H);const s=W/8;for(let k=0;k<8;k++)for(let pass=0;pass<2;pass++)for(let i=0;i<(pass?15:19);i++){const a=(k+.13+.74*r())*s,b=(k+.5)*s+(a-(k+.5)*s)*(.55+r()*.5),bo=H*(.62+.38*Math.pow(r(),.6)),v=pass?150+r()*105:95+r()*60;x.strokeStyle=`rgb(${v},${v},${v})`;const kl=(pass?2.6:4.6)*(.7+r()*.6)*kalin,e=(r()-.5)*s*.18;let px=a,py=0;for(let q=1;q<=14;q++){const t=q/14,X=mix(a,b,t)+Math.sin(t*3.1)*e,Y=bo*t;x.lineWidth=kl*(1-t*t*.8);x.beginPath();x.moveTo(px,py);x.lineTo(X,Y);x.stroke();px=X;py=Y}}return c}
  function sakalDoku(W=1024){const[c,x]=tuval(W),r=rnd(31);x.fillStyle='rgb(0,255,0)';x.fillRect(0,0,W,W);x.lineCap='round';const L=[];for(let i=0;i<5200;i++)L.push(r());L.sort((a,b)=>b-a);for(const s of L){const X=r()*W,Y=r()*W,bo=95+r()*95,a=(r()-.5)*.62,e=(r()-.5)*38,v=50+Math.pow(r(),1.6)*205|0,kl=2.0+r()*1.5;for(const dx of[0,X<120?W:X>W-120?-W:null])for(const dy of[0,Y>W-200?-W:null]){if(dx==null||dy==null)continue;let px=X+dx,py=Y+dy;const p0=[px,py];for(let q=1;q<=4;q++){const t=q/4,nx=p0[0]+Math.sin(a)*bo*t+e*t*t,ny=p0[1]+Math.cos(a)*bo*t;x.strokeStyle=`rgb(${v*(.62+.38*t)|0},${s*235|0},255)`;x.lineWidth=kl*(1.08-t*.55);x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();px=nx;py=ny}}}return c}
  function kabart(H,w,h,k,sar=1){const[c,x]=tuval(w,h),D=x.createImageData(w,h),q=(i,j)=>sar?H[((j+h)%h)*w+(i+w)%w]:H[cl(j,0,h-1)*w+cl(i,0,w-1)];for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=(q(i-1,j)-q(i+1,j))*k,b=(q(i,j+1)-q(i,j-1))*k,l=Math.hypot(a,b,1),o=(j*w+i)*4;D.data[o]=(a/l*.5+.5)*255;D.data[o+1]=(b/l*.5+.5)*255;D.data[o+2]=(1/l*.5+.5)*255;D.data[o+3]=255}x.putImageData(D,0,0);return c}
  const DUZ=(y,l)=>{if(y<=l[0])return l[1];for(let i=0;i<l.length-2;i+=2)if(y<l[i+2])return mix(l[i+1],l[i+3],(y-l[i])/(l[i+2]-l[i]));return l[l.length-1]};
  const ACI=(x,z)=>Math.atan2(Math.abs(x),z-.2)*180/Math.PI;
  const sacYer=(f,y)=>{const on=DUZ(f,[0,6.5,14,6.7,26,7.0,38,6.3,50,4.9,60,2.6,68,.4,76,-1.4,82,-.6,86,2.6,104,2.8,112,.6,120,-3.2,135,-6,180,-6.6]);return ss(on-.8,on+.7,y)};
  const sakPar=(x,y,z)=>{if(!(z>.2)||y>4||y<-17)return null;const a=Math.abs(x),f=Math.atan2(a,z)*180/Math.PI,yd=y+7.15,dud=Math.hypot(a/2.95,yd/(yd<0?1.40:1.22)),agiz=ss(1.0,1.22,dud),y1=y-.13,ust=DUZ(f,[0,-4.7,12,-4.9,20,-6.0,32,-6.4,50,-4.6,59,-2.9,65,-.4,71,2.2,88,3]),lo=DUZ(f,[0,-13.7,25,-13.3,45,-12.5,58,-11.6,70,-10.7,82,-9.8,95,-8.9,110,-8.2]),alt=ss(lo,lo+1.5,y),yb=y1+.06*a*a,biy=ss(-6.05,-5.55,yb)*ss(3.9,2.5,a)*ss(-4.2,-5.1,yb)*mix(.60,.86,ss(.1,.7,a))*agiz,zc=DUZ(y,[-10,-.7,-8.6,-.1,-7.2,.75,-6,1.5,-5,2.1]),arka=ss(zc-.75,zc+.75,z);return{x,y,z,a,f,dud,ag:agiz,biy,ana:ss(ust+.8,ust-2.5,y1)*alt*agiz*mix(1,.88,ss(24,44,f)*ss(-10.5,-8.5,y)*ss(1.5,-1.5,y))*mix(1,.80,ss(1.2,2.2,a)*ss(3.6,2.6,a)*ss(-9.8,-9.0,y)*ss(-7.6,-8.4,y))*arka}};
  const SACYER_=(()=>{const t=(x,y,z)=>y<-9?0:sacYer(ACI(x,z),y)*(y<2&&y>-5&&z<1.6&&z>-2.4?0:1);return{kel:()=>0,kazitma:(x,y,z)=>t(x,y,z)*1.02,kisa:t,taranmis:t,yana:t,kivircik:t,uzun:t,topuz:(x,y,z)=>cl(t(x,y,z)*1.7-.7,0,1)*.86*mix(.25,1,ss(1.5,5.5,y+Math.max(0,1.2-z)*1.6))}})();
  const SAKAL_={yok:{ad:'Sakalsız',uz:'',m:()=>0,h:0,d:0,kg:1,ko:0},kirli:{ad:'Kirli',uz:'Kısa',m:s=>Math.max(ss(.10,.62,s.ana),ss(.05,.7,s.biy)*.95)*.52,h:.12,d:0,kg:2.1,ko:.55},kisa:{ad:'Kısa sakal',uz:'Kısa',m:s=>Math.max(ss(.05,.75,s.ana),s.biy)*.86,h:.42,d:0,kg:1.45,ko:.85},biyik:{ad:'Bıyık',uz:'Kısa',m:s=>Math.min(1,s.biy*1.25),h:1.5,d:0,kg:1,ko:1},keci:{ad:'Keçi sakalı',uz:'Orta',m:s=>Math.max(s.ana*ss(4.3,3.3,s.a)*ss(-13.9,-12.9,s.y+.3*0),s.biy,s.ag*G(s.dud,1.42,.17)*.95*ss(4.1,3.6,s.a)),h:1.15,d:.005,kg:1,ko:1},orta:{ad:'Tam sakal',uz:'Orta',m:s=>Math.max(s.ana,s.biy),h:1,d:0,kg:1,ko:1},uzun:{ad:'Uzun sakal',uz:'Uzun',m:s=>Math.min(1,Math.max(s.ana*1.08,s.biy*1.15)),h:1.7,d:.044,kg:.9,ko:1,tuy:.0075},sivri:{ad:'Sivri sakal',uz:'Uzun',m:s=>Math.max(s.ana*mix(.80,1,ss(5,3,s.a)),s.biy*1.12),h:1.3,d:.050,siv:1,kg:.95,ko:1,tuy:.0080}};
  function texture(c,repeat=false) {
    const t=new T.CanvasTexture(c);
    if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
    t.anisotropy=4;return t;
  }
  function gozenek(n=512,seed=7){const r=rnd(seed),g=46,P=[];for(let j=0;j<g;j++)for(let i=0;i<g;i++)P.push([(i+r())/g,(j+r())/g,.5+r()*.5]);const H=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/n,v=j/n,a=u*g|0,b=v*g|0;let d1=9,d2=9,k=1;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const p=P[((b+y+g)%g)*g+(a+x+g)%g];let dx=Math.abs(p[0]-u),dy=Math.abs(p[1]-v);dx=Math.min(dx,1-dx);dy=Math.min(dy,1-dy);const d=Math.hypot(dx,dy)*g;if(d<d1){d2=d1;d1=d;k=p[2]}else if(d<d2)d2=d}H[j*n+i]=cl(d2-d1,0,.4)*k}return H}
  let fiber, strands, stubble, fuzz, pores;
  function studio(){
    if(fiber)return;
    pores=texture(kabart(gozenek(),512,512,2.2),true);
    fiber=texture(kabart(orme(),256,256,2.6),true);
    strands=texture(tutamDoku(),false); stubble=texture(kisaDoku(),false);
    strands.flipY=stubble.flipY=false;
    fuzz=texture(sakalDoku(),true);
  }
  function textile(m,x,y,power){
    m.normalMap=fiber; m.normalScale.setScalar(power);
    m.customProgramCacheKey=()=> 'tg-knit'+x+','+y;
    m.onBeforeCompile=s=>{
      const maps=T.ShaderChunk.normal_fragment_maps.replace(/texture2D\(\s*normalMap,\s*vUv\s*\)/g,
        'texture2D(normalMap,vUv*vec2('+x.toFixed(2)+','+y.toFixed(2)+'))');
      s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',maps);
    };
    return m;
  }
  function skinDetail(m,p){
    m.normalMap=relief; m.normalScale.setScalar(.75);
    m.onBeforeCompile=s=>{
      s.uniforms.pores={value:pores};s.uniforms.filaments={value:fuzz};s.uniforms.hairTint={value:rgb(p.gr.sr)};
      s.vertexShader='attribute vec2 groom; varying vec2 vCut; varying vec3 vRest;\n'+s.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\nvCut=groom;vRest=position;');
      const skinNormal=T.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;',
        'mapN.xy *= normalScale; mapN.xy+=(texture2D(pores,vUv*26.).xy*2.-1.)*.28+(texture2D(pores,vUv*9.+.3).xy*2.-1.)*.10; mapN=normalize(mapN);');
      s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',skinNormal);
      s.fragmentShader='uniform sampler2D pores;uniform sampler2D filaments; uniform vec3 hairTint; varying vec2 vCut; varying vec3 vRest;\n'+s.fragmentShader
        .replace('#include <color_fragment>',`#include <color_fragment>
        diffuseColor.rgb=pow(max(diffuseColor.rgb,vec3(.0001)),vec3(.94))*vec3(1.07,.999,.958);
        if(vCut.x>0.)diffuseColor.rgb=mix(diffuseColor.rgb,hairTint,vCut.x*.90);
        if(vCut.y>0.){
          vec2 uv=vec2(atan(vRest.x,vRest.z-.045)*.082,-vRest.y)*25.;
          vec3 a=texture2D(filaments,uv).rgb;
          vec3 b=texture2D(filaments,uv*1.31+.35).rgb;
          vec2 v=smoothstep(vec2(a.g,b.g)-.12,vec2(a.g,b.g)+.12,vec2(vCut.y,vCut.y*.86))*vec2(a.b,b.b);
          diffuseColor.rgb=mix(diffuseColor.rgb,hairTint*(.42+a.r+b.r),clamp(.32*vCut.y+v.x*.67+v.y*.49,0.,1.));
        }
        if(vCut.x<-.1){
          // Bilek bandı, kauçuk koruyucular ve avuç içi. Desen dinlenme
          // uzayında kaldığından parmaklar bükülürken ten üzerinde yüzmez.
          vec3 p=vec3(abs(vRest.x)-.514,vRest.y-1.131,vRest.z-.214);
          float along=dot(p,vec3(.38,-.35,.85));
          float crossHand=dot(p,vec3(.91,0.,-.41));
          float pad=smoothstep(-.02,.015,crossHand);
          float band=1.-smoothstep(-.014,.004,along);
          float line=1.-smoothstep(.002,.005,abs(along+.027));
          float rib=sin(430.*along+abs(p.y)*64.)*.5+.5;
          float cut=smoothstep(.67,.96,rib)*(1.-smoothstep(.002,.009,fwidth(along)));
          vec3 rubber=mix(vec3(.86,.91,.94),vec3(.37,.65,.026),pad*cut*.86);
          vec3 strap=mix(vec3(.014,.027,.053),vec3(.53,.89,.047),line);
          diffuseColor.rgb=mix(rubber,strap,band);
        }`);
    };
    return m;
  }
  function hairMaterial(c,map) {
    const m=new T.MeshStandardMaterial({roughness:.6,skinning:true,side:T.DoubleSide,map,alphaTest:.02});
    m.alphaToCoverage=true;
    m.onBeforeCompile=s=>{
      s.uniforms.rootTone={value:c.clone().multiplyScalar(.21)};
      s.uniforms.endTone={value:c};
      s.vertexShader='attribute vec2 cd;varying vec2 vC;\n'+s.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\nvC=cd;');
      s.fragmentShader='uniform vec3 rootTone,endTone;varying vec2 vC;\n'+s.fragmentShader
        .replace('#include <map_fragment>',`
          vec4 sm=texture2D(map,vUv);
          float fa=(sm.a-.40)/max(fwidth(sm.a),.0001)+.5;
          fa=mix(fa,sm.a*1.15,clamp(fwidth(vUv.x)*150.-.35,0.,1.));
          if(fa<.02)discard;
          diffuseColor.a=clamp(fa,0.,1.);
          diffuseColor.rgb=mix(rootTone,endTone,clamp(sm.r*.9+(vC.x-.5)*.35,0.,1.))*mix(.25,1.05,smoothstep(0.,.8,vC.y));`);
    };
    return m;
  }
  // Kaynak tuval ölçüleri ve UV yerleşimini koru. Uzak çekimde aynı çizim daha küçük üretilir.
  const scaledCanvas=(w,h,ratio)=>{const [c,x]=tuval(w*ratio,h*ratio);x.scale(ratio,ratio);return[c,x]};
  const YZ=(x,t,X,Y,h,ren,o={})=>{x.save();x.translate(X,Y);if(o.eg)x.transform(1,0,-o.eg,1,0,0);x.scale(o.en||1,1);x.font=`${o.k||900} ${h}px "TGForma114",Impact,sans-serif`;x.textAlign='center';x.textBaseline='alphabetic';if(o.cev){x.strokeStyle=o.cev;x.lineWidth=o.cl||h*.05;x.lineJoin='round';x.strokeText(t,0,0)}x.fillStyle=ren;x.fillText(t,0,0);x.restore()};
function arma(x,X,Y,r,K){x.save();x.translate(X,Y);const yol=q=>{x.beginPath();x.moveTo(-r*q,-r*.98*q);x.quadraticCurveTo(0,-r*1.22*q,r*q,-r*.98*q);x.lineTo(r*q,r*.12*q);x.quadraticCurveTo(r*.92*q,r*.95*q,0,r*1.36*q);x.quadraticCurveTo(-r*.92*q,r*.95*q,-r*q,r*.12*q);x.closePath()};x.fillStyle=K.h;yol(1.06);x.fill();x.fillStyle=K.b;yol(.97);x.fill();x.save();yol(.88);x.clip();x.fillStyle=K.a;x.fillRect(-r,-r*1.3,2*r,3*r);x.fillStyle=K.c;for(const i of[-.52,0,.52])x.fillRect((i-.10)*r,-.05*r,r*.2,r*1.5);x.fillStyle=K.b;x.fillRect(-r,-r*1.3,2*r,r*1.18);x.fillStyle=K.h;x.fillRect(-r,-r*.13,2*r,r*.07);x.restore();YZ(x,K.k,0,-r*.30,r*.74,'#fff');x.fillStyle=K.h;x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=(i%2?.12:.28)*r;x.lineTo(Math.cos(a)*q,r*.62+Math.sin(a)*q)}x.fill();x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=r*.03;yol(1.06);x.stroke();x.restore()}
const marka=(x,X,Y,h,r)=>{x.save();x.translate(X,Y);x.fillStyle=r;for(const[a,b]of[[0,1],[.62,.62]]){x.beginPath();x.moveTo(a*h,h*.5);x.lineTo(a*h+.36*h,h*.5);x.lineTo(a*h+.36*h+b*h*.55,h*.5-b*h);x.lineTo(a*h+b*h*.55,h*.5-b*h);x.fill()}x.restore()};
/* forma dokusu: solda on, sagda sirt. olcek: 2048 piksel = .58 m; v: .84-1.565 m */
const FM_={X:2048/.58,y0:.84,H:2560};
function formaDoku(K,no='10',isim='KAPTAN',ratio=1){const[c,x]=scaledCanvas(4096,2560,ratio),m=FM_.X,Y=y=>2560-(y-FM_.y0)*m;for(const s of[0,1]){const O=s*2048;x.save();x.beginPath();x.rect(O,0,2048,2560);x.clip();x.fillStyle=K.a;x.fillRect(O,0,2048,2560);const M=O+1024;
    for(const i of[-2,0,2]){const w=.070*m,X=M+i*w-w/2;const g=x.createLinearGradient(X,0,X+w,0);g.addColorStop(0,K.b);g.addColorStop(.5,K.b);g.addColorStop(1,K.b);x.fillStyle=g;x.fillRect(X,0,w,2560);x.fillStyle=K.h;for(const e of[X-3,X+w-3])x.fillRect(e,0,7,2560)}
    /* ince dokuma golgesi */x.globalAlpha=.03;x.fillStyle='#000';for(let i=0;i<2560;i+=26)x.fillRect(O,i,2048,9);x.globalAlpha=1;
    /* etek dikisi */x.fillStyle='rgba(0,0,0,.20)';x.fillRect(O,Y(.914),2048,4);x.fillStyle='rgba(255,255,255,.10)';x.fillRect(O,Y(.9125),2048,4);
    if(!s){YZ(x,'ON NUMARA',M,Y(1.262),.062*m,K.c,{en:1.0,eg:.12,cev:K.o,cl:22});x.fillStyle=K.c;x.beginPath();x.moveTo(M-.118*m,Y(1.247));x.quadraticCurveTo(M+.02*m,Y(1.236),M+.135*m,Y(1.252));x.quadraticCurveTo(M+.02*m,Y(1.228),M-.118*m,Y(1.247));x.fill();arma(x,M+.092*m,Y(1.385),.030*m,K);marka(x,M-.112*m,Y(1.383),.034*m,K.k=='HS'?K.b:K.c)}
    else{YZ(x,isim,M,Y(1.392),.050*m,K.c,{en:1.12,cev:K.o,cl:18});YZ(x,no,M,Y(1.118),.300*m,K.c,{en:.98,cev:K.o||K.b,cl:26});YZ(x,no,M,Y(1.118),.300*m,K.c,{en:.98});YZ(x,'GAZOZ KEYFİ',M,Y(1.070),.030*m,K.c,{en:1.05,cev:K.o,cl:14})}x.restore()}return c}
function sortDoku(K,no='10',ratio=1){const[c,x]=scaledCanvas(2048,1536,ratio),m=1024/.56,Y=y=>1536-(y-.57)*m;x.fillStyle=K.s;x.fillRect(0,0,2048,1536);for(const s of[0,1]){const O=s*1024,M=O+512;for(const y of[-1,1]){x.fillStyle=K.d;x.fillRect(M+y*.262*m-(y>0?0:.034*m),0,.034*m,1536);x.fillStyle=K.h;x.fillRect(M+y*.226*m-3,0,6,1536)}x.fillStyle='rgba(0,0,0,.18)';x.fillRect(O,Y(.617),1024,3);if(!s){const r=K.s=='#ffffff'?K.a:K.c;YZ(x,no,M-.098*m,Y(.692),.080*m,r);arma(x,M-.098*m,Y(.660),.0145*m,K);marka(x,M+.105*m,Y(.652),.024*m,r)}}return c}
  function shirt(f,high=false,shorts=false){
    const fm=f.kaleci?null:f.kit.fm;
    const team={a:f.kit.r,b:fm?.[1]||(f.kit.r==='#c8f04a'?'#a9da33':'#2b244d'),c:fm?.[2]||(f.kit.r==='#c8f04a'?'#172725':'#ffffff'),
      k:'TG',h:'#f0c23c',s:'#'+f.m.sort.color.clone().convertLinearToSRGB().getHexString(),d:f.kit.r};
    const surname=f.o.p[0].split(' ').pop().toLocaleUpperCase('tr-TR');
    const ratio=high?1:.25;
    const canvas=shorts?sortDoku(team,String(f.o.no),ratio):formaDoku(team,String(f.o.no),surname,ratio);
    const t=texture(canvas);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t;
  }

  // Ağlar aynı bağ pozunu kullanır. Uzak modelde aynı yüz ofsetleri korunur.
  const bytes = (spec, Type=Uint8Array) => new Type(buffer,...spec);
  const attr = (a,n,norm=false) => new T.BufferAttribute(a,n,norm);
  const cache = new Map();
  function strandsGeometry(a,face,thin) {
    const p=bytes(a.pos,Int16Array),n=bytes(a.normal,Int8Array),d=bytes(a.del,Int16Array),meta=bytes(a.attr);
    const steps=a.steps,span=(steps+1)*2,skip=thin?Math.max(1,Math.round(p.length/3/5200)):1;
    const count=Math.ceil(p.length/3/span/skip)*span;
    const pos=new Float32Array(count*3),norm=new Int8Array(count*3),uv=new Float32Array(count*2);
    const cd=new Uint8Array(count*2),weights=new Uint8Array(count*4),joint=new Uint8Array(count*4);
    const ids=new (count>65535?Uint32Array:Uint16Array)(count/span*steps*6);
    for(let v=0,t=0;v<count;v++){
      const j=Math.floor(v/span)*skip*span+v%span;
      const root=(face-1)*p.length/2+Math.floor(j/2)*3;
      for(let k=0;k<3;k++){
        pos[v*3+k]=p[j*3+k]/16000+(face?d[root+k]/250000:0);
        norm[v*3+k]=n[j*3+k];
      }
      joint[v*4]=7;weights[v*4]=255;
      uv[2*v]=((meta[j*2]>>5)+(j%2))/8;uv[2*v+1]=Math.floor((v%span)/2)/steps;
      cd[2*v]=(meta[j*2]&31)*255/31;cd[2*v+1]=meta[j*2+1];
      if(v%span>1 && !(v%2)){
        ids[t++]=v-2;ids[t++]=v-1;ids[t++]=v;ids[t++]=v-1;ids[t++]=v+1;ids[t++]=v;
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',attr(pos,3));g.setAttribute('normal',attr(norm,3,true));g.setAttribute('uv',attr(uv,2));
    g.setAttribute('skinIndex',attr(joint,4));g.setAttribute('skinWeight',attr(weights,4,true));g.setAttribute('cd',attr(cd,2,true));
    g.setIndex(attr(ids,1));return g;
  }
  function geometry(k,face,thin=false) {
    const a=D.geo[k], key=k+':'+(a.del?face:0)+':'+thin;
    if(cache.has(key))return cache.get(key);
    if(a.steps){const g=strandsGeometry(a,face,thin);cache.set(key,g);return g;}
    const g=new T.BufferGeometry(), p=Float32Array.from(bytes(a.pos,Int16Array),x=>x/16000);
    const count=p.length/3, H=a.head && bytes(a.head,Uint16Array);
    if(face && a.del) {
      const delta=bytes(a.del,Int16Array), len=delta.length/6;
      for(let j=0;j<len;j++) p[H?3*H[Math.floor(j/3)]+j%3:j]+=delta[(face-1)*len+j]/250000;
    }
    g.setAttribute('position',attr(p,3));
    g.setAttribute('normal',attr(Float32Array.from(bytes(a.normal,Int8Array),x=>x/127),3));
    if(a.weave)g.setAttribute('loom',attr(Float32Array.from(bytes(a.weave,Int16Array),x=>x/24000),3));
    if(a.boot)g.setAttribute('bootUV',attr(Float32Array.from(bytes(a.boot,Int16Array),x=>x/16000),3));
    if(a.uv)g.setAttribute('uv',attr(bytes(a.uv,Uint16Array),2,true));
    const joints=new Uint8Array(count*4), weights=new Float32Array(count*4);
    const data=a.weights && bytes(a.weights);
    for(let i=0;i<count;i++){
      if(!data){ joints[i*4]=7; weights[i*4]=1; continue; }
      let sum=0;
      for(let j=0;j<4;j++){joints[i*4+j]=data[i*8+j];sum+=data[i*8+j+4];}
      for(let j=0;j<4;j++)weights[i*4+j]=data[i*8+j+4]/sum;
    }
    g.setAttribute('skinIndex',attr(joints,4)); g.setAttribute('skinWeight',attr(weights,4));
    g.setIndex(attr(bytes(a.idx,Uint16Array),1));
    const ao=bytes(a.attr), color=new Uint8Array(count*3);
    for(let i=0,h=0,z=0;i<count;i++) {
      let light=ao[z++];
      if(k.startsWith('ten') && H[h]===i){h++;z+=3;}
      if(a.weights)light=Math.min(255,113+light*.93);
      color.fill(light,3*i,3*i+3);
    }
    g.setAttribute('color',attr(color,3,true));
    cache.set(key,g); return g;
  }

  function complexion(k,profile,keeper) {
    const {face,hair,gr}=profile, a=D.geo[k], source=geometry(k,face);
    const g=new T.BufferGeometry();
    for(const [name,attribute] of Object.entries(source.attributes))g.setAttribute(name,attribute);
    g.setIndex(source.index);
    const color=source.attributes.color.array.slice(), pos=source.attributes.position.array;
    if(keeper){
      // Kaleci eldiveni avuç ve parmak şekline uyar, bileğe doğru incelir.
      const padded=pos.slice(), normals=source.attributes.normal.array;
      for(let j=0;j<pos.length;j+=3){
        const wrist=(Math.abs(pos[j])-.514)*.38-(pos[j+1]-1.131)*.35+(pos[j+2]-.214)*.85;
        const w=ss(-.065,-.037,wrist)*ss(.32,.17,Math.abs(Math.abs(pos[j])-.514));
        if(w>0)for(let k=0;k<3;k++)padded[j+k]+=normals[j+k]*w*(.008+.006*bell(wrist,.002,.052));
      }
      g.setAttribute('position',attr(padded,3));
    }
    const head=bytes(a.head,Uint16Array), info=bytes(a.attr);
    const factors=[[1.26,1.33,1.40],[1.10,1.11,1.13],[1,1,1],[.75,.72,.68],[.345,.303,.264],[.20,.163,.136]];
    const tint=new T.Color().fromArray(factors[gr.ten]||factors[2]);
    const beard=[SAKAL_.yok,SAKAL_.kirli,SAKAL_.orta][gr.sakal] || SAKAL_.yok;
    const groom=new Float32Array(pos.length/3*2), temp=new T.Color();
    for(let i=0,h=0,z=0;i<pos.length/3;i++){
      let l=color[i*3]/255;
      z++; temp.copy(tint);
      if(head[h]===i) {
        const x=(info[z++]/255-.5)*50,y=(info[z++]/255-.5)*50,b=(info[z++]/255-.5)*50;
        h++;
        const mask=sakPar(x,y,b);
        groom[i*2]=SACYER_[hair](x,y,b);
        groom[i*2+1]=mask?beard.m(mask):0;
        l*=1.035;
      } else if(keeper && Math.abs(pos[3*i])>.39 && pos[3*i+1]<1.25) {
        const along=(Math.abs(pos[3*i])-.514)*.38-(pos[3*i+1]-1.131)*.35+(pos[3*i+2]-.214)*.85;
        groom[i*2]=-ss(-.069,-.05,along);
      }
      color[i*3]=Math.min(255,temp.r*l*255);color[i*3+1]=Math.min(255,temp.g*l*255);color[i*3+2]=Math.min(255,temp.b*l*255);
    }
    g.setAttribute('groom',attr(groom,2));g.setAttribute('color',attr(color,3,true));return g;
  }

  const basis = new T.Matrix4(), down = new T.Vector3(0,-1,0);
  function rig(group) {
    const parents=[-1,0,1,2,3,4,5,6];
    for(const j of [8,35]) {
      parents.push(4,j,j+1,j+2,j+3,j+4);
      for(let b=0;b<5;b++)parents.push(j+5,j+6+b*3,j+7+b*3);
      parents.push(0,j+21,j+22,j+23,j+24,j+25);
    }
    const rest=parents.map((_,i)=>new T.Vector3().fromArray(D.isk,i*3));
    const bones=parents.map(()=>new T.Bone());
    parents.forEach((up,i)=>{
      bones[i].position.copy(rest[i]);
      if(up>=0){bones[up].add(bones[i]);bones[i].position.sub(rest[up]);}
    });
    bones[0].updateMatrixWorld(true);
    const skeleton=new T.Skeleton(bones);
    const original=bones.map(b=>b.position.clone());
    group.add(bones[0]);bones[0].position.set(0,0,-.052);
    const align = i=>new T.Quaternion().setFromUnitVectors(rest[i+2].clone().sub(rest[i]).normalize(),down);
    const chains=[[9,'r'],[36,'l'],[29,'ar'],[56,'al']].map(([i,key])=>{
      const a=align(i), b=align(i+2);
      const leg=key.length===2;
      // Sürüş iskeletinin kalça, diz ve taban hedeflerini model uzayında eşle.
      if(leg){
        bones[i].position.set(key==='ar'?.1125:-.1125,-.05,0).divideScalar(1.237).sub(bones[0].position);
        for(const [joint,len] of [[i,.575],[i+2,.5625]]){
          bones[joint+2].position.copy(rest[joint+2]).sub(rest[joint])
            .setLength(len/1.237).sub(bones[joint+1].position);
        }
      }
      return {i,key,a,b,ia:a.clone().invert(),ib:b.clone().invert(),ankle:bones[i+4].position.clone()};
    });
    return {bones,skeleton,chains,parents,rest,original,legacy:bones.map(b=>b.position.clone())};
  }
  function layers(f,q,far) {
    const {profile:p,group,skeleton,materials}=q, {face,hair}=p, parent=new T.Group();
    const suffix=far?'U':'';
    const add=(name,material,geom)=>{
      const mesh=new T.SkinnedMesh(geom||geometry(name,face),materials[material]);
      mesh.name=name; mesh.frustumCulled=false;
      mesh.castShadow=material!=='brow' && material!=='eye' && material!=='laces';
      mesh.receiveShadow=true; mesh.bind(skeleton,basis);parent.add(mesh);return mesh;
    };
    const body=complexion('ten'+suffix,p,f.kaleci);
    q.privateGeo.push(body); add('ten','skin',body);
    for(const [k,m] of [['forma','shirt'],['sort','shorts'],['corap','sock'],['krampon','boot']])add(k+suffix,m);
    if(!far){
      add('yaka','trim'); add('civi','trim');add('kramponAgiz','brow');add('bagcik','laces');
      add('goz','eye'); add('kornea','glint'); add('kirpik','brow'); add('kas'+face,'brow');
      if(['kisa','yana','taranmis','kivircik'].includes(hair))add('yan','buzz');
    }
    if(D.geo[hair])add(hair,hair==='kazitma'?'buzz':'hair',geometry(hair,face,far));
    group.add(parent);
    return parent;
  }
  // Uylukların etek ucuna ve şorta girmesini önle. Skin matrislerini
  // model uzayına getir, kalça ve diz eksenlerinin dışına doğru kumaşı it.
  function hem(m,shorts) {
    const old=m.onBeforeCompile;
    m.onBeforeCompile=s=>{
      old(s);
      if(!shorts){
        s.vertexShader='attribute vec3 loom; varying vec3 vLoom;\n'+s.vertexShader
          .replace('#include <begin_vertex>','#include <begin_vertex>\nvLoom=loom;');
        s.fragmentShader='varying vec3 vLoom;\n'+s.fragmentShader
          .replace('vUv*vec2(61.00,38.00)','vLoom.yz*52.63158')
          .replace('#include <map_fragment>',`#include <map_fragment>
            float seamWidth=max(1e-5,fwidth(vLoom.x)*.7);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96),smoothstep(.1945-seamWidth,.1945+seamWidth,vLoom.x));
            diffuseColor.rgb*=1.-.28*(1.-smoothstep(.0008,.00125,abs(vLoom.x-.1915)));`);
      }
      if(shorts){
        s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
        float tuck=smoothstep(.80,.88,position.y);
        vec4 clipPos=projectionMatrix*vec4(mvPosition.xy,mvPosition.z-.032*tuck,1.);
        gl_Position.z=clipPos.z/clipPos.w*gl_Position.w;`);
        return;
      }
      const vec=i=>'vec3('+D.isk.slice(3*i,3*i+3).map(x=>x.toFixed(6)).join(',')+')';
      let code='#include <skinning_vertex>\nfloat hemWeight=1.-smoothstep(.88,1.10,position.y);\nif(hemWeight>0.){';
      for(const i of [29,56])code+=`{
        mat4 thigh=bindMatrixInverse*getBoneMatrix(${i}.0)*bindMatrix;
        vec3 hip=${vec(i)},axis=normalize(${vec(i+2)}-hip);
        vec3 side=position-hip;side-=axis*dot(side,axis);
        vec3 a=normalize(mat3(thigh)*axis),e=transformed-(thigh*vec4(hip,1.)).xyz;
        float y=dot(e,a),radius=min(.146,length(side)+.014)*smoothstep(-.17,-.05,y);
        vec3 delta=e-y*a;
        float dist=max(.0001,length(delta));
        if(dist<radius){
          vec3 sideDir=mat3(thigh)*side/max(length(side),.0001);
          vec3 outward=normalize(mix(sideDir,delta/dist,smoothstep(.55*radius,radius,dist)));
          transformed+=(radius*outward-delta)*hemWeight*smoothstep(-.02,.075,position.x*${i===29?'1.':'-1.'});
        }
      }`;
      s.vertexShader=s.vertexShader.replace('#include <skinning_vertex>',code+'}');
    };
  }
  function studs(m){
    m.onBeforeCompile=s=>{
      s.vertexShader='attribute vec3 bootUV; varying vec3 vBoot;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBoot=bootUV;');
      s.fragmentShader='varying vec3 vBoot;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float len=vBoot.z;
      float side=vBoot.x-.006;
      float sole=.021+.006*smoothstep(.79,1.,len);
      float rib=sin(len*148.+abs(side)*95.+.9*sin(side*170.+len*14.));
      float panel=smoothstep(.34,.67,len)*smoothstep(-.25,.25,rib)*(1.-smoothstep(.0,.06,fwidth(len)));
      vec3 base=diffuseColor.rgb;
      diffuseColor.rgb=mix(.52*base+.012,base+.045,panel);
      diffuseColor.rgb=mix(base*.72+.14,diffuseColor.rgb,smoothstep(sole-.001,sole+.001,vBoot.y));
      diffuseColor.rgb*=.55+.45*smoothstep(.0005,.002,abs(vBoot.y-sole));`);
    };
  }
  // Oyuncu_Deneme ile aynı karma çift kuaterniyon deformasyonu.
  // Yalnız oyuncu malzemelerine uygula. Genel Three.js shader parçaları değişmez.
  const C={};C.skinning_pars_vertex=`#ifdef USE_SKINNING
uniform highp sampler2D tgJoints;vec4 dqR,dqD;
void dqKur(){vec4 a=vec4(0.),b=vec4(0.),r0=texelFetch(tgJoints,ivec2(0,int(skinIndex.x+.5)),0);for(int k=0;k<4;k++){float w=skinWeight[k];if(w<=0.)continue;int j=int(skinIndex[k]+.5);vec4 r=texelFetch(tgJoints,ivec2(0,j),0),t=texelFetch(tgJoints,ivec2(1,j),0);if(dot(r,r0)<0.)w=-w;a+=r*w;b+=t*w;}float l=1./length(a);dqR=a*l;dqD=b*l;}
vec3 dqDon(vec3 v){return v+2.*cross(dqR.xyz,cross(dqR.xyz,v)+dqR.w*v);}
vec3 dqYer(vec3 v){return dqDon(v)+2.*(dqR.w*dqD.xyz-dqD.w*dqR.xyz+cross(dqR.xyz,dqD.xyz));}
#endif`;C.skinbase_vertex='#ifdef USE_SKINNING\ndqKur();\n#endif';C.skinnormal_vertex='#ifdef USE_SKINNING\nobjectNormal=dqDon(objectNormal);\n#ifdef USE_TANGENT\nobjectTangent=dqDon(objectTangent);\n#endif\n#endif';C.skinning_vertex=`#ifdef USE_SKINNING
{vec3 v0=transformed,v1=vec3(0.);for(int k=0;k<4;k++){float w=skinWeight[k];if(w<=0.)continue;int j=int(skinIndex[k]+.5);vec4 r=texelFetch(tgJoints,ivec2(0,j),0),t=texelFetch(tgJoints,ivec2(1,j),0);v1+=w*(v0+2.*cross(r.xyz,cross(r.xyz,v0)+r.w*v0)+2.*(r.w*t.xyz-t.w*r.xyz+cross(r.xyz,t.xyz)));}transformed=mix(dqYer(v0),v1/dot(skinWeight,vec4(1.)),.45);}
#endif`
  function dualRig(q){
    const data=new Float32Array(62*8),tex=new T.DataTexture(data,2,62,T.RGBAFormat,T.FloatType);
    tex.minFilter=tex.magFilter=T.NearestFilter;tex.generateMipmaps=false;
    const global=q.G,point=q.P;
    const shift=new T.Vector3();
    q.joints=tex;
    for(const key of ['shirt','shorts','sock','boot','trim','laces','skin']){
      const material=q.materials[key],prev=material.onBeforeCompile,program=material.customProgramCacheKey();
      material.customProgramCacheKey=()=>program+'-dq-'+key;
      material.onBeforeCompile=s=>{
        prev(s);
        s.uniforms.tgJoints={value:tex};
        s.vertexShader=s.vertexShader
          .replace('#include <skinning_pars_vertex>','#include <skinning_pars_vertex>\n'+C.skinning_pars_vertex)
          .replace('#include <skinbase_vertex>',C.skinbase_vertex)
          .replace('#include <skinnormal_vertex>',C.skinnormal_vertex)
          .replace('#include <skinning_vertex>',C.skinning_vertex);
      };
    }
    q.updateRig=()=>{
      for(let i=0;i<62;i++){
        const bone=q.bones[i],rot=global[i],p=point[i],parent=q.parents[i];
        p.copy(bone.position);rot.copy(bone.quaternion);
        if(parent>=0){
          rot.premultiply(global[parent]);
          p.applyQuaternion(global[parent]).add(point[parent]);
        }
        rot.normalize();const {x,y,z,w}=rot;
        shift.copy(q.rest[i]).applyQuaternion(rot).negate().add(p);
        const j=i*8,a=shift.x*.5,b=shift.y*.5,c=shift.z*.5;
        rot.toArray(data,j);
        data[j+4]=a*w+b*z-c*y;data[j+5]=b*w+c*x-a*z;
        data[j+6]=c*w+a*y-b*x;data[j+7]=-a*x-b*y-c*z;
      }
      tex.needsUpdate=true;
    };
  }
  function build(f,renderer) {
    const p=profile(f),group=new T.Group(), {gr,seed}=p;
    group.name='TG • '+f.o.p[0]; group.scale.setScalar(1.237);studio();
    const phong=(color,map=null,shine=12)=>new T.MeshPhongMaterial({
      color,map,vertexColors:true,side:T.DoubleSide,skinning:true,shininess:shine,specular:0x090909
    });
    const [sockCanvas,sock]=tuval(16,512);
    sock.fillStyle=f.kit.r;sock.fillRect(0,0,16,512);
    for(const y of [.105,.2]){
      sock.fillStyle=!f.kaleci&&f.kit.fm?.[1]||'#152635';sock.fillRect(0,512*(1-y-.045),16,23);
      sock.fillStyle=!f.kaleci&&f.kit.fm?.[2]||'#fff';sock.fillRect(0,512*(1-y),16,1.8);
    }
    const sockKit=texture(sockCanvas);sockKit.encoding=T.sRGBEncoding;
    const kit=shirt(f),shortKit=shirt(f,false,true),hairTone=rgb(gr.sr),trim=rgb(!f.kaleci&&f.kit.fm?.[1]||'#e7eef4');
    const materials={
      skin:skinDetail(phong(0xffffff,skin),p),eye:phong(0xffffff,eyes,30),
      glint:new T.MeshPhongMaterial({color:0,specular:0x444444,shininess:65,transparent:true,depthWrite:false,blending:T.AdditiveBlending,skinning:true}),
      hair:hairMaterial(hairTone,strands),buzz:hairMaterial(hairTone,stubble),brow:phong(hairTone.clone().multiplyScalar(.55)),
      shirt:textile(phong(0xffffff,kit),61,38,.42),shorts:textile(phong(0xffffff,shortKit),51,38,.35),trim:textile(phong(trim),45,5,.35),
      sock:textile(phong(0xffffff,sockKit),17,26,.52),boot:phong(rgb(['#152639','#ff5223','#eefe55','#f3f8fd','#44e6db'][seed%5]),null,26),
      laces:phong(0xe6e6df)
    };
    hem(materials.shirt,false);hem(materials.shorts,true);studs(materials.boot);
    const q={group,profile:p,...rig(group),materials,kit,shortKit,sockKit,privateGeo:[],near:null};
    q.P=q.bones.map(V);q.G=q.bones.map(Q);q.prevPos=f.pos.clone();
    q.locks=feet.map(()=>({at:V(),set:false,age:0,weight:0}));
    if(renderer?.capabilities.isWebGL2)dualRig(q);
    q.far=layers(f,q,true);f.kok.add(group);
    // Menü portrelerine ve temas hesaplarında kullanılan özgün iskelete dokunma.
    f.g.visible=false;
    return q;
  }
  // Kaynakta eklem düzeltmeleri ve burulma uygulandıktan sonraki 62 kemik.
  // Oyun yalnızca klip seçer ve zamanı belirler. Burada üretilen poz fizik motoruna geri yazılmaz.
  const stride=3+62*4, tmpA=new T.Quaternion(), tmpB=new T.Quaternion(), hit=new T.Vector3();
  function clipPose(q,name,seconds,mirror,weight) {
    if(weight<=0)return;
    const h=D.moves[name], data=h.array||(h.array=bytes(h.data,Float32Array));
    const t=cl(seconds*h.fps,0,h.n-1), base=Math.min(h.n-2,Math.floor(t));
    let left=data,right=data,a=base*stride,b=a+stride,u=t-base;
    // Pas ve şutta temas iki kaynak karesinin arasına düşebilir. Özgün ara pozu da sakla.
    const c=h.impact*h.fps;
    if(!h.loop && c>=base && c<base+1 && c>base+1e-6){
      const exact=h.contact||(h.contact=bytes(h.exact,Float32Array));
      if(t<c){right=exact;b=0;u=(t-base)/(c-base);}
      else{left=exact;a=0;u=(t-c)/(base+1-c);}
    }
    const sign=mirror?-1:1;
    hit.set(sign*mix(left[a],right[b],u),mix(left[a+1],right[b+1],u),mix(left[a+2],right[b+2],u));
    q.bones[0].position.lerp(hit,weight);
    for(let i=0;i<62;i++){
      const j=mirror&&i>=8?(i<35?i+27:i-27):i;
      const p=3+j*4;
      tmpA.fromArray(left,a+p);tmpB.fromArray(right,b+p);
      tmpA.slerp(tmpB,u);
      if(mirror){tmpA.y=-tmpA.y;tmpA.z=-tmpA.z;}
      q.bones[i].quaternion.slerp(tmpA,weight);
    }
  }
  function loopPose(q,name,phase,flip=false,weight=1){
    const h=D.moves[name];
    clipPose(q,name,(phase-Math.floor(phase))*(h.n-1)/h.fps,flip,weight);
  }
  // Yerel iskelet uzayında çalış. Oyun motorunun hedeflerine, hızına ve topuna yazma.
  const V=()=>new T.Vector3(), Q=()=>new T.Quaternion(), unitY=new T.Vector3(0,1,0);
  const axis=V(),from=V(),to=V(),pole=V(),joint=V(),arm=V(),limb=V(),goal=V();
  const turnA=Q(),turnB=Q(),parentQ=Q(),adjust=Q(),inv=Q(),endQ=Q(),deltaQ=Q();

  const angleDiff=a=>cl(Math.atan2(Math.sin(a),Math.cos(a)),-1.05,1.05);
  const bell=(v,c,w)=>ss(w,0,Math.abs(v-c));
  function kinematics(q){
    const {P,G,bones,parents}=q;
    for(let i=0;i<62;i++){
      const p=parents[i],b=bones[i];
      P[i].copy(b.position);G[i].copy(b.quaternion);
      if(p>=0){P[i].applyQuaternion(G[p]).add(P[p]);G[i].premultiply(G[p]);}
    }
  }
  // İki parçalı kol/bacak: hedefi erişim küresine kısıtla, dirsek ve diz yönünü koru.
  function reach(q,i,target,weight,leg=false){
    if(weight<.002)return;
    const {P,G,bones,parents}=q,mid=i+2,end=i+4;
    const a=P[i],b=P[mid],c=P[end],la=a.distanceTo(b),lb=b.distanceTo(c);
    // Başlangıç ve hedef farklı bükülme düzlemlerinde olabilir. Kısmi
    // uzanışta iki ayrı eklemi döndürmek yerine bileği tek bir yayda taşı.
    axis.subVectors(target,a);
    if(leg&&weight<1){
      axis.lerp(from.subVectors(c,a),1-weight);
      weight=1;
    }
    const length=axis.length();if(length<.0001)return;
    axis.divideScalar(length);
    const d=cl(length,Math.abs(la-lb)+.022,la+lb-.002);
    const along=(la*la-lb*lb+d*d)/(2*d),height=Math.sqrt(Math.max(0,la*la-along*along));
    const side=i===9||i===29?1:-1;
    pole.subVectors(b,a).addScaledVector(axis,-pole.dot(axis));
    if(leg)arm.set(.09*side,.03,1).applyQuaternion(G[0]);
    else arm.set(side*.58,-.54,-.58).applyQuaternion(G[4]);
    arm.addScaledVector(axis,-arm.dot(axis));
    const bend=pole.length(),guide=arm.length();
    if(bend<.0001)pole.copy(arm);
    else if(leg&&guide>.001){
      // Düz bacakta diz yönü tanımsızlaşır. Kalça öne bakarken dizin
      // arkaya kilitlenmesine izin verme, doğal kıvrımı aşamalı koru.
      const facing=pole.dot(arm)/(bend*guide);
      const bias=ss(.105,.01,bend)*ss(.05,.25,guide);
      const back=ss(.23,-.38,facing)*ss(.08,.32,guide);
      pole.normalize().lerp(arm.normalize(),Math.max(.055,bias,back*.96));
    }else if(!leg)pole.normalize().lerp(arm.normalize(),.18);
    if(pole.lengthSq()<1e-7)return;
    joint.copy(a).addScaledVector(axis,along).addScaledVector(pole.normalize(),height);
    turnA.setFromUnitVectors(from.subVectors(b,a).normalize(),to.subVectors(joint,a).normalize());
    turnB.setFromUnitVectors(from.subVectors(c,b).normalize(),to.copy(a).addScaledVector(axis,d).sub(joint).normalize());
    parentQ.copy(G[parents[i]]).invert();
    adjust.copy(parentQ).multiply(turnA).multiply(G[i]);
    bones[i].quaternion.slerp(adjust,weight);
    parentQ.copy(turnA).multiply(G[mid-1]).invert();
    adjust.copy(parentQ).multiply(turnB).multiply(G[mid]);
    bones[mid].quaternion.slerp(adjust,weight);
    // Bileğin kaynak yönü, üst ve alt parçaların dönüşünden bağımsız kalır.
    endQ.copy(turnB).multiply(G[end-1]).invert().multiply(G[end]);
    bones[end].quaternion.slerp(endQ,weight);
  }
  function localPoint(f,q,world,out){
    return out.copy(world).sub(f.kok.position).applyQuaternion(inv.copy(f.kok.quaternion).invert())
      .divideScalar(f.boy).sub(q.group.position).applyQuaternion(inv.copy(q.group.quaternion).invert()).divideScalar(1.237);
  }
  function worldPoint(f,q,p,out){
    return out.copy(p).multiplyScalar(1.237).applyQuaternion(q.group.quaternion).add(q.group.position)
      .multiplyScalar(f.boy).applyQuaternion(f.kok.quaternion).add(f.kok.position);
  }
  function rotate(b,x,y,z){
    b.quaternion.multiply(deltaQ.setFromEuler(rotEuler.set(x,y,z,'YXZ')));
  }
  const rotEuler=new T.Euler();
  const feet=[29,56], ballLocal=V(),marker=V(),anchor=V(),footPoint=V();
  // Yalnız değişen zinciri yenile. Diz yönlendirmesi, çim teması ve vuruş
  // hedefleri aynı anda çalışırken bir önceki pozun eklemini kullanma.
  function refreshLeg(q,leg){
    const {bones,P,G,parents}=q;
    for(let i=leg;i<leg+6;i++){
      const j=parents[i];
      P[i].copy(bones[i].position).applyQuaternion(G[j]).add(P[j]);
      G[i].copy(G[j]).multiply(bones[i].quaternion);
    }
  }
  function bootFloor(f,q){
    const scale=f.boy*1.237;
    const ground=-(f.kok.position.y+q.group.position.y*f.boy)/scale;
    const p=q.P;
    for(const i of feet){
      const ankle=p[i+4],toe=p[i+5];
      const lift=ground-Math.min(ankle.y-.079,toe.y-.039);
      if(lift<.001)continue;
      goal.copy(ankle);goal.y+=lift;
      reach(q,i,goal,1,true);
      refreshLeg(q,i);
    }
  }
  function feetOnGrass(f,q,dt,freeFoot){
    const moving=dt>0&&dt<.16, pace=Math.hypot(f.hiz.x,f.hiz.z);
    for(let leg=0;leg<2;leg++){
      const i=feet[leg],lock=q.locks[leg];
      const ankle=q.P[i+4],tip=q.P[i+5];
      footPoint.copy(ankle).lerp(tip,.55);
      worldPoint(f,q,footPoint,marker);
      const shift=q.volume?.move;
      if(shift)marker.add(shift);
      const height=Math.min(ankle.y-.078,tip.y-.037);
      // Yere yaklaşırken topuk, ayrılırken ön taban ağırlığı taşır.
      const up=cl((height-(lock.lastHeight??height))/Math.max(.008,dt),-3,3);
      lock.lastHeight=height;
      const down=ss(.092-.021*ss(.2,1,up),.015,height);
      if(!moving||i===freeFoot||down<.05){
        lock.set=false;lock.weight=0;continue;
      }
      // Destek ayağını, itişte topuk kalkana kadar çimdeki ilk basışta tut.
      if(!lock.set){lock.at.copy(marker);lock.set=true;lock.age=0;lock.weight=down*.68;}
      lock.age+=dt;
      const drift=marker.distanceTo(lock.at);
      // Yük aktarımında ayağı bir karede yeni noktaya yapıştırma.
      const pivot=f.kit.event?.tip==='cal';
      const release=Math.max(ss(pivot?.22:.207,.39,drift),ss(.18,.29,lock.age)*ss(.9,3,pace));
      if(release>0)lock.at.lerp(marker,1-Math.exp(-dt*release*23));
      // Parmak ucunda yükselirken ayağın merkezini çime kilitleme.
      if(up>0&&tip.y<ankle.y-.055){
        lock.at.lerp(marker,ss(.055,.18,ankle.y-tip.y)*(1-Math.exp(-dt*19)));
      }
      marker.copy(lock.at);
      if(shift)marker.sub(shift);
      localPoint(f,q,marker,anchor);
      anchor.sub(footPoint);anchor.y=0;
      anchor.clampLength(0,pivot?.176:.135+.052*ss(2,6,pace));
      goal.copy(ankle).add(anchor);goal.y-=cl(height-.008,-.014,.04);
      // İlk yüklenme çabuk, parmak ucundan ayrılma kademeli.
      lock.weight=mix(lock.weight,down,1-Math.exp(-dt*(down>lock.weight?82:42)));
      reach(q,i,goal,lock.weight*.97,true);
    }
  }
  // Çalımın sonundaki destek değişiminde ayağın önceki dünya hızından
  // çok uzaklaşan tek kareleri bastır. Vuruş ve sürüş temasını geciktirme.
  const travelFoot=V(),speedFoot=V(),errorFoot=V();
  function footContinuity(f,q,tick,freeFoot,swingTime){
    const now=f.kareT;
    for(let k=0;k<2;k++){
      const i=feet[k],lock=q.locks[k];
      if(!lock.toe){lock.toe=V();lock.velocity=V();}
      worldPoint(f,q,q.P[i+5],travelFoot);
      const dt=now-lock.sample;
      if(tick&&dt>0&&dt<.074&&Math.abs(tick-dt)<.001){
        speedFoot.subVectors(travelFoot,lock.toe).divideScalar(dt);
        errorFoot.subVectors(speedFoot,lock.velocity);
        const bound=cl(185*dt,3.2,10);
        const hit=i===freeFoot&&q.gait==='surme'?bell(swingTime,0,.066):0;
        const planted=lock.set?ss(.10,.044,travelFoot.y):0;
        const factor=ss(bound,2.85*bound,errorFoot.length())*(1-hit)*(1-.72*planted);
        if(factor>.001){
          speedFoot.addScaledVector(errorFoot,-.61*factor);
          speedFoot.clampLength(0,15.2);
          marker.copy(lock.toe).addScaledVector(speedFoot,dt).sub(travelFoot);
          marker.clampLength(0,.225);
          worldPoint(f,q,q.P[i+4],anchor).add(marker);
          localPoint(f,q,anchor,goal);
          goal.y=Math.max(.08,q.P[i+4].y-q.P[i+5].y+.04,goal.y);
          reach(q,i,goal,1,true);
          refreshLeg(q,i);
          worldPoint(f,q,q.P[i+5],travelFoot);
        }
        lock.velocity.subVectors(travelFoot,lock.toe).divideScalar(dt).clampLength(0,15.2);
      }else if(dt!==0)lock.velocity.set(0,0,0);
      lock.toe.copy(travelFoot);lock.sample=now;
    }
  }
  // Oyun kaydındaki top yoluyla aynı yönde kesme ve tek/çift ayak hareketleri.
  // [klip, hazırlık süresi, takip süresi, öne eğim, yana ağırlık, dönüş]
  const tricks={
    feyk:['cvucut',.38,.30,.08,.22,.22],makas:['cmakas',.55,.32,.14,.16,.23],
    rulet:['cruleta',.79,.65,.1,.14,0],bacak:['pas',.28,.19,.08,.14,.08],
    elastik:['celastik',.39,.34,.16,.14,.19],icecek:['ccek',.41,.31,.11,.18,.3],
    arkadan:['ccek',.48,.38,.14,.22,.52],kacgoc:['surme',.19,.22,.16,.19,.25],
    sombrero:['pas',.31,.32,-.12,.1,.08],tabanla:['ccek',.42,.36,.08,.14,.23],
    sutfeyki:['sut',.42,.15,.09,.22,.4],durkalk:['ccek',.25,.2,.12,.1,.08],
    ciftmakas:['cmakas',.62,.31,.12,.17,.22],terselastik:['celastik',.35,.29,.13,.18,.25],
    vdonus:['ccek',.48,.35,.18,.19,.42],stopdon:['ccek',.54,.39,.15,.19,.58],
    omuzfeyk:['cvucut',.22,.21,.13,.25,.29],sekme:['pas',.19,.24,-.08,.08,.16],
    icdis:['surme',.29,.26,.11,.17,.19],
    kroket:['celastik',.32,.27,.13,.19,.13],topuk:['ccek',.35,.34,.21,.17,.48]
  };
  function skill(f,q,e,u){
    const kind=e.tur, [key,pre,post,bend,lean,twist]=tricks[kind]||tricks.feyk;
    // Motorun yanal vektörü (-uz,ux). Sahanın yerel +X yönü (uz,-ux).
    const dir=-(e.yan||1),span=Math.max(.08,e.T||.65);
    const moment=window.MOTOR.CAL[kind]?.vur||.62,clip=D.moves[key];
    const lost=e.kayip?u-span*moment:-1;
    const recover=ss(0,.24,lost);
    const progress=clamp(lost>0?moment+Math.min(.069,lost*.47):u/span);
    const phase=progress<moment?(progress/moment-1)*pre:(progress-moment)/(1-moment)*post;
    const mixIn=ss(0,.255,progress)*ss(1,.74,progress)*(1-recover), sway=bell(progress,.34,.3)-.8*bell(progress,.79,.23);
    let mirror=dir<0;
    if(['makas','icecek','arkadan','durkalk','tabanla','topuk'].includes(kind))mirror=!mirror;
    let seconds=clip.impact+phase;
    if(kind==='terselastik')mirror=!mirror;
    if(kind==='ciftmakas'){
      // Her ayağın yayı kendi destek bacağı üzerinde tamamlanır.
      seconds=clip.impact+cl((progress-.72)*1.64,-.5,.32);
    }
    if(kind==='sutfeyki')seconds=clip.impact-.4+.32*ss(0,.58,progress)-.14*ss(.58,.93,progress);
    if(key==='surme')seconds=(seconds+.8)%.8;
    if(kind==='ciftmakas'){
      const a=ss(.27,.51,progress),b=clip.impact+cl((progress-.31)*1.64,-.5,.32);
      if(a<1)clipPose(q,key,b,!mirror,mixIn);
      clipPose(q,key,seconds,mirror,a*mixIn);
    }else clipPose(q,key,seconds,mirror,mixIn);
    const hip=q.bones[0], chest=q.bones[4];
    // Önce omuzla yanlış yönü göster, tabanın üstüne yüklen, sonra
    // kalçayı çıkış hattına aç. Dönüş klibinin kendi eksenini koru.
    const rotateMove=kind==='rulet'||kind==='arkadan';
    const feint=kind==='sutfeyki'||kind==='feyk'||kind==='makas';
    const plant=bell(progress,moment-.105,.225)*mixIn;
    const push=bell(progress,Math.min(.86,moment+.155),.205)*mixIn;
    const weightShift=dir*(plant-push*.72)*(rotateMove?.28:1);
    const change=bell(progress,moment-.16,.21)-bell(progress,moment+.08,.22);
    const drop=kind==='kroket'||kind==='elastik'||kind==='icecek';
    const cut=dir*change*mixIn*(drop?1:feint?.71:.26);
    hip.position.x+=cut*.048;
    hip.position.y-=Math.abs(cut)*.023;
    rotate(q.bones[2],Math.abs(cut)*.06,-cut*.135,cut*.142);
    rotate(q.bones[7],0,cut*.16,-cut*.096);
    q.exitLoad=dir*ss(.6,.91,progress)*(rotateMove?.53:1);
    q.exitAt=e.kayip?-Infinity:e.t+span;
    q.exitSide=dir;
    q.exitDrive=cl((window.MOTOR.CAL[kind]?.v||6)/7,.65,1.12);
    // Top kapıldığında vuruş bacağını geri topla. Rakibin ayağındaki topu IK ile kovalama.
    if(lost>=0){
      const brake=bell(lost,.094,.149)*ss(0,.053,lost);
      const leg=dir>0?29:56;
      hip.position.y-=.083*brake;hip.position.z-=.048*brake;
      rotate(q.bones[2],.142*brake,dir*.101*brake,-dir*.083*brake);
      rotate(q.bones[7],-.107*brake,-dir*.157*brake,0);
      rotate(q.bones[leg],-.255*brake,0,dir*.064*brake);
      rotate(q.bones[leg+2],.422*brake,0,0);
      for(const j of [9,36])rotate(q.bones[j],-.16*brake,0,(j===9?1:-1)*.27*brake);
    }
    hip.position.x-=weightShift*.041;
    hip.position.y-=plant*(feint?.048:.029);
    rotate(q.bones[1],.072*push,-.14*weightShift,.112*weightShift);
    rotate(chest,.071*push,weightShift*(feint?.21:.11),weightShift*(feint?.112:.067));
    rotate(q.bones[7],-.05*push,-.19*weightShift,-.18*weightShift);
    for(const j of [9,36]){
      const s=j===9?1:-1;
      rotate(q.bones[j],s*weightShift*.28,weightShift*.11,s*(.15*plant+.16*Math.max(0,s*weightShift)));
      rotate(q.bones[j+2],-.17*plant,0,0);
    }
    hip.position.y-=mixIn*(.045+.028*q.profile.touch);
    hip.position.x+=lean*dir*sway*.38*mixIn;
    rotate(chest,bend*mixIn,-twist*dir*sway,lean*dir*sway);
    rotate(q.bones[7],.09*mixIn,twist*dir*sway*.65,-lean*dir*sway*.67);
    if(kind==='stopdon'||kind==='vdonus'){
      const pull=bell(progress,.52,.31)*(1-recover);
      const pivot=ss(.4,.88,progress)*ss(1,.86,progress)*(1-recover);
      q.group.rotation.y=dir*pivot*(kind==='stopdon'?1.19:.53);
      rotate(hip,.041*pull,.17*dir*pull,0);
      rotate(chest,-.073*pull,-.29*dir*pull,.09*dir*pull);
      hip.position.y-=.038*pull;
    }
    if(kind==='omuzfeyk'||kind==='icdis'||kind==='ciftmakas'){
      const wave=kind==='omuzfeyk'?bell(progress,.32,.26)-.66*bell(progress,.69,.24):
        Math.sin(progress*4*Math.PI)*mixIn;
      const s=wave*dir*(1-recover);
      hip.position.x-=.058*s;hip.position.y-=.025*Math.abs(s);
      rotate(chest,.052*Math.abs(s),.169*s,.214*s);
      rotate(q.bones[7],0,-.13*s,-.17*s);
      rotate(q.bones[9],-.13*s,0,.19*Math.max(0,s));
      rotate(q.bones[36],.13*s,0,.19*Math.min(0,s));
    }
    if(kind==='arkadan'||kind==='topuk')q.group.rotation.y=dir*mixIn*ss(.35,.8,progress)*.7;
    if(kind==='durkalk')rotate(chest,(-.24*bell(progress,.37,.29)+.24*bell(progress,.79,.2))*(1-recover),0,0);
    if(kind==='kacgoc'||kind==='bacak'||kind==='sekme'){
      const launch=ss(moment-.17,moment+.085,progress)*ss(1,.84,progress)*mixIn;
      const spread=dir*launch;
      hip.position.z+=.063*launch;
      rotate(q.bones[2],.134*launch,.06*spread,-.116*spread);
      rotate(q.bones[7],-.123*launch,-.095*spread,.073*spread);
      rotate(q.bones[dir>0?36:9],.318*launch,0,-.203*spread);
    }
    shield(f,q,1-.38*mixIn);
    kinematics(q);
    localPoint(f,q,q.ball,ballLocal);
    if(lost>.044){q.action=kind;return 0;}
    const around=kind==='makas',drag=['arkadan','tabanla','icecek','durkalk'].includes(kind);
    let side=dir,contact=bell(progress,moment,.22);
    let x=0,y=0,z=-.13;
    if(kind==='ciftmakas'){
      if(progress<.754){
        const a=progress<.377?progress/.377:(progress-.377)/.377;
        side=progress<.377?dir:-dir;
        x=side*.274*Math.cos(Math.PI*a);z=.035+.132*Math.sin(Math.PI*a);
        y=.044+.21*Math.sin(Math.PI*a);contact=ss(0,.21,a)*ss(1,.82,a);
      }else{side=dir;x=-dir*.109;contact=bell(progress,.83,.095)}
    }else if(kind==='stopdon'||kind==='vdonus'){
      const back=progress<.634;
      side=back?-dir:dir;
      contact=back?ss(.14,.31,progress)*ss(.64,.52,progress):bell(progress,.74,.119);
      y=back?.134:-.027;z=back?.028:-.095;x=side*(back?.04:.135);
    }else if(kind==='terselastik'){
      side=dir;contact=ss(.18,.32,progress)*ss(.88,.7,progress);
      const arc=ss(.33,.718,progress)*2.28-1.14;
      x=-dir*.15*Math.sin(arc);z=-.148*Math.cos(arc);
    }else if(kind==='icdis'){
      const a=progress<.39,b=progress<.62;
      side=a?-dir:b?dir:-dir;
      contact=bell(progress,a?.235:b?.50:.73,a?.16:.125);x=side*.144;z=-.075;
    }else if(kind==='sekme'){
      contact=bell(progress,.443,.125);y=-.085;z=-.109;x=-.045*dir;
    }else if(kind==='omuzfeyk'){
      side=-dir;contact=bell(progress,.59,.17);x=-.09*dir;
    }else if(around&&progress>.615){
      // Makasta yay çizen ayağın ardından karşı ayak topu boşluğa iter.
      side=dir;
      contact=ss(.615,moment,progress)*ss(.884,moment,progress);
      x=-dir*.105;z=-.13;
    }else if(around){
      const t=ss(.12,.74,progress);
      x=-dir*.285*Math.cos(Math.PI*t);
      y=.028+.195*Math.sin(Math.PI*t);z=.026+.13*Math.sin(Math.PI*t);
      contact=ss(.09,.39,progress)*ss(.615,.485,progress);side=-dir;
    }else if(kind==='kroket'){
      side=progress<.49?-dir:dir;
      contact=bell(progress,progress<.49?.345:moment,progress<.49?.145:.168);
      x=side*.154;z=-.056;
    }else if(drag){
      contact=ss(.2,.43,progress)*ss(.9,.67,progress);
      y=.135;z=.026-.128*ss(.43,.78,progress);
    }else if(kind==='sutfeyki'){
      contact=bell(progress,.62,.22);z=-.16;x=dir*.12;
    }else if(kind==='elastik'){
      contact=ss(.245,.408,progress)*ss(.827,.675,progress);
      const arc=ss(.375,.66,progress)*2.38-1.19;
      x=-dir*.163*Math.sin(arc);z=-.163*Math.cos(arc);side=-dir;
    }else if(kind==='sombrero'){
      y=-.09;z=-.11;contact=bell(progress,.455,.17);
      rotate(chest,-.24*bell(progress,.75,.2),0,0);
      rotate(q.bones[7],-.42*bell(progress,.77,.28),0,0);
    }else if(kind==='topuk'){z=.164;contact=bell(progress,moment,.235);}
    else if(kind==='rulet'){
      const second=progress>.565;
      y=.115;z=-.038;side=second?dir:-dir;
      contact=second?bell(progress,.685,.12)*.76:bell(progress,.41,.155);
    }
    const i=side>0?29:56;
    const amount=contact*mixIn*ss(.044,0,lost);
    const sole=drag||kind==='rulet'||((kind==='stopdon'||kind==='vdonus')&&progress<.634);
    const dragAngle=sole?-.20:kind==='sekme'||kind==='sombrero'?-.14:.072;
    const open=sole?.15:kind==='kroket'||kind==='icdis'?.33:around||kind==='ciftmakas'?.14:.071;
    const snap=kind==='elastik'||kind==='terselastik'?dir*(ss(.37,.69,progress)-.5)*(kind==='elastik'?.59:-.59):0;
    rotate(q.bones[i+4],amount*dragAngle,amount*(side*open+snap),amount*side*(sole?.074:-.056));
    refreshLeg(q,i);
    goal.copy(ballLocal);goal.x+=x;goal.y+=y;goal.z+=z;
    if(kind==='topuk'){
      // Topuk temasında hedef parmak ucu değil, ayakkabının arka yüzü.
      goal.y=cl(ballLocal.y-.016,.102,.31);
      goal.x+=side*.047;
    }else goal.sub(limb.subVectors(q.P[i+5],q.P[i+4]));
    goal.y=Math.max(.085,goal.y);
    // Havadaki veya henüz yetişilmemiş topu bacakla takip edip kopma yaratma.
    const range=q.P[i].distanceTo(goal);
    reach(q,i,goal,amount*ss(1.62,.98,range),true);
    q.action=kind;
    return i;
  }
  const target=V(),handMid=V(),balance=V();
  // Top yaklaşırken ayakları aç, ağırlığı parmak uçlarına ver. Şut yönünü
  // okumak için yalnızca gözlenen top yolunu kullan.
  function keeperSet(f,q,speed,side,strength){
    if(strength<.001)return;
    const ball=localPoint(f,q,q.ball,ballLocal);
    const dist=Math.hypot(ball.x,ball.z);
    const urgent=ss(17,3,dist)*ss(-1,6,q.approach||0);
    const ready=strength*ss(5.2,1.7,speed)*(.21+.48*ss(23,5,dist)+.31*urgent);
    if(ready<.002)return;
    const lateral=cl(side/3,-1,1),aim=cl(ball.x/Math.max(1,dist),-.85,.85);
    const line=q.profile.rol==='cizgi';
    const split=ss(.1,1.25,Math.abs(side))*ss(4.3,1.75,speed);
    // Kısa yan adımda yönü topun gözlenen hızından oku. Şut
    // sonucunu veya kaleci planını hazırlık duruşuna taşıma.
    const step=split*Math.cos((q.shufflePhase??q.phase)*TAU);
    const react=ready*ss(21,5,dist);
    const setAge=f.kareT-(q.setAt??-10);
    const rise=bell(setAge,.053,.053)*react;
    const settle=bell(setAge,.139,.086)*react;
    const lead=(q.readSide||0)*react;
    const sit=ready*((line?.088:.058)+.064*urgent+.02*Math.abs(step));
    const low=ss(1.6,.25,ball.y);
    const close=ss(6.2,1.65,dist)*ready;
    const facing=cl(ball.x/Math.max(.9,ball.z),-.75,.75);
    const high=ss(1.05,2.25,ball.y);
    const sink=sit+.048*settle-.031*rise;
    q.bones[0].position.y-=sink;
    q.bones[0].position.x+=lead*.053;
    rotate(q.bones[1],.044*settle,-lead*.059,-lead*.062);
    rotate(q.bones[4],-.043*rise,lead*.102,0);
    rotate(q.bones[7],-.026*settle,lead*.128,lead*.048);
    q.bones[0].position.x+=ready*(.044*lateral+.033*aim);
    rotate(q.bones[2],.10*ready,aim*.16*ready,-.06*lateral*ready);
    rotate(q.bones[7],-.08*ready-.14*high*ready,aim*.12*ready,.05*lateral*ready);
    rotate(q.bones[3],.077*close,0,-facing*.092*close);
    q.bones[0].position.z+=.057*close;
    kinematics(q);
    for(const i of feet){
      const sign=i===29?1:-1;
      goal.copy(q.P[i+4]);
      goal.x+=sign*((line?.067:.044)+.073*urgent)*ready+sign*.039*close+.024*step;
      goal.z-=sign*lateral*.068*ready;
      goal.x+=sign*.046*settle+.048*lead*Math.max(0,step*sign);
      goal.y=Math.max(.084,goal.y+sink+.034*rise+.057*Math.max(0,sign*step)*strength);
      reach(q,i,goal,ss(3.9,1,speed)*strength,true);
    }
    for(const i of [9,36]){
      const sign=i===9?1:-1;
      goal.copy(q.P[4]);
      goal.x+=sign*(.38+.108*urgent+.072*close)+.06*aim;
      goal.z+=.25+.145*urgent+.068*close;
      goal.x+=.084*lead;
      goal.y+=-.09-low*.185+.213*high+.065*rise-.052*settle;
      goal.z+=.058*settle;
      reach(q,i,goal,.83*ready);
    }
  }
  function gloves(q,at,amount,one,side,flat){
    for(const i of [9,36]){
      const sign=i===9?1:-1,near=sign===side,farHand=one&&!near;
      // Parmaklar topun çevresine yayılır. Tek elle çelmede diğer kol düşüşü karşılar.
      const weight=amount*(farHand?.16:1);
      goal.copy(at);
      if(flat){
        const angle=ss(.135,.39,at.y)*Math.PI*.5;
        goal.y-=sign*side*.133*Math.sin(angle);
        goal.x+=sign*.135*Math.cos(angle);
        goal.y=Math.max(.068,goal.y);
      }else goal.x+=sign*.13;
      goal.z-=.046;
      const mid=i+11;
      limb.subVectors(q.P[mid],q.P[i+4]).clampLength(.06,.104);
      goal.sub(limb);
      reach(q,i,goal,weight);
      for(let j=i+8;j<=i+17;j+=3)rotate(q.bones[j+1],.10*weight,0,0);
    }
  }
  function rollOut(f,q,e,u){
    // Yerden elle oyun başlatma. Bir el topu taşırken öbür kol dengeyi sağlar.
    const {bones:b}=q;
    const load=ss(-.34,-.046,u),release=ss(-.09,.045,u);
    const action=load*ss(.49,.073,u),follow=ss(.014,.185,u)*ss(.49,.205,u);
    const s=e.vb===1?1:-1;
    const sending=s>0?9:36;
    const extend=s>0?56:29;
    loopPose(q,'kbekle',q.phase,false,ss(.5,.11,u));
    b[0].position.y-=.242*action;
    b[0].position.x-=s*.093*action;
    b[0].position.z+=.088*action;
    rotate(b[1],.31*action,s*(.16-.34*release)*action,.075*s*action);
    rotate(b[4],.24*action,s*(.175-.31*release)*action,.083*s*action);
    rotate(b[7],-.32*action,-s*.15*action,0);
    rotate(b[extend],-.27*action,0,0);
    rotate(b[extend+2],.46*action,0,0);
    kinematics(q);
    for(const i of feet){
      goal.copy(q.P[i+4]);
      goal.z+=action*(i===extend?.19:-.18);
      goal.y=.084;
      reach(q,i,goal,ss(.4,.12,u),true);
    }
    localPoint(f,q,q.ball,ballLocal);
    const carry=ss(.095,-.052,u);
    const aim=e.b?meetingPoint(f,q,e,u):ballLocal;
    for(const i of [9,36]){
      const pass=i===sending;
      goal.copy(ballLocal);goal.x+=(i===9?1:-1)*.136;goal.z-=.07;
      if(pass){
        target.copy(aim);
        target.x+=s*.116;target.y=cl(aim.y+.046,.19,.61)+follow*.24;
        target.z+=follow*.28-.125;
        goal.lerp(target,ss(-.12,-.013,u));
      }else{
        target.copy(q.P[i]);target.x-=s*.42;target.y-=.21;target.z-=.13;
        goal.lerp(target,ss(-.108,.092,u));
      }
      goal.sub(limb.subVectors(q.P[i+11],q.P[i+4]).clampLength(0,.102));
      reach(q,i,goal,Math.max(carry,ss(.48,.203,u)));
    }
    q.action='el';
  }
  function keeper(f,q,e,u){
    const tag=e?.tip, dive=tag==='dal', info=dive?e.e:null;
    const kind=info?.tur||(tag==='cik'?'yukari':'gogus');
    const low=kind==='alcak'||kind==='kapan';
    const wide=low||kind==='orta'||kind==='yuksek';
    const air=kind==='yukari', block=kind==='yayil'||kind==='ayak';
    const punch=tag==='cik'&&e.tut===false;
    // Yumruğu kaldırdıktan sonra top merkez çizgiyi geçse de aynı eli kullan.
    const side=punch?(q.punchEvent===e?q.punchSide:Math.sign(localPoint(f,q,q.ball,ballLocal).x)||1):
      Math.sign((info?.z||info?.yn||1)*-Math.sin(f.kok.rotation.y))||1;
    const sr=info?.sr||0, after=u-sr;
    const incoming=ss(-.16,0,u), flight=ss(0,Math.max(.06,sr),u);
    const held=f.elde||!!(info?.tut&&after>=0&&f.kit.possession), catches=!!held||!!(info?.ok||info?.sy)||tag==='tut'||tag==='cik';
    const end=e?e.son-e.t:0, riseAt=sr+(info?.kalk||.5);
    const recovery=wide?ss(riseAt-.115,end-.05,u):0;
    let weight=1,flat=false;
    if(wide){
      const key=low?'kyer':side>0?'kucus_l':'kucus_r';
      const contactTime=low?.745:kind==='yuksek'?.86:.98;
      const fall=low?.21:cl(Math.sqrt(Math.max(.05,(info.h||.92)-.25)/4.9),.26,.46);
      const up=recovery;
      const before=clamp(u/Math.max(.06,sr));
      // Hazırlan, dış ayakla it, topa uzan, omuz üstüne in ve yeniden doğrul.
      let t=u<0?.25*incoming:mix(.25,contactTime,before);
      if(after>0){
        t=mix(contactTime,low?1.11:1.38,clamp(after/fall));
        t+=.34*ss(fall,.67,after);
        t=mix(t,low?4.27:4.54,up);
      }
      weight=ss(-.16,.01,u)*ss(end,end-.265,u);
      flat=after>-.06&&up<.4;
      clipPose(q,key,t,low&&side>0,weight);
      q.action=key;
      const hip=q.bones[0];
      const airborne=flight*(1-ss(.01,fall,after));
      const apex=cl((info.h||.92)/(f.boy*1.237),.22,1.33);
      const drop=clamp(after/fall);
      hip.position.y=mix(hip.position.y,mix(apex,.215,drop*drop),flight*(1-ss(fall,fall+.14,after))*.80);
      const landing=bell(after,fall,.16)*(1-up);
      const coil=bell(u,-.016,.14);
      const push=bell(u,Math.max(.05,sr*.39),Math.max(.1,sr*.45));
      // Dış ayağı yükle, uzaktaki bacağı geride bırak. Omuz önce yere
      // gelsin, sonra alt diz vücudun altına toplansın.
      hip.position.y-=coil*.065;
      hip.position.x+=side*(.039*coil+.057*push);
      rotate(q.bones[1],.091*coil,0,-side*.073*push);
      // Kaleci sıçrama yönündeki ayağını açar. Yere yük bindiğinde
      // diz kırılır, kalça ve omuz aynı anda yataya geçmez.
      const load=bell(u,-.042,.11)*weight;
      const burst=bell(before,.24,.24)*weight;
      const leading=side>0?29:56;
      rotate(q.bones[leading],-.227*load,side*.14*load,side*.105*load);
      rotate(q.bones[leading+2],.386*load,0,0);
      rotate(q.bones[leading+4],-.167*load+.096*burst,0,0);
      rotate(q.bones[2],.046*load,side*.088*burst,-side*.081*burst);
      rotate(q.bones[side>0?9:36],-.183*burst,0,side*.164*burst);
      hip.position.x+=side*(.049*load+.042*burst);
      hip.position.y-=.039*load;
      const brace=bell(up,.46,.39);
      const knee=side>0?29:56;
      rotate(q.bones[knee],-.34*brace,side*.076*brace,0);
      rotate(q.bones[knee+2],.39*brace,0,0);
      rotate(q.bones[4],.106*brace,side*.106*brace,0);
      rotate(q.bones[7],-.19*brace,-side*.15*brace,0);
      rotate(q.bones[3],.13*landing,side*.12*landing,0);
      rotate(q.bones[7],-.095*landing,0,-side*.20*landing);
      const trailing=side>0?56:29;
      rotate(q.bones[trailing],-.2*airborne,0,-side*.10*airborne);
      rotate(q.bones[trailing+2],.3*airborne,0,0);
      // Alt omuz yere değdikten sonra dizler ve kalça da sırayla ağırlığı alır.
      const impact=low?.55:kind==='yuksek'?1:.8;
      const roll=bell(after,fall+.091,.188)*impact*(1-up)*weight;
      const settle=bell(after,fall+.162,.217)*impact*(1-up)*weight;
      hip.position.y-=.042*roll;
      hip.position.x+=side*.053*roll;
      rotate(hip,.053*roll,side*.079*roll,-side*.114*roll);
      rotate(q.bones[trailing],-.22*settle,0,side*.093*roll);
      rotate(q.bones[trailing+2],.36*settle,0,0);
      rotate(q.bones[knee],-.13*roll,0,0);
      rotate(q.bones[knee+2],.23*roll,0,0);
      rotate(q.bones[4],.13*roll,side*(held?.12:-.078)*settle,0);
      rotate(q.bones[7],-.122*roll,-side*.09*settle,0);
      // İlk kurtarıştan sonra gözler serbest topa döner, üstteki bacak
      // ayağı gövdenin altına getirir. Tutulan topta omuzlar kapanır.
      const ground=ss(fall*.64,fall+.055,after)*(1-ss(.49,.99,up))*weight;
      if(ground>.001){
        const loc=localPoint(f,q,q.ball,ballLocal);
        const track=cl(Math.atan2(loc.x,Math.max(.37,loc.z)),-.9,.9)*ground;
        if(held){
          rotate(q.bones[3],.15*ground,0,0);
          rotate(q.bones[7],.071*ground,-.105*side*ground,0);
          rotate(q.bones[trailing],-.26*ground,0,0);
          rotate(q.bones[trailing+2],.35*ground,0,0);
        }else{
          rotate(q.bones[7],-.091*ground,track*.32,side*.088*ground);
          rotate(q.bones[3],.072*ground,track*.11,0);
          const tuck=bell(up,.28,.266);
          rotate(q.bones[trailing],-.24*tuck,side*.092*tuck,0);
          rotate(q.bones[trailing+2],.44*tuck,0,0);
        }
      }
      if(kind==='yuksek')rotate(hip,0,0,side*.24*airborne);
      if(low)q.group.rotation.y=side*weight*.37;
    }else if(air){
      const time=after<0?.92*ss(-Math.max(sr+.14,.34),0,after):.92+after*1.48;
      weight=ss(-Math.max(.14,sr*.36),.015,u)*ss(end,end-.19,u);
      clipPose(q,'kyuksek',time,false,weight);
      const height=info?.y||e?.y||q.ball.y;
      q.bones[0].position.y-=cl((3.05-height)*.38,0,.45)*weight*bell(after,0,.275);
      // İki ayak aynı karede kilitlenmesin. İlk basıştan sonra aksi diz çöker.
      const when=cl(.2+.105*(height-1.65),.18,.37);
      for(const i of [29,56]){
        const land=weight*bell(after,when+((i===29)===(side>0)?0:.069),.144);
        rotate(q.bones[i],-.216*land,0,0);
        rotate(q.bones[i+2],.39*land,0,0);
        rotate(q.bones[i+4],-.144*land,0,0);
        q.bones[0].position.y-=.035*land;
        rotate(q.bones[3],.064*land,0,0);
      }
      if(punch){
        const prep=bell(u,-.145,.165),extend=bell(u,.031,.14);
        rotate(q.bones[3],-.135*prep+.09*extend,side*(.171*prep-.173*extend),0);
        rotate(q.bones[side>0?36:9],.21*extend,0,-side*.27*extend);
      }
      q.action='kyuksek';
    }else{
      const defend=dive?incoming*ss(end,end-.23,u):1;
      loopPose(q,'kbekle',q.phase,false,defend);
      const lowBall=clamp((1.25-(info?.y??q.ball.y))/1.1);
      const press=defend*(dive?ss(-.16,sr,u):1);
      q.bones[0].position.y-=.23*lowBall*press;
      rotate(q.bones[4],.32*lowBall*press,0,-side*.14*press);
      if(block){
        const i=side>0?29:56;
        const j=i===29?56:29,spread=kind==='yayil';
        const lunge=press*ss(-.156,-.013,after)*ss(.39,.081,after);
        rotate(q.bones[i],-(spread?.43:.56)*press,0,(spread?.52:.32)*side*press);
        rotate(q.bones[i+2],-(spread?.36:.51)*press,0,0);
        rotate(q.bones[i+4],-.13*lunge,side*.24*lunge,0);
        rotate(q.bones[j],-.36*lunge,0,-side*(spread?.35:.12)*lunge);
        rotate(q.bones[j+2],.54*lunge,0,0);
        q.bones[0].position.y-=(spread?.104:.057)*lunge;
        rotate(q.bones[3],-.13*lunge,side*.12*lunge,0);
        for(const arm of [9,36])rotate(q.bones[arm],.15*lunge,0,(arm===9?1:-1)*(spread?.54:.24)*lunge);
      }
      q.action=kind;
    }
    if(dive&&u<0)keeperSet(f,q,Math.hypot(f.hiz.x,f.hiz.z),0,1-incoming);
    kinematics(q);
    if(wide&&!held&&recovery>.012&&recovery<.72){
      const arm=q.P[13].y<q.P[40].y?9:36;
      goal.copy(q.P[arm]);
      goal.y=.073;goal.z+=.125;
      goal.x+=arm===9?.109:-.109;
      reach(q,arm,goal,.82*bell(recovery,.33,.31));
      kinematics(q);
    }
    localPoint(f,q,q.ball,ballLocal);
    // Yaklaşan topa bugünkü konumunda uzanmak gövdeyi öne çekiyordu.
    // Son iki örnekten elin buluşacağı noktayı kestir. Temasta gerçek topu kullan.
    if(dive&&after<=0&&after>-.23&&catches){
      if(!q.savePoint)q.savePoint=V();
      target.copy(q.ball).addScaledVector(q.ballSpeed,-after);
      if(q.saveAt!==e.t||q.saveGap< -after||q.saveGap+after>.11)q.savePoint.copy(target);
      else if(q.saveGap+after>.0001){
        const gain=1-Math.exp(-24*(q.saveGap+after));
        q.savePoint.lerp(target,gain);
      }
      q.saveAt=e.t;q.saveGap=-after;
      localPoint(f,q,q.savePoint,target);
      ballLocal.lerp(target,ss(-.225,-.128,after)*ss(0,-.044,after));
    }
    // Top sekince el çelme yönünde kısa bir süre daha uzanır. Avuç,
    // uzaklaşan topu takip etmek yerine omuzla beraber yere yönelir.
    if(after>0&&!held&&dive&&q.saveAt===e.t&&q.saveGap<.105&&after<.17){
      localPoint(f,q,q.savePoint,target);
      const follow=ss(0,.146,after);
      target.x+=side*follow*.089;
      target.y+=follow*(kind==='yuksek'?.118:low?-.025:.041);
      ballLocal.lerp(target,ss(0,.018,after)*ss(.105,.05,q.saveGap));
    }
    const nearBall=ss(2.22,1.12,ballLocal.distanceTo(q.P[4]));
    const pull=nearBall*(held?1:catches?ss(-.186,-.01,after)*ss(.163,.024,after):0);
    const one=!!info?.tek&&!held;
    if(punch){
      // Top elden ayrıldıktan sonra kol, topu izlemek yerine yumruğun
      // hızını kısa süre korur ve gövdeye geri döner.
      const arm=side>0?9:36,w=ss(-.22,-.018,u)*ss(.24,.059,u);
      if(q.punchEvent!==e||u<0){
        q.punchEvent=e;q.punchSide=side;
        if(!q.punchMark)q.punchMark=V();
        q.punchMark.copy(q.ball);
        if(u<0)q.punchMark.addScaledVector(q.ballSpeed,Math.min(.12,-u));
      }
      const finish=ss(-.015,.116,u);
      localPoint(f,q,q.punchMark,goal);
      goal.z+=-.123+.294*finish;
      goal.y+=-.065+.081*finish;
      goal.x+=side*.076*finish;
      reach(q,arm,goal,w);
      for(let j=arm+8;j<=arm+17;j+=3)rotate(q.bones[j+1],.67*w,0,0);
    }else if(pull>0&&!block){
      target.copy(ballLocal);
      // Yakalama noktasındaki küçük açıklığı göğüs ve kalça ile kapat.
      handMid.copy(q.P[20]).lerp(q.P[47],one?(side>0?0:1):.5);
      balance.subVectors(target,handMid);
      balance.y*=wide||air?.68*(1-recovery):0;
      balance.z*=wide?.86:.38;
      if(!wide&&!air)balance.x*=.34;
      balance.clampLength(0,wide?.34:.19).multiplyScalar(pull*(1-recovery*.65));
      if(dive){
        const prev=q.saveBalance||(q.saveBalance=V());
        const dt=f.kareT-q.balanceTime;
        if(q.balanceAt===e.t&&dt>0&&dt<.12){
          // Gövdenin kalan açıklığı kapatması kolların hareketinden daha yavaştır.
          limb.subVectors(balance,prev).clampLength(0,dt*(after<0?3.95:2.7));
          balance.copy(prev).add(limb);
        }
        prev.copy(balance);q.balanceTime=f.kareT;q.balanceAt=e.t;
      }
      q.bones[0].position.add(balance);
      kinematics(q);
      gloves(q,target,pull,one,side,flat);
    }
    // Tek elle çelmede diğer el gövdeyi dengeler ve inişi karşılar.
    // Göğüste tutuşta iki önkol da topu sarar, omuzlar darbeyi emer.
    if(one&&wide&&catches){
      const take=ss(-.24,-.035,after)*ss(.38,.087,after);
      if(take>.001){
        kinematics(q);
        const rear=side>0?36:9;
        goal.copy(q.P[rear]).lerp(q.P[4],.26);
        goal.y=Math.max(.088,goal.y-.116);
        goal.x-=side*.13;goal.z+=.215;
        reach(q,rear,goal,take*.93);
      }
    }
    if(dive&&!wide&&!air&&!block&&held){
      const soften=bell(after,.116,.116);
      rotate(q.bones[3],.088*soften,0,0);
      rotate(q.bones[7],.128*soften,0,0);
      q.bones[0].position.z-=.045*soften;
      kinematics(q);
      gloves(q,ballLocal,soften,false,side,false);
    }
    // Yan yatarken kalça, omuz veya kafa çimin altına geçmesin.
    kinematics(q);
    const p=q.P;
    const minY=Math.min(p[0].y-.125,p[7].y-.106,p[9].y-.07,p[36].y-.07,
      p[31].y-.055,p[58].y-.055,p[33].y-.07,p[60].y-.07,p[34].y-.033,p[61].y-.033,
      p[11].y-.05,p[38].y-.05,p[13].y-.043,p[40].y-.043);
    if(minY<0){
      q.bones[0].position.y-=minY;
      kinematics(q);
    }
    if(!wide&&!air){
      const spread=block?ss(-.124,sr,u)*ss(end,end-.28,u):0;
      for(const i of feet){
        goal.copy(p[i+4]);
        if(block){
          const reaches=(i===29?1:-1)===side;
          const extension=catches?1:ss(.05,.22,after)*.54+.37;
          goal.x+=side*(reaches?.29*extension:-.073)*spread;
          goal.z+=(reaches?.32*extension:-.188)*spread;
          if(catches&&reaches&&nearBall>.35){
            marker.copy(ballLocal);
            marker.z-=info?.sy?.239:.176;
            marker.x=side*cl(side*marker.x,.15,.79);
            goal.lerp(marker,spread*bell(after,0,.153)*nearBall);
          }
        }
        // Ayakla kurtarışta tek bir hedef kullan. Yerden gelen topa
        // uzanırken destek tabanını sabitle, diğer kramponu yüksekliğe uydur.
        const boot=kind==='ayak'&&catches&&(i===29?1:-1)===side;
        const lift=boot?bell(after,.003,.134)*nearBall:0;
        goal.y=.083+lift*cl(ballLocal.y-.14,0,.323);
        reach(q,i,goal,.98,true);
      }
      if(block){
        for(const i of [9,36]){
          const sign=i===9?1:-1;
          goal.copy(p[i]);
          goal.x+=sign*(.47+(side===sign?.094:0));goal.z+=.21;
          goal.y-=side===sign?.27:.087;
          reach(q,i,goal,spread*.91);
        }
      }
    }
    if(wide&&nearBall>.65&&(after>0&&held||low&&pull>.15)){
      kinematics(q);
      localPoint(f,q,q.ball,ballLocal);
      const closeHands=low?bell(after,0,.069)*pull*.79:0;
      gloves(q,ballLocal,Math.max(closeHands,held?.84*ss(0,.16,after):0),one,side,recovery<.47);
    }
    if(block&&nearBall>.25){
      kinematics(q);
      bootClearance(f,q);
    }
    if(wide||air){
      const h=clamp((q.bones[0].position.y-.47)*1.22);
      f.golge.scale.setScalar(1+h*.39);f.golge.material.opacity*=1-.36*h;
    }
  }

  // Omuz temasını iki tarafın mesafesinden çıkar. Kaydın oyuncu merkezleri değişmez.
  function pressure(f,q,players){
    let closest=null,metric=2.35*2.35;
    for(const o of players){
      if(o.takim===f.takim||!o.kok.visible||o.gizli||o.sak||o.poz!=null)continue;
      const d=f.pos.distanceToSquared(o.pos);
      if(d<metric){closest=o;metric=d;}
    }
    const dt=cl((f.kareT-q.pressAt)||0,0,.15);
    const rate=dt?1-Math.exp(-dt*16):1;
    const dx=closest?closest.pos.x-f.pos.x:0,dz=closest?closest.pos.z-f.pos.z:0;
    const a=q.native&&Math.abs(f.kareT-q.lastPose)<.12?q.heading:f.kok.rotation.y, d=Math.sqrt(metric);
    const x=(dx*Math.cos(a)-dz*Math.sin(a))/Math.max(.01,d);
    const z=(dx*Math.sin(a)+dz*Math.cos(a))/Math.max(.01,d);
    const near=ss(1.74,.52,d), hard=ss(.87,.34,d);
    const control=f.kit.possession?1:(closest?.kit?.possession ? .66 : .3);
    q.pressAt=f.kareT;
    q.shield=mix(q.shield||0,x*near*control,rate);
    q.crowd=mix(q.crowd||0,x*hard,rate);
    q.brace=mix(q.brace||0,z*hard,rate);
  }
  function shield(f,q,strength){
    const a=q.shield*strength, b=q.crowd*strength, c=q.brace*strength;
    if(Math.abs(a)+Math.abs(b)+Math.abs(c)<.005)return;
    const owns=f.kit.possession;
    rotate(q.bones[1],-.11*c,-.095*a,.15*b);
    rotate(q.bones[4],-.06*c,(owns?-.28:.16)*a,.085*b);
    rotate(q.bones[7],.035*c,.20*a,-.19*b);
    q.bones[0].position.y-=.039*(Math.abs(a)+.32*Math.abs(c));
    q.bones[0].position.x-=.049*b;
    q.bones[0].position.z-=.053*c;
    for(const i of [9,36]){
      const sign=i===9?1:-1,w=Math.max(0,a*sign);
      rotate(q.bones[i],-.21*w-.09*c,sign*.12*w,sign*w*(owns?.68:.27));
      rotate(q.bones[i+2],-.27*w,sign*.16*w,0);
    }
  }
  function bodyLanguage(f,q,speed,side,dt,amount){
    if(amount<.002)return;
    const p=q.profile,fast=ss(1.5,7.4,speed),fatigue=clamp(f.bitkin||0);
    const t=f.kit.clock||0, seed=p.seed%19;
    const breathing=Math.sin(t*(2.6+fatigue)+seed)*(.009+.014*fatigue)*(1-fast);
    const guard=f.kaleci?1:clamp(f.grd||0)*(1-.88*ss(2.4,5.3,speed));
    const ball=localPoint(f,q,q.ball,ballLocal);
    const dist=Math.hypot(ball.x,ball.z),track=Math.atan2(ball.x,ball.z);
    const next=f.an.find(a=>a.tip==='vur'&&a.t>f.kareT&&a.t-f.kareT<1.15);
    const glance=next?angleDiff(next.aci-q.heading)*bell(next.t-f.kareT,.66,.38):0;
    const scanning=Math.sin(t*1.85+seed)*(.07+.18*p.scan)*(1-ss(.18,.72,fast))+glance*.63;
    // Top arkadan geçerken atan2'nin işaret değiştirdiği karede boyun
    // bir omuzdan ötekine atlamasın. Gözler pas yönüne gövdeden önce döner.
    const look=cl(track,-.95,.95)*(.32+.35*guard)*ss(.18,.56,dist)+scanning*(1-guard);
    if(q.gaze==null||q.gazeTime>f.kareT||f.kareT-q.gazeTime>.25)q.gaze=look;
    const watch=q.gaze+=cl((look-q.gaze)*(1-Math.exp(-dt*16)),-dt*4.2,dt*4.2);
    q.gazeTime=f.kareT;
    const accelerate=cl(f.one||0,-.09,.11);
    const turn=cl(f.egim||0,-.20,.20)*(1-.68*fast);
    const reversing=cl(-(q.drive||0)*10,0,1);
    const load=cl(Math.abs(q.bank||0)*4+reversing,0,1);
    const brace=load*(1-.48*fast)*amount;
    // Frenlemede ağırlığı geriye al ve dizleri yükle. Baş göğüsten önce çıkışa döner.
    q.bones[0].position.z-=.054*brace;
    q.bones[0].position.y-=.038*brace;
    rotate(q.bones[2],p.durus*fast-.08*brace,-.47*q.bank,-.21*q.bank);
    rotate(q.bones[7],-.57*p.durus*fast,.71*q.bank,.19*q.bank);
    for(const leg of feet){
      const s=leg===29?1:-1;
      const bend=brace*(.12-.045*s*cl(q.bank*6,-1,1));
      rotate(q.bones[leg],-bend,0,.028*brace*s);
      rotate(q.bones[leg+2],bend*1.85,0,0);
      rotate(q.bones[leg+4],-bend*.85,0,0);
    }
    const braking=ss(.01,.085,-accelerate);
    const lean=amount*(accelerate+.052*fast*p.pace+.078*fatigue+.048*guard+breathing);
    const spring=.018*fast*Math.cos(q.phase*TAU*2+.43);
    const sprint=ss(4.3,7.8,speed)*(1-.38*fatigue)*(1-guard);
    const launch=ss(.012,.10,q.drive)*ss(.3,3,speed);
    if(!f.kaleci){
      // İlk iki itişte kol daha geniş, yorgunlukta el daha alçak taşınır.
      const delay=.22+.25*p.denge,arc=Math.cos(TAU*q.phase-delay);
      const pump=launch*(.062+.068*p.uzun)+sprint*.028;
      const chase=p.takip?fast*(.7+.3*launch):0;
      const carry=q.gait==='surme'?1:0;
      const stable=(p.denge*.045+p.kisa*.038*carry)*fast;
      rotate(q.bones[1],chase*.047+launch*.025,arc*stable,-q.bank*.19);
      rotate(q.bones[4],-.014*chase,-arc*stable*.81,q.bank*.105);
      rotate(q.bones[7],-.041*chase,0,-q.bank*.076);
      for(const i of [9,36]){
        const sign=i===9?1:-1;
        rotate(q.bones[i],sign*arc*pump*(1-fatigue*.49),sign*.033*chase,sign*stable);
        rotate(q.bones[i+2],-.084*launch-.036*chase+.061*fatigue*fast,0,0);
      }
    }
    // Sprinter öne yüklenir, kısa adım atan oyuncu dizlerini kırar,
    // fizik gücü yüksek oyuncu omuzlarını daha geniş tutar.
    const yakin=q.gait==='surme'?1:.4;
    const atilim=p.sprint*(sprint*.6+launch*.4);
    const alcak=p.kisa*fast*yakin;
    rotate(q.bones[2],.075*atilim+.054*alcak,-.044*Math.cos(q.phase*TAU)*p.agir*fast,0);
    rotate(q.bones[7],-.052*atilim-.038*alcak,0,0);
    q.bones[0].position.y-=.028*alcak;
    const drive=(.014+.019*p.pace+.015*sprint+.021*launch)*fast*(1-.43*fatigue);
    const cycle=Math.cos(q.phase*TAU+.37);
    const shoulder=Math.cos(q.phase*TAU+.17);
    rotate(q.bones[0],accelerate*.34,-cycle*drive,turn*.18+cycle*sprint*.018);
    rotate(q.bones[3],spring,shoulder*drive*1.38,-cycle*sprint*.026);
    rotate(q.bones[2],lean*.55,watch*.14*amount,turn*.48*amount);
    rotate(q.bones[4],lean*.45,watch*.17*amount,turn*.61*amount);
    const checking=q.gait==='surme'?bell(f.kareT-q.swingAt,-.057,.16):0;
    if(!f.kaleci&&q.gait==='surme'&&q.swing){
      const time=f.kareT-q.swingAt;
      const side=q.swing===29?1:-1,shift=bell(time,-.031,.153);
      const cut=angleDiff((q.hitAngle??q.heading)-q.heading);
      const load=shift*(1-.39*sprint);
      q.bones[0].position.x-=side*.034*load;
      q.bones[0].position.y-=.024*load;
      rotate(q.bones[2],.046*load,-side*.072*load,-side*.039*load);
      rotate(q.bones[4],0,cut*.186*shift,side*.072*load);
      rotate(q.bones[7],0,cut*.248*checking,0);
      rotate(q.bones[side>0?36:9],.084*load,0,-side*(.126+.065*Math.abs(cut))*load);
    }
    const lookDown=ss(4,.35,dist)*(.17-.084*sprint+.079*checking);
    rotate(q.bones[7],amount*(lookDown-lean*.5-.14*fast-spring*.68),watch*amount,-turn*.58*amount);
    const shift=cl(side/6,-1,1)*guard;
    q.bones[0].position.x+=amount*(.036*shift+.015*Math.sin(q.phase*TAU)*fast);
    q.bones[0].position.y+=amount*(breathing*.4-.025*guard-.016*fatigue-.048*braking);
    if(guard>.1&&!f.kaleci){
      for(const leg of feet){
        const outward=leg===29?1:-1;
        rotate(q.bones[leg],-.115*guard,0,.063*guard*outward);
        rotate(q.bones[leg+2],.235*guard,0,0);
        rotate(q.bones[leg+4],-.12*guard,0,0);
      }
    }
    for(const i of [9,36]){
      const sign=i===9?1:-1;
      const pumping=sign*shoulder*(.073*sprint+.048*launch+.081*atilim-.031*alcak);
      rotate(q.bones[i],(.04*fast+sign*cycle*drive+pumping)*amount,0,sign*amount*(guard*.14+.075*p.build+.095*fast*p.agir+.08*alcak+.12*Math.abs(turn)+.105*braking));
      rotate(q.bones[i+2],-(.095*fast+.067*sprint+pumping*.55)*amount*(1-fatigue*.4),0,0);
    }
  }
  // Adım sayısını iki kayıtlı dokunuş arasındaki mesafeye uydur.
  // Kısa aralıklarda ayağı değiştir, uzun aralıklarda aynı ayak iki adım sonra gelir.
  function carryPhase(f,q,now,dt,rate){
    const h=D.moves.surme, impact=h.impact*h.fps/(h.n-1)-.5;
    let next=null,recent=null;
    for(const evt of f.an){
      if(evt.tip!=='dok')continue;
      if(evt.t>=now-.0001&&evt.t-now<.64&&(!next||evt.t<next.t))next=evt;
      else if(now-evt.t>0&&now-evt.t<.114&&(!recent||evt.t>recent.t))recent=evt;
    }
    // Canlı kontrolde komut iki görüntü karesinin arasına düşebilir.
    // Önce kaybolan teması tamamla, sonra sonraki adımı planla.
    if(recent&&recent.t>q.touchAt&&recent.t>q.swingAt)next=recent;
    if(next&&next.t!==q.touchAt){
      const gap=next.t-q.touchAt,lead=next.t-now;
      const predicted=q.phase+rate*lead;
      const steps=gap>0&&gap<.72?Math.max(1,Math.round(2*rate*gap)):0;
      let left=steps?Boolean(q.leftFoot^(steps%2)):Math.round(2*(predicted-impact))%2!==0;
      // Motorun seçtiği iki dokunuşun arasındaki rota, kramponun hangi
      // yöne açılacağını belirler. Son dokunuşta oyuncunun kendi hızını kullan.
      let following=null;
      if(next.b)for(const e of f.an){
        if(e.tip==='dok'&&e.b&&e.t>next.t&&e.t-next.t<.68&&(!following||e.t<following.t))following=e;
      }
      const dx=following?following.b[0]-next.b[0]:f.hiz.x;
      const dz=following?following.b[2]-next.b[2]:f.hiz.z;
      q.nextAngle=Math.hypot(dx,dz)>.18?Math.atan2(dx,dz):f.kok.rotation.y;
      q.nextRun=following?Math.hypot(dx,dz):Math.hypot(dx,dz)*.42;
      q.nextLive=!following&&!!next.b;
      if(q.nextLive){q.nextMarkX=next.b[0];q.nextMarkZ=next.b[2];}
      const offset=angleDiff(q.nextAngle-f.kok.rotation.y);
      // Kısa içe kesişte topu karşı ayağın içiyle, genişte dışıyla taşı.
      if(Math.abs(offset)>.45&&lead>.073)left=offset<0;
      if(next.b){
        const x=next.b[0]-f.pos.x-f.hiz.x*lead,z=next.b[2]-f.pos.z-f.hiz.z*lead;
        const lateral=x*Math.cos(f.kok.rotation.y)-z*Math.sin(f.kok.rotation.y);
        if(Math.abs(lateral)>(lead>.27?.48:.25))left=lateral>0;
      }
      q.leftFoot=left;q.touchAt=next.t;
    }
    if(next&&dt&&next.t>now){
      const lead=Math.max(0,next.t-now);
      const offset=impact+(q.leftFoot?.5:0)-(q.phase+lead*rate);
      const error=offset-Math.round(offset);
      const gain=dt/(dt+lead);
      q.phase+=cl(error*gain,-dt*rate*.44,dt*rate*.53);
    }
    // Kaynak klibin iki yarısı simetrik değil. Vuruş ayağına göre yalnızca
    // yaklaşan temasta aynalanmış çevrime yumuşakça geç.
    const lead=q.touchAt-now;
    if(lead>=-.16&&lead<=.17){
      q.swing=q.leftFoot?29:56;
      q.swingAt=q.touchAt;
      q.carryAngle=q.nextAngle;q.carryRun=q.nextRun;
      if(q.lastBootTime!==q.swingAt){
        q.lastBootTime=q.swingAt;
        q.hitAngle=q.nextAngle;
        q.liveMark=q.nextLive;
        q.markX=q.nextMarkX;q.markZ=q.nextMarkZ;
      }
    }
    if(q.liveMark&&now>q.swingAt&&now-q.swingAt<.119&&dt){
      // Canlı maçta bir sonraki top noktası henüz yok. İlk birkaç santimde
      // hız vektörünü koru, çıkış yönü okununca bileği o hatta aç.
      const x=q.ball.x-q.markX,z=q.ball.z-q.markZ,r=Math.hypot(x,z);
      if(r>.045&&r<1.34){
        const a=angleDiff(Math.atan2(x,z)-q.hitAngle);
        q.hitAngle+=a*(1-Math.exp(-dt*25));
      }
    }
  }
  function carryTouch(f,q,time){
    const i=q.swing;
    if(!i||Math.abs(time)>.17)return;
    localPoint(f,q,q.ball,ballLocal);
    const toe=q.P[i+5], ankle=q.P[i+4];
    const contact=ss(-.159,-.012,time)*ss(.122,.015,time)*ss(1.53,.79,ballLocal.length());
    if(contact<.002)return;
    // Ayağın iç kenarı topun arka çeyreğine gelir. Çıkışta bilek öne uzanır.
    const side=i===29?1:-1;
    const through=ss(-.085,.075,time);
    const turn=angleDiff((q.hitAngle??q.carryAngle??f.kok.rotation.y)-q.heading);
    const long=ss(1.62,3.52,q.carryRun||0);
    const cut=cl(turn*.82+q.bank*.79,-.92,.92);
    const inside=cl(-side*cut,-1,1);
    const tight=(1-long)*q.profile.kisa;
    const open=contact*(.94-.17*long+.067*tight);
    rotate(q.bones[i+4],(.048*long-.093*inside)*open,
      (.37*cut-side*.096)*open,side*(.068-.104*inside)*open);
    refreshLeg(q,i);
    goal.copy(ballLocal);
    const across=side*(.067-.023*through-.021*long+.028*tight)-.041*cut;
    const behind=.186-(.069+.042*long-.027*tight)*through;
    // Top ayrılırken ayak onu takip edip uzamasın. Destek dizini çözerek
    // kısa iç yüz kontrolünden sonra kramponu kalçanın altına geri çek.
    const release=ss(.014,.104,time);
    goal.z-=release*(.11+.088*tight);
    goal.x-=release*cut*.094;
    goal.x+=across*Math.cos(cut)-behind*Math.sin(cut);
    goal.z-=behind*Math.cos(cut)+across*Math.sin(cut);
    goal.y=cl(goal.y-.048+.038*through+.023*long+.058*release,.087,.31);
    goal.sub(limb.subVectors(toe,ankle));
    goal.y=cl(goal.y,.09,.34);
    limb.subVectors(goal,ankle).clampLength(0,.48);
    goal.copy(ankle).add(limb);
    reach(q,i,goal,contact*.98,true);
  }
  // Taban veya topukla yön değiştirirken topun içinden geçen kramponu,
  // bilek ve burun arasındaki en yakın noktayı kullanarak yüzeye al.
  const nearestBoot=V(),awayFromBall=V();
  function bootClearance(f,q){
    localPoint(f,q,q.ball,ballLocal);
    if(ballLocal.y>.72||ballLocal.lengthSq()>2.4)return;
    const gap=.205/(1.237*f.boy);
    for(const i of feet){
      const heel=q.P[i+4],toe=q.P[i+5];
      limb.subVectors(toe,heel);
      const t=cl(awayFromBall.subVectors(ballLocal,heel).dot(limb)/Math.max(.0001,limb.lengthSq()),0,1);
      nearestBoot.copy(heel).addScaledVector(limb,t);
      awayFromBall.subVectors(nearestBoot,ballLocal);
      const d=awayFromBall.length();
      if(d>=gap)continue;
      if(awayFromBall.y<0)awayFromBall.y=0;
      if(awayFromBall.lengthSq()<.0004)awayFromBall.set(i===29?.78:-.78,0,-.62);
      goal.copy(heel).addScaledVector(awayFromBall.normalize(),Math.min(gap-d,.115));
      reach(q,i,goal,.96,true);refreshLeg(q,i);
    }
  }
  const receiveAt=V(),receiveOffset=V();
  function meetingPoint(f,q,e,u){
    // Bandın örnek aralığında kalan temas için olay konumunu kullan.
    // Top çoktan uzaklaştığında eli/ayağı topun peşinden çekme.
    receiveAt.fromArray(e.b);
    receiveOffset.subVectors(q.ball,receiveAt).clampLength(0,.23);
    receiveAt.addScaledVector(receiveOffset,bell(u,0,.053));
    return localPoint(f,q,receiveAt,receiveAt);
  }
  function firstTouch(f,q,e,u){
    const at=meetingPoint(f,q,e,u);
    const w=ss(-.16,-.014,u)*ss(.245,.026,u);
    const give=ss(-.018,.145,u),chest=e.tur==='gogus';
    const s=e.i!=null?(e.i?1:-1):Math.sign(at.x)||1;
    const hip=q.bones[0],upper=q.bones[4];
    const shield=e.tur==='sakla',open=e.tur==='dönüş',run=e.tur==='akıt';
    const cushion=(.067+.051*q.profile.touch)*give*(run?.35:shield?1.28:1);
    const turn=ss(-.148,.094,u)*ss(.249,.116,u);
    // Topu saklarken kalçayı rakibe koy, yarım dönüşte önce omzu aç.
    if(open||shield||run){
      const pivot=open?.26:shield?-.18:.073;
      rotate(q.bones[1],(shield?.093:.037)*w,s*pivot*turn,-s*.075*turn);
      rotate(upper,run?.12*w:shield?.146*w:.015*w,s*pivot*(give*2-1)*w,-s*.088*turn);
      rotate(q.bones[7],-.078*w,-s*pivot*w,0);
      if(shield){
        const arm=s>0?36:9;
        rotate(q.bones[arm],-.21*w,-s*.23*w,-s*.37*w);
        hip.position.y-=.045*w;
      }
      if(run)hip.position.z+=.091*turn;
    }
    rotate(upper,(chest?-.23+.31*give:.124)*w,-s*(chest?.12:.24)*w,-s*.067*w);
    rotate(q.bones[7],(chest?.08:.21)*w,s*.22*w,0);
    for(const i of [9,36]){
      const side=i===9?1:-1;
      rotate(q.bones[i],w*(chest?.26:-.17*s*side),0,side*w*(chest?.56:.24));
    }
    hip.position.y-=w*(.064+cushion*.38);
    hip.position.x+=s*w*(chest?.018:.066);
    if(chest){
      kinematics(q);
      const limit=1/(1.237*f.boy);
      receiveOffset.subVectors(at,q.P[4]);
      receiveOffset.z-=.355*limit+cushion;
      receiveOffset.y=cl(receiveOffset.y,-.115,.042);
      receiveOffset.clampLength(0,.37).multiplyScalar(w);
      hip.position.add(receiveOffset);
      kinematics(q);
      return 0;
    }
    const i=s>0?29:56;
    hip.position.z+=cl(at.z*.19,-.075,.1)*w;
    kinematics(q);
    const toe=q.P[i+5], ankle=q.P[i+4];
    // Ayağın içi geliş açısına açılır, temasın ardından topun hızını emer.
    const aim=Math.atan2(at.x,Math.max(.16,at.z));
    rotate(q.bones[i+4],(run?-.06:shield?-.195:-.12)*w,cl(aim*.7+s*(open?.23:shield?-.12:0),-.78,.78)*w,s*.105*w);
    refreshLeg(q,i);
    goal.copy(at);
    goal.x-=Math.sin(aim)*(.16+cushion);
    goal.z-=Math.cos(aim)*(.16+cushion);
    if(run)goal.z+=.132*give;
    if(open||shield)goal.x+=s*give*(open?.11:-.064);
    goal.y=cl(goal.y-.035,.074,.54);
    goal.sub(limb.subVectors(toe,ankle));
    goal.y=Math.max(.085,goal.y);
    reach(q,i,goal,w,true);
    refreshLeg(q,i);
    return i;
  }
  function header(f,q,e,u){
    const weight=bell(u,0,.275);
    if(!weight)return;
    const {bones:b}=q;
    const nod=ss(-.145,.075,u);
    rotate(b[4],(.25*nod-.092)*weight,0,0);
    rotate(b[7],(.38*nod-.161)*weight,0,0);
    if(!e.b)return;
    const at=meetingPoint(f,q,e,u);
    kinematics(q);
    receiveOffset.subVectors(at,q.P[7]);
    const length=receiveOffset.length();
    const reachHead=.335/(1.237*f.boy);
    if(length>.0001)receiveOffset.multiplyScalar((length-reachHead)/length);
    receiveOffset.y=cl(receiveOffset.y,-.23,.18);
    receiveOffset.clampLength(0,.51).multiplyScalar(weight);
    b[0].position.add(receiveOffset);
  }
  function duel(e){
    return e&&(e.tip==='mud'||e.tip==='blok'||e.tip==='omuz'||e.tip==='yem'||
      (e.tip==='sasir'&&e.sv!=='kay'&&e.sv!=='dus'));
  }
  // Eski poz sürücüsüne geçmeden, savunmacının yürüyen bacaklarını doğrudan
  // kullan. Destek dizini kır, serbest ayağı topun kayıtlı kesişimine uzat.
  const duelAim=V(),duelFoot=V();
  function defend(f,q,e,u){
    const {bones:b}=q,tag=e.tip;
    const poke=tag==='mud'||tag==='blok', shoulder=tag==='omuz';
    const length=e.son-e.t,fade=ss(length,Math.max(.01,length-.26),u);
    const trip=tag==='sasir'&&e.sv==='sende';
    const react=tag==='sasir', fooled=tag==='yem';
    if(poke&&e.b)duelAim.fromArray(e.b);
    else if(shoulder&&e.k)duelAim.copy(e.k.pos);
    else duelAim.copy(f.pos).add(duelFoot.set(e.wx||0,0,e.wz||0));
    localPoint(f,q,duelAim,duelAim);
    if(q.opponent!==e){
      q.opponent=e;
      q.defSide=Math.abs(duelAim.x)>.055?Math.sign(duelAim.x):Math.cos(q.phase*TAU)>0?1:-1;
    }
    const s=q.defSide, i=s>0?29:56, other=s>0?56:29;
    const prepare=ss(e.bas-e.t,.012,u);
    const weight=poke?prepare*fade:shoulder?ss(-.05,.085,u)*ss(.61,.16,u):
      fooled?ss(0,length*.72,u):ss(0,.12,u)*fade;
    const wrong=react?ss(0,.27,u):0;
    const sway=s*weight*(react?1-1.6*wrong:1);
    const wobble=trip?Math.sin(u*16)*weight:0;
    const contain=q.profile.rol==='sur',chase=q.profile.rol==='avci';
    const lean=shoulder?(e.gec?-.26:.16):poke?(contain?.095:chase?.218:.145):trip?.30:.216;
    if(poke){
      rotate(b[3],0,s*weight*(contain?.22:chase?-.15:.05),0);
      rotate(b[9],-.11*weight,0,weight*(contain?.22:.12));
      rotate(b[36],-.11*weight,0,-weight*(contain?.22:.12));
    }
    const hip=b[0];
    hip.position.x+=sway*(shoulder?.038:poke?.086:.099);
    hip.position.y-=weight*(shoulder?.045:poke?.112:.084);
    hip.position.z+=weight*(poke?.073:shoulder?0:-.024);
    rotate(b[1],weight*(poke?.12:.045),-.12*sway,-sway*lean*.6);
    rotate(b[4],weight*(poke?.105:trip?.24:.027),sway*(shoulder?.31:.18),-sway*lean*.47+wobble*.12);
    rotate(b[7],-.09*weight,-.21*sway,sway*lean*.83);
    for(const arm of [9,36]){
      const dir=arm===9?1:-1;
      const spread=shoulder?(dir===s?-.21:.34):poke?.37:.52;
      rotate(b[arm],dir*sway*.28-.15*weight,wobble*.14,dir*spread*weight);
      rotate(b[arm+2],-.26*weight,dir*.22*weight,0);
    }
    kinematics(q);
    if(shoulder)return 0;
    const p=q.P;
    if(poke){
      const hasBall=e.b&&Number.isFinite(duelAim.z);
      if(!hasBall)return 0;
      duelFoot.copy(duelAim);
      duelFoot.y=cl(duelFoot.y-.075,.077,tag==='blok'?.6:.3);
      duelFoot.z-=.113;
      duelFoot.x+=s*.052;
      duelFoot.sub(limb.subVectors(p[i+5],p[i+4]));
      duelFoot.x=cl(s*duelFoot.x,.045,.78)*s;
      duelFoot.y=Math.max(.088,duelFoot.y);
      duelFoot.z=cl(duelFoot.z,-.35,.81);
      reach(q,i,duelFoot,weight,true);
    }else{
      // Çalımda ilk adım yanlış tarafa, ikinci adım tekrar koşu hattına.
      duelFoot.copy(p[i+4]);
      duelFoot.x=s*(.37+.063*weight);
      duelFoot.y=.085+.097*bell(u,length*.34,.14)+.08*Math.max(0,wobble);
      duelFoot.z=.09-.12*wrong;
      reach(q,i,duelFoot,weight*.92,true);
      if(react){
        duelFoot.copy(p[other+4]);duelFoot.x-=s*.075;
        duelFoot.z-=.13;duelFoot.y+=.126*wrong;
        reach(q,other,duelFoot,weight*.67,true);refreshLeg(q,other);
      }
    }
    refreshLeg(q,i);
    return i;
  }
  // Duran topa geçilirken banttaki yer değişimini sadece çizimde yan
  // adımlara böl. Yeni şutta, top yaklaşınca ve tekrar sarılınca bırak.
  function keeperReturn(f,q,now,dt,ds,tag,u){
    const yaw=f.kok.rotation.y;
    if(!dt||q.range<5.5||f.elde||tag&&tag!=='dal')q.returnStep=null;
    else if(ds>1.05&&ds<4.1&&tag==='dal'&&u>f.kit.event.e.sr+.48){
      const shift=q.prevPos.clone().sub(f.pos);
      shift.y=0;
      q.returnStep={shift,t:now,span:cl(ds/4.75,.34,.72),yaw:q.lastYaw,
        left:shift.x*Math.cos(q.lastYaw)-shift.z*Math.sin(q.lastYaw)<0};
    }else if(ds>=1.05)q.returnStep=null;
    q.lastYaw=yaw;
  }
  function shuffle(f,q,now){
    const step=q.returnStep;
    const t=clamp((now-step.t)/step.span);
    if(t>=1){q.returnStep=null;return;}
    const travel=ss(0,1,t),still=1-travel;
    const w=ss(.075,.33,t)*ss(.985,.70,t);
    const phase=travel*step.shift.length()/1.47;
    loopPose(q,'yan',phase,step.left,w*.84);
    rotate(q.bones[4],.115*w,0,0);
    for(const i of [9,36])rotate(q.bones[i],-.23*w,0,(i===9?1:-1)*.225*w);
    const delta=step.yaw-f.kok.rotation.y;
    q.group.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*still;
    marker.copy(step.shift).applyQuaternion(inv.copy(f.kok.quaternion).invert());
    q.group.position.addScaledVector(marker,still/f.boy);
    kinematics(q);bootFloor(f,q);
  }
  // Vuruş çevresindeki süreyi değiştirirken klibin gerçek temasını u=0'da
  // bırak. Yumuşak pasın salınımı kısa, sert vuruşun geri çekişi uzundur.
  function strikePose(f,q,e,u,yaw,foot){
    const type=e.tur,shot=e.sut,curve=type==='icfalso',snap=type==='terskose';
    const dip=type==='dusen',skip=type==='sekerek';
    const place=type==='plase'||curve||snap,outside=type==='trivela';
    const low=type==='yer',chip=type==='asirtma'||type==='asir';
    const cross=type==='orta'||type==='korner'||type==='capraz';
    const pass=!shot&&!cross&&!chip,drive=shot&&!place&&!chip;
    const key=shot?'sut':'pas',clip=D.moves[key];
    const left=(foot>=0?foot:e.vb)===1;
    const s=left?1:-1,leg=left?29:56,post=left?56:29;
    const strength=snap?.47:curve?.79:skip?.87:drive?1:cross?.78:place?.63:chip?.51:cl(e.g||.55,.32,.74);
    const start=e.bas-e.t,end=e.son-e.t;
    const plant=ss(pass?-.185:-.22,-.085,u)*ss(drive?.235:.196,.085,u);
    const load=bell(u,drive?-.126:-.095,drive?.18:.142);
    const release=ss(-.052,.112,u);
    const trail=bell(u,drive?.174:.138,drive?.264:.203);
    const body=ss(start,pass?-.081:-.128,u)*ss(end,pass?.092:.164,u);
    const speed=snap?1.16:dip?.99:skip?1.11:curve?.89:pass?.83:chip?.88:place?.94:low?1.03:1.08;
    const time=clip.impact+u*(speed+(drive?.16:.074)*bell(u,0,.109));
    const root=q.group,hip=q.bones[0],sn=Math.sin(yaw),cs=Math.cos(yaw);
    const turn=Math.atan2(Math.sin(e.aci-yaw),Math.cos(e.aci-yaw));
    // Açının +pi / -pi sınırında omuzlar ters yöne dönmesin.
    let aim=turn;
    if(q.kick===e&&q.kickAt<u&&u-q.kickAt<.16){
      aim+=TAU*Math.round((q.kickAim-turn)/TAU);
    }
    q.kick=e;q.kickAim=aim;q.kickAt=u;
    root.rotation.y=aim*body;
    const mirror=left!==(clip.side==='l'),p=clip.hit;
    hit.set((mirror?-1:1)*p[0]*1.237,0,p[2]*1.237+.165/f.boy).applyQuaternion(root.quaternion);
    const dx=(e.b[0]-f.kok.position.x)/f.boy,dz=(e.b[2]-f.kok.position.z)/f.boy;
    const x=dx*cs-dz*sn-hit.x,z=dz*cs+dx*sn-hit.z;
    const align=ss(start,-.085,u)*ss(end,pass?.044:.079,u);
    const amount=align*Math.min(1,1.02/Math.max(.001,Math.hypot(x,z)));
    root.position.set(x*amount,0,z*amount);
    clipPose(q,key,time,mirror,body);
    q.action=key;
    if(body<.001)return;
    const power=body*strength;
    const open=snap?.315:curve?.245:(place||pass) ? .17 : outside ? -.17 : cross ? .105 : .042;
    const lean=dip?.275:skip?.197:snap?.041:curve?.091:low?.21:chip?-.155:cross?-.07:place?.068:.118;
    // Göğüs önce açılır, vuruşla ters omuz öne gelir. Destek tarafındaki
    // kol denge kurar, baş vuruşun hemen ardından topun çıkışını izler.
    const coil=s*power*((curve?.285:dip?.24:.19)*load-(curve?.347:snap?.12:.205)*trail);
    // Maskelemede bakış önce diğer köşede kalır. Sert vuruşta gövde topun üstüne kapanır.
    if(snap)rotate(q.bones[7],0,s*body*.28*ss(.04,-.035,u),0);
    if(curve||dip||skip){
      rotate(q.bones[1],body*(dip?.097:skip?.064:.018)*release,s*body*(curve?.14:.075)*(load-trail),-s*body*plant*(curve?.11:.046));
      rotate(q.bones[left?36:9],-.095*body*release,0,-s*body*plant*(curve?.17:.09));
    }
    rotate(q.bones[2],power*(lean*release-.063*load),coil*.54,s*power*(.046*load-.07*trail));
    rotate(q.bones[4],body*lean*(.47*release-.24*load),coil*.63+s*open*body*.51,
      s*body*((outside?-.105:.058)*plant-.068*trail));
    rotate(q.bones[7],body*(.125*plant-.135*release),-coil*.74-s*open*body*.47,-s*power*.052);
    hip.position.y+=body*(-.037*load-.015*plant+.038*trail*strength)*ss(.01,.098,Math.abs(u));
    hip.position.z+=body*(.054*trail-.035*load)*strength*ss(.01,.087,Math.abs(u));
    for(const i of [9,36]){
      const dir=i===9?1:-1,support=dir!==s;
      rotate(q.bones[i],(support?1:-1)*power*(.22*load-.29*trail),
        -coil*.48,dir*power*(support?.22*load+.108*plant:.11*trail));
      rotate(q.bones[i+2],-.098*power*(load+trail),0,0);
    }
    kinematics(q);
    // Kaynak klipteki ayak içi, dışı ve tarak yönünü vuruşa uyarla.
    // Bilek dönerken ayakkabı ucunun topun içinden geçmesini önle.
    const curl=curve?.294:snap?.247:outside?-.22:place?.165:chip?.106:pass?.105:.018;
    const bend=dip?.164:skip?.136:chip?-.16:low?.115:drive?.058:-.04;
    const touch=bell(u,0,.101);
    footPoint.copy(q.P[leg+5]);
    rotate(q.bones[leg+4],bend*plant,s*curl*plant,s*(outside?.16:-.04)*plant);
    refreshLeg(q,leg);
    goal.copy(q.P[leg+4]).add(footPoint.sub(q.P[leg+5]));
    // Falso ve yükseliş kayıtlı top yolunu değiştirmez. Sadece takip
    // adımındaki kalça, diz ve kramponun bitiş yüksekliğini değiştirir.
    const sweep=ss(0,.128,u)*ss(.40,.18,u);
    goal.x+=s*sweep*(curve?-.234:snap?.064:dip?-.092:outside?.16:place?-.085:cross?-.063:0);
    goal.y+=sweep*(dip?.148:skip?-.157:snap?-.207:curve?.038:low?-.216:chip?.143:pass?-.088:cross?.102:place?-.116:.036);
    goal.z+=sweep*(snap?-.157:skip?.105:curve?-.072:low?.086:drive?.067:pass?-.047:.018);
    goal.y=Math.max(.081,goal.y);
    reach(q,leg,goal,Math.max(touch,sweep),true);
    if(plant<.001)return;
    // Çapa, motorun vuruş noktasından ve modelin boyundan hesaplanır.
    // Destek ayağının ön kısmı yerde kalır, topuk çıkışta dönebilir.
    const lateral=-s*(curve?.574:snap?.48:shot?.515:cross?.635:.659)*f.boy;
    const back=(shot?.269:.327)*f.boy;
    const sa=Math.sin(e.aci),ca=Math.cos(e.aci);
    marker.set(e.b[0]+lateral*ca-back*sa,0,e.b[2]-lateral*sa-back*ca);
    localPoint(f,q,marker,anchor);
    limb.subVectors(q.P[post+5],q.P[post+4]);
    goal.copy(anchor).addScaledVector(limb,-.48);
    goal.y=anchor.y+Math.max(.079,.039-limb.y)+.026*ss(.078,.19,u);
    reach(q,post,goal,plant,true);
  }
  // Kalça koşu hattını, baş ve göğüs oyunu takip eder. Küçük hızlarda
  // savunmacı yana adımlayabilir. Hızlandıkça ayaklar gidiş yönüne açılır.
  const wrapYaw=a=>Math.atan2(Math.sin(a),Math.cos(a));
  function runHeading(f,q,yaw,speed,tick,tag){
    if(f.kaleci||tag&&tag!=='kon')return yaw;
    const path=Math.atan2(f.hiz.x,f.hiz.z);
    let gap=wrapYaw(path-yaw);
    if(Math.abs(gap)>2.85&&q.reverseSide&&tick)gap=q.reverseSide*Math.abs(gap);
    q.reverseSide=Math.sign(gap);
    const weight=ss(1.95,4.35,speed)*(tag==='kon'?.25:1);
    let target=yaw+gap*weight;
    if(!tick||!q.gait)return q.gait&&f.kareT===q.lastPose?q.heading:target;
    // Yaklaşan vuruş için son adımda açıl. Koşu yönü 180 dereceye
    // yakınsa dönüşün iki taraf arasında gidip gelmesini önle.
    for(const a of f.an){
      if((a.tip==='vur'||a.tip==='cal'||a.tip==='kon')&&a.bas>=f.kareT&&a.bas-f.kareT<.24){
        target+=wrapYaw(yaw-target)*ss(.24,0,a.bas-f.kareT);break;
      }
    }
    let delta=wrapYaw(target-q.heading);
    if(Math.abs(delta)>2.78&&Math.abs(q.turnRate)>.8)delta=Math.sign(q.turnRate)*Math.abs(delta);
    // Kısa adımlı oyuncu daha dar döner. Depar sırasında kütleyi
    // hız yönüne bir anda çevirmeden önce dış ayağın itişine zaman tanı.
    const limit=(6.9+.68*q.profile.kisa-.43*q.profile.agir)*(1-.21*ss(4.6,8.6,speed));
    const desired=cl(delta*(14+3*q.profile.kisa),-limit,limit);
    q.turnRate=mix(q.turnRate,desired,1-Math.exp(-tick*46));
    return wrapYaw(q.heading+q.turnRate*tick);
  }
  // Kaynak klipte sol krampon kalçanın altından geçerken ölçülen
  // fazlar. Kesilen geçişte bütün kliplerin o anki payını koru.
  const loops=['dur0','kbekle','yuru','kos','depar','yan','yan','geri','surme'];
  const phaseBias=[0,0,-.01,0,.46,-.03,.47,-.19,.5];
  function strideBlend(q,name,flip,speed,tick,reset){
    const weights=q.strides||(q.strides=new Float32Array(loops.length));
    let a=loops.indexOf(name)+(flip?1:0),b=a,t=0;
    if(name==='yuru'||name==='kos'||name==='depar'){
      a=speed<4?2:3;b=a+1;
      t=a===2?ss(1.46,3.22,speed):ss(4.62,6.86,speed);
    }
    const gain=reset?1:1-Math.exp(-tick*(name==='surme'?29:19));
    let sum=0;
    for(let i=0;i<loops.length;i++){
      const target=i===a?1-t:i===b?t:0;
      const w=weights[i]=mix(weights[i],target,gain);
      if(w<.003)continue;
      sum+=w;
      loopPose(q,loops[i],q.phase+phaseBias[i],i===6,w/sum);
    }
  }
  // Koşu kaydındaki göğüs dönüşü ile kollar aynı karede yön
  // değiştirmesin. Dirsekler omuzları, eller dirsekleri takip eder.
  // Eklem açıları yerel. Ayak, kalça ve top hedefi gecikmez.
  const upperJoints=[1,2,3,4,6,7,8,9,11,13,35,36,38,40];
  const response=[59,56,54,53,59,62,54,46,39,34,54,46,39,34];
  function followArms(q,tick,now){
    const prev=q.upperPose||(q.upperPose=upperJoints.map(Q));
    const follow=tick>0&&tick<.095&&Math.abs(now-q.upperTime-tick)<.001;
    for(let j=0;j<upperJoints.length;j++){
      const joint=q.bones[upperJoints[j]].quaternion;
      if(follow)joint.slerp(prev[j],Math.exp(-tick*response[j]));
      prev[j].copy(joint);
    }
    q.upperTime=now;
  }
  // Serbest bacağı, kayıtlı pozdaki gerçek bilek yüksekliğinden bul.
  // Yerdeki ayağın basışını veya topla buluşacak ayağı yeniden hedefleme.
  function swingPath(q,speed,forward,freeFoot,fatigue){
    const drive=ss(1.95,6.42,speed)*ss(.42,.91,forward);
    if(drive<.002)return;
    const p=q.profile,withBall=q.gait==='surme';
    const acceleration=ss(.004,.083,q.drive);
    const cut=cl(q.bank*5.4,-1,1);
    const stride=(p.uzun-.5)*.19+(withBall?-.051*p.kisa:.035*acceleration);
    for(const i of feet){
      if(i===freeFoot)continue;
      const foot=q.P[i+4],toe=q.P[i+5],hip=q.P[i];
      const air=ss(.025,.162,Math.min(foot.y-.079,toe.y-.039));
      if(air<.008)continue;
      const sign=i===29?1:-1,delta=foot.z-hip.z;
      const back=ss(.03,-.38,delta),front=ss(-.09,.34,delta);
      const flex=.069*p.sprint+.046*acceleration+.025*Number(p.takip)-.041*fatigue;
      goal.copy(foot);
      goal.z+=cl(delta*stride,-.082,.082)+back*flex*.46;
      goal.y+=back*flex+front*(.038*acceleration-.038*p.kisa*Number(withBall));
      goal.x+=sign*(.035*p.denge-.018*p.sprint)+cut*(.028+.027*front);
      goal.y=Math.max(goal.y,.094,foot.y-toe.y+.046);
      reach(q,i,goal,air*drive,true);
      refreshLeg(q,i);
    }
  }
  function motion(f,q){
    const {event:e,elapsed:u,clock,foot,possession,touch}=f.kit;
    const tag=e?.tip||'', speed=Math.hypot(f.hiz.x,f.hiz.z), yaw=f.kok.rotation.y;
    const now=f.kareT>=0?f.kareT:clock,dt=now-q.lastTime;
    q.lastTime=now;
    const tick=dt>0&&dt<.23?dt:0;
    const reset=!q.gait||!(dt>=0&&dt<.23);
    const heading=runHeading(f,q,yaw,speed,tick,tag);
    const forward=(f.hiz.x*Math.sin(heading)+f.hiz.z*Math.cos(heading))/Math.max(.01,speed);
    const side=f.hiz.x*Math.cos(heading)-f.hiz.z*Math.sin(heading);
    if(!(dt>=0&&dt<.23)){
      q.exitAt=-Infinity;q.saveAt=q.balanceAt=null;
      q.punchEvent=null;q.liveMark=false;
      q.returnStep=null;q.cadence=0;q.lastBootTime=null;q.hitAngle=null;
    }
    if(f.kaleci){
      const range=q.ball.distanceTo(f.pos);
      if(!q.lastBall){q.lastBall=q.ball.clone();q.ballSpeed=V();}
      if(tick)q.ballSpeed.subVectors(q.ball,q.lastBall).multiplyScalar(1/tick).clampLength(0,42);
      else if(dt!==0)q.ballSpeed.set(0,0,0);
      q.lastBall.copy(q.ball);
      if(!tick&&dt!==0)q.approach=0;
      else if(tick)q.approach=mix(q.approach||0,cl(((q.range??range)-range)/tick,-16,22),1-Math.exp(-tick*17));
      const lateralBall=(q.ballSpeed.x*Math.cos(yaw)-q.ballSpeed.z*Math.sin(yaw));
      if(reset){
        q.readSide=0;q.setAt=-10;q.shufflePhase=0;q.rush=0;
      }
      if(tick){
        q.shufflePhase=(q.shufflePhase+tick*cl(.61+.53*Math.abs(side),.61,2.29))%1;
        const read=cl(lateralBall/9,-1,1)*ss(28,7,range)*ss(-.5,5,q.approach);
        q.readSide=mix(q.readSide,read,1-Math.exp(-tick*11));
        if(range<24&&range>2.8&&q.approach>6.8&&q.rush<=6.8&&now-q.setAt>.59)q.setAt=now;
        q.rush=q.approach;
      }
      q.range=range;
    }
    const idle=f.kaleci?'kbekle':'dur0';
    const goalkeeping=f.kaleci&&(tag==='dal'||tag==='tut'||tag==='cik'||(!tag&&f.elde));
    let name=idle, flip=false;
    if(!goalkeeping&&(speed>(q.gait===idle?.46:.22)||touch!=null)){
      if(touch!=null&&possession)name='surme';
      else if(forward<-.55)name='geri';
      else if(Math.abs(forward)<.55){name='yan';flip=side>0;}
      else if(possession||touch!=null)name='surme';
      else if(speed<(q.gait==='yuru'?2.35:1.85))name='yuru';
      else if(speed>(q.gait==='depar'?5.9:6.35))name='depar';
      else name='kos';
    }
    const h=D.moves[name];
    if(reset){
      q.phase=(q.profile.seed%103)/103;q.mix=1;
      q.touchAt=q.swingAt=-Infinity;q.swing=0;q.bank=q.drive=0;
      q.speed=speed;q.heading=heading;q.turnRate=0;
    }
    if(name!==q.gait||flip!==q.flip){
      if(q.gait&&tick)q.mix=0;
      else q.mix=1;
      q.gait=name;q.flip=flip;
    }
    const pace=name===idle?1:cl(speed/(1.237*f.boy*h.speed),name==='yuru'?.44:.71,1.54)*
      (1+(.018*(q.profile.touch-q.profile.build)-.028*(f.bitkin||0))*ss(1,5,speed));
    // Gerçek yol üzerinden fazı ilerlet. Koşu ve deparın basan ayağı ters fazda.
    const ds=q.prevPos.distanceTo(f.pos);
    if(f.kaleci&&dt!==0)keeperReturn(f,q,now,tick,ds,tag,u);
    q.prevPos.copy(f.pos);
    const phaseDt=tick&&speed>.75&&ds<1.48&&ds>.002?mix(tick,cl(ds/speed,tick*.6,tick*1.38),.65):tick;
    let cadence=pace*h.fps/(h.n-1);
    if(name==='yuru'||name==='kos'||name==='depar'){
      // Mesafe / çevrim. Klip değiştirilince aynı adım birden hızlanmasın.
      const stepLen=key=>{const c=D.moves[key];return c.speed*(c.n-1)/c.fps};
      const run=mix(stepLen('yuru'),stepLen('kos'),ss(1.46,3.22,speed));
      const path=mix(run,stepLen('depar'),ss(4.62,6.86,speed));
      cadence=cl(speed/(path*1.237*f.boy),.46,2.14);
    }
    if(!f.kaleci&&name!==idle)cadence*=1+q.profile.ritim;
    if(name==='surme'){
      const acik=ss(3.25,6.7,speed);
      const ritim=mix(1.48,1.93,ss(4,8,speed))*(1+q.profile.ritim);
      cadence=mix(cadence,ritim,acik*.74);
      // Top duruyorsa tüm sürüş kaydını sabit bir asgari hızda oynatma.
      cadence*=.14+.86*ss(.12,2.25,speed);
    }
    // Ayak temasını sürdürerek hızlan ve yavaşla. Ağır bir gövdenin
    // adım boyu ile teknik oyuncunun kısa adım frekansı birbirinden ayrılır.
    const rapid=name==='surme'&&touch!=null;
    const desired=cadence*(1+ss(2,6,speed)*(.049*(.5-q.profile.uzun)+.037*q.profile.touch-.023*q.profile.build+.038*q.profile.kisa-.023*q.profile.agir));
    q.cadence=!tick||!q.cadence||name===idle?desired:
      mix(q.cadence,desired,1-Math.exp(-tick*(rapid?29:17)));
    const rate=q.cadence;
    q.phase=(q.phase+phaseDt*rate)%1;
    if(name==='surme')carryPhase(f,q,now,tick,rate);
    else if(now>q.swingAt+.18)q.swing=0;
    if(tick){
      const roll=cl(angleDiff(heading-q.heading)/tick,-3,3)*ss(1,6.5,speed);
      q.bank=mix(q.bank,roll*.061,1-Math.exp(-tick*12));
      q.drive=mix(q.drive,cl((speed-q.speed)/tick,-7,8)*.013,1-Math.exp(-tick*11));
    }
    q.speed=speed;q.heading=heading;
    q.mix=Math.min(1,q.mix+tick/.145);
    strideBlend(q,name,flip,speed,tick,reset);
    const swingTime=now-q.swingAt;
    const carryWeight=ss(.11,2.43,speed);
    const nearTouch=bell(swingTime,0,.155);
    if(name==='surme'&&q.swing===29)loopPose(q,name,q.phase,true,bell(swingTime,0,.18)*q.mix);
    if(name==='surme'&&speed<2.43){
      // Hareket neredeyse durduğunda desteği yere indir, dokunuşu IK tamamlar.
      loopPose(q,'dur0',q.phase,false,(1-carryWeight)*(1-.32*nearTouch)*q.mix);
    }
    if(name==='surme'&&forward>.6){
      // Uzun sürüşte topu öne açınca koşu adımı uzar. Dokunuşa yaklaşınca
      // kısa sürüş klibine dön, ayak seçimini ve temas zamanını koru.
      const gap=1-bell(swingTime,0,.17);
      const reachBall=ss(1.0,2.55,Math.hypot(f.pos.x-q.ball.x,f.pos.z-q.ball.z));
      const stretch=ss(3.38,6.81,speed)*(.17+.83*gap)*q.mix*(.90+reachBall*.25-.10*q.profile.kisa);
      loopPose(q,'kos',q.phase,false,.49*stretch);
      loopPose(q,'depar',q.phase+.46,false,.74*stretch*ss(4.65,7.15,speed));
    }
    const root=q.group;
    let contestFoot=0;
    root.position.set(0,0,0);root.quaternion.identity();
    if(!f.kaleci)root.rotation.y=wrapYaw(heading-yaw);
    // Maç kaydı dünya konumunu taşır. Denemedeki yürüyüş yolunu ikinci kez ekleme.
    if(goalkeeping){
      root.position.y=-f.kok.position.y/f.boy;
      keeper(f,q,e,u);
    }
    else if(tag==='cal')contestFoot=skill(f,q,e,u);
    else if(f.kaleci&&tag==='vur'&&e.el)rollOut(f,q,e,u);
    else if(tag==='vur'&&e.b&&!e.rov&&e.tur!=='vole')strikePose(f,q,e,u,yaw,foot);
    else if(tag==='vur'||tag==='kafa'||tag==='kay'||(tag==='sasir'&&e.sv==='kay')){
      let key,weight,time,mirror;
      if(tag==='kay'||tag==='sasir'){
        key='mkay';
        const t=clamp(u/Math.max(.4,e.son-e.t));
        // Ayağın öne uzanmasından sonra dizin gövdenin altına dönmesine
        // zaman ver. Kayış boyunca hız yönü değişse bile aynı bacak önde.
        if(q.slideEvent!==e){
          q.slideEvent=e;
          q.slideMirror=tag==='sasir'?(e.wx*Math.cos(yaw)-e.wz*Math.sin(yaw))<0:side<0;
        }
        time=t<.31?mix(.63,1.27,t/.31):mix(1.27,3.06,(t-.31)/.69);
        mirror=q.slideMirror;
        weight=ss(0,.14,t)*ss(1,.79,t);
      }else{
        key=tag==='kafa'?'kafa':e.rov?'rovesata':e.tur==='vole'?'vole':e.sut?'sut':'pas';
        const clip=D.moves[key], start=e.bas-e.t,end=e.son-e.t;
        weight=ss(start,start*.4,u)*ss(end,end*.43,u);
        time=clip.impact+u;
        mirror=tag==='vur' && (foot>=0?foot:e.vb)!==(clip.side==='l'?1:0);
        if(tag==='vur'&&e.b&&!e.rov){
          const turn=Math.atan2(Math.sin(e.aci-yaw),Math.cos(e.aci-yaw));
          root.rotation.y=turn*weight;
          // Sadece çizim kökünü taşı. Temas pozunda ayak topun arka yüzüne gelir.
          const p=clip.hit;
          hit.set((mirror?-1:1)*p[0]*1.237,0,p[2]*1.237+.165/f.boy).applyQuaternion(root.quaternion);
          const dx=(e.b[0]-f.kok.position.x)/f.boy,dz=(e.b[2]-f.kok.position.z)/f.boy;
          const x=dx*Math.cos(yaw)-dz*Math.sin(yaw)-hit.x;
          const z=dz*Math.cos(yaw)+dx*Math.sin(yaw)-hit.z;
          const k=weight*Math.min(1,1.02/Math.max(.001,Math.hypot(x,z)));
          root.position.set(x*k,0,z*k);
        }
      }
      clipPose(q,key,time,mirror,weight);
      if(tag==='kafa')header(f,q,e,u);
      q.action=key;
    }else {
      q.action=name;
      if(f.kaleci&&speed<3&&!f.kit.possession)loopPose(q,'kbekle',q.phase,false,.62*ss(3,.2,speed));
      bodyLanguage(f,q,speed,side,tick,1);
      if(f.kaleci&&!possession)keeperSet(f,q,speed,side,1);
      if(!f.kaleci){
        shield(f,q,1);
        const exitAge=now-q.exitAt;
        if(exitAge>=0&&exitAge<.36){
          const thrust=bell(exitAge,.089,.19)*ss(0,.069,exitAge);
          const pivot=q.exitLoad*thrust;
          rotate(q.bones[1],.095*thrust,.105*pivot,-.087*pivot);
          rotate(q.bones[4],.062*thrust,-.088*pivot,-.096*pivot);
          rotate(q.bones[7],-.11*thrust,.106*pivot,.102*pivot);
          q.bones[0].position.y-=.034*thrust;
          // İlk iki adımda dış ayağın itişinden sonra karşı diz öne gelir.
          const lift=bell(exitAge,.174,.157)*(q.exitDrive||1)*ss(.5,4.5,speed);
          const leg=q.exitSide>0?29:56;
          if(leg!==q.swing||Math.abs(swingTime)>.151){
            rotate(q.bones[leg],-.181*lift,0,.045*q.exitSide*lift);
            rotate(q.bones[leg+2],.226*lift,0,0);
          }
          rotate(q.bones[q.exitSide>0?36:9],.19*lift,0,-.105*q.exitSide*lift);
          rotate(q.bones[q.exitSide>0?9:36],-.22*lift,0,.117*q.exitSide*lift);
        }
        const steer=q.bank*(possession?1.08:.88)*(1-.22*ss(.02,.09,-q.drive));
        const braking=Math.max(0,-q.drive);
        rotate(q.bones[1],q.drive*.49,steer*.33,-steer*.46);
        rotate(q.bones[4],q.drive*.45,-steer*.48,-steer*.41);
        rotate(q.bones[7],-q.drive*.61,steer*.74,steer*.62);
        q.bones[0].position.y-=braking*.32+Math.abs(steer)*.09;
        q.bones[0].position.x+=steer*.13;
        for(const i of [9,36]){
          const s=i===9?1:-1;
          rotate(q.bones[i],-braking*.78,steer*.38,s*(braking+.93*Math.max(0,s*steer)));
        }
      }
      if(!tag&&!f.kaleci){
        // Canlı komutta topun çıkacağı kare henüz üretilmedi. Hazırlık
        // aşamasında kalçayı alçalt, vuruş ayağını yükle ve denge kolunu aç.
        const haz=f.hazirlik;
        if(haz){
          const sert=haz.sut||haz.orta,k=ss(sert?.20:.118,.008,haz.kalan);
          const ayak=localPoint(f,q,q.ball,ballLocal).x>=0?29:56;
          const s=ayak===29?1:-1;
          rotate(q.bones[ayak],k*(sert?.34:.19),0,.043*s*k);
          rotate(q.bones[ayak+2],k*(sert?.34:.17),0,0);
          rotate(q.bones[4],-.048*k,.18*s*k,-.068*s*k);
          rotate(q.bones[s>0?36:9],-.15*k,0,-s*.28*k);
          q.bones[0].position.x-=s*.044*k;q.bones[0].position.y-=.036*k;
        }
        followArms(q,reset?0:tick,now);
      }
      if(tag==='kon'&&e.b){
        contestFoot=firstTouch(f,q,e,u);
        if(u>.064&&name==='surme'&&Math.abs(swingTime)<.17){
          carryTouch(f,q,swingTime);
          refreshLeg(q,q.swing);
        }
      }
      else if(duel(e))contestFoot=defend(f,q,e,u);
      else{
        kinematics(q);
        if(name==='surme')carryTouch(f,q,swingTime);
      }
    }
    const special=goalkeeping||!!tag&&!duel(e)&&tag!=='kon'&&tag!=='cal';
    const freeFoot=contestFoot||(name==='surme'&&Math.abs(swingTime)<.16?q.swing:0);
    if(tag==='cal')kinematics(q);
    else if(freeFoot)refreshLeg(q,freeFoot);
    if(!special){
      if(!tag&&!f.kaleci)swingPath(q,speed,forward,freeFoot,clamp(f.bitkin||0));
      feetOnGrass(f,q,tick,freeFoot);
      for(const leg of feet)if(leg!==freeFoot)refreshLeg(q,leg);
    }else{
      for(const lock of q.locks){lock.set=false;lock.weight=0;}
      if(!goalkeeping)kinematics(q);
    }
    if(!goalkeeping&&tag!=='kay'&&!e?.rov)bootFloor(f,q);
    if(!special&&!f.kaleci)footContinuity(f,q,tick,freeFoot,swingTime);
    if(!special&&!f.kaleci&&(tag==='cal'||name==='surme'))bootClearance(f,q);
    if(f.kaleci&&q.returnStep)shuffle(f,q,now);
    f.golge.position.x=root.position.x;f.golge.position.z=root.position.z;
  }
  function sourcePose(f,q){
    const e=f.kit.event;
    const native=f.poz==null&&!f.ucus&&(!f.elde||f.kaleci)&&!f.formasiz&&!f.cok&&!f.uzgun&&!(f.kartT>0)
      &&(!e||duel(e)||['kon','kafa','cal','kay'].includes(e.tip)||(e.tip==='sasir'&&e.sv==='kay')||(f.kaleci&&['dal','tut','cik'].includes(e.tip))||(e.tip==='vur'&&!e.rab&&(!e.el||f.kaleci)));
    if(native!==q.native){
      // Düşme, temas ve sevinçten dönerken aynı karede iskelet değiştirme.
      if(q.native!=null&&f.kareT>=0&&Number.isFinite(f.kareT)&&Math.abs(f.kareT-q.lastPose)<.19){
        q.transition={t:f.kareT,source:q.bones.map(b=>b.quaternion.clone()),hip:q.bones[0].position.clone(),origin:q.group.position.clone(),yaw:q.group.quaternion.clone()};
      }else q.transition=null;
      q.native=native;
      const offsets=native?q.original:q.legacy;
      for(let i=0;i<62;i++){q.bones[i].position.copy(offsets[i]);q.bones[i].quaternion.identity();}
      q.group.quaternion.identity();q.group.position.set(0,0,0);
      f.golge.position.x=f.golge.position.z=0;
      q.gait=null;q.action=null;
    }
    if(native)motion(f,q);
    return native;
  }

  const contact=new T.Vector3(), tilt=new T.Quaternion(), xAxis=new T.Vector3(1,0,0), yAxis=new T.Vector3(0,1,0);
  function pose(f,q,cam) {
    const {group,bones:b,chains,profile:p,materials:m}=q;
    const visible=f.kok.visible;
    const d=cam.position.distanceToSquared(f.kok.position);
    const close=visible&&d<(q.near?.visible?81:64);
    if(close&&!q.near){
      q.hdKit=shirt(f,true);q.hdShort=shirt(f,true,true);
      q.near=layers(f,q,false);
    }
    if(close&&!q.hdKit){q.hdKit=shirt(f,true);q.hdShort=shirt(f,true,true);}
    if(!f.formasiz)m.shirt.map=close?q.hdKit:q.kit;
    m.shorts.map=close?q.hdShort:q.shortKit;
    if(close)q.releaseAt=f.kit.clock+2;
    else if(q.hdKit&&f.kit.clock>q.releaseAt){
      q.hdKit.dispose();q.hdShort.dispose();q.hdKit=q.hdShort=null;
    }
    q.far.visible=!close;if(q.near)q.near.visible=close;
    if(!sourcePose(f,q)){
    group.position.copy(f.gv.position);
    b[0].quaternion.copy(f.gv.quaternion);
    b[0].position.set(0,0,-.052).applyQuaternion(b[0].quaternion);
    const run=clamp(Math.hypot(f.hiz.x,f.hiz.z)/7);
    const free=f.poz==null&&!f.ucus&&!f.uzgun;
    const lean=free?run*(.048*p.pace+.03*p.touch-.019*p.build):0;
    b[4].quaternion.copy(f.ust.quaternion).multiply(tilt.setFromAxisAngle(xAxis,lean));
    b[7].quaternion.copy(f.kafa.quaternion).multiply(tilt.setFromAxisAngle(xAxis,-lean));
    if(free && p.scan) b[7].quaternion.multiply(tilt.setFromAxisAngle(yAxis,
      (.11-.055*run)*p.scan*Math.sin(.43*f.adim+(p.seed%13))));
    for(const {i,key,a,b:lower,ia,ib,ankle} of chains){
      const e=f.E[key];
      b[i].quaternion.copy(e[0].quaternion).multiply(a);
      b[i+2].quaternion.copy(ia).multiply(e[1].quaternion).multiply(lower);
      const end=b[i+4].quaternion;
      end.copy(ib);
      if(e[2]){
        end.multiply(e[2].quaternion);
        // Taban merkezini eski sürücüyle çakıştır. Bilek eğimi değişse de top teması sabit kalır.
        contact.set(0,.082-.0425/1.237,.065/1.237-.067).applyQuaternion(end);
        b[i+4].position.copy(ankle).add(contact);
      }
      else {
        // Avuç içini ön kol yönünde tut, parmakları koşu sırasında hafifçe kapat.
        end.slerp(b[i+1].quaternion,.82);
        const curl=.31+run*.4+(f.kaleci?-.28:0);
        for(let j=i+8;j<=i+17;j+=3){
          b[j].rotation.x=curl*.5; b[j+1].rotation.x=curl*.85;b[j+2].rotation.x=curl*.56;
        }
      }
    }
    }
    q.lastPose=f.kareT;
    if(q.transition){
      const old=q.transition, elapsed=f.kareT-old.t;
      const span=f.kit.event?.tip==='dal'?.075:.115;
      if(elapsed>=span||elapsed<0||!Number.isFinite(elapsed))q.transition=null;
      else {
        const amt=ss(span,0,elapsed);
        for(let i=0;i<b.length;i++)b[i].quaternion.slerp(old.source[i],amt);
        b[0].position.lerp(old.hip,amt);
        group.position.lerp(old.origin,amt);group.quaternion.slerp(old.yaw,amt);
      }
    }
    // Yere iniş, destek eliyle itiş ve ilk koşu adımı. Eski sürücüden
    // aktarılan pozlarda taban yüksekliği yeni ayakkabıyla aynı değil.
    const ev=f.kit.event;
    const fallen=ev&&(ev.tip==='dus'||ev.tip==='kay'||ev.tip==='sasir'&&(ev.sv==='dus'||ev.sv==='kay'));
    if(fallen||q.transition&&q.native&&!f.kaleci){
      kinematics(q);
      if(fallen){
        const ground=-(f.kok.position.y+group.position.y*f.boy)/1.237;
        const brace=ss(.67,.31,q.P[0].y-ground);
        if(brace>.01){
          const i=q.P[13].y<q.P[40].y?9:36;
          const wrist=q.P[i+4];
          goal.copy(wrist);
          goal.y=ground+.058;
          goal.x=mix(wrist.x,q.P[i].x+(i===9?.18:-.18),.44);
          goal.z=mix(wrist.z,q.P[0].z-.08,.35);
          reach(q,i,goal,brace);
        }
      }
      bootFloor(f,q);
    }
    q.updateRig?.();
    m.shirt.emissive.copy(f.m.forma.emissive);
    m.shorts.emissive.copy(f.m.sort.emissive);
    if(!!f.formasiz!==!!q.off) {
      q.off=!!f.formasiz;
      m.shirt.map=q.off?null:q.kit;
      m.shirt.color.copy(q.off?f.m.ten.color:new T.Color(0xffffff));m.shirt.needsUpdate=true;
    }
    // Kutlama aksesuarlarını eski eklemlerden, aynı dünya dönüşümüyle çiz.
    for(const obj of [f.aks,f.bez]){
      if(!obj)continue;
      let proxy=q[obj===f.aks?'acc':'cloth'];
      if(obj.visible){
        if(!proxy){
          proxy=obj.clone();proxy.matrixAutoUpdate=false;
          q[obj===f.aks?'acc':'cloth']=proxy;f.kok.add(proxy);
        }
        obj.updateWorldMatrix(true,false);
        proxy.matrix.copy(f.kok.matrixWorld).invert().multiply(obj.matrixWorld);
        proxy.matrixWorldNeedsUpdate=true;
      }
      if(proxy)proxy.visible=obj.visible;
    }
  }
  // Yalnızca çizim uzayında çöz. Kamera değişse bile aynı gövdeler birbirini iter.
  const bodies=[], bodyBones=[0,4,7,9,36,31,58,34,61,33,60];
  const radii=[.269,.28,.255,.15,.15,.124,.124,.106,.106,.098,.098];
  const correction=V(),avoid=V(),hand=V();
  function gatherBody(f,q){
    if(!q.updateRig)kinematics(q);
    const b=q.volume||(q.volume={f,q,points:bodyBones.map(V),move:V(),base:V()});
    b.base.copy(q.group.position);
    const dt=f.kareT-b.time;
    b.time=f.kareT;
    const hidden=f.gizli||f.sak||f.poz!=null||!(f.kareT>=0);
    if(!(dt>=0&&dt<.2)||hidden)b.move.set(0,0,0);
    if(hidden)return;
    b.move.multiplyScalar(Math.exp(-10*(dt||0)));
    for(let k=0;k<bodyBones.length;k++)worldPoint(f,q,q.P[bodyBones[k]],b.points[k]);
    b.near=false;
    const event=f.kit.event?.tip;
    b.size=cl(f.boy*(f.kit.width||1),.94,1.13);
    b.pinned=f.elde||['dal','tut','cik','vur','kafa','kon'].includes(event);
    b.yield=b.pinned?.014:event==='cal'||f.kit.touch!=null?.10:f.kit.possession?.19:event==='kay'?.36:1;
    b.limit=b.pinned?.10:b.yield<.3?.28:.86;
    b.advance=dt>0&&dt<.2;
    bodies.push(b);
  }
  function separate(a,b,first){
    const A=a.points,B=b.points,ma=a.move,mb=b.move;
    const x=A[0].x-B[0].x+ma.x-mb.x,z=A[0].z-B[0].z+ma.z-mb.z;
    if(x*x+z*z>4.84)return;
    a.near=b.near=true;
    let depth=0,nx=0,nz=0;
    // Bacakların ters yönlere geçmesini gövdeden önce önle. Diz ve
    // ayakkabı temasında küçük payı eklem çözümüne bırak.
    for(let i=0;i<A.length;i++)for(let j=0;j<B.length;j++){
      const dy=A[i].y-B[j].y, r=radii[i]*a.size+radii[j]*b.size;
      if(Math.abs(dy)>=r)continue;
      const dx=A[i].x-B[j].x+ma.x-mb.x,dz=A[i].z-B[j].z+ma.z-mb.z;
      const flat=r*r-dy*dy,dd=dx*dx+dz*dz;
      if(dd>=flat)continue;
      const d=Math.sqrt(dd),push=(Math.sqrt(flat)-d)*(i>=5||j>=5?.66:1);
      if(push<=depth)continue;
      depth=push;nx=dx/(d||1);nz=dz/(d||1);
    }
    // Kesişen koşularda rakibin açık tarafından sıyrıl. Geçişte geri itme.
    const vx=a.f.hiz.x-b.f.hiz.x,vz=a.f.hiz.z-b.f.hiz.z;
    const speed=Math.hypot(vx,vz);
    if(first&&a.advance&&b.advance&&speed>1&&Math.abs(A[0].y-B[0].y)<.52){
      const lead=-(x*vx+z*vz)/(speed*speed),side=(z*vx-x*vz)/speed;
      if(lead>0&&lead<.18&&Math.abs(side)<.59){
        const shift=(.59-Math.abs(side))*ss(.18,.018,lead)*Math.sign(side||1);
        const tx=nx*depth-vz/speed*shift,tz=nz*depth+vx/speed*shift;
        depth=Math.hypot(tx,tz);nx=tx/(depth||1);nz=tz/(depth||1);
      }
    }
    if(depth<.0001)return;
    if(nx*nx+nz*nz<.01){nx=speed?-vz/speed:1;nz=speed?vx/speed:0;}
    const ratio=a.yield/(a.yield+b.yield);
    ma.x+=nx*depth*ratio;ma.z+=nz*depth*ratio;
    mb.x-=nx*depth*(1-ratio);mb.z-=nz*depth*(1-ratio);
    ma.clampLength(0,a.limit);mb.clampLength(0,b.limit);
  }
  const bootPush=V(),kneePush=V(),swingAxis=V(),twistLeg=Q();
  // Dizi kalça-bilek ekseni çevresinde döndür. Basılı ayak aynı yerde ve
  // aynı yönde kalır. Savrulan ayağı ise diğer kramponun üzerinden geçir.
  function clearLegs(b){
    const {q,f,points:p}=b;
    if(!q.native||b.pinned||f.kaleci||f.kit.event?.tip==='kay')return false;
    let changed=false;
    for(let leg=0;leg<2;leg++){
      const i=feet[leg], knee=p[5+leg], toe=p[7+leg];
      bootPush.set(0,0,0);kneePush.set(0,0,0);
      for(const o of bodies){
        if(o===b||o.points[0].distanceToSquared(p[0])>5.2)continue;
        const share=b.yield/(b.yield+o.yield);
        for(let k=5;k<11;k++){
          const other=o.points[k],isKnee=k<7;
          const here=isKnee?knee:toe,delta=isKnee?kneePush:bootPush;
          correction.subVectors(here,other).add(b.move).sub(o.move).add(delta);
          const r=(isKnee?.275:.235)*(b.size+o.size)*.5;
          const d=correction.length();
          if(d<r&&d>.001)delta.addScaledVector(correction,(r-d)*share/d);
        }
      }
      const {P,G,bones,parents}=q;
      if(bootPush.lengthSq()>.00001&&b.yield>.3){
        bootPush.y=Math.max(0,bootPush.y)+.4*ss(.06,.24,toe.y)*bootPush.length();
        bootPush.clampLength(0,.17);
        worldPoint(f,q,P[i+4],marker).add(bootPush);
        localPoint(f,q,marker,goal);
        reach(q,i,goal,.97,true);refreshLeg(q,i);changed=true;
      }
      if(kneePush.lengthSq()<.00001)continue;
      kneePush.applyQuaternion(inv.copy(f.kok.quaternion).invert())
        .applyQuaternion(inv.copy(q.group.quaternion).invert()).divideScalar(1.237*f.boy);
      swingAxis.subVectors(P[i+4],P[i]).normalize();
      limb.subVectors(P[i+2],P[i]).crossVectors(swingAxis,limb);
      const rad=cl(limb.dot(kneePush)/(limb.lengthSq()+.004),-.38,.38);
      if(Math.abs(rad)<.001)continue;
      // Bilek yönünü korumak için üst bacaktaki dönüşü geri al.
      twistLeg.setFromAxisAngle(swingAxis,rad);
      endQ.copy(G[i+4]);
      parentQ.copy(G[parents[i]]).invert();
      bones[i].quaternion.copy(parentQ.multiply(twistLeg).multiply(G[i]));
      refreshLeg(q,i);
      bones[i+4].quaternion.copy(inv.copy(G[i+3]).invert().multiply(endQ));
      changed=true;
    }
    return changed;
  }
  function clearArms(b){
    const {q,f}=b;
    if(!q.native||b.pinned||f.kaleci||f.kit.event?.tip==='kay')return;
    let adjusted=clearLegs(b);
    for(const i of [9,36]){
      worldPoint(f,q,q.P[i+4],hand);
      avoid.set(0,0,0);
      for(const other of bodies){
        if(other===b||other.points[0].distanceToSquared(b.points[0])>4)continue;
        for(let j=0;j<3;j++){
          correction.subVectors(hand,other.points[j]).sub(other.move).add(avoid);
          const d=correction.length(),safe=radii[j]*other.size+.115;
          if(d<safe&&d>.001)avoid.addScaledVector(correction,(safe-d)/d);
        }
      }
      if(avoid.lengthSq()<.00001)continue;
      hand.add(avoid.clampLength(0,.29));localPoint(f,q,hand,goal);
      reach(q,i,goal,.94);adjusted=true;
    }
    if(adjusted)q.updateRig?.();
  }
  const decal=new T.Matrix4(),shadeStart=V(),shadeEnd=V();
  function stamp(mesh,start,end,width,length,strength){
    if(strength<.035||mesh.count>=mesh.instanceMatrix.count)return;
    const angle=Math.atan2(end.x-start.x,end.z-start.z);
    const co=Math.cos(angle),si=Math.sin(angle);
    const w=width*strength,l=length*strength;
    decal.set(co*w,0,si*l,(start.x+end.x)*.5, 0,1,0,.021,
      -si*w,0,co*l,(start.z+end.z)*.5, 0,0,0,1);
    mesh.setMatrixAt(mesh.count++,decal);
  }
  function contactShadow(mesh,b){
    const {f,q}=b;
    if(!mesh||!f.kok.visible)return;
    for(const i of feet){
      worldPoint(f,q,q.P[i+4],shadeStart);
      worldPoint(f,q,q.P[i+5],shadeEnd);
      const h=Math.min(shadeStart.y-.095,shadeEnd.y-.045);
      stamp(mesh,shadeStart,shadeEnd,.37*b.size,.63*b.size,ss(.23,.018,h));
    }
    if(b.points[0].y<.78){
      worldPoint(f,q,q.P[0],shadeStart);
      worldPoint(f,q,q.P[4],shadeEnd);
      stamp(mesh,shadeStart,shadeEnd,.91,1.59,ss(.79,.24,Math.min(shadeStart.y,shadeEnd.y)));
    }
    if(f.kaleci&&b.points[1].y<.8){
      worldPoint(f,q,q.P[4],shadeStart);
      worldPoint(f,q,q.P[7],shadeEnd);
      stamp(mesh,shadeStart,shadeEnd,.64,1.17,ss(.78,.21,shadeEnd.y));
    }
  }
  function resolveBodies(mesh){
    for(let pass=0;pass<5;pass++){
      for(let i=1;i<bodies.length;i++)for(let j=0;j<i;j++)separate(bodies[i],bodies[j],pass===0);
    }
    for(const b of bodies){
      const {q,f,move}=b;
      if(move.lengthSq()<1e-8)move.set(0,0,0);
      correction.copy(move).applyQuaternion(inv.copy(f.kok.quaternion).invert()).divideScalar(f.boy);
      q.group.position.add(correction);
      f.golge.position.x=q.group.position.x;f.golge.position.z=q.group.position.z;
      if(b.near)clearArms(b);
      contactShadow(mesh,b);
    }
    if(mesh&&mesh.count)mesh.instanceMatrix.needsUpdate=true;
    bodies.length=0;
  }
  // Oyuncu_Deneme içindeki topDoku. Beşgen/altıgen yüzler, kıvrımlı
  // şeritler ve kabartma aynı formülden, renkler tarafsız maç paletinden.
  // Yüzlerin teğetleri bir kez hesaplanır. Sonraki maçta tuvalleri kullan.
  let ballMaps;
  function matchBall(){
    if(!ballMaps){
      const W=768,H=384,phi=(1+Math.sqrt(5))/2;
      const normals=[],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
      const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
      const norm=p=>{const d=Math.hypot(...p);return p.map(x=>x/d);};
      for(const a of [-1,1])for(const b of [-phi,phi]){
        normals.push(norm([0,a,b]),norm([a,b,0]),norm([b,0,a]));
      }
      for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++){
        const a=normals[i],b=normals[j],c=normals[k];
        if(dot(a,b)>.4&&dot(b,c)>.4&&dot(a,c)>.4)
          normals.push(norm(a.map((v,l)=>v+b[l]+c[l])));
      }
      const all=normals.map((_,i)=>i);
      const faces=normals.map(n=>{
        const e=norm(cross(Math.abs(n[1])>.9?[1,0,0]:[0,1,0],n));
        return {e,g:cross(n,e),adjacent:all.filter(i=>dot(normals[i],n)>.55)};
      });
      const [canvas,ctx]=tuval(W,H),image=ctx.createImageData(W,H);
      const height=new Float32Array(W*H),random=rnd(4);
      const white=[246,246,244],ink=[15,32,71],blue=[24,99,215],accent=[249,192,41];
      const p=[0,0,0];
      for(let j=0;j<H;j++){
        const b=(j+.5)/H*Math.PI,sin=Math.sin(b);
        p[1]=Math.cos(b);
        let face=0;
        for(let i=0;i<W;i++){
          const a=(i+.5)/W*TAU;
          p[0]=sin*Math.sin(a);p[2]=sin*Math.cos(a);
          let best=-9,next=-9;
          for(let step=0;step<3;step++){
            const start=face,options=i||step?faces[start].adjacent:all;
            best=next=-9;
            for(const id of options){
              const d=dot(normals[id],p)-(id<12?.0235:0);
              if(d>best){next=best;best=d;face=id;}else if(d>next)next=d;
            }
            if(face===start)break;
          }
          const x=dot(p,faces[face].e),z=dot(p,faces[face].g);
          const r=Math.sqrt(x*x+z*z),th=Math.atan2(z,x);
          const edge=best-next,index=j*W+i,shade=.55+.45*ss(0,.01,edge);
          height[index]=ss(0,.014,edge)+random()*.05;
          let color=white;
          if(face<12){
            const w=Math.sin(th*5+r*16);
            color=Math.abs(w)<.16?accent:r<.1?white:w>0?ink:blue;
          }else if(r>.12){
            const w=Math.sin(th*3-r*9+face);
            color=w>.72?ink:w>.55?accent:white;
          }
          for(let c=0;c<3;c++)image.data[index*4+c]=color[c]*shade;
          image.data[index*4+3]=255;
        }
      }
      ctx.putImageData(image,0,0);
      ballMaps=[canvas,kabart(height,W,H,1.6)];
    }
    const map=texture(ballMaps[0]),normalMap=texture(ballMaps[1]);
    map.encoding=T.sRGBEncoding;
    return new T.MeshPhysicalMaterial({map,normalMap,roughness:.38,metalness:0,
      clearcoat:.35,clearcoatRoughness:.35,normalScale:new T.Vector2(.83,.83)});
  }
  const active=new Map();
  function drop(f){
    const q=active.get(f);active.delete(f);
    if(!q)return;
    f.g.visible=true;f.kok.remove(q.group);
    if(q.acc)f.kok.remove(q.acc);if(q.cloth)f.kok.remove(q.cloth);
    q.joints?.dispose();
    if(q.skeleton.dispose)q.skeleton.dispose();else q.skeleton.boneTexture?.dispose();q.kit.dispose();q.hdKit?.dispose();q.hdShort?.dispose();q.shortKit.dispose();q.sockKit.dispose();
    q.privateGeo.forEach(g=>g.dispose());Object.values(q.materials).forEach(m=>m.dispose());
    if(!active.size){cache.forEach(g=>g.dispose());cache.clear(); for(const t of [skin,eyes,relief,fiber,strands,stubble,fuzz,pores])t?.dispose();}
  }
  window.TGModel={
    matchBall,
    draw(players,camera,renderer,ball,footShadows){
      if(!buffer)return;
      for(const f of players){
        if(!f.kit || f.kit.failed)continue;
        try{
          if(!active.has(f))active.set(f,build(f,renderer));
          const q=active.get(f);
          if(q.volume)q.group.position.copy(q.volume.base);
          q.ball=ball||f.pos;
          if(!f.kaleci)pressure(f,q,players);
          pose(f,q,camera);
          gatherBody(f,q);
        }catch(e){
          drop(f);f.kit.failed=true;f.g.visible=true;
          console.warn('Oyuncu için standart model kullanıldı.',e);
        }
      }
      resolveBodies(footShadows);
    },
    clear(players){players.forEach(drop);}
  };
})();
