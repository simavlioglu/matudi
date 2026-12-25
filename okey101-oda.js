/* ===================== BVOda: PeerJS oda bağlantısı (host-authoritative) ===================== */
var BVOda = (function(){
  var peer = null, timers = [], dead = false;
  var clean = function(s){ return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 16); };
  var cleanCode = function(s){ return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); };
  var randomCode = function(){ var a = 'ABCDEFGHJKLMNPRSTUVYZ23456789', c = ''; for (var i = 0; i < 4; i++) c += a[Math.floor(Math.random() * a.length)]; return c; };
  function send(conn, msg){ try { if (conn && conn.open) conn.send(msg); } catch (e) {} }
  function stop(){ dead = true; timers.forEach(clearInterval); timers = []; if (peer) { try { peer.destroy(); } catch (e) {} peer = null; } }

  // cb: open(), join(conn), data(conn, msg), leave(conn), error(metin)
  function host(game, code, cb){
    stop(); dead = false;
    if (typeof Peer === 'undefined') return cb.error('Bağlantı kütüphanesi yüklenemedi.');
    var conns = [];
    var p = peer = new Peer('bv-' + game + '-' + code, { debug: 0 });
    function drop(c){ var i = conns.indexOf(c); if (i < 0) return; conns.splice(i, 1); try { c.close(); } catch (e) {} cb.leave(c); }
    var opened = false, again = null; // oda açıldıktan sonra sunucu hataları oyuncu bağlantılarını etkilemez
    p.on('open', function(){ if (opened) return; opened = true; cb.open(); });
    p.on('error', function(e){ if (opened) return; if (e && e.type === 'unavailable-id') cb.error('Bu kodla zaten bir oda var.'); else if (!p.open) cb.error('Sunucuya bağlanılamadı.'); });
    p.on('disconnected', function(){
      if (dead || again) return;
      again = setTimeout(function(){ again = null; try { if (!dead && !p.destroyed && p.disconnected) p.reconnect(); } catch (e) {} }, 2000);
      timers.push(again);
    });
    p.on('connection', function(c){
      c.on('data', function(d){
        if (!d || typeof d !== 'object') return;
        c.bvSeen = Date.now();
        if (d.k === 'hello' && conns.indexOf(c) < 0) { c.bvName = clean(d.name) || 'Oyuncu'; c.bvHy = d.hy; conns.push(c); cb.join(c); }
        else if (d.k !== 'ping' && conns.indexOf(c) >= 0) cb.data(c, d);
      });
      c.on('close', function(){ drop(c); });
      c.on('error', function(){ drop(c); });
    });
    timers.push(setInterval(function(){
      conns.slice().forEach(function(c){ if (Date.now() - c.bvSeen > 20000) drop(c); else send(c, { k: 'ping' }); });
    }, 3000));
  }

  // cb: open(conn), data(msg), close(), status(metin), error(metin)
  function join(game, code, name, cb){
    stop(); dead = false;
    if (typeof Peer === 'undefined') return cb.error('Bağlantı kütüphanesi yüklenemedi.');
    var tries = 0, joined = false, closed = false, seen = 0;
    function lost(){ if (closed || dead) return; closed = true; stop(); cb.close(); }
    function attempt(){
      if (dead) return;
      tries++;
      cb.status('Odaya bağlanılıyor… (' + tries + ')');
      var p = peer = new Peer({ debug: 0 }), over = false;
      function retry(){
        if (over || joined || dead) return; over = true; clearTimeout(t);
        try { p.destroy(); } catch (e) {}
        if (tries < 8) setTimeout(attempt, 1200); else cb.error('Oda bulunamadı: ' + code);
      }
      var t = setTimeout(retry, 5000);
      p.on('error', function(){ retry(); });
      p.on('open', function(){
        var c = p.connect('bv-' + game + '-' + code, { reliable: true });
        c.on('open', function(){ if (over || dead) return; joined = true; clearTimeout(t); seen = Date.now(); send(c, { k: 'hello', hy:new URLSearchParams(location.search).get('hayvan'), name: clean(name) || 'Oyuncu' }); cb.open(c);
          timers.push(setInterval(function(){ if (Date.now() - seen > 20000) lost(); else send(c, { k: 'ping' }); }, 3000)); });
        c.on('data', function(d){ if (!d || typeof d !== 'object') return; seen = Date.now(); if (d.k !== 'ping') cb.data(d); });
        c.on('close', function(){ if (joined) lost(); else retry(); });
      });
    }
    attempt();
  }

  // Oda paneli (tüm metinler textContent ile basılır)
  var el = null;
  function panel(o){
    if (!el) {
      el = document.createElement('div'); el.id = 'odaPanel';
      el.style.cssText = 'position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(4,9,14,.88);font-family:inherit;overflow:auto';
      document.body.appendChild(el);
    }
    el.classList.remove('bv-yok'); el.textContent = '';
    var box = document.createElement('div');
    box.style.cssText = 'width:100%;max-width:340px;margin:auto;background:#14241f;border:1px solid rgba(251,191,36,.45);border-radius:20px;padding:20px;text-align:center;color:#fff';
    el.appendChild(box);
    function add(tag, text, css){ var n = document.createElement(tag); if (text != null) n.textContent = text; n.style.cssText = css || ''; box.appendChild(n); return n; }
    add('h2', o.title, 'font-size:20px;margin:0 0 10px;color:#fef3c7');
    if (o.code) add('div', o.code, 'font-size:34px;font-weight:900;letter-spacing:.18em;margin:4px 0 10px;color:#fbbf24;user-select:all');
    (o.lines || []).forEach(function(l){ add('div', l, 'font-size:13px;line-height:1.7;color:#cbd5e1'); });
    var inputs = (o.inputs || []).map(function(i){
      var n = add('input', null, 'display:block;width:100%;box-sizing:border-box;margin:10px 0 0;padding:11px;border-radius:10px;border:1px solid #47645a;background:#0b1612;color:#fff;font-size:15px;text-align:center;user-select:text');
      n.placeholder = i.placeholder; n.value = i.value || ''; n.maxLength = i.max || 16; return n;
    });
    (o.buttons || []).forEach(function(b){
      var n = add('button', b.label, 'display:block;width:100%;margin:10px 0 0;padding:12px;border:0;border-radius:12px;font:800 14px inherit;font-family:inherit;cursor:pointer;color:#fff;background:' + (b.alt ? '#334155' : '#15803d'));
      n.onclick = function(){ b.fn(inputs.map(function(x){ return x.value; })); };
    });
  }
  function hide(){ if (el) { el.remove(); el = null; } }
  function savedName(){ try { return localStorage.getItem('bv_ad') || ''; } catch (e) { return ''; } }
  function saveName(n){ try { localStorage.setItem('bv_ad', n); } catch (e) {} }
  // Menü: Oda Kur / Katıl
  function menu(title, onHost, onJoin){
    var nm = function(v){ var n = clean(v) || 'Oyuncu'; saveName(n); return n; };
    panel({ title: title, inputs: [{ placeholder: 'Adın', value: savedName() }, { placeholder: 'Oda kodu (katılmak için)', max: 8 }], buttons: [
      { label: 'Oda Kur', fn: function(v){ onHost(randomCode(), nm(v[0])); } },
      { label: 'Katıl', fn: function(v){ var c = cleanCode(v[1]); if (c) onJoin(c, nm(v[0])); } },
      { label: 'Vazgeç', alt: true, fn: hide }
    ] });
  }
  function params(){
    var q = new URLSearchParams(location.search), code = cleanCode(q.get('oda')), rol = q.get('rol');
    if (!code || (rol !== 'host' && rol !== 'katil')) return null;
    return { code: code, rol: rol, name: clean(q.get('ad')) || savedName() || 'Oyuncu' };
  }
  window.addEventListener('pagehide', stop);
  return { host: host, join: join, send: send, stop: stop, panel: panel, hide: hide, menu: menu, params: params, clean: clean };
})();
