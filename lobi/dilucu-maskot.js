/* Dilimin Ucunda maskotları: yalnız uygulamada (?hayvan=). İki yarışanın hayvanı fotoğrafın iki yanında durur, bilince sevinir, kaçırınca üzülür. */
(function () {
'use strict';
var H = ['ayi', 'boga', 'kopek', 'kedi', 'tilki', 'baykus', 'dinozor', 'maymun'], ben = new URLSearchParams(location.search).get('hayvan'); if (H.indexOf(ben) < 0 || typeof rMatch !== 'function') return;
['lobi/three.min.js', 'lobi/maskot.js', 'lobi/sesler.js'].forEach(function (u) { if (window.THREE && /three/.test(u)) return; var s = document.createElement('script'); s.src = u; s.async = false; document.head.appendChild(s); });
var st = document.createElement('style'); st.textContent = '.dmas{position:fixed;bottom:0;width:min(23vw,300px);height:min(23vw,300px);pointer-events:none;z-index:4;filter:drop-shadow(0 12px 14px rgba(0,0,0,.35));transition:transform .3s cubic-bezier(.3,1.7,.5,1),opacity .3s}.dmas .bv-maskot{width:100%;height:100%}.dmas.l{left:max(0px,calc(50vw - 640px))}.dmas.r{right:max(0px,calc(50vw - 640px))}.dmas.sus{opacity:.55;transform:scale(.88) translateY(14px)}@media(max-width:1000px){.dmas{display:none}}'; document.head.appendChild(st);
var m = null, k = [], son = '', gon = false;
Net.onUpdate(function () { if (Net.connected() && !gon) { gon = true; setTimeout(function () { Net.setMine({ hy: ben }); }, 60); } });
function hay(id, n) { if (id === (local ? 'loc_me' : Net.me && Net.me())) return ben; var p = !local && Net.players().find(function (q) { return q.peer === id; }); if (p && H.indexOf(p.mine && p.mine.hy) >= 0) return p.mine.hy; var h = 0, s = String(id); for (var i = 0; i < s.length; i++) h = h * 31 + s.charCodeAt(i) >>> 0; var x = H[(h + n) % 6]; return x === ben ? H[(h + n + 1) % 6] : x; }
function gizle() { k.forEach(function (e) { e.style.display = 'none'; }); }
var asil = rMatch; rMatch = function () {
  asil(); var c = curMatch(); if (!c || !window.BVMaskot || !window.THREE || innerWidth <= 1000) return; if (!m) { m = BVMaskot({ boy: 280 }); if (!m) return; k = ['l', 'r'].map(function (y) { var d = document.createElement('div'); d.className = 'dmas ' + y; document.body.appendChild(d); return d; }); }
  [c.a, c.b].forEach(function (e, i) { var en_ = V.ents[e], id = en_ && en_.ids[0] || 'b' + i, cv = m.koy('t' + i, hay(id, i)); if (cv.parentNode !== k[i]) k[i].replaceChildren(cv); k[i].style.display = ''; k[i].classList.toggle('sus', c.fmt !== 'kap' && c.ph === 'q' && c.turn !== i); });
  var iz = c.id + '/' + c.qn + '/' + c.ph; if (iz === son) return; son = iz;
  if (c.ph === 'rev' && c.rev) { if (c.rev.s === null) { m.tepki('t0', 'uzul'); m.tepki('t1', 'sasir'); } else { m.tepki('t' + c.rev.s, 'sevin'); m.tepki('t' + (1 - c.rev.s), 'uzul'); try { BVSes.cal(hay((V.ents[c.rev.s ? c.b : c.a].ids || [])[0], c.rev.s), .3); } catch (e) {} } }
  else if (c.ph === 'intro') { m.tepki('t0', 'selam'); m.tepki('t1', 'selam'); }
  else if (c.ph === 'end') { if (c.win === 0 || c.win === 1) { m.tepki('t' + c.win, 'dans', 6000); m.tepki('t' + (1 - c.win), 'uzul'); } }
};
setInterval(function () { if (k.length && (typeof curScr === 'undefined' || curScr !== 'match')) gizle(); }, 400);
})();
