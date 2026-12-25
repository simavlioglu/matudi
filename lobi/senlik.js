/* FENER BAHÇESİ: kış bahçesinin doğusunda (x 46..72, z -15..15) gece şenliği.
   Ateşböceği Avı, Ay Halkası, Melodi Ağacı (birlikte), dilek feneri.
   Lobi eklentisi. Puanı ve turu oda kurucusu tutar. Durağan her şey iki ağa birleştirilir (boyalı + ışıklı). */
(function () {
'use strict';
var B = window.BVLobi; if (!B || !window.THREE) return;
var T = THREE, PI = Math.PI, sin = Math.sin, cos = Math.cos, hypot = Math.hypot, TAU = PI * 2;
var X0 = 46, X1 = 72, ZS = 15;
var AGAC = [66.5, 0], HALKA = [55, -8], HR = 4.6, AVX = [48.5, 65], AVZ = [4, 13], GOL = [67.5, -10], KAVANOZ = [52, 3.4], DILEK = [63.6, -10];
var L, grup, don, gol, taslar, tasM, bocek, pirilti, fenerler, fener_ = [], halkaG, cin, tabelaT, hud, tur = null, mel = null;
var sik = function (v, a, b) { return v < a ? a : v > b ? b : v; };
function C(c, k) { var r = new T.Color(c).convertSRGBToLinear(); return k ? r.multiplyScalar(k) : r; }
function rng(s) { return function () { s = s * 16807 % 2147483647; return s / 2147483647; }; }
var zar = rng(20261225);

/* ---------- birleştirme ---------- */
function Yigin() { this.p = []; this.n = []; this.c = []; }
var _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _s = new T.Vector3();
Yigin.prototype.ek = function (g, renk, x, y, z, rx, ry, rz, sx, sy, sz, k) {
  var h = g.index ? g.toNonIndexed() : g.clone(); _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e);
  h.applyMatrix4(_m.compose(_v.set(x, y, z), _q, _s.set(sx || 1, sy || 1, sz || 1)));
  var p = h.attributes.position.array, n = h.attributes.normal.array, c = C(renk, k), i;
  for (i = 0; i < p.length; i += 3) { this.p.push(p[i], p[i + 1], p[i + 2]); this.n.push(n[i], n[i + 1], n[i + 2]); this.c.push(c.r, c.g, c.b); }
  h.dispose(); g.dispose();
};
Yigin.prototype.ag = function (mat, ust) {
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere();
  var m = new T.Mesh(g, mat); (ust || grup).add(m); return m;
};
var boya = new Yigin(), isikli = new Yigin();
var sil = function (a, b, h, n) { return new T.CylinderGeometry(a, b, h, n || 10); }, kur_ = function (r, d) { return new T.IcosahedronGeometry(r, d == null ? 1 : d); }, kt = function (w, h, d) { return new T.BoxGeometry(w, h, d); };
function engel(x, z, r, ust) { B.engel.DAI.push([x, z, r, ust]); }
/* iki nokta arasına dal/ip */
function cubuk(Y, renk, a, b, r0, r1) {
  var d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), u = d.length(), g = sil(r1, r0, u, 7);
  g.applyMatrix4(_m.makeRotationFromQuaternion(_q.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())));
  Y.ek(g, renk, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
}
function fenerAs(x, y, z, renk) {   // kâğıt fener: ışıklı gövde, koyu kapak
  isikli.ek(kur_(.19, 2), renk, x, y, z, 0, 0, 0, 1, 1.15, 1, 1.15);
  [[-.11, .165], [0, .192], [.11, .165]].forEach(function (q) { isikli.ek(new T.TorusGeometry(q[1], .007, 4, 20), '#b85f45', x, y + q[0], z, PI / 2); });   // kâğıt boğumları
  boya.ek(sil(.08, .08, .06, 8), '#4a2b2a', x, y + .25, z); boya.ek(sil(.08, .08, .06, 8), '#4a2b2a', x, y - .25, z);
  isikli.ek(sil(.008, .008, .18, 4), '#c9873a', x, y - .37, z);
}
var FR = ['#ffb26b', '#ff8f7a', '#ffd98a', '#f7a8c9'];
function fenerIpi(x0, z0, x1, z1, y) {
  var n = Math.max(3, Math.round(hypot(x1 - x0, z1 - z0) / 1.7)), once = null;
  for (var i = 0; i <= n; i++) { var u = i / n, p = [x0 + (x1 - x0) * u, y - sin(u * PI) * .45, z0 + (z1 - z0) * u]; if (once) cubuk(boya, '#3a2a35', once, p, .012, .012); once = p; if (i && i < n) fenerAs(p[0], p[1] - .28, p[2], FR[i % 4]); }
  [[x0, z0], [x1, z1]].forEach(function (q) { boya.ek(sil(.07, .1, y, 8), '#5b3b33', q[0], y / 2, q[1]); isikli.ek(kur_(.09), '#ffe2a0', q[0], y + .08, q[1], 0, 0, 0, 1, 1, 1, 2); engel(q[0], q[1], .14, 4); });
}

