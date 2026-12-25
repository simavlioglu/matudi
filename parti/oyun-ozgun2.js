/* Obur Yıldız ve Ejder Mağarası. */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, kis = PK.kis, PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot;
const renkI = (O, i) => { const b = O.kadro && O.kadro[i]; return PK.RENK[b && b.renk != null ? b.renk : i]; };
const Cl = r => new T.Color(r).convertSRGBToLinear();
const mal = (r, o) => new T.MeshStandardMaterial(Object.assign({ color: Cl(r), roughness: .5 }, o));
const kart = (b, y, ek) => ({ b, y, ciz(c, w, h, t) { const Q = PK.ciz, z = h * .82; Q.zemin(c, w, h, z, '#3a2a58', '#1d1430'); Q.yazi(c, ek, w * .68, h * .42, 38, '#fff', '#17324a'); Q.ayi(c, w * (.2 + Q.don(t, 2) * .2), z, 1, '#3aa0ff', 'kos', t); } });
function ada(O, r, renk, kenar) {
  const a = O.parca('sabit'), R = G.RAPIER; a._c(R.ColliderDesc.cylinder(.5, r), { p: [0, -.5, 0] });
  for (let i = 0; i < 32; i++) { const q = i / 32 * TAU; a._c(R.ColliderDesc.cuboid(r * .11, 3, .2), { p: [sin(q) * (r + .2), 3, cos(q) * (r + .2)], q: PK.eul(0, q, 0) }); }
  const y = a.y;
  if (y) { y.sil([r, r], .5, renk, { p: [0, -.26, 0], seg: 60, r: .2 }); y.sil([r * .6, r * .98], 3, '#3a2f5a', { p: [0, -2, 0], seg: 40, r: .3 }); for (let i = 0; i < 24; i++) { const q = i / 24 * TAU; y.sil(.13, .9, '#5a4a8a', { p: [sin(q) * (r + .1), .4, cos(q) * (r + .1)] }); y.kure(.2, kenar, { p: [sin(q) * (r + .1), .95, cos(q) * (r + .1)], isi: .9 }); } }
  a.bitir();
}

