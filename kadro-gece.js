/* Transfer Gecesi: açık artırma gecesinin olayları.
   Sürpriz oyuncu, kasa çarkı, gizli sponsor, yazı tura, gizli cevher, gecenin kuralı, kulüp kimliği, karşılaştırma.
   Ana betiğin genel işlevlerini sarar; kararları yalnızca oda kuran verir. */
(() => {
const G = {}, sar = (ad, f) => { G[ad] = window[ad]; window[ad] = f; };
const yuzde = (x, t) => Math.max(1, Math.round(x / t * 100));

/* ---------- gecenin kuralı ---------- */
const KURAL = {
  genc:   ['🌱', 'Gençlik gecesi', '23 yaş ve altı topçular +2 reyting', p => p[4] && p[4] <= 23 && !alty(p)],
  usta:   ['🧓', 'Ustalar gecesi', '32 yaş ve üstü topçular +2 reyting', p => p[4] >= 32],
  milli:  ['🇹🇷', 'Milli gece', 'Türk topçular +2 reyting', p => p[5] === 'Türkiye' && !alty(p)],
  latin:  ['🥁', 'Güney Amerika gecesi', 'Brezilyalı ve Arjantinliler +2 reyting', p => p[5] === 'Brezilya' || p[5] === 'Arjantin'],
  sponsor:['💼', 'Sponsor gecesi', 'Gizli sponsor bonusu iki kat', null],
  cevher: ['💎', 'Cevher gecesi', 'Pazarda bir değil üç gizli cevher var', null],
  sans:   ['🎡', 'Şanslı gece', 'Kasa çarkı kasan %20 altına inince açılır', null]
};
/* ---------- gizli sponsor şartları ---------- */
const asil = o => o.kad.filter(k => !k.alt && !k.sig);
const SPONSOR = {
  ulke:  ['Dünya Kargo', 'Kadronda en az 5 farklı ülke olsun', o => new Set(o.kad.map(k => P(k.p)[5])).size >= 5],
  kimya: ['Bağ Çimento', 'Kimyan en az 55 olsun', o => kimya(o.kad) >= 55],
  genc:  ['Taze Süt', '23 yaş ve altı en az 2 topçu al', o => asil(o).filter(k => P(k.p)[4] && P(k.p)[4] <= 23).length >= 2],
  usta:  ['Çınar Mobilya', '31 yaş ve üstü en az 2 topçu al', o => asil(o).filter(k => P(k.p)[4] >= 31).length >= 2],
  tutum: ['Kuruş Bank', 'Tek topçuya kasanın üçte birinden fazlasını verme', (o, K) => asil(o).length > 3 && Math.max(0, ...o.kad.map(k => k.f || 0)) <= K / 3],
  yildiz:['Parıltı Kuyumcu', '86 ve üstü en az 1 topçu al', o => o.kad.some(k => P(k.p)[6] >= 86)],
  ikiz:  ['Komşu Market', 'Aynı kulüpten 2 topçun olsun', o => { const s = {}; return asil(o).some(k => (s[P(k.p)[1]] = (s[P(k.p)[1]] || 0) + 1) > 1); }],
  kelepir:['Uygun Halı', 'En az 3 topçuyu değerinin altında al', o => asil(o).filter(k => k.f && k.f < ortFiyat(P(k.p), H.piyasa)).length >= 3]
};
const spPuan = A => A.kural === 'sponsor' ? 12 : 6;

/* ---------- kulüp kimliği ---------- */
const RENK = ['#ffd43f', '#ff7a6b', '#6fd3c1', '#8ec9f5', '#b79bff', '#ffb3c4', '#9ad36a', '#f5f1e4'];
const SLOGAN = ['Dostluk kazansın, biz de kazanalım', 'Kasa boş, gönül hoş', 'Önce savunma, sonra çay', 'Biz bitti demeden bitmez', 'Mahalleden Avrupa’ya', 'Top bizde, akıl bizde'];
const BOTK = [['Çaykara Gücü', 5], ['Limon Spor', 0], ['Demirci Birlik', 3], ['Kızıl Köşe', 1], ['Mor Menekşe', 4], ['Yeşil Vadi', 6], ['Kar Tanesi', 7], ['Turkuaz İdman', 2]];
const klTemiz = k => k && typeof k === 'object' ? { a: TEMIZ(k.a, 18), r: Math.max(0, Math.min(7, Math.floor(Number(k.r)) || 0)), s: TEMIZ(k.s, 44) } : null;
const klOku = () => { try { return klTemiz(JSON.parse(localStorage.getItem('tg_kulup'))) || { a: '', r: 0, s: '' }; } catch (e) { return { a: '', r: 0, s: '' }; } };
window.kulupRenk = o => o && o.kl ? RENK[o.kl.r] : '#ffd43f';

/* maskotlar yalnız uygulamada: salon oyunu ?hayvan= ile açar */
const HAYV = ['ayi', 'boga', 'kopek', 'kedi', 'tilki', 'baykus', 'dinozor', 'maymun'], benHy = (() => { const h = new URLSearchParams(location.search).get('hayvan'); return HAYV.includes(h) ? h : ''; })();
let mas = null; if (benHy) { ['lobi/maskot.js', 'lobi/sesler.js'].forEach(u => { const x = document.createElement('script'); x.src = u; document.head.append(x); }); }
const hses = (o, g) => { try { if (o && window.BVSes && mas) BVSes.cal(o.hy, g || .35); } catch (e) {} };
let gonderildi = false; Net.onUpdate(() => { if (benHy && !solo && Net.connected() && !gonderildi) { gonderildi = true; setTimeout(() => Net.setMine({ hy: benHy }), 0); } });

/* ===================== Oda kuran ===================== */
sar('baslat', function () {
  const h = G.baslat.apply(this, arguments); if (h || !H) return h; const A = H.acik;
  const L = Object.keys(KURAL).filter(k => { const f = KURAL[k][3]; if (A.mod === 'draft' && !f) return false; if (k === 'milli' && cfg.havuz === 'tr') return false; if (!f) return true; const n = H.sira.filter(i => f(P(i))).length; return A.mod === 'draft' || n >= 3 && n < H.sira.length * .7; });
  A.kural = L.length ? L[rnd(L.length)] : null; if (A.kural) anons(KURAL[A.kural][0], KURAL[A.kural][1], KURAL[A.kural][2]);
  const yer = new Map((solo ? [] : Net.players()).map(p => [p.peer, klTemiz(p.mine && p.mine.kl)])), bk = kar([...BOTK]);
  A.oy.forEach((o, i) => { const k = o.bot ? { a: bk[i % 8][0], r: bk[i % 8][1], s: SLOGAN[rnd(6)] } : solo ? klOku() : yer.get(o.id); o.kl = k && (k.a || k.s || k.r) ? k : { a: k && k.a || '', r: (k && k.r) || i % 8, s: k && k.s || '' }; });
  const hy = new Map((solo ? [] : Net.players()).map(p => [p.peer, String(p.mine && p.mine.hy || '')])), bos = kar(HAYV.filter(h => h !== benHy && ![...hy.values()].includes(h)));
  A.oy.forEach(o => { const h = o.id === benId && benHy || hy.get(o.id); o.hy = HAYV.includes(h) ? h : bos.length ? bos.pop() : HAYV[rnd(6)]; });
  if (A.mod !== 'draft') {
    const adaylar = kar(H.sira.filter(i => P(i)[6] >= 70 && P(i)[6] <= 80 && !kult(P(i)))); H.cevher = new Set(adaylar.slice(0, A.kural === 'cevher' ? 3 : 1));
    H.srpNo = Math.round(A.top * (.35 + Math.random() * .25)); H.srp = false; H.az = {};
    H.sp = {}; const S0 = kar(Object.keys(SPONSOR)); A.oy.forEach((o, i) => { H.sp[o.id] = S0[i % S0.length]; });
    setTimeout(() => { if (H && H.acik === A) A.oy.forEach(o => { if (!o.bot) fisla(o.id, { sp: H.sp[o.id], b: spPuan(A) }); }); }, 1500);
  }
  yayin(); return h;
});
sar('ekle', function (o, k) {
  G.ekle(o, k); const p = P(k.p), A = H.acik, f = A.kural && KURAL[A.kural][3]; if (f && f(p)) k.art = (k.art || 0) + 2;
  if (H.cevher && H.cevher.has(k.p)) { H.cevher.delete(k.p); const e = p[6] + (k.art || 0); k.art = (k.art || 0) + 6; k.cev = 1; H.yeniCev = [p[0], e, e + 6]; }
  return k;
});
/* sürpriz oyuncu: karanlık, spot ışığı, dönen kapalı kart, gizli teklif */
function surprizLot() {
  const A = H.acik, M_ = kar(Object.keys(ADET)).filter(m => alici(m).length > 1).sort((a, b) => (a === 'KL') - (b === 'KL')); if (!M_.length) return false;
  const al = new Set(A.oy.flatMap(o => o.kad.map(k => k.p)).concat(H.sira, H.elde)), hv = HAVUZ.find(h => h[0] === cfg.havuz)[3];
  for (const m of M_) {
    let L = OYUNCULAR.map((p, i) => i).filter(i => P(i)[3] === m && P(i)[6] >= 86 && !alty(P(i)) && !al.has(i)); const y = L.filter(i => hv(P(i))); if (y.length) L = y; if (!L.length) continue;
    const i = L[rnd(L.length)], p = P(i); H.p = i; H.teklif = {}; H.pas = {}; H.srp = true; A.no++; A.top++; A.haber = ''; A.faz = 'lot';
    A.lot = { m, pas: [], sonuc: null, kim: alici(m).map(o => o.id), zarf: true, surpriz: true, p: null, ver: [], ipucu: [] };
    anons('🔦', 'Sürpriz oyuncu', 'Işıklar söndü. Kim olduğu belli değil ama çok iyi. Gizli teklif ver.');
    Object.values(H.bot).forEach(clearTimeout); H.bot = {};
    A.oy.filter(o => o.bot && A.lot.kim.includes(o.id)).forEach(o => { H.bot[o.id] = setTimeout(() => islem(o.id, { t: 'kor', v: Math.min(tavan(o), Math.round(ortFiyat(p, H.piyasa) * (.35 + Math.random() * .85) / 5) * 5) }), 3500 + rnd(6500)); });
    kontSay(); gec(17000, kapat); return true;
  }
  return false;
}
sar('siradaki', function () {
  const A = H.acik; if (H.srp === false && A.no >= H.srpNo && surprizLot()) return;
  const n = H.anosNo; G.siradaki(); const L = H && H.acik.lot; if (!L || A.faz !== 'lot' || L.zarf || H.anosNo !== n) return;
  const k = A.kont[L.m] + 1, a = arayan(A, L.m); if (!H.az[L.m] && k < a && k <= 2 && A.oy.length > 2) { H.az[L.m] = 1; anons('⚠️', MAD[L.m] + ' azalıyor', k === 1 ? 'Son kart bu, ' + a + ' boş yer var' : k + ' kart kaldı, ' + a + ' boş yer var'); yayin(); }
});
/* kasa çarkı: her oyuncu gecede bir kez */
const DILIM = [[48, 0], [40, .03], [12, .08]];
sar('kapat', function () {
  const A = H.acik, L = A.lot, lotta = A.faz === 'lot'; H.yeniCev = null; const n = H.anosNo; G.kapat(); if (!lotta || A.faz !== 'satildi') return; let degis = false;
  const r = L.sonuc && L.sonuc.kim;
  if (H.yeniCev) { const c = H.yeniCev; anons('💎', 'Gizli cevher!', c[0] + ' aslında ' + c[1] + ' değil, ' + c[2]); degis = true; }
  else if (r && L.surpriz) { anons('🔦', oyuncu(r).ad + ' sürprizi kaptı', P(H.p)[0] + ' ' + P(H.p)[6]); degis = true; }
  else if (r && (L.tn || 0) >= 7 && H.anosNo === n) { anons('💪', oyuncu(r).ad + ' istediğini kaptı', L.tn + ' teklif süren kapışma'); degis = true; }
  if (A.mod !== 'draft') A.oy.forEach(o => {
    if (o.cark || !bosta(o) || o.para >= KASA * (A.kural === 'sans' ? .2 : .1)) return; let z = Math.random() * 100, i = 0; while ((z -= DILIM[i][0]) > 0 && i < 2) i++;
    const v = Math.max(i ? 5 : 0, Math.round(KASA * DILIM[i][1])); o.cark = { i, v, b: (H.carkNo = (H.carkNo || 0) + 1) }; degis = true;
    const g = H; setTimeout(() => { if (H !== g) return; o.para += v; o.cark.bitti = 1; if (v) anons(i === 2 ? '🌟' : '🎡', o.ad + ' çarktan ' + M(v) + ' kazandı', ''); yayin(); }, 5200);
    if (!o.bot) H.carkBekle = true;
  });
  if (H.carkBekle) { H.carkBekle = false; gec(Math.max(8200, H.bitis - Date.now()), siradaki); } else if (degis) yayin();
});
sar('islem', function (id, a) {
  if (H && a && a.t === 'at') { id = (H.es && H.es[id]) || id; return paraAt(id); }
  const L = H && H.acik.faz === 'lot' && H.acik.lot, f = L && L.fiyat, r = G.islem(id, a); if (L && a && a.t === 'teklif' && L.fiyat !== f) L.tn = (L.tn || 0) + 1; return r;
});
/* ---------- kapanış: sponsorlar açılır, 3. ve altındakiler yazı tura atar ---------- */
sar('kapanis', function () {
  const A = H.acik; if (H.turaOldu) return G.kapanis(); H.turaOldu = true; altyapi(true); A.lot = null;
  A.sp = A.mod === 'draft' ? [] : A.oy.map(o => { const s = SPONSOR[H.sp[o.id]], ok = !!s[2](o, KASA), b = ok ? spPuan(A) : 0; if (b) o.ekp = (o.ekp || 0) + b; return { id: o.id, ad: s[0], t: s[1], ok, b }; });
  const S1 = siraL(A.oy); A.tura = S1.length > 2 ? S1.slice(2).map(([o], i, L) => { const z = [...o.kad].sort((a, b) => guct(a) - guct(b))[0]; return { id: o.id, s: null, p: z.p, b: i === L.length - 1 ? 7 : 4, y: i + 3 }; }) : [];
  if (!A.sp.length && !A.tura.length) return G.kapanis(); A.faz = 'tura'; const w = A.sp.length ? 1400 + A.sp.length * 650 : 600; A.spSure = w;
  gec(w + (A.tura.length ? 11000 : 3200), turaSon); const g = H;
  A.tura.forEach(t => { if (oyuncu(t.id).bot) setTimeout(() => { if (H === g) paraAt(t.id); }, w + 1200 + rnd(3000)); });
});
function paraAt(id) {
  const A = H.acik, t = A.faz === 'tura' && A.tura.find(x => x.id === id); if (!t || t.s) return; t.s = Math.random() < .5 ? 'T' : 'Y';
  if (t.s === 'T') { const k = oyuncu(id).kad.find(x => x.p === t.p); if (k) k.art = (k.art || 0) + t.b; }
  if (A.tura.every(x => x.s)) gec(4600, turaSon); else yayin();
}
function turaSon() { const A = H.acik; if (A.faz !== 'tura') return; A.tura.forEach(t => { if (!t.s) { t.s = 'Y'; } }); G.kapanis(); }

/* ===================== Ekran ===================== */
const $$ = s => document.querySelector(s);
let sp = null, carkGor = 0, notZ = 0, tutZ = 0, turaIz = '';
sar('fisilti', function (y) { if (y && y.sp && SPONSOR[y.sp]) { sp = { k: y.sp, b: Number(y.b) || 6 }; spCiz(); return; } G.fisilti(y); });
Net.onWhisper(y => fisilti(y));
function spCiz() {
  const u = $('gPara'); if (!u) return; let d = $('gSp'); if (!sp) { if (d) d.remove(); return; }
  if (!d) { d = el('button', 'gsp'); d.id = 'gSp'; d.type = 'button'; u.before(d); d.onclick = () => { d.classList.toggle('acik'); }; d.classList.add('acik'); setTimeout(() => d.classList.remove('acik'), 7000); }
  const s = SPONSOR[sp.k]; d.textContent = ''; d.append(el('i', '', '🤫')); const t = el('span'); t.append(el('b', '', s[0]), el('small', '', s[1] + '. Tutarsa +' + sp.b + ' puan. Yalnız sen görüyorsun.')); d.append(t); d.setAttribute('aria-label', 'Gizli sponsorun');
}
/* sevimli notlar: yalnızca futbol huyları, kimseyi kırmaz */
const NOT = {
  'Erling Haaland': 'Kahvaltıda iki gol yer', 'Kylian Mbappé': 'Durduğunda bile önde', 'Lamine Yamal': 'Ödevini yapıp geldi', 'Vinícius Júnior': 'Çalım atmadan duramıyor', 'Jude Bellingham': 'Kollarını açtı, yer kalmadı', 'Arda Güler': 'Sol ayağı mektup yazar', 'Kenan Yıldız': 'Fotoğraf çekin, gol geliyor', 'Hakan Çalhanoğlu': 'Penaltıyı gözü kapalı atar', 'Mohamed Salah': 'Sağdan geliyor, herkes biliyor, yine geliyor', 'Virgil van Dijk': 'Onu geçen dönüp bir daha bakar', 'Rodri': 'Orta sahanın trafik polisi', 'Kevin De Bruyne': 'Pası gözüyle değil cetvelle atar', 'Harry Kane': 'Hem atar hem attırır, hem özür diler', 'Victor Osimhen': 'Maskesini takınca durmaz', 'Mauro Icardi': 'Ceza sahasında çay içer, gol atar', 'Leroy Sané': 'Çizgiyi yazlık yaptı', 'Lucas Torreira': 'Topu bulana kadar eve gitmez', 'Barış Alper Yılmaz': 'Motoru üç günde bir kapanır', 'Uğurcan Çakır': 'Top ona gelince üzülüyor', 'Ferdi Kadıoğlu': 'Sol bek mi sağ bek mi, ikisi de', 'Cole Palmer': 'Üşüyor ama atıyor', 'Bukayo Saka': 'Gülümseyip geçiyor', 'Declan Rice': 'Frikik mi? Ver bana', 'Martin Ødegaard': 'Topla konuşuyor', 'Bruno Fernandes': 'Hakemle de çok iyi anlaşır', 'Alisson Becker': 'Kaleci ama ara sıra gol de yazar', 'Emiliano Martínez': 'Penaltıda dans dersi verir', 'Ederson': 'Kaleci kılığında oyun kurucu', 'Thibaut Courtois': 'Kaleye sığmıyor', 'Jan Oblak': 'Sessiz sessiz kurtarır', 'Pedri': 'Topu saklar, bulana ödül var', 'Frenkie de Jong': 'Presin içinden yürüyerek çıkar', 'Raphinha': 'Yorulmak onda çalışmıyor', 'Robert Lewandowski': 'Takvime değil kaleye bakar', 'Lautaro Martínez': 'Lakabı boğa, huyu da boğa', 'Nicolò Barella': 'Ciğeri kiralık değil', 'Rafael Leão': 'Gülerek sprint atar', 'Achraf Hakimi': 'Bek dediler, kanat oldu', 'Ousmane Dembélé': 'Sağ mı sol mu, kendi de bilmiyor', 'Khvicha Kvaratskhelia': 'Soyadını spiker prova etti', 'Vitinha': 'Kaptırdığı topu müzeye koydular', 'Florian Wirtz': 'Pas arası göremezsin, o görür', 'Joshua Kimmich': 'Nereye koysan oynar', 'Michael Olise': 'Yüzü sakin, ayağı değil', 'Christian Pulisic': 'Kaptan geldi', 'Luka Modrić': 'Yaş mı? O sadece sayı', 'Cristiano Ronaldo': 'Zıpladı, hâlâ inmedi', 'Lionel Messi': 'Yürüyor sanma, plan yapıyor', 'Neymar': 'Topu gökkuşağından geçirir', 'Ronaldinho': 'Gülerek çalım, çalımla selam', 'Zinedine Zidane': 'Topu ipekle okşar', 'Diego Maradona': 'Yarım sahayı tek başına geçti', 'Pelé': 'Futbolun ilk emojisi', 'Ronaldo Nazário': 'Kaleciyi oturtup çay söyledi', 'Thierry Henry': 'Kenardan girer, köşeyi bulur', 'Zlatan Ibrahimović': 'Zlatan’ı alamazsın, Zlatan seni alır', 'Didier Drogba': 'Final mi var? Geldi', 'Gheorghe Hagi': 'Kırk metreden kale açık gözüküyor', 'Alex de Souza': 'Heykelini hak etti', 'Hakan Şükür': 'Maçın 11. saniyesinde hazır', 'Metin Oktay': 'Ağları delen şutun sahibi', 'Lefter Küçükandonyadis': 'Topu ver, gerisini Lefter’e bırak', 'Roberto Carlos': 'Frikiği barajın etrafından dolaşır', 'Andrea Pirlo': 'Kahvesini bitirip pasını attı', 'Xavi': 'Yüz pas, yüz isabet', 'Andrés Iniesta': 'Dar alanda geniş adam', 'Paolo Maldini': 'Kayarak müdahale mi? Gerek kalmadı', 'Gianluigi Buffon': 'Eldivenleri emekli olmak istemiyor', 'Carles Puyol': 'Saçı da savunma yapıyor', 'Sergio Ramos': 'Doksan üçte bir bakın', 'Claudio Taffarel': 'Penaltıda gülümser', 'Patrick Vieira': 'Orta sahada bacak boyu vergisi', 'Johan Cruyff': 'Dönüşü patentli', 'Franz Beckenbauer': 'Savunmadan dışarı gezmeye çıkar', 'Lev Yaşin': 'Kaleyi örümcek gibi örer', 'Kaká': 'Topla koşusu topsuzdan hızlı', 'Antoine Griezmann': 'Gol attı, telefonu açtı', 'Wout Weghorst': 'Boyu ofsaytta, kendi değil', 'Paulo Dybala': 'Maskesini eliyle takar', 'Viktor Gyökeres': 'Omuz atınca kapı açılır', 'Alexander Isak': 'Uzun ama topu yerden seviyor', 'Dominik Szoboszlai': 'Şutunun plakası var', 'Marcus Thuram': 'Babası da iyiydi, o da iyi' };
function not(L, s) {
  clearTimeout(notZ); const e = $$('#gKart .notb'); if (e) e.remove(); if (!L || kapali(s) || !OYUNCULAR[L.p]) return; const t = NOT[P(L.p)[0]]; if (!t) return;
  notZ = setTimeout(() => { const K = $('gKart'), x = S(); if (!x || x.no !== s.no || x.faz !== 'lot') return; const d = el('div', 'notb', t); K.append(d); notZ = setTimeout(() => d.remove(), 4600); }, 1300);
}
/* çark */
function carkAc(c) {
  carkGor = c.b; const d = el('div', 'carkk'), R = 120, dil = []; let a = 0; const SI = [[0, 12], [1, 10], [0, 12], [2, 6], [0, 12], [1, 10], [1, 10], [0, 12], [2, 6], [1, 10]];
  const yy = SI.map(([t, w]) => { const b = a, e = a + w * 3.6; a = e; const q = x => { const r = (x - 90) * Math.PI / 180; return (130 + R * Math.cos(r)).toFixed(1) + ' ' + (130 + R * Math.sin(r)).toFixed(1); }; dil.push([t, b, e]); const o = (b + e) / 2; return '<path d="M130 130L' + q(b) + 'A' + R + ' ' + R + ' 0 0 1 ' + q(e) + 'Z" fill="' + ['#e2604f', '#58c48c', '#ffd43f'][t] + '" stroke="#fff6dc" stroke-width="3"/><text x="130" y="38" transform="rotate(' + o + ' 130 130)" text-anchor="middle" font-size="17" font-weight="800" fill="' + ['#fff', '#0b3b27', '#3a2c00'][t] + '">' + (t ? '+' + Math.round(KASA * DILIM[t][1]) : '✕') + '</text>'; }).join('');
  d.innerHTML = '<div class="ck"><h2>Kasa çarkı</h2><p>Kasan azaldı. Gecede bir kez şansın var.</p><div class="cw"><svg viewBox="0 0 260 260">' + yy + '<circle cx="130" cy="130" r="20" fill="#fff6dc"/><circle cx="130" cy="130" r="11" fill="#143538"/></svg><i></i></div><b class="cs"></b></div>';
  document.body.append(d); const u = dil.filter(x => x[0] === c.i), z = u[Math.floor(Math.random() * u.length)], hedef = 360 * 6 - (z[1] + (z[2] - z[1]) * (.2 + Math.random() * .6)), sv = d.querySelector('svg'); let son = 0, t0 = 0;
  const don = t => { if (!d.isConnected) return; if (!t0) t0 = t; const w = Math.min(1, (t - t0) / 3900), k = hedef * (1 - Math.pow(1 - w, 3.2)); sv.style.transform = 'rotate(' + k + 'deg)'; const n = Math.floor(k / 36); if (n !== son) { son = n; nota(700, .03, .05, 'triangle'); } if (w < 1) return requestAnimationFrame(don); const cs = d.querySelector('.cs'); cs.textContent = c.v ? '+' + M(c.v) + ' kasana girdi' : 'Bu sefer olmadı'; cs.className = 'cs k' + c.i; c.v ? S_.iyi() : S_.eyvah(); if (c.i === 2) { document.body.append(konfetiKutu()); } };
  setTimeout(() => requestAnimationFrame(don), 500); setTimeout(() => { d.classList.add('git'); setTimeout(() => d.remove(), 350); }, 6900);
}
const konfetiKutu = () => { const k = el('div', 'konf'); for (let i = 0; i < 40; i++) { const x = el('i'); x.style.cssText = 'left:' + Math.random() * 100 + '%;animation-delay:' + Math.random() * .6 + 's;background:' + RENK[i % 8]; k.append(x); } setTimeout(() => k.remove(), 4500); return k; };

sar('al', function (s) {
  if (s && (s.faz === 'oda' || s.faz === 'tanitim')) { carkGor = 0; if (s.faz === 'oda') { sp = null; spCiz(); kulupPanel(); } turaIz = ''; }
  G.al(s); if (!s || !Array.isArray(s.oy)) return; const E = $('eOyun'), L = s.lot; E.classList.toggle('srp', !!(L && L.surpriz && (s.faz === 'lot')));
  const sonu = !!(s.faz === 'lot' && L && !L.joker && !L.surpriz && s.kont && Object.values(s.kont).every(n => !n)); E.classList.toggle('songun', sonu); saatCiz(sonu);
  if (mas) maskotTepki(s);
  const b = ben(); if (b && b.cark && !b.cark.bitti && b.cark.b !== carkGor && s.faz === 'satildi') carkAc(b.cark);
  if (s.faz === 'son' && host() && !$('bRov')) { const d = $$('#gIc .dug'); if (d) { const r = el('button', 'b tk', 'Rövanş'); r.id = 'bRov'; r.type = 'button'; r.onclick = () => { r.disabled = true; odayaDon(); setTimeout(() => $('btnBasla').click(), 500); }; d.prepend(r); } }
});
let masIz = '', masL = null;
function maskotTepki(s) {
  const L = s.lot; if (s.faz === 'lot' && L) { if (L.lider && L.lider !== masL) { masL = L.lider; mas.tepki(L.lider, 'alkis', 900); } if (s.no + 'l' !== masIz) { masIz = s.no + 'l'; masL = null; if (L.surpriz) mas.hepsi('sasir'); } return; }
  if (s.faz !== 'satildi' || !L || !L.sonuc || masIz === s.no + 's') return; masIz = s.no + 's'; const r = L.sonuc; if (!r.kim) return mas.hepsi('uzul');
  const o = s.oy.find(x => x.id === r.kim), y = !L.zarf && OYUNCULAR[L.p] ? fiyatYorum(r.f, ortFiyat(P(L.p), s.piyasa))[0] : '', t = kapali(s) ? 1000 : 250;
  setTimeout(() => { if (!mas) return; if (y === 'pah') { mas.tepki(r.kim, 'uzul'); setTimeout(() => mas && mas.hepsi('gul', r.kim), 500); hses(o, .3); } else { mas.tepki(r.kim, y === 'ucuz' || L.surpriz ? 'sevin' : 'gul'); hses(o, .4); if (y === 'ucuz') setTimeout(() => mas && mas.hepsi('sasir', r.kim), 400); } }, t);
}
let saatZ = 0;
function saatCiz(ac) {
  let d = $('gSaat'); if (!ac) { if (d) { d.remove(); clearInterval(saatZ); } return; } if (d) return;
  d = el('div', 'gsaat'); d.id = 'gSaat'; d.innerHTML = '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="92"/>' + Array.from({ length: 12 }, (_, i) => '<path d="M100 14v' + (i % 3 ? 9 : 16) + '" transform="rotate(' + i * 30 + ' 100 100)"/>').join('') + '<path class="ak" d="M100 104V52"/><path class="ye" d="M100 108V28"/></svg><b>Transferin son günü</b>'; $('eOyun').querySelector('.saha').after(d);
  let t = -58; const kur = () => { t = Math.min(0, t + 4); d.querySelector('.ye').style.transform = 'rotate(' + t + 'deg)'; d.querySelector('.ak').style.transform = 'rotate(' + (t / 12) + 'deg)'; nota(980, .025, .035, 'square'); }; kur(); saatZ = setInterval(kur, 1000);
}
sar('lotCiz', function (s, yeni) {
  G.lotCiz(s, yeni); const L = s.lot, b = ben(); if (yeni) not(L, s);
  let R = $('gSer'); if (!R) { R = el('p', 'gser'); R.id = 'gSer'; $('gKim').after(R); } R.textContent = ''; R.className = 'gser';
  if (s.faz === 'lot' && L && b && L.kim.includes(benId) && OYUNCULAR[L.p] && !kapali(s)) {
    const f = s.kural && KURAL[s.kural] && KURAL[s.kural][3], S0 = siraL(s.oy), r0 = S0.findIndex(x => x[0].id === benId) + 1, y = kPuan([...b.kad, { p: L.p, art: f && f(P(L.p)) ? 2 : 0 }]) + (b.kum || 0), r1 = 1 + S0.filter(x => x[0].id !== benId && x[1] > y).length, a = y - S0[r0 - 1][1];
    if (a > 0) { if (r1 < r0) { R.append('Alırsan ', el('b', '', r1 === 1 ? 'lider olursun' : r1 + '. sıraya çıkarsın')); R.classList.add('cik'); } else R.append('Alırsan ', el('b', '', '+' + a + ' puan')); }
  }
  document.querySelectorAll('#gRak .rk').forEach(d => { const o = s.oy.find(x => x.id === d.dataset.id); if (!o || !o.kl) return; d.style.setProperty('--kr', RENK[o.kl.r]); d.classList.add('klr'); if (o.kl.a) { const t = d.querySelector('b span'); if (t) t.append(el('em', 'kla', o.kl.a)); d.title = o.kl.a + (o.kl.s ? ': ' + o.kl.s : ''); } });
  if (benHy && window.BVMaskot && window.innerWidth >= 960 && s.oy.length <= 6) { if (!mas) mas = BVMaskot(); if (mas) { $('gRak').classList.add('mask'); document.querySelectorAll('#gRak .rk').forEach(d => { const o = s.oy.find(x => x.id === d.dataset.id); if (o && o.hy) d.append(mas.koy(o.id, o.hy)); }); } } else $('gRak').classList.remove('mask');
  const pr = $('gPara'); if (b && pr) pr.style.setProperty('--dolu', Math.max(.04, Math.min(1, b.para / KASA)));
  let kr = $('gKur'); if (s.kural && KURAL[s.kural]) { if (!kr) { kr = el('div', 'gkur'); kr.id = 'gKur'; $('gKont').before(kr); } const q = KURAL[s.kural]; if (kr.dataset.k !== s.kural) { kr.dataset.k = s.kural; kr.textContent = q[0] + ' ' + q[1]; kr.title = q[2]; kr.onclick = () => bildir(q[0], q[1], q[2]); } } else if (kr) kr.remove();
});
/* kartı basılı tut: karşılaştırma */
function kiyasAc() {
  const s = S(), L = s && s.lot, b = ben(); if (!L || s.faz !== 'lot' || kapali(s) || !OYUNCULAR[L.p] || $('gKiy')) return; const p = P(L.p), d = el('div', 'gkiy'); d.id = 'gKiy';
  const enIyi = o => o.kad.filter(k => mv_(k) === p[3]).sort((x, y) => guct(y) - guct(x))[0], sat = [[p[0], p[6], 'Pazarda', 'pz']];
  s.oy.forEach(o => { const k = enIyi(o); if (k) sat.push([P(k.p)[0], guct(k), o.id === benId ? 'Sende' : o.ad, o.id === benId ? 'bn' : '']); }); sat.sort((x, y) => y[1] - x[1]);
  d.append(el('h3', '', MAD[p[3]] + ' karşılaştırması')); sat.forEach(x => { const r = el('div', 'kr ' + x[3]), c = el('i'); c.style.width = Math.max(8, (x[1] - 55) / 45 * 100) + '%'; const t = el('span'); t.append(el('b', '', x[0]), el('small', '', x[2])); r.append(t, el('em', '', x[1])); r.prepend(c); d.append(r); });
  if (sat.length < 2) d.append(el('p', '', 'Bu mevkide henüz kimsenin topçusu yok')); if (b && b.kad.length) { const e = kimyaEtki(b.kad, L.p); d.append(el('p', '', e.L.length ? 'Kimyan +' + e.art + ' artar (' + e.L.slice(0, 2).map(x => x[1]).join(', ') + ')' : 'Kadronda kimse ile bağı yok')); } document.body.append(d);
}
const kiyasKapat = () => { clearTimeout(tutZ); const d = $('gKiy'); if (d) d.remove(); };
$('gKart').addEventListener('pointerdown', () => { clearTimeout(tutZ); tutZ = setTimeout(kiyasAc, 320); }); $('gKart').addEventListener('contextmenu', e => e.preventDefault());
['pointerup', 'pointercancel', 'blur'].forEach(e => window.addEventListener(e, kiyasKapat));
/* yazı tura ve sponsor ekranı */
sar('icCiz', function (s, yeni) { if (s.faz !== 'tura') return G.icCiz(s, yeni); turaCiz(s); });
function turaCiz(s) {
  const C = $('gIc'); delete C.dataset.sor; let D = C.querySelector('.tura');
  if (!D) {
    turaIz = ''; C.textContent = ''; D = el('div', 'tura'); C.append(D); C.scrollTop = 0;
    if (s.sp.length) { D.append(el('h2', '', 'Gizli sponsorlar açılıyor')); const g = el('div', 'spl'); s.sp.forEach((x, i) => { const o = s.oy.find(q => q.id === x.id), d = el('div', 'spk ' + (x.ok ? 'ok' : 'yok')); d.style.animationDelay = .5 + i * .65 + 's'; d.style.setProperty('--kr', kulupRenk(o)); const t = el('span'); t.append(el('b', '', o.ad + (x.id === benId ? ' (sen)' : '')), el('small', '', x.ad + ': ' + x.t)); d.append(t, el('em', '', x.ok ? '+' + x.b : 'Olmadı')); g.append(d); setTimeout(() => { if (d.isConnected) x.ok ? S_.iyi() : S_.kart(); }, 500 + i * 650); }); D.append(g); }
    if (s.tura.length) { const w = el('div', 'trk'); w.style.animationDelay = s.spSure / 1000 + 's'; w.append(el('h2', '', 'Yazı tura'), el('p', '', 'Tura gelirse en zayıf topçun güçlenir. Yazı gelirse bir şey değişmez.')); const g = el('div', 'trg'); s.tura.forEach(t => { const d = el('div', 'trp'); d.dataset.id = t.id; d.innerHTML = '<div class="para3"><div class="pr"><i class="tu"><svg viewBox="0 0 60 60"><path d="M12 42l-4-22 12 9 10-16 10 16 12-9-4 22z" fill="#8a5a00"/></svg></i><i class="ya">1</i></div><u></u></div>'; const o = s.oy.find(q => q.id === t.id); d.append(el('b', '', o.ad + (t.id === benId ? ' (sen)' : '')), el('small', '', t.y + '. sıra')); const r = el('p', 'trs'); if (t.id === benId) { const b = el('button', 'b tk', 'Parayı at'); b.type = 'button'; b.onclick = () => { b.disabled = true; yolla({ t: 'at' }); }; r.append(b); } else r.textContent = kitle(P(t.p)[0]) + ' için +' + t.b; d.append(r); g.append(d); }); w.append(g); D.append(w); }
  }
  s.tura.forEach(t => { if (!t.s) return; const d = D.querySelector('.trp[data-id="' + t.id + '"]'); if (!d || d.dataset.s) return; d.dataset.s = t.s; d.classList.add('at', t.s === 'T' ? 'tura1' : 'yazi1'); for (let i = 0; i < 9; i++) setTimeout(() => nota(1500 + i % 2 * 260, .03, .03, 'triangle'), i * 120); setTimeout(() => { const r = d.querySelector('.trs'); r.textContent = t.s === 'T' ? kitle(P(t.p)[0]) + ' +' + t.b + ' reyting' : 'Yazı, değişen yok'; r.className = 'trs ' + (t.s === 'T' ? 'iy' : 'ko'); t.s === 'T' ? S_.iyi() : S_.eyvah(); }, 1750); });
}
/* odada kulüp kimliği */
function kulupPanel() {
  const H1 = $('kisiler'); if (!H1 || $('klPan')) return; const k = klOku(), d = el('div', 'klpan'); d.id = 'klPan';
  const ad = el('input'), sl = el('input'), rk = el('div', 'klr2'), on = el('div', 'klon'); ad.maxLength = 18; sl.maxLength = 44; ad.placeholder = 'Kulübünün adı'; sl.placeholder = 'Sloganın'; ad.value = k.a; sl.value = k.s; ad.setAttribute('aria-label', 'Kulüp adı'); sl.setAttribute('aria-label', 'Slogan');
  const ciz = () => { on.style.setProperty('--kr', RENK[k.r]); on.innerHTML = '<svg viewBox="0 0 60 68"><path d="M30 3l25 8v23c0 16-11 26-25 31C16 60 5 50 5 34V11z" fill="var(--kr)" stroke="#fff6dc" stroke-width="3"/></svg>'; on.append(el('b', '', (k.a || 'BV').split(/\s+/).map(x => x[0]).join('').slice(0, 2).toLocaleUpperCase('tr'))); rk.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === k.r))); };
  let z = 0; const kay = () => { ciz(); try { localStorage.setItem('tg_kulup', JSON.stringify(k)); } catch (e) {} clearTimeout(z); z = setTimeout(() => { if (!solo && Net.connected()) Net.setMine({ kl: k }); }, 300); };
  ad.oninput = () => { k.a = TEMIZ(ad.value, 18); kay(); }; sl.oninput = () => { k.s = TEMIZ(sl.value, 44); kay(); }; RENK.forEach((r, i) => { const b = el('button'); b.type = 'button'; b.style.background = r; b.setAttribute('aria-label', 'Renk ' + (i + 1)); b.onclick = () => { k.r = i; S_.kart(); kay(); }; rk.append(b); });
  const zar = el('button', 'klz', '🎲'); zar.type = 'button'; zar.setAttribute('aria-label', 'Rastgele slogan'); zar.onclick = () => { k.s = sl.value = SLOGAN[rnd(SLOGAN.length)]; kay(); };
  const s2 = el('div', 'kls'); s2.append(sl, zar); const y = el('div', 'klf'); y.append(ad, s2, rk); d.append(on, y); H1.after(d); kay();
}
})();
