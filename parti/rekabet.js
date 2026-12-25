/* Rekabet katmanı: tur kartı, baş düşman (intikam), lider tacı ve kupa sonu unvanları.
   Kart tohumdan hesaplanır, geri kalanı kadro içinde taşınır; misafirlere ek mesaj gerekmez. */
(function (G) {
'use strict';
const PK = G.PK;
const KART = {
  altin: ['🥇', 'Altın Tur', 'Bu oyunu kazanan +2 puan alır', '#ffc531'],
  av: ['🎯', 'Ödül Avı', 'Kupa liderinin üstünde bitiren +2 puan alır', '#ff5f7a'],
  umut: ['🚀', 'Umut Turu', 'Alt sıradakiler üst yarıda bitirirse +2 puan', '#4ad8ff']
};
/* bireysel kupalarda, birden çok turda; son tur zaten iki kat */
const gecerli = S => S.top > 1 && S.mod !== 'ekip' && !S.takim && !S.duel && S.kadro.length >= 3;
PK.turKarti = S => {
  if (!gecerli(S) || S.tur >= S.top - 1) return null;
  const l = S.tur ? ['altin', 'av', 'umut', null] : ['altin', null];
  return l[Math.floor(PK.zar(((S.tohum || 1) ^ 0x5eed) >>> 0)() * l.length)];
};
const ek = (e, n, yazi) => { e.puan += n; e.bonus = (e.bonus ? e.bonus + '  •  ' : '') + yazi + '  +' + n; };
const ist = b => b.ist || (b.ist = { nak: 0, dustu: 0, cik: 0, oc: 0 });
const vurEski = PK.Dunya && PK.Dunya.prototype.vur;
if (vurEski) PK.Dunya.prototype.vur = function (p, o) { p.vurSay = (p.vurSay || 0) + 1; return vurEski.call(this, p, o); };
const eskiPuan = PK.kupaPuan;
PK.kupaPuan = (S, O) => {
  eskiPuan(S, O);
  /* herkes berabereyse en çok vuran öne geçer: sona kadar kavga etmeye değsin */
  if (!S.takim && S.mod !== 'ekip' && !S.duel && O && O.oy && S.sonuc.length > 1 && S.sonuc.every(e => e.sira === 1)) {
    const v = O.oy.map(p => p.vurSay || 0), en = Math.max(...v), kim = v.indexOf(en);
    if (en > 0 && v.lastIndexOf(en) === kim && S.sonuc[kim]) { S.sonuc.forEach((e, i) => { if (i !== kim) { e.sira = 2; e.puan = Math.min(e.puan, PK.PUAN[S.sonuc.length][1]); } }); S.sonuc[kim].bonus = 'Berabere: en çok vuran kazandı (' + en + ')'; }
  }
  if (S.top <= 1 || S.duel) return;
  const L = S.kadro, r = S.sonuc, kart = PK.turKarti(S), sira = L.map((b, i) => i).sort((a, c) => L[c].puan - L[a].puan);
  if (kart === 'altin') r.forEach(e => { if (e.sira === 1) ek(e, 2, 'Altın Tur'); });
  if (kart === 'av') { const en = L[sira[0]].puan, lider = L.map((b, i) => i).filter(i => L[i].puan === en); if (lider.length === 1) r.forEach(e => { if (e.sira < r[lider[0]].sira) ek(e, 2, 'Ödül Avı'); }); }
  if (kart === 'umut') r.forEach(e => { if (sira.indexOf(e.i) >= Math.ceil(L.length / 2) && e.sira <= Math.floor(L.length / 2)) ek(e, 2, 'Umut Turu'); });
  if (!S.takim && S.mod !== 'ekip') {
    r.forEach(e => { const b = L[e.i], d = b.dusman; if (d != null && r[d] && e.sira < r[d].sira) { ek(e, 1, 'İntikam'); ist(b).oc++; b.dusman = null; } });
    /* elenen, kendisine son vuranı baş düşman yapar */
    for (const p of (O && O.oy) || []) { const v = p.sonVuran, b = L[p.i]; if (p.canli || v == null || v === p.i || !b || !L[v]) continue; b.dusman = v; ist(b).dustu++; ist(L[v]).nak++; }
  }
  /* tahmin: kazananı bilen +1; botlar rastgele tahmin eder */
  if (gecerli(S)) { const v = S.th && S.th.no === S.no ? S.th.v : {}; L.forEach((b, i) => { let h = v[i]; if (b.bot) { h = Math.floor(Math.random() * (L.length - 1)); if (h >= i) h++; } if (h != null && h !== i && r[h] && r[h].sira === 1) ek(r[i], 1, 'Doğru tahmin'); }); }
  /* odadaki kupa hesabı: son turda şampiyonu yaz */
  if (S.mod !== 'ekip' && S.tur >= S.top - 1) { const t = L.map((b, i) => b.puan + r[i].puan), en = Math.max(...t), ad = L[t.indexOf(en)].ad; if (t.filter(v => v === en).length === 1) (S.seri || (S.seri = {}))[ad] = ((S.seri || {})[ad] || 0) + 1; }
  /* sıralamada kaç basamak atladı */
  const yeni = L.map((b, i) => i).sort((a, c) => (L[c].puan + r[c].puan) - (L[a].puan + r[a].puan));
  if (S.tur > 0) L.forEach((b, i) => { ist(b).cik += Math.max(0, sira.indexOf(i) - yeni.indexOf(i)); });
};
if (typeof document === 'undefined' || !PK.UI) return;
const UI = PK.UI, el = (t, c, x, p) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (p) p.appendChild(e); return e; };
const st = el('style', '', null, document.head);
st.textContent = '.rk{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:8px 0 0}.rk span{display:flex;align-items:center;gap:8px;padding:8px 16px;border-radius:99px;background:#1c2340e6;border:2px solid var(--r);color:#fff;font:800 15px var(--fb,Nunito,sans-serif);box-shadow:0 4px 0 #0004;animation:rkGel .5s cubic-bezier(.3,1.5,.5,1) both}.rk b{color:var(--r);font-size:17px}@keyframes rkGel{from{transform:scale(.6);opacity:0}}.rku{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:auto auto 6px;max-width:720px}.kursu .rku+.kalt{margin-top:0}.rku div{min-width:140px;padding:8px 14px;border-radius:18px;background:#fff6e0;color:#2a1840;text-align:center;font:800 13px var(--fb,Nunito,sans-serif);box-shadow:0 4px 0 #0003;animation:rkGel .5s cubic-bezier(.3,1.5,.5,1) both}.rku i{display:block;font-style:normal;font-size:24px}.rku b{display:block;font-size:16px}.et.tacli span::before{content:"👑 "}#ui .rkt{display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap;margin:8px auto 0;pointer-events:auto}.rkt em{font:800 14px var(--fb,Nunito,sans-serif);font-style:normal;background:#1c2340cc;color:#fff;border-radius:99px;padding:5px 12px}.rkt button{border:2px solid var(--r);border-radius:99px;background:#fff8e8;color:#2a1840;font:800 13px var(--fb,Nunito,sans-serif);padding:4px 11px;cursor:pointer;pointer-events:auto}.rkt button[aria-pressed=true]{background:var(--r);color:#14182b;transform:scale(1.08)}.rkt button i{font-style:normal;margin-left:4px;opacity:.75}.rkl{margin:4px 0;padding:7px 14px;border-radius:99px;background:#1c2340e6;border:2px solid var(--r);color:#fff;font:800 15px var(--fb,Nunito,sans-serif);animation:rkGel .35s cubic-bezier(.3,1.5,.5,1) both;width:max-content}.rki{position:fixed;right:12px;bottom:8px;font:800 12px var(--fb,Nunito,sans-serif);color:#fff;background:#1c2340aa;border-radius:99px;padding:4px 10px;pointer-events:none}#ui .kural{justify-content:safe center;overflow-y:auto}.kural>*{flex-shrink:0}@media(max-height:700px){#ui .kartlar canvas{height:clamp(90px,21vh,160px)}#ui .kural{gap:8px}}@media(prefers-reduced-motion:reduce){.rk span,.rku div{animation:none}}';
const hap = (p, ikon, bas, yazi, renk) => { const s = el('span', '', ikon, p); s.style.setProperty('--r', renk); el('b', '', bas, s); el('em', '', yazi, s).style.fontStyle = 'normal'; };
/* tur tahmini */
PK.tahmin = (h, i) => {
  if (!PK.host()) { PK.Ag.yolla({ k: 'th', h }); return; }
  const S = PK.ST; h |= 0; if (S.faz !== 'kural' || !gecerli(S) || h === i || !S.kadro[h]) return;
  if (!S.th || S.th.no !== S.no) S.th = { no: S.no, v: {} };
  S.th.v[i] = h; if (S.kadro.some((b, j) => j !== PK.ben() && !b.bot)) PK.stYay(); UI.guncel(S);
};
const thCiz = S => {
  const p = document.querySelector('#ui .rkt'); if (!p) return; const v = S.th && S.th.no === S.no ? S.th.v : {};
  p.querySelectorAll('button').forEach(b => { const j = +b.dataset.j, n = Object.values(v).filter(x => x === j).length; b.setAttribute('aria-pressed', String(v[PK.ben()] === j)); b.querySelector('i').textContent = n ? '×' + n : ''; });
};
const thKur = (S, kat) => {
  const u = kat.querySelector('.kbas'); if (!u || !gecerli(S) || kat.querySelector('.rkt')) return;
  const p = el('div', 'rkt', null, u); el('em', '', 'Kim kazanır? Bilirsen +1', p);
  S.kadro.forEach((b, j) => { if (j === PK.ben()) return; const d = el('button', '', b.ad, p); d.type = 'button'; d.dataset.j = j; d.style.setProperty('--r', PK.RENK[b.renk]); el('i', '', '', d); d.onclick = () => { PK.ses('sec'); d.blur(); PK.tahmin(j, PK.ben()); }; });
  thCiz(S);
};
const eskiGuncel = UI.guncel;
UI.guncel = S => { eskiGuncel(S); if (S.faz === 'kural') thCiz(S); };
/* hızlı laf atma: oyunda 1-4 */
const LAF = [['Hahaha! 😂', '#ffd23f'], ['Yakaladım seni 😎', '#4ad8ff'], ['Kaçamazsın 👊', '#ff5f7a'], ['Ah be… 🥲', '#c792ff']], sonLaf = {};
PK.lafGoster = (i, n) => { const q = LAF[n | 0], b = PK.ST.kadro[i | 0]; if (!q || !b || PK.ST.faz !== 'oyun') return; const k = document.querySelector('#notlar'); if (!k) return; const e = el('div', 'rkl', null, k); e.style.setProperty('--r', q[1]); el('b', '', (i === PK.ben() ? 'Sen' : b.ad) + ': ', e); el('span', '', q[0], e); PK.ses('sec', .5); setTimeout(() => e.remove(), 2400); };
PK.laf = (n, i) => {
  n |= 0; if (!LAF[n]) return;
  if (!PK.host()) { PK.Ag.yolla({ k: 'laf', n }); return; }
  const t = performance.now(); if (t - (sonLaf[i] || -9e9) < 2500) return; sonLaf[i] = t;
  if (PK.ST.kadro.some((b, j) => j !== PK.ben() && !b.bot)) PK.Ag.yay({ k: 'laf', i, n });
  PK.lafGoster(i, n);
};
addEventListener('keydown', e => { const m = /^(Digit|Numpad)([1-4])$/.exec(e.code); if (!m || e.repeat || !PK.ST || PK.ST.faz !== 'oyun' || /INPUT|TEXTAREA/.test((e.target || {}).tagName)) return; PK.laf(+m[2] - 1, PK.ben()); });
/* bot da laf atar: birini düşürdüyse bazen güler */
const eskiElendi = UI.elendi;
UI.elendi = (i, s) => {
  eskiElendi(i, s); if (!PK.host()) return; const O = PK.dunya(), v = O && O.oy[i] && O.oy[i].sonVuran, b = v != null && v !== i && PK.ST.kadro[v];
  if (b && b.bot && Math.random() < .45) setTimeout(() => PK.laf(Math.random() < .6 ? 0 : 1, v), 700);
};
const eskiFaz = UI.faz;
UI.faz = (S, yeni) => {
  eskiFaz(S, yeni);
  const kat = document.querySelector('#ui');
  if (S.faz === 'kural') thKur(S, kat);
  if (S.faz === 'oyun' && !document.querySelector('.rki')) { const h = document.querySelector('#hud'); if (h && !PK.mobil) el('div', 'rki', '1 · 2 · 3 · 4  laf at', h); }
  if (S.faz === 'kural' && !kat.querySelector('.rk')) {
    const u = kat.querySelector('.kbas'); if (!u) return; const k = KART[PK.turKarti(S)], ben = S.kadro[PK.ben()], d = ben && !S.takim && ben.dusman != null && S.kadro[ben.dusman];
    if (!k && !d) return; const p = el('div', 'rk', null, u);
    if (k) hap(p, k[0], k[1], k[2], k[3]);
    if (d) hap(p, '😈', 'Baş düşmanın: ' + d.ad, 'Onu geç, +1 puan', '#c792ff');
  }
  if (S.faz === 'kursu' && !kat.querySelector('.rku')) {
    const k = kat.querySelector('.kursu'); if (!k) return; const p = el('div', 'rku');
    [['🥊', 'En Belalı', 'nak', n => n + ' rakip düşürdü'], ['🚀', 'Geri Dönüş', 'cik', n => n + ' sıra yükseldi'], ['😈', 'İntikamcı', 'oc', n => n + ' kez öç aldı'], ['🤕', 'Talihsiz', 'dustu', n => n + ' kez devrildi']].forEach(q => {
      const en = Math.max(0, ...S.kadro.map(b => (b.ist || {})[q[2]] || 0)); if (!en) return;
      const b = S.kadro.find(x => (x.ist || {})[q[2]] === en), c = el('div', '', null, p); el('i', '', q[0], c); el('b', '', b.i === PK.ben() ? 'Sen' : b.ad, c); el('span', '', q[1] + ' · ' + q[3](en), c);
    });
    const sr = Object.entries(S.seri || {}).sort((a, c) => c[1] - a[1]);
    if (sr.length) { const c = el('div', 'rks', null, p); el('i', '', '🏆', c); el('b', '', sr.slice(0, 4).map(q => q[0] + ' ' + q[1]).join(' · '), c); el('span', '', 'Bu odada kazanılan kupa', c); }
    if (p.childElementCount) k.insertBefore(p, k.querySelector('.kalt'));
  }
};
/* kupa liderinin adında taç */
const eskiEtiket = UI.etiketKur;
UI.etiketKur = (L, ben) => {
  eskiEtiket(L, ben);
  const en = Math.max(0, ...L.map(b => b.puan || 0)); if (!en || L.filter(b => b.puan === en).length !== 1) return;
  const e = document.querySelectorAll('#etiket .et')[L.findIndex(b => b.puan === en)]; if (e) e.classList.add('tacli');
};
})(typeof window !== 'undefined' ? window : globalThis);
