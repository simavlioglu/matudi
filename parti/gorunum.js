/* Parti Kupası · görünüm: birleşik geometri kurucu, tek malzeme, gökyüzü, su, parçacık, karakter gövdesi */
(function () {
'use strict';
const PK = window.PK, T = THREE, D = PK.D, K = PK.K, kis = PK.kis, lerp = PK.lerp;
/* ACES soldurmasını karşılamak için renkler hafif doygun */
const hs = {}, C = c => { const k = new T.Color(c); k.getHSL(hs); k.setHSL(hs.h, Math.min(1, hs.s * 1.12), hs.l * (hs.l > .5 ? .955 : 1)); return k.convertSRGBToLinear(); };
PK.C = C;

/* ---------- geometri ---------- */
function kutuG(w, h, d, r) {
  r = Math.min(r, w / 2, h / 2, d / 2); if (r < .012) { return new T.BoxGeometry(w, h, d); }
  const S = r > .25 ? 4 : 2, L = [w, h, d], pos = [], nor = [], idx = [];
  const ek = (ax, u, vv, sg) => {
    const t = []; for (let i = 0; i <= S; i++) t.push([-1, Math.tan(-Math.PI / 4 + i / S * Math.PI / 4)]); for (let i = 0; i <= S; i++) t.push([1, Math.tan(i / S * Math.PI / 4)]);
    const b0 = pos.length / 3, N = t.length;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const n = [0, 0, 0]; n[ax] = sg; n[u] = t[i][1]; n[vv] = t[j][1]; const l = Math.hypot(n[0], n[1], n[2]); const q = [0, 0, 0];
      q[ax] = sg * (L[ax] / 2 - r) + n[ax] / l * r; q[u] = t[i][0] * (L[u] / 2 - r) + n[u] / l * r; q[vv] = t[j][0] * (L[vv] / 2 - r) + n[vv] / l * r;
      pos.push(q[0], q[1], q[2]); nor.push(n[0] / l, n[1] / l, n[2] / l);
    }
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < N - 1; j++) { const a = b0 + i * N + j, b = a + 1, c = a + N, e = c + 1; if (sg > 0) idx.push(a, c, b, b, c, e); else idx.push(a, b, c, b, e, c); }
  };
  ek(0, 1, 2, 1); ek(0, 1, 2, -1); ek(1, 2, 0, 1); ek(1, 2, 0, -1); ek(2, 0, 1, 1); ek(2, 0, 1, -1);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
/* pahlı silindir: r sayı ya da [üst, alt] */
function silG(r, h, seg, pah) {
  const a = Array.isArray(r) ? r : [r, r]; pah = Math.min(pah == null ? .05 : pah, h / 2, Math.min(a[0], a[1]) || .01); const P = [];
  P.push([0, -h / 2]); if (a[1] > .02) { P.push([a[1] - pah, -h / 2]); for (let i = 1; i <= 3; i++) { const t = i / 3 * Math.PI / 2; P.push([a[1] - pah + Math.sin(t) * pah, -h / 2 + pah - Math.cos(t) * pah]); } }
  if (a[0] > .02) { for (let i = 0; i <= 3; i++) { const t = i / 3 * Math.PI / 2; P.push([a[0] - pah + Math.cos(t) * pah, h / 2 - pah + Math.sin(t) * pah]); } } P.push([0, h / 2]);
  return donelG(P, seg || 24);
}
/* döndürme yüzeyi, sert köşelerde keskin normal */
function donelG(P, seg) {
  let yn = 0; for (let i = 0; i < P.length - 1; i++) yn += (P[i][0] + P[i + 1][0]) * (P[i + 1][1] - P[i][1]); if (yn < 0 || (yn === 0 && P[P.length - 1][0] > P[0][0])) P = P.slice().reverse();
  const pos = [], nor = [], idx = [];
  for (let i = 0; i < P.length - 1; i++) {
    const [r0, y0] = P[i], [r1, y1] = P[i + 1]; if (Math.hypot(r1 - r0, y1 - y0) < 1e-5) continue;
    const nn = (a, b) => { const x = P[b][1] - P[a][1], y = -(P[b][0] - P[a][0]), l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
    const n = nn(i, i + 1), yum = (m, q) => m[0] * q[0] + m[1] * q[1] > .72; let na = n, nb = n;
    if (i > 0) { const m = nn(i - 1, i); if (yum(m, n)) na = [(m[0] + n[0]) / 2, (m[1] + n[1]) / 2]; } if (i < P.length - 2) { const m = nn(i + 1, i + 2); if (yum(m, n)) nb = [(m[0] + n[0]) / 2, (m[1] + n[1]) / 2]; }
    const b = pos.length / 3;
    for (let k = 0; k <= seg; k++) { const t = k / seg * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); pos.push(r0 * s, y0, r0 * c, r1 * s, y1, r1 * c); nor.push(na[0] * s, na[1], na[0] * c, nb[0] * s, nb[1], nb[0] * c); }
    for (let k = 0; k < seg; k++) { const a = b + k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
PK.geo = { kutu: kutuG, sil: silG, donel: donelG };

/* ---------- tek malzeme: köşe rengi + (pürüz, ışıma) ---------- */
PK.islakU = PK.islakU || { value: 0 };
PK.malzeme = function (o) {
  o = o || {}; const m = new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 1, metalness: 0 }, o.m));
  m.onBeforeCompile = s => {
    s.uniforms.uIslak = PK.islakU;
    s.vertexShader = 'attribute vec2 pi; varying vec2 vPi; varying vec3 vDn;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvPi=pi;\n#ifdef USE_INSTANCING\nvDn=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvDn=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif');
    s.fragmentShader = 'uniform float uIslak; varying vec2 vPi; varying vec3 vDn;\nfloat hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n' +
      s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.puruzsuz ? '' : 'diffuseColor.rgb*=.93+.14*nn(vDn*1.7);'))
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vPi.x*(1.-.45*uIslak),.04,1.);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vPi.y;\nif(uIslak>.5){vec3 Nv=normalize(vNormal);float kn=pow(1.-clamp(dot(normalize(vViewPosition),Nv),0.,1.),3.);totalEmissiveRadiance+=vec3(.16,.22,.26)*kn;float su=1.-smoothstep(-1.02,-.55,vDn.y);totalEmissiveRadiance+=vec3(.2,.38,.4)*su*(.35+.35*nn(vDn*5.));}' + (o.tuy ? 'float fr=pow(1.-clamp(dot(normalize(vViewPosition),normalize(vNormal)),0.,1.),2.5);totalEmissiveRadiance+=(diffuseColor.rgb*.55+vec3(.035,.032,.03))*fr*step(.5,vPi.x);' : ''));
  };
  m.customProgramCacheKey = () => 'pk' + (o.tuy ? 1 : 0) + (o.puruzsuz ? 1 : 0); return m;
};
let ortakM = null; PK.ortakM = () => ortakM || (ortakM = PK.malzeme());
const m4 = new T.Matrix4(), n3 = new T.Matrix3(), vv = new T.Vector3(), oq = new T.Quaternion(), os = new T.Vector3(1, 1, 1), op = new T.Vector3();
class Yapi {
  constructor() { this.L = []; }
  bos() { return !this.L.length; }
  /* o: p, q, s, pz (pürüz), isi (ışıma), alt (alt tarafı koyulaştır 0..1), r2 (üst renk) */
  ek(g, renk, o) {
    o = o || {}; op.set(...(o.p || [0, 0, 0])); if (o.q) oq.copy(o.q); else oq.identity(); if (o.s) typeof o.s === 'number' ? os.setScalar(o.s) : os.set(...o.s); else os.set(1, 1, 1);
    this.L.push({ g, c: C(renk), c2: o.r2 ? C(o.r2) : null, m: new T.Matrix4().compose(op, oq, os), pz: o.pz == null ? .72 : o.pz, isi: o.isi || 0, alt: o.alt == null ? .28 : o.alt, f: o.f }); return this;
  }
  kutu(b, renk, o) { o = o || {}; return this.ek(kutuG(b[0], b[1], b[2], o.r == null ? Math.min(.09, Math.min(b[0], b[1], b[2]) * .3) : o.r), renk, o); }
  sil(r, h, renk, o) { o = o || {}; return this.ek(silG(r, h, o.seg, o.r), renk, o); }
  kap(r, h, renk, o) { const P = []; for (let i = 0; i <= 8; i++) { const t = -Math.PI / 2 + i / 8 * Math.PI / 2; P.push([Math.cos(t) * r, -h / 2 + Math.sin(t) * r]); } for (let i = 0; i <= 8; i++) { const t = i / 8 * Math.PI / 2; P.push([Math.cos(t) * r, h / 2 + Math.sin(t) * r]); } return this.ek(donelG(P, (o && o.seg) || 20), renk, o); }
  kure(r, renk, o) { return this.ek(new T.SphereGeometry(r, (o && o.seg) || 20, (o && o.seg2) || 14), renk, o); }
  halka(r, b, renk, o) { return this.ek(new T.TorusGeometry(r, b, 10, (o && o.seg) || 32, (o && o.yay) || Math.PI * 2), renk, o); }
  donel(P, renk, o) { return this.ek(donelG(P, (o && o.seg) || 28), renk, o); }
  kaya(r, renk, o, rnd) { const g = new T.IcosahedronGeometry(r, 2), p = g.attributes.position, s = (rnd || Math.random)() * 50; for (let i = 0; i < p.count; i++) { vv.fromBufferAttribute(p, i); const n = 1 + .16 * Math.sin(vv.x * 3.1 / r + s) * Math.cos(vv.z * 2.7 / r + s * 2) + .1 * Math.sin(vv.y * 4 / r + s * 3); vv.multiplyScalar(n); p.setXYZ(i, vv.x, vv.y, vv.z); } g.computeVertexNormals(); return this.ek(g, renk, o); }
  geo() {
    let nv = 0, ni = 0; for (const l of this.L) { nv += l.g.attributes.position.count; ni += l.g.index ? l.g.index.count : l.g.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), Q = new Float32Array(nv * 3), W = new Float32Array(nv * 2), I = new (nv > 65535 ? Uint32Array : Uint16Array)(ni); let v = 0, k = 0; const c = new T.Color();
    for (const l of this.L) {
      const p = l.g.attributes.position, n = l.g.attributes.normal; n3.getNormalMatrix(l.m); l.g.computeBoundingBox(); const y0 = l.g.boundingBox.min.y, y1 = l.g.boundingBox.max.y;
      for (let i = 0; i < p.count; i++) {
        vv.fromBufferAttribute(p, i); const u = (vv.y - y0) / (y1 - y0 || 1); vv.applyMatrix4(l.m); P.set([vv.x, vv.y, vv.z], (v + i) * 3); vv.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); N.set([vv.x, vv.y, vv.z], (v + i) * 3);
        c.copy(l.c); if (l.c2) c.lerp(l.c2, u); if (l.f) l.f(c, p.getX(i), p.getY(i), p.getZ(i)); const a = 1 - l.alt * (1 - Math.min(1, u * 1.6)); Q.set([c.r * a, c.g * a, c.b * a], (v + i) * 3); W[(v + i) * 2] = l.pz; W[(v + i) * 2 + 1] = l.isi;
      }
      if (l.g.index) for (let i = 0; i < l.g.index.count; i++) I[k++] = l.g.index.getX(i) + v; else for (let i = 0; i < p.count; i++) I[k++] = i + v; v += p.count;
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(Q, 3)); g.setAttribute('pi', new T.BufferAttribute(W, 2)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
  }
  mesh(o) { o = o || {}; const m = new T.Mesh(this.geo(), o.mal || PK.ortakM()); m.castShadow = o.golge !== false; m.receiveShadow = true; this.L = []; return m; }
  coklu(n, o) { o = o || {}; const m = new T.InstancedMesh(this.geo(), o.mal || PK.ortakM(), n); m.castShadow = o.golge !== false; m.receiveShadow = true; m.frustumCulled = false; m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); this.L = []; return m; }
}
PK.Yapi = Yapi;

