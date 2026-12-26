/* BVLobi: 3D salon. Sahne, isik, kamera, yurume, hayvanlar, eklentiler. Ag ve arayuz uyg.js'te. */
(function () {
'use strict';
var T = THREE, PI = Math.PI, B = window.BVLobi = {};
var sik = function (v, a, b) { return v < a ? a : v > b ? b : v; }, kar = function (a, b, k) { return a + (b - a) * k; }, yak = function (a, b, h, dt) { return b + (a - b) * Math.exp(-h * dt); };
var yum = function (k) { k = sik(k, 0, 1); return k * k * (3 - 2 * k); };
var aciFark = function (a, b) { return Math.atan2(Math.sin(b - a), Math.cos(b - a)); };
var YOL = 'lobi/', X0 = 9, Z0 = 7, LY = 2.95, LZ = -4.3, LX = 4.75, MD0 = -.9;   // salon.py ile ayni
B.KAPI = [-7.0, -4.6, -2.2, .2, 2.6];
var S = B.d = { hazir: false, t: 0, dt: 0, oyuncular: new Map(), benId: 'ben', kalite: 'yuksek', kam: 0, gece: 1, mod: null, duraklat: false, giris: { x: 0, z: 0, kos: false, zipla: false } };
var cizer, sahne, kamera, hedefRT, doku = {}, U = { uGun: { value: 0 }, uT: { value: 0 }, uEnvG: { value: .8 }, uNabiz: { value: 1 } }, salonMat = {}, fener;
var LG, yuklenen = {}, nokta = [], eklentiler = [], kareler = [], katman;

/* ================= cizim ================= */
function kurCizer(tuval) {
  cizer = B.cizer = new T.WebGLRenderer({ canvas: tuval, antialias: false, powerPreference: 'high-performance' });
  cizer.outputEncoding = T.LinearEncoding; cizer.toneMapping = T.NoToneMapping; cizer.shadowMap.enabled = true; cizer.shadowMap.type = T.PCFSoftShadowMap; cizer.info.autoReset = false;
  sahne = B.sahne = new T.Scene(); kamera = B.kamera = new T.PerspectiveCamera(58, 1, .08, 160); kamera.position.set(6, 3, 6); sahne.fog = new T.FogExp2(0x0b1626, .006);
  LG = new T.GLTFLoader(); SP.kur();
}
/* son islem: HDR hedef -> parlama -> ton esleme */
var SP = {
  kur: function () {
    this.k = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.s = new T.Scene(); this.s.add(this.q);
    var V = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
    var M = function (f, u) { return new T.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform vec2 p;' + f, uniforms: Object.assign({ t: { value: null }, p: { value: new T.Vector2() } }, u || {}), depthTest: false, depthWrite: false }); };
    this.esik = M('void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)<.5?-1.:1.);vec3 s=min(texture2D(t,v+o*p).rgb,vec3(12.));float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(.95,2.2,l)/(1.+l*.25);}gl_FragColor=vec4(c*.25,1.);}');
    this.in = M('void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+vec2(p.x,-p.y)).rgb+texture2D(t,v+vec2(-p.x,p.y)).rgb;gl_FragColor=vec4(c/8.,1.);}');
    this.cik = M('uniform sampler2D b;uniform float k;void main(){vec3 c=vec3(0.);c+=texture2D(t,v+vec2(p.x*2.,0.)).rgb+texture2D(t,v-vec2(p.x*2.,0.)).rgb+texture2D(t,v+vec2(0.,p.y*2.)).rgb+texture2D(t,v-vec2(0.,p.y*2.)).rgb;c+=2.*(texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+vec2(p.x,-p.y)).rgb+texture2D(t,v+vec2(-p.x,p.y)).rgb);gl_FragColor=vec4(c/12.*k+texture2D(b,v).rgb,1.);}', { b: { value: null }, k: { value: .8 } });
    this.son = M(['uniform sampler2D b;uniform float g,e,z,w;uniform vec3 kr;',
      'vec3 aces(vec3 x){x=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*x;vec3 a=x*(x+.0245786)-.000090537,c=x*(.983729*x+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/c),0.,1.);}',
      'float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}',
      'void main(){vec3 c=texture2D(t,v).rgb;vec3 l=texture2D(b,v).rgb;c+=l*g;c*=e;c=aces(c*1.35);c=pow(c,vec3(1./2.2));',
      'float y=dot(c,vec3(.299,.587,.114));c=mix(vec3(y),c,1.10);c*=mix(vec3(.965,.99,1.045),vec3(1.028,1.,.962),smoothstep(.08,.75,y));vec2 q=v-.5;c*=1.-dot(q,q)*.52*(1.-w);c*=mix(vec3(1.),kr,w);c+=(h(v*937.+fract(z))-.5)/170.;gl_FragColor=vec4(c,1.);}'].join('\n'),
      { b: { value: null }, g: { value: .55 }, e: { value: 1 }, z: { value: 0 }, w: { value: 0 }, kr: { value: new T.Vector3(1, 1, 1) } });
  },
  boyut: function (w, h) {
    [].concat(this.h || [], this.d || [], this.y || []).forEach(function (r) { r.dispose(); });
    var o = { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }, i;
    var ms = cizer.capabilities.isWebGL2 && S.kalite !== 'dusuk'; this.h = ms ? new T.WebGLMultisampleRenderTarget(w, h, { type: T.HalfFloatType, format: T.RGBAFormat }) : new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, format: T.RGBAFormat }); if (ms) this.h.samples = 2;
    this.d = []; this.y = []; var a = w >> 1, b = h >> 1;
    for (i = 0; i < 5; i++) { this.d.push(new T.WebGLRenderTarget(Math.max(2, a), Math.max(2, b), o)); if (i < 4) this.y.push(new T.WebGLRenderTarget(Math.max(2, a), Math.max(2, b), o)); a >>= 1; b >>= 1; }
  },
  gec: function (m, gir, cik) { this.q.material = m; m.uniforms.t.value = gir; cizer.setRenderTarget(cik); cizer.render(this.s, this.k); },
  ciz: function (sah, kam) {
    cizer.info.reset(); cizer.setRenderTarget(this.h); cizer.clear(); cizer.render(sah, kam); var i, d = this.d, y = this.y;
    this.esik.uniforms.p.value.set(.5 / d[0].width, .5 / d[0].height); this.gec(this.esik, this.h.texture, d[0]);
    for (i = 1; i < 5; i++) { this.in.uniforms.p.value.set(.5 / d[i - 1].width, .5 / d[i - 1].height); this.gec(this.in, d[i - 1].texture, d[i]); }
    var g = d[4]; for (i = 3; i >= 0; i--) { this.cik.uniforms.p.value.set(.5 / g.width, .5 / g.height); this.cik.uniforms.b.value = d[i].texture; this.gec(this.cik, g.texture, y[i]); g = y[i]; }
    this.son.uniforms.b.value = g.texture; this.son.uniforms.z.value = S.t; this.gec(this.son, this.h.texture, null);
  }
};
B.sonIslem = function () { return SP.son.uniforms; };
function boyutla() {
  var w = innerWidth, h = innerHeight, o = Math.min(devicePixelRatio || 1, S.kalite === 'yuksek' ? 1.25 : S.kalite === 'orta' ? 1 : .7, Math.sqrt((S.kalite === 'yuksek' ? 1800000 : S.kalite === 'orta' ? 1200000 : 800000) / Math.max(1, w * h)));
  cizer.setPixelRatio(1); cizer.setSize(Math.round(w * o), Math.round(h * o), false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); SP.boyut(Math.round(w * o), Math.round(h * o));
}
B.kaliteAyarla = function (k) { S.kalite = k; if (fener) { fener.shadow.mapSize.set(k === 'yuksek' ? 1024 : 512, k === 'yuksek' ? 1024 : 512); if (fener.shadow.map) { fener.shadow.map.dispose(); fener.shadow.map = null; } fener.castShadow = k !== 'dusuk'; } S.oyuncular.forEach(function (o) { if (o.tuy) o.tuy.ayarla(k); }); boyutla(); };

/* pismis isikli malzeme: isik haritasi x renk + ortam yansimasi (salona gore duzeltilmis) + gercek zamanli golge */
var IH = { gece: null, gun: null };
/* salon temaları: her açılışta sıradaki (aynısı üst üste gelmez). duvar/lambri yeniden boyanır, kumaş ve boyalı eşyanın tonu döner */
var TEMALAR = [
  { ad: 'Turkuaz', fener: ['#f5c04a', '#e8765a', '#f7e9cf'] },
  { ad: 'Gül Bahçesi', duvar: '#c9687f', lambri: '#f0d9c8', don: 2.2, fener: ['#ff8fb1', '#ffd3a8', '#fff0f4'] },
  { ad: 'Orman Evi', duvar: '#5f8f4e', lambri: '#a8713f', don: -1.0, fener: ['#c8e66b', '#ffb13d', '#fff3c4'] },
  { ad: 'Gece Mavisi', duvar: '#3f55a8', lambri: '#55406e', don: .9, fener: ['#7fd4ff', '#b79cff', '#ffe08a'] },
  { ad: 'Kayısı', duvar: '#dd8f4c', lambri: '#7c5a46', don: -2.1, fener: ['#ff6b4a', '#ffd451', '#4cc9b0'] },
  { ad: 'Lavanta', duvar: '#8a72b8', lambri: '#e6dcef', don: 1.6, fener: ['#d8b4ff', '#ff9fc4', '#a8e6ff'] }
];
var TEMA = (function () { var i = 0; try { i = (+(localStorage.getItem('bv_tema') || -1) + 1) % TEMALAR.length; localStorage.setItem('bv_tema', i); } catch (e) { } return TEMALAR[i] || TEMALAR[0]; })();
B.tema = TEMA.ad;
function temaU(ad) {
  var boya = (ad === 'duvar' && TEMA.duvar) || (ad === 'lambri' && TEMA.lambri), don = (ad === 'kumas' || ad === 'boya') ? (TEMA.don || 0) : 0;
  return { c: { value: new T.Color(boya || '#ffffff').convertSRGBToLinear() }, k: { value: boya ? .92 : 0 }, d: { value: don } };
}
function susle() {   // temaya uygun kâğıt fenerler
  var g = new T.SphereGeometry(.3, 18, 14), kap = new T.CylinderGeometry(.09, .09, .07, 10), ip = new T.CylinderGeometry(.008, .008, 1, 5), koyu = new T.MeshBasicMaterial({ color: 0x3a2a22 });
  var M = TEMA.fener.map(function (c) { var r = new T.Color(c).convertSRGBToLinear(); return new T.MeshStandardMaterial({ color: r, emissive: r, emissiveIntensity: .55, roughness: .8 }); });
  [[-5.6, 4.0, -3.6], [-3.2, 4.35, 2.6], [-.6, 4.5, -2.8], [2.2, 4.2, 3.4], [4.6, 4.4, -.6], [6.2, 3.9, -4.0], [-6.0, 4.3, 1.0], [5.4, 4.1, 2.0], [1.0, 4.65, .6]].forEach(function (p, i) {
    var f = new T.Mesh(g, M[i % 3]); f.position.set(p[0], p[1], p[2]); f.scale.set(1, .82 + (i % 3) * .14, 1); sahne.add(f);
    [-1, 1].forEach(function (y) { var k = new T.Mesh(kap, koyu); k.position.set(p[0], p[1] + y * .3 * f.scale.y, p[2]); sahne.add(k); });
    var s = new T.Mesh(ip, koyu), u = 5.3 - p[1] - .3 * f.scale.y; s.scale.y = u; s.position.set(p[0], 5.3 - u / 2, p[2]); sahne.add(s);
  });
}
function salonMalz(ad) {
  var D = { zemin: 1, tavan: 1, guverte: 1, ahsap: 1, kiris: 'ahsap', lambri: 1, duvar: 1, kumas: 1, tugla: 1 }, KA = { boya: [.42, 0], cila: [.16, 0], metal: [.34, .45], cam: [.05, 0], yaprak: [.55, 0], isik: [.5, 0], fener: [.8, 0], neon: [.4, 0] };
  if (ad === 'isik' || ad === 'neon' || ad === 'fener') {
    var g = { isik: 5.5, neon: 3.4, fener: 1.7 }[ad], mm = new T.MeshBasicMaterial({ vertexColors: true, fog: true });
    mm.onBeforeCompile = function (s) { s.uniforms.uNabiz = U.uNabiz; s.uniforms.uT = U.uT; s.uniforms.uGun = U.uGun; s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = 'uniform float uT,uGun,uNabiz;varying vec3 vW;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat fz=floor(vW.x*3.1)*1.7+floor(vW.z*3.3)*2.3+floor(vW.y*2.1);diffuseColor.rgb*=' + g.toFixed(1) + '*mix(1.,.45,uGun)*(' + (ad === 'neon' ? '.94+.06*sin(uT*31.)*step(.985,sin(uT*.7+fz*.05))+.05*uNabiz' : '.88+.12*sin(uT*1.3+fz)') + ');'); };
    mm.customProgramCacheKey = function () { return 'bvis' + ad; }; return mm;
  }
  var d = D[ad] === 1 ? ad : D[ad], k = KA[ad] || [1, 0], m = new T.MeshStandardMaterial({ vertexColors: true, roughness: k[0], metalness: k[1], side: ad === 'yaprak' ? T.DoubleSide : T.FrontSide });
  if (d) { m.map = dk(d, true); m.normalMap = dk(d + '_n'); m.roughnessMap = dk(d + '_r'); m.normalScale.set(.75, .75); }
  m.lightMap = IH.gece; m.lightMap2 = IH.gun; m.envMapIntensity = 1;
  var tu = temaU(ad);
  m.onBeforeCompile = function (s) {
    s.uniforms.uTema = tu.c; s.uniforms.uTemaK = tu.k; s.uniforms.uDon = tu.d;
    s.fragmentShader = 'uniform vec3 uTema;uniform float uTemaK,uDon;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{vec3 c=diffuseColor.rgb;vec3 k=vec3(.57735);c=c*cos(uDon)+cross(k,c)*sin(uDon)+k*dot(k,c)*(1.-cos(uDon));float l=dot(c,vec3(.3,.59,.11));diffuseColor.rgb=mix(max(c,0.),uTema*clamp(l*3.2,.25,1.25),uTemaK);}');
    s.uniforms.uGun = U.uGun; s.uniforms.uLM2 = { value: IH.gun }; s.uniforms.uEnvG = U.uEnvG;
    s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = 'varying vec3 vW;uniform float uGun,uEnvG;uniform sampler2D uLM2;\n' + s.fragmentShader
      .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
      .replace('#include <lights_fragment_begin>', 'GeometricContext geometry;geometry.position=-vViewPosition;geometry.normal=normal;geometry.viewDir=normalize(vViewPosition);')
      .replace('#include <lights_fragment_maps>', [
        'vec3 LA=texture2D(lightMap,vUv2).rgb,LB=texture2D(uLM2,vUv2).rgb;LA*=LA;LB*=LB;',           // sRGB ~ kare
        'vec3 Li=mix(LA,LB,uGun)*2.;float gl=getShadowMask();Li*=mix(.42,1.,gl);',
        // normal haritasi pismis isikta da hissedilsin
        'vec3 gN=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));gN*=sign(dot(gN,geometry.viewDir));vec3 yk=normalize((viewMatrix*vec4(.25,1.,.35,0.)).xyz);Li*=clamp(1.+(dot(normal,yk)-dot(gN,yk))*.9,.5,1.5);',
        'reflectedLight.indirectDiffuse+=Li*BRDF_Diffuse_Lambert(material.diffuseColor)*PI;',
        '#ifdef USE_ENVMAP\nvec3 rv=reflect(-geometry.viewDir,normal);rv=normalize(mix(rv,normal,material.specularRoughness*material.specularRoughness));vec3 rw=inverseTransformDirection(rv,viewMatrix);',
        'if(vW.x<9.2){vec3 mx=(vec3(9.,6.2,7.)-vW)/rw,mn=(vec3(-9.,0.,-7.)-vW)/rw,f=max(mx,mn);float ds=min(min(f.x,f.y),f.z);rw=vW+rw*ds-vec3(0.,1.9,.6);}',
        'vec3 en=textureCubeUV(envMap,vec3(rw.x*-1.*flipEnvMap*-1.,rw.yz),material.specularRoughness).rgb*uEnvG;float lm=dot(Li,vec3(.3,.6,.1));en*=clamp(.25+lm*.9,0.,1.);',
        'float nv=clamp(dot(normal,geometry.viewDir),0.,1.);vec3 fr=material.specularColor+(max(vec3(1.-material.specularRoughness),material.specularColor)-material.specularColor)*pow(1.-nv,5.);reflectedLight.indirectSpecular+=en*fr;\n#endif'].join('\n'))
      .replace('#include <lights_fragment_end>', '');
  };
  m.customProgramCacheKey = function () { return 'bvsalon' + (d ? 1 : 0); };
  return m;
}
function dk(ad, srgb) { if (!doku[ad]) { var t = doku[ad] = yukT(YOL + 'doku/' + ad + '.jpg'); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.encoding = T.sRGBEncoding; t.flipY = false; } return doku[ad]; }
var bekT = []; function yukT(u) { var t; bekT.push(new Promise(function (ok) { t = new T.TextureLoader().load(u, ok, undefined, ok); })); return t; }
var glb = function (u) { return yuklenen[u] || (yuklenen[u] = new Promise(function (ok, no) { LG.load(u, ok, undefined, no); })); };
B.glb = glb;

