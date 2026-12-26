/* Kasadaki 3D hazine sandığı (dolar dolu): para harcandıkça desteler havaya uçup eksilir. */
'use strict';
{
  const EN = 36;
  let R = null, sahne, kamera, grup, desteler = [], tuval, gorunen = -1, son = 0;
  function yuzey(ciz, w = 128, h = 64) { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); return new THREE.CanvasTexture(c); }
  function govde(grup, aci = -1.85) {
    const tahta = new THREE.MeshLambertMaterial({ color: 0x9a5524, side: THREE.DoubleSide }), altin = new THREE.MeshLambertMaterial({ color: 0xffcf3a, emissive: 0x5a3f00 }), koyu = new THREE.MeshLambertMaterial({ color: 0x4a2408 }), ic = new THREE.MeshLambertMaterial({ color: 0x5c1c10 });
    const kutu = (w, h, d, m, x, y, z, ana = grup) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); ana.add(o); return o; };
    kutu(3.4, .16, 2.2, ic, 0, -.3, 0); kutu(3.56, 1.05, .14, tahta, 0, .14, 1.15); kutu(3.56, 1.05, .14, tahta, 0, .14, -1.15); kutu(.14, 1.05, 2.2, tahta, -1.72, .14, 0); kutu(.14, 1.05, 2.2, tahta, 1.72, .14, 0);
    [.14, -.16].forEach(y => kutu(3.58, .03, .02, koyu, 0, y, 1.23));                                  // tahta araları
    for (const y of [.66, -.34]) { kutu(3.7, .13, .2, altin, 0, y, 1.17); kutu(3.7, .13, .2, altin, 0, y, -1.17); kutu(.2, .13, 2.3, altin, -1.74, y, 0); kutu(.2, .13, 2.3, altin, 1.74, y, 0); }
    for (const x of [-1.74, -1.05, 1.05, 1.74]) kutu(.22, 1.06, .08, altin, x, .14, 1.23);
    kutu(.56, .56, .1, altin, 0, .46, 1.28); kutu(.1, .2, .04, koyu, 0, .42, 1.34);                    // kilit
    const kapak = new THREE.Group(); kapak.position.set(0, .7, -1.18); kapak.rotation.x = aci; grup.add(kapak);
    const kubbe = (r, boy, m, x) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, boy, 24, 1, x !== 0, 0, Math.PI), m); o.rotation.z = Math.PI / 2; o.position.set(x, 0, 1.18); kapak.add(o); };
    kubbe(1.18, 3.56, tahta, 0); const bantM = altin.clone(); bantM.side = THREE.DoubleSide; [-1.72, -1.05, 1.05, 1.72].forEach(x => kubbe(1.205, .2, bantM, x));
    return kapak;
  }
  /* oyun başındaki şans kutusu: sandık sallanır, sonunda kapağı açılır */
  window.sandikAcilis = (kap, sure) => {
    let r; try { r = new THREE.WebGLRenderer({ alpha: true, antialias: true }); } catch (e) { return; }
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(360, 320); kap.append(r.domElement);
    const sh = new THREE.Scene(), km = new THREE.PerspectiveCamera(32, 360 / 320, .1, 50), g = new THREE.Group(); km.position.set(0, 4.6, 9.5); km.lookAt(0, .9, 0); sh.add(g, new THREE.HemisphereLight(0xffffff, 0x40301c, .95));
    const l = new THREE.DirectionalLight(0xfff0cc, .7); l.position.set(3, 6, 4); sh.add(l); const isik = new THREE.PointLight(0xffd45a, 0, 9); isik.position.set(0, 1.2, 0); g.add(isik);
    const kapak = govde(g, 0), t0 = performance.now();
    const don = t => { const w = (t - t0) / sure; if (!r.domElement.isConnected && w > .2 || w > 1.6) { r.dispose(); r.forceContextLoss(); return; } const k = Math.max(0, Math.min(1, (w - .72) / .28));
      g.rotation.y = -.45 + w * .9; g.rotation.z = Math.sin(t / 38) * .09 * Math.min(1, w * 1.4) * (1 - k); g.position.y = Math.abs(Math.sin(t / 90)) * .18 * (1 - k); kapak.rotation.x = -1.85 * k; isik.intensity = k * 4; g.scale.setScalar(.85 + Math.min(1, w) * .25); r.render(sh, km); requestAnimationFrame(don); };
    requestAnimationFrame(don);
  };
  function kur() {
    R = new THREE.WebGLRenderer({ alpha: true, antialias: true }); R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); R.setSize(172, 144); tuval = R.domElement; tuval.className = 'canta3';
    sahne = new THREE.Scene(); kamera = new THREE.PerspectiveCamera(30, 172 / 144, .1, 50); kamera.position.set(0, 6, 8); kamera.lookAt(0, .95, -.2);
    sahne.add(new THREE.HemisphereLight(0xffffff, 0x40301c, .95)); const g = new THREE.DirectionalLight(0xfff0cc, .7); g.position.set(3, 6, 4); sahne.add(g);
    grup = new THREE.Group(); sahne.add(grup);
    govde(grup);
    const ust = yuzey((c, w, h) => { c.fillStyle = '#6fd68a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#146c33'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#e4ffe9'; c.beginPath(); c.arc(w / 2, h / 2, 22, 0, 7); c.fill(); c.fillStyle = '#0f5c2a'; c.font = '900 34px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', w / 2, h / 2 + 2); });
    const yan = new THREE.MeshLambertMaterial({ color: 0x3f9c5a }), yuz = new THREE.MeshLambertMaterial({ map: ust }), bant = new THREE.MeshLambertMaterial({ color: 0xfff3d0 }), geo = new THREE.BoxGeometry(.74, .19, .5), bg = new THREE.BoxGeometry(.13, .2, .52);
    for (let i = 0; i < EN; i++) {   // 4 sütun x 3 sıra, üst üste 3 kat
      const d = new THREE.Group(); d.add(new THREE.Mesh(geo, [yan, yan, yuz, yan, yan, yan]), new THREE.Mesh(bg, bant));
      const k = Math.floor(i / 12), s = i % 12; d.position.set(-1.2 + (s % 4) * .8 + (Math.random() - .5) * .05, .06 + k * .29, -.66 + Math.floor(s / 4) * .66); d.rotation.y = (Math.random() - .5) * .16;
      d.userData = { y: d.position.y, ry: d.rotation.y, t: 0 }; grup.add(d); desteler.push(d);
    }
  }
  function ayarla(n) {
    if (n === gorunen) return;
    desteler.forEach((d, i) => { const var_ = i < n; if (gorunen < 0) d.visible = var_; else if (var_ && !d.visible) { d.visible = true; d.userData.t = -1; d.userData.bas = performance.now() + (i % 8) * 35; } else if (!var_ && d.visible && !d.userData.t) { d.userData.t = 1; d.userData.bas = performance.now() + ((EN - i) % 8) * 45; } });
    gorunen = n;
  }
  function ciz(t) {
    requestAnimationFrame(ciz);
    if (!tuval.isConnected || !tuval.offsetParent && !tuval.getClientRects().length || document.hidden) return; const oynuyor = desteler.some(d => d.userData.t); if (t - son < (oynuyor ? 33 : 80)) return; son = t; if (document.querySelector('.mg, #bkutu')) return;
    grup.rotation.y = Math.sin(t / 1400) * .22;
    for (const d of desteler) {
      const u = d.userData; if (!u.t) continue; const w = Math.max(0, Math.min(1, (t - u.bas) / 700));
      if (u.t > 0) { d.position.y = u.y + w * 3.2; d.rotation.y = u.ry + w * 5; d.rotation.z = w * 2; d.scale.setScalar(1 - w * .7); if (w >= 1) { d.visible = false; u.t = 0; d.position.y = u.y; d.rotation.set(0, u.ry, 0); d.scale.setScalar(1); } }
      else { d.position.y = u.y + (1 - w) * 2.4; if (w >= 1) u.t = 0; }
    }
    R.render(sahne, kamera);
  }
  setInterval(() => {
    const K = document.getElementById('gKasa'), s = typeof S === 'function' && S(), b = s && ben(); if (!K || K.hidden || !b || !window.THREE || innerWidth < 960) return;
    try { if (!R) { kur(); requestAnimationFrame(ciz); } } catch (e) { return; }
    if (tuval.parentNode !== K) K.append(tuval);
    const d = document.getElementById('kdok'); if (d && innerHeight >= 760) { const alt = Math.round(innerHeight - K.getBoundingClientRect().top + 6) + 'px'; if (d.style.bottom !== alt) { d.style.setProperty('top', 'auto', 'important'); d.style.setProperty('bottom', alt, 'important'); } }
    ayarla(Math.max(b.para > 0 ? 1 : 0, Math.min(EN, Math.round(EN * b.para / ((s.kasa || 500) * 1.1)))));
  }, 250);
  document.head.append(Object.assign(document.createElement('style'), { textContent: `@media(min-width:960px){
#eOyun#eOyun#eOyun #gKasa{display:grid!important;grid-template-columns:128px minmax(0,1fr);grid-template-rows:auto auto auto auto;align-content:end;align-items:center;column-gap:6px;row-gap:5px;height:auto;padding:8px 10px 10px}
#eOyun#eOyun#eOyun #gKasa>.para{grid-column:2;grid-row:1;justify-self:center!important;margin:0!important;font-size:46px}
#eOyun#eOyun#eOyun #gKasa>#gKasaAlt{grid-column:2;grid-row:2;font-size:15px}
.canta3{grid-column:1;grid-row:1/3;width:134px!important;height:112px!important;justify-self:center;filter:drop-shadow(0 8px 8px #000a);pointer-events:none}
#eOyun#eOyun#eOyun #gKasa>#kpara{grid-column:1/-1;grid-row:3;padding:8px 6px;border-radius:16px;border:3px solid #fff}
#kpara#kpara b{font-size:25px}#kpara#kpara span{font-size:13.5px}
#eOyun#eOyun#eOyun #gKasa>#kvergi{grid-column:1/-1;grid-row:4;position:static!important;translate:none!important;width:auto;margin:0;padding:6px 8px;border-radius:14px;font-size:18px;line-height:1.15;color:#3a2000;background:linear-gradient(#ffe9a6,#ffcf5a);border:3px solid #fff}
#eOyun#eOyun#eOyun #gKasa>#kvergi.var{color:#fff;background:linear-gradient(#ff5a4a,#b81e14);font-size:19px}
#eOyun#eOyun#eOyun #gKasa .canta,#eOyun#eOyun#eOyun #gKasa .tomar,#eOyun#eOyun#eOyun #gKasa .cubuk{display:none!important}
}
@media(min-width:960px) and (min-height:760px){}` }));
}
/* sağ sütun sığsın: rakip kutuları kısa, pazarda kalan tek sıra */
document.head.append(Object.assign(document.createElement('style'), { textContent: `@media(min-width:960px) and (min-height:760px){
#kdok#kdok #msy{flex-wrap:nowrap!important;gap:4px!important;justify-content:flex-end}#kdok#kdok #msy>*:not(.su):not(span){display:none}#kdok#kdok #msy .su{padding:4px 7px!important;font-size:12px!important;white-space:nowrap}
}` }));
/* şans kutusu: 3D sandık, derinlikli şerit, yeni ödül renkleri */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
#bkutu .bkkutu{width:360px;height:320px;margin-top:0;animation:none}#bkutu .bkkutu canvas{filter:drop-shadow(0 22px 18px #000b)}
#bkutu .bkpen{perspective:700px;padding:30px 0}#bkutu .bkser span{height:146px;position:relative;box-shadow:inset 0 12px 0 #ffffff33,inset 0 -16px 0 #00000038,0 10px 0 #0007,0 16px 18px #0009}
#bkutu .bkser small{font-size:14px;font-weight:900;text-shadow:0 1px 3px #0008}#bkutu .bkser b.uzun{font-size:22px}
#bkutu .mor{background:linear-gradient(160deg,#b57bff,#4a1f8f)}#bkutu .mavi{background:linear-gradient(160deg,#4fc3f7,#0f4a7a)}
#bkutu .efsane{background:linear-gradient(115deg,#ff4d6d,#ffb300 30%,#fff3a0 46%,#38e8c0 66%,#7b5cff);background-size:250% 100%;animation:bkefs 1.1s linear infinite;border-color:#fff;color:#2a0f3a;box-shadow:0 0 30px #ffd45a,inset 0 12px 0 #ffffff55}#bkutu .efsane small,#bkutu .bkser .efsane small{text-shadow:none}#bkutu .efsane b{text-shadow:0 2px 0 #fff9}
#bkutu.efsane{background:radial-gradient(circle at 50% 46%,#ff9d00,#3a0b5c 62%,#0b0420)}#bkutu.efsane .bkl span.efsane{animation:bkefs 1.1s linear infinite}
@keyframes bkefs{to{background-position:-250% 0}}@media(max-height:700px){#bkutu .bkkutu{width:260px;height:230px}#bkutu .bkkutu canvas{width:260px!important;height:230px!important}}` }));
