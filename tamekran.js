/* her sayfada sol kenarda tam ekran tuşu (uygulamada F11 de aynı işi yapar) */
(function () {
  if (window !== window.top || !document.documentElement.requestFullscreen || window.__tamEkran) return; window.__tamEkran = 1;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'bvTamEkran';
  b.style.cssText = 'position:fixed;left:8px;top:62%;z-index:2147483000;width:40px;height:40px;padding:0;border-radius:12px;border:2px solid rgba(255,255,255,.55);background:rgba(20,18,45,.72);color:#fff;font:800 22px/1 system-ui,sans-serif;cursor:pointer;opacity:.75';
  /* uygulama salonu ve Transfer Gecesi: üstte, büyük ve renkli (diğer tuşlarla çakışmasın) */
  const ust = /(uyg|kadro)\.html/.test(location.pathname);
  if (ust) b.style.cssText = 'position:fixed;left:46%;translate:-50% 0;top:0;z-index:2147483000;height:30px;padding:0 16px;border:2px solid #ffd45a;border-top:0;border-radius:0 0 18px 18px;background:linear-gradient(#3a2a8c,#141a48);box-shadow:0 4px 14px #0009;color:#ffe36a;font:900 13px/1 Nunito,system-ui,sans-serif;white-space:nowrap;cursor:pointer;opacity:1';
  const yaz = () => { const tam = !!document.fullscreenElement; b.textContent = ust ? (tam ? '🗗 Küçült' : '⛶ Tam ekran') : tam ? '🗗' : '⛶'; b.title = tam ? 'Tam ekrandan çık' : 'Tam ekran'; b.setAttribute('aria-label', b.title); };
  b.onmouseenter = () => { b.style.opacity = '1'; }; b.onmouseleave = () => { b.style.opacity = ust ? '1' : '.75'; };
  /* odak tuşta kalmasın: oyunda Boşluk yeniden tam ekrana basmasın */
  b.onmousedown = e => e.preventDefault(); b.onpointerdown = e => e.stopPropagation();
  b.onclick = () => { b.blur(); if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); };
  document.addEventListener('fullscreenchange', yaz); yaz();
  const koy = () => document.body.appendChild(b); document.body ? koy() : addEventListener('DOMContentLoaded', koy);
})();
