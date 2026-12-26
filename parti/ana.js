/* Parti Kupası · ana döngü: akış (host), ağ eşleme, kamera, girdi, sahne */
(function () {
'use strict';
const PK = window.PK, T = THREE, D = PK.D, K = PK.K, DT = PK.DT, kis = PK.kis, lerp = PK.lerp, Ag = PK.Ag, UI = PK.UI, C = PK.C;
const qs = new URLSearchParams(location.search), $ = s => document.querySelector(s);
const ST = PK.ST = { faz: 'yukle', kadro: [], mod: 'birey', tek: 'parkur', liste: [], tur: 0, top: 7, oyun: null, tohum: 1, hazir: {}, oy: {}, aday: [], sonuc: null, son: false, kal: 0, dolu: 8, bot: true };
const oku = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }, yaz = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
PK.oku = oku; PK.yaz = yaz;
const host = () => Ag.rol !== 'katil'; let ben = 0, O = null, bitis = 0, hizT = 1; PK.host = host; PK.ben = () => ben; PK.dunya = () => O;

/* ---------- çizer ---------- */
const mobil = matchMedia('(pointer:coarse)').matches; let kal = bvEk.ayar.kaliteElle || oku('pk_kalite', '') || (mobil ? 'orta' : 'yuksek'); let bakis = 0; PK.mobil = mobil;
const tuval = $('#tuval'), cizer = new T.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' }); PK.cizer = cizer;
cizer.outputEncoding = T.sRGBEncoding; cizer.toneMapping = T.ACESFilmicToneMapping; cizer.toneMappingExposure = .92; cizer.shadowMap.enabled = true; cizer.shadowMap.type = T.PCFSoftShadowMap; cizer.info.autoReset = false;
const kam = PK.kam = new T.PerspectiveCamera(40, 1, .1, 400); let oran = 1;
function boyut() { const w = innerWidth, h = innerHeight; oran = Math.min(devicePixelRatio || 1, kal === 'yuksek' ? 1.35 : kal === 'orta' ? 1.15 : 1, Math.sqrt((kal === 'yuksek' ? 2.6e6 : kal === 'orta' ? 1.8e6 : 1.1e6) / Math.max(1, w * h))); cizer.setPixelRatio(oran * (PK.olcek || 1)); cizer.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); }
addEventListener('resize', boyut);