/* ================= kurulum ================= */
B.kur = function (o) {
  katman = B.katman = o.katman; S.kalite = o.kalite || 'yuksek'; kurCizer(o.tuval);
  IH.gece = yukT(YOL + 'isik_gece.jpg'); IH.gun = yukT(YOL + 'isik_gunduz.jpg'); IH.gece.flipY = IH.gun.flipY = false; IH.gece.generateMipmaps = IH.gun.generateMipmaps = true;
  addEventListener('resize', boyutla); boyutla(); girdiKur(o.tuval);
  return glb(YOL + 'salon.glb').then(function (g) {
    g.scene.traverse(function (m) {
      if (!m.isMesh) return; var ad = m.material.name; m.material = salonMat[ad] = salonMalz(ad); m.matrixAutoUpdate = false; m.updateMatrix();
      m.receiveShadow = !/isik|neon|fener/.test(ad); m.castShadow = false; m.name = 'salon_' + ad; if (ad === 'tavan' || ad === 'kiris') (B.tavan = B.tavan || []).push(m);
    });
    sahne.add(g.scene); isiklar(); gokyuzu(); kapilar(); ates(); ortam(); cephe(); susle(); disDunya(); return Promise.all(bekT);
  }).then(function () { yansima(); (B.sahneHazir || []).forEach(function (f) { f(); }); S.hazir = true; son = performance.now(); requestAnimationFrame(dongu); });
};
function yansima() {
  var k = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType, format: T.RGBAFormat, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), c = new T.CubeCamera(.1, 60, k), p = new T.PMREMGenerator(cizer);
  c.position.set(0, 1.9, .6); c.update(cizer, sahne); var e = B.ortamRT = p.fromCubemap(k.texture); Object.keys(salonMat).forEach(function (a) { var m = salonMat[a]; if (m.isMeshStandardMaterial) { m.envMap = e.texture; m.needsUpdate = true; } });
  sahne.environment = e.texture; k.dispose(); p.dispose();
}
B.yansimaYenile = function () { var e = B.ortamRT; sahne.environment = null; Object.keys(salonMat).forEach(function (a) { if (salonMat[a].isMeshStandardMaterial) { salonMat[a].envMap = null; salonMat[a].needsUpdate = true; } }); yansima(); if (e) e.dispose(); };
function isiklar() {   // yalniz hareketli seyler icin; salonun isigi pismis
  fener = new T.SpotLight(0xffd7a3, 1.5, 26, 1.02, .55, 1.1); fener.position.set(0, 7.0, .4); fener.target.position.set(0, 0, 0); fener.castShadow = S.kalite !== 'dusuk'; fener.shadow.mapSize.set(1024, 1024); fener.shadow.radius = 5; fener.shadow.bias = -.0006; fener.shadow.normalBias = .02; fener.shadow.camera.near = 1; fener.shadow.camera.far = 14; sahne.add(fener, fener.target);
  B.hemi = new T.HemisphereLight(0xffe3c0, 0x8a6148, .62); sahne.add(B.hemi);
  B.dolgu = new T.DirectionalLight(0x9fc4ff, .28); B.dolgu.position.set(6, 4, -2); sahne.add(B.dolgu); B.fener = fener;
  B.atesIsik = new T.PointLight(0xff7a2e, 1.1, 6, 1.6); B.atesIsik.position.set(-1.2, .8, 5.6); sahne.add(B.atesIsik); B.atesIsik2 = new T.PointLight(0xff7a2e, 1.6, 8, 1.5); B.atesIsik2.position.set(13.5, .9, -.5); sahne.add(B.atesIsik2);
}
/* gok, yildiz, sehir, kar */
function gokyuzu() {
  var g = B.gok = new T.Mesh(new T.SphereGeometry(120, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { uGun: U.uGun, uT: U.uT }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: ['varying vec3 p;uniform float uGun,uT;float h(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}',
      'void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec3 g=mix(vec3(.16,.13,.30),vec3(.012,.022,.075),pow(y,.45));g+=vec3(.42,.17,.13)*exp(-y*11.)*.55;',
      'vec3 c=floor(d*95.),f=fract(d*95.)-.5;float r=h(c);float st=step(.986,r)*smoothstep(.34,.0,length(f))*(.55+.45*sin(uT*(1.+r*3.)+r*90.));g+=vec3(1.,.95,.85)*st*2.2*smoothstep(.04,.3,y);',
      'vec3 ay=normalize(vec3(.86,.42,-.05));float m=dot(d,ay);g+=vec3(1.,.95,.82)*(smoothstep(.9982,.9986,m)*2.4+pow(max(m,0.),220.)*.35+pow(max(m,0.),18.)*.05);',
      'vec3 G=mix(vec3(.80,.90,.98),vec3(.26,.52,.86),pow(y,.6));float b=0.;vec2 q=d.xz/(d.y+.18)*1.6+uT*.004;for(int i=0;i<4;i++){float k=pow(2.,float(i));b+=(sin(q.x*k+1.3*sin(q.y*k*1.3+uT*.01))*sin(q.y*k*1.1+1.7*sin(q.x*k*.9)))/k;}G=mix(G,vec3(1.),smoothstep(.25,1.2,b)*.75*smoothstep(0.,.2,d.y));',
      'float kc=.3+.08*sin(d.x*4.+sin(d.z*5.+uT*.07)+uT*.045);float kp=exp(-pow((d.y-kc)*8.,2.))*(.62+.38*sin(d.x*38.+d.z*31.+3.*sin(uT*.16+d.x*9.)));g+=mix(vec3(.05,.34,.27),vec3(.22,.13,.42),smoothstep(kc-.04,kc+.12,d.y))*kp*.55*(.65+.35*sin(d.z*3.+uT*.09));',
      'gl_FragColor=vec4(mix(g,G*1.15,uGun),1.);}'].join('\n') })); g.renderOrder = -10; g.frustumCulled = false; sahne.add(g);
  // sehir silueti
  var c = document.createElement('canvas'), x = c.getContext('2d'), i, j, k; c.width = 2048; c.height = 256; var r = (function (s) { return function () { s = s * 16807 % 2147483647; return s / 2147483647; }; })(11);
  for (k = 0; k < 2; k++) for (i = 0; i < 2048;) { var w = 26 + r() * 60, h = (k ? 40 : 90) + r() * (k ? 70 : 130) * (r() > .8 ? 1.2 : .7); x.fillStyle = k ? '#101a30' : '#1a2542'; x.fillRect(i, 256 - h, w - (r() > .6 ? 8 : 0), h); for (j = 0; j < w * h / 190; j++) if (r() > .45) { x.fillStyle = ['#ffd58a', '#ffb765', '#fff0c8', '#9ad7ff'][r() * 4 | 0]; x.globalAlpha = .35 + r() * .65; x.fillRect(i + 4 + Math.floor(r() * (w - 12) / 7) * 7, 256 - h + 6 + Math.floor(r() * (h - 14) / 10) * 10, 3, 4); x.globalAlpha = 1; } i += w * .9; }
  var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = T.RepeatWrapping; t.repeat.x = 2; var s = B.sehir = new T.Mesh(new T.CylinderGeometry(85, 85, 17, 64, 1, true), new T.MeshBasicMaterial({ map: t, side: T.BackSide, transparent: true, alphaTest: .02, fog: false, color: 0xffffff })); s.position.y = 1.5; sahne.add(s);
  // karli bahce
  var bg = new T.PlaneGeometry(120, 120, 60, 60), p = bg.attributes.position; for (i = 0; i < p.count; i++) { var a = p.getX(i), b = p.getY(i), u = Math.max(0, Math.hypot(a - 13, b) - 12); p.setZ(i, (Math.abs(a) <= 16 && b <= -6 && b >= -32) || (a > 15 && a < 75 && Math.abs(b) < 18) ? -.05 : Math.sin(a * .21) * Math.cos(b * .17) * .5 * Math.min(1, u / 8) + u * u * .0016); } bg.computeVertexNormals();
  var yer = new T.Mesh(bg, new T.MeshLambertMaterial({ color: 0xaebede })); yer.rotation.x = -PI / 2; yer.position.y = -.5; yer.name = 'kar'; sahne.add(yer); B.karYer = yer;
  var cg = new T.ConeGeometry(1, 2.2, 7), cm = new T.MeshLambertMaterial({ color: 0xffffff, vertexColors: false }), n = 46, im = new T.InstancedMesh(cg, cm, n * 3), M = new T.Matrix4(), co = new T.Color(); k = 0;
  for (i = 0; i < n; i++) { var an = r() * 6.283, R = 17 + r() * 26, tx = 13 + Math.cos(an) * R, tz = Math.sin(an) * R; if (tx < 10 && Math.abs(tz) < 9) { tx += 34; } if (tx > 16 && tx < 75 && Math.abs(tz) < 18) { tz = (tz < 0 ? -1 : 1) * (19 + r() * 8); } if (Math.abs(tx) < 16 && tz > 5 && tz < 31) tz = 32 + r() * 8; /* salonun içine ağaç düşmesin */ var bo = .8 + r() * 1.1; for (j = 0; j < 3; j++) { M.compose(new T.Vector3(tx, (.6 + j * .95) * bo - .4, tz), new T.Quaternion().setFromEuler(new T.Euler(0, r() * 6, 0)), new T.Vector3((1.35 - j * .34) * bo, .85 * bo, (1.35 - j * .34) * bo)); im.setMatrixAt(k, M); im.setColorAt(k, j === 2 ? co.setRGB(.62, .72, .84) : co.setRGB(.06 + j * .07, .17 + j * .09, .14 + j * .10)); k++; } }
  sahne.add(im);
  var kn = 900, kp = new Float32Array(kn * 3); for (i = 0; i < kn; i++) { kp[i * 3] = 9.3 + r() * 24; kp[i * 3 + 1] = r() * 9; kp[i * 3 + 2] = -14 + r() * 28; if (kp[i * 3] < 14.6 && kp[i * 3 + 2] > 6.4) kp[i * 3 + 2] *= -1; /* salona kar yağmasın */ }
  var kg = new T.BufferGeometry(); kg.setAttribute('position', new T.BufferAttribute(kp, 3)); kg.boundingSphere = new T.Sphere(new T.Vector3(18, 4, 0), 30);
  B.kar = new T.Points(kg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.uT, uB: { value: innerHeight } }, vertexShader: 'uniform float uT,uB;varying float a;void main(){vec3 p=position;float s=fract(p.x*7.3+p.z*3.1);p.y=mod(p.y-uT*(.45+.4*s),9.)-.4;p.x+=sin(uT*.6+s*40.)*.35;p.x=max(p.x,9.25);p.z+=cos(uT*.5+s*30.)*.3;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=uB*.035*(.5+.7*s)/-m.z;a=smoothstep(-.4,.2,p.y)*.8;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.05,1.1,1.25),smoothstep(.5,.1,d)*a);}' })); sahne.add(B.kar);
  // cam: pencere/kapi yansimasi
  var cam = new T.MeshStandardMaterial({ color: 0x0a1420, roughness: .06, metalness: 0, transparent: true, opacity: .16, envMapIntensity: 1.4 });
  [[3.6, 1.7, 3.4, 2.02], [1.44, 1.44, 0, 6.05]].forEach(function (q) { var m = new T.Mesh(q[0] < 2 ? new T.CircleGeometry(.72, 32) : new T.PlaneGeometry(q[0], q[1]), cam); m.rotation.y = -PI / 2; m.position.set(8.98, q[3], q[2]); sahne.add(m); });
}
/* somine ve teras atesi */
function ates() {
  var V = 'attribute vec3 a;uniform float uT;varying float f;varying vec2 v;varying float s;void main(){v=uv;f=fract(uT*(.55+.35*a.x)+a.y);s=a.z;vec3 o=instanceMatrix[3].xyz;float b=(1.-f)*(.55+.45*a.z);o.y+=f*f*.35+f*.5*(.7+.5*a.z);o.x+=sin(uT*3.+a.y*40.)*.07*f;o.z+=cos(uT*2.6+a.x*40.)*.06*f;vec4 m=viewMatrix*vec4(o,1.);m.xy+=position.xy*b*.62*vec2(.8,1.25);gl_Position=projectionMatrix*m;}',
    F = 'varying float f;varying vec2 v;varying float s;void main(){vec2 q=v-.5;q.y+=.1;float d=length(q*vec2(1.25,1.));float k=smoothstep(.5,.0,d);vec3 c=mix(vec3(3.2,1.7,.45),vec3(2.0,.35,.06),smoothstep(.0,.7,f));gl_FragColor=vec4(c*k*smoothstep(0.,.12,f)*(1.-f)*1.1,1.);}';
  var mt = new T.ShaderMaterial({ vertexShader: V, fragmentShader: F, uniforms: { uT: U.uT }, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  [[-1.2, .22, 6.28, .42, .10, 26], [13.5, .16, -.5, .26, .26, 34]].forEach(function (q) { var g = new T.PlaneGeometry(1, 1), n = q[5], a = new Float32Array(n * 3), m = new T.InstancedMesh(g, mt, n), M = new T.Matrix4(); for (var i = 0; i < n; i++) { a[i * 3] = Math.random(); a[i * 3 + 1] = Math.random(); a[i * 3 + 2] = Math.random(); M.setPosition(q[0] + (Math.random() - .5) * 2 * q[3], q[1], q[2] + (Math.random() - .5) * 2 * q[4]); m.setMatrixAt(i, M); } g.setAttribute('a', new T.InstancedBufferAttribute(a, 3)); m.frustumCulled = false; sahne.add(m); });
  // kivilcim/toz: isik huzmesinde suzulen toz
  var n = 160, p = new Float32Array(n * 3); for (var i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 15; p[i * 3 + 1] = Math.random() * 5; p[i * 3 + 2] = (Math.random() - .5) * 12; }
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.boundingSphere = new T.Sphere(new T.Vector3(), 20);
  sahne.add(new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: U.uT }, vertexShader: 'uniform float uT;varying float a;void main(){vec3 p=position;p.y=mod(p.y+uT*.05,5.);p.x+=sin(uT*.2+p.z)*.5;p.z+=cos(uT*.17+p.x)*.4;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=9./-m.z;a=.35*sin(uT+position.x*9.)+.45;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.8,.5)*smoothstep(.5,.0,d)*a*.35,1.);}' })));
}
/* evin dis cephesi ve karli cati (terastan gorunur) */
function cephe() {
  var s = new T.Shape(); s.moveTo(-7.5, -.5); s.lineTo(7.5, -.5); s.lineTo(7.5, 5.15); s.lineTo(0, 7.4); s.lineTo(-7.5, 5.15);
  var del = function (z0, z1, y0, y1) { var h = new T.Path(); h.moveTo(-z0, y0); h.lineTo(-z0, y1); h.lineTo(-z1, y1); h.lineTo(-z1, y0); s.holes.push(h); }; del(-3.4, .4, 0, 3); del(1.6, 5.2, 1.15, 2.9); var y = new T.Path(); y.absarc(0, 6.05, .72, 0, 2 * PI, true); s.holes.push(y);
  var g = new T.ShapeGeometry(s, 24), uv = g.attributes.uv, p = g.attributes.position; for (var i = 0; i < uv.count; i++) uv.setXY(i, p.getY(i) * .5, p.getX(i) * .5); var d = dk('tavan', true).clone(); d.needsUpdate = true; var m = new T.Mesh(g, new T.MeshStandardMaterial({ map: d, color: 0xb98a68, roughness: .8 })); m.rotation.y = PI / 2; m.position.x = X0 + .13; m.receiveShadow = true; sahne.add(m); bekT.push(new Promise(function (ok) { var im = dk('tavan').image; if (im) ok(); else { var z = setInterval(function () { if (dk('tavan').image) { d.image = dk('tavan').image; d.needsUpdate = true; clearInterval(z); ok(); } }, 60); } }));
  var kar_ = new T.MeshStandardMaterial({ color: 0xdfe9ff, roughness: .9 }), e = Math.atan2(2.1, 7), u = Math.hypot(8, 2.4); [-1, 1].forEach(function (q) { var c = new T.Mesh(new T.BoxGeometry(19.6, .26, u), kar_); c.position.set(.35, 6.36, q * 3.85); c.rotation.x = q * e; c.castShadow = false; c.name = 'cati'; sahne.add(c); (B.tavan = B.tavan || []).push(c); });
}
function disDunya() {   // kapidan ve pencereden gorunen: isikli evler, ampul ipi, suslu camlar, kardan adam
  var lam = function (c) { return new T.MeshLambertMaterial({ color: new T.Color(c).convertSRGBToLinear() }); }, isik = function (c) { return new T.MeshBasicMaterial({ color: new T.Color(c).convertSRGBToLinear() }); };
  var koy = function (g, m, x, y, z, ry) { var q = new T.Mesh(g, m); q.position.set(x, y, z); q.rotation.y = ry || 0; q.matrixAutoUpdate = false; q.updateMatrix(); sahne.add(q); return q; };
  var cati = lam('#e9f1ff'), pen = isik('#ffd27a'), kapi = lam('#5a3424'), govde = ['#c8584a', '#4f8f9c', '#d9a25a', '#7c5f9e', '#5f8f5a'].map(lam);
  [[49, -22, 0], [55, -20.5, 1], [57, -27, 2], [49, 22, 3], [55, 26, 4], [58, 20.5, 0], [42, -23, 1]].forEach(function (p, i) {
    var w = 2.6 + (i % 3) * .5, h = 1.9 + (i % 2) * .8, x = p[0], z = p[1];
    koy(new T.BoxGeometry(w, h, w), govde[p[2]], x, h / 2 - .45, z); koy(new T.ConeGeometry(w * .86, 1.4, 4), cati, x, h + .25, z, PI / 4); koy(new T.BoxGeometry(.32, .9, .32), kapi, x, h + .6, z + w * .25);
    [-.28, .28].forEach(function (k) { koy(new T.BoxGeometry(.04, .5, .42), pen, x - w / 2 - .01, h * .55 - .2, z + k * w); }); koy(new T.BoxGeometry(.05, 1, .6), kapi, x - w / 2 - .01, .05, z);
  });
  var ampul = new T.SphereGeometry(.09, 8, 6), R = ['#ff6b57', '#ffd451', '#4cc9b0', '#7fb8ff', '#ff9fc4'].map(isik), direk = lam('#6b4a32'), ipM = lam('#3a3030');
  [-6.5, 2.6, 6.5].forEach(function (z) { koy(new T.CylinderGeometry(.08, .1, 3.6, 8), direk, 16.4, 1.3, z); });
  [[-6.5, 2.6], [2.6, 6.5]].forEach(function (a) { for (var i = 0; i <= 14; i++) { var u = i / 14, z = a[0] + (a[1] - a[0]) * u, y = 3.05 - Math.sin(u * PI) * .65; koy(ampul, R[i % 5], 16.4, y, z); if (i < 14) koy(new T.BoxGeometry(.015, .015, .5), ipM, 16.4, 3.1 - Math.sin((u + 1 / 28) * PI) * .65, z + .23); } });
  var cam = lam('#2f6b4a'), yildiz = isik('#ffe08a');
  [[17.5, -5.2, 1.1], [18.4, 7.4, 1.45], [17.2, 6, .95]].forEach(function (p) { var x = p[0], z = p[1], s = p[2]; for (var j = 0; j < 3; j++) koy(new T.ConeGeometry((1.1 - j * .26) * s, 1.1 * s, 9), cam, x, (.35 + j * .62) * s - .25, z); for (var i = 0; i < 14; i++) { var u = i / 14, a = i * 2.4, r = (1 - u) * .95 * s + .08; koy(ampul, R[i % 5], x + Math.cos(a) * r, (.05 + u * 2) * s - .2, z + Math.sin(a) * r); } koy(new T.OctahedronGeometry(.18 * s), yildiz, x, 2.25 * s - .2, z); });
  var kar = lam('#f4f8ff'), komur = lam('#22222a'), bx = 15.4, bz = -3.6;
  [[.62, .1], [.44, .92], [.3, 1.52]].forEach(function (q) { koy(new T.SphereGeometry(q[0], 20, 14), kar, bx, q[1], bz); });
  koy(new T.ConeGeometry(.07, .34, 8), lam('#ff8a2a'), bx - .4, 1.52, bz).rotation.z = PI / 2; [-.11, .11].forEach(function (k) { koy(new T.SphereGeometry(.045, 8, 6), komur, bx - .27, 1.62, bz + k); }); koy(new T.TorusGeometry(.3, .08, 8, 20), lam('#e2473a'), bx, 1.28, bz).rotation.x = PI / 2; koy(new T.CylinderGeometry(.2, .2, .34, 14), komur, bx, 1.95, bz); koy(new T.CylinderGeometry(.32, .32, .05, 16), komur, bx, 1.79, bz);
  sahne.children.forEach(function (q) { if (q.isMesh && !q.matrixAutoUpdate) q.updateMatrix(); });
}
/* sandalyeler + top havuzu + salincak */
function ortam() {
  // sandalye: tornadan, tek geometri, 8 ornek
  var P = [], ek = function (g, x, y, z, rx, rz) { g.rotateX(rx || 0); g.rotateZ(rz || 0); g.translate(x, y, z); P.push(g); }, cy = function (a, b, h) { return new T.CylinderGeometry(a, b, h, 12); };
  ek(new T.LatheGeometry([[0, .465], [.20, .465], [.235, .475], [.245, .495], [.235, .515], [.2, .522], [0, .515]].map(function (q) { return new T.Vector2(q[0], q[1]); }), 28), 0, 0, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { ek(cy(.022, .017, .48), q[0] * .175, .24, q[1] * .175, q[1] * -.09, q[0] * .09); });
  [-1, 1].forEach(function (q) { ek(cy(.018, .02, .46), q * .19, .72, -.205, -.13, q * -.04); }); [-.095, 0, .095].forEach(function (x) { ek(cy(.011, .011, .42), x, .70, -.225, -.13, 0); });
  var bk = new T.TorusGeometry(.205, .028, 10, 20, PI); bk.scale(1, .42, 1); ek(bk, 0, .93, -.235, -.13, 0);
  var g = birlestir(P), m = new T.MeshStandardMaterial({ color: new T.Color('#a86a38').convertSRGBToLinear(), roughness: .38, map: dk('ahsap', true) });
  B.sandalye = []; for (var i = 0; i < 8; i++) { var a = i * PI / 4 + PI / 8, s = new T.Mesh(g, m); s.castShadow = s.receiveShadow = true; s.position.set(Math.sin(a) * 2.25, .03, Math.cos(a) * 2.25); s.rotation.y = a + PI; sahne.add(s); B.sandalye.push({ m: s, x: s.position.x, z: s.position.z, yon: a + PI, kim: null }); }
  // top havuzu
  var n = 210, bg = new T.SphereGeometry(.105, 14, 10), bm = new T.MeshStandardMaterial({ roughness: .32 }), im = new T.InstancedMesh(bg, bm, n), R = ['#e8765a', '#f5c04a', '#4fa9a0', '#6fa6cc', '#efa3a0', '#f7e9cf'], c = new T.Color(); im.castShadow = false; im.receiveShadow = true;
  var tp = B.toplar = { im: im, p: new Float32Array(n * 3), v: new Float32Array(n * 3), n: n, uyu: 3, dis: new Float32Array(210) };
  for (i = 0; i < n; i++) { var r = Math.sqrt(Math.random()) * .9, q = Math.random() * 6.283; tp.p[i * 3] = -4.9 + Math.cos(q) * r; tp.p[i * 3 + 1] = .2 + Math.random() * .8; tp.p[i * 3 + 2] = .12 + Math.sin(q) * r; im.setColorAt(i, c.set(R[i % 6]).convertSRGBToLinear()); } im.frustumCulled = false; sahne.add(im);
}
function birlestir(L) { var nv = 0, ni = 0; L.forEach(function (g) { nv += g.attributes.position.count; ni += g.index.count; }); var p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), u = new Float32Array(nv * 2), x = new Uint32Array(ni), o = 0, k = 0; L.forEach(function (g) { p.set(g.attributes.position.array, o * 3); n.set(g.attributes.normal.array, o * 3); u.set(g.attributes.uv.array, o * 2); for (var i = 0; i < g.index.count; i++) x[k++] = g.index.array[i] + o; o += g.attributes.position.count; }); var G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(p, 3)); G.setAttribute('normal', new T.BufferAttribute(n, 3)); G.setAttribute('uv', new T.BufferAttribute(u, 2)); G.setIndex(new T.BufferAttribute(x, 1)); return G; }
B.birlestir = birlestir;
var topB = 0;
function sac(x, z) {
  var K = B.toplar, p = K.p, v = K.v, i, say = 0; if (!K) return;
  for (i = 0; i < K.n && say < 70; i++) {
    if (K.dis[i] > 0) continue; var dx = p[i * 3] - x, dz = p[i * 3 + 2] - z; if (Math.hypot(dx, dz) > .75 || Math.random() < .25) continue;
    var a = Math.atan2(dz, dx) + (Math.random() - .5) * 1.2, h = 1.2 + Math.random() * 2.2; v[i * 3] = Math.cos(a) * h; v[i * 3 + 1] = 3 + Math.random() * 3; v[i * 3 + 2] = Math.sin(a) * h; p[i * 3 + 1] = Math.max(p[i * 3 + 1], .55); K.dis[i] = 2 + Math.random(); say++;
  }
  K.uyu = 4;
}
function toplarKare(dt) {
  var K = B.toplar, p = K.p, v = K.v, n = K.n, R = .105, i, j, it, yakin = false, cx = -4.9, cz = .12, RR = 1.02 - R; if (!K) return;
  S.oyuncular.forEach(function (o) { if (o.pos && Math.hypot(o.pos.x - cx, o.pos.z - cz) < 1.5 && o.pos.y < 1.6) yakin = true; }); if (yakin) K.uyu = 1.6; if (K.uyu <= 0) return; K.uyu -= dt;
  S.oyuncular.forEach(function (o) { if (!o.pos) return; var ic = Math.hypot(o.pos.x - cx, o.pos.z - cz) < 1.05; if (ic && o.pos.y < .45 && o.havY > .6) { sac(o.pos.x, o.pos.z); o.havY = 0; } o.havY = ic ? Math.max(o.havY || 0, o.pos.y) : 0; });
  for (i = 0; i < n; i++) if (K.dis[i] > 0) { K.dis[i] -= dt; K.uyu = Math.max(K.uyu, 1.6); if (K.dis[i] <= 0) { K.dis[i] = 0; var rr = Math.sqrt(Math.random()) * .8, aa = Math.random() * 6.283; p[i * 3] = cx + Math.cos(aa) * rr; p[i * 3 + 1] = .5 + Math.random() * .4; p[i * 3 + 2] = cz + Math.sin(aa) * rr; v[i * 3] = v[i * 3 + 1] = v[i * 3 + 2] = 0; } }
  topB = Math.min(topB + dt, 1 / 20); var h = 1 / 60;
  while (topB >= h) {
    topB -= h; for (i = 0; i < n; i++) { v[i * 3 + 1] -= 9.8 * h; for (j = 0; j < 3; j++) { v[i * 3 + j] *= .985; p[i * 3 + j] += v[i * 3 + j] * h; } }
    var H = {}, a, b, k, gx = function (q) { return Math.floor(q / .21); };
    for (i = 0; i < n; i++) { k = gx(p[i * 3]) * 73856093 ^ gx(p[i * 3 + 1]) * 19349663 ^ gx(p[i * 3 + 2]) * 83492791; (H[k] = H[k] || []).push(i); }
    for (i = 0; i < n; i++) for (a = -1; a < 2; a++) for (b = -1; b < 2; b++) for (it = -1; it < 2; it++) {
      var L = H[(gx(p[i * 3]) + a) * 73856093 ^ (gx(p[i * 3 + 1]) + b) * 19349663 ^ (gx(p[i * 3 + 2]) + it) * 83492791]; if (!L) continue;
      for (var q = 0; q < L.length; q++) { j = L[q]; if (j <= i) continue; var dx = p[j * 3] - p[i * 3], dy = p[j * 3 + 1] - p[i * 3 + 1], dz = p[j * 3 + 2] - p[i * 3 + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 < 4 * R * R && d2 > 1e-7) { var d = Math.sqrt(d2), f = (2 * R - d) / d * .42; dx *= f; dy *= f; dz *= f; p[i * 3] -= dx; p[i * 3 + 1] -= dy; p[i * 3 + 2] -= dz; p[j * 3] += dx; p[j * 3 + 1] += dy; p[j * 3 + 2] += dz; var s = .22 / h * .5; v[i * 3] -= dx * s; v[i * 3 + 1] -= dy * s; v[i * 3 + 2] -= dz * s; v[j * 3] += dx * s; v[j * 3 + 1] += dy * s; v[j * 3 + 2] += dz * s; } }
    }
    for (i = 0; i < n; i++) {
      S.oyuncular.forEach(function (o) { if (!o.pos) return; var y = sik(p[i * 3 + 1], o.pos.y + .3, o.pos.y + 1.1), dx = p[i * 3] - o.pos.x, dy = p[i * 3 + 1] - y, dz = p[i * 3 + 2] - o.pos.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6, m = .40 + R; if (d < m) { d = (m - d) / d; p[i * 3] += dx * d; p[i * 3 + 1] += dy * d; p[i * 3 + 2] += dz * d; v[i * 3] += dx * d * 14 + (o.hiz ? o.hiz.x * .25 : 0); v[i * 3 + 1] += Math.abs(dy * d) * 10 + .3; v[i * 3 + 2] += dz * d * 14 + (o.hiz ? o.hiz.z * .25 : 0); } });
      var e = Math.hypot(p[i * 3] - cx, p[i * 3 + 2] - cz); if (e > RR && !K.dis[i]) { var ux = (p[i * 3] - cx) / e, uz = (p[i * 3 + 2] - cz) / e; p[i * 3] = cx + ux * RR; p[i * 3 + 2] = cz + uz * RR; var vn = v[i * 3] * ux + v[i * 3 + 2] * uz; if (vn > 0) { v[i * 3] -= 1.4 * vn * ux; v[i * 3 + 2] -= 1.4 * vn * uz; } }
      var tab = K.dis[i] ? 0 : .1; if (p[i * 3 + 1] < tab + R) { p[i * 3 + 1] = tab + R; if (v[i * 3 + 1] < 0) v[i * 3 + 1] *= -.35; v[i * 3] *= .94; v[i * 3 + 2] *= .94; }
    }
  }
  var A = K.im.instanceMatrix.array; for (i = 0; i < n; i++) { A.fill(0, i * 16, i * 16 + 16); A[i * 16] = A[i * 16 + 5] = A[i * 16 + 10] = K.dis[i] > 0 ? Math.min(1, K.dis[i] / .35) : 1; A[i * 16 + 15] = 1; A[i * 16 + 12] = p[i * 3]; A[i * 16 + 13] = p[i * 3 + 1]; A[i * 16 + 14] = p[i * 3 + 2]; } K.im.instanceMatrix.needsUpdate = true;
}

