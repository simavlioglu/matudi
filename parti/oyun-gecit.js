/* Islak Parkur. Her güvenli platformda isteğe bağlı yan hedef.
   Aynı geçit tekrar puan vermez, kaçırınca ceza yok. */
(function(G){
 'use strict';
 const {PK,THREE:T}=G,m=PK.OYUN.parkur;
 const {kur,hakem,olay,kare,hudKur,hudKare}=m;
 const renk='#61ffe0',altin='#ffca41';
 m.kur=function(O){
  kur.call(this,O);
  this.gecitler=[];this.seri=Array(O.n).fill(0);this.sonG=Array(O.n).fill(-2);
  this.alinan=Array.from({length:O.n},()=>new Set());
  for(let i=0;i<this.mods.length;i++){
   let bol=this.mods[i];if(bol.son)continue;
   let g={i,x:(i%2===0?1:-1)*(1.76+.15*(O.tohum%3)),s:bol.s+bol.L+1.05};
   this.gecitler.push(g);if(!O.sahne)continue;
   const a=g.kok=new T.Group();O.sahne.add(a);a.position.set(g.x,1.1,-g.s);
   function halka(r,b,k){const z=new T.Mesh(new T.TorusGeometry(r,b,8,40),new T.MeshBasicMaterial({color:new T.Color(k).convertSRGBToLinear()}));a.add(z);return z}
   halka(1.02,.067,altin);halka(.89,.018,renk);
   const merkez=g.yildiz=new T.Mesh(new T.OctahedronGeometry(.33),new T.MeshStandardMaterial({color:0x36ffcf,emissive:0x148588,roughness:.2,flatShading:true}));
   merkez.scale.y=1.45;a.add(merkez);
  }
 };
 m.hakem=function(O,dt){
  hakem.call(this,O,dt);if(O.bitti||this.duduk)return;
  for(const p of O.oy){
   if(!p.canli||p.bitis||p.gizli||p.p.y<.5||p.p.y>2.3)continue;
   for(const g of this.gecitler){
    if(this.alinan[p.i].has(g.i)||Math.abs(-p.p.z-g.s)>.54||Math.abs(p.p.x-g.x)>.97)continue;
    const n=this.sonG[p.i]===g.i-1?Math.min(3,this.seri[p.i]+1):1;
    p.stil=(p.stil||0)+3*n;
    O.olay('gecit',[p.i,g.i,n],true);
    if(p.yerde){const v=p.b.linvel();p.b.setLinvel({x:v.x,y:v.y,z:Math.max(-8.6,v.z-1.8)},true)}
   }
  }
 };
 m.olay=function(O,k,d){
  if(k!=='gecit')return olay.call(this,O,k,d);
  const [i,j,n]=d;this.alinan[i].add(j);this.seri[i]=n;this.sonG[i]=j;
  if(!O.sahne)return;
  const p=O.oy[i];if(p&&O.efekt)O.efekt.sac(p.p.x,p.p.y+.5,p.p.z,15,[renk,altin,'#ffffff'],1);
  if(i===O.ben)PK.UI.yazi('Geçit ×'+n+'   +'+3*n+' stil',i,altin)
 };
 m.kare=function(O,dt){
  kare.call(this,O,dt);
  for(const g of this.gecitler){
   g.kok.visible=!this.alinan[O.ben]?.has(g.i)&&Math.abs(O.kam.position.z+g.s)<65;
   g.yildiz.rotation.y=O.t*2.9;g.yildiz.position.y=.12*Math.sin(4*O.t+g.i)
  }
 };
 m.hudKur=function(h,S,el){
  hudKur.call(this,h,S,el);const d=el('div','yolSeri','',h);
  d.style.cssText='position:absolute;top:15%;left:50%;transform:translateX(-50%);font-size:clamp(12px,1.5vw,18px);padding:6px 16px;border-radius:18px;background:#151839dc;color:#ffdf83;font-weight:800;white-space:nowrap';
 };
 m.hudKare=function(O,dt,h){
  hudKare.call(this,O,dt,h);
  const d=h?.querySelector('.yolSeri'),p=O.oy[O.ben],a=O.mod;if(!d||!p)return;
  d.hidden=!!(a.har.hud||p.bitis||!p.canli||p.gizli);
  const k=a.mods.find(k=>k.s+k.L>-p.p.z);
  d.textContent=(k?k.ad:'Taç Halkası')+'   •   ◇ '+a.alinan[p.i].size+' / '+a.gecitler.length;
 };
})(typeof window==='undefined'?globalThis:window);