/* ---------- karo zemini: tek tek düşen fayanslar ---------- */
/* ---------- gökyüzü ---------- */
const GOK = 'vec3 gokR(vec3 d){float h=d.y;vec3 c=mix(uA,uB,smoothstep(-.02,.5,h));c=mix(c,uC,smoothstep(0.,-.35,h));float s=max(dot(d,uG),0.);c+=uGr*(pow(s,350.)*1.6+pow(s,18.)*.22+pow(s,4.)*.12);return c;}';
PK.ORTAM = {
  aksam: { a: '#ffd2a1', b: '#6f9fd8', c: '#f0b8a0', gunes: '#ffd9a0', yon: [-.55, .42, .5], sis: '#f2c3a4', sisA: 26, sisB: 95, gokI: .62, yer: '#b98a6a', gI: 2.5, bulut: '#fff0dc' },
  gunduz: { a: '#e8f4ff', b: '#1f7fd9', c: '#93d2ee', gunes: '#ffefcc', yon: [.55, .66, .4], sis: '#b5e0f4', sisA: 62, sisB: 220, gokI: .62, yer: '#6f9d84', gI: 3, bulut: '#ffffff' },
  kutup: { a: '#c8ecf2', b: '#4a7fc4', c: '#8fc4dc', gunes: '#ffe6cf', yon: [.5, .38, -.45], sis: '#bfe0ec', sisA: 28, sisB: 100, gokI: .75, yer: '#a9cfe0', gI: 2.2, bulut: '#ffffff' },
  gece: { a: '#e59a8c', b: '#27346e', c: '#4a4a86', gunes: '#ffbe94', yon: [-.6, .5, .35], sis: '#6c5f96', sisA: 26, sisB: 90, gokI: .7, yer: '#54507c', gI: 1.7, bulut: '#f3a9a6' },
  seker: { a: '#ffd9c4', b: '#6a63d8', c: '#f59ab8', gunes: '#ffe3b8', yon: [.55, .6, .5], sis: '#eeb4cc', sisA: 50, sisB: 170, gokI: .66, yer: '#b985b8', gI: 2.7, bulut: '#fff6f2' },
  kumsal: { a: '#ffeecb', b: '#46b1e2', c: '#e9d2a0', gunes: '#fff0c4', yon: [.5, .66, .42], sis: '#f1e2c2', sisA: 34, sisB: 130, gokI: .7, yer: '#d8b680', gI: 2.7, bulut: '#ffffff' },
  ciftlik: { a: '#fff0c0', b: '#66b4e0', c: '#b9d68a', gunes: '#ffe6a6', yon: [-.5, .5, .55], sis: '#e6e6b4', sisA: 34, sisB: 120, gokI: .7, yer: '#8faa58', gI: 2.6, bulut: '#fffbe8' }
};
PK.ortamKur = function (sahne, ad, kal) {
  const o = PK.ORTAM[ad] || PK.ORTAM.gunduz, yon = new T.Vector3(...o.yon).normalize();
  const U = { uA: { value: C(o.a) }, uB: { value: C(o.b) }, uC: { value: C(o.c) }, uG: { value: yon }, uGr: { value: C(o.gunes) }, uBl: { value: C(o.bulut) }, uT: { value: 0 } };
  const gok = new T.Mesh(new T.SphereGeometry(180, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: 'uniform vec3 uA,uB,uC,uG,uGr,uBl;uniform float uT;varying vec3 vD;' + GOK + 'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+3.1;a*=.5;}return s;}' +
      'void main(){vec3 d=normalize(vD);vec3 c=gokR(d);if(d.y>.01){vec2 p=d.xz/(d.y+.18)*1.5+uT*.012;float b=fb(p),k=smoothstep(.48,.78,b);float g=smoothstep(.0,.25,fb(p+uG.xz*.22)-b+.12);c=mix(c,mix(uBl*.82,uBl,1.-g)+uGr*.06,k*smoothstep(.01,.16,d.y)*.85);}gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}' }));
  gok.frustumCulled = false; gok.renderOrder = -10; sahne.add(gok);
  sahne.fog = new T.Fog(C(o.sis).getHex(), o.sisA, o.sisB); sahne.fog.color = C(o.sis);
  const yari = new T.HemisphereLight(0xffffff, 0xffffff, o.gokI * .5); yari.color = C(o.b).lerp(new T.Color(1, 1, 1), .55); yari.groundColor = C(o.yer); sahne.add(yari);
  const gun = new T.DirectionalLight(0xffffff, o.gI * .88); gun.color = C(o.gunes); gun.position.copy(yon).multiplyScalar(40); gun.castShadow = kal !== 'dusuk'; const s = kal === 'yuksek' ? 2048 : 1024; gun.shadow.mapSize.set(s, s); gun.shadow.bias = -.0006; gun.shadow.normalBias = .035; gun.shadow.radius = 3; gun.shadow.camera.near = 1; gun.shadow.camera.far = 100; sahne.add(gun, gun.target);
  const arka = new T.DirectionalLight(0xffffff, .38); arka.color = C(o.b).lerp(new T.Color(1, 1, 1), .4); arka.position.set(-yon.x * 20, 9, -yon.z * 20); sahne.add(arka);
  return { o, gok, gun, yari, yon, U, kare(dt) { U.uT.value += dt; }, golge(x, y, z, r) { gun.target.position.set(x, y, z); gun.position.set(x, y, z).addScaledVector(yon, 45); const c = gun.shadow.camera; if (Math.abs(c.right - r) > .5) { c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.updateProjectionMatrix(); } } };
};
/* gökten çevre haritası: yumuşak yansımalar */
PK.cevre = function (cizer, ort) { const s = new T.Scene(), g = ort.gok.clone(); s.add(g); const p = new T.PMREMGenerator(cizer), tm = cizer.toneMapping; cizer.toneMapping = T.NoToneMapping; const t = p.fromScene(s, .03).texture; cizer.toneMapping = tm; p.dispose(); return t; };

