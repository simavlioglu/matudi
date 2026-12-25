/* İKİNCİ DOKUZ: Balon Pompası, Jöle Kulesi, Mobilya Taşıma, Bal Kovanı, Asansör Kavgası,
   Canlı Bomba Treni, Gölge Avcısı, Gizli Hain, Açık Artırmalı Parkur */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, E = PK.eul, C = PK.dekor, kis = PK.kis, PI = Math.PI, TAU = PI * 2;
const { renkI, yer, sirala, mes, ayakta, dogum, geri, sinirSon, hizVer, ada, mal, ag, yildizGeo, puanVer, puanOlay, degerPuan, bitis, kart, top_, yazi_, TUS } = PK.yeni;
const RS = () => G.RAPIER.ColliderDesc;
const adi = (O, i) => i === O.ben ? 'Sen' : O.kadro ? O.kadro[i].ad : 'Rakip';
const tabanlar = (O, y, n, r, h) => { for (let i = 0; i < n; i++) { const q = yer(i, n, r); y.sil([1, 1.08], .08, renkI(O, i), { p: [q[0], (h || 0) + .02, q[1]], seg: 24, r: .03 }); y.sil([.7, .7], .04, '#fff8ef', { p: [q[0], (h || 0) + .06, q[1]], seg: 20, r: .01 }); } };
const enYakin = (p, L, f) => { let en = null, ed = 1e9; for (const y of L) if (y) { const d = mes(p, f ? f(y)[0] : y[0], f ? f(y)[1] : y[1]); if (d < ed) { ed = d; en = y; } } return en; };
const itBot = (O, p, dt, k) => { const o = B.yakin(O, p); if (o && p.z.yd < 1.3 && O.sans() < dt * (k || .6)) { p.yaw = Math.atan2(o.p.x - p.p.x, o.p.z - p.p.z); B.it(p); } };

/* ---------- 10) BALON POMPASI ---------- */
PK.oyun({
  id: 'pompa', ad: 'Balon Pompası', alt: 'Dev balonu şişir, elinde patlatma', renk: '#d63f6f', renk2: '#ffd451', sure: 90, ortam: 'seker', muzik: 325, tozRenk: '#fff3e6', tuslar: [['WASD', 'Yürü'], ['Boşluk', 'Pompada zıpla'], ['Sol tık / E', 'Pompadan it']],
  kamera: { yon: [0, 1, 1], min: 18, max: 26, fov: 44, h: [0, 2, .4], mer: .12 },
  kurallar: [kart('Pompada zıpla', 'Her zıplayış cebine daha çok puan koyar. Balon da büyür.', top_('#d63f6f', 30, 70), 'zipla'), kart('Evine kaç', 'Puan ancak kendi minderine basınca senin olur.', yazi_('+10')), kart('Patlatma!', 'Balon elinde patlarsa cebindeki gider.', yazi_('BOM'), 'dur')],
  dogum: dogum(6.6),
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.cep = Array(n).fill(0); m.sis = 0; m.lim = 9;
    const s = ada(O, 9, '#ffe3ee', true, 61); s.sil([1.7, 1.9], .2, '#ffd451', { p: [0, .08, 0], seg: 36, r: .08 }); if (s.y) tabanlar(O, s.y, n, 6.6); s.bitir();
    if (O.sahne) { m.bl = ag(O, new T.SphereGeometry(1, 32, 24), '#d63f6f', { roughness: .2 }); m.ip = ag(O, new T.CylinderGeometry(.05, .05, 1, 8), '#ffffff'); }
  },
  olay(O, ad, d) {
    if (ad === 'pv') puanOlay(O, this, d);
    if (ad === 'pm') { this.sis = d[1]; this.cep = d[2]; if (O.sahne) { if (d[3]) { PK.ses('vur', 1); O.sarsil(.3); O.efekt.sac(0, 4, 0, 50, ['#d63f6f', '#ffffff', '#ffd451'], 2); PK.UI.yazi(adi(O, d[0]) + ': balon patladı!', -1, '#e2473a'); } else PK.ses('puan', d[0] === O.ben ? .7 : .25); } }
  },
  hakem(O, dt) {
    const m = this; sinirSon(O, m); if (!m.bas) { m.bas = 1; m.lim = 6 + Math.floor(O.sans() * 14); }
    for (const p of O.oy) {
      if (p.p.y < -3) { geri(O, m, p); continue; }
      if (p.v.y < -2) p.hava = 1;
      else if (p.hava && p.yerde) { p.hava = 0; if (Math.hypot(p.p.x, p.p.z) < 2 && ayakta(p)) {
        m.sis++; if (m.sis >= m.lim) { m.sis = 0; m.cep[p.i] = 0; m.lim = 6 + Math.floor(O.sans() * 14); O.olay('pm', [p.i, 0, m.cep.slice(), 1], true); for (const q of O.oy) if (mes(q, 0, 0) < 3.5) O.darbe(q, q.p.x * 3, 9, q.p.z * 3, 2); }
        else { m.cep[p.i] += 1 + Math.floor(m.sis / 3); O.olay('pm', [p.i, m.sis, m.cep.slice(), 0], true); } } }
      const e = yer(p.i, m.n, 6.6); if (m.cep[p.i] && mes(p, e[0], e[1]) < 1.1) { const v = m.cep[p.i]; m.cep[p.i] = 0; O.olay('pm', [p.i, m.sis, m.cep.slice(), 0], true); puanVer(O, m, p.i, v); }
    }
    bitis(O, m);
  },
  deger(O, p, son) { const c = this.cep[p.i]; return this.puan[p.i] + (son || !c ? ' puan' : ' (+' + c + ')'); },
  bot(O, p, dt) {
    const m = this, z = p.z; if (!z.h) z.h = 3 + Math.floor(O.sans() * 9);
    if (m.cep[p.i] >= z.h) { const e = yer(p.i, m.n, 6.6); B.git(p, e[0], e[1], 1, O); z.don = 1; return; }
    if (z.don) { z.don = 0; z.h = 3 + Math.floor(O.sans() * 9); }
    const a = p.i * 2.4; if (Math.hypot(p.p.x, p.p.z) > 1.4) B.git(p, Math.sin(a) * .8, Math.cos(a) * .8, 1, O); else { B.dur(p); if (p.yerde && O.sans() < dt * 4) B.zip(p); } itBot(O, p, dt, .7);
  },
  kare(O, dt) { const m = this; if (!m.bl) return; m.r = (m.r || .5) + ((.5 + m.sis * .15) - (m.r || .5)) * Math.min(1, dt * 9); const tit = m.sis > 8 ? Math.sin(O.t * 30) * .03 : 0, y = 2.6 + m.r + Math.sin(O.t * 2) * .1; m.bl.scale.set(m.r + tit, m.r * 1.12, m.r - tit); m.bl.position.set(0, y, 0); const h = y - m.r * 1.1; m.ip.scale.y = h; m.ip.position.set(0, h / 2, 0); },
  kadraj() { return [[-8, 0, -7], [8, 0, -7], [-8, 0, 8], [8, 0, 8], [0, 6, 0]]; }
});

