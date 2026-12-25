/* ÜÇ ÖZGÜN OYUN: Toprak Kapmaca, Neon İz, Gizli Hamle. Kurucu hesaplar, olaylarla herkese yayar. */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, kis = PK.kis, PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot;

const renkI = (O, i) => { const b = O.kadro && O.kadro[i]; return PK.RENK[b && b.renk != null ? b.renk : i]; };
const Cl = r => new T.Color(r).convertSRGBToLinear();
const mal = (r, o) => new T.MeshStandardMaterial(Object.assign({ color: Cl(r), roughness: .5 }, o));
const kart = (b, y, ek) => ({ b, y, ciz(c, w, h, t) { const Q = PK.ciz, z = h * .82; Q.zemin(c, w, h, z, '#2b2456', '#141030'); Q.yazi(c, ek, w * .68, h * .42, 38, '#fff', '#17324a'); Q.ayi(c, w * (.2 + Q.don(t, 2) * .2), z, 1, '#3aa0ff', 'kos', t); } });
const ayakta = p => p.canli && !p.gizli && p.durum < D.BAYGIN;
function saha(O, yari, renk, kenar) {
  const a = O.parca('sabit'); a._c(G.RAPIER.ColliderDesc.cuboid(yari, .5, yari), { p: [0, -.5, 0] });
  const y = a.y;
  if (y) {
    y.kutu([yari * 2 + .3, .9, yari * 2 + .3], '#1c1740', { p: [0, -.62, 0], r: .3 }); y.kutu([yari * 2, .1, yari * 2], renk, { p: [0, -.06, 0], r: .02 });
    for (const k of [-1, 1]) { y.kutu([.18, .16, yari * 2 + .2], kenar, { p: [k * (yari + .1), .03, 0], isi: .9 }); y.kutu([yari * 2 + .2, .16, .18], kenar, { p: [0, .03, k * (yari + .1)], isi: .9 }); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) { y.sil(.2, 2, '#4a3f8f', { p: [x * (yari + .7), .4, z * (yari + .7)] }); y.kure(.36, kenar, { p: [x * (yari + .7), 1.6, z * (yari + .7)], isi: 1 }); }
  }
  for (const k of [-1, 1]) { a._c(G.RAPIER.ColliderDesc.cuboid(.2, 3, yari), { p: [k * (yari + .2), 3, 0] }); a._c(G.RAPIER.ColliderDesc.cuboid(yari, 3, .2), { p: [0, 3, k * (yari + .2)] }); }
  a.bitir();
}
/* yüzen ışık tanecikleri: yalnız görüntü */
function yildizlar(O, r, renk) {
  const g = new T.BufferGeometry(), v = []; for (let i = 0; i < 260; i++) { const a = i * 2.399, d = r + (i * 37 % 29) * .7; v.push(sin(a) * d, -5 + (i * 53 % 47) * .28, cos(a) * d); }
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); const p = new T.Points(g, new T.PointsMaterial({ color: Cl(renk), size: .22 })); O.sahne.add(p); return p;
}
const KOSE = [[-1, -1], [1, 1], [1, -1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]];
const kare4 = (yon, h) => ({ kamera: { yon, min: h, max: h + 9, fov: 44, h: [0, 0, .4], mer: .05 } });

