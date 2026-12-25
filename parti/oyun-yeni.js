/* DOKUZ YENİ MİNİ OYUN: Lastik Bağ, Zıp Serisi, Tahterevalli, Gayzer Halkaları, Yorgan Savaşı,
   Uyuyan Kedi, Mıknatıs Patiler, Yuvarlanan Peynir, Saat Kulesi */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, C = PK.dekor, kis = PK.kis, PI = Math.PI, TAU = PI * 2;

/* ---------- ortak ---------- */
const renkI = (O, i) => { const b = O.kadro && O.kadro[i]; return PK.RENK[b && b.renk != null ? b.renk : i]; };
const aci = (i, n) => i / n * TAU + PI / 4;
const yer = (i, n, r) => [Math.sin(aci(i, n)) * r, Math.cos(aci(i, n)) * r];
const sirala = (O, f) => PK.sirala(O.oy.map(p => p.i), f);
const mes = (p, x, z) => Math.hypot(p.p.x - x, p.p.z - z);
const ayakta = p => p.canli && !p.gizli && p.durum < D.BAYGIN;
const dogum = r => function (O, i, n) { const q = yer(i, n, r); return [q[0], 0, q[1], aci(i, n) + PI]; };
const geri = (O, m, p) => O.isinla(p, ...m.dogum(O, p.i, O.oy.length));
const sinirSon = (O, m) => { if (!m.son && O.t > m.sure - 10) { m.son = 1; O.olay('yaz', [-1, 'Son 10 saniye!', '#e2473a']); } };
const hizVer = (p, x, y, z) => { const v = p.b.linvel(); p.b.setLinvel({ x: x == null ? v.x : x, y: y == null ? v.y : y, z: z == null ? v.z : z }, true); if (y > 0) { p.zipT = .25; p.yerde = false; } };
/* zemin: yuvarlak ada + çevre süsü */
function ada(O, r, renk, duvar, tohum) {
  const s = O.parca('sabit'), R = G.RAPIER, z = PK.zar(tohum || 5);
  s._c(R.ColliderDesc.cylinder(.5, r), { p: [0, -.5, 0] });
  if (duvar) for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; s._c(R.ColliderDesc.cuboid(r * .12, 3, .2), { p: [Math.sin(a) * (r + .2), 3, Math.cos(a) * (r + .2)], q: PK.eul(0, a, 0) }); }
  const y = s.y;
  if (y) {
    y.sil([r, r], .5, renk, { p: [0, -.26, 0], seg: 56, r: .2 }); y.sil([r * .7, r], 3, '#c39a74', { p: [0, -2, 0], seg: 40, r: .3, alt: .5 });
    for (let i = 0; i < 36; i++) { const a = z() * TAU, d = r - .6 - z() * .6; C.cicek(y, [Math.sin(a) * d, 0, Math.cos(a) * d], .7, z.sec(['#fff', '#ff8ac2', '#ffd451', '#b57bff'])); }
    if (duvar) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .3; C.fener(y, [Math.sin(a) * r, 0, Math.cos(a) * r], 1.3); }
    for (const [x, q] of [[-1.35, -.5], [1.35, -.5], [-1.45, .35], [1.45, .35], [-.5, -1.35], [.5, -1.35]]) C.agac(y, [x * r, -3, q * r], .9, z, z.sec(['#ff9fc0', '#ffb3cc', '#8fd06a']));
  }
  return s;
}
const mal = (renk, o) => new T.MeshStandardMaterial(Object.assign({ color: new T.Color(renk).convertSRGBToLinear(), roughness: .45 }, o));
function ag(O, geo, renk, o) { const m = new T.Mesh(geo, mal(renk, o)); m.castShadow = true; O.sahne.add(m); return m; }
function yildizGeo(r) { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, d = i % 2 ? r * .46 : r; i ? s.lineTo(Math.sin(a) * d, Math.cos(a) * d) : s.moveTo(Math.sin(a) * d, Math.cos(a) * d); } const g = new T.ExtrudeGeometry(s, { depth: r * .3, bevelEnabled: true, bevelSize: r * .12, bevelThickness: r * .12, bevelSegments: 2 }); g.center(); return g; }
/* puan yayını: herkes aynı tabloyu görür */
function puanVer(O, m, i, v, ek) { m.puan[i] = Math.max(0, m.puan[i] + v); O.olay('pv', [i, m.puan.slice(), v, ek || 0], true); }
function puanOlay(O, m, d) {
  m.puan = d[1]; if (!O.sahne) return; const i = d[0], p = O.oy[i];
  PK.ses(d[2] >= 3 ? 'tac' : d[2] > 0 ? 'puan' : 'vur', i === O.ben ? 1 : .3); if (d[2]) PK.UI.art(i, (d[2] > 0 ? '+' : '') + d[2], d[2] > 0 ? '#ffd451' : '#ff6b57');
  if (p && p.R && d[2] >= 3) O.efekt.sac(p.R.x, p.R.y + 1, p.R.z, 18, [renkI(O, i), '#ffd451', '#ffffff'], 1.1);
}
const degerPuan = function (O, p) { return this.puan[p.i] + ' puan'; };
const bitis = (O, m) => { if (O.t > m.sure) O.bitti = sirala(O, i => m.puan[i]); };
/* kural kartı: zemin, ayı ve oyunun simgesi */
const kart = (b, y, sim, poz) => ({ b, y, ciz(c, w, h, t) { const Q = PK.ciz, z = h * .82, u = Q.don(t, 2.2); Q.zemin(c, w, h, z, '#8fe0d0', '#c9a06c'); sim(c, w, h, t, u, Q, z); Q.ayi(c, w * (.22 + u * .22), z - (poz === 'zipla' ? Math.abs(Math.sin(t * 4)) * 40 : 0), 1, '#3aa0ff', poz || 'kos', t); } });
const top_ = (renk, r, yk) => (c, w, h, t, u, Q, z) => Q.y(c, w * .72, z - (yk || 40) - Math.sin(t * 3) * 6, r || 22, renk);
const yazi_ = m => (c, w, h, t, u, Q) => Q.yazi(c, m, w * .72, h * .4, 40, '#fff', '#17324a');
const TUS = [['WASD', 'Yürü'], ['Boşluk', 'Zıpla'], ['Sol tık / E', 'İt']];