/* ---------- 11) JÖLE KULESİ ---------- */
const JK = [[5.2, .55], [3.5, 1.1], [1.9, 1.65]];
PK.oyun({
  id: 'jole', ad: 'Jöle Kulesi', alt: 'Tepede kal, aşağıdakiler sallıyor', renk: '#3fb86a', renk2: '#ff8ac2', sure: 90, ortam: 'seker', muzik: 300, tozRenk: '#eafff0', tuslar: [['WASD', 'Tırman'], ['Boşluk', 'Zıpla'], ['Sol tık / E', 'Aşağıda: salla · Yukarıda: it']],
  kamera: { yon: [0, .95, 1], min: 17, max: 25, fov: 44, h: [0, 1.4, .4], mer: .12 },
  kurallar: [kart('Tepeye çık', 'En üstte durduğun her saniye puan.', top_('#3fb86a', 34, 30), 'zipla'), kart('Salla!', 'Yerdeyken sol tık: kule sallanır, yukarıdakiler savrulur.', yazi_('~~~'), 'sevin'), kart('Zıpla, tutun', 'Sallanırken havadaysan bir şey olmaz.', yazi_('hop'), 'zipla')],
  dogum: dogum(7.4),
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.sn = Array(n).fill(0); m.bek = 0; m.sal = -9;
    const s = ada(O, 9.4, '#d9f7d0', true, 67); JK.forEach(([r, h]) => s._c(RS().cylinder(h / 2, r), { p: [0, h / 2, 0] })); s.bitir();
    if (O.sahne) m.kat = JK.map(([r, h], i) => { const q = ag(O, new T.CylinderGeometry(r, r + .06, .55, 48), ['#7be0a0', '#ff9ecb', '#ffd451'][i], { roughness: .12, transparent: true, opacity: .92 }); q.position.y = h - .275; q.receiveShadow = true; return q; });
  },
  olay(O, ad, d) { if (ad === 'pv') puanOlay(O, this, d); if (ad === 'sl') { this.sal = O.t; if (O.sahne) { PK.ses('vur', .6); O.sarsil(.12); PK.UI.art(d, 'Salladı!', '#ff8ac2'); } } },
  itNesne(O, p) { const m = this; if (p.p.y > 1.3) return false; if (O.t < m.bek || O.t < 3) return true; m.bek = O.t + 3.2; O.olay('sl', p.i, true); (m.kuy = m.kuy || []).push(O.t + .45); return true; },
  hakem(O, dt) {
    const m = this; sinirSon(O, m);
    if (m.kuy && m.kuy.length && O.t >= m.kuy[0]) { m.kuy.shift(); for (const p of O.oy) if (ayakta(p) && p.yerde && p.p.y > 1.8) { const a = Math.atan2(p.p.x, p.p.z) + (O.sans() - .5), g = 3 + (p.p.y - 1.4) * 2.5; O.darbe(p, Math.sin(a) * g, 4.5, Math.cos(a) * g, 1); } }
    for (const p of O.oy) { if (p.p.y < -3) { geri(O, m, p); continue; } if (ayakta(p) && p.p.y > 2.3 && Math.hypot(p.p.x, p.p.z) < 2.1 && (m.sn[p.i] += dt) >= 1) { m.sn[p.i] = 0; puanVer(O, m, p.i, 1); } }
    bitis(O, m);
  },
  deger: degerPuan,
  bot(O, p, dt) {
    const m = this, r = Math.hypot(p.p.x, p.p.z), z = p.z;
    if (p.p.y < 1.3 && O.t > m.bek && O.sans() < dt * .35 && O.oy.some(q => q !== p && q.p.y > 2.3)) B.it(p);
    B.git(p, Math.sin(p.i * 2) * .6, Math.cos(p.i * 2) * .6, 1, O);
    const h = p.p.y - .92, on = JK.find(([R, y]) => y > h + .2 && r < R + .7); if (on && p.yerde && O.sans() < dt * 5) B.zip(p);
    if (m.kuy && m.kuy.length && p.p.y > 1.8 && m.kuy[0] - O.t < .25 && O.sans() < z.bec * .2) B.zip(p); if (p.p.y > 2.3) itBot(O, p, dt, 1);
  },
  kare(O) { const m = this; if (!m.kat) return; const u = O.t - m.sal, g = u < 1.4 ? Math.sin(u * 22) * (1 - u / 1.4) : 0; m.kat.forEach((q, i) => { const k = i + 1; q.position.x = g * .12 * k; q.scale.set(1 + g * .03 * k + Math.sin(O.t * 2 + i) * .008, 1, 1 - g * .03 * k); }); },
  kadraj() { return [[-8, 0, -7], [8, 0, -7], [-8, 0, 8], [8, 0, 8], [0, 4, 0]]; }
});

