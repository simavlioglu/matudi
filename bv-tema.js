/* Ortak açık/koyu mod. Sayfa çizilmeden önce, <head> içinde yüklenir. Seçim site ve oyunlar arasında ortaktır. */
(function(){
  var KEY = 'bv_tema', root = document.documentElement, subs = [];
  function saved(){ try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function sys(){ return window.matchMedia && matchMedia('(prefers-color-scheme:dark)').matches ? 'koyu' : 'acik'; }
  function get(){ return root.getAttribute('data-tema') === 'koyu' ? 'koyu' : 'acik'; }
  function apply(t){
    root.setAttribute('data-tema', t);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t === 'koyu' ? '#10282a' : '#b4dcf0';
    document.querySelectorAll('[data-tema-btn]').forEach(function(b){ b.setAttribute('aria-checked', t === 'koyu' ? 'true' : 'false'); });
    subs.forEach(function(f){ try { f(t); } catch (e) {} });
  }
  function set(t){ t = t === 'koyu' ? 'koyu' : 'acik'; try { localStorage.setItem(KEY, t); } catch (e) {} apply(t); }
  function toggle(){ set(get() === 'koyu' ? 'acik' : 'koyu'); }
  var s = saved(); root.setAttribute('data-tema', s === 'koyu' || s === 'acik' ? s : sys());
  window.addEventListener('storage', function(e){ if (e.key === KEY && (e.newValue === 'koyu' || e.newValue === 'acik')) apply(e.newValue); });
  document.addEventListener('click', function(e){ if (e.target.closest && e.target.closest('[data-tema-btn]')) toggle(); });
  document.addEventListener('DOMContentLoaded', function(){ apply(get()); });
  window.BVTema = { get: get, set: set, toggle: toggle, on: function(f){ subs.push(f); } };
})();
