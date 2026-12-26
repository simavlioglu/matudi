/* Transfer Gecesi kartları: açık artırma kartı (maç başında) ve maç kartı (maça geçerken).
   Ana betiğin genel değişkenlerini (H, P, ADET ...) kullanır. */
/* [ikon, ad, açıklama, nadirlik 0-2, bedel (500 M€'luk modda)] */
const KARTLAR = {
  duvarci: ['🧱','Çin Seddi', 'Alacağın ilk iki defans %12 ucuz olur (en çok 20 M€ indirim).',1,10],
  sabir: ['⏳','Kepenk Kapanırken', 'Kadronda 2 boş yer kalınca, alacağın bir topçu %20 ucuz olur (en çok 24 M€).',1,10],
  gozcu: ['🌱','Bebek Arabası', 'Alacağın ilk iki genç topçu (23 yaş ve altı) +1 güç kazanır.',0],
  rota: ['🧭','Orta Direk', 'İlk liberon ve ilk 10 numaran +1 güç kazanır.',0],
  sigorta: ['🛡️', 'Tam Kasko', 'Bir yere topçu alamazsan altyapı çocuğu yerine iyi bir topçu gelir.', 0, 10],
  tuzak:   ['🪤', 'Fare Kapanı', 'Bir rakip seç. Sıradaki topçuyu o alırsa %20 fazla öder, fazlası sana gelir.', 1, 15],
  indirim: ['🏷️', 'Kasiyer Torpili', 'Butona bas: o topçuyu sen alırsan %30 ucuza alırsın.', 1, 20],
  pisman:  ['↩️', 'Fişi Duruyor', 'Aldığın bir topçuyu geri ver, ödediğin paranın yarısını al.', 2, 15],
  deger:   ['🔎', 'Röntgen Gözü', 'Teklif vermeden topçunun gerçek fiyatını görürsün. 3 kez kullanılır.', 0, 10],
  klav:    ['🧤', 'File Bekçisi Avı', 'Alacağın kaleci %15 ucuz olur.', 0, 10],
  fvav:    ['🎯', 'Golcü Kapanı', 'Alacağın her forvet %15 ucuz olur.', 1, 15],
  kumbara: ['🐷', 'Yastık Altı', 'Sona kalan paran takım puanı olur (en çok 5 puan).', 1, 10],
  ahoca:   ['🧒', 'Etüt Abisi', 'Altyapıdan sana gelen çocuk +3 güç kazanır.', 0],
  pazar:   ['🤏', 'Üstü Kalsın', 'Her topçu aldığında kasana 2 M€ geri gelir.', 0],
  imza:    ['✍️', 'Armayı Öptü', 'En çok para verdiğin topçu +1 güç kazanır.', 1],
  mahalle: ['🏘️', 'Aynı Sokak', 'Aynı takımdan iki topçun olursa daha iyi anlaşırlar (kimya artar).', 1],
  tecrube: ['🧓', 'Eski Tüfek', '30 yaş ve üstü topçuların +1 güç kazanır.', 0],
  dayan:   ['🔋', 'Bitmeyen Pil', 'Takımın maçta daha geç yorulur.', 1],
  milli:   ['🏳️', 'Gurbet Sofrası', 'Aynı ülkeden iki topçun olursa daha iyi anlaşırlar (kimya artar).', 0],
  krampon: ['👟', 'Yaldızlı Krampon', 'Bir topçunu seç. Maçlarda +6 güçle oynar.', 1],
  kiralik: ['🔁', 'Emanet Adam', 'Maç günü bir rakip topçuyu kendi topçunla değiştirirsin. Maç bitince geri döner.', 2],
  takas:   ['🔀', 'Mahalle Takası', 'Bir rakiple kalıcı topçu değiştirirsin. Rakip bir topçusunu koruyabilir.', 2],
  son:     ['⏱️', 'Doksan Artı Dram', 'Maç biterken önde değilsen bir hücum hakkı daha alırsın.', 1],
  markaj:  ['🔒', 'Gölge Gibi', 'Rakibin en iyi topçusu maçta biraz zayıflar.', 0],
  hemseri: ['🤝', 'Memleket Nere?', 'Kimseyle anlaşamayan topçun herkesle anlaşır (kimya artar).', 1],
  moral:   ['🗣️', 'Soyunma Nutku', 'Maçın ortasında takımın biraz dinlenmiş olur.', 0],
  isinma:  ['🤸', 'Horoz Uyandı', 'Maçın ilk dakikalarında takımın daha hızlı oynar.', 0],
  eldiven: ['🧤', 'Yapışkan Eldiven', 'Kalecin daha uzağa uçar, daha çok top kurtarır.', 1],
  komisyon: ['🕴️', 'Yüzde Beşçi', 'Rakipler topçu aldıkça ödediklerinin %5\'i sana gelir (en çok 30 M€).', 1, 15],
  yildiz: ['🌟', 'Yıldız Tozu', '85 ve üstü güçte ilk aldığın topçu %20 ucuz olur (en çok 30 M€).', 2, 20],
  simsar: ['🍼', 'Kreş Müdürü', 'Alacağın her genç topçu (23 yaş ve altı) %15 ucuz olur.', 1, 10],
  harclik: ['🧧', 'Babaanne Harçlığı', 'Kasana hemen 15 M€ eklenir.', 0],
  kelepir: ['🧺', 'Pazar Dağılırken', 'Satılmayıp yarı fiyata tekrar çıkan topçular sana %30 daha ucuz.', 0],
  vergi: ['🏝️', 'Vergi Cenneti', 'Pahalı tekliflerde lüks vergisi ödemezsin.', 1],
  firtina: ['🌪️', 'Son Tur Fırtınası', 'Maçın son bölümünde takımın hızlanır.', 1],
  beton: ['🚛', 'Beton Mikseri', 'Kalecin ve defansların +5 güç kazanır.', 1],
  bagcik: ['🪢', 'Kör Düğüm', 'Rakibin forvetleri -5 güç kaybeder.', 2],
  amigo: ['🥁', 'Davulcu Amca', 'Maçta geriye düşersen takımın hızlanır.', 0],
  camur: ['💦', 'Fıskiye Açık Kaldı', 'Maçın başında rakip takım yavaşlar.', 0],
  sarma: ['🥘', 'Rakibe Kuru Fasulye', 'Rakip takım maçta daha çabuk yorulur.', 1],
  kilit: ['🔒', 'Kapıyı Kilitle', 'Bir rakip seç. O rakip bu topçuya teklif veremez. 1 kez.', 2, 20],
  sonsoz: ['🔨', 'Son Söz Benim', 'Butona bas: süre bitince lider teklife 5 M€ ekleyip topçuyu sen alırsın. 1 kez.', 2, 20],
  goz: ['👁️', 'Gözüm Üstünde', 'Butona bas: sıradaki topçuyu önceden gör. 1 kez.', 0, 10],
  zam: ['💸', 'Rakibe Zam', 'Butona bas: öndeki rakip bu topçuya 15 M€ fazla ödeyecek duruma gelir (küçük bütçede 5). 1 kez.', 1, 15],
  cekic: ['⚡', 'Çekiç Elimde', 'En yüksek teklif sendeyken bas: süre beklemeden topçu senin olur. 1 kez.', 2, 20],
  yazitura: ['🪙', 'Yazı Tura', 'Butona bas: bu topçuyu alırsan para atılır. Tura yarı fiyat, yazı dörtte bir fazla. 1 kez.', 1, 10],
  kafaci:  ['🗿', 'Beton Kafa', 'Kornerlerde kafa toplarını daha çok kazanırsın.', 0]
};
/* yeni kartlar: her biri tek cümle */
Object.assign(KARTLAR, {
  ortaav:   ['🎼', 'Orta Saha Pazarı', 'Alacağın libero ve 10 numara %15 ucuz olur.', 1, 15],
  ilkgoz:   ['🎁', 'İlk Göz Ağrısı', 'Aldığın ilk topçu +1 güç kazanır.', 0],
  orkestra: ['🥁', 'Orkestra Şefi', 'Maçta liberon ve 10 numaran +6 güçle oynar.', 1],
  roket:    ['🚀', 'Roket Ayakkabı', 'Maçta iki forvetin +5 güçle oynar.', 1],
  kalkan:   ['🚪', 'Kapalı Kale', 'Maçta kalecin +4 güçle oynar.', 0]
});
const NADIR = ['Sıradan', 'Nadir', 'Efsane'];
const KART_RENK = {ortaav:['#ffcf8a','#8a4a10'],ilkgoz:['#ffb3c4','#8a1f4a'],orkestra:['#c9a8ff','#3f1f8a'],roket:['#ff9c6b','#8a2a0a'],kalkan:['#9fe0d0','#0f5a4a'],zam:['#8ef0a8','#12603a'],cekic:['#ffe06a','#a35f00'],yazitura:['#ffb3f0','#6b1f6e'],kilit:['#ff8f8f','#7a1c1c'],sonsoz:['#ffd84a','#8a5a00'],goz:['#8ec9f5','#1c3f6e'],duvarci:['#9ff1f0','#204964'],sabir:['#ffc055','#82410d'],gozcu:['#65e79d','#13553b'],rota:['#95caff','#1e407c'], sigorta: ['#4fc3f7', '#10467a'], tuzak: ['#ff7a6b', '#6e1430'], indirim: ['#5fe0a8', '#0b5c49'], pisman: ['#ffcf5c', '#6b3f00'], deger: ['#8ec9f5', '#1c3f6e'], klav: ['#b6e35a', '#2f5d17'], fvav: ['#ff9c6b', '#7a2a0c'], kumbara: ['#ffb3c4', '#7a2348'], ahoca: ['#9ad0c2', '#134a45'], pazar: ['#c9d86a', '#4d560f'], imza: ['#a58bff', '#34207a'], mahalle: ['#ffb45e', '#8a3b12'], tecrube: ['#c9b59a', '#4f3a20'], dayan: ['#6fe3e8', '#0d4f66'], milli: ['#ff8f8f', '#7a1c1c'], krampon: ['#ffd84a', '#8a5a00'], kiralik: ['#a58bff', '#34207a'], takas: ['#b6e35a', '#2f5d17'], son: ['#ff8fc0', '#731a52'], markaj: ['#9fb4c8', '#26394d'], hemseri: ['#ffb45e', '#8a3b12'], moral: ['#ff9c6b', '#6e1430'], isinma: ['#5fe0a8', '#0b5c49'], eldiven: ['#6fe3e8', '#0d4f66'], kafaci: ['#c9b59a', '#4f3a20'], komisyon: ['#d8b26a', '#4a3312'], yildiz: ['#f5d67a', '#3b2f6b'], simsar: ['#a9dbe8', '#24566b'], harclik: ['#e99a8f', '#6b2430'], kelepir: ['#b9cf8b', '#3f5424'], vergi: ['#8fd6c4', '#135152'], firtina: ['#a6bde8', '#2b3a6b'], beton: ['#bcc3c9', '#3a444f'], bagcik: ['#d3a6d8', '#4b2457'], amigo: ['#eeb07c', '#6e3416'], camur: ['#93cbe6', '#17496b'], sarma: ['#d9a77c', '#5c2f1c'] };
const ART_G = ['duvarci','sabir','sigorta', 'tuzak', 'indirim', 'pisman', 'deger', 'klav', 'fvav', 'kumbara', 'komisyon', 'yildiz', 'simsar', 'kilit', 'sonsoz', 'goz', 'zam', 'cekic', 'yazitura', 'ortaav'], ART_H = ['ilkgoz', 'gozcu','rota','ahoca', 'pazar', 'imza', 'mahalle', 'tecrube', 'dayan', 'milli', 'harclik', 'kelepir', 'vergi'];
const MAC_G = ['krampon', 'son', 'markaj', 'firtina', 'beton', 'bagcik', 'orkestra', 'roket'], MAC_H = ['kalkan', 'hemseri', 'moral', 'isinma', 'eldiven', 'kafaci', 'amigo', 'camur', 'sarma'];
const kAd = k => KARTLAR[k] ? KARTLAR[k][0] + ' ' + KARTLAR[k][1] : '';
const kBedel = k => KARTLAR[k][4] ? Math.max(5, Math.round(KARTLAR[k][4] * KASA / 2500) * 5) : 0;
/* her oyunda farklı üç kart: sıradan sık, efsane seyrek; son oyunlarda çıkanlar ve masada görünenler geri planda */
const ZARFTA_BOS = ['duvarci', 'sabir', 'tuzak', 'indirim', 'pisman', 'deger', 'klav', 'fvav', 'yazitura', 'ortaav'];   // kapalı teklifte işlemez
/* havuzda karşılığı olmayan kart gelmez: genç yoksa genç kartı, yıldız yoksa yıldız kartı dağıtılmaz */
const KART_ISTER = { gozcu: p => p[4] > 0 && p[4] <= 23, simsar: p => p[4] > 0 && p[4] <= 23, tecrube: p => p[4] >= 30, yildiz: p => p[6] >= 85 };
const havuzdaVar = k => { if (!KART_ISTER[k]) return true; const h = HAVUZ.find(x => x[0] === cfg.havuz); return !h || OYUNCULAR.filter(p => !alty(p) && h[3](p) && KART_ISTER[k](p)).length >= 12; };
const kartUygun = k => havuzdaVar(k) && !(['kilit', 'sonsoz', 'zam', 'cekic'].includes(k) && /^(gizli|kor|dusen)$/.test(cfg.mod)) && !(cfg.mod === 'gizli' && ZARFTA_BOS.includes(k)) && !(cfg.mod === 'kor' && k === 'deger');
function kartGecmis() { try { return JSON.parse(localStorage.getItem('kd_kart')) || []; } catch (e) { return []; } }
function cek3(L, eski = [], masa = new Set()) { const h = L.filter(kartUygun), c = []; while (c.length < 3 && h.length) { const a = h.map(k => [6, 3, 1.3][KARTLAR[k][3]] * (eski.includes(k) ? .15 : 1) * (masa.has(k) ? .4 : 1)); let z = Math.random() * a.reduce((x, y) => x + y, 0), i = 0; while ((z -= a[i]) > 0 && i < h.length - 1) i++; c.push(h.splice(i, 1)[0]); }
  /* üçü aynı nadirlikte geldiyse biri değişir: önce altın (efsane), yoksa başka bir renk */
  if (c.length === 3 && c.every(k => KARTLAR[k][3] === KARTLAR[c[0]][3])) { const fark = h.filter(k => KARTLAR[k][3] !== KARTLAR[c[0]][3]), altin = fark.filter(k => KARTLAR[k][3] === 2), L2 = altin.length ? altin : fark, taze = L2.filter(k => !eski.includes(k)), Z = taze.length ? taze : L2; if (Z.length) c[rnd(3)] = Z[rnd(Z.length)]; }
  c.forEach(k => masa.add(k)); return c; }
