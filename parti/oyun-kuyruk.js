/* 12 · KUYRUK KAPMACA: şeker çayırında kuyruk yarışı */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, E = PK.eul, C = PK.dekor, kis = PK.kis, W = 8.6, H = 6.4, PI = Math.PI;
const BAS = .42, ARA = .25, KUTUK = [[-3.6, -2.2], [3.6, -2.2], [-3.6, 2.4], [3.6, 2.4], [0, 0]];
const renk = (b, i) => PK.RENK[b && b.renk != null ? b.renk : b && b.renkS != null ? b.renkS : i % PK.RENK.length];
const boy = p => p.kl == null ? 1 : p.kl, gor = n => Math.min(30, n ? 1 + n * 2 : 0);
/* iz: oyuncunun geçtiği noktalar; kuyruk bu yolun üstünde durur */
function iz(L, x, y, z, arka) {
  if (!L.length || Math.hypot(x - L[0][0], z - L[0][2]) > 2.5) { L.length = 0; for (let i = 0; i < 90; i++) L.push([x - Math.sin(arka) * i * .1, y, z - Math.cos(arka) * i * .1]); return; }
  if (Math.hypot(x - L[0][0], z - L[0][2]) > .08) { L.unshift([x, y, z]); if (L.length > 130) L.pop(); } else L[0][1] = y;
}
function nokta(L, x, z, u) {
  let ax = x, az = z, ay = L[0][1], yol = 0;
  for (const q of L) { const d = Math.hypot(q[0] - ax, q[2] - az); if (yol + d >= u && d > 0) { const k = (u - yol) / d; return [ax + (q[0] - ax) * k, ay + (q[1] - ay) * k, az + (q[2] - az) * k]; } yol += d; ax = q[0]; ay = q[1]; az = q[2]; }
  return [ax, ay, az];
}
function uclar(p, x, z) { const n = gor(boy(p)), o = []; for (let k = 0; k < n; k++) o.push(nokta(p.iz, x, z, BAS + k * ARA)); return o; }
const hizi = p => (p.atU > 0 ? 1.95 : 1 + Math.min(.34, Math.max(0, boy(p) - 1) * .09));
function yukle(O, L) { L.forEach((v, i) => { const p = O.oy[i]; if (p) { p.kl = v; p.hizK = hizi(p); } }); }