/* ---------- 12) MOBİLYA TAŞIMA ---------- */
const es = (i, n) => (i ^ 1) < n ? i ^ 1 : -1;
const takimNo = i => i >> 1;
PK.oyun({
  id: 'mobilya', azKisi: 4, ad: 'Mobilya Taşıma', alt: 'Eşinle koltuğu taşı, rakibe çarp', renk: '#b9773f', renk2: '#8ad8ff', sure: 90, ortam: 'ciftlik', muzik: 285, tozRenk: '#f0dcb8', tuslar: [['WASD', 'Birlikte yürü'], ['Boşluk', 'Zıpla'], ['Sol tık / E', 'Rakibi it']],
  kamera: { yon: [0, 1.25, 1], min: 20, max: 28, fov: 44, h: [0, 0, .4], mer: .1 },
  kurallar: [kart('Eşinle al', 'İkiniz de koltuğun yanına gelin, kalkar.', (c, w, h, t, u, Q, z) => { Q.k(c, w * .55, z - 44, w * .3, 22, 8, '#e2607a'); Q.ayi(c, w * .9, z, 1, '#3aa0ff', 'kos', t); }), kart('Evine götür', 'Koltuğu kendi minderinize taşıyın: 3 puan.', yazi_('+3')), kart('Çarpış', 'Rakip koltuğa değersen düşürürler.', yazi_('küt!'), 'sevin')],
  dogum(O, i, n) { const t = takimNo(i), q = yer(t, Math.ceil(n / 2), 7.4); return [q[0] + (i % 2 ? .8 : -.8), 0, q[1], Math.atan2(-q[0], -q[1])]; },
  kur(O) {
    const m = this, n = m.n = O.n || 4, k = m.kc = Math.ceil(n / 2); O.tutYok = true; m.puan = Array(n).fill(0); m.tasi = Array(k).fill(-1); m.ko = []; m.bek = Array(k).fill(0);
    const s = ada(O, 10, '#e8cf9a', true, 71); if (s.y) for (let i = 0; i < k; i++) { const q = yer(i, k, 7.4); s.y.sil([1.7, 1.8], .08, renkI(O, i * 2), { p: [q[0], .02, q[1]], seg: 28, r: .03 }); } s.bitir();
    for (let i = 0; i < k + 1; i++) m.ko.push([0, 0, -1]);
    if (O.sahne) m.km = m.ko.map((_, i) => { const g = new T.Group(), ekle = (w, h, d, x, y, z, renk) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), mal(renk)); q.position.set(x, y, z); q.castShadow = true; g.add(q); }; const r = ['#e2607a', '#5aa9d8', '#7cc36a', '#c58ae0', '#f0a040'][i % 5]; ekle(1.9, .42, .9, 0, 0, 0, r); ekle(1.9, .7, .25, 0, .45, -.35, r); ekle(.25, .5, .9, -.95, .3, 0, r); ekle(.25, .5, .9, .95, .3, 0, r); O.sahne.add(g); return g; });
  },
  yeni(O, k) { const a = O.sans() * TAU, r = O.sans() * 3; this.ko[k] = [+(Math.sin(a) * r).toFixed(2), +(Math.cos(a) * r).toFixed(2), -1]; this.yay(O, k); },
  yay(O, k) { O.olay('ko', [k, this.ko[k].slice(), this.tasi.slice()], true); },
  olay(O, ad, d) { if (ad === 'pv') puanOlay(O, this, d); if (ad === 'ko') { this.ko[d[0]] = d[1]; this.tasi = d[2]; if (O.sahne) PK.ses('puan', .2); } },
  adim(O) {
    const m = this; for (const p of O.oy) { if (p.uzak || !ayakta(p) || m.tasi[takimNo(p.i)] < 0) continue; const j = es(p.i, m.n); if (j < 0) continue; const q = O.oy[j], dx = q.p.x - p.p.x, dz = q.p.z - p.p.z, d = Math.hypot(dx, dz); if (d > 2) { const v = p.b.linvel(), a = Math.min(30, (d - 2) * 14) / 60; hizVer(p, v.x + dx / d * a, null, v.z + dz / d * a); } }
  },
  orta(O, t) { const a = O.oy[t * 2], b = O.oy[t * 2 + 1]; return b ? [(a.p.x + b.p.x) / 2, (a.p.z + b.p.z) / 2, Math.hypot(a.p.x - b.p.x, a.p.z - b.p.z), ayakta(a) && ayakta(b)] : [a.p.x + Math.sin(a.yaw), a.p.z + Math.cos(a.yaw), 0, ayakta(a)]; },
  dusur(O, t) { const k = this.tasi[t]; if (k < 0) return; const c = this.orta(O, t); this.tasi[t] = -1; this.bek[t] = O.t + 1.5; this.ko[k] = [+c[0].toFixed(2), +c[1].toFixed(2), -1]; this.yay(O, k); O.olay('yaz', [t * 2, 'Koltuk düştü!', '#e2473a']); },
  hakem(O) {
    const m = this; sinirSon(O, m); if (!m.bas) { m.bas = 1; m.ko.forEach((_, k) => m.yeni(O, k)); }
    for (const p of O.oy) if (p.p.y < -3) geri(O, m, p);
    for (let t = 0; t < m.kc; t++) {
      const c = m.orta(O, t), k = m.tasi[t];
      if (k < 0) { if (!c[3] || O.t < m.bek[t]) continue; const j = m.ko.findIndex(q => q[2] < 0 && mes(O.oy[t * 2], q[0], q[1]) < 1.6 && (!O.oy[t * 2 + 1] || mes(O.oy[t * 2 + 1], q[0], q[1]) < 1.6)); if (j >= 0) { m.tasi[t] = j; m.ko[j][2] = t; m.yay(O, j); } continue; }
      if (!c[3] || c[2] > 3.6 || O.oy.some(q => takimNo(q.i) !== t && ayakta(q) && mes(q, c[0], c[1]) < .9 && Math.hypot(q.v.x, q.v.z) > 2)) { m.dusur(O, t); continue; }
      const e = yer(t, m.kc, 7.4); if (Math.hypot(c[0] - e[0], c[1] - e[1]) < 1.7) { m.tasi[t] = -1; puanVer(O, m, t * 2, 3); if (O.oy[t * 2 + 1]) puanVer(O, m, t * 2 + 1, 3); m.yeni(O, k); }
    }
    if (O.t > m.sure) O.bitti = sirala(O, i => m.puan[i]);
  },
  deger: degerPuan,
  bot(O, p, dt) {
    const m = this, t = takimNo(p.i), j = es(p.i, m.n);
    if (m.tasi[t] >= 0) { const e = yer(t, m.kc, 7.4); B.git(p, e[0] + (p.i % 2 ? .8 : -.8), e[1], .85, O); return; }
    const lider = j >= 0 ? O.oy[Math.min(p.i, j)] : p, bos = m.ko.filter(q => q[2] < 0), h = enYakin(lider, bos); if (h) B.git(p, h[0] + (p.i % 2 ? .6 : -.6), h[1], 1, O); itBot(O, p, dt, .3);
  },
  kare(O) { const m = this; if (!m.km) return; m.km.forEach((g, k) => { const q = m.ko[k]; if (q[2] >= 0 && O.oy[q[2] * 2]) { const a = O.oy[q[2] * 2].R, b = O.oy[q[2] * 2 + 1] ? O.oy[q[2] * 2 + 1].R : a; if (!a) return; g.position.set((a.x + b.x) / 2, Math.max(a.y, b.y) + .9, (a.z + b.z) / 2); g.rotation.y = a === b ? 0 : Math.atan2(b.x - a.x, b.z - a.z) + PI / 2; } else { g.position.set(q[0], .25, q[1]); g.rotation.y = k; } }); },
  kadraj() { return [[-9, 0, -8], [9, 0, -8], [-9, 0, 9], [9, 0, 9]]; }
});

