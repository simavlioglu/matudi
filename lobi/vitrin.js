/* Salonun ortasında asılı büyük oyun ekranı + soldaki "Şimdi oyna" kartı. İkisi aynı sırayla döner. */
(function () {
'use strict';
var B = window.BVLobi, U = window.BVUygulama; if (!B || !U || !window.THREE) return;
var T = THREE, doc = document;
var L_ = [
  { h: 'parti.html', ust: 'BU AKŞAM', ad: 'Parti Kupası', alt: 'Yedi mini oyun, tek kupa', em: '🏆', a: '#ffb52e', b: '#ff5d73' },
  { h: 'parti.html?oyun=parkur', ust: 'YENİ PARKURLAR', ad: 'Islak Parkur', alt: 'Her yarışta başka engeller', em: '🌊', a: '#38c6ff', b: '#6a5cff' },
  { h: 'kadro.html', ust: 'MASA SENDE', ad: 'Transfer Gecesi', alt: 'Kadronu kur, maçı izle', em: '⚽', a: '#3fd6a8', b: '#1f7a8c' },
  { h: 'saklan.html', ust: 'SESSİZ OL', ad: 'Saklambaç', alt: 'Bir ebe, herkes saklanıyor', em: '🙈', a: '#b46bff', b: '#4b2aa8' },
  { h: 'sezon', ust: 'ÜCRETSİZ', ad: 'Sezon Bileti', alt: 'Oyna, XP topla, ödülü kap', em: '🎁', a: '#ffd23f', b: '#ff8a3d' }
];
var no = 0, c = doc.createElement('canvas'), x, tx, ekran, kart, sonCiz = 0;
c.width = 1024; c.height = 576; x = c.getContext('2d');
function yuv(a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function ciz(t) {
  var o = L_[no], g = x.createLinearGradient(0, 0, 1024, 576); g.addColorStop(0, o.a); g.addColorStop(1, o.b); x.fillStyle = g; x.fillRect(0, 0, 1024, 576);
  x.save(); x.translate(780, 270); x.rotate(t * .12); x.fillStyle = 'rgba(255,255,255,.10)'; for (var i = 0; i < 16; i++) { x.rotate(Math.PI / 8); x.beginPath(); x.moveTo(0, 0); x.lineTo(700, -70); x.lineTo(700, 70); x.fill(); } x.restore();
  x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillStyle = '#2a1840'; yuv(56, 52, x.measureText(o.ust).width * 3.4 + 60, 64, 32); x.font = "800 34px 'Baloo 2',sans-serif"; var gw = x.measureText(o.ust).width; yuv(56, 52, gw + 56, 62, 31); x.fill(); x.fillStyle = '#ffd23f'; x.fillText(o.ust, 84, 95);
  x.fillStyle = '#fff'; x.shadowColor = 'rgba(30,10,50,.45)'; x.shadowOffsetY = 7; var p = o.ad.length > 12 ? 92 : 112; x.font = "800 " + p + "px 'Baloo 2',sans-serif"; x.fillText(o.ad, 56, 270, 690); x.font = "800 44px 'Nunito',sans-serif"; x.fillText(o.alt, 60, 350, 660);
  x.textAlign = 'center'; x.font = '200px sans-serif'; x.fillText(o.em, 850, 310 + Math.sin(t * 2.2) * 16); x.shadowColor = 'transparent'; x.shadowOffsetY = 0;
  var n = U.uye.size || 1; x.textAlign = 'left'; x.fillStyle = 'rgba(30,12,55,.55)'; yuv(40, 440, 944, 100, 36); x.fill(); x.fillStyle = '#fff'; x.font = "800 40px 'Baloo 2',sans-serif"; x.fillText(n > 1 ? 'Odada ' + n + ' kişi' : 'Arkadaşını çağır', 76, 504);
  var s = 1 + Math.sin(t * 5) * .035; x.save(); x.translate(815, 490); x.scale(s, s); x.fillStyle = '#ffd23f'; yuv(-140, -38, 280, 76, 38); x.fill(); x.fillStyle = '#2a1840'; x.textAlign = 'center'; x.fillText('▶ OYNA', 0, 14); x.restore();
  for (i = 0; i < L_.length; i++) { x.fillStyle = i === no ? '#fff' : 'rgba(255,255,255,.4)'; x.beginPath(); x.arc(512 - (L_.length - 1) * 16 + i * 32, 418, i === no ? 10 : 7, 0, 7); x.fill(); }
  tx.needsUpdate = true;
}
function ac() {
  var o = L_[no];
  if (o.h === 'sezon') { if (window.BVMarket) BVMarket.ac('sezon'); return; }
  if (!U.bagli || U.uye.size < 2) U.basla(o.h); else U.oyunAc();
}
B.eklenti({
  ad: 'vitrin',
  kur: function (L) {
    tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; tx.anisotropy = 8;
    ekran = new T.Group(); ekran.position.set(0, 3.3, 0);
    var cer = new T.MeshStandardMaterial({ color: new T.Color('#2a1840').convertSRGBToLinear(), roughness: .5 }), on = new T.MeshBasicMaterial({ map: tx });
    ekran.add(new T.Mesh(new T.BoxGeometry(2.72, 1.6, .12), cer));
    [1, -1].forEach(function (q) { var m = new T.Mesh(new T.PlaneGeometry(2.56, 1.44), on); m.position.z = q * .065; if (q < 0) m.rotation.y = Math.PI; ekran.add(m); });
    var amp = new T.SphereGeometry(.05, 8, 6), R = ['#ff6b57', '#ffd451', '#4cc9b0', '#7fb8ff'].map(function (k) { return new T.MeshBasicMaterial({ color: new T.Color(k).convertSRGBToLinear() }); });
    for (var i = 0; i < 15; i++) [-.84, .84].forEach(function (y) { var a = new T.Mesh(amp, R[(i + (y > 0 ? 0 : 2)) % 4]); a.position.set(-1.33 + i * .19, y, 0); ekran.add(a); });
    [-1.1, 1.1].forEach(function (k) { var ip = new T.Mesh(new T.CylinderGeometry(.015, .015, 2.6, 6), cer); ip.position.set(k, 2.1, 0); ekran.add(ip); });
    L.sahne.add(ekran); ciz(0);
    kart = doc.createElement('button'); kart.type = 'button'; kart.id = 'simdiDg';
    kart.onclick = function () { kart.blur(); ac(); };
    (doc.getElementById('hud') || doc.body).appendChild(kart); kartYaz();
  },
  kare: function (dt, t) {
    ekran.rotation.y += dt * .22;
    var n = Math.floor(t / 5) % L_.length; if (n !== no) { no = n; kartYaz(); }
    if (t - sonCiz > .08) { sonCiz = t; ciz(t); }
  }
});
function kartYaz() {
  if (!kart) return; var o = L_[no];
  kart.style.setProperty('--a', o.a); kart.style.setProperty('--b', o.b);
  kart.innerHTML = '<i></i><span><small></small><b></b></span><em>▶</em>';
  kart.querySelector('i').textContent = o.em; kart.querySelector('small').textContent = o.ust; kart.querySelector('b').textContent = o.ad;
}
})();
