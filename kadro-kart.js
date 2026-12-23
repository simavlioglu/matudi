/* Transfer Gecesi kartları: açık artırma kartı (maç başında) ve maç kartı (maça geçerken).
   Ana betiğin genel değişkenlerini (H, P, ADET ...) kullanır. */
const KARTLAR = {
  sigorta: ['🛡️', 'Sigorta', 'Altyapıya kalırsan kötü topçu yerine iyi iş gören biri gelir. Kendiliğinden çalışır.'],
  tuzak:   ['🪤', 'Tuzak', 'Rakip seç. Sıradaki futbolcuyu o alırsa %20 fazla öder, fark senin. Almazsa kart yanar.'],
  indirim: ['🏷️', 'İndirim', 'Bir futbolcuda aç: sen alırsan %30 ucuza. Alamazsan kart sende kalır.'],
  hemseri: ['🤝', 'Hemşeri', 'Kadronda en yabancı kalan topçu herkesle kimya kurar.'],
  kiralik: ['🔁', 'Kiralık', 'Bir rakibin topçusuyla seninkini yalnız maç günü için değiştirirsin.'],
  krampon: ['👟', 'Altın Krampon', 'Seçtiğin topçuna maçlarda +6 güç.'],
  var:     ['📺', 'VAR İncelemesi', 'Rakibin attığı ilk gol iptal edilir.'],
  son:     ['⏱️', '90+5', 'Maç sonunda önde değilsen bir atak daha. Gol garanti değil.'],
  takas:   ['🔀', 'Takas', 'Rakip seç. O bir topçusunu kilitler, sen birini kendi topçunla kalıcı değiştirirsin. Kilitliyi istersen kart yanar.']
};
const ART_K = ['sigorta', 'tuzak', 'indirim'], MAC_K = ['hemseri', 'kiralik', 'krampon', 'var', 'son', 'takas'];
const kAd = k => KARTLAR[k] ? KARTLAR[k][0] + ' ' + KARTLAR[k][1] : '';
const guct = k => P(k.p)[6] + (k.ek || 0);
const oyuncu = id => H.acik.oy.find(o => o.id === id);
const adlar = k => P(k.p)[0] + ' · ' + MKISA[P(k.p)[3]] + ' · ' + P(k.p)[6];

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
  const iste = {}; H.tuzak = []; H.ind = {};
  H.acik.oy.forEach(o => { iste[o.id] = kartSec('Kartını seç', kar([...ART_K])); });
  sor(iste, 20, c => { H.acik.oy.forEach(o => { o.k1 = c[o.id]; o.k1d = ''; }); sonra(); });
}
function kartIslem(o, a) {
  const A = H.acik, L = A.lot;
  if (a.t === 'sec') return cevapla(o.id, a.v);
  if (A.faz !== 'lot' || o.k1d) return;
  if (o.k1 === 'tuzak') {
    const h = oyuncu(String(a.id)); if (!h || h === o || !L.kim.includes(h.id)) return;
    H.tuzak.push({ by: o.id, at: h.id, no: A.no }); o.k1d = 'kuruldu'; o.k1no = A.no;
  } else if (o.k1 === 'indirim') { H.ind[o.id] = true; o.k1d = 'kuruldu'; o.k1no = A.no; }
  else return;
  yayin();
}
/* satış anı: indirim ve tuzak burada işler. Alıcının ödediği (vergisiz) fiyatı döndürür */
function kartSatis(kim, v) {
  const A = H.acik, o = kim && oyuncu(kim); A.tuzak = null;
  let f = v;
  if (o && o.k1 === 'indirim' && H.ind[o.id]) { f = Math.round(v * .7); o.k1d = 'bitti'; delete H.ind[o.id]; A.haber = o.ad + ' indirim kartını kullandı'; }
  A.oy.forEach(x => { if (x.k1 === 'indirim' && H.ind[x.id]) { delete H.ind[x.id]; x.k1d = ''; } });
  H.tuzak.filter(t => t.no === A.no).forEach(t => {
    const by = oyuncu(t.by); by.k1d = 'bitti'; if (!o || t.at !== kim) return;
    const x = Math.max(0, Math.min(Math.round(f * .2), o.para - bedel(f) - KILIT * (bosta(o) - 1)));
    o.para -= x; by.para += x; A.tuzak = { no: A.no, at: kim, by: t.by, x }; A.haber = o.ad + ' tuzağa düştü, ' + M(x) + ' ' + by.ad + ' kasasına';
  });
  H.tuzak = [];
  return f;
}
function sigortaAl(o, m) {
  if (o.k1 !== 'sigorta' || o.k1d) return null;
  const al = new Set(H.acik.oy.flatMap(q => q.kad.map(k => k.p)).concat(H.sira));
  const s = OYUNCULAR.map((p, i) => i).filter(i => { const p = P(i); return p[3] === m && !al.has(i) && !alty(p) && !kult(p) && p[6] >= 75 && p[6] <= 82; });
  if (!s.length) return null; o.k1d = 'bitti'; return s[rnd(s.length)];
}
function botKart() {
  const A = H.acik, L = A.lot;
  A.oy.filter(o => o.bot && !o.k1d && L.kim.includes(o.id)).forEach(o => {
    const h = L.kim.filter(i => i !== o.id);
    if (o.k1 === 'tuzak' && h.length && Math.random() < .18) kartIslem(o, { t: 'oyna', id: h[rnd(h.length)] });
    else if (o.k1 === 'indirim' && P(H.p)[6] >= 82 && Math.random() < .5) kartIslem(o, { t: 'oyna' });
  });
}
/* --- maça geçerken --- */
function macKartlari(sonra) {
  const A = H.acik, iste = {};
  A.oy.forEach(o => { iste[o.id] = kartSec('Maç kartını seç', kar([...MAC_K]).slice(0, 3)); });
  sor(iste, 20, c => { A.oy.forEach(o => { o.k2 = c[o.id]; }); takasRakip(() => kartHedef(sonra)); });
}
function takasRakip(sonra) {
  const A = H.acik, T = A.oy.filter(o => o.k2 === 'takas' && !o.gitti), iste = {};
  T.forEach(o => { iste[o.id] = { baslik: 'Takas: hangi rakipten topçu isteyeceksin?', sec: A.oy.filter(x => x !== o).map(x => ({ v: x.id, t: x.ad })) }; });
  sor(iste, 15, c => {
    const k = {}; T.forEach(o => { const h = oyuncu(c[o.id]); k[h.id] = { baslik: 'Sana takas geliyor! Bir topçunu kilitle', sec: h.kad.map(q => ({ v: q.p, t: adlar(q) })), oto: h.bot ? [...h.kad].sort((a, b) => guct(b) - guct(a))[0].p : null }; });
    sor(k, 18, kil => {
      const al = {}; T.forEach(o => { const h = oyuncu(c[o.id]); al[o.id] = { baslik: h.ad + ' bir topçusunu kilitledi. Hangisini istiyorsun?', sec: h.kad.map(q => ({ v: q.p, t: adlar(q) })) }; });
      sor(al, 20, ist => {
        const ver = {}; T.forEach(o => {
          const h = oyuncu(c[o.id]), x = h.kad.find(q => q.p === ist[o.id]); if (!x) return;
          if (kil[h.id] === x.p) { A.duyuru.push('🔒 ' + o.ad + ' kilitli topçuyu istedi, Takas yandı'); return; }
          ver[o.id] = { baslik: P(x.p)[0] + ' geliyor. Karşılığında kimi veriyorsun?', sec: o.kad.filter(q => P(q.p)[3] === P(x.p)[3]).map(q => ({ v: q.p, t: adlar(q) })) };
        });
        sor(ver, 18, gid => {
          T.forEach(o => { if (!(o.id in gid)) return; const h = oyuncu(c[o.id]), i = h.kad.findIndex(q => q.p === ist[o.id]), j = o.kad.findIndex(q => q.p === gid[o.id]); if (i < 0 || j < 0) return;
            const t = h.kad[i]; h.kad[i] = o.kad[j]; o.kad[j] = t; A.duyuru.push('🔀 ' + o.ad + ' ' + P(t.p)[0] + ' aldı, ' + h.ad + ' ' + P(h.kad[i].p)[0] + ' aldı'); });
          sonra();
        });
      });
    });
  });
}
function kartHedef(sonra) {
  const A = H.acik, iste = {};
  A.oy.forEach(o => {
    if (o.k2 === 'krampon') iste[o.id] = { baslik: 'Altın Krampon kime?', sec: o.kad.map(q => ({ v: q.p, t: adlar(q) })), oto: o.bot ? [...o.kad].sort((a, b) => ((P(b.p)[3] === 'FV') - (P(a.p)[3] === 'FV')) || guct(b) - guct(a))[0].p : null };
    if (o.k2 === 'kiralik') iste[o.id] = { baslik: 'Kiralık: rakibin hangi topçusu? Aynı mevkideki topçunla yer değiştirir.', sec: A.oy.filter(x => x !== o).flatMap(x => x.kad.map(q => ({ v: q.p, t: x.ad + ': ' + adlar(q) }))) };
  });
  sor(iste, 20, c => {
    A.kira = [];
    A.oy.forEach(o => {
      if (o.k2 === 'krampon') { const q = o.kad.find(k => k.p === c[o.id]); if (q) q.ek = 6; }
      if (o.k2 === 'kiralik') A.kira.push({ by: o.id, p: c[o.id] });
      if (o.k2 === 'hemseri') { let iyi = null; o.kad.forEach(q => { q.hem = true; const t = dizilis(o.kad).t; delete q.hem; if (!iyi || t > iyi.t) iyi = { q, t }; }); if (iyi) iyi.q.hem = true; }
    });
    sonra();
  });
}
/* maç günü için kadro kopyaları (kiralık yalnız burada işler) */
function macKadrolari() {
  const A = H.acik, M_ = {}; A.oy.forEach(o => { M_[o.id] = { id: o.id, k2: o.k2, kad: o.kad.slice() }; });
  (A.kira || []).forEach(x => {
    const ben_ = M_[x.by], h = Object.values(M_).find(o => o !== ben_ && o.kad.some(q => q.p === x.p)); if (!h) return;
    const i = h.kad.findIndex(q => q.p === x.p), m = P(x.p)[3], j = ben_.kad.map((q, n) => [q, n]).filter(q => P(q[0].p)[3] === m).sort((a, b) => guct(a[0]) - guct(b[0]))[0]; if (!j) return;
    const t = h.kad[i]; h.kad[i] = j[0]; ben_.kad[j[1]] = t; A.duyuru.push('🔁 ' + oyAd(x.by) + ' maç günü için ' + P(x.p)[0] + ' kiraladı');
  });
  return M_;
}
/* --- ekran --- */
function sorCiz(s, C) {
  const q = s.iste && s.iste[benId], oldu = s.verdi.includes(benId), iz = s.sorNo + '|' + (q ? (oldu ? 1 : 0) : 'x');
  if (C.dataset.sor !== iz) {
    const ayni = C.dataset.sor && C.dataset.sor.split('|')[0] === String(s.sorNo); C.dataset.sor = iz;
    if (ayni && oldu && q && q.tip === 'kart') { C.querySelectorAll('.skart').forEach(x => { x.disabled = true; x.classList.add(x.classList.contains('sec3') ? 'buyu' : 'yan'); }); return sorAlt(s, C); }
    C.textContent = ''; const d = el('div', 'sorp'); C.append(d);
    d.append(el('h2', '', q && !oldu ? q.baslik : 'Diğerleri seçiyor...'), el('div', 'sorsn'));
    if (q && !oldu) {
      const g = el('div', q.tip === 'kart' ? 'skartlar' : 'sorl');
      q.sec.forEach((x, n) => {
        const b = el('button', q.tip === 'kart' ? 'skart' : 'b'); b.type = 'button';
        if (q.tip === 'kart') { const k = KARTLAR[x.v]; b.style.animationDelay = n * .25 + 's'; const ic = el('span', 'kic'), on = el('span', 'on'); ic.style.animationDelay = .7 + n * .3 + 's'; on.append(el('i', '', k[0]), el('b', '', k[1]), el('small', '', k[2])); ic.append(el('span', 'ar', '★'), on); b.append(ic); }
        else b.textContent = x.t;
        b.onclick = () => { if (q.tip === 'kart') { b.classList.add('sec3'); S_.kart(); } else S_.teklif(); g.querySelectorAll('button').forEach(z => { z.disabled = true; }); yolla({ t: 'sec', v: x.v }); };
        g.append(b);
      });
      d.append(g); if (q.tip === 'kart') S_.kart();
    } else if (q) d.append(el('p', 'bilgi', 'Seçimin alındı.'));
  }
  sorAlt(s, C);
}
function sorAlt(s, C) { let p = C.querySelector('.sorsay'); if (!p) { p = el('p', 'bilgi sorsay'); C.firstChild.append(p); } p.textContent = s.verdi.length + ' / ' + Object.keys(s.iste).length + ' kişi seçti'; }
setInterval(() => { const s = S(), d = document.querySelector('.sorsn'); if (s && s.faz === 'sor' && d) d.textContent = Math.max(0, Math.ceil((sure - Date.now()) / 1000)) + ' sn'; }, 200);

