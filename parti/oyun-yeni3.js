/* SON DÖRT: Patlayan Buzul, Kukla Ustası, Fırın Kaçışı, Çizgi Ustası */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, E = PK.eul, C = PK.dekor, kis = PK.kis, PI = Math.PI, TAU = PI * 2;
const { renkI, sirala, mes, ayakta, dogum, geri, sinirSon, hizVer, ada, mal, ag, yildizGeo, puanVer, puanOlay, degerPuan, bitis, kart, top_, yazi_, TUS } = PK.yeni;
const itBot = (O, p, dt, k) => { const o = B.yakin(O, p); if (o && p.z.yd < 1.4 && O.sans() < dt * (k || .6)) { p.yaw = Math.atan2(o.p.x - p.p.x, o.p.z - p.p.z); B.it(p); } };
const deniz = (O, renk, y) => { const s = O.parca('sabit'); if (s.y) s.y.kutu([60, .2, 60], renk, { p: [0, y, 0], r: .05 }); s.bitir(); };

/* ---------- 19) PATLAYAN BUZUL ---------- */
const HX = []; for (let q = -3; q <= 3; q++) for (let r = -3; r <= 3; r++) if (Math.abs(q + r) <= 3) HX.push([(q + r / 2) * 2.1, r * 1.82]);
PK.oyun({
  id: 'buzul', ad: 'Patlayan Buzul', alt: 'Buz çatlıyor, ayakta kalan kazanır', renk: '#2f8fd0', renk2: '#d8f4ff', sure: 90, ortam: 'gunduz', muzik: 270, tozRenk: '#eafaff', tuslar: TUS,
  kamera: { yon: [0, 1.25, 1], min: 18, max: 26, fov: 44, h: [0, 0, .4], mer: .15 },
  kurallar: [kart('Durma', 'Bastığın buz çatlar, sonra kırılıp batar.', (c, w, h, t, u, Q, z) => Q.k(c, w * .55, z - 6, w * .2, 10, 4, '#d8f4ff')), kart('Zıpla, çatlat', 'Rakibin yanına zıplarsan buzu daha çabuk kırarsın.', top_('#ff6b57', 22), 'zipla'), kart('Son kalan', 'Suya düşen elenir.', yazi_('1.'), 'sevin')],
  dogum(O, i, n) { const h = HX[[4, 32, 7, 29, 0, 36, 15, 21][i % 8]]; return [h[0], 0, h[1], Math.atan2(-h[0], -h[1])]; },
  kur(O) {
    const m = this; m.n = O.n || 4; O.tutYok = true; m.can = HX.map(() => 1); m.dur = HX.map(() => 0);
    deniz(O, '#3a9ad9', -3.5);
    m.kr = HX.map(([x, z]) => { const s = O.parca('sabit', [x, -.35, z]); s.sil([1.18, 1.08], .7, '#e4f6ff', { seg: 6, r: .12 }); s.bitir(); return s; });
  },
  olay(O, ad, d) {
    if (ad !== 'bz') return; const [k, v] = d, s = this.kr[k]; this.can[k] = v;
    if (v <= 0) { s.goster(false); if (O.sahne) { PK.ses('vur', .4); O.efekt.sac(HX[k][0], 0, HX[k][1], 12, ['#ffffff', '#bfe8ff'], 1); } } else if (s.g) { s.g.position.y = -.35 - (1 - v) * .22; s.g.rotation.z = (k % 2 ? 1 : -1) * (1 - v) * .09; }
  },
  hasar(O, k, v) { if (this.can[k] <= 0) return; this.dur[k] += v; const c = this.dur[k] >= 1 ? 0 : this.dur[k] > .66 ? .34 : this.dur[k] > .33 ? .67 : 1; if (c !== this.can[k]) O.olay('bz', [k, c], true); },
  hakem(O, dt) {
    const m = this, t = O.t; if (!m.son && t > 40) { m.son = 1; O.olay('yaz', [-1, 'Buzul dağılıyor!', '#e2473a']); }
    for (const p of O.oy) {
      if (!p.canli) continue; if (p.p.y < -2) { O.ele(p, 'su'); continue; }
      if (p.v.y < -2.5) p.hava = 1; const k = HX.findIndex(([x, z], i) => m.can[i] > 0 && mes(p, x, z) < 1.1);
      if (t > 3 && k >= 0 && p.yerde) { if (p.hava) { p.hava = 0; m.hasar(O, k, .16); } m.hasar(O, k, dt * (.16 + t * .0035)); }
    }
    if (t > 40 && (m.yt = (m.yt || 0) + dt) > 2.2) { m.yt = 0; const L = HX.map((h, i) => i).filter(i => m.can[i] > 0); if (L.length > 4) m.hasar(O, L[Math.floor(O.sans() * L.length)], 1); }
    const s = O.oy.filter(p => p.canli); if (s.length <= (O.oy.length > 1 ? 1 : 0) || t > m.sure) O.bitti = sirala(O, i => O.oy[i].canli ? 1e6 : O.oy[i].elT);
  },
  deger(O, p) { return p.canli ? 'ayakta' : 'elendi'; },
  bot(O, p, dt) {
    const m = this, z = p.z;
    if (z.h == null || m.can[z.h] <= 0 || mes(p, ...HX[z.h]) < .7 || B.karar(p, dt, .8)) { let es = -1e9; HX.forEach(([x, q], i) => { if (m.can[i] <= 0) return; const d = mes(p, x, q); if (d > 4.5) return; const s = m.can[i] * 3 - Math.abs(d - 2.1) + O.sans() * 2; if (s > es) { es = s; z.h = i; } }); }
    if (z.h != null) B.git(p, ...HX[z.h], .9, O); const k = HX.findIndex(([x, q], i) => m.can[i] > 0 && mes(p, x, q) < 1.1); if (p.yerde && (k < 0 || m.can[k] < .5) && O.sans() < dt * (1 + z.bec * 3)) B.zip(p); itBot(O, p, dt, .4);
  },
  kare() { }, kadraj() { return [[-7, 0, -6], [7, 0, -6], [-7, 0, 6.5], [7, 0, 6.5]]; }
});

