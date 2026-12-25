/* Saklan · karakter: parti/karakter.js'ten uyarlanmış kopya (yöntemle üretilen yürüme, eğilme, yaylı uzuvlar) + parçacıklar */
(function () {
'use strict';
if (!THREE.Object3D.prototype.removeFromParent) THREE.Object3D.prototype.removeFromParent = function () { if (this.parent) this.parent.remove(this); return this; };
const SK = window.SK, T = THREE, PK = window.SKP = { DT: 1 / 60, kis: SK.kis, lerp: SK.lerp, zar: SK.zar, RENK: SK.RENK, HAYVAN: SK.HAYVANLAR, K: { HIZ: 5.3, YUK: .92, YUKE: .5 }, D: { NORMAL: 0, SERSEM: 1, BAYGIN: 2, KALK: 3, TUTULU: 4, ELENDI: 5, BEKLE: 6 } };
const hs = {}, C = c => { const k = new T.Color(c); k.getHSL(hs); k.setHSL(hs.h, Math.min(1, hs.s * 1.12), hs.l * (hs.l > .5 ? .955 : 1)); return k.convertSRGBToLinear(); };
PK.C = C;
PK.malzeme = function (o) {
  o = o || {}; const m = new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 1, metalness: 0 }, o.m));
  m.onBeforeCompile = s => {
    s.vertexShader = 'attribute vec2 pi; varying vec2 vPi; varying vec3 vDn;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvPi=pi;\n#ifdef USE_INSTANCING\nvDn=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvDn=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif');
    s.fragmentShader = 'varying vec2 vPi; varying vec3 vDn;\nfloat hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n' +
      s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.puruzsuz ? '' : 'diffuseColor.rgb*=.93+.14*nn(vDn*1.7);'))
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vPi.x,.04,1.);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vPi.y;' + (o.tuy ? 'float fr=pow(1.-clamp(dot(normalize(vViewPosition),normalize(vNormal)),0.,1.),2.5);totalEmissiveRadiance+=(diffuseColor.rgb*.55+vec3(.035,.032,.03))*fr*step(.5,vPi.x);' : ''));
  };
  m.customProgramCacheKey = () => 'pk' + (o.tuy ? 1 : 0) + (o.puruzsuz ? 1 : 0); return m;
};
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
/* Parti Kupası · karakter görünümü: GLB kemikleri üstünde yöntemle üretilen hareket + yaylı uzuv parçacıkları (aktif bez bebek).
   Her kol/bacak ucu gerçek bir parçacıktır; ayaktayken poza yayla bağlı, bayılınca yaylar gevşer, yerçekimi ve zemin devralır. */
