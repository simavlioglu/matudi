/* Seviye rozeti (salon), Sezon Bileti ekranı ve XP kazanma kartı. Veri lobi/ilerleme.js'te. */
(function (kok) {
  'use strict';
  var doc = kok.document, I = kok.BVIler;
  if (!I) return;
  function h(e, c, y) { var x = doc.createElement(e); if (c) x.className = c; if (y !== undefined && y !== null) x.textContent = y; return x; }
  function ekle(e) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) e.appendChild(arguments[i]); return e; }
  function halka(el, oran) { el.style.setProperty('--oran', Math.round(oran * 360) + 'deg'); }
  function cubuk(oran) { var c = h('span', 'bvs-cubuk'), i = h('i'); i.style.width = Math.min(100, oran * 100) + '%'; c.appendChild(i); return c; }
  function bekleyen() { return I.sezon().duraklar.filter(function (d) { return d.acik && !d.alindi; }); }

  /* ---------- salon rozeti ---------- */
  var rozet = null;
  function rozetYenile() {
    var yer = doc.getElementById('marketYer'); if (!yer) return;
    if (!rozet) {
      rozet = h('button', 'bvs-rozet'); rozet.type = 'button'; rozet.id = 'seviyeDg';
      rozet.addEventListener('click', function () { if (kok.BVMarket) kok.BVMarket.ac('sezon'); rozet.blur(); });
      yer.parentNode.appendChild(rozet);
    }
    var s = I.seviye(), n = bekleyen().length, no = h('span', 'bvs-no'), y = h('span', 'bvs-yazi');
    halka(no, s.xp / s.gerekli); no.appendChild(h('b', '', s.seviye));
    ekle(y, h('strong', '', s.unvan), cubuk(s.xp / s.gerekli), h('small', '', s.xp + ' / ' + s.gerekli + ' XP'));
    rozet.textContent = ''; ekle(rozet, no, y, n ? h('span', 'bvs-adet', '🎁 ' + n) : null);
    hedefKart(s);
    rozet.setAttribute('aria-label', 'Seviye ' + s.seviye + ', ' + s.unvan + ', sezon biletini aç');
  }

  /* ---------- hedef kartı: ne kadar kaldı, kaç maç ---------- */
  var hkart = null, MAC_XP = 65; // bir maçta ortalama kazanılan
  function hedefKart(s) {
    var yer = doc.getElementById('marketYer'); if (!yer) return;
    if (!hkart) {
      hkart = h('button', 'bvs-hedefler'); hkart.type = 'button'; hkart.id = 'hedefDg';
      hkart.addEventListener('click', function () { if (kok.BVMarket) kok.BVMarket.ac('yol'); hkart.blur(); });
      yer.parentNode.appendChild(hkart);
    }
    var kalanXp = s.gerekli - s.xp, mac = Math.max(1, Math.ceil(kalanXp / MAC_XP));
    var liste = [{ e: '⭐', y: 'Seviye ' + (s.seviye + 1) + ' için ' + kalanXp + ' XP', a: 'yaklaşık ' + mac + ' maç · kutu seni bekliyor', o: s.xp / s.gerekli, yakin: mac <= 1 }];
    I.hedefler().forEach(function (x) {
      if (x.id === 'oyna') liste.push({ e: '🎁', y: x.kalan + ' maç daha oyna', a: 'yeni bir eşya kazan', o: x.simdi / x.hedef, yakin: x.kalan <= 1 });
      if (x.id === 'kazan') liste.push({ e: '🏆', y: x.kalan + ' galibiyet daha', a: 'sürpriz kutu açılır', o: x.simdi / x.hedef, yakin: x.kalan <= 1 });
    });
    hkart.textContent = ''; var yakin = false;
    liste.forEach(function (x) { var r = h('span', 'bvs-hsatir' + (x.yakin ? ' yakin' : '')), y = h('span'); if (x.yakin) yakin = true; ekle(y, h('b', '', x.y), cubuk(x.o), h('small', '', x.a)); ekle(r, h('i', '', x.e), y); hkart.appendChild(r); });
    hkart.classList.toggle('yakin', yakin);
    hkart.setAttribute('aria-label', 'Hedeflerin: ' + liste.map(function (x) { return x.y + ', ' + x.a; }).join('. '));
  }

  /* ---------- sezon bileti ekranı (market'in içinde) ---------- */
  function ciz(govde, A) {
    var s = I.seviye(), z = I.sezon(), alinacak = bekleyen();
    var ust = h('section', 'bvs-ust'), no = h('div', 'bvs-no buyuk'); halka(no, s.xp / s.gerekli); ekle(no, h('b', '', s.seviye), h('small', '', 'seviye'));
    var orta = h('div', 'bvs-bilgi');
    ekle(orta, h('h2', '', z.ad), h('p', '', s.unvan + ' · coin bonusu %' + s.bonus + ' · hepsi ücretsiz'));
    var durak = Math.min(z.duraklar.length, Math.floor(z.xp / z.adim));
    ekle(orta, cubuk(durak >= z.duraklar.length ? 1 : (z.xp % z.adim) / z.adim), h('small', '', durak >= z.duraklar.length ? 'Bilet tamamlandı!' : (durak + 1) + '. durak için ' + (z.adim - z.xp % z.adim) + ' XP'));
    var sag = h('div', 'bvs-sag'); ekle(sag, A.sure(z.kalanMs, '', ' kaldı'));
    if (alinacak.length > 1) { var hepsi = h('button', 'bvm-btn altin', 'Hepsini al (' + alinacak.length + ')'); hepsi.type = 'button'; hepsi.addEventListener('click', function () { alinacak.forEach(function (d) { var r = I.sezonAl(d.no); if (r && r.tur === 'urun') A.odul({ tur: 'urun', urun: r.urun, nadir: r.urun.nadir }, z.ad); }); A.ses('coin'); A.yenile(); }); sag.appendChild(hepsi); }
    ekle(ust, no, orta, sag);

    var yol = h('ol', 'bvs-yol'), simdiki = null;
    z.duraklar.forEach(function (d) {
      var hazir = d.acik && !d.alindi, nadir = d.urun ? d.urun.nadir : d.kutu === 'buyuk' ? 'efsane' : d.tur === 'kutu' ? 'nadir' : 'siradan';
      var li = h('li', (d.acik ? 'acik ' : '') + (d.alindi ? 'alindi ' : '') + (d.urun ? 'ozel ' : '') + 'n-' + nadir);
      var k = h('button', 'bvs-kart' + (hazir ? ' hazir' : '')); k.type = 'button'; k.dataset.id = 'durak' + d.no; k.disabled = !hazir;
      var res = d.urun ? A.tuval(d.urun.id, 140, 124) : h('span', 'bvs-resim ' + d.tur + (d.kutu === 'buyuk' ? ' buyukkutu' : ''));
      var ad = d.urun ? d.urun.ad : d.tur === 'kutu' ? (d.kutu === 'buyuk' ? 'Büyük kutu' : 'Sürpriz kutu') : d.coin + ' coin';
      var serit = d.urun ? (nadir === 'efsane' ? 'EFSANE' : 'NADİR') : d.kutu === 'buyuk' ? 'BÜYÜK' : null; ekle(k, serit ? h('u', '', serit) : null, res, h('b', '', ad), h('small', '', d.alindi ? '✓ Alındı' : hazir ? 'Al' : '🔒 ' + d.no * z.adim + ' XP'));
      k.addEventListener('click', function () {
        var r = I.sezonAl(d.no); if (!r) return;
        if (r.tur === 'kutu') { A.yenile(); A.kutu(); return; }
        A.odul(r.tur === 'urun' ? { tur: 'urun', urun: r.urun, nadir: r.urun.nadir } : { tur: 'coin', coin: r.coin, nadir: 'siradan' }, z.ad + ' · ' + d.no + '. durak'); A.yenile();
      });
      ekle(li, k, h('em', '', d.no)); yol.appendChild(li);
      if (!simdiki && !d.alindi) simdiki = li;
    });
    yol.addEventListener('wheel', function (e) { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { yol.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });

    var alt = h('section', 'bvs-alt');
    [['🎮', 'Oyun bitir', '+40 ile 65 XP'], ['🏆', 'Kazan', '+35 XP'], ['🌞', 'Günün ilk galibiyeti', '+100 XP'], ['📅', 'Günlük seri', '+50 XP']].forEach(function (x) { var d = h('div'); ekle(d, h('span', '', x[0]), h('small', '', x[1]), h('b', '', x[2])); alt.appendChild(d); });
    /* sıradaki unvan ve kilitli eşya: oynamaya sebep */
    var u = I.UNVAN.filter(function (x) { return x[0] > s.seviye; })[0];
    var kl = Object.keys(I.KILIT).filter(function (id) { return I.KILIT[id] > s.seviye && !I.sahipMi(id); }).sort(function (a, b) { return I.KILIT[a] - I.KILIT[b]; })[0];
    var hedef = h('p', 'bvs-hedef', [u ? 'Seviye ' + u[0] + ': “' + u[1] + '” unvanı' : null, kl ? 'Seviye ' + I.KILIT[kl] + ': ' + I.urun(kl).ad + ' markette açılır' : null].filter(Boolean).join('  ·  '));
    /* büyük ödüller vitrini: hedef görünür olsun */
    var vit = h('div', 'bvs-buyukler');
    z.duraklar.filter(function (d) { return d.urun; }).forEach(function (d) {
      var nd = d.urun.nadir, b = h('button', 'bvs-buyuk n-' + nd + (d.alindi ? ' alindi' : '')); b.type = 'button';
      var y = h('span'); ekle(y, h('u', '', nd === 'efsane' ? 'EFSANE' : 'NADİR'), h('b', '', d.urun.ad), h('small', '', d.alindi ? '✓ Senin' : d.acik ? 'Hazır, al!' : d.no + '. durak · ' + (d.no * z.adim - z.xp) + ' XP kaldı'));
      ekle(b, A.tuval(d.urun.id, 74, 66), y); b.addEventListener('click', function () { var li = yol.children[d.no - 1]; if (li) yol.scrollTo({ left: li.offsetLeft - yol.clientWidth / 2 + 90, behavior: 'smooth' }); }); vit.appendChild(b);
    });
    ekle(govde, ust, vit, yol, alt, hedef);
    if (simdiki) requestAnimationFrame(function () { yol.scrollLeft = simdiki.offsetLeft - yol.clientWidth / 2 + 80; });
  }

  /* ---------- oyundan dönünce: kazandığın XP ---------- */
  var birikim = null, kart = null, zaman = 0;
  function goster() {
    clearTimeout(zaman);
    if (!birikim) return;
    if (doc.body.classList.contains('oyunda') || doc.body.classList.contains('yukle') || doc.querySelector('.bvm-ortu')) { zaman = setTimeout(goster, 700); return; }
    var b = birikim; birikim = null;
    if (kart) kart.remove();
    var once = I.seviyeHesap(b.once), s = I.seviye(), atladi = s.seviye > once;
    kart = h('div', 'bvs-kazanc' + (atladi ? ' atladi' : '')); kart.setAttribute('role', 'status');
    var no = h('span', 'bvs-no'), y = h('div'), c = cubuk(atladi ? 0 : (b.once - I.esikXp(once)) / I.gerekXp(once));
    var rb = h('b', '', s.seviye); no.appendChild(rb); halka(no, s.xp / s.gerekli);
    var baslik = h('strong', '', ''), bas = (atladi ? 'Seviye ' + s.seviye + '! ' : '');
    ekle(y, baslik, c, h('small', '', b.neden.length ? b.neden.join(' · ') : (s.gerekli - s.xp) + ' XP sonra seviye ' + (s.seviye + 1)));
    var og = I.hedefler().filter(function (x) { return x.id === 'oyna'; })[0]; if (og) y.appendChild(h('small', '', '🎁 ' + og.kalan + ' maç daha oyna, yeni eşya senin'));
    var n = bekleyen().length; if (n) y.appendChild(h('em', '', '🎁 Sezon biletinde ' + n + ' ödül seni bekliyor'));
    ekle(kart, no, y); doc.body.appendChild(kart);
    /* sayı yukarı sayar, yıldızlar çubuğa uçar */
    var t0 = performance.now(); (function say() { var u = Math.min(1, (performance.now() - t0) / 1100); baslik.textContent = bas + '+' + Math.round(b.miktar * u) + ' XP'; if (u < 1) requestAnimationFrame(say); })();
    var hedefR = c.getBoundingClientRect(); for (var i = 0; i < 12; i++) (function (i) { var z = h('span', 'bvs-yildiz', '★'); z.style.left = (kok.innerWidth / 2 + (Math.random() - .5) * 520) + 'px'; z.style.top = (kok.innerHeight * (.25 + Math.random() * .3)) + 'px'; doc.body.appendChild(z); setTimeout(function () { z.style.left = (hedefR.left + hedefR.width * (i / 12)) + 'px'; z.style.top = (hedefR.top - 12) + 'px'; z.style.scale = '.4'; }, 60 + i * 55); setTimeout(function () { z.remove(); }, 1000 + i * 55); })(i);
    if (kok.BVMarket && kok.BVMarket.ses) kok.BVMarket.ses(atladi ? 'cin-nadir' : 'coin');
    var k = kart; setTimeout(function () { c.firstChild.style.width = (s.xp / s.gerekli * 100) + '%'; }, 350);
    setTimeout(function () { k.classList.add('git'); setTimeout(function () { k.remove(); }, 500); }, 5200);
  }
  I.olay(function (e) {
    if (e.tur === 'xp') {
      if (!birikim) birikim = { once: e.once, miktar: 0, neden: [] };
      birikim.miktar += e.miktar; birikim.neden = birikim.neden.concat(e.neden || []);
      clearTimeout(zaman); zaman = setTimeout(goster, 900);
    }
    rozetYenile();
  });
  kok.BVSeviye = { ciz: ciz, yenile: rozetYenile };
  rozetYenile();
})(window);
