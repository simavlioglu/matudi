/* Kaçış Odası · görsel altyapı: çizim hattı (parlama + ton), malzemeler, geometri kurucu, ışık havuzu, parçacıklar */
(function () {
'use strict';
const KC = window.KC, T = THREE, PI = Math.PI, W = KC.W = { kalite: 'yuksek', t: 0 };
const sik = KC.sik = (v, a, b) => v < a ? a : v > b ? b : v; KC.yak = (a, b, h, dt) => b + (a - b) * Math.exp(-h * dt); KC.aci = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)); KC.yum = k => { k = sik(k, 0, 1); return k * k * (3 - 2 * k); };
let cizer, sahne, kamera;
W.kur = tuval => {
  cizer = W.cizer = new T.WebGLRenderer({ canvas: tuval, antialias: false, powerPreference: 'high-performance' }); cizer.outputEncoding = T.LinearEncoding; cizer.toneMapping = T.NoToneMapping; cizer.shadowMap.enabled = true; cizer.shadowMap.type = T.PCFSoftShadowMap; cizer.info.autoReset = false;
  sahne = W.sahne = new T.Scene(); sahne.background = new T.Color(0x010204); sahne.fog = new T.FogExp2(0x1a1410, .012); kamera = W.kamera = new T.PerspectiveCamera(58, 1, .08, 120); W.boyutla(); addEventListener('resize', W.boyutla);
};
/* lobiyle aynı son işlem */
const SP = W.SP = {
  hazirla() {
    if (this.k) return; this.k = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.s = new T.Scene(); this.s.add(this.q);
    const V = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', M = (f, u) => new T.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform vec2 p;' + f, uniforms: Object.assign({ t: { value: null }, p: { value: new T.Vector2() } }, u || {}), depthTest: false, depthWrite: false });
    this.esik = M('void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)<.5?-1.:1.);vec3 s=min(texture2D(t,v+o*p).rgb,vec3(12.));float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(.95,2.2,l)/(1.+l*.25);}gl_FragColor=vec4(c*.25,1.);}');
    this.in = M('void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+vec2(p.x,-p.y)).rgb+texture2D(t,v+vec2(-p.x,p.y)).rgb;gl_FragColor=vec4(c/8.,1.);}');
    this.cik = M('uniform sampler2D b;uniform float k;void main(){vec3 c=vec3(0.);c+=texture2D(t,v+vec2(p.x*2.,0.)).rgb+texture2D(t,v-vec2(p.x*2.,0.)).rgb+texture2D(t,v+vec2(0.,p.y*2.)).rgb+texture2D(t,v-vec2(0.,p.y*2.)).rgb;c+=2.*(texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+vec2(p.x,-p.y)).rgb+texture2D(t,v+vec2(-p.x,p.y)).rgb);gl_FragColor=vec4(c/12.*k+texture2D(b,v).rgb,1.);}', { b: { value: null }, k: { value: .8 } });
    this.son = M(['uniform sampler2D b;uniform float g,e,z,w;uniform vec3 kr;', 'vec3 aces(vec3 x){x=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*x;vec3 a=x*(x+.0245786)-.000090537,c=x*(.983729*x+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/c),0.,1.);}', 'float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}',
      'void main(){vec3 c=texture2D(t,v).rgb;vec3 l=texture2D(b,v).rgb;c+=l*g;c*=e;c=aces(c*1.35);c=pow(c,vec3(1./2.2));', 'float y=dot(c,vec3(.299,.587,.114));c=mix(vec3(y),c,1.0);vec2 q=v-.5;c*=1.-dot(q,q)*.52*(1.-w*.4);c=mix(c,kr,w*smoothstep(.12,.55,dot(q,q)*1.6));c+=(h(v*937.+fract(z))-.5)/170.;gl_FragColor=vec4(c,1.);}'].join('\n'), { b: { value: null }, g: { value: .5 }, e: { value: 1 }, z: { value: 0 }, w: { value: 0 }, kr: { value: new T.Vector3(1, .3, .15) } });
  },
  boyut(w, h) {
    this.hazirla();[].concat(this.h || [], this.d || [], this.y || []).forEach(r => r.dispose()); const o = { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }, ms = cizer.capabilities.isWebGL2 && W.kalite !== 'dusuk';
    this.h = ms ? new T.WebGLMultisampleRenderTarget(w, h, { type: T.HalfFloatType, format: T.RGBAFormat }) : new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, format: T.RGBAFormat }); if (ms) this.h.samples = 4; this.d = []; this.y = []; let a = w >> 1, b = h >> 1; for (let i = 0; i < 5; i++) { this.d.push(new T.WebGLRenderTarget(Math.max(2, a), Math.max(2, b), o)); if (i < 4) this.y.push(new T.WebGLRenderTarget(Math.max(2, a), Math.max(2, b), o)); a >>= 1; b >>= 1; }
  },
  gec(m, gir, cik) { this.q.material = m; m.uniforms.t.value = gir; cizer.setRenderTarget(cik); cizer.render(this.s, this.k); },
  ciz(sah, kam) {
    cizer.info.reset(); cizer.setRenderTarget(this.h); cizer.clear(); cizer.render(sah, kam); let i; const d = this.d, y = this.y; this.esik.uniforms.p.value.set(.5 / d[0].width, .5 / d[0].height); this.gec(this.esik, this.h.texture, d[0]);
    for (i = 1; i < 5; i++) { this.in.uniforms.p.value.set(.5 / d[i - 1].width, .5 / d[i - 1].height); this.gec(this.in, d[i - 1].texture, d[i]); } let g = d[4]; for (i = 3; i >= 0; i--) { this.cik.uniforms.p.value.set(.5 / g.width, .5 / g.height); this.cik.uniforms.b.value = d[i].texture; this.gec(this.cik, g.texture, y[i]); g = y[i]; }
    this.son.uniforms.b.value = g.texture; this.son.uniforms.z.value = W.t; this.gec(this.son, this.h.texture, null);
  }
};
W.boyutla = () => { const w = innerWidth || 640, h = innerHeight || 400, o = Math.min(devicePixelRatio || 1, W.kalite === 'yuksek' ? 1.5 : W.kalite === 'orta' ? 1 : .7); cizer.setPixelRatio(1); cizer.setSize(Math.round(w * o), Math.round(h * o), false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); SP.boyut(Math.round(w * o), Math.round(h * o)); };
W.ciz = () => SP.ciz(sahne, kamera);

