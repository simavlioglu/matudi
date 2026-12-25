/* Parti Kupası · çekirdek: fizik dünyası, karakter denetleyicisi, parçalar. Ekransız (node) da çalışır. */
(function (G) {
'use strict';
const PK = G.PK = G.PK || {}, T = G.THREE;
const DT = PK.DT = 1 / 60;
if (!T.Object3D.prototype.removeFromParent) T.Object3D.prototype.removeFromParent = function () { if (this.parent) this.parent.remove(this); return this; };
PK.OYUN = {}; PK.SIRA = [];
PK.oyun = o => { PK.OYUN[o.id] = o; PK.SIRA.push(o.id); };
PK.RENK = ['#ff6b57', '#3aa0ff', '#ffc531', '#4cc970', '#b57bff', '#ff8ac2', '#2fc9c4', '#ff9640'];
PK.HAYVAN = ['ayi', 'boga', 'kopek', 'kedi', 'tilki', 'baykus', 'dinozor', 'maymun', 'tavsan', 'penguen', 'kapibara', 'kartal', 'kurbaga','kizilpanda'];
PK.AD = { ayi: 'Ağır Abi', boga: 'Boğa', kopek: 'Köpek', kedi: 'Kedi', tilki: 'Tilki', baykus: 'Baykuş', dinozor: 'Dinozor', maymun: 'Maymun', tavsan: 'Rüzgâr', penguen: 'Müdür Bey', kapibara: 'Rahat Reis', kartal: 'Kaptan', kurbaga: 'Vırvır', kizilpanda:'Tarçın' };
PK.BOTAD = ['Pofuduk', 'Lokum', 'Dürüm', 'Karamel', 'Zıpzıp', 'Mıstık', 'Boncuk', 'Tarçın', 'Ponçik'];
PK.zar = s => { s = (s >>> 0) || 1; const f = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.ar = (a, b) => a + (b - a) * f(); f.tam = (a, b) => a + Math.floor(f() * (b - a + 1)); f.sec = a => a[Math.floor(f() * a.length)]; f.kar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }; return f; };
const kis = PK.kis = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = PK.lerp = (a, b, t) => a + (b - a) * t;
PK.yum = (a, b, x) => { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
PK.aciF = (a, b) => { let d = (b - a) % 6.283185307; if (d > Math.PI) d -= 6.283185307; if (d < -Math.PI) d += 6.283185307; return d; };

/* karakter sabitleri */
const K = PK.K = { M: 60, R: .36, H: .3, HE: .05, YUK: .92, YUKE: .5, HIZ: 5.6, IVME: 42, DUR: 34, HAVA: 15, ZIP: 7.2, G: 21, COY: .12, TAM: .14 };
/* durumlar */
const D = PK.D = { NORMAL: 0, SERSEM: 1, BAYGIN: 2, KALK: 3, TUTULU: 4, ELENDI: 5, BEKLE: 6 };
const GR = { SABIT: 1, OYUNCU: 2, NESNE: 4, HAYALET: 8 };
const grup = (u, f) => (u << 16) | f;
PK.GR = GR; PK.grup = grup;

const v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), e1 = new T.Euler();
const UP = new T.Vector3(0, 1, 0);
PK.eul = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x || 0, y || 0, z || 0));

