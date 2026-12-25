/* Transfer Gecesi kartları: açık artırma kartı (maç başında) ve maç kartı (maça geçerken).
   Ana betiğin genel değişkenlerini (H, P, ADET ...) kullanır. */
/* [ikon, ad, açıklama, nadirlik 0-2, bedel (500 M€'luk modda)] */
const KARTLAR = {
  duvarci: ['🧱','Savunma Hattı','İlk iki açık defans alımında %12 indirim. Toplam en fazla 20 M€.',1,10],
  sabir: ['⏳','Son Hamle','Son iki boşluktan birine yaptığın ilk açık alımda %20 indirim. En fazla 24 M€.',1,10],
  gozcu: ['🌱','Genç Gözlemcisi','23 yaş ve altındaki ilk iki transferin +1 güç kazanır. Altyapı hariç.',0],
  rota: ['🧭','Merkez Planı','İlk ön libero ve ilk on numaran +1 güç kazanır. Altyapı hariç.',0],
  sigorta: ['🛡️', 'Sigorta', 'Altyapıya kalırsan kötü topçu yerine iyi iş gören biri gelir.', 0, 10],
  tuzak:   ['🪤', 'Tuzak', 'Rakip seç. Sıradaki futbolcuyu o alırsa %20 fazla öder, fark senin.', 1, 15],
  indirim: ['🏷️', 'İndirim', 'Bir futbolcuda aç: sen alırsan %30 ucuza.', 1, 20],
  pisman:  ['↩️', 'Pişmanlık', 'Aldığın bir topçuyu yarı parasına geri ver. Tekrar pazara çıkar.', 2, 15],
  deger:   ['🔎', 'Değer Avcısı', 'Teklif vermeden gerçek değeri gör. 3 kez.', 0, 10],
  klav:    ['🧤', 'Kaleci Avcısı', 'Alacağın kaleci %15 ucuz.', 0, 10],
  fvav:    ['🎯', 'Forvet Avcısı', 'Alacağın her forvet %15 ucuz.', 1, 15],
  kumbara: ['🐷', 'Kumbara', 'Artan paran sona kadro puanı olarak eklenir (en çok 5).', 1, 10],
  ahoca:   ['🧒', 'Altyapı Hocası', 'Altyapıdan gelen çocuğun daha iyi olur (+3).', 0],
  pazar:   ['🤏', 'Küçük Pazarlık', 'Her alımında 2 M€ geri gelir.', 0],
  imza:    ['✍️', 'İmza Bonusu', 'En pahalı alımına +1 reyting.', 1],
  mahalle: ['🏘️', 'Mahalle Kimyası', 'Aynı takımdan iki topçun daha güçlü bağ kurar.', 1],
  tecrube: ['🧓', 'Tecrübe', '30 yaş ve üstü topçularına +1 reyting.', 0],
  dayan:   ['🔋', 'Dayanıklılık', 'Takımının enerjisi maçta daha yavaş biter.', 1],
  milli:   ['🏳️', 'Milli Bağ', 'Aynı ülkeden iki topçun daha güçlü bağ kurar.', 0],
  krampon: ['👟', 'Altın Krampon', 'Seçtiğin topçuna maçlarda +6 güç.', 1],
  kiralik: ['🔁', 'Kiralık', 'Bir rakibin topçusuyla seninkini yalnız maç günü için değiştirirsin.', 2],
  takas:   ['🔀', 'Takas', 'Rakip seç. O bir topçusunu kilitler, sen birini kalıcı değiştirirsin.', 2],
  son:     ['⏱️', '90+5', 'Maç sonunda önde değilsen bir atak daha. Gol garanti değil.', 1],
  markaj:  ['🔒', 'Markaj', 'Rakibin en iyi topçusu maçta biraz zayıflar.', 0],
  hemseri: ['🤝', 'Hemşeri', 'En yabancı kalan topçun herkesle kimya kurar.', 1],
  moral:   ['🗣️', 'Moral Konuşması', 'Maçın ortasında enerji biraz dolar.', 0],
  isinma:  ['🤸', 'Isınma', 'İlk dakikalarda takımın daha çevik.', 0],
  eldiven: ['🧤', 'Eldiven', 'Kalecin daha iyi uçar.', 1],
  kafaci:  ['🗿', 'Kafa Ustası', 'Kornerlerde kafa toplarında daha iyisiniz.', 0]
};
const NADIR = ['Sıradan', 'Nadir', 'Efsane'];
const KART_RENK = {duvarci:['#9ff1f0','#204964'],sabir:['#ffc055','#82410d'],gozcu:['#65e79d','#13553b'],rota:['#95caff','#1e407c'], sigorta: ['#4fc3f7', '#10467a'], tuzak: ['#ff7a6b', '#6e1430'], indirim: ['#5fe0a8', '#0b5c49'], pisman: ['#ffcf5c', '#6b3f00'], deger: ['#8ec9f5', '#1c3f6e'], klav: ['#b6e35a', '#2f5d17'], fvav: ['#ff9c6b', '#7a2a0c'], kumbara: ['#ffb3c4', '#7a2348'], ahoca: ['#9ad0c2', '#134a45'], pazar: ['#c9d86a', '#4d560f'], imza: ['#a58bff', '#34207a'], mahalle: ['#ffb45e', '#8a3b12'], tecrube: ['#c9b59a', '#4f3a20'], dayan: ['#6fe3e8', '#0d4f66'], milli: ['#ff8f8f', '#7a1c1c'], krampon: ['#ffd84a', '#8a5a00'], kiralik: ['#a58bff', '#34207a'], takas: ['#b6e35a', '#2f5d17'], son: ['#ff8fc0', '#731a52'], markaj: ['#9fb4c8', '#26394d'], hemseri: ['#ffb45e', '#8a3b12'], moral: ['#ff9c6b', '#6e1430'], isinma: ['#5fe0a8', '#0b5c49'], eldiven: ['#6fe3e8', '#0d4f66'], kafaci: ['#c9b59a', '#4f3a20'] };
const ART_G = ['duvarci','sabir','sigorta', 'tuzak', 'indirim', 'pisman', 'deger', 'klav', 'fvav', 'kumbara'], ART_H = ['gozcu','rota','ahoca', 'pazar', 'imza', 'mahalle', 'tecrube', 'dayan', 'milli'];
const MAC_G = ['krampon', 'son', 'markaj'], MAC_H = ['hemseri', 'moral', 'isinma', 'eldiven', 'kafaci'];
const kAd = k => KARTLAR[k] ? KARTLAR[k][0] + ' ' + KARTLAR[k][1] : '';
const kBedel = k => KARTLAR[k][4] ? Math.max(5, Math.round(KARTLAR[k][4] * KASA / 2500) * 5) : 0;
/* her oyunda farklı üç kart: sıradan sık, efsane seyrek */
function cek3(L) { const h = [...L], c = []; while (c.length < 3 && h.length) { const a = h.map(k => [6, 3, 1.3][KARTLAR[k][3]]); let z = Math.random() * a.reduce((x, y) => x + y, 0), i = 0; while ((z -= a[i]) > 0) i++; c.push(h.splice(i, 1)[0]); } return c; }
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
  if (o.h1 === 'tecrube' && p[4] >= 30) k.art = 1; if (alty(p)) k.art = (({ tr: -2, genc: -2, efsane: 5 })[cfg.havuz] || 0) + (o.h1 === 'ahoca' ? 3 : 0); if (o.h1 === 'mahalle') k.mah = 1; if (o.h1 === 'milli') k.mil = 1; o.kad.push(k); return k; }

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
  H.tuzak = []; H.ind = {};
  const tur = (L, baslik, f, son) => { const iste = {}; H.acik.oy.forEach(o => { iste[o.id] = kartSec(baslik, cek3(L)); }); sor(iste, 22, c => { H.acik.oy.forEach(o => f(o, c[o.id])); son(); }); };
  tur(ART_G, 'Güçlü kartını seç (bütçenden ödenir)', (o, k) => { o.k1 = k; o.k1d = ''; o.k1n = k === 'deger' ? 3 : 1; o.para -= kBedel(k); }, () => tur(ART_H, 'Hafif kartını seç (bedava)', (o, k) => { o.h1 = k; }, sonra));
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
  } else if (o.k1 === 'indirim') { if (L.zarf) return; H.ind[o.id] = true; o.k1d = 'kuruldu'; o.k1no = A.no; kartDuyur(o, 'indirim', 'İndirimi açtı, alırsa %30 ucuz'); }
  else if (o.k1 === 'deger') {
    if (L.zarf || !OYUNCULAR[H.p] || o.k1no === A.no) return; o.k1no = A.no; if (--o.k1n <= 0) o.k1d = 'bitti';
    const y = { p: A.no, s: 'Gerçek değeri ' + M(ortFiyat(P(H.p), H.piyasa)) }; fisla(o.id, y); kartDuyur(o, 'deger', 'Gerçek değere gizlice baktı');
  } else if (o.k1 === 'pisman') {
    const i = o.kad.findIndex(k => k.p === Number(a.p)), k = o.kad[i]; if (L.zarf || !k || !k.f) return;
    o.kad.splice(i, 1); o.para += Math.floor(k.f / 2); o.k1d = 'bitti'; H.sira.unshift(k.p); A.top++; kontSay(); kartDuyur(o, 'pisman', P(k.p)[0] + ' geri satıldı'); anons('↩️', o.ad + ' pişman oldu', P(k.p)[0] + ' yeniden pazara çıkıyor');
  } else return;
  yayin();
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
  if (o && !A.lot.zarf && (o.k1 === 'klav' && P(H.p)[3] === 'KL' || o.k1 === 'fvav' && P(H.p)[3] === 'FV')) { f = Math.round(f * .85); A.haber = o.ad + ' ' + KARTLAR[o.k1][1] + ' indirimi aldı'; kartDuyur(o, o.k1, '%15 ucuza aldı'); }
  A.oy.forEach(x => { if (x.k1 === 'indirim' && H.ind[x.id]) { delete H.ind[x.id]; x.k1d = ''; } });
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
  if (!s.length) return null; o.k1d = 'bitti'; kartDuyur(o, 'sigorta', 'Sigorta devreye girdi'); return s[rnd(s.length)];
}
function botKart() {
  const A = H.acik, L = A.lot;
  if (L.zarf) return;
  A.oy.filter(o => o.bot && !o.k1d && L.kim.includes(o.id)).forEach(o => {
    const h = L.kim.filter(i => i !== o.id);
    if (o.k1 === 'tuzak' && h.length && Math.random() < .18) kartIslem(o, { t: 'oyna', id: h[rnd(h.length)] });
    else if (o.k1 === 'indirim' && P(H.p)[6] >= 82 && Math.random() < .5) kartIslem(o, { t: 'oyna' });
  });
}
/* --- maça geçerken --- */
/* ---------- teknik direktörler: hepsi uydurma. Şansa 2 artı, 1 artı 1 eksi ya da 2 eksi ---------- */
const HOCA_AD = [['İmparator', '👑'], ['Profesör', '🎓'], ['Baba Hoca', '🧔'], ['Laptop Hoca', '💻'], ['Demir Disiplin', '🪖'], ['Motivatör', '📣'], ['Kurt Teknik', '🐺'], ['Genç Deha', '🧠'], ['Eski Toprak', '📻'], ['Bavul Hoca', '🧳']];
const HOCA_ARTI = { kimya: ['Kimya güçlenir (+3 güç)', { g: 3 }], hucum: ['Forvetler +5', { fv: 5 }], savunma: ['Defans +5', { df: 5 }], kaleci: ['Kaleci +7', { kl: 7 }], kondisyon: ['Takım geç yorulur', { kond: .6 }], temiz: ['Az faul, az kart', { sert: .55 }], uyum: ['', { uyum: 4 }] };
const HOCA_EKSI = { kimya: ['Soyunma odası karışık (-3 güç)', { g: -3 }], hucum: ['Forvetler küstü (-5)', { fv: -5 }], savunma: ['Defans dağınık (-5)', { df: -5 }], kaleci: ['Kaleci gergin (-6)', { kl: -6 }], kondisyon: ['Takım çabuk yorulur', { kond: 1.6 }], sert: ['Sert oynatır: kart yağar', { sert: 1.7 }] };
const HOCA_TARZ = [['dengeli', 'denge', 'Dengeli'], ['pres', 'orta', 'Pres'], ['hucum', 'hucum', 'Hücumcu'], ['otobus', 'savunma', 'Defansif'], ['kontra', 'denge', 'Kontracı']];
const HOCA_ULKE = [['İspanya', 'İspanyol ekolü'], ['İtalya', 'İtalyan ekolü'], ['Almanya', 'Alman ekolü'], ['Fransa', 'Fransız ekolü'], ['Türkiye', 'Yerli ve milli'], ['Brezilya', 'Samba ekolü'], ['İngiltere', 'İngiliz ekolü']];
function hocaUret(ad) {
  const z = Math.random(), arti = z < .38 ? 2 : z < .8 ? 1 : 0, e = [], var_ = new Set(), sec = (H_, iyi) => { let k; do { k = kar(Object.keys(H_))[0]; } while (var_.has(k)); var_.add(k); e.push({ iyi, k, t: H_[k][0], m: H_[k][1] }); };
  for (let i = 0; i < 2; i++) sec(i < arti ? HOCA_ARTI : HOCA_EKSI, i < arti ? 1 : 0);
  const u = kar([...HOCA_ULKE])[0]; e.forEach(x => { if (x.k === 'uyum') x.t = u[1] + ': o ülkenin topçuları +4'; });
  const t = kar([...HOCA_TARZ])[0]; return { ad: ad[0], em: ad[1], e, ulke: u[0], tarz: t[0], dz: t[1], tarzAd: t[2] };
}
function hocaSec(sonra) {
  const A = H.acik, iste = {};
  A.oy.forEach(o => { const L = kar([...HOCA_AD]).slice(0, 3).map(hocaUret), iyi = L.map((h, i) => [i, h.e.reduce((t, x) => t + x.iyi, 0)]).sort((a, b) => b[1] - a[1])[0][0]; iste[o.id] = { tip: 'hoca', baslik: 'Teknik direktörünü seç', sec: L.map((h, i) => ({ v: i, h })), oto: o.bot ? iyi : null }; });
  sor(iste, 25, c => { A.oy.forEach(o => { const q = iste[o.id].sec[c[o.id]]; o.hoca = q ? q.h : null; if (o.hoca) { o.tk = o.hoca.tarz; o.dz = o.hoca.dz; } }); sonra(); });
}
function macKartlari(sonra) {
  kilitCal(() => macKartSec(sonra));
}
function macKartSec(sonra) {
  const A = H.acik;
  const tur = (L, baslik, f, son) => { const iste = {}; A.oy.forEach(o => { iste[o.id] = kartSec(baslik, cek3(L)); }); sor(iste, 22, c => { A.oy.forEach(o => f(o, c[o.id])); son(); }); };
  tur(MAC_G, 'Güçlü maç kartını seç', (o, k) => { o.k2 = k; }, () => tur(MAC_H, 'Hafif maç kartını seç', (o, k) => { o.h2 = k; }, () => kartHedef(() => hocaSec(sonra))));
}
/* açık artırma bitince: herkes bir topçusunu kilitler, sonra en zayıf kadrodan başlayarak sırayla herkes bir topçu çalar (istemezse pas).
   Çalanın aynı mevkideki en zayıf topçusu karşıya gider, kadrolar 7 kalır. Yer değiştiren ikisi bir daha çalınamaz. */