/* ---------- 1) LASTİK BAĞ ---------- */
const LL = 3, LY = 8;
PK.oyun({
  id: 'lastik', ad: 'Lastik Bağ', alt: 'Ger, bırak, sapan gibi savrul', renk: '#e0559a', renk2: '#ffd451', sure: 90, ortam: 'seker', muzik: 320, tozRenk: '#fff3e6', tuslar: [['WASD', 'Lastiği ger'], ['Sol tık / E', 'Bırak, savrul'], ['Boşluk', 'Zıpla']],
  kamera: { yon: [0, 1.15, 1], min: 18, max: 26, fov: 44, h: [0, .5, .4], mer: .15 },
  kurallar: [kart('Uzağa ger', 'Direğe lastikle bağlısın. Uzaktaki yıldız daha değerli.', yazi_('+3')), kart('Bırak ve savrul', 'Sol tıkla bırak: sapan gibi karşıya uçar, yoldakileri devirirsin.', top_('#ffd451', 20), 'sevin'), kart('En çok puan', 'Süre bitince en çok yıldız toplayan kazanır.', top_('#e0559a', 26))],
  dogum: dogum(3),
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.uc = Array(n).fill(0); m.bek = Array(n).fill(0); m.yl = [];
    const s = ada(O, 10, '#ffd6e6', true, 11); s.sil([.5, .65], 2.2, '#8a5a3a', { p: [0, 1.1, 0], seg: 20, r: .1 }); if (s.y) { s.y.kure(.55, '#ffd451', { p: [0, 2.4, 0], seg: 18 }); for (const [r, k] of [[5, '#ffffff'], [7.6, '#ffc2da']]) for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; s.y.kure(.09, k, { p: [Math.sin(a) * r, .03, Math.cos(a) * r], seg: 6, seg2: 4 }); } } s.bitir();
    if (O.sahne) { const g = new T.CylinderGeometry(.07, .07, 1, 6); m.ip = Array.from({ length: n }, (_, i) => ag(O, g, renkI(O, i))); const yg = yildizGeo(.45); m.ym = Array.from({ length: 9 }, () => { const q = ag(O, yg, '#ffd451', { emissive: 0x665000 }); q.visible = false; return q; }); }
    for (let k = 0; k < 9; k++) m.yl.push(null);
  },
  yeni(O, k) { const d = k % 3, r = [4.6, 6.6, 8.7][d], a = O.sans() * TAU; O.olay('yl', [k, +(Math.sin(a) * r).toFixed(2), +(Math.cos(a) * r).toFixed(2), d + 1], true); },
  olay(O, ad, d) { if (ad === 'yl') this.yl[d[0]] = { x: d[1], z: d[2], v: d[3] }; if (ad === 'pv') puanOlay(O, this, d); if (ad === 'sap') { this.uc[d[0]] = O.t + .75; if (O.sahne) PK.ses('vur', d[0] === O.ben ? .8 : .3); } },
  adim(O) {
    const m = this; for (const p of O.oy) { if (p.uzak || !ayakta(p) || m.uc[p.i] > O.t) continue; const d = Math.hypot(p.p.x, p.p.z); if (d <= LL) continue; const v = p.b.linvel(), a = Math.min(26, (d - LL) * 4) / 60; hizVer(p, v.x - p.p.x / d * a, null, v.z - p.p.z / d * a); }
  },
  itNesne(O, p) {
    const m = this; if (O.t < m.bek[p.i]) return true; const d = Math.hypot(p.p.x, p.p.z); if (d < LL + .8) return true;
    m.bek[p.i] = O.t + 1.4; const h = Math.min(19, 6 + d * 1.5); O.olay('sap', [p.i], true); hizVer(p, -p.p.x / d * h, 4.5, -p.p.z / d * h); return true;
  },
  hakem(O, dt) {
    const m = this; sinirSon(O, m); if (!m.bas) { m.bas = 1; for (let k = 0; k < 9; k++) m.yeni(O, k); }
    for (const p of O.oy) {
      if (p.p.y < -3) { geri(O, m, p); continue; }
      if (m.uc[p.i] > O.t) { const v = p.b.linvel(); for (const q of O.oy) if (q !== p && ayakta(q) && mes(p, q.p.x, q.p.z) < 1.25 && !(q.kor2 > O.t)) { q.kor2 = O.t + 1; O.darbe(q, v.x * .7, 5, v.z * .7, 2); puanVer(O, m, p.i, 1); } }
      for (let k = 0; k < 9; k++) { const y = m.yl[k]; if (y && ayakta(p) && mes(p, y.x, y.z) < .9) { puanVer(O, m, p.i, y.v); m.yeni(O, k); } }
    }
    bitis(O, m);
  },
  deger: degerPuan,
  bot(O, p, dt) {
    const m = this, z = p.z;
    if (z.k == null || B.karar(p, dt, 1.4)) { let es = -1e9; for (let k = 0; k < 9; k++) { const y = m.yl[k]; if (!y) continue; const s = y.v * (1 + z.bec) - mes(p, y.x, y.z) * .5 + O.sans() * 2; if (s > es) { es = s; z.k = k; } } }
    const y = m.yl[z.k]; if (y) B.git(p, y.x * 1.15, y.z * 1.15, 1, O);
    const d = Math.hypot(p.p.x, p.p.z); if (d > 6 && O.sans() < dt * .6) B.it(p);
  },
  kare(O) {
    const m = this; if (!m.ip) return; const v = new T.Vector3(), up = new T.Vector3(0, 1, 0);
    O.oy.forEach((p, i) => { const s = m.ip[i]; if (!p.R) return; const a = new T.Vector3(0, 2, 0), b = new T.Vector3(p.R.x, p.R.y, p.R.z); v.subVectors(b, a); const L = v.length(); s.visible = !p.gizli && m.uc[i] <= O.t; s.position.copy(a).addScaledVector(v, .5); s.scale.set(Math.max(.4, 1.6 - L * .12), L, Math.max(.4, 1.6 - L * .12)); s.quaternion.setFromUnitVectors(up, v.normalize()); });
    m.ym.forEach((q, k) => { const y = m.yl[k]; q.visible = !!y; if (y) { q.position.set(y.x, .8 + Math.sin(O.t * 3 + k) * .15, y.z); q.rotation.y = O.t * 2 + k; q.scale.setScalar(.7 + y.v * .2); } });
  },
  kadraj() { return [[-9, 0, -8], [9, 0, -8], [-9, 0, 8.5], [9, 0, 8.5]]; }
});

/* ---------- 2) ZIP SERİSİ ---------- */
const TR = [[0, 0], [3.6, 0], [-3.6, 0], [0, 3.6], [0, -3.6]], ZK = 7.4;
PK.oyun({
  id: 'zipseri', ad: 'Zıp Serisi', alt: 'Seri yap, evine inip puana çevir', renk: '#6a5ae0', renk2: '#7ff0c8', sure: 90, ortam: 'gunduz', muzik: 350, tozRenk: '#fff3e6', tuslar: TUS,
  kamera: { yon: [0, 1, 1], min: 19, max: 28, fov: 44, h: [0, 1.6, .3], mer: .12 },
  kurallar: [kart('Zıp zıp', 'Trambolinlere üst üste in. Seri büyüdükçe puan katlanır.', yazi_('x5'), 'zipla'), kart('Evine dön', 'Puan ancak kendi renkli minderine basınca senin olur.', (c, w, h, t, u, Q, z) => Q.k(c, w * .62, z - 12, w * .2, 12, 5, '#ffd451')), kart('Kafasına bas', 'Havadan birinin kafasına inersen serisini çalarsın.', top_('#ff6b57', 22), 'zipla')],
  dogum: dogum(ZK),
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.seri = Array(n).fill(0); m.yerdeT = Array(n).fill(0); m.sek = TR.map(() => 0);
    const s = ada(O, 9.4, '#cfc6ff', true, 17);
    if (s.y) { TR.forEach(([x, z]) => { s.y.sil([1.35, 1.45], .1, '#23304a', { p: [x, .03, z], seg: 28, r: .03 }); s.y.sil([1.1, 1.1], .06, '#7ff0c8', { p: [x, .09, z], seg: 28, r: .02 }); }); for (let i = 0; i < n; i++) { const q = yer(i, n, ZK); s.y.sil([1, 1.05], .1, renkI(O, i), { p: [q[0], .03, q[1]], seg: 24, r: .04 }); } }
    s.bitir();
  },
  olay(O, ad, d) { if (ad === 'pv') puanOlay(O, this, d); if (ad === 'sr') { this.seri = d[1]; if (O.sahne && d[2] >= 0) { this.sek[d[2]] = .3; PK.ses('puan', d[0] === O.ben ? .6 : .2); if (d[1][d[0]] > 1) PK.UI.art(d[0], 'x' + d[1][d[0]], '#7ff0c8'); } } },
  yay(O, i, k) { O.olay('sr', [i, this.seri.slice(), k], true); },
  hakem(O, dt) {
    const m = this; sinirSon(O, m);
    for (const p of O.oy) {
      if (p.p.y < -3) { geri(O, m, p); continue; }
      const v = p.b.linvel(); if (v.y < -1.5) p.hava = 1;
      if (p.hava && v.y < -1 && ayakta(p)) for (const q of O.oy) if (q !== p && ayakta(q) && mes(p, q.p.x, q.p.z) < .85 && p.p.y - q.p.y > .55 && p.p.y - q.p.y < 1.5) {
        hizVer(p, null, 9, null); p.hava = 0; if (m.seri[q.i]) { m.seri[p.i] = Math.min(8, m.seri[p.i] + m.seri[q.i]); m.seri[q.i] = 0; O.olay('yaz', [p.i, 'Seriyi kaptın!', '#e0a200']); m.yay(O, p.i, -1); } O.darbe(q, 0, -2, 0, 1); break; }
      const i = TR.findIndex(([x, z]) => mes(p, x, z) < 1.3);
      if (i >= 0 && p.p.y < 1.35 && v.y < .5 && ayakta(p)) { p.hava = 0; m.seri[p.i] = Math.min(8, m.seri[p.i] + 1); hizVer(p, null, 8.5 + m.seri[p.i] * .35, null); m.yay(O, p.i, i); m.yerdeT[p.i] = 0; }
      else if (p.yerde && i < 0 && (m.yerdeT[p.i] += dt) > 2.2 && m.seri[p.i]) { m.seri[p.i] = 0; m.yay(O, p.i, -1); }
      const e = yer(p.i, m.n, ZK); if (m.seri[p.i] && p.yerde && mes(p, e[0], e[1]) < 1.1) { const s = m.seri[p.i]; m.seri[p.i] = 0; m.yay(O, p.i, -1); puanVer(O, m, p.i, s * (s + 1) / 2); }
    }
    bitis(O, m);
  },
  deger(O, p, son) { const s = this.seri[p.i]; return this.puan[p.i] + (son || !s ? ' puan' : ' (x' + s + ')'); },
  bot(O, p, dt) {
    const m = this, z = p.z; if (!z.h || (m.seri[p.i] === 0 && z.don)) { z.h = 2 + Math.floor(O.sans() * 4); z.don = 0; z.tr = Math.floor(O.sans() * 5); }
    if (m.seri[p.i] >= z.h) z.don = 1; if (B.karar(p, dt, 1.6)) z.tr = Math.floor(O.sans() * 5);
    const h = z.don ? yer(p.i, m.n, ZK) : TR[z.tr]; B.git(p, h[0], h[1], 1, O); if (!z.don && p.yerde && O.sans() < dt * 2) B.zip(p);
  },
  kare() { }, kadraj() { return [[-8.5, 0, -7.5], [8.5, 0, -7.5], [-8.5, 0, 8], [8.5, 0, 8], [0, 5, 0]]; }
});

