/* Kilitle ve hedef seç ekranları: yeşil-altın stat görünümü. Kurallar kadro-cal.js içinde, burası yalnız çizim. */
'use strict';
{
  const YER = { KL: [[50, 84]], DF: [[18, 66], [82, 66], [50, 68]], DO: [[34, 45], [66, 45]], OO: [[50, 24], [70, 30]], FV: [[28, 6], [72, 6], [50, 4]] };
  const dizili = kartlar => { const say = {}; return kartlar.map(k => { const m = mv_(k), i = say[m] = (say[m] || 0) + 1, L = YER[m] || YER.DO; return [k, L[(i - 1) % L.length]]; }); };
  const kadroKart = o => { const y = ['KL', 'DF', 'DO', 'OO', 'FV']; return [...o.kad].sort((a, b) => y.indexOf(mv_(a)) - y.indexOf(mv_(b))); };
  const gucOrt = o => o.kad.length ? Math.round(o.kad.reduce((t, k) => t + calKart(k).r, 0) / o.kad.length) : 0;
  const huyEkle = (d, p) => { if (typeof ozEl !== 'function') return; const L = [...ozEl(p).children].map(x => x.textContent); if (!L.length) return; const x = el('s', 'hk-huy', L[0].split(' ')[0]); d.title = L.join(', '); d.append(x); };
  const formaEl = p => { const f = el('span', 'hk-forma'); f.innerHTML = forma(p, NO(p)); return f; };
  const basHarf = (o, ad) => { const i = el('i', 'hk-yuz', (ad || o.ad).trim().charAt(0).toUpperCase()); i.style.background = takimRenk(o.id); return i; };

  /* kimya ağı: kim kimle kaç yapıyor (bag: 1 aynı lig, 2 aynı ülke, 3 aynı takım). Yalnız gösterim.
     Uçlar formaların ekrandaki gerçek yerinden ölçülür; her topçunun altında en güçlü bağının renginde halka olur.
     Sade dursun diye her grup tek zincirle bağlanır; topçunun üstüne gelince hepsi görünür. */
  const AGR = ['#8a99a3', '#7cc4ff', '#ffd43f', '#3dffc8'], NS = 'http://www.w3.org/2000/svg';
  /* bağın nedeni: ortak takım, ülke ya da lig adı */
  const LIGAD = { TR: 'Süper Lig', EN: 'Premier Lig', ES: 'La Liga', IT: 'Serie A', DE: 'Bundesliga', FR: 'Ligue 1', EF: 'Efsaneler', WO: 'Dünya' };
  const neden = (a, b, v) => v === 3 ? a[1] : v === 2 ? a[5] : LIGAD[a[2]] || 'Aynı lig';
  window.hkNeden = neden;
  function ag(s, D) {
    const N = D.map(([k]) => ({ p: P(k.p), id: k.p, en: 0 })), L = [];
    N.forEach((a, i) => N.forEach((b, j) => { if (j <= i) return; const v = bag(a.p, b.p); if (v) { L.push({ a, b, i, j, v }); a.en = Math.max(a.en, v); b.en = Math.max(b.en, v); } }));
    const g = document.createElementNS(NS, 'svg'); g.setAttribute('class', 'hk-ag'); g.setAttribute('aria-hidden', 'true'); s.append(g);
    const ciz = () => {
      const W = s.clientWidth, H = s.clientHeight; if (!W || !H) return;
      s.classList.toggle('genis', W >= 420); const yr = W >= 420 ? 52 : 12;
      g.setAttribute('viewBox', '0 0 ' + W + ' ' + H); g.textContent = ''; s.querySelectorAll('.hk-bg').forEach(x => x.remove());
      for (const n of N) { const d = s.querySelector('.hk-oyuncu[data-p="' + n.id + '"]'), f = d && d.querySelector('.hk-forma'); if (!f) return; n.x = d.offsetLeft; n.y = d.offsetTop + f.offsetTop + f.offsetHeight / 2; n.r = f.offsetHeight * .46; n.gx = f.offsetWidth / 2; n.gy = f.offsetHeight / 2; }
      L.forEach(q => q.u = Math.hypot(q.a.x - q.b.x, q.a.y - q.b.y)); L.sort((a, b) => b.v - a.v || a.u - b.u);
      const kok = N.map((_, i) => i), bul = i => kok[i] === i ? i : (kok[i] = bul(kok[i]));
      L.forEach(q => { const x = bul(q.i), y = bul(q.j); q.ana = x !== y; if (q.ana) kok[x] = y; });
      const yeni = (tur, oz, hedef) => { const e = document.createElementNS(NS, tur); for (const k in oz) e.setAttribute(k, oz[k]); (hedef || g).append(e); return e; };
      L.forEach(q => {   /* hafif dışa kavis */
        const mx = (q.a.x + q.b.x) / 2, my = (q.a.y + q.b.y) / 2; let nx = -(q.b.y - q.a.y) / (q.u || 1), ny = (q.b.x - q.a.x) / (q.u || 1); if (nx * (mx - W / 2) + ny * (my - H / 2) < 0) { nx = -nx; ny = -ny; }
        q.cx = mx + nx * q.u * .16; q.cy = my + ny * q.u * .16; q.yer = t => [(1 - t) * (1 - t) * q.a.x + 2 * (1 - t) * t * q.cx + t * t * q.b.x, (1 - t) * (1 - t) * q.a.y + 2 * (1 - t) * t * q.cy + t * t * q.b.y];
      });
      [...L].reverse().forEach(q => {
        const d = 'M' + q.a.x + ' ' + q.a.y + 'Q' + q.cx + ' ' + q.cy + ' ' + q.b.x + ' ' + q.b.y;
        ['hale', 'alt', 'tel', 'akis'].forEach(c => { if (c === 'akis' && q.v < 2) return; const e = yeni('path', { d, class: c + ' v' + q.v + (q.ana ? '' : ' ek') }); e.dataset.a = q.a.id; e.dataset.b = q.b.id; });
      });
      N.forEach(n => { const h = yeni('g', { class: 'dg v' + n.en }); h.dataset.a = h.dataset.b = n.id; yeni('circle', { class: 'isik', cx: n.x, cy: n.y, r: n.r + 4 }, h); yeni('circle', { class: 'halka', cx: n.x, cy: n.y, r: n.r }, h); });
      /* neyle bağ kurduğu etiketi: her takım/ülke/lig adı bir kez yazılır, kartlara ve isimlere en az binen yere konur */
      const engel = N.map(n => [n.x - n.gx - 2, n.y - n.gy, n.x + n.gx + 2, n.y + n.gy + 8]), yazili = new Set();
      const bin = (a, c) => Math.max(0, Math.min(a[2], c[2]) - Math.max(a[0], c[0])) * Math.max(0, Math.min(a[3], c[3]) - Math.max(a[1], c[1]));
      [...L].sort((a, b) => b.ana - a.ana).forEach(q => {
        const ad = neden(q.a.p, q.b.p, q.v), tekrar = !q.ana || yazili.has(q.v + ad); if (q.ana) yazili.add(q.v + ad);
        const en = tekrar ? 22 : 30 + ad.length * 7.2; let iyi = null, az = 1e9;
        [.5, .4, .6, .3, .7, .2, .8].forEach(t => [0, -18, 18, -34, 34].forEach(kay => {
          let [x, y] = q.yer(t); y += kay; x = Math.max(en / 2 + 2, Math.min(W - en / 2 - 2, x)); y = Math.max(12, Math.min(H - 12, y));
          const k = [x - en / 2, y - 11, x + en / 2, y + 11], ceza = engel.reduce((z, e) => z + bin(k, e), 0) + Math.abs(kay) * 2 + Math.abs(t - .5) * 40;
          if (ceza < az) { az = ceza; iyi = [x, y, k]; }
        }));
        const [x, y, k] = iyi, i = el('i', 'hk-bg v' + q.v + (q.ana ? '' : ' ek') + (tekrar ? ' kisa' : '')); i.append(el('b', '', q.v), el('span', '', ad));
        if (q.ana) engel.push(k); i.style.left = x + 'px'; i.style.top = y + 'px'; i.dataset.a = q.a.id; i.dataset.b = q.b.id; i.title = ad; s.append(i);
      });
      N.filter(n => !n.en).forEach(n => { const i = el('i', 'hk-bg v0'); i.append(el('b', '', 0)); i.style.left = n.x + n.gx + 'px'; i.style.top = n.y - n.gy * .55 + 'px'; i.dataset.a = i.dataset.b = n.id; i.title = 'Kimseyle bağı yok'; s.append(i); });
      if (s.dataset.odak) sec_(s, +s.dataset.odak);
    };
    if (window.ResizeObserver) new ResizeObserver(ciz).observe(s); else setTimeout(ciz, 60);
  }
  /* bir topçunun üstüne gelince ya da seçince yalnız onun bağları parlar */
  function sec_(s, id) {
    if (id != null) s.dataset.odak = id; else delete s.dataset.odak;
    s.classList.toggle('odak', id != null);
    s.querySelectorAll('path[data-a], g[data-a], .hk-bg').forEach(x => x.classList.toggle('on', id != null && (x.dataset.a === String(id) || x.dataset.b === String(id))));
  }
  /* sahadaki FIFA tarzı kart: puan, mevki, yüz, isim, oyun tarzı simgeleri */
  function sahaKart(p, c) {
    const f = el('span', 'hk-forma fk ' + (p[2] === 'EF' ? 'ikon' : c.r >= 86 ? 'altin' : c.r >= 80 ? 'gumus' : 'bronz')), ic = el('span', 'fk-ic'), y = window.fotoYuz && window.fotoYuz(p);
    const r = el('span', 'fk-r'); r.append(el('b', '', c.r), el('small', '', MKISA[c.m]));
    const yuz = el('span', 'fk-yuz'); if (y) { const i = new Image(); i.src = y; i.alt = ''; i.draggable = false; yuz.append(i); } else yuz.innerHTML = forma(p, NO(p));
    const tz = el('span', 'fk-tz'); if (window.tarzlar && window.tarzSimge) window.tarzlar(p).filter(t => t.altin || t.seviye === 'iyi').slice(0, 3).forEach(t => { const sv = window.tarzSimge(t.k); if (!sv) return; const h = el('i', t.altin ? 'al' : ''); (tz.L ||= []).push(t); h.append(sv); tz.append(h); });
    tz.onpointerenter = () => window.tzIpucu && tzIpucu(tz, p[0], tz.L); tz.onpointerleave = () => window.tzIpucu && tzIpucu(); ic.append(yuz, r, el('span', 'fk-ad', kitle(p[0])), tz); f.append(ic); return f;
  }
  window.sahaKart = sahaKart;
  window.tzIpucu = (hedef, ad, L) => {
    document.getElementById('tzIp')?.remove(); if (!hedef || !L || !L.length) return;
    const k = el('div'); k.id = 'tzIp'; k.append(el('h4', '', kitle(ad) + ' · oyun tarzları'));
    L.forEach(t => { const s = el('div', t.altin ? 'al' : ''), i = el('i'), sv = window.tarzSimge && window.tarzSimge(t.k), y = el('span'); if (sv) i.append(sv); y.append(el('b', '', t.ad), el('em', '', t.altin ? 'ALTIN · çok güçlü' : 'güçlü'), el('small', '', t.ne)); s.append(i, y); k.append(s); });
    document.body.append(k); const r = hedef.getBoundingClientRect(), w = k.offsetWidth, h = k.offsetHeight;
    k.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; k.style.top = Math.max(8, r.top - h - 10 > 8 ? r.top - h - 10 : Math.min(innerHeight - h - 8, r.bottom + 10)) + 'px';
  };
  document.head.append(Object.assign(document.createElement('style'), { textContent: `#tzIp{position:fixed;z-index:10050;width:320px;padding:12px 14px;border-radius:12px 30px 12px 30px;background:linear-gradient(160deg,#1b2458,#0b1130);box-shadow:0 0 0 3px #ffce4f,0 18px 40px #000d;color:#fff;pointer-events:none}
#tzIp h4{margin:0 0 8px;font:italic 800 18px var(--m-fb);text-transform:uppercase;color:#ffe58a}#tzIp>div{display:flex;gap:12px;align-items:center;padding:7px 0;border-top:1px solid #ffffff22}
#tzIp i{flex:none;width:46px;height:46px;display:grid;place-items:center;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);background:#fff;color:#0d1b24}#tzIp .al i{background:#ffd43f}#tzIp i .tzsv{width:30px;height:30px}
#tzIp span{display:flex;flex-direction:column;gap:2px}#tzIp b{font:800 19px var(--m-fb)}#tzIp em{font-style:normal;font-weight:900;font-size:11px;color:#8dffba}#tzIp .al em{color:#ffd43f}#tzIp small{font-weight:800;font-size:14px;line-height:1.3;color:#dbe6ff}` }));
  function saha(o, sec) {
    const s = el('div', 'hk-saha'); s.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M8 1H92L99.500 99H.500Z" class="cim"/><path d="M5.500 34H94.500L96 52H4Z M3 70H97L98.500 88H1.500Z" class="serit"/><path d="M11 4H89L96 96H4Z M6.500 45H93.500 M31 96L33 82H67L69 96" class="cizgi"/></svg>';
    const D = dizili(kadroKart(o)); ag(s, D);
    D.forEach(([k, [x, y]]) => {
      const c = calKart(k), p = P(k.p), d = sec(k, c);
      d.classList.add('hk-oyuncu', 'kartli'); d.style.left = 6 + x * .88 + '%'; d.style.top = .5 + y * .86 + '%';
      d.setAttribute('aria-label', p[0] + ', ' + MAD[c.m] + ', ' + c.r);
      d.prepend(sahaKart(p, c)); d.append(el('b', 'hk-isim', p[0].split(' ').pop().toLocaleUpperCase(p[5] === 'Türkiye' ? 'tr' : 'en'))); d.title = p[0]; s.append(d);
      d.onmouseenter = d.onfocus = () => sec_(s, k.p); d.onmouseleave = d.onblur = () => sec_(s, s.querySelector('.hedef') ? +s.querySelector('.hedef').dataset.p : null); d.dataset.p = k.p;
    });
    const h = s.querySelector('.hedef'); if (h) sec_(s, +h.dataset.p);
    return s;
  }
  function panel(o, ad, sec, cls) {
    const k = el('div', 'hk-panel ' + (cls || '')), u = el('div', 'hk-ust'), g = el('span', 'hk-guc', 'güç '); g.append(el('b', '', gucOrt(o)));
    const km = el('span', 'hk-kim', '⚡'); km.append(el('b', '', kimya(o.kad))); km.title = 'Takım kimyası';
    u.append(basHarf(o), el('b', 'hk-ad', ad), km, g); k.append(u, saha(o, sec)); return k;
  }
  function buyukKart(k, cls, tag) {
    const c = calKart(k), p = P(k.p), d = el(tag || 'div', 'hk-kart ' + (c.r >= 86 ? 'altin' : c.r >= 80 ? 'gumus' : 'bronz') + ' ' + (cls || ''));
    if (tag === 'button') d.type = 'button';
    d.append(el('em', '', c.r), el('i', '', MKISA[c.m]), formaEl(p), el('b', '', kitle(p[0])));
    d.setAttribute('aria-label', p[0] + ', ' + MAD[c.m] + ', ' + c.r); if (typeof ozEl === 'function') { const z = ozEl(p); [...z.children].slice(2).forEach(x => x.remove()); d.append(z); } return d;
  }
  window.hkPanel = panel;
  const asmaKilit = () => { const k = kilitSvg(); k.classList.add('hk-kilit'); return k; };

  calCiz = function (s, C) {
    const tip = Object.values(s.iste)[0].tip, q = s.iste[benId], b = s.oy.find(o => o.id === benId), oldu = s.verdi.includes(benId);
    const H_ = calHafiza, secim = tip === 'kilit' ? H_.kilit : H_.hedef, benim = secim && secim.no === s.sorNo ? secim.v : null;
    const rakip = s.oy.filter(o => o.id !== benId && o.kad.length);
    if (H_.no !== s.sorNo) { H_.no = s.sorNo; H_.aday = null; }
    const iz = [s.sorNo, s.verdi.join(), H_.aday, benim].join('|');
    if (iz === H_.iz && C.querySelector('.hk')) return;
    const ayni = C.querySelector('.hk.t-' + tip);
    H_.iz = iz; delete C.dataset.sor; C.textContent = '';
    const kok = el('div', 'hk t-' + tip + (rakip.length > 3 ? ' cok' : '') + (ayni ? ' sabit' : '')); C.append(kok);

    const bas = el('div', 'hk-bas'), h = el('h2', '', tip === 'kilit' ? 'Bir kartını kilitle: ' : 'Tek hakkın var: ');
    h.append(el('em', '', tip === 'kilit' ? 'rakip onu çalamaz' : 'kimi çalıyorsun?'));
    bas.append(h, el('div', 'sorsn', Math.max(0, Math.ceil((sure - Date.now()) / 1000)) + ' sn'));
    bas.append(el('p', '', tip === 'kilit' ? 'Hangisini kilitlediğini kimse görmez' : 'Rakibin kilidini göremezsin. Kilitli karta denk gelirsen hakkın yanar.'));
    kok.append(bas);
    if (tip === 'cal') { const a = el('div', 'hk-anahtar'); a.append(el('strong', '', 'Kimya')); BAGAD.forEach((t, v) => { const x = el('span', ''); const r_ = el('i', 'hk-bg v' + v); r_.append(el('b', '', v)); x.append(r_, el('em', '', t || 'bağ yok')); a.append(x); }); kok.append(a); }

    if (tip === 'kilit') {
      const masa = el('div', 'hk-rakipler'); kok.append(masa);
      rakip.forEach(o => {
        const k = el('div', 'hk-panel'), u = el('div', 'hk-ust'), hazir = s.verdi.includes(o.id), y = el('div', 'hk-kapali');
        u.append(basHarf(o), el('b', 'hk-ad', o.ad)); if (s.iste[o.id]) u.append(el('span', 'hk-tik' + (hazir ? '' : ' bek'), hazir ? 'Kilitledi' : 'Düşünüyor'));
        o.kad.forEach((x, i) => { const a = el('span'); a.append(el('i', '', '?'), el('b', '', MKISA[P(x.p)[3]])); a.style.setProperty('--x', i - (o.kad.length - 1) / 2); y.append(a); });
        k.append(u, y); masa.append(k);
      });
      if (!b) return;
      const sec = q && !oldu, secili = sec ? H_.aday : benim, el_ = el('div', 'hk-elim'); kok.append(el_);
      kadroKart(b).forEach(x => {
        const d = buyukKart(x, x.p === secili ? 'sec' : '', 'button'); d.disabled = !sec;
        if (x.p === secili) d.append(asmaKilit());
        d.onclick = () => { H_.aday = x.p; S_.kart(); calCiz(S(), C); };
        el_.append(d);
      });
      const alt = el('div', 'hk-alt'); kok.append(alt);
      if (sec) {
        const e = el('button', 'hk-dg ana', 'Kilitle'); e.type = 'button'; e.disabled = secili == null || !b.kad.some(k => k.p === secili);
        e.onclick = () => { H_.kilit = { no: s.sorNo, v: H_.aday }; H_.indi = false; S_.cekic(); e.disabled = true; yolla({ t: 'sec', v: H_.aday }); };
        alt.append(e);
      } else alt.append(el('p', 'hk-not', !q ? 'Diğerleri kilitliyor' : 'Kilitlendi. Diğerleri bekleniyor.'));
      return;
    }

    /* hedef seçme */
    const acik = tip === 'cal' && q && !oldu;
    const hedef = acik ? q.sec.find(x => x.v === H_.aday) : q && q.sec.find(x => x.v === benim && x.v !== -1);
    const masa = el('div', 'hk-rakipler'); kok.append(masa);
    rakip.forEach(o => {
      masa.append(panel(o, o.ad, (k, c) => {
        const x = q && q.sec.find(y => y.v === k.p), d = el('button'), secili = hedef && hedef.v === k.p; d.type = 'button';
        d.disabled = !acik || !x; if (acik && !x) d.classList.add('yok'); if (secili) d.classList.add('hedef');
        d.onclick = () => { H_.aday = H_.aday === k.p ? null : k.p; S_.kart(); calCiz(S(), C); };
        return d;
      }, hedef && hedef.h === o.id ? 'sec' : ''));
    });
    const alt = el('div', 'hk-duel'); kok.append(alt);
    const kilitli = H_.kilit && b && b.kad.some(k => k.p === H_.kilit.v) && H_.kilit.no === s.sorNo - 1 ? H_.kilit.v : null;
    if (b) alt.append(panel(b, 'Kadron', k => {
      const d = el('div');
      if (k.p === kilitli) d.append(asmaKilit());
      if (hedef && hedef.ver === k.p) d.classList.add('gider');
      return d;
    }, 'benim'));
    const gelen = hedef && s.oy.flatMap(o => o.kad).find(k => k.p === hedef.v), giden = hedef && b && b.kad.find(k => k.p === hedef.ver);
    const yuva = (et, k, alt_, cls) => {
      const y = el('div', 'hk-yuva ' + cls + (k ? '' : ' bos'));
      y.append(el('strong', '', et));
      if (k) { y.append(buyukKart(k, cls)); y.append(el('small', '', alt_)); } else y.append(el('small', '', cls === 'gel' ? 'Rakibin bir topçusuna dokun' : 'Aynı mevkideki en zayıfın gider'));
      return y;
    };
    const sahip = hedef && s.oy.find(o => o.id === hedef.h);
    alt.append(yuva('GELİR', gelen, sahip ? sahip.ad + ' takımından' : '', 'gel'), yuva('GİDER', giden, 'senden', 'git'));
    const sag = el('div', 'hk-panel hk-karar'); alt.append(sag);
    if (hedef && gelen && giden) {
      const fark = calKart(gelen).r - calKart(giden).r, z = el('div', 'hk-zar'); z.append(el('i', '', '🎲'), el('span', '', 'Zar en az'), el('b', '', hedef.g));
      sag.append(z); if (hedef.z2) sag.append(el('p', 'hk-not', 'En zayıf sensin: iki zar hakkın var'));
      const f = el('p', 'hk-not', 'Bu takasla '); f.append(el('em', fark < 0 ? 'eksi' : '', (fark > 0 ? '+' : '') + fark + ' güç')); sag.append(f);
    }
    if (acik) {
      const e = el('button', 'hk-dg ana', 'Çal'), p = el('button', 'hk-dg', 'Pas geç'); e.type = p.type = 'button'; e.disabled = !hedef;
      const yap = v => { H_.hedef = { no: s.sorNo, v }; e.disabled = p.disabled = true; S_.teklif(); yolla({ t: 'sec', v }); };
      e.onclick = () => yap(hedef.v); p.onclick = () => { H_.aday = null; yap(-1); }; sag.append(e, p);
    } else sag.append(el('p', 'hk-not', !q ? 'Bu tur çalacak kartın yok. Diğerleri seçiyor.' : hedef ? 'Hedefin belli. Diğerleri bekleniyor.' : benim === -1 ? 'Pas geçtin. Diğerleri bekleniyor.' : 'Seçimin alındı. Diğerleri bekleniyor.'));
  };
}

