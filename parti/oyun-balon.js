/* PATLAYACAK BALON: pompanın üstünde zıpla, balon patlamadan kasaya koy */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, E = PK.eul, C = PK.dekor, kis = PK.kis, PI = Math.PI;
const RP = 4.6, RK = 7.2, RB = 2.5, deger = n => n * (n + 1) / 2;
const aci = (i, n) => i / n * PI * 2 + PI / 4;
const yer = (i, n, r) => [Math.sin(aci(i, n)) * r, Math.cos(aci(i, n)) * r];
const renkI = (O, i) => { const b = O.kadro && O.kadro[i]; return PK.RENK[b && b.renk != null ? b.renk : i]; };
function balon(c, x, y, r, k) { const Q = PK.ciz; c.strokeStyle = '#8a7a70'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + r); c.lineTo(x, y + r + 22); c.stroke(); Q.y(c, x, y, r, k); Q.y(c, x - r * .35, y - r * .35, r * .22, 'rgba(255,255,255,.7)'); }

PK.oyun({
  id: 'balon', ad: 'Patlayacak Balon', alt: 'Şişir, patlamadan kasaya koy', renk: '#f0567a', renk2: '#ffd451', sure: 60, ortam: 'seker', muzik: 330, tozRenk: '#fff3e6', tuslar: [['Boşluk', 'Pompada zıpla, şişir'], ['WASD', 'Kasaya yürü'], ['Sol tık / E', 'İt']],
  kamera: { yon: [0, 1.15, 1], min: 16, max: 24, fov: 42, h: [0, .6, .4], mer: .15 },
  kurallar: [
    { b: 'Zıpla, şişir', y: 'Kendi pompanın üstünde zıpla. Her zıplayış balonu büyütür, puanı katlanır.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, .8), z = Math.sin(u * PI) * 40; Q.zemin(c, w, h, y, '#8fe0d0', '#c9a06c'); Q.k(c, w * .28 - 30, y - (u > .9 ? 4 : 12), 60, u > .9 ? 4 : 12, 4, '#f0567a'); Q.ayi(c, w * .28, y - 12 - z, 1, '#3aa0ff', 'zipla', t); balon(c, w * .72, y - 70, 18 + Q.don(t, 4) * 24, '#3aa0ff'); } },
    { b: 'Patlamadan kasaya', y: 'Arkandaki kasaya basınca puan senin olur. Balon patlarsa hepsi gider.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 2.4); Q.zemin(c, w, h, y, '#8fe0d0', '#c9a06c'); Q.k(c, w * .76 - 30, y - 26, 60, 26, 6, '#ffc531'); Q.ayi(c, w * (.25 + Math.min(u, .7) * .73), y, 1, '#3aa0ff', u < .7 ? 'kos' : 'sevin', t); if (u > .7) Q.yazi(c, '+21', w * .76, h * .3, 34, '#fff', '#17324a'); } },
    { b: 'Rakibin pompası', y: 'Onun pompasında zıplarsan onun balonu şişer. Patlat!', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 2); Q.zemin(c, w, h, y, '#8fe0d0', '#c9a06c'); Q.k(c, w * .3 - 30, y - 12, 60, 12, 4, '#ff6b57'); Q.ayi(c, w * .3, y - 12 - Math.abs(Math.sin(t * 5)) * 34, 1, '#3aa0ff', 'zipla', t); if (u < .7) balon(c, w * .72, y - 70, 24 + u * 28, '#ff6b57'); else Q.vurus(c, w * .72, y - 70, 36); } }
  ],
  dogum(O, i, n) { const q = yer(i, n, 6); return [q[0], 0, q[1], aci(i, n) + PI]; },
  kur(O) {
    const m = this, s = O.parca('sabit'), Rp = G.RAPIER, n = m.n = O.n || 4; O.tutYok = true;
    m.sis = Array(n).fill(0); m.kasa = Array(n).fill(0); m.bek = Array(n).fill(0); m.lim = m.sis.map(() => m.limit(O));
    s._c(Rp.ColliderDesc.cylinder(.5, 9.2), { p: [0, -.5, 0] });
    for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; s._c(Rp.ColliderDesc.cuboid(1.25, 2, .2), { p: [Math.sin(a) * 9.4, 2, Math.cos(a) * 9.4], q: E(0, a, 0) }); }
    for (let i = 0; i < n; i++) { const p = yer(i, n, RP); s._c(Rp.ColliderDesc.cylinder(.07, .85), { p: [p[0], .07, p[1]] }); }
    if (s.y) this.dekor(O, s.y); s.bitir();
    if (O.sahne) this.sahneKur(O);
  },
  limit(O) { return 4 + Math.floor(O.sans() * 9); },
  dekor(O, y) {
    const r = PK.zar(23), n = this.n;
    y.sil([9.6, 9.6], .5, '#8fe0d0', { p: [0, -.26, 0], seg: 48, r: .2 }); y.sil([RB + .9, RB + .9], .02, '#a9ecd9', { p: [0, 0, 0], seg: 40, r: .005 });
    y.donel([[6, -7], [8.4, -4.4], [9.9, -2], [10.1, -.5], [0, -.5]], '#c39a74', { seg: 40, pz: 1, alt: .5 });
    for (let i = 0; i < n; i++) {
      const k = renkI(O, i), a = aci(i, n), p = yer(i, n, RP), q = yer(i, n, RK), b = yer(i, n, RB);
      y.sil([1.02, 1.1], .06, '#fff8ef', { p: [p[0], .03, p[1]], seg: 28, r: .02 }); y.sil([.85, .85], .14, k, { p: [p[0], .07, p[1]], seg: 28, r: .06, pz: .35 });
      y.kutu([1.9, .08, 1.5], '#ffc531', { p: [q[0], .03, q[1]], q: E(0, a, 0), r: .03 }); const z = yer(i, n, RK + 1); y.kutu([1.3, .8, .7], '#e0a200', { p: [z[0], .4, z[1]], q: E(0, a, 0), r: .14 }); y.kutu([1.42, .2, .82], k, { p: [z[0], .9, z[1]], q: E(0, a, 0), r: .08 }); y.sil([.14, .14], .1, '#fff2b8', { p: [z[0] - Math.sin(a) * .38, .55, z[1] - Math.cos(a) * .38], q: E(PI / 2, a, 0), seg: 14, r: .03 });
      for (let j = 1; j < 7; j++) { const h = yer(i, n, RB + (RP - .9 - RB) * j / 7); y.kure(.14, k, { p: [h[0], .1, h[1]], seg: 8, seg2: 6 }); }
      y.sil([.45, .55], .35, '#fff8ef', { p: [b[0], .17, b[1]], seg: 20, r: .08 });
    }
    for (let i = 0; i < 46; i++) { const a = r() * PI * 2, d = 8.3 + r() * .7; C.cicek(y, [Math.sin(a) * d, 0, Math.cos(a) * d], .75, r.sec(['#fff', '#ff8ac2', '#ffd451', '#b57bff'])); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + .2; C.fener(y, [Math.sin(a) * 9.4, 0, Math.cos(a) * 9.4], 1.4); }
    for (const [x, z] of [[-12.5, -5], [12.5, -5], [-13, 3], [13, 3], [-5, -12], [5, -12]]) C.agac(y, [x, -3, z], .9, r, r.sec(['#ff9fc0', '#ffb3cc', '#f7a8d8']));
    const u = new PK.Yapi(); C.cember(52, 14, 52, r, (x, z) => { const k = 1.6 + r() * 3.4; u.kure(k, '#ffffff', { p: [x, -8 - r() * 2.5, z], s: [1.5, .55, 1.1], seg: 16, seg2: 10, pz: 1, alt: .3, r2: '#ffffff', f: 0 }); }); O.sahne.add(u.mesh({ golge: false }));
  },
  sahneKur(O) {
    const g = new T.SphereGeometry(1, 28, 22), ip = new T.CylinderGeometry(.02, .02, 1, 5), dg = new T.ConeGeometry(.16, .26, 10);
    this.bl = Array.from({ length: this.n }, (_, i) => {
      const c = new T.Color(renkI(O, i)).convertSRGBToLinear(), mal = new T.MeshStandardMaterial({ color: c, roughness: .22, metalness: .05 }), G_ = new T.Group();
      const top = new T.Mesh(g, mal); top.castShadow = true; const uc = new T.Mesh(dg, mal), p = new T.Mesh(ip, new T.MeshStandardMaterial({ color: 0xffffff }));
      G_.add(top, uc, p); const b = yer(i, this.n, RB); G_.position.set(b[0], 0, b[1]); O.sahne.add(G_); return { top, uc, ip: p, r: .25, y: 1 };
    });
  },
  olay(O, ad, d) {
    const m = this; if (ad !== 'bl' && ad !== 'pat' && ad !== 'kas') return;
    const j = d[0]; m.sis = d[1]; m.kasa = d[2]; if (!O.sahne) return; const b = yer(j, m.n, RB), ben = j === O.ben, k = renkI(O, j);
    if (ad === 'bl') { PK.ses('puan', ben ? .5 : .15); if (m.bl) m.bl[j].pof = 1; }
    if (ad === 'pat') { PK.ses('vur', 1); PK.ses('gol', .4); O.efekt.sac(b[0], 2.2, b[1], 34, [k, '#ffffff', '#ffd451'], 1.6); if (ben) { PK.UI.yazi('Balonun patladı!', -1, '#e2473a'); O.sarsil(.25); } }
    if (ad === 'kas') { PK.ses('tac', ben ? 1 : .4); const q = yer(j, m.n, RK + 1); O.efekt.sac(q[0], 1.1, q[1], 18, ['#ffd451', '#fff2b8', k], 1); PK.UI.art(j, '+' + d[3], '#ffd451'); }
  },
  yay(O, ad, j, ek) { O.olay(ad, [j, this.sis.slice(), this.kasa.slice(), ek || 0], true); },
  hakem(O, dt) {
    const m = this, t = O.t;
    if (!m.son && t > m.sure - 10) { m.son = 1; O.olay('yaz', [-1, 'Son 10 saniye, kasaya koy!', '#e2473a']); }
    for (const p of O.oy) {
      if (p.p.y < -3) { O.isinla(p, ...m.dogum(O, p.i, m.n)); continue; }
      if (!p.yerde) { if (p.v.y < -2.5) p.hava = 1; }
      else if (p.hava) {
        p.hava = 0;
        for (let j = 0; j < m.n; j++) { const q = yer(j, m.n, RP); if (Math.hypot(p.p.x - q[0], p.p.z - q[1]) > 1.05 || t < m.bek[j] || t < .5) continue;
          m.sis[j]++;
          if (m.sis[j] >= m.lim[j]) { m.sis[j] = 0; m.lim[j] = m.limit(O); m.bek[j] = t + 2; const o = O.oy[j]; if (o && Math.hypot(o.p.x - q[0], o.p.z - q[1]) < 3.4) O.darbe(o, q[0] * .9, 7, q[1] * .9, 2); m.yay(O, 'pat', j); }
          else m.yay(O, 'bl', j);
          break; }
      }
      const q = yer(p.i, m.n, RK);
      if (m.sis[p.i] > 0 && Math.hypot(p.p.x - q[0], p.p.z - q[1]) < 1.05) { const v = deger(m.sis[p.i]); m.kasa[p.i] += v; m.sis[p.i] = 0; m.lim[p.i] = m.limit(O); m.yay(O, 'kas', p.i, v); }
    }
    if (t > m.sure) O.bitti = PK.sirala(O.oy.map(p => p.i), i => m.kasa[i]);
  },
  deger(O, p, son) { const n = this.sis[p.i]; return son ? this.kasa[p.i] + ' puan' : this.kasa[p.i] + (n ? ' (+' + deger(n) + ')' : ''); },
  bot(O, p, dt) {
    const m = this, z = p.z, i = p.i;
    if (!z.hdf || (m.sis[i] === 0 && z.don)) { z.hdf = 3 + Math.floor(O.sans() * 5); z.don = 0; z.sab = -1; }
    if (B.karar(p, dt, 1.2)) { z.sab = -1; if (!z.don && m.sis[i] < 2 && O.sans() < .22) for (let j = 0; j < m.n; j++) if (j !== i && m.sis[j] >= 5) z.sab = j; }
    if (m.sis[i] >= z.hdf || (m.sis[i] > 0 && O.t > m.sure - 7)) z.don = 1;
    const hedef = z.don ? yer(i, m.n, RK) : yer(z.sab >= 0 ? z.sab : i, m.n, RP), d = Math.hypot(hedef[0] - p.p.x, hedef[1] - p.p.z);
    if (!z.don && d < .6) { B.dur(p); p.gir.x = (hedef[0] - p.p.x) * .8; p.gir.z = (hedef[1] - p.p.z) * .8; if (p.yerde && O.sans() < dt * (7 + z.bec * 6)) B.zip(p); }
    else B.git(p, hedef[0], hedef[1], .95, O);
    const o = B.yakin(O, p); if (o && z.yd < 1.3 && O.sans() < dt * .5) { p.yaw = Math.atan2(o.p.x - p.p.x, o.p.z - p.p.z); B.it(p); }
  },
  kare(O, dt) {
    const m = this; if (!m.bl) return; m.ft = (m.ft || 0) + dt;
    m.bl.forEach((b, i) => {
      const n = m.sis[i] || 0, hdf = .25 + n * .17; b.r += (hdf - b.r) * Math.min(1, dt * 10); b.pof = Math.max(0, (b.pof || 0) - dt * 4);
      const tit = n > 5 ? Math.sin(m.ft * (14 + n * 2) + i) * .012 * (n - 5) : 0, r = b.r * (1 + b.pof * .12 + tit), y = 1.1 + r * 1.25 + Math.sin(m.ft * 2 + i) * .08;
      b.top.scale.set(r, r * 1.16, r); b.top.position.set(tit * 2, y, 0); b.uc.position.set(tit, y - r * 1.16 - .08, 0); b.uc.scale.setScalar(.5 + r * .5);
      const h = y - r * 1.16 - .3; b.ip.scale.y = Math.max(.05, h); b.ip.position.set(0, .3 + h / 2, 0);
    });
  },
  kadraj() { return [[-8, 0, -7], [8, 0, -7], [-8, 0, 7.5], [8, 0, 7.5], [0, 4.5, -3]]; }
});
})(typeof window !== 'undefined' ? window : globalThis);
