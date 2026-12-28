/* Transfer Gecesi | Aynı sahada doğrudan kontrol. Normal maçın ağ bandından bağımsız. */
(()=>{
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),len=Math.hypot;
const tuslar=[
 ['KeyW','KeyS','KeyA','KeyD','ShiftLeft','KeyF','KeyG','KeyH','KeyR','KeyT','KeyQ'],
 ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftRight','KeyK','KeyL','Semicolon','KeyI','KeyO','KeyP']
];
class Kontrol{
 constructor(n){
  this.n=n;this.uzak=[null,null];this.sec=[4,11];this.once=[-1,-1];this.kilit=[0,0];this.temiz();
 }
 temiz(){this.keys=new Set();this.emir=[null,null];this.guc=[null,null];this.pad=[[],[]];this.yon=[[0,0],[0,0]]}
 insan(t){return t<this.n}
 bas(t,k,on,m){
  const p=m.sahip;
  if(k===6&&p?.t===t&&p.s){
   if(on){this.guc[t]=m.t;return}
   if(this.guc[t]==null)return;
   this.emir[t]={k,son:m.t+.27,g:clamp((m.t-this.guc[t])/.61,.08,1)};this.guc[t]=null;
  }else if(on&&k>=5)this.emir[t]={k,son:m.t+.23};
 }
 oku(m){
  const pads=Array.from(navigator.getGamepads?.()||[]).filter(p=>p?.mapping==='standard');
  for(let t=0;t<this.n;t++){
   if(this.uzak[t]){this.yon[t]=this.uzak[t];continue}
   const down=i=>+this.keys.has(tuslar[t][i]),p=pads[t];
   const axis=i=>Math.abs(p?.axes[i]||0)>.19?p.axes[i]:0;
   let x=down(3)-down(2)||axis(0),z=down(1)-down(0)||axis(1);
   const l=Math.max(1,len(x,z));
   this.yon[t]=[x/l,z/l,down(4)||p?.buttons[7]?.pressed,down(9)||p?.buttons[5]?.pressed];
   [0,1,2,3,5,4].forEach((j,i)=>{
    const b=!!p?.buttons[j]?.pressed;
    if(b!==!!this.pad[t][i])this.bas(t,i+5,b,m);
    this.pad[t][i]=b;
   });
  }
 }
 adim(m){
  const s=m.sahip,b=m.b,T=m.t;
  for(let t=0;t<this.n;t++){
   const [x,z,hiz,karsila]=this.yon[t],d=m.d(t),biz=s?.t===t&&s.s;
   const E=m.P.filter(p=>p.t===t&&p.s&&!p.out);
   if(!E.length)continue;
   let e=this.emir[t];if(e?.son<T)e=this.emir[t]=null;
   if(!biz){this.guc[t]=null;this.once[t]=-1}
   const mes=p=>len(p.x-b.x-b.vx*.17,p.z-b.z-b.vz*.17);
   let p=m.P[this.sec[t]];
   if(biz)p=s;
   else if(!s&&m.pasH?.t===t&&m.pasH.s&&!m.pasH.out)p=m.pasH;
   else{
    E.sort((a,c)=>mes(a)-mes(c));
    if(e?.k===10){p=E.find(o=>o!==p)||p;this.kilit[t]=T+1.4;this.emir[t]=e=null}
    else if(p.out||T>this.kilit[t]&&(mes(p)>mes(E[0])+3.6||T<p.dur))p=E[0];
   }
   this.sec[t]=p.i;
   if(p.niyet||p.cal||T<p.dur||p.ucus||p.kilit)continue;
   const v=len(x,z),hareket=v>.15;
   if(!biz){
    if(e&&(e.k===5||e.k===6)&&T>=(p.hamleSon||0)){
     p.hamle=T+.29;p.hamleSon=T+.72;this.emir[t]=null;
    }
    if(T<p.hamle)m.git(p,b.x+b.vx*.11,b.z+b.vz*.11,1.06);
    else if(karsila&&s?.s&&s.t!==t){
     // Kaleyi kapatırken rakibe dönük kal. Yön tuşu yan koridoru seçer.
     if(e?.k===9)this.emir[t]=null;
     const gx=-40*d-s.x,gz=-s.z,r=Math.max(.1,len(gx,gz));
     const mesafe=hiz?1.22:2.06;
     const X=s.x+s.vx*.14+gx/r*mesafe,Z=s.z+s.vz*.14+gz/r*mesafe;
     m.git(p,clamp(X+x*1.46,-39.7,39.7),clamp(Z+z*1.73,-26,26),hiz?.96:.76);
     p.ya=Math.atan2(s.z-p.z,s.x-p.x);p.yaT=T+.08;
    }
    else if(hareket)m.git(p,p.x+x*6,p.z+z*6,hiz?1.03:.77);
    else if(s&&s.t!==t)m.git(p,p.x,p.z,.15);
    continue;
   }
   if(hareket){p.ex=x/v;p.ez=z/v}
   else if(this.once[t]!==p.i){p.ex=d;p.ez=0}
   this.once[t]=p.i;
   const gap=len(p.x-b.x,p.z-b.z);
   if(hareket){
    const r=hiz?5.5:3;
    m.git(p,b.x+p.ex*r,b.z+p.ez*r,hiz?1.025:.73);
    if(hiz)p.hizT=T+.05;
   }else{
    // Topun gerisinde dengede kal. Kalıcı yürüyüş veya otomatik şut yok.
    m.git(p,b.x-p.ex*.57,b.z-p.ez*.57,.48);
    if(gap<1.14&&b.y<.45&&len(p.vx,p.vz)<1.55){b.vx*=.71;b.vz*=.71;p.dokT=T+.08}
   }
   if(!e||b.y>.86||gap>1.37)continue;
   this.emir[t]=null;
   if(e.k===9){
    const [r,u]=m.yakin(p.x,p.z,1-t);
    if(r?.s&&u<3.65&&T>=r.dur&&T>=p.calT){
     p.yanSec=Math.sign((r.x-p.x)*z-(r.z-p.z)*x);
     const dot=((r.x-p.x)*x+(r.z-p.z)*z)/Math.max(.01,u*v);
     const tercih=!hareket?null:dot<-.45?'geri':Math.abs(dot)<.54?'yan':hiz?'hiz':'ileri';
     m.calBasla(p,r,tercih);
    }else if(T>=(p.kesT||0)){
     p.kesT=T+.47;p.hizT=T+.36;m.dokun(p,.235);
     m.olay('dok',{i:p.i,b:m.yerB(),kes:1});
    }
    continue;
   }
   if(e.k===6){
    const g=e.g??.34,sert=g>.66,hedef=Math.abs(z)>.2?Math.sign(z)*2.84:-clamp(m.P[7*(1-t)].z*.7,-2.3,2.3);
    const nisan={elle:1,z:hedef,y:.32+g*1.69,v:19+g*12+(p.r-75)*.09+(sert?m.X(p,'fuze')*2:0),tur:sert?'fuze':g<.29?'yer':'plase'};
    if(hiz){
      if(sert){nisan.tur='dusen';nisan.y=.62+g*.95;}
      else if(Math.abs(z)>.2){nisan.tur='icfalso';nisan.v=19+g*6;nisan.y=.5+g*1.72;}
      else if(40-b.x*d>7){nisan.tur='sekerek';nisan.v=21+g*6;}
      else{nisan.tur='terskose';nisan.z=-Math.sign(m.P[7*(1-t)].vz||m.P[7*(1-t)].z||1)*2.48;nisan.y=.36;}
    }
    p.ya=Math.atan2(nisan.z-b.z,40*d-b.x);p.yaT=T+.45;
    const dt=.12+g*.115;m.dokun(p,dt);p.niyet={tip:'sut',t:T+dt,nisan};continue;
   }
   if(![5,7,8,10].includes(e.k))continue;
   const orta=e.k===7,ara=e.k===8,tur=orta?'orta':ara?'ara':'';
   let iyi=null,en=-Infinity;
   for(const o of E){
    if(o===p||T<o.dur)continue;
    const q=m.pasHedef(p,o,tur);if(!q)continue;
    const dx=o.x-p.x,dz=o.z-p.z,L=len(dx,dz)||1;
    const hedef=hareket?(dx*x+dz*z)/L:dx*d/L;
    const w=orta?-len(33*d-o.x,o.z)+hedef*2:hedef*13-Math.abs(L-(ara?18:10))*.26
       -m.hat(b.x,b.z,q.X,q.Z,1-t,q.v)*3+(ara?dx*d*.25:0)-(m.ofsMi(o,d)?4:0);
    if(w>en){en=w;iyi=q}
   }
   if(!iyi)continue;
   if(e.k===10){const f=iyi.p;f.kosT=T+1.92;f.kos=T+2.8;f.kosTip='derin';f.kosZ=clamp(f.z*.62,-11,11);f.kanal=f.kosT;f.verT=T+1.35;f.verX=clamp(f.x+d*12,-35,35);f.verZ=f.kosZ;continue}
   iyi.ha=orta;iyi.uz=orta&&iyi.u>22;
   const dt=orta?.205:.116;p.ya=Math.atan2(iyi.Z-p.z,iyi.X-p.x);p.yaT=T+dt+.21;
   m.dokun(p,dt);p.niyet={tip:'pas',q:iyi,t:T+dt};
  }
  return s?.s&&this.insan(s.t);
 }
}
if(typeof document==='undefined'){module.exports=Kontrol;return}
const root=document.createElement('dialog');root.id='tgDirect';document.body.append(root);
const find=q=>root.querySelector(q);
const ids=[
 ['Thibaut Courtois','Virgil van Dijk','Achraf Hakimi','Rodri','Arda Güler','Victor Osimhen','Mauro Icardi'],
 ['Ederson','Davinson Sánchez','Milan Škriniar','Lucas Torreira','İlkay Gündoğan','Erling Haaland','Kylian Mbappé']
];
const renk=['#ff574f','#54c8ff'],ad=['KOR','BUZ'];
const kadro=ids.map(L=>L.map(n=>OYUNCULAR.find(p=>p[0]===n)));
const yardim=`<div class="dkKeys">
  <div><strong>Hareket</strong><span>W A S D</span><span>Ok tuşları</span></div>
  <div><strong>Depar</strong><span>Sol Shift</span><span>Sağ Shift</span></div>
  <div><strong>Pas / Müdahale</strong><span>F</span><span>K</span></div>
  <div><strong>Şut · Basılı tut, bırak</strong><span>G</span><span>L</span></div>
  <div><strong>Orta</strong><span>H</span><span>Ş / ;</span></div>
  <div><strong>Ara pası</strong><span>R</span><span>I</span></div>
  <div><strong>Çalım / Karşıla</strong><span>T</span><span>O</span></div>
  <div><strong>Koşu iste / Oyuncu değiştir</strong><span>Q</span><span>P</span></div>
</div>`;
let cam,m,girdi,bant,raf,son,art=0,n=1,donuk=true,bitti=false,kamera=0;
function sil(){cancelAnimationFrame(raf);cam?.kapat();cam=m=girdi=bant=null;donuk=true;art=0}
function cik(){agKapat();sil();root.close();root.innerHTML=''}
/* Online: odayı kuran maçı çalıştırır, katılan yalnız tuşlarını gönderir ve gelen kareleri oynatır. */
const PID='babavance-hizli-';let ag=null;
const misafirMi=()=>ag?.rol==='katil';
function gonder(o){if(ag?.con?.open)ag.con.send(o)}
function agKapat(){const a=ag;ag=null;if(a){clearTimeout(a.sure);try{a.peer.destroy()}catch(e){}}}
function durumYaz(t){const e=find('.dkDurum');if(e)e.textContent=t}
function koptu(a){
 if(ag!==a)return;const oyunda=!!m;agKapat();
 if(!oyunda){durumYaz('Bağlantı koptu.');return}
 donuk=true;girdi?.temiz();const menu=find('.dkMenu');menu.hidden=false;
 menu.innerHTML='<div class="dkBox"><h2>Rakip ayrıldı</h2><footer><button data-act="ayar">Yeni maç</button><button data-act="cik">Çık</button></footer></div>';
}
function bagla(a,c){
 a.con=c;c.on('data',v=>{if(ag===a&&v&&typeof v==='object')(a.rol==='kur'?kurucuAl:misafirAl)(v)});
 c.on('close',()=>koptu(a));c.on('error',()=>koptu(a));
}
function odaKur(){
 agKapat();if(!window.Peer){durumYaz('Bağlantı kütüphanesi yüklenemedi. Sayfayı yenile.');return}
 const kod=String(1000+Math.floor(Math.random()*9000)),a=ag={rol:'kur',kod,peer:new Peer(PID+kod)};
 durumYaz('Oda açılıyor…');
 a.peer.on('open',()=>{if(ag===a)durumYaz('Oda kodu: '+kod+' · Arkadaşın bekleniyor…')});
 a.peer.on('connection',c=>{
  if(ag!==a||a.con){c.on('open',()=>c.close());return}
  bagla(a,c);c.on('open',()=>{if(ag===a)baslat(2)});
 });
 a.peer.on('error',e=>{if(ag!==a||a.con?.open)return;if(e.type==='unavailable-id')odaKur();else durumYaz('Oda açılamadı. İnternetini kontrol edip tekrar dene.')});
}
function odayaKatil(){
 const kod=(find('.dkKod')?.value||'').trim();if(!/^\d{4}$/.test(kod)){durumYaz('4 haneli oda kodunu yaz.');return}
 agKapat();if(!window.Peer){durumYaz('Bağlantı kütüphanesi yüklenemedi. Sayfayı yenile.');return}
 const a=ag={rol:'katil',kod,peer:new Peer()};durumYaz('Bağlanılıyor…');
 a.peer.on('open',()=>{if(ag===a)bagla(a,a.peer.connect(PID+kod,{reliable:true,serialization:'json'}))});
 a.peer.on('error',e=>{if(ag!==a||a.con?.open)return;agKapat();durumYaz(e.type==='peer-unavailable'?'Bu kodla oda yok.':'Bağlanılamadı. Tekrar dene.')});
 a.sure=setTimeout(()=>{if(ag===a&&!m){agKapat();durumYaz('Bağlanılamadı. Kodu kontrol et.')}},15000);
}
function kurucuAl(v){
 if(!m||!girdi)return;
 if(v.t==='tus'&&Number.isInteger(v.k)&&v.k>=5&&v.k<=10){if(!donuk)girdi.bas(1,v.k,!!v.on,m)}
 else if(v.t==='yon'&&Array.isArray(v.v)){const k=x=>clamp(+x||0,-1,1);girdi.uzak[1]=[k(v.v[0]),k(v.v[1]),!!v.v[2],!!v.v[3]]}
 else if(v.t==='durIste')dur(!donuk);
}
function misafirAl(v){
 if(v.t==='basla'){clearTimeout(ag.sure);baslat(2,v.ilk);return}
 if(!m||!bant)return;
 if(v.t==='c'){
  const h=v.h;bant.L.push(v.c);cam.parca(v.c);
  m.t=h.t;m.g=h.g;m.dk=()=>h.dk;m.b.vx=h.vx;m.sahaVeri=h.sv;girdi.sec=h.sec;girdi.guc=h.guc;
  m.P.forEach((p,i)=>{p.kon=h.kon[i];p.out=!!h.out[i]});m.haz=h.haz;if(h.bitti)bitti=true;
 }else if(v.t==='dur')durGoster(!!v.v);
}
function ayar(){
 agKapat();sil();bitti=false;
 if(!root.open)root.showModal();
 root.innerHTML=`<section class="dkBox">
 <header><div><small>TRANSFER GECESİ &nbsp; / &nbsp; 7 × 7</small><h2>Hızlı maç</h2></div><button data-act="cik">Menüye dön</button></header>
 <div class="dkArena">${kadro.map((L,i)=>`<section style="--renk:${renk[i]}"><strong>${ad[i]} &nbsp; ${i?'←':'→'}</strong>${L.map(p=>`<div><b>${p[6]}</b> ${p[0]}</div>`).join('')}</section>`).join('')}<section><h3>Tuşlar &nbsp; · &nbsp; Kor / Buz</h3>${yardim}</section></div>
 <p>Yön vererek pas hedefini ve şut köşesini seç. Şutu basılı tutarak güç ver. Deparla şut çekersen kısa basışta seken şut (yakında ters köşe), yan yönle iç falso, uzun basışta düşen şut çıkar. Çalımda rakibe doğru makas, yana bilek hareketi, geriye çekiş, deparla ileriye itiş denersin. Savunmada aynı tuşu basılı tutarak rakibi karşıla. Esc ile duraklat. Radarda sarı nokta topu, beyaz halkalar kontrol edilen oyuncuları gösterir. Oyun kolunda sol çubukla yön ver, RT ile koş, A ile pas ver, B ile şut çek, X ile orta aç, Y ile ara pası ver, RB ile çalım at ve LB ile oyuncu değiştir.</p>
 <footer><button data-act="bir">Bilgisayara karşı</button><button data-act="iki">Aynı ekranda iki kişi</button></footer>
 <div class="dkNet"><strong>Online · iki bilgisayar · ikiniz de WASD tuşları</strong><button data-act="kur">Oda kur</button><input class="dkKod" inputmode="numeric" maxlength="4" placeholder="Oda kodu" aria-label="Oda kodu"><button data-act="katil">Katıl</button></div>
 <p class="dkDurum" role="status"></p>
 </section>`;
}
function durGoster(v){
 donuk=bant.donuk=v;girdi.temiz();son=performance.now();
 const menu=find('.dkMenu');menu.hidden=!v;
 if(v)menu.innerHTML=`<div class="dkBox"><header><h2>Maç durdu</h2><button data-act="cik">Çık</button></header>${yardim}<footer>${ag?'':'<button data-act="ayar">Yeni maç</button>'}<button data-act="devam">Devam et</button></footer></div>`;
}
function dur(v){
 if(!m||bitti)return;
 if(misafirMi()){gonder({t:'durIste'});return}
 durGoster(v);gonder({t:'dur',v});
}
function baslat(kisi,uzakIlk){
 sil();n=kisi;bitti=false;
 const misafir=misafirMi(),kim=i=>ag?(i===(misafir?1:0)?'SEN':'RAKİP'):i<n?i+1+'. OYUNCU':'BİLGİSAYAR';
 root.innerHTML=`<div class="dkView"><canvas></canvas></div>
 <div class="dkScore"><b>KOR</b><strong>0 – 0</strong><b>BUZ</b><time>1′</time></div>
 <div class="dkNav"><button data-act="kamera">Kamera · C</button><button data-act="dur">Duraklat · Esc</button></div>
 <div class="dkTeams">${ad.map((a,i)=>`<div style="--renk:${renk[i]}"><small>${kim(i)}</small><strong></strong><progress max="1" value="0"></progress></div>`).join('')}</div>
 <canvas class="dkRadar" width="384" height="250" aria-label="Saha radarı"></canvas>
 <div class="dkMenu" hidden></div>`;
 const view=find('.dkView'),cv=find('.dkView canvas');
 girdi=new Kontrol(misafir?1:n);if(ag&&!misafir)girdi.uzak[1]=[0,0,false,false];
 let ilk=uzakIlk;
 if(misafir){
  girdi.bas=(t,k,on)=>gonder({t:'tus',k,on});
  m={t:0,g:[0,0],dk:()=>1,b:{vx:0},P:Array.from({length:14},()=>({kon:100,out:false})),sahip:null,sahaVeri:[[0,0],[0,0]],haz:null};
 }else{
  const tk=kadro.map(L=>({g:L.map(p=>p[6]),tz:L.map(p=>tarzi(p)),ts:L.map(p=>tarzMotor(p))}));
  m=new MOTOR.Mac({tk,kontrol:girdi,insan:[false,false],sure:180,taktik:()=>'dengeli'});
  m.basla(0);m.sahne=()=>{m.goster=1};
  ilk=m.ilerle(0);gonder({t:'basla',ilk});
 }
 bant={p:null,e:0,L:[ilk],hiz:1,canli:true};
 cam=SAHA.ac(cv,view,{olay(){},saat(){}});
 cam.takimlar(kadro.map((L,i)=>({k:L.map((p,j)=>({p,no:[1,4,2,6,10,9,11][j],ad:p[0]})),r:i?'#2f77e9':'#e32e35',f:i?['#2256be','#a5ecff','#ffffff','kol','#fff']:['#e72d38','#651022','#ffffff','cizgi','#10172d']})),0);
 cam.hava('gece');cam.kamera('yayin');window.tgYerelStad?.(cam._);cam.bant(bant);
 const q=cam._,odak=new THREE.Vector3();let once=performance.now();
 q.dene=(kp,kb,F,top)=>{
  const t=performance.now(),dt=clamp((t-once)/1000,0,.12);once=t;
  const x=clamp(top.x+clamp(m.b.vx*.26,-4,4),-33,33),z=top.z*.86;
  const a=odak.distanceTo(top)>18?1:1-Math.exp(-dt*8.6);
  odak.x+=(x-odak.x)*a;odak.z+=(z-odak.z)*a;
  kb.set(odak.x,.72,odak.z);
  const l=(kamera?1.34:1)*clamp(1.6/q.kam.aspect,1,1.52);
  kp.set(odak.x*.97,16.6*l,odak.z+26*l);
 };
 const marks=[0,1].map(t=>{
  const el=document.createElement('i');el.className='dkMark';el.style.setProperty('--renk',renk[t]);view.append(el);return el;
 });
 const labels=[...root.querySelectorAll('.dkTeams strong')],bars=[...root.querySelectorAll('progress')];
 const score=find('.dkScore strong'),horloge=find('time'),v=new THREE.Vector3();
 const radar=find('.dkRadar'),rc=radar.getContext('2d');
 const daire=(x,y,r,c)=>{rc.fillStyle=c;rc.beginPath();rc.arc(x,y,r,0,Math.PI*2);rc.fill()};
 const harita=()=>{
  // Kaydedilen son ekran konumlarını kullan. Henüz gösterilmeyen pası ifşa etme.
  rc.setTransform(2,0,0,2,0,0);rc.clearRect(0,0,192,125);
  rc.lineWidth=.95;rc.strokeStyle='#bed8da7a';rc.strokeRect(8,5,176,115);
  rc.beginPath();rc.arc(96,62.5,13,0,Math.PI*2);rc.moveTo(96,5);rc.lineTo(96,120);rc.stroke();
  for(const t of [0,1]){
   const x=t?184:8,d=t?-1:1;
   rc.strokeRect(x,34,28*d,57);rc.strokeRect(x,49,9*d,27);rc.strokeRect(x,55,-4*d,15);
  }
  for(const [i,f] of q.F.entries()){
   if(m.P[i].out||f.gizli||f.sak)continue;
   const x=96+f.pos.x*2.2,y=62.5+f.pos.z*2.17,t=i<7?0:1;
   if(girdi.sec[t]===i&&t<n)daire(x,y,5.2,'#fff');
   daire(x,y,3.9,'#0c1c29');daire(x,y,3.1,renk[t]);
  }
  const x=96+q.top.x*2.2,y=62.5+q.top.z*2.17;
  daire(x,y,3.5,'#352c18');daire(x,y,2.7,'#ffe093');
 };
 const affiche=()=>{
   harita();
   score.textContent=m.g.join(' – ');horloge.textContent=m.dk()+'′';
   for(let t=0;t<2;t++){
    const i=girdi.sec[t],p=m.P[i],f=q.F[i];
    labels[t].textContent=kadro[t][i%7][0];
    bars[t].value=girdi.guc[t]==null?p.kon/100:Math.min(1,(m.t-girdi.guc[t])/.61);
    bars[t].classList.toggle('power',girdi.guc[t]!=null);
    v.copy(f.kok.position);v.y+=2.65;v.project(q.kam);
    const el=marks[t];el.hidden=t>=n||v.z>1||v.z< -1||p.out;
    el.style.left=(v.x+1)*50+'%';el.style.top=(1-v.y)*50+'%';
   }
 };
 donuk=false;son=performance.now();
 let yonSon='',yonAn=0;
 const sonuc=()=>{
  cancelAnimationFrame(raf);donuk=true;
  const menu=find('.dkMenu');menu.hidden=false;
  menu.innerHTML=`<div class="dkBox"><small>MAÇ SONUCU</small><h2>KOR &nbsp; ${m.g.join(' – ')} &nbsp; BUZ</h2><p>Şutlar &nbsp; ${m.sahaVeri[0][1]} – ${m.sahaVeri[1][1]} &nbsp; · &nbsp; Paslar &nbsp; ${m.sahaVeri[0][0]} – ${m.sahaVeri[1][0]}</p><footer><button data-act="cik">Menüye dön</button><button data-act="tekrar">Rövanş</button></footer></div>`;
  if(misafirMi())menu.querySelector('[data-act="tekrar"]')?.remove();
 };
 const loop=t=>{
  if(!m)return;
  raf=requestAnimationFrame(loop);
  if(donuk||document.hidden){son=t;return}
  girdi.oku(m);const gecen=clamp((t-son)*.001,0,.12);son=t;
  if(misafirMi()){
   const y=JSON.stringify(girdi.yon[0]);if(y!==yonSon||t-yonAn>200){yonSon=y;yonAn=t;gonder({t:'yon',v:girdi.yon[0]})}
  }else art+=gecen;
  while(art>=.04&&!bitti){
   art-=.04;
   const c=m.ilerle(.04);
   for(const e of c.ol){
    e.yav=0;e.im=0;
    if(e.tip==='pas'||e.tip==='sut')e.yon=Math.atan2(m.b.vz,m.b.vx);
   }
   if(ag){const s=m.sahip,v=s?.niyet;gonder({t:'c',c,h:{t:m.t,g:m.g,dk:m.dk(),vx:m.b.vx,sec:girdi.sec,guc:girdi.guc,sv:m.sahaVeri,kon:m.P.map(p=>Math.round(p.kon)),out:m.P.map(p=>p.out?1:0),haz:s?.s&&v?[s.i,v.tip==='sut',v.t-m.t,v.q?.tur==='orta']:null,bitti:c.dur==='bitis'}})}
   bant.L.push(c);cam.parca(c);
   if(c.dur==='gol')m.golSonrasi();
   else if(c.dur==='karar')m.kararVer(m.rastV(),m.rastK());
   else if(c.dur==='bitis')bitti=true;
  }
  // Sabit motor adımlarını ekran yenileme hızında ara değerle.
  const sonKare=bant.L[bant.L.length-1];
  // Misafirde ağ dalgalanmasını yutmak için kare biraz geriden oynatılır.
  if(!misafirMi())bant.imlec=bitti?sonKare.s:Math.max(0,sonKare.s-.04+art);
  else{let i=(bant.imlec??sonKare.s-.12)+gecen;if(i<sonKare.s-.4)i=sonKare.s-.12;bant.imlec=Math.max(0,Math.min(i,bitti?sonKare.s:sonKare.s-.02))}
  for(const f of q.F){
   while(f.an.length&&f.an[0].son<bant.p-1.5)f.an.shift();
   f.hazirlik=null;
  }
  const s=m.sahip,nvt=s?.niyet,hz=misafirMi()?m.haz:s?.s&&nvt?[s.i,nvt.tip==='sut',nvt.t-m.t,nvt.q?.tur==='orta']:null;
  if(hz&&q.F[hz[0]])q.F[hz[0]].hazirlik={sut:hz[1],kalan:hz[2],orta:hz[3]};
  affiche();
  if(bitti&&(!misafirMi()||bant.imlec>=bant.L[bant.L.length-1].s-.05))sonuc();
 };
 raf=requestAnimationFrame(loop);
}
root.onclick=e=>{
 const a=e.target.closest('button')?.dataset.act;
 if(a==='cik')cik();if(a==='ayar')ayar();if(a==='dur'||a==='devam')dur(!donuk);
 if(a==='bir'||a==='iki'){agKapat();baslat(a==='bir'?1:2)}
 if(a==='tekrar'&&!misafirMi())baslat(n);
 if(a==='kamera')kamera^=1;
 if(a==='kur')odaKur();if(a==='katil')odayaKatil();
};
function tus(e){
 if(!root.open)return;
 const on=e.type==='keydown',code=e.code;
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(code==='Escape'){e.preventDefault();if(on&&!e.repeat){if(m&&!bitti)dur(!donuk);else cik()}return}
 if(!m||donuk)return;
 if(code==='KeyC'){if(on&&!e.repeat)kamera^=1;return}
 for(let t=0;t<(ag?1:n);t++){
  const k=tuslar[t].indexOf(code);if(k<0)continue;
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  if(on)girdi.keys.add(code);else girdi.keys.delete(code);
  girdi.bas(t,k,on,m);
 }
}
window.addEventListener('keydown',tus,true);window.addEventListener('keyup',tus,true);
window.addEventListener('blur',()=>{if(!m||donuk)return;if(ag)girdi.temiz();else dur(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&m&&!donuk&&!misafirMi())dur(true)});
root.oncancel=e=>{e.preventDefault();if(m&&!bitti)dur(!donuk);else cik()};
document.getElementById('tgPlay').onclick=ayar;
})();
