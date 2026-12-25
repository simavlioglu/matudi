/* Parti Kupası · karo zemini: tek çizimde yüzlerce fayans; çatlar, titrer, düşer */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE;
PK.altigen = (r, h, pah) => { const s = new T.Shape(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6; i ? s.lineTo(Math.cos(a) * (r - pah), Math.sin(a) * (r - pah)) : s.moveTo(Math.cos(a) * (r - pah), Math.sin(a) * (r - pah)); } s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: h - pah * 2, bevelEnabled: true, bevelSize: pah, bevelThickness: pah, bevelSegments: 2, steps: 1 }); g.rotateX(-Math.PI / 2); g.translate(0, -h + pah, 0); return g; };
/* altıgen dizilim: merkezden n halka */
PK.petek = (n, r) => { const o = [], w = Math.sqrt(3) * r; for (let q = -n; q <= n; q++) for (let k = Math.max(-n, -q - n); k <= Math.min(n, -q + n); k++) o.push({ x: w * (q + k / 2), z: 1.5 * r * k, h: Math.max(Math.abs(q), Math.abs(k), Math.abs(q + k)) }); return o; };
const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(1, 1, 1), E = new T.Euler();
PK.Karolar = class {
  /* o: {yer:[{x,y,z}], r, h, kare:bool, kay, renk(i), catlak:'#..', kur(yapi)} */
  constructor(O, o) {
    this.O = O; this.o = o; this.L = o.yer; const R = G.RAPIER, n = o.yer.length; this.b = O.w.createRigidBody(R.RigidBodyDesc.fixed()); this.c = []; this.T0 = new Float32Array(n).fill(1e9); this.sure = new Float32Array(n).fill(1); this.var = new Uint8Array(n).fill(1); this.no = new Map();
    const pts = []; if (!o.kare) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6; for (const y of [0, -o.h]) pts.push(Math.cos(a) * o.r, y, Math.sin(a) * o.r); }
    o.yer.forEach((k, i) => { const d = o.kare ? R.ColliderDesc.cuboid(o.r / 2, o.h / 2, o.r / 2).setTranslation(k.x, (k.y || 0) - o.h / 2, k.z) : R.ColliderDesc.convexHull(new Float32Array(pts)).setTranslation(k.x, k.y || 0, k.z); d.setFriction(.6).setCollisionGroups(PK.grup(1, 0xffff)); const c = O.w.createCollider(d, this.b); this.c.push(c); this.no.set(c.handle, i); O.zem.set(c.handle, Object.assign({ karo: i, set: this }, o.kay ? { kay: o.kay } : null)); });
    if (O.sahne) { const y = new PK.Yapi(); if (o.kur) o.kur(y); else y.ek(PK.altigen(o.r * .985, o.h, o.pah || .07), '#ffffff', { pz: o.pz || .5, alt: .3 }); this.m = y.coklu(n, { renkli: true, mal: o.mal, golge: o.golge }); O.sahne.add(this.m); this.rk = o.yer.map((k, i) => PK.C(o.renk(i, k))); this.k2 = PK.C(o.catlak || '#ff8d6b'); o.yer.forEach((k, i) => { this.koy(i, 0, 0, 0, 1); this.boya(i, this.rk[i]); }); this.akt = new Set(); }
  }
  koy(i, dy, rx, rz, s) { const k = this.L[i]; P.set(k.x, (k.y || 0) + dy, k.z); S.setScalar(s); this.m.setMatrixAt(i, M.compose(P, Q.setFromEuler(E.set(rx, 0, rz)), S)); this.m.instanceMatrix.needsUpdate = true; }
  boya(i, c) { this.m.instanceColor.setXYZ(i, c.r, c.g, c.b); this.m.instanceColor.needsUpdate = true; }
  catla(i, t, s) { if (this.T0[i] < 1e8) return; this.T0[i] = t; this.sure[i] = s; if (this.akt) this.akt.add(i); }
  saglam(i) { return this.var[i] && this.T0[i] > 1e8; }
  adim(t) { for (let i = 0; i < this.L.length; i++) if (this.var[i] && t > this.T0[i] + this.sure[i]) { this.var[i] = 0; this.c[i].setEnabled(false); if (this.dustu) this.dustu(i); } }
  /* x,z altındaki karo */
  bul(x, z, y) { let en = -1, ed = this.o.r * this.o.r * 1.2; this.L.forEach((k, i) => { if (!this.var[i] || (y != null && Math.abs((k.y || 0) - y) > 1.6)) return; const d = (k.x - x) * (k.x - x) + (k.z - z) * (k.z - z); if (d < ed) { ed = d; en = i; } }); return en; }
  kare(t) { const c = new T.Color(); for (const i of this.akt) { const u = t - this.T0[i], s = this.sure[i]; if (u < 0) continue; if (u < s) { const k = Math.min(1, u / Math.min(.35, s)), tit = u / s; this.koy(i, -.03 * k + Math.sin(t * 52 + i) * .022 * tit, Math.sin(t * 41 + i * 2) * .03 * tit, Math.sin(t * 37 + i) * .03 * tit, 1); c.copy(this.rk[i]).lerp(this.k2, k * (this.o.cg || .85)); this.boya(i, c); } else { const v = u - s; if (v > 2.2) { this.koy(i, -60, 0, 0, .001); this.akt.delete(i); continue; } const e = (i % 2 ? 1 : -1) * v * 1.1; this.koy(i, -v * v * 8 - .03, e, e * .7 * (i % 3 - 1), 1 - v * .2); } } }
};
})(typeof window !== 'undefined' ? window : globalThis);
