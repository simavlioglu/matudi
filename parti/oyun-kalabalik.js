/* 14 · KİM GERÇEK: bir ebe, elinde mantar tabancası; diğerleri kendilerine benzeyen kalabalığa karışır. 3 yanlışta ebe kaybeder. */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, K = PK.K, C = PK.dekor, kis = PK.kis, PI = Math.PI;
const W = 13.5, H = 9.5, KOR = 1.8, OX = 4.5, DUVAR = 2.6, KOPYA = 10, YURU = .4, KOS = .92, HIZ = K.HIZ * YURU;
const GOZ = 6, HAK = 3, BEKLEME = 6, MENZIL = 11, IS_SURE = 2.8, ASIR_SURE = 2, DOLDUR = 20;

/* harita: ortada uzun koridor, iki yanında üçer oda. alan 0 = koridor */
const alan = p => Math.abs(p[1]) < KOR ? 0 : (p[1] > 0 ? 10 : 20) + (p[0] < -OX ? 1 : p[0] > OX ? 3 : 2);
function alanNokta(r, a) {
  if (!a) return [(r() - .5) * (W - .8) * 2, (r() - .5) * (KOR - .55) * 2];
  return [(a % 10 - 2) * OX * 2 + (r() - .5) * (OX - 1.15) * 2, (a < 20 ? 1 : -1) * (KOR + .8 + r() * (H - KOR - 1.5))];
}
const nokta = r => alanNokta(r, r() < .22 ? 0 : (r() < .5 ? 10 : 20) + 1 + (r() * 3 | 0));

/* odalar: 0-2 arkada (z<0), 3-5 önde */
const ODA_AD = ['sera', 'mutfak', 'çamaşırlık', 'kütüphane', 'atölye', 'kedi odası'];
const IS = ['Çiçek sula', 'Pasta süsle', 'Çamaşır katla', 'Kitap diz', 'Resim yap', 'Kedi besle'];
const odaX = i => (i % 3 - 1) * OX * 2, odaT = i => i < 3 ? -1 : 1;
/* duraklar: 0-5 iş köşeleri (dip duvar), 6-17 aşırılacak dolaplar (yan duvarlar) */
const DURAK = IS.map((ad, i) => ({ x: odaX(i), z: odaT(i) * (H - 1.05), yaw: odaT(i) < 0 ? PI : 0, ex: 1.4, ez: .8 }));
for (let i = 0; i < 6; i++) for (const k of [-1, 1]) DURAK.push({ x: odaX(i) + k * (OX - 1.2), z: odaT(i) * (KOR + H) / 2, yaw: k * PI / 2, ex: .6, ez: 1.1, k, oda: i });
const durakta = (x, z) => DURAK.findIndex(q => Math.abs(q.x - x) < q.ex && Math.abs(q.z - z) < q.ez);

/* [x, z, en, derinlik]: dış duvarlar, koridor duvarları (kapılar boş), oda bölmeleri */
const DUVARLAR = (() => {
  const L = [[0, -H - .3, W * 2 + .9, .3], [0, H + .3, W * 2 + .9, .3], [-W - .3, 0, .3, H * 2 + .9], [W + .3, 0, .3, H * 2 + .9]], G2 = 1.3;
  for (const t of [-1, 1]) {
    let x = -W;
    for (const k of [-OX * 2, 0, OX * 2]) { L.push([(x + k - G2) / 2, t * KOR, k - G2 - x, .3]); x = k + G2; }
    L.push([(x + W) / 2, t * KOR, W - x, .3]);
    for (const k of [-OX, OX]) L.push([k, t * (KOR + H) / 2, .3, H - KOR]);
  }
  return L;
})();
const duvarda = (x, z, p) => DUVARLAR.some(([a, b, en, der]) => Math.abs(x - a) < en / 2 + p && Math.abs(z - b) < der / 2 + p);

/* a'dan b'ye duvarların içinden geçmeyen yol: oda → kapı → koridor → kapı → oda */
function rota(a, b, r) {
  const A = alan(a), Z = alan(b), L = [];
  if (A !== Z) {
    const kapi = k => { const x = (k % 10 - 2) * OX * 2 + (r() - .5) * 1.2, t = k < 20 ? 1 : -1; return [[x, t * (KOR + .9)], [x, t * (KOR - .7)]]; };
    if (A) L.push(...kapi(A));
    if (Z) L.push(...kapi(Z).reverse());
  }
  L.push(b); return L;
}

/* sahte kalabalığın yolu yalnız tohumdan çıkar: her bilgisayar aynısını hesaplar, ağdan veri gitmez */
function yolYap(tohum, i) {
  const r = PK.zar(tohum * 31 + i * 977 + 5), L = [];
  let t = 0, a = nokta(r);
  while (t < 140) {
    const bek = .3 + r() * r() * 2.6; L.push([t, t + bek, a, a]); t += bek;
    const s = r(), is = s < .28 ? DURAK[r() * 6 | 0] : s < .48 ? DURAK[6 + (r() * 12 | 0)] : null;
    const b = is ? [is.x + (r() - .5) * is.ex, is.z + (r() - .5) * is.ez * .5] : r() < .55 ? alanNokta(r, alan(a)) : nokta(r);
    for (const n of rota(a, b, r)) { const sure = Math.max(.05, Math.hypot(n[0] - a[0], n[1] - a[1]) / HIZ); L.push([t, t + sure, a, n]); t += sure; a = n; }
    if (is) { const sure = IS_SURE + r(); L.push([t, t + sure, a, a, is.yaw]); t += sure; }
  }
  return L;
}
function yer(y, t) {
  let s = y.L[y.i];
  if (t < s[0]) y.i = 0;
  while (y.i < y.L.length - 1 && t > y.L[y.i][1]) y.i++;
  s = y.L[y.i];
  const u = kis((t - s[0]) / (s[1] - s[0]), 0, 1), a = s[2], b = s[3], yuru = a !== b && u < 1;
  if (a !== b) y.yaw = Math.atan2(b[0] - a[0], b[1] - a[1]); else if (s[4] != null) y.yaw = s[4];
  return { is: s[4] != null, x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, yaw: y.yaw, vx: yuru ? Math.sin(y.yaw) * HIZ : 0, vz: yuru ? Math.cos(y.yaw) * HIZ : 0 };
}

