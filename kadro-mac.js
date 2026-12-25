/* Transfer Gecesi maç günü: kupa ya da mini lig, taktikler, kararlar ve cezalar.
   Maçı oyunu kuranın cihazındaki motor (kadro-motor.js) oynar, parça parça bant olarak herkese yollar. Çizim kadro-saha.js içinde. */
/* oyun planı: simge, ad, ne yaptığı, [hücum, savunma, yorulma] 0-3 */
const TAKTIK = {
  dengeli: ['⚖️', 'Dengeli oyna', 'Risk almaz, gücünü korur', [2, 2, 1]],
  otobus:  ['🚌', 'Otobüsü çek', 'Kaleye kapanır, dinlenir', [1, 3, 0]],
  hucum:   ['⚔️', 'Hücum oyna', 'Çok şut atar, arkası açılır', [3, 1, 2]],
  pres:    ['🔥', 'Pres yap', 'Topu hemen kapar, çok yorulur', [2, 2, 3]],
  kontra:  ['⚡', 'Kontra bekle', 'Hücum ve presi cezalandırır', [2, 2, 1]]
};
function planKart(t) {
  const b = el('button', 'tkb'), T_ = TAKTIK[t]; b.type = 'button'; b.dataset.t = t; const c = el('span', 'tkc');
  ['Hücum', 'Savunma', 'Yorulma'].forEach((ad, k) => { const r = el('span', k === 2 ? 'yor' : ''); r.append(el('em', '', ad), el('u', 'n' + T_[3][k])); c.append(r); });
  b.append(el('i', '', T_[0]), el('b', '', T_[1]), el('small', '', T_[2]), c); b.onclick = () => { S_.teklif(); yolla({ t: 'taktik', v: t }); }; return b;
}
/* diziliş küçük sahada noktalarla: kendi kalesi altta */
function dizKart(k, cls) {
  const b = el('button', cls), s = el('span', 'dzs'); b.type = 'button'; b.dataset.d = k; b.setAttribute('aria-label', 'Diziliş ' + DIZILIS[k][1]);
  MOTOR.DIZ[k].h.forEach(q => { const n = el('s'); n.style.left = 50 + q[1] * 2.6 + '%'; n.style.top = 50 - q[0] * 1.2 + '%'; s.append(n); });
  b.append(s, el('b', '', DIZILIS[k][1])); b.onclick = () => { S_.teklif(); yolla({ t: 'ayar', k: 'dz', v: k }); }; return b;
}
const TAK_L = Object.keys(TAKTIK);
/* oyun tarzı: calim, bitir, pas, kafa, hiz, fuze, duvar. Listede olmayan mevkisine göre alır. */
const TARZ = {}; Object.entries({ calim: 'Lionel Messi,Neymar,Lamine Yamal,Vinícius Júnior,Khvicha Kvaratskhelia,Jérémy Doku,Rafael Leão,Ousmane Dembélé,Ronaldinho,Diego Maradona,Pelé,Johan Cruyff,Ricardo Quaresma,Michael Olise,Eden Hazard,Rayan Cherki,Kenan Yıldız,Désiré Doué,Luis Díaz,Ronaldo Nazário,Arda Güler,Yunus Akgün,Estêvão,Phil Foden,Andrés Iniesta,Bukayo Saka,Sergen Yalçın,Bradley Barcola,Zinedine Zidane,Efkan Bekiroğlu', bitir: 'Erling Haaland,Harry Kane,Robert Lewandowski,Mauro Icardi,Lautaro Martínez,Alexander Isak,Zlatan Ibrahimović,Didier Drogba,Hakan Şükür,Metin Oktay,Viktor Gyökeres,Serhou Guirassy,Patrik Schick,Julián Álvarez,Cristiano Ronaldo,Mohamed Salah,Raphinha,Benjamin Šeško,Fatih Tekke,Lefter Küçükandonyadis,Eldor Shomurodov', pas: 'Kevin De Bruyne,Xavi,Andrea Pirlo,Pedri,Vitinha,Martin Ødegaard,Bruno Fernandes,Alex de Souza,Gheorghe Hagi,Joshua Kimmich,Hakan Çalhanoğlu,İlkay Gündoğan,Sergio Busquets,Frenkie de Jong,Florian Wirtz,Dani Olmo,Kaká,Cole Palmer,Trent Alexander-Arnold,Orkun Kökçü,Paulo Dybala,Emre Belözoğlu,Gabriel Sara,Rodri', kafa: 'Virgil van Dijk,Sergio Ramos,Gabriel Magalhães,Victor Osimhen,Romelu Lukaku,Vedat Muriqi,Paul Onuachu,Hugo Ekitike,Davinson Sánchez,Bremer,Antonio Rüdiger,Dušan Vlahović,Scott McTominay,Carles Puyol,Bülent Korkmaz,Abdülkerim Bardakcı', hiz: 'Kylian Mbappé,Thierry Henry,Achraf Hakimi,Nuno Mendes,Micky van de Ven,Roberto Carlos,Cafu,Barış Alper Yılmaz,Kerem Aktürkoğlu,Leroy Sané,Marcus Thuram,Anthony Gordon,Dorgeles Nene,Alejandro Balde,Cody Gakpo,Bryan Mbeumo', fuze: 'Federico Valverde,Dominik Szoboszlai,Declan Rice,Jude Bellingham,Ruslan Malinovskyi,Edin Višća,Nicolò Barella,Marco Asensio,Emirhan Topçu,Phil Jones', duvar: 'Paolo Maldini,Franco Baresi,Franz Beckenbauer,Fabio Cannavaro,Claude Makélélé,N\'Golo Kanté,Moisés Caicedo,Rúben Dias,William Saliba,Alessandro Bastoni,Patrick Vieira,Willian Pacho,Joško Gvardiol,Cristian Romero,Lucas Torreira,Aurélien Tchouaméni,Wilfred Ndidi,Stefan Savić,Milan Škriniar' }).forEach(([t, L]) => L.split(',').forEach(a => { TARZ[a] = t; }));
const tarzi = p => TARZ[p[0]] || ({ DF: ['duvar', 'kafa', ''], DO: ['duvar', 'pas', ''], OO: ['pas', '', 'fuze', 'calim'], FV: ['bitir', 'hiz', '', 'calim'], KL: [''] }[p[3]] || ['']).find((x, i, a) => i === (p[0].length * 7 + p[6]) % a.length);
/* maç sesleri: ayak-top, direk, tribünün ahı */
Object.assign(S_, {
  pas: () => { nota(165, .07, .2, 'sine'); gurultu(.035, .13, 620, 1.2); }, vur: () => { nota(105, .13, .5, 'sine'); gurultu(.06, .36, 420, .9); }, dok: () => nota(150, .04, .06, 'sine'),
  direk: () => { nota(392, .7, .3, 'triangle'); nota(1046, .45, .12, 'sine'); nota(1720, .25, .06, 'sine'); gurultu(.05, .5, 1500, 2); },
  ah: () => { const c = ac(); if (!c) return; const t = c.currentTime + .12, g = c.createGain(), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(); f1.type = f2.type = 'bandpass'; f1.frequency.value = 760; f1.Q.value = 2.2; f2.frequency.value = 1150; f2.Q.value = 3; g.gain.setValueAtTime(.0008, t); g.gain.linearRampToValueAtTime(.34, t + .16); g.gain.exponentialRampToValueAtTime(.0008, t + 1.25); f1.connect(g); f2.connect(g); g.connect(c.destination); for (let i = 0; i < 16; i++) { const o = c.createOscillator(), q = 135 + Math.random() * 190, a = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(q, t); o.frequency.linearRampToValueAtTime(q * .78, t + 1.2); a.gain.value = .05; o.connect(a); a.connect(f1); a.connect(f2); o.start(t + Math.random() * .08); o.stop(t + 1.3); } gurultu(1.1, .12, 800, .7); },
  isik: () => { [880, 1318, 1760].forEach((f, i) => nota(f, .3, .07, 'sine', i * .06)); gurultu(.9, .24, 900, .5); }
});
const HIZLAR = { kupa: { sure: 240, gol: 2.9 }, lig: { sure: 185, gol: 2.3 } };
const FORMAT = [['kupa', 'Kupa', 'Maçlar sırayla, herkes izler'], ['lig', 'Mini lig', 'Herkes herkesle, aynı anda']];
const TK_RENK = ['#1fb6a6', '#ff7a3c', '#ffd43f', '#7a5be0', '#f0628a', '#3d8bf2', '#8fce3c', '#f4f6f8'];
const PARCA = 1.6;
/* formalar: ad, ana renk, ikinci renk, yazı rengi, desen, şort. Arma yok */
const FORMALAR = {
  gs: ['Galatasaray', '#c8102e', '#fdb912', '#ffffff', 'yari', '#ffffff'], fb: ['Fenerbahçe', '#ffed00', '#0b1f5c', '#ffffff', 'cizgi', '#0b1f5c'], bjk: ['Beşiktaş', '#f2f2f2', '#111111', '#e5202c', 'cizgi', '#111111'],
  liv: ['Liverpool', '#c8102e', '#ff6a70', '#ffffff', 'duz', '#c8102e'], city: ['City', '#6cabdd', '#ffffff', '#10242a', 'duz', '#ffffff'], real: ['Real Madrid', '#fbfbfb', '#c9a227', '#10242a', 'duz', '#fbfbfb'],
  barca: ['Barcelona', '#a50044', '#004d98', '#ffd43f', 'cizgi', '#004d98'], bayern: ['Bayern', '#dc052d', '#8f0016', '#ffffff', 'bant', '#dc052d'], milan: ['Milan', '#e32221', '#111111', '#ffffff', 'cizgi', '#ffffff'], bvb: ['Dortmund', '#fde100', '#111111', '#111111', 'kol', '#111111']
};
const DIZILIS = { denge: ['Dengeli', '2-1-1-2'], savunma: ['Savunma', '3-2-1'], orta: ['Orta saha', '2-3-1'], hucum: ['Hücum', '2-1-3'] };
/* isimler gerçek, huylar oyun için uydurma */
const HAKEMLER = [
  { ad: 'Fırat Aydınus', huy: 'kartı cebinde durmaz', m: { faul: 1.05, kart: 1.5, pen: 1 } },
  { ad: 'Cüneyt Çakır', huy: 'avantajı bırakır, az düdük çalar', m: { faul: .7, kart: .85, pen: 1 } },
  { ad: 'Yasin Kol', huy: 'penaltı noktasını gösterir', m: { faul: 1.15, kart: 1, pen: 1.7 } }
];
const HAVA = {
  gunes: { ad: '☀️ Güneşli', m: { surt: 1, hiz: 1, tut: 1 }, p: 40 }, yagmur: { ad: '🌧️ Yağmurlu, top kayıyor', m: { surt: .55, hiz: .97, tut: .75 }, p: 18 },
  kar: { ad: '❄️ Karlı, top ağır', m: { surt: 1.9, hiz: .9, tut: .9 }, p: 10 }, sis: { ad: '🌫️ Sisli', m: { surt: 1, hiz: 1, tut: .9 }, p: 10 }, gece: { ad: '🌙 Gece maçı', m: { surt: 1, hiz: 1, tut: 1 }, p: 22 }
};
const havaSec = () => { let z = Math.random() * 100; for (const k in HAVA) if ((z -= HAVA[k].p) < 0) return k; return 'gunes'; };
const HIZ_L = [1, 1.25, 1.5, 2];
const renkUzak = (a, b) => { const v = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = v(a), y = v(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
/* iki takımın sahadaki forması; renkler karışacaksa deplasman kendi menajer rengine ya da başka renge döner */
function macFormalari(ids, oy) {
  const no = id => Math.max(0, oy.findIndex(o => o.id === id)), r = ids.map(id => { const k = (oy[no(id)] || {}).forma, f = FORMALAR[k]; return f ? { r: f[1], k } : { r: TK_RENK[no(id) % 8], k: '' }; });
  if (renkUzak(r[0].r, r[1].r) < 110) r[1] = { r: [TK_RENK[no(ids[1]) % 8], '#f4f6f8', '#1fb6a6', '#7a5be0'].find(c => renkUzak(c, r[0].r) >= 110) || '#3d8bf2', k: '' };
  return r;
}
/* hocanın futbolcuya ve takıma etkisi */
function hocaGuc(h, p, sl) { if (!h) return 0; return h.e.reduce((t, x) => t + (x.m.g || 0) + (sl === 0 ? x.m.kl || 0 : sl < 3 ? x.m.df || 0 : sl > 4 ? x.m.fv || 0 : 0) + (x.m.uyum && p[5] === h.ulke ? x.m.uyum : 0), 0); }
function hocaMotor(h) { const r = { tarz: h ? h.tarz : '' }; (h ? h.e : []).forEach(x => { if (x.m.kond) r.kond = x.m.kond; if (x.m.sert) r.sert = x.m.sert; }); return r; }
/* maç öncesi döküm: kimin gücü neden değişti, kazanma ihtimali */
function onDokum(m) {
  const T = [m.a, m.b].map((id, t) => {
    const o = oyuncu(id) || {}, h = o.hoca, k2 = H.T[id].k2, N = [], L = m.mk[t].map((k, sl) => { const p = P(k[0]); return [k[0], p[6], p[6] + k[1] + (H.form[k[0]] || 0) * 2 + hocaGuc(h, p, sl)]; }), ad = l => l.map(q => kitle(P(q)[0])).join(', ');
    if (h) h.e.forEach(x => { const q = x.m, kim = q.g ? 'tüm takım' : q.kl ? ad([m.mk[t][0][0]]) : q.df ? ad(m.mk[t].slice(1, 3).map(k => k[0])) : q.fv ? ad(m.mk[t].slice(5).map(k => k[0])) : q.uyum ? ad(m.mk[t].filter(k => P(k[0])[5] === h.ulke).map(k => k[0])) || 'kadroda o ülkeden kimse yok' : 'tüm takım'; N.push([x.iyi ? 1 : 0, h.em + ' ' + x.t, kim]); });
    if (k2 === 'krampon') { const e = H.T[id].kad.find(k => k.ek), q = e && m.mk[t].find(k => k[0] === e.p); if (q) N.push([1, '👟 Altın Krampon +6', ad([q[0]])]); }
    if (k2 === 'kiralik') N.push([1, '🔁 Kiralık', 'rakipten bir topçu maç günü sende']);
    if (H.T[id].h2 === 'hemseri') N.push([1, '🤝 Hemşeri', 'kimya güçlendi']);
    if (k2 === 'markaj') N.push([1, '🔒 Markaj', 'rakibin en iyisi zayıfladı']);
    { const h2 = H.T[id].h2; if (h2 && h2 !== 'hemseri') N.push([1, kAd(h2), KARTLAR[h2][2]]); if (H.T[id].h1 === 'dayan') N.push([1, '🔋 Dayanıklılık', 'enerji yavaş biter']); }
    if (k2 === 'son' && !H.kul[id]) N.push([1, '⏱️ 90+5', 'geride ya da beraberken bir atak daha']);
    if (k2 === 'takas') N.push([1, '🔀 Takas', 'kadro kalıcı değişti']);
    const u = Math.round(kimya(H.T[id].kad) * .05 * 10) / 10, hm = hocaMotor(h), ort = L.reduce((z, q) => z + q[2], 0) / L.length, guc = ort + u + (k2 === 'son' && !H.kul[id] ? 1.5 : 0) + (k2 === 'markaj' ? 1.2 : 0) + (H.T[id].h2 ? .7 : 0) + (hm.kond < 1 ? 1 : hm.kond > 1 ? -1.5 : 0);
    return { L, N, u, hoca: h ? h.em + ' ' + h.ad + ' · ' + h.tarzAd : '', guc, ort: Math.round(ort) };
  });
  const y = Math.min(93, Math.max(7, Math.round(100 / (1 + Math.pow(10, (T[1].guc - T[0].guc) / 28))))); T[0].y = y; T[1].y = 100 - y; m.on = T;
}
/* oyuncunun maç ayarları: forma ve diziliş; oyunu kuran ayrıca komik anları açar */
function ayarIslem(o, a) {
  const A = H.acik, v = String(a.v); if (A.faz !== 'kadro' && A.faz !== 'mac') return;
  if (['ince','kulube','tahmin','saha','forvet'].includes(a.k)) return macEkAyar(o,a);
  if (a.k === 'forma') { if (A.faz !== 'kadro' || (v && !FORMALAR[v])) return; o.forma = v; }
  else if (a.k === 'dz') { if (!DIZILIS[v]) return; o.dz = v; }
  else if (a.k === 'komik') { if (o.id !== benId || A.faz !== 'kadro') return; A.komik = v === '1'; }
  else if (a.k === 'hiz') { const m = A.macs || [], sahada = m.some(x => x.a === o.id || x.b === o.id); if (A.faz !== 'mac' || !(sahada || o.id === benId) || !HIZ_L.includes(+v)) return; A.hiz = +v; }
  else return;
  yayin();
}

/* ligde birine yenildiysen rövanşa hırslı çıkarsın */
const rovans = (id, r) => { const A = H.acik; if (A.format !== 'lig') return 0; const g = [...A.gecmis].reverse().find(x => (x[1] === id && x[2] === r) || (x[2] === id && x[1] === r)); return g && (g[1] === id ? g[3] < g[4] : g[4] < g[3]) ? 1 : 0; };
/* ---------- eşleşmeler ---------- */
function macGunu() {
  const A = H.acik; A.format = cfg.format === 'lig' && A.oy.length > 2 ? 'lig' : 'kupa'; H.T = macKadrolari(); H.form = {}; A.formda = []; H.kul = {}; H.ceza = {}; H.sari = {}; H.sakat = {}; H.puanO = {}; A.yildiz = null; H.ms = [];
  A.puan = {}; A.oy.forEach(o => { A.puan[o.id] = { p: 0, a: 0, y: 0, o: 0 }; o.tk = o.tk || 'dengeli'; H.ceza[o.id] = []; H.sari[o.id] = {}; H.sakat[o.id] = []; });
  A.fz = 0; A.turNo = -1; A.sira = 0; A.gecmis = []; A.sirala = null; A.macs = [];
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
  if (A.format === 'lig') { if (A.turNo >= H.fikstur.length) { A.sirala = ligSira(A).map(o => o.id); return bitir(); } es = H.fikstur[A.turNo]; A.turAd = A.turNo + 1 + '. hafta'; H.kuyruk = [es]; }
  else {
    if (H.kalan.length === 1) { A.sirala = [H.kalan[0], ...H.elenen]; return bitir(); }
    for (let i = 0; i < H.kalan.length; i += 2) if (H.kalan[i] && H.kalan[i + 1]) es.push([H.kalan[i], H.kalan[i + 1]]);
    const oncelik = m => (m.includes(benId) ? 8 : 0) + m.filter(id => { const o = oyuncu(id); return !o.bot && !o.gitti; }).length;
    es.sort((x, y) => oncelik(y) - oncelik(x));   // gerçek oyuncuların maçı önce: kimse botları bekleyip maç başlamıyor sanmasın
    A.turAd = TURAD(H.kalan.length); H.kuyruk = es.map(m => [m]);   // kupada maçlar sırayla
  }
  H.turKaz = {}; macAc();
}
const ligSira = A => [...A.oy].sort((a, b) => { const x = A.puan[a.id], y = A.puan[b.id]; return y.p - x.p || (y.a - y.y) - (x.a - x.y) || y.a - x.a || kPuan(b.kad) - kPuan(a.kad); });
/* sıradaki maçı (ligde haftanın bütün maçlarını) başlat */
function macAc() {
  const A = H.acik; macDur(); if (!H.kuyruk.length) return turSonu(); const es = H.kuyruk.shift(); A.sira++; A.fz++; A.siradaki = H.kuyruk.map(k => k[0]);
  A.macs = es.map(([a, b]) => { const ka = kadroCik(a), kb = kadroCik(b); return { a, b, ad: A.format === 'lig' ? '' : A.turAd, g: [0, 0], ol: [], en: [100, 100], pen: null, karar: null, bitti: false, mk: [ka.mk, kb.mk], not: ka.not.concat(kb.not) }; });
  A.ft = 'bas'; A.fs = 3000; A.hiz = A.hiz || 1; botTaktik();
  A.macs.forEach(m => {
    m.hakem = rnd(HAKEMLER.length); m.hava = havaSec(); m.fm = macFormalari([m.a, m.b], A.oy);
    m.vh = (m.hakem + 1 + rnd(HAKEMLER.length - 1)) % HAKEMLER.length; m.sakat = []; m.st = {};
    m.bag = [m.mk[0], m.mk[1]].map(mk => { const L = []; CIFT.forEach(q => { const x = P(mk[q[0]][0]), y = P(mk[q[1]][0]), v = bag(x, y); if (v >= 2) L.push([q[0], q[1], v]); }); return L; });
  });
  H.ms = A.macs.map((m, i) => { const oyn = t => oyuncu(t ? m.b : m.a) || {}; const insan = [m.a, m.b].map(id => { const o = oyuncu(id); return !o.bot && !o.gitti; }), kart = (id, k) => H.T[id].k2 === k && !H.kul[id]; return { i, insan, mot: new MOTOR.Mac({ sure: HIZLAR[A.format].sure, insan, ince:t=>oyn(t).ince, taktik: t => oyn(t).tk || 'dengeli', dizilis: t => oyn(t).dz || 'denge', hakem: HAKEMLER[m.hakem].m, hava: HAVA[m.hava].m, komik: !!A.komik, tk: [m.a, m.b].map((id, t) => ({ tz: m.mk[t].map(k => tarzi(P(k[0]))), hirs: rovans(id, t ? m.a : m.b), bag: m.bag[t].map(q => q[0] + '-' + q[1]), g: macGucu(m, t, id), ...hocaMotor(oyuncu(id).hoca), u: kimya(H.T[id].kad) * .05, var: 0, son: kart(id, 'son') ? 1 : 0, moral: H.T[id].h2 === 'moral', isinma: H.T[id].h2 === 'isinma', eldiven: H.T[id].h2 === 'eldiven', kafaci: H.T[id].h2 === 'kafaci', dayan: H.T[id].h1 === 'dayan' })) }), son: 0, z: null, sec: {} }; });
  A.macs.forEach(onDokum);
  H.ms.forEach(s => { const c = s.mot.ilerle(0); bantYaz(s, A.macs[s.i], c); });   // dizilmiş takımlar
  /* maç, sahadaki gerçek oyuncular "Maçı başlat"a basınca başlar (yalnız botlar oynuyorsa oyunu kuran basar); kimse basmazsa 60 sn sonra kendiliğinden */
  const sahada = A.oy.filter(o => !o.bot && !o.gitti && A.macs.some(m => m.a === o.id || m.b === o.id)).map(o => o.id);
  A.bekle = sahada.length ? sahada : [benId]; A.bastu = [];
  const no = A.sira; clearTimeout(zaman); H.bitis = Date.now() + 60000; macYay(); zaman = setTimeout(() => { if (H && H.acik.sira === no) macOyna(); }, 60000);
}
/* motora giden güçler; rakip Markaj oynadıysa en iyin biraz zayıflar */
function macGucu(m, t, id) {
  const g = m.mk[t].map((k, sl) => P(k[0])[6] + k[1] + (H.form[k[0]] || 0) * 2 + hocaGuc(oyuncu(id).hoca, P(k[0]), sl));
  if (H.T[t ? m.a : m.b].k2 === 'markaj') { const i = g.indexOf(Math.max(...g)); g[i] -= 6; }
  return g;
}
/* oyuncu değişikliği: maç başına bir kez */
function degisIslem(o, sl) {
  const A = H.acik; if (!Number.isInteger(sl) || A.ft === 'bas' || !(sl >= 0 && sl < 7)) return;
  A.macs.forEach((m, i) => {
    const t = m.a === o.id ? 0 : m.b === o.id ? 1 : -1; if (t < 0 || m.bitti || m.pen || (m.dg || [])[t]) return; const s = H.ms[i], eski = m.mk[t][sl]; if (!eski || !s) return;
    const mevki = YUVA[sl], y = o.yedek, joker = y && y.yer.includes(mevki) && !m.mk[t].some(k => k[0] === y.p);
    const p = joker ? y.p : altyapidan(mevki); if (p == null) return;
    const g = joker ? P(p)[6] : Math.max(55, P(eski[0])[6] - 6);
    if (!s.mot.degistir(t, sl, g, tarzi(P(p)))) return;
    if(m.menu)m.menu[t]=0; if(m.oneri)m.oneri[t]=null; m.mk[t][sl] = [p, joker ? 0 : g - P(p)[6], joker ? 0 : 1]; (m.dg = m.dg || [])[t] = [eski[0], p]; yayin();
  });
}
function botDegis(i) {
  const A = H.acik, s = H.ms[i], m = A.macs[i]; if (!s || s.mot.oyn < s.mot.sure * .55) return;
  [m.a, m.b].forEach((id, t) => { const o = oyuncu(id); if (!o || !(o.bot || o.gitti) || (m.dg || [])[t]) return; const L = s.mot.P.filter(p => p.t === t && p.s && !p.out && p.kon < YORGUN).sort((a, b) => a.kon - b.kon); if (L.length) degisIslem(o, L[0].s); });
}
const YORGUN = 45;
/* ekrandaki düğme: en yorgun oyuncun kızardıysa */
function degisCiz(s) {
  let D = mv.q('.mgdeg'); if (!D) { D = el('div', 'mgdeg'); mv.q('.mgalt').prepend(D); }
  const m = s.macs[mv.sec], B = mv.b[mv.sec], t = m.a === benId ? 0 : m.b === benId ? 1 : -1; let iz = '', en = null;
  if (t >= 0 && s.ft !== 'bas' && !m.bitti && !m.pen) {
    const d = (m.dg || [])[t]; if (d) iz = 'd' + d.join();
    else { const c = B.L.length && B.L[B.L.length - 1]; if (c && c.kon) for (let i = 1; i < 7; i++) { const v = c.kon[t * 7 + i]; if (v < YORGUN && (!en || v < en[1])) en = [i, v]; } if (m.oneri?.[t]) en=[m.oneri[t].sl]; if (en) iz = 'y' + en[0]; }
  }
  if (D.dataset.iz === iz) return; D.dataset.iz = iz; D.textContent = ''; if (!iz) return;
  const d = (m.dg || [])[t]; if (d) { D.append(el('p', 'bilgi', '🔁 ' + kitle(P(d[0])[0]) + ' çıktı, ' + kitle(P(d[1])[0]) + ' girdi')); return; }
  macKulube(D,m,t,en[0]);
}
function basIslem(o) {
  const A = H.acik; if (A.ft !== 'bas' || !A.bekle.includes(o.id) || A.bastu.includes(o.id)) return; A.bastu.push(o.id);
  if (A.bekle.every(id => A.bastu.includes(id) || (oyuncu(id) || {}).gitti)) macOyna(); else yayin();
}
function macOyna() {
  const A = H.acik; if (A.ft !== 'bas') return; A.ft = 'duduk'; clearTimeout(zaman); const no = A.sira; H.bitis = Date.now() + 900; macYay();
  zaman = setTimeout(() => { if (!H || H.acik.sira !== no) return; if(A.macs[0].mini)return Kucuk.basla(H.ms[0],A.macs[0]); A.ft = 'oyna'; H.ms.forEach(s => { s.son = Date.now(); uret(s); }); }, 900);
}
function macDur() { (H && H.ms || []).forEach(s => clearTimeout(s.z)); if (H) H.ms = []; }
/* cezalıların yerine altyapıdan biri çıkar */
function kadroCik(id) {
  const Y = dizilis(H.T[id].kad).Y, not = [], ce = H.ceza[id], sk = H.sakat[id]; H.ceza[id] = []; H.sakat[id] = []; const mk = Y.map(k => { if (!ce.includes(k.p) && !sk.includes(k.p)) return [k.p, k.ek || 0, k.alt ? 1 : 0]; const y = altyapidan(P(k.p)[3]); not.push(oyuncu(id).ad + ': ' + kitle(P(k.p)[0]) + (ce.includes(k.p) ? ' cezalı, yerine ' : ' sakat, yerine ') + kitle(P(y == null ? k.p : y)[0]) + ' oynuyor'); return [y == null ? k.p : y, y == null ? -20 : 0, 1]; }); return { mk, not };
}
/* parça üret: ekranlar bitirmeden yaklaşık 1 saniye önce sıradaki hazır olur */
function uret(s) {
  if (!H || !H.ms.includes(s)) return; const A = H.acik, m = A.macs[s.i], M_ = s.mot, c = M_.ilerle(PARCA); macOner(m,c,s); m.ritim=macHiz(m,A.hiz||1); s.son = Math.max(Date.now(), s.son) + (c.s - c.t + (c.ek || 0)) * 1000 / m.ritim; bantYaz(s, m, c);
  const sonra = (ms, f) => { clearTimeout(s.z); s.z = setTimeout(() => { if (H && H.ms.includes(s)) f(); }, Math.max(0, ms)); }, V = HIZLAR[A.format];
  s.say = (s.say || 0) + 1; if (!(s.say % 5)) { botTaktik(s.i); botDegis(s.i); }
  if (c.dur === 'gol') { const g_ = c.ol.find(e => e.tip === 'gol') || {}; M_.golSonrasi(); s.son += (g_.inc ? 5.5 : g_.iptal ? 2 : V.gol + (g_.kk === 1 ? 0 : 3.5)) * 1000 - 250;   // sevinç, sonra ağır çekim tekrar
    macYay(); return sonra(300, () => uret(s)); }   // santra parçası hemen yollanır: tekrar bitince ekran beklemede donmasın
  if (c.dur === 'karar') { const k = M_.karar; if (!s.insan[0] && !s.insan[1]) { M_.kararVer(M_.rastV(), M_.rastK()); macYay(); return sonra(s.son - Date.now() - 1000, () => uret(s)); } kararAc(s, m, k, () => { M_.kararVer(s.sec.v, s.sec.k); s.son = Date.now(); uret(s); }); return macYay(); }
  if (c.dur === 'bitis') { macYay(); return sonra(s.son - Date.now() + 350, () => { if (A.format === 'kupa' && m.g[0] === m.g[1]) { m.pen = [[], []]; return penSira(s, m); } macBit(s, m); }); }
  if (c.dur === 'ara') s.son += 200; macYay(); sonra(s.son - Date.now() - 1000, () => uret(s));
}
function bantYaz(s, m, c) {
  m.bant = c; m.bn = (m.bn || 0) + 1; m.g = c.g; m.en = c.en; m.dk = c.dk; m.mom = c.mom || 0; const O = i => m.mk[i > 6 ? 1 : 0][i % 7][0];
  const puan = (i, v) => { if (i == null || i < 0) return; m.st[O(i)] = (m.st[O(i)] || 0) + v; };
  c.ol.forEach(e => { if (e.tip === 'sut' && e.i>=0) (m.enIyi ||= {})[O(e.i)]=['vole','rovesata','rabona'].includes(e.tur)?5:e.tur==='fuze'?3:1; if (e.tip === 'gol' && !e.iptal) { if (e.kk === 2) puan(e.i, -3); else { puan(e.i, 5); puan(e.a, 3); } } else if (e.tip === 'kurt') puan(e.i, 1.7); else if (e.tip === 'kes') puan(e.i, .45); else if (e.tip === 'kay' || e.tip === 'blok') puan(e.i, .3); else if (e.tip === 'kirmizi') puan(e.i, -4); else if (e.tip === 'sakat') m.sakat.push(e.i);
    const y = e.i > 6 ? 1 : 0; if (e.tip === 'gol') { if (!e.iptal && !e.kk) { H.form[O(e.i)] = Math.min(2, (H.form[O(e.i)] || 0) + 1); H.acik.formda = Object.keys(H.form).map(Number); } m.ol.push([e.dk, e.y, O(e.i), e.iptal ? 'var' : e.kk === 2 ? 'kendi' : e.kk ? 'kk' : '', e.a >= 0 ? O(e.a) : null, e.t]); if (e.iptal) H.kul[e.y ? m.a : m.b] = 1; } else if (e.tip === 'sari' || e.tip === 'kirmizi') m.ol.push([c.dk, y, O(e.i), e.tip, null, e.t]); else if (e.tip === 'k95') H.kul[e.y ? m.b : m.a] = 1; });
}
function macYay() { yayin(); H.acik.macs.forEach(m => { delete m.bant; }); }
/* net pozisyon: vuran ve kaleci aynı anda seçer. Seçmeyen için rastgele */
const KARAR_MS = 4500;
function kararAc(s, m, k, f) {
  const A = H.acik, id = k.y ? m.b : m.a, no = m.kn = (m.kn || 0) + 1; s.sec = { v: null, k: 0 }; m.karar = { tip: k.tip, kim: k.kim, y: k.y, v: id, no, seri: m.pen ? 1 : 0 };
  const bitir_ = () => { if (!H || !H.ms.includes(s) || !m.karar || m.karar.no !== no) return; clearTimeout(s.z); if (!s.sec.v) s.sec.v = s.mot.rastV(); m.karar = null; f(); }; s.kapa = bitir_;
  const o = oyuncu(id); if (o.bot) setTimeout(() => { if (m.karar && m.karar.no === no) kararIslem(o, { t: 'karar', no, v: s.mot.rastV() }); }, Math.max(0, s.son - Date.now()) + 900 + rnd(900));
  clearTimeout(s.z); s.z = setTimeout(bitir_, Math.max(0, s.son - Date.now()) + KARAR_MS + 700);
}
function kararIslem(o, a) {
  const A = H.acik, s = H.ms.find(q => { const k = A.macs[q.i].karar; return k && k.no === Number(a.no) && k.v === o.id; }); if (!s || s.sec.v || !a.v || typeof a.v !== 'object') return; const yon = v => v < 0 ? -1 : v > 0 ? 1 : 0;
  s.sec.v = { x: yon(Number(a.v.x)), y: Number(a.v.y) ? 1 : 0 }; clearTimeout(s.z); s.z = setTimeout(s.kapa, 250);
}
/* beraberlikte seri penaltı: üçer atış, sonra ani ölüm */
function penBitti(p) { const a = p[0].length, b = p[1].length, x = p[0].reduce((t, v) => t + v, 0), y = p[1].reduce((t, v) => t + v, 0); if (a <= 3 && b <= 3) return x > y + (3 - b) || y > x + (3 - a) || (a === 3 && b === 3 && x !== y); return a === b && x !== y; }
function penSira(s, m) {
  const p = m.pen; if (penBitti(p)) return macBit(s, m); const t = p[0].length > p[1].length ? 1 : 0, M_ = s.mot, L = M_.P.filter(q => q.t === t && q.s && !q.out).sort((a, b) => b.r - a.r), at = L[p[t].length % L.length]; M_.dur = null; M_.penKur(t, at.s); M_.t += .02; const c = M_.ilerle(0); c.kes = 1; c.dk = 'Penaltı'; s.son = Date.now(); bantYaz(s, m, c);
  const vur = () => { const c2 = M_.penAt(s.sec.v, s.sec.k); p[t].push(c2.gol); s.son = Date.now() + (c2.s - c2.t) * 1000; bantYaz(s, m, c2); macYay(); clearTimeout(s.z); s.z = setTimeout(() => { if (H && H.ms.includes(s)) penSira(s, m); }, (c2.s - c2.t) * 1000 + 500); };
  if (!s.insan[t]) { s.sec = { v: M_.rastV(), k: 0 }; macYay(); clearTimeout(s.z); s.z = setTimeout(vur, 700); } else { kararAc(s, m, M_.karar, vur); macYay(); }
}
function macBit(s, m) {
  const A = H.acik; macOdul(A,m); m.bitti = true; m.karar = null;
  /* kırmızı gören ya da iki sarısı biriken sonraki maç yok */
  s.mot.P.forEach(p => { const id = p.t ? m.b : m.a, k = m.mk[p.t][p.s], S1 = H.sari[id]; if (k[2]) return; if (p.out) { H.ceza[id].push(k[0]); S1[k[0]] = 0; } else if (p.sari) { S1[k[0]] = (S1[k[0]] || 0) + p.sari; if (S1[k[0]] > 1) { S1[k[0]] = 0; H.ceza[id].push(k[0]); } } });
  (m.sakat || []).forEach(i => { const t = i > 6 ? 1 : 0, k = m.mk[t][i % 7]; if (!k[2]) H.sakat[t ? m.b : m.a].push(k[0]); });
  { const sira = Object.entries(m.st).sort((x, y) => y[1] - x[1]); m.adam = sira.length ? +sira[0][0] : m.mk[kazT(m) === 1 ? 1 : 0][0][0]; sira.forEach(([p, v]) => { H.puanO[p] = (H.puanO[p] || 0) + v; }); const en = Object.entries(H.puanO).sort((x, y) => y[1] - x[1])[0]; A.yildiz = en ? +en[0] : m.adam; }
  const w = kazT(m), a = A.puan[m.a], b = A.puan[m.b], k = m.g[0] - m.g[1]; a.o++; b.o++; a.a += m.g[0]; a.y += m.g[1]; b.a += m.g[1]; b.y += m.g[0]; if (k > 0) a.p += 3; else if (k < 0) b.p += 3; else { a.p++; b.p++; }
  A.gecmis.push([A.turAd, m.a, m.b, m.g[0], m.g[1], m.pen ? m.pen.map(p => p.reduce((x, y) => x + y, 0)).join('-') : '']); H.turKaz[m.a + '|' + m.b] = w; m.kaz = w; yayin();
  if (A.macs.every(x => x.bitti)) { const no = A.sira; clearTimeout(zaman); zaman = setTimeout(() => { if (H && H.acik.sira === no) macAc(); }, 3600); }
}
const kazT = m => m.g[0] !== m.g[1] ? (m.g[0] > m.g[1] ? 0 : 1) : m.pen ? (m.pen[0].reduce((a, b) => a + b, 0) > m.pen[1].reduce((a, b) => a + b, 0) ? 0 : 1) : -1;
function botTaktik(i) {
  const A = H.acik; A.macs.forEach((m, n) => { if (i != null && n !== i) return; const s = H.ms[n]; [m.a, m.b].forEach((id, t) => {
    const o = oyuncu(id); if (!o || !o.bot) return; const f = m.g[t] - m.g[1 - t], son = s && s.mot.oyn > s.mot.sure * .65, rk = (oyuncu(t ? m.a : m.b) || {}).tk;
    o.tk = m.en[t] < 30 ? 'dengeli' : f < 0 && son ? 'hucum' : f > 0 && son ? 'otobus' : (rk === 'hucum' || rk === 'pres') && Math.random() < .5 ? 'kontra' : TAK_L[rnd(5)];
  }); });
}
function taktikIslem(o, v) { if (!TAKTIK[v] || o.tk === v) return; o.tk = v; yayin(); }
function turSonu() {
  if (H.acik.format === 'kupa') { const yeni = [], kay = []; for (let i = 0; i < H.kalan.length; i += 2) { const x = H.kalan[i], y = H.kalan[i + 1]; if (!x || !y) { yeni.push(x || y); continue; } const w = H.turKaz[x + '|' + y]; yeni.push(w ? y : x); kay.push(w ? x : y); } const av = id => H.acik.puan[id].a - H.acik.puan[id].y; kay.sort((a, b) => av(b) - av(a)); H.elenen.unshift(...kay); H.kalan = yeni; }
  sonrakiTur();
}
/* Şampiyonu toplam puan belirler: maç puanı + kadro puanı. Eşitlikte maç sıralaması. */
function bitir() {
  const A = H.acik; macDur(); A.faz = 'son'; A.macs = []; A.tablo = A.sirala.map(id => { const q = A.puan[id], o = A.oy.find(x => x.id === id); const S_m = { g: 0, b: 0 }; A.gecmis.forEach(x => { if (x[1] !== id && x[2] !== id) return; const t = x[1] === id ? 0 : 1, at = x[3 + t], ye = x[4 - t]; if (at === ye && x[5]) { const p = String(x[5]).split('-').map(Number); if (p[t] > p[1 - t]) S_m.g++; } else if (at > ye) S_m.g++; else if (at === ye) S_m.b++; });
    const kim = Math.round(kimya(o.kad) / 2); return { id, gal: S_m.g, ber: S_m.b, mp: Math.max(0, S_m.g * 30 + S_m.b * 10 + q.a * 5 - q.y * 2), kim, mac: q.p, a: q.a, y: q.y, kp: kPuan(o.kad) + (o.kum || 0), para: o.para }; }).sort((a, b) => (b.kp + b.mp) - (a.kp + a.mp));
  clearTimeout(zaman); H.bitis = 0; yayin();
}

/* ---------- ekran ---------- */
let mv = null;   // açık maç ekranı
const takimRenk = id => { const s = S(); for (const m of s.macs || []) if (m.fm && (m.a === id || m.b === id)) return m.fm[m.a === id ? 0 : 1].r; return TK_RENK[Math.max(0, s.oy.findIndex(o => o.id === id)) % 8]; };
function macKapat() { Kucuk.kapat(); if (mv) { if (mv.sahne) mv.sahne.kapat(); clearInterval(mv.z); mv = null; } }
const kadroSaha = L => L.map(k => ({ p: P(k[0]), no: NO(P(k[0])), i: k[0] }));
const KAM = [['yayin', 'Yayın'], ['yukari', 'Yukarı'], ['arka', 'Kale arkası']]; let kamNo = (() => { try { return Math.max(0, KAM.findIndex(k => k[0] === localStorage.getItem('bv_kadro_kam'))); } catch (e) { return 0; } })();
function macCiz(s) {
  const mini=!!(s.macs[0]?.mini&&s.ft==='oyna'); if(mv&&mv.mini!==mini)macKapat();
  const C = $('gIc');
  if (!mv || !mv.kok.isConnected) {
    macKapat(); C.textContent = ''; C.scrollTop = 0; const k = el('div', 'mg');
    k.innerHTML = '<div class="mgust"><button type="button" class="mgcik" aria-label="Çık">✕</button><div class="mgsek"></div></div><div class="mgsk"><span class="ta"></span><b></b><span class="tb"></span><small></small><div class="mgmom" aria-label="Oyun üstünlüğü"><i></i><i></i></div></div><div class="mgsahne"><canvas></canvas><button type="button" class="mgkam"></button><button type="button" class="mghiz" aria-label="Maç hızı">1x</button><div class="mgkes" hidden><b></b></div><span class="mgtkr" hidden>TEKRAR</span><div class="mgyazi"></div><div class="mgbas" hidden></div><div class="mgson"></div><div class="mgkarar" hidden></div></div><div class="mgalt"><p class="mgtk0"></p><div class="mgtk"></div><div class="mgdz"><span>Diziliş</span></div><div class="mgen"><i></i></div></div><div class="mgbilgi"></div>';
    C.append(k); mv = { mini,kok: k, sec: 0, sira: -1, b: [], q: x => k.querySelector(x) }; mv.q('.mgcik').onclick = () => $('gCik').click();
    TAK_L.forEach(t => mv.q('.mgtk').append(planKart(t)));
    try { mv.sahne = window.SAHA ? SAHA.ac(mv.q('canvas'), mv.q('.mgsahne'), { mini,olay: macOlay, saat: () => 0, kesme: macKesme, tekrar: macTekrar }) : null; } catch (e) { mv.sahne = null; } if (!mv.sahne) mv.q('.mgsahne').classList.add('yok');
    const kb = mv.q('.mgkam'), ky = () => { kb.textContent = '🎥'; kb.append(el('span', '', KAM[kamNo][1])); kb.setAttribute('aria-label', 'Kamera açısı: ' + KAM[kamNo][1]); if (mv.sahne) mv.sahne.kamera(KAM[kamNo][0]); }; kb.onclick = () => { kamNo = (kamNo + 1) % KAM.length; try { localStorage.setItem('bv_kadro_kam', KAM[kamNo][0]); } catch (e) {} ky(); yazi(KAM[kamNo][1] + ' kamerası', 'kisa', 900); }; ky(); mv.z = setInterval(macSaat, 100); mv.q('.mghiz').onclick = () => { const h = S().hiz || 1; yolla({ t: 'ayar', k: 'hiz', v: HIZ_L[(HIZ_L.indexOf(h) + 1) % HIZ_L.length] }); };
    Object.keys(DIZILIS).forEach(k => mv.q('.mgdz').append(dizKart(k, 'dzb')));
  }
  if (mv.sira !== s.sira) { mv.sira = s.sira; mv.b = s.macs.map(() => ({ L: [], p: null, e: 0, bn: 0, g: [0, 0], pg: null })); mv.sec = Math.max(0, s.macs.findIndex(m => m.a === benId || m.b === benId)); mv.cz = -1; mv.bitti = -1; }
  s.macs.forEach((m, i) => { const b = mv.b[i]; if (!m.bant || m.bn === b.bn) return; b.bn = m.bn; b.L.push(m.bant); if (b.L.length > 10) b.L.shift(); if (i === mv.sec && mv.cz === i && mv.sahne) mv.sahne.parca(m.bant); });
  { const q = s.macs[mv.sec], k = JSON.stringify(q.mk); if (mv.cz !== mv.sec) macSec(s); else if (mv.mkiz !== k && mv.sahne) { kadroDiz(q); mv.sahne.bant(mv.b[mv.sec], HIZLAR[s.format].gol); } mv.mkiz = k; } mv.b.forEach((b,i) => { b.hiz = s.macs[i].ritim || s.hiz || 1; }); mv.q('.mghiz').textContent = (s.hiz || 1) + 'x'; mv.q('.mghiz').hidden = !(s.macs.some(m => m.a === benId || m.b === benId) || host()); macBas(s); macKarar(s); macUst(s); if(mini){Kucuk.ciz(s,s.macs[0]);return;}degisCiz(s);
}
function macBas(s) {
  const D = mv.q('.mgbas'); if (s.ft !== 'bas') { if (!D.hidden) { D.hidden = true; D.dataset.iz = ''; yazi(''); S_.duduk(); } return; }
  const m = s.macs[mv.sec], ben_ = s.bekle.includes(benId), bastim = s.bastu.includes(benId), iz = s.sira + '|' + mv.sec + '|' + s.bastu.length + bastim + '|' + m.tahmin?.[benId]+'|'+m.mini+'|'+m.secim; if (D.dataset.iz === iz) return; const ilk = D.dataset.mac !== s.sira + '|' + mv.sec; D.dataset.iz = iz; D.dataset.mac = s.sira + '|' + mv.sec; D.hidden = false; D.textContent = ''; D.classList.toggle('ilk', ilk); if (ilk) D.scrollTop = 0;
  const kalan = s.bekle.filter(id => !s.bastu.includes(id)).map(oyAd).join(', '), on = m.on;
  if (ben_ && !bastim) { const b = el('button', 'b pri mgbasb', '▶ Maçı başlat'); b.type = 'button'; b.onclick = () => { b.disabled = true; S_.teklif(); yolla({ t: 'basla' }); }; D.append(b); if (s.bekle.length > 1) D.append(el('small', '', 'Bekleniyor: ' + kalan)); }
  else D.append(el('small', '', kalan + ' maçı başlatacak'));
  Kucuk.panel(D,m,s);
  if (m.a!==benId&&m.b!==benId) {
    const tah=el('div','tahmin','Tahmin');
    for(const v of s.format==='lig'?[0,-1,1]:[0,1]){
      const b=el('button','b',(m.tahmin?.[benId]===v?'✓ ':'')+(v<0?'Berabere':oyAd(v?m.b:m.a)));
      b.onclick=()=>macKomut('tahmin',v);tah.append(b);
    }D.append(tah);
  }
  if (!on) return; const ids = [m.a, m.b];
  const bar = el('div', 'onbar'); on.forEach((q, t) => { const x = el('div'); x.style.setProperty('--r', takimRenk(ids[t])); x.style.flexGrow = q.y; x.append(el('b', '', '%' + q.y), el('small', '', oyAd(ids[t]))); bar.append(x); }); D.append(el('p', 'onbas', 'Kazanma ihtimali (tahmini)'), bar);
  const G = el('div', 'onik'); on.forEach((q, t) => { const c = el('div', 'onk'); c.style.setProperty('--r', takimRenk(ids[t])); c.append(el('h4', '', oyAd(ids[t])), el('em', '', (q.hoca ? q.hoca + ' · ' : '') + 'güç ' + q.ort + ' · kimya +' + q.u)); q.L.forEach((x, i) => { const r = el('p'), d = x[2] - x[1]; r.style.animationDelay = i * .06 + t * .03 + 's'; r.append(el('span', '', kitle(P(x[0])[0])), el('b', '', String(x[2]))); if (d) r.append(el('i', d > 0 ? 'art' : 'eks', (d > 0 ? '+' : '') + d)); c.append(r); }); G.append(c); }); D.append(G);
  on.forEach((q, t) => { if (!q.N.length) return; const c = el('div', 'onnot'); c.style.setProperty('--r', takimRenk(ids[t])); c.append(el('h4', '', oyAd(ids[t]) + ': kart ve hoca etkisi')); q.N.forEach(n => { const r = el('p', n[0] ? 'iyi' : 'kotu'); r.append(el('b', '', (n[0] ? '▲ ' : '▼ ') + n[1]), el('span', '', n[2])); c.append(r); }); D.append(c); });
}
function kadroDiz(m) {
  mv.sahne.takimlar([0, 1].map(t => ({ r: m.fm[t].r, kulup:window.kulupRenk?.(S().oy.find(o=>o.id===(t?m.b:m.a))), f: m.fm[t].k ? FORMALAR[m.fm[t].k].slice(1) : null, k: kadroSaha(m.mk[t]) })), m.b === benId ? 1 : 0); mv.sahne.hava(m.hava); mv.sahne.kimya(m.bag.flatMap((L, t) => L.map(q => [t * 7 + q[0], t * 7 + q[1], q[2]])));
}
function macSec(s) {   // izlenen maçı değiştir
  const m = s.macs[mv.sec], b = mv.b[mv.sec]; mv.cz = mv.sec; mv.kno = 0; yazi(''); mv.q('.mgson').textContent = ''; b.g = m.g.slice(); const kisa = m.bn > 1; if (mv.sahne) { mv.sahne.karar(null); kadroDiz(m); b.hiz = s.hiz; mv.sahne.bant(b, HIZLAR[s.format].gol); }
  if (s.ft === 'bas') { const fd = m.mk.flat().filter(k => (s.formda || []).includes(k[0])).map(k => kitle(P(k[0])[0])); yazi([m.ad || s.turAd, oyAd(m.a) + ' - ' + oyAd(m.b), HAVA[m.hava].ad, 'Hakem ' + HAKEMLER[m.hakem].ad + ': ' + HAKEMLER[m.hakem].huy, ...(s.oy.filter(o => (o.id === m.a || o.id === m.b) && o.hoca).length ? ['📋 ' + [m.a, m.b].map(id => ((s.oy.find(o => o.id === id) || {}).hoca || {}).ad || '-').join(' - ')] : []), ...(fd.length ? ['🔥 Formda: ' + fd.join(', ')] : []), ...m.not], 'tur mb'); S_.tribun(); }
}
const anlik = () => { const b = mv.b[mv.sec]; return b && b.p != null ? b.p : -1; };
function macUst(s) {
  const m = s.macs[mv.sec], B = mv.b[mv.sec], K = mv.q('.mgsek'), g = mv.sahne && !m.bitti ? B.g : m.g, bend = m.a === benId ? 0 : m.b === benId ? 1 : -1, siz = [s.turNo, mv.sec, s.macs.map((x, i) => i === mv.sec ? g : x.g).join('|')].join(); 
  if (siz !== mv.siz) { mv.siz = siz; K.textContent = ''; K.append(el('strong', '', s.format === 'lig' ? s.turAd + ' / ' + s.turTop : m.ad || s.turAd)); if (s.macs.length > 1) [...s.macs.keys()].sort((x, y) => (s.macs[y].a === benId || s.macs[y].b === benId) - (s.macs[x].a === benId || s.macs[x].b === benId)).forEach(i => { const x = s.macs[i], b = el('button', 'sek' + (i === mv.sec ? ' on' : ''), oyAd(x.a) + ' ' + (i === mv.sec ? g : x.g).join('-') + ' ' + oyAd(x.b)); b.type = 'button'; b.onclick = () => { mv.sec = i; macCiz(S()); }; K.append(b); }); else (s.siradaki || []).forEach(x => K.append(el('span', 'sek', 'Sırada: ' + oyAd(x[0]) + ' - ' + oyAd(x[1])))); }
  const A_ = mv.q('.ta'), B_ = mv.q('.tb'); A_.textContent = oyAd(m.a); B_.textContent = oyAd(m.b); A_.style.setProperty('--r', takimRenk(m.a)); B_.style.setProperty('--r', takimRenk(m.b)); mv.q('.mgsk b').textContent = g.join(' - '); { const M = mv.q('.mgmom'), v = m.bitti || m.pen ? 0 : m.mom || 0; M.style.setProperty('--a', takimRenk(m.a)); M.style.setProperty('--b', takimRenk(m.b)); M.firstChild.style.width = 50 + v * 42 + '%'; M.classList.toggle('kor', Math.abs(v) > .55); } macEkPanel(s,m,bend); mv.q('.mgalt').hidden = bend < 0 || !!m.pen;
  if (bend >= 0) { const tk = (ben() || {}).tk; mv.kok.querySelectorAll('.tkb').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === tk))); const dz = (ben() || {}).dz || 'denge'; mv.kok.querySelectorAll('.dzb').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.d === dz))); const e = m.en[bend], r = S().oy.find(o => o.id === (bend ? m.a : m.b)); mv.q('.mgen i').style.width = e + '%'; mv.q('.mgen').classList.toggle('az', e < 35); mv.q('.mgtk0').textContent = (e < 35 ? 'Takımın yoruldu, dinlendir. ' : 'Enerjin ' + Math.round(e) + '. ') + 'Rakip: ' + TAKTIK[r.tk][0] + ' ' + TAKTIK[r.tk][1]; }
  if (mv.sahne) { mv.sahne.seri(!!m.pen && !m.bitti); const dk = m.bitti || m.pen ? 0 : parseInt(B.dk != null ? B.dk : m.dk, 10) || 0, ok = [0, 1].map(t => dk >= 80 && g[t] < g[1 - t]);
    mv.sahne.taktik([m.a, m.b].map((id, t) => { const o = s.oy.find(x => x.id === id) || {}, T_ = TAKTIK[o.tk] || TAKTIK.dengeli; return { ikon: ok[t] ? '💀' : T_[0], ad: ok[t] ? 'Ölüm kalım' : T_[1], tk: ok[t] ? 'olum' : o.tk || 'dengeli', dz: DIZILIS[o.dz || 'denge'][1], renk: takimRenk(id), takim: oyAd(id) }; }));
    const yeni = ok[0] ? 0 : ok[1] ? 1 : -1; if (yeni >= 0 && mv.olum !== s.sira + '|' + mv.sec + '|' + yeni) { mv.olum = s.sira + '|' + mv.sec + '|' + yeni; yazi('💀 ' + oyAd(yeni ? m.b : m.a) + ': ölüm kalım!', 'kisa', 2200); S_.kotu(); } }
  const p = m.bitti || !mv.sahne ? 1e9 : anlik(), ol = m.ol.filter(o => o[5] <= p + .05), pn = m.pen && m.pen.map(x => x.slice()); if (pn && B.gizle != null && !m.bitti) { const q = pn[B.gizle]; if (q.length > B.pn[B.gizle]) q[q.length - 1] = -1; }
  const iz = [mv.sec, s.sira, ol.length, JSON.stringify(pn), s.gecmis.length,siz].join(); if (iz === mv.iz) return; mv.iz = iz; const Q = mv.q('.mgbilgi'); Q.textContent = '';
  if (pn) { const d = el('div', 'mgpen'); pn.forEach((q, t) => { const x = el('p', '', oyAd(t ? m.b : m.a) + ' '); q.forEach(v => x.append(el('i', v < 0 ? '' : v ? 'v' : 'k'))); d.append(x); }); Q.append(d); }
  const ul = el('ul', 'mgol'), IK = { var: '📺', sari: '🟨', kirmizi: '🟥' }; ol.forEach(o => ul.append(el('li', o[1] ? 'sag' : '', (IK[o[3]] || '⚽') + ' ' + o[0] + "' " + P(o[2])[0] + (o[3] === 'var' ? ', iptal' : o[3] === 'kendi' ? ' (kendi kalesine)' : o[3] === 'kk' ? ' (şanslı gol)' : o[4] != null ? ' (asist ' + kitle(P(o[4])[0]) + ')' : '')))); Q.append(ul);
  macBaslik(s,Q); if (s.format === 'lig') canliLig(s,Q,g);
  else if (s.gecmis.length) { const d = el('div', 'mggec'); s.gecmis.slice(m.bitti ? 0 : 0).forEach(q => d.append(el('p', '', q[0] + ': ' + oyAd(q[1]) + ' ' + q[3] + '-' + q[4] + ' ' + oyAd(q[2]) + (q[5] ? ' (pen. ' + q[5] + ')' : '')))); Q.append(d); }
}
/* sahne geçişi: atlanan dakikaların üstünden hızlı bir perde */
function macKesme(c) { if (!mv || !mv.sahne) return; const K = mv.q('.mgkes'), dk = typeof c.dk === 'number' ? c.dk + "'" : c.dk === 'Penaltı' ? '' : c.dk + "'"; if (!K) return; K.hidden = true; void K.offsetWidth; K.firstChild.textContent = dk; K.hidden = false; clearTimeout(mv.kz); mv.kz = setTimeout(() => { K.hidden = true; }, 620); }
function macTekrar(a) { if (!mv) return; mv.q('.mgtkr').hidden = !a; if (a) { yazi(''); } }
function yazi(t, c, ms) { if (!mv) return; const Y = mv.q('.mgyazi'); Y.textContent = ''; if (!t) return; const d = el('div', c || ''); (Array.isArray(t) ? t : [t]).forEach((x, i) => d.append(el(i ? 'small' : 'b', '', x))); Y.append(d); if (ms) setTimeout(() => d.isConnected && d.remove(), ms); }
/* maç saati: izlenen parçanın dakikasına göre */
function macSaat() { if(mv?.mini)return;
  const s = S(); if (!mv || !s || s.faz !== 'mac' || !s.macs[mv.sec]) return; const m = s.macs[mv.sec], b = mv.b[mv.sec], D = mv.q('.mgsk small'), p = anlik(); if (!mv.sahne) b.g = m.g.slice();
  /* yayın geride kalıp golü atladıysa skor yine o ana yetişsin (VAR sürerken bekle) */
  else if (!(Date.now() < mv.varda)) { let g = null; for (const x of b.L) { for (const e of x.ol) if (e.tip === 'gol' && !e.iptal && e.t <= p - .1) g = e.g; if (x.s <= p) g = x.g; } if (g && b.g && g[0] + g[1] > b.g[0] + b.g[1]) { b.g = g.slice(); macUst(s); } }
  const c = b.L.find(x => p >= x.t && p <= x.s) || b.L[b.L.length - 1], i = c && b.L.indexOf(c), o = c && c.kes && typeof c.dk === 'number' ? c.dk : i > 0 && typeof b.L[i - 1].dk === 'number' ? b.L[i - 1].dk : 1; D.textContent = m.bitti ? 'Bitti' : s.ft !== 'oyna' || !c ? 'Başlamadı' : typeof c.dk === 'number' ? Math.round(o + (c.dk - o) * Math.min(1, Math.max(0, (p - c.t) / Math.max(.1, c.s - c.t)))) + "'" : c.dk + (c.dk === 'Penaltı' ? '' : "'");
  const y = b.L.length ? b.L[b.L.length - 1] : null; if (m.bitti && mv.bitti !== s.sira + '|' + mv.sec && (!mv.sahne || !y || p >= y.s - .1)) { mv.bitti = s.sira + '|' + mv.sec; const w = kazT(m); S_.duduk(); setTimeout(() => S_.duduk(), 420); if (mv.sahne) mv.sahne.bitis(w,m.ad==='Final'); S_.tribun(); yazi([w < 0 ? 'Berabere' : oyAd(w ? m.b : m.a) + (s.format === 'kupa' ? (m.ad === 'Final' ? ' kupayı aldı' : ' tur atladı') : ' kazandı'), m.g.join(' - ') + (m.pen ? ', penaltılarla' : ''), ...(m.adam != null ? ['⭐ Maçın adamı: ' + P(m.adam)[0]] : [])], 'tur mb bit'); mv.q('.mgson').textContent = ''; macUst(s); }
  gerilim(s, m, m.dk); const pk = p + '|' + (m.karar && m.karar.no); if (m.karar) macKarar(s); if (Math.floor(p * 2) !== mv.pt) { mv.pt = Math.floor(p * 2); macUst(s); }
}
/* bandın o anına gelen olaylar */
function macOlay(e, f) {
  const s = S(); if (!mv || !s || s.faz !== 'mac') return; const m = s.macs[mv.sec], b = mv.b[mv.sec], ad = f ? kitle(f.o.p[0]) : '', an = t => { mv.q('.mgson').textContent = t; }, tk = t => oyAd(t ? m.b : m.a);
  if (e.tip === 'gol' && e.inc) { mv.varda = Date.now() + 4600; const q = mv.sira, no = mv.sec, sonra = (ms, fn) => setTimeout(() => { if (mv && mv.sira === q && mv.sec === no) fn(); }, ms); S_.gol(); S_.tribun(); an(''); mv.kok.style.setProperty('--gr', takimRenk(e.y ? m.b : m.a)); yazi(['GOOOL!', f.o.p[0] + ' · ' + tk(e.y)], 'gol', 1300);
    sonra(1500, () => { S_.duduk(); yazi(['📺 VAR incelemesi', e.inc === 'kart' ? tk(1 - e.y) + ' VAR kartını açtı' : 'Hakem monitöre gidiyor'], 'tur', 900); });
    sonra(2400, () => varOdasi(m, e));
    sonra(4300, () => { if (e.iptal) { S_.kotu(); yazi(['GOL İPTAL', e.inc === 'ofsayt' ? '🚩 Ofsayt' : 'VAR kartı'], 'var', 1500); an('Gol iptal edildi'); } else { b.g = e.g.slice(); S_.iyi(); yazi(['GOL GEÇERLİ', 'Santraya'], 'gol ufak', 1500); } macUst(s); });
    return; }
  if (e.tip === 'gol') { macSelfi(m,e,f); if (!e.iptal) b.g = e.g.slice(); S_.gol(); S_.tribun(); an(''); mv.kok.style.setProperty('--gr', takimRenk(e.y ? m.b : m.a)); mv.gec = Date.now() + 2500; yazi(['GOOOL!', (e.kk === 2 ? f.o.p[0] + ' kendi kalesine' : e.kk ? 'Şanslı gol' : f.o.p[0] + ' ' + f.o.p[6]), (e.a >= 0 && !e.kk ? 'Asist: ' + P(m.mk[e.a > 6 ? 1 : 0][e.a % 7][0])[0] + ' · ' : '') + tk(e.y)], 'gol' + (ikonik(f.o.p) ? ' iko' : ''), 2500); macUst(s); }
  else if (e.fr) { const k = e.tip === 'kirmizi'; setTimeout(() => { if (mv) { S_.duduk(); yazi([(k ? '🟥 ' : '🟨 ') + ad + ' formasını çıkardı', k ? 'İkinci sarıdan atıldı' : 'Hakem sarıyı gösterdi'], k ? 'var' : 'kisa', 1500); } }, 2550); }
  else if (e.tip === 'dok') S_.dok(); else if (e.tip === 'kon') S_.dok();
  else if (e.tip === 'cal') an(ad + (e.ok ? ({ makas: ' makasla geçti!', rulet: ' dönerek sıyrıldı!', bacak: ' bacak arasından attı!', elastik: ' elastikle geçti!', icecek: ' içeri çekti!', arkadan: ' arkadan geçirdi!', kacgoc: ' topu bir yandan, kendi öbür yandan!', topuk: ' topuğuyla üstünden aşırttı!', feyk: ' vücut çalımıyla geçti!' }[e.tur] || ' çalımladı!') : ' çalım denedi')); else if (e.tip === 'omuz') an(ad + ' omuz omuza'); else if (e.tip === 'kafa') { S_.pas(); if (e.oz) an(ad + ' kafaya çıktı'); }
  else if (e.tip === 'verkac') an(ad + ' ver kaç yaptı'); else if (e.tip === 'oyala') { an(tk(f.takim) + ' zamana oynuyor'); yazi('⏳ ' + tk(f.takim) + ' zamana oynuyor', 'kisa', 1400); }
  else if (e.tip === 'sakat') { an('🩹 ' + ad + ' sakatlandı'); setTimeout(() => { if (mv) yazi(['🩹 ' + f.o.p[0], 'Sakatlandı: topallayacak, sonraki maç yok'], 'kisa', 1700); }, 900); }
  else if (e.tip === 'komik') { const t = { kacirdi: ad + ' topu elinden kaçırdı!', sektirdi: ad + ' kendi kalesine sektirdi!', kaydi: ad + ' ayağı kayıp yere serildi' }[e.tur]; an(t); yazi('🤦 ' + t, 'kisa', 1400); S_.kotu(); }
  else if (e.tip === 'pas') { S_[e.uz && e.tur !== 'el' ? 'vur' : 'pas'](); an(ad + ({ korner: ' korneri kullandı', orta: ' ortaladı', capraz: ' çapraz attı', ara: ' ara pası verdi', topuk: ' topuğuyla bıraktı', rabona: ' rabona yaptı', degaj: ' uzun vurdu', el: ' eliyle oyuna soktu' }[e.tur] || '')); } else if (e.tip === 'sut') { an(ad + (e.kafa ? ' kafayı vurdu' : e.tur === 'fuze' ? ' füze gönderdi!' : e.tur === 'plase' ? ' plase vurdu' : e.tur === 'asirtma' ? ' aşırttı' : e.tur === 'frikik' ? ' frikiği kullandı' : e.tur === 'vole' ? ' voleyi yapıştırdı!' : e.tur === 'rovesata' ? ' röveşata çekti!' : e.tur === 'rabona' ? ' rabona vurdu!' : ' vurdu')); S_.vur(); if (e.tur === 'fuze') S_.kart(); }
  else if (e.tip === 'ofsayt') { an(ad + ' ofsayt'); yazi('🚩 Ofsayt', 'kisa', 1900); S_.duduk(); }
  else if (e.tip === 'kurt') { if (!e.sakin) { an(ad + (e.tut ? ' topu tuttu' : ' çeldi')); if (e.oz) { yazi(['🧤 KURTARIŞ!', ad + ' ' + f.o.p[6]], 'kurt', 1700); S_.isik(); } else { S_.pas(); if (m.pen) yazi(ad + ' kurtardı!', 'kisa', 1300); } S_.ah(); } } else if (e.tip === 'direk') { an('Direk!'); yazi('💥 Direk!', 'kisa', 1100); S_.direk(); S_.ah(); }
  else if (e.tip === 'kes') an(ad + ' araya girdi'); else if (e.tip === 'kay') an(ad + ' kayarak girdi'); else if (e.tip === 'blok') an(ad + ' önüne yattı');
  else if (e.tip === 'faul') { S_.duduk(); an(ad + ' faul yaptı'); yazi(e.pen ? 'PENALTI!' : 'Faul', 'kisa', 1100); }
  else if (e.tip === 'sari' || e.tip === 'kirmizi') { const k = e.tip === 'kirmizi'; setTimeout(() => { if (mv) { yazi([(k ? '🟥 ' : '🟨 ') + f.o.p[0], k ? (e.iki ? 'İkinci sarıdan atıldı, ' : 'Kırmızı kart, ') + 'sonraki maç da yok' : 'Sarı kart'], k ? 'var' : 'kisa', 1700); if (k) S_.kotu(); } }, 500); }
  else if (e.tip === 'korner') { an('Korner, ' + tk(e.y)); yazi(e.gk ? ['Son korner!', 'Kaleci de çıkıyor'] : 'Korner', 'kisa', e.gk ? 2000 : 900); } else if (e.tip === 'aut') { an('Aut'); if (e.sut) S_.ah(); } else if (e.tip === 'tac') an('Taç, ' + tk(e.y));
  else if (e.tip === 'k95') yazi(['90+5 kartı!', tk(e.y) + ' son kez geliyor'], 'tur', 1500);
  else if (e.tip === 'pgol' || e.tip === 'pkac') { if (e.tip === 'pgol') { S_.gol(); mv.kok.style.setProperty('--gr', takimRenk(e.y ? m.b : m.a)); yazi(['GOL!', ad], 'gol ufak', 1200); } else if (!mv.q('.mgyazi div')) { yazi('Dışarı!', 'kisa', 1200); S_.kotu(); } b.gizle = null; macUst(s); }
}
/* VAR odası: ekranların başındaki hakemler */
function varOdasi(m, e) {
  const S2 = mv.q('.mgsahne'), d = el('div', 'varoda'); const h = HAKEMLER[m.vh != null ? m.vh : 0];
  d.innerHTML = '<div class="vmon"><i class="v1"><b></b></i><i class="v2"><b></b></i><i class="v3"><b></b></i></div><div class="vkisi"><span></span><span></span></div>';
  d.prepend(el('strong', '', 'VAR ODASI')); d.append(el('small', '', 'VAR hakemi ' + h.ad + (e.inc === 'ofsayt' ? ' çizgiyi çekiyor...' : ' pozisyonu inceliyor...'))); S2.append(d); S_.tik(); setTimeout(() => S_.tik(), 500); setTimeout(() => S_.tik(), 1000); setTimeout(() => d.remove(), 1800);
}
/* son dakika gerilimi: fark en çok bir golse kalp atışı, kırmızı kenar, gürleyen tribün */
function gerilim(s, m, dk) {
  const g = s.ft === 'oyna' && !m.bitti && !m.pen && (typeof dk === 'number' ? dk >= 75 : String(dk).startsWith('90+')) && Math.abs(m.g[0] - m.g[1]) <= 1; mv.kok.classList.toggle('gergin', g); if (!g) return; const n = Date.now(); if (n - (mv.kalp || 0) > 760) { mv.kalp = n; S_.kalp(); } if (n - (mv.koro || 0) > 2100) { mv.koro = n; S_.tribun(); }
}
/* karar paneli: vurana kale, kaleciye üç yön */
function macKarar(s) {
  const m = s.macs[mv.sec], k = m.karar, D = mv.q('.mgkarar'), b = mv.b[mv.sec]; if (!k) { if (!D.hidden) D.hidden = true; if (mv.kno && mv.sahne) mv.sahne.karar(null); mv.kno = 0; mv.kac = 0; return; }
  if (mv.kno !== k.no) { mv.kno = k.no; mv.kac = 0; if (m.pen) { b.gizle = k.y; b.pn = m.pen.map(p => p.length); } if (mv.sahne) mv.sahne.karar(k); }
  if (mv.kac || (mv.sahne && !mv.sahne.hazir())) return; mv.kac = 1; mv.q('.mgson').textContent = ''; D.hidden = false; D.textContent = ''; const vur = k.v === benId, ad = kitle(P(m.mk[k.y][k.kim % 7][0])[0]), bas = { pen: 'Penaltı', fk: 'Serbest vuruş', karsi: 'Karşı karşıya' }[k.tip];
  const at = (b_, v) => { b_.classList.add('sec4'); D.querySelectorAll('button').forEach(x => { x.disabled = true; }); S_.teklif(); yolla({ t: 'karar', no: k.no, v }); };
  D.append(el('b', 'krb', vur ? bas + ': nereye vuruyorsun?' : bas + ', ' + ad + ' vuracak')); if (vur) { S_.kart(); const c = el('div', 'krs'); c.append(el('i')); c.firstChild.style.animationDuration = KARAR_MS / 1000 + 's'; const g = el('div', 'krk'); [1, 0].forEach(y => [-1, 0, 1].forEach(x => { const q = el('button'); q.type = 'button'; q.setAttribute('aria-label', (y ? 'Üst ' : 'Alt ') + ['sol', 'orta', 'sağ'][x + 1]); q.onclick = () => at(q, { x, y }); g.append(q); })); D.append(g, c); }
}
/* sonuç ekranındaki tablo */
function macTablo(s) {
  const t = el('table'), h = el('tr'), lig = s.format === 'lig'; ['Menajer', lig ? 'Puan' : 'Derece', 'Gol', 'Kadro', 'Kasa'].forEach(x => h.append(el('th', '', x))); t.append(h);
  s.tablo.forEach((r, i) => { const y = el('tr', r.id === benId ? 'ben' : ''); [oyAd(r.id), lig ? r.mac : i + 1 + '.', r.a + '-' + r.y, r.kp, r.para].forEach(x => y.append(el('td', '', x))); t.append(y); }); const box=el('div');box.append(t);macBaslik(s,box);return box;
}