/* bir turda herkese üçer kart; sunulanlar hatırlanır */
function kartTuru(L, baslik) {
  const eski = kartGecmis(), masa = new Set(), iste = {}; H.acik.oy.forEach(o => { iste[o.id] = kartSec(baslik, cek3(L, eski, masa)); });
  try { localStorage.setItem('kd_kart', JSON.stringify([...masa, ...eski.filter(k => !masa.has(k))].slice(0, 22))); } catch (e) {}
  return iste;
}
const guct = k => P(k.p)[6] + (k.ek || 0) + (k.art || 0);
const mv_ = k => k.m || P(k.p)[3];   // oynadığı mevki (joker başka yere geçebilir)
const oyuncu = id => H.acik.oy.find(o => o.id === id);
const adlar = k => P(k.p)[0] + ' · ' + MKISA[mv_(k)] + ' · ' + (P(k.p)[6] + (k.art || 0));
/* kadroya giren topçuya hafif kartın izi işlenir */
function ekle(o, k) { const p = P(k.p);
  if(!alty(p)){
    const bonus = o.h1==='gozcu'&&p[4]<=23&&(o.gencSay||0)<2;
    const merkez = o.h1==='rota'&&['DO','OO'].includes(p[3])&&!(o.merkez||[]).includes(p[3]);
    if(bonus||merkez){
      k.art=(k.art||0)+1;
      if(bonus)o.gencSay=(o.gencSay||0)+1;
      else (o.merkez||(o.merkez=[])).push(p[3])
    }
  }
  if (o.h1 === 'tecrube' && p[4] >= 30) k.art = 1; if (o.h1 === 'ilkgoz' && !o.kad.length) k.art = (k.art || 0) + 1; if (alty(p)) k.art = (({ tr: -2, genc: -2, efsane: 5 })[cfg.havuz] || 0) + (o.h1 === 'ahoca' ? 3 : 0); if (!alty(p)) { if (o.kutuG) k.art = (k.art || 0) + o.kutuG; if (o.kutuI) { k.art = (k.art || 0) + o.kutuI; delete o.kutuI; } if (o.kutuY && k.f) { o.para += Math.round(k.f / 10) * 5; delete o.kutuY; } } if (o.h1 === 'mahalle') k.mah = 1; if (o.h1 === 'milli') k.mil = 1; o.kad.push(k); return k; }

/* --- oyun kuran: sırayla soru sorma --- */
function sor(iste, sn, bitince) {
  const A = H.acik; if (!Object.keys(iste).length) return bitince({});
  A.faz = 'sor'; A.lot = null; A.sorNo = (A.sorNo || 0) + 1; A.iste = iste; A.verdi = []; H.cevap = {};
  H.sorBitti = () => {
    H.sorBitti = null;
    for (const id in iste) if (!(id in H.cevap)) H.cevap[id] = iste[id].oto != null ? iste[id].oto : iste[id].sec[rnd(iste[id].sec.length)].v;
    const c = H.cevap; A.iste = {}; bitince(c);
  };
  gec(sn * 1000, () => H.sorBitti && H.sorBitti());
  const no = A.sorNo;
  Object.keys(iste).forEach(id => { const o = oyuncu(id); if (o.bot) setTimeout(() => { if (H && H.acik.sorNo === no && H.acik.faz === 'sor') { const q = iste[id]; cevapla(id, q.oto != null ? q.oto : q.sec[rnd(q.sec.length)].v); } }, 700 + rnd(1600)); });
}
function cevapla(id, v) {
  const A = H.acik, q = A.iste && A.iste[id]; if (A.faz !== 'sor' || !q || id in H.cevap) return;
  const x = q.sec.find(s => String(s.v) === String(v)); if (!x) return;
  H.cevap[id] = x.v; A.verdi.push(id);
  if (Object.keys(A.iste).every(k => k in H.cevap || oyuncu(k).bot && oyuncu(k).gitti)) gec(1100, () => H.sorBitti && H.sorBitti()); else yayin();
}
const kartSec = (baslik, liste) => ({ tip: 'kart', baslik, sec: liste.map(k => ({ v: k })) });

