/* 3B zar: zar yazan yerler (⚀…⚅ ya da 🎲) gerçek küpe çevrilir. Diğer kodlar yalnız yazıyı değiştirir. */
'use strict';
(() => {
  const SEC = '.zargos .zark>i, .kzk>i, .calzar>i, .hk-zar>i', YUZ = '⚀⚁⚂⚃⚄⚅', BOY = 240;
  /* 1,6,2,5,3,4 yüzleri: küpte +z,-z,+x,-x,+y,-y */
  const DUR = { 1: [0, 0], 2: [0, -1], 3: [1, 0], 4: [-1, 0], 5: [0, 1], 6: [0, 2] };
  const NOKTA = { 1: [5], 2: [3, 7], 3: [3, 5, 7], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  const TEMA = { kirmizi: ['#ff5a5a', '#9a0f26', 0xff5a5a], yesil: ['#4ff0a0', '#0a7a45', 0x3df28e], altin: ['#ffe27a', '#c07a00', 0xffd43f] };
  let R, sahne, kamera, dis, kup, mat = {}, liste = new Set(), dongu = false;
  function yuz(n, tema) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), [ac, ko] = TEMA[tema], r = g.createRadialGradient(90, 70, 10, 128, 128, 200); r.addColorStop(0, ac); r.addColorStop(1, ko); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(255,226,140,.9)'; g.lineWidth = 7; g.beginPath(); const k = 26, m = 34; g.moveTo(k + m, k); g.arcTo(256 - k, k, 256 - k, 256 - k, m); g.arcTo(256 - k, 256 - k, k, 256 - k, m); g.arcTo(k, 256 - k, k, k, m); g.arcTo(k, k, 256 - k, k, m); g.stroke();
    for (const p of NOKTA[n]) { const x = 64 + ((p - 1) % 3) * 64, y = 64 + Math.floor((p - 1) / 3) * 64, cap = n === 1 ? 42 : 26; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 3, y + 5, cap, 0, 7); g.fill(); const q = g.createRadialGradient(x - 7, y - 8, 2, x, y, cap); q.addColorStop(0, '#fff'); q.addColorStop(1, '#d9dce6'); g.fillStyle = q; g.beginPath(); g.arc(x, y, cap, 0, 7); g.fill(); }
    return new THREE.CanvasTexture(c);
  }
  function hazirla() {
    R = new THREE.WebGLRenderer({ alpha: true, antialias: true }); R.setSize(BOY, BOY);
    sahne = new THREE.Scene(); kamera = new THREE.PerspectiveCamera(28, 1, .1, 30); kamera.position.set(0, 0, 8.6);
    sahne.add(new THREE.AmbientLight(0xffffff, .62)); const a = new THREE.DirectionalLight(0xffffff, .6); a.position.set(-2, 3, 5); sahne.add(a); const b = new THREE.DirectionalLight(0x8fb4ff, .35); b.position.set(3, -1, 2); sahne.add(b);
    const geo = new THREE.BoxGeometry(2, 2, 2, 12, 12, 12), P_ = geo.attributes.position, N = geo.attributes.normal, v = new THREE.Vector3(), c = new THREE.Vector3(), r = .34;
    for (let i = 0; i < P_.count; i++) { v.fromBufferAttribute(P_, i); c.set(v.x, v.y, v.z).clampScalar(-1 + r, 1 - r); v.sub(c).normalize(); N.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(c); P_.setXYZ(i, v.x, v.y, v.z); }
    for (const t in TEMA) mat[t] = [2, 5, 3, 4, 1, 6].map(n => new THREE.MeshPhongMaterial({ map: yuz(n, t), shininess: 90, specular: 0x777777 }));
    dis = new THREE.Group(); dis.rotation.set(.42, -.46, 0); kup = new THREE.Mesh(geo, mat.kirmizi); dis.add(kup); sahne.add(dis);
  }
  function ciz(t) {
    for (const d of liste) {
      if (!d.c.isConnected) { if (t - d.t0 > 300) liste.delete(d); continue; }
      if (d.mod === 'son' && d.bitti) { liste.delete(d); continue; } if (d.mod === 'son' && t - d.t0 > 1650) d.bitti = true;
      let x = 0, y = 0, z = 0, zipla = 0, bitis = 1;
      if (d.mod === 'bos') { x = t / 900; y = t / 650; zipla = Math.sin(t / 380) * .1 + .1; }
      else if (d.mod === 'don') { x = t / 120; y = t / 160; z = t / 230; zipla = Math.abs(Math.sin(t / 150)) * .75; }
      else { const w = Math.min(1, (t - d.t0) / 1000), e = 1 - Math.pow(1 - w, 3), [rx, ry] = DUR[d.n]; bitis = w; x = rx * Math.PI / 2 - (1 - e) * 9; y = ry * Math.PI / 2 + (1 - e) * 11; z = (1 - e) * 4; zipla = Math.abs(Math.sin(w * Math.PI * 3)) * Math.pow(1 - w, 1.6) * 1.5; }
      kup.material = mat[d.tema]; kup.rotation.set(x, y, z); dis.position.y = zipla * .75 - .12; dis.scale.setScalar(d.mod === 'son' ? 1 + Math.max(0, .12 - Math.abs(bitis - .9)) : 1); R.render(sahne, kamera);
      const g = d.c.getContext('2d'); g.clearRect(0, 0, BOY, BOY);
      g.fillStyle = 'rgba(0,0,0,' + (.42 - Math.min(.3, zipla * .22)) + ')'; g.beginPath(); g.ellipse(BOY / 2, BOY * .86, BOY * (.29 - Math.min(.12, zipla * .09)), BOY * .055, 0, 0, 7); g.fill();
      if (d.mod === 'don') { const q = g.createRadialGradient(BOY / 2, BOY / 2, 20, BOY / 2, BOY / 2, BOY / 2); q.addColorStop(0, 'rgba(255,214,90,.45)'); q.addColorStop(1, 'rgba(255,214,90,0)'); g.fillStyle = q; g.fillRect(0, 0, BOY, BOY); }
      const s = d.mod === 'son' ? (t - d.t0 - 850) / 700 : -1;
      if (s > 0) { const renk = '#' + TEMA[d.tema][2].toString(16).padStart(6, '0'), q = g.createRadialGradient(BOY / 2, BOY / 2, 30, BOY / 2, BOY / 2, BOY / 2); q.addColorStop(0, renk + '88'); q.addColorStop(1, renk + '00'); g.fillStyle = q; g.fillRect(0, 0, BOY, BOY); }
      g.drawImage(R.domElement, 0, 0, BOY, BOY);
      if (s > 0 && s < 1) { g.strokeStyle = 'rgba(255,240,180,' + (1 - s) + ')'; g.lineWidth = 7 * (1 - s) + 1; g.beginPath(); g.arc(BOY / 2, BOY / 2, 50 + s * 68, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,250,210,' + (1 - s) + ')'; for (let i = 0; i < 10; i++) { const a = i * .628 + d.n, u = 56 + s * 62; g.beginPath(); g.arc(BOY / 2 + Math.cos(a) * u, BOY / 2 + Math.sin(a) * u, (1 - s) * 7, 0, 7); g.fill(); } }
    }
    if (liste.size) requestAnimationFrame(ciz); else dongu = false;
  }
  function kur(e) {
    const t = e.textContent.trim(); if (!t || !window.THREE) return;
    const bos = t === '🎲', n = bos ? 5 : YUZ.indexOf(t) + 1; if (!n) return;
    try { if (!R) hazirla(); } catch (q) { return; }
    const don = /\bdon\b/.test(e.className), mod = bos ? 'bos' : don ? 'don' : 'son';
    const c = document.createElement('canvas'); c.width = c.height = BOY; c.className = 'z3c';
    const tema = e.classList.contains('tut') ? 'yesil' : mod === 'son' && e.classList.contains('iyi') ? 'altin' : 'kirmizi';
    liste.add({ c, mod, n, tema, t0: performance.now() });
    e.textContent = ''; e.append(c); e.setAttribute('aria-label', bos ? 'Zar' : 'Zar ' + n);
    if (mod === 'son') { const y = document.createElement('em'); y.className = 'z3n'; y.textContent = n; e.append(y); }
    if (!dongu) { dongu = true; requestAnimationFrame(ciz); }
  }
  const tara = () => document.querySelectorAll(SEC).forEach(kur);
  new MutationObserver(tara).observe(document.body, { childList: true, subtree: true, characterData: true });
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
.z3c{--z:150px;display:block;width:var(--z);height:var(--z);margin:-6px auto;max-width:100%}
.hk-zar .z3c{--z:72px}.calzar .z3c{--z:100px}.zargos .z3c{--z:220px}
.z3n{display:block;font-style:normal;font-weight:900;font-size:30px;line-height:1.1;text-align:center;color:#ffe27a;text-shadow:0 3px 0 #000a;animation:z3gel .35s .85s cubic-bezier(.2,2,.4,1) backwards}@keyframes z3gel{from{opacity:0;scale:2.4}}
.zargos .z3n{font-size:54px}.hk-zar .z3n{font-size:20px}.zargos .zark>i,.kzk>i,.calzar>i{display:inline-flex;flex-direction:column;align-items:center;height:auto}
@media(prefers-reduced-motion:reduce){.z3n{animation:none}}` }));
  tara();
})();

/* kart seçme: üç büyük dikdörtgen kart tüm ekranı kaplar */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
@media(min-width:960px){
.skartlar{width:min(1240px,92vw)!important;position:relative;left:50%;translate:-50% 0;gap:clamp(18px,2.6vw,40px)!important;margin:1vh 0!important;align-self:flex-start}
.skartlar .skart{height:min(72dvh,620px)!important;border-radius:30px}.skart .ar,.skart .on{border-radius:30px!important}
.skartlar .skart .on>*{zoom:1.55}.skartlar .skart{position:relative}
.skartlar .skart:not(:disabled):hover{transform:translateY(-18px) scale(1.04) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));z-index:3}
.skartlar .skart:not(:disabled):hover .on{box-shadow:0 26px 50px rgba(0,0,0,.55),0 0 55px var(--a)}
.skartlar .skart:nth-child(2){animation-delay:.14s}.skartlar .skart:nth-child(3){animation-delay:.28s}
.skartlar .skart .on::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 40%,#ffffff59 50%,transparent 60%) 220% 0/260% 100% no-repeat;animation:skparla 3.2s ease-in-out 1.2s infinite}
.skartlar .skart:nth-child(2) .on::after{animation-delay:1.7s}.skartlar .skart:nth-child(3) .on::after{animation-delay:2.2s}
.skartlar .skart.sec3{transform:translateY(-22px) scale(1.07)}.skartlar .skart:disabled:not(.sec3){opacity:.4;transform:scale(.9)}}
@keyframes skparla{55%,100%{background-position:-120% 0}}
@media(prefers-reduced-motion:reduce){.skart .on::after{animation:none!important}}` }));