/* ---------- 20) KUKLA USTASI ---------- */
const KR = 8;
PK.oyun({
  id: 'kukla', ad: 'Kukla Ustası', alt: 'Biri yürür, sırtındaki yastık fırlatır', renk: '#a0579f', renk2: '#ffe08a', sure: 80, ortam: 'seker', muzik: 305, tozRenk: '#fff3e6', tuslar: [['WASD', 'Yürü / nişan al'], ['Sol tık / E', 'Yastık at'], ['Boşluk', 'Zıpla']],
  kamera: { yon: [0, 1.15, 1], min: 19, max: 27, fov: 44, h: [0, .8, .4], mer: .12 },
  kurallar: [kart('İkili ol', 'Biri yürür, diğeri onun sırtında oturur.', (c, w, h, t, u, Q, z) => { Q.ayi(c, w * .72, z, 1, '#ff6b57', 'kos', t); Q.ayi(c, w * .72, z - 40, .75, '#ff6b57', 'sevin', t); }), kart('Yastık at', 'Sırttaki nişan alıp sol tıkla atar. İsabet: 2 puan.', yazi_('pof!'), 'sevin'), kart('Sırayla', 'Her 20 saniyede yer değişirsiniz.', top_('#ffd451', 20))],
  dogum(O, i, n) { const a = (i >> 1) / Math.ceil(n / 2) * TAU + PI / 4; return [Math.sin(a) * 5 + (i % 2) * .8, 0, Math.cos(a) * 5, a + PI]; },
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.bek = Array(n).fill(0); m.faz = 0; m.ys = [];
    ada(O, KR, '#f3d8f0', false, 97).bitir();
    if (O.sahne) { const g = new T.BoxGeometry(.62, .34, .5); m.ym = Array.from({ length: 12 }, () => { const q = ag(O, g, '#ffffff'); q.visible = false; return q; }); }
  },
  surucu(i) { const j = this.n >= 3 && (i ^ 1) < this.n ? i ^ 1 : -1; if (j < 0) return -1; const ust = (i >> 1) * 2 + this.faz; return i === ust ? j : -1; },   // i sırttaysa taşıyanın numarası
  olay(O, ad, d) { if (ad === 'pv') puanOlay(O, this, d); if (ad === 'fz') { this.faz = d; if (O.sahne) { PK.ses('tac', .6); PK.UI.yazi(this.surucu(O.ben) >= 0 ? 'Sırttasın: nişan al, at!' : 'Sen yürüyorsun!', -1, '#ffd451'); } } if (ad === 'ys') { this.ys = d; } },
  itNesne(O, p) {
    const m = this, j = m.n >= 3 && (p.i ^ 1) < m.n ? p.i ^ 1 : -1; if (j >= 0 && m.surucu(p.i) < 0) return false; if (O.t < m.bek[p.i] || O.t < 3) return true; m.bek[p.i] = O.t + .9;
    let a = p.yaw; if (Math.hypot(p.gir.x, p.gir.z) > .3) a = Math.atan2(p.gir.x, p.gir.z);
    (m.mr = m.mr || []).push({ x: p.p.x, z: p.p.z, y: p.p.y + .2, a, t: O.t, i: p.i }); return true;
  },
  adim(O) {
    const m = this; for (const p of O.oy) { if (p.uzak) continue; const j = m.surucu(p.i); if (j < 0) continue; const q = O.oy[j]; if (!ayakta(q) || p.gizli) continue; p.b.setTranslation({ x: q.p.x, y: q.p.y + 1.15, z: q.p.z }, true); const v = q.b.linvel(); p.b.setLinvel({ x: v.x, y: 0, z: v.z }, true); }
  },
  hakem(O, dt) {
    const m = this, t = O.t; sinirSon(O, m); if (!m.bas) { m.bas = 1; O.olay('fz', 0, true); }
    const f = Math.floor(t / 20) % 2; if (f !== m.faz) O.olay('fz', f, true);
    for (const p of O.oy) if (p.p.y < -3 && m.surucu(p.i) < 0) { const k = p.son2; if (k && t - k[1] < 3) puanVer(O, m, k[0], 1); geri(O, m, p); }
    m.mr = (m.mr || []).filter(y => {
      const u = t - y.t, x = y.x + Math.sin(y.a) * 13 * u, z = y.z + Math.cos(y.a) * 13 * u; y.cx = x; y.cz = z; y.cy = y.y - u * u * 2.5;
      for (const q of O.oy) if (q.i !== y.i && (m.n < 3 || q.i >> 1 !== y.i >> 1) && ayakta(q) && m.surucu(q.i) < 0 && Math.hypot(q.p.x - x, q.p.z - z) < .9) { O.darbe(q, Math.sin(y.a) * 9, 3.5, Math.cos(y.a) * 9, 1); q.son2 = [y.i, t]; puanVer(O, m, y.i, 2); if ((q.i ^ 1) < m.n) puanVer(O, m, q.i ^ 1, 0); return false; }
      return u < 1;
    });
    if ((m.yt = (m.yt || 0) + dt) > .05) { m.yt = 0; O.olay('ys', m.mr.map(y => [+y.cx.toFixed(2), +y.cy.toFixed(2), +y.cz.toFixed(2)])); }
    bitis(O, m);
  },
  deger: degerPuan,
  bot(O, p, dt) {
    const m = this, solo = m.n < 3 || (p.i ^ 1) >= m.n, ust = m.surucu(p.i) >= 0;
    let en = null, ed = 1e9; for (const o of O.oy) if (o !== p && (m.n < 3 || o.i >> 1 !== p.i >> 1) && ayakta(o) && m.surucu(o.i) < 0) { const d = mes(p, o.p.x, o.p.z); if (d < ed) { ed = d; en = o; } }
    if (ust) { if (!en) { B.dur(p); return; } p.gir.x = (en.p.x - p.p.x) / ed; p.gir.z = (en.p.z - p.p.z) / ed; if (ed < 9 && O.sans() < dt * (.7 + p.z.bec)) B.it(p); return; }
    if (Math.hypot(p.p.x, p.p.z) > KR - 2.2) B.git(p, 0, 0, 1, O); else if (B.karar(p, dt, 1.2) || !p.z.h) p.z.h = [(O.sans() - .5) * 11, (O.sans() - .5) * 11]; else B.git(p, ...p.z.h, .75, O);
    if (solo && en && O.sans() < dt * .6) { p.yaw = Math.atan2(en.p.x - p.p.x, en.p.z - p.p.z); m.itNesne(O, p); }
  },
  kare(O) { const m = this; if (!m.ym) return; m.ym.forEach((q, k) => { const y = m.ys[k]; q.visible = !!y; if (y) { q.position.set(y[0], y[1], y[2]); q.rotation.set(O.t * 9 + k, O.t * 7, 0); } }); },
  kadraj() { return [[-7.5, 0, -7], [7.5, 0, -7], [-7.5, 0, 8], [7.5, 0, 8]]; }
});

