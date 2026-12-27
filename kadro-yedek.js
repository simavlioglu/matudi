/* Yedek kulübesi (26.12): herkesin 3 yedeği olur (defans, orta saha, forvet). Kaleci yedeği yok.
   Mevki kartları bitince bedava ve gizli "yedek seç" turu gelir; herkesin üç adayı kendine özeldir. */
'use strict';
const YEDEK_G = { DF: { poz: ['DF'], ad: 'Defans yedeği' }, OS: { poz: ['DO', 'OO'], ad: 'Orta saha yedeği' }, FV: { poz: ['FV'], ad: 'Forvet yedeği' } };
const yedekler = o => o.yedekler || [];
const yedekIdler = () => H.acik.oy.flatMap(o => yedekler(o).map(y => y.p));

/* sıradaki yedek turu: mevkisinin kartı kalmayan ilk grup (hepsi = pazar bitti) */
function yedekSira(hepsi) {
  const A = H.acik; A.ydk = A.ydk || {};
  return Object.keys(YEDEK_G).find(g => !A.ydk[g] && (hepsi || !H.sira.some(i => YEDEK_G[g].poz.includes(P(i)[3])))) || null;
}
function yedekTuru(g, sonra) {
  const A = H.acik, G = YEDEK_G[g], dolu = new Set(A.oy.flatMap(o => o.kad.map(k => k.p)).concat(yedekIdler(), H.sira)), iste = {};
  (A.ydk = A.ydk || {})[g] = 1;
  A.oy.forEach(o => {
    const m = G.poz[rnd(G.poz.length)], sec = [];
    const aday = dar => OYUNCULAR.map((p, i) => i).filter(i => { const p = P(i); return p[3] === m && !dolu.has(i) && !alty(p) && !kult(p) && p[6] >= 68 && p[6] <= 86 && (!dar || ligPool(p)); });
    const ilk = o.kad.filter(k => G.poz.includes(mv_(k))).map(k => P(k.p)[6]), alt = ilk.length ? Math.min(...ilk) : 0;
    if (alt && Math.random() < .7) { const L = OYUNCULAR.map((p, i) => i).filter(i => { const p = P(i); return p[3] === m && !dolu.has(i) && !alty(p) && !kult(p) && p[6] > alt && p[6] <= Math.min(92, alt + 7); }); if (L.length) { const i = tazeSec(L); dolu.add(i); sec.push(i); } }
    while (sec.length < 3) { let L = aday(true); if (!L.length) L = aday(false); if (!L.length) break; const i = tazeSec(L); dolu.add(i); sec.push(i); }
    sec.sort(() => Math.random() - .5);
    if (sec.length) iste[o.id] = gizliOto({ tip: 'yedek', baslik: G.ad + ' seç', m, sec: sec.map(v => ({ v })) }, [...sec].sort((a, b) => P(b)[6] - P(a)[6])[0]);
  });
  sor(iste, 20, c => {
    for (const id in iste) { const o = oyuncu(id), p = Number(c[id]); if (o && iste[id].sec.some(x => x.v === p)) (o.yedekler = yedekler(o)).push({ p, f: 0, yer: G.poz }); }
    sonra();
  });
}

