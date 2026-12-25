/* Dünkü Ben ve Üç Kasa. */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, kis = PK.kis, PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot;
const renkI = (O, i) => { const b = O.kadro && O.kadro[i]; return PK.RENK[b && b.renk != null ? b.renk : i]; };
const Cl = r => new T.Color(r).convertSRGBToLinear();
const kart = (b, y, ek) => ({ b, y, ciz(c, w, h, t) { const Q = PK.ciz, z = h * .82; Q.zemin(c, w, h, z, '#2d3f66', '#161f36'); Q.yazi(c, ek, w * .68, h * .42, 38, '#fff', '#17324a'); Q.ayi(c, w * (.2 + Q.don(t, 2) * .2), z, 1, '#3aa0ff', 'kos', t); } });
function ada(O, r, renk, kenar) {
  const a = O.parca('sabit'), R = G.RAPIER; a._c(R.ColliderDesc.cylinder(.5, r), { p: [0, -.5, 0] });
  for (let i = 0; i < 32; i++) { const q = i / 32 * TAU; a._c(R.ColliderDesc.cuboid(r * .11, 3, .2), { p: [sin(q) * (r + .2), 3, cos(q) * (r + .2)], q: PK.eul(0, q, 0) }); }
  const y = a.y;
  if (y) { y.sil([r, r], .5, renk, { p: [0, -.26, 0], seg: 60, r: .2 }); y.sil([r * .6, r * .98], 3, '#34406a', { p: [0, -2, 0], seg: 40, r: .3 }); for (let i = 0; i < 24; i++) { const q = i / 24 * TAU; y.sil(.12, .8, '#4a5a90', { p: [sin(q) * (r + .1), .35, cos(q) * (r + .1)] }); y.kure(.19, kenar, { p: [sin(q) * (r + .1), .85, cos(q) * (r + .1)], isi: .9 }); } }
  a.bitir();
}

