/* Ses düzeyi (bütün sayfalar) ve Spotify oynatıcısı (yalnızca en üst sayfa) */
(function () {
  'use strict';
  if (window.__bvSes) return; window.__bvSes = 1;
  /* uygulamada: ortak ses zinciri, oyun ilk sesi bağlamadan takılır (lobi/ses-ana.js) */
  try { if (window.parent !== window && window.parent.BVSesAna) window.parent.BVSesAna.tak(window, true); } catch (e) {}
  const oku = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  const yaz = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  let vol = Math.max(0, Math.min(1, parseFloat(oku('bv_vol', '1')) || 0));

  /* --- oyun sesleri: her AudioContext çıkışının önüne bir kazanç düğümü --- */
  const kazanclar = [];
  const AN = window.AudioNode;
  if (AN) {
    const bagla = AN.prototype.connect;
    AN.prototype.connect = function (h) {
      const c = this.context;
      if (h && c && h === c.destination && !(window.OfflineAudioContext && c instanceof window.OfflineAudioContext)) {
        if (!c.__bvg) { c.__bvg = c.createGain(); c.__bvg.gain.value = vol; bagla.call(c.__bvg, c.destination); kazanclar.push(c.__bvg); }
        const a = Array.prototype.slice.call(arguments); a[0] = c.__bvg; return bagla.apply(this, a);
      }
      return bagla.apply(this, arguments);
    };
  }
  const M = window.HTMLMediaElement, D = M && Object.getOwnPropertyDescriptor(M.prototype, 'volume'), medya = new Set();
  if (D && D.set) {
    const uygula = el => { try { D.set.call(el, Math.max(0, Math.min(1, (el.__bvt == null ? 1 : el.__bvt) * vol))); } catch (e) {} };
    Object.defineProperty(M.prototype, 'volume', { configurable: true, enumerable: true, get() { return this.__bvt == null ? D.get.call(this) : this.__bvt; }, set(v) { this.__bvt = v; medya.add(this); uygula(this); } });
    const oynat = M.prototype.play;
    M.prototype.play = function () { if (!this.srcObject || vol < 1) { medya.add(this); uygula(this); } return oynat.apply(this, arguments); };
    medya.uygula = () => medya.forEach(uygula);
  }
  if (window.speechSynthesis) {
    const soyle = window.speechSynthesis.speak.bind(window.speechSynthesis);
    try { window.speechSynthesis.speak = u => { u.volume = (u.volume == null ? 1 : u.volume) * vol; soyle(u); }; } catch (e) {}
  }
  function ayarla(v) { vol = v; kazanclar.forEach(g => { g.gain.value = v; }); if (medya.uygula) medya.uygula(); }
  window.addEventListener('storage', e => { if (e.key === 'bv_vol') ayarla(Math.max(0, Math.min(1, parseFloat(e.newValue) || 0))); });

  let ust = true; try { ust = window.top === window; } catch (e) { ust = false; }
  if (!ust) return;                       // oyun ana sayfanın içindeyse düğmeler ana sayfada

  /* --- arayüz --- */
  const hazir = f => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', f) : f();
  hazir(() => {
    const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const st = el('style'); st.textContent = `
.bvs-d{border:0;border-radius:99px;background:#134c6e;color:#fff;font:800 15px/1 system-ui,sans-serif;min-width:38px;height:38px;padding:0 10px;cursor:pointer;flex:none}
.bvs-d.yuzen{position:fixed;left:max(4px,env(safe-area-inset-left));top:42%;z-index:2147483000;opacity:.62;min-width:32px;height:32px;padding:0;font-size:14px}
.bvs-p{position:fixed;right:10px;top:60px;z-index:2147483001;width:min(340px,calc(100vw - 20px));max-height:calc(100dvh - 76px);overflow:auto;background:#fffbea;color:#123c36;border-radius:24px;padding:16px;box-shadow:0 14px 40px rgba(0,0,0,.35);font:700 14px/1.35 system-ui,sans-serif;display:flex;flex-direction:column;gap:10px}
.bvs-p.kapali{left:-9999px;right:auto}
.bvs-p h3{font-size:16px;margin:0;display:flex;justify-content:space-between;align-items:center}
.bvs-p input[type=range]{width:100%;height:34px;accent-color:#134c6e}
.bvs-p input[type=url]{width:100%;box-sizing:border-box;border:2px solid #cfc7a8;border-radius:99px;padding:10px 14px;font:700 14px system-ui,sans-serif;background:#fff;color:#123c36}
.bvs-p button,.bvs-p a{border:0;border-radius:99px;padding:10px 14px;font:800 14px system-ui,sans-serif;background:#e7dfc2;color:#123c36;cursor:pointer;text-decoration:none;text-align:center}
.bvs-p .sp{background:#1db954;color:#04230f}
.bvs-p .sira{display:flex;gap:8px}.bvs-p .sira>*{flex:1}
.bvs-p small{font-weight:600;opacity:.75}
.bvs-n{position:fixed;left:max(6px,env(safe-area-inset-left));bottom:max(4px,env(safe-area-inset-bottom));z-index:2147482999;pointer-events:none;max-width:min(240px,60vw);background:rgba(8,26,28,.72);color:#e9fff2;border-radius:99px;padding:4px 11px;font:700 11.5px/1.3 system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bvs-n[hidden]{display:none}
@media(max-width:559px){.bvs-d.menu{position:absolute;right:10px;top:66px;z-index:30}}`;
    document.head.append(st);

    const panel = el('div', 'bvs-p kapali'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Ses ve müzik');
    const bas = el('h3', '', 'Ses ve müzik'), kapat = el('button', '', 'Kapat'); kapat.type = 'button'; bas.append(kapat);
    const yazi = el('div'), kay = el('input'); kay.type = 'range'; kay.min = 0; kay.max = 100; kay.step = 5; kay.value = Math.round(vol * 100); kay.setAttribute('aria-label', 'Oyun sesi');
    const sus = el('button'); sus.type = 'button';
    const goster = () => { yazi.textContent = 'Oyun sesi: %' + Math.round(vol * 100); sus.textContent = vol ? 'Sesi kapat' : 'Sesi aç'; kay.value = Math.round(vol * 100); };
    const koy = v => { yaz('bv_vol', String(v)); ayarla(v); goster(); };
    kay.oninput = () => koy(kay.value / 100);
    sus.onclick = () => { if (vol) { yaz('bv_vol_eski', String(vol)); koy(0); } else koy(parseFloat(oku('bv_vol_eski', '1')) || 1); };

    const link = el('input'); link.type = 'url'; link.placeholder = 'Spotify şarkı ya da liste linki'; link.setAttribute('aria-label', 'Spotify linki'); link.value = oku('bv_spotify', '');
    const cal = el('button', 'sp', 'Burada çal'), ac = el('a', '', "Spotify'ı aç"); cal.type = 'button'; ac.href = 'https://open.spotify.com/'; ac.target = '_blank'; ac.rel = 'noopener';
    const sira = el('div', 'sira'); sira.append(cal, ac);
    const not = el('small', '', "Spotify'da Paylaş, Bağlantıyı kopyala de ve buraya yapıştır. Şarkı oyun değiştirince de sürer. Bu tarayıcıda Spotify'a giriş yapılmadıysa kısa önizleme çalabilir.");
    const yuva = el('div');
    panel.append(bas, yazi, kay, sus, link, sira, yuva, not);
    const nc = el('div', 'bvs-n'); nc.hidden = true; nc.setAttribute('aria-live', 'polite');
    document.body.append(panel, nc); goster();

    const acKapa = () => panel.classList.toggle('kapali');
    kapat.onclick = acKapa;
    document.addEventListener('keydown', e => { if (e.key === 'Escape') panel.classList.add('kapali'); });
    const dugme = (cls) => { const b = el('button', 'bvs-d ' + cls, '🎵'); b.type = 'button'; b.title = 'Ses ve müzik'; b.setAttribute('aria-label', 'Ses ve müzik'); b.onclick = acKapa; return b; };
    const bar = document.querySelector('.gs-actions'), ustDugme = document.getElementById('btnSfxTop');
    if (bar) {                             // ana sayfa: üst menüye ve oyun çubuğuna
      bar.prepend(dugme(''));
      const y = dugme('yuzen'); document.body.append(y);
      const sahne = bar.closest('.gs-bar').parentElement;
      /* üst menüde yer yoksa ya da oyun çubuğu gizliyse köşedeki düğme görünür */
      const bak = () => { const oyunda = sahne.getBoundingClientRect().width > 0 && getComputedStyle(sahne).display !== 'none' && getComputedStyle(sahne).visibility !== 'hidden' && sahne.classList.contains('open'); const gizli = sahne.classList.contains('gs-bar-collapsed'), m = document.querySelector('.bvs-d.menu'); y.style.display = oyunda ? (gizli ? '' : 'none') : ((m && m.offsetWidth) || (ustDugme && ustDugme.offsetWidth) ? 'none' : ''); };
      if (ustDugme) ustDugme.after(dugme(''));
      const tema = document.querySelector('.ust-sag [data-tema-btn]'); if (tema) tema.before(dugme('menu'));
      setInterval(bak, 700); bak();
    } else document.body.append(dugme('yuzen'));

    /* --- Spotify --- */
    const cozumle = s => { const m = String(s).match(/(?:open\.spotify\.com\/(?:intl-[a-z-]+\/)?(?:embed\/)?|spotify:)(track|album|playlist|artist|episode|show)[\/:]([A-Za-z0-9]{10,40})/); return m ? 'spotify:' + m[1] + ':' + m[2] : null; };
    let api = null, oynatici = null, bekleyen = null, sonUri = '', ad = {};
    const webAdres = u => 'https://open.spotify.com/' + u.split(':').slice(1).join('/');
    function baslik(u, oynuyor) {
      if (!oynuyor) { nc.hidden = true; return; }
      nc.hidden = false; nc.textContent = '♫ ' + (ad[u] || "Spotify'da çalıyor");
      if (ad[u] == null) { ad[u] = ''; fetch('https://open.spotify.com/oembed?url=' + encodeURIComponent(webAdres(u))).then(r => r.json()).then(j => { ad[u] = String(j.title || '').slice(0, 80); if (sonUri === u && !nc.hidden) nc.textContent = '♫ ' + (ad[u] || "Spotify'da çalıyor"); }).catch(() => {}); }
    }
    function kur(uri) {
      if (oynatici) { oynatici.loadUri(uri); oynatici.play(); return; }
      if (!api) { bekleyen = uri; return; }
      const d = el('div'); yuva.append(d);
      api.createController(d, { uri, width: '100%', height: 152 }, c => {
        oynatici = c;
        c.addListener('playback_update', e => { const x = e.data || {}; sonUri = x.playingURI || uri; baslik(sonUri, !x.isPaused); });
        c.addListener('ready', () => c.play());
      });
    }
    function yukle() {
      if (window.__bvSpotifyYuk) return; window.__bvSpotifyYuk = 1;
      window.onSpotifyIframeApiReady = a => { api = a; if (bekleyen) { const u = bekleyen; bekleyen = null; kur(u); } };
      const s = el('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true;
      s.onerror = () => { window.__bvSpotifyYuk = 0; not.textContent = "Spotify oynatıcısı yüklenemedi. Spotify'ı aç düğmesini kullan."; };
      document.head.append(s);
    }
    cal.onclick = () => {
      const u = cozumle(link.value.trim());
      if (!u) { not.textContent = 'Bu bir Spotify linki değil. open.spotify.com ile başlayan linki yapıştır.'; return; }
      yaz('bv_spotify', link.value.trim()); yukle(); kur(u);
    };
  });
})();
/* yönetici modu: ana sayfada giriş için her zaman, oyunlarda yalnız açıksa yüklenir */
(function(){ try { if (/(^|\/)(index\.html)?$/.test(location.pathname) || localStorage.getItem('bv_admin')) { var s = document.createElement('script'); s.src = 'bv-admin.js'; document.head.appendChild(s); } } catch (e) {} })();
