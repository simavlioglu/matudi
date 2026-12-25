/* DÜĞÜN HIRSIZI: hırsızlar davetlilerin arasında altın kaçırır; bekçinin 3 yakalama hakkı var. Halay başlayınca herkes katılır. */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, K = PK.K, C = PK.dekor, kis = PK.kis, PI = Math.PI;
const W = 11.5, H = 8.5, SAHTE = 12, YURU = .4, KOS = .9, HIZ = K.HIZ * YURU;
const GOZ = 5, HAK = 3, ERIM = 1.6, AL = 1.8, VER = 1, HALKA = 3.3, HALAY = [20, 48, 76], HSURE = 14, DONUS = 5.5;
/* altın masaları duvara yaslı; davetliler duvar içinde düz yürür, masaya takılmaz */
const MASA = [[-5.5, -1], [5.5, -1], [-5.5, 1], [5.5, 1]].map(([x, t]) => ({ x, z: t * (H - 1.6), mz: t * (H - .55), t }));
const KAPI = { x: -W + 1, z: 0 };
const masada = (x, z) => MASA.findIndex(q => Math.abs(q.x - x) < 1.3 && Math.abs(q.z - z) < .8);
const kapida = (x, z) => Math.hypot(x - KAPI.x, z - KAPI.z) < 1.2;
const halkada = (x, z) => Math.abs(Math.hypot(x, z) - HALKA) < 1.2;
const halay = t => HALAY.findIndex(s => t >= s && t < s + HSURE);
const nokta = r => [(r() - .5) * (W - 1.3) * 2, (r() - .5) * (H - 2) * 2];

/* sahte davetlilerin yeri yalnız tohum ve saatten çıkar: ağdan veri gitmez */
function yolYap(tohum, i) {
  const r = PK.zar(tohum * 37 + i * 911 + 3), L = [];
  let t = 0, a = nokta(r);
  while (t < 120) {
    const bek = .3 + r() * r() * 2.4; L.push([t, t + bek, a, a]); t += bek;
    const s = r(), m = s < .3 ? MASA[r() * MASA.length | 0] : null;
    const b = m ? [m.x + (r() - .5) * 2, m.z] : s < .4 ? [KAPI.x, KAPI.z + (r() - .5)] : nokta(r);
    const sure = Math.max(.05, Math.hypot(b[0] - a[0], b[1] - a[1]) / HIZ); L.push([t, t + sure, a, b]); t += sure; a = b;
    const kal = m ? AL + r() * .6 : s < .4 ? VER + r() * .5 : 0;
    if (kal) { L.push([t, t + kal, a, a, m ? (m.t < 0 ? PI : 0) : -PI / 2]); t += kal; }
  }
  return L;
}
function yolda(y, t) {
  if (t < y.L[y.i][0]) y.i = 0;
  while (y.i < y.L.length - 1 && t > y.L[y.i][1]) y.i++;
  const s = y.L[y.i], u = kis((t - s[0]) / (s[1] - s[0]), 0, 1), a = s[2], b = s[3];
  return { x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, git: a !== b ? b : null, yon: s[4] };
}
function yer(y, t) {
  const tp = t - HALAY.reduce((n, s) => n + kis(t - s, 0, HSURE), 0), h = halay(t);
  let x, z, yaw = null, hiz = 0, oyna = false, is = false;
  if (h < 0) {
    const q = yolda(y, tp); x = q.x; z = q.z; is = q.yon != null;
    if (q.git) { yaw = Math.atan2(q.git[0] - x, q.git[1] - z); hiz = HIZ; } else yaw = q.yon;
  } else {
    /* halkaya yürü, dön, yerine dön */
    const u = t - HALAY[h], A = yolda(y, tp), a0 = Math.atan2(A.z, A.x), r0 = [Math.cos(a0) * HALKA, Math.sin(a0) * HALKA];
    const g = Math.hypot(r0[0] - A.x, r0[1] - A.z) / HIZ, son = HSURE - DONUS, w = .42;
    const git = (p, q, k) => { x = p[0] + (q[0] - p[0]) * k; z = p[1] + (q[1] - p[1]) * k; yaw = Math.atan2(q[0] - p[0], q[1] - p[1]); hiz = HIZ; };
    if (u < g) git([A.x, A.z], r0, u / g);
    else if (u < son) { const a = a0 + (u - g) * w; x = Math.cos(a) * HALKA; z = Math.sin(a) * HALKA; yaw = Math.atan2(-x, -z); hiz = w * HALKA; oyna = true; }
    else { const a = a0 + (son - g) * w; git([Math.cos(a) * HALKA, Math.sin(a) * HALKA], [A.x, A.z], (u - son) / DONUS); }
  }
  if (yaw != null) y.yaw = yaw;
  return { x, z, yaw: y.yaw, is, oyna, vx: hiz ? Math.sin(y.yaw) * hiz : 0, vz: hiz ? Math.cos(y.yaw) * hiz : 0 };
}

