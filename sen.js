/* Kendi karakterin: "SEN" etiketi, sarı ayak halkası, ince çerçeve (salon, Saklambaç, Kaçış). */
(function () {
  'use strict';
  var st = document.createElement('style');
  st.textContent = '.bv-sen{position:relative;z-index:5;background:#fff!important;color:#17324a!important;border-radius:99px!important;padding:3px 13px!important;font-weight:900!important;box-shadow:0 0 0 3px #ffd451,0 4px 10px rgba(0,0,0,.3)!important;text-shadow:none!important}.bv-sen::before,.bv-sen::after{content:none!important}.bv-sen i,.bv-ok{position:absolute;left:50%;top:100%;margin:4px 0 0 -7px;width:0;height:0;border:7px solid transparent;border-top:9px solid #ffd451;border-bottom:0}';
  document.head.appendChild(st);
  function yazi(el) { if (el.dataset.sen) return; el.dataset.sen = 1; el.classList.add('bv-sen'); el.textContent = 'SEN'; el.appendChild(document.createElement('i')); }
  function halka(T) {
    var m = new T.Mesh(new T.RingGeometry(.42, .56, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffd451, transparent: true, opacity: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, fog: false, toneMapped: false }));
    m.renderOrder = 3; return m;
  }
  function cerceve(T, kok) {
    var L = []; kok.updateMatrixWorld(true); kok.traverse(function (m) { if (m.isSkinnedMesh && !m.userData.bvCr) L.push(m); });
    L.forEach(function (m) {
      var v = new T.Vector3(); m.getWorldScale(v); var k = (.022 / (Math.abs(v.x) || 1)).toFixed(4);
      var mal = new T.MeshBasicMaterial({ color: 0xfff6b0, side: T.BackSide, skinning: true, fog: false, toneMapped: false });
      mal.onBeforeCompile = function (s) { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * ' + k + ';'); };
      mal.customProgramCacheKey = function () { return 'bvcr' + k; };
      var c = new T.SkinnedMesh(m.geometry, mal); c.userData.bvCr = 1; m.userData.bvCr = 1; c.frustumCulled = false; c.position.copy(m.position); c.quaternion.copy(m.quaternion); c.scale.copy(m.scale); m.parent.add(c); c.bind(m.skeleton, m.bindMatrix);
    });
  }
  window.bvSen = { yazi: yazi, halka: halka, cerceve: cerceve };
})();
