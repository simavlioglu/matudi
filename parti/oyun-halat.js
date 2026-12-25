/* Halat Çekme: çamur çukurunun üstünde ritimle çekiş */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, K = PK.K, C = PK.dekor, E = PK.eul, kis = PK.kis, PI = Math.PI;
const L = 1.9, BAS = 2.3, ARA = 1.15, Y0 = .6, Y1 = .92, SURE = 18; /* kazanma payı, ilk sıra, aralık, yeşil bölge, el süresi */
const qa = new T.Quaternion(), qb = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), ON = new T.Vector3(0, 0, 1);
const taraf = k => k ? 1 : -1;
const yerX = (p, s) => taraf(p.takim) * (BAS + (p.i >> 1) * ARA) + s;
PK.oyun({
  id: 'halat', raund: 3, ad: 'Halat Çekme', alt: 'Ritmi tut, rakibi çamura indir', renk: '#b9764a', renk2: '#ffe394', sure: 90, ortam: 'ciftlik', muzik: 330, takim: true, tozRenk: '#c9a878', tusAd: ['Çek', 'Çek', 'Tut', 'Eğil'], tuslar: [['Sol tık / Boşluk', 'Işık yeşilken çek']],
  kamera: { yon: [0, .62, 1], min: 14, max: 24, fov: 40, h: [0, 0, 0], mer: .6 },
  kurallar: [
    { b: 'Yeşilde çek', y: 'İşaret yeşil bölgeye gelince sol tık ya da Boşluk. Her vuruşta tek hakkın var.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 1.3), ok = u > Y0 && u < Y1; zemin(c, w, h, y); Q.k(c, w * .15, h * .2, w * .7, 16, 8, '#fff8ef'); Q.k(c, w * (.15 + .7 * Y0), h * .2, w * .7 * (Y1 - Y0), 16, 8, '#4cc970'); Q.y(c, w * (.15 + .7 * u), h * .2 + 8, 11, ok ? '#2e9e52' : '#5b4336'); ip(c, w, y - 30); Q.ayi(c, w * .22, y, 1, '#ff6b57', 'it', ok ? .3 : 0); Q.ayi(c, w * .78, y, 1, '#3aa0ff', 'it', 0); } },
    { b: 'Nefesini kolla', y: 'Her çekiş güç harcar. Yorulunca bir vuruş dinlen.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 3); zemin(c, w, h, y); Q.ayi(c, w * .5, y, 1.3, '#ffc531', u < .5 ? 'it' : 'kos', u < .5 ? (t % .8) : 0); Q.k(c, w * .3, h * .2, w * .4, 14, 7, '#fff8ef'); Q.k(c, w * .3, h * .2, w * .4 * (u < .5 ? 1 - u * 1.6 : .2 + (u - .5) * 1.6), 14, 7, '#ffc21e'); } },
    { b: 'İki el alan kazanır', y: 'Sabun ve yağmura dikkat. Kaybeden takım çamura!', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 2.4); zemin(c, w, h, y); Q.k(c, w * .36, y - 5, w * .28, 16, 8, '#7a5236'); ip(c, w, y - 30); Q.ayi(c, w * .18, y, 1, '#ff6b57', 'it', .3); const x = w * (.82 - kis(u * 1.6, 0, 1) * .3); Q.ayi(c, x, y + (u > .6 ? 10 : 0), 1, '#3aa0ff', 'it', 0); if (u > .6) Q.yazi(c, 'ŞLAP!', w * .55, h * .28, 34, '#fff', '#5b4336'); } }
  ],
  dogum(O, i, n) { const k = i % 2; return [taraf(k) * (BAS + (i >> 1) * ARA), 0, (i >> 1) % 2 ? -.26 : .26, -taraf(k) * PI / 2]; },

  kur(O) {
    const m = this, s = O.parca('sabit'), R = G.RAPIER; O.tutYok = true; O.itYok = true;
    Object.assign(m, { s: 0, v: 0, el: 0, ph: 0, tb: 0, t0: 0, P: 1.2, sk: [0, 0], ev: 0, evT: 0, evK: 0, st: [], kay: [], cek: [], say: 0, ft: 0 });
    s._c(R.ColliderDesc.cuboid(14, .5, 7), { p: [0, -.5, 0], surt: .9 });
    [[14.5, 0, .5, 7], [-14.5, 0, .5, 7], [0, 7.5, 14, .5], [0, -7.5, 14, .5]].forEach(q => s._c(R.ColliderDesc.cuboid(q[2], 5, q[3]), { p: [q[0], 4, q[1]], surt: 0 }));
    if (s.y) this.dekor(O, s.y); s.bitir();
    if (!O.sahne) return;
    const y = new PK.Yapi(); y.sil(.075, 13.4, '#d9b06a', { q: E(0, 0, PI / 2), seg: 10, r: .03 }); for (let i = -24; i <= 24; i++) y.halka(.078, .022, '#b98a48', { p: [i * .27, 0, 0], q: E(0, PI / 2 + .35, 0), seg: 10 });
    y.kutu([.16, .55, .06], '#ff5f57', { p: [0, -.3, 0], r: .02 }).kure(.15, '#fff8ef', {});
    m.ip = y.mesh(); m.ip.position.set(0, .82, 0); O.sahne.add(m.ip);
    m.lamba = new T.Mesh(new T.SphereGeometry(.42, 24, 16), new T.MeshBasicMaterial({ color: 0x888888 })); m.lamba.position.set(0, 3.5, -2.6); O.sahne.add(m.lamba);
    m.sabun = new T.Mesh(new T.CircleGeometry(1.7, 32).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: .75 })); m.sabun.scale.set(1.5, 1, .8); m.sabun.visible = false; O.sahne.add(m.sabun);
  },
  dekor(O, y) {
    const r = PK.zar(57);
    y.donel([[0, 0], [20, -.002], [46, -.02], [80, -.4]], '#a6cf62', { seg: 48, alt: 0, pz: 1 });
    y.kutu([17, .02, 3.6], '#d8b888', { p: [0, .004, 0], r: .004, alt: 0, pz: 1 });
    y.sil(1.55, .03, '#8a5c3c', { p: [0, .022, 0], s: [1.15, 1, 1.25], r: .01, alt: 0, seg: 36 }).sil(1.2, .02, '#6f472f', { p: [0, .042, .05], s: [1.15, 1, 1.2], r: .008, alt: 0, seg: 30 });
    for (let i = 0; i < 22; i++) { const a = i / 22 * PI * 2; y.kure(.2 + r() * .14, '#9a6c48', { p: [Math.cos(a) * 1.82, .02, Math.sin(a) * 1.98], s: [1, .5, 1], seg: 10, seg2: 7 }); }
    [-1, 1].forEach(k => { y.sil(.07, 3.4, '#fff3e0', { p: [k * 1.9, 1.7, -2.6] }); });
    y.kap(.07, 3.8, '#fff3e0', { p: [0, 3.95, -2.6], q: E(0, 0, PI / 2) });
    C.cit(y, [-10, 0, -4.4], [10, 0, -4.4], '#fff3e0', .9);
    C.ip(y, [-8, 3.6, -4.6], [8, 3.6, -4.6], 24, PK.RENK, 1); [-8, 8].forEach(x => y.sil(.08, 3.8, '#fff3e0', { p: [x, 1.8, -4.6] }));
    [-7.5, -6, 6.2, 7.8].forEach((x, i) => { y.kutu([1.4, .8, .9], '#e8c25c', { p: [x, .4, -3.4 + (i % 2) * .3], r: .12, pz: 1 }); });
    C.cember(20, 16, 30, r, (x, z) => { if (z > 8) return; C.agac(y, [x, 0, z], 1.3 + r() * .9, r); });
    for (let i = 0; i < 40; i++) { const x = (r() - .5) * 22, z = (r() < .5 ? -1 : 1) * (2.4 + r() * 3.5); C.ot(y, [x, 0, z], .8, r, '#7fb046'); if (r() < .3) C.cicek(y, [x + .4, 0, z], .8, '#ffffff'); }
  },

  adim(O, dt) {
    const m = this, t = O.t;
    if (!O.host) { m.s += m.v * dt + (m.hs == null ? 0 : (m.hs - m.s) * .15); if (m.hs != null) m.hs += m.v * dt; }
    for (const p of O.oy) {
      const bas = !!(p.gir.it || p.gir.zip), yeni = bas && !p.basO; p.basO = bas; p.zipO = true; p.gir.x = p.gir.z = 0;
      if (O.host && yeni && m.ph === 1) m.bas(O, p);
      if (p.uzak || m.ph === 2) continue;
      const i = p.i, son = m.cek[i] == null ? 9 : t - m.cek[i], kay = m.kay[i] > t, egim = kay ? -.32 : m.ph === 1 ? .24 + Math.max(0, .3 - son * .7) : .06;
      p.yaw = -taraf(p.takim) * PI / 2; qa.setFromAxisAngle(ON, -taraf(p.takim) * egim); qb.setFromAxisAngle(UP, p.yaw); qa.multiply(qb);
      p.b.setTranslation({ x: yerX(p, m.s), y: K.YUK, z: p.dogum[2] }, true); p.b.setLinvel({ x: m.v, y: 0, z: 0 }, true); p.b.setRotation(qa, true); p.b.setAngvel({ x: 0, y: 0, z: 0 }, true);
    }
  },
  /* host: bir basış. Her vuruşta yalnız ilk basış sayılır, bu yüzden tuşa abanmak işe yaramaz */
  bas(O, p) {
    const m = this, i = p.i, u = (O.t - m.t0) / m.P, n = Math.floor(u), f = u - n;
    if (p.vurusN === m.el + ':' + n) return; p.vurusN = m.el + ':' + n;
    const g = m.st[i];
    if (f >= Y0 && f <= Y1) {
      const tam = Math.abs(f - (Y0 + Y1) / 2) < .07, adet = O.oy.filter(o => o.takim === p.takim).length;
      let guc = (.3 + .7 * g) * (tam ? 1.2 : 1); if (m.ev === 1 && m.evK === p.takim) guc *= .72;
      const hizlan = 1 + Math.max(0, O.t - m.t0 - 9) * .16;
      m.v += taraf(p.takim) * guc / adet * 2.6 * hizlan * (m.ev === 2 ? 1.25 : 1);
      m.st[i] = Math.max(0, g - (tam ? .12 : .17)); p.cekPuan=(p.cekPuan||0)+(tam?2:1); O.olay('cek', [i, tam ? 2 : 1]);
    } else {
      m.st[i] = Math.max(0, g - .12); if (m.ev === 2) m.v -= taraf(p.takim) * .12; O.olay('cek', [i, 0]);
    }
  },
  olay(O, ad, d) {
    const m = this, UI = G.PK.UI;
    if (ad === 'say') {
      if (O.host) return; const [s, v, t0, P, el, ph, a, b, ev, evK] = d; m.hs = s; m.v = v; m.t0 = t0; m.P = P; m.el = el; m.ph = ph; m.sk = [a, b]; m.ev = ev; m.evK = evK; m.st = d[10].map(x => x / 100);
    } else if (ad === 'cek') {
      const [i, k] = d, p = O.oy[i]; if (k) m.cek[i] = O.t; else m.kay[i] = O.t + .4;
      if (O.sahne && p) { if (i === O.ben) { UI.art(i, k === 2 ? 'Harika!' : k ? 'Güzel' : 'Kaydın', k ? '#8ff0a8' : '#ffb0a0'); G.PK.ses(k ? 'it' : 'yay', k ? 1 : .5); } if (!k || m.ev === 2) O.efekt.sac(p.p.x, .15, p.p.z, 5, ['#9a6c48', '#c9a878'], .5, { g: 6 }); }
    } else if (ad === 'camur' && O.sahne) {
      G.PK.ses('su', 1); O.sarsil(.2); UI.yazi((d ? 'Mavi' : 'Kırmızı') + ' eli aldı!', -1, PK.RENK[d]);
      m.sicra = 1.1;
    }
  },
  yeniEl(O) {
    const m = this; m.ph = 0; m.tb = O.t; m.s = m.v = 0; m.ev = 0; m.kay = []; m.cek = [];
    m.P = [1.25, 1.1, .98][m.el] || .98; m.t0 = O.t + 2;
    for (const p of O.oy) { m.st[p.i] = 1; p.vurusN = null; O.isinla(p, yerX(p, 0), 0, p.dogum[2], p.dogum[3]); }
    O.olay('yaz', [-1, m.el === 2 ? 'Son el!' : (m.el + 1) + '. el: ışığı bekle', '#b9764a']);
  },
  basla(O) { this.m0 = 0; this.tb = 0; this.t0 = 2; O.oy.forEach(p => { this.st[p.i] = 1; }); },
  bitirMac(O) {
    const g = k => O.oy.filter(p => p.takim === k).map(p => p.i), [a, b] = this.sk;
    O.bitti = a === b ? [O.oy.map(p => p.i)] : a > b ? [g(0), g(1)] : [g(1), g(0)];
  },
  hakem(O, dt) {
    const m = this, t = O.t;
    if (m.ph === 0) { if (t >= m.t0) { m.ph = 1; m.evT = m.t0 + 5 + O.sans() * 2; m.olayVar = false; O.olay('yaz', [-1, 'Çek!', '#4cc970']); } }
    else if (m.ph === 1) {
      m.s += m.v * dt; m.v *= Math.exp(-dt * 3);
      for (const p of O.oy) m.st[p.i] = Math.min(1, m.st[p.i] + dt * .1);
      if (!m.olayVar && t > m.evT) {
        m.olayVar = true; m.ev = m.el === 0 ? (O.sans() < .5 ? 1 : 2) : m.el === 1 ? 3 - (m.ilkEv || 1) : (O.sans() < .5 ? 1 : 2); if (m.el === 0) m.ilkEv = m.ev;
        m.evK = m.s < 0 ? 0 : 1; /* sabun öndeki takımın ayağına */ m.evB = t + 5;
        O.olay('yaz', [-1, m.ev === 1 ? (m.evK ? 'Mavi' : 'Kırmızı') + ' sabuna bastı!' : 'Yağmur! Zemin kayıyor', m.ev === 1 ? PK.RENK[m.evK] : '#4a8fd0']);
      }
      if (m.ev && t > m.evB) m.ev = 0;
      if (Math.abs(m.s) >= L || t - m.t0 > SURE) {
        const k = m.s < 0 ? 0 : m.s > 0 ? 1 : (O.sans() < .5 ? 0 : 1); m.sk[k]++; m.ph = 2; m.tb = t; m.ev = 0; m.v = 0;
        for (const p of O.oy) if (p.takim !== k) { /* kaybeden çukura uçar */
          const sira = p.i >> 1, hx = (sira - 1.5) * .5 + (O.sans() - .5) * .5;
          O.darbe(p, 0, 5, 0, 2, 9); p.b.setLinvel({ x: (hx - p.p.x) / .55, y: 5.2 + sira * .5, z: -p.p.z + (O.sans() - .5) * 2 }, true);
        }
        O.olay('camur', k);
      }
    } else if (t - m.tb > 3.2) {
      m.el++; if (m.sk[0] > 1 || m.sk[1] > 1 || m.el > 2) m.bitirMac(O); else m.yeniEl(O);
    }
    if (!O.bitti && t > m.sure) m.bitirMac(O);
    m.say -= dt; if (m.say <= 0) { m.say = .1; O.olay('say', [+m.s.toFixed(3), +m.v.toFixed(3), +m.t0.toFixed(3), m.P, m.el, m.ph, m.sk[0], m.sk[1], m.ev, m.evK, O.oy.map(p => Math.round(m.st[p.i] * 100))]); }
  },
  takimDeger(O, k) { return this.sk[k]; }, deger(O, p, son) { return son ? this.sk[0] + ' - ' + this.sk[1] : ''; },
  bot(O, p) {
    const m = this, z = p.z; p.gir.x = p.gir.z = 0; p.gir.tut = 0; if (m.ph !== 1) return;
    const u = (O.t - m.t0) / m.P, n = m.el + ':' + Math.floor(u), f = u - Math.floor(u);
    if (z.n !== n) {
      z.n = n; z.bitti = false;
      const sapma = (O.sans() + O.sans() - 1) * (1.15 - z.bec) * (m.ev === 2 ? .5 : .38);
      z.an = (Y0 + Y1) / 2 + sapma;
      z.dinlen = m.st[p.i] < .25 + z.bec * .15 && O.sans() < .3 + z.bec * .5;
    }
    if (!z.bitti && !z.dinlen && f >= z.an) { z.bitti = true; p.gir.it = 1; }
  },
  kare(O, dt) {
    const m = this; if (!O.sahne || !m.ip) return; m.ft += dt;
    const f = frac(O.t, m), yesil = m.ph === 1 && f >= Y0 && f <= Y1;
    m.ip.position.set(m.s, m.ph === 2 ? Math.max(.1, .82 - (O.t - m.tb) * 1.6) : .82 + (yesil ? .04 : 0), 0);
    m.lamba.material.color.set(m.ph !== 1 ? '#c9bfb2' : yesil ? '#4fdc7a' : f > .45 && f < Y0 ? '#ffd15c' : '#ff7b6b').convertSRGBToLinear(); m.lamba.scale.setScalar(yesil ? 1.22 : 1);
    m.sabun.visible = m.ph === 1 && m.ev === 1; if (m.sabun.visible) { m.sabun.position.set(taraf(m.evK) * (BAS + 1.6) + m.s, .03, 0); if (Math.random() < dt * 14) O.efekt.at(m.sabun.position.x + (Math.random() - .5) * 4, .1, (Math.random() - .5) * 1.6, 0, .8 + Math.random(), 0, .09, '#eafaff', 1.2, { g: -.3, d: 1 }); }
    if (m.ph === 1 && m.ev === 2) for (let i = 0; i < 3; i++) O.efekt.at((Math.random() - .5) * 18, 5 + Math.random() * 2, (Math.random() - .5) * 8, -.5, -9, 0, .045, '#9fd4f5', .65, { g: 4, d: 0 });
    if (m.sicra > 0) { m.sicra -= dt; if (m.sicra < .7 && m.sicra > .35) for (let i = 0; i < 4; i++) O.efekt.at((Math.random() - .5) * 2.4, .1, (Math.random() - .5) * 2, (Math.random() - .5) * 6, 3 + Math.random() * 5, (Math.random() - .5) * 5, .07 + Math.random() * .08, i % 2 ? '#7a5236' : '#9a6c48', 1.1, { g: 14, d: .4 }); }
  },
  /* ritim çubuğu ve nefes göstergesi (this: oyun tanımı) */
  hudKur(hud, S, el) {
    const kutu = el('div', null, null, hud); kutu.style.cssText = 'position:absolute;left:50%;bottom:19%;transform:translateX(-50%);width:min(340px,70vw);pointer-events:none';
    const cubuk = (h, renk) => { const e = el('div', null, null, kutu); e.style.cssText = 'position:relative;height:' + h + 'px;border-radius:' + h + 'px;background:' + renk + ';margin-top:8px;box-shadow:0 3px 0 rgba(60,40,20,.25)'; return e; };
    const parca = (ust, css) => { const e = el('i', null, null, ust); e.style.cssText = 'position:absolute;display:block;' + css; return e; };
    const a = cubuk(22, '#fff8ef'); parca(a, 'top:0;bottom:0;border-radius:11px;background:#7fdc98;left:' + Y0 * 100 + '%;width:' + (Y1 - Y0) * 100 + '%');
    const im = parca(a, 'top:-4px;width:12px;height:30px;margin-left:-6px;border-radius:6px;background:#5b4336');
    const b = cubuk(10, 'rgba(255,248,239,.8)'), nf = parca(b, 'left:0;top:0;bottom:0;border-radius:5px;background:#ffc531');
    this.hd = { kutu, im, nf };
  },
  hudKare(O) {
    const m = O.mod, h = this.hd; if (!h) return; const g = m.st[O.ben];
    h.kutu.style.opacity = m.ph === 2 ? '0' : m.ph === 0 ? '.6' : '1'; h.im.style.left = (m.ph === 1 ? frac(O.t, m) * 100 : 0) + '%';
    h.nf.style.width = (g == null ? 100 : g * 100) + '%'; h.nf.style.background = g < .3 ? '#ff7b6b' : '#ffc531';
  }
});
function frac(t, m) { const u = (t - m.t0) / m.P; return u - Math.floor(u); }
function zemin(c, w, h, y) { c.fillStyle = '#9bc957'; c.fillRect(0, y - 3, w, h); c.fillStyle = '#b4dd74'; c.fillRect(0, y - 3, w, 5); }
function ip(c, w, y) { PK.ciz.c(c, [[w * .14, y], [w * .86, y]], 6, '#c99a55'); PK.ciz.k(c, w * .5 - 4, y, 8, 18, 3, '#ff5f57'); }
})(typeof window !== 'undefined' ? window : globalThis);