/* seçim ekranı: üç büyük kart */
{
  const eski = sorCiz;
  sorCiz = function (s, C) {
    const ilk = Object.values(s.iste || {})[0];
    if (!ilk || ilk.tip !== 'yedek') return eski(s, C);
    const q = s.iste[benId], oldu = s.verdi.includes(benId), iz = 'y|' + s.sorNo + '|' + (q ? (oldu ? 1 : 0) : 'x');
    if (C.dataset.sor !== iz) {
      C.dataset.sor = iz; C.textContent = ''; const d = el('div', 'sorp ydk'); C.append(d);
      d.append(el('h2', '', q && !oldu ? '🪑 ' + q.baslik : 'Diğerleri yedek seçiyor...'), el('p', 'ydk-not', 'Bedava. Maçta yorulan topçunun yerine girer.'), el('div', 'sorsn'));
      if (q && !oldu) {
        const g = el('div', 'ydk-sira');
        q.sec.forEach((x, n) => {
          const p = P(x.v), b = el('button', 'ydk-k ' + (p[6] >= 80 ? 'gumus' : 'bronz')), f = el('span', 'ydk-f'); b.type = 'button'; b.style.animationDelay = n * .14 + 's';
          f.innerHTML = forma(p, NO(p)); b.append(el('em', '', p[6]), el('i', '', MAD[p[3]]), f, el('b', '', kitle(p[0])));
          b.onclick = () => { S_.kart(); g.querySelectorAll('button').forEach(z => { z.disabled = true; }); b.classList.add('sec'); g.classList.add('secildi'); yolla({ t: 'sec', v: x.v }); };
          g.append(b);
        });
        d.append(g); S_.kart();
      }
    }
    sorAlt(s, C);
  };
}

/* kulübe artık kadro-yuva.js içinde, sahanın altında çiziliyor */

document.head.append(Object.assign(document.createElement('style'), { textContent: `
.ydk{text-align:center}.ydk h2{color:#ffe9a6;font-size:clamp(28px,6vh,52px);text-shadow:0 4px 0 #6b3a00}.ydk-not{margin:0;color:#e8ecff;font-weight:800;font-size:clamp(15px,2.6vh,22px)}
.ydk-sira{display:flex;justify-content:center;gap:2.4vw;margin-top:2vh}
.ydk-k{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;width:min(230px,28vw);height:min(340px,48vh);padding:40px 10px 14px;border-radius:24px;border:5px solid #9fc4ee;color:#22264a;font:inherit;cursor:pointer;background:radial-gradient(circle at 50% 36%,#4f7fc0,#17284c 75%);box-shadow:0 0 26px #8fc6ff88,0 16px 26px #000a;animation:ydkg .5s cubic-bezier(.3,1.4,.4,1) both;transition:transform .15s}
.ydk-k.bronz{border-color:#d9905c;background:radial-gradient(circle at 50% 36%,#b0663a,#3f1d0c 75%);box-shadow:0 0 26px #ff9f6b77,0 16px 26px #000a}
.ydk-k:not(:disabled):hover{transform:translateY(-10px)}.ydk-k:disabled{opacity:.45}.ydk-k.sec{opacity:1;border-color:#fff;box-shadow:0 0 50px #ffce4f;transform:translateY(-14px) scale(1.05)}
.ydk-k em{position:absolute;left:14px;top:8px;font:800 clamp(30px,6vh,52px) var(--m-fb);font-style:normal;color:#fff;text-shadow:0 3px 0 #0007}.ydk-k i{position:absolute;right:10px;top:12px;font-style:normal;font-weight:900;color:#fff;background:#0007;border-radius:99px;padding:2px 10px}
.ydk-f{flex:1;min-height:0;width:80%}.ydk-f svg{width:100%;height:100%}.ydk-k b{align-self:stretch;background:#fff8e6;border-radius:12px;padding:6px 4px;font:800 clamp(16px,3vh,24px) var(--m-fb);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@keyframes ydkg{0%{opacity:0;transform:perspective(900px) translateY(-70vh) rotateY(540deg) scale(.5)}100%{transform:perspective(900px) none}}
.ydk-sira.secildi .ydk-k{animation:ydkyok .35s .15s forwards}.ydk-sira.secildi .ydk-k.sec{animation:ydkuc .75s cubic-bezier(.6,-.4,.8,1) .2s forwards}
@keyframes ydkyok{to{opacity:0;transform:translateY(60px) scale(.7)}}@keyframes ydkuc{0%{transform:scale(1.05)}45%{transform:scale(1.18) rotate(-4deg)}100%{transform:translate(-44vw,44vh) scale(.08) rotate(-30deg);opacity:.2}}
.kulu{position:absolute;left:3px;top:3px;z-index:4;display:flex;flex-direction:column;align-items:center;gap:2px;padding:3px;border-radius:10px;background:#3a2410e0;border:2px solid #d9a35c}
.kulu u{text-decoration:none;font-size:11px;line-height:1}.kulu s{text-decoration:none;width:22px;height:17px;border-radius:6px;display:grid;place-items:center;font:800 11px var(--m-fb);color:#ffffff70;border:1px dashed #ffffff55}.kulu s.var{color:#2c2100;background:#ffd45a;border:0}
.mac-ydk{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:6px}
@media(max-width:959px){.kulu{display:none}}` }));