/* ---------- 13) BAL KOVANI ---------- */
PK.oyun({
  id: 'kovan', ad: 'Bal Kovanı', alt: 'Bal taşı, arıları rakibe sal', renk: '#e8a51c', renk2: '#fff0a8', sure: 90, ortam: 'ciftlik', muzik: 340, tozRenk: '#fff0c8', tuslar: [['WASD', 'Yürü'], ['Boşluk', 'Zıpla'], ['Sol tık / E', 'Kovanda: arı sal · Dışarıda: it']],
  kamera: { yon: [0, 1.15, 1], min: 19, max: 27, fov: 44, h: [0, .6, .4], mer: .1 },
  kurallar: [kart('Bal topla', 'Damlaları al, kendi minderine götür.', top_('#ffc531', 16, 20)), kart('Kovanı salla', 'Ortada sol tık: arılar en ballı rakibe gider.', yazi_('vızz'), 'sevin'), kart('Arı sokarsa', 'Balın dökülür, sersemlersin.', yazi_('ay!'), 'dur')],
  dogum: dogum(7.6),
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.bal = Array(n).fill(0); m.yl = Array(12).fill(null); m.ari = [0, 0, -1]; m.bek = 0;
    const s = ada(O, 10, '#bfe88a', true, 73); s.sil([.5, .7], 1.6, '#8a5a3a', { p: [0, .8, 0], seg: 14, r: .1 }); if (s.y) { [[.8, 1.9], [1.05, 2.4], [.85, 2.9], [.5, 3.3]].forEach(([r, y]) => s.y.kure(r, '#ffc531', { p: [0, y, 0], s: [1, .55, 1], seg: 20 })); s.y.kure(.22, '#4a3020', { p: [0, 2.3, .95], seg: 10 }); tabanlar(O, s.y, n, 7.6); } s.bitir();
    if (O.sahne) { const g = new T.SphereGeometry(.24, 12, 10); m.ym = m.yl.map(() => { const q = ag(O, g, '#ffc531', { emissive: 0x443000 }); q.scale.set(1, 1.3, 1); q.visible = false; return q; }); const ag_ = new T.SphereGeometry(.1, 8, 6); m.am = Array.from({ length: 14 }, (_, i) => { const q = ag(O, ag_, i % 2 ? '#23201c' : '#ffd21c'); q.visible = false; return q; }); }
  },
  yeni(O, k) { const a = O.sans() * TAU, r = 2.6 + O.sans() * 5; O.olay('yl', [k, +(Math.sin(a) * r).toFixed(2), +(Math.cos(a) * r).toFixed(2)], true); },
  olay(O, ad, d) {
    if (ad === 'pv') puanOlay(O, this, d); if (ad === 'yl') this.yl[d[0]] = [d[1], d[2]]; if (ad === 'bl') this.bal = d; if (ad === 'ar') this.ari = d;
    if (ad === 'sal' && O.sahne) { PK.ses('vur', .5); PK.UI.yazi(d === O.ben ? 'Arılar sana geliyor, kaç!' : 'Arılar ' + adi(O, d) + ' peşinde!', -1, '#e0a200'); }
  },
  itNesne(O, p) {
    const m = this; if (Math.hypot(p.p.x, p.p.z) > 2.2) return false; if (O.t < m.bek || O.t < 3) return true;
    let h = -1, es_ = -1; for (const q of O.oy) if (q !== p && ayakta(q)) { const v = m.bal[q.i] * 10 + m.puan[q.i]; if (v > es_) { es_ = v; h = q.i; } }
    if (h < 0) return true; m.bek = O.t + 7; m.son_ = O.t + 4.5; m.ari = [0, 0, h]; O.olay('sal', h, true); return true;
  },
  hakem(O, dt) {
    const m = this; sinirSon(O, m); if (!m.bas) { m.bas = 1; m.yl.forEach((_, k) => m.yeni(O, k)); }
    const bal = () => O.olay('bl', m.bal.slice(), true);
    for (const p of O.oy) {
      if (p.p.y < -3) { geri(O, m, p); continue; }
      if (m.bal[p.i] < 5) m.yl.forEach((y, k) => { if (y && ayakta(p) && m.bal[p.i] < 5 && mes(p, y[0], y[1]) < .8) { m.bal[p.i]++; bal(); m.yeni(O, k); } });
      const e = yer(p.i, m.n, 7.6); if (m.bal[p.i] && mes(p, e[0], e[1]) < 1.15) { const v = m.bal[p.i]; m.bal[p.i] = 0; bal(); puanVer(O, m, p.i, v + (v >= 4 ? 3 : 0)); }
    }
    const a = m.ari; if (a[2] >= 0) {
      const q = O.oy[a[2]], dx = q.p.x - a[0], dz = q.p.z - a[1], d = Math.hypot(dx, dz) || 1, h = Math.min(d, 5.6 * dt); a[0] += dx / d * h; a[1] += dz / d * h;
      let biti = O.t > m.son_; if (d < .7 && ayakta(q)) { biti = true; m.bal[q.i] = 0; bal(); O.darbe(q, dx / d * 4, 5, dz / d * 4, 2); }
      if (biti) { a[2] = -1; O.olay('ar', a.slice(), true); } else if ((m.yt = (m.yt || 0) + dt) > .1) { m.yt = 0; O.olay('ar', [+a[0].toFixed(2), +a[1].toFixed(2), a[2]]); }
    }
    bitis(O, m);
  },
  deger(O, p, son) { const b = this.bal[p.i]; return this.puan[p.i] + (son || !b ? ' puan' : ' (+' + b + ' bal)'); },
  bot(O, p, dt) {
    const m = this, z = p.z; if (!z.h) z.h = 2 + Math.floor(O.sans() * 4);
    if (m.ari[2] === p.i) { const a = Math.atan2(p.p.x - m.ari[0], p.p.z - m.ari[1]); B.git(p, Math.sin(a + .6) * 7, Math.cos(a + .6) * 7, 1, O); return; }
    const e = yer(p.i, m.n, 7.6); if (m.bal[p.i] >= z.h) B.git(p, e[0], e[1], 1, O);
    else if (O.t > m.bek + z.fz % 5 && m.puan[p.i] > 2 && z.bec > .6) { B.git(p, 0, 1.6, 1, O); if (Math.hypot(p.p.x, p.p.z) < 2.1) B.it(p); }
    else { const h = enYakin(p, m.yl); if (h) B.git(p, h[0], h[1], 1, O); if (m.bal[p.i] === 0) z.h = 2 + Math.floor(O.sans() * 4); }
    itBot(O, p, dt, .25);
  },
  kare(O) {
    const m = this; if (!m.ym) return; m.ym.forEach((q, k) => { const y = m.yl[k]; q.visible = !!y; if (y) q.position.set(y[0], .4 + Math.sin(O.t * 3 + k) * .1, y[1]); });
    const a = m.ari, v = a[2] >= 0; m.am.forEach((q, i) => { q.visible = true; const t = O.t * (5 + i % 3) + i * 1.7, x = v ? a[0] : 0, z = v ? a[1] : 0, r = v ? .7 : 1.5; q.position.set(x + Math.sin(t) * r * (.5 + (i % 4) * .15), (v ? 1.3 : 2.5) + Math.sin(t * 1.9 + i) * .45, z + Math.cos(t * 1.2) * r * .7); });
  },
  kadraj() { return [[-9, 0, -8], [9, 0, -8], [-9, 0, 9], [9, 0, 9], [0, 3.5, 0]]; }
});

/* ---------- 14) ASANSÖR KAVGASI ---------- */
const AW = 5.2;
PK.oyun({
  id: 'asansor', ad: 'Asansör Kavgası', alt: 'Ağırlık kayınca platform yatar', renk: '#4a6a8a', renk2: '#a8e4ff', sure: 90, ortam: 'gunduz', muzik: 280, tozRenk: '#eafaff', can3: true, tuslar: TUS,
  kamera: { yon: [0, 1, 1], min: 17, max: 25, fov: 44, h: [0, .2, .3], mer: .15 },
  kurallar: [kart('Dengede kal', 'Herkes bir yana yığılırsa asansör yatar.', (c, w, h, t, u, Q, z) => Q.k(c, w * .5, z - 30 + Math.sin(t * 2) * 8, w * .42, 10, 5, '#4a6a8a')), kart('İt, düşür', 'Rakibi kenardan aşağı yolla.', top_('#ff6b57', 22), 'sevin'), kart('3 canın var', 'En son kalan kazanır.', yazi_('♥♥♥'))],
  dogum: dogum(3),
  kur(O) {
    const m = this; m.n = O.n || 4; O.tutYok = true; m.ax = m.az = m.vx = m.vz = 0; m.plat = O.parca('kin', [0, -.3, 0]);
    m.plat.kutu([AW * 2, .6, AW * 2], '#c9d6e2', { r: .15, surt: .25 }); if (m.plat.y) { m.plat.y.kutu([AW * 2 - .5, .04, AW * 2 - .5], '#e9f2f8', { p: [0, .3, 0], r: .01 }); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { m.plat.y.sil([.14, .14], 1.1, '#4a6a8a', { p: [x * (AW - .25), .85, z * (AW - .25)], seg: 10, r: .05 }); m.plat.y.kure(.22, '#ffd451', { p: [x * (AW - .25), 1.5, z * (AW - .25)], seg: 10 }); } m.plat.y.kutu([1.6, .05, 1.6], '#ff6b57', { p: [0, .33, 0], r: .01 }); } m.plat.bitir();
    if (O.sahne) { const g = new T.SphereGeometry(1, 14, 10), z = PK.zar(5); m.bu = Array.from({ length: 26 }, () => { const q = ag(O, g, '#ffffff', { roughness: .9 }); q.castShadow = false; const a = z() * TAU, r = 10 + z() * 8; q.scale.set(1.6 + z() * 2, .7 + z(), 1.2 + z()); q.userData = [Math.sin(a) * (r + 5), z() * 40, -Math.abs(Math.cos(a)) * r - 9]; /* bulutlar kameranın önüne gelmesin */ return q; }); }
  },
  olay(O, ad, d) { if (ad === 'eg') { this.hx = d[0]; this.hz = d[1]; } },
  adim(O) {
    const m = this, k = O.host ? 1 : 0; if (!k) { m.ax += ((m.hx || 0) - m.ax) * .15; m.az += ((m.hz || 0) - m.az) * .15; }
    m.plat.yer(0, -.3, 0, E(m.az, 0, -m.ax));
    for (const p of O.oy) if (!p.uzak && ayakta(p) && p.yerde) { const v = p.b.linvel(); hizVer(p, v.x + m.ax * .32, null, v.z + m.az * .32); }
  },
  hakem(O, dt) {
    const m = this, t = O.t; let x = 0, z = 0; for (const p of O.oy) if (p.canli && !p.gizli && p.p.y > -1) { x += p.p.x; z += p.p.z; }
    const g = t < 3 ? 0 : .045 + Math.min(.05, t * .0007), hx = kis(x * g, -.34, .34) + (t > 25 ? Math.sin(t * .9) * .07 : 0), hz = kis(z * g, -.34, .34) + (t > 45 ? Math.cos(t * 1.1) * .08 : 0);
    m.ax += (hx - m.ax) * dt * 2; m.az += (hz - m.az) * dt * 2; if ((m.yt = (m.yt || 0) + dt) > .1) { m.yt = 0; O.olay('eg', [+m.ax.toFixed(3), +m.az.toFixed(3)]); }
    for (const p of O.oy) if (p.canli && p.p.y < -3.5) O.ele(p, 'dus');
    const s = O.oy.filter(p => p.canli); if (s.length <= (O.oy.length > 1 ? 1 : 0) || t > m.sure) O.bitti = sirala(O, i => O.oy[i].canli ? 1e6 + (O.oy[i].can == null ? 3 : O.oy[i].can) : O.oy[i].elT);
  },
  deger(O, p) { return p.canli ? '♥'.repeat(Math.max(1, p.can == null ? 3 : p.can)) : 'elendi'; },
  bot(O, p, dt) {
    const m = this, z = p.z, r = Math.max(Math.abs(p.p.x), Math.abs(p.p.z));
    if (!z.h || B.karar(p, dt, 1.4)) { const o = B.yakin(O, p); z.h = o && O.sans() < .55 ? [o.p.x, o.p.z] : [(O.sans() - .5) * 6, (O.sans() - .5) * 6]; }
    if (r > AW - 1.7) B.git(p, 0, 0, 1, O); else B.git(p, z.h[0] - m.ax * 6, z.h[1] - m.az * 6, .8, O); itBot(O, p, dt, 1);
  },
  kare(O) { const m = this; if (m.bu) m.bu.forEach(q => { const u = q.userData; q.position.set(u[0], (u[1] - O.t * 3.5 % 40 + 40) % 40 - 22, u[2]); }); },
  kadraj() { return [[-AW, 0, -AW], [AW, 0, -AW], [-AW, 0, AW], [AW, 0, AW]]; }
});

