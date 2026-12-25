/* OYUN SALONU: ana salonun güney duvarındaki kapıdan geçilen yeni iç kanat (x -9..9, z 7..21).
   Bowling, Köstebek Vur, Renk Pisti, balonlar; atari makineleri, akvaryum, vinç, müzik kutusu, minderler. */
(function () {
'use strict';
var B = window.BVLobi; if (!B || !window.THREE) return;
var T = THREE, PI = Math.PI, sin = Math.sin, cos = Math.cos, hypot = Math.hypot;
var Z0 = 7.1, Z1 = 29, X = 14, L, grup, donen = [], balonlar = [], baliklar = [], ekranlar = [];
function C(c) { return new T.Color(c).convertSRGBToLinear(); }
var MZ = {};
function mz(c, o) { var k = c + JSON.stringify(o || 0); return MZ[k] || (MZ[k] = new T.MeshStandardMaterial(Object.assign({ color: C(c), roughness: .75 }, o || {}))); }
function isik(c) { var k = 'i' + c; return MZ[k] || (MZ[k] = new T.MeshBasicMaterial({ color: C(c) })); }
function koy(geo, mat, x, y, z, ry, ust) { var q = new T.Mesh(geo, mat); q.position.set(x, y, z); q.rotation.y = ry || 0; (ust || grup).add(q); return q; }
function kutu(w, h, d, c, x, y, z, ry, ust) { return koy(new T.BoxGeometry(w, h, d), mz(c), x, y, z, ry, ust); }
function sil(a, b, h, c, x, y, z, n, ust) { return koy(new T.CylinderGeometry(a, b, h, n || 16), mz(c), x, y, z, 0, ust); }
function top_(r, c, x, y, z, ust) { return koy(new T.SphereGeometry(r, 18, 12), mz(c), x, y, z, 0, ust); }
function tuval(w, h, ciz) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); ciz(g, w, h); var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; t.g = g; return t; }
function yazi(t, x, y, z, ry, w, renk, zemin) {
  var tx=tuval(896,196,function(g){
    var vurgu=zemin||'#9e4175';
    var fon=g.createLinearGradient(0,0,0,196);
    fon.addColorStop(0,vurgu);fon.addColorStop(1,'#211837');
    g.beginPath();g.roundRect(10,10,876,176,70);g.fillStyle='#201829';g.fill();
    g.lineWidth=12;g.strokeStyle='#ffc55e';g.stroke();
    g.beginPath();g.roundRect(27,27,842,142,58);g.fillStyle=fon;g.fill();
    g.lineWidth=4;g.strokeStyle='#fff4be';g.stroke();
    g.font="900 92px 'Baloo 2',sans-serif";g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#2a1640';g.fillText(t,448,110,690);g.fillStyle=renk;g.fillText(t,448,103,690);
    [69,827].forEach(function(cx){
      g.fillStyle='#ffe192';g.beginPath();
      for(var i=0;i<8;i++){
        var a=i*PI/4, r=i%2?10:25;
        g.lineTo(cx+r*cos(a),98+r*sin(a)*1.32)
      }
      g.closePath();g.fill()
    })
  });
  return koy(new T.PlaneGeometry(w,w*196/896),new T.MeshBasicMaterial({map:tx,alphaTest:.36,side:T.DoubleSide}),x,y,z,ry);
}
function engel(x0, x1, z0, z1, ust) { B.engel.KUT.push([x0, x1, z0, z1, ust]); }
function direk(x, z, r, ust) { B.engel.DAI.push([x, z, r, ust]); }
function ben() { return L.oyuncular.get(L.benId); }
function rekor(k, v) { var a = 'bv_rek_' + k, e = +localStorage.getItem(a) || 0; if (v > e) { localStorage.setItem(a, v); return true; } return false; }

/* güney duvarı tamamen sökülür (şömine ortada kalır): duvar ve lambri kesilir, duvara yapışık süsler kaldırılır */
function kapiAc(sahne) {
  var v = new T.Vector3(), X0 = -9.05, X1 = 9.05, YUST = 4.25;
  sahne.updateMatrixWorld(true);
  sahne.traverse(function (o) {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.parent === grup) return; var g = o.geometry, p = g.attributes.position; if (!p) return;
    if (!g.boundingBox) g.computeBoundingBox(); var bb = g.boundingBox.clone().applyMatrix4(o.matrixWorld); if (bb.max.z < 6.2 || bb.min.z > 9.3 || bb.max.x < X0 || bb.min.x > X1) return;
    var W = [], i; for (i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); W.push([v.x, v.y, v.z]); }
    var ad = o.name || (o.parent && o.parent.name) || '', tam = /salon_(duvar|lambri)/.test(ad); if (/salon_(tugla|zemin|tavan|kiris|fener|isik)/.test(ad) || !/^salon_/.test(ad)) return; var ZZ = tam ? 6.55 : 6.84;
    var adlar = Object.keys(g.attributes), ek = {}; adlar.forEach(function (k) { ek[k] = []; }); var yeni = p.count, idx = g.index ? g.index.array : null, say = idx ? idx.length : p.count, cikti = [], kesilen = 0;
    var karisim = function (a, b, u) { var A = W[a], Bv = W[b]; adlar.forEach(function (k) { var at = g.attributes[k]; for (var c = 0; c < at.itemSize; c++) { var x = at.array[a * at.itemSize + c], y = at.array[b * at.itemSize + c]; ek[k].push(x + (y - x) * u); } }); W.push([A[0] + (Bv[0] - A[0]) * u, A[1] + (Bv[1] - A[1]) * u, A[2] + (Bv[2] - A[2]) * u]); return yeni++; };
    var kirp = function (P, eks, sinir, yon) { var R = [], j; for (j = 0; j < P.length; j++) { var a = P[j], b = P[(j + 1) % P.length], da = (W[a][eks] - sinir) * yon, db = (W[b][eks] - sinir) * yon; if (da >= 0) R.push(a); if ((da >= 0) !== (db >= 0)) { if (a < p.count && b < p.count) R.push(karisim(a, b, da / (da - db))); else R.push(da >= 0 ? a : b); } } return R; };
    var itele = function (P) { for (var j = 1; j + 1 < P.length; j++) cikti.push(P[0], P[j], P[j + 1]); };
    for (i = 0; i < say; i += 3) {
      var t = idx ? [idx[i], idx[i + 1], idx[i + 2]] : [i, i + 1, i + 2], q = t.map(function (k) { return W[k]; });
      var mn = function (e) { return Math.min(q[0][e], q[1][e], q[2][e]); }, mx = function (e) { return Math.max(q[0][e], q[1][e], q[2][e]); };
      /* dışarı açık duran eski kapı kanadı: tümüyle kalkar */
      if (mn(2) > 6.84 && mx(2) < 9.3 && mn(0) > 3 && mx(0) < 6.4 && mx(1) < 3.2) { kesilen++; continue; }
      var aday = mn(2) > ZZ && mx(2) < 7.9 && mx(0) > X0 && mn(0) < X1 && mn(1) < YUST && (tam || mx(1) < YUST);
      if (!aday) { cikti.push(t[0], t[1], t[2]); continue; }
      kesilen++; itele(kirp(t, 0, X0, -1)); itele(kirp(t, 0, X1, 1)); itele(kirp(kirp(kirp(t, 0, X0, 1), 0, X1, -1), 1, YUST, 1));
    }
    if (!kesilen) return;
    adlar.forEach(function (k) { var at = g.attributes[k], d = new at.array.constructor(at.array.length + ek[k].length); d.set(at.array); d.set(ek[k], at.array.length); g.setAttribute(k, new T.BufferAttribute(d, at.itemSize, at.normalized)); });
    g.setIndex(cikti); g.clearGroups(); g.computeBoundingSphere();
  });
}