/* ---------- 3) TAHTEREVALLİ ---------- */
const TH = [[-4.4, -2.6], [4.4, -2.6], [-4.4, 3.4], [4.4, 3.4]], TU = 2.2;
PK.oyun({
  id: 'tahtere', ad: 'Tahterevalli', alt: 'Uca atla, karşıdakini göğe fırlat', renk: '#e08a2e', renk2: '#ffe08a', sure: 90, ortam: 'ciftlik', muzik: 300, tozRenk: '#f0dcb8', tuslar: TUS,
  kamera: { yon: [0, .85, 1], min: 19, max: 28, fov: 44, h: [0, 2, .3], mer: .12 },
  kurallar: [kart('Uca zıpla', 'Bir uca zıplarsan öbür uçtaki havaya uçar.', (c, w, h, t, u, Q, z) => Q.k(c, w * .5, z - 26, w * .42, 10, 5, '#a8682f'), 'zipla'), kart('Yıldız topla', 'Yıldızlar yüksekte. Fırlayınca yakala.', top_('#ffd451', 18, 120)), kart('Fırlatan da kazanır', 'Fırlattığın her oyuncu sana 1 puan.', yazi_('+1'), 'sevin')],
  dogum: dogum(1.6),
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.eg = TH.map(() => 1); m.yl = Array(10).fill(null);
    const s = ada(O, 9.6, '#a9d97a', true, 23); if (s.y) TH.forEach(([x, z]) => { s.y.sil([.35, .55], .45, '#8a5a3a', { p: [x, .2, z], seg: 12, r: .08 }); for (const k of [-1, 1]) s.y.sil([1, 1], .05, '#ffe08a', { p: [x + k * TU, .02, z], seg: 24, r: .01 }); }); s.bitir();
    if (O.sahne) { m.tm = TH.map(([x, z]) => { const g = ag(O, new T.BoxGeometry(TU * 2 + .9, .16, 1.1), '#d9844a'); g.position.set(x, .45, z); return g; }); const yg = yildizGeo(.42); m.ym = m.yl.map(() => { const q = ag(O, yg, '#ffd451', { emissive: 0x665000 }); q.visible = false; return q; }); }
  },
  yeni(O, k) { const h = TH[Math.floor(O.sans() * 4)], u = O.sans() < .5 ? -1 : 1, yk = 2.6 + O.sans() * 1.8; O.olay('yl', [k, +(h[0] + u * TU + (O.sans() - .5) * 1.6).toFixed(2), +yk.toFixed(2), +(h[1] + (O.sans() - .5) * 1.4).toFixed(2)], true); },
  olay(O, ad, d) { if (ad === 'yl') this.yl[d[0]] = [d[1], d[2], d[3]]; if (ad === 'pv') puanOlay(O, this, d); if (ad === 'th') { this.eg[d[0]] = d[1]; if (O.sahne) PK.ses('vur', .5); } },
  hakem(O, dt) {
    const m = this; sinirSon(O, m); if (!m.bas) { m.bas = 1; m.yl.forEach((_, k) => m.yeni(O, k)); }
    for (const p of O.oy) {
      if (p.p.y < -3) { geri(O, m, p); continue; }
      if (p.v.y < -2) p.hava = 1;
      else if (p.hava && p.yerde) { p.hava = 0; TH.forEach(([x, z], j) => { for (const k of [-1, 1]) if (mes(p, x + k * TU, z) < 1.15) { O.olay('th', [j, k], true); let say = 0; for (const q of O.oy) if (q !== p && ayakta(q) && q.p.y < 1.6 && mes(q, x - k * TU, z) < 1.25) { hizVer(q, (O.sans() - .5) * 2, 13.5, (O.sans() - .5) * 2); q.hava = 0; say++; } if (say) puanVer(O, m, p.i, say); } }); }
      m.yl.forEach((y, k) => { if (y && ayakta(p) && mes(p, y[0], y[2]) < 1 && Math.abs(p.p.y - y[1]) < 1.1) { puanVer(O, m, p.i, y[1] > 3.5 ? 3 : 2); m.yeni(O, k); } });
    }
    bitis(O, m);
  },
  deger: degerPuan,
  bot(O, p, dt) {
    const m = this, z = p.z; if (!z.h || B.karar(p, dt, 2.2)) { let j = Math.floor(O.sans() * 4), k = O.sans() < .5 ? -1 : 1; for (let a = 0; a < 4; a++) for (const s of [-1, 1]) if (O.oy.some(q => q !== p && mes(q, TH[a][0] - s * TU, TH[a][1]) < 1.2) && O.sans() < .6) { j = a; k = s; } z.h = [TH[j][0] + k * TU, TH[j][1]]; }
    const d = mes(p, z.h[0], z.h[1]); B.git(p, z.h[0], z.h[1], 1, O); if (d < 1 && p.yerde && O.sans() < dt * 2.2) B.zip(p);
  },
  kare(O, dt) { const m = this; if (!m.tm) return; m.tm.forEach((g, j) => { g.rotation.z += (-m.eg[j] * .17 - g.rotation.z) * Math.min(1, dt * 12); }); m.ym.forEach((q, k) => { const y = m.yl[k]; q.visible = !!y; if (y) { q.position.set(y[0], y[1], y[2]); q.rotation.y = O.t * 2 + k; } }); },
  kadraj() { return [[-8, 0, -6], [8, 0, -6], [-8, 0, 7], [8, 0, 7], [0, 5, 0]]; }
});

