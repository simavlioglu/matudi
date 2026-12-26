/* PC görünümünün oyuncu değişikliği: altta ince bir şerit, sahadaki topçular küçük kartlarla. Karta bas, değişsin. Maç görünmeye devam eder. */
(() => {
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
.pcdg{position:absolute;left:50%;bottom:14px;translate:-50% 0;z-index:9;width:max-content;max-width:96%;display:flex;flex-direction:column;gap:8px;padding:10px 16px 12px;zoom:var(--u,1);border-radius:22px;background:linear-gradient(165deg,#1b2458f5,#0c1330f8);box-shadow:0 0 0 3px #ffce4f,0 18px 40px #000c;animation:dggel .25s}
.pcdg header{display:flex;align-items:center;gap:14px}.pcdg h3{margin:0;font:italic 800 24px/1 var(--m-fb);text-transform:uppercase;color:#fff}.pcdg header span{flex:1;font-weight:800;font-size:13px;color:#bfd4ff}
.pcdg .iptal{border:0;border-radius:99px;padding:6px 16px;font:800 14px var(--m-fb);background:#ffffff1f;color:#fff;cursor:pointer}
.pcdg .sira{display:flex;justify-content:center;gap:10px}
.pcdg .sut{display:flex;flex-direction:column;align-items:center;gap:4px;width:clamp(78px,7.6vw,104px)}
.pcdg .kk{position:relative;display:block;width:100%;aspect-ratio:.72;border:0;padding:0;background:none;cursor:pointer;transition:translate .15s,scale .15s,filter .15s}.pcdg .kk .fk{display:block;position:relative;width:100%;height:100%;container-type:size;filter:drop-shadow(0 5px 5px #000a)}
.pcdg .kk>b{position:absolute;left:-5px;top:-5px;width:22px;height:22px;display:grid;place-items:center;border-radius:7px;background:#fff;color:#111;font:800 13px var(--m-fb)}
.pcdg .kk:hover,.pcdg .kk:focus-visible,.pcdg .kk.on{translate:0 -7px;scale:1.08;filter:drop-shadow(0 0 12px #ffce4f);outline:0}
.pcdg .en{width:100%;height:7px;border-radius:99px;background:#ffffff22;overflow:hidden}.pcdg .en i{display:block;height:100%;background:#3dffc8}.pcdg .en.orta i{background:#ffd43f}.pcdg .en.az i{background:#ff5478}
.pcdg .net{width:100%;border-radius:8px;text-align:center;font:800 17px/22px var(--m-fb);color:#fff;background:#5d6b86}.pcdg .net.art{background:#0f8a5c}.pcdg .net.eks{background:#b9223c}
.pcdg .gir{width:100%;text-align:center;font-weight:800;font-size:11px;color:#ffe9a0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pcdg .sut .kk{pointer-events:auto}.pcdg .kul{display:flex;justify-content:center;align-items:center;gap:12px;padding:8px 14px;border-radius:16px;background:#3a2410cc;border:2px solid #d9a35c}.pcdg .kul u{text-decoration:none;font:800 16px var(--m-fb);text-transform:uppercase;color:#ffe2ad}.pcdg .kul .kk{width:clamp(72px,7vw,96px);cursor:grab;touch-action:none}
.pchayalet{position:fixed!important;z-index:10050;translate:-50% -50%;rotate:6deg;pointer-events:none;aspect-ratio:.72;border:0;padding:0;background:none}.pchayalet .fk{display:block;position:relative;width:100%;height:100%;container-type:size;filter:drop-shadow(0 16px 14px #000c)}.pchayalet>b{display:none}
.pc .degl{display:none}.pc.pcdga :is(.takvs,.mgdeg,.pcrd,.pcipu,.pcisim,.mgson){opacity:0;pointer-events:none}@keyframes dggel{from{opacity:0;transform:translateY(30px)}}` }));
  let D = null, D_Y = [], D_sec = null;   // açık şerit, kulübe, seçili yedek
  const yenile = () => { if (!D) return; const L = liste(D.s); if (!L) return; D.L = L; D.iz = iz_(L); D.hv = -1; ciz_(L); };
  /* yedek kartı sürüklenir ya da basılıp seçilir */
  function tut(b, p) {
    b.addEventListener('pointerdown', e => {
      if (!D) return; e.preventDefault(); const x0 = e.clientX, y0 = e.clientY; let h = null, hedef = -1;
      const altinda = q => { const s = document.elementFromPoint(q.clientX, q.clientY)?.closest('.pcdg .sut'); return s ? Number(s.dataset.n) : -1; };
      const yurut = q => {
        if (!h && Math.hypot(q.clientX - x0, q.clientY - y0) < 6) return;
        if (!h) { h = b.cloneNode(true); h.classList.add('pchayalet'); h.style.width = b.offsetWidth + 'px'; document.body.append(h); D_sec = p; yenile(); }
        h.style.left = q.clientX + 'px'; h.style.top = q.clientY + 'px'; const n = altinda(q); if (n !== hedef) { hedef = n; ustune(n); }
      };
      const birakildi = q => {
        removeEventListener('pointermove', yurut); removeEventListener('pointerup', birakildi); removeEventListener('pointercancel', birakildi);
        if (!h) { D_sec = D_sec === p ? null : p; S_.tik(); return yenile(); }
        h.remove(); const n = q.type === 'pointerup' ? altinda(q) : -1; if (n >= 0) sec(n);
      };
      addEventListener('pointermove', yurut); addEventListener('pointerup', birakildi); addEventListener('pointercancel', birakildi);
    });
  }
  function liste(s) {   // oyundaki hesabın aynısı (degisHesap)
    const m = s.macs[mv.sec], B = mv.b[mv.sec], t = m.a === benId ? 0 : m.b === benId ? 1 : -1, c = B.L.length && B.L[B.L.length - 1], o = ben(); if (t < 0 || !c || !c.kon || !o) return null;
    D_Y = yedekler(o).filter(q => !m.mk[t].some(k => k[0] === q.p)); if (D_sec != null && !D_Y.some(q => q.p === D_sec)) D_sec = null;
    return m.mk[t].map((k, i) => ({ i, p: P(k[0]), kon: c.kon[t * 7 + i], h: degisHesap(o, m, t, i, c.kon[t * 7 + i], D_sec) })).filter(x => x.i && x.kon != null);
  }
  const iz_ = L => L.map(x => [x.i, Math.round(x.kon / 4), x.h.net, x.h.p]).join();
  function ciz_(L) {
    const k = D.kutu, sira = el('div', 'sira'), bas = el('header'); k.textContent = ''; D.K = [];
    const ip = el('button', 'iptal', 'Vazgeç (Esc)'); ip.type = 'button'; ip.onclick = birak;
    bas.append(el('h3', '', 'Oyuncu değişikliği'), el('span', '', D_Y.length ? 'Yedek kartını çıkacak topçunun üstüne sürükle' : 'Yedeğin yok: çıkacak topçuya bas, altyapıdan girer'), ip);
    L.forEach((x, n) => {
      const c = el('div', 'sut'), b = el('button', 'kk'); c.dataset.n = n; b.type = 'button'; if (window.sahaKart) b.append(window.sahaKart(x.p, { r: x.p[6], m: x.p[3] })); else b.textContent = x.p[0]; b.append(el('b', '', String(n + 1)));
      b.setAttribute('aria-label', kitle(x.p[0]) + ' çıksın'); b.title = (Math.round(x.h.yor) ? 'Yorgun, -' + Math.round(x.h.yor) : 'Dinç') + ' · enerji ' + Math.round(x.kon); b.onclick = () => sec(n); b.onpointerenter = () => ustune(n);
      const e = el('div', 'en' + (x.kon <= 42 ? ' az' : x.kon <= 65 ? ' orta' : '')), d = el('i'); d.style.width = x.kon + '%'; e.append(d); e.title = 'Enerji ' + Math.round(x.kon);
      const net = el('div', 'net' + (x.h.net > 0 ? ' art' : x.h.net < 0 ? ' eks' : ''), (x.h.net > 0 ? '+' : '') + x.h.net); net.title = 'Takım gücüne etkisi';
      c.append(b, e, net, el('span', 'gir', '↑ ' + (x.h.p == null ? 'Altyapı' : kitle(P(x.h.p)[0])))); sira.append(c); D.K.push(b);
    });
    k.append(bas, sira); kulube();
  }
  function kulube() {
    if (!D_Y.length) return; const k = el('div', 'kul'); k.append(el('u', '', '🪑 Yedekler'));
    D_Y.forEach(q => { const p = P(q.p), b = el('button', 'kk yd' + (D_sec === q.p ? ' on' : '')); b.type = 'button'; b.setAttribute('aria-label', kitle(p[0]) + ' girsin'); if (window.sahaKart) b.append(window.sahaKart(p, { r: p[6], m: p[3] })); else b.textContent = p[0]; tut(b, q.p); k.append(b); });
    D.kutu.append(k);
  }
  function ac(s) {
    const L = liste(s); if (!L || !L.length) return; const kutu = el('div', 'pcdg'); mv.q('.mgsahne').append(kutu);
    D = { kutu, L, K: [], hv: -1, mv, s, iz: iz_(L) }; mv.kok.classList.add('pcdga'); ciz_(L);
  }
  function ustune(i) { if (!D || D.hv === i) return; D.hv = i; D.K.forEach((b, n) => b.classList.toggle('on', n === i)); if (i >= 0) S_.tik(); }
  function kapat() { D_sec = null; document.querySelector('.pchayalet')?.remove(); const d = D; D = null; if (!d) return; if (d.mv.kok) d.mv.kok.classList.remove('pcdga'); d.kutu.remove(); }
  function birak() { if (!D) return; const b = mv && mv.kok.querySelector('.degk'); if (b && mv.dgA) b.click(); kapat(); }
  function sec(i) {
    if (!D || !D.L[i]) return; const x = D.L[i]; S_.teklif(); mv.dgA = 0; yolla({ t: 'degis', s: x.i, p: D_sec }); mv.kok.querySelector('.mgdeg')?.remove(); kapat();
  }
  window.pcDegis = { get acik() { return !!D; }, sec, birak, ok(y) { if (!D) return; const n = D.K.length; ustune(((D.hv < 0 ? (y > 0 ? -1 : 0) : D.hv) + y + n) % n); }, tamam() { if (D && D.hv >= 0) sec(D.hv); }, ciz(s) {
    const a = !!mv.dgA && !!mv.kok.querySelector('.degl');
    if (a && !D) ac(s); else if (D && (!a || D.mv !== mv)) kapat();
    else if (D) { const L = liste(s); if (L && iz_(L) !== D.iz) { D.iz = iz_(L); D.L = L; const hv = D.hv; D.hv = -1; ciz_(L); if (hv >= 0) ustune(hv); } }
  } };
})();
/* korner ya da penaltı sorusu çıkınca değişiklik paneli kenara çekilir, soru bitince geri gelir */
document.head.append(Object.assign(document.createElement('style'), { textContent: '.pcdga:has(.mgkarar:not([hidden]) .krs) .pcdg{display:none}' }));