/* ---------- 1) TOPRAK KAPMACA ---------- */
const N = 22, H = .8, YARI = N * H / 2;
const hucre = (x, z) => [kis(Math.floor((x + YARI) / H), 0, N - 1), kis(Math.floor((z + YARI) / H), 0, N - 1)];
const merkezH = c => (c + .5) * H - YARI;
const evYeri = i => [KOSE[i][0] * (YARI - 1.8), KOSE[i][1] * (YARI - 1.8)];
function doldur(m, i) {
  /* iz toprağa katılır; dışarıdan ulaşılamayan her hücre sahibinin olur */
  for (const k of m.iz[i]) m.top[k] = i;
  const dis = new Uint8Array(N * N), sira = [], ek = k => { if (!dis[k] && m.top[k] !== i) { dis[k] = 1; sira.push(k); } };
  for (let a = 0; a < N; a++) { ek(a); ek(N * (N - 1) + a); ek(a * N); ek(a * N + N - 1); }
  while (sira.length) { const k = sira.pop(), x = k % N, z = k / N | 0; if (x) ek(k - 1); if (x < N - 1) ek(k + 1); if (z) ek(k - N); if (z < N - 1) ek(k + N); }
  let n = 0; for (let k = 0; k < N * N; k++) if (!dis[k] && m.top[k] !== i) { m.top[k] = i; n++; } return n + m.iz[i].length;
}
PK.oyun(Object.assign({
  id: 'toprak', ad: 'Toprak Kapmaca', alt: 'Alan çevir, rakibin izini kes', renk: '#2fbf9a', renk2: '#ffd451', sure: 80, ortam: 'gece', muzik: 310, tozRenk: '#e8e0ff', tuslar: [['WASD', 'Yürü'], ['Sol tık / E', 'Atıl']],
  kurallar: [kart('Alanını büyüt', 'Toprağından çık, bir halka çiz, geri dön: içi senin olur.', '▦'), kart('İz kes', 'Rakibin izine bas: izi SENİN olur, o da eve döner. Dikkat, seninki de!', '✂'), kart('En çok toprak', 'Süre bitince en geniş alan kazanır.', '👑')],
  dogum(O, i) { const q = evYeri(i); return [q[0], 0, q[1], Math.atan2(-q[0], -q[1])]; },
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = O.itYok = true; m.top = Array(N * N).fill(-1); m.iz = Array.from({ length: n }, () => []); m.bek = Array(n).fill(0); m.koru = Array(n).fill(0); m.puan = Array(n).fill(0); m.kirli = true; m.son = 0; m.sonH = [];
    for (let i = 0; i < n; i++) { const [cx, cz] = hucre(...evYeri(i)); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) m.top[(cz + b) * N + cx + a] = i; m.puan[i] = 9; }
    saha(O, YARI, '#2a2358', '#5ad1ff');
    if (O.sahne) {
      const g = new T.BoxGeometry(H * .94, .1, H * .94); m.ky = new T.InstancedMesh(g, mal('#ffffff', { roughness: .65 }), N * N); m.ky.receiveShadow = true; O.sahne.add(m.ky); yildizlar(O, YARI + 3, '#8ad8ff');
    }
  },
  olay(O, e, d) {
    if (e === 'g') { for (let k = 0; k < N * N; k++) this.top[k] = d[0].charCodeAt(k) - 66; this.puan = d[1]; this.kirli = true; }
    if (e === 'iz') { if (!O.host) this.iz[d[0]].push(d[1]); this.kirli = true; }
    if (e === 'sil') { if (!O.host) this.iz[d] = []; this.kirli = true; }
    if (e === 'kes' && O.sahne) { const p = O.oy[d[1]]; O.efekt.sac(p.p.x, p.p.y, p.p.z, 26, [renkI(O, d[1]), '#ffffff'], 1.4); PK.UI.art(d[1], 'KESİLDİ!', '#ff5f7a'); PK.ses('vur', 1); if (d[1] === O.ben) O.sarsil(.3); }
    if (e === 'al' && O.sahne) { PK.ses(d[1] > 12 ? 'tac' : 'puan', d[0] === O.ben ? 1 : .35); PK.UI.art(d[0], '+' + d[1], '#ffd451'); const p = O.oy[d[0]]; O.efekt.sac(p.p.x, p.p.y + .6, p.p.z, Math.min(40, d[1] * 2), [renkI(O, d[0]), '#ffd451', '#ffffff'], 1.2); }
  },
  yay(O) { const s = []; for (let i = 0; i < this.n; i++) { let c = 0; for (const t of this.top) if (t === i) c++; this.puan[i] = c; s.push(c); } O.olay('g', [this.top.map(t => String.fromCharCode(66 + t)).join(''), s], true); },
  kes(O, i, kim) { if (kim !== i) { for (const k of this.iz[i]) this.top[k] = kim; this.kirliY = true; } this.iz[i] = []; O.olay('sil', i, true); const p = O.oy[i]; O.olay('kes', [kim, i], true); const q = evYeri(i); O.isinla(p, q[0], .1, q[1], 0); this.koru[i] = O.t + 2; },
  itNesne(O, p) {
    if (O.t < this.bek[p.i] || !ayakta(p)) return true; this.bek[p.i] = O.t + 3; const a = p.yaw, v = p.b.linvel(); p.b.setLinvel({ x: sin(a) * 13, y: v.y + 1.5, z: cos(a) * 13 }, true); return true;
  },
  hakem(O) {
    const m = this; if (O.t > m.sure) { O.bitti = PK.sirala(O.oy.map(p => p.i), i => m.puan[i]); return; }
    if (!m.son && O.t > m.sure - 10) { m.son = 1; O.olay('yaz', [-1, 'Son 10 saniye!', '#ff5f7a']); }
    if (!m.ilk) { m.ilk = 1; m.yay(O); }
    let degisti = false;
    for (const p of O.oy) {
      const i = p.i; if (p.p.y < -2) { m.kes(O, i, i); continue; } if (!ayakta(p) || p.p.y > 1.6) continue;
      const [cx, cz] = hucre(p.p.x, p.p.z), k = cz * N + cx;
      for (const q of O.oy) if (q !== p && m.koru[q.i] < O.t && m.iz[q.i].indexOf(k) >= 0) m.kes(O, q.i, i);
      if (m.top[k] === i) { if (m.iz[i].length) { const n = doldur(m, i); m.iz[i] = []; O.olay('sil', i, true); O.olay('al', [i, n], true); degisti = true; } }
      else if (m.iz[i].indexOf(k) < 0 && m.koru[i] < O.t) { m.iz[i].push(k); O.olay('iz', [i, k], true); }
    }
    for (let i = 0; i < m.n; i++) if (!m.top.includes(i)) { const [cx, cz] = hucre(...evYeri(i)); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) m.top[(cz + b) * N + cx + a] = i; degisti = true; }
    if (degisti || m.kirliY) { m.kirliY = false; m.yay(O); }
  },
  bot(O, p, dt) {
    const m = this, z = p.z, i = p.i, [cx, cz] = hucre(p.p.x, p.p.z), evde = m.top[cz * N + cx] === i;
    let av = null; for (const q of O.oy) if (q !== p && m.iz[q.i].length > 2) for (const k of m.iz[q.i]) { const d = hypot(merkezH(k % N) - p.p.x, merkezH(k / N | 0) - p.p.z); if (d < 3.5 + z.bec * 2 && (!av || d < av.d)) av = { d, k }; }
    if (av && m.iz[i].length < 8) { B.git(p, merkezH(av.k % N), merkezH(av.k / N | 0), 1, O); if (av.d < 2.2 && O.sans() < dt * z.bec * 3) B.it(p); return; }
    if (!z.yol || !z.yol.length) {
      if (!evde) { let en = null; for (let k = 0; k < N * N; k++) if (m.top[k] === i) { const d = hypot(merkezH(k % N) - p.p.x, merkezH(k / N | 0) - p.p.z); if (!en || d < en.d) en = { d, x: merkezH(k % N), z: merkezH(k / N | 0) }; } z.yol = en ? [[en.x, en.z]] : [[0, 0]]; }
      else { const en = 2 + O.sans() * (2 + z.bec * 3), a = Math.floor(O.sans() * 4) * PI / 2, b = a + (O.sans() < .5 ? 1 : -1) * PI / 2, s = v => kis(v, -YARI + .4, YARI - .4), x1 = s(p.p.x + sin(a) * en), z1 = s(p.p.z + cos(a) * en); z.yol = [[x1, z1], [s(x1 + sin(b) * en), s(z1 + cos(b) * en)], [s(p.p.x + sin(b) * en), s(p.p.z + cos(b) * en)], [p.p.x, p.p.z]]; }
      z.yolT = O.t;
    }
    const h = z.yol[0]; B.git(p, h[0], h[1], 1, O); if (hypot(h[0] - p.p.x, h[1] - p.p.z) < .5 || O.t - z.yolT > 3) { z.yol.shift(); z.yolT = O.t; }
  },
  kare(O) {
    const m = this; if (!m.ky || !m.kirli) return; m.kirli = false; const M = new T.Matrix4(), bos = Cl('#3a3270'), c = new T.Color(), iz = new Map();
    m.iz.forEach((l, i) => l.forEach(k => iz.set(k, i)));
    for (let k = 0; k < N * N; k++) {
      const t = m.top[k], v = iz.get(k), yuk = v != null ? .14 : t >= 0 ? .04 : -.02;
      M.makeTranslation(merkezH(k % N), yuk, merkezH(k / N | 0)); m.ky.setMatrixAt(k, M);
      if (v != null) c.copy(Cl(renkI(O, v))).lerp(Cl('#ffffff'), .5); else if (t >= 0) c.copy(Cl(renkI(O, t))); else c.copy(bos).multiplyScalar((k + (k / N | 0)) % 2 ? 1 : 1.18);
      m.ky.setColorAt(k, c);
    }
    m.ky.instanceMatrix.needsUpdate = true; m.ky.instanceColor.needsUpdate = true;
  },
  deger(O, p) { return Math.round(this.puan[p.i] / (N * N) * 100) + '%'; },
  kadraj() { return [[-YARI, 0, -YARI], [YARI, 0, -YARI], [-YARI, 0, YARI], [YARI, 0, YARI]]; }
}, kare4([0, 1.6, 1], 26)));