/* ebe tohumdan seçilir: yarı yarıya gerçek oyunculardan biri */
function ebeSec(tohum, kadro) {
  const r = PK.zar(tohum + 5), n = kadro.length, insan = kadro.map((b, i) => b.bot ? -1 : i).filter(i => i >= 0);
  if (insan.length > 1) return insan[r() * insan.length | 0];
  return insan.length && r() < .5 ? insan[0] : r() * n | 0;
}
/* aradaki duvar */
function gorur(ax, az, bx, bz) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / .25); for (let i = 1; i < n; i++) if (duvarda(ax + (bx - ax) * i / n, az + (bz - az) * i / n, 0)) return false; return true; }

/* mantar tabancası */
function tabanca() {
  const g = new T.Group(), mal = c => new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: .6 });
  const ekle = (geo, c, x, y, z, rx) => { const m = new T.Mesh(geo, mal(c)); m.position.set(x, y, z); m.rotation.x = rx || 0; m.castShadow = true; g.add(m); };
  ekle(new T.CylinderGeometry(.09, .09, .42, 14), '#e0574b', 0, 0, .05, PI / 2); ekle(new T.CylinderGeometry(.14, .085, .16, 16), '#ffd23f', 0, 0, .33, PI / 2);
  ekle(new T.CylinderGeometry(.07, .08, .09, 12), '#c99a66', 0, 0, .44, PI / 2); ekle(new T.BoxGeometry(.09, .22, .11), '#8a5a48', 0, -.14, -.07, -.3); ekle(new T.SphereGeometry(.1, 12, 10), '#e0574b', 0, 0, -.16);
  g.scale.setScalar(1.25); return g;
}

/* ---------- ev ---------- */
const BOYA = ['#bfe0b8', '#ffd9b0', '#c4dcf2', '#d9b991', '#e6cdf0', '#f8c8d6'];
const ZEMIN = ['#b9d39a', '#e9c9a0', '#c9dbe8', '#b98a62', '#d8c3a8', '#e8b9b0'];
const acik = (c, d) => '#' + new T.Color(c).offsetHSL(0, 0, d).getHexString();

/* yan duvara yaslı eşya: (x, z) dolabın ortası, k duvarın yönü (-1 sol) */
function esya(y, oda, x, z, k, r) {
  const on = -k * .32;
  const dolap = (renk, h) => { y.kutu([.6, h, 2.2], renk, { p: [x, h / 2, z], r: .05, alt: .3 }); for (const d of [-.55, .55]) { y.kutu([.03, h * .7, .95], '#fff6e6', { p: [x + on * .95, h * .45, z + d], r: .012 }); y.kure(.05, '#8a5a48', { p: [x + on * 1.05, h * .5, z + d * .35], seg: 8, seg2: 6 }); } };
  if (oda === 0) { /* sera: kasalar ve yapraklar */
    y.kutu([.6, .55, 2.2], '#a9764e', { p: [x, .28, z], r: .06, alt: .35 }); for (let i = 0; i < 9; i++) { const d = -.9 + i * .23; y.kure(.2 + r() * .1, r.sec(['#6fb547', '#85c25c', '#4f9e52']), { p: [x + (r() - .5) * .2, .72 + r() * .2, z + d], s: [1, 1.2, 1], seg: 10, seg2: 8 }); if (i % 2) y.kure(.08, r.sec(['#ff8ac2', '#ffd451', '#fff']), { p: [x + on * .6, .95, z + d], seg: 8, seg2: 6 }); }
  } else if (oda === 1) { /* mutfak: tezgâh, ocak, tencere, buzdolabı */
    dolap('#e2665a', .9); y.kutu([.66, .07, 2.26], '#fff2df', { p: [x, .94, z], r: .02 }); y.sil([.2, .2], .24, '#8fa4b8', { p: [x, 1.1, z - .55], seg: 16, r: .04 }); y.sil([.22, .22], .03, '#5a6b7d', { p: [x, 1.23, z - .55], seg: 16, r: .01 }); y.kure(.13, '#f4933a', { p: [x, 1.08, z + .2], seg: 10, seg2: 8 }); y.kure(.11, '#7fbf6a', { p: [x + .08, 1.06, z + .45], seg: 10, seg2: 8 });
    y.kutu([.66, 1.9, .8], '#eef3f5', { p: [x, .95, z + 1.55 * Math.sign(z)], r: .12, alt: .2 }); y.kutu([.04, .5, .06], '#8fa4b8', { p: [x + on * 1.05, 1.35, z + 1.3 * Math.sign(z)], r: .015 });
  } else if (oda === 2) { /* çamaşırlık: makineler ve sepet */
    for (const d of [-.62, .12]) { y.kutu([.62, .9, .68], '#f4f6f8', { p: [x, .45, z + d], r: .1, alt: .2 }); y.sil([.23, .23], .04, '#5f9fd0', { p: [x + on, .48, z + d], q: PK.eul(0, 0, PI / 2), seg: 20, r: .012 }); y.sil([.15, .15], .05, '#bfe4ff', { p: [x + on * 1.02, .48, z + d], q: PK.eul(0, 0, PI / 2), seg: 18, r: .012 }); }
    y.sil([.3, .25], .5, '#d9a944', { p: [x, .25, z + .85], seg: 16, r: .08 }); for (let i = 0; i < 4; i++) y.kure(.16, r.sec(['#ef6a55', '#fff6e6', '#7fa8ee']), { p: [x + (r() - .5) * .2, .55, z + .85 + (r() - .5) * .25], s: [1.3, .7, 1], seg: 10, seg2: 8 });
  } else if (oda === 3) { /* kütüphane: yüksek raflar */
    y.kutu([.5, 2.3, 2.4], '#7d5138', { p: [x + k * .05, 1.15, z], r: .05, alt: .35 }); for (let kat = 0; kat < 4; kat++) { const yy = .3 + kat * .52; y.kutu([.52, .05, 2.3], '#a9764e', { p: [x + on * .15, yy - .03, z], r: .015 }); let d = -1.05; while (d < 1) { const en = .08 + r() * .08, boy = .28 + r() * .14; y.kutu([.1, boy, en], r.sec(['#ef6a55', '#5f9fd0', '#7fbf6a', '#f0b040', '#b57bff', '#fff0dc']), { p: [x + on * .72, yy + boy / 2, z + d + en / 2], r: .012 }); d += en + .015; } }
  } else if (oda === 4) { /* atölye: boya rafı ve tuvaller */
    dolap('#8d7fc7', .8); for (let i = 0; i < 7; i++) y.sil([.09, .09], .2, r.sec(['#ef6a55', '#5f9fd0', '#f0b040', '#7fbf6a', '#ff8ac2']), { p: [x, .9, z - .9 + i * .3], seg: 10, r: .02 });
    for (const d of [-.6, .6]) { y.kutu([.05, .85, .7], '#fff6e6', { p: [x + k * .1, 1.55, z + d], r: .015 }); y.kure(.16, r.sec(['#ef6a55', '#5f9fd0', '#7fbf6a']), { p: [x + k * .06, 1.55, z + d], s: [.2, 1.2, 1.4], seg: 12, seg2: 10 }); }
  } else { /* kedi odası: koltuk ve tırmalama direği */
    y.kutu([.62, .45, 1.8], '#e98fae', { p: [x, .25, z - .2], r: .16, alt: .3 }); y.kutu([.22, .8, 1.8], '#d9799a', { p: [x + k * .22, .55, z - .2], r: .1 }); for (const d of [-1.05, .65]) y.kutu([.62, .62, .2], '#d9799a', { p: [x, .34, z + d], r: .08 });
    y.sil([.1, .1], 1.4, '#e6d2b0', { p: [x, .7, z + 1.05], seg: 12, r: .03 }); for (const [yy, rr] of [[.55, .3], [1.42, .34]]) y.sil([rr, rr], .1, '#a9764e', { p: [x, yy, z + 1.05], seg: 18, r: .04 }); y.kure(.2, '#f4933a', { p: [x, 1.66, z + 1.05], s: [1.2, .8, 1], seg: 12, seg2: 10 });
  }
}

