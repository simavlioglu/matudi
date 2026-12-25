/* ARKADAŞLAR: yalnız takma adla hesap. Sunucu yok: açık olan her uygulama PeerJS'te "babavance-ark-<takma ad>" kimliğiyle bekler,
   arkadaşlar birbirine bağlanıp durumu (lobide mi, oda kodu) sorar. Durum yalnız listendeki kişilere söylenir. Parola yoktur. */
(function () {
'use strict';
var U = window.BVUygulama, doc = document; if (!U || !window.Peer) return;
var ON = 'babavance-ark-', ben = null, peer = null, hazir = false, durum = {}, panel = null, zaman = 0, sonDurt = {};
var $ = function (i) { return doc.getElementById(i); };
function h(e, c, y) { var x = doc.createElement(e); if (c) x.className = c; if (y != null) x.textContent = y; return x; }
function ekle(e) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) e.appendChild(arguments[i]); return e; }
function btn(c, y, f) { var b = h('button', c, y); b.type = 'button'; b.onclick = f; return b; }
/* takma ad: harf, rakam, alt çizgi; kimlikte Türkçe harfler sadeleşir */
function sade(n) { return String(n || '').toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/[^a-z0-9_]/g, '').slice(0, 14); }
var temiz = function (s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n || 14); };
function oku() { try { return JSON.parse(localStorage.getItem('bv_ark')) || {}; } catch (e) { return {}; } }
var V = oku(); ['liste', 'gelen', 'giden', 'son'].forEach(function (k) { if (!Array.isArray(V[k])) V[k] = []; });
function yaz() { try { localStorage.setItem('bv_ark', JSON.stringify(V)); } catch (e) { } }
var bul = function (L, n) { return L.filter(function (x) { return sade(x) === sade(n); })[0]; };
var at = function (L, n) { for (var i = L.length - 1; i >= 0; i--) if (sade(L[i]) === sade(n)) L.splice(i, 1); };
ben = V.nick && sade(V.nick).length >= 3 ? V.nick : null;

