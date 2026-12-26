/* Takas gecesi: kadrolar dengeli dağıtılır, aynı mevkideki topçular pazarlıkla değişilir. */
'use strict';
const TAKAS_HAK = 3, TAKAS_SURE = 90000;
function takasBasla(){
  const A = H.acik, al = new Set(), n = A.oy.length, hv = HAVUZ.find(h => h[0] === cfg.havuz)[3];
  YUVA.forEach(m => {
    const bos = i => P(i)[3] === m && !alty(P(i)) && !al.has(i);
    let L = OYUNCULAR.map((p, i) => i).filter(i => bos(i) && !kult(P(i)) && hv(P(i)) && P(i)[6] >= TABAN());
    if (L.length < n) L = OYUNCULAR.map((p, i) => i).filter(i => bos(i) && hv(P(i)));
    if (L.length < n) L = OYUNCULAR.map((p, i) => i).filter(bos);
    /* güçleri birbirine yakın bir dilimden herkese birer tane: adil başlangıç, fark kimyada */
    const eski = new Set(SON().slice(0, 3).flat()), taze = ligSec(L, n).filter(i => !eski.has(i)); L = taze.length >= n + 4 ? taze : ligSec(L, n);
    L.sort((a, b) => P(b)[6] - P(a)[6]);
    const g = Math.min(L.length, n + 4), bas = rnd(L.length - g + 1);
    kar(L.slice(bas, bas + g)).slice(0, n).forEach((p, i) => { al.add(p); ekle(A.oy[i], { p, f: 0 }); gorulduYaz([p]); });
  });
  A.oy.forEach(o => { o.para = 0; }); A.mod = 'takas'; A.faz = 'takas'; A.lot = null;
  A.tk = { no: 0, teklif: [], hazir: A.oy.filter(o => o.bot).map(o => o.id), hak: {}, son: '' };
  A.oy.forEach(o => { A.tk.hak[o.id] = TAKAS_HAK; });
  clearTimeout(H.tkBot); H.tkBot = setTimeout(takasBot, 9000);
  gec(TAKAS_SURE, takasBitir);
}
function takasBitir(){ const A = H.acik; if (A.faz !== 'takas') return; clearTimeout(H.tkBot); A.tk = null; A.faz = 'tanitim'; kapanis(); }
/* takas olursa iki kadronun yeni hali; olmazsa null */
function takasDene(a, b, ver, al){
  const i = a.kad.findIndex(k => k.p === ver), j = b.kad.findIndex(k => k.p === al); if (i < 0 || j < 0 || mv_(a.kad[i]) !== mv_(b.kad[j])) return null;
  const x = a.kad.slice(), y = b.kad.slice(); x[i] = b.kad[j]; y[j] = a.kad[i]; return [x, y];
}
function takasYap(a, b, ver, al){
  const A = H.acik, T = A.tk, r = takasDene(a, b, ver, al); if (!r || !T.hak[a.id] || !T.hak[b.id]) return false;
  a.kad = r[0]; b.kad = r[1]; T.hak[a.id]--; T.hak[b.id]--;
  T.teklif = T.teklif.filter(t => ![t.ver, t.al].some(p => p === ver || p === al) && T.hak[t.kim] && T.hak[t.kime]);
  T.son = a.ad + ' ⇄ ' + b.ad + ': ' + kitle(P(ver)[0]) + ' ↔ ' + kitle(P(al)[0]); return true;
}
function takasIslem(o, a){
  const A = H.acik, T = A.tk; if (A.faz !== 'takas' || !T) return;
  if (a.t === 'tkhazir') { if (!T.hazir.includes(o.id)) T.hazir.push(o.id); }
  else if (a.t === 'tkteklif') {
    const b = A.oy.find(x => x.id === a.kime), ver = Number(a.ver), al = Number(a.al); if (!b || b === o || !T.hak[o.id] || !T.hak[b.id]) return;
    const r = takasDene(o, b, ver, al); if (!r) return;
    if (b.bot) { if (kPuan(r[1]) >= kPuan(b.kad)) takasYap(o, b, ver, al); else T.son = b.ad + ' teklifi geri çevirdi'; }
    else { T.teklif = T.teklif.filter(t => t.kim !== o.id); T.teklif.push({ n: ++T.no, kim: o.id, kime: b.id, ver, al }); }
  } else if (a.t === 'tkyanit') {
    const t = T.teklif.find(x => x.n === a.n && x.kime === o.id); if (!t) return; const k = A.oy.find(x => x.id === t.kim);
    T.teklif = T.teklif.filter(x => x !== t); if (a.e && k) takasYap(k, o, t.ver, t.al); else if (k) T.son = o.ad + ' teklifi geri çevirdi';
  }
  if (A.oy.filter(x => !x.bot && !x.gitti).every(x => T.hazir.includes(x.id))) return gec(600, takasBitir);
  yayin();
}
/* botlar ara sıra kârlı takas yapar; insana teklif olarak gönderir */
function takasBot(){
  const A = H && H.acik; if (!A || A.faz !== 'takas') return; const T = A.tk;
  for (const o of kar(A.oy.filter(x => x.bot && T.hak[x.id]))) {
    let en = null;
    A.oy.forEach(b => { if (b === o || !T.hak[b.id]) return; o.kad.forEach(k => b.kad.forEach(q => { const r = takasDene(o, b, k.p, q.p); if (!r) return; const k1 = kPuan(r[0]) - kPuan(o.kad), k2 = kPuan(r[1]) - kPuan(b.kad); if (k1 > 0 && (b.bot ? k2 >= 0 : k2 >= -2) && (!en || k1 > en.k1)) en = { b, ver: k.p, al: q.p, k1 }; })); });
    if (!en) continue;
    if (en.b.bot) takasYap(o, en.b, en.ver, en.al);
    else if (!T.teklif.some(t => t.kime === en.b.id)) T.teklif.push({ n: ++T.no, kim: o.id, kime: en.b.id, ver: en.ver, al: en.al });
    else continue;
    yayin(); break;
  }
  H.tkBot = setTimeout(takasBot, 11000 + rnd(8000));
}
let tkSec = null, tkRakip = null, tkIz = '';
function takasCiz(s, C){
  const T = s.tk, b = s.oy.find(o => o.id === benId); if (!T) return;
  const rakip = s.oy.filter(o => o.id !== benId); if (!rakip.some(o => o.id === tkRakip)) tkRakip = rakip[0] && rakip[0].id;
  const iz = JSON.stringify([T.teklif, T.son, T.hazir, T.hak, s.oy.map(o => o.kad.map(k => k.p)), tkSec, tkRakip, benId]); if (iz === tkIz && C.querySelector('.tks')) return; tkIz = iz;
  const eski = C.scrollTop; C.textContent = '';
  const k = el('div', 'tks'); k.append(el('h2', '', 'Takas gecesi'), el('div', 'sorsn'), el('p', 'tknot', b ? 'Önce kendi topçuna, sonra aynı mevkideki rakip topçuya dokun. Kalan takas hakkın: ' + T.hak[benId] : 'İzliyorsun'));
  if (T.son) k.append(el('p', 'tkson', T.son));
  const ad = i => P(i)[0] + ' ' + P(i)[6];
  T.teklif.filter(t => t.kime === benId).forEach(t => { const d = el('div', 'tktek'), e = el('button', 'b tk', 'Kabul et'), h = el('button', 'b pas', 'Reddet'); e.type = h.type = 'button'; e.onclick = () => yolla({ t: 'tkyanit', n: t.n, e: 1 }); h.onclick = () => yolla({ t: 'tkyanit', n: t.n, e: 0 }); d.append(el('span', '', oyAd(t.kim) + ': ' + ad(t.ver) + ' verir, ' + ad(t.al) + ' ister'), e, h); k.append(d); });
  const liste = (o, benim) => { const g = el('div', 'tkkad'); g.append(el('h3', '', (benim ? 'Sen' : o.ad) + ' · ' + kPuan(o.kad) + ' puan · kimya ' + kimya(o.kad)));
    const y = dizilis(o.kad).Y, secK = b && b.kad.find(q => q.p === tkSec);
    y.forEach(q => { if (!q) return; const p = P(q.p), d = el('button', 'tkt' + (benim && q.p === tkSec ? ' sec' : '')); d.type = 'button'; d.append(el('i', '', MKISA[mv_(q)]), el('b', '', p[0]), el('small', '', p[5]), el('em', '', p[6]));
      d.disabled = !b || !T.hak[benId] || (!benim && (!secK || mv_(secK) !== mv_(q) || !T.hak[o.id]));
      d.onclick = () => { if (benim) { tkSec = tkSec === q.p ? null : q.p; S_.kart(); takasCiz(S(), C); } else { const ver = tkSec; tkSec = null; S_.teklif(); yolla({ t: 'tkteklif', kime: o.id, ver, al: q.p }); } };
      g.append(d); });
    return g; };
  const sek = el('div', 'tksek'); rakip.forEach(o => { const d = el('button', o.id === tkRakip ? 'on' : '', o.ad); d.type = 'button'; d.onclick = () => { tkRakip = o.id; takasCiz(S(), C); }; sek.append(d); });
  const iki = el('div', 'tkiki'), r = rakip.find(o => o.id === tkRakip); if (b) iki.append(liste(b, true)); if (r) iki.append(liste(r, false)); k.append(sek, iki);
  if (b) { const h = el('button', 'b tk', T.hazir.includes(benId) ? 'Diğerleri bekleniyor' : 'Kadrom hazır'); h.type = 'button'; h.disabled = T.hazir.includes(benId); h.onclick = () => { h.disabled = true; yolla({ t: 'tkhazir' }); }; k.append(h); }
  C.append(k); C.scrollTop = eski;
}
