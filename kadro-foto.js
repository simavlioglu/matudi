/* Kart topçuları 3D: maçtaki modelin fotoğrafı çekilir (yamuk çizim figür yerine) + yeni kart çerçevesi. Kurulamazsa eski çizim kalır. */
{
  const eski = figur, bellek = new Map(); let R, sc, kam, yakin = false;
  const NUMARA = { 'Victor Osimhen': 45, 'Mohamed Salah': 11, 'Lionel Messi': 10, 'Kylian Mbappé': 10, 'Lamine Yamal': 10, 'Neymar': 10, 'Cristiano Ronaldo': 7, 'Mauro Icardi': 9, 'Erling Haaland': 9, 'Harry Kane': 9, 'Virgil van Dijk': 4 };
  function kur() {
    const T = THREE; R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setSize(432, 528, false); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .81; R.setClearColor(0, 0);
    sc = new T.Scene(); sc.add(new T.HemisphereLight('#fff6f0', '#836260', .63));
    const a = new T.DirectionalLight('#fff0d0', 1.02); a.position.set(-4, 3, 4); const b = new T.DirectionalLight('#9ec5ff', .9); b.position.set(3, 2.5, -3); sc.add(a, b);
    kam = new T.PerspectiveCamera(24, 360 / 440, .1, 60);
  }
  function cek(p, tip, yildiz) {
    if (!R) kur();
    const takim = typeof RENK !== 'undefined' && RENK[p[1]];
    const r = takim?.[0] || '#1fb6a6';
    const desen = { p: 'yari', c: 'cizgi', k: 'kol', o: 'bant' };
    const forma = takim ? [r, takim[1], null, desen[takim[2]] || 'duz'] : null;
    const f = SAHA.fig({ p, no: NUMARA[p[0]] || NO(p) }, r, p[3] === 'KL', false, forma);
    const bak = new THREE.Vector3(0, 1.5, 9);
    f.golge.visible = false; f.tip = tip; f.takim = 0; if (yildiz && !yakin) f.poz = 1.15;
    sc.add(f.kok);
    try {
      if (yakin) {
        // Portreyi omuzlara göre kadrajla. Maçtaki sevinç pozu yüzü örtmesin.
        f.ust.rotation.set(-.03, -.235, .012);
        f.kafa.rotation.set(.035, .27, -.018);
        for (const [kol, yon] of [['l', -1], ['r', 1]]) {
          f.E[kol][0].rotation.set(.18, 0, yon * .17);
          f.E[kol][1].rotation.x = -.44;
        }
      } else {
        for (let i = 0; i < 12; i++) SAHA.figKare(f, .1, 2, -99, bak);
      }
      f.kok.rotation.y = yakin ? -.11 : yildiz ? -.16 : -.3; f.kok.updateMatrixWorld(true);
      const k = new THREE.Box3(), q = new THREE.Box3(); f.kok.traverseVisible(o => { if (o.isMesh) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); k.union(q.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
      const boy = k.max.y - k.min.y, en = k.max.x - k.min.x;
      const ust = yakin ? boy * .377 : Math.max(boy, en / .82) * 1.06;
      const uz = ust / 2 / Math.tan(12 * Math.PI / 180);
      const y = yakin ? k.max.y + ust * .058 - ust / 2 : (k.max.y + k.min.y) / 2;
      const x = yakin ? 0 : (k.max.x + k.min.x) / 2;
      kam.position.set(x, y + (yakin ? .11 : .25), uz);
      kam.lookAt(x, y, 0);
      R.render(sc, kam);
      return R.domElement.toDataURL('image/png');
    } finally {
      sc.remove(f.kok);
      const malzemeler = new Set();
      f.kok.traverse(n => { if (n.material) malzemeler.add(n.material); });
      for (const m of malzemeler) {
        if (m !== f.m.yuz) m.map?.dispose();
        m.dispose();
      }
    }
  }
  figur = function (p, tip) {
    try {
      if (!window.THREE || !window.SAHA || !SAHA.fig) return eski(p, tip);
      const yildiz = ikonik(p) || p[6] >= 86, a = [p[0], p[1], p[3], tip, yakin, yildiz].join('|');
      if (!bellek.has(a)) {
        if (bellek.size >= 64) bellek.delete(bellek.keys().next().value);
        bellek.set(a, cek(p, tip, yildiz));
      }
      return '<svg class="foto" viewBox="0 0 360 440" aria-hidden="true"><image href="' + bellek.get(a) + '" width="360" height="440"/></svg>';
    } catch (e) { console.error(e); return eski(p, tip); }
  };
  /* her kartta topçu olsun: forma resmi yerine 3D duruş */
  const eskiKart = kartHtml;
  /* sahadaki küçük kartların yüzü: yakın plan fotoğraf */
  window.fotoYuz = p => { const o = yakin; yakin = true; const m = String(figur(p, sevincTip(p))).match(/href="(data:[^"]+)"/); yakin = o; return m && m[1]; };
  kartHtml = function (p, arka) {
    yakin = true;
    try {
      const d = eskiKart(p, arka);
      if (p && !arka && !alty(p) && window.kartRolu) {
        const rol = kartRolu(p);
        const ad = d.querySelector('h3');
        if (ad && rol) {
          const yazi = document.createElement('span');
          yazi.className='kartgorev';
          yazi.textContent = rol;
          ad.prepend(yazi);
          d.title = p[0] + ' · ' + rol + '\n' + tarzlar(p).map(t => (t.altin?'★ ':'')+t.ad+' — '+t.ne).join('\n');
        }
      }
      if (p && window.SAHA && !d.querySelector('svg.foto')) { const s = d.querySelector(':scope > svg'); if (s) { const k = document.createElement('div'); k.innerHTML = figur(p, sevincTip(p)); if (k.querySelector('svg.foto')) s.replaceWith(k.firstChild); } }
      return d;
    } finally { yakin = false; }
  };
  const st = document.createElement('style');
  st.textContent = `
.yuz:not(.arka):not(.alty){
  --kb:linear-gradient(150deg,#e3ecf0,#8eabbc 64%,#415d74);
  --cer:#e1f2fb;--murekkep:#142331;
  border-radius:20px;box-shadow:inset 0 0 0 2px var(--cer),inset 0 0 0 5px #16253144,0 14px 32px #0006;
  isolation:isolate;color:var(--murekkep)
}
.yuz.iyi:not(.arka){--kb:linear-gradient(145deg,#e0fff1,#72d5bc 56%,#12716c);--cer:#adfbea}
.yuz.yildiz:not(.arka){--kb:linear-gradient(145deg,#fff6d5,#edc671 52%,#a96722);--cer:#ffe7a8;--murekkep:#392a15}
.yuz.efsane:not(.arka){--kb:linear-gradient(145deg,#fce8d9,#e99971 52%,#9b4235);--cer:#ffdcc4}
.yuz:not(.arka)::before{content:"";position:absolute;inset:5px;border-radius:16px;pointer-events:none;
  background:radial-gradient(ellipse at 50% 35%,#fff9,transparent 60%),linear-gradient(121deg,transparent 12%,#ffffff35 12% 13%,transparent 13% 66%,#ffffff26 66% 76%,transparent 76%),
  repeating-linear-gradient(135deg,#ffffff15 0 1px,transparent 1px 8px);border:1px solid #fff8}
.yuz>.yu,.yuz>h3,.yuz>p,.yuz>svg{position:relative}
.yuz:has(svg.foto)>.yu{position:absolute;top:5%;left:6%;width:88%;z-index:2;align-items:start}
.yuz:has(svg.foto)>.yu b{font-family:Bahnschrift,sans-serif;font-weight:800;letter-spacing:-.05em;line-height:1}
.yuz:has(svg.foto)>.yu span{background:#102b36ed;color:#fff;border-radius:6px;font-size:clamp(10px,1vw,13px);padding:4px 7px}
.yuz svg.foto{width:100%!important;transform:none!important;filter:drop-shadow(2px 5px 6px #09132944);margin-bottom:-1px}
.yuz:not(.arka):has(svg.foto) h3{margin:0;align-self:stretch;padding:7px 5px;border-radius:8px;background:#102936;color:#fff;overflow-wrap:anywhere}
.yuz:has(svg.foto) p{color:#112b32;font-weight:800;line-height:1.18;margin-top:4px}
.yuz h3 .kartgorev{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);display:block;
  white-space:nowrap;background:#102936ed;color:#a3f7dc;font:700 12px/1.2 Bahnschrift,system-ui;
  padding:5px 12px 3px;border-radius:7px 7px 0 0;letter-spacing:.02em}
.yuz:not(.arka):has(svg.foto) h3:has(.kartgorev){position:relative;overflow:visible}
#eMenu .kartgorev,.drk .kartgorev,.yuz:not(:has(svg.foto)) .kartgorev{display:none}
.yuz:has(svg.foto) .ozb{z-index:2;margin-top:5px}
.yuz:has(svg.foto) .ozb>span{background:#183441;color:#edf5fb;border:1px solid #fff5;border-radius:8px;box-shadow:none}
.yuz:has(svg.foto) .ozb>.altin{background:linear-gradient(135deg,#fff2b4,#ffc851);color:#412a0b;border-color:#ffefb9}
.yuz:has(svg.foto) .ozb>.huy{background:#573a57;color:#fff2e6}
.sev svg.foto{filter:drop-shadow(0 10px 10px #0006)}`;
  document.head.append(st);
}
