/* Bomba Ustası • kapalı salon turnuvası */
(function(G){
'use strict';
const {oyun,kis,kart,yazi,daire,isik}=G.PK.arcade;
const W=17,H=11,F=54,X=68,Y=54,yon=[1,-1,W,-W],sari='#ffce4b',yesil='#69ffce';
const bas=[18,168,32,154,25,161,86,100],yer=i=>[X+F*(i%W),Y+F*Math.floor(i/W)];
function kutu(c,x,y,k){
 c.fillStyle='#120e27';c.beginPath();c.roundRect(x-25,y-25,50,54,9);c.fill();
 c.fillStyle=k===2?'#954825':'#344263';c.beginPath();c.roundRect(x-25,y-30,50,51,8);c.fill();
 c.fillStyle=k===2?'#d7853a':'#586d99';c.beginPath();c.roundRect(x-23,y-30,46,43,7);c.fill();
 if(k===2){
  c.strokeStyle='#ffbe67';c.lineWidth=4;c.strokeRect(x-19,y-26,38,36);
  c.beginPath();c.moveTo(x-18,y-26);c.lineTo(x+18,y+10);c.moveTo(x+18,y-26);c.lineTo(x-18,y+10);c.stroke()
 }else{c.fillStyle='#8b9bc4';c.fillRect(x-17,y-29,34,3);c.fillStyle='#394974';c.fillRect(x-12,y-17,24,14)}
}
function bomba(c,x,y,t){
 const k=t<.6?'#ff4369':'#17182c';
 daire(c,x,y,21,'#070a26');daire(c,x,y-4,19,k);daire(c,x-6,y-12,5,'#b7c7ec');
 c.fillStyle='#ffae45';c.fillRect(x-3,y-27,6,7);isik(c,x,y-28,13,sari);daire(c,x,y-28,4,'#fff');
 yazi(c,Math.max(.1,t).toFixed(1),x,y+4,14)
}
function demo(i){return(c,t)=>{
 for(let x=0;x<6;x++)for(let y=0;y<3;y++)if((x+y)%3===0)kutu(c,x*54+25,y*54+40,2);
 if(i===0||t%2<1.4)bomba(c,158,90,2-t%2);else{c.fillStyle=sari;c.fillRect(12,74,296,32);c.fillRect(142,0,32,180)}
 if(i===2)yazi(c,'+5',236,124,32,yesil)
}}
oyun({
 id:'usta',ad:'Bomba Ustası',alt:'Sandık kır, zincirleme patlat, seri yap',renk:'#fb7044',renk2:'#ffce62',sure:70,
 hareketAd:'Yön',tuslar:[['WASD','Yön'],['Boşluk','Bomba']],tusAd:['Bomba','','',''],
 kurallar:[kart('Fitili yak','Boşluk ile bomba bırak. Patlamadan önce köşeye kaç.',demo(0)),kart('Zincirleme patlama','Alev başka bir bombaya değerse onu da patlatır. Taşlar korur.',demo(1)),kart('Seri yap','Sandık 1, rakip 5 puan. Yıldızları al, menzilin artsın. Vurulunca geri dönersin.',demo(2))],
 hazirla(O){
  this.tahta=Array.from({length:W*H},(_,i)=>{
   let x=i%W,y=i/W|0;
   if(!x||!y||x===W-1||y===H-1||(!(x%2)&&!(y%2)))return 1;
   if(bas.some(j=>i===j||yon.includes(i-j)))return 0;
   return O.sans()<.69?2:0
  });
  this.kisi=bas.slice(0,O.n).map(i=>({i,once:i,k:0,h:0,r:2,a:0}));
  this.b=[];this.f=[];this.hediye=[];this.alan=0
 },
 tehlike(n){
  const a=[n.i];
  for(let d of yon)for(let k=1;k<=n.r;k++){
   const i=n.i+d*k;if(this.tahta[i]===1)break;a.push(i);if(this.tahta[i]===2)break
  }
  return a
 },
 bos(i){return this.tahta[i]===0&&!this.b.some(b=>b.i===i)},
 bot(O,p){
  const o=this.kisi[p.i],g=p.gir;if(o.k>0||o.h>1.25)return;
  const risk=new Set(this.f.map(f=>f.i));for(let n of this.b)for(let k of this.tehlike(n))risk.add(k);
  g.zip=0;
  const yakin=yon.some(d=>this.tahta[o.i+d]===2||this.kisi.some(q=>q.i===o.i+d));
  if(yakin&&!risk.has(o.i)&&o.a<=0&&O.sans()<.45)g.zip=1;
  const sirala=d=>{
   const i=o.i+d;
   return (risk.has(i)?-15:0)+(i===o.once?-2:0)+(this.hediye.includes(i)?9:0)+yon.filter(j=>this.bos(i+j)&&!risk.has(i+j)).length+O.sans()*3
  };
  let opt=yon.filter(d=>this.bos(o.i+d)).map(d=>[d,sirala(d)]).sort((a,b)=>b[1]-a[1]);
  let d=opt[0]?.[0]||0;if(opt[0]?.[1]<-8&&!risk.has(o.i))d=0;
  g.x=Math.abs(d)===1?d:0;g.z=Math.abs(d)===W?d/W:0
 },
 oynat(O,dt){
  this.f=this.f.filter(f=>(f.t-=dt)>0);
  if(O.t>48&&!this.alan){
   this.alan=1;for(let i=0;i<W*H;i++)if(this.bos(i)&&this.kisi.every(o=>o.i!==i)&&!this.hediye.includes(i)&&O.sans()<.23)this.tahta[i]=2
  }
  this.kisi.forEach((o,j)=>{
   const g=O.oy[j].gir;o.a-=dt;o.h-=dt;o.k-=dt;
   if(o.h>1.25)return;
   if(g.zip&&o.a<=0&&this.bos(o.i)&&this.b.filter(n=>n.j===j).length<2){
    this.b.push({i:o.i,j,t:2,r:o.r});o.a=.54
   }
   const d=Math.abs(g.x)>Math.abs(g.z)?Math.sign(g.x):Math.sign(g.z)*W;
   if(d&&o.k<=0&&this.bos(o.i+d)){o.once=o.i;o.i+=d;o.k=.164;
    if(this.hediye.includes(o.i)){o.r=Math.min(5,o.r+1);this.puan[j]+=2;this.hediye.splice(this.hediye.indexOf(o.i),1)}
   }
  });
  for(let n of this.b)n.t-=dt;
  let n;
  while((n=this.b.find(b=>b.t<=0))){
   this.b.splice(this.b.indexOf(n),1);
   for(let i of this.tehlike(n)){
    this.f.push({i,j:n.j,t:.38});
    if(this.tahta[i]===2){this.tahta[i]=0;this.puan[n.j]++;if(O.sans()<.2)this.hediye.push(i)}
    const b=this.b.find(z=>z.i===i);if(b)b.t=0
   }
  }
  this.kisi.forEach((o,j)=>{
   if(o.h>0)return;const f=this.f.find(a=>a.i===o.i);if(!f)return;
   if(f.j!==j)this.puan[f.j]+=5;else this.puan[j]=Math.max(0,this.puan[j]-2);
   o.i=o.once=bas[j];o.h=2.45;o.r=2;o.k=0
  })
 },
 paket(){return [this.tahta.join(''),this.kisi.map(a=>[a.i,a.once,Math.round(a.k*100),Math.round(a.h*100),a.r]),this.b.map(b=>[b.i,Math.round(b.t*100)]),this.f.map(f=>f.i),this.hediye.slice()]},
 al(O,d){this.tahta=d[0].split('').map(Number);this.kisi=d[1].map(([i,once,k,h,r])=>({i,once,k:k/100,h:h/100,r}));this.b=d[2].map(([i,t])=>({i,t:t/100}));this.f=d[3].map(i=>({i}));this.hediye=d[4]},
 ciz(O,c){
  c.fillStyle='#171836';c.fillRect(-400,-150,1850,1000);isik(c,550,280,690,'#524291');
  const a=this.kisi[O.ben||0];
  yazi(c,(O.t>48?'SON DALGA':'BOMBA USTASI')+'    /    Menzil  '+(a?.r||2),493,9,20,sari);
  this.tahta.forEach((v,i)=>{let [x,y]=yer(i);c.fillStyle=i%2?'#29365a':'#222c4d';c.fillRect(x-27,y-27,54,54);if(v)kutu(c,x,y,v)});
  for(let i of this.hediye){const [x,y]=yer(i);isik(c,x,y,30,'#ffc53b');yazi(c,'★',x,y+9,28,sari)}
  for(let n of this.b)bomba(c,...yer(n.i),n.t);
  for(let f of this.f){const [x,y]=yer(f.i);c.fillStyle='#ff673d';c.fillRect(x-26,y-26,52,52);isik(c,x,y,46,sari);daire(c,x,y,14+5*Math.sin(O.t*50), '#fff4b8')}
  this.kisi.forEach((p,j)=>{
   if(p.h>1.25)return;
   const [x0,y0]=yer(p.once),[x1,y1]=yer(p.i),k=kis(p.k/.164,0,1);
   const x=x1+(x0-x1)*k,y=y1+(y0-y1)*k-4*Math.sin(k*Math.PI);
   daire(c,x,y+3,22,'#0c0c27');daire(c,x,y-4,21,this.forma(O,j));daire(c,x-5,y-10,10,'#ffffff48');
   c.fillStyle='#172134';c.beginPath();c.roundRect(x-15,y-10,30,18,9);c.fill();
   for(let f of [-6,6])daire(c,x+f,y-2,3.6,yesil);
   if(j===O.ben||p.h>0){c.strokeStyle=p.h>0?yesil:'#fff';c.lineWidth=3;c.beginPath();c.arc(x,y-3,23,0,7);c.stroke()}
   yazi(c,j===O.ben?'SEN':O.oy[j].ad.slice(0,8),x,y-27,14,j===O.ben?sari:'#fff')
  })
 }
})
// Ateş Çemberi. Güvenli alan her on saniyede daralır.
const U=G.PK.OYUN.usta;
oyun(Object.assign({},U,{
 id:'kor',ad:'Ateş Çemberi',alt:'Kızaran zeminden kaç, merkezde puan topla',renk:'#ef3755',sure:55,
 kurallar:[kart('Merkezi kap','Ortadaki turkuaz alan her saniye 2 puan verir.',demo(2)),kart('Yolu aç','Boşluk ile bomba koy. Taşın arkasına kaç.',demo(0)),kart('Çember daralıyor','Kırmızı alanda 5 saniyede 1 puan kaybedersin.',demo(1))],
 bolge(i,t){const x=Math.abs(i%W-8),y=Math.abs(Math.floor(i/W)-5);return x<=3&&y<=2?1:Math.min(8-x,5-y)<=Math.floor(t/10)?-1:0},
 oynat(O,dt){
  U.oynat.call(this,O,dt);
  if(this.sonP!==Math.floor(O.t)){this.sonP=Math.floor(O.t);this.kisi.forEach((p,j)=>{if(p.h<=1.25)this.puan[j]=Math.max(0,this.puan[j]+(this.bolge(p.i,O.t)>0?2:this.sonP%5?0:this.bolge(p.i,O.t)))})}
 },
 ciz(O,c,dt){
  U.ciz.call(this,O,c,dt);
  this.tahta.forEach((v,i)=>{const n=this.bolge(i,O.t);if(v||!n)return;
   const [x,y]=yer(i);c.fillStyle=n>0?'#31ffcc55':'#ff193d66';c.fillRect(x-26,y-26,52,52)});
  c.fillStyle='#171836';c.fillRect(210,-19,570,41);yazi(c,'ATEŞ ÇEMBERİ    •    MERKEZ +2    /    ATEŞ −1 / 5 sn',500,8,19,yesil)
 }
}))
})(typeof window==='undefined'?globalThis:window);