function kilitCal(sonra) {
  const A = H.acik, O = A.oy.filter(o => o.kad.length), sirali = L => [...L].sort((a, b) => guct(b) - guct(a)), k = {};
  if (O.length < 2) return sonra();
  O.forEach(o => { k[o.id] = { baslik: '🔒 Kilitle: çaldırmak istemediğin topçuyu seç', sec: sirali(o.kad).map(q => ({ v: q.p, t: adlar(q) })), oto: sirali(o.kad)[0].p }; });
  sor(k, 20, kil => {
    const kapali = new Set(Object.values(kil)), sira = [...O].sort((a, b) => guc(a.kad) - guc(b.kad));
    const dene = n => {
      const o = sira[n]; if (!o) return sonra(); if (o.gitti) return dene(n + 1);
      const ver = x => sirali(o.kad.filter(q => mv_(q) === mv_(x) && !kapali.has(q.p))).pop();
      const L = sira.filter(h => h !== o).flatMap(h => h.kad.filter(x => !kapali.has(x.p) && ver(x)).map(x => ({ h, x, kar: guct(x) - guct(ver(x)) })));
      if (!L.length) return dene(n + 1);
      L.sort((a, b) => b.kar - a.kar);
      sor({ [o.id]: { baslik: '🕵️ Sıra sende: kimi çalıyorsun?', sec: [{ v: -1, t: 'Çalmıyorum' }, ...L.map(q => ({ v: q.x.p, t: q.h.ad + ': ' + adlar(q.x) + ' (yerine ' + P(ver(q.x).p)[0] + ' gider)' }))], oto: o.bot && L[0].kar > 1 ? L[0].x.p : -1 } }, 25, c => {
        const q = L.find(y => y.x.p === c[o.id]);
        if (q) {
          const g = ver(q.x), i = q.h.kad.indexOf(q.x), j = o.kad.indexOf(g);
          q.h.kad[i] = g; o.kad[j] = q.x; kapali.add(g.p); kapali.add(q.x.p);
          const yazi = o.ad + ', ' + q.h.ad + ' takımından ' + P(q.x.p)[0] + ' çaldı; ' + P(g.p)[0] + ' gitti';
          A.duyuru.push('🕵️ ' + yazi); anons('🕵️', 'Transfer çalındı', yazi);
        }
        dene(n + 1);
      });
    };
    dene(0);
  });
}
function kartHedef(sonra) {
  const A = H.acik, iste = {};
  A.oy.forEach(o => {
    if (o.k2 === 'krampon') iste[o.id] = { baslik: 'Altın Krampon kime?', sec: o.kad.map(q => ({ v: q.p, t: adlar(q) })), oto: o.bot ? [...o.kad].sort((a, b) => ((mv_(b) === 'FV') - (mv_(a) === 'FV')) || guct(b) - guct(a))[0].p : null };
    if (o.k2 === 'kiralik') iste[o.id] = { baslik: 'Kiralık: rakibin hangi topçusu? Aynı mevkideki topçunla yer değiştirir.', sec: A.oy.filter(x => x !== o).flatMap(x => x.kad.map(q => ({ v: q.p, t: x.ad + ': ' + adlar(q) }))) };
  });
  sor(iste, 20, c => {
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
function sorCiz(s, C) {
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
        else if (q.tip === 'kart') { const k = KARTLAR[x.v]; b.style.animationDelay = .75 + n * .22 + 's'; const ic = el('span', 'kic'), on = el('span', 'on'), r = KART_RENK[x.v], am = el('span', 'kam'), ar = el('span', 'ar'); b.style.setProperty('--a', r[0]); b.style.setProperty('--k', r[1]); ic.style.animationDelay = 1.45 + n * .3 + 's'; am.append(el('i', '', k[0])); on.append(el('em', '', NADIR[k[3]] + (kBedel(x.v) ? ' · ' + M(kBedel(x.v)) : '')), am, el('b', '', k[1]), el('small', '', k[2]), el('span', 'kpar')); b.classList.add('nad' + k[3]); if (k[3] === 2) setTimeout(() => S_.iyi(), 1300 + n * 300); ar.append(el('i', '', '★'), el('b', '', 'TRANSFER GECESİ')); ic.append(ar, on); b.append(ic); b.onpointermove = e => { if (b.disabled || e.pointerType === 'touch') return; const q = b.getBoundingClientRect(); b.style.setProperty('--ry', ((e.clientX - q.left) / q.width - .5) * 16 + 'deg'); b.style.setProperty('--rx', (.5 - (e.clientY - q.top) / q.height) * 12 + 'deg'); }; b.onpointerleave = () => { b.style.removeProperty('--rx'); b.style.removeProperty('--ry'); }; }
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
  const L = s.lot, k = KARTLAR[b.k1], iz = [b.k1, b.k1d, b.k1n, b.k1no, s.no, s.faz, L.kim.join(), b.kad.length].join(); if (iz === kartIz) return; kartIz = iz; K.textContent = '';
  const kur = b.k1d === 'kuruldu', d = el('button', 'kmini' + (kur ? ' acik' : '') + (b.k1d === 'bitti' ? ' bitti' : '')); d.type = 'button';
  const yazi_ = { tuzak: 'Tuzak kur', indirim: 'İndirimi aç', deger: 'Gerçek değeri gör (' + b.k1n + ')', pisman: 'Birini geri sat' }[b.k1], hk = KARTLAR[b.h1];
  d.append(el('i', '', k[0]), el('b', '', b.k1d === 'bitti' ? k[1] + ' kullanıldı' : kur ? k[1] + (b.k1 === 'tuzak' ? ' kuruldu' : ' açık') : yazi_ || k[1] + ' sende'), el('small', '', k[2] + (hk ? ' · Hafif: ' + hk[0] + ' ' + hk[1] : '')));
  d.disabled = !!b.k1d || s.faz !== 'lot' || !yazi_ || L.zarf || (b.k1 === 'deger' && (b.k1no === s.no || s.mod === 'kor')) || (b.k1 === 'pisman' ? !b.kad.some(q => q.f) : b.k1 !== 'deger' && !L.kim.includes(benId));
  d.onclick = () => {
    if (b.k1 === 'indirim' || b.k1 === 'deger') return yolla({ t: 'oyna' });
    const g = el('div', 'kak');
    if (b.k1 === 'pisman') b.kad.filter(q => q.f).forEach(q => { const x = el('button', 'b', kitle(P(q.p)[0]) + ' (+' + M(Math.floor(q.f / 2)) + ')'); x.type = 'button'; x.onclick = () => yolla({ t: 'oyna', p: q.p }); g.append(x); });
    else s.oy.filter(o => o.id !== benId && L.kim.includes(o.id)).forEach(o => { const x = el('button', 'b', '🪤 ' + o.ad); x.type = 'button'; x.onclick = () => yolla({ t: 'oyna', id: o.id }); g.append(x); });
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
@media (prefers-reduced-motion:reduce){.paket{display:none}.skart,.skart .kic,.tzk.ben,.skart .on::before,.skart .kpar{animation:none}}`;
  document.head.append(c);
})();
