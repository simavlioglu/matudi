/* Saklan · kurallar: dünya, yürüme, görüş, yol, botlar, el akışı. Çizim yok; Node'da da çalışır. */
(function (G) {
'use strict';
const SK = G.SK, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const kis = SK.kis = (v, a, b) => v < a ? a : v > b ? b : v, lerp = SK.lerp = (a, b, t) => a + (b - a) * t;
const aci = SK.aci = a => { a = (a + Math.PI) % TAU; return a < 0 ? a + Math.PI : a - Math.PI; };
SK.zar = s => { s = (s >>> 0) || 1; const f = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.ar = (a, b) => a + (b - a) * f(); f.sec = a => a[Math.floor(f() * a.length)]; f.kar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }; return f; };
const A = SK.A = { ADIM: .38, BOY: 1.58, HIZ: 4.9, EBE: 5.35, EGIK: 2.3, ESYA: 3.9, G: 21, SAKLA: 20, ARA: 140, DON: 2, HAK: 10, VUR: .6, MEN: 3.6, ALMEN: 3.7, DONUS: 3 };
const T = i => { const t = SK.TUR[SK.TURL[i]]; return { ad: t[0], r: t[1], h: t[2] }; }; SK.tip = T;
const ybn = (o, x, z) => { const c = cos(o.rot), s = sin(o.rot); return [o.x + x * c + z * s, o.z - x * s + z * c]; }; SK.yerelden = ybn;

/* ================= dünya ================= */
class Dunya {
  constructor(ad, esya) {
    const h = this.h = SK.HARITA[ad]; this.ad = ad; this.W = h.W; this.D = h.D; this.H = h.H; this.kutu = []; this.dolap = []; this.perde = []; this.yz = []; this.daire = [];
    h.mob.forEach((m, k) => {
      m.kol(m).forEach(q => { const [x, z] = ybn(m, q[0], q[1]); this.kutu.push({ x, z, hw: q[2] / 2, hd: q[3] / 2, a: m.rot + (q[7] || 0), y0: q[4], y1: q[5], g: q[6], k }); });
      if (m.t === 'dolap') this.dolap.push({ x: m.x, z: m.z, rot: m.rot, w: m.w, d: m.d, h: m.h, k, on: ybn(m, 0, m.d / 2 + .6) });
      if (m.t === 'perde') this.perde.push({ x: m.x, z: m.z, rot: m.rot, hw: m.w / 2, h: m.h || 4.4, k });
      if (m.yz) m.yz(m).forEach(q => { const t = h.yz[q[0]]; if (!t) return; const [x, z] = ybn(m, q[1], q[2]); this.yz.push({ s: q[0], x, z, rot: m.rot, hw: q[3] / 2, hd: q[4] / 2, y: q[5], tur: t[0], ar: t[1] }); });
    });
    this.kutu.forEach(b => { b.c = cos(b.a); b.s = sin(b.a); b.R = Math.hypot(b.hw, b.hd); });
    h.yer.forEach(q => this.yz.push({ s: q[0], x: q[1], z: q[2], rot: 0, hw: q[3] / 2, hd: q[4] / 2, y: q[7] || 0, tur: q[5], n: q[6], yer: 1 }));
    this.gor_ = this.kutu.filter(b => b.g); this.esyaKoy(esya || []);
  }
  esyaKoy(L) { this.esya = L; this.daire = L.map((e, i) => { const t = T(e[0]); return { x: e[1], y0: e[2], z: e[3], r: t.r * .86, y1: e[2] + t.h, i }; }); }
  /* eşyaları yerleştir: aynı tohum aynı düzen; [tür, x, y, z, dönüş] */
  yerlestir(tohum) {
    const r = SK.zar(tohum), L = [], bos = (x, y, z, R) => { for (const e of L) if (Math.abs(e[2] - y) < 1 && Math.hypot(e[1] - x, e[3] - z) < R + T(e[0]).r + .06) return false; return true; };
    const koy = (ad, x, y, z, a) => { L.push([SK.TURN[ad], +x.toFixed(2), +y.toFixed(2), +z.toFixed(2), +a.toFixed(2)]); };
    for (const s of this.yz) {
      if (s.yer) { for (let n = 0; n < Math.ceil(s.n * .65); n++) for (let k = 0; k < 14; k++) { const ad = r.sec(s.tur), R = SK.TUR[ad][1], x = s.x + r.ar(-1, 1) * s.hw, z = s.z + r.ar(-1, 1) * s.hd; if (!bos(x, s.y, z, R) || !this.serbest(x, z, R * .9, s.y + .02, s.y + SK.TUR[ad][2])) continue; koy(ad, x, s.y, z, r() < .6 ? r.ar(-.35, .35) : r.ar(-3, 3)); break; } continue; }
      const iki = s.hd > .62 ? 2 : 1, n = Math.max(1, Math.floor(s.hw * 2 / s.ar)); let once = '';
      for (let i = 0; i < n; i++) for (let j = 0; j < iki; j++) { if (n > 1 && r() < .38) continue; let ad = r.sec(s.tur); if (ad === once) ad = r.sec(s.tur); once = ad; const R = SK.TUR[ad][1], u = ((i + .5) / n * 2 - 1) * s.hw + r.ar(-.12, .12), v = iki > 1 ? (j ? .5 : -.5) * s.hd + r.ar(-.1, .1) : r.ar(-.3, .3) * s.hd, [x, z] = ybn(s, u, v); if (bos(x, s.y, z, R * .8)) koy(ad, x, s.y, z, s.rot + (r() < .75 ? r.ar(-.2, .2) : r.ar(-.8, .8))); }
    }
    const hep = [...new Set(this.h.yer.flatMap(q => q[5]))]; let ek = Math.ceil(this.h.ekle / 2); for (let k = 0; k < 900 && (ek > 0 || L.length < 30); k++) { const ad = r.sec(hep), R = SK.TUR[ad][1], x = r.ar(-1, 1) * (this.W / 2 - .7), z = r.ar(-1, 1) * (this.D / 2 - .7); if (!this.serbest(x, z, R + .05, .02, 1.2) || this.serbest(x, z, R + .7, .02, 1.2) && Math.abs(x) < this.W / 2 - 1.3 && Math.abs(z) < this.D / 2 - 1.3 || !bos(x, 0, z, R + .5) || this.dolap.some(d => Math.hypot(d.on[0] - x, d.on[1] - z) < 1.3) || this.perde.some(d => Math.hypot(d.x - x, d.z - z) < 1.2)) continue; koy(ad, x, 0, z, r.ar(-.4, .4)); ek--; }
    return L;
  }
  serbest(x, z, r, y0, y1) { if (Math.abs(x) > this.W / 2 - r || Math.abs(z) > this.D / 2 - r) return false; for (const b of this.kutu) { if (b.y1 <= y0 || b.y0 >= y1) continue; const dx = x - b.x, dz = z - b.z; if (dx * dx + dz * dz > (b.R + r) * (b.R + r)) continue; const lx = Math.abs(dx * b.c - dz * b.s) - b.hw, lz = Math.abs(dx * b.s + dz * b.c) - b.hd; if (lx < r && lz < r && (lx < 0 || lz < 0 || lx * lx + lz * lz < r * r)) return false; } return true; }
  /* görüş çizgisi açık mı */
  gorur(ax, ay, az, bx, by, bz, perdesiz) {
    const kes = (b, y0, y1, pay) => { const ox = (ax - b.x) * b.c - (az - b.z) * b.s, oz = (ax - b.x) * b.s + (az - b.z) * b.c, ex = (bx - b.x) * b.c - (bz - b.z) * b.s, ez = (bx - b.x) * b.s + (bz - b.z) * b.c; let t0 = 0, t1 = 1; for (const [o, e, a, c] of [[ox, ex, -b.hw + pay, b.hw - pay], [oz, ez, -b.hd + pay, b.hd - pay], [ay, by, y0, y1]]) { const d = e - o; if (Math.abs(d) < 1e-6) { if (o < a || o > c) return false; continue; } let p = (a - o) / d, q = (c - o) / d; if (p > q) [p, q] = [q, p]; if (p > t0) t0 = p; if (q < t1) t1 = q; if (t0 > t1) return false; } return true; };
    for (const b of this.gor_) if (kes(b, b.y0, b.y1, .03)) return false;
    if (!perdesiz) for (const p of this.perde) { if (Math.hypot(ax - p.x, az - p.z) < 1.5) continue; if (kes({ x: p.x, z: p.z, hw: p.hw, hd: .1, c: cos(p.rot), s: sin(p.rot) }, 0, p.h, 0)) return false; } return true;
  }
  /* kameranın takılacağı ilk engel: 0..1 */
  isin(ax, ay, az, bx, by, bz) { let en = 1; const kes = (o, e, a, c, S) => { const d = e - o; if (Math.abs(d) < 1e-6) return o >= a && o <= c; let p = (a - o) / d, q = (c - o) / d; if (p > q) [p, q] = [q, p]; if (p > S[0]) S[0] = p; if (q < S[1]) S[1] = q; return S[0] <= S[1]; }; const E = .22; for (const b of this.gor_) { const S = [-1e9, 1e9]; const ox = (ax - b.x) * b.c - (az - b.z) * b.s, oz = (ax - b.x) * b.s + (az - b.z) * b.c, ex = (bx - b.x) * b.c - (bz - b.z) * b.s, ez = (bx - b.x) * b.s + (bz - b.z) * b.c; if (kes(ox, ex, -b.hw - E, b.hw + E, S) && kes(oz, ez, -b.hd - E, b.hd + E, S) && kes(ay, by, b.y0 - E, b.y1 + E, S) && S[0] > 0 && S[0] < en) en = S[0]; } const w = this.W / 2 - .3, d = this.D / 2 - .3; for (const [o, e, l] of [[ax, bx, w], [az, bz, d]]) if (Math.abs(e) > l) en = Math.min(en, Math.max(0, (Math.sign(e) * l - o) / (e - o))); if (by > this.H - .35) en = Math.min(en, (this.H - .35 - ay) / (by - ay)); if (by < .15) en = Math.min(en, (ay - .15) / (ay - by)); return en; }

  /* ---- yol ağı ---- */
  agKur() {
    if (this.ag) return this.ag; const N = .4, w = Math.floor(this.W / N), d = Math.floor(this.D / N), C = new Uint8Array(w * d), Y = new Float32Array(w * d), R = .4;
    for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) { const [x, z] = [(i + .5) * N - this.W / 2, (j + .5) * N - this.D / 2]; let y = 0; for (const b of this.kutu) if (b.y1 <= A.ADIM && b.y1 > y) { const dx = x - b.x, dz = z - b.z; if (Math.abs(dx * b.c - dz * b.s) < b.hw && Math.abs(dx * b.s + dz * b.c) < b.hd) y = b.y1; } Y[j * w + i] = y; if (!this.serbest(x, z, R, y + A.ADIM + .02, y + 1.05)) continue; let v = this.serbest(x, z, R, y + A.ADIM + .02, y + 1.7) ? 1 : 2; for (const e of this.daire) if (e.y0 < .5 && e.y1 - e.y0 > .3 && Math.hypot(e.x - x, e.z - z) < e.r + .3) { v = 0; break; } C[j * w + i] = v; }
    /* yalnız en büyük bağlı bölge */
    const K = new Int32Array(w * d).fill(-1); let en = 0, enN = 0, k = 0; for (let s = 0; s < C.length; s++) { if (!C[s] || K[s] >= 0) continue; const q = [s]; K[s] = k; for (let h = 0; h < q.length; h++) { const c = q[h], i = c % w; for (const n of [i ? c - 1 : -1, i < w - 1 ? c + 1 : -1, c - w, c + w]) if (n >= 0 && n < C.length && C[n] && K[n] < 0) { K[n] = k; q.push(n); } } if (q.length > enN) { enN = q.length; en = k; } k++; } const acik = []; for (let i = 0; i < C.length; i++) { if (K[i] !== en) C[i] = 0; else acik.push(i); }
    return this.ag = { N, w, d, C, Y, acik, n: acik.length };
  }
  hc(x, z) { const g = this.agKur(), i = kis(Math.floor((x + this.W / 2) / g.N), 0, g.w - 1), j = kis(Math.floor((z + this.D / 2) / g.N), 0, g.d - 1); return j * g.w + i; }
  hx(c) { const g = this.agKur(); return [(c % g.w + .5) * g.N - this.W / 2, (Math.floor(c / g.w) + .5) * g.N - this.D / 2]; }
  yakinHc(x, z) { const g = this.agKur(), c = this.hc(x, z); if (g.C[c]) return c; let e = -1, em = 1e9; for (const a of g.acik) { const [ax, az] = this.hx(a), m = (ax - x) * (ax - x) + (az - z) * (az - z); if (m < em) { em = m; e = a; } } return e; }
  yol(x, z, tx, tz) {
    const g = this.agKur(), b = this.yakinHc(x, z), s = this.yakinHc(tx, tz), w = g.w, n = w * g.d, F = new Float32Array(n).fill(1e9), O = new Int32Array(n).fill(-1), Q = [], six = s % w, sj = Math.floor(s / w), H = c => Math.hypot(c % w - six, Math.floor(c / w) - sj); F[b] = 0;
    const it = (c, f) => { let i = Q.length; Q.push([f, c]); while (i) { const p = i - 1 >> 1; if (Q[p][0] <= f) break; Q[i] = Q[p]; i = p; } Q[i] = [f, c]; }, al = () => { const r = Q[0], l = Q.pop(); if (Q.length) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= Q.length) break; if (k + 1 < Q.length && Q[k + 1][0] < Q[k][0]) k++; if (Q[k][0] >= l[0]) break; Q[i] = Q[k]; i = k; } Q[i] = l; } return r; };
    it(b, H(b)); const K = new Uint8Array(n); while (Q.length) { const c = al()[1]; if (K[c]) continue; K[c] = 1; if (c === s) break; const i = c % w, j = Math.floor(c / w); for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const a = i + di, e = j + dj; if (a < 0 || e < 0 || a >= w || e >= g.d) continue; const m = e * w + a; if (!g.C[m] || K[m]) continue; if (di && dj && (!g.C[j * w + a] || !g.C[e * w + i])) continue; const f = F[c] + (di && dj ? 1.414 : 1) * (g.C[m] === 2 ? 1.5 : 1); if (f < F[m] - 1e-4) { F[m] = f; O[m] = c; it(m, f + H(m)); } } }
    const L = []; for (let c = s; c !== b && c >= 0; c = O[c]) L.push(c); L.reverse(); const P = L.map(c => this.hx(c)); /* ip germe */ const R = []; let ux = x, uz = z, i = 0; const duz = (ax, az, bx, bz) => { const m = Math.hypot(bx - ax, bz - az), k = Math.ceil(m / .2); for (let q = 1; q < k; q++) if (!g.C[this.hc(ax + (bx - ax) * q / k, az + (bz - az) * q / k)]) return false; return true; }; while (i < P.length) { let j = i; while (j + 1 < P.length && j - i < 14 && duz(ux, uz, P[j + 1][0], P[j + 1][1])) j++; R.push(P[j]); [ux, uz] = P[j]; i = j + 1; } return R;
  }
  /* bir noktada bu tür ne kadar göze batar: 0 doğal, 1 çok garip */
  garip(tur, x, y, z) { const ad = SK.TURL[tur]; let g = y > .4 ? .75 : this.serbest(x, z, T(tur).r + .55, .02, 1.2) && Math.abs(x) < this.W / 2 - 1.1 && Math.abs(z) < this.D / 2 - 1.1 ? .72 : .42; for (const s of this.yz) { if (Math.abs(s.y - y) > .25) continue; const c = cos(s.rot), n = sin(s.rot), dx = x - s.x, dz = z - s.z; if (Math.abs(dx * c - dz * n) > s.hw + .5 || Math.abs(dx * n + dz * c) > s.hd + .5) continue; g = Math.min(g, s.tur.includes(ad) ? .06 : .4); } return g; }
}
SK.Dunya = Dunya;

