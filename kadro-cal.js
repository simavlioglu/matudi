/* Kilit ve çalma gecesi: herkes gizlice bir kartını kilitler, sonra herkes aynı anda tek bir rakip kartı hedefler.
   Sonuçlar en zayıf kadrodan başlayarak tek tek açılır. Kilitli kart alınamaz; biri kaptıysa sonraki boşa gider.
   Çalanın aynı mevkideki en zayıf (kilitsiz) kartı karşıya gider, kadrolar 7 kalır. */
'use strict';

/* ---------- oyun kuran ---------- */
/* oto (botun ya da süresi dolanın seçimi) yayınlanan duruma girmesin: kim neyi kilitledi gizli kalmalı */
const gizliOto = (soru, v) => Object.defineProperty(soru, 'oto', { value: v, enumerable: false });
const calKart = k => ({ p: k.p, r: P(k.p)[6] + (k.art || 0), m: mv_(k) });

function kilitCal(sonra) {
  const A = H.acik, O = A.oy.filter(o => o.kad.length), sirali = L => [...L].sort((a, b) => guct(b) - guct(a)), k = {};
  if (O.length < 2) return sonra();
  /* soygun zarı: hedef kadro ne kadar güçlüyse çalmak o kadar kolay. Kaç ve üstü gerektiğini döndürür */
  const gerek = (o, h) => { const f = (guc(h.kad) - guc(o.kad)) / 7; return f >= 2.5 ? 2 : f >= 0 ? 3 : f >= -2.5 ? 4 : 5; }, enZayif = [...O].sort((a, b) => guc(a.kad) - guc(b.kad))[0];
  O.forEach(o => { const s = sirali(o.kad); k[o.id] = gizliOto({ tip: 'kilit', baslik: 'Bir kartını kilitle', sec: s.map(q => ({ v: q.p })) }, o.bot && s[1] && Math.random() < .3 ? s[1].p : s[0].p); });
  sor(k, 35, kil => {
    const kapali = new Set(Object.values(kil)), sira = [...O].sort((a, b) => guc(a.kad) - guc(b.kad));
    const verilecek = (o, x) => sirali(o.kad.filter(q => mv_(q) === mv_(x) && !kapali.has(q.p))).pop();
    const iste = {};
    sira.forEach(o => {
      if (o.gitti) return;
      /* hedef listesinde kilitliler de var: kimin kilitli olduğu bilinmiyor */
      const L = sira.filter(h => h !== o).flatMap(h => h.kad.filter(x => verilecek(o, x)).map(x => ({ h, x, ver: verilecek(o, x) })));
      if (!L.length) return;
      let oto = -1;
      if (o.bot) {   /* bot kilitlere bakmaz: kârlı ilk birkaç hedeften birine gider */
        const iyi = L.map(q => ({ p: q.x.p, kar: (guct(q.x) - guct(q.ver)) * (7 - gerek(o, q.h)) / 6 })).filter(q => q.kar > 1).sort((a, b) => b.kar - a.kar).slice(0, 4);
        if (iyi.length) oto = iyi[Math.floor(Math.random() * Math.random() * iyi.length)].p;
      }
      iste[o.id] = gizliOto({ tip: 'cal', baslik: 'Kimi çalıyorsun?', sec: [{ v: -1 }, ...L.map(q => ({ v: q.x.p, h: q.h.id, ver: q.ver.p, g: gerek(o, q.h), z2: o === enZayif ? 1 : 0 }))] }, oto);
    });
    sor(iste, 45, c => {
      const olay = [], pas = [], oynadi = new Set(), kilit = {};
      O.forEach(o => { const q = o.kad.find(x => x.p === kil[o.id]); if (q) kilit[o.id] = calKart(q); });
      sira.forEach(o => {
        if (o.gitti || !iste[o.id]) return;
        const s = iste[o.id].sec.find(y => y.v === c[o.id]);
        if (!s || s.v === -1) { pas.push(o.id); return; }
        const h = A.oy.find(y => y.id === s.h), x = h.kad.find(q => q.p === s.v);
        const e = { kim: o.id, kimden: h.id, al: x ? calKart(x) : { p: s.v, r: P(s.v)[6], m: P(s.v)[3] }, ver: null, s: 'kilitli' };
        let g = x && verilecek(o, x);
        if (kapali.has(s.v) && kilit[h.id] && kilit[h.id].p === s.v) e.s = 'kilitli';
        else if (!x || oynadi.has(s.v)) { e.s = 'kapildi'; g = null; }
        else if (!g || oynadi.has(g.p)) e.s = 'yok';
        else if (!(e.gerek = s.g, e.zar = [1 + rnd(6)], e.zar[0] < s.g && s.z2 && e.zar.push(1 + rnd(6)), e.zar.some(z => z >= s.g))) e.s = 'zar';
        else {
          e.s = 'calindi'; e.ver = calKart(g);
          const i = h.kad.indexOf(x), j = o.kad.indexOf(g); h.kad[i] = g; o.kad[j] = x;
          kapali.add(g.p); kapali.add(x.p); oynadi.add(g.p); oynadi.add(x.p);
          A.duyuru.push('🕵️ ' + o.ad + ', ' + h.ad + ' takımından ' + P(x.p)[0] + ' çaldı; ' + P(g.p)[0] + ' gitti');
        }
        if (!e.ver && g) e.ver = calKart(g);
        olay.push(e);
      });
      const sure_ = CAL_GIRIS + olay.length * CAL_OLAY + CAL_SON;
      A.faz = 'sahne'; A.iste = {}; A.sahne = { no: A.sorNo, olay, pas, kilit, sure: sure_ };
      gec(sure_, () => { A.sahne = null; sonra(); });
    });
  });
}