/* ================= portallar ================= */
var PORT = [];
function kapilar() {
  var R = [[1, .72, .2], [1, .32, .22], [.2, .85, .75], [1, .45, .55], [.28, .62, 1]];
  B.KAPI.forEach(function (x, i) {
    var sh = new T.Shape(); sh.moveTo(-.8, 0); sh.lineTo(-.8, 1.45); sh.absarc(0, 1.45, .8, PI, 0, true); sh.lineTo(.8, 0);
    var g = new T.ShapeGeometry(sh, 24), u = { uT: U.uT, r: { value: new T.Vector3().fromArray(R[i]) }, k: { value: 0 }, im: { value: null }, uv0: { value: 0 } };
    var m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: [
      'varying vec3 p;uniform float uT,k,uv0;uniform vec3 r;uniform sampler2D im;float n(vec2 q){return sin(q.x)*sin(q.y);}',
      'void main(){vec2 c=vec2(p.x,(p.y-1.12)*.82);float d=length(c),a=atan(c.y,c.x);float t=uT*(.5+.6*k);',
      'float s=0.;vec2 q=c*3.2;for(int i=0;i<4;i++){float j=float(i);q=mat2(.8,.6,-.6,.8)*q*1.35+vec2(t*.6,-t*.4);s+=n(q+1.5*n(q.yx*.7+t))/(1.+j*.6);}',
      'float w=.5+.5*sin(a*3.+d*7.-t*3.+s*1.6);float ed=smoothstep(.95,.35,max(abs(p.x)/.8*.93,(p.y-1.45>0.?length(vec2(p.x,p.y-1.45))/.8:abs(p.x)/.8)));',
      'vec3 o=r*(.10+.55*w*w+.35*max(s,0.));o+=mix(r,vec3(1.),.18)*pow(1.-ed,4.)*.9;o+=mix(r,vec3(1.),.5)*pow(clamp(.5+.4*s,0.,1.),7.)*.35;',
      'if(uv0>.5){vec2 z=vec2(p.x/1.05+.5,(p.y-.62)/1.05);z+=vec2(sin(p.y*7.+t*2.),cos(p.x*7.+t*2.))*.006;if(z.x>0.&&z.x<1.&&z.y>0.&&z.y<1.){vec4 e=texture2D(im,z);o=mix(o,e.rgb*e.rgb*.95,e.a);}}',
      'gl_FragColor=vec4(o*(.8+.4*k),1.);}'].join('\n') }));
    m.position.set(x, .06, -Z0 + .10); sahne.add(m);
    var c = document.createElement('canvas'); c.width = 512; c.height = 160; var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    var lv = new T.Mesh(new T.PlaneGeometry(1.5, .469), new T.MeshBasicMaterial({ map: t, transparent: true, fog: false })); lv.position.set(x, 2.49, -Z0 + .62); lv.rotation.x = .12; sahne.add(lv);
    PORT.push({ x: x, m: m, u: u, c: c, t: t, lv: lv, renk: R[i], oyun: null, bek: 0, son: '' });
  });
}
B.kapiAyarla = function (i, o) {   // o:{href, ad, alt, kisi, ikon:canvas, altin, bekleyen}
  var P = PORT[i]; if (!P) return; P.oyun = o; if (o.ikon) { var t = new T.CanvasTexture(o.ikon); P.u.im.value = t; P.u.uv0.value = 1; } if (o.altin) P.u.r.value.set(1, .74, .2); P.son = ''; kapiYaz(P);
};
function kapiYaz(P) {
  var o = P.oyun; if (!o) return; var k = o.ad + '|' + P.bek + '|' + (o.kisi || '') + '|' + !!o.altin; if (k === P.son) return; P.son = k;
  var x = P.c.getContext('2d'), W = 512, H = 160; x.clearRect(0, 0, W, H); x.fillStyle = o.altin ? '#4a3408' : '#16282d'; yuv(x, 6, 6, W - 12, H - 12, 34); x.fill(); x.lineWidth = 7; x.strokeStyle = o.altin ? '#ffd257' : 'rgb(' + P.renk.map(function (v) { return Math.round(110 + 145 * v); }).join(',') + ')'; x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; var b = 62; do { x.font = '800 ' + b + 'px "Baloo 2",Nunito,sans-serif'; b -= 3; } while (x.measureText(o.ad).width > W - 60 && b > 26); x.fillText(o.ad, W / 2, 66);
  x.font = '800 32px Nunito,sans-serif'; x.fillStyle = P.bek ? '#8ff0b0' : o.altin ? '#ffe39a' : '#bcd8d6'; x.fillText(P.bek ? P.bek + ' kişi kapıda' : o.altin ? 'Haftanın oyunu · çift coin' : (o.kisi || ''), W / 2, 122); P.t.needsUpdate = true;
}
function yuv(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
B.yuv = yuv;
function kapiKare(dt) {
  PORT.forEach(function (P, i) { var n = 0; S.oyuncular.forEach(function (o) { if (o.pos && Math.abs(o.pos.x - P.x) < .95 && o.pos.z < -5.55 && o.pos.y < 1.5) n++; }); if (n !== P.bek) { P.bek = n; kapiYaz(P); } P.u.k.value = yak(P.u.k.value, n ? 1 : 0, 5, dt); });
}
B.kapiSay = function (i) { return PORT[i] ? PORT[i].bek : 0; };

/* ================= zemin ve carpisma ================= */
var KUT = [   // [x0,x1,z0,z1,ust] engel; ustune cikilabilir
  [-8.98, -8.1, 4.35, 6.75, 1.06], [3.45, 5.55 + .7, -6.75, -5.85, 9], [4.7, 6.25, -6.75, -5.95, 1.35], [6.95, 8.35, -6.1, -4.8, .9], [8.1, 8.8, -6.8, -6.0, 1.3],
  [6.25, 8.65, 6.3, 7, 2.5], [-2.5, .1, 6.05, 7, 1.3], [2.15, 2.95, 5.35, 6.15, .5], [-2.95, -2.15, 5.5, 6.3, .62], [2.7, 3.2, 3.35, 3.85, .46], [3.14, 3.5, 3.04, 3.4, .34],
  [-7.9, -7.55, 4.55, 4.95, .7], [-7.9, -7.55, 5.55, 5.95, .7], [-2.9, .9, -7, -6.6, 9, LY], [2.55, 3.45, -7, -6.2, 9, LY]];
var DAI = [   // [x,z,r,ust]
  [0, 0, 1.5, .78], [-1.35, 4.6, .55, .47], [-8.5, 1.9, .22, .5], [8.35, 1.0, .28, .5], [2.75, 6.45, .24, .5], [-8.45, -6.45, .3, .6], [8.45, 5.8, .24, .5], [-6.5, 5.9, .35, 1.5], [-5.45, 6.35, .2, 1.8], [7.9, -3.75, .32, 1.2], [8.45, -3.2, .32, .95],
  [3.05, 6.55, .25, 1.9], [4.35, -6.1, .15, 1.5], [13.5, -.5, .72, .3], [16.4, -4.8, .45, 1.3], [9.6, -4.6, .3, .6], [9.6, 1.5, .28, .6], [1.4, LZ - .12, .16, 2.9], [-3.4, LZ - .12, .16, 2.9], [-8.75, LZ - .12, .16, 2.9], [5.9, -4.15, .12, 1.5], [8.25, -4.55, .25, 1.0],
  [-7.7, -5.6, .5, LY + .38, LY], [-6.5, -6.2, .45, LY + .38, LY], [-6.6, -5.1, .38, LY + .3, LY]];
var OBB = [[-4.0, 5.3, 62 * PI / 180, 2.1, .95, .52, 1.0], [1.5, 5.1, -52 * PI / 180, 1.05, .95, .52, 1.0]];   // koltuk: x z aci en der oturma sirt
[40, 130, 220, 310].forEach(function (a) { a *= PI / 180; OBB.push([13.5 + 2 * Math.cos(a), -.5 + 2 * Math.sin(a), Math.atan2(Math.cos(a), Math.sin(a)), 1.3, .44, .5, .5]); });
B.engel = { KUT: KUT, DAI: DAI, OBB: OBB };
var UST = 3.55, ALT = -MD0;
function zemin(x, z, y) {   // bu yukseklikten basilabilecek zemin
  var h = 0, i, q; if (!(z > Z0 + .2 && x < 16) && x > X0 + .1 && (x > 18 || z > 5.5 || z < -6.5) && !(x > 17.5 && x < 72.2 && Math.abs(z) < 15.2)) h = -.5;
  if (y > LY - .6 && x < LX && z < LZ + .06 && x > -X0) h = LY;
  if (x > 3.46 && x < 4.64 && z < MD0 && z > LZ - .1) { var m = LY * sik((MD0 - z) / (MD0 - LZ), 0, 1); if (y > m - .55) h = Math.max(h, m); }
  if (Math.hypot(x - 6.7, z + 5.3) < 2 && y < 2.5) h = Math.max(h, .16);
  if (Math.hypot(x, z) < 3.42 && y < 1) h = Math.max(h, .03);
  for (i = 0; i < KUT.length; i++) { q = KUT[i]; if (q[4] < 5 && x > q[0] - .1 && x < q[1] + .1 && z > q[2] - .1 && z < q[3] + .1 && y >= q[4] - .30) h = Math.max(h, q[4]); }
  for (i = 0; i < DAI.length; i++) { q = DAI[i]; if (Math.hypot(x - q[0], z - q[1]) < q[2] + .08 && y >= q[3] - .30) h = Math.max(h, q[3]); }
  for (i = 0; i < OBB.length; i++) { q = OBB[i]; var l = yerel(q, x, z); if (Math.abs(l[0]) < q[3] / 2 && Math.abs(l[1]) < q[4] / 2) { var u = l[1] < -q[4] / 2 + .3 && q[6] > q[5] ? q[6] : q[5]; if (y >= u - .34) h = Math.max(h, u); } }
  var d = Math.hypot(x - 6, z - .95); if (d < 1 && y > .2) h = Math.max(h, d < .8 ? .44 : .5);
  d = Math.hypot(x + 4.9, z - .12); if (d < 1.26 && d > 1.02 && y > .3) h = Math.max(h, .5); else if (d <= 1.02) h = Math.max(h, .12);
  return h;
}
function yerel(q, x, z) { var c = Math.cos(q[2]), s = Math.sin(q[2]), dx = x - q[0], dz = z - q[1]; return [dx * c - dz * s, dx * s + dz * c]; }
B.zemin = zemin;
function duvar(p, r) {
  // dis duvarlar ve teras gecisi
  var os = p.z > Z0 + .2 && p.x < 16, gk = os ? 14 : X0; /* güney kanadı ana salondan geniş */
  if (p.x < X0 + .2 || os) {
    if (p.x < -gk + r) p.x = -gk + r; /* güney kapısı: arkası Oyun Salonu (lobi/salon2.js), z 7..21 */
    /* güney duvarı yok: salon tek parça; yalnız şömine bacası ve kanat köşeleri dolu */
    if (p.z > Z0 + .2) { p.z = Math.min(p.z, 29 - r); if (Math.abs(p.x) > 9 - r && p.z < Z0 + .4 + r) p.z = Z0 + .4 + r; }
    if (p.x > -2.55 - r && p.x < .05 + r && p.z > 6.4 - r && p.z < 7.3 + r) p.z = p.z < 6.85 ? 6.4 - r : 7.3 + r;
    if (p.z < -Z0 + .2 + r) p.z = -Z0 + .2 + r;
    var kap = p.z > -3.35 + r && p.z < .35 - r && p.y < 1.5; if (p.x > gk - r && (os || !kap)) p.x = gk - r;
  } else { if (p.x < X0 + .2 + r && !(p.z > -3.35 + r && p.z < .35 - r)) p.x = X0 + .2 + r; { /* dış sınırlar her yükseklikte geçerli (zıplayınca da). teras + doğusunda kış bahçesi (lobi/bahce.js) */
      if (p.x < 17.8 + r && (p.z < -6.3 + r || p.z > 5.3 - r)) { var dx_ = 17.8 + r - p.x, dz_ = p.z < 0 ? -6.3 + r - p.z : p.z - (5.3 - r); if (dx_ < dz_) p.x = 17.8 + r; else p.z = sik(p.z, -6.3 + r, 5.3 - r); }
      p.x = Math.min(p.x, 72 - r); p.z = sik(p.z, -15 + r, 15 - r); if (p.y < 1.5 && Math.abs(p.x - 46) < r + .1 && Math.abs(p.z) > 2.3 - r) p.x = p.x < 46 ? 46 - r - .1 : 46 + r + .1; /* fener bahçesi çiti (lobi/senlik.js) */ } }
}
function carp(p, r, v) {
  var i, q, it, it2;
  for (it = 0; it < 2; it++) {
    duvar(p, r);
    // asma kat korkulugu ve alt direkler, merdiven yanlari
    if (p.y > LY - .5 && p.y < LY + 1.0 && p.x < LX + .3) {
      var kay = p.x > -5.4 + r * .6 && p.x < -4.4 - r * .6, mer = p.x > 3.5 + r * .5 && p.x < 4.62 - r * .4;
      if (p.z > LZ - .1 - r && p.z < LZ + .4 && !kay && !mer) p.z = LZ - .1 - r; if (p.x > LX - .1 - r && p.z < LZ) p.x = LX - .1 - r;
    }
    if (p.z < MD0 + .1 && p.z > LZ - .1) { var m = LY * sik((MD0 - p.z) / (MD0 - LZ), 0, 1); if (p.y > m - .6 && p.y < m + 1.1) { if (p.x > 3.46 && p.x < 4.05 && p.y > .05 + m * .5) p.x = Math.max(p.x, 3.46 + r * .8); if (p.x < 4.64 && p.x >= 4.05 && p.y > .05 + m * .5) p.x = Math.min(p.x, 4.64 - r * .8); } if (p.y < m - .55 && m < 2.45 + p.y) { var w = r + .24; if (p.x > 3.4 - w && p.x < 4.7 + w) p.x = p.x < 4.05 ? 3.4 - w : 4.7 + w; } }
    for (i = 0; i < KUT.length; i++) { q = KUT[i]; if (p.y >= q[4] - .30 || p.y < (q[5] || 0) - .6) continue; var cx = sik(p.x, q[0], q[1]), cz = sik(p.z, q[2], q[3]), dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz); if (d < r) { if (d < 1e-4) { var a = [p.x - q[0], q[1] - p.x, p.z - q[2], q[3] - p.z], n = a.indexOf(Math.min.apply(0, a)); if (n === 0) p.x = q[0] - r; else if (n === 1) p.x = q[1] + r; else if (n === 2) p.z = q[2] - r; else p.z = q[3] + r; } else { p.x = cx + dx / d * r; p.z = cz + dz / d * r; } } }
    for (i = 0; i < DAI.length; i++) { q = DAI[i]; if (p.y >= q[3] - .30 || p.y < (q[4] || 0) - .6) continue; dai(p, q[0], q[1], q[2] + r); }
    for (i = 0; i < OBB.length; i++) { q = OBB[i]; if (p.y >= q[5] - .34) continue; var l = yerel(q, p.x, p.z), hx = q[3] / 2, hz = q[4] / 2, ex = l[0] - sik(l[0], -hx, hx), ez = l[1] - sik(l[1], -hz, hz), e = Math.hypot(ex, ez); if (e < r) { if (e < 1e-4) { ez = l[1] > 0 ? hz + r - l[1] : -hz - r - l[1]; ex = 0; } else { ex = ex / e * (r - e); ez = ez / e * (r - e); } var c = Math.cos(q[2]), s = Math.sin(q[2]); p.x += ex * c + ez * s; p.z += -ex * s + ez * c; } }
    if (B.sandalye) for (i = 0; i < 8; i++) { q = B.sandalye[i]; if (q.m.visible && p.y < .3) dai(p, q.m.position.x, q.m.position.z, .2 + r * .8); }
    if (p.y < .2) dai(p, 6, .95, .98 + r); var hd = Math.hypot(p.x + 4.9, p.z - .12); if (p.y < .3) { if (hd > 1.14 && hd < 1.26 + r) dai(p, -4.9, .12, 1.26 + r); else if (hd <= 1.14 && hd > 1.02 - r) { p.x = -4.9 + (p.x + 4.9) / hd * (1.02 - r); p.z = .12 + (p.z - .12) / hd * (1.02 - r); } }
    if (p.y < 2 && p.z > LZ && p.z < -1.1 && Math.abs(p.x + 4.9) < .5 + r && kayY(p.z) < p.y + 1.5) p.x = p.x < -4.9 ? -5.4 - r : -4.4 + r;
  }
  duvar(p, r); /* eşya itmesi duvarın arkasına atamasın */
}
function dai(p, x, z, R) { var dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d < R) { if (d < 1e-4) { dx = 1; d = 1; dz = 0; } p.x = x + dx / d * R; p.z = z + dz / d * R; } }
function kayY(z) { var t = sik((z - (LZ - .02)) / 3.15, 0, 1), e = t * t * (3 - 2 * t); return LY + .02 - (LY - .42) * (.35 * t + .65 * e); }