PK.oyun({
  id: 'kuyruk', ad: 'Kuyruk Kapmaca', alt: 'En uzun kuyruk senin olsun', renk: '#2fbf9b', renk2: '#a9ecd9', sure: 60, ortam: 'seker', muzik: 262, tozRenk: '#eaf6d8', etiketY: .9, tuslar: [['Sol tık / E', 'Kuyruk çek · kaçarken fırla'], ['Boşluk', 'Zıpla']],
  kamera: { yon: [0, 1.08, 1], min: 13, max: 25, fov: 41, h: [0, .3, 0] },
  kurallar: [
    { b: 'Kuyruğu çek', y: 'Birinin kuyruğuna yaklaş, sol tıkla atıl. Hepsi sana geçer.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 2.2), al = u > .55; Q.zemin(c, w, h, y, '#8fce62', '#c9a06c'); const a = w * (.34 + Math.min(u, .55) * .36), v = w * .8; kuy(c, a, y, al ? 6 : 2, '#3aa0ff', t); Q.ayi(c, a, y, 1, '#3aa0ff', al ? 'sevin' : 'kos', t); if (!al) kuy(c, v, y, 4, '#ff6b57', t); Q.ayi(c, v, y, 1, '#ff6b57', al ? 'dur' : 'kos', t + .2); if (u > .48 && u < .66) Q.vurus(c, w * .6, y - 24, 17); } },
    { b: 'Uzadıkça kaç', y: 'Uzun kuyruk hızlandırır. Boşa sol tık: ileri fırla, kısa süre kimse kapamaz.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8; Q.zemin(c, w, h, y, '#8fce62', '#c9a06c'); kuy(c, w * .66, y, 9, '#4cc970', t); Q.ayi(c, w * .66, y, 1, '#4cc970', 'kos', t * .7); Q.ayi(c, w * .14 + Math.sin(t * 2) * 5, y, .9, '#b57bff', 'kos', t); } },
    { b: 'En uzun kazanır', y: 'Süre bitince kuyruğu en uzun olan birinci olur.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8; Q.zemin(c, w, h, y, '#8fce62', '#c9a06c'); kuy(c, w * .52, y, 8, '#ffc531', t); Q.ayi(c, w * .52, y, 1.15, '#ffc531', 'sevin', t); kuy(c, w * .86, y, 2, '#ff6b57', t); Q.ayi(c, w * .86, y, .8, '#ff6b57', 'dur', t); Q.yazi(c, '1.', w * .72, h * .28 + Math.sin(t * 5) * 4, 40, '#fff', '#178a6e'); } }
  ],
  dogum(O, i, n) { const a = i / n * PI * 2 + .4; return [Math.sin(a) * 5.4, 0, Math.cos(a) * 4.2, a + PI]; },
  kur(O) {
    const m = this, s = O.parca('sabit'), R = G.RAPIER; m.kg = []; m.ft = 0; m.yT = 0;
    s._c(R.ColliderDesc.cuboid(W, .5, H), { p: [0, -.5, 0] });
    [[0, -H - .3, W + .6, .3], [0, H + .3, W + .6, .3], [-W - .3, 0, .3, H], [W + .3, 0, .3, H]].forEach(q => s._c(R.ColliderDesc.cuboid(q[2], 1.4, q[3]), { p: [q[0], 1.4, q[1]] }));
    KUTUK.forEach(([x, z]) => s._c(R.ColliderDesc.cylinder(.4, .6), { p: [x, .4, z] }));
    if (s.y) this.dekor(O, s.y); s.bitir();
  },
  dekor(O, y) {
    const r = PK.zar(41), m = this, TOP = '#c39a74';
    /* çayır: biçilmiş çim şeritleri, ortada taş halka */
    y.kutu([W * 2 + 1.2, .5, H * 2 + 1.2], '#8fce62', { p: [0, -.25, 0], r: .22, alt: 0, pz: .95 });
    for (let i = 0; i < 6; i++) y.kutu([1.42, .012, H * 2 + .2], '#9bd86e', { p: [-7.1 + i * 2.84, .002, 0], r: .004, alt: 0, pz: .95 });
    for (let i = 0; i < 22; i++) { const a = i / 22 * PI * 2, k = .2 + r() * .08; y.sil([k, k], .03, r() < .5 ? '#f1e2c6' : '#e6d2b0', { p: [Math.sin(a) * 1.75, .008, Math.cos(a) * 1.75], s: [1.25, 1, .85], q: E(0, a, 0), r: .012, alt: 0, seg: 14 }); }
    y.donel([[W * .34, -7], [W * .66, -5.2], [W * .95, -2.8], [W * 1.14, -1.1], [W * 1.16, -.42], [0, -.42]], TOP, { seg: 34, s: [.96, 1, .76], pz: 1, alt: .5 });
    for (let i = 0; i < 90; i++) { const x = (r() - .5) * W * 1.95, z = (r() - .5) * H * 1.95; if (KUTUK.some(k => Math.hypot(x - k[0], z - k[1]) < 1)) continue; if (r() < .45) C.cicek(y, [x, 0, z], .6 + r() * .3, r.sec(['#fff', '#ff8ac2', '#ffd451', '#b57bff'])); else C.ot(y, [x, 0, z], .6 + r() * .4, r, r() < .5 ? '#6fb547' : '#7fc255'); }
    /* kütükler: kabuk, yaş halkaları, yosun, yanında mantar */
    KUTUK.forEach(([x, z], i) => { y.sil([.6, .7], .8, '#a9764e', { p: [x, .4, z], seg: 24, r: .08, alt: .35 }); for (let k = 0; k < 9; k++) { const a = k * .7 + r() * .3; y.kutu([.09, .55, .06], '#8d5f3e', { p: [x + Math.sin(a) * .63, .36, z + Math.cos(a) * .63], q: E(0, a, 0), r: .03 }); } [[.54, .81, '#efd3a8'], [.36, .822, '#d9b483'], [.22, .834, '#efd3a8'], [.09, .846, '#d9b483']].forEach(q => y.sil([q[0], q[0]], .04, q[2], { p: [x, q[1], z], seg: 24, r: .012 })); for (let k = 0; k < 4; k++) { const a = r() * 6.28; y.kure(.16, '#76b84c', { p: [x + Math.sin(a) * .66, .08, z + Math.cos(a) * .66], s: [1.3, .6, 1.1], seg: 9, seg2: 7, pz: 1 }); } if (i < 4) C.mantar(y, [x + (x < 0 ? -.72 : .72), 0, z + .35], .55, ['#ef6a55', '#ffb13d'][i % 2]); });
    /* çit ve çiçek tarhı */
    const dk = (x, z) => { y.sil([.11, .13], .7, '#fff2df', { p: [x, .33, z], seg: 10, r: .05 }); y.kure(.12, '#f3b6c4', { p: [x, .73, z], seg: 10, seg2: 8 }); };
    for (let x = -W - .3; x <= W + .35; x += 1.19) { dk(x, -H - .35); dk(x, H + .35); }
    for (let z = -H + .7; z < H; z += 1.18) { dk(-W - .3, z); dk(W + .3, z); }
    for (const k of [-1, 1]) for (const h of [.28, .52]) { y.kutu([W * 2 + .7, .09, .07], '#fff2df', { p: [0, h, k * (H + .35)], r: .03 }); y.kutu([.07, .09, H * 2 + .7], '#fff2df', { p: [k * (W + .3), h, 0], r: .03 }); }
    /* arkadaki çiftlik: ahır, değirmen, balyalar */
    y.kutu([W * 2 + 3, .5, 4.6], '#86c65c', { p: [0, -.3, -H - 2.9], r: .24, alt: .3, pz: .95 });
    const Z = -H - 2.6;
    y.kutu([3.4, 1.9, 2], '#e2665a', { p: [-4.6, .9, Z], r: .08, alt: .3 }); for (const k of [-1, 1]) y.kutu([2.15, .18, 2.4], '#8a5a72', { p: [-4.6 + k * .9, 2.3, Z], q: E(0, 0, -k * .56), r: .06 }); y.kutu([1.5, .75, 1.9], '#e2665a', { p: [-4.6, 2, Z], r: .2 }); y.kutu([1, 1.25, .08], '#fff2df', { p: [-4.6, .62, Z + 1.02], r: .04 }); y.kutu([.84, 1.1, .08], '#9c4f48', { p: [-4.6, .57, Z + 1.05], r: .04 }); for (const k of [-1, 1]) y.kutu([.09, 1.3, .05], '#fff2df', { p: [-4.6, .57, Z + 1.11], q: E(0, 0, k * .65), r: .02 }); y.sil([.3, .3], .08, '#ffe08a', { p: [-4.6, 2.05, Z + .98], q: E(PI / 2, 0, 0), seg: 18, r: .02 });
    y.donel([[.95, 0], [.82, .9], [.62, 2.2], [0, 2.2]], '#fff0dc', { p: [4.6, 0, Z], seg: 24, alt: .35 }); y.donel([[.82, 2.15], [.55, 2.6], [0, 2.95]], '#5f9fd0', { p: [4.6, 0, Z], seg: 24, pz: .6 }); y.kutu([.5, .75, .1], '#9a6a4c', { p: [4.6, .38, Z + .9], r: .2 }); y.sil([.16, .16], .08, '#8ec9ee', { p: [4.6, 1.4, Z + .76], q: E(PI / 2, 0, 0), seg: 14, r: .02 });
    for (const [x, yy, z] of [[-1.6, .42, Z + .5], [-.7, .42, Z + .3], [-1.15, 1.14, Z + .4], [1.7, .42, Z + .4]]) { y.sil([.44, .44], .8, '#efc65c', { p: [x, yy, z], q: E(PI / 2, 0, 0), seg: 22, r: .1, pz: .95 }); y.sil([.3, .3], .83, '#d9a944', { p: [x, yy, z], q: E(PI / 2, 0, 0), seg: 18, r: .04 }); }
    for (const [x, k] of [[.3, .34], [.85, .24], [2.6, .28]]) { y.kure(k, '#f4933a', { p: [x, k * .75, Z + 1], s: [1.15, .82, 1.15], seg: 16, seg2: 12 }); y.sil(.04, .18, '#5da04a', { p: [x, k * 1.6, Z + 1], seg: 6, r: .01 }); }
    const BAYRAK = ['#ff6b57', '#ffd451', '#3aa0ff', '#b57bff', '#4cc970'], DX = [-W - .3, -W / 3, W / 3, W + .3];
    DX.forEach(x => y.sil([.07, .09], 2, '#b9875f', { p: [x, 1, -H - .6], seg: 10, r: .03 })); for (let i = 0; i < 3; i++) C.ip(y, [DX[i], 1.95, -H - .6], [DX[i + 1], 1.95, -H - .6], 12, BAYRAK, .4);
    for (const k of [-1, 1]) { C.fener(y, [k * (W + .5), 0, H + .5], 1.3); [['#ff6b57', 0, 2.5], ['#ffd451', .42, 2.15], ['#3aa0ff', -.3, 2.05]].forEach(q => { const x = k * (W + .75) + q[1], z = -H + 1.2; y.kure(.34, q[0], { p: [x, q[2], z], s: [1, 1.2, 1], seg: 18, seg2: 14, pz: .25 }); y.sil(.012, q[2] - .4, '#8a7a70', { p: [x, (q[2] - .4) / 2, z], seg: 4, r: 0 }); }); }
    C.agac(y, [-9.6, -.4, -5], .8, r, '#ff9fc0'); C.agac(y, [9.6, -.4, -5], .8, r, '#ffb3cc'); C.agac(y, [-9.7, -.4, 3], .7, r, '#f7a8d8'); C.agac(y, [9.7, -.4, 3], .7, r, '#ff9fc0'); C.agac(y, [-7.8, -.1, Z - .6], .85, r, '#ffb3cc'); C.agac(y, [8, -.1, Z - .4], .9, r, '#ff9fc0'); C.cam(y, [-2.6, -.1, Z - 1.2], .8, r); C.cam(y, [1.3, -.1, Z - 1.3], .95, r); C.cam(y, [6.4, -.1, Z - 1], .7, r); C.kaya(y, [3.2, 0, Z - .2], .4, r);
    for (let i = 0; i < 26; i++) C.cicek(y, [(r() - .5) * W * 2, -.05, -H - .9 - r() * .5], .75, r.sec(['#fff', '#ff8ac2', '#ffd451', '#b57bff']));
    const u = new PK.Yapi(); C.cember(46, 13, 46, r, (x, z) => { const k = 1.6 + r() * 3.4; u.kure(k, '#ffffff', { p: [x, -7.5 - r() * 2.5, z], s: [1.5, .55, 1.1], seg: 16, seg2: 10, pz: 1, alt: .3, r2: '#ffffff', f: 0 }); }); O.sahne.add(u.mesh({ golge: false }));
    /* dönen değirmen kanatları */
    const k = new PK.Yapi(); for (let i = 0; i < 4; i++) { const a = i * PI / 2, q = E(0, 0, a), v = (d, yan) => [-Math.sin(a) * d + Math.cos(a) * yan, Math.cos(a) * d + Math.sin(a) * yan, 0]; k.kutu([.09, 1.6, .07], '#8a5a3a', { p: v(.8, 0), q, r: .02 }); k.kutu([.42, 1.15, .04], '#fff6e8', { p: v(.98, .22), q, r: .02 }); } k.kure(.17, '#ef7f93', { p: [0, 0, .05], seg: 14 }); m.kanat = k.mesh(); m.kanat.position.set(4.6, 2.35, Z + .98); O.sahne.add(m.kanat);
  },
  olay(O, ad, d) {
    if (ad === 'say') yukle(O, d);
    if (ad === 'atl') { const p = O.oy[d]; p.atU = .7; p.hizK = hizi(p); if (O.sahne) { PK.ses('sec', d === O.ben ? 1 : .35); if (p.R) O.efekt.sac(p.R.x, p.R.y - .3, p.R.z, 12, ['#ffffff', '#ffd451'], .7); } return; }
    if (ad !== 'kap') return;
    const a = O.oy[d[0]], v = O.oy[d[1]], alinan = boy(v); yukle(O, d.slice(2));
    if (!O.sahne) return;
    PK.ses('tac', d[0] === O.ben || d[1] === O.ben ? 1 : .45);
    if (d[0] === O.ben) PK.UI.yazi('Kuyruk kaptın!', -1, '#178a6e'); else if (d[1] === O.ben) PK.UI.yazi('Kuyruğun gitti!', -1, '#e2473a');
    if (v && v.R) O.efekt.sac(v.R.x, v.R.y + .4, v.R.z, 6 + Math.min(12, alinan * 2), [renk(O.kadro[d[1]], d[1]), '#fff6e8'], .7);
    if (a && a.R) PK.UI.art(d[0], '+' + alinan, '#ffffff');
  },
  /* p, q'nun kuyruğunun neresine ne kadar yakın */
  yakinKuyruk(p, q) { let en = null, ed = 1e9; if (!q.iz) return [en, ed]; const U = uclar(q, q.p.x, q.p.z); for (const u of U.slice(Math.floor(U.length * .55))) { const d = Math.hypot(u[0] - p.p.x, u[2] - p.p.z); if (d < ed && Math.abs(u[1] - p.p.y) < 1.1) { ed = d; en = u; } } return [en, ed]; },
  adim(O, dt) { for (const p of O.oy) { if (p.atU > 0) p.atU -= dt || 1 / 60; if (p.kl != null) p.hizK = hizi(p); } },
  hakem(O, dt) {
    const m = this, t = O.t;
    for (const p of O.oy) {
      if (p.kl == null) { p.kl = 1; p.iz = []; }
      iz(p.iz = p.iz || [], p.p.x, p.p.y, p.p.z, p.yaw);
      if (p.kl === 0 && t > p.yeni) { p.kl = 1; m.yT = 0; }
      if (p.p.y < -3) O.dogur(p, 1, m.dogum(O, p.i, O.oy.length));
    }
    for (const p of O.oy) {
      if (p.gizli || p.durum > D.SERSEM || !(p.itT < .3) || t < (p.koru2 || 0) || t < 1.2) continue;
      for (const q of O.oy) {
        if (q === p || q.gizli || !q.kl || t < (q.koru2 || 0) || m.yakinKuyruk(p, q)[1] > .66) continue;
        const L = O.oy.map(boy); L[p.i] += L[q.i]; L[q.i] = 0; q.yeni = t + 3.5; p.koru2 = t + 4; p.kapma = (p.kapma || 0) + 1;
        O.olay('kap', [p.i, q.i].concat(L), true); yukle(O, L); break;
      }
    }
    /* boşa atılan, kuyruklu oyuncuyu ileri fırlatır */
    for (const p of O.oy) {
      if (p.gizli || p.durum > D.SERSEM || !(p.itT > .2 && p.itT < .3) || boy(p) < 2 || t < (p.atB || 0) || t < 1.2) continue;
      p.atB = t + 3.5; p.koru2 = Math.max(p.koru2 || 0, t + .9); O.olay('atl', p.i, true);
    }
    m.yT -= dt; if (m.yT < 0) { m.yT = .4; const L = O.oy.map(boy); O.olay('say', L); }
    if (t > m.sure) O.bitti = PK.sirala(O.oy.map(p => p.i), i => boy(O.oy[i]) * 1000 + (O.oy[i].kapma || 0));
  },
  deger(O, p, son) { return son ? boy(p) + ' boğum' : boy(p); },
  bot(O, p, dt) {
    const m = this, z = p.z, s = z;
    let teh = null, td = 1e9; for (const o of O.oy) if (o !== p && !o.gizli) { const d = Math.hypot(o.p.x - p.p.x, o.p.z - p.p.z); if (d < td) { td = d; teh = o; } }
    if (B.karar(p, dt, .25 + z.tep)) {
      let hq = null, hs = -1e9; for (const q of O.oy) if (q !== p && !q.gizli && boy(q) && !(O.t < q.koru2)) { const v = Math.min(boy(q), 6) * .8 - Math.hypot(q.p.x - p.p.x, q.p.z - p.p.z) + O.sans() * 1.5; if (v > hs) { hs = v; hq = q; } }
      z.hq = hq; z.kacis = null;
      if (teh && td < 4 && boy(p) >= 2 && O.sans() < .7 + z.bec * .3) { let es = -1e9; for (let i = 0; i < 12; i++) { const x = (O.sans() - .5) * W * 1.7, w = (O.sans() - .5) * H * 1.7, v = Math.min(6, Math.hypot(x - teh.p.x, w - teh.p.z)) - Math.hypot(x - p.p.x, w - p.p.z) * .35; if (v > es) { es = v; z.kacis = [x, w]; } } }
    }
    let X = 0, Z = 0, u = null, ud = 1e9;
    if (z.hq && boy(z.hq) && !z.hq.gizli) [u, ud] = m.yakinKuyruk(p, z.hq);
    if (z.kacis && ud > 1.4) { X = z.kacis[0]; Z = z.kacis[1]; } else if (u) { X = u[0] + z.hq.v.x * .2 * z.bec; Z = u[2] + z.hq.v.z * .2 * z.bec; }
    B.git(p, X, Z, .9 + z.bec * .1, O);
    /* kütüğe takılınca yandan dolaş */
    s.tk = Math.hypot(p.v.x, p.v.z) < 1 && p.durum === 0 && Math.hypot(p.gir.x, p.gir.z) > .5 ? (s.tk || 0) + dt : 0; if (s.tk > .2) { s.kac = .45; s.ky = O.sans() < .5 ? 1.35 : -1.35; s.tk = -.2; }
    if (s.kac > 0) { s.kac -= dt; const c = Math.cos(s.ky), n = Math.sin(s.ky), a = p.gir.x, b = p.gir.z; p.gir.x = a * c - b * n; p.gir.z = b * c + a * n; }
    if (boy(p) >= 3 && teh && td < 2 && O.sans() < dt * (1 + z.bec * 2)) B.it(p);
    if (u && ud < 1.15 && O.t > 1.6 && O.sans() < dt * (.5 + z.bec * 2)) { p.yaw = Math.atan2(u[0] - p.p.x, u[2] - p.p.z); B.it(p); }
  },
  kare(O, dt) {
    const m = this; if (!O.sahne) return; m.ft += dt;
    if (!m.kure) m.kure = new T.SphereGeometry(1, 16, 12);
    if (m.kanat) m.kanat.rotation.z = m.ft * .55;
    O.oy.forEach((p, i) => {
      const R = p.R; if (!R) return; let k = m.kg[i];
      if (!k) { k = m.kg[i] = { iz: [], n: 0, m: kuyrukMesh(renk(O.kadro && O.kadro[i], i)) }; O.sahne.add(k.m); }
      iz(k.iz, R.x, R.y, R.z, p.yaw || 0);
      const n = R.gizli ? 0 : gor(boy(p)); k.n += (n - k.n) * Math.min(1, dt * 9);
      if ((k.m.visible = !R.gizli && k.n > .3)) kuyrukCiz(k.m, k.iz, R, BAS + Math.max(0, k.n - 1) * ARA + .22, m.ft);
    });
  }
});
/* tüylü, tek parça kuyruk: iz boyunca halkalar */
const HK = 56, KN = 12;
function kuyrukMesh(hex) {
  const g = new T.BufferGeometry(), n = (HK + 1) * KN, I = [];
  for (const a of ['position', 'normal', 'color']) g.setAttribute(a, new T.BufferAttribute(new Float32Array(n * 3), 3));
  for (let i = 0; i < HK; i++) for (let j = 0; j < KN; j++) { const a = i * KN + j, b = i * KN + (j + 1) % KN; I.push(a, b, a + KN, b, b + KN, a + KN); }
  g.setIndex(I);
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0 })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  const uc = new T.Color('#fff4e4').convertSRGBToLinear(), ana = new T.Color(hex).convertSRGBToLinear();
  m.userData = { ana, acik: ana.clone().lerp(uc, .38), uc };
  return m;
}
function kuyrukCiz(mesh, L, R, boyu, zaman) {
  const g = mesh.geometry, P = g.attributes.position.array, N = g.attributes.normal.array, Q = g.attributes.color.array, U = mesh.userData, C3 = [];
  for (let i = 0; i <= HK; i++) { const u = i / HK, s = .18 + u * boyu, q = nokta(L, R.x, R.z, s); C3.push([q[0], q[1] - .4 - .24 * Math.min(1, u * 1.8), q[2], u, s]); }
  for (let i = 0; i <= HK; i++) {
    const c = C3[i], a = C3[Math.max(0, i - 2)], b = C3[Math.min(HK, i + 2)], u = c[3], s = c[4];
    let tx = b[0] - a[0], tz = b[2] - a[2]; const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;
    const yx = tz, yz = -tx, sal = Math.sin(zaman * 6 - s * 3.4) * .09 * u;
    const kap = u > .82 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - .82) / .18, 2))) : 1;
    const r = (.09 + .13 * Math.sin(Math.min(1, u / .65) * PI / 2)) * kap * (1 + .06 * Math.sin(s * 19));
    const renk3 = u > .76 ? U.uc : Math.floor(s / .34) % 2 ? U.acik : U.ana;
    for (let j = 0; j < KN; j++) {
      const w = j / KN * PI * 2, cs = Math.cos(w), sn = Math.sin(w), tuy = 1 + (j % 2 ? .09 : -.03), k = (i * KN + j) * 3;
      N[k] = yx * cs; N[k + 1] = sn; N[k + 2] = yz * cs;
      P[k] = c[0] + yx * (sal + cs * r * tuy); P[k + 1] = c[1] + sn * r * tuy; P[k + 2] = c[2] + yz * (sal + cs * r * tuy);
      Q[k] = renk3.r; Q[k + 1] = renk3.g; Q[k + 2] = renk3.b;
    }
  }
  for (const a of ['position', 'normal', 'color']) g.attributes[a].needsUpdate = true;
}
function kuy(c, x, y, n, r, t) {
  const L = 16 + n * 9, yol = u => [x - 12 - u * L, y - 18 + Math.sin(t * 6 - u * L * .08) * 4 * u];
  for (let i = 0; i <= 40; i++) { const u = i / 40, q = yol(u), k = 4 + 6 * Math.sin(Math.min(1, u / .65) * Math.PI / 2) * (u > .85 ? Math.max(.4, 1 - (u - .85) * 4) : 1); PK.ciz.y(c, q[0], q[1], k, u > .74 ? '#fff4e4' : r); }
}
})(typeof window !== 'undefined' ? window : globalThis);
