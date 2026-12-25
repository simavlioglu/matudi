/* DUVARDAN GEÇ: üstüne gelen duvarın deliğini bul; zıpla, eğil, 3 canın var */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, E = PK.eul, C = PK.dekor, kis = PK.kis, PI = Math.PI;
const W = 6, H = 2.6, ON = 4.6, ARKA = -5, BAS = -15, SON = 9, CAN = 3, RAUND = 5, DUVAR = 4, ZEMINY = 0;
const RENK = ['#ff6b57', '#3aa0ff', '#4cc970', '#b57bff', '#ffa31e'];
/* Haritalar: her biri dolu kutuların listesi [x0,x1,y0,y1] ve geçiş noktaları [x, nasıl] */
const bos = (L) => { /* L: açıklıklar [x0,x1,y0,y1]; kalan her yer dolu */
  const xs = [-W, W]; L.forEach(a => xs.push(kis(a[0], -W, W), kis(a[1], -W, W))); xs.sort((a, b) => a - b); const o = [];
  for (let i = 0; i + 1 < xs.length; i++) { const x0 = xs[i], x1 = xs[i + 1]; if (x1 - x0 < .02) continue; const m = (x0 + x1) / 2; let y = 0; L.filter(a => m > a[0] && m < a[1]).sort((a, b) => a[2] - b[2]).forEach(a => { if (a[2] > y + .02) o.push([x0, x1, y, a[2]]); y = Math.max(y, a[3]); }); if (y < H - .02) o.push([x0, x1, y, H]); }
  return o;
};
const YURU = (x, g) => [x - g / 2, x + g / 2, 0, H], ZIP = (x, g) => [x - g / 2, x + g / 2, .72, H], EGIL = (x, g) => [x - g / 2, x + g / 2, 0, 1.18];
/* r: zar, g: delik eni (zorlaştıkça daralır) */
const HARITA = [
  (r, g) => { const x = r.ar(-4.5, 4.5); return { a: [YURU(x, g)], y: [[x, 'yuru']] }; },
  (r, g) => { const x = r.ar(-4, 4); return { a: [ZIP(x, g * 1.15)], y: [[x, 'zip']] }; },
  (r, g) => { const x = r.ar(-4, 4); return { a: [EGIL(x, g * 1.1)], y: [[x, 'egil']] }; },
  (r, g) => ({ a: [[-W, W, .72, H]], y: [[0, 'zip', 1]] }),
  (r, g) => ({ a: [[-W, W, 0, 1.18]], y: [[0, 'egil', 1]] }),
  (r, g) => { const k = r() < .5 ? 1 : -1; return { a: [ZIP(-3 * k, g), EGIL(3 * k, g)], y: [[-3 * k, 'zip'], [3 * k, 'egil']] }; },
  (r, g) => { const x = r.ar(1.5, 4.5); return { a: [YURU(-x, g * .75), YURU(x, g * .75)], y: [[-x, 'yuru'], [x, 'yuru']] }; },
  (r, g) => { const x = r.ar(-3, 3); return { a: [YURU(x, g)], y: [[x, 'yuru']], kay: r.ar(1.2, 2.2) * (r() < .5 ? 1 : -1) }; },
  (r, g) => { const a = []; for (let x = -4.5; x <= 4.5; x += 3) a.push(YURU(x + r.ar(-.3, .3), g * .7)); return { a, y: a.map(q => [(q[0] + q[1]) / 2, 'yuru']) }; },
  (r, g) => { const x = r.ar(-3, 3); return { a: [[x - g * .6, x + g * .6, .72, 1.95]], y: [[x, 'zip']] }; },
  (r, g) => { const k = r() < .5 ? 1 : -1; return { a: [[-W, W, 0, .001], ZIP(k * 3.6, g), EGIL(-k * .2, g), YURU(-k * 4.6, g * .7)], y: [[k * 3.6, 'zip'], [-k * .2, 'egil'], [-k * 4.6, 'yuru']] }; }
];
const HIZ = r => 4.2 + r * .75, ARALIK = r => 2.9 - r * .26, DELIK = r => 2.5 - r * .24;