/* ---------- DÜNKÜ BEN: 5 sn önceki halin aynı yolu yürür ---------- */
const YR = 9, ADIM = .08, GEC = 5;
const gecmisYaz = (l, t, x, z) => { if (!l.length || t - l[l.length - 1][0] >= ADIM) { l.push([t, x, z]); while (l.length > 2 && t - l[0][0] > GEC * 2 + 1) l.shift(); } };
const gecmisOku = (l, t) => { if (!l.length || t < l[0][0]) return null; let a = 0, b = l.length - 1; while (a < b) { const o = a + b + 1 >> 1; if (l[o][0] <= t) a = o; else b = o - 1; } return l[a]; };
PK.oyun({
  id: 'yanki', ad: 'Dünkü Ben', alt: '5 saniye önceki halin peşinde. Değme!', renk: '#4a7dff', renk2: '#c9a8ff', sure: 60, ortam: 'gece', muzik: 330, tozRenk: '#dbe6ff', tuslar: [['WASD', 'Yürü'], ['Boşluk', 'Zıpla'], ['Sol tık / E', 'Yankınla yer değiştir']],
  kamera: { yon: [0, 1.45, 1], min: 21, max: 29, fov: 44, h: [0, 0, .5], mer: .05 },
  kurallar: [kart('Yankın geliyor', 'Yürüdüğün yolu, 5 saniye sonra hayaletin de yürür.', '👣'), kart('Hiçbirine değme', 'Seninki de dahil. Değen 1 can kaybeder. 30. saniyede ikinci yankı gelir!', '♥♥♥'), kart('Yer değiştir', 'Sol tıkla yankının yerine ışınlan. Son ayakta kalan kazanır.', '✦')],
  dogum(O, i, n) { const a = i / n * TAU; return [sin(a) * 6.5, 0, cos(a) * 6.5, a + PI]; },
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = O.itYok = true; m.can = Array(n).fill(3); m.iz = Array.from({ length: n }, () => []); m.gor = Array.from({ length: n }, () => []); m.koru = Array(n).fill(0); m.bek = Array(n).fill(0); m.ele = Array(n).fill(0); m.iki = false;
    ada(O, YR, '#1c2749', '#8ab4ff');
    if (O.sahne) m.yk = Array.from({ length: n * 2 }, (_, k) => { const c = renkI(O, k % n), g = new T.Group(); const mm = new T.MeshBasicMaterial({ color: Cl(c), transparent: true, opacity: .5, depthWrite: false }); const gv = new T.Mesh(new T.SphereGeometry(.42, 18, 14), mm); gv.position.y = .5; gv.scale.y = 1.2; const bs = new T.Mesh(new T.SphereGeometry(.3, 16, 12), mm); bs.position.y = 1.18; const h = new T.Mesh(new T.TorusGeometry(.55, .05, 8, 32), new T.MeshBasicMaterial({ color: Cl(c) })); h.rotation.x = PI / 2; h.position.y = .05; g.add(gv, bs, h); g.visible = false; O.sahne.add(g); return g; });
  },
  olay(O, e, d) {
    if (e === 'c') { const [i, can] = d; this.can[i] = can; if (!O.sahne) return; const p = O.oy[i]; O.efekt.sac(p.p.x, p.p.y, p.p.z, 28, [renkI(O, i), '#ffffff', '#c9a8ff'], 1.4); PK.UI.art(i, can ? '♥ ' + can : 'PAT!', '#ff5f7a'); PK.ses(can ? 'vur' : 'gol', .7); if (i === O.ben) O.sarsil(.3); }
    if (e === 'sw' && O.sahne) { O.efekt.sac(d[1], .8, d[2], 20, [renkI(O, d[0]), '#ffffff'], 1); PK.ses('firlat', .7); }
    if (e === 'iki') { this.iki = true; if (O.sahne) { PK.UI.yazi('İkinci yankı geliyor!', -1, '#8a63dc'); PK.ses('uyari', .8); } }
  },
  itNesne(O, p) {
    const m = this, i = p.i; if (O.t < m.bek[i] || !p.canli || p.durum >= D.BAYGIN || !O.host) return true; const q = gecmisOku(m.iz[i], O.t - GEC); if (!q) return true;
    m.bek[i] = O.t + 8; m.koru[i] = O.t + 1.2; O.olay('sw', [i, +p.p.x.toFixed(1), +p.p.z.toFixed(1)], true); O.isinla(p, q[1], .15, q[2], p.yaw); return true;
  },
  hakem(O) {
    const m = this, t = O.t;
    if (!m.iki && t > 30) O.olay('iki', 1, true);
    for (const p of O.oy) { if (!p.canli) continue; if (p.p.y < -3) O.isinla(p, 0, .15, 0, 0); gecmisYaz(m.iz[p.i], t, p.p.x, p.p.z); }
    if (t > GEC + 1) for (const p of O.oy) {
      if (!p.canli || m.koru[p.i] > t || p.p.y > 1.35) continue;
      let vur = false; for (const q of O.oy) { if (!q.canli) continue; for (let k = 1; k <= (m.iki ? 2 : 1) && !vur; k++) { const e = gecmisOku(m.iz[q.i], t - GEC * k); if (e && hypot(p.p.x - e[1], p.p.z - e[2]) < .72) vur = true; } if (vur) break; }
      if (!vur) continue; m.koru[p.i] = t + 2; const can = m.can[p.i] - 1; O.olay('c', [p.i, can], true); if (can <= 0) { m.ele[p.i] = t; O.ele(p, 'vur'); } else O.darbe(p, 0, 5, 0, 1, .3);
    }
    if (O.oy.filter(p => p.canli).length <= 1 || t > m.sure) O.bitti = PK.sirala(O.oy.map(p => p.i), i => O.oy[i].canli ? 1000 + m.can[i] * 100 : m.ele[i]);
  },
  bot(O, p, dt) {
    const m = this, z = p.z; if (z.a == null) z.a = p.yaw; z.kt = (z.kt || 0) - dt;
    const tehlike = a => { let c = 0; for (let d = .6; d <= 2.4; d += .6) { const x = p.p.x + sin(a) * d, y = p.p.z + cos(a) * d; if (hypot(x, y) > YR - .5) { c += 4; continue; } const zaman = O.t + d / 5; for (const q of O.oy) if (q.canli) for (let k = 1; k <= (m.iki ? 2 : 1); k++) { const e = gecmisOku(m.iz[q.i], zaman - GEC * k); if (e && hypot(x - e[1], y - e[2]) < .9) c += 3 - d * .8; } } return c; };
    if (z.kt <= 0) { z.kt = .18 + (1 - z.bec) * .3; let en = z.a, ep = 1e9; for (let k = -3; k <= 3; k++) { const a = z.a + k * .5, c = tehlike(a) + abs(k) * .15 + O.sans() * (1.6 - z.bec); if (c < ep) { ep = c; en = a; } } if (ep > 4) en = Math.atan2(-p.p.x, -p.p.z) + O.sans() - .5; z.a = en + .12; }
    p.gir.x = sin(z.a); p.gir.z = cos(z.a); if (p.yerde && tehlike(z.a) > 3 && O.sans() < dt * z.bec * 6) B.zip(p);
  },
  kare(O) {
    const m = this; if (!m.yk) return; const t = O.t, n = m.n;
    for (const p of O.oy) { if (p.canli && p.R) gecmisYaz(m.gor[p.i], t, p.R.x, p.R.z); }
    m.yk.forEach((g, k) => { const i = k % n, ikinci = k >= n, p = O.oy[i]; if (!p) { g.visible = false; return; } const e = p.canli && (!ikinci || m.iki) && gecmisOku(m.gor[i], t - GEC * (ikinci ? 2 : 1)); g.visible = !!e; if (e) { g.position.set(e[1], sin(t * 5 + k) * .05, e[2]); g.scale.setScalar(t < GEC + 1 ? .55 : 1); } });
  },
  deger(O, p) { return p.canli ? '♥'.repeat(Math.max(0, this.can[p.i])) : 'elendi'; },
  kadraj() { return [[-YR, 0, -YR], [YR, 0, -YR], [-YR, 0, YR], [YR, 0, YR]]; }
});

