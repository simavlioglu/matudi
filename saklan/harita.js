/* Saklan · haritalar: ölçüler karakter birimiyle (hayvan boyu 1.68). Mobilya çarpışma kutuları, eşya türleri, eşyanın durabileceği yerler. Node'da da çalışır. */
(function (G) {
'use strict';
const SK = G.SK = G.SK || {};
/* ---- dönüşülebilir türler: ad, yarıçap, boy ---- */
SK.TUR = {
  yastik: ['Yastık', .46, .42], kitap: ['Kitap yığını', .4, .52], vazo: ['Vazo', .32, .95], saksi: ['Saksı', .44, 1.3], lamba: ['Masa lambası', .38, .98], abajur: ['Abajur', .46, 2.1], saat: ['Masa saati', .36, .72], mum: ['Mumlar', .34, .52], hediye: ['Hediye', .5, .84], puf: ['Puf', .62, .6], sepet: ['Yün sepeti', .5, .72], radyo: ['Radyo', .48, .62], cerceve: ['Çerçeve', .34, .66], odun: ['Odun sepeti', .56, .74], kupa: ['Kupa', .26, .4], kure: ['Kar küresi', .32, .62],
  tencere: ['Tencere', .46, .56], caydanlik: ['Çaydanlık', .4, .82], ekmek: ['Ekmek', .44, .36], kavanoz: ['Kavanoz', .28, .6], sut: ['Süt şişesi', .22, .74], meyve: ['Meyve kasesi', .46, .52], pasta: ['Pasta', .46, .62], mikser: ['Mikser', .42, .9], tost: ['Ekmek kızartma', .4, .56], tabak: ['Tabaklar', .4, .34], cop: ['Çöp kovası', .44, 1], tabure: ['Tabure', .44, .96], un: ['Un çuvalı', .44, .78], kabak: ['Balkabağı', .48, .6],
  ayicik: ['Oyuncak ayı', .5, 1.08], kup: ['Harf küpü', .46, .74], top: ['Top', .44, .88], tren: ['Tren', .46, .66], robot: ['Robot', .4, 1.02], ordek: ['Ördek', .42, .7], halka: ['Halkalar', .4, .82], davul: ['Davul', .46, .62], roket: ['Roket', .38, 1.2], topac: ['Topaç', .36, .6], araba: ['Araba', .5, .54], kumbara: ['Kumbara', .44, .62], blok: ['Blok kule', .5, .86], kalem: ['Kalemlik', .3, .66], tavsan: ['Tavşan', .42, 1.16], gemi: ['Yelkenli', .44, .96]
};
SK.TURL = Object.keys(SK.TUR); SK.TURN = {}; SK.TURL.forEach((t, i) => { SK.TURN[t] = i; });

/* ---- mobilya: kol = çarpışma kutuları [x,z,w,d,y0,y1,gör], yz = eşya konabilir yüzeyler [sınıf,x,z,w,d,y] (yerel; ön = +z) ---- */
const M = SK.MOB = {
  kutu: { kol: o => [[0, 0, o.w, o.d, o.y || 0, o.h, 1]] },
  hali: { kol: () => [] },
  kanepe: { w: 5, d: 2, kol: o => [[0, .1, o.w - 1, 1.8, 0, .85, 1], [0, -.78, o.w, .5, 0, 1.75, 1], [-o.w / 2 + .28, .1, .56, 1.9, 0, 1.2, 1], [o.w / 2 - .28, .1, .56, 1.9, 0, 1.2, 1]], yz: o => [['oturak', 0, .25, o.w - 1.5, 1.1, .85]] },
  sehpa: { w: 2.8, d: 1.5, kol: o => [[0, 0, o.w, o.d, .1, .78, 1]], yz: o => [['sehpa', 0, 0, o.w - .3, o.d - .3, .78]] },
  somine: { w: 4.6, d: 1.7, kol: () => [[0, -.1, 4.4, 1.3, 0, 6, 1], [0, .12, 4.9, 1.6, 2.42, 2.66, 0], [0, .9, 4.6, 1, 0, .2, 0]], yz: () => [['somine', 0, .55, 4.4, .5, 2.66]] },
  kutuphane: { w: 4, d: .95, h: 5, kol: o => [[0, 0, o.w, o.d, 0, o.h, 1]], yz: o => [['raf', -o.w / 4, .1, o.w / 2 - .5, .5, 2.02], ['raf', o.w / 4, .1, o.w / 2 - .5, .5, 3.02]] },
  alcakraf: { w: 3.2, d: .9, h: 1.7, kol: o => [[0, 0, o.w, o.d, 0, o.h, 1]], yz: o => [['ustraf', 0, 0, o.w - .4, .5, o.h]] },
  konsol: { w: 3.6, d: 1.05, h: 1.5, kol: o => [[0, 0, o.w, o.d, 0, o.h, 1]], yz: o => [['konsol', 0, 0, o.w - .4, o.d - .3, o.h]] },
  masa: { w: 4.4, d: 2.2, h: 1.55, kol: o => [[0, 0, o.w, o.d, 1.3, o.h, 1]].concat([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(k => [k[0] * (o.w / 2 - .24), k[1] * (o.d / 2 - .24), .22, .22, 0, 1.3, 0])), yz: o => [['masa', 0, 0, o.w - .5, o.d - .5, o.h]] },
  yuvmasa: { r: 1.6, h: 1.5, kol: o => [[0, 0, o.r * 1.75, o.r * 1.75, o.h - .16, o.h, 1], [0, 0, .34, .34, 0, o.h - .16, 0]], yz: o => [['masa', 0, 0, o.r * 1.35, o.r * 1.35, o.h]] },
  sandalye: { w: .95, d: .95, kol: () => [[0, .04, .92, .92, .72, .86, 0], [0, -.4, .92, .14, .86, 1.95, 0]] },
  piyano: { w: 3.2, d: 1.3, kol: () => [[0, -.15, 3.2, .95, 0, 2.3, 1], [0, .5, 3.1, .5, .95, 1.2, 0]], yz: () => [['ustraf', 0, -.15, 2.7, .5, 2.3]] },
  tabure_uzun: { w: 1.6, d: .7, kol: () => [[0, 0, 1.6, .7, .5, .8, 0]] },
  cam_agac: { r: 1.35, kol: () => [[0, 0, 1.9, 1.9, .7, 5, 1], [0, 0, .6, .6, 0, .7, 0]] },
  oturak: { w: 5.4, d: 1.3, h: .82, kol: o => [[0, 0, o.w, o.d, 0, o.h, 1]], yz: o => [['oturak', 0, 0, o.w - .5, o.d - .4, o.h]] },
  duzluk: { kol: o => [[0, 0, o.w, o.d, 0, o.h || .3, 0]] },
  korkuluk: { kol: o => [[0, 0, o.w, .14, .3, 1.25, 0]] },
  tezgah: { w: 4.2, d: 1.45, h: 1.62, kol: o => [[0, 0, o.w, o.d, 0, o.h, 1]], yz: o => o.lavabo ? [['tezgah', -o.w / 4 - .35, .1, o.w / 2 - 1, .8, o.h], ['tezgah', o.w / 4 + .35, .1, o.w / 2 - 1, .8, o.h]] : [['tezgah', 0, .1, o.w - .5, .8, o.h]] },
  firin: { w: 2.3, d: 1.5, h: 1.66, kol: () => [[0, 0, 2.3, 1.5, 0, 1.66, 1], [0, -.45, 1.9, .6, 3.4, 5.6, 0]], yz: () => [['ocak', -.55, .1, .1, .5, 1.72], ['ocak', .55, .1, .1, .5, 1.72]] },
  buzdolabi: { w: 1.9, d: 1.7, h: 4, kol: () => [[0, 0, 1.9, 1.7, 0, 4, 1]] },
  ustdolap: { w: 3, kol: () => [] },
  ada: { w: 5, d: 2, h: 1.62, kol: o => [[0, 0, o.w, o.d, 1.4, o.h, 1], [-o.w / 2 + .75, 0, 1.3, o.d - .3, 0, 1.4, 1], [o.w / 2 - .75, 0, 1.3, o.d - .3, 0, 1.4, 1]], yz: o => [['tezgah', 0, 0, o.w - .5, o.d - .5, o.h]] },
  kasa: { w: 1.4, d: .95, h: .62, kol: o => [[0, 0, o.w, o.d, 0, o.h, 0]] },
  yatak: { w: 5, d: 2.8, kol: () => [[0, 0, 5, 2.8, 2.35, 2.75, 1], [-2.38, -1.28, .24, .24, 0, 4, 0], [2.38, -1.28, .24, .24, 0, 4, 0], [-2.38, 1.28, .24, .24, 0, 3.6, 0], [2.38, 1.28, .24, .24, 0, 3.6, 0], [1.6, 1.5, .95, .3, 0, 2.5, 0]] },
  kale: { w: 5.4, d: 3.6, kol: () => [[-2.35, 1.45, .95, .95, 0, 3.1, 1], [2.35, 1.45, .95, .95, 0, 3.1, 1], [-1.3, 1.5, 1.3, .5, 0, 2, 1], [1.3, 1.5, 1.3, .5, 0, 2, 1], [-2.45, -.2, .5, 2.6, 0, 2, 1], [2.45, -.2, .5, 2.6, 0, 2, 1], [0, -1.6, 5.4, .4, 0, 2.6, 1]] },
  cadir: { r: 1.75, kol: () => { const L = []; for (let i = 0; i < 8; i++) { if (i === 0) continue; const a = i / 8 * Math.PI * 2; L.push([Math.sin(a) * 1.45, Math.cos(a) * 1.45, 1.05, .22, 0, 2.3, 1, a]); } return L; } },
  sandik: { w: 2.6, d: 1.4, h: 1.15, kol: o => [[0, 0, o.w, o.d, 0, o.h, 1]], yz: o => [['konsol', 0, 0, o.w - .6, o.d - .6, o.h]] },
  sovale: { kol: () => [[0, 0, 1.9, .5, 0, 2.6, 1]] },
  ray: { kol: () => [] },
  dolap: { w: 2.4, d: 1.4, h: 4.2, kol: o => [[0, 0, o.w, o.d, 0, o.h, 1]] },
  perde: { w: 1.9, kol: () => [] }, sus: { kol: () => [] }
};
const PI = Math.PI, S = (t, x, z, r, o) => Object.assign({}, M[t], { t, x, z, rot: r || 0 }, o);
SK.HARITA = {
  salon: {
    ad: 'Salon', alt: 'Şömine başında karlı bir akşam', W: 20, D: 15, H: 6, renk: ['#ff9a5a', '#a8442f'],
    mob: [
      S('somine', 0, -6.72), S('kutuphane', -4.75, -7), S('kutuphane', 4.75, -7), S('hali', 0, -.8, 0, { w: 9, d: 6.2, renk: ['#b8413a', '#f0d9ae', '#2f5d62'] }),
      S('kanepe', 0, 1.9, PI, { renk: '#3f7f86' }), S('sehpa', 0, -1.5), S('kanepe', -4.7, -1.7, PI / 2 - .12, { w: 2.5, renk: '#d8803f' }), S('kanepe', 4.7, -1.7, -PI / 2 + .12, { w: 2.5, renk: '#d8803f' }),
      S('cam_agac', 8.1, -5.6), S('oturak', -9.3, -1.3, PI / 2, { w: 4.6, renk: '#c9574a' }), S('perde', -9.2, -4.5, PI / 2, { renk: '#a63c3a' }), S('perde', -9.2, 1.9, PI / 2, { renk: '#a63c3a' }),
      S('masa', 5.7, 4.5), S('sandalye', 4.5, 2.9), S('sandalye', 6.7, 2.85, .15), S('sandalye', 4.6, 6.15, PI), S('sandalye', 6.8, 6.2, PI - .2), S('hali', 5.7, 4.5, 0, { w: 6, d: 4.4, renk: ['#e9d3a8', '#8a5a3a', '#c97a4a'] }),
      S('konsol', 9.4, 3.9, -PI / 2), S('dolap', 9.2, -1.2, -PI / 2, { renk: '#7d4a2c' }), S('dolap', -2.2, 6.75, PI, { renk: '#35646a' }),
      S('duzluk', -7, 5, 0, { w: 6, d: 5, h: .3 }), S('piyano', -9.2, 5, PI / 2), S('tabure_uzun', -7.9, 5, PI / 2, { }), S('korkuluk', -5.4, 2.56, 0, { w: 2.8 }), S('alcakraf', 1.7, 5.9, PI / 2, { w: 2.9 }), S('kanepe', -5.2, 6.3, PI + .5, { w: 2.4, renk: '#7a9a5a' }), S('perde', 2.6, 7.2, PI, { w: 1.5, renk: '#a63c3a' })
    ],
    yer: [['agac', 8.1, -4.1, 3, 1.4, ['hediye', 'hediye', 'ayicik'], 4], ['agac', 6.8, -5.4, .9, 1.4, ['hediye'], 1], ['ates', -3, -5.5, 1.1, .9, ['odun', 'sepet', 'mum'], 1], ['ates', 3, -5.5, 1.1, .9, ['odun', 'sepet', 'saat'], 1], ['kose', -7.4, -6.4, 1.2, .8, ['abajur', 'saksi', 'kitap'], 1], ['kose', 9.2, 6.7, .8, .8, ['saksi', 'abajur'], 1], ['kose', 9.3, 1.1, .7, 1, ['saksi', 'vazo', 'sepet'], 1], ['hali', -2.6, .2, 1.6, 2.4, ['puf', 'yastik', 'kitap'], 2], ['hali', 2.7, .1, 1.6, 2.2, ['puf', 'yastik', 'sepet'], 2], ['okuma', -5.6, 4.3, 2.4, 1.4, ['kitap', 'puf', 'sepet', 'yastik'], 3, .3], ['duvar', .2, 7, 1.6, .6, ['saksi', 'hediye', 'abajur'], 1], ['duvar', -8.6, 3.2, 1.2, .6, ['saksi', 'kitap'], 1], ['okuma', -8, 7, 1.6, .5, ['abajur', 'kitap', 'saksi'], 1, .3], ['kose', 8.9, -3.3, .7, 1.1, ['sepet', 'odun', 'puf'], 1]],
    yz: { oturak: [['yastik', 'yastik', 'kitap', 'radyo'], .9], sehpa: [['kupa', 'mum', 'kitap', 'kure', 'vazo'], 1.6], somine: [['saat', 'mum', 'cerceve', 'kure', 'vazo'], 1.15], raf: [['cerceve', 'kure', 'radyo', 'vazo', 'saat'], 1], ustraf: [['cerceve', 'lamba', 'kitap', 'kure', 'vazo'], 1], konsol: [['radyo', 'lamba', 'vazo', 'cerceve', 'mum'], 1.2], masa: [['kupa', 'mum', 'vazo', 'kupa', 'kitap'], 1.4] },
    ekle: 6
  },
  mutfak: {
    ad: 'Mutfak', alt: 'Fırında ekmek, ocakta çay', W: 19, D: 14, H: 5.6, renk: ['#ffd25e', '#3f9c93'],
    mob: [
      S('buzdolabi', -8.4, -6.05), S('tezgah', -5.2, -6.2, 0, { w: 4.4 }), S('firin', -1.8, -6.2), S('tezgah', 1.8, -6.2, 0, { w: 4.8, lavabo: 1 }), S('dolap', 5.6, -6.25, 0, { w: 2.6, renk: '#3f8f88' }), S('ustdolap', -5.2, -6.6, 0, { w: 4.4 }), S('tezgah', 8.7, -3.6, -PI / 2, { w: 5 }), S('ustdolap', 9.1, -4.2, -PI / 2, { w: 3.4 }),
      S('ada', -1.6, -1.9), S('yuvmasa', 5, 2.5), S('sandalye', 5, .75), S('sandalye', 5.1, 4.3, PI), S('sandalye', 3.2, 2.4, PI / 2), S('sandalye', 6.9, 2.6, -PI / 2), S('hali', 5, 2.5, 0, { r: 2.9, renk: ['#f3e3c2', '#e07a5f', '#3d8d88'] }),
      S('oturak', -6.4, 6.3, PI, { w: 5.6, renk: '#e0a13c' }), S('oturak', -8.85, 3.6, PI / 2, { w: 3.6, renk: '#e0a13c' }), S('masa', -5.7, 3.9, 0, { w: 3.6, d: 2 }), S('sandalye', -4.8, 2.4), S('sandalye', -6.6, 2.35, -.1),
      S('dolap', -8.75, -1.4, PI / 2, { w: 2.2, renk: '#d9854f' }), S('perde', .2, 6.6, PI, { w: 2, renk: '#e8a23a' }), S('perde', 9.1, 1.2, -PI / 2, { w: 1.9, renk: '#e8a23a' }), S('perde', 3.6, 6.6, PI, { w: 2, renk: '#e8a23a' }),
      S('konsol', 8.95, 5.2, -PI / 2, { w: 3, renk: '#3f8f88' }), S('kasa', 6.2, 6.4, PI), S('alcakraf', -1.6, 3.6, PI / 2, { w: 2.8 }), S('hali', -1.6, -4.2, 0, { w: 5, d: 1.5, renk: ['#e8b04a', '#fff1d0', '#c8553d'] }), S('kasa', -3.3, 6.5, PI)
    ],
    yer: [['tezgahalti', -6.4, -4.7, 3, .9, ['un', 'kabak', 'cop'], 2], ['tezgahalti', 2.2, -4.7, 3.6, .8, ['cop', 'un', 'kabak', 'tencere'], 2], ['ada', -4.7, -1.9, .8, 1.8, ['tabure', 'un'], 1], ['ada', -1.6, -.2, 3.8, .7, ['tabure', 'tabure', 'kabak'], 2], ['ada', 1.7, -2, .8, 1.8, ['tabure', 'cop'], 1], ['kiler', 7.3, -6.4, .8, .8, ['un', 'kabak', 'cop'], 1], ['kapi', 9, -.4, .6, 1, ['saksi', 'cop'], 1], ['kose', 8.9, 3, .6, .8, ['saksi', 'un', 'tabure'], 1], ['orta', 1.6, 2.4, 1.2, 3, ['kabak', 'tabure', 'sepet', 'un'], 2], ['pencere', 1.9, 6.4, 1.2, .7, ['saksi', 'kabak', 'sepet'], 1], ['kose', -1.6, 6.4, 1, .7, ['saksi', 'cop', 'sepet'], 1], ['kose', -8.9, .8, .7, .9, ['un', 'sepet', 'saksi'], 1], ['kiler', 7.7, 6.4, .9, .6, ['un', 'kabak'], 1], ['orta', -3.6, 1.2, 1.4, 1, ['sepet', 'tabure', 'kabak'], 1]],
    yz: { oturak: [['yastik', 'yastik', 'sepet'], .8], tezgah: [['mikser', 'tost', 'kavanoz', 'tabak', 'ekmek', 'sut', 'meyve', 'kavanoz'], .92], ocak: [['tencere', 'caydanlik'], 9], masa: [['pasta', 'kupa', 'caydanlik', 'meyve', 'tabak', 'sut', 'ekmek'], 1.35], konsol: [['kavanoz', 'tabak', 'radyo', 'vazo', 'kupa'], 1.2], ustraf: [['kavanoz', 'tencere', 'kitap', 'vazo'], 1] },
    ekle: 7
  },
  oyuncak: {
    ad: 'Oyuncak Odası', alt: 'Kale, çadır ve dönüp duran tren', W: 19, D: 15, H: 5.6, renk: ['#8fd0ff', '#6b62c9'],
    mob: [
      S('yatak', -6.7, -5.9), S('perde', -8, -4.55, 0, { w: 2.3, h: 2.35, renk: '#6f8fe0' }), S('dolap', -1.9, -6.75, 0, { w: 2.8, h: 3.9, renk: '#5fa8c9' }), S('alcakraf', 1.6, -6.95, 0, { w: 3.4, h: 1.3, renk: '#f0c25a' }), S('kale', 6.5, -5.3),
      S('hali', .2, -.4, 0, { r: 4.6, renk: ['#7cc3b0', '#fff0cf', '#f2a65e', '#e9776a'] }), S('ray', .2, -.4), S('cadir', 6.9, 4.4, -PI * .75), S('yuvmasa', -5.4, 4, 0, { r: 1.45, h: .98, renk: '#f7e3b8' }), S('sandik', -8.7, 1.1, PI / 2, { renk: '#e9776a' }), S('sovale', -1.4, 5.9, PI - .25),
      S('alcakraf', 2.2, 5.5, PI / 2, { w: 3, renk: '#7cc3b0' }), S('kanepe', 8.3, -.4, -PI / 2, { w: 2.6, renk: '#e9776a' }), S('perde', -9, 4.2, PI / 2, { w: 2, renk: '#f2b95e' }), S('perde', -9, 7, PI / 2, { w: 1.4, renk: '#f2b95e' }), S('oturak', -6, 6.8, PI, { w: 4, d: 1.1, renk: '#8f82d8' }), S('dolap', 4.6, 6.8, PI, { w: 2.2, h: 3.6, renk: '#e88fae' }), S('masa', 2.9, -3.9, .1, { w: 2.4, d: 1.4, h: 1.5, renk: '#f7e3b8' })
    ],
    yer: [['yatakalti', -5.6, -5.9, 1.8, 1.8, ['ayicik', 'tavsan', 'yastik', 'kitap'], 2], ['hali', .2, -.3, 4, 2.4, ['kup', 'blok', 'ayicik', 'topac', 'ordek', 'robot'], 6], ['ray', -5.6, -1.6, 1.4, 2.8, ['top', 'araba', 'puf', 'kup', 'davul'], 3], ['ray', 5.6, -1, 1.2, 2.6, ['top', 'tavsan', 'halka', 'puf', 'blok'], 3], ['kale', 6.5, -5.2, 2.8, 1.6, ['robot', 'ayicik', 'davul', 'top'], 2], ['kale', 5.6, -2.7, 2.6, .8, ['roket', 'gemi', 'araba', 'kup'], 2], ['kose', 9, -7, .4, .5, ['roket', 'saksi'], 1], ['masa', -5.4, 5.7, 2.8, .5, ['puf', 'davul', 'ordek'], 1], ['masa', -3.4, 3.4, .8, 1.6, ['puf', 'ayicik', 'kup'], 2], ['dolap', .3, -6.9, .6, .6, ['tavsan', 'top', 'kumbara'], 1], ['on', .7, 5.2, 1.2, 2.2, ['araba', 'blok', 'kumbara', 'halka', 'ordek'], 2], ['on', .2, 3.4, 3.4, .8, ['top', 'topac', 'tren', 'araba', 'kup'], 3], ['kose', 8.9, 1.9, .7, .9, ['saksi', 'ayicik', 'tavsan'], 1], ['kose', 8.8, 6.9, .6, .5, ['roket', 'top'], 1], ['cadir', 6.9, 4.4, .9, .9, ['yastik', 'ayicik', 'lamba'], 1]],
    yz: { oturak: [['ayicik', 'tavsan', 'yastik', 'yastik'], .8], ustraf: [['robot', 'gemi', 'kumbara', 'halka', 'kitap', 'ordek', 'tren'], 1.05], masa: [['kalem', 'kup', 'halka', 'topac', 'kalem', 'tren'], 1.5], konsol: [['ayicik', 'davul', 'tren'], 1] },
    ekle: 5
  }
};
/* haritaları genişlet: kenardaki eşya grupları birlikte dışa kayar, aralarda geniş yol açılır */
Object.values(SK.HARITA).forEach(h => { const kay = (v, d) => Math.abs(v) > 2.5 ? v + Math.sign(v) * d : v, X = 2, Z = 1.5; h.W += 2 * X; h.D += 2 * Z; Object.values(h).forEach(L => { if (Array.isArray(L)) L.forEach(o => { if (o && !Array.isArray(o) && typeof o === 'object' && o.x != null) { o.x = kay(o.x, X); o.z = kay(o.z, Z); } }); }); h.yer.forEach(q => { q[1] = kay(q[1], X); q[2] = kay(q[2], Z); }); });
/* büyük harita: eski oda ortada kalır, iç duvarlarda ikişer kapı; çevresi zikzak perdelerle bölünmüş koridor ve köşeler */
M.duvar = { kol: o => [[0, 0, o.w, .3, 0, 2.9, 1]] };
const HALKA = 4.5;
const EK = {
  salon: { es: [['kutuphane'], ['dolap', { renk: '#7d4a2c' }], ['kanepe', { w: 2.5, renk: '#7a9a5a' }], ['alcakraf', { w: 2.8 }], ['dolap', { renk: '#35646a' }], ['perde', { renk: '#a63c3a' }]], tur: [['puf', 'yastik', 'kitap'], ['saksi', 'vazo', 'abajur'], ['odun', 'sepet', 'hediye']] },
  mutfak: { es: [['dolap', { renk: '#3f8f88' }], ['tezgah', { w: 4 }], ['perde', { w: 2, renk: '#e8a23a' }], ['buzdolabi'], ['oturak', { w: 3.2, renk: '#e0a13c' }], ['dolap', { renk: '#d9854f' }]], tur: [['un', 'kabak', 'cop'], ['tabure', 'sepet', 'saksi'], ['tencere', 'un', 'kabak']] },
  oyuncak: { es: [['dolap', { h: 3.6, renk: '#5fa8c9' }], ['sandik', { renk: '#e9776a' }], ['perde', { w: 2, h: 3, renk: '#f2b95e' }], ['alcakraf', { w: 3, renk: '#7cc3b0' }], ['dolap', { h: 3.6, renk: '#e88fae' }], ['kanepe', { w: 2.6, renk: '#8f82d8' }]], tur: [['kup', 'blok', 'ayicik'], ['top', 'puf', 'davul'], ['tavsan', 'robot', 'kumbara']] }
};
Object.entries(SK.HARITA).forEach(([ad, h]) => {
  const W0 = h.W, D0 = h.D, W = h.W = W0 + 2 * HALKA, D = h.D = D0 + 2 * HALKA, e = EK[ad], ek = [];
  /* kenarlar: [orta x, orta z, dönüş (içe bakar), boy] */
  const kenar = (w, d) => [[0, -d / 2, 0, w], [0, d / 2, PI, w], [-w / 2, 0, PI / 2, d], [w / 2, 0, -PI / 2, d]];
  const nokta = (k, u, v) => { const c = Math.cos(k[2]), s = Math.sin(k[2]); return [k[0] + u * c + v * s, k[1] - u * s + v * c]; };
  const dolu = []; h.mob.forEach(m => m.kol(m).concat(m.t === 'perde' ? [[0, 0, m.w, .6]] : []).forEach(q => { const c = Math.cos(m.rot), s = Math.sin(m.rot); dolu.push([m.x + q[0] * c + q[1] * s, m.z - q[0] * s + q[1] * c, Math.max(q[2], q[3]) / 2]); }));
  kenar(W0, D0).forEach((k, ki) => {
    const L = k[3], bos = u => { const p = nokta(k, u, .7); return dolu.reduce((n, q) => n + (Math.hypot(q[0] - p[0], q[1] - p[1]) < q[2] + 1 ? 1 : 0), 0); };
    const sec = (a, b) => { let en = a, em = 1e9; for (let u = a; u <= b; u += .25) { const m = bos(u) * 10 + Math.abs(u - (a + b) / 2) * .1; if (m < em) { em = m; en = u; } } return en; };
    const G = 2.6, kapi = [sec(-L / 2 + 1.8, -2), sec(2, L / 2 - 1.8)];
    let x = -L / 2 - .3; [...kapi, null].forEach(u => { const son = u == null ? L / 2 + .3 : u - G / 2; if (son - x > .2) { const p = nokta(k, (x + son) / 2, -.15); ek.push(S('duvar', p[0], p[1], k[2], { w: son - x })); } if (u != null) x = u + G / 2; });
  });
  /* dış duvar boyunca mobilya ve saklanma eşyası; koridoru kesen perde duvarlar */
  let n = 0; kenar(W, D).forEach((k, ki) => {
    const L = k[3], uz = ki < 2;
    (uz ? [-.32, .02, .34] : [-.22, .22]).forEach((o, i) => { const t = e.es[n % e.es.length], p0 = M[t[0]], derin = t[0] === 'perde' ? .45 : (p0.d || (t[1] && t[1].d) || 1.4) / 2 + .15, p = nokta(k, o * L, derin); ek.push(S(t[0], p[0], p[1], k[2], t[1])); const q = nokta(k, o * L + (i % 2 ? -3 : 3), 1); h.yer.push(['koridor', q[0], q[1], uz ? 1.8 : 1, uz ? 1 : 1.8, e.tur[n % e.tur.length], 2]); n++; });
    (uz ? [-.15, .18] : [0]).forEach((o, i) => { const boy = 2.5, ic = (i + ki) % 2, p = nokta(k, o * L, ic ? HALKA - boy / 2 : boy / 2); ek.push(S('duvar', p[0], p[1], k[2] + PI / 2, { w: boy })); });
  });
  h.mob = h.mob.concat(ek); h.ekle += 8;
});
SK.HSIRA = ['salon', 'mutfak', 'oyuncak'];
SK.HAYVANLAR = ['ayi', 'boga', 'kopek', 'kedi', 'tilki', 'baykus', 'dinozor', 'maymun'];
/* r gövde, he eğilme boyu, hiz çarpanı, zip zıplama, not */
SK.HAY = {
  ayi: { ad: 'Ağır Abi', r: .42, he: 1.05, hiz: 1, zip: 7.2, hak: 1, not: 'Ebeyken bir vuruş hakkı fazla' },
  boga: { ad: 'Boğa', r: .5, he: 1.22, hiz: 1.07, zip: 6.9, not: 'Hızlı ama iri, dar yere zor sığar' },
  kopek: { ad: 'Köpek', r: .4, he: 1, hiz: 1.02, zip: 7.2, koku: 1.3, not: 'Ebeyken ıslıkları daha iyi duyar' },
  kedi: { ad: 'Kedi', r: .28, he: .74, hiz: 1, zip: 7.7, not: 'En dar yerlere sığar' },
  tilki: { ad: 'Tilki', r: .34, he: .92, hiz: 1.03, zip: 7.2, sessiz: 1, not: 'Ayak sesi duyulmaz' },
  baykus: { ad: 'Baykuş', r: .36, he: .95, hiz: .98, zip: 8.1, suz: 1, not: 'Yükseğe zıplar, süzülerek iner' },
  dinozor: { ad: 'Dinozor', r: .42, he: 1.1, hiz: 1.02, zip: 7.3, not: 'İri adımlar, hızlıca kaçar' },
  maymun: { ad: 'Maymun', r: .34, he: .9, hiz: 1.01, zip: 7.9, not: 'Çevik, yükseğe zıplar' }
};
SK.RENK = ['#ff7d5e', '#58b3f3', '#ffcf4a', '#5fd07a', '#b98cff', '#ff93c4', '#4fd0bd', '#ff9f45'];
})(typeof window !== 'undefined' ? window : globalThis);
