/* YÜKSELEN SU: sular yükselirken sarmal basamaklardan tepeye tırman */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, B = PK.B, E = PK.eul, C = PK.dekor, kis = PK.kis, PI = Math.PI;
const BAS = .85, N = 32, YR = 4.2, ACI = PI * 2 / 9, TEPE = BAS * (N + 1), AY = .92;
const RENK = ['#ffb3a7', '#ffd58a', '#c9e58a', '#9fdcc8', '#a9cdf5', '#cbb8f2'];
/* h: sarmal (0/1), i: basamak */
const yer = (h, i) => { const a = i * ACI + h * PI; return [Math.sin(a) * YR, BAS * (i + 1), Math.cos(a) * YR, a]; };
const MER = [[0, 4], [1, 11], [0, 17], [1, 23]];
const suY = t => { const u = Math.max(0, t - 3); return -1.2 + .2 * u + .0029 * u * u; };

PK.oyun({
  id: 'su', ad: 'Yükselen Su', alt: 'Sular basmadan tepeye tırman', renk: '#2f9fd8', renk2: '#a8e4ff', sure: 80, ortam: 'seker', muzik: 277, tozRenk: '#eaf6d8', etiketY: .6, tuslar: [['Sol tık / E', 'İt, merdiveni devir'], ['Boşluk', 'Zıpla']],
  kamera: { yon: [0, .55, 1], min: 16, max: 28, fov: 44, h: [0, 1, 0], kat: 5 },
  kurallar: [
    { b: 'Yukarı tırman', y: 'Su yükselir. En son ıslanan kazanır.', ciz(c, w, h, t) { const Q = PK.ciz, u = Q.don(t, 2.4), k = Math.min(2, Math.floor(u * 3)); for (let i = 0; i < 3; i++) Q.k(c, w * (.16 + i * .26), h * (.78 - i * .17), w * .2, 14, 6, RENK[i * 2]); Q.ayi(c, w * (.26 + k * .26), h * (.78 - k * .17) - Math.abs(Math.sin(u * 3 * PI)) * 24, .85, '#ff6b57', 'zipla', t); deniz(c, w, h, h * (.96 - u * .2), t); } },
    { b: 'Rakibini düşür', y: 'Sol tıkla it. Merdivenin ucunda sol tıkla merdiveni devir.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .62, u = Q.don(t, 2), v = kis((u - .4) / .5, 0, 1); Q.k(c, w * .1, y, w * .6, 16, 7, '#ffd58a'); Q.ayi(c, w * (.2 + Math.min(u, .4) * .7), y, .95, '#3aa0ff', u > .3 && u < .6 ? 'it' : 'kos', t); Q.ayi(c, w * .62 + v * w * .2, y + v * h * .3, .95, '#4cc970', v ? 'dus' : 'dur', t); if (u > .4 && u < .55) Q.vurus(c, w * .55, y - 30, 16); deniz(c, w, h, h * .9, t); } },
    { b: 'Köpek balığından kaç', y: 'Suda simitle yüz, zikzak çiz, basamağa tırman.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .62, x = w * (.25 + Q.don(t, 3) * .5); Q.ayi(c, x, y + 20, .9, '#b57bff', 'tut', t); Q.e(c, x, y + 2, 30, 10, '#ff6b57'); deniz(c, w, h, y + 6, t); const f = x - w * .2; c.beginPath(); c.moveTo(f - 20, y + 8); c.quadraticCurveTo(f, y - 36, f + 16, y - 24); c.lineTo(f + 18, y + 8); c.closePath(); c.fillStyle = '#6f87a8'; c.fill(); } }
  ],
  dogum(O, i, n) { const a = i / n * PI * 2 + .35; return [Math.sin(a) * 2.2, 0, Math.cos(a) * 2.2, a]; },

  kur(O) {
    const m = this, s = O.parca('sabit'), R = G.RAPIER; m.bas = []; m.mer = []; m.san = []; m.kb = { x: 9, z: 0, yon: 0, x2: 9, z2: 0 }; m.yT = 0; m.sonT = 0; m.ft = 0;
    s._c(R.ColliderDesc.cylinder(.5, 6), { p: [0, -.5, 0] });
    for (let h = 0; h < 2; h++) for (let i = 0; i < N; i++) {
      const [x, y, z, a] = yer(h, i), q = E(0, a, 0);
      m.bas.push({ y, c: s._c(R.ColliderDesc.cuboid(1.1, .15, .9), { p: [x, y - .15, z], q }) });
      if (s.y) { s.y.kutu([2.2, .3, 1.8], RENK[i % 6], { p: [x, y - .15, z], q, r: .12, alt: .3 }); s.y.kutu([.16, .16, YR - .9], '#c9a58a', { p: [x * .45, y - .32, z * .45], q, r: .05 }); }
    }
    m.bas.push({ y: TEPE, c: s._c(R.ColliderDesc.cylinder(.15, 1.7), { p: [0, TEPE - .15, 0] }) });
    if (s.y) this.dekor(O, s.y); s.bitir();
    MER.forEach(([h, i]) => {
      const a = yer(h, i), b = yer(h, i + 3), k = 3.5 / YR, A = new T.Vector3(a[0] * k, a[1], a[2] * k), Bb = new T.Vector3(b[0] * k, b[1], b[2] * k), d = Bb.clone().sub(A), L = d.length(), q = E(0, Math.atan2(d.x, d.z), 0).multiply(E(-Math.atan2(d.y, Math.hypot(d.x, d.z)), 0, 0)), o = A.clone().add(Bb).multiplyScalar(.5), p = o.clone().add(new T.Vector3(0, -.08, 0).applyQuaternion(q));
      const e = { A, B: Bb, var: true, dT: 0, c: s._c(R.ColliderDesc.cuboid(.55, .08, L / 2), { p: [p.x, p.y, p.z], q }) };
      if (O.sahne) { const y = new PK.Yapi(); for (const k2 of [-1, 1]) y.kutu([.14, .2, L], '#b9825a', { p: [k2 * .52, 0, 0], r: .05 }); for (let z = -L / 2 + .25; z < L / 2; z += .45) y.kutu([1.05, .1, .2], '#e2b482', { p: [0, -.04, z], r: .04 }); e.g = new T.Group(); e.g.add(y.mesh()); e.g.position.copy(p); e.g.quaternion.copy(q); e.q = q; e.p = p; O.sahne.add(e.g); }
      m.mer.push(e);
    });
    /* sandıklar */
    [[0, 2], [1, 7], [0, 13], [1, 19], [0, 26]].forEach(([h, i]) => {
      const [x, y, z] = yer(h, i), c = O.nesne([x * 1.08, y + .34, z * 1.08]); c._c(R.ColliderDesc.cuboid(.3, .3, .3), { agir: 14, surt: .6 });
      if (c.y) { c.y.kutu([.6, .6, .6], '#d9a066', { r: .08 }); for (const k of [-1, 1]) c.y.kutu([.64, .1, .64], '#a8744a', { p: [0, k * .2, 0], r: .03 }); } c.bitir(); m.san.push(c);
    });
  },
  dekor(O, y) {
    const r = PK.zar(41);
    y.sil([6, 5.4], 1, '#f2dcae', { p: [0, -.5, 0], seg: 40, r: .2 }); y.sil(5.3, .06, '#9bd374', { p: [0, .0, 0], seg: 40, r: .02 });
    y.sil(.45, TEPE, '#d8b795', { p: [0, TEPE / 2 - .3, 0], seg: 16 });
    y.sil(1.7, .3, '#ffe39a', { p: [0, TEPE - .15, 0], seg: 36, r: .12 });
    for (let i = 0; i < 14; i++) { const a = r() * PI * 2, d = 1 + r() * 3.8; C.cicek(y, [Math.sin(a) * d, 0, Math.cos(a) * d], .7, r.sec(['#fff', '#ff8ac2', '#ffd451', '#b57bff'])); }
    if (!O.sahne) return;
    const su = this.suM = new T.Mesh(new T.CylinderGeometry(40, 40, 8, 48), new T.MeshLambertMaterial({ color: '#55b8e0', transparent: true, opacity: .62, depthWrite: false })); su.position.y = -5.2; su.renderOrder = 2; O.sahne.add(su);
    const f = new PK.Yapi(); PK.balikYapi(f); this.fin = f.mesh({ golge: false }); this.fin.scale.setScalar(1.7); O.sahne.add(this.fin);
    this.sim = [];
  },

  adim(O, dt) {
    const m = this, s = suY(O.t), hz = (s - suY(O.t - dt)) / dt;
    for (const b of m.bas) if (b.c && b.y < s - .1) { b.c.setEnabled(false); b.c = null; }
    for (const p of O.oy) {
      if (p.uzak) continue;
      const dip = s - (p.p.y - AY); p.islak = dip > .35; p.hizK = p.islak ? .58 : 1;
      if (!p.islak) continue;
      const v = p.b.linvel(); let vy = v.y;
      if (p.gir.zip && !p.suZ && dip < 1.15 && p.durum === 0 && !(p.suZT > O.t)) { vy = 7.8; p.suZT = O.t + .8; p.zipT = .25; }
      else if (!(p.suZT > O.t + .3) && !(v.y > 4)) vy = v.y * .8 + (kis((dip - .7) * 5, -2, 5) + hz) * .2 + PK.K.G * dt;
      p.suZ = !!p.gir.zip; p.b.setLinvel({ x: v.x * .99, y: vy, z: v.z * .99 }, true);
    }
    if (O.host) for (const c of m.san) { const d = s - c.p.y; if (d > 0) { const v = c.b.linvel(); c.b.setLinvel({ x: v.x * .96, y: kis(d * 4, -1, 3) + PK.K.G * dt, z: v.z * .96 }, true); } }
  },

  devir(O, k) { const e = this.mer[k]; if (!e.var) return; O.olay('mer', k, true); },
  itNesne(O, p) {
    const f = p.p.y - AY;
    for (let k = 0; k < this.mer.length; k++) { const e = this.mer[k]; if (!e.var) continue; for (const u of [e.A, e.B]) if (Math.hypot(p.p.x - u.x, p.p.z - u.z) < 1.3 && Math.abs(f - u.y) < .7) { this.devir(O, k); return true; } }
    for (const c of this.san) { const dx = c.p.x - p.p.x, dz = c.p.z - p.p.z, d = Math.hypot(dx, dz) || 1; if (d < 1.4 && Math.abs(c.p.y - p.p.y) < 1) { c.b.setLinvel({ x: dx / d * 6, y: 3, z: dz / d * 6 }, true); return true; } }
    return false;
  },
  olay(O, ad, d) {
    const m = this;
    if (ad === 'say') { d[0].forEach((v, i) => { if (O.oy[i]) O.oy[i].yk = v; }); m.kb.x2 = d[1] / 10; m.kb.z2 = d[2] / 10; return; }
    if (ad === 'mer') { const e = m.mer[d]; e.var = false; e.dT = 0; e.c.setEnabled(false); if (O.sahne) PK.ses('dus', .6); return; }
    if (ad === 'kap' && O.sahne) { const p = O.oy[d]; if (p && p.R) O.efekt.sac(p.R.x, suY(O.t) + .2, p.R.z, 22, ['#ffffff', '#a8e4ff', '#55b8e0'], 1.2); PK.ses('dus', d === O.ben ? 1 : .5); if (d === O.ben) PK.UI.yazi('Köpek balığı havaya attı!', -1, '#2f6f9f'); }
  },

  kopek(O, dt) {
    const m = this, k = m.kb, s = suY(O.t); if (O.t < 10) return;
    let en = null, ed = 1e9; for (const p of O.oy) if (p.islak && !(p.koru > O.t) && s - (p.p.y - AY) < 2.5) { const d = Math.hypot(p.p.x - k.x, p.p.z - k.z); if (d < ed) { ed = d; en = p; } }
    const hy = en ? Math.atan2(en.p.x - k.x, en.p.z - k.z) : Math.atan2(k.x, k.z) + PI / 2 + (Math.hypot(k.x, k.z) - 6.5) * .3;
    k.yon += kis(PK.aciF(k.yon, hy), -1.7 * dt, 1.7 * dt);
    const v = en ? 3.5 : 2.4; k.x += Math.sin(k.yon) * v * dt; k.z += Math.cos(k.yon) * v * dt; k.x2 = k.x; k.z2 = k.z;
    if (en && ed < .9) { const a = O.sans() * PI * 2; O.darbe(en, Math.sin(a) * 2.5, 11, Math.cos(a) * 2.5, 2, .8); en.koru = O.t + 3; en.suZT = O.t + .4; O.olay('kap', en.i); k.yon += PI; }
  },
  hakem(O, dt) {
    const m = this, t = O.t, s = suY(t);
    m.kopek(O, dt);
    let kuru = 0;
    for (const p of O.oy) {
      const f = p.p.y - AY;
      if (p.sonKuru == null) { p.sonKuru = 0; p.enY = 0; p.tepeS = 0; }
      if (f > s - .1 && p.yerde) { p.sonKuru = t; p.sonY = f; if (f > p.enY) p.enY = f; if (f > TEPE - .2) p.tepeS += dt; }
      if (t - p.sonKuru < 2) kuru++;
      if (Math.hypot(p.p.x, p.p.z) > 9) { const v = p.b.linvel(), d = Math.hypot(p.p.x, p.p.z); p.b.setLinvel({ x: -p.p.x / d * 4, y: v.y, z: -p.p.z / d * 4 }, true); }
      /* düşen, alttakini kaydırır */
      if (p.v.y < -4 && !(p.carpT > t)) for (const o of O.oy) { const dx = o.p.x - p.p.x, dz = o.p.z - p.p.z, dy = p.p.y - o.p.y, d = Math.hypot(dx, dz); if (o !== p && d < .85 && dy > .7 && dy < 1.9) { p.carpT = t + 1; O.darbe(o, (d > .05 ? dx / d : 1) * 3.4, 1, (d > .05 ? dz / d : 0) * 3.4, 1); break; } }
    }
    m.yT -= dt; if (m.yT < 0) { m.yT = .1; O.olay('say', [O.oy.map(p => Math.max(0, Math.round(p.p.y - AY))), Math.round(m.kb.x * 10), Math.round(m.kb.z * 10)]); }
    if (t > m.sure || (t > 30 && kuru <= (O.oy.length > 1 ? 1 : 0))) O.bitti = PK.sirala(O.oy.map(p => p.i), i => { const p = O.oy[i]; const u = Math.min(999, Math.round(p.tepeS * 10)); return t - p.sonKuru < 2 ? 1e8 + Math.round(p.sonY) * 1000 + u : Math.round(p.sonKuru) * 1e5 + Math.round(p.enY) * 1000 + u; });
  },
  deger(O, p, son) { const v = p.yk || 0; return son ? (p.enY || v).toFixed(0) + ' m tırmandı' : v + ' m'; },

  bot(O, p, dt) {
    const m = this, z = p.z, s = suY(O.t), f = p.p.y - AY, P = p.p;
    if (z.bk > O.t) { B.dur(p); return; }
    const zipla = () => { if (!(z.zipS > 0)) z.zipS = .34; };
    let h, i;
    if (p.islak) {
      i = kis(Math.ceil((s - .25) / BAS) - 1, 0, N);
      const a = yer(0, i), b = yer(1, i); h = Math.hypot(a[0] - P.x, a[2] - P.z) < Math.hypot(b[0] - P.x, b[2] - P.z) ? 0 : 1;
    } else {
      if (p.yerde) { z.lv = kis(Math.round(f / BAS), 0, N + 1); }
      i = z.lv || 0;
      const c = Math.max(0, i - 1), a = yer(0, c), b = yer(1, c); h = Math.hypot(a[0] - P.x, a[2] - P.z) < Math.hypot(b[0] - P.x, b[2] - P.z) ? 0 : 1;
    }
    const h2 = i >= N ? [0, TEPE, 0] : yer(h, i), dx = h2[0] - P.x, dz = h2[2] - P.z, d = Math.hypot(dx, dz);
    if (i > N) { const o = B.yakin(O, p); if (o && z.yd < 2.2 && Math.abs(o.p.y - P.y) < 1) B.git(p, o.p.x, o.p.z, .6, O); else B.git(p, 0, 0, .7, O); }
    else {
      let x = h2[0], w = h2[2];
      /* suda basamağın altında kalma: önce dışına çık */
      if (p.islak && d < 1.3 && f < h2[1] - .3 && s < h2[1] - .2 && i < N) { x = h2[0] * 1.5; w = h2[2] * 1.5; }
      if (p.islak && m.kb && Math.hypot(m.kb.x - P.x, m.kb.z - P.z) < 3.5) { const k = Math.sin(O.t * 4 + z.fz) * 2.5 * z.bec; x += dz / (d || 1) * k; w -= dx / (d || 1) * k; }
      B.git(p, x, w, 1, O);
      if (p.islak) { if (d < 2.4 && h2[1] < s + .7) zipla(); }
      else if (p.yerde) {
        let atla;
        if (i === 0) atla = d < 2.4;
        else if (i >= N) atla = Math.hypot(P.x, P.z) < 3.7;
        else { const c = yer(h, i - 1); atla = Math.hypot(P.x - c[0], P.z - c[2]) > .62 && d < 2.6; }
        if (atla && (p.gir.x * dx + p.gir.z * dz) > 0) { zipla(); if (O.sans() < .5) z.sk = true; }
      } else if (z.sk && p.v.y < 0) { z.sk = false; z.bk = O.t + O.sans() * (2.2 - z.bec * 1.6); }
      /* takılırsa zıpla */
      z.tk = p.yerde && Math.hypot(p.v.x, p.v.z) < .8 ? (z.tk || 0) + dt : 0; if (z.tk > .4) { zipla(); z.tk = 0; }
    }
    const o = B.yakin(O, p);
    if (o && z.yd < 1.4 && Math.abs(o.p.y - P.y) < 1 && p.yerde && O.sans() < dt * (.5 + z.bec)) { p.yaw = Math.atan2(o.p.x - P.x, o.p.z - P.z); B.it(p); }
    /* üstündeki rakip merdivendeyse devir */
    for (const e of m.mer) if (e.var && p.itBek <= 0 && Math.hypot(P.x - e.A.x, P.z - e.A.z) < 1.2 && Math.abs(f - e.A.y) < .6 && O.oy.some(q => q !== p && q.p.y - AY > e.A.y + .4 && q.p.y - AY < e.B.y && Math.hypot(q.p.x - (e.A.x + e.B.x) / 2, q.p.z - (e.A.z + e.B.z) / 2) < 3) && O.sans() < dt * 3) B.it(p);
  },

  kare(O, dt) {
    const m = this; if (!O.sahne || !m.suM) return; m.ft += dt;
    const s = suY(O.t); m.suM.position.y = s - 4 + Math.sin(m.ft * 2) * .04;
    const k = m.kb, q = m.fin, u = Math.min(1, dt * 10), ex = q.position.x, ez = q.position.z;
    q.visible = O.t > 10; q.position.set(PK.lerp(ex, k.x2, u), s - .05, PK.lerp(ez, k.z2, u)); const vx = q.position.x - ex, vz = q.position.z - ez; if (Math.hypot(vx, vz) > .004) q.rotation.y = Math.atan2(vx, vz);
    O.oy.forEach((p, i) => {
      let r = m.sim[i];
      if (!r) { const y = new PK.Yapi(); y.halka(.52, .17, '#ff8a6b', { q: E(PI / 2, 0, 0) }); for (let j = 0; j < 4; j++) y.kure(.18, '#fff6ea', { p: [Math.sin(j * PI / 2) * .52, 0, Math.cos(j * PI / 2) * .52], s: [1, .98, 1] }); r = m.sim[i] = y.mesh({ golge: false }); O.sahne.add(r); }
      const R = p.R; r.visible = !!R && !R.gizli && s - (R.y - AY) > .35 && s - (R.y - AY) < 1.6; if (r.visible) r.position.set(R.x, s + .06, R.z);
    });
    for (const e of m.mer) if (!e.var && e.g.visible) { e.dT += dt; e.g.position.y = e.p.y - 5 * e.dT * e.dT; e.g.quaternion.copy(e.q).multiply(E(0, 0, e.dT * 3)); if (e.dT > 1.6) e.g.visible = false; }
  }
});
function deniz(c, w, h, y, t) { c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 12; x += 12) c.lineTo(x, y + Math.sin(x * .05 + t * 4) * 4); c.lineTo(w, h); c.closePath(); c.fillStyle = 'rgba(70,170,220,.75)'; c.fill(); }
})(typeof window !== 'undefined' ? window : globalThis);