/* kadrolar hazır ekranı: forma, diziliş, komik anlar */
function ayarPaneli(s) {
  const o = s.oy.find(x => x.id === benId); if (!o) return null; let P_ = $('mAyar');
  if (!P_) { P_ = el('div', 'mayar'); P_.id = 'mAyar'; }
  const iz = [o.forma, o.dz, o.tk, s.komik].join(); if (P_.dataset.iz === iz) return P_; P_.dataset.iz = iz; P_.textContent = '';
  const grup = (baslik, c) => { const g = el('div', 'mag'); g.append(el('h3', '', baslik)); const k = el('div', c); g.append(k); P_.append(g); return k; };
  const F = grup('Forman', 'maf'); [['', 'Kendi rengin'], ...Object.entries(FORMALAR).map(([k, f]) => [k, f[0]])].forEach(([k, ad]) => { const b = el('button', 'fb'); b.type = 'button'; const f = FORMALAR[k], c = f ? f[1] : TK_RENK[Math.max(0, s.oy.indexOf(o)) % 8], d = f ? f[2] : c, i = el('i'); i.style.background = !f ? c : { yari: `linear-gradient(90deg,${c} 50%,${d} 50%)`, cizgi: `repeating-linear-gradient(90deg,${c} 0 7px,${d} 7px 13px)`, bant: `linear-gradient(${c} 0 26%,${d} 26% 46%,${c} 46%)`, kol: `linear-gradient(90deg,${d} 0 16%,${c} 16% 84%,${d} 84%)`, duz: c }[f[4]]; b.append(i, el('span', '', ad)); b.setAttribute('aria-pressed', String((o.forma || '') === k)); b.onclick = () => { S_.teklif(); yolla({ t: 'ayar', k: 'forma', v: k }); }; F.append(b); });
  const T = grup('Oyun planın (maçta da değiştirebilirsin)', 'mapl'); TAK_L.forEach(t => { const b = planKart(t); b.setAttribute('aria-pressed', String((o.tk || 'dengeli') === t)); T.append(b); });
  const D = grup('Dizilişin', 'mad'); Object.keys(DIZILIS).forEach(k => { const b = dizKart(k, 'db'); b.setAttribute('aria-pressed', String((o.dz || 'denge') === k)); D.append(b); });
  const K = el('button', 'komik'); K.type = 'button'; K.append(el('i', '', '🤪'), el('b', '', 'Komik anlar'), el('small', '', 'Kaleci topu kaçırır, kendi kalesine goller, kayıp düşenler'), el('span', 'anahtar')); K.setAttribute('aria-pressed', String(!!s.komik)); K.disabled = !host(); K.onclick = () => { S_.teklif(); yolla({ t: 'ayar', k: 'komik', v: s.komik ? '0' : '1' }); }; P_.append(K);
  return P_;
}
(function () {
  const c = document.createElement('style'); c.textContent = `
.mayar{display:grid;gap:12px;width:min(680px,100%);margin:0 auto;background:var(--k1);border-radius:24px;padding:14px}.mag h3{margin:0 0 7px;font-size:14px;color:var(--soft);text-align:center}
.maf{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:6px}.fb{border:3px solid transparent;border-radius:16px;background:var(--k2);color:var(--ink);font:inherit;font-weight:800;font-size:11px;padding:7px 3px 5px;display:grid;justify-items:center;gap:4px;cursor:pointer;line-height:1.1}
.fb i{width:34px;height:36px;display:block;clip-path:polygon(28% 0,40% 8%,60% 8%,72% 0,100% 18%,88% 38%,78% 32%,78% 100%,22% 100%,22% 32%,12% 38%,0 18%)}.fb[aria-pressed=true]{border-color:var(--sari)}
.mad{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.db{border:3px solid transparent;border-radius:16px;background:var(--k2);color:var(--ink);font:inherit;padding:7px 2px;display:grid;gap:2px;cursor:pointer}.db b{font-family:var(--m-fb);font-size:17px}.db small{font-size:11px;color:var(--soft);font-weight:800}.db[aria-pressed=true]{border-color:var(--sari)}
.komik{display:grid;grid-template-columns:auto 1fr auto;column-gap:10px;align-items:center;text-align:left;border:3px solid transparent;border-radius:18px;background:var(--k2);color:var(--ink);font:inherit;padding:9px 12px;cursor:pointer}.komik i{grid-row:span 2;font-style:normal;font-size:28px}.komik b{font-size:14.5px}.komik small{grid-column:2;font-size:11.5px;color:var(--soft);line-height:1.25}
.komik .anahtar{grid-column:3;grid-row:1/3;width:46px;height:26px;border-radius:99px;background:rgba(255,255,255,.2);position:relative}.komik .anahtar::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .2s}.komik[aria-pressed=true] .anahtar{background:#2fbf7a}.komik[aria-pressed=true] .anahtar::after{left:23px}.komik:disabled{cursor:default;opacity:.8}`;
  document.head.append(c);
})();

