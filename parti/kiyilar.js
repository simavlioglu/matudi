/* Islak Parkur · kış ve fener festivalinin etapları. Yerel l, başlangıçtan ileri metre. */
(function(G){
'use strict';
const {PK,THREE:T}=G,{sin,cos,PI,abs,hypot}=Math,{B,kis,eul:E,D}=PK;
const gece='#202449',saf='#fff5de',buzul='#9ef3ff',pembe='#ff739b',yesil='#41ffbf',altin='#ffbb32',kirmizi='#ee4934',mor='#6851df';
const yat=E(0,0,PI/2),duz=E(PI/2,0,0),Y=new T.Vector3(0,1,0);
PK.kiyilar=({kut,ok,hedef,yarisAg})=>{
function dose(kislik){
  return (p,x,l,w,d,zem)=>{
    p.kutu([w,1.04,d],kislik?'#378fcc':'#933049',{p:[x,-.52,-l],r:.16,zem});
    const g=p.y;if(!g)return;
    const n=kislik?Math.ceil(d/2.2):Math.ceil(d/.65);
    for(let i=0;i<n;i++)kut(g,w,.17,d/n-.014,x,-.075,-l-d*.5+(i+.5)*d/n,
      kislik?(i%2?'#acf5ff':'#cbfcfe'):(i%2?'#e79869':'#ffc581'),.04);
    for(const j of [-1,1]){
      kut(g,.17,.13,d,x+j*(w/2-.1),-.025,-l,kislik?'#3cbcf4':kirmizi);
      kut(g,.09,.12,d,x+j*w/2,-.4,-l,kislik?buzul:altin);
    }
  };
}
const kar=dose(true),ahsap=dose(false);
function durak(p,x,y,z,r,renk){
  p.sil(r,1.2,gece,{p:[x,y-.6,z],seg:32,r:.1});
  if(p.y){
    p.y.sil(r,.14,renk,{p:[x,y-.04,z],seg:32,r:.03});
    p.y.halka(r-.13,.065,saf,{p:[x,y+.02,z],q:duz,seg:32});
    p.y.halka(r-.03,.08,altin,{p:[x,y-.35,z],q:duz,seg:32});
  }
}
function etap(id,ad,L,ipucu,kur){
  return {id,ad,L,kur(A,s,r){
    const q=kur(A,s,r);return {adim(){},ipucu,...q};
  }};
}
function cizgi(g,a,b,r,c){
  const d=new T.Vector3(...b).sub(new T.Vector3(...a));
  g.sil(r,d.length(),c,{p:a.map((x,i)=>(x+b[i])*.5),q:new T.Quaternion().setFromUnitVectors(Y,d.normalize()),seg:8,r:0});
}
function karTanesi(g,x,y,z,r){
  for(let i=0;i<3;i++)kut(g,2*r,.018,.095,x,y,z,saf,0,E(0,i*PI/3,0));
}
// Gelgitten bağımsız kayan tombul buz kütleleri. Koridor ölçüsü ve vurma hızı aynı hareketten gelir.
const kartopu=etap('kartopu','Çığ geçidi',16,'Sarı izleri geç · Kartopundan kaç',(A,s)=>{
  const p=A.sabit(s);kar(p,0,8,8,16,{kay:.22});
  const hat=[3.2,8,12.8].map((d,i)=>{
    const k=A.kin(s+d),x=t=>3.85*sin(t*1.36+i*PI*.85);
    k.kure(.9,saf,{p:[0,.86,0],zem:{vur:.63},seg:20});
    if(k.y){
      k.y.halka(.89,.062,'#6baee8',{p:[0,.86,0]});
      for(const j of [-1,1])karTanesi(p.y,j*2,.04,-d,.8);
      for(let j=-6;j<=6;j++)kut(p.y,.27,.018,.78,j*.56,.035,-d,altin,0,E(0,.4,0));
    }
    k.bitir();k.isinla(x(0),0,-s-d);return {k,d,x};
  });p.bitir();
  return {adim(t){for(const a of hat)a.k.yer(a.x(t),0,-s-a.d)},bot(O,b,l){
    const h=hat.find(v=>v.d>l-.73);
    const x=h?h.x(O.t+Math.max(0,h.d-l)/5)>0?-2.05:2.05:0;
    hedef(O,b,x,s+l+2.36);
  }};
});
const yarik=etap('yarik','Buz yarığı',17,'Daralan buzda dönüşe erken başla',(A,s)=>{
  const p=A.sabit(s);
  const xs=[-1.45,1.45,-1.45,1.45];
  xs.forEach((x,i)=>{
    kar(p,x,2.125+4.25*i,4.84,4.25,{kay:.5});
    if(p.y)ok(p.y,x,-2-4.25*i,gece,i===3?0:(i%2?.65:-.65),.04);
  });p.bitir();
  return {bot(O,b,l){const j=kis(Math.floor((l+2.05)/4.25),0,3);hedef(O,b,xs[j]*.66,s+l+2.55);if(b.yerde&&l>0&&l%4.25>3.1)B.zip(b)}};
});
const parcala=etap('parcala','Kırık buzlar',18,'Kayan adaya koşarak atla',(A,s)=>{
  const V=[2.3,6.8,11.3,15.8].map((d,i)=>{
    const k=A.kin(s+d),x=t=>1.38*sin(t*1.54+2.16*i);
    kar(k,0,0,4.25,3.14,{kay:.18});if(k.y){karTanesi(k.y,0,.03,0,1);kut(k.y,4,.03,.22,0,.04,-1.32,altin)}
    k.bitir();k.isinla(x(0),0,-s-d);return {d,k,x};
  });
  return {adim(t){for(const a of V)a.k.yer(a.x(t),0,-s-a.d)},bot(O,b,l){
    const q=V.find(a=>a.d>l+.25);
    const d=q?q.d:19.7;
    hedef(O,b,q?q.x(O.t+.55):0,s+Math.max(d,l+1.4));
    if(b.yerde&&d-l<3.83&&d-l>1.5)B.zip(b);
  }};
});
// İki paralel kablo. Tekrar basana balistik çıkış, bekleyene yavaş ve güvenli iniş.
// BEKLE sırasında konumu yalnız kurucu yürütür. İstemci makarayı hayvanın görünür konumundan kurar.
const tel=etap('tel','Teleferik',27,'Sarı alanda Boşluk ile tutun',(A,s)=>{
  const p=A.sabit(s),g=p.y,bas=2,son=21,hat=i=>i*1.84;
  kar(p,0,2.2,8,4.4);kar(p,0,23.7,7.8,6.6);
  const ipY=l=>5.63-.092*(l-bas)-.62*sin(PI*(l-bas)/(son-bas));
  if(g)for(const i of [-1,1]){
    const x=hat(i);
    for(const l of [bas,son]){
      const cx=i*4.32,h=ipY(l);
      kut(g,.36,h+2,.36,cx,h/2-1,-l,gece);
      kut(g,2.98,.28,.26,i*3.06,h+.13,-l,altin);
      g.sil(.36,.21,kirmizi,{p:[x,h,-l],q:E(0,0,PI/2)});
    }
    for(let j=0;j<20;j++){
      const l=bas+j*.95;
      cizgi(g,[x,ipY(l),-l],[x,ipY(l+.95),-l-.95],.058,gece);
    }
    g.halka(1.3,.094,altin,{p:[x,.08,-2.4],q:duz});
    ok(g,x,-2.4,gece,0,.052);
    // Halat ucunda görünen ilk elcik
    cizgi(g,[x,ipY(bas),-bas],[x,2.44,-bas],.035,mor);
    kut(g,1.18,.16,.19,x,2.39,-bas,altin);
    for(let j=0;j<3;j++)ok(g,x,-22-j*1.5,gece,0,.04);

    ok(g,3.09*i,-18.65,gece,0,.04);
  }
  for(const i of [-1,1])kar(p,3.09*i,18.55,1.7,3.7,{akis:[0,-4]});
  p.bitir();
  const asili=new Map(),kollar=[];
  return {
    adim(t){
      for(const [b,h] of asili){
        const u=kis((t-h.t)/2.15,0,1),l=bas+19*u;
        const zip=!!b.gir.zip;
        h.v+=(b.gir.x*11-h.dx*7-h.v*3.55)/60;
        h.dx=kis(h.dx+h.v/60,-1.52,1.52);
        const x=hat(h.i)+h.dx,y=ipY(l)-2.03+h.dx*h.dx*.14;
        if(u>=1||u>.16&&zip&&!h.once){
          asili.delete(b);b.c.setSensor(false);h.O.durumYap(b,D.NORMAL);
          b.zipO=zip;b.zT=9;b.cT=9;b.zipT=.18;b.firlat=true;
          b.b.setLinvel({x:h.v*.52,y:u>=1?.4:3,z:u>=1?-3.5:-8.9},true);
          b.koru=t+.38;continue;
        }
        h.once=zip;b.b.setTranslation({x,y,z:-s-l},true);
      }
    },
    denetle(O,b,l){
      if(asili.has(b)||l<-.15||l>4.6||b.gizli||b.durum!==D.NORMAL||b.tuttugu>=0)return;
      if(!b.gir.zip&&b.zipT<=0)return;
      const i=b.p.x<0?-1:1;
      asili.set(b,{O,i,t:O.t,once:true,dx:kis(b.p.x-hat(i),-1.4,1.4),v:0});
      b.c.setSensor(true);O.durumYap(b,D.BEKLE);b.yerde=false;b.koru=O.t+2.6;
      b.b.setRotation({x:0,y:1,z:0,w:0},true);
    },
    ciz(O){
      for(const b of O.oy){
        const v=b.R,l=-v.z-s,aktif=!v.gizli&&v.durum===D.BEKLE&&l>=1.95&&l<=21.05;
        const k=O.kar[b.i];
        let q=kollar[b.i];
        if(!aktif){if(k.poz==='asili')k.poz=null;if(q)q.visible=false;continue}
        k.poz='asili';
        if(!q){
          const y=new PK.Yapi();y.sil(.082,1,gece,{p:[0,.5,0]});y.sil(.18,.18,altin,{p:[0,1,0],q:yat});
          kut(y,1.16,.145,.15,0,0,0,altin);
          q=kollar[b.i]=y.mesh();O.sahne.add(q);
        }
        const dx=hat(v.x<0?-1:1)-v.x,dy=ipY(l)-v.y-.69;
        q.visible=true;q.position.set(v.x,v.y+.69,v.z);q.scale.y=hypot(dx,dy);q.rotation.z=-Math.atan2(dx,dy);
        k.kok.rotateZ(q.rotation.z*.26);
      }
    },
    bot(O,b,l){hedef(O,b,l>15?0:hat(b.i%2?1:-1),s+l+2);if(l>.22&&l<4&&b.yerde)B.zip(b)}
  };
});
const davul=etap('davul','Davul yolu',17,'Davula bas · Havada yön ver',(A,s)=>{
  const p=A.sabit(s),d=[2,6.35,10.7,15.05];
  d.forEach((l,i)=>{
    const x=(i%2?1:-1)*.82;
    durak(p,x,0,-l,1.97,kirmizi);
    p.O.zem.get(p.col[p.col.length-1].handle).sek=8.95;
    if(p.y){
      p.y.sil(1.58,.045,saf,{p:[x,.05,-l],seg:32});
      p.y.sil(.58,.038,kirmizi,{p:[x,.08,-l],seg:24});
      for(let j=0;j<12;j++)p.y.kure(.07,altin,{p:[x+1.81*cos(j*PI/6),.12,-l+1.81*sin(j*PI/6)],seg:7,seg2:5});
    }
  });
  p.bitir();return {bot(O,b,l){
    const i=d.findIndex(z=>z>l+.32);
    hedef(O,b,i<0?0:(i%2?1:-1)*.62,s+Math.max(l+1.75,d[i]||19));
  }};
});
const ruzgar=etap('ruzgar','Yelpaze sokağı',18,'Rüzgâra karşı dön · Oklar akıntıyı gösterir',(A,s)=>{
  const p=A.sabit(s);
  for(let i=0;i<4;i++){
    const j=i%2?1:-1,l=2.25+i*4.5;
    ahsap(p,0,l,6.55,4.5,{akis:[j*3.9,0]});
    if(!p.y)continue;
    for(let a=-2;a<=2;a++)ok(p.y,a*1.16,-l,mor,-j*PI/2,.05,.82);
    const x=-j*4.3;
    p.y.sil(.14,3.2,gece,{p:[x,.38,-l]});
    for(let n=-4;n<=4;n++){
      const u=n*.35;
      kut(p.y,.18,2,.38,x,1.5+.85*cos(u),-l+.85*sin(u),n%2?kirmizi:saf,.04,E(u,0,0));
    }
    p.y.kure(.3,altin,{p:[x,1.54,-l]});
  }
  p.bitir();return {bot(O,b,l){
    const j=kis(Math.floor((l+.55)/4.5),0,3)%2?1:-1;
    hedef(O,b,-j*1.67,s+l+2.38);
    if(abs(b.p.x)>2&&b.yerde)B.zip(b);
  }};
});
const makas=etap('makasKiyi','Kâğıt kapılar',16,'Alçalan kapıda C ile eğil veya yanından geç',(A,s)=>{
  const p=A.sabit(s);ahsap(p,0,8,8,16);
  const kapi=[3,8,13].map((d,i)=>{
    const k=A.kin(s+d),x=t=>1.86*sin(1.61*t+i*2.1);
    k.kutu([4.12,2.2,.43],kirmizi,{p:[0,2.23,0],r:.06});
    if(k.y){
      kut(k.y,3.96,2,.1,0,2.23,.21,saf);
      for(let n=-2;n<=2;n++)kut(k.y,.063,2,.105,n*.68,2.23,.235,gece,0);
      k.y.sil(.62,.08,pembe,{p:[0,2.25,.32],q:duz});
      ok(k.y,0,.41,gece,0,1.09);
      for(let j of [-1,1])kut(p.y,.16,4.6,.32,j*4,1.54,-d,gece);
      kut(p.y,8.55,.24,.45,0,3.64,-d,kirmizi);
    }
    k.bitir();k.isinla(x(0),0,-s-d);return {d,k,x};
  });
  p.bitir();return {adim(t){for(const a of kapi)a.k.yer(a.x(t),0,-s-a.d)},bot(O,b,l,g){
    g.egil=kapi.some(v=>v.d-l>-.86&&v.d-l<1.3&&abs(v.x(O.t)-b.p.x)<2.55)?1:0;
    hedef(O,b,b.i%2?-2.3:2.3,s+l+2);
  }};
});
const nilufer=etap('nilufer','Nilüfer gölü',18,'Uzun atla · İki yoldan birini seç',(A,s)=>{
  const V=[];
  for(const j of [-1,1])for(let i=0;i<4;i++){
    const d=2.25+i*4.5,k=A.kin(s+d),x=t=>j*(2.53+.64*sin(t*2.35+i*2)*j),y=t=>.21*cos(t*2+i*PI+j);
    durak(k,0,0,0,1.87,'#1cae87');
    if(k.y)for(let n=0;n<7;n++){
      const a=n*PI*2/7;
      k.y.kure(.34,n%2?saf:pembe,{p:[.46*cos(a),.06,.46*sin(a)],s:[1.52,.15,.64],q:E(0,-a,0),seg:9,seg2:5});
    }
    k.bitir();k.isinla(x(0),y(0),-s-d);V.push({j,k,x,y,d});
  }
  return {adim(t){for(const a of V)a.k.yer(a.x(t),a.y(t),-s-a.d)},bot(O,b,l){
    const j=b.i%2?1:-1,a=V.find(q=>q.j===j&&q.d>l+.3),d=a?a.d:19.6;
    hedef(O,b,a?a.x(O.t+.54):j*2,s+Math.max(l+1.7,d));
    if(b.yerde&&d-l<3.67&&d-l>1.4)B.zip(b);
  }};
});

// Kişisel iki ışık. Başka birinin açtığı yolu izlemek galibiyet getirmez.
// Merkezdeki çark kısa ve riskli, dış kenar uzundur. Düşünce yakılan ışıklar kalır.
PK.parkur.finaller.fener=function(A,s,r,m){
  const p=A.sabit(s),yolcular=new Set(),q=new T.Quaternion(),k=A.kin(s+5.7);
  const zem=m.har.zemin||ahsap;
  zem(p,0,5.5,11,11);zem(p,0,18.45,8.3,6.1,{zirve:true});
  const g=p.y, lambalar=[];
  for(const j of [-1,1]){
    if(!g)continue;
    const x=j*3.85;
    g.sil(1.33,.08,gece,{p:[x,.04,-5.65],seg:36});
    g.halka(1.13,.084,altin,{p:[x,.12,-5.65],q:duz,seg:32,isi:.6});
    const y=new PK.Yapi();
    y.sil(.98,.04,yesil,{p:[x,.115,-5.65],seg:28,isi:.48});
    y.kure(.27,yesil,{p:[j*5.27,2.31,-5.65],isi:1.8});
    const a=y.mesh({golge:false});p.g.add(a);lambalar.push(a);
    g.sil(.15,3.47,gece,{p:[j*5.27,.48,-5.65]});
    g.sil(.34,.61,altin,{p:[j*5.27,2.24,-5.65],isi:.52});
    for(let i=0;i<4;i++)g.sil([1.28-i*.16,1.44-i*.16],1.72,i%2?kirmizi:saf,{p:[j*3.34,.55+i*1.72,-20.62],seg:20});
    g.sil(1.38,.29,gece,{p:[j*3.34,6.62,-20.62]});
    g.sil(.86,1.51,altin,{p:[j*3.34,7.5,-20.62],isi:1.4});
    g.sil([.05,1.29],1,gece,{p:[j*3.34,8.71,-20.62]});
    for(let i=0;i<3;i++)ok(g,j*(1.25+i),-2.3,gece,-j*.94,.04,.84);
  }
  if(g){
    PK.dekor.ip(g,[-3.34,5.83,-20.62],[3.34,5.83,-20.62],14,[altin,kirmizi,yesil,saf],.85);
    for(let i=0;i<12;i++)for(let j=0;j<2;j++)kut(g,.62,.02,.42,(i-5.5)*.62,.044,-16.85-j*.43,(i+j)%2?saf:gece,0);
    for(const j of [-1,1])kut(g,.18,.04,1.85,j*1.66,.05,-10,altin);
  }
  k.kap(.16,6.17,null,{p:[0,.39,0],q:yat,zem:{vur:.61}});
  if(k.y)for(let i=-6;i<=6;i++)k.y.sil(.175,.49,i%2?gece:altin,{p:[i*.49,.39,0],q:yat,seg:12});
  k.bitir();p.bitir();
  // Geçişi kurucu iki kişisel ışığa göre denetler.
  const z=A.sabit(s);zem(z,0,13.2,3.5,4.42,{kopru:true,akis:[0,-2.45]});
  if(z.y)for(let i=0;i<3;i++)ok(z.y,0,-11.72-i*1.36,yesil,0,.055,1.5);
  z.bitir();
  const koltuk=i=>[(i%4-1.5)*1.5,.94,-s-18.1-Math.floor(i/4)*1.68];
  return {id:'fener',s,L:17,son:true,insanBekle:true,ad:'Fener Köprüsü',x:()=>0,y:0,koltuk,...yarisAg(m,yolcular),
    adim(t){
      k.yer(0,0,-s-5.7,q.setFromAxisAngle(Y,t*1.67));
      for(const b of yolcular){const [x,y,z]=koltuk(b.i);b.b.setTranslation({x,y,z},true)}
    },
    kare(O){
      const b=O.oy[O.ben];
      lambalar.forEach((a,i)=>a.visible=!!(b.isik&(1<<i)));
      z.g.visible=b.isik===3||!!b.bitis;
    },
    ipucu(b){return ['İki halkaya da bas · Sıra sende','Sağdaki halkaya bas →','← Soldaki halkaya bas','Köprü açıldı · Damalı çizgiye koş'][b.isik||0]},
    bitti(O,b){
      const l=-b.p.z-s;
      if(l>11.03&&b.isik!==3){
        // Eksik ışıkla kapalı köprüye atlayan da aynı dönüş kuralına tabi.
        O.dogur(b,1.15,[b.isik===1?3:b.isik===2?-3:0,0,-s-2,PI]);return false;
      }
      if(!b.yerde||b.durum!==D.NORMAL)return false;
      for(const j of [-1,1]){
        const bit=j<0?1:2;
        if(!(b.isik&bit)&&hypot(b.p.x-j*3.85,l-5.65)<1.28){
          b.isik=(b.isik||0)|bit;
          O.olay('fenerAc',[b.i,b.isik,j],true);
        }
      }
      return b.isik===3&&b.zemin?.zirve&&l>=16.85;
    },
    bot(O,b,l){
      const j=b.isik===1?1:b.isik===2?-1:b.i%2?1:-1;
      if(b.isik!==3){
        hedef(O,b,3.85*j,s+5.65);
        if(b.isik&&abs(b.p.x)<2.9&&b.yerde)B.zip(b);
      }else hedef(O,b,0,s+(l<8.35?9.4:18.65));
    }};
};
const fenerKart={b:'Fener Köprüsü',y:'İki ışığa da bas. Kendi köprün açılınca damalı çizgiyi geç.',ciz(c,w,h,t){
  const q=PK.ciz;
  for(const j of [-1,1])q.y(c,w*(.5+j*.28),h*.6,19,sin(t*2)*j>0?yesil:altin);
  q.k(c,w*.4,h*.19,w*.2,h*.35,7,gece);q.ayi(c,w*(.5+sin(t*2)*.28),h*.6,.82,kirmizi,'kos',t);
}};

function dekor(kislik){
  return (O,m)=>{
    const r=PK.zar(kislik?782:502);m.uzak=[];m.duman=[];
    function ekle(g,d){const a=g.mesh({golge:false});O.sahne.add(a);m.uzak.push([a,d]);return a}
    for(let d=8;d<m.bit+29;d+=16){
      const g=new PK.Yapi();
      for(const j of [-1,1]){
        const x=j*r.ar(11.5,14),z=-d;
        g.kaya(6,kislik?'#507bba':'#513862',{p:[x,-2,z],s:[1,.62,1.25]},r);
        g.sil([4.33,5.54],1.5,kislik?'#e8fdff':'#49806d',{p:[x,.31,z],seg:11});
        if(kislik){
          for(let a=0;a<6;a++){
            const X=x+r.ar(-3.3,3.3),Z=z+r.ar(-3.3,3.3),h=r.ar(1.8,5.85);
            for(let n=0;n<3;n++){
              const y=1+(n+1)*h*.23,w=(1-n*.19)*h*.25;
              g.sil([.04,w],h*.48,'#176377',{p:[X,y,Z],seg:8,r:0});
              g.sil([.03,w*.94],h*.4,saf,{p:[X,y+h*.072,Z],seg:8,r:0});
            }
          }
          for(let i=0;i<5;i++){
            const h=r.ar(1.5,4.47);
            g.sil([.04,.74],h,i%2?'#84dafa':'#568ada',{p:[x-j*5,h*.42-.7,z+i-2],seg:5,q:E(0,0,r.ar(-.35,.35)),r:0});
          }
          for(let i=0;i<3;i++)g.sil([.04,10],r.ar(17,29),'#aacceb',{p:[x*2.35,2,z-i*5],seg:6,r:0});
        }else{
          const grand=d%32===8&&j>0||d%32!==8&&j<0;
          if(grand){
            for(let a=0;a<3;a++){
              const w=4.5-a*.81,y=2+a*2.35;
              kut(g,w,2.4,w,x,y,z,kirmizi,.08);
              for(let l=-1;l<=1;l++)kut(g,w*.21,1.05,.15,x+w*.31*l,y,z+w/2,altin);
              g.sil([w*.43,w*1.06],1.24,gece,{p:[x,y+1.36,z],seg:4,q:E(0,PI/4,0),r:0});
              for(const u of [-1,1])g.kure(.26,altin,{p:[x+u*w*.68,y+.74,z+w*.68],isi:1.3});
            }
          }else for(let n=0;n<3;n++){
            const X=x+r.ar(-2,2),Z=z+r.ar(-2.3,2.3);
            g.sil(.25,4,'#573447',{p:[X,2,Z],seg:9});
            for(let i=0;i<6;i++)g.kure(r.ar(1.1,1.87),[pembe,'#ffa9d5','#e34d94'][i%3],{p:[X+r.ar(-1.6,1.6),r.ar(3.5,5.68),Z+r.ar(-1.5,1.5)],seg:10,seg2:7});
          }
          for(let i=0;i<5;i++){
            const X=j*(6.2+r()*2.5),Z=z-i*3;
            kut(g,1,.17,1,X,-.87,Z,gece);
            g.sil(.39,.87,i%2?kirmizi:altin,{p:[X,-.36,Z],isi:1.26,seg:10});
            kut(g,.87,.14,.87,X,.13,Z,gece);
          }
          g.kaya(14,'#624379',{p:[x*2.25,-2,z-9],s:[1,r.ar(.6,1.48),1]},r);
        }
      }
      ekle(g,d);
    }
    if(m.final.id==='vapur'){
      const g=new PK.Yapi();g.kure(.43,saf,{seg:9,seg2:6});
      for(let i=0;i<8;i++){const a=i?m.duman[0].clone():g.mesh({golge:false});O.sahne.add(a);m.duman.push(a)}
    }
    const y=new PK.Yapi();
    y.kure(.064,kislik?saf:'#ff95c6',{seg:6,seg2:4,s:kislik?[1,1,1]:[1.52,.33,1]});
    const n=O.kal==='dusuk'?70:185;
    m.parcacik=y.coklu(n,{golge:false});m.parcacik.frustumCulled=false;O.sahne.add(m.parcacik);
    m.toz=Array.from({length:n},()=>[r.ar(-11,11),r()*11,r()*29,r.ar(.75,1.7)]);
    m.mat=new T.Matrix4();
    O.w.step();
    if(O.cizer)O.su.kopuk(O.cizer,O.sahne,[0,-m.bit/2,26,m.bit+30],m.par.filter(([p])=>p.tip!=='sabit').map(([p])=>p.g));
  };
}
function hareket(O,m,t){
  for(const k of m.mods)if(k.ciz)k.ciz(O);
  const merkez=O.oy[O.ben]?.R.z||0;
  m.toz.forEach(([x,y,z,h],i)=>{
    const d=z+Math.floor((merkez+4-z)/29)*29;
    m.mat.makeRotationZ(t*h+i).setPosition(x+1.4*sin(t*h+z),10-((y+t*h)%11),d);
    m.parcacik.setMatrixAt(i,m.mat);
  });
  m.parcacik.instanceMatrix.needsUpdate=true;
}
const buz={ad:'Buz Fiyordu',ortam:'kutup',aciklama:'Teleferikte Boşluk ile tutun. A/D ile sallan, tekrar basıp bırak veya güvenli inişi bekle.',
  pal:['#ee4276',altin,buzul,'#3b7ef6',mor],su:['#4cc9ed','#194797'],etaplar:[kartopu,tel,yarik,parcala],manzara:dekor(true),zemin:kar,hareket};
const bahce={ad:'Fener Matsurisi',ortam:'gece',aciklama:'Davullardan sek, yelpazelere diren. Kâğıt kapıların altından C ile geç.',
  pal:[kirmizi,altin,pembe,mor,gece],su:['#9946aa','#242058'],etaplar:[davul,ruzgar,makas,nilufer],manzara:dekor(false),zemin:ahsap,hareket};
return {buz,bahce,fenerKart};
};
})(typeof window==='undefined'?globalThis:window);
