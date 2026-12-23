/* Transfer Gecesi 3D sahası (three.js r128). Maç motorunun bandını oynatır: koşu, pas, şut, müdahale, kaleci uçuşu, kart ve sevinçler.
   Sevinç pozları 2D çizimlerdeki SEVINC tablosundan gelir, uzun ince gövdeye uyarlanır. */
window.SAHA = (() => {
  const T = window.THREE; if (!T) return null;
  const BX = 30, BZ = 20, KG = 3.1, KY = 2.5, OL = .0125, HZ = 12.5;
  const V3 = (x, y, z) => new T.Vector3(x, y, z), kis = (v, a, b) => Math.max(a, Math.min(b, v)), yum = k => { k = kis(k, 0, 1); return k * k * (3 - 2 * k); }, kar_ = (a, b, k) => a + (b - a) * k;
  const tuval = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
  const SARI = '#ffd566', SAC = ['#2a2320', '#3b2a1e', '#5a3a22', '#1c1c1c', '#8a5a2b', '#d8b25a'];
  const parlak = h => { const c = new T.Color(h); return c.r * .3 + c.g * .59 + c.b * .11; };
  const lin = c => new T.Color(c).convertSRGBToLinear(), mat = (c, o) => { const q = Object.assign({ color: lin(c) }, o); if (q.emissive) q.emissive = lin(q.emissive); return new T.MeshLambertMaterial(q); };

  /* ----- figür: 188 birim boy, uzun bacak, ince gövde ----- */
  const HIP = 94, OMZ = 52, BAS = 75, L1 = 46, L2 = 45, K1 = 30, K2 = 28, G = {};
  function geo() {
    if (G.kafa) return; const sil = (a, b, h, n) => { const g = new T.CylinderGeometry(a, b, h, n || 12); g.translate(0, -h / 2, 0); return g; }, tor = (L, n, z) => { const g = new T.LatheGeometry(L.map(p => new T.Vector2(p[0], p[1])), n); g.scale(1, 1, z || 1); return g; };
    G.kafa = new T.SphereGeometry(17, 24, 18); G.kafa.scale(.94, 1.1, 1); G.sac = new T.SphereGeometry(18, 20, 12, 0, 7, 0, 1.4); G.sac.scale(.96, 1.08, 1.02); G.top = new T.SphereGeometry(20, 18, 12, 0, 7, 0, 1.65); G.dik = new T.ConeGeometry(5, 13, 6); G.topuz = new T.SphereGeometry(7, 12, 10); G.kulak = new T.SphereGeometry(4, 8, 6);
    G.govde = tor([[0, -7], [17.2, -7], [16.8, 0], [16, 14], [18, 34], [19.5, 45], [17, 54], [9, 60], [0, 61]], 28, .7); G.boyun = new T.CylinderGeometry(5.6, 6.4, 12, 12); G.kalca = tor([[0, -14], [14, -13], [16, -5], [14.5, 3], [0, 4]], 22, .7);
    G.kol = sil(5, 4.2, K1); G.yen = tor([[0, 6], [4, 5], [7, 1], [7.6, -4], [7.2, -18], [0, -18]], 16); G.onk = tor([[0, 1], [4.1, 0], [4.7, -7], [3.3, -K2 + 3], [0, -K2 + 2]], 12); G.el = new T.SphereGeometry(4.6, 10, 8); G.el.scale(.85, 1.25, .7); G.el.translate(0, -K2 - 2, 0); G.eldv = new T.SphereGeometry(6.4, 10, 8); G.eldv.translate(0, -K2 - 2, 0);
    G.bac = tor([[0, 2], [7.6, 0], [8, -12], [6.2, -34], [5.4, -L1], [0, -L1 - 3]], 14); G.sort = sil(9.4, 11, 27, 16); G.cor = tor([[0, 3], [5.6, 1], [6.6, -10], [5.2, -26], [3.9, -L2 + 4], [0, -L2 + 3]], 14); G.diz = new T.SphereGeometry(5.35, 10, 8);
    G.ayak = new T.SphereGeometry(6, 12, 8); G.ayak.scale(.85, .62, 1.85); G.ayak.translate(0, -L2 - 1, 5.5); G.golge = new T.CircleGeometry(.55, 20); G.golge.rotateX(-Math.PI / 2);
  }
  const yuzler = {};
  function yuz(tip) {
    const s = SEVINC[tip] || {}, k = s.on === 'maske' ? 'm' : s.on === 'dil' ? 'd' : 'n'; if (yuzler[k]) return yuzler[k];
    return yuzler[k] = tuval(512, 256, (x, w, h) => {
      x.fillStyle = SARI; x.fillRect(0, 0, w, h); const c = 128, y = 118; x.lineCap = 'round';
      if (k === 'm') { x.fillStyle = '#1d2524'; x.beginPath(); x.ellipse(c, y, 58, 21, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; [-20, 20].forEach(d => { x.beginPath(); x.ellipse(c + d, y + 1, 9, 9, 0, 0, 7); x.fill(); }); }
      else { x.fillStyle = '#fff'; [-20, 20].forEach(d => { x.beginPath(); x.ellipse(c + d, y + 1, 10, 9, 0, 0, 7); x.fill(); }); }
      x.fillStyle = '#1c1c1c'; [-20, 20].forEach(d => { x.beginPath(); x.ellipse(c + d, y + 2, 5.5, 6.5, 0, 0, 7); x.fill(); }); if (k !== 'm') { x.strokeStyle = '#3a2614'; x.lineWidth = 5.5; [-1, 1].forEach(d => { x.beginPath(); x.moveTo(c + d * 10, y - 14); x.quadraticCurveTo(c + d * 20, y - 20, c + d * 31, y - 14); x.stroke(); }); }
      x.strokeStyle = '#d29a35'; x.lineWidth = 4; x.beginPath(); x.moveTo(c - 1, y + 8); x.quadraticCurveTo(c + 8, y + 20, c - 3, y + 21); x.stroke();
      x.fillStyle = '#7c2d2d'; x.beginPath(); x.moveTo(c - 19, y + 32); x.quadraticCurveTo(c, y + 55, c + 19, y + 32); x.fill(); x.fillStyle = '#fff'; x.fillRect(c - 14, y + 32, 28, 6); if (k === 'd') { x.fillStyle = '#f0708a'; x.beginPath(); x.ellipse(c, y + 50, 9, 13, 0, 0, 7); x.fill(); }
    });
  }
  function forma3(r, no, kaleci, fm) {
    const ink = fm && fm[2] ? fm[2] : parlak(r) > .55 ? '#10242a' : '#ffffff', ser = new T.Color(r).offsetHSL(0, 0, parlak(r) > .7 ? -.16 : -.1).getStyle();
    return tuval(512, 256, (x, w, h) => {
      x.fillStyle = r; x.fillRect(0, 0, w, h); if (fm && !kaleci) {
        const c2 = fm[1], d = fm[3]; x.fillStyle = c2; if (d === 'yari') { x.fillRect(128, 0, 256, h); } else if (d === 'cizgi') { for (let i = 0; i < 8; i++) x.fillRect(i * 64 + 16, 0, 30, h); } else if (d === 'bant') { x.fillRect(0, 0, w, 26); [128, 384].forEach(c => x.fillRect(c - 8, 0, 16, h)); } else if (d === 'kol') { [0, 256, 512].forEach(c => x.fillRect(c - 34, 0, 68, h * .55)); } else { x.fillRect(0, 0, w, 12); }
        if (no == null) return; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 112px "Baloo 2",sans-serif'; const yaz = (t, X, Y) => { x.lineWidth = 12; x.strokeStyle = parlak(ink) > .5 ? '#10242a' : '#ffffff'; x.strokeText(t, X, Y); x.fillStyle = ink; x.fillText(t, X, Y); }; yaz(no, 256, 128); x.font = '800 62px "Baloo 2",sans-serif'; [0, 512].forEach(c => yaz(no, c, 122)); return;
      } if (kaleci) { x.fillStyle = ser; for (let i = 0; i < 8; i++) x.fillRect(0, i * 32, w, 14); } else { x.fillStyle = ser; [128, 384].forEach(c => x.fillRect(c - 26, 0, 52, h)); x.fillStyle = ink; x.globalAlpha = .9; x.fillRect(0, 12, w, 7); x.globalAlpha = 1; }
      if (no == null) return; x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 112px "Baloo 2",sans-serif'; x.fillText(no, 256, 128); x.font = '800 62px "Baloo 2",sans-serif'; [0, 512].forEach(c => x.fillText(no, c, 122));
    });
  }
  function figurYap(o, renk, kaleci, hakem, fm) {
    geo(); const kok = new T.Group(), gv = new T.Group(), g = new T.Group(), ust = new T.Group(); kok.add(gv); gv.position.y = HIP * OL; gv.add(g); g.scale.setScalar(OL); g.add(ust); const ad = o.p[0];
    const tip = hakem ? 'kollar' : sevincTip(o.p), r = kaleci ? (parlak(renk) > .5 ? '#3b2f66' : '#c8f04a') : renk, ac = parlak(r) > .55, m = { ten: mat(SARI), forma: mat('#fff', { map: forma3(r, hakem ? null : o.no, kaleci, fm) }), yen: mat(fm && !kaleci && fm[3] === 'kol' ? fm[1] : r), sort: mat(hakem ? '#16191c' : fm && !kaleci && fm[4] ? fm[4] : ac ? '#10242a' : '#ffffff'), cor: mat(hakem ? '#16191c' : r), ayak: mat(hakem ? '#101214' : ['#1c2b2a', '#ff5a3c', '#e9f23c', '#ffffff'][ad.length % 4]), sac: mat(SAC[(ad.charCodeAt(1) + ad.length) % 6]), yuz: mat('#fff', { map: yuz(tip) }), el: mat(kaleci ? '#f4f6f8' : SARI) };
    const ek = (p, ge, ma, x, y, z) => { const q = new T.Mesh(ge, ma); q.position.set(x || 0, y || 0, z || 0); q.castShadow = true; p.add(q); return q; };
    ek(g, G.kalca, m.sort); ek(ust, G.govde, m.forma); ek(ust, G.boyun, m.ten, 0, 62); const kafa = new T.Group(); kafa.position.set(0, BAS + 6, 1); ust.add(kafa); ek(kafa, G.kafa, m.yuz); ek(kafa, G.kulak, m.ten, -16, -1, 0); ek(kafa, G.kulak, m.ten, 16, -1, 0);
    const sc = (ad.length * 7 + ad.charCodeAt(0)) % 5, h = ek(kafa, sc === 3 ? G.top : G.sac, m.sac, 0, sc === 3 ? 2 : .6, -.6); h.rotation.x = -.36; if (sc === 1) [-8, 0, 8].forEach(x => { ek(kafa, G.dik, m.sac, x, 20, 0); }); if (sc === 2) ek(kafa, G.topuz, m.sac, 0, 9, -18); if (sc === 4) ek(kafa, G.sac, m.sac, 0, -5, -4).rotation.x = -1.2;
    const uzuv = (p, x, y, b1, A, B) => { const a = new T.Group(), b = new T.Group(); a.position.set(x, y, 0); b.position.set(0, -b1, 0); a.add(b); p.add(a); A.forEach(q => ek(a, q[0], q[1])); B.forEach(q => ek(b, q[0], q[1])); return [a, b]; };
    const K = [[G.kol, m.ten], [G.yen, m.yen]], Ka = [[G.onk, kaleci ? m.yen : m.ten], [kaleci ? G.eldv : G.el, m.el]], B = [[G.bac, m.ten], [G.sort, m.sort]], Ba = [[G.cor, m.cor], [G.diz, m.ten], [G.ayak, m.ayak]];
    const E = { l: uzuv(ust, -20, OMZ, K1, K, Ka), r: uzuv(ust, 20, OMZ, K1, K, Ka), al: uzuv(g, -9, -4, L1, B, Ba), ar: uzuv(g, 9, -4, L1, B, Ba) };
    const s = hakem ? {} : SEVINC[tip] || {}, aks = new T.Group(); aks.visible = false; if (s.on === 'tac') { kafa.add(aks); const t = new T.Mesh(new T.CylinderGeometry(15, 13, 11, 8, 1, true), mat('#ffd43f', { side: 2, emissive: '#5c4400' })); t.position.y = 21; aks.add(t); for (let i = 0; i < 6; i++) { const c = new T.Mesh(new T.ConeGeometry(4, 9, 5), t.material); c.position.set(Math.sin(i * 1.047) * 14, 30, Math.cos(i * 1.047) * 14); aks.add(c); } } else g.add(aks);
    if (s.on === 'tahta') { const t = new T.Mesh(new T.SphereGeometry(1, 18, 10), mat('#fdf6e0')); t.scale.set(84, 4, 20); t.position.y = -HIP - 1; aks.add(t); }
    let kart = null; if (hakem) { kart = new T.Mesh(new T.BoxGeometry(13, 18, 1), new T.MeshBasicMaterial({ color: '#ffd400' })); kart.position.set(0, -K2 - 14, 0); kart.visible = false; E.r[1].add(kart); }
    const golge = new T.Mesh(G.golge, new T.MeshBasicMaterial({ color: '#04140c', transparent: true, opacity: .32, depthWrite: false })); golge.position.y = .02; kok.add(golge);
    return { kok, gv, g, ust, kafa, E, m, aks, golge, kart, tip, o, kaleci, pos: V3(0, 0, 0), hiz: V3(0, 0, 0), yon: 0, dy: 0, adim: Math.random() * 6, an: [], poz: null, zip: 0, egim: 0, one: 0, gizli: 0 };
  }

  /* ----- pozlar ----- */
  const Q = new T.Quaternion(), Q2 = new T.Quaternion(), EU = new T.Euler(), ASAGI = V3(0, -1, 0), d1 = V3(0, 0, 0), d2 = V3(0, 0, 0), kutup = V3(0, 0, 0), h_ = V3(0, 0, 0);
  const don = (g, x, z, k, y) => { EU.set(x, y || 0, z || 0); Q.setFromEuler(EU); g.quaternion.slerp(Q, k); };
  function ulas(E, a, b, hx, hy, hz, px, py, pz, k) {   // iki kemikli uzuv: kökten hedefe, dirsek/diz p yönüne
    h_.set(hx, hy, hz); const D = kis(h_.length(), Math.abs(a - b) + 4, a + b - .2); h_.normalize(); kutup.set(px, py, pz); kutup.addScaledVector(h_, -kutup.dot(h_)); if (kutup.lengthSq() < 1e-4) kutup.set(0, 0, 1); kutup.normalize();
    const c = (a * a + D * D - b * b) / (2 * a * D), s = Math.sqrt(Math.max(0, 1 - c * c)); d1.copy(h_).multiplyScalar(a * c).addScaledVector(kutup, a * s); d2.copy(h_).multiplyScalar(D).sub(d1); d1.normalize(); d2.normalize();
    Q.setFromUnitVectors(ASAGI, d1); E[0].quaternion.slerp(Q, k); Q2.copy(Q).invert(); d2.applyQuaternion(Q2); Q.setFromUnitVectors(ASAGI, d2); E[1].quaternion.slerp(Q, k);
  }
  const kolU = (f, a, x, y, z, k, px, py, pz) => ulas(f.E[a], K1, K2 + 2, x, y, z, px == null ? (a === 'l' ? -1 : 1) : px, py == null ? -.4 : py, pz == null ? -.5 : pz, k);
  const bacU = (f, a, x, y, z, k, px, pz) => ulas(f.E[a], L1, L2, x, y, z, px || 0, 0, pz == null ? 1 : pz, k);
  const govde = (f, y, rx, rz, ry, k) => { f.gv.position.y += (y - f.gv.position.y) * k; f.gv.rotation.x += (rx - f.gv.rotation.x) * k; f.gv.rotation.z += (rz - f.gv.rotation.z) * k; f.gv.rotation.y += ((ry || 0) - f.gv.rotation.y) * k; };
  const H0 = HIP * OL;
  function sevincPoz(f, t, k) {
    const s = SEVINC[f.tip] || SEVINC.kollar, per = s.g === 'titre' ? .1 : .56; let w = (1 - Math.cos(t / per * Math.PI)) / 2; if (s.g === 'siu') { const u = t % 1.7 / 1.7; w = u < .36 ? 0 : u < .52 ? (u - .36) / .16 : u < .96 ? 1 : (1 - u) / .04; }
    const ara = h => h.length > 2 ? [kar_(h[0], h[2], w), kar_(h[1], h[3], w)] : [h[0], h[1] + w * 2]; don(f.ust, 0, 0, k); f.kafa.rotation.set(s.goz === 'yukari' ? -.4 : 0, 0, 0);
    [['l', 75, 1, -20], ['r', 125, -1, 20]].forEach(([a, sx, yon, X0]) => {
      const [tx, ty] = ara(s[a]), q = ik(sx, 92, tx, ty, yon * (s.kol || 1)), A_ = q[0] * Math.PI / 180, ex = sx - Math.sin(A_) * 31, ey = 92 + Math.cos(A_) * 31, bas = Math.hypot(tx - 100, ty - 48) < 50 && ty < 78, ic = Math.abs(tx - 100) < 34; let hx, hy;
      if (bas) { hx = (tx - 100) * .68 - X0; hy = BAS + 6 - (ty - 48) * .68 - OMZ; } else { hx = (tx - sx) * .94 + (ic ? (100 - sx) * .2 : 0); hy = -(ty - 92) * .94; } const tz = ic ? (ty > 74 ? 19 : ty > 36 ? 20 : 4) : 4;
      kolU(f, a, hx, hy, tz, k, ex - (sx + tx) / 2, -(ey - (92 + ty) / 2), ic ? 6 : -4);
    });
    const diz = s.g === 'kay', bag = s.g === 'havada', yk = (s.y || 0) * 1.3;
    [['al', 89, [86, 208], -9], ['ar', 111, [114, 208], 9]].forEach(([a, sx, v, X0]) => { const [tx, ty] = ara(s[a] || v), yan = X0 < 0 ? -1 : 1; if (diz) return bacU(f, a, yan * 7, -46, -38, k, yan * .2, 3); if (bag) return bacU(f, a, -yan * 13, -22, 24, k, yan * 3, .5); bacU(f, a, tx - 100 - X0, -kis((ty - 150) * 1.52, 10, 90) + 1, f.tip === 'yoga' && a === 'ar' ? 8 : 0, k, yan * .4, 1); });
    const b = Math.sin(t / .42 * Math.PI / 2); let py = 0, rz = 0, ry = 0, rx = 0, px = 0;
    if (s.g === 'zip') py = Math.abs(Math.sin(t / .42 * Math.PI)) * .3; else if (s.g === 'ucak') { rz = Math.sin(t * 3.4) * .3; px = Math.sin(t * 3.4) * .3; } else if (s.g === 'sal') rz = Math.sin(t * 3.6) * .07; else if (s.g === 'dans') { rz = b * .13; px = b * .18; ry = b * .35; py = -.05 + Math.abs(b) * .05; }
    else if (s.g === 'sorf') { rz = Math.sin(t * 3.4) * .17; py = -.12 + Math.sin(t * 3.4) * .05; } else if (s.g === 'titre') px = (Math.floor(t * 28) % 2 ? 1 : -1) * .015; else if (bag) py = -.72 + .16 + Math.sin(t * 2.4) * .08; else if (diz) { rx = -.14; py = -.56; }
    else if (s.g === 'siu') { const u = t % 1.7 / 1.7; if (u > .08 && u < .52) { const v = (u - .08) / .44; py = Math.sin(v * Math.PI) * .7; ry = v * Math.PI * 2; } }
    f.gv.position.x += (px - f.gv.position.x) * k; f.gv.position.y += (H0 + py - (bag || diz ? 0 : yk * OL * .5) - f.gv.position.y) * Math.min(1, k * 2); f.gv.rotation.set(rx, ry, rz); f.aks.visible = true;
  }
  /* sahadaki hareket: o anki özel hareket yoksa koşu döngüsü */
  function figurKare(f, dt, su, now) {
    const k = 1 - Math.exp(-dt * 15), v = Math.hypot(f.hiz.x, f.hiz.z), E = f.E; f.kok.position.copy(f.pos); f.kok.visible = !f.gizli && !f.sak; let fa = Math.atan2(Math.sin(f.yon - f.kok.rotation.y), Math.cos(f.yon - f.kok.rotation.y)); const dn = fa * (1 - Math.exp(-dt * 11)); f.kok.rotation.y += dn;
    if (f.poz != null) return sevincPoz(f, f.poz, k * (.2 + .8 * yum(f.poz / .5))); f.aks.visible = false; f.gv.position.x *= 1 - k;
    let a = null, u = 0; while (f.an.length && now > f.an[0].son) f.an.shift(); for (const q of f.an) if (now >= q.bas) { a = q; u = now - q.t; if (q.tip !== 'vur') break; }
    if (a && a.tip === 'dal') {   // kaleci: çömel, it, uzan, düş, kalk
      const e = a.e, yan = e.yn * (f.dy > 0 ? -1 : 1), p = kis(u / Math.max(.18, e.sr), 0, 1), th = kis(1.52 - (e.h - .3) * .34, .8, 1.52), yk = Math.max(.24, e.h - Math.cos(th) * 1.42), kalk = yum((u - e.sr - .62) / .35), dus = kis((u - e.sr) / .26, 0, 1), y0 = u < 0 ? H0 - .22 : kar_(H0 - .2, yk, Math.sin(p * Math.PI / 2)), y = kar_(kar_(y0, .2, dus * dus), H0, kalk), rz = -yan * kar_(kar_(th * yum(p * 1.15), 1.5, dus), 0, kalk);
      f.gv.position.y = y; f.gv.rotation.set(0, 0, rz); don(f.ust, .05, 0, k); const uz = u < .02 ? 0 : 1 - kalk, kk = Math.min(1, k * 1.6); if (uz) { kolU(f, 'l', yan > 0 ? 8 : -2, 57, 12, kk, -1, 0, .6); kolU(f, 'r', yan > 0 ? 2 : -8, 57, 12, kk, 1, 0, .6); } else { kolU(f, 'l', -16, -22, 20, kk); kolU(f, 'r', 16, -22, 20, kk); }
      const it = yan > 0 ? 'al' : 'ar', ob = yan > 0 ? 'ar' : 'al'; don(E[it][0], .25 * uz, -yan * .18 * uz, k); don(E[it][1], .25 * uz, 0, k); don(E[ob][0], -.95 * uz, yan * .1, k); don(E[ob][1], 1.35 * uz, 0, k); f.kafa.rotation.set(0, 0, 0); return;
    }
    if (a && a.tip === 'kay') { const kalk = yum((u - .72) / .3), g = yum(u / .16) * (1 - kalk); govde(f, kar_(H0, .3, g), -.95 * g, 0, .25 * g, Math.min(1, k * 1.6)); don(f.ust, .35 * g, 0, k); don(E.ar[0], -.75 * g, .1, k); don(E.ar[1], .08, 0, k); don(E.al[0], -.55 * g, -.25 * g, k); don(E.al[1], 1.9 * g + .1, 0, k); kolU(f, 'l', -30, -34, -26, k); kolU(f, 'r', 34, -2, 22, k); f.kafa.rotation.set(.35 * g, 0, 0); return; }
    if (a && a.tip === 'dus') { const kalk = yum((u - .95) / .4), g = yum(u / .3) * (1 - kalk); govde(f, kar_(H0, .2, g), 1.42 * g, .25 * g, 0, Math.min(1, k * 1.5)); don(f.ust, -.12 * g, 0, k); kolU(f, 'l', -20, 46 * g - 30, 22, k); kolU(f, 'r', 24, 40 * g - 26, 24, k); don(E.al[0], .1, -.1, k); don(E.al[1], .9 * g, 0, k); don(E.ar[0], -.35 * g, .15, k); don(E.ar[1], .5 * g, 0, k); return; }
    const st_ = f.stil || (f.stil = { adim: .9 + Math.random() * .22, kol: .75 + Math.random() * .55, egik: .8 + Math.random() * .5 }), dep = kis((v - 6) / 1.8, 0, 1), kos = kis(v / 7.4, 0, 1.1), tur = Math.PI * 2 * v / (1.55 + .42 * v) * st_.adim; f.adim += tur * dt; const c = Math.cos(f.adim), s = Math.sin(f.adim), ray = v < .8 ? Math.sin(su * 2 + f.o.no) * .02 : 0;
    /* viraj ve hızlanma eğimi */
    const iv = (v - (f.ev || 0)) / Math.max(dt, .001); f.ev = v; f.one += (kis(iv * .018, -.22, .22) - f.one) * (1 - Math.exp(-dt * 6)); f.egim += (kis(-dn / Math.max(dt, .001) * v * .012, -.28, .28) - f.egim) * (1 - Math.exp(-dt * 7));
    const hzr = f.kaleci && v < 2.2 && !f.elde ? 1 : 0, zp = f.zip > 0 ? Math.abs(Math.sin(su * (6 + f.o.no % 3) + f.o.no * 1.7)) : 0; let sic = 0; if (a && a.tip === 'kafa') sic = Math.max(0, .5 * (1 - (u / .27) * (u / .27)));
    f.gv.position.y += (H0 - hzr * .16 - kos * .055 + Math.cos(f.adim * 2 + .6) * .035 * kos + ray + zp * .35 - f.gv.position.y) * Math.min(1, k * 1.8); if (sic) f.gv.position.y = H0 + sic; f.gv.rotation.set((.13 * kos + .2 * dep) * st_.egik + f.one + hzr * .12, -s * .1 * kos, f.egim);
    don(f.ust, .1 * kos + hzr * .28 + (sic ? (u < 0 ? -.35 : .5) : 0), 0, k, c * .26 * kos); f.kafa.rotation.set(-.2 * kos - hzr * .3, -c * .2 * kos, 0);
    const bacak = (E_, c_, s_) => { don(E_[0], -(.2 * kos + .72 * c_ * kos) - hzr * .42, 0, k); don(E_[1], .12 + .14 * kos + hzr * .72 + 1.55 * kos * Math.pow(Math.max(0, -s_ * .85 - c_ * .25), 1.15), 0, k); }; bacak(E.al, c * (1 + .22 * dep), s); bacak(E.ar, -c * (1 + .22 * dep), -s); if (dep > .6 && (f.tozT = (f.tozT || 0) - dt) <= 0 && f.toz) { f.tozT = .13; f.toz(f.pos); }
    if (f.kartT > 0) { f.kartT -= dt; kolU(f, 'r', 8, 58, 6, k); don(E.l[0], 0, -.1, k); don(E.l[1], -.2, 0, k); return; }
    if (f.ucus) { kolU(f, 'l', -54, 8 + Math.sin(su * 3) * 6, -6, k); kolU(f, 'r', 54, 8 - Math.sin(su * 3) * 6, -6, k); }
    else if (f.uzgun || (a && a.tip === 'eyvah')) { kolU(f, 'l', 7, 40, 12, k, -1, .2, .4); kolU(f, 'r', -7, 40, 12, k, 1, .2, .4); f.kafa.rotation.set(f.uzgun === 2 ? .45 : -.3, f.uzgun ? 0 : Math.sin(su * 7) * .25, 0); f.gv.rotation.x += f.uzgun === 2 ? .2 : -.08; }
    else if (f.zip > 0) { if (f.o.no % 3 === 0) { kolU(f, 'l', -20, 52, 4, k); kolU(f, 'r', 20, 52, 4, k); } else if (f.o.no % 3 === 1) { kolU(f, 'l', 6, 4, 40, k); kolU(f, 'r', -6, 4, 40, k); } else { kolU(f, 'l', -12, -18, 16, k); kolU(f, 'r', 14, 56, 8, k); } } else if (f.elde) { kolU(f, 'l', 12, -22, 26, k, -1, -1, 0); kolU(f, 'r', -12, -22, 26, k, 1, -1, 0); } else if (hzr) { kolU(f, 'l', -20, -24, 24, k); kolU(f, 'r', 20, -24, 24, k); }
    else { don(E.l[0], (.82 + .5 * dep) * st_.kol * c * kos + .05, -.12 - .05 * kos, k); don(E.r[0], -(.82 + .5 * dep) * st_.kol * c * kos + .05, .12 + .05 * kos, k); don(E.l[1], -.22 - 1.3 * kos + .25 * c * kos, 0, k); don(E.r[1], -.22 - 1.3 * kos - .25 * c * kos, 0, k); }
    if (a && a.tip === 'vur') {   // vuruş: geri salla, vur, ayağı savur
      const g = a.g, kk = Math.min(1, dt * 30); if (u < 0) { don(E.ar[0], .85 * g, .08, kk); don(E.ar[1], 1.5 * g, 0, kk); } else { const w = kis(u / .16, 0, 1); don(E.ar[0], kar_(-.3, -1.35 * g, w), 0, kk); don(E.ar[1], .18, 0, kk); } don(f.ust, u < 0 ? -.08 * g : .3 * g, 0, k, u < 0 ? -.35 * g : .3 * g); don(E.l[0], u < 0 ? .5 * g : -.7 * g, -.7 * g, k); don(E.r[0], u < 0 ? -.5 * g : .7 * g, .5 * g, k);
    } else if (a && a.tip === 'mud') { const w = yum(1 - Math.abs(u - .1) / .24); don(E.ar[0], -.95 * w, .12, Math.min(1, dt * 24)); don(E.ar[1], .12, 0, k); f.gv.position.y -= .12 * w; f.gv.rotation.x = -.12 * w; } else if (a && a.tip === 'tut') { kolU(f, 'l', 12, a.y, 34, Math.min(1, k * 2), -1, -1, 0); kolU(f, 'r', -12, a.y, 34, Math.min(1, k * 2), 1, -1, 0); }
  }

  /* ----- stat ----- */
  function stat(sc) {
    const cim = tuval(1024, 704, (x, w, h) => {   // 64 x 44 m, 16 px = 1 m
      const m = 16, cx = w / 2, cy = h / 2; for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#37925a' : '#41a267'; x.fillRect(i * w / 16, 0, w / 16 + 1, h); } const id = x.getImageData(0, 0, w, h), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 12; d[i] += n; d[i + 1] += n; d[i + 2] += n; } x.putImageData(id, 0, 0);
      x.strokeStyle = 'rgba(255,255,255,.92)'; x.lineWidth = 2.4; x.strokeRect(cx - BX * m, cy - BZ * m, BX * 2 * m, BZ * 2 * m); x.beginPath(); x.moveTo(cx, cy - BZ * m); x.lineTo(cx, cy + BZ * m); x.stroke(); x.beginPath(); x.arc(cx, cy, 6 * m, 0, 7); x.stroke();
      x.fillStyle = '#fff'; [[0, 0], [21.5, 0], [-21.5, 0]].forEach(p => { x.beginPath(); x.arc(cx + p[0] * m, cy, 4, 0, 7); x.fill(); });
      [-1, 1].forEach(s => { [[11, 11], [4.5, 5.8]].forEach(k => x.strokeRect(s > 0 ? cx + (BX - k[0]) * m : cx - BX * m, cy - k[1] * m, k[0] * m, k[1] * 2 * m)); x.beginPath(); x.arc(cx + s * 21.5 * m, cy, 5 * m, s > 0 ? Math.PI - .93 : -.93, s > 0 ? Math.PI + .93 : .93); x.stroke(); [-1, 1].forEach(q => { x.beginPath(); x.arc(cx + s * BX * m, cy + q * BZ * m, 14, 0, 7); x.save(); x.clip(); x.restore(); }); });
    });
    const yer = new T.Mesh(new T.PlaneGeometry(64, 44), mat('#fff', { map: cim })); yer.rotation.x = -Math.PI / 2; yer.receiveShadow = true; sc.add(yer);
    const dis = new T.Mesh(new T.PlaneGeometry(200, 140), mat('#2f7f55')); dis.rotation.x = -Math.PI / 2; dis.position.y = -.05; sc.add(dis);
    const ag = tuval(256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 1.6; for (let i = 0; i <= w; i += 11) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let i = 0; i <= h; i += 11) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }), agm = new T.MeshBasicMaterial({ map: ag, transparent: true, side: 2, depthWrite: false, opacity: .8 }), dm = mat('#ffffff', { emissive: '#333' }), aglar = [];
    [-1, 1].forEach(s => {
      const g = new T.Group(); g.position.x = s * BX; sc.add(g); const dir = (a, b) => { const v = b.clone().sub(a), q = new T.Mesh(new T.CylinderGeometry(.1, .1, v.length(), 10), dm); q.position.copy(a).addScaledVector(v, .5); q.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); q.castShadow = true; g.add(q); };
      dir(V3(0, 0, -KG), V3(0, KY, -KG)); dir(V3(0, 0, KG), V3(0, KY, KG)); dir(V3(0, KY, -KG), V3(0, KY, KG));
      const bg = new T.PlaneGeometry(KG * 2, KY, 20, 9), b = new T.Mesh(bg, agm); b.position.set(s * 2, KY / 2, 0); b.rotation.y = -s * Math.PI / 2; g.add(b); aglar.push({ s, m: b, ilk: bg.attributes.position.array.slice(), t: -9, z: 0, y: 0 });
      [-1, 1].forEach(q => { const y = new T.Mesh(new T.PlaneGeometry(2, KY), agm); y.position.set(s, KY / 2, q * KG); g.add(y); }); const u = new T.Mesh(new T.PlaneGeometry(2, KG * 2), agm); u.rotation.x = -Math.PI / 2; u.position.set(s, KY, 0); g.add(u);
      [-1, 1].forEach(q => { const d = new T.Mesh(new T.CylinderGeometry(.04, .04, 1.5, 6), dm); d.position.set(0, .75, q * BZ); g.add(d); const f = new T.Mesh(new T.PlaneGeometry(.6, .4), mat('#ff7a3c', { side: 2 })); f.position.set(-s * .3, 1.3, q * BZ); g.add(f); });
    });
    /* kenardaki VAR monitörü */
    { const g = new T.Group(); g.position.set(3.5, 0, BZ + 1.6); const ay = new T.Mesh(new T.CylinderGeometry(.07, .09, 1.25, 8), mat('#2a3b47')); ay.position.y = .62; const ek = new T.Mesh(new T.BoxGeometry(1.5, .95, .12), mat('#16232b')); ek.position.y = 1.6; const ic = new T.Mesh(new T.PlaneGeometry(1.34, .8), new T.MeshBasicMaterial({ map: tuval(256, 160, (c, w, h) => { c.fillStyle = '#0d5c3c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(12, 12, w - 24, h - 24); c.strokeStyle = '#ff4d3d'; c.beginPath(); c.moveTo(150, 12); c.lineTo(150, h - 12); c.stroke(); c.fillStyle = '#fff'; c.font = '800 44px "Baloo 2",sans-serif'; c.fillText('VAR', 22, 60); }) })); ic.position.set(0, 1.6, -.07); ic.rotation.y = Math.PI; g.add(ay, ek, ic); sc.add(g); }
    /* reklam panoları */
    const pano = (w, x, z, r) => { const t = tuval(1024, 64, (c, a, h) => { const R = ['#134c6e', '#1fb6a6', '#ff7a3c', '#0f3048']; for (let i = 0; i < 4; i++) { c.fillStyle = R[i]; c.fillRect(i * 256, 0, 256, h); c.fillStyle = '#fff'; c.font = '800 34px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(['babavance', 'Transfer Gecesi', 'altyapı A.Ş.', 'babavance'][i], i * 256 + 128, 35); } }); t.wrapS = T.RepeatWrapping; t.repeat.x = w / 28; const p = new T.Mesh(new T.BoxGeometry(w, 1, .15), new T.MeshBasicMaterial({ map: t })); p.position.set(x, .5, z); p.rotation.y = r; sc.add(p); return t; };
    const panolar = [pano(62, 0, -22, 0), pano(42, 33.4, 0, -Math.PI / 2), pano(42, -33.4, 0, Math.PI / 2)];
    /* tribün ve seyirci */
    const bet = mat('#2a5878'), sira = 9, yerler = []; const blok = (w, x, z, r) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = r; sc.add(g); g.updateMatrixWorld(); for (let i = 0; i < sira; i++) { const b = new T.Mesh(new T.BoxGeometry(w, 1.1 + i * .95, 1.5), bet); b.position.set(0, (1.1 + i * .95) / 2, -i * 1.5); g.add(b); for (let q = -w / 2 + .6; q < w / 2 - .4; q += 1.12) if (Math.random() < .9) yerler.push([g.localToWorld(V3(q + (Math.random() - .5) * .3, 1.1 + i * .95, -i * 1.5)), x]); } };
    blok(70, 0, -25, 0); blok(42, 36.5, 1, -Math.PI / 2); blok(42, -36.5, 1, Math.PI / 2);
    const cati = new T.Mesh(new T.BoxGeometry(74, .5, 13), mat('#e9f1f5')); cati.position.set(0, 16.5, -33); cati.rotation.x = .12; sc.add(cati);
    const by = new T.CylinderGeometry(.34, .42, .95, 6), ks = new T.SphereGeometry(.3, 7, 6), dalga = [0, 1, 2, 3].map(() => []), Mx = new T.Matrix4(); yerler.forEach((y, i) => dalga[i * 7 % 4].push(y));
    const halk = dalga.map(L => { const a = new T.InstancedMesh(by, mat('#fff'), L.length), b = new T.InstancedMesh(ks, mat(SARI), L.length); L.forEach((y, i) => { Mx.setPosition(y[0].x, y[0].y + .5, y[0].z); a.setMatrixAt(i, Mx); Mx.setPosition(y[0].x, y[0].y + 1.2, y[0].z); b.setMatrixAt(i, Mx); a.setColorAt(i, new T.Color('#fff')); }); a.frustumCulled = b.frustumCulled = false; sc.add(a, b); return { a, b, L }; });
    [[-34, -38], [34, -38]].forEach(p => { const d = new T.Mesh(new T.CylinderGeometry(.35, .5, 24, 8), mat('#5d7f95')); d.position.set(p[0], 12, p[1]); sc.add(d); const l = new T.Mesh(new T.BoxGeometry(6, 3, .5), new T.MeshBasicMaterial({ color: '#fffbe0' })); l.position.set(p[0], 24.5, p[1]); l.lookAt(0, 0, 0); sc.add(l); });
    return { aglar, halk, panolar };
  }

  /* ----- sahne ----- */
  function ac(cv, kutu, geri) {   // geri: { olay(e), saat(p, parca) }
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); R.outputEncoding = T.sRGBEncoding; let oran = Math.min(devicePixelRatio || 1, 2), golgeli = true; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    const sc = new T.Scene(); sc.background = tuval(4, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b6a97'); g.addColorStop(.6, '#8ec9e8'); g.addColorStop(1, '#ffe0c2'); x.fillStyle = g; x.fillRect(0, 0, w, h); }); sc.fog = new T.Fog('#9fd0e6', 80, 170);
    sc.add(new T.HemisphereLight('#ffffff', '#7fae8c', .85)); const gun = new T.DirectionalLight('#fff3dc', .95); gun.position.set(-14, 30, 22); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); Object.assign(gun.shadow.camera, { left: -36, right: 36, top: 26, bottom: -26, near: 5, far: 80 }); gun.shadow.bias = -.0008; sc.add(gun);
    const ST = stat(sc), kam = new T.PerspectiveCamera(32, 1, .1, 240), kp = V3(0, 16, 36), kb = V3(0, 1, 0); let fov = 32;
    const topD = tuval(256, 128, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#17323f'; for (let i = 0; i < 6; i++) for (let q = 0; q < 3; q++) { x.beginPath(); x.arc(i * 43 + (q % 2 ? 21 : 0) + 8, q * 44 + 20, 11, 0, 7); x.fill(); } });
    const top = new T.Mesh(new T.SphereGeometry(.24, 18, 14), mat('#fff', { map: topD })); top.castShadow = true; sc.add(top); const tg = new T.Mesh(new T.CircleGeometry(.26, 16), new T.MeshBasicMaterial({ color: '#04140c', transparent: true, opacity: .35, depthWrite: false })); tg.rotation.x = -Math.PI / 2; tg.position.y = .025; sc.add(tg);
    const izler = [0, 1, 2, 3, 4, 5].map(i => { const m = new T.Mesh(new T.SphereGeometry(.2 - i * .022, 10, 8), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .32 - i * .045, depthWrite: false })); m.visible = false; sc.add(m); return m; }), izP = [];
    const katman = document.createElement('div'); katman.className = 'mgadlar'; kutu.append(katman); let etk = [], konSon = null;
    let F = [], hk = null, B = null, tkm = null, su = 0, son = 0, raf = 0, kapali = false, cosku = 0, kes = true, mod = 'yayin', sev = null, bekle = null, kKal = 0, yavas = 0, serb = null, drama = null, sonSut = -1, hkH = null, topH = V3(0, 0, 0), topV = V3(0, 0, 0), sahip = -1, benim = 0, C_ = 3;
    /* hava durumu */
    const AYDIN = sc.children.find(o => o.isHemisphereLight), GOK = sc.background, SIS = sc.fog; let yagis = null, hvTip = '';
    function hava(tip) {
      if (tip === hvTip) return; hvTip = tip; if (yagis) { sc.remove(yagis); yagis.geometry.dispose(); yagis.material.dispose(); yagis = null; }
      const gece = tip === 'gece', sis = tip === 'sis', kar = tip === 'kar', yag = tip === 'yagmur';
      sc.background = gece ? new T.Color('#0c1a33') : sis ? new T.Color('#c4d3d8') : yag ? new T.Color('#6f8b9c') : kar ? new T.Color('#b9cddc') : GOK;
      sc.fog = sis ? new T.Fog('#c4d3d8', 30, 78) : yag ? new T.Fog('#8aa3b1', 50, 130) : gece ? new T.Fog('#0c1a33', 80, 170) : kar ? new T.Fog('#c3d6e3', 60, 140) : SIS;
      AYDIN.intensity = gece ? .55 : yag || sis ? .72 : .85; gun.intensity = gece ? .75 : yag || sis ? .55 : .95; gun.color.set(gece ? '#cfe0ff' : '#fff3dc');
      const zemin = sc.children.find(o => o.isMesh && o.geometry.parameters && o.geometry.parameters.width === 64); if (zemin) zemin.material.color.set(kar ? '#ffffff' : '#ffffff'), zemin.material.emissive.set(kar ? '#56636b' : '#000000');
      if (!kar && !yag) return; const n = kar ? 900 : 1100, cizgi = yag ? 2 : 1, a = new Float32Array(n * 3 * cizgi); for (let i = 0; i < n; i++) { const x = Math.random() * 80 - 40, y = Math.random() * 18, z = Math.random() * 60 - 26; for (let q = 0; q < cizgi; q++) a.set([x, y + q * .55, z], (i * cizgi + q) * 3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); yagis = yag ? new T.LineSegments(g, new T.LineBasicMaterial({ color: '#dff1ff', transparent: true, opacity: .55 })) : new T.Points(g, new T.PointsMaterial({ color: '#ffffff', size: .2, transparent: true, opacity: .9 })); yagis.userData = { v: kar ? 1.9 : 17, c: cizgi, kar }; yagis.frustumCulled = false; sc.add(yagis);
    }
    function yagisKare(dt) { if (!yagis) return; const g = yagis.geometry.attributes.position, a = g.array, u = yagis.userData, k = u.c * 3; for (let i = 0; i < a.length; i += k) { let y = a[i + 1] - u.v * dt; if (y < 0) y += 18; a[i + 1] = y; if (u.c > 1) a[i + 4] = y + .55; if (u.kar) a[i] += Math.sin(su * 1.3 + i) * dt * .5; } g.needsUpdate = true; }
    /* kimya çizgileri: bağlı takım arkadaşları yakınken aralarında yerde ince ışık */
    let baglar = [], cizgiler = [];
    function kimyaKur(L) {
      cizgiler.forEach(m => { sc.remove(m); m.material.dispose(); m.geometry.dispose(); }); cizgiler = []; baglar = L || [];
      baglar.forEach(b => { const m = new T.Mesh(new T.PlaneGeometry(1, .13), new T.MeshBasicMaterial({ color: b[2] > 2 ? '#7ff0c8' : '#ffd43f', transparent: true, opacity: 0, depthWrite: false })); m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2; m.visible = false; sc.add(m); cizgiler.push(m); });
    }
    function kimyaKare() { if (cizgiler.length) { cizgiler.forEach(m => { m.visible = false; }); } return; cizgiler.forEach((m, i) => { const b = baglar[i], p = F[b[0]], q = F[b[1]]; if (!p || !q || p.gizli || q.gizli || sev) { m.visible = false; return; } const dx = q.pos.x - p.pos.x, dz = q.pos.z - p.pos.z, u = Math.hypot(dx, dz), o = kis((17 - u) / 6, 0, 1); m.visible = o > .02; if (!m.visible) return; m.position.set((p.pos.x + q.pos.x) / 2, .045, (p.pos.z + q.pos.z) / 2); m.scale.x = Math.max(.01, u - 1.1); m.rotation.y = -Math.atan2(dz, dx); m.material.opacity = o * (.42 + .12 * Math.sin(su * 3 + i)); }); }
    /* arcade efektleri: kıvılcım, toz, konfeti; sarsıntı */
    const parcalar = [], pg = new T.PlaneGeometry(1, 1); let sars = 0;
    function patla(x, y, z, renkler, n, hiz, o) {
      o = o || {}; for (let i = 0; i < n; i++) { if (parcalar.length > 240) break; const m = new T.Mesh(pg, new T.MeshBasicMaterial({ color: renkler[i % renkler.length], side: 2, transparent: true, depthWrite: false })), a = Math.random() * 6.283, h = hiz * (.35 + Math.random() * .65); m.position.set(x, y, z); m.scale.setScalar((o.boy || .16) * (.6 + Math.random() * .8)); sc.add(m); parcalar.push({ m, vx: Math.cos(a) * h, vy: (o.yukari == null ? 1 : o.yukari) * hiz * (.25 + Math.random() * .75), vz: Math.sin(a) * h, t: 0, om: (o.sure || .8) * (.7 + Math.random() * .6), g: o.g == null ? 9 : o.g }); }
    }
    function parcaKare(dt) { for (let i = parcalar.length - 1; i >= 0; i--) { const q = parcalar[i]; q.t += dt; if (q.t > q.om) { sc.remove(q.m); q.m.material.dispose(); parcalar.splice(i, 1); continue; } q.vy -= q.g * dt; q.m.position.x += q.vx * dt; q.m.position.y = Math.max(.05, q.m.position.y + q.vy * dt); q.m.position.z += q.vz * dt; q.m.rotation.x += dt * 7; q.m.rotation.y += dt * 9; q.m.material.opacity = Math.min(1, (1 - q.t / q.om) * 2.2); } }
    const yazilar = [];
    function yazUc(metin, f, cls) { const d = document.createElement('span'); d.className = 'mgfx ' + (cls || ''); d.textContent = metin; katman.append(d); yazilar.push({ d, f, t: 0 }); }
    function yaziKare(dt) { for (let i = yazilar.length - 1; i >= 0; i--) { const q = yazilar[i]; q.t += dt; if (q.t > 1.1 || !q.d.isConnected) { q.d.remove(); yazilar.splice(i, 1); continue; } pr.set(q.f.pos.x, 3.3 + q.t * .7, q.f.pos.z).project(kam); q.d.style.transform = 'translate(' + ((pr.x + 1) / 2 * kutu.clientWidth).toFixed(1) + 'px,' + ((1 - pr.y) / 2 * kutu.clientHeight).toFixed(1) + 'px) translate(-50%,-100%) scale(' + Math.min(1, .5 + q.t * 4) + ')'; q.d.style.opacity = Math.min(1, (1.1 - q.t) * 3); } }
    let izRenk = '#ffffff';
    const izBoya = (c, sure_) => { izRenk = c; izler.forEach((m, i) => { m.material.color.set(c); m.material.opacity = (c === '#ffffff' ? .32 : .75) - i * (c === '#ffffff' ? .045 : .1); m.scale.setScalar(c === '#ffffff' ? 1 : 1.35); }); izP.length = 0; izAc = sure_; };
    /* taktik ve diziliş sahada görünür: üstte takım rozetleri, renkli savunma hattı, ayak halkaları */
    let tkD = null, tkAnahtar = ['', ''], tkFlas = [0, 0]; const tkHat = [], tkHalka = [];
    function taktik(L) {
      tkD = L; let pano = katman.querySelector('.mgtkp'); if (!pano) { pano = document.createElement('div'); pano.className = 'mgtkp'; katman.append(pano); }
      const imza = L.map(q => q.ikon + q.ad + q.dz + q.renk + q.takim).join('|'); if (pano.dataset.i !== imza) { pano.dataset.i = imza; pano.textContent = ''; L.forEach(q => { const d = document.createElement('span'); d.style.setProperty('--r', q.renk); if (q.tk === 'olum') d.className = 'olum'; d.textContent = q.ikon + ' ' + q.ad + ' · ' + (q.dz || ''); pano.append(d); }); }
      L.forEach((q, t) => { const k = q.tk + q.dz; if (tkAnahtar[t] && tkAnahtar[t] !== k) { tkFlas[t] = 3.5; const f = F[t * 7 + 3]; if (f) yazUc(q.ikon + ' ' + q.ad + ' ' + (q.dz || ''), f, 'kim'); } else if (!tkAnahtar[t]) tkFlas[t] = 3.5; tkAnahtar[t] = k; });
    }
    function taktikKare(dt, gizle) {
      if (!tkD || F.length < 14) return; if (!tkHat.length) { for (let t = 0; t < 2; t++) { const m = new T.Mesh(new T.PlaneGeometry(.3, 2 * BZ - 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .045 + t * .004; sc.add(m); tkHat.push(m); } for (let i = 0; i < 14; i++) { const m = new T.Mesh(new T.RingGeometry(.55, .74, 20), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: 2 })); m.rotation.x = -Math.PI / 2; sc.add(m); tkHalka.push(m); } }
      const an_ = performance.now() / 1000;
      tkD.forEach((q, t) => {
        tkFlas[t] = Math.max(0, tkFlas[t] - dt); const a = F[t * 7 + 1], b = F[t * 7 + 2], h = tkHat[t]; h.visible = !gizle && !!a && !!b; if (h.visible) { const x = (a.pos.x + b.pos.x) / 2; h.position.x += (x - h.position.x) * Math.min(1, dt * 4); h.material.color.set(q.renk); h.material.opacity = tkFlas[t] > 0 || q.tk === 'olum' ? .75 : .34; h.scale.x = tkFlas[t] > 0 || q.tk === 'olum' ? 1.8 : 1; }
        const basan = q.tk === 'pres' || q.tk === 'olum' || q.tk === 'hucum' ? F.slice(t * 7 + 1, t * 7 + 7).filter(f => !f.gizli && !f.sak).sort((x, y) => Math.hypot(x.pos.x - topH.x, x.pos.z - topH.z) - Math.hypot(y.pos.x - topH.x, y.pos.z - topH.z)).slice(0, q.tk === 'olum' ? 6 : 2) : [];
        for (let i = 0; i < 7; i++) { const f = F[t * 7 + i], m = tkHalka[t * 7 + i], sicak = basan.includes(f); m.visible = !gizle && !!f && !f.gizli && !f.sak && (sicak || tkFlas[t] > 0); if (!m.visible) continue; m.position.set(f.pos.x, .075, f.pos.z); const n = sicak ? .5 + .5 * Math.sin(an_ * 9 + i) : 0; m.material.color.set(sicak ? (q.tk === 'olum' ? '#ff2230' : q.tk === 'pres' ? '#ff8a1a' : '#ffd43f') : q.renk); m.material.opacity = sicak ? .55 + n * .4 : Math.min(.9, tkFlas[t]); m.scale.setScalar(sicak ? 1 + n * .3 : 1); }
      });
    }
    /* ofsayt çizgisi: savunma hattı sarı, ileride kalan hücumcu kırmızı */
    let ofsG = null, ofsT = 0;
    function ofsCiz(o, sure_) {
      ofsSil(); ofsG = new T.Group(); const serit = (x, renk, gen, op) => { const m = new T.Mesh(new T.PlaneGeometry(gen, 2 * BZ), new T.MeshBasicMaterial({ color: renk, transparent: true, opacity: op, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .06, 0); ofsG.add(m); };
      serit(o.x, '#ffd43f', .22, .98); serit(o.x, '#ffd43f', .9, .28); serit(o.px, '#ff3d4a', .16, .9); const hl = new T.Mesh(new T.RingGeometry(.55, .8, 24), new T.MeshBasicMaterial({ color: '#ff3d4a', side: 2 })); hl.rotation.x = -Math.PI / 2; hl.position.set(o.px, .09, o.pz); ofsG.add(hl); sc.add(ofsG); ofsT = sure_;
    }
    function ofsSil() { if (ofsG) { ofsG.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); sc.remove(ofsG); ofsG = null; } }
    const boyut = () => { const w = kutu.clientWidth, h = kutu.clientHeight; if (!w || !h) return; R.setPixelRatio(oran); R.setSize(w, h, false); kam.aspect = w / h; }; const ro = new ResizeObserver(boyut); ro.observe(kutu); boyut();

    function takimlar(L, ben_) {
      F.concat(hk ? [hk] : []).forEach(f => { sc.remove(f.kok); Object.values(f.m).forEach(m => { if (m.map && m !== f.m.yuz) m.map.dispose(); m.dispose(); }); }); tkm = L; benim = ben_ > 0 ? 1 : 0; F = [];
      L.forEach((t, ti) => t.k.forEach((o, i) => { const f = figurYap(o, t.r, i === 0, false, t.f); f.takim = ti; f.yuva = i; f.golge.visible = !golgeli; f.dy = ti ? -1 : 1; sc.add(f.kok); F.push(f); f.toz = p => patla(p.x, .1, p.z, ['#d8f0cc'], 2, 1.3, { sure: .35, boy: .12, yukari: .7 }); })); katman.textContent = ''; etk = F.map(f => { const d = document.createElement('span'); d.className = 'mgad'; d.style.setProperty('--t', tkm[f.takim].r); d.style.setProperty('--y', parlak(tkm[f.takim].r) > .5 ? '#10242a' : '#fff'); const b = document.createElement('b'); b.textContent = kitle(f.o.p[0]); if (f.o.p[6]) { const r = document.createElement('em'); r.textContent = f.o.p[6]; if (f.o.p[6] >= 86) r.className = 'yildiz'; b.prepend(r); } const k = document.createElement('span'); k.className = 'kon'; const i = document.createElement('i'); k.append(i); d.append(b, k); katman.append(d); return { d, bar: i, kon: -1, acik: null }; }); hk = figurYap({ p: ['Hakem', '', '', 'DF'], no: 3 }, '#23292e', false, true); hk.golge.visible = !golgeli; hk.pos.set(-4, 0, 7); sc.add(hk.kok);
      const rr = L.map(t => lin(t.r)), b = lin('#e8eef2'); ST.halk.forEach(h => { h.L.forEach((y, i) => { const v = Math.random(), t = y[1] ? (y[1] < 0 ? 0 : 1) : y[0].x < 0 ? 0 : 1; h.a.setColorAt(i, v < .68 ? rr[t] : v < .84 ? b : rr[1 - t]); }); h.a.instanceColor.needsUpdate = true; }); kes = true; sev = null; bekle = null; kKal = 0; serb = null;
    }
    /* bant: { L: [parça], p: oynatma anı, e: işlenen olay anı } */
    function bant(b, sure_) { B = b; C_ = sure_ || 3; sev = null; kes = true; F.forEach(f => { f.an = []; f.poz = null; f.zip = 0; f.gizli = 0; f.sak = 0; }); if (!B.L.length) return; const s = B.L[B.L.length - 1]; if (B.p == null) { B.p = B.L[0].t; B.e = B.p - .01; } else if (s.s - B.p > 3.2) { B.p = Math.max(s.t, s.s - 1.4); B.e = B.p; } B.L.forEach(animEkle); }
    function parca(c) { if (B.p == null) { B.p = c.t; B.e = c.t - .01; } animEkle(c); }
    function animEkle(c) {
      c.ol.forEach(e => { const f = F[e.i], ek = (g, a) => { if (!g) return; g.an.push(a); g.an.sort((x, y) => x.t - y.t); }, t = e.t; if (e.tip === 'pas' || e.tip === 'sut' && !e.kafa) ek(f, { tip: 'vur', t, bas: t - .17, son: t + .3, g: e.tip === 'sut' || e.uz ? 1 : .62 }); else if (e.tip === 'kafa') ek(f, { tip: 'kafa', t, bas: t - .26, son: t + .27 }); else if (e.tip === 'mud') ek(f, { tip: 'mud', t, bas: t - .05, son: t + .34 }); else if (e.tip === 'blok') ek(f, { tip: 'mud', t, bas: t - .15, son: t + .3 }); else if (e.tip === 'kay') ek(f, { tip: 'kay', t, bas: t, son: t + 1.05 });
        else if (e.tip === 'komik' && e.tur !== 'sektirdi') ek(f, { tip: 'dus', t, bas: t, son: t + 1.3 }); else if (e.tip === 'faul') ek(F[e.k], { tip: 'dus', t: t + .05, bas: t + .05, son: t + 1.45 }); else if (e.tip === 'dal') ek(f, { tip: 'dal', t, bas: t - .06, son: t + e.sr + 1, e }); else if (e.tip === 'kurt' && f && !f.an.some(a => a.tip === 'dal' && t - a.t < 1.2)) ek(f, { tip: 'tut', t, bas: t - .2, son: t + .3, y: e.tut ? -14 : 4 }); });
    }
    const parcaBul = p => { const L = B.L; for (let i = L.length - 1; i >= 0; i--) if (p >= L[i].t - 1e-6) return i; return 0; };
    const kareAl = (ci, i) => { const c = B.L[ci], n = c.f.length; if (i < 0) { const o = B.L[ci - 1]; return c.kes || !o ? c.f[0] : o.f[Math.max(0, o.f.length - 1 + i)]; } if (i >= n) { const s = B.L[ci + 1]; return !s || s.kes ? c.f[n - 1] : s.f[Math.min(s.f.length - 1, i - n + 1)]; } return c.f[i]; };
    const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), crv = (a, b, c, d, t) => .5 * ((c - a) + 2 * (2 * a - 5 * b + 4 * c - d) * t + 3 * (3 * b - a - 3 * c + d) * t * t);
    let sonParca = null;
    function oynat(dt) {   // bandı ilerlet, oyuncuları ve topu yerleştir
      if (!B || B.p == null || !B.L.length) return; const s = B.L[B.L.length - 1]; let lag = (s.s - B.p) / (B.hiz || 1); if (lag > 7) { B.p = s.s - 1.5; B.e = B.p; kes = true; lag = 1.5; } let hz = lag > 3.7 ? 1.2 : 1; if (yavas > 0) { yavas -= dt; hz = .42; } hz *= B.hiz || 1; B.p = Math.min(s.s, B.p + dt * hz);
      while (B.L.length > 6 && B.L[1].t < B.p - 6) B.L.shift(); const ci = parcaBul(B.p), c = B.L[ci]; if (c !== sonParca) { if (c.kes) { kes = true; F.forEach(f => { f.poz = null; f.zip = 0; f.dalT = 0; }); } sonParca = c; }
      const x = kis((B.p - c.t) * HZ, 0, c.f.length - 1), i = Math.min(Math.floor(x), Math.max(0, c.f.length - 2)), u = x - i, a = kareAl(ci, i - 1), b = kareAl(ci, i), d = kareAl(ci, i + 1), e = kareAl(ci, i + 2), dur = B.p >= s.s - .001;
      topV.set((d[0] - b[0]) * HZ / 100, (d[1] - b[1]) * HZ / 100, (d[2] - b[2]) * HZ / 100); topH.set((b[0] + (d[0] - b[0]) * u) / 100, (b[1] + (d[1] - b[1]) * u) / 100, (b[2] + (d[2] - b[2]) * u) / 100); sahip = b[3];
      F.forEach((f, n) => { const q = 4 + n * 2; f.pos.set(cr(a[q], b[q], d[q], e[q], u) / 100, 0, cr(a[q + 1], b[q + 1], d[q + 1], e[q + 1], u) / 100); if (dur) f.hiz.multiplyScalar(Math.exp(-dt * 5)); else f.hiz.set(crv(a[q], b[q], d[q], e[q], u) * HZ / 100, 0, crv(a[q + 1], b[q + 1], d[q + 1], e[q + 1], u) * HZ / 100); const v = Math.hypot(f.hiz.x, f.hiz.z); if (v > 1.1) f.yon = Math.atan2(f.hiz.x, f.hiz.z); else if (v < .9) f.yon = Math.atan2(topH.x - f.pos.x, topH.z - f.pos.z); if (f.kaleci && (v < 3.2 || (f.an[0] && f.an[0].tip === 'dal'))) f.yon = f.dy * Math.PI / 2; f.elde = f.kaleci && sahip === n && topH.y > .6; f.gizli = Math.abs(f.pos.z) > 21.2; if (kes) f.kok.rotation.y = f.yon; });
      if (dur) topV.set(0, 0, 0); top.position.copy(topH); if (F[sahip] && F[sahip].elde) { const f = F[sahip]; top.position.set(f.pos.x + Math.sin(f.kok.rotation.y) * .36, 1.34, f.pos.z + Math.cos(f.kok.rotation.y) * .36); }
      for (const ol of c.ol) if (ol.t > B.e && ol.t <= B.p + 1e-6) islet(ol); const o2 = B.L[ci - 1]; if (o2) for (const ol of o2.ol) if (ol.t > B.e && ol.t <= B.p) islet(ol); B.e = B.p; konSon = c.kon; geri.saat(B.p, c);
      return dur;
    }
    function islet(e) {
      const f = F[e.i]; if (e.tip === 'sut') { sonSut = e.i; if (f && Math.abs(topH.x) > 13) { const d = topH.x > 0 ? 1 : -1, ux = d * BX - topH.x, uz = -topH.z, u = Math.hypot(ux, uz) || 1; drama = { t: 1.7, x: topH.x, z: topH.z, ux: ux / u, uz: uz / u, d }; yavas = Math.max(yavas, .75); } if (B.L.some(c => c.ol.some(q => q.tip === 'dal' && q.t >= e.t && q.t < e.t + .6))) yavas = .5; izBoya(e.tur === 'fuze' ? '#ff7a1a' : e.tur === 'plase' ? '#5ad1ff' : e.tur === 'asirtma' ? '#c79bff' : '#ffffff', 1.1); patla(topH.x, .35, topH.z, e.tur === 'fuze' ? ['#ff7a1a', '#ffd43f', '#ff3d1a'] : ['#ffffff', '#dff6ff'], e.tur === 'fuze' ? 22 : 9, e.tur === 'fuze' ? 6 : 3.5, { sure: .45, boy: .15 }); if (e.tur === 'fuze') { sars = Math.max(sars, .22); if (f) yazUc('🔥 FÜZE!', f, 'fuze'); } }
      if (e.tip === 'pas') { const bg = baglar.find(q => (q[0] === e.i && q[1] === e.k) || (q[1] === e.i && q[0] === e.k)), a = F[e.k]; if (bg && f && a) { izBoya('#ffe066', .8); [f, a].forEach(q => patla(q.pos.x, 1.2, q.pos.z, ['#ffe066', '#7ff0c8', '#ffffff'], 12, 3, { sure: .6, boy: .14, g: 3 })); yazUc('✨ Kimya', a, 'kim'); } else if (izAc <= 0) izRenk = '#ffffff'; }
      if (e.tip === 'kay' && f) patla(f.pos.x, .15, f.pos.z, ['#b9e3a8', '#e9f7dd'], 14, 3.2, { sure: .55, yukari: .6 });
      if (drama && (e.tip === 'direk' || e.tip === 'aut' || e.tip === 'kurt')) { const v = F[sonSut], kim = e.tip === 'kurt' && f ? f : v; if (kim) yazUc(e.tip === 'direk' ? '😱 DİREK!' : e.tip === 'kurt' ? '🧤 NE KURTARIŞ!' : '😩 KAÇTI!', kim, 'kacti'); if (v) { v.an.push({ tip: 'eyvah', t: e.t, bas: e.t + .15, son: e.t + 1.9 }); v.an.sort((x, y) => x.t - y.t); } drama.t = Math.max(drama.t, 1); drama.yuz = v; drama.son = 1; }
      if (e.tip === 'ofsayt') { ofsCiz(e, 2.8); if (f) yazUc('🚩 OFSAYT', f, 'kacti'); drama = { t: 2.3, ofs: e }; }
      if (e.tip === 'direk') { sars = .35; patla(topH.x, topH.y, topH.z, ['#ffd43f', '#ffffff'], 20, 5, { sure: .5 }); }
      if (e.tip === 'kurt' && f) patla(topH.x, topH.y, topH.z, ['#ffffff', '#5ad1ff'], 16, 4.5, { sure: .45 });
      if (e.tip === 'gol' || e.tip === 'pgol') { sars = .5; if (f && tkm) patla(topH.x, 1.6, topH.z, [tkm[f.takim].r, '#ffd43f', '#ffffff'], 80, 8, { sure: 1.6, boy: .24, g: 6 }); const a = ST.aglar[topH.x > 0 ? 1 : 0]; a.t = su; a.z = topH.z; a.y = topH.y; cosku = 1; if (e.tip === 'gol') sev = { e, f, t: 0, C: e.inc ? 5.4 : e.iptal ? Math.min(C_, 1.9) : C_, X: kis(f.pos.x, -22, 22), Z: Math.min(14, f.pos.z + 5) }; }
      if (e.tip === 'direk' || e.tip === 'kurt') cosku = Math.max(cosku, .5);
      if (e.tip === 'faul') hkH = { x: f.pos.x - 1.6, z: f.pos.z + 1.3, t: 1.6, bak: f }; if (e.tip === 'sari' || e.tip === 'kirmizi') { hkH = { x: f.pos.x - 1.5, z: f.pos.z + 1.1, t: 2, bak: f }; hk.kart.material.color.copy(lin(e.tip === 'sari' ? '#ffd400' : '#e5211d')); kartB = .25; kKal = Math.max(kKal, 0); kartF = 1.5; }
      if (e.tip === 'sakat' && f) f.sakat = 1; geri.olay(e, f);
    }
    let izAc = 0, kartB = 0, kartF = 0;
    const hed = V3(0, 0, 0), bak_ = V3(0, 0, 0);
    function git(f, x, z, vm, dt) { const dx = x - f.pos.x, dz = z - f.pos.z, u = Math.hypot(dx, dz), v = Math.min(vm, u * 3.4), k = 1 - Math.exp(-dt * 7); f.hiz.x += ((u ? dx / u * v : 0) - f.hiz.x) * k; f.hiz.z += ((u ? dz / u * v : 0) - f.hiz.z) * k; f.pos.x += f.hiz.x * dt; f.pos.z += f.hiz.z * dt; if (Math.hypot(f.hiz.x, f.hiz.z) > .9) f.yon = Math.atan2(f.hiz.x, f.hiz.z); }
    function hakemKare(dt) { hk.gizli = sev && sev.t > .4 && !(sev.e.inc && sev.t > 1.5) ? 1 : 0; if (sev && sev.e.inc && sev.t > 1.5) { const t = sev.t; if (!sev.hk) { sev.hk = 1; hk.pos.set(3.5, 0, BZ - 6); } if (t < 3.9) { git(hk, 3.5, BZ + .2, 8, dt); if (Math.hypot(3.5 - hk.pos.x, BZ + .2 - hk.pos.z) < .5) hk.yon = 0; } else { git(hk, 3.5, BZ - 4.5, 8, dt); if (t > 4.5) { hk.hiz.set(0, 0, 0); hk.yon = 0; } } return; } let x = kis(topH.x * .8 - 3, -24, 24), z = kis(topH.z * .5 + 7, -14, 16), v = 6.4; if (hkH) { hkH.t -= dt; x = hkH.x; z = hkH.z; v = 9; if (hkH.t < 0) hkH = null; } git(hk, x, z, v, dt); if (hkH && Math.hypot(hk.hiz.x, hk.hiz.z) < 1.6) hk.yon = Math.atan2(hkH.bak.pos.x - hk.pos.x, hkH.bak.pos.z - hk.pos.z); if (kartB > 0 && (kartB -= dt) <= 0) { hk.kartT = 1.2; } hk.kart.visible = hk.kartT > 0; if (kartF > 0) kartF -= dt; }
    /* gol sevinci: golcü kameraya koşar, pozunu verir, kamera yüzüne sokulur */
    function sevinmek(dt) {
      const s = sev, f = s.f, t = s.t += dt, kay = (SEVINC[f.tip] || {}).g === 'kay', iptal = s.e.iptal && t > (s.e.inc ? 4.2 : 1.25), V_ = .7; top.position.y = Math.max(.24, top.position.y - dt * 5); top.position.x += (Math.sign(top.position.x) * 31.3 - top.position.x) * dt * 3; cosku = iptal ? 0 : 1; const g = F[(1 - f.takim) * 7]; f.an = f.an.filter(a => a.tip === 'dal');
      if (t < V_) { git(f, s.X, s.Z, 8.5, dt); f.ucus = t > .25 && !iptal ? 1 : 0; } else if (iptal) { f.poz = null; f.ucus = 0; f.hiz.multiplyScalar(.9); } else { f.ucus = 0; if (f.poz == null) { f.poz = 0; s.X = f.pos.x; s.Z = f.pos.z; if (kay) f.kx = Math.sign(f.hiz.x) || 1; } f.poz += dt; f.hiz.multiplyScalar(Math.exp(-dt * 9)); f.pos.addScaledVector(f.hiz, dt); let df = Math.atan2(Math.sin(-f.yon), Math.cos(-f.yon)); f.yon += df * (1 - Math.exp(-dt * 6)); if (kay) { s.k = (s.k == null ? 1 : s.k) * Math.exp(-dt * 3.4); f.pos.z = s.Z + 2.4 * (1 - s.k); } }
      /* takım arkadaşları sırayla yetişip golcünün arkasında yarım halka olur, rakip başını tutar */
      F.forEach(q => { if (q === f || q.gizli) return; if (q.takim === f.takim && q.yuva) { const n = q.yuva - 1, ac = Math.PI * (.5 + (n % 6) * .2), r = 1.55 + (n % 3) * .5, X = f.pos.x + Math.sin(ac) * r * 1.35, Z = f.pos.z + Math.cos(ac) * r - .25; if (t > .12 * (n % 5)) git(q, X, Z, 8 + n % 3, dt); const y = Math.hypot(X - q.pos.x, Z - q.pos.z) < 1.1; q.zip = y && !iptal ? 1 : 0; if (y) q.yon = Math.atan2(f.pos.x - q.pos.x, f.pos.z - q.pos.z + 1.2); } else { q.hiz.multiplyScalar(Math.exp(-dt * 3)); q.uzgun = iptal || t < .3 ? 0 : 1 + q.o.no % 2; q.sak = t > .9 && Math.hypot(q.pos.x - f.pos.x, q.pos.z - f.pos.z) < 6 && q.pos.z > f.pos.z - .5; } });
      const dar = kam.aspect < 1.1 ? 1.12 : 1; drama = null; if (t < .4) return kameraOyun(dt); const w = t - .4, ilk = !s.kam; s.kam = 1; const yk = yum((t - V_ - .35) / 1.1), uz = kar_(6.6, 3.1, yk) * dar, by = (kay ? 1.35 : 2.02) + (f.gv.position.y - H0) * .5; fov = 34;
      if (!(s.e.inc && t > 1.5)) { hed.set(f.pos.x + kar_(1.6, .55, yk) + Math.sin(w * .8) * .75, kar_(1.5, by - .05, yk), f.pos.z + uz + (kay ? 1.6 : 0)); bak_.set(f.pos.x, kar_(1.35, by - .12, yk), f.pos.z); if (ilk) { kp.copy(hed); kb.copy(bak_); } kp.lerp(hed, 1 - Math.exp(-dt * 8)); kb.lerp(bak_, 1 - Math.exp(-dt * 10)); }
      if (s.e.inc && t > 1.5) { const m = t < 3.9; hed.set(hk.pos.x + (m ? 1.9 : 3.4), m ? 2.4 : 2.1, hk.pos.z + (m ? -3.6 : 2.9)); bak_.set(hk.pos.x, 1.55, hk.pos.z + (m ? 1 : 0)); fov = 36; kp.lerp(hed, 1 - Math.exp(-dt * 6)); kb.lerp(bak_, 1 - Math.exp(-dt * 8)); }
      if (s.e.ofs && t > 3.9) { if (!s.cz) { s.cz = 1; ofsCiz(s.e.ofs, 2); } const q = s.e.ofs, dar_ = kam.aspect < 1; hed.set(q.x + .01, dar_ ? 17 : 12, BZ + (dar_ ? 9 : 7)); bak_.set(q.x, 0, q.pz * .5); fov = dar_ ? 44 : 34; kp.lerp(hed, 1 - Math.exp(-dt * 9)); kb.lerp(bak_, 1 - Math.exp(-dt * 10)); }
      if (t > s.C && B.L[B.L.length - 1].t >= s.e.t) { const n = B.L.find(c => c.t >= s.e.t - .001 && c.kes); if (n || t > s.C + 6) { sev = null; F.forEach(q => { q.poz = null; q.zip = 0; q.sak = 0; q.ucus = 0; q.uzgun = 0; }); if (n) { B.p = n.t + .001; B.e = Math.max(n.t, s.e.t) + .001; } } }
    }
    function kameraKarar(dt) {   // vuranın arkasından
      const c = bekle || serb, f = F[c.kim], d = !c.seri && c.y ? -1 : 1; if (!f) return; const gx = d * BX, nx = c.tip === 'pen' ? d * (BX - 8.5) : topH.x, nz = c.tip === 'pen' ? 0 : topH.z, dx = gx - nx, dz = -nz, u = Math.hypot(dx, dz) || 1, o = c.ilkX || (c.ilkX = [nx, nz, dx / u, dz / u]), g = c.tip === 'pen' ? 4.6 : 5.2; hed.set(o[0] - o[2] * g - o[3] * 1.3, 2.9, o[1] - o[3] * g + o[2] * 1.3); bak_.set(gx, bekle && bekle.hazir ? -1.3 : .9, 0); bak_.lerp(top.position, .12); fov = kam.aspect < 1 ? 48 : 36; const k = 1 - Math.exp(-dt * (c.kesik ? 60 : 4.5)); c.kesik = 0; kp.lerp(hed, k); kb.lerp(bak_, k);
    }
    function kameraDrama(dt) {   // şutu vuranın omzundan izle, kaçarsa yüzüne dön
      const o = drama, dar = kam.aspect < 1, v = o.yuz; if (o.ofs) { const q = o.ofs; hed.set(q.x + .01, dar ? 17 : 12, BZ + (dar ? 9 : 7)); bak_.set(q.x, 0, q.pz * .5); fov = dar ? 44 : 34; } else if (v && o.son && o.t < .7) { hed.set(v.pos.x - o.d * 1.2, 1.9, v.pos.z + 4.2); bak_.set(v.pos.x, 1.45, v.pos.z); fov = 34; } else { hed.set(o.x - o.ux * 7 - o.uz * 2.2, 3.2, o.z - o.uz * 7 + o.ux * 2.2); bak_.set(o.d * BX, .9, 0); bak_.lerp(top.position, .5); fov = dar ? 46 : 34; }
      const k = 1 - Math.exp(-dt * 5.5); kp.lerp(hed, k); kb.lerp(bak_, k); top.position.copy(topH);
    }
    function kameraSeri(dt) {   // seri penaltıda atışlar arasında da kamera hep noktanın arkasında, kaleye bakar
      const dar = kam.aspect < 1; hed.set(BX - 17.5, 2.9, -2.6); bak_.set(BX, .4, 0); fov = dar ? 48 : 36; const k = kes ? 1 : 1 - Math.exp(-dt * 6); kes = false; kp.lerp(hed, k); kb.lerp(bak_, k); top.position.copy(topH);
    }
    function kameraOyun(dt) {
      const dar = kam.aspect < 1.15, x = topH.x, z = topH.z, on = kis(topV.x * .16, -3.5, 3.5), yk = yum((Math.abs(x) - 12) / 12); let hz = 3.2;
      if (mod === 'yukari') { hed.set(x * .62, dar ? 40 : 34, z * .25 + 14); bak_.set(x * .62 + on * .4, 0, z * .25 - 1.5); fov = 36; hz = 2.4; }
      else if (mod === 'arka') { const d = benim ? -1 : 1; hed.set(kis(x - d * 13, -38, 38), 7.6, z * .55 + .01); bak_.set(x + d * 9, .4, z * .45); fov = dar ? 50 : 42; hz = 3; }
      else { hed.set(kis(x * .8 + on, -23, 23), (dar ? 11.5 : 13) - yk * 2, (dar ? 27 : 31) + z * .15 - yk * 3); bak_.set(kis(x * .93 + on, -27, 27), .6, z * .42 - 1); fov = (dar ? 36 : 29) - yk * 4; }
      if (kes) { kp.copy(hed); kb.copy(bak_); kes = false; } const k = 1 - Math.exp(-dt * hz); kp.lerp(hed, k); kb.lerp(bak_, 1 - Math.exp(-dt * (hz + 1)));
    }
    const pr = V3(0, 0, 0);
    /* herkesin başında adı ve yıldırımlı kondisyon barı; topu alan büyür */
    function etiketle(gizle) {
      const W = kutu.clientWidth, H = kutu.clientHeight; etk.forEach((e, i) => { const f = F[i]; let gor = !gizle && f && !f.gizli && !f.sak; if (gor) { pr.set(f.pos.x, 2.62, f.pos.z).project(kam); gor = pr.z < 1 && Math.abs(pr.x) < 1.05 && pr.y > -1 && pr.y < .97; }
        if (gor !== e.acik) { e.acik = gor; e.d.style.display = gor ? '' : 'none'; } if (!gor) return; const top_ = sahip === i; if (top_ !== e.top) { e.top = top_; e.d.classList.toggle('topta', top_); }
        e.d.style.transform = 'translate(' + ((pr.x + 1) / 2 * W).toFixed(1) + 'px,' + ((1 - pr.y) / 2 * H).toFixed(1) + 'px) translate(-50%,-100%)';
        const k = konSon ? konSon[i] : 100; if (k !== e.kon) { e.kon = k; e.bar.style.width = k + '%'; e.bar.style.background = k > 65 ? '#2fd58a' : k > 42 ? '#ffd43f' : '#ff5a4a'; e.d.classList.toggle('yorgun', k <= 42); }
        if (f.sakat && !e.sak) { e.sak = 1; e.d.firstChild.append(' 🩹'); } });
    }
    let agir = 0, say = 0, galeri = null, seriM = false;
    function kare(n) {
      if (kapali) return; raf = requestAnimationFrame(kare); if (document.hidden || !F.length) { son = n; return; } if (!cv.isConnected) return kapat(); const ham = (n - son) / 1000, dt = kis(ham, .001, .12); son = n; su += dt; const now = B && B.p != null ? B.p : 0;
      if (galeri) { galeri(F, kp, kb, dt); fov = 32; } else { if (sev) sevinmek(dt); else { oynat(dt); if (!sev) { if (bekle && B.p >= B.L[B.L.length - 1].s - .03) { bekle.hazir = 1; kKal = { pen: 3.3, fk: 2.3, karsi: 1.3 }[bekle.tip]; serb = bekle; } if ((bekle && bekle.hazir) || (kKal > 0 && serb)) { if (!bekle || !bekle.hazir) kKal -= dt; kameraKarar(dt); if (kKal <= 0) serb = null; } else if (seriM) { drama = null; kameraSeri(dt); } else if (drama && (drama.t -= dt) > 0) kameraDrama(dt); else { drama = null; kameraOyun(dt); } } } hakemKare(dt); }
      yagisKare(dt); kimyaKare(); parcaKare(dt); yaziKare(dt); if (ofsG && (ofsT -= dt) <= 0) ofsSil(); taktikKare(dt, !!(sev || galeri)); etiketle(sev || galeri || (bekle && bekle.hazir) || (kKal > 0 && serb)); for (let i = 0, d = Math.min(dt, .05); i < F.length; i++) figurKare(F[i], d * (sev || galeri ? 1 : B && B.hiz || 1), su, now); figurKare(hk, Math.min(dt, .05), su, now);
      const v = Math.hypot(topV.x, topV.z); if (v > .3) { pr.set(topV.z / v, 0, -topV.x / v); top.rotateOnWorldAxis(pr, v * dt / .3); } tg.position.x = top.position.x; tg.position.z = top.position.z; tg.visible = !golgeli; tg.scale.setScalar(Math.max(.4, 1 - top.position.y * .1));
      if (izAc > 0) { izAc -= dt; izP.unshift(top.position.clone()); if (izP.length > 14) izP.pop(); } izler.forEach((m, i) => { const q = izP[(i + 1) * 2]; m.visible = izAc > 0 && !!q && !sev; if (q) m.position.copy(q); });
      cosku = Math.max(0, cosku - dt * .35); ST.halk.forEach((h, i) => { h.a.position.y = h.b.position.y = Math.max(0, Math.sin(su * (cosku > .1 ? 11 : 2) + i * 1.6)) * (.05 + cosku * .55); }); ST.panolar.forEach(p => { p.offset.x += dt * .02; });
      ST.aglar.forEach(a => { const u = su - a.t; if (u > 1.4) return; const g = a.m.geometry.attributes.position, s = Math.exp(-u * 3) * Math.cos(u * 14) * .9 + (u < .1 ? .3 : 0); for (let i = 0; i < g.count; i++) { const zx = a.ilk[i * 3] * a.s, yy = a.ilk[i * 3 + 1] + KY / 2, m = Math.exp(-((zx - a.z) ** 2 + (yy - a.y) ** 2) * .9); g.array[i * 3 + 2] = -m * s; } g.needsUpdate = true; });
      if (Math.abs(kam.fov - fov) > .05 || kam.as !== kam.aspect) { kam.fov += (fov - kam.fov) * (sev && sev.t < .5 ? 1 : 1 - Math.exp(-dt * 5)); kam.as = kam.aspect; kam.updateProjectionMatrix(); } kam.position.copy(kp); if (sars > .01) { sars *= Math.exp(-dt * 6); kam.position.x += (Math.random() - .5) * sars; kam.position.y += (Math.random() - .5) * sars * .7; } kam.lookAt(kb); R.render(sc, kam);
      if (ham < .5) { agir = agir * .95 + ham * .05; if (++say > 90 && agir > .03) { say = 0; if (oran > 1) { oran = Math.max(1, oran - .5); boyut(); } else if (golgeli) { golgeli = false; gun.castShadow = false; F.concat(hk).forEach(f => { f.golge.visible = true; }); } } }
    }
    function kapat() { if (kapali) return; kapali = true; cancelAnimationFrame(raf); ro.disconnect(); katman.remove(); sc.traverse(o => { if (o.geometry && !Object.values(G).includes(o.geometry)) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); for (const k in yuzler) delete yuzler[k]; R.dispose(); if (R.forceContextLoss) R.forceContextLoss(); }
    raf = requestAnimationFrame(n => { son = n; kare(n); });
    return { takimlar, hava, kimya: kimyaKur, bant, parca, kapat, kamera: m => { mod = m; kes = true; }, taktik, seri: v => { if (seriM !== !!v) { seriM = !!v; kes = true; const p = katman.querySelector('.mgtkp'); if (p) p.hidden = seriM; } }, karar: c => { if (c) { bekle = Object.assign({}, c, { kesik: c.seri ? 1 : 0 }); serb = null; } else bekle = null; }, hazir: () => !!(bekle && bekle.hazir), galeri: f => { galeri = f; }, _: { get F() { return F; }, get sev() { return sev; }, get B() { return B; }, kam } };
  }
  const st = document.createElement('style'); st.textContent = `
.mgadlar{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:1}
.mgad{position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center;gap:2px;white-space:nowrap;line-height:1}
.mgad b{font-size:10px;font-weight:800;padding:2px 6px 2px;border-radius:99px;background:rgba(6,22,24,.74);color:#fff;border-bottom:2px solid var(--t)}
.mgad b em{font-style:normal;background:#fff;color:#10242a;border-radius:99px;padding:0 4px;margin:0 3px 0 -3px;font-variant-numeric:tabular-nums}.mgad b em.yildiz{background:#ffd43f}
.mgfx{position:absolute;left:0;top:0;z-index:3;font-weight:800;font-size:14px;padding:4px 10px;border-radius:99px;white-space:nowrap;box-shadow:0 0 14px rgba(255,255,255,.5)}.mgtkp{position:absolute;left:58px;right:58px;top:6px;z-index:2;display:flex;flex-direction:column;align-items:center;gap:3px;pointer-events:none}.mgtkp span{font-size:11px;font-weight:800;color:#fff;background:rgba(10,24,28,.72);border-left:5px solid var(--r);border-radius:8px;padding:2px 8px;white-space:nowrap}.mgtkp span.olum{background:#b3121f}
.mgfx.kacti{background:#10242a;color:#fff;font-size:17px;border:2px solid #ffd43f}.mgfx.kim{background:#ffe066;color:#3a2c00}.mgfx.fuze{background:linear-gradient(90deg,#ff3d1a,#ff9a1a);color:#fff;font-size:17px}
.mgad .kon{position:relative;display:block;width:30px;height:4px;border-radius:4px;background:rgba(6,22,24,.66);margin-left:8px}
.mgad .kon::before{content:"⚡";position:absolute;left:-10px;top:50%;transform:translateY(-50%);font-size:9px}
.mgad .kon i{display:block;height:100%;width:100%;border-radius:4px;background:#2fd58a;transition:width .5s,background .5s}
.mgad.topta{z-index:2}.mgad.topta b{font-size:12.5px;padding:3px 9px;background:var(--t);color:var(--y);border-bottom-color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.4)}
.mgad.topta .kon{width:42px;height:6px}.mgad.yorgun .kon::before{animation:yrg .6s steps(2) infinite}@keyframes yrg{to{opacity:.15}}
@media(min-width:900px){.mgad b{font-size:12px;padding:3px 8px}.mgad .kon{width:42px;height:5px}.mgad .kon::before{font-size:11px;left:-12px}.mgad.topta b{font-size:14.5px}.mgad.topta .kon{width:56px}}`; document.head.append(st);
  return { ac };
})();
