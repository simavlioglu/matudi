/* bvEk: bütün oyunların ortak efekt, oyun kolu, tuş ve kalite katmanı. */
(function () {
  'use strict';
  var AN = 'bv_ek', d = document;
  function oku() { var a = { sarsinti: 1, alarm: 1, titresim: 1, tus: {}, kaliteElle: '' }; try { Object.assign(a, JSON.parse(localStorage.getItem(AN) || '{}')); } catch (e) { } return a; }
  var E = window.bvEk = { ayar: oku(), menude: null, girdi: 'klavye', kolTipi: 'xbox' };
  function yaz() { try { localStorage.setItem(AN, JSON.stringify(E.ayar)); } catch (e) { } kur(); }
  E.sakla = function (k, v) { E.ayar[k] = v; yaz(); };
  addEventListener('storage', function (e) { if (e.key === AN) { E.ayar = oku(); kur(); } });

  /* ---------- tuş değiştirme: basılan tuş, oyunun beklediği tuşa çevrilir ---------- */
  var TUS = E.TUSLAR = [['ileri', 'İleri', 'KeyW'], ['geri', 'Geri', 'KeyS'], ['sol', 'Sola', 'KeyA'], ['sag', 'Sağa', 'KeyD'], ['zipla', 'Zıpla', 'Space'], ['kos', 'Koş', 'ShiftLeft'], ['egil', 'Eğil', 'KeyC'], ['kullan', 'Kullan / it', 'KeyE'], ['kamera', 'Kamera', 'KeyV'], ['menu', 'Liste', 'Tab']];
  var harita = {}, bekleyen = null;
  function kur() { harita = {}; TUS.forEach(function (t) { var c = E.ayar.tus[t[0]]; if (c && c !== t[2]) harita[t[2]] = 'Yok'; }); TUS.forEach(function (t) { var c = E.ayar.tus[t[0]]; if (c && c !== t[2]) harita[c] = t[2]; }); }
  kur();
  function yazida(e) { return /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName); }
  function cevir(e) {
    if (e.type === 'keydown' && !e.bvKol) E.girdi = 'klavye';
    if (bekleyen) { if (e.type === 'keydown') { e.preventDefault(); e.stopImmediatePropagation(); var f = bekleyen; bekleyen = null; f(e.code); } return; }
    if (yazida(e)) return; var m = harita[e.code]; if (m) Object.defineProperty(e, 'code', { value: m, configurable: true });
  }
  addEventListener('keydown', cevir, true); addEventListener('keyup', cevir, true);
  addEventListener('mousedown', function () { E.girdi = 'klavye'; }, true);
  function kodAdi(c) { return ({ Space: 'Boşluk', ShiftLeft: 'Shift', ShiftRight: 'Sağ Shift', ControlLeft: 'Ctrl', ControlRight: 'Sağ Ctrl', Tab: 'Tab', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', AltLeft: 'Alt', Enter: 'Enter' })[c] || c.replace(/^Key|^Digit/, ''); }
  var KOL = { xbox: { zipla: 'A', egil: 'B', kullan: 'X', tut: 'Y', kos: 'LB', at: 'RT', kamera: 'R3', menu: 'Menü', hareket: 'Sol çubuk' }, ps: { zipla: '✕', egil: '○', kullan: '□', tut: '△', kos: 'L1', at: 'R2', kamera: 'R3', menu: 'Options', hareket: 'Sol çubuk' } };
  /* bir eylemin ekranda gösterilecek adı: kol kullanılıyorsa kol simgesi */
  E.tusAdi = function (a) {
    if (E.girdi === 'kol') return KOL[E.kolTipi][a] || a;
    if (a === 'hareket') return ['ileri', 'sol', 'geri', 'sag'].map(E.tusAdi).join('');
    if (a === 'tut') return 'Q'; if (a === 'at') return 'Sol tık';
    var t = TUS.find(function (q) { return q[0] === a; }); return t ? kodAdi(E.ayar.tus[a] || t[2]) : a;
  };

  /* ---------- görünüm ---------- */
  var css = '#bvek-kenar,#bvek-sayi,#bvek-gecis,#bvek-haber,#bvek-tus{position:fixed;pointer-events:none;z-index:60;font-family:"Baloo 2",Nunito,system-ui,sans-serif}' +
    '#bvek-kenar{inset:0;box-shadow:inset 0 0 90px 22px rgba(226,58,62,.55);animation:bvek-kalp 1.5s ease-in-out infinite}#bvek-kenar.hizli{animation-duration:1s}' +
    '@keyframes bvek-kalp{0%,100%{opacity:.25}18%{opacity:.85}34%{opacity:.45}48%{opacity:.75}}' +
    '#bvek-sayi{top:64px;left:50%;transform:translateX(-50%);font-weight:800;font-size:30px;line-height:1;color:#fff;background:#d9434a;border-radius:99px;padding:6px 18px;box-shadow:0 4px 0 rgba(0,0,0,.25);transition:font-size .25s}#bvek-sayi.hizli{font-size:44px}#bvek-sayi.son{font-size:64px}' +
    '#bvek-gecis{inset:0;overflow:hidden}#bvek-gecis i{position:absolute;left:50%;top:45%;width:40vmax;height:40vmax;margin:-20vmax;border-radius:50%;border:5vmax solid var(--r);opacity:0;animation:bvek-dalga 1.2s ease-out}' +
    '@keyframes bvek-dalga{0%{transform:scale(.1);opacity:.55}100%{transform:scale(3.2);opacity:0}}' +
    '#bvek-gecis div{position:absolute;left:50%;top:17%;transform:translateX(-50%);display:flex;gap:14px;align-items:center;background:#fff8ea;color:#2b2140;border-radius:22px;padding:10px 22px;border-bottom:6px solid var(--r);box-shadow:0 10px 30px rgba(0,0,0,.3);white-space:nowrap;animation:bvek-kart 2.4s ease forwards}' +
    '#bvek-gecis em{font-style:normal;font-size:38px}#bvek-gecis b{display:block;font-size:26px;line-height:1.1}#bvek-gecis span{font-size:15px;opacity:.8}' +
    '@keyframes bvek-kart{0%{opacity:0;margin-top:-20px}12%,85%{opacity:1;margin-top:0}100%{opacity:0}}' +
    '#bvek-haber{top:112px;left:50%;transform:translateX(-50%);background:rgba(30,22,50,.85);color:#fff;border-radius:99px;padding:6px 16px;font-weight:700;font-size:16px;white-space:nowrap}' +
    '#bvek-tus{left:50%;bottom:14px;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:8px 14px;width:max-content;max-width:94vw;background:rgba(30,22,50,.82);color:#fff;border-radius:16px;padding:8px 16px;font-size:14px;transition:opacity .6s}#bvek-tus kbd{font:800 13px inherit;background:#fff8ea;color:#2b2140;border-radius:6px;padding:2px 8px;margin-right:6px}' +
    '#bvek-kal{position:fixed;right:14px;bottom:14px;z-index:70;width:300px;background:#fff8ea;color:#2b2140;border-radius:16px;padding:12px 14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:600 14px Nunito,system-ui,sans-serif;overflow:hidden}#bvek-kal button{margin-top:8px}#bvek-kal u{position:absolute;left:0;bottom:0;height:5px;background:#f2a51e;animation:bvek-cubuk 6s linear forwards}@keyframes bvek-cubuk{from{width:100%}to{width:0}}' +
    '.bvek-p{display:grid;gap:8px;text-align:left;font-size:14px}.bvek-p h3{margin:6px 0 0;font-size:16px}.bvek-p .s{display:flex;justify-content:space-between;align-items:center;gap:10px}.bvek-p button,#bvek-kal button,#bvek-pen button{font:700 13px Nunito,system-ui,sans-serif;border:0;border-radius:10px;padding:6px 12px;background:#e7def5;color:#2b2140;cursor:pointer}.bvek-p button[aria-pressed=true]{background:#7b5fe0;color:#fff}.bvek-p .t{display:grid;grid-template-columns:1fr 1fr;gap:6px 16px}' +
    '#bvek-pen{position:fixed;inset:0;z-index:80;display:grid;place-items:center;background:rgba(20,14,36,.55);font-family:Nunito,system-ui,sans-serif}#bvek-pen>div{background:#fff8ea;color:#2b2140;border-radius:20px;padding:18px;width:min(460px,92vw);max-height:86vh;overflow:auto}' +
    'button:focus-visible,.bvek-odak{outline:3px solid #ffb13d!important;outline-offset:3px}';
  function el(t, id, kok) { var x = d.createElement(t); if (id) x.id = id; (kok || d.body).appendChild(x); return x; }
  function stil() { if (!d.getElementById('bvek-css')) el('style', 'bvek-css', d.head).textContent = css; }
  function hazir(f) { if (d.body) { stil(); f(); } else addEventListener('DOMContentLoaded', function () { stil(); f(); }); }
  hazir(function () { });

  /* ---------- ses ---------- */
  var ac = null;
  function bip(f, sn, g, gecikme, tur) {
    if (!E.ayar.alarm) return;
    try { ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume(); var t = ac.currentTime + (gecikme || 0), o = ac.createOscillator(), v = ac.createGain(); o.type = tur || 'sine'; o.frequency.value = f; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .01); v.gain.exponentialRampToValueAtTime(.001, t + sn); o.connect(v); v.connect(ac.destination); o.start(t); o.stop(t + sn + .02); } catch (e) { }
  }

  /* ---------- son 20 saniye ---------- */
  var kenar = null, sayi = null, sonSn = 0, sayacZ = 0;
  function sayacKapat() { if (kenar) { kenar.remove(); sayi.remove(); kenar = sayi = null; } sonSn = 0; }
  E.sayac = function (kalan) {
    if (kalan == null || !(kalan > 0 && kalan <= 20) || !d.body) return sayacKapat();
    stil(); if (!kenar) { kenar = el('div', 'bvek-kenar'); sayi = el('div', 'bvek-sayi'); }
    clearTimeout(sayacZ); sayacZ = setTimeout(sayacKapat, 900);
    var s = Math.ceil(kalan); if (s === sonSn) return; sonSn = s;
    sayi.textContent = s; kenar.className = s <= 10 ? 'hizli' : ''; sayi.className = s <= 5 ? 'son' : s <= 10 ? 'hizli' : '';
    if (s <= 5) { bip(620 + (5 - s) * 90, .22, .22, 0, 'triangle'); E.titret(90, .35); }
    else if (s <= 10 || s % 2 === 0) { bip(110, .14, .3); bip(95, .16, .22, .18); }
    if (s === 20 || s === 10) { bip(740, .18, .12, 0, 'triangle'); bip(560, .22, .12, .2, 'triangle'); }
  };

  /* ---------- büyük duyurular ---------- */
  var gEl = null, gZ = 0;
  E.gecis = function (ad, simge, renk, alt) {
    hazir(function () {
      if (gEl) gEl.remove(); gEl = el('div', 'bvek-gecis'); gEl.style.setProperty('--r', renk || '#7b5fe0'); el('i', '', gEl);
      var k = el('div', '', gEl); el('em', '', k).textContent = simge || '✨'; var m = el('p', '', k); m.style.margin = 0; el('b', '', m).textContent = ad; if (alt) el('span', '', m).textContent = alt;
      clearTimeout(gZ); gZ = setTimeout(function () { gEl.remove(); gEl = null; }, 2500);
    });
  };
  var hEl = null, hZ = 0;
  E.haber = function (metin, ms) { hazir(function () { if (!hEl) hEl = el('div', 'bvek-haber'); hEl.textContent = metin; clearTimeout(hZ); hZ = setTimeout(function () { hEl.remove(); hEl = null; }, ms || 2800); }); };
  E.alarmSesi = function () { for (var i = 0; i < 3; i++) { bip(720, .2, .16, i * .42, 'triangle'); bip(520, .2, .16, i * .42 + .2, 'triangle'); } };
  E.daraliyor = function (sars, alt) { E.gecis('Alan daralıyor!', '⚠️', '#e2473a', alt || 'Ortaya doğru kaç'); E.alarmSesi(); if (sars && E.ayar.sarsinti) sars(.16); E.titret(300, .5); };

  /* ---------- oyun başında tuşlar ---------- */
  var tEl = null, tZ = 0;
  E.tuslar = function (L, ms) {
    hazir(function () {
      if (tEl) tEl.remove(); tEl = null; if (!L.length) return; tEl = el('div', 'bvek-tus'); L.forEach(function (q) { var s = el('span', '', tEl); el('kbd', '', s).textContent = q[2] || E.tusAdi(q[0]); s.appendChild(d.createTextNode(q[1])); });
      clearTimeout(tZ); tZ = setTimeout(function () { if (!tEl) return; var x = tEl; x.style.opacity = 0; setTimeout(function () { x.remove(); }, 700); }, ms || 8000);
    });
  };

  /* ---------- ayarlar paneli (menüler de oyunlar da bunu kullanır) ---------- */
  E.panel = function () {
    stil(); var k = d.createElement('div'); k.className = 'bvek-p';
    function ciz() {
      k.textContent = '';
      [['sarsinti', 'Ekran sarsıntısı'], ['alarm', 'Alarm sesi'], ['titresim', 'Kol titreşimi']].forEach(function (q) {
        var r = el('div', '', k); r.className = 's'; el('span', '', r).textContent = q[1]; var b = el('button', '', r); b.type = 'button'; b.textContent = E.ayar[q[0]] ? 'Açık' : 'Kapalı'; b.setAttribute('aria-pressed', !!E.ayar[q[0]]); b.onclick = function () { E.sakla(q[0], E.ayar[q[0]] ? 0 : 1); ciz(); };
      });
      el('h3', '', k).textContent = 'Tuşlar (değiştirmek için tıkla)'; var t = el('div', '', k); t.className = 't';
      TUS.forEach(function (q) {
        var r = el('div', '', t); r.className = 's'; el('span', '', r).textContent = q[1]; var b = el('button', '', r); b.type = 'button'; b.textContent = kodAdi(E.ayar.tus[q[0]] || q[2]);
        b.onclick = function () { b.textContent = 'Tuşa bas…'; bekleyen = function (c) { if (c !== 'Escape') { var eski = E.ayar.tus[q[0]] || q[2]; TUS.forEach(function (o) { if (o !== q && (E.ayar.tus[o[0]] || o[2]) === c) E.ayar.tus[o[0]] = eski; }); E.ayar.tus[q[0]] = c; yaz(); } ciz(); }; };
      });
      var s = el('button', '', k); s.type = 'button'; s.textContent = 'Tuşları sıfırla'; s.onclick = function () { E.ayar.tus = {}; yaz(); ciz(); };
      el('small', '', k).textContent = 'Sol tık: kullan/at · Sağ tık: tut · Esc: menü. Oyun kolu kendiliğinden tanınır.';
    }
    ciz(); return k;
  };
  E.kaliteSec = null; /* sayfa verirse ayar penceresinde görüntü seçimi de çıkar */
  E.pencere = function () {
    var p = el('div', 'bvek-pen'), k = el('div', '', p);
    if (E.kaliteSec) { var r = el('p', '', k); r.textContent = 'Görüntü: '; [['dusuk', 'Düşük'], ['orta', 'Orta'], ['yuksek', 'Yüksek']].forEach(function (q) { var b = el('button', '', r); b.textContent = q[1]; b.onclick = function () { E.sakla('kaliteElle', q[0]); E.kaliteSec(q[0]); p.remove(); }; }); }
    k.appendChild(E.panel()); var x = el('button', '', k); x.textContent = 'Kapat'; x.style.marginTop = '10px'; x.onclick = function () { p.remove(); }; p.onclick = function (e) { if (e.target === p) p.remove(); };
  };

  /* ---------- kalite uyarısı ---------- */
  var kEl = null;
  E.kaliteUyari = function (ayarlar) {
    hazir(function () {
      if (kEl) kEl.remove(); kEl = el('div', 'bvek-kal'); el('div', '', kEl).textContent = 'Akıcı olsun diye görüntü kalitesi düşürüldü.'; var b = el('button', '', kEl); b.textContent = 'Ayarlar'; el('u', '', kEl);
      var x = kEl; b.onclick = function () { x.remove(); (ayarlar || E.pencere)(); }; setTimeout(function () { x.remove(); }, 6000);
    });
  };
  /* her karede çağır: 5 sn boyunca yavaşsa dusur() çağrılır; dusur true dönerse uyarı çıkar. Elle seçildiyse dokunmaz. */
  var yav = 0, omur = 0, ort = 60;
  E.olc = function (dt, dusur, elle) {
    if (elle || E.ayar.kaliteElle || d.hidden || dt > .5 || !(dt > 0)) return; omur += dt; ort += (1 / dt - ort) * .05;
    yav = omur > 8 && ort < 34 ? yav + dt : 0; if (yav > 5) { yav = 0; omur = 0; if (dusur()) E.kaliteUyari(); }
  };

  /* ---------- oyun kolu: tanıma, titreşim, menüde gezme ---------- */
  function kol() { var L = navigator.getGamepads ? navigator.getGamepads() : []; for (var i = 0; i < L.length; i++) if (L[i] && L[i].connected) return L[i]; return null; }
  E.titret = function (ms, g) { var p = kol(); if (!p || !E.ayar.titresim || E.girdi !== 'kol' || !p.vibrationActuator) return; try { p.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: g, weakMagnitude: g * .7 }); } catch (e) { } };
  var onceki = [], odak = null;
  E.odakli = function () { return !!(odak && odak.isConnected && d.activeElement === odak && odak.getClientRects().length); };
  function gorunur() {
    return Array.from(d.querySelectorAll('button:not([disabled]),[role=button],a[href]')).filter(function (b) { var r = b.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight) return false; var u = d.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return u && (u === b || b.contains(u)); });
  }
  function git(dx, dy) {
    var L = gorunur(); if (!L.length) return; if (!E.odakli()) { sec(L[0]); return; }
    var a = odak.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, en = null, ep = 1e12;
    L.forEach(function (b) { if (b === odak) return; var r = b.getBoundingClientRect(), x = r.left + r.width / 2 - ax, y = r.top + r.height / 2 - ay, ileri = x * dx + y * dy; if (ileri < 6) return; var yan = Math.abs(x * dy) + Math.abs(y * dx), p = ileri + yan * 2.5; if (p < ep) { ep = p; en = b; } });
    if (en) sec(en);
  }
  function sec(b) { if (odak) odak.classList.remove('bvek-odak'); odak = b; b.classList.add('bvek-odak'); b.focus({ preventScroll: false }); }
  setInterval(function () {
    var p = kol(); if (!p || d.hidden || !d.body) { onceki = []; return; }
    E.kolTipi = /054c|playstation|dualsense|dualshock|^wireless controller/i.test(p.id) ? 'ps' : 'xbox';
    var s = p.buttons.map(function (b) { return b.pressed; }), a = p.axes;
    s[12] = s[12] || a[1] < -.6; s[13] = s[13] || a[1] > .6; s[14] = s[14] || a[0] < -.6; s[15] = s[15] || a[0] > .6;
    if (s.some(Boolean) || Math.hypot(a[0], a[1]) > .3) E.girdi = 'kol';
    var bas = function (i) { return s[i] && !onceki[i]; };
    if (E.menude && E.menude()) {
      if (bas(12)) git(0, -1); else if (bas(13)) git(0, 1); else if (bas(14)) git(-1, 0); else if (bas(15)) git(1, 0);
      if (bas(0) && E.odakli()) { var h = odak; setTimeout(function () { h.click(); }, 0); }
      if (bas(1)) { var pen = d.getElementById('bvek-pen'); if (pen) pen.remove(); else { var e = new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape', bubbles: true }); e.bvKol = 1; d.body.dispatchEvent(e); } }
    } else if (odak) { odak.classList.remove('bvek-odak'); if (d.activeElement === odak) odak.blur(); odak = null; }
    onceki = s;
  }, 50);
})();
