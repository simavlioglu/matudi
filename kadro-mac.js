/* Transfer Gecesi maç günü: kupa ya da mini lig, taktikler ve atak atak ilerleyen maç motoru.
   Bütün kararları oyunu kuran verir; ekranlar aynı atağı aynı anda oynatır. 3D çizim kadro-saha.js içinde. */
const TAKTIK = {
  dengeli: ['⚖️', 'Dengeli', 'Risk yok, enerji toplar'],
  otobus:  ['🚌', 'Otobüsü çek', 'Zor gol yersin, zor atarsın'],
  hucum:   ['⚔️', 'Agresif', 'Otobüsü deler, çok gol yersin'],
  pres:    ['🔥', 'Pres', 'Dengeliyi boğar, çok yorar'],
  kontra:  ['⚡', 'Kontra', 'Agresif ve presi cezalandırır']
};
const TAK_L = Object.keys(TAKTIK);
const HIZLAR = { kupa: { atak: 11, ms: 7600, gol: 5400, sans: .25 }, lig: { atak: 6, ms: 5200, gol: 3600, sans: .36 } };
const FORMAT = [['kupa', 'Kupa', 'Yarı final, final. Kaybeden elenir'], ['lig', 'Mini lig', 'Herkes herkesle, kısa maçlar']];
const TK_RENK = ['#1fb6a6', '#ff7a3c', '#ffd43f', '#7a5be0', '#f0628a', '#3d8bf2', '#8fce3c', '#f4f6f8'];
const sinirla = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- eşleşmeler ---------- */
function macGunu() {
  const A = H.acik; A.format = cfg.format === 'lig' && A.oy.length > 2 ? 'lig' : 'kupa'; H.T = macKadrolari(); H.kul = {};
  A.puan = {}; A.oy.forEach(o => { A.puan[o.id] = { p: 0, a: 0, y: 0, o: 0 }; o.tk = o.tk || 'dengeli'; });
  A.mk = {}; for (const id in H.T) A.mk[id] = dizilis(H.T[id].kad).Y.map(k => [k.p, k.ek || 0, k.alt ? 1 : 0]);
  A.fz = 0; A.turNo = -1; A.gecmis = []; A.sirala = null; A.duyuruM = '';
  if (A.format === 'lig') {
    const L = kar(A.oy.map(o => o.id)), T = []; if (L.length % 2) L.push(null); const n = L.length;
    for (let r = 0; r < n - 1; r++) { const h = []; for (let i = 0; i < n / 2; i++) if (L[i] && L[n - 1 - i]) h.push([L[i], L[n - 1 - i]]); T.push(h); L.splice(1, 0, L.pop()); }
    if (A.oy.length <= 4) T.push(...T.map(h => h.map(m => [m[1], m[0]])));   // kalabalık değilse rövanşlı
    H.fikstur = T; A.turTop = T.length;
  } else {
    /* seri başları: en iyi kadrolar finalden önce karşılaşmaz, eksik yer varsa turu onlar geçer */
    const S1 = siraL(A.oy).map(x => x[0].id), n = S1.length, N = n <= 2 ? 2 : n <= 4 ? 4 : 8, D = N === 2 ? [0, 1] : N === 4 ? [0, 3, 1, 2] : [0, 7, 3, 4, 1, 6, 2, 5];
    H.kalan = D.map(i => S1[i] || null); H.elenen = []; A.turTop = Math.log2(N);
  }
  A.faz = 'mac'; sonrakiTur();
}
const TURAD = n => n === 2 ? 'Final' : n === 4 ? 'Yarı final' : 'Çeyrek final';
function sonrakiTur() {
  const A = H.acik; A.turNo++; let es = [];
  if (A.format === 'lig') {
    if (A.turNo >= H.fikstur.length) { A.sirala = ligSira(A).map(o => o.id); return bitir(); }
    es = H.fikstur[A.turNo]; A.turAd = A.turNo + 1 + '. hafta';
  } else {
    if (H.kalan.length === 1) { A.sirala = [H.kalan[0], ...H.elenen]; return bitir(); }
    for (let i = 0; i < H.kalan.length; i += 2) if (H.kalan[i] && H.kalan[i + 1]) es.push([H.kalan[i], H.kalan[i + 1]]);
    A.turAd = TURAD(H.kalan.length); H.ucuncu = H.kalan.length === 2 && H.yariKay && H.yariKay.length === 2 ? H.yariKay : null; if (H.ucuncu) es.push(H.ucuncu);
  }
  A.macs = es.map((m, i) => ({ a: m[0], b: m[1], ad: A.format === 'lig' ? '' : H.ucuncu === m ? 'Üçüncülük maçı' : A.turAd, g: [0, 0], ol: [], en: [100, 100], pen: null, ph: null, bitti: false, ist: [[0, 0], [0, 0]] }));
  H.atak = 0; H.uz = false; faz('bas', 4200);
}
const ligSira = A => [...A.oy].sort((a, b) => { const x = A.puan[a.id], y = A.puan[b.id]; return y.p - x.p || (y.a - y.y) - (x.a - x.y) || y.a - x.a || kPuan(b.kad) - kPuan(a.kad); });
function faz(t, ms) {
  const A = H.acik; A.fz++; A.ft = t; A.fs = ms; botTaktik();
  gec(ms, t === 'bit' ? turSonu : sonrakiAtak);
}