/* ---------- 2) NEON İZ ---------- */
const M2 = 30, H2 = .6, Y2 = M2 * H2 / 2;
const h2 = (x, z) => kis(Math.floor((z + Y2) / H2), 0, M2 - 1) * M2 + kis(Math.floor((x + Y2) / H2), 0, M2 - 1);
const m2 = c => (c + .5) * H2 - Y2;
PK.oyun(Object.assign({
  id: 'neon', raund: 3, ad: 'Neon İz', alt: 'Arkanda duvar bırak, kimseninkine değme', renk: '#8a5cff', renk2: '#39edfc', sure: 50, ortam: 'gece', muzik: 340, tozRenk: '#d8d0ff', tuslar: [['WASD', 'Yürü'], ['Boşluk', 'Duvardan atla'], ['Sol tık / E', 'Atıl']],
  kurallar: [kart('İz bırakırsın', 'Geçtiğin yerde ışık duvarı yükselir ve zamanla uzar.', '⚡'), kart('Değme!', 'Duvara çarpan 1 can kaybeder. Boşlukla üstünden atla.', '♥♥♥'), kart('Rakibi sıkıştır', 'Önünü kes, köşeye kapat. Son ayakta kalan kazanır.', '🏆')],
  dogum(O, i, n) { const a = i / n * TAU; return [sin(a) * 6.5, 0, cos(a) * 6.5, a + PI]; },
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = O.itYok = true; m.can = Array(n).fill(3); m.iz = new Map(); m.son = []; m.koru = Array(n).fill(3); m.bek = Array(n).fill(0); m.ele = Array(n).fill(0);
    saha(O, Y2, '#181236', '#b05cf0');
    if (O.sahne) {
      m.duv = new T.InstancedMesh(new T.BoxGeometry(H2 * .92, .7, H2 * .92), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .88 }), M2 * M2); m.duv.setColorAt(0, Cl('#ffffff')); m.duv.count = 0; m.duv.frustumCulled = false; O.sahne.add(m.duv); yildizlar(O, Y2 + 3, '#ff8ae0');
      for (let i = 1; i < 10; i++) for (const d of [0, 1]) { const c = new T.Mesh(new T.BoxGeometry(d ? .03 : Y2 * 2, .01, d ? Y2 * 2 : .03), new T.MeshBasicMaterial({ color: Cl('#4a3a9a') })); c.position.set(d ? i * Y2 / 5 - Y2 : 0, .005, d ? 0 : i * Y2 / 5 - Y2); O.sahne.add(c); }
    }
  },
  olay(O, e, d) {
    if (e === 'w') this.iz.set(d[0], { i: d[1], t: O.t, son: O.t + d[2] });
    if (e === 'c') { const [i, can] = d; this.can[i] = can; if (!O.sahne) return; const p = O.oy[i]; O.efekt.sac(p.p.x, p.p.y, p.p.z, 30, [renkI(O, i), '#ffffff', '#39edfc'], 1.5); PK.UI.art(i, can ? '♥ ' + can : 'PAT!', '#ff5f7a'); PK.ses(can ? 'vur' : 'gol', .7); if (i === O.ben) O.sarsil(.35); }
  },
  itNesne(O, p) { if (O.t < this.bek[p.i] || !ayakta(p)) return true; this.bek[p.i] = O.t + 3.5; const a = p.yaw; p.b.setLinvel({ x: sin(a) * 12, y: 4.5, z: cos(a) * 12 }, true); p.zipT = .25; return true; },
  hakem(O) {
    const m = this, t = O.t; for (const [k, w] of m.iz) if (w.son < t) m.iz.delete(k);
    const omur = 3.5 + t * .14;
    for (const p of O.oy) {
      if (!p.canli) continue; const i = p.i; if (p.p.y < -3) { O.isinla(p, 0, .1, 0, 0); m.koru[i] = t + 1.5; continue; }
      if (hypot(p.gir.x, p.gir.z) < .1 && p.durum < D.BAYGIN && t > 2) { const v = p.b.linvel(); p.b.setLinvel({ x: sin(p.yaw) * 2.6, y: v.y, z: cos(p.yaw) * 2.6 }, true); }
      const k = h2(p.p.x, p.p.z), w = m.iz.get(k), yerde = p.p.y < .95, ayni = yerde && m.son[i] === k; m.son[i] = yerde ? k : -1;
      if (w && !ayni && yerde && m.koru[i] < t && (w.i !== i || t - w.t > .8)) {
        m.koru[i] = t + 1.8; const can = m.can[i] - 1; O.olay('c', [i, can], true); if (can <= 0) { m.ele[i] = t; O.ele(p, 'vur'); } else O.darbe(p, -sin(p.yaw) * 5, 5, -cos(p.yaw) * 5, 1, .4); continue;
      }
      if (!w && yerde && t > 2) O.olay('w', [k, i, +omur.toFixed(2)], true);
    }
    const kalan = O.oy.filter(p => p.canli);
    if (kalan.length <= 1 || t > m.sure) O.bitti = PK.sirala(O.oy.map(p => p.i), i => O.oy[i].canli ? 1000 + m.can[i] * 100 : m.ele[i]);
  },
  bot(O, p, dt) {
    const m = this, z = p.z, bos = a => { let n = 0; for (let d = .5; d < 4; d += .5) { const x = p.p.x + sin(a) * d, y = p.p.z + cos(a) * d, w = m.iz.get(h2(x, y)); if (abs(x) > Y2 - .4 || abs(y) > Y2 - .4 || w && (w.i !== p.i || O.t - w.t > .8)) break; n++; } return n; };
    if (z.a == null) z.a = p.yaw;
    z.kt = (z.kt || 0) - dt;
    if (z.kt <= 0 || bos(z.a) < 3) {
      z.kt = .25 + (1 - z.bec) * .35; let en = z.a, ep = -1e9;
      for (let k = 0; k < 8; k++) { const a = z.a + (k - 4) * PI / 4, puan = bos(a) * 2 - abs(k - 4) * .5 + O.sans() * (2.5 - z.bec * 2); if (puan > ep) { ep = puan; en = a; } } z.a = en;
    }
    p.gir.x = sin(z.a); p.gir.z = cos(z.a);
    if (bos(z.a) < 2 && p.yerde && O.sans() < dt * (2 + z.bec * 9)) B.zip(p);
  },
  kare(O) {
    const m = this; if (!m.duv) return; const M = new T.Matrix4(); let n = 0;
    for (const [k, w] of m.iz) { if (w.son < O.t) { m.iz.delete(k); continue; } const u = Math.min(1, (O.t - w.t) * 4, (w.son - O.t) * 2); M.makeScale(1, Math.max(.05, u), 1); M.setPosition(m2(k % M2), .35 * u, m2(k / M2 | 0)); m.duv.setMatrixAt(n, M); m.duv.setColorAt(n, Cl(renkI(O, w.i))); n++; }
    m.duv.count = n; m.duv.instanceMatrix.needsUpdate = true; if (m.duv.instanceColor) m.duv.instanceColor.needsUpdate = true;
  },
  deger(O, p) { return p.canli ? '♥'.repeat(Math.max(0, this.can[p.i])) : 'elendi'; },
  kadraj() { return [[-Y2, 0, -Y2], [Y2, 0, -Y2], [-Y2, 0, Y2], [Y2, 0, Y2]]; }
}, kare4([0, 1.5, 1], 24)));