/* açık artırma sırasında elindeki kart */
let kartIz = '', tuzakIz = 0;
function kartDugme(s, b) {
  let K = $('gKartim'); if (!K) { K = el('div'); K.id = 'gKartim'; $('gAlt').after(K); kartIz = ''; }
  if (!b || !b.k1 || !s.lot) { K.textContent = ''; kartIz = ''; return; }
  const L = s.lot, k = KARTLAR[b.k1], iz = [b.k1, b.k1d, s.no, s.faz, L.kim.join()].join(); if (iz === kartIz) return; kartIz = iz; K.textContent = '';
  const kur = b.k1d === 'kuruldu', d = el('button', 'kmini' + (kur ? ' acik' : '') + (b.k1d === 'bitti' ? ' bitti' : '')); d.type = 'button';
  d.append(el('i', '', k[0]), el('b', '', b.k1d === 'bitti' ? k[1] + ' kullanıldı' : kur ? k[1] + (b.k1 === 'tuzak' ? ' kuruldu' : ' açık') : b.k1 === 'tuzak' ? 'Tuzak kur' : b.k1 === 'indirim' ? 'İndirimi aç' : 'Sigortan hazır'), el('small', '', k[2]));
  d.disabled = !!b.k1d || s.faz !== 'lot' || b.k1 === 'sigorta' || !L.kim.includes(benId);
  d.onclick = () => {
    if (b.k1 === 'indirim') return yolla({ t: 'oyna' });
    const g = el('div', 'kak'); s.oy.filter(o => o.id !== benId && L.kim.includes(o.id)).forEach(o => { const x = el('button', 'b', '🪤 ' + o.ad); x.type = 'button'; x.onclick = () => yolla({ t: 'oyna', id: o.id }); g.append(x); });
    if (!g.childElementCount) g.append(el('p', 'bilgi', 'Bu futbolcuya teklif verebilecek rakip yok')); d.replaceWith(g);
  };
  K.append(d);
}
function tuzakGoster(s) {
  const t = s.tuzak; if (!t || t.no !== s.no || tuzakIz === s.no) return; tuzakIz = s.no;
  const d = el('div', 'tzk' + (t.at === benId ? ' ben' : ''));
  d.append(el('i', '', '🪤'), el('b', '', t.at === benId ? 'TUZAĞA DÜŞTÜN' : oyAd(t.at) + ' tuzağa düştü'), el('span', '', t.at === benId ? M(t.x) + ' fazladan ödedin, ' + oyAd(t.by) + ' kasasına gitti' : M(t.x) + ' ' + oyAd(t.by) + ' kasasına'));
  document.body.append(d); S_.kotu(); if (navigator.vibrate && t.at === benId) navigator.vibrate([80, 50, 120]); setTimeout(() => d.remove(), 2800);
}
(function () {
  const c = document.createElement('style'); c.textContent = `
.sorp{display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;padding:12px 4px;width:100%;min-height:calc(100dvh - 60px);justify-content:center}
.sorsn{font-weight:800;font-size:1.3rem;opacity:.75}
.sorl{display:grid;gap:8px;width:min(440px,100%)}
.skartlar{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;width:min(520px,100%);perspective:900px}
.skart{border:0;background:none;padding:0;height:min(270px,58dvh);cursor:pointer;transform-style:preserve-3d;overflow:visible;outline-offset:6px;border-radius:16px;animation:kgel .5s cubic-bezier(.2,1.3,.4,1) backwards;font:inherit}
.skart .kic{display:block;position:relative;height:100%;transform-style:preserve-3d;animation:kdon .6s ease both}
.skart .ar,.skart .on{position:absolute;inset:0;border-radius:16px;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;box-shadow:0 8px 20px rgba(10,30,50,.28)}
.skart .ar{background:repeating-linear-gradient(45deg,#134c6e 0 12px,#17597f 12px 24px);color:#ffd43f;font-size:44px;border:3px solid #ffd43f;transform:rotateY(180deg)}
.skart .on{background:#fffdf7;color:#123044;padding:8px 6px;border:3px solid #6fd3c1}
.skart i{font-style:normal;font-size:38px;line-height:1}.skart b{font-size:1rem;line-height:1.1}.skart small{font-size:.72rem;line-height:1.25}
.skart.sec3 .on{border-color:#ffd43f;background:#fff3c4;box-shadow:0 0 34px #ffd43f}
.skart.buyu{animation:kbuyu .6s ease forwards}.skart.yan{animation:kyan .7s ease forwards}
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
@media (prefers-reduced-motion:reduce){.skart,.skart .kic,.tzk.ben{animation:none}}`;
  document.head.append(c);
})();