/* ================= hayvanlar ================= */
var OLCU = {}; fetch(YOL + 'hayvan/olcu.json').then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { OLCU = B.olcu = j; }, function () { });
B.HAYVAN = ['ayi', 'boga', 'kopek', 'kedi', 'tilki', 'baykus', 'dinozor', 'maymun'];
var DONGU = { bekle: 1, yuru: 1, kos: 1, otur: 1, dans: 1, alkis: 1, uzan: 1, saksafon: 1 };
function kopyala(kaynak) {   // iskeletli kopya
  var h = new Map(), k = kaynak.clone(); (function es(a, b) { h.set(a, b); for (var i = 0; i < a.children.length; i++) es(a.children[i], b.children[i]); })(kaynak, k);
  k.traverse(function (o) { if (o.isSkinnedMesh) { var a; h.forEach(function (v, u) { if (v === o) a = u; }); o.skeleton = a.skeleton.clone(); o.skeleton.bones = a.skeleton.bones.map(function (b) { return h.get(b); }); o.bind(o.skeleton, a.bindMatrix.clone()); } }); return k;
}
B.hayvanYukle = function (ad) { return glb(YOL + 'hayvan/' + ad + '.glb').catch(function () { return ad === 'ayi' ? Promise.reject() : glb(YOL + 'hayvan/ayi.glb'); }); };
B.hayvanYap = function (ad, kal) { return B.hayvanYukle(ad).then(function (g) { var k = kopyala(g.scene), ka = new T.AnimationMixer(k), e = {}; g.animations.forEach(function (a) { var x = e[a.name] = ka.clipAction(a); if (!DONGU[a.name]) { x.setLoop(T.LoopOnce); x.clampWhenFinished = true; } }); k.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; if (o.material && o.material.isMeshStandardMaterial) o.material.envMapIntensity = .9; } }); var tuy = window.BVTuy ? BVTuy.ekle(k, { kalite: kal || S.kalite }) : null; return { kok: k, karistirici: ka, e: e, tuy: tuy }; }); };

