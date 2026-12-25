/* KAVGA KATMANI: güç kutusu, daralan alan, son saniye gerilimi. Oyun dosyalarından sonra yüklenir. */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos;
const GUC = { sok: ['Şok dalgası', '#5ad1ff'], turbo: ['Turbo', '#3ae07a'], buz: ['Herkesi dondur', '#9fdcff'], diken: ['Dikenli zırh', '#ff7a3a'] };
const TUR = Object.keys(GUC);
/* düz ve açık sahalı oyunlar; sayı = daralan alanın son yarıçapı (0: daralmaz) */
const LISTE = { saat: 5, miknatis: 0, koltuk: 0, bomba: 0, kartopu: 0, tac: 0 };
const R0 = 9.6;
const adi = (O, i) => i === O.ben ? 'Sen' : O.kadro ? O.kadro[i].ad : 'Rakip';
let perde = null;
function perdeYap(ac) {
  if (typeof document === 'undefined') return;
  if (!perde) { if (!ac) return; perde = document.createElement('div'); perde.className = 'gerilim'; document.body.appendChild(perde); }
  perde.classList.toggle('var', !!ac);
}
for (const id in LISTE) {
  const m = PK.OYUN[id]; if (!m) continue;
  const eski = { kur: m.kur, adim: m.adim, hakem: m.hakem, olay: m.olay, kare: m.kare }, R1 = LISTE[id];
  const son = O => O.t > O.mod.sure - 20 || (R1 && O.t > O.mod.sure * .7);
  m.kur = function (O) {
    this.ekK = null; this.ekH = []; this.ekD = []; this.ekR = 0; this.ekT = 7; this.ekS = false; this.ekV = []; this.ekKm = null; this.ekRm = null; perdeYap(false);
    if (eski.kur) eski.kur.call(this, O);
    if (O.sahne) {
      const g = new T.Group(), kutu = new T.Mesh(new T.BoxGeometry(.85, .85, .85), new T.MeshStandardMaterial({ color: PK.C('#ffd451'), emissive: 0x553300, roughness: .3 })), bant = new T.Mesh(new T.BoxGeometry(.9, .9, .2), new T.MeshStandardMaterial({ color: PK.C('#e2473a'), roughness: .4 }));
      kutu.castShadow = true; g.add(kutu, bant); g.visible = false; O.sahne.add(g); this.ekKm = g;
      if (R1) { const h = new T.Mesh(new T.TorusGeometry(1, .016, 8, 90), new T.MeshStandardMaterial({ color: PK.C('#ff3b30'), emissive: 0x661000 })); h.rotation.x = PI / 2; h.visible = false; O.sahne.add(h); this.ekRm = h; }
    }
  };
  m.olay = function (O, ad, d) {
    if (ad === 'ekK') { this.ekK = d ? { x: d[0], z: d[1], t: O.t } : null; if (d && O.sahne) PK.ses('sec', .6); return; }
    if (ad === 'ekA') { const i = d[0], g = d[1]; if (g === 'turbo') this.ekH[i] = [1.45, O.t + 5]; if (g === 'buz') O.oy.forEach(p => { if (p.i !== i) this.ekH[p.i] = [.45, O.t + 1.5]; }); if (g === 'diken') this.ekD[i] = O.t + 7; if (O.sahne) { PK.ses('tac', .5); const R = O.oy[i].R; if (R) O.efekt.sac(R.x, R.y + .8, R.z, g === 'sok' ? 44 : 20, [GUC[g][1], '#ffffff'], g === 'sok' ? 2.2 : 1); PK.UI.yazi(adi(O, i) + ': ' + GUC[g][0] + '!', -1, GUC[g][1]); } return; }
    if (ad === 'ekR') { if (!this.ekR && O.sahne) { PK.ses('uyari', .7); PK.UI.yazi('Alan daralıyor!', -1, '#ff3b30'); } this.ekR = d; return; }
    if (eski.olay) eski.olay.call(this, O, ad, d);
  };
  m.adim = function (O, dt) {
    if (eski.adim) eski.adim.call(this, O, dt);
    for (const p of O.oy) { const h = this.ekH[p.i]; if (h && h[1] > O.t) { p.hizK = h[0]; this.ekV[p.i] = 1; } else if (this.ekV[p.i]) { p.hizK = 1; this.ekV[p.i] = 0; } }
  };
  m.hakem = function (O, dt) {
    const t = O.t, canli = O.oy.filter(p => p.canli && !p.gizli); dt = dt || 1 / 60;
    if (!this.ekK && t > this.ekT) { const a = O.sans() * TAU, r = 1.5 + O.sans() * 3; O.olay('ekK', [+(sin(a) * r).toFixed(2), +(cos(a) * r).toFixed(2)], true); this.ekT = t + 9; }
    if (this.ekK && t - this.ekK.t > .7) for (const p of canli) if (p.p.y < 2.4 && !this.ekLider(O, p) && Math.hypot(p.p.x - this.ekK.x, p.p.z - this.ekK.z) < 1) {
      const g = TUR[Math.floor(O.sans() * TUR.length)]; O.olay('ekK', null, true); O.olay('ekA', [p.i, g], true); this.ekT = t + 8;
      if (g === 'sok') for (const q of canli) if (q !== p) { const dx = q.p.x - p.p.x, dz = q.p.z - p.p.z, d = Math.hypot(dx, dz) || 1; if (d < 5) O.darbe(q, dx / d * 9, 4.5, dz / d * 9, 2, .8); }
      break;
    }
    for (const p of canli) if (this.ekD[p.i] > t) for (const q of canli) if (q !== p && !(q.ekB > t)) { const dx = q.p.x - p.p.x, dz = q.p.z - p.p.z, d = Math.hypot(dx, dz) || 1; if (d < 1.25 && Math.abs(q.p.y - p.p.y) < 1.2) { q.ekB = t + 1.2; O.darbe(q, dx / d * 7.5, 3.5, dz / d * 7.5, 2, .6); } }
    if (R1 && t > this.mod_sure() * .45) {
      const u = Math.min(1, (t - this.mod_sure() * .45) / (this.mod_sure() * .35)), r = +(R0 + (R1 - R0) * u).toFixed(2);
      if (Math.abs(r - this.ekR) > .03) O.olay('ekR', r);
      this.ekR = r;
      for (const p of canli) { const d = Math.hypot(p.p.x, p.p.z); if (d > r && d < r + 4 && !(p.ekC > t)) { p.ekC = t + .9; O.darbe(p, -p.p.x / d * 7, 3.6, -p.p.z / d * 7, 1, .4); } }
    }
    if (!this.ekS && son(O) && t > 10) { this.ekS = true; O.olay('yaz', [-1, 'Son düzlük!', '#ff3b30']); }
    if (eski.hakem) eski.hakem.call(this, O, dt);
  };
  m.mod_sure = function () { return this.sure; };
  /* puanlı oyunda tek lider güç kutusunu alamaz */
  m.ekLider = function (O, p) { const s = this.puan; if (!Array.isArray(s)) return false; const en = Math.max(...s); return en > 0 && s[p.i] === en && s.filter(v => v === en).length === 1; };
  m.kare = function (O, dt) {
    if (eski.kare) eski.kare.call(this, O, dt);
    const k = this.ekKm; if (k) { k.visible = !!this.ekK; if (this.ekK) { const u = O.t - this.ekK.t; k.position.set(this.ekK.x, .55 + Math.max(0, 1 - u / .7) * 7 + sin(O.t * 4) * .08, this.ekK.z); k.rotation.y = O.t * 1.8; } }
    if (this.ekRm) { this.ekRm.visible = this.ekR > 0; if (this.ekR > 0) { this.ekRm.scale.set(this.ekR, this.ekR, 6); this.ekRm.position.y = .12 + sin(O.t * 3) * .04; } }
    const g = son(O) && O.t > 10 && !O.bitti; perdeYap(g);
    if (g && Math.floor(O.t) !== this.ekSn) { this.ekSn = Math.floor(O.t); PK.ses('say', .25); }
  };
}
/* HAYALET: elenen beklemez, halka gezdirip sahayı sarsar */
const HY_YOK = ['icsaat', 'kalabalik', 'firlat', 'kaydir', 'hamle', 'nova', 'usta', 'ruhun', 'makas'];
for (const id of PK.SIRA) {
  const m = PK.OYUN[id]; if (!m || m.takim || m.takimMi || m.arcade || m.tekAktor || m.sabitKamera || HY_YOK.includes(id)) continue;
  const eski = { kur: m.kur, hakem: m.hakem, olay: m.olay, kare: m.kare };
  m.hyAv = function (O) {
    this.hyK.forEach((k, v) => { if (!k || O.oy[v].canli) return; this.hyK[v] = null; if (O.t - k.t > 3.5 || (this.hyN[k.by] || 0) >= 2) return; const n = this.hyN[k.by] = (this.hyN[k.by] || 0) + 1; O.bonus = O.bonus || {}; O.bonus[k.by] = [n, 'Hayalet avı  +' + n]; O.olay('art', [k.by, 'Hayalet avı +1', '#8a63dc'], true); });
  };
  m.kur = function (O) { this.hy = []; this.hyV = []; this.hyG = []; this.hyU = null; this.hyK = []; this.hyN = []; if (eski.kur) eski.kur.call(this, O); };
  m.hakem = function (O, dt) {
    if (eski.hakem) eski.hakem.call(this, O, dt);
    if (O.bitti) { this.hyAv(O); return; } dt = dt || 1 / 60;
    const t = O.t, canli = O.oy.filter(p => p.canli); if (!canli.length) return;
    for (const p of O.oy) {
      if (p.canli) continue; const i = p.i; let g = this.hy[i];
      if (!g) { g = this.hy[i] = { x: 0, z: 0, bek: t + 2, yay: 0 }; O.olay('yaz', [i, 'Hayaletsin! WASD ile nişan, tık ile sars', '#8a63dc'], true); }
      let at = false;
      if (p.bot) { if (t > g.bek + 1.5) { const q = canli[Math.floor(O.sans() * canli.length)]; g.x = q.p.x + (O.sans() - .5) * 2.2; g.z = q.p.z + (O.sans() - .5) * 2.2; at = true; } }
      else { g.x = PK.kis(g.x + p.gir.x * dt * 10, -16, 16); g.z = PK.kis(g.z + p.gir.z * dt * 10, -16, 16); at = !!p.gir.it && t > g.bek; }
      const y = canli.reduce((a, q) => a + q.p.y, 0) / canli.length;
      this.hyAv(O);
      if (at && this.hyV.length < 2) { g.bek = t + 6; this.hyV.push({ x: g.x, z: g.z, y, t: t + .9, by: i }); O.olay('hyA', [+g.x.toFixed(2), +g.z.toFixed(2), +y.toFixed(2)], true); }
      if (!p.bot && t > g.yay) { g.yay = t + .08; O.olay('hyP', [i, +g.x.toFixed(1), +g.z.toFixed(1), +y.toFixed(1)], true); }
    }
    this.hyV = this.hyV.filter(v => {
      if (t < v.t) return true;
      O.olay('hyB', [+v.x.toFixed(2), +v.z.toFixed(2), +v.y.toFixed(2)], true);
      for (const p of canli) { const dx = p.p.x - v.x, dz = p.p.z - v.z, d = Math.hypot(dx, dz); if (d < 1.6 && Math.abs(p.p.y - v.y) < 2) { O.darbe(p, dx / (d || 1) * 6, 4.5, dz / (d || 1) * 6, 1, .4); this.hyK[p.i] = { by: v.by, t }; } }
      return false;
    });
  };
  m.olay = function (O, ad, d) {
    if (ad === 'hyP' || ad === 'hyA' || ad === 'hyB') {
      if (!O.sahne) return;
      const halka = (renk, r, k) => { const h = new T.Mesh(new T.TorusGeometry(r, k, 8, 40), new T.MeshBasicMaterial({ color: PK.C(renk), transparent: true, opacity: .85 })); h.rotation.x = PI / 2; O.sahne.add(h); return h; };
      if (ad === 'hyP') { let h = this.hyG[d[0]]; if (!h) h = this.hyG[d[0]] = halka('#c9a8ff', .9, .07); h.position.set(d[1], d[3] - .6, d[2]); }
      if (ad === 'hyA') { (this.hyU || (this.hyU = [])).push({ h: halka('#ff5f7a', 1.6, .09), t: O.t }); this.hyU[this.hyU.length - 1].h.position.set(d[0], d[2] - .65, d[1]); PK.ses('uyari', .25); }
      if (ad === 'hyB') { O.efekt.sac(d[0], d[2], d[1], 22, ['#c9a8ff', '#ffffff', '#8a63dc'], 1.3); PK.ses('carp', .6); O.sarsil(.12); }
      return;
    }
    if (eski.olay) eski.olay.call(this, O, ad, d);
  };
  m.kare = function (O, dt) {
    if (eski.kare) eski.kare.call(this, O, dt);
    if (!this.hyU) return;
    this.hyU = this.hyU.filter(u => { const s = O.t - u.t; if (s > .95 || s < 0) { if (u.h.parent) u.h.parent.remove(u.h); return false; } u.h.scale.setScalar(.35 + .65 * Math.min(1, s / .9)); return true; });
  };
}
for (const id of ['koltuk', 'pence', 'patlar', 'buz', 'yanki', 'bomba']) if (PK.OYUN[id]) PK.OYUN[id].azRaund = 3;
for (const id of ['toprak', 'neon', 'hamle', 'obur', 'ejder', 'yanki', 'kasa', 'icsaat']) if (PK.OYUN[id]) PK.OYUN[id].taze = true;
PK.ekTemizle = () => perdeYap(false);
/* kısa süren oyunlar üç raunt oynanır */
for (const id of ['saat', 'tren', 'buzul']) if (PK.OYUN[id]) PK.OYUN[id].raund = 3;
/* turu uzun olanlar 3 rauntta 4-6 dakika sürüyordu */
for (const id of ['kol', 'bomba', 'hafiza', 'halat', 'kaydirak', 'kapi', 'kamyon', 'sal']) if (PK.OYUN[id]) PK.OYUN[id].raund = 2;
})(typeof window !== 'undefined' ? window : globalThis);