/* ---------- yalnız maç denemesi: kadro.html?mac=1 ---------- */
function macDene(n, format) {
  solo = true; benId = 'ben'; cfg.format = format; const oy = [{ id: 'ben', ad: adim() === 'Oyuncu' ? 'Sen' : adim(), para: 60, kad: [], bot: false }], bn = kar([...BOTLAR]); for (let i = 1; i < n; i++) oy.push({ id: 'bot' + i, ad: bn[i - 1], para: rnd(90), kad: [], bot: true });
  const al_ = new Set(); oy.forEach(o => { for (const m in ADET) for (let i = 0; i < ADET[m]; i++) { const alt = Math.random() < .5 ? 84 : 74, L = OYUNCULAR.map((p, x) => x).filter(x => P(x)[3] === m && !al_.has(x) && !alty(P(x)) && P(x)[6] >= alt), x = (L.length ? L : OYUNCULAR.map((p, y) => y).filter(y => P(y)[3] === m && !al_.has(y)))[rnd(L.length || 1)]; al_.add(x); o.kad.push({ p: x, f: 40 }); } });
  H = { sira: [], ic: {}, bitis: 0, bot: {}, piyasa: 1, satis: 0, deneme: true, acik: { faz: 'mac', mod: 'acik', ligYok: false, piyasa: 1, oy, no: 0, top: 0, lot: null, haber: '', alt: [], duyuru: [], iste: {}, verdi: [], kira: [], hazir: [] } };
  macKartlari(() => { const A = H.acik; A.faz = 'kadro'; A.hazir = A.oy.filter(o => o.bot).map(o => o.id); gec(60000, macGunu); });   // gerçek oyundaki gibi: maç kartı, sonra kadrolar
}
function denemeEkrani() {
  let E = $('eDene'); if (!E) { E = el('div'); E.id = 'eDene'; document.body.append(E); }
  E.hidden = false; E.textContent = ''; const d = el('div', 'dnk'); d.append(el('h2', '', 'Maç denemesi'), el('p', '', 'Kadrolar rastgele kurulur. Maç kartını seçip sahaya çıkarsın.')); let f = 'kupa', n = 4;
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
.mgbas{position:fixed;inset:52px 0 0;z-index:30;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 10px 40px;background:#0b1d21;color:#fff}.mgbas[hidden]{display:none}.mgbas>*{width:100%;max-width:520px;flex:none;text-align:center}.mgbas .mgbasb{width:auto}
.onbas{margin:4px 0 0;font-weight:800;font-size:13px;opacity:.8}.onbar{display:flex;gap:3px}.onbar div{background:var(--r);color:#10242a;border-radius:10px;padding:5px 4px;min-width:64px;flex-basis:0}.onbar b{display:block;font-size:24px;line-height:1.1}.onbar small{display:block;font-weight:800;font-size:11px;white-space:nowrap;overflow:hidden}
.onik{display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:left}.onk{border-top:4px solid var(--r);background:rgba(255,255,255,.06);border-radius:12px;padding:6px 8px;min-width:0}.onk h4,.onnot h4{margin:0;font-size:14px}.onk em{display:block;font-style:normal;font-size:11px;opacity:.75;margin-bottom:4px}.onk p{display:flex;align-items:center;gap:4px;margin:2px 0;font-size:13px}.ilk .onk p{animation:ongel .35s backwards}.onk p span{flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.onk p i{font-style:normal;font-weight:800;font-size:11px;border-radius:99px;padding:0 5px;color:#10242a}.onk i.art{background:#6fe3a5}.onk i.eks{background:#ff8b8b}@keyframes ongel{from{opacity:0;transform:translateX(-14px)}}
.onnot{text-align:left;border-left:4px solid var(--r);background:rgba(255,255,255,.06);border-radius:10px;padding:6px 10px}.onnot p{margin:3px 0;font-size:12.5px}.onnot p b{display:block}.onnot .iyi b{color:#6fe3a5}.onnot .kotu b{color:#ff9c9c}.onnot p span{opacity:.8;font-size:11.5px}
.mgbasb{font-size:20px;min-height:58px;padding:0 34px;width:auto;box-shadow:0 10px 26px rgba(0,0,0,.4)}.mgbas small{background:rgba(6,22,24,.82);color:#fff;border-radius:99px;padding:6px 14px;font-weight:800;text-align:center}
.mgsahne.yok{height:150px;background:repeating-linear-gradient(90deg,#1b7045 0 40px,#17633c 40px 80px)}
.mgdeg:empty{display:none}.mgdeg{width:100%;margin-bottom:6px}.degb{width:100%;background:#d63a2f;color:#fff;animation:degb .9s ease-in-out infinite alternate;font-size:15px;line-height:1.2;padding:8px 14px}@keyframes degb{to{filter:brightness(1.2)}}
.mgson{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);max-width:92%;background:rgba(6,22,24,.8);color:#fff;border-radius:99px;padding:6px 16px;font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mgson:empty{display:none}
.mgsahne:has(.mgyazi div) .mgtkp{opacity:0}.mgyazi{position:absolute;inset:0;display:flex;justify-content:center;pointer-events:none;z-index:2}
.mgyazi div{align-self:flex-start;margin-top:14px;text-align:center;border-radius:22px;padding:10px 24px;background:rgba(6,22,24,.84);color:#fff;animation:hkm .45s cubic-bezier(.2,1.7,.4,1) backwards;max-width:92%}
.mgyazi b{display:block;font-family:var(--m-fb);font-size:clamp(20px,5.4vw,34px);line-height:1.05}.mgyazi small{font-weight:800;font-size:15px}
@keyframes kesg{0%{transform:translateX(-115%) skewX(-14deg)}42%,58%{transform:translateX(0) skewX(-14deg)}100%{transform:translateX(115%) skewX(-14deg)}}
.mgkes{position:absolute;inset:0 -14%;z-index:4;pointer-events:none;background:linear-gradient(90deg,transparent,#123c36 8%,#1fb6a6 50%,#123c36 92%,transparent);display:grid;place-items:center;animation:kesg .6s cubic-bezier(.6,.1,.4,.9) both}.mgkes[hidden]{display:none}.mgkes b{transform:skewX(14deg);font-family:var(--m-fb);font-size:40px;color:#fff}
.mgtkr{position:absolute;right:12px;bottom:12px;z-index:3;background:#d8202c;color:#fff;font-weight:800;font-size:13px;border-radius:8px;padding:4px 10px;letter-spacing:.06em;animation:yrg 1s steps(2) infinite}.mgtkr[hidden]{display:none}
.mgmom{grid-column:1/-1;display:flex;height:6px;border-radius:6px;overflow:hidden;background:var(--b);margin-top:4px}.mgmom i:first-child{background:var(--a);width:50%;transition:width .9s cubic-bezier(.3,1.2,.5,1);border-right:3px solid #fff}.mgmom i:last-child{display:none}.mgmom.kor{box-shadow:0 0 12px rgba(255,212,63,.75)}
.mgyazi .kurt{align-self:center;background:linear-gradient(100deg,#0c6fa8,#5ad1ff);color:#04222f}.mgyazi .kurt b{font-size:clamp(26px,8vw,46px)}
.mgyazi .tur{align-self:center;margin:0}.mgyazi .gol{background:var(--gr);color:#10242a}.mgyazi .gol b{font-size:clamp(34px,10vw,64px)}.mgyazi .gol.iko{box-shadow:0 0 0 5px #ffd43f}.mgyazi .var{background:#c9302c}
.mgalt{display:grid;gap:7px}.mgtk0{margin:0;text-align:center;font-weight:800;font-size:13.5px;color:var(--soft)}
.mgtk{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.tkb{border:3px solid transparent;border-radius:18px;background:var(--k1);color:var(--ink);font:inherit;padding:8px 3px;min-height:66px;display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer}
.tkb i{font-style:normal;font-size:22px;line-height:1}.tkb b{font-size:12.5px;line-height:1.05}.tkb small{display:none;color:var(--soft);font-size:12px;line-height:1.2}
.tkb[aria-pressed=true]{background:var(--sari);color:#3a2c00}.tkb[aria-pressed=true] small{color:#5c4700}
.mghiz{position:absolute;left:10px;top:10px;z-index:3;border:0;border-radius:99px;background:rgba(6,22,24,.72);color:#fff;font:inherit;font-weight:800;font-size:13px;min-height:44px;min-width:48px;cursor:pointer}.mghiz[hidden]{display:none}
.mgdz{display:grid;grid-template-columns:auto repeat(4,minmax(0,1fr));gap:6px;align-items:center}.mgdz span{font-weight:800;font-size:12.5px;color:var(--soft);padding-right:2px}
.dzb{border:0;border-radius:99px;background:var(--k1);color:var(--ink);font:inherit;font-weight:800;font-size:13px;min-height:40px;cursor:pointer;font-variant-numeric:tabular-nums}.dzb[aria-pressed=true]{background:var(--nane);color:#06231d}
.mgyazi .tur.bit{align-self:flex-start;margin-top:10px;padding:7px 18px}.mgyazi .tur.mb small{display:block}.mgyazi .tur.mb small+small{font-size:13px;opacity:.88;margin-top:2px}
.mapl{display:grid;grid-template-columns:repeat(auto-fit,minmax(112px,1fr));gap:8px}
.mayar .tkb{background:var(--k2);min-height:0;padding:10px 6px}.mayar .tkb[aria-pressed=true]{background:var(--sari)}
.tkb{gap:4px}.tkb i{font-size:26px}.tkb b{font-size:14.5px}.tkb small{display:block;font-size:11.5px;font-weight:700;text-align:center}
.tkc{display:grid;gap:3px;width:100%;max-width:130px;margin-top:2px}.tkc span{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:10.5px;font-weight:800}.tkc em{font-style:normal;opacity:.85}
.tkc u{text-decoration:none;width:34px;height:7px;border-radius:9px;background:linear-gradient(90deg,#4cd69a var(--v),rgba(128,140,150,.35) var(--v))}.tkc .yor u{background:linear-gradient(90deg,#ff7a5c var(--v),rgba(128,140,150,.35) var(--v))}
.tkc u.n0{--v:0%}.tkc u.n1{--v:33%}.tkc u.n2{--v:66%}.tkc u.n3{--v:100%}
.dzs{display:block;position:relative;width:54px;height:66px;margin:0 auto;border-radius:8px;background:#2f8f5b;box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}.dzs s{position:absolute;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#fff}
.db .dzs{margin-bottom:3px}.dzb{display:grid;justify-items:center;gap:2px;border-radius:14px;padding:5px 2px}.dzb .dzs{width:38px;height:46px}.dzb .dzs s{width:6px;height:6px;margin:-3px 0 0 -3px}
.mg.gergin .mgsahne::after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:24px;box-shadow:inset 0 0 60px 14px rgba(230,40,30,.75);animation:kalp .76s ease-in-out infinite}@keyframes kalp{0%,100%{opacity:.25}18%{opacity:1}34%{opacity:.4}48%{opacity:.85}}.mg.gergin .mgsk small{color:#ff7d6e}
.varoda{position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:5;width:min(340px,92%);display:grid;gap:6px;justify-items:center;padding:10px 12px;border-radius:18px;background:linear-gradient(#0c1b2a,#132f45);border:2px solid #5ad1ff;color:#dff6ff;box-shadow:0 0 30px rgba(90,209,255,.45);animation:hkm .35s ease backwards}.varoda strong{font-size:13px;letter-spacing:.2em}.varoda small{font-weight:800;font-size:12.5px;text-align:center}
.vmon{display:flex;gap:6px;width:100%}.vmon i{position:relative;flex:1;height:52px;border-radius:7px;border:2px solid #8fdcff;background:repeating-linear-gradient(90deg,#1b7045 0 10px,#17633c 10px 20px);overflow:hidden}.vmon i b{position:absolute;top:0;bottom:0;width:2px;background:#ff4d3d;left:30%;animation:vcz 1.1s ease-in-out infinite alternate}.vmon .v2 b{animation-delay:.3s}.vmon .v3 b{animation-delay:.6s}@keyframes vcz{to{left:72%}}
.vkisi{display:flex;gap:30px;margin-top:-18px;position:relative}.vkisi span{width:26px;height:30px;border-radius:13px 13px 5px 5px;background:#ffd566;box-shadow:0 13px 0 4px #0a141d;border-top:6px solid #2a2320}
.mgen{height:9px;border-radius:9px;background:var(--k2);overflow:hidden}.mgen i{display:block;height:100%;background:var(--nane);border-radius:9px;transition:width .8s}.mgen.az i{background:var(--sef)}
.mgbilgi{display:grid;gap:8px}.mgol{list-style:none;margin:0;padding:0;font-weight:800;font-size:14px;display:grid;gap:3px}.mgol .sag{text-align:right}
.mggec p{margin:0;font-weight:800;font-size:13.5px;color:var(--soft);text-align:center}
.mgpen{display:grid;gap:4px;justify-content:center}.mgpen p{margin:0;font-weight:800;display:flex;gap:6px;align-items:center;justify-content:flex-end}.mgpen i{width:18px;height:18px;border-radius:50%;background:var(--k2)}.mgpen i.v{background:#2fbf7a}.mgpen i.k{background:#d9432f}
#eDene{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:20px;background:var(--m-bg,#b4dcf0);color:var(--m-ink,#0f3048)}#eDene[hidden]{display:none}
.dnk{width:min(420px,100%);display:grid;gap:14px;text-align:center}.dnk h2{font-family:var(--m-fs);font-size:38px;line-height:1.05;margin:0}.dnk p{margin:0}.dng{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px}
.dng .b{background:var(--m-card,#fff);color:inherit;border:3px solid var(--m-edge,#cfe6f3)}.dng .b[aria-pressed=true]{border-color:#1fb6a6;background:#d8f6ee;color:#0f3048}
.mgkam{position:absolute;right:10px;top:10px;z-index:3;border:0;border-radius:99px;background:rgba(6,22,24,.72);color:#fff;font:inherit;font-weight:800;font-size:13px;min-height:44px;padding:0 14px;cursor:pointer}
.mgkam span{margin-left:6px}@media(max-width:899px){.mgkam{width:44px;padding:0;border-radius:50%}.mgkam span{display:none}}
.mgyazi .kisa b{font-size:clamp(18px,4.6vw,27px)}.mgyazi small+small{display:block;font-size:13px;opacity:.85}
.mgkarar{position:absolute;inset:auto 0 0;z-index:4;display:grid;justify-items:center;gap:9px;padding:26px 12px 14px;background:linear-gradient(transparent,rgba(6,22,24,.88) 34%);color:#fff;text-align:center}.mgkarar[hidden]{display:none}
.krb{font-family:var(--m-fb);font-size:clamp(17px,4.4vw,22px);line-height:1.1}
.krk{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;width:min(360px,94%);padding:5px 5px 0;border:5px solid #fff;border-bottom:0;border-radius:8px 8px 0 0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.22) 0 1px,transparent 1px 9px),repeating-linear-gradient(90deg,rgba(255,255,255,.22) 0 1px,transparent 1px 9px)}
.krk button{min-height:52px;border:2px dashed rgba(255,255,255,.65);border-radius:9px;background:rgba(255,212,63,.12);color:#fff;font:inherit;font-weight:800;font-size:14px;cursor:pointer}.krk button::before{content:"";display:block;width:20px;height:20px;margin:auto;border-radius:50%;border:3px solid #fff;opacity:.8}.krk.kal{border:0;background:none}.krk.kal button{border-style:solid;min-height:58px}.krk.kal button::before{display:none}
@media(hover:hover){.krk button:not(:disabled):hover{background:rgba(255,212,63,.5)}}.krk button.sec4{background:#ffd43f;color:#3a2c00;border-color:#ffd43f}.krk button:disabled:not(.sec4){opacity:.4}
.krs{width:min(360px,94%);height:7px;border-radius:9px;background:rgba(255,255,255,.25);overflow:hidden}.krs i{display:block;height:100%;background:#ffd43f;transform-origin:0 50%;animation:krs linear forwards}@keyframes krs{to{transform:scaleX(0)}}
@media(min-width:900px){.mgsahne{height:clamp(300px,58dvh,680px)}.tkb small{display:block}.tkb b{font-size:15px}}
.mgyazi .gol.ufak b{font-size:24px}@media(max-height:520px){.krk button{min-height:42px}.mgkarar{padding:14px 10px 8px;gap:5px}}.mgyazi .gol.ufak{margin-top:8px;padding:6px 18px}
@media(max-height:520px) and (orientation:landscape){.ic:has(.mg){padding:6px 10px;max-width:none}.mg{display:grid;grid-template-columns:auto minmax(0,1fr) 168px;gap:6px 8px;grid-template-rows:auto 1fr}
.mgust{grid-column:1;max-width:44vw}.mgsk{grid-column:2/4;padding:3px 14px;grid-template-columns:1fr auto auto 1fr}.mgsk b{font-size:24px}.mgsk small{grid-column:3;grid-row:1}.mgsk .tb{grid-column:4}.mgsahne{grid-column:1/3;height:calc(100dvh - 66px);border-radius:18px}
.mg:has(.mgalt[hidden]) .mgsahne{grid-column:1/-1}.mgalt{grid-column:3;grid-row:2;align-content:start;gap:5px}.mgtk{grid-template-columns:1fr}.tkb{flex-direction:row;min-height:44px;padding:4px 10px;gap:8px;border-radius:13px}.tkb small,.tkc{display:none}.mgtk0{font-size:12px;line-height:1.2}.mgbilgi{grid-column:1/4}.mgyazi .gol b{font-size:38px}}
@media(prefers-reduced-motion:reduce){.mgyazi div{animation:none}}`;
  document.head.append(c);
})();

/* Maç günü ayarları. Tüm kararlar kurucuda doğrulanır. */
function macEkAyar(o,a) {
  const A=H.acik, m=A.macs[a.i];
  if(!m||m.bitti||m.pen||a.no!==A.sira)return;
  const t=[m.a,m.b].indexOf(o.id);
  if(a.k==='saha'||a.k==='forvet')return Kucuk.ayar(o,a,m,t);
  if(a.k==='tahmin'){
    if(t!==-1||A.ft!=='bas'||![0,1,-1].includes(a.v)||a.v===-1&&A.format!=='lig')return;
    (m.tahmin ||= {})[o.id]=a.v;
  } else if(a.k==='ince'&&t>=0&&Array.isArray(a.v)&&a.v.length===3&&a.v.every(v=>[-2,-1,0,1,2].includes(v)))o.ince=a.v;
  else if(a.k==='kulube'&&t>=0&&A.ft==='oyna'&&!m.dg?.[t]){
    m.menu ||= [0,0];m.menu[t]=a.v?Date.now()+12000:0;
  } else return;
  yayin();
}
function macKomut(k,v){yolla({t:'ayar',k,v,no:mv.sira,i:mv.sec});}
function macHiz(m,h){
  if(m.menu?.some(x=>x>Date.now()))return .5;   // değişiklik menüsü açıkken biraz yavaş
  return h;   // yorgunluk önerisi maçı yavaşlatmaz
}
function macOner(m,c,s){
  if(!c.kon||m.bitti||m.pen||c.dur)return;
  m.oneri ||= [null,null];
  for(let t=0;t<2;t++){
    if(!s.insan[t]||m.dg?.[t]||m.oneri[t]?.son>Date.now())continue;
    const i=c.kon.findIndex((v,i)=>Math.floor(i/7)===t&&i%7&&v<YORGUN&&!s.mot.P[i].out&&!s.soruldu?.[i]);
    if(i<0)continue;
    (s.soruldu ||= {})[i]=true;m.oneri[t]={sl:i%7,son:Date.now()+5000};
  }
}
function macEkPanel(s,m,t){
  const alt=mv.q('.mgalt'),once=mv.q('.ince');
  if(t<0||m.bitti||m.pen){once?.remove();return}
  const o=ben(),key=[s.sira,mv.sec,t,m.dg?.[t],o.yedek?.p].join('/');
  if(once?.dataset.key===key)return;
  once?.remove();const d=el('details','ince');d.dataset.key=key;d.append(el('summary','','Taktik ayrıntıları'));
  const v=(o.ince||[0,0,0]).slice();
  ['Hücum','Savunma','Tempo'].forEach((ad,i)=>{
    const l=el('label','',ad),slider=el('input'),n=el('output','',v[i]);slider.type='range';slider.min=-2;slider.max=2;slider.value=v[i];
    slider.oninput=()=>n.textContent=v[i]=Number(slider.value);slider.onchange=()=>macKomut('ince',v.slice());
    l.append(slider,n);d.append(l);
  });
  d.append(el('small','','Yüksek tempo ve baskı daha çok enerji harcar.'));alt.append(d);
}
function macKulube(D,m,t,sl){
  const y=ben().yedek,uygun=y&&!m.mk[t].some(k=>k[0]===y.p);
  const kutu=el('details','kulube'),ad=kitle(P(m.mk[t][sl][0])[0]);
  kutu.append(el('summary','',ad+' yoruldu · Değiştir'));
  const p=el('b','yedek',uygun?kitle(P(y.p)[0])+' · '+P(y.p)[3]:'Altyapıdan oyuncu');p.draggable=true;
  p.ondragstart=e=>e.dataTransfer.setData('text/plain','yedek');
  kutu.append(p,el('small','','Sürükle veya oyuncuyu seç'));
  m.mk[t].forEach(([id],i)=>{
    const olur=uygun&&y.yer.includes(YUVA[i]),asil=olur&&P(y.p)[3]===YUVA[i];
    const b=el('button',asil?'asil':olur?'uygun':'alty',YUVA[i]+' · '+kitle(P(id)[0])+(olur?(asil?' · tam':' · uygun'):' · altyapı'));
    b.type='button';b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();if(e.dataTransfer.getData('text/plain')==='yedek')b.click()};
    b.onclick=()=>{kutu.open=false; yolla({t:'degis',s:i})};kutu.append(b);
  });
  kutu.ontoggle=()=>{if(kutu.isConnected)macKomut('kulube',kutu.open)};D.append(kutu);
}
function canliLig(s,Q,skor){
  const puan=Object.fromEntries(Object.entries(s.puan).map(([id,q])=>[id,{...q}]));
  for(const [i,m] of s.macs.entries()){
    if(m.bitti)continue;
    const [x,y]=mv.sec===i?skor:m.g;
    for(const [id,a,b] of [[m.a,x,y],[m.b,y,x]]){const q=puan[id];q.o++;q.a+=a;q.y+=b;q.p+=a>b?3:a===b?1:0}
  }
  const t=el('table','canli'),h=el('tr'),ilk=ligSira(s);['Canlı lig','O','Gol','Puan'].forEach(a=>h.append(el('th','',a)));t.append(h);
  ligSira({...s,puan}).forEach((o,i)=>{
    const q=puan[o.id],delta=ilk.findIndex(x=>x.id===o.id)-i,row=el('tr',!i?'lider':o.id===benId?'ben':'');
    const isim=el('td','',(!i?'♛ ':i+1+'. ')+o.ad);if(delta)isim.append(el('span',delta>0?'arti':'eksi',delta>0?' ▲'+delta:' ▼'+(-delta)));
    row.append(isim);[q.o,q.a+'–'+q.y,q.p].forEach(x=>row.append(el('td','',x)));t.append(row);
  });Q.append(t);
}
function macOdul(A,m){
  const w=kazT(m);
  for(const [id,v] of Object.entries(m.tahmin||{})) {
    const o=oyuncu(id);if(o&&v===w)o.tahminP=(o.tahminP||0)+(w===-1?15:m.on[w].y<45?20:10);
  }
  for(const [dk,t,id,tur,asist] of m.ol){
    if(tur!==''&&tur!=='kk')continue;
    const say=A.golSay ||= {};say[id]=(say[id]||0)+1;
    const deger=(asist!=null?2:0)+(parseInt(dk)>=80?2:0)+(m.enIyi?.[id]||0);
    if(!A.haftaGol||A.haftaGol.tur!==A.turNo||deger>A.haftaGol.deger)A.haftaGol={id,dk,deger,tur:A.turNo};
  }
}
function macBaslik(s,Q){
  const id=Object.keys(s.golSay||{}).sort((a,b)=>s.golSay[b]-s.golSay[a])[0];
  if(id!=null)Q.append(el('p','mgodul','Gol kralı · '+P(+id)[0]+'  '+s.golSay[id]));
  if(s.format==='lig'&&s.haftaGol)Q.append(el('p','mgodul','Haftanın golü · '+P(s.haftaGol.id)[0]+'  '+s.haftaGol.dk+'′'));
  const puan=s.oy.filter(o=>o.tahminP).map(o=>o.ad+' +'+o.tahminP);
  if(puan.length)Q.append(el('p','mgodul','Tahmin · '+puan.join('  ')));
}
function macSelfi(m,e,f){
  if(e.iptal||e.kk===2||e.inc||!f)return;
  const alan=mv.q('.mgsahne'),foto=el('div','selfi');
  const o=S().oy.find(x=>x.id===(e.y?m.b:m.a));
  if(o?.hy&&mas&&e.dk%2){const kafa=mas.koy('gol-'+o.id,o.hy);kafa.style.cssText='position:absolute;width:32%;height:42%;bottom:0;right:0;transform:rotate(-15deg)';foto.append(kafa)}
  foto.append(el('span','',f.o.p[0]+'  ·  '+e.dk+'′'));
  alan.querySelector('.selfi')?.remove();alan.append(foto);setTimeout(()=>foto.remove(),3600);
}
(function(){
 const st=el('style');st.textContent=`
.ince,.kulube{padding:8px 10px;border-radius:12px;background:#123936;color:#f9f4df;font:700 13px/1.4 Nunito,sans-serif}
.ince summary,.kulube summary{cursor:pointer}.ince label{display:grid;grid-template-columns:66px 1fr 20px;gap:4px;margin:8px 0}.ince input{accent-color:#ffce65;min-width:0;width:100%}.kulube summary,.mgodul,.canli .lider{color:#ffd46b}
.kulube button,.yedek{display:block;border:0;border-left:4px solid;margin:4px 0;background:#ffffff10;padding:5px 9px;border-radius:6px;width:100%;color:#fff;text-align:left;cursor:pointer;font:inherit}.yedek{cursor:grab;background:#ffe5a4;color:#382e22}.kulube .asil{border-color:#7ce7a6}.kulube .uygun{border-color:#ffe070}.kulube .alty{border-color:#ef8262}
.canli .arti{color:#79e3ac}.canli .eksi{color:#ff907e}.mgodul{margin:0;font-weight:800;font-size:13px}.tahmin{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.tahmin button{font-size:13px}
.selfi{pointer-events:none;position:absolute;inset:5% 27%;border:5px solid #182522;box-shadow:0 0 0 1px #fdf3d5ad,0 0 0 600px #05161559;border-radius:30px;z-index:5;animation:poz 1.6s 1.4s both}
.selfi:before{content:'';display:block;width:25%;height:12px;background:#182522;margin:auto;border-radius:0 0 14px 14px}.selfi span{position:absolute;bottom:8%;left:50%;transform:translateX(-50%);white-space:nowrap;background:#122d2cde;color:#fff5d7;border-radius:16px;padding:6px 15px;font-weight:bold}
@keyframes poz{0%,100%{opacity:0;transform:scale(1.12)}20%,80%{opacity:1;transform:none}67%{background:transparent}70%{background:#ffffffc2}78%{background:transparent}}
`;document.head.append(st);
})();
