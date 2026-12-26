/* ISLAK PARKUR 2: beş harita, yeni engeller, eşya kavgası ve finalde Taç Halkası. oyun-parkur.js'ten sonra yüklenir. */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, E = PK.eul, kis = PK.kis, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;
const P = PK.parkur, { PA, sek, ileri } = P, M = PK.OYUN.parkur, BY = '#fff8ef';
const mod = (a, b) => ((a % b) + b) % b, qq = new T.Quaternion();
let R4 = ['#ff4a4f', '#ffc42e', '#17bfc6', '#2f7df0'];
const kutu = (p, w, h, l, x, ust, l0, renk, o) => p.kutu([w, h, l], renk, Object.assign({ p: [x, ust - h / 2, -l0], r: Math.min(.24, h * .3, w * .2) }, o || {}));
const zem = (p, w, l, x, l0, renk, z, ust) => kutu(p, w, .8, l, x, ust || 0, l0, renk, z ? { zem: z } : null);
const pad = (b, l0, l, w) => zem(b, w || 6, l, 0, l0, BY);

/* ---------- yeni engeller ---------- */
const YENI = [
 { id: 'kiris', ad: 'Dar kirişler', L: 11.4, kur(O2, s) { const b = O2.sabit(s); zem(b, .95, 4.1, -1.7, 2.1, R4[0]); zem(b, 4.4, .95, 0, 3.75, R4[1]); zem(b, .95, 4.1, 1.7, 5.4, R4[2]); zem(b, 2.7, .95, .85, 7.1, R4[1]); zem(b, .95, 4.5, 0, 9.2, R4[3]); b.bitir(); return { adim() { }, bot(O, p, l) { const x = p.p.x; let h; if (l < 3.4) h = [-1.7, l + 1.1]; else if (l < 4.3 && x < 1.4) h = [1.7, 3.75]; else if (l < 6.8) h = [1.7, l + 1.1]; else if (l < 7.6 && x > .3) h = [0, 7.1]; else h = [0, l + 1.2]; B.git(p, h[0], -(s + h[1]), .7, O); } }; } },
 { id: 'tas', ad: 'Zıplama taşları', L: 12, kur(O2, s, r) { const b = O2.sabit(s), N = []; const yan = r() < .5 ? 1 : -1; [1.3, 3.5, 5.7, 7.9, 10.1].forEach((l, i) => { const x = (i % 2 ? 1.4 : -1.4) * yan * (i === 4 ? 0 : 1), h = i % 2 ? .35 : 0; b.sil(.95, 1.4, R4[i % 4], { p: [x, h - .7, -l], r: .24 }); N.push([x, l]); if (i < 4) { b.sil(.7, 1.4, BY, { p: [-x * 1.9, -.7, -l - .2], r: .2 }); } }); b.bitir(); return { adim() { }, bot(O, p, l, g) { sek(O, p, N.concat([[0, 12.3]]), l, g, 2.9); } }; } },
 { id: 'catal', ad: 'Çatallı yol', L: 13, kur(O2, s, r) { const b = O2.sabit(s), y = r() < .5 ? 1 : -1; pad(b, .6, 1.2, 7); zem(b, 2.4, 10.6, -2.3 * y, 6.5, R4[3], { akis: [0, 2.2] }); for (const [a, z] of [[1.2, 3.8], [5, 8], [9.2, 11.8]]) zem(b, 1.3, z - a, 2.3 * y, (a + z) / 2, R4[0]); pad(b, 12.4, 1.2, 7); b.bitir(); return { adim() { }, bot(O, p, l) { const kisa = p.z.bec > .62, x = (kisa ? 2.3 : -2.3) * y; B.git(p, l > 11.6 ? 0 : x, -(s + l + 1.3), 1, O); if (kisa && p.yerde && ((l > 3.3 && l < 3.75) || (l > 7.5 && l < 7.95))) B.zip(p); } }; } },
 { id: 'tirman', ad: 'Kule ve atlayış', L: 13.4, kur(O2, s) { const b = O2.sabit(s); for (let i = 0; i < 5; i++) { const h = (i + 1) * .62; kutu(b, 5, h + .8, 1.25, 0, h, 1.2 + i * 1.2, i % 2 ? BY : R4[i % 4]); } zem(b, 5, 2, 0, 7.6, R4[1], null, 3.1); pad(b, 11.6, 3.4, 6); b.bitir(); return { adim() { }, bot(O, p, l) { ileri(O, p, l, kis(p.z.serit, -1.8, 1.8)); if (p.yerde && (l < 6.4 || (l > 8.1 && l < 8.55))) B.zip(p); } }; } },
 { id: 'buz', ad: 'Kaygan pist', L: 13, kur(O2, s, r) { const b = O2.sabit(s), E2 = []; zem(b, 7.6, 12.8, 0, 6.5, '#cdeeff', { kay: .93 }); [2.6, 4.8, 7, 9.2, 11.2].forEach((l, i) => { const x = (i % 2 ? 1 : -1) * r.ar(.6, 2.6); b.sil(.55, 1.2, R4[i % 4], { p: [x, .6, -l], r: .2, sek: .95 }); E2.push([x, l]); }); b.bitir(); return { adim() { }, bot(O, p, l) { let x = kis(p.z.serit, -2.4, 2.4); const e = E2.find(q => q[1] > l && q[1] < l + 2.2 && Math.abs(q[0] - p.p.x) < 1.1); if (e) x = kis(e[0] + (e[0] > 0 ? -1.6 : 1.6), -2.6, 2.6); ileri(O, p, l, x, .8); } }; } },
 { id: 'varil', ad: 'Yuvarlanan fıçılar', L: 12.4, kur(O2, s, r) { const b = O2.sabit(s); zem(b, 6.6, 12, 0, 6.2, R4[1]); b.bitir(); const K = [0, 1, 2].map(i => { const k = O2.kin(s), x = [-2.1, 2.1, 0][i], per = r.ar(3.8, 5), f = i * 1.1 + r(); k.sil(.6, 1.9, i % 2 ? '#a8682f' : '#8a4f24', { q: E(0, 0, PI / 2), r: .18, zem: { vur: 1 } }); if (k.y) for (const dx of [-.55, .55]) k.y.halka(.62, .06, '#4a4a52', { p: [dx, 0, 0], q: E(0, PI / 2, 0) }); k.bitir(); return [k, x, per, f]; }); const lp = (q, t) => 11.8 - mod(t + q[3], q[2]) / q[2] * 11.4; return { adim(t) { K.forEach(q=>{
   const l=lp(q,t), z=-s-l;
   // Döngü başında 11 metreyi bir fizik adımında taramak yerine fıçıyı yol başına bırak.
   if(q.once==null||l>q.once+2)q[0].b.setTranslation({x:q[1],y:.62,z},true);
   q.once=l;q[0].yer(q[1],.62,z,qq.setFromAxisAngle(new T.Vector3(1,0,0),t*6))
 }); }, bot(O, p, l) { let x = kis(p.z.serit, -2.6, 2.6); for (const q of K) { const bl = lp(q, O.t + .25); if (bl > l - .3 && bl < l + 2.6 && Math.abs(q[1] - p.p.x) < 1.5) x = q[1] > p.p.x ? q[1] - 1.8 : q[1] + 1.8; } ileri(O, p, l, kis(x, -2.9, 2.9)); } }; } },
 { id: 'sal', ad: 'Gidip gelen sallar', L: 12.6, kur(O2, s, r) { const K = [1.7, 4.4, 7.1, 9.8].map((l, i) => { const k = O2.kin(s + l), w = r.ar(.8, 1.2) * (i % 2 ? -1 : 1), f = r() * 6; kutu(k, 2.7, .7, 2.3, 0, 0, 0, i % 2 ? '#c9844a' : '#a8682f'); if (k.y) kutu(k, 2.4, .06, .3, 0, .04, 0, R4[i]); k.bitir(); return [k, l, w, f]; }); const xx = (q, t) => sin(t * q[2] + q[3]) * 1.7; return { adim(t) { K.forEach(q => q[0].yer(xx(q, t), 0, -s - q[1])); }, bot(O, p, l, g) { sek(O, p, K.map(q => [xx(q, O.t + .35), q[1]]).concat([[0, 12.9]]), l, g, 2.6); } }; } },
 { id: 'karo', ad: 'Kaybolan karolar', L: 12.2, kur(O2, s, r) { const N = [], per = r.ar(3.4, 4), G3 = [0, 1, 2].map(() => O2.kin(s)); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const g = (i + j + (r() < .5 ? 0 : 1)) % 3, x = (j - 1) * 2.3, l = 1.6 + i * 2.25; kutu(G3[g], 1.95, .55, 1.85, x, 0, l, R4[g]); N.push([x, l, g]); } G3.forEach(k => k.bitir()); const u = (g, t) => mod(t + g * per / 3, per) / per, yy = (g, t) => { const v = u(g, t); return v > .7 && v < .96 ? -3.5 : v > .62 && v <= .7 ? sin(t * 45) * .05 : 0; }; return { adim(t) { G3.forEach((k, g) => k.yer(0, yy(g, t), -s)); }, bot(O, p, l, g) { let c = N.filter(n => n[1] > l + .5); const f = c.length && c[0][1], ok = n => yy(n[2], O.t + .45) > -1 && yy(n[2], O.t + 1) > -1; c = c.filter(n => n[1] === f).sort((a, b) => Math.abs(a[0] - p.p.x) + (ok(a) ? 0 : 9) - Math.abs(b[0] - p.p.x) - (ok(b) ? 0 : 9)); if (c.length && !ok(c[0]) && p.z.bec > .4 && p.yerde) { B.dur(p); return; } sek(O, p, (c.length ? [[c[0][0], c[0][1]]] : []).concat([[p.p.x, 12.6]]), l, g, 3); } }; } },
 { id: 'dar', ad: 'Dar köprü', L: 12, kur(O2, s, r) { const b = O2.sabit(s); pad(b, .7, 1.4); zem(b, 1.9, 10, 0, 6.2, R4[2]); pad(b, 11.6, 1, 6); b.bitir(); const K = [3.4, 6.2, 9].map((l, i) => { const k = O2.kin(s + l), per = r.ar(2.4, 3.2), f = r() * 3, y = i % 2 ? 1 : -1; k.kure(.55, R4[0], { seg: 18, seg2: 12, zem: { vur: 1.25 } }); if (k.y) k.y.sil(.14, 2.2, '#d7dde2', { p: [y * 1.5, 0, 0], q: E(0, 0, PI / 2) }); k.bitir(); return [k, l, per, f, y]; }); const xx = (q, t) => { const u = mod(t + q[3], q[2]) / q[2]; return q[4] * (2.9 - (u < .18 ? u / .18 : u < .34 ? 1 : u < .7 ? 1 - (u - .34) / .36 : 0) * 3.1); }; return { adim(t) { K.forEach(q => q[0].yer(xx(q, t), .75, -s - q[1])); }, bot(O, p, l) { const q = K.find(e => e[1] > l + .4 && e[1] < l + 1.5); if (q && p.z.bec > .35 && Math.abs(xx(q, O.t + .35)) < 1.3) B.dur(p); else B.git(p, 0, -(s + l + 1.4), .9, O); } }; } },
 { id: 'ruzgar', ad: 'Rüzgar tüneli', L: 12, kur(O2, s, r) { const b = O2.sabit(s), ilk = r() < .5 ? 1 : -1; pad(b, .6, 1.2); for (let i = 0; i < 3; i++) { const l = 2.95 + i * 3.4, y = ilk * (i % 2 ? -1 : 1); zem(b, 3.6, 3.4, 0, l, i % 2 ? BY : R4[3], { akis: [y * 2.5, 0] }); if (b.y) { b.y.sil(.75, .4, R4[0], { p: [-y * 3.4, 1.1, -l], q: E(0, 0, PI / 2) }); b.y.halka(.8, .09, BY, { p: [-y * 3.15, 1.1, -l], q: E(0, PI / 2, 0) }); b.y.sil(.1, 1.9, '#d7dde2', { p: [-y * 3.4, .1, -l] }); } } pad(b, 11.5, 1.1); b.bitir(); return { adim() { }, bot(O, p, l) { const i = Math.floor((l - 1.2) / 3.4), y = i >= 0 && i < 3 ? ilk * (i % 2 ? -1 : 1) : 0; B.git(p, -y * (.7 + p.z.bec * .7), -(s + l + 1.1), 1, O); } }; } },
 { id: 'guverte', ad: 'Sallanan güverte', L: 12.4, kur(O2, s, r) { const k = O2.kin(s + 6.2), w = r.ar(1, 1.4), a = r.ar(.2, .27), f = r() * 6; kutu(k, 6.4, .7, 11.8, 0, 0, 0, '#b9783f', { zem: { kay: .45 } }); if (k.y) for (let i = -5; i <= 5; i++) kutu(k, 6.1, .02, .07, 0, .012, i, '#8a5a30'); for (const [x, l] of [[-1.8, -2.8], [1.6, .3], [-.6, 3.1]]) kutu(k, 1.1, 1, 1.1, x, 1, l, R4[0]); k.bitir(); return { adim(t) { k.yer(0, 0, -s - 6.2, qq.setFromEuler(new T.Euler(0, 0, sin(t * w + f) * a))); }, bot(O, p, l) { ileri(O, p, l, kis(p.z.serit * .5 + sin(O.t * w + f) * 1.2, -2.4, 2.4)); if (p.yerde && Math.hypot(p.v.x, p.v.z) < 1.2) B.zip(p); } }; } }
];
PA.push(...YENI);

