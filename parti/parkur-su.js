/* Balonun varış noktası atış anında sabitlenir. Yön değiştiren oyuncu kaçar.
   İsabet ve seri hesapları yalnızca kurucuda yapılır. */
(function(G){
'use strict';
const {PK,THREE:T}=G, M=PK.OYUN.parkur, {D,kis}=PK;
const {kur,hakem,olay,kare,kullan,ver,hudKare}=M;
const uygun=p=>p.canli&&!p.gizli&&!p.bitis&&p.durum!==D.BEKLE;
function hedef(O,p){
  const aday=O.oy.filter(q=>q!==p&&uygun(q)&&(!O.takimli||p.takim!==q.takim)&&p.p.distanceTo(q.p)<21);
  const puan=q=>p.p.distanceTo(q.p)+(q.p.z>p.p.z+.4?11:0);
  return aday.sort((a,b)=>puan(a)-puan(b))[0];
}
function at(O,p,q){
  const t=O.t, sure=.93, x=q.p.x+kis(q.v.x*.64,-2,2),z=q.p.z+kis(q.v.z*sure,-6,6);
  O.olay('suAt',[p.i,q.i,t,sure,p.p.x,p.p.y+.55,p.p.z,x,q.p.y,z]);
}
function patla(O,m,a){
  const [i,,,,,,,x,y,z]=a;
  let sonuc=0;
  for(const p of O.oy){
    if(!uygun(p)||p.i===i||p.kor2>O.t||p.koru>O.t||O.takimli&&p.takim===O.oy[i].takim)continue;
    if(Math.hypot(p.p.x-x,p.p.z-z)>1.94||Math.abs(p.p.y-y)>1.36)continue;
    if(p.siper>O.t || (p.bot&&O.sans()<.23)){
      m.hizla(O,p.i,1.23,1.4);
      O.olay('yaz',[p.i,'Savuşturdun!  + Hız','#68ffd6']);
      continue;
    }
    const yon=p.p.x>=x?1:-1;
    m.vurY(O,p,yon*3.15,2.8,1.85);
    m.hizla(O,p.i,.78,.95);
    if(!sonuc&&m.pmMod==='savas'&&m.isabet[i]<4&&!O.oy[i].bitis){
      sonuc=1;
      O.olay('suPuan',[i,m.isabet[i]+1],true);
    }
  }
  O.olay('suPatla',[x,y,z]);
}
function seri(O,m,p){
  if(p.sonDus!==(p.dus||0)){
    p.sonDus=p.dus||0;
    p.temiz=0;
  }
  if(!p.cp||p.cp===p.gecen)return;
  p.gecen=p.cp;
  p.temiz=p.etaptaDustu?0:(p.temiz||0)+1;
  p.etaptaDustu=false;
  if(p.temiz>=m.seriPuan[p.i]+2&&m.seriPuan[p.i]<6){
    O.olay('seriPuan',[p.i,m.seriPuan[p.i]+2],true);
    m.hizla(O,p.i,1.17,1.7);
  }
}
function goruntu(O){
  const g=new PK.Yapi();
  g.kure(.42,'#169afa',{s:[1,1.16,1],seg:16,pz:.18});
  g.kure(.13,'#eaffff',{p:[-.17,.22,.29]});
  g.sil([.115,.065],.15,'#2054a4',{p:[0,.51,0]});
  const top=g.mesh(),iz=new T.Mesh(new T.RingGeometry(1.69,1.94,48),new T.MeshBasicMaterial({color:0xff5b31,side:T.DoubleSide,transparent:true,opacity:.92,depthWrite:false}));
  iz.rotation.x=-Math.PI/2;
  O.sahne.add(top,iz);
  return {top,iz};
}
Object.assign(M,{
  kur(O){
    this.balon=[];this.izler=[];
    this.seriPuan=Array(8).fill(0);this.isabet=Array(8).fill(0);
    kur.call(this,O);
  },
  ver(O,p,k){
    if(this.pmMod==='savas'||(this.pmMod!=='seri'&&O.sans()<.2)){
      O.olay('es',[p.i,'balon',k],true);return;
    }
    if(this.pmMod==='seri'){O.olay('es',[p.i,'turbo',k],true);return}
    ver.call(this,O,p,k);
  },
  kullan(O,p){
    if(!uygun(p)||!O.host||this.duduk)return false;
    if(this.es[p.i]!=='balon')return kullan.call(this,O,p);
    if(this.esT[p.i]>O.t)return true;
    const q=hedef(O,p);
    if(!q){
      if(!p.bot)O.olay('yaz',[p.i,'21 m içinde rakip ara','#82edff']);
      return true;
    }
    O.olay('es',[p.i,null,-1],true);
    p.dolum=O.t+7;
    at(O,p,q);
    return true;
  },
  hakem(O,dt){
    if(!this.duduk){
      for(const p of O.oy){
        if(!uygun(p))continue;
        if(p.gir.egil&&!p.siperBas&&!(p.siperBekle>O.t)){
          p.siper=O.t+.42;p.siperBekle=O.t+1.15;
        }
        p.siperBas=!!p.gir.egil;
        if(this.pmMod==='savas'&&!this.es[p.i]&&O.t>=(p.dolum||2)){
          O.olay('es',[p.i,'balon',-1],true);
        }
      }
      this.balon=this.balon.filter(a=>{
        if(O.t<a[2]+a[3])return true;
        patla(O,this,a);return false;
      });
    }
    hakem.call(this,O,dt);
    if(this.pmMod==='seri')for(const p of O.oy){
      if(!p.temizM)p.etaptaDustu=true;
      seri(O,this,p);
    }
  },
  olay(O,k,d){
    if(k==='suAt'){
      this.balon.push(d);
      if(O.sahne&&d[1]===O.ben){PK.ses('uyari',.7);PK.UI.yazi('Balon!  Yana kaç veya C',-1,'#ffc851')}
      return;
    }
    if(k==='suPatla'){
      if(O.sahne){O.efekt.sac(...d,29,['#74eaff','#248cff','#fff'],1.35);PK.ses('vur',.45)}
      return;
    }
    if(k==='suPuan'||k==='seriPuan'){
      const seri=k==='seriPuan';
      (seri?this.seriPuan:this.isabet)[d[0]]=d[1];
      if(O.sahne&&d[0]===O.ben)PK.UI.yazi(seri?'Temiz ikili!  +2':'İsabet!  +1',-1,'#75ffda');
      return;
    }
    olay.call(this,O,k,d);
  },
  kare(O,dt){
    kare.call(this,O,dt);
    if(!O.host)this.balon=this.balon.filter(a=>O.t<a[2]+a[3]);
    for(let n=0;n<Math.max(this.balon.length,this.izler.length);n++){
      const a=this.balon[n],v=this.izler[n]||(this.izler[n]=goruntu(O));
      v.top.visible=v.iz.visible=!!a;
      if(!a)continue;
      const [i,j,t,sure,x0,y0,z0,x,y,z]=a,u=kis((O.t-t)/sure,0,1);
      v.top.position.set(PK.lerp(x0,x,u),PK.lerp(y0,y,u)+12*u*(1-u),PK.lerp(z0,z,u));
      v.iz.position.set(x,Math.max(.12,y-.74),z);
      v.iz.scale.setScalar(.62+.38*u);
      v.iz.material.color.setHex(u>.57?0xff3952:0xffcf32);
    }
  },
  hudKare(O,...args){
    hudKare.call(this,O,...args);
    const m=O.mod,y=Object.getPrototypeOf(m).h_||m.h_,i=O.ben;
    if(!y||!y.stil||O.oy[i].bitis)return;
    const a=m.balon.find(a=>a[1]===i);
    if(a&&O.t-a[2]>.48&&O.oy[i].canli){y.esya.textContent='C  ·  Şimdi savuştur!';y.esya.style.background='#ff544f';y.esya.classList.add('var')}
    if(m.pmMod==='savas')y.stil.textContent='İsabet  '+m.isabet[i]+' / 4';
    if(m.pmMod==='seri')y.stil.textContent='Seri bonusu  +'+m.seriPuan[i]+' / 6';
  }
});
})(typeof window==='undefined'?globalThis:window);
