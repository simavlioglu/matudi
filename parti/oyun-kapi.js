/* SAHTE KAPILAR: art arda kapı sıraları. Bazı kapılar kâğıttan (parçalanır), bazıları duvar (sersemletir). İlerleme yönü -Z; s = -z. */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, kis = PK.kis, lerp = PK.lerp, PI = Math.PI;
const KREM = '#fff6e6', PEMBE = '#f5a3b5', NANE = '#9fd8c4', GOK = '#a9cdf2', SARI = '#f8d98a', LILA = '#c6b5ea', KOYU = '#6d5f8a';
const SIRA = 9, ILK = 8, ARA = 7, BIT = ILK + (SIRA - 1) * ARA + 7, XS = [-4, -2, 0, 2, 4];
const GERCEK = [3, 3, 2, 2, 3, 2, 1, 2, 1], TRAMBOLIN = [2, 5], BANT = [1, 4, 7];
const KAPI = [PEMBE, NANE, GOK, SARI, LILA];
const sS = i => ILK + i * ARA;

/* kapıyı ya da duvar izini aç; aynı olay iki kez gelebilir */
function kir(O, m, i, j) {
  const k = m.kapi[i][j]; if (k.acik) return; k.acik = true; k.p.goster(false); if (k.ek) k.ek.goster(true);
  if (O.sahne) { const z = -sS(i); O.efekt.sac(XS[j], 1.2, z, 16, [KAPI[i % 5], KREM, '#ffffff'], 1.1, { g: 8 }); G.PK.ses('catla', .8); }
}

