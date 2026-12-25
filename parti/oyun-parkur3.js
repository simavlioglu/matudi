/* ISLAK PARKUR 3: sürünme tüneli (ritimle hızlanır), dev toplar, şans köprüsü, roket, çamur, hız bandı. oyun-parkur2.js'ten sonra yüklenir. */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, B = PK.B, E = PK.eul, kis = PK.kis, sin = Math.sin, PI = Math.PI, TAU = PI * 2;
const P = PK.parkur, { PA, sek, ileri } = P, M = PK.OYUN.parkur, BY = '#fff8ef';
const mod = (a, b) => ((a % b) + b) % b;
let R4 = ['#ff4a4f', '#ffc42e', '#17bfc6', '#2f7df0'];
P.bolge = [];
const kutu = (p, w, h, l, x, ust, l0, renk, o) => p.kutu([w, h, l], renk, Object.assign({ p: [x, ust - h / 2, -l0], r: Math.min(.24, h * .3, w * .2) }, o || {}));
const zem = (p, w, l, x, l0, renk, z) => kutu(p, w, .8, l, x, 0, l0, renk, z ? { zem: z } : null);
const pad = (b, l0, l, w) => zem(b, w || 6.6, l, 0, l0, BY);
const VUR = .65, TAM = .17;   // ritim aralığı ve isabet payı (sn)

