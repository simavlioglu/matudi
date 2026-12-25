/* HAFIZA: karolarda hayvanlar görünür, kapanır; hedef hayvanın karosuna koş, yanlışlar düşer */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, B = PK.B, kis = PK.kis, PI = Math.PI;
const N = 4, A = 3.2, H = .5;   // 4x4 karo, kenar, kalınlık
const AD = ['Ayı', 'Boğa', 'Köpek', 'Kedi', 'Tilki', 'Baykuş', 'Dinozor', 'Maymun'];
const FON = ['#f4c98b', '#f29b93', '#9fc7f0', '#c9b2f0', '#a8dba0', '#ffe28a', '#bfe6ef', '#ffc9a8'];
const yer = i => [(i % N - (N - 1) / 2) * A, (Math.floor(i / N) - (N - 1) / 2) * A];

/* basit hayvan yüzü: her birinin zemini, rengi ve silueti ayrı. h<0: kapalı karo */
function yuz(c, h, s) {
  const d = (x, y, rx, ry, renk) => { c.fillStyle = renk; c.beginPath(); c.ellipse(x * s, y * s, rx * s, ry * s, 0, 0, PI * 2); c.fill(); };
  const u = (renk, ...p) => { c.fillStyle = renk; c.beginPath(); c.moveTo(p[0] * s, p[1] * s); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i] * s, p[i + 1] * s); c.closePath(); c.fill(); };
  c.fillStyle = h < 0 ? '#e9dcf3' : FON[h]; c.fillRect(0, 0, s, s);
  if (h < 0) { d(.5, .5, .2, .2, '#d6c3e8'); return; }
  const goz = () => { d(.38, .5, .045, .055, '#3a2b2b'); d(.62, .5, .045, .055, '#3a2b2b'); };
  if (h === 0) { d(.24, .27, .13, .13, '#8a5a3b'); d(.76, .27, .13, .13, '#8a5a3b'); d(.5, .55, .32, .3, '#8a5a3b'); d(.5, .66, .15, .12, '#e8c49a'); d(.5, .61, .055, .04, '#3a2b2b'); goz(); }
  else if (h === 1) { u('#fff6e0', .26, .42, .06, .14, .4, .3); u('#fff6e0', .74, .42, .94, .14, .6, .3); d(.5, .54, .27, .3, '#7a3f3a'); d(.5, .72, .21, .13, '#efb6a8'); d(.43, .72, .035, .045, '#7a3f3a'); d(.57, .72, .035, .045, '#7a3f3a'); goz(); }
  else if (h === 2) { d(.5, .54, .29, .3, '#fdf3e4'); d(.2, .52, .11, .26, '#a5744c'); d(.8, .52, .11, .26, '#a5744c'); d(.5, .65, .075, .055, '#3a2b2b'); d(.5, .76, .055, .07, '#ee8290'); goz(); }
  else if (h === 3) { u('#6f6a7c', .2, .52, .2, .12, .46, .3); u('#6f6a7c', .8, .52, .8, .12, .54, .3); d(.5, .57, .31, .27, '#6f6a7c'); d(.38, .52, .08, .09, '#d8ee8a'); d(.62, .52, .08, .09, '#d8ee8a'); goz(); u('#ffb3c1', .45, .64, .55, .64, .5, .7); c.strokeStyle = '#fff'; c.lineWidth = s * .012; for (const k of [-1, 1]) for (const y of [.65, .72]) { c.beginPath(); c.moveTo((.5 + k * .1) * s, .68 * s); c.lineTo((.5 + k * .4) * s, y * s); c.stroke(); } }
  else if (h === 4) { u('#e9762f', .14, .08, .46, .32, .18, .5); u('#e9762f', .86, .08, .54, .32, .82, .5); u('#e9762f', .12, .42, .5, .24, .88, .42, .5, .9); u('#fff8ee', .14, .46, .4, .58, .5, .88); u('#fff8ee', .86, .46, .6, .58, .5, .88); d(.5, .84, .065, .05, '#3a2b2b'); goz(); }
  else if (h === 6) { u('#f28a2e', .36, .3, .42, .08, .5, .28); u('#f28a2e', .5, .28, .6, .06, .66, .3); d(.5, .48, .25, .26, '#4fb7a0'); d(.5, .68, .33, .19, '#4fb7a0'); d(.39, .42, .11, .12, '#fffdf2'); d(.63, .4, .085, .095, '#fffdf2'); d(.4, .43, .04, .045, '#1a1206'); d(.62, .41, .035, .04, '#1a1206'); d(.5, .75, .22, .045, '#5a1e22'); u('#fffdf2', .42, .73, .49, .73, .455, .85); u('#fffdf2', .51, .73, .58, .73, .545, .85); }
  else if (h === 7) { d(.16, .48, .14, .16, '#8a5230'); d(.84, .48, .14, .16, '#8a5230'); d(.16, .48, .08, .1, '#e8907c'); d(.84, .48, .08, .1, '#e8907c'); d(.5, .5, .31, .33, '#8a5230'); d(.39, .47, .14, .14, '#ebc08e'); d(.61, .47, .14, .14, '#ebc08e'); d(.5, .68, .25, .18, '#ebc08e'); d(.4, .46, .07, .075, '#fffdf2'); d(.6, .46, .07, .075, '#fffdf2'); d(.43, .47, .032, .038, '#1a1206'); d(.57, .47, .032, .038, '#1a1206'); d(.5, .74, .15, .07, '#4a1418'); d(.47, .7, .033, .04, '#fffdf2'); d(.54, .7, .033, .04, '#fffdf2'); }
  else { u('#8c6a55', .2, .4, .18, .08, .44, .24); u('#8c6a55', .8, .4, .82, .08, .56, .24); d(.5, .55, .31, .34, '#8c6a55'); d(.36, .49, .15, .15, '#fff3d6'); d(.64, .49, .15, .15, '#fff3d6'); d(.37, .5, .065, .065, '#3a2b2b'); d(.63, .5, .065, .065, '#3a2b2b'); u('#f4a93a', .43, .62, .57, .62, .5, .75); }
}
const doku = h => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; yuz(cv.getContext('2d'), h, 256); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t; };
const idx = p => Math.max(0, PK.HAYVAN.indexOf(p.hayvan));

