/* her sayfada sol kenarda tam ekran tuşu (uygulamada F11 de aynı işi yapar) */
(function () {
  if (window !== window.top || !document.documentElement.requestFullscreen || window.__tamEkran) return; window.__tamEkran = 1;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'bvTamEkran';
  b.style.cssText = 'position:fixed;left:8px;top:62%;z-index:2147483000;width:40px;height:40px;padding:0;border-radius:12px;border:2px solid rgba(255,255,255,.55);background:rgba(20,18,45,.72);color:#fff;font:800 22px/1 system-ui,sans-serif;cursor:pointer;opacity:.75';
  const yaz = () => { const tam = !!document.fullscreenElement; b.textContent = tam ? '🗗' : '⛶'; b.title = tam ? 'Tam ekrandan çık' : 'Tam ekran'; b.setAttribute('aria-label', b.title); };
  b.onmouseenter = () => { b.style.opacity = '1'; }; b.onmouseleave = () => { b.style.opacity = '.75'; };
  /* odak tuşta kalmasın: oyunda Boşluk yeniden tam ekrana basmasın */
  b.onmousedown = e => e.preventDefault(); b.onpointerdown = e => e.stopPropagation();
  b.onclick = () => { b.blur(); if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); };
  document.addEventListener('fullscreenchange', yaz); yaz();
  const koy = () => document.body.appendChild(b); document.body ? koy() : addEventListener('DOMContentLoaded', koy);
})();
