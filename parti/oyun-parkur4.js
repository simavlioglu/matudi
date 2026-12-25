/* ISLAK PARKUR 4: koşudan farklı mekanikler. Kırmızı ışık, hafıza yolu, ay yürüyüşü, tuzak düğmesi, karanlık bölge. ek.js'ten sonra yüklenir. */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, B = PK.B, E = PK.eul, kis = PK.kis, sin = Math.sin, PI = Math.PI;
const P = PK.parkur, { PA, sek, ileri } = P, M = PK.OYUN.parkur, BY = '#fff8ef';
const mod = (a, b) => ((a % b) + b) % b;
const kutu = (p, w, h, l, x, ust, l0, renk, o) => p.kutu([w, h, l], renk, Object.assign({ p: [x, ust - h / 2, -l0], r: Math.min(.24, h * .3, w * .2) }, o || {}));
const pad = (b, l0, l, w) => kutu(b, w || 6.6, .8, l, 0, 0, l0, BY);
/* kırmızı ışık döngüsü: 0 yeşil, 1 sarı, 2 kırmızı */
const isik = t => { const u = mod(t, 4.4); return u < 2.3 ? 0 : u < 2.85 ? 1 : 2; };
const HF = 8, HG = 2.6;   // hafıza: döngü ve ışığın açık kaldığı süre

const YENI = [
 { id: 'kirmizi', ad: 'Kırmızı ışıkta DUR', L: 14, kur(O2, s) {
   const R = P.son4; const b = O2.sabit(s); kutu(b, 6.6, .8, 14, 0, 0, 7, '#8fce62'); if (b.y) { for (let l = 1.5; l < 13; l += 2.2) b.y.kutu([6.4, .02, .12], BY, { p: [0, .012, -l] }); b.y.sil(.2, 3.4, '#8a5a3a', { p: [3.9, 1.2, -12.6] }); } b.bitir();
   P.bolge.push({ t: 'kirmizi', a: s + .8, b: s + 13.2, s });
   return { adim() { }, bot(O, p, l) { const i = isik(O.t); if (l > .8 && l < 13.1 && (i === 2 || (i === 1 && p.z.bec > .45))) { if (p.z.bec < .25 && O.sans() < .004) ileri(O, p, l, p.p.x); else B.dur(p); return; } ileri(O, p, l, kis(p.z.serit, -2.6, 2.6)); } }; } },
 { id: 'hafiza', ad: 'Hafıza yolu · ışıkları ezberle', L: 13.2, kur(O2, s, r) {
   const b = O2.sabit(s), yol = []; pad(b, .8, 1.6); let j = Math.floor(r() * 3);
   for (let i = 0; i < 4; i++) { const l = 2.75 + i * 2.25; if (i) j = kis(j + (r() < .5 ? -1 : 1), 0, 2); yol.push([(j - 1) * 2.2, l]); for (let k = 0; k < 3; k++) { const x = (k - 1) * 2.2; if (k === j) kutu(b, 2.1, .5, 2.2, x, 0, l, '#7a6a9a'); else if (b.y) kutu(b.y, 2.1, .5, 2.2, x, 0, l, '#7a6a9a'); } }
   pad(b, 12.2, 2); b.bitir(); P.bolge.push({ t: 'hafiza', a: s, b: s + 11, s, yol });
   return { adim() { }, bot(O, p, l, g) { const z = p.z; if (z.hd !== p.dus) { z.hd = p.dus; z.hy = null; } if (!z.hy) z.hy = yol.map(q => z.bec > .45 || O.sans() < .5 ? q : [(Math.floor(O.sans() * 3) - 1) * 2.2, q[1]]); const q = z.hy.find(q => q[1] > l + .3); if (!q) { ileri(O, p, l, 0); return; } const yakinX = Math.abs(p.p.x - q[0]) < .7; B.git(p, q[0], -(s + (yakinX ? q[1] + .5 : Math.min(q[1] - 1, l))), .75, O); } }; } },
 { id: 'ay', ad: 'Ay yürüyüşü · uzun zıpla', L: 14.4, kur(O2, s) {
   const b = O2.sabit(s); pad(b, 1, 2); for (const [a, l] of [[7.2, 2.8]]) kutu(b, 4.4, .7, l, 0, 0, a, '#b9b4d8'); pad(b, 13.2, 2.4);
   if (b.y) for (let i = 0; i < 12; i++) b.y.ek(new T.OctahedronGeometry(.16), '#ffe98a', { p: [(i % 2 ? 1 : -1) * (3.6 + (i % 3) * .5), 1 + (i % 4) * .7, -(i * 1.15 + .5)] });
   b.bitir(); P.bolge.push({ t: 'ay', a: s - .2, b: s + 14 });
   return { adim() { }, bot(O, p, l, g) { if (p.yerde) { ileri(O, p, l, 0); if ((l > 1.2 && l < 1.98) || (l > 7.6 && l < 8.55)) B.zip(p); } else { const h = l < 6 || (l < 8.4 && p.v.y > 0 && l < 5) ? 7.2 : l < 8.4 ? 7.4 : 13.2; B.git(p, 0, -(s + h), kis((h - l) / 2.2, 0, 1), O); } } }; } },
 { id: 'dugme', ad: 'Tuzak düğmesi · köprüyü altından çek', L: 13.4, kur(O2, s, r) {
   const b = O2.sabit(s); pad(b, 1.2, 2.4); pad(b, 12.4, 2); const z = { t: 'dugme', s, t0: -99, k: P.bolge.length };
   for (const x of [-2.7, 2.7]) if (b.y) { b.y.sil(.62, .22, '#4a4a52', { p: [x, .1, -1.2], seg: 20 }); b.y.sil(.45, .22, '#e2473a', { p: [x, .24, -1.2], seg: 20 }); } b.bitir();
   const k = O2.kin(s + 6.9); kutu(k, 2.3, .6, 9, 0, 0, 0, '#c9844a'); if (k.y) for (let i = -4; i <= 4; i++) kutu(k, 2.2, .03, .1, 0, .015, i, '#8a5a30'); k.bitir(); P.bolge.push(z);
   const acik = t => t - z.t0 > .7 && t - z.t0 < 2.2;
   return { adim(t) { const d = t - z.t0; k.yer(d >= 0 && d <= .7 ? sin(d * 50) * .08 : 0, acik(t) ? -6 : 0, -s - 6.9); }, bot(O, p, l, g) { if (l < 2.3) { const av = O.oy.some(q => q !== p && !q.gizli && -q.p.z > s + 2.8 && -q.p.z < s + 11); if (av && O.t - z.t0 > 6 && p.z.bec > .5) { B.git(p, p.p.x < 0 ? -2.7 : 2.7, -(s + 1.2), 1, O); return; } if (O.t - z.t0 < 2.3) { B.dur(p); return; } } ileri(O, p, l, 0); } }; } },
 { id: 'karanlik', ad: 'Karanlık bölge', L: 13, kur(O2, s, r) {
   const b = O2.sabit(s), y = r() < .5 ? 1 : -1; pad(b, .6, 1.2); const Y = [[-1.6 * y, 1, 4.2], [1.6 * y, 5.2, 8.4], [-.4 * y, 9.4, 12]];
   Y.forEach(([x, a, z]) => kutu(b, 1.5, .7, z - a + .6, x, 0, (a + z) / 2, '#2e2a4a')); kutu(b, 4.7, .7, 1.2, 0, 0, 4.6, '#2e2a4a'); kutu(b, 3.5, .7, 1.2, .6 * y, 0, 8.9, '#2e2a4a'); pad(b, 12.5, 1.2);
   if (b.y) Y.forEach(([x, a, z]) => { for (let l = a; l <= z; l += .9) for (const k of [-.78, .78]) b.y.kure(.07, '#7ff0ff', { p: [x + k, .06, -l], pz: .2 }); });
   b.bitir(); P.bolge.push({ t: 'karanlik', a: s + .5, b: s + 12.4 });
   return { adim() { }, bot(O, p, l) { const x = p.p.x * y; let h; if (l < 3.9) h = [-1.6, l + 1]; else if (l < 5 && x < 1.2) h = [1.6, 4.6]; else if (l < 8.4) h = [1.6, l + 1]; else if (l < 9.3 && x > -.1) h = [-.4, 8.9]; else h = [-.4, l + 1.2]; B.git(p, h[0] * y, -(s + h[1]), .65 + p.z.bec * .2, O); } }; } }
];
PA.push(...YENI); P.IDS.push(...YENI.map(q => q.id));

