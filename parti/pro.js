/* Parti Kupası gösterisi: mod kartları, raunt kartı, büyük 3-2-1, canlar, liderlik ve eleme efektleri. arayuz.js'ten sonra yüklenir. */
(function () {
'use strict';
const PK = window.PK, UI = PK.UI, doc = document; if (!UI) return;
const el = (t, c, x, p) => { const e = doc.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (p) p.appendChild(e); return e; };
const ust = () => doc.getElementById('ust') || doc.body;
function gecici(e, ms) { setTimeout(() => e.remove(), ms); return e; }
const perde = tur => gecici(el('div', 'pro-perde ' + tur, null, doc.body), 900);
function konfeti(n) { const R = ['#ff6b57', '#ffd23f', '#3fd6a8', '#5ab4ff', '#ff8ac2', '#b99bff'], k = gecici(el('div', 'pro-konfeti', null, doc.body), 1900); for (let i = 0; i < n; i++) { const p = el('i', '', null, k); p.style.cssText = 'left:' + (Math.random() * 100) + '%;background:' + R[i % 6] + ';animation-delay:' + (Math.random() * .25).toFixed(2) + 's;--dx:' + ((Math.random() - .5) * 220).toFixed(0) + 'px;--d:' + (1 + Math.random() * .7).toFixed(2) + 's'; } }
const BILGI = { ...Object.fromEntries(Object.entries(PK.rotalar).map(([k,m])=>[k,[m[3],m[4],k==='ekip'?'3 puan / galibiyet':'','YENİ']])), atari:['🕹️','4 tur','uzay finali','YENİ'],zirve:['🎟️','5 tur','en iyi dört','YENİ'], yedi: ['🎲', '7 tur', '~15 dk', 'ÖNERİLEN'], oyla: ['🗳️', '7 tur', 'siz seçersiniz', ''], tek: ['🎯', '1 oyun', '~2 dk', ''], hizli: ['⚡', '3 tur', '~6 dk', 'YENİ'], eleme: ['💀', '5 tur', '~10 dk', 'YENİ'], maraton: ['🏆', '12 tur', '~25 dk', 'YENİ'] };
function modlar() { doc.querySelectorAll('.mod').forEach(b => { const x = BILGI[b.dataset.m]; if (!x || b.querySelector('.pro-ik')) return; const i = el('i', 'pro-ik', x[0]); b.prepend(i); const c = el('small', 'pro-cip', null, b); el('u', '', x[1], c); el('u', '', x[2], c); if (x[3]) el('em', '', x[3], b); }); }
const eskiFaz = UI.faz; UI.faz = (S, yeni) => {
  eskiFaz(S, yeni);
  if (S.faz === 'menu') modlar();
  if (S.faz === 'oyun' && yeni !== false) {
    const m = PK.OYUN[S.oyun], anahtar = S.oyun + ':' + S.tur + ':' + (S.rno || 1) + ':' + S.tohum; if (UI.proSon === anahtar) return; UI.proSon = anahtar;
    const k = el('div', 'pro-tur', null, doc.body); k.style.setProperty('--r', m.renk); el('small', '', S.son && S.top > 1 ? 'SON OYUN · PUANLAR İKİ KAT' : S.top > 1 ? 'TUR ' + (S.tur + 1) + ' / ' + S.top : PK.turSay(S.oyun) > 1 ? 'RAUNT ' + (S.rno || 1) + ' / ' + PK.turSay(S.oyun) : 'HAZIR OL', k); el('b', '', m.ad, k); el('span', '', m.alt || '', k); gecici(k, 2900);
  }
};
const eskiSay = UI.say; UI.say = t => {
  if (typeof t === 'number' || /^[123]$/.test(t)) { const e = gecici(el('div', 'pro-say s' + t, null, ust()), 950); el('i', '', null, e); el('b', '', t, e); return; }
  if (t === 'BAŞLA!') { gecici(el('div', 'pro-say basla', null, ust()), 1100).appendChild(el('b', '', 'BAŞLA!')); perde('ak'); konfeti(60); return; }
  if (t === 'BİTTİ!') { perde('altin'); konfeti(90); }
  eskiSay(t);
};
const eskiEle = UI.elendi; UI.elendi = (i, s) => { eskiEle(i, s); if (i === PK.ben()) { perde('kirmizi'); const e = gecici(el('div', 'pro-dev kotu', 'ELENDİN', ust()), 1800); e.setAttribute('role', 'status'); } };
/* sıralamada birinciliği kapınca / kaybedince */
let lider = false, sonDuyuru = 0;
setInterval(() => {
  const benL = !!doc.querySelector('.liste .op.ben.lider'), now = performance.now();
  if (benL !== lider) { lider = benL; if (benL && now - sonDuyuru > 6000 && PK.ST && PK.ST.faz === 'oyun') { sonDuyuru = now; gecici(el('div', 'pro-dev iyi', '👑 LİDER SENSİN!', ust()), 1700); perde('altin'); PK.ses('sec'); } }
  /* Islak Parkur • kişisel ilerleme */
  const O = PK.dunya && PK.dunya(); let c = doc.getElementById('proCan'); const b = O && O.mod.id === 'parkur' && PK.ST.faz === 'oyun' && O.oy[O.ben];
  if (!b || O.mod.har.hud) { if (c) c.remove(); return; }
  if (!c) { c = el('div', '', null, doc.body); c.id = 'proCan'; el('b', '', '', c); el('span', '', '', c); }
  const y = 'Sınırsız dönüş', r = 'GEÇİT ' + (b.cp || 0) + ' / ' + (O.mod.mods.length - 1);
  if (c.firstChild.textContent !== r) c.firstChild.textContent = r; if (c.lastChild.textContent !== y) { c.lastChild.textContent = y; c.classList.remove('vur'); void c.offsetWidth; c.classList.add('vur'); }
}, 200);
if (PK.ST && PK.ST.faz === 'menu') modlar();
})();