/* ---------- malzeme ---------- */
const dk = {}, yuk = new T.TextureLoader(), bek = []; const doku = (ad, srgb) => { if (!dk[ad]) { let c; bek.push(new Promise(r => c = r)); const t = dk[ad] = yuk.load('lobi/doku/' + ad + '.jpg', c, undefined, c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.encoding = T.sRGBEncoding; } return dk[ad]; };
W.bekle = () => Promise.all(bek);
const U = W.U = { uAO: { value: null }, uAOs: { value: new T.Vector4(-7.5, -43, 1 / 15, 1 / 50) } };
const AOV = 'varying vec3 vWp;varying vec3 vWn;\n', yama = (m, oz) => { m.onBeforeCompile = s => { s.uniforms.uAO = U.uAO; s.uniforms.uAOs = U.uAOs; s.vertexShader = AOV + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvec4 wq=modelMatrix*vec4(transformed,1.);vWp=wq.xyz;vWn=mat3(modelMatrix)*objectNormal;'); s.fragmentShader = AOV + 'uniform sampler2D uAO;uniform vec4 uAOs;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat dA=mix(.5,1.,smoothstep(-.06,.6,vWp.y));vec3 nW=normalize(vWn);if(nW.y>.6&&vWp.y<.62)dA=texture2D(uAO,(vWp.xz-uAOs.xy)*uAOs.zw).r;else if(nW.y<-.6)dA*=.8;diffuseColor.rgb*=dA;'); }; m.customProgramCacheKey = () => 'kcAO'; return m; };
const MT = W.MT = {}, OLC = { ahsap: .8, lambri: .5, duvar: .45, kumas: 1.3, tugla: .6, zemin: .42, guverte: .42, tavan: .42 };
const malz = W.malz = ad => {
  if (MT[ad]) return MT[ad]; const S = o => yama(new T.MeshStandardMaterial(Object.assign({ vertexColors: true }, o)));
  if (OLC[ad]) return MT[ad] = S({ map: doku(ad, true), normalMap: doku(ad + '_n'), roughnessMap: doku(ad + '_r'), roughness: ad === 'zemin' ? .72 : ad === 'ahsap' ? .8 : 1, normalScale: new T.Vector2(.7, .7), envMapIntensity: .7 });
  return MT[ad] = { boya: () => S({ roughness: .48 }), cila: () => S({ roughness: .18, envMapIntensity: 1.1 }), metal: () => S({ roughness: .3, metalness: .85, envMapIntensity: 1.5 }), demir: () => S({ roughness: .5, metalness: .6, envMapIntensity: 1.1 }), mat: () => S({ roughness: .92 }), isik: () => new T.MeshBasicMaterial({ vertexColors: true, fog: false }), cam: () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .06, metalness: .1, transparent: true, opacity: .26, depthWrite: false, envMapIntensity: 2 }) }[ad]();
};
/* oyuna duyarlı parçalar için tekil malzeme */
W.tek = (renk, o) => { const m = new T.MeshStandardMaterial(Object.assign({ color: new T.Color(renk).convertSRGBToLinear(), roughness: .4, envMapIntensity: .9 }, o || {})); return m; };
W.ahsapTek = (renk, o) => W.tek(renk, Object.assign({ map: doku('ahsap', true), roughness: .6 }, o || {}));
W.isikTek = (renk, k) => { const m = new T.MeshBasicMaterial({ color: new T.Color(renk).convertSRGBToLinear().multiplyScalar(k == null ? 2.2 : k), fog: false }); return m; };
W.parla = (m, renk, k) => m.color.set(renk).convertSRGBToLinear().multiplyScalar(k);

/* ---------- geometri ---------- */
const G = W.G = {
  kutu(w, h, d, r) {                                     // pahlı kutu
    r = Math.min(r == null ? .018 : r, w / 2.01, h / 2.01, d / 2.01); if (r <= 0) return new T.BoxGeometry(w, h, d); const g = new T.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2];
    for (let i = 0; i < p.count; i++) { const a = [p.getX(i), p.getY(i), p.getZ(i)], q = [n.getX(i), n.getY(i), n.getZ(i)], dis = a.map((x, k) => Math.abs(q[k]) > .5 || Math.abs(x) > .4), f = [0, 1, .7071, .5774][dis.filter(x => x).length], y = a.map((x, k) => e1(x) * (H[k] - r) + (dis[k] ? e1(x) * f * r : 0)), m = a.map((x, k) => dis[k] ? e1(x) * f : 0); p.setXYZ(i, y[0], y[1], y[2]); n.setXYZ(i, m[0], m[1], m[2]); } return g;
  },
  sil(a, b, h, s, ac) { return new T.CylinderGeometry(a, b, h, s || 20, 1, !!ac); }, kure(r, s) { return new T.SphereGeometry(r, s || 20, Math.round((s || 20) * .7)); }, halka(r, k, s, a) { return new T.TorusGeometry(r, k, 8, s || 32, a || PI * 2); }, torna(l, s) { return new T.LatheGeometry(l.map(p => new T.Vector2(p[0], p[1])), s || 24); }, duz(w, h) { return new T.PlaneGeometry(w, h); }, daire(r, s) { return new T.CircleGeometry(r, s || 40); },
  cek(sek, d, b) { const g = new T.ExtrudeGeometry(sek, { depth: d, bevelEnabled: b > 0, bevelThickness: b || 0, bevelSize: b || 0, bevelSegments: 1, curveSegments: 14 }); g.translate(0, 0, -d / 2); return g; },
  disli(n, r, d, delik) { const s = new T.Shape(), w = PI / n; for (let i = 0; i < n; i++) { const t = i * 2 * w; [[-.6, .86], [-.36, 1], [.36, 1], [.6, .86]].forEach(q => s.lineTo(Math.cos(t + q[0] * w) * r * q[1], Math.sin(t + q[0] * w) * r * q[1])); } const h = delik || 0; for (let i = 0; i < h; i++) { const t = i / h * PI * 2, c = new T.Path(); c.absarc(Math.cos(t) * r * .5, Math.sin(t) * r * .5, r * (h > 4 ? .15 : .19), 0, PI * 2, true); s.holes.push(c); } return G.cek(s, d, r * .035); },
  boru(l, r, s, k) { return new T.TubeGeometry(new T.CatmullRomCurve3(l.map(p => new T.Vector3(...p)), !!k), s || 24, r, 8, !!k); }
};
function e1(x) { return x < 0 ? -1 : 1; }
/* Yapı: aynı malzemeli her şeyi tek çizimde toplar */
const M4 = new T.Matrix4(), N3 = new T.Matrix3(), QU = new T.Quaternion(), EU = new T.Euler(), v3 = new T.Vector3(), o3 = new T.Vector3(1, 1, 1);
W.mat4 = o => { o = o || {}; const s = o.s; return new T.Matrix4().compose(new T.Vector3(...(o.p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(o.r ? (Array.isArray(o.r) ? o.r : [0, o.r, 0]) : [0, 0, 0]))), s ? (Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s)) : new T.Vector3(1, 1, 1)); };
class Yapi {
  constructor() { this.l = {}; this.m = new T.Matrix4(); this.y = []; }
  icinde(o, f) { this.y.push(this.m.clone()); this.m.multiply(W.mat4(o)); f(this); this.m = this.y.pop(); return this; }
  ek(geo, mt, renk, o) {
    let g = geo.index ? geo.toNonIndexed() : geo; const P = g.attributes.position, N = g.attributes.normal, n = P.count, uv = new Float32Array(n * 2), k = OLC[mt];
    if (k) { g.computeBoundingBox(); const s = g.boundingBox.getSize(v3), uz = s.x >= s.y && s.x >= s.z ? 0 : s.y >= s.z ? 1 : 2, A = i => [P.getX(i), P.getY(i), P.getZ(i)], kay = (Math.abs(Math.sin(s.x * 7.7 + s.y * 3.1 + (o && o.p ? o.p[0] * 1.7 + o.p[2] * 2.3 + o.p[1] : 0))) * 5) % 1, ty = mt === 'lambri' || mt === 'duvar' || mt === 'tugla', kl = k * (o && o.uv || 1); for (let i = 0; i < n; i += 3) { const a = Math.abs(N.getX(i) + N.getX(i + 1) + N.getX(i + 2)), b = Math.abs(N.getY(i) + N.getY(i + 1) + N.getY(i + 2)), c = Math.abs(N.getZ(i) + N.getZ(i + 1) + N.getZ(i + 2)), d = a > b && a > c ? 0 : b > c ? 1 : 2; let e = [0, 1, 2].filter(x => x !== d); if (ty) e = d === 1 ? [0, 2] : [d === 0 ? 2 : 0, 1]; else if (e[1] === uz) e.reverse(); for (let j = i; j < i + 3; j++) { const q = A(j); uv[j * 2] = q[e[0]] * kl + kay; uv[j * 2 + 1] = q[e[1]] * kl + kay * 3; } } }
    M4.multiplyMatrices(this.m, W.mat4(o)); N3.getNormalMatrix(M4); const pa = new Float32Array(n * 3), na = new Float32Array(n * 3), ca = new Float32Array(n * 3), c = renk && renk.isColor ? renk : new T.Color(renk == null ? 0xffffff : renk).convertSRGBToLinear(), q = o && o.k || 1; const ters = M4.determinant() < 0;
    for (let i = 0; i < n; i++) { const j = ters ? i - i % 3 + [0, 2, 1][i % 3] : i; v3.fromBufferAttribute(P, j).applyMatrix4(M4).toArray(pa, i * 3); v3.fromBufferAttribute(N, j).applyMatrix3(N3).normalize().toArray(na, i * 3); ca[i * 3] = c.r * q; ca[i * 3 + 1] = c.g * q; ca[i * 3 + 2] = c.b * q; }
    (this.l[mt] = this.l[mt] || []).push([pa, na, uv, ca, n]); return this;
  }
  kutu(w, h, d, mt, renk, o, r) { return this.ek(G.kutu(w, h, d, r), mt, renk, o); }
  bitir(grup, ayar) {
    ayar = ayar || {}; const ms = []; for (const mt in this.l) { const l = this.l[mt], n = l.reduce((t, x) => t + x[4], 0), bir = (k, b) => { const a = new Float32Array(n * b); let y = 0; l.forEach(x => { a.set(x[k], y); y += x[k].length; }); return new T.BufferAttribute(a, b); }, g = new T.BufferGeometry(); g.setAttribute('position', bir(0, 3)); g.setAttribute('normal', bir(1, 3)); g.setAttribute('uv', bir(2, 2)); g.setAttribute('color', bir(3, 3)); const m = new T.Mesh(g, ayar.mt ? ayar.mt(mt) : malz(mt)); m.castShadow = !(mt === 'isik' || mt === 'cam') && !ayar.golgesiz; m.receiveShadow = mt !== 'isik'; if (mt === 'cam') m.renderOrder = 3; m.name = 'y_' + mt; grup.add(m); ms.push(m); } this.l = {}; return ms;
  }
}
W.Yapi = Yapi; W.grup = f => { const y = new Yapi(), g = new T.Group(); f(y); y.bitir(g); return g; };
/* dokulu levha */
W.levha = (w, h, tx, o) => { o = o || {}; const m = new T.Mesh(new T.PlaneGeometry(w, h), o.isik ? new T.MeshBasicMaterial({ map: tx, transparent: !!o.sf, color: new T.Color(o.isik, o.isik, o.isik), fog: false, depthWrite: !o.sf }) : new T.MeshStandardMaterial({ map: tx, transparent: !!o.sf, roughness: o.pur || .75, envMapIntensity: .5, depthWrite: !o.sf, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); if (o.p) m.position.set(...o.p); if (o.r) m.rotation.set(...o.r); m.receiveShadow = !o.isik; return m; };
W.golgele = g => { g.traverse(o => { if (o.isMesh && !o.material.transparent && !o.material.isMeshBasicMaterial) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
/* ışık hüzmesi (katkılı koni) */
W.huzme = (r1, r2, h, renk, k) => { const m = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 32, 1, true), new T.ShaderMaterial({ uniforms: { c: { value: new T.Color(renk).convertSRGBToLinear() }, k: { value: k } }, vertexShader: 'varying vec2 v;varying vec3 n;varying vec3 g;void main(){v=uv;vec4 q=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);g=normalize(-q.xyz);gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec2 v;varying vec3 n;varying vec3 g;uniform vec3 c;uniform float k;void main(){float a=pow(abs(dot(normalize(n),normalize(g))),1.6)*v.y*v.y*k;gl_FragColor=vec4(c*a,1.);}', transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 5; return m; };
/* yumuşak ışık lekesi */
W.parlaDoku = () => KC.Ciz.doku('parla', 64, 64, c => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
W.hale = (r, renk, k) => { const s = new T.Sprite(new T.SpriteMaterial({ map: W.parlaDoku(), color: new T.Color(renk).convertSRGBToLinear().multiplyScalar(k || .6), blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.scale.set(r, r, 1); s.renderOrder = 6; return s; };

/* zemin gölgesi haritası: engeller ve duvar dipleri yumuşak karartılır */
W.aoYap = () => {
  const P = KC.PLAN, k = 26, w = 15 * k, h = 50 * k, c0 = document.createElement('canvas'); c0.width = w; c0.height = h; const c = c0.getContext('2d'), X = x => (x + 7.5) * k, Z = z => (z + 43) * k; c.fillStyle = '#6a6a6a'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#fff'; c.filter = 'blur(12px)'; for (let t = 0; t < 2; t++) P.BOLGE.forEach(b => { c.beginPath(); const e = .22; if (b.t === 'daire') c.arc(X(b.x), Z(b.z), (b.a - e) * k, 0, 7); else if (b.t === 'sekiz') for (let i = 0; i < 8; i++) { const a = (i + .5) * PI / 4, r = (b.a - e) / Math.cos(PI / 8); c.lineTo(X(b.x + Math.sin(a) * r), Z(b.z - Math.cos(a) * r)); } else { const z0 = b.t === 'kutu' ? b.z - b.zy + e : b.z0, z1 = b.t === 'kutu' ? b.z + b.zy - e : b.z1; c.rect(X(-b.x + e), Z(z0), (b.x - e) * 2 * k, (z1 - z0) * k); } c.closePath(); c.fill(); });
  c.filter = 'blur(6px)'; c.fillStyle = 'rgba(40,40,40,.78)'; P.ENGEL.forEach(e => { c.save(); c.translate(X(e[0]), Z(e[1])); c.beginPath(); if (e.length === 3) c.arc(0, 0, (e[2] + .05) * k, 0, 7); else { c.rotate(-e[4]); c.rect(-(e[2] + .06) * k, -(e[3] + .06) * k, (e[2] + .06) * 2 * k, (e[3] + .06) * 2 * k); } c.fill(); c.restore(); });
  const t = new T.CanvasTexture(c0); t.flipY = false; U.uAO.value = t; return c0;
};
/* ---------- ışık havuzu: sayısı sabit, oda değişince yer değiştirir ---------- */
W.isikKur = () => {
  const I = W.I = { hemi: new T.HemisphereLight(0xffe3c0, 0x6a4530, .5), sp: new T.SpotLight(0xffd7a3, 1.6, 16, .95, .7, 1.2), n: [] }; I.sp.castShadow = W.kalite !== 'dusuk'; I.sp.shadow.mapSize.set(1536, 1536); I.sp.shadow.radius = 5; I.sp.shadow.bias = -.0008; I.sp.shadow.normalBias = .025; I.sp.shadow.camera.near = 1; I.sp.shadow.camera.far = 13; sahne.add(I.hemi, I.sp, I.sp.target); for (let i = 0; i < 4; i++) { const p = new T.PointLight(0xffb070, 0, 7, 1.8); I.n.push(p); sahne.add(p); } I.kis = 1; I.oda = -1;
};
W.isikOda = (o, L) => { const I = W.I; I.ayar = L; I.hemi.color.set(L.hemi[0]).convertSRGBToLinear(); I.hemi.groundColor.set(L.hemi[1]).convertSRGBToLinear(); I.sp.color.set(L.sp.renk).convertSRGBToLinear(); I.sp.position.set(...L.sp.p); I.sp.target.position.set(...L.sp.h); I.sp.angle = L.sp.a; I.n.forEach((p, i) => { const q = L.n[i]; p.color.set(q ? q.renk : 0).convertSRGBToLinear(); p.distance = q ? q.d : 1; if (q) p.position.set(...q.p); p.userData.k = q ? q.k : 0; p.userData.tit = q && q.tit; }); W.sahne.fog.color.set(L.sis).convertSRGBToLinear(); if (L.ortam) W.sahne.environment = L.ortam; I.oda = o; };
W.isikKare = (t, kis) => { const I = W.I, L = I.ayar; if (!L) return; I.hemi.intensity = L.hemi[2] * (.25 + .75 * kis); I.sp.intensity = L.sp.k * kis; I.n.forEach((p, i) => { const e = p.userData.tit ? .82 + .18 * Math.sin(t * 9 + i) * Math.sin(t * 5.3 + i * 2) : 1; p.intensity = p.userData.k * e * (i === 0 ? .35 + .65 * kis : kis); }); };
W.ortamAl = (p) => { const k = new T.WebGLCubeRenderTarget(128, { type: T.HalfFloatType, format: T.RGBAFormat, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), c = new T.CubeCamera(.1, 40, k), g = new T.PMREMGenerator(cizer); c.position.set(...p); sahne.environment = null; c.update(cizer, sahne); const e = g.fromCubemap(k.texture); k.dispose(); g.dispose(); return e.texture; };

/* ---------- parçacık: tek havuz ---------- */
W.parca = (() => {
  const N = 420, g = new T.BufferGeometry(), P = new Float32Array(N * 3), C = new Float32Array(N * 3), B = new Float32Array(N), L = []; for (let i = 0; i < N; i++) { P[i * 3 + 1] = -50; L.push({ o: 0, v: [0, 0, 0], g: 0, b: 0, om: 1 }); } let s = 0, m = null;
  return {
    kur() { g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('boy', new T.BufferAttribute(B, 1)); m = new T.Points(g, new T.ShaderMaterial({ uniforms: { m: { value: W.parlaDoku() } }, vertexShader: 'attribute float boy;attribute vec3 color;varying vec3 c;void main(){c=color;vec4 q=modelViewMatrix*vec4(position,1.);gl_PointSize=min(90.,boy*700./max(.4,-q.z));gl_Position=projectionMatrix*q;}', fragmentShader: 'uniform sampler2D m;varying vec3 c;void main(){gl_FragColor=vec4(c*texture2D(m,gl_PointCoord).a,1.);}', transparent: true, depthWrite: false, blending: T.AdditiveBlending })); m.frustumCulled = false; m.renderOrder = 7; sahne.add(m); },
    at(p, renk, o) { o = o || {}; const n = o.n || 1, c = new T.Color(renk).convertSRGBToLinear(); for (let k = 0; k < n; k++) { const i = s = (s + 1) % N, q = L[i], h = o.hiz || .6, a = Math.random() * 6.28, y = Math.random() * 2 - 1, r = Math.sqrt(1 - y * y), d = o.dag || 0; q.om = q.o = (o.om || 1) * (.6 + Math.random() * .7); q.v = [Math.cos(a) * r * h, y * h + (o.yuk || 0), Math.sin(a) * r * h]; q.g = o.g || 0; q.b = (o.b || .07) * (.6 + Math.random() * .8); q.c = c; q.k = o.k || 1.4; P[i * 3] = p[0] + (Math.random() - .5) * d; P[i * 3 + 1] = p[1] + (Math.random() - .5) * d; P[i * 3 + 2] = p[2] + (Math.random() - .5) * d; } },
    kare(dt) { for (let i = 0; i < N; i++) { const q = L[i]; if (q.o <= 0) { B[i] = 0; continue; } q.o -= dt; const u = Math.max(0, q.o / q.om), e = Math.sin(PI * Math.min(1, u * 1.15)) * q.k; q.v[1] -= q.g * dt; for (let k = 0; k < 3; k++) { P[i * 3 + k] += q.v[k] * dt; q.v[k] *= 1 - 1.4 * dt; } C[i * 3] = q.c.r * e; C[i * 3 + 1] = q.c.g * e; C[i * 3 + 2] = q.c.b * e; B[i] = q.b; } ['position', 'color', 'boy'].forEach(a => g.attributes[a].needsUpdate = true); }
  };
})();
})();