const YENI = [
 { id: 'surun', ad: 'Sürünme tüneli · Space’e ritimle bas', L: 11, kur(O2, s) {
   const b = O2.sabit(s); zem(b, 3.4, 11, 0, 5.5, R4[3]);
   for (const x of [-1.85, 1.85]) kutu(b, .3, .9, 9.4, x, .9, 5.5, R4[1]);
   if (b.y) for (let l = 1; l <= 10; l += 1.5) b.y.ek(new T.TorusGeometry(1.75, .16, 8, 20, PI), R4[(l * 2 | 0) % 4], { p: [0, .1, -l], pz: .4 });
   b.bitir(); P.bolge.push({ t: 'surun', a: s + .8, b: s + 10.2 });
   return { adim() { }, bot(O, p, l) { ileri(O, p, l, kis(p.z.serit * .3, -1, 1)); } }; } },
 { id: 'devtop', ad: 'Dev toplar geliyor', L: 14, kur(O2, s, r) {
   const b = O2.sabit(s); zem(b, 6, 14, 0, 7, BY); for (const x of [-3.15, 3.15]) if (b.y) b.y.kap(.2, 13.2, R4[0], { p: [x, .1, -7], q: E(PI / 2, 0, 0) }); b.bitir();
   const per = r.ar(3.6, 4.4), K = [0, 1].map(i => { const k = O2.kin(s), x = i ? 1.5 : -1.5; k.kure(1.35, R4[i * 2], { seg: 28, seg2: 18, zem: { vur: 1.3 } }); if (k.y) { k.y.halka(1.34, .08, BY, { q: E(0, PI / 2, 0) }); k.y.halka(1.34, .08, BY, { q: E(PI / 2, 0, 0) }); } k.bitir(); return [k, x, i * per / 2]; });
   const lp = (q, t) => 17 - mod(t + q[2], per) / per * 20, q4 = new T.Quaternion(), X = new T.Vector3(1, 0, 0);
   return { adim(t) { K.forEach(q => { const l = lp(q, t); q[0].yer(q[1], l > 13.4 || l < -.4 ? -6 : 1.3, -s - l, q4.setFromAxisAngle(X, t * 4)); }); }, bot(O, p, l) { let x = p.p.x; for (const q of K) { const bl = lp(q, O.t + .5); if (bl > l - 1.5 && bl < l + 5) x = q[1] > 0 ? -2.3 : 2.3; } ileri(O, p, l, x); } }; } },
 { id: 'sans', ad: 'Kısa yol riskli, uzun yol çamurlu', L: 13.4, kur(O2, s, r) {
   const b = O2.sabit(s), y = r() < .5 ? 1 : -1, dogru = []; pad(b, .7, 1.4);
   /* uzun yol: geniş ama çamurlu, iki büklüm */
   zem(b, 1.8, 4.6, -2.4 * y, 3.6, '#8a6038'); zem(b, 3, 1.6, -3 * y, 6.6, '#8a6038'); zem(b, 1.8, 5, -3.6 * y, 9.8, '#8a6038'); zem(b, 3.2, 1.2, -2.8 * y, 11.9, '#8a6038');
   /* şans köprüsü: her sırada iki karodan biri sahte */
   [2.2, 4.3, 6.4, 8.5, 10.6].forEach(l => { const g = r() < .5 ? 0 : 1; dogru.push([(g ? 2.9 : 1.3) * y, l]); [0, 1].forEach(j => { const x = (j ? 2.9 : 1.3) * y; if (j === g) kutu(b, 1.25, .4, 1.5, x, 0, l, R4[2]); else if (b.y) kutu(b.y, 1.25, .4, 1.5, x, 0, l, R4[2]); }); });
   pad(b, 12.8, 1.4); b.bitir(); P.bolge.push({ t: 'camur', a: s + 1.6, b: s + 12, x: -y });
   return { adim() { }, bot(O, p, l, g) { if (p.dus > (p.z.du0 || 0)) { p.z.du0 = p.dus; p.z.korkak = s; } const kisa = p.z.bec > .55 && p.z.korkak !== s; if (kisa) { sek(O, p, dogru.concat([[0, 13.8]]), l, g, 2.8); return; } const h = l < 5.6 ? [-2.4, l + 1.2] : l < 7.2 ? [-3.6, 7] : l < 11.4 ? [-3.6, l + 1.2] : [-1, 13.6]; B.git(p, h[0] * y, -(s + h[1]), 1, O); } }; } },
 { id: 'roket', ad: 'Rokete bin · garanti değil!', L: 14, kur(O2, s, r) {
   const b = O2.sabit(s), y = r() < .5 ? 1 : -1; pad(b, 1.1, 2.2);
   if (b.y) { b.y.sil(.95, .1, '#e2473a', { p: [0, .04, -1.5], seg: 28 }); b.y.sil(.55, .12, BY, { p: [0, .05, -1.5], seg: 24 }); }
   /* rokete binmek istemeyene ince, dolambaçlı yol */
   zem(b, .9, 4.2, -2.8 * y, 4, R4[1]); zem(b, 2.2, .9, -3.4 * y, 6.4, R4[1]); zem(b, .9, 3.2, -4.2 * y, 8, R4[1]); zem(b, 2.4, .9, -3.4 * y, 9.9, R4[1]); zem(b, .9, 2.4, -2.6 * y, 11.3, R4[1]);
   pad(b, 13, 2); b.bitir(); P.bolge.push({ t: 'roket', s, x: 0, l: 1.5 });
   return { adim() { }, bot(O, p, l) { if (p.dus > (p.z.du1 || 0)) { p.z.du1 = p.dus; p.z.rk = (p.z.rk || 0) + 1; } if (p.z.bec > .4 && (p.z.rk || 0) < 2) { if (l < 2.2) B.git(p, 0, -(s + 1.5), 1, O); else B.git(p, 0, -(s + 14.5), 1, O); return; } const h = l < 5.8 ? [-2.8, l + 1.1] : l < 7 ? [-4.2, 6.6] : l < 9.3 ? [-4.2, l + 1.1] : l < 10.4 ? [-2.6, 10] : [-2.4, l + 1.3]; B.git(p, l > 12 ? 0 : h[0] * y, -(s + h[1]), .8, O); } }; } },
 { id: 'hizbant', ad: 'Hız bandı · sonunda zıpla', L: 13, kur(O2, s, r) {
   const b = O2.sabit(s); zem(b, 5, 7, 0, 3.5, '#39496b', { akis: [0, -4.5] });
   if (b.y) for (let l = .8; l < 6.8; l += 1.2) for (const k of [-1, 1]) kutu(b.y, 1.1, .04, .22, k * .45, .02, l, R4[1], { q: E(0, -k * .6, 0) });
   pad(b, 11.3, 3.4, 5); if (b.y) for (const x of [-2.7, 2.7]) b.y.sil(.2, 2, R4[0], { p: [x, .9, -6.9] }); b.bitir();
   return { adim() { }, bot(O, p, l) { ileri(O, p, l, kis(p.z.serit, -1.8, 1.8)); if (p.yerde && l > 6.3 && l < 6.95) B.zip(p); } }; } },
 { id: 'camur', ad: 'Çamur mu, taşlar mı?', L: 12, kur(O2, s, r) {
   const b = O2.sabit(s), y = r() < .5 ? 1 : -1, N = []; pad(b, .7, 1.4); zem(b, 2.8, 9.4, -1.8 * y, 6.1, '#8a6038');
   [2.4, 4.6, 6.8, 9].forEach((l, i) => { const x = (i % 2 ? 2.7 : 1.5) * y; b.sil(.72, 1.4, R4[i % 4], { p: [x, -.7, -l], r: .2 }); N.push([x, l]); });
   pad(b, 11.4, 1.2); b.bitir(); P.bolge.push({ t: 'camur', a: s + 1.4, b: s + 10.8, x: -y });
   return { adim() { }, bot(O, p, l, g) { if (p.z.bec > .6) sek(O, p, N.concat([[0, 12.4]]), l, g, 2.9); else B.git(p, l > 10.6 ? 0 : -1.8 * y, -(s + l + 1.3), 1, O); } }; } }
,
 { id: 'halat', ad: 'Halat kayağı · tam yerinde Space', L: 14, kur(O2, s, r) {
   const b = O2.sabit(s); pad(b, 1.1, 2.2); zem(b, 3.4, 2.3, 0, 8.7, R4[1]); pad(b, 12.8, 2.4);
   if (b.y) { for (const l of [1, 11.4]) b.y.sil(.16, 4.6, '#8a5a3a', { p: [1.5, 1.6, -l] }); b.y.kutu([.06, .06, 10.6], '#33302e', { p: [1.5, 3.85, -6.2] }); b.y.kutu([1.5, .08, .08], '#33302e', { p: [.75, 3.9, -1.5] }); b.y.sil(.8, .1, '#3ae07a', { p: [0, .05, -1.5], seg: 24 }); b.y.kutu([3, .06, .2], BY, { p: [0, .03, -7.9] }); b.y.kutu([3, .06, .2], BY, { p: [0, .03, -9.5] }); }
   b.bitir(); P.bolge.push({ t: 'halat', s, x: 0, l: 1.5 });
   return { adim() { }, bot(O, p, l) { if (l < 2.2) B.git(p, 0, -(s + 1.5), 1, O); else { ileri(O, p, l, 0); if (p.yerde && l > 9.2 && l < 9.75) B.zip(p); } } }; } },
 { id: 'mancinik', ad: 'Mancınık · sal altına gelince bin', L: 13.6, kur(O2, s, r) {
   const b = O2.sabit(s); pad(b, 1.1, 2.2); pad(b, 12.4, 2.4);
   if (b.y) { b.y.sil(.9, .1, '#ffb52e', { p: [0, .05, -1.5], seg: 24 }); for (const x of [-1.3, 1.3]) b.y.kutu([.25, 1.2, .25], '#8a5a3a', { p: [x, .5, -1.5] }); } b.bitir();
   const w = r.ar(1.2, 1.5), f = r() * 6, k = O2.kin(s + 8.6), xx = t => sin(t * w + f) * 2.6; kutu(k, 2.8, .7, 3, 0, 0, 0, R4[2]); k.bitir(); P.bolge.push({ t: 'manc', s, x: 0, l: 1.5 });
   return { adim(t) { k.yer(xx(t), 0, -s - 8.6); }, bot(O, p, l, g) { if (l < 2.2) { if (Math.abs(xx(O.t + 1.6)) < 1 + (1 - p.z.bec)) B.git(p, 0, -(s + 1.5), 1, O); else B.git(p, 0, -(s + .2), .7, O); } else { sek(O, p, [[xx(O.t + .35), 8.6], [0, 13.9]], l, g, 2.8); } } }; } },
 { id: 'ters', ad: 'Sersem mantarlar · sağın solun karışır', L: 12, kur(O2, s, r) {
   const b = O2.sabit(s); zem(b, 3.4, 12, 0, 6, '#8a5fb0');
   if (b.y) for (let i = 0; i < 9; i++) { const x = (i % 2 ? 1.95 : -1.95), l = 1 + i * 1.25; b.y.sil(.1, .6, BY, { p: [x, .25, -l] }); b.y.kure(.36, i % 3 ? '#e2473a' : '#ffd451', { p: [x, .62, -l], s: [1, .6, 1] }); b.y.halka(.5, .05, '#d8b4ff', { p: [(i % 3 - 1) * .9, .04, -l], q: E(PI / 2, 0, 0) }); }
   b.bitir(); P.bolge.push({ t: 'ters', a: s + .6, b: s + 11.4 });
   return { adim() { }, bot(O, p, l) { ileri(O, p, l, sin(O.t * 2.4 + p.i) * (1.5 - p.z.bec), .9); } }; } },
 { id: 'kapilar', ad: 'Hangi kapı açık?', L: 12.4, kur(O2, s, r) {
   const b = O2.sabit(s), acik = []; zem(b, 7, 12.4, 0, 6.2, BY);
   [3.6, 8.4].forEach((l, i) => { const g = Math.floor(r() * 3); acik.push([(g - 1) * 2.3, l]); for (let j = 0; j < 3; j++) { const x = (j - 1) * 2.3, renk = R4[(i + 1) % 4]; if (j !== g) kutu(b, 2.05, 2, .3, x, 2, l, renk); else if (b.y) kutu(b.y, 2.05, 2, .3, x, 2, l, renk); if (b.y) b.y.kure(.1, '#ffd451', { p: [x + .6, 1, -l + .2] }); } for (const x of [-3.45, -1.15, 1.15, 3.45]) if (b.y) b.y.kutu([.22, 2.3, .4], '#33302e', { p: [x, 1.1, -l] }); });
   b.bitir();
   return { adim() { }, bot(O, p, l) { const k = acik.find(q => q[1] > l - .4); if (!k) { ileri(O, p, l); return; } const z = p.z; if (z.kl !== k[1]) { z.kl = k[1]; z.kp = z.bec > .75 ? k[0] : (Math.floor(O.sans() * 3) - 1) * 2.3; z.ks = 0; } if (k[1] - l < 1.1 && Math.hypot(p.v.x, p.v.z) < 1.2) { z.ks += 1 / 60; if (z.ks > .6) { z.ks = 0; z.kp = z.kp >= 2 ? -2.3 : z.kp + 2.3; } } const yakin = k[1] - l < 1.6; B.git(p, z.kp, yakin && Math.abs(p.p.x - z.kp) > .5 ? -(s + k[1] - 1.1) : -(s + l + 1.4), 1, O); } }; } }
];
PA.push(...YENI);
const IDS = P.IDS = YENI.map(q => q.id), eskiHar = P.harita;
/* Tekrar etmesin: kurucu bir yarış sayacı tutar, tohum onu taşır. Herkes 0. yarıştan bu yana seçimi aynı hesapla yeniden kurar;
   her seferinde en uzun süredir çıkmayan engeller alınır (yeni engellerden 4, haritanın havuzundan 5). */
