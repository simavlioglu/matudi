/* Gelgit Limanı · Islak Parkur'un doğrudan açılan Atölye yarışı.
   Konumlar metre, s ileri mesafe. Geometri ve hareket aynı saatten üretilir. */
(function(G) {
'use strict';
const {PK, THREE:T} = G, P=PK.parkur, D=PK.D, M=PK.OYUN.parkur, B=PK.B, E=PK.eul;
const {sin,cos,PI,abs}=Math, {kis,lerp}=PK;
const lac='#123553', mavi='#166489', su='#00b8b5', nane='#69ffca', krem='#fff2cf',
  nar='#ee4937', bal='#ffb419', tomruk='#854637', ahsap='#d78850', cam='#164560';
const pal=[nar,bal,su,mavi,'#7658b0'], bayrak=[krem,nar,bal,su,krem];
const yat=E(0,0,PI/2), duz=E(PI/2,0,0), yuk=new T.Vector3(0,1,0);
const tohum=P.tohum, harita=P.harita, ortam=M.ortamSec, klasik=M.kurallar;
// Normal tohumlar en fazla 1 900 099 999. Yalnız kurucu parkuru seçer.
// Parti Kupası ve Parti > Tek Oyun mevcut dönüşümlü havuzu korur.
const LIMAN=2000000001;
// Üç parkur × iki final. Yeniden oyna ve yeni odalar aynı kurucu sayacını kullanır.
let tur=1;
P.tohum=t=>{
  if(PK.ST?.mod!=='tek'||!G.location||new URLSearchParams(G.location.search).get('oyun')!=='parkur')return tohum(t);
  try{
    const n=Number(G.localStorage.getItem('bv_kiyi_sira'));
    if(Number.isInteger(n)&&n>=1&&n<=6)tur=n;
    G.localStorage.setItem('bv_kiyi_sira',String(tur%6+1));
  }catch{}
  const id=LIMAN+tur%6;tur=tur%6+1;return id;
};
if(PK.ORTAM)PK.ORTAM.liman={...PK.ORTAM.aksam,sis:'#afcddd',sisA:14,sisB:88,gI:2.18,gokI:.72,yer:'#997464',gunes:'#ffe4b5'};
const bolge=t=>t>=LIMAN&&t<LIMAN+6?rotalar[t-LIMAN]:null;
M.ortamSec=t=>bolge(t)?.ortam||ortam(t);
M.rekorId=t=>bolge(t)?.rekor||(PK.ST?.mod==='pm'?(klasikFener()?'uzun_fener':'uzun_parkur'):'parkur');
P.harita=O=>{
  const H=bolge(O.tohum);
  if(!H){
    const klasikHarita=harita(O);
    if(!klasikFener())return klasikHarita;
    return {...klasikHarita,final:'fener',kare(O,m){m.final.kare(O)}};
  }
  P.renk(H.pal);return H;
};
const kartlar=[
 {b:'Gelgit Limanı',y:'Solda iskeleden koş. Sağda Shift ile hızlan, yüklerin ucundan zıpla.',ciz(c,w,h,t){
   const q=PK.ciz;
   q.k(c,w*.09,h*.57,w*.82,24,8,lac);
   for(let i=0;i<3;i++) q.k(c,w*(.52+i*.14),h*.51+sin(t*3+i)*7, w*.12,20,4,bal);
   q.k(c,w*.08,h*.5,w*.4,10,4,su);q.ayi(c,w*.26,h*.49,1,nar,'kos',t);
 }},
 {...klasik[1],y:'Suya düşersen son iskeleden devam et. İlk arkadaşın bitirince son 20 saniye başlar.'},
 {...klasik[2],b:'İskelede eşya kap',y:'Kutuyu al, E ile kullan. Dönüşlerde yeşil oklar güvenli yolu gösterir.'},
 {b:'Son Vapur',y:'Vapura atla. Güvertede altın zilin altındaki halkaya basarak bitir.',ciz(c,w,h,t){
   const q=PK.ciz,x=w*.5+sin(t*1.8)*w*.16,y=h*.73;
   q.k(c,x-w*.31,y,w*.62,26,12,nar);q.k(c,x-w*.25,y-12,w*.5,13,5,krem);
   q.k(c,x+12,y-60,12,50,4,lac);q.y(c,x+12,y-59,15,bal);q.k(c,x-7,y-52,38,6,3,bal);
   q.ayi(c,x-28,y-15-abs(sin(t*3))*16,.9,su,'zipla',t);
 }}
];
function klasikFener(){
  const S=PK.ST;
  return S?.mod==='pm'&&S.pm?.finaller?.[S.tur]==='fener';
}
Object.defineProperty(M,'kurallar',{get(){
  const H=bolge(PK.ST?.tohum);
  if(H)return H.kartlar;
  return klasikFener()?[...klasik.slice(0,3),fenerKart]:klasik;
},configurable:true});

// Yalnız görsel ayrıntılar tek ağda birleşir. Yürünebilir yüzeyler tek kutudur.
function kut(g,w,h,l,x,y,z,c,r=.035,q) {
  g.kutu([w,h,l],c,{p:[x,y,z],r,q,pz:.58});
}
function ok(g,x,z,c,aci=0,y=.025,ol=1){
  for(const i of [-1,1])kut(g,.69*ol,.024,.17*ol,x+i*.27*ol*cos(aci),y,z-i*.27*ol*sin(aci),c,0,E(0,aci-i*.62,0));
}
function tahta(p,x,z,w,l,c,renk,ust=0){
  p.kutu([w,.82,l],tomruk,{p:[x,ust-.41,z],r:.095});
  const g=p.y;if(!g)return;
  const n=Math.ceil(l/.62),d=l/n;
  for(let i=0;i<n;i++)kut(g,w,.14,d-.017,x,ust-.055,z-l/2+d*(i+.5),i%3===0?'#edac70':c,.025);
  for(const i of [-1,1]){
    kut(g,.16,.13,l,x+i*(w/2-.11),ust-.03,z,renk);
    kut(g,.12,.32,l,x+i*w/2,ust-.41,z,lac);
    for(const j of [-1,1])g.sil(.145,1.43,tomruk,{p:[x+i*(w/2-.18),ust-.68,z+j*(l/2-.2)],seg:10});
  }
}
function simit(g,x,y,z,r){
  g.halka(r,r*.29,nar,{p:[x,y,z],seg:24});
  for(let j=0;j<4;j++)kut(g,r*.54,r*.61,r*.6,x+r*sin(j*PI/2),y+r*cos(j*PI/2),z,krem,.04);
}
function iskele(A,m,s,l,i){
  const p=A.sabit(s),g=p.y;
  if(m.har.zemin)m.har.zemin(p,0,l/2,8,l);else tahta(p,0,-l/2,8,l,ahsap,i?su:krem);
  if(i && i<m.har.etaplar.length)for(const x of [-2.3,0,2.3])m.kutuYer.push([x,-s-l*.57]);
  if(g){
    if(i===m.har.etaplar.length&&m.har.final==='vapur'){
      kut(g,7.82,.03,.75,0,.035,-l+.62,lac,0);
      for(let k=-6;k<=6;k++)kut(g,.29,.02,.74,k*.59,.06,-l+.62,bal,0,E(0,-.34,0));
    }
    const z=i?-l*.53:-l+.92;
    for(const j of [-1,1]){
      const x=4.16*j;
      g.sil(.17,3.72,lac,{p:[x,.61,z],seg:12});
      g.sil(.22,.46,krem,{p:[x,2.24,z],isi:.68,seg:12});
      if(i===m.har.etaplar.length&&m.har.final==='vapur'){
        // Soldaki tek, sağdaki çift ışık. Renk ayırmadan yanaşma yönü okunur.
        const y=new PK.Yapi();
        for(let l=0;l<(j<0?1:2);l++)y.halka(.31,.07,nane,{p:[0,l*.58,0],isi:1.5,seg:16});
        const a=y.mesh({golge:false});a.position.set(x,2.23,z+.23);p.g.add(a);
        (m.sinyal||(m.sinyal=[])).push({a,j});
      }
      g.sil([.08,.32],.23,nar,{p:[x,2.58,z],seg:12});
      simit(g,x,1,z+.17,.36);
      for(let k=0;k<4;k++)kut(g,.68,.02,.19,j*(.54+k*.93),.032,z,i?nane:krem,.005);
    }
    if(!i)for(const j of [-1,0,1])ok(g,j*2.3,-6.6,krem,0,.04,1.35);
  }
  p.bitir();
}
function sandik(g,x,y,z,c,w,h,l){
  kut(g,w,h,l,x,y,z,c,.09);
  for(const j of [-1,1]){
    kut(g,.11,h+.025,l+.03,x+j*w*.33,y,z,krem,.014);
    kut(g,w+.02,.09,l+.025,x,y+j*h*.41,z,lac,.01);
  }
  kut(g,w*.32,h*.3,.02,x,y,z+l*.5,krem,0);
}
function hedef(O,p,x,s){B.git(p,x,-s,1,O)}
const vinc={id:'vinc',ad:'Yük rıhtımı',L:15,kur(A,s){
  const p=A.sabit(s);
  tahta(p,0,-7.5,7.8,15,ahsap,nane);
  const kol=[4.7,11].map((d,i)=>{
    const k=A.kin(s+d), x=t=>2.2*sin(1.32*t+i*PI);
    k.kutu([2.25,1.8,1.34],null,{p:[0,.9,0],zem:{vur:.64}});
    if(k.y){
      sandik(k.y,0,.9,0,i?mavi:nar,2.25,1.8,1.34);
      for(const j of [-1,1])k.y.sil(.035,4.4,lac,{p:[j*.8,4,0],seg:6});
      kut(k.y,2.25,.35,.7,0,6.27,0,bal);
      for(let j=-6;j<=6;j++)kut(p.y,.28,.02,1.65,j*.56,.035,-d,bal,0,E(0,.25,0));
      for(const j of [-1,1]){
        kut(p.y,.43,7.9,.54,j*5.3,2.74,-d,bal);
        kut(p.y,.6,1.25,.7,j*5.3,-.35,-d,lac);
        kut(p.y,.33,3.1,.42,j*4.39,5.44,-d,bal,.05,E(0,0,j*.72));
      }
      kut(p.y,11.5,.46,.58,0,6.68,-d,bal);
      kut(p.y,10,.1,.52,0,6.45,-d,lac);
    }
    k.bitir();k.isinla(x(0),0,-s-d);return {k,x,d};
  });
  p.bitir();
  return {vincler:kol,adim(t){for(const a of kol)a.k.yer(a.x(t),0,-s-a.d)},
    bot(O,b,l){
      const a=kol.find(q=>q.d>l-1.1);
      if(!a)return hedef(O,b,b.i%2?-2:2,s+18);
      const dx=a.x(O.t+Math.max(0,a.d-l)/5);
      hedef(O,b,dx>0?-2.45:2.45,s+Math.min(a.d+2.2,l+2.55));
    }};
}};
// İki yolun uzunluğunu ortak ilerlemeye çevir. Sol iskele dönüşlerinde
// z sabit kaldığından x boyunca alınan yolu da hesaba kat.
function ilerleme(m,v){
  const k=m.mods[1],s=-v.z,l=s-k.s;
  if(l<=0||l>=k.L||v.x>=0)return s;
  const kayma=kis(-v.x-2,0,6.8);
  const d=l+(l<10.5?kayma:13.6-kayma);
  return k.s+d*k.L/(k.L+13.6);
}
const ayrim={id:'ayrim',ad:'Çifte iskele',L:21,kur(A,s){
  // Sol yol kesintisiz, iki dirsekli. Sağ yol üç ayrı hareketli yük.
  const p=A.sabit(s);
  const yol=[[-2,2,3.6,4],[-5.35,5.7,10.3,3.4],[-8.8,10.5,3.4,6.2],[-5.35,15.3,10.3,3.4],[-2,19,3.6,4]];
  for(const [x,z,w,l] of yol)tahta(p,x,-z,w,l,ahsap,nane);
  if(p.y) {
    for(const [x,z,a] of [[-2,1,0],[-3,5.6,PI/2],[-6,5.6,PI/2],[-8.8,8,0],[-8.8,12,0],[-7.5,15.3,-PI/2],[-4.8,15.3,-PI/2],[-2,18.5,0]])ok(p.y,x,-z,nane,a,.064,1.3);
    for(let i=0;i<6;i++)kut(p.y,.12,.024,1.35,1.05+i*.42,.04,.97,bal,0);
    ok(p.y,2.1,.92,lac,0,.07,1.1);
  }
  p.bitir();
  const yukler=[3.85,10.5,17.15].map((d,i)=>{
    const k=A.kin(s+d),x=t=>2.1+sin(t*1.55+i*2.2)*.94;
    k.kutu([3.25,1.35,4.7],null,{p:[0,-.675,0]});
    if(k.y){
      sandik(k.y,0,-.68,0,bal,3.25,1.35,4.7);
      for(const j of [-1,1])ok(k.y,0,j*1.13,lac,0,.04,1.35);
      kut(k.y,3.16,.026,.21,0,.033,-2.19,lac,0);
    }
    k.bitir();k.isinla(x(0),0,-s-d);return {k,x,d};
  });
  const viraj=[[-2,5.65],[-8.75,5.65],[-8.75,15.35],[-2,15.35],[-2,23]];
  return {adim(t){for(const a of yukler)a.k.yer(a.x(t),0,-s-a.d)},
    bot(O,b,l){
      const z=b.z;
      if(z.dusNo!==(b.dus||0)){z.dusNo=b.dus||0;z.hedef=0;z.kisa=!(b.i%2)&&z.dusNo<2}
      if(z.kisa){
        const a=yukler.find(q=>q.d>l+.37),d=a?a.d:22.6;
        if(b.yerde&&d-l<5.12&&d-l>2.8)B.zip(b);
        return hedef(O,b,a?a.x(O.t+.48):1.5,s+Math.max(l+1.5,d));
      }
      let v=viraj[z.hedef];
      if(Math.hypot(v[0]-b.p.x,v[1]-l)<1.08 && z.hedef<4)v=viraj[++z.hedef];
      hedef(O,b,v[0],s+v[1]);
    }};
}};
const doner={id:'palamar',ad:'Palamar kolu',L:13,kur(A,s){
  const p=A.sabit(s),k=A.kin(s+6.5),q=new T.Quaternion();
  tahta(p,0,-6.5,7.3,13,ahsap,nane);
  p.sil(.52,1.6,lac,{p:[0,.8,-6.5]});
  k.kap(.19,8.3,null,{p:[0,.43,0],q:yat,zem:{vur:.72}});
  if(p.y){
    for(let j=-6;j<=6;j++)k.y.sil(.2,.65,j%2?krem:nar,{p:[j*.65,.43,0],q:yat,seg:12});
    p.y.sil(.62,.28,bal,{p:[0,1.64,-6.5]});
    p.y.halka(3.46,.05,bal,{p:[0,.035,-6.5],q:duz,seg:48});
    for(const j of [-1,1])ok(p.y,j*1.8,-1.45,krem,0,.04);
  }
  p.bitir();k.bitir();
  const hiz=1.6;
  return {adim(t){k.yer(0,0,-s-6.5,q.setFromAxisAngle(yuk,t*hiz))},
    bot(O,b,l){
      const x=b.i%2?-1.74:1.74;
      hedef(O,b,x,s+l+2.5);
      const a=(O.t+.31)*hiz;
      if(b.yerde && Math.abs((l+1.55-6.5)*cos(a)-b.p.x*sin(a))<.54&&l>1.2&&l<9)B.zip(b);
    }};
}};
const dalga={id:'dalga',ad:'Dalga kıran',L:15,kur(A,s){
  const sal=[2.5,7.5,12.5].map((d,i)=>{
    const k=A.kin(s+d),y=t=>.29*sin(t*2.25+i*1.45);
    tahta(k,0,0,5.65,3.77,'#e89847',krem);
    if(k.y)for(const j of [-1,1]){
      k.y.sil(.63,3.65,j>0?su:nar,{p:[j*2.48,-.74,0],q:duz,seg:16,r:.1});
      ok(k.y,j*1.23,-.74,lac,0,.04);
      kut(k.y,2.5,.03,.2,j*1.27,.04,-1.64,bal,0);
    }
    k.bitir();k.isinla(0,y(0),-s-d);return {k,y,d};
  });
  return {adim(t){for(const a of sal)a.k.yer(0,a.y(t),-s-a.d)},
    bot(O,b,l){
      hedef(O,b,(b.i%3-1)*1.55,s+l+2.7);
      if(b.yerde&&[0,5,10,15].some(d=>d-l>.65&&d-l<1.69))B.zip(b);
    }};
}};

// Final sözleşmesi: konum, boy, yükseklik, fizik adımı, bot ve kurucu bitiş koşulu.
function yarisAg(m,yolcular){return {
    // Kalıcı 'var' geç katılana gider. Anlık paketi atlanan bağlı misafir de
    // son geçit ve bitişi bir sonraki özette, ikinci bir zil çalmadan alır.
    yayinla(O){
      if(O.t<(m.yayin||0))return;
      m.yayin=O.t+.35;
      O.olay('limanDurum',[m.sonB||0,O.oy.map(p=>[p.cp||0,p.kpZ?.[p.cp]||0,p.vs||0,p.bitis||0,p.isik||0])]);
    },
    esle(O,[ilk,liste]){
      if(ilk)m.sonB=ilk;
      liste.forEach(([cp,t,vs,bitis,isik],i)=>{
        const p=O.oy[i];if(!p)return;
        p.isik=(p.isik||0)|isik;
        if(cp>0){p.cp=Math.max(cp,p.cp||0);(p.kpZ||(p.kpZ={}))[cp]=t}
        if(bitis&&!p.zilKaydi)O.isle('var',[i,vs,bitis,ilk]);
      });
    },
    kutla(O,p){
      m.calinan=O.t;
      if(O.sahne)PK.ses('puan',p.i===O.ben?1:.45);
      p.c.setSensor(true);
      if(!O.host||p.uzak||yolcular.has(p))return;
      if(p.tuttugu>=0)O.birak(p,O.oy[p.tuttugu]);
      O.durumYap(p,PK.D.BEKLE);p.koru=Infinity;
      p.b.setRotation({x:0,y:0,z:0,w:1},true);yolcular.add(p);
    },
  };
}
P.finaller.vapur=function(A,s,r,m){
  const yolcular=new Set(), k=A.kin(s),g=k.y, zil=7.45, x=t=>4.32*sin(.91*t),y=t=>.1+.095*cos(t*2.1);
  k.kutu([5.6,1.45,10.5],null,{p:[0,-.725,-6.95],zem:{vapur:true}});
  k.kutu([5.55,2.25,2.35],null,{p:[0,1.125,-11.03]});
  for(const j of [-1,1])k.kutu([.15,.85,5.7],null,{p:[j*2.72,.4,-7.05]});
  if(g){
    kut(g,5.85,1.55,10.56,0,-.88,-6.95,nar,.38);
    kut(g,5.75,.27,10.6,0,-.18,-6.95,lac,.11);
    for(let i=0;i<19;i++)kut(g,5.6,.13,.535,0,-.06,-2-i*.55,i%2?'#ffcb84':'#f1b369',.02);
    kut(g,5.55,.05,.32,0,.015,-1.95,nane);
    for(const j of [-1,1]){
      for(let i=0;i<6;i++)g.sil(.057,.88,krem,{p:[j*2.73,.44,-4.26-i*1.1],seg:8});
      kut(g,.14,.15,5.76,j*2.73,.89,-7,nar);
      for(let i=0;i<4;i++)g.halka(.43,.15,lac,{p:[j*2.93,-.55,-3.4-i*2.1],q:E(0,PI/2,0),seg:18});
      simit(g,j*2.1,1,-9.72,.42);
      ok(g,j*1.24,-3.34,lac,0,.04,1.32);
    }
    // Sarı pirinç zil ve ona bağlı işaretli basma alanı.
    g.sil(1.5,.08,lac,{p:[0,.02,-zil],seg:40});
    g.halka(1.37,.083,bal,{p:[0,.085,-zil],q:duz,isi:.55,seg:40});
    g.sil(1.04,.04,bal,{p:[0,.07,-zil],seg:36});
    kut(g,5.58,2.47,2.48,0,1.16,-11.08,krem,.2);
    kut(g,5.91,.2,2.81,0,2.38,-11.05,nar,.08);
    kut(g,4.65,1.65,2.15,0,3.18,-11.12,krem,.22);
    kut(g,5.2,.25,2.55,0,4,-11.1,lac,.09);
    for(let i=-2;i<=2;i++){
      kut(g,.76,.87,.18,i*.873,3.22,-10.08,cam,.08);
      kut(g,.63,.07,.05,i*.873,3.5,-9.977,'#74cddd');
    }
    for(let i=-1;i<=1;i++)g.sil(.63,i? .43:1.22,i===1?lac:i?krem:nar,{p:[0,4.9+i*.8,-11.1],seg:24});
    for(const j of [-1,1])g.sil(.07,1.32,krem,{p:[j*2.13,4.66,-11.1]});
    PK.dekor.ip(g,[-2.13,5.26,-11.1],[2.13,5.26,-11.1],9,bayrak,.3);
    kut(g,.22,.21,2.67,0,2.83,-8.77,lac);
    g.sil(.07,.53,lac,{p:[0,2.62,-zil]});
    const bell=new PK.Yapi();
    bell.donel([[0,0],[.19,-.09],[.34,-.26],[.39,-.66],[.57,-.82],[.56,-.9],[0,-.9]],bal,{seg:28,pz:.22});
    bell.kure(.155,tomruk,{p:[0,-.94,0],seg:12});
    m.zil=bell.mesh();m.zil.position.set(0,2.52,-zil);k.g.add(m.zil);
    const ip=new PK.Yapi();
    for(let i=-2;i<=2;i++)ok(ip,i*.82,0,nane,0,.03,.67);
    m.hedef=ip.mesh({golge:false});k.g.add(m.hedef);
  }
  k.bitir();k.isinla(x(0),y(0),-s);
  return {id:'vapur',insanBekle:true,ad:'Son Vapur',son:true,s,L:zil,y:.1,x,
    adim(t){
      k.yer(x(t),y(t),-s);
      // Yolcuları korkuluk kenarına al. Bitişten sonra yarışçılara çarpmasınlar.
      for(const p of yolcular){
        const j=p.i;
        p.b.setTranslation({x:x(t)+(j%2?2.15:-2.15),y:y(t)+PK.K.YUK,z:-s-5.4-Math.floor(j/2)*1.23},true);
      }
    },
    ...yarisAg(m,yolcular),
    koltuk(i){
      return [k.g.position.x+(i%2?2.15:-2.15),k.g.position.y+PK.K.YUK,-s-5.4-Math.floor(i/2)*1.23];
    },
    bitti(O,p){
      return p.yerde && p.zemin?.vapur && p.durum===PK.D.NORMAL &&
        Math.hypot(p.p.x-k.p.x,-p.p.z-s-zil)<=1.45;
    },
    bot(O,b,l){
      const hedefX=x(O.t+.42);
      if(l<1.5&&!b.zemin?.vapur){
        const ax=kis(hedefX,-3.08,3.08);
        if(l<-.92||abs(b.p.x-ax)>1.95)return hedef(O,b,ax,s-.37);
        if(b.yerde)B.zip(b);
        hedef(O,b,hedefX,s+3.3);
      }else hedef(O,b,x(O.t+.08),s+zil);
    }
  };
};

// Ufuktan kıyıya katmanlı balıkçı kasabası. Her kıyı parçası tek çizim.
function manzara(O,m){
  const r=PK.zar(1087);
  m.uzak=[];m.kuslar=[];m.duman=[];m.fener=[];
  function ekle(g,d){
    const a=g.mesh({golge:false});O.sahne.add(a);m.uzak.push([a,d]);return a;
  }
  function yelkenli(g,x,z,j){
    // İki yüzü ayrı, rüzgârla kavislenen üçgen bezler.
    const bez=(a,b,h,c)=>{
      const v=[],n=7;
      const nok=(i,y)=>[x+a+(b-a)*i/n,y,z+.28*sin(i*PI/n)+j*.19*i/n];
      for(let i=0;i<n;i++){
        const l=nok(i,.18),r=nok(i+1,.18),u=nok(i,.18+h*(1-i/n)),t=nok(i+1,.18+h*(1-(i+1)/n));
        v.push(...l,...r,...u,...u,...r,...l);
        if(i<n-1)v.push(...u,...r,...t,...t,...r,...u);
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();
      g.ek(geo,c,{alt:0});
    };
    g.kure(1,lac,{p:[x,-1.14,z],s:[2.02,.79,.86],seg:24,seg2:12});
    kut(g,3.86,.24,1.37,x,-.57,z,krem,.1);
    kut(g,3.66,.12,1.39,x,-.72,z,nar,.05);
    g.sil(.042,4.59,tomruk,{p:[x,1.7,z],seg:8});
    bez(.08,1.65,3.37,krem);bez(-.08,-1.41,2.47,j>0?nar:bal);
    kut(g,.52,.27,.045,x-.25,3.91,z,nar,0);
  }
  function ev(g,x,y,z,w,h,c){
    kut(g,w,h,3.6,x,y+h/2,z,c,.07);
    for(const j of [-1,1]){
      kut(g,w*.64,.23,4.1,x+j*w*.27,y+h+.42,z,tomruk,.04,E(0,0,-j*.42));
      for(let i=1;i<h-.25;i+=1.82){
        kut(g,.63,.98,.09,x+j*w*.24,y+i,z+1.83,cam,0);
        kut(g,.48,.75,.1,x+j*w*.24,y+i,z+1.86,r()<.34?bal:'#6caaba',0);
        kut(g,.85,.12,.18,x+j*w*.24,y+i-.51,z+1.89,krem,0);
      }
    }
    kut(g,.43,1.2,.46,x+w*.3,y+h+.72,z-.81,nar);
  }
  function kule(g,x,z){
    g.sil([2.13,2.6],2,lac,{p:[x,-.21,z],seg:24});
    for(let i=0;i<5;i++)g.sil([1.63-i*.145,1.775-i*.145],1.82,i%2?nar:krem,{p:[x,1.67+i*1.8,z],seg:24});
    g.sil(1.68,.32,lac,{p:[x,9.89,z],seg:24});
    g.sil(.89,1.72,bal,{p:[x,10.88,z],seg:16,isi:1.32});
    for(let i=0;i<8;i++)g.sil(.064,1.83,lac,{p:[x+sin(i*PI/4)*.91,10.9,z+cos(i*PI/4)*.91],seg:6});
    g.sil([.1,1.47],1.04,nar,{p:[x,12.26,z],seg:20});
    g.kure(.22,bal,{p:[x,12.91,z]});
    const y=new PK.Yapi();y.kure(.4,krem,{p:[0,0,1.02],isi:2.3,seg:12});
    const a=ekle(y,-z);a.position.set(x,10.94,z);m.fener.push(a);
  }
  for(const j of [-1,1])for(let k=0;k<Math.ceil(m.bit/19);k++){
    const g=new PK.Yapi(),d=13+k*19,x=j*(j<0&&k===1?21:16.5+r()*2),z=-d;
    g.kaya(7,'#485e70',{p:[x,-3.55,z],s:[.87,.65,1.52]},r);
    g.sil([6.08,6.72],1.5,'#536977',{p:[x,-.49,z],seg:12});
    g.sil(6.07,.26,'#a6b852',{p:[x,.35,z],seg:12});
    if((j>0&&k===1)||(j<0&&k===4))kule(g,x,z);
    else {
      for(let i=-1;i<2;i++)ev(g,x+i*3.07,.45,z-i*1.42,2.98,r.ar(3,6.8),[krem,'#f88158','#51bcba',bal][(i+1+k)%4]);
      for(let i=0;i<4;i++)g.kure(.83,'#387e68',{p:[x-j*3.48,1.48,z+3-i*2],s:[1,r.ar(1.5,3),1],seg:9,seg2:7});
    }
    g.kaya(13,k%2?'#668e92':'#7597a5',{p:[x*2.4,-3,z-18],s:[1.32,r.ar(.62,1.37),1.34]},r);
    if(k%2===0)yelkenli(g,j*(k===4?10.7:8.36),z-1,j);
    if(k>0)PK.dekor.ip(g,[x,4,z],[x-j*5.44,2.8,z+4.2],9,bayrak,.65);
    ekle(g,d);
  }
  const ufuk=new PK.Yapi();
  for(let i=-6;i<=6;i++){
    const x=i*4,z=-m.bit-25+abs(i)*.65;
    kut(ufuk,4.5,2.1,6,x,-.5,z,'#596478',0);
    ev(ufuk,x,.55,z,3.87,r.ar(3,8),[krem,'#f67d55','#47aaa7',bal][(i+6)%4]);
    ufuk.kaya(9,'#718897',{p:[x*1.44,-3,z-11],s:[1.2,r.ar(1,2.1),1]},r);
  }
  ekle(ufuk,m.bit+24);
  for(let i=0;i<3;i++){
    const g=new PK.Yapi();
    for(let a=0;a<4;a++)for(const j of [-1,1])kut(g,.66,.089,.19,j*.31+a*1.9,sin(a*3),a*1.51,krem,.035,E(0,0,j*.37));
    m.kuslar.push(ekle(g,24+i*32));
  }
  const g=new PK.Yapi();g.kure(.41,krem,{p:[0,0,0],seg:9,seg2:6});
  for(let i=0;i<9;i++){
    const a=i===0?g.mesh({golge:false}):m.duman[0].clone();
    O.sahne.add(a);m.duman.push(a);
  }
  O.w.step();
  if(O.cizer)O.su.kopuk(O.cizer,O.sahne,[0,-m.bit/2,30,m.bit+32],m.par.filter(([p])=>p.tip!=='sabit').map(([p])=>p.g));
}

// Tarçın • temel poz hesaplandıktan sonra yalnız bu sahnedeki kemiklere ek hareket.
// Dönüşte kuyruk karşı ağırlık, kalkışta kulaklar geri, inişte kısa toparlanma.
function tarcin(k,p,dt){
  const a=k.s.kem,v=p.R, yer=v.yerde, vy=v.v.y;
  const f=k.limanPoz||(k.limanPoz={yon:p.yaw,don:0,yer,vy,inis:0,hava:0});
  const yaw=2*Math.atan2(v.q.y,v.q.w),delta=yaw-f.yon; f.yon=yaw;
  const etkin=!v.gizli&&v.durum===PK.D.NORMAL&&!v.egik;
  const yum=1-Math.exp(-dt*11);
  f.don=lerp(f.don,etkin?kis(Math.atan2(sin(delta),cos(delta))/Math.max(dt,.002)*.13,-1,1):0,yum);
  if(etkin&&yer&&!f.yer&&f.vy<-2.6)f.inis=Math.min(1,-f.vy/6);
  f.inis*=Math.exp(-dt*9); f.hava=lerp(f.hava,etkin&&!yer?1:0,yum);
  f.yer=yer;f.vy=vy;
  if(!etkin)return;
  const uc=f.hava,don=f.don,bas=f.inis,uzan=kis(vy/6,-1,1)*uc;
  const ek=(ad,x,y,z)=>{const b=k.B[a[ad]];if(b)b.quaternion.multiply(E(x,y,z))};
  ek('chest',.24*bas,-.13*don,.19*don);
  ek('head',-.15*bas,.26*don,-.07*don);
  // Kızıl pandanın altı parçalı zincirini ebeveynin dinlenme eksenlerinde sür.
  // Her eklemde biraz gecikme, uçta daha yumuşak tepki.
  if(!f.zincir)f.zincir=Array.from({length:6},()=>new T.Vector2());
  for(let i=0;i<6;i++){
    const id=a['kuyruk'+(i+1)],u=f.zincir[i],on=f.zincir[i-1];if(id==null)continue;
    const w=1-Math.exp(-dt*(24-2*i));
    u.x=lerp(u.x,i?on.x:.11*uzan-.1*bas+.035*k.kos,w);
    u.y=lerp(u.y,i?on.y:.27*don-.08+.059*sin(k.t*6),w);
    const q=k.i_[id],eklem=E(u.x,u.y,.02*sin(k.t*7-i*.6));
    k.B[id].quaternion.premultiply(eklem.premultiply(q).multiply(q.clone().invert()));
  }
  for(const j of [-1,1]){
    const ad='ear'+(j>0?'L':'R'),b=k.B[a[ad]];
    if(b){ek(ad,-.28*uzan+.42*bas,0,j*(.09+.2*uc));b.scale.set(1.13,1.16,1.1)}
  }
}
function kare(O,m,dt){
  const t=O.t,F=m.final;
  for(const p of O.oy){
    const k=O.kar[p.i];if(!k)continue;
    if(p.bitis){
      k.poz='zafer';
      if(p.uzak){
        const [x,y,z]=F.koltuk(p.i);
        k.kok.position.set(x,y-k.yuk,z);p.R.x=x;p.R.y=y;p.R.z=z;
      }
    }
    if(O.kadro[p.i].hayvan==='kizilpanda'&&k.kok.visible)tarcin(k,p,dt);
  }
  if(m.har.hareket)m.har.hareket(O,m,t);
  if(m.mods[0].vincler){
    for(const v of m.mods[0].vincler)v.k.g.visible=-O.oy[O.ben].R.z<m.mods[0].s+v.d+1.8;
    for(const a of m.fener)a.rotation.y=t*1.58;
    m.kuslar.forEach((a,i)=>{a.position.set(sin(t*.28+i*4)*11,5.2+sin(t*1.5+i)*.44,-27-i*32+cos(t*.28)*6);a.rotation.y=t*.28;a.rotation.z=sin(t*2.5)*.12});
  }
  if(F.kare)return F.kare(O,t);
  m.zil.rotation.z=m.calinan==null?0:sin((t-m.calinan)*17)*Math.exp(-(t-m.calinan)*2)*.75;
  // Parlak işaret vapurun şu anki konumunu değil, iniş anını gösterir.
  const dx=F.x(t+.62), merkez=kis(dx,-2.04,2.04);
  for(const {a,j} of m.sinyal)a.visible=dx*j>-.83;
  m.hedef.position.set(merkez-F.x(t),.11-.1-.095*cos(2.1*t),.58);
  m.hedef.scale.x=kis((6.15-abs(dx))/3.8,.63,1);
  m.duman.forEach((a,i)=>{
    const u=(i/9+t*.4)%1;
    a.visible=-O.kam.position.z>F.s-40;
    a.position.set(F.x(t-u*2.5)+u*3,5.54+u*4,-F.s-11.1-u*2);a.scale.setScalar(.48+sin(PI*u)*1.06-u*.48);
  });
}
function kamera(O,m,b,cam,dt){
  const R=b.R,z=-R.z, dar=cam.aspect<1, F=m.final;
  const fork=m.har.ilerleme?PK.yum(19,27,z)*(1-PK.yum(43,53,z)):.45, son=PK.yum(F.s-12,F.s-2,z);
  const a=1-Math.exp(-dt*7),y=kis(R.y-.92,-.24,1.2);
  const yakin=PK.yum(0,2.25,O.t), varis=b.bitis?PK.yum(b.bitis,b.bitis+1.3,O.t):0;
  // Ayrımda iki iniş alanını aç, vapur yaklaşırken yatay hızı biraz önden izle.
  const x=R.x*(.68+.25*fork)+.25*son*F.x(O.t+.38);
  const asili=R.durum===D.BEKLE&&!b.bitis&&!b.gizli;
  const up=(asili?5.85:3.95)+fork*2.24+son*(F.id==='fener'?3.6:1.22)+dar*3.6+(1-yakin)*1.08;
  const p=new T.Vector3(R.x*(.83-(F.id==='fener'?.33*son:0)),up+y*.46-varis*.25,R.z+6.32+dar*3.7+fork*.62-varis*1.12);
  const h=new T.Vector3(x,.82+y*.29+varis*.44,R.z-(asili?5.42:3.68)+varis*2.5);
  if(!m.kp||b.i!==m.kb||m.kp.distanceToSquared(p)>100||m.donus!==(b.isin||b.isn)){
    m.kp=p;m.kh=h;m.kb=b.i;m.donus=b.isin||b.isn;
  }else{m.kp.lerp(p,a);m.kh.lerp(h,a)}
  cam.fov=57+fork*3+son*1.5-varis*2;cam.updateProjectionMatrix();
  cam.position.copy(m.kp);cam.up.set(0,1,0);cam.lookAt(m.kh);
  O.ort.golge(R.x,0,R.z-5,17);
  return true;
}
// Kısa metinler ve yön okları renk görmeden de okunur.
function hud(O,m,y,b){
  if(!y.liman){
    const h=y.eng.parentNode;
    h.classList.add('liman');
    h.style.setProperty('--kiyi',m.har.ortam==='kutup'?'#86eeff':m.har.ortam==='gece'?'#ffabcf':'#75ffca');
    y.dolgu=document.createElement('em');y.yol.prepend(y.dolgu);
    y.gorev=document.createElement('div');y.gorev.className='kiyiGorev';
    y.ust=document.createElement('small');y.alt=document.createElement('b');
    y.gorev.append(y.ust,y.alt);h.appendChild(y.gorev);
    y.liman=document.createElement('div');y.liman.className='limanBilgi';
    y.etap=document.createElement('b');y.durum=document.createElement('span');
    y.liman.append(y.etap,y.durum);h.appendChild(y.liman);
    for(const k of m.mods.slice(1)){
      const e=document.createElement('i');e.style.left=((k.s-1.65)/m.bit*100)+'%';y.yol.prepend(e);
    }
  }
  const z=-b.R.z,F=m.final,dx=F.x(O.t+.62)-b.R.x;
  let ad='Yük rıhtımı',ip='Sarı çizgilerde yüke dikkat',uyar=false;
  if(z>20){ad='Çifte iskele';ip='← Güvenli iskele    ·    Kestirme →'}
  if(z>27.4){ip=b.R.x<0?'Yeşil okları izle':'Shift ile koş · Uçtan zıpla'}
  if(z>(m.mods[P.uzat?4:2].s-3.3)){ad='Palamar kolu';ip='Dönen halatın üstünden atla'}
  if(z>m.mods[P.uzat?6:3].s-3.3){ad='Dalga kıran';ip='Shift ile koş · Sarı çizgiden atla'}
  const q=m.mods.find(k=>!k.son && k.s+k.L>z)||m.mods.at(-2);
  if(q.ipucu){
    ad=q.ad;ip=q.ipucu;
    if(q.id==='tel'){
      const l=z-q.s;
      if(b.R.durum===D.BEKLE&&!b.gizli){
        if(l<12)ip='A / D ile sallan   ·   Boşluk ile bırak';
        else if(l<17.4){ip='Kestirme! Dışa yönel ve bırak';uyar=true}
        else ip='Güvenli iniş';
      }else if(l>4.5)ip='İnişte koşmaya devam et';
    }
  }
  if(z>F.s-5.4&&F.id==='fener'){
    ad=F.ad;ip=F.ipucu(b);
  }else if(z>F.s-5.4){
    ad='Son Vapur';uyar=abs(dx)>1.95;
    ip=uyar?(dx>0?'Sağa yanaş →':'← Sola yanaş'):z<F.s-1.27?'Şeride kadar koş':'Vapura atla!';
    const hazir=!uyar&&z>=F.s-1.27&&z<F.s+.38&&b.yerde&&!b.gizli;
    if(hazir&&!m.atla&&O.t>(m.sonSes||0)){PK.ses('sec',.65);m.sonSes=O.t+1.2}
    m.atla=hazir;
    if(z>F.s+1.4){uyar=false;ip='Altın zile koş'}
  }
  const kalan=Math.ceil(Math.min(m.sure,(m.sonB||m.sure)+20)-O.t);
  if(b.gizli){ad='Suya düştün';ip='Kontrol noktasına dönüyorsun';uyar=false}
  if(b.bitis){ad=F.id==='fener'?'Fener yandı!':'Zili çaldın!';ip=b.vs+'. sıra  ·  '+PK.sureY(b.bitis);uyar=false}
  const text=(el,t)=>{if(el.textContent!==t)el.textContent=t};
  const jet=m.mods.find(q=>q.id==='tel'&&z>q.s-3&&z<q.s+21.2);
  const fener=F.id==='fener'&&z>F.s-5;
  y.dolgu.style.width=(b.bitis?100:100*kis((m.har.ilerleme?m.har.ilerleme(m,b.R):z)/m.bit,0,1))+'%';
  text(y.ust,b.bitis?'VARIŞ':jet?'TELEFERİK':fener?'FENERLER':'FİNAL');
  text(y.alt,b.bitis?PK.sureY(b.bitis):jet?Math.max(0,Math.ceil(jet.s+21-z))+' m':fener?((b.isik&1?'●':'○')+'  '+(b.isik&2?'●':'○')):F.ad);
  text(y.eng,ip);y.eng.classList.toggle('uyari',uyar);
  text(y.etap,b.bitis?ad:m.har.ad.toLocaleUpperCase('tr'));
  text(y.durum,b.bitis?F.ad:(kalan<=20?'Son '+Math.max(0,kalan)+' sn':(b.cp||0)+'/'+(m.mods.length-1)+'  ·  Sınırsız dönüş'));
  text(y.stil,(b.bitis?'Geçit':ad)+'  ·  ◇ '+(m.alinan?.[b.i]?.size||0));
  let fark='';
  if(!b.bitis && b.kpZ){
    for(let i=b.cp;i>0;i--){
      const sure=b.kpZ[i],diger=O.oy.filter(p=>p!==b&&p.kpZ?.[i]!=null);
      if(sure==null||!diger.length)continue;
      const d=sure-Math.min(...diger.map(p=>p.kpZ[i]));
      fark=i+'. geçit  '+(d>0?'+':'')+d.toFixed(2)+' sn';break;
    }
  }
  text(y.fark,fark);
}

const liman={ad:'Gelgit Limanı',ortam:'liman',ilerleme,pal,su:['#18c5bf','#105786'],etaplar:[vinc,ayrim,doner,dalga],manzara};
const {buz,bahce,fenerKart}=PK.kiyilar({kut,ok,hedef,yarisAg});
const rotalar=[liman,buz,bahce,liman,buz,bahce].map((H,i)=>{
  const fener=i%2===1;
  const giris=H===liman?kartlar[0]:{...klasik[0],b:H.ad,y:H.aciklama};
  const esya=H===liman?kartlar[2]:{...klasik[2],y:'Kutudan eşya kap. E ile kullan. Düşersen son geçide geri dön.'};
  return {...H,etaplar:P.uzat?P.uzat(i%3,H.etaplar):H.etaplar,iskele,kamera,kare,hud,final:fener?'fener':'vapur',
    rekor:'uzun_kiyi_'+i,kartlar:[giris,kartlar[1],esya,fener?fenerKart:kartlar[3]]};
});
})(typeof window==='undefined'?globalThis:window);