document.head.append(Object.assign(document.createElement('style'), { textContent: `
.hk{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;gap:1.4vh;padding:8px 16px 14px;overflow:auto;color:#fdf6e3;text-align:center;font-family:Nunito,sans-serif;background:radial-gradient(900px 420px at 50% -8%,#2f7d5f,transparent 70%),radial-gradient(700px 500px at 50% 105%,#1d5a45,transparent 70%),linear-gradient(#0f3b30,#0c2f27)}
.hk button{font:inherit;color:inherit;border:0;cursor:pointer;margin:0;min-height:0;min-width:0}.hk button:disabled{cursor:default;opacity:1}
.hk-bas{position:relative;flex:none;padding:0 70px}.hk-bas h2{margin:0;font-family:var(--m-fb);font-size:clamp(22px,4.4vh,36px);line-height:1.15;color:#fdf6e3;text-shadow:0 3px 0 #0006}.hk-bas h2 em{font-style:normal;color:#ffce4f}.hk-bas p{margin:0;font-weight:800;font-size:15px;color:#bfe0cd}
.hk-bas .sorsn{position:absolute;right:0;top:4px;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;border:5px solid #ffce4f;background:#103a30;font:800 17px var(--m-fb);opacity:1}
.hk-rakipler{flex:1 1 0;min-height:200px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.hk.cok .hk-rakipler{grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:minmax(0,1fr)}
.hk-panel{display:flex;flex-direction:column;min-width:0;min-height:0;border-radius:24px;padding:0 9px 9px;background:linear-gradient(#1c5443,#164536);box-shadow:inset 0 1px 0 #ffffff26,0 12px 26px #0006}
.hk-panel.sec{box-shadow:0 0 0 4px #ffce4f,0 0 34px #ffce4f77,0 12px 26px #0006}
.hk-ust{flex:none;display:flex;align-items:center;gap:9px;height:clamp(34px,6vh,48px);padding:0 6px}.hk-yuz{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font:800 17px var(--m-fb);font-style:normal;color:#fff;box-shadow:0 0 0 2px #fdf6e3}
.hk-ad{flex:1;text-align:left;font-family:var(--m-fb);font-size:19px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hk-guc{font-size:14px;font-weight:800;color:#bfe0cd}.hk-guc b{font-family:var(--m-fb);font-size:22px;color:#ffce4f}
.hk-saha{position:relative;flex:1;min-height:0;container-type:size}.hk-saha>svg{position:absolute;inset:0;width:100%;height:100%}.hk-saha .cim{fill:#2f9d5c}.hk-saha .serit{fill:#38ad67}.hk-saha .cizgi{fill:none;stroke:#ffffff70;stroke-width:1.5;vector-effect:non-scaling-stroke}
.hk .hk-oyuncu{position:absolute;width:26%;height:26cqh;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0;background:none}
.hk-oyuncu .hk-forma{height:19cqh;max-height:64px;aspect-ratio:1;filter:drop-shadow(0 5px 3px #0007);transition:transform .15s}.hk-oyuncu .hk-forma svg{width:100%;height:100%;display:block}
.hk-oyuncu em{position:absolute;bottom:9cqh;font:800 clamp(13px,8cqh,24px) var(--m-fb);font-style:normal;color:#fff;text-shadow:0 0 3px #000,0 1px 2px #000,0 0 6px #000}
.hk-oyuncu>b{margin-top:-3px;font-family:var(--m-fb);font-size:clamp(11px,6.2cqh,15px);line-height:1.1;padding:2px 8px 3px;border-radius:99px;background:#0d2a2ee6;white-space:nowrap;z-index:1}
.hk button.hk-oyuncu:not(:disabled):hover .hk-forma{transform:scale(1.14) translateY(-3px)}.hk-oyuncu.yok{opacity:.38}
.hk-oyuncu.hedef .hk-forma{transform:scale(1.18);filter:drop-shadow(0 0 4px #ffce4f) drop-shadow(0 0 11px #ffce4f);animation:hkn .9s ease-in-out infinite alternate}.hk-oyuncu.hedef>b{background:#ffce4f;color:#2c2100}
.hk-oyuncu.gider .hk-forma{filter:drop-shadow(0 0 3px #ff8a6b) drop-shadow(0 0 10px #ff6b47)}.hk-oyuncu.gider>b{background:#ff7a5c;color:#2d0a02}
.hk-oyuncu .hk-kilit{position:absolute;right:4%;top:0;width:26px;height:31px;z-index:2;transform:rotate(10deg)}
.hk-kilit .sap{fill:none;stroke:#e8eef0;stroke-width:7}.hk-kilit .gov{fill:#ffce4f;stroke:#8a5f06;stroke-width:3}.hk-kilit .del{fill:#5a3d00}.hk-kilit .isik{fill:none;stroke:#fff9;stroke-width:3}
.hk-huy{position:absolute;left:6%;top:0;text-decoration:none;font-size:15px;z-index:2;filter:drop-shadow(0 1px 2px #000)}
.hk-kart .ozl span{font-size:clamp(9px,8cqw,12px);padding:2px 6px}
.hk-duel{flex:0 0 40vh;min-height:236px;display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,.7fr) minmax(0,.7fr) minmax(0,1fr);gap:14px}
.hk-yuva{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:0}.hk-yuva>strong{font-family:var(--m-fb);font-size:26px;line-height:1;letter-spacing:.03em}.hk-yuva>small{font-weight:900;font-size:13px;color:#bfe0cd}
.hk-yuva .hk-kart{flex:1;width:100%;max-width:200px;animation:hkg .45s cubic-bezier(.2,1.6,.4,1)}.hk-yuva.bos{border:3px dashed #ffffff33;border-radius:24px;padding:10px}
.hk-kart{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;min-height:0;border-radius:22px;padding:10px 6px 12px;container-type:inline-size;background:linear-gradient(165deg,#ffe9a6,#f1bd45 70%,#d99a24);box-shadow:inset 0 0 0 3px #fff6,0 14px 24px #0008}
.hk .hk-kart{color:#2b2206}.hk-kart.gumus{background:linear-gradient(165deg,#f4f6f2,#c5d0cb 70%,#9fb0aa)}.hk-kart.bronz{background:linear-gradient(165deg,#f0c9a0,#c98a55 70%,#a86b38)}.hk-yuva .hk-kart.git{filter:saturate(.75)}
.hk-kart em{position:absolute;left:10%;top:5%;font:800 clamp(22px,25cqw,46px)/1 var(--m-fb);font-style:normal}.hk-kart>i{position:absolute;right:10%;top:9%;font-style:normal;font-weight:900;font-size:clamp(11px,9cqw,15px)}
.hk-kart .hk-forma{width:74%;flex:0 1 auto;min-height:0;aspect-ratio:1;max-height:56%;filter:drop-shadow(0 8px 5px #0006)}.hk-kart .hk-forma svg{width:100%;height:100%;display:block}
.hk-kart>b{font-family:var(--m-fb);font-size:clamp(14px,13cqw,26px);line-height:1.05;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hk-karar{justify-content:center;align-items:center;gap:1.2vh;padding:10px}.hk-zar{display:flex;align-items:center;gap:10px;font-family:var(--m-fb);font-size:20px}.hk-zar i{font-style:normal;font-size:38px}.hk-zar b{font-size:52px;line-height:1;color:#ffce4f}
.hk-not{margin:0;font-weight:800;font-size:15px;color:#bfe0cd}.hk-not em{font-style:normal;color:#8ff0ae}.hk-not em.eksi{color:#ff9b88}
.hk .hk-dg{width:min(260px,90%);padding:8px 18px;border-radius:18px;font:800 19px var(--m-fb);background:#2c6b56;color:#fdf6e3;box-shadow:0 6px 0 #0004,0 12px 20px #0006}
.hk .hk-dg.ana{padding:10px 18px;font-size:clamp(24px,4.4vh,36px);background:linear-gradient(#ffdc6e,#f0ae2b);color:#3a2900}.hk .hk-dg:disabled{filter:grayscale(.7);opacity:.55}
.hk.t-kilit .hk-rakipler{flex:0 0 auto;min-height:0}
.hk-tik{font-weight:900;font-size:13px;padding:3px 12px;border-radius:99px;background:#2fbf6f}.hk-tik.bek{background:#ffffff26}
.hk-kapali{display:flex;justify-content:center;padding:8px 0 12px}.hk-kapali span{width:13%;max-width:54px;height:clamp(56px,11vh,92px);margin:0 1px;border-radius:11px;display:grid;place-items:center;color:#ffd45a;font-size:20px;background:repeating-linear-gradient(130deg,#2456a0 0 8px,#2b63b3 8px 16px);box-shadow:inset 0 0 0 3px #ffd45a,0 7px 10px #0007;transform:rotate(calc(var(--x)*3deg)) translateY(calc(var(--x)*var(--x)*1.6px))}
.hk-elim{flex:1 1 0;min-height:190px;display:flex;justify-content:center;align-items:center;gap:12px;padding-top:14px}.hk-elim .hk-kart{flex:1 1 0;max-width:180px;height:min(88%,270px);transition:transform .16s}
.hk-elim .hk-kart:not(:disabled):hover{transform:translateY(-10px)}.hk .hk-elim .hk-kart.sec{transform:translateY(-22px);box-shadow:0 0 0 5px #fdf6e3,0 0 44px #ffce4f,0 24px 34px #000a}
.hk-elim .hk-kilit{position:absolute;left:50%;top:30%;width:46%;height:auto;aspect-ratio:48/56;margin-left:-23%;filter:drop-shadow(0 8px 8px #0009);animation:hki .45s cubic-bezier(.2,1.7,.4,1)}
.hk-alt{flex:none;display:grid;place-items:center;min-height:62px}
.hk.sabit .hk-yuva .hk-kart{animation-duration:.3s}
@keyframes hkn{to{transform:scale(1.3)}}@keyframes hkg{from{transform:scale(.6) rotate(-8deg);opacity:0}}@keyframes hki{from{transform:translateY(-50px) rotate(-30deg) scale(1.5);opacity:0}to{transform:rotate(-7deg)}}
@media(max-width:760px){.hk-rakipler,.hk.cok .hk-rakipler{grid-template-columns:repeat(2,minmax(0,1fr));flex:none;grid-auto-rows:230px}.hk-duel{grid-template-columns:1fr 1fr;flex:none}.hk-duel>.benim,.hk-karar{grid-column:1/-1}.hk-duel>.benim{height:230px}.hk-elim{flex-wrap:wrap;flex:none}.hk-elim .hk-kart{flex:0 0 22%;height:160px}}
@media(prefers-reduced-motion:reduce){.hk *{animation:none!important}}` }));

