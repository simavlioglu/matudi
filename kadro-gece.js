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
/* yarıştaki sayı ekranda nasıl okunur */
const odulSayi = (k, v) => !(v > 0) ? '—' : k === 'pahali' || k === 'para' ? M(v) : k === 'genc' ? 'yaş ' + (100 - v).toFixed(1) : k === 'ulke' ? v + ' ülke' : k === 'kimya' ? v + ' kimya' : v + ' güç';
const ODUL_KISA = { pahali: 'En pahalı transferi yap', para: 'En çok parayla bitir', kimya: 'En yüksek kimyayı kur', genc: 'En genç kadroyu kur', ulke: 'En çok ülkeden topla', yildiz: 'En yıldız topçuyu al', kale: 'En iyi kaleciyi al', gol: 'En güçlü forvetler' };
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
  const L = Object.keys(KURAL).filter(k => { const f = KURAL[k][3], t = KURAL[k][4]; if (A.mod === 'sim') return false; if (t === 'acik' && A.mod !== 'acik' || t === 'para' && parasiz(A.mod)) return false; if (k === 'milli' && cfg.havuz === 'tr') return false; if (!f) return true; const n = H.sira.filter(i => f(P(i))).length; return parasiz(A.mod) || n >= 3 && n < H.sira.length * .7; });
  const yeni = L.filter(k => !gecmis.includes(k)), L2 = yeni.length ? yeni : L;
  A.kural = L2.length ? L2[rnd(L2.length)] : null; A.modNo = Date.now(); if (A.kural) { try { localStorage.setItem('tg_mod', JSON.stringify([A.kural, ...gecmis].slice(0, 4))); } catch (e) {} anons(KURAL[A.kural][0], KURAL[A.kural][1], KURAL[A.kural][2]); }
  if (A.kural === 'zengin') A.oy.forEach(o => { o.para = Math.round(o.para * 1.3 / 5) * 5; });
  A.odul = A.mod === 'sim' ? [] : kar(Object.keys(ODUL).filter(k => !(parasiz(A.mod) && (k === 'para' || k === 'pahali')))).slice(0, 3);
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
    const kr = kimyaEtki(b.kad, L.p), kutu = (cls, sayi, ad) => { const x = el('span', cls); x.append(el('b', '', sayi), el('small', '', ad)); return x; };
    const ust = el('div', 'al-ust'); ust.append(el('strong', '', 'ALIRSAN'), kutu('al-p', (a > 0 ? '+' : '') + a, 'PUAN'), kutu('al-k' + (kr.art > 0 ? '' : ' yok'), (kr.art > 0 ? '+' : '') + kr.art, 'KİMYA')); R.append(ust);
    const bas_ = r1 < r0 ? (r1 === 1 ? '👑 LİDER OLURSUN!' : '⬆ ' + r1 + '. sıraya çıkarsın') : ''; if (bas_) R.append(el('p', 'al-lider', bas_));
    if (kr.L.length) kr.L.slice(0, 2).forEach(([v, ad]) => { const p = el('p', 'al-bag v' + v); p.append('Kadronda ', el('b', '', ad), ' var → ', el('em', '', BAGAD[v]), ' 🔗'); R.append(p); });
    else R.append(el('p', 'al-alt', b.kad.length ? 'Kadrondakilerle bağı yok' : 'İlk topçun olur'));
    R.classList.add('buyuk'); if (kr.art >= 5 || r1 < r0 || kr.L.some(q => q[0] === 3)) R.classList.add('kap');
  }
  document.querySelectorAll('#gRak .rk').forEach(d => { const o = s.oy.find(x => x.id === d.dataset.id); if (!o || !o.kl) return; d.style.setProperty('--kr', RENK[o.kl.r]); d.classList.add('klr'); if (o.kl.a) { const t = d.querySelector('b span'); if (t) t.append(el('em', 'kla', o.kl.a)); d.title = o.kl.a + (o.kl.s ? ': ' + o.kl.s : ''); } });
  if (benHy && window.BVMaskot && window.innerWidth >= 960) { if (!mas) mas = BVMaskot(); if (mas) { $('gRak').classList.add('mask'); document.querySelectorAll('#gRak .rk').forEach(d => { const o = s.oy.find(x => x.id === d.dataset.id); const y = d.querySelector('.ks-hy'); if (o && o.hy && y) y.prepend(mas.koy(o.id, o.hy)); }); } } else $('gRak').classList.remove('mask');
  const pr = $('gPara'); if (b && pr) pr.style.setProperty('--dolu', Math.max(.04, Math.min(1, b.para / KASA)));
  let kr = $('gKur'); if (s.kural && KURAL[s.kural]) { if (!kr) { kr = el('div', 'gkur'); kr.id = 'gKur'; $('gKont').before(kr); } const q = KURAL[s.kural]; if (kr.dataset.k !== s.kural) { kr.dataset.k = s.kural; kr.textContent = ''; const y_ = el('div'); y_.append(el('small', '', 'BU GECENİN KURALI · ' + q[1]), el('b', '', q[2])); kr.append(el('i', '', q[0]), y_); kr.title = q[2]; kr.onclick = () => bildir(q[0], q[1], q[2]); } } else if (kr) kr.remove();
  /* ödül yarışı: kim önde herkes görür */
  let od = $('gOdul'); if (s.odul && s.odul.length) { if (!od) { od = el('div'); od.id = 'gOdul'; $('gKont').before(od); } od.textContent = ''; od.append(el('strong', '', '🏆 Gecenin yarışları: kazanan +' + ODUL_PUAN + ' puan')); const ben = s.oy.find(o => o.id === benId); s.odul.forEach(k => { const l = liderler(s.oy, k), ben_ = l.some(o => o.id === benId), x = el('button', ben_ ? 'bende' : ''); x.type = 'button'; const orta = el('span', 'od-o'); orta.append(el('b', '', ODUL_KISA[k])); const kz = el('u', l.length ? 'var' : '', !l.length ? 'kimse yok' : ben_ ? '👑 SEN' : l.map(o => o.ad).join(' · ')); if (l.length && !ben_) kz.style.setProperty('--r', kulupRenk(l[0])); orta.append(kz, el('small', '', !l.length ? 'ilk alan öne geçer' : odulSayi(k, ODUL[k][3](l[0])) + (ben && !ben_ ? ' · sende ' + odulSayi(k, ODUL[k][3](ben)) : ' ile öndesin'))); x.append(el('i', '', ODUL[k][0]), orta, el('em', '', '+' + ODUL_PUAN)); x.onclick = () => bildir(ODUL[k][0], ODUL[k][1], ODUL[k][2] + '. Kazanan +' + ODUL_PUAN + ' puan.'); od.append(x); }); } else if (od) od.remove();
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
  const s = typeof S === 'function' && S(); if (!s || !s.kural || !KURAL[s.kural] || !s.modNo || s.modNo === modNo) return; modNo = s.modNo; if (s.mola || s.faz === 'mac' || s.no > 0 && s.faz !== 'tanitim') return;   /* sonradan katılan / geri dönen oyuncuya tanıtım açılmasın */
  const q = KURAL[s.kural], d = el('div'); d.id = 'gMod'; const L = el('div', 'gmo');
  (s.odul || []).forEach(k => { const x = el('span'); x.append(el('i', '', ODUL[k][0]), el('b', '', ODUL[k][2]), el('small', '', ODUL[k][1]), el('strong', '', '+' + ODUL_PUAN + ' PUAN')); L.append(x); });
  d.append(el('small', '', 'Bu gecenin modu'), el('i', '', q[0]), el('h2', '', q[1]), el('p', '', q[2]), el('em', '', '🏆 Bu gece şunları yapan puan kazanır'), L, el('u', '', 'Geçmek için dokun'));
  d.onclick = () => d.remove(); document.body.append(d); S_.iyi(); setTimeout(() => d.remove(), 8000);
}, 250);
document.head.append(Object.assign(document.createElement('style'), { textContent: `#gMod{position:fixed;inset:0;z-index:10002;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.4vh;text-align:center;color:#fff;cursor:pointer;background:radial-gradient(circle at 50% 40%,#5a2ea6f5,#090720fc 72%);animation:gmgel .35s both}
#gMod>small{font-weight:900;font-size:clamp(16px,2.4vh,24px);opacity:.8}#gMod>i{font-style:normal;font-size:clamp(70px,17vh,170px);line-height:1;animation:gmzip .7s cubic-bezier(.2,1.8,.4,1) .2s both}
#gMod h2{margin:0;font-size:clamp(40px,9vh,92px);line-height:1;color:#ffe06a;text-shadow:0 6px 0 #6b3a00,0 0 50px #ffc93a;animation:gmzip .6s cubic-bezier(.2,1.6,.4,1) .45s both}#gMod p{margin:0;font-size:clamp(18px,3.4vh,32px);font-weight:900}
#gMod em{margin-top:2vh;font-style:normal;font-weight:900;color:#8ff7ff;font-size:clamp(14px,2.2vh,20px)}#gMod .gmo{display:flex;gap:14px;flex-wrap:wrap;justify-content:center}
#gMod .gmo span{width:230px;display:grid;justify-items:center;gap:4px;padding:14px 12px;border-radius:22px;background:#ffffff14;border:2px solid #ffffff44;animation:gmzip .5s cubic-bezier(.2,1.5,.4,1) both}#gMod .gmo span:nth-child(1){animation-delay:.9s}#gMod .gmo span:nth-child(2){animation-delay:1.15s}#gMod .gmo span:nth-child(3){animation-delay:1.4s}
#gMod .gmo i{font-style:normal;font-size:40px}#gMod .gmo b{font-size:18px}#gMod .gmo small{font-size:13.5px;opacity:.85}#gMod u{text-decoration:none;opacity:.55;font-size:13px}
#gOdul{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:4px 0}@media(min-width:960px){#gOdul{position:fixed;top:8px;right:8px;margin:0;z-index:40;flex-wrap:nowrap;max-width:31vw}#gOdul button{min-width:0}#gOdul b,#gOdul small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}#gOdul button{display:grid;border:2px solid #ffffff33;border-radius:14px;background:#0d1230cc;color:#fff;padding:4px 10px;font:inherit;line-height:1.2;cursor:pointer}#gOdul b{font-size:12.5px}#gOdul small{font-size:11.5px;opacity:.85}#gOdul .bende{border-color:#ffd45a;background:#4a3600e6}
#gMod>h2{font-size:clamp(40px,9vh,88px)!important;margin:0}#gMod>p{font:900 clamp(22px,4.4vh,40px)/1.2 var(--m-fb,Nunito),sans-serif!important;margin:0;padding:10px 30px;border-radius:99px;background:#ffd45a;color:#3a2400}
#gMod>em{font:900 clamp(18px,3vh,28px) var(--m-fb,Nunito),sans-serif!important;font-style:normal!important;margin-top:1.5vh}
#gMod .gmo{display:flex!important;gap:2vw!important;flex-wrap:wrap;justify-content:center;margin:0}#gMod .gmo>span{display:flex!important;flex-direction:column;align-items:center;gap:8px;width:min(28vw,300px);padding:2.4vh 14px!important;border-radius:26px!important;background:linear-gradient(165deg,#2b1f66,#141033)!important;border:4px solid #ffd45a!important;box-shadow:0 16px 34px #000a;animation:gmzip .6s cubic-bezier(.2,1.7,.4,1) both}#gMod .gmo>span:nth-child(2){border-color:#5fe3b0!important;animation-delay:.2s}#gMod .gmo>span:nth-child(3){border-color:#ff8fc0!important;animation-delay:.4s}
#gMod .gmo i{font-size:clamp(44px,9vh,84px);font-style:normal;line-height:1}#gMod .gmo b{font:900 clamp(17px,3vh,28px)/1.2 var(--m-fb,Nunito),sans-serif;text-align:center}#gMod .gmo small{font-size:15px;opacity:.75}#gMod .gmo strong{padding:4px 18px;border-radius:99px;background:#ffd45a;color:#3a2400;font:900 clamp(20px,3.4vh,32px) var(--m-fb,Nunito),sans-serif}
#gKur{display:flex!important;align-items:center;justify-content:center;gap:8px;margin:2px auto!important;padding:5px 12px 7px!important;width:100%;box-sizing:border-box;border-radius:16px!important;background:linear-gradient(100deg,#ffd45a,#ffab3d)!important;color:#3a2400!important;box-shadow:0 0 0 3px #fff8,0 8px 18px #0008;cursor:pointer;text-align:left}#gKur i{font-style:normal;font-size:30px;line-height:1}#gKur small{display:block;font:900 10.5px Nunito,sans-serif;letter-spacing:.5px;opacity:.75}#gKur b{display:block;font:900 clamp(15px,1.2vw,21px)/1.12 var(--m-fb,Nunito),sans-serif}
#gOdul strong{display:none}#gOdul#gOdul button{display:grid;grid-template-columns:auto 1fr auto;grid-template-areas:'i x e' 'o o o';align-items:center;column-gap:4px;text-align:center;padding:4px 7px 6px;border-width:3px;border-radius:16px;background:#141a45f7;min-width:0;cursor:pointer}#gOdul#gOdul i{grid-area:i;font-style:normal;font-size:25px;line-height:1.1}#gOdul#gOdul .od-o{grid-area:o;display:grid;min-width:0}#gOdul#gOdul b{font-size:13.5px;line-height:1.15;white-space:normal}#gOdul#gOdul small{font-size:11.5px;line-height:1.2;white-space:normal;color:#8fe0ff;font-weight:900}#gOdul#gOdul em{grid-area:e;font:900 20px var(--m-fb,Nunito),sans-serif;font-style:normal;color:#3a2400;background:#ffd45a;border-radius:10px;padding:0 8px}#gOdul#gOdul button.bende{background:#5a4200f7;border-color:#ffd45a;box-shadow:0 0 18px #ffd45a99}#gOdul#gOdul button.bende small{color:#ffe58a}
@media(min-width:960px){#gOdul#gOdul{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;top:3px;right:8px;width:clamp(564px,36vw,700px);max-width:none;height:76px;margin:0}
#gOdul#gOdul button{display:grid;grid-template-columns:auto 1fr;grid-template-rows:1fr;grid-template-areas:'i o';column-gap:5px;position:relative;height:76px;box-sizing:border-box;padding:3px 6px;border:3px solid #fff;border-radius:16px;text-align:left;background:linear-gradient(160deg,#ffe36a,#ffb224);color:#2a1800;box-shadow:0 5px 0 #0007,0 0 18px #ffc93a99;animation:odpar 2.4s ease-in-out infinite}
#gOdul#gOdul button:nth-of-type(2){background:linear-gradient(160deg,#8dffd0,#25c98a);box-shadow:0 5px 0 #0007,0 0 18px #3dffc899;animation-delay:.8s}#gOdul#gOdul button:nth-of-type(3){background:linear-gradient(160deg,#ffc2e0,#ff6fae);box-shadow:0 5px 0 #0007,0 0 18px #ff6fae99;animation-delay:1.6s}
#gOdul#gOdul i{font-size:28px;filter:drop-shadow(0 2px 2px #0006)}#gOdul#gOdul .od-o{align-content:center;gap:2px}#gOdul#gOdul b{font:900 16px/1.08 var(--m-fb,Nunito),sans-serif;color:#2a1800;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}#gOdul#gOdul small{font:900 12px/1.15 Nunito,sans-serif;color:#2a1800;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#gOdul#gOdul em{position:absolute;right:-4px;top:-3px;font-size:14px;padding:0 6px;background:#1b1240;color:#ffe36a;border-radius:0 12px 0 10px}
#gOdul#gOdul button.bende{background:linear-gradient(160deg,#fff,#ffe36a);border-color:#ff5a3c}#gOdul#gOdul button.bende small{color:#c0200a;opacity:1}
#eOyun#eOyun#eOyun #gRak>.rk:not(.ben){margin-top:24px!important}#eOyun#eOyun#eOyun#eOyun#eOyun #gRak>.rk:not(.ben)>p{height:40px!important;min-height:0!important;margin-top:0!important;margin-bottom:2px!important}#eOyun#eOyun#eOyun#eOyun#eOyun #gRak>.rk:not(.ben) .kulu s{height:46px!important}}
@keyframes odpar{0%,100%{transform:none}8%{transform:translateY(-3px) scale(1.04)}16%{transform:none}}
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

/* "Alırsan" kutusu: kazanacağın puan ve kimya büyük yazar; işine yarayan kart yanıp parlar */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
#eOyun#eOyun#eOyun#eOyun #gSer.buyuk{display:block;width:100%;box-sizing:border-box;margin:2px 0;padding:4px 8px 5px;border-radius:16px;background:linear-gradient(160deg,#10245a,#0b1636);border:3px solid #4a6cd4;color:#fff;text-align:center;font-size:inherit;opacity:1}
#eOyun#eOyun#eOyun#eOyun #gSer.buyuk.kap{border-color:#ffd45a;background:linear-gradient(160deg,#6b3b00,#2a1550);animation:alkap .8s ease-in-out infinite alternate}
#gSer .al-ust{display:flex;align-items:center;justify-content:center;gap:6px}#gSer .al-ust strong{font:900 14px var(--m-fb,Nunito),sans-serif;color:#ffe9a0;writing-mode:horizontal-tb}
#gSer .al-ust>span{display:flex;align-items:baseline;gap:4px;padding:0 8px;border-radius:11px;color:#062b17;background:#62f09a}#gSer .al-ust>span.al-p{background:#ffd45a;color:#3a2400}#gSer .al-ust>span.yok{background:#ffffff26;color:#cdd6ff}
#gSer .al-ust b{font:900 26px/1.2 var(--m-fb,Nunito),sans-serif;white-space:nowrap}#gSer .al-ust small{font:900 10px Nunito,sans-serif}
#gSer .al-alt{margin:2px 0 0;font:900 12.5px/1.2 Nunito,sans-serif;color:#bfe6ff}#gSer.kap .al-alt{color:#fff}
#eOyun#eOyun #gSer.buyuk~* {min-height:0}
@keyframes alkap{from{box-shadow:0 0 8px #ffd45a88;transform:scale(1)}to{box-shadow:0 0 28px #ffd45a,0 0 0 4px #ffd45a55;transform:scale(1.035)}}
/* kartlar seviyesine göre parlar: ikon gökkuşağı, altın güneş, gümüş buz, bronz bakır */
#gKart .yuz:not(.arka)::after,.fk.altin .fk-ic::after,.fk.ikon .fk-ic::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:4;mix-blend-mode:screen;background:linear-gradient(112deg,transparent 30%,var(--isik,#ffffff55) 46%,#ffffffcc 50%,var(--isik,#ffffff55) 54%,transparent 70%) 0 0/260% 100% no-repeat;animation:kartsup var(--hiz,3.6s) ease-in-out infinite}
#gKart .yuz.yildiz,.fk.altin{--isik:#ffd12e99;--hiz:1.9s}#gKart .yuz.efsane,.fk.ikon{--isik:#ff6ad588;--hiz:1.7s}#gKart .yuz.iyi{--isik:#7fd4ff66;--hiz:3s}#gKart .yuz:not(.yildiz):not(.efsane):not(.iyi):not(.arka){--isik:#ff9a5266}
#gKart .yuz.yildiz{box-shadow:0 0 0 3px #fff3b0,0 0 26px 6px #ffc61a!important;animation:altinisi 1.1s ease-in-out infinite alternate}
#gKart .yuz.efsane{box-shadow:0 0 0 3px #fff,0 0 28px 8px #ff5ad1!important;animation:ikonisi 3s linear infinite}
#gKart .yuz.iyi{box-shadow:0 0 0 2px #dff4ff,0 0 18px 3px #6cc6ff99!important}
#gKart .yuz:not(.yildiz):not(.efsane):not(.iyi):not(.arka){box-shadow:0 0 0 2px #ffd3ad,0 0 14px 2px #e0813f77!important}
#gKart .yuz.yildiz::before,#gKart .yuz.efsane::before{content:'✦  ✧      ✦    ✧        ✦   ✧     ✦';position:absolute;inset:6% 6% 40%;z-index:4;pointer-events:none;color:#fff;font-size:22px;line-height:2.6;white-space:pre-wrap;word-spacing:14px;text-shadow:0 0 10px #ffd45a,0 0 18px #fff;animation:kartyildiz 1.3s steps(2,jump-none) infinite}
@keyframes kartsup{0%{background-position:120% 0}60%,100%{background-position:-40% 0}}
@keyframes altinisi{to{box-shadow:0 0 0 4px #fff,0 0 48px 14px #ffd12e}}
@keyframes ikonisi{0%,100%{box-shadow:0 0 0 3px #fff,0 0 32px 10px #ff5ad1}33%{box-shadow:0 0 0 3px #fff,0 0 32px 10px #53d8ff}66%{box-shadow:0 0 0 3px #fff,0 0 32px 10px #ffd12e}}
@keyframes kartyildiz{50%{opacity:.25;transform:translateY(3px)}}
@media (prefers-reduced-motion:reduce){#gKart .yuz,#gKart .yuz::before,#gKart .yuz::after,.fk .fk-ic::after,#gSer{animation:none!important}}` }));
/* orta sütun sığsın diye gece kuralı şeridi ve "daha gelecek" kutusu biraz ince */
document.head.append(Object.assign(document.createElement('style'), { textContent: '#eOyun#eOyun#eOyun #gKur{padding:2px 10px 3px!important}#eOyun#eOyun#eOyun #gKur small{display:none}#eOyun#eOyun#eOyun #gKur b{font-size:clamp(13px,1vw,16px)}#eOyun#eOyun#eOyun #gKur i{font-size:22px}#eOyun#eOyun#eOyun#eOyun #gKont.msay{padding:4px 14px 5px;gap:0}#eOyun#eOyun#eOyun#eOyun #gKont.msay b{font-size:clamp(16px,1.35vw,24px)}#eOyun#eOyun#eOyun#eOyun #gKont.msay span{font-size:12px;line-height:1.15}' }));

