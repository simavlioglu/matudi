/* Ana sayfadaki odadan gelen oyuncuyu oyunun kendi odasına otomatik sokar; ikinci kez oda kurulmaz.
   Adres: oyun.html?oda=KOD&rol=host|katil&ad=AD&kisi=N. Parametre yoksa hiçbir şey yapmaz.
   Oyunun kendi betiğinden sonra, </body> öncesinde yüklenir. */
(function(){
  'use strict';
  var q = new URLSearchParams(location.search), rol = q.get('rol');
  var kod = String(q.get('oda') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  if (kod.length < 3 || (rol !== 'host' && rol !== 'katil')) return;
  var ad = String(q.get('ad') || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 16) || 'Oyuncu';
  var oyun = (location.pathname.split('/').pop() || '').replace(/\.html$/, '').replace(/[^a-z0-9]/gi, '').toLowerCase();
  var HID = 'bv-' + oyun + '-oda-' + kod, host = rol === 'host', bagli = false, hata = 0, basildi = 0, t0 = Date.now();

  /* kapak: menü yanıp sönmesin */
  var k = document.createElement('div'), y = document.createElement('p'), koyu = false;
  try { koyu = localStorage.getItem('bv_tema') === 'koyu' || (!localStorage.getItem('bv_tema') && matchMedia('(prefers-color-scheme:dark)').matches); } catch (e) {}
  k.setAttribute('role', 'status');
  k.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:20px;text-align:center;font:800 19px Nunito,system-ui,sans-serif;' + (koyu ? 'background:#10282a;color:#fdf3c4' : 'background:#fff3b5;color:#123c36');
  var c = document.createElement('div');
  c.style.cssText = 'width:92px;height:92px;border-radius:50%;background:conic-gradient(#ffd43f 0 60deg,#6fd3c1 0 120deg,#ff9c6b 0 180deg,#bfe66e 0 240deg,#ffb3c4 0 300deg,#8ec9f5 0);border:6px solid ' + (koyu ? '#ffd43f' : '#66cdbb');
  if (c.animate) c.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 1200, iterations: Infinity });
  y.style.cssText = 'margin:0;color:inherit'; y.textContent = host ? 'Oyun odaya açılıyor' : 'Oyuna bağlanıyorsun';
  k.append(c, y); document.body.appendChild(k);
  function tamam(){ if (bagli) return; bagli = true; setTimeout(function(){ k.remove(); }, 350); }

  /* ekranda oyunun ürettiği kod değil, ana odanın kodu görünsün */
  function kodDuzelt(id){
    var eski = (String(id).match(/[A-Z0-9]{4,8}$/) || [''])[0]; if (!eski || eski === kod) return;
    var isle = function(){ var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) if (n.data.indexOf(eski) >= 0) n.data = n.data.split(eski).join(kod); };
    var i = setInterval(isle, 400); setTimeout(function(){ clearInterval(i); }, 120000);
  }

  /* hangi kodu üretirse üretsin, oyun ana odanın adresini kullanır */
  function sar(){
    var P0 = window.Peer; if (!P0 || P0.__bvo) return !!P0;
    var P = function(id, opt){
      var ev = typeof id === 'string', p = ev ? new P0(HID, opt) : (id ? new P0(id) : (opt ? new P0(opt) : new P0()));
      p.on('error', function(){ if (!bagli) hata = Date.now(); });
      if (ev) { p.on('open', tamam); kodDuzelt(id); }
      var c0 = p.connect.bind(p);
      p.connect = function(_, o){ var x = c0(HID, o); if (x) x.on('open', tamam); return x; };
      return p;
    };
    P.__bvo = true; P.prototype = P0.prototype; window.Peer = P; return true;
  }
  try {
    if (typeof Net !== 'undefined' && Net && Net.host) {
      var h0 = Net.host; Net.host = function(n){ return h0.call(Net, n || ad, kod); };
      if (Net.inviteLink) Net.inviteLink = function(){ return new URL('index.html?oda=' + kod, location.href).toString(); };
      if (host && Net.codeFromUrl) Net.codeFromUrl = function(){ return ''; };
      if (Net.randomCode) Net.randomCode = function(){ return kod; };
    }
  } catch (e) {}

  /* oyunun kendi menüsünü onun yerine doldurur */
  var gor = function(e){ return e.getClientRects().length > 0 && !e.disabled; };
  function yaz(e, v){
    if (e.value === v) return;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v);
    e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }));
  }
  var KUR = /oda\s*(kur|oluştur|aç)|odayı\s*(kur|aç)/i, KAT = /kat[ıi]l/i;
  function adim(){
    if (bagli) return;
    if (Date.now() - t0 > 40000) { k.remove(); return; }
    sar();
    [].filter.call(document.querySelectorAll('input:not([type]),input[type=text],input[type=search]'), gor).forEach(function(e){
      var s = (e.id + ' ' + e.name + ' ' + e.placeholder + ' ' + (e.getAttribute('aria-label') || '')).toLocaleLowerCase('tr');
      if (/kod|code/.test(s)) { if (!host) yaz(e, kod); } else if (/\bad|isim|nick|name|takma|adın/.test(s)) yaz(e, ad);
    });
    var D = [].filter.call(document.querySelectorAll('button,a.btn,.tab,[role=button]'), gor), yazi = function(e){ return (e.textContent || '').trim(); };
    var gec = Date.now() - basildi, devam = D.filter(function(e){ return /^devam( et)?\W*$/i.test(yazi(e)); })[0];
    if (devam && gec > 400) { basildi = Date.now(); devam.click(); }
    else if (gec > (hata > basildi ? 1300 : 9000)) {
      var b = D.filter(function(e){ return (host ? KUR : KAT).test(yazi(e)); });
      var asil = b.filter(function(e){ return !/tab|show/i.test(e.id + ' ' + e.className); });
      var tam = asil.filter(function(e){ return /^\W*kat[ıi]l\W*$/i.test(yazi(e)); })[0];   /* misafirde "Katıl", "Odaya katıl"dan önce gelir */
      var e = tam || asil[0] || b[0];
      if (e) { hata = 0; basildi = Date.now() - ((host ? asil.length : tam) ? 0 : 8700); e.click(); }
    }
    setTimeout(adim, 200);
  }
  setTimeout(adim, 60);
})();