P.tohum = () => { let tuz = 0, k = 0; try { tuz = +localStorage.getItem('bv_parkur_tuz') || 0; k = +localStorage.getItem('bv_parkur_no') || 0; if (!tuz) { tuz = 1 + (Math.random() * 19000 | 0); localStorage.setItem('bv_parkur_tuz', tuz); } localStorage.setItem('bv_parkur_no', (k + 1) % 100000); } catch (e) { tuz = tuz || 1; } return tuz * 100000 + k; };
P.harita = O => { const H = eskiHar(O); R4 = H.pal; P.son = O.tohum >>> 0; return H; };
P.sira = tohum => {
  const k = tohum % 100000, tuz = Math.floor(tohum / 100000), gor = {}; let sec = [];
  for (let j = Math.max(0, k - 60); j <= k; j++) {
    const r = PK.zar(tuz * 7919 + j + 1), H = P.HAR[j % P.HAR.length];
    const al = (L, n) => r.kar(L.slice()).sort((a, b) => (gor[a] ?? -99) - (gor[b] ?? -99)).slice(0, n);
    sec = al(IDS, 4).concat(al(H.havuz.filter(id => !IDS.includes(id)), 5)); sec.forEach(id => { gor[id] = j; });
  }
  return sec;
};
P.secim = (H, r) => r.kar(P.sira(P.son)).map(id => PA.find(q => q.id === id));