/* ---------- 4) GAYZER HALKALARI ---------- */
const GZ = [[0, 0], [4.6, 1.2], [-4.6, 1.2], [2.6, -4], [-2.6, -4], [0, 4.8]];
const fiskir = (j, t) => (t + j * .83) % 3.4;   // 0-.5 fışkırır, 2.6 sonrası fokurdar
PK.oyun({
  id: 'gayzer', ad: 'Gayzer Halkaları', alt: 'Fışkır, havadaki halkalardan geç', renk: '#1f9fc4', renk2: '#bff3ff', sure: 90, ortam: 'gunduz', muzik: 340, tozRenk: '#eafaff', tuslar: TUS,
  kamera: { yon: [0, .9, 1], min: 19, max: 28, fov: 46, h: [0, 2.6, .3], mer: .12 },
  kurallar: [kart('Fokurdayana bas', 'Delik fışkırınca göğe uçarsın. Havada yön verebilirsin.', top_('#bff3ff', 26, 20), 'zipla'), kart('Halkadan geç', 'Art arda halka serisi büyütür: 1, 2, 3, 4...', (c, w, h, t, u, Q, z) => { c.strokeStyle = '#ffd451'; c.lineWidth = 8; c.beginPath(); c.arc(w * .7, h * .38, 30, 0, 7); c.stroke(); }), kart('Çarpışma', 'Havada birine çarparsan serin sıfırlanır.', yazi_('x1'))],
  dogum: dogum(7),
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.seri = Array(n).fill(0); m.yerT = Array(n).fill(0); m.yl = Array(12).fill(null);
    const s = ada(O, 9.4, '#cdeec0', true, 31); if (s.y) GZ.forEach(([x, z]) => { s.y.sil([1.15, 1.35], .24, '#b9c4cf', { p: [x, .06, z], seg: 24, r: .08 }); s.y.sil([.8, .8], .06, '#3fc4e8', { p: [x, .18, z], seg: 24, r: .02 }); }); s.bitir();
    if (O.sahne) { const su = new T.CylinderGeometry(.55, .75, 1, 14); m.su = GZ.map(() => ag(O, su, '#bff3ff', { transparent: true, opacity: .65 })); const hg = new T.TorusGeometry(.95, .13, 10, 30); m.hm = m.yl.map(() => { const q = ag(O, hg, '#ffd451', { emissive: 0x554000 }); q.visible = false; return q; }); }
  },
  yeni(O, k) { const g = GZ[Math.floor(O.sans() * GZ.length)]; O.olay('yl', [k, +(g[0] + (O.sans() - .5) * 1.8).toFixed(2), +(2.6 + O.sans() * 2.8).toFixed(2), +(g[1] + (O.sans() - .5) * 1.8).toFixed(2)], true); },
  olay(O, ad, d) { if (ad === 'yl') this.yl[d[0]] = [d[1], d[2], d[3]]; if (ad === 'pv') puanOlay(O, this, d); if (ad === 'sr') { this.seri = d; } },
  hakem(O, dt) {
    const m = this; sinirSon(O, m); if (!m.bas) { m.bas = 1; m.yl.forEach((_, k) => m.yeni(O, k)); }
    const sifir = p => { if (m.seri[p.i]) { m.seri[p.i] = 0; O.olay('sr', m.seri.slice(), true); } };
    for (const p of O.oy) {
      if (p.p.y < -3) { geri(O, m, p); continue; }
      if (ayakta(p) && p.p.y < 1.7 && p.v.y < 2) GZ.forEach(([x, z], j) => { if (fiskir(j, O.t) < .5 && mes(p, x, z) < 1.2) hizVer(p, null, 13.8, null); });
      if (p.yerde) { if ((m.yerT[p.i] += dt) > 2.6) sifir(p); } else m.yerT[p.i] = 0;
      if (!p.yerde && p.p.y > 2) for (const q of O.oy) if (q !== p && ayakta(q) && !q.yerde && p.p.distanceTo(q.p) < 1.05) { sifir(p); sifir(q); }
      m.yl.forEach((y, k) => { if (y && ayakta(p) && mes(p, y[0], y[2]) < 1.35 && Math.abs(p.p.y - y[1]) < 1.3) { m.seri[p.i] = Math.min(6, m.seri[p.i] + 1); O.olay('sr', m.seri.slice(), true); puanVer(O, m, p.i, m.seri[p.i]); m.yerT[p.i] = 0; m.yeni(O, k); } });
    }
    bitis(O, m);
  },
  deger(O, p, son) { const s = this.seri[p.i]; return this.puan[p.i] + (son || !s ? ' puan' : ' (x' + s + ')'); },
  bot(O, p, dt) {
    const m = this, z = p.z;
    if (!p.yerde && p.p.y > 1.8) { let en = null, ed = 1e9; for (const y of m.yl) if (y) { const d = mes(p, y[0], y[2]) + Math.abs(p.p.y - y[1]) * .6; if (d < ed) { ed = d; en = y; } } if (en) B.git(p, en[0], en[2], 1, O); return; }
    if (z.g == null || B.karar(p, dt, 2.5)) { let es = -1e9; GZ.forEach(([x, q], j) => { const bek = (3.4 - fiskir(j, O.t)) % 3.4, s = -mes(p, x, q) - Math.abs(bek - 1) * 2 + O.sans() * 4; if (s > es) { es = s; z.g = j; } }); }
    B.git(p, GZ[z.g][0], GZ[z.g][1], 1, O);
  },
  kare(O, dt) {
    const m = this; if (!m.su) return; m.su.forEach((s, j) => { const f = fiskir(j, O.t), [x, z] = GZ[j], acik = f < .6, fok = f > 2.6, h = acik ? 4.5 * Math.sin(Math.min(1, f / .6) * PI) + .2 : fok ? .25 + Math.abs(Math.sin(O.t * 18)) * .3 : .01; s.visible = acik || fok; s.scale.set(fok ? 1.2 : 1, h, fok ? 1.2 : 1); s.position.set(x, .2 + h / 2, z); });
    m.hm.forEach((q, k) => { const y = m.yl[k]; q.visible = !!y; if (y) { q.position.set(y[0], y[1], y[2]); q.rotation.y = Math.sin(O.t * 1.2 + k) * .5; } });
  },
  kadraj() { return [[-8, 0, -6.5], [8, 0, -6.5], [-8, 0, 7.5], [8, 0, 7.5], [0, 6, 0]]; }
});

