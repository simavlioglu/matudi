/* Tek oda: odayı ana site kurar. Oyunların kendi "Oda Kur / Katıl" kutuları burada saklanır.
   Odadayken (?rol=) oda kodu ve davet kartları da gizlenir. Eski davet linkiyle (başka parametre) açılırsa dokunmaz. */
(function(){
  'use strict';
  var q = new URLSearchParams(location.search), rol = q.get('rol');
  var oda = rol === 'host' || rol === 'katil';
  var uygTek = window.parent !== window && q.has('ad'); /* uygulamada tek başına */
  if (!oda && !uygTek && location.search.length > 1) return;
  var kod = String(q.get('oda') || '').toUpperCase(), ad = q.get('ad') || '';
  var KUR = /oda\s*(kur|oluştur)|odayı\s*(kur|aç)|arkadaşlarla oyna/i, KAT = /odaya\s*kat[ıi]l|^\W*kat[ıi]l\W*$/i;
  var st = document.createElement('style');
  st.textContent = '.bv-yok{display:none!important}.bv-ark{display:block;width:100%;flex:1 0 100%;box-sizing:border-box;margin:10px 0;min-height:52px;border:0!important;border-radius:99px!important;cursor:pointer;opacity:1!important;background:var(--m-tab,#ffd766)!important;color:var(--m-tink,#3a2c00)!important;font:800 16px var(--m-f,system-ui)!important;box-shadow:0 4px 0 var(--m-tedge,#dfae35)!important}';
  document.head.appendChild(st);
  var yazi = function(e){ return (e.textContent || '').trim(); };
  var gizle = function(e){ if (e && !e.classList.contains('bv-yok')) e.classList.add('bv-yok'); };
  var acik = function(e){ return !e.closest('.bv-yok'); };
  function arkadas(){
    if (window.parent !== window) window.parent.postMessage({ type: 'bv_oda' }, '*');
    else location.href = 'index.html#arkadas';
  }
  function dugme(){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'bv-ark'; b.textContent = 'Arkadaşlarla oyna';
    b.addEventListener('click', function(ev){ ev.preventDefault(); ev.stopPropagation(); arkadas(); });
    return b;
  }
  function tek(){
    document.querySelectorAll('#btnOnline,#btnFriends,#btn-friends').forEach(function(e){ if (e.dataset.bvt) return; e.dataset.bvt = 1; e.addEventListener('click', function(ev){ ev.preventDefault(); ev.stopImmediatePropagation(); arkadas(); }, true); });
    var bul = [].filter.call(document.querySelectorAll('button,a.btn,.tab,[role=button],[role=tab]'), function(e){
      return !e.classList.contains('bv-ark') && !e.classList.contains('bv-yok') && (KUR.test(yazi(e)) || KAT.test(yazi(e)));
    });
    bul.forEach(function(e){
      var kutu = e.closest('.card,.panel,.box,section') || e.parentNode;
      if (e.id === 'btnOnline' || e.id === 'btnFriends' || e.id === 'btn-friends') return;
      if (!document.querySelector('.bv-ark')) {
        var yer = e, cs = getComputedStyle(e.parentNode); if (/flex/.test(cs.display) && !/column/.test(cs.flexDirection) && e.parentNode !== kutu) yer = e.parentNode;
        yer.parentNode.insertBefore(dugme(), yer);
      }
      gizle(e);
    });
    [].forEach.call(document.querySelectorAll('input'), function(i){
      if (/(oda|room).*(kod|code)|^(kod|code)|(kod|code)(u|inp|input)?$/i.test((i.placeholder || '') + ' ' + i.id) && /kod|code/i.test(i.placeholder + i.id)) gizle(i);
    });
    if (document.querySelector('.bv-yok,.bv-ark'))
      [].forEach.call(document.querySelectorAll('p,div,.hint,.sub,.muted'), function(p){
      if (p.children.length === 0 && /kodu arkadaş|oda kur|kodunu gir|yeni bir oda|odayı kur/i.test(yazi(p))) gizle(p);
    });
    var sayfa = location.pathname.split('/').pop().replace('.html', '');
    if (/^(imposter-yeni|ciz|bomba3d)$/.test(sayfa) && !document.querySelector('.bv-bot')) {
      var ark = document.querySelector('.bv-ark'), asil = [].filter.call(document.querySelectorAll('button'), function(e){ return /^\W*oda kur\W*$/i.test(yazi(e)); })[0];
      if (ark && asil) {
        var bb = dugme(), yeni = bb.cloneNode(true); yeni.className = 'bv-ark bv-bot'; yeni.textContent = 'Botlarla dene';
        yeni.addEventListener('click', function(){
          var i = ark.parentNode.querySelector('input'); if (i && !i.value) { i.value = 'Oyuncu'; i.dispatchEvent(new Event('input', { bubbles: true })); }
          solo = 1; asil.click();
        });
        ark.after(yeni);
      }
    }
    /* kutuda tek başına oynanacak bir şey kalmadıysa ad alanı ve açıklaması da gider */
    var a = document.querySelector('.bv-ark'); if (!a) return;
    var k = a.closest('.card,.panel,.box,section'); if (!k) return;
    var baska = [].some.call(k.querySelectorAll('button,select,[role=button]'), function(e){ return e !== a && acik(e); });
    if (!baska) [].forEach.call(k.querySelectorAll('input,label,p'), gizle);
    /* içinde yalnızca gizli şeyler kalan kutular */
    [].forEach.call(document.querySelectorAll('.card,.panel,.box'), function(c){
      if (c.querySelector('.bv-yok') && !c.querySelector('.bv-ark') && ![].some.call(c.querySelectorAll('button,input,select,textarea,canvas,img'), acik)) gizle(c);
    });
  }
  function kart(el){
    var k = el;
    while (k.parentNode && k.parentNode !== document.body) {
      var u = k.parentNode, t = yazi(u);
      if (t.length > 190 || (ad && t.indexOf(ad) >= 0) || u.querySelector('select,textarea,canvas') || [].some.call(u.querySelectorAll('button'), function(b){ return /başlat|ayarla/i.test(yazi(b)); })) break;
      k = u;
    }
    gizle(k);
  }
  function odada(){
    [].forEach.call(document.querySelectorAll('button'), function(b){ if (/davet|kodu kopyala|linki kopyala/i.test(yazi(b)) && !b.classList.contains('bv-yok')) gizle(b); });
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT), n, L = [];
    while ((n = w.nextNode())) if (kod && !n.closest('.bv-yok') && yazi(n).replace(/\s+/g, '') === kod) L.push(n);
    L.forEach(kart);
  }
  var bekle = 0, solo = 0;
  function sakla(){   /* botla denemede oda kodu kartı gereksiz */
    [].forEach.call(document.querySelectorAll('body *'), function(e){ if (!e.children.length && /^oda kodu$/i.test(yazi(e)) && acik(e)) gizle(e.parentNode); });
  }
  function calis(){ bekle = 0; if (oda) odada(); else { tek(); if (solo) sakla(); } }
  function basla(){ calis(); new MutationObserver(function(){ if (!bekle) bekle = setTimeout(calis, 120); }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