/* ---------- 21) FIRIN KAÇIŞI ---------- */
const HT = 18, hamur = t => { const u = t < 3 ? 0 : (t - 3) % HT; return u < 13 ? .9 + u * .52 : u < 15 ? 7.66 : .9 + (HT - u) / 3 * 6.76; };
PK.oyun({
  id: 'firin', ad: 'Fırın Kaçışı', alt: 'Hamur kabarmadan malzemeyi kaçır', renk: '#c8702c', renk2: '#ffe2b0', sure: 75, ortam: 'ciftlik', muzik: 335, tozRenk: '#fff0c8', tuslar: TUS,
  kamera: { yon: [0, 1.25, 1], min: 19, max: 27, fov: 44, h: [0, .2, .4], mer: .1 },
  kurallar: [kart('Malzeme topla', 'Ortaya yakın malzeme daha değerli.', top_('#ff6b8a', 18, 20)), kart('Kenara yetiştir', 'Puan ancak tepsinin kenarına gelince yazılır.', yazi_('+6')), kart('Hamura yapışma', 'Hamur dokunursa elindekiler gider.', (c, w, h, t, u, Q, z) => Q.y(c, w * .76, z, 34 + u * 26, '#ffe2b0'), 'dur')],
  dogum: dogum(8.8),
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.cep = Array(n).fill(0); m.yl = Array(12).fill(null);
    const s = ada(O, 9.8, '#c9ccd4', true, 101); if (s.y) for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; s.y.kutu([1, .05, .3], i % 2 ? '#ff8a5c' : '#fff3e0', { p: [Math.sin(a) * 8.4, .02, Math.cos(a) * 8.4], q: E(0, a, 0), r: .01 }); } s.bitir();
    if (O.sahne) { m.hm = ag(O, new T.SphereGeometry(1, 40, 24, 0, TAU, 0, PI / 2), '#ffe2b0', { roughness: .85 }); const g = new T.DodecahedronGeometry(.32); m.ym = m.yl.map((_, k) => { const q = ag(O, g, ['#ff6b8a', '#ffd451', '#8a5a3a'][k % 3]); q.visible = false; return q; }); }
  },
  yeni(O, k) { const a = O.sans() * TAU, r = 1.6 + (k % 3) * 2.2 + O.sans(); O.olay('yl', [k, +(Math.sin(a) * r).toFixed(2), +(Math.cos(a) * r).toFixed(2)], true); },
  olay(O, ad, d) { if (ad === 'pv') puanOlay(O, this, d); if (ad === 'yl') this.yl[d[0]] = [d[1], d[2]]; if (ad === 'cp') this.cep = d; },
  adim(O) { const R = hamur(O.t); for (const p of O.oy) { if (p.uzak || !ayakta(p)) continue; const d = Math.hypot(p.p.x, p.p.z) || .1; if (d < R + .3 && p.p.y < 2.6) { const v = p.b.linvel(); hizVer(p, p.p.x / d * 3.2 + v.x * .4, null, p.p.z / d * 3.2 + v.z * .4); } } },
  hakem(O) {
    const m = this, t = O.t; sinirSon(O, m); if (!m.bas) { m.bas = 1; m.yl.forEach((_, k) => m.yeni(O, k)); }
    const R = hamur(t), cep = () => O.olay('cp', m.cep.slice(), true);
    for (const p of O.oy) {
      if (p.p.y < -3) { geri(O, m, p); continue; }
      const d = Math.hypot(p.p.x, p.p.z); p.hizK = 1 - Math.min(.25, m.cep[p.i] * .03);
      if (ayakta(p) && d < R && p.p.y < 2.4 && m.cep[p.i]) { m.cep[p.i] = 0; cep(); O.olay('yaz', [p.i, 'Hamura yapıştın!', '#e2473a']); }
      if (ayakta(p)) m.yl.forEach((y, k) => { if (y && Math.hypot(y[0], y[1]) > R && mes(p, y[0], y[1]) < .85) { m.cep[p.i] += 3 - k % 3; cep(); m.yeni(O, k); } });
      if (m.cep[p.i] && d > 8.3) { const v = m.cep[p.i]; m.cep[p.i] = 0; cep(); puanVer(O, m, p.i, v); }
    }
    bitis(O, m);
  },
  deger(O, p, son) { const c = this.cep[p.i]; return this.puan[p.i] + (son || !c ? ' puan' : ' (+' + c + ')'); },
  bot(O, p, dt) {
    const m = this, z = p.z, R = hamur(O.t), d = Math.hypot(p.p.x, p.p.z) || 1; if (!z.h) z.h = 2 + Math.floor(O.sans() * 8);
    let hdf = null, ed = 1e9; for (const y of m.yl) if (y && Math.hypot(y[0], y[1]) > R + 1) { const u = mes(p, y[0], y[1]); if (u < ed) { ed = u; hdf = y; } }
    if (m.cep[p.i] >= z.h || d < R + .6 + z.bec || !hdf) B.git(p, p.p.x / d * 9, p.p.z / d * 9, 1, O); else B.git(p, hdf[0], hdf[1], 1, O);
    if (!m.cep[p.i]) z.h = 2 + Math.floor(O.sans() * 8); itBot(O, p, dt, .35);
  },
  kare(O) { const m = this; if (!m.hm) return; const R = hamur(O.t), w = Math.sin(O.t * 5) * .015; m.hm.scale.set(R * (1 + w), .7 + R * .2, R * (1 - w)); m.ym.forEach((q, k) => { const y = m.yl[k]; q.visible = !!y && Math.hypot(y[0], y[1]) > R; if (q.visible) { q.position.set(y[0], .5, y[1]); q.rotation.y = O.t * 2 + k; q.scale.setScalar(1.3 - (k % 3) * .2); } }); },
  kadraj() { return [[-9, 0, -8.5], [9, 0, -8.5], [-9, 0, 9.5], [9, 0, 9.5]]; }
});