/* ---------- sahne ---------- */
let sahne = null, ort = null, fx = null, kar = [], blob = null, halka = null, ok = null, shake = 0, benH = null; const m4 = new T.Matrix4(), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), q0 = new T.Quaternion();
function temizle() { if (O) { try { O.kapat(); } catch (e) {} O = null; } if (sahne) { sahne.traverse(o => { if (o.geometry && !o.isSkinnedMesh) o.geometry.dispose(); if (o.material && o.material !== PK.ortakM() && !o.isSkinnedMesh && !o.material.kalici) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } if (o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } }); if (sahne.environment) sahne.environment.dispose(); if (sahne.su && sahne.su.rt) sahne.su.rt.dispose(); } kar.forEach(k => k && k.at()); kar = []; sahne = null; UI.etiketSil(); }
function sahneAc(ortam) { if (PK.islakU) PK.islakU.value = 0; sahne = new T.Scene(); ort = PK.ortamKur(sahne, ortam, kal); sahne.environment = PK.cevre(cizer, ort); fx = PK.fx = new PK.Efekt(sahne); const tx = (f) => { const c = document.createElement('canvas'); c.width = c.height = 128; f(c.getContext('2d')); const t = new T.CanvasTexture(c); return t; };
  const g = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mk = (t, n) => { const m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, fog: false }), n); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.frustumCulled = false; m.renderOrder = 2; m.count = 0; sahne.add(m); return m; };
  blob = mk(tx(c => { const r = c.createRadialGradient(64, 64, 4, 64, 64, 60); r.addColorStop(0, 'rgba(10,20,40,.5)'); r.addColorStop(.55, 'rgba(10,20,40,.26)'); r.addColorStop(1, 'rgba(10,20,40,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); }), 8);
  halka = mk(tx(c => { c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); c.arc(64, 64, 54, 0, 7); c.stroke(); c.globalAlpha = .25; c.fillStyle = '#fff'; c.fill(); }), 8);
  benH = new T.Mesh(new T.RingGeometry(.64, .8, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff2a8', transparent: true, depthWrite: false, fog: false, toneMapped: false })); benH.visible = false; benH.renderOrder = 3; sahne.add(benH); ok = new T.Mesh(new T.ConeGeometry(.17, .3, 4), new T.MeshBasicMaterial({ color: '#fff', fog: false })); ok.rotation.x = Math.PI; ok.visible = false; sahne.add(ok); }
function karlar(kadro, tuy) { kar = kadro.map(b => { const k = new PK.Karakter(b.hayvan, PK.RENK[b.renk], b.ton, tuy); sahne.add(k.kok); return k; }); }

/* portreler: gerçek modelden küçük resim */
const PORT = {}; PK.portre = b => PORT[b.hayvan + b.renk + b.ton];
function portreler() { const eksik = ST.kadro.filter(b => !PK.portre(b)); if (!eksik.length || !PK.varHayvan) return; const s = new T.Scene(), c = new T.PerspectiveCamera(26, 1, .1, 20), rt = new T.WebGLRenderTarget(160, 160); rt.texture.encoding = T.sRGBEncoding; s.add(new T.HemisphereLight(0xffffff, 0xd8c0a8, 1)); const l = new T.DirectionalLight(0xfff0dd, 1.9); l.position.set(2, 3, 4); s.add(l); const px = new Uint8Array(160 * 160 * 4), cv = document.createElement('canvas'); cv.width = cv.height = 160; const x = cv.getContext('2d'), tm = cizer.toneMapping; cizer.toneMapping = T.NoToneMapping; const cc = new T.Color(), ca = cizer.getClearAlpha(); cizer.getClearColor(cc); cizer.setClearColor(0, 0);
  for (const b of eksik) { const k = new PK.Karakter(b.hayvan, PK.RENK[b.renk], b.ton, 'orta'); s.add(k.kok); const d = duruk(0, 0, 0, .25); for (let i = 0; i < 4; i++) k.kare(d, .016); c.position.set(.35, 1.45, 3.1); c.lookAt(0, 1.27, 0); cizer.setRenderTarget(rt); cizer.clear(); cizer.render(s, c); cizer.readRenderTargetPixels(rt, 0, 0, 160, 160, px); cizer.setRenderTarget(null); const id = x.createImageData(160, 160); for (let y = 0; y < 160; y++) id.data.set(px.subarray(y * 640, y * 640 + 640), (159 - y) * 640); x.putImageData(id, 0, 0); PORT[b.hayvan + b.renk + b.ton] = cv.toDataURL(); k.at(); }
  cizer.toneMapping = tm; cizer.setClearColor(cc, ca); rt.dispose(); }
const duruk = (x, y, z, yaw) => ({ x, y: y + K.YUK, z, q: new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), yaw), v: new T.Vector3(), durum: 0, yerde: true, egik: 0, itT: 9, tuttugu: -1, zy: y });

/* ---------- menü / kürsü sahnesi ---------- */
let vitrin = null;
function vitrinKur(tip) {
  temizle(); sahneAc(tip === 'kursu' ? 'aksam' : 'gunduz'); if(tip==='menu'&&ST.mod==='pm'&&PK.parkur?.iskele){
    vitrin={tip,t:0,sira:[],...PK.parkur.iskele(sahne,ort,kal)};
    vitrinDiz();return;
  }
  const y = new PK.Yapi(), r = PK.zar(4), Q = PK.dekor;
  y.donel([[0, 0], [5.8, 0], [6.5, -.12], [6.7, -.5], [6.1, -1.4], [4.2, -2.6], [0, -3.4]], '#8cc65c', { seg: 48, alt: 0, pz: .95, f(c, a, b) { if (b < -.3) c.set(b < -1.2 ? '#a97b56' : '#cf9f6c').convertSRGBToLinear(); } });
  Q.cember(7, 4.6, 5.6, r, (x, z) => { if (z > 1) return; r() < .5 ? Q.agac(y, [x, 0, z], .8 + r() * .3, r) : Q.cam(y, [x, 0, z], .9 + r() * .4, r); }); Q.cember(16, 3.6, 6, r, (x, z) => { if (r() < .4) Q.cicek(y, [x, 0, z], 1, r.sec(['#ff8ac2', '#fff', '#ffc531', '#b57bff'])); else Q.ot(y, [x, 0, z], 1.1, r); }); Q.kaya(y, [4.9, 0, 2], .5, r); Q.mantar(y, [-4.6, 0, 1.9], 1.1); Q.mantar(y, [-4, 0, 2.5], .65, '#ffb13d');
  Q.fener(y, [-3.6, 0, -2.6], 2.6); Q.fener(y, [3.6, 0, -2.6], 2.6); Q.ip(y, [-3.6, 2.95, -2.6], [3.6, 2.95, -2.6], 15, PK.RENK, .7);
  if (tip === 'kursu') { [[0, 1.15, '#ffc531'], [-1.75, .75, '#d9e2ea'], [1.75, .5, '#e39a5c']].forEach(([x, h, c]) => { y.kutu([1.6, h, 1.5], '#fff6e6', { p: [x, h / 2, -.2], r: .12, alt: .15 }); y.kutu([1.68, .12, 1.58], c, { p: [x, h, -.2], r: .05 }); }); }
  const su = sahne.su = PK.su(sahne, ort, { y: -2.1, ayna: kal === 'yuksek', dalga: .16 }); Q.cember(12, 22, 48, r, (x, z) => { if (z > 8) return; const R = 3 + r() * 4; y.kaya(R, '#8cc65c', { p: [x, -2.4, z], s: [1.2, .45, 1], alt: 0, pz: 1, f(c, a, b) { if (b < R * .12) c.set('#d8b384').convertSRGBToLinear(); } }, r); for (let i = 0; i < 3; i++) Q.cam(y, [x + (r() - .5) * R, -2.4 + R * .36, z + (r() - .5) * R], 1.2 + r(), r); }); sahne.add(y.mesh());
  vitrin = { tip, t: 0, su, sira: [] }; vitrinDiz();
}
function vitrinDiz() { if (!vitrin) return; kar.forEach(k => k.at()); karlar(ST.kadro, kal === 'yuksek' ? 'orta' : null); const n = ST.kadro.length;
  if(vitrin.kare){
    vitrin.sira=ST.kadro.map((b,i)=>{
      const j=i%4, k=Math.min(4,n-4*Math.floor(i/4));
      return duruk((j-(k-1)*.5)*1.63,0,i<4?1.18:-.98,-.18);
    });
    return;
  }
  if (vitrin.tip === 'kursu') { const s = siraliKadro(); vitrin.sira = ST.kadro.map(b => { const i = s.indexOf(b), h = [1.21, .81, .56][i]; const p = i < 3 ? [[0, h, -.2], [-1.75, h, -.2], [1.75, h, -.2]][i] : [(i % 2 ? -1 : 1) * (3.05 + ((i - 3) >> 1) * 1), 0, .5 - ((i - 3) >> 1) * .35]; const d = duruk(p[0], p[1], p[2], -p[0] * .08); d.poz = i < 3 ? 'zafer' : i > n - 2 ? 'uzgun' : 'alkis'; return d; }); } else vitrin.sira = ST.kadro.map((b, i) => { const k = i - (n - 1) / 2, d = duruk(k * Math.min(1.2, 6.7 / n), 0, .8 - Math.abs(k) * .1 - (n > 6 && i % 2 ? .75 : 0), -k * .07); return d; }); }
function vitrinKare(dt) {
  vitrin.t += dt; const t = vitrin.t, ku = vitrin.tip === 'kursu', dik = kam.aspect < 1; kam.fov = 32; const R = (ku ? 9.2 : 12) * (dik ? 1.5 / Math.max(.46, kam.aspect) * .62 : 1), a = Math.sin(t * .16) * .16 + (dik || ku ? 0 : -.05);
  kam.position.set(Math.sin(a) * R, ku ? 2.7 : 2.35, Math.cos(a) * R); const kx = dik ? 0 : ku ? .7 : -2.75; kam.lookAt(kx, dik ? (ku ? .4 : -.55) : (ku ? 1.1 : 1), 0); kam.updateProjectionMatrix();
  if(vitrin.kare)vitrin.kare(kam,t);
  vitrin.sira.forEach((d, i) => { if (!kar[i]) return; const b = ST.kadro[i]; kar[i].poz = d.poz || (b && b.selam > t ? 'zafer' : null); kar[i].kare(d, dt); }); if (ku && Math.random() < dt * 9) fx.at((Math.random() - .5) * 7, 5, (Math.random() - .5) * 3, Math.random() - .5, -.6, Math.random() - .5, .06, PK.RENK[Math.random() * 8 | 0], 4.5, { g: .7, d: .4 });
  golgeler(vitrin.sira); ort.golge(0, 0, 0, 7.5); vitrin.su.kare(dt); ok.visible = false; benH.visible = false;
}
const siraliKadro = PK.siraliKadro = () => ST.kadro.slice().sort((a, b) => b.puan - a.puan || a.i - b.i);
function golgeler(L) { const n = Math.min(8, L.length); let k = 0; for (let i = 0; i < n; i++) { const s = L[i]; if (!s || s.gizli || s.gy == null && s.zy < -50) continue; const y = s.gy == null ? s.zy : s.gy, h = Math.max(0, s.y - .9 - y), r = kis(1.15 - h * .12, .45, 1.2); m4.makeScale(r, 1, r); m4.setPosition(s.x, y + .025, s.z); blob.setMatrixAt(k, m4); m4.makeScale(1.1, 1, 1.1); m4.setPosition(s.x, y + .03, s.z); halka.setMatrixAt(k, m4); const c = C(PK.RENK[O && O.renkler ? O.renkler[i] : O && O.takimli ? i % 2 : ST.kadro[i] ? ST.kadro[i].renk : 0]); halka.instanceColor.setXYZ(k, c.r, c.g, c.b); k++; } blob.count = halka.count = k; blob.instanceMatrix.needsUpdate = halka.instanceMatrix.needsUpdate = halka.instanceColor.needsUpdate = true; }

/* ---------- oyun dünyası ---------- */
const oynayan = () => ST.duel ? ST.kadro.slice(0, 2) : ST.kadro;   // 1'e 1'de şanslı kişi seyreder
let sn = [], iz = [], saat = 0, kc = null, kd = 14, gy = 0, sonD = 0, biri = 0, ofs = new T.Vector3(), gonT = 0, sonGir = '', agR = [], sesSay = -1;
function dunyaKur() {
  const m = PK.OYUN[ST.oyun], KD = oynayan(); temizle(); if (PK.ekTemizle) PK.ekTemizle(); vitrin = null; sahneAc(m.ortamSec ? m.ortamSec(ST.tohum) : m.ortam); O = new PK.Dunya({ tohum: ST.tohum, host: host(), ben, sahne, ort, kal, n: KD.length, kadro: KD, kam }); O.mod = Object.create(m); O.takimli = !!ST.takim; O.dur = true; O.cizer = cizer; O.efekt = fx; O.sarsil = g => { shake = Math.min(.5, Math.max(shake, g)); };
  O.kadro = KD; O.cizer = cizer; O.fx = olayFx; O.yerel = yerel; O.mod.kur(O); sahne.su = O.su; const kl = O.mod.kilik && O.mod.kilik(ST.tohum); karlar(KD.map((b, i) => kl ? O.mod.kilik(ST.tohum, i, KD) : O.renkler ? Object.assign({}, b, { renk: O.renkler[i] }) : ST.takim ? Object.assign({}, b, { renk: i % 2 ? 1 : 0 }) : b)); if (kar[ben] && !kl) kar[ben].cerceve(); O.kar = kar;
  KD.forEach((b, i) => { const p = O.oyuncu({ i, ad: b.ad, bot: b.bot && host(), takim: ST.takim ? i % 2 : undefined }, O.mod.dogum(O, i, KD.length)); p.R = duruk(0, 0, 0, 0); }); if (O.mod.basla) O.mod.basla(O);
  sn = []; iz = []; saat = 0; biri = 0; KA.a = 0; kc = null; gy = 0; ofs.set(0, 0, 0); shake = 0; bakis = 0; UI.etiketKur(KD.map((b, i) => O.renkler ? Object.assign({}, b, { renk: O.renkler[i] }) : ST.takim ? Object.assign({}, b, { renk: i % 2 ? 1 : 0 }) : b), ben); sesSay = -1; PK.fps = false;
}
PK.sars = g => { shake = Math.min(.5, Math.max(shake, g)); };
const poz = i => { const p = O && O.oy[i]; return p ? p.R : null; };
const uzakK = s => { const d = v1.set(s.x, s.y, s.z).distanceTo(kam.position); return kis(1.35 - d / 45, .25, 1); };
function yerel(ad, p, d) { const s = p.R, y = p.zy; if (ad === 'zipla') { PK.ses('zipla', uzakK(s) * (p.i === ben ? .9 : .45)); fx.toz(p.p.x, p.p.y - .85, p.p.z, 4, O.mod.tozRenk, .8); } else if (ad === 'inis') { const g = kis(-d / 12, .3, 1); PK.ses('inis', g * uzakK(s) * (p.i === ben ? 1 : .4)); fx.toz(p.p.x, y, p.p.z, 3 + g * 6 | 0, O.mod.tozRenk, .6 + g * .7); if (g > .65) fx.halka(p.p.x, y + .06, p.p.z, .7 + g * .6, '#ffffff', .35); } else if (ad === 'it') PK.ses('it', uzakK(s)); else if (ad === 'yay') { PK.ses('yay', uzakK(s)); fx.halka(p.p.x, y + .1, p.p.z, 1.3, '#fff'); } }
function olayFx(ad, d) {
  if (!O) return; let s;
  switch (ad) {
    case 'vur': s = poz(d[1]); if (!s) return; { const a = poz(d[0]); const x = (s.x + a.x) / 2, z = (s.z + a.z) / 2, y = s.y + .25; fx.sac(x, y, z, 7, ['#fff', '#ffd451', '#ffb13d'], .8, { g: 4 }); fx.halka(x, y, z, .8, '#fff', .25); fx.halka(x, y, z, 1.35, '#ffd451', .38); fx.sac(x, y + .2, z, 5, ['#ffffff'], 1.5, { r: .05, s: .35 }); PK.ses('vur', uzakK(s)); if (d[1] === ben || d[0] === ben) shake = Math.max(shake, .09); } break;
    case 'carp': s = poz(d[0]); if (!s) return; PK.ses('carp', uzakK(s) * kis(d[1] / 9, .3, 1), 70); fx.sac(s.x, s.y + .2, s.z, 6, ['#fff', '#ffd451'], .7, { g: 5 }); if (d[0] === ben) shake = Math.max(shake, .15); break;
    case 'tut': s = poz(d[1]); if (s) PK.ses('tut', uzakK(s)); break; case 'firlat': s = poz(d[1]); if (s) { PK.ses('firlat', uzakK(s)); fx.toz(s.x, s.y - .4, s.z, 5); } break;
    case 'ele': { const c = PK.RENK[O.renkler ? O.renkler[d[0]] : O.takimli ? d[0] % 2 : (ST.kadro[d[0]] || {}).renk] || '#ffffff'; fx.sac(d[2], d[3] + .6, d[4], 26, [c, '#ffffff', c], 1.6); fx.halka(d[2], d[3] + .1, d[4], 2.2, c, .6); } PK.ses(d[1] === 'su' ? 'su' : 'dus', .8); if (d[1] === 'su') { fx.sicrat(d[2], (O.su ? O.su.o.y : -3), d[4], 1.25); if (O.su) O.su.halka(d[2], d[4], 1); } else fx.toz(d[2], d[3], d[4], 14, '#fff', 1.4); UI.elendi(d[0], O.oy.filter(p => p.canli && p.i !== d[0]).length + 1); if (!host() && O.oy[d[0]]) O.oy[d[0]].canli = false; if (d[0] === ben) shake = .16; break;
    case 'sic': if (O.su && d[2] < O.su.o.y + 1.6) { fx.sicrat(d[1], O.su.o.y, d[3], 1.25); O.su.halka(d[1], d[3], 1); PK.ses('su', .8); } else { fx.toz(d[1], d[2], d[3], 14, '#fff', 1.4); PK.ses('dus', .5); } break;
    case 'dog': { const p = O.oy[d]; if (p) { const q = host() ? p.p : p.R; fx.halka(q.x, q.y - .8, q.z, 1.2, PK.RENK[O.renkler ? O.renkler[d] : O.takimli ? d % 2 : ST.kadro[d].renk]); } } break;
    case 'yaz': UI.yazi(d[1], d[0], d[2]); if (d[0] === -1) PK.ses('uyari', .7); break;
    case 'art': UI.art(d[0], d[1], d[2]); if (d[0] === ben) PK.ses('puan', .8); break;
    case 'ses': PK.ses(d[0], d[1]); break;
  }
}
/* girdi */
const tus = {}, G = PK.girdi = { x: 0, z: 0, zip: 0, egil: 0, it: 0, tut: 0, bas: 0 }; let joy = { x: 0, y: 0 }, dok = { zip: 0, it: 0, tut: 0, egil: 0 }, fare = [0, 0, 0], bakX = 0, bakY = 0;
const YON = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName)) return; if (ST.faz === 'oyun' && (YON[e.code] || e.code === 'Space')) e.preventDefault(); if (!e.repeat) { tus[e.code] = 1; bastiT[e.code] = 1; if (e.code === 'KeyV' && O && ST.faz === 'oyun') { bakis = (bakis + 1) % 3; PK.fps = bakis === 1; kc = null; UI.ipucu(['Normal kamera · tekerlek: yakınlaş · Z/X: döndür · H: sıfırla', 'Birinci şahıs (bakmak için tıkla)', 'Yukarıdan bakış'][bakis]); if (!PK.fps && document.pointerLockElement) document.exitPointerLock(); } if ((e.code === 'Enter' || e.code === 'Space') && UI.onay && UI.onay()) e.preventDefault(); } });
addEventListener('keyup', e => { tus[e.code] = 0; }); addEventListener('blur', () => { for (const k in tus) tus[k] = 0; fare = [0, 0, 0]; });
const bastiT = {}; tuval.addEventListener('mousedown', e => { if ((PK.fps || (O && O.mod.omuz && ST.faz === 'oyun')) && !document.pointerLockElement && tuval.requestPointerLock) { const k = tuval.requestPointerLock(); if (k && k.catch) k.catch(() => {}); return; } fare[e.button] = 1; bastiT['f' + e.button] = 1; }); addEventListener('mouseup', e => { fare[e.button] = 0; }); tuval.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('mousemove', e => { if (document.pointerLockElement === tuval) { bakX -= e.movementX * .0026; bakY = kis(bakY - e.movementY * .0022, -.9, .7); } });
const kon = window.BVKontrol ? BVKontrol({ joy: (x, y) => { joy.x = x; joy.y = y; }, tuslar: [{ ad: 'Zıpla', renk: 'ana', bas() { dok.zip = 1; bastiT.d0 = 1; }, birak() { dok.zip = 0; } }, { ad: 'İt', renk: 'iki', bas() { dok.it = 1; bastiT.d1 = 1; }, birak() { dok.it = 0; } }, { ad: 'Tut', bas() { dok.tut = 1; }, birak() { dok.tut = 0; } }, { ad: 'Eğil', bas() { dok.egil = 1; }, birak() { dok.egil = 0; } }] }) : null; if (kon) kon.goster(false);
function girdi() {
  let x = 0, y = 0, zip = tus.Space || bastiT.Space || dok.zip || bastiT.d0, mg = O && O.mod.fareTut, it = tus.KeyE || bastiT.KeyE || (mg ? fare[2] || bastiT.f2 : fare[0] || bastiT.f0) || dok.it || bastiT.d1, tut = tus.KeyQ || tus.KeyF || (mg ? fare[0] : fare[2] || bastiT.f2) || dok.tut, eg = tus.ControlLeft || tus.ControlRight || dok.egil || tus.KeyC;
  const ozelKos = O && O.mod.hareketAd === 'Yürü', shift = tus.ShiftLeft || tus.ShiftRight; if (ozelKos) eg = eg || shift;
  for (const k in YON) if (tus[k]) { x += YON[k][0]; y += YON[k][1]; }
  let yavas = (x || y) && !shift && !ozelKos && !(O && O.mod.oturur) ? .55 : 1;
  if (O?.mod.id === 'parkur' && !shift) yavas = .84; if (joy.x || joy.y) yavas = 1; if (joy.x || joy.y) { x = joy.x; y = -joy.y; }
  const pads = navigator.getGamepads ? navigator.getGamepads() : []; for (const p of pads) if (p && p.connected) { const a = p.axes, b = i => p.buttons[i] && p.buttons[i].pressed; if (Math.hypot(a[0], a[1]) > .2) { x = a[0]; y = a[1]; yavas = 1; } if (b(12)) y = -1; if (b(13)) y = 1; if (b(14)) x = -1; if (b(15)) x = 1; zip = zip || b(0); it = it || b(2) || b(5); tut = tut || b(7) || b(3); eg = eg || b(1) || b(4) || b(6); if (PK.fps && Math.hypot(a[2], a[3]) > .15) { bakX -= a[2] * .045; bakY = kis(bakY - a[3] * .03, -.9, .7); } if (b(9) && !padB) UI.onay && UI.onay(); padB = b(9) || b(0); if (b(0) && !padA && !bvEk.odakli()) UI.onay && ST.faz !== 'oyun' && UI.onay(); padA = b(0); break; }
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } x *= yavas; y *= yavas; const aci = O && (O.mod.arcade || O.mod.sabitKamera) ? 0 : gy + kamEk, s = Math.sin(aci), c = Math.cos(aci); G.x = x * c + y * s; G.z = y * c - x * s; G.zip = zip ? 1 : 0; G.it = it ? 1 : 0; G.tut = tut ? 1 : 0; G.egil = eg ? 1 : 0; G.a = gy; for (const k in bastiT) bastiT[k] = 0; return G;
}
let padA = false, padB = false;
/* mod geçişi: 3 sn önce haber, anında dalga. Oyun tanımında asama: [[saniye, ad, simge, renk, açıklama]] */
function asamaKare() {
  const L = O && ST.faz === 'oyun' && !O.dur && O.mod.asama; if (!L) return; O.asN = O.asN || {};
  L.forEach((a, i) => { const k = a[0] - O.t; if (k <= 3 && k > 2 && !O.asN['h' + i]) { O.asN['h' + i] = 1; bvEk.haber('3 sn sonra: ' + a[1]); } if (k <= 0 && !O.asN[i]) { O.asN[i] = 1; bvEk.gecis(a[1], a[2], a[3], a[4]); PK.ses('uyari', .6); } });
}
bvEk.menude = () => ST.faz !== 'oyun' || !!document.getElementById('bvek-pen');
bvEk.kaliteSec = k => { kal = k; PK.olcek = 1; boyut(); };
/* ağ: host → durum */
const y2 = v => Math.round(v * 100), y5 = v => Math.round(v * 500), y3 = v => Math.round(v * 20);
function durumYaz() { const a = O.oy.map(p => { const v = p.b.isEnabled() ? p.v : { x: 0, y: 0, z: 0 }; return [y2(p.p.x), y2(p.p.y), y2(p.p.z), y5(p.q.x), y5(p.q.y), y5(p.q.z), y5(p.q.w), y3(v.x), y3(v.y), y3(v.z), p.durum | (p.yerde ? 8 : 0) | (p.egik ? 16 : 0) | (p.itT < .25 ? 32 : 0) | (p.gizli ? 64 : 0) | (p.canli ? 128 : 0) | (p.tasi ? 256 : 0) | (p.tuttugu + 1) << 10 | (p.tutan + 1) << 14, p.isin || 0, y2(p.hizK)]; }); const n = O.ag.map(x => x.var ? [y2(x.p.x), y2(x.p.y), y2(x.p.z), y5(x.q.x), y5(x.q.y), y5(x.q.z), y5(x.q.w)] : 0); const e = O.olayG; O.olayG = []; return { k: 'd', n: ST.no, t: +O.t.toFixed(3), p: a, o: n, e }; }
function anlik(m) { /* misafir */
  if (!O || O.host || m.n !== ST.no) return; const s = { t: m.t, p: m.p, o: m.o, g: performance.now() }; sn.push(s); while (sn.length > 24) sn.shift(); for (const e of m.e || []) O.isle(e[0], e[1]); O.dur = false; const he = m.t + Ag.rtt + .03; if (Math.abs(he - O.t) > .4) O.t = he; O.fark = he - O.t;
  /* kendi karakterim: tahmin ile host arasındaki fark */
  const p = O.oy[ben], a = m.p[ben]; if (!p || !a) return; const du = a[10] & 7, kontrol = du <= 1 || du === 3; p.canli = !!(a[10] & 128); p.gizli = !!(a[10] & 64); p.tuttugu = (a[10] >> 10 & 15) - 1; p.tutan = (a[10] >> 14 & 15) - 1; if (a[12] != null) p.hizK = a[12] / 100; const X = a[0] / 100, Y = a[1] / 100, Z = a[2] / 100, V = [a[7] / 20, a[8] / 20, a[9] / 20];
  if (!kontrol) { if (!p.uzak) { p.uzak = true; p.b.setBodyType(G_KIN(), true); ofs.set(p.p.x - X, p.p.y - Y, p.p.z - Z); iz = []; } return; }
  if (p.uzak || (p.isn != null && p.isn !== a[11])) { const ex = p.R; p.uzak = false; p.b.setBodyType(G_DIN(), true); p.b.setTranslation({ x: X, y: Y, z: Z }, true); p.b.setLinvel({ x: V[0], y: V[1], z: V[2] }, true); p.b.setRotation({ x: a[3] / 500, y: a[4] / 500, z: a[5] / 500, w: a[6] / 500 }, true); v1.set(0, 0, 1).applyQuaternion(q0.set(a[3] / 500, a[4] / 500, a[5] / 500, a[6] / 500)); p.yaw = Math.atan2(v1.x, v1.z); const q = p.isn === a[11]; ofs.set(q ? ex.x - X : 0, q ? ex.y - Y : 0, q ? ex.z - Z : 0); p.p.set(X, Y, Z); p.p0.copy(p.p); p.durum = du; p.tD = 0; p.isn = a[11]; iz = []; return; }
  p.isn = a[11]; if (du !== p.durum && !(p.durum === 0 && du === 3)) { p.durum = du; p.tD = 0; p.kalan = du === 1 ? .4 : 0; }
  let en = null; for (let i = iz.length - 1; i >= 0; i--) if (iz[i].t <= m.t + .008) { en = iz[i]; break; } if (!en) return;
  const ex = X - en.x, ey = Y - en.y, ez = Z - en.z, l = Math.hypot(ex, ey, ez), vl = Math.hypot(V[0] - en.vx, V[1] - en.vy, V[2] - en.vz); let k = l > 1.8 ? 1 : l > .05 ? .16 : 0; const t = p.b.translation(), v = p.b.linvel();
  if (vl > 3.6 && l > .12) { p.b.setLinvel({ x: V[0], y: V[1], z: V[2] }, true); k = Math.max(k, .6); iz.forEach(q => { q.vx = V[0]; q.vy = V[1]; q.vz = V[2]; }); }
  if (k) { const dx = ex * k, dy = ey * k, dz = ez * k; p.b.setTranslation({ x: t.x + dx, y: t.y + dy, z: t.z + dz }, true); p.p.x += dx; p.p.y += dy; p.p.z += dz; p.p0.x += dx; p.p0.y += dy; p.p0.z += dz; ofs.x -= dx; ofs.y -= dy; ofs.z -= dz; iz.forEach(q => { q.x += dx; q.y += dy; q.z += dz; }); }
}
const G_KIN = () => RAPIER.RigidBodyType.KinematicPositionBased, G_DIN = () => RAPIER.RigidBodyType.Dynamic, qa = new T.Quaternion(), qb = new T.Quaternion();
function arala(dt) { /* misafir: uzaktakiler */
  if (!sn.length) return; const rt = O.t - Ag.rtt - .11; let a = sn[0], b = sn[sn.length - 1]; for (let i = sn.length - 1; i > 0; i--) if (sn[i - 1].t <= rt) { a = sn[i - 1]; b = sn[i]; break; } let u = b.t > a.t ? (rt - a.t) / (b.t - a.t) : 1; u = kis(u, 0, 1.6);
  O.oy.forEach((p, i) => { if (!p.uzak) return; const x = a.p[i], y = b.p[i]; if (!x || !y) return; let w = u; if (x[11] !== y[11] || Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) > 400) w = u < .5 ? 0 : 1; p.p.set(lerp(x[0], y[0], w) / 100, lerp(x[1], y[1], w) / 100, lerp(x[2], y[2], w) / 100); qa.set(x[3], x[4], x[5], x[6]).normalize(); qb.set(y[3], y[4], y[5], y[6]).normalize(); p.q.copy(qa).slerp(qb, Math.min(1, w)); p.p0.copy(p.p); p.q0.copy(p.q); const c = u < .5 ? x : y, bi = c[10]; p.v.set(c[7] / 20, c[8] / 20, c[9] / 20); const yo = p.yerde; p.durum = bi & 7; p.yerde = !!(bi & 8); p.egik = bi & 16 ? 1 : 0; const it = !!(bi & 32); if (it && !p.itF) { p.itT = 0; PK.ses('it', .5); } p.itF = it; p.itT += dt; p.gizli = !!(bi & 64); p.canli = !!(bi & 128); p.tasi = !!(bi & 256); p.tuttugu = (bi >> 10 & 15) - 1; p.tutan = (bi >> 14 & 15) - 1; if (yo && !p.yerde && p.v.y > 3) { PK.ses('zipla', .35); fx.toz(p.p.x, p.p.y - .85, p.p.z, 3); } v1.set(0, 0, 1).applyQuaternion(p.q); p.yaw = Math.atan2(v1.x, v1.z); if (p.b.isEnabled() !== (p.canli && !p.gizli)) p.b.setEnabled(p.canli && !p.gizli); p.b.setNextKinematicTranslation(p.p); });
  O.ag.forEach((n, i) => { const x = a.o[i], y = b.o[i]; if (!x || !y) { if (n.var && !y) n.goster(false); return; } if (!n.var) n.goster(true); const w = Math.hypot(x[0] - y[0], x[2] - y[2]) > 500 ? 1 : u; v1.set(lerp(x[0], y[0], w) / 100, lerp(x[1], y[1], w) / 100, lerp(x[2], y[2], w) / 100); qa.set(x[3], x[4], x[5], x[6]).normalize(); qb.set(y[3], y[4], y[5], y[6]).normalize(); qa.slerp(qb, Math.min(1, w)); n.b.setNextKinematicTranslation(v1); n.b.setNextKinematicRotation(qa); n.uz = v1.clone(); n.uq = qa.clone(); });
}