/* bekçi: çok turlu oyunda sırayla döner, tek oyunda tohumdan çıkar */
function ebeSec(tohum, kadro) {
  const n = kadro.length, insan = kadro.map((b, i) => b.bot ? -1 : i).filter(i => i >= 0), S = PK.ST;
  const sira = S && S.top > 1 ? S.tur | 0 : tohum >>> 0;
  if (insan.length > 1) return insan[sira % insan.length];
  return sira % n;
}
const bosKadro = O => O.kadro || Array.from({ length: O.n || 4 }, () => ({ bot: true }));

/* bekçi şapkası */
function sapka() {
  const g = new T.Group(), ekle = (geo, c, y, z) => { const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: .7 })); m.position.set(0, y, z || 0); m.castShadow = true; g.add(m); };
  ekle(new T.CylinderGeometry(.3, .34, .22, 18), '#35508c', .11); ekle(new T.CylinderGeometry(.33, .33, .05, 18), '#22365f', .02, .12); ekle(new T.SphereGeometry(.07, 10, 8), '#ffd23f', .12, .32);
  return g;
}

PK.oyun({
  id: 'dugun', raund: 3, ad: 'Düğün Hırsızı', alt: 'Altını kaçır, bekçiye yakalanma', renk: '#d9577a', renk2: '#ffd6e0', sure: 100, ortam: 'aksam', muzik: 262, tozRenk: '#f2e6cf', etiketY: .6,
  tuslar: [['Sol tık / E', 'Yakala (bekçi)'], ['Shift', 'Koş (belli olursun)']], tusAd: ['Zıpla', 'Yakala', 'Koş', 'Koş'], hareketAd: 'Yürü',
  kamera: { yon: [0, 1.35, 1], min: 24, max: 34, fov: 42, h: [0, 0, 0] },
  /* sabit kuş bakışı: kamera oyuncuları ele vermesin */
  kam(O, kam, dt, o) {
    const d = kis(31 / Math.min(1.25, kam.aspect), 25, 46);
    kam.fov = 42; kam.updateProjectionMatrix(); kam.up.set(0, 1, 0); kam.position.set(0, d * .8, d * .6); kam.lookAt(0, 0, .6);
    o.yon(0); O.ort.golge(0, 0, 0, 13); return true;
  },
  /* davetliler aynı hayvan, aynı renk; bekçi kendi hayvanıyla başka renkte */
  kilik(tohum, i, kadro) {
    const r = PK.zar(tohum + 43), k = { hayvan: r.sec(PK.HAYVAN), renk: r() * PK.RENK.length | 0, ton: 0 };
    if (i == null || i !== ebeSec(tohum, kadro)) return k;
    return { hayvan: kadro[i].hayvan, renk: (k.renk + 3) % PK.RENK.length, ton: kadro[i].ton };
  },
  kurallar: [
    { b: 'Davetli gibi davran', y: 'Altın masasında dur, al. Sol kapıda dur, kaçır (+3). Koşarsan belli olursun.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8; Q.zemin(c, w, h, y, '#e8c7a0', '#b98a62'); Q.k(c, w * .62, y - 26, w * .22, 26, 8, '#fff6e6'); for (let i = 0; i < 3; i++) Q.y(c, w * (.66 + i * .07), y - 33, 9, '#ffd23f'); Q.ayi(c, w * .42, y, 1.05, '#b57bff', 'dur', t); Q.yazi(c, '+3', w * .2, h * .22 + Math.sin(t * 4) * 3, 32, '#fff', '#c98a00'); } },
    { b: 'Halay başlayınca katıl', y: 'Ortadaki halkaya gir ve dön (+1). Katılmayan göze batar.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8; Q.zemin(c, w, h, y, '#e8c7a0', '#b98a62'); for (let i = 0; i < 4; i++) Q.ayi(c, w * (.22 + i * .19), y, .85, '#b57bff', 'sevin', t * .6 + i * .15); Q.yazi(c, '♪', w * .12, h * .25 + Math.sin(t * 5) * 4, 34, '#fff', '#d9577a'); } },
    { b: 'Bekçiysen: tık ya da E', y: 'Yanına gidip dokun. Yanlış kişiye 3 kez dokunursan kaybedersin.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 2); Q.zemin(c, w, h, y, '#e8c7a0', '#b98a62'); Q.ayi(c, w * (.2 + Math.min(u, .5) * .7), y, 1.05, '#35508c', u < .5 ? 'kos' : 'it', t); Q.ayi(c, w * .72, y, 1, '#b57bff', 'dur', t); if (u > .5) Q.vurus(c, w * .66, y - 26, 16); Q.yazi(c, '♥♥♥', w * .5, h * .2, 26, '#fff', '#e2473a'); } }
  ],
  dogum(O, i) { const r = PK.zar((O.tohum || 1) * 17 + i * 353 + 11), a = nokta(r); return [a[0], 0, a[1], r() * PI * 2]; },
  duvarlar() { return [[0, -H - .2, W * 2 + .8, .4], [0, H + .2, W * 2 + .8, .4], [-W - .2, 0, .4, H * 2], [W + .2, 0, .4, H * 2]]; },
  kur(O) {
    const m = this, s = O.parca('sabit'), R = G.RAPIER;
    O.tutYok = true; O.itYok = true; O.ebe = ebeSec(O.tohum || 1, bosKadro(O));
    m.yanlis = 0; m.dolum = 0; m.altin = 0; m.yT = 0; m.atesO = 0; m.hNo = -1; m.kk = null; m.ek = null; m.rol = false;
    s._c(R.ColliderDesc.cuboid(W, .5, H), { p: [0, -.5, 0] });
    this.duvarlar().forEach(([x, z, en, der]) => s._c(R.ColliderDesc.cuboid(en / 2, 1.2, der / 2), { p: [x, 1.2, z] }));
    MASA.forEach(q => s._c(R.ColliderDesc.cuboid(1.2, .5, .45), { p: [q.x, .5, q.mz] }));
    if (s.y) this.dekor(s.y); s.bitir();
    m.kopya = [];
    for (let i = 0; i < SAHTE; i++) {
      const y = { L: yolYap(O.tohum || 1, i), i: 0, yaw: i, sers: -9, p: O.parca('kin', [0, -5, 0]) };
      y.p._c(R.ColliderDesc.capsule(K.H, K.R * .9), {}); const q = yer(y, 0); y.p.isinla(q.x, K.YUK, q.z); m.kopya.push(y);
    }
  },
  dekor(y) {
    const r = PK.zar(63), RENK = ['#ff8fa3', '#ffd451', '#7fc4f0', '#b99cf0', '#8fd6a0'];
    y.kutu([W * 2 + 1.4, .5, H * 2 + 1.4], '#c9a981', { p: [0, -.25, 0], r: .22, alt: 0, pz: .95 });
    for (let x = -W + 1; x < W; x += 2) y.kutu([1.96, .01, H * 2], Math.round((x + W) / 2) % 2 ? '#ecd9b8' : '#e4cda8', { p: [x, .003, 0], r: .003, alt: 0, pz: .95 });
    /* halay pisti */
    for (const [rr, c, yy] of [[4.5, '#d9727c', .012], [4.1, '#f6e3c4', .016], [2.4, '#f2c6cf', .02], [.9, '#d9727c', .024]]) y.sil([rr, rr], .012, c, { p: [0, yy, 0], seg: 48, r: .004, alt: 0 });
    for (const [x, z, en, der] of this.duvarlar()) { const h = z > 1 ? .5 : 1.3; y.kutu([en, h, der], '#f4e4c8', { p: [x, h / 2, z], r: .06, alt: .25 }); y.kutu([en + .08, .12, der + .08], '#b98a66', { p: [x, h, z], r: .04 }); }
    MASA.forEach(q => {
      y.kutu([2.4, .7, .9], '#fff6ee', { p: [q.x, .36, q.mz], r: .14, alt: .25 }); y.kutu([2.46, .1, .96], '#f29ab0', { p: [q.x, .72, q.mz], r: .04 });
      for (let i = 0; i < 8; i++) y.sil([.16, .16], .07, '#ffcf3f', { p: [q.x - .8 + (i % 4) * .53 + r() * .1, .82 + (i > 3 ? .07 : 0), q.mz + (r() - .5) * .3], seg: 14, r: .025 });
      y.sil([1.1, 1.1], .012, '#ffe08a', { p: [q.x, .02, q.z], s: [1.3, 1, .7], seg: 28, r: .004, alt: 0 });
    });
    /* kaçış kapısı ve halısı */
    y.kutu([1.9, .02, 2.2], '#8fd6a0', { p: [KAPI.x - .05, .02, 0], r: .008, alt: 0 });
    for (const k of [-1, 1]) { y.kutu([.4, 2.4, .35], '#8a5a48', { p: [-W - .1, 1.2, k * 1.25], r: .08, alt: .2 }); y.kure(.24, '#ff8fa3', { p: [-W - .1, 2.55, k * 1.25], seg: 12, seg2: 10 }); }
    y.kutu([.35, .35, 2.9], '#8a5a48', { p: [-W - .1, 2.4, 0], r: .08 });
    /* davul, balonlar, ağaçlar */
    y.sil([.55, .55], .6, '#d9735a', { p: [W - .9, .45, 0], q: PK.eul(0, 0, PI / 2), seg: 24, r: .08 }); y.sil([.5, .5], .64, '#fff0dc', { p: [W - .9, .45, 0], q: PK.eul(0, 0, PI / 2), seg: 24, r: .03 });
    for (const x of [-W - .2, W + .2]) for (const z of [-H - .2, H + .2]) for (let i = 0; i < 4; i++) y.kure(.3, r.sec(RENK), { p: [x + (r() - .5) * .7, 1.9 + r() * .8, z + (r() - .5) * .7], s: [1, 1.2, 1], seg: 12, seg2: 10 });
    for (let x = -W + 1; x <= W - 1; x += 1.1) y.kure(.14, RENK[Math.round(x + W) % RENK.length], { p: [x, 2.1 - Math.abs(Math.sin(x * .7)) * .35, -H - .2], seg: 8, seg2: 6, pz: 1 });
    for (const k of [-1, 1]) { C.agac(y, [k * (W + 2), -.4, -5], 1.4, r, '#f7a8d8'); C.cam(y, [k * (W + 2), -.4, 4], 1.5, r); }
  },
  durum(O) { return { p: O.oy.map(p => [p.sk || 0, p.yk || 0]), e: [this.yanlis, Math.max(0, +(this.dolum - O.t).toFixed(1)), this.altin] }; },
  say(O) { O.olay('say', this.durum(O)); },
  adim(O) {
    for (const p of O.oy) {
      if (p.uzak) continue; const g = p.gir;
      if (!p.bot) { if (g.egil) g.tut = 1; g.egil = 0; }
      p.hizK = p.i === O.ebe ? (O.t < GOZ ? 0 : g.tut ? .85 : .6) : g.tut ? KOS : YURU;
    }
    for (const y of this.kopya) { const q = yer(y, O.t); y.p.yer(q.x, K.YUK, q.z); y.q = q; }
  },
  olay(O, ad, d) {
    const m = this;
    if (ad === 'say') { d.p.forEach((v, i) => { const p = O.oy[i]; if (p) { p.sk = v[0]; p.yk = v[1]; } }); m.yanlis = d.e[0]; m.dolum = d.e[1] ? O.t + d.e[1] : 0; m.altin = d.e[2]; return; }
    if (ad === 'aldi') { if (O.sahne && d === O.ben) { PK.UI.yazi('Altın cebinde: kapıya git', -1, '#c98a00'); PK.ses('tac', .7); } return; }
    if (ad === 'kacti') { if (O.sahne) { PK.UI.yazi(d === O.ben ? 'Kaçırdın: +3' : 'Bir altın kaçırıldı!', -1, d === O.ben ? '#2f9e6b' : '#c98a00'); PK.ses('tac', .8); } return; }
    if (ad !== 'dokun') return;
    const [x, z, tur, k, kalan] = d, ben = O.ben === O.ebe;
    if (tur === 2 && m.kopya[k]) m.kopya[k].sers = O.t;
    if (!O.sahne) return;
    O.efekt.toz(x, K.YUK, z, tur ? 12 : 4, tur === 1 ? '#ffd451' : '#fff', 1);
    if (tur === 1) PK.UI.yazi(ben ? 'Hırsızı yakaladın!' : 'Bekçi bir hırsız yakaladı', -1, ben ? '#2f9e6b' : '#e2473a');
    if (tur === 2) { PK.ses('tut', .8); PK.UI.yazi(kalan ? (ben ? 'O davetliydi! ' : 'Bekçi yanıldı · ') + kalan + ' hak kaldı' : 'Bekçinin hakkı bitti!', -1, '#e2473a'); }
  },
  /* bekçinin önündeki en yakın hayvana dokunması */
  dokun(O, p) {
    const m = this, x = p.p.x, z = p.p.z, fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
    let en = ERIM, hedef = null, kk = -1;
    const bak = (hx, hz) => { const dx = hx - x, dz = hz - z, d = Math.hypot(dx, dz); return d < en && (d < .9 || (dx * fx + dz * fz) / d > .3) ? d : -1; };
    for (const o of O.oy) if (o !== p && o.canli && !o.gizli) { const d = bak(o.p.x, o.p.z); if (d >= 0) { en = d; hedef = o; } }
    m.kopya.forEach((y, k) => { if (!y.q) return; const d = bak(y.q.x, y.q.z); if (d >= 0) { en = d; kk = k; hedef = null; } });
    let tur = 0, hx = x + fx, hz = z + fz;
    if (hedef) { tur = 1; hx = hedef.p.x; hz = hedef.p.z; p.sk = (p.sk || 0) + 3; m.dolum = O.t + 1.2; }
    else if (kk >= 0) { tur = 2; hx = m.kopya[kk].q.x; hz = m.kopya[kk].q.z; m.yanlis++; m.dolum = O.t + 3; }
    else m.dolum = O.t + .6;
    O.olay('dokun', [+hx.toFixed(2), +hz.toFixed(2), tur, kk, HAK - m.yanlis]);
    if (hedef) O.ele(hedef, 'yakalandi');
    m.say(O);
  },
  hakem(O, dt) {
    const m = this, t = O.t, ebe = O.oy[O.ebe], h = halay(t);
    for (const p of O.oy) {
      if (!p.canli) continue;
      if (p.p.y < -3) O.dogur(p, .5, m.dogum(O, p.i));
      if (p === ebe || p.gizli) continue;
      if (h >= 0) { if (halkada(p.p.x, p.p.z) && Math.hypot(p.v.x, p.v.z) > .5) p.hl = (p.hl || 0) + dt; p.il = 0; continue; }
      if (p.hl > 4) p.sk = (p.sk || 0) + 1;
      p.hl = 0;
      const dur = Math.hypot(p.v.x, p.v.z) < .5, olur = dur && (p.yk ? kapida(p.p.x, p.p.z) : masada(p.p.x, p.p.z) >= 0);
      p.il = olur ? (p.il || 0) + dt : 0;
      if (olur && p.il > (p.yk ? VER : AL)) {
        p.il = 0;
        if (p.yk) { p.yk = 0; p.sk = (p.sk || 0) + 3; m.altin++; O.olay('kacti', p.i); } else { p.yk = 1; O.olay('aldi', p.i); }
        m.say(O);
      }
    }
    const bas = ebe.gir.it && !m.atesO; m.atesO = ebe.gir.it;
    if (bas && ebe.canli && !ebe.gizli && t > GOZ && t >= m.dolum) m.dokun(O, ebe);
    m.yT -= dt; if (m.yT < 0) { m.yT = .3; m.say(O); }
    const hirsiz = O.oy.filter(p => p !== ebe), kalan = hirsiz.filter(p => p.canli);
    if (m.yanlis >= HAK || !kalan.length || !ebe.canli || t > m.sure) {
      const yakalanan = hirsiz.filter(p => !p.canli).sort((a, b) => b.elT - a.elT).map(p => [p.i]), serbest = PK.sirala(kalan.map(p => p.i), i => O.oy[i].sk || 0);
      O.bitti = !kalan.length ? [[ebe.i], ...yakalanan] : m.yanlis >= HAK ? [...serbest, ...yakalanan, [ebe.i]] : [...serbest, [ebe.i], ...yakalanan];
    }
  },
  deger(O, p, son) { if (son) return p.i === O.ebe ? 'Bekçi' : (p.sk || 0) + ' puan'; return p.i === O.ebe ? '♥'.repeat(Math.max(0, HAK - this.yanlis)) || '✖' : p.i === O.ben ? p.sk || 0 : '?'; },
  botBekci(O, p) {
    const m = this, z = p.z, g = p.gir, x = p.p.x, y = p.p.z; g.tut = 0;
    if (O.t < GOZ) { B.dur(p); return; }
    if (z.sira == null) z.sira = O.t + 4 + O.sans() * 4;
    if (!z.hedef && O.t > z.sira && O.t >= m.dolum) {
      const yakin = q => Math.hypot(q.x - x, q.z - y) < 8;
      const gercek = O.oy.filter(o => o !== p && o.canli && !o.gizli && yakin(o.p));
      const supheli = gercek.find(o => Math.hypot(o.v.x, o.v.z) > 3.4 || (halay(O.t) >= 0 && O.t - HALAY[halay(O.t)] > 6 && O.t - HALAY[halay(O.t)] < HSURE - DONUS && !halkada(o.p.x, o.p.z)));
      const sahte = m.kopya.filter(k => k.q && yakin(k.q));
      const o = supheli || (gercek.length && (O.sans() < .4 + z.bec * .3 || !sahte.length) ? gercek[O.sans() * gercek.length | 0] : null);
      const k = !o && sahte.length ? sahte[O.sans() * sahte.length | 0] : null;
      if (o || k) { z.hedef = () => o ? (o.canli ? o.p : null) : k.q; z.vaz = O.t + 6; }
    }
    if (z.hedef) {
      const q = z.hedef();
      if (!q || O.t > z.vaz) { z.hedef = null; z.sira = O.t + 3; return; }
      if (B.git(p, q.x, q.z, 1, O) < 1.2) { p.yaw = Math.atan2(q.x - x, q.z - y); B.it(p); if (p.gir.it) { z.hedef = null; z.sira = O.t + 9 + O.sans() * 7; } }
      return;
    }
    if (!z.yol || B.git(p, z.yol[0], z.yol[1], .8, O) < .5) z.yol = nokta(O.sans);
  },
  bot(O, p, dt) {
    if (p.i === O.ebe) { this.botBekci(O, p); return; }
    const z = p.z, x = p.p.x, y = p.p.z; p.gir.tut = 0;
    if (halay(O.t) >= 0) { const a = Math.atan2(y, x) + .45; B.git(p, Math.cos(a) * HALKA, Math.sin(a) * HALKA, halkada(x, y) ? .65 : 1, O); z.yol = null; return; }
    if (z.bekle > 0) { z.bekle -= dt; B.dur(p); return; }
    if (!z.yol || z.yuk !== (p.yk || 0)) {
      z.yuk = p.yk || 0;
      if (O.sans() < .3) z.yol = nokta(O.sans);
      else if (p.yk) z.yol = [KAPI.x, KAPI.z + (O.sans() - .5) * .6];
      else { const q = MASA[O.sans() * MASA.length | 0]; z.yol = [q.x + (O.sans() - .5) * 1.6, q.z]; }
    }
    if (p.il > 0) { B.dur(p); return; }
    if (B.git(p, z.yol[0], z.yol[1], 1, O) < .4) { z.yol = null; z.bekle = masada(x, y) >= 0 || kapida(x, y) ? AL + .5 : .3 + O.sans(); }
  },
  kare(O, dt) {
    const m = this; if (!O.sahne) return;
    if (!m.kk) {
      const b = m.kilik(O.tohum);
      m.kk = m.kopya.map(() => { const k = new PK.Karakter(b.hayvan, PK.RENK[b.renk], b.ton); O.sahne.add(k.kok); return { k, s: { x: 0, y: K.YUK, z: 0, q: new T.Quaternion(), v: new T.Vector3(), durum: 0, yerde: true, egik: 0, itT: 9, tuttugu: -1, zy: 0 } }; });
    }
    const up = m.up || (m.up = new T.Vector3(0, 1, 0));
    m.kopya.forEach((y, i) => { const q = y.q; if (!q) return; const { k, s } = m.kk[i], sers = O.t - y.sers < 1; s.x = q.x; s.z = q.z; s.q.setFromAxisAngle(up, q.yaw); s.v.set(q.vx, 0, q.vz); s.durum = sers ? D.SERSEM : 0; k.poz = !sers && (q.is || q.oyna) ? 'alkis' : null; k.kare(s, dt); });
    /* gerçek hırsız da aynı hareketi yapar */
    const h = halay(O.t);
    if (PK.ST && PK.ST.faz === 'oyun' && O.kar) O.oy.forEach((p, i) => { const R = p.R, k = O.kar[i]; if (!R || !k || i === O.ebe) return; const dur = Math.hypot(R.v.x, R.v.z) < .5; k.poz = !R.durum && (h >= 0 ? halkada(R.x, R.z) : dur && (masada(R.x, R.z) >= 0 || kapida(R.x, R.z))) ? 'alkis' : null; });
    if (h !== m.hNo) { m.hNo = h; if (!O.dur) { PK.UI.yazi(h >= 0 ? 'Halay başladı, herkes piste!' : 'Halay bitti', -1, '#d9577a'); PK.ses('tac', .8); } }
    if (!m.ek) {
      const isaret = (geo, c, op) => { const e = new T.Mesh(geo, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false })); O.sahne.add(e); return e; };
      m.ek = { sapka: sapka(), halka: isaret(new T.TorusGeometry(HALKA, .09, 8, 72), '#ffd23f', .8), ok: isaret(new T.ConeGeometry(.28, .55, 16), '#ffd23f', .85), altin: isaret(new T.CylinderGeometry(.2, .2, .08, 18), '#ffcf3f', 1) };
      O.sahne.add(m.ek.sapka); m.ek.halka.rotation.x = PI / 2; m.ek.halka.position.y = .1; m.ek.ok.rotation.x = PI;
    }
    const E = m.ek, ebe = O.oy[O.ebe], R = ebe && ebe.R, me = O.oy[O.ben];
    E.halka.visible = h >= 0; E.halka.scale.setScalar(1 + Math.sin(O.t * 6) * .025);
    E.sapka.visible = !!R && ebe.canli && !ebe.gizli; if (R) E.sapka.position.set(R.x, R.y + .78, R.z);
    if (R) { const v = m.ileri || (m.ileri = new T.Vector3()); v.set(0, 0, 1).applyQuaternion(R.q); E.sapka.rotation.y = Math.atan2(v.x, v.z); }
    if (!m.rol && !O.dur) { m.rol = true; const ben = O.ben === O.ebe; PK.UI.yazi(ben ? 'Sen bekçisin: hırsızları yakala!' : 'Hırsızsın! Bekçi: ' + ((O.kadro && O.kadro[O.ebe].ad) || 'biri'), -1, ben ? '#35508c' : '#d9577a'); }
    /* yalnız sana görünen: hedef oku ve cebindeki altın */
    const hirsiz = !!(me && me.R && O.ben !== O.ebe && me.canli);
    E.altin.visible = hirsiz && !!me.yk; E.ok.visible = hirsiz && h < 0;
    if (!hirsiz) return;
    E.altin.position.set(me.R.x, me.R.y + 1.35, me.R.z); E.altin.rotation.set(PI / 2, 0, O.t * 3);
    let q = KAPI;
    if (!me.yk) q = MASA.reduce((a, b) => Math.hypot(a.x - me.R.x, a.z - me.R.z) < Math.hypot(b.x - me.R.x, b.z - me.R.z) ? a : b);
    E.ok.position.set(q.x, 2.3 + Math.sin(O.t * 4) * .15, q.z);
  },
  kapat() { if (this.kk) this.kk.forEach(x => x.k.at()); this.kk = null; this.ek = null; }
});
})(typeof window !== 'undefined' ? window : globalThis);
