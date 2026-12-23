/* Transfer Gecesi 3D sahası (three.js r128). kadro-mac.js atağın senaryosunu verir, burası oynatır.
   Figürler 2D sevinç çizimleriyle aynı ölçüde kurulur, böylece SEVINC pozları olduğu gibi 3D'de çalışır. */
window.SAHA = (() => {
  const T = window.THREE; if (!T) return null;
  const BX = 30, BZ = 20, KG = 3.1, KY = 2.5, OL = .0135;           // yarı boy, yarı en, kale yarı eni, kale boyu, figür ölçeği
  const V3 = (x, y, z) => new T.Vector3(x, y, z), kis = (v, a, b) => Math.max(a, Math.min(b, v)), yum = k => { k = kis(k, 0, 1); return k * k * (3 - 2 * k); };
  const rast = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const tuval = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
  const SARI = '#ffd566', KOYU = '#c98f1e', SAC = ['#2a2320', '#3b4a52', '#5a3a22', '#1c1c1c', '#8a5a2b', '#d8b25a'];
  const parlak = h => { const c = new T.Color(h); return c.r * .3 + c.g * .59 + c.b * .11; };

  /* ----- figür ----- */
  const G = {};
  function geo() {
    if (G.kafa) return; const silindir = (a, b, h) => { const g = new T.CylinderGeometry(a, b, h, 12); g.translate(0, -h / 2, 0); return g; };
    G.kafa = new T.SphereGeometry(29, 24, 18); G.sac = new T.SphereGeometry(30.5, 20, 12, 0, 7, 0, 1.45); G.top = new T.SphereGeometry(33, 18, 12, 0, 7, 0, 1.7); G.dik = new T.ConeGeometry(8, 20, 6);
    const lt = [[0, 0], [21, 0], [24, 6], [25, 30], [29, 62], [28, 72], [18, 79], [0, 80]].map(p => new T.Vector2(p[0], p[1])); G.govde = new T.LatheGeometry(lt, 24); G.govde.scale(1, 1, .64);
    G.boyun = new T.CylinderGeometry(8, 9, 14, 10); G.kol = silindir(7, 6.2, 31); G.yen = silindir(10.5, 9.5, 19); G.onk = silindir(6.2, 5.2, 27); G.el = new T.SphereGeometry(7.6, 10, 8); G.el.translate(0, -31, 0);
    G.bac = silindir(8, 7, 31); G.sort = silindir(12.5, 13, 20); G.cor = silindir(7.4, 6.4, 26); G.ayak = new T.SphereGeometry(8, 10, 8); G.ayak.scale(.95, .72, 1.75); G.ayak.translate(0, -28, 6); G.kalca = new T.SphereGeometry(22, 14, 10); G.kalca.scale(1, .55, .68);
    G.golge = new T.CircleGeometry(.62, 20); G.golge.rotateX(-Math.PI / 2);
  }
  const yuzler = {};
  function yuz(tip) {
    const s = SEVINC[tip] || {}, k = s.on === 'maske' ? 'm' : s.on === 'dil' ? 'd' : 'n'; if (yuzler[k]) return yuzler[k];
    return yuzler[k] = tuval(512, 256, (x, w, h) => {
      x.fillStyle = SARI; x.fillRect(0, 0, w, h); const c = 128, y = 122; x.lineCap = 'round';
      if (k === 'm') { x.fillStyle = '#1d2524'; x.beginPath(); x.ellipse(c, y, 58, 23, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; [-19, 19].forEach(d => { x.beginPath(); x.ellipse(c + d, y + 2, 9, 10, 0, 0, 7); x.fill(); }); }
      x.fillStyle = '#1c1c1c'; [-19, 19].forEach(d => { x.beginPath(); x.ellipse(c + d, y + 2, 5, 6.5, 0, 0, 7); x.fill(); }); if (k !== 'm') { x.strokeStyle = '#1c1c1c'; x.lineWidth = 5; [-1, 1].forEach(d => { x.beginPath(); x.moveTo(c + d * 11, y - 15); x.lineTo(c + d * 28, y - 18); x.stroke(); }); }
      x.fillStyle = '#7c2d2d'; x.beginPath(); x.moveTo(c - 21, y + 28); x.quadraticCurveTo(c, y + 58, c + 21, y + 28); x.fill(); x.fillStyle = '#fff'; x.fillRect(c - 15, y + 28, 30, 6); if (k === 'd') { x.fillStyle = '#f0708a'; x.beginPath(); x.ellipse(c, y + 52, 10, 15, 0, 0, 7); x.fill(); }
    });
  }
  function forma3(r, no, kaleci) {
    const ink = parlak(r) > .55 ? '#10242a' : '#ffffff', ser = new T.Color(r).offsetHSL(0, 0, parlak(r) > .7 ? -.16 : -.1).getStyle();
    return tuval(512, 256, (x, w, h) => {
      x.fillStyle = r; x.fillRect(0, 0, w, h); if (kaleci) { x.fillStyle = ser; for (let i = 0; i < 8; i++) x.fillRect(0, i * 32, w, 14); } else { x.fillStyle = ser; [128, 384].forEach(c => x.fillRect(c - 34, 0, 68, h)); }
      x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 118px "Baloo 2",sans-serif'; x.fillText(no, 256, 116); x.font = '800 76px "Baloo 2",sans-serif'; [0, 512].forEach(c => x.fillText(no, c, 116));
    });
  }
  const lin = c => new T.Color(c).convertSRGBToLinear(), mat = (c, o) => { const q = Object.assign({ color: lin(c) }, o); if (q.emissive) q.emissive = lin(q.emissive); return new T.MeshLambertMaterial(q); };
  function figurYap(o, renk, kaleci) {
    geo(); const kok = new T.Group(), gv = new T.Group(), g = new T.Group(); kok.add(gv); gv.add(g); g.scale.setScalar(OL); kok.userData.o = o;
    const tip = sevincTip(o.p), r = kaleci ? (parlak(renk) > .5 ? '#3b2f66' : '#c8f04a') : renk, m = { ten: mat(SARI), forma: mat('#fff', { map: forma3(r, o.no, kaleci) }), yen: mat(r), sort: mat(parlak(r) > .55 ? '#10242a' : '#ffffff'), cor: mat(r), ayak: mat(['#1c2b2a', '#ff5a3c', '#e9f23c', '#ffffff'][o.p[0].length % 4]), sac: mat(SAC[(o.p[0].charCodeAt(1) + o.p[0].length) % 6]), yuz: mat('#fff', { map: yuz(tip) }), el: mat(kaleci ? '#f4f6f8' : SARI) };
    const ek = (p, ge, ma, x, y, z) => { const q = new T.Mesh(ge, ma); q.position.set(x || 0, y || 0, z || 0); q.castShadow = true; p.add(q); return q; };
    ek(g, G.kalca, m.sort, 0, 62); ek(g, G.govde, m.forma, 0, 56); ek(g, G.boyun, m.ten, 0, 139);
    const kafa = new T.Group(); kafa.position.set(0, 165, 0); g.add(kafa); ek(kafa, G.kafa, m.yuz); const sc = (o.p[0].length * 7 + o.p[0].charCodeAt(0)) % 5;
    if (sc < 4) { const h = ek(kafa, sc === 3 ? G.top : G.sac, m.sac); h.rotation.x = -.38; if (sc === 1) [-14, 0, 14].forEach(x => { ek(kafa, G.dik, m.sac, x, 31, -2); }); if (sc === 2) ek(kafa, G.sac, m.sac, 0, -9, -8).rotation.x = -1.25; } else { const h = ek(kafa, G.sac, m.sac); h.scale.set(1.004, .97, 1.004); h.rotation.x = -.5; }
    const uzuv = (x, y, ust, alt) => { const a = new T.Group(), b = new T.Group(); a.position.set(x, y, 0); b.position.set(0, -31, 0); a.add(b); g.add(a); ust.forEach(q => ek(a, q[0], q[1])); alt.forEach(q => ek(b, q[0], q[1])); return [a, b]; };
    const K = [[G.kol, m.ten], [G.yen, m.yen]], Ka = [[G.onk, kaleci ? m.yen : m.ten], [G.el, m.el]], B = [[G.bac, m.ten], [G.sort, m.sort]], Ba = [[G.cor, m.cor], [G.ayak, m.ayak]];
    const E = { l: uzuv(-27, 124, K, Ka), r: uzuv(27, 124, K, Ka), al: uzuv(-11, 63, B, Ba), ar: uzuv(11, 63, B, Ba) };
    const s = SEVINC[tip] || {}; const aks = new T.Group(); aks.visible = false; g.add(aks);
    if (s.on === 'tac') { const t = new T.Mesh(new T.CylinderGeometry(24, 20, 18, 8, 1, true), mat('#ffd43f', { side: 2, emissive: '#5c4400' })); t.position.y = 200; aks.add(t); for (let i = 0; i < 6; i++) { const c = new T.Mesh(new T.ConeGeometry(6, 14, 5), t.material); c.position.set(Math.sin(i * 1.047) * 22, 215, Math.cos(i * 1.047) * 22); aks.add(c); } }
    if (s.on === 'tahta') { const t = new T.Mesh(new T.SphereGeometry(1, 18, 10), mat('#fdf6e0')); t.scale.set(84, 5, 22); t.position.y = -2; aks.add(t); }
    const golge = new T.Mesh(G.golge, new T.MeshBasicMaterial({ color: '#04140c', transparent: true, opacity: .32, depthWrite: false })); golge.position.y = .02; kok.add(golge);
    return { kok, gv, g, kafa, E, m, aks, golge, tip, o, kaleci, pos: V3(0, 0, 0), hiz: V3(0, 0, 0), yon: 0, adim: Math.random() * 6, vur: -9, dal: null, poz: null, zip: 0 };
  }
  /* uzuv pozları: koşu açılarla, sevinç iki kemikli IK ile */
  const Q = new T.Quaternion(), Q2 = new T.Quaternion(), EU = new T.Euler(), ASAGI = V3(0, -1, 0), d1 = V3(0, 0, 0), d2 = V3(0, 0, 0), kutup = V3(0, 0, 0), h_ = V3(0, 0, 0);
  const don = (g, x, z, k) => { EU.set(x, 0, z || 0); Q.setFromEuler(EU); g.quaternion.slerp(Q, k); };
  function ulas(E, sx, sy, tx, ty, tz, px, py, pz, k) {   // omuz/kalça (sx,sy) hedef (tx,ty,tz), dirsek yönü p
    h_.set(tx - sx, ty - sy, tz); const L = 31, D = kis(h_.length(), 8, 61.9); h_.normalize(); kutup.set(px, py, pz); kutup.addScaledVector(h_, -kutup.dot(h_)); if (kutup.lengthSq() < 1e-4) kutup.set(0, 0, -1); kutup.normalize();
    const y = Math.sqrt(Math.max(0, L * L - D * D / 4)); d1.copy(h_).multiplyScalar(D / 2).addScaledVector(kutup, y); d2.copy(h_).multiplyScalar(D).sub(d1); d1.normalize(); d2.normalize();
    Q.setFromUnitVectors(ASAGI, d1); E[0].quaternion.slerp(Q, k); Q2.copy(Q).invert(); d2.applyQuaternion(Q2); Q.setFromUnitVectors(ASAGI, d2); E[1].quaternion.slerp(Q, k);
  }
  function sevincPoz(f, t, k) {
    const s = SEVINC[f.tip] || SEVINC.kollar, per = s.g === 'titre' ? .1 : .42; let w = (1 - Math.cos(t / per * Math.PI)) / 2; if (s.g === 'siu') { const u = t % 1.7 / 1.7; w = u < .36 ? 0 : u < .52 ? (u - .36) / .16 : u < .96 ? 1 : (1 - u) / .04; }
    const ara = h => h.length > 2 ? [h[0] + (h[2] - h[0]) * w, h[1] + (h[3] - h[1]) * w] : [h[0], h[1] + w * 2];
    [['l', 75, 1], ['r', 125, -1]].forEach(([a, sx, yon]) => {
      const [tx, ty] = ara(s[a]), q = ik(sx, 92, tx, ty, yon * (s.kol || 1)), A_ = q[0] * Math.PI / 180, ex = sx - Math.sin(A_) * 31, ey = 92 + Math.cos(A_) * 31, ic = Math.abs(tx - 100) < 34, tz = ic ? (ty > 74 ? 27 : ty > 36 ? 30 : 6) : 5;
      ulas(f.E[a], sx < 100 ? -27 : 27, 124, tx - 100, 213 - ty, tz, ex - (sx + tx) / 2, -(ey - (92 + ty) / 2), ic ? 10 : -4, k);
    });
    [['al', 89, [86, 208]], ['ar', 111, [114, 208]]].forEach(([a, sx, v]) => { const [tx, ty] = ara(s[a] || v), yan = sx < 100 ? -1 : 1, diz = s.g === 'kay', bag = s.g === 'havada'; ulas(f.E[a], sx - 100, 63, diz ? yan * 15 : tx - 100, diz ? 30 : 213 - ty, diz ? -46 : bag ? 26 : f.tip === 'yoga' && a === 'ar' ? 10 : 0, bag ? yan * 2 : yan * .35, 0, diz ? 3 : 1, k); });
    const y = (s.y || 0) * OL, b = Math.sin(t / .42 * Math.PI / 2), p = f.gv; let py = 0, rz = 0, ry = 0, px = 0, rx = 0;
    if (s.g === 'zip') py = Math.abs(Math.sin(t / .42 * Math.PI)) * .3; else if (s.g === 'ucak') { rz = Math.sin(t * 3.4) * .3; px = Math.sin(t * 3.4) * .35; py = .06; } else if (s.g === 'sal') rz = Math.sin(t * 3.6) * .09; else if (s.g === 'dans') { rz = b * .15; px = b * .2; py = Math.abs(b) * .08; ry = b * .35; }
    else if (s.g === 'sorf') { rz = Math.sin(t * 3.4) * .2; py = .16 + Math.sin(t * 3.4) * .06; } else if (s.g === 'titre') px = (Math.floor(t * 28) % 2 ? 1 : -1) * .018; else if (s.g === 'havada') py = .18 + Math.sin(t * 2.4) * .12; else if (s.g === 'kay') rx = -.16;
    else if (s.g === 'siu') { const u = t % 1.7 / 1.7; if (u > .08 && u < .52) { const v = (u - .08) / .44; py = Math.sin(v * Math.PI) * .75; ry = v * Math.PI * 2; } }
    p.position.x += (px - p.position.x) * k; p.position.y += (py - (s.g === 'kay' ? .42 : y) - p.position.y) * Math.min(1, k * 2); p.rotation.set(rx, ry, rz); f.aks.visible = true;
  }
  function figurKare(f, dt, su) {
    const k = 1 - Math.exp(-dt * 13), v = Math.hypot(f.hiz.x, f.hiz.z), E = f.E; f.kok.position.copy(f.pos);
    let fa = f.yon - f.kok.rotation.y; fa = Math.atan2(Math.sin(fa), Math.cos(fa)); f.kok.rotation.y += fa * (1 - Math.exp(-dt * 9)); f.golge.position.x = f.gv.position.x;
    if (f.poz != null) { sevincPoz(f, f.poz, k); return; } f.aks.visible = false;
    if (f.dal) {   // kaleci uçuşu
      const d = f.dal, w = kis((su - d.t) / .34, 0, 1), y = Math.sin(Math.min(1, w) * Math.PI * .5); f.gv.rotation.set(0, 0, -d.y * y * 1.25); f.gv.position.y = Math.sin(kis((su - d.t) / .75, 0, 1) * Math.PI) * d.h; f.gv.position.x = 0;
      ulas(E.l, -27, 124, -20, 190, 14, -1, 0, 0, k); ulas(E.r, 27, 124, 20, 190, 14, 1, 0, 0, k); don(E.al[0], -.2, -.12, k); don(E.ar[0], .5, .12, k); don(E.al[1], .3, 0, k); don(E.ar[1], .7, 0, k); return;
    }
    f.adim += v * dt * 2.05; const A = kis(v / 6.5, 0, 1), s = Math.sin(f.adim), c = Math.cos(f.adim), nef = Math.sin(su * 2.2 + f.o.no);
    const zp = f.zip > 0 ? Math.abs(Math.sin(su * 8 + f.o.no)) : 0; f.gv.position.x *= 1 - k; f.gv.position.y += ((v > 1 ? Math.abs(c) * .07 * A : 0) + zp * .35 - f.gv.position.y) * Math.min(1, k * 2); f.gv.rotation.set(A * .2, 0, 0);
    if (zp || f.zip > 0) { ulas(E.l, -27, 124, -44, 186, 6, -1, 0, 0, k); ulas(E.r, 27, 124, 44, 186, 6, 1, 0, 0, k); } else { const kl = f.kaleci && v < 1.5; don(E.l[0], kl ? -.5 : s * .95 * A + nef * .03, kl ? -.75 : -.16 - .1 * A, k); don(E.r[0], kl ? -.5 : -s * .95 * A - nef * .03, kl ? .75 : .16 + .1 * A, k); don(E.l[1], -.25 - 1.15 * A, 0, k); don(E.r[1], -.25 - 1.15 * A, 0, k); }
    don(E.al[0], -s * .95 * A, -.04, k); don(E.al[1], .08 + A * (.35 + .95 * Math.max(0, c)), 0, k); const vu = su - f.vur;
    if (vu >= -.16 && vu < .34) { const b = vu < 0 ? .95 : -1.25 * Math.min(1, vu / .1 + .2); don(E.ar[0], b, .05, .6); don(E.ar[1], vu < 0 ? 1.3 : .1, 0, .6); } else { don(E.ar[0], s * .95 * A, .04, k); don(E.ar[1], .08 + A * (.35 + .95 * Math.max(0, -c)), 0, k); }
    f.kafa.rotation.x = -A * .12;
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
  function ac(cv, kutu) {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); R.outputEncoding = T.sRGBEncoding; let oran = Math.min(devicePixelRatio || 1, 2), golgeli = true; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    const sc = new T.Scene(); sc.background = tuval(4, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b6a97'); g.addColorStop(.6, '#8ec9e8'); g.addColorStop(1, '#ffe0c2'); x.fillStyle = g; x.fillRect(0, 0, w, h); }); sc.fog = new T.Fog('#9fd0e6', 70, 150);
    sc.add(new T.HemisphereLight('#ffffff', '#7fae8c', .85)); const gun = new T.DirectionalLight('#fff3dc', .95); gun.position.set(-14, 30, 22); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); Object.assign(gun.shadow.camera, { left: -36, right: 36, top: 26, bottom: -26, near: 5, far: 80 }); gun.shadow.bias = -.0008; sc.add(gun);
    const ST = stat(sc), kam = new T.PerspectiveCamera(38, 1, .1, 220), kp = V3(0, 20, 38), kb = V3(0, 1, 0);
    const top = new T.Mesh(new T.SphereGeometry(.3, 18, 14), mat('#fff', { map: tuval(256, 128, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#17323f'; for (let i = 0; i < 6; i++) for (let q = 0; q < 3; q++) { x.beginPath(); x.arc(i * 43 + (q % 2 ? 21 : 0) + 8, q * 44 + 20, 11, 0, 7); x.fill(); } }) })); top.castShadow = true; sc.add(top); const tg = new T.Mesh(new T.CircleGeometry(.32, 16), new T.MeshBasicMaterial({ color: '#04140c', transparent: true, opacity: .35, depthWrite: false })); tg.rotation.x = -Math.PI / 2; tg.position.y = .025; sc.add(tg);
    const etiket = document.createElement('span'); etiket.className = 'mgad'; kutu.append(etiket);
    let F = [[], []], ph = null, bas = 0, sur = 1, taban = 7000, sen = null, su = 0, son = 0, raf = 0, kapali = false, cosku = 0, tkm = null, kes = false, eskiTop = V3(0, .3, 0), kam0 = 0;
    const boyut = () => { const w = kutu.clientWidth, h = kutu.clientHeight; if (!w || !h) return; R.setPixelRatio(oran); R.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); }; const ro = new ResizeObserver(boyut); ro.observe(kutu); boyut();

    function takimlar(L) {
      F.flat().forEach(f => { sc.remove(f.kok); Object.values(f.m).forEach(m => { if (m.map && m !== f.m.yuz) m.map.dispose(); m.dispose(); }); });
      tkm = L; F = L.map((t, ti) => t.k.map((o, i) => { const f = figurYap(o, t.r, i === 0); f.takim = ti; f.yuva = i; f.golge.visible = !golgeli; sc.add(f.kok); return f; }));
      const rr = L.map(t => lin(t.r)), b = lin('#e8eef2'); ST.halk.forEach(h => { h.L.forEach((y, i) => { const v = Math.random(), t = y[1] ? (y[1] < 0 ? 0 : 1) : y[0].x < 0 ? 0 : 1; h.a.setColorAt(i, v < .68 ? rr[t] : v < .84 ? b : rr[1 - t]); }); h.a.instanceColor.needsUpdate = true; }); kes = true;
    }
    /* takım düzeni: kendi kalesi eksi yönde. top: topun x'i (takım yönünde), hucum: top bizde mi */
    const DUZ = { h: [[-28, 0], [-13, -8], [-13, 8], [-6, 1], [3, -2], [11, -9], [11, 9]], s: [[-29, 0], [-18, -5], [-18, 5], [-13, 0], [-7, 2], [1, -7], [1, 7]], b: [[-28.5, 0], [-16, -8], [-16, 8], [-10, 0], [-5, 0], [-2, -7], [-2, 7]] };
    const tak = t => { const o = S() && tkm && S().oy.find(q => q.id === tkm[t].id); return o && o.tk || 'dengeli'; };
    function yer(f, tx, h) {
      const d = f.takim ? -1 : 1, x0 = DUZ[h == null ? 'b' : h ? 'h' : 's'][f.yuva]; if (f.yuva === 0) return [d * x0[0], 0]; const tk = tak(f.takim), ek = { otobus: -4, hucum: 4, pres: 3, kontra: h ? 3 : -3, dengeli: 0 }[tk];
      return [d * kis(x0[0] + (h == null ? 0 : (h ? .5 : .36) * tx * d + ek), -27, 25), x0[1] * (h === false ? .85 : 1) + Math.sin(su * .7 + f.yuva * 2 + f.takim) * .8];
    }
    const dizi = (h) => F.flat().forEach(f => { const q = yer(f, 0, h); f.pos.set(q[0], 0, q[1]); f.hiz.set(0, 0, 0); f.yon = f.takim ? -Math.PI / 2 : Math.PI / 2; f.kok.rotation.y = f.yon; f.poz = f.dal = null; f.zip = 0; f.gv.position.set(0, 0, 0); f.gv.rotation.set(0, 0, 0); });

    function faz(p, b, s) {
      const t = (Date.now() - b) / 1000, once = ph; ph = p; bas = b; sur = s; const V = HIZLAR[S().format]; taban = V.ms / 1000; eskiTop.copy(top.position); F.flat().forEach(f => { f.poz = f.dal = null; f.zip = 0; f.vur = -9; f.varis = null; });
      const sifir = kes || p.t === 'bas' || p.t === 'pen' || t > 1.2 || (once && (once.t !== 'atak' || once.son === 'gol' || once.son === 'var')); kes = false;
      if (sifir) { dizi(p.t === 'atak' ? undefined : null); eskiTop.set(0, .3, 0); kam0 = 1; } sen = null;
      if (p.t === 'atak') sen = kur(p); else if (p.t === 'pen') { sen = kurPen(p); }
    }
    function kur(p) {
      const r = rast(p.sd), d = p.y ? -1 : 1, k = p.kn, A = F[p.y], D = F[1 - p.y], n = (a, b) => a + (b - a) * r(), Y = p.tip;
      const P0 = p.z[0] === 0 ? [-26, n(-2, 2)] : [Y === 'kontra' ? -19 : n(-13, -6), n(-9, 9)], P1 = { orta: [n(15, 18), k * 16], ara: [n(4, 8), k * 6], uzak: [n(12, 16), k * 6], calim: [n(9, 13), k * 11], kontra: [n(3, 7), k * 9] }[Y], P1b = { orta: [25.5, k * 14.5], ara: [n(10, 12), k * 4.5], uzak: [n(15, 17), k * 7], calim: [n(14, 16), k * 9], kontra: [n(13, 16), k * 8] }[Y];
      const P2 = { orta: [n(23, 25), -k * n(1, 3)], ara: [n(18, 20), -k * n(2, 4)], uzak: [n(9, 11), -k * n(1, 4)], calim: [n(16, 18), -k * n(3, 6)], kontra: [n(19, 21), -k * n(2, 5)] }[Y], P2b = Y === 'orta' ? P2 : [P2[0] + n(2.5, 4), P2[1] * .6];
      const z = Y === 'orta' ? [.05, .22, .35, .56, .8, .8] : [.05, .24, .35, .5, .62, .8], S_ = z.map(q => q * taban), o = { d, A, D, S: S_, P0, P1, P1b, P2, P2b, a: A[p.z[0]], b: A[p.z[1]], c: A[p.z[2]], gk: D[0], uc: Y === 'uzak' ? .42 : .32 };
      /* araya giren ya da önüne yatan savunmacı: vuruşu en yakından karşılayan */
      o.sv = [D[1], D[2], D[3]].sort((x, y) => Math.abs(x.pos.z - P2b[1]) - Math.abs(y.pos.z - P2b[1]))[0];
      const sg = p.hx < 0 ? -1 : 1; o.hed = p.son === 'aut' ? (p.hy > .5 ? [BX + 4, KY + 1.4 + r(), p.hx * 2.4] : [BX + 4, .6 + r(), sg * (KG + 1.3 + r())]) : p.son === 'direk' ? [BX, .5 + p.hy * 1.5, sg * KG] : [p.son === 'kurt' ? BX - .7 : BX + 1.6, .3 + p.hy * 1.9, p.hx * (KG - .5)];
      o.sek = [n(12, 17), sg * n(7, 13)]; return o;
    }
    const kurPen = p => ({ pen: 1, d: 1, A: F[p.y], D: F[1 - p.y], c: F[p.y][p.z[0]], gk: F[1 - p.y][0] });

    const hed = V3(0, 0, 0);
    function git(f, x, z, vm, dt, bak) {   // yumuşak hızlanmayla hedefe koş
      const dx = x - f.pos.x, dz = z - f.pos.z, u = Math.hypot(dx, dz), v = Math.min(vm, u * 3.2), k = 1 - Math.exp(-dt * 6); f.hiz.x += ((u ? dx / u * v : 0) - f.hiz.x) * k; f.hiz.z += ((u ? dz / u * v : 0) - f.hiz.z) * k; f.pos.x += f.hiz.x * dt; f.pos.z += f.hiz.z * dt;
      if (Math.hypot(f.hiz.x, f.hiz.z) > .9) f.yon = Math.atan2(f.hiz.x, f.hiz.z); else if (bak) f.yon = Math.atan2(bak.x - f.pos.x, bak.z - f.pos.z);
    }
    const var_ = (f, P, t, T1, d, dt) => { const kal = Math.max(.12, T1 - t), u = Math.hypot(d * P[0] - f.pos.x, P[1] - f.pos.z); git(f, d * P[0], P[1], Math.max(4.5, Math.min(15, u / kal * 1.25)), dt, top.position); };
    const yol = (a, b, k, h) => top.position.set(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k + Math.sin(k * Math.PI) * h, a.z + (b.z - a.z) * k);
    const ayak = (f, t) => { const s = Math.sin(f.kok.rotation.y), c = Math.cos(f.kok.rotation.y), v = Math.hypot(f.hiz.x, f.hiz.z); return hed.set(f.pos.x + s * (.62 + v * .02 * (1 + Math.sin(t * 9))), .3, f.pos.z + c * (.62 + v * .02 * (1 + Math.sin(t * 9)))); };
    const A0 = V3(0, 0, 0), B0 = V3(0, 0, 0); let kesim = 0;
    function atak(t, dt) {
      const o = sen, p = ph, Z = o.S, d = o.d, gol = p.son === 'gol' || p.son === 'var', kesik = p.son === 'kes', vt = Z[5], ic = [o.a, o.b, o.c]; let sahip = null;
      const bit = vt + o.uc;
      if (gol && t > bit + .25) return sevinmek(t - bit - .25, dt);
      /* oyuncular */
      F.flat().forEach(f => {
        if (f === o.gk) return; const h = f.takim === p.y;
        if (f === o.a && t < Z[1] + .15) return var_(f, t < Z[0] ? o.P0 : [o.P0[0] + 4 * (t - Z[0]) / (Z[1] - Z[0]) * (p.tip === 'kontra' ? 2.2 : 1), o.P0[1]], t, t < Z[0] ? Z[0] : Z[1], d, dt);
        if (f === o.b && t < Z[3] + .15) return var_(f, t < Z[2] ? o.P1 : o.P1b, t, t < Z[2] ? Z[2] : Z[3], d, dt);
        if (f === o.c) { if (t < Z[4]) return var_(f, o.P2, t, Z[4], d, dt); if (t < vt + .2) { const w = (t - Z[4]) / Math.max(.1, vt - Z[4]); return var_(f, [o.P2[0] + (o.P2b[0] - o.P2[0]) * w, o.P2b[1] + (p.tip === 'calim' ? Math.sin(w * 9) * 1.3 : 0)], t, t + .3, d, dt); } }
        if (f === o.sv && t > Z[3] - .3 && (kesik || p.son === 'blok')) return var_(f, kesik ? [o.P2[0] - .7, o.P2[1] + .4] : [o.P2b[0] + 2.4, o.P2b[1] * .9], t, kesik ? Z[4] : vt, d, dt);
        const q = yer(f, top.position.x, h); let x = q[0], z = q[1], vm = 6.8;
        if (!h && f.yuva) { /* topa en yakın savunmacı basar, ötekiler yaklaşan hücumcuyu tutar */
          const y = F[f.takim].filter(g => g.yuva).sort((a, b) => a.pos.distanceToSquared(top.position) - b.pos.distanceToSquared(top.position)), n = y.indexOf(f), pr = tak(f.takim) === 'pres' ? 2 : 1;
          if (n < pr && t < vt) { x = top.position.x + d * 1.9 + n * d; z = top.position.z * .93 + n * 1.6; vm = 7.4; } else if (f.yuva < 4 && t > Z[2]) { const c = f.yuva === 3 ? o.b : o.c; x = (x + c.pos.x + d * 2.2) / 2; z = (z + c.pos.z) / 2; } }
        if (p.tip === 'kontra' && !h && f.yuva > 2) vm = 5; git(f, x, z, vm, dt, top.position);
      });
      /* arkadaşlar üst üste binmesin */
      const L = F.flat(); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i].pos, b = L[j].pos, dx = b.x - a.x, dz = b.z - a.z, u = dx * dx + dz * dz; if (u < 1.1 && u > .0001) { const s = (1.05 - Math.sqrt(u)) * .5 / Math.sqrt(u); a.x -= dx * s; a.z -= dz * s; b.x += dx * s; b.z += dz * s; } }
      /* kaleci */
      const g = o.gk, gx = d * (BX - 1); if (t < vt + .06) { g.dal = null; git(g, gx - d * (t > Z[3] ? .7 : 1.6), kis(top.position.z * .16, -2, 2), 5, dt, top.position); }
      else if (!kesik && p.son !== 'blok' && !(p.son === 'kurt' && Math.abs(p.hx) < .22)) { if (!g.dal) { g.dal = { t: su, y: 1, h: .25 + p.hy * .8, z0: g.pos.z }; const yn = Math.sign(o.hed[2] - g.pos.z) || 1; g.dal.y = yn * -d; g.dal.y = yn * (d > 0 ? 1 : -1); g.yon = Math.atan2(-d, 0); g.dal.uz = p.son === 'kurt' ? o.hed[2] - yn * 1.5 : g.pos.z + yn * (gol ? 1.1 : 1.7); } g.hiz.set(0, 0, 0); g.pos.z += (g.dal.uz - g.pos.z) * (1 - Math.exp(-dt * 9)); }
      else { g.hiz.multiplyScalar(.9); g.yon = Math.atan2(-d, 0); }
      /* top */
      const pas = (f, a, x, b_, y) => { f.vur = a.v; };
      if (t < Z[0]) { yol(eskiTop, ayak(o.a, t), yum(t / Z[0]), Math.min(5, eskiTop.distanceTo(o.a.pos) * .16)); }
      else if (t < Z[1]) { top.position.lerp(ayak(o.a, t), 1 - Math.exp(-dt * 18)); sahip = o.a; o.a.vur = su + Z[1] - t; A0.copy(top.position); }
      else if (t < Z[2]) { yol(A0, ayak(o.b, t), (t - Z[1]) / (Z[2] - Z[1]), p.tip === 'orta' || p.tip === 'kontra' ? 2.6 : .15); sahip = o.b; }
      else if (t < Z[3]) { top.position.lerp(ayak(o.b, t), 1 - Math.exp(-dt * 18)); sahip = o.b; o.b.vur = su + Z[3] - t; B0.copy(top.position); }
      else if (t < Z[4]) { const f = kesik ? o.sv : o.c, a = ayak(f, t); if (p.tip === 'orta') a.set(f.pos.x + d * .2, kesik ? 1.6 : 2.1, f.pos.z); yol(B0, a, (t - Z[3]) / (Z[4] - Z[3]), p.tip === 'orta' ? 3.2 : .1); sahip = f; A0.copy(top.position); }
      else if (kesik) { const u = t - Z[4]; if (u < .35) { top.position.lerp(ayak(o.sv, t), 1 - Math.exp(-dt * 14)); sahip = o.sv; o.sv.vur = su + .35 - u; A0.copy(top.position); } else { hed.set(-d * 4, .3, -p.kn * 9); yol(A0, hed, Math.min(1, (u - .35) / 1.3), 5); } }
      else if (t < vt) { top.position.lerp(ayak(o.c, t), 1 - Math.exp(-dt * 18)); sahip = o.c; o.c.vur = su + vt - t; A0.copy(top.position); }
      else {
        if (p.tip !== 'orta' && t < vt + .1) o.c.vur = su - (t - vt); if (p.tip === 'orta' && t < vt + .3) { o.c.gv.position.y = .55; }
        const w = (t - vt) / o.uc, H_ = o.hed;
        if (p.son === 'blok') { B0.copy(o.sv.pos); B0.y = .8; if (w < .45) yol(A0, B0, w / .45, 0); else { hed.set(d * o.sek[0], .3, o.sek[1]); yol(B0, hed, Math.min(1, (w - .45) / 3.6), 2); } }
        else if (w < 1) { hed.set(d * H_[0], H_[1], H_[2]); yol(A0, hed, w, p.tip === 'uzak' ? .7 : .15); sahip = o.c; if (gol && w > .86) agVur(d, H_[2], H_[1]); }
        else if (gol) { top.position.y = Math.max(.3, top.position.y - dt * 5); }
        else { const u = t - bit; hed.set(d * H_[0], H_[1], H_[2]); B0.copy(hed);
          if (p.son === 'aut') { top.position.set(B0.x + d * Math.min(1, u) * 5, Math.max(.3, B0.y - u * u * 5), B0.z * (1 + u * .2)); }
          else if (p.son === 'kurt' && Math.abs(p.hx) < .22) { hed.set(g.pos.x - d * .5, 1.15, g.pos.z); top.position.lerp(hed, 1 - Math.exp(-dt * 20)); sahip = g; }
          else { if (p.son === 'direk') cosku = Math.max(cosku, .5); hed.set(d * o.sek[0], .3, o.sek[1]); yol(B0, hed, yum(u / 1.3), 2.4); } }
      }
      etiketle(sahip); kameraOyun(dt, t > Z[3] ? 1 : 0, d);
    }
    function agVur(d, z, y) { const a = ST.aglar[d > 0 ? 1 : 0]; if (su - a.t > 1) { a.t = su; a.z = z; a.y = y; cosku = 1; } }
    /* gol sevinci: golcü köşeye koşar, kamera yüzüne geçer, takım arkasında zıplar */
    function sevinmek(t, dt) {
      const o = sen, f = o.c, d = o.d, X = d * 20, Z_ = 12.5, varis = 1.15; top.position.y = Math.max(.3, top.position.y - dt * 5); cosku = 1; etiketle(null); o.gk.hiz.set(0, 0, 0);
      const iptal = ph.son === 'var' && t > 2.2 + (taban > 6 ? .15 : 0);
      if (f.poz == null && t < varis) { const u = Math.hypot(X - f.pos.x, Z_ - f.pos.z); git(f, X, Z_, Math.max(7, u / Math.max(.15, varis - t) * 1.1), dt); }
      else if (iptal) { f.poz = null; f.aks.visible = false; git(f, X, Z_ + 1.5, 1.2, dt); }
      else { if (f.poz == null) { f.poz = 0; f.pos.set(X, 0, Z_); if ((SEVINC[f.tip] || {}).g === 'kay') f.pos.x = X - d * 3.4; } f.poz += dt; f.hiz.set(0, 0, 0); f.yon = 0; if ((SEVINC[f.tip] || {}).g === 'kay') f.pos.x += (X - f.pos.x) * (1 - Math.exp(-dt * 3.2)); }
      F[f.takim].forEach((q, i) => { if (q === f || !q.yuva) return; const a = [-3.4, -2.1, -.8, .9, 2.2, 3.5][i % 6]; git(q, X + a * 1.15, Z_ - 3.6 - Math.abs(i % 2) * 1.2, 11, dt); const y = Math.hypot(X + a * 1.15 - q.pos.x, Z_ - 4 - q.pos.z) < 2; q.zip = y && !iptal ? 1 : 0; if (y) q.yon = 0; });
      F[1 - f.takim].forEach(q => { q.dal = q.yuva ? null : q.dal; q.hiz.multiplyScalar(Math.exp(-dt * 3)); });
      if (t < .55) return kameraOyun(dt, 1, d); const w = t - .55, ilk = w < dt * 1.5 || kesim !== ph; kesim = ph; const dar = kam.aspect < 1.1 ? 1.15 : 1;
      hed.set(f.pos.x + Math.sin(w * .5) * 1.5 + .5, 1.75 - Math.min(.4, w * .1), f.pos.z + (6.3 - Math.min(1.4, w * .5)) * dar); if (ilk) { kp.copy(hed); kb.set(f.pos.x, 1.45, f.pos.z); } kp.lerp(hed, 1 - Math.exp(-dt * 6)); hed.set(f.pos.x, 1.6 + f.gv.position.y * .4, f.pos.z); kb.lerp(hed, 1 - Math.exp(-dt * 9));
    }
    function penalti(t, dt) {
      const o = sen, p = ph, vt = 2.3, x0 = 21.5, c = o.c, g = o.gk, uc = .34; F.flat().forEach((f, i) => { if (f === c || f === g) return; const tk = f.takim; f.pos.set(5 + tk * .2, 0, (tk ? 1 : -1) * (1.6 + f.yuva * 1.25)); if (!f.yuva) f.pos.set(27, 0, (tk ? 1 : -1) * 13); f.yon = Math.PI / 2; f.hiz.set(0, 0, 0); });
      const w = (t - vt) / uc; if (t < 1.5) { c.pos.set(x0 - 3.6, 0, 1.5); c.yon = Math.atan2(3.6, -1.5); c.hiz.set(0, 0, 0); } else if (t < vt) { const k = yum((t - 1.5) / (vt - 1.5)); c.pos.set(x0 - 3.6 + 3 * k, 0, 1.5 - 1.35 * k); c.hiz.set(4.6, 0, -1.6); c.yon = Math.atan2(3.6, -1.2); c.vur = su + vt - t; } else { c.hiz.multiplyScalar(.9); }
      const sg = p.hx < 0 ? -1 : 1, hz = p.son === 'aut' ? (p.hy > .5 ? p.hx * 2 : sg * (KG + .9)) : p.hx * (KG - .5), hy = p.son === 'aut' && p.hy > .5 ? KY + 1.1 : .3 + p.hy * 1.7, ky = p.son === 'kurt' ? sg : (p.sd % 3 ? -sg : sg);
      if (t < vt - .04) { g.dal = null; g.pos.set(BX - .5, 0, Math.sin(t * 3) * .7); g.yon = -Math.PI / 2; g.hiz.set(0, 0, 0); } else { if (!g.dal) g.dal = { t: su, y: ky, h: .3 + p.hy * .7, uz: p.son === 'kurt' ? hz - ky * 1.5 : ky * 1.3 }; g.pos.z += (g.dal.uz - g.pos.z) * (1 - Math.exp(-dt * 10)); }
      if (w < 0) top.position.set(x0, .3, 0); else if (w < 1) { hed.set(p.son === 'kurt' ? BX - .8 : BX + 1.5, hy, hz); A0.set(x0, .3, 0); yol(A0, hed, w, .1); if (p.son === 'gol' && w > .85) agVur(1, hz, hy); } else { const u = t - vt - uc; if (p.son === 'kurt') { A0.set(BX - .8, hy, hz); hed.set(24, .3, sg * 9); yol(A0, hed, yum(u / 1.1), 1.4); } else if (p.son === 'aut') top.position.set(BX + 1.5 + u * 6, Math.max(.3, hy - u * u * 4), hz * (1 + u * .3)); else top.position.y = Math.max(.3, top.position.y - dt * 5); }
      etiketle(t < vt ? c : null); hed.set(13.4 + Math.min(2, t * .5), 3.1, 3.4 - t * .3); if (kam0) { kp.copy(hed); kb.set(BX, 1.3, 0); kam0 = 0; } kp.lerp(hed, 1 - Math.exp(-dt * 3)); hed.set(BX - 2, 1.4, 0); kb.lerp(hed, 1 - Math.exp(-dt * 4));
    }
    function kameraOyun(dt, yak, d) {
      const dar = kam.aspect < 1.25, x = top.position.x, uz = (dar ? 27 : 24) - yak * 5; hed.set(x * .8 + d * yak * 1.5, uz * .56, top.position.z * .25 + uz + 1); const k = 1 - Math.exp(-dt * (yak ? 3.6 : 2.6)); if (kam0 || kesim) { kp.copy(hed); kb.set(x * .9, .8, top.position.z * .4); kam0 = 0; kesim = 0; } kp.lerp(hed, k);
      hed.set(x * .9 + d * (1.5 + yak * 2.5), 1, top.position.z * .45 - 1); kb.lerp(hed, k);
    }
    const pr = V3(0, 0, 0); let sonAd = '';
    function etiketle(f) { if (!f) { if (sonAd) { etiket.style.display = 'none'; sonAd = ''; } return; } const ad = kitle(f.o.p[0]); if (ad !== sonAd) { sonAd = ad; etiket.textContent = ad; etiket.style.background = tkm[f.takim].r; etiket.style.color = parlak(tkm[f.takim].r) > .5 ? '#10242a' : '#fff'; etiket.style.display = ''; } pr.set(f.pos.x, 3.35, f.pos.z).project(kam); etiket.style.transform = 'translate(-50%,-100%) translate(' + ((pr.x + 1) / 2 * kutu.clientWidth).toFixed(1) + 'px,' + ((1 - pr.y) / 2 * kutu.clientHeight).toFixed(1) + 'px)'; }
    function sakin(t, dt) {   // tur başı ve sonu
      if (ph.f) return ph.f(F, kp, kb, dt);   // deneme görüntüsü
      etiketle(null); if (ph.t === 'bas') { top.position.set(0, .3, 0); F.flat().forEach(f => git(f, ...yer(f, 0, null), 3, dt, top.position)); const w = yum(t / (sur / 1000)); hed.set(-24 + 24 * w, 7 + 7 * w, 22 + 4 * w); if (kam0) { kp.copy(hed); kam0 = 0; } kp.lerp(hed, 1 - Math.exp(-dt * 5)); hed.set(0, 1, 0); kb.lerp(hed, 1 - Math.exp(-dt * 5)); return; }
      const w = ph.y; if (ph.t === 'bit' && w >= 0) { cosku = Math.max(cosku, .8); F[w].forEach((f, i) => { git(f, (i - 3) * 1.7, 8 + i % 2, 9, dt); if (Math.hypot(f.hiz.x, f.hiz.z) < 1.5) { f.yon = 0; f.zip = 1; } }); F[1 - w].forEach(f => { f.hiz.multiplyScalar(.92); }); hed.set(Math.sin(t * .4) * 3, 3, 19.5); if (kesim !== ph) { kp.copy(hed); kb.set(0, 1.2, 8); kesim = ph; } kp.lerp(hed, .06); hed.set(0, 1.3, 8); kb.lerp(hed, .1); }
      else { F.flat().forEach(f => { f.hiz.multiplyScalar(.92); }); kameraOyun(dt, 0, 1); }
    }
    let agir = 0, say = 0;
    function kare(n) {
      if (kapali) return; raf = requestAnimationFrame(kare); if (!ph || document.hidden) { son = n; return; } if (!cv.isConnected) return kapat(); const ham = (n - son) / 1000, dt = kis(ham, .001, .05); son = n; su += dt; const t = (Date.now() - bas) / 1000;
      if (ph.t === 'atak') atak(t, dt); else if (ph.t === 'pen') penalti(t, dt); else sakin(t, dt);
      F.flat().forEach(f => figurKare(f, dt, su)); top.rotation.z -= dt * 9; top.rotation.x += dt * 5; tg.position.x = top.position.x; tg.position.z = top.position.z; tg.visible = !golgeli; tg.scale.setScalar(Math.max(.4, 1 - top.position.y * .1));
      cosku = Math.max(0, cosku - dt * .35); ST.halk.forEach((h, i) => { h.a.position.y = h.b.position.y = Math.max(0, Math.sin(su * (cosku > .1 ? 11 : 2) + i * 1.6)) * (.05 + cosku * .55); }); ST.panolar.forEach(p => { p.offset.x += dt * .02; });
      ST.aglar.forEach(a => { const u = su - a.t; if (u > 1.4) return; const g = a.m.geometry.attributes.position, s = Math.exp(-u * 3) * Math.cos(u * 14) * .9 + (u < .1 ? .3 : 0); for (let i = 0; i < g.count; i++) { const zx = a.ilk[i * 3] * a.s, yy = a.ilk[i * 3 + 1] + KY / 2, m = Math.exp(-((zx - a.z) ** 2 + (yy - a.y) ** 2) * .9); g.array[i * 3 + 2] = -m * s; } g.needsUpdate = true; });
      kam.position.copy(kp); kam.lookAt(kb); R.render(sc, kam);
      /* zayıf telefonda önce çözünürlük, sonra gölge düşer */
      if (ham < .5) { agir = agir * .95 + ham * .05; if (++say > 90 && agir > .03) { say = 0; if (oran > 1) { oran = Math.max(1, oran - .5); boyut(); } else if (golgeli) { golgeli = false; gun.castShadow = false; F.flat().forEach(f => { f.golge.visible = true; }); } } }
    }
    function kapat() { if (kapali) return; kapali = true; cancelAnimationFrame(raf); ro.disconnect(); etiket.remove(); sc.traverse(o => { if (o.geometry && !Object.values(G).includes(o.geometry)) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); for (const k in yuzler) delete yuzler[k]; R.dispose(); if (R.forceContextLoss) R.forceContextLoss(); }
    raf = requestAnimationFrame(n => { son = n; kare(n); }); return { takimlar, faz, kapat, _: { get F() { return F; }, top, kam, R } };
  }
  const st = document.createElement('style'); st.textContent = '.mgad{position:absolute;left:0;top:0;font-weight:800;font-size:12.5px;line-height:1;padding:5px 9px 4px;border-radius:99px;pointer-events:none;white-space:nowrap;z-index:1}'; document.head.append(st);
  return { ac };
})();