/* durumu herkes uygular: f 1 göster, 2 sor, 3 yanlışlar düşer */
function yukle(O, m, d) {
  m.d = d; m.gec = 0;
  for (let i = 0; i < N * N; i++) m.c[i].setEnabled(d.f !== 3 || d.k[i] === d.h);
  if (!O.sahne) return;
  for (let i = 0; i < N * N; i++) { const mal = m.kr[i].userData.yuz; mal.map = m.dk[(d.f === 2 ? -1 : d.k[i]) + 1]; mal.needsUpdate = true; }
  m.tabela.material.map = m.dk[(d.f === 1 ? -1 : d.h) + 1]; m.tabela.material.needsUpdate = true;
  PK.ses(d.f === 3 ? 'boya' : 'sec');
}
function yeniTur(O, m) {
  const tur = m.d ? m.d.tur + 1 : 0, tum = [0, 1, 2, 3, 4, 5, 6, 7];
  const oyn = [...new Set(O.oy.filter(p => p.canli).map(idx))];
  const cesit = Math.max(oyn.length, Math.min(6, 4 + (tur >> 1)));
  const set = oyn.concat(O.sans.kar(tum.filter(x => !oyn.includes(x)))).slice(0, cesit);
  const h = O.sans.sec(set), dogru = Math.max(1, 3 - (tur >> 1)), diger = O.sans.kar(set.filter(x => x !== h)), k = [];
  for (let i = 0; i < N * N; i++) k.push(i < dogru ? h : diger[(i - dogru) % diger.length]);
  O.olay('say', { f: 1, tur, h, k: O.sans.kar(k), sr: Math.max(.9, 3.2 - tur * .3) }, true);
}

