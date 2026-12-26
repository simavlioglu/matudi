/* Giriş ekranı: menülerle aynı tarz (parlak başlık, büyük renkli düğmeler, oyunu anlatan rozetler). Yalnız görünüm. */
'use strict';
{
  const F = document.querySelector('#eMenu .gform');
  if (F) {
    const h = F.querySelector('h1'), R = document.createElement('div'); R.className = 'gr-rozet';
    [['💰', 'Açık artırma'], ['🃏', 'Kadro ve kimya'], ['⚽', '3D maç'], ['🏆', 'Kupa']].forEach(([i, a]) => { const s = document.createElement('span'), e = document.createElement('i'); e.textContent = i; s.append(e, a); R.append(s); });
    h.after(R); h.textContent = ''; ['Transfer', 'Gecesi'].forEach(t => { const s = document.createElement('span'); s.textContent = t; h.append(s); });
  }
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
#eMenu .gform{position:relative;overflow:hidden;gap:14px;padding:30px 34px 28px!important;border:0!important;border-radius:14px 48px 14px 48px!important;background:radial-gradient(90% 60% at 100% 0%,#ff547840,transparent 60%),radial-gradient(90% 70% at 0% 100%,#1fd6a33d,transparent 60%),linear-gradient(160deg,#1b2458f7,#0b1130fa)!important;box-shadow:0 0 0 3px #ffce4f,0 0 50px #ffce4f55,0 30px 70px #000c!important}
#eMenu .gform h1{display:flex;flex-direction:column;align-items:center;margin:0!important;font:italic 800 clamp(44px,7.4vh,76px)/.92 var(--m-fb)!important;text-transform:uppercase}
#eMenu .gform h1 span{padding:.1em .08em 0;color:#fff;text-shadow:0 6px 0 #0009}#eMenu .gform h1 span+span{background:linear-gradient(100deg,#f2b62e,#fff7cc 45%,#ffb300 75%) 0/220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(0 6px 0 #0009) drop-shadow(0 0 20px #ffb30077);animation:grpar 3s linear infinite}
#eMenu .gr-rozet{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}#eMenu .gr-rozet span{display:flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;background:#ffffff17;box-shadow:inset 0 0 0 1.5px #ffffff30;font-weight:900;font-size:13px;color:#fff}#eMenu .gr-rozet i{font-style:normal;font-size:17px}
#eMenu .gform>.ac{margin:0;text-align:center;font-weight:800;color:#bfd4ff}
#eMenu .gform .inp{border-radius:99px;border:2px solid #45f5d066;background:#060b24;text-align:center;font-weight:900;font-size:19px}#eMenu .gform .inp:focus{border-color:#45f5d0;box-shadow:0 0 20px #45f5d066;outline:0}
#eMenu .gform .b{position:relative;overflow:hidden;border:0;border-radius:8px 26px 8px 26px;font:italic 800 22px var(--m-fb);text-transform:uppercase;min-height:60px;transition:transform .15s,filter .15s}
#eMenu .gform #btnHost{min-height:88px;font-size:30px;color:#2b1700;background:linear-gradient(125deg,#ffe58a,#f7b32b 55%,#e0701c);box-shadow:0 14px 28px #000a,inset 0 0 0 3px #ffffff66;animation:grnabiz 1.8s ease-in-out infinite}
#eMenu .gform #btnSolo{color:#fff;background:linear-gradient(125deg,#1fd6a3,#0b8f7d 55%,#0a4f66)!important;box-shadow:0 12px 22px #000a,inset 0 0 0 2px #ffffff55}
#eMenu .gform #btnJoin{color:#fff;background:linear-gradient(135deg,#9b6bff,#4b2aa8)}
#eMenu .gform .b::after{content:'';position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(105deg,transparent,#ffffff66,transparent);transform:skew(-18deg);transition:left .5s}#eMenu .gform .b:hover::after{left:140%}
#eMenu .gform .b:not(:disabled):hover{transform:translateY(-4px) scale(1.02);filter:brightness(1.12)}
/* sağ menü: dört küçük kutu + iki büyük, ne yaptığı altında yazan düğme. .bv-ark tek oda betiğinin düğmesi */
#eMenu .gform{gap:16px;padding:34px 36px 32px!important}
#eMenu .gr-rozet{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
#eMenu .gr-rozet span{flex-direction:column;justify-content:center;gap:6px;padding:12px 4px;border-radius:18px;text-align:center;font-size:12.5px;line-height:1.15;background:linear-gradient(170deg,#ffffff24,#ffffff0d);box-shadow:inset 0 0 0 2px #ffffff30,0 6px 0 #0005;animation:grgel .5s cubic-bezier(.2,1.6,.4,1) backwards}
#eMenu .gr-rozet span:nth-child(2){animation-delay:.08s}#eMenu .gr-rozet span:nth-child(3){animation-delay:.16s}#eMenu .gr-rozet span:nth-child(4){animation-delay:.24s}
#eMenu .gr-rozet i{font-size:32px;animation:grzip 2.2s ease-in-out infinite}#eMenu .gr-rozet span:nth-child(2) i{animation-delay:.2s}#eMenu .gr-rozet span:nth-child(3) i{animation-delay:.4s}#eMenu .gr-rozet span:nth-child(4) i{animation-delay:.6s}
#eMenu .gform .inp{min-height:58px}
#eMenu .gform :is(.bv-ark,#btnHost,#btnSolo){display:grid;grid-template-columns:54px 1fr;grid-template-rows:auto auto;align-content:center;column-gap:12px;width:100%;min-height:100px!important;margin:0!important;padding:12px 18px!important;border:0!important;border-radius:22px!important;text-align:left;font:italic 800 21px/1.15 var(--m-fb)!important;text-transform:uppercase;cursor:pointer;animation:grgel .55s cubic-bezier(.2,1.4,.4,1) .3s backwards;transition:translate .12s,filter .15s}
#eMenu .gform #btnHost.bv-yok{display:none!important}
#eMenu .gform :is(.bv-ark,#btnHost){color:#2b1700!important;background:linear-gradient(125deg,#ffe98f,#f7b32b 55%,#ee7a18)!important;box-shadow:0 9px 0 #8a4a00,0 18px 28px #000a,inset 0 0 0 3px #ffffff77!important}
#eMenu .gform #btnSolo{color:#fff!important;background:linear-gradient(125deg,#22d9a8,#0b8f7d 55%,#0a5470)!important;box-shadow:0 9px 0 #05404a,0 18px 28px #000a,inset 0 0 0 3px #ffffff55!important;animation-delay:.4s}
#eMenu .gform :is(.bv-ark,#btnHost,#btnSolo)::before{grid-row:1/3;grid-column:1;align-self:center;display:grid;place-items:center;width:54px;height:54px;border-radius:50%;background:#ffffffcc;font:400 28px/1 sans-serif;box-shadow:0 4px 0 #0004}
#eMenu .gform :is(.bv-ark,#btnHost)::before{content:'👥'}#eMenu .gform #btnSolo::before{content:'🤖'}
#eMenu .gform :is(.bv-ark,#btnHost,#btnSolo)::after{grid-column:2;position:static;width:auto;transform:none;background:none;font:800 13px/1.3 Nunito,sans-serif;font-style:normal;text-transform:none;opacity:.9}
#eMenu .gform :is(.bv-ark,#btnHost)::after{content:'Oda kodunu paylaş, birlikte oynayın  ›'}#eMenu .gform #btnSolo::after{content:'Hemen başla, rakipler bilgisayar  ›'}
#eMenu .gform :is(.bv-ark,#btnHost,#btnSolo):hover{translate:0 -4px;filter:brightness(1.1)}#eMenu .gform :is(.bv-ark,#btnHost,#btnSolo):active{translate:0 6px}
@keyframes grgel{from{opacity:0;translate:0 26px}}@keyframes grzip{50%{translate:0 -5px}}
@keyframes grpar{to{background-position:-220% 0}}@keyframes grnabiz{50%{box-shadow:0 0 44px #ffce4fbb,inset 0 0 0 3px #fff}}
@media(prefers-reduced-motion:reduce){#eMenu .gform *{animation:none!important}}` }));
}