/* ---------- 15) CANLI BOMBA TRENİ ---------- */
const VN = 5, VU = 4.6, VA = 5.2, vx = k => (k - (VN - 1) / 2) * VA;
const kopus = k => 14 + k * 14;                       // k. vagon (0 = en arka) bu saniyede kopar
const tunel = t => { const u = (t - 7) % 7.5; return t > 7 && u < 3.2 ? 16 - u * 10 : null; };
PK.oyun({
  id: 'tren', ad: 'Canlı Bomba Treni', alt: 'Vagonlar kopuyor, tünelde eğil', renk: '#c0392b', renk2: '#ffd451', sure: 80, ortam: 'aksam', muzik: 350, tozRenk: '#f0dcb8', tuslar: [['WASD', 'Koş'], ['Boşluk', 'Vagon arası atla'], ['C / Ctrl', 'Eğil'], ['Sol tık / E', 'İt']],
  kamera: { yon: [0, .95, 1], min: 19, max: 30, fov: 46, h: [1, .5, 0], mer: .1 },
  kurallar: [kart('Öne kaç', 'Arkadaki vagonlar sırayla kopar.', (c, w, h, t, u, Q, z) => { Q.k(c, w * .5, z - 20, w * .2, 20, 5, '#c0392b'); Q.k(c, w * .76, z - 20, w * .2, 20, 5, '#3a7bd5'); }, 'kos'), kart('Tünelde eğil', 'Kiriş gelirken C ile eğil, yoksa uçarsın.', yazi_('eğil!'), 'dur'), kart('Ayakta kal', 'Düşen elenir. En son kalan kazanır.', yazi_('1.'), 'sevin')],
  dogum(O, i, n) { return [vx(1) + (i % 4) * 1.1 - 1.6, 0, (i < 4 ? -.8 : .8), PI / 2]; },
  kur(O) {
    const m = this; m.n = O.n || 4; O.tutYok = true; m.gitti = 0; m.can = Array(m.n).fill(3);
    m.vg = Array.from({ length: VN }, (_, k) => { const v = O.parca('sabit', [vx(k), 0, 0]), r = k === VN - 1 ? '#c0392b' : ['#3a7bd5', '#2e9e6a', '#8e5bc0', '#e08a2e'][k % 4]; v.kutu([VU, .6, 4.4], r, { p: [0, -.3, 0], r: .18 }); if (v.y) { v.y.kutu([VU - .3, .05, 4], '#f4e3c2', { p: [0, .01, 0], r: .01 }); for (const x of [-1.4, 1.4]) for (const z of [-2.1, 2.1]) v.y.sil([.5, .5], .3, '#33302e', { p: [x, -.75, z], q: E(PI / 2, 0, 0), seg: 18, r: .08 }); if (k === VN - 1) { v.y.sil([.35, .5], 1.3, '#33302e', { p: [1.8, .65, 0], seg: 14, r: .1 }); } } v.bitir(); return v; });
    if (O.sahne) { m.kr = ag(O, new T.BoxGeometry(.5, .6, 5.4), '#6a4a32'); m.ry = [-1.3, 1.3].map(z => { const q = ag(O, new T.BoxGeometry(60, .14, .18), '#8a8f99'); q.position.set(0, -1.4, z); return q; }); const tr = new T.BoxGeometry(.4, .1, 3.6); m.tv = Array.from({ length: 34 }, () => ag(O, tr, '#6a4a32')); }
  },
  olay(O, ad, d) { if (ad === 'cn') this.can = d; if (ad === 'kop') { this.gitti = d + 1; this.vg[d].goster(false); if (O.sahne) { PK.ses('vur', 1); O.sarsil(.3); O.efekt.sac(vx(d), 0, 0, 30, ['#ffd451', '#ff6b57', '#ffffff'], 1.6); PK.UI.yazi('Vagon koptu!', -1, '#e2473a'); } } },
  hakem(O) {
    const m = this, t = O.t;
    if (m.gitti < VN - 1) { if (m.uy !== m.gitti && t > kopus(m.gitti) - 3) { m.uy = m.gitti; O.olay('yaz', [-1, 'Arka vagon kopuyor!', '#e0a200']); } if (t > kopus(m.gitti)) O.olay('kop', m.gitti, true); }
    const x = tunel(t);
    for (const p of O.oy) {
      if (!p.canli) continue; if (p.p.y < -1.2 && !p.gizli) { m.can[p.i]--; O.olay('cn', m.can.slice(), true); if (m.can[p.i] <= 0) O.ele(p, 'dus'); else { p.kor2 = t + 2; O.isinla(p, vx(Math.min(VN - 1, m.gitti + 1)), 1.2, 0, PI / 2); } continue; }
      if (x != null && ayakta(p) && !(p.kor2 > t) && Math.abs(p.p.x - x) < .55 && p.p.y < 1.9 && !(p.egik || p.gir.egil)) { p.kor2 = t + 1.5; O.darbe(p, -9, 5, (O.sans() - .5) * 6, 2); }
    }
    const s = O.oy.filter(p => p.canli); if (s.length <= (O.oy.length > 1 ? 1 : 0) || t > m.sure) O.bitti = sirala(O, i => O.oy[i].canli ? 1e6 + m.can[i] : O.oy[i].elT);
  },
  deger(O, p) { return p.canli ? '♥'.repeat(Math.max(1, this.can[p.i])) : 'elendi'; },
  bot(O, p, dt) {
    const m = this, z = p.z, t = O.t, g = p.gir; if (!z.h || B.karar(p, dt, 1.5)) z.h = [(O.sans() - .2) * 1.8, (O.sans() - .5) * 2.2];
    const enAz = Math.min(VN - 1, m.gitti + (t > kopus(m.gitti) - 4 ? 1 : 0)), k = kis(Math.round(p.p.x / VA + (VN - 1) / 2), enAz, VN - 1), hx = vx(k) + z.h[0];
    B.git(p, hx, z.h[1], 1, O);
    const yerel = p.p.x - vx(Math.round(p.p.x / VA + (VN - 1) / 2)); if (p.yerde && Math.abs(hx - p.p.x) > 1 && Math.abs(yerel) > VU / 2 - .7 && Math.sign(yerel) === Math.sign(hx - p.p.x)) B.zip(p);
    const x = tunel(t); g.egil = x != null && x - p.p.x > -.4 && x - p.p.x < 3 && z.bec + Math.sin(z.fz + Math.floor(t / 7.5) * 3) * .25 > .55 ? 1 : 0; if (t > 8) itBot(O, p, dt, .35);
  },
  kare(O) { const m = this; if (!m.kr) return; const x = tunel(O.t); m.kr.visible = x != null; if (x != null) m.kr.position.set(x, 1.45, 0); m.tv.forEach((q, i) => q.position.set(((i * 1.8 - O.t * 9) % 61 + 61) % 61 - 30, -1.5, 0)); },
  kadraj() { return [[vx(0) - 2, 0, 2], [vx(VN - 1) + 3, 0, 2], [vx(2), 3, -2]]; }
});