(function () {
'use strict';
const PK = window.SKP, T = THREE, D = PK.D, K = PK.K, kis = PK.kis, lerp = PK.lerp, C = PK.C;
const S = {}, V = () => new T.Vector3(), X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1);
const ad = s => s.replace(/\./g, '');
const nrm = (a, i, k) => { const v = a.isInterleavedBufferAttribute ? a.data.array[i * a.data.stride + a.offset + k] : a.array[i * a.itemSize + k]; if (!a.normalized) return v; const t = a.isInterleavedBufferAttribute ? a.data.array : a.array; return t instanceof Int16Array ? Math.max(v / 32767, -1) : t instanceof Uint16Array ? v / 65535 : t instanceof Int8Array ? Math.max(v / 127, -1) : t instanceof Uint8Array ? v / 255 : v; };

function hazirla(gltf) {
  const sah = gltf.scene, par = []; sah.updateMatrixWorld(true); sah.traverse(o => { if (o.isSkinnedMesh) par.push(o); });
  if (!par.length) throw new Error('iskelet yok'); const sk = par[0].skeleton, kem = {}; sk.bones.forEach((b, i) => { kem[ad(b.name)] = i; });
  /* dinlenme konumu: ters bağlama matrisinden */
  const rest = sk.boneInverses.map(m => m.clone().invert()), bp = sk.bones.map(b => V().setFromMatrixPosition(b.matrixWorld)), bq = sk.bones.map(b => b.getWorldQuaternion(new T.Quaternion()));
  let nv = 0, ni = 0; par.forEach(m => { nv += m.geometry.attributes.position.count; ni += m.geometry.index.count; });
  const EK = 26 * 8, P = new Float32Array((nv + EK) * 3), N = P.slice(), Q = P.slice(), W = new Float32Array((nv + EK) * 2), SI = new Uint16Array((nv + EK) * 4), SW = new Float32Array((nv + EK) * 4), TY = new Float32Array((nv + EK) * 4), IT = [], I = []; let tuyVar = false; let v = 0; const a = V(), n = V(), m4 = new T.Matrix4(), t4 = new T.Matrix4(), nm = new T.Matrix3();
  const deri = [];
  par.forEach(m => {
    const g = m.geometry.attributes, M = m.material, dr = /deri/.test(M.name), c = M.color, isi = M.emissive ? (M.emissive.r + M.emissive.g + M.emissive.b) / 3 : 0, son = M.roughness < .5;
    for (let i = 0; i < g.position.count; i++, v++) {
      let s = 0; const j = [0, 1, 2, 3].map(k => nrm(g.skinIndex, i, k)), w = [0, 1, 2, 3].map(k => { const x = nrm(g.skinWeight, i, k); s += x; return x; });
      /* dinlenme pozunda dünya konumu */
      a.set(nrm(g.position, i, 0), nrm(g.position, i, 1), nrm(g.position, i, 2)).applyMatrix4(m.bindMatrix); n.set(nrm(g.normal, i, 0), nrm(g.normal, i, 1), nrm(g.normal, i, 2));
      m4.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0); for (let k = 0; k < 4; k++) if (w[k] > 0) { t4.multiplyMatrices(sk.bones[j[k]].matrixWorld, sk.boneInverses[j[k]]); for (let e = 0; e < 16; e++) m4.elements[e] += t4.elements[e] * w[k] / s; }
      a.applyMatrix4(m4); nm.getNormalMatrix(m4); n.applyMatrix3(nm).normalize();
      P.set([a.x, a.y, a.z], v * 3); N.set([n.x, n.y, n.z], v * 3); const r = g.color; Q.set(r ? [nrm(r, i, 0) * c.r, nrm(r, i, 1) * c.g, nrm(r, i, 2) * c.b] : [c.r, c.g, c.b], v * 3);
      if (dr) deri.push(v); if (g._tuy) { tuyVar = true; for (let k = 0; k < 4; k++) TY[v * 4 + k] = nrm(g._tuy, i, k); } W[v * 2] = M.roughness; W[v * 2 + 1] = isi * .8; SI.set(j, v * 4); SW.set(w.map(x => x / s), v * 4);
    }
    const b = v - g.position.count, ix = m.geometry.index; const h = g._tuy ? IT : I; for (let i = 0; i < ix.count; i++) h.push(ix.getX(i) + b);
  });
  /* atkı: boyna oturan bant, oyuncu renginde */
  const by = kem.bag_boyun != null ? bp[kem.bag_boyun].y : bp[kem.head].y - .02, bx = bp[kem.head], R = new Float32Array(26).fill(.16), kolK = ['uparmL', 'uparmR', 'forearmL', 'forearmR', 'handL', 'handR'].map(k => kem[k]);
  for (let i = 0; i < nv; i++) { if (Math.abs(P[i * 3 + 1] - by + .02) > .05) continue; let kol = 0; for (let k = 0; k < 4; k++) if (kolK.includes(SI[i * 4 + k])) kol += SW[i * 4 + k]; if (kol > .3) continue; const dx = P[i * 3] - bx.x, dz = P[i * 3 + 2] - bx.z, r = Math.hypot(dx, dz), t = Math.round((Math.atan2(dx, dz) / 6.2832 + 1) * 26) % 26; if (r < .27) for (const q of [t, (t + 1) % 26, (t + 25) % 26]) R[q] = Math.max(R[q], r * (q === t ? 1 : .97)); }
  const R2 = R.map((r, i) => (R[(i + 25) % 26] + r * 2 + R[(i + 1) % 26]) / 4), as = v;
  for (let i = 0; i < 26; i++) for (let k = 0; k < 8; k++, v++) { const t = i / 26 * 6.2832, u = k / 8 * 6.2832, rr = R2[i] + .012 + Math.cos(u) * .034, y = by - .015 + Math.sin(u) * .05 - Math.max(0, Math.cos(t)) * .05; P.set([bx.x + Math.sin(t) * rr, y, bx.z + Math.cos(t) * rr], v * 3); a.set(Math.sin(t) * Math.cos(u), Math.sin(u) * .6, Math.cos(t) * Math.cos(u)).normalize(); N.set([a.x, a.y, a.z], v * 3); W[v * 2] = .85; SI.set([kem.chest, kem.head, 0, 0], v * 4); SW.set([.75, .25, 0, 0], v * 4); const o = as + i * 8 + k, o2 = as + i * 8 + (k + 1) % 8, p = as + (i + 1) % 26 * 8 + k, p2 = as + (i + 1) % 26 * 8 + (k + 1) % 8; I.push(o, p, o2, o2, p, p2); }
  let boy = 0; for (let i = 0; i < nv; i++) boy = Math.max(boy, P[i * 3 + 1]); const sc = kis(1.68 / boy, .8, 1.25);
  const g = new T.BufferGeometry(), at = (k, d, s) => g.setAttribute(k, new T.BufferAttribute(d, s)); at('position', P, 3); at('normal', N, 3); at('color', Q, 3); at('pi', W, 2); at('skinIndex', SI, 4); at('skinWeight', SW, 4); const kalan = I.filter((x, i) => !deri.length || I[i - i % 3] < as), hep = IT.concat(I.filter((x, i) => !deri.length || I[i - i % 3] < as)); g.setIndex(hep); if (tuyVar) at('_tuy', TY, 4); const lod = kume(P, N, Q, W, hep, .034);
  const kemL = sk.bones.map((b, i) => ({ ad: ad(b.name), ust: b.parent && sk.bones.includes(b.parent) ? sk.bones.indexOf(b.parent) : -1, p: bp[i], q: bq[i] }));
  return { deri, g, lod, tuyI: tuyVar ? IT : null, kalan, kem, kemL, as, ae: v, sc, boy: boy * sc, klip: gltf.animations || [], tavan: kem.bag_kafa != null ? bp[kem.bag_kafa].y * sc : boy * sc };
}
/* uzaktan görünen sade gövde: yakın köşeler kümelenir, parlak küçük parçalar (göz, diş) korunur */
function kume(P, N, Q, W, I, h) {
  const n = P.length / 3, yer = new Map(), y = new Uint32Array(n); for (let i = 0; i < n; i++) { if (W[i * 2] < .5 || W[i * 2 + 1] > .05) { y[i] = i; continue; } const k = Math.round(P[i * 3] / h) + '_' + Math.round(P[i * 3 + 1] / h) + '_' + Math.round(P[i * 3 + 2] / h) + '_' + (N[i * 3] > 0) + (N[i * 3 + 2] > 0) + '_' + (Q[i * 3] * 5 | 0) + (Q[i * 3 + 1] * 5 | 0); const a = yer.get(k); if (a == null) { yer.set(k, i); y[i] = i; } else y[i] = a; }
  const o = []; for (let i = 0; i < I.length; i += 3) { const a = y[I[i]], b = y[I[i + 1]], c = y[I[i + 2]]; if (a !== b && b !== c && a !== c) o.push(a, b, c); } return o;
}
PK.karYukle = async function (hayvanlar, ilerle) {
  const L = new T.GLTFLoader(), al = u => new Promise((r, h) => L.load(u, r, e => ilerle && ilerle(e), h)); let i = 0;
  const yuk = async h => { if (S[h]) return; try { S[h] = hazirla(await al('lobi/hayvan/' + h + '.glb')); } catch (e) { S[h] = null; } i++; };
  try { const o = await (await fetch('lobi/hayvan/olcu.json')).json(); hayvanlar = hayvanlar.filter(h => o[h]); } catch (e) {}
  await yuk('ayi'); await Promise.all(hayvanlar.filter(h => h !== 'ayi').map(yuk));
  if (!S.ayi) { const v = Object.values(S).find(Boolean); if (!v) throw new Error('Hayvan modelleri yüklenemedi.'); S.ayi = v; }
  PK.varHayvan = PK.HAYVAN.filter(h => S[h]);
};
let mal = null;
/* postTon: aynı hayvandan birden çok varsa hafif renk ayrımı */
PK.Karakter = class {
  constructor(hayvan, renk, ton, tuy) {
    const s = this.s = S[hayvan] || S.ayi; this.kok = new T.Group(); this.ic = new T.Group(); this.kok.add(this.ic); this.ic.scale.setScalar(s.sc);
    const g = new T.BufferGeometry(); for (const k in s.g.attributes) if (k !== 'color' && (tuy || k !== '_tuy')) g.setAttribute(k, s.g.attributes[k]); tuy = tuy && window.BVTuy && s.tuyI ? tuy : null; g.setIndex(tuy ? s.kalan : s.lod);
    const c = s.g.attributes.color.array.slice(), r = C(renk), h = {}, t = new T.Color(); const TN = [[0, 1, 1], [.012, .95, 1.55], [-.015, .9, .62], [.0, .25, 1.35], [-.012, 1, .85], [.03, .8, 1.9], [0, .12, .8], [.02, .6, .95]][ton % 8]; if (ton) for (let i = 0; i < s.as; i++) { t.setRGB(c[i * 3], c[i * 3 + 1], c[i * 3 + 2]); t.getHSL(h); if (s.g.attributes.pi.array[i * 2] > .5) { t.setHSL((h.h + TN[0] + 1) % 1, kis(h.s * TN[1], 0, 1), kis(h.l * TN[2], 0, .95)); c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; } }
    for (const i of s.deri) { const l = c[i * 3] * .3 + c[i * 3 + 1] * .59 + c[i * 3 + 2] * .11; if (l > .16) continue; const k = .42 + kis(l * 9, 0, .5); c[i * 3] = r.r * k; c[i * 3 + 1] = r.g * k; c[i * 3 + 2] = r.b * k; }
    for (let i = s.as; i < s.ae; i++) { c[i * 3] = r.r; c[i * 3 + 1] = r.g; c[i * 3 + 2] = r.b; } g.setAttribute('color', new T.BufferAttribute(c, 3));
    if (!mal) { mal = PK.malzeme({ tuy: true, puruzsuz: true, m: { skinning: true } }); }
    const B = this.B = s.kemL.map(k => { const b = new T.Bone(); b.name = k.ad; return b; }); s.kemL.forEach((k, i) => { if (k.ust >= 0) B[k.ust].add(B[i]); else this.ic.add(B[i]); });
    this.d = s.kemL.map(() => new T.Quaternion()); this.of = s.kemL.map(() => V()); this.rp = s.kemL.map((k, i) => k.ust >= 0 ? k.p.clone().sub(s.kemL[k.ust].p) : k.p.clone());
    this.i_ = s.kemL.map(k => k.ust >= 0 ? s.kemL[k.ust].q.clone().invert() : new T.Quaternion());
    B.forEach((b, i) => { b.position.copy(this.rp[i]); if (s.kemL[i].ust >= 0) b.position.applyQuaternion(this.i_[i]); b.quaternion.copy(this.i_[i]).multiply(s.kemL[i].q); this.of[i].copy(b.position); });
    this.ic.updateMatrixWorld(true);
    const m = this.m = new T.SkinnedMesh(g, mal); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; this.ic.add(m); m.bind(new T.Skeleton(B, s.kemL.map(k => new T.Matrix4().compose(k.p, k.q, new T.Vector3(1, 1, 1)).invert())), new T.Matrix4());
    if (tuy) { const g2 = new T.BufferGeometry(); for (const k in g.attributes) g2.setAttribute(k, g.attributes[k]); g2.setIndex(s.tuyI); const t2 = new T.SkinnedMesh(g2, mal); t2.castShadow = t2.receiveShadow = true; t2.frustumCulled = false; this.ic.add(t2); t2.bind(m.skeleton, new T.Matrix4()); this.tuy = BVTuy.ekle(t2, { kalite: tuy }); }
    this.uz = ['L', 'R'].map(y => ({ y: y === 'L' ? 1 : -1, kol: this.uzuv('uparm' + y, 'forearm' + y, 'hand' + y), bac: this.uzuv('leg' + y, 'shin' + y, 'foot' + y) }));
    this.kafa = { p: V(), v: V(), ilk: true }; this.f = Math.random() * 6; this.t = Math.random() * 9; this.yuk = K.YUK; this.esn = 1; this.esnV = 0; this.gev = 0; this.goz = 2; this.poz = null; this.on = V(); this.iq = new T.Quaternion();
  }
  uzuv(a, b, c) {
    const k = this.s.kem, L = this.s.kemL; if (k[a] == null) return null; const A = L[k[a]].p, o = { a: k[a], b: k[b], c: k[c], e: V(), ev: V(), h: V(), hv: V(), te: V(), th: V(), ilk: true, da: V(), db: V() };
    const kol = a[0] === 'u'; let P1 = k[b] != null ? L[k[b]].p : null, P2 = k[c] != null ? L[k[c]].p : null; const y = a.endsWith('L') ? 1 : -1;
    if (!P1) P1 = A.clone().add(kol ? new T.Vector3(.15 * y, -.12, 0) : new T.Vector3(0, -A.y * .5, 0)); if (!P2) P2 = kol ? P1.clone().add(P1.clone().sub(A)) : P1.clone().add(new T.Vector3(0, -Math.max(.05, P1.y - .05), 0));
    o.r1 = P1.clone().sub(A); o.r2 = P2.clone().sub(P1); o.l1 = o.r1.length(); o.l2 = o.r2.length(); o.r1.normalize(); o.r2.normalize(); return o;
  }
  /* s: {x,y,z,q,v,durum,yerde,egik,itT,tutan,tuttugu,zy,ivme}; poz: 'zafer'|'uzgun'|'alkis' */
  kare(s, dt) {
    dt = Math.min(dt, .05); this.t += dt; const t = this.t, k = this.s.kem, d = this.d, sc = this.s.sc, u = s.durum, bay = u === D.BAYGIN, tutulu = u === D.TUTULU, hava = !s.yerde && !bay && !tutulu, yer = s.yerde;
    for (const q of d) q.identity();
    const hx = s.v.x, hz = s.v.z, hiz = Math.hypot(hx, hz), kos = yer ? kis(hiz / K.HIZ, 0, 1.25) : 0;
    this.kos = lerp(this.kos || 0, kos, 1 - Math.exp(-dt * 14)); this.eg = lerp(this.eg || 0, s.egik ? 1 : 0, 1 - Math.exp(-dt * 18)); this.hv = lerp(this.hv || 0, hava ? 1 : 0, 1 - Math.exp(-dt * 16)); this.gev = lerp(this.gev, bay ? 1 : u === D.KALK ? .3 : 0, 1 - Math.exp(-dt * (bay ? 24 : 7)));
    const kk = this.kos, eg = this.eg, hv = this.hv, gv = this.gev;
    /* ileri mi geri mi koşuyor */
    vq.copy(s.q).invert(); va.set(hx, 0, hz).applyQuaternion(vq); const ile = hiz > .4 ? kis(va.z / hiz * 1.6, -1, 1) : 1, yan = hiz > .4 ? va.x / hiz : 0;
    this.f += dt * (3.2 + hiz * 2.35) * (kk > .05 ? 1 : 0); const f = this.f, sn = Math.sin(f), cs = Math.cos(f);
    /* ezilme-uzama yayı */
    if (yer && !this.yO && this.vyO < -3) { this.esnV -= Math.min(4.5, -this.vyO * .42); } if (hava && this.yO && s.v.y > 3) this.esnV += 2.6; this.yO = yer; this.vyO = s.v.y;
    this.esnV += ((1 - this.esn) * 260 - this.esnV * 15) * dt; this.esn = kis(this.esn + this.esnV * dt, .68, 1.3);
    this.yuk = lerp(this.yuk, bay ? .8 : s.egik ? K.YUKE : K.YUK, 1 - Math.exp(-dt * 22));
    const nef = Math.sin(t * 2.3) * .02;
    /* gövde */
    const hp = k.hips, ch = k.chest, hd = k.head; let hy = 0;
    hy += kk * (Math.abs(cs) * .055 - .02) - eg * .16; va.set(sn * .02 * kk, hy, 0);
    this.B[hp].position.copy(this.of[hp]).add(va);
    d[hp].setFromEuler(eu.set(kk * .1 * ile + eg * .35, sn * .16 * kk, cs * .1 * kk - yan * .12 * kk));
    d[ch].setFromEuler(eu.set(kk * .1 * ile + eg * .55 + nef - hv * .08, -sn * .3 * kk, -cs * .05 * kk));
    let hX = -kk * .12 * ile - eg * .72 + nef * -1 + hv * (s.v.y > 0 ? -.2 : .22), hY = 0;
    if (s.bak != null && !bay) { hY = kis(s.bak, -.9, .9) * (1 - kk * .5); } else if (kk < .1) hY = Math.sin(t * .7) * .28 * Math.max(0, Math.sin(t * .23));
    this.hY = lerp(this.hY || 0, hY, 1 - Math.exp(-dt * 7));
    /* uzuv hedefleri: yön vektörleri, gövde (kol) / kalça (bacak) çerçevesinde */
    const it = s.itT, vur = it < .45 ? (it < .05 ? -it / .05 * .5 : it < .13 ? lerp(-.5, 1, (it - .05) / .08) : 1 - (it - .13) / .32) : 0, tas = s.tuttugu >= 0 || s.tasi ? 1 : 0; this.ts = lerp(this.ts || 0, tas, 1 - Math.exp(-dt * 16));
    const zf = this.poz === 'zafer' ? 1 : 0, uz = this.poz === 'uzgun' ? 1 : 0, al = this.poz === 'alkis' ? 1 : 0; if (uz) { hX += .45; d[ch].multiply(q1.setFromAxisAngle(X, .22)); } if (zf) hX -= .25;
    for (const L of this.uz) {
      const y = L.y, sw = sn * y;
      if (L.kol) {
        const o = L.kol; let a = va.set(y * .75, -.95, .06), b = vb.set(y * .28, -.85, .3);
        if (kk > .02) { mx(a, y * .62, -.75, -sw * .95 * ile, kk); mx(b, y * -.05, -.15 - sw * .1, .85 - sw * .55, kk); }
        if (hv > .02) { const p = Math.sin(t * 15 + y) * .16; mx(a, y * 1, s.v.y > 0 ? .1 : .75, .1 + p, hv); mx(b, y * .75, s.v.y > 0 ? .5 : .9, .15 - p, hv); }
        if (eg > .02) { mx(a, y * .7, -.55, .6, eg); mx(b, y * .1, -.5, .75, eg); }
        if (u === D.SERSEM) { const p = t * 17 * y + y; a.set(y * .9, Math.sin(p) * .75, Math.cos(p) * .75); b.set(y * .7, Math.sin(p) * .9, Math.cos(p) * .9); }
        if (tutulu) { const p = t * 19 + y * 2; a.set(y * .8, .5 + Math.sin(p) * .5, .5); b.set(y * .4, .6 + Math.sin(p + 1) * .6, .5); }
        if (this.ts > .02) { mx(a, y * .42, .05 + (s.tasi ? -.35 : 0), .95, this.ts); mx(b, -y * .12, .3, .95, this.ts); }
        if (vur) { const w = Math.abs(vur) > .05 ? 1 : 0; if (vur > 0) { mx(a, y * .3, .02, 1, Math.min(1, vur * 1.6)); mx(b, -y * .06, .05, 1, Math.min(1, vur * 1.6)); } else { mx(a, y * .8, -.35, -.6, -vur * 2 * w); mx(b, y * .1, .1, .9, -vur * 2 * w); } }
        if (zf) { const p = Math.sin(t * 7 + (y > 0 ? 0 : .6)) * .25; a.set(y * .65, .75 + p * .3, .1); b.set(y * (.25 + p), 1, .1); }
        if (uz) { a.set(y * .5, -1, .25); b.set(y * .05, -1, .2); }
        if (al) { const p = Math.sin(t * 11) * .5 + .5; a.set(y * (.35 + p * .3), -.25, .9); b.set(-y * (.75 - p * .75), .25, .7); }
        o.da.copy(a).normalize(); o.db.copy(b).normalize();
      }
      if (L.bac) {
        const o = L.bac; let a = va.set(y * .1, -1, .05), b = vb.set(y * .02, -1, -.05);
        if (kk > .02) { const s2 = sw * 1.0 * ile, kal = Math.max(0, cs * y * ile) * .9; mx(a, y * .06 + yan * sw * .7, -.8, s2 * 1.15, kk); mx(b, y * .03 + yan * sw * .5, -.8 + kal * .25, s2 * .55 - kal, kk); }
        if (hv > .02) { const w = s.v.y > 0 ? 1 : .5; mx(a, y * .4, -.7, .65 * w + y * .25, hv); mx(b, y * .25, -.9, -.5 * w, hv); }
        if (eg > .02) { mx(a, y * .75, -.35, .45 + sw * .5 * kk, eg); mx(b, y * .15, -.9, -.35 + sw * .4 * kk, eg); }
        if (tutulu) { const p = t * 16 + y * 1.6; a.set(y * .3, -.7, Math.sin(p) * .9); b.set(y * .2, -.8, Math.sin(p - .8) * .9); }
        if (zf && yer) { a.set(y * .3, -1, 0); b.set(y * .1, -1, 0); }
        o.da.copy(a).normalize(); o.db.copy(b).normalize();
      }
    }
    /* kök */
    vb.set(0, -this.yuk, 0).applyQuaternion(s.q); this.kok.position.set(s.x + vb.x, s.y + vb.y, s.z + vb.z); if (zf && yer) this.kok.position.y += Math.abs(Math.sin(t * 6)) * .16; this.kok.quaternion.copy(s.q);
    const e = this.esn, e2 = 1 / Math.sqrt(e); this.ic.scale.set(sc * e2, sc * e, sc * e2);
    const zem = s.zy != null ? s.zy : -99;
    /* baş yayı */
    qk.copy(s.q).multiply(d[hp]).multiply(d[ch]); q1.setFromEuler(eu.set(hX, this.hY, -sn * .05 * kk)); qh.copy(qk).multiply(q1);
    const KA = this.kafa; nok(this, hd, vc, s); va.set(0, .5, 0).applyQuaternion(qh).add(vc); if (KA.ilk || KA.p.distanceToSquared(va) > 1) { KA.p.copy(va); KA.v.set(0, 0, 0); KA.a = vc.clone(); KA.ilk = false; }
    yay(KA.p, KA.v, va, vb.copy(vc).sub(KA.a), lerp(520, 14, gv), lerp(26, 3, gv), gv * 9, lerp(.92, .2, gv), dt); KA.a.copy(vc); KA.p.sub(vc); { const l = KA.p.length() || 1; KA.p.multiplyScalar(.5 / l).add(vc); } if (KA.p.y < zem + .2 && gv > .3) KA.p.y = zem + .2;
    va.copy(KA.p).sub(vc).normalize(); vb.set(0, 1, 0).applyQuaternion(qh); q2.setFromUnitVectors(vb, va).multiply(qh); /* dünya */ d[hd].copy(qk).invert().multiply(q2);
    for (const L of this.uz) { if (L.kol) this.uzuvKare(L.kol, qk, ch, s, gv, zem, dt, true); if (L.bac) this.uzuvKare(L.bac, vq.copy(s.q).multiply(d[hp]), hp, s, gv, zem, dt, false, L.y); }
    /* göz kırpma, kulak, göbek */
    this.goz -= dt; if (this.goz < -.13) this.goz = 1.6 + Math.random() * 3.5; const kir = bay || uz ? .85 : this.goz < 0 ? 1 : 0; this.kp = lerp(this.kp || 0, kir, 1 - Math.exp(-dt * 40));
    for (const y of ['L', 'R']) { const l = k['lid' + y]; if (l != null) d[l].setFromAxisAngle(X, this.kp * (PK.kapakAci || 1.15)); const a = k['alt' + y]; if (a != null) d[a].setFromAxisAngle(X, -this.kp * .35); const q = k['ear' + y]; if (q != null) d[q].setFromAxisAngle(X, kis(-this.esnV * .09 - s.v.y * .03, -.5, .5) + Math.sin(f * 2) * .08 * kk); }
    if (k.agiz != null) { const a = hv > .5 || bay || tutulu || zf || u === D.SERSEM ? .4 : 0; this.ag = lerp(this.ag || 0, a, 1 - Math.exp(-dt * 14)); d[k.agiz].setFromAxisAngle(X, this.ag); }
    if (k.gobek != null) { this.B[k.gobek].position.copy(this.of[k.gobek]); this.B[k.gobek].position.y += kis(this.esnV * -.018, -.05, .05) + Math.abs(cs) * .02 * kk; const gn = 1 + nef * 1.2; this.B[k.gobek].scale.set(gn, gn, gn); }
    if (k.tail != null) d[k.tail].setFromEuler(eu.set(hv * -.4, Math.sin(t * (4 + kk * 9)) * (.25 + kk * .25), 0));
    this.s.kemL.forEach((m, i) => { this.B[i].quaternion.copy(this.i_[i]).multiply(d[i]).multiply(m.q); });
  }
  uzuvKare(o, qp, ust, s, gv, zem, dt, kol, yon) {
    const sc = this.s.sc, l1 = o.l1 * sc, l2 = o.l2 * sc; nok(this, o.a, vc, s); /* omuz / kalça dünya konumu */
    o.te.copy(o.da).multiplyScalar(l1).applyQuaternion(qp).add(vc); o.th.copy(o.db).multiplyScalar(l2).applyQuaternion(qp).add(o.te);
    if (o.ilk || o.e.distanceToSquared(vc) > 1.2) { o.e.copy(o.te); o.h.copy(o.th); o.ev.set(0, 0, 0); o.hv.set(0, 0, 0); o.k = vc.clone(); o.ilk = false; }
    vd.copy(vc).sub(o.k); o.k.copy(vc); const ks = lerp(kol ? 620 : 1500, kol ? 5 : 16, gv), kc = lerp(kol ? 30 : 62, 2.2, gv), ta = lerp(kol ? .93 : .985, .12, gv);
    yay(o.e, o.ev, o.te, vd, ks, kc, gv * 15, ta, dt); yay(o.h, o.hv, o.th, vd, ks * .8, kc * .9, gv * 17, ta, dt);
    const zz = zem + .07; for (let i = 0; i < 2; i++) { va.copy(o.e).sub(vc); let l = va.length() || 1e-3; o.e.copy(vc).addScaledVector(va, l1 / l); va.copy(o.h).sub(o.e); l = va.length() || 1e-3; o.h.copy(o.e).addScaledVector(va, l2 / l); if (gv > .2) { if (o.h.y < zz) { o.h.y = zz; o.hv.y = Math.abs(o.hv.y) * .3; o.hv.x *= .8; o.hv.z *= .8; } if (o.e.y < zz) o.e.y = zz; } }
    const d = this.d; vq2.copy(qp).invert(); va.copy(o.e).sub(vc).applyQuaternion(vq2).normalize(); d[o.a].setFromUnitVectors(o.r1, va);
    if (o.b != null) { va.copy(o.h).sub(o.e).applyQuaternion(vq2).normalize(); q1.setFromUnitVectors(o.r2, va); d[o.b].copy(d[o.a]).invert().multiply(q1); if (o.c != null) { if (kol) d[o.c].identity(); else { q2.setFromAxisAngle(X, this.hv * .5 + kis(-o.db.z * this.kos, -.5, .7) * .6); d[o.c].copy(q1).invert().multiply(q2.slerp(q1, gv)); } } }
  }
  /* birinci şahısta kendi başımızı görmeyelim, kollar kalsın */
  basGizle(v) { if (!!v !== !!this.bg) { this.bg = !!v; this.B[this.s.kem.head].scale.setScalar(v ? .001 : 1); } }
  at() { this.kok.removeFromParent(); if (this.tuy) this.tuy.kaldir(); this.m.geometry.dispose(); }
};
const va = V(), vb = V(), vc = V(), vd = V(), vq = new T.Quaternion(), vq2 = new T.Quaternion(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), qk = new T.Quaternion(), qh = new T.Quaternion(), eu = new T.Euler(), vn = V(), vn2 = V();
const mx = (v, x, y, z, w) => { v.x += (x - v.x) * w; v.y += (y - v.y) * w; v.z += (z - v.z) * w; };
function yay(p, v, h, ta, k, c, g, tf, dt) { const n = dt > .02 ? 3 : 2, s = dt / n; p.addScaledVector(ta, tf); for (let i = 0; i < n; i++) { v.x += ((h.x - p.x) * k - v.x * c) * s; v.y += ((h.y - p.y) * k - v.y * c - g) * s; v.z += ((h.z - p.z) * k - v.z * c) * s; p.x += v.x * s; p.y += v.y * s; p.z += v.z * s; } }
/* kemik eklem noktasının dünya konumu (o ana kadarki delta zinciriyle) */
function nok(k, i, o, s) { const L = k.s.kemL; o.copy(L[i].p); let u = L[i].ust; while (u >= 0) { const w = u; vn.copy(L[w].p); vn2.copy(k.B[w].position).sub(k.of[w]); o.sub(vn).applyQuaternion(k.d[w]).add(vn).add(vn2); u = L[w].ust; } o.multiply(k.ic.scale).applyQuaternion(s.q).add(k.kok.position); }
PK.KARS = S;
})();