function adimla(dt) {
  if (!O) return; const h = O.host; girdi(); const p = O.oy[ben];
  if (O.dur) { saat = 0; return; }
  // 60 Hz üstünde iki fizik adımının arasına düşen kısa basışları sakla.
  if(O.mod.id==='parkur'){
    O.basiliKalan=(O.basiliKalan||0)|G.zip|(G.it<<1)|(G.egil<<2);
    G.zip=O.basiliKalan&1;G.it=(O.basiliKalan>>1)&1;G.egil=(O.basiliKalan>>2)&1;
  }
  let k = 1; if (!h) k = 1 + kis((O.fark || 0) * .8, -.12, .12); saat += dt * k * hizT; let n = 0; const mx = 5 * Math.max(1, hizT); if (!h) arala(dt);
  const parkur = O.mod.id === 'parkur';
  if (h && !parkur) for (const o of O.oy) if (o.uzG) { o.gir.x = o.uzG.x; o.gir.z = o.uzG.z; o.gir.a = o.uzA; for (const b of ['zip', 'egil', 'it', 'tut']) { o.gir[b] = o.uzG[b] || o.uzM[b] ? 1 : 0; } }
  while (saat >= DT && n++ < mx) { saat -= DT;
    // Tünel ve ters yön gibi etaplar girdiyi tek fizik adımı için değiştirir.
    if(parkur)O.basiliKalan=0;
    if (h && parkur) for (const o of O.oy) if (o.uzG) {
      Object.assign(o.gir,o.uzG,{a:o.uzA});
      for(const k of ['zip','it','egil','tut']) if(o.uzM[k])o.gir[k]=1;
    }
    if (p && !p.bot) Object.assign(p.gir, G); O.adim(); if (h) for (const o of O.oy) if (o.uzM) o.uzM = {}; if (!h && p && !p.uzak) { iz.push({ t: O.t, x: p.p.x, y: p.p.y, z: p.p.z, vx: p.v.x, vy: p.v.y, vz: p.v.z }); if (iz.length > 90) iz.shift(); } if (O.bitti) break; } if (n >= mx) saat = 0;
  if (h) { sonD += dt; if (sonD > .05 || O.bitti) { sonD = 0; if (Ag.bag.size) Ag.yay(durumYaz(), true); else O.olayG = []; } if (O.bitti && !O.bitK) { O.bitK = true; oyunBitti(); } }
  else { const g = [y2(G.x), y2(G.z), G.zip | G.egil << 1 | G.it << 2 | G.tut << 3, Math.round(gy * 100)], s = g.join(); gonT += dt; if ((gonT > .033 || (parkur && g[2] !== O.sonTus)) && (s !== sonGir || gonT > .12)) { gonT = 0; sonGir = s; if(parkur)O.sonTus=g[2]; Ag.yolla({ k: 'g', g }); } }
}
function oyunKare(dt) {
  /* sonuç anında birinciye konfeti */
  if (ST.faz === 'sonuc' && ST.sonuc && O.sahne) { O.konT = (O.konT || 0) - dt; if (O.konT <= 0) { O.konT = .22; for (const e of ST.sonuc) { const p = e.sira === 1 && O.oy[e.i]; if (p && p.R) fx.sac(p.R.x + (Math.random() - .5) * 2, p.R.y + 2.6, p.R.z + (Math.random() - .5) * 2, 9, ['#ffd451', '#ff6b8a', '#4ad8ff', '#7ce08a', '#ffffff'], .9, { g: 3.5, s: 1.5 }); } } }
  const al = O.dur ? 1 : kis(saat / DT, 0, 1), m = O.mod; ofs.multiplyScalar(Math.exp(-dt * 9));
  for (const x of O.hareketli) if (x.g) { if (x.uz && x.uzak) { x.g.position.copy(x.uz); x.g.quaternion.copy(x.uq); } else { x.g.position.lerpVectors(x.p0, x.p, al); x.g.quaternion.copy(x.q0).slerp(x.q, al); } }
  O.oy.forEach((p, i) => { const R = p.R, k = kar[i]; v1.lerpVectors(p.p0, p.p, al); if (i === ben && !O.host) v1.add(ofs); R.x = v1.x; R.y = v1.y; R.z = v1.z; R.q.copy(p.q0).slerp(p.q, al); R.v.copy(p.v); R.durum = p.durum; R.yerde = O.dur ? true : p.yerde; R.egik = p.egik; R.itT = p.itT; R.tuttugu = p.tuttugu; R.tasi = p.tasi; R.kay = !!O.mod.oturur && p.durum === 0; R.gizli = p.gizli || !p.canli;
    const r = O.ray; r.origin.x = R.x; r.origin.y = R.y; r.origin.z = R.z; const h = R.gizli ? null : O.w.castRay(r, 14, true, RAPIER.QueryFilterFlags.EXCLUDE_SENSORS, PK.grup(PK.GR.OYUNCU, PK.GR.SABIT), null, p.b); R.gy = h ? R.y - h.timeOfImpact : null; R.zy = h ? R.gy : -99;
    k.kok.visible = !R.gizli && !(m.kamera.kat && O.odak && O.odak !== p && R.y > O.odak.R.y + 3.4); k.basGizle(PK.fps && i === ben && !p.bitis); if (k.kok.visible) k.kare(R, dt); if (p.yerde && !R.gizli && !O.dur) { const v = Math.hypot(p.v.x, p.v.z); p.tozT = (p.tozT || 0) - dt * v; if (v > 8.5) fx.at(R.x - p.v.x * .04, R.y - .2, R.z - p.v.z * .04, 0, .3, 0, .13, PK.RENK[O.renkler ? O.renkler[i] : O.takimli ? i % 2 : (ST.kadro[i] || {}).renk] || '#ffffff', .4); if (v > 4 && p.tozT < 0) { p.tozT = 1.9; fx.toz(R.x, R.gy == null ? R.y - .9 : R.gy, R.z, 1, m.tozRenk, .7); if (i === ben) PK.ses('inis', .16, 90); } } });
  golgeler(m.kilik ? [] : O.oy.map(p => Object.assign(p.R, { zy: p.R.gy == null ? -99 : p.R.gy })));
  if(m.suruculer)O.suruculer=kar;if (m.kare) m.kare(O, dt); if (O.su) O.su.kare(dt); kamera(dt); kam.updateMatrixWorld(); UI.etiketYer(O, kam, ben); const b = O.oy[ben]; ok.visible = false; benH.visible = !!(b && b.canli && !b.gizli && !PK.fps && b.R); if (benH.visible) { benH.position.set(b.R.x, (b.R.gy == null ? b.R.y - .9 : b.R.gy) + .045, b.R.z); benH.scale.setScalar(1 + Math.sin(performance.now() * .005) * .06); } if (ok.visible) { ok.position.set(b.R.x, b.R.y + 1.62 + Math.sin(performance.now() * .006) * .09, b.R.z); ok.rotation.y += dt * 3; ok.material.color.copy(C(PK.RENK[ST.takim ? ben % 2 : ST.kadro[ben].renk])); }
  /* sayaç */
  if (ST.faz === 'oyun' && !O.dur && !O.tusG) { O.tusG = 1; const pad = navigator.getGamepads && [...navigator.getGamepads()].some(p => p && p.connected);
    if (!PK.mobil && !pad && !O.mod.kendiIpucu) { if (!O.mod.tekAktor && !O.mod.sabitKamera) setTimeout(() => { if (ST.faz === 'oyun' && !bakis && O?.mod.id !== 'parkur') UI.ipucu('🎥 Fareyi sürükle: kamerayı döndür · Tekerlek: yakınlaş · V: bakış'); }, 5600); const a = O.mod.tusAd || ['Zıpla', 'İt', 'Tut', 'Eğil'], M = O.mod, L = [[0, M.hareketAd || (M.oturur ? 'Yönlen' : 'Yürü'), 'WASD'], ...(M.hareketAd === 'Yürü' || M.oturur ? [] : [[0, 'Koş', 'Shift']]), ...(M.tuslar || [['Boşluk', a[0]], ['Sol tık / E', a[1]]]).filter(x => !/^(WASD|Shift)$/.test(x[0])).map(x => [0, x[1], x[0]])]; if (M.hareketAd === 'Yürü') L.push([0, 'Koş', 'Shift']); PK.tusSerit = 1; bvEk.tuslar(L, 9e6); }
    else if (!O.mod.kendiIpucu) { const a = O.mod.tusAd || ['Zıpla', 'İt', 'Tut', 'Eğil']; const g = (O.mod.tuslar || [['Boşluk'], ['E']]).map(x => x[0]).join(' '), var_ = (re, t) => re.test(g) ? [t] : []; bvEk.tuslar([['hareket', O.mod.hareketAd || (O.mod.oturur ? 'Yönlen' : 'Yürü')], ...(O.mod.hareketAd === 'Yürü' || O.mod.oturur ? [] : [['kos', 'Koş']]), ...var_(/Boşluk/, ['zipla', a[0]]), ...var_(/\bE\b|Tık|tık(?<!Sağ tık)/, ['kullan', a[1]]), ...(/Q|Sağ/.test(g) || O.mod.fareTut ? [["tut", a[2]]] : []), ...var_(O.mod.id === 'kapi' ? /Ctrl|Shift/ : /\bC\b|Ctrl|Shift/, ['egil', a[3]]), ...var_(O.mod.id === 'kapi' ? /\bC\b/ : /(?!)/, ['kamera', 'Kamera'])], 5000); } }
  if (PK.tusSerit && ST.faz !== 'oyun') { PK.tusSerit = 0; bvEk.tuslar([]); }
  asamaKare();
  if (ST.faz === 'oyun') { if (O.dur) { const s = Math.ceil((bitis - performance.now()) / 1000 * hizT); if (s !== sesSay && s > 0 && s < 4) { sesSay = s; PK.ses('say'); UI.say(s); } } else { UI.hud(O, dt); PK.muzik.hiz = 1 + kis(O.t / m.sure, 0, 1) * .28; } }
}
/* her oyunda: tekerlekle yakınlaş, Z / X ya da sağ tuşla sürükleyip döndür, H sıfırlar. Yürüyüş yönü kamerayla birlikte döner. */
const KA = { z: kis(+oku('pk_kamz', '') || .9, .55, 1.6), a: 0, sur: null }; let kamEk = 0; const kamEks = new T.Vector3(0, 1, 0), kamQ = new T.Quaternion(), kamP = new T.Vector3();
addEventListener('wheel', e => { if (ST.faz !== 'oyun' || bakis === 1 || e.target !== tuval) return; KA.z = kis(KA.z * (e.deltaY > 0 ? 1.09 : .92), .55, 1.6); try { localStorage.setItem('pk_kamz', KA.z.toFixed(2)); } catch (x) {} }, { passive: true });
tuval.addEventListener('mousedown', e => { if ((e.button === 2 || e.button === 0) && O && O.mod.id !== 'parkur' && !O.mod.fareTut && !PK.fps) { KA.sur = e.clientX; KA.esik = e.button === 0 ? 16 : 0; } }); addEventListener('mouseup', () => { KA.sur = null; }); addEventListener('blur', () => { KA.sur = null; for (const k in bastiT) delete bastiT[k]; });
addEventListener('mousemove', e => { if (KA.sur != null) { if (KA.esik) { if (Math.abs(e.clientX - KA.sur) < KA.esik) return; KA.esik = 0; KA.sur = e.clientX; } KA.a -= (e.clientX - KA.sur) * .006; KA.sur = e.clientX; } });
function kamera(dt) {
  kamEk = 0; if(O.mod.sabitKamera){PK.fps=false;bakis=0;O.mod.kam(O,kam);return} kameraTemel(dt); const b = O.oy[ben]; if (bakis || PK.fps || !b || !b.R) return;
  if (tus.KeyZ) KA.a += dt * 1.8; if (tus.KeyX) KA.a -= dt * 1.8; if (tus.KeyH) { KA.a = 0; KA.z = .9; }
  if (Math.abs(KA.a) < .001 && Math.abs(KA.z - 1) < .001) return;
  kamP.set(b.R.x, b.R.y + .8, b.R.z); kamQ.setFromAxisAngle(kamEks, KA.a); kam.position.sub(kamP).multiplyScalar(KA.z).applyQuaternion(kamQ).add(kamP); kam.quaternion.premultiply(kamQ); kamEk = KA.a;
}
function kameraTemel(dt) {
  const m = O.mod, b = O.oy[ben];
  if (bakis && b && b.canli && !b.gizli && b.R && !(bakis === 1 && m.sahis)) { bakKam(b.R, dt); sars(dt); return; }
  if (m.kam && m.kam(O, kam, dt, { ben, fps: PK.fps, bak: [bakX, bakY], bakAl: v => { bakX = v; }, yon: v => { gy = v; } })) { sars(dt); return; }
  const c = m.kamera, L = []; const od = O.odak = b && b.canli && !b.gizli ? b : null; for (const p of O.oy) if (p.canli && !p.gizli && p.R.y > -3 && (!c.kat || !od || Math.abs(p.R.y - od.R.y) < c.kat)) L.push(v1.set(p.R.x, p.R.y, p.R.z).clone()); if (m.kadraj) for (const k of m.kadraj(O)) L.push(new T.Vector3(k[0], k[1], k[2])); if (!L.length) L.push(new T.Vector3(...c.h));
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, ys = 0; for (const p of L) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); ys += p.y; } const h = v2.set((x0 + x1) / 2, ys / L.length * .5, (z0 + z1) / 2); if (b && b.canli && !b.gizli) { h.x = lerp(h.x, b.R.x, .22); h.z = lerp(h.z, b.R.z, .22); } h.lerp(v3.set(...c.h), c.mer == null ? .35 : c.mer); if (c.takipY) h.y = c.takipY(O);
  const y = v3.set(...c.yon).normalize(), th = Math.tan(c.fov * Math.PI / 360), tw = th * kam.aspect, up = Math.sqrt(1 - y.y * y.y); let d = c.min; for (const p of L) { const dx = p.x - h.x, dy = p.y - h.y, dz = p.z - h.z, kx = dx, ky = dy * up - dz * y.y, kz = dy * y.y + dz * up; d = Math.max(d, Math.abs(kx) / (tw * .77) + kz, Math.abs(ky) / (th * .7) + kz); } d = Math.min(d + .8, c.max * (kam.aspect < 1 ? 1.5 : 1));
  if (!kc) { kc = { p: h.clone() }; kd = d * 1.25; } const e = 1 - Math.exp(-dt * 3.2); kc.p.lerp(h, e); kd = lerp(kd, d, 1 - Math.exp(-dt * (d > kd ? 3.5 : 1.4))); gy = 0; kam.fov = c.fov; kam.updateProjectionMatrix(); kam.position.copy(kc.p).addScaledVector(y, kd); kam.up.set(0, 1, 0); kam.lookAt(kc.p); sars(dt); const g = kc.p; ort.golge(g.x, 0, g.z, Math.min(m.golgeR || 16, kd * .72));
}
/* her oyunda ortak birinci şahıs ve yukarıdan bakış */
function bakKam(R, dt) {
  const yukari = bakis === 2; kam.up.set(0, 1, 0);
  if (yukari) { gy = 0; kam.fov = 50; const h = kam.aspect < 1 ? 24 : 17; if (!kc) kc = { p: new T.Vector3(R.x, R.y, R.z) }; kc.p.lerp(v3.set(R.x, R.y, R.z), 1 - Math.exp(-dt * 6)); kam.position.set(kc.p.x, kc.p.y + h, kc.p.z + h * .28); kam.lookAt(kc.p); kam.updateProjectionMatrix(); ort.golge(R.x, 0, R.z, 16); return; }
  gy = bakX; kam.fov = 76; kam.updateProjectionMatrix(); kam.position.set(R.x - Math.sin(bakX) * .12, R.y + (R.durum === 2 ? .1 : R.egik ? .35 : .62), R.z - Math.cos(bakX) * .12); kam.rotation.order = 'YXZ'; kam.rotation.set(bakY - .14, bakX, 0); ort.golge(R.x, 0, R.z, 14);
}
let sonSars = 0;
function sars(dt) { if (shake > sonSars + .02) bvEk.titret(130, Math.min(1, shake * 3)); sonSars = shake; if (!bvEk.ayar.sarsinti) shake = 0; if (shake > .003) { const t = performance.now() * .04; kam.position.x += Math.sin(t * 1.3) * shake * .5; kam.position.y += Math.sin(t * 1.9 + 1) * shake * .5; shake *= Math.exp(-dt * 9); } }

