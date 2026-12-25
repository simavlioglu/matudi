/* Islak Parkur • Sekiz bölge, her koşuda farklı dokuz engel */
(function(G){
const P=G.PK.parkur,M=G.PK.OYUN.parkur;
const turler=[
 ['Neon Limanı','gece','#221954','#20f9ed','#ff52bc','turnike bant kapi piston cift kiris sarkac kopru guverte pervane sal'],
 ['Mango Ormanı','kumsal','#198a80','#ffbb34','#80e447','karo ruzgar toplar yumruk tas trambolin varil sal catal dar kaydirak'],
 ['Bulut Sirki','seker','#7c5cb7','#ff93cc','#65dbff','tambur tirman sal trambolin cift kopru sarkac egik pervane bant kiris']
];
for(const [ad,ortam,c,a,b,l] of turler)P.HAR.push({ad,ortam,su:[a,c],pal:[a,b,c,'#ff703d','#665fff'],ped:['#fff4df',a],havuz:l.split(' '),
 sus(g,x,z,r){
  const h=r.ar(5,13);
  if(ortam==='gece'){g.kutu([5,h,5],c,{p:[x,h/2-2,z],r:.32});for(let i=0;i<4;i++)g.kutu([5.1,.22,5.1],i%2?a:b,{p:[x,h-2.5-i*.81,z],isi:.84})}
  else{g.sil(.29,h,c,{p:[x,h/2-1,z]});for(let i=-1;i<=1;i++)g.kure(i?1.46:2.15,i?b:a,{p:[x+i*1.62,h-1+Math.abs(i),z]})}
 }});
M.haritaSay=P.HAR.length;M.alt='8 bölge • değişen engeller ve Taç Halkası';
const zemin=(g,x,z,w,d,c,zem)=>g.kutu([w,.65,d],c,{p:[x,-.325,-z],r:.12,zem});
for(let j=0;j<3;j++){
 const id='ada'+j;P.IDS.push(id);
 P.PA.push({id,ad:['Jet Şeritleri • yeşil hızlandırır','Gelgit • yükselen adalar','Makas Kapıları • açık tarafı bul'][j],L:14,kur(A,s,r){
  const b=A.sabit(s),v=[],faz=r()*6;
  if(!j){
   for(let i=0;i<4;i++)for(let k=-1;k<=1;k++){
    const iyi=k===[-1,0,1,0][i];zemin(b,k*2.3,1.75+i*3.5,2.29,3.5,iyi?'#23e995':'#eb6981',{akis:[0,iyi?-4:1.6]})
   }
  }else if(j===1){
   for(let i=0;i<5;i++){
    const z=1.4+i*2.8,k=A.kin(s+z);zemin(k,0,0,3.6,2.35,i%2?'#ffc24c':'#4dccff');k.bitir();v.push([k,z])
   }
  }else{
   zemin(b,0,7,7,14,'#635bc5');
   for(let z of [3,7,11]){let k=A.kin(s+z);k.kutu([3.45,1.23,.6],'#ff5547',{p:[0,.6,0],r:.16});k.bitir();v.push([k,z])}
  }
  b.bitir();
  const x=(i,t)=>Math.sin(t*1.75+faz+i*2)*(j===1?1.06:1.85);
  return {adim(t){v.forEach(([k,z],i)=>k.yer(x(i,t),j===1?.32*Math.cos(faz+t*2+i*1.57):0,-s-z))},
   bot(O,p,l,g){if(j===1)return P.sek(O,p,v.map(([k,z],i)=>[x(i,O.t+.29),z]).concat([[0,14.6]]),l,g,2.7);
    if(!j)return P.ileri(O,p,l,[-1,0,1,0][Math.min(3,Math.max(0,Math.floor(l/3.5)))]*2);
    const i=v.findIndex(q=>q[1]>l);P.ileri(O,p,l,i<0?0:-Math.sign(x(i,O.t+.3))*2);if(i>=0&&v[i][1]-l<1.85)G.PK.B.zip(p)}
  }
 }})
}
let hafiza=0;
P.tohum=()=>{
 let k=hafiza,t=819;
 try{t=+localStorage.bv_parkur_tuz||1+Math.floor(Math.random()*19000);localStorage.bv_parkur_tuz=t;k=Number(localStorage.bv_parkur_no)||0;localStorage.bv_parkur_no=(k+1)%100000}catch{}
 hafiza=(k+1)%100000;return t*100000+k
};
})(typeof window==='undefined'?globalThis:window);