/* ---------- atak atak maç ---------- */
function sonrakiAtak() {
  const A = H.acik, V = HIZLAR[A.format], M_ = A.macs; H.atak++;
  const dk = Math.round((H.atak - .4) / V.atak * 90);
  if (H.atak <= V.atak) { M_.forEach(m => { m.ph = atakUret(m, dk, V); }); return fazAc(V); }
  if (!H.uz) {   // 90+5 kartları
    H.uz = true; let var_ = false;
    M_.forEach(m => { m.ph = null; const t = [m.a, m.b].findIndex((id, i) => H.T[id].k2 === 'son' && !H.kul[id] && m.g[i] <= m.g[1 - i]); if (t < 0) return; H.kul[t ? m.b : m.a] = 1; var_ = true; m.ph = atakUret(m, '90+5', V, t, .45); m.ph.kart = 'son'; });
    if (var_) return fazAc(V);
  }
  if (A.format === 'kupa') {   // berabere biten kupa maçı penaltılara gider
    let var_ = false;
    M_.forEach(m => { m.ph = null; if (m.g[0] !== m.g[1]) return; m.pen = m.pen || [[], []]; const p = m.pen; if (penBitti(p)) return; const t = p[0].length > p[1].length ? 1 : 0, n = p[t].length, k = [5, 6, 4, 3, 1, 2][n % 6]; const g = Math.random() < sinirla(.74 + (kgucu(m, t, k) - kgucu(m, 1 - t, 0)) / 110, .5, .92) ? 1 : 0; p[t].push(g); var_ = true;
      m.ph = { t: 'pen', y: t, z: [k], son: g ? 'gol' : Math.random() < .7 ? 'kurt' : 'aut', dk: 'Penaltı', hx: (Math.random() < .5 ? -1 : 1) * (.45 + Math.random() * .4), hy: .15 + Math.random() * .7, sd: rnd(1e9), ms: 4300 }; });
    if (var_) return fazAc(V, 4300);
  }
  M_.forEach(m => { m.ph = null; m.bitti = true; }); faz('bit', 4200);
}
function penBitti(p) { const a = p[0].length, b = p[1].length, x = p[0].reduce((t, v) => t + v, 0), y = p[1].reduce((t, v) => t + v, 0); if (a <= 3 && b <= 3) return x > y + (3 - b) || y > x + (3 - a) || (a === 3 && b === 3 && x !== y); return a === b && x !== y; }
function fazAc(V, ms) { const A = H.acik; faz('atak', ms || Math.max(...A.macs.map(m => m.ph ? m.ph.ms : 0))); }
const kgucu = (m, t, yuva) => { const k = H.acik.mk[t ? m.b : m.a][yuva]; return P(k[0])[6] + k[1]; };
const takT = (m, t) => (H.acik.oy.find(o => o.id === (t ? m.b : m.a)) || {}).tk || 'dengeli';
function atakUret(m, dk, V, zorla, zs) {
  const tk = [takT(m, 0), takT(m, 1)], D = [deger(H.T[m.a].kad), deger(H.T[m.b].kad)];
  /* taktik gücü enerjiye bağlı: yorulan takımın presi ve hücumu boşa düşer */
  tk.forEach((x, t) => { m.en[t] = sinirla(m.en[t] + ({ pres: -17, hucum: -11, dengeli: 7, otobus: 9, kontra: 3 })[x], 0, 100); });
  const g = m.en.map(e => .35 + .65 * e / 100), top_ = t => 1 + (tk[t] === 'pres' ? .55 * g[t] : tk[t] === 'hucum' ? .25 * g[t] : tk[t] === 'otobus' ? -.3 : tk[t] === 'kontra' ? -.18 : 0) + (D[t].h - D[1 - t].h) / 60;
  const pa = sinirla(top_(0), .3, 3) / (sinirla(top_(0), .3, 3) + sinirla(top_(1), .3, 3)), y = zorla != null ? zorla : Math.random() < pa ? 0 : 1, r = 1 - y;
  let s = V.sans * Math.exp((D[y].h - D[r].s) / 9) * (.75 + .25 * m.en[y] / 100) * (1.12 - .12 * m.en[r] / 100);
  s *= ({ dengeli: 1, otobus: .72, hucum: 1 + (tk[r] === 'otobus' ? .95 : .42) * g[y], pres: 1 + (tk[r] === 'dengeli' ? .75 : .15) * g[y], kontra: tk[r] === 'hucum' || tk[r] === 'pres' ? 1.4 : .8 })[tk[y]];
  s *= ({ dengeli: 1, otobus: .58, hucum: 1.25, pres: 1.08, kontra: .92 })[tk[r]];
  s = zs || sinirla(s, .04, .8);
  const tip = tk[y] === 'kontra' && Math.random() < .6 ? 'kontra' : ['orta', 'ara', 'uzak', 'calim', 'ara', 'orta'][rnd(6)];
  const ag = [0, .35, .35, 1.1, 3.4, 5, 5].map((w, i) => w * (tip === 'uzak' && (i === 3 || i === 4) ? 2.4 : 1) * Math.pow(kgucu(m, y, i) / 80, 4));
  const sec1 = (W, yok) => { const q = W.map((w, i) => yok.includes(i) ? 0 : w); let z = Math.random() * q.reduce((a, b) => a + b, 0); for (let i = 0; i < q.length; i++) { z -= q[i]; if (q[i] && z <= 0) return i; } return 5; };
  const vur = sec1(ag, []), asist = sec1([0, .5, .5, 1.5, 3, 1.6, 1.6], [vur]), bas = sec1([.5, 1, 1, 1.4, .4, 0, 0], [vur, asist]);
  let son = Math.random() < s ? 'gol' : ['kurt', 'kurt', 'aut', 'kes', 'kes', 'direk', 'blok'][rnd(7)];
  const rk = r ? m.b : m.a, ph = { t: 'atak', y, z: [bas, asist, vur], tip, son, dk, hx: (Math.random() * 2 - 1) * .8, hy: .1 + Math.random() * .75, kn: Math.random() < .5 ? 1 : -1, sd: rnd(1e9), ms: V.ms };
  if (son === 'gol') {
    ph.ms += V.gol; const kim = H.acik.mk[y ? m.b : m.a][vur][0];
    if (H.T[rk].k2 === 'var' && !H.kul[rk]) { H.kul[rk] = 1; ph.son = 'var'; ph.ms += 800; m.ol.push([dk, y, kim, 'var']); }
    else { m.g[y]++; m.ol.push([dk, y, kim, dk === '90+5' ? 'son' : '', H.acik.mk[y ? m.b : m.a][asist][0]]); }
  }
  if (ph.son !== 'kes') { m.ist[y][0]++; if (/gol|kurt|var/.test(ph.son)) m.ist[y][1]++; }
  return ph;
}
function botTaktik() {
  const A = H.acik; (A.macs || []).forEach(m => [m.a, m.b].forEach((id, t) => {
    const o = A.oy.find(x => x.id === id); if (!o || !o.bot || (A.ft === 'atak' && H.atak % 3)) return;
    const f = m.g[t] - m.g[1 - t], son = H.atak > HIZLAR[A.format].atak * .6, rk = takT(m, 1 - t);
    o.tk = m.en[t] < 30 ? 'dengeli' : f < 0 && son ? 'hucum' : f > 0 && son ? 'otobus' : (rk === 'hucum' || rk === 'pres') && Math.random() < .55 ? 'kontra' : TAK_L[rnd(5)];
  }));
}
function taktikIslem(o, v) { if (!TAKTIK[v] || o.tk === v) return; o.tk = v; yayin(); }