/* ---------- akış (kurucu) ---------- */
const HAVUZ = () => PK.SIRA.filter(id => (PK.OYUN[id].azKisi || 0) <= ST.kadro.length); let zaman = [];
/* hiç oynanmamış, sonra en uzun süredir oynanmamış oyun öne gelir (kurucunun bilgisayarında saklanır) */
const gecmis = () => { try { return JSON.parse(localStorage.getItem('pk_oynanan')) || {}; } catch (e) { return {}; } };
const tazeSira = (L, h) => { const s = gecmis(); const sirasi = id => s[id] || (PK.OYUN[id] && PK.OYUN[id].taze ? -1 : 0); return h.kar(L).sort((a, b) => sirasi(a) - sirasi(b)); };
/* 2-3 kişide çok kısa biten oyunlar azRaund ile birkaç raunt oynanır */
const turSay = id => { const m = PK.OYUN[id]; return (ST.kadro.length <= 3 && m.azRaund) || m.raund || 1; };
PK.turSay = id => turSay(id || ST.oyun);
const oynandi = id => { const s = gecmis(); s[id] = Math.max(0, ...Object.values(s)) + 1; PK.yaz('pk_oynanan', JSON.stringify(s)); };
const sonra = (ms, f) => { const id = setTimeout(f, ms / hizT); zaman.push(id); }; const zamanSil = () => { zaman.forEach(clearTimeout); zaman = []; };
PK.stYay = () => yaySt();
function yaySt() { if (host() && Ag.rol === 'host') Ag.yay({ k: 'st', st: paket() }); }
const paket = () => { const s = Object.assign({}, ST); s.kadro = ST.kadro.map(({kim,bag,...b})=>b); s.kal = Math.max(0, bitis - performance.now()); s.kay = O && O.host && ST.faz === 'oyun' ? O.kayit : 0; s.bas = O && !O.dur; return s; };
function faz(f, ms) { zamanSil(); ST.faz = f; bitis = performance.now() + (ms || 0) / hizT; ST.kal = ms || 0; PK.bitis = bitis; yaySt(); uygula(); }
function kadroDoldur() { /* boş yerleri botla doldur */
  let hd = ST.ekBot ? 4 : Math.max(!ST.bot ? 2 : ST.oyun === 'kalabalik' ? Math.min(ST.dolu, 5) : ST.dolu, ST.kadro.filter(b => !b.bot || b.kim).length); if(ST.mod==='ekip' && hd%2)hd++; while (ST.kadro.length > hd) { const i = ST.kadro.map(b => b.bot && !b.kim).lastIndexOf(true); if (i < 0) break; ST.kadro.splice(i, 1); } const ad = PK.BOTAD.filter(a => !ST.kadro.some(b => b.ad === a)), hv = PK.varHayvan || ['ayi']; while (ST.kadro.length < hd) { const say = {}; ST.kadro.forEach(b => say[b.hayvan] = (say[b.hayvan] || 0) + 1); const h = hv.slice().sort((a, b) => (say[a] || 0) - (say[b] || 0))[0]; ST.kadro.push({ ad: ad.shift() || 'Bot', bot: true, hayvan: h, puan: 0, renk: 0, ton: 0, bec: .4 + Math.random() * .5 }); } duzenle();
}
function duzenle() { const say = {}; const dolu = new Set(); ST.kadro.forEach((b, i) => { b.i = i; if (b.renkS == null || dolu.has(b.renkS)) { let r = 0; while (dolu.has(r) || ST.kadro.some((x, j) => j !== i && x.renkS === r)) r++; b.renkS = r; } dolu.add(b.renkS); b.renk = b.renkS; b.ton = say[b.hayvan] = (say[b.hayvan] == null ? -1 : say[b.hayvan]) + 1; }); }
const yerBildir = () => ST.kadro.forEach((x, i) => { x.i = i; if (x.bag) Ag.birine(x.bag, { k: 'sen', i }); });
PK.H = {
  bot(v) { ST.bot = !!v; PK.yaz('pk_bot', v ? '1' : '0'); kadroDoldur(); yerBildir(); yaySt(); uygula(true); },
  mod(m) { const ayar=m==='ekip'||ST.mod==='ekip';ST.mod = m;if(ayar){kadroDoldur();yerBildir();uygula(true)} yaySt(); UI.guncel(ST); }, dolu(n) { ST.dolu = kis(n, 2, 8); kadroDoldur(); yerBildir(); yaySt(); uygula(true); },
  basla(id) { if (!host()) return; ST.ekBot = false; ST.duel = null; ST.oyun=null; { const kendim = ST.kadro[ben]; ST.kadro = ST.kadro.filter(b => !(b.bot && b.kim)); ben = Math.max(0, ST.kadro.indexOf(kendim)); duzenle(); } kadroDoldur();yerBildir(); ST.kadro.forEach(b => { b.puan = 0; b.once = 0; b.kaz = 0; b.turlar=[];b.seri=b.katki=0;b.dusman=null;b.ist=null; }); ST.tur = 0; const h = PK.zar(Date.now() & 0xfffffff); if (ST.mod === 'tek') { ST.tek = id || ST.tek; ST.top = 1; ST.liste = [ST.tek]; } else if (ST.mod === 'pm') { ST.liste = PK.pm.hazirla(ST); ST.top = ST.liste.length; } else if(PK.rotalar[ST.mod]){ST.liste=PK.rota(ST.mod,h,tazeSira);ST.top=ST.liste.length} else { const hv = ST.mod==='atari'?['usta','kaydir','nova','flas']:ST.mod==='zirve'?HAVUZ().filter(x=>!PK.OYUN[x].takim&&PK.OYUN[x].sure<=90):ST.mod === 'eleme' ? HAVUZ().filter(x => PK.OYUN[x].elemeli) : HAVUZ(); ST.top = Math.min(hv.length, { atari:4, zirve:5, hizli: 3, eleme: 5, maraton: 12 }[ST.mod] || 7); ST.liste = h.kar(tazeSira(hv, h).slice(0, ST.top)); if(ST.mod==='atari')ST.liste=[...h.kar(['kaydir','flas','usta']),'nova'];if (ST.mod === 'oyla') ST.liste = []; } turAc(); },
  menu() { if (host()) { ST.kadro = ST.kadro.filter(b => !b.bot || b.bot); faz('menu'); } }, tekrar() { this.basla(ST.tek); }
};
function turAc() { if (ST.ekBot || ST.duel) { ST.ekBot = false; ST.duel = null; kadroDoldur(); yerBildir(); } ST.secici = null; if (sonSecim()) return; if (ST.mod === 'oyla') { const k = HAVUZ().filter(x => !ST.liste.includes(x)), h = PK.zar(Date.now() & 0xffffff), a = h.kar(tazeSira(k.length >= 3 ? k : HAVUZ(), h).slice(0, 8)).slice(0, 3); ST.aday = a; ST.oy = {}; faz('oyla', 12000); ST.kadro.forEach((b, i) => { if (b.bot) sonra(1500 + Math.random() * 7500, () => PK.oyVer(Math.random() * 3 | 0, i)); }); sonra(12000, oySon); } else kuralAc(ST.liste[ST.tur]); }
PK.oyVer = (k, i) => { if (!host()) { Ag.yolla({ k: 'oy', o: k }); return; } if (ST.faz !== 'oyla' && ST.faz !== 'secim') return; if (ST.faz === 'oyla' && ST.secici != null && i !== ST.secici) return; ST.oy[i] = k; yaySt(); UI.guncel(ST); if ((ST.secici != null && ST.faz === 'oyla' || ST.kadro.every((b, j) => ST.oy[j] != null)) && !ST.oyB) { ST.oyB = 1; sonra(1200, ST.faz === 'secim' ? secimSon : oySon); } };
/* son turdan önce tek sonuncu (gerçek oyuncuysa) çift puanlık oyunu seçer */
function sonSecim() {
  if (ST.top < 3 || ST.tur !== ST.top - 1 || !['birey', 'risk', 'hizli', 'eleme', 'maraton'].includes(ST.mod)) return false;
  const az = Math.min(...ST.kadro.map(b => b.puan)), son = ST.kadro.map((b, i) => i).filter(i => ST.kadro[i].puan === az);
  if (son.length !== 1 || ST.kadro[son[0]].bot) return false;
  const k = HAVUZ().filter(x => !ST.liste.includes(x) && (ST.mod !== 'eleme' || PK.OYUN[x].elemeli)); if (k.length < 3) return false;
  const h = PK.zar(Date.now() & 0xffffff); ST.aday = h.kar(tazeSira(k, h).slice(0, 8)).slice(0, 3); ST.oy = {}; ST.oyB = 0; ST.secici = son[0]; faz('oyla', 12000); const no = ST.no; sonra(12000, () => { if (ST.no === no) oySon(); }); return true;
}
function oySon() { if (ST.faz !== 'oyla') return; ST.oyB = 0; const s = [0, 0, 0]; Object.values(ST.oy).forEach(o => s[o]++); const m = Math.max(...s), a = [0, 1, 2].filter(i => s[i] === m), k = a[Math.random() * a.length | 0]; ST.secilen = k; faz('oylandi', 1900); sonra(1900, () => { if (ST.secici != null) ST.liste[ST.tur] = ST.aday[k]; else ST.liste.push(ST.aday[k]); ST.secici = null; ST.secilen = null; kuralAc(ST.aday[k]); }); }
/* 3 gerçek kişi takım oyununa denk gelirse oylama: takıma bot (0) ya da 1'e 1 + şanslı finalist (1) */
function sirala3(L) { const kendim = ST.kadro[ben]; ST.kadro.splice(0, 3, ...L); ben = ST.kadro.indexOf(kendim); duzenle(); yerBildir(); }
function secimSon() { if (ST.faz !== 'secim') return; ST.oyB = 0; const s = [0, 0]; Object.values(ST.oy).forEach(o => s[o ? 1 : 0]++); const k = s[1] > s[0] ? 1 : s[0] > s[1] ? 0 : Math.random() * 2 | 0;
  if (!k) { ST.ekBot = true; kuralAc(ST.oyun); return; }
  const L = ST.kadro.slice(), [sans] = L.splice(Math.random() * 3 | 0, 1); sirala3([L[0], L[1], sans]); ST.duel = { asama: 1, sans: sans.ad }; faz('sansli', 4500); sonra(4500, () => kuralAc(ST.oyun)); }