/* ---------- 3) GİZLİ HAMLE ---------- */
const PLAN = 3.2, ATIS = 2.8, TUR = PLAN + ATIS, HR = .55;
PK.oyun(Object.assign({
  id: 'hamle', ad: 'Gizli Hamle', alt: 'Gizlice nişan al, herkes aynı anda fırlar', renk: '#ff7a3a', renk2: '#8ad8ff', sure: 9 * TUR, ortam: 'aksam', muzik: 250, tozRenk: '#eafaff', tuslar: [['A / D', 'Nişanı çevir'], ['W / S', 'Güç'], ['Sol tık / E', 'Kilitle'], ['Boşluk', 'Sahte ok göster']],
  kurallar: [kart('Gizlice nişan al', 'A/D yön, W/S güç. Boşluk o anki oku herkese gösterir: sonra değiştir, blöf yap!', '🎯'), kart('Aynı anda fırla', 'Süre bitince herkes birden kayar ve çarpışır.', '💥'), kart('Adada kal', 'Düşen elenir, ada her tur küçülür. Akıl oku!', '🏝')],
  dogum(O, i, n) { const a = i / n * TAU; return [sin(a) * 5, 0, cos(a) * 5, a + PI]; },
  kur(O) {
    const m = this, n = m.n = O.n || 4; O.tutYok = O.itYok = true; m.R = 8.5; m.sahte = []; m.tur = -1; m.atildi = -1; m.a = []; m.g = []; m.kil = []; m.eskiIt = []; m.yer = null; m.ele = Array(n).fill(0); m.devir = Array(n).fill(0); m.son = [];
    const a = O.parca('sabit'); a._c(G.RAPIER.ColliderDesc.cylinder(.5, .1), { p: [0, -14, 0] }); a.bitir();
    if (O.sahne) {
      const g = new T.Group(); m.ada = new T.Group(); O.sahne.add(m.ada);
      const d = new T.Mesh(new T.CylinderGeometry(1, .93, .8, 64), mal('#d8f4ff', { roughness: .15, metalness: .1 })); d.position.y = -.42; d.receiveShadow = true; m.ada.add(d);
      for (const r of [.34, .67, .99]) { const h = new T.Mesh(new T.TorusGeometry(r, r > .9 ? .016 : .006, 8, 90), mal(r > .9 ? '#ff5f4a' : '#5ab8e8', { emissive: r > .9 ? 0x661500 : 0 })); h.rotation.x = PI / 2; h.position.y = .01; m.ada.add(h); }
      m.hed = new T.Mesh(new T.TorusGeometry(1, .012, 8, 90), new T.MeshBasicMaterial({ color: Cl('#ff3b30') })); m.hed.rotation.x = PI / 2; m.hed.position.y = .03; O.sahne.add(m.hed);
      const dip = new T.Mesh(new T.ConeGeometry(.9, 5, 40), mal('#7aa8c8')); dip.rotation.x = PI; dip.position.y = -3.3; m.ada.add(dip); yildizlar(O, 12, '#ffd9a0');
      m.ok = Array.from({ length: n }, (_, i) => { const q = new T.Group(), c = renkI(O, i), mm = mal(c, { emissive: Cl(c).multiplyScalar(.5) }); const sap = new T.Mesh(new T.BoxGeometry(.22, .08, 1), mm); sap.position.z = .5; const uc = new T.Mesh(new T.ConeGeometry(.34, .55, 4), mm); uc.rotation.x = PI / 2; q.add(sap, uc); q.userData = { sap, uc }; q.visible = false; O.sahne.add(q); return q; });
    }
  },
  olay(O, e, d) {
    if (e === 'sh') { this.sahte[d[0]] = d[1]; if (O.sahne) { PK.UI.art(d[0], 'Bak bakalım!', '#8a63dc'); PK.ses('sec', .6); } }
    if (e === 't') { this.sahte = []; this.tur = d[0]; this.yeniR = d[1]; if (O.sahne && d[0] > 0) PK.ses('uyari', .5); if (O.sahne) PK.UI.yazi('Nişan al!', -1, '#2f8fd0'); }
    if (e === 'n') { this.a[d[0]] = d[1]; this.g[d[0]] = d[2]; this.kil[d[0]] = d[3]; }
    if (e === 'f') { this.atildi = d; this.R = this.yeniR || this.R; if (O.sahne) { PK.ses('firlat', 1); PK.UI.yazi('FIRLA!', -1, '#ff5f4a'); } }
    if (e === 'ç' && O.sahne) { O.efekt.sac(d[0], .7, d[1], 14, ['#ffffff', '#ffd451'], 1.1); PK.ses('carp', Math.min(1, d[2] / 14)); O.sarsil(Math.min(.3, d[2] / 60)); }
    if (e === 'd' && O.sahne) { PK.UI.art(d, 'DÜŞTÜ!', '#ff5f7a'); PK.ses('dus', .8); }
  },
  yaz(O, p, x, y, z) { if (p.durum !== D.BEKLE) O.durumYap(p, D.BEKLE); p.b.setTranslation({ x, y, z }, true); p.p.set(x, y, z); },
  hakem(O, dt) {
    const m = this, t = O.t, tur = Math.floor(t / TUR), ic = t - tur * TUR;
    if (!m.yer) m.yer = O.oy.map(p => ({ x: p.p.x, z: p.p.z, y: .7, vx: 0, vz: 0, vy: 0, yon: p.yaw }));
    const canli = O.oy.filter(p => p.canli);
    if (t >= m.sure || canli.length <= 1 && ic < .1) { O.bitti = PK.sirala(O.oy.map(p => p.i), i => O.oy[i].canli ? 1000 + m.devir[i] * 10 - hypot(m.yer[i].x, m.yer[i].z) : m.ele[i]); return; }
    if (tur !== m.ht) { m.ht = tur; O.olay('t', [tur, +Math.max(3.4, 8.5 - tur * .5).toFixed(2)], true); m.at = false; for (const p of canli) { const y = m.yer[p.i]; m.kil[p.i] = 0; m.g[p.i] = .55; m.a[p.i] = Math.atan2(-y.x, -y.z); p.z.plan = 0; } }
    if (ic < PLAN) {
      for (const p of canli) {
        const i = p.i, y = m.yer[i]; y.vx = y.vz = 0;
        if (p.bot) { if (!p.z.plan && ic > .4 + p.z.bec) { p.z.plan = 1; const rakip = canli.filter(q => q !== p); if (rakip.length) { const q = rakip[Math.floor(O.sans() * rakip.length)], h = m.yer[q.i]; m.a[i] = Math.atan2(h.x - y.x, h.z - y.z) + (O.sans() - .5) * (1 - p.z.bec) * 1.1; m.g[i] = kis(((hypot(h.x - y.x, h.z - y.z) + .6) * 1.15 - 3) / 8 + (O.sans() - .5) * .3, .15, .9); m.kil[i] = 1; if (O.sans() < .25) O.olay('sh', [i, +(m.a[i] + 1.2 + O.sans() * 3).toFixed(2)], true); O.olay('n', [i, +m.a[i].toFixed(2), +m.g[i].toFixed(2), 1], true); } } }
        else {
          if (p.gir.it && !m.eskiIt[i]) m.kil[i] = m.kil[i] ? 0 : 1;
          if (!m.kil[i]) { m.a[i] -= p.gir.x * dt * 2.6; m.g[i] = kis(m.g[i] - p.gir.z * dt * .9, .15, 1); }
          m.eskiIt[i] = p.gir.it;
          if (p.gir.zip && m.sahte[i] == null) O.olay('sh', [i, +m.a[i].toFixed(2)], true);
          if (t > (m.son[i] || 0)) { m.son[i] = t + .07; O.olay('n', [i, +m.a[i].toFixed(2), +m.g[i].toFixed(2), m.kil[i]], true); }
        }
        y.yon = m.a[i];
      }
    } else if (!m.at) { m.at = true; O.olay('f', tur, true); for (const p of canli) { const i = p.i, y = m.yer[i], v = 3 + m.g[i] * 8; y.vx = sin(m.a[i]) * v; y.vz = cos(m.a[i]) * v; y.vur = null; } }
    /* kayma ve çarpışma */
    for (const p of canli) { const y = m.yer[p.i]; y.x += y.vx * dt; y.z += y.vz * dt; const s = Math.pow(.22, dt); y.vx *= s; y.vz *= s; if (hypot(y.vx, y.vz) > 1) y.yon = Math.atan2(y.vx, y.vz); }
    for (let a = 0; a < canli.length; a++) for (let b = a + 1; b < canli.length; b++) {
      const u = m.yer[canli[a].i], w = m.yer[canli[b].i], dx = w.x - u.x, dz = w.z - u.z, d = hypot(dx, dz); if (d >= HR * 2 || d < .001 || u.y < .5 || w.y < .5) continue;
      const nx = dx / d, nz = dz / d, it = (HR * 2 - d) / 2; u.x -= nx * it; u.z -= nz * it; w.x += nx * it; w.z += nz * it;
      const hiz = (u.vx - w.vx) * nx + (u.vz - w.vz) * nz; if (hiz <= 0) continue; const j = hiz * .9; u.vx -= nx * j; u.vz -= nz * j; w.vx += nx * j; w.vz += nz * j;
      if (hiz > 3) { O.olay('ç', [+((u.x + w.x) / 2).toFixed(1), +((u.z + w.z) / 2).toFixed(1), +hiz.toFixed(1)], true); w.vur = canli[a].i; u.vur = canli[b].i; }
    }
    for (const p of canli) {
      const y = m.yer[p.i];
      if (hypot(y.x, y.z) > m.R || y.y < .65) { y.vy -= 22 * dt; y.y += y.vy * dt; }
      if (y.y < -4) { m.ele[p.i] = t; if (y.vur != null) m.devir[y.vur]++; O.olay('d', p.i, true); O.ele(p, 'dus'); continue; }
      m.yaz(O, p, y.x, y.y, y.z); p.yaw = y.yon;
    }
  },
  bot() {},
  kare(O) {
    const m = this; if (!m.ada) return; const r = m.ada.scale.x, h = r + (m.R - r) * .08; m.ada.scale.set(h, 1, h);
    const ic = O.t - Math.floor(O.t / TUR) * TUR, plan = ic < PLAN;
    if (m.hed) { m.hed.visible = plan; m.hed.scale.setScalar(m.yeniR || m.R); }
    m.ok.forEach((q, i) => { const p = O.oy[i], ben = i === O.ben, a = ben ? m.a[i] : m.sahte[i], g = ben ? m.g[i] : .6; q.visible = plan && p.canli && g != null && a != null; if (!q.visible) return; const u = 1 + g * 3.4; q.position.set(p.R.x, .12, p.R.z); q.rotation.y = a; q.userData.sap.scale.z = u; q.userData.sap.position.z = u / 2 + .5; q.userData.uc.position.z = u + .75; q.scale.setScalar(m.kil[i] ? 1 + sin(O.t * 9) * .04 : 1); });
  },
  deger(O, p) { if (!p.canli) return 'düştü'; const ic = O.t - Math.floor(O.t / TUR) * TUR; return ic < PLAN ? (this.kil[p.i] ? 'hazır ✓' : 'düşünüyor') : (this.devir[p.i] ? this.devir[p.i] + ' devirdi' : 'kayıyor'); },
  kadraj() { return [[-8.5, 0, -8.5], [8.5, 0, -8.5], [-8.5, 0, 8.5], [8.5, 0, 8.5]]; }
}, kare4([0, 1.35, 1], 19)));
})(typeof window !== 'undefined' ? window : globalThis);
