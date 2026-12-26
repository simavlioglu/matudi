/* Transfer Gecesi: açık artırma gecesinin olayları.
   Sürpriz oyuncu, kasa çarkı, gecenin modu ve ödülleri, teselli çarkı, gizli cevher, gecenin kuralı, kulüp kimliği, karşılaştırma.
   Ana betiğin genel işlevlerini sarar; kararları yalnızca oda kuran verir. */
(() => {
const G = {}, sar = (ad, f) => { G[ad] = window[ad]; window[ad] = f; };
const yuzde = (x, t) => Math.max(1, Math.round(x / t * 100));

/* ---------- gecenin modu: her oyunda başka bir büyük kural; son dört oyunda çıkan tekrar gelmez ---------- */
const KURAL = {
  kara:  ['🏷️', 'Kara Cuma', 'Bütün açılış fiyatları yarı yarıya', null, 'acik'],
  zengin:['💰', 'Zengin Gece', 'Herkesin kasası yüzde 30 fazla', null, 'para'],
  hizli: ['⚡', 'Hızlı Çekiç', 'Her topçu için süre yalnız 9 saniye', null, 'acik'],
  iade:  ['💸', 'İade Gecesi', 'Aldığın her topçunun yüzde 15’i kasana döner', null, 'para'],
  altin: ['🌟', 'Altın Topçu', 'Her dördüncü topçu altın: alana +8 reyting', null],
  zarli: ['🎲', 'Zarlı Transfer', 'Aldığın topçuya zar atılır: -3 ile +9 arası', null],
  genc:  ['🌱', 'Gençlik Gecesi', '23 yaş ve altı topçular +6 reyting', p => p[4] && p[4] <= 23 && !alty(p)],
  usta:  ['🧓', 'Ustalar Gecesi', '32 yaş ve üstü topçular +6 reyting', p => p[4] >= 32],
  milli: ['🇹🇷', 'Milli Gece', 'Türk topçular +6 reyting', p => p[5] === 'Türkiye' && !alty(p)],
  latin: ['🥁', 'Samba Gecesi', 'Brezilyalı ve Arjantinliler +6 reyting', p => p[5] === 'Brezilya' || p[5] === 'Arjantin']
};
/* gecenin ödülleri: herkese açık üç yarış, sonunda kazanana +8 puan. [simge, ad, açıklama, değer] */
const asil = o => o.kad.filter(k => !k.alt && !k.sig);
const enGuc = (o, m) => asil(o).filter(k => !m || mv_(k) === m).map(guct);
const ODUL = {
  pahali: ['💎', 'En pahalı transfer', 'Tek topçuya en çok parayı ver', o => Math.max(0, ...asil(o).map(k => k.f || 0))],
  para:   ['🐷', 'Cimri Başkan', 'Geceyi en çok parayla bitir', o => o.para, 'para'],
  kimya:  ['🤝', 'En uyumlu takım', 'En yüksek kimyayı kur', o => kimya(o.kad)],
  genc:   ['🌱', 'En genç kadro', 'Yaş ortalaması en düşük kadro', o => { const y = asil(o).map(k => P(k.p)[4]).filter(Boolean); return y.length > 2 ? 100 - y.reduce((t, x) => t + x, 0) / y.length : 0; }],
  ulke:   ['🌍', 'Dünya karması', 'En çok farklı ülkeden topçu al', o => new Set(asil(o).map(k => P(k.p)[5])).size],
  yildiz: ['⭐', 'Gecenin yıldızı', 'En yüksek reytingli topçuyu al', o => Math.max(0, ...enGuc(o))],
  kale:   ['🧤', 'Duvar kaleci', 'En iyi kaleciyi al', o => Math.max(0, ...enGuc(o, 'KL'))],
  gol:    ['⚽', 'Gol makineleri', 'Forvetlerinin toplamı en yüksek olsun', o => enGuc(o, 'FV').reduce((t, x) => t + x, 0)]
};
const liderler = (oy, k) => { const d = oy.map(o => ODUL[k][3](o)), e = Math.max(...d); const l = e > 0 ? oy.filter((o, i) => d[i] === e) : []; return l.length > 2 ? [] : l; };   /* üçten çok eşitlikte ödül boşa gider */
const ODUL_PUAN = 8;
const ODUL_DEDI = { pahali: 'Tek topçuya en çok parayı verdi', para: 'Geceyi en çok parayla bitirdi', kimya: 'En uyumlu takımı kurdu', genc: 'En genç takımı kurdu', ulke: 'En çok ülkeden topçu topladı', yildiz: 'En yıldız topçuyu aldı', kale: 'En iyi kaleciyi aldı', gol: 'En güçlü forvetleri aldı' };

/* ---------- kulüp kimliği ---------- */
const RENK = ['#ffd43f', '#ff7a6b', '#6fd3c1', '#8ec9f5', '#b79bff', '#ffb3c4', '#9ad36a', '#f5f1e4'];
const SLOGAN = ['Dostluk kazansın, biz de kazanalım', 'Kasa boş, gönül hoş', 'Önce savunma, sonra çay', 'Biz bitti demeden bitmez', 'Mahalleden Avrupa’ya', 'Top bizde, akıl bizde'];
const BOTK = [['Çaykara Gücü', 5], ['Limon Spor', 0], ['Demirci Birlik', 3], ['Kızıl Köşe', 1], ['Mor Menekşe', 4], ['Yeşil Vadi', 6], ['Kar Tanesi', 7], ['Turkuaz İdman', 2]];
const klTemiz = k => k && typeof k === 'object' ? { a: TEMIZ(k.a, 18), r: Math.max(0, Math.min(7, Math.floor(Number(k.r)) || 0)), s: TEMIZ(k.s, 44) } : null;
const klOku = () => { try { return klTemiz(JSON.parse(localStorage.getItem('tg_kulup'))) || { a: '', r: 0, s: '' }; } catch (e) { return { a: '', r: 0, s: '' }; } };
window.kulupRenk = o => o && o.kl ? RENK[o.kl.r] : '#ffd43f';

/* maskotlar yalnız uygulamada: salon oyunu ?hayvan= ile açar */
const HAYV = ['ayi', 'boga', 'kopek', 'kedi', 'tilki', 'baykus', 'dinozor', 'maymun'], benHy = (() => { const h = new URLSearchParams(location.search).get('hayvan'); return HAYV.includes(h) ? h : ''; })();
let mas = null; try { Object.defineProperty(window, 'geceMas', { get: () => mas, configurable: true }); } catch (e) {} if (benHy) { ['lobi/maskot.js', 'lobi/sesler.js'].forEach(u => { const x = document.createElement('script'); x.src = u; document.head.append(x); }); }
const hses = (o, g) => { try { if (o && window.BVSes && mas) BVSes.cal(o.hy, g || .35); } catch (e) {} };
let gonderildi = false; Net.onUpdate(() => { if (benHy && !solo && Net.connected() && !gonderildi) { gonderildi = true; setTimeout(() => Net.setMine({ hy: benHy }), 0); } });

/* ===================== Oda kuran ===================== */
sar('baslat', function () {
  const h = G.baslat.apply(this, arguments); if (h || !H) return h; const A = H.acik;
  let gecmis = []; try { gecmis = JSON.parse(localStorage.getItem('tg_mod')) || []; } catch (e) {}
  const L = Object.keys(KURAL).filter(k => { const f = KURAL[k][3], t = KURAL[k][4]; if (t === 'acik' && A.mod !== 'acik' || t === 'para' && parasiz(A.mod)) return false; if (k === 'milli' && cfg.havuz === 'tr') return false; if (!f) return true; const n = H.sira.filter(i => f(P(i))).length; return parasiz(A.mod) || n >= 3 && n < H.sira.length * .7; });
  const yeni = L.filter(k => !gecmis.includes(k)), L2 = yeni.length ? yeni : L;
  A.kural = L2.length ? L2[rnd(L2.length)] : null; A.modNo = Date.now(); if (A.kural) { try { localStorage.setItem('tg_mod', JSON.stringify([A.kural, ...gecmis].slice(0, 4))); } catch (e) {} anons(KURAL[A.kural][0], KURAL[A.kural][1], KURAL[A.kural][2]); }
  if (A.kural === 'zengin') A.oy.forEach(o => { o.para = Math.round(o.para * 1.3 / 5) * 5; });
  A.odul = kar(Object.keys(ODUL).filter(k => !(parasiz(A.mod) && (k === 'para' || k === 'pahali')))).slice(0, 3);
  const yer = new Map((solo ? [] : Net.players()).map(p => [p.peer, klTemiz(p.mine && p.mine.kl)])), bk = kar([...BOTK]);
  A.oy.forEach((o, i) => { const k = o.bot ? { a: bk[i % 8][0], r: bk[i % 8][1], s: SLOGAN[rnd(6)] } : solo ? klOku() : yer.get(o.id); o.kl = k && (k.a || k.s || k.r) ? k : { a: k && k.a || '', r: (k && k.r) || i % 8, s: k && k.s || '' }; });
  const hy = new Map((solo ? [] : Net.players()).map(p => [p.peer, String(p.mine && p.mine.hy || '')])), bos = kar(HAYV.filter(h => h !== benHy && ![...hy.values()].includes(h)));
  A.oy.forEach(o => { const h = o.id === benId && benHy || hy.get(o.id); o.hy = HAYV.includes(h) ? h : bos.length ? bos.pop() : HAYV[rnd(6)]; });
  if (!parasiz(A.mod)) {
    const adaylar = kar(H.sira.filter(i => P(i)[6] >= 70 && P(i)[6] <= 80 && !kult(P(i)))); H.cevher = new Set(adaylar.slice(0, 1));
    H.srpNo = Math.round(A.top * (.35 + Math.random() * .25)); H.srp = false; H.az = {};
  }
  yayin(); return h;
});
sar('ekle', function (o, k) {
  G.ekle(o, k); const p = P(k.p), A = H.acik, f = A.kural && KURAL[A.kural][3]; if (f && f(p)) k.art = (k.art || 0) + 6;
  if (A.kural === 'altin' && H.altin === k.p) { k.art = (k.art || 0) + 8; H.yeniMod = ['🌟', 'Altın topçu alındı', p[0] + ' +8 reyting']; }
  if (A.kural === 'zarli' && !k.alt && !k.sig) { const z = [-3, -1, 2, 4, 6, 9][rnd(6)]; k.art = (k.art || 0) + z; H.yeniMod = ['🎲', 'Zar: ' + (z > 0 ? '+' + z : z), p[0] + (z > 0 ? ' coştu' : ' formsuz çıktı')]; }
  if (H.cevher && H.cevher.has(k.p)) { H.cevher.delete(k.p); const e = p[6] + (k.art || 0); k.art = (k.art || 0) + 6; k.cev = 1; H.yeniCev = [p[0], e, e + 6]; }
  return k;
});
/* sürpriz oyuncu: karanlık, spot ışığı, dönen kapalı kart, gizli teklif */
function surprizLot() {
  const A = H.acik, M_ = kar(Object.keys(ADET)).filter(m => alici(m).length > 1).sort((a, b) => (a === 'KL') - (b === 'KL')); if (!M_.length) return false;
  const al = new Set(A.oy.flatMap(o => o.kad.map(k => k.p)).concat(H.sira, H.elde)), hv = HAVUZ.find(h => h[0] === cfg.havuz)[3];
  for (const m of M_) {
    let L = OYUNCULAR.map((p, i) => i).filter(i => P(i)[3] === m && P(i)[6] >= 86 && !alty(P(i)) && !al.has(i)); let y = L.filter(i => ligPool(P(i))); if (!y.length) y = OYUNCULAR.map((p, i) => i).filter(i => P(i)[3] === m && !alty(P(i)) && !al.has(i) && ligPool(P(i))).sort((a, b) => P(b)[6] - P(a)[6]).slice(0, 4); if (y.length) L = y; if (!L.length) continue;
    const fos = Math.random() < .25 ? fosTopcu(m) : null; L = fos != null ? [fos] : ikonZar(L);
    const i = L[rnd(L.length)], p = P(i); H.p = i; H.teklif = {}; H.pas = {}; H.srp = true; A.no++; A.top++; A.haber = ''; A.faz = 'lot';
    A.lot = { m, pas: [], sonuc: null, kim: alici(m).map(o => o.id), zarf: true, surpriz: true, p: null, ver: [], ipucu: [] };
    anons('🔦', 'Sürpriz oyuncu', 'Işıklar söndü. İyi çıkma şansı %75. Gizli teklif ver.');
    Object.values(H.bot).forEach(clearTimeout); H.bot = {};
    A.oy.filter(o => o.bot && A.lot.kim.includes(o.id)).forEach(o => { H.bot[o.id] = setTimeout(() => islem(o.id, { t: 'kor', v: Math.min(tavan(o), Math.round(ortFiyat(p, H.piyasa) * (.35 + Math.random() * .85) / 5) * 5) }), 3500 + rnd(6500)); });
    kontSay(); gec(25000, kapat); return true;
  }
  return false;
}
sar('siradaki', function () {
  const A = H.acik; if (H.srp === false && A.no >= H.srpNo && surprizLot()) return;
  const n = H.anosNo; G.siradaki(); const L = H && H.acik.lot; if (!L || A.faz !== 'lot') return;
  if (A.kural === 'kara' && !L.zarf && !L.dusen && L.fiyat) { L.fiyat = Math.max(KILIT, Math.round(L.fiyat / 10) * 5); yayin(); }
  if (A.kural === 'altin' && A.no % 4 === 0 && !L.zarf) { H.altin = H.p; L.altin = true; anons('🌟', 'ALTIN TOPÇU', 'Bunu alan +8 reyting kazanır'); yayin(); return; }
  if (A.kural === 'hizli' && !L.zarf && !L.dusen) gec(9000, kapat);
  if (L.zarf || H.anosNo !== n) return;
  const k = A.kont[L.m] + 1, a = arayan(A, L.m); if (!H.az[L.m] && k < a && k <= 2 && A.oy.length > 2) { H.az[L.m] = 1; anons('⚠️', MAD[L.m] + ' azalıyor', k === 1 ? 'Son kart bu, ' + a + ' boş yer var' : k + ' kart kaldı, ' + a + ' boş yer var'); yayin(); }
});
/* kasa çarkı: her oyuncu gecede bir kez */
const DILIM = [[48, 0], [40, .03], [12, .08]];
sar('kapat', function () {
  const A = H.acik, L = A.lot, lotta = A.faz === 'lot'; H.yeniCev = null; H.yeniMod = null; const n = H.anosNo; G.kapat(); if (!lotta || A.faz !== 'satildi') return; let degis = false;
  const r = L.sonuc && L.sonuc.kim;
  if (A.kural === 'iade' && r && L.sonuc.f) { const v = Math.round(L.sonuc.f * .15); oyuncu(r).para += v; if (v) anons('💸', oyuncu(r).ad + ' iade aldı', M(v) + ' kasasına döndü'); degis = true; }
  if (H.yeniMod) { anons(...H.yeniMod); degis = true; }
  else if (H.yeniCev) { const c = H.yeniCev; anons('💎', 'Gizli cevher!', c[0] + ' aslında ' + c[1] + ' değil, ' + c[2]); degis = true; }
  else if (r && L.surpriz) { anons('🔦', oyuncu(r).ad + ' sürprizi kaptı', P(H.p)[0] + ' ' + P(H.p)[6]); degis = true; }
  else if (r && (L.tn || 0) >= 7 && H.anosNo === n) { anons('💪', oyuncu(r).ad + ' istediğini kaptı', L.tn + ' teklif süren kapışma'); degis = true; }
  if (!parasiz(A.mod)) A.oy.forEach(o => {
    if (o.cark || !bosta(o) || o.para >= KASA * .1) return; let z = Math.random() * 100, i = 0; while ((z -= DILIM[i][0]) > 0 && i < 2) i++;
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
/* ---------- kapanış: ödüller açılır, 3. ve altındakiler teselli çarkını çevirir ---------- */
sar('kapanis', function () {
  const A = H.acik; if (H.turaOldu) return G.kapanis(); H.turaOldu = true; altyapi(true); A.lot = null;
  A.sp = (A.odul || []).flatMap(k => liderler(A.oy, k).map(o => { o.ekp = (o.ekp || 0) + ODUL_PUAN; return { id: o.id, ad: ODUL[k][0] + ' ' + ODUL[k][1], t: ODUL_DEDI[k], ok: true, b: ODUL_PUAN }; }));
  const S1 = siraL(A.oy); A.tura = S1.length > 2 ? S1.slice(2).map(([o], i, L) => { const z = [...o.kad].sort((a, b) => guct(a) - guct(b))[0]; return { id: o.id, s: null, p: z.p, son: i === L.length - 1, y: i + 3 }; }) : [];
  if (!A.sp.length && !A.tura.length) return G.kapanis(); A.faz = 'tura'; const w = A.sp.length ? 800 + new Set(A.sp.map(x => x.ad)).size * 2400 : 600; A.spSure = w;
  gec(w + (A.tura.length ? 9000 : 2200), turaSon); const g = H;
  A.tura.forEach(t => { if (oyuncu(t.id).bot) setTimeout(() => { if (H === g) paraAt(t.id); }, w + 1200 + rnd(3000)); });
});
/* teselli çarkı: dilim sırası ekranda da aynı; sıfır boş dilim, son sıradakine dolu dilimde +2 ek */
const CARK = [0, 4, 2, 6, 0, 10, 2, 4], CARK_SURE = 3400;
function paraAt(id) {
  const A = H.acik, t = A.faz === 'tura' && A.tura.find(x => x.id === id); if (!t || t.s) return;
  t.d = rnd(CARK.length); t.v = CARK[t.d] ? CARK[t.d] + (t.son ? 2 : 0) : 0; t.s = t.v ? 'T' : 'Y';
  if (t.v) { const k = oyuncu(id).kad.find(x => x.p === t.p); if (k) k.art = (k.art || 0) + t.v; }
  if (A.tura.every(x => x.s)) gec(CARK_SURE + 2200, turaSon); else yayin();
}
function turaSon() { const A = H.acik; if (A.faz !== 'tura') return; const kalan = A.tura.filter(t => !t.s); if (kalan.length) return kalan.forEach(t => paraAt(t.id)); G.kapanis(); }

/* ===================== Ekran ===================== */
const $$ = s => document.querySelector(s);
let carkGor = 0, notZ = 0, tutZ = 0, turaIz = '';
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
  if (s && (s.faz === 'oda' || s.faz === 'tanitim')) { carkGor = 0; if (s.faz === 'oda') { kulupPanel(); } turaIz = ''; }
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
    const f = s.kural && KURAL[s.kural] && KURAL[s.kural][3], S0 = siraL(s.oy), r0 = S0.findIndex(x => x[0].id === benId) + 1, y = kPuan([...b.kad, { p: L.p, art: f && f(P(L.p)) ? 6 : 0 }]) + (b.kum || 0), r1 = 1 + S0.filter(x => x[0].id !== benId && x[1] > y).length, a = y - S0[r0 - 1][1];
    if (a > 0) { if (r1 < r0) { R.append('Alırsan ', el('b', '', r1 === 1 ? 'lider olursun' : r1 + '. sıraya çıkarsın')); R.classList.add('cik'); } else R.append('Alırsan ', el('b', '', '+' + a + ' puan')); }
  }
  document.querySelectorAll('#gRak .rk').forEach(d => { const o = s.oy.find(x => x.id === d.dataset.id); if (!o || !o.kl) return; d.style.setProperty('--kr', RENK[o.kl.r]); d.classList.add('klr'); if (o.kl.a) { const t = d.querySelector('b span'); if (t) t.append(el('em', 'kla', o.kl.a)); d.title = o.kl.a + (o.kl.s ? ': ' + o.kl.s : ''); } });
  if (benHy && window.BVMaskot && window.innerWidth >= 960) { if (!mas) mas = BVMaskot(); if (mas) { $('gRak').classList.add('mask'); document.querySelectorAll('#gRak .rk').forEach(d => { const o = s.oy.find(x => x.id === d.dataset.id); const y = d.querySelector('.ks-hy'); if (o && o.hy && y) y.prepend(mas.koy(o.id, o.hy)); }); } } else $('gRak').classList.remove('mask');
  const pr = $('gPara'); if (b && pr) pr.style.setProperty('--dolu', Math.max(.04, Math.min(1, b.para / KASA)));
  let kr = $('gKur'); if (s.kural && KURAL[s.kural]) { if (!kr) { kr = el('div', 'gkur'); kr.id = 'gKur'; $('gKont').before(kr); } const q = KURAL[s.kural]; if (kr.dataset.k !== s.kural) { kr.dataset.k = s.kural; kr.textContent = q[0] + ' ' + q[1]; kr.title = q[2]; kr.onclick = () => bildir(q[0], q[1], q[2]); } } else if (kr) kr.remove();
  /* ödül yarışı: kim önde herkes görür */
  let od = $('gOdul'); if (s.odul && s.odul.length) { if (!od) { od = el('div'); od.id = 'gOdul'; $('gKont').before(od); } od.textContent = ''; s.odul.forEach(k => { const l = liderler(s.oy, k), ben_ = l.some(o => o.id === benId), x = el('button', ben_ ? 'bende' : ''); x.type = 'button'; x.append(el('b', '', ODUL[k][0] + ' ' + ODUL[k][1]), el('small', '', !l.length ? 'henüz kazanan yok' : ben_ ? 'Sen öndesin' : l.length > 2 ? 'berabere' : l.map(o => o.ad).join(', ') + ' önde')); x.onclick = () => bildir(ODUL[k][0], ODUL[k][1], ODUL[k][2] + '. Kazanan +' + ODUL_PUAN + ' puan.'); od.append(x); }); } else if (od) od.remove();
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
/* teselli çarkı ve ödül ekranı */
sar('icCiz', function (s, yeni) { if (s.faz !== 'tura') return G.icCiz(s, yeni); turaCiz(s); });
function turaCiz(s) {
  const C = $('gIc'); delete C.dataset.sor; let D = C.querySelector('.tura');
  if (!D) {
    turaIz = ''; C.textContent = ''; D = el('div', 'tura'); C.append(D); C.scrollTop = 0;
    if (s.sp.length) { D.append(el('h2', '', 'Gecenin ödülleri')); const g = el('div', 'odr'), grup = [...new Set(s.sp.map(x => x.ad))];
      grup.forEach((ad, i) => {
        const L = s.sp.filter(x => x.ad === ad), bende = L.some(x => x.id === benId), kim = L.map(x => x.id === benId ? 'SEN' : s.oy.find(q => q.id === x.id).ad).join(' ve '), bol = ad.indexOf(' '), em = ad.slice(0, bol), isim = ad.slice(bol + 1);
        const kart = cls => { const d = el('div', cls + (bende ? ' ben' : '')); d.append(el('i', '', em), el('small', '', isim), el('b', '', kim), el('span', '', L[0].t), el('em', '', '+' + L[0].b + ' PUAN')); return d; };
        const kucuk = kart('odk'); g.append(kucuk);
        /* sırayla sahneye: büyük kart, sonra sıradaki yerine iner */
        setTimeout(() => { if (!D.isConnected) return; const sah = el('div', 'ods'); sah.append(el('div', 'odi'), kart('odb')); document.body.append(sah); [523, 659, 784, 1047].forEach((f, n) => nota(f, .28, .09, 'triangle', n * .09));
          for (let n = 0; n < (bende ? 70 : 36); n++) { const pp = el('u', 'odp', ['✨', '⭐', '🎉', '🪙'][n % 4]), a = Math.random() * 6.283, u = 180 + Math.random() * 420; document.body.append(pp); pp.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * u + 'px,' + (Math.sin(a) * u + 160) + 'px) rotate(' + (Math.random() * 600 - 300) + 'deg)', opacity: 0 }], { duration: 1200 + Math.random() * 900, easing: 'cubic-bezier(.15,.7,.5,1)' }).onfinish = () => pp.remove(); }
          setTimeout(() => { sah.remove(); kucuk.classList.add('gel'); S_.kart(); }, 2200); }, 400 + i * 2400);
      });
      D.append(g); }
    if (s.tura.length) { const w = el('div', 'trk'); w.style.animationDelay = s.spSure / 1000 + 's'; setTimeout(() => D.isConnected && D.classList.add('cark'), s.spSure); w.append(el('h2', 'ckb', 'Teselli Çarkı'), el('p', 'cka', 'Podyumun altında kalma, çarkı çevir: en zayıf topçun güçlensin.')); const g = el('div', 'trg' + (s.tura.length > 3 ? ' cok' : '')); s.tura.forEach(t => {
      const d = el('div', 'trp'); d.dataset.id = t.id; const o = s.oy.find(q => q.id === t.id); d.style.setProperty('--kr', kulupRenk(o));
      const kut = el('div', 'ckk'), tek = el('div', 'ckt'); CARK.forEach((v, i) => { const n = el('b', v ? '' : 'bos', v ? '+' + (v + (t.son ? 2 : 0)) : 'BOŞ'); n.style.setProperty('--a', i * 45 + 22.5 + 'deg'); tek.append(n); }); kut.append(tek, el('u'), el('i', '', '⚽'));
      d.append(el('b', 'ckad', o.ad + (t.id === benId ? ' (sen)' : '')), el('small', '', t.y + '. sıra · ' + kitle(P(t.p)[0])), kut); const r = el('p', 'trs'); if (t.id === benId) { const b = el('button', 'ckbtn', 'ÇARKI ÇEVİR'); b.type = 'button'; b.onclick = () => { b.disabled = true; yolla({ t: 'at' }); }; r.append(b); } else r.textContent = 'Sırasını bekliyor'; d.append(r); g.append(d); }); w.append(g); D.append(w); }
  }
  s.tura.forEach(t => { if (!t.s || t.d == null) return; const d = D.querySelector('.trp[data-id="' + t.id + '"]'); if (!d || d.dataset.s) return; d.dataset.s = t.s; d.classList.add('don');
    const tek = d.querySelector('.ckt'), son = 360 * 6 - (t.d * 45 + 22.5) + (Math.random() - .5) * 30; tek.animate([{ rotate: '0deg' }, { rotate: son + 'deg' }], { duration: CARK_SURE, easing: 'cubic-bezier(.12,.65,.08,1)', fill: 'forwards' });
    d.querySelector('.trs').textContent = 'Dönüyor...'; let z = 0; for (let i = 0; i < 26; i++) { z += 60 + i * i * .34; if (z < CARK_SURE - 300) setTimeout(() => nota(1100 + i % 2 * 220, .03, .04, 'square'), z); }
    setTimeout(() => { if (!d.isConnected) return; const r = d.querySelector('.trs'); d.classList.add(t.v ? (t.v >= 8 ? 'buyuk' : 'iyi') : 'kotu'); d.querySelector('.ckk').append(el('strong', 'cks', t.v ? '+' + t.v : 'BOŞ')); r.textContent = t.v ? kitle(P(t.p)[0]) + ' +' + t.v + ' güç kazandı!' : 'Boş geldi, değişen yok'; r.className = 'trs ' + (t.v ? 'iy' : 'ko'); t.v ? S_.iyi() : S_.eyvah(); if (t.v >= 8) [784, 1047, 1319, 1568].forEach((f, i) => nota(f, .25, .09, 'triangle', i * .09)); }, CARK_SURE + 50); });
}
document.head.append(Object.assign(document.createElement('style'), { textContent: `.tura{max-width:1100px!important}.tura .ckb{font-size:clamp(34px,7vh,66px)!important;line-height:1;color:#ffe06a!important;text-shadow:0 5px 0 #7a3b00,0 0 34px #ffb82e}.tura .cka{color:#fff!important;font-size:clamp(14px,2.2vh,19px)}
.tura .trg{gap:22px}.tura .trp{width:290px;padding:14px 14px 12px;border-radius:30px;background:linear-gradient(180deg,#3b2390,#130c34);border:3px solid var(--kr);box-shadow:0 14px 34px #000a,0 0 26px color-mix(in srgb,var(--kr) 50%,transparent);color:#fff}.tura .trg.cok .trp{width:230px}
.tura .ckad{font-size:20px}.tura .trp small{color:#c9c4ff!important}
.ckk{position:relative;width:100%;aspect-ratio:1;margin:10px 0 6px}.ckt{position:absolute;inset:0;border-radius:50%;border:9px solid #ffd45a;box-shadow:0 0 0 4px #7a4a00,0 0 30px #ffb82e88,inset 0 0 20px #0008;background:conic-gradient(#3a3350 0 45deg,#1fa862 0 90deg,#2f7fe0 0 135deg,#8a3fe0 0 180deg,#3a3350 0 225deg,#f0a100 0 270deg,#2f7fe0 0 315deg,#1fa862 0)}
.ckt b{position:absolute;inset:0;rotate:var(--a);text-align:center;padding-top:8%;font-size:24px;font-weight:900;color:#fff;text-shadow:0 2px 4px #000}.ckt b.bos{font-size:16px;opacity:.7}
.ckk>u{position:absolute;left:50%;top:-10px;margin-left:-15px;border:15px solid transparent;border-top:28px solid #fff;filter:drop-shadow(0 3px 4px #000a)}
.ckk>i{position:absolute;left:50%;top:50%;translate:-50% -50%;width:54px;height:54px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:30px;background:#fff;border:4px solid #ffd45a;box-shadow:0 3px 10px #000a}
.ckbtn{border:0;border-radius:99px;padding:13px 28px;font:inherit;font-weight:900;font-size:19px;cursor:pointer;color:#3a1d00;background:linear-gradient(#ffe06a,#ffab14);box-shadow:0 5px 0 #a35f00;animation:ckn .7s ease-in-out infinite alternate}.ckbtn:disabled{opacity:.5;animation:none}
.tura .trp .trs{margin:4px 0 0;min-height:52px;display:grid;place-items:center;font-weight:900;font-size:18px}.tura .trp.iyi .trs,.tura .trp.buyuk .trs{font-size:30px;animation:ckz .5s cubic-bezier(.2,1.8,.4,1)}.tura .trp.buyuk{border-color:#ffd45a;box-shadow:0 0 0 4px #ffd45a,0 0 60px #ffc93a;animation:ckz .6s}.tura .trp.kotu{filter:saturate(.45) brightness(.8)}
@keyframes ckn{to{transform:scale(1.08)}}@keyframes ckz{40%{scale:1.1}}
@media (prefers-reduced-motion:reduce){.ckbtn,.tura .trp{animation:none!important}}` }));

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
/* oyun başında gecenin modu ve ödülleri büyük ekranda açılır */
let modNo = 0;
setInterval(() => {
  const s = typeof S === 'function' && S(); if (!s || !s.kural || !KURAL[s.kural] || !s.modNo || s.modNo === modNo) return; modNo = s.modNo;
  const q = KURAL[s.kural], d = el('div'); d.id = 'gMod'; const L = el('div', 'gmo');
  (s.odul || []).forEach(k => { const x = el('span'); x.append(el('i', '', ODUL[k][0]), el('b', '', ODUL[k][1]), el('small', '', ODUL[k][2])); L.append(x); });
  d.append(el('small', '', 'Bu gecenin modu'), el('i', '', q[0]), el('h2', '', q[1]), el('p', '', q[2]), el('em', '', 'Ödül yarışları: her biri +' + ODUL_PUAN + ' puan'), L, el('u', '', 'Geçmek için dokun'));
  d.onclick = () => d.remove(); document.body.append(d); S_.iyi(); setTimeout(() => d.remove(), 3800);
}, 250);
document.head.append(Object.assign(document.createElement('style'), { textContent: `#gMod{position:fixed;inset:0;z-index:10002;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.4vh;text-align:center;color:#fff;cursor:pointer;background:radial-gradient(circle at 50% 40%,#5a2ea6f5,#090720fc 72%);animation:gmgel .35s both}
#gMod>small{font-weight:900;font-size:clamp(16px,2.4vh,24px);opacity:.8}#gMod>i{font-style:normal;font-size:clamp(70px,17vh,170px);line-height:1;animation:gmzip .7s cubic-bezier(.2,1.8,.4,1) .2s both}
#gMod h2{margin:0;font-size:clamp(40px,9vh,92px);line-height:1;color:#ffe06a;text-shadow:0 6px 0 #6b3a00,0 0 50px #ffc93a;animation:gmzip .6s cubic-bezier(.2,1.6,.4,1) .45s both}#gMod p{margin:0;font-size:clamp(18px,3.4vh,32px);font-weight:900}
#gMod em{margin-top:2vh;font-style:normal;font-weight:900;color:#8ff7ff;font-size:clamp(14px,2.2vh,20px)}#gMod .gmo{display:flex;gap:14px;flex-wrap:wrap;justify-content:center}
#gMod .gmo span{width:230px;display:grid;justify-items:center;gap:4px;padding:14px 12px;border-radius:22px;background:#ffffff14;border:2px solid #ffffff44;animation:gmzip .5s cubic-bezier(.2,1.5,.4,1) both}#gMod .gmo span:nth-child(1){animation-delay:.9s}#gMod .gmo span:nth-child(2){animation-delay:1.15s}#gMod .gmo span:nth-child(3){animation-delay:1.4s}
#gMod .gmo i{font-style:normal;font-size:40px}#gMod .gmo b{font-size:18px}#gMod .gmo small{font-size:13.5px;opacity:.85}#gMod u{text-decoration:none;opacity:.55;font-size:13px}
#gOdul{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:4px 0}@media(min-width:960px){#gOdul{position:fixed;top:8px;right:8px;margin:0;z-index:40;flex-wrap:nowrap;max-width:31vw}#gOdul button{min-width:0}#gOdul b,#gOdul small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}#gOdul button{display:grid;border:2px solid #ffffff33;border-radius:14px;background:#0d1230cc;color:#fff;padding:4px 10px;font:inherit;line-height:1.2;cursor:pointer}#gOdul b{font-size:12.5px}#gOdul small{font-size:11.5px;opacity:.85}#gOdul .bende{border-color:#ffd45a;background:#4a3600e6}
@keyframes gmgel{from{opacity:0}}@keyframes gmzip{from{opacity:0;transform:scale(.2) rotate(-12deg)}}
@media (prefers-reduced-motion:reduce){#gMod,#gMod *{animation:none!important}}` }));
})();
/* gece sonu ekranının kendi teması: mor-altın final gecesi, dönen ışık huzmeleri */
document.head.append(Object.assign(document.createElement('style'), { textContent: `#gIc:has(.tura){position:fixed!important;inset:0!important;z-index:44;max-width:none!important;max-height:none!important;margin:0!important;overflow:auto;background:radial-gradient(circle at 50% 30%,#6a1f7a,#240a3d 45%,#0c0418 80%)!important;isolation:isolate}
#gIc:has(.tura)::before{content:'';position:fixed;left:50%;top:40%;width:220vmax;height:220vmax;margin:-110vmax;background:repeating-conic-gradient(#ffd45a14 0 8deg,transparent 8deg 20deg);animation:fndon 30s linear infinite;pointer-events:none;z-index:-1}
.tura h2:not(.ckb){font-size:clamp(28px,5vh,46px)!important;color:#ffe06a!important;text-shadow:0 4px 0 #6b2a00,0 0 30px #ffb82e}
.tura .spk{background:linear-gradient(120deg,#5a3a00,#2a1040)!important;border:2px solid #ffd45a!important;box-shadow:0 8px 20px #0008,0 0 18px #ffd45a55;color:#fff}.tura .spk em{font-size:28px!important;color:#ffe06a!important}
@keyframes fndon{to{rotate:360deg}}
@media (prefers-reduced-motion:reduce){#gIc:has(.tura)::before{animation:none!important}}` }));
/* gecenin ödülleri: büyük sahne kartı ve altta kalan üçlü */
document.head.append(Object.assign(document.createElement('style'), { textContent: `.odr{display:flex;gap:16px;justify-content:center;flex-wrap:wrap;margin:6px 0 10px}
.odk,.odb{display:grid;justify-items:center;text-align:center;color:#fff;background:linear-gradient(180deg,#7a5200,#2a1040);border:3px solid #ffd45a;border-radius:26px}
.odk{width:250px;padding:12px;gap:2px;visibility:hidden}.odk.gel{visibility:visible;animation:odgel .5s cubic-bezier(.2,1.7,.4,1)}
.odk i,.odb i{font-style:normal;line-height:1.1}.odk i{font-size:38px}.odk small{font-weight:900;color:#ffe06a;font-size:14px}.odk b{font-size:24px;line-height:1.1}.odk span{display:none}.odk em{font-style:normal;font-weight:900;color:#8dffba;font-size:18px}
.odk.ben,.odb.ben{background:linear-gradient(180deg,#0f8a55,#14103a);border-color:#8dffba}
.ods{position:fixed;inset:0;z-index:10001;display:grid;place-items:center;background:radial-gradient(circle at 50% 46%,#4a1a66f2,#0a0414fc 72%);animation:odko .25s both;overflow:hidden}
.odi{position:absolute;left:50%;top:50%;width:220vmax;height:220vmax;margin:-110vmax;background:repeating-conic-gradient(#ffd45a22 0 9deg,transparent 9deg 20deg);animation:fndon 8s linear infinite}
.odb{position:relative;width:min(640px,92vw);padding:3vh 24px;gap:1.2vh;border-width:6px;box-shadow:0 0 70px #ffc93a99,0 24px 60px #000c;animation:odbuyu .6s cubic-bezier(.2,1.7,.4,1) both}
.odb i{font-size:clamp(70px,16vh,150px);animation:odzip .6s ease-in-out .6s infinite alternate}.odb small{font-weight:900;color:#ffe06a;font-size:clamp(22px,4vh,38px)}.odb b{font-size:clamp(40px,9vh,86px);line-height:1;text-shadow:0 5px 0 #0007}.odb span{font-size:clamp(17px,3vh,28px);font-weight:800;opacity:.92}
.odb em{font-style:normal;font-weight:900;font-size:clamp(26px,5vh,46px);color:#3a1d00;background:linear-gradient(#ffe06a,#ffab14);border-radius:99px;padding:4px 34px;box-shadow:0 6px 0 #a35f00;animation:odbuyu .5s cubic-bezier(.2,2,.4,1) .5s both}
.odp{position:fixed;left:50%;top:46%;z-index:10002;text-decoration:none;font-size:30px;pointer-events:none}
@keyframes odko{from{opacity:0}}@keyframes odbuyu{from{opacity:0;transform:scale(.2) rotate(-10deg)}}@keyframes odzip{to{transform:translateY(-10px) scale(1.08)}}@keyframes odgel{from{opacity:0;transform:scale(1.6)}}
@media (prefers-reduced-motion:reduce){.ods *,.odk{animation:none!important}}
/* okunaklı: ödül kutuları, sıra satırı ve açıklamalar büyük */
.tura .odr .odk{width:300px}.tura .odr .odk i{font-size:48px}.tura .odr .odk small{font-size:19px}.tura .odr .odk b{font-size:30px}.tura .odr .odk em{font-size:24px}
.tura.cark .odr{zoom:.82!important}.tura .cka{font-size:clamp(19px,3vh,28px)!important;font-weight:900}
.tura .trg .trp small{font-size:clamp(19px,2.8vh,26px)!important;font-weight:900;color:#fff!important}.tura .trg .trp .ckad{font-size:clamp(28px,4.6vh,42px)!important}` }));
/* büyük çarklar: çark başlayınca ödüller küçülür, sonuç çarkın ortasında kocaman yazar */
document.head.append(Object.assign(document.createElement('style'), { textContent: `.odr{transition:zoom .4s}.tura.cark .odr{zoom:.62;margin:0}.tura.cark>h2{display:none}
.tura .trg .trp,.tura .trg.cok .trp{width:min(420px,56vh,92vw)}.tura .trg.cok .trp{width:min(300px,44vh,46vw)}
.tura .ckad{font-size:clamp(22px,3.6vh,32px)}.tura .trp small{font-size:15px}
.ckt b{font-size:clamp(28px,5.2vh,46px);padding-top:6%}.ckt b.bos{font-size:clamp(18px,3vh,28px);opacity:.85}.tura .trg.cok .ckt b{font-size:28px}.tura .trg.cok .ckt b.bos{font-size:17px}
.ckk>strong{position:absolute;left:50%;top:50%;translate:-50% -50%;z-index:3;min-width:56%;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font-size:clamp(54px,11vh,104px);font-weight:900;color:#3a1d00;background:radial-gradient(circle,#fff6c8,#ffc21a);border:8px solid #fff;box-shadow:0 0 50px #ffc93a,0 10px 30px #000c;animation:ckpat .55s cubic-bezier(.2,2,.4,1) both}
.tura .trg.cok .ckk>strong{font-size:52px}.tura .trp.kotu .ckk>strong{color:#fff;background:radial-gradient(circle,#8a8696,#3a3350)}
.tura .trp .trs,.tura .trp.iyi .trs,.tura .trp.buyuk .trs{font-size:clamp(19px,3.2vh,28px)!important;line-height:1.2}
@keyframes ckpat{from{scale:0;rotate:-40deg}}
@media (prefers-reduced-motion:reduce){.ckk>strong{animation:none!important}}` }));