/* ---------- 22) ÇİZGİ USTASI ---------- */
const AD = [[0, 0, 2.6], [-7, -4.5, 1.6], [7, -4.5, 1.6], [-7, 4.5, 1.6], [7, 4.5, 1.6]], KN = 40, KA = 1.05, KO = 6.5;
const karada = (x, z) => AD.some(([a, b, r]) => Math.hypot(x - a, z - b) < r);
PK.oyun({
  id: 'cizgi', ad: 'Çizgi Ustası', alt: 'Uçurumun üstüne yol çiz', renk: '#2a7f9e', renk2: '#ffd451', sure: 80, ortam: 'seker', muzik: 315, tozRenk: '#eafaff', tuslar: [['WASD', 'Yön ver'], ['Sol tık / E', 'Yol çiz'], ['Boşluk', 'Zıpla']],
  kamera: { yon: [0, 1.3, 1], min: 20, max: 28, fov: 44, h: [0, 0, .4], mer: .1 },
  kurallar: [kart('Yol çiz', 'Sol tık: baktığın yöne köprü çizilir. Birkaç saniye dayanır.', (c, w, h, t, u, Q, z) => { for (let i = 0; i < 5; i++) if (i < u * 7) Q.k(c, w * .45 + i * 24, z - 10, 20, 9, 3, '#ffd451'); }), kart('Yıldız topla', 'Yıldızlar uzak adalarda ve havada asılı yerlerde.', top_('#ffd451', 20)), kart('Herkes geçer', 'Senin yolundan rakip de yürüyebilir. Dikkat!', yazi_('!'), 'sevin')],
  dogum(O, i, n) { const a = i / n * TAU; return [Math.sin(a) * 1.6, 0, Math.cos(a) * 1.6, a]; },
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.bek = Array(n).fill(0); m.yl = Array(7).fill(null); m.sira = 0; m.om = Array(KN).fill(0); m.kuy = [];
    deniz(O, '#4aa8e0', -4);
    for (const [x, z, r] of AD) { const s = O.parca('sabit', [x, 0, z]); s.sil([r, r], .6, '#a9d97a', { p: [0, -.3, 0], seg: 32, r: .2 }); if (s.y) { s.y.sil([r * .4, r * .85], 2.6, '#c39a74', { p: [0, -1.8, 0], seg: 24, r: .25 }); C.agac(s.y, [r * .6, 0, -r * .6], .4, PK.zar(Math.abs(x * 3 + z) | 1), '#ffb3cc'); } s.bitir(); }
    m.kr = Array.from({ length: KN }, () => { const s = O.parca('kin', [0, -30, 0]); s.kutu([1.5, .24, 1.15], '#ffd451', { r: .09 }); s.bitir(); s.goster(false); return s; });
    if (O.sahne) { const g = yildizGeo(.45); m.ym = m.yl.map(() => { const q = ag(O, g, '#ffd451', { emissive: 0x665000 }); q.visible = false; return q; }); }
  },
  yeni(O, k) { let x, z; if (O.sans() < .5) { const a = AD[1 + Math.floor(O.sans() * 4)]; x = a[0] + (O.sans() - .5) * 1.6; z = a[1] + (O.sans() - .5) * 1.6; } else { x = (O.sans() - .5) * 14; z = (O.sans() - .5) * 10; } O.olay('yl', [k, +x.toFixed(2), +z.toFixed(2)], true); },
  olay(O, ad, d) {
    if (ad === 'pv') puanOlay(O, this, d); if (ad === 'yl') this.yl[d[0]] = [d[1], d[2]];
    if (ad === 'kr') { const s = this.kr[d[0]]; if (d[1] == null) s.goster(false); else { s.goster(true); s.isinla(d[1], -.12, d[2]); s.b.setRotation(E(0, d[3], 0), true); if (s.g) { s.g.position.set(d[1], -.12, d[2]); s.g.rotation.set(0, d[3], 0); } if (s.q) s.q.copy(E(0, d[3], 0)); if (s.q0) s.q0.copy(s.q); if (O.sahne) PK.ses('puan', .12); } }
  },
  itNesne(O, p) {
    const m = this; if (O.t < m.bek[p.i] || O.t < 2.5) return true; m.bek[p.i] = O.t + 2.6;
    let a = p.yaw; if (Math.hypot(p.gir.x, p.gir.z) > .3) a = Math.atan2(p.gir.x, p.gir.z);
    for (let j = 0; j < 7; j++) m.kuy.push({ t: O.t + j * .06, x: +(p.p.x + Math.sin(a) * (j + .5) * KA).toFixed(2), z: +(p.p.z + Math.cos(a) * (j + .5) * KA).toFixed(2), a: +a.toFixed(2) });
    return true;
  },
  hakem(O) {
    const m = this, t = O.t; sinirSon(O, m); if (!m.bas) { m.bas = 1; m.yl.forEach((_, k) => m.yeni(O, k)); }
    m.kuy = m.kuy.filter(q => { if (t < q.t) return true; const k = m.sira++ % KN; m.om[k] = t + KO; O.olay('kr', [k, q.x, q.z, q.a], true); return false; });
    m.om.forEach((v, k) => { if (v && t > v) { m.om[k] = 0; O.olay('kr', [k, null], true); } });
    for (const p of O.oy) {
      if (p.p.y < -3) { puanVer(O, m, p.i, -1); geri(O, m, p); continue; }
      if (ayakta(p)) m.yl.forEach((y, k) => { if (y && mes(p, y[0], y[1]) < .9 && p.p.y > 0) { puanVer(O, m, p.i, karada(y[0], y[1]) ? 3 : 2); m.yeni(O, k); } });
    }
    bitis(O, m);
  },
  deger: degerPuan,
  bot(O, p, dt) {
    const m = this, z = p.z; let en = null, ed = 1e9; for (const y of m.yl) if (y) { const d = mes(p, y[0], y[1]); if (d < ed) { ed = d; en = y; } }
    if (!en) return; const a = Math.atan2(en[0] - p.p.x, en[1] - p.p.z), ileriX = p.p.x + Math.sin(a) * .9, ileriZ = p.p.z + Math.cos(a) * .9;
    const var_ = karada(ileriX, ileriZ) || m.kr.some((s, k) => s.var && m.om[k] - O.t > .8 && Math.hypot(s.p.x - ileriX, s.p.z - ileriZ) < .8);
    if (var_) B.git(p, en[0], en[1], 1, O); else if (O.t > m.bek[p.i] && p.yerde) { p.yaw = a; p.gir.x = Math.sin(a) * .35; p.gir.z = Math.cos(a) * .35; B.it(p); } else B.dur(p);
  },
  kare(O) { const m = this; if (!m.ym) return; m.ym.forEach((q, k) => { const y = m.yl[k]; q.visible = !!y; if (y) { q.position.set(y[0], .75 + Math.sin(O.t * 3 + k) * .12, y[1]); q.rotation.y = O.t * 2 + k; } }); },
  kadraj() { return [[-9, 0, -6], [9, 0, -6], [-9, 0, 6.5], [9, 0, 6.5]]; }
});