/* artırma bitince: en uyumlu kadro önerisi, kimyanın nereden geldiği sade yazılı. Sonra oyuncu kendi dizer. */
function enUyumlu(o) {
  let en = null;
  const dene = (kad, i, takas) => {
    const L = yedekler(o);
    if (i === L.length) { const pu = kPuan(kad) + takas.length * -.01; if (!en || pu > en.pu) en = { pu, kad, takas }; return; }
    const y = L[i]; dene(kad, i + 1, takas);
    kad.forEach((k, n) => { if (!y.yer.includes(mv_(k)) || takas.some(t => t.gir === k.p)) return; const yeni = kad.slice(); yeni[n] = { p: y.p, f: y.f, m: mv_(k) }; dene(yeni, i + 1, [...takas, { gir: y.p, cik: k.p }]); });
  };
  dene(o.kad, 0, []); return en;
}
function baglarim(kad) {
  const d = dizilis(kad), L = [];
  CIFT.forEach(q => { const a = d.Y[q[0]], b = d.Y[q[1]]; if (!a || !b) return; const v = bag(P(a.p), P(b.p)); if (v) L.push({ a: P(a.p), b: P(b.p), v }); });
  return L.sort((x, y) => y.v - x.v);
}
let enGoster = false;
setInterval(() => {
  const s = typeof S === 'function' && S(), b = s && ben(), e = document.getElementById('enuy');
  if (!s || s.faz !== 'kadro' || !b || b.kad.length < 7) { if (e) e.remove(); if (s && s.faz !== 'kadro') enGoster = false; return; }
  if (enGoster) return; enGoster = true; if ((s.gecmis || []).length) return;   // maç aralarında öneri penceresi yok
  const en = enUyumlu(b), L = baglarim(en.kad), d = el('div'), kutu = el('div', 'enk'); d.id = 'enuy'; d.append(kutu);
  const simdi = kimya(b.kad), olur = kimya(en.kad);
  kutu.append(el('h2', '', '🤝 En uyumlu kadron'));
  const skor = el('div', 'ens'); skor.append(el('span', '', 'Kimya'), el('b', '', simdi), el('i', '', '➜'), el('b', 'yeni', olur)); kutu.append(skor);
  if (en.takas.length) en.takas.forEach(t => kutu.append(el('p', 'ent', '🪑 ' + kitle(P(t.gir)[0]) + ' girsin, ' + kitle(P(t.cik)[0]) + ' kulübeye'))); else kutu.append(el('p', 'ent', 'Şu anki ilk yedin zaten en iyisi 👌'));
  const g = el('div', 'enl'), top = L.reduce((t, x) => t + x.v, 0) || 1;
  L.slice(0, 6).forEach((x, i) => { const r = el('div', 'enr v' + x.v); r.style.animationDelay = .2 + i * .12 + 's'; r.append(el('span', '', kitle(x.a[0]) + ' + ' + kitle(x.b[0])), el('small', '', BAGAD[x.v]), el('b', '', '+' + Math.max(1, Math.round(x.v / top * olur)))); g.append(r); });
  kutu.append(L.length ? g : el('p', 'ent', 'Bu kadroda ortak takım, ülke ya da lig yok'));
  const alt = el('div', 'ena'), kur = el('button', 'ana', 'Bu kadroyu kur'), kendim = el('button', '', 'Kendim dizeyim'); kur.type = kendim.type = 'button';
  kur.onclick = () => { en.takas.forEach(t => yolla({ t: 'diz', p: t.cik, y: t.gir })); S_.kart(); d.remove(); }; kendim.onclick = () => d.remove();
  if (en.takas.length) alt.append(kur); else kendim.textContent = 'Kadro yönetimine geç'; alt.append(kendim); kutu.append(alt); document.body.append(d);
}, 400);
document.head.append(Object.assign(document.createElement('style'), { textContent: `
#enuy{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;background:radial-gradient(circle at 50% 30%,#1c5a4af5,#07101ff8 75%);color:#fff;text-align:center;overflow:auto}
.enk{width:min(760px,94vw);display:flex;flex-direction:column;align-items:center;gap:1.2vh}.enk h2{margin:0;font-size:clamp(30px,6vh,56px);color:#ffe06a;text-shadow:0 5px 0 #6b3a00}
.ens{display:flex;align-items:center;gap:18px;font-weight:900;font-size:clamp(20px,4vh,34px)}.ens b{font-size:clamp(40px,9vh,86px);line-height:1}.ens i{font-style:normal;color:#ffe06a}.ens b.yeni{color:#8dffba;text-shadow:0 0 30px #3df28e99}
.ent{margin:0;font-weight:900;font-size:clamp(15px,2.8vh,24px)}
.enl{display:grid;gap:.8vh;width:100%}.enr{display:grid;grid-template-columns:1fr 130px 70px;align-items:center;gap:10px;padding:.8vh 20px;border-radius:16px;background:#ffffff17;border-left:10px solid #ffd43f;font-weight:900;font-size:clamp(15px,2.8vh,24px);text-align:left;animation:odgel .4s both}
.enr.v3{border-color:#7ff0c8}.enr.v2{border-color:#ffb35c}.enr small{font-size:.75em;opacity:.85}.enr b{color:#8dffba;text-align:right;font-size:1.3em}
.ena{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;margin-top:1vh}.ena button{font:900 clamp(18px,3.2vh,28px) var(--m-fb);border:0;border-radius:99px;padding:10px 34px;cursor:pointer;color:#fff;background:#3a4488}.ena button.ana{color:#3a2900;background:linear-gradient(#ffdc6e,#f0ae2b);box-shadow:0 6px 0 #a35f00}
@media (prefers-reduced-motion:reduce){.enr{animation:none}}` }));