PK.oyun({
  id: 'hafiza', raund: 3, can3: true, ad: 'Hayvan Hafızası', alt: 'Yerini aklında tut', renk: '#8f86e0', renk2: '#ffd3b0', sure: 100, ortam: 'seker', muzik: 233, elemeli: true, tozRenk: '#fff3e6',
  kamera: { yon: [0, 1.25, 1], min: 17, max: 26, fov: 42, h: [0, 0, -1], mer: .25 },
  kurallar: [
    { b: 'Hayvanları ezberle', y: 'Karolarda kısa süre hayvanlar görünür, sonra kapanır.', ciz(c, w, h) { const s = Math.min(w / 3.4, h * .6); for (let i = 0; i < 3; i++) { c.save(); c.translate(w / 2 + (i - 1.5) * (s + 6) + 3, (h - s) / 2); yuz(c, [0, 3, 4][i], s); c.restore(); } } },
    { b: 'Hedefe koş', y: 'Gösterilen hayvanın karosuna git. Yanlış karolar düşer.', ciz(c, w, h, t) { const Q = PK.ciz, u = Q.don(t, 2), y = h * .72; Q.k(c, w * .12, y, w * .26, 18, 7, '#e9dcf3'); if (u < .7) Q.k(c, w * .4, y, w * .2, 18, 7, '#e9dcf3'); Q.k(c, w * .62, y, w * .26, 18, 7, '#c9b2f0'); Q.ayi(c, w * (.25 + Math.min(1, u * 1.6) * .5), y, 1, '#3aa0ff', u < .62 ? 'kos' : 'dur', t); } },
    { b: 'İtmek serbest', y: 'Turlar hızlanır. Son kalan kazanır.', ciz(c, w, h, t) { const Q = PK.ciz, u = Q.don(t, 1.6), y = h * .72; Q.k(c, 16, y, w - 32, 18, 7, '#a8dba0'); Q.ayi(c, w * (.25 + Math.min(u, .5) * .4), y, .9, '#ff6b57', 'kos', t); Q.ayi(c, w * (.6 + Math.max(0, u - .5) * .5), y, .9, '#ffc531', u > .5 ? 'zipla' : 'dur', t); } }
  ],
  dogum(O, i, n) { const a = i / n * PI * 2 + .4; return [Math.sin(a) * 3.6, 0, Math.cos(a) * 3.6, a + PI]; },
  kur(O) {
    const R = G.RAPIER, b = O.w.createRigidBody(R.RigidBodyDesc.fixed()); this.c = []; this.d = null; this.bekle = 1.5; this.gec = 0;
    for (let i = 0; i < N * N; i++) { const [x, z] = yer(i), c = O.w.createCollider(R.ColliderDesc.cuboid(A / 2, H / 2, A / 2).setTranslation(x, -H / 2, z).setFriction(.6).setCollisionGroups(PK.grup(1, 0xffff)), b); this.c.push(c); O.zem.set(c.handle, { karo: i }); }
    if (!O.sahne) return;
    this.dk = [-1, 0, 1, 2, 3, 4, 5, 6, 7].map(doku);
    const kutu = new T.BoxGeometry(A - .14, H, A - .14), ust = new T.PlaneGeometry(A - .5, A - .5), yan = new T.MeshLambertMaterial({ color: '#fbeee6' });
    this.kr = this.c.map((c, i) => { const g = new T.Group(), [x, z] = yer(i), mal = new T.MeshBasicMaterial({ map: this.dk[0] }), p = new T.Mesh(ust, mal), k = new T.Mesh(kutu, yan); k.position.y = -H / 2; k.receiveShadow = true; p.rotation.x = -PI / 2; p.position.y = .012; g.add(k, p); g.userData.yuz = mal; g.position.set(x, 0, z); O.sahne.add(g); return g; });
    this.tabela = new T.Mesh(new T.PlaneGeometry(3.4, 3.4), new T.MeshBasicMaterial({ map: this.dk[0] })); this.tabela.position.set(0, 3, -N * A / 2 - 1.2); this.tabela.rotation.x = -.45; O.sahne.add(this.tabela);
  },
  olay(O, ad, d) { if (ad === 'say') yukle(O, this, d); },
  hakem(O, dt) {
    const m = this; for (const p of O.oy) if (p.canli && p.p.y < -4) O.ele(p, 'dus');
    const c = O.oy.filter(p => p.canli).length;
    if (c <= (O.oy.length > 1 ? 1 : 0) || O.t > m.sure) { m.son = m.son || O.t; if (O.t > m.son + 1) O.bitti = PK.sonKalan(O); return; }
    if ((m.bekle -= dt) > 0) return;
    const d = m.d;
    if (!d || d.f === 3) { yeniTur(O, m); m.bekle = m.d.sr; }
    else if (d.f === 1) { O.olay('say', Object.assign({}, d, { f: 2 }), true); m.bekle = Math.max(2.3, 4.6 - d.tur * .3); }
    else { O.olay('say', Object.assign({}, d, { f: 3 }), true); m.bekle = 2; }
  },
  bot(O, p, dt) {
    const m = this, d = m.d, z = p.z;
    if (!d || d.f === 3 || !p.yerde && p.v.y < -3) { B.dur(p); return; }
    const anahtar = d.tur * 4 + d.f;
    if (z.an !== anahtar) {
      z.an = anahtar; z.bk = (.2 + O.sans() * .7) * (1.5 - z.bec);
      let i;
      if (d.f === 1) i = O.sans.tam(0, N * N - 1);
      else {
        const hatirla = O.sans() < kis(.55 + z.bec * .48 - d.tur * .035, .35, .97);
        const L = []; for (let j = 0; j < N * N; j++) if (!hatirla || d.k[j] === d.h) L.push(j);
        const uz = j => Math.hypot(yer(j)[0] - p.p.x, yer(j)[1] - p.p.z) + O.sans() * 3;
        i = hatirla ? L.map(j => [uz(j), j]).sort((a, b) => a[0] - b[0])[0][1] : O.sans.sec(L);
      }
      const [x, y] = yer(i); z.hx = x + O.sans.ar(-.9, .9); z.hz = y + O.sans.ar(-.9, .9);
    }
    if ((z.bk -= dt) > 0) { B.dur(p); return; }
    B.git(p, z.hx, z.hz, d.f === 1 ? .55 : 1, O);
    if (d.f === 2 && O.sans() < dt * .7 * z.bec) { const o = B.yakin(O, p); if (o && z.yd < 1.4) { p.yaw = Math.atan2(o.p.x - p.p.x, o.p.z - p.p.z); B.it(p); } }
  },
  deger() { return ''; },
  hudKare(O, dt, hud) {
    const m = O.mod, d = m.d; let e = hud.querySelector('.hedefk');
    if (!e) { e = document.createElement('div'); e.className = 'hedefk'; e.style.cssText = 'position:absolute;left:50%;top:76px;transform:translateX(-50%);background:#fff8f0;border-radius:16px;padding:8px 18px;font-weight:700;color:#4a3b5c;white-space:nowrap;pointer-events:none'; hud.appendChild(e); }
    const yazi = !d ? 'Hazır ol' : d.f === 1 ? 'Ezberle!' : 'Hedef: ' + AD[d.h];
    if (e.textContent !== yazi) { e.textContent = yazi; e.style.background = d && d.f > 1 ? FON[d.h] : '#fff8f0'; }
  },
  kare(O, dt) {
    const d = this.d; if (!d) return; this.gec += dt;
    this.kr.forEach((g, i) => { const dus = d.f === 3 && d.k[i] !== d.h, v = Math.max(0, this.gec - .15); g.position.y = dus ? -v * v * 9 : 0; g.visible = g.position.y > -30; g.rotation.z = dus ? v * (i % 2 ? .7 : -.7) : 0; });
  }
});
})(typeof window !== 'undefined' ? window : globalThis);