/* ---------- 5) YORGAN SAVAŞI ---------- */
const YW = 5.4, YK = 7.2, YS = 14;
const kenar = (i, n) => { const a = i / n * TAU; const x = Math.sin(a), z = Math.cos(a), k = YK / Math.max(Math.abs(x), Math.abs(z)); return [x * k, z * k]; };
PK.oyun({
  id: 'yorgan', ad: 'Yorgan Savaşı', alt: 'Biri üstte toplar, diğerleri sallar', renk: '#d8527a', renk2: '#ffc2d4', sure: 90, ortam: 'seker', muzik: 290, tozRenk: '#fff3e6', tuslar: [['WASD', 'Yürü'], ['Boşluk', 'Dalgadan atla'], ['Sol tık / E', 'Yorganı salla']],
  kamera: { yon: [0, 1.25, 1], min: 20, max: 28, fov: 44, h: [0, 0, .4], mer: .1 },
  kurallar: [kart('Üstte topla', 'Sıra sendeyse yorganın üstündeki yıldızları topla.', top_('#ffd451', 18, 14)), kart('Dalgadan atla', 'Zıpla! Yakalanırsan 2 yıldız düşürür, bir süre toplayamazsın.', (c, w, h, t, u, Q, z) => Q.y(c, w * (.9 - u * .5), z, 22, '#ff8aae'), 'zipla'), kart('Kenardaysan salla', 'Sol tıkla dalga yolla. Vurduğun her dalga 2 puan.', yazi_('+2'), 'sevin')],
  dogum(O, i, n) { const q = kenar(i, n); return [q[0], 0, q[1], Math.atan2(-q[0], -q[1])]; },
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.sersem = 0; m.ust = -1; m.k = -1; m.dg = []; m.bek = Array(n).fill(0); m.yl = Array(5).fill(null); m.sure = 4 + Math.max(4, n) * YS;
    const s = ada(O, 11, '#e9c8a0', true, 37); if (s.y) { s.y.kutu([YW * 2 + .7, .06, YW * 2 + .7], '#fff3e0', { p: [0, .01, 0], r: .02 }); } s.bitir();
    if (O.sahne) { const g = new T.PlaneGeometry(YW * 2, YW * 2, 44, 44); g.rotateX(-PI / 2); const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#ff8aae' : '#ffc2d4'; x.fillRect(i * 32, j * 32, 32, 32); } const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; m.or = new T.Mesh(g, new T.MeshStandardMaterial({ map: tx, roughness: .9 })); m.or.receiveShadow = true; m.or.position.y = .09; O.sahne.add(m.or); const yg = yildizGeo(.4); m.ym = m.yl.map(() => { const q = ag(O, yg, '#ffd451', { emissive: 0x665000 }); q.visible = false; return q; }); }
  },
  yeni(O, k) { O.olay('yl', [k, +((O.sans() - .5) * YW * 1.7).toFixed(2), +((O.sans() - .5) * YW * 1.7).toFixed(2)], true); },
  olay(O, ad, d) {
    if (ad === 'yl') this.yl[d[0]] = [d[1], d[2]]; if (ad === 'pv') puanOlay(O, this, d);
    if (ad === 'dg') { this.dg.push({ x: d[1], z: d[2], t: O.t, k: d[0], vur: {} }); if (O.sahne) PK.ses('vur', d[0] === O.ben ? .7 : .35); }
    if (ad === 'sr') { this.sersem = O.t + 2.5; if (O.sahne) { PK.UI.art(d, 'DÜŞÜRDÜ!', '#e2473a'); PK.ses('uyari', .6); O.sarsil(.2); } } if (ad === 'ust') { this.ust = d; this.sersem = 0; if (O.sahne) { PK.ses('tac', .6); PK.UI.yazi(d === O.ben ? 'Sıra sende, ortaya!' : 'Üstte: ' + (O.kadro ? O.kadro[d].ad : 'rakip'), -1, renkI(O, d)); } }
  },
  itNesne(O, p) { const m = this; if (p.i === m.ust || O.t < m.bek[p.i] || O.t < 4) return true; m.bek[p.i] = O.t + 2.4; O.olay('dg', [p.i, +p.p.x.toFixed(2), +p.p.z.toFixed(2)], true); return true; },
  adim(O) {
    const m = this; for (const p of O.oy) { if (p.uzak || !ayakta(p) || m.ust < 0) continue; const x = p.p.x, z = p.p.z, ic = Math.max(Math.abs(x), Math.abs(z));
      if (p.i === m.ust) { if (ic > YW - .4) { const v = p.b.linvel(); hizVer(p, Math.abs(x) > YW - .4 ? -Math.sign(x) * 3 : v.x, null, Math.abs(z) > YW - .4 ? -Math.sign(z) * 3 : v.z); } }
      else if (ic < YW + .5) { const v = p.b.linvel(); if (Math.abs(x) > Math.abs(z)) hizVer(p, (Math.sign(x) || 1) * 4, null, v.z); else hizVer(p, v.x, null, (Math.sign(z) || 1) * 4); } }
  },
  hakem(O, dt) {
    const m = this, t = O.t; sinirSon(O, m);
    const k = t < 4 ? -1 : Math.floor((t - 4) / YS); if (k > m.k && t < m.sure) {
      m.k = k; const i = k % O.oy.length; O.olay('ust', i, true); O.isinla(O.oy[i], 0, .2, 0); O.oy.forEach(p => { if (p.i !== i) geri(O, m, p); }); m.yl.forEach((_, j) => m.yeni(O, j));
    }
    m.dg = m.dg.filter(d => t - d.t < 2.2);
    const u = m.ust >= 0 ? O.oy[m.ust] : null;
    if (u && ayakta(u)) { for (const d of m.dg) { const r = (t - d.t) * 7.5; if (!d.vur[u.i] && Math.abs(mes(u, d.x, d.z) - r) < .45) { d.vur[u.i] = 1; if (u.yerde) { const L = mes(u, d.x, d.z) || 1; O.darbe(u, (u.p.x - d.x) / L * 3, 8, (u.p.z - d.z) / L * 3, 1); puanVer(O, m, d.k, 2); const kayip = Math.min(2, m.puan[u.i]); if (kayip) puanVer(O, m, u.i, -kayip); O.olay('sr', u.i, true); } } } m.yl.forEach((y, j) => { if (y && t >= m.sersem && u.yerde && mes(u, y[0], y[1]) < .85) { puanVer(O, m, u.i, 1); m.yeni(O, j); } }); }
    for (const p of O.oy) if (p.p.y < -3) geri(O, m, p);
    bitis(O, m);
  },
  deger: degerPuan,
  bot(O, p, dt) {
    const m = this;
    if (p.i === m.ust) { let en = null, ed = 1e9; for (const y of m.yl) if (y) { const d = mes(p, y[0], y[1]); if (d < ed) { ed = d; en = y; } } if (en) B.git(p, en[0], en[1], 1, O); for (const d of m.dg) if (Math.abs(mes(p, d.x, d.z) - (O.t - d.t) * 7.5 - 1.6) < .5 && p.yerde && O.sans() < dt * (3 + p.z.bec * 10)) B.zip(p); return; }
    if (B.karar(p, dt, 1.5) || !p.z.h) { const q = kenar(Math.floor(O.sans() * 16), 16); p.z.h = q; } B.git(p, p.z.h[0], p.z.h[1], .7, O); if (O.sans() < dt * .45) B.it(p);
  },
  kare(O) {
    const m = this; if (!m.or) return; const g = m.or.geometry, a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); let y = 0; for (const d of m.dg) { const u = O.t - d.t, f = Math.hypot(x - d.x, z - d.z) - u * 7.5; if (Math.abs(f) < 1.1) y += Math.cos(f / 1.1 * PI / 2) * .75 * Math.max(0, 1 - u / 2.2); } const kn = Math.min(1, Math.min(YW - Math.abs(x), YW - Math.abs(z)) * 2); a.setY(i, y * (.4 + .6 * kn)); }
    a.needsUpdate = true; g.computeVertexNormals();
    m.ym.forEach((q, k) => { const y = m.yl[k]; q.visible = !!y && m.ust >= 0; if (y) { q.position.set(y[0], .65, y[1]); q.rotation.y = O.t * 2 + k; } });
  },
  kadraj() { return [[-8, 0, -8], [8, 0, -8], [-8, 0, 8], [8, 0, 8]]; }
});

