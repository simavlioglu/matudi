/* SON KOLTUK ve KULE KAPIŞMASI */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, kis = PK.kis, PI = Math.PI, TAU = PI * 2;
const { renkI, sirala, mes, ayakta, dogum, geri, ada, mal, ag, kart, top_, yazi_, puanVer, puanOlay, degerPuan } = PK.yeni;
const adi = (O, i) => i === O.ben ? 'Sen' : O.kadro ? O.kadro[i].ad : 'Rakip';

/* ---------- 25) SON KOLTUK ---------- */
PK.oyun({
  id: 'koltuk', ad: 'Son Koltuk', alt: 'Işık durunca koltuğu kap', renk: '#c0396a', renk2: '#ffd451', sure: 110, ortam: 'aksam', muzik: 265, tozRenk: '#fff3e6', tuslar: [['WASD', 'Yürü'], ['Boşluk', 'Zıpla'], ['Sol tık / E', 'İt']],
  kamera: { yon: [0, 1.2, 1], min: 18, max: 26, fov: 44, h: [0, .3, .4], mer: .12 },
  kurallar: [kart('Işığı izle', 'Işık dönerken dolaş. Koltuklar kayıp duruyor.', top_('#ffd451', 22, 80)), kart('Durunca kap', 'Kırmızı yanınca bir koltuğa bas. İtip kaldırabilirsin.', (c, w, h, t, u, Q, z) => Q.k(c, w * .62, z - 30, w * .18, 30, 8, '#e2473a'), 'kos'), kart('Açıkta kalan elenir', 'Koltuk her turda bir azalır.', yazi_('1.'), 'sevin')],
  dogum: dogum(6.5),
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.kl = []; m.durdu = 0; m.son = 0; m.faz = [0, 0];
    ada(O, 8.6, '#ffe3c4', true, 109).bitir();
    if (O.sahne) {
      m.km = Array.from({ length: Math.max(1, n - 1) }, () => { const g = new T.Group(), ek = (geo, renk, x, y, z) => { const q = new T.Mesh(geo, mal(renk)); q.position.set(x, y, z); q.castShadow = true; g.add(q); return q; }; g.userData.alt = ek(new T.CylinderGeometry(.75, .8, .16, 24), '#c0396a', 0, .08, 0); ek(new T.BoxGeometry(1.1, .85, .18), '#c0396a', 0, .6, -.62); ek(new T.SphereGeometry(.14, 10, 8), '#ffd451', -.55, 1.05, -.62); ek(new T.SphereGeometry(.14, 10, 8), '#ffd451', .55, 1.05, -.62); g.visible = false; O.sahne.add(g); return g; });
      m.isk = ag(O, new T.SphereGeometry(.6, 20, 16), '#ffd451', { emissive: 0x665000 }); m.hz = ag(O, new T.CylinderGeometry(.25, 1.3, 4.5, 20, 1, true), '#ffd451', { transparent: true, opacity: .25, side: T.DoubleSide }); m.hz.castShadow = false;
    }
  },
  /* koltuk yeri: kayan daire; herkes aynı hesaplar */
  yeri(k, t) { const q = this.kl[k]; const a = q[0] + q[2] * (t - this.t0); return [Math.sin(a) * q[1], Math.cos(a) * q[1]]; },
  olay(O, ad, d) {
    if (ad === 'tur') { this.kl = d; this.t0 = O.t; this.durdu = 0; if (O.sahne) PK.ses('say', .6); }
    if (ad === 'dur') { this.durdu = 1; this.dz = d; this.kl = this.kl.map((q, k) => [d[k][0], q[1], 0]); this.t0 = O.t; if (O.sahne) { PK.ses('vur', .8); PK.UI.yazi('KOLTUK KAP!', -1, '#e2473a'); } }
  },
  hakem(O) {
    const m = this, t = O.t, canli = O.oy.filter(p => p.canli);
    if (canli.length <= (O.oy.length > 1 ? 1 : 0) || t > m.sure) { O.bitti = sirala(O, i => O.oy[i].canli ? 1e6 : O.oy[i].elT); return; }
    if (t < 2) return;
    if (!m.hdf) { const n = Math.max(1, canli.length - 1), a0 = O.sans() * TAU; O.olay('tur', Array.from({ length: n }, (_, k) => { const ic = n > 3 && k % 2; return [+(a0 + k / n * TAU).toFixed(3), n === 1 ? 2 : ic ? 2.4 : 4.6, ic ? -.45 : .35]; }), true); m.hdf = t + 3.5 + O.sans() * 4; return; }
    if (t < m.hdf) return;
    if (m.durdu === 0) { O.olay('dur', m.kl.map((q, k) => [+(q[0] + q[2] * (t - m.t0)).toFixed(3)]), true); m.hdf = t + 3; return; }
    /* süre bitti: her koltuğa en yakın oyuncu oturur, açıkta kalanlardan en uzağı elenir */
    const oturan = new Set();
    m.kl.forEach((_, k) => { const [x, z] = m.yeri(k, t); let en = null, ed = 1.1; for (const p of canli) if (!oturan.has(p.i) && ayakta(p)) { const d = mes(p, x, z); if (d < ed) { ed = d; en = p; } } if (en) oturan.add(en.i); });
    let disari = null, uz = -1; for (const p of canli) if (!oturan.has(p.i)) { let d = 1e9; m.kl.forEach((_, k) => { const q = m.yeri(k, t); d = Math.min(d, mes(p, q[0], q[1])); }); if (d > uz) { uz = d; disari = p; } }
    if (disari) { O.olay('yaz', [-1, adi(O, disari.i) + ' ayakta kaldı!', '#e2473a']); O.ele(disari, 'koltuk'); }
    m.hdf = 0;
  },
  deger(O, p) { return p.canli ? 'oyunda' : 'elendi'; },
  bot(O, p, dt) {
    const m = this, z = p.z; if (!m.kl.length) return;
    if (m.durdu === 0) { if (B.karar(p, dt, 1.2) || !z.h) { const a = O.sans() * TAU, r = 1 + O.sans() * 5; z.h = [Math.sin(a) * r, Math.cos(a) * r]; z.hk = null; } if (z.bec > .65) { const q = m.yeri(p.i % m.kl.length, O.t); B.git(p, q[0] * 1.1, q[1] * 1.1, .8, O); } else B.git(p, z.h[0], z.h[1], .6, O); return; }
    let en = null, ed = 1e9; m.kl.forEach((_, k) => { const q = m.yeri(k, O.t); let d = mes(p, q[0], q[1]); if (O.oy.some(o => o !== p && o.canli && mes(o, q[0], q[1]) < .7)) d += 3 * z.bec; if (d < ed) { ed = d; en = q; } });
    if (en) B.git(p, en[0], en[1], 1, O); const o = B.yakin(O, p); if (o && z.yd < 1.3 && O.sans() < dt * 2) { p.yaw = Math.atan2(o.p.x - p.p.x, o.p.z - p.p.z); B.it(p); }
  },
  kare(O) {
    const m = this; if (!m.km) return; const dur = m.durdu === 1;
    m.km.forEach((g, k) => { g.visible = !!m.kl[k]; if (m.kl[k]) { const [x, z] = m.yeri(k, O.t); g.position.set(x, 0, z); g.rotation.y = Math.atan2(x, z); } });
    const a = O.t * (dur ? 0 : 3.2), r = dur ? 0 : 5; m.isk.position.set(Math.sin(a) * r, 5, Math.cos(a) * r); m.hz.position.set(m.isk.position.x, 2.5, m.isk.position.z);
    for (const q of [m.isk, m.hz]) q.material.color.set(dur ? '#ff3b30' : '#ffd451').convertSRGBToLinear(); m.isk.material.emissive.set(dur ? 0x661000 : 0x665000);
  },
  kadraj() { return [[-7.5, 0, -7], [7.5, 0, -7], [-7.5, 0, 8], [7.5, 0, 8]]; }
});

