/* Babavance ortak oyun kontrolleri: telefonda kayan joystick + yay dizilimli büyük tuşlar, bilgisayarda kısayol çubuğu.
   Kullanım (oyunun kendi betiğinden, bir kez):
     const K = BVKontrol({
       joy: (x, y, aktif) => {},            // -1..1, y yukarı pozitif; bırakınca (0,0,false). Yoksa joystick çizilmez.
       joyYatay: false,                      // true: sadece sağ/sol gereken oyunlar
       tuslar: [ { ad:'Şut', renk:'ana', bas(){}, birak(){} }, ... ],   // ilk tuş köşedeki büyük tuş; en fazla 5. renk: ana | iki | (boş)
       kisayol: [ ['WASD','Koş'], ['Boşluk','Şut'] ],                   // sadece bilgisayarda görünür, H ile gizlenir
       yatay: true                           // telefonu yan çevirme önerisi göster
     });
     K.goster(true|false)   // menü açıkken false
     K.bekle(i, 0..1)       // i. tuşun bekleme süresi halkası, 1 = hazır
     K.ad(i, 'Yeni ad')     // tuş yazısını değiştir
   Renkler bv-tema.css'ten gelir. Boy ve solak düzen oyuncu tarafından seçilir (bv_kontrol). */
(function(){
  'use strict';
  var CSS = '.bvk{position:fixed;inset:0;z-index:60;pointer-events:none;font-family:var(--m-f,Nunito),system-ui,sans-serif;--o:1;user-select:none;-webkit-user-select:none}' +
  '.bvk[hidden]{display:none}.bvk *{box-sizing:border-box}' +
  '.bvk-alan{position:absolute;left:0;bottom:0;width:50%;height:62%;pointer-events:auto;touch-action:none}' +
  '.bvk-joy{position:absolute;width:calc(128px*var(--o));height:calc(128px*var(--o));margin:calc(-64px*var(--o)) 0 0 calc(-64px*var(--o));border-radius:50%;background:rgba(255,255,255,.2);border:4px solid rgba(255,255,255,.62);opacity:.6;transition:opacity .2s;pointer-events:none}' +
  '.bvk-joy.on{opacity:1}.bvk-joy i{position:absolute;left:50%;top:50%;width:46%;height:46%;margin:-23% 0 0 -23%;border-radius:50%;background:var(--m-tab,#ffd43f);box-shadow:0 4px 0 var(--m-tedge,#d1a51b)}' +
  '.bvk-t{position:absolute;border:0;border-radius:50%;pointer-events:auto;touch-action:none;display:grid;place-items:center;text-align:center;font:800 14px/1.05 var(--m-f,Nunito),system-ui,sans-serif;background:rgba(255,255,255,.93);color:#123c36;box-shadow:0 5px 0 rgba(8,30,28,.42);padding:4px;transition:transform .07s,box-shadow .07s;-webkit-tap-highlight-color:transparent}' +
  '.bvk-t.ana{background:var(--m-sec,#ff9c6b);color:var(--m-secink,#471a05);box-shadow:0 6px 0 var(--m-secd,#c9653a);font-size:17px}' +
  '.bvk-t.iki{background:var(--m-tab,#ffd43f);color:var(--m-tink,#3a2c00);box-shadow:0 5px 0 var(--m-tedge,#d1a51b)}' +
  '.bvk-t::after{content:"";position:absolute;inset:-11px;border-radius:50%}.bvk.duzen .bvk-t{outline:3px dashed #fff;outline-offset:4px}.bvk.duzen::before{content:"";position:absolute;inset:0;background:rgba(8,30,28,.55);pointer-events:auto}.bvk-t.on{transform:translateY(4px) scale(.96);box-shadow:none}' +
  '.bvk-t u{position:absolute;inset:-6px;border-radius:50%;text-decoration:none;pointer-events:none;background:conic-gradient(transparent calc(var(--b,1)*360deg),rgba(8,30,28,.55) 0);opacity:calc((1 - var(--b,1))*9999);-webkit-mask:radial-gradient(circle,#000 99%,transparent);mask:radial-gradient(circle,#000 99%,transparent)}' +
  '.bvk-k{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);display:flex;align-items:center;gap:6px 16px;flex-wrap:wrap;justify-content:center;width:max-content;max-width:min(94vw,1100px);background:var(--m-box,#1b3e40);color:var(--m-ink,#fdf3c4);border-radius:26px;padding:9px 18px;font-weight:800;font-size:14px;pointer-events:auto;transition:opacity .25s,transform .25s}' +
  '.bvk-k span{display:inline-flex;align-items:center;gap:7px;white-space:nowrap}' +
  '.bvk-k kbd{font:800 13px/1 var(--m-f,Nunito),system-ui,sans-serif;background:var(--m-field,#25504f);color:var(--m-ink,#fdf3c4);border-radius:9px;padding:6px 9px 7px;box-shadow:0 3px 0 var(--m-edge,#2c5b5c);min-width:28px;text-align:center}' +
  '.bvk-k button{border:0;background:none;color:inherit;font:inherit;text-decoration:underline;cursor:pointer;min-height:28px}' +
  '.bvk-k.az>span{display:none}' +
  '.bvk-a{position:absolute;left:50%;bottom:calc(6px + env(safe-area-inset-bottom));transform:translateX(-50%);height:34px;border:0;border-radius:99px;padding:0 14px;background:rgba(8,30,28,.55);color:#fff;font:800 13px var(--m-f,Nunito),system-ui,sans-serif;pointer-events:auto}' +
  '.bvk-p{z-index:3;max-height:calc(100dvh - 70px);overflow-y:auto;position:absolute;left:50%;bottom:calc(50px + env(safe-area-inset-bottom));transform:translateX(-50%);background:var(--m-box,#1b3e40);color:var(--m-ink,#fdf3c4);border-radius:26px;padding:14px;pointer-events:auto;display:grid;gap:10px;width:min(300px,90vw);font-weight:800;font-size:15px}' +
  '.bvk-p[hidden]{display:none}.bvk-p div{display:flex;gap:6px}.bvk-p button{flex:1;min-height:44px;border:0;border-radius:99px;background:var(--m-field,#25504f);color:inherit;font:inherit}.bvk-p button[aria-pressed=true]{background:var(--m-pri,#6fd3c1);color:var(--m-prink,#082925)}' +
  '.bvk-y{border:0;pointer-events:auto;position:absolute;left:50%;top:32%;transform:translateX(-50%);background:var(--m-tab,#ffd43f);color:var(--m-tink,#3a2c00);border-radius:99px;padding:12px 20px;font-weight:800;font-size:15px;white-space:nowrap;transition:opacity .4s}';
  var AYAR = { boy: 1, sol: false };
  try { var a0 = JSON.parse(localStorage.getItem('bv_kontrol') || '{}'); AYAR.boy = [.85, 1, 1.2, 1.4].indexOf(a0.boy) >= 0 ? a0.boy : 1; AYAR.sol = !!a0.sol; } catch (e) {}
  var kaydet = function(){ try { localStorage.setItem('bv_kontrol', JSON.stringify(AYAR)); } catch (e) {} };
  var dokunmatik = window.matchMedia && matchMedia('(pointer:coarse)').matches;

  window.BVKontrol = function(o){
    if (!document.getElementById('bvk-css')) { var st = document.createElement('style'); st.id = 'bvk-css'; st.textContent = CSS; document.head.appendChild(st); }
    var kok = document.createElement('div'), T = [], joyEl, topuz, duzen = false, gorunur = true, mob = null, mer = null, jid = null;
    kok.className = 'bvk'; document.body.appendChild(kok);
    var el = function(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

    /* --- joystick: parmağın değdiği yerde belirir --- */
    function joyKur(){
      var alan = el('div', 'bvk-alan'); joyEl = el('div', 'bvk-joy'); topuz = el('i'); joyEl.appendChild(topuz); kok.append(alan, joyEl);
      var R = function(){ return 50 * AYAR.boy; };
      function ver(e){
        var dx = e.clientX - mer.x, dy = e.clientY - mer.y, d = Math.hypot(dx, dy), r = R();
        if (d > r * 1.25) { mer.x += dx * (1 - r * 1.25 / d); mer.y += dy * (1 - r * 1.25 / d); yer(); dx = e.clientX - mer.x; dy = e.clientY - mer.y; d = Math.hypot(dx, dy); }
        var k = Math.min(1, d / r), n = k < .1 ? 0 : (k - .1) / .9, ux = d ? dx / d : 0, uy = d ? dy / d : 0;
        topuz.style.transform = 'translate(' + ux * k * r + 'px,' + (o.joyYatay ? 0 : uy * k * r) + 'px)';
        o.joy(ux * n, o.joyYatay ? 0 : -uy * n, true);
      }
      function yer(){ joyEl.style.left = mer.x + 'px'; joyEl.style.top = mer.y + 'px'; }
      alan.addEventListener('pointerdown', function(e){ if (jid !== null || duzen) return; e.preventDefault(); jid = e.pointerId; try { alan.setPointerCapture(jid); } catch (x) {} mer = { x: e.clientX, y: e.clientY }; yer(); joyEl.classList.add('on'); ver(e); });
      alan.addEventListener('pointermove', function(e){ if (e.pointerId === jid && !duzen) ver(e); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function(t){ alan.addEventListener(t, function(e){ if (e.pointerId === jid) joyBirak(); }); });
    }
    function joyBirak(){ if (jid === null) return; jid = null; topuz.style.transform = ''; joyEl.classList.remove('on'); o.joy(0, 0, false); joyDur(); }
    function joyDur(){ if (!joyEl || jid !== null) return; var p = 84 * AYAR.boy; joyEl.style.left = (AYAR.sol ? innerWidth - p : p) + 'px'; joyEl.style.top = (innerHeight - p - (innerHeight > innerWidth ? 52 : 14)) + 'px'; }

    /* --- tuşlar: başparmağın çevresinde yay --- */
    function tusKur(){
      (o.tuslar || []).slice(0, 5).forEach(function(t, i){
        var b = el('button', 'bvk-t ' + (t.renk || (i === 0 ? 'ana' : ''))), s = el('span', '', t.ad), h = el('u'); b.type = 'button'; b.append(h, s); kok.appendChild(b);
        var k = { el: b, ad: s, no: i, basili: false, kaydir: !t.surukle, bas: function(e){ if (k.basili) return; k.basili = true; b.classList.add('on'); if (navigator.vibrate) navigator.vibrate(8); if (t.bas) t.bas(e); }, birak: function(){ if (!k.basili) return; k.basili = false; b.classList.remove('on'); if (t.birak) t.birak(); } }, parmak = {}; T.push(k);
        b.addEventListener('pointerdown', function(e){ e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (x) {} if (duzen) { parmak[e.pointerId] = 'tasi'; return; } if (k.basili) return; parmak[e.pointerId] = k; k.bas(e); });
        b.addEventListener('pointermove', function(e){
          var aktif = parmak[e.pointerId];
          if (aktif === 'tasi') { konum[i] = [e.clientX / innerWidth, e.clientY / innerHeight]; diz(); return; }
          if (!aktif) return; if (t.surukle) { t.surukle(e); return; }
          // başparmak yandaki tuşa kayarsa o tuş basılır
          var y = T.filter(function(q){ if (q === aktif || !q.kaydir) return false; var c = q.el.getBoundingClientRect(); return Math.hypot(e.clientX - c.left - c.width / 2, e.clientY - c.top - c.height / 2) < c.width * .46; })[0];
          if (y && !y.basili) { aktif.birak(); parmak[e.pointerId] = y; y.bas(e); }
        });
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function(n){ b.addEventListener(n, function(e){ var q = parmak[e.pointerId]; delete parmak[e.pointerId]; if (q === 'tasi') konumYaz(); else if (q) q.birak(); }); });
        b.addEventListener('contextmenu', function(e){ e.preventDefault(); });
      });
    }
    /* oyuncunun kendi yerleşimi: oyun ve yön başına saklanır */
    var konum = {}, yon = '';
    function konumAd(){ return 'bv_tus_' + (location.pathname.split('/').pop() || '').replace(/\.html$/, '') + (innerHeight > innerWidth ? '_dik' : '_yan'); }
    function konumOku(){ var a = konumAd(); if (a === yon) return; yon = a; konum = {}; try { var v = JSON.parse(localStorage.getItem(a) || '{}'); for (var i in v) if (Array.isArray(v[i]) && isFinite(v[i][0]) && isFinite(v[i][1])) konum[i] = [Math.max(.03, Math.min(.97, v[i][0])), Math.max(.05, Math.min(.97, v[i][1]))]; } catch (e) {} }
    function konumYaz(){ try { localStorage.setItem(konumAd(), JSON.stringify(konum)); } catch (e) {} }
    function diz(){
      if (!mob) return; konumOku(); var B = AYAR.boy, yer = AYAR.sol ? 'left' : 'right', kars = AYAR.sol ? 'right' : 'left';
      kok.style.setProperty('--o', B); var al = kok.querySelector('.bvk-alan'); if (al) { al.style[yer] = 'auto'; al.style[kars] = 0; }
      var kucuk = Math.min(innerWidth, innerHeight), ana = Math.min(112, kucuk * .29) * B, kuc = Math.min(80, kucuk * .205) * B, cx = 20 + ana / 2, dik = innerHeight > innerWidth, cy = (dik ? 58 : 26) + ana / 2, r = ana / 2 + kuc / 2 + 12, n = T.length - 1;
      T.forEach(function(k, i){
        var s = i ? kuc : ana, x = cx, y = cy, oz = konum[i];
        if (i) { var ac = n === 1 ? 45 : -4 + (i - 1) * (98 / Math.max(1, Math.min(n, 3) - 1)), rr = r; if (i > 3) { ac = (dik ? 66 : 24) + (i - 4) * 48; rr = r + kuc + 10; } if (n === 2) ac = i === 1 ? 8 : 78; var a = ac * Math.PI / 180; x = cx + Math.cos(a) * rr; y = cy + Math.sin(a) * rr; }
        if (oz) { k.el.style.cssText += ';width:' + s + 'px;height:' + s + 'px;right:auto;left:' + (oz[0] * innerWidth - s / 2) + 'px;bottom:auto;top:' + (oz[1] * innerHeight - s / 2) + 'px;font-size:' + (i ? 14.5 : 18) * B + 'px'; return; }
        k.el.style.cssText += ';top:auto;' + ';width:' + s + 'px;height:' + s + 'px;' + kars + ':auto;' + yer + ':' + (x - s / 2) + 'px;bottom:calc(' + (y - s / 2) + 'px + env(safe-area-inset-bottom));font-size:' + (i ? 14.5 : 18) * B + 'px';
      });
      joyDur();
    }
    function ayarKur(){
      var b = el('button', 'bvk-a', 'Tuşlar'), p = el('div', 'bvk-p'); b.type = 'button'; p.hidden = true; kok.append(p, b);
      var ciz = function(){
        p.textContent = ''; var r1 = el('div'), r2 = el('div');
        [[.85, 'Küçük'], [1, 'Orta'], [1.2, 'Büyük'], [1.4, 'Dev']].forEach(function(v){ var x = el('button', '', v[1]); x.type = 'button'; x.setAttribute('aria-pressed', AYAR.boy === v[0]); x.onclick = function(){ AYAR.boy = v[0]; kaydet(); ciz(); diz(); }; r1.appendChild(x); });
        [[false, 'Sağ elim'], [true, 'Sol elim']].forEach(function(v){ var x = el('button', '', v[1]); x.type = 'button'; x.setAttribute('aria-pressed', AYAR.sol === v[0]); x.onclick = function(){ AYAR.sol = v[0]; kaydet(); ciz(); diz(); }; r2.appendChild(x); });
        var r3 = el('div'), t1 = el('button', '', 'Yerlerini değiştir'), t2 = el('button', '', 'Sıfırla'); t1.type = t2.type = 'button';
        t1.onclick = function(){ duzen = true; kok.classList.add('duzen'); p.hidden = true; b.textContent = 'Tamam'; };
        t2.onclick = function(){ konum = {}; konumYaz(); diz(); }; r3.append(t1, t2);
        p.append(el('span', '', 'Tuş boyu'), r1, el('span', '', 'Tuşlar hangi elde?'), r2, el('span', '', 'Tuşların yeri'), r3);
        if (window.parent !== window) { var r4 = el('div'), y = el('button', '', 'Ekranı yan çevir'); y.type = 'button'; y.onclick = function(){ p.hidden = true; parent.postMessage({ type: 'bv_yatay' }, '*'); }; r4.append(y); p.append(r4); }
      };
      ciz(); b.addEventListener('click', function(){ if (duzen) { duzen = false; kok.classList.remove('duzen'); b.textContent = 'Tuşlar'; return; } p.hidden = !p.hidden; });
    }
    function mobKur(){
      if (mob) return; mob = true; var k = kok.querySelector('.bvk-k'); if (k) k.remove();
      if (o.joy) joyKur(); tusKur(); if (o.joy || (o.tuslar || []).length) ayarKur(); diz();
      if (o.yatay && innerHeight > innerWidth) { var y = el('button', 'bvk-y', 'Yan çevirince daha rahat. Çevir'); y.type = 'button'; y.onclick = function(){ y.remove(); if (window.parent !== window) parent.postMessage({ type: 'bv_yatay' }, '*'); }; kok.appendChild(y); setTimeout(function(){ y.style.opacity = 0; setTimeout(function(){ y.remove(); }, 500); }, 7000); }
    }
    function webKur(){
      if (!o.kisayol || !o.kisayol.length) return; var k = el('div', 'bvk-k'), az = false;
      try { az = localStorage.getItem('bv_kisayol') === '0'; } catch (e) {}
      o.kisayol.forEach(function(v){ var s = el('span'); String(v[0]).split('|').forEach(function(t){ s.appendChild(el('kbd', '', t)); }); s.appendChild(document.createTextNode(v[1])); k.appendChild(s); });
      var b = el('button', '', ''); b.type = 'button'; k.appendChild(b); kok.appendChild(k);
      var ciz = function(){ k.classList.toggle('az', az); b.textContent = az ? 'Kısayollar (H)' : 'Gizle (H)'; };
      var dg = function(){ az = !az; try { localStorage.setItem('bv_kisayol', az ? '0' : '1'); } catch (e) {} ciz(); };
      b.onclick = function(){ dg(); b.blur(); }; ciz();
      addEventListener('keydown', function(e){ if (e.code === 'KeyH' && !e.repeat && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName) && k.isConnected) dg(); });
    }
    if (dokunmatik) mobKur(); else { webKur(); addEventListener('touchstart', mobKur, { once: true, passive: true }); }
    addEventListener('resize', diz); addEventListener('blur', birak); document.addEventListener('visibilitychange', function(){ if (document.hidden) birak(); });
    function birak(){ joyBirak(); T.forEach(function(k){ k.birak(); }); }
    return {
      goster: function(v){ if (gorunur === !!v) return; gorunur = !!v; kok.hidden = !gorunur; if (!gorunur) birak(); else diz(); },
      bekle: function(i, v){ if (T[i]) T[i].el.style.setProperty('--b', Math.max(0, Math.min(1, v))); },
      ad: function(i, s){ if (T[i] && T[i].ad.textContent !== s) T[i].ad.textContent = s; },
      mobil: function(){ return !!mob; }
    };
  };
})();
