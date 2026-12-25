/* SON DOKUNUŞ: bütün mini oyunlarda ışıma, canlı renk, hafif köşe karartma. Düşük kalitede ya da WebGL1'de kapalı. */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE;
let R = null;
const V = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
const gecis = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: 'varying vec2 vU;' + f, depthTest: false, depthWrite: false });
function kur(w, h, ms) {
  if (R) for (const k of ['ana', 'a', 'b', 'c', 'd']) R[k].dispose();
  const hedef = (x, y, Sinif, derin) => { const t = new (Sinif || T.WebGLRenderTarget)(Math.max(2, x | 0), Math.max(2, y | 0), { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: !!derin, stencilBuffer: false }); t.texture.encoding = T.sRGBEncoding; t.texture.generateMipmaps = false; return t; };
  const o = R || {};
  o.w = w; o.h = h; o.ana = hedef(w, h, ms ? T.WebGLMultisampleRenderTarget : null, true); if (ms) o.ana.samples = 4;
  o.a = hedef(w / 4, h / 4); o.b = hedef(w / 4, h / 4); o.c = hedef(w / 8, h / 8); o.d = hedef(w / 8, h / 8);
  if (!o.sahne) {
    o.sahne = new T.Scene(); o.kam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); o.q = new T.Mesh(new T.PlaneGeometry(2, 2)); o.q.frustumCulled = false; o.sahne.add(o.q);
    /* parlak yerleri ayır */
    o.sec = gecis({ t: { value: null }, d: { value: new T.Vector2() } }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=(texture2D(t,vU+d*vec2(-1.,-1.)).rgb+texture2D(t,vU+d*vec2(1.,-1.)).rgb+texture2D(t,vU+d*vec2(-1.,1.)).rgb+texture2D(t,vU+d).rgb)*.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.87,1.02,l),1.);}');
    o.bulanik = gecis({ t: { value: null }, d: { value: new T.Vector2() } }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,vU).rgb*.227;c+=(texture2D(t,vU+d*1.385).rgb+texture2D(t,vU-d*1.385).rgb)*.316;c+=(texture2D(t,vU+d*3.231).rgb+texture2D(t,vU-d*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}');
    o.son = gecis({ t: { value: null }, p: { value: null }, q: { value: null } }, 'uniform sampler2D t,p,q;void main(){vec3 c=texture2D(t,vU).rgb;vec3 b=texture2D(p,vU).rgb*.6+texture2D(q,vU).rgb*.7;c=1.-(1.-c)*(1.-b*.3);float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.16);c=mix(c,c*c*(3.-2.*c),.2);vec2 k=vU-.5;c*=1.-dot(k,k)*.3;gl_FragColor=vec4(c,1.);}');
  }
  return o;
}
PK.son = function (cizer, sahne, kam, kal) {
  if (kal === 'dusuk' || !cizer.capabilities.isWebGL2) { cizer.render(sahne, kam); return; }
  const v = cizer.getDrawingBufferSize(PK.sonV || (PK.sonV = new T.Vector2()));
  if (!R || R.w !== v.x || R.h !== v.y) R = kur(v.x, v.y, true);
  cizer.setRenderTarget(R.ana); cizer.render(sahne, kam);
  const cagri = cizer.info.render.calls, ucgen = cizer.info.render.triangles;
  const bas = (mal, hedef) => { R.q.material = mal; cizer.setRenderTarget(hedef); cizer.render(R.sahne, R.kam); };
  const bulan = (kaynak, ara) => { const x = 1 / kaynak.width, y = 1 / kaynak.height; R.bulanik.uniforms.t.value = kaynak.texture; R.bulanik.uniforms.d.value.set(x, 0); bas(R.bulanik, ara); R.bulanik.uniforms.t.value = ara.texture; R.bulanik.uniforms.d.value.set(0, y); bas(R.bulanik, kaynak); };
  R.sec.uniforms.t.value = R.ana.texture; R.sec.uniforms.d.value.set(1 / v.x, 1 / v.y); bas(R.sec, R.a); bulan(R.a, R.b);
  R.sec.uniforms.t.value = R.a.texture; R.sec.uniforms.d.value.set(1 / R.a.width, 1 / R.a.height); R.bulanik.uniforms.t.value = R.a.texture; R.bulanik.uniforms.d.value.set(1 / R.c.width, 0); bas(R.bulanik, R.c); bulan(R.c, R.d);
  R.son.uniforms.t.value = R.ana.texture; R.son.uniforms.p.value = R.a.texture; R.son.uniforms.q.value = R.c.texture; bas(R.son, null);
  cizer.info.render.calls = cagri; cizer.info.render.triangles = ucgen;
};
})(typeof window !== 'undefined' ? window : globalThis);
