/* YOL SOYGUNU: trafikli yolu geç, ganimeti kap, kendi kasana getir */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, E = PK.eul, PI = Math.PI;
const SERIT = [-3.75, -1.25, 1.25, 3.75], HZ = [3.2, 4.3, 3.6, 4.8], YON = [1, -1, 1, -1], PER = 19, KX = -10.4, KZ = 6.3, DUG = [[-4, 6.1], [4, 6.1], [0, -5.9]];
/* ganimet: kese, pasta, kedi, heykel */
const PUAN = [1, 4, 3, 7], YAVAS = [.93, .62, .84, .43], ADI = ['Kese', 'Pasta', 'Kedi', 'Altın heykel'];
const mod = (a, b) => (a % b + b) % b;

PK.oyun({
  id: 'soygun', ad: 'Yol Soygunu', alt: 'Karşıya geç, ganimeti kasana taşı', renk: '#5b8fd6', renk2: '#ffe29a', sure: 75, ortam: 'gunduz', muzik: 330, tozRenk: '#dfe3e8', etiketY: .6, tusAd: ['Zıpla', 'İt', 'Bas', 'Eğil'],
  tuslar: [['Sağ tık / Q', 'Işık düğmesine bas'], ['Sol tık / E', 'Rakibe vur, yükünü düşür']],
  kamera: { yon: [0, 1.15, .8], min: 18, max: 30, fov: 40, h: [-1, 0, 0], mer: .25 },
  kurallar: [
    { b: 'Karşıya geç, ganimeti getir', y: 'Arabaya çarparsan yassılaşır, yükünü saçarsın. Ağır yük yavaşlatır.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 2.6); yol(c, w, h, y); Q.ayi(c, w * (.85 - u * .65), y, 1, '#ff6b57', 'tut', t); kese(c, w * (.85 - u * .65), y - 55, 1); araba(c, w * (-.2 + Q.don(t, 1.7) * 1.4), h * .34, '#5b8fd6'); } },
    { b: 'Düğmeye bas, araba sal', y: 'Sarı düğmenin yanında Q: yoldaki rakibin üstüne araba gelir.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8, u = Q.don(t, 2.2); yol(c, w, h, y); Q.k(c, w * .12, y - 10, 34, 12, 5, u > .3 ? '#e2574c' : '#6fcf6a'); Q.ayi(c, w * .2, y - 6, .9, '#ffc531', u > .25 ? 'it' : 'dur', t); Q.ayi(c, w * .68, y, .95, '#3aa0ff', 'kos', t); if (u > .3) araba(c, w * (1.2 - (u - .3) * .9), y - 14, '#ff6b57'); } },
    { b: 'Kamyon bedava, köpek balığı dostun', y: 'Soldaki kamyon yavaş ama güvenli. Köpek balığı ya da dondurmacı geçerken trafik durur.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .8; yol(c, w, h, y); Q.k(c, w * .12, y - 18, 80, 14, 5, '#e8904f'); Q.y(c, w * .12 + 16, y - 2, 8, '#3b3b45'); Q.y(c, w * .12 + 62, y - 2, 8, '#3b3b45'); Q.ayi(c, w * .12 + 40, y - 18, .9, '#4cc970', 'sevin', t); for (let i = 0; i < 3; i++) { const x = w * .6 + i * 30, k = Math.abs(Math.sin(t * 7 + i)) * 4; Q.e(c, x, y - 10 - k, 11, 8, '#ffe27a'); Q.y(c, x + 8, y - 20 - k, 6, '#ffe27a'); Q.c(c, [[x + 13, y - 19 - k], [x + 18, y - 18 - k]], 3, '#ff9d2e'); } } }
  ],
  dogum(O, i, n) { return [(i - (n - 1) / 2) * 2.05, 0, 7.9, PI]; },
  kur(O) {
    const m = this, s = O.parca('sabit'), R = G.RAPIER, r = PK.zar((O.tohum || 1) * 13 + 5), n = O.kadro ? O.kadro.length : O.n || 8; O.tutYok = true;
    m.skor = []; m.bk = [0, 0, 0]; m.durak = []; m.salinan = []; m.sonDur = 9; m.faz = SERIT.map(() => r() * PER);
    const kat = (hx, hy, hz, x, y, z) => s._c(R.ColliderDesc.cuboid(hx, hy, hz), { p: [x, y, z], surt: 0 });
    s._c(R.ColliderDesc.cuboid(11, .5, 9.8), { p: [-1.5, -.5, 0] });
    kat(.2, 4, 9.8, 9.4, 3, 0); kat(.2, 4, 9.8, -12, 3, 0); kat(11, 4, .2, -1.5, 3, 9.6); kat(11, 4, .2, -1.5, 3, -9.6);
    kat(.2, 1.5, 5, -8.95, 1.5, 0); kat(.3, 1.5, 5, 9, 1.5, 0);
    /* ganimetler: yuva başına tür sabit */
    const tur = [3, 1, 2, 0, 0, 1, 2, 0, 0, 0, 0].slice(0, Math.min(11, n + 3));
    m.es = tur.map((tip, i) => ({ i, tip, kim: -1, var: 1, x: (i - (tur.length - 1) / 2) * (13 / tur.length) + (r() - .5) * .5, z: -7.2 - r() * 1.4, don: 0, son: -9 }));
    /* kasa kamyonu */
    m.kasaKamyon = O.parca('kin', [KX, .17, KZ]); m.kasaKamyon._c(R.ColliderDesc.cuboid(1.2, .18, 1.25), {});
    if (O.sahne) this.ciz3(O, s, n);
    s.bitir();
  },
  ciz3(O, s, n) {
    const m = this, y = s.y, kutu = (b, c, p, o) => y.kutu(b, c, Object.assign({ p, r: .06 }, o));
    kutu([21.8, .5, 19.4], '#b7d989', [-1.5, -.26, 0]); kutu([17.8, .02, 10], '#8d93a1', [0, .005, 0]); kutu([2.9, .02, 10.2], '#c9a47c', [KX, .006, 0]);
    [-5.15, 5.15].forEach(z => kutu([17.8, .08, .35], '#efe6d6', [0, .03, z])); [-2.5, 0, 2.5].forEach(z => { for (let x = -8; x < 8.6; x += 1.6) kutu([.8, .01, .1], z ? '#f4f1e8' : '#ffd96a', [x, .02, z]); });
    [-8.95, 9].forEach(x => { kutu([.6, 1.7, .5], '#c7a9d6', [x, .85, -5]); kutu([.6, 1.7, .5], '#c7a9d6', [x, .85, 5]); kutu([.3, .5, 10], '#d9c2e6', [x, .25, 0]); });
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 2.05, c = PK.RENK[O.kadro ? O.kadro[i].renk : i % 8]; kutu([1.8, .03, 1.8], c, [x, .02, 7.9]); kutu([1.2, .7, .5], c, [x, .35, 9.1], { r: .12 }); y.sil(.16, .08, '#ffe29a', { p: [x, .4, 8.82], q: E(PI / 2, 0, 0) }); }
    kutu([15.6, .03, 2.8], '#f2dfa8', [0, .02, -7.9]);
    for (let i = 0; i < 16; i++) { const x = -12.5 + i * 1.5; y.sil(.12, .7, '#a87352', { p: [x, .35, -10.3] }).kure(.6 + (i % 3) * .12, i % 2 ? '#8fc978' : '#a9d68a', { p: [x, 1.1, -10.3] }); }
    const yap = f => { const a = new PK.Yapi(); f(a); const g = new T.Group(); g.add(a.mesh()); O.sahne.add(g); return g; };
    /* arabalar */
    const RK = ['#ff8f7a', '#7fb2ee', '#ffd06a', '#8fd6a8', '#c3a2ec', '#f7a8c8', '#8fd8d4', '#ffb27a'];
    const oto = (c, boy) => yap(a => { a.kutu([boy, .5, 1.3], c, { p: [0, .48, 0], r: .22 }).kutu([boy * .55, .48, 1.16], c, { p: [-.1, .92, 0], r: .2 }).kutu([boy * .57, .24, 1.19], '#d8f0fa', { p: [-.1, .97, 0], r: .06 }); [-1, 1].forEach(k => { [-1, 1].forEach(q => a.sil(.26, .2, '#46434f', { p: [k * boy * .31, .26, q * .62], q: E(PI / 2, 0, 0) })); a.kure(.09, '#fff3b8', { p: [boy / 2 - .02, .52, k * .4] }); }); });
    m.oto = []; SERIT.forEach((z, k) => [0, 1].forEach(j => m.oto.push(oto(RK[k * 2 + j], 1.9)))); m.ek = [0, 1, 2].map(() => oto('#e8574c', 2.2)); m.uyar = [0, 1, 2].map(() => yap(a => a.kutu([17.6, .03, 1.9], '#ffb0a0', { r: .01 })));
    m.kg = yap(a => { a.kutu([2.4, .2, 2.5], '#e8904f', { p: [0, .08, 0], r: .08 }).kutu([2.4, .7, .5], '#7fb2ee', { p: [0, .28, 1.55], r: .15 }).kutu([2, .3, .1], '#d8f0fa', { p: [0, .42, 1.8], r: .03 }); [-1, 1].forEach(k => [-.8, .8, 1.5].forEach(z => a.sil(.25, .25, '#46434f', { p: [k * 1.15, -.06, z], q: E(0, 0, PI / 2) }))); });
    m.dg = DUG.map(d => { kutu([.9, .14, .9], '#6c6a78', [d[0], .07, d[1]]); const ac = yap(a => a.sil(.3, .2, '#6fd66a', { p: [0, .2, 0] })), ka = yap(a => a.sil(.3, .1, '#e2736a', { p: [0, .15, 0] })); ac.position.set(d[0], 0, d[1]); ka.position.copy(ac.position); return [ac, ka]; });
    /* ganimet modelleri */
    m.eg = m.es.map(v => yap(a => { if (v.tip === 0) a.kure(.32, '#d9a86a', { p: [0, .3, 0], s: [1, .9, 1] }).sil(.1, .18, '#d9a86a', { p: [0, .62, 0] }).halka(.11, .035, '#e8574c', { p: [0, .58, 0], q: E(PI / 2, 0, 0) }).kure(.09, '#ffd24a', { p: [0, .32, .3], s: [1, 1, .4] });
      else if (v.tip === 1) { a.sil(.7, .34, '#f7c8d8', { p: [0, .18, 0] }).sil(.5, .3, '#fff0dc', { p: [0, .5, 0] }).sil(.3, .28, '#f7c8d8', { p: [0, .79, 0] }).kure(.13, '#e8574c', { p: [0, 1.02, 0] }); for (let i = 0; i < 8; i++) a.kure(.08, '#ffffff', { p: [Math.cos(i * .785) * .6, .36, Math.sin(i * .785) * .6] }); }
      else if (v.tip === 2) { a.sil(.5, .12, '#8fa8d8', { p: [0, .07, 0] }).kure(.34, '#f2b06a', { p: [0, .3, 0], s: [1.15, .75, 1] }).kure(.22, '#f2b06a', { p: [.3, .38, .16] }); [-1, 1].forEach(k => a.ek(new T.ConeGeometry(.08, .16, 6), '#e89a52', { p: [.3 + k * .12, .59, .16] }).kutu([.09, .02, .02], '#46434f', { p: [.3 + k * .08, .41, .375], r: 0 })); }
      else { const g = '#ffc93a', o = q => Object.assign({ pz: .2, isi: .15 }, q); a.kutu([.8, .25, .8], '#8d7b9c', { p: [0, .13, 0] }).kap(.26, .4, g, o({ p: [0, .68, 0] })).kure(.27, g, o({ p: [0, 1.25, 0] })); [-1, 1].forEach(k => a.kure(.1, g, o({ p: [k * .2, 1.48, 0] })).kap(.08, .35, g, o({ p: [k * .36, .85, 0], q: E(0, 0, k * -.7) }))); } }));
    /* köpek balığı ailesi ve dondurma arabası */
    m.ord = [0, 1, 2, 3].map(i => { const y = new PK.Yapi(); PK.balikYapi(y, i % 2 ? '#7d9a8f' : null); for (const k of [-.22, .22]) y.sil(.07, .34, '#4c6784', { p: [k, -.45, 0], seg: 8, r: .02 }).kutu([.18, .08, .3], '#4c6784', { p: [k, -.6, .08], r: .03 }); const m = y.mesh(), g = new T.Group(); m.position.y = .64; g.add(m); O.sahne.add(g); g.scale.setScalar(i ? .7 : 1.05); return g; });
    m.don = yap(a => { a.kutu([1.9, 1, 1.2], '#fff0f4', { p: [0, .75, 0], r: .2 }).kutu([1.92, .2, 1.22], '#f7a8c8', { p: [0, .8, 0], r: .05 }).ek(new T.ConeGeometry(.22, .5, 10), '#d9a86a', { p: [0, 1.45, 0], q: E(PI, 0, 0) }).kure(.27, '#f7a8c8', { p: [0, 1.82, 0] }); [-.6, .6].forEach(x => [-.6, .6].forEach(z => a.sil(.24, .2, '#46434f', { p: [x, .24, z], q: E(PI / 2, 0, 0) }))); });
  },
  durdu(t) { let a = 0; for (const d of this.durak) a += Math.max(0, Math.min(t, d[1]) - d[0]); return a; },
  duruk(t) { return this.durak.some(d => t >= d[0] && t < d[1]); },
  arabaX(t, k, j) { return -9.5 + mod(this.faz[k] + j * PER / 2 + YON[k] * HZ[k] * (t - this.durdu(t)), PER); },
  salX(t, a) { const u = t - a[1] - .8; return u < 0 ? null : YON[a[0]] * (-9.5 + u * 14); },
  kamZ(t) { const u = t % 16; return u < 2 ? KZ : u < 8 ? KZ - (u - 2) / 6 * KZ * 2 : u < 10 ? -KZ : -KZ + (u - 10) / 6 * KZ * 2; },
  yuk(p) { return this.es.find(v => v.kim === p.i); },
  adim(O) {
    const m = this; m.kasaKamyon.yer(KX, .17, m.kamZ(O.t + 1 / 60));
    for (const p of O.oy) { const v = m.yuk(p); let k = v ? YAVAS[v.tip] : 1; if (p.p.x < -9 && p.p.y < 1.15) k *= .42; if (p.miyT > O.t) k *= .3; p.hizK = k; p.tasi = !!v; }
  },
  olay(O, ad, d) {
    const m = this, ses = (s, v) => { if (O.sahne) G.PK.ses(s, v); };
    if (ad === 'es') { const v = m.es[d[0]]; v.kim = d[1]; v.x = d[2]; v.z = d[3]; v.var = d[4]; if (d[1] >= 0) ses('tut', d[1] === O.ben ? 1 : .4); }
    else if (ad === 'sk') m.skor[d[0]] = d[1];
    else if (ad === 'bas') { m.bk[d[0]] = d[1]; ses('uyari', .8); }
    else if (ad === 'sal') { m.salinan.push(d); if (m.salinan.length > 3) m.salinan.shift(); }
    else if (ad === 'dur') { m.durak.push(d); ses(d[2] ? 'gol' : 'gidak', .8); }
    else if (ad === 'ez') { const p = O.oy[d]; if (p) p.ezT = O.t; ses('vur', d === O.ben ? 1 : .5); }
    else if (ad === 'miy') { const p = O.oy[d]; if (p) p.miyT = O.t + .7; ses('uyan', d === O.ben ? .9 : .4); }
  },
  koy(O, v, kim, x, z, gor) { O.olay('es', [v.i, kim, +x.toFixed(2), +z.toFixed(2), gor]); O.kayit = O.kayit.filter(e => e[0] !== 'es').concat(this.es.map(q => ['es', [q.i, q.kim, q.x, q.z, q.var]])); },
  sacil(O, p) {
    const v = this.yuk(p); if (!v) return; const a = O.sans() * 6.28; v.son = O.t;
    this.koy(O, v, -1, PK.kis(p.p.x + Math.cos(a) * 1.8, p.p.x < -9 ? -11.4 : -8.3, p.p.x < -9 ? -9.5 : 8.3), PK.kis(p.p.z + Math.sin(a) * 1.8, -9, 9), 1); p.alB = O.t + 1.2;
  },
  vurus(O, p, o) { this.sacil(O, o); },
  hakem(O) {
    const m = this, t = O.t;
    /* trafik molası: sırayla ördekler ve dondurmacı */
    if (t > m.sonDur) { const k = m.durak.length % 2; O.olay('dur', [+(t + .2).toFixed(2), +(t + 4.7).toFixed(2), k], true); O.olay('yaz', [-1, k ? 'Dondurmacı! Trafik durdu' : 'Köpek balıkları geçiyor!', '#5b8fd6']); m.sonDur = t + 17; }
    for (const v of m.es) if (!v.var && t > v.don) m.koy(O, v, -1, (O.sans() - .5) * 13, -7.2 - O.sans() * 1.4, 1);
    for (const p of O.oy) {
      const bas = p.gir.tut && !p.tutO; p.tutO = !!p.gir.tut;
      if (p.durum === D.BEKLE) { if (t > p.ezB) { O.durumYap(p, D.NORMAL); p.koru = t + 1.6; } continue; }
      if (p.p.y < -3) O.isinla(p, p.dogum[0], 0, p.dogum[2], PI);
      /* araba çarpması */
      if (!(p.koru > t) && p.p.y < 2 && Math.abs(p.p.z) < 4.9 && p.p.x > -8.8) {
        let carp = false; for (let k = 0; k < 4; k++) if (Math.abs(p.p.z - SERIT[k]) < .85 && !m.duruk(t)) for (let j = 0; j < 2; j++) if (Math.abs(p.p.x - m.arabaX(t, k, j)) < 1.2) carp = true;
        for (const a of m.salinan) { const x = m.salX(t, a); if (x != null && Math.abs(p.p.z - SERIT[a[0]]) < .95 && Math.abs(p.p.x - x) < 1.35) carp = true; }
        if (carp) { m.sacil(O, p); O.durumYap(p, D.BEKLE); p.ezB = t + 1.5; p.b.setTranslation({ x: p.p.x, y: .92, z: p.p.z }, true); p.b.setRotation({ x: 0, y: Math.sin(p.yaw / 2), z: 0, w: Math.cos(p.yaw / 2) }, true); O.olay('ez', p.i); continue; }
      }
      if (p.durum === D.BAYGIN) { m.sacil(O, p); continue; }
      const v = m.yuk(p);
      if (v) {
        if (v.tip === 2) { if (t > p.miyS) { p.miyS = t + 2.6; O.olay('miy', p.i); O.olay('art', [p.i, 'Miyav!', '#e89a52']); } }
        if (Math.hypot(p.p.x - p.dogum[0], p.p.z - p.dogum[2]) < 1.05) { const s = (m.skor[p.i] || 0) + PUAN[v.tip]; O.olay('sk', [p.i, s], true); O.olay('art', [p.i, '+' + PUAN[v.tip], '#ffd451']); v.don = t + 2.5; m.koy(O, v, -1, 0, -8, 0); }
      } else if (!(p.alB > t) && p.durum === D.NORMAL) {
        const e = m.es.find(q => q.var && q.kim < 0 && Math.hypot(q.x - p.p.x, q.z - p.p.z) < .95);
        if (e) { m.koy(O, e, p.i, e.x, e.z, 1); p.miyS = t + 1.2; if (PUAN[e.tip] > 3) O.olay('yaz', [p.i, ADI[e.tip] + ' çok ağır!', '#5b8fd6']); }
      }
      if (bas) for (let i = 0; i < 3; i++) if (t > m.bk[i] && Math.hypot(p.p.x - DUG[i][0], p.p.z - DUG[i][1]) < 1.2) {
        const h = m.hedefRakip(O, p); if (!h) continue; let k = 0; for (let j = 1; j < 4; j++) if (Math.abs(h.p.z - SERIT[j]) < Math.abs(h.p.z - SERIT[k])) k = j;
        O.olay('bas', [i, +(t + 8).toFixed(2)], true); O.olay('sal', [k, +t.toFixed(2)]); break;
      }
    }
    if (t > m.sure - 15 && !m.u2) { m.u2 = 1; O.olay('yaz', [-1, 'Son 15 saniye!', '#e2473a']); }
    if (t > m.sure) O.bitti = PK.sirala(O.oy.map(p => p.i), i => m.skor[i] || 0);
  },
  /* yoldaki en değerli rakip */
  hedefRakip(O, p) { let en = null, es = -1; for (const o of O.oy) { if (o === p || o.durum === D.BEKLE || Math.abs(o.p.z) > 5 || o.p.x < -8.8) continue; const v = this.yuk(o), s = (v ? PUAN[v.tip] * 10 : 1) + (this.skor[o.i] || 0) * .1; if (s > es) { es = s; en = o; } } return en; },
  deger(O, p) { return String(this.skor[p.i] || 0); },
  bot(O, p, dt) {
    const m = this, z = p.z, g = p.gir, t = O.t, v = m.yuk(p), x = p.p.x, pz = p.p.z; g.tut = 0;
    /* köşede takıldıysa: ortaya doğru zıplayarak çık; yine olmazsa üssüne dön */
    z.tk = (z.tk || 0) + dt;
    if (z.tk > 2.5) { if (z.tx != null && Math.hypot(x - z.tx, pz - z.tz) < 1) { z.kurt = 1.2; z.hd = null; z.kez = (z.kez || 0) + 1; if (z.kez > 2) { z.kez = 0; O.isinla(p, p.dogum[0], p.dogum[1], p.dogum[2]); return; } } else z.kez = 0; z.tx = x; z.tz = pz; z.tk = 0; }
    if (z.kurt > 0) { z.kurt -= dt; B.git(p, x * .3 + (p.i % 2 ? 2 : -2), pz * .5, 1, O); if (O.sans() < dt * 4) B.zip(p); return; }
    let hx, hz;
    if (v) { hx = p.dogum[0]; hz = p.dogum[2]; }
    else {
      if (B.karar(p, dt, .9 + z.tep) || !z.hd || !z.hd.var || z.hd.kim >= 0) { let es = -1e9; z.hd = null; for (const q of m.es) { if (!q.var || q.kim >= 0) continue; let s = -Math.hypot(q.x - x, q.z - pz) + PUAN[q.tip] * (.3 + z.bec) + O.sans() * 4; for (const o of O.oy) if (o !== p && o.z.hd === q) s -= 3; if (s > es) { es = s; z.hd = q; } } }
      hx = z.hd ? z.hd.x : 0; hz = z.hd ? z.hd.z : -7.5;
      /* ışık düğmesi */
      const i = DUG.findIndex((d, i) => t > m.bk[i] && Math.hypot(d[0] - x, d[1] - pz) < 3.5), h = i >= 0 && m.hedefRakip(O, p);
      if (h && m.yuk(h)) { hx = DUG[i][0]; hz = DUG[i][1]; if (Math.hypot(hx - x, hz - pz) < 1 && O.sans() < .05 + z.bec * .1) g.tut = 1; }
    }
    /* karşıya geçiş: bazen kamyon */
    const taraf = hz > 0 ? 1 : -1, geciyor = pz * taraf < 5.2;
    if (!geciyor) z.kam = null; else if (z.kam == null) z.kam = O.sans() < (v && v.tip === 3 ? .5 : .15) && x < -2 ? 1 : 0;
    if (geciyor && z.kam) {
      const kz = m.kamZ(t), ustunde = x < -9.2 && Math.abs(pz - kz) < 1.3 && p.p.y > 1.1;
      if (ustunde) { if (Math.abs(kz - taraf * KZ) < .25) B.git(p, -8, taraf * 6.6, 1, O); else B.git(p, KX, kz, Math.min(1, Math.hypot(KX - x, kz - pz)), O); }
      else if (Math.abs(kz + taraf * KZ) < .25 && x < -8.5) B.git(p, KX, kz, 1, O);
      else B.git(p, -8.4, -taraf * 6.4, 1, O);
      return;
    }
    if (geciyor && Math.abs(pz) < 5.2 || geciyor && Math.abs(pz) < 6) {
      /* önümdeki şeride araba geliyorsa bekle */
      let tx = PK.kis(hx, -7.8, 7.8); const yon = taraf, ileri = pz + yon * 1.25;
      for (let k = 0; k < 4; k++) {
        if (Math.abs(ileri - SERIT[k]) > 1.25 || Math.abs(pz - SERIT[k]) < .9) continue;
        let tehlike = false; for (let u = 0; u <= .9; u += .15) { if (!m.duruk(t + u)) for (let j = 0; j < 2; j++) if (Math.abs(m.arabaX(t + u, k, j) - x) < 1.45) tehlike = true; for (const a of m.salinan) { const sx = m.salX(t + u, a); if (a[0] === k && (sx != null && Math.abs(sx - x) < 2)) tehlike = true; } }
        if (tehlike && z.bk !== Math.floor(t * .7) + k) { if (O.sans() < .004 * (1.2 - z.bec)) z.bk = Math.floor(t * .7) + k; B.dur(p); return; }
      }
      B.git(p, x + (tx - x) * .25, taraf * 6.8, 1, O); return;
    }
    B.git(p, hx, hz, 1, O);
  },
  kare(O, dt) {
    const m = this, t = O.t; m.ft = (m.ft || 0) + dt;
    m.oto.forEach((g, i) => { const k = i >> 1; g.position.set(m.arabaX(t, k, i & 1), m.duruk(t) ? 0 : Math.abs(Math.sin(m.ft * 9 + i)) * .03, SERIT[k]); g.rotation.y = YON[k] > 0 ? 0 : PI; g.visible = Math.abs(g.position.x) < 9.3; });
    m.ek.forEach((g, i) => { const a = m.salinan[i], x = a ? m.salX(t, a) : null; g.visible = x != null && Math.abs(x) < 9.3; if (g.visible) { g.position.set(x, 0, SERIT[a[0]]); g.rotation.y = YON[a[0]] > 0 ? 0 : PI; } const u = m.uyar[i]; u.visible = !!a && t - a[1] < .8 && Math.sin(t * 25) > -.3; if (u.visible) u.position.set(0, .035, SERIT[a[0]]); });
    m.kg.position.set(KX, .17, m.kamZ(t));
    m.dg.forEach((d, i) => { d[0].visible = t > m.bk[i]; d[1].visible = !d[0].visible; });
    m.eg.forEach((g, i) => { const v = m.es[i], p = v.kim >= 0 && O.oy[v.kim]; g.visible = !!v.var && !(p && p.R.gizli); if (p) { g.position.set(p.R.x, p.R.y + (v.tip === 3 ? .5 : .75) + Math.abs(Math.sin(m.ft * 9)) * .05, p.R.z); g.rotation.set(Math.sin(m.ft * 7) * .08, p.yaw, Math.sin(m.ft * 9) * .08); g.scale.setScalar(.82); } else { g.position.set(v.x, 0, v.z); g.rotation.set(0, v.tip === 2 ? .4 : Math.sin(m.ft + i) * .3, 0); g.scale.setScalar(v.tip === 2 ? 1 + Math.sin(m.ft * 2 + i) * .03 : 1); } });
    const d = m.durak[m.durak.length - 1], u = d && t >= d[0] && t < d[1] ? (t - d[0]) / (d[1] - d[0]) : -1;
    m.ord.forEach((g, i) => { g.visible = u >= 0 && !d[2]; if (g.visible) { g.position.set(6.8, Math.abs(Math.sin(m.ft * 10 + i)) * .08, -6 + u * 15 - i * .8); g.visible = Math.abs(g.position.z) < 6.5; } });
    m.don.visible = u >= 0 && !!d[2]; if (m.don.visible) m.don.position.set(7.2 + Math.max(0, .15 - u) * 14 + Math.max(0, u - .85) * 14, Math.abs(Math.sin(m.ft * 6)) * .04, 5.9);
    /* yassılaşma: karakterin kök grubunu konumundan bir kez bul */
    for (const p of O.oy) {
      const R = p.R; if (!R) continue;
      if (!p.kokG) { if (!R.gizli) p.kokG = O.sahne.children.find(c => c.isGroup && c.children[0] && c.children[0].isGroup && Math.hypot(c.position.x - R.x, c.position.z - R.z) < .25); continue; }
      const e = p.ezT == null ? 9 : t - p.ezT; let sy = 1; if (e < 1.5) sy = e < .1 ? 1 - e * 8.4 : e < 1.1 ? .16 : .16 + (e - 1.1) / .4 * 1.14; else if (e < 2.1) sy = 1 + Math.cos((e - 1.5) * 16) * .3 * (2.1 - e) / .6;
      const sx = 1 / Math.sqrt(Math.max(.3, sy)); p.kokG.scale.set(sx, sy, sx);
    }
  }
});
function yol(c, w, h, y) { const Q = PK.ciz; Q.k(c, 8, h * .12, w - 16, y - h * .12 + 8, 12, '#8d93a1'); for (let x = 20; x < w - 30; x += 40) Q.k(c, x, h * .46, 20, 4, 2, '#f4f1e8'); c.fillStyle = '#b7d989'; c.fillRect(8, y, w - 16, h - y); }
function araba(c, x, y, r) { const Q = PK.ciz; Q.k(c, x - 34, y - 26, 68, 22, 9, r); Q.k(c, x - 20, y - 42, 38, 22, 9, r); Q.k(c, x - 14, y - 37, 26, 11, 4, '#d8f0fa'); Q.y(c, x - 19, y - 4, 8, '#46434f'); Q.y(c, x + 19, y - 4, 8, '#46434f'); }
function kese(c, x, y, s) { const Q = PK.ciz; Q.y(c, x, y, 11 * s, '#d9a86a'); Q.k(c, x - 4 * s, y - 17 * s, 8 * s, 9 * s, 3, '#d9a86a'); Q.y(c, x, y + 1, 4 * s, '#ffd24a'); }
})(typeof window !== 'undefined' ? window : globalThis);
