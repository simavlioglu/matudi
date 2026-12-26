/* KIŞ BAHÇESİ: terasın doğusunda büyük açık alan. Buz hokeyi pisti, ateş başı dinlenme köşesi, kartopu alanı, sıcak çikolata.
   Lobi eklentisi: pak'ı oda kurucusu hesaplar, kartoplarını herkes kendi ekranında uçurur. */
(function () {
'use strict';
var B = window.BVLobi; if (!B || !window.THREE) return;
var T = THREE, PI = Math.PI, sin = Math.sin, cos = Math.cos, hypot = Math.hypot;
var BX0 = 17.8, BX1 = 46, BZ = 15;                       // lobi.js'teki bahçe sınırı ile aynı
var RX = 32, RZ = 0, RW = 8, RD = 5, AG = 1.45, PR = .36; // pist merkezi, yarım en/boy, kale yarı ağzı, pak yarıçapı
var L, grup, kar_ = [], alev = [], hedef = [], atis = [];
var sik = function (v, a, b) { return v < a ? a : v > b ? b : v; };
B.buz = function (x, z) { return Math.abs(x - RX) < RW && Math.abs(z - RZ) < RD; };

function C(c) { return new T.Color(c).convertSRGBToLinear(); }
var MZ = {};
function mz(c, o) { var k = c + JSON.stringify(o || 0); return MZ[k] || (MZ[k] = new T.MeshStandardMaterial(Object.assign({ color: C(c), roughness: .8 }, o || {}))); }
function isik(c) { var k = 'i' + c; return MZ[k] || (MZ[k] = new T.MeshBasicMaterial({ color: C(c) })); }
function koy(geo, mat, x, y, z, ry, ust) { var q = new T.Mesh(geo, mat); q.position.set(x, y, z); q.rotation.y = ry || 0; (ust || grup).add(q); return q; }
function kutu(w, h, d, c, x, y, z, ry, ust) { return koy(new T.BoxGeometry(w, h, d), mz(c), x, y, z, ry, ust); }
function sil(a, b, h, c, x, y, z, n, ust) { return koy(new T.CylinderGeometry(a, b, h, n || 16), mz(c), x, y, z, 0, ust); }
function top_(r, c, x, y, z, ust) { return koy(new T.SphereGeometry(r, 18, 12), mz(c), x, y, z, 0, ust); }
function tuval(w, h, ciz) { var c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
function tabela(yazi, x, z, ry, renk) {
  var t = tuval(512, 128, function (g) { g.fillStyle = renk; g.fillRect(0, 0, 512, 128); g.lineWidth = 12; g.strokeStyle = '#2a1840'; g.strokeRect(6, 6, 500, 116); g.fillStyle = '#fff8ef'; g.font = "800 62px 'Baloo 2',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(yazi, 256, 70); });
  var m = koy(new T.PlaneGeometry(2.8, .7), new T.MeshBasicMaterial({ map: t, side: T.DoubleSide }), x, 2.45, z, ry);
  [-1.25, 1.25].forEach(function (k) { sil(.06, .07, 2.3, '#6b4a32', x + k * cos(ry), 1.15, z - k * sin(ry), 8); }); return m;
}
function agac(x, z, s) { sil(.16 * s, .22 * s, .7 * s, '#6b4a32', x, .35 * s, z, 8); for (var i = 0; i < 3; i++) { koy(new T.ConeGeometry((1.1 - i * .27) * s, 1.1 * s, 9), mz('#2f6b4a'), x, (1.05 + i * .65) * s, z); koy(new T.ConeGeometry((.55 - i * .13) * s, .4 * s, 9), mz('#eef4ff'), x, (1.45 + i * .65) * s, z); } for (i = 0; i < 9; i++) koy(new T.SphereGeometry(.07 * s, 8, 6), isik(['#ffd451', '#ff6b57', '#7fb8ff'][i % 3]), x + cos(i * 2.4) * (.95 - i * .075) * s, (.75 + i * .2) * s, z + sin(i * 2.4) * (.95 - i * .075) * s); B.engel.DAI.push([x, z, .45 * s, 3]); }
function lamba(x, z) { sil(.07, .1, 3, '#33334a', x, 1.5, z, 8); koy(new T.SphereGeometry(.2, 16, 12), isik('#ffe3a0'), x, 3.12, z); sil(.05, .3, .18, '#33334a', x, 3.36, z, 12); B.engel.DAI.push([x, z, .15, 3]); }
function ampulIpi(x0, z0, x1, z1) { var R = ['#ff6b57', '#ffd451', '#4cc9b0', '#7fb8ff', '#ff9fc4'], n = Math.round(hypot(x1 - x0, z1 - z0) / .6); for (var i = 0; i <= n; i++) { var u = i / n; koy(new T.SphereGeometry(.075, 8, 6), isik(R[i % 5]), x0 + (x1 - x0) * u, 3.1 - sin(u * PI) * .55, z0 + (z1 - z0) * u); } }

/* ---------- zemin, çit, süs ---------- */
function alan() {
  var zemin = tuval(512, 512, function (g) { g.fillStyle = '#dfe9f8'; g.fillRect(0, 0, 512, 512); for (var i = 0; i < 1400; i++) { g.fillStyle = 'rgba(' + (i % 2 ? '255,255,255' : '176,196,230') + ',.5)'; g.beginPath(); g.arc((i * 137.5) % 512, (i * 91.7 + i * i * .13) % 512, 1 + i % 5, 0, 7); g.fill(); } });
  zemin.wrapS = zemin.wrapT = T.RepeatWrapping; zemin.repeat.set(5, 5);
  var y = koy(new T.BoxGeometry(BX1 - BX0 + .4, .5, BZ * 2 + .4), new T.MeshStandardMaterial({ map: zemin, roughness: .95 }), (BX0 + BX1) / 2, -.262, 0); y.receiveShadow = true;
  /* terastan piste giden halı yol */
  kutu(5.6, .02, 2.2, '#b4483a', 20.8, .001, -.5); kutu(5.6, .022, 1.7, '#d96a52', 20.8, .002, -.5);
  var cit = function (x0, z0, x1, z1) { var n = Math.round(hypot(x1 - x0, z1 - z0) / 1.1); for (var i = 0; i <= n; i++) { var u = i / n; kutu(.14, .9, .14, '#8a5a3a', x0 + (x1 - x0) * u, .45, z0 + (z1 - z0) * u); top_(.1, '#eef4ff', x0 + (x1 - x0) * u, .93, z0 + (z1 - z0) * u); } [.35, .68].forEach(function (h) { var m = kutu(hypot(x1 - x0, z1 - z0), .09, .06, '#a06c44', (x0 + x1) / 2, h, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0)); }); };
  cit(BX1, -BZ, BX1, -2.6); cit(BX1, 2.6, BX1, BZ); kutu(5.6, .02, 2.2, '#8d7f86', 43.2, .001, 0); cit(BX0, -BZ, BX1, -BZ); cit(BX0, BZ, BX1, BZ); cit(BX0, -BZ, BX0, -6.6); cit(BX0, 5.6, BX0, BZ);
  [[20, -13.2, 1.3], [22.6, -14, 1], [38, -13.6, 1.5], [43.5, -12.5, 1.2], [44.4, -7, 1], [44.2, 7.5, 1.3], [43, 13, 1.6], [20, 13, 1.4], [22.8, 6.8, .8], [44.4, 4.4, 1.2], [40.8, -10.2, .9]].forEach(function (a) { agac(a[0], a[1], a[2]); });
  [[19.6, -2.6], [19.6, 1.8], [23, -6.6], [23, 6.4], [41, -6.6], [41, 6.4], [24, -13], [40, 13.5]].forEach(function (a) { lamba(a[0], a[1]); });
  ampulIpi(23, -6.6, 41, -6.6); ampulIpi(23, 6.4, 41, 6.4); ampulIpi(19.6, -2.6, 23, -6.6); ampulIpi(19.6, 1.8, 23, 6.4);
  /* giriş takı */
  [-2.3, 1.3].forEach(function (z) { sil(.14, .16, 3, '#e2473a', 18.6, 1.5, z, 12); for (var i = 0; i < 6; i++) sil(.155, .165, .16, '#fff8ef', 18.6, .3 + i * .5, z, 12); B.engel.DAI.push([18.6, z, .2, 3]); });
  tabela('Kış Bahçesi', 18.6, -.5, -PI / 2, '#7b52d6').position.y = 3.3;
  /* igloo */
  var ig = koy(new T.SphereGeometry(1.9, 24, 14, 0, PI * 2, 0, PI / 2), mz('#f2f7ff'), 42, 0, 11); for (var i = 1; i < 4; i++) { var h = koy(new T.TorusGeometry(1.91 * cos(i * .36), .025, 6, 40), mz('#c4d6f2'), 42, 1.9 * sin(i * .36), 11); h.rotation.x = PI / 2; }
  var kap = koy(new T.CylinderGeometry(.75, .75, 1, 18, 1, false, 0, PI), mz('#f2f7ff'), 40.2, 0, 11); kap.rotation.z = PI / 2; koy(new T.CircleGeometry(.55, 18, 0, PI), isik('#ffb357'), 39.69, 0, 11, -PI / 2); B.engel.DAI.push([42, 11, 1.9, 3]);
}

/* terasın doğu korkuluğunda bahçeye geçit: salon modelinden z0..z1 arası kesilip çıkarılır (uzun korkuluk parçaları bölünür) */
function gecitAc(sahne) {
  var v = new T.Vector3(), n = 0, Z0 = -2.35, Z1 = 1.35;
  sahne.updateMatrixWorld(true);
  sahne.traverse(function (o) {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.parent === grup) return; var g = o.geometry, p = g.attributes.position; if (!p) return;
    if (!g.boundingBox) g.computeBoundingBox(); var bb = g.boundingBox.clone().applyMatrix4(o.matrixWorld); if (bb.max.x < 16.9 || bb.min.x > 18.6 || bb.max.z < Z0 || bb.min.z > Z1) return;
    var W = [], i; for (i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); W.push([v.x, v.y, v.z]); }
    var adlar = Object.keys(g.attributes), ek = {}; adlar.forEach(function (k) { ek[k] = []; }); var yeni = p.count, idx = g.index ? g.index.array : null, say = idx ? idx.length : p.count, cikti = [], kesilen = 0;
    var karisim = function (a, b, u) { var A = W[a], B_ = W[b]; adlar.forEach(function (k) { var at = g.attributes[k]; for (var c = 0; c < at.itemSize; c++) { var x = at.array[a * at.itemSize + c], y = at.array[b * at.itemSize + c]; ek[k].push(x + (y - x) * u); } }); W.push([A[0] + (B_[0] - A[0]) * u, A[1] + (B_[1] - A[1]) * u, A[2] + (B_[2] - A[2]) * u]); return yeni++; };
    var kirp = function (L_, sinir, yon) { var R = [], j; for (j = 0; j < L_.length; j++) { var a = L_[j], b = L_[(j + 1) % L_.length], da = (W[a][2] - sinir) * yon, db = (W[b][2] - sinir) * yon; if (da >= 0) R.push(a); if ((da >= 0) !== (db >= 0)) { if (a < p.count && b < p.count) R.push(karisim(a, b, da / (da - db))); else R.push(da >= 0 ? a : b); } } return R; };
    var itele = function (L_) { for (var j = 1; j + 1 < L_.length; j++) cikti.push(L_[0], L_[j], L_[j + 1]); };
    for (i = 0; i < say; i += 3) {
      var t = idx ? [idx[i], idx[i + 1], idx[i + 2]] : [i, i + 1, i + 2], q = t.map(function (k) { return W[k]; });
      var aday = q.every(function (w) { return w[0] > 17 && w[0] < 18.6 && w[1] > .03 && w[1] < 1.6; }) && Math.max(q[0][2], q[1][2], q[2][2]) > Z0 && Math.min(q[0][2], q[1][2], q[2][2]) < Z1;
      if (!aday) { cikti.push(t[0], t[1], t[2]); continue; }
      kesilen++; itele(kirp(t, Z0, -1)); itele(kirp(t, Z1, 1));
    }
    if (!kesilen) return; n += kesilen;
    adlar.forEach(function (k) { var at = g.attributes[k], d = new at.array.constructor(at.array.length + ek[k].length); d.set(at.array); d.set(ek[k], at.array.length); g.setAttribute(k, new T.BufferAttribute(d, at.itemSize, at.normalized)); });
    g.setIndex(cikti); g.clearGroups(); g.computeBoundingSphere();
  });
  return n;
}

/* ---------- buz hokeyi ---------- */
var pak = { x: RX, z: RZ, vx: 0, vz: 0, bekle: 0 }, skor = [0, 0], pakM, kaleci = [], forvet = null, skorT, skorC, gonder = 0, son = {}, vurT = 0, pakNokta = [RX, 0, RZ];
function penguen(renk) {
  var g = new T.Group(); var gv = top_(.34, '#26304a', 0, .45, 0, g); gv.scale.set(1, 1.3, .95); var k = top_(.27, '#f7f9ff', 0, .42, .14, g); k.scale.set(1, 1.25, .8); top_(.24, '#26304a', 0, .98, 0, g);
  [-.09, .09].forEach(function (x) { top_(.055, '#ffffff', x, 1.03, .2, g); top_(.028, '#14141c', x, 1.03, .247, g); var a = kutu(.18, .06, .3, '#ff9a2a', x * 1.6, .04, .08, 0, g); });
  var ga = koy(new T.ConeGeometry(.08, .2, 10), mz('#ff9a2a'), 0, .95, .3, 0, g); ga.rotation.x = PI / 2; sil(.25, .27, .1, renk, 0, .8, 0, 18, g);
  [-1, 1].forEach(function (q) { var kl = top_(.1, '#26304a', q * .36, .52, 0, g); kl.scale.set(.6, 1.9, 1); kl.rotation.z = q * .35; });
  grup.add(g); return g;
}
function skorCiz() {
  var g = skorC.getContext('2d'); g.fillStyle = '#2a1840'; g.fillRect(0, 0, 512, 160);
  g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = "800 40px 'Baloo 2',sans-serif"; g.fillStyle = '#7fc2ff'; g.fillText('MAVİ', 100, 45); g.fillStyle = '#ff8a75'; g.fillText('KIRMIZI', 412, 45);
  g.font = "800 88px 'Baloo 2',sans-serif"; g.fillStyle = '#fff8ef'; g.fillText(skor[0], 100, 112); g.fillText(skor[1], 412, 112); g.fillStyle = '#ffd23f'; g.font = "800 30px 'Baloo 2',sans-serif"; g.fillText("5'e ulaşan", 256, 70); g.fillText('kazanır', 256, 105); skorT.needsUpdate = true;
}
function pist() {
  var t = tuval(1024, 640, function (g) {
    var gr = g.createLinearGradient(0, 0, 1024, 640); gr.addColorStop(0, '#cdeeff'); gr.addColorStop(1, '#a9dcf7'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 640);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; for (var i = 0; i < 160; i++) { g.beginPath(); g.arc((i * 173) % 1024, (i * 97) % 640, 20 + i % 60, i, i + 1.2); g.stroke(); }
    g.lineWidth = 10; g.strokeStyle = '#e2473a'; g.beginPath(); g.moveTo(512, 0); g.lineTo(512, 640); g.stroke(); g.beginPath(); g.arc(512, 320, 100, 0, 7); g.stroke();
    g.strokeStyle = '#2f7fd8'; [320, 704].forEach(function (x) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 640); g.stroke(); });
    g.fillStyle = 'rgba(47,127,216,.35)'; g.beginPath(); g.arc(0, 320, 110, -PI / 2, PI / 2); g.fill(); g.fillStyle = 'rgba(226,71,58,.35)'; g.beginPath(); g.arc(1024, 320, 110, PI / 2, PI * 1.5); g.fill();
  });
  var buzM = koy(new T.PlaneGeometry(RW * 2, RD * 2), new T.MeshStandardMaterial({ map: t, roughness: .12, metalness: .1 }), RX, .012, RZ); buzM.rotation.x = -PI / 2; buzM.receiveShadow = true;
  /* kenar tahtaları */
  [-1, 1].forEach(function (q) { kutu(RW * 2 + .4, .24, .2, '#fff8ef', RX, .12, RZ + q * (RD + .1)); kutu(RW * 2 + .4, .06, .22, q < 0 ? '#2f7fd8' : '#e2473a', RX, .27, RZ + q * (RD + .1)); [-1, 1].forEach(function (s) { kutu(.2, .24, RD - AG, '#fff8ef', RX + q * (RW + .1), .12, RZ + s * (AG + (RD - AG) / 2)); kutu(.22, .06, RD - AG, '#ffd23f', RX + q * (RW + .1), .27, RZ + s * (AG + (RD - AG) / 2)); }); });
  /* kaleler */
  [-1, 1].forEach(function (q) { var x = RX + q * (RW + .15), c = q < 0 ? '#2f7fd8' : '#e2473a'; [-AG, AG].forEach(function (z) { sil(.08, .08, 1.3, c, x, .65, z, 12); sil(.05, .05, 1.3, '#fff8ef', x + q * .8, .65, z, 8); B.engel.DAI.push([x, z, .1, 2]); }); kutu(.14, .14, AG * 2 + .16, c, x, 1.3, 0);
    var ag = tuval(128, 128, function (g) { g.strokeStyle = '#fff'; g.lineWidth = 3; for (var i = 0; i <= 128; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); } });
    var m = new T.MeshBasicMaterial({ map: ag, transparent: true, side: T.DoubleSide, depthWrite: false }); koy(new T.PlaneGeometry(AG * 2, 1.3), m, x + q * .8, .65, 0, PI / 2); });
  pakM = new T.Group(); sil(PR, PR, .16, '#22222a', 0, .1, 0, 28, pakM); sil(PR * .72, PR * .72, .02, '#ffd23f', 0, .19, 0, 28, pakM); grup.add(pakM);
  kaleci = [penguen('#2f7fd8'), penguen('#e2473a')]; kaleci[0].position.set(RX - RW + .7, 0, 0); kaleci[0].rotation.y = PI / 2; kaleci[1].position.set(RX + RW - .7, 0, 0); kaleci[1].rotation.y = -PI / 2;
  forvet = penguen('#ffd23f'); forvet.position.set(RX + 3, 0, 1.5);
  skorC = document.createElement('canvas'); skorC.width = 512; skorC.height = 160; skorT = new T.CanvasTexture(skorC); skorT.encoding = T.sRGBEncoding; skorCiz();
  koy(new T.PlaneGeometry(4.2, 1.31), new T.MeshBasicMaterial({ map: skorT }), RX, 3.2, RZ - RD - 1.2); [-2, 2].forEach(function (k) { sil(.08, .1, 2.6, '#33334a', RX + k, 1.3, RZ - RD - 1.22, 8); });
  tabela('Buz Hokeyi', 22.6, 3.4, -PI / 2, '#2f7fd8');
  sahaSus();
  L.nokta({ pos: pakNokta, r: 1.7, canli: true, etiket: "Pak'a vur", ikon: '🏒', ac: vur });
}
function ben() { return L.oyuncular.get(L.benId); }
function vur() {
  var b = ben(); if (!b) return; var d = [sin(b.yon), cos(b.yon)];
  var n = performance.now(); if (n - vurSn < 450) return; vurSn = n; L.ses('carp'); salla(L.benId); L.yolla({ sw: 1 }); if (L.host()) vurUygula(b, d[0], d[1]); else L.yolla({ v: d });
  b.oyna && b.oyna('it', { tek: true });
}
B.solTikPak = function () { var b = ben(); if (!b || !sahada(b)) return false; vur(); return true; };
function vurUygula(p, dx, dz) { if (!p || hypot(p.pos.x - pak.x, p.pos.z - pak.z) > 2.4) return; var n = hypot(dx, dz) || 1; pak.vx = dx / n * 11.5; pak.vz = dz / n * 11.5; }
function carpDaire(x, z, r, itis) {
  var dx = pak.x - x, dz = pak.z - z, d = hypot(dx, dz), m = r + PR; if (d >= m) return;
  if (d < .001) { dx = 1; dz = 0; d = 1; } var nx = dx / d, nz = dz / d; pak.x = x + nx * m; pak.z = z + nz * m;
  var vn = pak.vx * nx + pak.vz * nz; if (vn < itis) { pak.vx += (itis - vn) * nx; pak.vz += (itis - vn) * nz; }
}
function gol(k) {
  skor[k]++; pak.bekle = 2.2; pak.vx = pak.vz = 0; pak.x = RX; pak.z = RZ; var bitti = skor[k] >= 5; golGoster(k, bitti); L.yolla({ g: [k, skor[0], skor[1], bitti ? 1 : 0] }); if (bitti) skor = [0, 0];
}
function golGoster(k, bitti, s) {
  golT = 2.6; golTaraf = k;
  if (s) skor = s; skorCiz(); var b = ben(); if (!b || b.pos.x < BX0) return;
  L.bildir(bitti ? (k ? 'Kırmızı' : 'Mavi') + ' takım maçı kazandı!' : 'GOL! ' + (k ? 'Kırmızı' : 'Mavi') + ' takım', 'altin'); L.ses('trambolin');
  for (var i = 0; i < 60; i++) { var m = koy(new T.BoxGeometry(.1, .02, .16), isik(['#ff6b57', '#ffd451', '#4cc9b0', '#7fb8ff', '#ff9fc4'][i % 5]), k ? RX - RW : RX + RW, 1.5, 0); kar_.push({ m: m, v: [(Math.random() - .5) * 4, 2 + Math.random() * 4, (Math.random() - .5) * 5], t: 1.8 }); }
  if (bitti) { skorC.getContext('2d'); setTimeout(function () { skor = L.host() ? skor : [0, 0]; skorCiz(); }, 2600); if (b && B.buz(b.pos.x, b.pos.z)) L.odul(4, 'Buz hokeyi maçı'); }
}
function hokeyAdim(dt) {
  var insan = 0, biri = false; L.oyuncular.forEach(function (p) { insan++; if (p.pos.x > BX0) biri = true; });
  var tek = insan < 2, fv = forvet.position; forvet.visible = tek;
  /* kaleciler: pak'ı z ekseninde takip eder, biraz geç kalır */
  kaleci.forEach(function (k) { var h = sik(pak.z, -AG + .3, AG - .3); k.position.z += sik(h - k.position.z, -1.7 * dt, 1.7 * dt); });
  if (tek) { var hx = pak.x + .75, hz = pak.z + (pak.z > 0 ? .25 : -.25); if (fv.x < pak.x + .2) hz = pak.z + (fv.z > pak.z ? 1.1 : -1.1); var dx = hx - fv.x, dz = hz - fv.z, d = hypot(dx, dz), v = Math.min(d, 2.3 * dt); if (d > .01 && biri) { fv.x += dx / d * v; fv.z += dz / d * v; forvet.rotation.y = Math.atan2(dx, dz); } }
  if (pak.bekle > 0) { pak.bekle -= dt; return; }
  pak.x += pak.vx * dt; pak.z += pak.vz * dt; var s = Math.exp(-.45 * dt); pak.vx *= s; pak.vz *= s;
  L.oyuncular.forEach(function (p) { if (p.pos.y < .9) { var h = hypot(p.hiz.x, p.hiz.z); carpDaire(p.pos.x, p.pos.z, .42, Math.max(1.6, h * 1.45)); if (sahada(p)) { var a = agiz(p); carpDaire(a[0], a[1], .2, Math.max(.9, h * 1.3)); } } });
  kaleci.forEach(function (k) { carpDaire(k.position.x, k.position.z, .34, 4); }); if (tek) carpDaire(fv.x, fv.z, .34, 4.5);
  var mz_ = RD - PR, mx = RW - PR;
  if (Math.abs(pak.z - RZ) > mz_) { pak.z = RZ + sik(pak.z - RZ, -mz_, mz_); pak.vz *= -.88; }
  if (Math.abs(pak.x - RX) > mx && Math.abs(pak.z) > AG - PR * .4) { pak.x = RX + sik(pak.x - RX, -mx, mx); pak.vx *= -.88; }
  if (pak.x > RX + RW + .25) gol(0); else if (pak.x < RX - RW - .25) gol(1);
  var hz_ = hypot(pak.vx, pak.vz); if (hz_ > 13) { pak.vx *= 13 / hz_; pak.vz *= 13 / hz_; }
}