/* yarı final bitti: kazanan ile şanslı final oynar */
function finaleGec(w) { const [a, b, s] = ST.kadro, kazanan = w ? b : a, kaybeden = w ? a : b; sirala3([kazanan, s, kaybeden]); ST.duel = { asama: 2, sans: s.ad, kazanan: kazanan.ad }; faz('sansli', 4500); sonra(4500, () => kuralAc(ST.oyun)); }
function kuralAc(id) { ST.oyun = id; kadroDoldur(); ST.kadro.forEach(b=>b.katki=0); if (!ST.duel && !ST.ekBot && PK.OYUN[id].takim && ST.kadro.length === 3 && ST.kadro.every(b => !b.bot)) { ST.oy = {}; ST.oyB = 0; faz('secim', 15000); sonra(15000, secimSon); return; } ST.tohum = (Math.random() * 1e9 | 0) + 1; if (PK.OYUN[id] && PK.OYUN[id].haritaSay) ST.tohum = PK.parkur.tohum(ST.tohum); ST.no = (ST.no || 0) + 1; { const m = PK.OYUN[id]; ST.takim = m.takimMi ? m.takimMi(ST.tohum, ST.kadro.length) : !!m.takim; } ST.son = ST.top > 1 && ST.tur === ST.top - 1; ST.rno = 1; ST.rp = []; ST.hazir = {}; ST.sonuc = null; { const s = gecmis()[id] ? 12000 : 30000; faz('kural', s) }; sonra(30000, basla); ST.kadro.forEach((b, i) => { if (b.bot) sonra(600 + Math.random() * 2500, () => { if (b.bot) PK.hazir(i); }); });  }
PK.hazir = i => { if (!host()) { Ag.yolla({ k: 'hz' }); return; } if (ST.faz !== 'kural') return; ST.hazir[i] = 1; yaySt(); UI.guncel(ST); if (ST.kadro.every((b, j) => b.bot || ST.hazir[j])) sonra(500, basla); };
function basla() { if (ST.faz !== 'kural') return; oynandi(ST.oyun); raundBasla(); }
function raundBasla() { faz('oyun', 3000); sonra(3000, () => { O.dur = false; sonD = 1; yaySt(); UI.say('BAŞLA!'); PK.ses('basla'); if (ST.duel && ben > 1) UI.yazi('Sen finaldesin, şimdilik izle', -1, '#ffc531'); }); }
/* kısa oyunlar: 3 raund, puanlar toplanır */
function raundTopla(gr) {
  const R = turSay(ST.oyun), n = ST.kadro.length, s = PK.dagit(gr, n, 1), ids = ST.kadro.map((b, i) => i);
  ids.forEach(i => ST.rp[i] = (ST.rp[i] || 0) + (s[i] ? s[i].puan : 0));
  if (ST.rno >= R) return PK.sirala(ids, i => ST.rp[i]);
  const w = [].concat(gr[0]);
  O.olay('yaz', [-1, 'Raund ' + ST.rno + ': ' + (w.length === 1 ? ST.kadro[w[0]].ad + ' aldı!' : 'berabere!'), '#e0a200']);
  sonra(2800, () => { ST.rno++; ST.tohum = (Math.random() * 1e9 | 0) + 1; ST.no++; const m = PK.OYUN[ST.oyun]; ST.takim = m.takimMi ? m.takimMi(ST.tohum, n) : !!m.takim; raundBasla(); });
  return null;
}
function oyunBitti() { PK.katki(ST,O);let gr = O.bitti; if (ST.duel) { const ilk = [].concat(gr[0]), w = ilk.length === 1 ? ilk[0] : Math.random() * 2 | 0; if (ST.duel.asama === 1) return finaleGec(w); gr = [[w], [1 - w], [2]]; } else if (turSay(ST.oyun) > 1) { gr = raundTopla(gr); if (!gr) return; } const n = ST.kadro.length, s = PK.dagit(gr, n, ST.son ? 2 : 1); ST.sonuc = ST.kadro.map((b, i) => Object.assign({ i }, s[i] || { sira: n, puan: 0 }, { d: O.mod.deger && O.oy[i] ? O.mod.deger(O, O.oy[i], true) : '' })); ST.rek = O.rekor; if (O.bonus) for (const i in O.bonus) { ST.sonuc[i].puan += O.bonus[i][0]; ST.sonuc[i].bonus = O.bonus[i][1]; } PK.kupaPuan(ST,O); ST.kadro.forEach((b, i) => { b.once = b.puan; b.puan += ST.sonuc[i].puan; if(ST.mod==='zirve'){ b.turlar.push(ST.sonuc[i].puan);if(b.turlar.length===5){const kayip=Math.min(...b.turlar);b.puan-=kayip;ST.sonuc[i].puan-=kayip;ST.sonuc[i].bonus='En düşük tur silindi'}} if (ST.sonuc[i].sira === 1) b.kaz = (b.kaz || 0) + 1; }); if (ST.mod === 'tek' || ST.top === 1) { faz('sonuc', 6000); sonra(6000, () => faz('kursu')); return; } faz('sonuc', 3600); sonra(3600, () => { faz('tablo', 5500); sonra(5500, () => { ST.tur++; if (ST.tur >= ST.top) faz('kursu'); else turAc(); }); }); }
/* fazı ekrana uygula (herkes) */
let onF = '', onNo = -1;
function uygula(tazele) {
  const f = ST.faz; PK.bitis = bitis; const yeni = f !== onF || ST.no !== onNo; if (kon) { kon.goster(f === 'oyun'); if (f === 'oyun') { const a = PK.OYUN[ST.oyun].tusAd || ['Zıpla', 'İt', 'Tut', 'Eğil']; a.forEach((x, i) => kon.ad(i, x)); } } document.body.dataset.faz = f;const tema=PK.OYUN[ST.oyun];document.body.style.setProperty('--oyun',tema&&f!=='menu'?tema.renk:'#ffd351');document.body.style.setProperty('--oyun2',tema&&f!=='menu'?tema.renk2||tema.renk:'#8661ee'); if (f !== 'oyun' && document.pointerLockElement) document.exitPointerLock();
  if (f === 'menu' || f === 'oyla' || f === 'oylandi' || f === 'secim' || f === 'sansli') { if (!vitrin || vitrin.tip !== 'menu' || (!!vitrin.kare !== (ST.mod==='pm' && !!PK.parkur?.iskele))) { vitrinKur('menu'); } else if (tazele || yeni) vitrinDiz(); if (yeni) PK.muzik.dur(); }
  if (f === 'kural' && (yeni || !O)) { dunyaKur(); PK.muzik.bas(O.mod.muzik || 262); } if (f === 'oyun' && O && onNo !== ST.no) dunyaKur(); if ((f === 'oyun' || f === 'sonuc' || f === 'tablo') && !O) dunyaKur();
  if (f === 'sonuc' && yeni) { const w = ST.sonuc.filter(s => s.sira === 1); w.forEach(s => { if (kar[s.i]) kar[s.i].poz = 'zafer'; }); PK.ses('kazan', w.some(s => s.i === ben) ? 1 : .5); }
  if (f === 'kursu' && yeni) { vitrinKur('kursu'); PK.ses('kazan'); PK.muzik.bas(294); const s = siraliKadro(), b = ST.kadro[ben]; try { if (window.BV_SDK) BV_SDK.finish('parti', 'Parti Kupası', b ? b.puan * 10 : 0, !!b && !!s[0] && b.puan === s[0].puan); } catch (e) {} }
  onF = f; onNo = ST.no; portreler(); UI.faz(ST, yeni);
}
PK.uygula = uygula;

