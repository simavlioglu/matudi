/* Sal Savaşı: iki takım, iki sal; birlikte kürek, dümen, dalga, kaya ve mancınık */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, E = PK.eul, C = PK.dekor, kis = PK.kis, PI = Math.PI;
const SON = 105, SERIT = 4.6, GEN = 3.2, VURUS = 1.1, DT = PK.DT;
const YER = [[1.1, -.85], [1.1, .85], [-1, -.85], [-1, .85]];
const merkez = k => k ? SERIT : -SERIT;
/* vuruş anına uzaklık (sn) */
const fark = t => { const f = t % VURUS; return Math.min(f, VURUS - f); };

PK.oyun({
  id: 'sal', raund: 3, ad: 'Sal Savaşı', alt: 'Birlikte kürek çek, bitişe ilk var', renk: '#2a9fc4', renk2: '#ffe6a3', sure: 80, ortam: 'kumsal', muzik: 330, takim: true, tozRenk: '#dff4f6', hareketAd: 'Dümen',
  tusAd: ['Kürek', 'Mancınık', 'Tut', 'Eğil'], tuslar: [['Boşluk', 'Halka daralınca kürek çek'], ['Sol tık / E', 'Mancınık at'], ['W S', 'Dümen']],
  kamera: { yon: [0, 1, .9], min: 18, max: 30, fov: 42, h: [10, 0, 0], mer: .2 },
  kurallar: [
    { b: 'Birlikte kürek çek', y: 'Halka salın üstünde daralınca Boşluk. Aynı anda çekince sal uçar.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .76, u = (t % VURUS) / VURUS; deniz(c, w, h, y); salCiz(c, w * .5, y, '#ff6b57'); Q.ayi(c, w * .42, y - 12, .85, '#ff6b57', u < .25 ? 'it' : 'tut', u); Q.ayi(c, w * .58, y - 12, .85, '#ff6b57', u < .25 ? 'it' : 'tut', u); halka(c, w * .5, h * .24, 8 + (1 - u) * 30, '#ffc21e'); halka(c, w * .5, h * .24, 9, '#ffffff'); } },
    { b: 'Dümeni tut', y: 'W ve S ile yön ver. Kayaya çarpma, dalgaya karşı koy.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .76, z = Math.sin(t * 1.6) * 18; deniz(c, w, h, y); Q.e(c, w * .76, y - 6, 26, 17, '#8d99a6'); salCiz(c, w * .34, y - 20 + z, '#3aa0ff'); Q.ayi(c, w * .34, y - 32 + z, .85, '#3aa0ff', 'tut', 0); } },
    { b: 'Sol tıkla mancınık', y: 'Rakibin yönünü saptırır. Atan kısa süre kürek çekemez.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .76, u = Q.don(t, 1.8); deniz(c, w, h, y); salCiz(c, w * .2, y, '#ff6b57'); salCiz(c, w * .8, y, '#3aa0ff'); Q.ayi(c, w * .2, y - 12, .85, '#ff6b57', 'it', .3); Q.y(c, w * (.24 + u * .54), y - 40 - Math.sin(u * PI) * 55, 9, '#5b6b7a'); if (u > .9) Q.vurus(c, w * .8, y - 24, 18); } }
  ],
  dogum(O, i) { const k = i % 2, s = YER[(i >> 1) % 4]; return [s[0], .35, merkez(k) + s[1], PI / 2]; },

  kur(O) {
    const m = this, r = O.rnd; O.tutYok = true; O.itYok = true;
    m.sal = [0, 1].map(k => ({ x: 0, z: merkez(k), h: 0, v: 0, sap: 0, at: 6, son: [], kaya: -1, kt: 0 }));
    m.gor = m.sal.map(s => ({ x: s.x, z: s.z, h: 0 }));
    m.dal = 0; m.dt = 0; m.sonraki = 9; m.say = 0; m.kz = [];
    /* iki şeritte aynı kayalar: adil */
    m.kayalar = []; for (let i = 0; i < 5; i++) { const x = 15 + i * 18 + r() * 4, z = (r() - .5) * 4.2, b = .7 + r() * .35; [0, 1].forEach(k => m.kayalar.push({ k, x, z: merkez(k) + z, r: b })); }
    if (O.sahne) this.ciz3(O);
  },
  ciz3(O) {
    const m = this, r = PK.zar(57), y = new PK.Yapi();
    O.su = PK.su(O.sahne, O.ort, { y: 0, b: [280, 180], c: [40, -10], sig: '#62d8d6', derin: '#1f86bc', dalga: .12 });
    PK.baliklar(O.sahne, [8, 30, 52, 74, 96].map((x, i) => [x, 0, i % 2 ? 11.2 : -11.2, 2.2, 1.8]));
    for (const q of m.kayalar) { y.kaya(q.r, '#98a4ae', { p: [q.x, 0, q.z], s: [1, .85, 1], pz: 1 }, r); y.kaya(q.r * .5, '#aeb9c0', { p: [q.x + q.r * .7, -.05, q.z + q.r * .5], pz: 1 }, r); }
    /* şamandıralar, bitiş kapısı */
    for (let x = 0; x <= SON; x += 5) [-SERIT - GEN - 1.4, 0, SERIT + GEN + 1.4].forEach(z => y.kure(.3, x % 10 ? '#fff8ef' : '#ffc531', { p: [x, .12, z], pz: .3 }));
    [-SERIT - GEN - 1.6, SERIT + GEN + 1.6].forEach(z => y.sil(.22, 4.4, '#fff3e0', { p: [SON + 2.4, 2, z] }));
    for (let i = 0; i < 20; i++) y.kutu([.3, .7, .85], i % 2 ? '#33424f' : '#fff8ef', { p: [SON + 2.4, 4, -8.1 + i * .853], r: .05 });
    /* iki kıyı */
    for (let i = 0; i < 16; i++) { const x = -20 + i * 8 + r() * 4, z = -(SERIT + GEN + 9 + r() * 5); y.kaya(3 + r() * 2, '#9fce6c', { p: [x, -1.6, z], s: [1.5, .7, 1], pz: 1 }, r); C.agac(y, [x, .2, z], 1.1 + r() * .7, r); }
    O.sahne.add(y.mesh());
    m.sm = [0, 1].map(k => {
      const s = new PK.Yapi(), renk = k ? '#3aa0ff' : '#ff6b57';
      for (let i = 0; i < 6; i++) s.kap(.27, 4.3, i % 2 ? '#c99361' : '#b98150', { p: [0, .05, -1.38 + i * .552], q: E(0, 0, PI / 2), seg: 12 });
      [-1.6, 1.6].forEach(x => s.kutu([.24, .1, 3.35], '#8a5f3f', { p: [x, .3, 0], r: .04 }));
      s.sil(.07, 2.2, '#fff3e0', { p: [-2.15, 1.3, 0] }).kutu([.9, .6, .06], renk, { p: [-2.62, 2.05, 0], r: .03 });
      s.kutu([.7, .25, .7], '#8a5f3f', { p: [0, .42, 0], r: .08 }).sil(.08, .9, '#8a5f3f', { p: [-.1, .8, 0], q: E(0, 0, .7) }).kure(.24, renk, { p: [-.42, 1.14, 0] });
      const g = new T.Group(); g.add(s.mesh()); O.sahne.add(g); return g;
    });
    m.gm = [0, 1].map(() => { const g = new T.Mesh(new T.SphereGeometry(.34, 14, 10), new T.MeshLambertMaterial({ color: 0x5b6b7a })); g.visible = false; O.sahne.add(g); return g; });
    m.ucan = [null, null];
    const hk = (ri, ro, renk) => { const h = new T.Mesh(new T.RingGeometry(ri, ro, 40).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: renk, transparent: true, opacity: .85, depthWrite: false })); O.sahne.add(h); return h; };
    m.hedef = hk(.62, .72, 0xffffff); m.daral = hk(.9, 1, 0xffc21e);
  },
  basla(O) { for (const p of O.oy) { O.durumYap(p, D.BEKLE); p.b.setEnabled(false); } if (O.host) this.otur(O); },
  /* oyuncuları sallarına oturt */
  otur(O) {
    for (const p of O.oy) {
      const s = this.sal[p.takim], q = YER[(p.i >> 1) % 4], c = Math.cos(s.h), n = Math.sin(s.h), yaw = Math.atan2(c, n);
      p.yaw = yaw; p.b.setTranslation({ x: s.x + q[0] * c - q[1] * n, y: .35 + PK.K.YUK, z: s.z + q[0] * n + q[1] * c }, false); p.b.setRotation({ x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) }, false);
    }
  },
  adim() { },

  olay(O, ad, d) {
    const m = this;
    if (ad === 'say') { m.sal.forEach((s, k) => { if (!O.host) { s.x = d[k * 4]; s.z = d[k * 4 + 1]; s.h = d[k * 4 + 2]; s.v = d[k * 4 + 3]; } }); m.dal = d[8]; return; }
    if (!O.sahne) return;
    const g = m.gor;
    if (ad === 'kr') { const p = O.oy[d[0]]; if (!p) return; const s = g[p.takim], yan = YER[(p.i >> 1) % 4][1] < 0 ? -1.9 : 1.9, x = s.x - Math.sin(s.h) * yan, z = s.z + Math.cos(s.h) * yan; O.efekt.sac(x, .2, z, d[1] ? 9 : 4, ['#ffffff', '#c9f1f3'], .6, { g: 5 }); if (O.su) O.su.halka(x, z, .5); if (d[0] === O.ben) G.PK.ses(d[1] ? 'puan' : 'su', .5); }
    if (ad === 'gulle') { m.ucan[d[0]] = { t: 0 }; G.PK.ses('firlat', .7); }
    if (ad === 'sicra') { const s = g[d]; O.efekt.sicrat(s.x, 0, s.z, 1.2); if (O.su) O.su.halka(s.x, s.z, 1.2); G.PK.ses('su', .8); if (O.oy[O.ben] && O.oy[O.ben].takim === d) O.sarsil(.18); }
    if (ad === 'carpti') { const s = g[d]; O.efekt.sac(s.x + 2, .5, s.z, 10, ['#ffffff', '#dfe6e6'], .7, { g: 5 }); G.PK.ses('carp', .7); if (O.oy[O.ben] && O.oy[O.ben].takim === d) O.sarsil(.2); }
  },

  hakem(O, dt) {
    const m = this, t = O.t, giris = [[[], []], [[], []]];
    if (t > m.sonraki) { m.sonraki = t + 9 + O.sans() * 4; m.dal = O.sans() < .5 ? -1 : 1; m.dt = 2.4; O.olay('yaz', [-1, m.dal < 0 ? 'Dalga! Yukarı itiyor' : 'Dalga! Aşağı itiyor', '#2a9fc4']); }
    if (m.dt > 0) { m.dt -= dt; if (m.dt <= 0) m.dal = 0; }
    for (const p of O.oy) {
      const s = m.sal[p.takim], e = m.kz[p.i] || (m.kz[p.i] = { zip: 0, it: 0, bek: 0, don: 0, vur: -1, sapma: 0 });
      let zip = !!p.gir.zip, it = !!p.gir.it, yon = p.gir.z;
      if (p.bot) { const b = this.botKarar(O, p, e); zip = b.zip; it = b.it; yon = b.yon; }
      if (Math.abs(yon) > .2) giris[p.takim][p.bot ? 1 : 0].push(kis(yon, -1, 1));
      if (zip && !e.zip && t > e.bek && t > e.don) {
        const tam = fark(t) < .2; s.son = s.son.filter(q => t - q.t < .4 && q.i !== p.i);
        const boy = O.oy.filter(q => q.takim === p.takim).length, guc = (tam ? 1.55 : .8) * (1 + .4 * s.son.length / Math.max(1, boy - 1));
        s.v = Math.min(4.2, s.v + 1.15 / boy * guc); s.son.push({ i: p.i, t }); e.bek = t + .7; p.itT = 0; O.olay('kr', [p.i, tam ? 1 : 0]);
      }
      if (it && !e.it && t > s.at && t > e.don) { s.at = t + 8; e.don = t + 2.2; const r = 1 - p.takim; m.sal[r].gel = { t: t + 1, yon: O.sans() < .5 ? -1 : 1 }; p.itT = 0; O.olay('gulle', [p.takim, p.i]); O.olay('art', [p.i, 'Ateş!', '#ffd451']); }
      e.zip = zip; e.it = it;
    }
    m.sal.forEach((s, k) => {
      const l = giris[k][0].length ? giris[k][0] : giris[k][1], yon = l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0;
      if (s.gel && t > s.gel.t) { s.h = kis(s.h + s.gel.yon * .42, -.7, .7); s.v *= .8; s.gel = null; O.olay('sicra', k); }
      s.h = kis(s.h + (yon * 1.1 - s.h * .35) * dt, -.7, .7);
      s.v *= Math.exp(-.6 * dt);
      const hz = s.v + .12; /* hafif akıntı: tur hep biter */
      s.x += Math.cos(s.h) * hz * dt; s.z += (Math.sin(s.h) * hz + m.dal * .9) * dt;
      const c = merkez(k); if (Math.abs(s.z - c) > GEN) { s.z = c + kis(s.z - c, -GEN, GEN); s.h *= Math.exp(-3 * dt); s.v *= Math.exp(-.35 * dt); }
      if (t > s.kt) for (const q of m.kayalar) if (q.k === k && Math.abs(q.x - s.x) < q.r + 2 && Math.abs(q.z - s.z) < q.r + 1.3) { s.kt = t + 1.4; s.v *= .3; const yan = s.z >= q.z ? 1 : -1; s.z = q.z + yan * (q.r + 1.35); s.h = yan * .2; O.olay('carpti', k); break; }
    });
    this.otur(O);
    if (t >= m.say) { m.say = t + .1; const d = []; for (const s of m.sal) d.push(+s.x.toFixed(2), +s.z.toFixed(2), +s.h.toFixed(3), +s.v.toFixed(2)); d.push(m.dal); O.olay('say', d); }
    const [a, b] = m.sal.map(s => s.x);
    if (a >= SON || b >= SON || t > m.sure) { const g = k => O.oy.filter(p => p.takim === k).map(p => p.i); O.bitti = Math.abs(a - b) < .01 ? [O.oy.map(p => p.i)] : a > b ? [g(0), g(1)] : [g(1), g(0)]; }
  },

  /* bot: ritme göre kürek, önündeki kayadan kaç, ara sıra mancınık */
  botKarar(O, p, e) {
    const m = this, t = O.t, s = m.sal[p.takim], z = p.z;
    if (z.bec == null) z.bec = O.sans.ar(.45, .92);
    let zip = false, it = false;
    const no = Math.round(t / VURUS);
    if (e.vur !== no) { e.vur = no; e.sapma = O.sans() < .1 ? 9 : (O.sans() - .5) * (1.05 - z.bec) * .7; }
    if (e.cek !== no && t >= no * VURUS + e.sapma) { e.cek = no; zip = true; }
    let hz = merkez(p.takim);
    for (const q of m.kayalar) if (q.k === p.takim && q.x > s.x - 1 && q.x < s.x + 8 && Math.abs(q.z - s.z) < q.r + 1.8) { const c = merkez(q.k); hz = q.z + (q.z > c ? -1 : 1) * (q.r + 2); break; }
    const yon = kis((hz - s.z) * .5 - s.h * 1.6 - m.dal * .6, -1, 1);
    if (t > s.at && t > 7 && O.sans() < DT * .07) it = true;
    return { zip, it, yon };
  },
  bot() { },
  takimDeger(O, k) { return Math.min(100, Math.round(this.sal[k].x / SON * 100)); },
  deger(O, p, son) { return son ? '%' + this.takimDeger(O, 0) + ' - %' + this.takimDeger(O, 1) : ''; },

  kam(O, kam, dt, o) {
    const m = this, b = O.oy[o.ben], k = b ? b.takim || 0 : 0, s = m.gor[k], f = kam.aspect < 1 ? 1.55 : 1;
    const hx = s.x + 4, hz = s.z * .3; if (m.kx == null) { m.kx = hx; m.kz2 = hz; } const a = 1 - Math.exp(-dt * 4); m.kx += (hx - m.kx) * a; m.kz2 += (hz - m.kz2) * a;
    kam.fov = 42; kam.updateProjectionMatrix(); kam.up.set(0, 1, 0); kam.position.set(m.kx, 19 * f, m.kz2 + 17 * f); kam.lookAt(m.kx, 0, m.kz2); if (O.ort) O.ort.golge(m.kx, 0, m.kz2, 16); return true;
  },
  kare(O, dt) {
    const m = this; m.ft = (m.ft || 0) + dt; if (!m.sm) return;
    m.sal.forEach((s, k) => {
      const g = m.gor[k], a = 1 - Math.exp(-dt * 12);
      if (!O.host && !O.dur) { s.x += Math.cos(s.h) * (s.v + .12) * dt; }
      g.x += (s.x - g.x) * a; g.z += (s.z - g.z) * a; g.h += (s.h - g.h) * a;
      const q = m.sm[k]; q.position.set(g.x, Math.sin(m.ft * 2 + k * 2) * .04, g.z); q.rotation.set(Math.sin(m.ft * 1.6 + k) * .02 + m.dal * .05, -g.h, 0);
      if (s.v > 1 && Math.random() < dt * s.v * 5) O.efekt.at(g.x - 2.4, .15, g.z + (Math.random() - .5) * 2.4, -1, .8, 0, .07, '#ffffff', .6, { g: 3 });
      const u = m.ucan[k], top = m.gm[k]; if (u) { u.t += dt; const r = m.gor[1 - k], v = Math.min(1, u.t); top.visible = true; top.position.set(g.x + (r.x - g.x) * v, 1.2 + Math.sin(v * PI) * 4, g.z + (r.z - g.z) * v); if (u.t >= 1) { m.ucan[k] = null; top.visible = false; } }
    });
    const b = O.oy[O.ben], k = b ? b.takim || 0 : 0, g = m.gor[k], f = 1 - (O.t % VURUS) / VURUS;
    m.hedef.position.set(g.x + 3.4, .5, g.z); m.daral.position.copy(m.hedef.position); m.daral.scale.setScalar(.72 + f * .9); m.hedef.scale.setScalar(fark(O.t) < .2 ? 1.25 : 1);
  }
});
function deniz(c, w, h, y) { c.fillStyle = '#5cc8d4'; c.fillRect(0, y - 3, w, h); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(0, y - 3, w, 4); }
function salCiz(c, x, y, r) { const Q = PK.ciz; Q.k(c, x - 40, y - 12, 80, 16, 8, '#c99361'); Q.k(c, x - 40, y - 4, 80, 8, 4, '#a9744a'); Q.k(c, x - 36, y - 40, 4, 30, 2, '#fff3e0'); Q.k(c, x - 52, y - 40, 18, 12, 3, r); }
function halka(c, x, y, r, renk) { c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.lineWidth = 4; c.strokeStyle = renk; c.stroke(); }
})(typeof window !== 'undefined' ? window : globalThis);