/* "Alırsan" kutusunun parlak hali */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
#eOyun#eOyun#eOyun#eOyun #gSer.buyuk{position:relative;overflow:visible;margin-top:9px;padding:11px 6px 5px;border:3px solid transparent;border-radius:18px;background:linear-gradient(160deg,#3b1d8f,#171047) padding-box,conic-gradient(from var(--don,0deg),#ffd45a,#ff5ac8,#53d8ff,#62f09a,#ffd45a) border-box;box-shadow:0 0 20px #8f6bff99;animation:aldon 3s linear infinite}
#eOyun#eOyun#eOyun#eOyun #gSer.buyuk.kap{background:linear-gradient(160deg,#a04a00,#4a1070) padding-box,conic-gradient(from var(--don,0deg),#fff,#ffd45a,#ff8a00,#ffd45a,#fff) border-box;box-shadow:0 0 30px #ffc21f;animation:aldon 1.6s linear infinite,alzip 1s ease-in-out infinite}
#gSer.buyuk .al-ust{gap:8px}#gSer.buyuk .al-ust strong{position:absolute;left:50%;top:-12px;translate:-50% 0;white-space:nowrap;padding:1px 16px;border-radius:99px;font-size:14px;color:#3a1d00;background:linear-gradient(#fff1a0,#ffb21f);box-shadow:0 3px 0 #9a5a00}#gSer.buyuk .al-ust strong::before{content:'✨ '}#gSer.buyuk .al-ust strong::after{content:'SAN ✨';content:' ✨'}
#gSer.buyuk .al-ust>span{position:relative;overflow:hidden;flex:1;justify-content:center;border-radius:13px;box-shadow:0 4px 0 #0007,inset 0 2px 0 #ffffffaa}#gSer.buyuk .al-ust>span.al-p{background:linear-gradient(#fff2a8,#ffc21f)}#gSer.buyuk .al-ust>span.al-k{background:linear-gradient(#b9ffd8,#2fd384)}#gSer.buyuk .al-ust>span.al-k.yok{background:#ffffff22;box-shadow:none}
#gSer.buyuk .al-ust>span::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,#ffffffcc 50%,transparent 65%) 0 0/250% 100% no-repeat;animation:kartsup 2s ease-in-out infinite;pointer-events:none}#gSer.buyuk .al-ust>span.yok::after{display:none}
#gSer.buyuk .al-ust b{font-size:31px;animation:alsay .9s ease-in-out infinite alternate}#gSer.buyuk .al-ust small{font-size:11px}#gSer.buyuk .al-alt{color:#fff;font-size:13px}
@property --don{syntax:'<angle>';initial-value:0deg;inherits:false}
@keyframes aldon{to{--don:360deg}}@keyframes alzip{50%{transform:scale(1.045)}}@keyframes alsay{to{transform:scale(1.08)}}
@media (prefers-reduced-motion:reduce){#gSer,#gSer *{animation:none!important}}` }));

document.head.append(Object.assign(document.createElement('style'), { textContent: `
#gSer .al-lider{margin:3px 0 0;font:900 14px var(--m-fb,Nunito),sans-serif;color:#ffe36a}
#gSer .al-bag{margin:3px 0 0;padding:2px 4px;border-radius:10px;background:#ffffffee;color:#171047;font:800 12.5px/1.3 Nunito,sans-serif}#gSer .al-bag b{font-weight:900;font-size:14px}#gSer .al-bag em{font-style:normal;font-weight:900;padding:0 7px;border-radius:99px;background:#7cc4ff}#gSer .al-bag.v2 em{background:#ffd43f}#gSer .al-bag.v3 em{background:#3dffc8}
#eOyun#eOyun#eOyun .orta .fiyat{zoom:.86}` }));
/* orta sütun üst üste binmesin; bağ satırları tek satır ve okunur */
document.head.append(Object.assign(document.createElement('style'), { textContent: '#gSer .al-bag{white-space:nowrap;overflow:hidden;font-size:11.5px}#gSer .al-bag b{color:#171047;font-size:13px}#gSer .al-bag em{color:#171047;padding:0 5px}#eOyun#eOyun#eOyun#eOyun#eOyun #gKont.msay span{font-size:11px;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}#eOyun#eOyun#eOyun .orta .fiyat{zoom:.8}#eOyun#eOyun#eOyun .orta{grid-template-rows:auto auto 0 auto auto auto!important;align-content:start}' }));

/* yarış kartında kimin önde olduğu büyük yazsın */
document.head.append(Object.assign(document.createElement('style'), { textContent: '@media(min-width:960px){#gOdul#gOdul#gOdul button{height:94px}#gOdul#gOdul#gOdul{height:94px}#gOdul#gOdul#gOdul .od-o{gap:2px}#gOdul#gOdul#gOdul b{font-size:12.5px;-webkit-line-clamp:1}#gOdul#gOdul#gOdul small{font-size:11px}#gOdul#gOdul#gOdul i{font-size:20px}#gOdul u{display:block;text-decoration:none;font:900 14.5px/1.4 var(--m-fb,Nunito),sans-serif;padding:2px 5px;border-radius:9px;background:#0004;color:#2a1800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#gOdul u.var{background:#171047;color:#fff;box-shadow:inset 5px 0 0 var(--r,#ffd45a)}#gOdul button.bende u.var{background:#d81e45;color:#fff;box-shadow:none;animation:alsay .7s ease-in-out infinite alternate}#eOyun#eOyun#eOyun#eOyun #gRak{margin-top:18px}}' }));
/* açık artırma bitince: kim hangi yarışı kazandı, herkes görsün */
(() => {
  let gosterilen = null, gordum = false;
  setInterval(() => {
    const s = typeof S === 'function' && S(); if (!s || !s.odul) return;
    if (['lot', 'satildi'].includes(s.faz)) { gordum = true; return; }
    if (!gordum || !s.sp || gosterilen === s.modNo) return; gosterilen = s.modNo; gordum = false;
    const K = el('div'), L = el('div', 'ok-sira'); K.id = 'odulkazanan';
    s.odul.forEach((k, i) => {
      const l = liderler(s.oy, k), c = el('div', 'ok-k'), ben_ = l.some(o => o.id === benId); c.style.animationDelay = .3 + i * .5 + 's';
      c.append(el('i', '', ODUL[k][0]), el('small', '', ODUL_KISA[k]), el('b', '', !l.length ? 'Kazanan yok' : l.map(o => o.id === benId ? 'SEN' : o.ad).join(' · ')), el('em', '', !l.length ? 'ödül boşa gitti' : odulSayi(k, ODUL[k][3](l[0]))), el('strong', '', l.length ? '+' + ODUL_PUAN + ' PUAN' : '—'));
      if (l.length) c.style.setProperty('--r', kulupRenk(l[0])); if (ben_) c.classList.add('ben'); L.append(c);
    });
    K.append(el('h2', '', '🏆 Gecenin yarışları bitti!'), L, el('p', '', 'Devam etmek için tıkla')); K.onclick = () => K.remove(); document.body.append(K); setTimeout(() => K.remove(), 7000);
    try { S_.tribun(); } catch (e) {}
  }, 400);
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
#odulkazanan{position:fixed;inset:0;z-index:9100;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;background:radial-gradient(circle,#2a1c6eed,#050818f7);color:#fff;text-align:center;cursor:pointer}
#odulkazanan h2{margin:0;font:italic 900 46px var(--m-fb,Nunito),sans-serif;color:#ffe36a;text-shadow:0 4px 0 #0008}#odulkazanan p{margin:0;font:800 13px Nunito,sans-serif;opacity:.7}
#odulkazanan .ok-sira{display:flex;gap:20px;flex-wrap:wrap;justify-content:center}#odulkazanan .ok-k{width:280px;display:grid;justify-items:center;gap:8px;padding:20px 14px;border-radius:28px;border:5px solid var(--r,#778);background:linear-gradient(165deg,#33208a,#10163f);box-shadow:0 0 34px var(--r,#0000);animation:okgel .6s cubic-bezier(.2,1.7,.4,1) both}
#odulkazanan .ok-k.ben{background:linear-gradient(165deg,#c8780a,#7a1f6a)}#odulkazanan i{font-style:normal;font-size:70px;line-height:1.1}#odulkazanan small{font:800 14px Nunito,sans-serif;color:#cbd6ff}#odulkazanan b{font:900 30px var(--m-fb,Nunito),sans-serif}#odulkazanan em{font-style:normal;font:800 14px Nunito,sans-serif}#odulkazanan strong{font:900 24px var(--m-fb,Nunito),sans-serif;color:#3a1d00;background:linear-gradient(#fff1a0,#ffb21f);border-radius:99px;padding:4px 22px}
@keyframes okgel{from{opacity:0;transform:translateY(60px) scale(.5) rotate(-8deg)}}@media(prefers-reduced-motion:reduce){#odulkazanan *{animation:none!important}}` }));
})();
/* satışta herkes görsün: kim aldı, kaça aldı, kasasında ne kaldı; kadrodaki topçuda ödenen para */
(() => {
  let son = '';
  setInterval(() => {
    const s = typeof S === 'function' && S(); if (!s || !s.oy) return;
    const L = s.lot, x = L && L.sonuc, iz = x && x.kim ? s.modNo + ':' + s.no + ':' + x.kim : '';
    if (iz && iz !== son && ['lot', 'satildi'].includes(s.faz)) {
      son = iz; const o = s.oy.find(q => q.id === x.kim), p = OYUNCULAR[L.p];
      if (o && p) {
        document.getElementById('satis')?.remove(); const K = el('div'); K.id = 'satis'; K.style.setProperty('--r', kulupRenk(o));
        const y = el('span', 'sa-y'); y.append(el('b', '', (o.id === benId ? 'SEN' : o.ad) + (o.id === benId ? ' ALDIN!' : ' ALDI!')), el('small', '', kitle(p[0])));
        const od = el('span', 'sa-s od'); od.append(el('small', '', 'ödedi'), el('b', '', M(x.f || 0))); const kl = el('span', 'sa-s kl'); kl.append(el('small', '', 'kasada kaldı'), el('b', '', M(o.para)));
        K.append(el('i', '', '🔨'), y, od, kl); document.body.append(K); setTimeout(() => K.remove(), 3600);
      }
    }
    document.querySelectorAll('#eOyun .d[data-p]').forEach(d => {
      const n = +d.dataset.p; let k = null; for (const o of s.oy) { k = (o.kad || []).concat(o.yedekler || []).find(q => q.p === n); if (k) break; }
      const t = k && k.f ? M(k.f) : ''; if ((d.dataset.f || '') !== t) { if (t) d.dataset.f = t; else delete d.dataset.f; }
    });
  }, 300);
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
#eOyun .d[data-f]::after{content:attr(data-f);position:absolute;left:50%;bottom:-9px;translate:-50% 0;z-index:5;white-space:nowrap;padding:0 6px;border-radius:99px;font:900 11px/16px Nunito,sans-serif;color:#2a1800;background:linear-gradient(#fff1a0,#ffb21f);border:1px solid #7a4a00;pointer-events:none}
#eOyun#eOyun#eOyun#eOyun .rk .rkp::before{content:'kasa ';font-size:.55em;opacity:.8}
#satis{position:fixed;left:50%;top:44%;translate:-50% -50%;z-index:9050;display:flex;align-items:center;gap:18px;padding:18px 28px;border-radius:30px;border:5px solid var(--r,#ffd45a);background:linear-gradient(120deg,#33208af8,#10163ff8);color:#fff;box-shadow:0 0 50px var(--r,#ffd45a),0 20px 40px #000c;pointer-events:none;white-space:nowrap;animation:sagel .5s cubic-bezier(.2,1.8,.4,1)}
#satis i{font-style:normal;font-size:60px;animation:samer .6s ease-in-out 2}#satis .sa-y{display:grid}#satis .sa-y b{font:italic 900 40px var(--m-fb,Nunito),sans-serif;color:#ffe36a}#satis .sa-y small{font:900 20px Nunito,sans-serif}
#satis .sa-s{display:grid;justify-items:center;padding:8px 18px;border-radius:18px}#satis .sa-s small{font:800 13px Nunito,sans-serif}#satis .sa-s b{font:900 34px var(--m-fb,Nunito),sans-serif}#satis .od{background:#d3203f}#satis .kl{background:#108a52}
@keyframes sagel{from{opacity:0;scale:.4}}@keyframes samer{50%{rotate:-35deg}}@media(prefers-reduced-motion:reduce){#satis,#satis i{animation:none}}` }));
})();
/* oyunun adı menülerde logo olarak: hangi oyunda olduğun belli olsun */
(() => {
  const logo = kucuk => { const d = el('div', 'tglogo' + (kucuk ? ' kucuk' : '')); d.setAttribute('role', 'img'); d.setAttribute('aria-label', 'Transfer Gecesi');
    const u = el('span', 'tg-sim'); u.append(el('i', 'tg-cekic', '🔨'), el('i', 'tg-top', '⚽'));
    d.append(u, el('b', '', 'TRANSFER'), el('strong', '', 'GECESİ'), el('small', '', 'AÇIK ARTIRMA · KADRO · MAÇ')); return d; };
  setInterval(() => {
    const h = document.querySelector('#eMenu .giris h1'); if (h && !h.querySelector('.tglogo')) { h.textContent = ''; h.append(logo()); }
    ['#eOda .giris', '#zarmenu .zm-ic', '#cikmenu .cm-kutu', '#odulkazanan', '#gMod'].forEach(q => { const k = document.querySelector(q); if (k && !k.querySelector(':scope > .tglogo')) k.prepend(logo(true)); });
  }, 250);
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
#eMenu#eMenu .giris h1{margin:0;padding:0;background:none;text-shadow:none;transform:none;-webkit-text-fill-color:initial}
.tglogo{position:relative;display:flex;flex-direction:column;align-items:center;line-height:.95;text-align:center;flex:none;animation:tggel .6s cubic-bezier(.2,1.6,.4,1)}
.tglogo .tg-sim{display:flex;gap:2px;font-size:34px;line-height:1.1}.tglogo .tg-sim i{font-style:normal;filter:drop-shadow(0 4px 4px #0009)}.tglogo .tg-cekic{animation:tgcek 2.2s ease-in-out infinite;transform-origin:80% 80%}.tglogo .tg-top{animation:tgtop 1.4s ease-in-out infinite}
.tglogo>b,.tglogo>strong{display:block;font:italic 900 52px/.98 var(--m-fb,Nunito),sans-serif;letter-spacing:1px;white-space:nowrap}
.tglogo>b{color:#fff;-webkit-text-fill-color:#fff;filter:drop-shadow(0 4px 0 #1b1160) drop-shadow(0 0 16px #7a6bff)}
.tglogo>strong{color:#ffd23f;-webkit-text-fill-color:transparent;background:linear-gradient(100deg,#ffb21f 30%,#fff6b0 48%,#ffb21f 66%) 0 0/260% 100%;-webkit-background-clip:text;background-clip:text;padding:0 8px;filter:drop-shadow(0 4px 0 #7a3d00) drop-shadow(0 0 18px #ffb21f99);animation:tgpar 2.6s linear infinite}
.tglogo small{margin-top:8px;font:900 11px Nunito,sans-serif;letter-spacing:2px;color:#1b1240;-webkit-text-fill-color:#1b1240;background:linear-gradient(#fff1a0,#ffb21f);border-radius:99px;padding:4px 14px;white-space:nowrap;box-shadow:0 3px 0 #9a5a00}
.tglogo.kucuk{align-self:center;justify-self:center;margin:0 auto 10px;width:100%}.tglogo.kucuk .tg-sim{font-size:18px}.tglogo.kucuk>b,.tglogo.kucuk>strong{font-size:26px}.tglogo.kucuk small{display:none}
@keyframes tggel{from{opacity:0;transform:scale(.6)}}@keyframes tgcek{15%{rotate:-28deg}28%{rotate:12deg}40%,100%{rotate:0deg}}@keyframes tgtop{50%{transform:translateY(-7px) rotate(120deg)}}@keyframes tgpar{to{background-position:-260% 0}}
@media(prefers-reduced-motion:reduce){.tglogo,.tglogo *{animation:none!important}}` }));
})();
document.head.append(Object.assign(document.createElement('style'), { textContent: '#eMenu .tglogo .tg-sim{font-size:24px}#eMenu .tglogo>b,#eMenu .tglogo>strong{font-size:44px}#eMenu .tglogo small{margin-top:4px;padding:3px 12px}' }));
