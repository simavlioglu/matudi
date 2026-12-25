/* SİPARİŞ VAR: panodaki üç malzemeyi sırayla tezgahına getir */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, E = PK.eul, C = PK.dekor, kis = PK.kis, PI = Math.PI;
const AD = ['Domates', 'Peynir', 'Marul', 'Ekmek', 'Balık', 'Patlıcan'], KOY = ['#ef4b43', '#ffc531', '#4cb050', '#d9984f', '#4aa8e8', '#8b5ccc'], EM = ['🍅', '🧀', '🥬', '🍞', '🐟', '🍆'];
const RM = 4.1, RT = 8, AX = 1;
const mal = i => { const a = i / 6 * PI * 2 + PI / 6; return [Math.sin(a) * RM, Math.cos(a) * RM]; };
const tez = (i, n) => { const a = i / n * PI * 2; return [Math.sin(a) * RT, Math.cos(a) * RT]; };
const renkI = (O, i) => { const b = O.kadro && O.kadro[i]; return PK.RENK[b && b.renk != null ? b.renk : i]; };

/* malzeme görünümü */
function sekil(y, k, x, yy, z, o) {
  const s = o || 1, P = (dx, dy, dz) => [x + dx * s, yy + dy * s, z + dz * s];
  if (k === 0) { y.kure(.34 * s, KOY[0], { p: [x, yy, z], s: [1, .85, 1], seg: 18, seg2: 14, pz: .3 }); y.kure(.14 * s, '#4cb050', { p: P(0, .3, 0), s: [1.3, .3, 1.3], seg: 8, seg2: 6 }); }
  if (k === 1) { y.kutu([.62 * s, .34 * s, .48 * s], KOY[1], { p: [x, yy, z], r: .07 * s }); for (const [a, b] of [[-.16, .06], [.12, -.08], [.2, .1]]) y.kure(.075 * s, '#e0a200', { p: P(a, b, .23), seg: 8, seg2: 6 }); }
  if (k === 2) { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; y.kure(.2 * s, i % 2 ? '#6cc25a' : KOY[2], { p: P(Math.cos(a) * .16, 0, Math.sin(a) * .16), s: [1, .75, 1], seg: 10, seg2: 8 }); } y.kure(.2 * s, '#a6e07a', { p: P(0, .1, 0), seg: 10, seg2: 8 }); }
  if (k === 3) { y.kap(.22 * s, .34 * s, KOY[3], { p: [x, yy, z], q: E(0, 0, PI / 2), seg: 14 }); for (let i = -1; i < 2; i++) y.kutu([.06 * s, .03 * s, .3 * s], '#f6dca8', { p: P(i * .18, .22, 0), q: E(0, .5, 0), r: .01 * s }); }
  if (k === 4) { y.kure(.3 * s, KOY[4], { p: [x, yy, z], s: [1.35, .8, .55], seg: 16, seg2: 12 }); y.donel([[.22 * s, 0], [.04 * s, .24 * s]], KOY[4], { p: P(-.55, 0, 0), q: E(0, 0, -PI / 2), seg: 8 }); y.kure(.055 * s, '#17324a', { p: P(.22, .07, .14), seg: 8, seg2: 6 }); }
  if (k === 5) { y.kap(.2 * s, .36 * s, KOY[5], { p: [x, yy, z], q: E(0, 0, .7), seg: 14 }); y.kure(.13 * s, '#4cb050', { p: P(-.27, .32, 0), s: [1, .6, 1], seg: 10, seg2: 6 }); }
}

