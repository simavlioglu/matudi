/* HER YERDE SES: salonda, menülerde ve oyunların içinde aynı düğme. Bütün WebAudio çıkışı tek bir yumuşatma zincirinden geçer
   (sıcak bas, törpülenmiş tiz, sıkıştırıcı, oyunlarda hafif oda yankısı). sesler.js'ten ÖNCE yüklenir. */
(function () {
'use strict';
var doc = document, ayar = { oyun: 1, kapali: false };
try { Object.assign(ayar, JSON.parse(localStorage.getItem('bv_sesana')) || {}); } catch (e) { }
var yaz = function () { try { localStorage.setItem('bv_sesana', JSON.stringify(ayar)); } catch (e) { } };
var zincirler = [];
function uygula(z) { if (z.win.closed || !z.ctx || z.ctx.state === 'closed') return; z.cik.gain.value = ayar.kapali ? 0 : z.oyun ? ayar.oyun : 1; }
function zincir(win, ctx, asil, oyun) {
  var bag = function (a, b) { asil.call(a, b); }, gir = ctx.createGain(), alt = ctx.createBiquadFilter(), ust = ctx.createBiquadFilter(), sik = ctx.createDynamicsCompressor(), cik = ctx.createGain();
  alt.type = 'lowshelf'; alt.frequency.value = 190; alt.gain.value = 3; ust.type = 'highshelf'; ust.frequency.value = 5200; ust.gain.value = -4;
  sik.threshold.value = -16; sik.knee.value = 18; sik.ratio.value = 3; sik.attack.value = .004; sik.release.value = .22;
  bag(gir, alt); bag(alt, ust); bag(ust, sik); bag(sik, cik); bag(cik, ctx.destination);
  if (oyun) {
    var yan = ctx.createConvolver(), n = Math.floor(ctx.sampleRate * .9), b = ctx.createBuffer(2, n, ctx.sampleRate), islak = ctx.createGain(), c, i;
    for (c = 0; c < 2; c++) { var d = b.getChannelData(c), son = 0; for (i = 0; i < n; i++) { son = son * .6 + (Math.random() * 2 - 1) * .4; d[i] = son * Math.pow(1 - i / n, 2.6); } }
    yan.buffer = b; islak.gain.value = .16; bag(ust, yan); bag(yan, islak); bag(islak, sik);
  }
  var z = { win: win, ctx: ctx, gir: gir, cik: cik, oyun: oyun }; zincirler.push(z); uygula(z); return z;
}
function tak(win, oyun) {
  try {
    var P = win.AudioNode && win.AudioNode.prototype; if (!P || P.__bvSes) return; P.__bvSes = true;
    var asil = P.connect, harita = new win.WeakMap();
    P.connect = function (hedef) {
      var ctx = this.context;
      if (hedef && ctx && hedef === ctx.destination && !(win.OfflineAudioContext && ctx instanceof win.OfflineAudioContext)) {
        var z = harita.get(ctx); if (!z) harita.set(ctx, z = zincir(win, ctx, asil, oyun));
        asil.call(this, z.gir); return hedef;
      }
      return asil.apply(this, arguments);
    };
  } catch (e) { console.warn('ses zinciri', e); }
}
function hepsi() {
  zincirler = zincirler.filter(function (z) { return z.ctx.state !== 'closed' && !(z.oyun && (!z.win.document || !z.win.location || z.win.location.href === 'about:blank')); });
  zincirler.forEach(uygula);
  var f = doc.getElementById('cerceve'); try { if (f && f.contentDocument) f.contentDocument.querySelectorAll('audio,video').forEach(function (m) { m.muted = ayar.kapali || ayar.oyun === 0; }); } catch (e) { }
}
tak(window, false);

function arayuz() {
  var U = window.BVUygulama, f = doc.getElementById('cerceve');
  if (f) {
    var gozle = function () { try { if (f.contentWindow && f.contentWindow.location.href !== 'about:blank') tak(f.contentWindow, true); } catch (e) { } };
    f.addEventListener('load', function () { gozle(); hepsi(); }); setInterval(gozle, 400);
  }
  var st = doc.createElement('style');
  st.textContent = '#sesDg2{position:fixed;right:0;top:64%;translate:0 -50%;z-index:9400;width:42px;height:58px;border:3px solid #2a1840;border-right:0;border-radius:18px 0 0 18px;background:#fff4da;font-size:22px;cursor:pointer;box-shadow:0 4px 0 rgba(30,12,55,.55);opacity:.85}#sesDg2:hover{opacity:1;width:50px}' +
    '#sesKutu{position:fixed;right:56px;top:64%;translate:0 -50%;z-index:9400;width:250px;display:flex;flex-direction:column;gap:10px;padding:16px;border:4px solid #2a1840;border-radius:22px;background:#fff4da;color:#2a1840;font:800 16px "Baloo 2",sans-serif;box-shadow:0 8px 0 rgba(30,12,55,.55)}#sesKutu[hidden]{display:none}#sesKutu label{display:flex;flex-direction:column;gap:4px}#sesKutu input{width:100%;accent-color:#7b52d6}#sesKutu button{border:3px solid #2a1840;border-radius:99px;background:#ffd23f;color:#2a1840;font:800 16px "Baloo 2",sans-serif;padding:7px;cursor:pointer;box-shadow:0 3px 0 #2a1840}';
  doc.head.appendChild(st);
  var dg = doc.createElement('button'); dg.type = 'button'; dg.id = 'sesDg2'; dg.setAttribute('aria-label', 'Ses ayarı');
  var k = doc.createElement('div'); k.id = 'sesKutu'; k.hidden = true;
  var ikon = function () { dg.textContent = ayar.kapali ? '🔇' : '🔊'; };
  var surgu = function (ad, deger, degis) { var l = doc.createElement('label'), s = doc.createElement('span'), i = doc.createElement('input'); i.type = 'range'; i.min = 0; i.max = 100; i.value = Math.round(deger * 100); var y = function () { s.textContent = ad + ' · %' + i.value; }; y(); i.oninput = function () { y(); degis(i.value / 100); }; l.appendChild(s); l.appendChild(i); return l; };
  var lobiKaydet = function () { try { localStorage.setItem('bv_uyg', JSON.stringify(U.ayar)); } catch (e) { } };
  function ciz() {
    k.textContent = '';
    k.appendChild(surgu('Oyun sesi', U ? U.ayar.ses : ayar.oyun, function (v) { ayar.oyun = v; yaz(); if (U) { U.ayar.ses = v; lobiKaydet(); if (window.BVSes) BVSes.duzey(v); } hepsi(); }));
    if (U) k.appendChild(surgu('Ortam sesi', U.ayar.ortam, function (v) { U.ayar.ortam = v; lobiKaydet(); if (U.ortamSes && !U.oyunda) U.ortamSes(v); }));
    var b = doc.createElement('button'); b.type = 'button'; b.textContent = ayar.kapali ? 'Sesi aç' : 'Hepsini sustur';
    b.onclick = function () { ayar.kapali = !ayar.kapali; yaz(); hepsi(); ikon(); ciz(); }; k.appendChild(b);
  }
  dg.onclick = function () { k.hidden = !k.hidden; if (!k.hidden) ciz(); dg.blur(); };
  doc.addEventListener('pointerdown', function (e) { if (!k.hidden && !k.contains(e.target) && e.target !== dg) k.hidden = true; });
  k.addEventListener('keydown', function (e) { e.stopPropagation(); });
  if (U) ayar.oyun = U.ayar.ses;
  ikon(); doc.body.appendChild(dg); doc.body.appendChild(k); hepsi();
}
if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', arayuz); else arayuz();
window.BVSesAna = { ayar: ayar, zincirler: function () { return zincirler; }, tak: tak };
})();