/* ---------- zemin: boyalı çimen, taş yol, ışık havuzları ---------- */
var HAVUZ = [];
function zemin() {
  var S = 40, W = (X1 - X0) * S, H = ZS * 2 * S, c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d');
  var P = function (x, z) { return [(x - X0) * S, (z + ZS) * S]; };
  g.fillStyle = '#3f6a63'; g.fillRect(0, 0, W, H);
  var i, p, r = rng(7);
  for (i = 0; i < 5200; i++) { g.fillStyle = ['rgba(120,170,140,.20)', 'rgba(30,66,66,.22)', 'rgba(160,190,150,.13)'][i % 3]; g.beginPath(); g.ellipse(r() * W, r() * H, 3 + r() * 9, 2 + r() * 5, r() * 6.3, 0, 7); g.fill(); }
  /* kar kenarı: kış bahçesinden yumuşak geçiş */
  var k = g.createLinearGradient(0, 0, 3 * S, 0); k.addColorStop(0, 'rgba(223,233,248,1)'); k.addColorStop(1, 'rgba(223,233,248,0)'); g.fillStyle = k; g.fillRect(0, 0, 3 * S, H);
  var yol = function (a) { a.forEach(function (q, j) { if (!j) return; var o = a[j - 1], u = hypot(q[0] - o[0], q[1] - o[1]), n = Math.ceil(u / .55); for (var m = 0; m < n; m++) { var t = m / n; for (var s = -1; s <= 1; s++) { var w = P(o[0] + (q[0] - o[0]) * t + (r() - .5) * .25, o[1] + (q[1] - o[1]) * t + s * .52 + (r() - .5) * .2); g.fillStyle = ['#a99a92', '#b8a99c', '#988b8c'][(m + s + 3) % 3]; g.beginPath(); g.ellipse(w[0], w[1], .24 * S + r() * 3, .2 * S + r() * 3, r() * 6.3, 0, 7); g.fill(); } } }); };
  yol([[46, 0], [53, 0], [58, 0], [61.5, 0]]); yol([[53, -.5], [54.5, -4]]); yol([[53, .5], [56, 4]]); yol([[59, -.5], [63, -9]]);
  /* ay halkası alanı */
  p = P(HALKA[0], HALKA[1]); g.fillStyle = '#2d3f66'; g.beginPath(); g.arc(p[0], p[1], HR * S, 0, 7); g.fill(); [[1, '#d9c9f2', 9], [.82, 'rgba(217,201,242,.35)', 3], [.4, 'rgba(217,201,242,.3)', 3]].forEach(function (q) { g.strokeStyle = q[1]; g.lineWidth = q[2]; g.beginPath(); g.arc(p[0], p[1], HR * S * q[0] - 5, 0, 7); g.stroke(); });
  for (i = 0; i < 46; i++) { var a = r() * 6.3, d = Math.sqrt(r()) * HR * .9 * S; g.fillStyle = 'rgba(255,246,214,' + (.25 + r() * .4) + ')'; g.beginPath(); g.arc(p[0] + cos(a) * d, p[1] + sin(a) * d, 1 + r() * 2.5, 0, 7); g.fill(); }
  /* melodi avlusu */
  p = P(AGAC[0] - 1.5, AGAC[1]); g.fillStyle = '#5a4f66'; g.beginPath(); g.arc(p[0], p[1], 4.4 * S, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,205,225,.45)'; g.lineWidth = 6; g.beginPath(); g.arc(p[0], p[1], 4.2 * S, 0, 7); g.stroke();
  for (i = 0; i < 900; i++) { var b = r() * 6.3, e = 1 + r() * 4.6, w = P(AGAC[0] + cos(b) * e, AGAC[1] + sin(b) * e); g.fillStyle = ['rgba(255,182,206,.75)', 'rgba(255,214,228,.6)'][i % 2]; g.beginPath(); g.ellipse(w[0], w[1], 3.4, 2, r() * 6.3, 0, 7); g.fill(); }
  /* çiçek öbekleri */
  for (i = 0; i < 150; i++) { var x = X0 + 2 + r() * 23, z = -14 + r() * 28; if (hypot(x - HALKA[0], z - HALKA[1]) < HR + .5 || hypot(x - AGAC[0] + 1.5, z) < 4.6 || Math.abs(z) < 1.2) continue; for (var j = 0; j < 6; j++) { var q = P(x + r() * .8 - .4, z + r() * .8 - .4); g.fillStyle = ['#ffd2de', '#fff0c4', '#cfd8ff'][i % 3]; g.beginPath(); g.arc(q[0], q[1], 2.6, 0, 7); g.fill(); } }
  g.globalCompositeOperation = 'lighter';
  HAVUZ.forEach(function (h) { var q = P(h[0], h[1]), R = h[2] * S, s = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], R); s.addColorStop(0, h[3]); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(q[0] - R, q[1] - R, R * 2, R * 2); });
  var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
  var m = new T.Mesh(new T.PlaneGeometry(X1 - X0, ZS * 2), new T.MeshLambertMaterial({ map: t })); m.rotation.x = -PI / 2; m.position.set((X0 + X1) / 2, -.006, 0); m.receiveShadow = true; grup.add(m);
  boya.ek(kt(X1 - X0, .48, ZS * 2), '#2b4a48', (X0 + X1) / 2, -.26, 0);
}

