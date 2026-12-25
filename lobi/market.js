/* BV market arayüzü: market düğmesi, vitrin + deneme, ilerleme yolu, profil, kutu açılışı.
   Gerekenler: ilerleme.js, aksesuar.js, market.css (lobi.js gerekmez). three/GLTFLoader yoksa kendisi yükler.
   BVMarket.ayarla({...}) | .dugme(el) | .ac('vitrin'|'yol'|'profil') | .kapat() | .kutuGoster() | .odulGoster(odul) | .ses(id) */
(function (kok) {
  'use strict';
  var I = kok.BVIler, doc = document;
  var betik = doc.currentScript ? doc.currentScript.src.replace(/[^/]*$/, '') : 'lobi/';
  var AYAR = { hayvanYol: betik + 'hayvan/', yedek: null, three: 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js', otoKutlama: true };
  var azHareket = kok.matchMedia && kok.matchMedia('(prefers-reduced-motion:reduce)').matches;

  function h(etiket, sinif, yazi) { var e = doc.createElement(etiket); if (sinif) e.className = sinif; if (yazi !== undefined && yazi !== null) e.textContent = yazi; return e; }
  function ekle(e) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) e.appendChild(arguments[i]); return e; }
  function btn(sinif, yazi, tik) { var b = h('button', sinif, yazi); b.type = 'button'; if (tik) b.addEventListener('click', tik); return b; }
  function para(n) { return Number(n).toLocaleString('tr-TR'); }
  function sure(ms) {
    var dk = Math.max(1, Math.ceil(ms / 60000)), g = Math.floor(dk / 1440), s = Math.floor(dk % 1440 / 60), d = dk % 60;
    if (g) return g + ' gün ' + s + ' saat';
    return s ? s + ' saat ' + d + ' dakika' : d + ' dakika';
  }
  function geriSay(ms, on, son) { var e = h('span', 'bvm-say'); e.dataset.son = Date.now() + ms; e.dataset.on = on || ''; e.dataset.ek = son || ''; e.textContent = (on || '') + sure(ms) + (son || ''); return e; }
  function nadirSinif(n) { return 'n-' + n; }

  /* ---------- ses (WebAudio ile üretilir) ---------- */
  var ac;
  function sesAcik() { try { return !kok.__bvMuted && localStorage.getItem('bv_sfx_muted') !== '1'; } catch (e) { return !kok.__bvMuted; } }
  function nota(f, bas, uz, tip, guc, kay) {
    var t = ac.currentTime + bas, o = ac.createOscillator(), g = ac.createGain();
    o.type = tip || 'sine'; o.frequency.setValueAtTime(f, t); if (kay) o.frequency.exponentialRampToValueAtTime(kay, t + uz);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(guc || 0.14, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + uz);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + uz + 0.02);
  }
  function ses(ad) {
    if (!sesAcik()) return;
    try {
      ac = ac || new (kok.AudioContext || kok.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      var i;
      if (ad === 'tik') nota(620, 0, 0.07, 'triangle', 0.08);
      else if (ad === 'coin') { nota(988, 0, 0.08); nota(1319, 0.07, 0.25); }
      else if (ad === 'titre') for (i = 0; i < 6; i++) nota(160 + i * 45, i * 0.1, 0.08, 'triangle', 0.09);
      else if (ad === 'pop') { nota(220, 0, 0.14, 'sine', 0.25, 880); }
      else if (ad === 'cin' || ad === 'cin-nadir' || ad === 'cin-efsane') {
        var l = ad === 'cin' ? [1047, 1319, 1568] : ad === 'cin-nadir' ? [880, 1109, 1319, 1760] : [784, 988, 1175, 1568, 1976, 2349];
        l.forEach(function (f, k) { nota(f, 0.08 + k * 0.09, 0.9, 'sine', 0.11); nota(f * 2.01, 0.08 + k * 0.09, 0.4, 'sine', 0.03); });
      } else if (ad === 'ses_tada') { nota(523, 0, 0.16, 'square', 0.07); [523, 659, 784].forEach(function (f) { nota(f, 0.18, 0.6, 'triangle', 0.1); }); }
      else if (ad === 'ses_trombon') [[233, 0], [220, 0.35], [208, 0.7]].forEach(function (n) { nota(n[0], n[1], 0.32, 'sawtooth', 0.07); }), nota(196, 1.05, 0.8, 'sawtooth', 0.07, 165);
      else if (ad === 'ses_zil') for (i = 0; i < 7; i++) nota(1568 + (i % 3) * 330 + i * 60, i * 0.08, 0.5, 'sine', 0.07);
      else if (ad === 'ses_duduk') { nota(420, 0, 0.45, 'square', 0.06, 980); nota(980, 0.45, 0.2, 'square', 0.06, 500); }
      else if (ad === 'ses_fanfar') [[392, 0, 0.15], [523, 0.16, 0.15], [659, 0.32, 0.15], [784, 0.48, 0.35], [659, 0.84, 0.12], [784, 0.97, 0.7]].forEach(function (n) { nota(n[0], n[1], n[2], 'sawtooth', 0.07); nota(n[0] * 1.005, n[1], n[2], 'triangle', 0.07); });
    } catch (e) {}
  }

  /* ---------- 3D: tek ortak çizer ---------- */
  var T, R, sahne, kam, urunKok, hayvanKok, sozUc, hata3d = false;
  function betikYukle(src) { return new Promise(function (ol, ret) { var s = h('script'); s.src = src; s.onload = ol; s.onerror = ret; doc.head.appendChild(s); }); }
  function uc() {
    if (sozUc) return sozUc;
    sozUc = (kok.THREE ? Promise.resolve() : betikYukle(AYAR.three))
      .then(function () { return kok.THREE.GLTFLoader ? 0 : betikYukle(betik + 'GLTFLoader.js'); })
      .then(function () { return kok.BVAks ? 0 : betikYukle(betik + 'aksesuar.js'); })
      .then(function () { return kok.BVTuy ? 0 : betikYukle(betik + 'tuy.js').catch(function () {}); }) // tüy varsa hayvan lobidekiyle aynı görünsün
      .then(function () {
        T = kok.THREE;
        R = new T.WebGLRenderer({ antialias: true, alpha: true });
        R.setPixelRatio(1); R.setSize(512, 512, false); R.outputEncoding = T.sRGBEncoding; R.setScissorTest(true); R.setClearColor(0, 0);
        sahne = new T.Scene(); kam = new T.PerspectiveCamera(28, 1, 0.05, 40);
        sahne.add(new T.HemisphereLight(0xfff5ea, 0xa08a92, 0.82));
        var a = new T.DirectionalLight(0xfff0dd, 0.75); a.position.set(2, 3.5, 3); sahne.add(a);
        var b = new T.DirectionalLight(0xffd6ee, 0.5); b.position.set(-3, 2, -2.5); sahne.add(b);
      }).catch(function (e) { hata3d = true; console.warn('3B önizleme açılamadı', e); throw e; });
    return sozUc;
  }
  // nesneyi ortak çizerle çizip 2B tuvale kopyalar
  function ciz(tuval, nesne, kamera) {
    var w = tuval.width, y = tuval.height; if (!w || !y) return;
    var W = R.domElement.width, H = R.domElement.height;
    if (w > W || y > H) { R.setSize(Math.max(W, w), Math.max(H, y), false); W = R.domElement.width; H = R.domElement.height; }
    sahne.add(nesne);
    kam.aspect = w / y; kam.fov = kamera.fov || 28; kam.updateProjectionMatrix();
    kam.position.fromArray(kamera.p); kam.lookAt(kamera.h[0], kamera.h[1], kamera.h[2]);
    R.setViewport(0, 0, w, y); R.setScissor(0, 0, w, y); R.clear(); R.render(sahne, kam);
    sahne.remove(nesne);
    var x = tuval.getContext('2d'); x.clearRect(0, 0, w, y); x.drawImage(R.domElement, 0, H - y, w, y, 0, 0, w, y);
  }
  // ürün: ortalanmış ve boyu eşitlenmiş model
  var onbellek = {};
  var ACI = { sapka: 0.35, gozluk: -0.45, boyun: 0.25, sirt: Math.PI - 0.45, ses: 0, yoldas: 0.2 };
  function urunModel(id) {
    if (onbellek[id]) return onbellek[id];
    var m = kok.BVAks.yap(id); if (!m) return null;
    var kutu = new T.Box3().setFromObject(m), o = kutu.getCenter(new T.Vector3()), b = kutu.getSize(new T.Vector3());
    var ic = new T.Group(), dis = new T.Group(); m.position.sub(o); ic.add(m); dis.add(ic);
    var u = I.urun(id), olcek = 1 / Math.max(b.x, b.y, u.kat === 'gozluk' ? b.x : b.z, 0.05);
    ic.scale.setScalar(olcek);
    return (onbellek[id] = { dis: dis, ic: ic, m: m, aci: ACI[u.kat], kat: u.kat });
  }
  function urunCiz(tuval, id, t, don) {
    var u = urunModel(id); if (!u) return;
    u.ic.rotation.y = u.aci + (don ? Math.sin(t * 0.9) * 0.55 : 0);
    if (u.m.userData.kare) u.m.userData.kare(t);
    var yuk = u.kat === 'gozluk' || u.kat === 'ses' ? 0.35 : 0.55;
    ciz(tuval, u.dis, { p: [0, yuk, 2.35], h: [0, 0, 0] });
  }

  /* ---------- hayvan (deneme önizlemesi) ---------- */
  var hayvanlar = {}, olcuSoz;
  function olcu() { return olcuSoz || (olcuSoz = fetch(AYAR.hayvanYol + 'olcu.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })); }
  function yerTutucu() { // model henüz yoksa sade bir ayıcık
    var g = new T.Group(), m = function (c) { return new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: 0.85 }); };
    function top(r, c, x, y, z, s) { var o = new T.Mesh(new T.SphereGeometry(r, 28, 20), m(c)); o.position.set(x, y, z); if (s) o.scale.set(s[0], s[1], s[2]); g.add(o); }
    top(0.44, '#8a5a3c', 0, 0.68, 0, [0.95, 1.15, 0.75]); top(0.29, '#8a5a3c', 0, 1.38, 0, [1, 0.98, 0.9]); top(0.13, '#d9b48a', 0, 1.3, 0.23);
    [-1, 1].forEach(function (s) { top(0.1, '#8a5a3c', s * 0.23, 1.62, 0); top(0.035, '#241a1a', s * 0.11, 1.43, 0.255); top(0.15, '#6f452c', s * 0.18, 0.16, 0.03); top(0.12, '#8a5a3c', s * 0.45, 0.78, 0, [0.9, 1.8, 0.9]); });
    top(0.045, '#241a1a', 0, 1.34, 0.36);
    return g;
  }
  function hayvanYukle(ad) {
    if (hayvanlar[ad]) return hayvanlar[ad];
    function glb(url) { return new Promise(function (ol, ret) { new T.GLTFLoader().load(url, ol, undefined, ret); }); }
    return (hayvanlar[ad] = olcu().then(function (o) {
      return glb(AYAR.hayvanYol + ad + '.glb').catch(function () { if (AYAR.yedek) return glb(AYAR.yedek); throw 0; })
        .then(function (g) { return { sahne: g.scene, klipler: g.animations, olcu: o }; })
        .catch(function () { return { sahne: yerTutucu(), klipler: [], olcu: o }; })
        .then(function (hv) {
          hv.sahne.traverse(function (n) { if (n.isMesh) n.frustumCulled = false; });
          if (kok.BVTuy) try { kok.BVTuy.ekle(hv.sahne, { kalite: 'yuksek' }); } catch (e) { console.warn('tüy eklenemedi', e); }
          hv.mikser = new T.AnimationMixer(hv.sahne);
          var k = hv.klipler.filter(function (c) { return c.name === 'bekle'; })[0]; if (k) hv.mikser.clipAction(k).play();
          hv.ad = ad; return hv;
        });
    }));
  }
  var zemin;
  function zeminEkle() {
    if (zemin) return zemin;
    zemin = new T.Group();
    var a = new T.Mesh(new T.CylinderGeometry(0.72, 0.8, 0.09, 56), new T.MeshStandardMaterial({ color: new T.Color('#ffd766').convertSRGBToLinear(), roughness: 0.8 })); a.position.y = -0.047; zemin.add(a);
    var c = doc.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, 'rgba(60,30,10,.4)'); g.addColorStop(1, 'rgba(60,30,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    var b = new T.Mesh(new T.PlaneGeometry(1.2, 0.9), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); b.rotation.x = -Math.PI / 2; b.position.y = 0.001; zemin.add(b);
    return zemin;
  }
  // deneme sahnesi durumu
  var dene = { hayvan: null, tak: null, giyim: {}, yaw: 0.25, hedefYaw: 0.25, kam: { p: [0, 1.25, 4.4], h: [0, 0.98, 0] }, odak: null, grup: null };
  var ODAK = {
    tam: { p: [0, 1.3, 4.5], h: [0, 0.97, 0], yaw: 0.25 }, sapka: { p: [0, 1.7, 2.9], h: [0, 1.48, 0], yaw: 0.3 }, gozluk: { p: [0, 1.55, 2.4], h: [0, 1.42, 0], yaw: -0.35 },
    boyun: { p: [0, 1.35, 3.0], h: [0, 1.08, 0], yaw: 0.2 }, sirt: { p: [0, 1.4, 4.2], h: [0, 0.92, 0], yaw: Math.PI - 0.45 }, yoldas: { p: [0, 1.5, 4.7], h: [0.1, 1.05, 0], yaw: 0.05 }, ses: { p: [0, 1.3, 4.5], h: [0, 0.97, 0], yaw: 0.25 }
  };
  function deneKur() {
    var ad = I.hayvan();
    return uc().then(function () { return hayvanYukle(ad); }).then(function (hv) {
      if (dene.hayvan !== hv) {
        if (dene.tak) dene.tak.cikar();
        dene.hayvan = hv; dene.grup = new T.Group(); dene.grup.add(hv.sahne);
        dene.tak = kok.BVAks.tak(hv.sahne, dene.giyim, { ad: hv.ad, olcu: hv.olcu });
      }
      deneGiydir();
    }).catch(function () {});
  }
  function deneGiydir() {
    var g = {}, gercek = I.giyili(); Object.keys(gercek).forEach(function (k) { g[k] = gercek[k]; });
    if (secili && secili.kat !== 'ses') g[secili.kat] = secili.id;
    dene.giyim = g; if (dene.tak) dene.tak.guncelle(g);
  }
  function deneCiz(tuval, t, dt) {
    if (!dene.grup) return;
    var o = ODAK[dene.odak] || ODAK.tam, k = 1 - Math.pow(0.002, dt);
    for (var i = 0; i < 3; i++) { dene.kam.p[i] += (o.p[i] - dene.kam.p[i]) * k; dene.kam.h[i] += (o.h[i] - dene.kam.h[i]) * k; }
    dene.yaw += (dene.hedefYaw - dene.yaw) * k;
    dene.grup.rotation.y = dene.yaw;
    dene.hayvan.mikser.update(dt); dene.tak.kare(dt, t);
    var g = new T.Group(); g.add(zeminEkle(), dene.grup);
    ciz(tuval, g, dene.kam);
  }
  function odakla(o) { dene.odak = o; dene.hedefYaw = (ODAK[o] || ODAK.tam).yaw; }

  /* ---------- pencere ---------- */
  var kokEl, govde, coinEl, sekme = 'vitrin', kategori = 'sapka', secili = null, kartlar = [], sahneTuval, profilTuval, kahraman, dongu = 0, son = 0, sira = 0, oncekiOdak;
  function kur() {
    if (kokEl) return;
    kokEl = h('div', 'bvm'); kokEl.hidden = true; kokEl.setAttribute('role', 'dialog'); kokEl.setAttribute('aria-modal', 'true'); kokEl.setAttribute('aria-label', 'Market');
    var pen = h('div', 'bvm-pen'), bas = h('header', 'bvm-bas'), nav = h('nav', 'bvm-sekmeler');
    [['vitrin', 'Vitrin'], ['sezon', 'Sezon'], ['yol', 'Yolum'], ['profil', 'Profil']].forEach(function (s) { var b = btn('', s[1], function () { ses('tik'); git(s[0]); }); b.dataset.s = s[0]; nav.appendChild(b); });
    coinEl = h('div', 'bvm-coin');
    var x = btn('bvm-x', '✕', kapat); x.setAttribute('aria-label', 'Kapat');
    ekle(bas, nav, coinEl, x); govde = h('div', 'bvm-govde'); ekle(pen, bas, govde); kokEl.appendChild(pen); doc.body.appendChild(kokEl);
    kokEl.addEventListener('pointerdown', function (e) { if (e.target === kokEl) kapat(); });
  }
  function ac_(s) {
    kur(); if (s) sekme = s;
    if (kokEl.hidden) oncekiOdak = doc.activeElement;
    kokEl.hidden = false; I.kontrol(); ciz_(); I.goruldu(); basla();
    var b = kokEl.querySelector('.bvm-sekmeler .on'); if (b) b.focus({ preventScroll: true });
    var p = I.durum().bekleyenSeviye; if (p) seviyeGoster(p);
  }
  function kapat() { if (!kokEl || kokEl.hidden) return; kokEl.hidden = true; secili = null; dugmeleriYenile(); if (oncekiOdak && oncekiOdak.focus) oncekiOdak.focus(); }
  function git(s) { sekme = s; secili = null; ciz_(); govde.scrollTop = 0; }
  function coinYaz() { if (!coinEl) return; coinEl.textContent = ''; ekle(coinEl, h('i', 'bvm-para'), h('b', '', para(I.coin()))); }
  function ciz_() {
    coinYaz(); kartlar = []; sahneTuval = profilTuval = kahraman = null;
    kokEl.querySelectorAll('.bvm-sekmeler button').forEach(function (b) { b.classList.toggle('on', b.dataset.s === sekme); });
    var kay = govde.scrollTop, odakta = govde.contains(doc.activeElement) ? anahtar(doc.activeElement) : null;
    govde.textContent = ''; govde.className = 'bvm-govde s-' + sekme;
    ({ vitrin: vitrin, sezon: function () { kok.BVSeviye.ciz(govde, { tuval: function (id, w, y) { var tv = tuvalYap('', w, y); tv.dataset.id = id; kartlar.push(tv); uc().catch(function () {}); return tv; }, odul: odulGoster, kutu: kutuGoster, yenile: ciz_, ses: ses, sure: geriSay }); }, yol: yol, profil: profil })[sekme]();
    govde.scrollTop = kay;
    if (odakta) { var el = [].filter.call(govde.querySelectorAll('button,select,input,canvas[tabindex]'), function (e) { return anahtar(e) === odakta; })[0] || govde.querySelector('.on,button'); if (el) el.focus({ preventScroll: true }); }
  }
  function anahtar(e) { return e.dataset.id || (e.className.split(' ')[0] + '|' + (e.getAttribute('aria-label') || e.textContent)); }

  /* ---------- klavye okları ve oyun kolu ---------- */
  function yuru(dx, dy) { // ekrandaki konuma göre en yakın düğmeye geç
    var alan = ortu || kokEl, su = doc.activeElement;
    var l = [].filter.call(alan.querySelectorAll('button:not(:disabled),select,input,[tabindex="0"]'), function (e) { return e.offsetParent || e.getClientRects().length; });
    if (!l.length) return;
    if (!alan.contains(su)) { l[0].focus(); return; }
    var a = su.getBoundingClientRect(), en = null, puan = 1e9;
    l.forEach(function (e) {
      if (e === su) return;
      var b = e.getBoundingClientRect(), x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
      var ileri = x * dx + y * dy, yan = Math.abs(x * dy - y * dx); if (ileri <= 4) return;
      var p = ileri + yan * 2.5; if (p < puan) { puan = p; en = e; }
    });
    if (en) { en.focus({ preventScroll: true }); en.scrollIntoView({ block: 'nearest', inline: 'nearest' }); ses('tik'); }
  }
  function geri() { if (ortu) { if (!kutu || kutu.asama !== 'titre') ortuKapat(); } else kapat(); }
  function sekmeKay(d) { var l = ['vitrin', 'sezon', 'yol', 'profil']; git(l[(l.indexOf(sekme) + d + 4) % 4]); var b = kokEl.querySelector('.bvm-sekmeler .on'); if (b) b.focus(); }
  var kolOnce = {}, kolZaman = 0;
  function kol(z) {
    var p = [].filter.call((navigator.getGamepads && navigator.getGamepads()) || [], Boolean)[0]; if (!p) return;
    function bas(i) { var v = !!(p.buttons[i] && p.buttons[i].pressed), yeni = v && !kolOnce[i]; kolOnce[i] = v; return yeni; }
    if (bas(0) && doc.activeElement && (ortu || kokEl).contains(doc.activeElement)) doc.activeElement.click();
    if (bas(1)) geri();
    if (bas(4) && !ortu) sekmeKay(-1);
    if (bas(5) && !ortu) sekmeKay(1);
    var ax = p.axes[0] || 0, ay = p.axes[1] || 0, b = p.buttons;
    var dx = (b[15] && b[15].pressed) || ax > 0.6 ? 1 : (b[14] && b[14].pressed) || ax < -0.6 ? -1 : 0;
    var dy = (b[13] && b[13].pressed) || ay > 0.6 ? 1 : (b[12] && b[12].pressed) || ay < -0.6 ? -1 : 0;
    if (!dx && !dy) kolZaman = 0; else if (z > kolZaman) { kolZaman = z + (kolZaman ? 160 : 320); yuru(dx, dx ? 0 : dy); }
    var rx = p.axes[2] || 0; if (Math.abs(rx) > 0.25) dene.hedefYaw += rx * 0.05; // sağ çubuk: hayvanı döndür
  }
  function tuvalYap(sinif, w, y) { var c = h('canvas', sinif); var d = Math.min(2, kok.devicePixelRatio || 1); c.width = Math.round(w * d); c.height = Math.round(y * d); return c; }

  /* ----- vitrin ----- */
  function vitrin() {
    var sol = h('section', 'bvm-sahne'), sag = h('section', 'bvm-raf');
    sahneTuval = h('canvas', 'bvm-hayvan'); sahneTuval.setAttribute('aria-label', 'Hayvanının önizlemesi, sürükleyerek döndür');
    surukle(sahneTuval);
    var alt = h('div', 'bvm-dene');
    ekle(sol, sahneTuval, alt);
    // günün ürünü
    var g = I.gunUrunu(), gu = h('button', 'bvm-gun ' + nadirSinif(g.urun.nadir)); gu.type = 'button';
    kahraman = tuvalYap('', 92, 92); kahraman.dataset.id = g.urun.id;
    var gm = h('div', 'bvm-gun-yazi');
    ekle(gm, h('small', '', 'Günün ürünü · %' + g.indirim + ' indirim'), h('b', '', g.urun.ad));
    var fy = h('span', 'bvm-gun-fiyat');
    if (I.sahipMi(g.urun.id)) ekle(fy, h('em', '', 'Senin oldu'));
    else ekle(fy, h('s', '', para(g.urun.fiyat)), h('i', 'bvm-para'), h('em', '', para(g.fiyat)));
    ekle(gm, fy, geriSay(g.kalanMs, 'Yenisi ', ' sonra'));
    ekle(gu, kahraman, gm); gu.addEventListener('click', function () { kategori = g.urun.kat; sec(g.urun); ciz_(); });
    var cips = h('div', 'bvm-cips');
    I.KATEGORI.forEach(function (k) { var b = btn(k.id === kategori ? 'on' : '', null, function () { ses('tik'); kategori = k.id; secili = null; odakla(k.id); ciz_(); }); ekle(b, h('span', '', k.ikon), h('b', '', k.ad)); b.setAttribute('aria-pressed', k.id === kategori); cips.appendChild(b); });
    var izgara = h('div', 'bvm-izgara'), giy = I.giyili(), c = I.coin();
    I.URUN.filter(function (u) { return u.kat === kategori; }).sort(function (a, b) { return (a.evrim - b.evrim) || (a.fiyat - b.fiyat); }).forEach(function (u) {
      var sahip = I.sahipMi(u.id), f = I.fiyat(u.id);
      var k = btn('bvm-kart ' + nadirSinif(u.nadir) + (secili && secili.id === u.id ? ' secili' : '') + (giy[u.kat] === u.id ? ' giyili' : ''), null, function () { sec(u); });
      k.dataset.id = u.id;
      var tv = tuvalYap('', 120, 108); tv.dataset.id = u.id;
      var et = h('span', 'bvm-fiyat');
      if (giy[u.kat] === u.id) ekle(et, h('em', '', '✓ Üstünde'));
      else if (sahip) ekle(et, h('em', '', 'Senin'));
      else if (u.evrim) ekle(et, h('em', '', '🔒 Seviye ' + evrimSeviye(u.id)));
      else if (I.KILIT[u.id] > I.seviye().seviye) ekle(et, h('em', '', '🔒 Seviye ' + I.KILIT[u.id]));
      else { ekle(et, h('i', 'bvm-para'), h('em', '', para(f))); if (c >= f) k.classList.add('alinir'); }
      ekle(k, tv, h('b', '', u.ad), et, h('small', 'bvm-nadir', I.NADIR[u.nadir].ad));
      if (u.yeni && !sahip) k.appendChild(h('span', 'bvm-yeni', 'Yeni'));
      izgara.appendChild(k); kartlar.push(tv);
    });
    ekle(sag, gu, cips, izgara);
    ekle(govde, sol, sag);
    deneCubugu(alt);
    if (!dene.odak) odakla(kategori);
    if (!hata3d) deneKur(); else sol.classList.add('uc-yok');
  }
  function evrimSeviye(id) { var e = I.profil().evrim.filter(function (x) { return x.urun.id === id; })[0]; return e ? e.seviye : ''; }
  function sec(u) {
    secili = u; ses(u.kat === 'ses' ? u.id : 'tik'); odakla(u.kat); deneGiydir();
    govde.querySelectorAll('.bvm-kart').forEach(function (k) { k.classList.toggle('secili', k.dataset.id === u.id); });
    var a = govde.querySelector('.bvm-dene'); if (a) deneCubugu(a);
  }
  function deneCubugu(a) {
    a.textContent = '';
    if (!secili) { a.appendChild(h('p', 'bvm-ipucu', 'Bir ürüne dokun, üstünde dene. Sürükle, döndür.')); return; }
    var u = secili, sahip = I.sahipMi(u.id), giyili = I.giyili()[u.kat] === u.id, bilgi = h('div', 'bvm-dene-ad ' + nadirSinif(u.nadir));
    ekle(bilgi, h('b', '', u.ad), h('small', '', I.NADIR[u.nadir].ad + (sahip ? '' : ' · deniyorsun')));
    a.appendChild(bilgi);
    if (u.kat === 'ses') a.appendChild(btn('bvm-btn ikincil', '▶ Dinle', function () { ses(u.id); }));
    var b;
    if (giyili) b = btn('bvm-btn ikincil', 'Çıkar', function () { I.cikar(u.kat); secili = null; ses('tik'); ciz_(); });
    else if (sahip) b = btn('bvm-btn', 'Giy', function () { I.giy(u.id); ses('coin'); ciz_(); });
    else if (u.evrim) { b = btn('bvm-btn', 'Seviye ' + evrimSeviye(u.id) + ' olunca'); b.disabled = true; }
    else if (I.KILIT[u.id] > I.seviye().seviye) { b = btn('bvm-btn', '🔒 Seviye ' + I.KILIT[u.id] + ' olunca açılır'); b.disabled = true; }
    else {
      var f = I.fiyat(u.id), eksik = f - I.coin();
      if (eksik > 0) { b = btn('bvm-btn', para(eksik) + ' coin daha lazım'); b.disabled = true; }
      else b = btn('bvm-btn altin', 'Al · ' + para(f) + ' coin', function () {
        if (!b.dataset.emin) { b.dataset.emin = 1; b.textContent = 'Emin misin? ' + para(f) + ' coin'; ses('tik'); return; }
        if (I.satinAl(u.id).tamam) { secili = null; odulGoster({ tur: 'urun', urun: u, nadir: u.nadir }, 'Artık senin!'); ciz_(); }
      });
    }
    a.appendChild(b);
  }
  function surukle(el) {
    var x0 = null;
    el.addEventListener('pointerdown', function (e) { x0 = e.clientX; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', function (e) { if (x0 === null) return; dene.hedefYaw += (e.clientX - x0) * 0.012; dene.yaw = dene.hedefYaw; x0 = e.clientX; });
    el.addEventListener('pointerup', function () { x0 = null; }); el.addEventListener('pointercancel', function () { x0 = null; });
  }

  /* ----- yolum ----- */
  function cubukEl(oran, sinif) { var c = h('div', 'bvm-cubuk ' + (sinif || '')), i = h('i'); i.style.width = Math.max(0, Math.min(100, oran * 100)) + '%'; c.appendChild(i); return c; }
  function baslik(yazi, ek) { var b = h('h3', 'bvm-h', yazi); if (ek) b.appendChild(ek); return b; }
  function yol() {
    var sv = I.seviye(), sol = h('div', 'bvm-sutun'), sag = h('div', 'bvm-sutun');
    var s = h('section', 'bvm-kutucuk bvm-seviye'), bas = h('div', 'bvm-rozet');
    ekle(bas, h('b', '', sv.seviye), h('small', '', 'seviye'));
    var or = h('div'); ekle(or, h('strong', '', 'Seviye ' + (sv.seviye + 1) + ' için ' + (sv.gerekli - sv.xp) + ' XP'), cubukEl(sv.xp / sv.gerekli), h('small', '', sv.unvan + ' · ' + sv.xp + ' / ' + sv.gerekli + ' XP · coin bonusu %' + sv.bonus));
    ekle(s, bas, or);
    // günlük kutu + bekleyen kutular
    var gk = I.gunlukKutuDurum(), kutular = I.kutular(), kk = h('section', 'bvm-kutucuk bvm-gizem' + (gk.hazir || kutular.length ? ' hazir' : ''));
    var sim = h('div', 'bvm-hediye-sim'); ekle(sim, h('i'), h('u'));
    var ky = h('div');
    if (kutular.length) ekle(ky, h('strong', '', kutular.length + ' kutun bekliyor'), h('small', '', kutular[0].neden), btn('bvm-btn altin', 'Kutuyu aç', kutuGoster));
    else if (gk.hazir) ekle(ky, h('strong', '', 'Günün gizemli kutusu hazır'), h('small', '', 'İçinde ne var acaba?'), btn('bvm-btn altin', 'Kutuyu aç', function () { I.gunlukKutuAl(); kutuGoster(); }));
    else ekle(ky, h('strong', '', 'Gizemli kutu yolda'), geriSay(gk.kalanMs, '', ' kaldı'));
    ekle(kk, sim, ky);
    // hedefler
    var hd = h('section', 'bvm-kutucuk'); hd.appendChild(baslik('Sıradaki hedeflerin'));
    I.hedefler().forEach(function (x) {
      var r = h('div', 'bvm-hedef'), o = h('div');
      ekle(o, h('b', '', x.yazi), cubukEl(x.simdi / x.hedef, 'ince'));
      ekle(r, h('span', 'bvm-ikon', x.ikon), o, h('em', '', x.kalan + (x.birim ? ' ' + x.birim : '') + ' kaldı'));
      hd.appendChild(r);
    });
    // seri
    var sr = I.seri(), se = h('section', 'bvm-kutucuk'); se.appendChild(baslik('Günlük seri', h('small', '', sr.geriledi ? 'Bir gün kaçtı, yalnız bir adım geriledin' : 'Kaçırırsan sıfırlanmaz')));
    var ser = h('div', 'bvm-seri');
    sr.oduller.forEach(function (c, i) {
      var bitti = i < sr.sira || (sr.alindi && i === sr.sira);
      var d = h('div', (bitti ? 'bitti' : '') + (!sr.alindi && i === sr.sira ? ' bugun' : '') + (i === 6 ? ' buyuk' : ''));
      ekle(d, h('small', '', (i + 1) + '. gün'), h('span', '', bitti ? '✓' : i === 6 ? '🎁' : '🪙'), h('b', '', para(c))); ser.appendChild(d);
    });
    se.appendChild(ser);
    if (sr.alindi) se.appendChild(geriSay(sr.kalanMs, 'Sıradaki ödül ', ' sonra'));
    else se.appendChild(btn('bvm-btn altin genis', 'Bugünün ödülünü al', function () { var r = I.seriAl(); if (r) { odulGoster({ tur: 'coin', coin: r.coin, nadir: r.buyukKutu ? 'efsane' : 'siradan' }, r.buyukKutu ? '7. gün! Büyük kutun da hazır' : r.gun + '. gün ödülü'); ciz_(); } }));
    ekle(sol, s, kk, hd); ekle(sag, se);
    ekle(govde, sol, sag);
  }

  /* ----- profil ----- */
  function profil() {
    var p = I.profil(), sol = h('div', 'bvm-sutun'), sag = h('div', 'bvm-sutun');
    var k = h('section', 'bvm-kutucuk bvm-kimlik');
    sahneTuval = h('canvas', 'bvm-hayvan'); surukle(sahneTuval); odakla('tam');
    var sayilar = h('div', 'bvm-sayilar');
    [[p.seviye, 'Seviye'], [p.kupa, 'Kupa'], [p.enCok ? p.enCok.ad : '—', p.enCok ? 'En çok kazandığın (' + p.enCok.g + ')' : 'En çok kazandığın'], [p.koleksiyon + '/' + p.toplamUrun, 'Koleksiyon']].forEach(function (x) { var d = h('div'); ekle(d, h('b', '', x[0]), h('small', '', x[1])); sayilar.appendChild(d); });
    var hs = h('div', 'bvm-hayvanlar');
    Object.keys(I.HAYVAN).forEach(function (id) { var b = btn(id === p.hayvan ? 'on' : '', I.HAYVAN[id], function () { I.hayvan(id); ses('tik'); ciz_(); }); b.setAttribute('aria-pressed', id === p.hayvan); hs.appendChild(b); });
    ekle(k, sahneTuval, h('h2', '', p.ad), h('p', '', p.hayvanAd), sayilar, hs);
    // evrim
    var ev = h('section', 'bvm-kutucuk'); ev.appendChild(baslik('Hayvanın gelişiyor'));
    var evs = h('div', 'bvm-evrim');
    p.evrim.forEach(function (e) {
      var d = h('div', e.acik ? 'acik' : ''), tv = tuvalYap('', 80, 76); tv.dataset.id = e.urun.id; kartlar.push(tv);
      ekle(d, tv, h('b', '', e.urun.ad), h('small', '', e.acik ? '✓ Açıldı' : 'Seviye ' + e.seviye)); evs.appendChild(d);
    });
    ev.appendChild(evs);
    // turnuva
    var t = I.turnuva(), tu = h('section', 'bvm-kutucuk bvm-turnuva');
    var ty = h('div'); ekle(ty, h('strong', '', 'Cuma turnuvası'), t.basladi ? h('span', '', 'Şimdi oynanıyor!') : geriSay(t.kalanMs, '', ' sonra'), h('small', '', 'Her cuma 21.00'));
    ekle(tu, h('span', 'bvm-kupa', '🏆'), ty);
    ekle(sol, k); ekle(sag, tu, hediyeBolumu(), ev); ekle(govde, sol, sag);
    secili = null; if (!hata3d) deneKur();
  }
  function hediyeBolumu() {
    var s = h('section', 'bvm-kutucuk'); s.appendChild(baslik('Hediyeler'));
    I.hediyeler().forEach(function (p) { s.appendChild(btn('bvm-paket', '🎁 ' + p.kimden + ' sana bir şey gönderdi', function () { paketGoster(p.id); })); });
    var liste = I.ag.arkadaslar ? (I.ag.arkadaslar() || []) : [];
    if (!liste.length) { s.appendChild(h('p', 'bvm-not', 'Arkadaşlarınla aynı odadayken hediye gönderebilirsin.')); return s; }
    var kime = h('select'); kime.setAttribute('aria-label', 'Kime'); liste.forEach(function (a) { var o = h('option', '', a.ad); o.value = a.id; kime.appendChild(o); });
    var miktar = I.HEDIYE_COIN[0], ms = h('div', 'bvm-miktar');
    I.HEDIYE_COIN.forEach(function (c, i) { var b = btn(i ? '' : 'on', c + ' coin', function () { miktar = c; [].forEach.call(ms.children, function (x) { x.classList.toggle('on', x === b); }); }); ms.appendChild(b); });
    var msj = h('input'); msj.maxLength = 80; msj.placeholder = 'Mesajın (istersen)'; msj.setAttribute('aria-label', 'Mesaj');
    var sonuc = h('p', 'bvm-not');
    ekle(s, kime, ms, msj, btn('bvm-btn genis', 'Paketle ve gönder', function () {
      var r = I.hediyeGonder(kime.value, { coin: miktar, mesaj: msj.value });
      sonuc.textContent = r.tamam ? 'Paket yola çıktı!' : r.neden === 'coin' ? 'Coinin yetmiyor.' : 'Şu an gönderilemedi.';
      if (r.tamam) { ses('cin'); msj.value = ''; coinYaz(); }
    }), sonuc);
    return s;
  }

  /* ---------- kutlamalar: seviye, kutu, ödül, paket ---------- */
  var ortu = null, kuyruk = [];
  function ortuAc(isler) { if (ortu) kuyruk.push(isler); else isler(); }
  function ortuKur(sinif) {
    ortu = h('div', 'bvm-ortu ' + (sinif || '')); ortu.setAttribute('role', 'dialog'); ortu.setAttribute('aria-modal', 'true');
    var isik = h('div', 'bvm-isik'), kon = h('canvas', 'bvm-konfeti'), ic = h('div', 'bvm-ortu-ic');
    ekle(ortu, isik, ic, kon); doc.body.appendChild(ortu); basla();
    return { el: ortu, ic: ic, kon: kon };
  }
  function ortuKapat() {
    if (!ortu) return; ortu.remove(); ortu = null; kutu = null;
    if (kokEl && !kokEl.hidden) ciz_(); dugmeleriYenile();
    var s = kuyruk.shift(); if (s) s();
  }
  function seviyeGoster(n) {
    ortuAc(function () {
      I.seviyeGoruldu();
      var o = ortuKur('seviye'); ses('cin-nadir'); konfeti(o.kon, 150);
      var var_ = I.kutular().length;
      ekle(o.ic, h('div', 'bvm-buyuk-yildiz', '★'), h('h1', '', 'Seviye ' + n + '!'), h('p', '', var_ ? 'Sana bir kutu hediye' : 'Harika gidiyorsun'));
      var b = btn('bvm-btn altin', var_ ? 'Kutunu aç' : 'Süper', function () { ortuKapat(); if (var_) kutuGoster(); });
      o.ic.appendChild(b); b.focus();
    });
  }
  var kutu = null;
  function kutuModel() {
    var g = new T.Group(), m = function (c) { return new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: 0.45 }); };
    function bk(w, y, d, c, x, py, z) {
      var s = new T.Shape(), a = w / 2 - 0.05, b = y / 2 - 0.05; s.absarc(a, b, 0.05, 0, Math.PI / 2); s.absarc(-a, b, 0.05, Math.PI / 2, Math.PI); s.absarc(-a, -b, 0.05, Math.PI, Math.PI * 1.5); s.absarc(a, -b, 0.05, Math.PI * 1.5, Math.PI * 2);
      var geo = new T.ExtrudeGeometry(s, { depth: d - 0.08, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }); geo.translate(0, 0, -(d - 0.08) / 2);
      var o = new T.Mesh(geo, m(c)); o.position.set(x || 0, py || 0, z || 0); return o;
    }
    var govdeK = new T.Group(), kapak = new T.Group();
    govdeK.add(bk(0.9, 0.62, 0.9, '#ff7fa8', 0, 0.31, 0), bk(0.19, 0.63, 0.94, '#ffe27a', 0, 0.31, 0), bk(0.94, 0.63, 0.19, '#ffe27a', 0, 0.31, 0));
    kapak.add(bk(1.02, 0.2, 1.02, '#ff98bb', 0, 0, 0), bk(0.21, 0.21, 1.05, '#ffe27a', 0, 0.002, 0), bk(1.05, 0.21, 0.21, '#ffe27a', 0, 0.002, 0));
    [-1, 1].forEach(function (s) { var t = new T.Mesh(new T.TorusGeometry(0.16, 0.065, 14, 30), m('#ffd23f')); t.position.set(s * 0.15, 0.22, 0); t.rotation.z = s * -0.45; t.scale.set(1, 0.75, 1); kapak.add(t); });
    var top = new T.Mesh(new T.SphereGeometry(0.1, 20, 14), m('#ffc928')); top.position.y = 0.16; kapak.add(top);
    // kutunun tatlı yüzü
    [-1, 1].forEach(function (s) {
      var goz = new T.Mesh(new T.SphereGeometry(0.052, 16, 12), m('#3a2030')); goz.position.set(s * 0.25, 0.36, 0.47); govdeK.add(goz);
      var isl = new T.Mesh(new T.SphereGeometry(0.018, 10, 8), m('#ffffff')); isl.position.set(s * 0.25 + 0.015, 0.378, 0.516); govdeK.add(isl);
      var yan = new T.Mesh(new T.SphereGeometry(0.055, 14, 10), m('#ff5f86')); yan.position.set(s * 0.34, 0.25, 0.455); yan.scale.set(1.2, 0.75, 0.3); govdeK.add(yan);
    });
    var agz = new T.Mesh(new T.TorusGeometry(0.055, 0.016, 8, 20, Math.PI), m('#3a2030')); agz.position.set(0, 0.27, 0.485); agz.rotation.z = Math.PI; govdeK.add(agz);
    kapak.position.y = 0.7; g.add(govdeK, kapak);
    return { g: g, kapak: kapak, govde: govdeK };
  }
  function kutuGoster() {
    if (!I.kutular().length) return;
    ortuAc(function () {
      var k = I.kutular()[0]; if (!k) return;
      var o = ortuKur('kutu'), tv = tuvalYap('bvm-kutu-tuval', 320, 320), yazi = h('p', 'bvm-dokun', 'Dokun ve aç!');
      tv.tabIndex = 0; tv.setAttribute('role', 'button'); tv.setAttribute('aria-label', 'Kutuyu aç');
      var x = btn('bvm-x', '✕', ortuKapat); x.setAttribute('aria-label', 'Sonra aç');
      var seri = h('div', 'bvm-seri'); ['siradan', 'nadir', 'efsane'].forEach(function (n) { seri.appendChild(h('i', 'bvm-s-' + n, I.NADIR[n].ad)); });
      ekle(o.ic, x, h('h2', '', k.neden), seri, tv, yazi);
      kutu = { tv: tv, t: 0, asama: 'bekle', o: o, yazi: yazi };
      function dokun() {
        if (!kutu || kutu.asama !== 'bekle') return;
        var odul = I.kutuAc(0); if (!odul) return ortuKapat();
        kutu.asama = 'titre'; kutu.t = 0; kutu.odul = odul; x.remove(); ses('titre');
        /* açılış nadirliğe göre yükselir: mavi ve altın aşamaları yalnız o kadar iyiyse gelir */
        var SIRA = ['siradan', 'nadir', 'efsane'], son = Math.max(0, SIRA.indexOf(odul.nadir)), SOZ = ['Geliyor…', 'Bir dakika… NADİR!', 'İNANILMAZ… EFSANE!'], ara = azHareket ? 60 : 800;
        var asama = function (i) { if (!kutu || kutu.tv !== tv) return; o.el.dataset.n = SIRA[i]; yazi.textContent = SOZ[i]; [].forEach.call(seri.children, function (c, j) { c.classList.toggle('yan', j === i); }); o.el.classList.remove('vurus'); void o.el.offsetWidth; o.el.classList.add('vurus'); if (i) { ses('cin-' + SIRA[i]); konfeti(o.kon, 40 * i, SIRA[i]); kutu.t = 0; } };
        asama(0); for (var i = 1; i <= son; i++) (function (i) { setTimeout(function () { asama(i); }, ara * i); })(i);
        setTimeout(patlat, azHareket ? 260 : ara * (son + 1) + 120);
      }
      tv.addEventListener('click', dokun); tv.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dokun(); } });
      uc().then(function () { if (kutu && kutu.tv === tv) kutu.model = kutuModel(); }).catch(function () { tv.classList.add('duz'); });
      tv.focus();
    });
  }
  function patlat() {
    if (!kutu) return;
    var odul = kutu.odul; if (!odul) return ortuKapat();
    kutu.asama = 'pop'; kutu.t = 0;
    var o = kutu.o; o.el.classList.add('patladi', nadirSinif(odul.nadir)); ses('pop'); ses(odul.nadir === 'siradan' ? 'cin' : 'cin-' + odul.nadir);
    konfeti(o.kon, odul.nadir === 'efsane' ? 220 : 120, odul.nadir);
    kutu.yazi.remove();
    odulKarti(o.ic, odul);
  }
  function odulKarti(ic, odul, ustyazi) {
    var k = h('div', 'bvm-odul');
    if (odul.tur === 'urun') {
      var tv = tuvalYap('bvm-odul-tuval', 200, 180); tv.dataset.id = odul.urun.id; k.appendChild(tv); k.dataset.id = odul.urun.id;
      ekle(k, h('small', 'bvm-nadir', I.NADIR[odul.nadir].ad), h('h2', '', odul.urun.ad));
    } else ekle(k, h('div', 'bvm-dev-para'), h('h2', '', '+' + para(odul.coin) + ' coin'));
    if (ustyazi) k.insertBefore(h('p', '', ustyazi), k.firstChild);
    if (odul.nadir === 'nadir' || odul.nadir === 'efsane') { /* değerli hissettir: flaş, büyük yazı, art arda konfeti */
      if (odul.urun && kok.BVUygulama && BVUygulama.nadirDuyur) BVUygulama.nadirDuyur(odul.urun.ad, odul.nadir); var ef = odul.nadir === 'efsane', ov = ic.parentNode, kon = ov.querySelector('.bvm-konfeti'), fl = h('div', 'bvs-flas');
      k.insertBefore(h('div', 'bvs-nadir-yazi', ef ? 'EFSANE!' : 'NADİR!'), k.firstChild); ov.appendChild(fl); setTimeout(function () { fl.remove(); }, 750);
      (ef ? [450, 950, 1550] : [500]).forEach(function (ms) { setTimeout(function () { if (kon && kon.isConnected) { konfeti(kon, 110, odul.nadir); ses(ef ? 'cin-efsane' : 'cin-nadir'); } }, ms); });
    }
    var d = h('div', 'bvm-odul-btn');
    if (odul.tur === 'urun') d.appendChild(btn('bvm-btn altin', 'Hemen giy', function () { I.ver(odul.urun.id); I.giy(odul.urun.id); ses('coin'); ortuKapat(); }));
    var kalan = I.kutular().length;
    if (kalan) d.appendChild(btn('bvm-btn ikincil', 'Sıradaki kutu (' + kalan + ')', function () { kuyruk.unshift(function () { kutuGoster(); }); ortuKapat(); }));
    var t = btn('bvm-btn' + (odul.tur === 'urun' ? ' ikincil' : ' altin'), 'Tamam', ortuKapat); d.appendChild(t);
    k.appendChild(d); ic.appendChild(k); coinYaz(); setTimeout(function () { if (t.isConnected) t.focus({ preventScroll: true }); }, 50);
  }
  function odulGoster(odul, ustyazi) {
    ortuAc(function () {
      var o = ortuKur('kutu patladi duz-odul ' + nadirSinif(odul.nadir || 'siradan'));
      ses(odul.tur === 'coin' ? 'coin' : odul.nadir === 'siradan' ? 'cin' : 'cin-' + odul.nadir); konfeti(o.kon, 90, odul.nadir);
      odulKarti(o.ic, odul, ustyazi); if (odul.tur === 'urun') uc().catch(function () {});
    });
  }
  function paketGoster(id) {
    ortuAc(function () {
      var p = I.hediyeler().filter(function (x) { return x.id === id; })[0]; if (!p) return;
      var o = ortuKur('paket');
      var paket = btn('bvm-paket-buyuk', '🎁', function () {
        var a = I.hediyeAc(id); if (!a) return ortuKapat();
        o.ic.textContent = ''; o.el.classList.add('patladi', 'n-nadir'); ses('pop'); ses('cin'); konfeti(o.kon, 100);
        ekle(o.ic, h('p', '', a.kimden + ' diyor ki:'), h('h2', '', a.mesaj || 'Senin için!'), h('div', 'bvm-dev-para'), h('h2', '', '+' + para(a.coin) + ' coin'), btn('bvm-btn altin', 'Teşekkürler', ortuKapat)); coinYaz();
      });
      paket.setAttribute('aria-label', 'Paketi aç');
      ekle(o.ic, h('h2', '', p.kimden + ' sana bir şey gönderdi'), paket, h('p', 'bvm-dokun', 'Dokun ve aç!')); paket.focus();
    });
  }
  var konfetiler = [];
  function konfeti(tv, n, nadir) {
    if (azHareket) return;
    tv.width = kok.innerWidth; tv.height = kok.innerHeight;
    var r = nadir === 'efsane' ? ['#ffd23f', '#ffb000', '#fff3b0', '#ff8a3d'] : nadir === 'nadir' ? ['#3d8bff', '#7fc4ff', '#ffffff', '#b69cff'] : ['#ff7fa8', '#ffd23f', '#5fe0b0', '#6bb8ff', '#b69cff'];
    var l = []; for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, hz = 250 + Math.random() * 600; l.push({ x: tv.width / 2, y: tv.height * 0.48, vx: Math.cos(a) * hz * Math.min(1, tv.width / 600 + 0.25), vy: Math.sin(a) * hz, a: Math.random() * 6, va: (Math.random() - 0.5) * 14, w: 6 + Math.random() * 7, c: r[i % r.length], o: 2.6 + Math.random() }); }
    konfetiler.push({ tv: tv, l: l });
  }
  function konfetiCiz(dt) {
    konfetiler = konfetiler.filter(function (k) {
      var x = k.tv.getContext('2d'), canli = 0; x.clearRect(0, 0, k.tv.width, k.tv.height);
      k.l.forEach(function (p) {
        p.o -= dt; if (p.o <= 0 || !k.tv.isConnected) return; canli++;
        p.vy += 620 * dt; p.vx *= 1 - 1.1 * dt; p.vy *= 1 - 0.9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
        x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.min(1, p.o); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.w * 0.3, p.w, p.w * 0.6 * Math.abs(Math.cos(p.a * 1.7)) + 1); x.restore();
      });
      return canli > 0;
    });
  }
  function kutuCiz(dt, t) {
    if (!kutu || !kutu.model) return;
    var m = kutu.model, u = (kutu.t += dt), g = m.g;
    g.rotation.set(0, -0.3, 0); g.position.set(0, 0, 0); g.scale.set(1, 1, 1); m.kapak.position.set(0, 0.7, 0); m.kapak.rotation.set(0, 0, 0);
    if (kutu.asama === 'bekle') {
      var z = (t % 1.5) / 1.5, zip = z < 0.45 ? Math.sin(z / 0.45 * Math.PI) : 0, ez = z >= 0.45 && z < 0.65 ? Math.sin((z - 0.45) / 0.2 * Math.PI) : 0;
      g.position.y = zip * 0.28 + (u < 0.5 ? (1 - u / 0.5) * (1 - u / 0.5) * 2 : 0);
      g.scale.set(1 + ez * 0.14 - zip * 0.05, 1 - ez * 0.16 + zip * 0.08, 1 + ez * 0.14 - zip * 0.05);
      g.rotation.z = z > 0.7 ? Math.sin(t * 34) * 0.06 : 0; g.rotation.y = -0.3 + Math.sin(t * 0.8) * 0.2;
    } else if (kutu.asama === 'titre') {
      g.rotation.z = Math.sin(u * 55) * (0.05 + u * 0.12); g.position.x = Math.sin(u * 71) * u * 0.07;
      g.scale.set(1 + u * 0.14, 1 - u * 0.12, 1 + u * 0.14); m.kapak.position.y = 0.7 + Math.abs(Math.sin(u * 40)) * u * 0.08;
    } else {
      m.kapak.position.set(u * 1.1, 0.7 + u * 3.2 - u * u * 2.4, -u * 0.4); m.kapak.rotation.set(u * 3, 0, -u * 5);
      var s = 1 + Math.sin(Math.min(1, u * 3) * Math.PI) * 0.18; g.scale.set(s, 2 - s, s); g.position.y = -Math.min(0.55, u * 0.9);
    }
    ciz(kutu.tv, g, { p: [0, 1.5, 4.2], h: [0, 0.62, 0], fov: 30 });
  }

  /* ---------- tek çizim döngüsü ---------- */
  var sayacSon = 0;
  function acikMi() { return (kokEl && !kokEl.hidden) || !!ortu; }
  function basla() { if (!dongu) { son = performance.now(); dongu = requestAnimationFrame(kare); } }
  function kare(z) {
    dongu = acikMi() ? requestAnimationFrame(kare) : 0; if (!dongu) return;
    var dt = Math.max(0.001, Math.min(0.05, (z - son) / 1000)), t = z / 1000; son = z;
    konfetiCiz(dt); kol(z);
    if (z - sayacSon > 5000) { sayacSon = z; var yenile = false; doc.querySelectorAll('.bvm-say').forEach(function (e) { var k = e.dataset.son - Date.now(); if (k <= 0) yenile = true; else e.textContent = e.dataset.on + sure(k) + e.dataset.ek; }); if (yenile && !ortu) ciz_(); }
    if (!R) return;
    kutuCiz(dt, t);
    if (ortu) { var ot = ortu.querySelector('.bvm-odul-tuval'); if (ot) urunCiz(ot, ot.dataset.id, t, true); return; }
    if (sahneTuval) {
      var d = Math.min(2, kok.devicePixelRatio || 1), w = Math.round(sahneTuval.clientWidth * d), y = Math.round(sahneTuval.clientHeight * d);
      if (sahneTuval.width !== w || sahneTuval.height !== y) { sahneTuval.width = w; sahneTuval.height = y; }
      deneCiz(sahneTuval, t, dt);
    }
    // ürünler: görünenler sırayla çizilir (yavaş cihazda kare süresi korunur)
    var g = govde.getBoundingClientRect(), hepsi = kahraman ? [kahraman].concat(kartlar) : kartlar;
    var gorunen = hepsi.filter(function (c) { var r = c.getBoundingClientRect(); return r.bottom > g.top && r.top < g.bottom; });
    var bos = gorunen.filter(function (c) { return !c.dataset.cizildi; }), basT = performance.now(), i = 0;
    while (i < bos.length && performance.now() - basT < 14) { urunCiz(bos[i], bos[i].dataset.id, t, false); bos[i].dataset.cizildi = 1; i++; }
    if (!bos.length && !azHareket) for (i = 0; i < gorunen.length && i < 4 && performance.now() - basT < 8; i++) { var c = gorunen[sira++ % gorunen.length]; urunCiz(c, c.dataset.id, t, true); }
  }

  /* ---------- market düğmesi ---------- */
  var dugmeler = [];
  function dugme(hedef, sec) {
    var b = btn('bvm-dugme', null, function () { ses('tik'); ac_((sec && sec.sekme) || 'vitrin'); });
    var p = h('i', 'bvm-para buyuk'), y = h('span', 'bvm-dugme-yazi'), ad = h('b', '', 'Market'), c = h('small');
    ekle(y, ad, c); ekle(b, p, y, h('span', 'bvm-yeni', 'Yeni'), h('span', 'bvm-yildiz', '★'), h('span', 'bvm-adet'));
    (hedef || doc.body).appendChild(b); dugmeler.push(b); dugmeleriYenile();
    return b;
  }
  function dugmeleriYenile() {
    var r = I.rozet();
    dugmeler.forEach(function (b) {
      b.querySelector('small').textContent = para(r.coin) + ' coin';
      b.querySelector('.bvm-yeni').hidden = !r.yeni; b.querySelector('.bvm-yildiz').hidden = !r.yildiz;
      var a = b.querySelector('.bvm-adet'); a.hidden = !r.bekleyen; a.textContent = '🎁 ' + r.bekleyen;
      b.setAttribute('aria-label', 'Market, ' + r.coin + ' coin' + (r.yeni ? ', yeni ürün var' : '') + (r.bekleyen ? ', ' + r.bekleyen + ' kutu veya hediye bekliyor' : ''));
    });
  }
  I.olay(function (e) {
    dugmeleriYenile();
    if (e.tur === 'coin') coinYaz();
    if (!AYAR.otoKutlama) return;
    if (e.tur === 'seviye') seviyeGoster(e.seviye);
    else if (e.tur === 'hedef' && e.odul.tur !== 'kutu') odulGoster(e.odul, 'Hedef tamam: ' + e.odul.hedef);
    else if (e.tur === 'hediye' && acikMi() && !ortu) ciz_();
  });
  doc.addEventListener('keydown', function (e) {
    if (!acikMi()) return;
    var ok = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (e.key === 'Escape') { e.stopImmediatePropagation(); geri(); }
    else if (ok && !/^(INPUT|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); e.stopImmediatePropagation(); yuru(ok[0], ok[1]); }
  }, true);

  kok.BVMarket = {
    ayarla: function (a) { for (var k in a) AYAR[k] = a[k]; },
    dugme: dugme, ac: ac_, kapat: kapat, acik: acikMi, kutuGoster: kutuGoster, odulGoster: odulGoster, seviyeGoster: seviyeGoster, paketGoster: paketGoster, ses: ses,
    yenile: function () { dugmeleriYenile(); if (kokEl && !kokEl.hidden) ciz_(); }
  };
})(window);
