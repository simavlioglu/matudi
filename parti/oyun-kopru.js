/* KALAS KÖPRÜ: ince kalasta dengede kalarak karşıya geç */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, E = PK.eul, C = PK.dekor, kis = PK.kis, PI = Math.PI;
const BAS = 9, SON = -9, TUR = 4, CAN = 3, ARA = 2.1;
const serit = (i, n) => (i - (n - 1) / 2) * ARA;
const renkI = (O, i) => { const b = O.kadro && O.kadro[i]; return PK.RENK[b && b.renk != null ? b.renk : i]; };

PK.oyun({
  id: 'kopru', ad: 'Kalas Köprü', alt: 'Dengeni koru, karşıya ilk sen geç', renk: '#c47a3d', renk2: '#8fd8ff', sure: 90, ortam: 'gunduz', muzik: 250, elemeli: true, tozRenk: '#f0dcc0', tuslar: [['W', 'Yürü'], ['A / D', 'Dengede kal'], ['Sol tık / E', 'Rakibi salla']],
  kamera: { yon: [0, .85, 1], min: 15, max: 26, fov: 44, h: [0, 0, 0], mer: .25 },
  kurallar: [
    { b: 'Dengeni koru', y: 'İbre bir yana kayar. Ters tarafa bas (A ya da D), ortada tut.', ciz(c, w, h, t) { const Q = PK.ciz, a = Math.sin(t * 2.2), x = w / 2 + a * w * .3; Q.k(c, w * .15, h * .3, w * .7, 18, 9, '#4cc970'); Q.k(c, w * .15, h * .3, w * .14, 18, 9, '#ff5f57'); Q.k(c, w * .71, h * .3, w * .14, 18, 9, '#ff5f57'); Q.k(c, x - 4, h * .3 - 6, 8, 30, 4, '#17324a'); Q.yazi(c, a > 0 ? 'A' : 'D', a > 0 ? w * .2 : w * .8, h * .75, 34, '#fff', '#17324a'); } },
    { b: 'Dört kez geç', y: 'Karşıya var, geri dön, yine geç. İlk bitiren kazanır.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .7, u = Q.don(t, 3), x = w * (.15 + (u < .5 ? u * 1.4 : (1 - u) * 1.4)); Q.k(c, w * .1, y, w * .8, 10, 5, '#b9804f'); Q.ayi(c, x, y, 1, '#3aa0ff', 'kos', t); } },
    { b: 'Rakibi salla', y: 'Sol tıkla yanındakinin kalasını sallarsın. 3 kez düşen elenir.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .7; Q.k(c, w * .08, y, w * .34, 10, 5, '#b9804f'); Q.k(c, w * .58, y + Math.sin(t * 40) * 3, w * .34, 10, 5, '#b9804f'); Q.ayi(c, w * .25, y, .9, '#ff6b57', 'it', .3); Q.ayi(c, w * .75, y, .9, '#4cc970', 'zipla', t); } }
  ],
  dogum(O, i, n) { return [serit(i, n), .1, BAS + 1.2, PI]; },
  kur(O) {
    const m = this, s = O.parca('sabit'), Rp = G.RAPIER, n = m.n = O.n || 4; O.tutYok = true;
    m.can = Array(n).fill(CAN); m.gec = Array(n).fill(0); m.den = Array(n).fill(0); m.hz = Array(n).fill(0); m.sal = Array(n).fill(0); m.bek = Array(n).fill(0); m.ilk = []; m.rz = [];
    const GE = serit(n - 1, n) + 1.3;
    for (const z of [BAS + 1.4, SON - 1.4]) s._c(Rp.ColliderDesc.cuboid(GE, .5, 1.5), { p: [0, -.5, z] });
    for (let i = 0; i < n; i++) s._c(Rp.ColliderDesc.cuboid(.24, .2, (BAS - SON) / 2 + .1), { p: [serit(i, n), -.2, 0] });
    if (s.y) this.dekor(O, s.y, GE); s.bitir();
  },
  dekor(O, y, GE) {
    const r = PK.zar(61), n = this.n;
    for (const z of [BAS + 1.4, SON - 1.4]) { y.kutu([GE * 2 + .4, .7, 3], '#8fce62', { p: [0, -.37, z], r: .2, pz: .95 }); y.kutu([GE * 2, 2.6, 2.6], '#c39a74', { p: [0, -2, z], r: .4, alt: .5 }); for (let i = 0; i < 26; i++) C.cicek(y, [(r() - .5) * GE * 2, -.02, z + (r() - .5) * 2.4], .6, r.sec(['#fff', '#ff8ac2', '#ffd451', '#b57bff'])); for (const k of [-1, 1]) C.fener(y, [k * (GE + .5), 0, z], 1.5); }
    for (let i = 0; i < n; i++) { const x = serit(i, n); for (let j = 0; j < 12; j++) y.kutu([.5, .2, 1.46], j % 2 ? '#b9804f' : '#c99159', { p: [x, -.1, SON + .75 + j * 1.5], r: .06 }); y.kutu([.5, .03, .2], renkI(O, i), { p: [x, .015, BAS - .1], r: .01 }); for (const z of [BAS, SON]) y.sil([.08, .1], 1.1, renkI(O, i), { p: [x + .55, .5, z], seg: 8 }); }
    for (const k of [-1, 1]) { C.agac(y, [k * (GE + 3), -3, BAS], .9, r, '#ff9fc0'); C.agac(y, [k * (GE + 3.5), -3, SON], .9, r, '#ffb3cc'); y.kutu([2.4, 9, 24], '#a98763', { p: [k * (GE + 6.5), -5.5, 0], r: .8, alt: .6 }); y.kutu([2.8, .6, 24.4], '#8fce62', { p: [k * (GE + 6.5), -1.1, 0], r: .25 }); }
    O.su = PK.su(O.sahne, O.ort, { y: -4.2, b: [160, 140], c: [0, -20], sig: '#6fd6ff', derin: '#2a78c0', dalga: .18 });
  },
  /* denge: oyuncuyu süren ekran hesaplar (kurucu ya da kendi ekranı) */
  adim(O, dt) {
    const m = this;
    for (const p of O.oy) {
      if (p.uzak || !p.canli || p.gizli || p.durum === D.BEKLE) continue;
      const i = p.i, x = serit(i, m.n), c = p.b.translation(), ust = Math.abs(c.z) < (BAS - SON) / 2 - .1 && c.y > .3 && Math.abs(c.x - x) < .8;
      if (!ust) { m.den[i] = m.hz[i] = 0; continue; }
      const v = p.b.linvel(), h = Math.abs(v.z), r = O.sans() - .5;
      if (O.host) {
      if (O.t > (m.rz[i] || 0)) { m.rz[i] = O.t + .9 + O.sans() * 1.4; m.hz[i] += (O.sans() < .5 ? -1 : 1) * (.55 + h * .22 + Math.min(.6, O.t / 80)); } m.hz[i] += (r * (16 + h * 6) + m.den[i] * 3.4 - (p.gir.x || 0) * 5.2) * dt; if (m.sal[i] > 0) { m.hz[i] += Math.sin(m.sal[i] * 16) * 5.5 * dt; m.sal[i] -= dt; }
      m.hz[i] *= Math.exp(-1.6 * dt); m.den[i] += m.hz[i] * dt;
      }
      p.ivme.x = m.den[i] * 42;
      if (O.host && Math.abs(m.den[i]) >= 1) { const k = Math.sign(m.den[i]); m.den[i] = m.hz[i] = 0; p.b.setTranslation({ x: x + k * .75, y: c.y, z: c.z }, true); p.b.setLinvel({ x: k * 3.5, y: 2, z: 0 }, true); p.zipT = .3; }
      else { p.b.setTranslation({ x, y: c.y, z: c.z }, true); p.b.setLinvel({ x: 0, y: v.y, z: kis(v.z, -2.5, 2.5) }, true); }
    }
  },
  itNesne(O, p) { let en = null, ed = 3.4; for (const o of O.oy) if (o !== p && o.canli && !o.gizli) { const d = Math.hypot(o.p.x - p.p.x, o.p.z - p.p.z); if (d < ed) { ed = d; en = o; } } if (!en || O.t < (this.bek[p.i] || 0)) return false; this.bek[p.i] = O.t + 4; O.olay('salla', [p.i, en.i]); return true; },
  olay(O, ad, d) {
    const m = this;
    if (ad === 'den') m.den = d;
    if (ad === 'salla') { m.sal[d[1]] = 1.2; if (O.sahne) { PK.ses('vur', .7); if (d[1] === O.ben) PK.UI.yazi('Kalasın sallanıyor!', -1, '#e2473a'); PK.UI.art(d[0], 'Salla!', '#ffd451'); } }
    if (ad === 'tur') { m.gec = d[1]; if (O.sahne) { PK.ses('puan', d[0] === O.ben ? 1 : .4); PK.UI.art(d[0], d[1][d[0]] + '/' + TUR, '#ffd451'); const p = O.oy[d[0]]; if (p && p.R) O.efekt.sac(p.R.x, p.R.y + .6, p.R.z, 16, [renkI(O, d[0]), '#ffffff', '#ffd451'], 1); } }
    if (ad === 'can') { m.can = d[1]; m.den[d[0]] = m.hz[d[0]] = 0; if (O.sahne) { const p = O.oy[d[0]]; if (p && p.R) O.efekt.sac(p.R.x, -3.6, p.R.z, 18, ['#bfeaff', '#ffffff'], 1.1); PK.ses('vur', d[0] === O.ben ? 1 : .35); if (d[0] === O.ben) { O.sarsil(.2); PK.UI.yazi(d[1][d[0]] ? d[1][d[0]] + ' canın kaldı!' : 'Canın bitti!', -1, '#e2473a'); } } }
  },
  hakem(O, dt) {
    const m = this, t = O.t;
    m.dT = (m.dT || 0) - dt; if (m.dT <= 0) { m.dT = .08; O.olay('den', m.den.map(v => +v.toFixed(2))); }
    for (const p of O.oy) {
      if (!p.canli || p.gizli) continue; const i = p.i;
      if (p.p.y < -2.6) { const c = m.can.slice(); c[i]--; O.olay('can', [i, c], true); if (c[i] > 0) O.dogur(p, 1.6, [serit(i, m.n), 1.4, m.gec[i] % 2 ? SON - 1.2 : BAS + 1.2, m.gec[i] % 2 ? 0 : PI]); else O.ele(p, 'dus'); continue; }
      const hedef = m.gec[i] % 2 ? BAS : SON;
      if (m.gec[i] < TUR && (hedef === SON ? p.p.z < SON - .4 : p.p.z > BAS + .4)) { const g = m.gec.slice(); g[i]++; O.olay('tur', [i, g], true); if (g[i] === TUR) m.ilk.push(i); }
    }
    const yaris = O.oy.filter(p => p.canli && m.gec[p.i] < TUR).length;
    if (!m.bitis && m.ilk.length) { m.bitis = t + 10; O.olay('yaz', [-1, 'Biri bitirdi! 10 saniye', '#e0a200']); }
    if (!yaris || (m.bitis && t > m.bitis) || t > m.sure) {
      const ileri = i => { const p = O.oy[i]; return m.gec[i] + (p.canli ? kis(((m.gec[i] % 2 ? p.p.z - SON : BAS - p.p.z)) / (BAS - SON), 0, .99) : 0); };
      O.bitti = PK.sirala(O.oy.map(p => p.i), i => { const k = m.ilk.indexOf(i); return k >= 0 ? 100 - k : (O.oy[i].canli ? 10 : 0) + ileri(i); });
    }
  },
  deger(O, p) { return this.can[p.i] > 0 ? this.gec[p.i] + '/' + TUR + ' ' + '♥'.repeat(this.can[p.i]) : 'elendi'; },
  bot(O, p, dt) {
    const m = this, z = p.z, i = p.i, x = serit(i, m.n), geri = m.gec[i] % 2;
    if (m.gec[i] >= TUR) { B.dur(p); return; }
    if (B.karar(p, dt, .09 + (1 - z.bec) * .2)) z.duz = Math.abs(m.den[i]) > .12 ? Math.sign(m.den[i]) * Math.min(1, Math.abs(m.den[i]) * 1.8 + Math.max(0, m.hz[i] * Math.sign(m.den[i])) * .5) : 0;
    const ust = Math.abs(p.p.z) < (BAS - SON) / 2 - .1;
    if (!ust) { if (Math.abs(p.p.x - x) > .08) { p.gir.x = kis((x - p.p.x) * 2, -1, 1); p.gir.z = 0; } else { p.gir.x = 0; p.gir.z = geri ? 1 : -1; } return; }
    p.gir.x = z.duz || 0; const hiz = Math.abs(m.den[i]) > .55 ? .25 : .5 + z.bec * .4; p.gir.z = (geri ? 1 : -1) * hiz;
    if (O.sans() < dt * .3) B.it(p);
  },
  hudKur(hud, S, el) { const k = el('div', 'denge', null, hud); el('i', '', null, k); el('b', '', 'A', k); el('s', '', 'D', k); },
  hudKare(O, dt, hud) { const k = hud.querySelector('.denge'); if (!k) return; const v = (O.mod.den || [])[O.ben] || 0; k.classList.toggle('yok', !v); k.classList.toggle('tehlike', Math.abs(v) > .6); k.classList.toggle('sol', v < -.25); k.classList.toggle('sag', v > .25); k.firstChild.style.left = 50 + v * 46 + '%'; },
  kadraj(O) { const n = O.mod.n || 4, x = serit(n - 1, n) + 1; return [[-x, 0, BAS + 1], [x, 0, BAS + 1], [-x, 0, SON - 1], [x, 0, SON - 1]]; }
});
})(typeof window !== 'undefined' ? window : globalThis);