function turSonu() {
  const A = H.acik, kz = m => { if (m.g[0] !== m.g[1]) return m.g[0] > m.g[1] ? 0 : 1; if (!m.pen) return -1; const t = m.pen.map(p => p.reduce((a, b) => a + b, 0)); return t[0] > t[1] ? 0 : 1; };
  A.macs.forEach(m => {
    const a = A.puan[m.a], b = A.puan[m.b], k = m.g[0] - m.g[1]; a.o++; b.o++; a.a += m.g[0]; a.y += m.g[1]; b.a += m.g[1]; b.y += m.g[0]; if (k > 0) a.p += 3; else if (k < 0) b.p += 3; else { a.p++; b.p++; }
    A.gecmis.push([A.turAd, m.a, m.b, m.g[0], m.g[1], m.pen ? m.pen.map(p => p.reduce((x, y) => x + y, 0)).join('-') : '', m.ad]);
  });
  if (A.format === 'kupa') {
    if (H.ucuncu) { const m = A.macs.find(x => x.a === H.ucuncu[0] && x.b === H.ucuncu[1]), w = kz(m); H.elenen = H.elenen.filter(id => id !== m.a && id !== m.b); H.elenen.unshift(w ? m.b : m.a, w ? m.a : m.b); }
    const yeni = [], kay = []; for (let i = 0; i < H.kalan.length; i += 2) { const x = H.kalan[i], y = H.kalan[i + 1]; if (!x || !y) { yeni.push(x || y); continue; } const m = A.macs.find(q => q.a === x && q.b === y), w = kz(m); yeni.push(w ? y : x); kay.push(w ? x : y); }
    H.yariKay = H.kalan.length === 4 ? kay : null; H.elenen.unshift(...kay); H.kalan = yeni; H.ucuncu = null;
  }
  sonrakiTur();
}
/* Şampiyonu maçlar belirler. Kadro puanı ve para yalnız tabloda görünür. */
function bitir() {
  const A = H.acik; A.faz = 'son'; A.macs = []; A.tablo = A.sirala.map(id => { const q = A.puan[id], o = A.oy.find(x => x.id === id); return { id, mac: q.p, a: q.a, y: q.y, kp: kPuan(o.kad), para: o.para }; });
  clearTimeout(zaman); H.bitis = 0; yayin();
}

