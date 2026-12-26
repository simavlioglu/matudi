/* Kadrolar kart yuvası: boş mevki kart biçiminde bekler, alınan futbolcunun kartı oraya oturur.
   Alt şerit (#gKadro .yv) ve yandaki sahalar (#gRak .ks-saha) aynı dili kullanır. */
'use strict';
{
  const SEKIL = 'polygon(0 9%,14% 0,38% 0,50% 4%,62% 0,86% 0,100% 9%,100% 85%,50% 100%,0 85%)';
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
/* alt şerit */
#eOyun#eOyun #gKadro .yv{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:auto!important;height:100px!important;min-height:0!important;aspect-ratio:.72;padding:0;border:0;border-radius:0;box-shadow:none;background:none!important;overflow:visible;isolation:isolate;transition:translate .15s}
#eOyun#eOyun #gKadro .yv:not(.d)::before{content:'';position:absolute;inset:0;z-index:-2;clip-path:${SEKIL};background:linear-gradient(160deg,#8fd8ff,#3b6fd8 50%,#243a8a)}
#eOyun#eOyun #gKadro .yv:not(.d)::after{content:'';position:absolute;inset:3px;z-index:-1;clip-path:${SEKIL};background:linear-gradient(105deg,transparent 38%,#ffffff40 50%,transparent 62%) 130% 0/300% 100% no-repeat,linear-gradient(170deg,#1c3a78,#0b1636);animation:yvisik 3.6s ease-in-out infinite}
#eOyun#eOyun #gKadro .yv:nth-of-type(2n)::after{animation-delay:.4s}
#gKadro .yv .yvq{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;border:2px dashed #ffffff80;font:800 26px/1 var(--m-fb);font-style:normal;color:#fff;animation:yvsuz 2.4s ease-in-out infinite}
#eOyun#eOyun #gKadro .yv:not(.d)>span:not(.yvq){font:800 15px var(--m-fb);text-transform:uppercase;color:#fff}
#eOyun#eOyun #gKadro .yv:not(.d) small{padding:2px 10px;border-radius:99px;background:#ffffff1f;font-weight:900;font-size:12px;color:#bfe4ff}#eOyun#eOyun #gKadro .yv:not(.d) small.az{background:#ff5a3c;color:#fff;animation:yvuy .8s ease-in-out infinite alternate}
#eOyun#eOyun #gKadro .yv.hedef{translate:0 -10px;animation:yvhedef 1s ease-in-out infinite alternate}#eOyun#eOyun #gKadro .yv.hedef::before{background:linear-gradient(160deg,#fff6c4,#ffc93a 50%,#e0701c)}#eOyun#eOyun #gKadro .yv.hedef::after{background:linear-gradient(105deg,transparent 38%,#ffffff70 50%,transparent 62%) 130% 0/300% 100% no-repeat,linear-gradient(170deg,#7a5410,#2c1c04);animation-duration:1.6s}
#eOyun#eOyun #gKadro .yv.hedef .yvq{border-color:#ffd43f;color:#ffd43f;background:#ffd43f22}
.yvk{display:block;width:100%;height:100%}.yvk>.fk{display:block;position:relative;width:100%;height:100%;margin:0;max-height:none;container-type:size;filter:drop-shadow(0 6px 5px #000a)}
#eOyun#eOyun #gKadro .yv.d:hover{translate:0 -8px}#eOyun#eOyun #gKadro .yv.kondu{box-shadow:none;animation:yvkon .9s cubic-bezier(.2,1.7,.4,1)}
/* yandaki sahalar */
#eOyun#eOyun #gRak .rk .slot.ks-saha>span:not(.say){width:calc(27cqh * .72)!important;min-width:0!important;height:27cqh;aspect-ratio:.72;justify-content:center;isolation:isolate}
#eOyun#eOyun #gRak .rk .slot.ks-saha>span.yok::before{content:'';position:absolute;inset:0;left:0;bottom:0;width:auto;height:auto;margin:0;border-radius:0;z-index:-2;clip-path:${SEKIL};background:linear-gradient(160deg,#ffffffb0,#ffffff40);animation:none}
#eOyun#eOyun #gRak .rk .slot.ks-saha>span.yok::after{content:'';position:absolute;inset:2px;left:2px;top:2px;width:auto;height:auto;z-index:-1;clip-path:${SEKIL};background:linear-gradient(105deg,transparent 38%,#ffffff38 50%,transparent 62%) 130% 0/300% 100% no-repeat,linear-gradient(170deg,#14523c,#0a2b22);animation:yvisik 4s ease-in-out infinite;color:transparent;font-size:0}
#eOyun#eOyun #gRak .rk .slot.ks-saha>span.yok>i{max-width:100%;padding:0;border:0;background:none;font:800 clamp(9px,5.4cqh,13px) var(--m-fb);text-transform:uppercase;color:#e8fff2}
#eOyun#eOyun #gRak .rk .slot.ks-saha>span.yok>u{text-decoration:none;font:800 clamp(14px,11cqh,28px)/1 var(--m-fb);color:#ffffff80}
#eOyun#eOyun #gRak .rk .slot.ks-saha>span.ara{animation:yvara .7s ease-in-out infinite alternate}#eOyun#eOyun #gRak .rk .slot.ks-saha>span.ara::before{background:#ffd45a}#eOyun#eOyun #gRak .rk .slot.ks-saha>span.ara::after{background:linear-gradient(170deg,#8a6414,#3a2804)}#eOyun#eOyun #gRak .rk .slot.ks-saha>span.ara>:is(i,u){color:#ffe58a;background:none;transform:none;animation:none}
#eOyun#eOyun #gRak .rk .slot.ks-saha>span.d>.fk{display:block;position:relative;width:100%;height:100%;margin:0;max-height:none;container-type:size;filter:drop-shadow(0 4px 4px #000a)}
#eOyun#eOyun #gRak .rk .slot.ks-saha>span.d::before,#eOyun#eOyun #gRak .rk .slot.ks-saha>span.d::after{display:none}
#eOyun#eOyun #gRak .rk .slot.ks-saha>span.yildiz>.fk,#eOyun#eOyun #gRak .rk .slot.ks-saha>span.efsane>.fk{filter:drop-shadow(0 0 5px #ffe27a) drop-shadow(0 0 10px #ffb82e)}
#eOyun#eOyun #gRak .rk .slot.ks-saha>span.zayif>.fk{filter:grayscale(.85) brightness(.75) drop-shadow(0 0 4px #ff5a3c)}
@keyframes yvisik{0%,55%{background-position:130% 0,0 0}85%,100%{background-position:-40% 0,0 0}}@keyframes yvsuz{50%{translate:0 -4px;scale:1.08}}@keyframes yvuy{to{scale:1.1}}
@keyframes yvhedef{to{filter:drop-shadow(0 0 8px #ffd43f) drop-shadow(0 0 16px #ffb020)}}@keyframes yvara{to{scale:1.1;filter:drop-shadow(0 0 8px #ffd43f)}}
@keyframes yvkon{0%{scale:1.7;rotate:-8deg;filter:brightness(2.2)}60%{scale:.94}100%{scale:1}}
@media(max-height:760px){#eOyun#eOyun #gKadro .yv{height:88px!important}}
@media(min-width:960px){#eOyun#eOyun #gKadro .kyd{display:none}}
@media(prefers-reduced-motion:reduce){#gKadro .yv,#gKadro .yv *,#gKadro .yv::after,.ks-saha>span,.ks-saha>span::after{animation:none!important}}` }));
}

/* yandaki sahada kimya ağı, her kartta verdiği kimya, altında yedek kulübesi */
{
  const RB = { 1: '#ffd43f', 2: '#ffb35c', 3: '#5dffc0' }, YR = [[50, 72], [17, 59], [83, 59], [35, 41], [66, 31], [28, 5], [72, 5]], AD = { DF: 'DEF', OS: 'ORTA', FV: 'FOR' };
  const baglar_ = kad => { const Y = dizilis(kad).Y, L = []; CIFT.forEach(([i, j]) => { const a = Y[i], b = Y[j]; if (!a || !b) return; const v = bag(P(a.p), P(b.p)); if (v) L.push({ i, j, a: a.p, b: b.p, v }); }); return L; };
  const verdigi = (L, p) => L.reduce((t, x) => t + (x.a === p || x.b === p ? x.v : 0), 0);
  function susle(s) {
    document.querySelectorAll('#gRak .rk').forEach(d => {
      const o = s.oy.find(x => x.id === d.dataset.id), saha = d.querySelector('.ks-saha'); if (!o || !saha) return;
      const L = o.kad.length > 1 ? baglar_(o.kad) : [], ben_ = o.id === benId;
      saha.querySelectorAll('.ksag,.kbag').forEach(x => x.remove());
      if (L.length) {
        const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'ksag'); sv.setAttribute('viewBox', '0 0 100 100'); sv.setAttribute('preserveAspectRatio', 'none');
        L.forEach(x => { const q = document.createElementNS(sv.namespaceURI, 'line'); q.setAttribute('x1', YR[x.i][0]); q.setAttribute('y1', YR[x.i][1] + 13); q.setAttribute('x2', YR[x.j][0]); q.setAttribute('y2', YR[x.j][1] + 13); q.style.stroke = RB[x.v]; q.style.strokeWidth = 2 + x.v; sv.append(q); });
        saha.prepend(sv);
      }
      saha.querySelectorAll(':scope>span[data-p]').forEach(c => { c.querySelector('.ksk')?.remove(); const n = verdigi(L, +c.dataset.p), m = el('mark', 'ksk' + (n ? '' : ' sifir'), '⚡' + n); m.title = 'Bu topçunun kurduğu kimya bağı'; c.append(m); });
      d.querySelector('.kulu')?.remove();
      const k = el('div', 'kulu' + (ben_ ? ' benim' : '')); k.append(el('u', '', ben_ ? '🪑 Yedek · sürükle' : '🪑'));
      Object.keys(YEDEK_G).forEach(g => {
        const y = yedekler(o).find(q => YEDEK_G[g].poz.includes(P(q.p)[3])), e = el('s', y ? 'var' : '');
        if (y && ben_) { e.dataset.y = y.p; e.append(sahaKart(P(y.p), { r: P(y.p)[6], m: P(y.p)[3] })); } else if (y) e.append(el('b', '', P(y.p)[6]), el('small', '', kitle(P(y.p)[0]).split(' ').pop())); else e.textContent = AD[g];
        e.title = y ? P(y.p)[0] : YEDEK_G[g].ad + ' yedeği yok'; k.append(e);
      });
      d.append(k);
    });
  }
  const eski = window.kursuCiz; window.kursuCiz = (...a) => { eski(...a); susle(a[1]); };

  /* yedek bir oyuncunun üstüne gelince: kimya kaçtan kaça, kim kimle bağ kuruyor */
  window.kimyaOnizle = (o, cik, gir, x, y) => {
    const Y = yedekler(o).find(q => q.p === gir), K = o.kad.find(q => q.p === cik); if (!Y || !K) return;
    const yeni = o.kad.map(q => q === K ? { p: gir, f: Y.f, m: mv_(K) } : q), a = kimya(o.kad), b = kimya(yeni);
    let k = $('kmOn'); if (!k) { k = el('div'); k.id = 'kmOn'; document.body.append(k); }
    if (k.dataset.iz !== cik + ':' + gir) {
      k.dataset.iz = cik + ':' + gir; k.textContent = '';
      const u = el('div', 'bas'); u.append(el('small', '', 'KİMYA'), el('b', '', a), el('i', '', '➜'), el('b', b > a ? 'art' : b < a ? 'az' : '', b), el('em', b > a ? 'art' : b < a ? 'az' : '', b > a ? '+' + (b - a) : b < a ? String(b - a) : 'aynı')); k.append(u);
      for (const [p, kad, ad, cls] of [[gir, yeni, 'girer', 'gir'], [cik, o.kad, 'çıkar', 'cik']]) {
        const bol = el('div', 'bol ' + cls), L = baglar_(kad).filter(q => q.a === p || q.b === p); bol.append(el('h4', '', kitle(P(p)[0]) + ' ' + ad + ' · ⚡' + L.reduce((t, q) => t + q.v, 0)));
        L.forEach(q => { const s = el('p'); s.style.setProperty('--c', RB[q.v]); s.append(el('span', '', kitle(P(q.a === p ? q.b : q.a)[0])), el('small', '', BAGAD[q.v]), el('b', '', (cls === 'gir' ? '+' : '−') + q.v)); bol.append(s); });
        if (!L.length) bol.append(el('p', 'yok', 'kimseyle bağı yok')); k.append(bol);
      }
    }
    const w = k.offsetWidth, h = k.offsetHeight; k.style.left = Math.max(8, x + 24 + w > innerWidth ? x - w - 24 : x + 24) + 'px'; k.style.top = Math.max(8, Math.min(innerHeight - h - 8, y - h / 2)) + 'px';
  };
  window.kimyaOnizleKapat = () => $('kmOn')?.remove();

  document.head.append(Object.assign(document.createElement('style'), { textContent: `
.ks-saha>.ksag{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}.ksag line{vector-effect:non-scaling-stroke;stroke-linecap:round;stroke-dasharray:9 6;filter:drop-shadow(0 0 3px #000a);animation:ksak 1s linear infinite}@keyframes ksak{to{stroke-dashoffset:-30}}
#eOyun#eOyun #gRak .rk .slot.ks-saha>span>mark.ksk{position:absolute;right:-9px;top:-5px;z-index:5;padding:0 5px;border-radius:99px;border:1.5px solid #fff;background:#0f8f57;color:#fff;font:800 11px/15px var(--m-fb)}#eOyun#eOyun #gRak .rk .slot.ks-saha>span>mark.ksk.sifir{background:#5a6472}
#eOyun#eOyun #gRak .rk .kulu{position:static;display:flex;flex-direction:row;justify-content:center;align-items:center;gap:8px;margin-top:5px;padding:3px 8px;border-radius:12px;background:#3a2410cc;border:2px solid #d9a35c}
#eOyun#eOyun #gRak .rk .kulu u{font:800 12px var(--m-fb);text-transform:uppercase;color:#ffe2ad;white-space:nowrap}
#eOyun#eOyun #gRak .rk .kulu s{display:grid;place-items:center;width:46px;height:22px;border-radius:8px;font:800 11px var(--m-fb);color:#ffffff80;border:1.5px dashed #ffffff55;background:none}#eOyun#eOyun #gRak .rk .kulu s.var{color:#2c2100;background:#ffd45a;border:0;font-size:14px}
#eOyun#eOyun #gRak .rk .kulu.benim s{width:44px;height:60px}#eOyun#eOyun #gRak .rk .kulu.benim s[data-y]{background:none;border:0;cursor:grab;transition:translate .12s}#eOyun#eOyun #gRak .rk .kulu.benim s[data-y]:hover{translate:0 -7px}
.kulu s>.fk{display:block;position:relative;width:100%;height:100%;margin:0;max-height:none;container-type:size;pointer-events:none}
#kmOn{position:fixed;z-index:10040;width:290px;padding:12px 14px;border-radius:12px 30px 12px 30px;background:linear-gradient(160deg,#1b2458,#0b1130);box-shadow:0 0 0 3px #ffce4f,0 18px 40px #000d;color:#fff;pointer-events:none}
#kmOn .bas{display:flex;align-items:center;gap:10px}#kmOn .bas small{font-weight:900;font-size:12px;color:#ffe58a}#kmOn .bas b{font:800 38px/1 var(--m-fb)}#kmOn .bas i{font-style:normal;color:#ffe58a}#kmOn .bas em{margin-left:auto;font:800 22px var(--m-fb);font-style:normal;padding:2px 12px;border-radius:99px;background:#ffffff22}
#kmOn .art{color:#5dffc0}#kmOn .az{color:#ff7a5c}#kmOn h4{margin:10px 0 4px;font:800 16px var(--m-fb)}#kmOn .gir h4{color:#8dffba}#kmOn .cik h4{color:#ff9b88}
#kmOn p{display:flex;align-items:center;gap:8px;margin:3px 0;padding:3px 8px;border-radius:8px;border-left:6px solid var(--c,#666);background:#ffffff14;font-weight:900;font-size:14px}#kmOn p span{flex:1}#kmOn p small{opacity:.75;font-size:11px}#kmOn p b{font:800 16px var(--m-fb)}
@media(prefers-reduced-motion:reduce){.ksag line{animation:none}}` }));
}

/* kasa: dolar dolu çanta, büyük yazılar, para artırmanın ödülü en göze batan yerde */
{
  const not_ = (x, y, a, d) => '<g class="bn" style="animation-delay:' + d + 's" transform="translate(' + x + ' ' + y + ') rotate(' + a + ')"><rect x="-15" y="-30" width="30" height="46" rx="4" fill="#7fe29a" stroke="#157a3c" stroke-width="3"/><circle cy="-12" r="9" fill="#d9ffe2"/><text y="-7" text-anchor="middle" font-size="15" font-weight="900" fill="#0f6b32">$</text></g>';
  const CANTA = '<svg viewBox="0 0 120 112" aria-hidden="true">' + not_(34, 48, -24, 0) + not_(60, 40, 0, .3) + not_(86, 48, 24, .6) +
    '<path d="M42 52V44c0-6 4-9 9-9h18c5 0 9 3 9 9v8" fill="none" stroke="#5a2f10" stroke-width="7"/><rect x="10" y="50" width="100" height="56" rx="13" fill="#a8622a" stroke="#4a2508" stroke-width="4"/><path d="M10 66h100" stroke="#4a2508" stroke-width="4"/><rect x="24" y="50" width="11" height="56" fill="#7d431a"/><rect x="85" y="50" width="11" height="56" fill="#7d431a"/><circle cx="60" cy="81" r="17" fill="#ffd43f" stroke="#7a4b00" stroke-width="4"/><text x="60" y="89" text-anchor="middle" font-size="24" font-weight="900" fill="#5a3600">$</text></svg>';
  setInterval(() => {
    const K = document.getElementById('gKasa'); if (!K || K.hidden || K.querySelector('.canta')) return;
    const c = el('span', 'canta'); c.innerHTML = CANTA; for (let i = 0; i < 5; i++) c.append(el('i', '', '$')); K.append(c);
  }, 300);
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
#eOyun#eOyun #gKasa{display:flex;flex-wrap:wrap;align-content:center;align-items:baseline;justify-content:space-between;column-gap:8px;row-gap:3px;max-width:none;overflow:visible;padding:8px 12px 8px 104px;border-radius:20px;color:#fff;background:linear-gradient(150deg,#14603c,#0a2f27 70%);box-shadow:0 0 0 3px #ffd43f,0 0 26px #ffd43f55,0 8px 0 #0006}
#eOyun#eOyun #gKasa.az{background:linear-gradient(150deg,#8a2a18,#3a0f0a 70%)}
#eOyun#eOyun #gKasa>small{font:800 19px var(--m-fb);text-transform:uppercase;opacity:1;color:#d9ffe2}
#eOyun#eOyun #gKasa>.para{font:800 42px/1 var(--m-fb);color:#ffe36a;text-shadow:0 4px 0 #0008,0 0 18px #ffd43f88}
#eOyun#eOyun #gKasa>#gKasaAlt{display:block!important;flex-basis:100%;margin:0;font:900 15px/1.2 Nunito,sans-serif;opacity:1;text-align:center;color:#fff;white-space:normal}
#eOyun#eOyun #gKasa>#kpara{flex-basis:100%;margin:2px 0 0;padding:5px 6px;border-radius:14px;color:#062a17;background:linear-gradient(105deg,#8dffba 35%,#eafff1 50%,#8dffba 65%) 200% 0/250% 100%;box-shadow:0 0 18px #3df28e99;animation:kpren 2.6s ease-in-out infinite,kpat 1.3s ease-in-out infinite alternate}
#kpara b{display:block;font:italic 800 19px/1.1 var(--m-fb);text-transform:uppercase}#kpara span{display:block;font-weight:900;font-size:13px}
.canta{position:absolute;left:4px;top:50%;translate:0 -55%;width:98px;pointer-events:none;animation:cnzip 2.2s ease-in-out infinite;filter:drop-shadow(0 8px 6px #000a)}.canta svg{display:block;width:100%}
.canta .bn rect,.canta .bn circle,.canta .bn text{animation:cnpara 1.6s ease-in-out infinite alternate;animation-delay:inherit}
.canta>i{position:absolute;left:50%;top:30%;font:800 20px var(--m-fb);font-style:normal;color:#8dffba;text-shadow:0 0 6px #000;opacity:0;animation:cnuc 2.5s ease-out infinite}
.canta>i:nth-of-type(2){animation-delay:.5s;margin-left:-28px}.canta>i:nth-of-type(3){animation-delay:1s;margin-left:22px}.canta>i:nth-of-type(4){animation-delay:1.5s;margin-left:-12px}.canta>i:nth-of-type(5){animation-delay:2s;margin-left:10px}
@keyframes cnzip{50%{rotate:-4deg;scale:1.05}}@keyframes cnpara{to{translate:0 -6px}}@keyframes cnuc{0%{opacity:0;translate:0 0}20%{opacity:1}100%{opacity:0;translate:0 -52px;rotate:25deg}}
@keyframes kpren{60%,100%{background-position:-100% 0}}@keyframes kpat{to{scale:1.035}}
@media(max-width:959px){#eOyun#eOyun #gKasa{padding-left:12px}.canta{display:none}}
@media(prefers-reduced-motion:reduce){.canta,.canta *,#eOyun#eOyun #gKasa>#kpara{animation:none!important}.canta>i{display:none}}` }));
}

/* kadro penceresi (rakip ya da kendi kadronu büyütünce) */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.kdr.kdr{gap:10px;padding:14px;border-radius:18px 44px 18px 44px;background:linear-gradient(160deg,#1b2458fa,#0a1030);box-shadow:0 0 0 3px #ffce4f,0 24px 60px #000d}
.kdr .kdsek button{font:800 16px var(--m-fb);padding:9px 18px;background:#ffffff1c;color:#fff;box-shadow:0 4px 0 #0005}.kdr .kdsek button.on{background:linear-gradient(125deg,#ffe58a,#f7b32b);color:#2b1700}.kdr .kdx{width:44px;height:44px;font-size:20px;background:#ff5a6a;color:#fff;box-shadow:0 4px 0 #8a1524}
.kdr .kdoz div{padding:7px 4px;background:#ffffff14;box-shadow:inset 0 -4px 0 #ffffff1c}.kdr .kdoz small{font-size:12px;text-transform:uppercase;color:#ffe58a}.kdr .kdoz b{font-size:30px;color:#fff}.kdr .kdoz div:nth-last-child(2) b{color:#5dffc0;text-shadow:0 0 14px #3df28e99}
.kdr .kdalan{container-type:size;background:radial-gradient(circle at 50% 0,#ffffff22,transparent 55%),repeating-linear-gradient(0deg,#2f9d5c 0 56px,#38ad67 56px 112px);box-shadow:inset 0 0 0 3px #ffffff66}
.kdr .kdalan::before{content:'';position:absolute;left:6%;right:6%;top:45%;border-top:3px solid #ffffff55}.kdr .kdalan::after{content:'';position:absolute;left:28%;right:28%;bottom:0;height:14%;border:3px solid #ffffff55;border-bottom:0}
.kdr .kdalan .bag{top:2%;height:92%}.kdr .kdalan .bag line{stroke-linecap:round}
.kdr .kdo{top:calc(2% + var(--y)*.92);translate:-50% -50%;transform:none;width:auto;height:min(18.5cqh,31cqw);aspect-ratio:.72;display:flex;justify-content:center;z-index:2;animation:kdin .45s cubic-bezier(.2,1.5,.4,1) backwards;animation-delay:calc(var(--i)*.06s)}
.kdr .kdo>.fk{display:block;position:relative;width:100%;height:100%;container-type:size;filter:drop-shadow(0 6px 6px #000a);transition:translate .15s}.kdr .kdo:hover>.fk{translate:0 -6px}
.kdr .kdo>small.kdf{position:absolute;bottom:-7px;padding:1px 9px;border-radius:99px;background:#0b1130;color:#ffe58a;font:800 12px var(--m-fb);border:1.5px solid #ffce4f;z-index:3;white-space:nowrap}
.kdr .kdo>mark{position:absolute;right:-14px;top:-7px;z-index:3;padding:0 8px;border-radius:99px;border:2px solid #fff;background:#0f8f57;color:#fff;font:800 14px/20px var(--m-fb)}.kdr .kdo>mark.sifir{background:#5a6472}
.kdr .kdo.bos{flex-direction:column;align-items:center;gap:4px;isolation:isolate}.kdr .kdo.bos::before{content:'';position:absolute;inset:0;z-index:-1;clip-path:polygon(0 9%,14% 0,38% 0,50% 4%,62% 0,86% 0,100% 9%,100% 85%,50% 100%,0 85%);background:linear-gradient(170deg,#14523cee,#0a2b22ee)}
.kdr .kdo.bos i{font:800 24px/1 var(--m-fb);width:38px;height:38px;border:2px dashed #ffffff80;color:#fff;animation:yvsuz 2.4s ease-in-out infinite}.kdr .kdo.bos b{font:800 14px var(--m-fb);text-transform:uppercase;color:#e8fff2}
.kdr .kdb{position:absolute;left:var(--x);top:calc(2% + var(--y)*.92);translate:-50% -50%;z-index:1;padding:0 8px;border-radius:99px;font:800 14px/20px var(--m-fb);font-style:normal;color:#06281a;background:#7ff0c8;box-shadow:0 2px 6px #0008;animation:yvuy .9s ease-in-out infinite alternate}.kdr .kdb.v2{background:#ffb35c}.kdr .kdb.v1{background:#ffd43f}
.kdr .kdyd{display:flex;justify-content:center;align-items:center;gap:12px;padding:6px 10px;border-radius:16px;background:#3a2410cc;border:2px solid #d9a35c}.kdr .kdyd u{text-decoration:none;font:800 15px var(--m-fb);text-transform:uppercase;color:#ffe2ad}.kdr .kdyd i{opacity:.7}.kdr .kdyd span{width:58px;height:80px}.kdr .kdyd span>.fk{display:block;position:relative;width:100%;height:100%;container-type:size}
@keyframes kdin{from{opacity:0;scale:.3}}
@media(max-height:760px){.kdr .kdyd span{width:44px;height:60px}.kdr .kdoz b{font-size:22px}}
@media(prefers-reduced-motion:reduce){.kdr .kdo,.kdr .kdb,.kdr .kdo i{animation:none!important}}` }));

/* eski ".slot span" kuralları kartın iç parçalarını ezip boş gösteriyordu: kart parçaları geri kurulur */
document.head.append(Object.assign(document.createElement('style'), { textContent: (() => {
  const K = '#eOyun#eOyun #gRak .rk .slot.ks-saha .fk ';
  return K + 'span{height:auto;min-height:0;min-width:0;padding:0;margin:0;border:0;border-radius:0;gap:0;background:none;color:inherit;font-size:inherit}' +
    K + 'span.fk-ic{position:absolute;inset:0;display:block;height:100%;background:linear-gradient(150deg,var(--a),var(--b) 55%,var(--c));color:var(--y)}' +
    K + 'span.fk-yuz{position:absolute;display:block;right:0;top:5%;width:76%;height:62%}' +
    K + 'span.fk-r{position:absolute;display:flex;flex-direction:column;align-items:center;left:9%;top:11%}' +
    K + 'span.fk-ad{position:absolute;display:flex;justify-content:center;left:3%;right:3%;top:66%;height:18%;font:800 min(16cqw,11cqh) var(--m-fb);background:linear-gradient(90deg,transparent,#ffffffd0 14% 86%,transparent);color:var(--y)}' +
    K + 'span.fk-tz{display:none}';
})() }));
/* kasa kutusu sıkışık olsun: üstteki yazıların üstüne binmesin */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
#eOyun#eOyun #gKasa{padding:5px 10px 6px 86px;row-gap:1px}#eOyun#eOyun #gKasa>small{font-size:15px}#eOyun#eOyun #gKasa>.para{font-size:30px}#eOyun#eOyun #gKasa>#gKasaAlt{font-size:12.5px}
#eOyun#eOyun #gKasa>#kpara{margin:1px 0 0;padding:3px 5px;border-radius:10px}#kpara b{font-size:15px}#kpara span{font-size:11px;line-height:1.15}.canta{width:80px}
@media(max-width:959px){#eOyun#eOyun #gKasa{padding-left:12px}}` }));

/* menajer telefonu: büyük yazı, tutarsa ve tutmazsa ayrı kutularda */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
#kdok #tel#tel.gizli{width:min(420px,94vw);box-sizing:border-box;border-radius:30px;padding:14px 16px}
#tel#tel .tlg{gap:7px;text-align:center}#tel#tel .tlu{opacity:1;font-size:14px;font-weight:900;color:#9fffd0}#tel#tel .tlg>.tlad{font:800 27px/1.1 var(--m-fb);color:#fff}#tel#tel .tlg>strong{font:800 52px/1 var(--m-fb);color:#ffe36a;text-shadow:0 5px 0 #6b3a00,0 0 24px #ffd43f88;animation:yvuy .8s ease-in-out infinite alternate}
.tlk{width:100%;box-sizing:border-box;padding:8px 12px;border-radius:16px;text-align:left;animation:kdin .4s cubic-bezier(.2,1.5,.4,1) backwards}.tlk b{display:block;font:800 15px var(--m-fb);text-transform:uppercase}.tlk span{display:block;font-weight:900;font-size:17px;line-height:1.25;color:#fff}
.tlk.iyi{background:#0f6b45;box-shadow:inset 6px 0 0 #3df28e}.tlk.iyi b{color:#9fffd0}.tlk.fena{background:#7a2028;box-shadow:inset 6px 0 0 #ff6a5a;animation-delay:.1s}.tlk.fena b{color:#ffc2bb}
#tel#tel .tlv{font-size:16px}#tel#tel .tlc{display:flex;height:28px}#tel#tel .tlc u{display:grid;place-items:center;text-decoration:none;background:#1fbf6b;font:800 15px var(--m-fb);white-space:nowrap;color:#fff}#tel#tel .tlc s{flex:1;display:grid;place-items:center;text-decoration:none;font:800 13px var(--m-fb);color:#fff}
#tel#tel .tld{font:800 21px var(--m-fb);padding:14px 6px}
/* yandaki sahada dolu kartlar daha büyük */
#eOyun#eOyun #gRak .rk .slot.ks-saha>span.d:not(.say){height:31cqh;width:calc(31cqh * .72)!important;margin-top:-2cqh}
#eOyun#eOyun #gKasa>small{display:none}` }));

/* geniş ekran: kendi kadron sol sütunun tamamında, büyük kartlarla; rakipler sağda okunur sıralar */
document.head.append(Object.assign(document.createElement('style'), { textContent: `@media(min-width:960px){
#eOyun#eOyun #gRak .rk.sol.ben:not(.masa){max-height:none!important;align-self:stretch}
#eOyun#eOyun #gRak .rk.sol.ben .slot.ks-saha>span:not(.say){height:min(20cqh,36cqw)!important;width:calc(min(20cqh,36cqw) * .72)!important;margin-top:0}
#eOyun#eOyun #gRak .rk.sol.ben .slot.ks-saha>span.yok>i{font-size:14px}#eOyun#eOyun #gRak .rk.sol.ben .slot.ks-saha>span.yok>u{font-size:30px}
#eOyun#eOyun #gRak .rk.sol.ben .slot.ks-saha>span>mark.ksk{font-size:14px;line-height:20px;padding:0 8px;right:-12px}
#eOyun#eOyun #gRak .rk.sol.ben .slot.ks-saha .fk span.fk-r b{font-size:25cqw}#eOyun#eOyun #gRak .rk.sol.ben .slot.ks-saha .fk span.fk-ad{font-size:min(17cqw,12cqh)}
#eOyun#eOyun #gRak .rk.sol.ben .kulu{padding:6px 10px}#eOyun#eOyun #gRak .rk.sol.ben .kulu.benim s{width:56px;height:78px}#eOyun#eOyun #gRak .rk.sol.ben .kulu u{font-size:14px}
}` }));
document.head.append(Object.assign(document.createElement('style'), { textContent: `@media(min-width:960px){
#eOyun#eOyun#eOyun #gKasa>.para{position:static!important;margin:0 0 0 auto!important;justify-self:end}
}` }));

/* rakipler de kendi kadron gibi dikey sahada: yan yana sütunlar, kimde hangi mevki dolu / boş belli */
document.head.append(Object.assign(document.createElement('style'), { textContent: (() => {
  const G = '#eOyun#eOyun#eOyun#eOyun #gRak', R = G + ' .rk.sag', H = R + ' .slot.ks-saha', K = H + '>span:not(.say)';
  return `@media(min-width:1100px){
body #eOyun#eOyun#eOyun#eOyun .duz,${G}{grid-template-columns:minmax(0,.78fr) minmax(0,1.22fr) minmax(0,1.22fr)!important}
}
@media(min-width:960px){
${R}{grid-column:3!important;grid-row:1 / span 7!important;justify-self:start;align-self:stretch;width:calc((100% - 12px) / 3)!important;height:auto!important;max-height:none!important;min-height:0!important;padding:6px 4px!important;display:flex!important;flex-direction:column;align-items:stretch;gap:2px}
${R}:nth-child(2 of .sag){justify-self:center}${R}:nth-child(3 of .sag){justify-self:end}
${G}:has(>.sag:nth-child(2 of .sag)):not(:has(>.sag:nth-child(3 of .sag))) .rk.sag{width:calc((100% - 6px) / 2)!important}${G}:has(>.sag:nth-child(2 of .sag)):not(:has(>.sag:nth-child(3 of .sag))) .rk.sag:nth-child(2 of .sag){justify-self:end}
${G}:not(:has(>.sag:nth-child(2 of .sag))) .rk.sag{width:100%!important}
${R}>.ks-hy,${R}>i{display:none}
${R}>b{display:flex!important;flex-direction:column;align-items:center;height:auto!important;gap:0;margin:0;overflow:hidden;font-size:12px!important;line-height:1.25;white-space:nowrap}${R}>b>*{margin:0!important;max-width:100%;overflow:hidden;text-overflow:ellipsis;font-size:12px!important}${R}>b>*:last-child{font-size:18px!important}
${R}>p{flex-wrap:wrap;justify-content:center;gap:0 4px;margin:0;font-size:11px!important;line-height:1.15;white-space:nowrap}${R}>p *{font-size:inherit!important;margin:0!important}
${R} .kulu{display:none}
${H}{flex:1 1 0;min-height:0;width:100%!important;height:auto!important;margin:0;container-type:size;overflow:visible}
${H} .ksag,${H} mark.ksk{display:none}
${K}{height:min(23cqh,66cqw)!important;width:min(19cqh,41cqw)!important;min-width:0!important;margin:0!important;padding:0!important}
${H}>span.yok>u{display:none}${H}>span.yok>i{font-size:10.5px!important;white-space:nowrap}
${H} .fk span.fk-r{left:6%;right:auto;top:9%}${H} .fk span.fk-r b{font:800 30cqw/1 var(--m-fb)!important}${H} .fk span.fk-r small{display:none!important}
${H} .fk span.fk-yuz{width:68%;height:54%;top:8%}
${H} .fk span.fk-ad{left:0;right:0;top:64%;height:22%;justify-content:center;overflow:hidden;white-space:nowrap;font:800 max(11px,18cqw)/1.4 var(--m-fb)!important;background:#ffffffee}
}`; })() }));

/* kart bildirimi: büyük, iki kart ayrı satırda */
document.head.append(Object.assign(document.createElement('style'), { textContent: `@media(min-width:960px){
#eOyun#eOyun#eOyun #gKartim button.kmini{height:auto!important;max-height:none!important;padding:8px 16px 8px 10px;column-gap:12px;row-gap:2px;background:linear-gradient(135deg,#fff7df,#ffe39a)!important;color:#2b1a00!important;border:3px solid #ffb400;border-radius:18px;text-align:left;max-width:100%}
#eOyun#eOyun#eOyun #gKartim .kmini>i{font-size:40px;grid-row:1/span 3}
#eOyun#eOyun#eOyun #gKartim .kmini>b{font:800 20px/1.15 var(--m-fb)!important;color:#7a3b00}
#eOyun#eOyun#eOyun #gKartim .kmini>small{display:block;font-size:14px!important;font-weight:900;line-height:1.2;white-space:normal!important;overflow:visible!important;color:#2b1a00!important;opacity:1}
#eOyun#eOyun#eOyun #gKartim .kmini>em{grid-column:2/-1;display:block;font-style:normal;font-size:12.5px;font-weight:900;line-height:1.2;padding:3px 9px;border-radius:8px;background:#1b2458;color:#fff}
#eOyun#eOyun#eOyun #gRak .rk.sol.ben>b{font-size:18px;white-space:nowrap}#eOyun#eOyun#eOyun #gRak .rk.sol.ben>b>*:last-child{font-size:24px}
#eOyun#eOyun#eOyun #gKadro{gap:4px!important;min-width:0}#eOyun#eOyun#eOyun #gKadro .yv{min-width:0!important;flex:1 1 0!important;width:auto!important;overflow:hidden}#eOyun#eOyun#eOyun #gKadro .yv .fk-ad{white-space:nowrap}
}
#kpara#kpara span{display:block;font-size:14.5px;line-height:1.25}#kpara#kpara span+span{margin-top:3px;font-size:16px;font-weight:900;color:#063d22}` }));
/* rakip ve alt şerit kartlarında isim kesilmesin: yazı sığana kadar küçülür */
setInterval(() => { document.querySelectorAll('#gRak .rk.sag .fk-ad, #gKadro .yv .fk-ad').forEach(e => { const iz = e.textContent + e.clientWidth; if (!e.clientWidth || e.dataset.sig === iz) return; e.dataset.sig = iz; let f = 13; e.style.setProperty('font-size', f + 'px', 'important'); while (f > 7.5 && e.scrollWidth > e.clientWidth) e.style.setProperty('font-size', (f -= .5) + 'px', 'important'); }); }, 600);

/* "Şimdi kullanabilirsin" kartı: altta, büyük ve dikkat çekici */
document.head.append(Object.assign(document.createElement('style'), { textContent: `@media(min-width:960px){
body #kuyar#kuyar{top:auto;bottom:10px;left:50%;width:min(720px,54vw);box-sizing:border-box;gap:18px;padding:14px 20px;white-space:normal;border:5px solid #ffd45a;border-radius:28px;background:linear-gradient(115deg,#7b2ff7,#d6247a 55%,#ff8a2a);box-shadow:0 0 0 4px #3a0b5c,0 0 46px #ffb82ecc,0 18px 40px #000c;animation:kugir .55s cubic-bezier(.2,1.5,.4,1) both,kyparla 1.3s ease-in-out .6s infinite}
body #kuyar#kuyar.son{background:linear-gradient(115deg,#ff2a3d,#8a0a2c)}
body #kuyar#kuyar i{flex:none;display:grid;place-items:center;width:86px;height:116px;font-size:54px;border-radius:14px;border:4px solid #fff;background:linear-gradient(160deg,#fff3b0,#ffb300);box-shadow:0 8px 0 #7a4a00,0 12px 18px #0009;animation:kykart 1.8s ease-in-out infinite}
body #kuyar#kuyar>span,body #kuyar#kuyar>div{flex:1;min-width:0}
body #kuyar#kuyar b{font:800 30px/1.1 var(--m-fb);color:#fff;text-shadow:0 3px 0 #0007}body #kuyar#kuyar small{font-size:19px;line-height:1.2;font-weight:900}body #kuyar#kuyar u{font-size:15px;color:#fff3a0}
body #kuyar#kuyar em{flex:none;font:800 26px var(--m-fb);padding:18px 24px;border-radius:20px;background:linear-gradient(#fff6b8,#ffc414);box-shadow:0 7px 0 #8a5200,0 0 26px #fff8;white-space:nowrap;animation:kyzip .7s ease-in-out infinite alternate}
body #kuyar#kuyar:hover em{filter:brightness(1.1);scale:1.06}body #kuyar#kuyar s{flex:none;font-size:15px}
}
@keyframes kyparla{50%{scale:1.025}}@keyframes kykart{0%,100%{rotate:-8deg;translate:0 0}50%{rotate:8deg;translate:0 -6px}}@keyframes kyzip{to{translate:0 -6px}}
@media(prefers-reduced-motion:reduce){body #kuyar#kuyar,body #kuyar#kuyar i,body #kuyar#kuyar em{animation:none}}` }));
document.head.append(Object.assign(document.createElement('style'), { textContent: `@media(min-width:960px){
body #kuyar#kuyar{width:min(760px,60vw)}
body #kuyar#kuyar>i+span{flex:1 1 0;display:block}
body #kuyar#kuyar>i+span~*{flex:0 0 auto;display:flex;flex-direction:column;gap:8px;align-items:stretch;text-align:center}
body #kuyar#kuyar b{font-size:25px}body #kuyar#kuyar small{font-size:17px}
body #kuyar#kuyar em{font-size:23px;padding:16px 18px}
}` }));
/* teklif düğmelerini kapatmasın: orta sütunun altındaki şeridin üstünde, alçak ve geniş */
document.head.append(Object.assign(document.createElement('style'), { textContent: `@media(min-width:960px){
body #kuyar#kuyar{max-width:none;width:min(600px,44vw);height:118px;bottom:6px;gap:12px;padding:6px 12px;border-width:4px;border-radius:22px;overflow:hidden}
body #kuyar#kuyar>i{width:64px;height:88px;font-size:40px}
body #kuyar#kuyar b{font-size:19px;line-height:1.1}body #kuyar#kuyar small{font-size:14px;line-height:1.15}body #kuyar#kuyar u{font-size:12px;line-height:1.1}
body #kuyar#kuyar em{font-size:20px;padding:14px 14px}body #kuyar#kuyar s{font-size:13px;padding:8px 8px}
}` }));
/* maskot açıkken rakip paneli: hayvan köşede küçük durur, sahayı itmesin */
document.head.append(Object.assign(document.createElement('style'), { textContent: '@media(min-width:960px){#eOyun#eOyun#eOyun#eOyun #gRak.mask .rk.sag:not(.masa) .ks-hy{position:absolute!important;left:2px!important;right:auto!important;top:0!important;width:52px!important;height:52px!important;z-index:6;pointer-events:none}#eOyun#eOyun#eOyun#eOyun #gRak.mask .rk.sag:not(.masa) .ks-hy .bv-maskot{width:56px!important;height:56px!important;bottom:0!important}#eOyun#eOyun#eOyun#eOyun #gRak.mask .rk.sag:not(.masa) .slot{flex:1 1 0!important;min-height:0;height:auto!important}#eOyun#eOyun#eOyun#eOyun #gRak.mask .rk.sag:not(.masa) .ks-tabela{font-size:16px}}' }));

/* açık artırma: yedekler büyük, rakibin yedeği de görünür; rakip puanı ve kimyası iki ayrı büyük kutu; üstteki kart bildirimi yazıyı kapatmaz */
document.head.append(Object.assign(document.createElement('style'), { textContent: (() => {
  const G = '#eOyun#eOyun#eOyun#eOyun#eOyun #gRak', R = G + ' .rk.sag:not(.masa)', B = G + ' .rk.sol.ben';
  return `@media(min-width:960px){
${R}>p{display:flex!important;flex-wrap:nowrap!important;gap:4px!important;margin:2px 0 4px!important;font-size:0!important;line-height:1}
${R}>p>b,${R}>p>small{flex:1 1 0;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0;padding:4px 2px!important;border-radius:10px;font:800 24px/1 var(--m-fb)!important;opacity:1!important}
${R}>p>b{background:#ffd43f;color:#2b1a00!important}${R}>p>b::after{content:'PUAN';font:900 10px/1.2 Nunito,sans-serif}
${R}>p>small{background:#0f8f57;color:#fff!important;font-size:18px!important;text-transform:uppercase}
${R}>b{font-size:14px!important}${R}>b>*{font-size:14px!important}${R}>b>*:last-child{font-size:21px!important;color:#ffe36a}
${R}>.kulu{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;margin:3px 0 0;padding:3px;flex:none}
${R}>.kulu u{display:block;grid-column:1/-1;text-align:center;font-size:0!important;line-height:1}${R}>.kulu u::after{content:'YEDEKLER';font:800 11px/1.2 var(--m-fb)}
${R}>.kulu s{width:auto!important;height:52px!important;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:11px!important;line-height:1;overflow:hidden}
${R}>.kulu s b{font:800 24px/1 var(--m-fb)}${R}>.kulu s small{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:900 11.5px/1.2 Nunito,sans-serif}
${R}>.kulu s:not(.var){font-size:12.5px!important;color:#ffe2ad!important;border:2px dashed #d9a35c!important;background:#0004!important}${R}>.kulu s.var{box-shadow:0 3px 0 #0006,0 0 10px #ffd45a88}
${B} .kulu{flex-wrap:wrap!important;gap:6px 14px!important;padding:6px 12px!important}
${B} .kulu.benim s{width:min(84px,6.4vw)!important;height:min(114px,8.8vw,14.5vh)!important;font-size:18px!important}
${B} .kulu u{width:100%;text-align:center;font-size:16px!important}
${R} .slot.ks-saha>span.yok>i{font-size:clamp(9px,.62vw,12px)!important;text-overflow:clip!important;overflow:visible!important;letter-spacing:-.3px}
}`; })() }));
setInterval(() => { const k = document.getElementById('gKartim'), o = document.getElementById('gKur') || document.getElementById('gKont'); if (!o) return; const eski = parseFloat(o.style.marginTop) || 0, r = k && k.getBoundingClientRect(), ust = o.getBoundingClientRect().top - eski, yeni = r && r.height && getComputedStyle(k).position === 'absolute' ? Math.max(0, Math.ceil(r.bottom + 6 - ust)) : 0; if (Math.abs(yeni - eski) > 1) o.style.marginTop = yeni ? yeni + 'px' : ''; }, 400);

/* "1 kaleci daha gelecek": büyük, şık rozet */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
#eOyun#eOyun#eOyun#eOyun #gKont.msay{display:flex;flex-direction:column;align-items:center;gap:3px;width:max-content;max-width:100%;margin-left:auto;margin-right:auto;padding:9px 22px 10px;border-radius:20px;background:linear-gradient(160deg,#2a1c5ee8,#10143ae8);box-shadow:0 0 0 2px #ffd45a,0 6px 0 #0006,0 0 24px #ffd45a44;text-align:center}
#eOyun#eOyun#eOyun#eOyun #gKont.msay b{font:800 clamp(18px,1.55vw,30px)/1.1 var(--m-fb);color:#ffe36a;text-shadow:0 3px 0 #0009;white-space:nowrap}
#eOyun#eOyun#eOyun#eOyun #gKont.msay span{font:900 clamp(13px,1.05vw,16px)/1.25 Nunito,sans-serif;color:#fff;opacity:1}` }));
