/* Islak Parkur görselleri ve efektleri. Oyun durumunu yalnız okur; DOM ya da durum yoksa hiçbir şey yapmaz. */
(function () {
'use strict';
if (window.pmGorsel) return; window.pmGorsel = true;
const az = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const RENK = ['#ffc968', '#27c4c0', '#e0527a', '#8d6bd1', '#8dffc4', '#fbf1df'];
const el = (t, s, m, ana) => { const e = document.createElement(t); if (s) e.className = s; if (m != null) e.textContent = m; if (ana) ana.appendChild(e); return e; };
const sil = (e, ms) => setTimeout(() => e.remove(), ms);

/* ---------- konfeti ---------- */
function konfeti(n) {
  if (az.matches || !document.body) return;
  const k = el('div', 'pmg-konfeti'); k.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < n; i++) {
    const p = el('i', '', null, k), s = p.style;
    s.setProperty('--x', Math.random() * 100 + '%'); s.setProperty('--c', RENK[i % RENK.length]);
    s.setProperty('--t', (2.2 + Math.random() * 1.8) + 's'); s.setProperty('--g', Math.random() * .9 + 's');
    s.setProperty('--k', (Math.random() * 180 - 90) + 'px'); s.setProperty('--d', (Math.random() * 1400 - 700) + 'deg');
  }
  document.body.appendChild(k); sil(k, 5200);
}

/* ---------- tur afişi ---------- */
let afis = null;
function turAfisi(d) {
  if (!document.body) return;
  if (afis) afis.remove();
  const bas = d.no ? 'Tur ' + d.no + (d.toplam ? '/' + d.toplam : '') : '';
  if (!bas && !d.parkurAd && !d.kaosAd) return;
  afis = el('div', 'pmg-afis'); afis.setAttribute('role', 'status');
  if (bas) el('b', '', bas, afis);
  if (d.parkurAd) el('span', '', d.parkurAd, afis);
  if (d.kaosAd) el('small', '', 'Kaos: ' + d.kaosAd, afis);
  document.body.appendChild(afis); sil(afis, 2800);
}

/* ---------- skor tablosu ---------- */
const SAYI = /-?\d+/;
function say(puan, fark, gecikme) {
  const metin = puan.textContent, m = metin.match(SAYI);
  if (!m || !fark || az.matches) return;
  const son = +m[0], ilk = son - fark;
  const yaz = v => metin.replace(SAYI, String(v));
  let yazilan = yaz(ilk), bas = 0, bitti = false; puan.textContent = yazilan;
  const bitir = () => { if (!bitti && puan.textContent === yazilan) puan.textContent = metin; bitti = true; };
  const adim = t => {
    if (bitti) return;
    if (puan.textContent !== yazilan) { bitti = true; return; }  // başka biri yazdıysa karışma
    if (!bas) bas = t + gecikme;
    const u = Math.min(1, Math.max(0, (t - bas) / 800));
    if (u >= 1) return bitir();
    yazilan = yaz(Math.round(ilk + fark * (1 - (1 - u) * (1 - u)))); puan.textContent = yazilan;
    requestAnimationFrame(adim);
  };
  requestAnimationFrame(adim); setTimeout(bitir, gecikme + 1400);  // sekme gizliyse de doğru sayı kalsın
}
function tabloHazirla(kok) {
  kok.querySelectorAll('.pm-sira').forEach((s, i) => {
    if (s.dataset.pmHazir) return; s.dataset.pmHazir = '1';
    s.style.setProperty('--pm-i', i);
    const em = s.querySelector('em'), sira = em && parseInt(em.textContent, 10);
    s.dataset.pmD = sira || i + 1;
    const arti = s.querySelector('.pm-arti'), puan = s.querySelector('.pm-puan');
    const m = arti && arti.textContent.match(SAYI);
    if (puan && m) say(puan, +m[0], i * 90 + 500);
  });
  if (kok.classList.contains('pm-final') && !kok.dataset.pmKutlandi && kok.querySelector('.pm-sira')) {
    kok.dataset.pmKutlandi = '1'; konfeti(110);
    setTimeout(() => { if (kok.isConnected) konfeti(60); }, 1800);
  }
}
const tablolar = () => document.querySelectorAll('.pm-tablo').forEach(tabloHazirla);
let bekliyor = false;
const tabloIste = () => { if (bekliyor) return; bekliyor = true; queueMicrotask(() => { bekliyor = false; tablolar(); }); };

window.addEventListener('pm', e => {
  const d = (e && e.detail) || {};
  if (d.tip === 'tur') turAfisi(d);
  else if (d.tip === 'tablo' || d.tip === 'final') setTimeout(tabloIste, 0);
  else if (d.tip === 'menu' && afis) afis.remove();
});

/* ---------- yarış efektleri ---------- */
let fx = null, hiz = null, dunya = null, iz = null, pop = null;
function katman() {
  if (fx) return fx;
  fx = el('div', 'pmg-fx'); fx.setAttribute('aria-hidden', 'true');
  hiz = el('div', 'pmg-hiz', null, fx); document.body.appendChild(fx); return fx;
}
function temizle() {
  dunya = iz = null;
  if (fx) { fx.remove(); fx = hiz = pop = null; }
  if (document.body) document.body.removeAttribute('data-pm-parkur');
}
function bildir(geri, yazi, renk) {
  if (pop) pop.remove();
  pop = el('div', 'pmg-pop' + (geri ? ' geri' : ''), null, katman());
  if (renk) pop.style.setProperty('--r', renk);
  el('i', '', geri ? '▼' : '▲', pop); el('span', '', yazi, pop);
  sil(pop, 1700);
}
function sicrama() {
  const k = el('div', '', null, katman());
  el('div', 'pmg-su', null, k);
  if (!az.matches) for (let i = 0; i < 14; i++) {
    const d = el('div', 'pmg-damla', null, k), s = d.style, sol = i % 2;
    s.setProperty('--x', (sol ? 68 + Math.random() * 28 : 3 + Math.random() * 28) + '%');
    s.setProperty('--y', 6 + Math.random() * 68 + '%');
    s.setProperty('--s', 10 + Math.random() * 26 + 'px');
    s.setProperty('--g', Math.random() * .18 + 's');
  }
  sil(k, 1600);
}
function varis() {
  const k = el('div', 'pmg-isin', null, katman()); sil(k, 2300); konfeti(70);
}
function kare() {
  const PK = window.PK, ST = PK && PK.ST, O = PK && PK.dunya && PK.dunya();
  if (!ST || ST.faz !== 'oyun' || !O || !O.mod || O.mod.id !== 'parkur' || !O.oy) { if (dunya || fx) temizle(); return; }
  const b = O.oy[O.ben]; if (!b || !b.R) return;
  if (document.body.getAttribute('data-pm-parkur') === null) document.body.setAttribute('data-pm-parkur', '');
  const m = O.mod, ileri = p => p.bitis ? 1e5 - p.bitis : !p.R ? 0 : m.har && m.har.ilerleme ? m.har.ilerleme(m, p.R) : -p.R.z;
  const dusuk = !!(b.gizli || b.canli === false), onde = new Set(), ben = ileri(b);
  O.oy.forEach((p, i) => { if (i !== O.ben && p.canli !== false && !p.gizli && ileri(p) > ben + (iz && iz.onde.has(i) ? -.45 : .45)) onde.add(i); });
  if (dunya !== O) { temizle(); document.body.setAttribute('data-pm-parkur', ''); dunya = O; katman(); iz = { onde, dusuk, bitis: !!b.bitis, son: 0, sakin: performance.now() + 4000 }; return; }
  const simdi = performance.now();
  if (O.dur) { iz.sakin = simdi + 4000; iz.onde = onde; hiz.classList.remove('acik'); hiz.style.opacity = 0; return; }

  /* hız çizgileri */
  const v = b.R.v ? Math.hypot(b.R.v.x, b.R.v.z) : 0, g = dusuk || b.bitis || az.matches ? 0 : Math.min(1, Math.max(0, (v - 7.2) / 3.5));
  hiz.classList.toggle('acik', g > 0); hiz.style.opacity = (g * .75).toFixed(2);

  if (dusuk && !iz.dusuk && !b.bitis) sicrama();
  if (b.bitis && !iz.bitis) varis();
  if (dusuk || iz.dusuk) iz.sakin = simdi + 1800;  // düşme sonrası sıra karışıklığını sayma

  if (!dusuk && !b.bitis && simdi > iz.sakin && simdi - iz.son > 1400) {
    let gecen = -1, gecilen = -1;
    onde.forEach(i => { if (!iz.onde.has(i)) gecen = i; });
    iz.onde.forEach(i => { const p = O.oy[i]; if (!onde.has(i) && p && !p.gizli && p.canli !== false) gecilen = i; });
    const i = gecen >= 0 ? gecen : gecilen;
    if (i >= 0) {
      const k = (O.kadro && O.kadro[i]) || {}, renk = PK.RENK && PK.RENK[O.takimli ? i % 2 : k.renk], sira = onde.size + 1;
      bildir(gecen >= 0, gecen >= 0 ? (k.ad || 'Rakip') + ' seni geçti' : (k.ad || 'Rakip') + ' geride! ' + sira + '. sıradasın', renk);
      iz.son = simdi;
    }
  }
  iz.onde = onde; iz.dusuk = dusuk; iz.bitis = !!b.bitis;
}

function basla() {
  new MutationObserver(kayitlar => {
    for (const k of kayitlar) {
      const h = k.target;
      if (h.closest && h.closest('.pm-tablo')) return tabloIste();
      for (const n of k.addedNodes) if (n.nodeType === 1 && (n.matches('.pm-tablo') || (n.childElementCount && n.querySelector('.pm-tablo')))) return tabloIste();
    }
  }).observe(document.body, { childList: true, subtree: true });
  tablolar();
  setInterval(() => { if (!document.hidden) try { kare(); } catch (e) { temizle(); } }, 120);
}
if (document.body) basla(); else addEventListener('DOMContentLoaded', basla);
})();