/* 26.12: oyunun yeni görünümü (stadyum gecesi, parlak çerçeveli kartlar, krem isim şeridi) */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.hk{background:radial-gradient(120vmax 60vmax at 8% -20%,#8fd8ff33,transparent 45%),radial-gradient(120vmax 60vmax at 92% -20%,#c79bff33,transparent 45%),radial-gradient(90vmax 40vmax at 50% 112%,#1f8a55,transparent 65%),linear-gradient(#070b1f,#111a3d 60%,#0b2a24)}
.hk .hk-bas h2{font-size:clamp(26px,5.4vh,46px);color:#ffe9a6;text-shadow:0 4px 0 #6b3a00,0 0 30px #ffc93a66}.hk-bas p{color:#e8ecff;font-size:clamp(14px,2.4vh,19px)}
.hk .hk-bas .sorsn{width:66px;height:66px;background:#140f2e;box-shadow:0 0 22px #ffce4f88}
.hk .hk-panel{background:linear-gradient(#232b57,#141a3a);border:3px solid #7f8fe0;box-shadow:0 0 26px #6f7ee055,0 14px 28px #0008}
.hk .hk-panel.sec,.hk .hk-panel.benim{border-color:#ffce4f;box-shadow:0 0 30px #ffce4f77,0 14px 28px #0008}
.hk .hk-ust{margin:0 -9px 6px;padding:0 14px;border-radius:20px 20px 0 0;background:linear-gradient(90deg,#3d4aa0,#2a3372)}.hk .hk-panel.benim .hk-ust{background:linear-gradient(90deg,#b57a12,#7a4d06)}
.hk-tik{font-size:14px;box-shadow:0 0 14px #3df28e99;background:#1fbf6a}.hk-tik.bek{box-shadow:none;background:#ffffff26}
.hk .hk-kapali{flex-wrap:nowrap;gap:5px;padding:14px 4px 18px}
.hk .hk-kapali span{flex:1;width:auto;max-width:96px;height:auto;aspect-ratio:.68;margin:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border-radius:0;box-shadow:none;clip-path:polygon(0 8%,30% 8%,50% 0,70% 8%,100% 8%,100% 84%,50% 100%,0 84%);background:radial-gradient(circle at 50% 35%,#a77bff,#4b2aa8 55%,#1d1154);position:relative}
.hk .hk-kapali span::before{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,#ffffff55 48%,transparent 62%) 0 0/260% 100%;animation:hkpar 2.6s linear infinite}
.hk .hk-kapali i{font:italic 800 clamp(26px,5vh,48px)/1 var(--m-fb);font-style:italic;color:#ffd45a;text-shadow:0 4px 0 #0009}.hk .hk-kapali b{font:800 clamp(11px,1.6vh,15px) var(--m-fb);color:#fff;text-align:center;line-height:1.1}
@keyframes hkpar{from{background-position:130% 0}to{background-position:-130% 0}}
.hk .hk-elim .hk-kart,.hk .hk-yuva .hk-kart{color:#22264a;border:5px solid var(--cr);justify-content:flex-start;padding:30px 7px 9px;box-shadow:0 0 24px var(--pr),0 16px 26px #000a;background:repeating-radial-gradient(circle at 50% 36%,#ffffff14 0 3px,transparent 3px 9px),radial-gradient(circle at 50% 36%,var(--ic),var(--dis) 75%)}
.hk .hk-kart{--cr:#e7a93a;--pr:#ffc93a99;--ic:#c9861c;--dis:#4a2c05}.hk .hk-kart.gumus{--cr:#9fc4ee;--pr:#8fc6ff88;--ic:#4f7fc0;--dis:#17284c}.hk .hk-kart.bronz{--cr:#d9905c;--pr:#ff9f6b77;--ic:#b0663a;--dis:#3f1d0c}
.hk .hk-kart em{top:6px;left:9px;color:#fff;text-shadow:0 3px 0 #0007}.hk .hk-kart>i{top:8px;right:8px;color:#fff;background:#0007;padding:2px 9px;border-radius:99px}
.hk .hk-kart .hk-forma{flex:1 1 0;width:80%;max-height:none}
.hk .hk-kart>b{align-self:stretch;flex:none;background:#fff8e6;border-radius:10px;padding:5px 4px;box-shadow:0 3px 0 #0004}
.hk .hk-kart .ozl{flex:none;display:flex;flex-wrap:wrap;justify-content:center;gap:3px}
.hk .hk-elim .hk-kart{max-height:300px;height:96%}.hk .hk-elim .hk-kart.sec{transform:translateY(-18px) scale(1.05);box-shadow:0 0 0 5px #fff,0 0 50px #ffce4f,0 24px 34px #000a}
.hk .hk-dg.ana{border-radius:99px;min-width:300px;box-shadow:0 7px 0 #a35f00,0 0 34px #ffce4f88}.hk .hk-dg:not(.ana){border-radius:99px;background:#3a4488}
.hk .hk-not{color:#e8ecff;font-size:16px}.hk-yuva>small{color:#e8ecff}.hk-yuva.gel>strong{color:#8dffba}.hk-yuva.git>strong{color:#ff9b88}
.hk .hk-zar b{text-shadow:0 0 24px #ffce4f}` }));

/* kimya ağı: renk = güç. 1 mavi, 2 altın, 3 turkuaz; bağı olmayanda gri halka ve 0 */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.hk-saha>svg.hk-ag{pointer-events:none;overflow:visible}
.hk-ag path{fill:none;stroke-linecap:round;transition:opacity .2s}
.hk-ag .v1{--k:#7cc4ff}.hk-ag .v2{--k:#ffd43f}.hk-ag .v3{--k:#3dffc8}.hk-ag .v0{--k:#8a99a3}
.hk-ag .hale{stroke:var(--k);stroke-width:13;opacity:.22}.hk-ag .alt{stroke:#06231d;stroke-width:8;opacity:.8}.hk-ag .tel{stroke:var(--k);stroke-width:4.5}.hk-ag .tel.v1{stroke-width:3.5}.hk-ag .hale.v1{stroke-width:9;opacity:.16}.hk-ag .hale.v3{stroke-width:16;opacity:.3}
.hk-ag .akis{stroke:#fff;stroke-width:2.5;stroke-dasharray:2 22;opacity:.95;animation:hkak 1.6s linear infinite}.hk-ag .akis.v3{animation-duration:1s}
.hk-ag .dg .halka{fill:#0c3a2dd9;stroke:var(--k);stroke-width:3}.hk-ag .dg .isik{fill:none;stroke:var(--k);stroke-width:7;opacity:.22}.hk-ag .dg.v0 .halka{stroke-width:2;stroke-dasharray:4 5;fill:#0c3a2d99}.hk-ag .dg.v0 .isik{display:none}.hk-ag .dg.v3 .isik{animation:hkis 1.4s ease-in-out infinite alternate}
.hk-bg{position:absolute;z-index:6;pointer-events:none;transform:translate(-50%,-50%);display:flex;align-items:center;gap:5px;height:22px;min-width:22px;justify-content:center;padding:0 3px;border-radius:99px;font-style:normal;color:#06231d;border:2px solid #fff;box-shadow:0 3px 8px #000b;transition:opacity .2s,transform .2s;white-space:nowrap}
.hk-bg b{font:800 14px/1 var(--m-fb)}.hk-bg span{display:none;font:900 12px/1 Nunito,sans-serif;padding-right:6px;max-width:110px;overflow:hidden;text-overflow:ellipsis}
.hk-saha.genis .hk-bg:not(.v0) span,.hk-bg.on:not(.v0) span{display:block}
.hk-bg.v0{background:#4a5a62;color:#fff;border-color:#c7d2d8;height:20px;min-width:20px}.hk-bg.v1{background:#7cc4ff}.hk-bg.v2{background:#ffd43f;box-shadow:0 0 12px #ffc21f}.hk-bg.v3{background:#3dffc8;box-shadow:0 0 16px #1fffd0;height:25px}
.hk-ag path.ek,.hk-bg.ek{display:none}.hk-saha.odak .hk-ag path.ek.on{display:inline}.hk-saha.odak .hk-bg.ek.on{display:flex}
.hk-saha.odak .hk-ag path:not(.on){opacity:.08}.hk-saha.odak .hk-bg:not(.on){opacity:.15}
.hk-kim{font-size:15px;color:#45f5d0}.hk-kim b{font-family:var(--m-fb);font-size:20px;margin-left:2px}
.hk .hk-karar .hk-dg.ana{min-width:0;width:min(300px,100%)}
.hk-anahtar{flex:none;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px 20px;font-weight:800;font-size:14px;color:#e8ecff}.hk-anahtar strong{font-family:var(--m-fb);font-size:17px;color:#45f5d0}.hk-anahtar span{display:flex;align-items:center;gap:9px}.hk-anahtar em{font-style:normal}.hk-anahtar .hk-bg{position:static;transform:none}
@keyframes hkak{to{stroke-dashoffset:-48}}@keyframes hkis{to{opacity:.55;stroke-width:11}}` }));

/* sahadaki kartlar */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.hk .hk-oyuncu.kartli{width:auto;height:min(22.5cqh,33cqw);aspect-ratio:.72;display:block;margin-top:0}
.hk .hk-oyuncu.kartli .hk-forma.fk{display:block;width:100%;height:100%;max-height:none;margin:0;aspect-ratio:auto;container-type:size;filter:drop-shadow(0 6px 5px #000a);transition:transform .15s,filter .15s}
.fk-ic{position:absolute;inset:0;display:block;clip-path:polygon(0 9%,14% 0,38% 0,50% 4%,62% 0,86% 0,100% 9%,100% 85%,50% 100%,0 85%);background:linear-gradient(150deg,var(--a),var(--b) 55%,var(--c));color:var(--y)}
.fk-ic::before{content:'';position:absolute;inset:3.5cqw;clip-path:inherit;background:repeating-conic-gradient(from 0deg at 60% 36%,#ffffff2b 0 8deg,transparent 8deg 20deg),linear-gradient(160deg,var(--b),var(--a) 45%,var(--b))}
.fk.altin{--a:#fff3b8;--b:#eec043;--c:#8f6208;--y:#3a2700}.fk.gumus{--a:#f3f7fb;--b:#b4c6d8;--c:#56708a;--y:#122639}.fk.bronz{--a:#f4d0a8;--b:#c4844c;--c:#6d3c18;--y:#2e1605}.fk.ikon{--a:#fffdf4;--b:#efe3bf;--c:#b98f2e;--y:#4a3503}
.fk-yuz{position:absolute;right:0;top:5%;width:76%;height:62%}.fk-yuz img{width:100%;height:100%;object-fit:cover;object-position:50% 0;pointer-events:none}.fk-yuz svg{width:100%;height:100%}
.fk-r{position:absolute;left:9%;top:11%;display:flex;flex-direction:column;align-items:center;line-height:1}.fk-r b{font:800 21cqw var(--m-fb)}.fk-r small{font-weight:900;font-size:9.5cqw}
.fk-ad{position:absolute;left:3%;right:3%;top:64%;height:14%;display:flex;align-items:center;justify-content:center;font:800 min(14cqw,9.5cqh) var(--m-fb);white-space:nowrap;overflow:hidden;background:linear-gradient(90deg,transparent,#ffffffb0 18% 82%,transparent);color:var(--y)}
.fk-tz{position:absolute;left:0;right:0;top:76%;height:23%;z-index:3;display:flex;justify-content:center;gap:1cqw}.fk-tz i{width:31cqw;height:31cqw;display:grid;place-items:center;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);background:#fff;color:#0d1b24}.fk-tz i.al{background:#10232b;color:#ffd43f}.fk-tz .tzsv{width:21cqw}
.hk button.hk-oyuncu.kartli:not(:disabled):hover .hk-forma{transform:translateY(-4px) scale(1.1);filter:drop-shadow(0 0 8px #fff) drop-shadow(0 8px 6px #000a)}
.hk .hk-oyuncu.kartli.hedef .hk-forma,.hk .hk-oyuncu.kartli.hdf2 .hk-forma{filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 12px #ffce4f) drop-shadow(0 0 20px #ffce4f);animation:hkn2 .8s ease-in-out infinite alternate}
.hk .hk-oyuncu.kartli.gider .hk-forma{filter:drop-shadow(0 0 4px #ff6b47) drop-shadow(0 0 14px #ff6b47)}
.hk .hk-oyuncu.kartli .hk-kilit{right:-6%;top:-6%}.hk .hk-oyuncu.kartli.yok{opacity:.45}
.hk-ag .dg{display:none}@keyframes hkn2{to{transform:scale(1.09)}}` }));

/* sahadaki kartlar büyük; isim altta büyük harfle. Kimya yazıları kartları kapatmasın, yalnız üstüne gelince çıkar */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.hk .hk-oyuncu.kartli{height:min(25.5cqh,35cqw);z-index:7}
.hk .hk-oyuncu.kartli .fk-ad,.hk .hk-oyuncu.kartli .fk-tz{display:none}
.hk .hk-oyuncu.kartli>.hk-isim{display:block;position:absolute;left:50%;bottom:-4px;translate:-50% 0;margin:0;z-index:4;padding:2px 8px;border-radius:7px;background:#0b1130;border:1.5px solid #ffd45a;color:#fff;font:800 clamp(12px,6.6cqh,17px)/1.15 var(--m-fb);white-space:nowrap;max-width:none}
.hk .hk-oyuncu.kartli.hedef>.hk-isim{background:#ff5a3c;border-color:#fff}
.hk .hk-saha .hk-bg:not(.v0){border:2px solid #fff;box-shadow:0 3px 8px #000a;color:#06231a;z-index:8}
.hk .hk-saha .hk-bg:not(.v0):not(.kisa) span{display:block;max-width:130px;font:900 12.5px/1 Nunito,sans-serif}
.hk .hk-saha .hk-bg:not(.v0) b{display:grid;place-items:center;width:17px;height:17px;border-radius:50%;background:#06231a;color:#fff;font-size:12px}
.hk .hk-saha .hk-bg.kisa:not(.on) span{display:none}` }));
