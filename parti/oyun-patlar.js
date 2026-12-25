/* ALTI PATLAR: oyuncak mantar tabancasıyla düello. Altı atış, dolum, 3 can. Kan yok; vurulan sendeler. */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, B = PK.B, E = PK.eul, C = PK.dekor, PI = Math.PI;
const R0 = 11.2, CAN = 5, MERMI = 6, HIZ = 12.5, DOLUM = 2.4, ARA = .42, MENZIL = 15;
const SIPER = [[-4, -3.5, 1.5, .5], [4, -3.5, .5, 1.5], [-4, 3.5, .5, 1.5], [4, 3.5, 1.5, .5], [0, 0, 1, 1], [-7.6, 0, .5, 1], [7.6, 0, .5, 1], [0, -7.4, 1.2, .5], [0, 7.4, 1.2, .5]];
const carpar = (x, z) => SIPER.some(s => Math.abs(x - s[0]) < s[2] + .06 && Math.abs(z - s[1]) < s[3] + .06);
const acik = (a, b) => { for (let k = 1; k < 14; k++) if (carpar(a.x + (b.x - a.x) * k / 14, a.z + (b.z - a.z) * k / 14)) return false; return true; };

PK.oyun({
  id: 'patlar', ad: 'Altı Patlar', alt: 'Altı atış, sonra doldur', renk: '#c46a3a', renk2: '#ffd451', sure: 90, ortam: 'aksam', muzik: 247, elemeli: true, tozRenk: '#e6c9a0',
  tuslar: [['WASD', 'Yürü'], ['Sol tık / E', 'Ateş et'], ['Boşluk', 'Zıpla']], tusAd: ['Zıpla', 'Ateş', 'Tut', 'Eğil'],
  kamera: { yon: [0, 1.25, 1], min: 17, max: 26, fov: 42, h: [0, .4, .5], mer: .2 },
  kurallar: [
    { b: 'Nişan al, patlat', y: 'Baktığın yöne mantar atarsın. Yakındaki rakibe kendiliğinden hafif döner.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 1); Q.zemin(c, w, h, y, '#f4c98a', '#b9764a'); Q.ayi(c, w * .2, y, 1, '#3aa0ff', 'dur', t); Q.y(c, w * .3 + u * w * .45, y - 34, 7, '#8a5a34'); Q.ayi(c, w * .8, y, -1, '#ff6b57', u > .85 ? 'zipla' : 'dur', t); if (u > .85) Q.vurus(c, w * .76, y - 40, 24); } },
    { b: 'Altı atışın var', y: 'Bitince tabanca kendi dolar. Siperin arkasında bekle.', ciz(c, w, h, t) { const Q = PK.ciz, n = 6 - Math.floor(Q.don(t, 3) * 7); for (let i = 0; i < 6; i++) Q.y(c, w / 2 + (i - 2.5) * 34, h * .5, 12, i < n ? '#c46a3a' : '#e8ded0'); } },
    { b: '5 canın var', y: 'Aynı yerde bekleyen can kaybeder. Beş kez vurulan elenir. Son ayakta kalan kazanır.', ciz(c, w, h) { PK.ciz.yazi(c, '♥ ♥ ♥ ♥ ♥', w / 2, h * .55, 40, '#ff5f7a', '#fff'); } }
  ],
  dogum(O, i, n) { const a = i / n * PI * 2 + .4; return [Math.sin(a) * 9, 0, Math.cos(a) * 9, a + PI]; },
  kur(O) {
    const m = this, n = O.n || 4, s = O.parca('sabit'), Rp = G.RAPIER; O.tutYok = true; O.itYok = true;
    m.can = Array(n).fill(CAN); m.mer = Array(n).fill(MERMI); m.bek = Array(n).fill(0); m.dol = Array(n).fill(0); m.eski = []; m.kursun = []; m.yer = []; m.sabit = [];
    s._c(Rp.ColliderDesc.cylinder(.5, R0 + .6), { p: [0, -.5, 0] });
    for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2; s._c(Rp.ColliderDesc.cuboid(1.35, 2, .2), { p: [Math.sin(a) * (R0 + .2), 2, Math.cos(a) * (R0 + .2)], q: E(0, a, 0) }); }
    for (const q of SIPER) s._c(Rp.ColliderDesc.cuboid(q[2], .7, q[3]), { p: [q[0], .7, q[1]] });
    if (s.y) this.dekor(O, s.y); s.bitir();
    if (O.sahne) this.sahneKur(O, n);
  },
  dekor(O, y) {
    const r = PK.zar(31);
    y.sil([R0 + .8, R0 + .8], .5, '#e2b77e', { p: [0, -.26, 0], seg: 56, r: .2 }); y.sil([4.4, 4.4], .02, '#d8a96c', { p: [0, 0, 0], seg: 40, r: .005 });
    y.donel([[7, -7], [10, -4.4], [11.8, -2], [12, -.5], [0, -.5]], '#a8754e', { seg: 44, pz: 1, alt: .5 });
    for (const q of SIPER) { const w = q[2] * 2, d = q[3] * 2; y.kutu([w, 1.3, d], '#b9764a', { p: [q[0], .65, q[1]], r: .1 }); y.kutu([w + .12, .16, d + .12], '#8a5232', { p: [q[0], 1.35, q[1]], r: .05 }); y.kutu([w + .06, .14, d + .06], '#8a5232', { p: [q[0], .35, q[1]], r: .04 }); }
    for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2; y.sil([.16, .2], 1.1, '#8a5232', { p: [Math.sin(a) * (R0 + .5), .55, Math.cos(a) * (R0 + .5)], seg: 8 }); y.kutu([1.75, .14, .1], '#b9764a', { p: [Math.sin(a) * (R0 + .5), .8, Math.cos(a) * (R0 + .5)], q: E(0, a, 0), r: .03 }); }
    /* kasaba: arkada dükkân cepheleri */
    ['#c4584a', '#3f8a86', '#d9a23a', '#7a5a9a', '#4f8a54'].forEach((k, i) => { const x = (i - 2) * 5.4, z = -15.4 + Math.abs(i - 2) * .9, hh = 4 + (i % 3) * .8; y.kutu([4.8, hh, 2], k, { p: [x, hh / 2 - 1.6, z], r: .14 }); y.kutu([5.1, .5, 2.2], '#f2e2c4', { p: [x, hh - 1.4, z], r: .08 }); y.kutu([1.1, 1.9, .1], '#4a2f20', { p: [x, -.3, z + 1.04], r: .05 }); for (const q of [-1.55, 1.55]) y.kutu([.95, .95, .08], '#ffe6a8', { p: [x + q, hh - 3, z + 1.03], r: .05 }); });
    for (const [x, z] of [[-14, -3], [14, -3], [-13.5, 6], [13.5, 6]]) { y.sil([.45, .5], 3, '#4f8a54', { p: [x, -.2, z], seg: 14, r: .3 }); y.sil([.24, .24], 1.2, '#4f8a54', { p: [x + .75, .6, z], seg: 10, r: .18 }); y.kutu([.8, .4, .4], '#4f8a54', { p: [x + .5, .1, z], r: .18 }); }
    for (let i = 0; i < 26; i++) { const a = r() * PI * 2, d = 5 + r() * 5.6; y.kure(.1 + r() * .12, '#c99a66', { p: [Math.sin(a) * d, .02, Math.cos(a) * d], s: [1.4, .5, 1], seg: 8, seg2: 6 }); }
  },
  sahneKur(O, n) {
    const mz = c => new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: .45, metalness: .25 }), met = mz('#9aa3ad'), sap = mz('#7a4528'), mantar = mz('#c9935a');
    this.tab = Array.from({ length: n }, () => { const g = new T.Group(), k = (geo, m, x, y, z) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; g.add(q); return q; };
      k(new T.CylinderGeometry(.055, .055, .46, 10), met, 0, .06, .26).rotation.x = PI / 2; k(new T.CylinderGeometry(.11, .11, .17, 12), met, 0, .03, 0).rotation.x = PI / 2; k(new T.BoxGeometry(.09, .28, .13), sap, 0, -.12, -.12).rotation.x = .45; k(new T.SphereGeometry(.062, 8, 6), mantar, 0, .06, .5); O.sahne.add(g); return g; });
    this.gm = new T.SphereGeometry(.17, 10, 8); this.gmat = mz('#8a5a34');
  },
  olay(O, ad, d) {
    const m = this;
    if (ad === 'ates') { const [j, x, y, z, a, mer] = d; m.mer[j] = mer; PK.ses('vur', j === O.ben ? .7 : .3); const k = { j, x, y, z, vx: Math.sin(a) * HIZ, vz: Math.cos(a) * HIZ, yol: 0 }; if (O.sahne) { k.g = new T.Mesh(m.gm, m.gmat); k.g.position.set(x, y, z); O.sahne.add(k.g); O.efekt.sac(x, y, z, 6, ['#ffe6a8', '#ffffff'], .5); } m.kursun.push(k); }
    if (ad === 'vuruldu') { const [j, can, x, y, z, i] = d; m.can[j] = can; PK.ses('gol', .5); if (O.sahne) { O.efekt.sac(x, y, z, 24, ['#ffd451', '#ffffff', '#c9935a'], 1.3); PK.UI.art(j, can ? '♥ ' + can : 'PAT!', '#ff5f7a'); if (i === O.ben) PK.UI.yazi('İsabet!', -1, '#2f9a5a'); if (j === O.ben) { PK.UI.yazi('Vuruldun! ' + can + ' can', -1, '#e2473a'); O.sarsil(.3); } } }
    if (ad === 'dolum' && d[0] === O.ben && O.sahne) PK.UI.yazi('Dolduruluyor…', -1, '#b9764a');
    if (ad === 'dolu') m.mer[d[0]] = MERMI;
  },
  ates(O, p) {
    const m = this, i = p.i; let a = p.yaw, en = p.bot ? .1 : .42;
    for (const o of O.oy) { if (o === p || !o.canli || o.gizli) continue; const dx = o.p.x - p.p.x, dz = o.p.z - p.p.z, d = Math.hypot(dx, dz); if (d > 12 || !acik(p.p, o.p)) continue; const w = Math.atan2(dx, dz), f = Math.abs(Math.atan2(Math.sin(w - p.yaw), Math.cos(w - p.yaw))); if (f < en) { en = f; a = w; } }
    m.mer[i]--; m.bek[i] = O.t + ARA;
    O.olay('ates', [i, +(p.p.x + Math.sin(a) * .6).toFixed(2), +(p.p.y + .1).toFixed(2), +(p.p.z + Math.cos(a) * .6).toFixed(2), +a.toFixed(3), m.mer[i]], true);
    if (!m.mer[i]) { m.dol[i] = O.t + DOLUM; O.olay('dolum', [i], true); }
  },
  hakem(O, dt) {
    /* aynı yerde bekleyen (kenarda pusu) hedefe dönüşür */
    for (const p of O.oy) { const i = p.i, y = this.yer[i]; if (!y || Math.hypot(p.p.x - y.x, p.p.z - y.z) > 2) this.yer[i] = { x: p.p.x, z: p.p.z, t: O.t }; this.sabit[i] = O.t - this.yer[i].t;
      if (p.canli && this.sabit[i] > 8) { this.yer[i].t += 4; this.can[i]--; O.olay('vuruldu', [i, this.can[i], +p.p.x.toFixed(1), +p.p.y.toFixed(1), +p.p.z.toFixed(1), -1], true); O.olay('yaz', [i, 'Pusuda bekleme! Yerini değiştir', '#e2473a'], true); if (this.can[i] <= 0) O.ele(p, 'vur'); } }
    const m = this;
    for (const p of O.oy) {
      const i = p.i, bas = !!p.gir.it; if (p.canli && !p.gizli && bas && !m.eski[i] && p.durum === 0 && m.mer[i] > 0 && O.t >= m.bek[i] && O.t > .3) m.ates(O, p); m.eski[i] = bas;
      if (!m.mer[i] && O.t >= m.dol[i]) { m.mer[i] = MERMI; O.olay('dolu', [i], true); }
      if (p.canli && p.p.y < -4) O.isinla(p, ...m.dogum(O, i, O.oy.length));
    }
    for (const k of m.kursun) {
      if (k.bitti) continue;
      for (const o of O.oy) { if (o.i === k.j || !o.canli || o.gizli || (o.koru || 0) > O.t) continue; if (Math.hypot(o.p.x - k.x, o.p.z - k.z) < .62 && Math.abs(o.p.y - k.y) < .95) {
        k.bitti = 1; m.can[o.i]--; o.sonVuran = k.j; o.sonVurT = O.t; o.koru = O.t + 1.6; O.darbe(o, k.vx * .42, 3.2, k.vz * .42, 1); O.olay('vuruldu', [o.i, m.can[o.i], +o.p.x.toFixed(1), +o.p.y.toFixed(1), +o.p.z.toFixed(1), k.j], true); if (m.can[o.i] <= 0) O.ele(o, 'vur'); break; } }
    }
    const kalan = O.oy.filter(p => p.canli);
    if (kalan.length <= 1 || O.t > m.sure) O.bitti = PK.sirala(O.oy.map(p => p.i), i => (O.oy[i].canli ? 1000 + m.can[i] * 100 : O.oy[i].eleT || 0));
  },
  deger(O, p) { const c = Math.max(0, this.can[p.i]), k = this.mer[p.i]; return p.canli ? '♥'.repeat(c) + ' ' + (k ? '●'.repeat(k) : 'dolum') : 'elendi'; },
  bot(O, p, dt) {
    const m = this, z = p.z, pusu = O.oy.filter(q => q !== p && q.canli && !q.gizli && m.sabit[q.i] > 5).sort((a, b) => m.sabit[b.i] - m.sabit[a.i])[0], o = pusu || B.yakin(O, p); if (!o) return B.dur(p);
    if (B.karar(p, dt, 1.1)) { const a = O.sans() * PI * 2, d = 2 + O.sans() * 4; z.hx = o.p.x + Math.sin(a) * d; z.hz = o.p.z + Math.cos(a) * d; const u = Math.hypot(z.hx, z.hz); if (u > R0 - 1.5) { z.hx *= (R0 - 1.5) / u; z.hz *= (R0 - 1.5) / u; } }
    const dx = o.p.x - p.p.x, dz = o.p.z - p.p.z, d = Math.hypot(dx, dz), gor = acik(p.p, o.p);
    B.git(p, z.hx || 0, z.hz || 0, .85, O);
    if (m.mer[p.i] > 0 && d < 10 && gor && O.t > 3 && O.sans() < dt * (.3 + z.bec * .5 + (pusu ? .5 : 0))) { p.yaw = Math.atan2(dx, dz) + (O.sans() - .5) * (pusu ? .15 : .35 + (1 - z.bec) * .8); B.it(p); }
    if (carpar(p.p.x + p.gir.x, p.p.z + p.gir.z) && p.yerde && O.sans() < dt * 3) { const t = p.gir.x; p.gir.x = -p.gir.z; p.gir.z = t; }
  },
  kare(O, dt) {
    const m = this; if (!m.tab) return;
    for (const k of m.kursun) { if (k.son) continue; k.x += k.vx * dt; k.z += k.vz * dt; k.yol += HIZ * dt; if (k.g) k.g.position.set(k.x, k.y, k.z); if (k.bitti || k.yol > MENZIL || carpar(k.x, k.z) || Math.hypot(k.x, k.z) > R0 + .3) { k.son = k.bitti = 1; if (k.g) { O.sahne.remove(k.g); O.efekt.sac(k.x, k.y, k.z, 5, ['#c9935a'], .4); } } }
    m.kursun = m.kursun.filter(k => !k.son);
    O.oy.forEach((p, i) => { const R = p.R, g = m.tab[i]; if (!g || !R) return; g.visible = !R.gizli; if (!R.q) return;
      const f = m.v || (m.v = new T.Vector3()); f.set(0, 0, 1).applyQuaternion(R.q); const a = Math.atan2(f.x, f.z); g.position.set(R.x + Math.sin(a) * .42 + Math.cos(a) * .4, R.y - .02, R.z + Math.cos(a) * .42 - Math.sin(a) * .4); g.rotation.set(!m.mer[i] ? .9 : 0, a, 0); });
  },
  kadraj() { return [[-9, 0, -8], [9, 0, -8], [-9, 0, 8.5], [9, 0, 8.5]]; }
});
})(typeof window !== 'undefined' ? window : globalThis);