/* ---------- ekran ---------- */
const CAL_GIRIS = 1400, CAL_OLAY = 3800, CAL_SON = 6000;
const calHafiza = { kilit: null, hedef: null, rakip: null, iz: '', saat: [] };

function kilitSvg() {
  const d = el('span', 'klt');
  d.innerHTML = '<svg viewBox="0 0 48 56" aria-hidden="true"><path class="sap" d="M13 28V17a11 11 0 0 1 22 0v11"/><rect class="gov" x="6" y="24" width="36" height="28" rx="9"/><path class="isik" d="M12 31q3-4 10-4"/><path class="del" d="M24 33a4.5 4.5 0 0 0-2.3 8.4L21 46h6l-.7-4.6A4.5 4.5 0 0 0 24 33z"/></svg>';
  return d;
}
function topKart(k, tag) {
  const p = P(k.p), d = el(tag || 'div', 'tkart ' + (k.r >= 86 ? 'altin' : k.r >= 80 ? 'gumus' : 'bronz'));
  if (tag === 'button') d.type = 'button';
  const ic = el('span', 'tic'), f = el('span', 'tfor'); f.innerHTML = forma(p, NO(p));
  ic.append(el('em', '', k.r), el('i', '', MKISA[k.m]), f, el('b', '', kitle(p[0])));
  d.append(ic, el('span', 'tad', p[0].split(' ').pop().toLocaleUpperCase(p[5] === 'Türkiye' ? 'tr' : 'en'))); d.setAttribute('aria-label', p[0] + ', ' + MAD[k.m] + ', ' + k.r);
  return d;
}
const arkaKart = () => { const d = el('div', 'tkart arka'); d.append(el('span', 'tic', '★')); return d; };
const calAd = (s, id) => id === benId ? 'Sen' : (s.oy.find(o => o.id === id) || {}).ad || '';
const siraliKad = o => { const y = ['KL', 'DF', 'DO', 'OO', 'FV']; return [...o.kad].sort((a, b) => y.indexOf(mv_(a)) - y.indexOf(mv_(b))).map(calKart); };
function yelpaze(kartlar, f) {
  const g = el('div', 'yelp'), n = kartlar.length;
  kartlar.forEach((k, i) => { const d = f(k, i), x = i - (n - 1) / 2; d.style.setProperty('--x', x); d.style.setProperty('--y', x * x); g.append(d); });
  return g;
}