/* açık artırmada kendi yedeğini sürükle (ya da dokun) → ilk yedideki topçuyla yer değiştirir */
{
  let secili = null;
  const hedefler = yp => { const b = ben(), y = b && yedekler(b).find(q => q.p === yp); if (!y) return []; return [...document.querySelectorAll('#gRak .rk.ben .ks-saha>span[data-p]')].filter(e => { const k = b.kad.find(q => q.p === +e.dataset.p); return k && y.yer.includes(mv_(k)); }); };
  const birak = () => { secili = null; document.querySelectorAll('.ydk-hdf').forEach(e => e.classList.remove('ydk-hdf')); };
  const koy = (e, yp) => { yolla({ t: 'diz', p: +e.dataset.p, y: yp }); S_.kart(); birak(); };
  addEventListener('click', ev => { if (ev.target.closest('.kulu s[data-y]')) { ev.stopPropagation(); return; } if (secili == null) return; const e = ev.target.closest('.ydk-hdf'); if (e) { ev.stopPropagation(); ev.preventDefault(); koy(e, secili); } else birak(); }, true);
  addEventListener('pointerdown', ev => {
    const c = ev.target.closest && ev.target.closest('.kulu s[data-y]'); if (!c) return; ev.preventDefault();
    birak(); const yp = +c.dataset.y; secili = yp; hedefler(yp).forEach(e => e.classList.add('ydk-hdf'));
    const x0 = ev.clientX, y0 = ev.clientY; let h = null;
    const git = e => { if (!h && Math.hypot(e.clientX - x0, e.clientY - y0) < 8) return; if (!h) { h = el('div', 'surukle', '🪑 ' + kitle(P(yp)[0])); document.body.append(h); } h.style.left = e.clientX + 'px'; h.style.top = e.clientY + 'px'; hedefler(yp).forEach(t => t.classList.add('ydk-hdf')); const z = document.elementFromPoint(e.clientX, e.clientY)?.closest('.ydk-hdf'); if (z) kimyaOnizle(ben(), +z.dataset.p, yp, e.clientX, e.clientY); else kimyaOnizleKapat(); };
    const bit = e => { removeEventListener('pointermove', git); removeEventListener('pointerup', bit); removeEventListener('pointercancel', bit); kimyaOnizleKapat(); if (!h) return; h.remove(); const t = document.elementFromPoint(e.clientX, e.clientY), z = t && t.closest('#gRak .rk.ben .ks-saha>span[data-p]'); if (z && hedefler(yp).includes(z)) koy(z, yp); else birak(); };
    addEventListener('pointermove', git); addEventListener('pointerup', bit); addEventListener('pointercancel', bit);
  }, true);
  document.head.append(Object.assign(document.createElement('style'), { textContent: '.kulu s[data-y]{cursor:grab;pointer-events:auto}.ydk-hdf{cursor:pointer;filter:drop-shadow(0 0 6px #ffd43f) drop-shadow(0 0 12px #ffd43f);animation:ydkh .6s ease-in-out infinite alternate}@keyframes ydkh{to{scale:1.18}}.surukle{position:fixed;z-index:10050;translate:-50% -50%;pointer-events:none;padding:6px 12px;border-radius:99px;font-weight:900;background:#ffd45a;color:#2c2100}' }));
}