/* ---------- 23) KELEBEK ETKİSİ ---------- */
const TR_ = 27, SN = 48;
const raund = t => Math.min(2, Math.floor(t / TR_));
PK.oyun({
  id: 'kelebek', ad: 'Kelebek Etkisi', alt: 'Bugün ek, sonraki raundda biç', renk: '#5a9a4a', renk2: '#ff9fc0', sure: TR_ * 3, ortam: 'gunduz', muzik: 320, tozRenk: '#eafff0', tuslar: [['WASD', 'Yürü'], ['Sol tık / E', 'Tohum ek'], ['Boşluk', 'Zıpla / filiz ez']],
  kamera: { yon: [0, 1.25, 1], min: 19, max: 27, fov: 44, h: [0, 0, .4], mer: .1 },
  kurallar: [kart('Tohum ek', 'Raund başına 3 tohum. Rakip filizinin üstüne zıplayıp ezebilir.', top_('#8fd06a', 12, 10), 'zipla'), kart('Sonraki raund', 'Filiz çalı olur: değen rakip havaya fırlar.', top_('#3f8f4a', 26, 24)), kart('Son raund', 'Ağaç olur ve sahibine sürekli puan verir.', top_('#ff9fc0', 34, 70), 'sevin')],
  dogum: dogum(6),
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.tm = []; m.tohumlar = Array(n).fill(3); m.r = -1; m.yl = Array(6).fill(null); m.bek = Array(n).fill(0);
    ada(O, 9.6, '#c9e6a0', true, 103).bitir();
    if (O.sahne) { const g = yildizGeo(.42); m.ym = m.yl.map(() => { const q = ag(O, g, '#ffd451', { emissive: 0x665000 }); q.visible = false; return q; }); m.gr = []; }
  },
  yeni(O, k) { const a = O.sans() * TAU, r = O.sans() * 8; O.olay('yl', [k, +(Math.sin(a) * r).toFixed(2), +(Math.cos(a) * r).toFixed(2)], true); },
  olay(O, ad, d) {
    const m = this; if (ad === 'pv') puanOlay(O, m, d); if (ad === 'yl') m.yl[d[0]] = [d[1], d[2]];
    if (ad === 'ek') { m.tm[d[0]] = { x: d[1], z: d[2], i: d[3], r: d[4] }; if (O.sahne) PK.ses('puan', .3); }
    if (ad === 'ez') { m.tm[d] = null; if (O.sahne) PK.ses('vur', .4); }
    if (ad === 'rn') { m.r = d; m.tohumlar = Array(m.n).fill(3); if (O.sahne && d) { PK.ses('tac', .8); PK.UI.yazi(d === 1 ? 'Filizler çalı oldu!' : 'Ağaçlar meyve veriyor!', -1, '#ffd451'); } }
  },
  itNesne(O, p) { const m = this; if (O.t < m.bek[p.i] || m.tohumlar[p.i] < 1 || m.tm.length >= SN || Math.hypot(p.p.x, p.p.z) > 9) return false; m.bek[p.i] = O.t + .8; m.tohumlar[p.i]--; O.olay('ek', [m.tm.length, +p.p.x.toFixed(2), +p.p.z.toFixed(2), p.i, m.r], true); return true; },
  hakem(O, dt) {
    const m = this, t = O.t; sinirSon(O, m); if (!m.bas) { m.bas = 1; m.yl.forEach((_, k) => m.yeni(O, k)); }
    const r = raund(t); if (r !== m.r) O.olay('rn', r, true);
    for (const p of O.oy) {
      if (p.p.y < -3) { geri(O, m, p); continue; }
      if (p.v.y < -2.5) p.hava = 1;
      m.tm.forEach((q, k) => { if (!q || q.i === p.i || !ayakta(p) || mes(p, q.x, q.z) > .8) return; const yas = m.r - q.r;
        if (yas === 0) { if (p.hava && p.yerde) { O.olay('ez', k, true); } } else if (p.p.y < 2 && !(p.kor2 > t)) { p.kor2 = t + 1.3; const d = mes(p, q.x, q.z) || 1; O.darbe(p, (p.p.x - q.x) / d * 6, 8, (p.p.z - q.z) / d * 6, 1); puanVer(O, m, q.i, 1); } });
      if (p.yerde) p.hava = 0;
      m.yl.forEach((y, k) => { if (y && ayakta(p) && mes(p, y[0], y[1]) < .85) { puanVer(O, m, p.i, 1); m.yeni(O, k); } });
    }
    if ((m.yt = (m.yt || 0) + dt) > 4) { m.yt = 0; const v = Array(m.n).fill(0); for (const q of m.tm) if (q && m.r - q.r >= 2) v[q.i]++; v.forEach((s, i) => { if (s) puanVer(O, m, i, s); }); }
    bitis(O, m);
  },
  deger(O, p, son) { return this.puan[p.i] + (son ? ' puan' : ' (' + this.tohumlar[p.i] + ' tohum)'); },
  bot(O, p, dt) {
    const m = this; let h = null, ed = 1e9; for (const y of m.yl) if (y) { const d = mes(p, y[0], y[1]); if (d < ed) { ed = d; h = y; } }
    const f = m.tm.find(q => q && q.i !== p.i && q.r === m.r && mes(p, q.x, q.z) < 3); if (f && p.z.bec > .55) { B.git(p, f.x, f.z, 1, O); if (mes(p, f.x, f.z) < .9 && p.yerde) B.zip(p); } else if (h) B.git(p, h[0], h[1], 1, O);
    if (m.tohumlar[p.i] > 0 && O.sans() < dt * .45) B.it(p);
  },
  kare(O, dt) {
    const m = this; if (!m.ym) return; m.ym.forEach((q, k) => { const y = m.yl[k]; q.visible = !!y; if (y) { q.position.set(y[0], .65, y[1]); q.rotation.y = O.t * 2 + k; } });
    m.tm.forEach((s, k) => { let g = m.gr[k]; if (!s) { if (g) g.visible = false; return; } const yas = Math.max(0, m.r - s.r);
      if (!g || g.userData.y !== yas) { if (g) g.removeFromParent(); g = m.gr[k] = new T.Group(); g.userData = { y: yas, b: 0 }; const ek = (geo, renk, y) => { const q = new T.Mesh(geo, mal(renk)); q.position.y = y; q.castShadow = true; g.add(q); };
        ek(new T.CylinderGeometry(.55, .6, .07, 20), renkI(O, s.i), .04);
        if (yas === 0) { ek(new T.ConeGeometry(.2, .5, 8), '#8fd06a', .3); } else if (yas === 1) { ek(new T.SphereGeometry(.55, 14, 10), '#3f8f4a', .42); ek(new T.SphereGeometry(.18, 10, 8), renkI(O, s.i), 1); } else { ek(new T.CylinderGeometry(.14, .2, 1.2, 10), '#8a5a3a', .65); ek(new T.SphereGeometry(.75, 16, 12), '#ff9fc0', 1.6); ek(new T.SphereGeometry(.22, 10, 8), renkI(O, s.i), 2.45); }
        g.position.set(s.x, 0, s.z); O.sahne.add(g); }
      g.userData.b = Math.min(1, g.userData.b + dt * 3); g.scale.setScalar(.3 + .7 * g.userData.b); g.visible = true; });
  },
  kadraj() { return [[-8.5, 0, -8], [8.5, 0, -8], [-8.5, 0, 8.5], [8.5, 0, 8.5]]; }
});

