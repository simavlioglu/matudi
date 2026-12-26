/* Islak Parkur • hareketli etaplar. Yerel mesafe ileriye doğru artar.
   Aynı saat hem platformu hem uyarıyı hem de botların tahminini sürer. */
(function (G) {
'use strict';
const {PK, THREE:T}=G, {B,kis,eul:E}=PK;
const {sin,cos,PI,abs}=Math, yatay=E(0,0,PI/2), düz=E(PI/2,0,0);
const beyaz='#fff6dd', gece='#192641', nane='#43ffbc', sari='#ffcb42', nar='#ff4651';
function serit(g,x,d,w,l,c,y=.015,q){
  g.kutu([w,.025,l],c,{p:[x,y,-d],q,r:0});
}
function ok(g,x,d,y=.04,c=nane){
  for(const j of [-1,1])serit(g,x+j*.26,d,.73,.16,c,y,E(0,-j*.56,0));
}
function dose(p,x,d,w,l,c,zem,y=0){
  p.kutu([w,.74,l],c,{p:[x,y-.37,-d],zem,r:.1});
  if(!p.y)return;
  for(const j of [-1,1]){
    const a=x+j*(w/2-.14);
    serit(p.y,a,d,.1,l-.12,beyaz,y+.007);
    p.y.kutu([.05,.115,l-.17],gece,{p:[x+j*w/2,y-.39,-d],r:.02});
  }
}
function ilerle(O,b,l,x,mesafe=2.2){
  B.git(b,x,b.p.z-mesafe,1,O);
}
function etap(id,ad,L,ipucu,yap){
  return {id,ad,L,kur(A,s,r){
    const p=A.sabit(s), hareket=[];
    const ekle=(d,ciz,yer)=>{
      const k=A.kin(s+d);
      ciz(k);k.bitir();
      hareket.push(t=>yer(k,t,-s-d));
    };
    const bot=yap(p,ekle,r);
    p.bitir();
    return {ipucu,adim(t){for(const f of hareket)f(t)},bot};
  }};
}
const sarkit=etap('sarkit','Çan kulesi',23,'Sarı izde bekleme · Sarkacın arkasından geç',(p,ekle)=>{
  dose(p,0,11.5,6.6,23,'#4654a9');
  const konum=(i,t)=>sin(t*1.86+i*2.05)*.91;
  for(let i=0;i<3;i++){
    const d=4+i*7;
    if(p.y){
      serit(p.y,0,d,6.55,1.26,gece);
      for(let j=-5;j<=5;j++)serit(p.y,j*.57,d,.23,1.19,sari,.04,E(0,.35,0));
      for(const j of [-1,1])p.y.sil(.14,6.8,gece,{p:[j*3.56,2.6,-d]});
      p.y.sil(.18,7.4,sari,{p:[0,5.95,-d],q:yatay});
    }
    ekle(d,k=>{
      k.kure(1.09,nar,{p:[0,-5,0],zem:{vur:.74},seg:20});
      if(k.y){
        k.y.sil(.087,5,gece,{p:[0,-2.5,0]});
        k.y.halka(1.04,.095,beyaz,{p:[0,-5,0],q:düz});
        k.y.sil(.3,.45,sari,{p:[0,-3.86,0]});
      }
    },(k,t,z)=>k.yer(0,5.95,z,E(0,0,konum(i,t))));
  }
  return (O,b,l)=>{
    const i=kis(Math.ceil((l-4.9)/7),0,2);
    const x=sin(konum(i,O.t+kis((4+7*i-l)/5,.04,.55)))*5;
    ilerle(O,b,l,x>0?-1.78:1.78);
  };
});
const tram=etap('tram','Ray makası',24,'Mavi vagonu takip et · Boşluğu koşarak atla',(p,ekle)=>{
  const x=(i,t)=>sin(t*1.22+i*1.82)*1.64;
  for(let i=0;i<5;i++){
    const d=2.4+i*4.8;
    if(p.y)for(const j of [-1,1])p.y.sil(.086,9,gece,{p:[0,-.98,-d+j*.93],q:yatay});
    ekle(d,k=>{
      dose(k,0,0,3.96,3.42,i%2?'#169dd8':'#6364e3');
      if(k.y){
        ok(k.y,0,0);
        for(const j of [-1,1])k.y.sil(.25,.19,sari,{p:[j*1.52,-.76,.93],q:düz});
      }
    },(k,t,z)=>k.yer(x(i,t),0,z));
  }
  return (O,b,l)=>{
    const i=kis(Math.floor((l+1.6)/4.8),0,5);
    ilerle(O,b,l,i===5?0:x(i,O.t+.42)*.83);
    if(b.yerde && (l<0&&l>-.85||l>0&&l%4.8>3.05))B.zip(b);
  };
});
const kalp=etap('kalp','Nabız kapıları',22,'Kırmızı yükselir · Açılan şeride geç',(p,ekle)=>{
  dose(p,0,11,7.8,22,'#324277');
  const ac=(i,t)=>sin(t*2.12+i*1.55);
  for(let i=0;i<4;i++)for(const j of [-1,1]){
    const d=4+i*4.8;
    if(p.y)serit(p.y,j*1.93,d,3.78,1.36,sari);
    ekle(d,k=>{
      k.kutu([3.84,2.36,.92],nar,{p:[j*1.93,-1.18,0],r:.13});
      if(k.y){
        for(let a=-2;a<=2;a++)k.y.kutu([.28,.62,.05],beyaz,{p:[j*1.93+a*.62,-.57,.46],q:E(0,0,-.38),r:0});
        serit(k.y,j*1.93,0,3.6,.69,nane);
      }
    },(k,t,z)=>k.yer(0,-.06+2.19*kis(j*ac(i,t)*1.95,0,1),z));
  }
  return (O,b,l)=>{
    const i=kis(Math.ceil((l-4.6)/4.8),0,3),d=4+i*4.8-l;
    ilerle(O,b,l,d<0?0:(ac(i,O.t+kis(d/5,.05,.63))>0?-1.54:1.54),1.44);
    if(b.yerde&&d>1.1&&d<1.7)B.zip(b);
  };
});
const girdap=etap('girdap','Girdap diskleri',23,'Dönüşe karşı yön ver · Kenardan atla',(p,ekle)=>{
  for(let i=0;i<5;i++){
    const j=i%2?1:-1,d=2.3+4.6*i;
    ekle(d,k=>{
      k.sil(2.16,.94,i%2?'#f39532':'#168b9e',{p:[0,-.47,0],r:.1,seg:28});
      if(k.y){
        k.y.halka(1.96,.065,beyaz,{p:[0,0,0],q:düz});
        for(let n=0;n<8;n++)serit(k.y,1.46*cos(n*PI/4),1.46*sin(n*PI/4),.63,.18,sari,.02,E(0,n*PI/4+j*.36,0));
      }
    },(k,t,z)=>k.yer(j*.93,0,z,E(0,t*j*1.36,0)));
  }
  return (O,b,l)=>{
    const i=Math.floor((l+1.6)/4.6);
    ilerle(O,b,l,i>=5?0:(i%2?.63:-.63));
    if(b.yerde&&l>0&&l%4.6>3)B.zip(b);
  };
});
const jet=etap('jet','Ekspres hattı',27,'Solda düz yol · Sağda hız bandından zıpla',(p)=>{
  dose(p,-2.12,13.5,3.28,27,'#168d91',{akis:[0,1.32]});
  for(let i=0;i<4;i++){
    const d=2.7+i*7.2;
    dose(p,2.13,d,3.03,5.4,'#754abb',{akis:[0,-2.4]});
    if(p.y){
      for(let j=-1;j<=1;j++)ok(p.y,2.13,d+j*1.12);
      serit(p.y,2.13,d+2.34,2.88,.36,sari);
      ok(p.y,-2.12,d,.04,beyaz);
    }
  }
  return (O,b,l)=>{
    const hizli=b.z.bec>.62&&!(b.dus>1);
    ilerle(O,b,l,hizli?2.1:-2.1,1.65);
    if(hizli&&b.yerde&&l>0&&l%7.2>3.98)B.zip(b);
  };
});
const tarak=etap('tarak','Çifte süpürge',22,'Pembe kol yaklaşınca zıpla · Sonra yön değiştir',(p,ekle)=>{
  dose(p,0,11,8.1,22,'#5554a9');
  for(const j of [-1,1]){
    const d=j<0?6:16;
    if(p.y)p.y.halka(3.58,.06,sari,{p:[j*.5,.01,-d],q:düz,seg:40});
    ekle(d,k=>{
      k.sil(.45,1.32,gece,{p:[j*.5,.56,0]});
      k.kap(.17,6.7,'#ff548e',{p:[j*.5,.43,0],q:yatay,zem:{vur:.63}});
      if(k.y)for(let i=-4;i<=4;i++)k.y.sil(.19,.22,beyaz,{q:yatay,p:[j*.5+i*.77,.43,0]});
    },(k,t,z)=>k.yer(0,0,z,E(0,j*t*1.59,0)));
  }
  return (O,b,l)=>{
    ilerle(O,b,l,l<11?1.6:-1.6);
    if(b.yerde&&abs((l<11?6:16)-l)<2.7)B.zip(b);
  };
});
const tirman=etap('dalgaMerdiven','Dalga merdiveni',24,'Basamak yükselirken atla · Tepede yön değiştir',(p,ekle)=>{
  for(let i=0;i<8;i++){
    const d=i*3+1.5;
    ekle(d,k=>{
      dose(k,0,0,4.36,2.94,i%2?'#2c9ab9':'#3b77be');
      if(k.y)ok(k.y,0,0,.04,beyaz);
    },(k,t,z)=>k.yer(1.3*sin(i*.87),Math.min(i,7-i)*.42+.28*sin(t*2.1-i*.85),z));
  }
  return (O,b,l)=>{
    ilerle(O,b,l,1.3*sin(kis(Math.floor((l+1.44)/3),0,7)*.87));
    if(b.yerde&&l<13&&l%3>1.18)B.zip(b);
  };
});
const sapan=etap('sapanYol','Trambolin vadisi',26,'Yuvarlak yaydan sek · Havada sıradaki yaya dön',(p)=>{
  for(let i=0;i<5;i++){
    const d=2.1+i*5.4,x=i%2?.7:-.7;
    p.sil(2.28,1.26,'#a9468f',{p:[x,-.63,-d],zem:{sek:11.15},seg:24});
    if(p.y){
      p.y.halka(1.77,.11,sari,{p:[x,0,-d],q:düz});
      p.y.halka(.88,.07,nane,{p:[x,0,-d],q:düz});
      ok(p.y,x,d);
    }
  }
  return (O,b,l)=>{
    const i=kis(Math.floor((l+3)/5.4),0,5);
    ilerle(O,b,l,i===5?0:i%2?.48:-.48,3.15);
  };
});
const engel=[sarkit,tram,kalp,girdap,jet,tarak,tirman,sapan];
const P=PK.parkur, sec=P.secim;
P.secim=(H,r)=>{
  const a=sec(H,r);
  if(PK.ST?.mod!=='pm')return a;
  const imza=[5,7,3,1,2,0,4,6][P.HAR.findIndex(h=>h.ad===H.ad)];
  const yeni=r.kar(engel.filter(e=>e!==engel[imza]));
  a.splice(2,0,engel[imza]);a.splice(6,0,yeni[0]);a.splice(10,0,yeni[1]);
  return a;
};
P.uzat=(i,a)=>{
  const ek=[[jet,sarkit,tram,tarak],[tirman,kalp,girdap,jet],[tarak,sapan,kalp,sarkit]][i];
  return [...a.slice(0,2),ek[0],ek[1],a[2],ek[2],a[3],ek[3]];
};

// Süsler çarpışmaya katılmaz. Uzak kıyılar yarışın mevcut görünürlük listesine girer.
function festival(O,m){
  const H=m.har, [ana,alt,uc]=H.pal;
  const r=PK.zar(729), dusuk=O.kal==='dusuk';
  const donen=[];
  function ekle(g,x,y,d){
    const a=g.mesh({golge:false});
    a.position.set(x,y,-d);
    O.sahne.add(a);m.uzak.push([a,d]);
    return a;
  }
  function teker(x,d){
    const g=new PK.Yapi();
    for(const j of [-1,1])g.sil(.26,10.8,gece,{p:[j*1.94,3.7,0],q:E(0,0,j*.38),seg:8});
    g.sil([4.3,5.1],1.2,uc,{p:[0,-1.1,0]});
    ekle(g,x,0,d);
    const y=new PK.Yapi();
    for(const a of [6.53,7])y.halka(a,.12,a>6.7?alt:beyaz,{seg:54,isi:.42});
    y.sil(1,.88,ana,{q:düz});y.sil(.65,1,sari,{q:düz});
    for(let n=0;n<12;n++){
      const a=n*PI/6;
      y.sil(.075,6.9,beyaz,{p:[3.45*cos(a),3.45*sin(a),0],q:E(0,0,a-PI/2),seg:6});
      const x=6.75*cos(a),h=6.75*sin(a);
      y.kure(.88,H.pal[n%5],{p:[x,h,0],seg:12,seg2:8});
      y.kure(.57,gece,{p:[x,h,.4],seg:10,seg2:7});
      y.halka(.49,.069,beyaz,{p:[x,h,.73],seg:14,isi:.95});
    }
    donen.push(ekle(y,x,8.5,d));
  }
  function kule(x,d){
    const g=new PK.Yapi();
    for(let n=0;n<6;n++)g.sil([2.31-n*.22,2.55-n*.22],1.62,n%2?ana:beyaz,{p:[0,n*1.6,0],seg:14});
    g.sil(1.84,.45,gece,{p:[0,9,0]});
    g.sil(1.09,1.78,'#fff9a5',{p:[0,10,0],isi:1.65});
    g.sil([.15,1.89],1.52,ana,{p:[0,11.54,0]});
    for(let n=0;n<6;n++)g.sil(.09,1.86,gece,{p:[1.13*cos(n*PI/3),10,1.13*sin(n*PI/3)]});
    g.kaya(4.35,'#38577a',{p:[0,-1.6,0],s:[1,.7,1]},r);
    ekle(g,x,0,d);
  }
  function kiyida(x,d){
    const g=new PK.Yapi(), buz=H.ortam==='kutup',lav=H.ad==='Lav Vadisi';
    if(buz||lav){
      for(let i=-3;i<=3;i++){
        const h=r.ar(3,12),c=buz?['#55d4fa','#ccefff','#919ee8']:['#ff7732','#632c47','#36263b'];
        const a=-i*.14;
        g.sil([1,1.34],h,c[(i+3)%3],{p:[i*1.45,h*.46-1,0],seg:6,q:E(0,0,a)});
        g.sil([.01,1.05],2.72,buz?'#f6ffff':'#ffab1b',{p:[i*1.45-(h*.5+1.36)*sin(a),h*.46-1+(h*.5+1.36)*cos(a),0],q:E(0,0,a),seg:6,isi:lav?.65:0});
      }
    }else if(H.ad==='Mango Ormanı'){
      for(let i=-1;i<2;i++){
        const h=6+i*1.4;
        g.sil([.46,.92],h+2,'#874127',{p:[i*3,h/2-1,0]});
        g.kure(3.6,i?'#319964':'#79ce4e',{p:[i*3,h,0],seg:10,seg2:6});
        for(let j=0;j<5;j++)g.kure(.52,j%2?sari:'#ff7544',{p:[i*3+sin(j*2)*2,h-1.6,2.63],s:[.87,1.3,1]});
      }
    }else{
      const geceMi=H.ad==='Neon Limanı'||H.ad==='Fener Matsurisi';
      for(let i=0;i<3;i++){
        const h=r.ar(5,13);
        g.sil(.13,h+2,geceMi?gece:beyaz,{p:[(i-1)*3,h*.5-1,0]});
        for(let k=0;k<3;k++)g.halka(2.45-k*.55,.18,k%2?alt:ana,{p:[(i-1)*3,h,0],isi:geceMi?1.4:.3,seg:28});
        g.kure(.72,sari,{p:[(i-1)*3,h,0],isi:.8});
      }
    }
    ekle(g,x,0,d);
  }
  const lunapark=['Şişme Körfez','Şeker Diyarı','Bulut Sirki','Neon Limanı'].includes(H.ad);
  const deniz=['Korsan Koyu','Gelgit Limanı'].includes(H.ad);
  for(let n=0,d=29;d<m.bit+22;d+=dusuk?77:49,n++){
    const x=(n%2?-1:1)*(deniz?12.5:14.4);
    if(lunapark&&n%2===0)teker(x,d);
    else if(deniz)kule(x,d);
    else kiyida(x,d);
  }
  // Kuleler ve çıkışın iki yanında renkli yarış flamaları.
  for(const d of [6,m.final.s-2]){
    const g=new PK.Yapi();
    for(const j of [-1,1]){
      const x=4.65*j;
      g.sil(.12,7,gece,{p:[x,2.12,0]});
      g.kure(.26,sari,{p:[x,5.65,0]});
      for(let i=0;i<6;i++)for(let k=0;k<3;k++){
        g.kutu([.43,.42,.07],(i+k)%2?beyaz:gece,{p:[x+j*(.24+k*.42),5.32-i*.42,.1*sin(i+k)],r:.01});
      }
      g.halka(.51,.118,alt,{p:[x,2.58,0],isi:.8});
    }
    PK.dekor.ip(g,[-4.65,5.54,0],[4.65,5.54,0],18,[ana,beyaz,alt,uc],.81);
    ekle(g,0,0,d);
  }
  m.tekerler=donen;
}
const mod=PK.OYUN.parkur, dekor=mod.dekor, kare=mod.kare;
mod.dekor=function(O){dekor.call(this,O);festival(O,this)};
mod.kare=function(O,dt){
  kare.call(this,O,dt);
  for(const a of this.tekerler||[])if(a.visible)a.rotation.z=.16*O.t;
};
/* Yarış menüsü, oyunun kendi sahnesinde çizilir. */
P.iskele=function(sahne,ort,kal){
  const g=new PK.Yapi(), r=PK.zar(828),renk=['#ff5d46','#ffd23e','#16ccce','#8459cd','#fff7dd'];
  const ekle=gok=>{const mesh=gok.mesh();sahne.add(mesh);return mesh};
  const su=sahne.su=PK.su(sahne,ort,{pro:true,y:-.71,b:[180,210],c:[0,-19],sig:'#21dad1',derin:'#0b91be',dalga:.085,ayna:kal==='yuksek'});
  const ahsap='#d78743';
  for(let i=0;i<15;i++){
    const z=3.3-i*.51;
    g.kutu([8.25,.38,.5],['#edab65','#f5b86d','#ffc67f'][i%3],{p:[0,-.19,z],r:.05});
    for(const j of [-1,1])g.sil(.044,.02,gece,{p:[3.81*j,.004,z],seg:7});
  }
  for(const j of [-1,1])for(const z of [-3.52,2.5]){
    g.sil(.25,2.73,ahsap,{p:[4.12*j,-.4,z]});
    for(let h=0;h<3;h++)g.halka(.25,.045,beyaz,{p:[4.12*j,.63+h*.086,z],q:düz});
    g.sil(.29,.11,renk[0],{p:[4.12*j,.98,z]});
    g.halka(.52,.155,renk[0],{p:[4.12*j,.22,z+.35]});
    for(let h=0;h<4;h++)g.sil(.16,.22,beyaz,{p:[4.12*j+.52*cos(h*PI/2),.22+.52*sin(h*PI/2),z+.35],q:E(0,0,h*PI/2)});
  }
  const yol=[];
  for(let n=0;n<16;n++){
    const x=sin(n*.74)*2,z=-6.2-n*2.86;
    g.kutu([4.36,1.46,2.31],renk[n%4],{p:[x,-.49,z],r:.35});
    g.kutu([4.38,.18,2.33],beyaz,{p:[x,-.31,z],r:.085});
    ok(g,x,-z,.27,beyaz);
    if(n===2||n===7){
      const v=new PK.Yapi();
      for(let k=-6;k<=6;k++)v.sil(.23,.54,k%2?nar:beyaz,{q:yatay,p:[k*.54,0,0]});
      v.sil(.47,1.36,sari);const a=ekle(v);a.position.set(x,1,z);yol.push(a);
    }
  }
  for(let j of [-1,1]){
    const x=j*5.34;
    g.sil(.185,7.6,renk[2],{p:[x,2.42,-4.6]});
    g.kure(.34,sari,{p:[x,6.28,-4.6]});
  }
  PK.dekor.ip(g,[-5.34,6.16,-4.6],[5.34,6.16,-4.6],19,renk,1.07);
  for(let j of [-1,1])for(let n=0;n<7;n++){
    const x=j*(10+r()*3),z=-5.6*n-6;
    g.kaya(4.6,'#ffd991',{p:[x,-1.1,z],s:[1.06,.45,1]},r);
    if(j>0&&n===2){
      for(let i=0;i<7;i++)g.sil([1.56-i*.13,1.7-i*.13],1.4,i%2?beyaz:nar,{p:[x,i*1.4+1,z]});
      g.sil(1.45,.4,gece,{p:[x,10.3,z]});g.sil(.88,1.36,sari,{p:[x,11,z],isi:1.6});
      g.sil([.04,1.39],1.29,nar,{p:[x,12.26,z]});
    }else{
      const h=r.ar(3,6.4);
      for(let i=0;i<7;i++)g.sil(.23-i*.01,h/7+.04,i%2?'#9d5938':'#b06e41',{p:[x,1+i*h/7,z],seg:8});
      for(let i=0;i<9;i++){
        const a=i*PI*2/9;
        g.kure(1.86,i%2?'#8bcd37':'#32a263',{p:[x+cos(a)*1.38,h+.49+sin(i*7)*.28,z-sin(a)*1.38],q:E(0,a,0).multiply(E(0,0,-.34)),s:[1,.13,.29],seg:10,seg2:6});
      }
      for(let i=-1;i<=1;i++)g.kure(.34,'#88472a',{p:[x+i*.37,h+.03,z+.27]});
    }
    g.kaya(9.38,j>0?'#50aa8c':'#58b785',{p:[x*2.2,-1,z-17],s:[1,r.ar(.74,1.55),1]},r);
  }
  const kabin=new PK.Yapi();
  kabin.kutu([2.16,1.88,1.59],renk[0],{r:.34});
  kabin.kutu([2.2,.89,1.64],'#163d59',{p:[0,.21,0],r:.17});
  kabin.kutu([2.18,.13,1.61],sari,{p:[0,-.39,0],r:.04});
  for(let j of [-1,1])kabin.kutu([.11,1,1.68],beyaz,{p:[j*.43,.21,0],r:.03});
  kabin.sil(.078,1.1,gece,{p:[0,1.44,0]});
  kabin.sil(.3,.39,gece,{p:[0,2,0],q:düz});
  const a=ekle(kabin);
  g.sil(.065,54,gece,{q:yatay,p:[0,8,-15]});
  ekle(g);
  const reduit=matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {su,kare(cam,t){
    if(reduit)t=2;
    a.position.set(10*sin(t*.27),6,-15);a.rotation.z=.085*cos(t*.64);
    for(const q of yol)q.rotation.y=t*1.24;
    const dar=cam.aspect<1.22;
    cam.fov=41;cam.position.set(-2.7+.29*sin(t*.24),4.57,11.19);
    cam.lookAt(dar?-1.14:-3.02,dar?1.06:1.34,-1.2);
    cam.updateProjectionMatrix();
  }};
};
})(typeof window==='undefined'?globalThis:window);