function kartDagit(sonra) {
  H.tuzak = []; H.ind = {}; H.sonsoz = {}; H.yt = {};
  const tur = (L, baslik, f, son) => { const iste = kartTuru(L, baslik); sor(iste, 40, c => { H.acik.oy.forEach(o => f(o, c[o.id])); son(); }); };
  tur(ART_G, 'Güçlü kartını seç (bütçenden ödenir)', (o, k) => { o.k1 = k; o.k1d = ''; o.k1n = k === 'deger' ? 3 : 1; o.para -= kBedel(k); }, () => tur(ART_H, 'Hafif kartını seç (bedava)', (o, k) => { o.h1 = k; if (k === 'harclik') o.para += Math.round(15 * KASA / 500); }, () => kutuAc(sonra)));
}
/* başlangıç kutusu: açık artırma artı ya da eksi parayla başlar. 500 M€ bütçede [para, şans]; küçük bütçede oranlanır */
/* [tür, değer, şans]: para ödülleri, oyun boyu süren ödüller ve çok nadir iki efsane */
const KUTU_SANS = [['para', -30, .09], ['para', -15, .12], ['para', 10, .22], ['para', 20, .15], ['para', 30, .09], ['para', 50, .05], ['ilk', 6, .08], ['yarim', 1, .06], ['takim', 1, .05], ['para', 100, .05], ['servet', 200, .022], ['servet', 500, .006], ['altinkadro', 4, .012]];
const kutuZar = () => { let z = Math.random(); for (const [t, v, p] of KUTU_SANS) if ((z -= p) < 0) return { t, v }; return { t: 'para', v: 10 }; };
const kutuEfsane = q => q.t === 'altinkadro' || q.t === 'servet';
/* [simge, büyük yazı, küçük yazı, renk] */
function kutuYazi(q) {
  if (q.t === 'para' || q.t === 'servet') { const n = q.v * 500 / KASA, m = (q.v > 0 ? '+' : '−') + M(Math.abs(q.v)); return n >= 400 ? ['👑', m, 'EFSANE', 'efsane'] : n >= 150 ? ['🏆', m, 'ÇOK NADİR', 'efsane'] : n >= 80 ? ['💎', m, 'NADİR', 'altin'] : n < 0 ? ['💸', m, 'gitti', 'eksi'] : ['💰', m, 'kasaya', 'arti']; }
  return { ilk: ['⭐', '+' + q.v + ' GÜÇ', 'ilk topçu', 'mor'], yarim: ['🏷️', 'YARI PARA', 'ilk topçu', 'mavi'], takim: ['📣', '+' + q.v + ' GÜÇ', 'her topçu', 'mavi'], altinkadro: ['👑', '+' + q.v + ' GÜÇ', 'HER TOPÇU', 'efsane'] }[q.t];
}
function kutuAc(sonra) {
  const A = H.acik, odul = {};
  A.oy.forEach(o => { const q = kutuZar(); if (q.t === 'para' || q.t === 'servet') { q.v = Math.round(q.v * KASA / 500); o.para += q.v; } else if (q.t === 'ilk') o.kutuI = q.v; else if (q.t === 'yarim') o.kutuY = 1; else o.kutuG = q.v; odul[o.id] = q; });
  A.faz = 'tanitim'; A.lot = null; A.kutu = { no: Date.now(), odul };
  gec(Object.values(odul).some(kutuEfsane) ? 11500 : 9000, () => { delete A.kutu; sonra(); });
}
/* biri kart kullanınca herkesin ekranında kenarda görünür: liste kurucunun durumunda taşınır */
function kartDuyur(o, k, yazi) { const A = H.acik; A.kkNo = (A.kkNo || 0) + 1; (A.kk = A.kk || []).push({ n: A.kkNo, ad: o.ad, k, yazi }); if (A.kk.length > 6) A.kk.shift(); }
let kkSon = 0;
function kartBildir(s) {
  if (!s || !s.kk) { kkSon = 0; return; }
  if (s.kk[s.kk.length - 1].n < kkSon) kkSon = 0;
  s.kk.filter(x => x.n > kkSon).forEach(x => {
    kkSon = x.n; const k = KARTLAR[x.k]; if (!k) return;
    let kap = $('kkKap'); if (!kap) { kap = el('div'); kap.id = 'kkKap'; kap.setAttribute('aria-live', 'polite'); document.body.append(kap); }
    const d = el('div', 'kkb'), r = KART_RENK[x.k] || ['#8ec9f5', '#1c3f6e'], y = el('div'); d.style.setProperty('--a', r[0]); d.style.setProperty('--b', r[1]);
    y.append(el('small', '', x.ad), el('b', '', k[1]), el('span', '', x.yazi)); d.append(el('i', '', k[0]), y); kap.append(d);
    while (kap.children.length > 3) kap.firstChild.remove();
    S_.kart(); setTimeout(() => { d.classList.add('git'); setTimeout(() => d.remove(), 450); }, 6000);
  });
}
document.head.append(Object.assign(document.createElement('style'), { textContent: '#kkKap{position:fixed;right:10px;top:22%;z-index:9999;display:flex;flex-direction:column;gap:10px;pointer-events:none;max-width:min(290px,72vw)}.kkb{display:flex;align-items:center;gap:12px;padding:10px 18px 10px 10px;border-radius:20px;background:linear-gradient(135deg,var(--a),var(--b));color:#fff;border:3px solid rgba(255,255,255,.85);box-shadow:0 8px 24px rgba(0,0,0,.35);animation:kkgel .5s cubic-bezier(.2,1.4,.4,1)}.kkb i{font-style:normal;font-size:30px;width:52px;height:68px;flex:none;display:grid;place-content:center;border-radius:12px;background:rgba(255,255,255,.92);box-shadow:0 3px 8px rgba(0,0,0,.3);rotate:-7deg}.kkb div{display:flex;flex-direction:column;line-height:1.2;text-shadow:0 1px 3px rgba(0,0,0,.45)}.kkb small{font-weight:800;font-size:13px;opacity:.95}.kkb b{font-size:18px}.kkb span{font-size:13px;font-weight:700}.kkb.git{transition:translate .4s,opacity .4s;translate:120% 0;opacity:0}@keyframes kkgel{from{translate:120% 0;opacity:0}}' }));
function kartIslem(o, a) {
  const A = H.acik, L = A.lot;
  if (a.t === 'sec') return cevapla(o.id, a.v);
  if (A.faz !== 'lot' || !L || o.k1d) return;
  if (o.k1 === 'tuzak') {
    const h = oyuncu(String(a.id)); if (L.zarf || !h || h === o || !L.kim.includes(h.id)) return;
    H.tuzak.push({ by: o.id, at: h.id, no: A.no }); o.k1d = 'kuruldu'; o.k1no = A.no; kartDuyur(o, 'tuzak', 'Gizli bir tuzak kurdu. Kime, kim bilir?');
  } else if (o.k1 === 'kilit') {
    const h = oyuncu(String(a.id)); if (L.zarf || !h || h === o || h.id === L.lider || !L.kim.includes(h.id)) return;
    L.kim = L.kim.filter(i => i !== h.id); clearTimeout(H.bot[h.id]); o.k1d = 'bitti'; o.k1no = A.no; kartDuyur(o, 'kilit', h.ad + ' bu topçuya teklif veremez!'); anons('🔒', h.ad + ' kilitlendi', o.ad + ' kapıyı kapattı'); if (tekKaldi()) return;
  } else if (o.k1 === 'sonsoz') { if (L.zarf || !L.kim.includes(o.id)) return; H.sonsoz[o.id] = A.no; o.k1d = 'kuruldu'; o.k1no = A.no; fisla(o.id, { p: A.no, s: 'Son söz sende: süre bitince 5 M€ fazlasıyla alırsın' }); }
  else if (o.k1 === 'goz') { if (L.zarf) return; const i = H.sira.find(n => alici(P(n)[3]).length); if (i == null) return; const q = P(i); o.k1d = 'bitti'; fisla(o.id, { p: A.no, s: 'Sıradaki: ' + q[0] + ' · ' + MKISA[q[3]] + ' · ' + q[6] + ' güç' }); kartDuyur(o, 'goz', 'Sıradaki topçuya gizlice baktı'); }
  else if (o.k1 === 'zam') {
    const r = L.lider && oyuncu(L.lider), x = Math.max(5, Math.round(3 * KASA / 500) * 5); if (L.zarf || L.hemenle || !r || r === o) return;
    if (tavan(r) < L.fiyat + x) return fisla(o.id, { p: A.no, s: 'Rakibin parası zamma yetmiyor, kartın sende kaldı' }), yayin();
    L.fiyat += x; o.k1d = 'bitti'; o.k1no = A.no; kartDuyur(o, 'zam', r.ad + ' artık ' + M(L.fiyat) + ' ödeyecek!'); anons('💸', r.ad + "'a zam geldi", 'Fiyat ' + M(L.fiyat) + ' oldu');
  } else if (o.k1 === 'cekic') {
    if (L.zarf || L.lider !== o.id) return; o.k1d = 'bitti'; o.k1no = A.no;
    for (const id in H.sonsoz) { const q = oyuncu(id); if (q) q.k1d = ''; } H.sonsoz = {};
    kartDuyur(o, 'cekic', 'Çekici indirdi, topçu onun!'); anons('⚡', o.ad + ' çekici indirdi', P(H.p)[0] + ' ' + M(L.fiyat)); return kapat();
  } else if (o.k1 === 'yazitura') { if (L.zarf) return; H.yt[o.id] = true; o.k1d = 'kuruldu'; o.k1no = A.no; kartDuyur(o, 'yazitura', 'Parayı hazırladı: alırsa yazı tura!'); }
  else if (o.k1 === 'indirim') { if (L.zarf) return; H.ind[o.id] = true; o.k1d = 'kuruldu'; o.k1no = A.no; kartDuyur(o, 'indirim', 'İndirimi açtı, alırsa %30 ucuz'); }
  else if (o.k1 === 'deger') {
    if (L.zarf || !OYUNCULAR[H.p] || o.k1no === A.no) return; o.k1no = A.no; if (--o.k1n <= 0) o.k1d = 'bitti';
    const y = { p: A.no, s: 'Gerçek değeri ' + M(ortFiyat(P(H.p), H.piyasa)) }; fisla(o.id, y); kartDuyur(o, 'deger', 'Gerçek değere gizlice baktı');
  } else if (o.k1 === 'pisman') {
    const i = o.kad.findIndex(k => k.p === Number(a.p)), k = o.kad[i]; if (L.zarf || !k || !k.f) return;
    o.kad.splice(i, 1); o.para += Math.floor(k.f / 2); o.k1d = 'bitti'; H.sira.unshift(k.p); A.top++; kontSay(); kartDuyur(o, 'pisman', P(k.p)[0] + ' geri satıldı'); anons('↩️', o.ad + ' pişman oldu', P(k.p)[0] + ' yeniden pazara çıkıyor');
  } else return;
  yayin();
}
/* Son Söz: çekiç inerken kartı açık olan, lider teklifin 5 fazlasını verip topçuyu alır. İşe yaramazsa kart geri döner */
function sonSoz(kim, v) {
  const A = H.acik, L = A.lot; let son = [kim, v];
  for (const id in H.sonsoz || {}) { const o = oyuncu(id); delete H.sonsoz[id]; if (!o) continue;
    if (son[0] === kim && kim && id !== kim && !L.hemenle && L.kim.includes(id) && !L.pas.includes(id) && tavan(o) >= v + 5) { son = [id, v + 5]; o.k1d = 'bitti'; kartDuyur(o, 'sonsoz', 'Son sözü söyledi, ' + M(v + 5) + ' ile aldı'); anons('🔨', 'Son söz ' + o.ad + "'in", P(H.p)[0] + ' ' + M(v + 5)); }
    else o.k1d = ''; }
  return son;
}
/* satış anı: indirim, avcı ve tuzak burada işler. Alıcının ödediği (vergisiz) fiyatı döndürür */
function kartSatis(kim, v) {
  const A = H.acik, o = kim && oyuncu(kim); A.tuzak = null;
  let f = v;
  if(o&&!A.lot.zarf&&!o.k1d){
    const def=o.k1==='duvarci'&&P(H.p)[3]==='DF', son=o.k1==='sabir'&&bosta(o)<=2;
    if(def||son){
      const sinir=def?20:24;
      const fark=Math.min(sinir-(o.kupon||0),Math.round(v*(def?.12:.20)));
      if(fark>0){
        f-=fark;o.kupon=(o.kupon||0)+fark;o.alim=(o.alim||0)+1;
        if(son||o.kupon>=sinir||o.alim>=2)o.k1d='bitti';
        kartDuyur(o,o.k1,M(fark)+' tasarruf etti')
      }
    }
  }
  if (o && o.k1 === 'indirim' && H.ind[o.id]) { f = Math.round(v * .7); o.k1d = 'bitti'; delete H.ind[o.id]; A.haber = o.ad + ' indirim kartını kullandı'; kartDuyur(o, 'indirim', '%30 ucuza aldı'); }
  if (o && o.k1 === 'yazitura' && H.yt[o.id]) {
    o.k1d = 'bitti'; delete H.yt[o.id];
    if (Math.random() < .5) { f = Math.round(v * .5); kartDuyur(o, 'yazitura', 'TURA! Yarı fiyata aldı'); anons('🪙', 'TURA!', o.ad + ' yarı fiyata aldı'); }
    else { const x = Math.max(0, Math.min(Math.round(v * .25), o.para - bedel(v) - KILIT * Math.max(0, bosta(o) - 1))); f = v + x; kartDuyur(o, 'yazitura', 'YAZI! ' + M(x) + ' fazla ödedi'); anons('🪙', 'YAZI!', o.ad + ' ' + M(x) + ' fazla ödedi'); }
  }
  if (o && !A.lot.zarf && (o.k1 === 'klav' && P(H.p)[3] === 'KL' || o.k1 === 'fvav' && P(H.p)[3] === 'FV' || o.k1 === 'ortaav' && ['DO', 'OO'].includes(P(H.p)[3]))) { f = Math.round(f * .85); A.haber = o.ad + ' ' + KARTLAR[o.k1][1] + ' indirimi aldı'; kartDuyur(o, o.k1, '%15 ucuza aldı'); }
  if (o && !o.k1d && o.k1 === 'yildiz' && P(H.p)[6] >= 85) { const x = Math.min(Math.round(30 * KASA / 500), Math.round(f * .2)); f -= x; o.k1d = 'bitti'; kartDuyur(o, 'yildiz', M(x) + ' tasarruf etti'); }
  if (o && o.k1 === 'simsar' && P(H.p)[4] > 0 && P(H.p)[4] <= 23) { f = Math.round(f * .85); kartDuyur(o, 'simsar', '%15 ucuza aldı'); }
  if (o && o.h1 === 'kelepir' && A.lot.yari) { f = Math.round(f * .7); kartDuyur(o, 'kelepir', '%30 daha ucuza aldı'); }
  if (o) A.oy.forEach(x => { if (x === o || x.k1 !== 'komisyon') return; const pay = Math.min(Math.round(30 * KASA / 500) - (x.kom || 0), Math.round(f * .05)); if (pay > 0) { x.para += pay; x.kom = (x.kom || 0) + pay; kartDuyur(x, 'komisyon', M(pay) + ' komisyon aldı'); } });
  A.oy.forEach(x => { if (x.k1 === 'indirim' && H.ind[x.id]) { delete H.ind[x.id]; x.k1d = ''; } });
  A.oy.forEach(x => { if (x.k1 === 'yazitura' && H.yt[x.id]) { delete H.yt[x.id]; x.k1d = ''; } });
  H.tuzak.filter(t => t.no === A.no).forEach(t => {
    const by = oyuncu(t.by); by.k1d = 'bitti'; if (!o || t.at !== kim) return kartDuyur(by, 'tuzak', 'Tuzak boşa gitti');
    const x = Math.max(0, Math.min(Math.round(f * .2), o.para - bedel(f) - KILIT * Math.max(0, bosta(o) - 1)));
    o.para -= x; by.para += x; A.tuzak = { no: A.no, at: kim, by: t.by, x }; A.haber = o.ad + ' tuzağa düştü, ' + M(x) + ' ' + by.ad + ' kasasına'; kartDuyur(by, 'tuzak', o.ad + ' tuzağa düştü! ' + M(x) + ' kazandı');
  });
  H.tuzak = [];
  return f;
}
function sigortaAl(o, m) {
  if (o.k1 !== 'sigorta' || o.k1d) return null; 
  const al = new Set(H.acik.oy.flatMap(q => q.kad.map(k => k.p)).concat(H.sira));
  const s = OYUNCULAR.map((p, i) => i).filter(i => { const p = P(i); return p[3] === m && !al.has(i) && !alty(p) && !kult(p) && p[6] >= 75 && p[6] <= 82; });
  if (!s.length) return null; o.k1d = 'bitti'; kartDuyur(o, 'sigorta', 'Sigorta devreye girdi'); const hv = HAVUZ.find(h => h[0] === cfg.havuz)[3], b = s.filter(i => hv(P(i))); return tazeSec(b.length ? b : s);
}
function botKart() {
  const A = H.acik, L = A.lot;
  if (L.zarf) return;
  A.oy.filter(o => o.bot && !o.k1d && L.kim.includes(o.id)).forEach(o => {
    const h = L.kim.filter(i => i !== o.id);
    if (o.k1 === 'kilit' && h.length > 1 && P(H.p)[6] >= 84 && Math.random() < .3) kartIslem(o, { t: 'oyna', id: h[rnd(h.length)] });
    else if (o.k1 === 'sonsoz' && P(H.p)[6] >= 84 && Math.random() < .3) kartIslem(o, { t: 'oyna' });
    else if (o.k1 === 'tuzak' && h.length && Math.random() < .18) kartIslem(o, { t: 'oyna', id: h[rnd(h.length)] });
    else if (o.k1 === 'zam' && L.lider && L.lider !== o.id && P(H.p)[6] >= 82 && Math.random() < .25) kartIslem(o, { t: 'oyna' });
    else if (o.k1 === 'cekic' && L.lider === o.id && P(H.p)[6] >= 85 && Math.random() < .2) kartIslem(o, { t: 'oyna' });
    else if (o.k1 === 'yazitura' && P(H.p)[6] >= 82 && Math.random() < .4) kartIslem(o, { t: 'oyna' });
    else if (o.k1 === 'indirim' && P(H.p)[6] >= 82 && Math.random() < .5) kartIslem(o, { t: 'oyna' });
  });
}
/* --- maça geçerken --- */
/* ---------- teknik direktörler: hepsi uydurma. Şansa 2 artı, 1 artı 1 eksi ya da 2 eksi ---------- */
const HOCA_AD = [['İmparator', '👑'], ['Profesör', '🎓'], ['Baba Hoca', '🧔'], ['Laptop Hoca', '💻'], ['Demir Disiplin', '🪖'], ['Motivatör', '📣'], ['Kurt Teknik', '🐺'], ['Genç Deha', '🧠'], ['Eski Toprak', '📻'], ['Bavul Hoca', '🧳']];
const HOCA_ARTI = { kimya: ['Kimya güçlenir (+3 güç)', { g: 3 }], hucum: ['Forvetler +5', { fv: 5 }], savunma: ['Defans +5', { df: 5 }], kaleci: ['Kaleci +7', { kl: 7 }], kondisyon: ['Takım geç yorulur', { kond: .6 }], temiz: ['Az faul, az kart', { sert: .55 }], uyum: ['', { uyum: 4 }] };
const HOCA_EKSI = { kimya: ['Soyunma odası karışık (-3 güç)', { g: -3 }], hucum: ['Forvetler küstü (-5)', { fv: -5 }], savunma: ['Defans dağınık (-5)', { df: -5 }], kaleci: ['Kaleci gergin (-6)', { kl: -6 }], kondisyon: ['Takım çabuk yorulur', { kond: 1.6 }], sert: ['Sert oynatır: kart yağar', { sert: 1.7 }] };
const HOCA_TARZ = [['dengeli', 'denge', 'Orta sahacı'], ['pres', 'orta', 'Pres'], ['hucum', 'hucum', 'Hücumcu'], ['otobus', 'savunma', 'Defansif'], ['kontra', 'denge', 'Kontracı'], ['kanat', 'denge', 'Kanatçı']];
const HOCA_ULKE = [['İspanya', 'İspanyol ekolü'], ['İtalya', 'İtalyan ekolü'], ['Almanya', 'Alman ekolü'], ['Fransa', 'Fransız ekolü'], ['Türkiye', 'Yerli ve milli'], ['Brezilya', 'Samba ekolü'], ['İngiltere', 'İngiliz ekolü']];
/* gece içinde kapalı teklifle gelen gerçek teknik direktörler: ad, ülke, taktik, artı, eksi. Etkiler oyun içi yorumdur */
const HOCA_GERCEK = [['Carlo Ancelotti', 'İtalya', 0, 'kimya', ''], ['Pep Guardiola', 'İspanya', 1, 'hucum', 'kondisyon'], ['Jürgen Klopp', 'Almanya', 1, 'kondisyon', 'savunma'], ['José Mourinho', 'Portekiz', 3, 'savunma', 'hucum'], ['Diego Simeone', 'Arjantin', 3, 'savunma', 'sert'], ['Fatih Terim', 'Türkiye', 2, 'hucum', 'savunma'], ['Şenol Güneş', 'Türkiye', 0, 'kaleci', ''], ['Okan Buruk', 'Türkiye', 1, 'hucum', 'kondisyon'], ['Zinedine Zidane', 'Fransa', 4, 'kimya', ''], ['Antonio Conte', 'İtalya', 4, 'savunma', 'kondisyon'], ['Mikel Arteta', 'İspanya', 1, 'savunma', ''], ['Xabi Alonso', 'İspanya', 0, 'temiz', ''], ['Hansi Flick', 'Almanya', 2, 'hucum', 'savunma'], ['Didier Deschamps', 'Fransa', 4, 'savunma', 'hucum'], ['Luis Enrique', 'İspanya', 1, 'kimya', 'kondisyon'], ['Vicente del Bosque', 'İspanya', 0, 'kimya', '']];
function hocaKur(q) { const t = HOCA_TARZ[q[2]], e = [[q[3], 1], [q[4], 0]].filter(x => x[0]).map(([k, iyi]) => { const y = (iyi ? HOCA_ARTI : HOCA_EKSI)[k]; return { iyi, k, t: y[0], m: y[1] }; }); return { ad: q[0], em: '📋', e, ulke: q[1], tarz: t[0], dz: t[1], tarzAd: t[2] }; }
function hocaUret(ad) {
  const z = Math.random(), arti = z < .38 ? 2 : z < .8 ? 1 : 0, e = [], var_ = new Set(), sec = (H_, iyi) => { let k; do { k = kar(Object.keys(H_))[0]; } while (var_.has(k)); var_.add(k); e.push({ iyi, k, t: H_[k][0], m: H_[k][1] }); };
  for (let i = 0; i < 2; i++) sec(i < arti ? HOCA_ARTI : HOCA_EKSI, i < arti ? 1 : 0);
  const u = kar([...HOCA_ULKE])[0]; e.forEach(x => { if (x.k === 'uyum') x.t = u[1] + ': o ülkenin topçuları +4'; });
  const t = kar([...HOCA_TARZ])[0]; return { ad: ad[0], em: ad[1], e, ulke: u[0], tarz: t[0], dz: t[1], tarzAd: t[2] };
}
function hocaSec(sonra) {
  const A = H.acik, iste = {};
  A.oy.filter(o => !o.hoca).forEach(o => { const L = kar([...HOCA_AD]).slice(0, 3).map(hocaUret), iyi = L.map((h, i) => [i, h.e.reduce((t, x) => t + x.iyi, 0)]).sort((a, b) => b[1] - a[1])[0][0]; iste[o.id] = { tip: 'hoca', baslik: 'Teknik direktörünü seç', sec: L.map((h, i) => ({ v: i, h })), oto: o.bot ? iyi : null }; });
  sor(iste, 40, c => { A.oy.forEach(o => { if (!iste[o.id]) return; const q = iste[o.id].sec[c[o.id]]; o.hoca = q ? q.h : null; if (o.hoca && !o.planli) { o.tk = o.hoca.tarz; o.dz = o.hoca.dz; } }); sonra(); });
}
function macKartlari(sonra) {
  kilitCal(() => macKartSec(sonra));
}
function macKartSec(sonra) {
  const A = H.acik;
  const tur = (L, baslik, f, son) => { const iste = kartTuru(L, baslik); sor(iste, 40, c => { A.oy.forEach(o => f(o, c[o.id])); son(); }); };
  tur(MAC_G, 'Güçlü maç kartını seç', (o, k) => { o.k2 = k; }, () => tur(MAC_H, 'Hafif maç kartını seç', (o, k) => { o.h2 = k; }, () => kartHedef(() => hocaSec(sonra))));
}
/* kilit ve çalma gecesi (kilitCal) kadro-cal.js içinde */
function kartHedef(sonra) {
  const A = H.acik, iste = {};
  A.oy.forEach(o => {
    if (o.k2 === 'krampon') iste[o.id] = { baslik: KARTLAR.krampon[1] + ' kime?', sec: o.kad.map(q => ({ v: q.p, t: adlar(q) })), oto: o.bot ? [...o.kad].sort((a, b) => ((mv_(b) === 'FV') - (mv_(a) === 'FV')) || guct(b) - guct(a))[0].p : null };
    if (o.k2 === 'kiralik') iste[o.id] = { baslik: KARTLAR.kiralik[1] + ': rakibin hangi topçusu? Aynı mevkideki topçunla yer değiştirir.', sec: A.oy.filter(x => x !== o).flatMap(x => x.kad.map(q => ({ v: q.p, t: x.ad + ': ' + adlar(q) }))) };
  });
  sor(iste, 35, c => {
    A.kira = [];
    A.oy.forEach(o => {
      if (o.k2 === 'krampon') { const q = o.kad.find(k => k.p === c[o.id]); if (q) q.ek = 6; }
      if (o.k2 === 'kiralik') A.kira.push({ by: o.id, p: c[o.id] });
      if (o.h2 === 'hemseri') { let iyi = null; o.kad.forEach(q => { q.hem = true; const t = dizilis(o.kad).t; delete q.hem; if (!iyi || t > iyi.t) iyi = { q, t }; }); if (iyi) iyi.q.hem = true; }
    });
    sonra();
  });
}
/* maç günü için kadro kopyaları (kiralık yalnız burada işler) */
function macKadrolari() {
  const A = H.acik, M_ = {}; A.oy.forEach(o => { M_[o.id] = { id: o.id, k2: o.k2, h2: o.h2, h1: o.h1, kad: o.kad.slice() }; });
  (A.kira || []).forEach(x => {
    const ben_ = M_[x.by], h = Object.values(M_).find(o => o !== ben_ && o.kad.some(q => q.p === x.p)); if (!h) return;
    const i = h.kad.findIndex(q => q.p === x.p), m = mv_(h.kad[i]), j = ben_.kad.map((q, n) => [q, n]).filter(q => mv_(q[0]) === m).sort((a, b) => guct(a[0]) - guct(b[0]))[0]; if (!j) return;
    const t = h.kad[i]; h.kad[i] = j[0]; ben_.kad[j[1]] = t; A.duyuru.push('🔁 ' + oyAd(x.by) + ' maç günü için ' + P(x.p)[0] + ' kiraladı');
  });
  return M_;
}
/* --- ekran --- */
function hocaYuz(b, h, n) {
  const ic = el('span', 'kic'), on = el('span', 'on hc'), ar = el('span', 'ar'), am = el('span', 'kam'); b.style.animationDelay = n * .25 + 's'; b.style.setProperty('--a', ['#7fa8ff', '#d9a066', '#9ad0c2'][n]); b.style.setProperty('--k', ['#1c2a63', '#54300f', '#134a45'][n]); ic.style.animationDelay = .7 + n * .3 + 's';
  am.append(el('i', '', h.em)); const L = el('span', 'hetk'); h.e.forEach(x => L.append(el('span', x.iyi ? 'iyi' : 'kotu', (x.iyi ? '▲ ' : '▼ ') + x.t)));
  on.append(el('em', '', h.tarzAd), am, el('b', '', h.ad), L, el('span', 'kpar')); ar.append(el('i', '', '📋'), el('b', '', 'TEKNİK DİREKTÖR')); ic.append(ar, on); b.append(ic);
}
/* koleksiyon kartı: şerit, kemerli pencere, isim levhası, açıklama kâğıdı, nadirlik taşları */
function vurgulu(t) { const y = el('span', 'yac'), m = el('span'); t.split(/([%+-]?\d+(?: M€| güç| puan| kez)?)/).forEach((p, i) => m.append(i % 2 ? el('b', 'vur', p) : p)); y.append(m); return y; }
function kartYuz(b, v, n) {
  const k = KARTLAR[v], r = KART_RENK[v], mac = MAC_G.includes(v) || MAC_H.includes(v), ic = el('span', 'kic'), on = el('span', 'on'), ar = el('span', 'ar');
  b.classList.add('yk', 'nad' + k[3], mac ? 'kmac' : 'kart'); b.style.setProperty('--a', r[0]); b.style.setProperty('--k', r[1]); b.style.setProperty('--n', n);
  b.style.animationDelay = .75 + n * .18 + 's'; ic.style.animationDelay = 1.35 + n * .38 + 's'; b.setAttribute('aria-label', k[1] + '. ' + NADIR[k[3]] + '. ' + k[2]);
  const pen = el('span', 'ypen'); pen.append(el('span', 'ysahne'), el('span', 'yikon', k[0]));
  if (k[3] === 2) for (let i = 0; i < 6; i++) { const z = el('span', 'ytoz'); z.style.left = 12 + i * 15 + '%'; z.style.animationDelay = -i * 1.1 + 's'; pen.append(z); }
  const tas = el('span', 'ytas'); for (let i = 0; i < 3; i++) tas.append(el('span', i <= k[3] ? 'dolu' : ''));
  const alt = el('span', 'yalt'); alt.append(tas, el('span', 'ynad', NADIR[k[3]]));
  const bas = el('span', 'yserit'); bas.append(el('span', '', mac ? 'Maç' : 'Transfer'), el('span', 'ybedel', kBedel(v) ? M(kBedel(v)) : 'Bedava'));
  on.append(bas, pen, el('span', 'yad', k[1]), vurgulu(k[2]), alt, el('span', 'ysec', 'Seçildi'));
  ar.append(el('i', '', '★'), el('b', '', 'TRANSFER GECESİ')); ic.append(ar, on); b.append(ic);
  if (k[3] === 2) setTimeout(() => S_.iyi(), 1300 + n * 300);
  b.onpointermove = e => { if (b.disabled || e.pointerType === 'touch') return; const q = b.getBoundingClientRect(); b.style.setProperty('--ry', ((e.clientX - q.left) / q.width - .5) * 14 + 'deg'); b.style.setProperty('--rx', (.5 - (e.clientY - q.top) / q.height) * 10 + 'deg'); };
  b.onpointerleave = () => { b.style.removeProperty('--rx'); b.style.removeProperty('--ry'); };
}
function sorCiz(s, C) {
  const ilk = Object.values(s.iste || {})[0]; if (ilk && (ilk.tip === 'kilit' || ilk.tip === 'cal')) return calCiz(s, C);
  const q = s.iste && s.iste[benId], oldu = s.verdi.includes(benId), iz = s.sorNo + '|' + (q ? (oldu ? 1 : 0) : 'x');
  if (C.dataset.sor !== iz) {
    const ayni = C.dataset.sor && C.dataset.sor.split('|')[0] === String(s.sorNo); C.dataset.sor = iz;
    const kartli = q && (q.tip === 'kart' || q.tip === 'hoca');
    if (ayni && oldu && kartli) { C.querySelectorAll('.skart').forEach(x => { x.disabled = true; x.classList.add(x.classList.contains('sec3') ? 'buyu' : 'yan'); }); return sorAlt(s, C); }
    C.textContent = ''; const d = el('div', 'sorp'); C.append(d);
    d.append(el('h2', '', q && !oldu ? q.baslik : 'Diğerleri seçiyor...'), el('div', 'sorsn'));
    if (q && !oldu) {
      const g = el('div', kartli ? 'skartlar' : 'sorl');
      q.sec.forEach((x, n) => {
        const b = el('button', kartli ? 'skart' : 'b'); b.type = 'button';
        if (q.tip === 'hoca') hocaYuz(b, x.h, n);
        else if (q.tip === 'kart') kartYuz(b, x.v, n);
        else b.textContent = x.t;
        b.onclick = () => { if (kartli) { b.classList.add('sec3'); S_.kart(); } else S_.teklif(); g.querySelectorAll('button').forEach(z => { z.disabled = true; }); yolla({ t: 'sec', v: x.v }); };
        g.append(b);
      });
      if (q.tip === 'kart') { const pk = el('div', 'paket'); pk.append(el('i', '', '★'), el('b', '', 'KART PAKETİ')); d.append(pk); setTimeout(() => pk.remove(), 1100); }
      d.append(g); if (kartli) S_.kart();
    } else if (q) d.append(el('p', 'bilgi', 'Seçimin alındı.'));
  }
  sorAlt(s, C);
}
function sorAlt(s, C) { let p = C.querySelector('.sorsay'); if (!p) { p = el('p', 'bilgi sorsay'); C.firstChild.append(p); } p.textContent = s.verdi.length + ' / ' + Object.keys(s.iste).length + ' kişi seçti'; }
setInterval(() => { const s = S(), d = document.querySelector('.sorsn'); if (s && (s.faz === 'sor' || s.faz === 'draft' || s.faz === 'takas') && d) d.textContent = Math.max(0, Math.ceil((sure - Date.now()) / 1000)) + ' sn'; }, 200);

