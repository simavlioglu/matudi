/* Lobi oyunu: KUCAĞINA BOMBA. Herkes yuvarlak masada oturur; bomba kucağa düşer, soruyu bilen başkasına fırlatır.
   Cevap yazılır ya da sesle söylenip "Söyledim" denir (arkadaşlar itiraz edebilir). Oturumun sahibi karar verir, fitili yalnız o bilir. */
(function(f){if(window.BVMini)return f(BVMini);(window.__bvMini=window.__bvMini||[]).push(f);})(function(M){
'use strict';
var T=THREE,PI=Math.PI,L,X,U,BS=window.BVBombaSoru,KOK=((document.currentScript||{}).src||'lobi/x').replace(/[^\/]*$/,'');
var RS=2.25,ACI0=0,CAN=3,UCUS=.75,P={},robotlar={},bomba,golge,fit,faz='',tur=-1,no=-1,yno=-1,sonDurum='',tt=0,pat=0,tikT=0,kutu=null,ayrik=false,sarsT=0,terT=0;
var _v=new T.Vector3(),_w=new T.Vector3(),_h=new T.Vector3();
function sAci(i){return ACI0+i*PI/4;}
/* ---------- görüntü ---------- */
function bombaYap(){
  var g=new T.Group(),mt=M.mat(.32,.15),mk=M.mat(.8);
  var govde=M.kati(M.birlestir([[new T.SphereGeometry(.2,40,28),'#2b2f45',[0,0,0]],[M.torna([[0,.05],[.07,.05],[.08,.03],[.08,-.03],[0,-.03]],28),'#4a5070',[0,.205,0]],[new T.SphereGeometry(.045,16,10),'#7d86b8',[-.085,.1,.135],null,[1.1,.7,.35]]]),mt);
  /* yüz: kocaman gözler, yanak */
  var yuz=M.kati(M.birlestir([[new T.SphereGeometry(.052,20,14),'#fff8ea',[-.068,.012,.166],[0,-.38,0],[1,1.15,.5]],[new T.SphereGeometry(.052,20,14),'#fff8ea',[.068,.012,.166],[0,.38,0],[1,1.15,.5]],[new T.SphereGeometry(.026,16,10),'#1b1d2b',[-.064,.006,.192],null,[1,1.15,.5]],[new T.SphereGeometry(.026,16,10),'#1b1d2b',[.064,.006,.192],null,[1,1.15,.5]],[new T.SphereGeometry(.03,14,10),'#ff8d7d',[-.12,-.055,.142],[0,-.7,0],[1,.6,.3]],[new T.SphereGeometry(.03,14,10),'#ff8d7d',[.12,-.055,.142],[0,.7,0],[1,.6,.3]],[new T.TorusGeometry(.022,.008,8,16),'#1b1d2b',[0,-.065,.186],[.3,0,0]]]),mk);
  var yol=new T.CatmullRomCurve3([new T.Vector3(0,.24,0),new T.Vector3(.02,.3,0),new T.Vector3(.08,.34,.01),new T.Vector3(.13,.31,.02)]);
  var ip=M.kati(M.birlestir([[new T.TubeGeometry(yol,18,.014,8),'#e9d9b0',[0,0,0]]]),mk);
  fit=new T.Mesh(new T.SphereGeometry(.035,12,8),new T.MeshBasicMaterial({color:M.renk('#ffcf5a')}));fit.position.set(.13,.31,.02);
  g.add(govde,yuz,ip,fit);g.visible=false;g.gvd=govde;L.sahne.add(g);
  golge=new T.Mesh(new T.CircleGeometry(.24,24),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.28,depthWrite:false}));golge.rotation.x=-PI/2;golge.visible=false;L.sahne.add(golge);return g;
}
function kucak(id,o){var q=P[id];if(!q)return o.set(0,1,0);return o.set(Math.sin(q.a)*(RS-.34),.86,Math.cos(q.a)*(RS-.34));}
function basi(id,o){var q=P[id];if(!q)return o.set(0,1.6,0);return o.set(Math.sin(q.a)*RS,1.62,Math.cos(q.a)*RS);}
function klip(id,ad,tek){var q=P[id];if(!q||q.kl===ad&&!tek)return;q.kl=ad;var r=robotlar[id];if(r)r.oyna(ad);else M.oyna(L,id,ad,tek);}
/* ---------- oturum sahibi ---------- */
var fitil=0,fazT=0,botT=0;
function yasayan(S){return S.k.filter(function(p){return p.c>0;});}
function tutan(S){return S.k[U.bul(S.b)];}
function insanBaska(S){return S.k.some(function(p){return !p.bot&&p.id!==S.b;});}
function hareket(S,id,m){
  if(!m)return;
  if(m.a==='basla'&&id===S.sahip&&S.durum!=='oyun'){
    S.k=S.k.filter(function(p){return !p.bot;});var n=S.k.length,h=Math.max(n,4),i;
    L.oyuncular.forEach(function(o,id){if(o.bot&&S.k.length<h)S.k.push({id:id,bot:1,ad:o.ad,hayvan:o.hayvan});});
    n=S.k.length;for(i=0;n+i<h;i++)S.k.push({id:'bot'+i,bot:1,ad:M.BOTAD[i],hayvan:'robot'});
    n=S.k.length;S.k.forEach(function(p,i){p.c=n>4?2:CAN;p.y=Math.round(i*8/n)%8;p.d=0;});
    S.durum='oyun';S.tur++;S.kazanan=null;S.elenen=[];S.kul=[];S.el=0;S.n=0;S.yn=0;S.yz=null;S.q=null;yeniEl(S,S.k[Math.random()*n|0].id);return;
  }
  if(S.durum!=='oyun')return;var p=S.k[U.bul(id)];if(!p)return;
  if(m.a==='cevap'&&S.faz==='el'&&S.b===id)cevapla(S,String(m.s||'').slice(0,30));
  else if(m.a==='sozlu'&&S.faz==='el'&&S.b===id&&insanBaska(S))oylama(S,'');
  else if(m.a==='hedef'&&S.faz==='sec'&&S.b===id)firlat(S,String(m.i));
  else if(m.a==='oy'&&S.faz==='oy'&&S.b!==id&&!p.bot){S.oy[id]=m.v?1:0;var g=S.k.filter(function(q){return !q.bot&&q.id!==S.b;});if(g.every(function(q){return q.id in S.oy;}))fazT=Math.min(fazT,.25);U.yay();}
}
function yeniEl(S,kim){S.el++;fitil=Math.max(10,20-S.el*.55)+Math.random()*(13-Math.min(7,S.el*.5));S.b=kim;S.kimden=null;S.faz='uc';S.n++;fazT=UCUS+.5;S.q=yeniSoru(S);U.yay();}
function yeniSoru(S){return BS.soru(S.el<3?0:S.el<7?1:2,S.q&&S.q.y);}
function yaz(S,s,ok){S.yz={id:S.b,s:s,ok:ok};S.yn++;}
function cevapla(S,s){
  var r=BS.bak(S.q,s,S.kul);if(r===-1&&insanBaska(S)&&BS.kucuk(s).length>1)return oylama(S,s);
  if(r===1)dogru(S,s);else{yaz(S,s,r===2?2:0);U.yay();}
}
function oylama(S,s){S.faz='oy';S.oy={};S.soz=s;S.n++;fazT=s?5:4;U.yay();}
function dogru(S,s){if(s)S.kul.push(BS.kucuk(s));if(S.kul.length>70)S.kul.shift();yaz(S,s||'Söyledi',1);var p=tutan(S);if(p)p.d++;S.faz='sec';S.n++;fazT=2.6;botT=.5+Math.random()*.7;if(yasayan(S).length<2)return firlat(S);if(yasayan(S).length===2)fazT=.5;U.yay();}
function firlat(S,h){
  var a=yasayan(S).filter(function(p){return p.id!==S.b;});if(!a.length)return;var y=a.filter(function(p){return p.id===h;})[0]||a[Math.random()*a.length|0];
  S.kimden=S.b;S.b=y.id;S.faz='uc';S.n++;fazT=UCUS;S.q=yeniSoru(S);U.yay();
}
function patlat(S){
  var p=tutan(S);S.faz='pat';S.n++;fazT=3.3;if(p){p.c--;if(p.c<=0)S.elenen.unshift(p.id);}U.yay();
}
function sahipKare(dt){
  var S=U.S,p=tutan(S);if(!p){var a=yasayan(S);if(a.length>1)yeniEl(S,a[0].id);else bitir(S);return;}
  if(S.faz!=='oy'&&S.faz!=='pat'&&S.faz!=='uc')fitil-=dt;
  S.sicak=fitil<4?2:fitil<9?1:0;if(S.sicak!==S.sc){S.sc=S.sicak;if(S.sicak)U.yay();}
  fazT-=dt;
  if(S.faz==='uc'){if(fazT<=0){S.faz='el';S.n++;botT=1.8+Math.random()*4.6;U.yay();}return;}
  if(S.faz==='pat'){if(fazT<=0){var y=yasayan(S);if(y.length<2)bitir(S);else{var s=p.c>0?p:y[Math.random()*y.length|0];yeniEl(S,s.id);}}return;}
  if(S.faz==='oy'){if(fazT<=0){var e=0,h=0;Object.keys(S.oy).forEach(function(k){S.oy[k]?e++:h++;});if(h>e){yaz(S,S.soz||'Olmadı',0);S.faz='el';S.n++;botT=2;U.yay();}else dogru(S,S.soz);}return;}
  if(fitil<=0)return patlat(S);
  if(p.bot&&(botT-=dt)<=0){
    if(S.faz==='el'){var c=BS.cevap(S.q,S.kul);if(!c||Math.random()<.16){yaz(S,['Ööö','Şey','Dilimin ucunda','Bir saniye'][Math.random()*4|0],0);botT=1.5+Math.random()*2;U.yay();}else dogru(S,c);}
    else if(S.faz==='sec')firlat(S);
  }else if(S.faz==='sec'&&fazT<=0)firlat(S);
}
function bitir(S){var k=yasayan(S)[0]||S.k[0];S.durum='bitti';S.faz='';S.kazanan=k?k.id:null;U.yay();}
/* ---------- herkes ---------- */
function robotBak(p){if(!p.bot||L.oyuncular.has(p.id))return;var r=robotlar[p.id];if(!r){r=robotlar[p.id]=M.robot(M.RENK[(U.bul(p.id)+8)%8],L);L.sahne.add(r.g);}r.g.visible=true;}
function sandalyeAl(S){
  var s=L.sandalye;if(!s)return;if(S&&!ayrik){ayrik=true;L.oyuncular.forEach(function(o,id){if(o.oturdu!=null&&L.oturt){L.oturt(id,null);if(id===L.benId&&L.durumDegisti)L.durumDegisti();}});s.forEach(function(q){q.kim='oyun';});}
  else if(!S&&ayrik){ayrik=false;s.forEach(function(q){if(q.kim==='oyun')q.kim=null;});}
}
function temizle(){bomba.visible=golge.visible=false;Object.keys(robotlar).forEach(function(i){robotlar[i].g.visible=false;});Object.keys(P).forEach(function(i){M.sal(L,i);M.oyna(L,i,'bekle');});P={};sandalyeAl(null);}
function degisti(S){
  if(!S){temizle();sonDurum='';tur=-1;faz='';ciz();return;}
  if(S.durum==='oyun'){
    if(S.tur!==tur){tur=S.tur;no=yno=-1;P={};sandalyeAl(S);S.k.forEach(function(p){robotBak(p);P[p.id]={a:sAci(p.y),kl:'',is:0,c:p.c};klip(p.id,'otur');});bomba.visible=true;bomba.position.set(0,2.8,0);if(X.acik)X.ui.buyuk('Kucağına Bomba','Bil ve fırlat',1.3);}
    if(S.yn!==yno){yno=S.yn;if(S.yz)sozBalon(S.yz);}
    if(S.n!==no){no=S.n;faz=S.faz;tt=0;fazBasla(S);}
  }
  if(S.durum!==sonDurum){var o=sonDurum;sonDurum=S.durum;if(S.durum==='bitti'&&o==='oyun')bitis(S);if(S.durum==='bekle')temizle();}
  ciz();
}
function sozBalon(y){
  var p=U.S.k[U.bul(y.id)];if(!p||!y.s)return;
  if(X.acik){balon(y);M.ses(y.ok===1?'puan':'duvar',{v:y.ok===1?.8:.6});if(y.ok!==1&&y.id===L.benId){var g=kutu&&kutu.querySelector('input');if(g){kutu.classList.remove('sal');void kutu.offsetWidth;kutu.classList.add('sal');g.select();}}}
}
var bal=null;
function balon(y){if(bal)bal.remove();bal=document.createElement('div');bal.className='kb-bal '+(y.ok===1?'ok':'yok');bal.textContent=y.s+(y.ok===2?' (söylendi)':'');bal.kim=y.id;X.ui.kok.appendChild(bal);var b=bal;setTimeout(function(){b.classList.add('git');setTimeout(function(){b.remove();if(bal===b)bal=null;},300);},1700);}
function fazBasla(S){
  if(faz==='uc'){
    bomba.p0=S.kimden&&P[S.kimden]?kucak(S.kimden,new T.Vector3()):bomba.position.clone();bomba.p1=kucak(S.b,new T.Vector3());M.ses('vuus',{v:X.acik?.9:.3,p:.8});
    if(S.kimden){klip(S.kimden,'otur');if(X.acik&&S.b===L.benId)X.ui.buyuk('Sana geliyor!','',.7);}
  }else if(faz==='el'){
    if(X.acik)X.ui.buyuk('');bomba.position.copy(kucak(S.b,_v));M.ses('otur',{v:X.acik?1:.3,p:1.3});M.parca(L,{p:kucak(S.b,new T.Vector3()),n:10,renk:['#ffd766','#ff9c6b'],hiz:1,yer:1,omur:.5,boy:.05});if(S.b===L.benId)X.kam.sar(.03);
  }else if(faz==='pat')patladi(S);
}
function patladi(S){
  var id=S.b,q=P[id],p=S.k[U.bul(id)],o=kucak(id,new T.Vector3());bomba.visible=false;pat=1;M.ses('patla',{v:X.acik?1.2:.4});M.ses('bom',{v:X.acik?1.2:.4});if(X.acik)X.kam.sar(.05);
  M.parca(L,{p:o,n:60,renk:['#ffb347','#ff7a59','#ffd766','#fff3dc'],hiz:3.2,yukari:2,yer:4,omur:.8,boy:.1});M.parca(L,{p:o,n:46,renk:['#3b3f4a','#565b68','#777d8c'],hiz:1.5,yukari:1.4,yer:-.4,omur:2,boy:.22});
  if(q){q.is=5;q.kl='';if(p&&p.c>0){klip(id,'irkil',true);setTimeout(function(){if(P[id]===q&&q.kl==='irkil'){q.kl='';klip(id,'otur');}},1300);}else{q.git=0;q.el=1;klip(id,'sendele',true);}}
  if(X.acik){if(id===L.benId)X.ui.buyuk(p&&p.c>0?'Güm!':'Elendin',p&&p.c>0?p.c+' canın kaldı':'İzlemeye devam et',1.8);else X.ui.buyuk('Güm!',p?p.ad+(p.c>0?' isli kaldı':' elendi'):'',1.6);}
}
function bitis(S){
  var k=S.k[U.bul(S.kazanan)];bomba.visible=golge.visible=false;if(!k)return;var q=P[k.id];M.konfeti(L,basi(k.id,new T.Vector3()),X.acik?100:40);if(q){q.kl='';q.kaz=1;klip(k.id,'sevin',false);}
  if(!k.bot&&U.insan()>1)M.secim(L,k,'bomba');
  if(U.icinde()){var y=k.id===L.benId;L.odul(y?16:5,y?'Kucağına Bomba birincisi':'Kucağına Bomba oynadın');}if(X.acik)M.ses(k.id===L.benId?'kazan':'yazik');
}
/* ---------- arayüz ---------- */
var stil='.kb-soru{position:absolute;left:50%;top:calc(78px + env(safe-area-inset-top));transform:translateX(-50%);width:max-content;max-width:min(92vw,720px);background:rgba(16,42,46,.93);color:#fff6dc;border-radius:26px;padding:12px 30px 14px;text-align:center;font-family:"Baloo 2",Nunito,sans-serif;font-weight:800;box-shadow:0 16px 40px rgba(0,0,0,.35);animation:kbg .4s cubic-bezier(.3,1.5,.5,1);pointer-events:none}.kb-soru small{display:block;font-size:16px;color:#a9d8cd;line-height:1.2}.kb-soru b{display:block;font-size:clamp(25px,3.4vw,42px);line-height:1.12}.kb-soru i{font-style:normal;color:#ffd43f}.kb-soru.ben{background:#fff6dc;color:#173a40;outline:6px solid #ff9c6b}.kb-soru.ben small{color:#b4501f}.kb-soru.ben i{color:#d5522a}@keyframes kbg{from{transform:translateX(-50%) scale(.6);opacity:0}}'+
'.kb-kutu{position:absolute;left:50%;bottom:calc(26px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:10px;align-items:stretch;pointer-events:auto;flex-wrap:wrap;justify-content:center;width:min(94vw,780px)}.kb-kutu input{flex:1 1 260px;min-width:0;border:0;border-radius:20px;padding:14px 22px;font:800 26px "Baloo 2",Nunito,sans-serif;color:#173a40;background:#fff;box-shadow:0 10px 30px rgba(0,0,0,.3);outline:5px solid transparent}.kb-kutu input:focus{outline-color:#ffd43f}.kb-kutu.sal{animation:kbs .35s}@keyframes kbs{20%{margin-left:-16px}50%{margin-left:14px}80%{margin-left:-6px}}.kb-kutu .bm-btn{flex:none}.kb-kutu p{margin:0;width:100%;text-align:center;color:#fff6dc;font:800 19px "Baloo 2",sans-serif;text-shadow:0 2px 8px rgba(0,0,0,.6)}.kb-kutu .kirmizi{background:#e2604f;color:#fff}'+
'.kb-bal{position:absolute;left:0;top:0;background:#fff;color:#173a40;border-radius:20px 20px 20px 6px;padding:7px 18px;font:800 24px "Baloo 2",sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);pointer-events:none;transition:opacity .3s;white-space:nowrap;z-index:3}.kb-bal.ok{background:#8fe6b8}.kb-bal.yok{background:#ffd0c4;text-decoration:line-through;text-decoration-thickness:3px}.kb-bal.git{opacity:0}'+
'.kb-tehlike{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 130px rgba(255,120,70,.55);opacity:0;transition:opacity .4s}@media(max-width:700px){.kb-soru{top:120px;padding:10px 18px}.kb-kutu input{font-size:20px;padding:12px 16px}}';
var stilVar=false,soruK=null,tehl=null,kutuK='';
function yil(s){return M.kac?M.kac(s).replace(/\*\*(.+?)\*\*/g,'<i>$1</i>'):s;}
function ciz(){
  var S=U.S,ui=X.ui;if(!ui||X.kuralda)return;if(!S){ui.kartKapat();kapatK();return;}
  ui.skor(S.durum==='bekle'?[]:S.k.map(function(p,i){return {ad:p.id===L.benId?'Sen':p.ad,hayvan:p.hayvan,renk:M.RENK[i%8],puan:p.c>0?'♥'.repeat(p.c):'elendi',sol:p.c<=0,on:S.durum==='oyun'&&p.id===S.b};}));
  if(S.durum==='bekle'){kapatK();ui.bekle({baslik:'Kucağına Bomba',yazi:U.insan()>1?'Soruyu bil, bombayı başkasının kucağına fırlat':'Tek başınasın: salondakilerle oyna',sahip:U.sahip(),kisiler:S.k,basla:function(){U.har({a:'basla'});}});return;}
  if(S.durum==='bitti'){kapatK();var k=S.k[U.bul(S.kazanan)],l=[k].concat(S.elenen.map(function(id){return S.k[U.bul(id)];})).filter(Boolean).map(function(p){return {ad:p.ad,hayvan:p.hayvan,puan:p.d+' cevap'};});
    ui.sonuc({baslik:k&&k.id===L.benId?'Kazandın!':(k?k.ad:'')+' kazandı',yazi:k&&!k.bot&&U.insan()>1?(k.id===L.benId?'Sıradaki oyunu sen seçiyorsun':'Sıradaki oyunu '+k.ad+' seçiyor'):'',sira:l,sahip:U.sahip(),tekrar:function(){U.har({a:'basla'});}});return;}
  ui.kartKapat();var ben=S.b===L.benId,p=S.k[U.bul(S.b)],a=[S.n,S.faz,ben].join();
  if(!soruK||soruK.iz!==a){if(soruK)soruK.remove();soruK=null;
    if((S.faz==='el'||S.faz==='oy')&&p){soruK=document.createElement('div');soruK.className='kb-soru'+(ben?' ben':'');soruK.innerHTML='<small>'+(ben?'Bomba sende!':M.kac(p.ad)+' cevaplıyor')+'</small><b>'+yil(S.q.y)+'</b>';soruK.iz=a;ui.kok.appendChild(soruK);}}
  kutuCiz(S,ben,p);if(!tehl){tehl=document.createElement('div');tehl.className='kb-tehlike';ui.kok.appendChild(tehl);}tehl.style.opacity=ben&&S.faz!=='pat'?(S.sicak===2?1:S.sicak?.55:.2):0;
}
function kapatK(){[soruK,kutu,tehl].forEach(function(e){if(e)e.remove();});soruK=kutu=tehl=null;kutuK='';}
function kutuCiz(S,ben,p){
  var oyb=S.faz==='oy'&&!ben&&U.icinde()&&!(L.benId in S.oy),a=S.faz==='el'&&ben?'yaz'+S.n:S.faz==='sec'&&ben?'sec'+S.n:S.faz==='oy'?'oy'+S.n+oyb:'';
  if(a===kutuK)return;kutuK=a;if(kutu)kutu.remove();kutu=null;if(!a)return;
  kutu=document.createElement('form');kutu.className='kb-kutu';kutu.autocomplete='off';kutu.onsubmit=function(e){e.preventDefault();};
  var dg=function(y,f,c){var b=document.createElement('button');b.type='button';b.className='bm-btn '+(c||'');b.textContent=y;b.onclick=function(){M.ses('dugme');f(b);};kutu.appendChild(b);return b;};
  if(a.slice(0,3)==='yaz'){
    var g=document.createElement('input');g.maxLength=30;g.placeholder='Cevabını yaz';g.setAttribute('aria-label','Cevabın');g.spellcheck=false;kutu.appendChild(g);
    kutu.onsubmit=function(e){e.preventDefault();var s=g.value.trim();if(!s)return;U.har({a:'cevap',s:s});if(U.S&&U.S.faz==='el')g.select();};
    g.addEventListener('keydown',function(e){e.stopPropagation();if(e.code==='Escape')g.blur();});dg('Gönder',function(){kutu.onsubmit({preventDefault:function(){}});});
    if(insanBaska(S))dg('🎤 Söyledim',function(){U.har({a:'sozlu'});},'iki').title='Cevabı mikrofonda söylediysen bas';
    setTimeout(function(){if(g.isConnected)g.focus();},30);
  }else if(a.slice(0,3)==='sec'){
    var y=document.createElement('p');y.textContent='Kime fırlatıyorsun?';kutu.appendChild(y);yasayan(S).filter(function(q){return q.id!==L.benId;}).forEach(function(q,i){dg((M.HAYVAN[q.hayvan]||'🙂')+' '+M.kisa(q.ad,10),function(b){U.har({a:'hedef',i:q.id});});});
  }else{
    y=document.createElement('p');y.textContent=ben?'Arkadaşların karar veriyor':S.soz?p.ad+' “'+S.soz+'” dedi. Olur mu?':p.ad+' sesli cevap verdi. Doğru mu?';kutu.appendChild(y);
    if(oyb){dg('Olur',function(){U.har({a:'oy',v:1});});dg('Olmaz',function(){U.har({a:'oy',v:0});},'kirmizi');}
  }
  X.ui.kok.appendChild(kutu);
}
function gir(){
  if(!stilVar){stilVar=true;var s=document.createElement('style');s.textContent=stil;document.head.appendChild(s);}
  M.isaret(X.ui.alan,{bas:function(p){var S=U.S;if(!S||S.faz!=='sec'||S.b!==L.benId)return;var e=null,ed=1e9;yasayan(S).forEach(function(q){if(q.id===L.benId)return;basi(q.id,_v);_v.y=1.1;_v.project(L.kamera);var d=Math.hypot((_v.x*.5+.5)*p.w-p.x,(-_v.y*.5+.5)*p.h-p.y);if(d<ed){ed=d;e=q.id;}});if(e&&ed<Math.min(p.w,p.h)*.22)U.har({a:'hedef',i:e});}});
}
function tus(c){var S=U.S;if(!S||S.durum!=='oyun')return;var n=/^Digit([1-8])$/.exec(c);if(n&&kutu){var b=kutu.querySelectorAll('button')[n[1]-1];if(b&&S.faz!=='el')b.click();}else if(c==='Enter'&&kutu){var g=kutu.querySelector('input');if(g)g.focus();}}
/* ---------- kare ---------- */
function kare(dt){
  var S=U.S;if(!S||S.durum==='bekle')return;tt+=dt;if(S.durum==='oyun'&&U.sahip()&&BS.hazir){sahipKare(dt);S=U.S;if(!S)return;}
  var g=S.durum==='oyun'&&faz!=='pat';bomba.visible=g;golge.visible=g;var sic=S.sicak||0,bz=1;
  if(g){
    if(faz==='uc'&&bomba.p0){var u=Math.min(1,tt/UCUS);bomba.position.lerpVectors(bomba.p0,bomba.p1,u);bomba.position.y+=Math.sin(u*PI)*1.35;bomba.rotation.x+=dt*9;bomba.rotation.z+=dt*4;}
    else{var q=P[S.b];kucak(S.b,_v);bomba.position.lerp(_v,1-Math.exp(-16*dt));bomba.position.y+=Math.abs(Math.sin(tt*(6+sic*5)))*.012*(1+sic);var a=q?q.a:0;bomba.rotation.x*=Math.exp(-9*dt);bomba.rotation.z=Math.sin(tt*(9+sic*9))*.05*(1+sic);bomba.rotation.y=X.acik&&S.b===L.benId?Math.atan2(L.kamera.position.x-bomba.position.x,L.kamera.position.z-bomba.position.z):a+PI;}
    bz=1+Math.max(0,Math.sin(tt*(5+sic*7)))*.05*(1+sic);bomba.scale.setScalar(bz);fit.scale.setScalar(.8+Math.random()*.7);
    golge.position.set(bomba.position.x,.045,bomba.position.z);
    tikT-=dt;if(tikT<=0&&faz!=='oy'){tikT=[.8,.42,.2][sic];M.ses('tik',{v:X.acik?(S.b===L.benId?1:.55):.15,p:1+sic*.22});}
    if(Math.random()<dt*(14+sic*12)){fit.getWorldPosition(_w);M.parca(L,{p:_w.clone(),n:1,renk:['#ffd766','#ff9c6b','#fff'],hiz:.7,yukari:.5,yer:1.5,omur:.35,boy:.035});}
  }
  if(pat>0)pat=Math.max(0,pat-dt*2);
  S.k.forEach(function(p){
    var q=P[p.id];if(!q)return;var tut=S.durum==='oyun'&&S.b===p.id&&(faz==='el'||faz==='sec'||faz==='oy'),r=RS,yon=q.a+PI;
    if(q.el){q.git=Math.min(1,q.git+dt*.7);var u=M.yum((q.git-.35)/.65);r=RS+1.05*u;if(q.git>=1&&q.kl!=='bekle'&&S.durum==='oyun')klip(p.id,'bekle');}
    if(q.kaz){q.git=Math.min(1,(q.git||0)+dt*2);r=RS+.72*q.git;}
    if(tut)yon+=Math.sin(tt*(17+sic*9))*(.035+sic*.03);
    if(q.is>0){q.is-=dt;if(Math.random()<dt*9){basi(p.id,_w);_w.x*=r/RS;_w.z*=r/RS;M.parca(L,{p:_w.clone(),n:1,renk:['#4a4e5a','#6b7080'],hiz:.25,yukari:.5,yer:-.5,omur:1.3,boy:.16});}}
    var x=Math.sin(q.a)*r,z=Math.cos(q.a)*r;q.r=r;
    if(tut&&Math.random()<dt*(3+sic*5)){_w.set(x,1.62,z);M.parca(L,{p:_w.clone(),n:1,renk:['#8fd8ff','#c9efff'],hiz:.8,yukari:.6,yer:3,omur:.6,boy:.045});}
    robotBak(p);var rb=robotlar[p.id];if(rb&&!L.oyuncular.has(p.id)){rb.g.position.set(x,.03,z);rb.g.rotation.y=yon;rb.kare(dt);}else M.koy(L,p.id,x,z,yon,true,0,0);
  });
  if(bal&&X.acik){basi(bal.kim,_v);_v.y=1.95;_v.project(L.kamera);var K=X.ui.kok;bal.style.transform='translate('+Math.round(M.sik((_v.x*.5+.5)*K.clientWidth,90,K.clientWidth-90))+'px,'+Math.round(Math.max(150,(-_v.y*.5+.5)*K.clientHeight))+'px) translate(-30%,-100%)';}
  if(X.acik&&S.b===L.benId&&sic===2&&faz==='el')X.kam.sar(.008);
}
function kamera(dt){
  var S=U.S,q=P[L.benId],a=q?q.a:.35,r=5.0,y=3.15,f=50;_h.set(0,.75,0);
  if(S&&S.durum==='oyun'&&q){if(S.b===L.benId&&(faz==='el'||faz==='oy')){r=-.75;y=1.95;f=50;_h.set(Math.sin(q.a)*(RS-.1),1.48,Math.cos(q.a)*(RS-.1));}else{a+=.2;if(P[S.b]&&S.b!==L.benId)_h.set(Math.sin(P[S.b].a)*.7,.85,Math.cos(P[S.b].a)*.7);}}
  else if(S&&S.durum==='bitti'&&P[S.kazanan]){a=P[S.kazanan].a+PI;r=1.6;y=2.1;_h.set(Math.sin(P[S.kazanan].a)*2.8,1.0,Math.cos(P[S.kazanan].a)*2.8);}
  _v.set(Math.sin(a)*r,y,Math.cos(a)*r);if(r<1){_v.x+=Math.cos(q.a)*.55;_v.z-=Math.sin(q.a)*.55;}X.kam.git(_v.clone(),_h,L.kamera.aspect<.8?f+18:f,3.4);X.kam.kare(dt);
}
/* ---------- kurallar ---------- */
function bmb(c,x,y,r,t){M.dai(c,x,y,r,'#2b2f45');M.dai(c,x-r*.35,y-r*.05,r*.26,'#fff');M.dai(c,x+r*.35,y-r*.05,r*.26,'#fff');M.dai(c,x-r*.33,y,r*.13,'#1b1d2b');M.dai(c,x+r*.37,y,r*.13,'#1b1d2b');c.strokeStyle='#d9c48e';c.lineWidth=r*.16;c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.2,y-r*1.6,x+r*.8,y-r*1.4);c.stroke();M.dai(c,x+r*.8,y-r*1.4,r*(.18+.1*Math.abs(Math.sin(t*9))),'#ffb347');}
function kafa(c,x,y,r){M.dai(c,x-7,y-8,4.4,r);M.dai(c,x+7,y-8,4.4,r);M.dai(c,x,y,11,r);M.dai(c,x-4,y-1,1.6,'#22272c');M.dai(c,x+4,y-1,1.6,'#22272c');M.dai(c,x,y+3.4,2.4,'#22272c');}
var KURAL=[
  {baslik:'Bomba kucağına düşer',yazi:'Ekranda bir soru çıkar. **Fitil bitmeden** cevap ver. Ne kadar kaldığını kimse bilmez.',ciz:M.kartCiz(function(c,t){kafa(c,50,40,'#8a5a35');bmb(c,50+Math.sin(t*20),72,13,t);})},
  {baslik:'Yaz ya da söyle',yazi:'Cevabı **yazıp Enter**’a bas. Mikrofonda söylediysen **Söyledim**’e bas, arkadaşların onaylar.',ciz:M.kartCiz(function(c,t){c.fillStyle='#fff';M.yuv(c,14,22,72,22,8);c.fill();M.yaz(c,'karpuz'.slice(0,Math.floor(t*4)%8),50,34,13);c.fillStyle='#6fd3c1';M.yuv(c,26,56,48,20,9);c.fill();M.yaz(c,'🎤 Söyledim',50,67,8.5);})},
  {baslik:'Doğruysa fırlat',yazi:'Kimi istersen **üstüne tıkla**, bomba onun kucağına uçar.',ciz:M.kartCiz(function(c,t){var u=(t*.7)%1;kafa(c,20,64,'#8a5a35');kafa(c,80,64,'#f08a3c');bmb(c,22+56*u,50-Math.sin(u*3.14)*32,8,t);})},
  {baslik:'Canların sayılı',yazi:'Patlayınca **bir can** gider, ortalık is olur. Sona kalan kazanır.',ciz:M.kartCiz(function(c,t){var n=3-Math.floor(t*.7)%4;for(var i=0;i<3;i++)M.yaz(c,'♥',24+i*26,34,26,i<n?'#ff6b5e':'#cfd8dd');kafa(c,50,74,n>0?'#8a5a35':'#4a4e5a');})}
];
function kur(l){
  L=l;if(L.sandalye&&L.sandalye[0])ACI0=Math.atan2(L.sandalye[0].m.position.x,L.sandalye[0].m.position.z);bomba=bombaYap();
  X=M.sahne(L,{ad:'bomba',kural:KURAL,tusBas:tus,gir:gir,hazir:function(){U.katil();ciz();},cik:function(){U.ayril();kapatK();if(bal)bal.remove();bal=null;}});
  U=M.oturum(L,{botaDevret:1,enCok:8,yeni:function(S){S.tur=0;},hareket:hareket,degisti:function(S){veri();degisti(S);},ayrildi:function(S,id){if(S.durum==='oyun'&&S.b===id&&S.faz!=='pat')setTimeout(function(){if(U.S===S&&U.sahip()&&S.durum==='oyun'){var a=yasayan(S);if(a.length>1)yeniEl(S,a[Math.random()*a.length|0].id);else bitir(S);}},0);}});
  L.nokta({pos:[-2.95,0,0],r:1.2,etiket:'Kucağına Bomba',ikon:'💣',ac:function(){X.ac();}});
}
/* sözcük listesi ilk açılışta yüklenir */
var yuk=false;
function veri(){if(yuk||!U.S)return;yuk=true;var b=function(){BS.kur(window.KELIME_VERI);BS.hazir=true;};if(window.KELIME_VERI)return b();var s=document.createElement('script');s.src=KOK+'../kelime-veri.js';s.onload=b;s.onerror=function(){yuk=false;};document.head.appendChild(s);}
M.eklenti({ad:'bomba',kur:kur,kare:function(dt,t){M.kare(L,dt,t);if(U.S||U.istek)U.kare(dt);kare(dt);if(X.acik)kamera(dt);},mesaj:function(kim,m){U.mesaj(kim,m);},uyeDegisti:function(){U.uye();},kapat:function(){X.cik();}});
window.BVMiniBomba={ic:function(){return {U:U,X:X,P:P,fitil:function(v){if(v!=null)fitil=v;return fitil;}};}};
});
