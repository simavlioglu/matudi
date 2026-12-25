/* Kaçış Odası · plan: odaların ölçüleri, engeller, basamaklar, etkileşim yerleri. Saf veri; node'da da çalışır. Y yukarı, -Z kuzey (çıkış). */
(function (G) {
'use strict';
const KC = G.KC = G.KC || {}, R = Math.PI / 180;
const ODA = [
  { ad: 'Saatçi Dükkânı', z: 0, tip: 'sekiz', a: 6, h: 5.6, cik: -6 },
  { ad: 'Kaptan Köşkü', z: -14.5, tip: 'kutu', x: 6.5, zy: 5.5, h: 4.3, cik: -20 },
  { ad: 'Deney Odası', z: -30, tip: 'daire', a: 7, h: 6.4, cik: -37 }
];
/* duvara yasla: aci 0 = kuzey, 90 = dogu. ic = duvardan uzaklik, yan = duvara bakarken saga */
function duv(o, aci, ic, yan, y) {
  const t = aci * R, n = [Math.sin(t), -Math.cos(t)], s = [Math.cos(t), Math.sin(t)], O = ODA[o]; let d;
  if (O.tip === 'kutu') d = aci % 180 ? O.x : O.zy; else d = O.a;
  return { p: [n[0] * (d - ic) + s[0] * (yan || 0), y || 0, O.z + n[1] * (d - ic) + s[1] * (yan || 0)], r: -t };
}
const yer = (o, x, z, y, r) => ({ p: [x, y || 0, ODA[o].z + z], r: r || 0 });
/* bulmaca aygıtları: konum + yakın çekim kamerası (yerel: [x,y,z] bakış noktası ve uzaklık) + durma yarıçapı */
const AYGIT = {
  disli: Object.assign(duv(0, 45, .06, 0, 0), { bak: [0, 1.75, .1], kam: [0, 1.85, 2.75], dur: 1.5, yr: 1.9 }),
  saat: Object.assign(duv(0, 315, .1, 0, 0), { bak: [0, 2.12, .5], kam: [0, 2.0, 2.35], dur: 1.6, yr: 1.7 }),
  muzik: Object.assign(duv(0, 270, .5, .25, 0), { bak: [0, 1.42, 0], kam: [0, 1.65, 2.3], dur: 1.2, yr: 1.8 }),
  kapi: Object.assign(duv(0, 0, 0, 1.62, .36), { bak: [0, 1.36, .1], kam: [0, 1.42, 1.25], dur: 1.0, yr: 1.3 }),
  dumen: Object.assign(yer(1, 4.35, -.1, .5, -90 * R), { bak: [0, 1.42, .1], kam: [0, 1.75, 2.45], dur: 1.1, yr: 1.6 }),
  harita: Object.assign(yer(1, -.6, .5, 0, 0), { bak: [0, .92, .02], kam: [0, 2.72, 1.05], dur: 1.45, yr: 1.9 }),
  terazi: Object.assign(duv(1, 180, .75, 3.9, 0), { bak: [0, 1.2, .05], kam: [0, 1.55, 2.25], dur: 1.25, yr: 1.7 }),
  fener: Object.assign(duv(1, 270, .35, .1, 0), { bak: [0, 1.75, .2], kam: [0, 1.8, 2.7], dur: 1.2, yr: 1.7 }),
  kolSol: Object.assign(duv(1, 0, .1, -2.75, 0), { dur: 1.0, yr: 1.2 }),
  kolSag: Object.assign(duv(1, 0, .1, 2.75, 0), { dur: 1.0, yr: 1.2 }),
  iksir: Object.assign(duv(2, 55, .8, 0, 0), { bak: [0, 1.2, 0], kam: [0, 1.75, 2.3], dur: 1.3, yr: 1.8 }),
  gosterge: Object.assign(duv(2, 112, .35, 0, 0), { bak: [0, 1.5, .1], kam: [0, 1.6, 2.35], dur: 1.2, yr: 1.7 }),
  lazer: Object.assign(duv(2, 262, 1.55, 0, 0), { bak: [0, .95, .02], kam: [0, 2.6, 1.35], dur: 1.4, yr: 1.9 })
};
const PLAKA = []; for (let i = 0; i < 6; i++) { const t = (30 + i * 60) * R; PLAKA.push([Math.sin(t) * 3.75, -30 - Math.cos(t) * 3.75]); }
/* ipucu yerleri. ad: "…'e bak" cümlesinde geçer */
const YER = {
  tablo: Object.assign(duv(0, 90, .06, -1.75, 1.75), { oda: 0, ad: 'Yelkenli tablo', nere: 'doğu duvarında' }),
  hali: Object.assign(yer(0, -.2, 2.95, 0), { oda: 0, ad: 'Halının altı', nere: 'girişteki halıda' }),
  cekmece: Object.assign(duv(0, 90, .55, .75, .62), { oda: 0, ad: 'Tezgâhın çekmecesi', nere: 'doğudaki tezgâhta' }),
  kitap: Object.assign(duv(0, 135, .35, .9, 1.28), { oda: 0, ad: 'Raftaki kitap', nere: 'güneydoğu rafında' }),
  foto: Object.assign(duv(0, 225, .07, -1.75, 1.62), { oda: 0, ad: 'Eski fotoğraf', nere: 'sobanın yanında' }),
  vazo: Object.assign(duv(0, 180, .8, -2.1, .78), { oda: 0, ad: 'Çiçekli vazo', nere: 'vitrinin önünde' }),
  masa: Object.assign(yer(0, .42, .5, 1.02), { oda: 0, ad: 'Yuvarlak masadaki zarf', nere: 'odanın ortasında' }),
  somine: Object.assign(duv(0, 225, .55, .72, 1.3), { oda: 0, ad: 'Sobanın üstündeki kutu', nere: 'güneybatıda' }),
  muzikkutusu: Object.assign(duv(0, 270, .5, -1.72, .82), { oda: 0, ad: 'Müzik kutusu', nere: 'çanların yanında', ozel: 1 }),
  gramofon: Object.assign(duv(0, 135, .75, -1.35, .8), { oda: 0, ad: 'Gramofon', nere: 'güneydoğu köşesinde', ozel: 1 }),

  kure: Object.assign(yer(1, 1.35, 1.75, .86), { oda: 1, ad: 'Dünya küresi', nere: 'harita masasının yanında' }),
  durbun: Object.assign(yer(1, 5.35, 2.75, 1.72, -90 * R), { oda: 1, ad: 'Dürbün', nere: 'büyük pencerenin önünde' }),
  sise: Object.assign(duv(1, 0, .7, 5.35, .98), { oda: 1, ad: 'Şişedeki mektup', nere: 'kuzeydoğu fıçısında' }),
  portre: Object.assign(duv(1, 270, .12, 3.7, 1.72), { oda: 1, ad: 'Kaptan portresi', nere: 'batı duvarında' }),
  kitaplik: Object.assign(duv(1, 270, .4, -3.2, 1.36), { oda: 1, ad: 'Seyir defteri', nere: 'batıdaki kitaplıkta' }),
  fici: Object.assign(duv(1, 180, .8, -5.4, .96), { oda: 1, ad: 'Fıçının kapağı', nere: 'güneydoğu köşesinde' }),
  top: Object.assign(duv(1, 180, 1.0, -3.75, .82), { oda: 1, ad: 'Eski top', nere: 'güney duvarında' }),
  simit: Object.assign(duv(1, 180, .1, -1.95, 1.62), { oda: 1, ad: 'Can simidi', nere: 'girişin yanında' }),
  hali2: Object.assign(yer(1, -2.7, -2.65, 0), { oda: 1, ad: 'Halının altı', nere: 'kuzeybatı halısında' }),
  kafes: Object.assign(duv(1, 0, .8, -5.5, 1.5), { oda: 1, ad: 'Papağan kafesi', nere: 'kuzeybatı köşesinde' }),
  sandik: Object.assign(yer(1, 1.75, -3.0, .52), { oda: 1, ad: 'Küçük sandık', nere: 'kapının önünde' }),
  can: Object.assign(yer(1, 4.35, -2.55, 1.85, -90 * R), { oda: 1, ad: 'Gemi çanı', nere: 'dümenin yanında' }),
  masa2: Object.assign(yer(1, -1.7, .62, .945, 1.07), { oda: 1, ad: 'Rulo parşömen', nere: 'harita masasında' }),

  tahta: Object.assign(duv(2, 305, .3, 0, 1.62), { oda: 2, ad: 'Kara tahta', nere: 'kuzeybatıda' }),
  mikroskop: Object.assign(duv(2, 326, .8, 0, 1.0), { oda: 2, ad: 'Mikroskop', nere: 'kara tahtanın sağında' }),
  saksi: Object.assign(duv(2, 150, .85, 0, .8), { oda: 2, ad: 'Dev saksı', nere: 'güneydoğuda' }),
  kavanoz: Object.assign(duv(2, 80, .45, 0, 1.34), { oda: 2, ad: 'Işıklı kavanoz', nere: 'doğu rafında' }),
  defter: Object.assign(duv(2, 30, 1.0, 0, 1.12), { oda: 2, ad: 'Deney defteri', nere: 'kuzeydoğu kürsüsünde' }),
  bobin: Object.assign(duv(2, 212, .95, 0, 1.0), { oda: 2, ad: 'Kıvılcım bobini', nere: 'güneybatıda' }),
  poster: Object.assign(duv(2, 130, .14, 0, 1.75), { oda: 2, ad: 'Duvar afişi', nere: 'doğu duvarında' }),
  gezegen: Object.assign(yer(2, 0, 0, 1.5), { oda: 2, ad: 'Gezegen maketi', nere: 'odanın ortasında' }),
  dolap: Object.assign(duv(2, 236, .5, 0, 1.2), { oda: 2, ad: 'Ecza dolabı', nere: 'batı duvarında' }),
  paspas: Object.assign(yer(2, 0, 5.4, 0), { oda: 2, ad: 'Paspasın altı', nere: 'girişte' }),
  kutu: Object.assign(duv(2, 286, .7, 0, .66), { oda: 2, ad: 'Mühürlü kutu', nere: 'batıda' })
};
/* yerdeki dişliler */
const DISLI = [duv(0, 90, .5, -.35, 1.06), duv(0, 135, .35, -.15, 1.98), yer(0, -3.4, 1.1, .06), duv(0, 180, .5, 1.9, .62), yer(0, 2.1, -3.0, .06)];
/* bölgeler: birleşimin içi yürünebilir */
const BOLGE = [
  { t: 'sekiz', x: 0, z: 0, a: 6 }, { t: 'koridor', x: 1, z0: -9.6, z1: -5.2, kapi: 0 }, { t: 'kutu', x: 6.5, zy: 5.5, z: -14.5 },
  { t: 'koridor', x: 1, z0: -23.8, z1: -19.4, kapi: 1 }, { t: 'daire', x: 0, z: -30, a: 7 }, { t: 'koridor', x: 1, z0: -38.4, z1: -36.2, kapi: 2 }, { t: 'kutu', x: 2.6, zy: 2.2, z: -39.6, kapi: 2 }
];
/* engeller: [x, z, r] daire | [x, z, hx, hz, donus] kutu ; dünya */
const E = [], dE = (o, a, ic, yan, hx, hz) => { const d = duv(o, a, ic, yan); E.push([d.p[0], d.p[2], hx, hz, d.r]); }, dD = (o, a, ic, yan, r) => { const d = duv(o, a, ic, yan); E.push([d.p[0], d.p[2], r]); };
E.push([0, 0, 1.0]);                                   // yuvarlak masa
dE(0, 90, .45, .35, 1.35, .45); dE(0, 135, .3, .4, 1.3, .3); dD(0, 135, .75, -1.35, .42); dE(0, 315, .35, 0, .62, .4); dE(0, 270, .5, .25, 1.15, .3); dD(0, 270, .5, -1.72, .36);
dE(0, 225, .55, .72, .62, .5); dD(0, 180, .8, -2.1, .4); dE(0, 180, .5, 1.9, .6, .4); dE(0, 45, .1, 0, 1.6, .16);
E.push([-.6, -14.0, 1.25, .78, 0], [1.35, -12.75, .42], [1.75, -17.5, .45, .32, 0], [4.35 + .25, -14.6, .3], [5.35, -11.75, .3], [4.35, -17.05, .16]);
dE(1, 180, .75, 3.9, .95, .5); dE(1, 270, .3, .1, 1.3, .25); dE(1, 270, .3, -3.2, 1.1, .3); dD(1, 0, .7, 5.35, .5); dD(1, 180, .8, -5.4, .5); dE(1, 180, 1.0, -3.75, .5, .8); dD(1, 0, .8, -5.5, .32);
E.push([0, -30, .75]);
dE(2, 55, .75, 0, 1.25, .5); dE(2, 112, .3, 0, 1.3, .3); dE(2, 262, 1.55, 0, 1.25, .85); dE(2, 305, .3, 0, 1.1, .25); dE(2, 326, .8, 0, .6, .4); dD(2, 150, .85, 0, .6); dE(2, 80, .4, 0, .7, .3); dD(2, 30, 1.0, 0, .35); dD(2, 212, .95, 0, .5); dE(2, 236, .4, 0, .6, .3); dE(2, 286, .7, 0, .45, .35);
const BAYKUS = [[-2.0, -5.15], [-1.9, -9.6], [duv(2, 344, 1.0).p[0], duv(2, 344, 1.0).p[2]]]; BAYKUS.forEach(b => E.push([b[0], b[1], .2]));
const ss = (a, b, v) => { v = (v - a) / (b - a); v = v < 0 ? 0 : v > 1 ? 1 : v; return v; };
function zemin(x, z) {                                 // yer yüksekliği
  if (z > -8.2) return .36 * ss(-3.55, -4.15, z) * (z < -6.4 ? 1 - ss(-6.6, -7.9, z) : 1);
  if (z > -20) return .5 * ss(2.45, 3.15, x);
  const d = Math.hypot(x, z + 30); return z < -37 ? 0 : .3 * (1 - ss(1.75, 2.35, d));
}
function yakin(b, x, z, r) {
  if (b.t === 'kutu' || b.t === 'koridor') { const hx = b.x - r, z0 = b.t === 'kutu' ? b.z - b.zy + r : b.z0 + r, z1 = b.t === 'kutu' ? b.z + b.zy - r : b.z1 - r; return [Math.max(-hx, Math.min(hx, x)), Math.max(z0, Math.min(z1, z))]; }
  if (b.t === 'daire') { const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz), a = b.a - r; return d <= a ? [x, z] : [b.x + dx / d * a, b.z + dz / d * a]; }
  let px = x - b.x, pz = z - b.z; for (let k = 0; k < 3; k++) for (let i = 0; i < 8; i++) { const t = i * 45 * R, nx = Math.sin(t), nz = -Math.cos(t), f = px * nx + pz * nz - (b.a - r); if (f > 0) { px -= nx * f; pz -= nz * f; } } return [px + b.x, pz + b.z];
}
/* konumu düzelt: duvar + engel. kapi: [0/1,0/1,0/1] açık kapılar */
function duzelt(x, z, kapi, r) {
  r = r || .34;
  for (let k = 0; k < 3; k++) {
    for (const e of E) {
      if (e.length === 3) { const dx = x - e[0], dz = z - e[1], d = Math.hypot(dx, dz), a = e[2] + r; if (d < a) { if (d < 1e-4) { x += a; continue; } x = e[0] + dx / d * a; z = e[1] + dz / d * a; } }
      else { const c = Math.cos(e[4]), s = Math.sin(e[4]), dx = x - e[0], dz = z - e[1], lx = dx * c - dz * s, lz = dx * s + dz * c, qx = Math.max(-e[2], Math.min(e[2], lx)), qz = Math.max(-e[3], Math.min(e[3], lz)); let ux = lx - qx, uz = lz - qz, d = Math.hypot(ux, uz); if (d >= r) continue; let nx, nz; if (d > 1e-5) { nx = qx + ux / d * r; nz = qz + uz / d * r; } else { const ax = e[2] - Math.abs(lx), az = e[3] - Math.abs(lz); if (ax < az) { nx = Math.sign(lx || 1) * (e[2] + r); nz = lz; } else { nx = lx; nz = Math.sign(lz || 1) * (e[3] + r); } } x = e[0] + nx * c + nz * s; z = e[1] - nx * s + nz * c; }
    }
    let en = 1e9, ex = x, ez = z; for (const b of BOLGE) { if (b.kapi != null && !kapi[b.kapi]) continue; const p = yakin(b, x, z, r), d = Math.hypot(p[0] - x, p[1] - z); if (d < en) { en = d; ex = p[0]; ez = p[1]; } } x = ex; z = ez;
  }
  return [x, z];
}
const odaNo = z => z > -7.5 ? 0 : z > -21.5 ? 1 : 2;
KC.PLAN = { ODA, AYGIT, YER, DISLI, PLAKA, BAYKUS, BOLGE, ENGEL: E, duv, yer, zemin, duzelt, yakin, odaNo, dogus: i => { const t = i / 8 * Math.PI * 2; return [Math.sin(t) * 1.5 * .9 - .2, 0, 1.8 + Math.cos(t) * .9]; } };
if (typeof module !== 'undefined') module.exports = KC;
})(typeof window !== 'undefined' ? window : globalThis);
