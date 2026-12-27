/* Transfer Gecesi · küçük saha. Kurucu 60 Hz fizik, oda 15 Hz durum. */
const Kucuk = (()=>{
  const kis=(x,n,m)=>Math.max(n,Math.min(m,x)), mes=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  let oyun,ekran;
  const kadro=(m,t)=>m.mk[t].map(([id],i)=>({i,ad:P(id)[0],g:P(id)[6]})).slice(1).sort((a,b)=>b.g-a.g);
  function sec(m,t){return [m.secim?.[t]||kadro(m,t)[0].i,...kadro(m,t).map(x=>x.i).filter(i=>i!==m.secim?.[t])].filter((v,i,a)=>a.indexOf(v)===i).slice(0,m.mini)}
  function ayar(o,a,m,t){
    const A=H.acik;
    if(A.ft!=='bas'||A.macs.length!==1||A.bastu.includes(o.id))return;
    if(a.k==='saha'&&o.id===benId&&!A.bastu.length&&[0,1,2].includes(a.v))m.mini=a.v;
    else if(a.k==='forvet'&&t>=0&&kadro(m,t).some(x=>x.i===a.v))(m.secim ||= [0,0])[t]=a.v;
    else return;
    yayin()
  }
  function panel(D,m,s){
    if(s.macs.length!==1)return;
    const t=[m.a,m.b].indexOf(benId),d=el('div','sahaSec');
    if(host()&&!s.bastu.length){
      for(const [i,ad] of ['Simülasyon','1’e 1','2’ye 2'].entries()){
        const b=el('button','',ad);b.setAttribute('aria-pressed',String((m.mini||0)===i));b.onclick=()=>macKomut('saha',i);d.append(b);
      }
    }else if(m.mini)d.append(el('b','',m.mini===1?'1’e 1':'2’ye 2'));
    if(t>=0&&m.mini){
      const l=el('select');l.setAttribute('aria-label','Futbolcunu seç');
      for(const q of kadro(m,t))l.append(new Option(q.ad+' · '+q.g,q.i));
      l.value=sec(m,t)[0];l.disabled=s.bastu.includes(benId);l.onchange=()=>macKomut('forvet',+l.value);d.append(l)
    }
    if(d.childNodes.length)D.prepend(d)
  }
  function gir(id,a){
    if(!oyun||a.no!==oyun.no||!Array.isArray(a.g)||a.g.length!==4||!a.g.every(Number.isFinite))return;
    const p=oyun.P.find(q=>q.id===id);if(!p)return;
    const [x,z,s,pas]=a.g,l=Math.max(1,Math.hypot(x,z));
    if(!Number.isFinite(l))return;
    p.g={x:x/l,z:z/l,s:s||p.g?.s,pas:pas||p.g?.pas};p.son=oyun.t;
  }
  function santra(o,t){
    const b=o.b;Object.assign(b,{x:0,z:0,y:.22,vx:0,vy:0,vz:0,sahip:null});
    for(const p of o.P){
      p.x=p.d*(p.k?-16.8:p.j===2?-7:p.t===t?-.9:-4);p.z=p.j===2?4:0;p.vx=p.vz=0;p.ac=p.d*Math.PI/2;p.cd=0;p.vur=0;
      if(p.t===t&&p.j===1){p.x=-p.d*.8;p.z=0;b.sahip=p}
    }
  }
  function adim(o,dt){
    const {P:L,b,m}=o;o.t+=dt;
    if(o.ara>0){o.ara-=dt;if(o.ara<=0)santra(o,1-o.gol);return}
    o.kalan-=dt;
    for(const p of L){
      const d=p.d,k=p.k,ben=b.sahip===p,insan=p.id&&!p.bot&&o.t-p.son<.6;
      let x=0,z=0,s=false,pas=false;
      if(k){
        x=-d*16.8-p.x;z=kis(b.z+(b.vx*d<0?b.vz*.16:0),-3.3,3.3)-p.z;
        if(ben)pas=true;
      }else if(insan){({x,z,s,pas}=p.g);p.g.s=p.g.pas=0}
      else if(ben){
        x=d;z=-p.z*.27;s=b.x*d>6;
        if(s)z=Math.sign(-L.find(q=>q.t!==p.t&&q.k).z||1)*.78;
      }else if(b.sahip?.t===p.t||p.j===2&&L.some(q=>q.t===p.t&&q.j===1&&mes(q,b)<mes(p,b))){
        x=kis(b.x+d*4,-13,13)-p.x;z=(b.z<0?5:-5)-p.z;
      }else{x=b.x-p.x;z=b.z-p.z}
      const l=Math.max(1,Math.hypot(x,z)),v=k?5.4:6.6+(p.guc-75)*.053;
      const a=1-Math.exp(-dt*(k?11:7));
      p.vx+=(v*x/l-p.vx)*a;p.vz+=(v*z/l-p.vz)*a;
      if(k)p.ac=d*Math.PI/2;else if(Math.hypot(x,z)>.1)p.ac=Math.atan2(x,z);
      p.x=kis(p.x+p.vx*dt,-17.5,17.5);p.z=kis(p.z+p.vz*dt,-10.7,10.7);
      if(ben&&(s||pas)&&!p.vur){p.vur=o.t+.17;p.pas=!!pas;p.aim=kis(z,-1,1)}
      if(p.vur&&o.t>=p.vur){
        p.vur=0;
        if(ben){
          const mate=p.pas&&L.find(q=>q.t===p.t&&q!==p&&!q.k);
          const dx=mate?mate.x-p.x:d*18-p.x,dz=mate?mate.z-p.z:p.aim*3.55-p.z;
          const h=(mate?12:18+(p.guc-70)*.1)/Math.max(.2,Math.hypot(dx,dz));
          Object.assign(b,{vx:dx*h,vz:dz*h,vy:mate?1:3.9,sahip:null});p.ac=Math.atan2(dx,dz);p.cd=o.t+.5;
        }
      }
    }
    for(const [i,p] of L.entries())for(let j=0;j<i;j++){
      const q=L[j],l=mes(p,q)||.001;if(l>=.88)continue;
      const x=(p.x-q.x)*(.88-l)/l*.5,z=(p.z-q.z)*(.88-l)/l*.5;
      p.x+=x;p.z+=z;q.x-=x;q.z-=z;
    }
    if(b.sahip){
      const p=b.sahip;b.x=p.x+Math.sin(p.ac)*.75;b.z=p.z+Math.cos(p.ac)*.75;b.y=.22;b.vx=p.vx;b.vz=p.vz;
    }else{
      b.x+=b.vx*dt;b.z+=b.vz*dt;b.vy-=9.81*dt;b.y+=b.vy*dt;
      if(b.y<.22){b.y=.22;b.vy*=-.36}b.vx*=.996;b.vz*=.996;
    }
    if(Math.abs(b.x)>=18&&Math.abs(b.z)<3.9&&b.y<2.75){
      o.gol=b.x>0?0:1;m.g[o.gol]++;o.ara=1.8;
      const id=o.son?.t===o.gol?o.son:L.find(p=>p.t===o.gol&&p.j===1);
      m.ol.push([Math.floor(90-o.kalan),o.gol,m.mk[id.t][id.i][0],'',null,0]);return;
    }
    if(Math.abs(b.z)>11){b.z=Math.sign(b.z)*10.98;b.vz*=-.74;b.sahip=null}
    if(Math.abs(b.x)>18){b.x=Math.sign(b.x)*17.98;b.vx*=-.74;b.sahip=null}
    for(const p of L){
      if(p.cd>o.t||b.sahip?.t===p.t||b.sahip?.k||b.y>(p.k?2:.9))continue;
      if(mes(p,b)<(p.k?1.28:b.sahip?.j?.64:.86)){
        if(b.sahip)b.sahip.cd=o.t+.55;
        o.son=b.sahip=p;break
      }
    }
  }
  function basla(s,m){
    const A=H.acik;
    const o=oyun={no:A.sira,P:[],b:{},kalan:90,m,t:0,ara:0};m.kontrol=[];
    for(const [t,id] of [m.a,m.b].entries()){
      const takim=oyuncu(id),ids=H.uye?.[id]||[id];
      [0,...sec(m,t)].forEach((i,j)=>{
        const kim=j&&!takim.bot?ids[j-1]:null;
        const p={i,j,t,k:!j,d:t?-1:1,id:kim||null,guc:P(m.mk[t][i][0])[6],son:-10};
        o.P.push(p);if(kim)m.kontrol.push([kim,t*7+i])
      })
    }
    santra(o,0);let son=performance.now(),borc=0,gonder=0;
    A.ft='oyna';yayin();
    const kare=()=>{
      if(!H?.ms?.includes(s)||oyun!==o)return;
      const n=performance.now();borc+=Math.min(.2,(n-son)/1000);son=n;
      while(borc>=1/60){adim(o,1/60);borc-=1/60}
      if(n>=gonder){
        const paket={no:o.no,t:o.t,g:m.g.slice(),kal:Math.ceil(Math.max(0,o.kalan)),ara:o.ara,gol:o.gol,b:[o.b.x,o.b.y,o.b.z],p:o.P.map(p=>[p.i+p.t*7,p.x,p.z,p.vx,p.vz,p.ac,p.vur])};
        if(solo)alKare(paket);else Net.emit('kucuk',paket);
        gonder=n+64
      }
      if(o.kalan<=0){
        if(m.g[0]===m.g[1]&&A.format==='kupa'){oyun=null; m.mini=0; m.pen=[[],[]];s.mot.g=m.g.slice();penSira(s,m);return}
        else{oyun=null;macBit(s,m);return}
      }
      s.z=setTimeout(kare,12)
    };kare();
  }
  function alKare(q){
    if(!ekran||ekran.no!==q.no)return;
    if(ekran.q&&q.ara>0&&ekran.q.ara<=0)S_.gol();
    ekran.q=q;
    mv.q('.mgsk b').textContent=q.g.join(' - ');
    mv.q('.mgsk small').textContent=q.t>92?'Altın gol':Math.floor(q.kal/60)+':'+String(q.kal%60).padStart(2,'0');
    mv.q('.mgson').textContent=q.ara>0?'Gol · '+oyAd(q.gol?ekran.m.b:ekran.m.a):'';
  }
  function kapat(){if(ekran){ekran.ac.abort();clearInterval(ekran.z);ekran.tab.remove();ekran=null}}
  function ciz(s,m){
    if(ekran?.no===s.sira)return;
    kapat();const id=solo?benId:Net.me(),i=m.kontrol.find(a=>a[0]===id)?.[1],ac=new AbortController();
    const tab=el('div','kucukTus'),tus={},e=ekran={no:s.sira,ac,tab,m};
    mv.q('.mgsahne').append(tab);mv.q('.mgbas').hidden=true;mv.q('.mgalt').hidden=true;
    for(const sel of ['.mghiz','.mgkam','.mgyazi'])mv.q(sel).hidden=true;
    mv.sahne.kucuk(()=>e.q,i);
    if(i==null)return;
    const on=(o,a,f)=>o.addEventListener(a,f,{signal:ac.signal});
    tab.append(el('b','',kitle(P(m.mk[+(i>=7)][i%7][0])[0])+(i<7?' →':' ←')+'   ·   WASD   Koş    /    Boşluk   Şut    /    E   Pas'));
    on(window,'keydown',e=>{if(['Space','KeyW','KeyS','KeyD','KeyA','KeyE'].includes(e.code)){e.preventDefault();tus[e.code]=1}});
    on(window,'keyup',e=>tus[e.code]=0);on(window,'blur',()=>Object.keys(tus).forEach(k=>tus[k]=0));
    const stick=el('div','yon'),nok=el('i');stick.append(nok);tab.append(stick);
    let x=0,z=0;
    const hareket=a=>{if(!stick.hasPointerCapture(a.pointerId))return;const b=stick.getBoundingClientRect();x=kis((a.clientX-b.x-40)/36,-1,1);z=kis((a.clientY-b.y-40)/36,-1,1);nok.style.transform='translate('+x*26+'px,'+z*26+'px)'};
    on(stick,'pointerdown',a=>{stick.setPointerCapture(a.pointerId);hareket(a)});on(stick,'pointermove',hareket);on(stick,'lostpointercapture',()=>{x=z=0;nok.style.transform=''});
    for(const [key,ad] of [['KeyE','Pas'],['Space','Şut']]){const b=el('button','',ad);tab.append(b);on(b,'pointerdown',a=>{b.setPointerCapture(a.pointerId);tus[key]=1});on(b,'lostpointercapture',()=>tus[key]=0)}
    const y=()=>{const a={t:'kcTus',no:s.sira,g:[x+(tus.KeyD||0)-(tus.KeyA||0),z+(tus.KeyS||0)-(tus.KeyW||0),tus.Space||0,tus.KeyE||0]};if(host())gir(id,a);else Net.act(a)};
    on(window,'keydown',y);on(window,'keyup',y);on(tab,'pointerdown',y);e.z=setInterval(y,65);
  }
  Net.onAction((id,a)=>{if(Net.isHost()&&a.t==='kcTus')gir(id,a)});
  Net.on('kucuk',alKare);
  const css=el('style');css.textContent=`
  @media(min-height:561px){.mg .mgsahne:has(.kucukTus){height:calc(100dvh - 164px)}}
  .mgsahne:has(.kucukTus) .mgtkp{display:none}
  .sahaSec,.kucukTus{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px}
  .sahaSec button,.sahaSec select,.kucukTus button,.kucukTus b{border:0;background:#132f32eb;border-radius:15px;color:#fff5d6;padding:10px 16px;font:800 14px Nunito,sans-serif;cursor:pointer}
  .sahaSec [aria-pressed=true],.kucukTus button:last-child{background:#ffcd60;color:#193032}
  .kucukTus{position:absolute;bottom:8px;left:12px;right:12px;pointer-events:none;z-index:8}.kucukTus b{margin:auto}.kucukTus button,.kucukTus .yon{touch-action:none;pointer-events:auto}
  .kucukTus .yon{border-radius:50%;background:#102a3260;width:80px;height:80px;border:2px solid #ffffff7a;display:grid;place-items:center;order:-1}.yon i{height:30px;width:30px;background:#fff9d8cc;border-radius:50%}
  @media(max-width:740px){.kucukTus b{display:none}.kucukTus .yon{margin-right:auto}}
  `;document.head.append(css);
  return {panel,ayar,basla,ciz,kapat};
})();
