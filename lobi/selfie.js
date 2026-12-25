/* TELEFON ve SELFIE: P tuşu ya da 📱 düğmesi. Karakter telefonu kaldırır (herkes görür), geri sayım, flaş, kare ekrana düşer. */
(function () {
'use strict';
var B = window.BVLobi; if (!B || !window.THREE) return;
var T = THREE, L, acik = new Map(), doc = document, kam, kart = null, mesgul = false;
function telefon() {
  var g = new T.Group(), c = doc.createElement('canvas'); c.width = 128; c.height = 256;
  var k = c.getContext('2d'); var gr = k.createLinearGradient(0, 0, 128, 256); gr.addColorStop(0, '#7b52d6'); gr.addColorStop(1, '#3fd6a8'); k.fillStyle = gr; k.fillRect(0, 0, 128, 256); k.fillStyle = '#fff'; k.beginPath(); k.arc(64, 210, 22, 0, 7); k.fill(); k.font = '48px sans-serif'; k.textAlign = 'center'; k.fillText('😄', 64, 120);
  var tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding;
  var govde = new T.Mesh(new T.BoxGeometry(.2, .36, .035), new T.MeshStandardMaterial({ color: 0x14101f, roughness: .25, metalness: .5 })); g.add(govde);
  var ekran = new T.Mesh(new T.PlaneGeometry(.175, .325), new T.MeshBasicMaterial({ map: tx })); ekran.position.z = .0185; g.add(ekran);
  var lens = new T.Mesh(new T.CircleGeometry(.022, 16), new T.MeshBasicMaterial({ color: 0x223355 })); lens.position.set(-.05, .13, -.019); lens.rotation.y = Math.PI; g.add(lens);
  var flas = new T.Mesh(new T.SphereGeometry(.12, 12, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })); flas.position.set(0, .1, -.05); g.add(flas); g.flas = flas;
  return g;
}
/* telefon sağ elin ilerisinde, yüze dönük */
function yerlestir(a, p, t) {
  var y = p.yon, fx = Math.sin(y), fz = Math.cos(y);
  a.m.position.set(p.pos.x + fx * .62 - fz * .26, p.pos.y + 1.36 + Math.sin(t * 2.2) * .012, p.pos.z + fz * .62 + fx * .26);
  a.m.lookAt(p.pos.x, p.pos.y + 1.3, p.pos.z);
}
function kaldir(id) {
  var p = L.oyuncular.get(id); if (!p) return; var a = acik.get(id);
  if (!a) { a = { m: telefon() }; L.sahne.add(a.m); acik.set(id, a); }
  a.t = 4.2; a.flas = 2.4; yerlestir(a, p, 0); p.oyna('selam', { tek: true, hiz: .55, kes: true });
}
function cek(p) {
  var c = B.cizer, y = p.yon, fx = Math.sin(y), fz = Math.cos(y), a = acik.get(L.benId);
  var W = c.domElement.width, H = c.domElement.height; if (!kam) kam = new T.PerspectiveCamera(50, 1, .12, 120);
  kam.aspect = W / H; kam.updateProjectionMatrix(); kam.position.set(p.pos.x + fx * 2.1 - fz * .35, p.pos.y + 1.75, p.pos.z + fz * 2.1 + fx * .35); kam.lookAt(p.pos.x, p.pos.y + 1.05, p.pos.z);
  if (a) a.m.visible = false; var et = p.et; c.setRenderTarget(null); c.render(L.sahne, kam);
  var o = doc.createElement('canvas'); o.width = 640; o.height = 640; var g = o.getContext('2d'), s = Math.min(W, H); g.filter = 'brightness(1.28) saturate(1.08)'; g.drawImage(c.domElement, (W - s) / 2, (H - s) / 2, s, s, 0, 0, 640, 640);
  if (a) a.m.visible = true; return o.toDataURL('image/jpeg', .9);
}
function goster(url) {
  if (kart) kart.remove(); kart = doc.createElement('div'); kart.className = 'selfie-kart';
  var img = new Image(); img.src = url; img.alt = 'Selfie'; var yazi = doc.createElement('b'); yazi.textContent = 'babavance · ' + new Date().toLocaleDateString('tr-TR');
  var alt = doc.createElement('div'), ind = doc.createElement('a'), kap = doc.createElement('button'); ind.href = url; ind.download = 'babavance-selfie-' + Date.now() + '.jpg'; ind.textContent = '💾 Kaydet'; kap.type = 'button'; kap.textContent = 'Kapat'; kap.onclick = function () { kart.remove(); kart = null; };
  alt.append(ind, kap); kart.append(img, yazi, alt); doc.body.appendChild(kart); var bu = kart; setTimeout(function () { if (kart === bu) { bu.remove(); kart = null; } }, 12000);
}
function selfie() {
  var p = L && L.oyuncular.get(L.benId); if (!p || mesgul || p.oturdu != null && false) return; var U = window.BVUygulama; if (U && U.oyunda) return;
  mesgul = true; kaldir(L.benId); L.yolla({ sf: 1 });
  /* kamera öne döner: telefonu ve pozu gör */
  var eskiYaw = L.km.yaw, eskiPit = L.km.pit; L.km.yaw = p.yon + .75; L.km.pit = .2;
  var s = doc.createElement('div'); s.className = 'selfie-say'; doc.body.appendChild(s);
  [3, 2, 1].forEach(function (n, i) { setTimeout(function () { s.textContent = n; L.ses('tik'); }, i * 600); });
  setTimeout(function () {
    s.remove(); var f = doc.createElement('div'); f.className = 'selfie-flas'; doc.body.appendChild(f); setTimeout(function () { f.remove(); }, 450); L.ses('kon');
    try { goster(cek(p)); } catch (e) { console.warn('selfie', e); } setTimeout(function () { L.km.yaw = eskiYaw; L.km.pit = eskiPit; mesgul = false; }, 700);
  }, 1850);
}
B.eklenti({
  ad: 'selfie',
  kur: function (l) {
    L = l;
    var hud = doc.getElementById('hud'); if (hud) { var b = doc.createElement('button'); b.type = 'button'; b.id = 'selfieDg'; b.innerHTML = '<i>📱</i><span>Selfie</span><kbd>P</kbd>'; b.onclick = function () { b.blur(); selfie(); }; hud.appendChild(b); }
    addEventListener('keydown', function (e) { if (e.code !== 'KeyP' || e.repeat || B.d.duraklat || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) return; selfie(); });
  },
  kare: function (dt, t) {
    acik.forEach(function (a, id) {
      var p = L.oyuncular.get(id); a.t -= dt; a.flas -= dt; if (!p || a.t <= 0) { L.sahne.remove(a.m); acik.delete(id); return; }
      yerlestir(a, p, t); a.m.flas.material.opacity = a.flas < 0 && a.flas > -.3 ? 1 + a.flas / .3 : 0;
    });
  },
  mesaj: function (kim, m) { if (m && m.sf) kaldir(kim); }
});
window.BVSelfie = { cek: selfie };
})();
