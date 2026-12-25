/* DEV KAYDIRAK: kıvrımlı su kaydırağında simit yarışı. İlerleme yönü -Z; s = başlangıçtan uzaklık. */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, E = PK.eul, kis = PK.kis;
const L = 300, W = 7, EG = .12, AKIS = 5.4, ARA = 3, RAMPA = [104, 208];
const BY = '#fff4dc', MV = '#1c8fc4', MV2 = '#27a3d4', SR = '#ffbe14', KR = '#f4483f', MR = '#8b63e8', YS = '#3fbf7a';
/* kendi göğü: koyu mavi, sıcak güneş, uzağı kapatmayan sis */
if (PK.ORTAM) PK.ORTAM.kaydirak = { a: '#ffe3b0', b: '#1f6fd6', c: '#7cc8ee', gunes: '#ffe2a6', yon: [.6, .55, .3], sis: '#a9d6f2', sisA: 75, sisB: 290, gokI: .55, yer: '#3f7f9a', gI: 3.1, bulut: '#fff3e0' };
/* kaydırağın üstünde akan su: köpüklü şeritler */
function akanSu(O, m) {
  const P = [], U = [], I = []; let n = 0;
  for (let a = -5; a < L + 17; a += 2) {
    const b = a + 2; if (RAMPA.some(g => b > g && a < g + ARA)) continue;
    for (const s of [a, b]) for (const k of [-1, 1]) { P.push(m.xc(s) + k * (W / 2 - .05), yuk(s) + .045, -s); U.push((k + 1) / 2, s); }
    I.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); n += 4;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const u = { uT: { value: 0 } };
  const su = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float uT;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
      'void main(){float v=vU.y-uT*9.;float a=n(vec2(vU.x*16.,v*.35))*.65+n(vec2(vU.x*7.+3.,v*.9))*.35;float serit=smoothstep(.56,.74,a);float kenar=smoothstep(.17,.0,min(vU.x,1.-vU.x))*(.55+.45*n(vec2(vU.x*30.,v*2.2)));float k=clamp(serit*.75+kenar,0.,1.);gl_FragColor=vec4(mix(vec3(.45,.86,.98),vec3(1.),k),.12+k*.72);}' }));
  su.frustumCulled = false; su.onBeforeRender = () => { u.uT.value = performance.now() / 1000; }; O.sahne.add(su);
}
/* yolun üstünden geçen dev köpek balığı ağzı */
function agizKapisi(y, x, h, s, yon) {
  const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), yon - Math.PI), g = '#4a72a3';
  const at = (px, py, pz) => { const v = new T.Vector3(px, py, pz).applyQuaternion(q); return [x + v.x, h + v.y, -s + v.z]; };
  const cevir = (rz) => q.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(0, 0, rz)));
  y.halka(5.2, .95, g, { p: at(0, 0, 0), q, seg: 36, yay: Math.PI }).halka(4.35, .28, '#e8566a', { p: at(0, 0, .15), q, seg: 36, yay: Math.PI });
  for (let i = 1; i < 12; i++) { const a = i / 12 * Math.PI; y.ek(new T.ConeGeometry(.36, i % 2 ? 1.25 : .85, 4), '#ffffff', { p: at(Math.cos(a) * 3.85, Math.sin(a) * 3.85, .25), q: cevir(a + Math.PI / 2) }); }
  for (const [k, r] of [[-1, 1.25], [1, .9]]) y.kure(r, '#fffdf2', { p: at(k * 2.5, 6.1, .2) }).kure(r * .42, '#141018', { p: at(k * 2.2, 6.0, .2 + r * .95) });
  y.ek(new T.ConeGeometry(1.6, 3.4, 6), g, { p: at(0, 7.3, -.3), s: [1, 1, .28] });
}
const yuk = s => -EG * (kis(s, 6, L) - 6);
const bosluk = s => RAMPA.some(g => s > g - .3 && s < g + ARA + .3);

