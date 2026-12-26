/* Kadro Avı: ortak havuz herkese açık, herkesin bütçesi var, yılan sırasıyla herkes tek tek futbolcu alır.
   Sırası gelen istediği mevkiden alır; üç öneri yıldızlıdır. Süre dolarsa yardımcı hoca seçer. */
'use strict';
{
  const SURE = 40000, MIN = 15, fiyat = g => Math.round((MIN + .8 * Math.pow(Math.max(0, g - 70), 1.6)) / 5) * 5;
  const ADET_ = YUVA.reduce((a, m) => (a[m] = (a[m] || 0) + 1, a), {}), MV = Object.keys(ADET_);
  const eksik_ = (o, m) => ADET_[m] - o.kad.filter(k => P(k.p)[3] === m).length;
  // alınabilir mi: mevki boş, kart boşta ve kalan yerlere en az en ucuzu kadar para kalıyor
  function alir(d, o, x) { if (x.kim || eksik_(o, P(x.p)[3]) <= 0) return false; return fiyat(P(x.p)[6]) + MIN * (6 - o.kad.length) <= d.kasa[o.id]; }
  const deger = (d, o, x) => P(x.p)[6] * 3 - fiyat(P(x.p)[6]) / 5 + 2 * o.kad.reduce((t, k) => t + bag(P(x.p), P(k.p)), 0) + (fiyat(P(x.p)[6]) > d.kasa[o.id] / (7 - o.kad.length) * 1.5 ? -25 : 0);
  const oneri = (d, o) => d.havuz.filter(x => alir(d, o, x)).sort((a, b) => deger(d, o, b) - deger(d, o, a));
  const sirada = d => d.sira[d.i];

  function havuzKur(n) {
    const hv = HAVUZ.find(h => h[0] === cfg.havuz)[3], L = [];
    MV.forEach(m => {
      let T = OYUNCULAR.map((p, i) => i).filter(i => P(i)[3] === m && !alty(P(i))); const k = n * ADET_[m] + 5, H_ = T.filter(i => hv(P(i))); if (H_.length >= k) T = H_;
      T.sort((a, b) => P(b)[6] - P(a)[6]); const u = Math.ceil(T.length / 3), dil = [T.slice(0, u), T.slice(u, 2 * u), T.slice(2 * u)].map(x => kar([...x])), S = [];   // yıldız, orta, ucuz karışık
      for (let j = 0; S.length < k && dil.some(x => x.length); j++) { const p = dil[j % 3].shift(); if (p != null) S.push(p); }
      S.sort((a, b) => P(b)[6] - P(a)[6]).forEach(p => L.push({ p, kim: null }));
    });
    return L;
  }
  function tur() {
    const A = H.acik, d = A.fd; if (A.faz !== 'fut') return; const id = sirada(d);
    if (!id) { gec(1800, () => { H.acik.fd = null; kapanis(); }); return; }
    const o = A.oy.find(x => x.id === id), oto = () => { const c = oneri(d, o)[0] || d.havuz.find(x => !x.kim && eksik_(o, P(x.p)[3]) > 0); if (c) al_(o, c); else { d.i++; tur(); } };
    if (o.bot || o.gitti) { gec(SURE, oto); const no = d.i; setTimeout(() => { if (H && H.acik.faz === 'fut' && H.acik.fd && H.acik.fd.i === no) oto(); }, 900 + rnd(900)); } else gec(SURE, oto);
  }
  function al_(o, x) {
    const d = H.acik.fd; clearTimeout(zaman); x.kim = o.id; d.kasa[o.id] = Math.max(0, d.kasa[o.id] - fiyat(P(x.p)[6])); ekle(o, { p: x.p, f: 0 }); d.son = { kim: o.id, p: x.p }; d.i++; tur();
  }
  window.futSec = (id, p) => { const A = H.acik, d = A.fd; if (A.faz !== 'fut' || !d || sirada(d) !== id) return; const o = A.oy.find(x => x.id === id), x = d.havuz.find(q => q.p === p); if (o && x && alir(d, o, x)) al_(o, x); };
  window.futBasla = () => {
    const A = H.acik, ids = kar(A.oy.map(o => o.id)), sira = []; for (let r = 0; r < 7; r++) sira.push(...(r % 2 ? [...ids].reverse() : ids));
    const havuz = havuzKur(ids.length), g = havuz.map(x => P(x.p)[6]).sort((a, b) => b - a), butce = Math.round(7 * fiyat(g[Math.floor(g.length * .35)]) / 10) * 10;
    A.faz = 'fut'; A.mod = 'fut'; A.lot = null; A.fd = { sira, i: 0, havuz, butce, kasa: {}, son: null }; A.oy.forEach(o => { o.para = 0; A.fd.kasa[o.id] = butce; }); tur();
  };

  let iz = '', sekme = null, sonSira = -1;
  window.futCiz = (s, C) => {
    const d = s.fd; if (!d) return; const o = s.oy.find(x => x.id === benId), kim = sirada(d), benim = kim === benId, ad = id => (s.oy.find(x => x.id === id) || {}).ad || '';
    const yeni = JSON.stringify([d.i, sekme, benId]); if (yeni === iz && C.querySelector('.fdr')) return; iz = yeni; delete C.dataset.sor;
    if (benim && sonSira !== d.i) { sonSira = d.i; S_.iyi(); if (!sekme || eksik_(o, sekme) <= 0) sekme = MV.find(m => eksik_(o, m) > 0); }
    if (!sekme) sekme = 'FV';
    const kay = C.querySelector('.fdkart')?.scrollTop || 0; C.textContent = '';
    const K = el('div', 'fdr'), ust = el('header'), bas = el('div'), para = el('div', 'fdpara');
    bas.append(el('p', 'fdalt', 'KADRO AVI · TUR ' + Math.min(7, Math.floor(d.i / s.oy.length) + 1) + '/7'), el('h2', benim ? 'ben' : '', !kim ? 'Draft bitti!' : benim ? 'Sıra sende!' : ad(kim) + ' seçiyor'));
    para.append(el('small', '', 'Bütçen'), el('b', '', o ? d.kasa[o.id] + ' M€' : '–'));
    ust.append(para, bas, el('div', 'sorsn drsn')); K.append(ust);
    const R = el('div', 'fdsira'); d.sira.slice(d.i, d.i + 8).forEach((id, n) => R.append(el('span', (n ? '' : 'on') + (id === benId ? ' ben' : ''), id === benId ? 'Sen' : ad(id)))); K.append(R);
    if (d.son) K.append(el('p', 'fdson', '✍️ ' + ad(d.son.kim) + ' → ' + P(d.son.p)[0] + ' (' + P(d.son.p)[6] + ') · ' + fiyat(P(d.son.p)[6]) + ' M€'));
    const T = el('div', 'fdsek'); MV.forEach(m => { const e = o ? eksik_(o, m) : 0, b = el('button', (m === sekme ? 'on' : '') + (e ? '' : ' dolu'), MAD[m] + (o ? e ? ' · ' + e : ' ✓' : '')); b.type = 'button'; b.onclick = () => { sekme = m; iz = ''; S_.tik(); futCiz(S(), C); }; T.append(b); }); K.append(T);
    const g = el('div', 'fdkart'), on = benim && o ? oneri(d, o).filter(x => P(x.p)[3] === sekme).slice(0, 3).map(x => x.p) : [];
    d.havuz.filter(x => P(x.p)[3] === sekme).forEach(x => {
      const b = el('button', 'fdk' + (x.kim ? ' gitti' : '') + (on.includes(x.p) ? ' oneri' : '')), kk = el('span', 'fdk-k'), bg = o && !x.kim ? o.kad.reduce((t, k) => t + bag(P(x.p), P(k.p)), 0) : 0; b.type = 'button';
      if (window.sahaKart) kk.append(window.sahaKart(P(x.p), { r: P(x.p)[6], m: P(x.p)[3] })); else kk.textContent = P(x.p)[0];
      b.append(kk, el('b', '', x.kim ? (x.kim === benId ? '✓ Sende' : ad(x.kim)) : fiyat(P(x.p)[6]) + ' M€'), el('em', bg ? 'var' : '', bg ? '🔗 +' + bg : ' '));
      b.disabled = !(benim && o && alir(d, o, x)); if (on.includes(x.p)) b.append(el('i', '', '⭐ Öneri'));
      b.onclick = () => { g.querySelectorAll('button').forEach(q => q.disabled = true); b.classList.add('sec'); S_.kart(); yolla({ t: 'fut', p: x.p }); }; g.append(b);
    });
    const alt = el('div', 'fdgovde'); alt.append(g); K.append(alt);
    if (o && window.hkPanel) { const Tk = hkPanel(o, 'Kadron · puan ' + (o.kad.length ? kPuan(o.kad) : 0), () => el('div'), 'benim fdtakim'); if (!o.kad.length) Tk.querySelector('.hk-guc').hidden = true; alt.append(Tk); }
    C.append(K); g.scrollTop = kay;
  };
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
.fdr{display:flex;flex-direction:column;align-items:center;gap:8px;width:min(1500px,100%);margin:0 auto;padding:14px 16px;box-sizing:border-box;border-radius:14px 44px 14px 44px;background:linear-gradient(160deg,#1b2458f7,#0b1130fa);box-shadow:0 0 0 3px #ffce4f,0 30px 70px #000c;color:#fff}
.fdr header{display:flex;align-items:center;justify-content:space-between;width:100%;gap:12px}.fdr header>div:nth-child(2){flex:1;text-align:center}.fdr h2{margin:0;font:italic 800 clamp(26px,4.6vh,44px)/1.05 var(--m-fb);text-transform:uppercase;text-shadow:0 5px 0 #0008}.fdr h2.ben{color:#ffd43f;animation:fdnabiz 1s ease-in-out infinite}.fdr .fdalt{margin:0;font-weight:900;font-size:13px;letter-spacing:.08em;color:#bfd4ff}
.fdpara{display:flex;flex-direction:column;align-items:center;padding:6px 18px;border-radius:8px 22px 8px 22px;background:linear-gradient(125deg,#1fd6a3,#0a5f66)}.fdpara small{font-weight:900;font-size:11px;text-transform:uppercase}.fdpara b{font:800 24px var(--m-fb)}.fdr .drsn{position:static;min-width:84px;text-align:center;font:800 24px var(--m-fb)}
.fdsira{display:flex;gap:6px;max-width:100%;overflow:hidden}.fdsira span{flex:none;padding:3px 12px;border-radius:99px;background:#ffffff17;font-weight:900;font-size:12px}.fdsira .ben{background:#3b5bdb}.fdsira .on{background:#ffd43f;color:#2b1700;scale:1.08}.fdson{margin:0;font-weight:800;font-size:13px;color:#ffe9a0}
.fdsek{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}.fdsek button{border:0;border-radius:99px;padding:7px 18px;font:italic 800 16px var(--m-fb);text-transform:uppercase;color:#fff;background:#ffffff17;cursor:pointer}.fdsek button.on{background:linear-gradient(125deg,#ffe58a,#f7b32b);color:#2b1700}.fdsek button.dolu{opacity:.5}
.fdkart{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:14px 10px;width:100%;max-height:44vh;overflow:auto;padding:12px 6px 6px;box-sizing:border-box}
.fdk{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;border:0;padding:0;background:none;color:#fff;cursor:pointer;transition:translate .15s,scale .15s}.fdk:disabled{cursor:default}
.fdk-k{position:relative;display:block;width:100%;aspect-ratio:.72}.fdk .fk{display:block;position:relative;width:100%;height:100%;container-type:size}
.fdk>b{font:800 14px var(--m-fb);padding:2px 10px;border-radius:99px;background:#0f8a5c;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fdk>em{min-height:14px;font-style:normal;font-weight:900;font-size:11px;color:#3dffc8}
.fdk>i{position:absolute;top:-10px;font-style:normal;font-weight:900;font-size:10px;padding:2px 8px;border-radius:99px;background:#ffd43f;color:#2b1700;white-space:nowrap}.fdk.oneri .fdk-k{filter:drop-shadow(0 0 10px #ffce4f)}
.fdk:not(:disabled):hover{translate:0 -6px;scale:1.07;filter:drop-shadow(0 0 14px #ffce4f)}.fdk.sec{scale:1.1;filter:drop-shadow(0 0 22px #3dffc8)}.fdk.gitti .fdk-k{filter:grayscale(1) brightness(.45)}.fdk.gitti>b{background:#5d6b86}.fdk:disabled:not(.gitti)>b{background:#2b3a70}
.fdgovde{display:flex;gap:14px;width:100%;align-items:stretch}.fdgovde .fdkart{flex:1;min-width:0;max-height:none;height:min(56vh,560px);align-content:start}
.fdgovde .fdtakim{flex:none;width:clamp(330px,34vw,480px);height:min(56vh,560px);min-height:340px;border:3px solid #ffce4f;box-shadow:0 0 26px #ffce4f55}
@media(max-width:900px){.fdgovde{flex-direction:column}.fdgovde .fdtakim{width:100%;height:380px}}
.fdk-k{width:100%}
.fdtakim .hk-oyuncu{position:absolute;transform:translateX(-50%);padding:0;background:none}
.fdtakim .hk-oyuncu.kartli{width:auto;height:min(22.5cqh,33cqw);aspect-ratio:.72;display:block}
.fdtakim .hk-oyuncu.kartli .hk-forma.fk{display:block;width:100%;height:100%;max-height:none;margin:0;aspect-ratio:auto;container-type:size;filter:drop-shadow(0 6px 5px #000a)}
.fdtakim .hk-ust{display:flex;align-items:center;gap:10px;padding:8px 4px;font-weight:900;font-size:18px}.fdtakim .hk-ad{flex:1}
@keyframes fdnabiz{50%{scale:1.06}}` }));
}