function benimDurum() {
  var o = U.oyunda && window.BVOyunAdi ? BVOyunAdi(U.oyunda) : U.oyunda ? 'Oyunda' : '';
  return { t: 'durum', kim: ben, ad: U.ayar.ad || ben, oda: U.bagli ? U.kod : '', n: U.uye.size || 1, oyun: o, sv: window.BVIler ? BVIler.seviye().seviye : 1 };
}
function bildir(y, dugme, f) {
  var k = h('div', 'ark-bildirim'); k.setAttribute('role', 'alert'); k.appendChild(h('b', '', y));
  var s = h('div'); if (dugme) s.appendChild(btn('ark-d sari', dugme, function () { k.remove(); f(); })); s.appendChild(btn('ark-d', 'Kapat', function () { k.remove(); })); k.appendChild(s); doc.body.appendChild(k);
  while (doc.querySelectorAll('.ark-bildirim').length > 2) doc.querySelector('.ark-bildirim').remove();
  if (window.BVSes) BVSes.cal('geldi'); setTimeout(function () { k.remove(); }, 15000);
}
function yolla(kime, m, cevap) {
  if (!hazir) return false;
  var c = peer.connect(ON + sade(kime), { reliable: true }), bitti = setTimeout(kapat, 7000);
  function kapat() { clearTimeout(bitti); try { c.close(); } catch (e) { } }
  c.on('open', function () { c.send(JSON.stringify(m)); if (!cevap) setTimeout(kapat, 1500); });
  c.on('data', function (s) { var r; try { r = JSON.parse(String(s).slice(0, 600)); } catch (e) { return; } if (cevap) cevap(r); kapat(); });
  return true;
}
function gelenMesaj(c, m) {
  var kim = temiz(m && m.kim); if (!ben || sade(kim).length < 3 || sade(kim) === sade(ben)) return;
  if (m.t === 'sor') { c.send(JSON.stringify(bul(V.liste, kim) ? benimDurum() : { t: 'yabanci' })); return; }
  if (m.t === 'istek') { if (bul(V.liste, kim)) return void yolla(kim, { t: 'kabul', kim: ben }); if (!bul(V.gelen, kim) && V.gelen.length < 20) { V.gelen.push(kim); yaz(); ciz(); bildir(kim + ' arkadaş olmak istiyor', 'Kabul et', function () { kabul(kim); }); } return; }
  if (m.t === 'kabul') { if (bul(V.giden, kim)) { at(V.giden, kim); if (!bul(V.liste, kim)) V.liste.push(kim); yaz(); ciz(); bildir(kim + ' artık arkadaşın!'); sor(); } return; }
  if (!bul(V.liste, kim)) return;
  if (m.t === 'davet' && /^\d{4}$/.test(m.oda)) bildir(kim + ' seni lobisine çağırıyor', 'Katıl', function () { katil(m.oda); });
  if (m.t === 'durt') bildir(kim + ' seni dürttü 👉', 'Geri dürt', function () { durt(kim); });
}
function baglan() {
  if (!ben) return; if (peer) try { peer.destroy(); } catch (e) { } hazir = false;
  var p = peer = new Peer(ON + sade(ben), U.peerAyar || {});
  p.on('open', function () { hazir = true; V.hata = ''; ciz(); V.giden.forEach(function (n) { yolla(n, { t: 'istek', kim: ben }); }); sor(); });
  p.on('connection', function (c) { c.on('data', function (s) { var m; try { m = JSON.parse(String(s).slice(0, 600)); } catch (e) { return; } gelenMesaj(c, m); }); });
  p.on('error', function (e) { if (e.type === 'unavailable-id') { hazir = false; V.hata = 'Bu takma ad şu an başka bir uygulamada açık.'; ciz(); setTimeout(function () { if (p === peer) baglan(); }, 20000); } });
  p.on('disconnected', function () { setTimeout(function () { if (p === peer && !p.destroyed) try { p.reconnect(); } catch (e) { } }, 3000); });
}
function sor() {
  V.liste.forEach(function (n) {
    var k = sade(n), geldi = false;
    yolla(n, { t: 'sor', kim: ben }, function (r) {
      geldi = true; if (!r || r.t !== 'durum') { durum[k] = { bekliyor: 1, z: Date.now() }; return ciz(); }
      var onceki = durum[k], oda = /^\d{4}$/.test(r.oda) ? r.oda : '';
      durum[k] = { acik: 1, ad: temiz(r.ad), oda: oda, n: Math.max(1, Math.min(8, +r.n || 1)), oyun: temiz(r.oyun, 30), sv: Math.max(1, Math.min(999, +r.sv || 1)), z: Date.now() };
      if (oda && oda !== U.kod && onceki && onceki.acik && !onceki.oda) bildir(n + ' bir lobi açtı', 'Katıl', function () { katil(oda); });
      ciz();
    });
    setTimeout(function () { if (!geldi && durum[k] && Date.now() - durum[k].z > 6000) { durum[k] = null; ciz(); } }, 7500);
  });
}
function iste(n) {
  n = temiz(n); if (sade(n).length < 3 || sade(n) === sade(ben) || bul(V.liste, n)) return;
  if (bul(V.gelen, n)) return kabul(n);
  if (!bul(V.giden, n)) V.giden.push(n); yaz(); yolla(n, { t: 'istek', kim: ben }); ciz();
}
function kabul(n) { at(V.gelen, n); if (!bul(V.liste, n)) V.liste.push(n); yaz(); yolla(n, { t: 'kabul', kim: ben }); ciz(); setTimeout(sor, 1200); }
function durt(n) { if (Date.now() - (sonDurt[sade(n)] || 0) < 8000) return; sonDurt[sade(n)] = Date.now(); yolla(n, { t: 'durt', kim: ben }); }
function katil(kod) { kapat(); if (U.katilKod) U.katilKod(kod); }

