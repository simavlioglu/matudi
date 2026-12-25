/* BVTuy: kabuk (shell) tuy. BVTuy.ekle(kokVeyaSkinnedMesh, {kalite:'dusuk'|'orta'|'yuksek'}) -> {ayarla(kalite), kaldir()}
   GLB'deki 'tuy' malzemeli parcaya, ayni iskeletle oynayan tek cizimlik (instanced) kabuklar giydirir.
   _tuy ozniteligi: xyz tarama yonu, w tuy boyu (1 = 6 cm). */
(function () {
  'use strict';
  var SAYI = { dusuk: 0, orta: 10, yuksek: 16 }, doku = null;
  function dokuYap() {
    if (doku) return doku;
    var N = 256, M = 34, a = new Uint8Array(N * N * 4), s = 7, i, j, x, y;
    function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    var h = N / M;
    for (i = 0; i < M; i++) for (j = 0; j < M; j++) {
      var cx = (i + .15 + .7 * r()) * h, cy = (j + .15 + .7 * r()) * h, boy = .45 + .55 * r(), R = h * (.62 + .22 * r()), ton = 90 + 165 * r();
      for (y = Math.floor(cy - R); y <= cy + R; y++) for (x = Math.floor(cx - R); x <= cx + R; x++) {
        var d = Math.hypot(x + .5 - cx, y + .5 - cy) / R; if (d >= 1) continue;
        var k = (((y + N) % N) * N + (x + N) % N) * 4, v = 255 * boy * (1 - d * d);
        if (v > a[k]) { a[k] = v; a[k + 1] = ton; }
      }
    }
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {            // obek (tutam) gurultusu, dosenebilir
      var t = 2 * Math.PI / N, o = Math.sin(x * t * 5 + 1.7 * Math.sin(y * t * 3)) * Math.sin(y * t * 6 + 1.9 * Math.sin(x * t * 4)) + .5 * Math.sin((x * 9 + y * 7) * t);
      a[(y * N + x) * 4 + 2] = 128 + 80 * o; a[(y * N + x) * 4 + 3] = 255;
    }
    doku = new THREE.DataTexture(a, N, N, THREE.RGBAFormat); doku.wrapS = doku.wrapT = THREE.RepeatWrapping;
    doku.magFilter = THREE.LinearFilter; doku.minFilter = THREE.LinearMipmapLinearFilter; doku.generateMipmaps = true; doku.needsUpdate = true;
    return doku;
  }
  function malzeme(u) {
    var m = new THREE.MeshLambertMaterial({ vertexColors: true, skinning: true });
    m.onBeforeCompile = function (s) {
      for (var k in u) s.uniforms[k] = u[k];
      s.vertexShader = 'attribute vec4 _tuy;attribute float kabuk;uniform float uN;uniform vec3 uEs;varying float vH;varying float vB;varying vec3 vP;varying vec3 vRN;varying vec3 vVN;varying vec3 vVP;\n' + s.vertexShader
        .replace('#include <begin_vertex>', 'vH=kabuk/max(uN,1.);vB=_tuy.w;vP=position;vRN=normal;float L=_tuy.w*.06;vec3 tr=_tuy.xyz*2.-1.;\n' +
          'vec3 transformed=position+normal*L*vH*(1.-.38*vH)+tr*L*vH*vH*.95+uEs*L*vH*vH;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvVN=normalize(transformedNormal);vVP=mvPosition.xyz;');
      s.fragmentShader = 'uniform sampler2D uT;varying float vH;varying float vB;varying vec3 vP;varying vec3 vRN;varying vec3 vVN;varying vec3 vVP;\n' + s.fragmentShader
        .replace('#include <color_fragment>', [
          '#include <color_fragment>',
          'vec3 aN=abs(vRN);vec2 tu=aN.y>aN.x&&aN.y>aN.z?vP.xz:(aN.x>aN.z?vP.zy:vP.xy);',
          'vec4 tx=texture2D(uT,tu*4.6);',
          'float boy=tx.r*(.62+.62*tx.b);',
          'if(vH>.001&&(vB<.02||boy<vH*.97))discard;',
          'float uz=smoothstep(0.,.35,vB);',
          'diffuseColor.rgb*=mix(1.,mix(.50,1.22,pow(vH,.75)),uz)*(.84+.18*tx.g+.26*tx.b);',
          'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.16,1.06,.92)+.012,uz*vH);',
          'float rm=pow(1.-clamp(dot(normalize(vVN),normalize(-vVP)),0.,1.),2.6);'].join('\n'))
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=(diffuseColor.rgb*vec3(1.08,1.02,.98)+vec3(.046,.037,.025))*rm*(.23+.56*vH*uz);');
    };
    m.customProgramCacheKey = function () { return 'bvtuy1'; };
    return m;
  }
  function giydir(sm, ayar) {
    var g = sm.geometry, n = SAYI[ayar.kalite]; if (n === undefined) n = SAYI.orta;
    if (!g.attributes._tuy) return null;
    var ig = new THREE.InstancedBufferGeometry(), k; ig.index = g.index;
    for (k in g.attributes) ig.setAttribute(k, g.attributes[k]);
    var ks = new Float32Array(17); for (k = 0; k < 17; k++) ks[k] = k;
    ig.setAttribute('kabuk', new THREE.InstancedBufferAttribute(ks, 1)); ig.boundingSphere = g.boundingSphere;
    var u = { uT: { value: dokuYap() }, uN: { value: n }, uEs: { value: new THREE.Vector3() } }, mat = malzeme(u);
    var me = new THREE.SkinnedMesh(ig, mat); me.name = 'tuy_kabuk'; me.frustumCulled = false; me.receiveShadow = sm.receiveShadow; me.castShadow = false;
    me.bind(sm.skeleton, sm.bindMatrix); me.position.copy(sm.position); me.quaternion.copy(sm.quaternion); me.scale.copy(sm.scale);
    var eski = sm.material, golge = new THREE.MeshBasicMaterial({ skinning: true, colorWrite: false, depthWrite: false }), w = new THREE.Vector3(), sik = n;
    me.onBeforeRender = function (r, s, cam) {                      // uzaktayken daha az kabuk
      w.setFromMatrixPosition(me.matrixWorld); var d = w.distanceTo(cam.position) / (cam.zoom || 1) * Math.tan((cam.fov || 50) * Math.PI / 360) / .47;
      var c = Math.max(4, Math.round(sik * Math.min(1, 1.15 - (d - 3) * .07))); u.uN.value = c; ig.instanceCount = c + 1;
    };
    function kur(q) { sik = SAYI[q]; if (sik === undefined) sik = SAYI.orta; me.visible = sik > 0; sm.material = sik > 0 ? golge : eski; }
    sm.parent.add(me); kur(ayar.kalite || 'orta');
    return { ayarla: kur, kaldir: function () { if (me.parent) me.parent.remove(me); sm.material = eski; ig.dispose(); mat.dispose(); golge.dispose(); }, es: u.uEs.value, mesh: me };
  }
  window.BVTuy = {
    ekle: function (kok, ayar) {
      ayar = ayar || {}; var l = []; kok.traverse(function (o) { if (o.isSkinnedMesh && o.geometry.attributes._tuy && o.name !== 'tuy_kabuk') l.push(o); });
      l = l.map(function (o) { return giydir(o, ayar); }).filter(Boolean);
      return { ayarla: function (q) { l.forEach(function (x) { x.ayarla(q); }); }, kaldir: function () { l.forEach(function (x) { x.kaldir(); }); l = []; }, parcalar: l };
    }
  };
})();
