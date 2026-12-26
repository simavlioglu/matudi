/* Açık artırma sahnesi: kalan para sayacı, teklif ve satış efektleri, Hemen Al.
   kadro.html içindeki al() her güncellemede gosteriCiz(s) çağırır. */
(() => {
  const sakin = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gorunen = null, hedef = null, kare = 0, oncekiLider = null, oncekiNo = -1, satisNo = '';

  const orta = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  /* a noktasından b noktasına uçan paralar; b yoksa olduğu yerden saçılır */
  function paraUc(a, b, adet) {
    if (sakin() || !document.body.animate) return;
    for (let i = 0; i < adet; i++) {
      const p = el('i', 'ucpara', '€'); document.body.append(p);
      const aci = Math.random() * Math.PI * 2, r = 50 + Math.random() * 110;
      const ara = [a[0] + Math.cos(aci) * r, a[1] + Math.sin(aci) * r * .7];
      const son = b || [ara[0], ara[1] + 140];
      const yer = (q, s, d) => 'translate(' + q[0] + 'px,' + q[1] + 'px) scale(' + s + ') rotate(' + d + 'deg)';
      p.animate([{ transform: yer(a, .4, 0), opacity: 0 }, { transform: yer(ara, 1.1, 140), opacity: 1, offset: .4 }, { transform: yer(son, .55, 320), opacity: 0 }],
        { duration: 800 + Math.random() * 350, delay: i * 35, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'backwards' }).onfinish = () => p.remove();
    }
  }
  function fark(n) { const k = $('gKasa'), d = el('b', 'kfark' + (n > 0 ? ' arti' : ''), (n > 0 ? '+' : '−') + M(Math.abs(n))); k.append(d); setTimeout(() => d.remove(), 1700); }

  /* kalan para sayarak iner ya da çıkar */
  function say(v) {
    const P_ = $('gPara');
    if (gorunen == null || sakin()) { gorunen = hedef = v; P_.textContent = M(v); return; }
    if (v === hedef) return;
    const bas = gorunen, t0 = performance.now(), sure_ = 1100; let son = 0; hedef = v; cancelAnimationFrame(kare);
    fark(v - bas);
    if (v < bas) paraUc(orta(P_), orta($('gKart')), Math.min(14, 4 + Math.round((bas - v) / 15))); else paraUc(orta($('gKart')), orta(P_), 8);
    const adim = t => { const w = Math.min(1, (t - t0) / sure_); gorunen = Math.round(bas + (v - bas) * (1 - Math.pow(1 - w, 3))); P_.textContent = M(gorunen); if (w < 1) { if (t - son > 90) { son = t; S_.tik(); } kare = requestAnimationFrame(adim); } };
    kare = requestAnimationFrame(adim);
    setTimeout(() => { if (hedef === v) { cancelAnimationFrame(kare); gorunen = v; P_.textContent = M(v); } }, sure_ + 150);
  }

  /* rakip kürsüleri: her takımın yedi yeri, parası ve puanı hep açıkta */
  const HY = { ayi: '🐻', boga: '🐮', kopek: '🐶', kedi: '🐱', tilki: '🦊', baykus: '🦉', dinozor: '🦖', maymun: '🐵' };
  const ETK = ['KL', 'DF', 'DF', 'LB', '10', 'FV', 'FV'];
  const teklifAni = {}; let satisAn = { k: '', t: 0 };
  window.kursuCiz = (R, s, SR, oyn) => {
    const L = s.lot, simdi = Date.now(), bi = SR.findIndex(x => x[0].id === benId);
    const rakip = s.oy.filter(o => o.id !== benId), duello = bi >= 0 && rakip.length === 1, yarim = Math.ceil(rakip.length / 2);
    /* geniş ekranda kendi kadron da sahalı panel: sol üstte, altın çerçeveli */
    const tam = bi >= 0 && !duello && innerWidth >= 960, hepsi = tam ? [benId, ...rakip.map(o => o.id)] : null;
    const sol = duello ? [benId] : tam ? [benId] : rakip.slice(0, yarim).map(o => o.id), sag = duello ? rakip.map(o => o.id) : tam ? hepsi.slice(sol.length) : rakip.slice(yarim).map(o => o.id);
    const satildi_ = s.faz === 'satildi' && L && L.sonuc, sk = satildi_ ? s.no + ':' + L.sonuc.kim : '';
    if (sk !== satisAn.k) satisAn = { k: sk, t: simdi };
    const sira = Math.max(sol.length, sag.length); R.dataset.k = sira;
    SR.forEach(([o, pu], si) => {
      const ben_ = o.id === benId, pas = !!(s.faz === 'lot' && L && (L.pas.includes(o.id) || !L.kim.includes(o.id)));
      const d = el('div', 'rk' + (oyn && pu === SR[0][1] ? ' bir' : '') + (L && L.lider === o.id ? ' lider' : '') + (pas ? ' pas' : '') + (ben_ ? ' ben' : ''));
      d.dataset.id = o.id; d.title = 'Kadrosunu büyüt';
      for (const [L_, sinif, sutun] of [[sol, 'sol', 1], [sag, 'sag', 3]]) { const i = L_.indexOf(o.id); if (i < 0) continue; const b = Math.floor((tam && sinif === 'sag' ? 9 : 12) / L_.length); d.classList.add(sinif); d.style.gridColumn = sutun; d.style.gridRow = (i * b + 1) + ' / span ' + b; }
      if (ben_ && !duello && !tam) { d.classList.add('masa'); d.style.gridColumn = 1; d.style.gridRow = '13'; }
      /* hayvan, tabela, durum etiketi */
      const hy = el('div', 'ks-hy'); hy.append(el('i', 'ks-emoji', HY[o.hy] || '🙂'));
      let tabela = '', anahtar = '';
      if (satildi_) { if (L.sonuc.kim === o.id) tabela = 'Aldı!'; else { const t = (L.teklifler || []).find(x => x[0] === o.id); if (t) tabela = t[1] ? String(t[1]) : 'pas'; } anahtar = tabela ? sk : ''; }
      else if (s.faz === 'lot' && L && kapali(s)) { if (L.ver && L.ver.includes(o.id)) { tabela = 'Verdi'; anahtar = s.no + ':v'; } }
      else if (s.faz === 'lot' && L && L.lider === o.id) { tabela = String(L.fiyat); anahtar = s.no + ':' + L.fiyat; }
      if (anahtar) { if (!teklifAni[o.id] || teklifAni[o.id].k !== anahtar) teklifAni[o.id] = { k: anahtar, t: simdi }; const gecen = simdi - teklifAni[o.id].t; if (gecen < 900) { d.classList.add('zipla'); d.style.setProperty('--g', -gecen + 'ms'); } }
      if (tabela) hy.append(el('em', 'ks-tabela', tabela));
      if (pas && !tabela) hy.append(el('mark', 'ks-et', L.pas.includes(o.id) ? 'Pas' : eksik(o, L.m) > 0 ? 'Bütçe yok' : 'Yeri dolu'));
      /* ad, para, puan */
      const t = el('b'); t.append(el('span', '', ben_ ? (innerWidth >= 960 ? '⭐ SENİN KADRON' : o.ad + ' (sen)') : o.ad), el('span', 'rkp', parasiz(s.mod) ? '' : M(o.para)));
      if (innerWidth < 960 && L && L.ver && L.ver.includes(o.id) && s.faz === 'lot' && !L.esit) t.lastChild.textContent = 'verdi';
      const cubuk = el('i', 'rkbar'); cubuk.append(el('i')); cubuk.firstChild.style.width = Math.min(100, 100 * o.para / (s.kasa || 500)) + '%';
      const q = el('p'), pb = el('b', '', pu), es = sonPuan[o.id] || 0; q.append(si + 1 + '.', pb, 'puan', el('small', '', 'kimya ' + (o.kad.length ? kimya(o.kad) : 0)));
      if (pu !== es) { sonPuan[o.id] = pu; artis[o.id] = [pu - es, simdi]; }
      if (artis[o.id] && simdi - artis[o.id][1] < 2300 && artis[o.id][0] > 0) { pb.className = 'art'; q.append(el('em', '', '+' + artis[o.id][0])); }
      /* kadro: yedi yer, mevki sırasıyla */
      const n = el('div', 'slot ks-saha'), yv = dizilis(o.kad).Y; let aranan = s.faz === 'lot' && L && !L.zarf ? L.m : null;
      const rL = yv.filter(Boolean).map(k => P(k.p)[6] + (k.art || 0)), enZayif = rL.length > 1 ? Math.min(...rL) : 0;
      YUVA.forEach((mv, i) => {
        const k = yv[i], c = el('span', k ? 'd' : 'yok'), ad = el('i', '', k ? kitle(P(k.p)[0]) : ETK_AD[mv] || mv), [x, y] = KS_YER[i];
        c.style.left = x + '%'; c.style.top = y + '%';
        if (k) {
          const p = P(k.p), r = p[6] + (k.art || 0); c.dataset.p = k.p; c.append(sahaKart(p, { r, m: mv })); c.title = p[0] + ' · ' + r + (window.tarzlar ? ' · ' + tarzlar(p).slice(0, 2).map(t => t.ad).join(', ') : ''); if (r >= 91) c.classList.add('efsane'); else if (r >= 86) c.classList.add('yildiz'); else if (r < 75 || r === enZayif && r < 80) { c.classList.add('zayif'); c.title += ' · zayıf halka'; }
          if (satildi_ && !ben_ && L.sonuc.kim === o.id && k.p === L.p) { const bekle = (ikonik(P(L.p)) ? 4100 : 2800) + (kapali(s) ? 600 : 0) - (simdi - satisAn.t); c.classList.add('gelen'); c.style.animationDelay = bekle + 'ms'; }
        } else { c.append(el('u', '', '+'), ad); if (mv === aranan) { c.classList.add('ara'); aranan = null; } }
        n.append(c);
      });
      n.append(el('span', 'say', o.kad.length < 7 ? o.kad.length + '/7 topçu' : 'Kadro tamam'));
      const alt = el('small', 'bos'); if (!ben_ && bi >= 0 && oyn) { const f = SR[bi][1] - pu; alt.append(el('em', f >= 0 ? 'iyi' : 'kotu', f > 0 ? f + ' puan gerinde' : f < 0 ? -f + ' puan önünde' : 'Berabersiniz')); }
      d.append(hy, t, cubuk, q, n, alt); R.append(d);
    });
  };

  /* rakip kadrosu küçük sahada: yedi yer (KL, DF, DF, LB, 10, FV, FV) */
  const KS_YER = [[50, 72], [17, 59], [83, 59], [35, 41], [66, 31], [28, 5], [72, 5]], ETK_AD = { KL: 'Kaleci', DF: 'Defans', DO: 'Libero', OO: '10', FV: 'Forvet' };
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
#eOyun #gRak .rk .slot.ks-saha{display:block;position:relative;min-height:0;border-radius:12px;container-type:size;background:repeating-linear-gradient(#2f9d5c 0 25%,#38ad67 25% 50%);box-shadow:inset 0 0 0 2px #ffffff66}
#eOyun #gRak .rk .slot.ks-saha::before{content:'';position:absolute;left:4%;right:4%;top:50%;border-top:2px solid #ffffff66}#eOyun #gRak .rk .slot.ks-saha::after{content:'';position:absolute;left:28%;right:28%;bottom:0;height:20%;border:2px solid #ffffff66;border-bottom:0}
#eOyun #gRak .rk .slot.ks-saha>span:not(.say){position:absolute;transform:translate(-50%,0);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:0;width:30%;height:27cqh;padding:0;border:0;background:none;overflow:visible;z-index:1}
.ks-saha .ks-fr{display:block;flex:none;width:18cqh;height:18cqh;filter:drop-shadow(0 4px 3px #0007)}.ks-saha .ks-fr svg{width:100%;height:100%;display:block}
#eOyun #gRak .rk .slot.ks-saha>span>em{position:absolute;bottom:9cqh;font:800 clamp(11px,9cqh,22px) var(--m-fb);color:#fff;text-shadow:0 0 3px #000,0 1px 3px #000,0 0 6px #000}
#eOyun #gRak .rk .slot.ks-saha>span>i{flex:none;max-width:100%;font:800 clamp(9px,6.4cqh,14px)/1.15 var(--m-fb);font-style:normal;padding:1px 6px 2px;border-radius:99px;background:#0d2a2eee;color:#fdf6e3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#eOyun #gRak .rk .slot.ks-saha>span.yok{justify-content:center}#eOyun #gRak .rk .slot.ks-saha>span.yok>i{background:#0d2a2e66;color:#dff5e6;border:1.5px dashed #ffffff80}
#eOyun #gRak .rk .slot.ks-saha>span.ara>i{background:#ffd45a;color:#332600;border-style:solid;animation:ksara .7s ease-in-out infinite alternate}@keyframes ksara{to{transform:scale(1.18)}}
.ks-saha .ks-fr svg{width:100%!important;height:100%!important;max-height:none}
#eOyun #gRak .rk .slot.ks-saha>span:not(.say){flex-wrap:nowrap!important;row-gap:0!important}
#eOyun #gRak .rk .slot.ks-saha .ks-fr{width:clamp(40px,27cqh,72px);height:clamp(40px,27cqh,72px);margin-bottom:-4px}
#eOyun #gRak .rk .slot.ks-saha>span>em{bottom:calc(clamp(9px,6.4cqh,14px) + 6px)}
.ks-saha .yildiz .ks-fr,.ks-saha .efsane .ks-fr{filter:drop-shadow(0 0 4px #ffe27a) drop-shadow(0 0 9px #ffb82e);animation:ksisik 1.4s ease-in-out infinite alternate}@keyframes ksisik{to{filter:drop-shadow(0 0 6px #fff3b0) drop-shadow(0 0 16px #ffc93a);transform:translateY(-3px)}}
#eOyun #gRak .rk .slot.ks-saha>span.yildiz>i{background:linear-gradient(#ffe58a,#f0ae2b);color:#3a2900}
#eOyun #gRak .rk .slot.ks-saha>span.efsane>i{background:linear-gradient(105deg,#f0ae2b 35%,#fff6c8 50%,#f0ae2b 65%) 200% 0/250% 100%;color:#2c1d00;box-shadow:0 0 0 2px #fff6,0 0 12px #ffc93a;animation:ksren 2.4s ease-in-out infinite}@keyframes ksren{60%,100%{background-position:-100% 0}}
.ks-saha .efsane::before{content:'';position:absolute;left:50%;bottom:7cqh;width:24cqh;height:7cqh;margin-left:-12cqh;border-radius:50%;z-index:-1;background:radial-gradient(#ffd45a,transparent 70%)}
#eOyun #gRak .rk .slot.ks-saha>span.gelen{animation:ksgel .9s cubic-bezier(.2,1.7,.4,1) both}@keyframes ksgel{from{opacity:0;transform:translate(-50%,-60px) scale(2.2)}}
#eOyun #gRak .rk .slot.ks-saha>span.say{position:absolute;left:4px;bottom:2px;background:none;font-size:11px;color:#fff;text-shadow:0 1px 2px #000;padding:0}
#eOyun .kart>.yuz>.tzr{display:none}
#eOyun #gRak .rk .slot.ks-saha>span.zayif>i{background:#5a1c16;color:#ffc9bd;border:1.5px dashed #ff6b47}
.ks-saha .zayif .ks-fr{filter:grayscale(.85) brightness(.75) drop-shadow(0 4px 3px #0007);animation:kstit 2.4s linear infinite}@keyframes kstit{0%,70%,100%{transform:none}74%,82%,90%{transform:translateX(-2px) rotate(-5deg)}78%,86%{transform:translateX(2px) rotate(5deg)}}
#eOyun #gRak .rk .slot.ks-saha>span.zayif>em{color:#ff9b88}
.ks-saha .zayif::after{content:'⚠';position:absolute;right:6%;top:4%;font-size:9cqh;color:#ff7a5c;text-shadow:0 0 6px #000;animation:ksuy .8s ease-in-out infinite alternate}@keyframes ksuy{to{transform:scale(1.35);color:#ffd45a}}
.ks-saha .zayif::before{content:'';position:absolute;left:50%;bottom:7cqh;width:22cqh;height:7cqh;margin-left:-11cqh;border-radius:50%;z-index:-1;background:radial-gradient(#ff3d1a99,transparent 70%);animation:ksuy2 1.2s ease-in-out infinite alternate}@keyframes ksuy2{to{opacity:.25;transform:scale(1.4)}}
@media(min-width:960px){#eOyun #gRak .rk.sol:not(.masa),#eOyun #gRak .rk.sag:not(.masa){grid-template-columns:minmax(0,1fr);grid-template-areas:"ad" "pu" "sl";max-height:340px}#eOyun #gRak .rk:not(.masa) .ks-hy{position:absolute;right:6px;top:30px;z-index:3;width:auto;height:30px}#eOyun #gRak .rk:not(.masa) .ks-hy .ks-emoji{display:none}}
#eOyun #gRak .rk .slot.ks-saha>span:not(.say){width:auto;min-width:30%}#eOyun #gRak .rk .slot.ks-saha>span>i{max-width:none}
#eOyun #gRak .rk .slot.ks-saha>span.say{left:auto;right:5px}
@media(max-width:959px){#eOyun #gRak .rk .slot.ks-saha{display:none}}
@media(prefers-reduced-motion:reduce){.ks-saha *,.ks-saha *::before,.ks-saha *::after{animation:none!important}}` }));

  /* skor tahtasına bir kez eklenen parçalar: ısı ölçer ve çekiç çağrısı */
  function tahta() {
    const F = $('gFiyat').closest('.fiyat'); if ($('gIsi')) return;
    const isi = el('p'); isi.id = 'gIsi'; const c = el('span', 'cubuklar'); for (let i = 0; i < 8; i++) c.append(el('i')); isi.append(c, el('b'));
    const cg = el('p'); cg.id = 'gCagri'; cg.innerHTML = CEKIC; cg.append(el('b'));
    F.prepend(isi, cg);
  }
  const CEKIC = '<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-38 32 32)"><rect x="29" y="24" width="7" height="34" rx="3.5" fill="#b9773c"/><rect x="12" y="8" width="41" height="19" rx="6" fill="#8a5227"/><rect x="17" y="8" width="5" height="19" fill="#ffd96a"/><rect x="43" y="8" width="5" height="19" fill="#ffd96a"/></g></svg>';
  const sicaklik = n => n >= 5 ? 'Alev alev' : n >= 3 ? 'Kızıştı' : n >= 1 ? 'Isınıyor' : 'Açılış';
  function isiYaz(s) {
    const L = s.lot, K = $('gIsi'), acik = s.faz === 'lot' && L && !kapali(s) && !L.dusen;
    K.hidden = !acik; const n = acik ? artisSay : 0;
    [...K.firstChild.children].forEach((c, i) => c.classList.toggle('yan', i < n));
    K.lastChild.textContent = sicaklik(n) + (n > 1 ? ' · ' + n + ' artış' : '');
    $('eOyun').dataset.isi = n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0;
  }
  /* son saniyeler: "Bir, iki, satıyorum" */
  setInterval(() => {
    const K = $('gCagri'); if (!K) return;
    const s = S(), L = s && s.faz === 'lot' && s.lot, n = L && !L.dusen ? Math.ceil((sure - Date.now()) / 1000) : 9;
    let y = ''; if (L && n <= 3 && n > 0) y = kapali(s) ? 'Zarflar kapanıyor' : L.lider ? ['', 'Satıyorum!', 'İki...', 'Bir...'][n] : 'Son çağrı';
    const b = K.lastChild; if (b.textContent !== y) { b.textContent = y; K.classList.remove('vur'); void K.offsetWidth; if (y) K.classList.add('vur'); }
    K.classList.toggle('var', !!y); $('eOyun').classList.toggle('gerilim', !!(y && L.lider));
  }, 100);
  /* kasadaki para tomarları azaldıkça eksilir */
  function tomar(oran) {
    let K = document.querySelector('#gKasa .tomar'); if (!K) { K = el('span', 'tomar'); K.setAttribute('aria-hidden', 'true'); for (let i = 0; i < 12; i++) K.append(el('i')); $('gKasaAlt').before(K); }
    const n = Math.ceil(oran * 12 - .001); [...K.children].forEach((c, i) => c.classList.toggle('yok', i >= n));
  }
  /* sahnedeki büyük kart: kimlik açıksa oyun tarzı rozetleri; kör (ters) kartta yok */
  function kartRozet(L) {
    const k = $('gKart').querySelector('.kart'); if (!window.tarzRozet || !k || k.classList.contains('ters') || !L || !OYUNCULAR[L.p]) return;
    const y = k.querySelector('.yuz:not(.arka)'); if (!y || !y.childElementCount || y.querySelector('.tzr')) return;
    const dar = k.clientHeight < 300; y.append(tarzRozet(P(L.p), dar, dar ? 5 : 4));
  }
  /* satış: çekiç iner, küçük konfeti saçılır */
  function cekicVur(c) { const d = el('div', 'tokmak'); d.innerHTML = CEKIC; d.style.left = c[0] + 'px'; d.style.top = c[1] + 'px'; document.body.append(d); setTimeout(() => d.remove(), 1300); }
  function sac(c, adet) {
    if (sakin() || !document.body.animate) return;
    for (let i = 0; i < adet; i++) {
      const p = el('i', 'kagit'); p.style.background = ['#ffd43f', '#6fd3c1', '#ff9c6b', '#ffb3c4', '#8ec9f5'][i % 5]; document.body.append(p);
      const x = (Math.random() - .5) * 520, y = -80 - Math.random() * 190;
      p.animate([{ transform: 'translate(' + c[0] + 'px,' + c[1] + 'px) rotate(0)', opacity: 1 }, { transform: 'translate(' + (c[0] + x * .7) + 'px,' + (c[1] + y) + 'px) rotate(320deg)', opacity: 1, offset: .4 }, { transform: 'translate(' + (c[0] + x) + 'px,' + (c[1] + y + 330) + 'px) rotate(700deg)', opacity: 0 }], { duration: 1500 + Math.random() * 600, easing: 'cubic-bezier(.2,.6,.5,1)' }).onfinish = () => p.remove();
    }
  }
  /* klavye: 1 2 3 teklif, boşluk pas */
  document.addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (!$('eOyun').classList.contains('on') || $('duz').hidden || document.querySelector('.poz,.carkk,.gkiy')) return;
    const i = '123'.indexOf(e.key), bosluk = e.code === 'Space'; if (i < 0 && !bosluk) return;
    const d = bosluk ? $('gAlt').querySelector('.pas') : $('gAlt').querySelectorAll('.tek .tk')[i];
    if (!d) return; e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); if (!d.disabled) d.click();
  });

  window.gosteriCiz = s => {
    const b = ben(), L = s.lot, K = $('gKasa'), F = $('gFiyat').closest('.fiyat');
    K.hidden = !b || parasiz(s.mod);
    tahta(); isiYaz(s); kartRozet(L);
    if (s.faz === 'tanitim') { gorunen = hedef = null; satisNo = ''; }
    const acik = s.faz === 'lot' && L && !kapali(s) && !L.dusen;
    F.classList.toggle('bende', !!(acik && L.lider === benId));
    F.classList.toggle('rakipte', !!(acik && L.lider && L.lider !== benId));
    F.classList.toggle('esit', !!(acik && L.esit));
    if (b) {
      say(b.para);
      const oran = Math.max(0, Math.min(1, b.para / (s.kasa || 500)));
      $('gCubuk').style.width = oran * 100 + '%'; tomar(oran);
      K.classList.toggle('az', oran < .25);
      const bos = bosta(b), al = acik && L.lider === benId ? b.para - (b.h1 === 'vergi' ? L.fiyat : bedel(L.fiyat)) : null;
      $('gKasaAlt').textContent = al != null ? 'Alırsan ' + M(al) + ' kalır' + (bos > 1 ? ' · kişi başı ' + M(Math.floor(al / (bos - 1))) : '') : bos ? bos + ' boş yer · kişi başı ' + M(Math.floor(b.para / bos)) : 'Kadron tamam' + (takviyeSay(b, s.oy) ? ' · artan paran ' + takviyeSay(b, s.oy) + ' topçuna +1' : ' · izle');
      K.title = bos ? 'Tek teklif sınırı ' + M(Math.max(0, tavan(b))) : 'Kadro tamam';
      K.classList.toggle('onizle', al != null);
    }
    /* geçildin */
    if (acik && oncekiNo === s.no && oncekiLider === benId && L.lider !== benId) {
      F.classList.remove('gecildi'); void F.offsetWidth; F.classList.add('gecildi'); S_.kotu(); if (navigator.vibrate) navigator.vibrate(60);
    }
    oncekiLider = L ? L.lider : null; oncekiNo = s.no;
    /* satış anı */
    if (s.faz === 'satildi' && L && L.sonuc && L.sonuc.kim) {
      const k = s.no + ':' + L.sonuc.kim; if (k === satisNo) return; satisNo = k;
      const benim = L.sonuc.kim === benId, gec_ = kapali(s) ? 900 : 0;
      setTimeout(() => {
        const c = orta($('gKart')), h = el('i', 'halka' + (benim ? ' benim' : ''));
        cekicVur(c); if (!benim) sac(c, 26);
        h.style.left = c[0] + 'px'; h.style.top = c[1] + 'px'; document.body.append(h); setTimeout(() => h.remove(), 900);
        paraUc(c, null, benim ? 18 : 7);
        if (benim) { const d = el('div', 'bendedir', L.hemenle ? 'Hemen aldın!' : 'Senin oldu!'); document.body.append(d); setTimeout(() => d.remove(), 2100); S_.iyi(); }
      }, gec_);
    }
  };

  /* Hemen Al: ilk dokunuş sorar, ikincisi alır. Ekran yeniden kurulsa da onay durumu korunur */
  let onay = { no: -1, t: 0 };
  window.hemenDugme = (s, L, T, bende) => {
    const d = el('button', 'hemen'), ust = el('strong'), alt = el('small'); d.type = 'button'; d.append(ust, alt);
    const yet = T >= L.hemen;
    const yaz = () => {
      const soruyor = onay.no === s.no && Date.now() - onay.t < 3500;
      d.classList.toggle('soruyor', soruyor);
      ust.textContent = soruyor ? 'Emin misin? ' + M(L.hemen) + ' öde' : 'Hemen Al · ' + M(L.hemen);
      alt.textContent = !yet ? 'Kasan buna yetmiyor' : bende ? 'Zaten öndesin' : soruyor ? 'Almak için bir daha dokun' : 'Açık artırmayı bitirir, topçu senin';
    };
    d.disabled = !yet || bende; yaz();
    d.onclick = () => {
      const gecen = Date.now() - onay.t;
      if (onay.no === s.no && gecen < 3500) { if (gecen < 400) return; onay = { no: -1, t: 0 }; d.disabled = true; yolla({ t: 'hemen' }); return; }
      onay = { no: s.no, t: Date.now() }; S_.tik(); yaz(); setTimeout(() => { if (d.isConnected) yaz(); }, 3600);
    };
    return d;
  };
})();
document.head.append(Object.assign(document.createElement('style'), { textContent: '@media(min-width:960px){#eOyun #gRak .rk.ben{border:4px solid #ffd43f!important;box-shadow:0 0 0 3px #7a4d06,0 0 34px #ffc93a!important;filter:none!important;background:linear-gradient(#5a3d08,#241a3a)!important}#eOyun #gRak .rk.ben>b>span:first-child{color:#ffe06a;font-size:clamp(16px,12cqh,23px)}}' }));
/* hareketli 3D hayvan kadronun yanında (sol panelde sağda, sağ panelde solda) */
document.head.append(Object.assign(document.createElement('style'), { textContent: '@media(min-width:960px){#eOyun #gRak.mask .rk.sol:not(.masa){grid-template-columns:minmax(0,1fr) 92px!important;grid-template-areas:"ad ad" "pu pu" "sl hy"!important}#eOyun #gRak.mask .rk.sag:not(.masa){grid-template-columns:92px minmax(0,1fr)!important;grid-template-areas:"ad ad" "pu pu" "hy sl"!important}#eOyun #gRak.mask .rk:not(.masa) .ks-hy{position:relative!important;grid-area:hy!important;top:auto!important;right:auto!important;left:auto!important;width:auto!important;height:100%!important;display:flex!important;overflow:visible}#eOyun #gRak.mask .rk:not(.masa) .ks-hy .bv-maskot{display:block;position:absolute;left:50%!important;bottom:-4px;top:auto;width:124px;height:124px;transform:translateX(-50%)}#eOyun #gRak.mask .rk:not(.masa) .ks-emoji{font-size:54px}#eOyun #gRak.mask .rk:not(.masa) .ks-hy:has(canvas) .ks-emoji{display:none}}' }));
