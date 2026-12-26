/* Oda kurulumu herkese görünür. Üç yol: kurucu seçer / oylama / çark (çarkta kazanan seçer). Kararı hep odayı kuran uygular. */
'use strict';
{
  const BOLUM = [['sMod', 'mod', () => MODLAR, 'acik'], ['sOrtak', 'es', () => ORTAK, 'tek'], ['sFormat', 'format', () => FORMAT, 'kupa'], ['sHavuz', 'havuz', () => HAVUZ, 'karisik']];
  const YOL = [['kurucu', '👑', 'Kurucu seçer', 'Kararı kurucu verir'], ['oy', '🗳️', 'Oylama', 'Herkes oy verir, çok olan kazanır'], ['cark', '🎡', 'Çark çevir', 'Çıkan kişi oyunu seçer']];
  const RENK = ['#ff5478', '#1fd6a3', '#ffd43f', '#9b6bff', '#3aa6ff', '#ff8a3d', '#e76bd0', '#7ed957'];
  const kisiler = s => [...s.oy, ...Array.from({ length: Math.max(0, Math.min(s.cfg.bot, 8 - s.oy.length)) }, (_, i) => ({ id: 'bot' + i, ad: 'Bot ' + (i + 1) }))];
  const kisa = ad => (ad || 'Oyuncu').slice(0, 9), rast = L => L[Math.floor(Math.random() * L.length)];
  let gordum = null, donuyor = 0, sonOy = '';

  function islemOy(id, a) {
    if (H || !a) return;
    const b = BOLUM.find(x => x[1] === a.k); if (a.t !== 'oy' || !b || !b[2]().some(x => x[0] === a.v)) return;
    if (cfg.yol === 'oy') { const O = (cfg.oylar ||= {}); (O[id] ||= {})[a.k] = a.v; }
    else if (cfg.yol === 'cark' && id === cfg.secen && !donuyor) cfg[a.k] = a.v; else return;
    odaYay();
  }
  Net.onAction((id, a) => { if (Net.isHost() && a && a.t === 'oy') islemOy(id, a); });
  const gonder = (k, v) => { const a = { t: 'oy', k, v }; if (host()) islemOy(benId, a); else Net.act(a); };

  function say(s, k) { const n = {}; s.oy.forEach(o => { const v = s.cfg.oylar?.[o.id]?.[k]; if (v) (n[v] ||= []).push(o.ad); }); return n; }
  function oylariUygula() { const s = odaDurum(); BOLUM.forEach(([, k]) => { const n = say(s, k), en = Math.max(0, ...Object.values(n).map(x => x.length)); if (en) cfg[k] = rast(Object.keys(n).filter(v => n[v].length === en)); }); }

  function cevir() {
    if (donuyor) return; const L = kisiler(odaDurum()), i = Math.floor(Math.random() * L.length);
    cfg.cark = { n: Date.now(), L: L.map(o => kisa(o.ad)), i }; cfg.secen = L[i].id; donuyor = 1; odaYay();
    setTimeout(() => { donuyor = 0; if (H) return; if (L[i].id.startsWith('bot') && cfg.secen === L[i].id) BOLUM.forEach(([, k, l]) => { if (k !== 'es') cfg[k] = rast(l())[0]; }); odaYay(); }, 4600);
  }
  function carkGoster(c) {
    $('oyCark')?.remove(); const n = c.L.length, d = 360 / n, kat = el('div'); kat.id = 'oyCark';
    const disk = el('div', 'disk'), sonuc = el('div', 'kazan', 'Çark dönüyor…');
    disk.style.background = 'conic-gradient(' + c.L.map((_, i) => RENK[i % 8] + ' ' + i * d + 'deg ' + (i + 1) * d + 'deg').join() + ')';
    c.L.forEach((ad, i) => { const y = el('span', '', ad); y.style.transform = 'rotate(' + ((i + .5) * d - 90) + 'deg)'; disk.append(y); });
    const g = el('div', 'gobek'); g.append(el('i', 'ibre'), disk, el('div', 'orta', '⚽'));
    for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, q = el('i', 'ampul' + (i % 2 ? ' tek' : '')); q.style.left = 50 + 53.5 * Math.cos(a) + '%'; q.style.top = 50 + 53.5 * Math.sin(a) + '%'; g.append(q); }
    kat.append(el('div', 'isin'), el('div', 'cbas', 'Kim seçecek?'), g, sonuc); document.body.append(kat);
    disk.getBoundingClientRect(); disk.style.transform = 'rotate(' + (360 * 6 - (c.i + .5) * d) + 'deg)';
    let t = 0; const tik = () => { if (t++ < 18) { S_.tik(); setTimeout(tik, 60 + t * t); } }; tik();
    setTimeout(() => { sonuc.textContent = '🎉 ' + c.L[c.i] + ' seçiyor!'; sonuc.classList.add('var'); kat.classList.add('bitti'); S_.iyi();
      for (let i = 0; i < 110; i++) { const k = el('i', 'konfeti'); k.style.cssText = 'left:' + Math.random() * 100 + '%;background:' + RENK[i % 8] + ';animation-delay:' + Math.random() * .5 + 's;animation-duration:' + (1.3 + Math.random()) + 's'; kat.append(k); } }, 3700);
    setTimeout(() => kat.remove(), 6400); kat.onclick = () => kat.remove();
  }

  /* her seçim kendi büyük menüsünde: ana ekranda üç büyük düğme kalır */
  const ozet = el('div'); ozet.id = 'oyOzet'; $('btnBasla').before(ozet);
  const MENU = [['oyMod', 'Oyun modu', ['sMod']], ['oyMac', 'Maç şekli', ['sOrtak', 'sFormat']], ['oyHavuz', 'Futbolcu havuzu', ['sHavuz']]].map(([id, ad, ic]) => {
    const M_ = el('div', 'oyp'); M_.id = id; M_.hidden = true; const n = ['oyMod', 'oyMac', 'oyHavuz'].indexOf(id);
    const K = el('div', 'kutu'), U = el('header'), kap = el('button', 'kapat', '‹ Geri'), d = el('p', 'hd'), ac = el('button', 'oyac'); kap.type = ac.type = 'button';
    kap.onclick = () => { S_.tik(); n ? git(n - 1) : kapa(); }; ac.id = id + 'Ac'; ac.onclick = () => { S_.kart(); git(n); };
    const ileri = el('button', 'ileri', n === 2 ? 'Bitir ›' : 'Devam ›'), Y = el('nav', 'adim'); ileri.type = 'button'; ileri.onclick = () => { S_.tik(); git(n + 1); };
    ['Oyun modu', 'Maç şekli', 'Futbolcu havuzu'].forEach((x, j) => { const q = el('button', j === n ? 'su' : j < n ? 'bitti' : ''); q.type = 'button'; q.append(el('i', '', j < n ? '✓' : String(j + 1)), el('span', '', x)); q.onclick = () => git(j); Y.append(q); });
    U.append(kap, el('h3', '', ad), d, ileri); K.append(Y, U); ozet.append(ac); ic.forEach(x => { const L = $(x); if (L.previousElementSibling?.tagName === 'H2') L.previousElementSibling.hidden = true; K.append(L); });
    M_.append(K); $('eOda').append(M_);
    K.addEventListener('click', e => { if (e.target.closest('.modlar button, .havuz button') && !e.target.closest('#sOrtak')) setTimeout(() => { if (!M_.hidden) git(n + 1); }, 550); }, true);
    return { id, ad, ic, M: M_, d, ac };
  });
  const BIT = el('div', 'oyp'); BIT.id = 'oyBit'; BIT.hidden = true; $('eOda').append(BIT);
  const kapa = () => { MENU.forEach(m => { m.M.hidden = true; }); BIT.hidden = true; };
  function git(i) { MENU.forEach((m, j) => { m.M.hidden = j !== i; }); BIT.hidden = i !== 3; if (i === 3) bitCiz(true); }
  function bitCiz(efekt) {
    const s = S(); if (!s) return; const yol = s.cfg?.yol || 'kurucu', K = el('div', 'kutu' + (efekt ? ' yeni' : '')), L = el('div', 'secilenler'), alt = el('div', 'alt');
    MENU.forEach((m, j) => { const q = el('button', 'sk sk' + j); q.type = 'button'; q.innerHTML = m.ac.innerHTML; q.onclick = () => git(j); L.append(q); });
    K.append(el('h3', '', yol === 'oy' ? 'Oyun verildi!' : 'Hazır!'), L);
    if (yol === 'oy') K.append(el('p', 'sayac', '🗳️ ' + s.oy.filter(o => s.cfg.oylar?.[o.id]).length + '/' + s.oy.length + ' kişi oy verdi'));
    const d = el('button', 'kapat', '‹ Değiştir'); d.type = 'button'; d.onclick = () => git(0); alt.append(d);
    if (host()) { const b = el('button', 'basla', 'Pazarı aç'); b.type = 'button'; b.onclick = () => $('btnBasla').click(); alt.append(b); }
    else alt.append(el('p', 'sayac', 'Kurucu pazarı açınca başlayacak.'));
    K.append(alt);
    if (efekt) { S_.iyi(); for (let i = 0; i < 60; i++) { const k = el('i', 'konfeti'); k.style.cssText = 'left:' + Math.random() * 100 + '%;background:' + RENK[i % 8] + ';animation-delay:' + Math.random() * .4 + 's;animation-duration:' + (1.4 + Math.random()) + 's'; K.append(k); } }
    BIT.textContent = ''; BIT.append(K);
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') kapa(); });
  new MutationObserver(() => { if (!$('eOda').getClientRects().length) kapa(); }).observe($('eOda'), { attributes: true });

  const eski = odaCiz;
  odaCiz = function () {
    eski();
    const s = S(); if (!s || s.faz !== 'oda') return; const c = s.cfg || cfg, a = host(), yol = c.yol || 'kurucu', form = $('btnBasla').parentElement;
    let U = $('oyYol'); if (!U) { U = el('div'); U.id = 'oyYol'; const b = el('h2', '', 'Kim karar versin?'), D = el('div', 'yollar'), p = el('div', 'durum'); U.append(b, D, p); form.prepend(U); }
    const D = U.querySelector('.yollar'); D.textContent = '';
    YOL.forEach(([k, i, ad, ne], n) => {   // bilerek <button> ve aria-pressed değil: bazı tarayıcılarda ilk düğme görünmüyordu
      const q = el('div', 'yol krr-' + n), sec = yol === k; q.setAttribute('role', 'button'); q.tabIndex = a ? 0 : -1; q.dataset.s = sec ? '1' : '0'; if (!a) q.dataset.kapali = '1';
      q.append(el('i', '', i), el('b', '', ad), el('small', '', ne), el('span', 'yrz', k === 'cark' ? (sec ? '✓ SEÇİLDİ' : 'SEÇ') : sec ? '✓ SEÇİLDİ · AÇ ›' : 'SEÇ ›'));
      q.onclick = () => { if (!a) return; S_.kart(); const ayni = (cfg.yol || 'kurucu') === k; if (!ayni) { cfg.oylar = {}; cfg.secen = null; cfg.oyTur = Date.now(); } cfg.yol = k; odaYay(); if (k === 'kurucu' || (k === 'oy' && ayni)) git(0); }; q.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); q.onclick(); } }; D.append(q); });
    const kim = kisiler(s).find(o => o.id === c.secen), P_ = U.querySelector('.durum'); P_.textContent = ''; P_.hidden = yol === 'kurucu';
    if (yol === 'oy') P_.append(el('span', '', '🗳️ Her bölümden birine dokun. ' + s.oy.filter(o => c.oylar?.[o.id]).length + '/' + s.oy.length + ' kişi oy verdi.'));
    if (yol === 'cark') { P_.append(el('span', '', donuyor ? 'Çark dönüyor…' : kim ? (c.secen === benId ? '🎉 Seçim sende! İstediğini seç.' : '🎉 Seçim ' + kisa(kim.ad) + ' adlı oyuncuda.') : a ? 'Çarkı çevir, kim çıkarsa o seçsin.' : 'Çarkı kurucu çevirecek.')); if (a) { const q = el('button', 'cevir', kim ? '🎡 Yeniden çevir' : '🎡 Çarkı çevir'); q.type = 'button'; q.onclick = cevir; P_.append(q); } }
    BOLUM.forEach(([id, k, l, vars]) => {
      const L = l(), n = yol === 'oy' ? say(s, k) : {};
      [...$(id).children].forEach((b, i) => {
        const v = L[i][0]; b.querySelector('.oylar')?.remove();
        b.disabled = !(yol === 'kurucu' ? a : yol === 'oy' ? true : c.secen === benId);
        b.classList.toggle('pasif', b.disabled);
        b.setAttribute('aria-pressed', String(yol === 'oy' ? c.oylar?.[benId]?.[k] === v : (c[k] || vars) === v));
        b.onclick = () => { S_.kart(); if (yol === 'kurucu') { cfg[k] = v; odaYay(); } else gonder(k, v); };
        if (id !== 'oyYol') { let g = b.querySelector('.dgm'); if (!g) { g = el('span', 'dgm'); b.append(g, el('span', 'onay', '✓')); }
          const sec = b.getAttribute('aria-pressed') === 'true'; g.textContent = sec ? (yol === 'oy' ? '✓ OYUN BUNDA' : '✓ SEÇTİN') : yol === 'oy' ? 'OY VER' : 'SEÇ'; }
        if (n[v]) { const o = el('em', 'oylar'); n[v].forEach(ad => o.append(el('i', '', (ad || '?').slice(0, 2)))); o.append(el('b', '', String(n[v].length))); b.append(o); }
      });
    });
    const bul = (L, v, vars) => L.find(x => x[0] === (v || vars)) || L[0];
    MENU.forEach(m => {
      const sec = m.ic.filter(x => !(x === 'sOrtak' && solo)).map(x => { const [, k, l, vars] = BOLUM.find(q => q[0] === x); return { k, x: bul(l(), yol === 'oy' ? c.oylar?.[benId]?.[k] : c[k], vars), bekler: yol === 'oy' && !c.oylar?.[benId]?.[k] }; }), ilk = sec[0];
      const resim = m.id === 'oyHavuz' ? forma(['', HFORMA[ilk.x[0]]]) : IKMOD[m.id === 'oyMac' ? sec[sec.length - 1].x[0] : ilk.x[0]], bekler = sec.some(q => q.bekler);
      m.ac.innerHTML = resim; const y = el('span'); y.append(el('i', '', m.ad), el('b', '', bekler ? 'Oyunu ver' : sec.map(q => q.x[1]).join(' · ')), el('small', '', bekler ? 'Dokun ve birini seç' : sec.map(q => q.x[2]).join(' · ')));
      m.ac.append(y, el('em', '', yol === 'oy' ? 'Oy ver ›' : yol === 'cark' && c.secen !== benId ? 'Bak ›' : yol === 'kurucu' && !a ? 'Bak ›' : 'Değiştir ›'));
      m.d.textContent = yol === 'oy' ? '🗳️ Oyunu ver, en çok oy alan oynanır' : yol === 'cark' ? (c.secen === benId ? '🎡 Çark sana çıktı, sen seç!' : kim ? '🎡 ' + kisa(kim.ad) + ' seçiyor' : '🎡 Önce çark çevrilecek') : a ? '👑 Birine dokun' : '👑 Kurucu seçiyor';
      if (a && yol === 'cark') { const q = el('button', 'cevir', '🎡 Çarkı çevir'); q.type = 'button'; q.onclick = cevir; m.d.append(q); }
    });
    [...$('sHavuz').children].forEach((b, i) => { if (!b.querySelector('.say')) b.append(el('em', 'say', OYUNCULAR.filter(p => !alty(p) && HAVUZ[i][3](p)).length + ' futbolcu')); });
    if (!a) $('odaNot').textContent = yol === 'kurucu' ? 'Kurucu pazarı açınca başlayacak.' : '';
    if (c.cark) { if (gordum !== null && gordum !== c.cark.n) { carkGoster(c.cark); if (c.secen === benId) setTimeout(() => { if (S()?.faz === 'oda') git(0); }, 6500); } gordum = c.cark.n; } else gordum = 0;
    const oyAn = yol === 'oy' ? 'oy' + (c.oyTur || 0) : ''; if (oyAn && oyAn !== sonOy) setTimeout(() => { if (S()?.faz === 'oda') git(0); }, 250); sonOy = oyAn;
    if (!BIT.hidden) bitCiz();
  };
  const basla = $('btnBasla').onclick;
  $('btnBasla').onclick = e => {
    if (cfg.yol === 'oy') oylariUygula();
    if (cfg.yol === 'cark') { if (donuyor) return; if (!cfg.secen) return cevir(); }
    kapa(); basla.call($('btnBasla'), e);
  };

  document.head.append(Object.assign(document.createElement('style'), { textContent: `
#oyYol h2{margin-top:0}#oyYol .yollar{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#oyYol .yol{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 6px;border:0;border-radius:8px 22px 8px 22px;color:#fff;cursor:pointer;opacity:.6;filter:saturate(.6);transition:.15s}
#oyYol .krr-0{background:linear-gradient(135deg,#f7a72b,#a8540c)}#oyYol .krr-1{background:linear-gradient(135deg,#1fd6a3,#0a5f66)}#oyYol .krr-2{background:linear-gradient(135deg,#ff5478,#6a2aa8)}
#oyYol .yol i{font-style:normal;font-size:28px}#oyYol .yol b{font:italic 800 17px var(--m-fb);text-transform:uppercase}#oyYol .yol small{font-weight:800;font-size:11px}
#oyYol .yol[data-s="1"]{opacity:1;filter:none;box-shadow:0 0 0 3px #ffce4f,0 0 24px #ffce4f88;transform:translateY(-2px)}#oyYol .yol[data-kapali]{cursor:default}
#oyYol .durum{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:8px;padding:8px 14px;border-radius:14px;background:#ffffff14;font-weight:900;color:#fff}#oyYol .durum[hidden]{display:none}
#oyYol .cevir{border:0;border-radius:99px;padding:10px 22px;font:italic 800 18px var(--m-fb);text-transform:uppercase;color:#2b1700;background:linear-gradient(125deg,#ffe58a,#f7b32b 55%,#e0701c);cursor:pointer;box-shadow:0 0 20px #ffce4f88}
#eOda :is(.modlar,.havuz) button{position:relative}#eOda .oylar{position:absolute;right:4px;bottom:-9px;z-index:2;display:flex;align-items:center;font-style:normal;pointer-events:none}
#eOda .oylar i{width:24px;height:24px;margin-left:-6px;display:grid;place-items:center;border-radius:50%;border:2px solid #fff;background:#3b5bdb;color:#fff;font:800 10px var(--m-fb);font-style:normal;text-transform:uppercase}
#eOda .oylar b{margin-left:4px;min-width:24px;padding:2px 7px;border-radius:99px;background:#ffd43f;color:#111;font:800 14px var(--m-fb)}
#oyCark{position:fixed;inset:0;z-index:999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4vh;overflow:hidden;background:radial-gradient(circle at 50% 50%,#3a2280f5,#070a22fa 70%);backdrop-filter:blur(6px)}
#oyCark .isin{position:absolute;left:50%;top:50%;width:220vmax;aspect-ratio:1;translate:-50% -50%;background:repeating-conic-gradient(#ffd43f1c 0 7deg,transparent 7deg 20deg);animation:oydon 24s linear infinite}
#oyCark .cbas{position:relative;font:italic 800 clamp(34px,6vh,64px)/1 var(--m-fb);text-transform:uppercase;color:#fff;text-shadow:0 6px 0 #0009,0 0 30px #ff5478}
#oyCark .gobek{position:relative;width:min(70vw,56vh);aspect-ratio:1;margin:2vh 0}#oyCark .gobek::before{content:'';position:absolute;inset:-8%;border-radius:50%;background:linear-gradient(160deg,#fff3bd,#e0901c 45%,#7a3f06 60%,#ffce4f);box-shadow:0 0 80px #ffce4faa,0 30px 60px #000c}
#oyCark .disk{position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 40px #0008,0 0 0 6px #fff;transition:transform 3.6s cubic-bezier(.12,.7,.1,1)}
#oyCark .disk::after{content:'';position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 50% 50%,#ffffff55,transparent 45%,#0000 70%,#0006),repeating-conic-gradient(#ffffff22 0 1deg,transparent 1deg 22.5deg)}
#oyCark .disk span{position:absolute;left:50%;top:50%;z-index:1;width:45%;height:0;display:flex;align-items:center;justify-content:flex-end;transform-origin:0 0;font:800 clamp(18px,3.4vh,34px) var(--m-fb);text-transform:uppercase;color:#fff;text-shadow:0 3px 0 #000a,0 0 8px #000c;white-space:nowrap}
#oyCark .orta{position:absolute;left:50%;top:50%;translate:-50% -50%;width:22%;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font-size:clamp(28px,6vh,60px);background:radial-gradient(circle at 35% 30%,#fff,#ffd43f 50%,#b86a08);box-shadow:0 0 0 6px #7a3f06,0 8px 20px #000a}
#oyCark .ampul{position:absolute;width:2.6%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;background:#fffbe8;box-shadow:0 0 12px 3px #ffe58a;animation:oyamp .5s steps(1) infinite}#oyCark .ampul.tek{animation-delay:.25s}
#oyCark .ibre{position:absolute;left:50%;top:-12%;z-index:3;translate:-50% 0;width:12%;height:17%;background:linear-gradient(#ff7a95,#c40f3c);clip-path:polygon(0 0,100% 0,50% 100%);filter:drop-shadow(0 0 2px #fff) drop-shadow(0 6px 8px #000a);transform-origin:50% 0;animation:oyibre .16s ease-in-out infinite}
#oyCark.bitti .ibre{animation:none}#oyCark.bitti .gobek{animation:oyzip .6s}
#oyCark .kazan{position:relative;padding:8px 44px;border-radius:14px 40px 14px 40px;font:italic 800 clamp(28px,5vh,52px) var(--m-fb);text-transform:uppercase;color:#fff;background:#ffffff1a}
#oyCark .kazan.var{color:#2b1700;background:linear-gradient(120deg,#ffe58a,#f7b32b);box-shadow:0 0 50px #ffce4f;animation:oypat .5s}
#oyCark .konfeti{position:absolute;top:-20px;width:10px;height:18px;animation:oykon linear forwards}
@keyframes oydon{to{rotate:360deg}}@keyframes oyamp{50%{opacity:.25}}@keyframes oyibre{50%{rotate:-7deg}}@keyframes oyzip{40%{scale:1.07}}@keyframes oykon{to{translate:40px 108vh;rotate:900deg}}
/* ana ekran: kim karar versin + üç büyük seçim düğmesi. Her düğmenin altında kalın kenar var, basınca çöker */
#eOda#eOda .gform.genis{padding:22px 26px!important;border:0;border-radius:14px 44px 14px 44px;background:linear-gradient(160deg,#1b2458f5,#0b1130fa);box-shadow:0 0 0 3px #ffce4f88,0 30px 70px #000c}
#eOda#eOda .gform.genis h2{margin:0 0 6px;font:italic 800 clamp(24px,3.6vh,32px) var(--m-fb);text-transform:uppercase;color:#ffe58a;text-shadow:0 4px 0 #0009}#eOda#eOda .gform.genis h2[hidden]{display:none}
#oyYol#oyYol .yol{position:relative;overflow:visible;opacity:1;filter:none;padding:14px 8px;gap:2px;box-shadow:0 8px 0 #0007,inset 0 0 0 2px #ffffff55}#oyYol#oyYol .yol i{font-size:38px}#oyYol#oyYol .yol b{font-size:clamp(18px,2.3vh,24px)}#oyYol#oyYol .yol small{font-size:13px}
#oyYol#oyYol .yol:not([data-kapali]):hover{transform:translateY(-3px);filter:brightness(1.12)}#oyYol#oyYol .yol:not([data-kapali]):active{transform:translateY(6px);box-shadow:0 2px 0 #0007,inset 0 0 0 2px #ffffff55}
#oyYol#oyYol .yol[data-s="1"]{box-shadow:0 0 0 4px #ffd43f,0 8px 0 #8a5a00,0 0 30px #ffd43fcc}#oyYol .durum{font-size:16px}
#eOda#eOda #btnBasla{min-height:88px;margin-top:10px;border:0;border-radius:22px;font:italic 800 36px var(--m-fb);text-transform:uppercase;color:#2b1700;background:linear-gradient(125deg,#ffe58a,#f7b32b 55%,#e0701c)!important;box-shadow:0 9px 0 #8a4a00,0 16px 26px #0009,inset 0 0 0 3px #ffffff66!important}#eOda#eOda #btnBasla:active{transform:translateY(7px);box-shadow:0 2px 0 #8a4a00,inset 0 0 0 3px #ffffff66}
/* seçim menüleri */
.oyp{position:fixed;inset:0;z-index:900;display:grid;place-items:center;padding:18px;background:#060a20ee;backdrop-filter:blur(6px)}.oyp[hidden]{display:none}
.oyp .kutu{width:min(1240px,100%);max-height:100%;overflow:auto;padding:22px 28px 34px;box-sizing:border-box;border-radius:16px 48px 16px 48px;background:linear-gradient(160deg,#1b2458,#0b1130);box-shadow:0 0 0 3px #ffce4f,0 30px 70px #000d;animation:oyac .25s}
.oyp header{display:flex;flex-wrap:wrap;align-items:center;gap:16px;margin-bottom:26px}.oyp h3{margin:0;font:italic 800 clamp(28px,5vh,46px) var(--m-fb);text-transform:uppercase;color:#ffe58a;text-shadow:0 4px 0 #0009}
.oyp .hd{flex:1;display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:12px;margin:0;font-weight:900;font-size:19px;color:#fff}
.oyp .cevir,.oyp .kapat{border:0;border-radius:99px;padding:12px 28px;font:italic 800 20px var(--m-fb);text-transform:uppercase;cursor:pointer;color:#2b1700;background:linear-gradient(125deg,#ffe58a,#f7b32b 55%,#e0701c);box-shadow:0 5px 0 #8a4a00}.oyp .kapat{color:#14213f;background:#fff;box-shadow:0 5px 0 #5a6a9a}
#eOda#eOda .oyp.oyp :is(.modlar,.havuz){display:grid;grid-template-columns:repeat(3,1fr);gap:30px 20px;margin-bottom:26px}#eOda#eOda .oyp.oyp :is(#sOrtak,#sFormat){grid-template-columns:repeat(2,1fr)}#eOda#eOda .oyp.oyp :is(.modlar,.havuz)[hidden]{display:none}#eOda#eOda .oyp.oyp .havuz{grid-template-columns:repeat(auto-fill,minmax(210px,1fr))}
#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button{--k1:#ff8a3d;--k2:#b8420c;--alt:#6e2404;position:relative;display:flex!important;flex-direction:column;align-items:center;justify-content:flex-start;gap:8px;min-height:240px;padding:18px 12px 14px!important;border:0!important;border-radius:24px!important;text-align:center!important;color:#fff!important;cursor:pointer;overflow:visible;background:linear-gradient(160deg,var(--k1),var(--k2))!important;box-shadow:0 10px 0 var(--alt),0 18px 26px #000a,inset 0 0 0 3px #ffffff55!important;transform:none;transition:transform .1s,filter .15s}
#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button:nth-child(6n+2){--k1:#22d3b4;--k2:#0a6b75;--alt:#043c45}#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button:nth-child(6n+3){--k1:#ff5478;--k2:#a3134d;--alt:#5e072c}#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button:nth-child(6n+4){--k1:#9b6bff;--k2:#4a26ad;--alt:#2a1268}#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button:nth-child(6n+5){--k1:#3aa6ff;--k2:#1450b0;--alt:#0a2c66}#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button:nth-child(6n){--k1:#69c94a;--k2:#2a7a1f;--alt:#16470f}
#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button:not(:disabled):hover{transform:translateY(-5px);filter:brightness(1.12)}#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button:not(:disabled):active{transform:translateY(8px);box-shadow:0 2px 0 var(--alt),0 6px 10px #000a,inset 0 0 0 3px #ffffff55!important}
#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button[aria-pressed=true]{box-shadow:0 0 0 5px #ffd43f,0 10px 0 5px #8a5a00,0 0 36px #ffd43fcc!important}#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button[aria-pressed=true]::before{content:'✓ SEÇİLİ';background:#ffd43f;color:#2b1700}
#eOda#eOda .oyp.oyp .modlar button>svg{width:104px!important;height:104px!important;flex:none}#eOda#eOda .oyp.oyp .havuz button svg{width:84px;height:84px}
#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button>span{display:block;font:italic 800 26px/1.1 var(--m-fb);text-transform:uppercase;text-shadow:0 3px 0 #0007}#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button>span small{display:block;margin-top:5px;font:800 15px/1.3 Nunito,sans-serif;text-transform:none;text-shadow:none;color:#fff!important}
.oyp .say{font-style:normal;font-weight:900;font-size:13px;padding:3px 12px;border-radius:99px;background:#0006}
#eOda#eOda .yollar button[aria-pressed=true]::after{content:'✓ SEÇİLDİ';position:absolute;left:50%;right:auto;top:-15px;bottom:auto;translate:-50% 0;z-index:3;width:auto;height:auto;padding:4px 16px;border-radius:99px;border:2px solid #fff;background:#ffd43f;color:#2b1700;font:800 15px var(--m-fb);white-space:nowrap;box-shadow:0 4px 10px #0008}
#odaBas{font-size:clamp(30px,5vh,48px)}
@media(min-width:1000px){#eOda .giris.oda{max-width:1400px;width:96%}}
@media(max-width:760px){#eOda#eOda .oyp.oyp .modlar{grid-template-columns:repeat(2,1fr)}}
@keyframes oyac{from{opacity:0;scale:.94}}
#oyOzet #oyModAc svg{animation:oycekic 1.8s ease-in-out infinite;transform-origin:30% 80%}#oyOzet #oyMacAc svg{animation:oyzipla 1.8s ease-in-out infinite}#oyOzet #oyHavuzAc svg{animation:oysalla 2.6s ease-in-out infinite;transform-origin:50% 10%}
#eOda#eOda #btnBasla{animation:oyhazir 1.6s ease-in-out infinite}
#oyYol .yol i{display:block;animation:oyzipla 2s ease-in-out infinite}#oyYol .krr-1 i{animation-delay:.25s}#oyYol .krr-2 i{animation:oydon 6s linear infinite}
.oyp:not([hidden]) :is(.modlar,.havuz) button{animation:oygir .45s cubic-bezier(.2,1.35,.4,1) backwards}
.oyp :is(.modlar,.havuz) button:nth-child(2){animation-delay:.05s}.oyp :is(.modlar,.havuz) button:nth-child(3){animation-delay:.1s}.oyp :is(.modlar,.havuz) button:nth-child(4){animation-delay:.15s}.oyp :is(.modlar,.havuz) button:nth-child(5){animation-delay:.2s}.oyp :is(.modlar,.havuz) button:nth-child(6){animation-delay:.25s}.oyp :is(.modlar,.havuz) button:nth-child(n+7){animation-delay:.3s}
.oyp :is(.modlar,.havuz) button:not(:disabled):hover>svg{animation:oyoyna .6s ease-in-out infinite}
@media(max-height:900px){#eOda#eOda #btnBasla{min-height:70px;font-size:30px}}
@keyframes oygir{from{opacity:0;translate:0 34px;scale:.92}}@keyframes oyisik{0%,55%{background-position:130% 0}85%,100%{background-position:-40% 0}}
@keyframes oycekic{0%,55%,100%{rotate:0deg}70%{rotate:-22deg}82%{rotate:8deg}}@keyframes oyzipla{50%{translate:0 -7px}}@keyframes oysalla{0%,100%{rotate:-7deg}50%{rotate:7deg}}
@keyframes oydurt{50%{translate:7px 0}}@keyframes oyhazir{50%{filter:brightness(1.12);scale:1.015}}@keyframes oyoyna{25%{rotate:-8deg}75%{rotate:8deg}}
@media(prefers-reduced-motion:reduce){#eOda .oyac,#eOda .oyac *,#eOda .oyac::after,#eOda #btnBasla,#oyYol .yol i,.oyp button,.oyp button svg{animation:none!important}}
/* seçim belli olsun: her kartta büyük SEÇ düğmesi; seçilen öne çıkar, sarı çerçeve ve onay işareti alır, ötekiler geri çekilir */
#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button .dgm{order:9;margin-top:auto;min-width:150px;padding:10px 26px;border-radius:99px;background:#fff;color:#14213f;font:800 21px var(--m-fb);box-shadow:0 5px 0 #0006;box-sizing:border-box}
#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button:disabled .dgm{visibility:hidden}#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button .onay{display:none}
#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button::after,#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button::before{display:none!important}
#eOda#eOda .oyp.oyp :is(.modlar,.havuz):has([aria-pressed=true]) button[aria-pressed=false]{filter:brightness(.68) saturate(.7)}#eOda#eOda .oyp.oyp :is(.modlar,.havuz):has([aria-pressed=true]) button[aria-pressed=false]:not(:disabled):hover{filter:brightness(1.1)}
#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button[aria-pressed=true]{scale:1.045;z-index:2;filter:brightness(1.12);box-shadow:0 0 0 7px #ffd43f,0 12px 0 7px #a06d00,0 0 50px 10px #ffd43faa!important}
#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button[aria-pressed=true] .dgm{background:#ffd43f;color:#2b1700;font-size:24px;border:3px solid #fff;box-shadow:0 5px 0 #8a5a00;animation:oyhazir 1.2s ease-in-out infinite}
#eOda#eOda .oyp.oyp :is(.modlar,.havuz) button[aria-pressed=true] .onay{display:grid;place-items:center;position:absolute;right:-18px;top:-20px;width:62px;height:62px;border-radius:50%;border:5px solid #fff;background:#14b86a;color:#fff;font:800 36px var(--m-fb);box-shadow:0 6px 14px #000b;animation:oypat .4s cubic-bezier(.2,1.8,.4,1)}
/* karar düğmeleri */
#oyYol#oyYol .yol{display:flex!important;flex-direction:column;align-items:center;min-width:0;text-align:center;border-radius:20px;cursor:pointer;user-select:none;box-sizing:border-box}#oyYol#oyYol .yol[data-kapali]{cursor:default}
#oyYol#oyYol .yrz{margin-top:8px;padding:6px 24px;border-radius:99px;background:#fff;color:#14213f;font:800 17px var(--m-fb);box-shadow:0 4px 0 #0005}#oyYol#oyYol .yol[data-s="1"] .yrz{background:#ffd43f;color:#2b1700;border:2px solid #fff}#oyYol#oyYol .yol[data-kapali] .yrz{display:none}
#oyYol#oyYol .yol[data-s="0"]{filter:brightness(.72) saturate(.75)}#oyYol#oyYol .yol[data-s="0"]:not([data-kapali]):hover{filter:brightness(1.1)}
/* ana ekranda yalnız karar + seçilenlerin özeti; seçim adım adım ekranda yapılır */
#oyOzet{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:22px 0 14px}
#eOda#eOda .oyac{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;padding:12px 8px;border:0;border-radius:20px;cursor:pointer;color:#fff;text-align:center;box-shadow:0 8px 0 var(--alt),0 14px 22px #0009,inset 0 0 0 3px #ffffff55;animation:oygir .5s cubic-bezier(.2,1.35,.4,1) backwards;transition:translate .12s,filter .15s}
#eOda#eOda #oyMacAc{animation-delay:.08s}#eOda#eOda #oyHavuzAc{animation-delay:.16s}#eOda#eOda .oyac:hover{translate:0 -4px;filter:brightness(1.12)}#eOda#eOda .oyac:active{translate:0 5px}
#oyModAc,#oyBit .sk0{--alt:#8f2a06;background:linear-gradient(135deg,#ff9a4a,#d9530f)}#oyMacAc,#oyBit .sk1{--alt:#064a5c;background:linear-gradient(135deg,#22d3b4,#0b7a80)}#oyHavuzAc,#oyBit .sk2{--alt:#1b1f66;background:linear-gradient(135deg,#5c7cfa,#3b3fc4)}
.oyac svg,#oyBit .sk svg{width:58px;height:58px;flex:none}:is(.oyac,#oyBit .sk) span{display:flex;flex-direction:column;align-items:center}:is(.oyac,#oyBit .sk) span i{font-style:normal;font-weight:900;font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:#ffffffd0}:is(.oyac,#oyBit .sk) span b{font:italic 800 21px/1.15 var(--m-fb);text-transform:uppercase;text-shadow:0 3px 0 #0006}:is(.oyac,#oyBit .sk) span small,:is(.oyac,#oyBit .sk)>em{display:none}
.oyp .adim{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:18px}.oyp .adim button{display:flex;align-items:center;justify-content:center;gap:10px;padding:9px;border:0;border-radius:99px;background:#ffffff14;color:#ffffffa8;font:800 17px var(--m-fb);text-transform:uppercase;cursor:pointer;box-shadow:inset 0 -5px 0 #ffffff1f}
.oyp .adim i{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#ffffff26;font-style:normal}.oyp .adim .bitti{color:#fff;box-shadow:inset 0 -5px 0 #14b86a}.oyp .adim .bitti i{background:#14b86a}.oyp .adim .su{color:#2b1700;background:linear-gradient(125deg,#ffe58a,#f7b32b);box-shadow:0 0 22px #ffd43f99;animation:oyhazir 1.4s ease-in-out infinite}.oyp .adim .su i{background:#fff}
.oyp .kutu{animation:oykay .38s cubic-bezier(.2,1.15,.4,1)}@keyframes oykay{from{opacity:0;translate:90px 0}}
.oyp .ileri{border:0;border-radius:99px;padding:12px 30px;font:italic 800 20px var(--m-fb);text-transform:uppercase;cursor:pointer;color:#fff;background:linear-gradient(125deg,#22d9a8,#0b8f7d);box-shadow:0 5px 0 #05404a}
#oyBit .kutu{position:relative;overflow:hidden;width:min(900px,100%);text-align:center;animation:none}#oyBit .kutu.yeni{animation:oykay .38s}#oyBit h3{margin:6px 0 24px;font-size:clamp(40px,8vh,72px)}
#oyBit .secilenler{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}#oyBit .sk{display:flex;flex-direction:column;align-items:center;gap:10px;padding:24px 10px;border:0;border-radius:24px;color:#fff;cursor:pointer;box-shadow:0 10px 0 var(--alt),0 18px 26px #000a,inset 0 0 0 3px #ffffff55}#oyBit .yeni .sk{animation:oypat .5s cubic-bezier(.2,1.6,.4,1) backwards}#oyBit .yeni .sk1{animation-delay:.18s}#oyBit .yeni .sk2{animation-delay:.36s}
#oyBit .sk svg{width:96px;height:96px}#oyBit .sk span b{font-size:28px}
#oyBit .sayac{margin:24px 0 0;font-weight:900;font-size:19px;color:#fff}#oyBit .alt{display:flex;justify-content:center;align-items:center;gap:18px;margin-top:34px}#oyBit .alt .sayac{margin:0}
#oyBit .basla{min-width:300px;padding:18px 40px;border:0;border-radius:22px;font:italic 800 34px var(--m-fb);text-transform:uppercase;cursor:pointer;color:#2b1700;background:linear-gradient(125deg,#ffe58a,#f7b32b 55%,#e0701c);box-shadow:0 9px 0 #8a4a00,0 0 40px #ffce4f88;animation:oyhazir 1.4s ease-in-out infinite}
#oyBit .konfeti{position:absolute;top:-20px;width:9px;height:16px;pointer-events:none;animation:oykon linear forwards}
@media(prefers-reduced-motion:reduce){.oyp .kutu,.oyp .adim button,#oyBit *{animation:none!important}#oyBit .konfeti{display:none}}
@keyframes oypat{from{scale:1.6;opacity:0}}` }));
}
