/* Transfer Gecesi maç günü: kupa ya da mini lig, taktikler, kararlar ve cezalar.
   Maçı oyunu kuranın cihazındaki motor (kadro-motor.js) oynar, parça parça bant olarak herkese yollar. Çizim kadro-saha.js içinde. */
/* oyun planı: simge, ad, ne yaptığı, [hücum, savunma, yorulma] 0-3 */
const TAKTIK = {
  hucum:   ['⚔️', 'Tam Saldırı', 'Bütün takım rakip kaleye yüklenir', [3, 1, 2], 'Daha çok şut atar, gol ararsın', 'Defansın boş kalır, kolay gol yersin', 'Hücum'],
  kanat:   ['🪽', 'Kanat Atağı', 'Topu kenardan götürüp ortalarsın', [3, 2, 2], 'Kafayla gol şansın artar', 'Orta saha boşalır, top kaptırırsın', 'Hücum'],
  kontra:  ['⚡', 'Kontra', 'Geride bekler, topu kapınca hızla koşarsın', [2, 2, 1], 'Rakibi hazırlıksız yakalarsın', 'Top çoğu zaman rakipte olur', 'Hücum'],
  dengeli: ['🎯', 'Orta Saha Hakimi', 'Bir forvet geriye gelip orta sahaya yardım eder', [2, 2, 1], 'Top daha çok sende kalır', 'İleride az adam olur, az gol atarsın', 'Dengeli'],
  pres:    ['🔥', 'Pres', 'Rakip topu alır almaz üstüne koşarsın', [2, 2, 3], 'Topu rakip kaleye yakın kaparsın', 'Topçuların çabuk yorulur', 'Dengeli'],
  otobus:  ['🚌', 'Otobüsü Çek', 'Herkes geride durup kaleyi kapatır', [1, 3, 0], 'Gol yemen çok zorlaşır', 'Gol atman da zorlaşır', 'Savunma']
};
function planKart(t) {
  const b = el('button', 'tkb'), T_ = TAKTIK[t]; b.type = 'button'; b.dataset.t = t; b.dataset.g = T_[6];
  const u = el('span', 'tku'); u.append(el('b', '', T_[0] + ' ' + T_[1]), el('em', '', T_[6]));
  const sh = el('span', 'tksaha'); MOTOR.DIZ[t].h.forEach((q, i) => { const n = el('s', i ? '' : 'kl'); n.style.left = 7 + (q[0] + 34) * 1.66 + '%'; n.style.top = 50 + q[1] * 2.35 + '%'; sh.append(n); });
  const kutu = (c, im, m) => { const x = el('span', c); x.append(el('i', '', im), el('span', '', m)); return x; };
  b.append(u, sh, el('small', '', T_[2]), kutu('tkar', '+', T_[4]), kutu('tkek', '−', T_[5])); b.onclick = () => { S_.teklif(); yolla({ t: 'taktik', v: t }); }; return b;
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
const tarzi = p => window.kartAna ? kartAna(p) : TARZ[p[0]] || '';
/* huy: maçta davranışı değiştirir. Bilinen adlar sabit, gerisi ada göre dağılır */
const HUY_AD = { agresif: ['🔥', 'Faul yapar'], sakin: ['🧊', 'Sakin'], lider: ['📣', 'Lider'], hirsli: ['💢', 'Pes etmez'], bencil: ['🙋', 'Topu vermez'] };
const HUY_SABIT = {}; Object.entries({ agresif: 'Ricardo Quaresma,Sergio Ramos,Antonio Rüdiger,Cristian Romero,Lucas Torreira,Gabriel Magalhães,Davinson Sánchez,Zlatan Ibrahimović,Diego Maradona', sakin: 'Sergio Busquets,Andrés Iniesta,Paolo Maldini,Virgil van Dijk,Franz Beckenbauer,Rodri,Pedri', lider: 'Carles Puyol,Franco Baresi,Fabio Cannavaro,Johan Cruyff,Lefter Küçükandonyadis,Bülent Korkmaz', hirsli: 'Cristiano Ronaldo,Jude Bellingham,Federico Valverde,Barış Alper Yılmaz,Lautaro Martínez', bencil: 'Neymar,Kylian Mbappé,Mohamed Salah' }).forEach(([h, L]) => L.split(',').forEach(a => { HUY_SABIT[a] = h; }));
const karakter = p => HUY_SABIT[p[0]] || '';
/* kartta okunur özellik: en belirgin iki oyun tarzı ve huy */
function ozEl(p) {
  const h = HUY_AD[karakter(p)], L = (window.tarzlar ? tarzlar(p) : []).filter(t => !t.kotu && t.seviye !== 'kotu').slice(0, h ? 2 : 3).map(t => [t.simge, t.ad, t.ne, t.altin ? 'altin' : '']); if (h) L.push([h[0], h[1], '', 'huy']);
  const d = el('span', 'ozl'); L.forEach(([s, ad, ne, c]) => { const x = el('span', c, s + ' ' + ad); if (ne) x.title = ne; d.append(x); }); return d;
}
/* açık artırma kartında büyük oyun tarzı rozetleri: simge, altında ad; üstüne gelince ya da dokununca ne işe yaradığı */
const HUY_NE = { agresif: 'Sert dalar: çok top kapar ama faul ve kart yer', sakin: 'Az faul yapar, kart görmez', lider: 'Sahadayken takım arkadaşları güçlenir', hirsli: 'Takım gerideyken daha güçlü oynar', bencil: 'Pas vermek yerine daha çok şut çeker' };
function ozBuyuk(p) {
  const k = karakter(p), L = (window.tarzlar ? tarzlar(p) : []).slice(0, k ? 2 : 3).map(t => [t.simge, t.ad, t.ne + (t.altin ? ' (altın: etkisi daha güçlü)' : ''), t.altin ? 'altin' : t.kotu || t.seviye === 'kotu' ? 'kotu' : '']); if (k) L.push([HUY_AD[k][0], HUY_AD[k][1], HUY_NE[k], 'huy']);
  const d = el('span', 'ozb'); L.forEach(([s, ad, ne, c]) => { const x = el('span', c); x.tabIndex = 0; x.setAttribute('aria-label', ad + ': ' + ne); x.title = ne; x.append(el('i', '', s), el('b', '', ad), el('em', '', ne)); x.addEventListener('click', e => { e.stopPropagation(); x.focus(); }); d.append(x); }); return d;
}
document.head.append(Object.assign(document.createElement('style'), { textContent: `#gKart .yuz .ozb{gap:5px;padding:2px 0 0}#gKart .yuz .ozb>span{padding:3px 3px;border-radius:11px}#gKart .yuz .ozb i{font-size:clamp(17px,2.6vh,24px)}#gKart .yuz .ozb b{font-size:10.5px}#gKart .yuz:has(.ozb) p:not(.soz):nth-of-type(2){display:none}
.ozb{display:flex;justify-content:center;gap:8px;width:100%;padding:6px 4px 2px}.ozb>span{position:relative;flex:1 1 0;max-width:110px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 4px;border-radius:16px;background:#0d2a2eee;color:#fdf6e3;box-shadow:inset 0 0 0 2px #ffffff40,0 5px 0 #0005;cursor:help;outline:none;transition:transform .15s}.ozb>span:hover,.ozb>span:focus{transform:translateY(-4px);z-index:5}.ozb>span.altin{background:linear-gradient(#ffe58a,#f0ae2b);color:#3a2900;box-shadow:inset 0 0 0 2px #fff8,0 0 18px #ffce4f99,0 5px 0 #0005}.ozb>span.kotu{background:#5b2020ee}.ozb>span.huy{background:linear-gradient(#ff8a63,#c4432a);color:#fff}.ozb i{font-style:normal;font-size:clamp(24px,4.4vh,36px);line-height:1}.ozb b{font:900 12px/1.1 Nunito,sans-serif;text-align:center}.ozb em{position:absolute;left:50%;bottom:calc(100% + 8px);width:170px;transform:translateX(-50%);padding:8px 10px;border-radius:12px;background:#fdf6e3;color:#10242a;font:800 13px/1.3 Nunito,sans-serif;font-style:normal;text-align:center;box-shadow:0 8px 22px #0009;opacity:0;pointer-events:none;transition:opacity .15s}.ozb>span:hover em,.ozb>span:focus em{opacity:1}` }));
document.head.append(Object.assign(document.createElement('style'), { textContent: '.ozl{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;padding:2px 4px}.ozl span{font:900 12px/1.2 Nunito,sans-serif;padding:3px 8px;border-radius:99px;background:#0d2a2ee6;color:#fdf6e3;white-space:nowrap}.ozl span.altin{background:linear-gradient(#ffe58a,#f0ae2b);color:#3a2900}.ozl span.huy{background:#b8432b}' }));
/* maç sesleri: ayak-top, direk, tribünün ahı */
Object.assign(S_, {
  pas: () => { nota(148, .065, .15, 'sine'); gurultu(.046, .15, 760, .75); },
  vur: (sert = false) => {
    nota(sert ? 86 : 108, sert ? .16 : .11, sert ? .44 : .32, 'sine');
    gurultu(.065, sert ? .37 : .28, 490, .8);
    if (sert) gurultu(.12, .08, 1650, .65);
  },
  dok: () => nota(142, .033, .045, 'sine'),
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
/* her maçın kendine has bir olayı var; aynı turnuvada tekrar etmemeye çalışır */
const MAC_OLAY = [
  { ad: '🚀 Turbo gece', ne: 'herkes daha hızlı koşuyor', hv: { hiz: 1.14 } },
  { ad: '🟤 Çamur deryası', ne: 'top ağır, koşu zor', hv: { surt: 1.9, hiz: .9 } },
  { ad: '💧 Sırılsıklam çim', ne: 'top kayıyor, kaleciler zorlanıyor', hv: { surt: .5, tut: .7 } },
  { ad: '🧤 Kaleciler uykuda', ne: 'her şut tehlikeli', hv: { tut: .6 }, sut: 1.15 },
  { ad: '🎯 Şut gecesi', ne: 'herkes uzaktan deniyor', sut: 1.45 },
  { ad: '🟨 Sinirli hakem', ne: 'kart yağmuru', hk: { faul: 1.2, kart: 2.1 } },
  { ad: '😤 Sert maç', ne: 'hakem düdüğü unuttu', hk: { faul: .45, kart: .5 } },
  { ad: '⚖️ Penaltı avcısı hakem', ne: 'ceza sahasında dikkat', hk: { pen: 2.6, faul: 1.15 } },
  { ad: '🤪 Sakar gece', ne: 'kayanlar, elinden kaçıranlar', komik: true },
  { ad: '🏟️ Klasik akşam', ne: 'sürpriz yok, top konuşacak' }
];
const havaSec = () => { let z = Math.random() * 100; for (const k in HAVA) if ((z -= HAVA[k].p) < 0) return k; return 'gunes'; };
const HIZ_L = [1, 1.25, 1.5, 2];
const renkUzak = (a, b) => { const v = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = v(a), y = v(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
/* iki takımın sahadaki forması; renkler karışacaksa deplasman kendi menajer rengine ya da başka renge döner */
/* herkesin forması turnuva boyunca aynı kalır: sırayla dağıtılır, karışacak renk başka renge döner */
function tumFormalar(oy) {
  const yedek = [...TK_RENK, '#f4f6f8', '#1fb6a6', '#7a5be0', '#ff7fb0', '#202a3a', '#9be15d'], L = [];
  oy.forEach((o, i) => { const f = FORMALAR[o.forma]; let x = f ? { r: f[1], k: o.forma } : { r: TK_RENK[i % 8], k: '' };
    if (L.some(y => renkUzak(y.r, x.r) < 110)) x = { r: yedek.find(c => L.every(y => renkUzak(y.r, c) >= 110)) || yedek.find(c => L.every(y => y.r !== c)) || x.r, k: '' };
    L.push(x); });
  return L;
}
function macFormalari(ids, oy) { const L = tumFormalar(oy); return ids.map(id => ({ ...L[Math.max(0, oy.findIndex(o => o.id === id))] })); }
/* hocanın futbolcuya ve takıma etkisi */
function hocaGuc(h, p, sl) { if (!h) return 0; return h.e.reduce((t, x) => t + (x.m.g || 0) + (sl === 0 ? x.m.kl || 0 : sl < 3 ? x.m.df || 0 : sl > 4 ? x.m.fv || 0 : 0) + (x.m.uyum && p[5] === h.ulke ? x.m.uyum : 0), 0); }
function hocaMotor(h) { const r = { tarz: h ? h.tarz : '' }; (h ? h.e : []).forEach(x => { if (x.m.kond) r.kond = x.m.kond; if (x.m.sert) r.sert = x.m.sert; }); return r; }
/* maç öncesi döküm: kimin gücü neden değişti, kazanma ihtimali */
function onDokum(m) {
  const T = [m.a, m.b].map((id, t) => {
    const o = oyuncu(id) || {}, h = o.hoca, k2 = H.T[id].k2, N = [], L = m.mk[t].map((k, sl) => { const p = P(k[0]); return [k[0], p[6], Math.min(p[6] + TAVAN, p[6] + k[1] + (H.form[k[0]] || 0) * 2 + hocaGuc(h, p, sl))]; }), ad = l => l.map(q => kitle(P(q)[0])).join(', ');
    if (h) h.e.forEach(x => { const q = x.m, kim = q.g ? 'tüm takım' : q.kl ? ad([m.mk[t][0][0]]) : q.df ? ad(m.mk[t].slice(1, 3).map(k => k[0])) : q.fv ? ad(m.mk[t].slice(5).map(k => k[0])) : q.uyum ? ad(m.mk[t].filter(k => P(k[0])[5] === h.ulke).map(k => k[0])) || 'kadroda o ülkeden kimse yok' : 'tüm takım'; N.push([x.iyi ? 1 : 0, h.em + ' ' + x.t, kim]); });
    if (k2 === 'krampon') { const e = H.T[id].kad.find(k => k.ek), q = e && m.mk[t].find(k => k[0] === e.p); if (q) N.push([1, kAd('krampon') + ' +6', ad([q[0]])]); }
    if (['firtina', 'beton', 'bagcik', 'orkestra', 'roket'].includes(k2)) N.push([1, kAd(k2), KARTLAR[k2][2]]);
    if (k2 === 'kiralik') N.push([1, kAd('kiralik'), 'rakipten bir topçu maç günü sende']);
    if (H.T[id].h2 === 'hemseri') N.push([1, kAd('hemseri'), 'kimya güçlendi']);
    if (k2 === 'markaj') N.push([1, kAd('markaj'), 'rakibin en iyisi zayıfladı']);
    { const h2 = H.T[id].h2; if (h2 && h2 !== 'hemseri') N.push([1, kAd(h2), KARTLAR[h2][2]]); if (H.T[id].h1 === 'dayan') N.push([1, kAd('dayan'), 'enerji yavaş biter']); }
    if (k2 === 'son' && !H.kul[id]) N.push([1, kAd('son'), 'geride ya da beraberken bir atak daha']);
    if (k2 === 'takas') N.push([1, kAd('takas'), 'kadro kalıcı değişti']);
    const u = Math.round(kimya(H.T[id].kad) * .05 * 10) / 10, hm = hocaMotor(h), ort = L.reduce((z, q) => z + q[2], 0) / L.length, guc = ort + u + (k2 === 'son' && !H.kul[id] ? 1.5 : 0) + (k2 === 'markaj' || k2 === 'bagcik' ? 1.2 : 0) + (k2 === 'firtina' || k2 === 'beton' || k2 === 'orkestra' || k2 === 'roket' ? 1 : 0) + (H.T[id].h2 ? .7 : 0) + (hm.kond < 1 ? 1 : hm.kond > 1 ? -1.5 : 0);
    return { L, N, u, hoca: h ? h.em + ' ' + h.ad + ' · ' + h.tarzAd : '', guc, ort: Math.round(ort) };
  });
  const y = Math.min(95, Math.max(5, Math.round(100 / (1 + Math.pow(10, (T[1].guc - T[0].guc) / 15))))); T[0].y = y; T[1].y = 100 - y; [m.a, m.b].forEach((id, t) => { T[t].kimya = kimya((oyuncu(id) || { kad: [] }).kad); T[t].fark = Math.round((T[t].guc / T[1 - t].guc - 1) * 1000) / 10; T[t].gecen = (H.acik.sonMac || {})[id] || null; }); m.on = T;
}
/* oyuncunun maç ayarları: forma ve diziliş; oyunu kuran ayrıca komik anları açar */
function ayarIslem(o, a) {
  const A = H.acik, v = String(a.v); if (A.faz !== 'kadro' && A.faz !== 'mac') return;
  if (['ince','kulube','tahmin','saha','forvet','takv','kritik','yonet'].includes(a.k)) return macEkAyar(o,a);
  if (a.k === 'forma') { if (A.faz !== 'kadro' || (v && !FORMALAR[v])) return; o.forma = v; }
  else if (a.k === 'dz') { if (o.planli || !DIZILIS[v]) return; o.dz = v; }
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
/* ikinci maçtan itibaren her maçtan önce kadro ekranı: herkes hazır deyince ya da 60 saniyede devam */
function araKadro() {
  const A = H.acik; H.araNo = A.sira; clearTimeout(zaman);
  const devam = () => { H.kadroSonra = null; A.faz = 'mac'; macAc(); }; H.kadroSonra = devam;
  A.faz = 'kadro'; A.hazir = A.oy.filter(o => o.bot).map(o => o.id);
  A.duyuru = ['Sıradaki: ' + H.kuyruk[0].map(([a, b]) => oyAd(a) + ' - ' + oyAd(b)).join(', ')];
  gec(60000, devam);
}
/* sıradaki maçı (ligde haftanın bütün maçlarını) başlat */
function macAc() {
  const A = H.acik; macDur(); if (!H.kuyruk.length) return turSonu();
  if (A.sira && H.araNo !== A.sira) return araKadro();
  const es = H.kuyruk.shift(); A.sira++; A.fz++; A.siradaki = H.kuyruk.map(k => k[0]);
  A.macs = es.map(([a, b]) => { const ka = kadroCik(a), kb = kadroCik(b); return { a, b, ad: A.format === 'lig' ? '' : A.turAd, g: [0, 0], ol: [], en: [100, 100], pen: null, karar: null, bitti: false, mk: [ka.mk, kb.mk], not: ka.not.concat(kb.not) }; });
  A.ft = 'bas'; A.fs = 3000; A.hiz = A.hiz || 1; botTaktik();
  A.macs.forEach(m => {
    { const g = H.olayGecmis || (H.olayGecmis = []), L = MAC_OLAY.map((q, i) => i).filter(i => !g.includes(i)); m.olayNo = L[rnd(L.length)]; g.push(m.olayNo); if (g.length > 6) g.shift(); }
    m.hakem = rnd(HAKEMLER.length); m.hava = havaSec(); m.fm = macFormalari([m.a, m.b], A.oy);
    m.vh = (m.hakem + 1 + rnd(HAKEMLER.length - 1)) % HAKEMLER.length; m.sakat = []; m.st = {};
    m.uyum = [0,1].map(t => macUyumu(m,t));
    m.bag = m.uyum.map(q => q.bag);
  });
  H.ms = A.macs.map((m, i) => { const oyn = t => oyuncu(t ? m.b : m.a) || {}; const insan = {}; [m.a, m.b].forEach((id, t) => Object.defineProperty(insan, t, { get: () => { const o = oyuncu(id); return !!o && !o.bot && !o.gitti; } }));   /* canlı bakılır: kopup dönen oyuncu yine karar verebilsin */ const kart = (id, k) => H.T[id].k2 === k && !H.kul[id]; return { i, insan, mot: new MOTOR.Mac({ sure: HIZLAR[A.format].sure, insan, ince:t=>oyn(t).ince, taktik: t => oyn(t).tk || 'dengeli', dizilis: t => oyn(t).dz || 'denge', hakem: { ...HAKEMLER[m.hakem].m, ...(MAC_OLAY[m.olayNo] || {}).hk }, hava: (() => { const a = { ...HAVA[m.hava].m }, b = (MAC_OLAY[m.olayNo] || {}).hv || {}; for (const k in b) a[k] *= b[k]; return a; })(), sutCarpan: (MAC_OLAY[m.olayNo] || {}).sut || 1, komik: !!A.komik || !!(MAC_OLAY[m.olayNo] || {}).komik, tk: [m.a, m.b].map((id, t) => ({ moral2: (oyuncu(id).mor || 0) * 1.1, gk: geriKart(id), tel: KURAL.telMac(id, m.mk[t]), tz: m.mk[t].map(k => tarzi(P(k[0]))), hu: m.mk[t].map(k => karakter(P(k[0]))), ts: m.mk[t].map(k => window.tarzMotor ? tarzMotor(P(k[0])) : {}), hirs: rovans(id, t ? m.a : m.b), bag: m.bag[t].map(q => q[0] + '-' + q[1]), g: dengeliGuc(m, t), ...hocaMotor(oyuncu(id).hoca), ag:m.uyum[t].ag, u:m.uyum[t].yuzde*.026, var: 0, son: kart(id, 'son') ? 1 : 0, moral: H.T[id].h2 === 'moral', isinma: H.T[id].h2 === 'isinma', eldiven: H.T[id].h2 === 'eldiven', kafaci: H.T[id].h2 === 'kafaci', dayan: H.T[id].h1 === 'dayan', firtina: H.T[id].k2 === 'firtina', amigo: H.T[id].h2 === 'amigo', camur: H.T[id].h2 === 'camur', sarma: H.T[id].h2 === 'sarma' })) }), son: 0, z: null, sec: {} }; });
  A.macs.forEach(onDokum);
  H.ms.forEach(s => { const m = A.macs[s.i]; [m.a, m.b].forEach(id => { const q = oyuncu(id); if (q.mor) m.not.push('🔥 ' + q.ad + ' moralli: ' + (q.mor > 1 ? 'üst üste kazanıyor' : 'son maçını kazandı')); }); [m.a, m.b].forEach((id, t) => m.not.push(oyuncu(id).ad + (s.mot.sur[t] ? ' bugün şahlandı, ' : ' bugün ') + MOTOR.HUY[s.mot.huy[t]])); 
    const f = planFark((oyuncu(m.a) || {}).tk, (oyuncu(m.b) || {}).tk); if (f) m.not.unshift('Taktik üstünlüğü: ' + oyuncu(f > 0 ? m.a : m.b).ad); });
  H.ms.forEach(s => { const c = s.mot.ilerle(0); bantYaz(s, A.macs[s.i], c); });   // dizilmiş takımlar
  /* maç, sahadaki gerçek oyuncular "Maçı başlat"a basınca başlar (yalnız botlar oynuyorsa oyunu kuran basar); kimse basmazsa 60 sn sonra kendiliğinden */
  const sahada = A.oy.filter(o => !o.bot && !o.gitti && A.macs.some(m => m.a === o.id || m.b === o.id)).map(o => o.id);
  A.bekle = sahada.length ? sahada : [benId]; A.bastu = [];
  const no = A.sira; clearTimeout(zaman); H.bitis = Date.now() + 90000; macYay(); zaman = setTimeout(() => { if (H && H.acik.sira === no) macOyna(); }, 90000);
}
/* motora giden güçler; rakip Markaj oynadıysa en iyin biraz zayıflar */
// Kimya ilk yediyle hesaplanır. Yedek girince yalnız sahadaki oyuncular bağ kurar.
function macUyumu(m,t) {
  const kad = H.T[t ? m.b : m.a].kad;
  const yedi = m.mk[t].map(([p])=>kad.find(k=>k.p===p)||{p});
  const ag = new Array(49).fill(0), baglar = [];
  let toplam = 0;
  for (const [i,j] of CIFT) {
    const a = yedi[i], b = yedi[j], x = P(a.p), y = P(b.p);
    if (!x || !y) continue;
    let v = bag(x,y);
    if (a.hem || b.hem) v = Math.max(2,v);
    if (v && ((a.mah || b.mah) && x[1] === y[1] || (a.mil || b.mil) && x[5] === y[5])) v++;
    ag[7*i+j] = ag[7*j+i] = Math.min(3,v);
    toplam += v;
    if (v>=2) baglar.push([i,j,Math.min(3,v)]);
  }
  return {ag,bag:baglar,yuzde:Math.min(100,Math.round(100*toplam/KIMYA_TAM))};
}
function macGucu(m, t, id) {
  const g = m.mk[t].map((k, sl) => P(k[0])[6] + k[1] + (H.form[k[0]] || 0) * 2 + hocaGuc(oyuncu(id).hoca, P(k[0]), sl));
  KURAL.telMac(id, m.mk[t]).forEach(x => { g[x.s] += x.g; });
  if (H.T[id].k2 === 'beton') for (let i = 0; i < 3; i++) g[i] += 5;   // kaleci + iki defans
  if (H.T[id].k2 === 'orkestra') { g[3] += 6; g[4] += 6; }
  if (H.T[id].k2 === 'roket') { g[5] += 5; g[6] += 5; }
  if (H.T[id].h2 === 'kalkan') g[0] += 4;
  if (H.T[t ? m.a : m.b].k2 === 'bagcik') { g[5] -= 5; g[6] -= 5; }
  if (H.T[t ? m.a : m.b].k2 === 'markaj') { const i = g.indexOf(Math.max(...g)); g[i] -= 6; }
  return g.map((v, sl) => Math.min(v, P(m.mk[t][sl][0])[6] + TAVAN + 2));
}
/* oyuncu değişikliği: maç başına bir kez. Kendi mevkisine giren taze topçu artı, yabancı mevkiye giren uzaklığına göre eksi oynar */
const MSIRA = ['DF', 'DO', 'OO', 'FV'], YORGUN = 45, yorPay = kon => MOTOR.yorPay(kon);
function mevkiEk(p, hedef, yer) { const m = P(p)[3]; if (m === hedef) return 2; if ((yer || []).includes(hedef)) return 0; if (m === 'KL' || hedef === 'KL') return -15; return [0, -2, -4, -7][Math.abs(MSIRA.indexOf(m) - MSIRA.indexOf(hedef))]; }
/* o yuvaya kim girer, ne kazandırır: { p, g, ek, eski, yor, net } */
function degisHesap(o, m, t, sl, kon, sec) {
  const eski = m.mk[t][sl], h = YUVA[sl], y = yedekler(o).filter(q => !m.mk[t].some(k => k[0] === q.p) && (sec == null || q.p === sec)).sort((a, b) => P(b.p)[6] + mevkiEk(b.p, h, b.yer) - P(a.p)[6] - mevkiEk(a.p, h, a.yer))[0], joker = !!y, e0 = P(eski[0])[6] + eski[1], yor = yorPay(kon), ek = joker ? mevkiEk(y.p, h, y.yer) : 0, alt = Math.max(55, P(eski[0])[6] - 6);
  const jk = joker && (sec != null || P(y.p)[6] + ek >= alt), g = jk ? P(y.p)[6] + ek : alt; return { p: jk ? y.p : null, ek, g, eski: e0, yor, net: Math.round(g - (e0 - yor)) };
}
function degisIslem(o, sl, sec) {
  const A = H.acik; if (!Number.isInteger(sl) || A.ft === 'bas' || !(sl >= 0 && sl < 7)) return;
  A.macs.forEach((m, i) => {
    const t = m.a === o.id ? 0 : m.b === o.id ? 1 : -1; if (t < 0 || m.bitti || m.pen || (m.dg || [])[t]) return; const s = H.ms[i], eski = m.mk[t][sl]; if (!eski || !s) return;
    const h = degisHesap(o, m, t, sl, s.mot.P[t * 7 + sl].kon, sec), p = h.p != null ? h.p : altyapidan(YUVA[sl]); if (p == null) return;
    if (!s.mot.degistir(t, sl, h.g, tarzi(P(p)), window.tarzMotor ? tarzMotor(P(p)) : {})) return;
    if(m.menu)m.menu[t]=0; if(m.oneri)m.oneri[t]=null; m.mk[t][sl] = [p, h.g - P(p)[6], h.p != null ? 0 : 1];
    m.uyum[t] = macUyumu(m,t);
    m.bag[t] = m.uyum[t].bag;
    s.mot.uyumYenile(t,m.uyum[t]);
    s.mot.P[t*7+sl].hu = karakter(P(p));
    (m.dg = m.dg || [])[t] = [eski[0], p, h.net, YUVA[sl], h.p != null ? h.ek : 0]; yayin();
  });
}
function botDegis(i) {
  const A = H.acik, s = H.ms[i], m = A.macs[i]; if (!s || s.mot.oyn < s.mot.sure * .55) return;
  [m.a, m.b].forEach((id, t) => { const o = oyuncu(id); if (!o || !(o.bot || o.gitti) || (m.dg || [])[t]) return; const L = s.mot.P.filter(p => p.t === t && p.s && !p.out && p.kon < YORGUN).map(p => [p.s, degisHesap(o, m, t, p.s, p.kon).net]).sort((a, b) => b[1] - a[1]); if (L.length && (L[0][1] > 0 || s.mot.oyn > s.mot.sure * .8 && L[0][1] > -2)) degisIslem(o, L[0][0]); });
}
/* sahanın kenarındaki değişiklik paneli: her satırda yorgunluk, mevki etkisi ve net kazanç yazar */
const arti = v => (v > 0 ? '+' : '') + v;
/* değişiklik herkesin ekranında: çıkanın kartı kayıp gider, girenin kartı yerine oturur */
function degisGoster(d, takim) {
  const kutu = el('div', 'dganim'), bas = el('h3', '', '🔁 Oyuncu değişikliği · ' + takim), sira = el('div', 'dgs'); kutu.setAttribute('role', 'status');
  [[d[0], 'cik', '▼ ÇIKTI'], [d[1], 'gir', '▲ GİRDİ']].forEach(([p, c, ad]) => { const x = el('div', 'dgk ' + c), k = el('span'); if (window.sahaKart) k.append(window.sahaKart(P(p), { r: P(p)[6], m: P(p)[3] })); x.append(el('b', '', ad), k, el('em', '', kitle(P(p)[0]) + ' ' + P(p)[6])); sira.append(x); });
  sira.insertBefore(el('i', '', '➜'), sira.lastChild); kutu.append(bas, sira); if (d[4] < 0) kutu.append(el('small', '', 'Kendi mevkisi değil: ' + d[4]));
  (mv.q('.mgsahne') || document.body).append(kutu); S_.kart(); setTimeout(() => kutu.remove(), 4600);
}
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.dganim{position:absolute;left:50%;top:46%;translate:-50% -50%;z-index:30;display:flex;flex-direction:column;align-items:center;gap:10px;padding:14px 26px 16px;border-radius:26px;background:linear-gradient(165deg,#1b2458f5,#0c1330fa);box-shadow:0 0 0 3px #ffce4f,0 24px 60px #000d;pointer-events:none;color:#fff;animation:dgac .35s cubic-bezier(.2,1.5,.4,1),dgkapa .4s 4.2s forwards}
.dganim h3{margin:0;font:800 22px var(--m-fb);text-transform:uppercase;color:#ffe58a;white-space:nowrap}.dganim .dgs{display:flex;align-items:center;gap:22px}.dganim .dgs>i{font-style:normal;font-size:40px;color:#ffe58a}
.dganim .dgk{display:flex;flex-direction:column;align-items:center;gap:6px}.dganim .dgk>b{padding:2px 14px;border-radius:99px;font:800 17px var(--m-fb)}.dganim .cik>b{background:#c92a4a}.dganim .gir>b{background:#12a066}
.dganim .dgk>span{display:block;width:clamp(96px,11vw,150px);aspect-ratio:.72}.dganim .dgk .fk{display:block;position:relative;width:100%;height:100%;margin:0;max-height:none;container-type:size}
.dganim .dgk>em{font:800 18px var(--m-fb);font-style:normal}
.dganim .cik>span{animation:dgcik .9s 1s forwards}.dganim .gir>span{animation:dggir .9s .5s cubic-bezier(.2,1.6,.4,1) backwards,dgisik 1s 1.5s 2}
@keyframes dgac{from{opacity:0;scale:.6}}@keyframes dgkapa{to{opacity:0;scale:.9}}@keyframes dgcik{to{opacity:.45;translate:-14px 14px;rotate:-9deg;filter:grayscale(1)}}@keyframes dggir{from{opacity:0;translate:90px -60px;rotate:14deg;scale:1.6}}@keyframes dgisik{50%{filter:drop-shadow(0 0 18px #3dffc8) brightness(1.2)}}
@media(prefers-reduced-motion:reduce){.dganim,.dganim span{animation:none!important}}` }));
function degisCiz(s) {
  const m = s.macs[mv.sec], B = mv.b[mv.sec], t = m.a === benId ? 0 : m.b === benId ? 1 : -1;
  (m.dg || []).forEach((d, q) => { const n = s.sira + '|' + mv.sec + '|' + q; if (!d || (mv.dgG ||= {})[n]) return; mv.dgG[n] = 1; degisGoster(d, oyAd(q ? m.b : m.a)); });
  let D = mv.kok.querySelector('.mgdeg'); const c = B.L.length && B.L[B.L.length - 1], o = ben(); if (t < 0 || s.ft !== 'oyna' || m.bitti || m.pen || m.mini || (m.dg || [])[t] || !c || !c.kon || !o) { D?.remove(); mv.dgA = 0; return; }
  if (!D) { D = el('div', 'mgdeg'); mv.q('.mgsahne').append(D); } const kon = i => c.kon[t * 7 + i], L = m.mk[t].map((k, i) => ({ i, k, kon: kon(i), h: degisHesap(o, m, t, i, kon(i)) })).filter(x => x.i && !(x.kon == null)).sort((a, b) => b.h.net - a.h.net), yr = [...L].sort((a, b) => a.kon - b.kon)[0], uyar = yr && yr.kon < YORGUN;
  const iz = [mv.dgA, uyar && yr.i, ...(mv.dgA ? L.map(x => x.i + ':' + Math.round(x.kon / 5) + x.h.net) : [])].join(); if (D.dataset.iz === iz) return; D.dataset.iz = iz; D.textContent = '';
  const b = el('button', 'degk' + (uyar ? ' uyar' : '')); b.type = 'button'; b.append(el('b', '', '🔁 Oyuncu değiştir'), el('small', '', uyar ? kitle(P(yr.k[0])[0]) + ' çok yoruldu' : 'Bir hakkın var')); b.onclick = () => { mv.dgA = mv.dgA ? 0 : 1; macKomut('kulube', !!mv.dgA); degisCiz(S()); }; D.append(b); if (!mv.dgA) return;
  const bos = yedekler(o).filter(q => !m.mk[t].some(k => k[0] === q.p)), K = el('div', 'degl'); K.append(el('p', '', bos.length ? '🪑 Kulübe: ' + bos.map(q => kitle(P(q.p)[0]) + ' ' + P(q.p)[6] + ' (' + MAD[P(q.p)[3]] + ')').join(' · ') : 'Yedeğin yok, altyapıdan girer'));
  L.forEach(x => { const q = el('button', x.h.net > 0 ? 'iyi' : x.h.net < 0 ? 'kotu' : ''); q.type = 'button'; const a = el('span'); a.append(el('b', '', MKISA[YUVA[x.i]] + ' · ' + kitle(P(x.k[0])[0]) + ' çıksın'), el('small', '', 'Enerji ' + Math.round(x.kon) + (Math.round(x.h.yor) ? ', yorgun -' + Math.round(x.h.yor) : '') + ' · ' + (x.h.p == null ? 'altyapıdan ' + x.h.g : kitle(P(x.h.p)[0]) + ' girer, ' + x.h.ek > 0 ? 'kendi yeri +' + x.h.ek : x.h.ek < 0 ? 'yabancı mevki ' + x.h.ek : 'bu yeri de oynar'))); q.append(a, el('strong', '', arti(x.h.net))); q.onclick = () => { mv.dgA = 0; yolla({ t: 'degis', s: x.i }); D.remove(); }; K.append(q); }); D.append(K);
}
/* ---- kader zarı: her takım maçtan önce gizlice "sağlam" ya da "zar" seçer, zarlar düdükten önce herkesin önünde atılır ---- */
function botZar(m, t) { const f = ortGuc(m, t) - ortGuc(m, 1 - t); return Math.random() < (f < -2.5 ? .75 : f > 2.5 ? .08 : .35); }
const ortGuc = (m, t) => m.mk[t].reduce((a, k) => a + P(k[0])[6] + (k[1] || 0), 0) / 7;
function zarAt() {
  H.ms.forEach(s => { const m = H.acik.macs[s.i]; if (m.mini) return; const z = [m.a, m.b].map((id, t) => { const o = oyuncu(id) || {}; return (o.bot ? botZar(m, t) : (s.zs || {})[id]) ? 1 + rnd(6) : 0; }); m.zar = z; s.mot.zarKur(z); });
}
function basIslem(o, a) {
  const A = H.acik; if (A.ft !== 'bas' || !A.bekle.includes(o.id) || A.bastu.includes(o.id)) return; A.bastu.push(o.id);
  if (a && a.z) { const s = H.ms.find(q => { const m = A.macs[q.i]; return m.a === o.id || m.b === o.id; }); if (s) (s.zs ||= {})[o.id] = 1; }   // seçim yayına girmez: rakip zarı görene kadar bilmez
  if (A.bekle.every(id => A.bastu.includes(id) || (oyuncu(id) || {}).gitti)) macOyna(); else yayin();
}
function macOyna() {
  const A = H.acik; if (A.ft !== 'bas') return; A.ft = 'duduk'; clearTimeout(zaman); const no = A.sira; zarAt(); const sure = !A.macs[0].mini && A.macs.some(m => m.zar && (m.zar[0] || m.zar[1])) ? 4300 : 900; H.bitis = Date.now() + sure; macYay();
  zaman = setTimeout(() => { if (!H || H.acik.sira !== no) return; if(A.macs[0].mini)return Kucuk.basla(H.ms[0],A.macs[0]); A.ft = 'oyna'; H.ms.forEach(s => { s.son = Date.now(); uret(s); }); }, sure);
}
function macDur() { (H && H.ms || []).forEach(s => clearTimeout(s.z)); if (H) H.ms = []; }
/* geride kalınca güçlenen kart: Fırtına güçlü, Amigo ve Kafacı hafif hücum; Beton ve Bağcık savunma kartı, hücuma döner */
function geriKart(id) { const T = H.T[id] || {}; return T.k2 === 'firtina' ? 'huc2' : T.k2 === 'beton' || T.k2 === 'bagcik' ? 'gemi' : ['amigo', 'kafaci'].includes(T.h2) ? 'huc1' : ''; }
/* cezalıların yerine altyapıdan biri çıkar */
function kadroCik(id) {
  const Y = dizilis(H.T[id].kad).Y, not = [], ce = H.ceza[id], sk = H.sakat[id]; H.ceza[id] = []; H.sakat[id] = []; const mk = Y.map(k => { if (!ce.includes(k.p) && !sk.includes(k.p)) return [k.p, k.ek || 0, k.alt ? 1 : 0]; const y = altyapidan(P(k.p)[3]); not.push(oyuncu(id).ad + ': ' + kitle(P(k.p)[0]) + (ce.includes(k.p) ? ' cezalı, yerine ' : ' sakat, yerine ') + kitle(P(y == null ? k.p : y)[0]) + ' oynuyor'); return [y == null ? k.p : y, y == null ? -20 : 0, 1]; }); return { mk, not };
}
/* parça üret: ekranlar bitirmeden yaklaşık 1 saniye önce sıradaki hazır olur */
function uret(s) {
  if (!H || !H.ms.includes(s)) return; const A = H.acik, m = A.macs[s.i], M_ = s.mot; botTakv(s, m); const c = M_.ilerle(PARCA); takvYaz(s, m); kritikYaz(M_, m); macOner(m,c,s); m.ozet=onemliAn(s,M_,c)?0:1; m.ritim=macHiz(m,A.hiz||1)*(m.ozet?OZET_HIZ:1); s.son = Math.max(Date.now(), s.son) + (c.s - c.t + (c.ek || 0)) * 1000 / m.ritim; bantYaz(s, m, c);
  const sonra = (ms, f) => { clearTimeout(s.z); s.z = setTimeout(() => { if (H && H.ms.includes(s)) f(); }, Math.max(0, ms)); }, V = HIZLAR[A.format];
  s.say = (s.say || 0) + 1; if (!(s.say % 5)) { botTaktik(s.i); botDegis(s.i); }
  if (c.dur === 'gol') { const g_ = c.ol.find(e => e.tip === 'gol') || {}; M_.golSonrasi(); s.son += (g_.inc ? 5.5 : g_.iptal ? 2 : V.gol + (g_.kk === 1 ? 0 : 3.5)) * 1000 - 250;   // sevinç, sonra ağır çekim tekrar
    macYay(); return sonra(300, () => uret(s)); }   // santra parçası hemen yollanır: tekrar bitince ekran beklemede donmasın
  if (c.dur === 'karar') { const k = M_.karar; if (!s.insan[0] && !s.insan[1]) { M_.kararVer(M_.rastV(), M_.rastK()); macYay(); return sonra(s.son - Date.now() - 2200, () => uret(s)); } kararAc(s, m, k, () => { M_.kararVer(s.sec.v, s.sec.k); s.son = Date.now(); uret(s); }); return macYay(); }
  if (c.dur === 'bitis') { macYay(); return sonra(s.son - Date.now() + 350, () => { if (A.format === 'kupa' && m.g[0] === m.g[1]) { m.pen = [[], []]; return penSira(s, m); } macBit(s, m); }); }
  if (c.dur === 'ara') s.son += 200; macYay(); sonra(s.son - Date.now() - 2200, () => uret(s));   // yedekte hep bir parça dursun
}
function bantYaz(s, m, c) {
  m.bant = c; m.bn = (m.bn || 0) + 1; m.g = c.g; m.en = c.en; m.dk = c.dk; m.mom = c.mom || 0; const O = i => m.mk[i > 6 ? 1 : 0][i % 7][0];
  const puan = (i, v) => { if (i == null || i < 0) return; m.st[O(i)] = (m.st[O(i)] || 0) + v; };
  c.ol.forEach(e => { if (e.tip === 'sut' && e.i>=0) (m.enIyi ||= {})[O(e.i)]=['vole','rovesata','rabona'].includes(e.tur)?5:e.tur==='fuze'?3:1; if (e.tip === 'gol' && !e.iptal) { if (e.kk === 2) puan(e.i, -3); else { puan(e.i, 5); puan(e.a, 3); } } else if (e.tip === 'kurt') puan(e.i, 1.7); else if (e.tip === 'kes') puan(e.i, .45); else if (e.tip === 'kay' || e.tip === 'blok') puan(e.i, .3); else if (e.tip === 'kirmizi') puan(e.i, -4); else if (e.tip === 'sakat') m.sakat.push(e.i);
    const y = e.i > 6 ? 1 : 0; if (e.tip === 'gol') { if (!e.iptal && !e.kk) { H.form[O(e.i)] = Math.min(2, (H.form[O(e.i)] || 0) + 1); H.acik.formda = Object.keys(H.form).map(Number); } m.ol.push([e.dk, e.y, O(e.i), e.iptal ? 'var' : e.kk === 2 ? 'kendi' : e.kk ? 'kk' : '', e.a >= 0 ? O(e.a) : null, e.t]); if (e.iptal) H.kul[e.y ? m.a : m.b] = 1; } else if (e.tip === 'sari' || e.tip === 'kirmizi') m.ol.push([c.dk, y, O(e.i), e.tip, null, e.t]); else if (e.tip === 'k95') H.kul[e.y ? m.b : m.a] = 1; });
}
function macYay() { yayin(); H.acik.macs.forEach(m => { delete m.bant; }); }
/* net pozisyon: vuran ve kaleci aynı anda seçer. Seçmeyen için rastgele */
const KARAR_MS = 7500;
function kararAc(s, m, k, f) {
  const A = H.acik, id = k.y ? m.b : m.a, no = m.kn = (m.kn || 0) + 1, kisi = oyuncu(id), canli = [id, k.tip === 'korner' || k.tip === 'pen' ? (k.y ? m.a : m.b) : null].some(q => { const o = q && oyuncu(q); return o && !o.bot && !o.gitti; }); s.sec = { v: null, k: 0 }; m.karar = { tip: k.tip, kim: k.kim, y: k.y, v: id, no, seri: m.pen ? 1 : 0 }; if (k.tip === 'korner' || k.tip === 'pen') m.karar.v2 = k.y ? m.a : m.b;
  const bitir_ = () => { if (!H || !H.ms.includes(s) || !m.karar || m.karar.no !== no) return; clearTimeout(s.z); if (k.tip === 'korner') { const q = s.mot.rastV(); s.sec.v = { ks: s.sec.ks || q.ks, sv: s.sec.sv || q.sv }; } else if (!s.sec.v) s.sec.v = s.mot.rastV(); m.karar = null; f(); }; s.kapa = bitir_;
  if (k.tip === 'korner') [m.a, m.b].forEach(q => { const o = oyuncu(q); if (o && o.bot) setTimeout(() => { if (m.karar && m.karar.no === no) kararIslem(o, { t: 'karar', no, v: q === id ? s.mot.rastV().ks : s.mot.rastV().sv }); }, Math.max(0, s.son - Date.now()) + 900 + rnd(1200)); });
  const o = oyuncu(id); if (o.bot && k.tip !== 'korner') setTimeout(() => { if (m.karar && m.karar.no === no) kararIslem(o, { t: 'karar', no, v: s.mot.rastV() }); }, Math.max(0, s.son - Date.now()) + 900 + rnd(900));
  clearTimeout(s.z); s.z = setTimeout(bitir_, Math.max(0, s.son - Date.now()) + KARAR_MS + (canli ? 8000 : 700));   // yayın geride kalabilir: süre, panel oyuncunun ekranında açılınca başlar (hz)
}
function kararIslem(o, a) {
  const A = H.acik, s = H.ms.find(q => { const k = A.macs[q.i].karar; return k && k.no === Number(a.no) && (k.v === o.id || k.v2 === o.id); }); if (!s) return; const kr_ = A.macs[s.i].karar;
  if (a.hz) { if (!(s.sec.hz ||= {})[o.id]) { s.sec.hz[o.id] = 1; clearTimeout(s.z); s.z = setTimeout(s.kapa, KARAR_MS + 600); } return; }
  if (kr_.tip === 'korner') {
    if (kr_.v === o.id && ['on', 'arka', 'pen', 'yay', 'kisa'].includes(a.v)) s.sec.ks ||= a.v; else if (kr_.v2 === o.id && ['adam', 'alan', 'kontra'].includes(a.v)) s.sec.sv ||= a.v;
    if (s.sec.ks && s.sec.sv) { clearTimeout(s.z); s.z = setTimeout(s.kapa, 250); } return;
  }
  if (!a.v || typeof a.v !== 'object') return; const yon = v => v < 0 ? -1 : v > 0 ? 1 : 0;
  const sec_ = { x: yon(Number(a.v.x)), y: Number(a.v.y) ? 1 : 0 }, kaleci = kr_.tip === 'pen' && o.id === kr_.v2 && o.id !== kr_.v;
  if (kaleci) { if (s.sec.k) return; s.sec.k = { x: sec_.x }; } else { if (s.sec.v) return; s.sec.v = sec_; }
  if (kr_.tip === 'pen') { const r = oyuncu(kr_.v2); if (!s.sec.v || (!s.sec.k && r && !r.bot && !r.gitti && r.id !== kr_.v)) return; }
  clearTimeout(s.z); s.z = setTimeout(s.kapa, 250);
}
/* beraberlikte seri penaltı: üçer atış, sonra ani ölüm */
function penBitti(p) { const a = p[0].length, b = p[1].length, x = p[0].reduce((t, v) => t + v, 0), y = p[1].reduce((t, v) => t + v, 0); if (a <= 3 && b <= 3) return x > y + (3 - b) || y > x + (3 - a) || (a === 3 && b === 3 && x !== y); return a === b && x !== y; }
function penSira(s, m) {
  const p = m.pen; if (penBitti(p)) return macBit(s, m); const t = p[0].length > p[1].length ? 1 : 0, M_ = s.mot, L = M_.P.filter(q => q.t === t && q.s && !q.out).sort((a, b) => b.r - a.r), at = L[p[t].length % L.length]; M_.dur = null; M_.penKur(t, at.s); M_.t += .02; const c = M_.ilerle(0); c.kes = 1; c.dk = 'Penaltı'; s.son = Date.now(); bantYaz(s, m, c);
  const vur = () => { const c2 = M_.penAt(s.sec.v, s.sec.k); p[t].push(c2.gol); s.son = Date.now() + (c2.s - c2.t) * 1000; bantYaz(s, m, c2); macYay(); clearTimeout(s.z); s.z = setTimeout(() => { if (H && H.ms.includes(s)) penSira(s, m); }, (c2.s - c2.t) * 1000 + 500); };
  if (!s.insan[t]) { s.sec = { v: M_.rastV(), k: 0 }; macYay(); clearTimeout(s.z); s.z = setTimeout(vur, 700); } else { kararAc(s, m, M_.karar, vur); macYay(); }
}
/* maçı belirleyen en çok üç sebep, ağırlığına göre */
function nedenBul(s, m) {
  const w = kazT(m), L = []; if (w < 0 || m.mini) return []; const y = 1 - w, ad = t => oyuncu(t ? m.b : m.a).ad, z = m.zar || [0, 0], ZG = v => v ? v - 3.5 : 0, zf = ZG(z[w]) - ZG(z[y]);
  if (zf >= 1) L.push([zf, ZG(z[w]) >= -ZG(z[y]) ? 'zarı ' + z[w] + ' geldi, takım coştu' : ad(y) + ' zarda ' + z[y] + ' attı, takımı dağıldı']);
  const f = planFark((oyuncu(m.a) || {}).tk, (oyuncu(m.b) || {}).tk) * (w ? -1 : 1); if (f > 0) L.push([1.9, 'taktiği rakibin planını yendi']);
  { const km = id => kimya((oyuncu(id) || { kad: [] }).kad), d = km(w ? m.b : m.a) - km(w ? m.a : m.b); if (d >= 8) L.push([Math.min(2.8, 1 + d / 20), 'kadro kimyası daha yüksekti']); }
  const g = ortGuc(m, w) - ortGuc(m, y); if (g > 1.5) L.push([Math.min(3, g / 1.6), 'kadrosu daha güçlüydü']); else if (g < -1.5) L.push([1.2, 'güçsüz kadroyla sürpriz yaptı']);
  const gol = {}; m.ol.forEach(o => { if (o[1] === w && !['var', 'sari', 'kirmizi', 'kendi'].includes(o[3])) gol[o[2]] = (gol[o[2]] || 0) + 1; }); const en = Object.entries(gol).sort((a, b) => b[1] - a[1])[0]; if (en) L.push([.8 + en[1] * .7, P(+en[0])[0] + (en[1] > 1 ? ' ' + en[1] + ' gol attı' : ' golü buldu')]);
  if (m.ol.some(o => o[1] === y && o[3] === 'kirmizi')) L.push([2.4, 'rakip eksik kaldı']); KURAL.telMac(w ? m.b : m.a, m.mk[w]).forEach(x => { if (x.ok) L.push([1.7, 'menajerin sözü tuttu: ' + kitle(P(m.mk[w][x.s][0])[0]) + ' coştu']); }); if (m.pen) L.push([3, 'penaltılarda soğukkanlıydı']);
  return L.sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
}
/* zarlar: iki takımın adı ve zarı yan yana döner, sonra sonuç yazılır */
const ZAR_YUZ = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'], ZAR_NE = ['Sağlam oynuyor', 'Dağıldı!', 'Kötü gün', 'Biraz tutuk', 'Biraz iyi', 'Formda!', 'Coştu!'];
function zarGoster(s) {
  const m = s.macs[mv.sec], z = m.zar, iz = s.sira + '|' + mv.sec; if (!z || !(z[0] || z[1]) || mv.zarIz === iz) return; mv.zarIz = iz;
  const K = el('div', 'zargos'); [m.a, m.b].forEach((id, t) => { const d = el('div', 'zark'), y = el('i', z[t] ? 'don' : '', z[t] ? ZAR_YUZ[1] : '🛡'), n = el('span', '', z[t] ? 'Zar atıyor' : ZAR_NE[0]); d.style.setProperty('--r', takimRenk(id)); d.append(el('b', '', oyAd(id)), y, n); K.append(d); if (!z[t]) return;
    let k = 0; const dn = setInterval(() => { if (!K.isConnected) return clearInterval(dn); if (++k < 13) { y.textContent = ZAR_YUZ[1 + (k * 5 + t * 2) % 6]; return; } clearInterval(dn); y.className = z[t] > 3 ? 'iyi' : 'kotu'; y.textContent = ZAR_YUZ[z[t]]; n.textContent = z[t] + ': ' + ZAR_NE[z[t]]; (z[t] > 3 ? S_.iyi : S_.kotu)(); }, 130); });
  mv.kok.append(K); S_.kart(); setTimeout(() => K.remove(), 4200);
}
function macBit(s, m) {
  const A = H.acik; macOdul(A,m); m.bitti = true; m.karar = null;
  /* kırmızı gören ya da iki sarısı biriken sonraki maç yok */
  s.mot.P.forEach(p => { const id = p.t ? m.b : m.a, k = m.mk[p.t][p.s], S1 = H.sari[id]; if (k[2]) return; if (p.out) { H.ceza[id].push(k[0]); S1[k[0]] = 0; } else if (p.sari) { S1[k[0]] = (S1[k[0]] || 0) + p.sari; if (S1[k[0]] > 1) { S1[k[0]] = 0; H.ceza[id].push(k[0]); } } });
  (m.sakat || []).forEach(i => { const t = i > 6 ? 1 : 0, k = m.mk[t][i % 7]; if (!k[2]) H.sakat[t ? m.b : m.a].push(k[0]); });
  { const sira = Object.entries(m.st).sort((x, y) => y[1] - x[1]); m.adam = sira.length ? +sira[0][0] : m.mk[kazT(m) === 1 ? 1 : 0][0][0]; sira.forEach(([p, v]) => { H.puanO[p] = (H.puanO[p] || 0) + v; }); const en = Object.entries(H.puanO).sort((x, y) => y[1] - x[1])[0]; A.yildiz = en ? +en[0] : m.adam; }
  m.neden = nedenBul(s, m);
  if (m.on) { const w_ = kazT(m); (A.sonMac || (A.sonMac = {})); [m.a, m.b].forEach((id, t) => { A.sonMac[id] = { rakip: oyAd(t ? m.a : m.b), at: m.g[t], ye: m.g[1 - t], s: w_ < 0 ? 'B' : w_ === t ? 'G' : 'M', neden: m.neden, y: m.on[t].y }; }); }
  { const w_ = kazT(m); [m.a, m.b].forEach((id, t) => { const o = oyuncu(id); if (o && w_ >= 0) o.mor = t === w_ ? Math.min(2, (o.mor || 0) + 1) : 0; }); }   // galibiyet morali: en çok iki kademe, yenilince söner
  const w = kazT(m), a = A.puan[m.a], b = A.puan[m.b], k = m.g[0] - m.g[1]; a.o++; b.o++; a.a += m.g[0]; a.y += m.g[1]; b.a += m.g[1]; b.y += m.g[0]; if (k > 0) a.p += 3; else if (k < 0) b.p += 3; else { a.p++; b.p++; }
  A.gecmis.push([A.turAd, m.a, m.b, m.g[0], m.g[1], m.pen ? m.pen.map(p => p.reduce((x, y) => x + y, 0)).join('-') : '']); H.turKaz[m.a + '|' + m.b] = w; m.kaz = w; yayin();
  if (A.macs.every(x => x.bitti)) { const no = A.sira; A.sonraki = (A.format === 'lig' && H.fikstur[A.turNo + 1]) || []; clearTimeout(zaman); zaman = setTimeout(() => { if (H && H.acik.sira === no) macAc(); }, TABLO_SURE); }
}
const kazT = m => m.g[0] !== m.g[1] ? (m.g[0] > m.g[1] ? 0 : 1) : m.pen ? (m.pen[0].reduce((a, b) => a + b, 0) > m.pen[1].reduce((a, b) => a + b, 0) ? 0 : 1) : -1;
function botTaktik(i) {
  const A = H.acik; A.macs.forEach((m, n) => { if (i != null && n !== i) return; const s = H.ms[n]; [m.a, m.b].forEach((id, t) => {
    const o = oyuncu(id); if (!o || !o.bot || o.planli) return; const f = m.g[t] - m.g[1 - t], son = s && s.mot.oyn > s.mot.sure * .65, rk = (oyuncu(t ? m.a : m.b) || {}).tk;
    o.tk = m.en[t] < 30 ? 'dengeli' : f < 0 && son ? 'hucum' : f > 0 && son ? 'otobus' : (rk === 'hucum' || rk === 'pres') && Math.random() < .5 ? 'kontra' : TAK_L[rnd(TAK_L.length)];
  }); });
}
function taktikIslem(o, v) { if (o.planli || !TAKTIK[v] || o.tk === v) return;   // plan transferden önce seçilir ve kilitlenir
  o.tk = v; yayin(); }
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
const takimRenk = id => { const s = S(); const i = Math.max(0, s.oy.findIndex(o => o.id === id)); return (tumFormalar(s.oy)[i] || {}).r || TK_RENK[i % 8]; };
function macKapat() { puanTabloKapat(); ptbNo = null; Kucuk.kapat(); if (mv) { if (mv.sahne) mv.sahne.kapat(); clearInterval(mv.z); mv = null; } }
const kadroSaha = L => L.map(k => ({ p: P(k[0]), no: NO(P(k[0])), i: k[0] }));
const KAM = [['yayin', 'Yayın'], ['yukari', 'Yukarı'], ['arka', 'Kale arkası']]; let kamNo = (() => { try { return Math.max(0, KAM.findIndex(k => k[0] === localStorage.getItem('bv_kadro_kam'))); } catch (e) { return 0; } })();
function macCiz(s) {
  const mini=!!(s.macs[0]?.mini&&s.ft==='oyna'); if(mv&&mv.mini!==mini)macKapat();
  const C = $('gIc');
  if (!mv || !mv.kok.isConnected) {
    macKapat(); C.textContent = ''; C.scrollTop = 0; const k = el('div', 'mg');
    k.innerHTML = '<div class="mgust"><button type="button" class="mgcik" aria-label="Çık">✕</button><div class="mgsek"></div></div><div class="mgsk"><span class="ta"></span><b></b><span class="tb"></span><small></small><div class="mgmom" aria-label="Oyun üstünlüğü"><i></i><i></i></div></div><div class="mgsahne"><canvas></canvas><button type="button" class="mgkam"></button><button type="button" class="mghiz" aria-label="Maç hızı">1x</button><div class="mgkes" hidden><b></b></div><button type="button" class="mgtkr" hidden>Tekrarı geç ›</button><div class="mgyazi"></div><div class="mgbas" hidden></div><div class="mgson"></div><div class="mgkarar" hidden></div></div><div class="mgalt"><p class="mgtk0"></p><div class="mgtk"></div><div class="mgdz"><span>Diziliş</span></div><div class="mgen"><i></i></div></div><div class="mgbilgi"></div>';
    C.append(k); mv = { mini,kok: k, sec: 0, sira: -1, b: [], q: x => k.querySelector(x) }; mv.q('.mgtkr').onclick = () => mv.sahne?.tekrarGec();
    mv.q('.mgcik').onclick = () => $('gCik').click();
    TAK_L.forEach(t => mv.q('.mgtk').append(planKart(t)));
    try { mv.sahne = window.SAHA ? SAHA.ac(mv.q('canvas'), mv.q('.mgsahne'), { mini,olay: macOlay, saat: () => 0, kesme: macKesme, tekrar: macTekrar }) : null; } catch (e) { mv.sahne = null; } if (!mv.sahne) mv.q('.mgsahne').classList.add('yok');
    const kb = mv.q('.mgkam'), ky = () => { kb.textContent = '🎥'; kb.append(el('span', '', KAM[kamNo][1])); kb.setAttribute('aria-label', 'Kamera açısı: ' + KAM[kamNo][1]); if (mv.sahne) mv.sahne.kamera(KAM[kamNo][0]); }; kb.onclick = () => { kamNo = (kamNo + 1) % KAM.length; try { localStorage.setItem('bv_kadro_kam', KAM[kamNo][0]); } catch (e) {} ky(); yazi(KAM[kamNo][1] + ' kamerası', 'kisa', 900); }; ky(); mv.z = setInterval(macSaat, 100); mv.q('.mghiz').onclick = () => { const h = S().hiz || 1; yolla({ t: 'ayar', k: 'hiz', v: HIZ_L[(HIZ_L.indexOf(h) + 1) % HIZ_L.length] }); };
  }
  if (mv.sira !== s.sira) { mv.sira = s.sira; mv.b = s.macs.map(() => ({ L: [], p: null, e: 0, bn: 0, g: [0, 0], pg: null })); mv.sec = Math.max(0, s.macs.findIndex(m => m.a === benId || m.b === benId)); mv.cz = -1; mv.bitti = -1; }
  { const i = s.macs.findIndex(m => m.karar && (m.karar.v === benId || m.karar.v2 === benId)); if (i >= 0 && i !== mv.sec) mv.sec = i; }   // başka maçı izlerken sıra sana geldiyse kendi maçına dön
  s.macs.forEach((m, i) => { const b = mv.b[i]; if (!m.bant || m.bn === b.bn) return; b.bn = m.bn; b.L.push(m.bant); if (b.L.length > 10) b.L.shift(); if (i === mv.sec && mv.cz === i && mv.sahne) mv.sahne.parca(m.bant); });
  { const q = s.macs[mv.sec]; let k = JSON.stringify(q.mk); if (mv.cz !== mv.sec) macSec(s); else if (mv.mkiz !== k && mv.sahne && mv.sahne._.sev) k = mv.mkiz;   /* gol sevinci sürerken takım yeniden dizilmez: sevinç yarıda kesilip ekran donuyordu */ else if (mv.mkiz !== k && mv.sahne) { kadroDiz(q); mv.sahne.bant(mv.b[mv.sec], HIZLAR[s.format].gol); mv.kno = 0; } mv.mkiz = k; } mv.b.forEach((b,i) => { b.hiz = s.macs[i].ritim || s.hiz || 1; }); { let r = mv.kok.querySelector('.mgozet-rz'); if (!r) { r = el('div', 'mgozet-rz', '⏩ Önemli ana geçiliyor'); mv.kok.append(r); } r.hidden = !(s.ft === 'oyna' && s.macs[mv.sec].ozet && !s.macs[mv.sec].bitti); } mv.q('.mghiz').textContent = (s.hiz || 1) + 'x'; mv.q('.mghiz').hidden = !(s.macs.some(m => m.a === benId || m.b === benId) || host()); macBas(s); macKarar(s); macUst(s); if(mini){Kucuk.ciz(s,s.macs[0]);return;}degisCiz(s);
}
function macBas(s) {
  const D = mv.q('.mgbas'); if (s.ft === 'duduk') zarGoster(s); if (s.ft !== 'bas') { if (!D.hidden) { D.hidden = true; D.dataset.iz = ''; yazi(''); S_.duduk(); } return; }
  const m = s.macs[mv.sec], ben_ = s.bekle.includes(benId), bastim = s.bastu.includes(benId), iz = s.sira + '|' + mv.sec + '|' + s.bastu.length + bastim + '|' + m.tahmin?.[benId]+'|'+m.mini+'|'+m.secim; if (D.dataset.iz === iz) return; const ilk = D.dataset.mac !== s.sira + '|' + mv.sec; D.dataset.iz = iz; D.dataset.mac = s.sira + '|' + mv.sec; D.hidden = false; D.textContent = ''; D.classList.toggle('ilk', ilk); if (ilk) D.scrollTop = 0;
  const kalan = s.bekle.filter(id => !s.bastu.includes(id)).map(oyAd).join(', '), on = m.on;
  if (ben_ && !bastim && !m.mini && (m.a === benId || m.b === benId)) {
    const K = el('div', 'zarsec'), dg = (c, ad, ne, z) => { const b = el('button', 'b ' + c); b.type = 'button'; b.append(el('b', '', ad), el('small', '', ne)); b.onclick = () => { K.querySelectorAll('button').forEach(q => { q.disabled = true; }); S_.teklif(); yolla({ t: 'basla', z }); }; K.append(b); };
    dg('pri mgbasb', '▶ Sağlam başla', 'Takımın neyse o', 0); dg('zarb', '🎲 Zar at, başla', 'Takımın gücü şansa kalır', 1); D.append(K);
    /* risk açık yazsın: zarın altı yüzü ve ne yaptığı, yarı yarıya */
    const zb = K.querySelector('.zarb'), zy = el('span', 'zyuz'); for (let i = 1; i <= 6; i++) { const f = el('span', i > 3 ? 'iyi' : 'kotu'); f.append(el('i', '', ZAR_YUZ[i]), el('u', '', ZAR_NE[i].replace('!', ''))); zy.append(f); }
    zb.append(el('span', 'zrisk', '⚠ RİSKLİ · %50 güçlenir, %50 zayıflar'), zy); K.querySelector('.mgbasb').append(el('span', 'zrisk guven', '🛡 RİSKSİZ · güç değişmez')); zarMenu(K, iz.split('|').slice(0, 2).join('|')); if (s.bekle.length > 1) D.append(el('small', '', 'Bekleniyor: ' + kalan));
  } else if (ben_ && !bastim) { const b = el('button', 'b pri mgbasb', '▶ Maçı başlat'); b.type = 'button'; b.onclick = () => { b.disabled = true; S_.teklif(); yolla({ t: 'basla' }); }; D.append(b); if (s.bekle.length > 1) D.append(el('small', '', 'Bekleniyor: ' + kalan)); }
  else D.append(el('small', '', kalan + ' maçı başlatacak'));
  { const q = MAC_OLAY[m.olayNo]; if (q) { const e = el('div', 'macolay'); e.append(el('b', '', q.ad), el('span', '', q.ne)); D.append(e); } }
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
  if (s.ft === 'bas') { const fd = m.mk.flat().filter(k => (s.formda || []).includes(k[0])).map(k => kitle(P(k[0])[0])); yazi([m.ad || s.turAd, oyAd(m.a) + ' - ' + oyAd(m.b), MAC_OLAY[m.olayNo] ? MAC_OLAY[m.olayNo].ad + ': ' + MAC_OLAY[m.olayNo].ne : '', HAVA[m.hava].ad, 'Hakem ' + HAKEMLER[m.hakem].ad + ': ' + HAKEMLER[m.hakem].huy, ...(s.oy.filter(o => (o.id === m.a || o.id === m.b) && o.hoca).length ? ['📋 ' + [m.a, m.b].map(id => ((s.oy.find(o => o.id === id) || {}).hoca || {}).ad || '-').join(' - ')] : []), ...(fd.length ? ['🔥 Formda: ' + fd.join(', ')] : []), ...m.not], 'tur mb'); S_.tribun(); }
}
const anlik = () => { const b = mv.b[mv.sec]; return b && b.p != null ? b.p : -1; };
function macUst(s) {
  const m = s.macs[mv.sec], B = mv.b[mv.sec], K = mv.q('.mgsek'), g = mv.sahne && !m.bitti ? B.g : m.g, bend = m.a === benId ? 0 : m.b === benId ? 1 : -1, siz = [s.turNo, mv.sec, s.macs.map((x, i) => i === mv.sec ? g : x.g).join('|')].join(); 
  if (siz !== mv.siz) { mv.siz = siz; K.textContent = ''; K.append(el('strong', '', s.format === 'lig' ? s.turAd + ' / ' + s.turTop : m.ad || s.turAd)); if (s.macs.length > 1) [...s.macs.keys()].sort((x, y) => (s.macs[y].a === benId || s.macs[y].b === benId) - (s.macs[x].a === benId || s.macs[x].b === benId)).forEach(i => { const x = s.macs[i], b = el('button', 'sek' + (i === mv.sec ? ' on' : ''), oyAd(x.a) + ' ' + (i === mv.sec ? g : x.g).join('-') + ' ' + oyAd(x.b)); b.type = 'button'; b.onclick = () => { mv.sec = i; macCiz(S()); }; K.append(b); }); else (s.siradaki || []).forEach(x => K.append(el('span', 'sek', 'Sırada: ' + oyAd(x[0]) + ' - ' + oyAd(x[1])))); }
  const A_ = mv.q('.ta'), B_ = mv.q('.tb'); const mrl = id => ((s.oy.find(o => o.id === id) || {}).mor && !m.bitti ? ' 🔥' : ''); A_.textContent = oyAd(m.a) + mrl(m.a); B_.textContent = oyAd(m.b) + mrl(m.b); A_.style.setProperty('--r', takimRenk(m.a)); B_.style.setProperty('--r', takimRenk(m.b)); mv.q('.mgsk b').textContent = g.join(' - '); { const M = mv.q('.mgmom'), v = m.bitti || m.pen ? 0 : m.mom || 0; M.style.setProperty('--a', takimRenk(m.a)); M.style.setProperty('--b', takimRenk(m.b)); M.firstChild.style.width = 50 + v * 42 + '%'; M.classList.toggle('kor', Math.abs(v) > .55); } macEkPanel(s,m,bend); takvPanel(s,m,bend); kritikPanel(s, m, bend); mv.q('.mgalt').hidden = bend < 0 || !!m.pen; planKilit(s, m, bend);
  if (bend >= 0) { const tk = (ben() || {}).tk; mv.kok.querySelectorAll('.tkb').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === tk))); const dz = (ben() || {}).dz || 'denge'; mv.kok.querySelectorAll('.dzb').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.d === dz))); const e = m.en[bend], r = S().oy.find(o => o.id === (bend ? m.a : m.b)); mv.q('.mgen i').style.width = e + '%'; mv.q('.mgen').classList.toggle('az', e < 35); mv.q('.mgtk0').textContent = (e < 35 ? 'Takımın yoruldu, dinlendir. ' : 'Enerjin ' + Math.round(e) + '. ') + 'Rakip: ' + TAKTIK[r.tk][0] + ' ' + TAKTIK[r.tk][1]; }
  if (mv.sahne) { mv.sahne.seri(!!m.pen && !m.bitti); const dk = m.bitti || m.pen ? 0 : parseInt(B.dk != null ? B.dk : m.dk, 10) || 0, ok = [0, 1].map(t => dk >= 80 && g[t] < g[1 - t] && (!m.komut?.[t] || m.komut[t] === 'plan') && !['koru','yuklen'].includes(m.kritik?.[t]));
    mv.sahne.taktik([m.a, m.b].map((id, t) => { const o = s.oy.find(x => x.id === id) || {}, aktif = m.komut?.[t], T_ = TAKTIK[aktif] || TAKTIK[o.tk] || TAKTIK.dengeli; return { ikon: ok[t] ? '💀' : T_[0], ad: ok[t] ? 'Ölüm kalım' : T_[1], tk: ok[t] ? 'olum' : TAKTIK[aktif] ? aktif : o.tk || 'dengeli', dz: '', renk: takimRenk(id), takim: oyAd(id) }; }));
    const yeni = ok[0] ? 0 : ok[1] ? 1 : -1; if (yeni >= 0 && mv.olum !== s.sira + '|' + mv.sec + '|' + yeni) { mv.olum = s.sira + '|' + mv.sec + '|' + yeni; yazi('💀 ' + oyAd(yeni ? m.b : m.a) + ': ölüm kalım!', 'kisa', 2200); S_.kotu(); } }
  const p = m.bitti || !mv.sahne ? 1e9 : anlik(), ol = m.ol.filter(o => o[5] <= p + .05), pn = m.pen && m.pen.map(x => x.slice()); if (pn && B.gizle != null && !m.bitti) { const q = pn[B.gizle]; if (q.length > B.pn[B.gizle]) q[q.length - 1] = -1; }
  puanDurumu(s, g);
  const iz = [mv.sec, s.sira, ol.length, JSON.stringify(pn), s.gecmis.length,siz,m.sahaVeri?.join(),m.en?.join(),m.uyum?.[0].yuzde,m.uyum?.[1].yuzde,m.canliPlan?.join(),m.kritik?.join()].join(); if (iz === mv.iz) return; mv.iz = iz; const Q = mv.q('.mgbilgi'); Q.textContent = '';
  if (pn) { const d = el('div', 'mgpen'); pn.forEach((q, t) => { const x = el('p', '', oyAd(t ? m.b : m.a) + ' '); q.forEach(v => x.append(el('i', v < 0 ? '' : v ? 'v' : 'k'))); d.append(x); }); Q.append(d); }
  const ul = el('ul', 'mgol'), IK = { var: '📺', sari: '🟨', kirmizi: '🟥' }; ol.forEach(o => ul.append(el('li', o[1] ? 'sag' : '', (IK[o[3]] || '⚽') + ' ' + o[0] + "' " + P(o[2])[0] + (o[3] === 'var' ? ', iptal' : o[3] === 'kendi' ? ' (kendi kalesine)' : o[3] === 'kk' ? ' (şanslı gol)' : o[4] != null ? ' (asist ' + kitle(P(o[4])[0]) + ')' : '')))); Q.append(ul);
  if (m.sahaVeri && !m.mini) {
    const tablo = el('div', 'sahaistat');
    const [a,b] = m.sahaVeri.map((v,t)=>[...v,m.uyum?.[t]?.yuzde||0,Math.round(m.en[t])]);
    const bas = el('header');
    bas.append(el('b','',oyAd(m.a)), el('b','',oyAd(m.b)));
    tablo.append(bas);
    const plan = el('header');
    for (let t=0;t<2;t++) {
      const sec=m.kritik?.[t];
      const ad=!m.komutBitti && sec==='koru'?'Geri çekil':!m.komutBitti && sec==='yuklen'?'Yüklen':TAKTIK[m.canliPlan?.[t]]?.[1];
      plan.append(el('small','',ad||''));
    }
    tablo.append(plan);
    ['Topla oynama','Pas denemesi','Şut','Ceza sahası içi şut','Pas kesme','Kimya','Takım enerjisi'].forEach((ad,i) => {
      const oran = a[i]+b[i] ? a[i]/(a[i]+b[i]) : .5, ek = i > 0 && i < 5 ? '' : '%';
      const sat = el('div');
      sat.append(el('b','',a[i]+ek), el('span','',ad), el('b','',b[i]+ek));
      sat.style.setProperty('--pay',oran*100+'%');
      tablo.append(sat);
    });
    if (m.sutYerleri?.length) {
      const cv = document.createElement('canvas'), W = 600, Ht = 284;
      cv.width = W; cv.height = Ht;
      cv.style.cssText = 'width:100%;display:block;margin:14px 0 5px;border-radius:6px';
      cv.setAttribute('aria-label','Şutların sahadaki konumları');
      const c = cv.getContext('2d');
      c.fillStyle='#146353'; c.fillRect(0,0,W,Ht);
      c.strokeStyle='#bcf2db88'; c.lineWidth=2; c.strokeRect(10,10,580,264);
      c.beginPath(); c.moveTo(300,10); c.lineTo(300,274); c.stroke();
      c.beginPath(); c.arc(300,142,39,0,Math.PI*2); c.stroke();
      for(const x of [10,496]) c.strokeRect(x,75,94,134);
      for (const [t,x,z] of m.sutYerleri) {
        c.fillStyle=t?'#ffdc85':'#80ffe2'; c.strokeStyle='#041f2d'; c.lineWidth=3;
        c.beginPath(); c.arc(300+x*290/MOTOR.BX,142+z*132/MOTOR.BZ,8,0,Math.PI*2); c.fill(); c.stroke();
      }
      tablo.append(cv,el('small','','Şut haritası · En hızlı şut '+Math.max(...m.sutYerleri.map(q=>q[3]))+' km/sa'));
    }
    Q.append(tablo);
  }
  macBaslik(s,Q); if (s.format === 'lig') canliLig(s,Q,g);
  else if (s.gecmis.length) { const d = el('div', 'mggec'); s.gecmis.slice(m.bitti ? 0 : 0).forEach(q => d.append(el('p', '', q[0] + ': ' + oyAd(q[1]) + ' ' + q[3] + '-' + q[4] + ' ' + oyAd(q[2]) + (q[5] ? ' (pen. ' + q[5] + ')' : '')))); Q.append(d); }
}
/* sahne geçişi: atlanan dakikaların üstünden hızlı bir perde */
function macKesme(c) { if (!mv || !mv.sahne) return; const K = mv.q('.mgkes'), dk = typeof c.dk === 'number' ? c.dk + "'" : c.dk === 'Penaltı' ? '' : c.dk + "'"; if (!K) return; K.hidden = true; void K.offsetWidth; K.firstChild.textContent = dk; K.hidden = false; clearTimeout(mv.kz); mv.kz = setTimeout(() => { K.hidden = true; }, 620); }
function macTekrar(a) { if (!mv) return; mv.q('.mgtkr').hidden = !a; if (a) { yazi(''); } }
/* tek yazı kanalı: ekranda aynı anda bir mesaj durur. Önemli olan öne geçer, denk olan sıra bekler, küçük olan ekran doluysa hiç çıkmaz */
const YAZI_ON = { gol: 3, tur: 3, var: 3, kurt: 2, imza: 2, bant: 2 };
function yazi(t, c, ms, on) {
  if (!mv) return; const Y = mv.q('.mgyazi'), n = Date.now(); if (!t) { clearTimeout(mv.yzt); mv.yz = null; mv.yq = []; Y.textContent = ''; return; }
  on = on || YAZI_ON[(c || '').split(' ')[0]] || 1; if (on === 1 && ms) ms = Math.max(ms, 2000); const a = mv.yz && n < mv.yz.son ? mv.yz : null;
  if (a && (on < a.on || (on === a.on && n < a.en))) { if (on > 1) { (mv.yq ||= []).push([t, c, ms, on, n]); if (mv.yq.length > 3) mv.yq.shift(); } return; }
  Y.textContent = ''; const d = el('div', c || ''); (Array.isArray(t) ? t : [t]).forEach((x, i) => { if (x) d.append(el(i ? 'small' : 'b', '', x)); }); yaziRenk(d); Y.append(d); mv.yz = { on, en: n + (ms ? Math.min(ms, on === 1 ? 1200 : on === 2 ? 2200 : 1300) : 1300), son: ms ? n + ms : Infinity }; clearTimeout(mv.yzt);
  if (ms) mv.yzt = setTimeout(() => { if (!mv || !d.isConnected) return; d.remove(); mv.yz = null; const q = (mv.yq || []).filter(x => Date.now() - x[4] < 9000).sort((x, y) => y[3] - x[3] || x[4] - y[4]); mv.yq = q.slice(1); if (q[0]) yazi(...q[0].slice(0, 4)); }, ms);
}
/* maç saati: izlenen parçanın dakikasına göre */
function macSaat() { if(mv?.mini)return;
  const s = S(); if (!mv || !s || s.faz !== 'mac' || !s.macs[mv.sec]) return; const m = s.macs[mv.sec], b = mv.b[mv.sec], D = mv.q('.mgsk small'), p = anlik(); if (!mv.sahne) b.g = m.g.slice();
  /* yayın geride kalıp golü atladıysa skor yine o ana yetişsin (VAR sürerken bekle) */
  else if (!(Date.now() < mv.varda)) { let g = null; for (const x of b.L) { for (const e of x.ol) if (e.tip === 'gol' && !e.iptal && e.t <= p - .1) g = e.g; if (x.s <= p) g = x.g; } if (g && b.g && g[0] + g[1] > b.g[0] + b.g[1]) { b.g = g.slice(); macUst(s); } }
  const c = b.L.find(x => p >= x.t && p <= x.s) || b.L[b.L.length - 1], i = c && b.L.indexOf(c), o = c && c.kes && typeof c.dk === 'number' ? c.dk : i > 0 && typeof b.L[i - 1].dk === 'number' ? b.L[i - 1].dk : 1; D.textContent = m.bitti ? 'Bitti' : s.ft !== 'oyna' || !c ? 'Başlamadı' : typeof c.dk === 'number' ? Math.round(o + (c.dk - o) * Math.min(1, Math.max(0, (p - c.t) / Math.max(.1, c.s - c.t)))) + "'" : c.dk + (c.dk === 'Penaltı' ? '' : "'");
  const y = b.L.length ? b.L[b.L.length - 1] : null; if (m.bitti && mv.bitti !== s.sira + '|' + mv.sec && (!mv.sahne || !y || p >= y.s - .1)) { mv.bitti = s.sira + '|' + mv.sec; const w = kazT(m); if (mv.sonDuduk !== mv.bitti) { S_.duduk(); setTimeout(() => S_.duduk(), 420); } if (mv.sahne) mv.sahne.bitis(w,m.ad==='Final'); S_.tribun(); yazi([w < 0 ? 'Berabere' : oyAd(w ? m.b : m.a) + (s.format === 'kupa' ? (m.ad === 'Final' ? ' kupayı aldı' : ' tur atladı') : ' kazandı'), m.g.join(' - ') + (m.pen ? ', penaltılarla' : ''), ...(m.adam != null ? ['⭐ Maçın adamı: ' + P(m.adam)[0]] : []), ...(m.neden || []).map((x, i) => (i ? '' : (w < 0 ? 'Neden berabere? ' : 'Neden kazandı? ')) + x)], 'tur mb bit'); mv.q('.mgson').textContent = ''; macUst(s); }
  [0, 1].forEach(t => {   // skorun altındaki geri sayım: iki tarafa da görünür
    let c = mv.kok.querySelector('.takvsay.t' + t); const v = !m.bitti && !m.pen && m.tv && m.tv[t].v, g = v ? v[2] - (parseInt(D.textContent, 10) || 0) : 0; if (g <= 0) { c?.remove(); return; }
    if (!c || !c.classList.contains(v[0])) { c?.remove(); c = el('div', 'takvsay t' + t + ' ' + v[0]); c.style.setProperty('--r', takimRenk(t ? m.b : m.a)); c.append(el('i', '', TAKV[v[0]][0]), el('span')); mv.kok.append(c); } c.lastChild.textContent = Math.min(15, g) + ' dk'; });
  gerilim(s, m, m.dk); const pk = p + '|' + (m.karar && m.karar.no); if (m.karar) macKarar(s); if (Math.floor(p * 2) !== mv.pt) { mv.pt = Math.floor(p * 2); macUst(s); }
}
/* bandın o anına gelen olaylar */
function macOlay(e, f) {
  if (e.im && f && mv) {   // imza an: yıldızın adı büyük yazılır, tribün uğuldar
    const t = window.TARZ_AD && TARZ_AD[e.ts], p = f.o.p, q = { kafa: 'Herkesin üstünden aldı', cal: 'Nasıl geçti öyle', kurt: 'Bunu nasıl çıkardı', tarz: 'Tertemiz söktü aldı', sut: { trivela: 'Dış ayakla ne vurdu', fuze: 'Top mermi gibi gitti', falso: 'Köşeye kıvırdı', duran: 'Duran topun ustası' }[e.ts] || 'Ne vuruş' }[e.tip];
    if (t) { yazi([kitle(p[0]).toLocaleUpperCase(p[5] === 'Türkiye' ? 'tr' : 'en') + '!', t[0] + ' ' + t[1] + ' · ' + q], 'imza', 2800); S_.tribun(); S_.isik(); } }
  const s = S(); if (!mv || !s || s.faz !== 'mac') return; const m = s.macs[mv.sec], b = mv.b[mv.sec], ad = f ? kitle(f.o.p[0]) : '', an = (t, hf) => { const n = Date.now(); if (hf && n < (mv.anT || 0)) return; if (!hf) mv.anT = n + 1500; const K = mv.q('.mgson'); K.textContent = t; K.style.setProperty('--r', f ? takimRenk(f.takim ? m.b : m.a) : e.y != null ? takimRenk(e.y ? m.b : m.a) : '#fff'); }, tk = t => oyAd(t ? m.b : m.a);
  if (e.tip === 'gol' && e.inc) { mv.varda = Date.now() + 4600; const q = mv.sira, no = mv.sec, sonra = (ms, fn) => setTimeout(() => { if (mv && mv.sira === q && mv.sec === no) fn(); }, ms); S_.gol(); S_.tribun(); an(''); mv.kok.style.setProperty('--gr', takimRenk(e.y ? m.b : m.a)); yazi(['GOOOL!', f.o.p[0] + ' · ' + tk(e.y)], 'gol', 1300); golKarti(f.o.p, 'GOLÜ ATAN', 2600);
    sonra(1500, () => { S_.duduk(); yazi(['📺 VAR incelemesi', e.inc === 'kart' ? tk(1 - e.y) + ' VAR kartını açtı' : 'Hakem monitöre gidiyor'], 'tur', 900); });
    sonra(2400, () => varOdasi(m, e));
    sonra(4300, () => { if (e.iptal) { S_.kotu(); yazi(['GOL İPTAL', e.inc === 'ofsayt' ? '🚩 Ofsayt' : 'VAR kartı'], 'var', 1500); an('Gol iptal edildi'); } else { b.g = e.g.slice(); S_.iyi(); yazi(['GOL GEÇERLİ', 'Santraya'], 'gol ufak', 1500); } macUst(s); });
    return; }
  if (e.tip === 'gol') { macSelfi(m,e,f); if (!e.iptal) b.g = e.g.slice(); S_.gol(); S_.tribun(); an(''); mv.kok.style.setProperty('--gr', takimRenk(e.y ? m.b : m.a)); mv.gec = Date.now() + 2500; yazi(['GOOOL!', (e.kk === 2 ? f.o.p[0] + ' kendi kalesine' : e.kk ? 'Şanslı gol' : f.o.p[0] + ' ' + f.o.p[6]), (e.a >= 0 && !e.kk ? 'Asist: ' + P(m.mk[e.a > 6 ? 1 : 0][e.a % 7][0])[0] + ' · ' : '') + tk(e.y)], 'gol' + (ikonik(f.o.p) ? ' iko' : ''), 2500); golKarti(f.o.p, e.kk === 2 ? 'KENDİ KALESİNE' : e.kk ? 'ŞANSLI GOL' : 'GOLÜ ATAN', 3600); macUst(s); }
  else if (e.fr) { const k = e.tip === 'kirmizi'; setTimeout(() => { if (mv) { S_.duduk(); yazi([(k ? '🟥 ' : '🟨 ') + ad + ' formasını çıkardı', k ? 'İkinci sarıdan atıldı' : 'Hakem sarıyı gösterdi'], k ? 'var' : 'kisa', 1500); } }, 2550); }
  else if (e.tip === 'dok') S_.dok(); else if (e.tip === 'kon') S_.dok();
  else if (e.tip === 'cal') an(ad + (e.ok ? ({ makas: ' makasla geçti!', rulet: ' dönerek sıyrıldı!', bacak: ' bacak arasından attı!', elastik: ' elastikle geçti!', icecek: ' içeri çekti!', arkadan: ' arkadan geçirdi!', kacgoc: ' topu bir yandan, kendi öbür yandan!', topuk: ' topuğuyla üstünden aşırttı!', sombrero: ' şapka yaptı!', tabanla: ' tabanla çekip kaçtı!', feyk: ' vücut çalımıyla geçti!', sutfeyki: ' şut feykiyle geçti!', durkalk: ' dur-kalkla kaçtı!', kroket: ' kroketle sıyrıldı!' }[e.tur] || ' çalımladı!') : ' çalım denedi')); else if (e.tip === 'omuz') an(ad + ' omuz omuza'); else if (e.tip === 'kafa') { S_.pas(); if (e.oz) an(ad + ' kafaya çıktı'); }
  else if (e.tip === 'son') { S_.duduk(); setTimeout(() => S_.duduk(), 300); setTimeout(() => S_.duduk(), 620); mv.sonDuduk = s.sira + '|' + mv.sec; yazi('Maç bitti', 'kisa', 1100); }
  else if (e.tip === 'takv') takvAc(s, m, e);
  else if (e.tip === 'koz') { takvBuyuk(e.y ? m.b : m.a, 'k', '🧤', 'Son koz!', tk(e.y) + ' kalecisini de hücuma yolladı'); an(tk(e.y) + ' kalesini boş bıraktı!'); }
  else if (e.tip === 'bosat') { an('Kale boş, ' + ad + ' uzaktan vurdu!'); if (e.s !== 'gol') setTimeout(() => { if (mv) { S_.ah(); yazi([SALAK[e.lf], e.s === 'direk' ? 'Direkten döndü' : e.s === 'zayif' ? 'Vuruşu yolda kaldı' : 'Boş kaleyi bulamadı'], 'kisa', 2200); } }, 1900); }
  else if (e.tip === 'kartguc') { const id = e.y ? m.b : m.a; if (e.ilk) setTimeout(() => mv && takvBuyuk(id, e.k === 'gemi' ? 'k' : 'h', e.k === 'gemi' ? '🔥' : '⚔️', e.k === 'gemi' ? 'Gemileri Yak!' : 'Kart alevlendi!', tk(e.y) + (e.k === 'gemi' ? ' savunma kartını hücuma çevirdi' : ' geriye düştü, hücum kartı güçlendi')), 3200); }
  else if (e.tip === 'tel') { (m.telS ||= {})[e.y] = e.ok; yazi(['📞 ' + ad, e.ok ? 'Menajer sözünü tuttu, bu maç coşuyor!' : 'Menajer kandırdı, para yandı'], 'bant ' + (e.ok ? 's' : 'k'), 4800); an(ad + (e.ok ? ' menajer sözüyle coştu' : ' için verilen para yandı')); }
  else if (e.tip === 'takvson') { an(tk(e.y) + ' takviyesi bitti'); }
  else if (e.tip === 'uztac') { an('Uzun taç, ' + tk(e.y)); yazi(['Uzun taç!', ad + ' ceza sahasına atacak'], 'kisa', 1300); }
  else if (e.tip === 'ek') { S_.tribun(); yazi(['+' + e.dk, 'Uzatma dakikaları'], 'tur ek90', 1700); }
  else if (e.tip === 'ruh') { an(tk(e.y) + (e.h === 'isyan' ? ' yediği gole kızdı, bastırıyor!' : ' dağıldı!')); if (e.h === 'isyan') S_.tribun(); }
  else if (e.tip === 'huy') { an(tk(e.y) + ' artık ' + MOTOR.HUY[e.h]); yazi(['🔄 ' + tk(e.y), 'İkinci yarı: ' + MOTOR.HUY[e.h]], 'bant s', 4500); }
  else if (e.tip === 'yalpa') { if (e.dus) an(ad + ' yerde kaldı'); }
  else if (e.tip === 'verkac') an(ad + ' ver kaç yaptı'); else if (e.tip === 'oyala') { an(tk(f.takim) + ' zamana oynuyor'); yazi('⏳ ' + tk(f.takim) + ' zamana oynuyor', 'kisa', 1400); }
  else if (e.tip === 'sakat') { an('🩹 ' + ad + ' sakatlandı'); setTimeout(() => { if (mv) yazi(['🩹 ' + f.o.p[0], 'Sakatlandı: topallayacak, sonraki maç yok'], 'bant k', 4500); }, 900); }
  else if (e.tip === 'komik') { const t = { kacirdi: ad + ' topu elinden kaçırdı!', sektirdi: ad + ' kendi kalesine sektirdi!', kaydi: ad + ' ayağı kayıp yere serildi' }[e.tur]; an(t); yazi('🤦 ' + t, 'kisa', 1400); S_.kotu(); }
  else if (e.tip === 'pas') { S_[e.uz && e.tur !== 'el' ? 'vur' : 'pas'](); an(ad + ({ korner: { on: ' ön direğe kesti', arka: ' arka direğe kesti', yay: ' ceza yayına indirdi' }[e.ks] || ' korneri kullandı', orta: ' ortaladı', kesme: ' geriye çevirdi', kisatac: ' kısa taç kullandı', disayak: ' dış ayakla ortaladı', capraz: ' çapraz attı', ara: ' ara pası verdi', topuk: ' topuğuyla bıraktı', rabona: ' rabona yaptı', degaj: ' uzun vurdu', uzuntac: e.iyi > 1 ? ' tam yerine attı!' : e.iyi ? ' kalabalığa attı' : ' kısa attı, rakip kaptı!', el: ' eliyle oyuna soktu' }[e.tur] || ' pas verdi'), !e.tur); } else if (e.tip === 'sut') { an(ad + (e.kafa ? ' kafayı vurdu' : e.tur === 'fuze' ? ' füze gönderdi!' : e.tur === 'plase' ? ' plase vurdu' : e.tur === 'asirtma' ? ' aşırttı' : e.tur === 'frikik' ? ' frikiği kullandı' : e.tur === 'vole' ? ' voleyi yapıştırdı!' : e.tur === 'rovesata' ? ' röveşata çekti!' : e.tur === 'rabona' ? ' rabona vurdu!' : { trivela: ' dış ayakla vurdu!', savruk: ' topu savurdu!', tavan: ' tavana vurdu!', burun: ' burunla dürttü', yer: ' yerden çaktı', topuk: ' topukla dokundu!' }[e.tur] || ' vurdu')); S_.vur(e.tur === 'fuze'); }
  else if (e.tip === 'ofsayt') { an(ad + ' ofsayt'); yazi(['🚩 OFSAYT', ad + ' önde kaldı'], 'kisa', 2400); S_.duduk(); }
  else if (e.tip === 'kurt') { if (!e.sakin) { an(ad + (e.tut ? ' topu tuttu' : ' çeldi')); if (e.oz && !e.im) { yazi(['🧤 KURTARDI!', ad + ' ' + f.o.p[6]], 'kurt', 2600); S_.isik(); } else { S_.pas(); if (m.pen) yazi(ad + ' kurtardı!', 'kisa', 1300); } S_.ah(); } } else if (e.tip === 'direk') { an('Direk!'); yazi('💥 DİREK!', 'kurt', 2000); S_.direk(); S_.ah(); }
  else if (e.tip === 'ciftayak') { const ag = f && karakter(f.o.p) === 'agresif'; an('🦵 ' + ad + ' çift ayak daldı!'); yazi(['🦵 Çift ayak!', ad + (ag ? ' yine sinirine yenildi' : ' çok sert girdi')], 'bant k', 2200); } else if (e.tip === 'sedye') { an('🚑 ' + ad + ' sedyeyle çıkıyor'); setTimeout(() => { if (mv) yazi(['🚑 Ağır sakatlık', ad + ' sedyeyle çıkıyor, yerine yedek girecek'], 'bant k', 5000); }, 1500); } else if (e.tip === 'yedek') an('🔁 ' + ad + ' yerine yedek oyunda'); else if (e.tip === 'kes') an(ad + ' araya girdi'); else if (e.tip === 'kay') an(ad + ' kayarak girdi'); else if (e.tip === 'blok') an(ad + ' önüne yattı');
  else if (e.tip === 'faul') { S_.duduk(); an(ad + ' faul yaptı'); yazi(e.pen ? ['PENALTI!', tk(1 - f.takim) + ' kullanacak'] : ['FAUL', ad + ' yaptı, top ' + tk(1 - f.takim) + ' takımında'], e.pen ? 'bant k' : 'kisa', e.pen ? 2600 : 2200); }
  else if (e.tip === 'sari' || e.tip === 'kirmizi') { const k = e.tip === 'kirmizi'; setTimeout(() => { if (mv) { yazi([(k ? '🟥 ' : '🟨 ') + f.o.p[0], k ? (e.iki ? 'İkinci sarıdan atıldı, ' : 'Kırmızı kart, ') + 'sonraki maç da yok' : 'Sarı kart'], k ? 'var' : 'bant sr', 4500, 2); if (k) S_.kotu(); } }, 900); }
  else if (e.tip === 'korner') { an('Korner, ' + tk(e.y)); yazi(e.gk ? ['Son korner!', 'Kaleci de çıkıyor'] : ['KORNER', tk(e.y) + ' kullanacak'], 'kisa', 2200); } else if (e.tip === 'aut') { an('Aut'); if (e.sut) S_.ah(); } else if (e.tip === 'tac') an('Taç, ' + tk(e.y));
  else if (e.tip === 'korsec') yazi([KORAD[e.ks] + '!', e.sv === 'kontra' ? tk(1 - e.y) + ' kontraya adam bıraktı' : e.tut ? tk(1 - e.y) + ' bunu bekliyordu' : 'Savunma ters köşede'], 'kisa', 2400);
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
  if (mv.kno !== k.no) { mv.kno = k.no; mv.kac = 0; if (mv.kzn !== k.no) { mv.kzn = k.no; mv.kzt = Date.now(); } if (m.pen) { b.gizle = k.y; b.pn = m.pen.map(p => p.length); } if (mv.sahne) mv.sahne.karar(k); }
  if (mv.kac || (mv.sahne && !mv.sahne.hazir() && Date.now() - mv.kzt < (k.v === benId || k.v2 === benId ? 7000 : 12000))) return;   // sahne takılsa da seçenek mutlaka gelir
  mv.kac = 1; mv.q('.mgson').textContent = ''; D.hidden = false; D.textContent = ''; const vur = k.v === benId, ad = kitle(P(m.mk[k.y][k.kim % 7][0])[0]), bas = { pen: 'Penaltı', fk: 'Serbest vuruş', karsi: 'Karşı karşıya', korner: 'Korner' }[k.tip];
  const at = (b_, v) => { b_.classList.add('sec4'); D.querySelectorAll('button').forEach(x => { x.disabled = true; }); S_.teklif(); yolla({ t: 'karar', no: k.no, v }); };
  if (k.tip === 'korner') {
    const L = vur ? [['on', 'Ön direk', 'Hızlı kesme'], ['arka', 'Arka direk', 'Uzun top, kafa'], ['pen', 'Penaltı noktası', 'Kalabalığa'], ['yay', 'Ceza yayı', 'Uzaktan şut'], ['kisa', 'Kısa korner', 'Güvenli pas']] : k.v2 === benId ? [['adam', 'Adam adama', 'Direkleri tutar'], ['alan', 'Alan savunması', 'Ortayı ve yayı tutar'], ['kontra', 'Kontraya bırak', 'İki kişi ileride bekler']] : null;
    D.append(el('b', 'krb', vur ? 'Korner: nereye kesilsin?' : L ? 'Korner savunması: nasıl duralım?' : 'Korner, menajerler seçiyor')); if (!L) return; yolla({ t: 'karar', no: k.no, hz: 1 }); S_.kart();
    const g = el('div', 'krkor'), c = el('div', 'krs'); c.append(el('i')); c.firstChild.style.animationDuration = KARAR_MS / 1000 + 's'; L.forEach(([v, ad_, ne]) => { const q = el('button'); q.type = 'button'; q.className = 'kr-' + v; q.innerHTML = korCiz(v); q.append(el('b', '', ad_), el('small', '', ne)); q.onclick = () => at(q, v); g.append(q); }); D.append(g, c); return;
  }
  if (!vur && k.tip === 'pen' && k.v2 === benId) {   // penaltıda kaleci sensin: yalnız yön seçilir
    yolla({ t: 'karar', no: k.no, hz: 1 }); S_.kart();
    const bs_ = el('div', 'krbas'); bs_.append(el('em', '', 'Penaltı: kaleci sensin'), el('b', 'krb', 'Ne tarafa atlıyorsun?'), el('small', '', 'Doğru tarafı bilirsen büyük ihtimalle kurtarırsın.'));
    const c_ = el('div', 'krs'); c_.append(el('i')); c_.firstChild.style.animationDuration = KARAR_MS / 1000 + 's'; const g_ = el('div', 'krk tek');
    [-1, 0, 1].forEach(x => { const q = el('button'); q.type = 'button'; const yer = ['Sola atla', 'Ortada kal', 'Sağa atla'][x + 1]; q.setAttribute('aria-label', yer); q.append(el('i', '', '🧤'), el('span', '', yer)); q.onclick = () => at(q, { x, y: 0 }); g_.append(q); });
    D.append(bs_, g_, el('u', 'krcim'), c_); return;
  }
  if (!vur) { D.append(el('b', 'krb', bas + ', ' + ad + ' vuracak')); return; }
  /* şut seçimi: büyük kale, altı bölge. Her bölgede adı ve tuşu; üstüne gelince top oraya konar */
  yolla({ t: 'karar', no: k.no, hz: 1 }); S_.kart();
  const bs = el('div', 'krbas'); bs.append(el('em', '', bas), el('b', 'krb', ad + ', nereye vuruyor?'), el('small', '', 'Bir bölge seç. Süre biterse rastgele vurulur.'));
  const c = el('div', 'krs'); c.append(el('i')); c.firstChild.style.animationDuration = KARAR_MS / 1000 + 's'; const g = el('div', 'krk');
  [1, 0].forEach(y => [-1, 0, 1].forEach(x => { const q = el('button'); q.type = 'button'; const yer = ['Sol', 'Orta', 'Sağ'][x + 1], kat = y ? 'üst' : 'alt'; q.setAttribute('aria-label', yer + ' ' + kat); q.append(el('i', '', '⚽'), el('span', '', yer + ' ' + kat)); q.onclick = () => at(q, { x, y }); g.append(q); })); D.append(bs, g, el('u', 'krcim'), c);
}
/* korner seçeneğinin küçük saha çizimi: top nereden nereye gidecek, takım nasıl duracak */
function korCiz(v){
  const nok = (x, y, c, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 3.4) + '" fill="' + c + '" stroke="#06231d" stroke-width="1.2"/>';
  const HEDEF = { on: [38, 16], arka: [64, 15], pen: [50, 28], yay: [50, 52], kisa: [17, 19] }, h = HEDEF[v];
  let ic = '<rect width="100" height="66" rx="8" fill="#2f9d5c"/><path d="M20 4v36h60V4M36 4v13h28V4" fill="none" stroke="#fff" stroke-width="1.6" opacity=".75"/><path d="M38 40q12 11 24 0" fill="none" stroke="#fff" stroke-width="1.6" opacity=".75"/><path d="M4 4h92" stroke="#fff" stroke-width="1.6"/><path d="M40 4V1h20v3" fill="none" stroke="#fff" stroke-width="2.4"/>';
  if (h) ic += '<circle class="kr-halka" cx="' + h[0] + '" cy="' + h[1] + '" r="10" fill="#ffd43f55" stroke="#ffd43f" stroke-width="2"/><path class="kr-yol" d="M5 5Q' + (v === 'kisa' ? '6 18' : (h[0] * .45) + ' ' + (h[1] + 16)) + ' ' + h[0] + ' ' + h[1] + '" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 5"/>' + nok(5, 5, '#fff', 4) + nok(h[0], h[1], '#ffd43f', 4.5);
  else if (v === 'adam') [[37, 15], [52, 24], [64, 16], [46, 36]].forEach(([x, y]) => { ic += nok(x, y, '#ff6b4a') + nok(x + 7, y + 2, '#4ea3ff'); });
  else if (v === 'alan') [[36, 13], [50, 13], [64, 13], [50, 27]].forEach(([x, y]) => { ic += '<circle cx="' + x + '" cy="' + y + '" r="9" fill="#4ea3ff55" stroke="#9fd0ff" stroke-dasharray="3 3"/>' + nok(x, y, '#4ea3ff'); });
  else ic += nok(40, 16, '#4ea3ff') + nok(55, 20, '#4ea3ff') + '<path class="kr-yol" d="M34 46v14M66 46v14M30 56l4 5 4-5M62 56l4 5 4-5" fill="none" stroke="#ffd43f" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 4"/>' + nok(34, 46, '#4ea3ff', 4.5) + nok(66, 46, '#4ea3ff', 4.5);
  return '<svg class="krsvg" viewBox="0 0 100 66" aria-hidden="true">' + ic + '</svg>';
}
(function () {
  const c = document.createElement('style'); c.textContent = `
.mgkarar:has(.krkor){z-index:60!important;padding:14px 16px!important;border-radius:28px!important;background:linear-gradient(160deg,#1b2458f7,#0c1330fa)!important;box-shadow:0 0 0 3px #ffce4f,0 22px 50px #000c!important}
.mgkarar:has(.krkor) .krb{color:#ffe58a;text-transform:uppercase;font-style:italic;text-shadow:0 3px 0 #0008}
.mgkarar .krkor{gap:12px!important;flex-wrap:wrap;justify-content:center}
.mgkarar .krkor button{display:flex!important;flex-direction:column!important;align-items:center!important;gap:5px;width:clamp(112px,15vw,170px);padding:8px 8px 10px!important;border:3px solid #fff3!important;border-radius:18px!important;color:#fff!important;text-align:center!important;cursor:pointer;background:var(--kr)!important;box-shadow:0 8px 18px #0008;transition:transform .15s}
.mgkarar .krkor button:hover,.mgkarar .krkor button:focus-visible,.mgkarar .krkor button.sec4{transform:translateY(-7px) scale(1.05);border-color:#fff!important;box-shadow:0 0 26px #ffce4f}
.mgkarar .krkor button b{font:800 18px/1.1 var(--m-fb);color:#fff}.mgkarar .krkor button small{font-weight:800;font-size:13px;color:#fff;opacity:.92}
.mgkarar:has(.krk){z-index:60!important;padding:16px 18px 18px!important;border-radius:28px!important;background:linear-gradient(165deg,#1b2458f5,#0c1330fa)!important;box-shadow:0 0 0 3px #ffce4f,0 24px 60px #000d!important;gap:10px}
.mgkarar .krbas{display:flex;flex-direction:column;align-items:center;gap:3px}.mgkarar .krbas em{font:800 15px var(--m-fb);font-style:normal;text-transform:uppercase;letter-spacing:.14em;padding:4px 18px;border-radius:99px;background:linear-gradient(90deg,#ff5478,#ff8a3d);color:#fff}.mgkarar .krbas .krb{font:italic 800 clamp(24px,4.2vh,36px)/1.1 var(--m-fb);text-transform:uppercase;color:#fff;text-shadow:0 3px 0 #0009}.mgkarar .krbas small{font-weight:800;font-size:13px;color:#bfd4ff}
.mgkarar:has(.krk) .krk{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:6px!important;width:min(640px,86vw)!important;padding:8px 8px 0!important;border:10px solid #fff!important;border-bottom:0!important;border-radius:14px 14px 0 0!important;box-shadow:0 0 22px #ffffff55;background:repeating-linear-gradient(45deg,#ffffff24 0 1px,transparent 1px 12px),repeating-linear-gradient(-45deg,#ffffff24 0 1px,transparent 1px 12px),linear-gradient(#0c2a3c,#10404a)!important}
.mgkarar:has(.krk) .krk button{position:relative;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:clamp(78px,13vh,120px)!important;border:3px dashed #ffffff66!important;border-radius:16px!important;background:#ffffff12!important;color:#fff;transition:transform .14s,background .14s}
.mgkarar .krk button>i{font-style:normal;font-size:40px;line-height:1;opacity:.25;filter:grayscale(1);transition:opacity .15s,transform .2s}.mgkarar .krk button>span{font:800 18px var(--m-fb);text-transform:uppercase;text-shadow:0 2px 0 #000a}
.mgkarar:has(.krk) .krk button:not(:disabled):hover,.mgkarar:has(.krk) .krk button.sec4{background:linear-gradient(#ffd43f,#f29f05)!important;border:3px solid #fff!important;color:#2b1700;transform:scale(1.04);box-shadow:0 0 28px #ffce4f;opacity:1}.mgkarar .krk button:hover>i,.mgkarar .krk button.sec4>i{opacity:1;filter:none;transform:scale(1.25) rotate(20deg)}.mgkarar .krk button:hover>span,.mgkarar .krk button.sec4>span{text-shadow:none;color:#2b1700}
.mgkarar .krcim{display:block;width:min(700px,92vw);height:12px;margin-top:-10px;border-radius:99px;background:linear-gradient(90deg,transparent,#3dbb6e 12% 88%,transparent)}
.mgkarar:has(.krk) .krs{width:min(640px,86vw);height:12px;border-radius:99px}.mgkarar:has(.krk) .krs i{background:linear-gradient(90deg,#3dffc8,#ffd43f,#ff5478)}
.krsvg{width:100%;height:auto;display:block}.krkor button:hover .kr-yol{animation:kryol .5s linear infinite}@keyframes kryol{to{stroke-dashoffset:-20}}
.kr-on,.kr-adam{--kr:linear-gradient(165deg,#ff8a3d,#b5430f)}.kr-arka,.kr-alan{--kr:linear-gradient(165deg,#8b62ff,#3d2290)}.kr-pen,.kr-kontra{--kr:linear-gradient(165deg,#ff5478,#9c1b3c)}.kr-yay{--kr:linear-gradient(165deg,#2f8cff,#123f8f)}.kr-kisa{--kr:linear-gradient(165deg,#12c796,#07634b)}
.mgozet-rz{position:absolute;left:50%;top:92px;transform:translateX(-50%);z-index:20;padding:6px 18px;border-radius:99px;font:800 15px var(--m-fb);color:#fff;background:linear-gradient(90deg,#7b4dff,#2f8cff);box-shadow:0 6px 18px #0008;pointer-events:none}`;
  document.head.append(c);
})();
/* sonuç ekranındaki tablo */
function macTablo(s) {
  const t = el('table', 'ligt'), h = el('tr'), lig = s.format === 'lig', hes = new Map(puanHesap(s, s.gecmis, s.puan).map(q => [q.id, q]));
  [lig ? '#' : 'Derece', 'Menajer', ...LIG_SUTUN.map(k => k[0]), 'Kadro', 'Maç', 'Toplam', 'Kasa'].forEach((x, i) => { const th = el('th', '', x); if (i > 1 && i < 9) th.title = LIG_SUTUN[i - 2][1]; h.append(th); }); t.append(h);
  s.tablo.forEach((r, i) => { const q = hes.get(r.id), y = el('tr', r.id === benId ? 'ben' : ''); [i + 1 + '.', oyAd(r.id), ...LIG_SUTUN.map(k => k[2](q)), r.kp, r.mp, r.kp + r.mp, r.para].forEach(x => y.append(el('td', '', x))); t.append(y); }); const box=el('div');box.append(t);macBaslik(s,box);return box;
}
document.head.append(Object.assign(document.createElement('style'), { textContent: `
table.ligt{font-variant-numeric:tabular-nums;width:100%}table.ligt th,table.ligt td{padding:5px 7px;text-align:center}table.ligt td:nth-child(2),table.ligt th:nth-child(2){text-align:left}table.ligt td:nth-child(11){font-weight:900;color:#ffd45a}
.mgpbas{display:none}.mgpk u:not(:nth-of-type(7)){display:none}
.mg.mg.mg.mg.pc:not(.pcbl) .mgpd{width:430px}
.mg.mg.mg.mg.pc:not(.pcbl) .mgpd>.mgpbas,.mg.mg.mg.mg.pc:not(.pcbl) .mgpd>.mgpk{display:grid;grid-template-columns:20px minmax(0,1fr) repeat(7,27px) 46px;column-gap:0;align-items:center;justify-items:center;padding:0 6px}
.mg.mg.mg.mg .mgpd>.mgpbas>*{font:800 12px/20px var(--m-fb);color:#ffd966;opacity:1;background:none;min-width:0;width:auto;height:auto;text-decoration:none;margin:0}
.mg.mg.mg.mg.pc .mgpd>.mgpk>u{display:block;order:0;font:800 15px/31px var(--m-fb);opacity:1;text-decoration:none}
.mg.mg.mg.mg.pc .mgpd>.mgpk>u:nth-of-type(7){color:#7ef0a8;font-size:17px}
.mg.mg.mg.mg.pc .mgpd>.mgpk>span,.mg.mg.mg.mg.pc .mgpd>.mgpbas>span{justify-self:start;padding-left:5px;max-width:100%}
.mg.mg.mg.mg.pc .mgpd>.mgpk>b{order:0;min-width:0;justify-self:end}
.mg.pc:not(.pcbl) .mgpd::before{display:none}
.mg.mg.mg.mg.pc .mgpd>.mgpk>u:nth-of-type(2){color:#62f09a}.mg.mg.mg.mg.pc .mgpd>.mgpk>u:nth-of-type(3){color:#ffd45a}.mg.mg.mg.mg.pc .mgpd>.mgpk>u:nth-of-type(4){color:#ff7b6b}
.mg.mg.mg.mg .mgpd>.mgpbas>u:nth-of-type(2){color:#062b17;background:#62f09a;border-radius:6px 6px 0 0;width:22px}.mg.mg.mg.mg .mgpd>.mgpbas>u:nth-of-type(3){color:#3a2900;background:#ffd45a;border-radius:6px 6px 0 0;width:22px}.mg.mg.mg.mg .mgpd>.mgpbas>u:nth-of-type(4){color:#3d0a05;background:#ff7b6b;border-radius:6px 6px 0 0;width:22px}
.mg.mg.mg.mg.pc .mgpd>.mgpk>u.zip{animation:pzip .7s cubic-bezier(.2,1.8,.4,1)}
table.ligt th:nth-child(4),.ptbr.bas span:nth-child(4){color:#62f09a}table.ligt th:nth-child(5),.ptbr.bas span:nth-child(5){color:#ffd45a}table.ligt th:nth-child(6),.ptbr.bas span:nth-child(6){color:#ff7b6b}
table.ligt td:nth-child(4),.ptbr:not(.bas)>span:nth-child(4){color:#62f09a}table.ligt td:nth-child(5),.ptbr:not(.bas)>span:nth-child(5){color:#ffd45a}table.ligt td:nth-child(6),.ptbr:not(.bas)>span:nth-child(6){color:#ff8f80}` }));

/* kadrolar hazır ekranı: forma, diziliş, komik anlar */
function ayarPaneli(s) {
  const o = s.oy.find(x => x.id === benId); if (!o) return null; let P_ = $('mAyar');
  if (!P_) { P_ = el('div', 'mayar'); P_.id = 'mAyar'; }
  const iz = [o.forma, o.dz, o.tk, s.komik].join(); if (P_.dataset.iz === iz) return P_; P_.dataset.iz = iz; P_.textContent = '';
  const grup = (baslik, c) => { const g = el('div', 'mag'); g.append(el('h3', '', baslik)); const k = el('div', c); g.append(k); P_.append(g); return k; };
  const F = grup('Forman', 'maf'); [['', 'Kendi rengin'], ...Object.entries(FORMALAR).map(([k, f]) => [k, f[0]])].forEach(([k, ad]) => { const b = el('button', 'fb'); b.type = 'button'; const f = FORMALAR[k], c = f ? f[1] : TK_RENK[Math.max(0, s.oy.indexOf(o)) % 8], d = f ? f[2] : c, i = el('i'); i.style.background = !f ? c : { yari: `linear-gradient(90deg,${c} 50%,${d} 50%)`, cizgi: `repeating-linear-gradient(90deg,${c} 0 7px,${d} 7px 13px)`, bant: `linear-gradient(${c} 0 26%,${d} 26% 46%,${c} 46%)`, kol: `linear-gradient(90deg,${d} 0 16%,${c} 16% 84%,${d} 84%)`, duz: c }[f[4]]; b.append(i, el('span', '', ad)); b.setAttribute('aria-pressed', String((o.forma || '') === k)); b.onclick = () => { S_.teklif(); yolla({ t: 'ayar', k: 'forma', v: k }); }; F.append(b); });
  const kilit = (ben() || {}).planli; if (kilit) { const L = grup('Oyun planın', 'maki'); L.append(planOzet(ben())); }
  const T = kilit ? el('div') : grup('Oyun planın (maçta da değiştirebilirsin)', 'mapl'); TAK_L.forEach(t => { const b = planKart(t); b.setAttribute('aria-pressed', String((o.tk || 'dengeli') === t)); T.append(b); });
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
  planSor(() => macKartlari(() => { const A = H.acik; A.faz = 'kadro'; A.hazir = A.oy.filter(o => o.bot).map(o => o.id); gec(120000, macGunu); }));   // gerçek oyundaki gibi: maç kartı, sonra kadrolar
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
.zarsec{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}.zarsec button{display:grid;gap:4px;justify-items:center;align-content:center;min-height:74px;min-width:250px;padding:10px 24px;font-size:20px}.zarsec small{background:none;padding:0;font-size:13px;color:inherit;opacity:.85}.zarb{background:#5b3fa0;color:#fff;box-shadow:0 10px 26px rgba(0,0,0,.4)}.zargos{position:absolute;inset:0;z-index:40;display:flex;gap:clamp(24px,8vw,120px);align-items:center;justify-content:center;background:rgba(6,20,24,.72);color:#fff;animation:zgel .3s}.zark{display:grid;justify-items:center;gap:6px;min-width:240px;padding:22px 28px;border-radius:28px;background:rgba(6,22,24,.9);box-shadow:inset 0 5px 0 var(--r)}.zark b{font-size:24px}.zark i{font-style:normal;font-size:150px;line-height:1}.zark i.don{animation:zdon .52s linear infinite}.zark i.iyi{color:#8ff0a8;animation:zvur .5s}.zark i.kotu{color:#ff9d8a;animation:zvur .5s}.zark span{font-size:21px;font-weight:800}@keyframes zgel{from{opacity:0}}@keyframes zdon{50%{transform:rotate(180deg) scale(.86)}to{transform:rotate(360deg)}}@keyframes zvur{0%{transform:scale(1.5)}60%{transform:scale(.94)}}.takvs{position:absolute;right:14px;bottom:12px;z-index:6;display:flex;gap:10px}.tkv{border:0;border-radius:20px;min-width:176px;padding:10px 14px;display:grid;grid-template-columns:auto 1fr;gap:0 10px;align-items:center;text-align:left;font-family:inherit;color:#fff;background:#b1402f;box-shadow:0 8px 20px rgba(0,0,0,.35);cursor:pointer}.tkv.s{background:#2b63a8}.tkv.k{background:#6b3fa0}.takvbuyuk.k{background:linear-gradient(90deg,transparent,#6b3fa0 22%,#6b3fa0 78%,transparent)!important}.tkv i{font-style:normal;font-size:28px;grid-row:1/3}.tkv b{font-size:15px}.tkv small{font-size:12px;opacity:.9}.tkv:disabled{filter:saturate(.35) brightness(.7);cursor:default}.tkv.acik:disabled{filter:none;box-shadow:0 0 0 4px #ffe08a}.takvbuyuk{position:absolute;left:0;right:0;top:34%;z-index:30;display:flex;gap:18px;align-items:center;justify-content:center;padding:18px;color:#fff;background:linear-gradient(90deg,transparent,#b1402f 22%,#b1402f 78%,transparent);animation:tkgel 2.3s both;pointer-events:none}.takvbuyuk.s{background:linear-gradient(90deg,transparent,#2b63a8 22%,#2b63a8 78%,transparent)}.takvbuyuk i{font-style:normal;font-size:64px;animation:zvur .6s}.takvbuyuk b{font-size:34px}.takvbuyuk span{font-size:22px;font-weight:800}@keyframes tkgel{0%{transform:translateX(-60%);opacity:0}14%,82%{transform:none;opacity:1}100%{transform:translateX(50%);opacity:0}}.takvsay{position:absolute;top:104px;left:calc(50% - 150px);z-index:12;display:flex;gap:6px;align-items:center;padding:5px 12px;border-radius:99px;background:#b1402f;color:#fff;font-weight:800;font-size:15px;box-shadow:0 0 0 2px var(--r)}.takvsay.s{background:#2b63a8}.takvsay.t1{left:auto;right:calc(50% - 150px)}.takvsay i{font-style:normal}.mgbasb{font-size:20px;min-height:58px;padding:0 34px;width:auto;box-shadow:0 10px 26px rgba(0,0,0,.4)}.mgbas small{background:rgba(6,22,24,.82);color:#fff;border-radius:99px;padding:6px 14px;font-weight:800;text-align:center}
.mgsahne.yok{height:150px;background:repeating-linear-gradient(90deg,#1b7045 0 40px,#17633c 40px 80px)}
.mgdeg{position:absolute;left:14px;top:64px;z-index:7;width:300px;display:grid;gap:8px}.degk{justify-self:start;border:0;border-radius:18px;padding:10px 16px;display:grid;gap:1px;text-align:left;font:inherit;cursor:pointer;color:#fff;background:rgba(6,22,24,.85);box-shadow:0 8px 20px rgba(0,0,0,.35)}.degk b{font-size:15px}.degk small{font-size:12px;opacity:.85}.degk.uyar{background:#b1402f}.degl{display:grid;gap:5px;padding:10px;border-radius:18px;background:rgba(6,22,24,.93);color:#fff;box-shadow:0 12px 28px rgba(0,0,0,.4)}.degl p{margin:0 4px 4px;font-weight:800;font-size:13.5px}.degl button{display:flex;align-items:center;gap:8px;border:0;border-radius:12px;padding:7px 12px;background:#1c3b41;color:#fff;font:inherit;text-align:left;cursor:pointer}.degl button:hover{background:#28525a}.degl span{flex:1;min-width:0}.degl span b{display:block;font-size:14px}.degl span small{font-size:12px;opacity:.85}.degl strong{font-size:22px;min-width:38px;text-align:right}.degl .iyi strong{color:#8ff0a8}.degl .kotu strong{color:#ff9d8a}
.mgson{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);max-width:60%;background:rgba(6,22,24,.88);color:#fff;border-radius:99px;border-left:14px solid var(--r,#fff);padding:8px 20px 8px 14px;font-weight:800;font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mgson:empty{display:none}
.mgsahne:has(.mgyazi div) .mgtkp{opacity:0}.mgyazi{position:absolute;inset:0;display:flex;justify-content:center;pointer-events:none;z-index:2}
.mgyazi div{align-self:flex-start;margin-top:14px;text-align:center;border-radius:22px;padding:10px 24px;background:rgba(6,22,24,.84);color:#fff;animation:hkm .45s cubic-bezier(.2,1.7,.4,1) backwards;max-width:92%}
.mgyazi b{display:block;font-family:var(--m-fb);font-size:clamp(20px,5.4vw,34px);line-height:1.05}.mgyazi small{font-weight:800;font-size:15px}
@keyframes kesg{0%{transform:translateX(-115%) skewX(-14deg)}42%,58%{transform:translateX(0) skewX(-14deg)}100%{transform:translateX(115%) skewX(-14deg)}}
.mgkes{position:absolute;inset:0 -14%;z-index:4;pointer-events:none;background:linear-gradient(90deg,transparent,#123c36 8%,#1fb6a6 50%,#123c36 92%,transparent);display:grid;place-items:center;animation:kesg .6s cubic-bezier(.6,.1,.4,.9) both}.mgkes[hidden]{display:none}.mgkes b{transform:skewX(14deg);font-family:var(--m-fb);font-size:40px;color:#fff}
.mg .mgsahne button.mgtkr{z-index:12;bottom:22%;pointer-events:auto;cursor:pointer;border:none;animation:none}
.sahakomut{position:absolute;left:12px;top:12px;z-index:8;pointer-events:auto;font:700 14px/1.2 Bahnschrift,system-ui,sans-serif}
.sahakomut button{font:inherit;color:#f6fbff;background:#0b2135f5;border:1px solid #9ecae76b;border-radius:10px;cursor:pointer}
.sahakomut .komutac{display:flex;gap:10px;align-items:center;position:relative;overflow:hidden;padding:9px 13px 10px}
.komutac i{display:none;font-style:normal;color:#102b39;background:#bcf3ea;padding:2px 6px;border-radius:4px}
.komutac b{color:#95ebcf;font-size:.86em}
.komutac:after{content:'';position:absolute;bottom:0;left:0;height:3px;width:var(--enerji);background:#68ddb4}
.dusuk .komutac:after{background:#ffab67}.dusuk .komutac b{color:#ffc783}
.sahakomut .komutlar:not([hidden]){display:grid;gap:3px;background:#061822eb;border:1px solid #aad5eb42;border-radius:12px;padding:6px;box-shadow:0 12px 28px #00131f66}
.komutlar{position:absolute;top:calc(100% + 6px);left:0;width:257px;max-height:47vh;overflow:auto}
.sahakomut .komutlar button{display:block;text-align:left;padding:8px 10px;background:#163448;border-color:transparent}
.sahakomut button:hover,.sahakomut button[aria-pressed=true]{background:#fadd89;color:#0d2539}
.sahakomut button:hover b{color:inherit}
.komutlar small{display:block;margin-top:2px;font:500 12px/1.24 system-ui}
.mgsahne:has(.mgkarar:not([hidden])) .sahakomut,.mg:has(.mgbas:not([hidden])) .sahakomut{display:none}
.sahaistat{padding:10px 14px;border-radius:10px;background:#0d2539;color:#f3f9ff}
.sahaistat>div{display:flex;justify-content:space-between;font-size:15px;padding:6px 0;background:linear-gradient(to right,#85ddd1 var(--pay),#fbd473 var(--pay)) left bottom/100% 2px no-repeat}
.sahaistat header{display:flex;justify-content:space-between;gap:10px;padding-bottom:4px;font-size:17px}.sahaistat header b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sahaistat b{color:#85ddd1}.sahaistat b:last-child{color:#fbd473}
.sonplan{position:absolute;z-index:9;left:50%;transform:translateX(-50%);top:15%;width:min(430px,94%);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;background:#0b2326f5;color:#fff;padding:9px;border:1px solid #ffda76;border-radius:14px;box-shadow:0 8px 26px #001a2380;pointer-events:auto}
.sonplan strong{grid-column:1/-1;text-align:center;font-size:14px;color:#ffe2a1}
.sonplan button{border:1px solid #ffffff36;background:#24454a;color:white;cursor:pointer;font:700 clamp(12px,1.2vw,16px) var(--m-fb,sans-serif);padding:8px 2px;border-radius:8px}
.sonplan button:is(:hover,:focus-visible){background:#ffe393;color:#142724}
.sonplan small{display:block;font:600 11px/1.25 sans-serif;opacity:.86;margin-top:3px}
.mgtkr{position:absolute;right:12px;bottom:12px;z-index:3;background:#d8202c;color:#fff;font-weight:800;font-size:13px;border-radius:8px;padding:4px 10px;letter-spacing:.06em;animation:yrg 1s steps(2) infinite}.mgtkr[hidden]{display:none}
.mgmom{grid-column:1/-1;display:flex;height:6px;border-radius:6px;overflow:hidden;background:var(--b);margin-top:4px}.mgmom i:first-child{background:var(--a);width:50%;transition:width .9s cubic-bezier(.3,1.2,.5,1);border-right:3px solid #fff}.mgmom i:last-child{display:none}.mgmom.kor{box-shadow:0 0 12px rgba(255,212,63,.75)}
.mgyazi .kurt{align-self:center;background:linear-gradient(100deg,#0c6fa8,#5ad1ff);color:#04222f}.mgyazi .kurt b{font-size:clamp(26px,8vw,46px)}
.mgyazi .imza{margin-top:26px;padding:10px 36px;background:linear-gradient(100deg,#ffb300,#ffe48a);color:#3a2600}.mgyazi .imza b{font-size:clamp(34px,6vw,62px)}.mgyazi .imza small{font-size:18px}.mgyazi .bant{margin-top:58px;padding:12px 28px;background:#b1402f}.mgyazi .bant b{font-size:28px}.mgyazi .bant small{font-size:17px}.mgyazi .bant.s{background:#2b63a8}.mgyazi .bant.k{background:#6b3fa0}.mgyazi .bant.sr{background:#ffd43f;color:#3a2c00}.mgyazi .tur{align-self:center;margin:0}.mgyazi .gol{background:var(--gr);color:#10242a}.mgyazi .gol b{font-size:clamp(34px,10vw,64px)}.mgyazi .gol.iko{box-shadow:0 0 0 5px #ffd43f}.mgyazi .var{background:#c9302c}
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
.krkor{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}.krkor button{display:grid;gap:2px;min-width:150px;padding:11px 16px;border:0;border-radius:14px;background:#1c3b41;color:#fff;font:inherit;cursor:pointer}.krkor button:hover{background:#28525a}.krkor b{font-size:17px}.krkor small{font-size:12.5px;opacity:.85}.krkor .sec4{background:#ffd43f;color:#3a2c00}.krs{width:min(360px,94%);height:7px;border-radius:9px;background:rgba(255,255,255,.25);overflow:hidden}.krs i{display:block;height:100%;background:#ffd43f;transform-origin:0 50%;animation:krs linear forwards}@keyframes krs{to{transform:scaleX(0)}}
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
  } else if (a.k === 'yonet') {
    const oyun = H.ms?.find(q => q.i === a.i);
    if (t < 0 || A.ft !== 'oyna' || m.mini || !oyun?.mot.yonet(t, a.v)) return;
    kritikYaz(oyun.mot, m);
  } else if (a.k === 'kritik') {
    const oyun = H.ms?.find(q => q.i === a.i);
    if (t < 0 || A.ft !== 'oyna' || m.mini || !oyun?.mot.kritikSec(t, a.v)) return;
    kritikYaz(oyun.mot, m);
  } else if(a.k==='takv'){
    const s=H.ms.find(q=>q.i===a.i);if(t<0||A.ft!=='oyna'||!s||!(a.v==='k'?s.mot.kozAc(t):EKART[a.v]?ekKart(s,t,a.v):['h','s'].includes(a.v)&&s.mot.takviye(t,a.v)))return;takvYaz(s,m);
  } else if(a.k==='ince'&&!o.planli&&t>=0&&Array.isArray(a.v)&&a.v.length===3&&a.v.every(v=>[-2,-1,0,1,2].includes(v)))o.ince=a.v;
  else if(a.k==='kulube'&&t>=0&&A.ft==='oyna'&&!m.dg?.[t]){
    m.menu ||= [0,0];m.menu[t]=a.v?Date.now()+12000:0;
  } else return;
  yayin();
}
/* takviye durumu yayına yazılır; düğmeler ve geri sayım buradan çizilir */
/* ek maç kartları: her biri maçta bir kez. Motorun kendi moral (ruh) ve enerji (kon) değerlerini kullanır */
const EKART={m:['📣','Tribün coşsun','Takımın morali yükselir'],e:['⚡','Enerji içeceği','Yorgunlar canlanır'],i:['😤','Rakibi ıslıkla','Rakibin morali bozulur']};
function ekKart(s,t,k){const M=s.mot,K=(s.kart||=[{},{}])[t];if(!EKART[k]||K[k])return false;K[k]=1;
  if(k==='m')M.ruh[t]=Math.max(M.ruh[t],0)+7;else if(k==='i')M.ruh[1-t]=Math.min(M.ruh[1-t],0)-6;else{M.en[t]=Math.min(100,M.en[t]+20);M.P.forEach(p=>{if(p.t===t&&p.s&&!p.out)p.kon=Math.min(100,p.kon+45)})}return true}
function takvYaz(s,m){const M=s.mot;m.tv=[0,1].map(t=>({ek:Object.keys(s.kart?.[t]||{}).join(''),v:M.tv[t]?[M.tv[t].k,Math.round(M.tv[t].bas/M.sure*90),Math.round(M.tv[t].bit/M.sure*90)]:null,h:M.takvOlur(t,'h')?1:0,s:M.takvOlur(t,'s')?1:0,hk:M.tvK[t].h,sk:M.tvK[t].s,koz:M.koz[t]?2:M.kozOlur(t)?1:0}));}
/* bot: gerideyse hücum, tek farkla öndeyse bazen savunma */
function botTakv(s,m){[m.a,m.b].forEach((id,t)=>{const o=oyuncu(id);if(!o||!o.bot&&!o.gitti)return;const M=s.mot,f=M.g[t]-M.g[1-t],u=M.oyn/M.sure,r=Math.random();if(u>.3&&Math.random()<.012)ekKart(s,t,u>.6?'e':f<0?'m':'i');if(f<0&&M.kozOlur(t)&&r<.2)M.kozAc(t);else if(f<0&&u>.42&&r<.14+(f<-1?.12:0)+(u>.7?.2:0))M.takviye(t,'h');else if(!f&&u>.68&&r<.12)M.takviye(t,'h');else if(f===1&&u>.6&&r<.12)M.takviye(t,'s');else if(!f&&M.tv[1-t]&&M.tv[1-t].k==='h'&&r<.3)M.takviye(t,'s')});}
function macKomut(k,v){yolla({t:'ayar',k,v,no:mv.sira,i:mv.sec});}
function kritikYaz(motor, m) {
  m.komut = motor.komut.slice();
  m.komutBitti = !!motor.uz;
  m.canliPlan = [0,1].map(t => motor.etkinTaktik(t));
  const top = motor.top0, oran = top[0] + top[1] ? Math.round(100 * top[0] / (top[0] + top[1])) : 50;
  if (motor.sutYerleri.length !== (m.sutYerleri?.length || 0)) m.sutYerleri = motor.sutYerleri.slice();
  m.sahaVeri = motor.sahaVeri.map((v,t) => [t ? 100 - oran : oran, ...v]);
  m.kritik = [0, 1].map(t => motor.kritikAcik(t) ? 'acik' : motor.sonPlan[t]);
}
const MAC_KOMUT = [
  ['plan', 'Ana plan', 'Başlangıç düzenini uygula'],
  ['hucum', 'Hücum', 'Çizgiyi yükselt, arkada risk al'],
  ['pres', 'Önde pres', 'Pas yollarını kapat, daha çok yorul'],
  ['dengeli', 'Dengeli', 'Orta sahayı tut, tempoyu düşür'],
  ['otobus', 'Geri çekil', 'Merkezi daralt, hücumdan feragat et']
];
function komutCiz(s, m, t, sahne) {
  let kutu = sahne.querySelector('.sahakomut');
  if (t < 0 || !m.komut || m.komutBitti || m.mini || m.pen || m.bitti || s.ft !== 'oyna' ||
      ['yuklen','koru'].includes(m.kritik?.[t])) { kutu?.remove(); return; }
  if (!kutu) {
    kutu = el('div','sahakomut');
    const tus = el('button','komutac'), menu = el('div','komutlar');
    tus.type = 'button';
    tus.setAttribute('aria-label','Maç taktiğini değiştir');
    tus.setAttribute('aria-expanded','false');
    menu.hidden = true;
    tus.onclick = () => { menu.hidden = !menu.hidden; tus.setAttribute('aria-expanded',String(!menu.hidden)); };
    kutu.append(tus,menu);
    for (const [k,ad,ac] of MAC_KOMUT) {
      const b = el('button','',ad);
      b.type = 'button'; b.dataset.k = k;
      b.append(el('small','',ac));
      b.onclick = () => {
        if (!kutu.isConnected) return;
        if (b.getAttribute('aria-pressed') !== 'true') macKomut('yonet', k);
        if (!menu.hidden) tus.click();
      };
      menu.append(b);
    }
    sahne.append(kutu);
  }
  const ad = m.komut[t], enerji = Math.max(0,Math.min(100,Math.round(m.en[t])));
  const iz = ad + enerji;
  if (kutu.dataset.iz === iz) return;
  kutu.dataset.iz = iz;
  const tus = kutu.firstChild;
  tus.textContent = '';
  tus.append(el('i','','T'), el('span','',ad === 'plan' ? 'Taktik' : MAC_KOMUT.find(x=>x[0] === ad)[1]), el('b','',enerji + '%'));
  tus.title = 'Takım enerjisi %' + enerji;
  kutu.style.setProperty('--enerji',enerji + '%');
  kutu.classList.toggle('dusuk',enerji < 30);
  kutu.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === ad)));
}
function kritikPanel(s, m, t) {
  const sahne = mv.q('.mgsahne');
  komutCiz(s, m, t, sahne);
  let panel = sahne.querySelector('.sonplan');
  const acik = t >= 0 && s.ft === 'oyna' && !m.mini && !m.pen && !m.bitti && m.kritik?.[t] === 'acik';
  if (!acik) { panel?.remove(); return; }
  if (panel) return;
  panel = el('div', 'sonplan');
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', 'Son bölüm taktiği');
  panel.append(el('strong', '', '⏱ Son bölüm! 80′e kadar karar ver'));
  const secenekler = [
    ['yuklen', 'Yüklen', 'Arkada boşluk kalır', '🔥'],
    ['koru', 'Geri çekil', 'Hücum azalır', '🛡️'],
    ['devam', 'Planı sürdür', 'Düzeni koru', '🎯']
  ];
  for (const [deger, ad, etki, sim] of secenekler) {
    const b = el('button', '', ad);
    b.type = 'button';
    b.prepend(el('i', '', sim)); b.className = 'sp-' + deger;
    b.append(el('small', '', etki));
    b.onclick = () => {
      if (!panel.isConnected) return;
      macKomut('kritik', deger);
      S_.tik();
    };
    panel.append(b);
  }
  sahne.append(panel);
}
/* özet: yalnız önemli anlar normal oynar (şut, gol, korner, faul, kart, ceza sahasına yaklaşma, son dakikada yakın skor); arası hızlı geçer */
const OZET_HIZ = 1.35, ONEMLI = /^(sut|gol|direk|kurt|korner|faul|kart|pgol|pkac|sakat|sedye|k95|koz|blok|ciftayak|ofsayt|dalis|el$|an$)/;
function onemliAn(s,M_,c){
  const an = !!c.dur || !!M_.b && Math.abs(M_.b.x) > 23 || c.ol.some(e => ONEMLI.test(e.tip) || e.surpriz || e.tip === 'cal' && e.oz) || M_.sure && M_.oyn > M_.sure * .92 && Math.abs(M_.g[0] - M_.g[1]) <= 1;
  if (an) { s.sicak = 1; return true; }
  return s.sicak-- > 0;   // atak biter bitmez atlamasın
}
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
const TAKV={h:['⚔️','Hücum takviyesi','Forvetler coşar, arka açılır'],s:['🛡️','Savunma takviyesi','Kale sağlam, hücum söner']};
function takvPanel(s,m,t){
  let K=mv.kok.querySelector('.takvs');const v=t>=0&&s.ft==='oyna'&&!m.bitti&&!m.pen&&!m.mini&&m.tv?m.tv[t]:null;
  if(!v){K?.remove();return}
  const iz=JSON.stringify(v);if(!K){K=el('div','takvs');mv.q('.mgsahne').append(K)}else if(K.dataset.iz===iz)return;K.dataset.iz=iz;K.textContent='';
  /* büyük, renkli iki tuş: simge, ne yaptığı, artısı eksisi, kalan hakkı, etkinken süre */
  const TKB={h:['HÜCUM YAP','<path d="M6 10l14 14L6 38M24 10l14 14-14 14"/><circle cx="41" cy="9" r="5" fill="currentColor"/>','Forvetler coşar','Arka açılır'],s:['SAVUNMAYA GEÇ','<path d="M24 3l19 7v13c0 12-8 19-19 23C13 42 5 35 5 23V10z"/><path d="M14 24l7 7 13-14"/>','Kale sağlam','Hücum söner']};
  for(const k of ['h','s']){const b=el('button','tkv '+k);b.type='button';const acik=v.v&&v.v[0]===k,bitik=!v[k+'k']&&!acik,D=TKB[k];b.disabled=!v[k];b.classList.toggle('acik',!!acik);b.classList.toggle('hazir',!!v[k]&&!acik);
    const im=el('i');im.innerHTML='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+D[1]+'</svg>';
    const cip=el('span','cip');cip.append(el('em','art','▲ '+D[2]),el('em','eks','⚠ '+D[3]));
    const hak=el('span','hak',acik?'🔥 '+v.v[2]+'. dakikaya kadar':bitik?'Kullanıldı':v[k]?'15 dakika · '+v[k+'k']+' hak':v.v?'Önce diğeri bitsin':'Şu an kapalı');
    b.append(im,el('b','',D[0]),cip,hak);b.onclick=()=>{b.disabled=true;b.classList.add('bas');S_.kart();macKomut('takv',k)};K.append(b)}
  const D_=el('div','ekart');for(const k in EKART){const C=EKART[k],kul=(v.ek||'').includes(k),b=el('button','mkart mk-'+k);b.type='button';b.disabled=kul;b.append(el('i','',C[0]),el('b','',C[1]),el('small','',kul?'Kullanıldı':C[2]));b.onclick=()=>{b.disabled=true;b.classList.add('bas');S_.iyi();macKomut('takv',k);yazi([C[0]+' '+C[1],C[2]],'bant h',2600)};D_.append(b)}K.append(D_);
  if(v.koz){const b=el('button','tkv k'+(v.koz>1?' acik':''));b.type='button';b.disabled=v.koz>1;b.append(el('i','','🧤'),el('b','','Son koz'),el('small','',v.koz>1?'Kaleci ileride!':'Kaleci hücuma, kale boş'));b.onclick=()=>{b.disabled=true;macKomut('takv','k')};K.append(b)}
}
/* iki tarafa da görünen açılış ve skorun altındaki süre çubuğu */
const KORAD={on:'Ön direğe',arka:'Arka direğe',pen:'Penaltı noktasına',yay:'Ceza yayına',kisa:'Kısa korner'};
const SALAK=['Salak, ne yaptın!','O nasıl kaçar?','Kale boştu, boş!','Nenem atardı onu','Topu şehir dışına yolladı','Hoca ceketini yere attı!','Bunu torununa anlatma','Kaleyi mi göremedin?'];
function takvBuyuk(id,k,im,ust,alt){yazi([im+' '+ust,alt],'bant '+k,4800);S_.tribun()}
function takvAc(s,m,e){
  const id=e.y?m.b:m.a;takvBuyuk(id,e.k,TAKV[e.k][0],oyAd(id),TAKV[e.k][1]+', 15 dakika');(e.k==='h'?S_.vur:S_.dok)();
}
function macEkPanel(s,m,t){
  const alt=mv.q('.mgalt'),once=mv.q('.ince');
  if(t<0||m.bitti||m.pen||ben()?.planli){once?.remove();return}
  const o=ben(),key=[s.sira,mv.sec,t,m.dg?.[t],yedekler(o).map(y=>y.p)].join('/');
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
/* canlı puan durumu: şampiyonu belirleyen toplam (takım puanı + maç puanı), oynanan maçın anlık katkısıyla.
   Sahayı kapatmaz: skorbordun altında tek sıra. */
const TABLO_SURE = 11000;
/* toplam puan = kadro puanı + maç puanı (galibiyet 30, beraberlik 10, atılan gol 5, yenilen -2). Lig puanı ayrı: 3-1-0. */
function puanHesap(s, gecmis, puan, canli) {
  return s.oy.map(o => {
    let gal = 0, ber = 0, oy = 0; gecmis.forEach(x => { if (x[1] !== o.id && x[2] !== o.id) return; oy++; const t = x[1] === o.id ? 3 : 4, fark = x[t] - x[7 - t], pen = x[5] ? x[5].split('-').map(Number) : null; if (fark > 0 || (!fark && pen && pen[t - 3] > pen[4 - t])) gal++; else if (!fark && !pen) ber++; });
    const q = puan[o.id] || {}; let a = q.a || 0, y = q.y || 0, lig = q.p || 0, oynuyor = false;
    (canli || []).forEach(([m, g]) => { if (m.a !== o.id && m.b !== o.id) return; const t = m.a === o.id ? 0 : 1, f = g[t] - g[1 - t]; oynuyor = true; oy++; a += g[t]; y += g[1 - t]; lig += f > 0 ? 3 : f ? 0 : 1; if (f > 0) gal++; else if (!f) ber++; });
    const kp = kPuan(o.kad) + (o.kum || 0), mp = Math.max(0, gal * 30 + ber * 10 + a * 5 - y * 2);
    return { id: o.id, ad: o.ad, kp, mp, a, y, lig, oynuyor, top: kp + mp, o: oy, g: gal, b: ber, m: oy - gal - ber };
  }).sort((x, y) => y.top - x.top || y.mp - x.mp || y.lig - x.lig);
}
/* lig tablosu sütunları: oynanan, galibiyet, beraberlik, mağlubiyet, atılan, yenilen, lig puanı */
const LIG_SUTUN = [['O', 'Oynanan maç', q => q.o], ['G', 'Galibiyet', q => q.g], ['B', 'Beraberlik', q => q.b], ['M', 'Mağlubiyet', q => q.m], ['AG', 'Atılan gol', q => q.a], ['YG', 'Yenilen gol', q => q.y], ['P', 'Ligde kazanılan puan (3-1-0)', q => q.lig]];
const artiYaz = n => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0';
function puanDurumu(s, skor) {
  let D = mv.q('.mgpd'); if (!D) { D = el('div', 'mgpd'); D.setAttribute('aria-label', 'Canlı puan durumu'); const b_ = el('div', 'mgpbas'); b_.append(el('em'), el('span', '', 'PUAN DURUMU')); LIG_SUTUN.forEach(([k, ad_]) => { const u = el('u', '', k); u.title = ad_; b_.append(u); }); b_.append(el('b', '', 'TOPLAM')); D.append(b_); mv.q('.mgsk').after(D); }
  const satir = () => [...D.children].filter(x => x.dataset.id);
  const canli = s.ft === 'bas' ? [] : s.macs.map((m, i) => [m, i === mv.sec ? skor : m.g]).filter(q => !q[0].bitti);
  const once = new Map(puanHesap(s, s.gecmis, s.puan).map(q => [q.id, q.top])), L = puanHesap(s, s.gecmis, s.puan, canli);
  const eski = new Map(satir().map(c => { const r = c.getBoundingClientRect(); return [c.dataset.id, [r.left, r.top]]; }));
  L.forEach((q, i) => {
    let c = satir().find(x => x.dataset.id === q.id);
    if (!c) { c = el('div', 'mgpk'); c.dataset.id = q.id; c.append(el('em'), el('span'), ...LIG_SUTUN.map(() => el('u')), el('b'), el('i')); D.append(c); }
    const sira = c.children[0], ad = c.children[1], top = c.querySelector('b'), ek = c.querySelector('i'); c.style.setProperty('--r', takimRenk(q.id)); c.classList.toggle('ben', q.id === benId); c.classList.toggle('lider', !i); c.classList.toggle('son', L.length > 2 && i === L.length - 1);
    sira.textContent = i ? i + 1 : '♛'; ad.textContent = q.ad; c.querySelectorAll('u').forEach((u, k) => { const v = String(LIG_SUTUN[k][2](q)); u.title = LIG_SUTUN[k][1]; if (u.textContent === v) return; if (u.textContent) { u.classList.remove('zip'); void u.offsetWidth; u.classList.add('zip'); } u.textContent = v; });
    if (top.textContent !== String(q.top)) { if (top.textContent) { top.classList.remove('zip'); void top.offsetWidth; top.classList.add('zip'); } top.textContent = q.top; }
    const fark = q.top - once.get(q.id), e = q.oynuyor ? artiYaz(fark) : '';
    if (ek.textContent !== e) { ek.textContent = e; ek.className = ''; void ek.offsetWidth; ek.className = !q.oynuyor ? '' : fark > 0 ? 'gal' : fark < 0 ? 'eksi' : 'mag'; }
    if (satir()[i] !== c) D.insertBefore(c, satir()[i] || null);
  });
  satir().forEach(c => { const x = eski.get(c.dataset.id); if (!x) return; const r = c.getBoundingClientRect(), dx = x[0] - r.left, dy = x[1] - r.top; if (Math.abs(dx) + Math.abs(dy) > 2 && c.animate) c.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.06)' }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.3,1.3,.5,1)' }); });
  puanTablosu(s);
}
/* maç(lar) bitince büyük sıralama: kim nereden nereye çıktı, sırada ne var */
let ptb = null, ptbNo = null, ptbZ = 0;
function puanTabloKapat() { clearTimeout(ptbZ); if (ptb) ptb.remove(); ptb = null; }
function puanTablosu(s) {
  if (!s.macs.length || !s.macs.every(m => m.bitti)) { puanTabloKapat(); ptbNo = null; return; }
  const no = s.sira; if (ptbNo === no) return; ptbNo = no; puanTabloKapat();
  ptbZ = setTimeout(() => { const g = S(); if (!mv || !g || g.faz !== 'mac' || g.sira !== no) return; tabloKur(g); }, 1400);
}
function tabloKur(s) {
  const oncekiPuan = Object.fromEntries(Object.entries(s.puan).map(([id, q]) => [id, { ...q }]));
  s.macs.forEach(m => [[m.a, 0], [m.b, 1]].forEach(([id, t]) => { const q = oncekiPuan[id], f = m.g[t] - m.g[1 - t]; q.a -= m.g[t]; q.y -= m.g[1 - t]; q.p -= f > 0 ? 3 : f ? 0 : 1; }));
  const once = puanHesap(s, s.gecmis.slice(0, -s.macs.length), oncekiPuan), L = puanHesap(s, s.gecmis, s.puan), ilk = s.gecmis.length === s.macs.length;
  const sonraki = s.sonraki || [], kalan = 14 + L.length * 2;
  ptb = el('div', 'ptb'); ptb.setAttribute('role', 'dialog'); ptb.setAttribute('aria-label', 'Puan durumu');
  const kutu = el('div', 'ptbk'); ptb.append(kutu);
  const son = s.format === 'lig' && s.turNo + 2 === s.turTop;
  kutu.append(el('h2', '', s.format === 'lig' ? (son ? 'Son haftaya girerken' : s.turNo + 1 + '. hafta bitti · ' + s.turTop + ' haftalık lig') : (s.macs[0].ad || s.turAd) + ' bitti'));
  kutu.append(el('p', 'ptbs', s.macs.map(m => oyAd(m.a) + ' ' + m.g[0] + '-' + m.g[1] + ' ' + oyAd(m.b)).join('     ')));
  const baslik = el('div', 'ptbr bas'); ['', '', ...LIG_SUTUN.map(k => k[0]), 'Kadro', 'Maç', 'Toplam', ''].forEach(t => baslik.append(el('span', '', t))); kutu.append(baslik);
  const govde = el('div', 'ptbg'); kutu.append(govde);
  const satirlar = L.map((q, i) => {
    const onceki = once.findIndex(x => x.id === q.id), eskiTop = once[onceki].top, yuk = ilk ? 0 : onceki - i;
    const r = el('div', 'ptbr' + (!i ? ' lider' : '') + (L.length > 2 && i === L.length - 1 ? ' son' : '') + (q.id === benId ? ' ben' : ''));
    r.style.setProperty('--r', takimRenk(q.id));
    const ad = el('span', 'ad'); ad.append(el('b', '', q.ad));
    const rakip = sonraki.map(m => m[0] === q.id ? m[1] : m[1] === q.id ? m[0] : null).find(Boolean);
    if (rakip && s.format === 'lig') { const g = [...s.gecmis].reverse().find(x => (x[1] === q.id && x[2] === rakip) || (x[2] === q.id && x[1] === rakip)); if (g && (g[1] === q.id ? g[3] < g[4] : g[4] < g[3])) ad.append(el('small', '', '⚔ Rövanş: ' + oyAd(rakip))); }
    const top = el('span', 'top', eskiTop);
    r.append(el('span', 'sira', i ? i + 1 : '♛'), ad, ...LIG_SUTUN.map(k => el('span', '', k[2](q))), el('span', '', q.kp), el('span', '', q.mp), top,
      el('span', 'deg ' + (yuk > 0 ? 'ptb-art' : yuk < 0 ? 'ptb-azal' : ''), (q.top !== eskiTop ? artiYaz(q.top - eskiTop) : '') + (yuk > 0 ? '  ▲' + yuk : yuk < 0 ? '  ▼' + -yuk : '')));
    govde.append(r); return { r, top, eskiTop, yeniTop: q.top, onceki, i };
  });
  const uyari = [], lider = L[0], iki = L[1], sonuncu = L[L.length - 1];
  if (!ilk && once[0].id !== lider.id) uyari.push(['ptb-altin', '♛ ' + lider.ad + ' liderliği aldı!']);
  if (iki && lider.top - iki.top <= 30) uyari.push(['ptb-yesil', iki.ad + ' bir galibiyetle zirveye çıkabilir: fark ' + (lider.top - iki.top)]);
  if (L.length > 2 && lider.top - sonuncu.top > 30) uyari.push(['ptb-kirmizi', sonuncu.ad + ' dipte: lidere ' + (lider.top - sonuncu.top) + ' puan var']);
  const u = el('div', 'ptbu'); uyari.slice(0, 3).forEach(([c, t], i) => { const p = el('p', c, t); p.style.animationDelay = 1.6 + i * .35 + 's'; u.append(p); }); kutu.append(u);
  const cubuk = el('i', 'ptbz'); cubuk.style.animationDuration = TABLO_SURE - 1800 + 'ms'; kutu.append(cubuk);
  const devam = el('button', 'ptbd', 'Sahaya dön'); devam.type = 'button'; devam.onclick = puanTabloKapat; kutu.append(devam);
  document.body.append(ptb);
  /* satırlar eski sırasından yenisine kayar, toplam sayarak artar */
  const boy = satirlar.length > 1 ? satirlar[1].r.offsetTop - satirlar[0].r.offsetTop : 0;
  satirlar.forEach(q => { if (!ilk && q.onceki !== q.i && q.r.animate) q.r.animate([{ transform: 'translateY(' + (q.onceki - q.i) * boy + 'px)' }, { transform: 'translateY(' + (q.onceki - q.i) * boy + 'px)', offset: .5 }, { transform: 'none' }], { duration: 1800, easing: 'cubic-bezier(.4,0,.2,1)' }); });
  satirlar.forEach(q => { q.r.firstChild.animate && q.r.animate([{ opacity: 0, translate: (q.i % 2 ? 140 : -140) + 'px 0', scale: .9 }, { opacity: 1, translate: '0 0', scale: 1 }], { duration: 520, delay: q.i * 110, easing: 'cubic-bezier(.2,1.5,.4,1)', fill: 'backwards' }); if (!ilk && q.onceki > q.i) q.r.classList.add('yukseldi'); });
  const bas_ = satirlar[0] && satirlar[0].r; if (bas_) for (let i = 0; i < 70; i++) { const p = el('i', 'ptbkon'); p.style.cssText = 'left:' + Math.random() * 100 + '%;--x:' + (Math.random() * 180 - 90) + 'px;--y:' + (90 + Math.random() * 260) + 'px;--d:' + (1.5 + Math.random() * .9) + 's;--g:' + (1.6 + Math.random() * 1.2) + 's;background:' + ['#ffd45a', '#7ef0a8', '#fdf6e3', takimRenk(L[0].id)][i % 4]; bas_.append(p); }
  const t0 = Date.now(), say = setInterval(() => { const k = Math.min(1, Math.max(0, (Date.now() - t0 - 500) / 1100)); satirlar.forEach(q => { q.top.textContent = Math.round(q.eskiTop + (q.yeniTop - q.eskiTop) * k); }); if (k === 1) { clearInterval(say); satirlar.forEach(q => { if (q.yeniTop !== q.eskiTop) q.top.classList.add('pat'); }); } }, 40);
  ptbZ = setTimeout(puanTabloKapat, TABLO_SURE - 1800);
}
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.mgpk u{text-decoration:none;font-size:12px;opacity:.75;white-space:nowrap}.mgpk{grid-template-columns:auto 1fr auto auto}.mgpk.lider{box-shadow:inset 4px 0 0 var(--r),0 0 0 2px #5fd68f,0 0 14px #5fd68f88}.mgpk.son{box-shadow:inset 4px 0 0 var(--r),inset 0 -4px 0 #ff5b3d,0 6px 14px #ff5b3d55}.mgpk i.eksi{background:#ff9b88}
.pc .mgpk u{order:3;font-size:14px}.pc .mgpk i{order:4}.pc .mgpk b{order:5}.pc .mgpk.lider{box-shadow:inset 0 -3px 0 #2fbf6f}.pc .mgpk.son{box-shadow:inset 0 -3px 0 #e8482b}
.ptb{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:12px;background:radial-gradient(circle at 50% 20%,#1e5a47f2,#08211bf7);color:#fdf6e3;animation:ptbg .4s both;overflow:auto}
.ptbk{width:min(1100px,100%);display:grid;gap:8px;text-align:center}.ptbk h2{margin:0;font-family:var(--m-fb);font-size:clamp(24px,4vw,40px);color:#ffd45a;line-height:1.1}.ptbs{margin:0;font-weight:800;font-size:17px;white-space:pre-wrap}
.ptbg{display:grid;gap:7px}.ptbr{display:grid;grid-template-columns:44px minmax(0,1fr) repeat(7,clamp(24px,3.4vw,44px)) repeat(2,clamp(38px,5.5vw,70px)) clamp(60px,8vw,100px) clamp(52px,8vw,100px);align-items:center;gap:4px;height:clamp(40px,8vh,62px);border-radius:18px;background:#ffffff14;box-shadow:inset 6px 0 0 var(--r);font-weight:800;font-size:clamp(13px,1.7vw,20px);font-variant-numeric:tabular-nums}
.ptbr.bas{height:auto;background:none;box-shadow:none;font-size:13px;opacity:.7}.ptbr .sira{font-size:1.25em}.ptbr .ad{display:grid;text-align:left;min-width:0;line-height:1.1}.ptbr .ad b{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-family:var(--m-fb);font-size:1.15em}.ptbr .ad small{font-size:12px;color:#ffb3a3}
.ptbr .top{font-family:var(--m-fb);font-size:1.6em;color:#ffd45a}.ptbr .deg{font-size:.9em;white-space:pre}.ptbr .deg.ptb-art{color:#7ef0a8}.ptbr .deg.ptb-azal{color:#ff9b88}
.ptbr.ben{background:#ffffff2b}.ptbr.lider{background:linear-gradient(90deg,#2a9d5fcc,#1f7a4d99);box-shadow:inset 6px 0 0 var(--r),0 0 0 2px #7ef0a8,0 0 26px #5fd68f77}.ptbr.lider .sira{color:#ffd45a;font-size:1.7em}
.ptbr.son{background:linear-gradient(90deg,#8a2a1ccc,#5c1d1666);box-shadow:inset 6px 0 0 var(--r),inset 0 -4px 0 #ff5b3d,0 8px 22px #ff5b3d55}
.ptbu{display:grid;gap:5px;min-height:20px}.ptbu p{margin:0;padding:8px 14px;border-radius:14px;font-weight:800;font-size:clamp(14px,1.8vw,19px);animation:pzip .6s cubic-bezier(.2,1.7,.4,1) both}.ptbu .ptb-altin{background:#ffd45a;color:#3a2900}.ptbu .ptb-yesil{background:#2a9d5f}.ptbu .ptb-kirmizi{background:#b23a28}
.ptbz{display:block;height:7px;border-radius:9px;background:#ffd45a;transform-origin:left;animation:ptbz linear both}.ptbd{justify-self:center;border:0;border-radius:16px;padding:9px 26px;font:800 17px var(--m-fb);background:#fdf6e3;color:#163d31;cursor:pointer}

.ptbr{position:relative}.ptbr .top.pat{animation:ptbpat .7s cubic-bezier(.2,2,.4,1)}@keyframes ptbpat{40%{transform:scale(1.9);text-shadow:0 0 22px #ffd45a,0 0 40px #ffd45a}}
.ptbr.lider{animation:ptbnefes 1.4s ease-in-out .9s infinite alternate}@keyframes ptbnefes{to{box-shadow:inset 6px 0 0 var(--r),0 0 0 3px #ffd45a,0 0 46px #ffd45acc}}
.ptbr.lider::after,.ptbr.yukseldi::before{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(105deg,transparent 35%,#ffffff66 50%,transparent 65%) 200% 0/250% 100% no-repeat;animation:ptbparla 1.8s ease-in-out 1.2s infinite}@keyframes ptbparla{60%,100%{background-position:-100% 0}}
.ptbr.lider .sira{display:inline-block;filter:drop-shadow(0 0 8px #ffd45a);animation:ptbtac 1s ease-in-out 1s infinite alternate}@keyframes ptbtac{to{transform:translateY(-5px) rotate(-8deg) scale(1.15)}}
.ptbr.son{animation:ptbkor 1.1s ease-in-out 1s infinite alternate}@keyframes ptbkor{to{box-shadow:inset 6px 0 0 var(--r),inset 0 -5px 0 #ff7a4d,0 10px 34px #ff5b3daa}}
.ptbkon{position:absolute;top:50%;width:8px;height:13px;border-radius:2px;pointer-events:none;opacity:0;z-index:2;animation:ptbkon var(--g) cubic-bezier(.2,.6,.6,1) var(--d) both}@keyframes ptbkon{0%{opacity:1;transform:none}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(560deg)}}
@media(prefers-reduced-motion:reduce){.ptb *,.ptb *::after,.ptb *::before{animation:none!important}}
@keyframes ptbg{from{opacity:0;transform:scale(1.04)}}@keyframes ptbz{from{transform:scaleX(1)}to{transform:scaleX(0)}}@media(max-height:560px){.ptbs,.ptbr.bas{display:none}.ptbr{height:36px}}` }));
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
  const ms_=window.geceMas;if(o?.hy&&ms_&&e.dk%2){const kafa=ms_.koy('gol-'+o.id,o.hy);kafa.style.cssText='position:absolute;width:32%;height:42%;bottom:0;right:0;transform:rotate(-15deg)';foto.append(kafa)}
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

.mgpd{display:flex;gap:6px;overflow-x:auto;padding:3px 1px;scrollbar-width:none;min-height:50px}.mgpd::-webkit-scrollbar{display:none}
.mgpk{position:relative;flex:1 0 118px;display:grid;grid-template-columns:auto 1fr auto;column-gap:6px;align-items:center;padding:5px 9px 5px 11px;border-radius:14px;background:var(--k1);box-shadow:inset 4px 0 0 var(--r);font:800 13px/1.15 Nunito,sans-serif;min-width:0}
.mgpk em{font-style:normal;opacity:.65;font-size:12px}.mgpk span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-width:0}.mgpk b{font-family:var(--m-fb);font-size:19px;font-variant-numeric:tabular-nums}.mgpk b.zip{animation:pzip .6s cubic-bezier(.2,1.8,.4,1)}
.mgpk small{grid-column:1/-1;font-size:11px;opacity:.6;white-space:nowrap;overflow:hidden}.mgpk.ben{background:linear-gradient(100deg,color-mix(in srgb,var(--r) 30%,var(--k1)),var(--k1))}.mgpk.lider em{color:#ffd46b;opacity:1;font-size:15px}
.mgpk i{position:absolute;right:-3px;top:-6px;font-style:normal;font-size:12px;padding:1px 7px;border-radius:10px;color:#10242a;animation:pzip .5s cubic-bezier(.2,1.8,.4,1)}.mgpk i:empty{display:none}.mgpk i.gal{background:#7ce7a6}.mgpk i.ber{background:#ffd46b}.mgpk i.mag{background:#c9d4d2}
@keyframes pzip{0%{transform:scale(.4)}60%{transform:scale(1.35)}100%{transform:none}}@media(max-height:520px) and (orientation:landscape){.mgpd{display:none}}@media(prefers-reduced-motion:reduce){.mgpk *{animation:none!important}}

.macolay{display:grid;gap:2px;padding:10px 16px;border-radius:18px;background:linear-gradient(120deg,#f2b84b,#ef7d62);color:#1d2420;animation:pzip .6s cubic-bezier(.2,1.7,.4,1)}.macolay b{font-family:var(--m-fb);font-size:20px}.macolay span{font-weight:800;font-size:13px}
@keyframes poz{0%,100%{opacity:0;transform:scale(1.12)}20%,80%{opacity:1;transform:none}67%{background:transparent}70%{background:#ffffffc2}78%{background:transparent}}
`;document.head.append(st);
})();

/* ---------- transfer başlamadan oyun planı: taktik + diziliş seçilir ve kilitlenir. Süre dolarsa ekranda seçili olan geçerli ---------- */
const planFark = (a, b) => (MOTOR.YENER[a] || []).includes(b) ? 1 : (MOTOR.YENER[b] || []).includes(a) ? -1 : 0;
const PLAN_KISA = { dengeli: 'Orta Saha', otobus: 'Otobüs', hucum: 'Saldırı', pres: 'Pres', kontra: 'Kontra', kanat: 'Kanat' };
const planListe = (t, y) => TAK_L.filter(k => planFark(t, k) === y).map(k => PLAN_KISA[k]).join(', ');
function planOzet(o) {
  const T_ = TAKTIK[o.tk] || TAKTIK.dengeli, d = el('div', 'planoz'); d.append(el('i', '', T_[0]), el('b', '', T_[1]), el('small', '', '🔒 Turnuva boyunca geçerli')); return d;
}
function planKilit(s, m, bend) {
  const o = ben() || {}, A = mv.q('.mgalt'); A.classList.toggle('kilitli', !!o.planli); if (!o.planli || bend < 0) return;
  const r = s.oy.find(x => x.id === (bend ? m.a : m.b)) || {}, f = planFark(o.tk, r.tk), z = m.zar && s.ft === 'oyna' ? m.zar[bend] : null, iz = [o.tk, o.dz, r.tk, z].join(); let K = A.querySelector('.mgplan'); if (K && K.dataset.iz === iz) return;
  if (!K) { K = el('div', 'mgplan'); A.prepend(K); } K.dataset.iz = iz; K.textContent = ''; const R_ = TAKTIK[r.tk] || TAKTIK.dengeli;
  K.append(planOzet(o), el('div', 'plvs ' + (f > 0 ? 'iyi' : f < 0 ? 'zor' : ''), 'Rakip ' + R_[0] + ' ' + PLAN_KISA[r.tk || 'dengeli'] + (f > 0 ? ': plan sende üstün' : f < 0 ? ': planın zorlanıyor' : ': planlar denk')));
  if (z) K.append(el('div', 'plvs ' + (z > 3 ? 'iyi' : 'zor'), '🎲 Zarın ' + z + ': ' + ZAR_NE[z]));
}
function planSor(sonra) {
  const iste = {}, sec = TAK_L.flatMap(t => Object.keys(DIZILIS).map(d => ({ v: t + '|' + d })));
  H.acik.oy.forEach(o => { iste[o.id] = { tip: 'plan', baslik: 'Oyun planını seç', sec, oto: o.bot ? sec[rnd(sec.length)].v : 'dengeli|denge' }; });
  sor(iste, 60, c => { H.acik.oy.forEach(o => { const [t, d] = String(c[o.id]).split('|'); o.tk = TAKTIK[t] ? t : 'dengeli'; o.dz = DIZILIS[d] ? d : 'denge'; }); sonra(); });   // plan kilitlenmez: maçta değiştirilebilir
}
let planYerel = null, planZ = 0;
{ const eski = sorCiz; sorCiz = function (s, C) { const q = Object.values(s.iste || {})[0]; return q && q.tip === 'plan' ? planCiz(s, C) : eski(s, C); }; }
function planCiz(s, C) {
  const q = s.iste[benId], iz = 'plan' + s.sorNo;
  if (C.dataset.sor !== iz || !C.querySelector('.plan')) {
    C.dataset.sor = iz; C.textContent = ''; C.scrollTop = 0; planYerel = { no: s.sorNo, t: 'dengeli', d: 'denge', gitti: false };
    const d = el('div', 'plan'); C.append(d); d.append(el('h2', '', q ? 'Oyun planını seç' : 'Takımlar planını seçiyor'), el('p', 'planalt', 'Bir kez seçilir, bütün maçlarda bununla oynarsın. Topçularını da ona göre topla.'), el('div', 'sorsn'));
    if (q) {
      const T = el('div', 'plantk'), y = planYerel, isaret = () => { T.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === y.t))); };
      TAK_L.forEach(t => { const b = planKart(t), e = el('span', 'planez'); for (const [c, ad, v] of [['iyi', '💪 Yenersin', 1], ['zor', '⚠️ Yenilirsin', -1]]) { const x = el('span', c), L_ = el('b'); TAK_L.filter(k => planFark(t, k) === v).forEach(k => L_.append(el('i', '', TAKTIK[k][0] + ' ' + PLAN_KISA[k]))); x.append(el('small', '', ad), L_); e.append(x); } b.append(e); b.onclick = () => { if (y.gitti) return; y.t = t; S_.kart(); isaret(); }; T.append(b); });
      const g = el('button', 'b pri planok', 'Planı kilitle'); g.type = 'button'; const yolla_ = () => { if (y.gitti) return; y.gitti = true; d.classList.add('gitti'); g.disabled = true; g.textContent = '🔒 Planın hazır'; yolla({ t: 'sec', v: y.t + '|' + y.d }); }; g.onclick = () => { S_.iyi(); yolla_(); };
      d.append(T, el('p', 'planalt', '🎲 Her maçtan önce sağlam başlayabilir ya da şansına zar atabilirsin.'), g); isaret(); S_.kart();
      clearInterval(planZ); planZ = setInterval(() => { const q_ = S(); if (!d.isConnected || !q_ || q_.faz !== 'sor' || q_.sorNo !== y.no) return clearInterval(planZ); if (sure - Date.now() < 900) { clearInterval(planZ); yolla_(); } }, 150);   // süre biterken ekranda seçili olan gider
    }
    d.append(el('div', 'plankim'));
  }
  const K = C.querySelector('.plankim'); K.textContent = ''; s.oy.filter(o => s.iste[o.id]).forEach(o => { const v = s.verdi.includes(o.id), x = el('span', v ? 'ok' : '', (v ? '✓ ' : '… ') + o.ad); x.style.setProperty('--r', takimRenk(o.id)); K.append(x); });
}
(function () {
  const c = document.createElement('style'); c.textContent = `
.plan{display:flex;flex-direction:column;align-items:center;gap:12px;width:min(1180px,100%);margin:0 auto;padding:10px 6px;min-height:calc(100dvh - 60px);justify-content:center;text-align:center}
.plan h2{margin:0;font-size:clamp(26px,3vw,38px)}.plan h3{margin:4px 0 -4px;font-size:16px;opacity:.8}.planalt{margin:-4px 0 0;font-weight:700;opacity:.85}
.plantk{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;width:100%}
.plan .tkb .tku{display:flex;align-items:center;justify-content:space-between;width:100%;gap:6px}.plan .tkb .tku b{font-size:clamp(17px,1.6vw,22px);text-align:left}.tku em{font-style:normal;font-weight:900;font-size:11px;padding:2px 9px;border-radius:99px;background:#ffd45a;color:#332600}.tkb[data-g="Hücum"] .tku em{background:#ff9a6b}.tkb[data-g="Savunma"] .tku em{background:#8fd0ff}
.tksaha{display:block;position:relative;width:100%;height:clamp(56px,10.5vh,110px);border-radius:12px;background:repeating-linear-gradient(#2f9d5c 0 25%,#38ad67 25% 50%);box-shadow:inset 0 0 0 2px #ffffff55}.tksaha::after{content:'';position:absolute;left:6%;right:6%;top:50%;border-top:2px solid #ffffff55}
.tksaha s{position:absolute;width:13px;height:13px;margin:-6px;border-radius:50%;background:#ffd45a;border:2px solid #0d2a2e;z-index:1}.tksaha s.kl{background:#fdf6e3}.tkb[data-g="Hücum"] .tksaha s:not(.kl){background:#ff9a6b}.tkb[data-g="Savunma"] .tksaha s:not(.kl){background:#8fd0ff}
.tkar,.tkek{display:flex;align-items:center;gap:8px;width:100%;padding:3px 8px 3px 4px;border-radius:12px;font-weight:900;font-size:14.5px;text-align:left;box-shadow:0 4px 0 #0004}.tkar{background:linear-gradient(#7ef0a8,#35c474);color:#06331c}.tkek{background:linear-gradient(#ff9a7e,#ec5a3c);color:#3a0b00}
.plan .tkb .tkar i,.plan .tkb .tkek i{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:#fff;font-style:normal;font-size:24px;line-height:1;color:#14804a}.plan .tkb .tkek i{color:#c23617}
.plan .planez{display:flex;gap:6px;width:100%}.plan .planez span{flex:1;font-size:11.5px}.plandz{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;width:min(760px,100%)}
.plan .tkb{display:flex;align-items:center;flex-direction:column;padding:9px 11px;gap:6px;border-radius:22px;transition:transform .18s,box-shadow .18s,background .18s}.plan .tkb i{font-size:44px}.plan .tkb b{font-size:19px}.plan .tkb small{display:block;font-size:13.5px}.plan .tkc{display:block;width:100%}
.plan .tkb:hover,.plan .dzb:hover{transform:translateY(-4px)}.plan .tkb[aria-pressed=true]{transform:translateY(-6px);box-shadow:0 14px 34px rgba(255,212,63,.3)}
.planez{margin-top:auto;display:grid;gap:4px;width:100%;font-size:12.5px;font-weight:800}.planez span{border-radius:10px;padding:5px 8px;color:#fff}.planez .iyi,.plvs.iyi{background:#1c7a4c}.planez .zor,.plvs.zor{background:#a83c33}
.plan .dzb{cursor:pointer;padding:10px 6px}.plan .dzb small{display:block;font-weight:800;font-size:12.5px;opacity:.85}
.planok{font-size:21px;min-height:58px;min-width:260px}.plan.gitti .tkb:not([aria-pressed=true]),.plan.gitti .dzb:not([aria-pressed=true]){opacity:.35}
.plankim{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.plankim span{border-radius:99px;padding:5px 12px;background:var(--k1);font-weight:800;font-size:13.5px;border-left:5px solid var(--r);opacity:.65}.plankim .ok{opacity:1}
.mgalt.kilitli .mgtk,.mgalt.kilitli .mgdz,.mgalt.kilitli .mgtk0{display:none}.mgplan{display:flex;flex-wrap:wrap;gap:8px;align-items:center;width:100%}
.planoz{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;background:var(--k1);border-radius:16px;padding:10px 14px;flex:1 1 240px;text-align:left}.planoz i{font-style:normal;font-size:28px}.planoz b{font-size:17px}.planoz span{font-weight:800;opacity:.8}.planoz small{flex-basis:100%;font-weight:700;opacity:.75}
.plvs{border-radius:14px;padding:10px 14px;font-weight:800;font-size:14px;background:var(--k1);color:#fff;flex:1 1 200px}
@media(max-width:860px){.plantk{grid-template-columns:repeat(2,1fr)}.plandz{grid-template-columns:repeat(2,1fr)}.plan{justify-content:flex-start}}
@media(max-height:800px) and (min-width:861px){.plan{gap:8px}.plan .tkb{padding:10px 10px 8px;gap:4px}.plan .tkb i{font-size:32px}.plan .dzb{padding:5px}.planok{min-height:50px}}`;
  document.head.append(c);
})();
/* denge: kadro farkı çok etki eder ama 4 puanı aşan kısmın yarısı sayılır (en zayıf kadronun da şansı kalır) */
function dengeliGuc(m, t) {
  const g = macGucu(m, t, t ? m.b : m.a), r = macGucu(m, 1 - t, t ? m.a : m.b), ort = L => L.reduce((a, b) => a + b, 0) / L.length, f = ort(g) - ort(r), x = Math.abs(f) - 4;
  return x > 0 ? g.map(v => v - Math.sign(f) * x / 4) : g;
}
/* lig tablosunda sütun sırası sabit: sıra, ad, sayılar, toplam */
document.head.append(Object.assign(document.createElement('style'), { textContent: '.mg.mg.mg.mg.pc .mgpd>.mgpk>em{order:-2!important}.mg.mg.mg.mg.pc .mgpd>.mgpk>span{order:-1!important}.mg.mg.mg.mg.pc .mgpd>.mgpk>u{order:0!important}.mg.mg.mg.mg.pc .mgpd>.mgpk>b{order:1!important}' }));
/* toplam puan büyük yazılır */
document.head.append(Object.assign(document.createElement('style'), { textContent: '.mg.mg.mg.mg.pc:not(.pcbl) .mgpd{width:448px}.mg.mg.mg.mg.pc:not(.pcbl) .mgpd>.mgpbas,.mg.mg.mg.mg.pc:not(.pcbl) .mgpd>.mgpk{grid-template-columns:20px minmax(0,1fr) repeat(7,27px) 64px}.mg.mg.mg.mg.pc .mgpd>.mgpk>b{font-size:26px!important;line-height:31px;justify-self:stretch;text-align:center;border-radius:8px;background:#ffd45a!important;color:#3a2400!important;text-shadow:none}.ptbr .top{font-size:2.1em}table.ligt td:nth-child(12){font-size:1.6em;font-weight:900;color:#ffd45a}table.ligt td:nth-child(11){font-size:inherit;color:inherit;font-weight:inherit}' }));

/* gol anında altta golü atanın kartı: ışık huzmeleri, konfeti, dönerek gelen kart */
function golKarti(p, ust, sure) {
  if (!mv || !window.sahaKart) return; mv.kok.querySelector('.golk')?.remove();
  const K = el('div', 'golk'), kart = el('span', 'golk-k'), ad = el('div', 'golk-ad'); K.style.setProperty('--gr', mv.kok.style.getPropertyValue('--gr') || '#ffd45a');
  kart.append(window.sahaKart(p, { r: p[6], m: p[3] })); ad.append(el('small', '', '⚽ ' + ust), el('b', '', p[0])); K.append(el('i', 'golk-isin'), kart, ad);
  const R = ['#ffd45a', '#ff5ac8', '#53d8ff', '#62f09a', '#fff'];
  for (let i = 0; i < 34; i++) { const c = el('u'); c.style.cssText = 'background:' + R[i % 5] + ';--x:' + (Math.random() * 520 - 260) + 'px;--y:' + (-60 - Math.random() * 330) + 'px;animation-delay:' + Math.random() * .25 + 's'; K.append(c); }
  mv.q('.mgsahne').append(K); setTimeout(() => K.remove(), sure);
}
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.golk{position:absolute;left:50%;bottom:10px;translate:-50% 0;z-index:8;pointer-events:none;display:flex;align-items:flex-end;gap:16px}
.golk-k{position:relative;display:block;width:clamp(120px,21vh,190px);aspect-ratio:.72;animation:golkart .7s cubic-bezier(.2,1.6,.4,1) both;filter:drop-shadow(0 0 16px #ffd45a) drop-shadow(0 14px 18px #000c)}
.golk-k .fk{display:block;position:relative;width:100%;height:100%;container-type:size}
.golk-ad{display:grid;gap:2px;margin-bottom:18px;padding:12px 26px 14px;border-radius:6px 26px 6px 26px;background:linear-gradient(115deg,#12113a,#2d1c78);border:3px solid var(--gr);box-shadow:0 0 30px var(--gr),0 12px 26px #000b;color:#fff;animation:golad .5s cubic-bezier(.2,1.5,.4,1) .2s both}
.golk-ad small{font:900 15px var(--m-fb,Nunito),sans-serif;letter-spacing:2px;color:#ffd45a}.golk-ad b{font:italic 900 clamp(26px,5vh,46px)/1.05 var(--m-fb,Nunito),sans-serif;text-transform:uppercase;white-space:nowrap}
.golk-isin{position:absolute;left:clamp(60px,10vh,95px);top:50%;width:520px;height:520px;margin:-260px;border-radius:50%;z-index:-1;background:repeating-conic-gradient(#ffd45a55 0 9deg,transparent 9deg 22deg);-webkit-mask:radial-gradient(#000 20%,transparent 68%);mask:radial-gradient(#000 20%,transparent 68%);animation:golisin 6s linear infinite}
.golk u{position:absolute;left:30%;bottom:40%;width:9px;height:14px;border-radius:2px;animation:golkon 1.7s cubic-bezier(.15,.7,.5,1) both}
.pc .mgyazi div.gol,.mgyazi div.gol{background:linear-gradient(100deg,#ff2e63,#ff8a1f 45%,#ffd23f);color:#fff;clip-path:none;border:4px solid #fff;border-radius:20px;text-align:center;padding:8px 46px 12px;box-shadow:0 0 44px #ffb21f,0 14px 30px #000a;animation:golvur .6s cubic-bezier(.2,2,.4,1) both,golnabiz .7s ease-in-out .6s infinite alternate}
.pc .mgyazi div.gol b,.mgyazi div.gol b{font:italic 900 clamp(48px,11vh,96px)/1 var(--m-fb,Nunito),sans-serif;text-shadow:0 5px 0 #7a1200,0 0 24px #fff8;letter-spacing:2px}
.mgyazi div.gol small{color:#2b0d00;font-weight:900!important;text-shadow:0 1px 0 #fff6}
@keyframes golkart{from{opacity:0;transform:translateY(220px) rotateY(540deg) scale(.4)}}@keyframes golad{from{opacity:0;transform:translateX(-60px) skewX(-14deg)}}@keyframes golisin{to{rotate:360deg}}
@keyframes golkon{from{opacity:1;transform:none}to{opacity:0;transform:translate(var(--x),var(--y)) rotate(620deg)}}@keyframes golvur{from{opacity:0;transform:scale(2.6) rotate(-7deg)}}@keyframes golnabiz{to{transform:scale(1.04)}}
@media(prefers-reduced-motion:reduce){.golk *,.mgyazi div.gol{animation:none!important}.golk u{display:none}}` }));
/* gol yazısı üstte, atanın kartı altta: üst üste binmesin */
document.head.append(Object.assign(document.createElement('style'), { textContent: '.mg.mg .mgyazi div.gol{align-self:flex-start!important;margin:88px 0 0!important}' }));

/* son bölüm kararı: renkli, büyük, basmaya çağıran düğmeler */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.mg.mg.mg .sonplan{display:flex!important;flex-wrap:wrap;justify-content:center;align-items:stretch;gap:14px;padding:30px 18px 18px!important;border:4px solid #ffd45a!important;border-radius:28px!important;background:linear-gradient(160deg,#2a1c6ef5,#0d1238f7)!important;box-shadow:0 0 0 4px #0006,0 0 46px #ffc93a99,0 20px 40px #000c!important;width:max-content;max-width:96%;overflow:visible!important;animation:spgel .45s cubic-bezier(.2,1.6,.4,1)}
.mg.mg.mg .sonplan>strong{position:absolute;left:50%;top:-20px;translate:-50% 0;white-space:nowrap;padding:5px 24px;border-radius:99px;font:900 19px var(--m-fb,Nunito),sans-serif;color:#3a1d00!important;background:linear-gradient(#fff1a0,#ffb21f);box-shadow:0 4px 0 #9a5a00,0 0 22px #ffc93a}
.mg.mg.mg .sonplan>button{position:relative;overflow:hidden;display:flex!important;flex-direction:column;align-items:center;gap:3px;width:172px;padding:12px 8px 12px!important;border:3px solid #fff!important;border-radius:22px!important;font:900 23px/1.1 var(--m-fb,Nunito),sans-serif!important;color:#fff!important;cursor:pointer;text-shadow:0 2px 0 #0008;transition:transform .14s;animation:spzip 1.2s ease-in-out infinite}
.mg.mg.mg .sonplan>button.sp-yuklen{background:linear-gradient(160deg,#ff9a3d,#f0264f)!important;box-shadow:0 7px 0 #8a0f2a,0 0 26px #ff4d5e!important}.mg.mg.mg .sonplan>button.sp-koru{background:linear-gradient(160deg,#4fd1ff,#2455e6)!important;box-shadow:0 7px 0 #122a80,0 0 26px #3f9bff!important;animation-delay:.2s}.mg.mg.mg .sonplan>button.sp-devam{background:linear-gradient(160deg,#6bf0a0,#0f9e63)!important;box-shadow:0 7px 0 #05593a,0 0 26px #3dffa0!important;animation-delay:.4s}
.mg.mg.mg .sonplan>button i{font-style:normal;font-size:46px;line-height:1.1;text-shadow:none}.mg.mg.mg .sonplan>button small{font:800 13px Nunito,sans-serif!important;color:#fff!important;opacity:.95;background:#0004;border-radius:99px;padding:2px 10px}
.mg.mg.mg .sonplan>button::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,#ffffff80 50%,transparent 65%) 0 0/260% 100% no-repeat;animation:spsup 2.2s ease-in-out infinite;pointer-events:none}
.mg.mg.mg .sonplan>button:hover,.mg.mg.mg .sonplan>button:focus-visible{transform:translateY(-8px) scale(1.09)!important;animation:none}.mg.mg.mg .sonplan>button:active{transform:translateY(3px) scale(.96)!important}
@keyframes spzip{50%{transform:scale(1.04)}}@keyframes spsup{0%{background-position:120% 0}60%,100%{background-position:-40% 0}}@keyframes spgel{from{opacity:0;scale:.6}}
@media(prefers-reduced-motion:reduce){.sonplan,.sonplan *,.sonplan>button::after{animation:none!important}}` }));

/* maç yazıları: olaya göre renk ve simge */
function yaziRenk(d) {
  const t = d.querySelector('b')?.textContent || '';
  const R = [[/faul|çift ayak|sakat/i, 'kirmizi', '🚨'], [/ofsayt/i, 'turuncu', '🚩'], [/kurtar/i, 'camgobegi', '🧤'], [/iptal|var/i, 'mor', '📺'], [/korner|taç|uzun/i, 'yesil', '🚩'], [/penaltı/i, 'altin', '🎯'], [/kart/i, 'altin', '🟨'], [/direk/i, 'turuncu', '💥'], [/dışarı/i, 'turuncu', '😬']].find(q => q[0].test(t)) || [0, 'mavi', '⚡'];
  d.classList.add('yr', 'yr-' + R[1]); if (!/^\p{Extended_Pictographic}/u.test(t)) d.dataset.s = R[2];
}
/* oyundan çıkış: pencere gibi değil, oyunun içinde bir menü */
let cikisOnay = false;
function cikSor() {
  if (document.getElementById('cikmenu')) return;
  const K = el('div'), k = el('div', 'cm-kutu'); K.id = 'cikmenu'; K.setAttribute('role', 'dialog'); K.setAttribute('aria-label', 'Oyundan çık');
  const kapat = () => { K.remove(); removeEventListener('keydown', tus, true); };
  const tus = e => { e.stopImmediatePropagation(); if (e.code === 'Escape') { e.preventDefault(); kapat(); } };
  const dg = (cls, sim, ad, alt, f) => { const b = el('button', cls); b.type = 'button'; const y = el('span'); y.append(el('b', '', ad), el('small', '', alt)); b.append(el('i', '', sim), y); b.onclick = f; k.append(b); return b; };
  k.append(el('em', '', '⏸'), el('h2', '', 'Mola!'), el('p', '', 'Maç gecesi daha bitmedi.'));
  const devam = dg('cm-devam', '▶', 'Oyuna devam', 'Kaldığın yerden', kapat);
  dg('cm-cik', '🚪', 'Oyundan ayrıl', 'Transfer Gecesi ana menüsüne dön', () => { kapat(); cikisOnay = true; $('gCik').click(); });
  if (S() && S().faz !== 'oda' && !S().mola) { const m = el('div', 'cm-mola'); m.append(el('small', '', '⏸ Herkes için mola ver')); [10, 30, 60, 120].forEach(sn => { const b = el('button', '', sn + ' sn'); b.type = 'button'; b.onclick = () => { kapat(); molaIste(sn); }; m.append(b); }); devam.after(m); }
  K.append(k); document.body.append(K); addEventListener('keydown', tus, true); devam.focus();
}
document.head.append(Object.assign(document.createElement('style'), { textContent: `
#cikmenu{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:radial-gradient(circle,#2a1c6ecc,#050818ee);animation:cmac .2s}
#cikmenu .cm-kutu{position:relative;width:min(440px,92vw);display:grid;gap:12px;padding:46px 26px 24px;text-align:center;border-radius:32px;border:4px solid #ffd45a;background:linear-gradient(165deg,#33208a,#10163f);box-shadow:0 0 50px #ffc93a88,0 26px 50px #000c;color:#fff;animation:cmgel .42s cubic-bezier(.2,1.6,.4,1)}
#cikmenu em{position:absolute;left:50%;top:-40px;translate:-50% 0;width:76px;height:76px;display:grid;place-items:center;border-radius:50%;font-style:normal;font-size:36px;background:linear-gradient(#fff1a0,#ffb21f);color:#3a1d00;box-shadow:0 6px 0 #9a5a00}
#cikmenu h2{margin:0;font:900 38px var(--m-fb,Nunito),sans-serif;color:#ffe36a}#cikmenu p{margin:-8px 0 4px;font:800 15px Nunito,sans-serif;color:#cbd6ff}
#cikmenu button{display:flex;align-items:center;gap:16px;text-align:left;padding:13px 20px;border:3px solid #fff;border-radius:22px;color:#fff;cursor:pointer;transition:transform .12s}
#cikmenu button i{font-style:normal;font-size:32px;width:40px;text-align:center}#cikmenu button span{display:grid}#cikmenu button b{font:900 24px var(--m-fb,Nunito),sans-serif;text-shadow:0 2px 0 #0007}#cikmenu button small{font:700 13px Nunito,sans-serif;opacity:.92}
#cikmenu .cm-devam{background:linear-gradient(#5ff09a,#0f9e63);box-shadow:0 6px 0 #05593a}#cikmenu .cm-cik{background:linear-gradient(#ff7a86,#c81e46);box-shadow:0 6px 0 #7a0d28}
#cikmenu .cm-mola{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:10px;border-radius:20px;background:#ffffff14}#cikmenu .cm-mola small{grid-column:1/-1;font:900 14px Nunito,sans-serif;color:#ffe36a}#cikmenu .cm-mola button{justify-content:center;padding:10px 0;border-radius:16px;font:900 19px var(--m-fb,Nunito),sans-serif;background:linear-gradient(#ffc84a,#e0701c);box-shadow:0 5px 0 #8a3d00}
#cikmenu button:hover,#cikmenu button:focus-visible{transform:scale(1.04);outline:3px solid #ffd45a;outline-offset:3px}
.mg.mg.mg .mgyazi div.yr:not(.gol):not(.tur):not(.imza){position:relative;background:linear-gradient(105deg,var(--y1),var(--y2))!important;color:#fff!important;border:3px solid #fff!important;border-radius:20px!important;clip-path:none!important;padding:11px 34px 12px!important;text-align:center!important;box-shadow:0 0 30px var(--y1),0 12px 24px #000a!important;text-shadow:0 2px 0 #0007;animation:golvur .45s cubic-bezier(.2,1.9,.4,1) both!important}
.mg.mg.mg .mgyazi div.yr:not(.gol):not(.tur):not(.imza) b{font:italic 900 40px/1.1 var(--m-fb,Nunito),sans-serif!important;text-transform:uppercase}.mg.mg.mg .mgyazi div.yr small{color:#fff!important;font-weight:800!important}
.mgyazi div.yr[data-s] b::before{content:attr(data-none)}.mgyazi div.yr[data-s]::before{content:attr(data-s);position:absolute;left:-22px;top:50%;translate:0 -50%;font-size:40px;text-shadow:none;filter:drop-shadow(0 4px 6px #000a)}
.yr-kirmizi{--y1:#ff3b4e;--y2:#8e0f3c}.yr-turuncu{--y1:#ff9a2e;--y2:#c2410c}.yr-camgobegi{--y1:#22c8ee;--y2:#1d4ed8}.yr-mor{--y1:#a855f7;--y2:#3b1d8f}.yr-yesil{--y1:#2fd384;--y2:#0b6b52}.yr-altin{--y1:#ffb21f;--y2:#a85400}.yr-mavi{--y1:#3f8bff;--y2:#2a1c6e}
@keyframes cmac{from{opacity:0}}@keyframes cmgel{from{opacity:0;scale:.7}}
@media(prefers-reduced-motion:reduce){#cikmenu,#cikmenu *{animation:none!important}}` }));
/* toplamda kim önde: tablonun yanında küçük lider rozeti, skorun altında iki takımın hayvanı */
(() => {
  let mas = null, lider = '', yukle = false;
  const kutu = id => document.getElementById(id) || document.body.appendChild(Object.assign(el('div', 'krz'), { id }));
  const sil = () => ['krz-lider', 'krz-a', 'krz-b'].forEach(i => document.getElementById(i)?.remove());
  setInterval(() => {
    const T = document.querySelector('.mg .mgpd'), r = T && T.getBoundingClientRect(), s = typeof S === 'function' && S();
    const rows = T && r.width && innerWidth >= 960 && s && mv ? [...T.children].filter(x => x.dataset.id && x.lastElementChild) : [];
    if (rows.length < 2 || mv.kok.classList.contains('pcoo')) { sil(); lider = ''; return; }
    if (!window.BVMaskot) { if (!yukle) { yukle = true; document.head.append(Object.assign(document.createElement('script'), { src: 'lobi/maskot.js' })); } return; }
    if (!mas) mas = BVMaskot({ boy: 160 });
    const L = rows.map((x, i) => ({ id: x.dataset.id, t: parseInt(x.lastElementChild.textContent, 10) || 0, i })).sort((a, b) => b.t - a.t || a.i - b.i), m = s.macs[mv.sec];
    const doldur = (K, q, ek, ust) => {
      const o = s.oy.find(x => x.id === q.id); if (!o) return; const iz = q.id + ':' + q.t + ek; if (K.dataset.iz === iz) return; K.dataset.iz = iz; K.textContent = '';
      if (mas) { K.append(mas.koy(ek + q.id, o.hy || 'ayi')); }
      const y = el('span'); y.append(el('small', '', ust || o.ad), el('b', '', String(q.t))); K.append(y);
    };
    const K = kutu('krz-lider'), degisti = lider && lider !== L[0].id; lider = L[0].id;
    doldur(K, L[0], 'lider', '👑 ' + ((s.oy.find(o => o.id === L[0].id) || {}).ad || ''));
    K.style.right = (innerWidth - r.left + 8) + 'px'; K.style.top = Math.max(4, r.top) + 'px';
    if (degisti) { K.classList.remove('yeni'); void K.offsetWidth; K.classList.add('yeni'); mas?.tepki('lider' + L[0].id, 'sevin'); }
    [['krz-a', '.ta', m.a], ['krz-b', '.tb', m.b]].forEach(([kid, sec, id]) => {
      const h = mv.q('.mgsk ' + sec)?.getBoundingClientRect(), q = L.find(x => x.id === id); if (!h || !h.width || !q) return document.getElementById(kid)?.remove();
      const B = kutu(kid); doldur(B, q, 'skor', 'toplam'); B.classList.add('skr'); B.style.left = (h.left + h.width / 2) + 'px'; B.style.top = (h.bottom + 46) + 'px';
    });
  }, 500);
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
.krz{position:fixed;z-index:6;display:flex;align-items:center;gap:4px;padding:2px 12px 2px 2px;border-radius:99px;pointer-events:none;background:linear-gradient(120deg,#3a2a8c,#101640);border:3px solid #ffd45a;box-shadow:0 0 16px #ffc93a88,0 6px 14px #0009;color:#fff}
.krz canvas{position:static!important;order:-1;flex:none;margin:0!important;transform:none!important;width:62px!important;height:62px!important;border-radius:50%;background:radial-gradient(circle,#7d6ae0,#24186a)}.krz span{display:grid;line-height:1}.krz small{font:900 11px Nunito,sans-serif;color:#cbd6ff;white-space:nowrap;max-width:110px;overflow:hidden;text-overflow:ellipsis}.krz b{font:900 28px var(--m-fb,Nunito),sans-serif;color:#ffe36a}
.krz.skr{translate:-50% 0;border-width:2px;padding-right:10px}.krz.skr canvas{width:40px!important;height:40px!important}.krz.skr b{font-size:19px}.krz.skr small{font-size:9px}
.krz.yeni{animation:krvur .7s cubic-bezier(.2,2,.4,1)}@keyframes krvur{from{scale:1.4;filter:brightness(2)}}
#digermac{position:fixed;right:14px;top:38vh;z-index:40;display:grid;gap:2px;justify-items:center;padding:12px 20px;border:3px solid #fff;border-radius:22px;cursor:pointer;color:#fff;background:linear-gradient(150deg,#ff8a1f,#e0245e);box-shadow:0 6px 0 #7a0d38,0 0 26px #ff5a7a;animation:dmzip 1.2s ease-in-out infinite}
#digermac b{font:900 20px var(--m-fb,Nunito),sans-serif;text-shadow:0 2px 0 #0007}#digermac small{font:800 13px Nunito,sans-serif;background:#0005;border-radius:99px;padding:3px 10px;white-space:nowrap}#digermac:hover{filter:brightness(1.12);animation:none;transform:scale(1.06)}
@keyframes dmzip{50%{transform:scale(1.05)}}@media(prefers-reduced-motion:reduce){.krz,#digermac{animation:none!important}}` }));
  /* öbür maç sürüyorsa tek tuşla geç */
  setInterval(() => {
    let B = document.getElementById('digermac'); const s = typeof S === 'function' && S();
    const i = s && mv && s.faz === 'mac' && s.ft === 'oyna' && s.macs.length > 1 && document.querySelector('.mg') ? s.macs.findIndex((x, n) => n !== mv.sec && !x.bitti && !x.mini) : -1;
    if (i < 0) { B?.remove(); return; }
    const x = s.macs[i], benim = x.a === benId || x.b === benId, iz = [i, x.g.join(), benim].join(); if (B && B.dataset.iz === iz) return;
    if (!B) { B = el('button'); B.id = 'digermac'; B.type = 'button'; document.body.append(B); }
    B.dataset.iz = iz; B.textContent = ''; B.append(el('b', '', benim ? '↩ Kendi maçına dön' : '👁 Diğer maçı izle'), el('small', '', oyAd(x.a) + '  ' + x.g.join(' - ') + '  ' + oyAd(x.b)));
    B.onclick = () => { if (!mv) return; mv.sec = i; B.remove(); macCiz(S()); };
  }, 500);
})();
/* müzik düğmesi parlak olsun */
document.head.append(Object.assign(document.createElement('style'), { textContent: '.bvs-d.bvs-d.bvs-d{opacity:1!important;background:linear-gradient(#ff7ad0,#8b3ff0)!important;border:3px solid #fff!important;box-shadow:0 0 18px #ff5ac8,0 4px 10px #0008!important;color:#fff!important;filter:none!important;text-shadow:0 1px 3px #000a}' }));
/* sesler: hışırtı yerine yumuşak, müzikli tınılar */
(() => {
  const tini = (f, d, v, g = 0) => { const c = ac(); if (!c) return; const t = c.currentTime + g; [[1, 1], [2, .28], [3, .08]].forEach(([k, m]) => { const o = c.createOscillator(), a = c.createGain(); o.type = 'sine'; o.frequency.value = f * k; a.gain.setValueAtTime(.0006, t); a.gain.linearRampToValueAtTime(v * m, t + .012); a.gain.exponentialRampToValueAtTime(.0006, t + d / k); o.connect(a).connect(c.destination); o.start(t); o.stop(t + d / k + .02); }); };
  const eski = gurultu;
  /* uzun gürültüler (tribün, uğultu) kısık ve boğuk: tıslama duyulmasın; kısa vuruşlar aynı kalır */
  gurultu = (d, v, f, q) => d < .7 ? eski(d, v, f, q) : eski(d, v * .28, Math.min(f, 320), q);
  Object.assign(S_, {
    tik: () => tini(784, .18, .09),
    teklif: () => { tini(587, .2, .1); tini(880, .3, .1, .07); },
    tribun: () => [392, 523, 659, 784].forEach((f, i) => tini(f, .9, .07, i * .11)),
    isik: () => [659, 988, 1319, 1568].forEach((f, i) => tini(f, .5, .06, i * .07))
  });
})();

/* maçtan önce büyük seçim: zar mı, normal mi */
let zarMenuIz = '';
function zarMenu(K, iz) {
  if (zarMenuIz === iz) return; zarMenuIz = iz; document.getElementById('zarmenu')?.remove();
  const M_ = el('div'), ic = el('div', 'zm-ic'), D = el('div', 'zm-iki'); M_.id = 'zarmenu'; M_.setAttribute('role', 'dialog'); M_.setAttribute('aria-label', 'Maça nasıl başlayacaksın');
  const kapat = () => M_.remove();
  const kart = (cls, sim, ad, alt, satir, f) => { const b = el('button', 'zm-k ' + cls); b.type = 'button'; b.append(el('i', 'zm-sim', sim), el('b', '', ad), el('em', '', alt)); satir.forEach(([c, t]) => b.append(el('span', c, t))); b.onclick = () => { const h = document.querySelector(f); kapat(); h?.click(); }; D.append(b); };
  kart('zm-normal', '🛡', 'NORMAL OYNA', 'Zar kapışması yok', [['mavi', 'Takımın gücü neyse o'], ['mavi', 'Ne artar ne azalır'], ['gri', 'Risk yok']], '.mg .zarsec .mgbasb, .mg .pcalt .mgbasb');
  kart('zm-zar', '🎲', 'ZAR AT', 'Şansını dene', [['kotu', '⚀ ⚁ ⚂  1-2-3 atarsan takımın KÖTÜ oynar'], ['iyi', '⚃ ⚄ ⚅  4-5-6 atarsan takımın İYİ oynar'], ['sari', '1 = dağılırsın · 6 = coşarsın']], '.mg .zarb');
  const bak = el('button', 'zm-bak', '👀 Önce kadrolara bak'); bak.type = 'button'; bak.onclick = kapat;
  ic.append(el('h2', '', 'Maça nasıl çıkıyorsun?'), el('p', '', 'Zar yalnız kendi takımını etkiler. Rakip de atarsa iki zar maç başında yan yana açılır.'), D, bak); M_.append(ic); document.body.append(M_);
  const izle = setInterval(() => { const m = document.querySelector('.mg'); if (!M_.isConnected) return clearInterval(izle); if (!m || !K.isConnected || K.querySelector('button:disabled')) { kapat(); clearInterval(izle); } }, 300);
}
document.head.append(Object.assign(document.createElement('style'), { textContent: `
#zarmenu{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;background:radial-gradient(circle,#2a1c6ed9,#050818f2);color:#fff;text-align:center;animation:cmac .25s}
#zarmenu .zm-ic{width:min(860px,96vw);max-height:98vh;overflow:auto;padding:6px}
#zarmenu h2{margin:0;font:italic 900 clamp(28px,5.5vh,46px) var(--m-fb,Nunito),sans-serif;color:#ffe36a;text-shadow:0 4px 0 #0008}#zarmenu p{margin:4px 0 14px;font:800 15px Nunito,sans-serif;color:#cbd6ff}
#zarmenu .zm-iki{display:flex;gap:22px;justify-content:center;flex-wrap:wrap}
#zarmenu .zm-k{position:relative;overflow:hidden;width:370px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 16px 20px;border:4px solid #fff;border-radius:30px;color:#fff;cursor:pointer;transition:transform .15s;animation:cmgel .5s cubic-bezier(.2,1.6,.4,1) backwards}
#zarmenu .zm-normal{background:linear-gradient(165deg,#3fa9ff,#1c2f8f);box-shadow:0 0 34px #3f9bff,0 10px 0 #0e1a55}#zarmenu .zm-zar{background:linear-gradient(165deg,#ff5ac8,#6a1fc2);box-shadow:0 0 40px #ff5ac8,0 10px 0 #3b0f6e;animation-delay:.12s}
#zarmenu .zm-k:hover,#zarmenu .zm-k:focus-visible{transform:translateY(-8px) scale(1.04);outline:4px solid #ffd45a;outline-offset:4px}
#zarmenu .zm-sim{font-style:normal;font-size:clamp(56px,11vh,92px);line-height:1.05;filter:drop-shadow(0 8px 6px #0008);animation:zmzip 1.3s ease-in-out infinite}#zarmenu .zm-zar .zm-sim{animation:zmdon 1.6s ease-in-out infinite}
#zarmenu .zm-k b{font:italic 900 34px var(--m-fb,Nunito),sans-serif;text-shadow:0 3px 0 #0007}#zarmenu .zm-k em{font-style:normal;font:900 14px Nunito,sans-serif;padding:3px 14px;border-radius:99px;background:#0006;color:#ffe36a}
#zarmenu .zm-k>span{width:100%;box-sizing:border-box;padding:8px 6px;border-radius:13px;font:900 14.5px Nunito,sans-serif;background:#ffffff22}#zarmenu .zm-k>span.kotu{background:#d3203f}#zarmenu .zm-k>span.iyi{background:#108a52}#zarmenu .zm-k>span.sari{background:#ffd45a;color:#3a1d00}
#zarmenu .zm-k::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 40%,#ffffff55 50%,transparent 60%) 0 0/260% 100% no-repeat;animation:spsup 2.6s ease-in-out infinite;pointer-events:none}
#zarmenu .zm-bak{margin-top:24px;border:2px solid #fff8;border-radius:99px;background:#ffffff18;color:#fff;font:900 15px Nunito,sans-serif;padding:9px 22px;cursor:pointer}
@keyframes zmzip{50%{transform:translateY(-10px)}}@keyframes zmdon{40%{transform:rotate(200deg) scale(1.15)}60%,100%{transform:rotate(360deg)}}
.mg.mg.mg .zargos{display:flex;gap:70px;align-items:center;justify-content:center;background:radial-gradient(circle,#2a1c6ecc,#050818e8)}
.mg.mg.mg .zargos::after{content:'VS';position:absolute;left:50%;top:50%;translate:-50% -50%;font:italic 900 52px var(--m-fb,Nunito),sans-serif;color:#ffe36a;text-shadow:0 5px 0 #000a}
.mg.mg.mg .zargos .zark{width:290px;min-height:300px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:18px;border-radius:30px;border:5px solid var(--r);background:linear-gradient(165deg,#33208a,#10163f)!important;color:#fff!important;box-shadow:0 0 36px var(--r);animation:cmgel .45s cubic-bezier(.2,1.6,.4,1)}
.mg.mg.mg .zargos .zark b{font:900 26px var(--m-fb,Nunito),sans-serif;color:#fff}.mg.mg.mg .zargos .zark i{font-style:normal;font-size:130px;line-height:1;color:#fff}.mg.mg.mg .zargos .zark i.iyi{color:#5ff09a;filter:drop-shadow(0 0 20px #3dffa0)}.mg.mg.mg .zargos .zark i.kotu{color:#ff6678;filter:drop-shadow(0 0 20px #ff3b4e)}.mg.mg.mg .zargos .zark span{font:900 22px Nunito,sans-serif;color:#ffe36a}
@media(prefers-reduced-motion:reduce){#zarmenu,#zarmenu *{animation:none!important}}` }));