/* ---------- 16) GÖLGE AVCISI ---------- */
const gunes = t => t * .22, boy = t => 2.1 + Math.sin(t * .17) * 1.1;
PK.oyun({
  id: 'golge', ad: 'Gölge Avcısı', alt: 'Rakibin gölgesinin ucuna bas', renk: '#4b3f8f', renk2: '#ffd9a0', sure: 80, ortam: 'aksam', muzik: 255, tozRenk: '#f0dcb8', tuslar: TUS,
  kamera: { yon: [0, 1.3, 1], min: 18, max: 26, fov: 44, h: [0, 0, .4], mer: .12 },
  kurallar: [kart('Gölgeye bas', 'Gölge beneğine bas: +1, ondan -1. Liderin gölgesi 2 puan!', (c, w, h, t, u, Q, z) => { Q.k(c, w * .55, z - 6, w * .3, 8, 4, '#4b3f8f'); Q.y(c, w * .87, z - 3, 10, '#ff6b57'); }), kart('Güneş döner', 'Gölgeler hem döner hem uzar.', top_('#ffd451', 26, 110)), kart('Kendininkini kaçır', 'Sana basılırsa puan onlara gider.', yazi_('+1'), 'sevin')],
  dogum: dogum(5),
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.bek = {};
    const s = ada(O, 9, '#f6dfb4', true, 83); s.bitir();
    if (O.sahne) { const g = new T.PlaneGeometry(.55, 1); g.rotateX(-PI / 2); const u = new T.CircleGeometry(.5, 20); u.rotateX(-PI / 2); m.gm = Array.from({ length: n }, (_, i) => { const a = ag(O, g, '#3a2f55', { transparent: true, opacity: .6 }), b = ag(O, u, renkI(O, i), { emissive: 0x222222 }); a.castShadow = b.castShadow = false; return [a, b]; }); }
  },
  olay(O, ad, d) { if (ad === 'pv') puanOlay(O, this, d); },
  uc(O, p) { const a = gunes(O.t), L = boy(O.t); return [p.p.x + Math.sin(a) * L, p.p.z + Math.cos(a) * L]; },
  hakem(O) {
    const m = this; sinirSon(O, m);
    for (const p of O.oy) { if (p.p.y < -3) { geri(O, m, p); continue; } if (!ayakta(p) || p.p.y > 1.6) continue;
      for (const q of O.oy) if (q !== p && ayakta(q)) { const u = m.uc(O, q), k = p.i + ':' + q.i; if (mes(p, u[0], u[1]) < .7 && !(m.bek[k] > O.t)) { m.bek[k] = O.t + 3.5; const en = Math.max(...m.puan), lider = en > 0 && m.puan[q.i] === en; puanVer(O, m, p.i, lider ? 2 : 1); if (m.puan[q.i] > 0) puanVer(O, m, q.i, -1); } } }
    bitis(O, m);
  },
  deger: degerPuan,
  bot(O, p, dt) {
    const m = this; let en = null, ed = 1e9; for (const q of O.oy) if (q !== p && ayakta(q) && !(m.bek[p.i + ':' + q.i] > O.t)) { const u = m.uc(O, q), d = mes(p, u[0], u[1]); if (d < ed) { ed = d; en = u; } }
    if (en) B.git(p, kis(en[0], -8, 8), kis(en[1], -8, 8), .75 + p.z.bec * .25, O); else B.git(p, Math.sin(O.t + p.i) * 4, Math.cos(O.t + p.i) * 4, .6, O); if (O.sans() < dt * .3) B.zip(p); itBot(O, p, dt, .4);
  },
  kare(O) { const m = this; if (!m.gm) return; const a = gunes(O.t), L = boy(O.t); O.oy.forEach((p, i) => { const [g, u] = m.gm[i]; if (!p.R) return; g.visible = u.visible = !p.gizli; g.scale.z = L; g.rotation.y = a; g.position.set(p.R.x + Math.sin(a) * L / 2, .03, p.R.z + Math.cos(a) * L / 2); u.position.set(p.R.x + Math.sin(a) * L, .05, p.R.z + Math.cos(a) * L); }); },
  kadraj() { return [[-8.5, 0, -8], [8.5, 0, -8], [-8.5, 0, 8.5], [8.5, 0, 8.5]]; }
});