/* ---------- kurallar ---------- */
const eski = { kur: M.kur, adim: M.adim, hakem: M.hakem, olay: M.olay, kare: M.kare, hudKare: M.hudKare };
let perde = null;
const karart = v => { if (typeof document === 'undefined') return; if (!perde) { if (!v) return; perde = document.createElement('div'); perde.className = 'karanlik'; document.body.appendChild(perde); } perde.classList.toggle('var', !!v); };
const eskiTemizle = PK.ekTemizle;
PK.ekTemizle = () => { if (eskiTemizle) eskiTemizle(); karart(false); };
const icinde = (m, t, p) => { const s = -p.p.z; return m.bolge.find(q => q.t === t && s > q.a && s < q.b); };
Object.assign(M, {
  kur(O) { this.lamba = null; karart(false); eski.kur.call(this, O); },
  adim(O) {
    eski.adim.call(this, O);
    for (const p of O.oy) if (!p.uzak && !p.gizli && !p.yerde && icinde(this, 'ay', p)) { const v = p.b.linvel(); if (v.y < 9) p.b.setLinvel({ x: v.x, y: v.y + 21 * .55 / 60, z: v.z }, true); }
  },
  hakem(O, dt) {
    const t = O.t;
    for (const p of O.oy) {
      if (p.gizli || p.bitis) continue;
      if (isik(t) === 2 && mod(t, 4.4) > 3.15 && !(p.kirK > t) && icinde(this, 'kirmizi', p) && (Math.hypot(p.v.x, p.v.z) > 1.3 || !p.yerde)) { p.kirK = t + 1.8; O.darbe(p, (O.sans() - .5) * 2, 4.5, 8.5, 2, .8); O.olay('yaz', [p.i, 'Kıpırdadın!', '#e2473a']); }
    }
    for (const z of this.bolge) if (z.t === 'dugme' && t - z.t0 > 6) for (const p of O.oy) if (!p.gizli && Math.abs(-p.p.z - z.s - 1.2) < .7 && Math.abs(Math.abs(p.p.x) - 2.7) < .7 && p.p.y < 1.8) { O.olay('dg', [this.bolge.indexOf(z), +t.toFixed(3), p.i], true); break; }
    eski.hakem.call(this, O, dt);
  },
  olay(O, ad, d) {
    if (ad === 'dg') { const z = this.bolge[d[0]]; if (z) z.t0 = d[1]; if (O.sahne) { PK.ses('uyari', .7); PK.UI.yazi((d[2] === O.ben ? 'Sen' : O.kadro[d[2]].ad) + ' düğmeye bastı!', -1, '#e2473a'); } return; }
    eski.olay.call(this, O, ad, d);
  },
  kare(O, dt) {
    eski.kare.call(this, O, dt); if (!O.sahne || !this.bolge) return;
    if (!this.lamba) {
      const ekle = (geo, renk, x, y, z) => { const q = new T.Mesh(geo, new T.MeshBasicMaterial({ color: PK.C(renk) })); q.position.set(x, y, z); O.sahne.add(q); return q; };
      this.lamba = this.bolge.filter(q => q.t === 'kirmizi').map(q => ekle(new T.SphereGeometry(.85, 24, 18), '#3ae07a', 3.9, 3.6, -q.s - 12.6));
      this.parla = []; this.bolge.filter(q => q.t === 'hafiza').forEach(q => q.yol.forEach(([x, l]) => { const k = ekle(new T.BoxGeometry(1.8, .04, 1.9), '#ffe14a', x, .04, -q.s - l); this.parla.push(k); }));
    }
    const i = isik(O.t), renk = ['#3ae07a', '#ffd451', '#ff2f22'][i];
    this.lamba.forEach(q => { q.material.color.set(renk).convertSRGBToLinear(); q.scale.setScalar(i === 2 ? 1.15 : 1); });
    const ac = mod(O.t, HF) < HG; this.parla.forEach(q => { q.visible = ac; });
    const ben = O.oy[O.ben]; karart(!!ben && !ben.gizli && !O.bitti && !!icinde(this, 'karanlik', ben));
    if (ben && i !== this.sonI) { this.sonI = i; if (icinde(this, 'kirmizi', ben)) PK.ses(i === 2 ? 'uyari' : 'say', .6); }
  },
  hudKare(O) {
    eski.hudKare.call(this, O); const y = Object.getPrototypeOf(O.mod).h_ || O.mod.h_, m = O.mod, p = O.oy[O.ben]; if (!y || !y.esya || !p || !m.bolge) return;
    let yazi = '', renk = '#fff8ef';
    if (icinde(m, 'kirmizi', p)) { const i = isik(O.t); yazi = ['KOŞ!', 'Hazır ol…', 'DUR!'][i]; renk = ['#3ae07a', '#ffd451', '#ff6b57'][i]; }
    else if (icinde(m, 'hafiza', p)) { const ac = mod(O.t, HF) < HG; yazi = ac ? 'Ezberle!' : 'Işık ' + Math.ceil(HF - mod(O.t, HF)) + ' sn sonra'; renk = ac ? '#ffe14a' : '#fff8ef'; }
    if (yazi) { y.esya.textContent = yazi; y.esya.style.background = renk; y.esya.classList.add('var'); }
  }
});
})(typeof window !== 'undefined' ? window : globalThis);

/* görsel zenginlik: parkurun iki yanında dönüşümlü su fıskiyeleri */
(function () { const M = PK.OYUN.parkur, eski = M.kare; M.kare = function (O, dt) { if (eski) eski.call(this, O, dt); const b = O.oy[O.ben] || O.oy[0]; if (!b || !b.R || !O.efekt) return; this.fsT = (this.fsT || 0) - dt; if (this.fsT > 0) return; this.fsT = .05;
  const t = O.t, taban = Math.floor(-b.R.z / 14) * 14;
  for (let k = -1; k <= 3; k++) { const s = taban + k * 14 + 7; if (s < 4 || s > this.bit) continue; for (const yan of [-1, 1]) { const g = Math.max(0, Math.sin(t * 1.3 + s * .21 + (yan > 0 ? 3.1 : 0))); if (g < .15) continue; O.efekt.at(yan * 8.4, -1, -s, -yan * (1.6 + Math.random() * .7), 3 + g * 4.5 + Math.random(), (Math.random() - .5) * .7, .09 + Math.random() * .07, Math.random() < .5 ? '#ffffff' : '#bfefff', 1.1, { g: 9, d: .2 }); } } }; })();
