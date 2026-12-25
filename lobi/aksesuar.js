/* BV aksesuar: prosedürel 3D aksesuarlar (three r128) ve hayvana takma.
   Her parça bir "nokta"ya göre modellenir (Ağır Abi ölçüsü, kafaR .29): kafa, yuz, boyun, sirt, yoldas.
   BVAks.yap(id) -> THREE.Group | BVAks.tak(hayvanKok, giyili, {ad, olcu}) -> {guncelle, kare, cikar} */
(function (kok) {
  'use strict';
  var T, V = function (x, y, z) { return new T.Vector3(x, y, z); };
  var PI = Math.PI, sin = Math.sin, cos = Math.cos;

  function renk(h) { var c = new T.Color(h); return BVAks.srgb ? c.convertSRGBToLinear() : c; }
  function mat(h, o) {
    o = o || {};
    var m = new T.MeshStandardMaterial({ color: renk(h), roughness: o.p === undefined ? 0.7 : o.p, metalness: o.m || 0 });
    if (o.e) { m.emissive = renk(o.e); m.emissiveIntensity = o.es || 1; }
    if (o.a !== undefined) { m.transparent = true; m.opacity = o.a; m.depthWrite = false; }
    if (o.cift) m.side = T.DoubleSide;
    return m;
  }
  var altin = function () { return mat('#ffc63a', { p: 0.28, m: 0.45, e: '#5a3600' }); };
  function ag(geo, m, x, y, z, s) { // mesh ekle
    var o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0);
    if (s) o.scale.set(s[0], s[1], s[2]); o.castShadow = true; return o;
  }
  function G() { var g = new T.Group(); for (var i = 0; i < arguments.length; i++) if (arguments[i]) g.add(arguments[i]); return g; }
  function top(r, m, x, y, z, s) { return ag(new T.SphereGeometry(r, 20, 14), m, x, y, z, s); }
  function sil(r1, r2, h, m, x, y, z) { return ag(new T.CylinderGeometry(r1, r2, h, 28), m, x, y, z); }
  function kon(r, h, m, x, y, z) { return ag(new T.ConeGeometry(r, h, 28), m, x, y, z); }
  function tor(R, r, m, x, y, z, yay) { return ag(new T.TorusGeometry(R, r, 12, 40, yay || PI * 2), m, x, y, z); }
  function lathe(p, m, s) { var o = ag(new T.LatheGeometry(p.map(function (q) { return new T.Vector2(q[0], q[1]); }), s || 36), m); m.side = T.DoubleSide; return o; }
  function egri(p, kapali) { return new T.CatmullRomCurve3(p.map(function (q) { return V(q[0], q[1], q[2]); }), !!kapali, 'catmullrom', 0.5); }
  function boru(p, r, m, kapali, seg) { return ag(new T.TubeGeometry(egri(p, kapali), seg || 40, r, 10, !!kapali), m); }
  function cubuk(a, b, r, m) { // iki nokta arası silindir
    var va = V(a[0], a[1], a[2]), d = V(b[0], b[1], b[2]).sub(va), o = sil(r, r, d.length(), m);
    o.position.copy(va).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o;
  }
  function yuzey(nu, nv, f, m) { // f(u,v) -> [x,y,z]
    var pos = [], uv = [], idx = [];
    for (var j = 0; j <= nv; j++) for (var i = 0; i <= nu; i++) { var p = f(i / nu, j / nv); pos.push(p[0], p[1], p[2]); uv.push(i / nu, 1 - j / nv); }
    for (j = 0; j < nv; j++) for (i = 0; i < nu; i++) { var a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals(); m.side = T.DoubleSide;
    return ag(g, m);
  }
  function sekil(noktalar) { var s = new T.Shape(); s.moveTo(noktalar[0][0], noktalar[0][1]); for (var i = 1; i < noktalar.length; i++) s.lineTo(noktalar[i][0], noktalar[i][1]); return s; }
  function kalpS(r) {
    var s = new T.Shape(); s.moveTo(0, -r);
    s.bezierCurveTo(-r * 0.5, -r * 0.6, -r * 1.25, -r * 0.1, -r * 1.05, r * 0.45);
    s.bezierCurveTo(-r * 0.85, r * 1.05, -r * 0.15, r * 0.95, 0, r * 0.42);
    s.bezierCurveTo(r * 0.15, r * 0.95, r * 0.85, r * 1.05, r * 1.05, r * 0.45);
    s.bezierCurveTo(r * 1.25, -r * 0.1, r * 0.5, -r * 0.6, 0, -r);
    return s;
  }
  function yildizS(R, r) { var p = []; for (var i = 0; i < 10; i++) { var a = PI / 2 + i * PI / 5, d = i % 2 ? r : R; p.push([cos(a) * d, sin(a) * d]); } return sekil(p); }
  function kabart(s, d, m, x, y, z, b) {
    b = b === undefined ? d * 0.35 : b;
    var g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 18 });
    g.translate(0, 0, -d / 2); return ag(g, m, x, y, z);
  }
  function yaz2d(w, h, ciz) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h);
    var t = new T.CanvasTexture(c); if (BVAks.srgb) t.encoding = T.sRGBEncoding; return t;
  }
  function anim(g, f) { g.userData.kare = f; return g; }

  /* ---------- şapkalar (nokta: kafa tepesi) ---------- */
  function siperli(govde, kenarR, kubbe, bant) { // ortak kubbe + geniş kenar
    return G(lathe([[0.19, -0.05], [kenarR * 0.82, -0.062], [kenarR, -0.035], [kenarR - 0.012, -0.022], [kenarR * 0.8, -0.04], [0.2, -0.03]], govde), lathe(kubbe, govde), bant ? tor(0.203, 0.022, bant, 0, -0.012, 0) : null);
  }
  function yatir(o) { o.rotation.x = PI / 2; return o; }
  function bantli(g) { g.children[g.children.length - 1].rotation.x = PI / 2; return g; }
  function tac(isikli) {
    var g = G(), a = altin();
    g.add(lathe([[0.17, -0.02], [0.182, -0.015], [0.19, 0.07], [0.176, 0.072], [0.166, -0.012]], a));
    g.add(yatir(tor(0.178, 0.016, a, 0, -0.012, 0)));
    var tas = ['#ff4d6d', '#4dc3ff', '#5fe08a'];
    for (var i = 0; i < 6; i++) {
      var an = i * PI / 3, x = sin(an), z = cos(an), k = kon(0.048, 0.12, a, x * 0.176, 0.12, z * 0.176);
      k.rotation.set(z * 0.14, 0, -x * 0.14); g.add(k, top(0.022, a, x * 0.186, 0.185, z * 0.186));
      g.add(top(0.024, mat(tas[i % 3], { p: 0.15, e: tas[i % 3], es: 0.25 }), x * 0.19, 0.025, z * 0.19));
    }
    g.position.y = -0.005;
    if (!isikli) return G(g);
    var hale = tor(0.26, 0.012, mat('#fff2a8', { e: '#ffd640', es: 1 }), 0, 0.29, 0); hale.rotation.x = PI / 2;
    var parla = tor(0.26, 0.04, mat('#ffe680', { e: '#ffd640', a: 0.22 }), 0, 0.29, 0); parla.rotation.x = PI / 2;
    var isik = new T.PointLight(0xffd870, 0.45, 1.6); isik.position.set(0, 0.25, 0.15);
    var pir = [0, 1, 2, 3].map(function () { return kabart(yildizS(0.032, 0.013), 0.008, mat('#fff6bf', { e: '#ffe36b' })); });
    var s = G(g, hale, parla, isik); pir.forEach(function (p) { s.add(p); });
    return anim(s, function (t) {
      hale.position.y = parla.position.y = 0.29 + sin(t * 2) * 0.012;
      pir.forEach(function (p, i) { var a = t * 0.8 + i * PI / 2; p.position.set(cos(a) * 0.34, 0.1 + sin(t * 2 + i) * 0.08, sin(a) * 0.3); p.rotation.y = t * 2 + i; p.scale.setScalar(0.6 + 0.4 * Math.abs(sin(t * 3 + i * 1.7))); });
    });
  }
  var YAP = {
    sap_tac: function () { return tac(false); },
    evrim_tac: function () { return tac(true); },
    sap_hasir: function () {
      var h = mat('#e9c372', { p: 0.95 });
      var g = siperli(h, 0.4, [[0.215, -0.04], [0.21, 0.05], [0.185, 0.105], [0.12, 0.135], [0.001, 0.145]], mat('#e2574c'));
      bantli(g);
      var orgu = mat('#d3a553', { p: 1 });
      [0.26, 0.31, 0.36].forEach(function (r) { g.add(yatir(tor(r, 0.006, orgu, 0, -0.045 + (r - 0.26) * 0.06, 0))); });
      for (var i = 0; i < 5; i++) { var a = i * PI * 0.4; g.add(top(0.028, mat('#fff'), 0.15 + cos(a) * 0.03, 0.005 + sin(a) * 0.03, 0.16)); }
      g.add(top(0.022, mat('#ffcb2e'), 0.15, 0.005, 0.18));
      return g;
    },
    sap_parti: function () {
      var g = G(), tex = yaz2d(256, 256, function (x, w, h) {
        x.fillStyle = '#ff7eb6'; x.fillRect(0, 0, w, h); x.fillStyle = '#7fe3d0';
        for (var i = -4; i < 8; i++) { x.beginPath(); x.moveTo(i * 64, h); x.lineTo(i * 64 + 32, h); x.lineTo(i * 64 + 160, 0); x.lineTo(i * 64 + 128, 0); x.fill(); }
      });
      var m = mat('#ffffff'); m.map = tex;
      g.add(kon(0.15, 0.34, m, 0, 0.13, 0), top(0.055, mat('#ffd84a'), 0, 0.32, 0));
      for (var i = 0; i < 14; i++) { var a = i * PI / 7; g.add(top(0.028, mat('#fff4b0'), sin(a) * 0.15, -0.04, cos(a) * 0.15)); }
      g.rotation.z = -0.2; g.position.set(0.04, 0, 0); return G(g);
    },
    sap_kulaklik: function () {
      var k = mat('#3a3f55', { p: 0.4 }), p = mat('#ff6f91', { p: 0.4 }), y = mat('#fff1e6', { p: 0.9 });
      var g = G(boru([[-0.335, -0.2, 0], [-0.33, -0.02, 0], [-0.17, 0.08, 0], [0, 0.1, 0], [0.17, 0.08, 0], [0.33, -0.02, 0], [0.335, -0.2, 0]], 0.025, k),
        boru([[-0.17, 0.092, 0], [0, 0.114, 0], [0.17, 0.092, 0]], 0.034, p));
      [-1, 1].forEach(function (s) {
        var a = sil(0.1, 0.1, 0.07, p, s * 0.345, -0.22, 0), b = sil(0.075, 0.075, 0.03, k, s * 0.39, -0.22, 0), c = tor(0.074, 0.03, y, s * 0.31, -0.22, 0);
        a.rotation.z = b.rotation.z = PI / 2; c.rotation.y = PI / 2; g.add(a, b, c, top(0.022, p, s * 0.41, -0.22, 0));
      });
      return g;
    },
    sap_noel: function () {
      var k = mat('#e23b3b', { p: 0.85 }), b = mat('#fbf7f2', { p: 1 }), g = G();
      g.add(lathe([[0.225, -0.035], [0.19, 0.05], [0.13, 0.13], [0.09, 0.18]], k));
      var u = new T.CatmullRomCurve3([V(0, 0.16, 0), V(0.07, 0.25, 0), V(0.19, 0.24, 0), V(0.28, 0.13, 0.02), V(0.31, 0.02, 0.04)]);
      for (var i = 0; i <= 14; i++) { var t = i / 14, p = u.getPoint(t); g.add(top(0.092 * (1 - t) + 0.028, k, p.x, p.y, p.z)); }
      g.add(top(0.065, b, 0.315, -0.02, 0.045), yatir(tor(0.22, 0.045, b, 0, -0.035, 0)));
      for (var j = 0; j < 26; j++) { var a = j * PI / 13; g.add(top(0.026, b, sin(a) * 0.245, -0.035 + sin(j * 2.3) * 0.018, cos(a) * 0.245)); }
      return g;
    },
    sap_silindir: function () {
      var k = mat('#2b2e45', { p: 0.45 }), g = G(lathe([[0.001, -0.04], [0.29, -0.04], [0.31, -0.02], [0.29, -0.012], [0.18, -0.02], [0.175, 0.02], [0.19, 0.25], [0.17, 0.265], [0.001, 0.27]], k));
      g.add(lathe([[0.179, 0.005], [0.187, 0.075]], mat('#a63d5f')), kabart(yildizS(0.035, 0.015), 0.01, altin(), 0, 0.042, 0.188));
      g.rotation.z = 0.12; return G(g);
    },
    sap_kovboy: function () {
      var k = mat('#9a5b32', { p: 0.8 }), g = G();
      var kenar = yuzey(64, 4, function (u, v) { var a = u * PI * 2, r = 0.19 + v * 0.22; return [sin(a) * r, -0.04 + Math.pow(v, 2) * 0.15 * Math.pow(sin(a), 2) - v * 0.015, cos(a) * r * 0.95]; }, k);
      var k2 = kenar.clone(); k2.position.y = -0.016;
      var ust = yuzey(48, 8, function (u, v) { var a = u * PI * 2, r = v < 0.75 ? 0.2 - v * 0.03 : 0.178 * (1 - Math.pow((v - 0.75) / 0.25, 2)); var y = -0.04 + Math.min(v, 0.75) * 0.25 + Math.max(0, v - 0.75) * 0.06; return [sin(a) * r, y - (v > 0.8 ? (v - 0.8) * 0.3 * (1 - Math.abs(sin(a))) : 0), cos(a) * r]; }, k);
      g.add(kenar, k2, ust, yatir(tor(0.197, 0.018, mat('#4a2b1a'), 0, -0.005, 0)), kabart(yildizS(0.045, 0.02), 0.012, altin(), 0, 0.005, 0.212));
      return g;
    },
    sap_sihirbaz: function () {
      var m = mat('#4b3f9e'), g = G(lathe([[0.001, -0.045], [0.33, -0.045], [0.34, -0.03], [0.19, -0.02]], m)), sar = mat('#ffe066', { e: '#8a6a00' });
      g.add(lathe([[0.195, -0.03], [0.14, 0.1], [0.085, 0.23], [0.045, 0.32]], m));
      var uc = kon(0.046, 0.14, m, 0.035, 0.37, 0); uc.rotation.z = -0.55; g.add(uc, top(0.028, sar, 0.08, 0.425, 0), yatir(tor(0.188, 0.022, mat('#ffc63a'), 0, -0.005, 0)));
      [[0.2, 0.07, 0.035], [-0.55, 0.14, 0.025], [0.9, 0.2, 0.02], [-1.3, 0.05, 0.028], [2.4, 0.1, 0.03], [3.6, 0.17, 0.024]].forEach(function (s) {
        var r = 0.195 - (s[1] + 0.03) * 0.42, y = kabart(yildizS(s[2], s[2] * 0.45), 0.006, sar, sin(s[0]) * (r + 0.008), s[1], cos(s[0]) * (r + 0.008));
        y.rotation.y = s[0]; g.add(y);
      });
      g.rotation.z = 0.1; return G(g);
    },
    sap_cicek: function () {
      var g = G(yatir(tor(0.255, 0.018, mat('#4f9a52'), 0, -0.055, 0))), r = ['#ff8fab', '#ffffff', '#ffd166', '#b69cff', '#ff7b6b'];
      for (var i = 0; i < 11; i++) {
        var a = i * PI * 2 / 11, c = G(top(0.026, mat('#ffcb2e'), 0, 0, 0.022)), m = mat(r[i % 5]);
        for (var j = 0; j < 5; j++) { var b = j * PI * 0.4; c.add(top(0.033, m, cos(b) * 0.038, sin(b) * 0.038, 0, [1, 1, 0.5])); }
        c.position.set(sin(a) * 0.27, -0.045, cos(a) * 0.27); c.rotation.set(-0.35, a, 0, 'YXZ'); g.add(c);
        g.add(top(0.028, mat('#68b85f'), sin(a + 0.28) * 0.265, -0.06, cos(a + 0.28) * 0.265, [1.3, 0.6, 1]));
      }
      return g;
    },
    sap_asci: function () {
      var b = mat('#ffffff', { p: 0.9 }), g = G(sil(0.18, 0.185, 0.14, b, 0, 0.02, 0), yatir(tor(0.183, 0.016, b, 0, -0.04, 0)), top(0.13, b, 0, 0.17, 0));
      for (var i = 0; i < 7; i++) { var a = i * PI * 2 / 7; g.add(top(0.105, b, sin(a) * 0.12, 0.14 + (i % 2) * 0.015, cos(a) * 0.12)); }
      return g;
    },
    sap_korsan: function () {
      var k = mat('#2d2a36', { p: 0.7 }), g = G(), a = altin();
      g.add(top(0.2, k, 0, -0.03, 0, [1.1, 0.9, 0.9]));
      [0, 2.25, -2.25].forEach(function (yon) {
        var s = new T.Shape(); s.moveTo(-0.3, -0.045); s.quadraticCurveTo(-0.17, 0.2, 0, 0.21); s.quadraticCurveTo(0.17, 0.2, 0.3, -0.045); s.quadraticCurveTo(0, 0.0, -0.3, -0.045);
        var p = G(kabart(s, 0.025, k), boru([[-0.3, -0.04, 0.02], [-0.17, 0.12, 0.025], [0, 0.2, 0.025], [0.17, 0.12, 0.025], [0.3, -0.04, 0.02]], 0.011, a));
        p.position.set(sin(yon) * 0.17, 0, cos(yon) * 0.17); p.rotation.set(-0.18, yon, 0, 'YXZ'); g.add(p);
      });
      var b = mat('#fff'), kf = G(top(0.045, b, 0, 0.01, 0, [1, 0.95, 0.5]), sil(0.024, 0.024, 0.03, b, 0, -0.035, 0), top(0.012, k, -0.018, 0.012, 0.022), top(0.012, k, 0.018, 0.012, 0.022),
        cubuk([-0.07, -0.06, 0], [0.07, -0.02, 0], 0.009, b), cubuk([-0.07, -0.02, 0], [0.07, -0.06, 0], 0.009, b));
      kf.position.set(0, 0.095, 0.2); kf.rotation.x = -0.18; g.add(kf); return g;
    },
    sap_pervane: function () {
      var g = G(), r = ['#ff5d5d', '#ffd23f', '#46c2ff', '#62d26f'];
      for (var i = 0; i < 4; i++) g.add(ag(new T.SphereGeometry(0.215, 14, 12, i * PI / 2, PI / 2, 0, PI / 2), mat(r[i]), 0, -0.055, 0, [1, 0.8, 1]));
      g.add(yatir(tor(0.215, 0.018, mat('#3b4a8c'), 0, -0.052, 0)), sil(0.014, 0.014, 0.09, mat('#ccd'), 0, 0.15, 0), top(0.025, mat('#ff5d5d'), 0, 0.215, 0));
      var p = G(); [0, PI].forEach(function (a, i) { var k = top(0.07, mat(i ? '#46c2ff' : '#ffd23f'), cos(a) * 0.085, 0, sin(a) * 0.085, [1.35, 0.14, 0.55]); k.rotation.x = 0.25; p.add(k); });
      p.position.y = 0.19; g.add(p);
      return anim(g, function (t) { p.rotation.y = t * 9; });
    },
    sap_mantar: function () {
      var g = G(lathe([[0.001, -0.02], [0.3, -0.035], [0.33, -0.005], [0.29, 0.1], [0.19, 0.18], [0.001, 0.21]], mat('#e8484f', { p: 0.5 })), lathe([[0.17, -0.06], [0.3, -0.033]], mat('#fbeccf')));
      var b = mat('#fff7e8');
      [[0, 0.21, 0, 0.06], [0.2, 0.13, 0.13, 0.05], [-0.22, 0.12, 0.1, 0.042], [0.05, 0.06, 0.29, 0.045], [-0.1, 0.16, -0.17, 0.05], [0.25, 0.07, -0.13, 0.04], [-0.24, 0.05, -0.17, 0.045], [-0.16, 0.1, 0.22, 0.03]].forEach(function (p) {
        var s = top(p[3], b, p[0], p[1] - 0.008, p[2]); s.scale.set(1, 0.5, 1); s.quaternion.setFromUnitVectors(V(0, 1, 0), V(p[0] * 0.6, 0.25, p[2] * 0.6).normalize()); g.add(s);
      });
      return g;
    },

    /* ---------- gözlükler (nokta: gözlerin önü) ---------- */
    goz_gunes: function () {
      var k = mat('#1d2033', { p: 0.25 }), cam = mat('#20263f', { p: 0.05, m: 0.4 }), g = gozCerceve(k, true);
      var s = new T.Shape(); s.moveTo(-0.08, 0.045); s.quadraticCurveTo(0, 0.062, 0.08, 0.05); s.quadraticCurveTo(0.09, -0.06, 0.005, -0.062); s.quadraticCurveTo(-0.075, -0.06, -0.08, 0.045);
      [-1, 1].forEach(function (y) { var l = kabart(s, 0.016, cam, y * 0.108, 0, 0.01); l.scale.x = y; g.add(l, cubuk([y * 0.13, 0.025, 0.033], [y * 0.085, -0.02, 0.033], 0.006, mat('#cfe4ff', { e: '#8ab' }))); });
      g.add(cubuk([-0.19, 0.048, 0.012], [0.19, 0.048, 0.012], 0.011, k));
      return g;
    },
    goz_monokl: function () {
      var a = altin(), g = G(tor(0.078, 0.012, a, 0.109, 0, 0.012), ag(new T.CircleGeometry(0.075, 30), mat('#bfe6ff', { p: 0.05, a: 0.25 }), 0.109, 0, 0.012));
      var z = [[0.175, -0.045, 0.01], [0.24, -0.16, -0.02], [0.23, -0.29, 0], [0.16, -0.38, 0.02]];
      var u = egri(z); for (var i = 0; i <= 26; i++) { var p = u.getPoint(i / 26); g.add(top(0.008, a, p.x, p.y, p.z)); }
      g.add(cubuk([0.08, 0.02, 0.02], [0.13, 0.055, 0.02], 0.004, mat('#fff', { e: '#999' })));
      return g;
    },
    goz_yuvarlak: function () {
      var k = mat('#c7862f', { p: 0.3, m: 0.4 }), g = gozCerceve(k);
      [-1, 1].forEach(function (s) { g.add(tor(0.076, 0.011, k, s * 0.109, 0, 0.012), ag(new T.CircleGeometry(0.074, 30), mat('#d5f0ff', { p: 0.05, a: 0.2 }), s * 0.109, 0, 0.01)); });
      g.add(boru([[-0.036, 0.015, 0.012], [0, 0.04, 0.02], [0.036, 0.015, 0.012]], 0.009, k)); return g;
    },
    goz_kalp: function () {
      var k = mat('#ff3f7f', { p: 0.3 }), g = gozCerceve(k);
      [-1, 1].forEach(function (s) { g.add(kabart(kalpS(0.082), 0.012, k, s * 0.11, -0.004, 0), kabart(kalpS(0.056), 0.008, mat('#58204a', { p: 0.05, m: 0.3 }), s * 0.11, -0.002, 0.016, 0.002), top(0.012, mat('#fff', { e: '#aaa' }), s * 0.11 - 0.028, 0.025, 0.03)); });
      g.add(cubuk([-0.04, 0.02, 0.005], [0.04, 0.02, 0.005], 0.011, k)); return g;
    },
    goz_yildiz: function () {
      var k = mat('#ffc928', { p: 0.3, e: '#5a3c00' }), g = gozCerceve(k);
      [-1, 1].forEach(function (s) { g.add(kabart(yildizS(0.108, 0.058), 0.012, k, s * 0.112, 0, 0), kabart(yildizS(0.066, 0.036), 0.008, mat('#3b2e7e', { p: 0.05, m: 0.3 }), s * 0.112, 0, 0.016, 0.002)); });
      g.add(cubuk([-0.04, 0.005, 0.005], [0.04, 0.005, 0.005], 0.01, k)); return g;
    },
    goz_kayak: function () {
      function yol(y) { var p = []; for (var i = 0; i <= 12; i++) { var a = (i / 12 - 0.5) * 1.15; p.push([sin(a) * 0.44, y, cos(a) * 0.44 - 0.405]); } return p; }
      var k = mat('#ff7a3d'), g = G(yuzey(30, 4, function (u, v) { var a = (u - 0.5) * 1.15; return [sin(a) * 0.438, -0.08 + v * 0.16, cos(a) * 0.438 - 0.405]; }, mat('#46d9e8', { p: 0.08, m: 0.5, e: '#0a5560' })));
      [-0.085, 0.085].forEach(function (y) { g.add(boru(yol(y), 0.019, k)); });
      [-1, 1].forEach(function (s) {
        g.add(cubuk([s * 0.239, -0.085, -0.036], [s * 0.239, 0.085, -0.036], 0.019, k),
          boru([[s * 0.245, 0, -0.04], [s * 0.3, 0.005, -0.14], [s * 0.31, 0, -0.3], [s * 0.26, -0.01, -0.48], [s * 0.1, -0.01, -0.56]], 0.022, mat('#2d3150')));
      });
      g.add(cubuk([-0.13, 0.035, 0.028], [-0.07, 0.055, 0.035], 0.008, mat('#fff', { e: '#888' })));
      return g;
    },

    /* ---------- boyun (nokta: boyun ortası) ---------- */
    boy_atki_kirmizi: function () { return atki(['#e5484d', '#e5484d', '#c9363f'], '#fff1e0'); },
    boy_atki_cizgili: function () { return atki(['#2f8f83', '#2f8f83', '#f6e7c1', '#f2a541', '#f6e7c1'], '#f2a541'); },
    evrim_atki: function () {
      var g = atki(['#5a3d99', '#5a3d99', '#5a3d99', '#ffc63a'], '#ffc63a');
      g.add(kabart(yildizS(0.05, 0.022), 0.012, altin(), 0.1, -0.16, 0.37)); return g;
    },
    boy_papyon: function () {
      var k = mat('#e23d5b', { p: 0.55 }), g = G();
      [-1, 1].forEach(function (s) {
        var b = new T.Shape(); b.moveTo(0, 0.025); b.quadraticCurveTo(s * 0.11, 0.11, s * 0.145, 0.06); b.quadraticCurveTo(s * 0.12, 0, s * 0.145, -0.06); b.quadraticCurveTo(s * 0.11, -0.11, 0, -0.025);
        g.add(kabart(b, 0.03, k), top(0.013, mat('#fff'), s * 0.085, 0.028, 0.03), top(0.013, mat('#fff'), s * 0.095, -0.034, 0.03));
      });
      g.add(top(0.042, mat('#b82c48'), 0, 0, 0.012, [0.9, 1.1, 0.8]));
      g.position.set(0, -0.055, 0.285); return G(g);
    },
    boy_zincir: function () {
      var a = altin(), g = G(), u = egri(zincirYolu(0.2), true), n = 40;
      for (var i = 0; i < n; i++) {
        var p = u.getPoint(i / n), t = u.getTangent(i / n), l = tor(0.028, 0.0105, a);
        l.scale.x = 1.25; l.position.copy(p); l.quaternion.setFromUnitVectors(V(1, 0, 0), t); l.rotateX(i % 2 ? PI / 2 : 0); g.add(l);
      }
      var m = G(yatir(sil(0.075, 0.075, 0.028, a)), tor(0.075, 0.01, a), kabart(yildizS(0.045, 0.02), 0.012, mat('#fff0b0', { e: '#6a5200' }), 0, 0, 0.02));
      m.position.set(0, -0.33, 0.355); g.add(m); return g;
    },
    boy_kravat: function () {
      var tex = yaz2d(128, 256, function (x, w, h) { x.fillStyle = '#2f5fd0'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; for (var j = 0; j < 9; j++) for (var i = 0; i < 4; i++) { x.beginPath(); x.arc(i * 36 + (j % 2) * 18, j * 30 + 10, 7, 0, 7); x.fill(); } });
      var m = mat('#ffffff'); m.map = tex;
      var g = G(yuzey(8, 16, function (u, v) { var w = v < 0.86 ? 0.03 + v * 0.065 : 0.09 * (1 - (v - 0.86) / 0.14); return [(u - 0.5) * 2 * w, -0.05 - v * 0.37, 0.265 + sin(v * PI * 0.85) * 0.075 + (1 - Math.pow(2 * u - 1, 2)) * 0.012]; }, m));
      g.add(top(0.04, mat('#2a4fae'), 0, -0.045, 0.265, [1.1, 0.85, 0.7]), tor(0.235, 0.018, mat('#fff'), 0, 0, 0)); g.children[2].rotation.x = PI / 2 + 0.12; return g;
    },
    boy_bandana: function () {
      var k = mat('#e8542f'), g = G();
      g.add(yuzey(20, 10, function (u, v) { var x = (u - 0.5) * 2, w = 0.25 * (1 - v); return [x * w, 0.015 - v * 0.27 - (1 - x * x) * 0.02, 0.24 + (1 - x * x) * 0.07 * (1 - v * 0.4) + v * 0.05]; }, k));
      g.add(boru(boyunYolu(0.245, 0.245, 0.01, -0.02), 0.028, k, true));
      [[-0.07, -0.05], [0.07, -0.05], [0, -0.11], [-0.035, -0.16], [0.04, -0.17], [0, -0.04]].forEach(function (p) { g.add(top(0.014, mat('#fff3d6'), p[0], p[1], 0.318 + (p[1] + 0.1) * -0.05, [1, 1, 0.4])); });
      return g;
    },
    boy_madalya: function () {
      var g = G(), a = altin();
      [[-1, '#e5484d'], [1, '#3d8bff']].forEach(function (s) { g.add(boru([[s[0] * 0.22, 0.02, 0.1], [s[0] * 0.16, -0.07, 0.25], [s[0] * 0.07, -0.2, 0.33], [0, -0.3, 0.355]], 0.022, mat(s[1]))); });
      var m = G(yatir(sil(0.095, 0.095, 0.03, a)), tor(0.09, 0.012, a, 0, 0, 0.012), kabart(yildizS(0.058, 0.026), 0.016, mat('#fff0b0', { e: '#6a5200' }), 0, 0, 0.022));
      m.position.set(0, -0.385, 0.355); g.add(m); return g;
    },
    boy_lei: function () {
      var g = G(), u = egri(zincirYolu(0.13), true), r = ['#ff5fa2', '#ffd23f', '#ffffff', '#ff8a3d', '#b26bff'];
      for (var i = 0; i < 26; i++) {
        var p = u.getPoint(i / 26), c = G(top(0.022, mat('#ffcb2e'), 0, 0, 0.028)), m = mat(r[i % 5]);
        for (var j = 0; j < 5; j++) { var b = j * PI * 0.4 + i; c.add(top(0.032, m, cos(b) * 0.033, sin(b) * 0.033, 0, [1, 1, 0.55])); }
        c.position.copy(p); c.lookAt(p.x * 3, p.y + 0.3, p.z * 3); g.add(c);
      }
      return g;
    },

    /* ---------- sırt (nokta: kürek kemikleri arası, sırt yüzeyi) ---------- */
    sir_pelerin_kirmizi: function () { return pelerin('#e0393f', '#b4232f', altin(), null); },
    sir_pelerin_gece: function () {
      var tex = yaz2d(256, 256, function (x, w, h) {
        var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d1b52'); g.addColorStop(1, '#4a2d86'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        for (var i = 0; i < 46; i++) { var a = (i * 97) % 256, b = (i * 61 + i * i * 7) % 256, r = 2 + (i % 4); x.fillStyle = i % 3 ? '#fff' : '#ffe27a'; x.beginPath(); for (var k = 0; k < 8; k++) { var d = k % 2 ? r * 0.4 : r * 1.6; x.lineTo(a + cos(k * PI / 4) * d, b + sin(k * PI / 4) * d); } x.fill(); }
        x.fillStyle = '#ffe9a0'; x.beginPath(); x.arc(128, 90, 30, 0, 7); x.fill(); x.fillStyle = '#2b2266'; x.beginPath(); x.arc(142, 80, 27, 0, 7); x.fill();
      });
      return pelerin('#ffffff', '#3a2a70', mat('#dfe6ff', { p: 0.3, m: 0.4 }), tex);
    },
    evrim_pelerin: function () {
      var g = pelerin('#6b2fb5', '#ffc63a', altin(), null, true), a = altin();
      g.add(boru(boyunYolu(0.27, 0.26, 0.14, 0.14).map(function (p) { return [p[0], p[1], p[2] + 0.27]; }), 0.04, mat('#fbf7f2', { p: 1 }), true));
      g.add(kabart(yildizS(0.11, 0.05), 0.02, a, 0, -0.18, -0.19)); g.children[g.children.length - 1].rotation.x = 0.25;
      return g;
    },
    sir_canta: function () {
      var k = mat('#3fa7a0'), k2 = mat('#f4b942'), g = G();
      function kutu(w, h, d, r, m, x, y, z) { var s = new T.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, PI / 2); s.absarc(-a, b, r, PI / 2, PI); s.absarc(-a, -b, r, PI, PI * 1.5); s.absarc(a, -b, r, PI * 1.5, PI * 2); return kabart(s, d, m, x, y, z, 0.035); }
      g.add(kutu(0.36, 0.4, 0.13, 0.12, k, 0, -0.1, -0.14), kutu(0.26, 0.17, 0.04, 0.05, k2, 0, -0.18, -0.25), boru([[-0.07, 0.12, -0.13], [0, 0.19, -0.13], [0.07, 0.12, -0.13]], 0.022, k2));
      g.add(cubuk([-0.09, -0.125, -0.31], [0.09, -0.125, -0.31], 0.008, mat('#8a5a2b')), top(0.022, altin(), 0.09, -0.145, -0.315));
      [-1, 1].forEach(function (s) { g.add(boru([[s * 0.14, 0.05, -0.08], [s * 0.2, 0.17, 0.02], [s * 0.25, 0.1, 0.22], [s * 0.3, -0.06, 0.34], [s * 0.34, -0.22, 0.22], [s * 0.26, -0.26, -0.08]], 0.026, k2)); });
      g.add(top(0.05, mat('#fff'), 0.19, -0.27, -0.2), top(0.02, k, 0.19, -0.27, -0.25));
      return g;
    },
    sir_kanat_melek: function () {
      var g = G(), b = mat('#ffffff', { p: 0.8, e: '#3a3a55' }), kn = [];
      [-1, 1].forEach(function (s) {
        var w = G();
        [[9, 0.6, 0.085, 0, 0], [7, 0.43, 0.07, -0.02, 0.025], [6, 0.27, 0.058, -0.035, 0.048]].forEach(function (kat, ki) {
          for (var i = 0; i < kat[0]; i++) {
            var u = i / (kat[0] - 1), a = 0.95 - u * 1.75, L = kat[1] * (1 - u * 0.45), f = top(0.5, ki === 2 ? mat('#eaf2ff', { e: '#33385a' }) : b);
            f.scale.set(L, kat[2], 0.028); f.position.set(s * cos(a) * L * 0.5, sin(a) * L * 0.5 + kat[3], -kat[4] - i * 0.002); f.rotation.z = s > 0 ? a : PI - a; w.add(f);
          }
        });
        w.add(boru([[0, -0.03, -0.06], [s * 0.16, 0.14, -0.06], [s * 0.34, 0.28, -0.04]], 0.03, b));
        w.position.set(s * 0.09, 0.02, -0.08); g.add(w); kn.push(w);
      });
      return anim(g, function (t) { kn.forEach(function (w, i) { w.rotation.y = (i ? -1 : 1) * (0.25 + sin(t * 2.4) * 0.22); }); });
    },
    sir_kanat_kelebek: function () {
      var g = G(), kn = [];
      [-1, 1].forEach(function (s) {
        var w = G();
        [[0.3, 0.17, 0.27, 0.2, 0.55, '#ff8a3d', '#ffd23f'], [0.21, -0.17, 0.18, 0.14, -0.6, '#b26bff', '#ff9ecb']].forEach(function (k) {
          function elips(rx, ry) { var h = new T.Shape(); h.absellipse(0, 0, rx, ry, 0, PI * 2, false, 0); return h; }
          var p = G(kabart(elips(k[2] + 0.022, k[3] + 0.022), 0.012, mat('#3a2440'), 0, 0, 0, 0.004), kabart(elips(k[2], k[3]), 0.026, mat(k[5]), 0, 0, 0, 0.004), kabart(elips(k[2] * 0.55, k[3] * 0.55), 0.042, mat(k[6]), 0.02, 0, 0, 0.004));
          [[0.6, 0.55], [0.85, 0], [0.6, -0.55]].forEach(function (d) { p.add(top(0.022, mat('#fff'), d[0] * k[2], d[1] * k[3], -0.026)); });
          p.position.set(s * k[0], k[1], 0); p.rotation.z = s * k[4]; if (s < 0) p.scale.x = -1; w.add(p);
        });
        w.position.set(s * 0.05, 0.02, -0.11); g.add(w); kn.push(w);
      });
      g.add(boru([[0, -0.2, -0.1], [0, 0, -0.12], [0, 0.15, -0.1]], 0.04, mat('#3a2440')));
      return anim(g, function (t) { kn.forEach(function (w, i) { w.rotation.y = (i ? -1 : 1) * (0.2 + Math.abs(sin(t * 3)) * 0.45); }); });
    },
    sir_forma: function () {
      var tex = function (on) {
        return yaz2d(256, 256, function (x, w, h) {
          x.fillStyle = '#e8434f'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.fillRect(0, h - 26, w, 9); x.fillRect(0, 12, w, 9);
          x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 ' + (on ? 100 : 132) + 'px Arial Black, Arial, sans-serif'; x.fillText('10', w / 2, h * (on ? 0.52 : 0.55));
        });
      };
      var g = G();
      [1, -1].forEach(function (yon) {
        var m = mat('#ffffff', { p: 0.8 }); m.map = tex(yon > 0);
        g.add(yuzey(24, 14, function (u, v) {
          var a = (u - 0.5) * 2 * 1.0 * yon, y = 1.06 - v * 0.52, rz = y > 0.9 ? 0.34 - (y - 0.9) * 0.55 : 0.34, rx = 0.42;
          return [sin(a) * rx * (yon > 0 ? 1 : 1), y - 0.98, yon * cos(a * 0.8) * (rz + 0.012) + 0.28];
        }, m));
        [-1, 1].forEach(function (s) { g.add(boru([[s * 0.17, 0.08, yon * 0.24 + 0.28], [s * 0.2, 0.17, yon * 0.15 + 0.28], [s * 0.21, 0.19, 0.28]], 0.035, mat('#e8434f'))); });
      });
      return g;
    },
    sir_gitar: function () {
      var a = mat('#d9893f', { p: 0.4 }), k = mat('#5a321c'), s = new T.Shape();
      s.moveTo(0, -0.24); s.bezierCurveTo(0.22, -0.24, 0.2, -0.04, 0.1, -0.01); s.bezierCurveTo(0.09, 0.03, 0.17, 0.04, 0.13, 0.13); s.bezierCurveTo(0.09, 0.2, -0.09, 0.2, -0.13, 0.13);
      s.bezierCurveTo(-0.17, 0.04, -0.09, 0.03, -0.1, -0.01); s.bezierCurveTo(-0.2, -0.04, -0.22, -0.24, 0, -0.24);
      var g = G(kabart(s, 0.07, a, 0, 0, 0, 0.018), yatir(sil(0.055, 0.055, 0.008, k, 0, -0.02, -0.056)), tor(0.064, 0.008, mat('#fff1d0'), 0, -0.02, -0.058),
        sil(0.028, 0.032, 0.34, k, 0, 0.32, 0), top(0.055, a, 0, 0.53, 0, [0.9, 1.25, 0.5]), kabart(sekil([[-0.055, -0.015], [0.055, -0.015], [0.055, 0.015], [-0.055, 0.015]]), 0.01, k, 0, -0.14, -0.058));
      [-0.018, 0, 0.018].forEach(function (x) { g.add(cubuk([x, -0.14, -0.066], [x * 0.7, 0.52, -0.035], 0.0028, mat('#f4f4f4', { m: 0.5 }))); });
      [-1, 1].forEach(function (i) { g.add(top(0.018, altin(), i * 0.055, 0.5, 0), top(0.018, altin(), i * 0.055, 0.56, 0)); });
      g.rotation.z = -0.65; g.position.set(0, -0.08, -0.14);
      return G(g, boru([[0.26, 0.17, 0], [0.22, 0.14, 0.24], [0, -0.08, 0.63], [-0.3, -0.33, 0.45], [-0.3, -0.3, -0.05]], 0.022, mat('#3f4a7a')));
    },
    sir_roket: function () {
      var k = mat('#e9edf5', { p: 0.25, m: 0.35 }), r = mat('#ff5a4e', { p: 0.35 }), g = G(), al = [];
      [-1, 1].forEach(function (s) {
        g.add(sil(0.095, 0.095, 0.34, k, s * 0.11, -0.08, -0.15), top(0.095, r, s * 0.11, 0.09, -0.15), sil(0.099, 0.099, 0.05, r, s * 0.11, -0.04, -0.15), sil(0.055, 0.085, 0.07, mat('#596079', { m: 0.5 }), s * 0.11, -0.28, -0.15));
        var f = G(kon(0.065, 0.19, mat('#ff9a2e', { e: '#ff6a00', a: 0.9 }), 0, -0.095, 0), kon(0.036, 0.11, mat('#fff1a0', { e: '#ffd000' }), 0, -0.055, 0));
        f.children.forEach(function (c) { c.rotation.x = PI; }); f.position.set(s * 0.11, -0.31, -0.15); g.add(f); al.push(f);
      });
      g.add(cubuk([-0.11, 0, -0.1], [0.11, 0, -0.1], 0.035, k), top(0.035, mat('#5fe0ff', { e: '#1a8' }), 0, 0, -0.15));
      [-1, 1].forEach(function (s) { g.add(boru([[s * 0.1, 0.06, -0.08], [s * 0.22, 0.17, 0.03], [s * 0.28, 0.06, 0.3], [s * 0.34, -0.2, 0.22], [s * 0.2, -0.2, -0.08]], 0.024, r)); });
      return anim(g, function (t) { al.forEach(function (f, i) { f.scale.set(1, 0.8 + 0.3 * sin(t * 23 + i * 2) + 0.15 * sin(t * 37), 1); }); });
    },

    /* ---------- yoldaşlar (nokta: omzun yanında havada) ---------- */
    yol_ari: function () {
      var sar = mat('#ffd23f'), k = mat('#33241c'), a = G(top(0.085, sar, 0, 0, 0, [1, 0.95, 1.2]));
      [-0.02, -0.065].forEach(function (z, i) { a.add(tor(i ? 0.065 : 0.081, 0.016, k, 0, 0, z)); });
      a.add(top(0.064, sar, 0, 0.012, 0.11)); goz(a, 0.03, 0.028, 0.165, 0.017);
      a.add(boru([[-0.02, 0.07, 0.12], [-0.04, 0.12, 0.13], [-0.07, 0.13, 0.14]], 0.006, k), boru([[0.02, 0.07, 0.12], [0.04, 0.12, 0.13], [0.07, 0.13, 0.14]], 0.006, k), top(0.014, k, -0.07, 0.13, 0.14), top(0.014, k, 0.07, 0.13, 0.14), kon(0.018, 0.05, k, 0, 0, -0.12));
      a.children[a.children.length - 1].rotation.x = -PI / 2;
      var kn = [-1, 1].map(function (s) { var p = G(top(0.07, mat('#dff3ff', { a: 0.65, e: '#567' }), s * 0.065, 0, 0, [1, 0.12, 0.6])); p.position.set(s * 0.02, 0.085, -0.01); a.add(p); return p; });
      return yoldas(a, function (t) { kn.forEach(function (p, i) { p.rotation.z = (i ? 1 : -1) * (0.45 + sin(t * 38) * 0.45); }); });
    },
    yol_civciv: function () {
      var s = mat('#ffe15a', { p: 0.9 }), tu = mat('#ff9a2e'), c = G(top(0.1, s, 0, -0.03, 0, [1, 0.92, 1.05]), top(0.078, s, 0, 0.09, 0.035));
      goz(c, 0.032, 0.105, 0.107, 0.014);
      var g = kon(0.022, 0.045, tu, 0, 0.078, 0.125); g.rotation.x = PI / 2; c.add(g);
      [-0.012, 0.012].forEach(function (x, i) { c.add(boru([[x * 0.5, 0.16, 0.03], [x * 2, 0.2, 0.02], [x * 3.5, 0.19, 0.01]], 0.008, s)); });
      [-1, 1].forEach(function (y) { c.add(top(0.018, mat('#ff9f9f', { a: 0.7 }), y * 0.055, 0.075, 0.093), top(0.028, tu, y * 0.04, -0.125, 0.035, [1, 0.45, 1.4])); });
      var kn = [-1, 1].map(function (y) { var p = G(top(0.055, mat('#ffcf33'), y * 0.028, -0.025, 0, [0.5, 0.8, 1])); p.position.set(y * 0.088, -0.005, -0.01); c.add(p); return p; });
      return yoldas(c, function (t) { kn.forEach(function (p, i) { p.rotation.z = (i ? 1 : -1) * (0.3 + Math.max(0, sin(t * 7)) * 0.8); }); });
    },
    yol_kelebek: function () {
      var k = mat('#2b2f55'), b = G(top(0.025, k, 0, 0, 0, [1, 1, 3.2]), top(0.03, k, 0, 0.01, 0.085));
      var kn = [-1, 1].map(function (s) {
        var p = G(top(0.085, mat('#46b8ff', { e: '#0a3a66' }), s * 0.085, 0, 0.03, [1, 0.1, 0.75]), top(0.06, mat('#8a6bff'), s * 0.065, 0, -0.055, [1, 0.1, 0.75]), top(0.028, mat('#fff'), s * 0.11, 0.006, 0.035, [1, 0.3, 1]));
        b.add(p); b.add(boru([[s * 0.01, 0.03, 0.09], [s * 0.03, 0.09, 0.12], [s * 0.06, 0.1, 0.13]], 0.005, k), top(0.011, k, s * 0.06, 0.1, 0.13)); return p;
      });
      b.rotation.x = -0.5;
      return yoldas(G(b), function (t) { kn.forEach(function (p, i) { p.rotation.z = (i ? 1 : -1) * (0.2 + sin(t * 9) * 0.7); }); });
    },
    yol_balon: function () {
      var k = mat('#ff4d78', { p: 0.18, m: 0.1 }), b = G(kabart(kalpS(0.13), 0.04, k, 0, 0.12, 0, 0.055), top(0.028, mat('#fff', { e: '#889', a: 0.8 }), -0.07, 0.18, 0.09, [0.8, 1.3, 0.5]), kon(0.022, 0.035, k, 0, -0.06, 0),
        boru([[0, -0.07, 0], [0.04, -0.2, 0], [-0.02, -0.34, 0.01], [-0.07, -0.5, 0.02], [-0.13, -0.62, 0]], 0.0045, mat('#fff')));
      return yoldas(b, function (t) { b.rotation.z = sin(t * 1.3) * 0.08; });
    },
    yol_fare: function () {
      var gr = mat('#b9b6c4', { p: 0.9 }), pe = mat('#ff9fb4'), f = G(top(0.09, gr, 0, -0.04, -0.02, [1, 0.95, 1.15]), top(0.072, gr, 0, 0.065, 0.045));
      var bu = kon(0.042, 0.075, gr, 0, 0.05, 0.115); bu.rotation.x = PI / 2; f.add(bu, top(0.016, pe, 0, 0.05, 0.155));
      [-1, 1].forEach(function (s) { f.add(top(0.05, gr, s * 0.065, 0.135, 0.02, [1, 1, 0.35]), top(0.034, pe, s * 0.065, 0.135, 0.035, [1, 1, 0.2]), top(0.024, gr, s * 0.045, -0.035, 0.085), top(0.026, pe, s * 0.045, -0.12, 0.03, [1, 0.5, 1.4])); });
      goz(f, 0.028, 0.085, 0.108, 0.013);
      var pey = kabart(sekil([[-0.055, -0.035], [0.055, -0.035], [0.055, 0.04]]), 0.04, mat('#ffcf3f'), 0, -0.045, 0.125, 0.006); f.add(pey);
      [[0.02, -0.052], [0.035, -0.022]].forEach(function (p) { f.add(top(0.01, mat('#d99a1a'), p[0], p[1], 0.152, [1, 1, 0.4])); });
      var ky = boru([[0, -0.08, -0.11], [0.06, -0.1, -0.19], [0.14, -0.06, -0.18], [0.15, 0.02, -0.13]], 0.012, pe); f.add(ky);
      // küçük uçan yaprak üstünde durur
      f.add(yatir(sil(0.001, 0.001, 0.001, gr)), top(0.14, mat('#77c56b'), 0, -0.145, -0.01, [1, 0.12, 1.15]));
      return yoldas(f, function () {});
    },
    yol_bulut: function () {
      var b = mat('#ffffff', { p: 1, e: '#44506a' }), c = G();
      [[0, 0, 0, 0.1], [-0.11, -0.02, 0, 0.072], [0.11, -0.02, 0, 0.075], [-0.05, 0.065, -0.01, 0.072], [0.06, 0.055, -0.01, 0.062]].forEach(function (p) { c.add(top(p[3], b, p[0], p[1], p[2])); });
      goz(c, 0.038, 0.005, 0.095, 0.014);
      c.add(tor(0.02, 0.006, mat('#4a3450'), 0, -0.018, 0.1, PI)); c.children[c.children.length - 1].rotation.z = PI;
      [-1, 1].forEach(function (s) { c.add(top(0.02, mat('#ff9bb0', { a: 0.75 }), s * 0.075, -0.015, 0.082, [1.2, 0.8, 0.5])); });
      var gk = G(); ['#ff5d5d', '#ffc93c', '#5fd068', '#46a8ff'].forEach(function (h, i) { gk.add(tor(0.175 - i * 0.02, 0.01, mat(h, { e: '#222' }), 0, -0.01, -0.07, PI)); });
      c.add(gk);
      var d = [-0.07, 0.01, 0.08].map(function (x) { var p = top(0.016, mat('#69c4ff', { p: 0.1, e: '#135' }), x, -0.12, 0.02, [0.8, 1.4, 0.8]); c.add(p); return p; });
      return yoldas(c, function (t) { d.forEach(function (p, i) { var u = (t * 0.7 + i * 0.37) % 1; p.position.y = -0.09 - u * 0.17; p.scale.setScalar(1 - u * 0.7); p.scale.y *= 1.4; }); });
    },
    yol_ugur: function () {
      var k = mat('#e83a3a', { p: 0.25 }), s = mat('#262030', { p: 0.4 }), u = G(ag(new T.SphereGeometry(0.11, 24, 16, 0, PI * 2, 0, PI / 2), k, 0, -0.02, 0, [1, 0.85, 1.15]), top(0.105, s, 0, -0.022, 0, [1, 0.25, 1.15]), top(0.062, s, 0, 0, 0.125));
      u.add(cubuk([0, 0.075, -0.05], [0, 0.075, 0.05], 0.006, s), boru([[0, 0.076, 0.045], [0, 0.04, 0.115], [0, -0.01, 0.128]], 0.006, s));
      [[-0.055, 0.05, 0.04], [0.06, 0.048, 0.03], [-0.07, 0.03, -0.06], [0.065, 0.036, -0.065], [-0.02, 0.066, -0.06]].forEach(function (p) { u.add(top(0.022, s, p[0], p[1], p[2], [1, 0.6, 1])); });
      goz(u, 0.028, 0.02, 0.182, 0.017);
      [-1, 1].forEach(function (y) { u.add(boru([[y * 0.02, 0.04, 0.16], [y * 0.04, 0.09, 0.19], [y * 0.07, 0.1, 0.2]], 0.005, s), top(0.012, s, y * 0.07, 0.1, 0.2)); });
      u.rotation.x = -0.15;
      return yoldas(G(u), function () {});
    },

    /* ---------- ses efektleri (yalnız vitrinde görünür, giyilince ses çalar) ---------- */
    ses_tada: function () { return sesKutusu('#ff6fa5', 'yildiz'); },
    ses_trombon: function () {
      var a = altin(), g = G(boru([[-0.26, 0.02, 0.05], [0.14, 0.02, 0.05], [0.22, -0.04, 0.05], [0.14, -0.1, 0.05], [-0.14, -0.1, 0.05], [-0.22, -0.02, 0], [-0.14, 0.09, -0.04], [0.06, 0.09, -0.04]], 0.024, a, false, 90));
      var c = lathe([[0.025, 0], [0.04, 0.08], [0.075, 0.13], [0.14, 0.165]], altin()); c.rotation.z = -PI / 2; c.position.set(0.05, 0.09, -0.04); g.add(c, top(0.045, a, -0.275, 0.02, 0.05, [0.5, 1, 1]));
      [-0.02, 0.05].forEach(function (x) { g.add(cubuk([x, -0.09, 0.05], [x, 0.02, 0.05], 0.014, a)); });
      g.scale.setScalar(1.15); return G(g);
    },
    ses_zil: function () {
      var a = altin(), g = G(lathe([[0.19, -0.13], [0.17, -0.11], [0.13, -0.05], [0.115, 0.06], [0.07, 0.13], [0.001, 0.15]], a), yatir(tor(0.185, 0.018, a, 0, -0.127, 0)), top(0.045, a, 0, -0.14, 0), tor(0.04, 0.014, a, 0, 0.18, 0), kabart(yildizS(0.05, 0.022), 0.01, mat('#fff6bf', { e: '#970' }), 0, 0, 0.13));
      var f = G(kabart(kalpS(0.05), 0.02, mat('#ff5d7a'), 0, 0.15, 0.06)); g.add(f);
      return anim(g, function (t) { g.rotation.z = sin(t * 5) * 0.14 * Math.max(0, sin(t * 1.1)); });
    },
    ses_duduk: function () {
      var g = G(), m = mat('#7a5cff'), k = kon(0.075, 0.24, m, -0.1, -0.06, 0); k.rotation.z = -PI / 2 - 0.3; g.add(k, top(0.04, mat('#ffd23f'), -0.23, -0.1, 0));
      var p = []; for (var i = 0; i <= 50; i++) { var u = i / 50, a = PI * 1.5 + u * PI * 3.2, r = 0.11 * (1 - u * 0.7); p.push([0.11 + cos(a) * r, 0.11 + sin(a) * r, 0]); }
      g.add(boru([[0.0, -0.03, 0]].concat(p), 0.035, mat('#ff5fa2'), false, 110), boru([[0.0, -0.03, 0.005]].concat(p), 0.02, mat('#ffd23f'), false, 110));
      g.children[g.children.length - 1].position.z = 0.02; return g;
    },
    ses_fanfar: function () {
      var a = altin(), g = G(boru([[-0.27, 0.02, 0], [0.12, 0.02, 0]], 0.022, a), boru([[-0.16, 0.02, 0], [-0.19, -0.07, 0], [-0.1, -0.11, 0], [0.04, -0.09, 0], [0.07, 0.02, 0]], 0.02, a));
      var c = lathe([[0.022, 0], [0.035, 0.08], [0.07, 0.13], [0.13, 0.16]], altin()); c.rotation.z = -PI / 2; c.position.set(0.11, 0.02, 0); g.add(c, top(0.04, a, -0.28, 0.02, 0, [0.6, 1, 1]));
      [-0.08, -0.04, 0].forEach(function (x) { g.add(sil(0.016, 0.016, 0.1, a, x, 0.06, 0), top(0.018, mat('#fff'), x, 0.115, 0)); });
      g.add(yuzey(6, 6, function (u, v) { return [-0.1 + u * 0.18, -0.11 - v * 0.14 + (v === 1 ? -Math.abs(u - 0.5) * 0.08 : 0), sin(u * 6) * 0.012]; }, mat('#e0393f')), kabart(yildizS(0.04, 0.018), 0.008, a, -0.01, -0.18, 0.02));
      g.rotation.z = 0.22; g.scale.setScalar(1.1); return G(g);
    }
  };

  function sesKutusu(h) {
    var g = G(top(0.13, mat(h, { p: 0.35 }), 0, 0, 0, [1, 1, 0.8]), kabart(yildizS(0.075, 0.033), 0.02, mat('#fff', { e: '#666' }), 0, 0, 0.12));
    [-1, 1].forEach(function (s) { for (var i = 0; i < 2; i++) { var a = tor(0.19 + i * 0.07, 0.016, mat('#ffd23f'), 0, 0, 0, 1.1); a.rotation.z = (s > 0 ? 0 : PI) - 0.55; g.add(a); } });
    return anim(g, function (t) { g.scale.setScalar(1 + Math.max(0, sin(t * 4)) * 0.05); });
  }
  function goz(g, ax, y, z, r) { [-1, 1].forEach(function (s) { g.add(top(r, mat('#241a1a', { p: 0.15 }), s * ax, y, z), top(r * 0.32, mat('#fff', { e: '#fff' }), s * ax + r * 0.3, y + r * 0.35, z + r * 0.85)); }); }
  function yoldas(ic, ek) {
    ic.scale.setScalar(1.25); var g = G(ic);
    return anim(g, function (t) { ic.position.set(sin(t * 1.1) * 0.035, sin(t * 2.2) * 0.04, 0); ic.rotation.y = -0.25 + sin(t * 0.7) * 0.3; ek(t); });
  }
  function gozCerceve(k) { // sapları kulaklara doğru
    var g = G(); [-1, 1].forEach(function (s) { g.add(boru([[s * 0.175, 0.02, 0.008], [s * 0.25, 0.03, -0.04], [s * 0.3, 0.03, -0.18], [s * 0.305, 0.015, -0.32], [s * 0.29, -0.04, -0.37]], 0.01, k)); }); return g;
  }
  function boyunYolu(rx, rz, onY, arkaY) { var p = []; for (var i = 0; i < 16; i++) { var a = i / 16 * PI * 2, c = cos(a); p.push([sin(a) * rx, onY + (arkaY - onY) * (1 - c) / 2, c * rz]); } return p; }
  function zincirYolu(sark) { // omuzlardan göğse sarkan halka
    return [[0, -0.14 - sark, 0.35], [0.12, -0.1 - sark * 0.55, 0.34], [0.21, -0.07, 0.25], [0.255, 0.01, 0.06], [0.19, 0.06, -0.17], [0, 0.07, -0.235], [-0.19, 0.06, -0.17], [-0.255, 0.01, 0.06], [-0.21, -0.07, 0.25], [-0.12, -0.1 - sark * 0.55, 0.34]];
  }
  function atki(renkler, puskul) {
    var g = G(), R = renkler.map(renk);
    function serit(p, r, kapali, seg) {
      var u = egri(p, kapali), geo = new T.TubeGeometry(u, seg, r, 12, kapali).toNonIndexed(), n = geo.attributes.position.count, c = new Float32Array(n * 3), dilim = 12 * 6;
      for (var i = 0; i < n; i++) { var k = R[Math.floor(Math.floor(i / dilim) / 3) % R.length]; c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b; }
      geo.setAttribute('color', new T.BufferAttribute(c, 3));
      var m = mat('#ffffff', { p: 0.95 }); m.vertexColors = true; return ag(geo, m);
    }
    g.add(serit(boyunYolu(0.245, 0.24, -0.01, 0.045), 0.066, true, 72), serit(boyunYolu(0.225, 0.22, 0.045, 0.085), 0.045, true, 72));
    var uc = serit([[0.08, -0.03, 0.27], [0.12, -0.11, 0.33], [0.14, -0.22, 0.355], [0.15, -0.33, 0.35]], 0.052, false, 30);
    g.add(uc, top(0.07, mat(renkler[0], { p: 0.95 }), 0.09, -0.015, 0.27, [1.1, 0.9, 0.85]), top(0.052, mat(renkler[0], { p: 0.95 }), 0.15, -0.335, 0.35, [1, 0.5, 0.9]));
    for (var i = 0; i < 6; i++) { var a = i * PI / 3; g.add(cubuk([0.15 + cos(a) * 0.028, -0.34, 0.35 + sin(a) * 0.028], [0.15 + cos(a) * 0.042, -0.42, 0.35 + sin(a) * 0.035], 0.008, mat(puskul))); }
    return g;
  }
  function pelerin(dis, ic, toka, tex, genis) {
    var g = G();
    function f(kay) {
      return function (u, v) {
        var x = u - 0.5, w = 0.42 + v * (genis ? 0.62 : 0.46), dalga = sin(u * PI * 7) * 0.035 * v;
        return [x * w, 0.12 - v * (genis ? 0.8 : 0.72) - (v === 1 ? Math.abs(sin(u * PI * 6)) * 0.035 : 0), 0.015 + kay - sin(Math.min(1, v * 2.6) * PI / 2) * 0.115 - v * 0.14 + dalga + x * x * 0.2 * (1 - v)];
      };
    }
    var m1 = mat(dis, { p: 0.75 }), m2 = mat(ic, { p: 0.75 }); if (tex) m1.map = tex;
    var a = yuzey(32, 18, f(0), m1), b = yuzey(32, 18, f(0.008), m2); g.add(a, b);
    var yol = [[-0.21, 0.12, 0.05], [-0.24, 0.17, 0.2], [-0.14, 0.13, 0.5], [0, 0.11, 0.54], [0.14, 0.13, 0.5], [0.24, 0.17, 0.2], [0.21, 0.12, 0.05]];
    g.add(boru(yol, 0.022, mat(ic)));
    [-1, 1].forEach(function (s) { g.add(top(0.038, toka, s * 0.14, 0.13, 0.5, [1, 1, 0.6])); });
    var p0 = a.geometry.attributes.position, taban = p0.array.slice(), p1 = b.geometry.attributes.position, t1 = p1.array.slice();
    return anim(g, function (t) {
      [[p0, taban], [p1, t1]].forEach(function (q) {
        for (var i = 0; i < q[0].count; i++) { var v = Math.floor(i / 33) / 18; q[0].array[i * 3 + 2] = q[1][i * 3 + 2] + sin(t * 2.6 + q[1][i * 3] * 7 - v * 4) * 0.032 * v * v - (1 + sin(t * 1.3)) * 0.022 * v * v; }
        q[0].needsUpdate = true;
      });
    });
  }

  /* ---------- hayvana takma ---------- */
  // Ağır Abi için dinlenme duruşunda nokta konumları (kok uzayı) ve kemik yoksa bağlanılacak ana kemik
  var NOKTA = {
    kafa: { bag: 'bag_kafa', ana: 'head', p: [0, 1.66, 0.01] },
    yuz: { bag: 'bag_yuz', ana: 'head', p: [0, 1.435, 0.312] },
    boyun: { bag: 'bag_boyun', ana: 'chest', p: [0, 1.135, 0] },
    sirt: { bag: 'bag_sirt', ana: 'chest', p: [0, 0.98, -0.28] },
    yoldas: { bag: null, ana: null, p: [0.62, 1.62, 0.05] }
  };
  var KAT_NOKTA = { sapka: 'kafa', gozluk: 'yuz', boyun: 'boyun', sirt: 'sirt', yoldas: 'yoldas' };

  function bul(kokN, ad) { var s = null; kokN.traverse(function (o) { if (!s && o.name === ad) s = o; }); return s; }
  // dinlenme duruşunda düğümün kok'a göre matrisi (animasyon karesinden bağımsız)
  function dinlenme(dugum, kokN) {
    var iskelet = null, mesh = null;
    kokN.traverse(function (o) { if (!iskelet && o.isSkinnedMesh) { iskelet = o.skeleton; mesh = o; } });
    kokN.updateMatrixWorld(true);
    var tersKok = new T.Matrix4().copy(kokN.matrixWorld).invert();
    function hesapla(n) {
      if (iskelet) {
        var i = iskelet.bones.indexOf(n);
        if (i >= 0) return new T.Matrix4().copy(tersKok).multiply(mesh.matrixWorld).multiply(new T.Matrix4().copy(mesh.bindMatrix).invert()).multiply(new T.Matrix4().copy(iskelet.boneInverses[i]).invert()); // bindMatrixInverse kullanılmaz: kok dönünce değişir
      }
      if (!n.parent || n === kokN) return new T.Matrix4();
      return hesapla(n.parent).multiply(n.matrix);
    }
    return hesapla(dugum);
  }

  /* Modelden ölçü: dinlenme duruşundaki ağ noktalarından kafa, boyun ve gövde genişliği.
     Böylece aksesuar her modele (ve yenilenen ayıya) kendiliğinden oranlanır. */
  function olc(hayvanKok, yuzY, boyunY, sirtY) {
    T = kok.THREE;
    var o = { kafa: 0, boyunX: 0, boyunOn: 0, govdeX: 0, govdeOn: 0, govdeArka: 0 }, v = new T.Vector3();
    hayvanKok.updateMatrixWorld(true);
    var tersKok = new T.Matrix4().copy(hayvanKok.matrixWorld).invert();
    hayvanKok.traverse(function (m) {
      if (!m.isSkinnedMesh) return;
      var g = m.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, B = m.skeleton.bones;
      var M = new T.Matrix4().copy(tersKok).multiply(m.matrixWorld);
      for (var i = 0; i < P.count; i++) {
        v.set(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(M);
        var en = 0, w = SW.getX(i), bi = SI.getX(i);
        if (SW.getY(i) > w) { w = SW.getY(i); bi = SI.getY(i); }
        if (SW.getZ(i) > w) { w = SW.getZ(i); bi = SI.getZ(i); }
        if (SW.getW(i) > w) { bi = SI.getW(i); }
        var ad = B[bi] ? B[bi].name : ''; en = Math.abs(v.x);
        if (/arm|hand|wing|kanat|tesbih|elR|ear|kulak/i.test(ad)) continue;
        if (Math.abs(v.y - yuzY) < 0.03 && en > o.kafa) o.kafa = en;
        if (Math.abs(v.y - boyunY) < 0.025 && en > o.boyunX) o.boyunX = en;
        if (en < 0.12) {
          if (v.y > boyunY - 0.22 && v.y < boyunY - 0.1 && v.z > o.boyunOn) o.boyunOn = v.z;
          if (Math.abs(v.y - (sirtY - 0.2)) < 0.04) { o.govdeOn = Math.max(o.govdeOn, v.z); o.govdeArka = Math.min(o.govdeArka, v.z); }
        }
        if (Math.abs(v.y - (sirtY - 0.2)) < 0.04 && en > o.govdeX) o.govdeX = en;
      }
    });
    return o;
  }
  // Ağır Abi ilk modelinde olc() sonucu: aksesuarlar bu ölçüye göre modellendi
  var REF = { kafa: 0.291, boyunX: 0.255, boyunOn: 0.265, govdeX: 0.411, govdeOn: 0.294, sirtZ: -0.28 };
  function sinir(x) { return Math.max(0.75, Math.min(1.6, x)); }

  function tak(hayvanKok, giyili, sec) {
    T = kok.THREE;
    sec = sec || {};
    var olcu = (sec.olcu && sec.ad && sec.olcu[sec.ad]) || sec.olcu || {};
    var takili = [], zaman0 = 0, olcum = null;
    function cikar() { takili.forEach(function (h) { if (h.parent) h.parent.remove(h); bosalt(h); }); takili = []; }
    function guncelle(g) {
      cikar(); g = g || {};
      function dugum(ad) { return bul(hayvanKok, ad) || bul(hayvanKok, ad.replace('_', '')); }
      function yeri(ad) { // nokta: kemik varsa oradan, yoksa Ağır Abi varsayılanı
        var n = NOKTA[ad], b = n.bag && dugum(n.bag), ana = b || (n.ana && dugum(n.ana)) || hayvanKok, M = dinlenme(ana, hayvanKok);
        var p = V(n.p[0], n.p[1], n.p[2]); if (b) p.setFromMatrixPosition(M);
        return { p: p, ana: ana, M: M };
      }
      var yuz = yeri('yuz'), boyun = yeri('boyun'), sirt = yeri('sirt');
      var o = olcum || (olcum = olc(hayvanKok, yuz.p.y, boyun.p.y, sirt.p.y));
      var k = sinir((o.kafa || olcu.kafaR || REF.kafa) / REF.kafa);
      var bx = o.boyunX ? sinir(o.boyunX / REF.boyunX) : k, bz = o.boyunOn ? sinir((o.boyunOn + 0.23) / (REF.boyunOn + 0.23)) : k;
      var gx = o.govdeX ? sinir(o.govdeX / REF.govdeX) : 1, gz = o.govdeOn ? sinir((o.govdeOn - sirt.p.z) / (REF.govdeOn - REF.sirtZ)) : 1;
      Object.keys(KAT_NOKTA).forEach(function (kat) {
        var id = g[kat]; if (!id || !YAP[id]) return;
        var ad = KAT_NOKTA[kat], n = NOKTA[ad], parca = yap(id), y = yeri(ad), konum = y.p.clone(), olc3 = V(k, k, k);
        if (ad === 'boyun') { olc3.set(bx, (bx + k) / 2, bz); if (o.boyunOn) konum.z += o.boyunOn - bz * REF.boyunOn; }
        if (ad === 'sirt') olc3.set(gx, (gx + 1) / 2, gz);
        if (ad === 'yoldas') { konum.set(0.33 + 0.29 * k, n.p[1] + (yuz.p.y - NOKTA.yuz.p[1]), n.p[2]); olc3.set(1, 1, 1); }
        var bo = olcu.bag && olcu.bag[n.bag];
        if (bo && bo.olcek) { var c = Array.isArray(bo.olcek) ? bo.olcek : [bo.olcek, bo.olcek, bo.olcek]; olc3.multiply(V(c[0], c[1], c[2])); }
        var istenen = new T.Matrix4().compose(konum, new T.Quaternion(), olc3), M = y.M, ana = y.ana;
        var yerel = new T.Matrix4().copy(M).invert().multiply(istenen);
        var tutucu = new T.Group(); tutucu.name = 'aks_' + kat;
        yerel.decompose(tutucu.position, tutucu.quaternion, tutucu.scale);
        tutucu.add(parca); ana.add(tutucu); takili.push(tutucu);
      });
    }
    guncelle(giyili);
    return {
      guncelle: guncelle, cikar: cikar,
      kare: function (dt, t) {
        if (t === undefined) t = (zaman0 += dt || 0.016);
        takili.forEach(function (h) { var f = h.children[0] && h.children[0].userData.kare; if (f) f(t); });
      }
    };
  }
  function yap(id) {
    T = kok.THREE;
    if (!T || !YAP[id]) return null;
    var g = YAP[id](); g.userData.id = id;
    if (g.userData.kare) g.userData.kare(0.4);
    return g;
  }
  function bosalt(o) {
    o.traverse(function (m) {
      if (m.geometry) m.geometry.dispose();
      if (m.material) [].concat(m.material).forEach(function (x) { if (x.map) x.map.dispose(); x.dispose(); });
    });
  }

  var BVAks = kok.BVAks = {
    srgb: true,
    var: function (id) { return !!YAP[id]; },
    liste: function () { return Object.keys(YAP); },
    yap: yap, tak: tak, olc: olc, bosalt: bosalt, NOKTA: NOKTA, KAT_NOKTA: KAT_NOKTA
  };
})(window);