/* ---------- 6) UYUYAN KEDİ ---------- */
const KE = 7.8;
PK.oyun({
  id: 'kedi', ad: 'Uyuyan Kedi', alt: 'Balığı kap, kediyi uyandırma', renk: '#7a6fb0', renk2: '#ffd9a0', sure: 90, ortam: 'aksam', muzik: 233, tozRenk: '#f0dcb8', tuslar: [['WASD', 'Yürü'], ['C / Ctrl', 'Sinsi yürü'], ['Sol tık / E', 'İt']],
  kamera: { yon: [0, 1.15, 1], min: 18, max: 26, fov: 44, h: [0, .5, .4], mer: .15 },
  kurallar: [kart('Balık aşır', 'Kedinin yanından balık al, kendi sepetine götür.', (c, w, h, t, u, Q, z) => { Q.y(c, w * .72, z - 30, 30, '#f2a65a'); Q.yazi(c, 'z z', w * .8, h * .3, 26, '#fff', '#17324a'); }), kart('Sinsi ol', 'Koşmak ses yapar. C ile sinsi yürü.', yazi_('şşş'), 'dur'), kart('Gözünü açınca dur', 'Uyanıkken kıpırdayan balıklarını düşürür.', yazi_('👀'), 'dur')],
  dogum: dogum(KE),
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.yuk = Array(n).fill(0); m.ses = 0; m.hal = 0; m.ht = 0; m.yl = Array(12).fill(null);
    const s = ada(O, 9.6, '#c9b8e8', true, 41); s.sil([1.3, 1.5], .7, '#d8527a', { p: [0, .3, 0], seg: 28, r: .3 }); if (s.y) for (let i = 0; i < n; i++) { const q = yer(i, n, KE); s.y.sil([1, .8], .35, '#c39a5e', { p: [q[0], .15, q[1]], seg: 18, r: .12 }); s.y.sil([.95, .95], .06, renkI(O, i), { p: [q[0], .35, q[1]], seg: 18, r: .02 }); } s.bitir();
    if (O.sahne) {
      const k = new T.Group(), tn = '#f2a65a', kure = (r, renk, x, y, z, sx, sy, sz, ust) => { const q = new T.Mesh(new T.SphereGeometry(r, 24, 18), mal(renk)); q.position.set(x, y, z); q.scale.set(sx || 1, sy || 1, sz || 1); q.castShadow = true; (ust || k).add(q); return q; };
      kure(1.15, tn, 0, 1.35, -.2, 1.15, .8, 1); const bas = new T.Group(); bas.position.set(0, 1.55, .85); k.add(bas); kure(.72, tn, 0, 0, 0, 1.08, .9, .9, bas); kure(.3, '#fff3e0', 0, -.2, .52, 1.3, .8, .8, bas); kure(.08, '#e0607a', 0, -.1, .78, 1, 1, 1, bas);
      for (const i of [-1, 1]) { const kl = new T.Mesh(new T.ConeGeometry(.24, .48, 12), mal(tn)); kl.position.set(i * .46, .66, 0); kl.rotation.z = -i * .35; bas.add(kl); }
      m.goz = [-1, 1].map(i => kure(.14, '#3a2c2c', i * .28, .1, .6, 1.2, .14, .5, bas)); const ky = new T.Mesh(new T.TorusGeometry(1, .17, 10, 30, PI * 1.2), mal(tn)); ky.rotation.x = PI / 2; ky.position.set(0, .85, -.25); ky.scale.set(1.35, 1.35, 1); k.add(ky); m.bas_ = bas; m.km = k; O.sahne.add(k);
      const bg = new T.SphereGeometry(.26, 12, 10); m.ym = m.yl.map(() => { const q = ag(O, bg, '#5ad1ff', { emissive: 0x103844 }); q.scale.set(1.5, .7, .6); const ku = new T.Mesh(new T.ConeGeometry(.22, .3, 8), q.material); ku.rotation.z = -PI / 2; ku.position.x = -.3; q.add(ku); q.visible = false; return q; });
    }
  },
  yeni(O, k) { const a = O.sans() * TAU, r = 2.3 + O.sans() * 1.6; O.olay('yl', [k, +(Math.sin(a) * r).toFixed(2), +(Math.cos(a) * r).toFixed(2)], true); },
  olay(O, ad, d) {
    if (ad === 'yl') this.yl[d[0]] = d[1] == null ? null : [d[1], d[2]]; if (ad === 'pv') puanOlay(O, this, d); if (ad === 'yk') { this.yuk = d; }
    if (ad === 'hal') { this.hal = d; if (O.sahne) { if (d === 1) PK.UI.yazi('Kedi kıpırdıyor...', -1, '#e0a200'); if (d === 2) { PK.ses('vur', 1); PK.UI.yazi('KEDİ UYANDI! Kıpırdama!', -1, '#e2473a'); O.sarsil(.2); } } }
  },
  hakem(O, dt) {
    const m = this, t = O.t; sinirSon(O, m); if (!m.bas) { m.bas = 1; m.ht = 6; m.yl.forEach((_, k) => m.yeni(O, k)); }
    const hal = h => { m.hal = h; O.olay('hal', h, true); };
    for (const p of O.oy) {
      if (p.p.y < -3) { geri(O, m, p); continue; }
      const hiz = Math.hypot(p.v.x, p.v.z), d = Math.hypot(p.p.x, p.p.z), sinsi = p.egik || p.gir.egil;
      if (m.hal < 2 && ayakta(p) && hiz > 2.4 && d < 4.6 && !sinsi) m.ses += dt * .28;
      if (m.hal === 2 && t > m.ht - 1.7 && ayakta(p) && hiz > .9 && d < 6.5 && !(p.kor2 > t)) { p.kor2 = t + 2; const L = d || 1; O.darbe(p, p.p.x / L * 7, 5, p.p.z / L * 7, 2); if (m.yuk[p.i]) { m.yuk[p.i] = 0; O.olay('yk', m.yuk.slice(), true); O.olay('yaz', [p.i, 'Balıklar gitti!', '#e2473a']); } }
      p.hizK = 1 - m.yuk[p.i] * .06;
      if (m.yuk[p.i] < 4) m.yl.forEach((y, k) => { if (y && ayakta(p) && m.yuk[p.i] < 4 && mes(p, y[0], y[1]) < .8) { m.yuk[p.i]++; O.olay('yk', m.yuk.slice(), true); O.olay('yl', [k, null, null], true); (m.don = m.don || []).push([t + 2.5, k]); } });
      const e = yer(p.i, m.n, KE); if (m.yuk[p.i] && mes(p, e[0], e[1]) < 1.35) { const v = m.yuk[p.i]; m.yuk[p.i] = 0; O.olay('yk', m.yuk.slice(), true); puanVer(O, m, p.i, v * (v + 1) / 2); }
    }
    if (m.don) m.don = m.don.filter(q => { if (t < q[0]) return true; m.yeni(O, q[1]); return false; });
    m.ses = Math.max(0, m.ses - dt * .06);
    if (m.hal === 0 && (m.ses >= 1 || t > m.ht)) { hal(1); m.ht = t + 1.3; }
    else if (m.hal === 1 && t > m.ht) { hal(2); m.ht = t + 2.3; }
    else if (m.hal === 2 && t > m.ht) { hal(0); m.ses = 0; m.ht = t + 6 + O.sans() * 6; }
    bitis(O, m);
  },
  deger(O, p, son) { const y = this.yuk[p.i]; return this.puan[p.i] + (son || !y ? ' puan' : ' (+' + y + ' balık)'); },
  bot(O, p, dt) {
    const m = this, z = p.z; if (m.hal === 2 && (z.bec > .55 || O.sans() < .97)) { B.dur(p); return; }
    if (!z.h) z.h = 1 + Math.floor(O.sans() * 4); let hdf = null;
    if (m.yuk[p.i] >= z.h) hdf = yer(p.i, m.n, KE); else { let ed = 1e9; for (const y of m.yl) if (y) { const d = mes(p, y[0], y[1]); if (d < ed) { ed = d; hdf = y; } } }
    if (!hdf) hdf = yer(p.i, m.n, KE); if (mes(p, yer(p.i, m.n, KE)[0], yer(p.i, m.n, KE)[1]) < 1.3) z.h = 1 + Math.floor(O.sans() * 4);
    B.git(p, hdf[0], hdf[1], m.hal === 1 ? .4 : Math.hypot(p.p.x, p.p.z) < 4.6 ? .5 + (1 - z.bec) * .5 : 1, O);
  },
  kare(O, dt) {
    const m = this; if (!m.km) return; const uy = m.hal === 2; m.bas_.position.y += ((uy ? 2.35 : m.hal === 1 ? 1.75 : 1.55) - m.bas_.position.y) * Math.min(1, dt * 8); m.goz.forEach(g => { g.scale.y = uy ? 1.3 : m.hal === 1 ? .5 : .14; }); m.km.scale.setScalar(1 + Math.sin(O.t * 2.2) * .018 + (uy ? .1 : 0)); m.bas_.rotation.y = uy ? Math.sin(O.t * 3) * 1.1 : 0;
    m.ym.forEach((q, k) => { const y = m.yl[k]; q.visible = !!y; if (y) { q.position.set(y[0], .4 + Math.sin(O.t * 3 + k) * .08, y[1]); q.rotation.y = k; } });
  },
  kadraj() { return [[-8.5, 0, -8], [8.5, 0, -8], [-8.5, 0, 8.5], [8.5, 0, 8.5], [0, 3, 0]]; }
});