/* kilit ve hedef seçme: aynı yeşil masa */
function calCiz(s, C) {
  const tip = Object.values(s.iste)[0].tip, q = s.iste[benId], b = s.oy.find(o => o.id === benId), oldu = s.verdi.includes(benId);
  const H_ = calHafiza, secim = tip === 'kilit' ? H_.kilit : H_.hedef;
  const benim = secim && secim.no === s.sorNo ? secim.v : null;
  const rakip = s.oy.filter(o => o.id !== benId && o.kad.length), dar = innerWidth < 760 || rakip.length > 4;
  if (!rakip.some(o => o.id === H_.rakip)) H_.rakip = rakip[0] && rakip[0].id;
  const iz = [s.sorNo, s.verdi.join(), H_.rakip, dar, H_.aday, benim].join('|');
  if (iz === H_.iz && C.querySelector('.cal')) return;
  const ayni = H_.no === s.sorNo && C.querySelector('.cal'), eski = C.scrollTop;
  H_.iz = iz; if (H_.no !== s.sorNo) { H_.no = s.sorNo; H_.aday = null; }
  delete C.dataset.sor; C.textContent = '';
  const kok = el('div', 'cal ' + tip + (ayni ? ' sabit' : '')); C.append(kok);
  const bas = el('div', 'calbas'), h = el('h2', '', tip === 'kilit' ? 'Bir kartını kilitle' : 'Tek hakkın var: kimi çalıyorsun?');
  bas.append(h, el('div', 'sorsn', Math.max(0, Math.ceil((sure - Date.now()) / 1000)) + ' sn'), el('p', '', tip === 'kilit' ? 'Kilitli kart çalınamaz. Hangisini kilitlediğini kimse görmez.' : 'Herkes aynı anda seçiyor. Çalmak için zar atılır: güçlü kadrodan çalmak daha kolay. Kilitli karta denk gelirsen hakkın yanar.'));
  kok.append(bas);
  const acik = tip === 'cal' && q && !oldu;
  const hedef = acik ? q.sec.find(x => x.v === H_.aday) : q && q.sec.find(x => x.v === benim);
  /* rakipler */
  const masa = el('div', 'rakipler' + (dar ? ' dar' : ''));
  if (dar && tip === 'cal' && rakip.length > 1) {
    const sek = el('div', 'rsek'); rakip.forEach(o => { const d = el('button', o.id === H_.rakip ? 'on' : '', o.ad); d.type = 'button'; d.onclick = () => { H_.rakip = o.id; calCiz(S(), C); }; sek.append(d); }); kok.append(sek);
  }
  (dar && tip === 'cal' ? rakip.filter(o => o.id === H_.rakip) : rakip).forEach(o => {
    const koltuk = el('div', 'koltuk'), ad = el('h3', '', o.ad), hazir = s.verdi.includes(o.id);
    if (s.iste[o.id]) ad.append(el('small', hazir ? 'ok' : '', tip === 'kilit' ? (hazir ? 'Kilitledi' : 'Düşünüyor') : (hazir ? 'Hedefini seçti' : 'Düşünüyor')));
    koltuk.append(ad);
    if (tip === 'kilit') {
      const y = yelpaze(siraliKad(o), arkaKart); koltuk.append(y);
      if (hazir) { const k = kilitSvg(); k.classList.add('koltukkilit'); koltuk.append(k); if (!H_.gorulen || !H_.gorulen.has(s.sorNo + o.id)) { k.classList.add('in'); (H_.gorulen || (H_.gorulen = new Set())).add(s.sorNo + o.id); } }
    } else koltuk.append(yelpaze(siraliKad(o), k => {
      const x = q && q.sec.find(y => y.v === k.p), d = topKart(k, 'button'), secili = hedef && hedef.v === k.p;
      d.disabled = !acik || !x; if (acik && !x) d.classList.add('yok');
      if (secili) { d.classList.add('hedef'); d.append(el('span', 'nisan')); }
      d.onclick = () => { H_.aday = H_.aday === k.p ? null : k.p; S_.kart(); calCiz(S(), C); };
      return d;
    }));
    masa.append(koltuk);
  });
  kok.append(masa);
  /* orta: onay */
  const orta = el('div', 'calorta');
  if (tip === 'cal') {
    if (acik) {
      orta.append(window.calPano ? calPano(hedef, b, s) : el('p', '', hedef ? P(hedef.v)[0] + ' gelir, ' + P(hedef.ver)[0] + ' gider · 🎲 en az ' + hedef.g + ' atman gerek' + (hedef.z2 ? ', iki zar hakkın var' : '') : 'Rakibin bir kartına dokun'));
      const e = el('button', 'b tk calbtn', 'Çal'), p = el('button', 'b pas', 'Pas geç'); e.type = p.type = 'button'; e.disabled = !hedef;
      const yap = v => { H_.hedef = { no: s.sorNo, v }; e.disabled = p.disabled = true; S_.teklif(); yolla({ t: 'sec', v }); };
      e.onclick = () => yap(hedef.v); p.onclick = () => { H_.aday = null; yap(-1); }; orta.append(e, p);
    } else orta.append(el('p', '', !q ? 'Bu tur çalacak kartın yok. Diğerleri seçiyor.' : hedef && hedef.h ? 'Hedefin: ' + P(hedef.v)[0] + '. Diğerleri bekleniyor.' : benim === -1 ? 'Pas geçtin. Diğerleri bekleniyor.' : 'Seçimin alındı. Diğerleri bekleniyor.'));
  } else orta.append(el('p', '', !q ? 'Diğerleri kilitliyor' : oldu ? 'Kilitlendi. Diğerleri bekleniyor.' : 'Saklamak istediğin karta dokun'));
  kok.append(orta);
  /* elim */
  if (b) {
    const el_ = el('div', 'elim'), kilitli = H_.kilit && b.kad.some(k => k.p === H_.kilit.v) ? H_.kilit.v : null;
    el_.append(yelpaze(siraliKad(b), k => {
      const sec = tip === 'kilit' && q && !oldu, d = topKart(k, 'button'); d.disabled = !sec;
      if (k.p === kilitli && (tip === 'kilit' ? benim != null : H_.kilit.no === s.sorNo - 1)) { d.classList.add('kilitli'); const l = kilitSvg(); if (tip === 'kilit' && !H_.indi) l.classList.add('in'); d.append(l); }
      if (tip === 'cal' && hedef && hedef.ver === k.p) { d.classList.add('gider'); d.append(el('span', 'etk', 'Gider')); }
      d.onclick = () => { el_.querySelectorAll('button').forEach(z => { z.disabled = true; }); H_.kilit = { no: s.sorNo, v: k.p }; H_.indi = false; S_.cekic(); calCiz(S(), C); H_.indi = true; yolla({ t: 'sec', v: k.p }); };
      return d;
    }));
    kok.append(el_);
  }
  C.scrollTop = eski;
}

