/* Yönetici modu: yalnız açan cihazda çalışır, ağa hiçbir şey göndermez. */
(function(){
  'use strict';
  var OZET = '2ed2211c3e027106b9e1ef3973ccab6c4d10ada73931a4c12cf930fb8ac653f2';
  var oku = function(){ try { return localStorage.getItem('bv_admin') === OZET; } catch (e) { return false; } };
  var yaz = function(v){ try { v ? localStorage.setItem('bv_admin', v) : localStorage.removeItem('bv_admin'); } catch (e) {} };
  async function ozet(s){ var b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return Array.from(new Uint8Array(b), function(x){ return x.toString(16).padStart(2, '0'); }).join(''); }
  async function giris(){
    if (oku()) { if (confirm('Yönetici modu kapatılsın mı?')) { yaz(''); location.reload(); } return; }
    var s = prompt('Yönetici şifresi'); if (!s) return;
    var h = await ozet(s.trim()); if (h !== OZET) return alert('Şifre yanlış');
    yaz(h); location.reload();
  }
  var el = function(t, css, yazi){ var e = document.createElement(t); if (css) e.style.cssText = css; if (yazi != null) e.textContent = yazi; return e; };
  var DUG = 'border:0;border-radius:99px;cursor:pointer;font:800 13px system-ui;padding:9px 13px;background:#ffd766;color:#3a2c00';

  /* oyuna göre hile satırları; oyun içi kapalı kapsamdakiler window.BVHileler ile verilir */
  function satirlar(){
    var L = [], sayfa = location.pathname.split('/').pop().replace('.html', '');
    var dene = function(f){ try { var r = f(); if (r) L = L.concat(r); } catch (e) {} };
    (window.BVHileler || []).forEach(dene);
    if (sayfa === 'vampir') dene(function(){ return H && H.roles && Object.keys(H.roles).map(function(id){ return ((H.players[id] || {}).name || id) + ': ' + H.roles[id]; }); });
    if (sayfa === 'imposter-yeni') dene(function(){ if (!H || !H.word) return; var ad = {}; Net.players().forEach(function(p){ ad[p.peer] = p.name; }); return ['Kelime: ' + H.word, 'İmposter: ' + H.imposters.map(function(i){ return ad[i] || i; }).join(', ')]; });
    if (sayfa === 'kodadi') dene(function(){ if (!H || !H.roles) return; var g = {}; H.roles.forEach(function(r, i){ if (!H.revealed || !H.revealed[i]) (g[r] = g[r] || []).push(H.words[i]); }); return Object.keys(g).map(function(r){ return r + ': ' + g[r].join(', '); }); });
    return L;
  }
  function oyunPaneli(){
    if (window.top !== window && /[?&]test=1/.test(location.search)) return;   /* test odasında kalabalık etmesin */
    var d = el('button', 'position:fixed;right:4px;bottom:4px;width:22px;height:22px;border-radius:50%;border:0;padding:0;background:rgba(127,127,127,.28);z-index:2147483600;cursor:pointer');
    var k = el('div', 'position:fixed;right:8px;bottom:32px;max-width:min(320px,88vw);max-height:55vh;overflow:auto;display:none;padding:12px 14px;border-radius:16px;background:rgba(12,30,44,.94);color:#fff;font:700 13px/1.45 system-ui;white-space:pre-wrap;z-index:2147483600');
    d.setAttribute('aria-label', 'Yönetici paneli');
    var son = '', t = 0, ciz = function(){ var s = satirlar().join('\n') || 'Bu oyunda şu an gösterilecek bir şey yok (bazıları yalnız oda kurana görünür).'; if (s !== son) k.textContent = son = s; };
    var ac = function(){ var a = k.style.display === 'none'; k.style.display = a ? 'block' : 'none'; clearInterval(t); if (a) { ciz(); t = setInterval(ciz, 500); } };
    d.onclick = ac;
    addEventListener('keydown', function(e){ if (e.shiftKey && e.code === 'KeyH' && !/input|textarea/i.test(e.target.tagName)) ac(); });
    document.body.append(k, d);
  }
  function anaPanel(){
    var k = el('div', 'position:fixed;left:8px;bottom:84px;z-index:2147482000;display:flex;gap:6px');
    var a = el('button', DUG, 'Test odası'), b = el('button', DUG, 'Yönetici: kapat');
    a.onclick = function(){ location.href = 'test.html'; }; b.onclick = giris; k.append(a, b); document.body.appendChild(k);
  }
  window.BVAdmin = { acik: oku, giris: giris };
  function basla(){
    var ana = /(^|\/)(index\.html)?$/.test(location.pathname);
    if (ana) {
      var n = 0, z = 0;
      document.addEventListener('click', function(e){
        if (!e.target.closest('.logo,.marka,header h1,header b,header > a')) return;
        e.preventDefault(); clearTimeout(z); z = setTimeout(function(){ n = 0; }, 1500); if (++n >= 5) { n = 0; giris(); }
      }, true);
      if (location.hash === '#yonetici') giris();
      if (oku()) anaPanel();
    } else if (oku() && !/test\.html$/.test(location.pathname)) oyunPaneli();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