/* ---------- ağ olayları ---------- */
Ag.durum = (t, hata) => UI.ag(t, hata);
Ag.geldi = (id, m) => { const ad = PK.temiz(m.ad) || 'Oyuncu', kim = String(m.kim || ''); let b = ST.kadro.find(x => x.i !== ben && x.kim && x.kim === kim) || ST.kadro.find(x => x.i !== ben && x.bot && x.kim && x.asil === ad); const hv = PK.HAYVAN.includes(m.hayvan) ? m.hayvan : null; const oyunda = !['menu', 'kursu', 'yukle'].includes(ST.faz);
  if (b) { b.bot = false; b.ad = b.asil || b.ad; b.kim = kim; } else { b = ST.kadro.slice().reverse().find(x => x.bot && !x.kim) || (ST.kadro.length < 8 && !oyunda ? null : ST.kadro.slice().reverse().find(x => x.bot)); if (!b) { b = { puan: 0, hayvan: hv || 'ayi' }; if (oyunda || ST.kadro.length >= 8) { Ag.birine(id, { k: 'dolu' }); const c = Ag.bag.get(id); setTimeout(() => c && c.close(), 400); return; } ST.kadro.push(b); } b.bot = false; let a = ad, n = 2; while (ST.kadro.some(x => x !== b && x.ad === a)) a = ad.slice(0, 11) + ' ' + n++; b.ad = b.asil = a; if (hv && !oyunda) b.hayvan = hv; b.kim = kim; }
  b.bag = id; if (!oyunda) { kadroDoldur(); yerBildir(); } duzenle(); if (O) { const p = O.oy[b.i]; if (p) { p.bot = false; p.uzG = { x: 0, z: 0 }; p.uzM = {}; } } Ag.birine(id, { k: 'sen', i: b.i }); yaySt(); uygula(true); UI.not(b.ad + ' geldi'); };