/* --- Parça: gövde + çarpışma + görünüm. tip: 'sabit' | 'kin' | 'din' --- */
class Parca {
  constructor(O, tip, p, q) {
    const R = G.RAPIER; this.O = O; this.tip = tip;
    if (tip === 'din' && !O.host) this.tip = tip = 'kin', this.uzak = true;
    const d = tip === 'sabit' ? R.RigidBodyDesc.fixed() : tip === 'kin' ? R.RigidBodyDesc.kinematicPositionBased() : R.RigidBodyDesc.dynamic();
    if (p) d.setTranslation(p[0], p[1], p[2]); if (q) d.setRotation(q); d.setCanSleep(false);
    this.b = O.w.createRigidBody(d); this.col = [];
    this.p = new T.Vector3(...(p || [0, 0, 0])); this.q = new T.Quaternion(); if (q) this.q.copy(q);
    this.p0 = this.p.clone(); this.q0 = this.q.clone(); this.var = true;
    if (O.sahne) { this.g = new T.Group(); this.g.position.copy(this.p); this.g.quaternion.copy(this.q); O.sahne.add(this.g); this.y = new PK.Yapi(); }
    if (tip !== 'sabit') O.hareketli.push(this);
  }
  _c(cd, o) {
    if (o.p) cd.setTranslation(o.p[0], o.p[1], o.p[2]); if (o.q) cd.setRotation(o.q);
    cd.setFriction(o.surt == null ? .7 : o.surt).setRestitution(o.sek || 0).setCollisionGroups(grup(this.b.isDynamic() || this.uzak ? GR.NESNE : GR.SABIT, 0xffff));
    if (o.agir) cd.setMass(o.agir);
    if (o.algi) cd.setSensor(true);
    const c = this.O.w.createCollider(cd, this.b); this.col.push(c); this.O.zem.set(c.handle, Object.assign({ parca: this }, o.zem)); return c;
  }
  /* b: tam ölçü [en, boy, derin] */
  kutu(b, renk, o) { o = o || {}; if (this.y && renk) this.y.kutu(b, renk, o); if (o.carp !== false) this._c(G.RAPIER.ColliderDesc.cuboid(b[0] / 2, b[1] / 2, b[2] / 2), o); return this; }
  sil(r, h, renk, o) { o = o || {}; if (this.y && renk) this.y.sil(r, h, renk, o); if (o.carp !== false) this._c(G.RAPIER.ColliderDesc.cylinder(h / 2, Array.isArray(r) ? Math.max(r[0], r[1]) : r), o); return this; }
  kap(r, h, renk, o) { o = o || {}; if (this.y && renk) this.y.kap(r, h, renk, o); if (o.carp !== false) this._c(G.RAPIER.ColliderDesc.capsule(h / 2, r), o); return this; }
  kure(r, renk, o) { o = o || {}; if (this.y && renk) this.y.kure(r, renk, o); if (o.carp !== false) this._c(G.RAPIER.ColliderDesc.ball(r), o); return this; }
  bitir(o) { if (this.y && !this.y.bos()) { this.m = this.y.mesh(o); this.g.add(this.m); } this.y = this.O.sahne ? new PK.Yapi() : null; return this; }
  yer(x, y, z, q) { if (this.b.isDynamic()) { this.b.setTranslation({ x, y, z }, true); if (q) this.b.setRotation(q, true); } else { this.b.setNextKinematicTranslation({ x, y, z }); if (q) this.b.setNextKinematicRotation(q); } }
  isinla(x, y, z) { this.b.setTranslation({ x, y, z }, true); if (this.b.isDynamic()) { this.b.setLinvel({ x: 0, y: 0, z: 0 }, true); this.b.setAngvel({ x: 0, y: 0, z: 0 }, true); } this.p.set(x, y, z); this.p0.copy(this.p); }
  goster(v) { this.var = v; this.b.setEnabled(v); if (this.g) this.g.visible = v; }
  sil_() { this.O.w.removeRigidBody(this.b); if (this.g) this.g.removeFromParent(); this.O.hareketli = this.O.hareketli.filter(x => x !== this); }
}