/* ---------- 17) GİZLİ HAİN ---------- */
const TN = 8, tz = k => 3.6 - k * 1.03, YIGIN = [0, 7], OYL = 66;
PK.oyun({
  id: 'hain', azKisi: 4, ad: 'Gizli Hain', alt: 'Köprü kurun, aranızdan biri söküyor', renk: '#5a4a6a', renk2: '#ffd451', sure: 80, ortam: 'aksam', muzik: 220, tozRenk: '#f0dcb8', tuslar: [['WASD', 'Yürü'], ['Boşluk', 'Zıpla'], ['Sol tık / E', 'İt · Hain: tahta sök']],
  kamera: { yon: [0, 1.3, 1], min: 21, max: 30, fov: 44, h: [0, 0, 0], mer: .1 },
  kurallar: [kart('Köprü döşeyin', 'Yığından tahta al, sıradaki boşluğa götür: 1 puan.', (c, w, h, t, u, Q, z) => Q.k(c, w * .55, z - 40, w * .3, 10, 4, '#b9804f')), kart('Biri hain', 'Hain gizlice tahta söker. Her söküş ona puan.', yazi_('?'), 'dur'), kart('Haini bul', 'Sonda kimden şüpheliysen onun minderinde dur.', yazi_('SEN!'), 'sevin')],
  dogum(O, i, n) { return [(i - (n - 1) / 2) * 1.2, 0, 6, PI]; },
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.elde = Array(n).fill(0); m.tahta = Array(TN).fill(0); m.hain = -1; m.bek = 0; m.oylama = 0;
    const s = O.parca('sabit'); s.kutu([15, 1, 4.6], '#8fce62', { p: [0, -.5, 6.3], r: .2 }); s.kutu([15, 1, 3.4], '#8fce62', { p: [0, -.5, -6], r: .2 });
    if (s.y) { s.y.kutu([30, .2, 30], '#4aa8e0', { p: [0, -4, 0], r: .05 }); for (let i = 0; i < 7; i++) s.y.kutu([1.5, .15 + i % 2 * .1, .9], '#b9804f', { p: [-.6 + (i % 3) * .5, .1 + i * .08, 7.3 + (i % 2) * .2], r: .05 }); s.y.sil([.9, 1], .5, '#ffd451', { p: [0, .2, -6.6], seg: 20, r: .15 }); const z = PK.zar(7); for (const x of [-6.5, 6.5]) for (const q of [-6.4, 6]) C.agac(s.y, [x, 0, q], .7, z, '#ffb3cc'); } s.bitir();
    m.tp = Array.from({ length: TN }, (_, k) => { const t = O.parca('sabit', [0, -.15, tz(k)]); t.kutu([3.4, .3, .98], k % 2 ? '#c98f5a' : '#b9804f', { r: .08 }); t.bitir(); t.goster(false); return t; });
    if (O.sahne) { const g = new T.BoxGeometry(1.4, .2, .5); m.em = Array.from({ length: n }, () => { const q = ag(O, g, '#b9804f'); q.visible = false; return q; }); const c = new T.CylinderGeometry(.95, 1, .12, 28); m.om = Array.from({ length: n }, (_, i) => { const q = ag(O, c, renkI(O, i)); q.position.set(...m.oyYer(i)); q.visible = false; return q; }); }
  },
  oyYer(i) { return [(i - (this.n - 1) / 2) * Math.min(2.2, 13 / this.n), .06, 5.2]; },
  olay(O, ad, d) {
    if (ad === 'pv') puanOlay(O, this, d); if (ad === 'el') this.elde = d;
    if (ad === 'th') { this.tahta[d[0]] = d[1]; this.tp[d[0]].goster(!!d[1]); if (O.sahne) PK.ses(d[1] ? 'puan' : 'vur', .4); }
    if (ad === 'hn') { this.hain = d; if (O.sahne) PK.UI.yazi(d === O.ben ? 'HAİN SENSİN! Gizlice tahta sök.' : 'Biri hain. Köprüyü kurun!', -1, d === O.ben ? '#e2473a' : '#ffd451'); }
    if (ad === 'oy') { this.oylama = 1; if (O.sahne) { this.om.forEach(q => { q.visible = true; }); PK.ses('tac', .8); PK.UI.yazi('Oylama! Şüphelinin rengindeki mindere geç.', -1, '#e0a200'); } }
    if (ad === 'ac' && O.sahne) PK.UI.yazi('Hain: ' + adi(O, d[0]) + (d[1] ? ' · yakalandı!' : ' · kaçtı!'), -1, renkI(O, d[0]));
  },
  itNesne(O, p) {
    const m = this; if (p.i !== m.hain || m.oylama || O.t < m.bek) return false;
    const k = m.tahta.findIndex((v, k) => v && Math.abs(p.p.z - tz(k)) < .8 && Math.abs(p.p.x) < 2.2); if (k < 0) return false;
    m.bek = O.t + 5; O.olay('th', [k, 0], true); puanVer(O, m, p.i, 2); return true;
  },
  hakem(O) {
    const m = this, t = O.t; if (!m.bas) { m.bas = 1; O.olay('hn', Math.floor(O.sans() * O.oy.length), true); }
    for (const p of O.oy) {
      if (p.p.y < -3) { if (m.elde[p.i]) { m.elde[p.i] = 0; O.olay('el', m.elde.slice(), true); } O.isinla(p, (O.sans() - .5) * 6, .2, 6, PI); continue; }
      if (m.oylama || !ayakta(p) || p.i === m.hain) continue;
      if (!m.elde[p.i] && mes(p, ...YIGIN) < 1.4) { m.elde[p.i] = 1; O.olay('el', m.elde.slice(), true); }
      const k = m.tahta.indexOf(0); if (m.elde[p.i] && k >= 0 && Math.abs(p.p.z - (tz(k) + .9)) < 1 && Math.abs(p.p.x) < 2) { m.elde[p.i] = 0; O.olay('el', m.elde.slice(), true); O.olay('th', [k, 1], true); puanVer(O, m, p.i, 1); }
      if (p.p.z < -5.6 && m.tahta.every(v => v) && !p.gecti) { p.gecti = 1; puanVer(O, m, p.i, 3); }
    }
    if (!m.oylama && t > OYL) { m.oylama = 1; O.olay('oy', 1, true); }
    if (t > m.sure) {
      let dogru = 0, say = 0; for (const p of O.oy) if (p.i !== m.hain) { say++; const q = m.oyYer(m.hain); if (mes(p, q[0], q[2]) < 1.1) { dogru++; puanVer(O, m, p.i, 5); } }
      const yakalandi = dogru * 2 > say; if (!yakalandi) puanVer(O, m, m.hain, 8); O.olay('ac', [m.hain, yakalandi ? 1 : 0], true); O.bitti = sirala(O, i => m.puan[i]);
    }
  },
  deger: degerPuan,
  bot(O, p, dt) {
    const m = this, z = p.z;
    if (m.oylama) { if (z.oy == null) { let j = m.hain; if (p.i === m.hain || O.sans() > z.bec * .8) do j = Math.floor(O.sans() * O.oy.length); while (j === p.i && O.oy.length > 1); z.oy = j; } const q = m.oyYer(z.oy); if (p.p.z > 3.9) B.git(p, q[0], q[2], 1, O); else B.git(p, 0, 5.5, 1, O); return; }
    const git = (x, zz) => B.git(p, Math.abs(p.p.z) < 4.4 ? 0 : x, zz, .9, O);
    if (p.i === m.hain) { const k = m.tahta.findIndex(v => v); if (k >= 0 && O.t > m.bek + 2) { git(0, tz(k) + .2); if (Math.abs(p.p.z - tz(k)) < .7 && Math.abs(p.p.x) < 2) B.it(p); return; } git(Math.sin(O.t * .5) * 3, 6); return; }
    const k = m.tahta.indexOf(0); if (k < 0) { git(0, -6); return; }
    if (!m.elde[p.i]) git(...YIGIN); else git(0, tz(k) + 1);
  },
  kare(O) { const m = this; if (!m.em) return; O.oy.forEach((p, i) => { const q = m.em[i]; q.visible = !!m.elde[i] && !p.gizli && !!p.R; if (q.visible) { q.position.set(p.R.x, p.R.y + 1.15, p.R.z); q.rotation.y = .3; } }); },
  kadraj() { return [[-7.5, 0, -7], [7.5, 0, -7], [-7.5, 0, 8], [7.5, 0, 8]]; }
});