/* ---------- haritalar: her biri kendi engel havuzu, rengi, suyu, süsü ---------- */
const kazik = (g, x, z, r, renk) => { const h = r.ar(2.2, 4.4); g.sil(.18, h, BY, { p: [x, h / 2 - 1.2, z], seg: 8 }); g.kure(r.ar(.9, 1.6), renk, { p: [x, h - .4, z], s: [1, 1, .45], seg: 20, seg2: 14, pz: .5, f(c, a, b) { if (sin(Math.atan2(b, a) * 4 + Math.hypot(a, b) * 5) > .2) c.set('#ffffff').convertSRGBToLinear(); } }); };
const HAR = [
 { ad: 'Şişme Körfez', ortam: 'gunduz', su: ['#3fd8dc', '#1187c4'], pal: ['#ff4a4f', '#ffc42e', '#17bfc6', '#2f7df0', '#9a6bff'], ped: ['#fdf3e2', '#ffe1a6'],
   havuz: ['toplar', 'pervane', 'cift', 'yumruk', 'sarkac', 'tambur', 'piston', 'turnike', 'kapi', 'kaydirak', 'sal', 'trambolin'] },
 { ad: 'Şeker Diyarı', ortam: 'seker', su: ['#ffa9d0', '#b9468f'], pal: ['#ff5f9e', '#ffd86b', '#62d9b5', '#b48cff', '#ff9a7a'], ped: ['#fff2f7', '#ffd3e6'],
   havuz: ['trambolin', 'tas', 'karo', 'tambur', 'kaydirak', 'catal', 'kapi', 'tirman', 'piston', 'toplar', 'ruzgar'],
   sus(g, x, z, r) { kazik(g, x, z, r, r() < .5 ? '#ff5f9e' : '#b48cff'); g.halka(r.ar(1.4, 2.2), .6, r() < .5 ? '#ffd86b' : '#ff9a7a', { p: [x + 3 * Math.sign(x), -.7, z - 7], q: E(PI / 2, 0, 0), seg: 26 }); g.donel([[1.3, 0], [.8, .9], [.25, 1.7], [0, 1.9]], '#62d9b5', { p: [x - 2 * Math.sign(x), -1.1, z - 13], seg: 18 }); } },
 { ad: 'Korsan Koyu', ortam: 'kumsal', su: ['#35c6c0', '#0f5f86'], pal: ['#c9432f', '#e0a24a', '#2f8f8a', '#8a5a30', '#5a3b22'], ped: ['#d7a86a', '#c28e50'],
   havuz: ['guverte', 'sal', 'kiris', 'varil', 'sarkac', 'kopru', 'dar', 'tirman', 'egik', 'cift', 'catal'],
   sus(g, x, z, r) { g.kure(1.6, '#7a4a26', { p: [x, -.6, z], s: [1.3, .9, 3], seg: 18, seg2: 10 }); g.sil(.14, 6, '#5a3b22', { p: [x, 2.6, z], seg: 8 }); g.kutu([3, 2.2, .1], r() < .5 ? '#f3ead6' : '#2b2b33', { p: [x, 3.6, z + .2], r: .04 }); g.kutu([1.1, .6, .06], '#c9432f', { p: [x + .6, 5.4, z], r: .02 }); for (let i = 0; i < 3; i++) g.sil(.45, .9, '#a8682f', { p: [x - 3 * Math.sign(x), -.7, z - 7 - i * .9], r: .15 }); g.kaya(r.ar(1.2, 2.6), '#8d8577', { p: [x + 4 * Math.sign(x), -1, z - 12] }, r); } },
 { ad: 'Buz Kutbu', ortam: 'kutup', su: ['#8fd8ff', '#1c4f8f'], pal: ['#4aa8ff', '#9fe6ff', '#6f7dff', '#2f6fc4', '#d79cff'], ped: ['#f4fbff', '#cfeaff'],
   havuz: ['buz', 'ruzgar', 'tambur', 'egik', 'kiris', 'tas', 'kopru', 'pervane', 'guverte', 'yumruk', 'karo'],
   sus(g, x, z, r) { g.kaya(r.ar(2.4, 4.6), '#eaf8ff', { p: [x, -1, z], s: [1.2, r.ar(.8, 1.5), 1] }, r); g.kaya(r.ar(1, 2), '#9fd4f5', { p: [x - 3.4 * Math.sign(x), -1.1, z - 8] }, r); g.kure(.8, '#22314a', { p: [x + Math.sign(x), 2, z - 2], s: [.8, 1.2, .8] }); g.kure(.6, BY, { p: [x + Math.sign(x), 1.9, z - 1.55], s: [.75, 1.1, .5] }); g.kure(.45, '#22314a', { p: [x + Math.sign(x), 3.1, z - 2] }); g.kure(.14, '#ffb52e', { p: [x + Math.sign(x), 3.05, z - 1.55], s: [1, .7, 1.6] }); } },
 { ad: 'Lav Vadisi', ortam: 'aksam', su: ['#ffa024', '#c4280a'], pal: ['#ff5a2a', '#ffb52e', '#7a4b63', '#4a3a48', '#c0392b'], ped: ['#8b7266', '#6f574e'],
   havuz: ['karo', 'tas', 'piston', 'varil', 'dar', 'cift', 'bant', 'sarkac', 'kiris', 'turnike', 'tirman'],
   sus(g, x, z, r) { const h = r.ar(5, 10); g.donel([[h * .7, -1.2], [h * .42, h * .45], [h * .16, h], [0, h - .7]], '#4a3a48', { p: [x + 3 * Math.sign(x), 0, z], seg: 14 }); g.kure(h * .17, '#ff7a1e', { p: [x + 3 * Math.sign(x), h - .45, z], s: [1, .4, 1] }); for (let i = 0; i < 3; i++) g.kaya(r.ar(.7, 1.8), '#5b4651', { p: [x - 4 * Math.sign(x) + r.ar(-2, 2), -1, z - 6 - i * 4] }, r); } }
];
const anah = 'bv_parkur_harita';
M.haritaSay = HAR.length; P.HAR = HAR;
M.ortamSec = t => HAR[(t >>> 0) % HAR.length].ortam;
/* aynı harita üst üste gelmesin */
P.tohum = t => { let son = -1; try { son = +(localStorage.getItem(anah) ?? -1); } catch (e) { } if (t % HAR.length === son) t++; try { localStorage.setItem(anah, t % HAR.length); } catch (e) { } return t; };
P.harita = O => { const H = HAR[((O.tohum || 0) >>> 0) % HAR.length]; P.renk(H.pal); R4 = H.pal; return H; };
P.secim = (H, r) => r.kar(H.havuz.map(id => PA.find(q => q.id === id))).slice(0, 9);

