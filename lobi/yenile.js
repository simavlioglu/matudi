/* YENİLE: lobide ve menülerde, bulunduğun ekranı tazeler. Oyun oynanırken görünmez. Odadaysan yine aynı odaya döner. */
(function () {
'use strict';
var d = document, emin = 0;
var st = d.createElement('style');
st.textContent = '#yenileDg{position:fixed;right:12px;top:calc(64% + 62px);z-index:2147483000;display:flex;align-items:center;gap:8px;height:48px;padding:0 15px;border:3px solid #2a1840;border-radius:99px;background:#fffaf0;color:#2a1840;font:800 14px "Baloo 2",Nunito,sans-serif;cursor:pointer;box-shadow:0 5px 0 #2a1840,0 10px 22px rgba(0,0,0,.25);transition:transform .15s,background .2s}' +
  '#yenileDg svg{width:22px;height:22px;transition:transform .45s cubic-bezier(.3,1.5,.5,1)}#yenileDg:hover{transform:translateY(-2px);background:#ffe27a}#yenileDg:hover svg{transform:rotate(180deg)}#yenileDg:active{transform:translateY(3px);box-shadow:0 2px 0 #2a1840}#yenileDg.don svg{animation:ye-don .6s linear infinite}#yenileDg.emin{background:#ffb4a8}#yenileDg[hidden]{display:none}@keyframes ye-don{to{transform:rotate(360deg)}}';
d.head.appendChild(st);
var b = d.createElement('button'); b.type = 'button'; b.id = 'yenileDg'; b.setAttribute('aria-label', 'Bu ekranı yenile');
b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-7"/></svg><span>Yenile</span>';
d.body.appendChild(b);
var yazi = b.lastChild, cerceve = function () { return d.getElementById('cerceve'); };
/* oyun açıkken: yalnız oyunun kendi menüsündeyken görünür */
function menude() {
  try {
    var w = cerceve().contentWindow, x = w.document;
    if (w.PK && w.PK.ST) return w.PK.ST.faz === 'menu';
    if (w.SK && x.body.dataset.faz) return x.body.dataset.faz === 'lobi';
    var m = x.querySelector('#eMenu'); if (m) return m.classList.contains('on');
    return false;
  } catch (e) { return false; }
}
setInterval(function () { b.hidden = !!d.querySelector('.bvm-ortu') || (d.body.classList.contains('oyunda') && !menude()); }, 300);
function birak() { emin = 0; b.classList.remove('emin'); yazi.textContent = 'Yenile'; }
b.addEventListener('click', function () {
  var U = window.BVUygulama, oyunda = d.body.classList.contains('oyunda');
  if (U && U.bagli && U.host && U.uye && U.uye.size > 1 && !oyunda && Date.now() - emin > 4000) { emin = Date.now(); b.classList.add('emin'); yazi.textContent = 'Oda kapanır, bir daha bas'; setTimeout(function () { if (emin) birak(); }, 4000); return; }
  birak(); b.classList.add('don');
  if (oyunda) { try { cerceve().contentWindow.location.reload(); } catch (e) { } setTimeout(function () { b.classList.remove('don'); }, 1500); return; }
  try { if (U && U.bagli && !U.host && U.kod) sessionStorage.setItem('bv_katil', U.kod); } catch (e) { }
  setTimeout(function () { location.reload(); }, 250);
});
})();

/* OYUNU GÜNCELLE: lobide, Arkadaşlar düğmesinin yanında sabit */
(function () {
'use strict';
var d = document, hazir = false, mesgul = false;
var st = d.createElement('style');
st.textContent = '#guncelDg{position:fixed;z-index:15;display:flex;align-items:center;gap:8px;padding:0 16px;border:3px solid #2a1840;border-radius:99px;background:#fffaf0;color:#2a1840;font:800 15px "Baloo 2",Nunito,sans-serif;white-space:nowrap;cursor:pointer;box-shadow:0 5px 0 #2a1840}#guncelDg:hover{background:#ffe27a}#guncelDg.hazir{background:#8ff0b0}#guncelDg[hidden]{display:none}';
d.head.appendChild(st);
var b = d.createElement('button'); b.type = 'button'; b.id = 'guncelDg'; b.textContent = '⬇ Oyunu güncelle'; b.hidden = true; d.body.appendChild(b);
function yaz(t) { b.textContent = t; }
setInterval(function () {
  var a = [].filter.call(d.querySelectorAll('.ark-ac'), function (x) { return x.getClientRects().length; })[0];
  b.hidden = !a || d.body.classList.contains('oyunda') || !!d.querySelector('.bvm-ortu');
  if (b.hidden) return; var r = a.getBoundingClientRect(); b.style.left = (r.right + 10) + 'px'; b.style.top = r.top + 'px'; b.style.height = r.height + 'px';
}, 300);
b.addEventListener('click', function () {
  var k = window.bvKabuk; if (!k) { yaz('Yalnız uygulamada çalışır'); setTimeout(function () { yaz('⬇ Oyunu güncelle'); }, 2500); return; }
  if (hazir) { k.yukle(); return; } if (mesgul) return; mesgul = true; yaz('Denetleniyor…');
  var son = function (t) { mesgul = false; yaz(t); if (!hazir) setTimeout(function () { yaz('⬇ Oyunu güncelle'); }, 3000); };
  k.denetle().then(function (s) { hazir = s === 'hazir'; b.classList.toggle('hazir', hazir); son(hazir ? 'Yeni sürümü yükle' : s === 'guncel' ? 'Güncel ✓' : 'Denetlenemedi'); }, function () { son('Denetlenemedi'); });
});
})();
