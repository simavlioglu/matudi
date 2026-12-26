/* Maç öncesi menü (FIFA havası): Maç yap · Kadroyu düzenle · Taktik ve forma · Rakipler.
   Yalnız çizim; kurallar aynı (yolla: hazir, diz). Sahalar kadro-hedef.js'ten (window.hkPanel). */
'use strict';
{
  const eskiIc = icCiz, M_ = { gor: 'ana', iz: '', sec: null };
  const IKON = {
    mac: '<circle cx="32" cy="32" r="24"/><path d="M32 20l11 8-4 13H25l-4-13zM32 8v12M43 28l12-5M39 41l8 11M25 41l-8 11M21 28L9 23"/>',
    kadro: '<rect x="8" y="10" width="48" height="44" rx="6"/><path d="M8 32h48"/><circle cx="32" cy="32" r="9"/><path d="M22 10v8h20v-8M22 54v-8h20v8"/>',
    taktik: '<rect x="12" y="10" width="40" height="46" rx="6"/><path d="M24 10V6h16v4M22 26l8 8M30 26l-8 8M40 44a4 4 0 1 0 .1 0M28 46c10 2 14-6 14-20M37 30l5-5 5 5"/>',
    rakip: '<circle cx="23" cy="22" r="9"/><circle cx="44" cy="26" r="7"/><path d="M7 52c0-20 32-20 32 0M38 38c12-4 20 3 20 14"/>'
  };
  const tus = (cls, ikon, ad, alt, is) => { const b = el('button', 'fm-tus ' + cls); b.type = 'button'; b.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true">' + IKON[ikon] + '</svg>'; b.append(el('b', '', ad), el('small', '', alt)); b.onclick = () => { S_.kart(); is(b); }; return b; };
  const git = g => { M_.gor = g; M_.sec = null; M_.iz = ''; ciz(S()); };
  const kutuEl = () => el('div');

  function degis(o, p, y) { M_.sec = null; S_.kart(); yolla({ t: 'diz', p, y }); }
  /* kadro düzenleme: kulübedeki topçuya dokun (ya da sürükle), sahada yerine geçeceğine bırak */
  function yuz(p) { const k = el('span', 'f'), u = window.fotoYuz && window.fotoYuz(p); if (u) { const i = new Image(); i.src = u; i.alt = ''; i.draggable = false; k.append(i); } else k.innerHTML = forma(p, NO(p)); return k; }
  function duzenle(s, o, govde) {
    const sol = el('div', 'fm-saha dz'), sag = el('div', 'fm-kulube'), Y = yedekler(o), secY = Y.find(y => y.p === M_.sec);
    const bakP = secY ? secY.p : o.kad.some(k => k.p === M_.bak) || Y.some(y => y.p === M_.bak) ? M_.bak : o.kad[o.kad.length - 1].p;
    const detay = el('div', 'fm-detay'), sira = el('div', 'fm-sira'), bench = el('div', 'fm-bench');
    const detayYaz = id => {
      const p = P(id); detay.textContent = '';
      const t = el('div', 't'); t.append(el('b', '', p[0]), el('small', '', MAD[p[3]] + ' · ' + p[1] + ' · ' + p[5]));
      const tz = el('div', 'tz'); (window.tarzlar ? window.tarzlar(p) : []).filter(x => x.altin || x.seviye === 'iyi').slice(0, 3).forEach(x => { const h = el('span', x.altin ? 'al' : ''), sv = window.tarzSimge(x.k), bk = el('i'); if (sv) bk.append(sv); h.append(bk, x.ad); h.title = x.ne; tz.append(h); });
      detay.append(yuz(p), el('em', '', p[6]), t, tz);
    };
    sol.append(detay, hkPanel(o, 'İlk 7', k => {
      const olur = secY && secY.yer.includes(mv_(k)), d = el('button', secY ? olur ? 'hdf2' : 'yok' : ''); d.type = 'button'; d.dataset.yer = olur ? '1' : '';
      d.onclick = () => { if (olur) degis(o, k.p, secY.p); else if (!secY) { M_.bak = k.p; detayYaz(k.p); } }; d.onpointerenter = () => detayYaz(k.p); if (olur) { d.onpointermove = e => kimyaOnizle(o, k.p, secY.p, e.clientX, e.clientY); d.onpointerleave = () => kimyaOnizleKapat(); d.addEventListener('click', () => kimyaOnizleKapat()); } return d;
    }, 'benim'), bench);
    detayYaz(bakP);
    bench.append(el('h3', '', 'Yedek kulübesi'), el('p', '', secY ? 'Sahada parlayan bir topçuya dokun' : 'Bir yedeğe dokun ya da sahaya sürükle'), sira);
    Y.forEach(y => {
      const p = P(y.p), c = el('button', 'fm-yedek' + (M_.sec === y.p ? ' sec' : '')); c.type = 'button';
      const alt = el('span', 'alt'), tz = el('span', 'tz'); (window.tarzlar ? window.tarzlar(p) : []).filter(x => x.altin || x.seviye === 'iyi').slice(0, 3).forEach(x => { const sv = window.tarzSimge(x.k); if (!sv) return; const h = el('i', x.altin ? 'al' : ''); h.append(sv); const kap = el('u'); kap.append(h, el('s', '', x.ad)); tz.append(kap); });
      alt.append(el('b', '', kitle(p[0])), tz);
      c.append(el('span', 'mv', y.yer.map(m => MKISA[m]).join(' ')), yuz(p), el('em', '', p[6]), alt); c.onpointerenter = () => detayYaz(y.p);
      const ac = () => { M_.sec = y.p; M_.iz = ''; ciz(S()); };
      c.onclick = () => { if (c.dataset.surukledi) return; M_.sec = M_.sec === y.p ? null : y.p; M_.iz = ''; S_.kart(); ciz(S()); };
      c.onpointerdown = ev => {
        const x0 = ev.clientX, y0 = ev.clientY; let h = null;
        const yurut = e => { if (!h && Math.hypot(e.clientX - x0, e.clientY - y0) < 10) return; if (!h) { h = el('div', 'surukle', '🃏 ' + kitle(p[0])); h.style.zIndex = 9999; document.body.append(h); ac(); } h.style.left = e.clientX + 'px'; h.style.top = e.clientY + 'px'; const z = document.elementFromPoint(e.clientX, e.clientY)?.closest('.fm .hk-oyuncu'); if (z && z.dataset.yer) kimyaOnizle(o, +z.dataset.p, y.p, e.clientX, e.clientY); else kimyaOnizleKapat(); };
        const bit = e => { removeEventListener('pointermove', yurut); removeEventListener('pointerup', bit); removeEventListener('pointercancel', bit); kimyaOnizleKapat(); if (!h) return; h.remove(); const hedef = document.elementFromPoint(e.clientX, e.clientY), z = hedef && hedef.closest('.fm .hk-oyuncu'); if (z && z.dataset.yer) degis(o, +z.dataset.p, y.p); else { M_.sec = null; M_.iz = ''; ciz(S()); } };
        addEventListener('pointermove', yurut); addEventListener('pointerup', bit); addEventListener('pointercancel', bit);
      };
      sira.append(c);
    });
    if (!Y.length) sira.append(el('p', '', 'Kulübende kimse yok'));
    if (typeof enUyumlu === 'function' && Y.length) { const en = enUyumlu(o); if (en.takas.length) { const b = el('button', 'fm-en', '🤝 En uyumlu kadroyu kur (kimya ' + kimya(en.kad) + ')'); b.type = 'button'; b.onclick = () => { en.takas.forEach(t => yolla({ t: 'diz', p: t.cik, y: t.gir })); S_.kart(); }; sag.append(b); } }
    /* kimya grupları: ortak takım, ülke ya da lig; altında o gruptaki topçuların yüzleri.
       Üstteki güçlü grubun aynısı (ya da içindeki) tekrar yazılmaz. */
    if (window.hkNeden) {
      const G = [], K = o.kad.map(x => ({ id: x.p, p: P(x.p) }));
      [[3, 1], [2, 5], [1, 2]].forEach(([v, al]) => {
        const m = new Map(); K.forEach(k => { if (!m.has(k.p[al])) m.set(k.p[al], []); m.get(k.p[al]).push(k); });
        m.forEach(L => { if (L.length > 1 && !G.some(g => L.every(k => g.L.includes(k)))) G.push({ v, L, ad: hkNeden(L[0].p, L[0].p, v) }); });
      });
      const k = el('div', 'fm-bag'); k.append(el('h3', '', 'Kimya grupları'));
      const not = el('p', 'kural'); [[3, 'Aynı takım'], [2, 'Aynı ülke'], [1, 'Aynı lig']].forEach(([v, a]) => { const x = el('span', 'v' + v); x.append(el('b', '', v), a); not.append(x); }); k.append(not);
      const isik = L => sol.querySelectorAll('.hk-oyuncu').forEach(d => d.classList.toggle('sonuk', !!L && !L.some(q => q.id === +d.dataset.p)));
      G.forEach(g => {
        const r = el('div', 'grup v' + g.v), u = el('header'); u.append(el('small', '', ['', 'AYNI LİG', 'AYNI ÜLKE', 'AYNI TAKIM'][g.v]), el('b', '', g.ad), el('em', '', g.v));
        const y = el('div', 'kisiler'); g.L.forEach(q => { const c = el('span'); c.append(yuz(q.p), el('i', '', kitle(q.p[0]))); y.append(c); });
        r.append(u, y); r.onpointerenter = () => isik(g.L); r.onpointerleave = () => isik(null); k.append(r);
      });
      const yalniz = K.filter(q => !G.some(g => g.L.includes(q)));
      if (yalniz.length) k.append(el('p', 'yalniz', 'Bağı olmayan: ' + yalniz.map(q => kitle(q.p[0])).join(', ')));
      sag.append(k);
    }
    govde.append(sol, sag);
  }

  function ciz(s) {
    if (!s || s.faz !== 'kadro') return;
    const C = $('gIc'), o = s.oy.find(x => x.id === benId), hazir = s.hazir.includes(benId);
    if (!o) M_.gor = 'ana';
    let kok = C.querySelector('.fm');
    const iz = [M_.gor, M_.sec, hazir, s.hazir.length, s.komik, JSON.stringify(s.oy.map(q => [q.id, q.kad.map(k => k.p), yedekler(q).map(y => y.p), q.forma, q.tk, q.dz]))].join('|');
    if (kok && iz === M_.iz) return; M_.iz = iz;
    if (!kok) { C.textContent = ''; kok = el('div', 'hk fm'); C.append(kok); }
    kok.textContent = ''; kok.dataset.gor = M_.gor;
    const bas = el('div', 'fm-bas');
    if (M_.gor !== 'ana') { const g = el('button', 'fm-geri', '‹ Menü'); g.type = 'button'; g.onclick = () => git('ana'); bas.append(g); }
    bas.append(el('h2', '', { ana: 'Maç öncesi', kadro: 'Kadroyu düzenle', ayar: 'Taktik ve forma', rakip: 'Rakipler' }[M_.gor]), el('span', 'fm-sure', ''));
    const govde = el('div', 'fm-govde'); kok.append(bas, govde); saat();
    if (M_.gor === 'kadro') return duzenle(s, o, govde);
    if (M_.gor === 'ayar') { const eski = $('mAyar'); if (eski) delete eski.dataset.iz; const a = ayarPaneli(s), k = el('div', 'fm-ayar'); if (a) k.append(a); govde.append(k); return; }
    if (M_.gor === 'rakip') { s.oy.filter(q => q.id !== benId).forEach(q => govde.append(hkPanel(q, q.ad, kutuEl))); return; }
    const sol = el('div', 'fm-saha'), sag = el('div', 'fm-menu');
    if (o) sol.append(hkPanel(o, o.ad, kutuEl, 'benim'));
    if (o) {
      const bekle = s.oy.filter(q => !q.bot && !q.gitti && !s.hazir.includes(q.id)).length;
      const m = tus('mac', 'mac', hazir ? 'Hazırsın' : 'Maç yap', hazir ? (bekle ? bekle + ' kişi bekleniyor' : 'Sahaya çıkılıyor') : 'Takımın hazır, sahaya çık', () => yolla({ t: 'hazir' })); m.disabled = hazir; m.id = 'bHazir';
      const y = yedekler(o).length;
      sag.append(m, tus('kadro', 'kadro', 'Kadroyu düzenle', y ? y + ' yedek hazır bekliyor' : 'Dizilişine bak', () => git('kadro')), tus('taktik', 'taktik', 'Taktik ve forma', 'Oyun planı, forma, komik anlar', () => git('ayar')), tus('rakip', 'rakip', 'Rakipler', 'Kadroları ve kimyaları gör', () => git('rakip')));
    } else sag.append(tus('rakip', 'rakip', 'Kadrolar', 'İzliyorsun', () => git('rakip')));
    if (s.duyuru.length) { const d = el('div', 'fm-haber'); s.duyuru.slice(-3).forEach(t => d.append(el('p', '', t))); sag.append(d); }
    govde.append(sol, sag);
  }
  function saat() { const e = document.querySelector('.fm-sure'); if (e) e.textContent = Math.max(0, Math.ceil((sure - Date.now()) / 1000)) + ' sn'; }
  setInterval(saat, 500);

  icCiz = function (s, yeni) {
    if (s.faz !== 'kadro' || !window.hkPanel) { const k = $('gIc') && $('gIc').querySelector('.fm'); if (k) k.remove(); M_.gor = 'ana'; M_.iz = ''; return eskiIc(s, yeni); }
    if (yeni) { M_.gor = 'ana'; M_.iz = ''; delete $('gIc').dataset.sor; }
    ciz(s);
  };

  document.head.append(Object.assign(document.createElement('style'), { textContent: `
.hk.fm{overflow:auto;gap:1.6vh;padding:14px 22px 18px;background:radial-gradient(100vmax 50vmax at 0% -10%,#1fd6a333,transparent 55%),radial-gradient(100vmax 50vmax at 100% 110%,#7b4dff44,transparent 55%),linear-gradient(118deg,transparent 0 62%,#ffffff08 62% 70%,transparent 70% 74%,#ffffff06 74% 79%,transparent 79%),linear-gradient(160deg,#08102a,#101a44 55%,#06222a)}
.fm .fm-bas{flex:none;display:flex;align-items:center;gap:16px;border-bottom:3px solid;border-image:linear-gradient(90deg,#45f5d0,#ffce4f,transparent) 1;padding-bottom:8px}
.fm .fm-bas h2{flex:1;margin:0;text-align:left;font:italic 800 clamp(28px,5.6vh,50px)/1 var(--m-fb);text-transform:uppercase;letter-spacing:.02em;color:#fff;text-shadow:0 4px 0 #0007}
.fm .fm-sure{font:800 22px var(--m-fb);padding:6px 18px;background:#ffce4f;color:#241800;transform:skew(-10deg);border-radius:8px}
.hk.fm button.fm-geri{font:800 18px var(--m-fb);padding:8px 18px;border-radius:10px;background:#ffffff1f;transform:skew(-10deg)}
.fm .fm-govde{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:18px}
.fm .fm-saha{display:flex;flex-direction:column;min-height:420px}.fm .fm-saha>.hk-panel{flex:1;min-height:0}
.fm .fm-menu{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:minmax(170px,1.5fr) repeat(2,minmax(110px,1fr)) auto;gap:14px;min-height:0}
.hk.fm button.fm-tus{position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;text-align:left;padding:16px 18px;border-radius:6px 26px 6px 26px;box-shadow:0 14px 28px #0008,inset 0 0 0 2px #ffffff30;transition:transform .16s,box-shadow .16s,filter .16s;animation:fmgel .45s cubic-bezier(.2,1.4,.4,1) backwards}
.fm .fm-tus b{font:italic 800 clamp(20px,3.6vh,32px)/1.05 var(--m-fb);text-transform:uppercase;text-shadow:0 3px 0 #0005;z-index:1}.fm .fm-tus small{font-weight:800;font-size:14px;opacity:.92;z-index:1}
.fm .fm-tus svg{position:absolute;right:-6px;top:-4px;width:min(62%,150px);height:auto;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;opacity:.3;transition:transform .3s,opacity .3s}
.fm .fm-tus::after{content:'';position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(105deg,transparent,#ffffff55,transparent);transform:skew(-18deg);transition:left .5s}
.hk.fm button.fm-tus:not(:disabled):hover,.hk.fm button.fm-tus:focus-visible{transform:translateY(-5px) scale(1.015);filter:brightness(1.12);box-shadow:0 20px 36px #000a,inset 0 0 0 3px #fff}.fm .fm-tus:hover::after{left:130%}.fm .fm-tus:hover svg{transform:rotate(-8deg) scale(1.12);opacity:.5}
.hk.fm button.mac{grid-column:1/-1;background:linear-gradient(125deg,#ffe58a,#f7b32b 55%,#e0701c);color:#2b1700;animation:fmgel .45s backwards,fmnabiz 1.8s ease-in-out .5s infinite}.fm .mac b{font-size:clamp(36px,8vh,68px);text-shadow:0 4px 0 #ffffff66}.fm .mac small{font-size:17px}.fm .mac svg{stroke:#3a2000;width:200px}
.hk.fm button.mac:disabled{animation:none;filter:saturate(.45) brightness(.85)}
.hk.fm button.kadro{grid-column:1/-1;background:linear-gradient(125deg,#1fd6a3,#0b8f7d 55%,#0a4f66)}.hk.fm button.taktik{background:linear-gradient(135deg,#9b6bff,#4b2aa8)}.hk.fm button.rakip{background:linear-gradient(135deg,#3f8cff,#1c3d99)}
.fm .fm-haber{grid-column:1/-1;background:#ffffff14;border-left:5px solid #45f5d0;border-radius:6px;padding:6px 12px;text-align:left;font-weight:800;font-size:13px}.fm .fm-haber p{margin:2px 0}
.fm .fm-kulube{display:flex;flex-direction:column;gap:10px;overflow:auto;min-height:0;text-align:left}.fm .fm-kulube h3{margin:0;font:italic 800 26px var(--m-fb);text-transform:uppercase;color:#ffce4f}.fm .fm-kulube>p{margin:0;font-weight:800;color:#bfe0ff}
.fm[data-gor=kadro] .fm-govde{grid-template-columns:minmax(0,1.7fr) minmax(0,1fr)}
.fm .fm-saha.dz{gap:8px;min-height:0}.fm .fm-saha.dz>.hk-panel{flex:1;min-height:0}
.fm .fm-detay{flex:none;display:flex;align-items:center;gap:14px;height:84px;padding:0 16px;border-radius:14px;text-align:left;background:linear-gradient(100deg,#1d5f86,#17306b 55%,#101a3c);box-shadow:inset 0 -4px 0 #35e08a}
.fm .fm-detay .f{width:76px;height:80px;align-self:flex-end}.fm .fm-detay .f img{width:100%;height:100%;object-fit:cover;object-position:50% 0}.fm .fm-detay .f svg{width:100%;height:100%}
.fm .fm-detay em{font:800 46px/1 var(--m-fb);font-style:normal;color:#ffce4f}.fm .fm-detay .t{min-width:0}.fm .fm-detay .t b{display:block;font:800 24px var(--m-fb);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fm .fm-detay .t small{display:block;font-weight:800;font-size:13px;color:#bfe0ff}
.fm .fm-detay .tz{margin-left:auto;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px}.fm .fm-detay .tz>span{display:flex;flex-direction:column;align-items:center;gap:2px;font-weight:900;font-size:12px}.fm .fm-detay .tz i{width:44px;height:44px;display:grid;place-items:center;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);background:#fff;color:#0d1b24}.fm .fm-detay .tz>span.al{color:#ffd43f}.fm .fm-detay .tz>span.al i{background:linear-gradient(#ffe27a,#d8930f);color:#2c1c00}.fm .fm-detay .tz .tzsv{width:28px}
.fm .fm-bench{flex:none;border-radius:14px;overflow:hidden;background:#dcecf8;color:#12233f;text-align:left}.fm .fm-bench h3{display:inline-block;margin:0;padding:6px 14px;font:800 17px var(--m-fb);text-transform:uppercase}.fm .fm-bench>p{display:inline;font-weight:800;font-size:12px;color:#40597c}
.fm .fm-sira{display:flex;overflow-x:auto;background:#c3ddf0}
.hk.fm button.fm-yedek{flex:1 0 132px;max-width:220px;display:grid;grid-template-columns:auto 1fr auto;grid-template-rows:74px auto;align-items:end;column-gap:6px;padding:6px 10px 8px;border-radius:0;border-right:2px solid #fff;background:linear-gradient(#e8f4fd,#bcd9ee);color:#12233f;touch-action:none;cursor:grab;box-shadow:none}
.fm .fm-yedek .mv{font:800 15px var(--m-fb);border-left:5px solid #17a85c;padding-left:5px;white-space:nowrap}.fm .fm-yedek .f{width:100%;height:74px;pointer-events:none;text-align:center}.fm .fm-yedek .f img{height:100%;max-width:100%;object-fit:cover;object-position:50% 0}.fm .fm-yedek .f svg{height:60px}
.fm .fm-yedek em{font:800 30px/1 var(--m-fb);font-style:normal}.fm .fm-yedek .alt{grid-column:1/-1;border-top:4px solid #17a85c;text-align:center;padding-top:3px}.fm .fm-yedek .alt b{display:block;font:800 16px var(--m-fb);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fm .fm-yedek .tz{display:flex;justify-content:center;gap:2px;min-height:50px;margin-top:2px}.fm .fm-yedek .tz u{display:flex;flex-direction:column;align-items:center;text-decoration:none;flex:1;min-width:0}.fm .fm-yedek .tz s{text-decoration:none;font-weight:900;font-size:10px;line-height:1.1;text-align:center}.fm .fm-yedek .tz i{width:34px;height:34px;display:grid;place-items:center;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);background:#10232b;color:#fff}.fm .fm-yedek .tz i.al{background:linear-gradient(#ffe27a,#d8930f);color:#2c1c00}.fm .fm-yedek .tz .tzsv{width:21px}
.hk.fm button.fm-yedek:hover{filter:brightness(1.07)}.hk.fm button.fm-yedek.sec{background:linear-gradient(#fff3b8,#ffce4f);box-shadow:inset 0 0 0 3px #fff}
.hk.fm button.fm-en{flex:none;padding:12px;border-radius:99px;font:800 17px var(--m-fb);background:#2c6b56}
.fm .fm-bag{display:flex;flex-direction:column;gap:10px}
.fm .fm-bag .v1{--k:#7cc4ff}.fm .fm-bag .v2{--k:#ffd43f}.fm .fm-bag .v3{--k:#3dffc8}
.fm .fm-bag .kural{display:flex;flex-wrap:wrap;gap:6px;margin:0}.fm .fm-bag .kural span{display:flex;align-items:center;gap:6px;padding:3px 10px 3px 4px;border-radius:99px;background:#ffffff14;font-weight:900;font-size:13px}.fm .fm-bag .kural b{display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--k);color:#06231d;font:800 13px var(--m-fb)}
.fm .fm-bag .grup{flex:none;border-radius:16px;overflow:hidden;background:#ffffff12;box-shadow:inset 0 0 0 2px var(--k);transition:transform .15s}.fm .fm-bag .grup:hover{transform:translateX(-6px);background:#ffffff22}
.fm .fm-bag header{display:flex;align-items:center;gap:10px;padding:6px 8px 6px 14px;background:var(--k);color:#06231d}.fm .fm-bag header small{font-weight:900;font-size:11px;letter-spacing:.08em;white-space:nowrap}.fm .fm-bag header b{flex:1;min-width:0;font:800 19px var(--m-fb);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fm .fm-bag header em{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#06231d;color:var(--k);font:800 18px var(--m-fb);font-style:normal}
.fm .fm-bag .kisiler{display:flex;flex-wrap:wrap;gap:8px;padding:8px 10px}.fm .fm-bag .kisiler span{display:flex;flex-direction:column;align-items:center;width:72px}.fm .fm-bag .kisiler .f{width:50px;height:50px;border-radius:50%;overflow:hidden;background:#0d1a3d;box-shadow:0 0 0 2px var(--k)}.fm .fm-bag .kisiler img{width:100%;height:100%;object-fit:cover;object-position:50% 0}.fm .fm-bag .kisiler svg{width:100%;height:100%}.fm .fm-bag .kisiler i{font-style:normal;font-weight:800;font-size:12px;margin-top:3px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fm .fm-bag .yalniz{margin:0;font-weight:800;font-size:13px;color:#9fb0ba}.fm .hk-oyuncu{transition:opacity .2s}.fm .hk-oyuncu.sonuk{opacity:.25}
.fm .hk-oyuncu.hdf2 .hk-forma{animation:hkn .8s ease-in-out infinite alternate;filter:drop-shadow(0 0 4px #fff) drop-shadow(0 0 12px #ffce4f)}.fm .hk-oyuncu.hdf2>b{background:#ffce4f;color:#2c2100}
.fm .fm-ayar{grid-column:1/-1;overflow:auto;--ink:#fff;--soft:#bfd4ff;--k1:#ffffff12;--k2:#ffffff17;--sari:#ffce4f}.fm .fm-ayar .mayar{width:min(1000px,100%)}
.fm[data-gor=rakip] .fm-govde{grid-template-columns:repeat(auto-fit,minmax(320px,1fr));grid-auto-rows:minmax(360px,1fr)}
@keyframes fmgel{from{opacity:0;transform:translateX(40px)}}@keyframes fmnabiz{50%{box-shadow:0 0 44px #ffce4f99,inset 0 0 0 3px #fff8}}
@media(max-width:860px){.fm .fm-govde{grid-template-columns:1fr}.fm .fm-menu{order:-1}}
@media(prefers-reduced-motion:reduce){.fm *{animation:none!important}}` }));
  /* oyun planı seçimi: aynı menü tarzı. Renk = tür, büyük isim, küçük saha, artı/eksi, kimi yener */
  setTimeout(() => document.head.append(Object.assign(document.createElement('style'), { textContent: `
.plan.plan{width:min(1240px,100%);gap:10px;justify-content:flex-start;padding:8px 14px 16px}
.plan.plan>h2{font:italic 800 clamp(30px,5.4vh,52px)/1.05 var(--m-fb);text-transform:uppercase;color:#fff;text-shadow:0 4px 0 #0008}.plan.plan .planalt{margin:0;font-size:15px}
.plan.plan .plantk{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;width:100%}
.plan.plan .tkb{--t:#f7a21b;position:relative;gap:7px;padding:0 0 10px;overflow:hidden;border:0;border-radius:10px 30px 10px 30px;color:#fff;background:linear-gradient(170deg,color-mix(in srgb,var(--t) 35%,#101a44),#0d1433 75%);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--t) 70%,transparent),0 12px 26px #0008}
.plan.plan .tkb[data-g="Hücum"]{--t:#ff5a3d}.plan.plan .tkb[data-g="Savunma"]{--t:#2f9bff}
.plan.plan .tkb .tku{padding:9px 14px;background:linear-gradient(100deg,var(--t),color-mix(in srgb,var(--t) 55%,#101a44));justify-content:space-between}.plan.plan .tkb .tku b{font:italic 800 clamp(20px,2.9vh,27px)/1.05 var(--m-fb);text-transform:uppercase;text-shadow:0 2px 0 #0006;color:#fff}.plan.plan .tkb .tku em{background:#fff!important;color:#14213f}
.plan.plan .tkb .tksaha{width:calc(100% - 24px)}
.plan.plan .tkb>small{font-size:14px;font-weight:800;color:#dbe6ff;padding:0 10px;min-height:2.4em;display:flex;align-items:center;justify-content:center}
.plan.plan .tkb>.tkar,.plan.plan .tkb>.tkek{display:flex;align-items:center;gap:8px;width:calc(100% - 20px);margin:0;padding:5px 10px;border-radius:12px;text-align:left;font-size:13.5px;line-height:1.2;font-weight:900;background:#0f8a5c;color:#fff;box-shadow:none}.plan.plan .tkb>.tkek{background:#b9223c}
.plan.plan .tkb .tkar i,.plan.plan .tkb .tkek i{width:22px;height:22px;font-size:20px}
.plan.plan .planez{width:calc(100% - 20px);gap:6px}.plan.plan .planez span{display:flex;flex-direction:column;gap:2px;padding:4px 6px;border-radius:10px;background:#ffffff14;box-shadow:none;color:#fff}.plan.plan .planez small{font-weight:900;font-size:11px;text-transform:uppercase;color:#6dffb6}.plan.plan .planez .zor small{color:#ff9d8a}.plan.plan .planez b{font:800 13.5px var(--m-fb)}
.plan.plan .tkb:hover{transform:translateY(-4px);filter:brightness(1.1)}
.plan.plan .tkb[aria-pressed=true]{transform:none;box-shadow:inset 0 0 0 5px #ffd43f,0 0 40px #ffd43faa;background:linear-gradient(170deg,#4a3c0d,#141c42 75%);color:#fff}.plan.plan .tkb[aria-pressed=true]>small{color:#ffe9a0}
.plan.plan .planok{font:italic 800 26px var(--m-fb);text-transform:uppercase;min-width:360px;min-height:64px;border-radius:8px 28px 8px 28px;background:linear-gradient(125deg,#ffe58a,#f7b32b 55%,#e0701c);color:#2b1700}
.plan.plan .tkb .tku{flex-wrap:nowrap}.plan.plan .tkb .tku b{font-size:clamp(18px,1.55vw,25px)!important;white-space:nowrap;min-width:0}.plan.plan .tkb .tku em{flex:none}
.plan.plan .tkb .tksaha{flex:1 1 0!important;height:auto!important;min-height:52px!important;background:repeating-linear-gradient(90deg,#2fae62 0 12.5%,#279552 12.5% 25%)!important}
.plan.plan .tkb .tksaha::after{left:50%;right:auto;top:8%;bottom:8%;border-top:0;border-left:2px solid #ffffff66}
.plan.plan .tkb .tksaha::before{content:'';position:absolute;left:0;top:26%;bottom:26%;width:9%;border:2px solid #ffffff88;border-left:0}
.plan.plan .tkb .tksaha s{width:11px!important;height:11px!important;margin:-6px!important;border-width:2px!important}
.plan.plan .planez{display:flex!important;flex-direction:column;gap:5px!important}
.plan.plan .planez>span{flex:none;display:flex!important;flex-direction:row;align-items:center;gap:8px;padding:5px 8px!important;border-radius:12px;background:#0f8a5c33!important;box-shadow:inset 0 0 0 1.5px #3dffc877!important;text-align:left}
.plan.plan .planez>span.zor{background:#b9223c38!important;box-shadow:inset 0 0 0 1.5px #ff8aa077!important}
.plan.plan .planez small{flex:none;min-width:86px;font-size:12.5px!important;text-transform:none!important;line-height:1.1}.plan.plan .planez b{display:flex;flex-wrap:wrap;gap:6px}
.plan.plan .planez b i{font:800 13px/1 var(--m-fb)!important;font-style:normal!important;padding:5px 10px;border-radius:99px;background:#fff;color:#0b5c3d;width:auto!important;height:auto!important}.plan.plan .planez .zor b i{color:#a3152f}
@media(max-width:860px){.plan.plan .plantk{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-height:1000px) and (min-width:861px){.plan.plan .tkb{gap:4px;padding-bottom:6px}.plan.plan .tkb .tku{padding:5px 14px}.plan.plan .tkb>small{font-size:12.5px;min-height:0}.plan.plan .tkb>.tkar,.plan.plan .tkb>.tkek{font-size:12px;padding:3px 8px}.plan.plan .planez b{font-size:12px}.plan.plan .tkb .tksaha{height:44px}.plan.plan .planalt{display:none}}` })), 0);
}
