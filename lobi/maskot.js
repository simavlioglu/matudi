/* Oyun içi maskotlar (yalnız uygulamada): her oyuncunun hayvanı küçük, canlı 3D portre olarak görünür ve olanlara tepki verir.
   var m = BVMaskot(); m.koy(id, hayvan) -> canvas ; m.tepki(id, 'gul') ; m.kapat()   Klipler: gul uzul sasir sevin alkis irkil selam */
(function () {
'use strict';
var KOK = ((document.currentScript || {}).src || 'lobi/x').replace(/[^\/]*$/, ''), HAY = ['ayi', 'boga', 'kopek', 'kedi', 'tilki', 'baykus', 'dinozor', 'maymun', 'tavsan', 'penguen', 'kapibara', 'kartal', 'kurbaga', 'kizilpanda'], TEK = { gul: 1, uzul: 1, sasir: 1, sevin: 1, irkil: 1, selam: 1, zipla: 1 };
window.BVMaskot = function (o) {
  o = o || {}; var T = window.THREE, S = o.boy || 176, R, sahne, kam, M = {}, yukler = {}, kilit = null, bitti = false, son = 0; if (!T || !T.WebGLRenderer) return null;
  try { R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); } catch (e) { return null; }
  R.setSize(S, S, false); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.setClearColor(0, 0);
  sahne = new T.Scene(); sahne.add(new T.HemisphereLight(0xfff2dc, 0x3a5a5c, 1.05)); var g = new T.DirectionalLight(0xffe2b0, 2.1); g.position.set(-2, 3.4, 3); sahne.add(g); var a = new T.DirectionalLight(0x8fe0ff, 1.5); a.position.set(2.6, 2, -2.6); sahne.add(a);
  kam = new T.PerspectiveCamera(27, 1, .1, 20); kam.position.set(0, 1.62, 3.05); kam.lookAt(0, 1.22, 0);
  if (o.tam) { kam.position.set(0, 1.35, 4.7); kam.lookAt(0, 1.02, 0); }   // menülerde boydan
  function yukleyici(f) { if (T.GLTFLoader) return f(); if (kilit) return kilit.push(f); kilit = [f]; var s = document.createElement('script'); s.src = KOK + 'GLTFLoader.js'; s.onload = function () { var k = kilit; kilit = null; k.forEach(function (x) { x(); }); }; document.head.appendChild(s); }
  function model(h, f) { var y = yukler[h]; if (y) { if (y.veri) f(y.veri); else y.push(f); return; } y = yukler[h] = [f]; yukleyici(function () { fetch(KOK + 'hayvan/' + h + '.glb').then(function (r) { return r.arrayBuffer(); }).then(function (b) { y.veri = b; y.splice(0).forEach(function (x) { x(b); }); }).catch(function () {}); }); }
  var api = {
    koy: function (id, h, yon) {
      h = HAY.indexOf(h) >= 0 ? h : HAY[0]; var m = M[id]; if (m && m.h === h) { m.yon = yon || 0; if (m.kok) m.kok.rotation.y = m.yon; return m.c; } if (m) sil(m);
      m = M[id] = { h: h, c: m ? m.c : document.createElement('canvas'), z: Math.random() * 3, yon: yon || 0 }; m.c.width = m.c.height = S; m.c.className = 'bv-maskot'; m.c.setAttribute('aria-hidden', 'true');
      model(h, function (b) { if (bitti || M[id] !== m) return; new T.GLTFLoader().parse(b.slice(0), '', function (k) { if (bitti || M[id] !== m) return; m.kok = k.scene; m.kok.visible = false; m.kok.rotation.y = m.yon; m.kok.traverse(function (x) { if (x.isMesh) { x.frustumCulled = false; if (x.material) x.material.envMapIntensity = 0; } }); sahne.add(m.kok); m.mix = new T.AnimationMixer(m.kok); m.kl = {}; k.animations.forEach(function (q) { m.kl[q.name] = m.mix.clipAction(q); }); m.mix.addEventListener('finished', function () { cal(m, 'bekle'); }); cal(m, 'bekle'); m.mix.update(m.z); if (m.bek) { cal(m, m.bek); m.bek = null; } }); });
      return m.c;
    },
    tepki: function (id, kl, sure) { var m = M[id]; if (!m) return; if (!m.mix) { m.bek = kl; return; } cal(m, kl); clearTimeout(m.zam); if (!TEK[kl]) m.zam = setTimeout(function () { cal(m, 'bekle'); }, sure || 2200); },
    hepsi: function (kl, haric) { Object.keys(M).forEach(function (i, n) { if (i !== haric) setTimeout(function () { api.tepki(i, kl); }, n * 90); }); },
    kapat: function () { bitti = true; Object.keys(M).forEach(function (i) { sil(M[i]); M[i].c.remove(); }); M = {}; R.dispose(); }
  };
  function sil(m) { if (m.kok) sahne.remove(m.kok); m.mix = null; m.kok = null; }
  function cal(m, ad) { var k = m.kl && m.kl[ad]; if (!k || m.su === k && !TEK[ad]) return; k.reset(); k.enabled = true; k.setLoop(TEK[ad] ? T.LoopOnce : T.LoopRepeat, Infinity); k.clampWhenFinished = true; k.setEffectiveWeight(1).fadeIn(.18).play(); if (m.su && m.su !== k) m.su.fadeOut(.18); m.su = k; }
  /* tek çizici sırayla bütün portreleri çizer; saniyede 20 kare yeter */
  (function kare(t) {
    if (bitti) return; requestAnimationFrame(kare); if (document.hidden || t - son < 48) return; var dt = Math.min(.1, (t - son) / 1000); son = t;
    Object.keys(M).forEach(function (i) { var m = M[i]; if (!m.mix) return; m.mix.update(dt); if (!m.c.isConnected || !m.c.offsetParent) return; m.kok.visible = true; R.render(sahne, kam); m.kok.visible = false; var x = m.c.getContext('2d'); x.clearRect(0, 0, S, S); x.drawImage(R.domElement, 0, 0); });
  })(0);
  return api;
};
})();
