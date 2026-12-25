/* Sopa Düellosu: su üstünde kütükte süngerli sopayla teke tek; kazanan kalır, bekleyenler tahmin eder */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, E = PK.eul, kis = PK.kis, lerp = PK.lerp, K = PK.K, PI = Math.PI;
/* sopa durumları */
const BOS = 0, KALDIR = 1, VUR = 2, DON = 3, BLOK = 4;
const SU = -1.5, ARA = 1.15, SURE = 90, EN_COK = 16, HAZIRLIK = .5, VURUS = .42;
const qa = new T.Quaternion(), qb = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), X = new T.Vector3(1, 0, 0);
const kutukZ = (n, k) => n >= 6 ? (k ? 2.4 : -1.4) : .6;
const iskele = (i, n) => [(i - (n - 1) / 2) * 1.35, 0, -5.2];
/* kütüğün dönüşü yalnız t'ye bağlı: her ekranda aynı */
const donus = (t, faz) => (.6 + Math.min(t, SURE) * .012) * Math.tanh(3 * Math.sin(t * .55 + faz));
const renk = c => new T.Color(c).convertSRGBToLinear();

PK.oyun({
  id: 'sopa', ad: 'Sopa Düellosu', alt: 'Vur, blokla, suya düşme', renk: '#4aa8c9', renk2: '#a9e0e8', sure: SURE, ortam: 'seker', muzik: 262, etiketY: .5, hareketAd: 'Denge',
  tuslar: [['Sol tık / E', 'Vur (C ile alçak)'], ['Sağ tık / Q', 'Blok'], ['Boşluk', 'Sahte hamle'], ['C', 'Alçak']], tusAd: ['Sahte', 'Vur', 'Blok', 'Alçak'],
  kamera: { yon: [0, .62, 1], min: 12, max: 22, fov: 40, h: [0, .3, 0] },
  kurallar: [
    { b: 'Yüksek ya da alçak vur', y: 'Sol tıkla vur, C basılıysa alçaktan. Boşluk sahte hamle.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .78, u = Q.don(t, 2), al = Math.floor(t / 2) % 2; Q.zemin(c, w, h, y, '#6cc4d6'); Q.k(c, w * .1, y - 4, w * .8, 16, 8, '#b98455'); Q.ayi(c, w * .28, y - 4, 1, '#ff6b57', u > .45 && u < .7 ? 'it' : 'dur', t); Q.ayi(c, w * .72, y - 4, 1, '#3aa0ff', u > .6 ? 'dus' : 'dur', t, -1); const a = u < .45 ? (al ? 40 : -60) : (al ? 6 : -34); Q.c(c, [[w * .33, y - 34], [w * .33 + (w * .3) * (u < .45 ? .5 : 1), y - 34 + a]], 7, '#e8c48a'); Q.y(c, w * .33 + (w * .3) * (u < .45 ? .5 : 1), y - 34 + a, 11, '#ff9fb4'); } },
    { b: 'Aynı yükseklikten blokla', y: 'Q basılı tut, C ile alt blok. Yanlış yükseklik tutmaz.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .78, al = Math.floor(t / 1.6) % 2; Q.zemin(c, w, h, y, '#6cc4d6'); Q.k(c, w * .1, y - 4, w * .8, 16, 8, '#b98455'); Q.ayi(c, w / 2, y - 4, 1.1, '#4cc970', al ? 'egil' : 'dur', t); const yy = al ? y - 20 : y - 56; Q.c(c, [[w / 2 + 30, yy - 24], [w / 2 + 30, yy + 18]], 8, '#ff9fb4'); Q.ok(c, w * .9, yy, w / 2 + 44, yy, '#fff'); } },
    { b: 'Dengeni koru', y: 'Top kenara kaçarsa A ve D ile ortala. Beklerken A ya da D ile tahmin et.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .5, v = Math.sin(t * 2) * w * .28; Q.k(c, w * .15, y - 8, w * .7, 16, 8, '#ffffff'); Q.k(c, w * .15, y - 8, w * .1, 16, 8, '#ff8a7a'); Q.k(c, w * .75, y - 8, w * .1, 16, 8, '#ff8a7a'); Q.y(c, w / 2 + v, y, 14, '#2f6f8f'); Q.yazi(c, v > 0 ? 'A' : 'D', w / 2, y + 48, 34, '#fff', '#17324a'); } }
  ],
  dogum(O, i, n) { const p = iskele(i, n); return [p[0], 0, p[2], 0]; },
  kur(O) {
    const m = this, n = O.n || (O.kadro && O.kadro.length) || 8, r = O.rnd; O.itYok = O.tutYok = true;
    m.faz = r() * 6; m.kur_ = false; m.sira = null; m.L = null; m.puan = []; m.tah = []; m.gor = null;
    const s = O.parca('sabit'), R = G.RAPIER;
    s._c(R.ColliderDesc.cuboid(6.2, .2, .8), { p: [0, -.2, -5.2] });
    for (const z of n >= 6 ? [-1.4, 2.4] : [.6]) s._c(R.ColliderDesc.cylinder(3, .45), { p: [0, -.45, z], q: E(0, 0, PI / 2) });
    s.bitir(); if (O.sahne) this.dekor(O, n);
  },
  dekor(O, n) {
    const m = this, y = new PK.Yapi(), C = PK.dekor, r = PK.zar(31);
    O.su = PK.su(O.sahne, O.ort, { y: SU, sig: '#6fd3c4', derin: '#23738f', dalga: .09, ayna: O.kal === 'yuksek' });
    y.kutu([12.4, .34, 1.6], '#dcae77', { p: [0, -.17, -5.2], r: .12 });
    for (let i = -5; i <= 5; i += 2.5) y.sil(.16, 2.4, '#8d5f41', { p: [i, -1.4, -4.6], seg: 10 });
    const ks = n >= 6 ? [-1.4, 2.4] : [.6];
    for (const z of ks) for (const x of [-3.3, 3.3]) { y.sil(.2, 1.9, '#8d5f41', { p: [x, -1.15, z], seg: 12 }); y.kure(.24, '#fff0dc', { p: [x, -.15, z], s: [1, .7, 1], seg: 12, seg2: 8 }); }
    C.cember(30, 10, 17, r, (x, z) => { if (z > 4) return; C.kaya(y, [x, SU, z], .5 + r() * .7, r); (r() < .5 ? C.cam : C.agac)(y, [x, SU + .2, z - .6], .9 + r() * .7, r); });
    O.sahne.add(y.mesh({ golge: false }));
    const mal = c => new T.MeshLambertMaterial({ color: renk(c) }), duz = c => new T.MeshBasicMaterial({ color: renk(c), depthTest: false, transparent: true });
    m.gor = ks.map(z => {
      const kutuk = new T.Group(); kutuk.position.set(0, -.45, z); const g = new T.CylinderGeometry(.45, .45, 6, 18); g.rotateZ(PI / 2); kutuk.add(new T.Mesh(g, mal('#b98455')));
      for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2, c = new T.Mesh(new T.BoxGeometry(5.7, .05, .07), mal('#94653f')); c.position.set(0, Math.cos(a) * .45, Math.sin(a) * .45); c.rotation.x = a; kutuk.add(c); }
      for (const x of [-3.02, 3.02]) { const c = new T.Mesh(new T.CircleGeometry(.36, 18), mal('#f0d0a0')); c.position.x = x; c.rotation.y = x < 0 ? -PI / 2 : PI / 2; kutuk.add(c); }
      O.sahne.add(kutuk);
      const sopa = [0, 1].map(k => {
        const dis = new T.Group(), ic = new T.Group(); dis.add(ic); dis.rotation.y = k ? PI : 0;
        const sap = new T.CylinderGeometry(.05, .05, 1.6, 8); sap.rotateZ(-PI / 2); const a = new T.Mesh(sap, mal('#e8c48a')); a.position.x = .5; ic.add(a);
        const uc = new T.CylinderGeometry(.17, .17, .42, 14); uc.rotateZ(-PI / 2); for (const x of [-.42, 1.45]) { const u = new T.Mesh(uc, mal(k ? '#8fc4f2' : '#ff9fb4')); u.position.x = x; ic.add(u); for (const d of [-.21, .21]) { const t = new T.Mesh(new T.SphereGeometry(.17, 12, 8), u.material); t.position.x = x + d; t.scale.x = .55; ic.add(t); } }
        dis.visible = false; O.sahne.add(dis);
        const bar = new T.Group(), kutu = (w, c, x, o) => { const q = new T.Mesh(new T.PlaneGeometry(w, .14), duz(c)); q.position.x = x; q.renderOrder = o; bar.add(q); return q; };
        kutu(1.3, '#ffffff', 0, 20); kutu(.22, '#ff9a8a', -.54, 21); kutu(.22, '#ff9a8a', .54, 21); kutu(.04, '#9fc8d4', 0, 21);
        const top = new T.Mesh(new T.CircleGeometry(.11, 16), duz('#2f6f8f')); top.renderOrder = 22; bar.add(top); bar.visible = false; O.sahne.add(bar);
        return { dis, ic, bar, top, a: .5 };
      });
      return { kutuk, sopa };
    });
    /* bekleyenlerin tahmin okları */
    m.ok = []; for (let i = 0; i < n; i++) { const g = new T.ConeGeometry(.17, .36, 4); const c = new T.Mesh(g, mal('#ffd451')); c.visible = false; O.sahne.add(c); m.ok.push(c); }
  },
  /* --- kurucu --- */
  baslat(O) {
    const m = this, n = O.oy.length; m.kur_ = true; m.sira = O.rnd.kar(O.oy.map(p => p.i));
    m.puan = O.oy.map(() => 0); m.tah = O.oy.map(() => 0);
    m.oy = O.oy.map(p => ({ konum: [iskele(p.i, n)[0], 0, -5.2], z0: 0, gec: null, islak: 0, e: 0, onIt: 0, onZip: 0, bk: {} }));
    m.L = (n >= 6 ? [0, 1] : [0]).map(k => ({ k, z: kutukZ(n, k), es: [-1, -1], seri: [0, 0], t: 0, bos: .2 + k * .3, d: null }));
    m.L.forEach(L => this.doldur(O, L));
  },
  git(O, i, x, y, z, sure) { const a = this.oy[i]; a.gec = { b: a.konum.slice(), s: [x, y, z], t: 0, sure }; },
  doldur(O, L) {
    const m = this;
    for (let k = 0; k < 2; k++) {
      const s = m.sira.findIndex(j => !m.oy[j].e); if (L.es[k] >= 0 || s < 0) continue;
      const i = m.sira.splice(s, 1)[0]; L.es[k] = i; L.seri[k] = 0; this.git(O, i, k ? ARA : -ARA, 0, L.z, .7);
      m.tah[i] = 0; m.oy[i].islak = 0; O.olay('yaz', [i, 'Sıra sende!', '#2f8fb0']);
    }
    if (L.es[0] < 0 || L.es[1] < 0) return;
    L.t = 0; L.d = [0, 1].map(k => ({ b: 0, v: (O.sans() - .5) * .3, st: BOS, h: 0, t: 0, sahte: 0, guc: 1, dus: 0 }));
    for (const i of m.sira) m.tah[i] = 0;
  },
  adim(O, dt) {
    if (!O.host) return; const m = this; if (!m.kur_) this.baslat(O);
    /* bekleyenler iskelede sırayla durur */
    m.sira.forEach((i, s) => { const a = m.oy[i], h = iskele(s, O.oy.length); if (!a.gec && !a.e && Math.hypot(a.konum[0] - h[0], a.konum[2] - h[2]) > .1) this.git(O, i, h[0], h[1], h[2], .5); });
    for (const L of m.L) this.duello(O, L, dt);
    for (const p of O.oy) this.yerlestir(O, p, dt);
  },
  duello(O, L, dt) {
    const m = this, t = O.t;
    if (L.es[0] < 0 || L.es[1] < 0) { L.bos -= dt; if (L.bos <= 0 && t < SURE - 6) this.doldur(O, L); return; }
    if (!L.d) { L.bos -= dt; if (L.bos > 0) return; if (t >= SURE - 6) return; this.doldur(O, L); if (!L.d) return; }
    L.t += dt; const basla = L.t > 1.1, spin = donus(t, m.faz + L.k * 1.7), gec = 1 + Math.max(0, L.t - 7) * .3;
    const gir = [0, 1].map(k => this.girdi(O, L, k, dt));
    for (let k = 0; k < 2; k++) {
      const d = L.d[k], g = gir[k], i = L.es[k], a = m.oy[i];
      d.t += dt; d.guc = Math.min(1, d.guc + (d.st === BLOK ? 0 : dt * .45));
      if (basla && (d.st === BOS || d.st === BLOK)) {
        if ((g.vur || g.sahte) && !a.gec) { d.st = KALDIR; d.t = 0; d.h = g.al; d.sahte = g.sahte && !g.vur ? 1 : 0; }
        else if (g.blok && d.guc > (d.st === BLOK ? 0 : .3)) { if (d.st !== BLOK) { d.st = BLOK; d.t = 0; } d.h = g.al; d.guc -= dt * .55; }
        else { d.st = BOS; d.h = g.al; }
      }
      if (d.st === KALDIR) {
        if (d.sahte && d.t > VURUS * .75) { d.st = DON; d.t = 0; d.bek = .14; }
        else if (d.t > VURUS) { d.st = VUR; d.t = 0; this.carp(O, L, k); }
      } else if (d.st === VUR && d.t > .14) { d.st = DON; d.t = 0; } else if (d.st === DON && d.t > d.bek) { d.st = BOS; d.t = 0; }
      /* denge: kütük döndükçe top kayar */
      d.v += (d.b * 1.5 + spin * .75) * gec * dt + (basla ? g.x * 3.4 * dt : 0); d.v *= Math.exp(-1.5 * dt); d.b += d.v * dt * (basla ? 1 : .2);
    }
    const u = [Math.abs(L.d[0].b), Math.abs(L.d[1].b)];
    if (L.t > EN_COK) this.bitir(O, L, u[0] > u[1] ? 0 : 1); else if (u[0] >= 1 || u[1] >= 1) this.bitir(O, L, u[0] > u[1] ? 0 : 1);
    /* tahminler: düellonun ilk 6 saniyesi */
    if (L.d && L.t < 6) m.sira.forEach((i, s) => { if (s % m.L.length !== L.k || m.tah[i]) return; const p = O.oy[i]; let x = p.gir.x; if (p.bot) x = O.sans() < dt * .6 ? (O.sans() < .5 ? -1 : 1) : 0; if (Math.abs(x) > .5) { const k = x < 0 ? 0 : 1; m.tah[i] = (L.k * 2 + k) + 1; O.olay('yaz', [i, k ? 'Tahminin: sağdaki' : 'Tahminin: soldaki', '#c98a00']); } });
  },
  girdi(O, L, k, dt) {
    const m = this, i = L.es[k], p = O.oy[i], a = m.oy[i], d = L.d[k], g = p.gir;
    if (!p.bot) { const o = { x: g.x, al: g.egil ? 1 : 0, vur: g.it && !a.onIt, sahte: g.zip && !a.onZip, blok: !!g.tut }; a.onIt = g.it; a.onZip = g.zip; return o; }
    /* bot: gecikmeli görür, arada yanılır */
    const B = a.bk, bec = p.z.bec || .65, o = L.d[1 - k], out = { x: 0, al: B.al || 0, vur: false, sahte: false, blok: false };
    B.dT = (B.dT || 0) - dt; if (B.dT <= 0) { B.dT = .1 + (1 - bec) * .3; B.x = Math.abs(d.b) > .15 ? -Math.sign(d.b + d.v * .3) * (.5 + bec * .5) : 0; if (O.sans() < (1 - bec) * .12) B.x = -B.x; }
    out.x = B.x || 0;
    if (o.st === KALDIR) { if (!B.gordu) { B.gordu = 1; B.tep = .1 + (1 - bec) * .2 + O.sans() * .08; B.koru = O.sans() < .3 + bec * .4; B.kh = O.sans() < .55 + bec * .25 ? o.h : 1 - o.h; } if (B.koru && o.t > B.tep) { out.blok = true; out.al = B.kh; } } else { B.gordu = 0; }
    B.sT = (B.sT == null ? .5 + O.sans() : B.sT) - dt;
    if (B.sT <= 0 && !out.blok && (d.st === BOS)) { B.sT = .7 + O.sans() * 1.3; B.al = out.al = O.sans() < .5 ? 1 : 0; if (O.sans() < .28) out.sahte = true; else out.vur = true; }
    return out;
  },
  carp(O, L, k) {
    const m = this, a = L.d[k], b = L.d[1 - k], p = O.oy[L.es[k]], q = O.oy[L.es[1 - k]], x = k ? -.2 : .2, y = a.h ? .55 : 1.35;
    p.itT = 0; const yon = d => d.b > .08 ? 1 : d.b < -.08 ? -1 : O.sans() < .5 ? -1 : 1;
    if (b.st === BLOK && b.h === a.h) { const s = yon(a); a.b += s * .2; a.v += s * .45; a.bek = .75; b.guc = Math.min(1, b.guc + .35); O.olay('vurus', [0, x, y, L.z]); }
    else { const s = yon(b); b.b += s * .4; b.v += s * .65; b.st = DON; b.t = 0; b.bek = .35; a.bek = .4; m.puan[p.i] += .01; O.olay('vurus', [1, -x * 2.5, y, L.z]); O.olay('vur', [p.i, q.i, 6]); }
    a.st = VUR; a.t = 0;
  },
  bitir(O, L, dusen) {
    const m = this, i = L.es[dusen], w = L.es[1 - dusen], kaz = 1 - dusen;
    m.puan[w] += 3; O.olay('yaz', [w, 'Kazandın! +3', '#2f9e5b']);
    m.sira.forEach(j => { if (!m.tah[j]) return; const v = m.tah[j] - 1; if (v >> 1 !== L.k) return; if ((v & 1) === kaz) { m.puan[j] += 1; O.olay('yaz', [j, 'Doğru tahmin +1', '#c98a00']); } m.tah[j] = 0; });
    const a = m.oy[i]; a.e = 1; a.gec = { b: a.konum.slice(), s: [a.konum[0] + (dusen ? .5 : -.5), SU - .7, L.z + .9], t: 0, sure: .6 };
    L.es[dusen] = -1; L.d = null; L.bos = 1.1; L.seri[kaz]++;
    /* üç galibiyetten sonra kazanan da dinlenir */
    if (L.seri[kaz] >= 3 && m.sira.length >= 1) { m.sira.push(w); L.es[kaz] = -1; L.seri[kaz] = 0; O.olay('yaz', [w, 'Üçte üç! Biraz dinlen', '#2f8fb0']); }
    m.sira.push(i);
  },
  yerlestir(O, p, dt) {
    const m = this, a = m.oy[p.i]; let g = a.gec, egik = 0, yaw = 0, yat = 0, tasi = false, k = -1, L = null;
    for (const l of m.L) { const j = l.es.indexOf(p.i); if (j >= 0) { L = l; k = j; } }
    if (g) {
      g.t += dt; const u = Math.min(1, g.t / g.sure), atla = a.e === 1 ? .9 : 1.1;
      a.konum = [lerp(g.b[0], g.s[0], u), lerp(g.b[1], g.s[1], u) + Math.sin(u * PI) * atla, lerp(g.b[2], g.s[2], u)];
      if (a.e === 1) yat = u * 2.6 * (g.s[0] < g.b[0] ? 1 : -1);
      if (u >= 1) {
        a.gec = null;
        if (a.e === 1) { a.e = 2; a.islak = 0; O.olay('sic', [p.i, +a.konum[0].toFixed(1), SU, +a.konum[2].toFixed(1)]); a.sudaT = .7; }
        else if (a.e === 3) { a.e = 0; a.islak = 1.6; }
      }
    } else if (a.e === 2) {
      a.sudaT -= dt;
      if (a.sudaT <= 0) { a.e = 3; const h = iskele(Math.max(0, m.sira.indexOf(p.i)), O.oy.length); this.git(O, p.i, h[0], h[1], h[2], .8); }
    }
    let x = a.konum[0], y = a.konum[1], z = a.konum[2];
    if (L) {
      yaw = k ? -PI / 2 : PI / 2; tasi = true;
      if (L.d && !a.gec) { const d = L.d[k]; egik = d.h; yat = d.b * .6; }
    } else if (a.islak > 0) { a.islak -= dt; yaw = Math.sin(a.islak * 38) * .7; egik = 1; }
    if (a.e === 2) y += Math.sin(O.t * 9) * .06;
    qa.setFromAxisAngle(X, yat); qb.setFromAxisAngle(UP, yaw); qa.multiply(qb);
    p.durum = D.BEKLE; p.egik = egik; p.tasi = tasi; p.yerde = !a.gec; p.yaw = yaw; p.itT += dt;
    const py = y + (egik ? K.YUKE : K.YUK);
    p.b.setTranslation({ x, y: py, z }, true); p.b.setRotation(qa, true);
  },
  bot() {},
  olay(O, ad, d) {
    const m = this;
    if (ad === 'say') { m.son = d; d.s.forEach((v, i) => { if (O.oy[i]) O.oy[i].sn = v / 100; }); }
    else if (ad === 'vurus' && O.sahne) { PK.ses('it', d[0] ? .8 : .5); if (O.efekt) O.efekt.sac(d[1], d[2], d[3], d[0] ? 12 : 7, d[0] ? ['#ffffff', '#ffd451', '#ff9fb4'] : ['#ffffff', '#cfe8f0'], d[0] ? .7 : .45); }
  },
  durumPaketi(O) {
    const m = this;
    return { L: m.L.map(L => L.d ? [L.es[0], L.es[1], ...[].concat(...L.d.map(d => [Math.round(d.b * 100), d.st, d.h]))] : 0), s: m.puan.map(v => Math.round(v * 100)), t: m.tah.slice() };
  },
  hakem(O, dt) {
    const m = this; if (!m.kur_) return;
    for (const p of O.oy) p.sn = m.puan[p.i];
    m.yT = (m.yT || 0) - dt;
    const iz = m.L.map(L => L.d ? L.d[0].st + '' + L.d[0].h + L.d[1].st + L.d[1].h : '-').join();
    if (m.yT <= 0 || iz !== m.iz) { m.yT = .07; m.iz = iz; O.olay('say', this.durumPaketi(O)); }
    if (O.t >= SURE - 6 && m.L.every(L => !L.d) && !O.sonT) O.sonT = O.t;
    if ((O.sonT && O.t > O.sonT + 1.4) || O.t > SURE + EN_COK) O.bitti = PK.sirala(O.oy.map(p => p.i), i => Math.round(m.puan[i] * 100));
  },
  deger(O, p, son) { const v = Math.floor((p.sn || 0) + 1e-6); return son ? v + ' puan' : v; },
  kare(O, dt) {
    const m = this, S = m.son; if (!m.gor) return;
    const yum = 1 - Math.exp(-dt * 26);
    m.gor.forEach((g, n) => {
      g.kutuk.rotation.x += donus(O.t, m.faz + n * 1.7) * dt * 1.6;
      const L = S && S.L[n];
      g.sopa.forEach((s, k) => {
        const p = L && O.oy[L[k]], R = p && p.R, var_ = !!(R && !R.gizli);
        s.dis.visible = s.bar.visible = var_; if (!var_) return;
        const b = L[2 + k * 3] / 100, st = L[3 + k * 3], al = L[4 + k * 3];
        const hedef = st === KALDIR ? (al ? -2.5 : 2.3) : st === VUR ? (al ? -.42 : .2) : st === BLOK ? (al ? -1.25 : 1.35) : (al ? -.2 : .55);
        s.a += (hedef - s.a) * (st === VUR ? 1 : yum);
        const yk = R.egik ? K.YUKE : K.YUK;
        s.dis.position.set(R.x + (k ? -.38 : .38) + (st === BLOK ? (k ? -.2 : .2) : 0), R.y - yk + (R.egik ? .62 : .95), R.z + .34); s.ic.rotation.z = s.a;
        s.bar.position.set(R.x, R.y - yk + 2.55, R.z + (k ? .02 : 0)); s.top.position.x = kis(b, -1, 1) * .58;
        s.top.material.color.copy(renk(Math.abs(b) > .65 ? '#e0483a' : '#2f6f8f'));
        if (O.kam) s.bar.quaternion.copy(O.kam.quaternion);
      });
    });
    m.ok.forEach((c, i) => {
      const v = S && S.t[i], p = O.oy[i]; c.visible = !!(v && p && p.R);
      if (!c.visible) return; c.position.set(p.R.x, p.R.y + 1.55, p.R.z); c.rotation.z = (v - 1) & 1 ? -PI / 2 : PI / 2;
    });
    /* silkelenen ıslaklar damla saçar */
    if (O.efekt) for (const p of O.oy) { const R = p.R; if (R && R.egik && !R.gizli && R.z < -4 && Math.random() < dt * 30) O.efekt.at(R.x + (Math.random() - .5) * .6, R.y + .2 + Math.random() * .5, R.z, (Math.random() - .5) * 3, 1.5, (Math.random() - .5) * 2, .06, '#bfeaf5', .5, {}); }
  }
});
})(typeof window !== 'undefined' ? window : globalThis);
