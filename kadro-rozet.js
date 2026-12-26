/* Oyun tarzı rozetleri (altın / gümüş). Veri: window.tarzlar(p) -> [{ad,simge,altin}]
   Açık artırma kartı ve kadrolar: tarzRozet(p) / tarzRozet(p, true)   ·   Maç içi: tarzPatla(kap, tarz, oyuncuAdi) */
(function () {
  'use strict';
  const css = `
.tzr{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;pointer-events:none}
.tzr .tz{display:flex;align-items:center;gap:6px;padding:3px 10px 3px 3px;border-radius:99px;font:800 12px/1.1 var(--m-fb,system-ui);white-space:nowrap;animation:tzgel .45s cubic-bezier(.2,1.6,.4,1) backwards}
.tz i{font-style:normal;display:grid;place-content:center;width:30px;height:30px;font-size:14px;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}
.tz.alt{background:linear-gradient(120deg,#5a3d0c,#8a6416);color:#ffe9a8;box-shadow:0 0 0 1.5px #f2c04e,0 4px 14px rgba(242,192,78,.4)}
.tz.alt i{background:linear-gradient(150deg,#fff3bd,#f2b62e 55%,#b9801a)}
.tz.gum{background:rgba(20,38,46,.86);color:#e4edf2;box-shadow:0 0 0 1px rgba(190,208,220,.55)}
.tz.gum i{background:#fff}
.tzsv{display:block;width:100%;aspect-ratio:1;line-height:0}.tz i .tzsv{width:19px}.tzsv svg{width:100%;height:100%}.tz.alt i{color:#3d2800}.tz.gum i{color:#1d2b33}
.tzr.kucuk{gap:2px;justify-content:flex-start}
.tzr.kucuk .tz{padding:0;gap:0;background:none;box-shadow:none;animation:none}
.tzr.kucuk .tz i{width:20px;height:20px;font-size:10px}.tzr.kucuk .tz i .tzsv{width:13px}
.tzr.kucuk .tz b{display:none}
.tzpat{position:absolute;left:50%;top:18%;translate:-50% 0;z-index:40;pointer-events:none;display:flex;align-items:center;gap:10px;padding:6px 18px 6px 8px;border-radius:99px;font:800 15px/1.2 var(--m-fb,system-ui);animation:tzpat 1.9s ease forwards;white-space:nowrap}
.tzpat i{width:44px;height:44px;font-size:20px}.tzpat i .tzsv{width:28px}
.tzpat span{display:grid}.tzpat small{font-weight:700;font-size:11px;opacity:.85}
@keyframes tzgel{from{opacity:0;scale:.6}}
@keyframes tzpat{0%{opacity:0;scale:.6}14%{opacity:1;scale:1.06}24%{scale:1}82%{opacity:1}100%{opacity:0;translate:-50% -14px}}
@media(prefers-reduced-motion:reduce){.tzr .tz{animation:none}.tzpat{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);

  /* her tarzın resmi: hareketi anlatan dolu çizim (kendi çizimimiz, 24x24). b=top, k=kalın çizgi (kol bacak), c=ince çizgi */
  const b = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
  const k = (d, w) => `<path d="${d}" stroke-width="${w || 2.8}"/>`, c = d => `<path d="${d}" stroke-width="1.5"/>`, d_ = d => `<path d="${d}" fill="currentColor" stroke="none"/>`;
  const IK = {
    bitir: '<circle cx="12" cy="12" r="8" stroke-width="2"/><circle cx="12" cy="12" r="3.6" stroke-width="1.6"/>' + c('M12 1v6M12 17v6M1 12h6M17 12h6'),
    falso: b(6, 18, 3.6) + k('M9 14C10 6 15 4 20 8', 2.4) + d_('M22 3l.5 9-8-3.5z'),
    trivela: b(18, 18, 3.6) + k('M15 14C14 6 9 4 4 8', 2.4) + d_('M2 3l-.5 9 8-3.5z'),
    fuze: b(17, 12, 6) + c('M1 6h9M0 10h8M1 14h7M3 18h8'),
    kepce: b(12, 4, 3) + c('M3 18C5 2 19 2 21 18') + b(12, 12, 2.4) + k('M12 16v4M12 16l-5-3M12 16l5-3M12 20l-2 3M12 20l2 3', 2),
    kafa: b(16, 5, 4) + b(8, 9, 3) + k('M8 13l1 5M9 18l-4 5M9 18l4 5M8 14l-6 2M8 14l6 2'),
    rov: b(7, 18, 2.8) + k('M10 16l6-3M16 13l1-8M16 13l6 1M10 16l-4-4') + b(20, 4, 3),
    calim: b(5, 4, 2.8) + k('M6 9l3 5M9 14l-4 7M9 14l5 4M7 10l6 1') + b(14, 22, 1.8) + c('M14 4h6l-5 6h7l-4 6') ,
    hiz: b(16, 4, 2.8) + k('M14 9l-3 6M11 15l5 3v5M11 15l-3 5-5 1M14 9l5 3 3-2M14 9l-6 1') + c('M1 5h7M0 14h5'),
    pas: b(4, 19, 3) + b(12, 4, 3) + b(20, 19, 3) + c('M5 15l5-8M14 7l5 8M17 19H7') + d_('M11 6l-1 5-3.500-2.500zM20 16l-4.500-2 3.500-2.500zM7 19l4-3v6z'),
    uzun: b(3.500, 19, 2.8) + '<path d="M5 16C8 1 17 1 20 15" stroke-width="2" stroke-dasharray="3.2 2.4"/>' + d_('M22 21l-6-5 6.500-2z') + c('M1 23h22'),
    orta: c('M14 3h9v14h-9z') + c('M14 7h9M14 11h9M18 3v14') + b(4, 20, 2.8) + k('M5 16C5 9 8 7 12 8', 2.2) + d_('M16 10l-6 .500 1.500-6z'),
    ilk: d_('M3 8h5l2 6 8 2c3 1 3 5 0 5H4c-2 0-2-1-2-3z') + b(17, 8, 3.6) + c('M11 3l1.500 2M22 3l-1.500 2M17 1v2'),
    kap: d_('M4 2h6v11a2 2 0 0 0 4 0V2h6v11a8 8 0 0 1-16 0z') + '<path d="M4 6h6M14 6h6" stroke="#fff" stroke-width="1.2"/>' + c('M6 23l2-2M12 23.500v-2M18 23l-2-2'),
    duvar: d_('M2 4h9v4.500H2zM13 4h9v4.500h-9zM2 10h4v4.500H2zM8 10h8v4.500H8zM18 10h4v4.500h-4zM2 16h9v4.500H2zM13 16h9v4.500h-9z'),
    pres: d_('M1 4l8 8-8 8zM23 4l-8 8 8 8z') + b(12, 12, 3),
    ciger: d_('M10 7c-5 0-8 6-8 12 0 4 6 4 8 0zM14 7c5 0 8 6 8 12 0 4-6 4-8 0z') + k('M12 2v10M12 12l-3 3M12 12l3 3', 2.2),
    kritik: d_('M12 1l10 3v8c0 6-4 9-10 11C6 21 2 18 2 12V4z') + '<path d="M12 6v7" stroke="#fff" stroke-width="3"/><circle cx="12" cy="17.500" r="1.8" fill="#fff" stroke="none"/>',
    firsat: d_('M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z') + '<circle cx="12" cy="12" r="4.600" fill="#fff" stroke="none"/>' + b(12, 12, 2.6),
    duran: k('M4 23V2', 2.2) + d_('M5 2h11l-4 4.500 4 4.500H5z') + b(16, 19, 4) + c('M7 22h3'),
    refleks: d_('M5 12V6c0-2 3-2 3 0v4V3c0-2 3-2 3 0v7V4c0-2 3-2 3 0v6V7c0-2 3-2 3 0v8c0 5-3 8-6 8-4 0-5-2-8-8 1-2 3-1 5 1z') + d_('M22 1l-4 7h3l-2 7 5-9h-3l2-5z'),
    ucan: b(8, 9, 3) + k('M10 12l5 4M15 16l1 6M15 16l7 3M9 12L4 6M11 11l2-7') + b(3, 3, 2.6) + c('M1 22h10'),
    baslat: b(19, 5, 3.6) + b(6, 6, 2.8) + k('M7 11l2 6M9 17l-4 6M9 17l5 5M7 12l8-4M7 12l-5 3') + c('M13 2l2 1M12 12l3-1'),
    sov: d_('M12 1l3 7.500 8 .5-6.200 5.200 2 8.800L12 18l-6.800 5 2-8.800L1 9l8-.5z')
  };
  window.tarzSimge = q => { if (!IK[q]) return null; const s = document.createElement('span'); s.className = 'tzsv'; s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + IK[q] + '</svg>'; return s; };
  const simge = (i, t) => { const s = window.tarzSimge(t.k); if (s) i.append(s); else i.textContent = t.simge || '★'; };
  const rozet = t => {
    const e = document.createElement('span'); e.className = 'tz ' + (t.altin ? 'alt' : 'gum'); e.title = (t.altin ? 'Altın: ' : 'Gümüş: ') + t.ad;
    const i = document.createElement('i'), b = document.createElement('b'); simge(i, t); b.textContent = t.ad; e.append(i, b); return e;
  };
  const liste = p => { try { return (window.tarzlar && p && window.tarzlar(p)) || []; } catch (_) { return []; } };

  window.tarzRozet = function (p, kucuk, enFazla) {
    const k = document.createElement('div'); k.className = 'tzr' + (kucuk ? ' kucuk' : '');
    liste(p).slice().sort((a, b) => !!b.altin - !!a.altin).slice(0, enFazla || (kucuk ? 4 : 6)).forEach((t, n) => { const e = rozet(t); e.title = t.ad + ': ' + t.ne; e.style.animationDelay = n * .07 + 's'; k.append(e); });
    return k;
  };
  let son = 0;
  window.tarzPatla = function (kap, t, ad) {
    if (!kap || !t || Date.now() - son < 2500) return;   // üst üste binmesin
    son = Date.now();
    const e = rozet(t); e.className = 'tzpat tz ' + (t.altin ? 'alt' : 'gum');
    const s = document.createElement('span'), a = document.createElement('small'), b = e.querySelector('b'); a.textContent = ad || ''; s.append(a, b); e.append(s);
    kap.append(e); setTimeout(() => e.remove(), 2000);
  };
})();