/* ---------- 26) KULE KAPIŞMASI ---------- */
const BS = 64, YK = .66, AA = .46, YR = 3.7;
const basamak = i => [Math.sin(i * AA) * YR, .7 + i * YK, Math.cos(i * AA) * YR];
const TEPE = basamak(BS - 1)[1] + .2;
PK.oyun({
  id: 'tirman', ad: 'Kule Kapışması', alt: 'Tırman, domates at, ayağından çek', renk: '#d9533a', renk2: '#ffd451', sure: 150, ortam: 'gunduz', muzik: 330, tozRenk: '#fff3e6', tuslar: [['WASD', 'Tırman'], ['Boşluk', 'Zıpla'], ['Sol tık / E', 'Ayağından çek · Domates at']],
  kamera: { yon: [0, .55, 1], min: 14, max: 21, fov: 46, h: [0, 3, 0], mer: .6, kat: 5 },
  kurallar: [kart('Tepeye çık', 'Basamaklar kulenin çevresinde döner. İlk çıkan kazanır.', (c, w, h, t, u, Q, z) => { for (let i = 0; i < 4; i++) Q.k(c, w * .5 + i * 30, z - i * 26, 34, 10, 4, '#a8682f'); }, 'zipla'), kart('Domates at', 'Yukarıdaki rakibe sol tıkla domates fırlat.', top_('#e2473a', 14, 90), 'sevin'), kart('Ayağından çek', 'Hemen üstündeki rakibi sol tıkla aşağı çek.', yazi_('çek!'), 'zipla')],
  takipY(O) { const p = O.oy[O.ben]; return p && p.R ? p.R.y + .3 : 2; },
  dogum(O, i, n) { const a = -.9 + (i - (n - 1) / 2) * .22; return [Math.sin(a) * 4.6, 0, Math.cos(a) * 4.6, a + PI / 2]; },
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.bek = Array(n).fill(0); m.en = Array(n).fill(0); m.mr = []; m.dm = []; m.kazanan = -1;
    const s = ada(O, 9, '#cfe8a8', true, 113); s.sil([1.1, 1.3], TEPE, '#c39a74', { p: [0, TEPE / 2, 0], seg: 24, r: .2 });
    for (let i = 0; i < BS; i++) { const [x, y, z] = basamak(i), a = i * AA; s.kutu([2.1, .28, 1.9], i % 2 ? '#e0a15c' : '#c9844a', { p: [x, y - .14, z], q: PK.eul(0, a, 0), r: .1 }); if (s.y) s.y.kutu([YR - 1.4, .14, .22], '#8a5a3a', { p: [x * .5, y - .3, z * .5], q: PK.eul(0, a + PI / 2, 0), r: .04 }); }
    const [tx, , tz] = basamak(BS - 1); if (s.y) { s.y.sil([.08, .08], 2, '#8a5a3a', { p: [tx, TEPE + 1, tz], seg: 8, r: .02 }); s.y.kutu([1.1, .65, .08], '#ffd451', { p: [tx + .55, TEPE + 1.7, tz], r: .02 }); } s.bitir();
    if (O.sahne) { const g = new T.SphereGeometry(.28, 14, 10); m.ym = Array.from({ length: 16 }, () => { const q = ag(O, g, '#e2301f', { roughness: .25 }); q.visible = false; return q; }); }
  },
  olay(O, ad, d) {
    if (ad === 'ys') this.dm = d; if (ad === 'kz') this.kazanan = d;
    if (ad === 'at' && O.sahne) PK.ses('puan', d === O.ben ? .7 : .2);
    if (ad === 'sp' && O.sahne) { PK.ses('vur', .5); O.efekt.sac(d[1], d[2], d[3], 16, ['#e2301f', '#ff6b57', '#7cc36a'], .9); if (d[0] === O.ben) PK.UI.yazi('Domates!', -1, '#e2473a'); }
    if (ad === 'ck' && O.sahne) { PK.ses('vur', .8); if (d[1] === O.ben) { PK.UI.yazi(adi(O, d[0]) + ' ayağından çekti!', -1, '#e2473a'); O.sarsil(.2); } else if (d[0] === O.ben) PK.UI.art(d[0], 'Çektin!', '#ffd451'); }
  },
  itNesne(O, p) {
    const m = this; if (O.t < m.bek[p.i] || O.t < 2) return true;
    /* önce ayak: hemen üstündeki */
    const q = O.oy.find(q => q !== p && ayakta(q) && !(q.kor2 > O.t) && q.p.y - p.p.y > .4 && q.p.y - p.p.y < 2.4 && mes(p, q.p.x, q.p.z) < 2.2);
    if (q) { m.bek[p.i] = O.t + 2.8; q.kor2 = O.t + 2.5; const L = Math.hypot(q.p.x, q.p.z) || 1; O.darbe(q, q.p.x / L * 5, -2, q.p.z / L * 5, 1); O.olay('ck', [p.i, q.i], true); return true; }
    let h = null, ed = 11; for (const o of O.oy) if (o !== p && ayakta(o) && o.p.y > p.p.y - .5) { const d = p.p.distanceTo(o.p); if (d < ed) { ed = d; h = o; } }
    if (!h) return false; m.bek[p.i] = O.t + 1.6; const u = kis(ed / 13, .25, .8), v = h.p; O.olay('at', p.i);
    m.mr.push({ i: p.i, x: p.p.x, y: p.p.y + .5, z: p.p.z, vx: (v.x - p.p.x) / u, vy: (v.y - p.p.y - .5) / u + 5 * u, vz: (v.z - p.p.z) / u, o: 0 }); return true;
  },
  hakem(O, dt) {
    const m = this, t = O.t;
    m.mr = m.mr.filter(y => {
      y.o += dt; y.vy -= 10 * dt; y.x += y.vx * dt; y.y += y.vy * dt; y.z += y.vz * dt;
      for (const q of O.oy) if (q.i !== y.i && ayakta(q) && Math.hypot(q.p.x - y.x, q.p.y - y.y, q.p.z - y.z) < .8) { const L = Math.hypot(y.vx, y.vz) || 1; O.darbe(q, y.vx / L * 4, 2.5, y.vz / L * 4, 1); O.olay('sp', [q.i, +y.x.toFixed(2), +y.y.toFixed(2), +y.z.toFixed(2)], true); return false; }
      return y.o < 1.6;
    });
    if ((m.yt = (m.yt || 0) + dt) > .05) { m.yt = 0; O.olay('ys', m.mr.map(y => [+y.x.toFixed(2), +y.y.toFixed(2), +y.z.toFixed(2)])); }
    for (const p of O.oy) {
      if (p.p.y < -3) { geri(O, m, p); continue; }
      if (p.yerde) { const h = p.p.y - .92; if (h > m.en[p.i]) m.en[p.i] = h; if (h > TEPE - .5 && m.kazanan < 0) { m.kazanan = p.i; m.en[p.i] = 99; O.olay('kz', p.i, true); O.olay('yaz', [-1, adi(O, p.i) + ' tepeye çıktı!', '#e0a200']); m.son = t + 2; } }
    }
    if (m.kazanan >= 0 ? t > m.son : t > m.sure) O.bitti = sirala(O, i => m.en[i]);
  },
  deger(O, p) { const y = Math.max(0, p.p.y - .92); return Math.round(y) + ' m'; },
  bot(O, p, dt) {
    const z = p.z, h = p.p.y - .92;
    /* bulunduğu yüksekliğe en uygun sıradaki basamak */
    let k = -1; for (let i = 0; i < BS; i++) { const q = basamak(i); if (q[1] <= h + .3 && mes(p, q[0], q[2]) < 1.5) k = i; }
    if (k < 0 && h < .4) { const q = basamak(0); B.git(p, q[0], q[2], 1, O); if (mes(p, q[0], q[2]) < 1.9 && p.yerde) B.zip(p); }
    else if (k >= 0) { z.k = k; const q = basamak(Math.min(BS - 1, k + 1)); B.git(p, q[0], q[2], .75 + z.bec * .25, O); if (p.yerde && mes(p, q[0], q[2]) < 2 && O.sans() < dt * (3 + z.bec * 8)) B.zip(p); }
    else { const q = basamak(Math.min(BS - 1, (z.k || 0) + 1)); B.git(p, q[0], q[2], 1, O); }
    if (O.sans() < dt * .9) B.it(p);
  },
  kare(O) { const m = this; if (!m.ym) return; m.ym.forEach((q, k) => { const y = m.dm[k]; q.visible = !!y; if (y) q.position.set(y[0], y[1], y[2]); }); }
});