Ag.gitti = id => { const b = ST.kadro.find(x => x.bag === id); if (!b) return; b.bot = true; b.bag = null; b.asil = b.ad; UI.not(b.ad + ' ayrıldı, yerini bot aldı'); if (O) { const p = O.oy[b.i]; if (p) { p.bot = true; p.uzG = p.uzM = null; } } if (ST.faz === 'menu') { ST.kadro.splice(ST.kadro.indexOf(b), 1); kadroDoldur(); ST.kadro.forEach(x => { if (x.bag) Ag.birine(x.bag, { k: 'sen', i: x.i }); }); } if (ST.faz === 'kural') PK.hazir(b.i); if (ST.faz === 'oyla' && ST.oy[b.i] == null) PK.oyVer(0, b.i); yaySt(); uygula(true); };
Ag.veri = (m, id) => {
  if (id) { const b = ST.kadro.find(x => x.bag === id); if (!b) return; if (m.k === 'g' && O && Array.isArray(m.g)) { const p = O.oy[b.i]; if (!p || p.bot) return; const x = +m.g[0] / 100 || 0, z = +m.g[1] / 100 || 0, l = Math.max(1, Math.hypot(x, z)), g = m.g[2] | 0; p.uzG = { x: x / l, z: z / l, zip: g & 1, egil: g >> 1 & 1, it: g >> 2 & 1, tut: g >> 3 & 1 }; p.uzA = (+m.g[3] || 0) / 100; p.uzM = p.uzM || {}; for (const k of (O.mod.id==='parkur'?['zip','it','egil']:['zip','it'])) if (p.uzG[k]) p.uzM[k] = 1; } else if (m.k === 'hz') PK.hazir(b.i); else if (m.k === 'th') PK.tahmin(m.h, b.i); else if (m.k === 'laf') PK.laf(m.n, b.i); else if (m.k === 'oy') PK.oyVer(kis(m.o | 0, 0, 2), b.i); else if (m.k === 'hv' && PK.HAYVAN.includes(m.h) && ST.faz === 'menu') { b.hayvan = m.h; duzenle(); yaySt(); uygula(true); } return; }
  if (m.k === 'sen') { ben = m.i | 0; if (O) { O.ben = ben; onNo = -1; } } else if (m.k === 'd') anlik(m); else if (m.k === 'laf') PK.lafGoster(m.i, m.n); else if (m.k === 'st') { const kd = JSON.stringify(ST.kadro.map(b => [b.ad, b.hayvan, b.bot])); const kay = m.st.kay, bas = m.st.bas; delete m.st.kay; Object.assign(ST, m.st); bitis = performance.now() + (m.st.kal || 0); const yeniO = !O || onNo !== ST.no; uygula(kd !== JSON.stringify(ST.kadro.map(b => [b.ad, b.hayvan, b.bot]))); if (ST.faz === 'oyun' && O) { if (yeniO && kay) kay.forEach(e => O.isle(e[0], e[1])); if (bas && O.dur) { O.dur = false; UI.say('BAŞLA!'); PK.ses('basla'); if (ST.duel && ben > 1) UI.yazi('Sen finaldesin, şimdilik izle', -1, '#ffc531'); } } }
};
Ag.koptu = () => { if (O) O.dur = true; UI.ag('Bağlantı koptu, yeniden deneniyor', true); };
PK.hayvanSec = y => { const v = PK.varHayvan, b = ST.kadro[ben]; if (!b || v.length < 2) return; const h = v[(v.indexOf(b.hayvan) + y + v.length) % v.length]; yaz('pk_hayvan', h); PK.ses('sec'); if (host()) { b.hayvan = h; duzenle(); yaySt(); uygula(true); } else Ag.yolla({ k: 'hv', h }); };

