/* Çatı Kaçışı • kurucu 60 Hz, ortak kamera, yerel neon şehir */
(function(G){
'use strict';
const {PK}=G,{oyun,kart,daire,yol,yazi,kis,isik}=PK.arcade;
const altin='#ffe174',tur='#51ffe4',nar='#ff4872';
function kut(c,x,y,w,h,r,k){
 c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function kahraman(c,x,y,k,t,eg,uc){
 c.save();c.translate(x,y);if(eg)c.scale(1.25,.49);
 const b=uc?6:Math.sin(t*23)*10;
 for(const i of [-1,1])kut(c,i*b-5,-11,13,10,4,'#131633');
 yol(c,k,-6,-29,-36,-23+b*.36,-26,-17,-42,-14,-5,-19);
 kut(c,-13,-33,26,25,10,k);
 for(const i of [-1,1]){daire(c,i*11,-47,7,k);daire(c,i*11,-47,4,'#141932')}
 kut(c,-17,-49,36,28,12,k);kut(c,-6,-43,26,14,6,'#141932');
 daire(c,11,-37,3,'#fff');daire(c,2,-37,2,'#fff');c.restore()
}
function demo(j){return(c,t)=>{
 const x=43+t*85%226;
 kut(c,0,141,320,39,3,'#393464');kut(c,0,139,320,5,2,tur);
 if(j===1){c.strokeStyle=tur;c.lineWidth=3;c.beginPath();c.moveTo(180,30);c.lineTo(x,73);c.stroke();daire(c,180,30,9,altin)}
 if(j===2)kut(c,116,52,83,54,6,nar);
 kahraman(c,x,j===1?104:140-(j?0:Math.abs(Math.sin(t*4))*73),altin,t,j===2,false)
}}
function turKur(m,O,n){
 m.el=n;m.saat=0;m.bekle=0;m.duvar=-700;m.on=0;m.cati=[];
 const r=PK.zar((O.tohum+n*7927)>>>0);
 let x=-420,h=465;
 for(let i=0;i<65;i++){
  const w=i?Math.floor(r.ar(320,540)):1000;
  const tip=i?(i+n)%5:0;
  m.cati.push({x,h,w,tip,kanca:x+w+42,ust:h-285});
  x+=w+(tip===3?171:Math.floor(r.ar(60,119)));
  h=kis(h+Math.floor(r.ar(-74,85)),354,508)
 }
 m.kos=Array.from({length:O.n},(_,i)=>({x:-i*9,y:465,v:260,dy:0,j:0,zem:true,oldu:false,ip:-1,son:-1,engel:-1,eg:false,cp:0}))
}
function bol(m,p){
 while(m.cati[p.cp+1]&&p.x>=m.cati[p.cp+1].x)p.cp++;
 return m.cati[p.cp]
}
function kos(m,O,p,g,dt){
 const q=bol(m,p),eski=p.y;
 const hiz=323+m.el*18+Math.min(98,m.saat*4);
 p.eg=!!(g.egil||g.z>.5);
 const zip=g.zip&&!p.bas;p.bas=g.zip;
 if(zip)p.tam=.13;
 if(p.tam>0&&p.j<1){
  p.dy=p.j?-438:-515;p.j++;p.zem=false;p.ip=-1;p.tam=0
 }
 p.tam-=dt;
 if(!g.it&&p.ip>=0){p.ip=-1;p.v+=66;p.dy=Math.min(-185,p.dy)}
 const uzak=q.kanca-p.x;
 if(g.it&&p.ip<0&&p.son!==p.cp&&uzak<268&&uzak>16){
   p.ip=p.son=p.cp;p.uzun=Math.hypot(uzak,p.y-q.ust);p.dy=Math.min(p.dy,-140);p.zem=false
 }
 p.v+=(hiz+(g.x||0)*40-p.v)*dt*(p.v<hiz?3.6:1.35);
 p.dy+=1220*dt;p.x+=p.v*dt;p.y+=p.dy*dt;
 if(p.ip>=0){
  const a=m.cati[p.ip],dx=p.x-a.kanca,dy=p.y-a.ust,d=Math.hypot(dx,dy)||1;
  p.uzun=Math.max(135,p.uzun-240*dt);
  if(d>p.uzun){
   const v=Math.max(0,(dx*p.v+dy*p.dy)/d);
   p.x=a.kanca+dx*p.uzun/d;p.y=a.ust+dy*p.uzun/d;
   p.v-=v*dx/d;p.dy-=v*dy/d
  }
  p.v=kis(p.v+450*dt,250,640);
  if(dx>32){p.ip=-1;p.dy=Math.min(-162,p.dy);p.v+=50}
 }
 const b=bol(m,p),l=p.x-b.x;
 p.zem=false;
 if(l<=b.w&&p.dy>=0&&eski<=b.h+3&&p.y>=b.h){
  p.y=b.h;p.dy=0;p.zem=true;p.j=0;
  if(b.tip===4&&l>b.w-110)p.v=Math.max(570,p.v)
 }
 if(l>b.w+34&&p.j===0)p.j=1;
 const ag= b.tip===1, engel=ag||b.tip===2;
 if(engel&&p.engel!==p.cp&&Math.abs(l-b.w*.47)<27&&
   (ag?!p.eg&&p.y>b.h-107:p.y>b.h-52)){
  p.engel=p.cp;p.v=62;p.dy=-170;p.y-=6;p.sersem=m.saat+.42
 }
 const next=m.cati[p.cp+1];
 if(next&&next.x-p.x<20&&next.x>p.x&&p.y>next.h+6&&p.y<next.h+119){
   if(zip||p.dy<0){p.dy=-505;p.y=next.h-2;p.v=342;p.j=1}
   else{p.x=next.x-14;p.v=0;p.dy=Math.min(100,p.dy);p.j=0}
 }
 if(p.y>640){
  p.y=b.h-30;p.x=b.x+b.w-82;p.v=164;p.dy=0;p.ip=-1;p.j=0
 }
}
oyun({
 id:'cati',ad:'Çatı Kaçışı',alt:'Gece yarısı kanca yarışı',renk:'#5ce4cb',renk2:'#ff5399',sure:99,
 hareketAd:'Yön',tuslar:[['D','Hızlan'],['Boşluk','Zıpla'],['E','Kanca'],['C','Kay']],
 tusAd:['Zıpla','Kanca','','Kay'],
 kurallar:[kart('Gölgeye yakalanma','Otomatik koşarsın. D ile hızlan. Üç yarışta en çok yıldızı topla.',demo(0)),kart('Kanca','Sarı halkaya yaklaşınca E basılı tut. Erken bırakırsan ileri fırlarsın.',demo(1)),kart('Sıyrıl','Pembe tabelada C ile kay. Kasada Boşluk ile zıpla.',demo(2))],
 hazirla(O){turKur(this,O,0)},
 bot(O,b){
  const p=this.kos[b.i];if(!p||p.oldu||this.bekle)return;
  const q=bol(this,p),l=p.x-q.x,g=b.gir,uz=q.w-l;
  const bec=b.z.bec;
  g.x=bec*.91;g.egil=q.tip===1&&Math.abs(l-q.w*.47)<73;
  g.it=p.ip>=0||uz<165&&((p.cp*7+b.i*13+this.el)%10<bec*7);
  if(p.zem&&(uz<48+b.i*3||q.tip===2&&q.w*.47-l<94&&q.w*.47>l))g.zip=1;
 },
 oynat(O,dt){
  if(this.bekle){
   if(O.t>=this.bekle){if(this.el===2)this.tamam=true;else turKur(this,O,this.el+1)}
   return
  }
  this.saat+=dt;
  this.kos.forEach((p,i)=>{if(!p.oldu)kos(this,O,p,O.oy[i].gir,dt)});
  const canli=this.kos.filter(p=>!p.oldu);
  this.on=Math.max(...canli.map(p=>p.x));
  this.duvar=this.on-Math.max(220,708-Math.max(0,this.saat-5)*28);
  const sira=this.kos.map((p,i)=>i).filter(i=>!this.kos[i].oldu).sort((i,j)=>this.kos[j].x-this.kos[i].x);
  for(let j=sira.length-1;j>0;j--){
   const p=this.kos[sira[j]];
   if(p.x<this.duvar||this.saat>=27){p.oldu=true;this.puan[sira[j]]+=Math.max(0,4-j);sira.pop()}
  }
  if(sira.length===1){
   this.kaz=sira[0];this.puan[this.kaz]+=6;this.bekle=O.t+1.85
  }
 },
 paket(){return [this.el,this.saat,this.on,this.duvar,this.bekle,this.kaz,this.kos.map(p=>[Math.round(p.x),Math.round(p.y),p.ip,+p.eg,+p.oldu,+p.zem,p.sersem||0])]},
 al(O,d){
  if(this.el!==d[0]){turKur(this,O,d[0]);this.iz.clear()}
  [this.el,this.saat,this.on,this.duvar,this.bekle,this.kaz]=d;
  d[6].forEach(([x,y,ip,eg,oldu,zem,sersem],i)=>Object.assign(this.kos[i],{x,y,ip,eg,oldu,zem,sersem}))
 },
 ciz(O,c,dt){
  const t=this.saat,sol=this.on-745;
  const gr=c.createLinearGradient(0,0,0,580);
  gr.addColorStop(0,'#101334');gr.addColorStop(.54,['#924595','#1c86ae','#e66372'][this.el]);gr.addColorStop(.78,'#ffb483');gr.addColorStop(1,'#3a215e');
  c.fillStyle=gr;c.fillRect(-135,-70,1280,790);
  isik(c,739,167,148,'#ffb78770');daire(c,739,167,72,'#fff2c7');
  for(let i=0;i<78;i++)daire(c,(i*349)%1170-78,(i*137)%213,1.2,'#fff9');
  for(let j=0;j<3;j++){
   const a=sol*(.08+.13*j);
   for(let n=Math.floor(a/78)-2;n<a/78+16;n++){
    const x=n*78-a,y=305+j*75+Math.sin(n*17.67+j)*92;
    kut(c,x,y,75,560,3,['#533574','#32285b','#1e2145'][j]);
    if(n%3===0){kut(c,x+35,y-55,3,55,0,'#362a60');daire(c,x+36,y-55,4,nar)}
    for(let k=0;k<18;k++)if((n+k)%3)kut(c,x+9+k%4*16,y+14+Math.floor(k/4)*19,8,5,1,k%3?'#ffdfaa68':'#67fff889')
   }
  }
  c.save();c.translate(-sol,0);
  for(const q of this.cati){
   if(q.x+q.w<sol-210||q.x>sol+1200)continue;
   const x=q.x,y=q.h,w=q.w;
   kut(c,x,y,w,445,7,'#101429');kut(c,x,y,w,15,5,'#5763ab');kut(c,x,y,w,5,3,tur);
   for(let i=8;i<w-21;i+=36)kut(c,x+i,y+33,21,9,1,'#282e59');
   if(q.tip===1){kut(c,x+w*.47-28,y-111,56,78,8,nar);yazi(c,'↓',x+w*.47,y-55,38)}
   if(q.tip===2){kut(c,x+w*.47-25,y-48,50,48,6,'#f88939');yazi(c,'↑',x+w*.47,y-11,32)}
   if(q.tip===4)for(let j=0;j<3;j++)yazi(c,'»',x+w-92+j*30,y-4,35,tur);
   kut(c,q.kanca-2,-60,4,q.ust+60,1,'#141933');
   isik(c,q.kanca,q.ust,41,'#ffcd5680');daire(c,q.kanca,q.ust,16,altin);daire(c,q.kanca,q.ust,10,'#1e2544');yazi(c,'E',q.kanca,q.ust+5,14)
  }
  const moi=O.ben;
  for(const i of [...this.kos.keys()].sort((i,j)=>(i===moi)-(j===moi))){
   const p=this.kos[i];if(p.oldu)continue;
   const [x,y]=this.konum(O,i,p.x,p.y,dt),k=this.forma(O,i);
   if(p.ip>=0){
    const a=this.cati[p.ip];c.strokeStyle=tur;c.lineWidth=3;c.beginPath();c.moveTo(x,y-30);c.lineTo(a.kanca,a.ust);c.stroke()
   }
   if(i===moi){isik(c,x,y-27,53,'#fff5b970');yol(c,altin,x-8,y-65,x+8,y-65,x,y-56)}
   kahraman(c,x,y,k,t+i,p.eg,!p.zem);
   if(i===moi||Math.abs(this.kos[moi].x-x)>64||this.kos[moi].oldu)yazi(c,i===moi?'SEN':O.oy[i].ad,x,y-73,15,i===moi?altin:k);
   if(p.sersem>t)yazi(c,'✦',x,y-49,22,altin)
  }
  c.restore();
  const dx=this.duvar-sol;
  kut(c,-130,-65,130+dx,770,0,'#100b26b9');kut(c,dx,-65,5,770,0,nar);
  for(let i=0;i<15;i++)yol(c,nar,dx,i*51-50,dx+13,i*51-23,dx,i*51);
  yazi(c,'ÇATI KAÇIŞI   /   '+(this.el+1)+' • 3',468,21,23,altin);
  yazi(c,'★ '+this.puan[moi]+'     '+this.kos.filter(p=>!p.oldu).length+' koşucu',468,52,19);
  if(this.bekle||this.kos[moi].oldu){
   kut(c,211,160,578,64,25,'#101529e8');
   yazi(c,this.bekle?O.oy[this.kaz].ad+'  +6 ★':'Elendin · Yarışı izle',500,201,27,altin)
  }
 }
});
})(typeof window==='undefined'?globalThis:window);