/* ---------- 18) AÇIK ARTIRMALI PARKUR ---------- */
const BL = [['Rüzgâr', '#5ad1ff', -4.4], ['Top yağmuru', '#ff6b57', 0], ['Buz', '#c9e8ff', 4.4]];
const AT = 22, AS = 8;                                  // tur süresi, artırma süresi
const evre = t => { const u = (t - 2) % AT; return t < 2 ? null : { tur: Math.floor((t - 2) / AT), art: u < AS, u }; };
const gulle = (t, j) => { const u = (t + j * .9) % 3.6 / 3.6; return [-9 + u * 18, (j - 2.5) * 2.1]; };
PK.oyun({
  id: 'artirma', ad: 'Açık Artırmalı Parkur', alt: 'Belayı parayla sen seç', renk: '#1f8a70', renk2: '#ffd451', sure: 2 + AT * 4, ortam: 'gunduz', muzik: 315, tozRenk: '#eafaff', tuslar: [['WASD', 'Yürü'], ['Boşluk', 'Zıpla'], ['Sol tık / E', 'Artır · İt']],
  kamera: { yon: [0, 1.2, 1], min: 20, max: 28, fov: 44, h: [0, 0, .4], mer: .1 },
  kurallar: [kart('Artır', 'Bir bela minderine geç, sol tıkla yıldız yatır.', yazi_('+1'), 'sevin'), kart('En çok veren seçer', 'O bela herkesi vurur, seçeni vurmaz.', yazi_('👑')), kart('Yıldız topla', 'Sonda en çok yıldızı olan kazanır.', top_('#ffd451', 20))],
  dogum: dogum(3),
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(3); m.yl = Array(10).fill(null); m.teklif = [0, 0, 0]; m.kim = [-1, -1, -1]; m.bela = -1; m.patron = -1; m.bek = Array(n).fill(0);
    const s = ada(O, 10, '#d5f0c8', true, 89); if (s.y) BL.forEach(([, r, x]) => { s.y.sil([1.6, 1.7], .1, r, { p: [x, .03, -5], seg: 28, r: .03 }); }); s.bitir();
    if (O.sahne) { const yg = yildizGeo(.42); m.ym = m.yl.map(() => { const q = ag(O, yg, '#ffd451', { emissive: 0x665000 }); q.visible = false; return q; }); const g = new T.SphereGeometry(.55, 18, 14); m.gm = Array.from({ length: 6 }, () => { const q = ag(O, g, '#ff6b57'); q.visible = false; return q; }); }
  },
  yeni(O, k) { const a = O.sans() * TAU, r = 1 + O.sans() * 7.5; O.olay('yl', [k, +(Math.sin(a) * r).toFixed(2), +(Math.cos(a) * r).toFixed(2)], true); },
  olay(O, ad, d) {
    if (ad === 'pv') puanOlay(O, this, d); if (ad === 'yl') this.yl[d[0]] = [d[1], d[2]];
    if (ad === 'tk') { this.teklif = d[0]; this.kim = d[1]; if (O.sahne && d[2] >= 0) { PK.ses('puan', .5); PK.UI.art(d[2], BL[d[3]][0] + ' ' + d[0][d[3]], BL[d[3]][1]); } }
    if (ad === 'ev') { this.bela = d[0]; this.patron = d[1]; if (O.sahne) { PK.ses('tac', .7); PK.UI.yazi(d[0] === -2 ? 'Artırma! Mindere geç, sol tıkla.' : d[0] < 0 ? 'Teklif yok: bela yok!' : adi(O, d[1]) + ' seçti: ' + BL[d[0]][0] + '!', -1, d[0] >= 0 ? BL[d[0]][1] : '#ffd451'); } }
  },
  itNesne(O, p) {
    const m = this, e = evre(O.t); if (!e || !e.art) return false; if (O.t < m.bek[p.i]) return true;
    const j = BL.findIndex(([, , x]) => mes(p, x, -5) < 1.8); if (j < 0 || m.puan[p.i] < 1) return true; m.bek[p.i] = O.t + .35;
    m.teklif[j]++; m.kim[j] = p.i; puanVer(O, m, p.i, -1); O.olay('tk', [m.teklif.slice(), m.kim.slice(), p.i, j], true); return true;
  },
  adim(O) {
    const m = this, e = evre(O.t); if (!e || e.art || m.bela < 0) return;
    for (const p of O.oy) { if (p.uzak || !ayakta(p) || p.i === m.patron) continue; const v = p.b.linvel();
      if (m.bela === 0) hizVer(p, v.x + Math.sin(e.tur * 2 + 1) * .2, null, v.z + Math.cos(O.t * .8) * .16);
      else if (m.bela === 2 && p.yerde) { const k = (p.buz = p.buz || { x: v.x, z: v.z }); k.x += (v.x - k.x) * .045; k.z += (v.z - k.z) * .045; hizVer(p, k.x, null, k.z); } }
  },
  hakem(O) {
    const m = this, t = O.t, e = evre(t); if (!m.bas) { m.bas = 1; m.yl.forEach((_, k) => m.yeni(O, k)); }
    if (e) { const an = e.tur * 2 + (e.art ? 0 : 1); if (an !== m.an) { m.an = an;
      if (e.art) { m.teklif = [0, 0, 0]; m.kim = [-1, -1, -1]; O.olay('tk', [m.teklif.slice(), m.kim.slice(), -1, 0], true); O.olay('ev', [-2, -1], true); }
      else { const en = Math.max(...m.teklif), j = en > 0 ? m.teklif.indexOf(en) : -1; O.olay('ev', [j, j < 0 ? -1 : m.kim[j]], true); } } }
    for (const p of O.oy) {
      if (p.p.y < -3) { geri(O, m, p); continue; }
      if (e && !e.art && ayakta(p)) { m.yl.forEach((y, k) => { if (y && mes(p, y[0], y[1]) < .85) { puanVer(O, m, p.i, 1); m.yeni(O, k); } });
        if (m.bela === 1 && p.i !== m.patron && p.p.y < 1.8 && !(p.kor2 > t)) for (let j = 0; j < 6; j++) { const g = gulle(t, j); if (mes(p, g[0], g[1]) < .95) { p.kor2 = t + 1.6; O.darbe(p, 7, 5, 0, 2); puanVer(O, m, p.i, -1); break; } } }
    }
    bitis(O, m);
  },
  deger(O, p) { return this.puan[p.i] + ' yıldız'; },
  bot(O, p, dt) {
    const m = this, z = p.z, e = evre(O.t);
    if (e && e.art) { if (z.tur !== e.tur) { z.tur = e.tur; z.j = Math.floor(O.sans() * 3); z.but = Math.min(m.puan[p.i], Math.floor(O.sans() * 5)); z.ver = 0; } const x = BL[z.j][2] + (p.i % 3 - 1) * .5; B.git(p, x, -5, 1, O); if (z.ver < z.but && mes(p, BL[z.j][2], -5) < 1.6 && O.sans() < dt * 2) { z.ver++; B.it(p); } return; }
    const h = enYakin(p, m.yl); if (h) B.git(p, h[0], h[1], 1, O); if (m.bela === 1 && p.i !== m.patron) for (let j = 0; j < 6; j++) { const g = gulle(O.t + .3, j); if (mes(p, g[0], g[1]) < 1 && p.yerde && O.sans() < z.bec * .2) B.zip(p); } itBot(O, p, dt, .3);
  },
  kare(O) {
    const m = this; if (!m.ym) return; const e = evre(O.t), top = e && !e.art && m.bela === 1;
    m.ym.forEach((q, k) => { const y = m.yl[k]; q.visible = !!y; if (y) { q.position.set(y[0], .65, y[1]); q.rotation.y = O.t * 2 + k; } });
    m.gm.forEach((q, j) => { q.visible = !!top; if (top) { const g = gulle(O.t, j); q.position.set(g[0], .6, g[1]); q.rotation.z = -O.t * 7; } });
  },
  kadraj() { return [[-9, 0, -8], [9, 0, -8], [-9, 0, 9], [9, 0, 9]]; }
});
})(typeof window !== 'undefined' ? window : globalThis);