const eski = { kur: M.kur, adim: M.adim, hakem: M.hakem, olay: M.olay, kare: M.kare, hudKare: M.hudKare };
Object.assign(M, {
  kur(O) { P.bolge = []; this.ritim = []; this.basili = []; this.uc = []; this.rkM = []; eski.kur.call(this, O); this.bolge = P.bolge; },
  /* bu iki şey her tarafta kendi oyuncusu için hesaplanır */
  adim(O) {
    eski.adim.call(this, O);
    const dt = 1 / 60;
    for (const p of O.oy) {
      const s = -p.p.z, z = this.bolge.find(q => (q.t === 'surun' && s > q.a && s < q.b) || (q.t === 'camur' && s > q.a && s < q.b && p.p.x * q.x > .2));
      if (z && p.p.y < 1.6) {
        let k = z.t === 'camur' ? .48 : .34;
        if (z.t === 'surun') {
          if (p.bot) k = .42 + p.z.bec * .5;
          else if (!p.uzak) {
            let r = Math.max(0, (this.ritim[p.i] || 0) - dt * .22); const b = !!p.gir.zip;
            if (b && !this.basili[p.i]) { const f = mod(O.t, VUR); r = Math.min(f, VUR - f) < TAM ? Math.min(1, r + .34) : Math.max(0, r - .34); }
            this.basili[p.i] = b; this.ritim[p.i] = r; k = .32 + .73 * r; p.gir.zip = 0; p.gir.egil = 1;
          }
        }
        p.hzm = (p.hzm || 1) * k; if (!p.bot && !this.durdu) p.hizK = p.hzm;
      } else this.ritim[p.i] = 0;
      /* mantar tarlası: yönler ters (botlar etkilenmez, onlar sallanır) */
      if (!p.bot && !p.uzak && this.bolge.some(q => q.t === 'ters' && s > q.a && s < q.b) && p.gir.x !== p.tersX) p.gir.x = p.tersX = -p.gir.x + 1e-9;
      const u = this.uc[p.i]; if (!u) continue;
      const sure = u.tip === 'halat' ? 2.2 : u.tip === 'manc' ? 1.6 : 1.8, v = (O.t - u.t) / sure;
      /* halatta Space bırakır: erken ya da geç bırakan suya düşer */
      const birak = u.tip === 'halat' && v > .3 && (p.bot ? v >= u.ok : !!p.gir.zip);
      if (v >= 1 || (u.tip === 'roket' && !u.ok && v > .55) || p.gizli) { this.uc[p.i] = null; continue; }
      if (!p.uzak) { p.b.setTranslation({ x: u.x, y: u.tip === 'halat' ? 2.9 - v * 1.2 : u.tip === 'manc' ? 1.1 + sin(PI * v) * 3 : 1.1 + sin(PI * v) * 3.6, z: u.z0 + (u.z1 - u.z0) * v }, true); p.b.setLinvel({ x: 0, y: 0, z: birak ? -1.5 : (u.z1 - u.z0) / sure * .3 }, true); }
      if (birak) { this.uc[p.i] = null; p.gir.zip = 0; }
    }
  },
  hakem(O, dt) {
    const HEDEF = { roket: 13, halat: 10.8, manc: 8.6 };
    for (const z of this.bolge) if (HEDEF[z.t]) for (const p of O.oy) if (!p.gizli && !this.uc[p.i] && p.yerde && Math.hypot(p.p.x - z.x, -p.p.z - z.s - z.l) < .85 && !(p.rkB > O.t)) { p.rkB = O.t + 3; const ok = z.t === 'halat' ? +(.73 + (O.sans() - .5) * (1.1 - p.z.bec || .3) * .5).toFixed(3) : z.t === 'manc' || O.sans() < .68 ? 1 : 0; O.olay('rk', [p.i, ok, +O.t.toFixed(3), z.x, +(-z.s - z.l).toFixed(2), +(-z.s - HEDEF[z.t]).toFixed(2), z.t], true); }
    for (const p of O.oy) { const u = this.uc[p.i]; if (u && u.tip === 'roket' && !u.ok && !u.dedi && O.t - u.t > .9) { u.dedi = 1; O.olay('yaz', [p.i, 'Roket arızalandı!', '#e2473a']); } }
    eski.hakem.call(this, O, dt);
  },
  olay(O, ad, d) {
    if (ad === 'rk') { this.uc[d[0]] = { ok: d[1], t: d[2], x: d[3], z0: d[4], z1: d[5], tip: d[6] }; if (O.sahne) PK.ses('sec', d[0] === O.ben ? 1 : .4); return; }
    eski.olay.call(this, O, ad, d);
  },
  kare(O, dt) {
    eski.kare.call(this, O, dt); if (!O.sahne) return;
    for (const p of O.oy) {
      const u = this.uc[p.i]; let g = this.rkM[p.i];
      if (!u || u.tip !== 'roket') { if (g) g.visible = false; continue; }
      if (!g) { g = this.rkM[p.i] = new T.Group(); const ek = (geo, renk, y, z) => { const q = new T.Mesh(geo, new T.MeshStandardMaterial({ color: PK.C(renk), roughness: .35 })); q.position.set(0, y, z); q.rotation.x = -PI / 2; g.add(q); return q; }; ek(new T.CylinderGeometry(.32, .32, 1.3, 16), '#fff8ef', 0, 0); ek(new T.ConeGeometry(.32, .55, 16), '#e2473a', 0, -.9); ek(new T.ConeGeometry(.24, .8, 10), '#ffb52e', 0, 1.05).rotation.x = PI / 2; O.sahne.add(g); }
      const R = p.R; g.visible = !!R; if (R) { g.position.set(R.x, R.y - .75, R.z); if (R && Math.random() < .7) O.efekt.at(R.x, R.y - .8, R.z + 1.3, (Math.random() - .5), -.5, 2, .12, u.ok || O.t - u.t < .8 ? '#ffb52e' : '#555555', .6, { g: 0 }); }
    }
  },
  hudKare(O) {
    eski.hudKare.call(this, O); const y = Object.getPrototypeOf(O.mod).h_ || O.mod.h_, m = O.mod, i = O.ben, p = O.oy[i]; if (!y || !y.esya || !p || !m.bolge) return;
    const s = -p.p.z; if (!m.bolge.some(q => q.t === 'surun' && s > q.a && s < q.b)) return;
    const f = mod(O.t, VUR), vur = Math.min(f, VUR - f) < TAM, n = Math.round((m.ritim[i] || 0) * 3);
    y.esya.textContent = (vur ? '● SPACE!  ' : '○ SPACE   ') + '▮'.repeat(n) + '▯'.repeat(3 - n); y.esya.style.background = vur ? '#3ae07a' : '#fff8ef'; y.esya.classList.add('var');
  }
});
M.alt = 'Beş harita, her yarışta başka engeller, sonda Taç Halkası';
})(typeof window !== 'undefined' ? window : globalThis);