/* hoca teklifi: düz liste yerine teknik direktör kartı ve para pulları */
{
  const eski = sorCiz;
  sorCiz = function (s, C) {
    eski(s, C);
    const ilk = Object.values(s.iste || {})[0], d = C.querySelector('.sorp'); if (d) d.classList.toggle('hz', !!ilk && ilk.tip === 'hocaz');
  };
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
.sorp.hz{width:min(760px,94vw)!important;margin:auto;display:flex;flex-direction:column;align-items:center;gap:1.4vh;padding:3vh 26px;border-radius:32px;border:5px solid #ffd45a;background:radial-gradient(circle at 50% 0,#4a2f86,#161038 72%);box-shadow:0 0 50px #ffc93a77,0 24px 50px #000c;animation:odbuyu .45s cubic-bezier(.2,1.6,.4,1)}
.sorp.hz::before{content:'🧑‍💼';font-size:clamp(56px,13vh,120px);line-height:1;width:1.5em;height:1.5em;display:grid;place-items:center;border-radius:50%;background:radial-gradient(#ffe9a6,#d99a24);border:5px solid #fff;box-shadow:0 8px 20px #000a}
.sorp.hz h2{margin:0;color:#ffe06a;font-size:clamp(26px,5vh,46px)}
.sorp.hz .sorl{display:grid!important;grid-template-columns:repeat(3,1fr);gap:12px;width:100%}
.sorp.hz .sorl .b{margin:0;width:auto;min-width:0;padding:1.8vh 6px;border:0;border-radius:99px;font:900 clamp(20px,3.6vh,32px) var(--m-fb);color:#3a2900;background:linear-gradient(#ffdc6e,#f0ae2b);box-shadow:0 6px 0 #a35f00;cursor:pointer;transition:transform .12s}
.sorp.hz .sorl .b:not(:disabled):hover{transform:translateY(-4px) scale(1.04)}.sorp.hz .sorl .b:disabled{filter:grayscale(.6) brightness(.8)}
.sorp.hz .sorl .b:first-child{grid-column:1/-1;font-size:clamp(16px,2.8vh,22px);color:#fff;background:#ffffff22;box-shadow:none}` }));
}
