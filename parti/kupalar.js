/* Kupa rotaları ve puanlar. Kadro sırası takım rengini belirler. */
(function(P){
const yeniler=['toprak','neon','hamle','obur','ejder','yanki','kasa','icsaat','ruhun','makas','sigorta','pence','flas','firlat','nova','usta','kor'];
P.rotalar={
 birey:['Bireysel kupa','5 tekli + 2 takım turu • katkı +1','#ffbc42','🏅','7 tur'],
 ekip:['Takım kupası','Kırmızıya karşı mavi • ortak skor','#42caff','⚑','5 tur'],
 panayir:['Panayır','Yeni oyunlar ve vinç finali','#ff639a','🎡','5 tur'],
 risk:['Seri avı','Üst üste ilk yarıda bitir, +2 kap','#9d7aff','🔥','5 tur']
};
P.rota=(mod,h,sec)=>{
 const takimlar=()=>sec(P.SIRA.filter(i=>P.OYUN[i].takim),h);
 if(mod==='ekip')return takimlar().slice(0,5);
 if(mod==='panayir')return sec(yeniler.filter(i=>P.OYUN[i]),h).slice(0,5);
 const tek=()=>sec(P.SIRA.filter(i=>!P.OYUN[i].takim&&!P.OYUN[i].takimMi&&i!=='kalabalik'&&!P.OYUN[i].azKisi),h).slice(0,5);
 if(mod==='risk')return tek();
 if(mod==='birey'){
  const k=tek(),t=takimlar();k.splice(1,0,t[0]);k.splice(4,0,t[1]);return k
 }
};
P.kupaPuan=(S,O)=>{
 const r=S.sonuc,L=S.kadro;
 /* lider avı: 2. turdan sonra tek lideri geçen herkes +1 */
 if(S.mod!=='tek'&&S.mod!=='ekip'&&S.mod!=='zirve'&&!S.duel&&S.tur>=1&&L.length>=3){
  const en=Math.max(...L.map(b=>b.puan)),lider=L.map((b,i)=>i).filter(i=>L[i].puan===en);
  if(lider.length===1&&r[lider[0]])r.forEach(e=>{if(e.i!==lider[0]&&e.sira<r[lider[0]].sira){e.puan++;e.bonus='Lider avı  +1'}});
 }
 if(S.mod==='ekip'){
  const s=[r[0].sira,r[1].sira];
  r.forEach((e,i)=>{
   e.puan=(s[0]===s[1]?1:s[i%2]<s[1-i%2]?3:0)*(S.son?2:1);
   e.bonus=(i%2?'Mavi':'Kırmızı')+' takım  •  +'+e.puan
  })
 }
 if(S.mod==='risk')r.forEach((e,i)=>{
  const b=L[i];b.seri=e.sira<=Math.floor(L.length/2)&&r.some(q=>q.sira>e.sira)?b.seri+1:0;
  if(b.seri>=2){e.puan+=2;e.bonus=(e.bonus?e.bonus+'  •  ':'')+b.seri+' tur seri  •  +2'}
 });
 if(S.mod==='birey'&&S.takim&&!S.duel){
  const a=L.map(b=>b.katki||0);
  for(const k of [0,1]){
   const t=r.filter(e=>e.i%2===k);
   if(t.length<2)continue;
   const m=Math.max(...t.map(e=>a[e.i]));
   if(!m||t.every(e=>a[e.i]===m))continue;
   for(const e of t)if(a[e.i]===m){e.puan++;e.bonus=(e.bonus?e.bonus+'  •  ':'')+'Takımın en iyi katkısı  •  +1'}
  }
 }
};
P.katki=(S,O)=>{
 if(S.mod!=='birey'||!S.takim||S.duel)return;
 const ekle=(i,n)=>{const b=S.kadro[i];if(b)b.katki=(b.katki||0)+n};
 if(S.oyun==='halat')for(const p of O.oy)ekle(p.i,p.cekPuan||0);
 if(S.oyun==='firlat')for(const p of O.oy)ekle(p.i,p.vincPuan||0)
};
})(window.PK);
