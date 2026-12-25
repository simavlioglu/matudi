/* FIÇICI: biri tepeden fıçı yuvarlar, diğerleri tepeye tırmanır; sırayla */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, E = PK.eul, C = PK.dekor, kis = PK.kis, PI = Math.PI;
const W = 6, UST = -8, ALT = 9, EG = .2, TL = 20, FN = 16, R = .62;
const yuk = z => (ALT - kis(z, UST, ALT)) * Math.tan(EG), TEPE = yuk(UST);
const FZ = UST - 2.6, FY = TEPE + .9;
const renkI = (O, i) => { const b = O.kadro && O.kadro[i]; return PK.RENK[b && b.renk != null ? b.renk : i]; };
function fici(c, x, y, r, a) { const Q = PK.ciz; Q.y(c, x, y, r, '#b9804f'); c.save(); c.translate(x, y); c.rotate(a); Q.k(c, -r, -3, r * 2, 6, 3, '#6a4a32'); Q.k(c, -3, -r, 6, r * 2, 3, '#6a4a32'); c.restore(); Q.y(c, x, y, r * .25, '#e9c08a'); }

PK.oyun({
  id: 'fici', ad: 'Fıçıcı', alt: 'Biri fıçı yuvarlar, diğerleri tepeye tırmanır', renk: '#a8682f', renk2: '#ffd451', sure: 90, ortam: 'ciftlik', muzik: 262, tozRenk: '#f0dcb8', tuslar: [['WASD', 'Tırman / gez'], ['Boşluk', 'Fıçıdan atla'], ['Sol tık / E', 'Fıçıcıysan yuvarla']],
  kamera: { yon: [0, 1.05, 1], min: 18, max: 28, fov: 44, h: [0, 1.2, -1], mer: .2 },
  kurallar: [
    { b: 'Tepeye tırman', y: 'Fıçıların üstünden atla. Çizgiye varan 3 puan alır.', ciz(c, w, h, t) { const Q = PK.ciz, u = Q.don(t, 2), x = w * (.15 + u * .6), y = h * (.85 - u * .45); c.strokeStyle = '#c9a06c'; c.lineWidth = 12; c.beginPath(); c.moveTo(0, h * .95); c.lineTo(w, h * .3); c.stroke(); fici(c, w * (.9 - u * .8), h * (.3 + u * .55), 18, -t * 6); Q.ayi(c, x, y - (u > .35 && u < .65 ? Math.sin((u - .35) / .3 * PI) * 40 : 0), .9, '#3aa0ff', 'kos', t); } },
    { b: 'Fıçıcı sensen', y: 'A ve D ile gez, sol tıkla yuvarla. Her devirdiğin 1 puan.', ciz(c, w, h, t) { const Q = PK.ciz, u = Q.don(t, 1.5); Q.k(c, w * .25, h * .45, w * .5, 12, 5, '#8a5a3a'); Q.ayi(c, w * .5 + Math.sin(t * 2) * 40, h * .45, .9, '#ff6b57', 'kos', t); fici(c, w * .5, h * (.55 + u * .35), 17, u * 8); } },
    { b: 'Sırayla', y: 'Herkes bir kez fıçıcı olur. En çok puan kazanır.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8; ['#ff6b57', '#3aa0ff', '#4cc970'].forEach((k, i) => Q.ayi(c, w * (.22 + i * .28), y, .85, k, Math.floor(t) % 3 === i ? 'sevin' : 'dur', t)); fici(c, w * (.22 + (Math.floor(t) % 3) * .28), h * .2, 15, t * 3); } }
  ],
  dogum(O, i, n) { return [(i - (n - 1) / 2) * Math.min(1.5, 10 / n), 0, ALT + 1.2, PI]; },
  kur(O) {
    const m = this, s = O.parca('sabit'), Rp = G.RAPIER, n = m.n = O.n || 4; O.tutYok = true;
    m.puan = Array(n).fill(0); m.k = -1; m.fc = -1; m.bek = 0; m.tur = n <= 2 ? 4 : Math.min(n, 5); m.sure = 3 + m.tur * TL;
    const L = (ALT - UST) / Math.cos(EG), zo = (ALT + UST) / 2, yo = TEPE / 2, q = E(EG, 0, 0);
    s._c(Rp.ColliderDesc.cuboid(W, .4, L / 2), { p: [0, yo - .4 * Math.cos(EG), zo - .4 * Math.sin(EG)], q, surt: .9 });
    s._c(Rp.ColliderDesc.cuboid(W, .5, 1.6), { p: [0, -.5, ALT + 1.5] });
    s._c(Rp.ColliderDesc.cuboid(W, .4, .7), { p: [0, TEPE - .4, UST - .7] });
    s._c(Rp.ColliderDesc.cuboid(W, .4, .9), { p: [0, FY - .4, FZ] });
    for (const k of [-1, 1]) s._c(Rp.ColliderDesc.cuboid(.25, 5, 13), { p: [k * (W + .25), 4, -1] });
    s._c(Rp.ColliderDesc.cuboid(W, 2, .2), { p: [0, 1.5, ALT + 3.2] });
    m.siper = [[-3, 4], [2.6, 1], [-1.4, -2.4], [3.6, -5]];
    for (const [x, z] of m.siper) s._c(Rp.ColliderDesc.cuboid(.7, .55, .35), { p: [x, yuk(z) + .3, z] });
    if (s.y) this.dekor(O, s.y, L, zo, yo, q); s.bitir();
    m.f = []; for (let i = 0; i < FN; i++) { const b = O.nesne([(i - 8) * 1.5, -30, 0]); b.sil([R, R], 1.5, '#b9804f', { q: E(0, 0, PI / 2), agir: 32, surt: .8, sek: .15, seg: 18, r: .18 }); if (b.y) for (const k of [-.45, .45]) b.y.sil([R + .025, R + .025], .12, '#6a4a32', { p: [k, 0, 0], q: E(0, 0, PI / 2), seg: 18, r: .03 }); b.bitir(); b.goster(false); m.f.push(b); }
  },
  dekor(O, y, L, zo, yo, q) {
    const r = PK.zar(71);
    y.kutu([W * 2, .8, L], '#d9b074', { p: [0, yo - .4 * Math.cos(EG), zo - .4 * Math.sin(EG)], q, r: .1, alt: .2, pz: .95 });
    for (let z = ALT - 1; z > UST; z -= 1.6) y.kutu([W * 2 - .2, .03, .12], '#c39a5e', { p: [0, yuk(z) + .015, z], q, r: .01 });
    y.kutu([W * 2, 1, 3.2], '#8fce62', { p: [0, -.5, ALT + 1.5], r: .2, pz: .95 }); y.kutu([W * 2, TEPE + .8, 1.4], '#c39a74', { p: [0, TEPE / 2 - .4, UST - .7], r: .1, alt: .4 });
    y.kutu([W * 2, .06, .3], '#ff6b57', { p: [0, TEPE + .03, UST - .2], r: .02 }); for (let i = 0; i < 12; i++) y.kutu([W / 6, .02, .3], i % 2 ? '#ffffff' : '#23304a', { p: [-W + W / 12 + i * W / 6, TEPE + .04, UST - .55], r: .004 });
    y.kutu([W * 2 + .6, FY + 3, 1.8], '#8a5a3a', { p: [0, FY / 2 - 1.5 - .2, FZ], r: .2, alt: .5 }); y.kutu([W * 2 + .8, .2, 2], '#fff3e0', { p: [0, FY - .1, FZ], r: .08 });
    for (const [x, z] of this.siper) { y.kutu([1.4, 1.1, .7], '#efc65c', { p: [x, yuk(z) + .3, z], r: .22, pz: .95 }); y.kutu([1.46, .12, .74], '#d9a944', { p: [x, yuk(z) + .3, z], r: .04 }); }
    for (const k of [-1, 1]) { for (let z = ALT + 2.5; z > UST - 2; z -= 1.8) { const yy = z > ALT ? 0 : z < UST ? TEPE : yuk(z); y.sil([.12, .14], 1.2, '#fff2df', { p: [k * (W + .3), yy + .4, z], seg: 9, r: .05 }); y.kure(.15, '#ff6b57', { p: [k * (W + .3), yy + 1.05, z], seg: 9 }); } y.kutu([1.4, 6, L + 6], '#86c65c', { p: [k * (W + 1.4), -3, -1], r: .4, alt: .5 }); C.agac(y, [k * (W + 3.6), -2, 5], .9, r, '#ff9fc0'); C.agac(y, [k * (W + 3.4), 0, -5], 1, r, '#ffb3cc'); for (let i = 0; i < 3; i++) y.sil([.55, .55], 1.1, '#b9804f', { p: [k * (W - 1.2 - i * 1.3), FY + .55, FZ - .4], seg: 16, r: .14 }); }
    C.ip(y, [-W, FY + 3.2, FZ - .8], [W, FY + 3.2, FZ - .8], 22, PK.RENK, .8);
    for (const k of [-1, 1]) y.sil([.12, .16], 3.4, '#8a5a3a', { p: [k * W, FY + 1.6, FZ - .8], seg: 10 });
  },
  adim(O) {
    const m = this; if (m.fc < 0) return; const p = O.oy[m.fc]; if (!p || p.uzak || p.gizli) return;
    const c = p.b.translation(), v = p.b.linvel(); if (Math.abs(c.z - FZ) > .02) p.b.setTranslation({ x: c.x, y: c.y, z: FZ }, true); p.b.setLinvel({ x: v.x, y: v.y, z: 0 }, true);
  },
  itNesne(O, p) {
    const m = this; if (p.i !== m.fc) return false; if (O.t < m.bek) return true;
    const k = m.f.findIndex(b => !b.var); if (k < 0) return true; m.bek = O.t + .85; const b = m.f[k], x = kis(p.p.x, -W + .9, W - .9);
    O.olay('fc', [k, 1], true); b.isinla(x, TEPE + R + .5, UST + .1); b.b.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true); b.b.setLinvel({ x: (O.sans() - .5) * 1.2, y: 0, z: 3.5 + O.sans() * 2 }, true); b.b.setAngvel({ x: 6, y: 0, z: 0 }, true); b.vurdu = {}; return true;
  },
  olay(O, ad, d) {
    const m = this;
    if (ad === 'fc') { const b = m.f[d[0]]; if (b.var !== !!d[1]) b.goster(!!d[1]); if (d[1] && O.sahne) PK.ses('vur', .25); }
    if (ad === 'puan') { m.puan = d[1]; if (O.sahne) { PK.ses(d[3] ? 'tac' : 'puan', d[0] === O.ben ? 1 : .35); PK.UI.art(d[0], '+' + d[2], '#ffd451'); if (d[3]) { const p = O.oy[d[0]]; if (p && p.R) O.efekt.sac(p.R.x, p.R.y + 1, p.R.z, 24, [renkI(O, d[0]), '#ffd451', '#ffffff'], 1.2); } } }
    if (ad === 'sira') { m.fc = d[0]; if (O.sahne) { PK.ses('tac', .6); PK.UI.yazi(d[0] === O.ben ? 'Fıçıcı sensin!' : 'Fıçıcı: ' + (O.kadro ? O.kadro[d[0]].ad : 'rakip'), -1, renkI(O, d[0])); } }
  },
  puanVer(O, i, v, tepe) { const a = this.puan.slice(); a[i] += v; O.olay('puan', [i, a, v, tepe ? 1 : 0], true); },
  hakem(O, dt) {
    const m = this, t = O.t, k = t < 3 ? -1 : Math.min(m.tur - 1, Math.floor((t - 3) / TL));
    if (k > m.k) {
      m.k = k; const eski = m.fc; O.olay('sira', [k % O.oy.length], true);
      m.f.forEach((b, j) => { if (b.var) { O.olay('fc', [j, 0], true); b.isinla(j * 1.5, -30, 0); } });
      for (const p of O.oy) if (p.i === m.fc) O.isinla(p, 0, FY + .1, FZ, 0); else O.isinla(p, ...m.dogum(O, p.i, O.oy.length));
    }
    m.f.forEach((b, j) => {
      if (!b.var) return; const v = b.b.linvel();
      if (b.p.z > ALT + 2.4 || b.p.y < -3) { O.olay('fc', [j, 0], true); b.isinla(j * 1.5, -30, 0); return; }
      if (v.z < 2 && b.p.z < ALT) b.b.setLinvel({ x: v.x, y: v.y, z: 2 }, true);
      for (const p of O.oy) if (p.i !== m.fc && !p.gizli && p.durum < D.BAYGIN && !(b.vurdu && b.vurdu[p.i] > t)) if (Math.abs(p.p.z - b.p.z) < R + .4 && Math.abs(p.p.x - b.p.x) < 1.05 && p.p.y - b.p.y < .9 && p.p.y - b.p.y > -1) { b.vurdu = b.vurdu || {}; b.vurdu[p.i] = t + 1.5; O.darbe(p, v.x * .5, 4, Math.max(4, v.z * .9), 2); if (m.fc >= 0) m.puanVer(O, m.fc, 1); }
    });
    for (const p of O.oy) {
      if (p.p.y < -3) { if (p.i === m.fc) O.isinla(p, 0, FY + .1, FZ, 0); else O.isinla(p, ...m.dogum(O, p.i, O.oy.length)); continue; }
      if (p.i !== m.fc && k >= 0 && p.p.z < UST - .15 && p.p.y > TEPE) { m.puanVer(O, p.i, 3, true); O.isinla(p, ...m.dogum(O, p.i, O.oy.length)); }
    }
    if (t > m.sure) O.bitti = PK.sirala(O.oy.map(p => p.i), i => m.puan[i]);
  },
  kalan(O) { return this.sure - O.t; },
  deger(O, p) { return this.puan[p.i] + (p.i === this.fc ? ' · fıçıcı' : ''); },
  bot(O, p, dt) {
    const m = this, z = p.z;
    if (p.i === m.fc) {
      if (B.karar(p, dt, .6)) { const L = O.oy.filter(o => o !== p && o.p.z > UST); z.av = L[Math.floor(O.sans() * L.length)] || null; }
      const x = z.av ? kis(z.av.p.x + Math.sin(O.t * 2 + p.i) * (1.4 - z.bec), -W + .9, W - .9) : 0; p.gir.x = kis((x - p.p.x) * .9, -1, 1); p.gir.z = 0;
      if (O.sans() < dt * 2.4) B.it(p); return;
    }
    let teh = null, td = 9; for (const b of m.f) { if (!b.var) continue; const dz = p.p.z - b.p.z; if (dz > -.3 && dz < 4 && Math.abs(b.p.x - p.p.x) < 1.25 && dz < td) { td = dz; teh = b; } }
    let x = kis((p.i - (O.oy.length - 1) / 2) * 1.6 + Math.sin(O.t * .6 + p.i * 2) * 2, -W + 1, W - 1);
    for (const [sx, sz] of m.siper) { const dz = p.p.z - sz; if (dz > .2 && dz < 1.6 && Math.abs(p.p.x - sx) < 1.2) x = sx + (p.p.x < sx ? -1.5 : 1.5); }
    B.git(p, x, p.p.z - 1.6, 1, O);
    if (teh && p.yerde) { const v = teh.b.linvel().z, gec = td / Math.max(3, v + 3); if (gec < .2 + (1 - z.bec) * .22 && O.sans() < .5 + z.bec * .5) B.zip(p); }
  },
  kadraj() { return [[-W, 0, ALT + 2], [W, 0, ALT + 2], [-W, TEPE + 1, FZ], [W, TEPE + 1, FZ]]; }
});
})(typeof window !== 'undefined' ? window : globalThis);