PK.oyun({
  id: 'siparis', ad: 'Sipariş Var', alt: 'Üç malzemeyi sırayla tezgahına ilk sen getir', renk: '#ef6a3d', renk2: '#ffe08a', sure: 75, ortam: 'aksam', muzik: 340, tozRenk: '#f4dcc0', tuslar: [['WASD', 'Koş'], ['Sol tık / E', 'Vur, elindekini düşürt']],
  kamera: { yon: [0, 1.2, 1], min: 17, max: 25, fov: 42, h: [0, 0, .5], mer: .15 },
  kurallar: [
    { b: 'Panoya bak', y: 'Üstte üç malzeme yazar. Sırayla al, kendi tezgahına götür.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 2); Q.zemin(c, w, h, y, '#e0a86c', '#b9805a'); ['#ef4b43', '#ffc531', '#4cb050'].forEach((k, i) => Q.y(c, w * (.3 + i * .2), h * .22, 15, k)); const x = w * (.15 + Math.min(u, .7)); Q.ayi(c, x, y, 1, '#3aa0ff', 'kos', t); Q.y(c, x, y - 66, 12, '#ef4b43'); Q.k(c, w * .82, y - 28, 44, 28, 6, '#3aa0ff'); } },
    { b: 'Vur, düşürt', y: 'Elinde malzeme olan rakibe vurursan malzemesi gider.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 1.6); Q.zemin(c, w, h, y, '#e0a86c', '#b9805a'); Q.ayi(c, w * .35, y, 1, '#ff6b57', u > .3 && u < .55 ? 'it' : 'kos', .3); Q.ayi(c, w * .58, y, 1, '#4cc970', 'dur', t); const v = Math.max(0, u - .4); Q.y(c, w * (.58 + v * .5), y - 66 - Math.sin(v * 5) * 30, 12, '#ffc531'); if (u > .38 && u < .55) Q.vurus(c, w * .48, y - 30, 16); } },
    { b: 'Her sipariş bir puan', y: 'Üçünü ilk tamamlayan puanı alır, yeni sipariş gelir.', ciz(c, w, h, t) { const Q = PK.ciz; Q.yazi(c, '+1', w / 2, h * .4 + Math.sin(t * 5) * 5, 46, '#ffc531', '#17324a'); Q.ayi(c, w / 2, h * .86, 1, '#b57bff', 'sevin', t); } }
  ],
  dogum(O, i, n) { const q = tez(i, n); return [q[0] * .72, 0, q[1] * .72, Math.atan2(-q[0], -q[1])]; },
  kur(O) {
    const m = this, s = O.parca('sabit'), Rp = G.RAPIER, n = m.n = O.n || 4; O.tutYok = true;
    m.el = Array(n).fill(-1); m.ad = Array(n).fill(0); m.puan = Array(n).fill(0); m.yer = [0, 1, 2, 3, 4, 5]; m.no = 0; m.sip = m.yeni(O); m.karT = 22;
    s._c(Rp.ColliderDesc.cylinder(.5, 9.8), { p: [0, -.5, 0] });
    for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; s._c(Rp.ColliderDesc.cuboid(1.35, 2, .2), { p: [Math.sin(a) * 9.9, 2, Math.cos(a) * 9.9], q: E(0, a, 0) }); }
    s._c(Rp.ColliderDesc.cylinder(.6, 1), { p: [0, .6, 0] });
    for (let i = 0; i < 6; i++) { const q = mal(i); s._c(Rp.ColliderDesc.cylinder(.3, .55), { p: [q[0], .3, q[1]] }); }
    if (s.y) this.dekor(O, s.y); s.bitir();
    if (O.sahne) this.sahneKur(O);
  },
  yeni(O) { const a = [0, 1, 2, 3, 4, 5]; for (let i = 5; i > 0; i--) { const j = Math.floor(O.sans() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, 3); },
  dekor(O, y) {
    const r = PK.zar(47), n = this.n;
    y.sil([10.2, 10.2], .5, '#f1cf9c', { p: [0, -.26, 0], seg: 48, r: .2 });
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) if ((i + j) % 2 && Math.hypot(i, j) < 6.2) y.kutu([1.45, .012, 1.45], '#e8bd86', { p: [i * 1.45, .002, j * 1.45], r: .004, alt: 0 });
    y.donel([[6, -7], [8.8, -4.4], [10.5, -2], [10.7, -.5], [0, -.5]], '#b9805a', { seg: 40, pz: 1, alt: .5 });
    y.sil([1, 1.1], 1.2, '#8a5a3a', { p: [0, .6, 0], seg: 28, r: .15 }); y.sil([1.2, 1.2], .14, '#fff3e0', { p: [0, 1.25, 0], seg: 28, r: .05 }); y.kap(.5, .2, '#ffffff', { p: [0, 1.75, 0], seg: 18 }); y.kure(.5, '#ffffff', { p: [0, 2.2, 0], s: [1.35, .8, 1.35], seg: 18, seg2: 14 });
    for (let i = 0; i < n; i++) { const q = tez(i, n), a = i / n * PI * 2, k = renkI(O, i), z = tez(i, n).map(v => v * 1.14); y.sil([1.15, 1.15], .02, k, { p: [q[0], .008, q[1]], seg: 28, r: .005 }); y.kutu([2, .9, .7], '#fff3e0', { p: [z[0], .45, z[1]], q: E(0, a, 0), r: .14 }); y.kutu([2.15, .16, .85], k, { p: [z[0], .96, z[1]], q: E(0, a, 0), r: .06 }); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + .2; C.fener(y, [Math.sin(a) * 10, 0, Math.cos(a) * 10], 1.7); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + .2, b = (i + 1) / 8 * PI * 2 + .2; if (Math.cos((a + b) / 2) < .3) C.ip(y, [Math.sin(a) * 10, 2.6, Math.cos(a) * 10], [Math.sin(b) * 10, 2.6, Math.cos(b) * 10], 12, PK.RENK, .5); }
    for (const [x, z] of [[-13.5, -5], [13.5, -5], [-14, 3], [14, 3], [-6, -13], [6, -13]]) C.agac(y, [x, -2.6, z], .9, r, r.sec(['#ff9fc0', '#ffb13d', '#f7a8d8']));
  },
  sahneKur(O) {
    this.kutu = []; this.tasi = [];
    for (let k = 0; k < 6; k++) { const y = new PK.Yapi(); y.sil([.55, .65], .6, '#8a5a3a', { p: [0, .3, 0], seg: 20, r: .12 }); y.sil([.72, .72], .1, '#fff3e0', { p: [0, .64, 0], seg: 24, r: .04 }); y.ek(new T.RingGeometry(.55, .72, 24).rotateX(-PI / 2), KOY[k], { p: [0, .695, 0], alt: 0 }); sekil(y, k, 0, 1.05, 0, 1.15); const g = y.mesh(); O.sahne.add(g); this.kutu.push(g); }
    for (let i = 0; i < this.n; i++) { const L = []; for (let k = 0; k < 6; k++) { const y = new PK.Yapi(); sekil(y, k, 0, 0, 0, 1.05); const g = y.mesh(); g.visible = false; O.sahne.add(g); L.push(g); } this.tasi.push(L); }
  },
  olay(O, ad, d) {
    const m = this; if (ad === 'kar') { m.yer = d; if (O.sahne) PK.ses('tac', .5); }
    if (ad !== 'el') return; m.el = d[1]; m.ad = d[2]; m.puan = d[3]; m.sip = d[4]; if (!O.sahne) return;
    const i = d[0], ne = d[5], ben = i === O.ben, p = O.oy[i];
    if (ne === 'al') PK.ses('puan', ben ? .6 : .15);
    if (ne === 'koy') { PK.ses('puan', ben ? 1 : .3); PK.UI.art(i, m.ad[i] + '/3', '#ffffff'); }
    if (ne === 'tam') { PK.ses('tac', 1); if (p && p.R) O.efekt.sac(p.R.x, p.R.y + 1, p.R.z, 30, [renkI(O, i), '#ffd451', '#ffffff'], 1.3); PK.UI.yazi(ben ? 'Sipariş senin! +1' : (O.kadro ? O.kadro[i].ad : 'Rakip') + ' siparişi kaptı', -1, renkI(O, i)); }
    if (ne === 'yanlis') { if (ben) { PK.ses('vur', .6); PK.UI.art(i, 'Yanlış!', '#ff6b57'); } }
    if (ne === 'dus') { PK.ses('vur', .7); if (p && p.R) O.efekt.sac(p.R.x, p.R.y + 1, p.R.z, 8, ['#ffffff', '#ffd451'], .7); }
  },
  yay(O, i, ne) { O.olay('el', [i, this.el.slice(), this.ad.slice(), this.puan.slice(), this.sip.slice(), ne], true); },
  vurus(O, p, o) { if (this.el[o.i] >= 0) { this.el[o.i] = -1; this.yay(O, o.i, 'dus'); } },
  hakem(O, dt) {
    const m = this, t = O.t;
    if (t > m.karT) { m.karT = t + 18; const a = m.yer.slice(); for (let i = 5; i > 0; i--) { const j = Math.floor(O.sans() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } O.olay('kar', a, true); O.olay('yaz', [-1, 'Raflar karıştı!', '#ef6a3d']); }
    for (const p of O.oy) {
      const i = p.i; if (p.p.y < -3) { O.isinla(p, ...m.dogum(O, i, m.n)); continue; }
      if (p.durum >= D.BAYGIN && p.durum !== D.KALK) { if (m.el[i] >= 0) { m.el[i] = -1; m.yay(O, i, 'dus'); } continue; }
      if (m.el[i] < 0) { for (let k = 0; k < 6; k++) { const q = mal(m.yer[k]); if (Math.hypot(p.p.x - q[0], p.p.z - q[1]) < 1.15) { m.el[i] = k; m.yay(O, i, 'al'); break; } } }
      else { const q = tez(i, m.n); if (Math.hypot(p.p.x - q[0], p.p.z - q[1]) < 1.3) {
        const k = m.el[i]; m.el[i] = -1;
        if (k !== m.sip[m.ad[i]]) m.yay(O, i, 'yanlis');
        else if (++m.ad[i] >= 3) { m.puan[i]++; m.ad.fill(0); m.el.fill(-1); m.sip = m.yeni(O); m.yay(O, i, 'tam'); }
        else m.yay(O, i, 'koy');
      } }
    }
    if (t > m.sure) O.bitti = PK.sirala(O.oy.map(p => p.i), i => m.puan[i] * 10 + m.ad[i]);
  },
  deger(O, p) { return this.puan[p.i] + ' sipariş · ' + this.ad[p.i] + '/3'; },
  bot(O, p, dt) {
    const m = this, z = p.z, i = p.i;
    if (B.karar(p, dt, .3 + z.tep)) { z.yanil = O.sans() > .72 + z.bec * .25 ? Math.floor(O.sans() * 6) : -1; z.av = null; if (m.el[i] < 0 && O.sans() < .3) for (const o of O.oy) if (o !== p && m.el[o.i] >= 0 && Math.hypot(o.p.x - p.p.x, o.p.z - p.p.z) < 3) z.av = o; }
    if (z.av && m.el[z.av.i] >= 0) { B.git(p, z.av.p.x, z.av.p.z, 1, O); if (Math.hypot(z.av.p.x - p.p.x, z.av.p.z - p.p.z) < 1.4) { p.yaw = Math.atan2(z.av.p.x - p.p.x, z.av.p.z - p.p.z); B.it(p); } return; }
    const q = m.el[i] >= 0 ? tez(i, m.n) : mal(m.yer[z.yanil >= 0 ? z.yanil : m.sip[m.ad[i]]]);
    /* ortadaki tezgahın çevresinden dolan */
    let x = q[0], y = q[1]; const dx = x - p.p.x, dz = y - p.p.z, l = Math.hypot(dx, dz) || 1, u = kis(-(p.p.x * dx + p.p.z * dz) / (l * l), 0, 1), ox = p.p.x + dx * u, oz = p.p.z + dz * u;
    if (u > .05 && u < .95 && Math.hypot(ox, oz) < 1.8) { const s = p.p.x * dz - p.p.z * dx > 0 ? 1 : -1; x = -p.p.z * s; y = p.p.x * s; const k = 2.6 / (Math.hypot(x, y) || 1); x *= k; y *= k; }
    B.git(p, x, y, .92, O);
  },
  hudKur(hud, S, el) { const k = el('div', 'fis', null, hud); el('em', '', 'SİPARİŞ', k); el('div', '', null, k); },
  hudKare(O, dt, hud) {
    const k = hud.querySelector('.fis'); if (!k) return; const m = O.mod, a = m.ad[O.ben] || 0, an = m.sip.join() + a; if (an === k.dataset.an) return; k.dataset.an = an;
    k.lastChild.innerHTML = m.sip.map((s, i) => '<span class="' + (i < a ? 'oldu' : i === a ? 'sira' : '') + '" style="--k:' + KOY[s] + '"><i>' + EM[s] + '</i>' + AD[s] + '</span>').join('');
  },
  kare(O, dt) {
    const m = this; if (!m.kutu) return; m.ft = (m.ft || 0) + dt;
    m.kutu.forEach((g, k) => { const q = mal(m.yer[k]); if (!g.konum) { g.position.set(q[0], 0, q[1]); g.konum = 1; } g.position.x += (q[0] - g.position.x) * Math.min(1, dt * 5); g.position.z += (q[1] - g.position.z) * Math.min(1, dt * 5); });
    m.tasi.forEach((L, i) => { const R = O.oy[i] && O.oy[i].R; L.forEach((g, k) => { g.visible = !!(R && !R.gizli && m.el[i] === k); if (g.visible) { g.position.set(R.x, R.y + 1.55 + Math.sin(m.ft * 6) * .06, R.z); g.rotation.y = m.ft * 2; } }); });
  },
  kadraj() { return [[-RT, 0, -RT], [RT, 0, -RT], [-RT, 0, RT], [RT, 0, RT]]; }
});
})(typeof window !== 'undefined' ? window : globalThis);