/* ---------- ekran ---------- */
let mv = null;   // { tur, sec, el, sahne }
const takimRenk = id => TK_RENK[Math.max(0, S().oy.findIndex(o => o.id === id)) % 8];
function macKapat() { if (mv) { if (mv.sahne) mv.sahne.kapat(); clearInterval(mv.z); mv = null; } }
const sonuc = m => m.g[0] + ' - ' + m.g[1];
function macCiz(s) {
  const C = $('gIc');
  if (!mv || !mv.kok.isConnected) {
    macKapat(); C.textContent = ''; C.scrollTop = 0; const k = el('div', 'mg');
    k.innerHTML = '<div class="mgust"><button type="button" class="mgcik" aria-label="Çık">✕</button><div class="mgsek"></div></div><div class="mgsk"><span class="ta"></span><b></b><span class="tb"></span><small></small></div><div class="mgsahne"><canvas></canvas><div class="mgyazi"></div><div class="mgson"></div></div><div class="mgalt"><p class="mgtk0"></p><div class="mgtk"></div><div class="mgen"><i></i></div></div><div class="mgbilgi"></div>';
    C.append(k); mv = { kok: k, sec: 0, tur: -1, fz: -1, q: x => k.querySelector(x) }; mv.q('.mgcik').onclick = () => $('gCik').click();
    TAK_L.forEach(t => { const b = el('button', 'tkb'); b.type = 'button'; b.dataset.t = t; b.append(el('i', '', TAKTIK[t][0]), el('b', '', TAKTIK[t][1]), el('small', '', TAKTIK[t][2])); b.onclick = () => { S_.teklif(); yolla({ t: 'taktik', v: t }); }; mv.q('.mgtk').append(b); });
    try { mv.sahne = window.SAHA ? SAHA.ac(mv.q('canvas'), mv.q('.mgsahne')) : null; } catch (e) { mv.sahne = null; }
    if (!mv.sahne) mv.q('.mgsahne').classList.add('yok');
    mv.z = setInterval(macSaat, 100);
  }
  if (mv.tur !== s.turNo) { mv.tur = s.turNo; const i = s.macs.findIndex(m => m.a === benId || m.b === benId); mv.sec = Math.max(0, i); mv.fz = -1; }
  /* izlenen maç bitti, başkası sürüyorsa ona geç */
  if (s.ft === 'atak' && !s.macs[mv.sec].ph && s.fz !== mv.fz) { const i = s.macs.findIndex(m => m.ph); if (i >= 0) mv.sec = i; }
  const yeni = mv.fz !== s.fz || mv.cizSec !== mv.sec; if (yeni) { mv.fz = s.fz; mv.cizSec = mv.sec; macFaz(s); }
  macUst(s);
}
function skorAni(m) {   // gol yazısı top ağlara gidince değişsin
  const g = m.g.slice(), p = m.ph; if (p && p.t === 'atak' && p.son === 'gol' && mv && !mv.gecti) g[p.y]--; return g;
}
function macUst(s) {
  const m = s.macs[mv.sec], K = mv.q('.mgsek'), g = skorAni(m), bend = m.a === benId ? 0 : m.b === benId ? 1 : -1; K.textContent = '';
  K.append(el('strong', '', s.format === 'lig' ? s.turAd + ' / ' + s.turTop : m.ad || s.turAd));
  if (s.macs.length > 1) [...s.macs.keys()].sort((x, y) => ((s.macs[y].a === benId || s.macs[y].b === benId)) - (s.macs[x].a === benId || s.macs[x].b === benId)).forEach(i => { const x = s.macs[i], b = el('button', 'sek' + (i === mv.sec ? ' on' : ''), oyAd(x.a) + ' ' + (i === mv.sec ? g.join('-') : sonuc(x).replace(/ /g, '')) + ' ' + oyAd(x.b)); b.type = 'button'; b.onclick = () => { mv.sec = i; macCiz(S()); }; K.append(b); });
  const A_ = mv.q('.ta'), B_ = mv.q('.tb'); A_.textContent = oyAd(m.a); B_.textContent = oyAd(m.b); A_.style.setProperty('--r', takimRenk(m.a)); B_.style.setProperty('--r', takimRenk(m.b)); mv.q('.mgsk b').textContent = g.join(' - ');
  mv.q('.mgalt').hidden = bend < 0; mv.q('.mgsk').classList.toggle('pen', !!m.pen);
  if (bend >= 0) { const tk = (ben() || {}).tk; mv.kok.querySelectorAll('.tkb').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === tk))); const e = m.en[bend], r = S().oy.find(o => o.id === (bend ? m.a : m.b)); mv.q('.mgen i').style.width = e + '%'; mv.q('.mgen').classList.toggle('az', e < 35); mv.q('.mgtk0').textContent = (e < 35 ? 'Takımın yoruldu, taktik zayıfladı. ' : 'Enerjin ' + Math.round(e) + '. ') + 'Rakip: ' + TAKTIK[r.tk][0] + ' ' + TAKTIK[r.tk][1]; }
  const iz = [mv.sec, s.fz, mv.gecti, s.turNo].join(); if (iz === mv.iz) return; mv.iz = iz; const Q = mv.q('.mgbilgi'); Q.textContent = '';
  const ul = el('ul', 'mgol'); m.ol.forEach((o, i) => { if (i === m.ol.length - 1 && m.ph && /gol|var/.test(m.ph.son) && m.ph.t === 'atak' && !mv.gecti) return; ul.append(el('li', o[1] ? 'sag' : '', (o[3] === 'var' ? '📺 ' : '⚽ ') + o[0] + "' " + P(o[2])[0] + (o[3] === 'var' ? ', iptal' : o[4] != null && o[4] !== o[2] ? ' (asist ' + kitle(P(o[4])[0]) + ')' : ''))); }); Q.append(ul);
  if (m.pen) { const d = el('div', 'mgpen'); m.pen.forEach((p, t) => { const x = el('p', '', oyAd(t ? m.b : m.a) + ' '); p.forEach((v, i) => { const gizli = m.ph && m.ph.t === 'pen' && m.ph.y === t && i === p.length - 1 && !mv.gecti; x.append(el('i', gizli ? '' : v ? 'v' : 'k')); }); d.append(x); }); Q.prepend(d); }
  if (s.format === 'lig') { const t = el('table'), h = el('tr'); ['Lig', 'O', 'Gol', 'Puan'].forEach(x => h.append(el('th', '', x))); t.append(h); ligSira(s).forEach(o => { const q = s.puan[o.id], y = el('tr', o.id === benId ? 'ben' : ''); [o.ad, q.o, q.a + '-' + q.y, q.p].forEach(x => y.append(el('td', '', x))); t.append(y); }); Q.append(t); }
  else if (s.gecmis.length) { const d = el('div', 'mggec'); s.gecmis.forEach(q => d.append(el('p', '', (q[6] || q[0]) + ': ' + oyAd(q[1]) + ' ' + q[3] + '-' + q[4] + ' ' + oyAd(q[2]) + (q[5] ? ' (pen. ' + q[5] + ')' : '')))); Q.append(d); }
}
function yazi(t, c, ms) { if (!mv) return; const Y = mv.q('.mgyazi'); Y.textContent = ''; if (!t) return; const d = el('div', c || ''); (Array.isArray(t) ? t : [t]).forEach((x, i) => d.append(el(i ? 'small' : 'b', '', x))); Y.append(d); if (ms) setTimeout(() => d.isConnected && d.remove(), ms); }
const kadroSaha = (s, id) => (s.mk[id] || []).map(k => ({ p: P(k[0]), no: NO(P(k[0])), i: k[0] }));
function macFaz(s) {
  const m = s.macs[mv.sec], ph = m.ph, bas = sure - s.fs; mv.gecti = false; mv.anlat = ''; mv.t0 = bas; yazi('');
  const gor = mv.sahne; if (gor) { const iz = s.turNo + '|' + mv.sec; if (mv.takim !== iz) { mv.takim = iz; gor.takimlar([{ r: takimRenk(m.a), k: kadroSaha(s, m.a), id: m.a }, { r: takimRenk(m.b), k: kadroSaha(s, m.b), id: m.b }]); } }
  if (s.ft === 'bas') { if (gor) gor.faz({ t: 'bas' }, bas, s.fs); yazi([m.ad || s.turAd, oyAd(m.a) + ' - ' + oyAd(m.b)], 'tur', 3600); setTimeout(() => S_.duduk(), 300); S_.tribun(); spik(SOZ.duduk(), true, true); return; }
  if (s.ft === 'bit') {
    if (gor) gor.faz({ t: 'bit', y: kazT(m) }, bas, s.fs); S_.duduk(); const w = kazT(m); yazi([w < 0 ? 'Berabere' : oyAd(w ? m.b : m.a) + (s.format === 'kupa' ? (m.ad === 'Final' ? ' kupayı aldı' : m.ad === 'Üçüncülük maçı' ? ' üçüncü' : ' tur atladı') : ' kazandı'), sonuc(m) + (m.pen ? ', penaltılarla' : '')], 'tur'); spik(SOZ.bitti(), false, true); return;
  }
  if (!ph) { if (gor) gor.faz({ t: 'bos' }, bas, s.fs); yazi(['Maç bitti', 'Diğer maçlar sürüyor'], 'tur'); return; }
  if (gor) gor.faz(ph, bas, ph.ms);
}
const kazT = m => m.g[0] !== m.g[1] ? (m.g[0] > m.g[1] ? 0 : 1) : m.pen ? (m.pen[0].reduce((a, b) => a + b, 0) > m.pen[1].reduce((a, b) => a + b, 0) ? 0 : 1) : -1;
/* maç saati ve anlatım: atağın hangi anındaysak ona göre */
function macSaat() {
  const s = S(); if (!mv || !s || s.faz !== 'mac') return; const m = s.macs[mv.sec], ph = m && m.ph; if (!m) return; const D = mv.q('.mgsk small');
  if (!ph) { D.textContent = s.ft === 'bas' ? 'Birazdan' : m.bitti ? 'Bitti' : ''; return; }
  const V = HIZLAR[s.format], t = Date.now() - mv.t0, sut = ph.t === 'pen' ? 2300 : V.ms * .8;
  if (typeof ph.dk === 'number') { const o = 90 / V.atak, b = Math.max(1, Math.round(ph.dk - o * .6)); D.textContent = Math.min(ph.dk, Math.round(b + (ph.dk - b) * Math.min(1, t / sut))) + "'"; } else D.textContent = ph.dk;
  const mk = s.mk[ph.y ? m.b : m.a], ad = i => kitle(P(mk[ph.z[i]][0])[0]), S1 = mv.q('.mgson');
  let an = '';
  if (ph.t === 'pen') an = t < sut ? ad(0) + ' topun başında' : '';
  else if (t < V.ms * .26) an = (ph.kart === 'son' ? '90+5 kartı! ' : '') + ad(0) + ' topla çıkıyor'; else if (t < V.ms * .52) an = ({ orta: ad(1) + ' kanattan bindiriyor', ara: ad(1) + ' boşluğu gördü', uzak: ad(1) + ' geriye bıraktı', calim: ad(1) + ' ayağının altında', kontra: 'Kontra! ' + ad(1) + ' uçuyor' })[ph.tip]; else if (t < sut) an = ad(2) + (ph.son === 'kes' ? ' zorluyor' : ' kaleyi gördü');
  else an = mv.anlat || '';
  if (S1.textContent !== an) S1.textContent = an;
  if (t >= sut + 260 && !mv.gecti && t < ph.ms) { mv.gecti = true; olay(s, m, ph, ad(ph.z.length - 1), mk[ph.z[ph.z.length - 1]][0]); macUst(s); }
}
function olay(s, m, ph, ad, pi) {
  const rk = ph.y ? m.a : m.b, kl = kitle(P(s.mk[rk][0][0])[0]), tk = oyAd(ph.y ? m.b : m.a);
  const gol = () => { S_.gol(); S_.tribun(); yazi(['GOOOL!', P(pi)[0] + ' · ' + tk], 'gol' + (ikonik(P(pi)) ? ' iko' : ''), ph.t === 'pen' ? 1500 : 4400); if (ph.t === 'pen') mv.q('.mgyazi div').classList.add('ufak'); spik(SOZ.gol(ad, tk), true, true); mv.kok.style.setProperty('--gr', takimRenk(ph.y ? m.b : m.a)); if (navigator.vibrate) navigator.vibrate([40, 40, 90]); };
  if (ph.son === 'gol') { mv.anlat = 'Gol! ' + ad; gol(); }
  else if (ph.son === 'var') { mv.anlat = 'Gol! ' + ad; gol(); const fz = mv.fz; setTimeout(() => { if (mv && mv.fz === fz) { yazi(['VAR: GOL İPTAL', oyAd(rk) + ' kartını kullandı'], 'var'); S_.kotu(); mv.anlat = 'Gol iptal edildi'; spik('VAR incelemesi! Gol iptal!', true, true); } }, 2500); }
  else {
    const y = { kurt: [kl + ' kurtardı!', 'Aman ne kurtarış! ' + kl + '!'], aut: ['Az farkla dışarı', ad + ' vurdu, dışarı!'], direk: ['Direkten döndü!', 'Direk! Direkten döndü!'], blok: ['Savunma önüne yattı', ''], kes: ['Savunma araya girdi', ''] }[ph.son]; mv.anlat = y[0];
    if (/kurt|direk/.test(ph.son)) { yazi(y[0], 'kisa', 1500); S_.tribun(); } if (y[1]) spik(y[1], ph.son !== 'aut', false);
    if (ph.t === 'pen') yazi(ph.son === 'kurt' ? kl + ' kurtardı!' : 'Dışarı!', 'kisa', 1500);
  }
}
/* sonuç ekranındaki tablo */
function macTablo(s) {
  const t = el('table'), h = el('tr'), lig = s.format === 'lig'; ['Menajer', lig ? 'Puan' : 'Derece', 'Gol', 'Kadro', 'Kasa'].forEach(x => h.append(el('th', '', x))); t.append(h);
  s.tablo.forEach((r, i) => { const y = el('tr', r.id === benId ? 'ben' : ''); [oyAd(r.id), lig ? r.mac : i + 1 + '.', r.a + '-' + r.y, r.kp, r.para].forEach(x => y.append(el('td', '', x))); t.append(y); }); return t;
}