/* ---------- eşyalar ve taç ---------- */
const ESYA = { balon: ['Su balonu', '#2389d8'], domates: ['Domates', '#e2301f'], muz: ['Muz kabuğu', '#ffd83a'], turbo: ['Turbo', '#3ae07a'], takas: ['Yer değiştir', '#b48cff'], simsek: ['Şimşek', '#ffe14a'], bomba: ['Hava bombası', '#5ad1ff'] };
const TACS = 3.5;
const eski = { kur: M.kur, adim: M.adim, hakem: M.hakem, olay: M.olay, kare: M.kare, hudKur: M.hudKur, hudKare: M.hudKare };
const adi = (O, i) => i === O.ben ? 'Sen' : O.kadro ? O.kadro[i].ad : 'Rakip';
const rakip = (O,p,q) => q !== p && q.canli && !q.gizli && !q.bitis && q.durum !== D.BEKLE && (!O.takimli || p.takim !== q.takim);
const ilerde = (O, p) => O.oy.filter(q => rakip(O,p,q) && q.p.z < p.p.z - .5).sort((a, b) => b.p.z - a.p.z);
Object.assign(M, {
  sure: 200,
  tuslar: [['WASD', 'Hareket'], ['Shift', 'Koş'], ['Boşluk', 'Zıpla'], ['C', 'Eğil'], ['Sol tık / E', 'İt · eşya kullan'], ['Q', 'Tut · bırakınca fırlat'], ['V', 'Kamera']],
  kur(O) {
    const n = O.oy.length || O.n || 8; this.es = []; this.hzl = []; this.tac = Array(8).fill(0); this.muz = []; this.mr = []; this.kk = []; this.durdu = false; this.muzG = []; this.dmG = []; this.esT = []; this.n2 = n;
    eski.kur.call(this, O);
    const lc = this.bit + 3; this.halka = [0, this.bitY, -lc];
    if (O.sahne) {
      const ekle = (geo, renk, o) => { const q = new T.Mesh(geo, new T.MeshStandardMaterial(Object.assign({ color: PK.C(renk), roughness: .35 }, o || {}))); q.castShadow = true; O.sahne.add(q); return q; };
      const kg = new T.BoxGeometry(.7, .7, .7); this.kutuG = this.kutuYer.map((q, i) => { const g = ekle(kg, PK.RENK[i % 8], { transparent: true, opacity: .85, emissive: 0x333333 }); g.position.set(q[0], .8, q[1]); return g; });
      const mg = new T.TorusGeometry(.3, .12, 6, 14, PI * 1.5); this.muzM = Array.from({ length: 10 }, () => { const q = ekle(mg, '#ffd83a'); q.rotation.x = PI / 2; q.visible = false; return q; });
      const dg = new T.SphereGeometry(.3, 12, 8); this.dmM = Array.from({ length: 10 }, () => { const q = ekle(dg, '#e2301f'); q.visible = false; return q; });
      if (!this.final.tac) return;
      const h = ekle(new T.TorusGeometry(2.4, .14, 10, 48), '#ffd451', { emissive: 0x775500 }); h.rotation.x = PI / 2; h.position.set(0, this.bitY + .1, -lc); this.halkaM = h;
      const tc = ekle(new T.CylinderGeometry(.55, .45, .5, 6, 1, true), '#ffd451', { emissive: 0x664400, metalness: .6, side: T.DoubleSide }); tc.position.set(0, this.bitY + 2.6, -lc); this.tacM = tc;
    }
  },
  ver(O, p, k) {
    const sira = 1 + O.oy.filter(q => q !== p && q.p.z < p.p.z).length, geri = O.oy.length < 2 ? 0 : (sira - 1) / (O.oy.length - 1);
    const L = geri < .34 ? ['muz', 'muz', 'domates', 'domates', 'turbo'] : geri < .67 ? ['domates', 'muz', 'turbo', 'bomba', 'takas'] : ['turbo', 'takas', 'simsek', 'bomba', 'domates'];
    const esya = L[Math.floor(O.sans() * L.length)]; O.olay('es', [p.i, this.har.etaplar && esya === 'takas' ? 'turbo' : esya, k], true);
  },
  hizla(O, i, k, sn) { O.olay('hz', [i, k, +(O.t + sn).toFixed(2)], true); },
  vurY(O, q, x, y, z) { if (q.durum === D.BEKLE || q.kor2 > O.t || q.koru > O.t) return; q.kor2 = O.t + 1.2; O.darbe(q, x, y, z, 2, .7); },
  kullan(O, p) {
    const e = this.es[p.i]; if (!e || !O.host || p.gizli || O.t < (this.esT[p.i] || 0)) return !!e;
    O.olay('es', [p.i, null, -1], true); O.olay('kl', [p.i, e], true);
    if (e === 'turbo') this.hizla(O, p.i, 1.5, 3.5);
    else if (e === 'muz') this.muz.push({ i: p.i, x: p.p.x - sin(p.yaw) * 1.1, y: p.p.y - .85, z: p.p.z - cos(p.yaw) * 1.1, t: O.t });
    else if (e === 'bomba') { for (const q of O.oy) if (rakip(O,p,q)) { const dx = q.p.x - p.p.x, dz = q.p.z - p.p.z, d = Math.hypot(dx, dz, q.p.y - p.p.y) || 1; if (d < 5.5) this.vurY(O, q, dx / d * 8, 5, dz / d * 8); } }
    else if (e === 'simsek') { for (const q of ilerde(O, p)) { this.hizla(O, q.i, .55, 3); this.vurY(O, q, 0, 3.5, 2.5); } }
    else if (e === 'takas') { const q = ilerde(O, p)[0]; if (!q) this.hizla(O, p.i, 1.5, 3); else { const a = [p.p.x, p.p.y - .9, p.p.z], b = [q.p.x, q.p.y - .9, q.p.z]; O.isinla(p, b[0], b[1] + .15, b[2], PI); O.isinla(q, a[0], a[1] + .15, a[2], PI); p.koru = q.koru = O.t + .8; O.olay('yaz', [q.i, adi(O, p.i) + ' yerini aldı!', '#b48cff']); } }
    else { let h = ilerde(O, p).find(q => p.p.distanceTo(q.p) < 18); if (!h) { let ed = 12; for (const q of O.oy) if (rakip(O,p,q)) { const d = p.p.distanceTo(q.p); if (d < ed) { ed = d; h = q; } } } const v = h ? h.p : { x: p.p.x + sin(p.yaw) * 8, y: p.p.y, z: p.p.z + cos(p.yaw) * 8 }, u = kis(p.p.distanceTo(v) / 15, .2, .9); this.mr.push({ i: p.i, x: p.p.x, y: p.p.y + .6, z: p.p.z, vx: (v.x - p.p.x) / u, vy: (v.y - p.p.y - .6) / u + 5 * u, vz: (v.z - p.p.z) / u, o: 0 }); }
    return true;
  },
  itNesne(O, p) { return this.es[p.i] ? this.kullan(O, p) : false; },
  vurus(O, p) { if (this.es[p.i]) this.kullan(O, p); },
  adim(O) {
    eski.adim.call(this, O);
    for (const p of O.oy) { const h = this.hzl[p.i]; p.hzm = h && h[1] > O.t ? h[0] : 1; if (!p.bot && !this.durdu) p.hizK = p.hzm; }
  },
  hakem(O, dt) {
    const t = O.t; dt = dt || 1 / 60;
    for (const p of O.oy) {
      if (p.gizli || p.bitis) continue;
      if (!this.es[p.i]) this.kutuYer.forEach((q, k) => { if (!this.es[p.i] && !(this.kk[k] > t) && Math.abs(p.p.x - q[0]) < .93 && Math.abs(p.p.z - q[1]) < .8 && p.p.y < 2.4) { this.kk[k] = t + 5; this.esT[p.i] = t + .4; this.ver(O, p, k); this.es[p.i] = this.es[p.i] || 'turbo'; } });
      for (const m of this.muz) if (!m.bitti && (m.i===p.i ? t-m.t>1.2 : rakip(O,O.oy[m.i],p)) && Math.hypot(p.p.x - m.x, p.p.z - m.z) < .65 && Math.abs(p.p.y - .9 - m.y) < .7) { m.bitti = 1; this.vurY(O, p, p.v.x * .9 + (O.sans() - .5) * 3, 4, p.v.z * .9); O.olay('yaz', [p.i, 'Muza bastın!', '#e0a200']); }
    }
    this.muz = this.muz.filter(m => !m.bitti && t - m.t < 20).slice(-10);
    this.mr = this.mr.filter(y => { y.o += dt; y.vy -= 10 * dt; y.x += y.vx * dt; y.y += y.vy * dt; y.z += y.vz * dt; for (const q of O.oy) if (rakip(O,O.oy[y.i],q) && !(q.kor2>t || q.koru>t) && Math.hypot(q.p.x - y.x, q.p.y - y.y, q.p.z - y.z) < .9) { const L = Math.hypot(y.vx, y.vz) || 1; this.vurY(O, q, y.vx / L * 6, 3.5, y.vz / L * 6); this.hizla(O, q.i, .65, 2); O.olay('sp', [q.i, +y.x.toFixed(2), +y.y.toFixed(2), +y.z.toFixed(2)], true); return false; } return y.o < 1.8; });
    if ((this.yt = (this.yt || 0) + dt) > .07) { this.yt = 0; O.olay('cz', [this.muz.map(m => [+m.x.toFixed(2), +m.y.toFixed(2), +m.z.toFixed(2)]), this.mr.map(y => [+y.x.toFixed(2), +y.y.toFixed(2), +y.z.toFixed(2)]), this.tac.map(v => +v.toFixed(1))]); }
    eski.hakem.call(this, O, dt);
  },
  /* taç halkasında yeterince kalan bitirir; halkada yalnızsan çok daha hızlı dolar */
  icinde(p) { return !p.gizli && p.p.y > this.bitY + .4 && p.p.y < this.bitY + 2.6 && Math.hypot(p.p.x - this.halka[0], p.p.z - this.halka[2]) < 2.4; },
  tacBitti(O, p) { if (p.bitis || !this.icinde(p) || p.durum === D.BAYGIN) return false; const kalabalik = O.oy.some(q => q !== p && !q.bitis && this.icinde(q)); this.tac[p.i] += (1 / 60) * (kalabalik ? .5 : 1) * (O.t > 120 ? 2.5 : 1); return this.tac[p.i] >= TACS; },
  tacBot(O, p, dt) {
    const h = this.halka, a = p.i * 1.7 + O.t * .6; p.hizK = p.z.hs * (p.hzm || 1); B.git(p, h[0] + sin(a) * .9, h[2] + cos(a) * .9, 1, O);
    const o = B.yakin(O, p); if (o && !o.bitis && this.icinde(o) && Math.hypot(o.p.x - p.p.x, o.p.z - p.p.z) < 1.6 && O.sans() < dt * (1 + p.z.bec * 2)) { p.yaw = Math.atan2(o.p.x - p.p.x, o.p.z - p.p.z); B.it(p); }
  },
  olay(O, ad, d) {
    if (ad === 'es') { this.es[d[0]] = d[1]; if (d[2] >= 0) { this.kk[d[2]] = O.t + 5; if (O.sahne && d[0] === O.ben) { PK.ses('puan', .8); PK.UI.yazi(ESYA[d[1]][0] + ' · E', -1, ESYA[d[1]][1]); } } return; }
    if (ad === 'hz') { this.hzl[d[0]] = [d[1], d[2]]; return; }
    if (ad === 'cz') { this.muzG = d[0]; this.dmG = d[1]; if (!O.host) this.tac = d[2].slice(); return; }
    if (ad === 'kl') { if (O.sahne) { PK.ses(d[1] === 'simsek' || d[1] === 'bomba' ? 'uyari' : 'vur', .5); const R = O.oy[d[0]].R; if (R) O.efekt.sac(R.x, R.y + .5, R.z, d[1] === 'bomba' ? 40 : 14, [ESYA[d[1]][1], '#ffffff'], d[1] === 'bomba' ? 2 : .8); if (d[0] !== O.ben && (d[1] === 'simsek' || d[1] === 'takas')) PK.UI.yazi(adi(O, d[0]) + ': ' + ESYA[d[1]][0] + '!', -1, ESYA[d[1]][1]); } return; }
    if (ad === 'sp') { if (O.sahne) { PK.ses('vur', .6); O.efekt.sac(d[1], d[2], d[3], 16, ['#e2301f', '#ff6b57'], .9); } return; }
    if (ad === 'duduk') this.durdu = true;
    eski.olay.call(this, O, ad, d);
  },
  kare(O, dt) {
    eski.kare.call(this, O, dt); if (!this.kutuG) return;
    if (!this.har.hud && !this.adGoster && O.t > .3) { this.adGoster = true; const H = HAR[((O.tohum || 0) >>> 0) % HAR.length]; PK.UI.yazi(H.ad, -1, H.pal[1]); }
    this.kutuG.forEach((g, k) => { g.visible = !(this.kk[k] > O.t); g.rotation.set(O.t, O.t * 1.3 + k, 0); });
    this.muzM.forEach((q, k) => { const m = this.muzG[k]; q.visible = !!m; if (m) q.position.set(m[0], m[1] + .1, m[2]); });
    this.dmM.forEach((q, k) => { const m = this.dmG[k]; q.visible = !!m; if (m) q.position.set(m[0], m[1], m[2]); });
    if (!this.final.tac) return;
    this.tacM.rotation.y = O.t * 2; this.tacM.position.y = this.bitY + 2.6 + sin(O.t * 3) * .15;
  },
  hudKur(h, S, el) { eski.hudKur.call(this, h, S, el); const y = this.h_; y.esya = el('div', 'yesya', '', h); },
  hudKare(O) {
    eski.hudKare.call(this, O); const y = Object.getPrototypeOf(O.mod).h_ || O.mod.h_, m = O.mod; if (!y || !y.esya) return; const i = O.ben, e = O.oy[i].bitis ? null : m.es[i], tc = m.tac[i] || 0;
    const yazi = tc > 0 && !O.oy[i].bitis ? 'TAÇ %' + Math.min(100, Math.round(tc / TACS * 100)) : e ? ESYA[e][0] + ' · E' : '';
    if (y.esya.textContent !== yazi) { y.esya.textContent = yazi; y.esya.style.background = tc > 0 ? '#e0a200' : e ? ESYA[e][1] : ''; y.esya.classList.toggle('var', !!yazi); }
  }
});
const Q = () => PK.ciz;
M.kurallar = [M.kurallar[0], M.kurallar[1],
  { b: 'Kutuları kap, rakibi yavaşlat', y: 'E ile eşya kullan. Q ile tut, bırakınca fırlat. Balona karşı son anda C.', ciz(c, w, h, t) { const q = Q(), y = h * .7; ['#e2301f', '#ffd83a', '#b48cff'].forEach((r, i) => { const x = w * (.25 + i * .25); c.save(); c.translate(x, y - 40 + sin(t * 3 + i) * 7); c.rotate(sin(t * 2 + i) * .3); q.k(c, -20, -20, 40, 40, 9, r); c.restore(); }); q.ayi(c, w * .5, y + 6, .9, '#3aa0ff', 'sevin', t); } },
  { b: 'Sonda Taç Halkası', y: 'Tepeye çıkmak yetmez: halkada kal, tacı doldur. Rakipleri dışarı it.', ciz(c, w, h, t) { const q = Q(), y = h * .72; q.k(c, w * .16, y, w * .68, 20, 9, '#ffd451'); q.k(c, w * .16, y - 82, w * .68 * q.don(t, 2.6), 12, 6, '#e0a200'); q.ayi(c, w * .45, y - 10, .95, '#4cc970', 'sevin', t); q.ayi(c, w * .68 + sin(t * 4) * 10, y - 10, .85, '#ff6b57', 'kos', t); } }];
M.ad = 'Islak Parkur'; M.alt = 'Beş harita, eşya kavgası, sonda Taç Halkası';
})(typeof window !== 'undefined' ? window : globalThis);
