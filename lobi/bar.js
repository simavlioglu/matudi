/* BAR ve dinlenme köşeleri: tek salonun sakin tarafı. İçki al, masaya ya da koltuğa otur; üç bardaktan sonra hafif çakırkeyif. */
(function () {
'use strict';
var B = window.BVLobi, T = window.THREE; if (!B || !B.eklenti) return;
var L, grup, MZ = {}, elde = new Map(), sayac = 0, sarhos = 0, PI = Math.PI, sin = Math.sin, cos = Math.cos;
function C(c) { return new T.Color(c).convertSRGBToLinear(); }
function mz(c, o) { var k = c + JSON.stringify(o || 0); return MZ[k] || (MZ[k] = new T.MeshStandardMaterial(Object.assign({ color: C(c), roughness: .6 }, o || {}))); }
function koy(geo, mat, x, y, z, ry, ust) { var q = new T.Mesh(geo, mat); q.position.set(x, y, z); q.rotation.y = ry || 0; (ust || grup).add(q); return q; }
function kutu(w, h, d, c, x, y, z, ry, ust) { return koy(new T.BoxGeometry(w, h, d), mz(c), x, y, z, ry, ust); }
function sil(a, b, h, c, x, y, z, ust, o) { return koy(new T.CylinderGeometry(a, b, h, 18), mz(c, o), x, y, z, 0, ust); }
var AHSAP = '#4a2f20', PIRINC = '#b08a4a', YESIL = '#2f8a45', DERI = '#4a1650';
var ICKI = [['bira', '🍺', 'Bira', '#e0a32e'], ['kokteyl', '🍹', 'Kokteyl', '#d9546a'], ['sarap', '🍷', 'Şarap', '#7a1f3a'], ['ayran', '🥛', 'Ayran', '#f2eee2']];
function bardak(tur) {
  var g = new T.Group(), c = ICKI[tur][3], cam = mz('#dfeef2', { transparent: true, opacity: .32, roughness: .08, depthWrite: false });
  if (tur === 2 || tur === 1) { sil(.07, .07, .012, '#cfdde0', 0, 0, 0, g); sil(.009, .009, .12, '#cfdde0', 0, .065, 0, g); sil(tur === 1 ? .1 : .075, .02, .1, c, 0, .17, 0, g, { roughness: .2 }); koy(new T.CylinderGeometry(tur === 1 ? .11 : .082, .024, .13, 18, 1, true), cam, 0, .185, 0, 0, g); if (tur === 1) sil(.006, .006, .2, '#4f9a86', .04, .24, 0, g).rotation.z = -.35; }
  else { sil(.07, .062, .16, c, 0, .09, 0, g, { roughness: .25 }); koy(new T.CylinderGeometry(.078, .07, .2, 18, 1, true), cam, 0, .11, 0, 0, g); if (tur === 0) { sil(.076, .076, .035, '#fff8e6', 0, .19, 0, g); var s = koy(new T.TorusGeometry(.05, .012, 8, 16, PI), mz('#cfdde0'), .075, .1, 0, 0, g); s.rotation.z = -PI / 2; } }
  return g;
}
function al(id, tur) {
  var e = elde.get(id); if (e) grup.parent.remove(e.g);
  if (tur < 0) { elde.delete(id); return; }
  var g = bardak(tur); g.scale.setScalar(1.25); grup.parent.add(g); elde.set(id, { g: g, t: 45, yud: 3, tur: tur });
}
function iste(tur) {
  al(L.benId, tur); L.yolla({ ic: tur }); L.ses('kon', .6);
  if (tur === 3) { sayac = 0; sarhos = 0; L.bildir('Ayran iyi geldi, kafa açıldı'); return; }
  if (++sayac >= 3) { sarhos = 25; L.bildir('Çakırkeyif oldun. Ayran iç, açıl'); } else L.bildir(ICKI[tur][2] + ' geldi. Şerefe!');
}
function otur(x, z, yon, m) {
  var i = L.sandalye.push({ m: m, x: x, z: z, yon: yon, kim: null }) - 1, s = L.sandalye[i];
  L.nokta({ pos: [x + sin(yon) * .55, 0, z + cos(yon) * .55], r: .7, etiket: 'Otur', ikon: '🛋️', kosul: function () { return !s.kim; }, ac: function () { if (L.otur(i)) L.bildir('Kalkmak için yürü'); } });
}
function sandalye(x, z, yon, renk, genis) {
  var g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = yon;
  kutu(genis || .7, .22, .66, renk, 0, .34, 0, 0, g); kutu(genis || .7, .66, .16, renk, 0, .72, -.32, 0, g);
  [-1, 1].forEach(function (q) { kutu(.13, .2, .66, renk, q * ((genis || .7) / 2 + .05), .52, 0, 0, g); [-.24, .24].forEach(function (k) { sil(.035, .025, .24, AHSAP, q * ((genis || .7) / 2 - .08), .12, k, g); }); });
  grup.add(g); return g;
}
function masa(x, z, r, h) { sil(r, r, .06, AHSAP, x, h, z); sil(r + .02, r + .02, .02, PIRINC, x, h - .035, z); sil(.05, .07, h, '#2c2622', x, h / 2, z); sil(r * .55, r * .6, .04, '#2c2622', x, .02, z); B.engel.DAI.push([x, z, r * .8, h]); }
function mum(x, y, z) { sil(.04, .045, .09, '#f2eee2', x, y + .045, z); koy(new T.SphereGeometry(.028, 8, 6), new T.MeshBasicMaterial({ color: C('#ffcf7a') }), x, y + .12, z).scale.y = 1.6; }
function halka(x, z, r, c) { var h = koy(new T.CircleGeometry(r, 48), mz(c, { roughness: .95 }), x, .013, z); h.rotation.x = -PI / 2; [[r - .5, r - .25, '#b9c77e'], [r - .14, r - .04, '#d9d2a8']].forEach(function (q) { var k = koy(new T.RingGeometry(q[0], q[1], 48), mz(q[2]), x, .017, z); k.rotation.x = -PI / 2; }); }
function lamba(x, z, y) { sil(.008, .008, 4.2 - y, '#222', x, (4.2 + y) / 2, z); koy(new T.ConeGeometry(.3, .24, 20, 1, true), mz(YESIL, { side: T.DoubleSide }), x, y, z); koy(new T.SphereGeometry(.09, 12, 8), new T.MeshBasicMaterial({ color: C('#ffdca0') }), x, y - .09, z); }
function bar() {
  var x = 11.6, z0 = 11.6, z1 = 18.4, zm = (z0 + z1) / 2, boy = z1 - z0;
  kutu(.6, 1.02, boy, AHSAP, x, .51, zm); kutu(.86, .07, boy + .2, '#2c2622', x - .04, 1.06, zm); kutu(.04, .04, boy, PIRINC, x - .34, .22, zm);
  for (var i = 0; i < 9; i++) kutu(.03, .72, .06, PIRINC, x - .31, .54, z0 + .35 + i * (boy - .7) / 8);
  kutu(.3, 2.9, boy + .4, '#2c2622', 13.8, 1.45, zm); [1.25, 1.85, 2.45].forEach(function (y, k) { kutu(.36, .04, boy, PIRINC, 13.55, y, zm); for (var j = 0; j < 17; j++) { var c = ['#3d7a52', '#8a4b22', '#b8862e', '#5f86b0', '#7a1f3a'][(j * 3 + k) % 5], zz = z0 + .25 + j * (boy - .5) / 16; sil(.075, .075, .28, c, 13.5, y + .16, zz, null, { roughness: .2 }); sil(.025, .03, .13, c, 13.5, y + .36, zz, null, { roughness: .2 }); } });
  var t = document.createElement('canvas'); t.width = 512; t.height = 128; var g = t.getContext('2d'); g.fillStyle = '#ffd79a'; g.shadowColor = '#ff9f43'; g.shadowBlur = 22; g.font = "800 84px 'Baloo 2',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BAR', 256, 68); var tx = new T.CanvasTexture(t); tx.encoding = T.sRGBEncoding;
  koy(new T.PlaneGeometry(2.4, .6), new T.MeshBasicMaterial({ map: tx, transparent: true }), 13.6, 3.25, zm, -PI / 2);
  [12.6, 15, 17.4].forEach(function (z) { lamba(x, z, 2.35); }); mum(x - .2, 1.1, 13.2); mum(x - .2, 1.1, 16.8);
  for (i = 0; i < 4; i++) { var bz = 12.5 + i * 1.65, s = new T.Group(); s.position.set(10.55, 0, bz); sil(.27, .27, .1, DERI, 0, .5, 0, s); sil(.045, .06, .46, PIRINC, 0, .24, 0, s); sil(.25, .28, .04, '#2c2622', 0, .02, 0, s); grup.add(s); otur(10.55, bz, PI / 2, s); }
  B.engel.KUT.push([x - .5, 14, z0 - .2, z1 + .2, 1.1]);
  ICKI.forEach(function (c, k) { L.nokta({ pos: [10.9, 0, 12.2 + k * 1.9], r: .75, etiket: c[2] + ' al', ikon: c[1], ac: function () { iste(k); } }); var b = bardak(k); b.position.set(x - .1, 1.1, 12.2 + k * 1.9); grup.add(b); });
}
/* ALTI PATLAR tezgâhı: nişangâh şişelerin üstünde gezer, E ile ateş; altı mantarın var */
var AP = { x: 13.1, z: 9.3, at: null }, sise = [], nisan, tabela, tg, silah, mantarlar = [];
function tabelaYaz(y) { var g = tabela.g; g.fillStyle = '#2c2622'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#b08a4a'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 118); g.fillStyle = '#ffd79a'; g.font = "800 56px 'Baloo 2',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(y, 256, 68, 480); tabela.needsUpdate = true; }
function altiPatlar() {
  var x = AP.x, z = AP.z;
  kutu(.5, 1, 2.9, AHSAP, x, .5, z); kutu(.62, .06, 3, PIRINC, x, 1.03, z); kutu(.16, 2.5, 3.2, '#2c2622', 13.85, 1.25, z);
  for (var i = 0; i < 6; i++) { var g = new T.Group(); g.position.set(x, 1.06, z - 1.2 + i * .48); var c = ['#3d7a52', '#8a4b22', '#5f86b0'][i % 3]; sil(.11, .11, .32, c, 0, .16, 0, g, { roughness: .15 }); sil(.035, .06, .18, c, 0, .41, 0, g, { roughness: .15 }); grup.add(g); sise.push({ g: g, z: z - 1.2 + i * .48, dus: 0 }); }
  nisan = koy(new T.TorusGeometry(.13, .022, 8, 24), new T.MeshBasicMaterial({ color: C('#ff5a4a') }), x - .3, 1.3, z, PI / 2); nisan.visible = false;
  var cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; tabela = new T.CanvasTexture(cv); tabela.encoding = T.sRGBEncoding; tabela.g = cv.getContext('2d'); koy(new T.PlaneGeometry(2.4, .6), new T.MeshBasicMaterial({ map: tabela }), 13.75, 1.85, z, -PI / 2); tabelaYaz('ALTI PATLAR');
  silah = new T.Group(); sil(.035, .035, .32, '#9aa3ad', 0, .04, .18, silah).rotation.x = PI / 2; sil(.07, .07, .11, '#9aa3ad', 0, .02, 0, silah).rotation.x = PI / 2; kutu(.06, .18, .08, '#7a4528', 0, -.09, -.08, 0, silah).rotation.x = .45; silah.visible = false; grup.add(silah);
  B.engel.KUT.push([x - .35, 14, z - 1.6, z + 1.6, 1.1]); lamba(12.4, z, 2.7); halka(10.9, z, 1.1, '#3f7a3c');
  L.nokta({ pos: [11.2, 0, z], r: 1.3, etiket: 'Altı Patlar', ikon: '🤠', kosul: function () { return !AP.at; }, ac: function () { AP.at = { kalan: 6, vur: 0, bek: .5, t: 0 }; sise.forEach(function (s) { s.dus = 0; s.g.rotation.x = 0; s.g.position.y = 1.06; }); tabelaYaz('E: ateş · 6 mantar'); L.ses('kon'); } });
}
function atesEt() {
  var a = AP.at; if (!a || a.bek > 0) return; a.bek = .45; a.kalan--; L.ses('zipla', .9);
  var i = sise.findIndex(function (s) { return !s.dus && Math.abs(s.z - nisan.position.z) < .15; });
  var m = koy(new T.SphereGeometry(.06, 8, 6), mz('#c9935a'), 11.6, 1.3, nisan.position.z); mantarlar.push({ m: m, hedef: i < 0 ? 13.75 : AP.x - .1, i: i });
  if (i >= 0) a.vur++;
  tabelaYaz(a.vur + ' isabet · ' + a.kalan + ' mantar');
  if (!a.kalan) { var v = a.vur; setTimeout(function () { AP.at = null; tabelaYaz(v === 6 ? 'ALTIDA ALTI!' : v + ' / 6'); L.yolla({ ap: v }); if (v >= 4 && L.odul) L.odul(v === 6 ? 6 : 2, 'Altı Patlar'); }, 500); }
}
addEventListener('keydown', function (e) { if (AP.at && (e.code === 'KeyE' || e.code === 'Space') && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) atesEt(); } }, true);
function patlarAdim(dt) {
  var a = AP.at, b = L.oyuncular.get(L.benId);
  if (a && b && Math.hypot(b.pos.x - 11.2, b.pos.z - AP.z) > 2) { AP.at = a = null; tabelaYaz('ALTI PATLAR'); }
  nisan.visible = !!a; silah.visible = !!a;
  if (a) { a.bek -= dt; a.t += dt; nisan.position.z = AP.z + sin(a.t * (1.7 + (6 - a.kalan) * .18)) * 1.4; silah.position.set(b.pos.x + .35, b.pos.y + .95, b.pos.z + (nisan.position.z - b.pos.z) * .12); silah.rotation.y = Math.atan2(AP.x - silah.position.x, nisan.position.z - silah.position.z); b.yon = PI / 2; }
  for (var k = mantarlar.length - 1; k >= 0; k--) { var q = mantarlar[k]; q.m.position.x += dt * 9; if (q.m.position.x >= q.hedef) { grup.remove(q.m); if (q.i >= 0) { sise[q.i].dus = .01; L.ses('top'); } mantarlar.splice(k, 1); } }
  sise.forEach(function (s) { if (s.dus && s.dus < 1) { s.dus = Math.min(1, s.dus + dt * 2.5); s.g.rotation.x = s.dus * 1.6; s.g.position.y = 1.06 - s.dus * s.dus * .5; } });
}
function kose(cx, cz) {
  halka(cx, cz, 2.5, '#3f7a3c'); masa(cx, cz, .65, .52); mum(cx, .55, cz);
  [[0, -1.6, 0, 1.5], [0, 1.6, PI, 1.5], [-1.75, 0, PI / 2, .7], [1.75, 0, -PI / 2, .7]].forEach(function (p, i) { var x = cx + p[0], z = cz + p[1], g = sandalye(x, z, p[2], i < 2 ? YESIL : DERI, p[3]); otur(x, z, p[2], g); });
  lamba(cx, cz, 2.6);
}
function yuvarlak(x, z) {
  halka(x, z, 1.5, '#3f7a3c'); masa(x, z, .6, .72); mum(x, .75, z); lamba(x, z, 2.5);
  [0, 2.09, 4.19].forEach(function (a) { var sx = x + sin(a) * 1.1, sz = z + cos(a) * 1.1, g = sandalye(sx, sz, a + PI, DERI, .56); otur(sx, sz, a + PI, g); });
}
B.eklenti({
  ad: 'bar',
  kur: function (l) { L = l; grup = new T.Group(); L.sahne.add(grup); bar(); altiPatlar(); kose(-9.4, 24.4); kose(9.4, 24.4); yuvarlak(-4.2, 9.6); yuvarlak(2.6, 10.2); },
  mesaj: function (kim, m) { if (!m) return; if (m.ic != null && ICKI[m.ic]) al(kim, m.ic | 0); if (m.ap != null) { var p = L.oyuncular.get(kim); tabelaYaz((p && p.ad ? p.ad + ': ' : '') + (m.ap | 0) + ' / 6'); } },
  kare: function (dt, t) {
    patlarAdim(dt);
    elde.forEach(function (e, id) {
      var p = L.oyuncular.get(id); e.t -= dt; if (!p || e.t <= 0) return al(id, -1);
      e.yud -= dt; var ic = e.yud < 0 ? sin(Math.min(1, -e.yud / 1.4) * PI) : 0; if (e.yud < -1.4) e.yud = 4 + Math.random() * 3;
      var y = p.yon, yan = .42 - ic * .34, on = .3 - ic * .02, h = (p.oturdu != null ? .74 : .82) + ic * .5;
      e.g.position.set(p.pos.x + sin(y) * on + cos(y) * yan, p.pos.y + h, p.pos.z + cos(y) * on - sin(y) * yan); e.g.rotation.set(0, y, 0); e.g.rotateX(-ic * .9);
    });
    if (sarhos > 0) { sarhos -= dt; var b = L.oyuncular.get(L.benId); if (b && b.oturdu == null) { var k = Math.min(1, sarhos / 8) * dt; b.hiz.x += sin(t * 1.9) * 3.2 * k; b.hiz.z += cos(t * 1.4) * 3.2 * k; if (Math.random() < dt * .25 && B.ucur) B.ucur(L.benId, '🥴'); } if (sarhos <= 0) sayac = 0; }
  }
});
window.BVBar = { iste: iste, ates: atesEt, patlar: function () { return AP; } };
})();
