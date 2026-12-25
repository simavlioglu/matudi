/* 1 · DÖNEN KOL: göl ortasındaki dev kütüğün üstünde, dönen dalların üstünden atla / altından geç */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, E = PK.eul, C = PK.dekor, UP = new T.Vector3(0, 1, 0), q = new T.Quaternion();
const AL = .43, YU = 1.3, R0 = 4.7, R1 = 6.5;
PK.oyun({
  id: 'kol', raund: 3, can3: true, tuslar: [['Boşluk', 'Zıpla'], ['C', 'Eğil'], ['Sol tık / E', 'İt']], ad: 'Dönen Kol', alt: 'Zıpla, eğil, düşme', renk: '#ff8b5a', renk2: '#ffc06b', sure: 90, ortam: 'aksam', muzik: 247, elemeli: true,
  kamera: { yon: [0, .82, 1], min: 13, max: 24, fov: 40, h: [0, .3, 0] },
  kurallar: [
    { b: 'Alçaktan gelirse zıpla', y: 'Kırmızı kütük ayağına gelmeden atla.', ciz(c, w, h, t) { const Q = PK.ciz, u = Q.don(t, 1.8), y = h * .8, x = w * (1.05 - u * 1.1), zp = Math.max(0, 1 - Math.pow((u - .52) / .2, 2)); Q.zemin(c, w, h, y, '#e8b877'); Q.golge(c, w / 2, y + 4, 18 - zp * 6); Q.k(c, x - 11, y - 25, 22, 22, 11, '#e2553f'); Q.y(c, x, y - 14, 5, '#ffe0b8'); Q.ayi(c, w / 2, y - zp * 46, 1, '#3aa0ff', zp > .05 ? 'zipla' : 'dur', t); Q.ok(c, w * .5 + 40, y - 20, w * .5 + 40, y - 62, '#fff'); } },
    { b: 'Yüksekten gelirse eğil', y: 'Mavi kütük başına gelmeden çömel.', ciz(c, w, h, t) { const Q = PK.ciz, u = Q.don(t, 1.8), y = h * .8, x = w * (1.05 - u * 1.1), e = Math.abs(u - .5) < .2; Q.zemin(c, w, h, y, '#e8b877'); Q.golge(c, w / 2, y + 4, 18); Q.ayi(c, w / 2, y, 1, '#4cc970', e ? 'egil' : 'dur', t); Q.k(c, x - 11, y - 72, 22, 22, 11, '#3d8fe0'); Q.y(c, x, y - 61, 5, '#ffe0b8'); Q.ok(c, w * .5 + 44, y - 58, w * .5 + 44, y - 20, '#fff'); } },
    { b: 'Son ayakta kalan kazanır', y: 'Kol hızlanır, yön değiştirir, kenarlar kopar.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .56; c.save(); c.translate(w / 2, y); c.scale(1, .55); Q.y(c, 0, 0, 76, '#c9925c'); Q.y(c, 0, -10, 76, '#e8b877'); c.save(); c.translate(0, -16); c.rotate(t * (2 + Math.sin(t * .8))); Q.c(c, [[0, 0], [72, 0]], 13, '#e2553f'); c.restore(); Q.y(c, 0, -20, 13, '#fff0dc'); c.restore(); Q.ayi(c, w / 2 - 36, y - 18, .62, '#ffc531', 'zipla', t); Q.ayi(c, w * .87, y + 44 + Math.sin(t * 3) * 3, .62, '#b57bff', 'dus', t); } }
  ],
  dogum(O, i, n) { const a = i / n * 6.2832 + .35; return [Math.sin(a) * 3.7, 0, Math.cos(a) * 3.7, a + Math.PI]; },
  kur(O) {
    const m = this, r = O.rnd;
    /* bütün hareket t'ye bağlı bir tablodan okunur: her ekranda aynı */
    const N = 60 * 170, A = m.A = new Float32Array(N), H = m.H = new Float32Array(N), P = m.P = new Float32Array(N); let yon = r() < .5 ? 1 : -1, s = 0, a = 1.9, h = 3.6, p = 0, sonraki = 26 + r() * 6, ps = 0; m.ters = [];
    const w0 = t => t < 60 ? .95 + t * .0185 : 2.06 + (t - 60) * .026; m.w0 = w0;
    for (let i = 0; i < N; i++) { const t = i / 60; if (t > sonraki) { yon = -yon; m.ters.push(t); sonraki = t + r.ar(7, 13) * (t > 70 ? .75 : 1); } const hd = yon * w0(t) * PK.yum(0, 2.5, t); s += (hd - s) * (1 / 60) * 4.2; a += s / 60; h += s * .64 / 60; A[i] = a; H[i] = h; ps += ((t > 58 ? -yon * .34 : 0) - ps) / 60; p += ps / 60; P[i] = p; }
    /* 0: ilk kol, 1: karşı kol, 2: yüksek kol */
    m.gir = [0, 13, 24]; m.takas = 72 + r() * 5;
    m.koz = O.parca('kin', [0, 0, 0]); const g = m.koz; g._c(G.RAPIER.ColliderDesc.cylinder(.8, R0 + .1), { p: [0, -.8, 0] }); g._c(G.RAPIER.ColliderDesc.cylinder(.9, .72), { p: [0, .9, 0] });
    if (g.y) {
      const P1 = [[0, 0]]; for (let i = 1; i <= 26; i++) P1.push([i / 26 * (R0 - .08), 0]); P1.push([R0, -.08], [R0 + .05, -.3], [R0 - .1, -.6]);
      g.y.donel(P1, '#e9bd83', { seg: 56, alt: 0, pz: .8, f(c, x, y, z) { const R = Math.hypot(x, z), a2 = Math.atan2(x, z), k = Math.sin((R + Math.sin(a2 * 3) * .09 + Math.sin(a2 * 5 + 1) * .05) * 9.5); c.multiplyScalar(k > .55 ? .78 : 1); if (y < -.05) c.multiplyScalar(.8); } });
      g.y.donel([[R0 - .1, -.5], [R0 - .3, -1.4], [R0 - .5, -3], [R0 + .3, -4.6]], '#8d5f41', { seg: 40, pz: .95, alt: .5, f(c, x, y, z) { c.multiplyScalar(.85 + .25 * Math.sin(Math.atan2(x, z) * 19)); } });
      g.y.donel([[.7, 0], [.56, .3], [.5, 1.2], [.56, 1.6]], '#fff0dc', { seg: 26 }); g.y.donel([[0, 1.5], [.9, 1.5], [1.2, 1.62], [1.16, 1.9], [.75, 2.3], [.3, 2.5], [0, 2.53]], '#ef6a55', { seg: 34, pz: .42 });
      [[0, 2.5, .1, .2], [.6, 2.28, .35, .16], [-.55, 2.3, .4, .15], [-.4, 2.3, -.6, .17], [.55, 2.25, -.55, .14], [1.02, 1.95, -.05, .13], [-1.05, 1.9, -.1, .14], [.1, 1.95, 1.02, .14]].forEach(k => g.y.kure(k[3], '#fff6e8', { p: k.slice(0, 3), s: [1, .5, 1], seg: 12, seg2: 8 }));
      const rr = PK.zar(5); for (let i = 0; i < 9; i++) { const a2 = rr() * 6.28, R = 1 + rr() * .5; C.ot(g.y, [Math.cos(a2) * R, 0, Math.sin(a2) * R], .8, rr); }
    } g.bitir();
    /* kopan kenar dilimleri */
    m.dil = []; const sira = r.kar([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]); for (let i = 0; i < 10; i++) { const a0 = i / 10 * 6.2832 + .025, a1 = (i + 1) / 10 * 6.2832 - .025, d = O.parca('kin', [0, 0, 0]); const cd = G.RAPIER.ColliderDesc.convexHull(PK.dilimNokta(R0 + .04, R1, a0, a1, .62)); d._c(cd, { p: [0, -.64, 0] }); if (d.y) { d.y.ek(PK.dilim(R0 + .04, R1, a0, a1, .6, 6), i % 2 ? '#d99e63' : '#e3ac70', { p: [0, -.63, 0], alt: .45, f(c, x, y, z) { const R = Math.hypot(x, z); if (y > .3) c.multiplyScalar(Math.sin(R * 14) > .8 ? .8 : 1); } }); const am = (a0 + a1) / 2, rr = PK.zar(i + 3); if (i % 3 === 0) C.mantar(d.y, [Math.sin(am) * (R1 - .12), -.35, Math.cos(am) * (R1 - .12)], .5, i % 2 ? '#ffb13d' : '#ef6a55'); d.y.donel([[.16, -2.6], [.12, -.6]], '#8d5f41', { p: [Math.sin(am) * 5.7, 0, Math.cos(am) * 5.7], seg: 7 }); } d.bitir(); d.T = 44 + sira[i] * 1.5; m.dil.push(d); }
    /* kollar */
    m.kol = [0, 1, 2].map(i => { const k = O.parca('kin', [0, i === 2 ? 5 : -2, 0]), u = R1 + .1; k._c(G.RAPIER.ColliderDesc.capsule(u / 2 - .4, .2), { p: [u / 2 + .35, 0, 0], q: E(0, 0, Math.PI / 2), sek: .1 }); if (k.y) { const re = i === 2 ? '#3d8fe0' : '#e2553f', ya = E(0, 0, -Math.PI / 2); k.y.donel([[0, 0], [.17, 0], [.2, .06], [.21, u - .5], [.19, u - .42], [0, u - .42]], '#a87148', { p: [.4, 0, 0], q: ya, seg: 14, f(c, x, y, z) { c.multiplyScalar(.86 + .2 * Math.sin(Math.atan2(x, z) * 9)); } }); for (let j = 0; j < 4; j++) k.y.donel([[.215, 0], [.232, .03], [.232, .5], [.215, .53]], j % 2 ? '#fff3df' : re, { p: [2.1 + j * 1.15, 0, 0], q: ya, seg: 16, pz: .5, alt: .1 }); k.y.sil(.2, .06, '#f3cf9b', { p: [u + .0, 0, 0], q: ya, seg: 14 }); const lg = [u - .15, -.02, 0]; k.y.kure(.14, i === 2 ? '#8fd0ff' : '#ffb27a', { p: [lg[0] + .22, 0, 0], isi: 1.3, seg: 12, seg2: 8 }); if (i < 2) { k.y.ek(new T.ConeGeometry(.12, .34, 5), '#7fb84e', { p: [3.4, .22, .12], q: E(.5, 0, .4), s: [1, 1, .4] }); k.y.ek(new T.ConeGeometry(.1, .3, 5), '#96c858', { p: [3.55, .2, -.1], q: E(-.5, 0, -.5), s: [1, 1, .4] }); } } k.bitir(); return k; });
    if (O.sahne) this.dekor(O);
  },
  dekor(O) {
    const r = PK.zar(11), y = new PK.Yapi();
    O.su = PK.su(O.sahne, O.ort, { y: -3.1, sig: '#5fc9b4', derin: '#1c6a86', dalga: .1, ayna: O.kal === 'yuksek' });
    C.cember(15, 19, 34, r, (x, z) => { if (z > 12 && Math.abs(x) < 16) return; const R = 2.6 + r() * 2.6; y.donel([[0, .5], [R * .5, .45], [R * .85, .2], [R, -.25], [R * .85, -1.2], [0, -1.4]], '#8fc05a', { p: [x, -3, z], seg: 18, pz: .95, alt: .1, s: [1, 1, .8 + r() * .3], f(c, a, b) { if (b < 0) c.set('#c79a68').convertSRGBToLinear(); } }); const n = 2 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const a = r() * 6.28, k = R * .5 * r(); (r() < .55 ? C.cam : C.agac)(y, [x + Math.cos(a) * k, -2.6, z + Math.sin(a) * k], .95 + r() * .75, r); } C.kaya(y, [x + R * .7, -3, z + .5], .5 + r() * .4, r); });
    /* nilüferler, sazlar */
    C.cember(26, 7.6, 16, r, (x, z) => { const s = .45 + r() * .5; y.ek(PK.dilim(0, s, .3, 6.05, .04, 14), r() < .5 ? '#6cb75a' : '#58a562', { p: [x, -3.03, z], q: E(0, r() * 6, 0), alt: 0 }); if (r() < .4) { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; y.kure(.12, '#ffc2d4', { p: [x + Math.cos(a) * .12, -2.9, z + Math.sin(a) * .12], s: [1, .8, 1], seg: 8, seg2: 6 }); } y.kure(.09, '#ffd451', { p: [x, -2.84, z], seg: 8, seg2: 6 }); } });
    C.cember(9, 9, 15, r, (x, z) => { for (let i = 0; i < 5; i++) { const a = x + (r() - .5), b = z + (r() - .5), h = 1 + r() * .9; y.sil(.035, h, '#7fae5a', { p: [a, -3.1 + h / 2, b], seg: 5, r: 0 }); if (r() < .6) y.kap(.075, .28, '#8a5a3a', { p: [a, -3.1 + h, b], seg: 8 }); } });
    C.cember(14, 48, 70, r, (x, z) => { if (z > 20) return; const R = 9 + r() * 10; y.kaya(R, '#7f9fa8', { p: [x, -5, z], s: [1.3, .6 + r() * .3, 1], pz: 1, alt: .3 }, r); });
    O.sahne.add(y.mesh({ golge: false }));
  },
  tab(A, t) { const i = Math.max(0, Math.min(A.length - 2, t * 60)), k = i | 0; return A[k] + (A[k + 1] - A[k]) * (i - k); },
  kolY(O, i, t) { const g = this.gir[i], u = PK.yum(g, g + 1.4, t); if (i === 0) { if (t > this.takas) { const f = ((t - this.takas) % 12) / 12; const k = PK.yum(0, .09, f) - PK.yum(.5, .59, f); return AL + (YU - AL) * k; } return AL; } if (i === 1) return PK.lerp(-1.9, AL, u); return PK.lerp(5.5, YU, u); },
  aci(i, t) { return i === 0 ? this.tab(this.A, t) : i === 1 ? this.tab(this.A, t) + Math.PI : this.tab(this.H, t); },
  adim(O, dt) {
    const t = O.t; for (let i = 0; i < 3; i++) { q.setFromAxisAngle(UP, this.aci(i, t)); this.kol[i].yer(0, this.kolY(O, i, t), 0, q); }
    q.setFromAxisAngle(UP, this.tab(this.P, t)); this.koz.yer(0, 0, 0, q);
    for (const d of this.dil) { const u = t - d.T; if (u < 0) { d.yer(0, 0, 0, q); continue; } if (u < 1.3) d.yer(Math.sin(t * 47) * .03, Math.sin(t * 39) * .035, 0, q); else if (u < 4) { const v = u - 1.3; d.yer(0, -v * v * 6, 0, q); } else if (d.var) { d.goster(false); } }
  },
  hakem(O) {
    const t = O.t; if (O.uy == null) O.uy = 0; const uy = (z, y, m) => { if (O.uy < z && t >= z) { O.uy = z; O.olay('yaz', [-1, y, m]); } };
    uy(12.4, 'Karşı kol geliyor!'); uy(23.4, 'Yüksek kol: EĞİL!'); uy(43, 'Kenarlar kopuyor!'); uy(58, 'Kütük dönüyor!'); uy(this.takas - .8, 'Kol yükselip alçalıyor!');
    for (const s of this.ters) if (t >= s && t < s + .02) O.olay('yaz', [-1, 'Ters yön!']);
    for (const p of O.oy) { if (!p.canli) continue; if (p.p.y < -2.4) { O.ele(p, 'su'); continue; }
      if (p.koru > t) continue; for (let i = 0; i < 3; i++) { const k = this.kol[i]; if (!O.temas(p, k.col[0])) continue; const w = (this.aci(i, t) - this.aci(i, t - .05)) / .05, x = p.p.x, z = p.p.z, R = Math.hypot(x, z) || 1, v = PK.kis(Math.abs(w) * R * .95, 4.2, 10), s = Math.sign(w) || 1; O.darbe(p, z / R * s * v + x / R * 2.2, 3 + v * .12, -x / R * s * v + z / R * 2.2, 2, .8); p.koru = t + .7; O.olay('carp', [p.i, +v.toFixed(1)]); break; } }
    const c = O.oy.filter(p => p.canli).length; if (c <= (O.oy.length > 1 ? 1 : 0) || t > this.sure) { O.sonT = O.sonT || t; if (t > O.sonT + 1) O.bitti = PK.sonKalan(O); }
  },
  bot(O, p, dt) {
    const z = p.z, t = O.t, g = p.gir, R = Math.hypot(p.p.x, p.p.z), a = Math.atan2(-p.p.z, p.p.x); g.egil = 0;
    if (z.h1 == null) { z.h1 = 0; z.R = 2.6 + O.sans() * 1.6; z.hata = {}; z.sapT = 0; } if (B.karar(p, dt, 3)) { z.R = 2.2 + O.sans() * (t > 40 ? 1.7 : 2.6); z.sapma = (O.sans() - .5) * .8; }
    const aa = Math.atan2(p.p.x, p.p.z) + (z.sapma || 0) * .3; B.git(p, Math.sin(aa) * z.R, Math.cos(aa) * z.R, .6, O); if (Math.abs(R - z.R) < .35) B.dur(p);
    for (let i = 0; i < 3; i++) { if (t < this.gir[i] + .5) continue; const w = (this.aci(i, t) - this.aci(i, t - .06)) / .06; if (Math.abs(w) < .15) continue; let d = (a - this.aci(i, t)) % 6.2832; if (w > 0) { if (d < 0) d += 6.2832; } else { if (d > 0) d -= 6.2832; } const tt = d / w, y = this.kolY(O, i, t + Math.min(tt, .5));
      const k = 'k' + i; if (tt > .75) { if (!z.hata[k]) { const zor = 1 + t / 75, s = (O.sans() + O.sans() - 1); z.hata[k] = [s * (1.12 - z.bec) * .135 * zor, O.sans() < (1.05 - z.bec) * .017 * zor]; } } else if (z.hata[k] && !(tt < 0)) { const h = z.hata[k]; if (h[1]) { if (tt < .1) z.hata[k] = null; continue; } if (y < .85) { if (tt < .3 + h[0]) { B.zip(p); z.hata[k] = null; } } else if (tt < .42 + h[0]) { g.egil = 1; z.eT = t + .3; if (tt < .06) z.hata[k] = null; } } }
    if (z.eT > t && p.yerde) g.egil = 1; else if (t > 8 && !g.egil && z.bec > .55 && O.sans() < dt * .35) { const o = B.yakin(O, p); if (o && z.yd < 1.5) { g.x = (o.p.x - p.p.x) / z.yd; g.z = (o.p.z - p.p.z) / z.yd; B.it(p); } }
  }
});
})(typeof window !== 'undefined' ? window : globalThis);