/* ---------- yalnız maç denemesi: kadro.html?mac=1 ---------- */
function macDene(n, format) {
  solo = true; benId = 'ben'; cfg.format = format; const oy = [{ id: 'ben', ad: adim() === 'Oyuncu' ? 'Sen' : adim(), para: 60, kad: [], bot: false }], bn = kar([...BOTLAR]); for (let i = 1; i < n; i++) oy.push({ id: 'bot' + i, ad: bn[i - 1], para: rnd(90), kad: [], bot: true });
  const al_ = new Set(); oy.forEach(o => { for (const m in ADET) for (let i = 0; i < ADET[m]; i++) { const alt = Math.random() < .5 ? 84 : 74, L = OYUNCULAR.map((p, x) => x).filter(x => P(x)[3] === m && !al_.has(x) && !alty(P(x)) && P(x)[6] >= alt), x = (L.length ? L : OYUNCULAR.map((p, y) => y).filter(y => P(y)[3] === m && !al_.has(y)))[rnd(L.length || 1)]; al_.add(x); o.kad.push({ p: x, f: 40 }); } o.k2 = ['var', 'son', 'krampon'][rnd(3)]; if (o.k2 === 'krampon') o.kad[6].ek = 6; });
  H = { sira: [], ic: {}, bitis: 0, bot: {}, piyasa: 1, satis: 0, deneme: true, acik: { faz: 'mac', mod: 'acik', ligYok: false, piyasa: 1, oy, no: 0, top: 0, lot: null, haber: '', alt: [], duyuru: [], iste: {}, verdi: [], kira: [], hazir: [] } };
  macGunu();
}
function denemeEkrani() {
  let E = $('eDene'); if (!E) { E = el('div'); E.id = 'eDene'; document.body.append(E); }
  E.hidden = false; E.textContent = ''; const d = el('div', 'dnk'); d.append(el('h2', '', 'Maç denemesi'), el('p', '', 'Kadrolar rastgele kurulur, doğrudan sahaya çıkarsın.')); let f = 'kupa', n = 4;
  const grup = (L, sec, cb) => { const g = el('div', 'dng'); L.forEach(([v, t]) => { const b = el('button', 'b', t); b.type = 'button'; b.setAttribute('aria-pressed', String(v === sec)); b.onclick = () => { g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); cb(v); }; g.append(b); }); return g; };
  const b = el('button', 'b pri dev', 'Sahaya çık'); b.type = 'button'; b.onclick = () => { E.hidden = true; macDene(n, f); };
  d.append(grup([['kupa', 'Kupa'], ['lig', 'Mini lig']], f, v => { f = v; }), grup([[2, '2 takım'], [4, '4 takım'], [8, '8 takım']], n, v => { n = v; }), b); E.append(d);
}
addEventListener('load', () => { if (new URLSearchParams(location.search).get('mac')) denemeEkrani(); });

