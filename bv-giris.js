/* GitHub'daki son sürümde kurulum dosyası varsa (yalnız Windows tarayıcısı, uygulama dışında):
   sayfada indirme bağlantısı görünür, ilk gelişte de tam ekran karşılama açılır. */
(function(){
  var link = document.getElementById('indirExe');
  if (!link || window.bvKabuk || !/Windows/.test(navigator.userAgent)) return;
  var KEY = 'bv_giris';
  // davet, oda ya da sayfa içi bağlantıyla (?oda=, #arkadas) gelenin akışı kesilmez
  var dogrudan = !!(location.search || location.hash), oynadi = false;
  function dokundu(){ oynadi = true; }
  window.addEventListener('pointerdown', dokundu, true);
  window.addEventListener('keydown', dokundu, true);
  function gorduMu(){ try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function gordu(){ try { localStorage.setItem(KEY, '1'); } catch (e) {} }

  fetch('https://api.github.com/repos/simavlioglu/matudi/releases/latest')
    .then(function(r){ return r.ok ? r.json() : null; })
    .then(function(v){
      var d = v && (v.assets || []).filter(function(x){ return /\.exe$/i.test(x.name); })[0];
      window.removeEventListener('pointerdown', dokundu, true);
      window.removeEventListener('keydown', dokundu, true);
      if (!d) return;
      link.href = d.browser_download_url; link.hidden = false; link.style.display = 'inline-flex';
      if (!dogrudan && !oynadi && !gorduMu()) ac(d);
    })
    .catch(function(){});

  function ac(d){
    var halka = '';
    for (var i = 0; i < 8; i++) halka += '<i style="--n:' + i + '"></i>';
    var mb = d.size ? ' · ' + Math.round(d.size / 1048576) + ' MB' : '';
    var el = document.createElement('div');
    el.className = 'giris';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'girisBaslik');
    el.innerHTML =
      '<div class="giris-ic"><div class="giris-yazi">' +
        '<div class="giris-marka">babavance</div>' +
        '<h2 id="girisBaslik">Masa hazır, nereden oturacaksın?</h2>' +
        '<p>Windows uygulamasını indir ya da hiçbir şey kurmadan tarayıcıda oyna.</p>' +
        '<div class="giris-sec">' +
          '<a class="b pri indir" rel="noopener">Uygulamayı indir</a>' +
          '<button class="b devam" type="button">Tarayıcıdan devam et</button>' +
        '</div>' +
        '<p class="giris-not">Windows için' + mb + '</p>' +
      '</div>' +
      '<div class="giris-masa" aria-hidden="true"><div class="halka">' + halka + '</div><div class="tabla-g"></div><img src="bv-logo.png" alt=""></div></div>';
    var indir = el.querySelector('.indir');
    indir.href = d.browser_download_url;

    var arka = [].filter.call(document.body.children, function(x){ return !x.inert && x.tagName !== 'SCRIPT'; });
    var tasma = document.documentElement.style.overflow;
    arka.forEach(function(x){ x.inert = true; });
    document.documentElement.style.overflow = 'hidden';
    document.body.appendChild(el);

    // sayfanın klavye kısayolları karşılama açıkken çalışmasın
    function tus(e){
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); kapat(); }
    }
    function kapat(){
      gordu();
      window.removeEventListener('keydown', tus, true);
      arka.forEach(function(x){ x.inert = false; });
      document.documentElement.style.overflow = tasma;
      el.remove();
    }
    window.addEventListener('keydown', tus, true);
    el.querySelector('.devam').addEventListener('click', kapat);
    indir.addEventListener('click', function(){ setTimeout(kapat, 700); });
    requestAnimationFrame(function(){ el.classList.add('acik'); indir.focus({ preventScroll: true }); });
  }
})();
