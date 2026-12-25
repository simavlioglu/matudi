/* SALLANAN TEPSİ: ağırlığa göre eğilen dev tepside meyve topla, düşme */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, E = PK.eul, C = PK.dekor, kis = PK.kis, PI = Math.PI;
const RT = 7.2, MEY = 6, KOY = ['#ffc21e', '#ff5f57', '#ff9640', '#b57bff', '#4cc970', '#ff6b8f', '#ff9640', '#ff5f57', '#4cc970'];

PK.oyun({
  id: 'tepsi', ad: 'Sallanan Tepsi', alt: 'Meyveleri topla, tepsiden kayma', renk: '#ff8a3d', renk2: '#8fe0d0', sure: 60, ortam: 'kumsal', muzik: 277, tozRenk: '#ffe9c4',
  kamera: { yon: [0, 1.2, 1], min: 16, max: 25, fov: 42, h: [0, 0, .3], mer: .15 },
  kurallar: [
    { b: 'Meyveye koş', y: 'Yuvarlanan meyveye dokununca puan senin. Altın meyve üç puan.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 2); Q.zemin(c, w, h, y, '#e0a86c', '#b9805a'); if (u < .65) Q.y(c, w * .7, y - 16, 15, '#ffc21e'); else Q.yazi(c, '+3', w * .7, h * .3, 34, '#fff', '#17324a'); Q.ayi(c, w * (.2 + Math.min(u, .65) * .77), y, 1, '#3aa0ff', 'kos', t); } },
    { b: 'Tepsi eğiliyor', y: 'Herkes bir tarafa yığılırsa tepsi o yana yatar.', ciz(c, w, h, t) { const Q = PK.ciz, a = Math.sin(t * 1.4) * .16; c.save(); c.translate(w / 2, h * .66); Q.k(c, -10, 0, 20, h * .3, 4, '#8a5a3a'); c.rotate(a); Q.k(c, -w * .4, -8, w * .8, 16, 8, '#ff8a3d'); const x = Math.sin(t * 1.4) * w * .22; Q.ayi(c, x - 20, -8, .8, '#ff6b57', 'kos', t); Q.ayi(c, x + 22, -8, .8, '#4cc970', 'kos', t + .3); c.restore(); } },
    { b: 'Düşme', y: 'Aşağı düşersen iki puan gider, az sonra geri dönersin.', ciz(c, w, h, t) { const Q = PK.ciz, u = Q.don(t, 2); Q.k(c, w * .08, h * .55, w * .5, 16, 8, '#ff8a3d'); Q.ayi(c, w * (.3 + u * .6), h * .55 + Math.pow(Math.max(0, u - .45), 2) * h * 2, .9, '#b57bff', u > .45 ? 'zipla' : 'kos', t); if (u > .6) Q.yazi(c, '-2', w * .7, h * .28, 34, '#fff', '#c23b30'); } }
  ],
  dogum(O, i, n) { const a = i / n * PI * 2 + .4; return [Math.sin(a) * 3.6, .1, Math.cos(a) * 3.6, a + PI]; },
  kur(O) {
    const m = this, Rp = G.RAPIER; O.tutYok = true; O.itGuc = 1.05; m.ax = m.az = m.hx = m.hz = 0; m.eT = 0;
    const tp = m.tp = O.parca('kin', [0, -.4, 0]), col = tp._c(Rp.ColliderDesc.cylinder(.4, RT), { surt: .9 });
    m.zem = O.zem.get(col.handle); m.zem.akis = [0, 0];
    if (tp.y) {
      const y = tp.y; y.sil([RT, RT - .25], .8, '#ff8a3d', { seg: 56, r: .22, pz: .5 }); y.sil([RT - .55, RT - .55], .03, '#ffd9a0', { p: [0, .4, 0], seg: 56, r: .008 });
      y.ek(new T.RingGeometry(2.3, 2.55, 48).rotateX(-PI / 2), '#fff3e0', { p: [0, .422, 0], alt: 0 }); y.ek(new T.RingGeometry(4.6, 4.8, 56).rotateX(-PI / 2), '#fff3e0', { p: [0, .422, 0], alt: 0 });
      for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; y.kure(.22, i % 2 ? '#fff8ef' : '#2fc9c4', { p: [Math.sin(a) * (RT - .3), .4, Math.cos(a) * (RT - .3)], s: [1, .6, 1], seg: 12, seg2: 8 }); }
      tp.bitir();
    }
    m.t = []; for (let i = 0; i < MEY; i++) { const b = O.nesne([Math.sin(i * 2.4) * (2 + i * .4), 1 + i * .5, Math.cos(i * 2.4) * (2 + i * .4)]), r = i ? .34 : .42; b.kure(r, i ? KOY[i] : '#ffd21e', { agir: 2.5, surt: .8, sek: .45, seg: 22, seg2: 16, pz: i ? .3 : .15 }); if (b.y) { b.y.sil(.035, .2, '#7a5230', { p: [0, r + .06, 0], seg: 6, r: .01 }); b.y.kure(.14, '#4cb050', { p: [.11, r + .11, 0], s: [1, .25, .6], seg: 10, seg2: 6 }); } b.bitir(); b.b.setLinearDamping(.55); b.b.setAngularDamping(.6); m.t.push(b); }
    m.puan = Array(O.n || 4).fill(0);
    if (O.sahne) this.dekor(O);
  },
  dekor(O) {
    const y = new PK.Yapi(), r = PK.zar(31);
    y.donel([[2.4, -9], [1.2, -7], [.8, -3], [1.5, -1.1], [0, -.95]], '#b9805a', { seg: 24, pz: .9, alt: .4 }); y.sil([2.6, 3], .8, '#8a5a3a', { p: [0, -9, 0], seg: 24, r: .2 });
    for (const [x, z] of [[-14, -6], [14, -7], [-16, 4], [16, 3]]) { y.sil([2.4, 2.8], 1.4, '#f3dca6', { p: [x, -8.4, z], seg: 24, r: .5 }); y.sil([.18, .26], 4.4, '#b98757', { p: [x, -5.6, z], seg: 9 }); for (let i = 0; i < 6; i++) { const q = i / 6 * 6.28 + r(); y.kure(1.1, '#46a84f', { p: [x + Math.cos(q), -3.3, z - Math.sin(q)], q: E(0, q, 0).multiply(E(0, 0, -.45)), s: [1.2, .1, .34], seg: 10, seg2: 6 }); } }
    O.sahne.add(y.mesh()); O.su = PK.su(O.sahne, O.ort, { y: -9.2, b: [260, 200], c: [0, -30], sig: '#58dcd8', derin: '#1c8cc6', dalga: .16 });
  },
  adim(O, dt) {
    const m = this, k = Math.min(1, dt * 2.4); m.ax += (m.hx - m.ax) * k; m.az += (m.hz - m.az) * k;
    m.tp.yer(0, -.4, 0, E(m.ax, 0, m.az));
    m.zem.akis[0] = -Math.sin(m.az) * 13; m.zem.akis[1] = Math.sin(m.ax) * 13;
  },
  olay(O, ad, d) {
    const m = this; if (ad === 'eg') { m.hx = d[0]; m.hz = d[1]; }
    if (ad === 'al') { m.puan = d[2]; if (O.sahne) { PK.ses('puan', d[0] === O.ben ? 1 : .3); O.efekt.sac(d[3], d[4], d[5], 10, [d[1] ? KOY[d[1]] : '#ffd21e', '#ffffff'], .8); PK.UI.art(d[0], '+' + d[6], d[1] ? '#ffffff' : '#ffd451'); } }
    if (ad === 'dus') { m.puan = d[1]; if (O.sahne && d[0] === O.ben) PK.UI.yazi('Düştün! -2', -1, '#e2473a'); }
  },
  yukari() { return [0, 1, 0]; },
  hakem(O, dt) {
    const m = this, t = O.t;
    m.eT -= dt; if (m.eT <= 0) {
      m.eT = .12; let x = 0, z = 0, n = 0; for (const p of O.oy) if (!p.gizli && p.p.y > -2) { x += p.p.x; z += p.p.z; n++; }
      if (n) { x /= n * RT; z /= n * RT; }
      const guc = .13 + Math.min(.15, t / m.sure * .17), sal = t > 8 ? .045 + t / m.sure * .03 : 0;
      O.olay('eg', [+(kis(z * guc * 2.2 + Math.sin(t * .83) * sal, -.3, .3)).toFixed(3), +(kis(-x * guc * 2.2 + Math.sin(t * .61 + 2) * sal, -.3, .3)).toFixed(3)]);
    }
    if (!m.alt && t > m.sure - 15) { m.alt = 1; O.olay('yaz', [-1, 'Son 15 saniye: puanlar iki kat!', '#e0a200']); }
    for (const p of O.oy) if (p.p.y < -4.5 && !p.gizli) { m.puan[p.i] = Math.max(0, m.puan[p.i] - 2); O.olay('dus', [p.i, m.puan.slice()], true); O.dogur(p, 2, [0, 2.5, 0, p.yaw]); }
    m.t.forEach((b, k) => {
      if (b.p.y < -5) { const a = O.sans() * 6.28, d = O.sans() * 4; b.isinla(Math.sin(a) * d, 4 + O.sans() * 3, Math.cos(a) * d); return; }
      for (const p of O.oy) if (!p.gizli && p.durum < D.BAYGIN && Math.hypot(p.p.x - b.p.x, p.p.z - b.p.z) < .78 && Math.abs(p.p.y - b.p.y) < 1.25) {
        const v = (k ? 1 : 3) * (m.alt ? 2 : 1), x = +b.p.x.toFixed(1), yy = +b.p.y.toFixed(1), z = +b.p.z.toFixed(1); m.puan[p.i] += v; O.olay('al', [p.i, k, m.puan.slice(), x, yy, z, v], true);
        const a = O.sans() * 6.28, d = 1.5 + O.sans() * 3.8; b.isinla(Math.sin(a) * d, 5 + O.sans() * 2, Math.cos(a) * d); break;
      }
    });
    if (t > m.sure) O.bitti = PK.sirala(O.oy.map(p => p.i), i => m.puan[i]);
  },
  deger(O, p, son) { return son ? this.puan[p.i] + ' puan' : this.puan[p.i]; },
  bot(O, p, dt) {
    const m = this, z = p.z;
    if (B.karar(p, dt, .25 + z.tep)) { let es = -1e9; z.hm = null; m.t.forEach((b, k) => { if (b.p.y > 3 || b.p.y < -2.5) return; const v = (k ? 0 : 4) - Math.hypot(b.p.x - p.p.x, b.p.z - p.p.z) - Math.max(0, Math.hypot(b.p.x, b.p.z) - 5) * 2 + O.sans() * 2; if (v > es) { es = v; z.hm = b; } }); }
    const d = Math.hypot(p.p.x, p.p.z);
    if (d > RT - 1.7 - (1 - z.bec) * -.6 || !z.hm) B.git(p, 0, 0, d > RT - 1.7 ? 1 : .5, O); else B.git(p, z.hm.p.x, z.hm.p.z, .9, O);
    const o = B.yakin(O, p); if (o && z.yd < 1.3 && O.sans() < dt * .9) { p.yaw = Math.atan2(o.p.x - p.p.x, o.p.z - p.p.z); B.it(p); }
  },
  kadraj() { return [[-RT, 0, -RT * .85], [RT, 0, -RT * .85], [-RT, 0, RT * .85], [RT, 0, RT * .85]]; }
});
})(typeof window !== 'undefined' ? window : globalThis);