/* ---------- 24) KÖR TERZİ: biri tuzakları görür, öbürü yürür ---------- */
const KT = 20;
PK.oyun({
  id: 'terzi', ad: 'Kör Terzi', alt: 'Eşin tuzakları görür, sen göremezsin', renk: '#7a4a8a', renk2: '#ffd451', sure: 80, ortam: 'aksam', muzik: 245, tozRenk: '#f0dcb8', tuslar: [['WASD', 'Yürü / ışığı gezdir'], ['Boşluk', 'Zıpla']],
  kamera: { yon: [0, 1.3, 1], min: 19, max: 27, fov: 44, h: [0, 0, .4], mer: .1 },
  kurallar: [kart('Gören', 'Tuzakları yalnız sen görürsün. WASD ile ışığı gezdir, sesle anlat.', (c, w, h, t, u, Q, z) => Q.y(c, w * .72, z - 8, 12, '#e2473a')), kart('Yürüyen', 'Tuzakları göremezsin. Eşini dinle, yıldızı al: ikinize 2 puan.', top_('#ffd451', 20), 'kos'), kart('Sırayla', 'Her 20 saniyede roller değişir.', yazi_('⇄'), 'sevin')],
  dogum(O, i, n) { const a = (i + .5) / n * TAU; return [Math.sin(a) * 7.4, 0, Math.cos(a) * 7.4, a + PI]; },
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.faz = -1; m.yl = Array(5).fill(null); m.tz = Array(14).fill(null); m.ac = Array(14).fill(0); m.isik = [];
    const s = ada(O, 9.6, '#e4d3ea', true, 107); if (s.y) for (let i = -3; i <= 3; i++) { s.y.kutu([.06, .02, 15], '#cdb6d8', { p: [i * 2.2, .012, 0], r: .005 }); s.y.kutu([15, .02, .06], '#cdb6d8', { p: [0, .012, i * 2.2], r: .005 }); } s.bitir();
    if (O.sahne) { const g = yildizGeo(.45); m.ym = m.yl.map(() => { const q = ag(O, g, '#ffd451', { emissive: 0x665000 }); q.visible = false; return q; }); const tg = new T.ConeGeometry(.55, .5, 7); m.tm = m.tz.map(() => { const q = ag(O, tg, '#e2473a', { emissive: 0x550000 }); q.visible = false; return q; }); const ig = new T.TorusGeometry(.7, .09, 8, 30); m.im = Array.from({ length: n }, (_, i) => { const q = ag(O, ig, renkI(O, i), { emissive: 0x333333 }); q.rotation.x = PI / 2; q.visible = false; return q; }); }
  },
  es(i) { const j = i ^ 1; return j < this.n ? j : -1; },
  goren(i) { return this.es(i) >= 0 && (i & 1) === this.faz; },
  yer_(O, r) { const a = O.sans() * TAU, d = O.sans() * r; return [+(Math.sin(a) * d).toFixed(2), +(Math.cos(a) * d).toFixed(2)]; },
  olay(O, ad, d) {
    if (ad === 'pv') puanOlay(O, this, d); if (ad === 'yl') this.yl[d[0]] = [d[1], d[2]]; if (ad === 'tz') this.tz[d[0]] = [d[1], d[2]]; if (ad === 'is') this.isik = d;
    if (ad === 'pt') { this.ac[d[0]] = O.t + 1.5; this.bom = d; if (O.sahne) { PK.ses('vur', .9); O.efekt.sac(d[1], .4, d[2], 24, ['#e2473a', '#ffd451'], 1.2); } }
    if (ad === 'fz') { this.faz = d; if (O.sahne) { PK.ses('tac', .6); PK.UI.yazi(this.goren(O.ben) ? 'Gören sensin: ışıkla göster, anlat!' : 'Yürüyen sensin: eşini dinle!', -1, '#ffd451'); } }
  },
  adim(O) { const m = this; for (const p of O.oy) if (!p.uzak && m.goren(p.i)) { p.b.setTranslation({ x: p.dogum[0] * 1.08, y: 1.1, z: p.dogum[2] * 1.08 }, true); p.b.setLinvel({ x: 0, y: 0, z: 0 }, true); } },
  hakem(O, dt) {
    const m = this, t = O.t; sinirSon(O, m);
    const f = Math.floor(t / KT) % 2; if (f !== m.faz) { O.olay('fz', f, true); O.oy.forEach(p => geri(O, m, p)); m.im_ = O.oy.map(() => [0, 0]); }
    if (!m.bas) { m.bas = 1; m.yl.forEach((_, k) => O.olay('yl', [k, ...m.yer_(O, 6)], true)); m.tz.forEach((_, k) => O.olay('tz', [k, ...m.yer_(O, 6.6)], true)); }
    const L = [];
    for (const p of O.oy) {
      if (m.goren(p.i)) { const q = m.im_[p.i]; q[0] = kis(q[0] + p.gir.x * 7 * dt, -8, 8); q[1] = kis(q[1] + p.gir.z * 7 * dt, -8, 8); L.push([p.i, +q[0].toFixed(2), +q[1].toFixed(2)]); continue; }
      if (p.p.y < -3) { geri(O, m, p); continue; }
      if (ayakta(p) && p.p.y < 1.25 && !(p.kor2 > t)) m.tz.forEach((z, k) => { if (z && mes(p, z[0], z[1]) < .62) { p.kor2 = t + 1.8; O.olay('pt', [k, z[0], z[1]], true); O.darbe(p, (p.p.x - z[0]) * 8, 9, (p.p.z - z[1]) * 8, 2); puanVer(O, m, p.i, -1); (m.yn = m.yn || []).push([t + 1.5, k]); } });
      if (ayakta(p)) m.yl.forEach((y, k) => { if (y && mes(p, y[0], y[1]) < .9) { puanVer(O, m, p.i, 2); const j = m.es(p.i); if (j >= 0) puanVer(O, m, j, 2); O.olay('yl', [k, ...m.yer_(O, 6)], true); } });
    }
    if (m.yn) m.yn = m.yn.filter(q => { if (t < q[0]) return true; O.olay('tz', [q[1], ...m.yer_(O, 6.6)], true); return false; });
    if ((m.yt = (m.yt || 0) + dt) > .08) { m.yt = 0; O.olay('is', L); }
    bitis(O, m);
  },
  deger: degerPuan,
  bot(O, p, dt) {
    const m = this, z = p.z; let en = null, ed = 1e9; for (const y of m.yl) if (y) { const d = mes(p, y[0], y[1]); if (d < ed) { ed = d; en = y; } }
    if (m.goren(p.i)) { const j = m.es(p.i), q = O.oy[j], c = m.im_ && m.im_[p.i]; if (!c) return; const h = m.tz.find(x => x && mes(q, x[0], x[1]) < 2.5); if (h) { p.gir.x = kis(h[0] - c[0], -1, 1); p.gir.z = kis(h[1] - c[1], -1, 1); } else { p.gir.x = p.gir.z = 0; } return; }
    if (!en) return; B.git(p, en[0], en[1], .7 + z.bec * .3, O);
    for (const x of m.tz) if (x && mes(p, x[0], x[1]) < 1.1 && p.yerde && O.sans() < dt * z.bec * 7) B.zip(p);
  },
  kare(O) {
    const m = this; if (!m.ym) return; const gor = m.goren(O.ben);
    m.ym.forEach((q, k) => { const y = m.yl[k]; q.visible = !!y; if (y) { q.position.set(y[0], .7, y[1]); q.rotation.y = O.t * 2 + k; } });
    m.tm.forEach((q, k) => { const z = m.tz[k]; q.visible = !!z && (gor || m.ac[k] > O.t || m.es(O.ben) < 0 && (O.t % 6) < .8); if (z) q.position.set(z[0], .25, z[1]); });
    m.im.forEach(q => { q.visible = false; }); for (const [i, x, z] of m.isik) { const q = m.im[i]; q.visible = true; q.position.set(x, .12, z); q.scale.setScalar(1 + Math.sin(O.t * 8) * .12); }
  },
  kadraj() { return [[-8.5, 0, -8], [8.5, 0, -8], [-8.5, 0, 8.5], [8.5, 0, 8.5]]; }
});
})(typeof window !== 'undefined' ? window : globalThis);
