/* Transfer Gecesi · gece kuralları: Kriz zarı, menajer telefonu, Gaz kartı, gizemli son lot, hoca zarfı, laf düğmeleri.
   Kurucu karar verir, ekranlar yalnız gösterir. Diğer kadro-*.js dosyalarından sonra yüklenir. */
const KURAL = (() => {
  const yuv5 = v => Math.max(5, Math.round(v / 5) * 5), acikMi = () => H && H.acik.mod === 'acik';

  /* ---- 1. Gecenin manşeti: Kriz! Herkes zar atar, en düşük atan geceye kasasının %6'sı eksik başlar. Eşitlikte yalnız eşitler yeniden atar ---- */
  function kriz(sonra) {
    const A = H.acik; if (parasiz(A.mod) || A.oy.length < 2 || Math.random() > (window._kriz ?? .4)) return sonra();
    const tur = []; let L = A.oy.map(o => o.id); while (L.length > 1 && tur.length < 6) { const z = {}; L.forEach(id => { z[id] = 1 + rnd(6); }); tur.push(z); const en = Math.min(...Object.values(z)); L = L.filter(id => z[id] === en); }
    const kim = L[rnd(L.length)], kes = yuv5(KASA * .06); A.faz = 'tanitim'; A.kriz = { no: Date.now(), tur, kim, kes };
    gec(2600 + tur.length * 2300 + 4800, () => { delete A.kriz; const o = oyuncu(kim); if (o) { o.para = Math.max(0, o.para - kes); anons('📰', 'Kriz ' + o.ad + ' kapısında', 'Kasasından ' + M(kes) + ' gitti'); } sonra(); });
  }

  /* ---- 2. Gizemli son lot: yalnız mevkisi belli; efsane de çıkar, hurda da ---- */
  function lotKur(p, i) {
    const A = H.acik, L = A.lot; if (!acikMi() || L.yari || H.gizemOldu || H.sira.length || L.kim.length < 2) return;
    const al = new Set(A.oy.flatMap(o => o.kad.map(k => k.p))), iyi = Math.random() < .65, F = OYUNCULAR.map((q, n) => n).filter(n => { const q = P(n); return q[3] === p[3] && !alty(q) && !al.has(n) && !H.elde.includes(n) && (iyi ? q[6] >= 90 : q[6] <= 72); });
    const G = F.filter(n => ligPool(P(n))); H.gizemOldu = true; if (G.length) H.p = G[rnd(G.length)]; Object.assign(L, { gizem: 1, p: null, fiyat: Math.min(yuv5(KASA * .04), Math.max(...L.kim.map(id => tavan(oyuncu(id))))) }); anons('🎁', 'Gecenin son lotu', MAD[p[3]] + '. İyi çıkma şansı %65');
  }

  /* menajerin dört çeşit teklifi; aynı gecede aynısı iki kez gelmez.
     [kısa ad, büyük yazı, açıklama, tutarsa, tutmazsa] ; e: para, b: büyük teklif mi */
  /* büyük vurgun bilerek aldatıcıdır: ekranda %15 yazar, gerçek şans %3 (yalnız oyun parası) */
  const vurgun = e => Math.min(e * 8, yuv5(KASA * .4));   // denge: en çok kasanın %40'ı
  const TEL = {
    mac:    ['🚀 Uçuş paketi', e => M(e) + ' ver', (ad, e, b) => ad + ' ilk maçta uçsun: +' + (b ? 14 : 9) + ' güç', (e, b) => 'İlk maçta +' + (b ? 14 : 9) + ' güç', e => M(e) + ' yandı'],
    kalici: ['💎 Ömürlük iksir', e => M(e) + ' ver', (ad, e, b) => ad + ' BÜTÜN maçlarda +' + (b ? 7 : 4) + ' güç', (e, b) => 'Her maçta +' + (b ? 7 : 4) + ' güç', e => M(e) + ' yandı'],
    kat:    ['🤑 İkiye katla', e => M(e) + ' yatır', (ad, e) => 'Tutarsa ' + M(e * 2) + ' olarak geri döner', e => 'Kasana ' + M(e * 2) + ' geldi', e => M(e) + ' battı'],
    para:   ['💼 Çanta dolusu para', e => '+' + M(e) + ' al', (ad, e, b) => 'Parayı ben veriyorum. Ters giderse ' + ad + ' ' + (b ? 8 : 5) + ' güç kaybeder', e => M(e) + ' senin, bedeli yok', (e, b) => M(e) + ' senin ama topçun -' + (b ? 8 : 5) + ' güç'],
    cop:    ['🧦 Uğurlu çorap', e => M(e) + ' ver', ad => ad + ' giysin diye uğurlu çorap. +1 güç. Belki.', () => '+1 güç. Değdi mi şimdi?', e => M(e) + ' bir çoraba gitti'],
    takim:  ['📣 Takım primi', e => M(e) + ' ver', () => 'Kadrondaki HERKES +2 güç kazanır', () => 'Bütün takımın +2 güç oldu', e => M(e) + ' yandı'],
    zayif:  ['🩹 Sihirli masör', e => M(e) + ' ver', () => 'Kadrondaki en zayıf topçu +6 güç kazanır', () => 'En zayıf topçun +6 güç oldu', e => M(e) + ' yandı'],
    iade:   ['🧾 Yarısı benden', e => M(e) + ' ver', ad => ad + ' için ödediğin paranın yarısı geri gelir', () => 'Ödediğinin yarısı kasana döndü', e => M(e) + ' yandı'],
    piyango:['🎰 Büyük vurgun', e => M(e) + ' yatır', (ad, e) => 'Tutarsa ' + M(vurgun(e)) + '! Ama tutma şansı yalnız %15', e => 'KASANA ' + M(vurgun(e)) + ' YAĞDI', e => M(e) + ' uçtu gitti']
  };

  /* ---- 3. Menajer telefonu: gizli teklif yalnız bir kişiye fısıldanır ---- */
  function telKur() {
    const A = H.acik, L = A.lot; H.tel = null; delete A.tel; delete A.telC; clearTimeout(H.telZ); if (!acikMi() || L.gizem || L.yari || L.esit) return;
    H.telSay = H.telSay || 0; const kalan = Math.max(1, H.sira.length + 1); if (H.telSay >= 2 || Math.random() > (window._tel ?? Math.min(.5, (2 - H.telSay) * 1.6 / kalan))) return;
    const no = A.no; H.telZ = setTimeout(() => {
      if (!H || H.acik !== A || A.no !== no || A.faz !== 'lot' || !A.lot || A.lot.esit) return;
      if (!H.telSay || !H.telT) H.telT = kar(Object.keys(TEL).filter(k => k !== 'piyango'));
      const tur = Math.random() < .12 && !H.telP ? 'piyango' : H.telT[H.telT.length - 1], buyuk = Math.random() < .4, C = kar(L.kim.map(oyuncu).filter(o => o && !o.gitti && !L.pas.includes(o.id) && tavan(o) >= L.fiyat + yuv5(o.para * (buyuk ? .11 : .05)) + 15)); if (!C.length) return;
      const o = C.find(x => !x.bot) && Math.random() < .7 ? C.find(x => !x.bot) : C[0], e = yuv5(o.para * (buyuk ? .11 : .05)), guv = Math.random() < .55;
      H.telSay++; if (tur === 'piyango') H.telP = 1; else H.telT.pop();
      H.tel = { id: o.id, p: H.p, e, tur, b: buyuk ? 1 : 0, g: buyuk ? 14 : 9, sans: tur === 'piyango' ? .03 : tur === 'cop' ? .3 : guv ? .75 : .45, ok: 0, no }; A.tel = { no, d: 1 };
      if (o.bot) setTimeout(() => telCevap(o, Math.random() < (tur === 'cop' ? .08 : tur === 'piyango' ? .15 : guv ? .6 : .25) && (H.ic[o.id] || 0) >= L.fiyat + e), 1800);
      else fisla(o.id, { tel: { no, tur, sans: tur === 'piyango' ? .15 : H.tel.sans, ad: P(H.p)[0], e, buyuk: buyuk ? 1 : 0, guv: guv ? 1 : 0 } });
      if (H.bitis - Date.now() < 7000) gec(7000, kapat); else yayin();
    }, 2500 + rnd(2500));
  }
  function telCevap(o, v) { const T = H && H.tel; if (!T || T.id !== o.id || T.cev || H.acik.no !== T.no || H.acik.faz !== 'lot') return; if (v && T.tur !== 'para' && H.acik.lot.lider === o.id && o.para - bedel(H.acik.lot.fiyat) < T.e) v = 0; T.cev = 1; T.ok = v ? 1 : 0; H.acik.tel = { no: T.no, d: 2 }; yayin(); }
  /* satışta: kabul eden topçuyu aldıysa teklif işler; sonuç hemen çarkta görünür */
  function telSatis(kim) {
    const T = H.tel; H.tel = null; delete H.acik.tel; clearTimeout(H.telZ); if (!T || !T.ok || T.id !== kim || T.p !== H.p) return; const o = oyuncu(kim); if (!o || T.tur !== 'para' && o.para < T.e) return;
    const q = TEL[T.tur], k = o.kad.find(x => x.p === T.p); if (!k && /^(kalici|para|cop)$/.test(T.tur)) return; const ok = Math.random() < T.sans ? 1 : 0;
    if (T.tur === 'para') { o.para += T.e; if (!ok) k.art = (k.art || 0) - (T.b ? 8 : 5); }
    else { o.para -= T.e; if (T.tur === 'mac') ((H.telK ||= {})[kim] ||= []).push({ p: T.p, g: T.g, e: T.e, ok }); else if (ok && T.tur === 'kalici') k.art = (k.art || 0) + (T.b ? 7 : 4); else if (ok && T.tur === 'kat') o.para += T.e * 2; else if (ok && T.tur === 'piyango') o.para += vurgun(T.e); else if (ok && T.tur === 'cop') k.art = (k.art || 0) + 1; else if (ok && T.tur === 'takim') o.kad.forEach(x => { x.art = (x.art || 0) + 2; }); else if (ok && T.tur === 'zayif') { const z = [...o.kad].sort((a, b) => P(a.p)[6] + (a.art || 0) - P(b.p)[6] - (b.art || 0))[0]; if (z) z.art = (z.art || 0) + 6; } else if (ok && T.tur === 'iade') o.para += yuv5((H.acik.lot.fiyat || 0) / 2); }
    H.acik.telC = { no: Date.now(), id: kim, ad: P(T.p)[0], baslik: q[0], sans: T.tur === 'piyango' ? .15 : T.sans, ok, yazi: ok ? q[3](T.e, T.b) : q[4](T.e, T.b) }; return true;
  }
  const telPay = o => { const T = typeof H !== 'undefined' && H ? H.tel : null; if (T) return T.ok && T.tur !== 'para' && T.id === o.id ? T.e : 0; return telB && telB.ok && telB.tur !== 'para' && o.id === benId && S() && S().no === telB.no && S().faz === 'lot' ? telB.e : 0; };
  /* ilk maç: tutan söz güce yansır, kart olarak motora da bildirilir */
  function telMac(id, mk) { const K = H.telK && H.telK[id]; if (!K || !H.acik.puan || H.acik.puan[id].o) return []; return K.map(k => [mk.findIndex(q => q[0] === k.p), k]).filter(x => x[0] >= 0).map(([s, k]) => ({ s, g: k.ok ? k.g : 0, ok: k.ok })); }

  /* ---- 4. Gaz kartı: gecede bir kez parasız sahte el ---- */
  function gaz(o) {
    const A = H.acik, L = A.lot; if (!acikMi() || L.zarf || L.esit || !L.lider || L.lider === o.id || L.pas.includes(o.id) || H.gaz || (o.gazK || 0) || !L.kim.includes(o.id)) return false;
    const v = L.fiyat + 10; if (v > tavan(o) || (L.hemen && v >= L.hemen)) return false;
    H.gaz = { id: o.id, f: L.fiyat, l: L.lider, v }; (H.gazK ||= {})[o.id] = 1; L.fiyat = v; L.lider = o.id; const kalan = H.bitis - Date.now();
    if (!o.bot) fisla(o.id, { gaz: A.no }); A.oy.filter(b => b.bot && b.id !== o.id && L.kim.includes(b.id) && !L.pas.includes(b.id)).forEach(botDus); if (!tekKaldi()) gec(kalan < 3000 ? 7000 : 6000, kapat); return true;
  }
  const gazHak = id => !(H && H.gazK && H.gazK[id]);

  /* ---- 5. Hoca zarfı: gecede iki kez gerçek bir teknik direktör gelir, kapalı teklifle gider ---- */
  function hocaTuru(sonra) {
    const A = H.acik; if (parasiz(A.mod) || !H.sira.length) return false; const m = P(H.sira[0])[3], an = m === 'DO' ? 1 : m === 'FV' ? 2 : 0; if (!an || (H.hocaT ||= {})[an]) return false; H.hocaT[an] = 1;
    H.hocaV ||= kar(HOCA_GERCEK.map((q, i) => i)); const h = hocaKur(HOCA_GERCEK[H.hocaV.pop()]), iste = {}, L = [0, .03, .06, .09, .12, .16, .2].map(x => x ? yuv5(KASA * x) : 0);
    A.oy.filter(o => !o.hoca).forEach(o => { const T = tavan(o), sec = L.filter(v => v <= T).map(v => ({ v, t: v ? M(v) : 'İstemiyorum' })); iste[o.id] = { tip: 'hocaz', h, baslik: h.ad + ' için teklifin', sec, oto: o.bot ? sec[Math.min(sec.length - 1, rnd(o.para > KASA * .4 ? 5 : 3))].v : 0 }; });
    if (Object.keys(iste).length < 2) return false;
    sor(iste, 30, c => {
      const T = kar(A.oy.filter(o => iste[o.id])).map(o => [o, Number(c[o.id]) || 0]).filter(x => x[1]).sort((a, b) => b[1] - a[1]), k = T[0]; A.faz = 'tanitim';
      if (k) { k[0].para -= k[1]; k[0].hoca = h; anons('📋', h.ad + ', ' + k[0].ad + ' takımında', M(k[1]) + (T[1] ? ', ikinci teklif ' + M(T[1][1]) : '')); } else anons('📋', h.ad + ' boşta kaldı', 'Kimse teklif vermedi');
      gec(3600, sonra);
    }); return true;
  }

  /* ---- 6. laf atma: kişi başı 4 saniyede bir ---- */
  const LAF = ['Kazık!', 'Enayi!', 'Kelepir!'];
  function laf(o, v) { const A = H.acik, t = Date.now(); if (!(v in LAF) || !['lot', 'satildi'].includes(A.faz) || t - ((H.lafT ||= {})[o.id] || 0) < 4000) return; H.lafT[o.id] = t; A.laf = { n: (H.lafN = (H.lafN || 0) + 1), id: o.id, v }; yayin(); }

  /* ---- kurucudaki akışa bağlanma ---- */
  const E = { siradaki, islem, kapat, botKur, botDus, fisilti, al, kontrol };
  siradaki = function () { if (hocaTuru(() => siradaki())) return; E.siradaki(); const A = H && H.acik; if (A && A.faz === 'lot' && A.lot) telKur(); };
  islem = function (id, a) {
    if (H && a && typeof a === 'object') { const g = (H.es && H.es[id]) || id, o = H.acik.oy.find(x => x.id === g); if (o) { if (a.t === 'gaz') return void (H.acik.faz === 'lot' && gazHak(g) && gaz(o)); if (a.t === 'tel') return telCevap(o, a.v ? 1 : 0); if (a.t === 'laf') return laf(o, Number(a.v)); } }
    const L = H && H.acik.lot, l0 = L && L.lider; E.islem(id, a); if (H && H.gaz && L && L.lider !== l0 && L.lider !== H.gaz.id && !H.gaz.kandi) H.gaz.kandi = L.lider;   // biri sahte elin üstüne çıktı
  };
  kapat = function () {
    const A = H.acik, L = A.lot; if (A.faz !== 'lot') return; let blof = null; const G = H.gaz; H.gaz = null;
    if (G) { if (!G.kandi && L.lider === G.id) { L.fiyat = G.f; L.lider = G.l; } else if (G.kandi) blof = G; }   // kimse kanmadı: sahte el sessizce geri çekilir
    if (L.gizem) L.p = H.p; const kim = L.lider; E.kapat(); if (A.faz !== 'satildi') return;
    if (telSatis(A.lot.sonuc && A.lot.sonuc.kim || null)) gec(Math.max(5800, H.bitis - Date.now()), siradaki);
    if (blof && kim) { anons('🃏', 'BLÖF!', oyuncu(blof.id).ad + ' sahte el kaldırdı, ' + oyuncu(blof.kandi).ad + ' yuttu! Fiyat ' + M(blof.v - blof.f) + ' boşuna şişti'); }
    yayin();
  };
  botKur = function () { E.botKur(); const L = H.acik.lot; if (L && L.gizem) H.acik.oy.filter(o => o.bot && L.kim.includes(o.id)).forEach(o => { H.ic[o.id] = Math.min(tavan(o), yuv5(KASA * (.05 + Math.random() * .13))); }); };
  botDus = function (o) { const L = H.acik.lot; if (H.acik.faz === 'lot' && L && L.lider && L.lider !== o.id && gazHak(o.id) && L.fiyat > KASA * .08 && Math.random() < .035) { clearTimeout(H.bot[o.id]); H.bot[o.id] = setTimeout(() => { if (H && H.acik.lot === L && H.acik.faz === 'lot') gaz(o) || E.botDus(o); }, 700 + rnd(1500)); return; } E.botDus(o); };

  /* ---- ekran ---- */
  let telB = null, gazB = 0, lafSon = 0, krizNo = 0, elV = '', elNo = 0;
  fisilti = function (y) { if (y && y.tel) { telB = Object.assign({ ok: 0 }, y.tel); S_.kart(); return telCiz(S()); } if (y && y.gaz) { gazB = y.gaz; return S() && lotCiz(S(), false); } E.fisilti(y); };
  function telCiz(s) {
    let K = document.getElementById('tel'); const T = s && s.faz === 'lot' && s.tel && s.tel.no === s.no ? s.tel : null, ben_ = telB && s && telB.no === s.no && T && T.d === 1 && !telB.cev; if (!T || (T.d === 2 && !(telB && telB.no === s.no))) { K && K.remove(); return; }
    const iz = [s.no, T.d, !!ben_, telB && telB.ok].join(); if (K && K.dataset.iz === iz) return; if (!K) { K = el('div'); K.id = 'tel'; dok().prepend(K); S_.cekic(); } K.dataset.iz = iz; K.textContent = ''; K.className = ben_ ? 'gizli' : ''; K.append(el('i', T.d === 1 ? 'cal' : '', '📞'));
    if (ben_) { const d = el('div', 'tlg ' + telB.tur), q_ = TEL[telB.tur], g = Math.round(telB.sans * 100), ozel = /^(cop|piyango)$/.test(telB.tur), cub = el('span', 'tlc'); cub.append(el('u')); cub.firstChild.style.width = g + '%';
      const iyi = el('div', 'tlk iyi'), kotu = el('div', 'tlk fena'); iyi.append(el('b', '', '✅ Tutarsa'), el('span', '', q_[2](kitle(telB.ad), telB.e, telB.buyuk))); kotu.append(el('b', '', '❌ Tutmazsa'), el('span', '', q_[4](telB.e, telB.buyuk)));
      cub.textContent = ''; const t1 = el('u', '', 'Tutar %' + g), t2 = el('s', '', '%' + (100 - g)); t1.style.width = g + '%'; cub.append(t1, t2);
      d.append(el('small', 'tlu', '📞 Menajer arıyor'), el('b', 'tlad', q_[0]), el('strong', '', q_[1](telB.e)), iyi, kotu, el('small', 'tlv' + (g >= 60 ? '' : ' kotu'), ozel ? '🎲 Şans işi' : telB.guv ? '✅ Güvenilir menajer' : '⚠️ Şüpheli menajer'), cub);
      const q = el('div', 'iki2'); [['✓ Anlaştık', 1], ['✕ Kapat', 0]].forEach(([t, v]) => { const b = el('button', 'tld' + (v ? ' evet' : ''), t); b.type = 'button'; b.onclick = () => { telB.cev = 1; telB.ok = v; yolla({ t: 'tel', v }); telCiz(S()); lotCiz(S(), false); }; q.append(b); }); d.append(q, el('small', 'tlu', 'Topçuyu alamazsan anlaşma iptal')); K.append(d); }
    else K.append(el('b', '', telB && telB.no === s.no ? (telB.ok ? 'Anlaştın: ' + TEL[telB.tur][0] + '. Topçuyu alınca çark döner' : 'Teklifi reddettin') : 'Birinin telefonu çalıyor...'));
  }
  /* menajer çarkı: yeşil dilim sözünü tuttu, kırmızı kandırdı; dilim büyüklüğü gerçek şans */
  let telNo = 0;
  function telCark(s) {
    const c = s && s.telC; if (!c) { document.getElementById('telc')?.remove(); return; } if (telNo === c.no) return; telNo = c.no; if (c.id !== benId) return;
    const K = el('div'); K.id = 'telc'; const y = Math.round(c.sans * 360), kut = el('div', 'tcc'), tek = el('div', 'tct'), son = el('p', 'tcs', 'Bakalım sözünü tutacak mı...');
    tek.style.background = 'conic-gradient(#1fbf6b 0 ' + y + 'deg,#d7303f ' + y + 'deg 360deg)'; [['TUTTU', y / 2], ['KANDIRDI', y + (360 - y) / 2]].forEach(([t, a]) => { const b = el('b', '', t); b.style.rotate = a + 'deg'; tek.append(b); }); kut.append(tek, el('u'), el('i', '', '📞'));
    K.append(el('h2', '', 'Menajer çarkı'), el('small', '', oyAd(c.id) + ' · ' + kitle(c.ad) + ' · ' + c.baslik), kut, son); document.body.append(K);
    const aci = c.ok ? 12 + Math.random() * (y - 24) : y + 12 + Math.random() * (336 - y), SURE = 2800;
    tek.animate([{ rotate: '0deg' }, { rotate: 360 * 6 - aci + 'deg' }], { duration: SURE, easing: 'cubic-bezier(.12,.65,.08,1)', fill: 'forwards' });
    let z = 0; for (let i = 0; i < 26; i++) { z += 55 + i * i * .3; if (z < SURE - 300) setTimeout(() => nota(1100 + i % 2 * 220, .03, .04, 'square'), z); }
    setTimeout(() => { if (!K.isConnected) return; K.classList.add(c.ok ? 'tut' : 'yan'); son.textContent = (c.ok ? 'SÖZÜNÜ TUTTU! ' : 'KANDIRDI! ') + c.yazi; c.ok ? S_.iyi() : S_.eyvah(); }, SURE + 80);
    setTimeout(() => K.remove(), SURE + 2400);
  }
  setInterval(() => telCark(typeof S === 'function' && S()), 250);
  document.head.append(Object.assign(document.createElement('style'), { textContent: `#kdok #tel.gizli{flex-direction:column;gap:6px;text-align:center;border-radius:34px;padding:16px 18px;background:linear-gradient(180deg,#14303f,#070d18);border:3px solid #4be39a;box-shadow:0 18px 50px #000c,0 0 34px #4be39a66;animation:tlgel .45s cubic-bezier(.2,1.5,.4,1)}
#tel.gizli>i{font-size:30px;width:66px;height:66px;border-radius:50%;display:grid;place-items:center;background:#1fbf6b;box-shadow:0 0 0 0 #1fbf6baa;animation:tlcal 1s infinite}
.tlg{display:grid;gap:4px;justify-items:center;width:100%}.tlg>b{font-size:19px}.tlg>strong{font-size:44px;line-height:1;color:#ffe06a;text-shadow:0 4px 0 #6b3a00}.tlu{opacity:.65;font-size:12px}.tls{font-size:15px;font-weight:900}.tlv{font-weight:900;font-size:13px;color:#8dffba}.tlv.kotu{color:#ffb56b}
.tlc{display:block;width:100%;height:10px;border-radius:99px;background:#d7303f;overflow:hidden}.tlc u{display:block;height:100%;background:#1fbf6b}.tlg .iki2{display:flex;gap:10px;width:100%;margin-top:8px}.tld{flex:1;border:0;border-radius:99px;padding:13px 6px;font:inherit;font-weight:900;font-size:17px;color:#fff;cursor:pointer;background:#d7303f;box-shadow:0 5px 0 #7c1220}.tld.evet{background:#1fbf6b;box-shadow:0 5px 0 #0d6b3a;animation:tlnab .6s ease-in-out infinite alternate}@keyframes tlnab{to{transform:scale(1.07);box-shadow:0 5px 0 #0d6b3a,0 0 26px #4be39a}}
.tlg.kat>strong{color:#8dffba;text-shadow:0 4px 0 #0b4a2c}.tlg.para>strong{color:#8dffba;font-size:50px;text-shadow:0 4px 0 #0b4a2c,0 0 26px #3df28e}.tlg.kalici>strong{color:#9fe8ff;text-shadow:0 4px 0 #14486b}.tlg>b{font-size:21px!important}
.tlg.piyango>strong{font-size:40px}.tlg.piyango .tls{font-size:18px;color:#ffe06a;animation:tlnab .5s ease-in-out infinite alternate}.tlg.cop>strong{color:#c9c4b8;text-shadow:none}
#telc{position:fixed;inset:0;z-index:10001;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.4vh;text-align:center;color:#fff;background:radial-gradient(circle at 50% 46%,#1d4a62f5,#050a14fc 74%);pointer-events:none;animation:kkyan .3s}
#telc h2{margin:0;font-size:clamp(32px,7vh,66px);color:#ffe06a;text-shadow:0 5px 0 #7a3b00}#telc>small{font-weight:900;font-size:clamp(14px,2.3vh,21px)}
.tcc{position:relative;width:min(46vh,78vw);aspect-ratio:1;margin:1.5vh 0}.tct{position:absolute;inset:0;border-radius:50%;border:10px solid #ffd45a;box-shadow:0 0 0 4px #7a4a00,0 0 40px #ffb82e88}.tct b{position:absolute;inset:0;text-align:center;padding-top:12%;font-size:clamp(16px,3vh,28px);font-weight:900;text-shadow:0 3px 5px #000}
.tcc>u{position:absolute;left:50%;top:-12px;margin-left:-18px;border:18px solid transparent;border-top:34px solid #fff;filter:drop-shadow(0 3px 4px #000a)}.tcc>i{position:absolute;left:50%;top:50%;translate:-50% -50%;width:72px;height:72px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:36px;background:#fff;border:5px solid #ffd45a}
.tcs{margin:0;font-size:clamp(20px,4vh,38px);font-weight:900}#telc.tut{background:radial-gradient(circle at 50% 46%,#12875af5,#04190ffc 74%)}#telc.tut .tcs{color:#8dffba;animation:kkyan .2s}#telc.yan{background:radial-gradient(circle at 50% 46%,#a3172af5,#170207fc 74%);animation:tlsal .45s 3}#telc.yan .tcs{color:#ff9a9a}
@keyframes kkyan{from{opacity:0}}@keyframes tlgel{from{opacity:0;transform:translateY(60px) scale(.8)}}@keyframes tlcal{0%{box-shadow:0 0 0 0 #1fbf6bcc;rotate:-14deg}50%{rotate:14deg}100%{box-shadow:0 0 0 24px #1fbf6b00;rotate:-14deg}}@keyframes tlsal{25%{translate:-14px 0}75%{translate:14px 0}}
@media (prefers-reduced-motion:reduce){#tel,#tel *,#telc{animation:none!important}}` }));

  function krizCiz(s) {
    const k = s.kriz; if (!k) { document.getElementById('kriz')?.remove(); return; } if (krizNo === k.no) return; krizNo = k.no;
    const K = el('div'); K.id = 'kriz'; const G = el('div', 'kzg'), alt = el('p', '', 'Herkes zar atıyor. En düşük atan ' + M(k.kes) + ' kaybeder'); K.append(el('h2', '', '📰 Gecenin manşeti: Kriz!'), G, alt); document.body.append(K); S_.tribun();
    const D = {}; s.oy.forEach(o => { const d = el('div', 'kzk'), z = el('i', '', '🎲'); d.append(el('b', '', o.ad), z); G.append(d); D[o.id] = [d, z]; });
    k.tur.forEach((z, n) => setTimeout(() => { if (!K.isConnected) return; if (n) alt.textContent = 'Eşitlik! En düşükler yeniden atıyor'; for (const id in D) D[id][0].classList.toggle('sol', !(id in z)); let c = 0; const t = setInterval(() => { const bit = ++c > 11; for (const id in z) if (D[id]) { D[id][1].className = bit ? 'dur' : 'don'; D[id][1].textContent = ZAR_YUZ[bit ? z[id] : 1 + (c * 5 + n) % 6]; } if (bit) { clearInterval(t); S_.cekic(); } }, 110); }, 2200 + n * 2300));
    setTimeout(() => { if (!K.isConnected) return; if (D[k.kim]) { D[k.kim][0].classList.remove('sol'); D[k.kim][0].classList.add('kay'); } alt.textContent = oyAd(k.kim) + ' krize yakalandı: -' + M(k.kes); krizSonuc(K, D, s, k); S_.kotu(); }, 2200 + k.tur.length * 2300);
  }
  /* sonuç: herkesin altında kaybı yazar, kaybeden ekranın ortasında büyük kartla gösterilir */
  function krizSonuc(K, D, s, k) {
    for (const id in D) D[id][0].append(el('strong', 'kzs ' + (id === String(k.kim) ? 'kotu' : 'iyi'), id === String(k.kim) ? '−' + M(k.kes) : '✓ Kayıp yok'));
    const o = s.oy.find(q => q.id === k.kim) || {}, once = o.para || 0, sonra = Math.max(0, once - k.kes), benim = k.kim === benId;
    const P_ = el('div', 'kzp'), kutu = el('div', 'kzpk'), say = el('b', 'kzpm', '−' + M(0)), kasa = el('p', 'kzpa', 'Kasa: ' + M(once));
    kutu.append(el('small', '', '🎲 En düşük zar'), el('h3', '', benim ? 'SEN kaybettin!' : oyAd(k.kim) + ' kaybetti'), say, kasa); P_.append(kutu);
    for (let i = 0; i < 26; i++) { const p = el('i', 'kzpp', '💸'); p.style.cssText = 'left:' + Math.random() * 100 + '%;animation-delay:' + Math.random() * .9 + 's;animation-duration:' + (1.5 + Math.random() * 1.2) + 's;font-size:' + (22 + Math.random() * 30) + 'px'; P_.append(p); }
    setTimeout(() => { if (!K.isConnected) return; K.append(P_); const t0 = Date.now(), t = setInterval(() => { const x = Math.min(1, Math.max(0, (Date.now() - t0 - 350) / 900)); say.textContent = '−' + M(Math.round(k.kes * x)); kasa.textContent = 'Kasa: ' + M(once) + (x === 1 ? ' → ' + M(sonra) : ''); if (x === 1 || !K.isConnected) { clearInterval(t); say.classList.add('pat'); } }, 40); }, 900);
  }
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
.kzs{display:block;margin-top:6px;padding:4px 12px;border-radius:99px;font:900 clamp(16px,2.6vh,26px) var(--m-fb,Nunito),sans-serif;white-space:nowrap;animation:kzgel .5s cubic-bezier(.2,1.8,.4,1)}.kzs.kotu{background:#ff3d55;color:#fff;box-shadow:0 0 22px #ff3d55}.kzs.iyi{background:#1f9d63;color:#fff}
.kzp{position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(circle at 50% 50%,#8c1226ee,#150207f5 70%);overflow:hidden;z-index:5;animation:kzac .3s both}
.kzpk{position:relative;z-index:2;display:grid;justify-items:center;gap:6px;padding:26px 56px 30px;border-radius:34px;background:linear-gradient(165deg,#2b1030,#12091f);border:5px solid #ffd45a;box-shadow:0 0 60px #ff3d55aa,0 30px 60px #000c;color:#fff;text-align:center;animation:kzgel .6s cubic-bezier(.2,1.7,.4,1) both}
.kzpk small{font:800 18px var(--m-fb,Nunito),sans-serif;color:#ffd45a;letter-spacing:2px;text-transform:uppercase}.kzpk h3{margin:0;font:900 clamp(28px,5vh,52px)/1.1 var(--m-fb,Nunito),sans-serif}
.kzpm{font:900 clamp(64px,15vh,150px)/1 var(--m-fb,Nunito),sans-serif;color:#ff5a6e;text-shadow:0 6px 0 #5a0614,0 0 40px #ff3d55;font-variant-numeric:tabular-nums;white-space:nowrap}.kzpm.pat{animation:kzpat .6s cubic-bezier(.2,2,.4,1)}
.kzpa{margin:4px 0 0;font:800 clamp(18px,3vh,28px) var(--m-fb,Nunito),sans-serif;color:#ffe9b0}
.kzpp{position:absolute;top:-60px;font-style:normal;animation:kzyag linear infinite both}@keyframes kzyag{to{transform:translateY(110vh) rotate(320deg)}}@keyframes kzac{from{opacity:0}}@keyframes kzgel{from{opacity:0;transform:scale(.4)}}@keyframes kzpat{45%{transform:scale(1.22) rotate(-3deg)}}
@media(prefers-reduced-motion:reduce){.kzp *,.kzs{animation:none!important}.kzpp{display:none}}` }));
  function lafCiz(s) {
    const l = s.laf; if (l && l.n !== lafSon) { const ilk = !lafSon && l.n > 1; lafSon = l.n; if (!ilk) { const h = document.querySelector('.rk[data-id="' + l.id + '"]'), b = el('div', 'lafb', LAF[l.v]); const r = h ? h.getBoundingClientRect() : { left: innerWidth / 2 - 60, width: 120, bottom: innerHeight * .3 }; b.append(el('small', '', oyAd(l.id))); b.style.left = r.left + r.width / 2 + 'px'; b.style.top = r.bottom + 8 + 'px'; document.body.append(b); setTimeout(() => b.remove(), 1900); S_.teklif(); try { if (typeof mas !== 'undefined' && mas) mas.tepki(l.id, l.v === 2 ? 'alkis' : 'gul', 1300); } catch (e) {} } }
    let K = document.getElementById('lafs'); const ac = ['lot', 'satildi'].includes(s.faz) && s.oy.some(o => o.id === benId); if (!ac) { K && K.remove(); return; }
    if (!K) { K = el('div'); K.id = 'lafs'; LAF.forEach((t, v) => { const b = el('button', '', t); b.type = 'button'; b.onclick = () => { K.querySelectorAll('button').forEach(q => { q.disabled = true; }); setTimeout(() => K.querySelectorAll('button').forEach(q => { q.disabled = false; }), 4000); yolla({ t: 'laf', v }); }; K.append(b); }); dok().append(K); }
  }
  /* kalan mevkiler hep görünür: pazarda kaç kart kaldı, bende kaç yer boş */
  function sayacCiz(s) {
    let K = document.getElementById('msy'); const b = s.oy.find(o => o.id === benId), ac = ['lot', 'satildi', 'altyapi'].includes(s.faz) && s.kont; if (!ac) { K && K.remove(); return; } if (!K) { K = el('div'); K.id = 'msy'; dok().append(K); }
    const iz = JSON.stringify(s.kont) + (b ? b.kad.length : '') + (s.lot ? s.lot.m : ''); if (K.dataset.iz === iz) return; K.dataset.iz = iz; K.textContent = ''; K.append(el('small', '', 'Pazarda kalan'));
    for (const m in ADET) { const d = el('span', (s.lot && s.lot.m === m ? 'su' : '') + (b && !eksik(b, m) ? ' dolu' : '')); d.title = MAD[m] + (b ? ': sende ' + eksik(b, m) + ' boş yer' : ''); d.append(el('b', '', String(s.kont[m])), document.createTextNode(' ' + MKISA[m])); K.append(d); }
  }
  { const e = sorCiz; sorCiz = function (s, C) { e(s, C); const q = s.iste && s.iste[benId]; if (!q || q.tip !== 'hocaz' || C.querySelector('.hzb')) return; const h = q.h, d = el('p', 'hzb', '📋 ' + h.tarzAd + ' oynatır'); h.e.forEach(x => d.append(el('span', x.iyi ? 'iyi' : 'kotu', (x.iyi ? '▲ ' : '▼ ') + x.t))); const b = C.querySelector('h2,h3'); b ? b.after(d) : C.prepend(d); }; }
  const dok = () => { let K = document.getElementById('kdok'); if (!K) { K = el('div'); K.id = 'kdok'; document.body.append(K); } return K; };
  al = function (s) { E.al(s); if (!s || !Array.isArray(s.oy)) return; telCiz(s); krizCiz(s); lafCiz(s); sayacCiz(s); };
  /* açık artırmada elle fiyat yazma ve Gaz düğmesi */
  kontrol = function (s, b) {
    const od = document.activeElement && document.activeElement.id === 'elf'; E.kontrol(s, b); const L = s.lot, K = $('gAlt'), T = b ? tavan(b) : 0; if (elNo !== s.no) { elNo = s.no; elV = ''; }
    if (!b || !L || kapali(s) || L.dusen || !L.kim.includes(benId) || L.pas.includes(benId)) return; const bende = L.lider === benId;
    if (bende) { if (gazB === s.no) K.append(el('p', 'bilgi', '🃏 Blöfün masada. Kimse artırmazsa sessizce geri çekilir.')); return; }
    const f = el('form', 'elf'), i = el('input'), g = el('button', 'b', 'Teklif ver'), alt = () => L.fiyat + (L.lider || L.esit ? 5 : 0); i.id = 'elf'; i.type = 'number'; i.min = alt(); i.max = T; i.placeholder = 'Fiyatını yaz'; i.value = elV; i.setAttribute('aria-label', 'Kendi teklifin, milyon euro'); g.type = 'submit';
    const bak = () => { elV = i.value; const v = Math.floor(+i.value); g.disabled = !i.value || v < alt() || v > T; g.textContent = !i.value ? 'Teklif ver' : v > T ? 'En fazla ' + M(T) : v < alt() ? 'En az ' + M(alt()) : M(v) + ' ver'; }; i.oninput = bak; bak(); f.onsubmit = e => { e.preventDefault(); if (g.disabled) return; const v = Math.floor(+i.value); elV = ''; g.disabled = true; yolla({ t: 'teklif', v }); }; f.append(i, g);
    if (s.mod === 'acik' && L.lider && !L.esit && !(s.gazY || []).includes(benId) && !gazKul) { const z = el('button', 'b gaz', '🃏 Blöf'); z.type = 'button'; z.title = 'Gecede bir kez: parasını ödemeden fiyatı 10 M€ yükselt'; z.disabled = L.fiyat + 10 > T || !!(L.hemen && L.fiyat + 10 >= L.hemen); z.onclick = () => { z.disabled = true; yolla({ t: 'gaz' }); }; f.append(z); }
    K.append(f); if (od) { i.focus(); }
  };
  let gazKul = 0; { const e = fisilti; fisilti = y => { if (y && y.gaz) gazKul = 1; e(y); }; const b = baslat; baslat = function () { const r = b(); if (H) { gazKul = 0; telB = null; } return r; }; const a = al; al = s => { if (s && s.faz === 'oda') { gazKul = 0; telB = null; krizNo = lafSon = 0; } a(s); }; }
  return { kriz, lotKur, telPay, telMac };
})();