PK.oyun({
  id: 'kaydirak', raund: 3, ad: 'Dev Kaydırak', alt: 'Simitle su kaydırağı yarışı', renk: '#3db8dd', renk2: '#a6e6f4', sure: 95, ortam: 'kaydirak', muzik: 294, surgit: true, oturur: true, tozRenk: '#eafcff', golgeR: 17,
  tuslar: [['WASD', 'Yönlen'], ['Boşluk', 'Zıpla'], ['Sol tık / E', 'İt']],
  kamera: { yon: [0, .6, 1], min: 9, max: 24, fov: 55, h: [0, 0, 0] },
  kurallar: [
    { b: 'Bitişe ilk sen var', y: 'Durmak yok: kayarsın. Halka hızlandırır.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .72, u = Q.don(t, 1.6); oluk(c, w, h, y); Q.y(c, w * .62, y - 30, 30, SR); Q.y(c, w * .62, y - 30, 21, '#bfeaf6'); Q.ayi(c, w * (.1 + u * .8), y - 6, 1, '#3aa0ff', 'dur', t); } },
    { b: 'Rakibini it', y: 'Kenar açıksa uçar, biraz geriden döner.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .68, u = Q.don(t, 2), k = Math.max(0, (u - .4) / .6); oluk(c, w * .7, h, y); Q.ayi(c, w * (.16 + Math.min(u, .4) * .7), y - 6, 1, '#ff6b57', 'it', t); Q.ayi(c, w * (.52 + k * .34), y - 6 + k * k * 70, 1, '#4cc970', k > 0 ? 'dus' : 'dur', t); if (u > .38 && u < .55) Q.vurus(c, w * .49, y - 32, 16); } },
    { b: 'Rampadan uç', y: 'Dinozorlara çarpma, sersemlersin.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .7, u = Q.don(t, 1.8); oluk(c, w * .42, h, y); Q.k(c, w * .62, y, w * .34, 20, 9, MV); Q.k(c, w * .3, y - 9, w * .12, 12, 5, SR); const v = kis((u - .35) * 2, 0, 1); Q.ayi(c, w * (.1 + u * .78), y - 6 - Math.sin(v * Math.PI) * 52, 1, '#ffc531', v > 0 && v < 1 ? 'zipla' : 'dur', t); } }
  ],
  dogum(O, i) { const s = i < 4 ? 3 : .5, x = O.mod.xc(s) + (i % 4 - 1.5) * 1.45; return [x, 0, -s, Math.PI]; },
  xc(s) { const f = this.f || [0, 0], k = PK.yum(6, 26, s) * (1 - PK.yum(L - 22, L - 4, s)); return k * (6.5 * Math.sin(s * .056 + f[0]) + 3 * Math.sin(s * .103 + f[1])); },
  yon(s) { return Math.atan2(this.xc(s + 1) - this.xc(s - 1), -2); },
  kur(O) {
    const m = this, r = O.rnd, R = G.RAPIER; m.f = [r() * 6, r() * 6]; O.itGuc = 1.15; O.tutYok = true; O.sarsE = 9.5;
    m.halka = []; m.engel = []; m.ordek = []; m.sonB = 0; m.sonT = 0; m.varis = 0; m.kes = 0; m.kp = null; m.si = [];
    /* zemin parçaları */
    let p = null, n = 0;
    const parca = (a, b) => {
      if (!(n % 8)) { if (p) p.bitir(); p = O.parca('sabit', [0, 0, 0]); }
      const x0 = m.xc(a), x1 = m.xc(b), y0 = yuk(a), y1 = yuk(b), dx = x1 - x0, dz = b - a, yatay = Math.hypot(dx, dz), boy = Math.hypot(yatay, y1 - y0) + .18;
      const q = new T.Quaternion().setFromEuler(new T.Euler(Math.atan2(y1 - y0, yatay), Math.atan2(-dx, dz), 0, 'YXZ'));
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = -(a + b) / 2, son = a >= L - .1;
      const zem = son ? {} : { kay: .3, akis: [dx / yatay * AKIS, -dz / yatay * AKIS] };
      p.kutu([W, .6, boy], n % 2 ? MV : MV2, { p: [cx, cy - .3, cz], q, r: .12, zem });
      /* kenarlar: virajlarda yer yer açık */
      const acik = a > 30 && a < L - 20 && Math.floor(a / 12) % 2 === 1 ? (Math.floor(a / 42) % 2 ? 1 : -1) : 0;
      for (const yan of [-1, 1]) {
        const v = new T.Vector3(yan * (W / 2 + .22), .35, 0).applyQuaternion(q), at = [cx + v.x, cy + v.y, cz + v.z];
        if (yan !== acik || son) p.kutu([.45, 1.1, boy], Math.floor(n / 2) % 2 ? BY : son ? SR : KR, { p: at, q, r: .2, surt: 0 });
        else if (p.y) { v.set(yan * (W / 2 - .12), .02, 0).applyQuaternion(q); p.y.kutu([.22, .04, boy], SR, { p: [cx + v.x, cy + v.y, cz + v.z], q, r: .01 }); }
      }
      n++;
    };
    const dilim = (a, b) => { const k = Math.max(1, Math.ceil((b - a) / 4)); for (let i = 0; i < k; i++) parca(a + (b - a) * i / k, a + (b - a) * (i + 1) / k); };
    let s = -5; for (const g of RAMPA) { dilim(s, g); s = g + ARA; } dilim(s, L); dilim(L, L + 18); p.bitir();
    /* rampalar, arka ve son duvar */
    { const b = O.parca('sabit', [0, 0, 0]);
      for (const g of RAMPA) { const a = g - 1.6, c = g - .8, q = new T.Quaternion().setFromEuler(new T.Euler(Math.atan(-EG), m.yon(c) - Math.PI, 0, 'YXZ')), yn = m.yon(c); b.kutu([W, .16, 1.6], SR, { p: [m.xc(c), yuk(c) + .02, -c], q: new T.Quaternion().setFromEuler(new T.Euler(Math.atan(-EG), Math.atan2(-(m.xc(g) - m.xc(a)), 1.6), 0, 'YXZ')), r: .06, zem: { sek: 8.6 } }); if (b.y) for (const k of [-2, 0, 2]) b.y.kutu([.9, .04, .25], BY, { p: [m.xc(c) + k, yuk(c) + .12, -c], r: .01 }); }
      b.kutu([W + 1, 1.6, .5], KR, { p: [m.xc(-5), .5, 5.2], r: .2 }); b.kutu([W + 1, 1.8, .6], MR, { p: [0, yuk(L) + .6, -(L + 18.2)], r: .25 }); b.bitir(); }
    /* hız halkaları */
    for (let z = 22; z < L - 14; z += 38) { let h = z + r() * 5; if (RAMPA.some(g => h > g - 8 && h < g + 9)) h += 14; m.halka.push({ s: h, o: r.ar(-2, 2) }); }
    /* sabit engeller */
    { const b = O.parca('sabit', [0, 0, 0]);
      for (let z = 34; z < L - 14; z += 9) { const e = z + r() * 3; if (RAMPA.some(g => e > g - 7 && e < g + 12) || m.halka.some(h => Math.abs(h.s - e) < 5)) continue; const o = r.ar(-2.3, 2.3), x = m.xc(e) + o, y = yuk(e); m.engel.push({ s: e, o }); b.sil(.55, 1.5, r() < .5 ? MR : YS, { p: [x, y + .7, -e], r: .3 }); if (b.y) { b.y.halka(.57, .08, BY, { p: [x, y + .9, -e], q: E(Math.PI / 2, 0, 0), seg: 20 }); b.y.kure(.38, BY, { p: [x, y + 1.55, -e] }); } }
      b.bitir(); }
    /* gezen dev ördekler */
    for (const e of [48, 66, 92, 134, 158, 184, 232, 258, 276]) { const k = O.parca('kin', [0, 0, 0]); if (k.y) { const G1 = '#4fb7a0', K = (rr, c, p, o) => k.y.kure(rr, c, Object.assign({ p }, o)); K(.72, G1, [0, .6, 0], { s: [1, .8, 1.15] }); K(.48, G1, [0, 1.35, .2]); K(.36, G1, [0, 1.2, .66], { s: [1.15, .75, 1.2] }); K(.2, '#5a1e22', [0, 1.07, .82], { s: [1.5, .35, 1] }); for (const q of [-1, 1]) { K(q < 0 ? .22 : .16, '#fffdf2', [q * .24, q < 0 ? 1.76 : 1.68, .5]); K(.07, '#1a1206', [q * .2, q < 0 ? 1.74 : 1.72, q < 0 ? .71 : .66]); K(.09, '#fffdf2', [q * .09, 1.0, 1.04], { s: [.8, 1.5, .5] }); } K(.14, '#e8607a', [.24, .92, .94], { s: [.8, 1.6, .5] }); for (let j = 0; j < 4; j++) K(.17 - j * .018, '#f28a2e', [0, 1.84 - j * .27, .06 - j * .26], { s: [.45, 1.25, .9] }); } k._c(R.ColliderDesc.cylinder(.7, .68), { p: [0, .75, 0] }); k.bitir(); const q = { k, s: e, f: r() * 6, w: r.ar(1.5, 2.4) }; m.ordek.push(q); k.isinla(m.xc(e) + Math.sin(q.f) * 2.3, yuk(e), -e); }
    if (O.sahne) m.dekor(O);
  },
  dekor(O) {
    const m = this, r = PK.zar(57), alt = yuk(L) - 6; O.su = PK.su(O.sahne, O.ort, { y: alt, b: [240, L + 220], c: [0, -L / 2], seg: 110, sig: '#7fd8e0', derin: '#2f8cbc', dalga: .16, ayna: false });
    PK.baliklar(O.sahne, [20, 55, 90, 125, 160, 195, 230, 265, 300].map((s, i) => [m.xc(s) + (i % 2 ? 11 : -11), alt + .1, -s, 4, 4]));
    const y = new PK.Yapi();
    for (let s = 6; s < L + 16; s += 18) { const h = yuk(s) - .6 - alt; y.sil(.55, h, '#dbe9ef', { p: [m.xc(s), alt + h / 2, -s], r: .1, seg: 14 }); }
    for (let s = 0; s < L + 30; s += 13) for (const yan of [-1, 1]) { const x = yan * r.ar(17, 34), k = [KR, SR, MR, YS][r() * 4 | 0], h = yuk(s) + r.ar(-4, 6); if (r() < .5) { y.kure(r.ar(1.2, 2.4), k, { p: [x, h, -s], s: [1, 1.15, 1], seg: 18, seg2: 12 }); y.sil(.05, 3, BY, { p: [x, h - 3.5, -s], seg: 5, r: 0 }); } else { const R = r.ar(2.5, 4.5); y.kure(R, '#f4dfae', { p: [x, alt, -s], s: [1.3, .4, 1.3], seg: 18, seg2: 10 }); y.kure(R * .6, '#93cf85', { p: [x, alt + R * .45, -s], s: [1, .8, 1], seg: 14, seg2: 10 }); } }
    akanSu(O, m);
    for (const a of [44, 142, 246]) agizKapisi(y, m.xc(a), yuk(a), a, m.yon(a));
    for (const h of m.halka) { const x = m.xc(h.s) + h.o, hy = yuk(h.s) + 1.2, q = E(0, m.yon(h.s) - Math.PI, 0); y.halka(1.3, .16, SR, { p: [x, hy, -h.s], q, seg: 28 }); y.halka(1.05, .06, BY, { p: [x, hy, -h.s], q, seg: 28 }); }
    const by = yuk(L); for (const k of [-1, 1]) y.sil(.3, 4.2, KR, { p: [k * 3.6, by + 2.1, -L - 1], r: .12 });
    for (let i = 0; i < 12; i++) y.kutu([.6, .7, .3], i % 2 ? '#30405c' : '#ffffff', { p: [-3.3 + i * .6, by + 4, -L - 1], r: .05 });
    O.sahne.add(y.mesh({ golge: false }));
  },
  /* host ve misafirde aynı: hız, halka itişi, ördekler */
  adim(O, dt) {
    const m = this;
    for (const q of m.ordek) q.k.yer(m.xc(q.s) + Math.sin(O.t * q.w + q.f) * 2.3, yuk(q.s), -q.s);
    for (const p of O.oy) {
      const hizli = p.boost > O.t, s = -p.p.z;
      p.hizK = p.bitis ? (s > L + 7 + (p.i % 4) * 2 ? 0 : .6) : m.kes ? 0 : hizli ? 1.75 : p.bot ? .86 + (p.z.bec || .6) * .14 : 1;
      if (!p.uzak && !p.bitis && !m.kes && p.durum === D.NORMAL) { const v = p.b.linvel(), a = m.yon(s), fx = Math.sin(a), fz = Math.cos(a), hedef = hizli ? 16 : 11.5; if (v.x * fx + v.z * fz < hedef) p.b.setLinvel({ x: v.x + fx * 22 * dt, y: v.y, z: v.z + fz * 22 * dt }, true); }
    }
  },
  hakem(O) {
    const m = this, t = O.t;
    for (const p of O.oy) {
      if (p.gizli) continue; const s = -p.p.z; p.enS = Math.max(p.enS || 0, s);
      if (p.p.y < yuk(s) - 1.6 || Math.abs(p.p.x - m.xc(s)) > W / 2 + 4) { let g = Math.max(2, Math.min(s, p.enS) - 7); for (const k of RAMPA) if (g > k - 9 && g < k + ARA + 2) g = k - 9; p.boost = 0; O.dogur(p, .9, [m.xc(g) + (p.i % 4 - 1.5) * .7, yuk(g) + .1, -g, m.yon(g)]); continue; }
      if (!p.bitis) {
        for (let i = 0; i < m.halka.length; i++) { const h = m.halka[i]; if (p.sonH !== i && Math.abs(s - h.s) < .8 && Math.abs(p.p.x - m.xc(h.s) - h.o) < 1.4 && p.p.y - yuk(s) < 2.6) { p.sonH = i; O.olay('kdhiz', [p.i, +(t + 1.8).toFixed(2)]); } }
        if (s > L + 1 && !m.kes) { p.bitis = t; O.olay('kdvar', [p.i, ++m.varis, +t.toFixed(2)], true); }
      }
    }
    const bi = O.oy.filter(p => p.bitis).length; if (bi) m.sonB = m.sonB || t;
    if (!m.sonT && (bi === O.oy.length || t > this.sure || (m.sonB && t > m.sonB + 14))) { m.sonT = t; O.olay('kdbit', [0], true); }
    if (m.sonT && t > m.sonT + 2.5) { O.rekor = {}; O.oy.forEach(p => { if (p.bitis) O.rekor[p.i] = +p.bitis.toFixed(2); }); O.bitti = PK.sirala(O.oy.map(p => p.i), i => { const p = O.oy[i]; return p.bitis ? 1e6 - p.bitis : (p.enS || 0); }); }
  },
  olay(O, ad, d) {
    if (ad === 'kdbit') { this.kes = 1; for (const p of O.oy) if (!p.bitis) p.hizK = 0; if (O.sahne) { G.PK.ses('duduk'); G.PK.UI.say('BİTTİ!'); } return; }
    if (ad !== 'kdhiz' && ad !== 'kdvar') return; const p = O.oy[d[0]]; if (!p) return;
    if (ad === 'kdhiz') { p.boost = d[1]; if (O.sahne) { if (d[0] === O.ben) G.PK.ses('puan', .8); if (p.R) O.efekt.sac(p.R.x, p.R.y, p.R.z, 10, [SR, BY], .9); } }
    else { p.bitis = d[2]; if (O.sahne) { if (d[0] === O.ben) G.PK.UI.say(d[1] === 1 ? 'BİRİNCİ!' : d[1] + '. oldun!'); G.PK.ses('gol', d[0] === O.ben ? 1 : .4); if (p.R) O.efekt.sac(p.R.x, p.R.y + 1.2, p.R.z, 16, PK.RENK, 1.3); } }
  },
  deger(O, p, son) { return son ? (p.bitis ? (PK.sureY ? PK.sureY(p.bitis) : p.bitis.toFixed(1)) : 'bitiremedi') : ''; },
  bot(O, p, dt) {
    const m = this, z = p.z, s = -p.p.z;
    if (z.serit == null) { z.serit = (O.sans() - .5) * 3.6; z.ss = 0; }
    if (p.bitis) { if (s < L + 8 + (p.i % 4) * 2) B.git(p, (p.i % 4 - 1.5) * 1.7, p.p.z - 3, .8, O); else B.dur(p); return; }
    if (B.karar(p, dt, .25 + z.tep)) {
      let o = z.serit; if (O.sans() < .12) o = (O.sans() - .5) * 4;
      const h = m.halka.find(q => q.s > s + 1 && q.s < s + 14); if (h && z.bec > .55) o = h.o;
      const L2 = m.engel.filter(q => q.s > s && q.s < s + 5 + z.bec * 7).map(q => q.o);
      for (const q of m.ordek) if (q.s > s && q.s < s + 9) L2.push(Math.sin((O.t + (q.s - s) / 9) * q.w + q.f) * 2.3);
      for (const e of L2) if (Math.abs(e - o) < 1.5 && O.sans() < .45 + z.bec * .55) o = e > 0 ? e - 2 : e + 2;
      z.serit = kis(o, -2.5, 2.5);
    }
    const ileri = s + 4.5; B.git(p, m.xc(ileri) + z.serit, -ileri, 1, O);
    if (z.bec > .5 && O.sans() < dt * .9) { const o = B.yakin(O, p); if (o && z.yd < 1.5) { p.yaw = Math.atan2(o.p.x - p.p.x, o.p.z - p.p.z); B.it(p); } }
  },
  /* simitler */
  kare(O) {
    const si = this.si || (this.si = []);
    O.oy.forEach((p, i) => { const R = p.R; if (!R) return; let q = si[i]; if (!q || q.parent !== O.sahne) { q = si[i] = new T.Mesh(new T.TorusGeometry(.52, .2, 12, 24), new T.MeshLambertMaterial({ color: PK.C(PK.RENK[O.kadro ? O.kadro[i].renk : i % 8]) })); q.rotation.x = Math.PI / 2; O.sahne.add(q); } q.visible = p.canli && !R.gizli && !(PK.fps && i === O.ben); q.position.set(R.x, R.y - .42, R.z);
      if (q.visible && !p.bitis && O.t > (q.userData.sp || 0) && Math.abs(R.y - .9 - yuk(-R.z)) < 1.2) { const h = p.boost > O.t; q.userData.sp = O.t + (h ? .05 : .11); O.efekt.sac(R.x + (Math.random() - .5) * .9, R.y - .6, R.z + .65, h ? 5 : 2, ['#ffffff', '#c9f1ff'], h ? .75 : .42); } });
  },
  kam(O, kam, dt, o) {
    let b = O.oy[o.ben]; if (!b || !b.R) return false;
    if (b.bitis && O.t > b.bitis + 2.5) { let en = null; for (const p of O.oy) if (!p.bitis && !p.gizli && p.R && (!en || p.R.z < en.R.z)) en = p; if (en) b = en; }
    const m = this, R = b.R; o.yon(0); if (b.gizli && m.kp) { kam.position.copy(m.kp); kam.lookAt(m.kh); return true; }
    const u = kam.aspect < 1 ? 1.45 : 1, p = new T.Vector3(R.x, R.y + 3.9 * u, R.z + 7.2 * u), h = new T.Vector3(this.xc(-R.z + 7) * .6 + R.x * .4, R.y - .4, R.z - 5);
    if (!m.kp || m.kp.distanceTo(p) > 14) { m.kp = p.clone(); m.kh = h.clone(); }
    const a = 1 - Math.exp(-dt * 7); m.kp.lerp(p, a); m.kh.lerp(h, a); m.fov = PK.lerp(m.fov || 60, b.boost > O.t ? 76 : 62, 1 - Math.exp(-dt * 5)); kam.fov = m.fov; kam.updateProjectionMatrix(); kam.position.copy(m.kp); kam.up.set(0, 1, 0); kam.lookAt(m.kh); if (O.ort) O.ort.golge(R.x, R.y, R.z - 4, 17); return true;
  }
});
function oluk(c, w, h, y) { const Q = PK.ciz; Q.k(c, 10, y, w - 20, 22, 10, MV); Q.k(c, 10, y, w - 20, 7, 4, '#d8f5fc'); }
})(typeof window !== 'undefined' ? window : globalThis);