/* ---------- OBUR YILDIZ: topla büyü, küçükleri yut ---------- */
const OR = 11, KIRINTI = 34;
PK.oyun({
  id: 'obur', ad: 'Obur Yıldız', alt: 'Topla büyü, senden küçüğü yut', renk: '#ffb02e', renk2: '#ff5fa2', sure: 70, ortam: 'gece', muzik: 300, tozRenk: '#fff3c0', tuslar: [['WASD', 'Yürü'], ['Sol tık / E', 'Atıl (biraz küçülürsün)']],
  kamera: { yon: [0, 1.4, 1], min: 24, max: 33, fov: 44, h: [0, 0, .5], mer: .05 },
  kurallar: [kart('Kırıntı topla', 'Halkan topladıkça büyür. Büyüdükçe yavaşlarsın.', '✦'), kart('Küçüğü yut', 'Halkası senden belirgin küçük olana değ: yarısı senin.', '◎'), kart('Atıl ve kaç', 'Sol tıkla fırla. Süre bitince en büyük kazanır.', '👑')],
  dogum(O, i, n) { const a = i / n * TAU; return [sin(a) * 8, 0, cos(a) * 8, a + PI]; },
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = O.itYok = true; m.boy = Array(n).fill(10); m.bek = Array(n).fill(0); m.koru = Array(n).fill(3); m.kr = []; m.gec = []; m.son = 0; m.yay = 0;
    for (let k = 0; k < KIRINTI; k++) m.kr.push(null);
    ada(O, OR, '#241a4a', '#ffd451');
    if (O.sahne) {
      m.km = new T.InstancedMesh(new T.OctahedronGeometry(.26), mal('#ffd451', { emissive: 0x665000 }), KIRINTI); m.km.frustumCulled = false; O.sahne.add(m.km);
      m.hl = Array.from({ length: n }, (_, i) => { const c = renkI(O, i), g = new T.Group(); const h = new T.Mesh(new T.TorusGeometry(1, .08, 10, 48), new T.MeshBasicMaterial({ color: Cl(c) })); h.rotation.x = PI / 2; const d = new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ color: Cl(c), transparent: true, opacity: .22, depthWrite: false })); d.rotation.x = -PI / 2; g.add(h, d); O.sahne.add(g); return g; });
    }
  },
  r(i) { return Math.min(2.5, .55 + Math.sqrt(this.boy[i]) * .17); },
  yeni(O, k) { const a = O.sans() * TAU, r = Math.sqrt(O.sans()) * (OR - 1); O.olay('kr', [k, +(sin(a) * r).toFixed(1), +(cos(a) * r).toFixed(1)], true); },
  olay(O, e, d) {
    if (e === 'kr') this.kr[d[0]] = d[1] > 900 ? null : [d[1], d[2]];
    if (e === 'by') this.boy = d;
    if (e === 'yut' && O.sahne) { const p = O.oy[d[1]]; O.efekt.sac(p.p.x, p.p.y + .3, p.p.z, 34, [renkI(O, d[1]), '#ffd451', '#ffffff'], 1.6); PK.UI.art(d[0], 'HAM!', '#ffd451'); PK.UI.art(d[1], 'yutuldun', '#ff5f7a'); PK.ses('gol', .6); if (d[0] === O.ben || d[1] === O.ben) O.sarsil(.3); }
  },
  itNesne(O, p) { const m = this, i = p.i; if (O.t < m.bek[i] || p.durum >= D.BAYGIN) return true; m.bek[i] = O.t + 2.2; const a = p.yaw, v = p.b.linvel(); p.b.setLinvel({ x: sin(a) * 14, y: v.y + 1, z: cos(a) * 14 }, true); if (O.host && m.boy[i] > 8) { m.boy[i] -= 2; m.yay = 0; } return true; },
  hakem(O) {
    const m = this, t = O.t; if (t > m.sure) { O.bitti = PK.sirala(O.oy.map(p => p.i), i => m.boy[i]); return; }
    if (!m.ilk) { m.ilk = 1; for (let k = 0; k < KIRINTI; k++) m.yeni(O, k); }
    if (!m.son && t > m.sure - 15) { m.son = 1; O.olay('yaz', [-1, 'Yıldız yağmuru! Kırıntılar 2 kat', '#ff5fa2'], true); }
    let degisti = false; const kat = m.son ? 2 : 1; for (let k = 0; k < KIRINTI; k++) if (m.gec[k] && m.gec[k] < t) { m.gec[k] = 0; m.yeni(O, k); }
    for (const p of O.oy) {
      const i = p.i, r = m.r(i); if (p.p.y < -3) { O.isinla(p, 0, .2, 0, 0); continue; } p.hizK = kis(1.16 - (r - 1) * .2, .8, 1.12);
      for (let k = 0; k < KIRINTI; k++) { const q = m.kr[k]; if (q && hypot(p.p.x - q[0], p.p.z - q[1]) < r) { m.boy[i] += kat; degisti = true; O.olay('kr', [k, 999, 999], true); m.gec[k] = t + 5; } }
      for (const o of O.oy) if (o !== p && m.koru[o.i] < t && m.boy[i] > m.boy[o.i] * 1.12 + 2 && hypot(p.p.x - o.p.x, p.p.z - o.p.z) < r * .75) {
        const pay = Math.min(Math.ceil(m.boy[o.i] * .5), m.boy[o.i] - 8); if (pay <= 0) continue; m.boy[i] += pay; m.boy[o.i] -= pay; m.koru[o.i] = t + 3; degisti = true;
        O.olay('yut', [i, o.i], true); const a = O.sans() * TAU; O.isinla(o, sin(a) * 8.5, .2, cos(a) * 8.5, a + PI);
      }
    }
    if ((degisti || m.yay === 0) && t > m.yay) { m.yay = t + .15; O.olay('by', m.boy.slice(), true); }
  },
  bot(O, p, dt) {
    const m = this, i = p.i, z = p.z; let kac = null, av = null;
    for (const o of O.oy) if (o !== p) { const d = hypot(p.p.x - o.p.x, p.p.z - o.p.z); if (m.boy[o.i] > m.boy[i] * 1.25 + 2 && d < m.r(o.i) + 2.5 && (!kac || d < kac.d)) kac = { d, o }; if (m.boy[i] > m.boy[o.i] * 1.25 + 2 && m.koru[o.i] < O.t && d < 6 && (!av || d < av.d)) av = { d, o }; }
    if (kac) { const dx = p.p.x - kac.o.p.x, dz = p.p.z - kac.o.p.z, u = hypot(dx, dz) || 1; let x = p.p.x + dx / u * 4, y = p.p.z + dz / u * 4; if (hypot(x, y) > OR - 1) { x = -dz / u * 6; y = dx / u * 6; } B.git(p, x, y, 1, O); if (kac.d < m.r(kac.o.i) + 1 && O.sans() < dt * z.bec * 4) B.it(p); return; }
    if (av) { B.git(p, av.o.p.x, av.o.p.z, 1, O); if (av.d < 3.5 && O.sans() < dt * z.bec * 3) B.it(p); return; }
    let en = null; for (const q of m.kr) if (q) { const d = hypot(p.p.x - q[0], p.p.z - q[1]); if (!en || d < en.d) en = { d, q }; } if (en) B.git(p, en.q[0], en.q[1], .7 + z.bec * .3, O);
  },
  kare(O) {
    const m = this; if (!m.km) return; const M = new T.Matrix4(), qt = new T.Quaternion().setFromEuler(new T.Euler(0, O.t * 2, 0)), v = new T.Vector3(), s = new T.Vector3();
    m.kr.forEach((q, k) => { s.setScalar(q ? 1 : 0); v.set(q ? q[0] : 0, .45 + sin(O.t * 3 + k) * .1, q ? q[1] : 0); M.compose(v, qt, s); m.km.setMatrixAt(k, M); }); m.km.instanceMatrix.needsUpdate = true;
    m.hl.forEach((g, i) => { const p = O.oy[i], r = m.r(i); g.position.set(p.R.x, .06 + i * .004, p.R.z); const c = g.scale.x, h = c + (r - c) * .15; g.scale.set(h, 1, h); g.visible = p.canli; });
  },
  deger(O, p) { return String(this.boy[p.i]); },
  kadraj() { return [[-OR, 0, -OR], [OR, 0, -OR], [-OR, 0, OR], [OR, 0, OR]]; }
});