PK.noktaHiz = (b, n) => { const v = b.linvel(), w = b.angvel(), c = b.translation(), x = n.x - c.x, y = n.y - c.y, z = n.z - c.z; return { x: v.x + w.y * z - w.z * y, y: v.y + w.z * x - w.x * z, z: v.z + w.x * y - w.y * x }; };
class Dunya {
  constructor(o) {
    const R = G.RAPIER;
    Object.assign(this, { host: true, ben: 0, sahne: null, t: 0, zorluk: 1 }, o);
    this.w = new R.World({ x: 0, y: -K.G, z: 0 }); this.w.timestep = DT;
    this.rnd = PK.zar(this.tohum || 1); this.sans = PK.zar((this.tohum || 1) * 7 + 3);
    this.zem = new Map(); this.hareketli = []; this.oy = []; this.ag = []; this.olayG = []; this.kayit = []; this.bitti = false;
    this.ray = new R.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 });
    this.puan = {}; this.elenme = [];
  }
  parca(tip, p, q) { return new Parca(this, tip, p, q); }
  /* ağdan eşlenen serbest cisim */
  nesne(p, q) { const n = new Parca(this, 'din', p, q); this.ag.push(n); return n; }
  oyuncu(bilgi, poz) {
    const R = G.RAPIER, p = Object.assign({ gir: { x: 0, z: 0, zip: 0, egil: 0, it: 0, tut: 0 }, durum: 0, tD: 0, yaw: 0, kalan: 0, yerde: false, cT: 0, zT: 9, zipT: 0, itT: 9, itBek: 0, hasar: 0, tutan: -1, tuttugu: -1, tutT: 0, dokun: 0, basi: 0, egik: 0, canli: true, hizK: 1, z: {}, zemin: null, zy: 0, onv: new T.Vector3(), ivme: new T.Vector3(), p: new T.Vector3(), q: new T.Quaternion(), p0: new T.Vector3(), q0: new T.Quaternion(), v: new T.Vector3() }, bilgi);
    p.uzak = !this.host && p.i !== this.ben;
    const d = (p.uzak ? R.RigidBodyDesc.kinematicPositionBased() : R.RigidBodyDesc.dynamic()).setTranslation(poz[0], poz[1] + K.YUK, poz[2]).setCanSleep(false).setCcdEnabled(true);
    p.b = this.w.createRigidBody(d);
    p.c = this.w.createCollider(R.ColliderDesc.capsule(K.H, p.uzak ? K.R * .9 : K.R).setMass(K.M).setFriction(0).setFrictionCombineRule(R.CoefficientCombineRule.Min).setRestitution(0).setCollisionGroups(grup(GR.OYUNCU, 0xffff)), p.b);
    p.yaw = poz[3] || 0; q1.setFromAxisAngle(UP, p.yaw); p.b.setRotation(q1, true); p.q.copy(q1); p.q0.copy(q1);
    p.p.set(poz[0], poz[1] + K.YUK, poz[2]); p.p0.copy(p.p); p.dogum = poz.slice(); p.zy = poz[1];
    this.oy.push(p); return p;
  }
  /* host yayar, herkes işler. kalici: sonradan katılan da görsün */
  olay(ad, d, kalici) {
    if (!this.host) return;
    const e = [ad, d === undefined ? 0 : d]; this.olayG.push(e); if (kalici) this.kayit.push(e); this.isle(ad, e[1]);
  }
  isle(ad, d) { const m = this.mod; if (m && m.olay) m.olay(this, ad, d); if (this.fx) this.fx(ad, d); }

  zeminBul(p) {
    const b = p.p, r = this.ray, uz = (p.egik ? K.YUKE : K.YUK) + .32; let en = null, et = 9;
    for (let i = 0; i < 5; i++) {
      r.origin.x = b.x + (i === 1 ? .2 : i === 2 ? -.2 : 0); r.origin.y = b.y; r.origin.z = b.z + (i === 3 ? .2 : i === 4 ? -.2 : 0);
      const h = this.w.castRayAndGetNormal(r, uz, true, G.RAPIER.QueryFilterFlags.EXCLUDE_SENSORS, grup(GR.OYUNCU, GR.SABIT | GR.OYUNCU | GR.NESNE), null, p.b);
      if (h && h.normal.y > .55) { const t = h.timeOfImpact; if (t < et - (i ? .04 : 0)) { et = t; en = h; } }
    }
    if (en) en.toi = et; return en;
  }

  oyuncuAdim(p) {
    const b = p.b, g = p.gir, dt = DT, v = b.linvel(), t = b.translation(), w = b.angvel(), rq = b.rotation();
    p.tD += dt; p.itT += dt; p.itBek -= dt; p.dokun -= dt; p.zipT -= dt; p.hasar = Math.max(0, p.hasar - dt * 1.1); p.basi += dt;
    let mx = g.x, mz = g.z, ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; ml = 1; }
    const D_ = p.durum;
    if (D_ === D.ELENDI) return;
    if (D_ === D.BEKLE) { b.setLinvel({ x: 0, y: 0, z: 0 }, true); b.setAngvel({ x: 0, y: 0, z: 0 }, true); return; }
    /* zıplama tamponu */
    if (g.zip && !p.zipO) p.zT = 0; else p.zT += dt; p.zipO = !!g.zip;
    q1.set(rq.x, rq.y, rq.z, rq.w); v1.set(0, 1, 0).applyQuaternion(q1);

    if (D_ === D.TUTULU) {
      const h = this.oy[p.tutan];
      if (!h || h.tuttugu !== p.i) { this.durumYap(p, D.NORMAL); return; }
      const fx = Math.sin(h.yaw), fz = Math.cos(h.yaw), hv = h.b.linvel(), ht = h.b.translation();
      const omuz=h.gir.egil&&h.tutT>.28&&!this.tavan(h), uzak=omuz?-.36:.82; const X = ht.x + fx * uzak, Y = ht.y + (omuz?1.18:.5), Z = ht.z + fz * uzak, k = 16, L = 13;
      b.setLinvel({ x: hv.x + kis((X - t.x) * k, -L, L), y: hv.y + kis((Y - t.y) * k, -L, L) + K.G * dt, z: hv.z + kis((Z - t.z) * k, -L, L) }, true);
      v2.set(-fz * -.9, .45, fx * -.9).normalize(); v3.crossVectors(v1, v2);
      b.setAngvel({ x: w.x + (v3.x * 120 - w.x * 12) * dt, y: w.y * .9 + Math.sin(this.t * 17 + p.i) * .8, z: w.z + (v3.z * 120 - w.z * 12) * dt }, true);
      return;
    }
    if (D_ === D.BAYGIN) {
      p.yerde = false; const h = this.zeminBul(p); p.zemin = h ? this.zem.get(h.collider.handle) : null; if (h) p.zy = t.y - h.toi;
      if (h) { const s = Math.exp(-dt * (p.zemin && p.zemin.kay ? .5 : 1.6)); b.setLinvel({ x: v.x * s, y: v.y, z: v.z * s }, true); }
      if (this.host && p.tD > p.kalan && ((h && Math.hypot(v.x, v.z) < 3.2) || p.tD > p.kalan + 1.6)) this.durumYap(p, D.KALK);
      return;
    }
    if (D_ === D.KALK && p.tD > .42) this.durumYap(p, D.NORMAL);
    if (D_ === D.SERSEM && p.tD > p.kalan) this.durumYap(p, D.NORMAL);

    const kont = D_ === D.NORMAL ? 1 : D_ === D.SERSEM ? .28 : .35;
    /* eğilme */
    const egil = g.egil && D_ !== D.KALK ? 1 : 0;
    if (egil !== p.egik) { if (egil || !this.tavan(p)) { p.egik = egil; p.c.setHalfHeight(egil ? K.HE : K.H); } }
    const YUK = p.egik ? K.YUKE : K.YUK;
    const h = this.zeminBul(p), vg = { x: 0, y: 0, z: 0 }; let kay = 0;
    if (h) {
      p.zy = t.y - h.toi; p.zemin = this.zem.get(h.collider.handle) || null;
      const gb = h.collider.parent(); if (gb && !gb.isFixed()) { const q = PK.noktaHiz(gb, { x: t.x, y: p.zy, z: t.z }); vg.x = q.x; vg.y = q.y; vg.z = q.z; if (gb.isDynamic() && p.zipT <= 0) gb.applyImpulseAtPoint({ x: 0, y: -K.M * K.G * dt * .6, z: 0 }, { x: t.x, y: p.zy, z: t.z }, true); }
      if (p.zemin) { kay = p.zemin.kay || 0; if (p.zemin.akis) { vg.x += p.zemin.akis[0]; vg.z += p.zemin.akis[1]; } }
    }
    const yakin = h && h.toi < YUK + (p.yerdeO && v.y - vg.y < 1.5 ? .3 : .06);
    p.yerde = !!(yakin && p.zipT <= 0);
    let vy = v.y;
    if (p.yerde) {
      if (!p.yerdeO) { const c = p.onv.y - vg.y; p.inis = c; if (c < -4) this.olayY('inis', p, c); }
      p.cT = 0; const e = kis(YUK - h.toi, -.35, .35), vr = v.y - vg.y;
      vy += (e * 260 - vr * 26) * dt + K.G * dt;
      if (p.zemin && p.zemin.sek && vr > -14 && p.zipT <= 0) { vy = p.zemin.sek; p.zipT = .25; p.yerde = false; p.cT = 9; this.olayY('yay', p); }
    } else { p.cT += dt; if (p.zipT > -.1 && !g.zip && v.y > 2 && !p.firlat) vy -= K.G * .9 * dt; }
    if (p.yerde) p.firlat = false;
    if (p.zT < K.TAM && p.cT < K.COY && p.zipT <= 0 && kont > .3 && !(p.egik && this.tavan(p))) { vy = K.ZIP * (p.zipK || 1) + Math.max(0, vg.y * .5); p.zipT = .2; p.zT = 9; p.cT = 9; p.yerde = false; this.olayY('zipla', p); }
    p.yerdeO = p.yerde;
    /* yürüme: ivme, durma, kayganlık */
    const yavas = (p.egik ? .5 : 1) * (p.tuttugu >= 0 ? .72 : 1) * p.hizK, H = K.HIZ * yavas * kont;
    const dx = mx * H + vg.x - v.x, dz = mz * H + vg.z - v.z, dl = Math.hypot(dx, dz);
    let a = p.yerde || p.cT < .05 ? (ml > .05 ? K.IVME : K.DUR) : (ml > .05 ? K.HAVA : 2.2);
    if (kay) a *= lerp(1, ml > .05 ? .22 : .045, kay);
    if (D_ === D.SERSEM) a *= .3;
    const hiz = Math.hypot(v.x - vg.x, v.z - vg.z); if (!p.yerde && hiz > H + .5 && ml > .05) a *= .45;
    const ad = Math.min(dl, a * dt), ax = dl > 1e-4 ? dx / dl * ad : 0, az = dl > 1e-4 ? dz / dl * ad : 0;
    b.setLinvel({ x: v.x + ax, y: vy, z: v.z + az }, true);
    p.ivme.x += (ax / dt - p.ivme.x) * .18; p.ivme.z += (az / dt - p.ivme.z) * .18;
    /* denge + dönüş */
    if (ml > .12 && kont > .3) { const hy = Math.atan2(mx, mz), f = PK.aciF(p.yaw, hy); p.yaw += kis(f * 13, -13, 13) * dt; }
    const kp = D_ === D.KALK ? 110 : D_ === D.SERSEM ? 70 : 240, kd = D_ === D.KALK ? 13 : D_ === D.SERSEM ? 9 : 25;
    v2.set(kis(p.ivme.x * .0075, -.3, .3), 1, kis(p.ivme.z * .0075, -.3, .3));
    if (D_ === D.SERSEM) { v2.x += Math.sin(p.tD * 15 + p.i) * .22; v2.z += Math.cos(p.tD * 13) * .22; }
    v2.normalize(); v3.crossVectors(v1, v2); if (v1.dot(v2) < -.6 && v3.lengthSq() < .1) v3.set(1, 0, 0);
    v2.set(0, 0, 1).applyQuaternion(q1); const yy = Math.atan2(v2.x, v2.z), yf = PK.aciF(yy, p.yaw);
    b.setAngvel({ x: w.x + (v3.x * kp - w.x * kd) * dt, y: w.y + (yf * 190 - w.y * 24) * dt * (v1.y > .5 ? 1 : .2), z: w.z + (v3.z * kp - w.z * kd) * dt }, true);

    /* itme ve tutma */
    if (g.it && !p.itO && (!this.itYok || this.mod && this.mod.itNesne) && p.itBek <= 0 && D_ === D.NORMAL && p.tuttugu < 0) {
      p.itT = 0; p.itBek = .5; p.itVur = false; const l = p.yerde ? 2 : 1; b.applyImpulse({ x: Math.sin(p.yaw) * K.M * l, y: 0, z: Math.cos(p.yaw) * K.M * l }, true); this.olayY('it', p);
    }
    p.itO = !!g.it;
    if (this.host) {
      if (!p.itVur && p.itT > .05 && p.itT < .17) { const o = this.itYok ? null : this.hedef(p, 1.55, .3); if (o) { p.itVur = true; this.vur(p, o); } else if (this.mod && this.mod.itNesne && this.mod.itNesne(this, p)) p.itVur = true; }
      if (g.tut && p.tuttugu < 0 && D_ === D.NORMAL && !this.tutYok) {
        if (!(this.mod && this.mod.tutNesne && this.mod.tutNesne(this, p))) { const o = this.hedef(p, 1.35, .35, x => x.dokun <= 0 && x.durum !== D.TUTULU && x.tuttugu < 0); if (o) this.tut(p, o); }
      } else if (p.tuttugu >= 0) { p.tutT += dt; const o = this.oy[p.tuttugu]; if (!g.tut) this.firlat(p, o); else { if (o.gir.zip && !o.kO) o.kurtul = (o.kurtul || 0) + .14; o.kO = !!o.gir.zip; if (p.tutT > 2.6 || o.kurtul >= 1) this.birak(p, o); } }
    }
  }
  tavan(p) { const r = this.ray, b = p.p; r.dir.y = 1; r.origin.x = b.x; r.origin.y = b.y; r.origin.z = b.z; const h = this.w.castRay(r, 1.05, true, G.RAPIER.QueryFilterFlags.EXCLUDE_SENSORS, grup(GR.OYUNCU, GR.SABIT), null, p.b); r.dir.y = -1; return !!h; }
  olayY(ad, p, d) { if (this.yerel && !(p.uzak)) this.yerel(ad, p, d); }
  hedef(p, r, koni, f) {
    let en = null, ed = 9; const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
    for (const o of this.oy) {
      if (o === p || !o.canli || o.durum === D.ELENDI || o.durum === D.BEKLE || o.durum === D.TUTULU || (this.takimli && o.takim === p.takim) || (f && !f(o))) continue;
      const dx = o.p.x - p.p.x, dz = o.p.z - p.p.z, d = Math.hypot(dx, dz); if (d > r || Math.abs(o.p.y - p.p.y) > 1.1) continue;
      if (d > .3 && (dx * fx + dz * fz) / d < koni) continue; if (d < ed) { ed = d; en = o; }
    }
    return en;
  }
  vur(p, o) {
    const pv = p.onv, dx = o.p.x - p.p.x, dz = o.p.z - p.p.z, d = Math.hypot(dx, dz) || 1, nx = dx / d * .6 + Math.sin(p.yaw) * .4, nz = dz / d * .6 + Math.cos(p.yaw) * .4;
    const yak = Math.max(0, pv.x * nx + pv.z * nz), g = (5.2 + yak * .5 + (p.yerde ? 0 : .8)) * (this.itGuc || 1);
    if (this.mod && this.mod.vurus) this.mod.vurus(this, p, o);
    o.sonVuran = p.i; o.sonVurT = this.t;
    this.darbe(o, nx * g, 1.6 + g * .16, nz * g, g + o.hasar > 10 ? 2 : 1); o.hasar += 3;
    if (o.tuttugu >= 0) this.birak(o, this.oy[o.tuttugu]);
    this.olay('vur', [p.i, o.i, +(g).toFixed(1)]);
  }
  /* sert: 0 yalnız hız, 1 sendele, 2 bayıl */
  darbe(o, x, y, z, sert, sure) {
    if (o.durum === D.ELENDI || o.durum === D.BEKLE || o.koru > this.t) return;
    const v = o.b.linvel(), g = Math.hypot(x, z); o.b.setLinvel({ x: v.x * .3 + x, y: Math.max(v.y * .3, 0) + y, z: v.z * .3 + z }, true); o.zipT = Math.max(o.zipT, .12); o.firlat = true;
    if (o.durum === D.TUTULU) { const h = this.oy[o.tutan]; if (h) h.tuttugu = -1; }
    if (o.tuttugu >= 0 && sert) this.birak(o, this.oy[o.tuttugu]);
    if (sert === 2) { this.durumYap(o, D.BAYGIN, sure || .95 + Math.min(.6, g * .035)); o.b.setAngvel({ x: z * .85, y: (this.sans() - .5) * 5, z: -x * .85 }, true); }
    else if (sert === 1 && o.durum !== D.BAYGIN) { this.durumYap(o, D.SERSEM, sure || .42); const w = o.b.angvel(); o.b.setAngvel({ x: w.x + z * .55, y: w.y, z: w.z - x * .55 }, true); }
  }
  durumYap(p, d, sure) {
    const o = p.durum; p.durum = d; p.tD = 0; p.kalan = sure || 0; const R = G.RAPIER;
    if (d === D.BAYGIN) { p.c.setFriction(.6); p.c.setRestitution(.32); p.b.setAngularDamping(1.1); if (p.egik) { p.egik = 0; p.c.setHalfHeight(K.H); } if (p.tuttugu >= 0) { const x = this.oy[p.tuttugu]; p.tuttugu = -1; if (x.durum === D.TUTULU) this.durumYap(x, D.NORMAL); } }
    else if (o === D.BAYGIN) { p.c.setFriction(0); p.c.setRestitution(0); p.b.setAngularDamping(0); if (d === D.KALK) { p.dokun = Math.max(p.dokun, .7); q1.copy(p.q); v2.set(0, 0, 1).applyQuaternion(q1); if (Math.hypot(v2.x, v2.z) > .3) p.yaw = Math.atan2(v2.x, v2.z); } }
    const tut = d === D.TUTULU; if (tut !== !!p.tutG) { p.tutG = tut; p.c.setCollisionGroups(grup(GR.OYUNCU, tut ? GR.SABIT | GR.NESNE : 0xffff)); }
    if (!tut) p.tutan = -1;
  }
  tut(p, o) { p.tuttugu = o.i; p.tutT = 0; o.kurtul = 0; o.sonVuran = p.i; o.sonVurT = this.t; this.durumYap(o, D.TUTULU); o.tutan = p.i; this.olay('tut', [p.i, o.i]); }
  firlat(p, o) {
    p.tuttugu = -1; if (o.durum !== D.TUTULU) return; this.durumYap(o, D.NORMAL); o.dokun = 1.3;
    const geri=p.gir.egil&&p.tutT>.28&&!this.tavan(p), g = (geri?-6.7:9.2) * (this.firGuc || 1), v = p.onv; o.sonVuran = p.i; o.sonVurT = this.t; this.darbe(o, Math.sin(p.yaw) * g + v.x * .5, 4.6, Math.cos(p.yaw) * g + v.z * .5, 2, .9); p.itT = 0; this.olay('firlat', [p.i, o.i]); if(geri)this.olay('yaz',[p.i,'Omuz atışı!','#ffda60']);
  }
  birak(p, o) { p.tuttugu = -1; if (o && o.durum === D.TUTULU) { this.durumYap(o, D.NORMAL); o.dokun = 1.2; this.darbe(o, Math.sin(p.yaw) * 2.5, 3.2, Math.cos(p.yaw) * 2.5, 0); this.darbe(p, -Math.sin(p.yaw) * 2.5, 1, -Math.cos(p.yaw) * 2.5, 1); this.olay('kurtul', [p.i, o.i]); } }
  ele(p, neden) {
    if (!p.canli || !this.host || this.bitti || p.dogT) return;
    /* düşmede 3 can: can bitene kadar yeniden doğar */
    if (this.mod.can3 && (neden === 'dus' || neden === 'su') && (p.can = (p.can == null ? 3 : p.can) - 1) > 0) { const d = this.mod.dogum(this, p.i, this.oy.length); this.olay('yaz', [p.i, p.can + ' canın kaldı!', '#e2473a']); this.dogur(p, 1.6, [d[0] * .5, d[1] + 1.2, d[2] * .5, d[3]]); return; }
    p.canli = false; this.elenme.push(p.i); p.elT = this.t;
    if (p.tuttugu >= 0) this.birak(p, this.oy[p.tuttugu]); if (p.tutan >= 0 && this.oy[p.tutan]) this.oy[p.tutan].tuttugu = -1;
    this.durumYap(p, D.ELENDI); this.olay('ele', [p.i, neden || 'dus', +p.p.x.toFixed(1), +p.p.y.toFixed(1), +p.p.z.toFixed(1)], true);
    p.b.setEnabled(false);
  }
  isinla(p, x, y, z, yaw) {
    if (p.tuttugu >= 0) this.birak(p, this.oy[p.tuttugu]); if (p.tutan >= 0 && this.oy[p.tutan]) this.oy[p.tutan].tuttugu = -1;
    this.durumYap(p, D.NORMAL); p.b.setTranslation({ x, y: y + K.YUK, z }, true); p.b.setLinvel({ x: 0, y: 0, z: 0 }, true); p.b.setAngvel({ x: 0, y: 0, z: 0 }, true);
    if (yaw != null) p.yaw = yaw; q1.setFromAxisAngle(UP, p.yaw); p.b.setRotation(q1, true); p.p.set(x, y + K.YUK, z); p.p0.copy(p.p); p.q.copy(q1); p.q0.copy(q1); p.onv.set(0, 0, 0); p.isin = (p.isin || 0) + 1; p.hasar = 0; p.itT = 9;
  }
  /* düşüp geri doğma (elenmesiz oyunlar) */
  dogur(p, sure, poz) { if (p.dogT) return; p.dogT = this.t + sure; p.dogP = poz; if (p.tuttugu >= 0) this.birak(p, this.oy[p.tuttugu]); if (p.tutan >= 0 && this.oy[p.tutan]) this.oy[p.tutan].tuttugu = -1; this.durumYap(p, D.BEKLE); p.gizli = true; this.olay('sic', [p.i, +p.p.x.toFixed(1), +p.p.y.toFixed(1), +p.p.z.toFixed(1)]); }
  temas(p, col) { let v = false; this.w.contactPair(p.c, col, m => { if (m.numContacts() > 0) v = true; }); return v; }

  adim() {
    if (this.dur) return;
    this.t += DT; const m = this.mod;
    for (const x of this.hareketli) { x.p0.copy(x.p); x.q0.copy(x.q); }
    if (m.adim) m.adim(this, DT);
    if (m.arcade || m.masaOyunu) {
      if (this.host && !this.bitti) {
        for (const p of this.oy) if (p.bot && p.canli) this.botla(p);
        m.hakem(this, DT);
      }
      return;
    }
    if (this.host) for (const p of this.oy) if (p.bot && p.canli) this.botla(p);
    for (const p of this.oy) { p.p0.copy(p.p); p.q0.copy(p.q); if (!p.uzak) this.oyuncuAdim(p); }
    for (const p of this.oy) if (!p.uzak) { const v = p.b.linvel(); p.onv.set(v.x, v.y, v.z); }
    this.w.step();
    for (const x of this.hareketli) { const a = x.b.translation(), r = x.b.rotation(); x.p.set(a.x, a.y, a.z); x.q.set(r.x, r.y, r.z, r.w); }
    for (const p of this.oy) {
      if (p.uzak) continue;
      const a = p.b.translation(), r = p.b.rotation(); let v = p.b.linvel();
      // Fizik çözücüsünden geçersiz konum çıkarsa ağ paketine taşımadan son sağlam konumu kullan.
      if(!Number.isFinite(a.x+a.y+a.z+v.x+v.y+v.z+r.w+r.x+r.y+r.z)){
        this.isinla(p,p.p0.x,Math.max(0,p.p0.y-K.YUK)+.18,p.p0.z,Number.isFinite(p.yaw)?p.yaw:0);
        p.v.set(0,0,0);p.yerde=false;p.zy=0;continue
      }
      { const h = Math.hypot(v.x, v.y, v.z); if (h > 24) { const k = 24 / h; v = { x: v.x * k, y: v.y * k, z: v.z * k }; p.b.setLinvel(v, true); } } p.p.set(a.x, a.y, a.z); p.q.set(r.x, r.y, r.z, r.w); p.v.set(v.x, v.y, v.z);
      if (this.host && p.canli && p.durum < D.TUTULU && p.durum !== D.BAYGIN) {
        const ix = v.x - p.onv.x, iz = v.z - p.onv.z, iy = v.y - p.onv.y, c = Math.hypot(ix, iz);
        if (c > (this.sarsE || 6.2)) { this.durumYap(p, D.BAYGIN, 1); p.b.setAngvel({ x: iz * .8, y: ix * .3, z: -ix * .8 }, true); this.olay('carp', [p.i, +c.toFixed(1)]); }
        else if (c > 4.3 && p.durum === D.NORMAL) { this.durumYap(p, D.SERSEM, .4); this.olay('carp', [p.i, +c.toFixed(1)]); }
        else if (iy > 14.5 && p.onv.y < -13) { this.durumYap(p, D.BAYGIN, .9); this.olay('carp', [p.i, 8]); }
      }
      if (this.host && p.dogT && this.t > p.dogT) { const d = p.dogP || p.dogum; p.dogT = 0; p.gizli = false; this.isinla(p, d[0], d[1], d[2], d[3]); p.koru = this.t + 1; p.dokun = 1.6; this.olay('dog', p.i); }
    }
    if (this.host && !this.bitti) m.hakem(this, DT);
  }
  botla(p) {
    const z = p.z, g = p.gir; if (!z.kur) { z.kur = 1; z.bec = p.bec || this.sans.ar(.45, .92); z.tep = lerp(.34, .13, z.bec); z.fz = this.sans() * 100; z.dusT = 0; }
    g.zip = g.it = 0; if (z.zipS > 0) { z.zipS -= DT; g.zip = 1; } if (z.itS > 0) { z.itS -= DT; g.it = 1; }
    if (p.durum === D.TUTULU) { g.zip = Math.sin(this.t * 24 + p.i) > .4 && this.sans() < .55 + z.bec * .4 ? 1 : 0; return; }
    if (p.durum === D.BAYGIN || p.durum === D.BEKLE) { g.x = g.z = 0; g.tut = 0; return; }
    this.mod.bot(this, p, DT);
  }
  kapat() { if (this.mod && this.mod.kapat) this.mod.kapat(this); this.w.free(); }
}
PK.Dunya = Dunya; PK.Parca = Parca;