/* ================= yürüme: kendi oyuncun ve botlar aynı kodu kullanır ================= */
const boyut = SK.boyut = p => { if (p.tur >= 0) { const t = T(p.tur); return [t.r * .9, t.h]; } const h = SK.HAY[p.hayvan] || SK.HAY.ayi; return [h.r, p.egik ? h.he : A.BOY]; };
SK.yuru = function (p, g, dt, D, P, hiz) {
  const H = SK.HAY[p.hayvan] || SK.HAY.ayi, [r, h] = boyut(p), es = p.tur >= 0; let v = hiz * (es ? A.ESYA / A.HIZ : p.egik ? A.EGIK / A.HIZ : 1);
  let m = Math.hypot(g.x, g.z); const k = m > 1 ? 1 / m : 1, iv = 1 - Math.exp(-dt * (p.yer ? 13 : 5)); p.vx += (g.x * k * v - p.vx) * iv; p.vz += (g.z * k * v - p.vz) * iv;
  /* eğilme: üstte engel varken kalkılmaz */
  if (!es) { if (g.egil) p.egik = 1; else if (p.egik && D.serbest(p.x, p.z, r * .8, p.y + H.he + .02, p.y + A.BOY)) p.egik = 0; } else p.egik = 0;
  if (g.zip && p.yer) { p.vy = es ? Math.min(H.zip, 7.2) : H.zip; p.yer = 0; p.ziplad = 1; }
  p.vy -= A.G * dt; if (H.suz && !es && p.vy < -3.2 && g.zipBas) p.vy = -3.2;
  let x = p.x + p.vx * dt, z = p.z + p.vz * dt, y = p.y + p.vy * dt; const adim = p.yer ? A.ADIM : .12, ust = p.y + h;
  const it = (dx, dz, d, R) => { const q = (R - d) / (d || 1); x += dx * q; z += dz * q; };
  for (let n = 0; n < 2; n++) {
    for (const b of D.kutu) { if (b.y1 <= p.y + adim || b.y0 >= p.y + h - .02) continue; const dx = x - b.x, dz = z - b.z; if (dx * dx + dz * dz > (b.R + r) * (b.R + r)) continue; const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c, qx = kis(lx, -b.hw, b.hw), qz = kis(lz, -b.hd, b.hd), ex = lx - qx, ez = lz - qz, d = Math.hypot(ex, ez); let ox = 0, oz = 0; if (d > 1e-5) { if (d >= r) continue; ox = ex / d * (r - d); oz = ez / d * (r - d); } else { const ax = b.hw - Math.abs(lx), az = b.hd - Math.abs(lz); if (ax < az) ox = Math.sign(lx || 1) * (ax + r); else oz = Math.sign(lz || 1) * (az + r); } x += ox * b.c + oz * b.s; z += -ox * b.s + oz * b.c; }
    for (const e of D.daire) { if (e.y1 <= p.y + adim || e.y0 >= p.y + h - .02) continue; const dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz), R = r + e.r; if (d < R) it(dx, dz, d, R); }
    if (P) for (const o of P) { if (o === p || o.durum !== 'oyun' || o.dolap >= 0) continue; const [ro, ho] = boyut(o); if (o.y + ho <= p.y + adim || o.y >= p.y + h) continue; const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), R = r + ro - (es || o.tur >= 0 ? .04 : .1); if (d < R) it(dx, dz, d, R); }
    x = kis(x, -D.W / 2 + r + .05, D.W / 2 - r - .05); z = kis(z, -D.D / 2 + r + .05, D.D / 2 - r - .05);
  }
  /* zemin */
  let ze = 0; const f = Math.min(.24, r * .6); for (const b of D.kutu) { if (b.y1 > p.y + adim + .01 || b.y1 <= ze) continue; const dx = x - b.x, dz = z - b.z; if (Math.abs(dx * b.c - dz * b.s) < b.hw + f && Math.abs(dx * b.s + dz * b.c) < b.hd + f) ze = b.y1; }
  for (const e of D.daire) if (e.y1 <= p.y + adim + .01 && e.y1 > ze && Math.hypot(x - e.x, z - e.z) < e.r + f * .4) ze = e.y1;
  if (P) for (const o of P) if (o !== p && o.durum === 'oyun' && o.dolap < 0) { const [ro, ho] = boyut(o), t = o.y + ho; if (t <= p.y + adim * .3 + .01 && t > ze && Math.hypot(x - o.x, z - o.z) < ro) ze = t; }
  if (p.vy > 0) for (const b of D.kutu) if (b.y0 >= ust - .03 && y + h > b.y0) { const dx = x - b.x, dz = z - b.z; if (Math.abs(dx * b.c - dz * b.s) < b.hw && Math.abs(dx * b.s + dz * b.c) < b.hd) { y = b.y0 - h; p.vy = 0; } }
  if (y <= ze || p.yer && p.vy <= 0 && p.y - ze < A.ADIM) { if (!p.yer) p.indi = -p.vy; y = ze; p.vy = 0; p.yer = 1; } else p.yer = 0;
  p.x = x; p.y = y; p.z = z;
  if (!(isFinite(p.x) && isFinite(p.y) && isFinite(p.z))) { p.x = p.z = p.y = 0; p.vx = p.vy = p.vz = 0; }
};
SK.suzul = function (p, g, dt, D) { const v = 6.5, i = 1 - Math.exp(-dt * 5); p.vx += (g.x * v - p.vx) * i; p.vz += (g.z * v - p.vz) * i; p.vy += (((g.zipBas ? 1 : 0) - (g.egil ? 1 : 0)) * 4 - p.vy) * i; p.x = kis(p.x + p.vx * dt, -D.W / 2 + .4, D.W / 2 - .4); p.z = kis(p.z + p.vz * dt, -D.D / 2 + .4, D.D / 2 - .4); p.y = kis(p.y + p.vy * dt, .3, D.H - 2); p.yer = 0; p.egik = 0; };
SK.yeniP = (b, i) => ({ i, hayvan: b.hayvan, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, egik: 0, yer: 1, tur: -1, rot: 0, kilit: 0, dolap: -1, durum: 'oyun', donuk: 0, donus: A.DONUS, isaret: 3, titretT: 0, vurT: 0, islikT: 99, hareket: 9, bulT: -1, itT: 9, bonus: 0, yakT: 0, alayT: 0 });