/* ---------- 27) HAZİNE VİNCİ ---------- */
const VS = 16, KY = 3.6;
PK.oyun({
  id: 'vinc', ad: 'Hazine Vinci', alt: 'Biri vinci sürer, diğerleri kancaya asılır', renk: '#c98a1a', renk2: '#8ad8ff', sure: 80, ortam: 'gunduz', muzik: 295, tozRenk: '#fff3e6', tuslar: [['WASD', 'Yürü / vinci sür'], ['Sol tık / E', 'Asıl, bırak, çek · Vinççi: silkele'], ['Boşluk', 'Zıpla']],
  kamera: { yon: [0, 1.05, 1], min: 19, max: 27, fov: 44, h: [0, 1.6, .3], mer: .1 },
  kurallar: [kart('Kancaya asıl', 'Kancanın altında sol tık: asılırsın. Havadaki mücevherleri kap.', top_('#5ad1ff', 18, 110), 'zipla'), kart('Ayağından çek', 'Yerdeyken asılanı sol tıkla indirip yerini al.', yazi_('çek!'), 'sevin'), kart('Vinççi', 'Kancayı sen sürersin. Her mücevher sana da 1 puan.', top_('#ffd451', 22, 80))],
  dogum: dogum(6.5),
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.bek = Array(n).fill(0); m.as = []; m.vn = -1; m.kn = [0, 0]; m.yl = Array(9).fill(null);
    const s = ada(O, 9.2, '#f0d9a8', true, 127); if (s.y) { s.y.sil([.35, .5], 6.4, '#c98a1a', { p: [0, 3.2, -8.2], seg: 12, r: .1 }); s.y.kutu([1.6, 1.2, 1.2], '#e2473a', { p: [0, 6.2, -8.2], r: .2 }); } s.bitir();
    if (O.sahne) { m.kol = ag(O, new T.BoxGeometry(.3, .3, 1), '#c98a1a'); m.ip = ag(O, new T.CylinderGeometry(.05, .05, 1, 6), '#33302e'); m.kc = ag(O, new T.TorusGeometry(.45, .12, 10, 24), '#8a8f99', { metalness: .5 }); const g = new T.OctahedronGeometry(.36); m.ym = m.yl.map((_, k) => { const q = ag(O, g, ['#5ad1ff', '#ff6b8a', '#7ff0a8'][k % 3], { emissive: 0x222222, roughness: .15 }); q.visible = false; return q; }); }
  },
  yeni(O, k) { const a = O.sans() * TAU, r = 1.5 + O.sans() * 6; O.olay('yl', [k, +(Math.sin(a) * r).toFixed(2), +(Math.cos(a) * r).toFixed(2)], true); },
  olay(O, ad, d) {
    if (ad === 'pv') puanOlay(O, this, d); if (ad === 'yl') this.yl[d[0]] = [d[1], d[2]]; if (ad === 'kn') this.kn = d; if (ad === 'as') this.as = d;
    if (ad === 'vn') { this.vn = d; if (O.sahne) { PK.ses('tac', .6); PK.UI.yazi(d === O.ben ? 'Vinç sende: WASD ile sür!' : 'Vinççi: ' + adi(O, d), -1, renkI(O, d)); } }
  },
  ayir(O, i) { const k = this.as.indexOf(i); if (k < 0) return; this.as.splice(k, 1); O.olay('as', this.as.slice(), true); },
  itNesne(O, p) {
    const m = this; if (O.t < m.bek[p.i] || O.t < 2) return true; m.bek[p.i] = O.t + .7;
    if (p.i === m.vn) { m.bek[p.i] = O.t + 5; m.as.slice().forEach(i => { m.ayir(O, i); O.darbe(O.oy[i], (O.sans() - .5) * 6, 2, (O.sans() - .5) * 6, 1); }); O.olay('yaz', [-1, 'Silkeledi!', '#e2473a']); return true; }
    if (m.as.includes(p.i)) { m.ayir(O, p.i); return true; }
    if (mes(p, m.kn[0], m.kn[1]) > 1.7) return false;
    if (m.as.length >= 2) { const i = m.as[0]; m.ayir(O, i); m.bek[i] = O.t + 1.6; O.darbe(O.oy[i], (O.sans() - .5) * 5, 1, (O.sans() - .5) * 5, 1); O.olay('yaz', [i, 'Ayağından çektiler!', '#e2473a']); }
    m.as.push(p.i); O.olay('as', m.as.slice(), true); return true;
  },
  adim(O) {
    const m = this; for (const p of O.oy) {
      if (p.uzak) continue;
      if (p.i === m.vn) { p.b.setTranslation({ x: 0, y: 1.1, z: -7.6 }, true); p.b.setLinvel({ x: 0, y: 0, z: 0 }, true); continue; }
      const k = m.as.indexOf(p.i); if (k >= 0) { p.b.setTranslation({ x: m.kn[0] + (k ? .55 : -.55), y: KY - 1, z: m.kn[1] }, true); p.b.setLinvel({ x: 0, y: 0, z: 0 }, true); }
    }
  },
  hakem(O, dt) {
    const m = this, t = O.t; if (!m.bas) { m.bas = 1; m.yl.forEach((_, k) => m.yeni(O, k)); }
    const s = Math.floor(t / VS); if (s !== m.s) { m.s = s; m.as = []; O.olay('as', [], true); O.olay('vn', s % O.oy.length, true); O.oy.forEach(p => geri(O, m, p)); }
    const v = O.oy[m.vn]; if (v) { m.kn[0] = kis(m.kn[0] + v.gir.x * 4.6 * dt, -7.5, 7.5); m.kn[1] = kis(m.kn[1] + v.gir.z * 4.6 * dt, -6.5, 7.5); if ((m.yt = (m.yt || 0) + dt) > .06) { m.yt = 0; O.olay('kn', [+m.kn[0].toFixed(2), +m.kn[1].toFixed(2)]); } }
    for (const p of O.oy) if (p.p.y < -3) geri(O, m, p);
    for (const i of m.as.slice()) { const p = O.oy[i]; if (p.durum >= D.BAYGIN) { m.ayir(O, i); continue; } m.yl.forEach((y, k) => { if (y && Math.hypot(p.p.x - y[0], p.p.z - y[1]) < 1.1) { puanVer(O, m, i, 2); if (m.vn >= 0) puanVer(O, m, m.vn, 1); m.yeni(O, k); } }); }
    if (t > m.sure) O.bitti = sirala(O, i => m.puan[i]);
  },
  deger: degerPuan,
  bot(O, p, dt) {
    const m = this; let en = null, ed = 1e9; for (const y of m.yl) if (y) { const d = Math.hypot(m.kn[0] - y[0], m.kn[1] - y[1]); if (d < ed) { ed = d; en = y; } }
    if (p.i === m.vn) { if (en) { p.gir.x = kis(en[0] - m.kn[0], -1, 1); p.gir.z = kis(en[1] - m.kn[1], -1, 1); } if (O.sans() < dt * .07 && m.as.length) B.it(p); return; }
    if (m.as.includes(p.i)) { B.dur(p); return; }
    B.git(p, m.kn[0], m.kn[1], .9, O); if (mes(p, m.kn[0], m.kn[1]) < 1.5 && O.sans() < dt * (1 + p.z.bec * 2)) B.it(p);
  },
  kare(O) {
    const m = this; if (!m.kc) return; const [x, z] = m.kn, dx = x, dz = z + 8.2, L = Math.hypot(dx, dz);
    m.kol.scale.z = L; m.kol.position.set(dx / 2, 6.2, -8.2 + dz / 2); m.kol.rotation.y = Math.atan2(dx, dz); m.ip.scale.y = 6.2 - KY; m.ip.position.set(x, (6.2 + KY) / 2, z); m.kc.position.set(x, KY - .2, z); m.kc.rotation.y = O.t;
    m.ym.forEach((q, k) => { const y = m.yl[k]; q.visible = !!y; if (y) { q.position.set(y[0], KY - 1 + Math.sin(O.t * 3 + k) * .1, y[1]); q.rotation.y = O.t * 2 + k; } });
  },
  kadraj() { return [[-8.5, 0, -8.5], [8.5, 0, -8.5], [-8.5, 0, 8.5], [8.5, 0, 8.5], [0, 6, -4]]; }
});
})(typeof window !== 'undefined' ? window : globalThis);