/* ---------- su: dalga, gök yansıması, isteğe bağlı gerçek ayna, köpük ---------- */
/* komik köpek balığı: patlak gözler, dişlek sırıtış; +Z'ye bakar, merkezi gövde */
PK.balikYapi = function (y, gri) {
  const g = gri || '#6f8fb3', ak = '#f4f1e6', eul = (x, yy, z) => new T.Quaternion().setFromEuler(new T.Euler(x || 0, yy || 0, z || 0));
  y.kure(.5, g, { p: [0, 0, 0], s: [.85, .85, 1.55] }).kure(.47, ak, { p: [0, -.14, .06], s: [.78, .62, 1.45] }).kure(.34, g, { p: [0, .06, .55], s: [.95, .8, 1.15] });
  y.ek(new T.ConeGeometry(.3, .62, 8), g, { p: [0, .56, -.12], q: eul(-.55), s: [.28, 1, 1] });
  for (const k of [-1, 1]) y.ek(new T.ConeGeometry(.24, .6, 8), g, { p: [0, k * .24, -.95], q: eul(k > 0 ? -.75 : -2.4), s: [.26, 1, 1] }).ek(new T.ConeGeometry(.16, .5, 8), g, { p: [k * .52, -.16, .12], q: eul(0, 0, -k * 2), s: [1, 1, .3] });
  y.kure(.3, '#5a1420', { p: [0, -.13, .66], s: [1.05, .42, .8] });
  for (let i = -3; i <= 3; i++) { const x = i * .085, z = .89 - Math.abs(i) * .035; y.ek(new T.ConeGeometry(.038, .1, 4), '#ffffff', { p: [x, -.07, z], q: eul(Math.PI) }); if (i < 3) y.ek(new T.ConeGeometry(.038, .09, 4), '#ffffff', { p: [x + .043, -.19, z - .02] }); }
  for (const [k, r] of [[-1, .17], [1, .125]]) y.kure(r, '#fffdf2', { p: [k * .2, .32, .58] }).kure(r * .42, '#141018', { p: [k * .15, .31, .58 + r * .93] });
  return y;
};
/* suda dönüp duran balıklar (yalnız görüntü): [x, y, z, yarıçap, boy] */
PK.baliklar = function (sahne, L) {
  L.forEach((q, i) => { const y = new Yapi(); PK.balikYapi(y, i % 2 ? '#7d9a8f' : null); const m = y.mesh({ golge: false }), r = q[3] || 3, w = (i % 2 ? -1 : 1) * (1.6 / r); m.scale.setScalar(q[4] || 1.6); m.position.set(q[0], q[1], q[2]); m.frustumCulled = false;
    m.onBeforeRender = () => { const t = performance.now() / 1000, a = t * w + i * 2.1; m.position.set(q[0] + Math.cos(a) * r, q[1] + Math.sin(t * 2.2 + i) * .18, q[2] + Math.sin(a) * r); m.rotation.set(Math.sin(t * 2.2 + i + 1) * .12, -a + (w < 0 ? Math.PI : 0), Math.sin(t * 6 + i) * .08); m.updateMatrixWorld(); };
    sahne.add(m); });
};
PK.su = function (sahne, ort, o) {
  o = Object.assign({ y: -1.2, b: [160, 160], c: [0, 0], sig: '#4fd6d2', derin: '#1577a8', dalga: .12, ayna: false, seg: 90, kopukB: null }, o);
  const U = { uT: { value: 0 }, uS: { value: C(o.sig) }, uD: { value: C(o.derin) }, uDl: { value: o.dalga }, uAy: { value: null }, uAyV: { value: 0 }, uM: { value: new T.Matrix4() }, uK: { value: null }, uKb: { value: new T.Vector4(0, 0, 1, 1) }, uKv: { value: 0 }, uPro: { value: o.pro ? 1 : 0 }, uSis: { value: C(ort.o.sis) }, uSb: { value: new T.Vector2(ort.o.sisA, ort.o.sisB) }, uA: ort.U.uA, uB: ort.U.uB, uC: ort.U.uC, uG: ort.U.uG, uGr: ort.U.uGr, uH: { value: [0, 1, 2, 3, 4, 5, 6, 7].map(() => new T.Vector4(0, 0, -9, 0)) } };
  const g = new T.PlaneGeometry(o.b[0], o.b[1], o.seg, o.seg); g.rotateX(-Math.PI / 2);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true,
    vertexShader: 'uniform float uT,uDl;uniform mat4 uM;varying vec3 vW;varying vec4 vM;varying float vY;void main(){vec4 w=modelMatrix*vec4(position,1.);float a=sin(w.x*.45+uT*1.1)+sin(w.z*.6-uT*.9+w.x*.2)+.6*sin((w.x+w.z)*1.1+uT*1.7);w.y+=a*uDl*.5;vY=a;vW=w.xyz;vM=uM*vec4(w.x,w.y,w.z,1.);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'uniform vec3 uS,uD,uA,uB,uC,uG,uGr,uSis;uniform vec2 uSb;uniform float uT,uAyV,uKv,uPro;uniform sampler2D uAy,uK;uniform vec4 uKb;uniform vec4 uH[8];varying vec3 vW;varying vec4 vM;varying float vY;' + GOK +
      'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}' +
      'float hg(vec2 p){return n2(p*.55+vec2(uT*.22,uT*.13))+.42*n2(p*1.25-vec2(uT*.3,uT*.2))+.12*n2(p*2.9+vec2(uT*.4,-uT*.35));}' +
      'void main(){vec2 p=vW.xz;float e=.08,h=hg(p);float hk=0.;for(int i=0;i<8;i++){float a=uT-uH[i].z;if(a>0.&&a<2.2){float r=length(p-uH[i].xy),q=r-a*2.4;hk+=sin(q*7.)*exp(-q*q*3.)*(1.-a/2.2)*uH[i].w;}}vec3 n=normalize(vec3((h-hg(p+vec2(e,0.)))/e*.16,1.,(h-hg(p+vec2(0.,e)))/e*.16));n.xz+=hk*.16;n=normalize(n);vec3 V=normalize(cameraPosition-vW);float f=.03+.97*pow(1.-max(dot(V,n),0.),4.5);f=min(f,.75);vec3 R=reflect(-V,n);R.y=abs(R.y);vec3 r=gokR(R);if(uAyV>.5){vec2 uv=vM.xy/vM.w+n.xz*.06;r=mix(r,texture2D(uAy,uv).rgb,.86);f=max(f,.17);}' +
      'float dz=smoothstep(.2,1.5,h+vY*.12);vec3 c=mix(uD,uS,dz*.55+.18);c+=uS*.18*smoothstep(1.05,1.45,h);float ca=abs(n2(p*.8+n.xz*1.5+uT*.1)-n2(p*.85-uT*.08+7.));c+=vec3(.12,.16,.15)*smoothstep(.05,.0,ca)*.5;c=mix(c,r,f);c+=uGr*pow(max(dot(reflect(-V,n),uG),0.),220.)*1.4;' +
      'if(uPro>.5){float ust=smoothstep(.45,1.35,vY*.5+h*.55);c+=uS*ust*.22;float ag=1.-abs(n2(p*.62+vec2(uT*.35,-uT*.2)+n.xz)-n2(p*.66-vec2(uT*.28,uT*.31)+4.));c+=vec3(.45,.75,.72)*pow(ag,14.)*.3*(1.-f);vec3 Rg=reflect(-V,n);float gs=max(dot(Rg,uG),0.);c+=uGr*(pow(gs,40.)*.22+pow(gs,600.)*step(.62,n2(p*9.+uT*2.))*5.);c=mix(c,vec3(.93,.99,1.),smoothstep(1.02,1.32,vY*.34+h*.6+n2(p*3.+uT)*.18)*.55);}float k=0.;if(uKv>.5){vec2 q=(p-uKb.xy)/uKb.zw+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float m=texture2D(uK,vec2(q.x,q.y)).r;float g=m+(h-.75)*.2*step(.004,m)+.03*sin(uT*1.7+p.x*1.3+p.y);k=smoothstep(.2,.27,g)*.95;k=max(k,.55*smoothstep(.022,.006,abs(g-.105-.035*sin(uT*1.1)))*step(.01,m));}}k=max(k,smoothstep(.5,.9,hk));c=mix(c,vec3(.93,.99,1.),k*.85);' +
      'float d=length(cameraPosition-vW);c=mix(c,uSis,smoothstep(uSb.x,uSb.y,d));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}' }));
  m.position.set(o.c[0], o.y, o.c[1]); m.frustumCulled = false; sahne.add(m); let hi = 0;
  const S = { m, U, o, halka(x, z, g) { U.uH.value[hi++ % 8].set(x, z, U.uT.value, g || 1); }, kare(dt) { U.uT.value += dt; } };
  if (o.ayna) {
    const rt = new T.WebGLRenderTarget(640, 360, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: T.HalfFloatType }), vk = new T.PerspectiveCamera(); U.uAy.value = rt.texture; U.uAyV.value = 1;
    const bias = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), kes = new T.Plane(new T.Vector3(0, 1, 0), -o.y + .02), F = new T.Vector3(), H = new T.Vector3();
    S.rt = rt;
    S.ayna = (cizer, sahne, kam) => {
      kam.updateMatrixWorld(); H.setFromMatrixPosition(kam.matrixWorld); F.set(0, 0, -1).applyQuaternion(kam.quaternion); vk.fov = kam.fov; vk.aspect = kam.aspect; vk.near = kam.near; vk.far = kam.far; vk.updateProjectionMatrix();
      vk.position.set(H.x, 2 * o.y - H.y, H.z); vk.up.set(0, 1, 0); vk.lookAt(H.x + F.x, 2 * o.y - (H.y + F.y), H.z + F.z); vk.updateMatrixWorld(); vk.matrixWorldInverse.copy(vk.matrixWorld).invert();
      U.uM.value.copy(bias).multiply(vk.projectionMatrix).multiply(vk.matrixWorldInverse);
      m.visible = false; const sa = cizer.shadowMap.autoUpdate, tm = cizer.toneMapping, oe = cizer.outputEncoding; cizer.shadowMap.autoUpdate = false; cizer.toneMapping = T.NoToneMapping; cizer.outputEncoding = T.LinearEncoding; cizer.clippingPlanes = [kes]; cizer.setRenderTarget(rt); cizer.clear(); cizer.render(sahne, vk); cizer.setRenderTarget(null); cizer.clippingPlanes = []; cizer.shadowMap.autoUpdate = sa; cizer.toneMapping = tm; cizer.outputEncoding = oe; m.visible = true;
    };
  }
  /* suya değen şeylerin çevresine köpük: üstten bir kez çizilir, bulanıklaştırılır */
  S.kopuk = (cizer, sahne, ks, gizle) => {
    const [cx, cz, w, h] = ks, N = Math.max(w, h) > 80 ? 2048 : 1024, rt = new T.WebGLRenderTarget(w > h ? N : Math.max(64, N * w / h | 0), h >= w ? N : Math.max(64, N * h / w | 0)), k = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, .1, .9);
    k.position.set(cx, o.y + .45, cz); k.up.set(0, 0, 1); k.lookAt(cx, o.y - 1, cz); k.scale.x = -1; k.updateMatrixWorld(); m.visible = false; ort.gok.visible = false; (gizle || []).forEach(x => x.visible = false); const sm = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }), f = sahne.fog, sv = cizer.shadowMap.enabled, bg = sahne.background, env = sahne.environment; sahne.fog = null; sahne.environment = null; sahne.overrideMaterial = sm; const cc = new T.Color(); cizer.getClearColor(cc); cizer.setClearColor(0, 1); cizer.setRenderTarget(rt); cizer.clear(); cizer.render(sahne, k);
    const px = new Uint8Array(rt.width * rt.height * 4); cizer.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, px); cizer.setRenderTarget(null); cizer.setClearColor(cc, 1); sahne.overrideMaterial = null; sahne.fog = f; sahne.environment = env; m.visible = true; ort.gok.visible = true; (gizle || []).forEach(x => x.visible = true);
    const W = rt.width, Hh = rt.height; let a = new Float32Array(W * Hh), b = new Float32Array(W * Hh); for (let i = 0; i < a.length; i++) a[i] = px[i * 4] / 255; const r = Math.max(2, Math.round(.55 / Math.max(w, h) * N));
    const bul = (s, d, W, H, st, sn) => { for (let y = 0; y < H; y++) { let t = 0; const o = y * sn; for (let i = -r; i <= r; i++) t += s[o + kis(i, 0, W - 1) * st]; for (let x = 0; x < W; x++) { d[o + x * st] = t / (2 * r + 1); t += s[o + Math.min(W - 1, x + r + 1) * st] - s[o + Math.max(0, x - r) * st]; } } };
    for (let i = 0; i < 2; i++) { bul(a, b, W, Hh, 1, W); bul(b, a, Hh, W, W, 1); }
    const u = new Uint8Array(W * Hh * 4); for (let i = 0; i < a.length; i++) { u[i * 4] = a[i] * 255; u[i * 4 + 3] = 255; } const tx = new T.DataTexture(u, W, Hh, T.RGBAFormat); tx.minFilter = tx.magFilter = T.LinearFilter; tx.needsUpdate = true; rt.dispose(); U.uK.value = tx; U.uKb.value.set(cx, cz, w, h); U.uKv.value = 1; S.kt = tx;
  };
  return S;
};

