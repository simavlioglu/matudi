/* Maç sonu töreni 3D: maçtaki topçu modelleri, altın kupa, ışıklar, konfeti. Kurulamazsa eski tören açılır. */
{
  const eski = toren;
  toren = function (s) {
    try { if (!window.THREE || !window.SAHA || !SAHA.fig || !SAHA.kolU) return eski(s); return toren3d(s); } catch (e) { console.error(e); return eski(s); }
  };
  function toren3d(s) {
    const T = THREE, kutu = el('div', 'tor3'), cv = document.createElement('canvas'), ad = el('div', 'tor3ad'); kutu.append(cv, ad);
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
    const sc = new T.Scene(), kam = new T.PerspectiveCamera(30, 2, .1, 80); sc.add(new T.HemisphereLight('#dfe8ff', '#3a2c55', .75)); const gn = new T.DirectionalLight('#ffe6bd', 1.3); gn.position.set(-4, 8, 9); sc.add(gn); const ark = new T.DirectionalLight('#8fb4ff', .9); ark.position.set(5, 5, -7); sc.add(ark);
    const yazi = (w, h, ciz) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d')); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; };
    const renk = id => typeof takimRenk === 'function' ? takimRenk(id) : '#1fb6a6';
    const yildiz = o => o.kad.map(x => P(x.p)).filter(q => q[3] !== 'KL').sort((a, b) => ikonik(b) - ikonik(a) || b[6] - a[6]);
    const F = [], Y = [], B = [{ x: 0, h: 1.25, renk: '#f2b62e', g: 1.6 }, { x: -2.6, h: .8, renk: '#b9c6d1', g: .9 }, { x: 2.6, h: .55, renk: '#c2804f', g: .3 }];
    const koy = (p, r, x, y, z, ebeveyn) => { const f = SAHA.fig({ p, no: 10 - F.length }, r, false, false), w = new T.Group(); w.position.set(x, y, z); w.add(f.kok); f.takim = 0; f.yuva = F.length; f.golge.visible = false; ebeveyn.add(w); f.w = w; F.push(f); return f; };
    s.tablo.slice(0, 3).forEach((r, i) => {
      const o = s.oy.find(q => q.id === r.id), b = B[i], g = new T.Group(); g.position.x = b.x; sc.add(g); Y.push(g); g.userData = { g: b.g, h: b.h };
      const on = yazi(256, 256, x => { const q = x.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#fff'); q.addColorStop(.12, b.renk); q.addColorStop(1, '#2a1d10'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '900 ' + (i ? 110 : 90) + 'px system-ui'; x.fillText(String(i + 1), 128, i ? 140 : 105); x.font = '800 32px system-ui'; x.fillText(o.ad.slice(0, 14), 128, i ? 200 : 160); });
      const yan = new T.MeshStandardMaterial({ color: b.renk, metalness: .5, roughness: .35 }), kup = new T.Mesh(new T.BoxGeometry(2.3, b.h, 1.6), [yan, yan, new T.MeshStandardMaterial({ color: '#fff4cf', metalness: .3, roughness: .3, emissive: b.renk, emissiveIntensity: .25 }), yan, new T.MeshBasicMaterial({ map: on }), yan]); kup.position.y = b.h / 2; g.add(kup);
      const p = yildiz(o); if (p[0]) { const f = koy(p[0], renk(o.id), 0, b.h, 0, g); f.sira = i; }
      if (!i) [[-1.05, p[1]], [1.05, p[2]]].forEach(([dx, q]) => { if (q) { const f = koy(q, renk(o.id), dx * 3.9, 0, .9, sc); f.yan = dx; } });
      if (!i) ad.append(el('small', '', 'ŞAMPİYON'), el('b', '', o.ad));
    });
    /* altın kupa */
    const altin = new T.MeshStandardMaterial({ color: '#ffc629', metalness: .75, roughness: .22, emissive: '#7a4a00', emissiveIntensity: .55 }), kupa = new T.Group();
    kupa.add(new T.Mesh(new T.LatheGeometry([[0, 0], [.2, 0], [.2, .06], [.07, .1], [.05, .26], [.12, .32], [.27, .46], [.31, .68], [.33, .7], [.28, .7], [.24, .5], [0, .4]].map(q => new T.Vector2(q[0], q[1])), 28), altin));
    [-1, 1].forEach(k => { const h = new T.Mesh(new T.TorusGeometry(.15, .03, 10, 24, Math.PI * 1.25), altin); h.position.set(k * .3, .55, 0); h.rotation.z = k > 0 ? -Math.PI * .65 : Math.PI * .4; kupa.add(h); });
    sc.add(kupa);
    /* dönen ışık hüzmeleri, parıltı ve konfeti */
    const huz = [-1, 0, 1].map(k => { const m = new T.Mesh(new T.CylinderGeometry(.08, 1.5, 9, 24, 1, true), new T.MeshBasicMaterial({ color: k ? '#9ec5ff' : '#ffe08a', transparent: true, opacity: .09, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); m.geometry.translate(0, -4.5, 0); m.position.set(k * 3.6, 7.6, -1.4); sc.add(m); return m; });
    const isin = yazi(256, 256, x => { x.translate(128, 128); for (let i = 0; i < 18; i++) { x.rotate(Math.PI / 9); const g = x.createLinearGradient(0, 0, 0, -128); g.addColorStop(0, 'rgba(255,210,80,.9)'); g.addColorStop(1, 'rgba(255,190,40,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(-3, 0); x.lineTo(-13, -128); x.lineTo(13, -128); x.lineTo(3, 0); x.fill(); } });
    const gunes = new T.Mesh(new T.PlaneGeometry(6.5, 6.5), new T.MeshBasicMaterial({ map: isin, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); gunes.position.z = -1.6; sc.add(gunes);
    const N = 260, kon = new T.InstancedMesh(new T.PlaneGeometry(.09, .15), new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false }), N), KR = ['#ffd43f', '#ffffff', '#6fd3c1', '#ff7a9a', '#8ec9f5'].map(c => new T.Color(c)), KP = [], d = new T.Object3D();
    for (let i = 0; i < N; i++) { kon.setColorAt(i, KR[i % 5]); KP.push([Math.random() * 11 - 5.5, Math.random() * 7, Math.random() * 4 - 2, .7 + Math.random(), Math.random() * 7]); } kon.visible = false; sc.add(kon);
    const yum = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    let t = 0, son = performance.now(), bagli = false; const bak = new T.Vector3();
    function kare(n) {
      if (cv.isConnected) bagli = true; else if (bagli || t > 5) { R.dispose(); R.forceContextLoss(); return; }
      requestAnimationFrame(kare); const dt = Math.min(.05, (n - son) / 1000 || .016); son = n; t += dt; if (!bagli) return;
      const w = cv.clientWidth, h = cv.clientHeight; if (!w) return; if (cv.width !== Math.floor(w * R.getPixelRatio())) { R.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); }
      const k = yum(t / 6), uzak = Math.max(1, 1.9 / kam.aspect); kam.position.set(Math.sin(t * .18) * 1.3, 3.5 - k * .7, (13.4 - k * 2.3) * uzak); kam.lookAt(0, 2.55, 0); bak.copy(kam.position);
      Y.forEach(g => { g.position.y = -3.6 * (1 - yum((t - (1.6 - g.userData.g)) / .7)); });
      const kal = yum((t - 2.4) / .9), cok = Math.sin(yum((t - 1.9) / .5) * Math.PI);
      F.forEach(f => { f.hiz.set(0, 0, 0); f.pos.set(0, 0, 0); f.yon = f.yan ? -f.yan * .25 : 0; f.zip = t > 3 && (f.yan || f.sira === 0) ? 1 : 0; SAHA.figKare(f, dt, t + f.yuva * 1.7, -99, bak);
        if (f.sira === 0) { const y = -26 + 80 * kal - cok * 10, x = 20 - 6 * kal; SAHA.kolU(f, 'l', -x, y, 24 - 12 * kal, 1); SAHA.kolU(f, 'r', x, y, 24 - 12 * kal, 1); }
        else if (f.yan && t > 3) { const y = 34 + Math.sin(t * 7 + f.yuva) * 14; SAHA.kolU(f, 'l', -30, y, 6, .8); SAHA.kolU(f, 'r', 30, y, 6, .8); } });
      const c = F.find(f => f.sira === 0), taban = Y[0] ? Y[0].position.y + Y[0].userData.h : 1.25;
      if (c) { kupa.position.set(0, taban + .62 + kal * 1.62 - cok * .12 + (c.zip ? (c.gv.position.y - 1.175) * .96 : 0), .36 - kal * .24); kupa.rotation.y = Math.sin(t * 1.4) * .35; kupa.scale.setScalar(1.05 + kal * .2); }
      gunes.position.set(0, kupa.position.y + .4, -1.4); gunes.rotation.z = t * .35; gunes.material.opacity = yum((t - 3) / .5) * .8;
      huz.forEach((m, i) => { m.rotation.z = Math.sin(t * .8 + i * 2.1) * .42; });
      if (t > 3.1) { kon.visible = true; KP.forEach((p, i) => { p[1] -= p[3] * dt; if (p[1] < 0) p[1] += 7; d.position.set(p[0] + Math.sin(t * 2 + p[4]) * .2, p[1], p[2]); d.rotation.set(t * 3 * p[3], p[4], t * 2 + p[4]); d.updateMatrix(); kon.setMatrixAt(i, d.matrix); }); kon.instanceMatrix.needsUpdate = true; }
      R.render(sc, kam);
    }
    requestAnimationFrame(kare); return kutu;
  }
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
.tor3{position:relative;width:min(1060px,96vw);height:min(62vh,600px);margin:6px auto 16px;border-radius:28px;overflow:hidden;background:radial-gradient(ellipse at 50% 78%,#5a3f9a,#1b1442 55%,#0b0920);box-shadow:0 0 0 3px #f2c04e,0 20px 50px #000b}
.tor3 canvas{width:100%;height:100%;display:block}
.tor3ad{position:absolute;left:0;right:0;top:12px;text-align:center;pointer-events:none;animation:t3ad .7s 3.1s cubic-bezier(.2,1.7,.4,1) backwards}
.tor3ad small{display:block;font:800 16px/1 system-ui;letter-spacing:8px;color:#ffe08a}
.tor3ad b{display:inline-block;font:900 clamp(30px,6vh,56px)/1.1 var(--m-fb,system-ui);background:linear-gradient(100deg,#f2b62e,#fff6c4 45%,#f2b62e 75%) 0/220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #0009);animation:t3par 2.4s linear infinite}
@keyframes t3ad{from{opacity:0;scale:.4}}@keyframes t3par{to{background-position:-220% 0}}
.dokum.sk .yaris{gap:10px;max-width:900px;margin-inline:auto}
.dokum.sk .yaris .yr{min-height:66px;border-radius:18px;font-size:22px;background:linear-gradient(90deg,#2a2160,#171236);box-shadow:0 6px 16px #0007,inset 0 0 0 2px #ffffff22;animation:t3yr .5s cubic-bezier(.2,1.4,.4,1) backwards}
.dokum.sk .yaris .yr:nth-child(2){animation-delay:.12s}.dokum.sk .yaris .yr:nth-child(3){animation-delay:.24s}.dokum.sk .yaris .yr:nth-child(4){animation-delay:.36s}
.dokum.sk .yaris .yr.ilk{min-height:84px;font-size:27px;color:#2c1d00;background:linear-gradient(100deg,#f2b62e,#fff1b8 45%,#f2b62e 75%) 0/220% 100%;box-shadow:0 0 28px #ffc93c88;animation:t3yr .5s cubic-bezier(.2,1.4,.4,1) backwards,t3par 3.2s linear infinite}
.dokum.sk .yaris .yr>b{font-size:36px;font-weight:900;color:#ffd966}.dokum.sk .yaris .yr.ilk>b{font-size:46px;color:#2c1d00}
.dokum.sk .yaris .yr.ilk>span{color:#2c1d00}
.dokum.sk .yaris .cubuk{height:24px;border-radius:99px;background:#0006}.dokum.sk .yaris .cubuk i{animation:t3cub 1.4s .4s cubic-bezier(.2,.8,.3,1) backwards}
@keyframes t3yr{from{opacity:0;translate:-60px 0}}@keyframes t3cub{from{width:0}}` }));
}