/* ---------- sopalar: sahaya giren herkesin elinde ---------- */
var sopalar = new Map(), seyirci = [], golT = 0, golYazi, golLamba = [], vurSn = 0;
function sopaYap() {
  var g = new T.Group(), sap = new T.Group(); g.add(sap);
  var govde = koy(new T.BoxGeometry(.075, 1.22, .055), mz('#d9a25a', { roughness: .4 }), 0, .55, -.27, 0, sap); govde.rotation.x = .5;
  var tut = koy(new T.BoxGeometry(.095, .3, .075), mz('#2a1840'), 0, 1.0, -.52, 0, sap); tut.rotation.x = .5;
  koy(new T.BoxGeometry(.42, .13, .06), mz('#22222a', { roughness: .35 }), -.15, .07, .03, 0, sap);
  koy(new T.BoxGeometry(.2, .14, .072), mz('#fff8ef'), -.2, .07, .03, 0, sap);
  g.sap = sap; grup.add(g); return g;
}
function sahada(p) { return Math.abs(p.pos.x - RX) < RW + .5 && Math.abs(p.pos.z - RZ) < RD + .5; }
/* sopanın ağzı: oyuncunun sağ önü */
function agiz(p) { var fx = sin(p.yon), fz = cos(p.yon); return [p.pos.x + fx * .85 - fz * .62, p.pos.z + fz * .85 + fx * .62]; }
function salla(id) { var s_ = sopalar.get(id); if (s_) s_.sallaT = .42; }
function sopaAdim(dt, t) {
  L.oyuncular.forEach(function (p, id) {
    var q = sopalar.get(id);
    if (!sahada(p) || p.oturdu != null) { if (q) { grup.remove(q.m); sopalar.delete(id); if (id === L.benId) L.bildir('Sopayı bıraktın'); } return; }
    if (!q) { q = { m: sopaYap(), sallaT: 0 }; sopalar.set(id, q); if (id === L.benId) { L.ses('kon'); L.bildir('Sopa sende! E ya da F ile şut çek'); } }
    var a = agiz(p); q.m.position.set(a[0], p.pos.y, a[1]); q.m.rotation.y = p.yon;
    var w = 0; if (q.sallaT > 0) { q.sallaT -= dt; var u = 1 - q.sallaT / .42; w = u < .35 ? -u / .35 : -1 + (u - .35) / .65 * 2.4; }
    q.m.sap.rotation.x = w < 0 ? w * .9 : -w * .55; q.m.sap.rotation.y = w * .7;
  });
  sopalar.forEach(function (q, id) { if (!L.oyuncular.has(id)) { grup.remove(q.m); sopalar.delete(id); } });
  seyirci.forEach(function (s_, i) { var z = golT > 0 ? Math.abs(sin(t * 9 + i)) * .45 : Math.abs(sin(t * 1.6 + i * 1.9)) * .04; s_.m.position.y = s_.y + z; });
  if (golT > 0) { golT -= dt; golYazi.visible = true; var k = Math.min(1, (2.6 - golT) * 4); golYazi.scale.setScalar(.4 + k * .6 + sin(t * 12) * .04); golYazi.position.y = 2.6 + k * .4; } else golYazi.visible = false;
  golLamba.forEach(function (l, i) { l.m.material.color.setHex(golT > 0 && l.taraf === golTaraf && Math.floor(t * 6) % 2 ? 0xff3020 : 0x551a18); });
}
var golTaraf = 0;
function sahaSus() {
  /* cam korkuluklar ve reklam şeridi */
  var cam = new T.MeshStandardMaterial({ color: C('#cfeeff'), transparent: true, opacity: .16, roughness: .05, depthWrite: false, side: T.DoubleSide });
  var serit = tuval(1024, 64, function (g) { g.fillStyle = '#2a1840'; g.fillRect(0, 0, 1024, 64); g.font = "800 40px 'Baloo 2',sans-serif"; g.textBaseline = 'middle'; ['babavance', 'BUZ HOKEYİ', 'babavance', 'PARTİ KUPASI'].forEach(function (y, i) { g.fillStyle = i % 2 ? '#ffd23f' : '#fff8ef'; g.fillText(y, 24 + i * 256, 34); }); });
  [-1, 1].forEach(function (q) { var z = RZ + q * (RD + .22); koy(new T.PlaneGeometry(RW * 2 + .4, .62), cam, RX, .62, z); koy(new T.PlaneGeometry(RW * 2 + .4, .26), new T.MeshBasicMaterial({ map: serit, side: T.DoubleSide }), RX, .13, z + q * .02); for (var i = 0; i <= 8; i++) kutu(.07, .68, .07, '#dfe6f0', RX - RW + i * RW / 4, .6, z); });
  /* kuzey tribünü ve penguen seyirciler */
  for (var k = 0; k < 2; k++) { kutu(13, .36 + k * .36, .8, k ? '#4f6fa8' : '#5f8f9c', RX, (.36 + k * .36) / 2, -RD - 2.1 - k * .8); for (var i = 0; i < 9; i++) { if (k === 0 && (i === 1 || i === 7)) continue; var p = penguen(['#ff6b57', '#4cc9b0', '#ffd23f', '#b99bff'][(i + k) % 4]); p.scale.setScalar(.72); var y = .36 + k * .36; p.position.set(RX - 5.6 + i * 1.4 + k * .4, y, -RD - 2.1 - k * .8); seyirci.push({ m: p, y: y }); } }
  B.engel.KUT.push([RX - 6.6, RX + 6.6, -RD - 3.35, -RD - 1.7, 1.2]);
  /* ışık direkleri ve gol lambaları */
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (a) { var x = RX + a[0] * (RW + 1.1), z = RZ + a[1] * (RD + 1); sil(.07, .1, 4.2, '#33334a', x, 2.1, z, 8); koy(new T.BoxGeometry(.7, .28, .22), isik('#fff6d8'), x, 4.25, z, Math.atan2(RX - x, RZ - z)); B.engel.DAI.push([x, z, .14, 4]); });
  [[RX - 3.5, -1], [RX + 3.5, 1]].forEach(function (a) { var l = new T.PointLight(0xdff0ff, .55, 12, 1.5); l.position.set(a[0], 3.6, RZ); grup.add(l); var x = RX + a[1] * (RW + .15); var m = koy(new T.SphereGeometry(.17, 14, 10), new T.MeshBasicMaterial({ color: 0x551a18 }), x, 1.52, 0); golLamba.push({ m: m, taraf: a[1] > 0 ? 0 : 1 }); });
  golYazi = koy(new T.PlaneGeometry(2.7, .9), new T.MeshBasicMaterial({ transparent: true, depthTest: false, side: T.DoubleSide, map: tuval(768, 256, function (g) { g.font = "800 190px 'Baloo 2',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 22; g.strokeStyle = '#2a1840'; g.strokeText('GOL!', 384, 140); g.fillStyle = '#ffd23f'; g.fillText('GOL!', 384, 140); }) }), RX, 2.4, RZ); golYazi.rotation.y = -PI / 2; golYazi.visible = false;
}

/* ---------- ateş başı ve sıcak çikolata ---------- */
var AX = 30, AZ = -10.8, atesI;
function dinlenme() {
  var d = koy(new T.CircleGeometry(4.1, 40), mz('#b98a5e'), AX, .008, AZ); d.rotation.x = -PI / 2; var h = koy(new T.RingGeometry(3.4, 3.7, 48), mz('#d96a52'), AX, .012, AZ); h.rotation.x = -PI / 2;
  for (var i = 0; i < 12; i++) top_(.2, '#8d93a6', AX + cos(i * PI / 6) * .8, .1, AZ + sin(i * PI / 6) * .8).scale.y = .7;
  for (i = 0; i < 5; i++) { var o = sil(.09, .1, 1, '#6b4228', AX, .2, AZ, 8); o.rotation.set(PI / 2.4, i * PI * .4, 0, 'YXZ'); }
  for (i = 0; i < 7; i++) { var a = koy(new T.ConeGeometry(.2 - (i % 3) * .04, .75 - (i % 4) * .1, 8), new T.MeshBasicMaterial({ color: C(['#ff5a1f', '#ff9a2a', '#ffd451'][i % 3]), transparent: true, opacity: .85, depthWrite: false, blending: T.AdditiveBlending }), AX + cos(i * 2.4) * .18 * (i % 3), .55, AZ + sin(i * 2.4) * .18 * (i % 3)); alev.push(a); }
  atesI = new T.PointLight(0xff8a3a, 1.6, 9, 1.6); atesI.position.set(AX, 1.2, AZ); grup.add(atesI); B.engel.DAI.push([AX, AZ, .9, 2]);
  /* altı koltuk: oturulabilir */
  var R = ['#c8584a', '#4f8f9c', '#d9a25a', '#7c5f9e', '#5f8f5a', '#4f6fa8'];
  [0, 1, 2, 3, 4, 5].forEach(function (i) {
    var ac = -PI / 2 + PI / 3 * i + PI / 6, x = AX + cos(ac) * 2.5, z = AZ + sin(ac) * 2.5, yon = Math.atan2(AX - x, AZ - z), g = new T.Group(); g.position.set(x, .03, z); g.rotation.y = yon;
    kutu(1, .26, .8, R[i], 0, .22, 0, 0, g); var min = kutu(.8, .14, .66, '#fff1d8', 0, .42, .03, 0, g); var s = kutu(1, .72, .22, R[i], 0, .68, -.38, 0, g); s.rotation.x = -.1; [-.52, .52].forEach(function (k) { kutu(.18, .34, .82, R[i], k, .48, 0, 0, g); var b = sil(.11, .11, .82, R[i], k, .66, 0, 10, g); b.rotation.x = PI / 2; }); [-.4, .4].forEach(function (k) { [-.3, .3].forEach(function (j) { sil(.04, .03, .12, '#4a3020', k, .05, j, 8, g); }); });
    grup.add(g); var idx = L.sandalye.push({ m: g, x: x, z: z, yon: yon, kim: null }) - 1, san = L.sandalye[idx];
    B.engel.DAI.push([x - sin(yon) * .42, z - cos(yon) * .42, .3, 1.1]);
    L.nokta({ pos: [x + sin(yon) * .6, 0, z + cos(yon) * .6], r: .85, etiket: 'Otur', ikon: '🛋️', kosul: function () { return !san.kim; }, ac: function () { if (L.otur(idx)) { L.ses('kon'); L.bildir('Kalkmak için yürü'); } } });
  });
  tabela('Ateş Başı', 26.3, -7.6, 0, '#b4483a');
  /* sıcak çikolata arabası */
  var x = 36.2, z = -10.4; kutu(2.2, .9, .9, '#8a5a3a', x, .55, z); kutu(2.4, .1, 1.1, '#fff1d8', x, 1.05, z); [-1.05, 1.05].forEach(function (k) { sil(.05, .05, 1.5, '#6b4a32', x + k, 1.8, z - .4, 8); var t = koy(new T.TorusGeometry(.3, .07, 8, 20), mz('#33334a'), x + k * .8, .3, z + .5); });
  for (i = 0; i < 8; i++) kutu(.31, .08, 1.3, i % 2 ? '#fff8ef' : '#e2473a', x - 1.09 + i * .31, 2.6, z - .1).rotation.x = .16; [-.6, -.15, .3].forEach(function (k) { sil(.11, .09, .22, '#e2473a', x + k, 1.21, z + .1, 14); top_(.1, '#6b3f26', x + k, 1.31, z + .1).scale.y = .3; }); sil(.22, .22, .5, '#c8ccd8', x + .8, 1.35, z, 18);
  B.engel.KUT.push([x - 1.15, x + 1.15, z - .5, z + .55, 1.1]);
  var sn = 0; L.nokta({ pos: [x, 0, z + 1.3], r: 1.3, etiket: 'Sıcak çikolata al', ikon: '☕', ac: function () { if (performance.now() - sn < 2500) return; sn = performance.now(); if (B.ucur) B.ucur(L.benId, '☕'); L.ses('kon'); L.bildir('Ohh, içim ısındı'); } });
}

/* ---------- kartopu ---------- */
var KZ = 10.8, cephane = 0, topDg = null, atSn = 0;
function kartopuAlani() {
  [[26, KZ], [34, KZ]].forEach(function (p) { for (var i = 0; i < 9; i++) top_(.24, '#f4f8ff', p[0] + (i % 4) * .34 - .5 + (i > 6 ? .2 : 0), .18 + Math.floor(i / 4) * .3, p[1] + ((i % 3) - 1) * .18);
    L.nokta({ pos: [p[0], 0, p[1]], r: 1.4, etiket: 'Kartopu al', ikon: '❄️', ac: function () { cephane = 6; L.ses('kon'); L.bildir('6 kartopu aldın. F ile ya da düğmeyle at'); dugmeYenile(); } }); });
  [[29, 12.6], [31.5, 8.9], [37.5, 11.8], [23.8, 12.2]].forEach(function (p) { kutu(1.7, .75, .42, '#e6eefc', p[0], .375, p[1], .3); kutu(1.75, .1, .48, '#ffffff', p[0], .8, p[1], .3); B.engel.KUT.push([p[0] - .85, p[0] + .85, p[1] - .4, p[1] + .4, .85]); });
  /* hedef kardan adamlar */
  [[28, 14], [32, 14.3], [36, 14]].forEach(function (p) { var g = new T.Group(); g.position.set(p[0], 0, p[1]); top_(.45, '#f4f8ff', 0, .4, 0, g); top_(.3, '#f4f8ff', 0, 1, 0, g); top_(.22, '#f4f8ff', 0, 1.42, 0, g); [-.08, .08].forEach(function (k) { top_(.03, '#22222a', k, 1.47, -.2, g); }); var b = koy(new T.ConeGeometry(.05, .25, 8), mz('#ff8a2a'), 0, 1.4, -.32, 0, g); b.rotation.x = -PI / 2; sil(.2, .2, .22, '#2a1840', 0, 1.7, 0, 16, g); sil(.3, .3, .04, '#2a1840', 0, 1.6, 0, 16, g); grup.add(g); hedef.push({ g: g, t: 0 }); });
  tabela('Kartopu', 23.2, 9.4, -PI / 2, '#3fae8a');
  document.addEventListener('keydown', function (e) { if (e.code === 'KeyF' && !e.repeat && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) { var b = ben(); if (b && sahada(b)) vur(); else at(); } });
}
function dugmeYenile() {
  if (!topDg) { topDg = document.createElement('button'); topDg.type = 'button'; topDg.style.cssText = 'position:fixed;right:24px;bottom:130px;z-index:20;pointer-events:auto;border:4px solid #2a1840;border-radius:99px;background:#fff4da;color:#2a1840;font:800 20px "Baloo 2",sans-serif;padding:12px 22px;box-shadow:0 6px 0 #2a1840;cursor:pointer'; topDg.onclick = function () { at(); topDg.blur(); }; L.katman.appendChild(topDg); }
  topDg.hidden = !cephane; topDg.textContent = '❄️ At (F) · ' + cephane;
}
function at() {
  var b = ben(), n = performance.now(); if (!b || !cephane || n - atSn < 350 || b.oturdu != null) return; atSn = n; cephane--; dugmeYenile();
  var a = [+b.pos.x.toFixed(2), +(b.pos.y + 1.15).toFixed(2), +b.pos.z.toFixed(2), +b.yon.toFixed(3)]; topAt(a, L.benId); L.yolla({ k: a }); L.ses('zipla'); b.oyna && b.oyna('it', { tek: true });
}
function topAt(a, kim) { var m = top_(.16, '#ffffff', a[0] + sin(a[3]) * .5, a[1], a[2] + cos(a[3]) * .5); atis.push({ m: m, v: [sin(a[3]) * 13, 1.6, cos(a[3]) * 13], kim: kim, t: 2 }); }
function patla(p) { for (var i = 0; i < 10; i++) { var m = koy(new T.SphereGeometry(.05, 6, 4), isik('#eef4ff'), p.x, p.y, p.z); kar_.push({ m: m, v: [(Math.random() - .5) * 3, Math.random() * 3, (Math.random() - .5) * 3], t: .6 }); } }
function topAdim(dt) {
  for (var i = atis.length - 1; i >= 0; i--) {
    var q = atis[i], p = q.m.position; q.t -= dt; q.v[1] -= 9 * dt; p.x += q.v[0] * dt; p.y += q.v[1] * dt; p.z += q.v[2] * dt; var vurdu = q.t <= 0 || p.y < .1;
    var b = ben(); if (!vurdu && b && q.kim !== L.benId && hypot(p.x - b.pos.x, p.z - b.pos.z) < .55 && p.y - b.pos.y < 1.9 && p.y > b.pos.y) { vurdu = true; B.savur(L.benId, q.v[0] * .18, q.v[2] * .18); L.bildir('Kartopu yedin!'); }
    if (!vurdu) L.oyuncular.forEach(function (o) { if (o.id !== q.kim && o.id !== L.benId && hypot(p.x - o.pos.x, p.z - o.pos.z) < .55 && p.y - o.pos.y < 1.9 && p.y > o.pos.y) vurdu = true; });
    if (!vurdu) hedef.forEach(function (h) { if (!vurdu && h.t <= 0 && hypot(p.x - h.g.position.x, p.z - h.g.position.z) < .5 && p.y < 1.8) { vurdu = true; h.t = 3; if (q.kim === L.benId) { L.bildir('Tam isabet!', 'altin'); L.ses('trambolin'); } } });
    if (vurdu) { patla(p); grup.remove(q.m); q.m.geometry.dispose(); atis.splice(i, 1); }
  }
  hedef.forEach(function (h) { if (h.t > 0) h.t -= dt; h.g.rotation.x += ((h.t > 0 ? 1.45 : 0) - h.g.rotation.x) * Math.min(1, dt * 9); });
}

B.eklenti({
  ad: 'bahce',
  kur: function (l) {
    L = l; grup = new T.Group(); L.sahne.add(grup);
    alan(); pist(); dinlenme(); kartopuAlani();
    [[27, 0], [37, 0]].forEach(function (p) { var i = new T.PointLight(0xbfe0ff, .55, 14, 1.5); i.position.set(p[0], 4.2, p[1]); grup.add(i); });
    gecitAc(L.sahne);
  },
  kare: function (dt, t) {
    var b = ben(); if (!b) return;
    if (L.host()) {
      hokeyAdim(dt);
      if ((gonder -= dt) <= 0) { var yakin = false; L.oyuncular.forEach(function (p) { if (p.id !== L.benId && p.pos.x > 9) yakin = true; }); gonder = yakin ? .1 : .5; L.yolla({ p: [pak.x, pak.z, pak.vx, pak.vz].map(function (v) { return +v.toFixed(2); }), s: skor, k: [kaleci[0].position.z, kaleci[1].position.z, forvet.position.x, forvet.position.z].map(function (v) { return +v.toFixed(2); }), f: forvet.visible ? 1 : 0 }); }
    } else { pak.x += pak.vx * dt; pak.z += pak.vz * dt; if (son.p) { pak.x += (son.p[0] + son.p[2] * .08 - pak.x) * Math.min(1, dt * 8); pak.z += (son.p[1] + son.p[3] * .08 - pak.z) * Math.min(1, dt * 8); } }
    pakM.position.set(pak.x, 0, pak.z); pakM.rotation.y += dt * hypot(pak.vx, pak.vz); pakNokta[0] = pak.x; pakNokta[2] = pak.z;
    kaleci.forEach(function (k, i) { k.rotation.z = sin(t * 3 + i * 2) * .05; });
    alev.forEach(function (a, i) { a.scale.set(1 + sin(t * 9 + i) * .15, 1 + sin(t * 13 + i * 2) * .3, 1 + sin(t * 11 + i) * .15); a.position.y = .45 + sin(t * 7 + i) * .06; }); atesI.intensity = 1.5 + sin(t * 17) * .2 + sin(t * 29) * .12;
    sopaAdim(dt, t);
    topAdim(dt);
    for (var i = kar_.length - 1; i >= 0; i--) { var q = kar_[i]; q.t -= dt; q.v[1] -= 7 * dt; q.m.position.x += q.v[0] * dt; q.m.position.y = Math.max(.02, q.m.position.y + q.v[1] * dt); q.m.position.z += q.v[2] * dt; q.m.rotation.x += dt * 6; if (q.t <= 0) { grup.remove(q.m); q.m.geometry.dispose(); kar_.splice(i, 1); } }
    if (topDg) topDg.hidden = !cephane || !!L.durdur;
  },
  mesaj: function (kim, m) {
    if (!m) return;
    if (m.v && L.host()) vurUygula(L.oyuncular.get(kim), +m.v[0] || 0, +m.v[1] || 0);
    if (m.sw) salla(kim);
    if (m.k && m.k.length === 4) topAt(m.k.map(Number), kim);
    if (L.host()) return;
    if (m.p) { son = m; pak.vx = m.p[2]; pak.vz = m.p[3]; if (hypot(m.p[0] - pak.x, m.p[1] - pak.z) > 2) { pak.x = m.p[0]; pak.z = m.p[1]; } kaleci[0].position.z = m.k[0]; kaleci[1].position.z = m.k[1]; forvet.position.set(m.k[2], 0, m.k[3]); forvet.visible = !!m.f; if (m.s[0] !== skor[0] || m.s[1] !== skor[1]) { skor = [m.s[0], m.s[1]]; skorCiz(); } }
    if (m.g) golGoster(m.g[0], !!m.g[3], [m.g[1], m.g[2]]);
  }
});
window.BVBahce = { vur: vur, sopa: sopalar, pak: pak, skor: function () { return skor; }, at: at, cephane: function (n) { cephane = n; dugmeYenile(); } };
})();
