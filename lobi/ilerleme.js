/* BV ilerleme: seviye, xp, coin, aksesuarlar, hedefler, sezon yolu, seri, kutular, hediyeler.
   Coin ve puan AYNI `bv_eco` kaydında (coins, pts); geri kalan her şey `bv_iler` içinde.
   bv_eco'nun diğer alanlarına (owned, equipped ...) dokunulmaz. Ödüller yalnız görünüştür. */
(function (kok) {
  'use strict';
  var ANAHTAR = 'bv_iler', ECO = 'bv_eco', SERI = 'bv_streak';
  /* Uygulama seviyesi kendi XP'sinden hesaplanır (bv_iler.xp); her seviye biraz daha uzun sürer.
     İlk açılışta eski seviye (1 + floor(pts/250)) korunur. */
  function gerekXp(n) { return Math.min(800, 200 + (n - 1) * 50); }
  function esikXp(n) { var t = 0; for (var i = 1; i < n; i++) t += gerekXp(i); return t; }
  var UNVAN = [[1, 'Çaylak'], [3, 'Oyuncu'], [6, 'Hevesli'], [10, 'Usta'], [15, 'Şampiyon'], [20, 'Efsane'], [30, 'Babavance']];
  function unvan(sv) { return UNVAN.filter(function (u) { return u[0] <= sv; }).pop()[1]; }
  function coinBonus(sv) { return Math.min(30, sv - 1); } // yüzde
  /* bu eşyalar parayla da seviye ister */
  var KILIT = { ses_fanfar: 4, boy_zincir: 6, yol_bulut: 8, sir_pelerin_gece: 10, sir_kanat_melek: 12, sap_tac: 15, sir_roket: 18 };

  var KATEGORI = [
    { id: 'sapka', ad: 'Şapka', ikon: '🎩' }, { id: 'gozluk', ad: 'Gözlük', ikon: '👓' },
    { id: 'boyun', ad: 'Boyun', ikon: '🧣' }, { id: 'sirt', ad: 'Sırt', ikon: '🎒' },
    { id: 'ses', ad: 'Ses efekti', ikon: '🔔' }, { id: 'yoldas', ad: 'Yoldaş', ikon: '🐝' }
  ];
  var NADIR = { siradan: { ad: 'Sıradan', renk: '#8fa3ad' }, nadir: { ad: 'Nadir', renk: '#3d8bff' }, efsane: { ad: 'Efsane', renk: '#f2ac12' } };

  // [id, kategori, ad, nadirlik, fiyat, bayrak]  bayrak: 'yeni' | 'evrim'
  var URUN = [
    ['sap_hasir', 'sapka', 'Hasır Şapka', 'siradan', 200], ['sap_parti', 'sapka', 'Parti Şapkası', 'siradan', 150],
    ['sap_kulaklik', 'sapka', 'Müzik Kulaklığı', 'nadir', 600], ['sap_noel', 'sapka', 'Yılbaşı Şapkası', 'siradan', 250, 'yeni'],
    ['sap_silindir', 'sapka', 'Silindir Şapka', 'nadir', 650], ['sap_kovboy', 'sapka', 'Kovboy Şapkası', 'nadir', 600],
    ['sap_sihirbaz', 'sapka', 'Sihirbaz Külahı', 'nadir', 800], ['sap_cicek', 'sapka', 'Çiçek Tacı', 'siradan', 300],
    ['sap_asci', 'sapka', 'Aşçı Şapkası', 'siradan', 250], ['sap_korsan', 'sapka', 'Korsan Şapkası', 'nadir', 750],
    ['sap_pervane', 'sapka', 'Pervaneli Şapka', 'nadir', 700, 'yeni'], ['sap_mantar', 'sapka', 'Mantar Şapka', 'siradan', 350],
    ['sap_tac', 'sapka', 'Kraliyet Tacı', 'efsane', 3000],
    ['goz_gunes', 'gozluk', 'Güneş Gözlüğü', 'siradan', 250], ['goz_monokl', 'gozluk', 'Monokl', 'nadir', 550],
    ['goz_yuvarlak', 'gozluk', 'Yuvarlak Gözlük', 'siradan', 150], ['goz_kalp', 'gozluk', 'Kalp Gözlük', 'siradan', 300],
    ['goz_yildiz', 'gozluk', 'Yıldız Gözlük', 'nadir', 650], ['goz_kayak', 'gozluk', 'Kayak Maskesi', 'nadir', 700, 'yeni'],
    ['boy_atki_kirmizi', 'boyun', 'Kırmızı Atkı', 'siradan', 200], ['boy_atki_cizgili', 'boyun', 'Çizgili Atkı', 'siradan', 250],
    ['boy_papyon', 'boyun', 'Papyon', 'siradan', 150], ['boy_zincir', 'boyun', 'Altın Zincir', 'efsane', 1800],
    ['boy_kravat', 'boyun', 'Puantiyeli Kravat', 'siradan', 200], ['boy_bandana', 'boyun', 'Bandana', 'siradan', 180],
    ['boy_madalya', 'boyun', 'Şampiyon Madalyası', 'nadir', 900], ['boy_lei', 'boyun', 'Çiçek Kolye', 'nadir', 500],
    ['sir_pelerin_kirmizi', 'sirt', 'Kahraman Pelerini', 'nadir', 850], ['sir_pelerin_gece', 'sirt', 'Yıldızlı Gece Pelerini', 'efsane', 2200],
    ['sir_canta', 'sirt', 'Sırt Çantası', 'siradan', 300], ['sir_kanat_melek', 'sirt', 'Melek Kanadı', 'efsane', 2500],
    ['sir_kanat_kelebek', 'sirt', 'Kelebek Kanadı', 'nadir', 900], ['sir_forma', 'sirt', '10 Numara Forma', 'siradan', 350],
    ['sir_gitar', 'sirt', 'Sırtta Gitar', 'nadir', 750], ['sir_roket', 'sirt', 'Jet Çantası', 'efsane', 2800, 'yeni'],
    ['ses_tada', 'ses', 'Ta-daa!', 'siradan', 200], ['ses_trombon', 'ses', 'Hüzünlü Trombon', 'siradan', 250],
    ['ses_zil', 'ses', 'Peri Zili', 'nadir', 500], ['ses_duduk', 'ses', 'Parti Düdüğü', 'siradan', 180],
    ['ses_fanfar', 'ses', 'Şampiyon Borusu', 'efsane', 1500],
    ['yol_ari', 'yoldas', 'Vızvız Arı', 'nadir', 800], ['yol_civciv', 'yoldas', 'Minik Civciv', 'nadir', 700],
    ['yol_kelebek', 'yoldas', 'Mavi Kelebek', 'siradan', 350], ['yol_balon', 'yoldas', 'Kalp Balon', 'siradan', 250],
    ['yol_fare', 'yoldas', 'Peynirci Fare', 'nadir', 750], ['yol_bulut', 'yoldas', 'Mutlu Bulut', 'efsane', 2000],
    ['yol_ugur', 'yoldas', 'Uğur Böceği', 'siradan', 300],
    ['evrim_atki', 'boyun', 'Usta Atkısı', 'nadir', 0, 'evrim'], ['evrim_pelerin', 'sirt', 'Efsane Pelerini', 'efsane', 0, 'evrim'],
    ['evrim_tac', 'sapka', 'Işıklı Taç', 'efsane', 0, 'evrim']
  ].map(function (u) { return { id: u[0], kat: u[1], ad: u[2], nadir: u[3], fiyat: u[4], yeni: u[5] === 'yeni', evrim: u[5] === 'evrim' }; });
  var URUNLER = {}; URUN.forEach(function (u) { URUNLER[u.id] = u; });
  var EVRIM = [[5, 'evrim_atki'], [12, 'evrim_pelerin'], [20, 'evrim_tac']];
  var SERI_ODUL = [150, 250, 350, 500, 750, 1000, 2000];
  var HAYVAN = { ayi: 'Ağır Abi', boga: 'Boğa', kopek: 'Köpek', kedi: 'Kedi', tilki: 'Tilki', baykus: 'Baykuş', dinozor: 'Dinozor', maymun: 'Maymun', tavsan: 'Rüzgâr', penguen: 'Müdür Bey', kapibara: 'Rahat Reis', kartal: 'Kaptan', kurbaga: 'Vırvır', kizilpanda: 'Tarçın' };

  // Sezon bileti: ay başına 50 durak, her durak 120 XP, hepsi ücretsiz. 10, 25, 35 ve 50'de sezonun eşyası.
  var SEZON_ADIM = 120, SEZON = [], OZEL_DURAK = { 10: ['nadir', 400], 25: ['nadir', 600], 35: ['efsane', 1200], 50: ['efsane', 2000] };
  for (var s = 1; s <= 50; s++) SEZON.push(OZEL_DURAK[s] ? { tur: 'urun', nadir: OZEL_DURAK[s][0], yedek: OZEL_DURAK[s][1] }
    : s % 5 === 0 ? { tur: 'kutu', kutu: s === 20 || s === 40 || s === 45 ? 'buyuk' : 'normal' } : { tur: 'coin', coin: 50 + s * 8 });
  function sezonUrunu(no) { var l = URUN.filter(function (u) { return !u.evrim && u.nadir === SEZON[no - 1].nadir; }); var verilen = []; Object.keys(OZEL_DURAK).map(Number).filter(function (n) { return n < no; }).forEach(function (n) { verilen.push(sezonUrunu(n).id); }); var k = l.filter(function (u) { return verilen.indexOf(u.id) < 0; }); if (k.length) l = k; return l[karma('sezon' + ayKey() + no) % l.length]; }

  var HEDEF_OYNA = ['sapka', 'gozluk', 'boyun', 'yoldas', 'sirt', 'ses'];

  /* ---------- depolama ---------- */
  function oku(k) { try { var v = JSON.parse(kok.localStorage.getItem(k)); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function yaz(k, v) { try { kok.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function sayi(v, vars) { v = Number(v); return isFinite(v) && v >= 0 ? Math.floor(v) : (vars || 0); }
  function nesne(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function dizi(v) { return Array.isArray(v) ? v : []; }
  function metin(v, n) { return typeof v === 'string' ? v.slice(0, n) : ''; }

  function eco() {
    var e = oku(ECO);
    e.coins = e.coins === undefined ? 500 : sayi(e.coins, 500);
    e.pts = sayi(e.pts);
    return e;
  }
  function seviyeHesap(xp) { var n = 1; while (xp >= gerekXp(n)) { xp -= gerekXp(n); n++; } return n; }

  function gunKey(d) { d = d || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); } // bv_streak ile aynı biçim
  function ayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1); }
  function geceyeKalan() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n; }
  function karma(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1274126177); return (h ^ (h >>> 16)) >>> 0; }

  function durum() {
    var h = oku(ANAHTAR), d = {};
    d.hayvan = HAYVAN[h.hayvan] ? h.hayvan : 'ayi';
    d.sahip = dizi(h.sahip).filter(function (id, i, a) { return URUNLER[id] && a.indexOf(id) === i; });
    d.giyili = {};
    var g = nesne(h.giyili);
    KATEGORI.forEach(function (k) { var id = g[k.id]; if (URUNLER[id] && URUNLER[id].kat === k.id && d.sahip.indexOf(id) >= 0) d.giyili[k.id] = id; });
    d.kutular = dizi(h.kutular).filter(function (x) { return x && typeof x === 'object'; }).slice(-60)
      .map(function (x) { return { tur: x.tur === 'buyuk' || x.tur === 'gunluk' ? x.tur : 'normal', neden: metin(x.neden, 40) }; });
    d.xp = h.xp === undefined ? esikXp(1 + Math.floor(eco().pts / 250)) : sayi(h.xp);
    d.ilkGalibiyet = metin(h.ilkGalibiyet, 12);
    d.sonSeviye = sayi(h.sonSeviye);
    d.bekleyenSeviye = sayi(h.bekleyenSeviye);
    var st = nesne(h.stat);
    d.stat = { oyun: sayi(st.oyun), galibiyet: sayi(st.galibiyet), oyunlar: {} };
    Object.keys(nesne(st.oyunlar)).slice(0, 120).forEach(function (k) { var o = nesne(st.oyunlar[k]); d.stat.oyunlar[k] = { o: sayi(o.o), g: sayi(o.g) }; });
    var hd = nesne(h.hedef);
    d.hedef = { oynaNo: sayi(hd.oynaNo), oynaBaz: Math.min(sayi(hd.oynaBaz), d.stat.oyun), kazanBaz: Math.min(sayi(hd.kazanBaz), d.stat.galibiyet) };
    var sz = nesne(h.sezon);
    d.sezon = sz.id === ayKey() ? { id: sz.id, xp: sayi(sz.xp), alinan: dizi(sz.alinan).map(Number) } : { id: ayKey(), xp: 0, alinan: [] };
    d.gunlukKutu = metin(h.gunlukKutu, 12);
    d.gizli = metin(h.gizli, 12);
    d.gorulen = dizi(h.gorulen).filter(function (x) { return typeof x === 'string'; });
    d.gunGorulen = metin(h.gunGorulen, 12);
    d.hediyeler = dizi(h.hediyeler).filter(function (x) { return x && typeof x === 'object' && x.id; }).slice(-30);
    d.alinanHediye = dizi(h.alinanHediye).slice(-100);
    return d;
  }
  function kaydet(d) { yaz(ANAHTAR, d); }

  /* ---------- olaylar ---------- */
  var dinleyiciler = [];
  function yay(tur, veri) {
    var o = veri || {}; o.tur = tur;
    dinleyiciler.slice().forEach(function (f) { try { f(o); } catch (e) { if (kok.console) console.error(e); } });
  }
  function coinGoster(c) {
    if (!kok.document) return;
    var a = document.getElementById('topCoinVal'), b = document.getElementById('wsCoinVal'), g = document.getElementById('gsCoinPill');
    if (a) a.textContent = c.toLocaleString('tr-TR');
    if (b) b.textContent = '🪙 ' + c.toLocaleString('tr-TR');
    if (g) g.textContent = '🪙 ' + c.toLocaleString('tr-TR');
  }
  function coinDegistir(n, neden) {
    var e = eco(); e.coins = Math.max(0, e.coins + Math.round(n)); yaz(ECO, e); coinGoster(e.coins);
    yay('coin', { miktar: Math.round(n), toplam: e.coins, neden: neden || '' });
    return e.coins;
  }

  /* ---------- ürün ---------- */
  function sahipMi(id, d) { return (d || durum()).sahip.indexOf(id) >= 0; }
  function ver(id, d) { // d verilirse kaydetmeyi çağıran yapar
    var k = d || durum(); if (!URUNLER[id] || k.sahip.indexOf(id) >= 0) return false;
    k.sahip.push(id); if (!d) kaydet(k); return true;
  }
  function gunUrunu() {
    var h = karma('urun' + gunKey()), l = URUN.filter(function (u) { return !u.evrim; });
    var u = l[h % l.length], indirim = [25, 30, 40][(h >>> 8) % 3];
    return { urun: u, indirim: indirim, fiyat: Math.round(u.fiyat * (100 - indirim) / 1000) * 10, kalanMs: geceyeKalan() };
  }
  function fiyat(id) { var g = gunUrunu(); return g.urun.id === id ? g.fiyat : (URUNLER[id] ? URUNLER[id].fiyat : 0); }
  function satinAl(id) {
    var u = URUNLER[id], d = durum(), f = fiyat(id);
    if (!u || u.evrim) return { tamam: false, neden: 'yok' };
    if (KILIT[id] > seviyeHesap(d.xp)) return { tamam: false, neden: 'seviye', gerekli: KILIT[id] };
    if (sahipMi(id, d)) return { tamam: false, neden: 'var' };
    if (eco().coins < f) return { tamam: false, neden: 'coin', eksik: f - eco().coins };
    d.sahip.push(id); d.giyili[u.kat] = id; kaydet(d); coinDegistir(-f, 'market:' + id);
    yay('giyili', { giyili: d.giyili });
    return { tamam: true, fiyat: f };
  }
  function giy(id) {
    var u = URUNLER[id], d = durum(); if (!u || !sahipMi(id, d)) return false;
    d.giyili[u.kat] = id; kaydet(d); yay('giyili', { giyili: d.giyili }); return true;
  }
  function cikar(kat) { var d = durum(); delete d.giyili[kat]; kaydet(d); yay('giyili', { giyili: d.giyili }); }

  /* ---------- kutular ---------- */
  function kutuEkle(d, tur, neden) { d.kutular.push({ tur: tur, neden: neden }); }
  function rastgeleUrun(d, nadir, kat) {
    var l = URUN.filter(function (u) { return !u.evrim && d.sahip.indexOf(u.id) < 0 && (!nadir || u.nadir === nadir) && (!kat || u.kat === kat); });
    return l.length ? l[Math.floor(Math.random() * l.length)] : null;
  }
  function kutuAc(i) {
    var d = durum(); i = i || 0;
    var k = d.kutular[i]; if (!k) return null;
    d.kutular.splice(i, 1);
    var r = Math.random() * 100;
    var nadir = k.tur === 'buyuk' ? (r < 65 ? 'nadir' : 'efsane') : (r < 70 ? 'siradan' : r < 94 ? 'nadir' : 'efsane');
    var coinMu = Math.random() < (k.tur === 'buyuk' ? 0.1 : 0.35);
    var u = coinMu ? null : rastgeleUrun(d, nadir);
    var odul;
    if (u) { d.sahip.push(u.id); odul = { tur: 'urun', urun: u, nadir: u.nadir }; }
    else {
      var c = { siradan: 80, nadir: 250, efsane: 800 }[nadir];
      odul = { tur: 'coin', coin: c, nadir: nadir };
    }
    kaydet(d);
    if (odul.coin) coinDegistir(odul.coin, 'kutu');
    yay('odul', { odul: odul, kutu: k });
    return odul;
  }
  function gunlukKutuDurum() { var alindi = durum().gunlukKutu === gunKey(); return { hazir: !alindi, kalanMs: alindi ? geceyeKalan() : 0 }; }
  function gunlukKutuAl() {
    var d = durum(); if (d.gunlukKutu === gunKey()) return false;
    d.gunlukKutu = gunKey(); d.kutular.unshift({ tur: 'gunluk', neden: 'Günün gizemli kutusu' }); kaydet(d); yay('degisti'); return true;
  }

  /* ---------- seviye, xp, hedef ---------- */
  function kontrol() {
    var d = durum(), sv = seviyeHesap(d.xp), atlanan = 0, degisti = false, ilk = !d.sonSeviye;
    if (ilk) { d.sonSeviye = sv; degisti = true; }
    else if (sv > d.sonSeviye) {
      atlanan = sv - d.sonSeviye;
      for (var i = 0; i < Math.min(atlanan, 3); i++) kutuEkle(d, (sv - i) % 5 === 0 ? 'buyuk' : 'normal', 'Seviye ' + (sv - i));
      d.sonSeviye = sv; d.bekleyenSeviye = sv; degisti = true;
    }
    EVRIM.forEach(function (e) {
      if (sv >= e[0] && d.sahip.indexOf(e[1]) < 0) {
        d.sahip.push(e[1]); var k = URUNLER[e[1]].kat; if (!d.giyili[k]) d.giyili[k] = e[1]; degisti = true;
      }
    });
    if (degisti) kaydet(d);
    if (atlanan) yay('seviye', { seviye: sv, atlanan: atlanan });
    return sv;
  }
  function seviye() {
    var x = durum().xp, n = seviyeHesap(x);
    return { seviye: n, xp: x - esikXp(n), gerekli: gerekXp(n), toplam: x, unvan: unvan(n), bonus: coinBonus(n) };
  }
  function seviyeGoruldu() { var d = durum(); d.bekleyenSeviye = 0; kaydet(d); }
  function sezonEkle(d, n) { d.sezon.xp += n; d.xp += n; } // her XP hem seviyeye hem bilete yazılır
  function xp(n) {
    n = Math.round(Number(n)); if (!(n > 0)) return seviye();
    n = Math.min(n, 2000);
    var d = durum(), once = d.xp; sezonEkle(d, n); kaydet(d);
    yay('xp', { miktar: n, once: once, neden: [] }); kontrol(); return seviye();
  }
  function hedefKontrol(d) {
    var biten = [];
    if (d.stat.oyun - d.hedef.oynaBaz >= 5) {
      var kat = HEDEF_OYNA[d.hedef.oynaNo % HEDEF_OYNA.length];
      var u = rastgeleUrun(d, 'siradan', kat) || rastgeleUrun(d, null, kat);
      if (u) { d.sahip.push(u.id); biten.push({ tur: 'urun', urun: u, nadir: u.nadir, hedef: '5 oyun oyna' }); }
      else biten.push({ tur: 'coin', coin: 200, nadir: 'siradan', hedef: '5 oyun oyna' });
      d.hedef.oynaNo++; d.hedef.oynaBaz = d.stat.oyun;
    }
    if (d.stat.galibiyet - d.hedef.kazanBaz >= 3) {
      kutuEkle(d, 'normal', '3 galibiyet'); d.hedef.kazanBaz = d.stat.galibiyet;
      biten.push({ tur: 'kutu', hedef: '3 oyun kazan' });
    }
    return biten;
  }
  function hedefler() {
    var d = durum(), sv = seviye(), kat = HEDEF_OYNA[d.hedef.oynaNo % HEDEF_OYNA.length];
    var ad = { sapka: 'şapka', gozluk: 'gözlük', boyun: 'atkı/kolye', yoldas: 'yoldaş', sirt: 'sırt süsü', ses: 'ses efekti' }[kat];
    var o = d.stat.oyun - d.hedef.oynaBaz, g = d.stat.galibiyet - d.hedef.kazanBaz;
    var ev = EVRIM.filter(function (e) { return e[0] > sv.seviye; })[0];
    var l = [
      { id: 'oyna', ikon: '🎮', yazi: '5 oyun oyna, ' + ad + ' kazan', simdi: o, hedef: 5, kalan: 5 - o },
      { id: 'kazan', ikon: '🏆', yazi: '3 oyun kazan, kutu kazan', simdi: g, hedef: 3, kalan: 3 - g },
      { id: 'seviye', ikon: '⭐', yazi: 'Seviye ' + (sv.seviye + 1) + ' ol, kutu kazan', simdi: sv.xp, hedef: sv.gerekli, kalan: sv.gerekli - sv.xp, birim: 'XP' }
    ];
    if (ev) l.push({ id: 'evrim', ikon: '✨', yazi: 'Seviye ' + ev[0] + ': ' + URUNLER[ev[1]].ad, simdi: sv.seviye, hedef: ev[0], kalan: ev[0] - sv.seviye, birim: 'seviye' });
    return l;
  }
  /* Oyun bitince çağır. odul:false -> coin/XP'yi sayfa zaten bv_eco'ya yazdı; yalnız istatistik, hedef, sezon. */
  function oyunBitti(o) {
    o = nesne(o);
    var puan = Math.max(40, Math.min(600, Math.round(Number(o.puan) || 120))), coin = 0;
    var d = durum(), ad = metin(o.oyun, 40) || 'Oyun';
    d.stat.oyun++; if (o.kazandi) d.stat.galibiyet++;
    if (!/^(__proto__|constructor|prototype)$/.test(ad)) {
      var s = Object.prototype.hasOwnProperty.call(d.stat.oyunlar, ad) ? d.stat.oyunlar[ad] : (d.stat.oyunlar[ad] = { o: 0, g: 0 });
      s.o++; if (o.kazandi) s.g++;
    }
    var kazanilan = 40 + (o.kazandi ? 35 : 0) + Math.min(25, Math.round(puan / 20)), neden = [], once = d.xp;
    if (o.kazandi && d.ilkGalibiyet !== gunKey()) { d.ilkGalibiyet = gunKey(); kazanilan += 100; neden.push('Günün ilk galibiyeti +100'); }
    sezonEkle(d, kazanilan);
    var biten = hedefKontrol(d);
    kaydet(d);
    if (o.odul !== false) {
      coin = Math.round((Math.round(puan * 0.65) + (o.kazandi ? 60 : 20)) * (1 + coinBonus(seviyeHesap(once)) / 100));
      var e = eco(); e.pts += puan; yaz(ECO, e); coinDegistir(coin, 'oyun');
    }
    biten.forEach(function (b) { if (b.coin) coinDegistir(b.coin, 'hedef'); yay('hedef', { odul: b }); });
    yay('xp', { miktar: kazanilan, once: once, neden: neden, coin: coin });
    kontrol(); yay('degisti');
    return { puan: puan, coin: coin, xp: kazanilan, hedefler: biten };
  }

  /* ---------- sezon ---------- */
  function sezon() {
    var d = durum(), n = new Date();
    var AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    return { ad: AY[n.getMonth()] + ' Bileti', xp: d.sezon.xp, adim: SEZON_ADIM, kalanMs: new Date(n.getFullYear(), n.getMonth() + 1, 1) - n,
      duraklar: SEZON.map(function (x, i) { var no = i + 1, ac = d.sezon.xp >= no * SEZON_ADIM; return { no: no, tur: x.tur, coin: x.coin, kutu: x.kutu, urun: x.tur === 'urun' ? sezonUrunu(no) : null, yedek: x.yedek, acik: ac, alindi: d.sezon.alinan.indexOf(no) >= 0 }; }) };
  }
  function sezonAl(no) {
    var d = durum(), x = SEZON[no - 1];
    if (!x || d.sezon.xp < no * SEZON_ADIM || d.sezon.alinan.indexOf(no) >= 0) return null;
    d.sezon.alinan.push(no);
    var r = x;
    if (x.tur === 'kutu') kutuEkle(d, x.kutu, 'Sezon durağı ' + no);
    else if (x.tur === 'urun') { var u = sezonUrunu(no); if (d.sahip.indexOf(u.id) < 0) { d.sahip.push(u.id); r = { tur: 'urun', urun: u }; } else r = { tur: 'coin', coin: x.yedek }; }
    kaydet(d);
    if (r.coin) coinDegistir(r.coin, 'sezon');
    yay('degisti');
    return r;
  }

  /* ---------- seri (bv_streak, sitedeki eski seriyle ortak) ---------- */
  function gunFarki(a) {
    var p = String(a).split('-').map(Number); if (p.length !== 3 || !p[0]) return null;
    var n = new Date();
    return Math.round((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(p[0], p[1] - 1, p[2])) / 86400000);
  }
  function seri() {
    var s = oku(SERI), gun = sayi(s.day), fark = gunFarki(s.last), bugun = s.last === gunKey(), geri = false;
    if (!bugun && fark !== null && fark > 1 && gun > 0) { gun--; geri = true; } // gün kaçtı: yalnız bir adım geri
    var no = bugun ? ((Math.max(gun, 1) - 1) % 7) : gun % 7;
    return { gun: gun, sira: no, alindi: bugun, geriledi: geri, oduller: SERI_ODUL.slice(), kalanMs: bugun ? geceyeKalan() : 0 };
  }
  function seriAl() {
    var s = seri(); if (s.alindi) return null;
    yaz(SERI, { day: s.gun + 1, last: gunKey() });
    var coin = SERI_ODUL[s.sira], buyuk = s.sira === 6;
    var d = durum(), once = d.xp; if (buyuk) kutuEkle(d, 'buyuk', '7. gün büyük kutu'); sezonEkle(d, 50); kaydet(d);
    coinDegistir(coin, 'seri'); yay('xp', { miktar: 50, once: once, neden: ['Günlük seri'] }); kontrol(); yay('degisti');
    return { coin: coin, buyukKutu: buyuk, gun: s.sira + 1 };
  }

  /* ---------- salondaki gizli hediye ---------- */
  function gizliHediye(gun, yerSayisi) {
    gun = gun instanceof Date ? gunKey(gun) : (gun ? String(gun) : gunKey());
    var h = karma('gizli' + gun), c = [80, 100, 120, 150, 200][(h >>> 10) % 5];
    return { gun: gun, yer: h % (yerSayisi > 0 ? Math.floor(yerSayisi) : 10), odul: (h >>> 20) % 5 === 0 ? { tur: 'kutu' } : { tur: 'coin', coin: c }, alindi: durum().gizli === gun };
  }
  function gizliHediyeAl() { // yalnız bugünün hediyesi
    var g = gizliHediye(); if (g.alindi) return null;
    var d = durum(); d.gizli = g.gun; if (g.odul.tur === 'kutu') kutuEkle(d, 'normal', 'Gizli hediye'); kaydet(d);
    if (g.odul.coin) coinDegistir(g.odul.coin, 'gizli');
    yay('degisti'); return g.odul;
  }

  /* ---------- hediye gönderme / alma ---------- */
  var HEDIYE_COIN = [50, 100, 250];
  var ag = { gonder: null, arkadaslar: null }; // lobi doldurur
  function hediyeGonder(kime, p) {
    p = nesne(p);
    var coin = Number(p.coin), mesaj = metin(p.mesaj, 80);
    if (HEDIYE_COIN.indexOf(coin) < 0) return { tamam: false, neden: 'miktar' };
    if (!ag.gonder) return { tamam: false, neden: 'oda' };
    if (eco().coins < coin) return { tamam: false, neden: 'coin' };
    var paket = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), kimden: adim(), coin: coin, mesaj: mesaj };
    try { if (ag.gonder(kime, paket) === false) return { tamam: false, neden: 'oda' }; } catch (e) { return { tamam: false, neden: 'oda' }; }
    coinDegistir(-coin, 'hediye');
    return { tamam: true, paket: paket };
  }
  function hediyeGeldi(p) { // ağdan gelen paket güvenilmez: her alan sınırlanır
    p = nesne(p);
    var id = metin(p.id, 24), coin = Number(p.coin), d = durum();
    if (!id || HEDIYE_COIN.indexOf(coin) < 0 || d.alinanHediye.indexOf(id) >= 0) return false;
    d.alinanHediye.push(id);
    d.hediyeler.push({ id: id, kimden: metin(p.kimden, 20) || 'Bir arkadaşın', coin: coin, mesaj: metin(p.mesaj, 80) });
    kaydet(d); yay('hediye', { paket: d.hediyeler[d.hediyeler.length - 1] }); return true;
  }
  function hediyeAc(id) {
    var d = durum(), p = d.hediyeler.filter(function (x) { return x.id === id; })[0]; if (!p) return null;
    d.hediyeler = d.hediyeler.filter(function (x) { return x !== p; }); kaydet(d);
    if (HEDIYE_COIN.indexOf(p.coin) >= 0) coinDegistir(p.coin, 'hediye');
    yay('degisti'); return p;
  }

  /* ---------- profil, turnuva, market rozeti ---------- */
  function adim() { try { return String(kok.localStorage.getItem('dc_name') || 'Oyuncu').slice(0, 20); } catch (e) { return 'Oyuncu'; } }
  function profil() {
    var d = durum(), sv = seviye(), en = null;
    Object.keys(d.stat.oyunlar).forEach(function (k) { var o = d.stat.oyunlar[k]; if (o.g > 0 && (!en || o.g > en.g)) en = { ad: k, g: o.g }; });
    return { ad: adim(), hayvan: d.hayvan, hayvanAd: HAYVAN[d.hayvan], seviye: sv.seviye, kupa: d.stat.galibiyet, oyun: d.stat.oyun, enCok: en, koleksiyon: d.sahip.length, toplamUrun: URUN.length,
      evrim: EVRIM.map(function (e) { return { seviye: e[0], urun: URUNLER[e[1]], acik: sv.seviye >= e[0] }; }) };
  }
  function turnuva() { // her Cuma 21:00, 2 saat sürer
    var n = new Date(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate() + ((5 - n.getDay() + 7) % 7), 21, 0, 0);
    if (n - t >= 7200000) t.setDate(t.getDate() + 7);
    return { basladi: n >= t, kalanMs: Math.max(0, t - n), zaman: t };
  }
  function rozet() {
    var d = durum(), c = eco().coins, g = gunUrunu();
    return { coin: c,
      yeni: URUN.some(function (u) { return u.yeni && d.gorulen.indexOf(u.id) < 0 && d.sahip.indexOf(u.id) < 0; }) || d.gunGorulen !== gunKey(),
      yildiz: URUN.some(function (u) { return !u.evrim && !(KILIT[u.id] > seviyeHesap(d.xp)) && d.sahip.indexOf(u.id) < 0 && (g.urun.id === u.id ? g.fiyat : u.fiyat) <= c; }),
      bekleyen: d.kutular.length + d.hediyeler.length + (d.gunlukKutu === gunKey() ? 0 : 1) };
  }
  function goruldu() { var d = durum(); d.gunGorulen = gunKey(); URUN.forEach(function (u) { if (u.yeni && d.gorulen.indexOf(u.id) < 0) d.gorulen.push(u.id); }); kaydet(d); }

  if (kok.addEventListener) kok.addEventListener('storage', function (e) { if (e.key === ANAHTAR || e.key === ECO) yay('degisti'); });

  kok.BVIler = {
    KATEGORI: KATEGORI, KILIT: KILIT, UNVAN: UNVAN, gerekXp: gerekXp, esikXp: esikXp, seviyeHesap: seviyeHesap, NADIR: NADIR, URUN: URUN, HAYVAN: HAYVAN, HEDIYE_COIN: HEDIYE_COIN,
    urun: function (id) { return URUNLER[id] || null; },
    durum: durum,
    coin: function (n, neden) { return n === undefined ? eco().coins : coinDegistir(Number(n) || 0, neden); },
    xp: xp, seviye: seviye, seviyeGoruldu: seviyeGoruldu, kontrol: kontrol,
    oyunBitti: oyunBitti, hedefler: hedefler,
    sahipMi: function (id) { return sahipMi(id); }, ver: function (id) { return ver(id); }, satinAl: satinAl, fiyat: fiyat, gunUrunu: gunUrunu,
    giy: giy, cikar: cikar, giyili: function () { return durum().giyili; },
    hayvan: function (h) { var d = durum(); if (h && HAYVAN[h]) { d.hayvan = h; kaydet(d); yay('degisti'); } return d.hayvan; },
    kutular: function () { return durum().kutular; }, kutuAc: kutuAc, gunlukKutuDurum: gunlukKutuDurum, gunlukKutuAl: gunlukKutuAl,
    sezon: sezon, sezonAl: sezonAl, seri: seri, seriAl: seriAl,
    gizliHediye: gizliHediye, gizliHediyeAl: gizliHediyeAl,
    ag: ag, hediyeGonder: hediyeGonder, hediyeGeldi: hediyeGeldi, hediyeAc: hediyeAc, hediyeler: function () { return durum().hediyeler; },
    profil: profil, turnuva: turnuva, rozet: rozet, goruldu: goruldu,
    olay: function (f) { if (typeof f === 'function') dinleyiciler.push(f); return function () { var i = dinleyiciler.indexOf(f); if (i >= 0) dinleyiciler.splice(i, 1); }; }
  };
  kontrol();
})(typeof window !== 'undefined' ? window : globalThis);