/* ---------- panel ---------- */
function satirGir(yer, ipucu, deger, dugme, f) {
  var fr = h('form', 'ark-gir'), i = h('input'); i.maxLength = 14; i.placeholder = ipucu; i.value = deger || ''; i.setAttribute('aria-label', ipucu); i.autocomplete = 'off';
  var b = h('button', 'ark-d sari', dugme); b.type = 'submit'; fr.onsubmit = function (e) { e.preventDefault(); f(i.value); }; ekle(fr, i, b); yer.appendChild(fr); return fr;
}
function ciz() {
  rozet();
  if (!panel) return;
  var odak = doc.activeElement && panel.contains(doc.activeElement) ? doc.activeElement.getAttribute('aria-label') : null, yazili = odak ? doc.activeElement.value : null;
  var ic = h('div', 'ark-ic'); ekle(ic, ekle(h('header'), h('h2', '', 'Arkadaşlar'), btn('ark-d', '✕', kapat)));
  if (!ben) {
    ic.appendChild(h('p', '', 'Bir takma ad seç, hesabın hazır. Parola yok; arkadaşların seni bu adla ekler.'));
    satirGir(ic, 'Takma adın (en az 3 harf)', '', 'Hesabı aç', function (v) { v = temiz(v); if (sade(v).length < 3) return; V.nick = ben = v; yaz(); if (!U.ayar.ad && U.adDegistir) U.adDegistir(v); baglan(); ciz(); });
  } else {
    var kart = h('div', 'ark-ben'); ekle(kart, h('small', '', hazir ? '● Çevrimiçisin' : V.hata || 'Bağlanıyor…'), h('b', '', ben), h('small', '', 'Takma adın: arkadaşlarına bunu söyle'),
      btn('ark-d', 'Kopyala', function () { if (navigator.clipboard) navigator.clipboard.writeText(ben).catch(function () { }); }), btn('ark-d', 'Takma adı değiştir', function () { V.nick = ''; ben = null; hazir = false; if (peer) peer.destroy(); yaz(); ciz(); })); ic.appendChild(kart);
    ic.appendChild(h('h3', '', 'Bu lobideki adın'));
    satirGir(ic, 'Lobide görünen ad', U.ayar.ad, 'Değiştir', function (v) { v = temiz(v); if (v && U.adDegistir) { U.adDegistir(v); ciz(); } });
    if (V.gelen.length) { ic.appendChild(h('h3', '', 'İstekler')); V.gelen.forEach(function (n) { ekle(ic, ekle(h('div', 'ark-satir istek'), h('b', '', n), btn('ark-d sari', 'Kabul et', function () { kabul(n); }), btn('ark-d', 'Yok say', function () { at(V.gelen, n); yaz(); ciz(); }))); }); }
    ic.appendChild(h('h3', '', 'Arkadaşların'));
    if (!V.liste.length) ic.appendChild(h('p', 'ark-bos', 'Henüz kimse yok. Takma adıyla ekle; ikinizde de uygulama açık olunca istek ulaşır.'));
    V.liste.slice().sort(function (a, b) { var p = function (n) { var d = durum[sade(n)]; return d && d.acik ? d.oda ? 2 : 1 : 0; }; return p(b) - p(a); }).forEach(function (n) {
      var d = durum[sade(n)], r = h('div', 'ark-satir' + (d && d.acik ? ' acik' : '')), y = h('div'), dg = h('div', 'ark-dg');
      ekle(y, h('b', '', n), h('small', '', !d ? 'Çevrimdışı' : d.bekliyor ? 'İsteği henüz kabul etmedi' : 'Sv ' + d.sv + ' · ' + (d.oyun ? d.oyun + ' oynuyor' : d.oda ? 'lobide, ' + d.n + ' kişi' : 'uygulamada') + (d.ad && d.ad !== n ? ' · "' + d.ad + '"' : '')));
      if (d && d.acik) {
        if (d.oda && d.oda !== U.kod) dg.appendChild(btn('ark-d katil', '▶ Katıl', function () { katil(d.oda); }));
        if (U.bagli && d.oda !== U.kod) dg.appendChild(btn('ark-d', 'Davet et', function (e) { yolla(n, { t: 'davet', kim: ben, oda: U.kod }); e.target.textContent = 'Gönderildi'; }));
        dg.appendChild(btn('ark-d', '👉', function () { durt(n); }));
      }
      dg.appendChild(btn('ark-d sil', 'Sil', function (e) { if (e.target.textContent !== 'Emin misin?') { e.target.textContent = 'Emin misin?'; return; } at(V.liste, n); yaz(); ciz(); }));
      ekle(r, h('i'), y, dg); ic.appendChild(r);
    });
    ic.appendChild(h('h3', '', 'Arkadaş ekle'));
    satirGir(ic, 'Arkadaşının takma adı', '', 'İstek yolla', iste);
    if (V.giden.length) ic.appendChild(h('p', 'ark-bos', 'Bekleyen isteklerin: ' + V.giden.join(', ')));
    /* aynı lobidekiler: tek tıkla ekle */
    var yeni = []; U.uye.forEach(function (u) { if (u.ark && sade(u.ark) !== sade(ben) && !bul(V.liste, u.ark) && !bul(V.giden, u.ark)) yeni.push(u.ark); if (u.ark && sade(u.ark) !== sade(ben) && !bul(V.son, u.ark)) { V.son.unshift(u.ark); V.son.length = Math.min(8, V.son.length); yaz(); } });
    V.son.forEach(function (n) { if (!bul(V.liste, n) && !bul(V.giden, n) && !bul(yeni, n)) yeni.push(n); });
    if (yeni.length) { ic.appendChild(h('h3', '', 'Birlikte oynadıkların')); yeni.forEach(function (n) { ekle(ic, ekle(h('div', 'ark-satir'), h('b', '', n), btn('ark-d sari', '+ Ekle', function () { iste(n); }))); }); }
  }
  var st = panel.firstChild ? panel.firstChild.scrollTop : 0; panel.replaceChildren(ic); ic.scrollTop = st;
  if (odak) { var el = [].filter.call(ic.querySelectorAll('input'), function (i) { return i.getAttribute('aria-label') === odak; })[0]; if (el) { el.value = yazili; el.focus(); } }
}
function ac() {
  if (panel) return kapat();
  if (window.BVLobi) BVLobi.fareBirak(); panel = h('div', 'ark-panel'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Arkadaşlar');
  panel.addEventListener('pointerdown', function (e) { if (e.target === panel) kapat(); });
  panel.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') kapat(); });
  doc.body.appendChild(panel); if (window.BVLobi) BVLobi.d.duraklat = true; ciz(); if (ben) sor(); var i = panel.querySelector('input'); if (i && !ben) i.focus();
}
function kapat() { if (!panel) return; panel.remove(); panel = null; if (window.BVLobi) BVLobi.d.duraklat = false; }

var dgl = [];
function rozet() {
  var n = 0, lobide = 0; V.liste.forEach(function (x) { var d = durum[sade(x)]; if (d && d.acik) { n++; if (d.oda && d.oda !== U.kod) lobide++; } });
  dgl.forEach(function (b) { b.querySelector('span').textContent = lobide ? lobide + ' arkadaş lobide' : n ? n + ' arkadaş açık' : 'Arkadaşlar'; b.classList.toggle('var', !!(lobide || V.gelen.length)); b.querySelector('em').hidden = !(V.gelen.length || lobide); b.querySelector('em').textContent = V.gelen.length || lobide; });
}
function dugme(yer, sinif) { var b = btn('ark-ac ' + sinif, null, ac); ekle(b, h('i', '', '👥'), h('span', '', 'Arkadaşlar'), h('em')); yer.appendChild(b); dgl.push(b); }
if ($('hud')) dugme($('hud'), 'hudda');
var g = doc.querySelector('#giris .gkart'); if (g) dugme(g, 'giriste');
rozet(); baglan();
(function dongu() { zaman++; if (ben && hazir && !U.oyunda && (panel ? zaman % 2 === 0 : zaman % 8 === 0)) sor(); setTimeout(dongu, 5000); })();
window.BVArkadas = { nick: function () { return ben; }, ac: ac, iste: iste };
})();