(function () {
  const c = document.createElement('style'); c.textContent = `
.mg{display:flex;flex-direction:column;gap:8px;width:100%;--gr:#ffd43f}.ic:has(.mg){padding:calc(8px + env(safe-area-inset-top)) 10px 14px;gap:8px;max-width:1360px}
.mgust{display:flex;gap:8px;align-items:center}.mgcik{width:44px;height:44px;flex:none;border-radius:50%;background:var(--k1);color:inherit;font-weight:800;border:0}
.mgsek{display:flex;gap:6px;align-items:center;overflow-x:auto;scrollbar-width:none;flex:1;min-width:0}.mgsek strong{font-family:var(--m-fb);font-size:19px;white-space:nowrap;color:var(--sari);margin-right:4px}
.sek{border:0;border-radius:99px;background:var(--k1);color:var(--soft);font:inherit;font-weight:800;font-size:13px;padding:0 14px;min-height:40px;white-space:nowrap;flex:none}.sek.on{background:var(--k2);color:var(--ink)}
.mgsk{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:0 12px;background:var(--k1);border-radius:20px;padding:8px 14px;font-weight:800}
.mgsk span{display:flex;align-items:center;gap:8px;min-width:0;overflow:hidden;white-space:nowrap;font-size:16px}.mgsk span::before{content:"";width:16px;height:16px;border-radius:6px;background:var(--r);flex:none}.mgsk .tb{flex-direction:row-reverse}
.mgsk b{font-family:var(--m-fb);font-size:34px;line-height:1;font-variant-numeric:tabular-nums}.mgsk small{grid-column:1/-1;text-align:center;color:var(--sari);font-size:14px;min-height:18px}
.mgsahne{position:relative;height:clamp(250px,54dvh,620px);border-radius:24px;overflow:hidden;background:#0d3b2a}.mgsahne canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.mgsahne.yok{height:150px;background:repeating-linear-gradient(90deg,#1b7045 0 40px,#17633c 40px 80px)}
.mgson{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);max-width:92%;background:rgba(6,22,24,.8);color:#fff;border-radius:99px;padding:6px 16px;font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mgson:empty{display:none}
.mgyazi{position:absolute;inset:0;display:flex;justify-content:center;pointer-events:none;z-index:2}
.mgyazi div{align-self:flex-start;margin-top:14px;text-align:center;border-radius:22px;padding:10px 24px;background:rgba(6,22,24,.84);color:#fff;animation:hkm .45s cubic-bezier(.2,1.7,.4,1) backwards;max-width:92%}
.mgyazi b{display:block;font-family:var(--m-fb);font-size:clamp(20px,5.4vw,34px);line-height:1.05}.mgyazi small{font-weight:800;font-size:15px}
.mgyazi .tur{align-self:center;margin:0}.mgyazi .gol{background:var(--gr);color:#10242a}.mgyazi .gol b{font-size:clamp(34px,10vw,64px)}.mgyazi .gol.iko{box-shadow:0 0 0 5px #ffd43f}.mgyazi .var{background:#c9302c}
.mgalt{display:grid;gap:7px}.mgtk0{margin:0;text-align:center;font-weight:800;font-size:13.5px;color:var(--soft)}
.mgtk{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.tkb{border:3px solid transparent;border-radius:18px;background:var(--k1);color:var(--ink);font:inherit;padding:8px 3px;min-height:66px;display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer}
.tkb i{font-style:normal;font-size:22px;line-height:1}.tkb b{font-size:12.5px;line-height:1.05}.tkb small{display:none;color:var(--soft);font-size:12px;line-height:1.2}
.tkb[aria-pressed=true]{background:var(--sari);color:#3a2c00}.tkb[aria-pressed=true] small{color:#5c4700}
.mgen{height:9px;border-radius:9px;background:var(--k2);overflow:hidden}.mgen i{display:block;height:100%;background:var(--nane);border-radius:9px;transition:width .8s}.mgen.az i{background:var(--sef)}
.mgbilgi{display:grid;gap:8px}.mgol{list-style:none;margin:0;padding:0;font-weight:800;font-size:14px;display:grid;gap:3px}.mgol .sag{text-align:right}
.mggec p{margin:0;font-weight:800;font-size:13.5px;color:var(--soft);text-align:center}
.mgpen{display:grid;gap:4px;justify-content:center}.mgpen p{margin:0;font-weight:800;display:flex;gap:6px;align-items:center;justify-content:flex-end}.mgpen i{width:18px;height:18px;border-radius:50%;background:var(--k2)}.mgpen i.v{background:#2fbf7a}.mgpen i.k{background:#d9432f}
#eDene{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:20px;background:var(--m-bg,#b4dcf0);color:var(--m-ink,#0f3048)}#eDene[hidden]{display:none}
.dnk{width:min(420px,100%);display:grid;gap:14px;text-align:center}.dnk h2{font-family:var(--m-fs);font-size:38px;line-height:1.05;margin:0}.dnk p{margin:0}.dng{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px}
.dng .b{background:var(--m-card,#fff);color:inherit;border:3px solid var(--m-edge,#cfe6f3)}.dng .b[aria-pressed=true]{border-color:#1fb6a6;background:#d8f6ee;color:#0f3048}
@media(min-width:900px){.mgsahne{height:clamp(300px,58dvh,680px)}.tkb small{display:block}.tkb b{font-size:15px}}
.mgyazi .gol.ufak b{font-size:24px}.mgyazi .gol.ufak{margin-top:8px;padding:6px 18px}
@media(max-height:520px) and (orientation:landscape){.ic:has(.mg){padding:6px 10px;max-width:none}.mg{display:grid;grid-template-columns:auto minmax(0,1fr) 168px;gap:6px 8px;grid-template-rows:auto 1fr}
.mgust{grid-column:1;max-width:44vw}.mgsk{grid-column:2/4;padding:3px 14px;grid-template-columns:1fr auto auto 1fr}.mgsk b{font-size:24px}.mgsk small{grid-column:3;grid-row:1}.mgsk .tb{grid-column:4}.mgsahne{grid-column:1/3;height:calc(100dvh - 66px);border-radius:18px}
.mgalt{grid-column:3;grid-row:2;align-content:start;gap:5px}.mgtk{grid-template-columns:1fr}.tkb{flex-direction:row;min-height:44px;padding:4px 10px;gap:8px;border-radius:13px}.mgtk0{font-size:12px;line-height:1.2}.mgbilgi{grid-column:1/4}.mgyazi .gol b{font-size:38px}}
@media(prefers-reduced-motion:reduce){.mgyazi div{animation:none}}`;
  document.head.append(c);
})();