PK.oyun({
  id: 'kalabalik', raund: 3, ad: 'Kim Gerçek?', alt: 'Ebe arıyor, kalabalığa karış', renk: '#7b5cd6', renk2: '#d9ccff', sure: 120, ortam: 'aksam', muzik: 247, tozRenk: '#f2e6cf', etiketY: .6, omuz: true,
  tuslar: [['Sol tık / E', 'Ateş (ebe)'], ['Shift', 'Koş (belli olursun)'], ['Fare', 'Etrafa bak, nişan al']], tusAd: ['Zıpla', 'Ateş', 'Koş', 'Koş'], hareketAd: 'Yürü',
  kamera: { yon: [0, 1.25, 1], min: 24, max: 30, fov: 42, h: [0, 0, 0] },
  /* omuz arkası kamera: duvara girmez, tıklayınca fare ile döner, tıklanmazsa yürüdüğün yöne döner */
  kam(O, kam, dt, o) {
    const p = O.oy[O.ben]; if (!p || !p.R || !p.canli) return false; const R = p.R;
    let yaw = o.bak[0]; const pitch = o.bak[1];
    if (this.kd == null) { this.kd = 3.8; yaw = p.yaw + PI; o.bakAl(yaw); }
    const kol = navigator.getGamepads ? [...navigator.getGamepads()].find(g => g && g.connected) : null;
    if (kol && Math.abs(kol.axes[2] || 0) > .2) { yaw -= kol.axes[2] * dt * 2.6; o.bakAl(yaw); }
    else if (!document.pointerLockElement && !p.gizli && Math.hypot(p.v.x, p.v.z) > 1) { const f = PK.aciF(yaw, p.yaw + PI); if (Math.abs(f) < 2.3) { yaw += f * Math.min(1, dt * 1.6); o.bakAl(yaw); } }
    const sx = Math.sin(yaw), sz = Math.cos(yaw), uzak = kam.aspect < 1 ? 4.6 : 3.8;
    let d = 0; while (d < uzak && !duvarda(R.x + sx * (d + .12), R.z + sz * (d + .12), .12)) d += .12;
    this.kd += (d - this.kd) * Math.min(1, dt * (d < this.kd ? 18 : 3));
    const u = Math.max(.35, this.kd), ebe = O.ben === O.ebe, yuk = kis((ebe ? 1.7 : 1.35) - pitch * 2.2 + (uzak - u) * .42, .5, 3.6), ileri = ebe ? 5 : 1.2;
    kam.fov = 62; kam.updateProjectionMatrix(); kam.up.set(0, 1, 0);
    kam.position.set(R.x + sx * u, R.y + yuk, R.z + sz * u); kam.lookAt(R.x - sx * ileri, R.y + (ebe ? -.05 : .35), R.z - sz * ileri);
    o.yon(yaw); O.ort.golge(R.x, 0, R.z, 13); return true;
  },
  /* kalabalık aynı hayvan, aynı renk; ebe kendi hayvanıyla başka renkte */
  kilik(tohum, i, kadro) {
    const r = PK.zar(tohum + 41), k = { hayvan: r.sec(PK.HAYVAN), renk: r() * PK.RENK.length | 0, ton: 0 };
    if (i == null || i !== ebeSec(tohum, kadro)) return k;
    return { hayvan: kadro[i].hayvan, renk: (k.renk + 3) % PK.RENK.length, ton: kadro[i].ton };
  },
  kurallar: [
    { b: 'Bir ebe var', y: 'Ebenin elinde mantar tabancası var. Diğerleri kalabalığa karışır.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8; Q.zemin(c, w, h, y, '#b9a9d9', '#8f7bb8'); Q.ayi(c, w * .16, y, 1.1, '#ff6b57', 'dur', t); Q.k(c, w * .24, y - 34, w * .1, 10, 4, '#e0574b'); for (let i = 0; i < 4; i++) Q.ayi(c, w * (.46 + i * .15), y, .8, '#b57bff', 'kos', t * .5 + i * .7); } },
    { b: 'Saklanıyorsan', y: 'Sahteler gibi davran. İş yap (+2), aşır (+1). Koşarsan belli olursun.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8; Q.zemin(c, w, h, y, '#b9a9d9', '#8f7bb8'); Q.k(c, w * .62, y - 54, w * .2, 54, 8, '#a9764e'); Q.ayi(c, w * .48, y, 1.05, '#b57bff', 'dur', t); Q.yazi(c, '+2', w * .72, h * .2 + Math.sin(t * 4) * 3, 32, '#fff', '#c98a00'); } },
    { b: 'Ebeysen: tık ya da E', y: 'Nişan al, vur. Sahteyi vurursan silah düşer. 3 yanlışta kaybedersin.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 2), al = u > .5; Q.zemin(c, w, h, y, '#b9a9d9', '#8f7bb8'); Q.ayi(c, w * .2, y, 1.05, '#ff6b57', 'dur', t); Q.k(c, w * (.3 + Math.min(u, .5)), y - 34, 14, 10, 5, '#c99a66'); Q.ayi(c, w * .82, y, 1, '#b57bff', al ? 'dur' : 'kos', t * .5); if (al) { Q.vurus(c, w * .77, y - 26, 16); Q.yazi(c, '✖', w * .82, h * .2, 30, '#fff', '#e2473a'); } } }
  ],
  dogum(O, i) { const r = PK.zar((O.tohum || 1) * 13 + i * 331 + 7), a = nokta(r); return [a[0], 0, a[1], r() * PI * 2]; },
  duvarlar() { return DUVARLAR; },
  kur(O) {
    const m = this, s = O.parca('sabit'), R = G.RAPIER;
    O.tutYok = true; O.itYok = true; O.ebe = ebeSec(O.tohum || 1, O.kadro || Array.from({ length: O.n || 4 }, () => ({ bot: true }))); m.yanlis = 0; m.dolum = 0; m.dusen = [0, 0]; m.atesO = 0; m.silah = null; m.izler = []; m.rol = false; m.kk = null; m.yT = 0; m.kd = null; m.ok = null; m.benimIs = -1; m.dolu = DURAK.map(() => 0); m.maske = (1 << 12) - 1; m.pirilti = null;
    s._c(R.ColliderDesc.cuboid(W, .5, H), { p: [0, -.5, 0] });
    DUVARLAR.forEach(([x, z, en, der]) => s._c(R.ColliderDesc.cuboid(en / 2, DUVAR / 2, der / 2), { p: [x, DUVAR / 2, z] }));
    DURAK.forEach((q, i) => { if (i < 6) s._c(R.ColliderDesc.cuboid(.8, .5, .2), { p: [q.x, .5, odaT(i) * (H - .15)] }); else s._c(R.ColliderDesc.cuboid(.3, .6, 1.15), { p: [q.x + q.k * .75, .6, q.z] }); });
    if (s.y) { this.dekor(s.y); this.kose(s.y); } s.bitir();
    m.kopya = [];
    for (let i = 0; i < KOPYA; i++) {
      const y = { L: yolYap(O.tohum || 1, i), i: 0, yaw: i, gec: 0, sers: -9, p: O.parca('kin', [0, -5, 0]) };
      y.p._c(R.ColliderDesc.capsule(K.H, K.R * .9), {}); const q = yer(y, 0); y.p.isinla(q.x, K.YUK, q.z); m.kopya.push(y);
    }
  },
  dekor(y) {
    const r = PK.zar(57), BAYRAK = ['#ff6b57', '#ffd451', '#3aa0ff', '#b57bff', '#4cc970'];
    y.kutu([W * 2 + 1.2, .5, H * 2 + 1.2], '#cdbfa6', { p: [0, -.25, 0], r: .22, alt: 0, pz: .95 });
    /* koridor: dama karo ve yolluk */
    for (let x = -W + .75; x < W; x += 1.5) for (const z of [-.85, .85]) y.kutu([1.46, .012, 1.66], (Math.round(x / 1.5) + (z > 0 ? 1 : 0)) % 2 ? '#e3d6bd' : '#c9b79a', { p: [x, .002, z], r: .004, alt: 0, pz: .95 });
    y.kutu([W * 2 - 1, .016, 1.1], '#c85f6b', { p: [0, .006, 0], r: .004, alt: 0, pz: .95 }); y.kutu([W * 2 - 1.2, .018, .8], '#d9727c', { p: [0, .008, 0], r: .004, alt: 0, pz: .95 });
    for (let i = 0; i < 6; i++) {
      const cx = odaX(i), t = odaT(i), cz = t * (KOR + H) / 2, boy = H - KOR - .3;
      /* parke ve halı */
      for (let k = 0; k < 10; k++) y.kutu([.86, .01, boy], k % 2 ? ZEMIN[i] : acik(ZEMIN[i], -.035), { p: [cx - 3.87 + k * .86, .003, cz], r: .003, alt: 0, pz: .95 });
      y.sil([2.2, 2.2], .012, '#fff2dc', { p: [cx, .012, cz], seg: 36, r: .004, alt: 0 }); y.sil([1.85, 1.85], .014, BOYA[i], { p: [cx, .016, cz], seg: 36, r: .004, alt: 0 });
      /* duvar boyası, alt lambri, süpürgelik */
      const pano = (x, z, en, der) => { y.kutu([en, DUVAR - .14, der], BOYA[i], { p: [x, (DUVAR - .14) / 2, z], r: .006, alt: .18 }); y.kutu([en + .03, .85, der + .03], '#b98a66', { p: [x, .43, z], r: .008, alt: .3 }); y.kutu([en + .06, .09, der + .06], '#8a5a48', { p: [x, .88, z], r: .02 }); };
      pano(cx, t * (H + .13), OX * 2 - .3, .04); for (const k of [-1, 1]) pano(cx + k * (OX - .16), cz, .04, boy);
      for (const k of [-1, 1]) pano(cx + k * (OX + 1.3) / 2, t * (KOR + .17), OX - 1.3, .04);
      /* iş köşesinin üstünde pencere ve perde */
      y.kutu([1.9, 1.15, .08], '#fff6e6', { p: [cx, 1.78, t * (H + .08)], r: .03 }); y.kutu([1.7, .97, .09], '#9fd4f5', { p: [cx, 1.78, t * (H + .075)], r: .02 }); y.kutu([.07, .97, .11], '#fff6e6', { p: [cx, 1.78, t * (H + .07)], r: .02 }); y.kutu([1.7, .07, .11], '#fff6e6', { p: [cx, 1.78, t * (H + .07)], r: .02 });
      for (const k of [-1, 1]) y.kutu([.34, 1.35, .14], t < 0 ? '#ef7f93' : '#f0b040', { p: [cx + k * 1.12, 1.74, t * (H + .02)], r: .1 });
      /* tablolar ve köşe lambaları */
      for (const k of [-1, 1]) { y.kutu([.06, .7, 1], '#8a5a48', { p: [cx + k * (OX - .2), 1.75, t * (KOR + 1.1)], r: .02 }); y.kutu([.07, .56, .86], r.sec(BAYRAK), { p: [cx + k * (OX - .22), 1.75, t * (KOR + 1.1)], r: .02 }); y.kure(.16, '#ffe9a8', { p: [cx + k * (OX - .28), 2.05, t * (H - 1.2)], seg: 12, seg2: 10, pz: 1 }); y.sil([.05, .05], .2, '#8a5a48', { p: [cx + k * (OX - .28), 1.82, t * (H - 1.2)], seg: 8, r: .015 }); }
    }
    /* duvar gövdeleri, üst pervaz, kapı sövesi */
    DUVARLAR.forEach(([x, z, en, der]) => { y.kutu([en, DUVAR, der], '#f4e4c8', { p: [x, DUVAR / 2, z], r: .04, alt: .25 }); y.kutu([en + .1, .14, der + .1], '#8a5a48', { p: [x, DUVAR + .02, z], r: .05 }); });
    for (const t of [-1, 1]) for (const cx of [-OX * 2, 0, OX * 2]) for (const k of [-1, 1]) y.kutu([.16, DUVAR, .42], '#a9764e', { p: [cx + k * 1.3, DUVAR / 2, t * KOR], r: .04, alt: .2 });
    /* koridor duvarında lambalar */
    for (let x = -W + 2.3; x < W - 2; x += 4.5) for (const t of [-1, 1]) if (![-9, 0, 9].some(c => Math.abs(x - c) < 1.8)) { y.kure(.17, '#ffe9a8', { p: [x, 1.9, t * (KOR - .24)], seg: 12, seg2: 10, pz: 1 }); y.kutu([.12, .22, .08], '#8a5a48', { p: [x, 1.68, t * (KOR - .18)], r: .02 }); }
    y.donel([[W * .34, -7], [W * .66, -5.2], [W * .95, -2.8], [W * 1.14, -1.1], [W * 1.16, -.42], [0, -.42]], '#a98a72', { seg: 34, s: [.96, 1, .76], pz: 1, alt: .5 });
    for (const k of [-1, 1]) { C.agac(y, [k * 15.5, -.4, -6], 1.5, r, '#f7a8d8'); C.cam(y, [k * 15.6, -.4, 5], 1.6, r); }
    for (let x = -12; x <= 12; x += 6) C.cam(y, [x, -.4, -12], 1.5 + r() * .5, r);
  },
  /* iş köşeleri ve dolaplar */
  kose(y) {
    const r = PK.zar(91);
    DURAK.forEach((q, i) => {
      if (i >= 6) { esya(y, q.oda, q.x + q.k * .75, q.z, q.k, r); return; }
      const x = q.x, t = odaT(i), z = t * (H - .12), o = -t * .12;
      y.sil([.9, .9], .014, '#ffe08a', { p: [x, .02, q.z], s: [1.5, 1, .8], seg: 28, r: .004, alt: 0 });
      y.kutu([1.6, .5, .4], '#a9764e', { p: [x, .25, z], r: .06, alt: .3 });
      if (i === 0) for (let k = -1; k <= 1; k++) { y.sil([.14, .1], .22, '#d9735a', { p: [x + k * .45, .62, z], seg: 12, r: .03 }); y.kure(.16, ['#ff8ac2', '#ffd451', '#b57bff'][k + 1], { p: [x + k * .45, .9, z], seg: 10, seg2: 8 }); }
      if (i === 1) { y.sil([.42, .42], .22, '#fff6e6', { p: [x, .62, z], seg: 24, r: .05 }); y.sil([.28, .28], .2, '#ff9fc0', { p: [x, .83, z], seg: 24, r: .05 }); y.kure(.08, '#e2473a', { p: [x, 1, z], seg: 10, seg2: 8 }); }
      if (i === 2) ['#5f9fd0', '#fff6e6', '#ef6a55'].forEach((c, k) => { for (let n = 0; n < 3 - k % 2; n++) y.kutu([.4, .09, .32], c, { p: [x - .48 + k * .48, .55 + n * .1, z], r: .04 }); });
      if (i === 3) for (let k = 0; k < 9; k++) y.kutu([.11, .42 + (k % 3) * .06, .28], ['#ef6a55', '#5f9fd0', '#7fbf6a', '#f0b040'][k % 4], { p: [x - .56 + k * .14, .72, z], r: .02 });
      if (i === 4) { y.kutu([.9, .7, .07], '#fff6e6', { p: [x, .9, z], r: .03 }); [['#ef6a55', -.22, 1], ['#5f9fd0', .05, .82], ['#f0b040', .25, 1.02]].forEach(([c, dx, yy]) => y.kure(.11, c, { p: [x + dx, yy, z + o * .5], s: [1.2, 1, .25], seg: 10, seg2: 8 })); }
      if (i === 5) { y.kure(.24, '#c9b29a', { p: [x - .25, .68, z], s: [1.2, .8, 1], seg: 14, seg2: 10 }); y.kure(.16, '#c9b29a', { p: [x + .05, .82, z], seg: 12, seg2: 10 }); for (const k of [-1, 1]) y.sil([.01, .06], .12, '#c9b29a', { p: [x + .05 + k * .09, .99, z], seg: 8, r: .01 }); y.sil([.18, .13], .1, '#5f9fd0', { p: [x + .5, .55, z], seg: 14, r: .02 }); }
    });
  },
  yeniIs(O, p) { let n = O.sans() * 6 | 0; if (n === p.is) n = (n + 1) % 6; p.is = n; p.il = 0; },
  durum(O) { return { p: O.oy.map(p => [p.sk || 0, p.is == null ? -1 : p.is, +(p.il || 0).toFixed(1)]), l: this.maske, e: [this.yanlis, Math.max(0, +(this.dolum - O.t).toFixed(1)), ...this.dusen] }; },
  say(O) { O.olay('say', this.durum(O)); },
  adim(O) {
    for (const p of O.oy) { if (p.uzak) continue; const g = p.gir, ebe = p.i === O.ebe; if (!p.bot) { if (g.egil) g.tut = 1; g.egil = 0; }
      p.hizK = ebe ? (O.t < GOZ ? 0 : g.tut ? .85 : .55) : g.tut ? KOS : YURU;
      if (ebe) { /* ebe nişan aldığı yöne döner */ if (!p.bot && g.a != null && (g.it || Math.hypot(g.x, g.z) < .1)) p.yaw = g.a + PI; continue; }
      const n = Math.hypot(p.v.x, p.v.z) < .5 ? durakta(p.p.x, p.p.z) : -1; if (n >= 0) p.yaw = DURAK[n].yaw; }
    for (const y of this.kopya) { const q = yer(y, O.t - y.gec); y.p.yer(q.x, K.YUK, q.z); y.q = q; }
  },
  olay(O, ad, d) {
    const m = this;
    if (ad === 'say') { d.p.forEach((v, i) => { const p = O.oy[i]; if (p) { p.sk = v[0]; p.is = v[1]; p.il = v[2]; } }); m.maske = d.l; m.yanlis = d.e[0]; m.dolum = d.e[1] ? O.t + d.e[1] : 0; m.dusen = [d.e[2], d.e[3]]; return; }
    if (ad === 'isbitti') { if (O.sahne && d[0] === O.ben) { PK.UI.yazi(d[1] < 6 ? 'İş tamam: +2' : 'Aşırdın: +1', -1, '#2f9e6b'); PK.ses('tac', .7); } return; }
    if (ad !== 'ates') return;
    const [x, z, bx, bz, tur, k, kalan] = d, ben = O.ben === O.ebe;
    if (tur === 2) { const y = m.kopya[k]; y.gec += 1.2; y.sers = O.t; }
    if (!O.sahne) return;
    /* mantarın izi */
    const u = Math.hypot(bx - x, bz - z) || .1, e = new T.Mesh(new T.BoxGeometry(.05, .05, u), new T.MeshBasicMaterial({ color: '#fff2c4', transparent: true }));
    e.position.set((x + bx) / 2, K.YUK + .15, (z + bz) / 2); e.rotation.y = Math.atan2(bx - x, bz - z); O.sahne.add(e); m.izler.push({ e, t: O.t });
    PK.ses('firlat', ben ? 1 : .6); O.efekt.toz(bx, K.YUK, bz, tur ? 12 : 5, tur === 1 ? '#ffd451' : '#fff', 1);
    if (tur === 1) PK.UI.yazi(ben ? 'Buldun! +3' : 'Ebe birini buldu', -1, ben ? '#2f9e6b' : '#e2473a');
    if (tur === 2) { PK.ses('tut', .8); PK.UI.yazi(kalan ? (ben ? 'Yanlış! Silah düştü · ' : 'Ebe yanıldı · ') + kalan + ' hak kaldı' : 'Ebe 3 kez yanıldı!', -1, '#e2473a'); }
  },
  /* ebenin atışı: baktığı yönde, duvarın önündeki ilk hayvan */
  ates(O, p) {
    const m = this, a = !p.bot && p.gir.a != null ? p.gir.a + PI : p.yaw, dx = Math.sin(a), dz = Math.cos(a), x = p.p.x, z = p.p.z;
    let son = 0; while (son < MENZIL && !duvarda(x + dx * (son + .15), z + dz * (son + .15), 0)) son += .15;
    let en = son, hedef = null, kk = -1;
    const bak = (hx, hz) => { const rx = hx - x, rz = hz - z, ile = rx * dx + rz * dz; return ile > .3 && ile < en && Math.abs(rx * dz - rz * dx) < .55 ? ile : 0; };
    for (const o of O.oy) if (o !== p && o.canli && !o.gizli) { const i = bak(o.p.x, o.p.z); if (i) { en = i; hedef = o; kk = -1; } }
    m.kopya.forEach((y, k) => { if (!y.q) return; const i = bak(y.q.x, y.q.z); if (i) { en = i; kk = k; hedef = null; } });
    let tur = 0;
    if (hedef) { tur = 1; p.sk = (p.sk || 0) + 3; m.dolum = O.t + 1.2; }
    else if (kk >= 0) { tur = 2; m.yanlis++; m.dolum = O.t + BEKLEME; m.dusen = [+(x + dx * .5).toFixed(2), +(z + dz * .5).toFixed(2)]; }
    else m.dolum = O.t + .8;
    O.olay('ates', [+x.toFixed(2), +z.toFixed(2), +(x + dx * en).toFixed(2), +(z + dz * en).toFixed(2), tur, kk, HAK - m.yanlis]);
    if (hedef) O.ele(hedef, 'yakalandi');
    m.say(O);
  },
  hakem(O, dt) {
    const m = this, t = O.t, ebe = O.oy[O.ebe];
    for (const p of O.oy) {
      if (!p.canli) continue;
      if (p.p.y < -3) O.dogur(p, .5, m.dogum(O, p.i));
      if (p === ebe) continue;
      p.sagT = (p.sagT || 0) + dt; if (p.sagT > 15) { p.sagT = 0; p.sk = (p.sk || 0) + 1; }
      /* iş ve aşırma: yerinde kıpırdamadan dur */
      if (p.is == null || p.is < 0) m.yeniIs(O, p);
      const n = !p.gizli && Math.hypot(p.v.x, p.v.z) < .5 ? durakta(p.p.x, p.p.z) : -1, olur = n >= 0 && (n === p.is || (n >= 6 && !!(m.maske & (1 << (n - 6)))));
      p.il = olur ? (p.il || 0) + dt : 0;
      if (olur && p.il > (n < 6 ? IS_SURE : ASIR_SURE)) {
        p.il = 0; if (n < 6) { p.sk = (p.sk || 0) + 2; m.yeniIs(O, p); } else { p.sk = (p.sk || 0) + 1; m.maske &= ~(1 << (n - 6)); m.dolu[n] = t + DOLDUR; }
        O.olay('isbitti', [p.i, n]); m.say(O);
      }
    }
    for (let n = 6; n < DURAK.length; n++) if (!(m.maske & (1 << (n - 6))) && t > m.dolu[n]) m.maske |= 1 << (n - 6);
    const bas = ebe.gir.it && !m.atesO; m.atesO = ebe.gir.it;
    if (bas && ebe.canli && !ebe.gizli && t > GOZ && t >= m.dolum) m.ates(O, ebe);
    m.yT -= dt; if (m.yT < 0) { m.yT = .3; m.say(O); }
    const kalan = O.oy.filter(p => p !== ebe && p.canli);
    if (m.yanlis >= HAK || !kalan.length || t > m.sure) {
      const puan = i => (O.oy[i].sk || 0), yakalanan = O.oy.filter(p => p !== ebe && !p.canli).sort((a, b) => b.elT - a.elT).map(p => [p.i]);
      O.bitti = !kalan.length ? [[ebe.i], ...yakalanan] : [...PK.sirala(kalan.map(p => p.i), puan), ...yakalanan, [ebe.i]];
    }
  },
  /* puanlar gizli; ebenin kalan hakkı herkese açık */
  deger(O, p, son) { if (son) return (p.sk || 0) + ' puan'; return p.i === O.ebe ? '♥'.repeat(Math.max(0, HAK - this.yanlis)) || '✖' : p.i === O.ben ? p.sk || 0 : '?'; },
  /* bot ebe: gezer, ara sıra gördüğü birine ateş eder */
  botEbe(O, p, dt) {
    const m = this, z = p.z, g = p.gir, ben = [p.p.x, p.p.z]; g.tut = 0;
    if (O.t < GOZ) { B.dur(p); return; }
    if (z.sira == null) z.sira = O.t + 3 + O.sans() * 3;
    if (O.t > z.sira && O.t >= m.dolum) {
      const gorur1 = (x, y) => Math.hypot(x - ben[0], y - ben[1]) < 7 && gorur(ben[0], ben[1], x, y);
      const gercek = O.oy.filter(o => o !== p && o.canli && !o.gizli && gorur1(o.p.x, o.p.z)), kosan = gercek.find(o => Math.hypot(o.v.x, o.v.z) > 3.6);
      const sahte = m.kopya.filter(y => y.q && gorur1(y.q.x, y.q.z));
      let h = kosan || (gercek.length && O.sans() < .5 + z.bec * .3 ? gercek[O.sans() * gercek.length | 0] : null);
      h = h ? h.p : sahte.length ? sahte[O.sans() * sahte.length | 0].q : null;
      if (h) { p.yaw = Math.atan2(h.x - ben[0], h.z - ben[1]); B.dur(p); B.it(p); z.sira = O.t + 6 + O.sans() * 5; return; }
    }
    if (!z.yol || !z.yol.length) z.yol = rota(ben, nokta(O.sans), O.sans);
    if (B.git(p, z.yol[0][0], z.yol[0][1], 1, O) < .45) z.yol.shift();
  },
  bot(O, p, dt) {
    if (p.i === O.ebe) { this.botEbe(O, p, dt); return; }
    const z = p.z, g = p.gir, ben = [p.p.x, p.p.z];
    if (!z.yol || !z.yol.length || B.karar(p, dt, 9)) { const s = O.sans(), q = s < .5 && p.is >= 0 ? DURAK[p.is] : s < .7 ? DURAK[6 + (O.sans() * 12 | 0)] : null; z.yol = rota(ben, q ? [q.x, q.z] : O.sans() < .55 ? alanNokta(O.sans, alan(ben)) : nokta(O.sans), O.sans); z.bekle = O.sans() < .3 ? .4 + O.sans() * 1.5 : 0; }
    g.tut = 0;
    if (p.il > 0) { B.dur(p); return; }
    if (z.bekle > 0) { z.bekle -= dt; B.dur(p); } else if (B.git(p, z.yol[0][0], z.yol[0][1], 1, O) < .45) z.yol.shift();
  },
  kare(O, dt) {
    const m = this; if (!O.sahne) return;
    if (!m.kk) {
      const b = m.kilik(O.tohum);
      m.kk = m.kopya.map(() => { const k = new PK.Karakter(b.hayvan, PK.RENK[b.renk], b.ton); O.sahne.add(k.kok); return { k, s: { x: 0, y: K.YUK, z: 0, q: new T.Quaternion(), v: new T.Vector3(), durum: 0, yerde: true, egik: 0, itT: 9, tuttugu: -1, zy: 0 } }; });
    }
    const up = m.up || (m.up = new T.Vector3(0, 1, 0));
    m.kopya.forEach((y, i) => { const q = y.q; if (!q) return; const { k, s } = m.kk[i], sers = O.t - y.sers < 1; s.x = q.x; s.z = q.z; s.q.setFromAxisAngle(up, q.yaw); s.v.set(sers ? 0 : q.vx, 0, sers ? 0 : q.vz); s.durum = sers ? D.SERSEM : 0; k.poz = q.is && !sers ? 'alkis' : null; k.kare(s, dt); });
    /* iş başında duran gerçek oyuncu da aynı hareketi yapar */
    if (PK.ST && PK.ST.faz === 'oyun' && O.kar) O.oy.forEach((p, i) => { const R = p.R, k = O.kar[i]; if (R && k && i !== O.ebe) k.poz = Math.hypot(R.v.x, R.v.z) < .5 && durakta(R.x, R.z) >= 0 && !R.durum ? 'alkis' : null; });
    /* dolaplardaki parıltı: alınınca söner */
    if (!m.pirilti) { const g = new T.OctahedronGeometry(.14), mal = new T.MeshBasicMaterial({ color: '#ffe36b' }); m.pirilti = DURAK.slice(6).map(q => { const e = new T.Mesh(g, mal); e.position.set(q.x + q.k * .45, 1.3, q.z); O.sahne.add(e); return e; }); }
    m.pirilti.forEach((e, n) => { e.visible = !!(m.maske & (1 << n)); e.rotation.y = O.t * 2 + n; e.position.y = 1.3 + Math.sin(O.t * 3 + n) * .07; });
    /* mantar izleri söner */
    m.izler = m.izler.filter(i => { const a = 1 - (O.t - i.t) / .35; i.e.material.opacity = Math.max(0, a); if (a <= 0) { O.sahne.remove(i.e); i.e.geometry.dispose(); i.e.material.dispose(); } return a > 0; });
    /* tabanca: elde ya da yerde */
    const ebe = O.oy[O.ebe]; if (!ebe || !ebe.R) return; const R = ebe.R, ben = O.ben === O.ebe;
    if (!m.silah) { m.silah = tabanca(); O.sahne.add(m.silah); }
    const yerde = m.dolum - O.t > 1.5;
    m.silah.visible = ebe.canli && !ebe.gizli;
    if (yerde) { m.silah.position.set(m.dusen[0], .14, m.dusen[1]); m.silah.rotation.set(0, 1.2, PI / 2); }
    else { const v = m.ileri || (m.ileri = new T.Vector3()); v.set(0, 0, 1).applyQuaternion(R.q); const a = Math.atan2(v.x, v.z); m.silah.position.set(R.x - Math.cos(a) * .48 + Math.sin(a) * .28, R.y + .02, R.z + Math.sin(a) * .48 + Math.cos(a) * .28); m.silah.rotation.set(0, a, 0); }
    if (!m.rol && !O.dur) { m.rol = true; PK.UI.yazi(ben ? 'Sen ebesin: hepsini bul!' : 'Saklan! Ebe: ' + (O.kadro[O.ebe].ad || 'biri'), -1, ben ? '#e2473a' : '#7b5cd6'); }
    /* ebenin nişangâhı ve gözleri kapalı perdesi */
    if (ben && PK.ST && PK.ST.faz === 'oyun') {
      if (!m.nisan) { m.nisan = document.createElement('div'); m.nisan.style.cssText = 'position:fixed;left:50%;top:50%;width:18px;height:18px;margin:-12px;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 2px rgba(40,20,60,.6);pointer-events:none;z-index:4'; document.body.appendChild(m.nisan);
        m.perde = document.createElement('div'); m.perde.style.cssText = 'position:fixed;inset:0;background:#2a1a45;color:#fff;display:flex;align-items:center;justify-content:center;font:900 34px Nunito,system-ui,sans-serif;text-align:center;pointer-events:none;z-index:4'; document.body.appendChild(m.perde); }
      const kapali = O.t < GOZ && !O.dur; m.perde.style.display = kapali ? 'flex' : 'none'; if (kapali) m.perde.textContent = 'Gözlerin kapalı, saklanıyorlar… ' + Math.ceil(GOZ - O.t);
      m.nisan.style.display = ebe.canli && !kapali && !O.bitti ? 'block' : 'none'; m.nisan.style.opacity = O.t < m.dolum ? .3 : 1;
    } else this.perdeSil();
    /* yalnız sana görünen iş oku */
    const me = O.oy[O.ben]; if (ben || !me || me.is == null || me.is < 0) return;
    if (!m.ok) { m.ok = new T.Mesh(new T.ConeGeometry(.28, .55, 16), new T.MeshBasicMaterial({ color: '#ffd23f', depthTest: false, transparent: true, opacity: .85 })); m.ok.rotation.x = PI; m.ok.renderOrder = 8; O.sahne.add(m.ok); }
    const q = DURAK[me.is]; m.ok.visible = me.canli; m.ok.position.set(q.x, 3.1 + Math.sin(O.t * 4) * .15, q.z);
    if (m.benimIs !== me.is && O.t > 3) { m.benimIs = me.is; PK.UI.yazi(IS[me.is] + ' · ' + ODA_AD[me.is], -1, '#7b5cd6'); }
  },
  perdeSil() { if (this.nisan) { this.nisan.remove(); this.perde.remove(); this.nisan = this.perde = null; } },
  kapat() { this.perdeSil(); if (this.kk) this.kk.forEach(x => x.k.at()); this.kk = null; }
});
})(typeof window !== 'undefined' ? window : globalThis);
