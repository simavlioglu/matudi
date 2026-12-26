/* 13 · UYUYAN DEV: dev horlarken koş, gözünü açınca don */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, E = PK.eul, C = PK.dekor, kis = PK.kis, lerp = PK.lerp, PI = Math.PI;
const W = 9.4, BASZ = 9.4, BITZ = -7.6, DZ = -12.4;
const YASTIK = [[-4.8, 4.6, '#ff9fb4'], [3.2, 3.2, '#8fd0f5'], [-1.4, .4, '#ffd36b'], [6.2, -1.6, '#b9a3f5'], [-6.2, -3.6, '#8fe0b8'], [1.6, -4.8, '#ff9fb4'], [7, 5.4, '#ffd36b']];
const basX = (i, n) => (i - (n - 1) / 2) * Math.min(1.7, (W * 2 - 2) / n);
function gecis(O, m, faz) {
  const sure = faz === 'uyku' ? .6 + O.sans() * 1.3 : faz === 'kipir' ? (O.sans() < .3 ? .55 : .85) : 1.4 + O.sans() * 1.2;
  m.faz = faz; m.fazB = O.t; m.fazS = O.t + sure; m.no = (m.no || 0) + 1; O.olay('dev', [faz], true);
}
PK.oyun({
  id: 'dev', ad: 'Uyuyan Dev', alt: 'Horlarken koş, bakarken don', renk: '#7b6fe0', renk2: '#c7bfff', sure: 75, ortam: 'aksam', muzik: 233, tozRenk: '#eaf6d8', etiketY: .6, tuslar: [['Sol tık / E', 'İt'], ['Boşluk', 'Zıpla']],
  kamera: { yon: [0, .9, 1], min: 14, max: 28, fov: 42, h: [0, .6, -1] },
  kurallar: [
    { b: 'Horlarken koş', y: 'Dev uyurken deve doğru koş.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8; Q.zemin(c, w, h, y, '#7cbf66', '#8d6a58'); dev(c, w * .76, y, 0, t); Q.ayi(c, w * (.1 + Q.don(t, 2) * .36), y, .95, '#3aa0ff', 'kos', t); } },
    { b: 'Göz açılınca don', y: 'Dev bakarken kıpırdayan en başa döner.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8; Q.zemin(c, w, h, y, '#7cbf66', '#8d6a58'); dev(c, w * .76, y, 1, t); Q.ayi(c, w * .18, y, .95, '#4cc970', 'dur', 0); Q.ayi(c, w * .42, y, .95, '#ff6b57', 'kos', t); if (Q.don(t, 1.2) > .5) Q.yazi(c, '!', w * .42, h * .3, 46, '#fff', '#c8362e'); } },
    { b: 'En çok varan kazanır', y: 'Her varış +1 puan, ama devi de uyandırır.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8; Q.zemin(c, w, h, y, '#7cbf66', '#8d6a58'); dev(c, w * .76, y, 0, t); Q.ayi(c, w * .48, y, 1.05, '#ffc531', 'sevin', t); Q.yazi(c, '+1', w * .36, h * .3 + Math.sin(t * 5) * 4, 40, '#fff', '#4b3fb0'); } }
  ],
  dogum(O, i, n) { return [basX(i, n), 0, BASZ, PI]; },
  kur(O) {
    const m = this, s = O.parca('sabit'), R = G.RAPIER; m.faz = 'uyku'; m.fazB = 0; m.fazS = 0; m.no = 0; m.ft = 0; m.goz = 0; m.horT = 1; m.yT = 0;
    s._c(R.ColliderDesc.cuboid(W, .5, 11.5), { p: [0, -.5, .2] });
    [[-W - .3, .2, .3, 11.5], [W + .3, .2, .3, 11.5], [0, 11.9, W + .6, .3], [0, -9.6, W + .6, .3]].forEach(q => s._c(R.ColliderDesc.cuboid(q[2], 1.6, q[3]), { p: [q[0], 1.6, q[1]] }));
    YASTIK.forEach(([x, z]) => s._c(R.ColliderDesc.cuboid(.95, .42, .45), { p: [x, .42, z] }));
    if (s.y) this.dekor(O, s.y); s.bitir();
  },
  dekor(O, y) {
    const r = PK.zar(57), m = this;
    y.kutu([W * 2 + 1.2, .5, 23.4], '#79bd62', { p: [0, -.25, .2], r: .22, alt: 0, pz: .95 });
    for (let i = 0; i < 6; i++) y.kutu([W * 2 + .2, .012, 1.8], '#86c96d', { p: [0, .002, -7 + i * 3.4], r: .004, alt: 0, pz: .95 });
    y.donel([[W * .4, -8], [W * .8, -5.6], [W * 1.1, -2.6], [W * 1.2, -.5], [0, -.5]], '#9a7565', { seg: 30, s: [.95, 1, 1.45], p: [0, 0, -.4], pz: 1, alt: .5 });
    /* çizgiler: başlangıç beyaz, varış yıldızlı */
    for (let i = 0; i < 20; i++) { const x = -W + .36 + i * .72; y.kutu([.72, .03, .36], i % 2 ? '#fff6e6' : '#ffffff', { p: [x, .012, BASZ - 1], r: .01, alt: 0 }); for (let k = 0; k < 2; k++) y.kutu([.72, .03, .36], (i + k) % 2 ? '#ffd451' : '#6b5ac8', { p: [x, .012, BITZ - .18 + k * .36], r: .01, alt: 0 }); }
    YASTIK.forEach(([x, z, c]) => { y.kutu([1.9, .84, .9], c, { p: [x, .42, z], r: .4, alt: .3, pz: .98 }); y.kutu([1.5, .12, .6], '#fff6ee', { p: [x, .84, z], r: .06, pz: .98 }); for (const k of [-1, 1]) y.kure(.14, '#fff6ee', { p: [x + k * .98, .42, z], seg: 9, seg2: 7 }); });
    for (let i = 0; i < 90; i++) { const x = (r() - .5) * W * 1.95, z = -7 + r() * 18; if (YASTIK.some(q => Math.abs(x - q[0]) < 1.2 && Math.abs(z - q[1]) < .8)) continue; if (r() < .4) C.cicek(y, [x, 0, z], .6, r.sec(['#fff', '#ff8ac2', '#ffd451', '#b57bff'])); else C.ot(y, [x, 0, z], .6, r, '#5fa54a'); }
    for (let z = -8.6; z < 11; z += 2.4) for (const k of [-1, 1]) C.fener(y, [k * (W + .45), 0, z], .9);
    for (const k of [-1, 1]) { C.agac(y, [k * 11.8, -.4, -9], 1.2, r, '#5fae86'); C.agac(y, [k * 11.6, -.4, 2], .85, r, '#76bd6f'); C.cam(y, [k * 12, -.4, -3.5], 1.1, r); C.cam(y, [k * 7.6, -.3, -15], 1.5, r); C.mantar(y, [k * 8.4, 0, -8.8], 1.5, k < 0 ? '#ef6a55' : '#ffb13d'); }
    /* devin arkasındaki koca yastık ve yorgan */
    y.kutu([13, 4.6, 1.4], '#f4eefc', { p: [0, 2.1, DZ - 2.4], r: .65, pz: .98, alt: .35 }); y.kutu([11.4, .9, 4.4], '#86c65c', { p: [0, -.3, DZ - .6], r: .3 });
    const BODY = '#8f86d8', ACIK = '#c9c2f5';
    y.kure(2.7, BODY, { p: [0, 1.5, DZ - .3], s: [1.35, .95, .8], seg: 34, seg2: 24, pz: 1 }); y.kure(1.75, ACIK, { p: [0, 1.25, DZ + .95], s: [1.35, .95, .65], seg: 28, seg2: 20, pz: 1 });
    for (const k of [-1, 1]) { y.kure(1, BODY, { p: [k * 3.5, .75, DZ + 1.2], s: [.9, .8, 1.35], seg: 22, seg2: 16, pz: 1 }); for (let i = 0; i < 3; i++) y.kure(.3, ACIK, { p: [k * 3.5 + (i - 1) * .48, .55, DZ + 2.45], seg: 12, seg2: 9, pz: 1 }); }
    /* baş: ayrı gövde, nefesle iner kalkar */
    const bas = m.bas = new T.Group(); bas.position.set(0, 4.5, DZ + .5); O.sahne.add(bas);
    const h = new PK.Yapi(); h.kure(1.85, BODY, { s: [1.12, 1, .95], seg: 34, seg2: 26, pz: 1 }); h.kure(1.05, ACIK, { p: [0, -.55, 1.1], s: [1.25, .82, .8], seg: 26, seg2: 18, pz: 1 }); h.kure(.34, '#e88fae', { p: [0, -.15, 2.02], s: [1.25, .9, .9], seg: 18, seg2: 14, pz: .5 });
    for (const k of [-1, 1]) { h.kure(.62, BODY, { p: [k * 2.05, .35, 0], s: [1, 1.15, .5], seg: 20, seg2: 14, pz: 1 }); h.kure(.34, '#e8a6c4', { p: [k * 2.08, .35, .28], s: [1, 1.15, .4], seg: 14, seg2: 10, pz: 1 }); h.kure(.3, '#f0a9c6', { p: [k * 1.3, -.35, 1.5], s: [1.2, .7, .4], seg: 14, seg2: 10, pz: 1 }); }
    /* gece takkesi */
    h.donel([[1.5, 0], [1.3, .55], [.85, 1.25], [.4, 1.8], [0, 1.95]], '#ef6a7a', { p: [0, 1.15, -.1], q: E(-.1, 0, -.22), seg: 30, pz: .95 }); h.donel([[1.56, -.18], [1.66, 0], [1.56, .2], [1.4, .1]], '#fff3e6', { p: [0, 1.2, -.1], q: E(-.1, 0, -.22), seg: 30, pz: 1 }); h.kure(.42, '#fff3e6', { p: [.55, 3.15, -.28], seg: 18, seg2: 14, pz: 1 });
    bas.add(h.mesh());
    /* kapalı göz kapakları / açık gözler */
    const kap = m.kap = new PK.Yapi(); for (const k of [-1, 1]) kap.halka(.34, .07, '#3c3468', { p: [k * .7, .42, 1.74], q: E(0, 0, PI), yay: PI, pz: .5 }); m.kapali = kap.mesh({ golge: false }); bas.add(m.kapali);
    m.gozler = [-1, 1].map(k => { const g = new T.Group(); g.position.set(k * .7, .42, 1.62); const a = new PK.Yapi(); a.kure(.46, '#fffdf4', { s: [1, 1, .55], seg: 22, seg2: 16, pz: .3, alt: 0 }); a.kure(.22, '#2b2450', { p: [0, -.04, .24], s: [1, 1, .5], seg: 16, seg2: 12, pz: .2 }); a.kure(.07, '#ffffff', { p: [.08, .06, .34], seg: 8, seg2: 6, isi: .6 }); a.kutu([.8, .14, .16], '#3c3468', { p: [0, .52, .15], q: E(0, 0, k * .28), r: .06 }); g.add(a.mesh({ golge: false })); g.visible = false; bas.add(g); return g; });
    const ag = new PK.Yapi(); ag.halka(.24, .09, '#6c4a86', { pz: .5 }); ag.kure(.2, '#4a2f62', { s: [1, 1, .25], pz: .5 }); m.agiz = ag.mesh({ golge: false }); m.agiz.position.set(0, -.92, 1.86); bas.add(m.agiz);
    m.zz = [0, 1, 2].map(() => { const z = new PK.Yapi(); z.kutu([.7, .16, .14], '#ffffff', { p: [0, .32, 0], r: .06, isi: .5 }); z.kutu([.9, .16, .14], '#ffffff', { q: E(0, 0, .72), r: .06, isi: .5 }); z.kutu([.7, .16, .14], '#ffffff', { p: [0, -.32, 0], r: .06, isi: .5 }); const q = z.mesh({ golge: false }); O.sahne.add(q); return q; });
  },
  olay(O, ad, d) {
    const m = this;
    if (ad === 'say') { d.forEach((v, i) => { if (O.oy[i]) O.oy[i].vn = v; }); return; }
    if (ad === 'dev') { m.faz = d[0]; if (O.sahne && O.t > .1) { if (d[0] === 'kipir') PK.ses('uyan', .9); if (d[0] === 'bak') PK.ses('don', 1); } return; }
    const p = O.oy[d[0]]; if (!p || !O.sahne) return;
    if (ad === 'gordu') { O.efekt.sac(d[1], 1.2, d[2], 12, ['#ffffff', '#c7bfff'], .9); if (d[0] === O.ben) { PK.UI.yazi('Gördü! Başa dön', -1, '#e2473a'); PK.ses('dus', .8); } }
    if (ad === 'vardi') { O.efekt.sac(d[1], 1.4, BITZ, 16, ['#ffd451', '#fff3c4', '#ff8ac2'], 1); PK.ses('puan', d[0] === O.ben ? 1 : .35); PK.UI.art(d[0], '+1', '#ffd451'); if (d[0] === O.ben) PK.UI.yazi('Vardın! +1', -1, '#4b3fb0'); }
  },
  hakem(O, dt) {
    const m = this, t = O.t, n = O.oy.length;
    if (!m.fazS) { m.fazS = 1.8; }
    if (t >= m.fazS) gecis(O, m, m.faz === 'uyku' ? 'kipir' : m.faz === 'kipir' ? 'bak' : 'uyku');
    for (const p of O.oy) {
      if (p.vn == null) p.vn = 0; if (p.gizli) continue;
      if (p.p.y < -3) { O.isinla(p, basX(p.i, n), 0, BASZ, PI); continue; }
      if (m.faz === 'bak' && t > m.fazB + .38 && p.yk !== m.no && (Math.hypot(p.v.x, p.v.z) > 1 || p.v.y > 2.5)) { p.yk = m.no; O.olay('gordu', [p.i, +p.p.x.toFixed(1), +p.p.z.toFixed(1)], true); O.isinla(p, basX(p.i, n), 0, BASZ, PI); continue; }
      if (p.p.z < BITZ) { p.vn++; O.olay('vardi', [p.i, +p.p.x.toFixed(1)], true); O.isinla(p, basX(p.i, n), 0, BASZ, PI); m.yT = 0; if (m.faz === 'uyku') m.fazS = Math.min(m.fazS, t + .15 + O.sans() * .35); }
    }
    m.yT -= dt; if (m.yT < 0) { m.yT = .5; O.olay('say', O.oy.map(p => p.vn || 0)); }
    if (t > m.sure) O.bitti = PK.sirala(O.oy.map(p => p.i), i => (O.oy[i].vn || 0) * 1000 + Math.round((BASZ - O.oy[i].p.z) * 10));
  },
  deger(O, p, son) { const v = p.vn || 0; return son ? v + ' kez vardı' : v; },
  bot(O, p, dt) {
    const m = this, z = p.z;
    if (z.no !== m.no) { z.no = m.no; if (m.faz === 'kipir') z.durZ = O.t + (O.sans() < .26 - z.bec * .18 ? 1.75 + O.sans() * .5 : .1 + O.sans() * .9); if (m.faz === 'uyku') z.basZ = O.t + .1 + O.sans() * (.9 - z.bec * .6); }
    const dur = (m.faz !== 'uyku' && O.t >= (z.durZ || 0)) || (m.faz === 'uyku' && O.t < (z.basZ || 0));
    if (dur) { B.dur(p); return; }
    if (z.hx == null || B.karar(p, dt, 1.6)) z.hx = (O.sans() - .5) * W * 1.5;
    let x = z.hx, hz = Math.max(BITZ - 1.5, p.p.z - 3);
    /* önündeki yastığın yanından dolaş */
    for (const q of YASTIK) if (p.p.z - q[1] > 0 && p.p.z - q[1] < 2 && Math.abs(p.p.x - q[0]) < 1.45) { x = q[0] + (p.p.x < q[0] ? -1.9 : 1.9); if (Math.abs(x) > W - .6) x = q[0] - Math.sign(x) * 1.9; hz = p.p.z - .5; break; }
    B.git(p, x, hz, .82 + z.bec * .18, O);
    const o = B.yakin(O, p); if (o && z.yd < 1.3 && O.sans() < dt * .25) { p.yaw = Math.atan2(o.p.x - p.p.x, o.p.z - p.p.z); B.it(p); }
  },
  kare(O, dt) {
    const m = this; if (!O.sahne || !m.bas) return; m.ft += dt;
    const faz = m.faz, uyku = faz === 'uyku', hedef = faz === 'bak' ? 1 : faz === 'kipir' ? .22 + Math.max(0, Math.sin(m.ft * 22)) * .2 : 0;
    m.goz = lerp(m.goz, hedef, Math.min(1, dt * 14));
    m.gozler.forEach(g => { g.visible = m.goz > .06; g.scale.y = Math.max(.05, m.goz); }); m.kapali.visible = m.goz <= .06;
    const nefes = uyku ? Math.sin(m.ft * 2.4) : 0;
    m.bas.position.y = 4.5 + nefes * .16 + (faz === 'bak' ? .35 : 0); m.bas.rotation.z = lerp(m.bas.rotation.z, uyku ? .12 : 0, Math.min(1, dt * 6)); m.bas.rotation.x = lerp(m.bas.rotation.x, faz === 'bak' ? .2 : 0, Math.min(1, dt * 6));
    const a = uyku ? .8 + Math.max(0, nefes) * .5 : faz === 'bak' ? .75 : .5; m.agiz.scale.set(a, faz === 'bak' ? a * .45 : a, 1);
    m.zz.forEach((q, i) => { const u = (m.ft * .42 + i / 3) % 1; q.visible = uyku; q.position.set(2.3 + u * 2.4 + Math.sin(u * 7) * .3, 5 + u * 3.2, DZ + 2); q.scale.setScalar(.35 + u * .75); q.rotation.z = Math.sin(u * 5) * .25; });
    if (uyku && PK.ST.faz === 'oyun' && !O.dur) { m.horT -= dt; if (m.horT < 0) { m.horT = 2.6; PK.ses('horul', .8); } }
  },
  hudKare(O, dt, hud) {
    let e = hud.querySelector('.devd'); if (!e) { e = document.createElement('div'); e.className = 'devd'; hud.appendChild(e); }
    const faz = O.mod.faz; if (e.dataset.f !== faz) { e.dataset.f = faz; e.textContent = faz === 'uyku' ? 'Horluyor, koş!' : faz === 'kipir' ? 'Uyanıyor...' : 'DON!'; }
  },
  kadraj() { return [[0, 3, DZ + 2], [0, 0, BITZ - 1]]; }
});
function dev(c, x, y, acik, t) {
  const Q = PK.ciz, n = acik ? 0 : Math.sin(t * 2.4) * 2;
  Q.y(c, x, y - 30, 34, '#8f86d8'); Q.y(c, x - 30, y - 80 - n, 11, '#8f86d8'); Q.y(c, x + 30, y - 80 - n, 11, '#8f86d8'); Q.y(c, x, y - 66 - n, 31, '#8f86d8'); Q.y(c, x, y - 55 - n, 16, '#c9c2f5'); Q.y(c, x, y - 61 - n, 6, '#e88fae');
  c.beginPath(); c.moveTo(x - 27, y - 84 - n); c.quadraticCurveTo(x, y - 128 - n, x + 34, y - 108 - n); c.lineTo(x + 26, y - 84 - n); c.closePath(); c.fillStyle = '#ef6a7a'; c.fill(); Q.y(c, x + 34, y - 108 - n, 7, '#fff3e6');
  for (const k of [-1, 1]) { if (acik) { Q.y(c, x + k * 12, y - 72, 8, '#fffdf4'); Q.y(c, x + k * 12, y - 71, 4, '#2b2450'); } else { c.beginPath(); c.arc(x + k * 12, y - 73 - n, 6, .15, Math.PI - .15); c.lineWidth = 3; c.strokeStyle = '#3c3468'; c.stroke(); } }
  if (!acik) Q.yazi(c, 'z', x + 42 + Math.sin(t * 3) * 3, y - 96 - (t * 14 % 20), 26, '#fff', '#4b3fb0');
}
})(typeof window !== 'undefined' ? window : globalThis);
