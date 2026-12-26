/* Maç sonu ekranı: büyük şampiyon başlığı, solda 3D tören, sağda puan tablosu, altta şampiyon kadro kartları.
   Yalnız çizim: eski ekranın parçalarını yeniden dizer; puan hesabı değişmez. */
'use strict';
{
  const eski = icCiz;
  icCiz = function (s, yeni) {
    eski(s, yeni);
    if (s.faz !== 'son' || !yeni) return;
    const C = $('gIc'), bas = C.querySelector(':scope>h2'), tor = C.querySelector(':scope>.tor3, :scope>.toren'), dok = C.querySelector(':scope>.dokum'), dug = C.querySelector(':scope>.dug');
    if (!bas || !tor || !dok) return;
    const k = s.tablo[0], sam = s.oy.find(o => o.id === k.id), renk = id => typeof takimRenk === 'function' ? takimRenk(id) : '#1fb6a6';
    const kok = el('div', 'sn2'), ust = el('header', 'sn2-bas'), ana = el('div', 'sn2-ana'), tablo = el('div', 'sn2-tablo');
    ust.append(el('small', '', s.format === 'lig' ? 'Lig bitti' : 'Turnuva bitti'), bas);
    const say = [];
    const en = Math.max(1, ...s.tablo.map(r => r.kp + r.mp));
    s.tablo.forEach((r, i) => {
      const o = s.oy.find(q => q.id === r.id), c = el('div', 'sn2-sira s' + Math.min(i, 3) + (r.id === benId ? ' ben' : '')); c.style.setProperty('--r', renk(r.id)); c.style.animationDelay = .25 + i * .15 + 's';
      const u = el('div', 'u'), top = el('strong', '', '0'); u.append(el('i', '', String(i + 1)), el('b', '', o.ad), top); say.push([top, r.kp + r.mp]);
      const cubuk = el('div', 'cb'), a = el('i'), b = el('i'); a.style.width = r.mp / en * 100 + '%'; b.style.width = r.kp / en * 100 + '%'; cubuk.append(a, b);
      const kt = el('div', 'kt'); [['Galibiyet', r.gal], ['Gol', r.a + '-' + r.y], ['Maç puanı', r.mp], ['Kadro puanı', r.kp]].forEach(([ad, v], n) => { const x = el('span', n === 2 ? 'mp' : n === 3 ? 'kp' : ''); x.append(el('b', '', String(v)), el('small', '', ad)); kt.append(x); });
      c.append(u, cubuk, kt); tablo.append(c);
    });
    ana.append(tor, tablo);
    const kadro = el('div', 'sn2-kadro'), sira = el('div');
    if (window.sahaKart && sam) sam.kad.forEach((x, i) => { const p = P(x.p), h = el('span', 'sn2-k'); h.style.animationDelay = .8 + i * .09 + 's'; h.title = p[0]; h.append(window.sahaKart(p, { r: p[6], m: p[3] })); sira.append(h); });
    kadro.append(el('h3', '', 'Şampiyon kadro · ' + sam.ad), sira);
    const ac = el('button', 'sn2-ac', 'Puan dökümü ve maçlar'); ac.type = 'button';
    const detay = el('div', 'sn2-detay'); detay.hidden = true; const sahalar = C.querySelector(':scope>.sahalar'), yaris = dok.querySelector('.yaris'); if (yaris) yaris.remove();
    [...C.children].filter(x => x !== dug).forEach(x => { if (x !== sahalar) detay.append(x); }); detay.prepend(dok); if (sahalar) detay.append(sahalar);
    ac.onclick = () => { detay.hidden = !detay.hidden; ac.textContent = detay.hidden ? 'Puan dökümü ve maçlar' : 'Dökümü kapat'; if (!detay.hidden) detay.scrollIntoView({ behavior: 'smooth' }); };
    const alt = el('div', 'sn2-alt'); if (dug) alt.append(dug); alt.append(ac);
    kok.append(ust, ana, kadro, alt, detay); C.textContent = ''; C.append(kok); C.scrollTop = 0;
    const t0 = Date.now(), z = setInterval(() => { const q = Math.min(1, Math.max(0, (Date.now() - t0 - 500) / 1300)); say.forEach(([e, v]) => { e.textContent = Math.round(v * (1 - Math.pow(1 - q, 3))); }); if (q === 1) clearInterval(z); }, 40);
  };
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
.sn2{width:min(1500px,100%);margin:0 auto;display:flex;flex-direction:column;gap:14px;padding:0 14px}
.sn2-bas{text-align:center}.sn2-bas small{display:block;font:900 14px Nunito,sans-serif;letter-spacing:.5em;text-transform:uppercase;color:#45f5d0}
.sn2 .sn2-bas h2{margin:0!important;font:italic 800 clamp(40px,8vh,84px)/1.05 var(--m-fb)!important;text-transform:uppercase;background:linear-gradient(100deg,#f2b62e,#fff7cc 42%,#ffc93c 60%,#fff1b0 80%,#f2b62e) 0/220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent!important;filter:drop-shadow(0 5px 0 #0009) drop-shadow(0 0 22px #ffb30066);animation:snpar 3s linear infinite}
.sn2-ana{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(320px,1fr);gap:16px;align-items:stretch}
.sn2-ana>.tor3,.sn2-ana>.toren{width:100%!important;height:auto!important;min-height:min(56vh,560px);margin:0!important}
.sn2-tablo{display:flex;flex-direction:column;gap:10px;justify-content:center;text-align:left}
.sn2-sira{padding:12px 16px;border-radius:8px 26px 8px 26px;background:linear-gradient(110deg,color-mix(in srgb,var(--r) 45%,#101a44),#101a44 70%);box-shadow:inset 6px 0 0 var(--r),inset 0 0 0 2px #ffffff25,0 10px 22px #0008;animation:sngir .55s cubic-bezier(.2,1.4,.4,1) backwards}
.sn2-sira.s0{background:linear-gradient(115deg,#ffe58a,#f7b32b 55%,#d9800f);color:#2b1700;box-shadow:0 0 34px #ffc21f99,inset 0 0 0 3px #fff8}
.sn2-sira .u{display:flex;align-items:center;gap:12px}.sn2-sira .u i{display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:#0b1233;color:#fff;font:800 22px var(--m-fb);font-style:normal;transform:rotate(-6deg)}.sn2-sira .u b{flex:1;min-width:0;font:800 clamp(20px,3vh,28px) var(--m-fb);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sn2-sira .u strong{font:italic 800 clamp(34px,6vh,58px)/1 var(--m-fb);color:#ffd966}.sn2-sira.s0 .u strong{color:#2b1700}
.sn2-sira .cb{display:flex;height:10px;margin:6px 0 8px;border-radius:99px;overflow:hidden;background:#0007}.sn2-sira .cb i{animation:sncub 1.3s .5s cubic-bezier(.2,.8,.3,1) backwards}.sn2-sira .cb i:first-child{background:#3dffc8}.sn2-sira .cb i:last-child{background:#7cc4ff}.sn2-sira.s0 .cb i:first-child{background:#0c8f6b}.sn2-sira.s0 .cb i:last-child{background:#2b1700}
.sn2-sira .kt{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.sn2-sira .kt span{display:flex;flex-direction:column;align-items:center;padding:4px;border-radius:10px;background:#0005}.sn2-sira.s0 .kt span{background:#ffffff77}.sn2-sira .kt b{font:800 20px var(--m-fb)}.sn2-sira .kt small{font-weight:900;font-size:11px;opacity:.85}.sn2-sira .kt .mp b{color:#3dffc8}.sn2-sira .kt .kp b{color:#7cc4ff}.sn2-sira.s0 .kt b{color:#2b1700!important}
.sn2-kadro{padding:10px 14px 14px;border-radius:22px;background:linear-gradient(180deg,#ffffff12,#ffffff05);box-shadow:inset 0 0 0 2px #ffce4f55}.sn2-kadro h3{margin:0 0 8px;font:italic 800 22px var(--m-fb);text-transform:uppercase;color:#ffce4f;text-align:left}.sn2-kadro>div{display:flex;justify-content:center;gap:clamp(6px,1.2vw,18px)}
.sn2-kadro .sn2-k{display:block;flex:0 1 132px;aspect-ratio:.72;animation:sngir .5s cubic-bezier(.2,1.5,.4,1) backwards;transition:translate .15s,scale .15s}.sn2-kadro .sn2-k:hover{translate:0 -8px;scale:1.07}.sn2-kadro .sn2-k .fk{display:block;position:relative;width:100%;height:100%;container-type:size;filter:drop-shadow(0 8px 6px #000a)}
.sn2-alt{display:flex;justify-content:center;align-items:center;gap:14px;flex-wrap:wrap}.sn2-alt .dug{margin:0}.sn2 button.sn2-ac{padding:12px 24px;border-radius:99px;border:0;font:800 18px var(--m-fb);color:#fff;background:#ffffff1f;cursor:pointer}.sn2 button.sn2-ac:hover{background:#ffffff38}
@keyframes snpar{to{background-position:-220% 0}}@keyframes sngir{from{opacity:0;translate:0 30px}}@keyframes sncub{from{width:0}}
@media(max-width:900px){.sn2-ana{grid-template-columns:1fr}.sn2-kadro>div{flex-wrap:wrap}.sn2-kadro .sn2-k{flex-basis:96px}}
@media(prefers-reduced-motion:reduce){.sn2 *{animation:none!important}}` }));
}