/* ---------- 7) MIKNATIS PATİLER ---------- */
PK.oyun({
  id: 'miknatis', ad: 'Mıknatıs Patiler', alt: 'Rengini çevir, rakibi adadan düşür', renk: '#e2473a', renk2: '#3aa0ff', sure: 80, ortam: 'gunduz', muzik: 310, tozRenk: '#eafaff', tuslar: [['WASD', 'Yürü'], ['Sol tık / E', 'Kırmızı / mavi'], ['Boşluk', 'Zıpla']],
  kamera: { yon: [0, 1.15, 1], min: 17, max: 25, fov: 44, h: [0, .4, .4], mer: .15 },
  kurallar: [kart('Aynı renk iter', 'Kırmızı kırmızıyı, mavi maviyi iter.', top_('#3aa0ff', 24)), kart('Zıt renk çeker', 'Sol tıkla rengini çevir.', top_('#e2473a', 24), 'dur'), kart('Adadan düşür', 'Yanındakini düşürürsen 2 puan. Düşen 1 puan kaybeder.', yazi_('+2'), 'sevin')],
  dogum: dogum(4.5),
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(3); m.rk = Array.from({ length: n }, (_, i) => i % 2); m.bek = Array(n).fill(0); m.kim = Array(n).fill(null);
    const s = ada(O, 7.2, '#dfe8f0', false, 43); if (s.y) for (const r of [2.4, 4.8]) for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; s.y.kure(.1, r > 3 ? '#ff6b57' : '#3aa0ff', { p: [Math.sin(a) * r, .02, Math.cos(a) * r], seg: 6, seg2: 4 }); } s.bitir();
    if (O.sahne) { const g = new T.TorusGeometry(.72, .12, 8, 30), hg = new T.TorusGeometry(1, .03, 6, 40); m.hl = Array.from({ length: n }, () => { const a = ag(O, g, '#e2473a'), b = ag(O, hg, '#e2473a', { transparent: true, opacity: .5 }); a.rotation.x = b.rotation.x = PI / 2; return [a, b]; }); }
  },
  olay(O, ad, d) { if (ad === 'pv') puanOlay(O, this, d); if (ad === 'rk') { this.rk[d[0]] = d[1]; if (O.sahne) PK.ses('puan', d[0] === O.ben ? .6 : .2); } },
  itNesne(O, p) { const m = this; if (O.t < m.bek[p.i]) return true; m.bek[p.i] = O.t + .55; O.olay('rk', [p.i, 1 - m.rk[p.i]], true);
    for (const q of O.oy) { if (q === p || !ayakta(q)) continue; const dx = q.p.x - p.p.x, dz = q.p.z - p.p.z, d = Math.hypot(dx, dz) || 1; if (d > 3.2) continue; const h = m.rk[p.i] === m.rk[q.i] ? 14 - d * 2 : -5; O.darbe(q, dx / d * h, 4, dz / d * h, h > 0 ? 2 : 1); m.kim[q.i] = [p.i, O.t]; }
    return true; },
  adim(O) {
    const m = this; for (const p of O.oy) { if (p.uzak || !ayakta(p)) continue; let ax = 0, az = 0;
      for (const q of O.oy) { if (q === p || !ayakta(q)) continue; const dx = p.p.x - q.p.x, dz = p.p.z - q.p.z, d = Math.hypot(dx, dz); if (d > 3.8 || d < .9) continue; const f = (m.rk[p.i] === m.rk[q.i] ? 1 : -.7) * (3.8 - d) * 18; ax += dx / d * f; az += dz / d * f; if (O.host) m.kim[p.i] = [q.i, O.t]; }
      if (ax || az) { const v = p.b.linvel(); hizVer(p, v.x + ax / 60, null, v.z + az / 60); } }
  },
  hakem(O) {
    const m = this; sinirSon(O, m);
    for (const p of O.oy) if (p.p.y < -3) { const k = m.kim[p.i]; if (k && O.t - k[1] < 2.5) puanVer(O, m, k[0], 2); puanVer(O, m, p.i, -1); m.kim[p.i] = null; geri(O, m, p); }
    bitis(O, m);
  },
  deger: degerPuan,
  bot(O, p, dt) {
    const m = this, o = B.yakin(O, p), d = p.z.yd, r = Math.hypot(p.p.x, p.p.z);
    if (r > 5.4) B.git(p, 0, 0, 1, O); else if (o) { const u = Math.hypot(o.p.x, o.p.z) || 1; B.git(p, o.p.x * (1 - 1.8 / u), o.p.z * (1 - 1.8 / u), .85, O); } else B.git(p, 0, 0, .5, O);
    if (o && d < 3.4 && B.karar(p, dt, .7)) { const it = Math.hypot(o.p.x, o.p.z) >= r; if ((m.rk[p.i] === m.rk[o.i]) !== it && O.sans() < .5 + p.z.bec * .4) B.it(p); }
  },
  kare(O) { const m = this; if (!m.hl) return; O.oy.forEach((p, i) => { const [a, b] = m.hl[i]; if (!p.R) return; const k = m.rk[i] ? '#3aa0ff' : '#e2473a'; a.material.color.set(k).convertSRGBToLinear(); b.material.color.copy(a.material.color); a.visible = b.visible = !p.gizli; a.position.set(p.R.x, p.R.y - .6, p.R.z); b.position.copy(a.position); const u = (O.t * 1.4 + i * .3) % 1; b.scale.setScalar(m.rk[i] ? .8 + u * 1.1 : 1.9 - u * 1.1); b.material.opacity = .55 * Math.sin(u * PI); }); },
  kadraj() { return [[-7, 0, -6], [7, 0, -6], [-7, 0, 7], [7, 0, 7]]; }
});

/* ---------- 8) YUVARLANAN PEYNİR ---------- */
const PI_ = 4.2, PD = 8.8, PO = 6.5;
const peynirA = t => Math.max(0, t - 2.5) * .75 + Math.pow(Math.max(0, t - 2.5), 2) * .0048;
const fark = (a, b) => ((a - b) % TAU + TAU) % TAU;
PK.oyun({
  id: 'peynir', ad: 'Yuvarlanan Peynir', alt: 'Peynirden kaç, kırıntıları topla', renk: '#e8a51c', renk2: '#fff0a8', sure: 80, ortam: 'ciftlik', muzik: 345, tozRenk: '#fff0c8', tuslar: TUS,
  kamera: { yon: [0, 1.25, 1], min: 19, max: 27, fov: 44, h: [0, .3, .4], mer: .1 },
  kurallar: [kart('Peynirden kaç', 'Dev peynir pistte dönüyor, gittikçe hızlanıyor.', (c, w, h, t, u, Q, z) => Q.y(c, w * (.12 + u * .15), z - 34, 34, '#ffd451')), kart('Riskli kırıntı', 'Peynire yakınken topladığın kırıntı 3 puan.', yazi_('x3')), kart('Ezilme', 'Peynir çarparsa uçarsın ve puan kaybedersin.', yazi_('-3'), 'dur')],
  dogum(O, i, n) { const a = PI + (i - (n - 1) / 2) * .28; return [Math.sin(a) * PO, 0, Math.cos(a) * PO, a + PI / 2]; },
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true; m.puan = Array(n).fill(0); m.yl = Array(16).fill(null);
    const s = ada(O, 10.4, '#f0d79a', true, 47); s.sil([PI_, PI_], 1.4, '#8fce62', { p: [0, .65, 0], seg: 48, r: .3 }); if (s.y) { for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, z = PK.zar(i + 3); C.cicek(s.y, [Math.sin(a) * z() * 3.5, 1.35, Math.cos(a) * z() * 3.5], .9, z.sec(['#fff', '#ff8ac2', '#ffd451'])); } C.agac(s.y, [0, 1.2, 0], .8, PK.zar(5), '#ffb3cc'); } s.bitir();
    if (O.sahne) { const g = new T.Group(), teker = new T.Group(), c = new T.Mesh(new T.CylinderGeometry(1.35, 1.35, 2.6, 30), mal('#ffcf3f')); c.rotation.z = PI / 2; c.castShadow = true; teker.add(c); const z = PK.zar(9); for (let i = 0; i < 16; i++) { const a = z() * TAU, r = z() * 1, q = new T.Mesh(new T.SphereGeometry(.14 + z() * .16, 10, 8), mal('#e09a1c')); q.position.set((i % 2 ? 1 : -1) * 1.3, Math.sin(a) * r, Math.cos(a) * r); q.scale.x = .3; teker.add(q); } g.add(teker); m.pm = g; m.tk = teker; O.sahne.add(g); const kg = new T.DodecahedronGeometry(.3); m.ym = m.yl.map(() => { const q = ag(O, kg, '#ffd451', { emissive: 0x554000 }); q.visible = false; return q; }); }
  },
  yeni(O, k) { const a = O.sans() * TAU, r = 4.9 + O.sans() * 3.6; O.olay('yl', [k, +(Math.sin(a) * r).toFixed(2), +(Math.cos(a) * r).toFixed(2)], true); },
  olay(O, ad, d) { if (ad === 'yl') this.yl[d[0]] = [d[1], d[2]]; if (ad === 'pv') puanOlay(O, this, d); },
  hakem(O) {
    const m = this, t = O.t; sinirSon(O, m); if (!m.bas) { m.bas = 1; m.yl.forEach((_, k) => m.yeni(O, k)); }
    const pa = peynirA(t);
    for (const p of O.oy) {
      if (p.p.y < -3 || (p.p.y > 1 && Math.hypot(p.p.x, p.p.z) < PI_)) { geri(O, m, p); continue; }
      const a = Math.atan2(p.p.x, p.p.z), r = Math.hypot(p.p.x, p.p.z), g = fark(a, pa), yak = Math.min(g, TAU - g) * r;
      if (t > 3 && ayakta(p) && !(p.kor2 > t) && yak < 1.45 && Math.abs(r - PO) < 1.55 && p.p.y < 2.9) { p.kor2 = t + 1.8; const tx = Math.cos(pa), tz = -Math.sin(pa), yan = r > PO ? 1 : -1; O.darbe(p, tx * 8 + Math.sin(a) * yan * 4, 7, tz * 8 + Math.cos(a) * yan * 4, 2); puanVer(O, m, p.i, -3); }
      m.yl.forEach((y, k) => { if (y && ayakta(p) && mes(p, y[0], y[1]) < .85) { const d = fark(Math.atan2(y[0], y[1]), pa); puanVer(O, m, p.i, d < 1.3 ? 3 : 1); m.yeni(O, k); } });
    }
    bitis(O, m);
  },
  deger: degerPuan,
  bot(O, p, dt) {
    const m = this, z = p.z, pa = peynirA(O.t), a = Math.atan2(p.p.x, p.p.z), g = fark(a, pa), r = Math.hypot(p.p.x, p.p.z);
    if (z.yan == null || B.karar(p, dt, 3)) z.yan = O.sans() < .5 ? 4.9 : 8.4;
    if (g < .9 + z.bec * .5) { const h = a + .5, kac = g < .45 ? z.yan : PO; B.git(p, Math.sin(h) * kac, Math.cos(h) * kac, 1, O); return; }
    let en = null, ed = 1e9; for (const y of m.yl) if (y) { const ya = Math.atan2(y[0], y[1]); if (fark(ya, pa) < .4) continue; const d = mes(p, y[0], y[1]); if (d < ed) { ed = d; en = y; } }
    if (en) { const ya = Math.atan2(en[0], en[1]), da = fark(ya, a), s = da > PI ? da - TAU : da; if (Math.abs(s) > .7) { const h = a + Math.sign(s) * .6; B.git(p, Math.sin(h) * r, Math.cos(h) * r, 1, O); } else B.git(p, en[0], en[1], 1, O); }
  },
  kare(O) {
    const m = this; if (!m.pm) return; const a = peynirA(O.t); m.pm.position.set(Math.sin(a) * PO, 1.35, Math.cos(a) * PO); m.pm.rotation.y = a; m.tk.rotation.x = a * PO / 1.35;
    m.ym.forEach((q, k) => { const y = m.yl[k]; q.visible = !!y; if (y) { const yk = fark(Math.atan2(y[0], y[1]), a) < 1.3; q.position.set(y[0], .45, y[1]); q.rotation.y = O.t * 2 + k; q.scale.setScalar(yk ? 1.35 : .85); } });
  },
  kadraj() { return [[-9.5, 0, -9], [9.5, 0, -9], [-9.5, 0, 9.5], [9.5, 0, 9.5]]; }
});