/* ---------- parçacıklar: tek çizimde yumuşak toplar ---------- */
PK.Efekt = class {
  constructor(sahne) {
    const g = new T.IcosahedronGeometry(1, 2), N = this.N = 420; this.m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ roughness: .8 }), N); this.m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3); this.m.frustumCulled = false; this.m.castShadow = false; sahne.add(this.m);
    this.P = []; for (let i = 0; i < N; i++) this.P.push({ t: 1, s: 1 }); this.k = 0; const z = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < N; i++) this.m.setMatrixAt(i, z); this.can = 0;
    /* genişleyen halkalar */
    this.hm = new T.InstancedMesh(new T.RingGeometry(.82, 1, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, opacity: .55, depthWrite: false, fog: false }), 12); this.hm.instanceColor = new T.InstancedBufferAttribute(new Float32Array(36).fill(1), 3); this.hm.frustumCulled = false; sahne.add(this.hm); this.H = []; for (let i = 0; i < 12; i++) { this.H.push({ t: 1, s: 1 }); this.hm.setMatrixAt(i, z); } this.hk = 0;
  }
  at(x, y, z, vx, vy, vz, r, renk, s, o) { const p = this.P[this.k], i = this.k; this.k = (this.k + 1) % this.N; Object.assign(p, { x, y, z, vx, vy, vz, r, s, t: 0, g: 0, d: 1.5, b: 0, e: null, zy: -99 }, o); const c = typeof renk === 'string' ? C(renk) : renk; this.m.instanceColor.setXYZ(i, c.r, c.g, c.b); this.m.instanceColor.needsUpdate = true; this.can = Math.max(this.can, s); }
  halka(x, y, z, r, renk, s) { const i = this.hk; this.hk = (i + 1) % 12; this.H[i] = { x, y, z, r, s: s || .5, t: 0 }; const c = C(renk || '#ffffff'); this.hm.instanceColor.setXYZ(i, c.r, c.g, c.b); this.hm.instanceColor.needsUpdate = true; }
  toz(x, y, z, n, renk, g) { g = g || 1; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, h = (.8 + Math.random() * 1.6) * g; this.at(x + Math.cos(a) * .2, y + .08, z + Math.sin(a) * .2, Math.cos(a) * h, .4 + Math.random() * .9 * g, Math.sin(a) * h, (.07 + Math.random() * .1) * g, renk || '#f3e6d3', .35 + Math.random() * .3, { d: 4, b: 1 }); } }
  sac(x, y, z, n, renkler, g, o) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, b = Math.random() * 1.2 + .2, h = (2 + Math.random() * 3) * (g || 1); this.at(x, y, z, Math.cos(a) * Math.cos(b) * h, Math.sin(b) * h * 1.25, Math.sin(a) * Math.cos(b) * h, .05 + Math.random() * .06, renkler[i % renkler.length], .7 + Math.random() * .5, Object.assign({ g: 11, d: .6 }, o)); } }
  sicrat(x, y, z, g) { g = g || 1; for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, r = Math.random(), h = (1 + r * 2.2) * g; this.at(x + Math.cos(a) * .3, y, z + Math.sin(a) * .3, Math.cos(a) * h, (5.6 - r * 3) * g * (.6 + Math.random() * .5), Math.sin(a) * h, .05 + Math.random() * .11 * g, i % 3 ? '#e8fbff' : '#8fe3ea', .9, { g: 13, d: .3 }); } this.halka(x, y + .05, z, 2.2 * g, '#ffffff', .8); this.halka(x, y + .06, z, 1.3 * g, '#ffffff', .6); }
  kare(dt) {
    if (this.can > -.1) { this.can -= dt; const M = this.m.instanceMatrix.array; for (let i = 0; i < this.N; i++) { const p = this.P[i]; if (p.t >= p.s) { if (M[i * 16]) { M[i * 16] = M[i * 16 + 5] = M[i * 16 + 10] = 0; } continue; } p.t += dt; const s = Math.exp(-p.d * dt); p.vx *= s; p.vz *= s; p.vy = p.vy * (p.g ? 1 : s) - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const u = p.t / p.s, r = p.t >= p.s ? 0 : p.r * (p.b ? Math.min(1, u * 5) * (1 + u * .9) * (1 - u * u) : 1 - u * u * u); M[i * 16] = M[i * 16 + 5] = M[i * 16 + 10] = r; M[i * 16 + 12] = p.x; M[i * 16 + 13] = p.y; M[i * 16 + 14] = p.z; M[i * 16 + 15] = 1; } this.m.instanceMatrix.needsUpdate = true; }
    const M = this.hm.instanceMatrix.array; let v = false; for (let i = 0; i < 12; i++) { const h = this.H[i]; if (h.t >= h.s) { M[i * 16] = 0; M[i * 16 + 10] = 0; continue; } v = true; h.t += dt; const u = Math.min(1, h.t / h.s), r = u >= 1 ? 0 : h.r * (1 - (1 - u) * (1 - u)); M[i * 16] = M[i * 16 + 10] = r; M[i * 16 + 5] = 1; M[i * 16 + 12] = h.x; M[i * 16 + 13] = h.y; M[i * 16 + 14] = h.z; M[i * 16 + 15] = 1; } this.hm.instanceMatrix.needsUpdate = true; this.hm.visible = v;
  }
};
})();