/* ---------- ÜÇ KASA: ödül üstündekilere bölünür ---------- */
const TUR = 7, SURE = 8, KILIT = 6.2, KX = [-6, 0, 6], DEGER = [12, 8, 4];
PK.oyun({
  id: 'kasa', ad: 'Üç Kasa', alt: 'Kalabalığa gitme: ödül paylaşılır', renk: '#d98a1f', renk2: '#7ad8a0', sure: TUR * SURE, ortam: 'aksam', muzik: 280, tozRenk: '#ffe9c2', tuslar: [['WASD', 'Yürü'], ['Sol tık / E', 'İt']],
  kamera: { yon: [0, 1.3, 1], min: 21, max: 29, fov: 44, h: [0, 0, .5], mer: .05 },
  kurallar: [kart('Kasanı seç', 'Üç kasada üç ödül var. Süre dolunca üstünde olan alır.', '💰'), kart('Paylaşılır', '12’lik kasada 4 kişi 3’er alır. 4’lükte tek kalan hepsini!', '÷'), kart('Çifte sürpriz', 'Son anda bir kasa ikiye katlanır. İt, kaç, blöf yap.', '×2')],
  dogum(O, i, n) { return [(i - (n - 1) / 2) * 1.5, 0, 6, PI]; },
  kur(O) {
    const m = this, n = m.n = O.n || 4; m.puan = Array(n).fill(0); m.tur = -1; m.d = DEGER.slice(); m.cift = -1; m.kilit = false; O.tutYok = true;
    ada(O, 11, '#e8d3a0', '#ffb347');
    if (O.sahne) m.pad = KX.map(x => { const g = new T.Group(); g.position.set(x, 0, -2); const mm = new T.MeshStandardMaterial({ roughness: .5 }); const taban = new T.Mesh(new T.CylinderGeometry(2.3, 2.4, .08, 40), mm); taban.position.y = .04; taban.receiveShadow = true; const h = new T.Mesh(new T.TorusGeometry(2.35, .09, 8, 48), new T.MeshBasicMaterial({ color: Cl('#ffffff') })); h.rotation.x = PI / 2; h.position.y = .1;
      const c = document.createElement('canvas'); c.width = 256; c.height = 160; const tx = new T.CanvasTexture(c), sp = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false })); sp.scale.set(3, 1.9, 1); sp.position.set(0, 3.4, -.6); sp.renderOrder = 5; g.add(taban, h, sp); O.sahne.add(g); return { mm, h, c, tx, yazi: '' }; });
  },
  olay(O, e, d) {
    if (e === 't') { this.tur = d[0]; this.d = d[1]; this.cift = -1; this.kilit = false; if (O.sahne) PK.UI.yazi('Tur ' + (d[0] + 1) + ' / ' + TUR, -1, '#c9781a'); }
    if (e === 'x') { this.cift = d; if (O.sahne) { PK.UI.yazi('Çifte kasa: ' + this.d[d] * 2 + '!', -1, '#e2473a'); PK.ses('uyari', .8); } }
    if (e === 'al') { this.puan = d[0]; this.kilit = true; if (!O.sahne) return; d[1].forEach(([i, v]) => { PK.UI.art(i, '+' + v, '#ffd451'); const p = O.oy[i]; O.efekt.sac(p.p.x, p.p.y + .8, p.p.z, Math.min(30, 6 + v * 2), ['#ffd451', '#ffffff', renkI(O, i)], 1.1); }); PK.ses(d[1].some(a => a[0] === O.ben) ? 'tac' : 'puan', .8); }
  },
  hakem(O) {
    const m = this, t = O.t, tur = Math.floor(t / SURE), ic = t - tur * SURE;
    if (tur >= TUR) { O.bitti = PK.sirala(O.oy.map(p => p.i), i => m.puan[i]); return; }
    if (tur !== m.ht) { m.ht = tur; const k = DEGER.slice(), s = Math.floor(O.sans() * 3); m.verdi = m.ciftV = false; O.olay('t', [tur, [k[s], k[(s + 1) % 3], k[(s + 2) % 3]]], true); }
    for (const p of O.oy) if (p.p.y < -3) O.isinla(p, 0, .15, 4, 0);
    if (!m.ciftV && ic > KILIT - 2.2) { m.ciftV = true; O.olay('x', Math.floor(O.sans() * 3), true); }
    if (!m.verdi && ic > KILIT) {
      m.verdi = true; const ver = [];
      KX.forEach((x, k) => { const u = O.oy.filter(p => p.canli && hypot(p.p.x - x, p.p.z + 2) < 2.4); if (!u.length) return; const v = Math.ceil(m.d[k] * (k === m.cift ? 2 : 1) * (tur === TUR - 1 ? 2 : 1) / u.length); for (const p of u) { m.puan[p.i] += v; ver.push([p.i, v]); } });
      O.olay('al', [m.puan.slice(), ver], true); if (tur === TUR - 2) O.olay('yaz', [-1, 'Son tur: her şey 2 kat!', '#8a63dc'], true);
    }
  },
  bot(O, p, dt) {
    const m = this, z = p.z, an = m.tur * 100 + m.d[0] * 2 + (m.cift >= 0 ? 1 : 0);
    if (z.an !== an && O.sans() < dt * (1 + z.bec * 3)) { z.an = an; let en = 0, ep = -1; KX.forEach((x, k) => { const kal = O.oy.filter(q => q !== p && (q.bot ? q.z.k === k : hypot(q.p.x - x, q.p.z + 2) < 2.6)).length, v = m.d[k] * (k === m.cift ? 2 : 1) / (1 + kal) + O.sans() * (3 - z.bec * 2); if (v > ep) { ep = v; en = k; } }); z.k = en; z.ox = (O.sans() - .5) * 2.4; z.oz = (O.sans() - .5) * 2.4; }
    if (z.k == null) return; B.git(p, KX[z.k] + z.ox, -2 + z.oz, .7 + z.bec * .3, O);
    if (hypot(p.p.x - KX[z.k], p.p.z + 2) < 2.3 && O.sans() < dt * z.bec * 1.2) B.it(p);
  },
  kare(O) {
    const m = this; if (!m.pad) return;
    m.pad.forEach((q, k) => {
      const kat = (k === m.cift ? 2 : 1) * (m.tur === TUR - 1 ? 2 : 1), v = (m.d[k] || 0) * kat, renk = k === m.cift ? '#ff5f4a' : m.d[k] === 12 ? '#f2b01e' : m.d[k] === 8 ? '#3fae7a' : '#4a8fe0', y = v + renk;
      if (q.yazi !== y) { q.yazi = y; const g = q.c.getContext('2d'); g.clearRect(0, 0, 256, 160); g.fillStyle = renk; g.beginPath(); g.moveTo(48, 12); g.arcTo(244, 12, 244, 148, 36); g.arcTo(244, 148, 12, 148, 36); g.arcTo(12, 148, 12, 12, 36); g.arcTo(12, 12, 244, 12, 36); g.fill(); g.fillStyle = '#fff'; g.font = '800 96px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(v, 128, 86); q.tx.needsUpdate = true; q.mm.color.copy(Cl(renk)); }
      const ic = O.t % SURE; q.h.scale.setScalar(ic > KILIT - 1.5 && ic < KILIT ? 1 + sin(O.t * 16) * .025 : 1);
    });
  },
  deger(O, p) { return this.puan[p.i] + ' altın'; },
  kadraj() { return [[-9, 0, -6], [9, 0, -6], [-9, 0, 8], [9, 0, 8]]; }
});
})(typeof window !== 'undefined' ? window : globalThis);
/* İÇ SAAT: sayaç gizlenir, hedef saniyeye en yakın tıklayan kazanır. */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, B = PK.B, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs;
const TUR = 4, ARA = 3.5;
PK.oyun({
  id: 'icsaat', ad: 'İç Saat', alt: 'Sayaç kaybolunca içinden say', renk: '#7b52d6', renk2: '#7ad8ff', sure: TUR * 15, ortam: 'gece', muzik: 210, tozRenk: '#e8e0ff', tuslar: [['Sol tık / E', 'BAS (turda 1 kez)'], ['Boşluk', 'Zıpla, kandır'], ['WASD', 'Yürü']],
  kamera: { yon: [0, .8, 1], min: 17, max: 24, fov: 44, h: [0, 1.4, 0], mer: .05 },
  kurallar: [['Hedefi oku', 'Ekranda bir süre yazar. Sayaç 2 saniye sonra kaybolur.', '⏱'], ['Doğru anda bas', 'Sence süre dolunca sol tıkla. Turda tek hakkın var.', '👆'], ['Kandır', 'Zıplamak basmak değildir. Rakibi şaşırt!', '🤫']].map(([b, y, s]) => ({ b, y, ciz(c, w, h, t) { const Q = PK.ciz, z = h * .82; Q.zemin(c, w, h, z, '#3a2a68', '#1d1440'); Q.yazi(c, s, w * .68, h * .42, 40, '#fff', '#17324a'); Q.ayi(c, w * .26, z, 1, '#3aa0ff', 'kos', t); } })),
  dogum(O, i, n) { const a = (i - (n - 1) / 2) * .5; return [sin(a) * 6, 0, cos(a) * 3, Math.PI]; },
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = O.itYok = true; m.puan = Array(n).fill(0); m.tur = 0; m.bas = []; m.bt = 0; m.hedef = 0; m.ara = 1; m.yazi = '';
    const a = O.parca('sabit'); a._c(G.RAPIER.ColliderDesc.cylinder(.5, 8), { p: [0, -.5, 0] });
    if (a.y) { a.y.sil([8, 8], .5, '#2a2050', { p: [0, -.26, 0], seg: 60, r: .2 }); for (let k = 0; k < 12; k++) { const q = k / 12 * TAU; a.y.kutu([.18, .06, k % 3 ? .6 : 1.2], '#7ad8ff', { p: [sin(q) * 6.6, .02, cos(q) * 6.6], isi: .9, q: PK.eul(0, q, 0) }); } a.y.sil([4.5, 7.8], 3, '#3a2f68', { p: [0, -2, 0], seg: 40, r: .3 }); }
    a.bitir();
    if (O.sahne) { const c = m.c = document.createElement('canvas'); c.width = 512; c.height = 256; m.tx = new T.CanvasTexture(c); const sp = new T.Sprite(new T.SpriteMaterial({ map: m.tx, depthTest: false })); sp.scale.set(8, 4, 1); sp.position.set(0, 4.3, -2); sp.renderOrder = 6; O.sahne.add(sp); }
  },
  olay(O, e, d) {
    if (e === 'tr') { this.tur = d[0]; this.hedef = d[1]; this.ara = 0; this.bt = O.t; this.bas = []; this.sonuc = null; if (O.sahne) PK.ses('say', 1); }
    if (e === 'b') { this.bas[d] = 1; if (O.sahne) { PK.UI.art(d, 'BASTI', '#7ad8ff'); PK.ses('sec', d === O.ben ? 1 : .35); } }
    if (e === 'sn') { this.puan = d[0]; this.sonuc = d[1]; this.ara = 1; if (!O.sahne) return; d[1].forEach(([i, fark, v]) => { PK.UI.art(i, (fark > 0 ? '+' : '') + fark.toFixed(2) + ' sn  +' + v, v >= 3 ? '#ffd451' : '#ffffff'); if (v >= this.n && v > 0) { const p = O.oy[i]; O.efekt.sac(p.p.x, p.p.y + .8, p.p.z, 30, ['#ffd451', '#ffffff', '#7ad8ff'], 1.2); PK.ses('tac', .8); } }); }
  },
  itNesne(O, p) { const m = this, i = p.i; if (!O.host || m.ara || m.zaman[i] != null || O.t - m.bt < 1) return true; m.zaman[i] = O.t - m.bt; O.olay('b', i, true); return true; },
  hakem(O) {
    const m = this, t = O.t;
    if (!m.faz) { m.faz = 'ara'; m.ft = 2.5; m.no = 0; }
    if (m.faz === 'ara' && t >= m.ft) { if (m.no >= TUR) { O.bitti = PK.sirala(O.oy.map(p => p.i), i => m.puan[i]); return; } m.no++; m.faz = 'say'; m.zaman = []; O.olay('tr', [m.no, 5 + Math.floor(O.sans() * 6)], true); }
    else if (m.faz === 'say') {
      const gecen = t - m.bt, hepsi = O.oy.every(p => !p.canli || m.zaman[p.i] != null);
      if (hepsi && gecen > m.hedef + .3 || gecen > m.hedef + 3.5) {
        const s = O.oy.filter(p => m.zaman[p.i] != null).map(p => [p.i, +(m.zaman[p.i] - m.hedef).toFixed(2)]).sort((a, b) => abs(a[1]) - abs(b[1]));
        const ver = s.map(([i, f], k) => { const v = Math.max(0, m.n - k) * (m.no === TUR ? 2 : 1) * (abs(f) < 3 ? 1 : 0); m.puan[i] += v; return [i, f, v]; });
        O.olay('sn', [m.puan.slice(), ver], true); m.faz = 'ara'; m.ft = t + ARA; if (m.no === TUR - 1) O.olay('yaz', [-1, 'Son tur 2 kat!', '#8a63dc'], true);
      }
    }
    for (const p of O.oy) if (p.p.y < -3) O.isinla(p, 0, .2, 0, Math.PI);
  },
  bot(O, p) { const m = this, z = p.z; if (m.ara) { z.tur = 0; return; } if (z.tur !== m.tur) { z.tur = m.tur; z.an = m.hedef + (O.sans() - .5) * (3.2 - z.bec * 2.4); z.zp = 2 + O.sans() * m.hedef; } const g = O.t - m.bt; if (g >= z.zp) { z.zp = 99; B.zip(p); } if (g >= z.an) { z.an = 99; this.itNesne(O, p); } },
  kare(O) {
    const m = this; if (!m.c) return; const g = O.t - m.bt;
    const ust = !m.tur ? 'Hazır ol' : m.ara ? 'Hedef ' + m.hedef + ' sn idi' : 'Tur ' + m.tur + '/' + TUR + ' · hedef ' + m.hedef + ' sn', alt = !m.tur ? '…' : m.ara ? '✓' : g < 2 ? Math.floor(g) + '' : '?', y = ust + alt;
    if (y === m.yazi) return; m.yazi = y; const c = m.c.getContext('2d'); c.clearRect(0, 0, 512, 256); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#1d1440'; c.fillStyle = '#fff';
    c.font = '800 44px sans-serif'; c.lineWidth = 10; c.strokeText(ust, 256, 44); c.fillText(ust, 256, 44); c.font = '800 150px sans-serif'; c.lineWidth = 18; c.fillStyle = '#ffd451'; c.strokeText(alt, 256, 158); c.fillText(alt, 256, 158); m.tx.needsUpdate = true;
  },
  deger(O, p) { return this.puan[p.i] + ' puan' + (!this.ara && this.bas[p.i] ? ' ✓' : ''); },
  kadraj() { return [[-7, 0, -4], [7, 0, -4], [-7, 5, 3], [7, 0, 5]]; }
});
})(typeof window !== 'undefined' ? window : globalThis);
