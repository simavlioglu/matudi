/* Flaş Patladı • Deklanşör anında kadraja gir. */
(function (G) {
'use strict';
const { PK, THREE: T } = G;
const { kart, dogum, ayakta, mes, ag, puanVer, puanOlay, degerPuan, bitis, TUS } = PK.yeni;
const GOLD = '#ffcd52', PINK = '#fa5884', MINT = '#4fe5c8';
const TAU = Math.PI * 2;

function objektif(c, w, h, t, u, Q, z) {
  const x = w * .71, y = z - 46;
  Q.k(c, x - 36, y - 24, 72, 48, 9, '#252043');
  Q.k(c, x - 24, y - 33, 22, 12, 4, '#483961');
  Q.y(c, x, y, 20, GOLD);
  Q.y(c, x, y, 15, '#383c69');
  Q.y(c, x - 5, y - 5, 6, MINT);
  if (u > .73) Q.vurus(c, x + 27, y - 23, 19);
}

function studio(y) {
  y.sil(8.2, .6, '#392f61', { p: [0, -.31, 0], seg: 80, r: .14 });
  for (let i = 0; i < 6; i++) {
    y.sil(8.24 - i * .06, .12, i % 2 ? '#45345e' : PINK, { p: [0, -.64 - .14 * i, 0], seg: 80, isi: .2 });
  }
  for (let i = 0; i < 64; i++) {
    const a = TAU * i / 64;
    y.kutu([.6, .04, .13], i % 4 ? '#8776ae' : GOLD, { p: [7.82 * Math.sin(a), 0, 7.82 * Math.cos(a)], q: PK.eul(0, a, 0) });
  }
  for (let i = -7; i <= 7; i++) {
    const l = Math.sqrt(62 - i * i) * 2;
    y.kutu([l, .01, .025], '#746399', { p: [0, 0, i] });
    y.kutu([.025, .01, l], '#746399', { p: [i, .001, 0] });
  }
  // Kadife perde, sahne ampulleri ve objektifler
  for (let i = -22; i <= 22; i++) {
    const x = i * .54, z = -10 + .021 * x * x;
    y.sil(.39, 8, i % 2 ? '#af3154' : '#7a254b', { p: [x, .35, z], seg: 12 });
    y.kure(.115, '#fff0a9', { p: [x, 3.4 - .6 * Math.cos(x * .72), z + .49], isi: .8 });
  }
  for (const x of [-7.4, 0, 7.4]) {
    const z = x ? -6 : -8.5;
    for (const d of [-1, 1]) y.sil(.055, 2.8, '#eac991', { p: [x + d * .44, 1, z], q: PK.eul(0, 0, d * .36) });
    y.kutu([2.2, 1.3, .85], '#202441', { p: [x, 2.6, z], r: .16 });
    for (let j = 0; j < 3; j++) y.sil(.56 - .095 * j, .22, ['#eca94b', '#18162e', '#4e9eb4'][j], { p: [x, 2.6, z + .5 + .18 * j], q: PK.eul(Math.PI / 2, 0, 0), seg: 28 });
    y.kutu([.56, .26, .4], '#fff1ae', { p: [x + .65, 3.35, z], isi: .7, r: .07 });
  }
  for (const x of [-9.7, 9.7]) for (let i = 0; i < 7; i++) {
    const z = i * 1.35 - 4.5;
    y.kutu([1, .75, 1.2], '#502644', { p: [x, -.1, z], r: .18 });
    y.kutu([.4, 1.25, 1.2], '#a63952', { p: [x + Math.sign(x) * .5, .26, z], r: .18 });
    y.kure(.34, [GOLD, MINT, PINK][i % 3], { p: [x, .72, z] });
  }
}

function shot(seed, i) {
  const rand = PK.zar(seed + 139 * i);
  const a = (i * 2.4 + rand() * 1.4) % TAU;
  const r = rand.ar(2.4, 5.2);
  return { x: r * Math.cos(a), z: r * Math.sin(a) };
}

function hudKur(hud, S, el) {
  const status = el('div', 'pk-objectif', '', hud);
  status.style.cssText = 'position:absolute;top:11%;left:50%;transform:translateX(-50%);padding:5px 15px;border-radius:30px;background:#201939ed;color:#fff1b0;font-size:clamp(14px,2.3vh,23px);font-weight:900;white-space:nowrap';
}

PK.oyun({
  id: 'flas', ad: 'Flaş Patladı', alt: 'Poz ver, rakibini kadrajdan it', renk: PINK, renk2: '#ffdf99',
  ortam: 'seker', sure: 60, tozRenk: '#fac5de', tuslar: TUS,
  kamera: { yon: [0, 1.28, 1], min: 16, max: 27, fov: 41, h: [0, .3, 0] },
  kurallar: [
    kart('Işığa koş', 'Flaş patladığında altın çemberde ol.', objektif),
    kart('Tek başına poz ver', 'Karede yalnızsan 3, kalabalıksanız 1 puan alırsın.', (c, w, h, t, u, Q, z) => {
      Q.e(c, .69 * w, z, 51, 10, GOLD);
      Q.ayi(c, .69 * w, z, 1, PINK, 'sevin', t);
      Q.yazi(c, '+3', w * .78, h * .25, 30, '#fff', '#911b52');
    }, 'it'),
    kart('Son üç çekim', 'Mor halka bir sonraki poz. Son üç pozda puanlar iki kat.', PK.yeni.yazi_('×2'), 'zipla')
  ],
  dogum: dogum(5.7),
  kur(O) {
    this.puan = Array(O.n).fill(0);
    this.no = 0;
    this.pozlar = Array.from({ length: 16 }, (_, i) => shot(O.tohum, i));
    const s = O.parca('sabit');
    s._c(G.RAPIER.ColliderDesc.cylinder(.5, 8.2), { p: [0, -.5, 0] });
    if (s.y) studio(s.y);
    s.bitir();
    if (!O.sahne) return;
    const disk = (r, inner, color, opacity) => {
      const mesh = ag(O, new T.RingGeometry(inner, r, 64), color, { transparent: true, opacity, depthWrite: false, side: T.DoubleSide });
      mesh.rotation.x = -Math.PI / 2;
      mesh.castShadow = false;
      return mesh;
    };
    this.zone = disk(2.1, 0, GOLD, .44);
    this.edge = disk(2.1, 1.96, GOLD, 1);
    this.next = disk(2.1, 2, '#bda6ff', .8);
    this.timer = disk(2.1, 2.02, '#ffffff', .9);
    this.beam = ag(O, new T.CylinderGeometry(.25, 2.1, 8, 48, 1, true), '#ffe59d', { transparent: true, opacity: .09, depthWrite: false, side: T.DoubleSide });
    this.beam.castShadow = false;
  },
  hakem(O) {
    for (const p of O.oy) if (p.p.y < -2.5 && !p.gizli) O.dogur(p, .65, p.dogum);
    if (this.no < 15 && O.t >= (this.no + 1) * 4 - .25) {
      const target = this.pozlar[this.no];
      const posing = O.oy.filter(p => !p.gizli && p.p.y > .25 && mes(p, target.x, target.z) <= 2.1);
      const points = (posing.length === 1 ? 3 : 1) * (this.no >= 12 ? 2 : 1);
      for (const p of posing) puanVer(O, this, p.i, points);
      O.olay('cek', [this.no + 1, posing.map(p => p.i)], true);
    }
    bitis(O, this);
  },
  olay(O, ad, data) {
    if (ad === 'pv') puanOlay(O, this, data);
    if (ad !== 'cek') return;
    const pos = this.pozlar[data[0] - 1];
    this.no = data[0];
    if (!O.sahne) return;
    PK.ses('vur', .35);
    O.efekt.halka(pos.x, .15, pos.z, 2.3, '#fff6cd', .35);
    O.efekt.sac(pos.x, 1.7, pos.z, 18, [GOLD, '#ffffff', MINT], 1.1);
    if (data[1].length === 1) PK.UI.yazi('Tek kare! ' + O.oy[data[1][0]].ad, -1, GOLD);
  },
  bot(O, p, dt) {
    const q = this.pozlar[this.no];
    const d = PK.B.git(p, q.x, q.z, .64 + .32 * p.z.bec, O);
    const other = PK.B.yakin(O, p);
    if (other && d < 2 && p.z.yd < 1.55 && O.sans() < dt * 3) {
      p.yaw = Math.atan2(other.p.x - p.p.x, other.p.z - p.p.z);
      PK.B.it(p);
    }
  },
  deger: degerPuan, hudKur,
  hudKare(O, dt, hud) {
    const m = O.mod, node = hud.querySelector('.pk-objectif');
    if (!node) return;
    const q = m.pozlar[m.no], p = O.oy[O.ben];
    const here = p && !p.gizli && mes(p, q.x, q.z) <= 2.1;
    const text = m.no === 15 ? 'Çekim bitti' : (here ? 'Pozu koru' : 'Işığa koş') + '  ·  ' + Math.max(0, 3.75 + m.no * 4 - O.t).toFixed(1) + ' sn' + (m.no >= 12 ? '  ×2' : '');
    if (node.textContent !== text) node.textContent = text;
  },
  kare(O) {
    const q = this.pozlar[this.no], next = this.pozlar[this.no + 1];
    this.zone.position.set(q.x, .027, q.z);
    this.edge.position.set(q.x, .04, q.z);
    this.beam.position.set(q.x, 4, q.z);
    this.next.visible = this.no < 14;
    if (next) this.next.position.set(next.x, .031, next.z);
    this.timer.position.set(q.x, .048, q.z);
    const remain = PK.kis((3.75 + this.no * 4 - O.t) / 4, 0, 1);
    this.timer.scale.setScalar(.1 + remain * .9);
    this.zone.material.opacity = .29 + .14 * Math.sin(6 * O.t) + (remain < .2 ? .25 : 0);
  }
});
})(typeof window !== 'undefined' ? window : globalThis);