/* ---------- EJDER MAĞARASI: kal ve zenginleş ya da kaç ve cebe koy ---------- */
const ER = 9, CIKIS = 5.8, TUR_SAY = 6;
PK.oyun({
  id: 'ejder', ad: 'Ejder Mağarası', alt: 'Ganimet büyüyor… ne zaman kaçacaksın?', renk: '#d9533a', renk2: '#ffd451', sure: 95, ortam: 'gece', muzik: 190, tozRenk: '#ffd9a0', tuslar: [['WASD', 'Yürü'], ['Sol tık / E', 'İt']],
  kamera: { yon: [0, 1.35, 1], min: 21, max: 30, fov: 44, h: [0, .5, .5], mer: .05 },
  kurallar: [kart('Altın topla', 'Mağaranın ortasında kaldıkça kesen dolar. Ortası daha çok verir.', '💰'), kart('Kaç ve sakla', 'Yeşil halkanın dışına çıkarsan kese senin. Dolu kese ağırlaştırır!', '🚪'), kart('Ejder uyanırsa', 'İçeride kalan keseyi kaybeder. Rakibini içeri it!', '🐲')],
  dogum(O, i, n) { const a = i / n * TAU; return [sin(a) * 7.4, 0, cos(a) * 7.4, a + PI]; },
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.kasa = Array(n).fill(0); m.kese = Array(n).fill(0); m.tur = 0; m.faz = 'ara'; m.ft = 3; m.acc = Array(n).fill(0); m.yay = 0; m.cikti = Array(n).fill(false); m.ofke = 0;
    ada(O, ER, '#4a3040', '#ff8a3a');
    if (O.sahne) {
      const halka = (r, k, c) => { const h = new T.Mesh(new T.TorusGeometry(r, k, 8, 100), new T.MeshBasicMaterial({ color: Cl(c) })); h.rotation.x = PI / 2; h.position.y = .05; O.sahne.add(h); return h; };
      m.kapi = halka(CIKIS, .09, '#3ae07a'); halka(1.6, .05, '#ffd451');
      const altin = mal('#ffc531', { metalness: .5, roughness: .25, emissive: 0x553300 }); m.yigin = new T.Group(); O.sahne.add(m.yigin);
      for (let k = 0; k < 90; k++) { const q = new T.Mesh(new T.CylinderGeometry(.2, .2, .07, 12), altin); const a = k * 2.4, r = Math.sqrt(k) * .19; q.position.set(sin(a) * r, .05 + Math.max(0, 1.6 - r) * (k % 9) / 9, cos(a) * r); q.rotation.set((k % 5) * .2, 0, (k % 7) * .15); m.yigin.add(q); }
      const d = new T.Group(), kure = (r, c, x, y, z, sx, sy, sz, ust) => { const q = new T.Mesh(new T.SphereGeometry(r, 24, 16), mal(c)); q.position.set(x, y, z); q.scale.set(sx || 1, sy || 1, sz || 1); q.castShadow = true; (ust || d).add(q); return q; };
      kure(1.3, '#2f9a5a', 0, 1, -.4, 1.15, .75, 1.25); const bas = new T.Group(); bas.position.set(0, 1.5, 1); d.add(bas); kure(.75, '#3ab06a', 0, 0, 0, 1, .85, 1.15, bas); kure(.4, '#8fe0a0', 0, -.2, .65, 1.1, .7, 1, bas);
      m.goz = [-1, 1].map(k => kure(.17, '#1a1020', k * .34, .2, .58, 1.1, .15, .6, bas));
      for (const k of [-1, 1]) { const b = new T.Mesh(new T.ConeGeometry(.17, .7, 10), mal('#ffe9b0')); b.position.set(k * .4, .65, -.1); b.rotation.z = -k * .35; bas.add(b); const kn = new T.Mesh(new T.ConeGeometry(.9, 1.6, 3), mal('#d9533a')); kn.position.set(k * 1.6, 1.5, -.7); kn.rotation.z = -k * 1.1; d.add(kn); }
      d.position.set(0, 0, -1.2); m.ejd = d; m.bas_ = bas; O.sahne.add(d);
    }
  },
  olay(O, e, d) {
    if (e === 's') { this.kasa = d[0]; this.kese = d[1]; }
    if (e === 'fz') {
      this.faz = d[0]; this.tur = d[1]; this.ft0 = O.t; if (!O.sahne) return;
      if (d[0] === 'topla') PK.UI.yazi('Tur ' + d[1] + ' / ' + TUR_SAY + ' · Ejder uyuyor…', -1, '#2f9a5a');
      if (d[0] === 'uyan') { PK.UI.yazi('Gözünü aralıyor! KAÇ!', -1, '#e0a200'); PK.ses('uyari', 1); }
      if (d[0] === 'ates') { PK.UI.yazi('EJDER UYANDI!', -1, '#e2473a'); PK.ses('gol', 1); O.sarsil(.5); for (let k = 0; k < 40; k++) O.efekt.sac(sin(k) * (k % 6), .8, cos(k) * (k % 6), 5, ['#ff5a1e', '#ffd451', '#ff3b30'], 1.6); }
    }
    if (e === 'kac' && O.sahne) { PK.UI.art(d[0], '+' + d[1] + ' cepte', '#3ae07a'); PK.ses('puan', d[0] === O.ben ? 1 : .3); }
    if (e === 'yan' && O.sahne) { PK.UI.art(d[0], '-' + d[1] + ' yandı', '#ff5f7a'); }
  },
  gec(O, f, sure) { this.ft = O.t + sure; O.olay('fz', [f, this.tur], true); },
  yay_(O) { O.olay('s', [this.kasa.slice(), this.kese.slice()], true); },
  hakem(O, dt) {
    const m = this, t = O.t;
    if (t >= m.ft) {
      if (m.faz === 'ara') { if (m.tur >= TUR_SAY) { O.bitti = PK.sirala(O.oy.map(p => p.i), i => m.kasa[i]); return; } m.tur++; m.kese.fill(0); m.cikti.fill(false); m.yay_(O); m.gec(O, 'topla', 3 + O.sans() * 7); }
      else if (m.faz === 'topla') m.gec(O, 'uyan', .9 + O.sans() * .6);
      else if (m.faz === 'uyan') {
        for (const p of O.oy) { const i = p.i; if (m.kese[i] > 0 && hypot(p.p.x, p.p.z) < CIKIS) { O.olay('yan', [i, m.kese[i]], true); m.kese[i] = 0; const a = Math.atan2(p.p.x, p.p.z); O.darbe(p, sin(a) * 9, 7, cos(a) * 9, 2, .8); } }
        m.yay_(O); m.gec(O, 'ates', 2.4);
      } else m.gec(O, 'ara', 1);
    }
    let degisti = false;
    for (const p of O.oy) {
      const i = p.i, d = hypot(p.p.x, p.p.z); if (p.p.y < -3) { O.isinla(p, 0, .2, 6, 0); continue; }
      if (m.faz !== 'topla' && m.faz !== 'uyan') continue;
      if (d < CIKIS && m.faz === 'topla' && p.durum < D.BAYGIN) { m.acc[i] += dt * (d < 1.6 ? 6 : 2) * (m.tur === TUR_SAY ? 2 : 1); if (m.acc[i] >= 1) { const n = Math.floor(m.acc[i]); m.acc[i] -= n; m.kese[i] += n; degisti = true; } }
      else if (d >= CIKIS && m.kese[i] > 0) { m.kasa[i] += m.kese[i]; O.olay('kac', [i, m.kese[i]], true); m.kese[i] = 0; m.cikti[i] = true; degisti = true; }
      /* ağır kese yavaşlatır; kapıdan çıkan o tur geri dönemez */
      p.hizK = 1 - Math.min(.35, m.kese[i] * .01);
      if (m.cikti[i] && d < CIKIS - .1 && p.durum < D.BAYGIN) O.darbe(p, p.p.x / (d || 1) * 5, 3, p.p.z / (d || 1) * 5, 0, .2);
    }
    if (degisti && t > m.yay) { m.yay = t + .2; m.yay_(O); }
  },
  bot(O, p, dt) {
    const m = this, i = p.i, z = p.z;
    if (z.tur !== m.tur) { z.tur = m.tur; z.sinir = 6 + O.sans() * 24; z.a = O.sans() * TAU; z.r = O.sans() < z.bec ? 1.1 : 3.4; }
    const kac = m.faz === 'uyan' && O.t - m.ft0 > (1 - z.bec) * .7 || m.kese[i] > z.sinir || m.faz === 'ates' || m.faz === 'ara';
    if (kac) { const a = Math.atan2(p.p.x, p.p.z); B.git(p, sin(a) * 7.3, cos(a) * 7.3, 1, O); }
    else { B.git(p, sin(z.a) * z.r, cos(z.a) * z.r, .8, O); if (O.sans() < dt * .5) B.it(p); }
  },
  kare(O) {
    const m = this; if (!m.ejd) return; const uy = m.faz === 'uyan', at = m.faz === 'ates';
    m.goz.forEach(q => { const h = at || uy ? (at ? 1.2 : .6) : .15; q.scale.y += (h - q.scale.y) * .15; q.material.emissive.setHex(at || uy ? 0xaa3300 : 0); });
    m.bas_.position.y = at ? 2.4 : uy ? 1.8 + sin(O.t * 20) * .05 : 1.3 + sin(O.t * 1.6) * .08; m.bas_.rotation.x = at ? -.4 : 0; m.ejd.scale.setScalar(at ? 1.25 : 1 + sin(O.t * 1.6) * .015);
    m.yigin.scale.setScalar(.8 + m.tur * .09); m.kapi.scale.setScalar(uy ? 1 + sin(O.t * 14) * .012 : 1);
  },
  deger(O, p) { return this.kasa[p.i] + (this.kese[p.i] ? '  +' + this.kese[p.i] : ''); },
  kadraj() { return [[-ER, 0, -ER], [ER, 0, -ER], [-ER, 0, ER], [ER, 0, ER]]; }
});
})(typeof window !== 'undefined' ? window : globalThis);