/* sonuç sahnesi: her çalma sırayla açılır */
function sahneCiz(s, C) {
  const V = s.sahne; if (!V) return;
  const H_ = calHafiza, iz = 'sahne' + V.no;
  if (H_.iz === iz && C.querySelector('.cal.sahne')) return;
  H_.iz = iz; H_.saat.forEach(clearTimeout); H_.saat = [];
  delete C.dataset.sor; C.textContent = ''; C.scrollTop = 0;
  const kok = el('div', 'cal sahne'), ust = el('h2', '', 'Kartlar açılıyor'), alan = el('div', 'arena'), liste = el('div', 'gecmis');
  alan.setAttribute('aria-live', 'polite'); kok.append(ust, alan, liste); C.append(kok);
  const gecen = Math.max(0, V.sure - Math.max(0, sure - Date.now()));
  const sonra = (t, f) => { if (t <= gecen) f(true); else H_.saat.push(setTimeout(() => { if (kok.isConnected) f(false); }, t - gecen)); };
  alan.append(el('p', 'bosyazi', V.olay.length ? 'Kim kimin peşinde?' : 'Kimse risk almadı'));
  const YAZI = { calindi: 'Çalındı', kilitli: 'Kilitliydi', kapildi: 'Geç kaldın', yok: 'Olmadı', zar: 'Zar tutmadı' };
  V.olay.forEach((e, n) => {
    const t = CAL_GIRIS + n * CAL_OLAY;
    let kap, sag, sol, ekle_;
    sonra(t, () => {
      alan.textContent = ''; ust.textContent = 'Hamle ' + (n + 1) + ' / ' + V.olay.length;
      kap = el('div', 'hamle');
      const yan = (ad, alt, kart, cls) => { const y = el('div', 'yan ' + cls); y.append(el('b', 'kim', ad), el('small', '', alt)); const yv = el('div', 'yuva'); if (kart) yv.append(kart); else yv.append(arkaKart()); y.append(yv); return y; };
      sol = yan(calAd(s, e.kim), 'istiyor', e.ver ? topKart(e.ver) : null, 'sol'); sag = yan(calAd(s, e.kimden), e.kimden === benId ? 'senden isteniyor' : 'elinde', topKart(e.al), 'sag');
      const ok = el('div', 'ok'); ok.append(el('i'), el('i'), el('i'));
      kap.append(sol, ok, sag); alan.append(kap, el('div', 'hukum_', ''));
      S_.kart();
    });
    sonra(t + 1500, hizli => {
      const h = alan.querySelector('.hukum_'); if (!h) return;
      h.className = 'hukum_ cik ' + e.s; h.textContent = YAZI[e.s]; kap.classList.add(e.s);
      if (e.zar) { const z = el('div', 'calzar'); e.zar.forEach(q => z.append(el('i', q >= e.gerek ? 'tut' : '', '⚀⚁⚂⚃⚄⚅'[q - 1]))); z.append(el('span', '', 'En az ' + e.gerek + ' gerekiyordu')); h.after(z); }
      if (e.s === 'kilitli') {
        const l = kilitSvg(); l.classList.add('in', 'diren'); sag.querySelector('.tkart').append(l, el('span', 'kalkan'));
        if (!hizli) S_.kotu();
      } else if (e.s === 'calindi') {
        const a = sag.querySelector('.tkart'), v = sol.querySelector('.tkart'), d = a.getBoundingClientRect().left - v.getBoundingClientRect().left;
        kap.style.setProperty('--d', d + 'px'); a.classList.add('uc', 'gel'); v.classList.add('uc', 'git');
        sol.querySelector('small').textContent = 'aldı'; sag.querySelector('small').textContent = 'kaptırdı';
        for (let i = 0; i < 18; i++) { const p = el('span', 'pir'); p.style.setProperty('--a', i * 20 + 'deg'); p.style.setProperty('--u', 60 + i % 3 * 34 + 'px'); h.append(p); }
        if (!hizli) S_.iyi();
      } else { sag.querySelector('.tkart').classList.add('soluk'); if (!hizli) S_.kotu(); }
    });
    sonra(t + 2900, () => {
      ekle_ = el('div', 'ozet ' + e.s);
      const im = el('span', 'im'); if (e.s === 'kilitli') im.append(kilitSvg()); else im.textContent = e.s === 'calindi' ? '✓' : '✕';
      ekle_.append(im, el('span', '', calAd(s, e.kim) + ' → ' + calAd(s, e.kimden) + ': ' + kitle(P(e.al.p)[0])), el('b', '', YAZI[e.s]));
      liste.append(ekle_);
    });
  });
  sonra(CAL_GIRIS + V.olay.length * CAL_OLAY, () => {
    alan.textContent = ''; ust.textContent = 'Kim neyi kilitlemişti?';
    const g = el('div', 'kilitler');
    Object.keys(V.kilit).forEach((id, i) => {
      const d = el('div', 'kvit'), k = topKart(V.kilit[id]), l = kilitSvg(), dener = V.olay.filter(e => e.s === 'kilitli' && e.kimden === id).map(e => calAd(s, e.kim));
      l.classList.add('in'); l.style.animationDelay = i * .12 + 's'; k.append(l); if (dener.length) k.classList.add('tuttu');
      d.append(el('b', '', calAd(s, id)), k, el('small', '', dener.length ? dener.join(', ') + ' takıldı' : ''));
      g.append(d);
    });
    alan.append(g);
    if (V.pas.length) alan.append(el('p', 'bosyazi kucuk', 'Pas geçen: ' + V.pas.map(i => calAd(s, i)).join(', ')));
  });
}

document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'kadro-cal.css?v=99' }));