PK.oyun({
  id: 'duvar', ad: 'Duvardan Geç', alt: 'Deliği bul; zıpla ya da eğil', renk: '#3f7be0', renk2: '#ffd451', sure: 80, ortam: 'gunduz', muzik: 320, elemeli: true, tozRenk: '#eef4ff', tuslar: [['WASD', 'Deliğe geç'], ['Boşluk', 'Zıpla'], ['C', 'Eğil']],
  kamera: { yon: [0, .72, 1], min: 14, max: 22, fov: 44, h: [0, .8, -1], mer: .2 },
  kurallar: [
    { b: 'Delikten geç', y: 'Duvar üstüne gelir. Deliğe gir, yoksa seni suya süpürür.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 2), x = w * (.95 - u * .85); Q.zemin(c, w, h, y, '#dfe8f5', '#9fb2d0'); Q.k(c, x, y - 90, 16, 44, 4, '#ff6b57'); Q.ayi(c, w * .45, y, 1, '#3aa0ff', 'dur', t); } },
    { b: 'Zıpla ya da eğil', y: 'Alçak duvarın üstünden zıpla, yüksek kirişin altından eğil.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 1.6), x = w * (.95 - u * .9); Q.zemin(c, w, h, y, '#dfe8f5', '#9fb2d0'); Q.k(c, x, y - 26, 16, 26, 4, '#4cc970'); Q.ayi(c, w * .4, y - (u > .35 && u < .75 ? Math.sin((u - .35) / .4 * PI) * 55 : 0), 1, '#ffc531', u > .35 && u < .75 ? 'zipla' : 'dur', t); } },
    { b: '3 canın var, 5 raund', y: 'Duvarlar her raundda hızlanır, delikler daralır.', ciz(c, w, h, t) { const Q = PK.ciz; Q.yazi(c, '♥ ♥ ♥', w / 2, h * .4, 36, '#ff5f7a', '#fff'); Q.yazi(c, '5 RAUND', w / 2, h * .72, 30, '#fff', '#2a4a8a'); } }
  ],
  dogum(O, i, n) { return [(i - (n - 1) / 2) * Math.min(1.5, 10 / n), ZEMINY, 1.5 + (i % 2) * 1.2, PI]; },
  kur(O) {
    const m = this, s = O.parca('sabit'), Rp = G.RAPIER, n = O.n || 4, r = O.rnd; O.tutYok = true; O.itGuc = .8; m.can = Array(n).fill(CAN); m.gecen = 0; m.rn = 0;
    s._c(Rp.ColliderDesc.cuboid(W, .5, (ON - ARKA) / 2), { p: [0, -.5, (ON + ARKA) / 2] });
    /* yanlardan düşülmesin; yalnız oyuncuyu tutan görünmez duvar */
    for (const k of [-1, 1]) { const c = s._c(Rp.ColliderDesc.cuboid(.2, 3, 8), { p: [k * (W + .25), 3, 0] }); c.setCollisionGroups(PK.grup(PK.GR.SABIT, PK.GR.OYUNCU)); }
    if (s.y) this.dekor(O, s.y); s.bitir();
    /* bütün duvarlar baştan kurulur; hareketleri yalnız zamana bağlıdır (her ekranda aynı) */
    m.duvar = []; let t = 4, sonH = -1;
    for (let rd = 0; rd < RAUND; rd++) {
      for (let j = 0; j < DUVAR; j++) {
        const havuz = rd === 0 ? [0, 1, 3, 4] : rd === 1 ? [0, 1, 2, 3, 4, 6] : HARITA.map((_, i) => i);
        let h; do h = r.sec(havuz); while (h === sonH); sonH = h;
        const d = HARITA[h](r, DELIK(rd)), p = O.parca('kin', [0, -20, BAS]);
        for (const q of bos(d.a)) p.kutu([q[1] - q[0], q[3] - q[2], .45], RENK[rd], { p: [(q[0] + q[1]) / 2, (q[2] + q[3]) / 2, 0], r: .1, surt: .1, pz: .35 });
        if (p.y) { p.y.kutu([W * 2 + .1, .14, .56], '#fff8ef', { p: [0, H + .07, 0], r: .05 }); }
        p.bitir(); m.duvar.push({ p, t, v: HIZ(rd), y: d.y, kay: d.kay || 0, rd });
        t += ARALIK(rd);
      }
      t += 2.2;
    }
    m.bit = t + (SON - BAS) / HIZ(RAUND - 1) - 2;
    m.sure = Math.ceil(m.bit);
  },
  dekor(O, y) {
    const r = PK.zar(19), L = ON - ARKA, z = (ON + ARKA) / 2;
    y.kutu([W * 2 + .2, .5, L], '#dfe8f5', { p: [0, -.26, z], r: .1, alt: .3, pz: .9 });
    for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) y.kutu([W / 4, .012, L / 6], '#cbd9ee', { p: [-W + W / 8 + i * W / 4, .002, ARKA + L / 12 + j * L / 6], r: .004, alt: 0 });
    y.kutu([W * 2, .06, .35], '#ffd451', { p: [0, .01, ON - .25], r: .02 }); y.kutu([W * 2, .06, .2], '#ffd451', { p: [0, .01, ARKA + .15], r: .02 });
    for (const k of [-1, 1]) { y.kutu([.6, .5, L + 11], '#3f7be0', { p: [k * (W + .55), .05, z - 5.5], r: .2, pz: .5 }); for (let i = 0; i < 8; i++) { const q = ON - i * 3; y.sil([.1, .12], 2.4, '#fff8ef', { p: [k * (W + .85), 1.1, q - .5], seg: 10 }); y.kure(.24, ['#ffd451', '#ff6b57'][i % 2], { p: [k * (W + .85), 2.45, q - .5], seg: 12 }); } y.sil([1.1, 1.4], 7, '#8aa4d0', { p: [k * (W - 1), -4, z], seg: 16, r: .2 }); }
    /* duvarların çıktığı kale */
    y.kutu([W * 2 + 3, 4.4, 1], '#8fa9d8', { p: [0, .8, BAS - 1.4], r: .3, alt: .4 }); for (let i = 0; i < 9; i++) y.kutu([.9, .7, 1.05], '#a9bfe4', { p: [-W - 1 + i * 1.75, 3.3, BAS - 1.4], r: .12 }); for (const k of [-1, 1]) { y.sil([1.2, 1.35], 6.4, '#a9bfe4', { p: [k * (W + 2), 1, BAS - 1.4], seg: 20, r: .2 }); y.donel([[1.5, 0], [.9, 1.1], [0, 1.9]], '#ff6b57', { p: [k * (W + 2), 4.2, BAS - 1.4], seg: 20 }); }
    C.ip(y, [-W - 2, 5.6, BAS - .8], [W + 2, 5.6, BAS - .8], 26, PK.RENK, 1);
    for (let i = 0; i < 14; i++) { const x = (i % 2 ? 1 : -1) * (11 + r() * 9), q = -16 + r() * 22, k = 1.2 + r() * 2.2; y.kure(k, '#ffffff', { p: [x, -5.5 - r() * 2, q], s: [1.5, .55, 1.1], seg: 14, seg2: 9, pz: 1, alt: .3 }); }
    O.su = PK.su(O.sahne, O.ort, { y: -3.4, b: [200, 160], c: [0, -30], sig: '#6fd6ff', derin: '#2a6fc0', dalga: .16 });
  },
  adim(O) {
    const t = O.t;
    for (const d of this.duvar) {
      const z = BAS + (t - d.t) * d.v;
      if (t < d.t - .6 || z > SON) { if (d.ac) { d.ac = 0; d.p.isinla(0, -20, BAS); } continue; }
      const x = d.kay ? Math.sin((t - d.t) * 1.7) * d.kay : 0, yy = z < BAS ? -H * (BAS - z) / (.6 * d.v) : 0;
      if (!d.ac) { d.ac = 1; d.p.isinla(x, yy, Math.max(BAS, z)); }
      d.p.yer(x, yy, Math.max(BAS, z));
    }
  },
  olay(O, ad, d) {
    if (ad !== 'can') return; this.can = d[1]; if (!O.sahne) return; const p = O.oy[d[0]]; if (p && p.R) O.efekt.sac(p.R.x, -2.8, p.R.z, 16, ['#bfeaff', '#ffffff'], 1);
    PK.ses('vur', d[0] === O.ben ? 1 : .4); if (d[0] === O.ben) { O.sarsil(.2); PK.UI.yazi(d[1][d[0]] ? d[1][d[0]] + ' canın kaldı!' : 'Canın bitti!', -1, '#e2473a'); }
  },
  hakem(O, dt) {
    const m = this, t = O.t;
    let rd = 0; for (const d of m.duvar) if (t > d.t - 1.2) rd = d.rd + 1;
    if (rd > m.rn) { m.rn = rd; O.olay('yaz', [-1, rd === RAUND ? 'Son raund!' : 'Raund ' + rd, '#3f7be0']); }
    for (const p of O.oy) {
      if (!p.canli || p.gizli || p.p.y > -2.2) continue;
      const c = m.can.slice(); c[p.i]--; O.olay('can', [p.i, c], true);
      if (c[p.i] > 0) O.dogur(p, 1.8, [(p.i % 4 - 1.5) * 1.8, 2.2, 2, PI]); else O.ele(p, 'dus');
    }
    const kalan = O.oy.filter(p => p.canli).length;
    if (kalan === 0 || (O.oy.length > 1 && kalan === 1)) O.bitti = PK.sonKalan(O);
    else if (t > m.bit) O.bitti = PK.sirala(O.oy.map(p => p.i), i => O.oy[i].canli ? 1000 + m.can[i] : O.oy[i].elT);
  },
  kalan(O) { return this.bit - O.t; },
  deger(O, p) { const c = this.can[p.i]; return c > 0 ? '♥'.repeat(c) : 'elendi'; },
  bot(O, p, dt) {
    const m = this, z = p.z, g = p.gir; g.egil = 0;
    let d = null, dz = 0; for (const q of m.duvar) { if (!q.ac) continue; const u = p.p.z - q.p.p.z; if (u > -.6 && (!d || u < dz)) { d = q; dz = u; } }
    if (!d) { B.git(p, (p.i - (O.oy.length - 1) / 2) * 1.3, 2.2, .5, O); return; }
    if (z.duvar !== d) { z.duvar = d; const L = d.y.slice().sort((a, b) => Math.abs(a[0] - p.p.x) - Math.abs(b[0] - p.p.x)); z.yol = L[0]; z.hata = O.sans() > .45 + z.bec * .5 ? (O.sans() < .5 ? -1 : 1) * (.7 + O.sans()) : 0; z.gec = (O.sans() - .5) * (1.2 - z.bec) * .9; }
    const y = z.yol, x = y[2] ? p.p.x : y[0] + d.p.p.x + z.hata;
    B.git(p, x, kis(2 + (p.i % 3) * .4, ARKA + 1, ON - 1), 1, O);
    if (y[1] === 'egil' && dz < 2.4) g.egil = 1;
    if (y[1] === 'zip' && dz < d.v * .28 + .35 + z.gec && dz > 0 && p.yerde && !z.hata) B.zip(p);
  },
  kadraj() { return [[-W, 0, ON], [W, 0, ON], [-W, 0, -6], [W, 0, -6], [0, H, -3]]; }
});
})(typeof window !== 'undefined' ? window : globalThis);
