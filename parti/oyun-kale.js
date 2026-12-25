/* DÖRT KÖŞE KALE: herkes kendi kalesini korur, toplar başkasına yollanır */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, E = PK.eul, C = PK.dekor, kis = PK.kis, PI = Math.PI;
const A = 7.4, GW = 3.1, R = .52, CAN = 5, TOP = 5;
const N = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const derin = (s, x, z) => x * N[s][0] + z * N[s][1], yan = (s, x, z) => x * -N[s][1] + z * N[s][0];
const nokta = (s, d, y) => [N[s][0] * d - N[s][1] * y, N[s][1] * d + N[s][0] * y];
const yuz = n => Math.min(4, Math.max(2, n));
const kenar = (i, n) => i % yuz(n);
const renkI = (O, s) => { const b = O.kadro && O.kadro[s]; return PK.RENK[b && b.renk != null ? b.renk : s]; };
function top(c, x, y, r) { const Q = PK.ciz; Q.y(c, x, y, r, '#fff8ef'); Q.y(c, x, y, r * .45, '#ff5f57'); }

PK.oyun({
  id: 'kale', ad: 'Dört Köşe Kale', alt: 'Kendi kaleni koru, topu başkasına yolla', renk: '#7b5ce0', renk2: '#ffd451', sure: 90, ortam: 'seker', muzik: 294, elemeli: true, tozRenk: '#fff3e6', tuslar: [['WASD', 'Kaleni koru'], ['Sol tık / E', 'Topa vur'], ['Boşluk', 'Zıpla']],
  kamera: { yon: [0, 1.25, 1], min: 17, max: 26, fov: 42, h: [0, 0, .4], mer: .15 },
  kurallar: [
    { b: 'Kaleni koru', y: 'Kalen senin renginde. İçine top girerse bir canın gider.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 2); Q.zemin(c, w, h, y, '#8fe0d0', '#c9a06c'); Q.k(c, w * .1, y - 66, 8, 66, 3, '#3aa0ff'); Q.k(c, w * .1, y - 70, w * .16, 8, 3, '#3aa0ff'); const x = u < .5 ? w * (.9 - u * 1.2) : w * (.3 + (u - .5) * 1.1); top(c, x, y - 18, 18); Q.ayi(c, w * .27, y, 1, '#3aa0ff', u > .42 && u < .6 ? 'it' : 'dur', t); } },
    { b: 'Sol tıkla vur', y: 'Topu rakibin kalesine gönder. Toplar giderek çoğalır.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 1.6), v = kis((u - .35) / .65, 0, 1); Q.zemin(c, w, h, y, '#8fe0d0', '#c9a06c'); Q.ayi(c, w * .24, y, 1, '#ff6b57', u > .25 && u < .55 ? 'it' : 'dur', .3); top(c, w * (.4 + v * .6), y - 18 - Math.sin(v * 3) * 30, 18); if (u > .35 && u < .5) Q.vurus(c, w * .36, y - 20, 14); } },
    { b: 'Son kalan kazanır', y: 'Canı biten elenir, kalesi duvarla kapanır.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8; Q.zemin(c, w, h, y, '#8fe0d0', '#c9a06c'); Q.ayi(c, w * .5, y, 1.15, '#ffc531', 'sevin', t); Q.yazi(c, '♥♥♥', w * .5, h * .22, 34, '#ff5f7a', '#fff'); } }
  ],
  dogum(O, i, n) { const s = kenar(i, n), k = Math.floor(i / yuz(n)), pay = Math.ceil((n - s) / yuz(n)), q = nokta(s, A - 1.9, (k - (pay - 1) / 2) * 1.8); return [q[0], 0, q[1], Math.atan2(-N[s][0], -N[s][1])]; },
  kur(O) {
    const m = this, s = O.parca('sabit'), Rp = G.RAPIER, n = O.n || 4; m.yz = yuz(n); m.can = [0, 1, 2, 3].map(i => i < m.yz ? CAN : 0); O.tutYok = true; O.itGuc = .9;
    s._c(Rp.ColliderDesc.cuboid(A + 4, .5, A + 4), { p: [0, -.5, 0], surt: .9 });
    const kutu = (x, z, w, d, a, renk, h) => { const q = E(0, a || 0, 0); s._c(Rp.ColliderDesc.cuboid(w / 2, 2.5, d / 2), { p: [x, 2.3, z], q, sek: .85, surt: .1 }); if (s.y) s.y.kutu([w, h || .9, d], renk, { p: [x, (h || .9) / 2 - .05, z], q, r: .3, pz: .35 }); };
    for (let k = 0; k < 4; k++) {
      const yatay = N[k][0] === 0, par = (d, y, uz, kal, renk) => { const q = nokta(k, d, y); kutu(q[0], q[1], yatay ? uz : kal, yatay ? kal : uz, 0, renk); };
      for (const y of [-1, 1]) par(A + .4, y * (GW + (A - GW) / 2), A - GW, .8, y > 0 ? '#fff3e0' : '#ffe2b8');
      if (k >= m.yz) par(A + .4, 0, GW * 2, .8, '#ffc9a3');
      else {
        /* yalnız oyuncuyu tutan görünmez set: top geçer, ayı geçemez */
        const q = nokta(k, A + .35, 0); const c = s._c(Rp.ColliderDesc.cuboid(yatay ? GW : .2, 3, yatay ? .2 : GW), { p: [q[0], 3, q[1]] }); c.setCollisionGroups(PK.grup(PK.GR.SABIT, PK.GR.OYUNCU));
        if (s.y) {
          const renk = renkI(O, k);
          for (const y of [-1, 1]) { const p = nokta(k, A + .4, y * (GW + .1)); s.y.sil(.26, 2.3, renk, { p: [p[0], 1.1, p[1]], seg: 16, pz: .35 }); s.y.kure(.36, '#fff8ef', { p: [p[0], 2.35, p[1]], seg: 14 }); }
          const p = nokta(k, A + .4, 0); s.y.kap(.22, GW * 2, renk, { p: [p[0], 2.2, p[1]], q: yatay ? E(0, 0, PI / 2) : E(PI / 2, 0, 0), pz: .35 });
          const ic = nokta(k, A - 1, 0); s.y.kutu(yatay ? [GW * 2, .03, 2] : [2, .03, GW * 2], renk, { p: [ic[0], .012, ic[1]], r: .01, alt: 0 });
          for (let j = 0; j <= 8; j++) { const a = nokta(k, A + 1.7, (j / 8 - .5) * GW * 2); s.y.sil(.025, 2.2, '#ffffff', { p: [a[0], 1.1, a[1]], seg: 4, r: 0 }); }
          for (let j = 0; j < 4; j++) { const a = nokta(k, A + 1.7, 0); s.y.sil(.025, GW * 2, '#ffffff', { p: [a[0], .3 + j * .6, a[1]], q: yatay ? E(0, 0, PI / 2) : E(PI / 2, 0, 0), seg: 4, r: 0 }); }
        }
      }
    }
    for (const x of [-1, 1]) for (const z of [-1, 1]) kutu(x * (A - .55), z * (A - .55), 3, .8, x * z * PI / 4, '#ff9fc0', 1.1);
    if (s.y) this.dekor(O, s.y); s.bitir();
    /* canı biten kenarı kapatan duvar */
    m.duvar = []; for (let k = 0; k < m.yz; k++) { const q = nokta(k, A + .25, 0), w = O.parca('sabit', [q[0], 0, q[1]]), yatay = N[k][0] === 0; w.kutu(yatay ? [GW * 2, 1.3, .7] : [.7, 1.3, GW * 2], '#b9a6e8', { p: [0, .6, 0], r: .3, sek: .85, surt: .1 }); w.bitir(); w.goster(false); m.duvar[k] = w; }
    m.t = []; for (let i = 0; i < TOP; i++) { const b = O.nesne([(i - 2) * 1.3, -30 - i, 0]); b.kure(R, '#ffffff', { agir: 9, surt: .25, sek: .82, seg: 28, seg2: 18, pz: .25, alt: 0, f(c, x, y, z) { const k = Math.floor((Math.atan2(x, z) / PI / 2 + .5) * 6) % 6; c.set(Math.abs(y) > R * .72 ? '#fff8ef' : k % 2 ? '#fff8ef' : ['#ff5f57', '#2f9fe0', '#ffb21e'][k / 2]).convertSRGBToLinear(); } }); b.bitir(); b.b.setLinearDamping(.1); b.b.setAngularDamping(.3); b.goster(false); m.t.push(b); }
    m.acik = 0;
  },
  dekor(O, y) {
    const r = PK.zar(57);
    y.kutu([A * 2 + 1.6, .5, A * 2 + 1.6], '#8fe0d0', { p: [0, -.25, 0], r: .2, alt: 0, pz: .95 });
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) y.kutu([A * 2 / 7, .012, A * 2 / 7], '#a4e8da', { p: [(i - 3) * A * 2 / 7, .004, (j - 3) * A * 2 / 7], r: .004, alt: 0, pz: .95 });
    y.ek(new T.RingGeometry(1.9, 2.1, 48).rotateX(-PI / 2), '#ffffff', { p: [0, .022, 0], alt: 0 });
    y.donel([[A * .7, -7], [A, -4.6], [A * 1.28, -2], [A * 1.34, -.5], [0, -.5]], '#c39a74', { seg: 36, pz: 1, alt: .5 });
    for (let i = 0; i < 40; i++) { const a = r() * PI * 2, d = A * 1.22 + r() * .4; C.cicek(y, [Math.sin(a) * d, -.45, Math.cos(a) * d], .8, r.sec(['#fff', '#ff8ac2', '#ffd451', '#b57bff'])); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) { C.fener(y, [x * (A + 1), -.4, z * (A + 1)], 1.6); C.agac(y, [x * (A + 4.4), -3, z * 3.4], .85, r, r.sec(['#ff9fc0', '#ffb3cc', '#f7a8d8'])); }
    const u = new PK.Yapi(); C.cember(52, 14, 52, r, (x, z) => { const k = 1.6 + r() * 3.4; u.kure(k, '#ffffff', { p: [x, -8 - r() * 2.5, z], s: [1.5, .55, 1.1], seg: 16, seg2: 10, pz: 1, alt: .3, r2: '#ffffff', f: 0 }); }); O.sahne.add(u.mesh({ golge: false }));
  },
  itNesne(O, p) {
    for (let i = 0; i < this.t.length; i++) { const b = this.t[i]; if (!b.var) continue; const dx = b.p.x - p.p.x, dz = b.p.z - p.p.z, d = Math.hypot(dx, dz); if (d > R + 1.05 || (dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw)) / (d || 1) < .2 || p.p.y > 2.8) continue; const x = dx / (d || 1) * .4 + Math.sin(p.yaw) * .6, z = dz / (d || 1) * .4 + Math.cos(p.yaw) * .6, g = 9 * (7.5 + Math.min(4, Math.hypot(p.v.x, p.v.z)) * .5); b.b.setLinvel({ x: 0, y: 0, z: 0 }, true); b.b.applyImpulse({ x: x * g, y: g * .12, z: z * g }, true); O.olay('tv', [p.i, +b.p.x.toFixed(1), +b.p.y.toFixed(1), +b.p.z.toFixed(1)]); return true; }
    return false;
  },
  olay(O, ad, d) {
    const m = this;
    if (ad === 'top') { const b = m.t[d[0]]; if (b.var !== !!d[1]) b.goster(!!d[1]); }
    if (ad === 'kapan') { m.duvar[d].goster(true); if (O.sahne) { PK.ses('gol'); O.sarsil(.25); } }
    if (ad === 'gol') { m.can = d[1]; if (!O.sahne) return; const s = d[0], q = nokta(s, A + .4, 0), ben = O.ben >= 0 && kenar(O.ben, O.oy.length) === s; PK.ses('gol', ben ? 1 : .5); O.efekt.sac(q[0], 1, q[1], 16, [renkI(O, s), '#ffffff'], 1.2); if (ben) { O.sarsil(.2); PK.UI.yazi('Gol yedin! ' + d[1][s] + ' can kaldı', -1, '#e2473a'); } }
    if (ad === 'tv' && O.sahne) { PK.ses('vur', .8); O.efekt.sac(d[1], d[2], d[3], 7, ['#ffffff', '#ffd451'], .7, { g: 4 }); }
  },
  at(O, k) { const b = this.t[k], a = O.sans() * PI * 2, v = 4 + O.sans() * 1.5; O.olay('top', [k, 1], true); b.isinla((O.sans() - .5) * 1.5, 3.2, (O.sans() - .5) * 1.5); b.b.setLinvel({ x: Math.sin(a) * v, y: 0, z: Math.cos(a) * v }, true); b.yavas = 0; b.bek = 0; },
  hakem(O, dt) {
    const m = this, t = O.t, ist = t < 2 ? 0 : Math.min(TOP, 2 + Math.floor((t - 2) / 11));
    while (m.acik < ist) { m.at(O, m.acik); if (m.acik > 1) O.olay('yaz', [-1, 'Yeni top!', '#e0a200']); m.acik++; }
    m.t.forEach((b, k) => {
      if (b.bek) { if (t > b.bek) m.at(O, k); return; }
      if (!b.var) return;
      const v = b.b.linvel(), h = Math.hypot(v.x, v.z), enCok = 10 + t / 30;
      if (h > enCok) b.b.setLinvel({ x: v.x * enCok / h, y: v.y, z: v.z * enCok / h }, true);
      b.yavas = h < 1.6 ? (b.yavas || 0) + dt : 0;
      if (b.yavas > 1.4) { const a = O.sans() * PI * 2; b.b.applyImpulse({ x: Math.sin(a) * 40, y: 6, z: Math.cos(a) * 40 }, true); b.yavas = 0; }
      for (let s = 0; s < m.yz; s++) if (m.can[s] > 0 && derin(s, b.p.x, b.p.z) > A + .55 && Math.abs(yan(s, b.p.x, b.p.z)) < GW) {
        const can = m.can.slice(); can[s]--; O.olay('gol', [s, can], true); b.bek = t + 1.4; O.olay('top', [k, 0], true); b.isinla(k * 2, -30, 0);
        if (!can[s]) { O.olay('kapan', s, true); for (const p of O.oy) if (kenar(p.i, O.oy.length) === s) O.ele(p, 'gol'); }
        return;
      }
      if (b.p.y < -3 || Math.max(Math.abs(b.p.x), Math.abs(b.p.z)) > A + 4) { b.bek = t + .6; }
    });
    for (const p of O.oy) if (p.canli && p.p.y < -2) O.isinla(p, ...m.dogum(O, p.i, O.oy.length));
    const kalan = m.can.filter(c => c > 0).length;
    if (kalan <= 1) O.bitti = PK.sonKalan(O);
    else if (t > m.sure) O.bitti = PK.sirala(O.oy.map(p => p.i), i => O.oy[i].canli ? 1000 + m.can[kenar(i, O.oy.length)] : O.oy[i].elT);
  },
  deger(O, p) { const c = this.can[kenar(p.i, O.oy.length)]; return c > 0 ? '♥'.repeat(c) : 'elendi'; },
  bot(O, p, dt) {
    const m = this, z = p.z, s = kenar(p.i, O.oy.length);
    if (B.karar(p, dt, .2 + z.tep)) {
      let en = null, ev = -1e9;
      for (const b of m.t) { if (!b.var) continue; const v = b.b.linvel(), d = derin(s, b.p.x, b.p.z), gel = v.x * N[s][0] + v.z * N[s][1], puan = d + gel * .5 - Math.hypot(b.p.x - p.p.x, b.p.z - p.p.z) * .15; if (puan > ev) { ev = puan; en = b; } }
      z.top = en; z.sap = (O.sans() - .5) * (1.5 - z.bec) * 2;
      const acik = [0, 1, 2, 3].filter(k => k !== s && m.can[k] > 0); if (!acik.includes(z.hdf)) z.hdf = acik[Math.floor(O.sans() * acik.length)];
    }
    const b = z.top;
    if (!b || !b.var) { const q = nokta(s, A - 2, 0); B.git(p, q[0], q[1], .7, O); return; }
    const v = b.b.linvel(), bx = b.p.x + v.x * .25 * z.bec, bz = b.p.z + v.z * .25 * z.bec, uz = Math.hypot(bx - p.p.x, bz - p.p.z), tehlike = derin(s, bx, bz) > 1;
    if (tehlike) { const y = kis(yan(s, bx, bz) + z.sap * .5, -GW + .5, GW - .5), d = Math.min(A - .8, derin(s, bx, bz) + .9), q = nokta(s, d, y); B.git(p, q[0], q[1], 1, O); }
    else if (derin(s, bx, bz) > -3.5) B.git(p, bx + N[s][0] * .8, bz + N[s][1] * .8, 1, O);
    else { const q = nokta(s, A - 2.4, kis(yan(s, bx, bz) * .5, -GW, GW)); B.git(p, q[0], q[1], .8, O); }
    if (uz < R + 1 && O.sans() < dt * (3 + z.bec * 5)) { const q = nokta(z.hdf == null ? s ^ 1 : z.hdf, A, z.sap); p.yaw = Math.atan2(q[0] - p.p.x, q[1] - p.p.z); if ((bx - p.p.x) * Math.sin(p.yaw) + (bz - p.p.z) * Math.cos(p.yaw) > 0) B.it(p); else p.yaw = Math.atan2(bx - p.p.x, bz - p.p.z); }
  },
  kadraj() { return [[-A, 0, -A], [A, 0, -A], [-A, 0, A], [A, 0, A]]; }
});
})(typeof window !== 'undefined' ? window : globalThis);