/* ---------- süsler ---------- */
function havuzEk(x, z, r, c) { HAVUZ.push([x, z, r, c]); }
function cam_(x, z, s) {   // yuvarlak, yumuşak ağaç
  boya.ek(sil(.14 * s, .24 * s, 1.5 * s, 8), '#5b3b33', x, .75 * s, z);
  var R = ['#2f6a63', '#3b7d6b', '#28575e'];
  [[0, 2.1, 0, 1.05], [.6, 1.7, .25, .7], [-.55, 1.75, -.2, .75], [.1, 2.85, -.1, .68]].forEach(function (q, i) { boya.ek(kur_(q[3] * s, 1), R[i % 3], x + q[0] * s, q[1] * s, z + q[2] * s, zar(), zar() * 3, 0, 1, .9, 1); });
  engel(x, z, .3 * s, 4);
}
function cicekAgaci() {
  var x = AGAC[0], z = AGAC[1], i;
  cubuk(boya, '#5a3a3c', [x, 0, z], [x + .1, 2, z], .62, .4);
  var uc = [[-1.7, 3.6, -1.3], [-1.9, 3.3, 1.5], [1.4, 3.8, -1.2], [1.3, 3.5, 1.4], [0, 4.6, .1]];
  uc.forEach(function (u) { cubuk(boya, '#5a3a3c', [x + .1, 1.9, z], [x + u[0], u[1], z + u[2]], .26, .09); });
  for (i = 0; i < 6; i++) cubuk(boya, '#5a3a3c', [x, .5, z], [x + cos(i * 1.05) * 1.1, 0, z + sin(i * 1.05) * 1.1], .2, .06);
  var R = ['#f6a9c4', '#ffc4d6', '#e98fb4', '#ffdbe6', '#d98ac0'];
  for (i = 0; i < 90; i++) { var u = uc[i % 5], a = zar() * TAU, d = zar() * 1.25; boya.ek(kur_(.32 + zar() * .36, 1), R[i % 5], x + u[0] + cos(a) * d, u[1] + .25 + zar() * .8 - d * .2, z + u[2] + sin(a) * d, zar() * 3, zar() * 3, 0, 1, .78, 1); }
  for (i = 0; i < 130; i++) { var q = uc[i % 5], b = zar() * TAU, e = .2 + zar() * 1.6; isikli.ek(kur_(.035, 0), '#ffd3e2', x + q[0] + cos(b) * e, q[1] - .1 + zar() * 1.3, z + q[2] + sin(b) * e, 0, 0, 0, 1, 1, 1, 1.7); }
  [[-2.2, 2.5, -1.5], [-2.3, 2.3, 1.6], [-1, 2.8, -.3], [-1.6, 2.1, .5], [1.6, 2.7, -1.6], [1.5, 2.4, 1.7]].forEach(function (p, i) { cubuk(boya, '#3a2a35', [x + p[0], p[1] + .2, z + p[2]], [x + p[0], 3.5, z + p[2]], .008, .008); fenerAs(x + p[0], p[1], z + p[2], FR[i % 4]); });
  engel(x, z, .75, 4); havuzEk(x, z, 6, 'rgba(255,150,190,.30)');
}
function golYap() {
  var x = GOL[0], z = GOL[1], i;
  gol = new T.Mesh(new T.CircleGeometry(3.3, 48), new T.ShaderMaterial({ uniforms: { uT: { value: 0 } }, vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 q;uniform float uT;void main(){float d=length(q)/3.3;vec3 c=mix(vec3(.012,.05,.11),vec3(.035,.14,.2),d*d);float w=sin(length(q-vec2(.9,.6))*9.-uT*1.6)*sin(q.x*3.+uT*.7)*sin(q.y*4.-uT*.5);c+=vec3(.10,.22,.30)*smoothstep(.35,.95,w);vec2 a=q-vec2(.9,.6);a.x+=sin(q.y*14.+uT*2.)*.05;c+=vec3(1.6,1.45,1.05)*smoothstep(.55,.42,length(a));c+=vec3(.25,.24,.2)*smoothstep(1.3,.4,length(a));gl_FragColor=vec4(c,1.);}' }));
  gol.rotation.x = -PI / 2; gol.position.set(x, .03, z); grup.add(gol);
  for (i = 0; i < 40; i++) { var a = i / 40 * TAU; boya.ek(kur_(.26 + zar() * .14, 0), ['#8b86a0', '#77728f', '#9a93a6'][i % 3], x + cos(a) * 3.42, .08, z + sin(a) * 3.42, zar(), zar() * 3, 0, 1, .65, 1); }
  for (i = 0; i < 7; i++) { var b = zar() * TAU, d = 1 + zar() * 1.8, px = x + cos(b) * d, pz = z + sin(b) * d; boya.ek(new T.CylinderGeometry(.3, .3, .02, 14, 1, false, 0, 5.6), '#4f8f6a', px, .05, pz, 0, zar() * 6, 0); if (i % 2) { boya.ek(kur_(.11, 0), '#ffc4d6', px, .12, pz, 0, 0, 0, 1, .7, 1); isikli.ek(kur_(.045, 0), '#fff0b0', px, .2, pz, 0, 0, 0, 1, 1, 1, 2); } }
  engel(x, z, 3.45, .4); havuzEk(x, z, 5, 'rgba(90,150,210,.22)');
  /* dilek iskelesi */
  var dx = DILEK[0], dz = DILEK[1];
  for (i = 0; i < 6; i++) boya.ek(kt(.3, .07, 1.7), i % 2 ? '#8a5f46' : '#9a6c4e', dx - .9 + i * .34, .04, dz);
  boya.ek(kt(.7, .7, .7), '#7a4a3c', dx, .42, dz + 1.25); [0, 1, 2].forEach(function (k) { fenerAs(dx - .25 + k * .25, 1.05 + (k === 1 ? .16 : 0), dz + 1.25, FR[k]); });
  engel(dx, dz + 1.25, .45, 1.2); havuzEk(dx, dz, 2.6, 'rgba(255,170,90,.32)');
}
function takYap() {   // giriş takı ve ay
  [-2.5, 2.5].forEach(function (z) { boya.ek(sil(.17, .24, 3.4, 10), '#8d4a52', 46.3, 1.7, z); boya.ek(sil(.3, .34, .3, 10), '#5b3b40', 46.3, .15, z); engel(46.3, z, .3, 4); });
  boya.ek(kt(.36, .28, 6.4), '#a5565a', 46.3, 3.45, 0); boya.ek(kt(.5, .16, 7), '#5b3b40', 46.3, 3.78, 0); boya.ek(kt(.24, .16, 5.2), '#8d4a52', 46.3, 2.95, 0);
  [-1.9, 1.9].forEach(function (z, i) { fenerAs(46.3, 2.55, z, FR[i * 2]); }); havuzEk(46.8, 0, 4, 'rgba(255,170,90,.34)');
}
function cevre() {
  var i, z;
  /* çit: doğu, kuzey, güney */
  var cit = function (x0, z0, x1, z1) { var n = Math.round(hypot(x1 - x0, z1 - z0) / 1.4), ry = Math.atan2(-(z1 - z0), x1 - x0); for (var i = 0; i <= n; i++) { var u = i / n, x = x0 + (x1 - x0) * u, zz = z0 + (z1 - z0) * u; boya.ek(sil(.07, .09, .95, 7), '#7a4a3c', x, .47, zz); if (i % 3 === 0) isikli.ek(kur_(.09, 1), '#ffd48a', x, 1.06, zz, 0, 0, 0, 1, 1, 1, 2.1); else boya.ek(kur_(.09, 0), '#c9a27a', x, .98, zz); } [.38, .72].forEach(function (h) { boya.ek(kt(hypot(x1 - x0, z1 - z0), .08, .05), '#96614a', (x0 + x1) / 2, h, (z0 + z1) / 2, 0, ry, 0); }); };
  cit(X1, -ZS, X1, ZS); cit(X0, -ZS, X1, -ZS); cit(X0, ZS, X1, ZS);
  [[48, -13.6, 1.1], [61, -13.8, 1.25], [70.6, -4.8, 1], [70.4, 6, 1.35], [68, 13.4, 1.15], [61, 14.2, .9], [47.6, 14, 1.2], [70.5, 1.5, .8], [70.8, -14, 1.2], [47.6, -3.6, .7]].forEach(function (a) { cam_(a[0], a[1], a[2]); });
  fenerIpi(48.5, -2.3, 55, -2.9, 3.7); fenerIpi(55, -2.9, 61, -3.4, 3.7); fenerIpi(48.5, 2.3, 55.5, 2.9, 3.7); fenerIpi(55.5, 2.9, 62, 3.6, 3.7);
  [[48.5, -2.3], [55, -2.9], [61, -3.4], [48.5, 2.3], [55.5, 2.9], [62, 3.6]].forEach(function (p) { havuzEk(p[0], p[1], 3, 'rgba(255,170,90,.26)'); });
  /* taş fenerler */
  [[50.5, -12.4], [59.8, -12.6], [59.6, -4], [50.4, -3.9], [49, 8], [64.6, 9], [56.5, 13.8], [69.5, -1.8]].forEach(function (p) { boya.ek(sil(.2, .28, .18, 8), '#77728f', p[0], .09, p[1]); boya.ek(sil(.1, .12, .5, 8), '#8b86a0', p[0], .42, p[1]); boya.ek(sil(.27, .2, .12, 8), '#8b86a0', p[0], .72, p[1]); isikli.ek(sil(.15, .15, .22, 6), '#ffce80', p[0], .89, p[1], 0, 0, 0, 1, 1, 1, 2); boya.ek(new T.ConeGeometry(.34, .24, 8), '#5e5a78', p[0], 1.12, p[1]); engel(p[0], p[1], .28, 1.3); havuzEk(p[0], p[1], 2.2, 'rgba(255,180,100,.30)'); });
  /* çalılar */
  for (i = 0; i < 60; i++) { var x = X0 + 1 + zar() * 24.5; z = (i % 2 ? 1 : -1) * (14.1 + zar() * .5); boya.ek(kur_(.28 + zar() * .3, 1), ['#356e62', '#2b5c5a', '#43806a'][i % 3], x, .18, z, zar(), zar() * 3, 0, 1, .75, 1); }
  /* ateşböceği çayırında uzun otlar */
  for (i = 0; i < 260; i++) { var a = AVX[0] - 1 + zar() * (AVX[1] - AVX[0] + 2), b = AVZ[0] + zar() * (AVZ[1] - AVZ[0] + 1); boya.ek(new T.ConeGeometry(.03, .22 + zar() * .2, 4), ['#6fae7c', '#8cc48a', '#4f8f70'][i % 3], a, .13, b, (zar() - .5) * .5, 0, (zar() - .5) * .5); if (i % 11 === 0) isikli.ek(kur_(.04, 0), '#d8ff9a', a + .1, .3, b, 0, 0, 0, 1, 1, 1, 1.6); }
  /* kavanoz tezgâhı */
  var kx = KAVANOZ[0], kz = KAVANOZ[1]; boya.ek(kt(1.3, .75, .6), '#7a4a3c', kx, .38, kz); boya.ek(kt(1.45, .08, .74), '#c9a27a', kx, .8, kz);
  [-.42, 0, .42].forEach(function (k, i) { boya.ek(sil(.13, .13, .04, 10), '#5b3b40', kx + k, 1.13, kz); isikli.ek(sil(.12, .12, .24, 10), ['#d8ff9a', '#ffe08a', '#b8f0ff'][i], kx + k, .98, kz, 0, 0, 0, 1, 1, 1, 1.3); });
  engel(kx, kz, .62, .9); havuzEk(kx, kz, 2.6, 'rgba(190,255,150,.22)');
  boya.ek(kt(34, .4, 90), '#aebede', 77, -.72, 0);   // karlı zemin doğuda da sürsün
  /* uzakta dönme dolap ayakları */
  [-1, 1].forEach(function (s) { cubuk(boya, '#4b4370', [79, -.5, -4 + s * 3.2], [79, 8, -4], .28, .18); });
}
function dolap() {
  var Y = new Yigin(), I = new Yigin(), i, R = 6.6;
  [R, R * .55].forEach(function (r) { Y.ek(new T.TorusGeometry(r, .09, 6, 56), '#6a5f98', 0, 0, 0, 0, PI / 2); });
  for (i = 0; i < 12; i++) { var a = i / 12 * TAU; cubuk(Y, '#6a5f98', [0, 0, 0], [0, sin(a) * R, cos(a) * R], .05, .05); I.ek(kur_(.36, 1), FR[i % 4], -.1, sin(a) * R, cos(a) * R, 0, 0, 0, 1, 1, 1, 1.5); }
  for (i = 0; i < 48; i++) I.ek(kur_(.08, 0), i % 2 ? '#ffe2a0' : '#bfe4ff', -.15, sin(i / 48 * TAU) * R, cos(i / 48 * TAU) * R, 0, 0, 0, 1, 1, 1, 2.2);
  don = new T.Group(); don.position.set(79, 8, -4); Y.ag(BOYA, don); I.ag(ISIK, don); grup.add(don);
}

/* ---------- melodi taşları ---------- */
var NOT_ = [392, 440, 523.3, 587.3, 659.3, 784], TR = ['#ff9f9a', '#ffc98a', '#ffe79a', '#a9e8b4', '#9fd4ff', '#cdb4ff'], TAS = [], yanik = [0, 0, 0, 0, 0, 0], basan = {};
function taslarYap() {
  for (var i = 0; i < 6; i++) { var a = PI + (i - 2.5) * .46; TAS.push([AGAC[0] + cos(a) * 3.5, AGAC[1] - sin(a) * 3.5]); boya.ek(sil(.66, .72, .08, 20), '#4a4262', TAS[i][0], .02, TAS[i][1]); }
  tasM = new T.InstancedMesh(sil(.54, .56, .07, 24), new T.MeshBasicMaterial({ color: 0xffffff }), 6);
  TAS.forEach(function (p, i) { tasM.setMatrixAt(i, _m.makeTranslation(p[0], .075, p[1])); tasM.setColorAt(i, C(TR[i], .34)); }); grup.add(tasM);
}
function cal(i, gec, guc) {
  var S = window.BVSes; if (!S || !S.acik || !S.ac) return; try {
    var c = S.ac(), t = c.currentTime + (gec || 0), e = c.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(guc || .11, t + .02); e.gain.exponentialRampToValueAtTime(.0001, t + 1.1); e.connect(c.destination);
    [1, 2.01].forEach(function (k, j) { var o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = NOT_[i] * k; g.gain.value = j ? .22 : 1; o.connect(g); g.connect(e); o.start(t); o.stop(t + 1.15); });
  } catch (x) { }
}
function diziYap(seed, n) { var r = rng(seed), a = [], i, y; for (i = 0; i < n; i++) { do { y = Math.floor(r() * 6); } while (y === a[i - 1]); a.push(y); } return a; }
function melBas(seed, n, adim) { mel = { seed: seed, n: n, dizi: diziYap(seed, n), adim: adim || 0, goster: adim ? 1e9 : 0, gi: -1, bos: 45 }; }
function melAdim(dt) {
  var i;
  L.oyuncular.forEach(function (p, id) {
    var s = -1; if (p.pos.y < .5 && p.pos.x > 58) for (i = 0; i < 6; i++) if (hypot(p.pos.x - TAS[i][0], p.pos.z - TAS[i][1]) < .58) s = i;
    if (basan[id] !== s) { basan[id] = s; if (s >= 0) { yanik[s] = 1; if (yakin_(56)) cal(s); if (mel && L.host() && mel.goster > mel.n * .7 + .6) melKontrol(s); } }
  });
  if (mel) {
    mel.goster += dt; var k = Math.floor((mel.goster - .6) / .7); if (k !== mel.gi && k >= 0 && k < mel.n) { mel.gi = k; yanik[mel.dizi[k]] = 1.3; if (yakin_(56)) cal(mel.dizi[k], 0, .14); }
    if (L.host() && (mel.bos -= dt) <= 0) { mel = null; L.yolla({ md: 0 }); tabelaYaz(); }
  }
  for (i = 0; i < 6; i++) { yanik[i] = Math.max(0, yanik[i] - dt * 1.4); tasM.setColorAt(i, C(TR[i], .34 + yanik[i] * 1.7)); }
  tasM.instanceColor.needsUpdate = true;
}
function melKontrol(s) {
  mel.bos = 45;
  if (s === mel.dizi[mel.adim]) mel.adim++; else if (mel.adim) { mel.adim = s === mel.dizi[0] ? 1 : 0; L.yolla({ mh: 1 }); if (yakin_(56)) L.ses('hayir'); }
  if (mel.adim >= mel.n) { var n = mel.n; L.yolla({ mt: n }); melTamam(n); if (n < 8) melBas(1 + Math.floor(Math.random() * 99999), n + 1); else mel = null; if (mel) { mel.goster = -2.5; L.yolla({ md: [mel.seed, mel.n] }); } else L.yolla({ md: 0 }); }
  else L.yolla({ ma: mel.adim });
  tabelaYaz();
}
function melTamam(n) {
  for (var i = 0; i < 12; i++) dilek(AGAC[0] - 1 + (Math.random() - .5) * 5, AGAC[1] + (Math.random() - .5) * 5, i * .12);
  var b = ben(); if (!b || !yakin_(56)) return; NOT_.forEach(function (f, i) { cal(i, i * .09, .08); });
  L.bildir(n >= 8 ? 'Muhteşem! Ağaç tamamen uyandı' : 'Harika! ' + n + ' nota birlikte çalındı', 'altin'); L.odul(n >= 8 ? 6 : 2, 'Melodi Ağacı');
}

/* ---------- dilek fenerleri ---------- */
var FN = 48, fsira = 0, _o = new T.Object3D();
function fenerHavuz() {
  fenerler = new T.InstancedMesh(new T.CylinderGeometry(.2, .15, .42, 10, 1), new T.MeshBasicMaterial({ color: C('#ffb060', 2.1), fog: false }), FN); fenerler.frustumCulled = false; grup.add(fenerler);
  for (var i = 0; i < FN; i++) { fener_.push({ t: 99 }); fenerler.setMatrixAt(i, _m.makeScale(0, 0, 0)); }
}
function dilek(x, z, gec) { var f = fener_[fsira++ % FN]; f.x = x; f.z = z; f.t = -(gec || 0); f.f = Math.random() * TAU; }
function fenerAdim(dt) {
  var degisti = false;
  fener_.forEach(function (f, i) {
    if (f.t > 22) return; f.t += dt; degisti = true; var t = Math.max(0, f.t), s = f.t < 0 || f.t > 22 ? 0 : Math.min(1, t * 3) * (1 - sik((t - 16) / 6, 0, 1));
    _o.position.set(f.x + sin(t * .5 + f.f) * .5 + t * .12, 1.2 + t * .75, f.z + cos(t * .4 + f.f) * .4); _o.scale.setScalar(s); _o.rotation.set(sin(t + f.f) * .08, 0, cos(t * .8 + f.f) * .08); _o.updateMatrix(); fenerler.setMatrixAt(i, _o.matrix);
  });
  if (degisti) fenerler.instanceMatrix.needsUpdate = true;
}

/* ---------- süzülen ışık ve yapraklar (tek çizim, gölgelendiricide hareket) ---------- */
function toz(n, renk, boy, hiz, kutu_) {
  var p = new Float32Array(n * 3), i; for (i = 0; i < n; i++) { p[i * 3] = kutu_[0] + zar() * (kutu_[1] - kutu_[0]); p[i * 3 + 1] = zar() * kutu_[4]; p[i * 3 + 2] = kutu_[2] + zar() * (kutu_[3] - kutu_[2]); }
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.boundingSphere = new T.Sphere(new T.Vector3((kutu_[0] + kutu_[1]) / 2, 2, (kutu_[2] + kutu_[3]) / 2), 24);
  var m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: { value: 0 }, c: { value: C(renk, 2) }, b: { value: boy }, h: { value: hiz }, Y: { value: kutu_[4] }, E: { value: 700 } },
    vertexShader: 'uniform float uT,b,h,Y,E;varying float a;void main(){vec3 p=position;float s=fract(p.x*3.7+p.z*5.3);p.y=mod(p.y+uT*h*(.6+s),Y)+.1;p.x+=sin(uT*(.3+s*.4)+s*30.)*.7;p.z+=cos(uT*(.25+s*.3)+s*17.)*.7;vec4 m=modelViewMatrix*vec4(p,1.);a=(.35+.65*abs(sin(uT*(.7+s)+s*40.)))*smoothstep(.1,.5,p.y)*smoothstep(Y,Y-1.,p.y);gl_Position=projectionMatrix*m;gl_PointSize=min(b*E/-m.z,24.);}',
    fragmentShader: 'uniform vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);float k=smoothstep(.5,.05,d);gl_FragColor=vec4(c*k*a,k*a);}' });
  var q = new T.Points(g, m); grup.add(q); return q;
}