/* ---------- döngü ---------- */
let sonT = 0, fpsO = 60, olc = 0; PK.istat = { cagri: 0, ucgen: 0 };
function kare(n) {
  requestAnimationFrame(kare); const dt = Math.min(.1, (n - sonT) / 1000 || .016); sonT = n; if (PK.elle || document.hidden) return; ciz(dt, true);
  /* akıcılık düşerse çözünürlüğü kıs */
  if (ST.faz === 'oyun') bvEk.olc(dt, () => { if (kal === 'dusuk') return false; kal = kal === 'yuksek' ? 'orta' : 'dusuk'; boyut(); return true; }, !!oku('pk_kalite', ''));
  fpsO += (1 / Math.max(dt, .001) - fpsO) * .04; olc += dt; if (olc > 2.5 && ST.faz === 'oyun') { olc = 0; const o = PK.olcek || 1; if (fpsO < 40 && o <= .75 && sahne && sahne.su && sahne.su.ayna) { sahne.su.ayna = null; sahne.su.U.uAyV.value = 0; } if (fpsO < 52 && o > .6) { PK.olcek = o - .12; boyut(); } else if (fpsO > 58.5 && o < 1 && fpsO < 70) { PK.olcek = Math.min(1, o + .06); boyut(); } }
}
function ciz(dt, sim, bos) {
  if (!sahne) return; cizer.info.reset(); if (sim) adimla(dt); if (!sahne) return; if (O) oyunKare(dt); else if (vitrin) vitrinKare(dt); fx.kare(dt); ort.kare(dt); if (bos || PK.bosCiz || (O && O.mod.arcade && ST.faz === 'oyun')) return; const s = sahne.su; if (s && s.ayna && O !== undefined) s.ayna(cizer, sahne, kam); if (PK.son) PK.son(cizer, sahne, kam, kal); else cizer.render(sahne, kam); PK.istat.cagri = cizer.info.render.calls; PK.istat.ucgen = cizer.info.render.triangles;
}
PK.kareCiz = ciz; PK.hiz = v => { hizT = v; }; PK.adimla = adimla;
/* sekme gizliyken kurucunun oyunu sürsün */
try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'], { type: 'text/javascript' }))); let g = 0; w.onmessage = () => { const n = performance.now(); if (document.hidden && !PK.elle && O && O.host && Ag.bag.size) { let d = Math.min(.3, (n - g) / 1000); while (d > 0) { adimla(Math.min(d, .08)); d -= .08; } } g = n; }; } catch (e) {}

async function ac() {
  boyut(); try { UI.yukle(.1); await RAPIER.init(); UI.yukle(.35); await PK.karYukle(PK.HAYVAN, () => 0); UI.yukle(.9); } catch (e) { UI.ag((e && e.message) || 'Yükleme başarısız', true); return; }
  const h = Ag.hayvan && PK.varHayvan.includes(Ag.hayvan) ? Ag.hayvan : oku('pk_hayvan', 'ayi'); Ag.hayvan = PK.varHayvan.includes(h) ? h : PK.varHayvan[0]; ST.kadro = [{ ad: Ag.ad || oku('bv_online_name', '') || 'Sen', hayvan: Ag.hayvan, bot: false, puan: 0, kim: Ag.kim }]; ST.dolu = kis(parseInt(oku('pk_dolu', '8'), 10) || 8, 2, 8); ST.bot = oku('pk_bot', Ag.oda ? '0' : '1') !== '0'; kadroDoldur(); requestAnimationFrame(kare);
  if (Ag.oda && qs.get('rol') === 'katil') { ST.faz = 'bekle'; uygula(); vitrinKur('menu'); } else { faz('menu'); const d = qs.get('oyun'); /* Islak Parkur kendi mod menüsüyle açılır */ if (d === 'parkur' && PK.pm) { PK.pm.ac(); faz('menu'); } else if (d && PK.OYUN[d]) { ST.mod = 'tek'; PK.H.basla(d); } } UI.yukle(1); Ag.baslat(); PK.hazirMi = true;
}
PK.ac = ac;
})();