/* ================= oyun: yalnız kurucuda çalışır ================= */
class Oyun {
  constructor(olay) { this.olay = olay || (() => {}); this.kadro = []; this.P = []; this.faz = 'lobi'; this.kal = 0; this.mod = 'esya'; this.haritaS = 'karisik'; this.kisi = 5; this.el = 0; this.elS = 0; this.ebe = -1; this.hazir = {}; this.r = SK.zar(Date.now()); this.t = 0; }
  baslat() {
    const k = this.kadro, n = k.length; k.forEach((b, i) => { b.i = i; b.puan = 0; b.elP = []; b.buldu = 0; b.kacti = 0; b.yanlis = 0; }); this.el = 0; this.elS = Math.min(3, Math.max(2, n)); const s = this.r.kar(k.map((b, i) => i)); /* insanlar önce ebe olsun */ s.sort((a, b) => (k[a].bot ? 1 : 0) - (k[b].bot ? 1 : 0)); this.sira = s; const h = this.r.kar(SK.HSIRA); this.hSira = i => this.haritaS === 'karisik' ? h[i % 3] : this.haritaS; this.elKur(); this.faz = 'kural'; this.kal = 40; this.hazir = {}; this.olay('faz');
  }
  elKur() {
    this.harita = this.hSira(this.el); this.tohum = 1 + Math.floor(this.r() * 1e9); this.D = new Dunya(this.harita); this.esya = this.D.yerlestir(this.tohum); this.D.esyaKoy(this.esya); this.ebe = this.sira[this.el % this.sira.length]; const e = this.kadro[this.ebe]; this.hakT = A.HAK + (e.hayvan === 'ayi' ? 1 : 0) + (this.kadro.length > 5 ? 1 : 0); this.hak = this.hakT; this.boo = 2; this.booT = 0;
    const g = this.D.agKur(), m = g.acik.filter(c => g.C[c] === 1).sort((a, b) => Math.hypot(...this.D.hx(a)) - Math.hypot(...this.D.hx(b))), yer = []; for (const c of m) { const q = this.D.hx(c); if (yer.every(y => Math.hypot(y[0] - q[0], y[1] - q[1]) > 1.25)) yer.push(q); if (yer.length >= this.kadro.length) break; }
    this.P = this.kadro.map((b, i) => { const p = SK.yeniP(b, i), y = yer[i % yer.length]; p.x = y[0]; p.z = y[1]; p.y = g.Y[this.D.hc(y[0], y[1])]; p.yaw = Math.atan2(-p.x, -p.z); return p; }); const ep = this.P[this.ebe]; ep.ebe = 1; this.siraB = 0; this.sesler = []; this.ipucuT = 0; this.titr = null; this.B = {}; this.sonuc = null; this.araT = 0;
  }
  fazGec(f, s) { this.faz = f; this.kal = s; this.olay('faz'); }
  saklananlar() { return this.P.filter(p => p.i !== this.ebe); }
  hizi(p) { return (p.i === this.ebe ? A.EBE : A.HIZ) * (SK.HAY[p.hayvan] || SK.HAY.ayi).hiz; }
  /* kendi ekranındaki kişi ve botlar bununla yürür */
  hareket(p, g, dt) { SK.hareket(this, p, g, dt); }
  hazirla(i) { this.hazir[i] = 1; this.olay('hazir', [i]); if (this.faz === 'kural' && this.kadro.every((b, k) => b.bot || this.hazir[k])) this.kal = Math.min(this.kal, .6); }
  adim(dt) {
    this.t += dt; if (this.faz === 'lobi' || this.faz === 'bitis') return; this.kal -= dt;
    for (const p of this.P) { p.vurT -= dt; p.titretT -= dt; p.itT += dt; p.hareket += dt; if (p.donuk > 0) p.donuk = Math.max(0, p.donuk - dt); if (p.sx != null && Math.hypot(p.x - p.sx, p.y - p.sy, p.z - p.sz) > .03) p.hareket = 0; p.sx = p.x; p.sy = p.y; p.sz = p.z; }
    if (this.faz === 'kural') { this.kuralT = (this.kuralT || 0) + dt; if (this.kuralT < 45 && !this.kadro.every((b,i)=>b.bot || this.hazir[i])) this.kal=.6; else if (!this.say) { this.say = 1; this.kal = 2.4; this.olay('say321'); } else if (this.kal <= 0) { this.say = 0; this.kuralT = 0; this.fazGec('sakla', A.SAKLA); } return; }
    if (this.faz === 'son') { if (this.kal <= 0) { this.el++; if (this.el >= this.elS) { this.faz = 'bitis'; this.olay('faz'); } else { this.elKur(); this.fazGec('sakla', A.SAKLA); } } return; }
    this.kadro.forEach((b, i) => { if (b.bot && this.P[i]) this.bot(this.P[i], dt); });
    if (this.faz === 'sakla') { if (this.kal <= 0) { this.araT = 0; this.saklananlar().forEach((p, i) => { p.islikT = 14 + i * 3 + this.r() * 9; }); this.fazGec('ara', A.ARA); } return; }
    if (this.faz === 'ara') {
      this.araT += dt; this.booT -= dt; const S = this.saklananlar().filter(p => p.durum === 'oyun'); const eb = this.P[this.ebe]; for (const p of S) { p.alayT -= dt; /* ebenin dibinde durmak puan getirir */ if (this.araT > 3 && Math.abs(p.y - eb.y) < 1.6 && Math.hypot(p.x - eb.x, p.z - eb.z) < 3.4) { p.yakT += dt; if (p.yakT >= 2) { p.yakT = 0; this.cesaret(p, 5); } } p.islikT -= dt; if (p.islikT <= 0) this.islik(p); }
      if (this.mod === 'klasik') { const e = this.P[this.ebe]; for (const p of S) if (p.dolap < 0 && Math.abs(p.y - e.y) < 1.1 && Math.hypot(p.x - e.x, p.z - e.z) < boyut(p)[0] + boyut(e)[0] + .08 && this.D.gorur(e.x, e.y + 1.1, e.z, p.x, p.y + .6, p.z, 1)) this.bul(p); }
      if (this.faz === 'ara') { if (!S.length || !S.some(p => p.durum === 'oyun')) this.elBit('hepsi'); else if (this.mod === 'esya' && this.hak <= 0) this.elBit('hak'); else if (this.kal <= 0) this.elBit('sure'); }
    }
  }
  islik(p) { p.islikT = (this.kal < 32 ? 10 : 21) + this.r() * 6; this.olay('islik', [p.i]); const k = (SK.HAY[this.P[this.ebe].hayvan] || {}).koku ? .7 : 1; this.sesler.push({ x: p.x + (this.r() - .5) * 5 * k, z: p.z + (this.r() - .5) * 5 * k, t: this.t }); if (this.sesler.length > 6) this.sesler.shift(); }
  /* cesaret puanı: el başına en çok 60 */
  cesaret(p, n) { n = Math.min(n, 60 - p.bonus); if (n <= 0) return; p.bonus += n; this.olay('cesaret', [p.i, n, p.bonus]); }
  /* ebe bağırır: yakındaki saklananlar irkilir; kilitli ya da kıpırdamayan yalnız çok yakındaysa */
  bagir(p) {
    if (this.boo <= 0 || this.booT > 0 || p.donuk > 0) return; this.boo--; this.booT = 6; const H = [], E = [];
    for (const o of this.saklananlar()) { if (o.durum !== 'oyun') continue; const m = Math.hypot(o.x - p.x, o.z - p.z), sakin = o.kilit || o.dolap >= 0 || o.hareket > 1.5; if (m < (sakin ? 3.2 : 5.5)) H.push([o.i, o.dolap]); }
    if (this.mod === 'esya') { const yk = []; this.esya.forEach((e, i) => { if (Math.hypot(e[1] - p.x, e[3] - p.z) < 5) yk.push(i); }); for (let k = 0; k < 3 && yk.length; k++) E.push(yk.splice(Math.floor(this.r() * yk.length), 1)[0]); }
    this.olay('bagir', [p.i, +p.x.toFixed(2), +p.z.toFixed(2), H, E, this.boo]); return H;
  }
  bul(p) { if (p.durum !== 'oyun' || p.i === this.ebe || this.faz !== 'ara') return; p.durum = 'hayalet'; p.dolap = -1; p.kilit = 0; p.bulT = this.araT; p.y += .6; p.tur = -1; this.siraB++; this.kadro[this.ebe].buldu++; this.olay('bul', [this.ebe, p.i, this.siraB, +p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)]); }
  elBit(neden) {
    const S = this.saklananlar(), n = S.length || 1, b = S.filter(p => p.durum !== 'oyun').length, L = []; for (const p of S) { const k = p.durum === 'oyun'; if (k) this.kadro[p.i].kacti++; L.push([p.i, (k ? 100 : Math.round(60 * kis((p.bulT < 0 ? A.ARA : p.bulT) / A.ARA, 0, 1))) + p.bonus, k ? 1 : 0, p.bonus]); } L.push([this.ebe, Math.round(100 * b / n) + (b === n ? Math.round(30 * kis(1 - this.araT / A.ARA, 0, 1)) : 0), 2]);
    L.forEach(q => { this.kadro[q[0]].puan += q[1]; this.kadro[q[0]].elP.push(q[1]); }); this.sonuc = { neden, L, b, n: S.length }; this.fazGec('son', 11);
  }
  /* oyuncu eylemleri: her istemciden gelir, burada denetlenir */
  eylem(i, m) {
    const p = this.P[i]; if (!p || !m) return; const D = this.D, ara = this.faz === 'ara', sak = this.faz === 'sakla', ebe = i === this.ebe, oyn = p.durum === 'oyun', num = v => typeof v === 'number' && isFinite(v) ? v : 0;
    switch (m.a) {
      case 'vur': { if (!ebe || !ara || p.vurT > 0 || p.donuk > 0) return; p.vurT = A.VUR; p.itT = 0; const h = m.h; this.olay('salla', [i]); if (!h) return;
        if (h[0] === 'p') { const o = this.P[h[1]]; if (o && o.durum === 'oyun' && o.dolap < 0 && Math.hypot(o.x - p.x, o.z - p.z) < A.MEN + 1.2) this.bul(o); }
        else if (h[0] === 'd') { const d = D.dolap[h[1]]; if (!d || Math.hypot(d.x - p.x, d.z - p.z) > A.MEN + 1.6) return; const ic = this.P.filter(o => o.dolap === h[1] && o.durum === 'oyun'); this.olay('dolap', [h[1], ic.length]); ic.forEach(o => { o.x = d.on[0]; o.z = d.on[1]; this.bul(o); }); }
        else if (h[0] === 'e' && this.mod === 'esya') { const e = this.esya[h[1]]; if (!e || Math.hypot(e[1] - p.x, e[3] - p.z) > A.MEN + 1.2) return; this.hak--; p.donuk = A.DON; this.kadro[i].yanlis++; this.olay('yanlis', [i, h[1], this.hak]); } break; }
      case 'don': { if (this.mod !== 'esya' || ebe || !oyn || !(sak || ara) || p.dolap >= 0) return; const t = m.t | 0; if (t < 0 || t >= SK.TURL.length) return; if (ara) { if (p.donus <= 0) return; p.donus--; } p.tur = t; p.kilit = 0; p.egik = 0; p.hareket = 0; this.olay('don', [i, t, p.donus]); break; }
      case 'coz': if (!oyn || p.tur < 0 || ebe) return; if (ara) return; p.tur = -1; p.kilit = 0; this.olay('don', [i, -1, p.donus]); break;
      case 'kilit': if (p.tur < 0) return; p.kilit = m.v ? 1 : 0; if (m.v && m.r != null) p.rot = num(m.r); this.olay('kilit', [i, p.kilit]); break;
      case 'dolap': { if (ebe || !oyn || p.tur >= 0 || !(sak || ara) || this.mod !== 'klasik') return; if (m.d == null || m.d < 0) { if (p.dolap < 0) return; const d = D.dolap[p.dolap]; p.x = d.on[0]; p.z = d.on[1]; p.dolap = -1; p.hareket = 0; this.olay('gir', [i, -1, D.dolap.indexOf(d)]); return; } const d = D.dolap[m.d]; if (!d || Math.hypot(d.on[0] - p.x, d.on[1] - p.z) > 2.6 || this.P.some(o => o.dolap === m.d && o.durum === 'oyun')) return; p.dolap = m.d; p.x = d.x; p.z = d.z; p.vx = p.vz = 0; p.egik = 0; this.olay('gir', [i, m.d, m.d]); break; }
      case 'islik': { if (!ara || ebe || !oyn || p.alayT > 0) return; p.alayT = 7; const e = this.P[this.ebe], m = Math.hypot(e.x - p.x, e.z - p.z); this.islik(p); this.cesaret(p, m < 7 ? 15 : 6); break; }
      case 'bagir': if (ebe && ara) this.bagir(p); break;
      /* hayalet ipucu: bilerek silik. Ses gerçek yerden 4-7 m uzakta duyulur, ok ve ışık yok; bütün hayaletler için ortak bekleme var */
      case 'isaret': if (p.durum !== 'hayalet' || !ara || p.isaret <= 0 || this.t < this.ipucuT) return; p.isaret--; this.ipucuT = this.t + 25; { const a = this.r() * TAU, u = 4 + this.r() * 3, x = +kis(p.x + cos(a) * u, -D.W / 2 + 1, D.W / 2 - 1).toFixed(1), z = +kis(p.z + sin(a) * u, -D.D / 2 + 1, D.D / 2 - 1).toFixed(1); this.olay('isaret', [i, x, z, p.isaret]); if (this.kadro[this.ebe].bot && this.r() < .5) this.sesler.push({ x, z, t: this.t }); } break;
      /* titretme: seçilen şeyle birlikte çevresinden üç eşya daha kıpırdar, hangisi olduğu belli olmaz */
      case 'titret': { if (p.durum !== 'hayalet' || !ara || p.titretT > 0 || !m.h) return; const tip = m.h[0] === 'p' ? 'p' : 'e', no = m.h[1] | 0, o = tip === 'p' ? this.P[no] : this.esya[no] && { x: this.esya[no][1], z: this.esya[no][3] }; if (!o) return; p.titretT = 12; const yakin = []; this.esya.forEach((e, k) => { if (!(tip === 'e' && k === no) && Math.hypot(e[1] - o.x, e[3] - o.z) < 5) yakin.push(k); }); const L = [[tip, no]]; while (L.length < 4 && yakin.length) L.push(['e', yakin.splice(Math.floor(this.r() * yakin.length), 1)[0]]); this.olay('titret', [this.r.kar(L), i]); break; }
    }
  }
  biri(i, bot) { const b = this.kadro[i]; if (!b) return; b.bot = bot; if (this.B) delete this.B[i]; }

  /* ================= botlar ================= */
  bot(p, dt) { const b = this.B[p.i] || (this.B[p.i] = { r: SK.zar(this.tohum + p.i * 77 + 5), t: 0, sup: {}, goz: {} }); b.t += dt; const g = b.g = b.g || { x: 0, z: 0 }; g.x = g.z = 0; g.zip = 0; g.egil = 0; g.zipBas = 0; if (p.durum === 'hayalet') this.botHayalet(p, b, g, dt); else if (p.i === this.ebe) { if (this.faz === 'ara') this.botEbe(p, b, g, dt); } else this.botSakla(p, b, g, dt); if (!b.hop) this.hareket(p, g, dt); }
  /* hedefe yürü; vardıysa true */
  git(p, b, g, x, z, yak, dt) {
    const m = Math.hypot(x - p.x, z - p.z); if (m < yak) { b.yol = null; return true; }
    if (!b.yol || !b.yolH || Math.hypot(b.yolH[0] - x, b.yolH[1] - z) > .7) { b.yol = this.D.yol(p.x, p.z, x, z); b.yolH = [x, z]; b.tik = 0; b.sonM = 1e9; b.dene = (b.dene || 0); }
    while (b.yol.length && Math.hypot(b.yol[0][0] - p.x, b.yol[0][1] - p.z) < .32) { b.yol.shift(); b.sonM = 1e9; } const h = b.yol[0] || [x, z], dx = h[0] - p.x, dz = h[1] - p.z, d = Math.hypot(dx, dz) || 1; g.x = dx / d; g.z = dz / d; const c = this.D.agKur().C; if (c[this.D.hc(h[0], h[1])] === 2 || c[this.D.hc(p.x, p.z)] === 2) g.egil = 1; b.yurY = Math.atan2(dx, dz);
    if (d < b.sonM - .05) { b.sonM = d; b.tik = 0; } else { b.tik += dt; if (b.tik > .8) { g.x += (b.r() - .5) * 2; g.z += (b.r() - .5) * 2; } if (b.tik > 1.6) { b.yol = null; b.dene++; if (b.dene > 3) { const q = this.D.hx(this.D.yakinHc(p.x + (b.r() - .5), p.z + (b.r() - .5))); p.x = q[0]; p.z = q[1]; b.dene = 0; } if (!b.yol && !b.dene) return !b.yolH || m < yak + 1.4; } } return !b.yol ? false : (!b.yol.length && m < yak + .5);
  }
  don(p, h, dt, k) { p.yaw = aci(p.yaw + kis(aci(h - p.yaw), -dt * k, dt * k)); }
  yerler() { /* saklanılacak köşeler: kaç yerden görünmüyor */ if (this.D.yerL) return this.D.yerL; const D = this.D, g = D.agKur(), r = SK.zar(this.tohum + 3), bak = []; for (let i = 0; i < 34; i++) bak.push(D.hx(r.sec(g.acik))); const L = []; for (let i = 0; i < 170; i++) { const c = r.sec(g.acik), q = D.hx(c); let k = 0; for (const b of bak) if (!D.gorur(b[0], 1.45, b[1], q[0], g.Y[c] + .62, q[1])) k++; L.push({ x: q[0], z: q[1], k: k / bak.length + (g.C[c] === 2 ? .12 : 0), egil: g.C[c] === 2 ? 1 : 1 }); } L.sort((a, b) => b.k - a.k); return D.yerL = L.slice(0, 40); }
  planla(p, b) {
    const D = this.D, r = b.r, eb = this.P[this.ebe], dolu = (x, z, m) => Math.hypot(x - eb.x, z - eb.z) < 3.6 || this.P.some(o => o !== p && o.i !== this.ebe && (Math.hypot(o.x - x, o.z - z) < m || this.B[o.i] && this.B[o.i].plan && Math.hypot(this.B[o.i].plan.x - x, this.B[o.i].plan.z - z) < m));
    if (this.mod === 'klasik') { const u = r(), H = SK.HAY[p.hayvan] || SK.HAY.ayi; if (u < .2) { const i = Math.floor(r() * D.dolap.length), d = D.dolap[i]; if (!this.P.some(o => o.dolap === i) && !dolu(d.on[0], d.on[1], 1)) return { x: d.on[0], z: d.on[1], dolap: i }; } if (u < .42) { const d = r.sec(D.perde); if (!dolu(d.x, d.z, 1)) { const s = d.rot; return { x: d.x - sin(s) * .22, z: d.z - cos(s) * .22, yaw: s, perde: 1 }; } } const L = this.yerler(); for (let i = 0; i < 20; i++) { const q = L[Math.floor(r() * r() * L.length)]; if (!dolu(q.x, q.z, 1.8) && (H.he < 1.1 || r() < .4 || !q.egil)) return Object.assign({}, q); } const q = r.sec(L); return Object.assign({}, q); }
    for (let k = 0; k < 60; k++) { const s = r.sec(D.yz); if (s.y > 1.3 || s.s === 'cadir') continue; const ad = r() < .86 ? r.sec(s.tur) : SK.TURL[r.sec(this.esya)[0]], tur = SK.TURN[ad], R = SK.TUR[ad][1], [x, z] = ybn(s, r.ar(-1, 1) * s.hw * .92, r.ar(-1, 1) * s.hd * .8); if (this.esya.some(e => Math.abs(e[2] - s.y) < 1 && Math.hypot(e[1] - x, e[3] - z) < R + T(e[0]).r)) continue; if (!D.serbest(x, z, R * .9, s.y + .05, s.y + SK.TUR[ad][2]) || dolu(x, z, 1.4)) continue; const c = D.hx(D.yakinHc(x, z)); if (Math.hypot(c[0] - x, c[1] - z) > 1.7) continue; return { x: c[0], z: c[1], hx: x, hy: s.y, hz: z, tur, yaw: s.rot + (r() < .8 ? r.ar(-.15, .15) : r.ar(-1, 1)) }; }
    const c = D.hx(r.sec(D.agKur().acik)); return { x: c[0], z: c[1], hx: c[0], hy: 0, hz: c[1], tur: r.sec(this.esya)[0], yaw: 0 };
  }
  botSakla(p, b, g, dt) {
    const e = this.P[this.ebe], ara = this.faz === 'ara', dE = Math.hypot(e.x - p.x, e.z - p.z);
    if (b.hop) { const h = b.hop; h.t += dt; const u = Math.min(1, h.t / h.T); p.x = lerp(h.a[0], h.b[0], u); p.z = lerp(h.a[2], h.b[2], u); p.y = lerp(h.a[1], h.b[1], u) + sin(u * Math.PI) * h.y; p.vx = (h.b[0] - h.a[0]) / h.T; p.vz = (h.b[2] - h.a[2]) / h.T; p.yer = u >= 1 ? 1 : 0; if (u >= 1) { p.vx = p.vz = p.vy = 0; b.hop = null; } return; }
    if (!b.plan) { b.bek = (b.bek == null ? .3 + b.r() * 1.2 : b.bek) - dt; if (b.bek > 0) return; b.plan = this.planla(p, b); b.yerlesti = 0; b.yol = null; b.plT = 0; }
    const L = b.plan; b.plT += dt;
    if (!b.yerlesti) {
      if (L.tur != null && p.tur < 0) { const kc = !ara && this.kal < 1.2; if (kc) { this.botDon(p, L); b.yerlesti = 1; b.plan.hx = p.x; return; } }
      if (this.git(p, b, g, L.x, L.z, L.perde ? .3 : .28, dt) || b.plT > 16) {
        g.x = g.z = 0; if (L.dolap != null) { this.eylem(p.i, { a: 'dolap', d: L.dolap }); if (p.dolap < 0) { b.plan = null; b.bek = .1; return; } }
        if (L.tur != null) { this.botDon(p, L); if (Math.hypot(L.hx - p.x, L.hz - p.z) > .12 || L.hy > .1) b.hop = { a: [p.x, p.y, p.z], b: [L.hx, L.hy, L.hz], t: 0, T: .55, y: L.hy > .1 ? .7 : .25 }; b.kilT = .7; }
        b.yerlesti = 1; b.dur = b.r.ar(26, 60);
      } else this.don(p, b.yurY || p.yaw, dt, 9); return;
    }
    if (ara && p.alayT <= 0 && dE > 6 && b.r() < dt * .012) this.eylem(p.i, { a: 'islik' });
    if (p.tur >= 0) { if (b.kilT > 0) { b.kilT -= dt; p.rot = L.yaw || 0; if (b.kilT <= 0) { p.vx = p.vz = 0; this.eylem(p.i, { a: 'kilit', v: 1, r: L.yaw || 0 }); } } if (ara) { b.dur -= dt; if (b.dur <= 0) { b.dur = b.r.ar(25, 50); if (dE > 9 && b.r() < .3 && !this.D.gorur(e.x, e.y + 1.4, e.z, p.x, p.y + .4, p.z)) { /* usulca kay */ this.eylem(p.i, { a: 'kilit', v: 0 }); b.plan = Object.assign({}, L, { x: p.x, z: p.z, hx: p.x + (b.r() - .5) * .5, hz: p.z + (b.r() - .5) * .5, hy: p.y, tur: null }); b.kay = .5; b.kd = b.r() * TAU; } } if (b.kay > 0) { b.kay -= dt; g.x = sin(b.kd) * .5; g.z = cos(b.kd) * .5; if (b.kay <= 0) this.eylem(p.i, { a: 'kilit', v: 1, r: p.rot }); } } return; }
    /* gövdesiyle saklanan: çömel, ebe görüp yaklaşırsa kaç */
    g.egil = L.dolap == null && !L.perde ? 1 : 0; if (L.yaw != null) this.don(p, L.yaw, dt, 5);
    if (ara && p.dolap < 0) { const gor = dE < 7 && this.D.gorur(e.x, e.y + 1.4, e.z, p.x, p.y + .6, p.z), bana = Math.abs(aci(Math.atan2(p.x - e.x, p.z - e.z) - e.yaw)) < .5; b.kork = gor && bana && dE < 5 ? (b.kork || 0) + dt : 0; if (b.kork > .45 || dE < 1.5 && gor) { b.kork = 0; let en = null, es = -1; const ac = this.D.agKur().acik; for (let i = 0; i < 26; i++) { const q = this.D.hx(b.r.sec(ac)), s = Math.hypot(q[0] - e.x, q[1] - e.z) + (this.D.gorur(e.x, 1.4, e.z, q[0], .6, q[1]) ? 0 : 5) - Math.hypot(q[0] - p.x, q[1] - p.z) * .3; if (s > es) { es = s; en = q; } } b.plan = { x: en[0], z: en[1], kac: 1 }; b.yerlesti = 0; b.yol = null; b.plT = 9; } else if (L.kac && dE > 7) { b.dur = (b.dur || 3) - dt; if (b.dur > 30) b.dur = 2; if (b.dur < 0) b.plan = null, b.bek = .2; } }
  }
  botDon(p, L) { this.eylem(p.i, { a: 'don', t: L.tur }); p.rot = L.yaw || 0; }
  botHayalet(p, b, g, dt) { if (this.faz !== 'ara') return; if (!b.ucT || b.ucT < this.t) { b.ucT = this.t + 3 + b.r() * 4; const S = this.P.filter(o => o.durum === 'oyun' && o.i !== this.ebe), o = S.length && b.r() < .5 ? b.r.sec(S) : { x: b.r.ar(-7, 7), z: b.r.ar(-5, 5) }; b.uc = [o.x + b.r.ar(-2, 2), o.z + b.r.ar(-2, 2)]; if (b.r() < .13) this.eylem(p.i, { a: 'isaret' }); else if (b.r() < .3) { let e = -1, m = 4; this.esya.forEach((q, i) => { const u = Math.hypot(q[1] - p.x, q[3] - p.z); if (u < m) { m = u; e = i; } }); if (e >= 0) this.eylem(p.i, { a: 'titret', h: ['e', e] }); } } const dx = b.uc[0] - p.x, dz = b.uc[1] - p.z, m = Math.hypot(dx, dz); if (m > .4) { g.x = dx / m * .5; g.z = dz / m * .5; this.don(p, Math.atan2(dx, dz), dt, 4); } g.zipBas = p.y < 1.4 ? 1 : 0; }
  botEbe(p, b, g, dt) {
    const D = this.D, r = b.r; if (p.donuk > 0) return; const ex = p.x, ey = p.y + 1.42, ez = p.z; b.bakT = (b.bakT || 0) - dt; const klasik = this.mod === 'klasik';
    if (b.bakT <= 0) {
      b.bakT = .22; if (!b.dik) b.dik = r.ar(.55, 1.15); for (const k in b.goz) b.goz[k] *= .97; const say = (key, o, kisi) => { const dx = o.x - ex, dz = o.z - ez, m = Math.hypot(dx, dz); if (m > 10.5 || Math.abs(aci(Math.atan2(dx, dz) - p.yaw)) > .95 && m > 1.6) return; if (!D.gorur(ex, ey, ez, o.x, o.y + o.h * .7, o.z)) return;
        if (klasik) { b.goz[key] = (b.goz[key] || 0) + .22 * (m < 2.2 ? .7 : m < 5 ? .15 : .05) * (kisi.egik ? .48 : kisi.hareket < .3 ? 1.35 : 1.7) * b.dik; if (b.goz[key] > .86) { b.hedef = { k: key, p: kisi, t: this.t + 7 }; } return; }
        if (kisi && kisi.tur < 0) { b.hedef = { k: key, p: kisi, t: this.t + 7 }; return; } if (kisi && kisi.hareket < .25 && m < 8) { if (r() < .5) { b.sup[key] = [1, this.t]; } return; }
        const s = b.sup[key]; if (s && this.t - s[1] < 22) return; if (r() > (m < 3 ? .5 : m < 6 ? .2 : .07)) return; let v = r() * .62; if (kisi) v = .15 + D.garip(kisi.tur, o.x, o.y, o.z) * .62 + r() * .5; b.sup[key] = [v, this.t]; };
      for (const o of this.P) if (o.i !== p.i && o.durum === 'oyun' && o.dolap < 0) say('p' + o.i, { x: o.x, y: o.y, z: o.z, h: boyut(o)[1] }, o); if (!klasik) this.esya.forEach((e, i) => { if (e[2] < 2.2) say('e' + i, { x: e[1], y: e[2], z: e[3], h: T(e[0]).h }, null); });
      for (const q of this.sesler) if (!q.duy) { q.duy = 1; if (r() < (klasik ? .4 : .75)) { b.ses = { x: q.x, z: q.z, t: this.t }; for (const k in b.sup) { const o = k[0] === 'p' ? this.P[+k.slice(1)] : { x: this.esya[+k.slice(1)][1], z: this.esya[+k.slice(1)][3] }; if (Math.hypot(o.x - q.x, o.z - q.z) < 2.8) b.sup[k][0] += .1; } } }
      if (this.boo > 0 && this.booT <= 0 && this.araT > 14 && r() < .05 && this.saklananlar().some(o => o.durum === 'oyun' && Math.hypot(o.x - p.x, o.z - p.z) < 6)) { const H = this.bagir(p); if (H && H.length && r() < .7) { const o = this.P[H[0][0]]; if (o.dolap >= 0) { b.kapi = o.dolap; (b.dlp = b.dlp || {})[o.dolap] = this.t; } else b.hedef = { k: 'p' + o.i, p: o, t: this.t + 7 }; } }
      if (!b.hedef && !klasik) { const es = .66 + (this.hak <= 2 ? .12 : 0) - (this.kal < 40 ? .06 : 0); let en = null, em = es; for (const k in b.sup) { const s = b.sup[k]; if (s[0] < em) continue; const kisi = k[0] === 'p' ? this.P[+k.slice(1)] : null; if (kisi && kisi.durum !== 'oyun') { delete b.sup[k]; continue; } em = s[0]; en = { k, p: kisi, e: kisi ? null : +k.slice(1), t: this.t + 9 }; } b.hedef = en; }
    }
    const H = b.hedef; if (H) {
      if (this.t > H.t || H.p && H.p.durum !== 'oyun' || H.p && H.p.dolap >= 0) { b.sup[H.k] = [0, this.t]; b.goz[H.k] = 0; b.hedef = null; return; }
      if (H.p && klasik) { H.kor = D.gorur(ex, ey, ez, H.p.x, H.p.y + .7, H.p.z) ? 0 : (H.kor || 0) + dt; if (H.kor > 1.1) { b.goz[H.k] = 0; b.dev = [H.p.x, H.p.z]; b.devT = this.t; b.hedef = null; return; } } const e = H.e != null ? this.esya[H.e] : null, x = e ? e[1] : H.p.x, z = e ? e[3] : H.p.z, m = Math.hypot(x - p.x, z - p.z), R = klasik ? 1.35 : 2.1; this.don(p, m < 3.5 ? Math.atan2(x - p.x, z - p.z) : b.yurY == null ? p.yaw : b.yurY, dt, 7);
      if (m < R + .5 && Math.abs(aci(Math.atan2(x - p.x, z - p.z) - p.yaw)) < .3) { b.vurB = (b.vurB || 0) + dt; if (b.vurB > (klasik ? .16 : .45)) { b.vurB = 0; this.eylem(p.i, { a: 'vur', h: e ? ['e', H.e] : ['p', H.p.i] }); b.sup[H.k] = [0, this.t + 40]; b.hedef = null; } } if (m > R) { if (klasik && H.p && m < 2.4) { g.x = (x - p.x) / m; g.z = (z - p.z) / m; } else this.git(p, b, g, x, z, R * .7, dt); } return;
    }
    /* devriye: en uzun süredir bakılmayan yer; ses duyduysa oraya */
    if (!b.dev) { const ac = D.agKur().acik; if (!b.izg) b.izg = {}; const iz = (x, z) => Math.floor(x / 3.2) + '_' + Math.floor(z / 3.2); if (b.ses && this.t - b.ses.t < 9) { b.dev = [b.ses.x, b.ses.z]; b.ses = null; } else { let en = null, es = -1e9; for (let i = 0; i < 18; i++) { const q = D.hx(r.sec(ac)), s = Math.min(60, this.t - (b.izg[iz(q[0], q[1])] || -60)) - Math.hypot(q[0] - p.x, q[1] - p.z) * 1.2 + r() * 14; if (s > es) { es = s; en = q; } } b.dev = en; } b.devT = this.t; b.iz = iz; }
    if (b.izg) b.izg[b.iz(p.x, p.z)] = this.t;
    if (b.durT > 0) { b.durT -= dt; this.don(p, b.durY + sin(b.durT * 2.4) * 1.5, dt, 3.2); return; }
    if (klasik && (b.kapT = (b.kapT || 3) - dt) < 0) { b.kapT = 1.2; for (let i = 0; i < D.dolap.length; i++) { const d = D.dolap[i]; if (Math.hypot(d.on[0] - p.x, d.on[1] - p.z) < 3.4 && this.t - ((b.dlp = b.dlp || {})[i] || -99) > 40 && r() < .2) { b.dlp[i] = this.t; b.kapi = i; } } for (const d of D.perde) if (Math.hypot(d.x - p.x, d.z - p.z) < 3 && r() < .13) b.dev = [d.x + sin(d.rot) * .9, d.z + cos(d.rot) * .9]; }
    if (b.kapi != null) { const d = D.dolap[b.kapi]; if (this.t - b.dlp[b.kapi] > 7) { b.kapi = null; return; } if (this.git(p, b, g, d.on[0], d.on[1], .7, dt)) { this.don(p, Math.atan2(d.x - p.x, d.z - p.z), dt, 7); if (Math.abs(aci(Math.atan2(d.x - p.x, d.z - p.z) - p.yaw)) < .4) { this.eylem(p.i, { a: 'vur', h: ['d', b.kapi] }); b.kapi = null; } } else this.don(p, b.yurY || 0, dt, 6); return; }
    const vard = this.git(p, b, g, b.dev[0], b.dev[1], .6, dt); { const k = klasik ? .62 : .8; g.x *= k; g.z *= k; } this.don(p, (b.yurY || 0) + sin(b.t * 1.7) * .6, dt, 5); if (vard || this.t - b.devT > 9) { b.dev = null; if (r() < .6) { b.durT = .8 + r() * 1.3; b.durY = p.yaw; } }
  }
}
SK.Oyun = Oyun;
SK.hareket = function (O, p, g, dt) {
  if (p.durum === 'hayalet') { SK.suzul(p, g, dt, O.D); return; } if (p.dolap >= 0) { p.vx = p.vz = p.vy = 0; return; }
  if (p.donuk > 0 || p.i === O.ebe && O.faz === 'sakla' || O.faz === 'kural') { SK.yuru(p, { x: 0, z: 0 }, dt, O.D, O.P, 0); return; }
  if (p.kilit) { p.vx = p.vz = 0; return; } SK.yuru(p, g, dt, O.D, O.P, (p.i === O.ebe ? A.EBE : A.HIZ) * (SK.HAY[p.hayvan] || SK.HAY.ayi).hiz);
};
})(typeof window !== 'undefined' ? window : globalThis);