/* kart açılışı: her seferinde üç gösteriden biri; kartlar büyük uçarak gelir, açılırken ışık ve konfeti patlar */
(() => {
  let son = -1;
  const GIRIS = [
    i => [{ transform: 'translate(' + (1 - i) * 105 + '%,60vh) rotate(' + (i - 1) * 40 + 'deg) scale(.3)', opacity: 0 }, { transform: 'translate(0,-30px) rotate(0) scale(1.1)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }],
    i => [{ transform: 'translateY(-95vh) rotateZ(' + (i - 1) * 25 + 'deg) scale(1.6)', opacity: 0 }, { transform: 'translateY(22px) scale(.96,1.05)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }],
    i => [{ transform: 'perspective(900px) translateZ(-1400px) rotateY(720deg)', opacity: 0 }, { transform: 'perspective(900px) translateZ(90px) rotateY(0)', opacity: 1, offset: .8 }, { transform: 'none', opacity: 1 }]
  ];
  function patlat(k) {
    const r = k.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, renk = getComputedStyle(k).getPropertyValue('--a').trim() || '#ffd43f';
    const isik = document.createElement('i'); isik.className = 'skisik'; isik.style.cssText = 'left:' + x + 'px;top:' + y + 'px;--c:' + renk; document.body.append(isik); setTimeout(() => isik.remove(), 900);
    for (let n = 0; n < 34; n++) { const p = document.createElement('i'), a = Math.random() * 6.283, u = 180 + Math.random() * 260; p.className = 'skkon'; p.style.cssText = 'left:' + x + 'px;top:' + y + 'px;background:' + [renk, '#fdf6e3', '#ffd45a', '#7ef0a8'][n % 4]; document.body.append(p); p.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * u + 'px,' + (Math.sin(a) * u + 160) + 'px) rotate(' + (Math.random() * 720 - 360) + 'deg)', opacity: 0 }], { duration: 900 + Math.random() * 600, easing: 'cubic-bezier(.15,.7,.5,1)' }).onfinish = () => p.remove(); }
  }
  /* kutu açma: kartlar kapalı gelir; sırayla titrer, nadirliğinin rengiyle ışır ve dönerek açılır. Altın en sona kalır */
  function ac_(K) {
    const nad = k => k.classList.contains('nad2') ? 2 : k.classList.contains('nad1') ? 1 : 0;
    let t = 1200;
    [...K].sort((a, b) => nad(a) - nad(b)).forEach(k => {
      const ic = k.querySelector('.kic'), arka = k.querySelector('.ar'), n = nad(k), renk = ['#5b8fd9', '#b060ff', '#ffb414'][n], bekle = n === 2 ? 1100 : 520, bas = t;
      if (!ic || !arka) return;
      k.style.pointerEvents = 'none'; ic.style.animation = 'none';
      ic.animate([{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(180deg)' }], { duration: bas + bekle, fill: 'backwards' });
      setTimeout(() => {
        if (!k.isConnected) return;
        const s = []; for (let i = 0; i <= 12; i++) s.push({ rotate: (i % 2 ? 1 : -1) * (i / 12) * (n === 2 ? 5 : 3) + 'deg', scale: 1 + i / 12 * .05 }); s.push({ rotate: '0deg', scale: 1 });
        k.animate(s, { duration: bekle, easing: 'linear' });
        arka.animate([{ boxShadow: '0 0 0 0 ' + renk, filter: 'brightness(1)' }, { boxShadow: '0 0 70px 18px ' + renk, filter: 'brightness(1.5)' }], { duration: bekle, fill: 'forwards' });
        try { for (let i = 0; i < (n === 2 ? 10 : 5); i++) nota(220 + i * (n === 2 ? 70 : 90), .07, .05, 'triangle', i * bekle / (n === 2 ? 10 : 5) / 1000); } catch (e) {}
      }, bas);
      setTimeout(() => {
        if (!k.isConnected) return;
        ic.animate([{ transform: 'rotateY(180deg) scale(1.05)' }, { transform: 'rotateY(70deg) scale(1.18)', offset: .5 }, { transform: 'rotateY(-12deg) scale(1.08)', offset: .8 }, { transform: 'rotateY(0deg) scale(1)' }], { duration: 620, easing: 'cubic-bezier(.3,.7,.3,1)' });
        setTimeout(() => { if (!k.isConnected) return; patlat(k); if (n === 2) setTimeout(() => patlat(k), 260); k.style.pointerEvents = ''; try { gurultu(.14, .3, 700, 1); (n === 2 ? [523, 659, 784, 1047, 1319] : n ? [523, 659, 880] : [523, 659]).forEach((f, i) => nota(f, .3, .08, 'triangle', i * .08)); } catch (e) {} }, 300);
      }, bas + bekle);
      t += bekle + 420;
    });
  }
  new MutationObserver(() => {
    const g = document.querySelector('.skartlar:not([data-g])'); if (!g || !g.animate) return; g.dataset.g = 1;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    son = (son + 1 + Math.floor(Math.random() * 2)) % 3;
    const K = [...g.children];
    K.forEach((k, i) => { k.style.animation = 'none'; k.animate(GIRIS[son](i), { duration: 750, delay: 100 + i * 170, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'backwards' }); });
    if (!K[0] || !K[0].classList.contains('yk')) { K.forEach((k, i) => setTimeout(() => k.isConnected && patlat(k), 850 + i * 260)); return; }
    ac_(K);
  }).observe(document.body, { childList: true, subtree: true });
  document.head.append(Object.assign(document.createElement('style'), { textContent: `.skkon{position:fixed;width:10px;height:16px;border-radius:2px;z-index:999;pointer-events:none}.skisik{position:fixed;width:90vmin;height:90vmin;margin:-45vmin;border-radius:50%;z-index:998;pointer-events:none;background:radial-gradient(circle,#ffffffcc 0,var(--c) 14%,transparent 60%);mix-blend-mode:screen;animation:skisik .85s ease-out both}@keyframes skisik{from{opacity:1;transform:scale(.15)}to{opacity:0;transform:scale(1.25)}}` }));
})();

/* zar sesi: ince "dıt" yerine yumuşak tık; zarda takırtı + düşme sesi; yüksek atan taraf parlar */
(() => {
  const ses = (...a) => { try { gurultu(...a); } catch (e) {} }, cal = (...a) => { try { nota(...a); } catch (e) {} };
  if (typeof S_ !== 'undefined') S_.tik = () => ses(.035, .2, 2400, 2);
  let sonTakirti = 0;
  const takirti = () => { if (Date.now() - sonTakirti < 1500) return; sonTakirti = Date.now(); [0, 90, 170, 260, 360, 480, 620, 800, 1010, 1270].forEach((t, i) => setTimeout(() => { ses(.05, .3 - i * .015, 1100 + Math.random() * 1400, 3); cal(170 + Math.random() * 90, .05, .12, 'sine'); }, t)); };
  const dus = () => { ses(.12, .45, 500, 1); cal(110, .2, .3, 'sine'); cal(784, .25, .06, 'triangle', .05); cal(1175, .35, .05, 'triangle', .12); };
  function kazanan(K) {
    if (K.dataset.kz || K.querySelector('.zark>i.don, .zark>i[data-don]')) return;
    const L = [...K.querySelectorAll('.zark')].map(d => [d, +((d.querySelector('i[aria-label]') || {}).ariaLabel || '').slice(4)]).filter(x => x[1]);
    if (L.length < 2) return; K.dataset.kz = 1; const en = Math.max(...L.map(x => x[1])); if (L.every(x => x[1] === en)) return;
    L.forEach(([d, v]) => d.classList.add(v === en ? 'kazanan' : 'kaybeden'));
    setTimeout(() => [523, 659, 784, 1047].forEach((f, i) => cal(f, .28, .08, 'triangle', i * .09)), 250);
  }
  new MutationObserver(() => {
    document.querySelectorAll('.zargos .zark>i, .kzk>i').forEach(e => {
      const d = /\bdon\b/.test(e.className);
      if (d) { if (!e.dataset.don) { e.dataset.don = 1; takirti(); } }
      else if (e.dataset.don) { delete e.dataset.don; dus(); const K = e.closest('.zargos'); if (K) setTimeout(() => kazanan(K), 800); }
    });
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  document.head.append(Object.assign(document.createElement('style'), { textContent: `.zargos .zark{transition:transform .35s,opacity .35s,box-shadow .35s;position:relative}
.zargos .zark.kazanan{transform:scale(1.14);box-shadow:0 0 0 4px #ffd45a,0 0 60px #ffc93a;z-index:2}.zargos .zark.kazanan::before{content:'⚡';position:absolute;top:-46px;left:50%;translate:-50% 0;font-size:56px;filter:drop-shadow(0 0 14px #6fd8ff);animation:zktac .5s cubic-bezier(.2,1.6,.4,1) both}
.zargos .zark.kazanan::after{content:'🔥🔥🔥';position:absolute;bottom:-20px;left:50%;translate:-50% 0;white-space:nowrap;font-size:34px;filter:drop-shadow(0 0 12px #ff7a1f);animation:zkalev .45s ease-in-out infinite alternate;transform-origin:50% 100%}@keyframes zkalev{to{scale:1.1 1.3}}
.zargos .zark.kaybeden{transform:scale(.9);opacity:.55}@keyframes zktac{from{transform:translateY(-40px) scale(2);opacity:0}}` }));
})();

/* kart seçme sahnesi: tam ekran gösteri arka planı, büyük yazılar, ışık halkaları */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
@media(min-width:960px){
body:has(.skartlar)::before{content:'';position:fixed;inset:0;z-index:0;pointer-events:none;background:repeating-conic-gradient(from 0deg at 50% 60%,#ffffff0f 0 6deg,transparent 6deg 18deg),radial-gradient(circle at 50% 60%,#6b2fb3 0,#2a1260 45%,#0c0826 100%);animation:skfon 14s linear infinite}
body:has(.skartlar)::after{content:'';position:fixed;inset:-50px;z-index:0;pointer-events:none;background-image:radial-gradient(circle,#ffe38a 0 2px,transparent 3px),radial-gradient(circle,#8ff7ff 0 2px,transparent 3px);background-size:170px 190px,230px 210px;background-position:0 0,90px 70px;animation:skyildiz 9s linear infinite;opacity:.7}
body:has(.skartlar) :has(.skartlar){overflow:visible!important;background:transparent!important;box-shadow:none!important;border-color:transparent!important}
body:has(.skartlar) h2{position:relative;z-index:2;font-size:clamp(34px,5.6vh,60px)!important;background:linear-gradient(100deg,#ffd45a 30%,#fff 50%,#ffd45a 70%) 0 0/220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent!important;filter:drop-shadow(0 4px 0 #3b1a00) drop-shadow(0 0 18px #ffb82e88);animation:skbas 2.6s linear infinite}
.skartlar{z-index:2}
.skartlar .skart .on>*{zoom:1!important}
.skartlar .skart .yserit{font-size:clamp(18px,2.6vh,26px)!important}
.skartlar .skart .yad{font-size:clamp(28px,4.6vh,46px)!important;line-height:1.1}
.skartlar .skart .yac{font-size:clamp(20px,3vh,30px)!important;line-height:1.3;font-weight:800}
.skartlar .skart .yalt{font-size:clamp(18px,2.6vh,26px)!important}
.skartlar .skart .yikon{font-size:clamp(90px,17vh,170px)!important;animation:skikon 2.2s ease-in-out infinite;filter:drop-shadow(0 10px 8px #0007) drop-shadow(0 0 26px #fff)}
.skartlar .skart{isolation:isolate}
.skartlar .skart::before{content:'';position:absolute;inset:-9px;border-radius:38px;z-index:-1;background:conic-gradient(from var(--don,0deg),#ffd45a,#ff5fa8,#7a6bff,#3fe0ff,#7ef0a8,#ffd45a);animation:skdon 2.4s linear infinite;filter:blur(7px)}
.skartlar .skart:hover::before{inset:-16px;filter:blur(14px)}}
@property --don{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes skdon{to{--don:360deg}}@keyframes skfon{50%{filter:hue-rotate(40deg) brightness(1.15)}}@keyframes skyildiz{to{transform:translateY(-40px)}}@keyframes skbas{to{background-position:-220% 0}}@keyframes skikon{50%{transform:translateY(-12px) scale(1.08) rotate(-4deg)}}
@media(prefers-reduced-motion:reduce){body:has(.skartlar)::before,body:has(.skartlar)::after,.skartlar *,.skartlar .skart::before{animation:none!important}}` }));

/* kartlara yıldırım ve alev: kart açılınca yıldırım düşer, altından alev yükselir */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  function yildirim(x, y) {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'skyil'); s.setAttribute('viewBox', '0 0 ' + innerWidth + ' ' + innerHeight);
    let px = x + (Math.random() - .5) * 220, d = 'M' + px + ' 0';
    for (let i = 1; i <= 9; i++) { px += (x - px) / (10 - i) + (i < 9 ? (Math.random() - .5) * 90 : 0); d += ' L' + px + ' ' + y * i / 9; }
    for (const [c, w] of [['#6fd8ff', 16], ['#fff', 5]]) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('stroke', c); p.setAttribute('stroke-width', w); p.setAttribute('fill', 'none'); p.setAttribute('stroke-linejoin', 'bevel'); s.append(p); }
    document.body.append(s); setTimeout(() => s.remove(), 420);
  }
  function alev(k) {
    if (!k.isConnected) return;
    const r = k.getBoundingClientRect(), a = document.createElement('i'), b = 16 + Math.random() * 30; a.className = 'skalev';
    a.style.cssText = 'left:' + (r.left + Math.random() * r.width - b / 2) + 'px;top:' + (r.bottom - b * .7) + 'px;width:' + b + 'px;height:' + b * 1.5 + 'px'; document.body.append(a);
    a.animate([{ transform: 'translateY(0) scale(1)', opacity: .95 }, { transform: 'translate(' + (Math.random() * 40 - 20) + 'px,-' + (25 + Math.random() * 45) + 'px) scale(.2)', opacity: 0 }], { duration: 650 + Math.random() * 500, easing: 'ease-out' }).onfinish = () => a.remove();
  }
  new MutationObserver(() => {
    const g = document.querySelector('.skartlar:not([data-al])'); if (!g || !g.animate) return; g.dataset.al = 1;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    [...g.children].forEach((k, i) => setTimeout(() => { if (!k.isConnected) return; const r = k.getBoundingClientRect(); yildirim(r.left + r.width / 2, r.top + 30); try { gurultu(.45, .35, 260, .7); gurultu(.12, .3, 3200, 1); } catch (e) {} }, 900 + i * 260));
    let n = 0; const t = setInterval(() => { if (!g.isConnected) return clearInterval(t); [...g.children].forEach(k => { alev(k); alev(k); }); if (!(++n % 34)) { const k = g.children[Math.floor(Math.random() * g.children.length)]; if (k) { const r = k.getBoundingClientRect(); yildirim(r.left + r.width / 2, r.top + 20); } } }, 90);
  }).observe(document.body, { childList: true, subtree: true });
  document.head.append(Object.assign(document.createElement('style'), { textContent: `.skyil{position:fixed;inset:0;width:100vw;height:100vh;z-index:997;pointer-events:none;filter:drop-shadow(0 0 14px #6fd8ff);animation:skyil .42s steps(6) both}@keyframes skyil{0%,30%,60%{opacity:1}15%,45%{opacity:.2}100%{opacity:0}}
.skalev{position:fixed;z-index:996;pointer-events:none;border-radius:50% 50% 50% 50%/65% 65% 35% 35%;background:radial-gradient(circle at 50% 70%,#fff6b0 0,#ffb02e 35%,#ff4b1f 65%,transparent 75%);mix-blend-mode:screen}` }));
})();

/* kart renkleri nadirliğe göre: sıradan koyu lacivert, nadir mor, efsane koyu altın */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.skartlar .skart.nad0{--a:#5b8fd9!important;--k:#16294f!important}.skartlar .skart.nad1{--a:#b060ff!important;--k:#35105f!important}.skartlar .skart.nad2{--a:#ffb414!important;--k:#4a2c00!important}
.skartlar .skart .on{background:linear-gradient(170deg,color-mix(in srgb,var(--a) 55%,var(--k)),var(--k) 70%)!important;border:5px solid var(--a)!important}
.skartlar .skart .ypen{background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--a) 85%,#fff) 0,var(--a) 30%,var(--k) 100%)!important}
.skartlar .skart.nad2 .on{border-color:#ffd25a!important;box-shadow:inset 0 0 0 3px #6b4200,inset 0 0 40px #ffb41466,0 14px 30px #000a,0 0 60px #ffb414!important}
.skartlar .skart.nad2 .ypen{background:repeating-conic-gradient(from 0deg at 50% 45%,#fff3 0 8deg,transparent 8deg 18deg),radial-gradient(circle at 50% 45%,#ffe9a0 0,#d99a00 38%,#5a3600 100%)!important}
.skartlar .skart.nad2 .yad{background:linear-gradient(#ffe58a,#e0a21a)!important;color:#3a2400!important}.skartlar .skart .yac{background:#fffdf6!important;color:#10202b!important;z-index:2;text-wrap:balance}.skartlar .skart .yac b.vur{color:#c4302b;font-size:1.18em;white-space:nowrap}` }));

/* bütün ekranların arka planı: bir kez çizilen modern gece arenası + yavaş dönen iki ışık huzmesi.
   Başlıklar okunsun diye üst orta bilerek sade. */
(() => {
  const W = 1920, H = 1080, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  let t = 7; const r = () => (t = (t * 16807) % 2147483647) / 2147483647;
  const dik = (y0, y1, ...L) => { const q = g.createLinearGradient(0, y0, 0, y1); L.forEach((k, i) => q.addColorStop(i / (L.length - 1), k)); return q; };
  const isik = (x, y, R, renk) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, renk); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); };
  g.fillStyle = dik(0, 700, '#070817', '#10123a', '#231a5c'); g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  isik(230, 260, 620, 'rgba(70,120,255,.34)'); isik(W - 230, 260, 620, 'rgba(190,80,255,.30)'); isik(W / 2, 640, 760, 'rgba(60,220,255,.16)');
  g.globalCompositeOperation = 'source-over';
  /* kase biçimli tribün: ortaya doğru alçalan üç yay, üstlerinde ince neon şerit */
  const yay = (kenar, orta) => x => orta - (orta - kenar) * Math.pow(Math.abs(x - W / 2) / (W / 2), 2);
  const KAT = [[yay(250, 470), '#121338', 'rgba(120,150,255,.85)'], [yay(390, 545), '#0e0f2d', 'rgba(190,120,255,.8)'], [yay(520, 610), '#0a0b22', 'rgba(80,230,255,.95)']];
  KAT.forEach(([ust, renk, neon], k) => {
    g.beginPath(); g.moveTo(0, 660); for (let x = 0; x <= W; x += 16) g.lineTo(x, ust(x)); g.lineTo(W, 660); g.fillStyle = renk; g.fill();
    /* kalabalık: nokta nokta değil, uzak telefon ışıkları */
    const alt = k < 2 ? KAT[k + 1][0] : () => 648;
    for (let n = 0; n < 420; n++) { const x = r() * W, y0 = ust(x) + 14, y1 = alt(x) - 8; if (y1 <= y0) continue; g.fillStyle = ['#ffffff', '#ffe3a0', '#9fd8ff', '#d9b3ff'][r() * 4 | 0]; g.globalAlpha = .1 + Math.pow(r(), 3) * .75; g.beginPath(); g.arc(x, y0 + r() * (y1 - y0), .9 + r() * 1.6, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.strokeStyle = neon; g.lineWidth = k === 2 ? 4 : 2.5; g.shadowColor = neon; g.shadowBlur = 22; g.beginPath(); for (let x = 0; x <= W; x += 16) g.lineTo(x, ust(x)); g.stroke(); g.shadowBlur = 0;
  });
  /* yalnız köşelerde projektör: ince ışık çubukları */
  [[120, 120], [W - 120, 120]].forEach(([x, y]) => { isik(x, y, 260, 'rgba(225,238,255,.55)'); g.fillStyle = '#fff'; g.shadowColor = '#cfe6ff'; g.shadowBlur = 24; for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) { g.beginPath(); g.arc(x - 44 + a * 22, y - 18 + b * 18, 5.5, 0, 7); g.fill(); } g.shadowBlur = 0; });
  /* saha: perspektifli şeritler, parlak çizgiler, ortada ışık */
  g.fillStyle = dik(648, H, '#12805a', '#0b5a44', '#062c2a'); g.fillRect(0, 648, W, H - 648);
  for (let i = -12; i < 12; i += 2) { g.fillStyle = 'rgba(255,255,255,.045)'; g.beginPath(); g.moveTo(W / 2 + i * 100, 648); g.lineTo(W / 2 + (i + 1) * 100, 648); g.lineTo(W / 2 + (i + 1) * 280, H); g.lineTo(W / 2 + i * 280, H); g.fill(); }
  isik(W / 2, 800, 620, 'rgba(150,255,220,.17)');
  g.strokeStyle = 'rgba(225,255,245,.55)'; g.lineWidth = 3; g.shadowColor = '#8effd8'; g.shadowBlur = 12;
  g.beginPath(); g.moveTo(0, 690); g.lineTo(W, 690); g.moveTo(W / 2, 690); g.lineTo(W / 2, H); g.stroke(); g.beginPath(); g.ellipse(W / 2, 850, 340, 112, 0, 0, 7); g.stroke(); g.shadowBlur = 0;
  const v = g.createRadialGradient(W / 2, 500, 380, W / 2, 540, 1180); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,2,14,.66)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  const res = 'url(' + c.toDataURL('image/jpeg', .9) + ') center bottom/cover no-repeat';
  const huzme = 'content:""!important;display:block!important;position:absolute!important;inset:auto!important;top:-12%!important;bottom:auto!important;width:34%!important;height:105%!important;transform-origin:50% 0!important;-webkit-mask:none!important;mask:none!important;clip-path:polygon(47% 0,53% 0,100% 100%,0 100%);pointer-events:none;mix-blend-mode:screen;';
  document.head.append(Object.assign(document.createElement('style'), { textContent:
    '#eMenu,#eOda,#eOyun .saha,.oyun:has(#duz:not([hidden])),.oyun:has(.cal){background:#070817 ' + res + '!important}' +
    '#eMenu .stad,#eOda .stad,#eOyun .saha .toz,#eOyun .saha .trib{display:none!important}' +
    '.oyun:has(#duz:not([hidden])) .saha,.oyun:has(.cal) .saha{opacity:0!important}' +
    '#eOyun .saha .isik{opacity:.25}' +
    '#eOyun .saha::before{' + huzme + 'left:-6%!important;right:auto!important;background:linear-gradient(rgba(130,170,255,.2),transparent 85%)!important;animation:huzme 11s ease-in-out infinite alternate}' +
    '#eOyun .saha::after{' + huzme + 'right:-6%!important;left:auto!important;background:linear-gradient(rgba(205,140,255,.2),transparent 85%)!important;animation:huzme 13s ease-in-out -6s infinite alternate-reverse}' +
    '@keyframes huzme{from{rotate:-13deg}to{rotate:13deg}}' +
    '@media (prefers-reduced-motion:reduce){#eOyun .saha::before,#eOyun .saha::after{animation:none!important}}' }));
})();

/* kartını hatırlat: her topçuda, kart işine yarıyorsa ekranın üstünden büyük hareketli uyarı gelir */
(() => {
  const BAS = { zam: ['Rakibe Zam hazır!', 'Öndeki rakibe daha pahalıya sat', 'ZAM YAP'], cekic: ['Çekiç sende!', 'Teklif sende: topçuyu hemen kap', 'ÇEKİCİ İNDİR'], yazitura: ['Yazı Tura hazır!', 'Tura gelirse yarı fiyat, yazı gelirse biraz fazla', 'PARAYI AT'], tuzak: ['Fare Kapanı hazır!', 'Rakibine tuzak kur', 'TUZAK KUR'], indirim: ['İndirim hakkın duruyor!', 'Bu topçuyu %30 ucuza alabilirsin', 'İNDİRİMİ AÇ'], deger: ['Röntgen Gözü hazır!', 'Fazla ödeme: gerçek fiyatı gör', 'FİYATI GÖR'], kilit: ['Kapıyı Kilitle hazır!', 'Bir rakibi bu topçudan uzak tut', 'KİLİTLE'], sonsoz: ['Son Söz sende!', 'Süre bitince topçuyu kap', 'SON SÖZ'], goz: ['Gözüm Üstünde hazır!', 'Sıradaki topçuyu gör', 'BAK'], pisman: ['Pişman olduğun var mı?', 'Bir topçunu yarı parasına geri ver', 'GERİ VER'] };
  /* kendi kendine işleyen kartlar: bu topçuda geçerliyse söyle */
  const OTO = { simsar: (p) => p[4] > 0 && p[4] <= 23 && 'Bu genç topçu sana %15 ucuz', klav: p => p[3] === 'KL' && 'Bu kaleci sana %15 ucuz', fvav: p => p[3] === 'FV' && 'Bu forvet sana %15 ucuz', ortaav: p => (p[3] === 'DO' || p[3] === 'OO') && 'Bu orta saha sana %15 ucuz', ilkgoz: (p, L, b) => !b.kad.length && 'Alırsan +1 güç kazanır', duvarci: (p, L, b) => p[3] === 'DF' && b.kad.filter(k => k.f && P(k.p)[3] === 'DF').length < 2 && 'Bu defans sana %12 ucuz', yildiz: p => p[6] >= 85 && 'Bu yıldız sana %20 ucuz olabilir', kelepir: (p, L) => L.yari && 'Yarı fiyata döndü, sana bir de %30 indirim', sabir: (p, L, b) => bosta(b) <= 2 && 'Son boşluklar: sana %20 ucuz', gozcu: (p, L, b) => p[4] > 0 && p[4] <= 23 && (b.gencSay || 0) < 2 && 'Alırsan +1 güç kazanır', tecrube: p => p[4] >= 30 && 'Alırsan +1 güç kazanır' };
  let iz = '', sakli = '';
  const hak = b => b.k1 === 'deger' ? 'Bütün oyunda ' + b.k1n + ' hakkın kaldı' : 'Bütün oyunda yalnız 1 kez kullanabilirsin';
  setInterval(() => {
    const s = typeof S === 'function' && S(), b = s && ben(), L = s && s.lot, e = document.getElementById('kuyar');
    if (!b || !L || s.faz !== 'lot' || L.sonuc || !b.k1) { if (e) e.remove(); if (!L) iz = ''; return; }
    const t = document.querySelector('#gKartim button.kmini:not([disabled])'), p = !L.zarf && L.p != null && OYUNCULAR[L.p];
    const oto = p && L.kim.includes(benId) && OTO[b.k1] && OTO[b.k1](p, L, b), yeni = [s.no, b.k1, b.k1d || ''].join();
    if (e && (e.dataset.tus && !t)) e.remove();
    /* kullanılabilir kartın uyarısı kullanılana ya da topçu satılana kadar ekranda kalır */
    if (yeni === sakli || yeni === iz && (e || !t || document.querySelector('#gKartim .kak'))) return;
    const kurulu = b.k1d === 'kuruldu' && b.k1no === s.no;
    const m = BAS[b.k1] && t ? BAS[b.k1] : kurulu ? [KARTLAR[b.k1][1] + ' hazır ✓', 'Kartın devrede, sen teklifine bak', ''] : oto ? [KARTLAR[b.k1][1] + ' çalışıyor!', oto, ''] : null;
    if (!m) return; if (s.no % 3 !== 1 && Object.values(s.kont || {}).reduce((t, n) => t + n, 0) > 4) return; iz = yeni; if (e) e.remove();
    const k = document.createElement(m[2] ? 'button' : 'div'); k.id = 'kuyar'; if (m[2]) { k.type = 'button'; k.dataset.tus = 1; k.onclick = () => { const x = document.querySelector('#gKartim button.kmini:not([disabled])'); k.remove(); if (x) x.click(); }; } else setTimeout(() => k.remove(), 4200);
    if (m[2]) m[0] === BAS[b.k1][0] && (k.title = KARTLAR[b.k1][2]);
    const ic = document.createElement('i'), y = document.createElement('span'), b1 = document.createElement('b'), a = document.createElement('small'); ic.textContent = KARTLAR[b.k1][0]; b1.textContent = m[2] ? 'Şimdi kullanabilirsin: ' + KARTLAR[b.k1][1] : m[0];
    /* sona yaklaşırken kullanılmamış kartı daha ısrarlı hatırlat */
    const kal = Object.values(s.kont || {}).reduce((t, n) => t + n, 0);
    if (m[2] && kal <= 4) { k.classList.add('son'); b1.textContent = kal === 0 ? '🔥 Son topçu! Kullanmazsan boşa gidecek' : kal <= 2 ? '⏰ Son ' + (kal + 1) + ' topçu! Şimdi değilse ne zaman?' : '👀 Son ' + (kal + 1) + ' topçu, kartın hâlâ cebinde'; a.textContent = KARTLAR[b.k1][1] + ': ' + m[1]; } a.textContent = m[1]; y.append(b1, a); if (m[2]) y.append(Object.assign(document.createElement('u'), { textContent: hak(b) })); k.append(ic, y); if (m[2]) { const tus = document.createElement('em'); tus.textContent = m[2] + ' 👆'; const sk = document.createElement('s'); sk.textContent = 'SAKLA'; sk.title = 'Sonraki topçuya kalsın'; sk.onclick = x => { x.stopPropagation(); sakli = yeni; k.remove(); }; k.append(tus, sk); }
    document.body.append(k); try { [784, 988, 1319].forEach((f, i) => nota(f, .18, .07, 'triangle', i * .08)); } catch (x) {}
  }, 300);
  document.head.append(Object.assign(document.createElement('style'), { textContent: `#kuyar{position:fixed;left:50%;top:9vh;translate:-50% 0;z-index:60;display:flex;align-items:center;gap:14px;padding:10px 14px 10px 16px;border:3px solid #ffd45a;border-radius:22px;background:linear-gradient(120deg,#3a1a78,#14204f);color:#fff;font:inherit;text-align:left;white-space:nowrap;animation:kugir .55s cubic-bezier(.2,1.5,.4,1) both,kunabiz 1.1s ease-in-out .6s infinite}
button#kuyar{cursor:pointer}#kuyar i{font-style:normal;font-size:44px;line-height:1;animation:kusalla 1.1s ease-in-out infinite}#kuyar b{display:block;font-size:21px;color:#ffe58a}#kuyar small{display:block;font-size:16px;font-weight:700}
#kuyar em{font-style:normal;font-weight:900;font-size:18px;padding:11px 16px;border-radius:14px;background:linear-gradient(#ffe06a,#ffab14);color:#3a1d00;box-shadow:0 5px 0 #a35f00}
@keyframes kugir{from{transform:translateY(-160px) scale(.7);opacity:0}}@keyframes kunabiz{50%{box-shadow:0 0 0 7px #ffd45a44,0 0 44px #ffc93a}}@keyframes kusalla{25%{rotate:-14deg}75%{rotate:14deg}}
body:has(button#kuyar) #gKartim button.kmini{visibility:hidden}#gKartim .kak{position:relative;z-index:61;transform:scale(1.2);transform-origin:50% 0}
#kuyar u{display:block;text-decoration:none;font-size:14px;font-weight:800;color:#7ef0a8}#kuyar s{text-decoration:none;font-weight:900;font-size:16px;padding:11px 14px;border-radius:14px;border:2px solid #ffffff88;background:#ffffff14}
#kuyar.son{background:linear-gradient(120deg,#b3121f,#4a0a2c);animation:kugir .55s cubic-bezier(.2,1.5,.4,1) both,kunabiz .6s ease-in-out .6s infinite}
@media(max-width:700px){#kuyar{white-space:normal;width:94vw}}@media (prefers-reduced-motion:reduce){#kuyar,#kuyar i{animation:none}}` }));
})();

/* başlangıç kutusu: hediye kutusu sallanıp patlar, ışıklı şerit döner, sonuç sayarak gelir */
(() => {
  let son = 0;
  const yap = (t, c, y) => { const n = document.createElement(t); if (c) n.className = c; if (y != null) n.textContent = y; return n; };
  const ses = (f, sure, g, tip, gec) => { try { nota(f, sure, g, tip || 'triangle', gec || 0); } catch (q) {} };
  /* parçacık: ortadan saçılır ya da yukarıdan yağar */
  const sac = (L, n, yagmur) => { for (let k = 0; k < n; k++) { const p = yap('i', 'bkpar', L[k % L.length]), a = Math.random() * 6.283, u = 200 + Math.random() * 520, x = Math.random() * innerWidth;
    p.style.cssText = yagmur ? 'left:' + x + 'px;top:-60px' : 'left:50%;top:48%'; document.body.append(p);
    p.animate(yagmur ? [{ transform: 'none', opacity: 1 }, { transform: 'translate(' + (Math.random() * 120 - 60) + 'px,' + (innerHeight + 90) + 'px) rotate(' + (Math.random() * 600 - 300) + 'deg)', opacity: .8 }] : [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * u + 'px,' + (Math.sin(a) * u + 160) + 'px) rotate(' + (Math.random() * 720 - 360) + 'deg) scale(1.2)', opacity: 0 }],
      { duration: 1100 + Math.random() * 1200, delay: yagmur ? Math.random() * 900 : 0, fill: 'both', easing: yagmur ? 'cubic-bezier(.4,.1,.8,.8)' : 'cubic-bezier(.15,.7,.5,1)' }).onfinish = () => p.remove(); } };
  setInterval(() => {
    const s = typeof S === 'function' && S(), k = s && s.kutu, e = document.getElementById('bkutu');
    if (!k) { if (e) e.remove(); return; }
    if (k.no === son) return; son = k.no; if (e) e.remove();
    const oran = s.kasa / 500, q = k.odul[benId] || { t: 'para', v: 10 }, x = q.v, para = q.t === 'para' || q.t === 'servet', ef = kutuEfsane(q), yaz = v => (v > 0 ? '+' : '−') + M(Math.abs(v)), r30 = Math.round(30 * oran), r50 = Math.round(50 * oran), iyi = q.t !== 'para' || x > 0;
    const olcek = z => z.t === 'para' || z.t === 'servet' ? { t: z.t, v: Math.round(z.v * oran) } : z, rasgele = () => { let z; do z = kutuZar(); while (kutuEfsane(z)); return olcek(z); }, efs = n => olcek([{ t: 'servet', v: 200 }, { t: 'servet', v: 500 }, { t: 'altinkadro', v: 4 }][n % 3]);
    const d = yap('div'); d.id = 'bkutu';
    const bas = yap('h2', '', 'ŞANS KUTUSU'), alt0 = yap('small', 'bkalt', 'Açık artırma kasan belli oluyor'), kutu = yap('div', 'bkkutu');
    if (window.sandikAcilis) sandikAcilis(kutu, 1450); else kutu.append(yap('i', 'bkkapak'), yap('i', 'bkgovde'), yap('b', '', '?'));
    const pen = yap('div', 'bkpen'), serit = yap('div', 'bkser'), bant = yap('div', 'bkbant'), sonuc = yap('b', 'bkp', ''), alt = yap('p', '', ''), L = yap('div', 'bkl'), DUR = 34;
    /* efsane ödüller şeritten her seferinde geçer; bazen ibre tam yanında durur */
    const yakin = !ef && Math.random() < .35;
    let onceki = '';
    for (let i = 0; i < 40; i++) { let z; if (i === DUR) z = q; else if (i === 7) z = efs(0); else if (i === 17) z = olcek({ t: 'para', v: 100 }); else if (i === 26) z = efs(1); else if (i === DUR + 1 && yakin) z = efs(Math.floor(Math.random() * 3)); else do z = rasgele(); while (z.t + z.v === onceki); onceki = z.t + z.v; const y = kutuYazi(z), c = yap('span', y[3]); c.append(yap('i', '', y[0]), yap('b', y[1].length > 8 ? 'uzun' : '', y[1]), yap('small', '', y[2])); serit.append(c); }
    pen.append(serit, yap('u', 'bkok'), yap('u', 'bkok alt'));
    s.oy.filter(o => o.id !== benId).forEach((o, n) => { const z = k.odul[o.id] || { t: 'para', v: 0 }, y = kutuYazi(z), c = yap('span', y[3]); c.style.animationDelay = .5 + n * .25 + 's'; c.append(yap('small', '', o.ad), yap('b', '', y[0] + ' ' + y[1])); L.append(c); });
    d.append(yap('div', 'bkisin'), bas, alt0, kutu, pen, bant, sonuc, alt, L); document.body.append(d);
    /* 1) kutu sallanır, gerilim artar */
    for (let n = 0; n < 9; n++) setTimeout(() => d.isConnected && ses(180 + n * 45, .08, .09, 'square'), n * 150);
    setTimeout(() => {
      if (!d.isConnected) return;
      /* 2) kapak patlar, şerit döner */
      d.classList.add('donuyor'); try { gurultu(.35, .3, 900, 1); } catch (q) {} sac(['✨', '⭐', '🪙'], 36);
      const en = serit.firstChild.getBoundingClientRect().width, adim = serit.children[1].offsetLeft - serit.children[0].offsetLeft, yol = DUR * adim + en / 2 - pen.clientWidth / 2 + (yakin ? en * .47 : (Math.random() - .5) * en * .7), SURE = yakin || ef ? 4600 : 3200;
      serit.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(' + -yol + 'px)' }], { duration: SURE, easing: 'cubic-bezier(.08,.62,.12,1)', fill: 'forwards' });
      let once = -1; const t0 = performance.now(), tik = () => { if (!d.isConnected || performance.now() - t0 > SURE) return; const m = new DOMMatrix(getComputedStyle(serit).transform).m41, n = Math.floor((pen.clientWidth / 2 - m) / adim); if (n !== once) { once = n; ses(900 + Math.random() * 200, .03, .07, 'square'); } requestAnimationFrame(tik); }; requestAnimationFrame(tik);
      setTimeout(() => {
        if (!d.isConnected) return; const y = kutuYazi(q), c = ef ? 'altin' : y[3] === 'mor' || y[3] === 'mavi' ? 'arti' : y[3]; d.classList.add('acik', c); if (ef) d.classList.add('efsane'); serit.children[DUR].classList.add('secilen');
        bant.textContent = ef ? '👑 EFSANE ÖDÜL 👑' : q.t === 'para' && x >= Math.round(80 * oran) ? '💎 NADİR ÖDÜL' : yakin ? '😱 KIL PAYI!' : !para ? '🎁 ÖZEL ÖDÜL' : x >= r50 ? '🏆 BÜYÜK İKRAMİYE 🏆' : x >= r30 ? '🔥 SÜPER ŞANS 🔥' : x > 0 ? '🙂 FENA DEĞİL' : x <= -r30 ? '💀 FACİA 💀' : '😬 EYVAH';
        alt.textContent = (yakin ? 'Efsane ödül yanından geçti. ' : '') + (!para ? { ilk: 'İlk aldığın topçu +' + x + ' güç kazanacak', yarim: 'İlk topçuna ödediğin paranın yarısı geri gelecek', takim: 'Aldığın her topçu +' + x + ' güç kazanacak', altinkadro: 'Bütün gece aldığın her topçu +' + x + ' güç!' }[q.t] : x < 0 ? 'Kasandan gitti' : 'Kasana eklendi');
        const t1 = performance.now(), say = () => { const o = Math.min(1, (performance.now() - t1) / 650); sonuc.textContent = !para ? y[1] : yaz(o === 1 ? x : Math.round(x * o) || Math.sign(x)); if (o < 1 && d.isConnected) { ses(!iyi ? 300 - o * 150 : 500 + o * 700, .03, .05, 'square'); requestAnimationFrame(say); } }; say();
        if (!iyi) { [392, 330, 262, 196].forEach((f, i) => ses(f, .3, .1, 'sawtooth', i * .18)); try { gurultu(.45, .35, 220, .8); } catch (e_) {} sac(['💸', '🥀', '💧'], x <= -r30 ? 46 : 26, true); return; }
        const bol = c === 'altin';
        sac(ef ? ['👑', '🏆', '💎', '🪙', '✨'] : bol ? ['💰', '🪙', '💎', '💵', '✨'] : ['🪙', '✨', '💵'], ef ? 130 : bol ? 70 : 30); if (bol) sac(['💵', '🪙', '💰'], ef ? 110 : 50, true);
        (bol ? [523, 659, 784, 1047, 1319, 1568, 2093] : [523, 659, 784, 1047]).forEach((f, i) => ses(f, .3, .09, 'triangle', i * .09)); if (ef) [1047, 1319, 1568, 2093, 2637].forEach((f, i) => ses(f, .6, .11, 'triangle', .8 + i * .12));
      }, SURE + 150);
    }, 1450);
  }, 200);
  document.head.append(Object.assign(document.createElement('style'), { textContent: `#bkutu{position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.4vh;text-align:center;color:#fff;overflow:hidden;background:radial-gradient(circle at 50% 46%,#4a2aa8,#0b0824 74%);transition:background .3s;animation:bkgel .3s both}
#bkutu>*{position:relative}#bkutu .bkisin{position:absolute;left:50%;top:48%;width:220vmax;height:220vmax;margin:-110vmax;background:repeating-conic-gradient(#ffffff12 0 9deg,transparent 9deg 20deg);animation:bkdon 24s linear infinite;pointer-events:none}
#bkutu h2{margin:0;font-size:clamp(36px,8vh,82px);letter-spacing:2px;line-height:1;color:#ffe06a;text-shadow:0 5px 0 #7a3b00,0 0 34px #ffb82e}
#bkutu .bkalt{font-size:clamp(14px,2.2vh,21px);font-weight:900;opacity:.85}
#bkutu .bkkutu{width:200px;height:210px;margin-top:3vh;animation:bksallan .28s linear infinite,bkbuyu 1.45s ease-in both}
.bkkutu i{position:absolute;display:block;font-style:normal;border-radius:14px}.bkkutu .bkgovde{left:14px;right:14px;top:70px;bottom:0;background:linear-gradient(90deg,transparent 41%,#ffe06a 41% 59%,transparent 59%),linear-gradient(#ff4f8b,#a3124d);box-shadow:inset 0 -14px 0 #0003,0 18px 36px #000a}
.bkkutu .bkkapak{left:0;right:0;top:38px;height:48px;background:linear-gradient(90deg,transparent 42%,#ffe06a 42% 58%,transparent 58%),linear-gradient(#ff77a6,#d11f66);box-shadow:0 6px 0 #0003}
.bkkutu b{position:absolute;left:0;right:0;top:104px;font-size:74px;line-height:1;color:#fff;text-shadow:0 5px 0 #6b0030}
#bkutu.donuyor .bkkutu{display:none}
#bkutu .bkpen{display:none;width:min(1000px,96vw);overflow:hidden;padding:22px 0;border-radius:26px;border:5px solid #ffd45a;background:#000a;box-shadow:0 0 0 4px #7a4a00,0 0 46px #ffb82e88,inset 0 0 40px #000}
#bkutu.donuyor .bkpen{display:block;animation:bkac .5s cubic-bezier(.2,1.5,.4,1)}#bkutu .bkpen::before,#bkutu .bkpen::after{content:'';position:absolute;left:12px;right:12px;height:8px;background:radial-gradient(circle,#fff6c8 35%,transparent 40%) 0 0/28px 8px;animation:bkisik .35s steps(2) infinite}#bkutu .bkpen::before{top:5px}#bkutu .bkpen::after{bottom:5px}
#bkutu .bkser{display:flex;gap:12px;width:max-content;will-change:transform}
#bkutu .bkser span{width:170px;height:128px;display:grid;place-content:center;justify-items:center;gap:4px;border-radius:22px;border:4px solid #ffffff88;box-shadow:inset 0 10px 0 #ffffff22,inset 0 -12px 0 #00000030}
#bkutu .bkser i{font-style:normal;font-size:40px;line-height:1}#bkutu .bkser b{font-size:31px;text-shadow:0 3px 0 #0006}
#bkutu .arti{background:linear-gradient(160deg,#33d183,#0d5a35)}#bkutu .altin{background:linear-gradient(160deg,#ffe877,#d69200);color:#3a2200}#bkutu .altin b{text-shadow:0 2px 0 #fff8}#bkutu .eksi{background:linear-gradient(160deg,#ff7272,#80101c);color:#fff}
#bkutu .bkok{position:absolute;left:50%;margin-left:-17px;width:0;height:0;border:17px solid transparent;border-top:26px solid #fff;top:0;filter:drop-shadow(0 0 8px #fff);z-index:2}#bkutu .bkok.alt{top:auto;bottom:0;border-top-color:transparent;border-bottom:26px solid #fff}
#bkutu .secilen{animation:bksec .45s cubic-bezier(.2,1.8,.4,1) 3 alternate;border-color:#fff!important;box-shadow:0 0 34px #fff}
#bkutu .bkbant{min-height:1.2em;font-size:clamp(26px,5.4vh,54px);font-weight:900;line-height:1.2;opacity:0;scale:.2}
#bkutu .bkp{min-height:1em;font-size:clamp(58px,13vh,134px);line-height:1}#bkutu p{margin:0;min-height:1.3em;font-size:clamp(15px,2.5vh,23px);font-weight:900}
#bkutu .bkl{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;visibility:hidden}#bkutu .bkl span{display:grid;min-width:150px;border-radius:18px;padding:7px 16px;border:3px solid #ffffff66}#bkutu .bkl small{font-size:13px;font-weight:800;opacity:.9}#bkutu .bkl b{font-size:22px}
#bkutu.acik .bkbant{opacity:1;scale:1;transition:scale .55s cubic-bezier(.2,2,.4,1),opacity .2s;animation:bknabiz .7s ease-in-out .6s infinite alternate}#bkutu.acik .bkl{visibility:visible}#bkutu.acik .bkl span{animation:bkac .45s cubic-bezier(.2,1.6,.4,1) both}#bkutu.acik .bkalt{visibility:hidden}
#bkutu.arti .bkp,#bkutu.arti .bkbant{color:#8dffba;text-shadow:0 6px 0 #0b4a2c,0 0 44px #3df28e}#bkutu.altin .bkp,#bkutu.altin .bkbant{color:#ffe06a;text-shadow:0 6px 0 #7a4a00,0 0 70px #ffc93a}
#bkutu.arti{background:radial-gradient(circle at 50% 46%,#12875a,#04190f 74%)}#bkutu.altin{background:radial-gradient(circle at 50% 46%,#b88400,#1c1000 74%)}#bkutu.altin .bkisin{animation-duration:6s;background:repeating-conic-gradient(#ffe06a33 0 9deg,transparent 9deg 20deg)}
#bkutu.eksi{background:radial-gradient(circle at 50% 46%,#a3172a,#170207 74%);animation:bkkotu .45s 3}#bkutu.eksi .bkp,#bkutu.eksi .bkbant{color:#ff9a9a;text-shadow:0 6px 0 #4a0007,0 0 40px #ff3b3b}#bkutu.eksi .bkisin{animation-play-state:paused;opacity:.4}
.bkpar{position:fixed;z-index:10001;font-style:normal;font-size:34px;pointer-events:none}
@media(max-height:680px){#bkutu{gap:.6vh}#bkutu .bkpen{padding:14px 0}#bkutu .bkser span{height:104px}}
@keyframes bkgel{from{opacity:0}}@keyframes bkdon{to{rotate:360deg}}@keyframes bksallan{25%{translate:-7px 0;rotate:-4deg}75%{translate:7px 0;rotate:4deg}}@keyframes bkbuyu{from{scale:.75}to{scale:1.25}}@keyframes bkac{from{opacity:0;scale:.3}}@keyframes bkisik{50%{opacity:.25}}@keyframes bksec{to{scale:1.12}}@keyframes bknabiz{to{transform:scale(1.07)}}@keyframes bkkotu{20%{translate:-20px 0}45%{translate:18px 0}70%{translate:-10px 0}}
@media (prefers-reduced-motion:reduce){#bkutu,#bkutu *{animation:none!important}}` }));
})();

/* oyun planı ekranı: ekranı dolduran büyük taktik kartları */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
@media(min-width:960px) and (min-height:600px){
.plan{width:min(1600px,97vw)!important;max-width:none!important;gap:1.1vh!important;padding:1vh 0!important;position:relative;left:50%;translate:-50% 0;align-self:flex-start;min-height:0!important;height:calc(100dvh - 24px)}
.plan h2{font-size:clamp(30px,5.4vh,56px)!important;color:#ffe58a;text-shadow:0 4px 0 #3b1a00,0 0 30px #ffb82e88;line-height:1}
.plan>.planalt:first-of-type{font-size:clamp(14px,2vh,20px);margin:0!important}.plan .sorsn{position:absolute;right:8px;top:1vh;font-size:clamp(22px,3.6vh,38px)!important;background:#0009;border:3px solid #ffd45a;border-radius:99px;padding:4px 18px;opacity:1!important}
.plan .plantk{flex:1 1 0;min-height:0;grid-template-rows:repeat(2,minmax(0,1fr));gap:1.6vh 1.2vw!important}
.plan .tkb{--c:#ff8a50;min-height:0;overflow:hidden;padding:0 0 1vh!important;gap:.6vh!important;border:3px solid color-mix(in srgb,var(--c) 75%,transparent)!important;border-radius:26px!important;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 22%,#101c3a),#0b1228 75%)!important;color:#fff!important;box-shadow:0 10px 26px #0008!important;animation:plgel .5s cubic-bezier(.2,1.3,.4,1) backwards}
.plan .tkb:nth-child(2){animation-delay:.06s}.plan .tkb:nth-child(3){animation-delay:.12s}.plan .tkb:nth-child(4){animation-delay:.18s}.plan .tkb:nth-child(5){animation-delay:.24s}.plan .tkb:nth-child(6){animation-delay:.3s}
.plan .tkb[data-g="Dengeli"]{--c:#ffd23f}.plan .tkb[data-g="Savunma"]{--c:#4fc3ff}
.plan .tkb .tku{padding:.8vh 16px;background:linear-gradient(90deg,var(--c),color-mix(in srgb,var(--c) 45%,#101c3a));color:#14100a}
.plan .tkb .tku b{font-size:clamp(20px,3.2vh,34px)!important;color:#fff;text-shadow:0 2px 4px #000a}.plan .tkb .tku em{font-size:clamp(11px,1.6vh,15px);background:#0008!important;color:#fff}
.plan .tkb .tksaha{flex:1 1 0;min-height:0;height:auto!important;width:calc(100% - 24px)!important;background:repeating-linear-gradient(#2fae62 0 16.6%,#279552 16.6% 33.3%)!important;box-shadow:inset 0 0 0 3px #ffffff66,inset 0 0 40px #0006}
.plan .tkb .tksaha s{width:clamp(14px,2.4vh,24px)!important;height:clamp(14px,2.4vh,24px)!important;margin:calc(clamp(14px,2.4vh,24px) / -2)!important;border:3px solid #fff!important;box-shadow:0 3px 6px #0008}
.plan .tkb small{font-size:clamp(13px,2vh,20px)!important;font-weight:800;opacity:.9}
.plan .tkb .tkar,.plan .tkb .tkek{width:calc(100% - 24px)!important;font-size:clamp(14px,2.2vh,22px)!important;padding:.5vh 10px .5vh 6px!important}
.plan .tkb .tkar i,.plan .tkb .tkek i{width:clamp(22px,3.2vh,32px)!important;height:clamp(22px,3.2vh,32px)!important;font-size:clamp(20px,3vh,28px)!important}
.plan .planez{width:calc(100% - 24px)!important;display:flex!important;margin-top:0!important}.plan .planez span{font-size:clamp(11px,1.7vh,16px)!important;padding:.5vh 8px!important}
.plan .tkb:hover{transform:translateY(-6px) scale(1.015)!important;box-shadow:0 18px 40px #000a,0 0 34px color-mix(in srgb,var(--c) 60%,transparent)!important}
.plan .tkb[aria-pressed=true]{border-color:#fff!important;border-width:4px!important;transform:translateY(-4px) scale(1.03)!important;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 55%,#101c3a),#16224a 80%)!important;box-shadow:0 0 0 5px var(--c),0 0 50px var(--c)!important;z-index:2}
.plan .plantk:has([aria-pressed=true]) .tkb[aria-pressed=false]{filter:saturate(.75) brightness(.82)}
.plan .tkb[aria-pressed=true]::after{content:'✓ SEÇTİN';position:absolute;right:8px;top:calc(clamp(20px,3.2vh,34px) + 2.2vh);background:#fff;color:#14100a;font-weight:900;font-size:13px;padding:2px 10px;border-radius:99px;box-shadow:0 4px 10px #0008;rotate:6deg;z-index:3}
.plan .tkb{position:relative}
.plan>.planalt:not(:first-of-type){font-size:clamp(13px,1.8vh,17px);margin:0!important}
.plan .planok{font-size:clamp(20px,3vh,30px)!important;padding:1.2vh 60px!important;border-radius:99px!important;background:linear-gradient(#ffe06a,#ffab14)!important;color:#3a1d00!important;box-shadow:0 6px 0 #a35f00,0 0 30px #ffc93a88!important}
.plan .plankim{font-size:13px}
}
@keyframes plgel{from{opacity:0;transform:translateY(60px) scale(.85)}}
@media (prefers-reduced-motion:reduce){.plan .tkb{animation:none!important}}` }));
document.head.append(Object.assign(document.createElement('style'), { textContent: `
@media(min-width:960px) and (min-height:600px){
.plan{width:100%!important;max-width:1600px!important;left:auto!important;translate:none!important;margin:0 auto!important;box-sizing:border-box;padding:1vh 8px!important}
.plan .tkb{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto minmax(72px,1fr) auto auto auto;align-content:stretch;justify-items:center;column-gap:8px!important;padding:0 0 1vh!important}
.plan .tkb>.tku,.plan .tkb>.tksaha,.plan .tkb>small,.plan .tkb>.planez{grid-column:1/-1}
.plan .tkb .tksaha{height:100%!important;min-height:72px}.plan .tkb .tku{box-sizing:border-box}
.plan .tkb .tkar,.plan .tkb .tkek{box-sizing:border-box;align-self:stretch;width:calc(100% - 12px)!important;justify-self:end;font-size:clamp(13px,1.9vh,19px)!important;line-height:1.15}.plan .tkb .tkek{justify-self:start}
.plan .tkb small{color:#fff!important}
}` }));

/* açıklayıcı uzun cümleler için: artı ve eksi alt alta, tam genişlikte */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
@media(min-width:960px) and (min-height:600px){
.plan .tkb{grid-template-rows:auto minmax(48px,1fr) auto auto auto auto!important;row-gap:.5vh!important}
.plan .tkb .tkar,.plan .tkb .tkek{grid-column:1/-1;justify-self:center!important;width:calc(100% - 20px)!important;font-size:clamp(14px,2vh,20px)!important}
.plan .tkb .tksaha{min-height:48px}
.plan .tkb small{font-size:clamp(13px,1.9vh,18px)!important;line-height:1.15;padding:0 8px;text-wrap:balance}
.plan .planez span{font-size:clamp(11px,1.6vh,15px)!important;line-height:1.15;text-wrap:balance}
}` }));
document.head.append(Object.assign(document.createElement('style'), { textContent: '@media(min-width:960px) and (min-height:600px){.plan{height:calc(100dvh - 44px)!important}}' }));

/* artan para tablosu: kimin parası kaldı, kaç topçusu güçlendi, puanı kaçtan kaça çıktı */
(() => {
  let son = 0;
  const yap = (t, c, y) => { const n = document.createElement(t); if (c) n.className = c; if (y != null) n.textContent = y; return n; };
  setInterval(() => {
    const s = typeof S === 'function' && S(), a = s && s.artan, e = document.getElementById('artan');
    if (!a) { if (e) e.remove(); return; }
    if (a.no === son) return; son = a.no; if (e) e.remove();
    const d = yap('div'); d.id = 'artan'; d.append(yap('h2', '', '💪 Kalan para güce döndü'));
    a.L.forEach((q, i) => {
      const r = yap('div', 'ars' + (q.id === benId ? ' ben' : '')), art = q.sonra - q.once, puan = yap('b', 'arp', q.once), ne = [q.n ? '💪 ' + q.n + ' topçu +1' : '', q.kum > 0 ? '🐷 +' + q.kum : ''].filter(Boolean).join('  ');
      r.style.animationDelay = i * .25 + 's'; r.append(yap('span', 'ara', q.id === benId ? q.ad + ' (sen)' : q.ad), yap('span', 'arm', '💰 ' + M(q.para) + ' kaldı'), yap('span', 'arn', ne || 'ek güç yok'), puan, yap('em', art > 0 ? '' : 'yok', art > 0 ? '+' + art : '0')); d.append(r);
      if (art > 0) setTimeout(() => { if (!d.isConnected) return; const t0 = performance.now(), say = () => { const o = Math.min(1, (performance.now() - t0) / 1100); puan.textContent = Math.round(q.once + art * o); if (o < 1 && d.isConnected) requestAnimationFrame(say); }; say(); r.classList.add('art'); try { [523, 784, 1047].forEach((f, n) => nota(f, .2, .07, 'triangle', n * .08)); } catch (x) {} }, 1400 + i * 650);
    });
    document.body.append(d);
  }, 200);
  document.head.append(Object.assign(document.createElement('style'), { textContent: `#artan{position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.4vh;padding:0 2vw;color:#fff;background:radial-gradient(circle at 50% 30%,#1c5a8a,#07101f 75%)}
#artan h2{margin:0 0 1vh;font-size:clamp(30px,6.4vh,62px);color:#ffe06a;text-shadow:0 5px 0 #6b3a00;text-align:center}
.ars{display:grid;grid-template-columns:1.3fr 1.2fr 1.2fr .7fr .7fr;align-items:center;gap:12px;width:min(1100px,96vw);padding:1.2vh 22px;border-radius:22px;background:#ffffff17;border:3px solid #ffffff2e;font-weight:900;font-size:clamp(14px,2.8vh,26px);animation:argel .45s cubic-bezier(.2,1.4,.4,1) both}
.ars.ben{border-color:#ffd45a;background:#ffd45a26}.ars .arp{font-size:clamp(26px,6vh,58px);text-align:right}.ars em{font-style:normal;font-size:clamp(22px,4.6vh,44px);color:#8dffba;opacity:0;scale:.2}.ars em.yok{color:#ffffff66}
.ars.art em,.ars em.yok{opacity:1;scale:1;transition:scale .5s cubic-bezier(.2,2.2,.4,1),opacity .2s}.ars.art{box-shadow:0 0 30px #3df28e66}
@keyframes argel{from{opacity:0;transform:translateX(-60px)}}
@media(max-width:700px){.ars{grid-template-columns:1fr 1fr;gap:4px}}
@media (prefers-reduced-motion:reduce){.ars{animation:none}}` }));
})();

/* açık artırmada hep görünen not: kasada kalan para güce döner */
(() => {
  setInterval(() => {
    const s = typeof S === 'function' && S(), b = s && ben(); let e = document.getElementById('kpara');
    if (!b || s.faz !== 'lot' && s.faz !== 'satildi' || parasiz(s.mod) || s.oy.length < 2) { if (e) e.remove(); return; }
    const birim = Math.round(s.kasa * .06), n = takviyeSay(b, s.oy), yazi = 'Kasada kalan her ' + M(birim) + ' = 1 topçuna +1 güç' + (n ? '|Şimdi bitse ' + n + ' topçun güçlenir' : '');
    const k = document.getElementById('gKasa'); if (!k) return; if (!e) { e = document.createElement('div'); e.id = 'kpara'; } if (e.parentNode !== k) k.append(e);
    if (e.dataset.y !== yazi) { e.dataset.y = yazi; const bas = document.createElement('b'); bas.textContent = '💰 Para artıran kazanır'; e.replaceChildren(bas, ...yazi.split('|').map(t => Object.assign(document.createElement('span'), { textContent: t }))); }
  }, 300);
  document.head.append(Object.assign(document.createElement('style'), { textContent: '#gKasa .cubuk{display:none!important}#gKasa:has(#kpara) #gKasaAlt{display:none}#kpara{grid-column:1/-1;flex-basis:100%;box-sizing:border-box;margin-top:2px;padding:4px 8px;border-radius:12px;text-align:center;font-weight:900;font-size:12.5px;line-height:1.2;color:#04301a;background:linear-gradient(#8dffba,#35d98a);}' }));
})();

/* lüks vergisi: topçu kartının üstünde, fiyatla birlikte güncellenen uyarı */
(() => {
  setInterval(() => {
    const s = typeof S === 'function' && S(), L = s && s.lot, b = s && ben(), k = document.getElementById('gKart'); let e = document.getElementById('kvergi');
    if (!b || !k || !k.offsetWidth || s.faz !== 'lot' || !L || kapali(s)) { if (e) e.remove(); return; }
    const sinir = Math.round(s.kasa * .4), f = L.lider ? L.fiyat : (L.acilis || L.fiyat || 0), v = bedel(f) - f, muaf = b.h1 === 'vergi';
    if (!e) { e = document.createElement('div'); e.id = 'kvergi'; document.getElementById('gKasa').append(e); }
    const yazi = v > 0 ? (muaf ? '🌴 Vergi Cenneti: ' + M(v) + ' vergi ödemezsin' : '🧾 LÜKS VERGİSİ +' + M(v) + ' · toplam ' + M(bedel(f))) : (muaf ? '🌴 Vergi Cenneti: vergi ödemezsin' : '🧾 VERGİ: ' + M(sinir) + ' üstü teklife %10 ek ödersin');
    if (e.textContent !== yazi) e.textContent = yazi;
    e.className = v > 0 && !muaf ? 'var' : '';

  }, 200);
  document.head.append(Object.assign(document.createElement('style'), { textContent: '#kvergi{position:fixed;z-index:29;translate:-50% -50%;width:max-content;box-sizing:border-box;padding:4px 12px;border-radius:99px;text-align:center;font-weight:900;font-size:13px;line-height:1.25;color:#3a2900;background:#ffe9a6;border:2px solid #b57a12;pointer-events:none}#kvergi.var{font-size:17px;border-radius:14px;color:#fff;background:linear-gradient(#ff5a4a,#b81e14);border:3px solid #fff;box-shadow:0 0 22px #ff5a4a;animation:kvat .5s cubic-bezier(.2,2,.4,1)}@keyframes kvat{from{scale:1.5}}' }));
})();


/* kartların sol altta hep durur: adı okunur, kullanılabiliyorsa düğmesi yanar */
(() => {
  const el_ = (t, c, y) => { const e = document.createElement(t); if (c) e.className = c; if (y != null) e.textContent = y; return e; };
  let iz = '';
  setInterval(() => {
    const s = typeof S === 'function' && S(), b = s && ben(); let K = document.getElementById('kartraf');
    const gor = b && (b.k1 || b.h1) && ['lot', 'satildi'].includes(s.faz) && innerWidth >= 960 && document.getElementById('eOyun').classList.contains('on');
    if (!gor) { if (K) K.remove(); iz = ''; return; }
    const t = document.querySelector('#gKartim button.kmini:not([disabled])'), yeni = [b.k1, b.k1d, b.k1n, b.h1, !!t].join();
    if (K && yeni === iz) return; iz = yeni;
    if (!K) { K = el_('div'); K.id = 'kartraf'; document.body.append(K); }
    K.textContent = '';
    [b.k1, b.h1].forEach((k, n) => {
      const q = k && KARTLAR[k]; if (!q) return;
      const d = el_('div', 'krf' + (!n && t ? ' hazir' : '') + (!n && b.k1d === 'bitti' ? ' bitti' : '')), y = el_('span'); d.title = q[2];
      y.append(el_('b', '', q[1]), el_('small', '', q[2])); d.append(el_('i', '', q[0]), y);
      if (n) d.append(el_('em', '', 'hep açık'));
      else if (t) { const u = el_('button', '', 'KULLAN'); u.type = 'button'; u.onclick = () => { document.getElementById('kuyar')?.remove(); document.querySelector('#gKartim button.kmini:not([disabled])')?.click(); }; d.append(u); }
      else d.append(el_('em', '', b.k1d === 'bitti' ? 'kullanıldı' : b.k1d === 'kuruldu' ? 'devrede ✓' : 'sırası gelince'));
      K.append(d);
    });
  }, 300);
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
#kartraf{position:fixed;left:44px;bottom:8px;z-index:45;width:370px;display:flex;flex-direction:column;gap:6px}
.krf{display:flex;align-items:center;gap:8px;height:52px;box-sizing:border-box;padding:4px 8px;border-radius:15px;background:linear-gradient(120deg,#2b1d63,#131c48);border:2px solid #8f7bd8;color:#fff;box-shadow:0 6px 14px #0009}
.krf i{font-style:normal;font-size:28px;line-height:1}.krf span{flex:1;min-width:0;display:grid}.krf b{font:900 17px/1.15 var(--m-fb,Nunito),sans-serif;color:#ffe58a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.krf small{font:700 11.5px/1.2 Nunito,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.9}
.krf em{font-style:normal;font:900 11px Nunito,sans-serif;padding:4px 8px;border-radius:99px;background:#ffffff1f;white-space:nowrap}
.krf button{border:0;border-radius:12px;padding:9px 14px;font:900 16px var(--m-fb,Nunito),sans-serif;color:#3a1d00;background:linear-gradient(#ffe06a,#ffab14);box-shadow:0 4px 0 #a35f00;cursor:pointer}
.krf.hazir{border-color:#ffd45a;animation:krfyan 1s ease-in-out infinite alternate}.krf.bitti{opacity:.45}@keyframes krfyan{to{box-shadow:0 0 0 3px #ffd45a66,0 0 22px #ffc93a}}
@media(min-width:960px){body:has(#kartraf) #gKartim button.kmini{display:none}}@media(prefers-reduced-motion:reduce){.krf{animation:none!important}}` }));
})();