B.oyuncuEkle = function (o) {   // {id, ad, hayvan, giyili, pos, yon}
  if (S.oyuncular.has(o.id)) return S.oyuncular.get(o.id);
  var kok = new T.Group(), p = { id: o.id, ad: o.ad, hayvan: o.hayvan || 'ayi', kok: kok, ic: new T.Group(), pos: kok.position, yon: o.yon || 0, hiz: new T.Vector3(), yer: true, dur: 'yer', klip: '', tek: null, hedef: null, buf: [], egX: 0, egZ: 0, takla: 0, takV: 0, giyili: o.giyili || null, hazir: false, sen: 0, sus: 0 };
  kok.add(p.ic); kok.position.set(4.7, 0, 7.6); if (o.pos) kok.position.fromArray(o.pos); sahne.add(kok); S.oyuncular.set(o.id, p); etiket(p); p.oyna = function (k, a) { oyna(p, k, a); }; giydir(p, p.hayvan); eklentiler.forEach(function (e) { if (e.kuruldu && e.uyeDegisti) dene(e, 'uyeDegisti'); }); return p;
};
function giydir(p, ad) {
  p.hayvan = ad; var no = p.no = (p.no || 0) + 1;
  B.hayvanYap(ad).then(function (h) { if (p.no !== no || !S.oyuncular.has(p.id)) return; p.ic.clear(); p.ic.add(h.kok); p.ka = h.karistirici; p.e = h.e; p.tuy = h.tuy; p.model = h.kok; p.klip = ''; p.tek = null; p.kafa = h.kok.getObjectByName('head'); p.agizK = undefined; p.aks = null; giysi(p); p.hazirModel = true; });
}
function giysi(p) { if (!window.BVAks || !p.model) return; try { if (p.aks && p.aks.guncelle) p.aks.guncelle(p.giyili || {}); else p.aks = BVAks.tak(p.model, p.giyili || {}, { ad: p.hayvan, olcu: OLCU }); } catch (e) { console.warn('aks', e); } }
B.gorunum = function (id, hayvan, giyili) { var p = S.oyuncular.get(id); if (!p) return; if (giyili) p.giyili = giyili; if (hayvan && hayvan !== p.hayvan) giydir(p, hayvan); else giysi(p); };
B.oyuncuSil = function (id) { var p = S.oyuncular.get(id); if (!p) return; sahne.remove(p.kok); if (p.et) p.et.remove(); S.oyuncular.delete(id); B.sandalye.forEach(function (s) { if (s.kim === id) s.kim = null; }); eklentiler.forEach(function (e) { if (e.kuruldu && e.uyeDegisti) dene(e, 'uyeDegisti'); }); };
B.kimlik = function (id) { var p = S.oyuncular.get(S.benId); if (p) { S.oyuncular.delete(S.benId); p.id = id; S.oyuncular.set(id, p); if (p.et) p.et.dataset.id = id; } S.benId = id; };
function oyna(p, k, a) {
  a = a || {}; if (!p.e) return; if (!p.e[k]) k = k === 'kos' ? 'yuru' : 'bekle'; if (!p.e[k]) return; var x = p.e[k];
  if (!DONGU[k] || a.tek) { if (p.tek && p.tek !== x) p.tek.fadeOut(.15); var o = p.e[p.klip]; if (o && o !== x) o.fadeOut(.15); x.reset(); x.setEffectiveTimeScale(a.hiz || 1); x.setEffectiveWeight(1); x.fadeIn(.12).play(); p.tek = x; p.tekSon = S.t + x.getClip().duration / (a.hiz || 1) - .16; p.tekKes = a.kes !== false; return; }
  if (p.tek && !a.zorla) { p.sonra = k; return; }
  if (p.klip === k) return; var e = p.e[p.klip]; x.reset(); x.setEffectiveTimeScale(1); x.setEffectiveWeight(1); var sure = k === 'otur' || p.klip === 'otur' ? .42 : .2; if (e) { e.fadeOut(sure); if ((k === 'kos' || k === 'yuru') && (p.klip === 'kos' || p.klip === 'yuru')) x.time = e.time / e.getClip().duration * x.getClip().duration; } x.fadeIn(sure).play(); p.klip = k;
}
B.oyna = function (id, k, a) { var p = S.oyuncular.get(id); if (p) { if (DONGU[k] && k !== 'yuru' && k !== 'kos') p.poz = k === 'bekle' ? null : k; oyna(p, k, a); } };
function klipSec(p, dt) {
  if (p.tek) { var h = Math.hypot(p.hiz.x, p.hiz.z); if (S.t > p.tekSon || (p.tekKes && h > 1.2 && S.t > p.tekSon - .5)) { p.tek.fadeOut(.18); p.tek = null; var k = p.klip; p.klip = ''; oyna(p, p.poz || k || 'bekle'); } return; }
  var v = Math.hypot(p.hiz.x, p.hiz.z), kl = p.gec && p.gec.otur && p.gec.t < p.gec.d * .5 ? 'yuru' : p.gec && !p.gec.otur ? 'bekle' : p.oturdu != null ? 'otur' : p.dur === 'kay' ? 'otur' : v > 3.1 ? 'kos' : v > .25 ? 'yuru' : p.poz || 'bekle'; if (v > .4 && p.poz && p.poz !== 'saksafon' && p.oturdu == null) p.poz = null;
  oyna(p, kl); if (p.e && p.e[p.klip]) p.e[p.klip].setEffectiveTimeScale((kl === 'yuru' ? sik(v / .95, .6, 2.1) : kl === 'kos' ? sik(v / 2.5, .8, 1.9) : 1) * ((kl === 'yuru' || kl === 'kos') && p.hiz.x * Math.sin(p.yon) + p.hiz.z * Math.cos(p.yon) < -.2 ? -1 : 1));
}
/* --- isim etiketi --- */
function etiket(p) { var d = document.createElement('div'); d.className = 'lb-et'; d.dataset.id = p.id; d.innerHTML = '<i class="lb-bal"></i><span class="lb-ad"></span>'; d.lastChild.textContent = p.ad; katman.appendChild(d); p.et = d; }
B.adDegis = function (id, ad) { var p = S.oyuncular.get(id); if (p && p.ad !== ad) { p.ad = ad; var y = p.et.querySelector('.lb-ad'); if (!y.dataset.sen) y.textContent = ad; } };
B.hazir = function (id, h) { var p = S.oyuncular.get(id); if (!p || p.hazir === h) return; p.hazir = h; p.et.classList.toggle('hazir', h); if (h) { oyna(p, 'sevin', { tek: true }); B.ucur(p, '✔', 'tik'); } };
B.konusuyor = function (id, k) { var p = S.oyuncular.get(id); if (!p) return; p.agiz = k; p.et.classList.toggle('konus', k > .12); };
B.sessiz = function (id, k) { var p = S.oyuncular.get(id); if (p) p.et.classList.toggle('sessiz', !!k); };
B.ucur = function (p, yazi, cls) { if (typeof p === 'string') p = S.oyuncular.get(p); if (!p) return; var b = document.createElement('b'); b.className = 'lb-uc ' + (cls || ''); b.textContent = yazi; b.style.setProperty('--x', (Math.random() * 50 - 25) + 'px'); p.et.appendChild(b); setTimeout(function () { b.remove(); }, 1700); };
var _v = new T.Vector3();
/* kendi karakterim: model değişince çerçeve yeniden takılır */
function benIsaret(p) { bvSen.yazi(p.et.querySelector('.lb-ad')); if (!p.bvH && p.kok) p.kok.add(p.bvH = bvSen.halka(T)); if (p.bvH) p.bvH.position.y = .045; }
function etiketKare() {
  S.oyuncular.forEach(function (p) { if (!p.et) return; if (p.id === S.benId && window.bvSen) benIsaret(p); _v.copy(p.pos); _v.y += (p.oturdu != null ? 1.75 : 2.02) + (p.takla ? .2 : 0); var d = _v.distanceTo(kamera.position); _v.project(kamera); var g = _v.z < 1 && d < 26 && !(S.kam === 0 && p.id === S.benId && !S.mod) && !S.gizleEt; p.et.style.display = g ? '' : 'none'; if (g) p.et.style.transform = 'translate(-50%,-100%) translate(' + ((_v.x * .5 + .5) * innerWidth).toFixed(1) + 'px,' + ((-_v.y * .5 + .5) * innerHeight).toFixed(1) + 'px) scale(' + sik(7 / d, .55, 1.05).toFixed(3) + ')'; });
}

