/* YUMURTA KULESİ: yumurtaları başında istifle, dengede tut, yuvana götür. Kurucu yetkili; durum 'say' olayıyla yayılır. */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, B = PK.B, E = PK.eul, C = PK.dekor, kis = PK.kis, PI = Math.PI;
const W = 12.5, H = 8, EN = 10, YR = 1.15, MK = [[-11.2, 0], [11.2, 0]], SEPET = 25, HIZL = 15, YM = 40;
const yuva = (i, n) => { const a = i / n * PI * 2 + .39; return [Math.sin(a) * 8.8, Math.cos(a) * 5.9]; };
const uz = (p, x, z) => Math.hypot(p.p.x - x, p.p.z - z);
const bos = () => ({ n: 0, al: [], ex: 0, ez: 0, vx: 0, vz: 0, sk: 0, sep: 0, hiz: 0, bek: 0, mk: 0, sar: 0 });

PK.oyun({
  id: 'kule', ad: 'Yumurta Kulesi', alt: 'İstifle, dengele, yuvana taşı', renk: '#e8a23a', renk2: '#ffefc2', sure: 75, ortam: 'ciftlik', muzik: 330, tozRenk: '#e6d6a8', etiketY: .55,
  tusAd: ['Zıpla', 'İt', 'Sarıl', 'Eğil'], tuslar: [['Yön tuşları', 'Kulenin yattığı yönün tersine bas'], ['Sağ tık / Q', 'Kuleye sarıl: sağlam ama yavaş'], ['Sol tık / E', 'Rakibe vur, kulesini devir']],
  kamera: { yon: [0, 1.15, 1], min: 16, max: 29, fov: 40, h: [0, 0, 0], mer: .3 },
  kurallar: [
    { b: 'Topla, yuvana götür', y: 'Yumurtanın üstünden geç, başında birikir. Kendi yuvana girince sayılır.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .82, u = Q.don(t, 2.8), x = w * (.1 + u * .65); cay(c, w, h, y); Q.e(c, w * .8, y, 34, 9, '#c99a55'); Q.ayi(c, x, y, 1, '#ff6b57', 'kos', t); kule(c, x, y - 56, Math.min(4, 1 + u * 5 | 0), 0); } },
    { b: 'Kuleyi dengele', y: 'Kule yatınca ters yöne bas. Sarılırsan tutar ama yavaşlarsın.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .82, a = Math.sin(t * 2.4); cay(c, w, h, y); Q.ayi(c, w * .5, y, 1.1, '#3aa0ff', 'tut', t); kule(c, w * .5, y - 62, 5, a * 7); Q.yazi(c, a > 0 ? '←' : '→', w * (a > 0 ? .25 : .75), h * .45, 40, '#fff', '#17324a'); } },
    { b: 'Markete uğra', y: 'Soldaki markette sepet, sağdakinde hızlı pabuç. Çarpışma kule devirir.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .82; cay(c, w, h, y); Q.k(c, w * .15, y - 34, 46, 30, 8, '#b9764a'); Q.k(c, w * .15 - 4, y - 42, 54, 10, 5, '#d99a62'); Q.ayi(c, w * .62, y, 1, '#4cc970', 'kos', t); Q.yildiz(c, w * .8, y - 58, 9 + Math.sin(t * 5) * 2, '#ffd451', t); } }
  ],
  dogum(O, i, n) { const [x, z] = yuva(i, n); return [x, 0, z, Math.atan2(-x, -z)]; },
  kur(O) {
    const m = this, s = O.parca('sabit'), R = G.RAPIER, n = O.n || 8; O.tutYok = true; m.y = []; m.yv = []; m.no = 0; m.yT = 0; m.sT = 0;
    s._c(R.ColliderDesc.cuboid(W + 1, .5, H + 1), { p: [0, -.5, 0] });
    [[W + .5, 0, .5, H + 1], [-W - .5, 0, .5, H + 1], [0, H + .5, W + 1, .5], [0, -H - .5, W + 1, .5]].forEach(q => s._c(R.ColliderDesc.cuboid(q[2], 5, q[3]), { p: [q[0], 4, q[1]], surt: 0 }));
    if (s.y) this.dekor(O, s.y, n);
    s.bitir();
    for (let i = 0; i < n * 2 + 2; i++) this.dogur(O);
    if (O.sahne) {
      const yu = new PK.Yapi(); yu.kure(.19, '#ffffff', { s: [1, 1.22, 1], seg: 14, seg2: 10, pz: .6, alt: .2 }); m.em = yu.coklu(YM + n * EN, { renkli: true }); O.sahne.add(m.em);
      const sp = new PK.Yapi(); sp.sil([.38, .28], .2, '#b9764a', { seg: 14, r: .03 }).halka(.38, .05, '#d99a62', { p: [0, .1, 0], q: E(PI / 2, 0, 0), seg: 18 }); m.sm = sp.coklu(n, {}); O.sahne.add(m.sm);
    }
  },
  dekor(O, y, n) {
    const r = PK.zar(57);
    y.donel([[0, 0], [20, -.002], [46, -.02], [80, -.4]], '#a6cf62', { seg: 48, alt: 0, pz: 1 });
    y.sil(4.6, .02, '#e2c98c', { p: [0, .006, 0], s: [1.35, 1, .9], r: .008, alt: 0, seg: 40 });
    for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = Math.sqrt(r()); y.kutu([.34, .02, .035], '#f0d684', { p: [Math.cos(a) * d * 5.6, .025, Math.sin(a) * d * 3.8], q: E(0, r() * 6, 0), r: 0 }); }
    for (let i = 0; i < n; i++) { const [x, z] = yuva(i, n), c = PK.RENK[O.kadro ? O.kadro[i].renk : i];
      y.ek(new T.CircleGeometry(YR, 32).rotateX(-PI / 2), '#e8c97a', { p: [x, .035, z], alt: 0 });
      y.halka(YR, .16, '#c99a55', { p: [x, .1, z], q: E(PI / 2, 0, 0), seg: 32 }).halka(YR + .2, .07, c, { p: [x, .06, z], q: E(PI / 2, 0, 0), seg: 32 });
    }
    MK.forEach(([x, z], k) => { const c = k ? '#3aa0ff' : '#ff8b5c', d = Math.sign(x);
      y.ek(new T.CircleGeometry(1.15, 32).rotateX(-PI / 2), c, { p: [x, .03, z], alt: 0, f(q) { q.lerp(PK.C('#ffffff'), .4); } });
      y.kutu([.7, 1, 2.2], '#c98d58', { p: [x + d * 1.5, .5, z], r: .08 }).kutu([1.3, .18, 2.7], c, { p: [x + d * 1.4, 2.2, z], q: E(0, 0, -d * .25), r: .07 });
      [-1.05, 1.05].forEach(q => y.sil(.07, 2.1, '#fff3e0', { p: [x + d * 1.6, 1.05, z + q], r: .01 }));
      if (k) [-.35, .35].forEach(q => y.kutu([.5, .22, .3], '#3aa0ff', { p: [x + d * 1.45, 1.13, z + q], r: .1 })); else y.sil([.35, .26], .3, '#8f5a36', { p: [x + d * 1.45, 1.17, z], seg: 14, r: .03 });
    });
    C.cit(y, [-W - .5, 0, -H - .4], [W + .5, 0, -H - .4], '#fff3e0', .9); [-1, 1].forEach(k => C.cit(y, [k * (W + .5), 0, -H - .4], [k * (W + .5), 0, H + .5], '#fff3e0', .9));
    C.cember(24, 19, 34, r, (x, z) => { if (z > 11) return; C.agac(y, [x, 0, z], 1.3 + r() * .9, r); });
    for (let i = 0; i < 30; i++) { const x = (r() - .5) * 24, z = (r() - .5) * 15; C.ot(y, [x, 0, z], .8, r, '#7fb046'); if (r() < .3) C.cicek(y, [x + .4, 0, z], .8, '#ffffff'); }
  },
  dogur(O, x, z, altin) {
    if (this.y.length >= YM) return;
    if (x == null) { const a = O.sans() * 6.28, d = Math.sqrt(O.sans()); x = Math.cos(a) * d * 5.6; z = Math.sin(a) * d * 3.8; altin = O.sans() < .08 ? 1 : 0; }
    this.y.push({ id: ++this.no, x: kis(x, -W + .6, W - .6), z: kis(z, -H + .6, H - .6), a: altin ? 1 : 0, t: O.t });
  },
  say(O) {
    const f = v => +v.toFixed(2);
    O.olay('say', [O.oy.map(p => { const k = p.k || bos(); return [k.n, k.al.reduce((s, a) => s + a, 0), f(k.ex), f(k.ez), k.sep > O.t ? 1 : 0, k.hiz > O.t ? 1 : 0, k.sar, k.sk]; }), this.y.map(e => [e.id, f(e.x), f(e.z), e.a])]);
  },
  olay(O, ad, d) {
    const m = this;
    if (ad === 'say') {
      d[0].forEach((r, i) => { const p = O.oy[i]; if (!p) return; const g = { n: r[0], a: r[1], ex: r[2], ez: r[3], sep: r[4], hiz: r[5], sar: r[6], sk: r[7] };
        if (O.sahne && p.gor) { if (g.n > p.gor.n) G.PK.ses('inis', i === O.ben ? .6 : .2, 30); if (g.sk > p.gor.sk) G.PK.ses('gidak', i === O.ben ? .9 : .35); }
        p.gor = g; p.tasi = g.n > 0; p.hizK = (1 - g.n * .022) * (g.sar ? .5 : 1) * (g.hiz ? 1.32 : 1); });
      m.yv = d[1];
    }
    if (ad === 'devril' && O.sahne) { const [i, x, z, kir] = d; O.efekt.sac(x, 1.4, z, 6 + kir * 4, ['#ffffff', '#ffd451', '#fff3d6'], .7, { g: 8 }); G.PK.ses('kopar', i === O.ben ? .9 : .35); if (i === O.ben) O.sarsil(.14); }
  },
  devril(O, p) {
    const k = p.k; if (!k || !k.n) return;
    const kalan = Math.ceil(k.n * .6), kir = k.n - kalan;
    for (let j = 0; j < kalan; j++) { const a = O.sans() * 6.28, d = 1 + O.sans() * 1.4; this.dogur(O, p.p.x + Math.cos(a) * d, p.p.z + Math.sin(a) * d, k.al[j]); }
    k.n = 0; k.al = []; k.ex = k.ez = k.vx = k.vz = 0; k.bek = O.t + 1.3;
    O.olay('devril', [p.i, +p.p.x.toFixed(1), +p.p.z.toFixed(1), kir]); O.olay('art', [p.i, 'Devrildi!', '#ff8a6b']); this.sT = 0;
  },
  vurus(O, p, o) { this.devril(O, o); },
  /* kule dengesi: ters yatan sarkaç. Yatışın tersine basmak güçlü düzeltir. */
  denge(O, p, k, dt) {
    if (!k.n) { k.ex = k.ez = k.vx = k.vz = 0; return; }
    const agir = k.n / EN, sag = k.sep > O.t ? .45 : 1, gx = p.gir.x, gz = p.gir.z;
    const ters = gx * k.ex + gz * k.ez < 0, c = ters ? 4.2 : 1.1 * agir * sag, sars = Math.max(0, k.n - 1) * .3 * sag;
    let ax = k.ex * (.3 + agir * 1.6 * sag) + gx * c - k.vx * 1.8 + (O.sans() - .5) * sars * 9;
    let az = k.ez * (.3 + agir * 1.6 * sag) + gz * c - k.vz * 1.8 + (O.sans() - .5) * sars * 9;
    if (k.sar) { ax -= k.ex * 14 + k.vx * 6; az -= k.ez * 14 + k.vz * 6; }
    if (k.n < 3) { ax -= k.ex * 5; az -= k.ez * 5; }
    k.vx += ax * dt; k.vz += az * dt; k.ex += k.vx * dt; k.ez += k.vz * dt;
    if (Math.hypot(k.ex, k.ez) > 1) this.devril(O, p);
  },
  hakem(O, dt) {
    const m = this, t = O.t, n = O.oy.length;
    for (const p of O.oy) {
      const k = p.k || (p.k = bos());
      if (p.durum !== 0) { k.sar = 0; if (p.durum === PK.D.SERSEM || p.durum === PK.D.BAYGIN) this.devril(O, p); continue; }
      const sar = p.gir.tut && k.n ? 1 : 0; if (sar !== k.sar) { k.sar = sar; m.sT = 0; }
      this.denge(O, p, k, dt);
      /* toplama */
      if (k.bek < t && k.n < EN && p.p.y < 2) for (let j = m.y.length - 1; j >= 0 && k.n < EN; j--) { const e = m.y[j]; if (t - e.t > .35 && uz(p, e.x, e.z) < .75) { m.y.splice(j, 1); k.n++; k.al.push(e.a); k.vx += (O.sans() - .5) * .5; k.vz += (O.sans() - .5) * .5; m.sT = 0; } }
      /* teslim */
      const [x, z] = yuva(p.i, n);
      if (k.n && uz(p, x, z) < YR) { const pu = k.al.reduce((s, a) => s + (a ? 3 : 1), 0) + (k.n >= 6 ? 2 : 0); k.sk += pu; O.olay('art', [p.i, (k.n >= 6 ? 'KULE! +' : '+') + pu, '#ffd451']); k.n = 0; k.al = []; k.ex = k.ez = k.vx = k.vz = 0; m.sT = 0; }
      /* market: halkada biraz bekle */
      const mi = MK.findIndex(q => uz(p, q[0], q[1]) < 1.15), var_ = mi === 0 ? k.sep > t + 5 : k.hiz > t + 5;
      if (mi >= 0 && !var_) { k.mk += dt; if (k.mk > 1.1) { k.mk = 0; if (mi) k.hiz = t + HIZL; else k.sep = t + SEPET; O.olay('art', [p.i, mi ? 'HIZ!' : 'SEPET!', mi ? '#7fc4ff' : '#ffb08a']); O.olay('ses', ['inis', .7]); m.sT = 0; } } else k.mk = 0;
    }
    /* çarpışma kuleyi sallar */
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = O.oy[i], b = O.oy[j]; if (!a.k || !b.k || uz(a, b.p.x, b.p.z) > .84) continue; const rv = Math.hypot(a.v.x - b.v.x, a.v.z - b.v.z); if (rv < 2.5 || t < (a.carpT || 0) || t < (b.carpT || 0)) continue; a.carpT = b.carpT = t + .7; const dx = (b.p.x - a.p.x) / .84, dz = (b.p.z - a.p.z) / .84; [[a, -1], [b, 1]].forEach(([p, y]) => { const g = rv * .24 * (p.k.sar ? .3 : 1) * (p.k.sep > t ? .6 : 1); p.k.vx += dx * y * g; p.k.vz += dz * y * g; }); }
    m.yT -= dt; if (m.yT <= 0 && m.y.length < n * 2 + 4) { m.yT = 2.4 / n; this.dogur(O); m.sT = Math.min(m.sT, .05); }
    if (t > m.sure - 15 && !m.u) { m.u = 1; O.olay('yaz', [-1, 'Son 15 saniye!', '#e2473a']); }
    m.sT -= dt; if (m.sT <= 0) { m.sT = .1; this.say(O); }
    if (t > m.sure) { this.say(O); O.bitti = PK.sirala(O.oy.map(p => p.i), i => O.oy[i].k.sk); }
  },
  deger(O, p, son) { const s = p.gor ? p.gor.sk : 0; return son ? s + ' yumurta puanı' : s; },
  bot(O, p, dt) {
    const m = this, z = p.z, g = p.gir, t = O.t, k = p.k || (p.k = bos()), [x, y] = yuva(p.i, O.oy.length);
    g.tut = 0; if (z.ist == null) { z.ist = 3 + Math.floor(O.sans() * 5); z.esik = .35 + O.sans() * .3; z.mT = 3 + O.sans() * 40; }
    const e = Math.hypot(k.ex, k.ez);
    if (k.n && e > z.esik) { z.duz = .12 + z.tep * .3; }
    if (k.n && e > .7 && O.sans() < z.bec * .3) z.sar = t + .5;
    if (z.sar > t) g.tut = 1;
    if (z.duz > 0 && e > .12 && k.n) { z.duz -= dt; const s = .55 + z.bec * .4; g.x = -k.ex / e * s; g.z = -k.ez / e * s; return; }
    if (k.n && (k.n >= z.ist || t > m.sure - 8 || (t > m.sure - 16 && k.n >= 2))) { this.yol(O, p, x, y, k.n > 4 ? .75 : 1); return; }
    if (t > z.mT && t < m.sure - 25) { const q = MK[p.p.x < 0 ? 0 : 1]; if ((p.p.x < 0 ? k.sep : k.hiz) > t + 5 || t > z.mT + 10) z.mT = t + 30; else { this.yol(O, p, q[0], q[1], 1); if (uz(p, q[0], q[1]) < .7) B.dur(p); return; } }
    if (B.karar(p, dt, .6 + z.tep) || !m.y.includes(z.hd)) { let en = null, es = 1e9; for (const q of m.y) { let s = uz(p, q.x, q.z) - (q.a ? 3 : 0) + O.sans() * 1.5; for (const o of O.oy) if (o !== p && o.z.hd === q) s += 3; if (s < es) { es = s; en = q; } } z.hd = en; z.av = O.sans() < .12 * z.bec ? B.yakin(O, p, o => o.k && o.k.n >= 4) : null; }
    const av = z.av;
    if (av && av.k.n >= 3 && uz(p, av.p.x, av.p.z) < 3.5) { this.yol(O, p, av.p.x, av.p.z, 1); if (uz(p, av.p.x, av.p.z) < 1.5) { p.yaw = Math.atan2(av.p.x - p.p.x, av.p.z - p.p.z); B.it(p); z.av = null; } return; }
    if (z.hd) this.yol(O, p, z.hd.x, z.hd.z, k.n > 4 ? .8 : 1); else this.yol(O, p, 0, 0, .5);
  },
  yol(O, p, x, z, h) { const s = p.z, d = B.git(p, x, z, h, O); s.tk = d > 1 && Math.hypot(p.v.x, p.v.z) < .8 ? (s.tk || 0) + 1 / 60 : 0; if (s.tk > .35) { s.tk = -.3; s.kac = .5; s.ky = O.sans() < .5 ? 1.3 : -1.3; } if (s.kac > 0) { s.kac -= 1 / 60; const c = Math.cos(s.ky), n = Math.sin(s.ky), a = p.gir.x, b = p.gir.z; p.gir.x = a * c - b * n; p.gir.z = b * c + a * n; } },
  kare(O, dt) {
    const m = this; if (!m.em) return;
    const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), Z = new T.Matrix4().makeScale(0, 0, 0), beyaz = PK.C('#fff6e6'), sari = PK.C('#ffc21e');
    m.ft = (m.ft || 0) + dt; let k = 0; const top = m.em.count;
    const koy = (x, y, z, q, s, a) => { if (k >= top) return; P.set(x, y, z); S.setScalar(s); m.em.setMatrixAt(k, M.compose(P, q, S)); m.em.setColorAt(k++, a ? sari : beyaz); };
    for (const e of m.yv) { koy(e[1], .24, e[2], E(0, e[0], Math.sin(e[0]) * .25), 1, e[3]); if (e[3] && Math.random() < dt * 5) O.efekt.at(e[1] + (Math.random() - .5) * .5, .3 + Math.random() * .5, e[2] + (Math.random() - .5) * .5, 0, .7, 0, .04, '#ffe58a', .6, {}); }
    O.oy.forEach((p, i) => { const R = p.R, g = p.gor, var_ = g && g.n && !R.gizli;
      if (!var_) m.sm.setMatrixAt(i, Z);
      p.ax = PK.lerp(p.ax || 0, var_ ? g.ex : 0, Math.min(1, dt * 14)); p.az = PK.lerp(p.az || 0, var_ ? g.ez : 0, Math.min(1, dt * 14));
      if (!var_) return;
      const taban = R.y + .9; Q.setFromEuler(new T.Euler(p.az * .5, 0, -p.ax * .5));
      P.set(R.x, taban, R.z); S.setScalar(g.sep ? 1.15 : .7); m.sm.setMatrixAt(i, M.compose(P, Q, S));
      for (let j = 0; j < g.n; j++) { const u = (j + 1) / EN, sal = Math.sin(m.ft * 9 + j * .7 + i) * .025 * u; koy(R.x + p.ax * u * (j + 1) * .12 + sal, taban + .24 + j * .33 - (p.ax * p.ax + p.az * p.az) * u * u * .5, R.z + p.az * u * (j + 1) * .12, Q, 1, j < g.a); }
      if (g.hiz && p.yerde !== false && Math.random() < dt * 12) O.efekt.toz(R.x, R.y - .85, R.z, 1, '#bfe2ff', .7);
    });
    for (; k < top; k++) m.em.setMatrixAt(k, Z);
    m.em.instanceMatrix.needsUpdate = m.sm.instanceMatrix.needsUpdate = true; if (m.em.instanceColor) m.em.instanceColor.needsUpdate = true;
  }
});
function cay(c, w, h, y) { c.fillStyle = '#9bc957'; c.fillRect(0, y - 3, w, h); c.fillStyle = '#b4dd74'; c.fillRect(0, y - 3, w, 5); }
function kule(c, x, y, n, e) { const Q = PK.ciz; for (let i = 0; i < n; i++) Q.e(c, x + e * i * i * .2, y - i * 13, 7, 8, '#fff6e6'); }
})(typeof window !== 'undefined' ? window : globalThis);