/* eski salonla aynı görünsün: ışık dokunun içine boyanır (pişirilmiş ışık gibi) */
function doku(w, h, taban, ciz) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.fillStyle = taban; g.fillRect(0, 0, w, h); ciz(g, w, h); var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; }
function tahta(g, w, h, renkler, en, boy) { for (var i = 0; i * en < w; i++) { var k = (i * 173) % boy; for (var j = -1; j * boy < h; j++) { var y = j * boy + k; g.fillStyle = renkler[(i * 5 + j * 3 + 40) % renkler.length]; g.fillRect(i * en, y, en - 2, boy - 2); g.strokeStyle = 'rgba(40,16,6,.16)'; g.lineWidth = 1; for (var d = 0; d < 4; d++) { var x = i * en + 4 + ((i * 7 + j * 11 + d * 13) % (en - 10)); g.beginPath(); g.moveTo(x, y + 6); g.bezierCurveTo(x + 4, y + boy * .3, x - 4, y + boy * .65, x + 1, y + boy - 8); g.stroke(); } } g.fillStyle = 'rgba(25,8,2,.5)'; g.fillRect(i * en + en - 2, 0, 2, h); } }
function hare(g, x, y, r, renk) { var q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, renk); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
var LAMBA = [[-4.5, 11], [4.5, 11], [0, 16.5], [-10, 13], [10, 13], [-9, 24], [0, 25], [9, 24]];
/* şöminenin kuzeye bakan yüzü eski modelde yoktu: tuğla, ocak, ahşap raf, tablo */
function sominArka() {
  var tg = function (en) { var t = doku(512, 768, '#43180f', function (g, w, h) { var R = ['#8a3a20', '#77311b', '#974628', '#7f361e', '#6d2c19']; for (var j = 0; j * 30 < h; j++) for (var i = -1; i * 72 < w; i++) { g.fillStyle = R[(i * 3 + j * 7 + 50) % 5]; g.fillRect(i * 72 + (j % 2) * 36 + 3, j * 30 + 3, 66, 24); } var q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(20,5,0,.45)'); q.addColorStop(.6, 'rgba(255,150,70,.08)'); q.addColorStop(1, 'rgba(20,5,0,.25)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }); return new T.MeshBasicMaterial({ map: t }); };
  var yuz = tg(), x = -1.25, z = 7.24;
  koy(new T.BoxGeometry(2.8, 4.3, .52), yuz, x, 2.15, z);
  var zf = z + .27;
  kutu(1.36, 1.02, .04, '#160b07', x, .55, zf); kutu(1.6, .12, .1, '#d8c3a0', x, 1.12, zf); [-.74, .74].forEach(function (k) { kutu(.12, 1.1, .1, '#d8c3a0', x + k, .55, zf); });
  [[-.28, .2, '#ff7a2a'], [0, .36, '#ffb43a'], [.26, .24, '#ff8a2a'], [-.08, .18, '#ffe27a']].forEach(function (p) { var m = koy(new T.ConeGeometry(.11, p[1] + .18, 10), isik(p[2]), x + p[0], .2 + p[1] / 2, zf + .05); donen.push(m); });
  [-.2, .2].forEach(function (k) { var o = sil(.07, .07, .7, '#4a2c18', x + k, .13, zf + .08, 10); o.rotation.z = PI / 2; o.rotation.y = k; });
  kutu(3, .12, .34, '#4a2f20', x, 1.55, zf + .1);
  [-1.15, 1.15].forEach(function (k) { sil(.07, .1, .28, '#3f7a52', x + k, 1.75, zf + .12, 14); }); [-.5, -.3].forEach(function (k, i) { sil(.035, .035, .22 + i * .08, '#f2eee2', x + k, 1.72 + i * .04, zf + .12, 10); koy(new T.SphereGeometry(.03, 8, 6), isik('#ffcf7a'), x + k, 1.87 + i * .08, zf + .12); });
  var tb = doku(512, 360, '#1f3b36', function (g, w, h) { g.fillStyle = '#e8b25a'; g.beginPath(); g.arc(w * .7, h * .32, 48, 0, 6.3); g.fill(); ['#3f7a6a', '#2f5d50', '#24463e'].forEach(function (c, i) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * (.6 + i * .1)); g.quadraticCurveTo(w * (.3 + i * .2), h * (.3 + i * .18), w, h * (.66 + i * .09)); g.lineTo(w, h); g.fill(); }); });
  kutu(1.7, 1.24, .06, '#b08a4a', x, 2.55, zf); koy(new T.PlaneGeometry(1.55, 1.09), new T.MeshBasicMaterial({ map: tb }), x, 2.55, zf + .04);
  var l = new T.PointLight(0xff8a3a, .7, 6, 1.6); l.position.set(x, .8, z + 1); grup.add(l);
}
/* eski salondaki gibi: tablolar, fincanlı raflar, aplikler */
function duvarSus() {
  var res = function (i) { return new T.MeshBasicMaterial({ map: doku(256, 320, ['#e8d9b8', '#1f3b36', '#dcc9a2', '#2c3a5c'][i % 4], function (g, w, h) { g.fillStyle = ['#d96a42', '#e8b25a', '#3f7a52', '#f2e2c4'][i % 4]; g.beginPath(); g.arc(w / 2, h * .36, 56, 0, 6.3); g.fill(); g.fillStyle = ['#3f7a52', '#3f7a6a', '#8a3038', '#5f86b0'][i % 4]; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w * .3, h * .42, w * .6, h * .7); g.quadraticCurveTo(w * .85, h * .55, w, h * .72); g.lineTo(w, h); g.fill(); }) }); };
  var as = function (x, z, ry, fn) { var g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; grup.add(g); fn(g); };
  var n = 0;
  [[-X + .06, PI / 2], [X - .06, -PI / 2]].forEach(function (d) {
    [9.6, 13.4, 17.2, 21, 25.4].forEach(function (z, i) { as(d[0], z, d[1], function (g) {
      if (i % 2 === 0) { kutu(.92, 1.12, .05, '#4a2f20', 0, 2.45, 0, 0, g); koy(new T.PlaneGeometry(.78, .98), res(n++), 0, 2.45, .035, 0, g); }
      else [2.05, 2.55].forEach(function (y, k) { kutu(1.5, .06, .24, '#5a3220', 0, y, .1, 0, g); for (var j = 0; j < 6; j++) sil(.055, .045, .13, ['#3f8a5a', '#a8506a', '#d9d2a8'][(j + k) % 3], -.6 + j * .24, y + .1, .1, 12, g); });
      kutu(.08, .2, .08, '#b08a4a', 1.2, 2.6, .04, 0, g); koy(new T.ConeGeometry(.16, .2, 14, 1, true), mz('#e8dcc0', { side: T.DoubleSide }), 1.2, 2.78, .14, 0, g); koy(new T.SphereGeometry(.06, 8, 6), isik('#ffdca0'), 1.2, 2.72, .14, 0, g);
    }); });
  });
}
function festival(){
  // Sıcak ışıklı sarkıtlar, üç renkli flama sıraları ve kumaş yol.
  var pal=['#ffac55','#4fedda','#ff7599','#fff7c1'],q=new T.Object3D();
  var bulbs=new T.InstancedMesh(new T.SphereGeometry(.071,9,7),isik('#fffefa'),96);
  var flags=new T.InstancedMesh(new T.ConeGeometry(.21,.42,3),new T.MeshStandardMaterial({roughness:.85}),48);
  grup.add(bulbs,flags);
  for(var j=0;j<3;j++){
    var pts=[];
    for(var i=0;i<32;i++){
      var x=-13.05+i*.84,z=14.3+j*6, y=3.95-.47*Math.abs(sin(i*PI/10.33));
      q.position.set(x,y,z);q.rotation.set(0,0,0);q.updateMatrix();
      pts.push(q.position.clone());bulbs.setMatrixAt(32*j+i,q.matrix);bulbs.setColorAt(32*j+i,C(pal[(j+i)%4]));
      if(i%2){q.position.y-=.27;q.rotation.set(0,i*.05+1,PI);q.updateMatrix();flags.setMatrixAt(16*j+(i>>1),q.matrix);flags.setColorAt(16*j+(i>>1),C(pal[(j+(i>>1))%4]))}
    }
    grup.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x280e20})))
  }
  var yol=doku(768,1024,'#153b49',function(c,w,h){
   var g=c.createRadialGradient(w/2,h/2,10,w/2,h/2,590);g.addColorStop(0,'#34617a');g.addColorStop(1,'#152439');c.fillStyle=g;c.fillRect(0,0,w,h);
   c.fillStyle='#ffd890';[13,32,w-37,w-18].forEach(function(x){c.fillRect(x,0,5,h)});
   for(var i=0;i<13;i++)for(var j=0;j<9;j++){
    var x=j*80+62,y=i*80+28;
    c.save();c.translate(x,y);c.rotate(PI/4);c.fillStyle=j===0||j===8?'#ffc65c':'#9ac6c525';c.fillRect(-9,-9,18,18);c.restore()
   }
   c.strokeStyle='#fcca70';c.lineWidth=5;
   [140,156].forEach(function(r){c.beginPath();c.arc(w/2,490,r,0,7);c.stroke()})
  });
  var tr=koy(new T.PlaneGeometry(4.5,5.8),new T.MeshBasicMaterial({map:yol}),-2,.014,13.2);tr.rotation.x=-PI/2;
  var ao=doku(128,128,'#ffffff',function(c){c.clearRect(0,0,128,128);hare(c,64,64,63,'rgba(18,4,26,.78)')});
  var mat=new T.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false});
  [[4.7,14.6,4,2.7],[6.2,11.4,6,5],[-6.6,14.5,4,13],[2.6,10.2,3,3],[-4.2,9.6,3,3],[-2,13.2,2.8,2.8]].forEach(function(p){
    var m=koy(new T.PlaneGeometry(p[2],p[3]),mat,p[0],.035,p[1]);m.rotation.x=-PI/2
  })
}
/* Tek çizimde 180 ampul. Işık lekeleri derinlik testinde duvardan görünmez. */
var parilti, ekolayzir, basZili=[], zeminde, sakin=window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function salonIsiklari(){
  var nokta=[], ton=[], matris=new T.Object3D(), altin=C('#ffd282');
  var dizi=new T.InstancedMesh(new T.SphereGeometry(1,8,6),isik('#ffffff'),180);
  function lamba(x,y,z,r,c){
    matris.position.set(x,y,z);matris.scale.setScalar(r);matris.updateMatrix();
    var ix=nokta.length/3;dizi.setMatrixAt(ix,matris.matrix);dizi.setColorAt(ix,c);
    nokta.push(x,y,z);ton.push(c.r,c.g,c.b)
  }
  for(var i=0;i<60;i++){
    var u=i/59;
    lamba(-X+.15+u*(2*X-.3),3.75-Math.abs(sin(u*PI*6))*.2,Z1-.12,.043,altin);
    [-X+.12,X-.12].forEach(function(x){lamba(x,3.75-Math.abs(sin(u*PI*5))*.2,Z0+.5+u*(Z1-Z0-.7),.048,altin)})
  }
  grup.add(dizi);
  if(L.kalite!=='dusuk'){
    for(var j=0;j<3;j++)for(var k=0;k<32;k++){
      var c=C(['#ffad50','#4fedda','#ff739c','#fff1bc'][(j+k)%4]);
      nokta.push(-13.05+k*.84,3.95-.47*Math.abs(sin(k*PI/10.33)),14.3+j*6);
      ton.push(c.r,c.g,c.b)
    }
    var hg=new T.BufferGeometry();
    hg.setAttribute('position',new T.Float32BufferAttribute(nokta,3));hg.setAttribute('color',new T.Float32BufferAttribute(ton,3));
    var yumusak=tuval(64,64,function(g){
      var hd=g.createRadialGradient(32,32,0,32,32,32);
      hd.addColorStop(0,'#fff');hd.addColorStop(.22,'#ffffff91');hd.addColorStop(.54,'#ffffff28');hd.addColorStop(1,'#ffffff00');g.fillStyle=hd;g.fillRect(0,0,64,64)
    });
    parilti=new T.Points(hg,new T.PointsMaterial({map:yumusak,vertexColors:true,transparent:true,depthWrite:false,size:1.6,opacity:.6,blending:T.AdditiveBlending}));
    grup.add(parilti)
  }
  // Dönen aynalı küre ve tavandaki bağlantı.
  var g=new T.Group();g.position.set(0,3.43,14);grup.add(g);
  if(!sakin)donen.push(g);
  sil(.024,.024,.39,'#787399',0,3.96,14,9);
  koy(new T.SphereGeometry(.346,24,16),mz('#465892',{metalness:.45,roughness:.29}),0,0,0,0,g);
  var ayna=new T.InstancedMesh(new T.PlaneGeometry(1,1),isik('#ffffff'),264);
  matris.position.set(0,0,0);
  var ix=0, pal=['#ffaace','#8da0e9','#6e7fc3','#a4eff7','#fcf9ef','#99b0e4'];
  for(var s=-5;s<=5;s++){
    var e=s*PI/12,num=Math.max(5,Math.round(24*cos(e)));
    for(i=0;i<num;i++){
      var a=PI*2*i/num;
      matris.position.set(.353*cos(e)*sin(a),.353*sin(e),.353*cos(e)*cos(a));
      matris.lookAt(matris.position.clone().multiplyScalar(2));
      matris.scale.set(2*.349*PI*cos(e)/num*.95,.084,1);matris.updateMatrix();
      ayna.setMatrixAt(ix,matris.matrix);ayna.setColorAt(ix++,C(pal[Math.abs(i*17+s*7+s*i)%pal.length]))
    }
  }
  ayna.count=ix;g.add(ayna);
  // Konsolun önündeki analizör, ses kapalıyken de kendi ritminde işler.
  var konsol=new T.InstancedMesh(new T.BoxGeometry(.072,1,.025),isik('#ffffff'),32);
  for(i=0;i<32;i++)konsol.setColorAt(i,C(['#ff8a93','#ffcc65','#50e8d6','#8c99ff'][Math.floor(i/8)]));
  konsol.position.set(0,.16,Z1-1.424);grup.add(konsol);ekolayzir=konsol;
  [-2.3,2.3].forEach(function(x){
    [.6,1.6].forEach(function(y,j){
      var ring=koy(new T.TorusGeometry(.347,.029,6,32),isik(j?'#ffd16d':'#6afae5'),x,y,Z1-1.23);
      basZili.push(ring);koy(new T.SphereGeometry(.155,12,8),mz('#221c39'),x,y,Z1-1.25).scale.z=.38
    })
  });
  // Çevredeki lambaların parkeye vurduğu yumuşak ışık.
  if(L.kalite!=='dusuk'){
    var cam=tuval(512,512,function(c,w,h){
      for(var j=0;j<30;j++){
        var r=85+(j*43%152),a=j*2.399,x=w/2+r*cos(a),y=h/2+r*sin(a);
        hare(c,x,y,j%3?14:20,['#90edff9d','#ff9aba90','#ffe5aeb5'][j%3])
      }
    });
    zeminde=koy(new T.PlaneGeometry(9.1,9.1),new T.MeshBasicMaterial({map:cam,blending:T.AdditiveBlending,transparent:true,opacity:.68,depthWrite:false}),0,.05,14);
    zeminde.rotation.x=-PI/2
  }
  sahneAtim(0)
}
var birim=new T.Object3D();
function sahneAtim(t){
  if(!ekolayzir)return;
  for(var j=0;j<32;j++){
    var h=.13+.53*Math.abs(sin(.44*j+t*2.9)*cos(.17*j-t*2.3))+.065*sin(.7*j+2*t);
    birim.position.set((j-15.5)*.088,h*.5,0);birim.scale.set(1,h,1);birim.updateMatrix();ekolayzir.setMatrixAt(j,birim.matrix)
  }
  ekolayzir.instanceMatrix.needsUpdate=true;
  basZili.forEach(function(o,j){o.scale.setScalar(1+.064*sin(t*6.3+j%2))});
  if(parilti)parilti.material.opacity=.58+.057*sin(t*1.4);
  if(zeminde)zeminde.rotation.z=t*.145
}
function oda() {
  var H = 4.2, U = (Z0 + Z1) / 2, BOY = Z1 - Z0;
  var par = doku(1024, 1024, '#6d3a20', function (g, w, h) { tahta(g, w, h, ['#8a4a26', '#7a3f1f', '#96542c', '#804420', '#8e4e28'], 40, 300);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = '#d9b8a4'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; LAMBA.forEach(function (p) { hare(g, (p[0] + X) / (X * 2) * w, (p[1] - Z0) / BOY * h, 170, 'rgba(105,54,18,.45)'); }); g.globalCompositeOperation = 'source-over';
    [[0, 0, 0, 90], [0, h, 0, h - 90]].forEach(function (k) { var q = g.createLinearGradient(k[0], k[1], k[2], k[3]); q.addColorStop(0, k[1] ? 'rgba(20,6,2,.55)' : 'rgba(20,6,2,0)'); q.addColorStop(1, 'rgba(20,6,2,0)'); g.fillStyle = q; g.fillRect(0, Math.min(k[1], k[3]), w, 90); }); });
  var y = koy(new T.PlaneGeometry(X * 2 + .4, BOY + .3), new T.MeshBasicMaterial({ map: par }), 0, .004, U); y.rotation.x = -PI / 2;
  var yan = function (en) { return new T.MeshBasicMaterial({ side: T.DoubleSide, map: doku(1024, 256, '#531b22', function (g, w, h) {
    var q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#8a3038'); q.addColorStop(.5, '#76262e'); q.addColorStop(1, '#561a20'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter'; for (var i = 0; i < en / 4; i++) hare(g, (i + .5) / (en / 4) * w, 40, 130, 'rgba(110,56,22,.5)'); g.globalCompositeOperation = 'source-over';
    var la = h - h * 1.15 / H; for (var x = 0; x < w; x += w / (en * 2.2)) { g.fillStyle = '#5a3220'; g.fillRect(x, la, w / (en * 2.2) - 2, h - la); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, la, 2, h - la); } g.fillStyle = '#b0844a'; g.fillRect(0, la - 5, w, 5); g.fillStyle = '#d8d0c0'; g.fillRect(0, 10, w, 7); }) }); };
  koy(new T.PlaneGeometry(X * 2, H), yan(X * 2), 0, H / 2, Z1, PI);
  koy(new T.PlaneGeometry(BOY, H), yan(BOY), -X, H / 2, U, PI / 2); koy(new T.PlaneGeometry(BOY, H), yan(BOY), X, H / 2, U, -PI / 2);
  [-1, 1].forEach(function (q) { koy(new T.PlaneGeometry(X - 9, H), yan(X - 9), q * (X + 9) / 2, H / 2, Z0 + .3, 0); kutu(.34, H, .7, '#5a3220', q * 9.05, H / 2, Z0 + .1); });
  var tav = doku(1024, 1024, '#8a4c24', function (g, w, h) { tahta(g, w, h, ['#94552a', '#864a22', '#9c5c2e', '#8c4f26'], 34, 420); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#d2b4a0'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; LAMBA.forEach(function (p) { hare(g, (p[0] + X) / (X * 2) * w, (p[1] - Z0) / BOY * h, 150, 'rgba(120,66,20,.6)'); }); });
  var ust = [koy(new T.PlaneGeometry(X * 2, BOY), new T.MeshBasicMaterial({ map: tav }), 0, H, U)]; ust[0].rotation.x = PI / 2;
  for (var z = Z0 + 3; z < Z1; z += 4.4) ust.push(kutu(X * 2, .22, .26, '#3c2012', 0, H - .1, z));
  [-9, 9].forEach(function (x) { ust.push(kutu(.26, .24, BOY, '#3c2012', x, H - .12, U)); });
  ust.forEach(function (m) { (B.tavan || (B.tavan = [])).push(m); });
  kutu(18.4, .3, .55, '#3c2012', 0, 4.18, Z0 - .02);
  sominArka(par); festival();
  duvarSus();
  /* ışıklar, neonlar, disko topu */
  [[-4.5, 11], [4.5, 11], [0, 16.5]].forEach(function (p, i) { var l = new T.PointLight(0xffd2a0, .6, 13, 1.4); l.position.set(p[0], 3.6, p[1]); grup.add(l); koy(new T.SphereGeometry(.22, 16, 10), isik('#fff1c8'), p[0], 3.85, p[1]); });
  salonIsiklari();
  yazi('Babavance', 0, 3.14, Z1 - .08, PI, 4.4, '#ffdf86');
  [[-10, 13], [10, 13], [-9, 24], [0, 25], [9, 24]].forEach(function (p, i) { var l = new T.PointLight(0xffd2a0, .5, 12, 1.4); l.position.set(p[0], 3.6, p[1]); grup.add(l); koy(new T.SphereGeometry(.22, 16, 10), isik('#fff1c8'), p[0], 3.85, p[1]); });
}

/* ---------- 1) bowling ---------- */
var BX = -6.6, P0 = 10.2, P1 = 18.6, lab = [], bt = null, topM, skorB;
function pinler() { lab = []; var s = 0; for (var r = 0; r < 4; r++) for (var i = 0; i <= r; i++) { var m = lab.m ? null : 0; lab.push({ x: BX + (i - r / 2) * .34, z: P1 - .9 + r * .3, vx: 0, vz: 0, dus: 0, m: pinM[s], x0: 0 }); s++; } lab.forEach(function (p) { p.m.position.set(p.x, 0, p.z); p.m.rotation.set(0, 0, 0); }); }
var pinM = [];
function bowling() {
  kutu(2, .06, 9.6, '#d9a25a', BX, .03, (P0 + P1) / 2 - .1); [-1.15, 1.15].forEach(function (k) { kutu(.22, .16, 9.8, '#2a1840', BX + k, .08, (P0 + P1) / 2 - .1); });
  for (var i = 0; i < 5; i++) kutu(.14, .002, .3, '#b4483a', BX - .5 + i * .25, .062, 12.4 - Math.abs(i - 2) * .22);
  kutu(2.6, 1.3, .3, '#5a4a86', BX, .65, P1 + .85); yazi('BOWLING', BX, 1.75, P1 + .8, PI, 2.4, '#fff', '#2f7fd8');
  for (i = 0; i < 10; i++) { var g = new T.Group(); koy(new T.LatheGeometry([[0, 0], [.07, 0], [.11, .14], [.09, .27], [.045, .36], [.065, .45], [.04, .52], [0, .53]].map(function (q) { return new T.Vector2(q[0], q[1]); }), 16), mz('#fff8ef', { roughness: .3 }), 0, 0, 0, 0, g); sil(.052, .052, .04, '#a5473c', 0, .34, 0, 16, g); grup.add(g); pinM.push(g); }
  pinler(); topM = top_(.19, '#2f7fd8', BX, .25, P0 - .2); top_(.03, '#10233f', .07, .14, .08, topM); top_(.03, '#10233f', -.02, .16, .09, topM);
  skorB = tuval(256, 128, function () { }); koy(new T.PlaneGeometry(1.2, .6), new T.MeshBasicMaterial({ map: skorB }), BX, 2.35, P1 + .72, PI); bSkor('Hazır');
  L.nokta({ pos: [BX, 0, P0 - .5], r: 1.2, etiket: 'Bowling topu at', ikon: '🎳', kosul: function () { return !bt; }, ac: function () { var b = ben(); if (!b) return; var ac = Math.max(-.22, Math.min(.22, Math.atan2(sin(b.yon), cos(b.yon)))), x = Math.max(BX - .8, Math.min(BX + .8, b.pos.x)), a = [+x.toFixed(2), +ac.toFixed(3)]; at(a, L.benId); L.yolla({ bw: a }); b.oyna && b.oyna('it', { tek: true }); } });
}
function bSkor(y) { var g = skorB.g; g.fillStyle = '#2a1840'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ffd23f'; g.font = "800 54px 'Baloo 2',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(y, 128, 68, 240); skorB.needsUpdate = true; }
function at(a, kim) { if (bt) return; pinler(); bt = { x: a[0], z: P0, vx: sin(a[1]) * 6, vz: cos(a[1]) * 6, t: 4.2, kim: kim }; L.ses('zipla'); bSkor('...'); }
function bowlingAdim(dt) {
  if (!bt) return; bt.t -= dt;
  for (var n = 0; n < 3; n++) {
    var h = dt / 3; if (bt.z < P1 + .5) { bt.x += bt.vx * h; bt.z += bt.vz * h; }
    if (Math.abs(bt.x - BX) > .86) { bt.x = BX + Math.sign(bt.x - BX) * .86; bt.vx *= -.6; }
    lab.forEach(function (p, i) {
      p.x += p.vx * h; p.z += p.vz * h; p.vx *= 1 - 3 * h; p.vz *= 1 - 3 * h; p.x = Math.max(BX - .95, Math.min(BX + .95, p.x));
      var carp = function (q, R, kuvvet) { var dx = p.x - q.x, dz = p.z - q.z, d = hypot(dx, dz); if (d < R && d > .001) { var v = hypot(q.vx, q.vz); if (v < .35) return; if (!p.dus) L.ses('carp', .35); p.dus = p.dus || .001; p.yx = dx / d; p.yz = dz / d; p.vx += dx / d * v * kuvvet; p.vz += dz / d * v * kuvvet; p.x = q.x + dx / d * R; p.z = q.z + dz / d * R; } };
      if (bt.z < P1 + .5) carp(bt, .29, .55); lab.forEach(function (q, j) { if (j !== i && q.dus) carp(q, q.dus > .5 ? .42 : .2, .5); });
    });
  }
  topM.position.set(bt.x, .25, bt.z); topM.rotation.x += hypot(bt.vx, bt.vz) * dt * 5;
  lab.forEach(function (p) { if (p.dus) p.dus = Math.min(1, p.dus + dt * 4); p.m.position.set(p.x, p.dus * .06, p.z); if (p.dus) p.m.rotation.set((p.yz || 0) * p.dus * 1.5, 0, -(p.yx || 0) * p.dus * 1.5); });
  if (bt.t <= 0) { var say = lab.filter(function (p) { return p.dus; }).length; bSkor(say === 10 ? 'STRIKE!' : say + ' devrildi'); if (bt.kim === L.benId) { L.bildir(say === 10 ? 'STRIKE! Hepsi devrildi' : say + ' lobut devirdin', say >= 8 ? 'altin' : undefined); if (say === 10) { L.ses('trambolin'); L.odul(3, 'Bowling strike'); } } topM.position.set(BX, .25, P0 - .2); bt = null; }
}

/* ---------- 2) köstebek vur ---------- */
var KX = 6.2, KZ = 11.4, delik = [], ko = null, koT, koSon = -1;
function kostebek() {
  kutu(3.4, .12, 3.4, '#5f9a4a', KX, .02, KZ); yazi('KÖSTEBEK VUR', KX, 2.3, KZ + 2, PI, 3, '#fff', '#5f8f3a'); [-1.4, 1.4].forEach(function (k) { sil(.05, .05, 2.3, '#6b4a32', KX + k, 1.15, KZ + 2.02, 8); });
  for (var i = 0; i < 9; i++) { var x = KX + (i % 3 - 1) * 1.05, z = KZ + (Math.floor(i / 3) - 1) * 1.05; var h = koy(new T.TorusGeometry(.3, .07, 8, 24), mz('#6b4a32'), x, .09, z); h.rotation.x = PI / 2; var d = koy(new T.CircleGeometry(.29, 20), isik('#2a1b10'), x, .086, z); d.rotation.x = -PI / 2;
    var g = new T.Group(); g.position.set(x, -.5, z); var gv = sil(.2, .23, .34, '#8a5a3a', 0, .17, 0, 18, g); top_(.2, '#8a5a3a', 0, .34, 0, g); top_(.07, '#ff9fb4', 0, .34, -.19, g); [-.08, .08].forEach(function (k) { top_(.03, '#15101a', k, .44, -.16, g); }); kutu(.08, .08, .03, '#fff', 0, .24, -.2, 0, g); grup.add(g); delik.push({ x: x, z: z, g: g, v: 0 }); }
  koT = tuval(512, 128, function () { }); koy(new T.PlaneGeometry(2.2, .55), new T.MeshBasicMaterial({ map: koT }), KX, 1.55, KZ + 1.98, PI); koSkor('Başlatmak için E');
  L.nokta({ pos: [KX - 2.2, 0, KZ], r: 1.1, etiket: 'Köstebek Vur başlat', ikon: '🔨', kosul: function () { return !ko; }, ac: function () { var s = 1 + (Math.random() * 1e6 | 0); koBasla(s, L.benId); L.yolla({ ko: s }); L.bildir('Kafasını çıkaranın üstüne atla ya da bas!'); } });
}
function koSkor(y) { var g = koT.g; g.fillStyle = '#2a1840'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#ffd23f'; g.font = "800 52px 'Baloo 2',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(y, 256, 68, 490); koT.needsUpdate = true; }
function koBasla(seed, kim) { var s = seed; ko = { t: 30, kim: kim, sk: 0, bek: .4, r: function () { s = s * 16807 % 2147483647; return s / 2147483647; } }; L.ses('kon'); }
function koAdim(dt) {
  delik.forEach(function (d) { if (d.v > 0) d.v -= dt; d.g.position.y += (((d.v > 0) ? .08 : -.5) - d.g.position.y) * Math.min(1, dt * 14); });
  if (!ko) return; ko.t -= dt; if ((ko.bek -= dt) <= 0) { var d = delik[Math.floor(ko.r() * 9)]; if (d.v <= 0) d.v = .8 + ko.r() * .5; ko.bek = .35 + ko.r() * .35; }
  L.oyuncular.forEach(function (p, id) { delik.forEach(function (d) { if (d.v > .05 && hypot(p.pos.x - d.x, p.pos.z - d.z) < .42 && p.pos.y < .5) { d.v = 0; ko.sk++; if (id === L.benId) L.ses('carp', .6); } }); });
  var sn = Math.ceil(ko.t); if (sn !== koSon || ko.sk !== ko.son) { koSon = sn; ko.son = ko.sk; koSkor('Puan ' + ko.sk + '  ·  ' + Math.max(0, sn) + ' sn'); }
  if (ko.t <= 0) { var yeni = ko.kim === L.benId && rekor('kostebek', ko.sk); koSkor('Bitti! ' + ko.sk + ' puan'); if (ko.kim === L.benId) { L.bildir('Köstebek: ' + ko.sk + ' puan' + (yeni ? ' · yeni rekor!' : ''), 'altin'); if (ko.sk >= 12) L.odul(3, 'Köstebek ustası'); } ko = null; delik.forEach(function (d) { d.v = 0; }); }
}

/* ---------- 3) renk pisti ---------- */
var RX = 0, RZ = 17.6, karo = [], rp = null, rpT;
var RENKLER = ['#c8705f', '#d9b15a', '#4f9a86', '#5f86b0'];
function renkPisti() {
  for (var i = 0; i < 16; i++) { var x = RX + (i % 4 - 1.5) * 1.05, z = RZ + (Math.floor(i / 4) - 1.5) * 1.05, m = new T.MeshBasicMaterial({ color: C('#4a3a6a') }); koy(new T.BoxGeometry(.98, .05, .98), m, x, .028, z); karo.push({ x: x, z: z, m: m }); }
  rpT = tuval(512, 128, function () { }); koy(new T.PlaneGeometry(2.6, .65), new T.MeshBasicMaterial({ map: rpT }), RX, 2.2, Z1 - .1, PI); rSkor('RENK PİSTİ');
  L.nokta({ pos: [RX - 2.9, 0, RZ], r: 1.1, etiket: 'Renk Pisti başlat', ikon: '🌈', kosul: function () { return !rp; }, ac: function () { var s = 1 + (Math.random() * 1e6 | 0); rBasla(s, L.benId); L.yolla({ rp: s }); L.bildir('Parlayan kareye koş!'); } });
}
function rSkor(y) { var g = rpT.g; g.fillStyle = '#2a1840'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#4f9a86'; g.font = "800 54px 'Baloo 2',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(y, 256, 68, 490); rpT.needsUpdate = true; }
function rBasla(seed, kim) { var s = seed; rp = { t: 25, kim: kim, sk: 0, hedef: 0, r: function () { s = s * 16807 % 2147483647; return s / 2147483647; } }; rHedef(); }
function rHedef() { var y; do { y = Math.floor(rp.r() * 16); } while (y === rp.hedef); rp.hedef = y; rp.renk = RENKLER[Math.floor(rp.r() * 4)]; }
function rAdim(t) {
  var bas = {}; L.oyuncular.forEach(function (p) { if (p.pos.y < .4) karo.forEach(function (k, i) { if (Math.abs(p.pos.x - k.x) < .5 && Math.abs(p.pos.z - k.z) < .5) bas[i] = 1; }); });
  karo.forEach(function (k, i) { var c = rp ? (i === rp.hedef ? rp.renk : '#2c2622') : bas[i] ? '#ffffff' : RENKLER[(i + Math.floor(i / 4) + Math.floor(t * 1.5)) % 4]; var q = C(c); if (!rp && !bas[i]) q.multiplyScalar(.45); else if (rp && i === rp.hedef) q.multiplyScalar(.85 + .35 * sin(t * 12)); k.m.color.copy(q); });
  if (!rp) return; rp.t -= L.d.dt; if (bas[rp.hedef]) { rp.sk++; L.ses('kon'); rHedef(); }
  rSkor('Puan ' + rp.sk + '  ·  ' + Math.max(0, Math.ceil(rp.t)) + ' sn');
  if (rp.t <= 0) { var yeni = rp.kim === L.benId && rekor('renk', rp.sk); rSkor('Bitti! ' + rp.sk + ' puan'); if (rp.kim === L.benId) { L.bildir('Renk Pisti: ' + rp.sk + ' puan' + (yeni ? ' · yeni rekor!' : ''), 'altin'); if (rp.sk >= 14) L.odul(3, 'Renk Pisti ustası'); } rp = null; }
}

/* ---------- 4) balonlar ---------- */
function balonBahcesi() {
  var R = ['#b86a55', '#ffd451', '#4f9a86', '#7fb8ff', '#ff9fc4', '#b99bff'];
  for (var i = 0; i < 12; i++) { var g = new T.Group(); var t = top_(.26, R[i % 6], 0, 0, 0, g); t.scale.y = 1.2; sil(.004, .004, .5, '#ddd', 0, -.55, 0, 4, g); grup.add(g); balonlar.push({ g: g, x: -1.5 + (i % 4) * 1.15 + sin(i * 7) * .3, z: 10 + Math.floor(i / 4) * 1.15, y: 1.2 + (i % 3) * .3, t: 0, renk: R[i % 6] }); }
}
var patlak = [], patladiSay = 0;
function balonAdim(dt, t) {
  var b = ben();
  balonlar.forEach(function (q, i) {
    if (q.t > 0) { q.t -= dt; q.g.visible = false; return; } q.g.visible = true; q.g.position.set(q.x + sin(t * .7 + i) * .15, q.y + sin(t * 1.3 + i * 2) * .12, q.z);
    if (b && hypot(b.pos.x - q.g.position.x, b.pos.z - q.g.position.z) < .45 && b.pos.y + 1.7 > q.g.position.y - .3 && b.pos.y < q.g.position.y) { patlat(i); L.yolla({ bl: i }); patladiSay++; if (patladiSay % 12 === 0) L.odul(2, '12 balon patlattın'); }
  });
  for (var i = patlak.length - 1; i >= 0; i--) { var p = patlak[i]; p.t -= dt; p.v[1] -= 6 * dt; p.m.position.x += p.v[0] * dt; p.m.position.y += p.v[1] * dt; p.m.position.z += p.v[2] * dt; if (p.t <= 0) { grup.remove(p.m); p.m.geometry.dispose(); patlak.splice(i, 1); } }
}
function patlat(i) { var q = balonlar[i]; if (!q || q.t > 0) return; q.t = 6; L.ses('top'); for (var j = 0; j < 12; j++) { var m = koy(new T.BoxGeometry(.07, .02, .07), isik(q.renk), q.g.position.x, q.g.position.y, q.g.position.z); patlak.push({ m: m, v: [(Math.random() - .5) * 3, Math.random() * 3, (Math.random() - .5) * 3], t: .7 }); } }

/* ---------- geniş alan: trambolinler, top havuzu, dans pisti, atlıkarınca ---------- */
var TRAM = [[-11.4, 14], [-11.4, 17.2], [-11.4, 20.4]], dans = [], atli, spot = [];
function genisAlan() {
  TRAM.forEach(function (p, i) { var x = p[0], z = p[1]; var h = koy(new T.TorusGeometry(1.05, .16, 12, 36), mz(['#b86a55', '#4f9a86', '#5a4a86'][i]), x, .16, z); h.rotation.x = PI / 2; var m = koy(new T.CircleGeometry(1, 32), mz('#241a3d', { roughness: .4 }), x, .15, z); m.rotation.x = -PI / 2; var y = koy(new T.RingGeometry(.35, .45, 24), isik('#ffd451'), x, .156, z); y.rotation.x = -PI / 2; });
  yazi('TRAMBOLİN', -X + .08, 2.6, 17.2, PI / 2, 3.2, '#fff', '#3d6f8c');
  /* dans pisti ve DJ köşesi */
  for (var i = 0; i < 30; i++) { var m = new T.MeshBasicMaterial({ color: C('#2c2622') }); koy(new T.BoxGeometry(1.14, .03, 1.14), m, (i % 6 - 2.5) * 1.18, .016, 22.4 + Math.floor(i / 6) * 1.18); dans.push(m); }
  kutu(3, 1, .8, '#2a1840', 0, .5, Z1 - 1); kutu(3.2, .08, .9, '#ffd23f', 0, 1.03, Z1 - 1); [-.8, .8].forEach(function (k) { sil(.36, .36, .05, '#111118', k, 1.1, Z1 - 1, 24); sil(.08, .08, .06, '#b86a55', k, 1.12, Z1 - 1, 16); }); [-2.3, 2.3].forEach(function (k) { kutu(1, 2.2, .8, '#1c1430', k, 1.1, Z1 - .8); [.6, 1.6].forEach(function (y) { var c = koy(new T.CircleGeometry(.32, 24), mz('#4a3a6a'), k, y, Z1 - 1.21, PI); }); }); engel(-2.8, 2.8, Z1 - 1.45, Z1, 2.2);
  L.nokta({ pos: [0, 0, 24.8], r: 2.2, etiket: 'Dans et', ikon: '🕺', ac: function () { var b = ben(); if (!b) return; if (L.oyna) { L.oyna(L.benId, 'dans'); L.yolla && L.yolla({ dn: 1 }); } if (B.ucur) B.ucur(L.benId, '🎶'); L.ses('kon'); } });
}
function genisAdim(dt, t) {
  var b = ben();
  if (b && b.pos.y < .12 && TRAM.some(function (p) { return hypot(b.pos.x - p[0], b.pos.z - p[1]) < .95; })) { b.hiz.y = 7.2; b.yer = false; L.ses('trambolin', .5); }
  dans.forEach(function (m, i) { var c = C(RENKLER[(i + Math.floor(i / 6) + Math.floor(t * 2.2)) % 4]); m.color.copy(c.multiplyScalar((i + Math.floor(t * 2.2)) % 3 ? .35 : .95)); });
  spot.forEach(function (s_, i) { s_.rotation.z = sin(t * 1.4 + i * 1.7) * .45; s_.rotation.x = cos(t * 1.1 + i) * .25; });
  if (atli) { atli.rotation.y += dt * .45; atli.hayvan.forEach(function (g, i) { g.position.y = .95 + sin(t * 2 + i * 1.3) * .2; }); }
}

/* ---------- süs eşyaları ---------- */
function atari(x, z, ry, renk, ad, k) {
  var g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; kutu(.85, 1.1, .75, renk, 0, .55, 0, 0, g); kutu(.85, .9, .5, renk, 0, 1.55, -.12, 0, g); var p = kutu(.8, .08, .45, '#2a1840', 0, 1.12, .25, 0, g); p.rotation.x = .25;
  sil(.02, .02, .14, '#ddd', -.18, 1.22, .28, 8, g); top_(.05, '#a5473c', -.18, 1.3, .28, g); [.08, .22].forEach(function (i) { sil(.045, .045, .04, '#ffd23f', i, 1.18, .3, 12, g); });
  var tx = tuval(128, 96, function () { }); var e = koy(new T.PlaneGeometry(.68, .5), new T.MeshBasicMaterial({ map: tx }), 0, 1.6, .135, 0, g); e.rotation.x = -.08; ekranlar.push({ t: tx, k: k });
  var bas = tuval(256, 64, function (c) { c.fillStyle = '#ffd23f'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#2a1840'; c.font = "800 38px 'Baloo 2',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ad, 128, 35); });
  koy(new T.PlaneGeometry(.82, .2), new T.MeshBasicMaterial({ map: bas }), 0, 2.1, .14, 0, g); grup.add(g); direk(x, z, .5, 2.4);
}
function ekranCiz(t) {
  ekranlar.forEach(function (e) { var g = e.t.g, i; g.fillStyle = '#140c28'; g.fillRect(0, 0, 128, 96);
    if (e.k === 0) { for (i = 0; i < 6; i++) { g.fillStyle = RENKLER[i % 4]; g.fillRect((i * 27 + t * 40) % 128, 12 + i * 11, 14, 6); } g.fillStyle = '#fff'; g.fillRect(56, 82, 16, 8); }
    else if (e.k === 1) { g.fillStyle = '#4f9a86'; for (i = 0; i < 7; i++) g.fillRect(20 + ((Math.floor(t * 5) - i + 70) % 10) * 9, 40 + Math.round(sin((Math.floor(t * 5) - i) * .6) * 2) * 9, 8, 8); g.fillStyle = '#b86a55'; g.fillRect(104, 22, 8, 8); }
    else { var x = 8 + Math.abs((t * 60) % 224 - 112), y = 8 + Math.abs((t * 43) % 160 - 80); g.fillStyle = '#ffd451'; g.fillRect(x, y, 8, 8); g.fillStyle = '#fff'; g.fillRect(2, y - 10, 5, 26); g.fillRect(121, y - 14, 5, 26); }
    e.t.needsUpdate = true; });
}
function susler() {
  atari(.6 - X, 9, PI / 2, '#a5473c', 'UZAY', 0); atari(.6 - X, 10.2, PI / 2, '#2f7fd8', 'BOMBA', 1); atari(.6 - X, 11.4, PI / 2, '#3fae8a', 'DRİFT', 2);
  
  ['nova','usta','kaydir'].forEach(function(id,i){
    L.nokta({pos:[-12.3,0,9+1.2*i],r:1.35,ikon:'🕹️',etiket:['Gece Filosu','Bomba Ustası','Drift Gecesi'][i],ac:function(){BVUygulama.makine(id)}});
  });
  /* akvaryum */
  kutu(2.6, .8, .7, '#6b4a32', -3.6, .4, Z1 - .5); var cam = koy(new T.BoxGeometry(2.4, 1.1, .55), new T.MeshStandardMaterial({ color: C('#6fd0ff'), transparent: true, opacity: .34, roughness: .05 }), -3.6, 1.35, Z1 - .5); cam.renderOrder = 2; kutu(2.5, .08, .62, '#33334a', -3.6, 1.94, Z1 - .5);
  for (var i = 0; i < 14; i++) top_(.06 + (i % 3) * .02, ['#c8b08a', '#8d93a6', '#d9a25a'][i % 3], -4.7 + i * .17, .84, Z1 - .5 + sin(i * 5) * .15);
  for (i = 0; i < 5; i++) { var yos = sil(.02, .045, .4 + (i % 3) * .15, '#3f9a5a', -4.6 + i * .5, 1.05, Z1 - .42, 6); yos.rotation.z = sin(i * 3) * .2; }
  for (i = 0; i < 6; i++) { var g = new T.Group(); var gv = top_(.09, ['#ff8a2a', '#ffd451', '#ff5a7a'][i % 3], 0, 0, 0, g); gv.scale.set(1.5, 1, .6); var ku = koy(new T.ConeGeometry(.07, .12, 4), mz('#ff8a2a'), -.17, 0, 0, 0, g); ku.rotation.z = -PI / 2; grup.add(g); baliklar.push({ g: g, f: i * 1.7, y: 1.05 + (i % 4) * .2 }); }
  direk(-4.4, Z1 - .5, .55, 2); direk(-3.6, Z1 - .5, .55, 2); direk(-2.8, Z1 - .5, .55, 2);
  /* Kapsül Avı kabini vinc.js içinde. */
  /* müzik kutusu */
  var jx = X - .6, jz = 20.6; kutu(.7, 1.3, 1.2, '#b4483a', jx, .65, jz); var ust = koy(new T.CylinderGeometry(.6, .6, .7, 24, 1, false, 0, PI), mz('#ffd23f'), jx, 1.3, jz); ust.rotation.set(PI / 2, 0, PI / 2); [-.35, 0, .35].forEach(function (k, i) { koy(new T.SphereGeometry(.09, 10, 8), isik(RENKLER[i]), jx - .37, .95, jz + k); }); kutu(.02, .4, .8, '#2a1840', jx - .36, .45, jz); engel(jx - .45, jx + .4, jz - .65, jz + .65, 1.9);
  var sn = 0; L.nokta({ pos: [jx - 1.1, 0, jz], r: 1.1, etiket: 'Müzik kutusu', ikon: '🎵', ac: function () { if (performance.now() - sn < 1500) return; sn = performance.now(); [0, 1, 2, 3, 4, 5].forEach(function (i) { setTimeout(function () { L.ses('kon', .5); if (B.ucur) B.ucur(L.benId, i % 2 ? '🎵' : '🎶'); }, i * 260); }); } });
  /* armut minderler: oturulabilir */
  [[6.2, 19.4, '#4a1650'], [-4.2, 20.4, '#2f8a45']].forEach(function (p) {
    var x = p[0], z = p[1], yon = Math.atan2(0 - x, 14 - z), g = new T.Group(); g.position.set(x, .03, z); g.rotation.y = yon; var m = top_(.55, p[2], 0, .26, 0, g); m.scale.set(1, .6, 1); var a = top_(.36, p[2], 0, .55, -.3, g); a.scale.set(1.1, 1, .7); grup.add(g);
    var i = L.sandalye.push({ m: g, x: x, z: z, yon: yon, kim: null }) - 1, s = L.sandalye[i];
    L.nokta({ pos: [x + sin(yon) * .7, 0, z + cos(yon) * .7], r: .85, etiket: 'Mindere otur', ikon: '🛋️', kosul: function () { return !s.kim; }, ac: function () { if (L.otur(i)) L.bildir('Kalkmak için yürü'); } });
  });
  /* bitkiler, halı, kupa rafı */
  [[.7 - X, Z1 - .7], [X - .7, Z1 - .7], [.6 - X, 7.9], [X - .6, 7.9], [2.4, 8]].forEach(function (p) { sil(.28, .2, .5, '#c9704a', p[0], .25, p[1]); for (var i = 0; i < 7; i++) { var y = top_(.2, i % 2 ? '#3f9a5a' : '#54b06a', p[0] + cos(i * 2.4) * .18, .65 + i * .09, p[1] + sin(i * 2.4) * .18); y.scale.set(1, .6, 1); } direk(p[0], p[1], .32, 1.6); });
  var hali = koy(new T.CircleGeometry(2.3, 40), mz('#3f7a3c'), 4.7, .012, 14.6); hali.rotation.x = -PI / 2; var h2 = koy(new T.RingGeometry(1.7, 2, 40), mz('#d9d2a8'), 4.7, .016, 14.6); h2.rotation.x = -PI / 2;
  kutu(2.4, .08, .4, '#8a5a3a', -X + .25, 2.1, 17, PI / 2); [-.8, 0, .8].forEach(function (k, i) { var x = -X + .3, z = 17 + k; sil(.05, .09, .12, '#ffd23f', x, 2.2, z, 12); sil(.14, .06, .2, ['#ffd23f', '#dfe6f0', '#e0955a'][i], x, 2.37, z, 14); });
  /* bilardo masası (süs) */
  var bx = 4.7, bz = 14.6; kutu(2.3, .16, 1.3, '#6b4228', bx, .78, bz); kutu(2.1, .02, 1.1, '#1f8a5a', bx, .87, bz); [-1, 1].forEach(function (a) { [-.5, .5].forEach(function (b2) { sil(.08, .06, .7, '#4a2c18', bx + a, .35, bz + b2, 10); }); });
  [[-.5, 0, '#fff8ef'], [.35, 0, '#a5473c'], [.47, .08, '#ffd451'], [.47, -.08, '#2f7fd8'], [.59, 0, '#5a4a86'], [.59, .16, '#ff8a2a']].forEach(function (p) { top_(.055, p[2], bx + p[0], .94, bz + p[1]); }); engel(bx - 1.2, bx + 1.2, bz - .7, bz + .7, .9);
}

B.eklenti({
  ad: 'salon2',
  kur: function (l) {
    L = l; grup = new T.Group(); L.sahne.add(grup);
    kapiAc(L.sahne); oda(); bowling(); kostebek(); renkPisti(); susler(); genisAlan();
  },
  kare: function (dt, t) {
    var b = ben(); if (!b) return; var yakin = b.pos.z > 2; grup.visible = yakin || (L.km && b.pos.x < 9);
    bowlingAdim(dt); koAdim(dt); if (b.pos.z < 7 && !ko && !rp) return;
    rAdim(t); balonAdim(dt, t); genisAdim(dt, t); if(!sakin)sahneAtim(t);
    donen.forEach(function (d) { d.rotation.y += dt * .8; });
    baliklar.forEach(function (f, i) { var a = t * (.35 + i * .04) + f.f; f.g.position.set(-3.6 + sin(a) * 1, f.y + sin(t + i) * .05, Z1 - .5 + sin(a * 2) * .1); f.g.rotation.y = cos(a) > 0 ? 0 : PI; });

    if ((this.e = (this.e || 0) - dt) < 0) { this.e = .1; ekranCiz(t); }
  },
  mesaj: function (kim, m) {
    if (!m) return;
    if (m.bw && m.bw.length === 2) at([+m.bw[0], +m.bw[1]], kim);
    if (m.ko && !ko) koBasla(+m.ko, kim);
    if (m.rp && !rp) rBasla(+m.rp, kim);
    if (m.bl != null) patlat(+m.bl);
    if (m.dn && L.oyna) L.oyna(kim, 'dans');
  }
});
window.BVSalon2 = { bowling: function (a) { at(a, B.d.benId); }, kostebek: function () { koBasla(5, B.d.benId); }, renk: function () { rBasla(5, B.d.benId); } };
})();