/* --- bot yardımcıları: insan gibi, kusurlu --- */
PK.B = {
  git(p, x, z, k, O) { const dx = x - p.p.x, dz = z - p.p.z, d = Math.hypot(dx, dz), s = Math.sin(O.t * 1.7 + p.z.fz) * .28 * (1.1 - p.z.bec), c = Math.cos(s), q = Math.sin(s); k = (k || 1) * Math.min(1, d * 1.6); if (d < .12) { p.gir.x = p.gir.z = 0; return d; } p.gir.x = (dx * c - dz * q) / d * k; p.gir.z = (dz * c + dx * q) / d * k; return d; },
  dur(p) { p.gir.x = p.gir.z = 0; },
  zip(p) { if (!(p.z.zipS > 0)) p.z.zipS = .22; },
  it(p) { if (!(p.z.itS > 0) && p.itBek <= 0) p.z.itS = .08; },
  yakin(O, p, f) { let en = null, ed = 1e9; for (const o of O.oy) if (o !== p && o.canli && o.durum < 5 && !o.gizli && (!f || f(o))) { const d = Math.hypot(o.p.x - p.p.x, o.p.z - p.p.z); if (d < ed) { ed = d; en = o; } } p.z.yd = ed; return en; },
  /* arada bir karar ver */
  karar(p, dt, ar) { p.z.kT = (p.z.kT || 0) - dt; if (p.z.kT <= 0) { p.z.kT = ar * (.7 + Math.random() * .6); return true; } return false; }
};
/* puan tablosu: sıraya göre */
PK.PUAN = { 1: [10], 2: [10, 4], 3: [10, 6, 2], 4: [10, 7, 4, 1], 5: [10, 7, 4, 2, 0], 6: [10, 7, 5, 3, 1, 0], 7: [10, 7, 5, 4, 2, 1, 0], 8: [10, 7, 5, 4, 3, 2, 1, 0] };
/* gruplar: [[i,i],[i]...] en iyiden kötüye, eşitler aynı grupta */
PK.dagit = (gr, n, kat) => { const t = PK.PUAN[n], o = {}; let s = 0; gr.forEach(g => { let a = 0; g.forEach((_, k) => a += t[Math.min(n - 1, s + k)]); a = g.length > 1 && gr.length > 1 && g.length >= n / 2 - .5 && n > 2 ? Math.round(a / g.length) : t[s]; g.forEach(i => o[i] = { sira: s + 1, puan: a * (kat || 1) }); s += g.length; }); return o; };
PK.sirala = (ids, f) => { const a = ids.slice().sort((x, y) => f(y) - f(x)), o = []; a.forEach(i => { const g = o[o.length - 1]; if (g && Math.abs(f(g[0]) - f(i)) < 1e-6) g.push(i); else o.push([i]); }); return o; };
/* son kalan kazanır sıralaması */
PK.sonKalan = O => { const gr = [], c = O.oy.filter(p => p.canli).map(p => p.i); if (c.length) gr.push(c); let s = null, st = -9; O.elenme.slice().reverse().forEach(i => { const t = O.oy[i].elT; if (s && Math.abs(t - st) < .05) s.push(i); else gr.push(s = [i]); st = t; }); return gr; };
})(typeof window !== 'undefined' ? window : globalThis);