PK.oyun({
  id: 'kapi', raund: 3, ad: 'Sahte Kapılar', alt: 'Doğru kapıyı bul, ilk sen var', renk: '#c98bc0', renk2: '#f5c7d8', sure: 90, ortam: 'gunduz', muzik: 294, sahis: true, tozRenk: '#fff6e6', golgeR: 17, kapak: 0,
  tuslar: [['WASD', 'Koş'], ['Boşluk', 'Zıpla'], ['Sol tık / E', 'İt'], ['C', 'Birinci şahıs']],
  kamera: { yon: [0, .8, 1], min: 10, max: 28, fov: 50, h: [0, 0, -6] },
  kurallar: [
    { b: 'Kapıya koş', y: 'Gerçek kapı parçalanır, geçer gidersin.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .76, u = Q.don(t, 1.8); Q.k(c, 10, y, w - 20, 16, 8, SARI); if (u < .5) Q.k(c, w * .55, y - 76, 40, 76, 8, PEMBE); else { const v = (u - .5) * 2; for (let i = 0; i < 6; i++) Q.k(c, w * .55 + (i % 2 ? 1 : -.3) * v * 60 + 8, y - 70 + i * 11 + v * v * 40, 14, 10, 3, PEMBE); } Q.ayi(c, w * (.12 + u * .75), y, 1, '#3aa0ff', 'kos', t); } },
    { b: 'Sahte kapı duvardır', y: 'Çarpan sersemler, kapı işaretlenir.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .76, u = Q.don(t, 2); Q.k(c, 10, y, w - 20, 16, 8, SARI); Q.k(c, w * .6, y - 76, 40, 76, 8, NANE); if (u > .45) Q.yazi(c, 'X', w * .6 + 20, y - 40, 34, '#fff', KOYU); const x = u < .45 ? .14 + u : .59 - Math.min(.2, (u - .45) * .8); Q.ayi(c, w * x, y, 1, '#ff6b57', u < .45 ? 'kos' : 'dur', t); } },
    { b: 'Önce o denesin', y: 'Rakibini kapıya it. Bazı kapıların ardında trambolin ya da hız bandı var.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .76, u = Q.don(t, 1.8), it = u > .35 && u < .65; Q.k(c, 10, y, w - 20, 16, 8, SARI); Q.k(c, w * .72, y - 76, 40, 76, 8, GOK); Q.ayi(c, w * (.14 + Math.min(u, .4) * .6), y, 1, '#4cc970', it ? 'it' : 'kos', it ? .3 : t); Q.ayi(c, w * (.48 + kis(u - .4, 0, .3) * .6), y, 1, '#ffc531', 'dur', t); if (u > .4 && u < .55) Q.vurus(c, w * .44, y - 26, 16); } }
  ],
  dogum(O, i) { return [(i % 4 - 1.5) * 2, 0, i < 4 ? -1.6 : .2, PI]; },
  kur(O) {
    const m = this, r = O.rnd; m.kapi = []; m.bilinen = {}; m.varis = 0; m.sonB = 0; m.sonT = 0; m.duduk = 0; m.kp = null; m.bit = BIT;
    /* zemin ve kenarlar */
    const z = O.parca('sabit', [0, 0, 0]), bas = -3, son = BIT + 8, L = son - bas, orta = -(bas + son) / 2;
    z._c(G.RAPIER.ColliderDesc.cuboid(5.3, .4, L / 2), { p: [0, -.4, orta] });
    if (z.y) for (let s = bas; s < son; s += 2) z.y.kutu([10.6, .8, Math.min(2.02, son - s)], (s - bas) % 4 ? KREM : '#fde9cc', { p: [0, -.4, -(s + Math.min(2, son - s) / 2)], r: .12 });
    for (const x of [-5.55, 5.55]) { z._c(G.RAPIER.ColliderDesc.cuboid(.3, 2.5, L / 2), { p: [x, 2.5, orta], surt: 0 }); if (z.y) z.y.kutu([.55, .8, L], LILA, { p: [x, .25, orta], r: .25 }); }
    for (const s of [bas, son]) z._c(G.RAPIER.ColliderDesc.cuboid(5.3, 2.5, .3), { p: [0, 2.5, -s] });
    if (z.y) { /* bitiş kemeri */
      for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++) z.y.kutu([.5, .03, .5], (i + j) % 2 ? KOYU : '#ffffff', { p: [-4.75 + i * .5, .01, -(BIT + j * .5)], r: .01 });
      for (const x of [-5.2, 5.2]) z.y.sil(.3, 4.2, PEMBE, { p: [x, 2.1, -BIT], r: .12 });
      for (let i = 0; i < 13; i++) z.y.kure(.45, PK.RENK[i % 8], { p: [-4.8 + i * .8, 4.3 + Math.sin(i / 12 * PI) * .7, -BIT], seg: 14, seg2: 10 });
    }
    z.bitir();
    for (let i = 0; i < SIRA; i++) {
      const s = sS(i), acik = r.kar([0, 1, 2, 3, 4]).slice(0, GERCEK[i]), renk = KAPI[i % 5];
      const d = O.parca('sabit', [0, 0, -s]);
      for (let x = -5; x <= 5; x += 2) { d.kutu([.2, 2.7, .55], KREM, { p: [x, 1.35, 0], r: .09 }); if (d.y) d.y.kure(.2, renk, { p: [x, 2.82, 0], seg: 12, seg2: 8 }); }
      d.bitir();
      const sira = XS.map((x, j) => {
        const p = O.parca('sabit', [x, 0, -s]);
        p.kutu([1.82, 2.4, .36], renk, { p: [0, 1.2, 0], r: .14 });
        if (p.y) { p.y.kutu([1.3, .75, .42], KREM, { p: [0, 1.7, 0], r: .12 }); p.y.kutu([1.3, .75, .42], KREM, { p: [0, .65, 0], r: .12 }); p.y.kure(.12, KOYU, { p: [.62, 1.18, .24], seg: 10, seg2: 8 }); }
        p.bitir();
        return { p, gercek: acik.includes(j), acik: false, iz: null, ek: null };
      });
      for (const k of sira) if (!k.gercek) {
        const x = XS[sira.indexOf(k)], iz = k.iz = O.parca('sabit', [x, 0, -s]);
        if (iz.y) for (const a of [.75, -.75]) iz.y.kutu([1.5, .2, .06], KOYU, { p: [0, 1.25, .25], q: PK.eul(0, 0, a), r: .03 });
        iz.bitir(); iz.goster(false);
      }
      const tj = acik[0], tx = XS[tj];
      if (TRAMBOLIN.includes(i)) {
        const c = O.parca('sabit', [tx, 0, -(s + 3)]); c._c(G.RAPIER.ColliderDesc.cylinder(.05, .85), { p: [0, -.02, 0], zem: { sek: 12 } }); c.bitir();
        const g = sira[tj].ek = O.parca('sabit', [tx, 0, -(s + 3)]); if (g.y) { g.y.halka(.82, .16, PEMBE, { p: [0, .08, 0], q: PK.eul(PI / 2, 0, 0), seg: 28 }); g.y.sil(.72, .06, KOYU, { p: [0, .05, 0], r: .02, seg: 28 }); g.y.sil(.28, .07, SARI, { p: [0, .06, 0], r: .02 }); } g.bitir(); g.goster(false);
      } else if (BANT.includes(i)) {
        const c = O.parca('sabit', [tx, 0, -(s + 2.8)]); c._c(G.RAPIER.ColliderDesc.cuboid(.8, .05, 2), { p: [0, -.03, 0], zem: { akis: [0, -3.5] } }); c.bitir();
        const g = sira[tj].ek = O.parca('sabit', [tx, 0, -(s + 2.8)]); if (g.y) { g.y.kutu([1.6, .05, 4], NANE, { p: [0, .02, 0], r: .02 }); for (let n = 0; n < 4; n++) for (const a of [-1, 1]) g.y.kutu([.7, .04, .18], '#ffffff', { p: [a * .24, .06, 1.4 - n * .95], q: PK.eul(0, -a * .7, 0), r: .02 }); } g.bitir(); g.goster(false);
      }
      m.kapi.push(sira);
    }
    if (O.sahne) this.dekor(O);
  },
  dekor(O) {
    const r = PK.zar(57);
    O.su = PK.su(O.sahne, O.ort, { y: -2.4, b: [180, BIT + 160], c: [0, -BIT / 2], seg: 80, sig: '#8fd9df', derin: '#4f9fce', dalga: .12, ayna: O.kal === 'yuksek' });
    const y = new PK.Yapi();
    for (let s = -2; s < BIT + 25; s += 5) for (const a of [-1, 1]) { const x = a * (10 + r() * 9), z = -s - r() * 3, R = 1.2 + r() * 1.8; y.kure(R, KAPI[Math.floor(r() * 5)], { p: [x, -2.4, z], s: [1, .7 + r() * .6, 1], seg: 18, seg2: 12 }); y.kure(R * .5, KREM, { p: [x + R * .5, -2.4 + R * .55, z], seg: 12, seg2: 8 }); }
    O.sahne.add(y.mesh({ golge: false }));
  },
  adim(O) {
    const m = this, t = O.t;
    for (const p of O.oy) {
      if (!p.canli || p.uzak || p.gizli || p.durum === D.BEKLE) continue;
      const s = -p.p.z, i = Math.ceil((s - ILK) / ARA); if (i < 0 || i >= SIRA || p.p.y > 3) continue;
      const d = sS(i) - s; if (d <= 0 || d > .95) continue;
      const v = p.b.linvel(); if (!(v.z < -2 || (d < .62 && p.gir.z < -.4))) continue;
      const j = kis(Math.round(p.p.x / 2) + 2, 0, 4), k = m.kapi[i][j]; if (k.acik || Math.abs(p.p.x - XS[j]) > .98) continue;
      if (k.gercek) { if (O.host) O.olay('kir', [i, j, p.i], true); else kir(O, m, i, j); }
      else if (O.host && d < .8 && !(p.kapiT > t) && p.durum !== D.TUTULU) { p.kapiT = t + .7; O.darbe(p, 0, 2.2, 4.6, 1, .9); O.olay('duvar', [i, j, p.i], true); }
    }
    /* trambolinde zıplama tuşu basılı değilken de tam yükselsin */
    for (const p of O.oy) if (!p.uzak && p.zipT > .15 && p.b.linvel().y > 9) p.firlat = true;
  },
  olay(O, ad, d) {
    const m = this;
    if (ad === 'kir') { kir(O, m, d[0], d[1]); return; }
    if (ad === 'duvar') {
      const k = m.kapi[d[0]][d[1]]; m.bilinen[d[0] + ':' + d[1]] = 1; k.iz.goster(true);
      if (O.sahne) { G.PK.ses('carp', .8, 70); O.efekt.sac(XS[d[1]], 1.3, -sS(d[0]) + .3, 8, ['#ffffff', SARI], .8, { g: 5 }); }
      return;
    }
    if (ad === 'var') {
      const p = O.oy[d[0]]; if (!p) return; p.bitis = d[2]; p.vs = d[1];
      if (O.sahne) { if (d[0] === O.ben) G.PK.UI.yazi(d[1] === 1 ? 'BİRİNCİ!' : d[1] + '. oldun!', -1); G.PK.ses('gol', d[0] === O.ben ? 1 : .4); O.efekt.sac(0, 3.5, -BIT, 30, PK.RENK, 1.4, { g: 4 }); }
      return;
    }
    if (ad === 'duduk') { for (const p of O.oy) p.hizK = 0; if (O.sahne) { G.PK.ses('duduk'); G.PK.UI.say('BİTTİ!'); } }
  },
  hakem(O) {
    const m = this, t = O.t, L = O.oy;
    for (const p of L) {
      const s = -p.p.z; p.enS = Math.max(p.enS || 0, s);
      if (p.p.y < -3) O.dogur(p, 1, [0, 0, -Math.max(0, p.enS - 3), PI]);
      if (s > BIT && !p.bitis && !m.duduk && !p.gizli) { p.bitis = t; O.olay('var', [p.i, ++m.varis, +t.toFixed(2)], true); }
    }
    const bi = L.filter(p => p.bitis), ins = L.filter(p => !p.bot), insBitti = ins.length && ins.every(p => p.bitis);
    if (bi.length && !m.sonB) m.sonB = t;
    if (!m.sonT && (bi.length === L.length || t > this.sure || (m.sonB && t > m.sonB + 20) || (insBitti && t > Math.max(...ins.map(p => p.bitis)) + 6))) m.sonT = t;
    if (m.sonT && !m.duduk) { m.duduk = 1; O.olay('duduk', 0, true); }
    if (m.sonT && t > m.sonT + 2.5) { O.rekor = {}; bi.forEach(p => O.rekor[p.i] = +p.bitis.toFixed(2)); O.bitti = PK.sirala(L.map(p => p.i), i => { const p = L[i]; return p.bitis ? 1e6 - p.bitis : p.enS + i * 1e-3; }); }
  },
  deger(O, p) { return p.bitis ? p.vs + '.' : ''; },
  bot(O, p, dt) {
    const m = this, z = p.z, g = p.gir, s = -p.p.z, x = p.p.x;
    if (z.kayma == null) { z.kayma = (O.sans() - .5) * .5; z.hed = {}; z.bek = 0; z.sab = .3 + O.sans() * 1.3 * z.bec; z.son = 0; z.tak = 0; }
    g.tut = 0;
    if (p.bitis) { if (s < BIT + 3 + (p.i % 3)) B.git(p, (p.i % 4 - 1.5) * 2, -(BIT + 4.5), .7, O); else B.dur(p); if (O.sans() < dt * .7) B.zip(p); return; }
    const i = Math.max(0, Math.ceil((s - ILK) / ARA));
    if (i >= SIRA || (!p.yerde && p.p.y > 1.8)) { B.git(p, kis(x, -4, 4), p.p.z - 3, 1, O); return; }
    const sira = m.kapi[i], d = sS(i) - s; let j = -1, en = 1e9;
    sira.forEach((k, n) => { if (k.acik) { const u = Math.abs(XS[n] - x); if (u < en) { en = u; j = n; } } });
    const acik = j >= 0;
    if (!acik) {
      j = z.hed[i];
      if (j == null || m.bilinen[i + ':' + j]) { let es = -1e9; sira.forEach((k, n) => { if (m.bilinen[i + ':' + n]) return; const sk = O.sans() * 3 - Math.abs(XS[n] - x) * .45; if (sk > es) { es = sk; j = n; } }); z.hed[i] = j; z.bek = 0; }
    }
    const tx = XS[j] + z.kayma * (acik ? 1 : .6);
    /* önde biri aynı kapıya gidiyorsa bırak o denesin; yakındaysa omuzla */
    let on = null; if (!acik) for (const o of O.oy) { if (o === p || o.gizli || o.bitis) continue; const od = sS(i) + o.p.z; if (od > 0 && od < d - .2 && Math.abs(o.p.x - XS[j]) < 1.1 && d < 4.5) { on = o; break; } }
    if (on && Math.hypot(on.p.x - x, on.p.z - p.p.z) < 1.4 && O.sans() < dt * (1 + z.bec * 3)) { p.yaw = Math.atan2(on.p.x - x, on.p.z - p.p.z); B.it(p); }
    if (on && z.bek < z.sab) { z.bek += dt; if (d < 2.2) { B.git(p, tx + 1, -(sS(i) - 2.4), .6, O); return; } }
    /* önce kapının hizasına, sonra dümdüz içine */
    if (Math.abs(x - XS[j]) > .65 && d < 3) B.git(p, tx, -(sS(i) - 1.8), 1, O);
    else B.git(p, tx, -(sS(i) + 1.2), 1, O);
    /* sıkışırsa zıpla */
    z.tak += dt; if (z.tak > 1.5) { if (s - z.son < .3 && s - z.son > -.3) { B.zip(p); z.kayma = (O.sans() - .5) * .8; } z.tak = 0; z.son = s; }
  },
  kam(O, kam, dt, o) {
    const m = this; let b = O.oy[o.ben]; if (!b) return false;
    if (b.bitis && O.t > b.bitis + 3) { let en = null; for (const p of O.oy) if (!p.bitis && !p.gizli && (!en || p.R.z < en.R.z)) en = p; if (en) b = en; }
    const R = b.R;
    if (o.fps && b.i === o.ben && !b.bitis) { const y = o.bak[0]; o.yon(y); kam.fov = 76; kam.updateProjectionMatrix(); kam.position.set(R.x - Math.sin(y) * .12, R.y + .62, R.z - Math.cos(y) * .12); kam.rotation.order = 'YXZ'; kam.rotation.set(o.bak[1] - .12, y, 0); m.kp = null; O.ort.golge(R.x, 0, R.z - 7, 16); return true; }
    o.yon(0); const u = kam.aspect < 1 ? 1.45 : 1, hedef = new T.Vector3(R.x * .5, 7.2 * u, R.z + 8.2 * u);
    if (!m.kp) m.kp = hedef.clone();
    const a = 1 - Math.exp(-dt * 5); m.kp.x = lerp(m.kp.x, hedef.x, a); m.kp.y = lerp(m.kp.y, hedef.y, a); m.kp.z = lerp(m.kp.z, hedef.z, a);
    kam.fov = 50; kam.updateProjectionMatrix(); kam.position.copy(m.kp); kam.up.set(0, 1, 0); kam.lookAt(m.kp.x, m.kp.y - 6.9 * u, m.kp.z - 11.8 * u); O.ort.golge(0, 0, R.z - 4, 19); return true;
  }
});
})(typeof window !== 'undefined' ? window : globalThis);