/* ================= hareket ================= */
var YER = 20, ZIP = 5.4, r0 = .36;
var OZ = { kizilpanda: { h: 1.04, it: .98, z: 1.035 }, ayi: { h: .95, it: 1.35, z: .95 }, boga: { h: 1, it: 1.3, z: .95 }, kopek: { h: 1.06, it: 1, z: 1.02 }, kedi: { h: 1.08, it: .85, z: 1.08 }, tilki: { h: 1.07, it: .9, z: 1.03 }, baykus: { h: .98, it: .9, z: 1.15 }, dinozor: { h: 1, it: 1.15, z: 1 }, maymun: { h: 1.06, it: .9, z: 1.1 } };
B.ozellik = OZ;
function benKare(p, dt) {
  if(B.sirtKare&&B.sirtKare(p))return;
  var g = S.giris, oz = OZ[p.hayvan] || OZ.ayi, y = p.pos, v = p.hiz;
  if (S.mod && !S.mod.joystick) { v.x = v.z = 0; if (p.oturdu == null) { v.y -= YER * dt; y.y += v.y * dt; var hm = zemin(y.x, y.z, y.y + .1); if (y.y < hm) { y.y = hm; v.y = 0; } } return; }
  if (p.oturdu != null) { v.set(0, 0, 0); if (Math.hypot(g.x, g.z) > .3 || g.zipla) B.kalk(); return; }
  if (g.don) KM.yaw -= g.don * 2.6 * dt;
  var zx = (TUS.KeyZ ? 1 : 0) - (TUS.KeyX ? 1 : 0); if (zx && !B.klavyeKapali()) KM.yaw += zx * 2.2 * dt; /* faresiz dönüş, yürürken de */
  var ix = g.x, iz = g.z, n = Math.hypot(ix, iz); if (n > 1) { ix /= n; iz /= n; n = 1; }
  if (p.sen > 0) { p.sen -= dt; ix *= .15; iz *= .15; }
  var c = Math.cos(KM.yaw), s = Math.sin(KM.yaw), wx = ix * c + iz * s, wz = -ix * s + iz * c;
  if (p.dur === 'kay') {   // kaydirak
    p.kz += p.kv * dt; p.kv = Math.min(6.2, p.kv + 5.5 * dt); y.x = yak(y.x, -4.9, 10, dt); y.z = p.kz; y.y = kayY(p.kz) - .02; p.yon = yakA(p.yon, 0, 10, dt); if (p.kz > LZ + 3.1) { p.dur = 'atla'; p.atla = { u: 0, x: y.x, y: y.y, z: y.z }; } return;
  }
  if (p.dur === 'atla') {   // kaydiraktan top havuzunun ortasina
    var at = p.atla; at.u = Math.min(1, at.u + dt / .55); y.x = at.x + (-4.9 - at.x) * at.u; y.z = at.z + (.05 - at.z) * at.u; y.y = at.y + (.12 - at.y) * at.u + Math.sin(PI * at.u) * .75; v.set(0, 0, 0);
    if (at.u >= 1) { p.dur = 'yer'; p.yer = true; p.ez = .2; B.ses('top'); toz(y, 5); } return;
  }
  var hed = (g.kos ? 4.5 : 2.1) * oz.h * n, iv = p.yer ? (B.buz && B.buz(y.x, y.z) ? 1.7 : n > .05 ? 13 : 11) : 3.2, hv = Math.hypot(Math.sin(p.top || 0), 1);
  var hav = Math.hypot(y.x + 4.9, y.z - .12) < 1.05 && y.y < .6; if (hav) hed *= .5;
  v.x = yak(v.x, wx * (n ? hed / Math.max(n, .001) : 0), iv, dt); v.z = yak(v.z, wz * (n ? hed / Math.max(n, .001) : 0), iv, dt);
  if (n > .05 && !g.klavye) { var hy = Math.atan2(wx, wz), f = aciFark(p.yon, hy), dn = sik(f, -9 * dt, 9 * dt); p.yon += dn; p.egZ = yak(p.egZ, sik(-f * .16, -.22, .22) * Math.min(1, hed / 4), 7, dt); } else p.egZ = yak(p.egZ, 0, 8, dt);
  p.egX = yak(p.egX, (n * hed - Math.hypot(v.x, v.z)) * .05, 8, dt);
  if ((S.kam === 0 || g.klavye) && !S.mod) p.yon = yakA(p.yon, KM.yaw + PI, 14, dt);
  if (g.zipla) p.tampon = .12; else p.tampon = (p.tampon || 0) - dt; p.koy = p.yer ? .1 : (p.koy || 0) - dt;
  if (p.tampon > 0 && p.koy > 0 && p.sen <= 0) { v.y = ZIP * oz.z * (hav ? .75 : 1); p.yer = false; p.koy = 0; p.tampon = 0; oyna(p, 'zipla', { tek: true, hiz: 1.25, kes: false }); B.ses('zipla'); B.gonderKlip && B.gonderKlip('zipla'); }
  g.zipla = false;
  var on = y.y; v.y -= YER * (B.uzay ? .42 : v.y < 0 ? 1.25 : 1) * dt; y.x += v.x * dt; y.z += v.z * dt; y.y += v.y * dt; carp(y, r0, v);
  S.oyuncular.forEach(function (o) { if (o !== p && Math.abs(o.pos.y - y.y) < 1.2 && o.oturdu == null) { var dx = y.x - o.pos.x, dz = y.z - o.pos.z, d = Math.hypot(dx, dz); if (d < .74 && d > .001) { var k = (.74 - d) * .5 / d; y.x += dx * k; y.z += dz * k; if (g.kos && Math.hypot(v.x, v.z) > 3.4 && S.t - (p.omuzT || 0) > .8) { p.omuzT = S.t; B.omuz && B.omuz(o.id, v.x * .9, v.z * .9); oyna(p, 'it', { tek: true }); } } } });
  var tr = Math.hypot(y.x - 6, y.z - .95) < .8, h = zemin(y.x, y.z, Math.max(on, y.y)); B.zeminT = h;
  if (y.y <= h + .001 && v.y <= 0) {
    var hiz = -v.y; if (tr && hiz > 1.2 && Math.abs(h - .44) < .02) { v.y = Math.min(11.8, hiz * .94 + (g.kosZ || g.zipBas ? 3.4 : 1.6)); y.y = h; p.yer = false; p.trT = 1; B.ses('trambolin'); if (v.y > 9.2) { p.takV = (Math.random() > .5 ? 1 : -1) * 6.283 / (2 * v.y / YER * .82); p.takS = 0; } return; }
    if (!p.yer && hiz > 3) { B.ses('kon', Math.min(1, hiz / 9)); p.ez = Math.min(.22, hiz * .022); if (hav && B.toplar) B.ses('top'); toz(y, hiz); }
    y.y = h; v.y = 0; p.yer = true; p.takla = 0; p.takV = 0; p.dur = 'yer';
  } else if (y.y > h + .02) { if (p.yer && v.y <= 0 && y.y - h < .36 && on - h < .4) { y.y = Math.max(h, on - 6 * dt); v.y = 0; if (y.y <= h + .002) y.y = h; } else { p.yer = false; p.dur = 'hava'; } }
  else { y.y = yak(y.y, h, 18, dt); }
  if (p.takV) { p.takS += Math.abs(p.takV) * dt; p.takla += p.takV * dt; if (p.takS >= 6.283) { p.takla = 0; p.takV = 0; } }
  if (y.y > LY - .2 && y.z > LZ - .12 && y.z < LZ + .5 && Math.abs(y.x + 4.9) < .5 && p.dur !== 'kay') { p.dur = 'kay'; p.kz = Math.max(LZ, y.z); p.kv = 1.4; B.ses('kay'); }
  if (y.y < -4) y.set(0, 1, 4);
}
function yakA(a, b, h, dt) { return a + aciFark(a, b) * (1 - Math.exp(-h * dt)); }
B.otur = function (i) { var p = S.oyuncular.get(S.benId), s = B.sandalye[i]; if (!p || !s || (s.kim && s.kim !== p.id)) return false; B.oturt(p.id, i); B.durumDegisti && B.durumDegisti(); return true; };
B.oturt = function (id, i) { var p = S.oyuncular.get(id); if (!p) return; B.sandalye.forEach(function (s) { if (s.kim === id) s.kim = null; }); if (i == null || !B.sandalye[i]) { if (p.oturdu != null) p.oturdu = null; p.gec = null; return; } var s = B.sandalye[i]; s.kim = id; p.oturdu = i; p.poz = null; p.hedef = null; if (Math.hypot(p.pos.x - s.m.position.x, p.pos.z - s.m.position.z) < 2.5) p.gec = { lx: s.m.position.x, lz: s.m.position.z, t: 0, d: .95, x: p.pos.x, z: p.pos.z, yon: p.yon, sx: s.m.position.x, sz: s.m.position.z, sy: s.m.rotation.y, otur: 1 }; p.pos.set(s.m.position.x, .03, s.m.position.z); p.yon = s.m.rotation.y; };
B.kalk = function () { var p = S.oyuncular.get(S.benId); if (!p || p.oturdu == null) return; var s = B.sandalye[p.oturdu]; s.kim = null; p.oturdu = null; if (p.gec && p.gec.otur && p.gec.t < p.gec.d * .5) { p.gec = null; B.durumDegisti && B.durumDegisti(); return; } p.gec = { lx: p.pos.x, lz: p.pos.z, t: 0, d: .5, x: p.pos.x, z: p.pos.z, sy: p.yon }; p.hiz.set(0, 0, 0); B.durumDegisti && B.durumDegisti(); };
/* sol tik: onundeki en yakin oyuncuya vurur; vurulan savrulur, ustunde yildiz patlar */
var vurSon = 0;
B.yumruk = function () {
  var p = S.oyuncular.get(S.benId); if (!p || p.oturdu != null || p.sen > 0 || S.t - vurSon < .5) return; vurSon = S.t; oyna(p, 'it', { tek: true, kes: false }); B.gonderKlip && B.gonderKlip('it');
  var fx = Math.sin(p.yon), fz = Math.cos(p.yon), hedef = null, en = 1.7;
  S.oyuncular.forEach(function (o) { if (o === p || Math.abs(o.pos.y - p.pos.y) > 1) return; var dx = o.pos.x - p.pos.x, dz = o.pos.z - p.pos.z, d = Math.hypot(dx, dz); if (d < en && (d < .8 || (dx * fx + dz * fz) / d > .35)) { en = d; hedef = o; } });
  if (!hedef) return;
  if (hedef.bot) B.savur(hedef.id, fx * 2.6, fz * 2.6); else if (B.omuz) B.omuz(hedef.id, fx * 2.6, fz * 2.6);
  patla(hedef); KM.sars = .06; B.ses('carp');
};
var yildiz = null; B.patla = function (id) { patla(S.oyuncular.get(id)); };
function patla(p) {
  if (!p || !p.pos || S.t - (p.patT || -9) < .7) return; p.patT = S.t;
  if (!yildiz) { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.translate(128, 128); g.beginPath(); for (var i = 0; i < 24; i++) { var a = i / 24 * 6.283, r = i % 2 ? 66 : 122; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#2a1840'; g.stroke(); g.font = "800 72px 'Baloo 2',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#2a1840'; g.strokeText('PAT!', 0, 4); g.fillStyle = '#fff'; g.fillText('PAT!', 0, 4); yildiz = new T.CanvasTexture(c); yildiz.encoding = T.sRGBEncoding; }
  var m = new T.Sprite(new T.SpriteMaterial({ map: yildiz, transparent: true, depthTest: false })); m.renderOrder = 9; m.position.set(p.pos.x, p.pos.y + 1.35, p.pos.z); sahne.add(m); var t0 = performance.now();
  (function adim() { var u = (performance.now() - t0) / 550; if (u >= 1) { sahne.remove(m); m.material.dispose(); return; } var k = u < .25 ? u * 4 : 1; m.scale.setScalar(.35 + k * .75 + u * .15); m.material.opacity = u < .6 ? 1 : (1 - u) / .4; m.material.rotation = (1 - k) * .5; requestAnimationFrame(adim); })();
  toz(p.pos, 6);
}
B.savur = function (id, vx, vz) { var p = S.oyuncular.get(id); if (!p) return; if (p.oturdu != null && id === S.benId) B.kalk(); p.hiz.x += vx * 1.5; p.hiz.z += vz * 1.5; p.hiz.y = Math.max(p.hiz.y, 2.6); p.sen = .7; oyna(p, 'sendele', { tek: true, kes: false }); patla(p); if (id === S.benId) KM.sars = .12; B.ses('carp'); };
/* uzak oyuncu: 120 ms geriden ara degerleme */
B.uzakDurum = function (id, d) { var p = S.oyuncular.get(id); if (!p) return; p.buf.push([S.t, d[0], d[1], d[2], d[3], d[4]]); if (p.buf.length > 24) p.buf.shift(); p.sonDurum = d; };
function uzakKare(p, dt) {
  if (p.oturdu != null) { p.hiz.set(0, 0, 0); return; } var b = p.buf, t = S.t - .13; if (!b.length) return; while (b.length > 2 && b[1][0] < t) b.shift(); var a = b[0], c = b[1] || a, k = c === a ? 1 : sik((t - a[0]) / Math.max(.001, c[0] - a[0]), 0, Math.abs(c[1] - a[1]) + Math.abs(c[3] - a[3]) > 1.5 || c[0] - a[0] > .3 ? 1 : 1.2), x = kar(a[1], c[1], k), y = kar(a[2], c[2], k), z = kar(a[3], c[3], k), ox = p.pos.x, oz = p.pos.z;
  if (Math.hypot(x - ox, z - oz) > 3) p.pos.set(x, y, z); else { p.pos.x = yak(ox, x, 22, dt); p.pos.y = yak(p.pos.y, y, 22, dt); p.pos.z = yak(oz, z, 22, dt); }
  p.hiz.x = yak(p.hiz.x, (p.pos.x - ox) / dt, 12, dt); p.hiz.z = yak(p.hiz.z, (p.pos.z - oz) / dt, 12, dt); var hy = a[4] + aciFark(a[4], c[4]) * Math.min(1, k), f = aciFark(p.yon, hy); p.yon = yakA(p.yon, hy, 16, dt); p.egZ = yak(p.egZ, sik(-f * .3, -.2, .2), 8, dt); p.takla = c[5] || 0; p.dur = c[2] > .5 && Math.abs(c[1] + 4.9) < .3 && c[3] > LZ && c[3] < -1.2 ? 'kay' : 'yer';
}
/* bot: tek basinayken salonu yasatir */
B.bot = function (id, ad, hayvan, pos) { var p = B.oyuncuEkle({ id: id, ad: ad, hayvan: hayvan, pos: pos || [2, 0, 3] }); p.bot = { bek: 1 + Math.random() * 3 }; return p; };
var GEZ = [[-3, 3], [3.2, 1.8], [-6.5, 1.8], [2, 4.5], [5.8, 5.2], [-6.8, -1.5], [.2, -4.9], [-2.2, -4.9], [7.2, -1.4], [11, -2], [-1.2, 5.3], [5, 2.4]];
function botKare(p, dt) {
  var b = p.bot, v = p.hiz; if (p.oturdu != null) { v.set(0, 0, 0); if ((b.bek -= dt) < 0) { var s = B.sandalye[p.oturdu]; s.kim = null; p.oturdu = null; p.pos.x -= Math.sin(p.yon) * .62; p.pos.z -= Math.cos(p.yon) * .62; b.bek = .5; } return; }
  if (!b.h) { v.x = yak(v.x, 0, 9, dt); v.z = yak(v.z, 0, 9, dt); if ((b.bek -= dt) < 0) { var q = GEZ[Math.random() * GEZ.length | 0]; b.h = q; b.s = 0; b.sn = Math.random() < .3 ? B.sandalye.findIndex(function (s) { return !s.kim && s.m.visible; }) : -1; if (b.sn >= 0) b.h = [B.sandalye[b.sn].x * 1.33, B.sandalye[b.sn].z * 1.33]; } }
  else { var dx = b.h[0] - p.pos.x, dz = b.h[1] - p.pos.z, d = Math.hypot(dx, dz); b.s += dt; if (d < .35 || b.s > 9) { if (b.sn >= 0 && d < .6 && !B.sandalye[b.sn].kim) { B.oturt(p.id, b.sn); b.bek = 8 + Math.random() * 14; } else { b.bek = 2 + Math.random() * 5; var L = ['selam', 'dans', 'gul', 'alkis', 'sasir']; if (Math.random() < .6) { var k = L[Math.random() * L.length | 0]; if (DONGU[k]) { p.poz = k; b.bek = 4; } else oyna(p, k, { tek: true }); } } b.h = null; } else { p.poz = null; var x = dx / d, z = dz / d, R = Math.hypot(p.pos.x, p.pos.z); if (R < 2.9 && b.sn < 0) { var tx = -p.pos.z / R, tz = p.pos.x / R, u = tx * x + tz * z > 0 ? 1 : -1; x = x * .3 + tx * u + p.pos.x / R * .5; z = z * .3 + tz * u + p.pos.z / R * .5; var m = Math.hypot(x, z); x /= m; z /= m; } v.x = yak(v.x, x * 1.9, 6, dt); v.z = yak(v.z, z * 1.9, 6, dt); p.yon = yakA(p.yon, Math.atan2(v.x, v.z), 7, dt); } }
  p.pos.x += v.x * dt; p.pos.z += v.z * dt; carp(p.pos, r0, v); p.pos.y = yak(p.pos.y, zemin(p.pos.x, p.pos.z, p.pos.y + .1), 14, dt);
}
function oyuncuKare(dt) {
  S.oyuncular.forEach(function (p) {
    if (p.tut) { } else if (p.id === S.benId) benKare(p, dt); else if (p.bot) botKare(p, dt); else uzakKare(p, dt);
    if (p.gec) gecisKare(p, dt); p.kok.rotation.y = p.yon; var e = p.ez = yak(p.ez || 0, 0, 9, dt), hav = !p.yer && p.id === S.benId ? sik(p.hiz.y * .012, -.05, .09) : 0; p.ic.scale.set(1 + e * .5 - hav * .4, 1 - e + hav, 1 + e * .5 - hav * .4);
    p.ic.rotation.x = yak(p.ic.rotation.x, p.egX + (p.dur === 'kay' ? -.35 : 0), 12, dt); p.ic.rotation.z = p.egZ; if (p.takla) { p.ic.rotation.x = p.takla; p.ic.position.y = .8 - .8 * Math.cos(p.takla); p.ic.position.z = -.8 * Math.sin(p.takla); } else { p.ic.position.set(0, 0, 0); }
    p.kok.visible = !p.gizle && !(p.id === S.benId && S.kam === 0 && !S.mod && !S.disKam);
    if (p.ka) { klipSec(p, dt); p.ka.update(dt); if (p.agizK === undefined) p.agizK = p.model.getObjectByName('agiz') || null; if (p.agizK && p.agiz > .05) p.agizK.scale.multiplyScalar(1 + p.agiz * (1.1 + .6 * Math.sin(S.t * 26))); if (p.agiz > .1 && p.kafa) p.kafa.rotation.x += Math.sin(S.t * 11) * .03 * p.agiz; if (p.salla && p.kafa) p.kafa.rotation.x += Math.sin(S.t * 7.5) * .07; }
    if (p.aks && p.aks.kare) try { p.aks.kare(dt, S.t); } catch (x) { p.aks.kare = null; }
  });
}
function gecisKare(p, dt) {
  var g = p.gec; if (p.tut || p.sen > 0 || Math.hypot(p.pos.x - g.lx, p.pos.z - g.lz) > .4) { p.gec = null; return; }
  var u = Math.min(1, (g.t += dt) / g.d), yum = function (k) { k = sik(k, 0, 1); return k * k * (3 - 2 * k); }, fx = Math.sin(g.sy), fz = Math.cos(g.sy);
  if (g.otur) { var ax = g.sx - fx * .55, az = g.sz - fz * .55; if (u < .5) { var a = yum(u / .5); p.pos.x = g.x + (ax - g.x) * a; p.pos.z = g.z + (az - g.z) * a; p.yon = g.yon; p.yon = g.yon + aciFark(g.yon, g.sy) * yum(u / .4); } else { var b = yum((u - .5) / .5); p.pos.x = ax + (g.sx - ax) * b; p.pos.z = az + (g.sz - az) * b; p.yon = g.sy; } p.pos.y = .03; }
  else { var c = yum(u); p.pos.x = g.x - fx * .62 * c; p.pos.z = g.z - fz * .62 * c; p.yon = g.sy; p.pos.y = .03; }
  g.lx = p.pos.x; g.lz = p.pos.z; p.hiz.set(0, 0, 0); if (u >= 1) p.gec = null;
}
/* konma tozu */
var TZ; function toz(y, g) { if (!TZ) { var n = 48, G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); G.setAttribute('o', new T.BufferAttribute(new Float32Array(n), 1)); G.boundingSphere = new T.Sphere(new T.Vector3(), 99); TZ = { n: n, i: 0, v: new Float32Array(n * 3), G: G, m: new T.Points(G, new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute float o;varying float a;void main(){a=o;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=(1.4-o)*190./-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.95,.82,.66,smoothstep(.5,.05,d)*a*.28);}' })) }; sahne.add(TZ.m); } for (var k = 0; k < Math.min(12, g * 1.4); k++) { var i = TZ.i++ % TZ.n, a = Math.random() * 6.283, p = TZ.G.attributes.position; p.setXYZ(i, y.x + Math.cos(a) * .3, y.y + .05, y.z + Math.sin(a) * .3); TZ.v[i * 3] = Math.cos(a) * 1.1; TZ.v[i * 3 + 1] = .4 + Math.random() * .5; TZ.v[i * 3 + 2] = Math.sin(a) * 1.1; TZ.G.attributes.o.setX(i, 1); } }
function tozKare(dt) { if (!TZ) return; var p = TZ.G.attributes.position, o = TZ.G.attributes.o; for (var i = 0; i < TZ.n; i++) if (o.getX(i) > 0) { o.setX(i, Math.max(0, o.getX(i) - dt * 1.8)); p.setXYZ(i, p.getX(i) + TZ.v[i * 3] * dt, p.getY(i) + TZ.v[i * 3 + 1] * dt, p.getZ(i) + TZ.v[i * 3 + 2] * dt); TZ.v[i * 3] *= .94; TZ.v[i * 3 + 2] *= .94; } p.needsUpdate = o.needsUpdate = true; }

/* ================= kamera ================= */
var KM = B.km = { yaw: .55, pit: .30, uz: 4.6, h: new T.Vector3(0, 1.3, 0), p: new T.Vector3(6, 3, 6), hed: 4.6, fov: 58, sars: 0 }, _p = new T.Vector3(), _h = new T.Vector3();
B.KAMERA = ['Birinci şahıs', 'Arkadan', 'Üstten'];
B.kameraSec = function (i) { S.kam = (i + 3) % 3; if (S.kam === 2) KM.pit = 1.0; else if (S.kam === 1) KM.pit = .30; else KM.pit = 0; (B.tavan || []).forEach(function (m) { m.visible = S.kam !== 2; }); };
B.sarsinti = function (k) { if (window.bvEk) { if (!bvEk.ayar.sarsinti) return; bvEk.titret(150, Math.min(1, k * 3)); } KM.sars = Math.max(KM.sars, k); };
B.sinema = null;   // {p:[..], h:[..]} tanitim kamerasi
function kameraKare(dt) {
  if (S.mod && S.mod.kamera) return; var b = S.oyuncular.get(S.benId);
  if (B.sinema) { var s = B.sinema(S.t, dt); _p.fromArray(s.p); _h.fromArray(s.h); KM.p.lerp(_p, s.hizli ? 1 : 1 - Math.exp(-1.6 * dt)); KM.h.lerp(_h, s.hizli ? 1 : 1 - Math.exp(-1.6 * dt)); kamera.position.copy(KM.p); kamera.lookAt(KM.h); kamera.fov = yak(kamera.fov, s.fov || 46, 2, dt); kamera.updateProjectionMatrix(); return; }
  if (!b) return; KM.sars = yak(KM.sars, 0, 5, dt); var fov = 58;
  if (S.kam === 0) { _p.set(b.pos.x, b.pos.y + (b.oturdu != null ? 1.18 : 1.46), b.pos.z); kamera.position.set(yak(kamera.position.x, _p.x, 40, dt), yak(kamera.position.y, _p.y, 18, dt), yak(kamera.position.z, _p.z, 40, dt)); if (kamera.position.distanceTo(_p) > 1.5) kamera.position.copy(_p); var v = Math.hypot(b.hiz.x, b.hiz.z), bb = b.yer ? Math.sin(S.t * v * 2.7) * .022 * Math.min(1, v / 3) : 0; kamera.position.y += bb; _h.set(kamera.position.x - Math.sin(KM.yaw) * Math.cos(KM.pit), kamera.position.y - Math.sin(KM.pit), kamera.position.z - Math.cos(KM.yaw) * Math.cos(KM.pit)); kamera.lookAt(_h); KM.p.copy(kamera.position); KM.h.copy(_h); fov = 72 + Math.min(6, v); }
  else {
    var ust = S.kam === 2, uz = ust ? KM.uz * 2.3 : KM.uz; _h.set(b.pos.x, b.pos.y + (ust ? .6 : 1.28), b.pos.z); if (KM.h.distanceTo(_h) > 6) KM.h.copy(_h); KM.h.x = yak(KM.h.x, _h.x, 12, dt); KM.h.y = yak(KM.h.y, _h.y, 7, dt); KM.h.z = yak(KM.h.z, _h.z, 12, dt);
    var cp = Math.cos(KM.pit), dx = Math.sin(KM.yaw) * cp, dy = Math.sin(KM.pit), dz = Math.cos(KM.yaw) * cp, m = uz, t; if (!ust) for (t = .4; t < uz; t += .15) { var x = KM.h.x + dx * t, y = KM.h.y + dy * t, z = KM.h.z + dz * t; if (kapali(x, y, z)) { m = Math.max(.7, t - .22); break; } }
    KM.hed = m < KM.hed ? yak(KM.hed, m, 22, dt) : yak(KM.hed, m, 4, dt); kamera.position.set(KM.h.x + dx * KM.hed, KM.h.y + dy * KM.hed, KM.h.z + dz * KM.hed); if (KM.sars > .002) kamera.position.addScaledVector(_v.set(Math.random() - .5, Math.random() - .5, Math.random() - .5), KM.sars); kamera.lookAt(KM.h.x, KM.h.y + (ust ? 0 : .12), KM.h.z); KM.p.copy(kamera.position); fov = ust ? 42 : 56 + Math.min(5, Math.hypot(b.hiz.x, b.hiz.z)); b.kok.visible = KM.hed > .95;
  }
  if (Math.abs(kamera.fov - fov) > .05) { kamera.fov = yak(kamera.fov, fov, 5, dt); kamera.updateProjectionMatrix(); }
}
function kapali(x, y, z) {
  if (y < .12 || (x>-2.82&&x<.34&&z>6.03&&z<7.92&&y<4.3)) return true; var ic = KM.h.x < X0;
  if (ic && (KM.h.z > Z0 - .1 || z > Z0 - .1)) { if (z > Z0 + .5) return x < -13.8 || x > 13.8 || y > 4 || z > 28.85; if (Math.abs(x) > X0 - .2 || y > 4.1) return true; if (z > Z0 - .15) return false; } if (ic) { if (x < -X0 + .15 || (z > Z0 - .15 && y > 4.1) || z < -Z0 + .2) return true; if (x > X0 - .12 && !(z > -3.3 && z < .3 && y < 2.9)) return true; if (y > 7.1 - (7.3 - 5.2) * Math.abs(z) / 7) return true; if (x < LX && z < LZ + .02 && y > LY - .36 && y < LY + .05) return true; } else { if (x < X0 + .35 && !(z > -3.3 && z < .3 && y < 2.9)) return true; if (y < 5 && (x > 19.5 || z > 6.6 || z < -7.6) && !(x > 17.6 && x < 73.5 && Math.abs(z) < 16.5)) return true; }
  for (var i = 0; i < KUT.length; i++) { var q = KUT[i]; if (q[4] > .8 && q[4] < 5 && x > q[0] && x < q[1] && z > q[2] && z < q[3] && y < q[4]) return true; } return false;
}

/* ================= girdi ================= */
var TUS = B.tus = {}, kilit = false;
B.klavyeKapali = function () { var a = document.activeElement; return S.duraklat || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) || (window.BVMarket && BVMarket.acik && BVMarket.acik()); };
function girdiKur(t) {
  addEventListener('keydown', function (e) { if (B.klavyeKapali() || e.ctrlKey || e.metaKey) return; if (!e.repeat) { TUS[e.code] = 1; if (e.code === 'Space') S.giris.zipla = true; if (B.tusBasildi && !(S.mod && !S.mod.joystick)) B.tusBasildi(e); if (e.code === 'KeyE' && !(S.mod && !S.mod.joystick)) kullan(); } if (/Space|Arrow|Tab/.test(e.code)) e.preventDefault(); });
  addEventListener('keyup', function (e) { TUS[e.code] = 0; if (B.tusBirakildi) B.tusBirakildi(e); }); addEventListener('blur', function () { for (var k in TUS) TUS[k] = 0; });
  var s = null, tik = null; addEventListener('pointerup', function (e) { var q = tik; tik = null; if (!q || e.button !== 0 || performance.now() - q.t > 300 || Math.hypot(e.clientX - q.x, e.clientY - q.y) > 8) return; if (S.mod || S.duraklat || B.sinema || B.klavyeKapali()) return; if (!(B.solTikPak && B.solTikPak())) B.yumruk(); }); t.addEventListener('pointerdown', function (e) { if (S.mod && !S.mod.joystick) return; if (S.duraklat || B.sinema) return; tik = e.button === 0 && e.pointerType === 'mouse' ? { t: performance.now(), x: e.clientX, y: e.clientY } : null; s = { id: e.pointerId, x: e.clientX, y: e.clientY }; if (S.kam === 0 && e.pointerType === 'mouse' && t.requestPointerLock) { try { t.requestPointerLock(); } catch (x) { } } });
  addEventListener('pointermove', function (e) { if (document.pointerLockElement === t) { bak(e.movementX * .0024, e.movementY * .0024); return; } if (!s || e.pointerId !== s.id) return; bak((e.clientX - s.x) * .005, (e.clientY - s.y) * .004); s.x = e.clientX; s.y = e.clientY; });
  addEventListener('pointerup', function (e) { if (s && e.pointerId === s.id) s = null; }); addEventListener('pointercancel', function () { s = null; });
  t.addEventListener('wheel', function (e) { if (S.mod || B.sinema) return; e.preventDefault(); KM.uz = sik(KM.uz * (1 + Math.sign(e.deltaY) * .1), 1.8, 8); }, { passive: false }); t.addEventListener('contextmenu', function (e) { e.preventDefault(); });
}
function bak(x, y) { KM.yaw -= x; KM.pit = sik(KM.pit + y, S.kam === 0 ? -1.2 : S.kam === 2 ? .7 : -.12, S.kam === 0 ? 1.2 : 1.35); }
B.fareBirak = function () { if (document.pointerLockElement) document.exitPointerLock(); };
var kolOnce = {}; B.kolTus = null;
function girdiOku(dt) {
  var g = S.giris, k = !B.klavyeKapali(), x = 0, z = 0; g.kos = false; g.zipBas = false;
  if (k) { x = (TUS.KeyD || TUS.ArrowRight ? 1 : 0) - (TUS.KeyA || TUS.ArrowLeft ? 1 : 0); z = (TUS.KeyS || TUS.ArrowDown ? 1 : 0) - (TUS.KeyW || TUS.ArrowUp ? 1 : 0); g.kos = !!(TUS.ShiftLeft || TUS.ShiftRight); g.zipBas = !!TUS.Space; }
  g.don = 0; if (!S.mod) { g.don = x; x = 0; } g.klavye = !!(g.don || (k && z));
  if (B.joy) { x += B.joy.x; z += B.joy.z; if (Math.hypot(B.joy.x, B.joy.z) > .85) g.kos = true; }
  var P = navigator.getGamepads ? navigator.getGamepads() : [], i, c; for (i = 0; i < P.length; i++) if (P[i] && P[i].connected) { c = P[i]; break; }
  if (c && !S.duraklat) { var o = function (v) { return Math.abs(v) < .16 ? 0 : v; }, a = c.axes; if (Math.hypot(a[0], a[1]) > .16) { x += a[0]; z += a[1]; if (Math.hypot(a[0], a[1]) > .92) g.kos = true; } if (c.buttons[10] && c.buttons[10].pressed || c.buttons[7] && c.buttons[7].pressed) g.kos = true; bak(o(a[2] || 0) * 2.8 * dt, o(a[3] || 0) * 2 * dt); c.buttons.forEach(function (b, n) { if (b.pressed && !kolOnce[n]) { if (S.mod && !S.mod.joystick) { } else if (n === 0) g.zipla = true; else if (n === 2) kullan(); else if (B.kolTus) B.kolTus(n); } kolOnce[n] = b.pressed; }); if (c.buttons[0].pressed) g.zipBas = true; }
  if (g.oto > 0) { g.oto -= dt; if (!x && !z) z = -1; }
  g.x = x; g.z = z;
}

/* ================= etkilesim noktalari ================= */
B.nokta = function (o) { o.r = o.r || 1.6; nokta.push(o); return function () { nokta.splice(nokta.indexOf(o), 1); }; };
var aktif = null; function noktaKare() {
  var b = S.oyuncular.get(S.benId), en = null, ed = 1e9; if (b && !S.mod && !B.sinema && b.oturdu == null) nokta.forEach(function (n) { if (n.kosul && !n.kosul()) return; var d = Math.hypot(b.pos.x - n.pos[0], b.pos.z - n.pos[2]); if (d < n.r && Math.abs(b.pos.y - n.pos[1]) < 1.3 && d < ed) { ed = d; en = n; } });
  if (en !== aktif || (en && en.canli)) { aktif = en; if (B.ipucu) B.ipucu(en ? { ikon: en.ikon, etiket: typeof en.etiket === 'function' ? en.etiket() : en.etiket } : null); }
}
function kullan() { if (aktif && !S.mod) { try { aktif.ac(); } catch (e) { console.error(e); } } }
B.kullan = kullan;

/* ================= eklentiler ================= */
function dene(e, f, a, b) { try { if (e[f]) e[f](a, b); } catch (x) { console.error('eklenti ' + e.ad, x); e.hata = (e.hata || 0) + 1; if (e.hata > 20) e.kare = null; } }
B.eklenti = function (e) { eklentiler.push(e); if (S.hazir || ekAcik) kurEk(e); };
function kurEk(e) { if (e.kuruldu) return; e.kuruldu = true; var L = Object.create(B); Object.defineProperties(L, { kalite: { get: function () { return S.kalite; } }, benId: { get: function () { return S.benId; } }, oyuncular: { get: function () { return S.oyuncular; } }, mobil: { value: matchMedia('(pointer:coarse)').matches && !matchMedia('(pointer:fine)').matches } }); L.yolla = function (m) { if (B.ag) B.ag({ e: e.ad, m: m }); }; L.host = function () { return B.agHost ? B.agHost() : true; }; e.L = L; dene(e, 'kur', L); }
var ekAcik = false; (B.sahneHazir = []).push(function () { ekAcik = true; eklentiler.forEach(kurEk); });
B.agMesaj = function (kim, d) { var e = eklentiler.find(function (q) { return q.ad === d.e; }); if (e && e.kuruldu) dene(e, 'mesaj', kim, d.m); };
B.modAl = function (o) { if (S.mod) return null; S.mod = o; B.fareBirak(); if (B.modDegisti) B.modDegisti(o); var bitti = false; return function () { if (bitti) return; bitti = true; if (S.mod === o) S.mod = null; if (B.modDegisti) B.modDegisti(null); KM.h.copy(S.oyuncular.get(S.benId).pos); KM.h.y += 1.3; }; };
B.ses = function () { }; B.bildir = function () { }; B.odul = function () { }; B.kurallar = function () { return Promise.resolve(); };

/* ================= dongu ================= */
var son = 0, yav = 0, sayac = 0; B.fps = 60;
function dongu(z) {
  requestAnimationFrame(dongu); if (B.durdur) { son = z; return; } if (z - son < 13) return; var dt = Math.min(.05, (z - son) / 1000); son = z; if (dt <= 0) return; B.adim(dt); B.ciz(); B.fps = kar(B.fps, 1 / dt, .05);
  if (S.t > 6 && B.otoKalite !== false && !(window.bvEk && bvEk.ayar.kaliteElle)) { yav = B.fps < 50 ? yav + dt : 0; if (yav > 2) { yav = 0; if (S.kalite === 'yuksek') B.kaliteAyarla('orta'); else if (S.kalite === 'orta') B.kaliteAyarla('dusuk'); B.kaliteDustu && B.kaliteDustu(S.kalite); } }
}
B.adim = function (dt) {
  S.t += dt; S.dt = dt; U.uT.value = S.t; var a = .9 + .18 * Math.sin(S.t * 11) * Math.sin(S.t * 7.3) + .1 * Math.sin(S.t * 23); B.atesIsik.intensity = 1.15 * a; B.atesIsik2.intensity = 1.7 * a;
  girdiOku(dt); oyuncuKare(dt); toplarKare(dt); kapiKare(dt); tozKare(dt); eklentiler.forEach(function (e) { if (e.kuruldu && e.kare) dene(e, 'kare', dt, S.t); }); noktaKare(); kameraKare(dt); for (var i = 0; i < kareler.length; i++) kareler[i](dt, S.t); etiketKare();
};
/* lamba havuzu: sahnedeki onlarca noktasal ışık her pikselde hesaplanıp kasıyordu. Yalnız oyuncuya en yakın birkaçı yanar;
   gerçek lamba sayısı hep aynı kaldığı için gölgelendirici yeniden derlenmez */
var HAVUZ_I = null, ASIL = [], havuzSay = 0, bakN = new T.Vector3(), yerN = new T.Vector3();
function isikHavuzu() {
  var n = S.kalite === 'yuksek' ? 6 : S.kalite === 'orta' ? 4 : 3, i;
  if (!HAVUZ_I || HAVUZ_I.length !== n) { (HAVUZ_I || []).forEach(function (l) { sahne.remove(l); }); HAVUZ_I = []; for (i = 0; i < n; i++) { var l = new T.PointLight(0xffffff, 0, 1, 1); l.userData.havuz = 1; sahne.add(l); HAVUZ_I.push(l); } }
  if (havuzSay++ % 90 === 0) sahne.traverse(function (o) { if (o.isPointLight && !o.userData.havuz && !o.userData.asil && !o.castShadow) { o.userData.asil = 1; o.userData.acik = o.visible; ASIL.push(o); } });
  kamera.getWorldDirection(bakN); bakN.multiplyScalar(5).add(kamera.position);
  var L = [];
  ASIL.forEach(function (o) {
    if (o.visible) { o.userData.acik = true; o.visible = false; }   // başka kod yeniden açtıysa yine havuz devralır
    var u = o.parent, gorunur = !!u; while (u) { if (!u.visible) gorunur = false; u = u.parent; }
    if (!gorunur || o.userData.acik === false || o.intensity <= .01) return;
    o.updateWorldMatrix(true, false); yerN.setFromMatrixPosition(o.matrixWorld); L.push({ o: o, u: Math.max(0, yerN.distanceTo(bakN) - (o.distance || 10) * .5), x: yerN.x, y: yerN.y, z: yerN.z });
  });
  L.sort(function (a, b) { return a.u - b.u; });
  var esik = L.length > n ? L[n].u : Infinity;
  HAVUZ_I.forEach(function (l, i) { var q = L[i]; if (!q) { l.intensity = 0; return; } l.position.set(q.x, q.y, q.z); l.color.copy(q.o.color); l.distance = q.o.distance; l.decay = q.o.decay; l.intensity = q.o.intensity * (esik === Infinity ? 1 : Math.min(1, .25 + (esik - q.u) / 3)); });
}
var golgeKare = 0; B.ciz = function () { isikHavuzu(); cizer.shadowMap.autoUpdate = false; cizer.shadowMap.needsUpdate = golgeKare++ % 3 === 0; SP.ciz(sahne, kamera); };
B.cizKam = function (k) { SP.ciz(sahne, k); };
B.herKare = function (f) { kareler.push(f); };
B.gunAyarla = function (k, hemen) {   // 0 gece 1 gunduz
  U.uGun.value = k; SP.son.uniforms.e.value = kar(1.08, .92, k); B.hemi.intensity = kar(.62, .95, k); B.hemi.color.set(k > .5 ? 0xe8f0ff : 0xffe3c0); B.dolgu.intensity = kar(.28, .8, k); B.dolgu.color.set(k > .5 ? 0xfff0d8 : 0x9fc4ff); B.fener.intensity = kar(1.5, .8, k); sahne.fog.color.set(k > .5 ? 0xbfd6ea : 0x0b1626); B.sehir.material.color.set(k > .5 ? 0x9db7d4 : 0xffffff); B.karYer.material.color.set(k > .5 ? 0xffffff : 0x5a6c94); if (S.hazir) B.yansimaYenile();
};
B.nabiz = function (v) { U.uNabiz.value = v; };
})();