/* ---------- oyunlar: ateşböceği avı ve ay halkası ---------- */
var BN = 24, SURE = 45, SPOT = [[0, 0], [2.6, 0], [-2.6, 0], [0, 2.6], [0, -2.6], [1.8, 1.8], [-1.8, -1.8]];
var AD = { av: 'Ateşböceği Avı', ay: 'Ay Halkası' };
function altin(i) { return i % 8 === 0; }
function bocekYer(i, g, t, o) {
  var r = rng(1 + (tur.seed + i * 7919 + g * 104729) % 2147483646); r(); r();
  var cx = AVX[0] + r() * (AVX[1] - AVX[0]), cz = AVZ[0] + r() * (AVZ[1] - AVZ[0]), R = .5 + r() * 1.4, w = (.35 + r() * .55) * (r() < .5 ? -1 : 1), f = r() * TAU, y = altin(i) ? 2.25 : .7 + r() * .8;
  o.set(cx + cos(t * w + f) * R, y + sin(t * 2.1 + f) * .18, sik(cz + sin(t * w * 1.3 + f) * R * .7, AVZ[0] - .5, AVZ[1] + .8));
  return o;
}
function halkaYer(t) { var d = Math.floor(t / 7.5), r = rng(1 + (tur.seed + d * 6007) % 2147483646); r(); r(); var s = SPOT[(Math.floor(r() * 3) + d * 3) % SPOT.length]; return [HALKA[0] + s[0], HALKA[1] + s[1], d]; }
function iste(k) {
  if (tur) { L.bildir(AD[tur.k] + ' sürüyor, bitince tekrar dene'); return; }
  var seed = 1 + Math.floor(Math.random() * 2000000);
  if (L.host()) { basla(k, seed, 0, {}); L.yolla({ b: [k, seed, 0, {}] }); } else L.yolla({ iste: k });
}
function basla(k, seed, t, skor) {
  tur = { k: k, seed: seed, t: t, skor: skor || {}, g: [], bek: [], esit: 0, puan: 0, bitti: 0, yayin: 0 }; for (var i = 0; i < BN; i++) { tur.g.push(0); tur.bek.push(0); }
  cin.userData.hedef = -1; cin.position.set(k === 'av' ? 57 : HALKA[0], 1.2, k === 'av' ? 9 : HALKA[1]);
  if (t < 1 && yakin_(44)) { L.ses('hazir'); L.bildir(k === 'av' ? 'Ateşböceği Avı! Çayırda yakala, altınlar için zıpla' : 'Ay Halkası! Halkada tek başına kal, koşup itebilirsin', 'altin'); }
  hudCiz();
}
function puanVer(id, n) { tur.skor[id] = (tur.skor[id] || 0) + n; }
function yakala(i, id) { puanVer(id, altin(i) ? 3 : 1); tur.g[i]++; tur.bek[i] = 1.4; if (id === L.benId) L.ses(altin(i) ? 'coin' : 'tik'); }
function sirala() { return Object.keys(tur.skor).map(function (id) { var p = L.oyuncular.get(id); return { id: id, ad: id === 'cin' ? 'Fener Cini' : p ? p.ad : 'Ayrılan', n: tur.skor[id] }; }).sort(function (a, b) { return b.n - a.n; }); }
function bitir() {
  var s = sirala(), ilk = s[0]; L.yolla({ son: [tur.k, tur.skor] });
  sonuc(tur.k, s, ilk); tur = null; hudCiz();
}
var sonList = null, sonT = 0;
function sonuc(k, s, ilk) {
  sonList = { k: k, s: s }; sonT = 9; tabelaYaz();
  var ben_ = s.filter(function (q) { return q.id === L.benId; })[0]; if (!ben_ && !yakin_(44)) return;
  if (ilk) { var es = s[1] && s[1].n === ilk.n; L.bildir(es ? 'Berabere! ' + ilk.n + ' puan' : ilk.id === L.benId ? 'Kazandın! ' + ilk.n + ' puan' : ilk.ad + ' kazandı: ' + ilk.n + ' puan', 'altin'); L.ses('alkis'); if (ben_ && ben_.n > 0) L.odul(ilk.id === L.benId && !es ? 5 : 2, AD[k]); for (var i = 0; i < 6; i++) dilek((k === 'av' ? 56 : HALKA[0]) + (Math.random() - .5) * 6, (k === 'av' ? 8 : HALKA[1]) + (Math.random() - .5) * 6, i * .2); }
}
function insan() { var n = 0; L.oyuncular.forEach(function () { n++; }); return n; }
var _p = new T.Vector3(), _h = new T.Vector3();
function turAdim(dt, t) {
  var b = ben(), i, av = tur && tur.k === 'av', ay = tur && tur.k === 'ay';
  bocek.visible = !!av; halkaG.visible = !!ay; cin.visible = !!tur && insan() < 2;
  if (!tur) return;
  tur.t += dt; var host = L.host();
  if (av) {
    for (i = 0; i < BN; i++) {
      if (tur.bek[i] > 0) { tur.bek[i] -= dt; _o.scale.setScalar(0); }
      else {
        bocekYer(i, tur.g[i], tur.t, _p); _o.scale.setScalar((altin(i) ? 1.5 : 1) * (1 + sin(t * 7 + i) * .18));
        if (b && !b.sen && hypot(_p.x - b.pos.x, _p.z - b.pos.z) < .72 && _p.y > b.pos.y + .15 && _p.y < b.pos.y + 1.9) { if (host) { L.yolla({ al: [i, tur.g[i], L.benId] }); yakala(i, L.benId); } else { L.yolla({ yak: [i, tur.g[i]] }); tur.bek[i] = 1.4; L.ses('tik'); } }
      }
      _o.position.copy(_p); _o.rotation.set(0, 0, 0); _o.updateMatrix(); bocek.setMatrixAt(i, _o.matrix);
    }
    bocek.instanceMatrix.needsUpdate = true;
  } else {
    var h = halkaYer(tur.t); halkaG.position.x += (h[0] - halkaG.position.x) * Math.min(1, dt * 3); halkaG.position.z += (h[1] - halkaG.position.z) * Math.min(1, dt * 3);
    var icte = []; L.oyuncular.forEach(function (p, id) { if (hypot(p.pos.x - halkaG.position.x, p.pos.z - halkaG.position.z) < 1.35 && p.pos.y < 1.6) icte.push(id); });
    if (cin.visible && hypot(cin.position.x - halkaG.position.x, cin.position.z - halkaG.position.z) < 1.35) icte.push('cin');
    halkaG.children[0].material.color.copy(C(icte.length > 1 ? '#ff8f7a' : icte.length ? (icte[0] === L.benId ? '#a9ffb8' : '#ffd98a') : '#cdb4ff', 2));
    if (host && (tur.puan += dt) >= .5) { tur.puan -= .5; if (icte.length === 1 && tur.t > 2) puanVer(icte[0], 1); }
  }
  if (host) {
    if (cin.visible) cinAdim(dt);
    if ((tur.yayin -= dt) <= 0) { tur.yayin = .5; L.yolla({ d: [tur.k, tur.seed, +tur.t.toFixed(2), tur.skor, tur.g] }); }
    if (tur.t >= SURE) { bitir(); return; }
  } else if (tur.t > SURE + 4) { tur = null; hudCiz(); return; }
  if ((tur.esit -= dt) <= 0) { tur.esit = .25; hudCiz(); tabelaYaz(); }
}
function cinAdim(dt) {   // tek kişiyken yumuşak bir rakip
  var u = cin.userData, hx, hz, v = 1.75;
  if (tur.k === 'av') {
    if (u.hedef < 0 || tur.bek[u.hedef] > 0 || altin(u.hedef)) { var en = 1e9; u.hedef = -1; for (var i = 1; i < BN; i++) if (!altin(i) && tur.bek[i] <= 0) { bocekYer(i, tur.g[i], tur.t, _h); var d = hypot(_h.x - cin.position.x, _h.z - cin.position.z) + Math.random() * 4; if (d < en) { en = d; u.hedef = i; } } }
    if (u.hedef < 0) return; bocekYer(u.hedef, tur.g[u.hedef], tur.t, _h); hx = _h.x; hz = _h.z;
    if (hypot(hx - cin.position.x, hz - cin.position.z) < .35) { var j = u.hedef; yakala(j, 'cin'); u.hedef = -1; u.bek = 1.1; }
  } else { var h = halkaYer(Math.max(0, tur.t - 2.4)); hx = h[0] + sin(tur.t * 1.3) * .8; hz = h[1] + cos(tur.t * 1.7) * .8; v = 1.7; var b = ben(); if (b && hypot(b.pos.x - cin.position.x, b.pos.z - cin.position.z) < .8) { var ux = cin.position.x - b.pos.x, uz = cin.position.z - b.pos.z, n = hypot(ux, uz) || 1, it = (.5 + hypot(b.hiz.x, b.hiz.z)) * dt; cin.position.x += ux / n * it; cin.position.z += uz / n * it; } }
  if (u.bek > 0) { u.bek -= dt; return; }
  var dx = hx - cin.position.x, dz = hz - cin.position.z, m = hypot(dx, dz); if (m > .1) { var a = Math.min(m, v * dt); cin.position.x += dx / m * a; cin.position.z += dz / m * a; cin.rotation.y = Math.atan2(dx, dz); }
}
function oyunParcalari() {
  bocek = new T.InstancedMesh(kur_(.085, 1), new T.MeshBasicMaterial({ color: 0xffffff }), BN); for (var i = 0; i < BN; i++) bocek.setColorAt(i, C(altin(i) ? '#ffb020' : '#c8ff7a', altin(i) ? 3.4 : 2.3)); bocek.frustumCulled = false; bocek.visible = false; grup.add(bocek);
  halkaG = new T.Group(); halkaG.position.set(HALKA[0], 0, HALKA[1]);
  var h = new T.Mesh(new T.TorusGeometry(1.35, .07, 8, 48), new T.MeshBasicMaterial({ color: C('#cdb4ff', 2) })); h.rotation.x = PI / 2; h.position.y = .12; halkaG.add(h);
  var d = new T.Mesh(new T.CylinderGeometry(1.35, 1.35, 2.2, 40, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;void main(){gl_FragColor=vec4(vec3(.55,.45,.9)*pow(1.-y,2.)*.55,1.);}' })); d.position.y = 1.1; halkaG.add(d); halkaG.visible = false; grup.add(halkaG);
  cin = new T.Group(); var Y = new Yigin(), I = new Yigin(); I.ek(kur_(.26, 2), '#ffc27a', 0, 0, 0, 0, 0, 0, 1, 1.1, 1, 1.5); [-.09, .09].forEach(function (x) { Y.ek(kur_(.045, 1), '#2a1840', x, .04, .245); }); Y.ek(sil(.1, .14, .09, 10), '#5b3b40', 0, .3, 0); I.ek(new T.ConeGeometry(.09, .26, 8), '#ff8f5a', 0, -.38, 0, PI, 0, 0, 1, 1, 1, 1.8); Y.ag(BOYA, cin); I.ag(ISIK, cin); cin.visible = false; cin.userData = { hedef: -1, bek: 0 }; grup.add(cin);
}

/* ---------- tabela ve puan kutusu ---------- */
function ikiYuz(t, w, h, x, y, z, ry) {   // arkadan bakınca yazı ters görünmesin
  var g = new T.PlaneGeometry(w, h), mat = new T.MeshBasicMaterial({ map: t, transparent: true });
  [0, PI].forEach(function (d) { var m = new T.Mesh(g, mat); m.position.set(x, y, z); m.rotation.y = ry + d; grup.add(m); });
}
function yaziDoku(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; t.g = c.getContext('2d'); return t; }
function pano(g, w, h) { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(38,26,56,.94)'; g.beginPath(); var r = 34; g.moveTo(r, 4); g.arcTo(w - 4, 4, w - 4, h - 4, r); g.arcTo(w - 4, h - 4, 4, h - 4, r); g.arcTo(4, h - 4, 4, 4, r); g.arcTo(4, 4, w - 4, 4, r); g.closePath(); g.fill(); g.strokeStyle = '#f2c27a'; g.lineWidth = 7; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; }
function levha(x, y, z, ry, w, ad, alt, direk) {
  var t = yaziDoku(640, 180), g = t.g; pano(g, 640, 180); g.fillStyle = '#ffe2a7'; g.font = "800 66px 'Baloo 2',sans-serif"; g.fillText(ad, 320, alt ? 70 : 94); if (alt) { g.fillStyle = '#e8dcf5'; g.font = "700 34px Nunito,sans-serif"; g.fillText(alt, 320, 134); }
  ikiYuz(t, w, w * .281, x, y, z, ry);
  if (direk) [-1, 1].forEach(function (k) { var px = x + cos(ry) * k * w * .42, pz = z - sin(ry) * k * w * .42; boya.ek(sil(.05, .06, y, 8), '#5b3b33', px, y / 2, pz); engel(px, pz, .08, 3); });
}
function tabelalar() {
  var yap = function () {
    levha(46.05, 3.42, 0, -PI / 2, 3.4, 'Fener Bahçesi', '', false);
    levha(KAVANOZ[0] + .2, 2.15, KAVANOZ[1] + .4, -PI / 2, 2.2, 'Ateşböceği Avı', 'Yakala, altınlar için zıpla', true);
    levha(49.6, 2.15, -5.6, -PI / 2, 2.2, 'Ay Halkası', 'Halkada tek kalan puan alır', true);
    levha(61, 2.15, 4.6, -PI / 2, 2.2, 'Melodi Ağacı', 'Ezgiyi birlikte çalın', true);
    levha(DILEK[0], 2.1, DILEK[1] + 2, PI, 1.8, 'Dilek Feneri', '', true);
  };
  yap();
  tabelaT = yaziDoku(640, 400); ikiYuz(tabelaT, 3.2, 2, 60.5, 2.5, -6.6, -PI / 2 + .35);
  [-1.3, 1.3].forEach(function (k) { var ry = -PI / 2 + .35, px = 60.5 + cos(ry) * k, pz = -6.6 - sin(ry) * k; boya.ek(sil(.06, .07, 1.6, 8), '#5b3b33', px, .8, pz); engel(px, pz, .1, 3); });
}
function tabelaYaz() {
  if (!tabelaT) return; var g = tabelaT.g; pano(g, 640, 400); g.fillStyle = '#ffe2a7'; g.font = "800 46px 'Baloo 2',sans-serif";
  var liste = tur ? sirala() : sonList ? sonList.s : [], baslik = tur ? AD[tur.k] + '  ' + Math.max(0, Math.ceil(SURE - tur.t)) : sonList ? AD[sonList.k] + ' sonucu' : 'Skor Tahtası';
  g.fillText(baslik, 320, 56); g.font = "800 40px Nunito,sans-serif";
  liste.slice(0, 5).forEach(function (q, i) { g.fillStyle = i ? '#e8dcf5' : '#a9ffb8'; g.textAlign = 'left'; g.fillText((i + 1) + '. ' + q.ad, 60, 126 + i * 52); g.textAlign = 'right'; g.fillText(q.n, 580, 126 + i * 52); });
  g.textAlign = 'center'; if (!liste.length) { g.fillStyle = '#c9bce0'; g.fillText(tur ? 'Henüz puan yok' : 'Bir oyun başlat', 320, 200); }
  if (mel) { g.fillStyle = '#ffc4d6'; g.font = "800 32px Nunito,sans-serif"; g.fillText('Melodi: ' + mel.adim + ' / ' + mel.n, 320, 372); }
  tabelaT.needsUpdate = true;
}
var hudSon = '';
function hudCiz() {
  if (!hud) { if (!L.katman) return; hud = document.createElement('div'); hud.id = 'fbPuan'; hud.style.cssText = 'position:fixed;left:50%;top:80px;transform:translateX(-50%);z-index:5;pointer-events:none;display:none;gap:14px;align-items:center;white-space:nowrap;background:rgba(38,26,56,.88);color:#fff4e2;border:2px solid #f2c27a;border-radius:99px;padding:8px 20px;font:800 17px/1.2 "Baloo 2",Nunito,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.28)'; L.katman.appendChild(hud); }
  var goster = tur && yakin_(44) && !L.durdur; hud.style.display = goster ? 'flex' : 'none'; if (!goster) return;
  var s = sirala().slice(0, 4), y = '<b style="color:#ffe2a7">' + AD[tur.k] + ' · ' + Math.max(0, Math.ceil(SURE - tur.t)) + '</b>';
  var h = y + s.map(function (q) { return '<span style="color:' + (q.id === L.benId ? '#a9ffb8' : '#fff4e2') + '">' + String(q.ad).replace(/[<>&]/g, '') + ' ' + (+q.n) + '</span>'; }).join(''); if (h !== hudSon) { hud.innerHTML = h; hudSon = h; }
}
function ben() { return L.oyuncular.get(L.benId); }
function yakin_(x) { var b = ben(); return !!b && b.pos.x > x; }

var BOYA, ISIK, puslar = [];
B.eklenti({
  ad: 'senlik',
  kur: function (l) {
    L = l; grup = new T.Group(); L.sahne.add(grup);
    BOYA = new T.MeshLambertMaterial({ vertexColors: true }); ISIK = new T.MeshBasicMaterial({ vertexColors: true });
    cicekAgaci(); golYap(); takYap(); cevre(); taslarYap(); zemin(); dolap(); fenerHavuz(); oyunParcalari(); tabelalar(); tabelaYaz();
    var a = boya.ag(BOYA); a.receiveShadow = true; isikli.ag(ISIK); boya = isikli = null;
    puslar = [toz(130, '#d9ff8f', .07, .06, [47, 71, -14, 14, 3]), toz(120, '#ffb6cf', .06, -.22, [60, 72, -6, 6, 5.2])];
    L.nokta({ pos: [KAVANOZ[0], 0, KAVANOZ[1] - 1], r: 1.3, etiket: 'Ateşböceği Avı başlat', ikon: '✨', kosul: function () { return !tur; }, ac: function () { iste('av'); } });
    L.nokta({ pos: [50.2, 0, -8], r: 1.4, etiket: 'Ay Halkası başlat', ikon: '🌙', kosul: function () { return !tur; }, ac: function () { iste('ay'); } });
    L.nokta({ pos: [61.3, 0, 3.4], r: 1.3, etiket: 'Ezgiyi dinle', ikon: '🎵', ac: function () {
      if (mel) { mel.goster = 0; mel.gi = -1; mel.adim = 0; if (L.host()) L.yolla({ md: [mel.seed, mel.n] }); else L.yolla({ mi: 1 }); return; }
      var s = 1 + Math.floor(Math.random() * 99999); if (L.host()) { melBas(s, 4); L.yolla({ md: [s, 4] }); tabelaYaz(); } else L.yolla({ mi: 1 }); L.bildir('Dinleyin, sonra taşlara aynı sırayla basın'); } });
    var sn = 0; L.nokta({ pos: [DILEK[0], 0, DILEK[1]], r: 1.4, etiket: 'Dilek feneri uçur', ikon: '🏮', ac: function () { var n = performance.now(); if (n - sn < 1800) return; sn = n; var b = ben(); if (!b) return; dilek(b.pos.x, b.pos.z); L.yolla({ fn: [+b.pos.x.toFixed(1), +b.pos.z.toFixed(1)] }); L.ses('tamam'); L.bildir('Dileğin gökyüzünde'); } });
  },
  kare: function (dt, t) {
    var b = ben(); if (!b) return;
    var yakin = b.pos.x > 24; grup.visible = yakin;
    turAdim(dt, t); melAdim(dt); fenerAdim(dt);
    if (sonT > 0) sonT -= dt;
    if (hud && !tur) hud.style.display = 'none';
    if (!yakin) return;
    don.rotation.x += dt * .09; gol.material.uniforms.uT.value = t;
    var E = L.cizer.domElement.height * .9; puslar.forEach(function (p) { p.material.uniforms.uT.value = t; p.material.uniforms.E.value = E; });
    if (cin.visible) cin.position.y = 1.15 + sin(t * 3) * .12;
  },
  mesaj: function (kim, m) {
    if (!m) return;
    if (m.iste && L.host() && !tur && AD[m.iste]) { var s = 1 + Math.floor(Math.random() * 2000000); basla(m.iste, s, 0, {}); L.yolla({ b: [m.iste, s, 0, {}] }); }
    if (m.mi && L.host()) { if (!mel) melBas(1 + Math.floor(Math.random() * 99999), 4); else { mel.goster = 0; mel.gi = -1; mel.adim = 0; } L.yolla({ md: [mel.seed, mel.n] }); tabelaYaz(); }
    if (m.yak && L.host() && tur && tur.k === 'av') { var i = m.yak[0] | 0, p = L.oyuncular.get(kim); if (i >= 0 && i < BN && p && tur.g[i] === m.yak[1] && tur.bek[i] <= 0) { bocekYer(i, tur.g[i], tur.t, _h); if (hypot(_h.x - p.pos.x, _h.z - p.pos.z) < 2.5) { L.yolla({ al: [i, tur.g[i], kim] }); yakala(i, kim); } } }
    if (m.fn) dilek(+m.fn[0] || 0, +m.fn[1] || 0);
    if (L.host()) return;
    if (m.b && AD[m.b[0]]) basla(m.b[0], m.b[1], 0, {});
    if (m.d && AD[m.d[0]]) { if (!tur || tur.seed !== m.d[1]) basla(m.d[0], m.d[1], m.d[2], m.d[3]); tur.t = m.d[2]; tur.skor = m.d[3]; if (m.d[4]) tur.g = m.d[4]; }
    if (m.al && tur && tur.k === 'av') { var j = m.al[0] | 0; if (tur.g[j] === m.al[1]) yakala(j, m.al[2]); }
    if (m.son && AD[m.son[0]]) { var k = m.son[0]; if (!tur) basla(k, 1, SURE, m.son[1]); tur.skor = m.son[1]; var sr = sirala(); tur = null; sonuc(k, sr, sr[0]); hudCiz(); }
    if (m.md === 0) { mel = null; tabelaYaz(); } else if (m.md) { melBas(m.md[0], m.md[1]); tabelaYaz(); }
    if (m.ma != null && mel) { mel.adim = m.ma; tabelaYaz(); }
    if (m.mh && yakin_(56)) L.ses('hayir');
    if (m.mt) melTamam(m.mt);
  }
});
window.BVSenlik = { iste: iste, tur: function () { return tur; }, mel: function () { return mel; }, tas: TAS, adim: function () { return mel && mel.dizi; } };
})();
