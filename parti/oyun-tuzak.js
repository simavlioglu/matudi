/* TUZAĞI SEN KUR: herkes parkura bir tuzak bırakır, sonra aynı parkurda yarışır */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, E = PK.eul, C = PK.dekor, kis = PK.kis, PI = Math.PI;
const W = 4.2, BAS = 13, SON = -13, KUR = 10, YARIS = 28, TUR = 3, PERDE = KUR + YARIS + 3;
const CUKUR = [[3.6, 5.3], [-6, -4.3]];                 /* su boşlukları (z aralığı) */
const AD = ['Fırlatan yay', 'Kaygan buz', 'Dönen çekiç', 'Tahta sandık'], RENKT = ['#ff6b8f', '#7fd8ff', '#8b5ccc', '#c99159'];
const renkI = (O, i) => { const b = O.kadro && O.kadro[i]; return PK.RENK[b && b.renk != null ? b.renk : i]; };
const tipi = (i, tur) => (i + tur) % 4;
const cukurda = z => CUKUR.some(c => z > c[0] - .5 && z < c[1] + .5);

PK.oyun({
  id: 'tuzak', ad: 'Tuzağı Sen Kur', alt: 'Tuzağını bırak, sonra yarış', renk: '#d9486a', renk2: '#ffd451', sure: TUR * PERDE, ortam: 'aksam', muzik: 301, tozRenk: '#f6d8c8', tuslar: [['WASD', 'Koş'], ['Sol tık / E', 'Tuzağı bırak'], ['Boşluk', 'Zıpla']],
  kamera: { yon: [0, 1.15, 1], min: 15, max: 30, fov: 44, h: [0, 0, 0], mer: .5 },
  kurallar: [
    { b: 'Tuzağını kur', y: '10 saniyen var. Parkurda istediğin yere git, sol tıkla bırak.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 2); Q.zemin(c, w, h, y, '#e0a86c', '#b9805a'); Q.ayi(c, w * (.2 + Math.min(u, .6) * .7), y, 1, '#3aa0ff', u < .6 ? 'kos' : 'it', t); if (u > .65) { Q.k(c, w * .62 - 24, y - 12, 48, 12, 5, '#ff6b8f'); Q.vurus(c, w * .62, y - 24, 14); } } },
    { b: 'Sonra yarış', y: 'Bitişe ilk varan 3, ikinci 2, diğerleri 1 puan alır.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 2); Q.zemin(c, w, h, y, '#e0a86c', '#b9805a'); Q.k(c, w * .86, y - 70, 6, 70, 3, '#fff'); Q.k(c, w * .86, y - 70, 34, 22, 3, '#ffd451'); Q.ayi(c, w * (.1 + u * .75), y - Math.abs(Math.sin(u * PI * 3)) * 30, 1, '#ffc531', 'zipla', t); Q.ayi(c, w * (.05 + u * .55), y, .9, '#4cc970', 'kos', t); } },
    { b: 'Tuzak puan getirir', y: 'Tuzağın rakibi yakalarsa +1. Tuzaklar üç tur boyunca kalır.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 1.6); Q.zemin(c, w, h, y, '#e0a86c', '#b9805a'); Q.k(c, w * .5 - 24, y - 12, 48, 12, 5, '#ff6b8f'); const v = Math.max(0, u - .4); Q.ayi(c, w * (.2 + Math.min(u, .4) * .75) - v * 40, y - Math.sin(v * 5) * 80, 1, '#b57bff', u < .4 ? 'kos' : 'zipla', t); if (u > .45) Q.yazi(c, '+1', w * .75, h * .3, 36, '#ffd451', '#17324a'); } }
  ],
  dogum(O, i, n) { return [(i - (n - 1) / 2) * Math.min(1.1, 7.4 / n), 0, BAS + 1, PI]; },
  kur(O) {
    const m = this, s = O.parca('sabit'), Rp = G.RAPIER, n = m.n = O.n || 4; O.tutYok = true;
    m.puan = Array(n).fill(0); m.tuz = []; m.tur = -1; m.faz = 0; m.koydu = []; m.gelen = []; m.O = O;
    const P = [BAS + 2.5, ...CUKUR.flatMap(c => [c[1], c[0]]), SON - 2.5];
    m.zem = []; for (let i = 0; i < P.length; i += 2) { const z0 = P[i + 1], z1 = P[i]; m.zem.push([z0, z1]); s._c(Rp.ColliderDesc.cuboid(W, .5, (z1 - z0) / 2), { p: [0, -.5, (z0 + z1) / 2] }); }
    for (const k of [-1, 1]) { const c = s._c(Rp.ColliderDesc.cuboid(.2, 3, 17), { p: [k * (W + .25), 2.6, 0] }); c.setCollisionGroups(PK.grup(PK.GR.SABIT, PK.GR.OYUNCU)); }
    if (s.y) this.dekor(O, s.y); s.bitir();
  },
  dekor(O, y) {
    const r = PK.zar(88);
    for (const [z0, z1] of this.zem) { const L = z1 - z0; y.kutu([W * 2 + .3, .6, L], '#f1cf9c', { p: [0, -.31, (z0 + z1) / 2], r: .18, pz: .9 }); y.kutu([W * 2 - .4, 3, L - .3], '#b9805a', { p: [0, -2, (z0 + z1) / 2], r: .4, alt: .6 }); for (let z = z0 + .8; z < z1 - .4; z += 1.6) y.kutu([W * 2 - .2, .012, .75], '#e8bd86', { p: [0, .002, z], r: .004, alt: 0 }); }
    for (const [a, b] of CUKUR) for (const z of [a - .12, b + .12]) y.kutu([W * 2 + .3, .08, .22], '#ff6b57', { p: [0, .02, z], r: .03 });
    for (const z of [BAS - .3, SON + .3]) { for (const k of [-1, 1]) { y.sil([.2, .24], 3.4, '#fff3e0', { p: [k * (W + .6), 1.6, z], seg: 12 }); y.kure(.3, '#ffd451', { p: [k * (W + .6), 3.45, z], seg: 12 }); } C.ip(y, [-W - .6, 3.3, z], [W + .6, 3.3, z], 18, PK.RENK, .6); }
    for (let i = 0; i < 10; i++) y.kutu([W / 5, .02, .5], i % 2 ? '#ffffff' : '#23304a', { p: [-W + W / 10 + i * W / 5, .012, SON], r: .004 });
    for (let z = SON; z <= BAS; z += 5.2) for (const k of [-1, 1]) { C.fener(y, [k * (W + .7), -.3, z + 2], 1.5); C.agac(y, [k * (W + 4 + r() * 2), -3.4, z + r() * 2], .8 + r() * .3, r, r.sec(['#ff9fc0', '#ffb13d', '#f7a8d8'])); }
    O.su = PK.su(O.sahne, O.ort, { y: -3.2, b: [160, 160], c: [0, -20], sig: '#6fd6ff', derin: '#2a78c0', dalga: .16 });
  },
  /* tuzağı her ekranda kur (sandığın gövdesi de) */
  tuzakKur(O, q) {
    const [i, tip, x, z] = q, t = { i, tip, x, z, vurdu: {} }; this.tuz.push(t);
    if (tip === 3) { const p = O.parca('sabit', [x, .45, z]); p.kutu([1.3, .9, .9], RENKT[3], { r: .14 }); if (p.y) { p.y.kutu([1.36, .14, .96], renkI(O, i), { p: [0, .28, 0], r: .04 }); } p.bitir(); }
    else if (O.sahne) {
      const y = new PK.Yapi();
      if (tip === 0) { y.sil([.85, .95], .14, '#23304a', { p: [0, .07, 0], seg: 24, r: .04 }); y.sil([.7, .7], .12, RENKT[0], { p: [0, .19, 0], seg: 24, r: .05 }); y.ek(new T.RingGeometry(.3, .46, 20).rotateX(-PI / 2), '#ffffff', { p: [0, .26, 0], alt: 0 }); }
      if (tip === 1) { y.sil([1.25, 1.25], .04, '#bfeaff', { p: [0, .02, 0], seg: 28, r: .012 }); for (let k = 0; k < 5; k++) y.kutu([.7, .012, .07], '#ffffff', { p: [Math.cos(k * 2.3) * .6, .045, Math.sin(k * 2.3) * .6], q: E(0, k, 0), r: .004 }); }
      if (tip === 2) { y.sil([.22, .3], 1, '#fff3e0', { p: [0, .5, 0], seg: 14 }); y.kure(.26, renkI(O, i), { p: [0, 1.05, 0], seg: 12 }); }
      y.sil([.12, .12], .05, renkI(O, i), { p: [0, .06, .9], seg: 10, r: .02 });
      const g = y.mesh(); g.position.set(x, 0, z); O.sahne.add(g); t.g = g;
      if (tip === 2) { const k = new PK.Yapi(); k.kap(.14, 3, RENKT[2], { q: E(0, 0, PI / 2), seg: 12 }); for (const s of [-1.65, 1.65]) k.kure(.34, '#ffd451', { p: [s, 0, 0], seg: 14 }); t.kol = k.mesh(); t.kol.position.set(x, .72, z); O.sahne.add(t.kol); }
    }
  },
  aci(t) { return t * 2.6 + this.tuz.indexOf; },
  olay(O, ad, d) {
    const m = this;
    if (ad === 'tz') { m.tuzakKur(O, d); if (O.sahne) { PK.ses('vur', .4); const q = d; O.efekt.sac(q[2], .4, q[3], 10, [RENKT[q[1]], '#ffffff'], .7); } }
    if (ad === 'faz') { m.faz = d[0]; m.tur = d[1]; if (O.sahne) { PK.ses('tac', .7); PK.UI.yazi(d[0] === 0 ? 'Tur ' + (d[1] + 1) + ': ' + AD[tipi(Math.max(0, O.ben), d[1])] + ' sende, bırak!' : 'Yarış!', -1, d[0] ? '#2f9e6a' : RENKT[tipi(Math.max(0, O.ben), d[1])]); } }
    if (ad === 'puan') { m.puan = d[1]; if (O.sahne) { PK.ses(d[3] ? 'tac' : 'puan', d[0] === O.ben ? 1 : .4); PK.UI.art(d[0], '+' + d[2], '#ffd451'); if (d[3]) { const p = O.oy[d[0]]; if (p && p.R) O.efekt.sac(p.R.x, p.R.y + 1, p.R.z, 24, [renkI(O, d[0]), '#ffd451', '#ffffff'], 1.2); } } }
  },
  puanVer(O, i, v, bitis) { const a = this.puan.slice(); a[i] += v; O.olay('puan', [i, a, v, bitis ? 1 : 0], true); },
  birak(O, p) {
    if (this.faz !== 0 || this.koydu[p.i]) return; const x = +kis(p.p.x, -W + .9, W - .9).toFixed(2); let z = +p.p.z.toFixed(2);
    if (z > BAS - 3 || z < SON + 1.5 || cukurda(z) || this.tuz.some(t => Math.hypot(t.x - x, t.z - z) < 1.4)) return false;
    this.koydu[p.i] = 1; O.olay('tz', [p.i, tipi(p.i, this.tur), x, z], true); return true;
  },
  itNesne(O, p) { if (this.faz !== 0) return false; this.birak(O, p); return true; },
  hakem(O, dt) {
    const m = this, t = O.t, tur = Math.min(TUR - 1, Math.floor(t / PERDE)), faz = t - tur * PERDE < KUR ? 0 : 1;
    if (tur !== m.tur || faz !== m.faz) {
      if (faz === 1) for (const p of O.oy) if (!m.koydu[p.i]) for (let k = 0; k < 40 && !m.koydu[p.i]; k++) m.birak(O, { i: p.i, p: { x: (O.sans() - .5) * W * 2, z: SON + 2 + O.sans() * (BAS - SON - 6) } });
      else { m.koydu = []; }
      m.gelen = []; O.olay('faz', [faz, tur], true);
      for (const p of O.oy) O.isinla(p, ...m.dogum(O, p.i, O.oy.length));
    }
    for (const p of O.oy) {
      if (p.p.y < -2.4 && !p.gizli) { O.dogur(p, 1.2, m.dogum(O, p.i, O.oy.length)); continue; }
      if (faz !== 1 || p.gizli) continue;
      if (p.p.z < SON && !m.gelen.includes(p.i)) { m.gelen.push(p.i); m.puanVer(O, p.i, m.gelen.length === 1 ? 3 : m.gelen.length === 2 ? 2 : 1, true); if (m.gelen.length === 1) O.olay('yaz', [-1, (O.kadro ? O.kadro[p.i].ad : 'Biri') + ' ilk vardı!', '#e0a200']); }
      if (m.gelen.includes(p.i) || p.durum >= D.BAYGIN) continue;
      for (const q of m.tuz) {
        if (q.tip === 3 || (q.vurdu[p.i] || 0) > t) continue; const dx = p.p.x - q.x, dz = p.p.z - q.z, d = Math.hypot(dx, dz), yer = p.p.y < 1.25; let v = false;
        if (q.tip === 0 && d < .95 && yer) { O.darbe(p, (O.sans() - .5) * 5, 9, 7, 2); v = true; }
        if (q.tip === 1 && d < 1.3 && yer) { O.darbe(p, (O.sans() - .5) * 5, 1.5, (O.sans() - .3) * 5, 1, 1.1); v = true; }
        if (q.tip === 2 && d < 2 && p.p.y < 1.7) { const a = t * 2.6, cx = Math.cos(a), cz = -Math.sin(a), yan = Math.abs(dx * cz - dz * cx); if (yan < .55) { const s = Math.sign(dx * cx + dz * cz) || 1; O.darbe(p, cz * s * 7, 5, -cx * s * 7, 2); v = true; } }
        if (v) { q.vurdu[p.i] = t + 2.5; if (q.i !== p.i) m.puanVer(O, q.i, 1); }
      }
    }
    if (faz === 1 && m.gelen.length >= O.oy.length && t - tur * PERDE < PERDE - 3) { /* herkes vardı: kalan süreyi bekle */ }
    if (t > m.sure) O.bitti = PK.sirala(O.oy.map(p => p.i), i => m.puan[i]);
  },
  kalan(O) { const d = O.t % PERDE; return d < KUR ? KUR - d : PERDE - d; },
  deger(O, p) { return this.puan[p.i] + ' puan'; },
  bot(O, p, dt) {
    const m = this, z = p.z;
    if (m.faz === 0) {
      if (z.tur !== m.tur) { z.tur = m.tur; z.hx = (O.sans() - .5) * W * 1.6; do z.hz = SON + 2 + O.sans() * (BAS - SON - 7); while (cukurda(z.hz)); z.koyT = O.t + 3 + O.sans() * 5; }
      B.git(p, z.hx, z.hz, 1, O);
      const c = CUKUR.find(c => p.p.z > c[1] - .1 && p.p.z < c[1] + .9 && z.hz < c[0]) || CUKUR.find(c => p.p.z < c[0] + .1 && p.p.z > c[0] - .9 && z.hz > c[1]); if (c && p.yerde) B.zip(p);
      if (!m.koydu[p.i] && (O.t > z.koyT || Math.hypot(z.hx - p.p.x, z.hz - p.p.z) < .5)) m.birak(O, p);
      return;
    }
    if (m.gelen.includes(p.i)) { B.git(p, p.p.x, SON - 1.5, .4, O); return; }
    if (B.karar(p, dt, .5 + z.tep)) z.x = kis(p.p.x + (O.sans() - .5) * 2.4, -W + .8, W - .8);
    let x = z.x == null ? p.p.x : z.x;
    for (const q of m.tuz) { const dz = p.p.z - q.z; if (dz > -.3 && dz < 3.2 && Math.abs(q.x - x) < 1.5 && q.i !== p.i && O.sans() < 1) { if (z.gor !== q) { z.gor = q; z.kor = O.sans() < .3 + (1 - z.bec) * .4; } if (!z.kor) { x = q.x + (q.x > 0 ? -1.9 : 1.9); if (q.tip === 3 && dz < 1.2 && p.yerde) B.zip(p); } } }
    B.git(p, x, p.p.z - 2.5, 1, O); p.gir.z = -Math.max(.8, Math.abs(p.gir.z));
    if (p.yerde && CUKUR.some(c => p.p.z > c[1] - .1 && p.p.z < c[1] + .55 + (z.bec - .5) * .3)) B.zip(p);
  },
  kare(O) { for (const q of this.tuz) if (q.kol) q.kol.rotation.y = O.t * 2.6; }
});
})(typeof window !== 'undefined' ? window : globalThis);