/* açık artırma sırasında elindeki kart */
let kartIz = '', tuzakIz = 0;
function kartDugme(s, b) {
  let K = $('gKartim'); if (!K) { K = el('div'); K.id = 'gKartim'; $('gAlt').after(K); kartIz = ''; }
  if (!b || !b.k1 || !s.lot) { K.textContent = ''; kartIz = ''; return; }
  const L = s.lot, k = KARTLAR[b.k1], iz = [b.k1, b.k1d, b.k1n, b.k1no, s.no, s.faz, L.kim.join(), L.lider, b.kad.length].join(); if (iz === kartIz) return; kartIz = iz; K.textContent = '';
  const kur = b.k1d === 'kuruldu', d = el('button', 'kmini' + (kur ? ' acik' : '') + (b.k1d === 'bitti' ? ' bitti' : '')); d.type = 'button';
  const yazi_ = { tuzak: 'Tuzak kur', indirim: 'İndirimi aç', deger: 'Gerçek değeri gör (' + b.k1n + ')', pisman: 'Birini geri sat', kilit: 'Bir rakibi kilitle', sonsoz: 'Son sözü söyle', goz: 'Sıradakine bak', zam: 'Rakibe zam yap', cekic: 'Çekici indir', yazitura: 'Yazı tura at' }[b.k1], hk = KARTLAR[b.h1];
  d.append(el('i', '', k[0]), el('b', '', b.k1d === 'bitti' ? k[1] + ' kullanıldı' : kur ? k[1] + (b.k1 === 'tuzak' ? ' kuruldu' : ' açık') : yazi_ || 'Kartın: ' + k[1]), el('small', '', (b.k1d || !yazi_ ? '' : (b.k1 === 'deger' ? b.k1n + ' hakkın var · ' : 'Oyunda 1 kez · ')) + k[2]));
  if (hk) d.append(el('em', '', hk[0] + ' 2. kartın: ' + hk[1] + ' — ' + hk[2]));
  d.disabled = !!b.k1d || s.faz !== 'lot' || !yazi_ || L.zarf || (b.k1 === 'deger' && (b.k1no === s.no || s.mod === 'kor')) || (b.k1 === 'pisman' ? !b.kad.some(q => q.f) : b.k1 !== 'deger' && b.k1 !== 'goz' && !L.kim.includes(benId)) || (b.k1 === 'zam' && (!L.lider || L.lider === benId)) || (b.k1 === 'cekic' && L.lider !== benId);
  d.onclick = () => {
    if (['indirim', 'deger', 'sonsoz', 'goz', 'zam', 'cekic', 'yazitura'].includes(b.k1)) return yolla({ t: 'oyna' });
    const g = el('div', 'kak');
    if (b.k1 === 'pisman') b.kad.filter(q => q.f).forEach(q => { const x = el('button', 'b', kitle(P(q.p)[0]) + ' (+' + M(Math.floor(q.f / 2)) + ')'); x.type = 'button'; x.onclick = () => yolla({ t: 'oyna', p: q.p }); g.append(x); });
    else s.oy.filter(o => o.id !== benId && L.kim.includes(o.id) && !(b.k1 === 'kilit' && o.id === L.lider)).forEach(o => { const x = el('button', 'b', k[0] + ' ' + o.ad); x.type = 'button'; x.onclick = () => yolla({ t: 'oyna', id: o.id }); g.append(x); });
    if (!g.childElementCount) g.append(el('p', 'bilgi', 'Bu futbolcuya teklif verebilecek rakip yok')); d.replaceWith(g);
  };
  K.append(d);
}
function tuzakGoster(s) {
  const t = s.tuzak; if (!t || t.no !== s.no || tuzakIz === s.no) return; tuzakIz = s.no;
  const d = el('div', 'tzk' + (t.at === benId ? ' ben' : ''));
  d.append(el('i', '', '🪤'), el('b', '', t.at === benId ? 'TUZAĞA DÜŞTÜN' : oyAd(t.at) + ' tuzağa düştü'), el('span', '', t.at === benId ? M(t.x) + ' fazladan ödedin, ' + oyAd(t.by) + ' kasasına gitti' : M(t.x) + ' ' + oyAd(t.by) + ' kasasına'));
  document.body.append(d); S_.kotu(); setTimeout(() => d.remove(), 2800);
}
(function () {
  const c = document.createElement('style'); c.textContent = `
.sorp{display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;padding:12px 4px;width:100%;min-height:calc(100dvh - 60px);justify-content:center}
.sorsn{font-weight:800;font-size:1.3rem;opacity:.75}
.sorl{display:grid;gap:8px;width:min(440px,100%)}
.skartlar .skart{position:relative!important;inset:auto!important;min-width:0;width:auto!important;margin:0!important}
.skartlar{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(8px,2.4vw,22px);width:min(640px,100%);perspective:1100px}
.skart{--a:#ffd43f;--k:#134c6e;border:0;background:none;padding:0;height:min(320px,56dvh);cursor:pointer;transform-style:preserve-3d;overflow:visible;outline-offset:6px;border-radius:20px;animation:kgel .5s cubic-bezier(.2,1.3,.4,1) backwards;font:inherit;transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .15s}
.skart .kic{display:block;position:relative;height:100%;transform-style:preserve-3d;animation:kdon .6s ease both}
.skart .ar,.skart .on{position:absolute;inset:0;border-radius:20px;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;overflow:hidden;box-shadow:0 14px 30px rgba(0,0,0,.45),0 0 26px color-mix(in srgb,var(--a) 45%,transparent)}
.skart .ar{justify-content:center;gap:10px;background:radial-gradient(circle at 50% 45%,#1d6c96 0 18%,transparent 19%),repeating-conic-gradient(from 0deg at 50% 45%,#134c6e 0 10deg,#17597f 10deg 20deg);border:4px solid #ffd43f;color:#ffd43f;transform:rotateY(180deg)}
.skart .ar i{font-style:normal;font-size:48px;line-height:1;text-shadow:0 0 18px #ffd43f}.skart .ar b{font-family:var(--m-fb,inherit);font-size:.7rem;letter-spacing:.14em;text-align:center}
.skart .on{justify-content:flex-start;gap:8px;padding:12px 8px 10px;color:#fff;background:linear-gradient(165deg,var(--a) 0%,var(--k) 62%);border:3px solid transparent;border-image:none;outline:3px solid color-mix(in srgb,var(--a) 70%,#fff);outline-offset:-7px}
.skart .on::before{content:"";position:absolute;left:50%;top:32%;width:240%;aspect-ratio:1;transform:translate(-50%,-50%);background:repeating-conic-gradient(rgba(255,255,255,.17) 0 9deg,transparent 9deg 22deg);-webkit-mask:radial-gradient(circle,#000 8%,transparent 36%);mask:radial-gradient(circle,#000 8%,transparent 36%);animation:kisin 16s linear infinite}
.skart .on>*{position:relative}.skart em{font-style:normal;font-weight:800;font-size:.62rem;letter-spacing:.16em;text-transform:uppercase;background:rgba(0,0,0,.34);border-radius:99px;padding:3px 10px}
.skart .kam{display:grid;place-items:center;width:clamp(58px,17vw,104px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#fff4cf 55%,var(--a));border:4px solid #ffe58a;box-shadow:0 8px 18px rgba(0,0,0,.35),inset 0 -6px 12px rgba(0,0,0,.14);margin-top:4px}
.skart .kam i{font-style:normal;font-size:clamp(30px,9vw,54px);line-height:1;filter:drop-shadow(0 3px 3px rgba(0,0,0,.3))}
.skart .on>b{font-family:var(--m-fb,inherit);font-size:clamp(.95rem,3.6vw,1.35rem);line-height:1.05;text-align:center;text-shadow:0 2px 6px rgba(0,0,0,.45);margin-top:4px}
.skart small{font-size:clamp(.66rem,2.4vw,.78rem);line-height:1.28;text-align:center;background:rgba(8,20,32,.46);border-radius:12px;padding:6px 7px;margin-top:auto;width:100%;font-weight:700}
.skart .kpar{position:absolute;inset:-40% -60%;background:linear-gradient(105deg,transparent 42%,rgba(255,255,255,.42) 50%,transparent 58%);transform:translateX(-70%);animation:kpar 3.2s ease-in-out infinite;pointer-events:none}
.skart .hetk{display:grid;gap:4px;width:100%;margin-top:auto}.skart .hetk span{font-size:clamp(.64rem,2.3vw,.76rem);line-height:1.22;font-weight:800;border-radius:10px;padding:5px 6px;text-align:center}.skart .hetk .iyi{background:#1f9d63;color:#fff}.skart .hetk .kotu{background:#c93a33;color:#fff}
.skart.sec3 .on{outline-color:#ffd43f;box-shadow:0 0 0 4px #ffd43f,0 0 44px #ffd43f}
.skart.buyu{animation:kbuyu .6s ease forwards}.skart.yan{animation:kyan .7s ease forwards}
@keyframes kisin{to{transform:translate(-50%,-50%) rotate(360deg)}}@keyframes kpar{55%,100%{transform:translateX(70%)}}
@keyframes kgel{from{transform:translateY(70vh) rotate(18deg)}}
@keyframes kdon{from{transform:rotateY(180deg)}to{transform:rotateY(0)}}
@keyframes kbuyu{to{transform:scale(1.1) translateY(-8px)}}
@keyframes kyan{40%{filter:sepia(1) saturate(6) hue-rotate(-30deg)}to{filter:brightness(.2);opacity:0;transform:translateY(40px) scale(.7) rotate(-8deg)}}
#gKartim{width:100%;display:flex;justify-content:center;margin-top:8px}
.kmini{display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-items:center;text-align:left;width:min(440px,100%);border:2px solid #ffd43f;border-radius:14px;background:#fffdf7;color:#123044;padding:8px 12px;font:inherit;cursor:pointer;min-height:52px}
.kmini i{grid-row:span 2;font-style:normal;font-size:28px}.kmini small{font-size:.72rem;line-height:1.2}
.kmini.acik{background:#ffe9a8}.kmini.bitti{opacity:.45}.kmini:disabled{cursor:default}
.tzk{position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:20px;background:rgba(10,24,40,.82);color:#fff;pointer-events:none;animation:kbuyu2 .35s ease}
.tzk i{font-style:normal;font-size:84px}.tzk b{font-size:clamp(2rem,9vw,3.6rem);line-height:1.05;color:#ffd43f}
.tzk.ben{background:rgba(150,24,24,.9);animation:titre .5s ease 3}
@keyframes kbuyu2{from{opacity:0}}@keyframes titre{25%{transform:translateX(-9px)}75%{transform:translateX(9px)}}
/* paket ve nadirlik */
.paket{position:absolute;left:50%;top:50%;width:min(190px,48vw);aspect-ratio:.7;margin:calc(min(190px,48vw)*-.7) 0 0 calc(min(190px,48vw)*-.5);border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#ffd43f;background:linear-gradient(150deg,#1d6c96,#0d3350);border:4px solid #ffd43f;box-shadow:0 0 50px rgba(255,212,63,.6);z-index:3;animation:paket 1.1s ease forwards}
.paket i{font-style:normal;font-size:64px;line-height:1}.paket b{letter-spacing:.16em;font-size:.8rem}
@keyframes paket{0%{transform:scale(.4);opacity:0}20%{transform:scale(1) rotate(0);opacity:1}30%{transform:rotate(-7deg)}40%{transform:rotate(7deg)}50%{transform:rotate(-9deg)}60%{transform:rotate(9deg)}70%{transform:rotate(-5deg) scale(1.06)}85%{transform:scale(1.18);opacity:1}100%{transform:scale(1.7);opacity:0}}
.sorp{position:relative}
.skart.nad1 .on{box-shadow:0 0 0 3px #4fb8ff,0 0 38px #4fb8ff}
.skart.nad2 .on{box-shadow:0 0 0 4px #ffd43f,0 0 54px 6px #ffb300;background:linear-gradient(165deg,#ffe58a 0%,#c98f1e 38%,var(--k) 80%)}
.skart.nad2{animation:kgel .5s cubic-bezier(.2,1.3,.4,1) backwards,efs 1.6s ease-in-out 2.2s infinite alternate}
@keyframes efs{to{filter:brightness(1.18)}}
/* koleksiyon kartı */
.skart.yk{height:min(350px,60dvh);animation:ydagit .7s cubic-bezier(.22,1,.36,1) backwards}
.skart.yk .on{container-type:inline-size;justify-content:flex-start;align-items:stretch;gap:0;padding:7px;color:#23303a;border:0;outline:0;background:linear-gradient(170deg,var(--a),var(--k) 75%);box-shadow:0 12px 26px rgba(0,0,0,.4),inset 0 0 0 1px rgba(255,255,255,.45)}
.skart.yk .on::before{display:none}
.skart.yk .ar{border:3px solid #d9c38a;color:#e8d7a6;background:repeating-linear-gradient(45deg,rgba(232,215,166,.13) 0 2px,transparent 2px 14px),repeating-linear-gradient(-45deg,rgba(232,215,166,.13) 0 2px,transparent 2px 14px),#14384a;box-shadow:0 12px 26px rgba(0,0,0,.4)}
.skart.yk .ar i{text-shadow:none}
.yserit{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:2px;padding:2px 4px 5px;color:#fff;font-weight:800;font-size:clamp(9px,8cqw,12px);text-shadow:0 1px 2px rgba(0,0,0,.5)}
.ybedel{background:rgba(0,0,0,.3);border-radius:99px;padding:1px 7px}
.ypen{display:grid;place-items:center;flex:1 1 0;min-height:56px;overflow:hidden;border-radius:999px 999px 10px 10px/70px 70px 10px 10px;background:radial-gradient(circle at 50% 38%,#fffdf4,var(--a) 75%);box-shadow:inset 0 3px 12px rgba(0,0,0,.28),0 0 0 2px rgba(255,248,226,.85)}
.ypen>*{grid-area:1/1}
.ysahne{width:100%;height:100%;opacity:.55}
.kmac .ysahne{background:radial-gradient(circle at 50% 100%,transparent 26%,#fff 27% 28.5%,transparent 29.5%),linear-gradient(#fff,#fff) 50% 100%/100% 2px no-repeat,repeating-linear-gradient(90deg,#4f8f5b 0 16.6%,#5d9d67 16.6% 33.3%) 0 100%/100% 34% no-repeat}
.kart .ysahne{background:repeating-radial-gradient(circle at 50% 118%,transparent 0 13px,color-mix(in srgb,var(--k) 45%,transparent) 14px 15px)}
.yikon{font-size:clamp(34px,46cqw,72px);line-height:1;filter:drop-shadow(0 6px 4px rgba(0,0,0,.3));animation:ysal 5s ease-in-out infinite;animation-delay:calc(var(--n)*-1.4s)}
.ytoz{position:relative;align-self:end;justify-self:start;width:5px;height:5px;border-radius:50%;background:#fff6c9;box-shadow:0 0 8px #ffd86b;opacity:0;animation:ytoz 6s ease-in-out infinite}
.yad{display:grid;place-items:center;min-height:2.5em;margin:-7px 2px 0;padding:4px 5px;z-index:1;border-radius:9px;background:#fff8e2;border:1.5px solid var(--k);box-shadow:0 4px 8px rgba(0,0,0,.25);font-family:var(--m-fb,inherit);font-weight:800;font-size:clamp(12px,11cqw,19px);line-height:1.08;text-align:center}
.yac{display:grid;place-items:center;min-height:5.2em;margin:5px 0;padding:5px;border-radius:9px;background:#f7efd9;font-weight:700;font-size:clamp(10px,7.6cqw,13px);line-height:1.25;text-align:center}
.yalt{display:flex;justify-content:center;align-items:center;gap:7px;color:#fff;font-weight:800;font-size:clamp(9px,8cqw,12px);text-shadow:0 1px 2px rgba(0,0,0,.5)}
.ytas{display:flex;gap:4px}.ytas span{width:7px;height:7px;rotate:45deg;border:1px solid rgba(255,255,255,.75)}.ytas span.dolu{background:#ffe9a6;border-color:#ffe9a6}
.ysec{position:absolute!important;left:50%;top:40%;translate:-50% -50%;rotate:-9deg;padding:5px 12px;border:3px double #fff;border-radius:10px;background:rgba(24,60,46,.92);color:#fff;font-weight:800;font-size:clamp(12px,11cqw,18px);opacity:0;scale:1.7;transition:opacity .3s,scale .4s cubic-bezier(.2,1.3,.4,1);z-index:2}
.skart.yk.sec3 .ysec{opacity:1;scale:1}
.skart.yk.nad1 .on{background:linear-gradient(155deg,#eef4f8,#8fa6b8 22%,var(--k) 55%,#8fa6b8 90%);box-shadow:0 12px 26px rgba(0,0,0,.4),0 0 24px rgba(160,200,230,.45)}
.skart.yk.nad2{animation:ydagit .7s cubic-bezier(.22,1,.36,1) backwards}
.skart.yk.nad2 .on{background:linear-gradient(135deg,#fff0bd,#b8872c 25%,#f6da87 45%,var(--k) 62%,#c99b3c 82%,#fff0bd);background-size:260% 260%;animation:yaltin 9s ease-in-out infinite alternate;box-shadow:0 12px 26px rgba(0,0,0,.4),0 0 34px 4px rgba(240,190,70,.45)}
.skart.yk .on::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(110deg,transparent 40%,rgba(255,255,255,.35) 50%,transparent 60%);transform:translateX(-110%);animation:ysil 1.3s ease-in-out both;animation-delay:calc(2s + var(--n)*.38s)}
.skart.yk.sec3 .on{box-shadow:0 0 0 3px #fff3c4,0 0 34px rgba(255,220,120,.7)}
.skart.yk.buyu{animation:ysecil .6s cubic-bezier(.22,1,.36,1) forwards}
.skart.yk.yan{animation:ygit .8s ease forwards}
@keyframes ydagit{from{transform:translate(calc((1 - var(--n))*105%),60vh) rotate(calc((var(--n) - 1)*16deg));opacity:0}}
@keyframes ysal{50%{translate:0 -5px}}
@keyframes ytoz{20%{opacity:.9}80%{opacity:0;translate:0 -110px}100%{opacity:0;translate:0 -110px}}
@keyframes yaltin{from{background-position:0 0}to{background-position:100% 100%}}
@keyframes ysil{to{transform:translateX(110%)}}
@keyframes ysecil{to{transform:translateY(-14px) scale(1.07)}}
@keyframes ygit{to{opacity:.12;transform:translateY(26px) scale(.86)}}
@media (prefers-reduced-motion:reduce){.skart.yk,.skart.yk.nad2,.skart.yk .on,.skart.yk .on::after,.skart.yk .kic,.yikon,.ytoz{animation:none}.ysec{transition:none}.skart.yk.yan{animation:none;opacity:.2}
.paket{display:none}.skart,.skart .kic,.tzk.ben,.skart .on::before,.skart .kpar{animation:none}}`;
  document.head.append(c);
})();