/* ---------- 9) SAAT KULESİ ---------- */
const SR = 7.6;
const akrep = t => -(Math.max(0, t - 3) * .55 + Math.pow(Math.max(0, t - 3), 2) * .006);        // alçak, hızlı
const yelkovan = t => 1.9 + Math.max(0, t - 3) * .32 + Math.pow(Math.max(0, t - 3), 2) * .0036;   // ters yönde
PK.oyun({
  id: 'saat', ad: 'Saat Kulesi', alt: 'Dönen kollardan atla, düşme', renk: '#8a5a3a', renk2: '#ffe08a', sure: 90, ortam: 'aksam', muzik: 277, tozRenk: '#f0dcb8', can3: true, tuslar: TUS,
  kamera: { yon: [0, 1.15, 1], min: 17, max: 25, fov: 44, h: [0, .4, .4], mer: .15 },
  kurallar: [kart('Koldan atla', 'Akrep ve yelkovan ters dönüyor. Zıplayıp üstünden geç.', (c, w, h, t, u, Q, z) => Q.k(c, w * (.9 - u * .7), z - 22, 70, 14, 6, '#23304a'), 'zipla'), kart('İt, düşür', 'Rakibi kolun önüne ya da kenardan it.', top_('#ff6b57', 22)), kart('3 canın var', 'En son ayakta kalan kazanır.', yazi_('♥♥♥'), 'sevin')],
  dogum: dogum(4.6),
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = true;
    const s = ada(O, SR, '#fff3d8', false, 53); s.sil([.8, 1], 1.6, '#8a5a3a', { p: [0, .8, 0], seg: 20, r: .2 }); if (s.y) { s.y.kure(.55, '#ffd451', { p: [0, 1.8, 0], seg: 18 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; s.y.kutu([.22, .04, i % 3 ? .6 : 1.1], '#8a5a3a', { p: [Math.sin(a) * (SR - 1), .02, Math.cos(a) * (SR - 1)], q: PK.eul(0, a, 0), r: .01 }); } } s.bitir();
    if (O.sahne) m.kol = [['#23304a', SR - .2, .42], ['#e2473a', SR - 1.2, .62]].map(([k, L, k2]) => { const g = new T.Group(), c = new T.Mesh(new T.BoxGeometry(.36, k2 * .9, L), mal(k)); c.position.set(0, .2, L / 2); c.castShadow = true; const u = new T.Mesh(new T.ConeGeometry(.5, 1, 4), mal(k)); u.rotation.x = PI / 2; u.position.set(0, .2, L); g.add(c, u); O.sahne.add(g); return g; });
  },
  olay() { },
  hakem(O) {
    const m = this, t = O.t; if (!m.hz && t > 40) { m.hz = 1; O.olay('yaz', [-1, 'Saat hızlanıyor!', '#e2473a']); }
    for (const p of O.oy) {
      if (!p.canli) continue;
      if (p.p.y < -3) { O.ele(p, 'dus'); continue; }
      const r = Math.hypot(p.p.x, p.p.z), a = Math.atan2(p.p.x, p.p.z);
      if (t > 3.5 && ayakta(p) && !(p.kor2 > t)) for (const [f, L, yk, yon] of [[akrep, SR - .2, 1.35, -1], [yelkovan, SR - 1.2, 1.5, 1]]) {
        const g = fark(a, f(t)), d = Math.min(g, TAU - g) * r;
        if (r < L + .2 && d < .5 && p.p.y < yk) { p.kor2 = t + 1.2; const x = Math.cos(a) * yon, z = -Math.sin(a) * yon; O.darbe(p, x * 8 + Math.sin(a) * 2.5, 5, z * 8 + Math.cos(a) * 2.5, 2); break; }
      }
    }
    const s = O.oy.filter(p => p.canli);
    if (s.length <= (O.oy.length > 1 ? 1 : 0) || t > m.sure) O.bitti = sirala(O, i => O.oy[i].canli ? 1e6 + (O.oy[i].can == null ? 3 : O.oy[i].can) : O.oy[i].elT);
  },
  deger(O, p) { return p.canli ? '♥'.repeat(Math.max(1, p.can == null ? 3 : p.can)) : 'elendi'; },
  bot(O, p, dt) {
    const z = p.z, a = Math.atan2(p.p.x, p.p.z), r = Math.hypot(p.p.x, p.p.z);
    if (!z.h || B.karar(p, dt, 1.6)) { const h = O.sans() * TAU, d = 2.2 + O.sans() * 3; z.h = [Math.sin(h) * d, Math.cos(h) * d]; }
    B.git(p, z.h[0], z.h[1], .6, O);
    for (const [f, w, yon] of [[akrep, .55 + Math.max(0, O.t - 3) * .012, -1], [yelkovan, .32 + Math.max(0, O.t - 3) * .0072, 1]]) { const g = yon < 0 ? fark(f(O.t), a) : fark(a, f(O.t)); if (p.yerde && g < w * .3 + .5 / Math.max(1, r) && O.sans() < .06 + z.bec * .22) B.zip(p); }
    const o = B.yakin(O, p); if (o && z.yd < 1.3 && O.sans() < dt * .5) { p.yaw = Math.atan2(o.p.x - p.p.x, o.p.z - p.p.z); B.it(p); }
  },
  kare(O) { const m = this; if (!m.kol) return; m.kol[0].rotation.y = akrep(O.t); m.kol[1].rotation.y = yelkovan(O.t); },
  kadraj() { return [[-7.5, 0, -7], [7.5, 0, -7], [-7.5, 0, 8], [7.5, 0, 8], [0, 2, 0]]; }
});
PK.yeni = { renkI, yer, aci, sirala, mes, ayakta, dogum, geri, sinirSon, hizVer, ada, mal, ag, yildizGeo, puanVer, puanOlay, degerPuan, bitis, kart, top_, yazi_, TUS };
})(typeof window !== 'undefined' ? window : globalThis);
