/* Transfer Gecesi maç motoru: 7'ye 7, gerçek zamanlı futbol benzetimi. Ekransız çalışır.
   Oyunu kuran kısa parçalar üretir, bütün ekranlar aynı bandı oynatır. Takım 0 artı x yönüne hücum eder.
   Sıkıcı orta saha bölümleri banda yazılmaz: motor onları içinden oynar, tehlike doğunca birkaç saniye öncesinden göstermeye başlar. */
(function (kok) {
  const BX = 40, BZ = 26.5, KG = 3.9, KY = 2.75, TR = .2, CX = 13, CZ = 13.5, PN = 10, DT = .02, KARE = 2, G = 9.8, ON = 4.6, PWB = .13, EL_HIZ = 4.3;
  const kis = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot, r2 = v => Math.round(v * 100) / 100, yumu = k => { k = kis(k, 0, 1); return k * k * (3 - 2 * k); }, aci = a => Math.atan2(Math.sin(a), Math.cos(a));
  /* diziliş: kendi kalesi eksi yönde; h topu varken, s savunurken. Sıra: kaleci, 2 defans, libero, 10 numara, 2 forvet */
  const DZ = { h: [[-34, 0], [-15, -11], [-15, 11], [-7, 0], [5, 2], [15, -13], [15, 13]], s: [[-36.3, 0], [-21, -6.5], [-21, 6.5], [-14, 0], [-6.5, 0], [4, -8], [4, 8]] };
  const DIZ = {
    denge: DZ,
    savunma: { h: [[-34, 0], [-15, -12], [-15, 12], [-11, 0], [1, 0], [10, -11], [14, 10]], s: [[-36.3, 0], [-22, -8], [-22, 8], [-17, 0], [-11, -5], [-9, 6], [3, 5]] },
    orta:    { h: [[-34, 0], [-15, -10], [-15, 10], [-6, 0], [4, 9], [5, -10], [17, 0]], s: [[-36.3, 0], [-21, -6.5], [-21, 6.5], [-14, 0], [-6, 9], [-6, -9], [5, 0]] },
    hucum:   { h: [[-34, 0], [-15, -10], [-15, 10], [-5, 0], [9, 0], [15, -13], [15, 13]], s: [[-36.3, 0], [-21, -6.5], [-21, 6.5], [-14, 0], [-4, 0], [5, -10], [5, 10]] }
  };
  const durus = h => ({ h, s: DZ.s });
  Object.assign(DIZ, {
    dengeli: durus([[-34, 0], [-15, -10], [-15, 10], [-6, -3], [2, 4], [12, -10], [15, 9]]),
    hucum:   durus([[-34, 0], [-13, -11], [-13, 11], [-4, 0], [9, 0], [16, -10], [16, 10]]),
    kanat:   durus([[-34, 0], [-15, -11], [-15, 11], [-7, 0], [4, 0], [14, -17], [14, 17]]),
    pres:    durus([[-34, 0], [-13, -10], [-13, 10], [-4, 0], [7, 0], [15, -9], [15, 9]]),
    kontra:  durus([[-34, 0], [-17, -10], [-17, 10], [-10, 0], [-2, 0], [13, -12], [13, 12]]),
    otobus:  durus([[-34, 0], [-17, -10], [-17, 10], [-13, 0], [-1, 0], [11, -9], [13, 9]])
  });
  for (const k in DIZ) for (const h in DIZ[k]) DIZ[k][h] = DIZ[k][h].map(q => [q[0] * 1.045, q[1] * 1.07]);   // geniş saha
  const TAK = {
    dengeli: { hat: 0, pres: 1, ileri: 0, hiz: 1, sut: 1, en: .9, sert: 1 },
    otobus: { hat: -8, pres: 1, ileri: -8, hiz: 1, sut: .85, en: 1.5, sert: 1.05, kapan: 1 },          // herkes topun arkasında, uzun toplar
    hucum: { hat: 8, pres: 1, ileri: 10, hiz: 1.02, sut: 1.15, en: -2.9, sert: 1.25, yuklen: 1 },      // bekler biner, forvet geri dönmez
    pres: { hat: 10, pres: 3, ileri: 4, hiz: 1.05, sut: 1, en: -3.8, sert: 1.35, bas: 1 },             // yukarıda üç kişi basar
    kontra: { hat: -1.5, pres: 1, ileri: 2, hiz: 1.02, sut: 1.3, en: .5, sert: 1, sicra: 1 },           // derinde bekler, kapınca fırlar
    kanat: { hat: 2, pres: 1, ileri: 5, hiz: 1.02, sut: 1, en: -1.6, sert: 1, kanat: 1 }              // forvetler kenara açılır, orta yağar
  };
  const OLUM = { hat: 2, pres: 2, ileri: 8, hiz: 1.05, sut: 1.6, en: -1, sert: 1.5 };
  /* çalım tablosu. cik: çıkış açısı, topA: topun gittiği açı, v: topa verilen hız, tau: yeniden dokunuşa kadar süre, goz: ağır çekime değer */
  const CAL = {
    // İkinci yalancı adım, tabanla geriye alma ve ters dokunuşlar.
    // Yollar oyuncunun o anki ekseninde, hem sağ hem sol ayak için.
    ciftmakas:{T:.97,vur:.78,cik:.69,topA:.71,v:6.9,tau:.43,goz:1,
      yol:[[0,.64,0,0],[.36,.68,.07,0],[.65,.67,-.06,0],[.79,.61,.03,0],[1,.72,.56,0]],
      hz:[[0,2.9,.4],[.26,2,1.28],[.56,1.5,-1.8],[.76,1.3,-.15],[1,3.4,3.3]]},
    terselastik:{T:.59,vur:.58,cik:.89,topA:.91,v:6.45,tau:.39,goz:1,
      yol:[[0,.54,.24,0],[.33,.52,-.35,0],[.53,.41,-.44,0],[.76,.56,.04,0],[1,.51,.63,0]],
      hz:[[0,2.9,0],[.34,1.64,-1.75],[.59,1.31,-.65],[1,3.02,3.88]]},
    vdonus:{T:.73,vur:.61,cik:1.14,topA:1.18,v:5.8,tau:.39,goz:0,
      yol:[[0,.67,-.15,0],[.27,.75,-.24,0],[.54,.08,-.13,0],[.67,.11,.12,0],[1,.36,.71,0]],
      hz:[[0,2.3,0],[.29,.7,-.88],[.52,-1.4,.05],[.69,-.65,1.4],[1,1.9,3.6]]},
    omuzfeyk:{T:.44,vur:.54,cik:.49,topA:.51,v:7.4,tau:.34,goz:0,
      yol:[[0,.58,0,0],[.38,.64,-.13,0],[.64,.68,.04,0],[1,.84,.39,0]],
      hz:[[0,4,0],[.31,3.1,-1.83],[.52,2.7,-.35],[1,4.9,3.35]]},
    stopdon:{T:.81,vur:.56,cik:2.39,topA:2.44,v:5.35,tau:.36,goz:0,
      yol:[[0,.67,.06,0],[.27,.69,-.04,0],[.53,.16,.02,0],[.77,-.22,.31,0],[1,-.53,.48,0]],
      hz:[[0,2.7,0],[.32,.4,-.13],[.6,-1.2,1.1],[1,-3.2,2.7]]},
    sekme:{T:.54,vur:.47,cik:.43,topA:.39,v:7.1,tau:.4,goz:1,
      yol:[[0,.61,-.03,0],[.42,.48,-.11,0],[.64,.67,.16,.29],[.8,.8,.29,.24],[1,.91,.46,.03]],
      hz:[[0,3.2,0],[.42,2.42,-.28],[.65,3.14,2.35],[1,4.75,2.84]]},
    icdis:{T:.68,vur:.69,cik:.67,topA:.65,v:6.77,tau:.41,goz:0,
      yol:[[0,.59,-.19,0],[.26,.46,.27,0],[.54,.55,-.26,0],[.7,.62,-.19,0],[1,.76,.52,0]],
      hz:[[0,3,.14],[.25,2.6,.85],[.54,2.18,-1.48],[.7,2.3,-.4],[1,3.7,3.13]]},
    feyk:    { T: .7, vur: .7, cik: .75, topA: .8, v: 6.8, tau: .5, goz: 0, yol: [[0, .6, 0, 0], [.5, .7, -.08, 0], [.72, .62, .05, 0], [1, .65, .6, 0]], hz: [[0, 2.6, 0], [.22, 2, -2.3], [.5, 1.7, -1.6], [.72, 1.6, 1.6], [1, 2.6, 3.6]] },
    makas:   { T: .74, vur: .74, cik: .72, topA: .74, v: 6.8, tau: .5, goz: 1, yol: [[0, .6, 0, 0], [.75, .62, 0, 0], [1, .66, .5, 0]], hz: [[0, 2.8, 0], [.35, 2.1, -.9], [.7, 1.8, -.7], [1, 2.8, 3.2]] },
    rulet:   { T: .92, vur: .55, cik: .5, topA: .5, v: 6.4, tau: .48, goz: 1, yol: [[0, .6, 0, 0], [.25, .3, .1, 0], [.5, .25, .42, 0], [.78, .5, .5, 0], [1, .8, .38, 0]], hz: [[0, 2.4, .2], [.3, .9, 1.9], [.6, 1.6, 2.7], [1, 4, 1.4]] },
    bacak:   { T: .5, vur: .6, cik: .5, topA: 0, v: 7.6, tau: .85, goz: 1, uz: 1, fr: 4.5, yol: [[0, .6, 0, 0], [.6, .5, 0, 0], [1, 1.35, 0, 0]], hz: [[0, 2.4, 0], [.5, 1.6, .5], [1, 2.6, 3.4]] },
    elastik: { T: .66, vur: .62, cik: .8, topA: .85, v: 7, tau: .48, goz: 1, yol: [[0, .6, 0, 0], [.42, .62, -.62, 0], [.58, .66, -.6, 0], [.85, .6, .35, 0], [1, .65, .65, 0]], hz: [[0, 2.4, 0], [.35, 1.9, -1.8], [.6, 1.5, -.2], [1, 2.6, 3.6]] },
    icecek:  { T: .62, vur: .6, cik: 1.25, topA: 1.3, v: 6.2, tau: .46, goz: 0, yol: [[0, .65, 0, 0], [.42, .75, -.12, 0], [.7, .45, .15, 0], [1, .2, .62, 0]], hz: [[0, 3.8, 0], [.4, 2, -.7], [.7, .5, .8], [1, .3, 3.6]] },
    arkadan: { T: .84, vur: .62, cik: 1.85, topA: 1.9, v: 5.8, tau: .5, goz: 1, yol: [[0, .6, 0, 0], [.45, .55, -.18, 0], [.62, .3, -.12, 0], [.8, -.18, .2, 0], [1, -.32, .68, 0]], hz: [[0, 2.8, 0], [.4, 1.2, -.6], [.7, .1, .3], [1, -.8, 3.2]] },
    kacgoc:  { T: .52, vur: .62, cik: .62, topA: -.42, v: 8.2, tau: .95, goz: 0, uz: 1, fr: 5, yol: [[0, .6, 0, 0], [.6, .6, -.1, 0], [1, 1.2, -.45, 0]], hz: [[0, 3.4, 0], [.55, 2.4, .4], [1, 3.4, 3.8]] },
    sombrero:{ T: .82, vur: .55, cik: .45, topA: 0, v: 6.2, tau: .9, goz: 1, uz: 1, fr: 4.5, yol: [[0, .6, 0, 0], [.45, .55, 0, 0], [.64, .9, 0, 1.4], [.82, 1.6, 0, 1.75], [1, 2.3, 0, .35]], hz: [[0, 2.6, 0], [.5, 1.8, .5], [.75, 3, .7], [1, 4.4, .2]] },
    tabanla: { T: .8, vur: .62, cik: .95, topA: 1.05, v: 6.6, tau: .48, goz: 1, yol: [[0, .7, 0, 0], [.3, .75, 0, 0], [.55, .1, .08, 0], [.75, .2, .55, 0], [1, .7, .85, 0]], hz: [[0, 2.6, 0], [.3, .6, 0], [.55, -1.2, .4], [.75, 1, 2.6], [1, 3.6, 2.4]] },
    sutfeyki:{ T: .8, vur: .62, cik: 1.15, topA: 1.2, v: 6.4, tau: .48, goz: 1, yol: [[0, .6, 0, 0], [.5, .65, 0, 0], [.72, .45, .25, 0], [1, .45, .7, 0]], hz: [[0, 2.8, 0], [.35, 1, 0], [.55, .6, 0], [.75, 1, 2.2], [1, 3, 3]] },
    durkalk: { T: .8, vur: .62, cik: .3, topA: .3, v: 7.6, tau: .8, goz: 0, uz: 1, fr: 4.5, yol: [[0, .6, 0, 0], [.35, .5, 0, 0], [.62, .5, 0, 0], [1, 1.2, .15, 0]], hz: [[0, 3, 0], [.3, .2, 0], [.58, .1, 0], [.8, 3, .6], [1, 4.4, .8]] },
    kroket:  { T: .54, vur: .62, cik: .7, topA: .75, v: 7, tau: .46, goz: 1, yol: [[0, .6, -.25, 0], [.35, .6, -.3, 0], [.65, .65, .35, 0], [1, .75, .5, 0]], hz: [[0, 2.8, 0], [.35, 2, -.6], [.65, 2, 2.4], [1, 3.2, 2.6]] },
    topuk:   { T: .76, vur: .6, cik: 0, topA: 0, v: 6, tau: .9, goz: 1, yol: [[0, .55, 0, 0], [.35, .12, 0, 0], [.62, -.28, 0, .05], [.8, -.34, 0, .35], [1, -.12, 0, 1.15]], hz: [[0, 2.8, 0], [.4, 2.2, 0], [.75, 2.6, 0], [1, 4.4, .6]] }
  };
  /* kim kimi yener: güç puanı olarak */
  const YENER = { kontra: ['pres', 'hucum'], pres: ['hucum', 'dengeli'], hucum: ['dengeli', 'otobus'], dengeli: ['otobus', 'kanat'], otobus: ['kanat', 'kontra'], kanat: ['kontra', 'pres'] };   // her plan ikisini yener, ikisine zorlanır
  /* benzetimle ölçülüp ayarlandı: doğru plan maçların yarısını alır, dörtte birini kaybeder. Eksi değerler sahadaki doğal üstünlüğü dengeler */
  const YEN = {"dengeli":{"pres":-1.9,"kanat":1.3,"otobus":-1.1,"hucum":-1.4,"kontra":-2.3},"pres":{"dengeli":1.9,"kanat":-5.4,"otobus":-7.2,"hucum":4.9,"kontra":-6.7},"hucum":{"otobus":-4,"kanat":-0.8,"kontra":-4.9,"pres":-4.9,"dengeli":1.4},"otobus":{"hucum":4,"kontra":7,"pres":7.2,"kanat":7.1,"dengeli":1.1},"kanat":{"dengeli":-1.3,"pres":5.4,"otobus":-7.1,"hucum":0.8,"kontra":1.7},"kontra":{"otobus":-7,"hucum":4.9,"kanat":-1.7,"pres":6.7,"dengeli":2.3}};

  /* maçlık oyun huyu: aynı kadro bile her maç başka türlü oynar. Güç vermez, yalnız tercihleri kaydırır */
  const KF = .25;
  const KOR_TUT = { on: 'adam', arka: 'adam', pen: 'alan', yay: 'alan', kisa: 'yok' };   // hangi savunma hangi korneri okur
  const KUR_AK = .09, KUR_SIK = .46, UZAK = .034;   // hazır hücum sıklığı; uzaktan şut isteksizliği
  const yorPay = k => Math.max(0, 50 - k) * .17;   // yorulan topçunun güç kaybı: enerji 40'ta 2, 25'te 4
  const ZAR = v => v ? (v - 3.5) * .62 : 0;
  const HUY = {
    kanat: 'kanatlardan yükleniyor', uzak: 'uzaktan şut arıyor', kisa: 'kısa paslarla örüyor', uzun: 'uzun toplarla çıkıyor',
    calim: 'adam eksiltmeye oynuyor', ara: 'savunma arkasına kaçıyor', hava: 'hava toplarını zorluyor'
  };
  const animsa = (L, v, n) => { L.push(v); while (L.length > n) L.shift(); };

  class Mac {
    /* tk: [{ g:[7 güç], u: kimya, tz:[7 oyun tarzı], son, var, hirs }], taktik: t => ad, insan: [bool, bool] */
    constructor(o) {
      // Aynı anda oynanan lig maçları, diğer maçların pozisyon tercihlerini etkilemesin.
      this.gecmis = { kurgu: [], huy: [], sut: [], korner: [], salak: [], laf: [] };
      this.imS = 0; this.imT = -99; this.gmS = 0;
      this.hk = o.hakem || { faul: 1, kart: 1, pen: 1 }; this.hv = o.hava || { surt: 1, hiz: 1, tut: 1 }; this.komik = !!o.komik; this.bagli = o.tk.map(k => new Set(k.bag || []));
      this.o = o; this.sure = o.sure || 200; this.R = o.rnd || Math.random; this.t = 0; this.oyn = 0; this.uz = 0; this.g = [0, 0]; this.en = [100, 100]; this.mom = 0; this.P = []; this.ist = [[0, 0, 0, 0], [0, 0, 0, 0]]; this.top0 = [0, 0]; this.net = [0, 0]; this.calS = 0;
      /* kadro farkı: iki takımın ortalama gücü arasındaki fark ayrıca herkese yansır; maçın en ağır etkeni budur */
      const ort = o.tk.map(k => k.g.reduce((a, r) => a + r, 0) / k.g.length); this.kf = [0, 1].map(t => kis(ort[t] - ort[1 - t], -16, 16) * KF);
      o.tk.forEach((k, t) => k.g.forEach((r, s) => { const r0 = 77 + (r + (k.u || 0) + (k.hirs ? 1 : 0) + (k.moral2 || 0) - 77) * 1.15 + this.kf[t];
         this.P.push({ i: t * 7 + s, t, s, r: r0, r0, tz: (k.tz || [])[s] || '', ts: (k.ts || [])[s] || {}, hu: (k.hu || [])[s] || '', x: 0, z: 0, vx: 0, vz: 0, a: t ? Math.PI : 0, hk: .5, dur: 0, cd: 0, kc: 0, sari: 0, out: false, kos: 0, kosT: 0, kon: 100, ex: t ? -1 : 1, ez: 0, dokT: 0, calT: 0, hizT: 0, av: 0, cev: this.ceviklik(r,s,k.ts?.[s] || {}) }); }));
      this.b = { x: 0, y: TR, z: 0, vx: 0, vy: 0, vz: 0, eg: 0, ust: 0 }; this.ev = []; this.tam = []; this.cik = []; this.bt = 0; this.kay = 0; this.goster = 1; this.gosT = 0; this.kesK = 1; this.n_ = 0; this.dur = null;
      this.sonPlan = [null, null];
      this.komut = ['plan', 'plan'];
      this.sutYerleri = [];
      this.sahaVeri = [[0,0,0,0],[0,0,0,0]]; // pas, şut, ceza alanından şut, pas kesme
      this.zar = (o.zar || [0, 0]).map(ZAR);   /* kader zarı: 0 = sağlam oynadı, 1-6 = atılan zar. Ortalaması sıfır; yalnız dalgalanmayı büyütür */
      this.koz = [0, 0]; this.kg = [0, 0];
      /* yarış kızışsın: arada bir zayıf takım kendini aşar (her maçta değil) */
      this.sur = [0, 0]; { const f = ort[0] - ort[1]; if (Math.abs(f) >= 2 && this.R() < .3) this.sur[f < 0 ? 0 : 1] = kis(Math.abs(f) * .8 + 1.5, 3, 8); } this.tv = [null, null]; this.tvK = [{ h: 1, s: 1 }, { h: 1, s: 1 }]; this.ruh = [0, 0]; this.acim = [0, 1].map(() => this.R() < .42 ? 1 : -1); this.huy = ['', '']; this.huySec(0); this.huySec(1); this.basla(this.R() < .5 ? 0 : 1);
    }
    zarKur(z) { this.zar = z.map(ZAR); }
    /* maç içi takviye: 15 dakika hücum ('h') ya da savunma ('s'). Bedeli var: hücum arkayı açar, savunma hücumu keser.
       Geride olana hücum daha çok yarar; öndeyken savunma zayıflar, iki farkla öndeyken ve 75'ten sonra hiç açılmaz */
    takvOlur(t, k) { const f = this.g[t] - this.g[1 - t], u = this.oyn / this.sure * 90; return !this.seri && !this.uz && !this.bitT && !this.tv[t] && this.tvK[t][k] > 0 && u > 1 && u < 88 && !(k === 's' && (f > 1 || u > 75)); }
    takviye(t, k) { if (!this.takvOlur(t, k)) return false; this.tvK[t][k]--; const f = this.g[t] - this.g[1 - t]; this.tv[t] = { k, bas: this.oyn, bit: this.oyn + this.sure / 6, g: k === 'h' ? (f > 0 ? 3 : f < -1 ? 9.5 : f < 0 ? 7.5 : 5) : f > 0 ? 3 : 5 }; this.olay('takv', { oz: 1, y: t, k, dk: Math.floor(this.oyn / this.sure * 90) }); return true; }
    /* son koz: 86'dan sonra geride olan, kalecisini de hücuma yollar. Gol olunca kaleci yerine döner */
    kozOlur(t) { return !this.seri && !this.bitT && !this.koz[t] && !this.kozK?.[t] && this.oyn >= this.sure * 86 / 90 && this.g[t] < this.g[1 - t] && !this.P[t * 7].out; }
    kozAc(t) { if (!this.kozOlur(t)) return false; this.koz[t] = 1; (this.kozK ||= [0, 0])[t] = 1; this.olay('koz', { oz: 1, y: t, i: t * 7 }); return true; }
    /* geride kalınca güçlenen kartlar. tk.gk: 'huc1' hafif hücum kartı, 'huc2' güçlü hücum kartı, 'gemi' savunma kartı (hücuma döner, arkayı açar) */
    kartGeri(t) { const k = this.o.tk[t].gk; if (!k) return; const v = this.g[t] < this.g[1 - t] ? 1 : 0; if (v && !this.kg[t]) this.olay('kartguc', { oz: 1, y: t, k, ilk: this.kgI?.[t] ? 0 : 1 }); if (v) (this.kgI ||= [0, 0])[t] = 1; this.kg[t] = v; }
    /* takviye + kart + son koz birlikte sınırlıdır: çarpanlar üst üste binip maçı devirmesin */
    takvEt(p) {
      const v = this.tv[p.t], k = this.kg[p.t] ? this.o.tk[p.t].gk : '', on = p.s > 2; let a = !v ? 0 : v.k === 'h' ? (on ? v.g : p.s ? -4.5 : 0) : p.s < 4 ? v.g : -8;
      if (k) a += k === 'gemi' ? (on ? 8 : -6) : on ? (k === 'huc2' ? 8 : 5) : 0; if (this.o.tk[p.t].firtina && this.oyn > this.sure * .72) a += 5; if (this.koz[p.t] && on) a += 4; return Math.min(a, 12);
    }
    huySec(t) { const L = Object.keys(HUY).filter(k => !this.gecmis.huy.includes(k) && k !== this.huy[1 - t]); this.huy[t] = L[Math.floor(this.R() * L.length)]; animsa(this.gecmis.huy, this.huy[t], 4); }
    taze(L, ad) { return L.includes(ad) ? .3 : 1; }   // yakında görülen hareketin olasılığı düşer
    n() { return this.R() + this.R() + this.R() - 1.5; }                 // yaklaşık normal, sapma .5
    d(t) { return this.seri ? 1 : t ? -1 : 1; }                           // seri penaltıda herkes aynı kaleye atar
    /* 80'den sonra geride olan takım her şeyini ileri yığar; arkası boş kalır */
    olumKalim(t) { return !this.seri && this.oyn >= this.sure * 80 / 90 && this.g[t] < this.g[1 - t]; }
    yonet(t, ad) {
      if ((t !== 0 && t !== 1) || this.bitT || this.seri || this.uz || this.dur === 'bitis' ||
          !['plan','hucum','pres','dengeli','otobus'].includes(ad) ||
          ['koru','yuklen'].includes(this.sonPlan[t]) || this.komut[t] === ad) return false;
      this.komut[t] = ad;
      if (this.kur_?.y === t) this.kur_ = null;
      this.bekT = 0;
      for (const p of this.P) if (p.t === t) p.yerT = 0;
      return true;
    }
    kritikAcik(t) {
      const oran = this.oyn / this.sure;
      return !this.uz && !this.seri && !this.bitT && !this.sonPlan[t] &&
        oran >= 72 / 90 && oran < 80 / 90 && Math.abs(this.g[0] - this.g[1]) <= 1;
    }
    kritikSec(t, secim) {
      if (!this.kritikAcik(t) || !['yuklen', 'koru', 'devam'].includes(secim)) return false;
      this.sonPlan[t] = secim;
      if (secim !== 'devam') this.komut[t] = 'plan';
      return true;
    }
    etkinTaktik(t) {
      return this.komut[t] !== 'plan' ? this.komut[t] : this.o.taktik(t);
    }
    ta(t) {
      const secim = this.uz || this.seri ? null : this.sonPlan[t];
      if (this.olumKalim(t) && this.komut[t] === 'plan' && (!secim || secim === 'devam')) return OLUM;
      let k = TAK[this.o.taktik(t)] || TAK.dengeli;
      // Maçlık komut ana planın yerleşimini kısmen değiştirir. Plan bonusu sabit kalır.
      const ad = this.komut[t];
      if (ad !== 'plan') {
        const a = TAK[ad];
        k = { ...a, ileri: a.ileri * .76 + k.ileri * .24, hat: a.hat * .76 + k.hat * .24,
          sut: a.sut * .76 + k.sut * .24, en: Math.min(k.en * .18 + a.en * .82, a.en) };
      }
      if (secim === 'yuklen') {
        k = { ...k, ileri: k.ileri + 4, hat: k.hat + 4, pres: Math.max(2, k.pres),
          en: k.en - 1.4, sut: k.sut * 1.08, yuklen: 1, kapan: 0 };
      } else if (secim === 'koru') {
        k = { ...k, ileri: k.ileri - 5, hat: k.hat - 5, pres: 1,
          sut: k.sut * .86, yuklen: 0, kapan: 1, bas: 0 };
      }
      if (this.o.sutCarpan > 1) k = Object.assign({}, k, { sut: k.sut * this.o.sutCarpan });
      const ayar = this.o.ince?.(t);
      if (ayar) {
        const [h,d,v]=ayar;
        k={...k,ileri:k.ileri+h*2,hat:k.hat-d*1.6,pres:k.pres*(1+d*.13),hiz:k.hiz*(1+.035*v),sut:k.sut*(1+.09*h),en:k.en-.8*v-.35*Math.max(0,d)-.25*Math.max(0,h)};
      }
      const v = this.tv[t];
      if (v) {
        // Geçici destekler hatları oynatır. Taktik ve son karar aynı yöndeyse alan sınırını koru.
        k = v.k === 'h'
          ? { ...k, sut:k.sut*1.10, ileri:Math.min(15,k.ileri+4), hat:Math.min(12,k.hat+3),
              pres:Math.max(2,k.pres), en:k.en-1.4 }
          : { ...k, sut:k.sut*.76, ileri:Math.max(-14,k.ileri-5), hat:Math.max(-12,k.hat-4),
              pres:Math.min(2,k.pres), hiz:k.hiz*.98 };
      }
      return this.olumKalim(1 - t) && !k.kapan && v?.k !== 's' ? Object.assign({}, k, { sut: k.sut * 1.3, ileri: k.ileri + 4 }) : k; }
    dz(t) { return DIZ[this.etkinTaktik(t)] || DZ; }
    /* gm: gümüş tarz, ts: altın tarz, im: imza an (ağır çekim ve büyük isim; maçta en çok altı kez) */
    olay(tip, e) {
      if (!this.seri && e?.i >= 0 && e.i < 14) {
        const t = e.i < 7 ? 0 : 1, veri = this.sahaVeri[t];
        if (tip === 'pas') veri[0]++;
        if (tip === 'sut') {
          veri[1]++;
          if (this.sutYerleri.length < 48) this.sutYerleri.push([t,r2(this.b.x),r2(this.b.z),Math.round(hyp(this.b.vx,this.b.vy,this.b.vz)*3.6)]);
          if (this.b.x * this.d(t) >= BX - CX && Math.abs(this.b.z) <= CZ) veri[2]++;
        }
        if (tip === 'kes') veri[3]++;
      }
      const q = Object.assign({ t: this.t, tip }, e); if (this.gmS) { if ('ts' in q && !q.ts) q.gm = this.gmS; this.gmS = 0; }
      if (q.ts && this.imS < 6 && this.t - this.imT > 14 && !this.seri && (tip === 'kafa' ? q.rk >= 0 : tip === 'sut' ? !q.kafa : tip === 'kurt' ? q.oz && !q.tut : tip === 'cal' ? q.oz : tip === 'tarz' && q.son)) { q.im = q.oz = 1; this.imT = this.t; this.imS++; } this.ev.push(q); return q; }
    yerB() { const b = this.b; return [r2(b.x), r2(b.y), r2(b.z)]; }
    dk() { return this.uz ? '90+' + Math.min(9, 1 + Math.floor(this.uz / this.sure * 90)) : Math.min(90, Math.floor(this.oyn / this.sure * 90) + 1); }
    oyala(t) { return this.oyn > this.sure * .93 && this.g[t] - this.g[1 - t] === 1; }
    sec(t, L) { for (const s of L) { const p = this.P[t * 7 + s]; if (!p.out) return p; } return this.P[t * 7]; }
    dizYer(p, x, z) { p.x = p.hx = x; p.z = p.hz = z; p.vx = p.vz = 0; p.dur = p.cd = p.kc = 0; p.ucus = p.niyet = p.cal = p.ucP = p.tb = null; p.elde = 0; p.hk = .5; p.av = 0; p.yuz = 0; }
    topYer(x, z) { Object.assign(this.b, { x, y: TR, z, vx: 0, vy: 0, vz: 0, eg: 0, ust: 0, fr: 0, don: 0, kn: 0 }); }
    temiz() { this.sahip = this.kur = this.pasH = this.olu = this.karar = this.kv = this.ofs = this.ofsB = this.golS = null; this.gkCik = null; this.degis = -9; }
    basla(t) {   // santra
      this.temiz(); this.P.forEach(p => { if (p.out) return; const q = this.dz(p.t)[p.t === t ? 'h' : 's'][p.s], d = this.d(p.t); this.dizYer(p, d * Math.min(q[0] * .9, -1.8), q[1]); p.a = d > 0 ? 0 : Math.PI; });
      const k = this.sec(t, [4, 5, 3, 6, 1]); this.dizYer(k, -this.d(t) * .75, 0); this.topYer(0, 0); this.sahip = k; k.dokT = this.t + .5; this.al = this.t + .55; this.sonT = t; this.kesim(); this.gosTut = this.t + 2.6;
    }

    /* ---------- bant: hangi kareler gösterilecek ---------- */
    kesim() { this.kesK = 1; }   // sıradaki kare yeni sahne
    kaydet() {
      const b = this.b, q = [Math.round(b.x * 100), Math.round(b.y * 100), Math.round(b.z * 100), this.sahip ? this.sahip.i : -1]; for (const p of this.P) q.push(Math.round(p.x * 100), Math.round(p.z * 100), Math.round(aci(p.a) * 57.3));
      const k = { t: this.t, f: q, dk: this.dk(), g: this.g.slice(), en: this.en.map(Math.round), kon: this.P.map(p => Math.round(p.kon)), mom: r2(this.mom), kes: this.kesK }; this.kesK = 0; this.tam.push(k);
      if (this.goster) this.yayinla(); else { while (this.tam.length && this.tam[0].t < this.t - ON) { const s = this.tam.shift(); if (this.tam.length && s.kes) this.tam[0].kes = 1; this.atla = 1; } while (this.ev.length && this.ev[0].t < this.t - ON) this.ev.shift(); }
    }
    yayinla() {   // bekleyen kareler ve olaylar banda geçer
      if (!this.tam.length) return; if (this.atla) { this.tam[0].kes = 1; this.atla = 0; }
      const t1 = this.tam[this.tam.length - 1].t; for (const k of this.tam) { if (k.kes || !this.sonK) { this.kay = k.t - this.bt; } k.b = k.t - this.kay; this.bt = k.b; k.ol = []; while (this.ev.length && this.ev[0].t <= k.t + 1e-6) { const e = this.ev.shift(); e.t = r2(Math.max(k.kes ? k.b : 0, e.t - this.kay)); k.ol.push(e); } this.cik.push(k); this.sonK = k; } this.tam = []; return t1;
    }
    heyecan() {
      const s = this.sahip, b = this.b; if (this.bitT || (!this.seri && this.oyn > this.sure * (Math.abs(this.g[0] - this.g[1]) < 2 ? .945 : 2))) return 1;   // çekişmeli maçın sonu kesilmeden izlenir
      // Bir hücumun başlangıcını, seken topu ve ikinci dalgayı aynı planda tut.
      if (this.sahip?.cal || this.pasH && (this.t-this.pasT<1.65 && this.b.x*this.d(this.pasH.t)>-10) ||
          this.sahip?.s && this.sahip.x*this.d(this.sahip.t)>-3) return 1;
      if (this.kur || this.karar || this.kv || this.golS || (this.olu && this.olu.tip !== 'aut' && this.olu.tip !== 'tac' && this.olu.tip !== 'serbest')) return 1;
      if (this.ev.length && this.ev.some(e => (e.oz || e.tip === 'faul' || e.tip === 'sut' || e.tip === 'direk' || e.tip === 'sakat' || e.tip === 'komik' || e.tip === 'an' || e.tip === 'el' || e.tip === 'dalis' || e.tip === 'ofsayt' || e.tip === 'k95') && e.t > this.t - .5)) return 1;
      const h = s ? s.t : this.pasH ? this.pasH.t : -1; if (h < 0) return Math.abs(b.x) > BX - 10; const x = b.x * this.d(h); return x > BX - 11.5 || (this.goster && x > -7) || (this.t - this.degis < 3 && x > 6 && this.sonAdam(1 - h) < x + 5);
    }
    sahne() {   // göster / atla kararı
      if (this.heyecan()) { this.gosTut = Math.max(this.gosTut || 0, this.t + 6.8); if (!this.goster) { this.goster = 1; this.yayinla(); } } else if (this.goster && this.t > (this.gosTut || 0)) { this.goster = 0; }
    }
    /* ---------- bir parça üret ---------- */
    ilerle(sn) {
      if (!this.cik.length || (!this.dur && this.cik.length < sn / (DT * KARE))) {
        if (!sn) { this.goster = 1; this.kaydet(); } else { if (!this.cik.length) this.dur = null; let em = 0; while (!this.dur && this.cik.length < sn / (DT * KARE) && em++ < 40000) { this.adim(); if (++this.n_ % KARE === 0) { this.sahne(); this.kaydet(); } } if (this.dur) { this.goster = 1; this.kaydet(); } }
      }
      return this.kes_(sn || .04);
    }
    kes_(sn) {   // sıradan en çok sn saniyelik, tek sahneli parça
      const L = this.cik, ilk = L[0], yeni = ilk.kes || !this.sonC, al = []; let ek = 0; while (L.length && (!al.length || (!L[0].kes && al.length < sn / (DT * KARE) + .5))) al.push(L.shift());
      const s = al[al.length - 1], f = al.map(k => k.f), ol = [].concat(...al.map(k => k.ol)); let t = ilk.b; if (!yeni) { f.unshift(this.sonC.f); t = this.sonC.b; } this.sonC = s; ol.forEach(e => { if (e.yav) ek += e.yav * .6; });
      const c = { t: r2(t), s: r2(s.b), f, ol, dk: s.dk, g: s.g, en: s.en, kon: s.kon, mom: s.mom, ek: r2(ek), dur: L.length ? null : this.dur }; if (yeni) c.kes = 1; return c;
    }

    adim() {
      this.t += DT; this.oyn += DT; if (this.oyn >= this.sure) { this.uz += DT; if (!this.ekS && !this.seri) { const e = Math.min(7, Math.round(1.6 + (this.g[0] + this.g[1]) * .35 + this.R() * 2.6)); this.ekS = e * this.sure / 90; this.olay('ek', { oz: 1, dk: e }); } } const T = this.t, b = this.b;
      if (this.bitT) {   // düdük çaldı: yeni atak yok, oyuncular durur, top kendi hâlinde söner
        if (this.sahip) { b.vx = this.sahip.vx; b.vz = this.sahip.vz; b.x += b.vx * DT; b.z += b.vz * DT; } else { this.fizik(b, DT); b.vx *= .985; b.vz *= .985; }
        for (const p of this.P) if (!p.out) { p.vx *= .93; p.vz *= .93; p.x += p.vx * DT; p.z += p.vz * DT; } if (T > this.bitT) { this.bitT = 0; this.dur = 'bitis'; } return; }
      if (this.golS) { this.fizik(b, DT); this.agda(b); this.kosu(); if (T > this.golS.at) { this.golS = null; this.dur = 'gol'; } return; }
      if (this.kv) { const q = this.kv, p = this.P[q.c.kim], u = kis((T - q.t) / q.s, 0, 1), d = this.d(q.c.y), X = b.x - d * .55, Z = b.z - .12 * d; p.vx = (X - q.x) * 2 * u / q.s; p.vz = (Z - q.z) * 2 * u / q.s; p.x = q.x + (X - q.x) * u * u; p.z = q.z + (Z - q.z) * u * u; p.a = d > 0 ? 0 : Math.PI; if (u >= 1) { this.kv = null; this.karar = q.c; this.kararVur(q.v); } return; }
      if (!(Math.round(T / DT) % 25)) this.yarimSn();
      if (this.sahip) this.top0[this.sahip.t] += DT;
      if (this.olu) this.oluAdim(); else { this.dusun(); this.topIsi(); }
      if (this.yarali) this.toplan(); this.kosu(); if (!this.olu && !this.dur && !this.golS) this.sinir();
      if (this.uz && !this.dur && !this.olu && !this.golS) this.bitisBak();
    }
    /* oyuncu değişikliği: yeni oyuncu dinlenmiş girer */
    X(p, k) { return p.ts[k] || 0; }          // oyun tarzının kuvveti: elit altın 1.1–1.22, yıldız altın .8-1, gümüş .1-.65, kötü -1
    altn(p, k) { if (p.ts.altin && p.ts.altin.includes(k)) return k; if (this.X(p, k) > .2) this.gmS = k; return 0; }   // ekranda yalnız altın görünür
    uyumYenile(t, uyum) {
      const tk = this.o.tk[t], u = uyum.yuzde*.026, fark = (u-(tk.u||0))*1.15;
      tk.ag = uyum.ag; tk.u = u;
      this.bagli[t] = new Set(uyum.bag.map(([a,b])=>a+'-'+b));
      for (const p of this.P) if (p.t === t) {
        p.r0 += fark; p.r += fark; p.verT = p.duvar = p.yerT = 0;
      }
    }
    uyum(a,b) {
      if (!a || !b || a.t !== b.t || a === b) return 0;
      const ag = this.o.tk[a.t].ag;
      return ag ? (ag[a.s*7+b.s]||0)/3 : this.bagli[a.t].has(Math.min(a.s,b.s)+'-'+Math.max(a.s,b.s)) ? .75 : 0;
    }
    yipranma(p) {
      if (!p.s) return 0;
      return kis((78-p.kon)/55,0,1)*.72 + kis((65-this.en[p.t])/65,0,1)*.28;
    }
    ceviklik(r, s, ts) {
      const ilk = Math.max(ts.calim || 0, ts.hiz * .68 || 0, ts.ilk * .48 || 0);
      return 1 + kis((r-75)*.004,-.08,.1) + .11*ilk - (s === 1 || s === 2 ? .04 : 0);
    }
    degistir(t, s, g, tz, ts) { const p = this.P[t * 7 + s]; if (!p || p.out) return false; p.r0 = p.r = 77 + (g + (this.o.tk[t].u || 0) + (this.o.tk[t].moral2 || 0) - 77) * 1.15 + this.kf[t]; p.tz = tz || ''; p.ts = ts || {}; p.kosT = p.kos = p.calT = p.hizT = p.duvar = p.verT = p.yerT = 0; p.adam = null; p.cev = this.ceviklik(g,s,p.ts); p.kon = 100; p.sakat = false; p.sari = 0; return true; }
    yarimSn() {
      if (!this.telG && !this.seri && this.oyn > this.sure * .1) { this.telG = 1; this.o.tk.forEach((k, t) => (k.tel || []).forEach(x => this.olay('tel', { oz: 1, y: t, i: t * 7 + x.s, ok: x.ok }))); }
      if (!this.devre && !this.seri && this.oyn >= this.sure * .5) { this.devre = 1; [0, 1].forEach(t => { if (this.g[t] < this.g[1 - t] || this.R() < .35) { this.huySec(t); this.olay('huy', { y: t, h: this.huy[t] }); } }); }   // devrede plan değişir
      /* moral konuşması: maçın ortasında enerji dolar */
      if (this.oyn >= this.sure * .5) [0, 1].forEach(t => { if (this.o.tk[t].moral && !(this.moralV || (this.moralV = []))[t]) { this.moralV[t] = 1; this.en[t] = kis(this.en[t] + 15, 0, 100); this.P.forEach(p => { if (p.t === t) p.kon = kis(p.kon + 25, 20, 100); }); } });
      this.en = this.en.map((e, t) => {
        const k = this.ta(t);
        let tempo = 0, n = 0;
        for (const p of this.P) if (p.t === t && p.s && !p.out) {
          tempo += kis((hyp(p.vx, p.vz) - 2) / 5, 0, 1);
          n++;
        }
        const baski = k.bas && this.sahip && this.sahip.t !== t;
        const yuk = kis(k.en, -5, 2) * .232 - .99 * tempo / Math.max(1, n) - (baski ? .28 : 0);
        return kis(e + yuk * 30 / this.sure, 0, 100);
      }); const s = this.sahip; if (s) { const x = this.b.x * this.d(s.t); this.mom += (s.t ? -1 : 1) * (x > BX - 18 ? .022 : x > 0 ? .007 : 0); } this.mom = kis(this.mom * .988, -1, 1);
      this.tv.forEach((v, t) => { if (v && (this.oyn >= v.bit || this.uz)) { this.tv[t] = null; this.olay('takvson', { y: t, k: v.k }); } }); this.ruh = this.ruh.map(v => v * (1 - 1.7 / this.sure)); this.P.forEach(p => { this.konGuncelle(p); const tk = this.etkinTaktik(p.t); p.r = p.r0 - (p.s ? yorPay(p.kon) : 0) + (p.kon - 70) * .03 + (this.olumKalim(p.t) && p.s ? (p.s > 2 ? 6 : -7) : 0) + (this.o.tk[p.t].tarz === tk ? 1.5 : 0) + kis(((YEN[tk] || {})[this.etkinTaktik(1 - p.t)] || 0) * 1.25, -4.4, 4.4) + this.zar[p.t] * 3 + this.ruh[p.t] + this.sur[p.t] + this.yorgun(p) + this.takvEt(p) + (p.hu === 'hirsli' && this.g[p.t] < this.g[1 - p.t] ? 3 : 0) + (this.P.some(q => q.t === p.t && q !== p && q.hu === 'lider' && !q.out) ? .7 : 0) - (1 - this.en[p.t] / 100) * 7 + (p.t ? -1 : 1) * this.mom * 2.4; });
    }
    yorgun(p) {   // 70'ten sonra yorulan savunma açılır; öne geçip rahatlayan gevşer, acımasız olan bastırır
      if (this.seri || !p.s) return 0; const son = kis((this.oyn / this.sure - .76) / .2, 0, 1)*this.yipranma(p), f = this.g[p.t] - this.g[1 - p.t]; return (p.s < 4 ? -4.2 * son : 1.6 * son) + (f > 1 ? this.acim[p.t] * (p.s > 2 ? 3.4 : 1.4) : 0) + (f === 1 && son && p.s < 4 ? -1.6 * son : 0);
    }
    golRuh(t) {   // golden sonra: atan coşar, yiyen ya ayağa kalkar ya dağılır
      const y = 1 - t, f = this.g[t] - this.g[y], z = this.R(); this.ruh[t] = f <= 0 ? (f < 0 ? 3.5 : 2) : 1; if (f >= 2 && z < .4) { this.ruh[y] = -2.8; this.olay('ruh', { y, h: 'dagil' }); } else if (f > 0 && z > (f > 1 ? .52 : .55)) { this.ruh[y] = f > 1 ? 5 : 2.5; this.olay('ruh', { y, h: 'isyan' }); } else this.ruh[y] = f > 0 ? 1 : 0;
    }
    ivme(t, v) { this.mom = kis(this.mom + (t ? -v : v), -1, 1); }
    /* oyuncu kondisyonu: hızlı koştukça düşer, yavaşlayınca toplar */
    konGuncelle(p) {
      if (p.out) return;
      const v = hyp(p.vx,p.vz), tk = this.o.tk[p.t], rakip = this.sahip && this.sahip.t !== p.t;
      const ivme = kis((v - (p.sonV || 0)) / 4,0,1);
      p.sonV = v;
      const baski = rakip && hyp(p.x-this.b.x,p.z-this.b.z)<5 && this.ta(p.t).bas;
      const yuk = (Math.max(0,v-3.85)*.77 + .52*ivme + (baski ? .32:0))
        * (1-.34*this.X(p,'ciger')) * (.74+.48*(1-this.en[p.t]/100))
        * (tk.kond||1) * (tk.dayan ? .67:1) * (this.o.tk[1-p.t].sarma?1.35:1) * (p.s?1:.28);
      const dinlen = Math.max(0,3.65-v)*.135*(baski ? .2:1);
      p.kon = kis(p.kon + (dinlen-yuk)*60/this.sure,20,100);
    }
    bitisBak() {
      const b = this.b, s = this.sahip, tehlike = this.kur || (s ? b.x * this.d(s.t) > 10 : Math.abs(b.x) > 18);
      if (this.k95 != null) { if (this.uz > this.k95S || (s && s.t !== this.k95)) this.dudukCal(); return; }
      if (this.uz < (this.ekS || 0)) return; if (tehlike && this.uz < (this.ekS || 0) + 9) return;
      const t = [0, 1].find(q => this.o.tk[q].son && this.g[q] <= this.g[1 - q]);
      if (t != null) { this.o.tk[t].son = 0; this.k95 = t; this.basla(t); this.k95S = this.uz + 9; const d = this.d(t); this.P.forEach(p => { if (!p.out && p.s) p.x = p.hx = kis(p.x + d * (p.t === t ? 18 : 15), -32, 32); }); this.sahip.x = d * 10; this.b.x = d * 10.7; this.olay('k95', { y: t }); this.dur = 'ara'; return; }
      this.dudukCal();
    }
    dudukCal() {   // son düdük. Ekranda bir şey yoksa yalnız son yarım saniye gösterilir; eskiden saklanan 5 saniyelik oyun yeni atak sanılıyordu
      if (!this.goster) { while (this.tam.length && this.tam[0].t < this.t - .5) { this.tam.shift(); this.atla = 1; } while (this.ev.length && this.ev[0].t < this.t - .5) this.ev.shift(); this.goster = 1; this.gosTut = this.t + 9; this.yayinla(); }
      this.kur = this.pasH = null; this.olay('son', {}); this.bitT = this.t + 1.3;
    }

    /* ---------- top fiziği ---------- */
    fizik(b, dt) {
      const v = hyp(b.vx, b.vz);
      if (b.y > TR + .0001 || b.vy > 0) {   // havada: hava direnci, falso, yerçekimi
        const V = hyp(b.vx, b.vy, b.vz), k = .0105 * V * dt; b.vx -= b.vx * k; b.vy -= b.vy * k + G * dt; b.vz -= b.vz * k;
        if (b.eg && v > 1) {
          // Falso yatay hızı döndürür. Hava direnci dışında enerji ekleme.
          const a = b.eg * dt / v, x = b.vx, z = b.vz;
          b.vx = x*Math.cos(a)-z*Math.sin(a); b.vz = z*Math.cos(a)+x*Math.sin(a);
          b.eg *= Math.exp(-.3*dt);
        } if (b.ust) { b.vy += b.ust * dt; b.ust *= 1 - .7 * dt; }
        if (b.kn && v > 9) {
          b.kf = (b.kf || 0) + dt * 9.5;
          const a = b.kn * Math.sin(b.kf) * dt / v, x = b.vx, z = b.vz;
          b.vx = x*Math.cos(a)-z*Math.sin(a); b.vz = z*Math.cos(a)+x*Math.sin(a);
          b.vy += b.kn * .35 * Math.cos(b.kf * 1.3) * dt;
        }
      } else if (v > 0) {
        // Çimde kayma ve yuvarlanma. Falso sadece yönü çevirir.
        const kayip = ((1.15 + .11*v) * this.hv.surt + (b.fr || 0)) * dt;
        const k = Math.max(0, 1 - kayip/v);
        const a = v > 2 ? (b.eg || 0)*.25*dt/v : 0, x = b.vx, z = b.vz;
        b.vx = (x*Math.cos(a)-z*Math.sin(a))*k;
        b.vz = (z*Math.cos(a)+x*Math.sin(a))*k;
        b.eg *= Math.exp(-1.5*dt);
      }
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      if (b.y > TR) return;
      const batma = TR-b.y;
      b.y = TR;
      if (b.vy >= -1.1) { b.vy = 0; return; }
      // Temas anını adım içinde bul. Darbe sertliği ve spin hem sekmeyi hem de çimdeki hızı değiştirir.
      const inis = -b.vy, kalan = Math.min(dt, batma/inis);
      const tutus = kis(this.hv.surt,.76,1.24), don = kis(b.don || 0,-4,4);
      const dik = kis(.60+(tutus-1)*.14-inis*.008-don*.026,.39,.69);
      const yatay = hyp(b.vx,b.vz), kayip = kis(inis*.031*tutus,.032,.24);
      const yeni = kis(yatay*(1-kayip)+don*.36,0,yatay);
      const oran = yatay > .001 ? yeni/yatay : 0;
      b.x += (oran-1)*b.vx*kalan; b.z += (oran-1)*b.vz*kalan;
      b.vx *= oran; b.vz *= oran;
      b.vy = inis*dik;
      b.y += (b.vy-G*kalan*.5)*kalan;
      b.vy -= G*kalan;
      b.don = don*.28; b.eg *= .38; b.ust = b.kn = 0;
    }
    direkler(b) {   // yuvarlak direk ve üst çizgi: gerçek sekme
      const s = Math.sign(b.x), dx = b.x - s * BX, R_ = TR + .08; if (Math.abs(dx) > R_ + .05) return 0; let nx = 0, ny = 0, nz = 0, u = 9;
      if (b.y < KY + .05) { const q = Math.sign(b.z) || 1, dz = b.z - q * KG; u = hyp(dx, dz); if (u < R_) { nx = u>1e-7?dx/u:-s; nz = u>1e-7?dz/u:0; } else u = 9; }
      if (u === 9 && Math.abs(b.z) < KG) { const dy = b.y - KY; u = hyp(dx, dy); if (u < R_) { nx = u>1e-7?dx/u:-s; ny = u>1e-7?dy/u:0; } else return 0; } if (u === 9) return 0;
      const vn = b.vx * nx + b.vy * ny + b.vz * nz; if (vn >= 0) return 0; const darbe = (1 + kis(.76 + vn*.004,.59,.74))*vn;
      b.vx -= darbe*nx; b.vy -= darbe*ny; b.vz -= darbe*nz;
      b.eg = b.ust = b.kn = b.don = 0; const it = R_ - u + .01; b.x += nx * it; b.y += ny * it; b.z += nz * it; return -vn;
    }
    agda(b) {   // file yay gibi: topu yumuşakça tutar, geri bırakır, top aşağı süzülür
      const d = Math.abs(b.x) - BX, s = Math.sign(b.x), e = d - 1.35, u = Math.abs(b.z) - KG + TR + .1, y = b.y - KY + TR + .1;
      if (e > 0) { const v = b.vx * s; b.vx -= s * (e * 95 + v * 9) * DT; if (e > 1.05 && v > 0) b.vx *= .5; b.vz *= 1 - 3.5 * DT; b.vy *= 1 - 2.5 * DT; } if (u > 0 && d > 0) { b.vz -= Math.sign(b.z) * (u * 120 + b.vz * Math.sign(b.z) * 8) * DT; b.vx *= 1 - 3 * DT; } if (y > 0 && d > 0) { b.vy -= (y * 120 + Math.max(0, b.vy) * 10) * DT; b.vx *= 1 - 2 * DT; }
    }
    agDis(b, ox, oy, oz) {   // auta giden top ağın dışına ya da üstüne çarpar
      const s = Math.sign(b.x), d = Math.abs(b.x) - BX; if (d < .12 || d > 2 || Math.abs(b.z) > KG + TR || b.y > KY + TR) return;
      if (oy > KY + TR - .02) { b.y = KY + TR; b.vy = Math.abs(b.vy) * .22; b.vx *= .72; b.vz *= .72; }
      else if (Math.abs(oz) > KG + TR - .02) { b.z = Math.sign(oz) * (KG + TR + .01); b.vz *= -.22; b.vx *= .55; b.eg = 0; }
      else if (Math.abs(ox) - BX >= 2) { b.x = s * (BX + 2 + TR); b.vx *= -.2; }
    }
    topAdim() {   // hızlı topta küçük adım: direği delip geçmesin
      const b = this.b, n = Math.abs(b.x) > BX - 1.8 ? kis(Math.ceil(hyp(b.vx,b.vy,b.vz)*DT/(TR*.67)),1,10) : 1; for (let i = 0; i < n; i++) { const ox = b.x, oy = b.y, oz = b.z; this.fizik(b, DT / n); if (this.olu) this.agDis(b, ox, oy, oz); const v = Math.abs(b.z) < KG + 1 && Math.abs(b.x) > BX - 1 ? this.direkler(b) : 0; if (v > 2) { this.olay('direk', { b: this.yerB(), yav: this.goster && v > 8 ? .7 : 0 }); this.kur = null; this._yt = -1; this.ivme(this.sonT, .06); } }
    }
    yol() {   // topun önündeki 2.4 saniye
      if (this._y && this._yt === this.t) return this._y; const c = Object.assign({}, this.b), Y = []; for (let i = 1; i <= 80; i++) { this.fizik(c, .03); if (!(i % 3)) Y.push([c.x, c.y, c.z, i * .03]); } this._yt = this.t; return this._y = Y;
    }
    /* (X, z, y) noktasına v hızıyla gidecek ilk hız: falsoyu ve direnci hesaba katar */
    nisan(X, z, y, v, eg, ust) {
      const b = this.b, L = hyp(X - b.x, z - b.z) || 1; let vx = (X - b.x) / L * v, vz = (z - b.z) / L * v, vy = (y - b.y) / L * v + G * L / v * .5;
      for (let k = 0; k < 6; k++) { const c = { x: b.x, y: b.y, z: b.z, vx, vy, vz, eg, ust }; let t = 0; while ((c.x - X) * Math.sign(vx) < 0 && t < 3) { const px = c.x, py = c.y, pz = c.z; this.fizik(c, .02); t += .02; if ((c.x - X) * Math.sign(vx) >= 0) { const u = (X - px) / (c.x - px || 1); c.z = pz + (c.z - pz) * u; c.y = py + (c.y - py) * u; } } if (t >= 3) break; vz += (z - c.z) / t * .95; vy += (y - c.y) / t * .9; }
      return [vx, vy, vz];
    }
    /* T saniye sonra (X, Y, Z)'de olacak yüksek top */
    asir(X, Y, Z, T, eg) {
      const b = this.b; let vx = (X - b.x) / T, vz = (Z - b.z) / T, vy = (Y - b.y) / T + G * T / 2; for (let k = 0; k < 4; k++) { const c = { x: b.x, y: b.y, z: b.z, vx, vy, vz, eg: eg || 0, ust: 0 }; for (let i = Math.round(T / .02); i--;) { const g = c.y; this.fizik(c, .02); if (g > .3 && c.y <= TR) break; } vx += (X - c.x) / T; vz += (Z - c.z) / T; vy += (Y - c.y) / T; } return [vx, vy, vz];
    }

    /* ---------- koşu: ivmelenme, fren, dönüş ---------- */
    hizi(p) { const e = (this.en[p.t] + p.kon) / 200, ko = this.etkinTaktik(p.t) === 'kontra' && this.t - this.degis < 4 && this.sonT === p.t ? 1.15 : 1; return (7.1 + (p.r - 60) * .034 + (p.tz === 'hiz' ? .4 : 0) + this.X(p, 'hiz') * .75 + this.X(p, 'gec') * .55 - this.X(p, 'laf') * .6) * (.86 + .14 * e) * this.ta(p.t).hiz * this.hv.hiz * (p.sakat ? .74 : 1) * ko * (this.t < p.hizT ? 1.12 : 1) * (this.sahip === p ? .92 : 1) * (this.o.tk[p.t].isinma && this.oyn < this.sure * .22 ? 1.09 : 1) * this.kartHiz(p.t); }
    kartHiz(t) { const k = this.o.tk[t]; return (k.firtina && this.oyn > this.sure * .75 ? 1.09 : 1) * (k.amigo && this.g[t] < this.g[1 - t] ? 1.07 : 1) * (this.o.tk[1 - t].camur && this.oyn < this.sure * .35 ? .93 : 1); }
    git(p, x, z, k) { p.hx = x; p.hz = z; p.hk = k == null ? 1 : k; }
    kosu() {
      const T = this.t, L = this.P, b = this.b;
      if (this.komik && !this.olu && this.R() < DT * .02 * (this.hv.surt < 1 ? 2 : 1)) { const p = L[Math.floor(this.R() * 14)]; if (!p.out && p.s && !p.ucus && T >= p.dur && hyp(p.vx, p.vz) > 4.5) { if (this.sahip === p) this.birak(p, 1.2); p.dur = p.cd = T + 1.3; this.olay('komik', { i: p.i, tur: 'kaydi' }); } }
      for (const p of L) {
        if (p.out) { if (p.cik) { p.x += (p.cik[0] - p.x) * .012; p.z += (p.cik[1] - p.z) * .012; } continue; }
        if (p.ucus) { const u = p.ucus; const L = Math.max(.06, u.tk - u.t0), k = (T - u.t0) / L; if (k < 1) { const f = u.tur==='adim'?yumu(k):k*(1.14-.14*k); p.z = u.z0 + u.dz * f; p.x = u.x0 + u.dx * f; } else { const kay = Math.min(1, .4 / (Math.abs(u.dz) * .7 / L * .15 + .01)) * .7 / L * .15 * (1 - Math.exp(-(T - u.tk) / .15)); p.z = u.z0 + u.dz * (1 + (u.tur === 'yukari' || u.tur === 'adim' ? 0 : kay)); p.x = u.x0 + u.dx; if (T > u.son) p.ucus = null; } p.vx = p.vz = 0; continue; }
        /* istenen hız: yan ve geri koşuda tavan düşer */
        let wx = 0, wz = 0, uz = 0; const v0 = hyp(p.vx, p.vz), atak = p.cev * (1 - .19*this.yipranma(p)), topta = this.sahip === p, serbest = T >= p.dur;
        if (serbest && p.hx != null) { const dx = p.hx - p.x, dz = p.hz - p.z; uz = hyp(dx, dz); if (uz > .06) { let v = Math.min(this.hizi(p) * p.hk, Math.sqrt(14 * Math.max(0, uz - .06)), uz * 5); if (!topta && !p.yuz) { const c = (dx * Math.cos(p.a) + dz * Math.sin(p.a)) / uz; v = Math.min(v, c > .6 ? 9.9 : c > -.3 ? 5.2 : 4.7); } wx = dx / uz * v; wz = dz / uz * v; } }
        /* kuvvet ikiye ayrılır: boyuna hızlanma/fren ile yanlamasına tutunma. Hızlıyken dönüş yarıçapı büyür */
        if (p.kilit) { if (!p.cal) p.kilit = 0; } else if (!serbest) { const m = (p.kay ? 7.5 : p.sv ? 5 : 9) * DT, k = v0 > m ? (v0 - m) / v0 : 0; p.vx *= k; p.vz *= k; }
        else if (v0 < 1.3) { const ax = wx - p.vx, az = wz - p.vz, a = hyp(ax, az), m = 9.6 * atak * DT; if (a > m) { p.vx += ax / a * m; p.vz += az / a * m; } else { p.vx = wx; p.vz = wz; } }
        else { const tx = p.vx / v0, tz = p.vz / v0, bo = wx * tx + wz * tz - v0, yn = wz * tx - wx * tz, it = topta && T < p.hizT ? 1.5 : 1, mb = (bo > 0 ? (9.7 - v0 * .6) * it : 10.8) * atak * DT, my = (bo < -v0 * .8 ? 5 : 9.4 - v0 * .12) * atak * (topta ? 1.12 : 1) * DT * kis(.55+.45*this.hv.surt,.86,1.1), b_ = kis(bo, -mb, mb), y_ = kis(yn, -my, my)*Math.sqrt(1-.32*(b_/Math.max(mb,.0001))**2); p.vx += tx * b_ - tz * y_; p.vz += tz * b_ + tx * y_; }
        p.x = kis(p.x + p.vx * DT, -BX - 1.2, BX + 1.2); p.z = kis(p.z + p.vz * DT, -BZ - 1.5, BZ + 1.5);
        /* yüzü: yakın mesafede topa döner ve yan yan ya da geri geri gider, uzak hedefe koşarken önüne bakar */
        const v = hyp(p.vx, p.vz); let ha; if (!p.yuz ? (uz > 5.5 || (p.hk > .95 && uz > 2.2) || v > 5.3) : (uz < 3 && v < 4.4)) p.yuz = p.yuz ? 0 : 1; if (topta && !p.elde) ha = v > 1.2 ? Math.atan2(p.vz, p.vx) : Math.atan2(p.ez, p.ex); else if (p.yuz && v > 1.6 && !(p.bakT > T && v < 7)) ha = Math.atan2(p.vz, p.vx); else ha = Math.atan2(b.z - p.z, b.x - p.x); if (p.ya != null && T < p.yaT) ha = p.ya;
        if (serbest || !p.kay) { const m = (p.s ? 9.5 - Math.min(v, 8) * .45 : 11) * (topta ? 1.15 : 1), w = kis(aci(ha - p.a) * 14, -m, m); p.av += kis(w - p.av, -75 * DT, 75 * DT); p.a += p.av * DT; } else p.av = 0; if (p.sv && serbest) p.sv = 0;
      }
      for (let i = 0; i < 14; i++) for (let j = i + 1; j < 14; j++) { const a = L[i], c = L[j]; if (a.out || c.out || a.ucus || c.ucus) continue; const dx = c.x - a.x, dz = c.z - a.z, u = dx * dx + dz * dz, r = .8; if (u < r * r) { const q = Math.sqrt(u), nx = q > 1e-4 ? dx / q : (i & 1 ? 1 : -1), nz = q > 1e-4 ? dz / q : 0, ag = .5 + kis((this.kutle(c) - this.kutle(a)) * .55, -.24, .24), s = r - q; a.x -= nx * s * ag; a.z -= nz * s * ag; c.x += nx * s * (1 - ag); c.z += nz * s * (1 - ag); const vn = (c.vx - a.vx) * nx + (c.vz - a.vz) * nz; if (vn < 0) { if (vn < -4.4 && a.t !== c.t && !this.olu && !this.golS) this.carp(a, c, -vn, nx, nz); a.vx += nx * vn * ag * 1.1; a.vz += nz * vn * ag * 1.1; c.vx -= nx * vn * (1 - ag) * 1.1; c.vz -= nz * vn * (1 - ag) * 1.1; } } }
    }

    kutle(p) { return (p.s < 4 ? .22 : 0) + (p.tz === 'duvar' ? .2 : p.tz === 'calim' || p.tz === 'hiz' ? -.12 : 0) + (p.r - 77) * .008; }
    /* sert çarpışma: hafif olan sendeler, çok sertse yere iner */
    carp(a, c, g, nx, nz) {
      const T = this.t, ka = this.kutle(a) + this.R() * .4, kc = this.kutle(c) + this.R() * .4, p = ka < kc ? a : c, o = p === a ? c : a, yn = p === a ? -1 : 1; if (!p.s || !o.s || p === this.sahip || p.cal || p.kilit || T < p.dur || T < (p.yalT || 0)) return;
      p.yalT = T + 2.2; const dus = g > 6.8 && this.R() < .5; this.yalpa(p, nx * yn, nz * yn, dus ? 1.35 : .28 + Math.min(.3, g * .04), dus, o);
    }
    yalpa(p, nx, nz, sn, dus, o) { p.dur = Math.max(p.dur, this.t + sn); p.sv = dus ? 0 : 1; p.vx += nx * (dus ? 1.6 : 1.2); p.vz += nz * (dus ? 1.6 : 1.2); this.olay('yalpa', { i: p.i, k: o ? o.i : -1, dus: dus ? 1 : 0, sn: r2(sn), wx: r2(nx), wz: r2(nz) }); }

    /* ---------- yerleşim ---------- */
    yer(p, h) {
      const q = this.dz(p.t)[h ? 'h' : 's'][p.s], d = this.d(p.t), k = this.ta(p.t), b = this.b, bx = b.x * d; let x, z;
      if (h) { x = q[0] + bx * .58 + k.ileri * (p.s > 2 ? 1 : .5); z = q[1] * (this.huy[p.t] === 'kanat' ? 1.16 : this.huy[p.t] === 'kisa' ? .84 : 1) + b.z * .16; const bek = (p.s === 1 || p.s === 2) && (p.ts.rol !== 'sur' || k.yuklen || k.kanat) && bx > 4 && b.z * q[1] > 0 && (this.bekT > this.t && this.bekI === p.i || p.ts.rol === 'bindir' && bx > 10 && !k.kapan && !k.sicra); if (bek) { x = bx + 9; z = Math.sign(q[1]) * (BZ - 4); } }   // bindiren bek
      else if (p.s === 1 || p.s === 2) { x = this.hatX(p.t); z = q[1] * .85 + b.z * .4; }
      else { x = q[0] + bx * .54 + k.hat; z = q[1] * .85 + b.z * .36; x = Math.min(x, bx + (p.s > 4 ? 9 : 2)); }
      // Top kaybından sonra bekler toparlanır. Önde preste ilk iki saniye rakip çıkışa baskı sürer.
      const gecis = kis(1-(this.t-this.degis)/2.4,0,1);
      if (gecis && !h && p.s && this.sonT !== p.t) {
        if (p.s < 4 && !k.bas) {
          x -= gecis * (k.kapan ? 3.4 : 2.1);
          z *= 1 - gecis * .15;
        } else if (k.bas && p.s >= 3) {
          x += (bx-x)*.24*gecis;
          z += (b.z-z)*.27*gecis;
        }
      } else if (gecis && h && k.sicra && p.s > 3) {
        x += gecis * 5.5;
        z *= 1 + .16*gecis;
      }
      /* taktiğin sahadaki duruşu */
      if (k.kapan) { if (h) { if (p.s < 5) x = Math.min(x, p.s < 3 ? -12 : -3); } else { x = Math.min(x, p.s < 3 ? -BX + 13 : p.s < 5 ? -BX + 20 : p.s === 5 ? -BX + 30 : 0); z *= .66; } }
      else if (k.yuklen) { if (h) { if (p.s < 3) x = (b.z || 1)*q[1] > 0 ? Math.max(x, Math.min(bx + 3, BX - 17)) : Math.min(bx - 6, Math.max(x, bx - 14),BX-21); else if (p.s < 5) x += 5; } else if (p.s > 4) x = Math.max(x, 5); }
      else if (k.bas) { if (!h && p.s > 2) x += 6; }
      else if (k.sicra) { if (!h && p.s > 4) x = Math.max(x, -3); else if (h && p.s > 4) x += 4; }
      return [d * kis(x, -BX + 3.5, BX - 5), kis(z, -BZ + 1.5, BZ - 1.5)];
    }
    /* savunma çizgisi: iki stoper aynı hizada; topa baskı varken öne çıkar, yokken geri kaçar */
    hatX(t) { const d = this.d(t), b = this.b, bx = b.x * d, s = this.sahip, bos = s && s.t !== t ? this.yakin(s.x, s.z, t)[1] > 3.4 : 0; const k = this.ta(t); return kis(bx - 13 + k.hat - (bos ? 4 : 0) - Math.max(0, bx) * .28, -BX + 7, k.kapan ? -BX + 13 : k.bas || k.yuklen ? 11 : 2); }
    xg(x, z, t) { const dx = BX - x * this.d(t), u = hyp(dx, z); if (dx < .4) return 0; const a = Math.atan2(KG * 2 * dx, dx * dx + z * z - KG * KG), ac = a < 0 ? a + Math.PI : a; return kis(.75 * Math.exp(-(u - 6) / 8.5) * Math.min(1, ac / .58), 0, .78); }
    yakin(x, z, t, yok) { let e = null, m = 99; for (const p of this.P) { if (p.t !== t || p.out || p === yok) continue; const u = hyp(p.x - x, p.z - z); if (u < m) { m = u; e = p; } } return [e, m]; }
    hat(x, z, X, Z, t, v) {   // pas yolunun kesilme tehlikesi, 0-1
      const dx=X-x,dz=Z-z,L=hyp(dx,dz);
      if(L<.05||v<=0)return 1;
      let r=0;
      for(const p of this.P){
        if(p.t!==t||p.out||(!p.s && v>=50))continue;
        const u=((p.x-x)*dx+(p.z-z)*dz)/(L*L);
        if(u<.04||u>1.10)continue;
        const sure=kis(u,0,1)*L/v, ufuk=Math.min(.38,sure*.65);
        // İlk adım mevcut harekete bağlı. Ters ayakta kalan ve kayan savunmacı geç tepki verir.
        const px=p.x+p.vx*ufuk,pz=p.z+p.vz*ufuk;
        const q=Math.abs((px-x)*dz-(pz-z)*dx)/L;
        const yon=(p.vx*dz-p.vz*dx)*Math.sign((p.x-x)*dz-(p.z-z)*dx)/L;
        const tepki=.235+kis(yon*.013,-.055,.075)+kis(p.dur-this.t,0,.7);
        const m=(q-.69)/(6.4*kis(p.cev,.85,1.15))+tepki-sure;
        r=Math.max(r,1/(1+Math.exp(m/.11)));
      }
      return r;
    }
    sonAdam(t) {
      // Kaleci öne çıktığında da sondan ikinci rakip çizgiyi belirler.
      const d = this.d(1 - t);
      let ilk = -BX, ikinci = -BX;
      for (const p of this.P) if (p.t === t && !p.out) {
        const x = p.x * d;
        if (x >= ilk) { ikinci = ilk; ilk = x; }
        else if (x > ikinci) ikinci = x;
      }
      return Math.max(0, ikinci);
    }
    dusun() {
      const T = this.t; if (!(Math.round(T / DT) % 5)) this.plan(); const s = this.sahip;
      const elle=this.o.kontrol?.adim(this);
      if (s) { if (s.niyet) this.niyetIsle(s); else if (s.cal) this.calIsle(s); else if (!elle && T >= s.dur) this.oyna(s); } if (this.sahip) this.mudahale(this.sahip);
    }
    kosuSec(p, z) {
      const rol = p.ts.rol;
      if (rol === 'bag' || rol === 'dagit' || rol === 'avci') return z < .76 ? 'gel' : 'yay';
      if ((rol === 'baglanti' || rol === 'yaratici') && z < .54) return 'gel';
      if ((rol === 'iceKat' || rol === 'arkaDirek') && z < .55) return 'capraz';
      if (rol === 'firsatci' && z < .48) return 'yay';
      if (rol === 'sprinter' && z < .38) return 'capraz';
      if (z < (rol === 'derin' ? .68 : this.X(p, 'hiz') > .5 ? .55 : .3)) return 'derin';
      return z < .52 ? 'capraz' : z < .8 ? 'yay' : 'gel';
    }
    // İkinci ve üçüncü baskı oyuncusu aynı rakibe koşmak yerine ayrı pas yollarını kapatır.
    presYolu(p, s, kapali) {
      let hedef, iyi = -Infinity;
      const d = this.d(p.t);
      for (const r of this.P) {
        if (r.t !== s.t || !r.s || r.out || r === s || kapali.has(r) || r.dur > this.t) continue;
        const dx = r.x + r.vx * .28 - s.x, dz = r.z + r.vz * .28 - s.z;
        const u = hyp(dx, dz);
        if (u < 3 || u > 21) continue;
        const pay = kis(4.8 / u, .35, .74);
        const x = s.x + dx * pay, z = s.z + dz * pay;
        const deger = -hyp(x - p.x, z - p.z) - .22 * dx * d - .17 * Math.abs(z);
        if (deger > iyi) { iyi = deger; hedef = { r, x, z }; }
      }
      if (!hedef) return false;
      kapali.add(hedef.r);
      this.git(p, hedef.x, hedef.z, .94);
      return true;
    }
    plan() {
      const s = this.sahip, b = this.b, T = this.t, h = s ? s.t : this.pasH ? this.pasH.t : -1; if (this.kur_ && (T > this.kur_.son || h >= 0 && h !== this.kur_.y || this.olu || T > (this.kgB || 9e9))) { this.kur_ = null; this.kgB = 0; this.kgN = T + .8 + this.R() * 1.5; }
      if (h >= 0 && T > (this.bekN || 0)) { this.bekN = T + 2.2; if (this.R() < .5) { this.bekI = h * 7 + (b.z < 0 ? 1 : 2); this.bekT = T + 4; } }
      for (const t of [0, 1]) {
        const E = this.P.filter(p => p.t === t && !p.out), d = this.d(t), k = this.ta(t), hu = t === h; let kap = null;
        if (!s) {   // sahipsiz top: ilk yetişecek olan gider
          const Y = this.yol(); let m = 99; for (const p of E) { if (T < p.dur - .2 || p.ucus) continue; const v = this.hizi(p), v0 = hyp(p.vx, p.vz); if (!p.s && !(Math.abs(b.x) > BX - CX && b.x * d < 0)) continue; for (const q of Y) if (q[1] < (p.s ? 2.3 : 2.7) && hyp(p.x - q[0], p.z - q[2]) <= v * .92 * q[3] - (v - v0) * .32 + .5) { const w = q[3] + (this.pasH === p ? -.5 : 0) + (p.s ? 0 : .1); if (w < m) { m = w; kap = p; p.kx = q[0]; p.kz = q[2]; } break; } }
          if (this.pasH && this.pasH.t !== t && m > .9 && T < this.pasT + .35) kap = null;
          else if (!kap && E.length > 1) { kap = this.yakin(b.x, b.z, t, E.find(p => !p.s))[0]; if (kap) { const q = Y[Y.length - 1]; kap.kx = q[0]; kap.kz = q[2]; } }
          if (this.pasH && this.pasH.t === t && this.pasH !== kap && !this.pasH.out && this.pasX) { const p = this.pasH, q = Y.find(q => hyp(q[0] - p.x, q[2] - p.z) <= this.hizi(p) * q[3] + .6) || Y[Y.length - 1]; this.git(p, q[0], q[2], 1.02); }
          // Kaleciyi yetişemediği ortada, rakibin peşinden ceza alanı dışına çekme.
          if (kap&&!kap.s&&(this.kur||kap.kx*d>-BX+CX-1||Math.abs(kap.kz)>CZ-1||T<kap.dur))kap=null;
          if(kap&&!kap.s&&this.pasH?.t!==t){
            // Çizgi kalecisi uzaktaki ara pasına çıkmadan önce takım
            // arkadaşının kapatma ihtimalini tartar. Pasör kaleci daha erken çıkar.
            const cizgi=kap.ts.rol==='cizgi';
            const uzaklik=(kap.kx+BX*d)*d;
            const rakip=this.yakin(kap.kx,kap.kz,1-t)[1];
            const mesafe=hyp(kap.kx-kap.x,kap.kz-kap.z);
            if(uzaklik>(cizgi?6.4:9.75)&&mesafe>rakip-.75){
              const def=E.find(o=>o.s&&T>=o.dur&&hyp(o.x-kap.kx,o.z-kap.kz)<mesafe+2.2);
              if(def){def.kx=kap.kx;def.kz=kap.kz;kap=def}
              else if(uzaklik>10.4)kap=null;
            }
          }
          if (kap) this.git(kap, kap.kx, kap.kz, 1.04);
        }
        const S = E.filter(p => p.s && p !== kap && p !== s).sort((a, c) => hyp(a.x - b.x, a.z - b.z) - hyp(c.x - b.x, c.z - b.z)); let pr = hu ? 0 : Math.max(0, Math.round(k.pres) - (s ? 0 : 1)); if (s && !s.s) pr = 0; if (k.kapan && pr) pr = 2; if (s && (k.kapan && b.x * d > -2 || k.sicra && b.x * d > 9)) pr = 0;
        const cizgi = this.sonAdam(1 - t), kapali = new Set();
        if (!hu && s && S.length && pr && !k.kapan) {
          // Yakın mesafede baskı ve top kapma becerisi yüksek oyuncu öne çıksın.
          const sec = S.findIndex(p=> p.ts.rol === 'avci' && hyp(p.x-b.x,p.z-b.z) < hyp(S[0].x-b.x,S[0].z-b.z)+1.4);
          if (sec > 0) S.unshift(S.splice(sec,1)[0]);
        }
        if (!hu) for (const p of E) p.adam = null;
        if (k.bas && this.en[t] < 28) pr = Math.min(pr, 2);
        if (k.bas && s && s.s && !hu && T-this.degis < 2.4 && this.en[t] > 35) pr = Math.min(3,pr+1);
        // Kanatta iki koşu koridoru ve ceza yayı gerisinde bir pas seçeneği.
        const kanat = hu && s && s.s && s.x * d > BX - 24 && Math.abs(s.z) > 8.5 && !k.kapan;
        const gelen = kanat ? E.filter(p => p !== s && p.s > 3)
          .sort((a,b) => Math.abs(a.z - s.z) - Math.abs(b.z - s.z)) : [];
        const on = gelen.find(p => p.s >= 5 && p.ts.rol !== 'arkaDirek') || gelen.find(p => p.s >= 5);
        const arka = gelen.find(p => p !== on && p.s >= 5)||gelen.find(p=>p!==on);
        // Bir oyuncu derine koşarken diğeri bağlantıda kalsın. Koridoru
        // savunmacıların yarım saniye sonraki konumlarına göre seç.
        if(hu&&s?.s&&!kanat&&!this.kur_&&s.x*d>-18&&s.x*d<25&&T>(this.kanalT?.[t]||0)){
          const hat=Math.max(cizgi,b.x*d,0);
          let aday=null,puan=-99;
          for(const f of E){
            if(f===s||f.s<4||f.dur>T||f.x*d>hat+.2||f.x*d<s.x*d-3||T<f.verT)continue;
            for(const z of [-12,-6,0,6,12]){
              if(Math.abs(z-f.z)>11)continue;
              const x=d*Math.min(hat+3,BX-7);
              let bos=7;
              for(const r of this.P)if(!r.out&&r.t!==t&&r.s)
                bos=Math.min(bos,hyp(r.x+r.vx*.48-x,r.z+r.vz*.48-z));
              const rol=['derin','sprinter','iceKat'].includes(f.ts.rol);
              const w=bos-.28*Math.abs(z-f.z)-.12*Math.abs(z)-.16*Math.abs(hat-f.x*d-5)
                +this.uyum(s,f)+.72*this.X(f,'hiz')+(rol?1.1:0)+(f.s>=5?1:0);
              if(w>puan){puan=w;aday={f,z};}
            }
          }
          if(aday){
            const {f,z}=aday;
            f.kosTip=Math.abs(f.z-z)>4?'capraz':'derin';f.kosZ=z;f.kosY=z-f.z;
            f.kosT=T+1.93;f.kos=T+2.85;f.kanal=T+1.93;
          }
          (this.kanalT||=[0,0])[t]=T+(aday?2.04:.5);
        }
        // Şut sektiğinde herkes topa koşmasın. Bir kişi ilk topu kovalarken
        // diğer forvet uzak direkte, savunmacı kale tarafında kalır.
        let ikinci=null;
        if(!s&&!this.pasH&&!this.kur&&kap&&T-this.sutT<1.58&&T>=this.sutT&&Math.abs(b.x)>BX-15&&Math.abs(b.z)<CZ){
          const atak=b.x*d>0,yon=b.z+b.vz*.24>=0?1:-1;
          const X=d*(atak?BX-6.8:-BX+3.85),Z=atak?-yon*3.6:kis(-yon*2.45+.12*b.z,-3.3,3.3);
          let en=13;
          for(const r of E){
            if(r===kap||!r.s||r.dur>T||r.ucus||r===this.pasH||atak&&r.s<3)continue;
            const rol=r.ts.rol;
            const maliyet=hyp(X-r.x,Z-r.z)-(atak?(rol==='firsatci'||rol==='arkaDirek'?1.6:0):(rol==='sur'?1.4:0));
            if(maliyet<en){en=maliyet;ikinci=r;}
          }
          if(ikinci&&hyp(kap.kx-X,kap.kz-Z)>2.2)this.git(ikinci,X,Z,atak?1.015:.985);
          else ikinci=null;
        }
        E.forEach(p => {
          if (p===ikinci||p === kap || p === s || (p === this.pasH && !s)) return; if (!p.s) return this.kaleci(p, hu); const q = this.yer(p, hu), uz = hyp(q[0] - p.x, q[1] - p.z);
          if (!hu) {
            const n = S.indexOf(p);
            if (n > 0 && n < pr && s && this.presYolu(p, s, kapali)) return;
            if (n > 0 && n < pr && s) {
              const yan = n === 1 ? 1 : -1;
              return this.git(p, s.x - d * 3.5, kis(s.z + yan * 4, -BZ + 1, BZ - 1), .9);
            }
            if(n===0&&pr>0&&s?.s){
              const w=hyp(s.x-p.x,s.z-p.z),gap=hyp(b.x-s.x,b.z-s.z);
              const yan=Math.sign(s.z)||1;
              if(w<7.6&&w>1.15&&!s.cal&&gap<1.18){
                // Alan savunmacısı iç koridoru kapatır, çizgide top
                // ayağından açılana kadar içeri dalmaz.
                if(p.ts.rol==='sur'&&!k.bas&&!s.niyet&&s.x*(-d)<BX-6&&w<4.9){
                  const dist=kis(1.18+.086*hyp(s.vx,s.vz),1.18,1.89);
                  const hiz=kis(w*.23,.57,.99);
                  return this.git(p,s.x-d*dist+s.vx*.17,s.z+s.vz*.19-yan*kis(Math.abs(s.z)*.053,0,1.15),hiz);
                }
                if(p.ts.rol==='avci'||this.X(p,'pres')>.52){
                  const lead=kis(w/16,.08,.32);
                  return this.git(p,b.x+b.vx*lead-d*.32,b.z+b.vz*lead,1.02);
                }
                // Bek içe kat eden kanadın dışından dolaşmaz.
                if(p.ts.rol==='bindir'&&Math.abs(s.z)>10){
                  return this.git(p,s.x+s.vx*.22-d*.95,s.z+s.vz*.21-yan*.83,.98);
                }
              }
            }
            if(n===pr&&n>0&&s?.s&&Math.abs(s.z)>10&&s.x*(-d)>17&&p.s<4){
              // Stoper ön direğe çöker. Uzak kanadı diğer savunmacıya bırak.
              const hat=kis(7.2+(BX+s.x*d)*.18,7,12);
              return this.git(p,-d*(BX-hat),Math.sign(s.z)*4.25,.99);
            }
            if (n < pr && s) { const kx = -d * BX - s.x, kz = -s.z * .8, u = hyp(kx, kz) || 1, w = hyp(p.x - s.x, p.z - s.z), ta = Math.min(.5, w / 11), ar = n ? 3.2 : w > 5 ? 1.8 : 1.05; return this.git(p, s.x + s.vx * ta + kx / u * ar, s.z + s.vz * ta + kz / u * ar, w > 3.5 ? 1.02 + .05 * this.X(p, 'pres') : .9); }   // basan oyuncu kale ile topun arasına girer
            if (n === pr && s && b.x * d < 6) {
              const ortak = this.uyum(p,S[0]);
              const pay = kis(.18 + (BX + b.x * d) * .003 - ortak*.032, .16, .3);
              const yan = kis(b.z + s.vz * .38, -BZ + 2, BZ - 2);
              return this.git(p, b.x + (-d * BX - b.x) * pay, yan * (1 - pay), .89 + .085*ortak);
            }                 // arkasını kollayan
            /* adam paylaş: bölgesindeki rakibin kale tarafında dur; stoperler çizgiyi bozmaz */
            let a = null, m = 10; for (const o of this.P) { if (o.t === t || o.out || !o.s || o === s) continue; const w = hyp(o.x - q[0], o.z - q[1]) - (o.x * -d > 18 ? 3 : 0); if (w < m && !E.some(y => y !== p && y.adam === o && y.s < p.s)) { m = w; a = o; } } p.adam = a;
            if (a) { const yk = a.x * -d > 17, w = p.s < 4 ? (yk ? .75 : .3) : .22; if (p.s > 2 || yk || a.x * -d > -q[0] * d + 1) q[0] += (a.x - d * 1.2 - q[0]) * w; q[1] += (a.z * .92 - q[1]) * (p.s < 4 ? .42 : .2); }
            const u = hyp(q[0] - p.x, q[1] - p.z); return this.git(p, q[0], q[1], u > 6 ? .98 : u > 2.5 ? .76 : .55);
          }
          p.adam = null; const yk = S.indexOf(p); if (s && s.s && yk < 3 && p.s < 5 && !(this.bekT > T && this.bekI === p.i)) {   // topa en yakınlar üçgen kurar: biri önde çaprazda, biri yanda, biri arkada güvence
            const on = (p.x - s.x) * d > 1, ya = Math.sign(p.z - s.z) || 1, ac = on ? .75 : 2.25, L_ = on ? 10.5 : 9, w = (yk ? .36 : .54) + .14*this.uyum(p,s); q[0] += (s.x + d * Math.cos(ac) * L_ - q[0]) * w; q[1] += (kis(s.z + ya * Math.sin(ac) * L_, -BZ + 2, BZ - 2) - q[1]) * w; }
          const yildiz = p.tz === 'bitir' || p.tz === 'hiz';
          if(s?.s&&!this.kur_&&!kanat&&p.s>=4&&T>=p.kosT&&!(T<p.verT)){
            const hat=Math.max(cizgi-.65,b.x*d-.55);
            if(p.ts.rol==='baglanti'&&s.x*d>0&&s.x*d<20&&p.x*d>s.x*d+8){
              return this.git(p,Math.min(s.x*d+6,hat)*d,kis(s.z*.54+Math.sign(p.z||1)*3,-9,9),.81);
            }
            if(p.ts.rol==='firsatci'&&s.x*d>16&&Math.abs(s.z)>4){
              return this.git(p,d*Math.min(hat,32),-Math.sign(s.z)*2.6,.88);
            }
          }
          /* topsuz hücum: forvetler savunma arkasına koşar, ötekiler pas açısı arar */
          { const r = this.kur_ && this.kur_.y === t && this.kur_.run[p.i]; if (r) { const gc = this.kur_.gec && this.kur_.gec[p.i] && this.kur_.a < 1, X = gc ? r[0] - d * 9 : r[0], sn = Math.max(cizgi - .5 + (this.X(p, 'ofsayt') && Math.floor(T / 3) % 3 ? 2.6 : 0), b.x * d - .4); return this.git(p, X * d > sn && !this.pasH ? d * sn : X, r[1], gc ? .7 : 1.05); } }
          if (T < p.verT) return this.git(p, p.verX, p.verZ, 1.05);   // verkaç koşusu
          if (s && s.s && !kanat && (p.ts.rol === 'bag' || p.ts.rol === 'dagit') && p.s > 2) {
            const derin = p.ts.rol === 'dagit';
            const yan = Math.sign(p.z - s.z) || (p.s === 3 ? 1 : -1);
            const x = kis(s.x*d - (derin ? 10 : 3), -BX+9, derin ? 10 : 21);
            const z = kis(s.z*.45 + yan*(derin ? 5 : 7),-16,16);
            if (this.yakin(x*d,z,1-t)[1]>2.2) return this.git(p,d*x,z,.85);
          }
          if (s?.s&&p.i===this.bekI&&T<this.bekT&&p.s<=2&&!k.kapan&&s.x*d>-10&&Math.abs(s.z)>6){
            const ileri=Math.min(Math.max(cizgi-.8,s.x*d-1),s.x*d+10,BX-8);
            return this.git(p,d*ileri,Math.sign(s.z)*(BZ-4),.99);
          }
          if (kanat && p.s > 3) {
            const taraf = Math.sign(s.z);
            const derinlik = p === on ? 6.3 : p === arka ? 8.1 : 12.6;
            const yanal = p === on ? 3.2 : p === arka ? -4.1 : arka ? .5 : -2;
            const hat = Math.max(cizgi - .55, b.x * d - .9);
            const kosu=s.niyet?.q?.tur==='orta'&&s.niyet.q.p===p;
            return this.git(p,d*Math.min(hat+(kosu?1.25:0),BX-derinlik),taraf*yanal,p===on||p===arka?1.03:.91);
          }
          if (p.s > 3 && T > p.kos && s && T > this.al) { if (this.R() < (yildiz ? .5 : .32) + (this.huy[t] === 'ara' ? .16 : 0) + this.X(p, 'hiz') * .3 + this.X(p, 'ofsayt') * .3) { const z = this.R(); p.kos = T + 2.4 + this.R() * 1.6 - this.X(p, 'hiz') * .9; p.kosTip = this.kosuSec(p, z); p.kosZ = kis(p.kosTip === 'capraz' ? -p.z * .7 - this.n() * 5 : p.z * .55 + this.n() * 7, -13, 13); p.kosY = Math.sign(p.z || this.n()) * (5 + this.R() * 4); p.kosT = T + (p.kosTip === 'gel' ? 2.2 : 1.8); } else { p.kos = T + .6; } }
          if (p.s > 3 && T < p.kosT && s) {   // düz, çapraz, çizgi boyunca kavisli ya da önce topa gelip sonra arkaya dönen koşu
            const kl = p.kosT - T; if (p.kosTip === 'yay' && kl > .85) return this.git(p, d * kis(Math.max(cizgi - .7, p.x * d + 1), -8, BX - 6), kis(p.z + p.kosY, -BZ + 2, BZ - 2), .93);
            if (p.kosTip === 'gel' && kl > 1.15) return this.git(p, p.x + (s.x - p.x) * .45, p.z + (s.z - p.z) * .45, .86); }
          if (p.s > 3 && T < p.kosT && s) {
            const sinir = Math.max(cizgi, b.x * d, 0);
            const kosu = Math.max(cizgi + 7, p.x * d + 4);
            // Önce kör tarafa açıl, pas çıkınca kaleye yönel.
            const baslangic=yumu((p.kosT-T-.37)/1.14);
            const genis=p.ts.rol==='sprinter'?3.45:p.ts.rol==='derin'?1.85:0;
            const kavis=genis*Math.sin(Math.PI*baslangic)*Math.sign(p.z||p.kosZ||1);
            const bekle = s.niyet?.q?.p!==p && !this.X(p, 'ofsayt') && (p.kosT-T>.55||T<p.kanal);
            const hedef = bekle ? Math.min(kosu, sinir - .45) : kosu;
            const z = p.ts.rol === 'arkaDirek' && Math.abs(s.z) > 8 ? -Math.sign(s.z) * 4 : p.kosZ;
            return this.git(p, d*kis(hedef,-5,BX-5.5),kis(z+kavis,-BZ+2,BZ-2),1.03);
          }
          if (p.s > 3) q[0] = d * Math.min(q[0] * d, Math.max(cizgi - .6, b.x * d - 1));   // ofsaytta bekleme
          if (p.yerT > T && p.yerH === h && hyp(q[0] - p.yerQ[0], q[1] - p.yerQ[1]) < 5.5) { const u = hyp(p.yerS[0] - p.x, p.yerS[1] - p.z); return this.git(p, p.yerS[0], p.yerS[1], u > 7 ? .92 : u > 3 ? .68 : .42); }
          let iyi = null, m = -9; for (let i = 0; i < 5; i++) { const X = q[0] + (i ? this.n() * 7 : 0), Z = kis(q[1] + (i ? this.n() * 8 : 0), -BZ + 1.5, BZ - 1.5), o = this.yakin(X, Z, 1 - t)[1], w = Math.min(o, 6) * .2 - hyp(X - q[0], Z - q[1]) * .05 - (s ? this.hat(s.x, s.z, X, Z, 1 - t, 15) * .6 : 0) - hyp(X - p.x, Z - p.z) * .025 - (p.s > 3 && X * d > cizgi ? .5 : 0); if (w > m) { m = w; iyi = [X, Z]; } }
          p.yerS = iyi; p.yerQ = q.slice(); p.yerH = h; p.yerT = T + .9 + this.R() * .7; const u = hyp(iyi[0] - p.x, iyi[1] - p.z); this.git(p, iyi[0], iyi[1], u > 7 ? .92 : u > 3 ? .68 : .42);
        });
      }
    }
    /* ---------- kaleci ----------
       Yer: topla kalenin ortası arasındaki çizgide küçük adımlarla durur; vuruş gelirken ayakları yere basar.
       Kurtarış: topun el hizasından geçeceği yer ve an hesaplanır, tepki süresinden sonra yetişebildiği kadar gider. Eli değen top mutlaka etkilenir, ellerin içinden geçmez. */
    kaleci(p, hu) {
      const d = this.d(p.t), b = this.b, T = this.t, gx = -d * BX, u = hyp(b.x - gx, b.z), s = this.sahip; if (p.ucus) return;
      if (this.kur && this.kur.gk === p) { const q = p.ucP; p.yaT = T + .1; p.ya = Math.atan2(b.z - p.z, b.x - p.x); return this.git(p, p.x, q && !q.dur ? q.gz + q.yn * q.ad : p.z + kis(this.kur.Z - p.z, -.6, .6), .8); }
      if (s && s.t !== p.t && s.x * -d > BX - 15 && Math.abs(s.z) < 11) {
        let bos = 1; for (const q of this.P) if (q.t === p.t && q.s && !q.out && (q.x - s.x) * -d > -.3 && hyp(q.x - s.x, q.z - s.z) < 9 && Math.abs(q.z - s.z * .7) < 3.4) bos = 0;
        if (bos) {   // karşı karşıya: üstüne çıkıp açıyı kapatır, top ayaktan açılırsa kapanır
          const ub = hyp(b.x - p.x, b.z - p.z);
          if (ub < 2.1 && b.y < .5 && !s.cal && !s.niyet && T > (p.kapT || 0) && hyp(b.x - s.x, b.z - s.z) > .5) { p.kapT = T + 1.6; if (this.R() < .34 + kis((p.r - 62) / 32, 0, 1.1) * .26 + .12 * this.X(p, 'refleks')) return this.kapan(p, s); }
          if (s.niyet && s.niyet.tip === 'sut') return this.git(p, p.x, p.z, .15);
          const cik = kis((p.ts.rol === 'cizgi' ? .32 : .39) + .05*this.X(p,'refleks') + (ub<4?.07:0) - Math.abs(s.z)*.008,.27,.51);
          const ileri=kis((s.x-gx)*d*cik,.52,5.8);
          const yan=kis((s.z+s.vz*.18)*cik,-KG+.36,KG-.36);
          return this.git(p,gx+d*ileri,yan,ub<3?.78:.94);
        }
      }
      if (this.koz[p.t] && !p.elde && (this.sahip ? this.sahip.t === p.t : this.sonT === p.t) && !(this.sahip === p)) return this.git(p, d * kis(b.x * d + 4, 4, 31), b.z > 0 ? -3 : 3, 1.05);   // son koz: takım toptayken forvet gibi çıkar
      if (this.gkCik === p.t) return this.git(p, d * 30, 1, 1.1);
      if (!s && b.y + b.vy * .25 > 1.5 && u < 27 && b.x * -d > 6) {   // orta geliyor: yetişeceği yüksek topa çıkar
        for (const q of this.yol()) { if (q[1] < 1.6 || q[1] > 2.8 || q[0] * -d < BX - 6.4 || Math.abs(q[0]) > BX - .4 || Math.abs(q[2]) > 5) continue; const uz = hyp(q[0] - p.x, q[2] - p.z); if (uz < 4.6 && uz / 5.6 + .1 < q[3]) { p.ortaT = T + .3; return this.git(p, q[0] - d * .25, q[2], 1.05); } }
      }
      const hazir=s&&s.t!==p.t&&s.niyet?.tip==='sut';   // vuruş geliyor: yerinde hazır
      // İki direğe olan açıların ortası, dar açıda yakın direği korur.
      const dx = Math.max(.1, (b.x - gx) * d);
      const sol = Math.max(.01, hyp(dx, b.z + KG)), sag = Math.max(.01, hyp(dx, b.z - KG));
      const merkez = KG * (sol - sag) / (sol + sag);
      const pasor=p.ts.rol==='baslat';
      const cik = hu ? kis(u*(pasor?.139:.097),1.6,pasor?7.6:5.3) :
        kis((u-9)*(pasor?.178:.143)+.95,.9,pasor?6.65:5.6);
      const pay = Math.min(.7, cik / Math.max(.1, hyp(dx, b.z - merkez)));
      const X = gx + d * Math.max(.38, dx * pay), Z = kis(merkez + (b.z - merkez) * pay, -KG + .35, KG - .35); if (u < 24 && hyp(X - p.x, Z - p.z) < .16) return this.git(p, p.x, p.z, .2);
      if(hazir)return this.git(p,p.x,p.z+kis(Z-p.z,-.34,.34),.31);
      const yanal=Math.abs(Z-p.z);
      this.git(p,X,Z,u<26?kis(.43+yanal*.14,.47,.81):.45);
    }
    kapan(p, s) {   // forvetin ayağına yatar
      const T = this.t, b = this.b, d = this.d(p.t), yn = Math.sign(b.z - p.z) || 1, tut = this.R() < .6; this.birak(s, .7); s.dur = T + .55; s.sv = 1; b.vx *= .25; b.vz *= .25; b.vy = 0; const X = b.x + b.vx * .2, Z = b.z + b.vz * .2;
      this.kur = { t: T + .2, ok: true, gk: p, tut, yn, Y: .22, Z, isa: 1, tur: 'kapan' }; p.ucP = { t: T, tk: T + .2, dz: Z - p.z - yn * .75, dx: X - p.x - d * .35, z: Z - p.z, y: .24, h: .3, ok: true, tut, oz: 0, gz: p.z, yn, ad: 0, tur: 'kapan' }; this.sutT = -9;
    }

    /* ---------- topla oynayan ---------- */
    birak(s, kc) { this.sahip = null; this.sonT = s.t; this.sonP = s; s.kc = this.t + (kc || .4); s.elde = 0; s.niyet = null; s.cal = null; s.kilit = 0; s.uzT = 0; this.b.fr = 0; this._yt = -1; }
    sahiplen(p) { this.kendi = null; if (p.t !== this.sonT) this.degis = this.t; if (this.pasH && this.pasH.t !== p.t && p.s) this.olay('kes', { i: p.i }); this.sahip = p; this.sonT = p.t; this.sonP = p; this.pasH = null; this.al = this.t + .2 + this.R() * .14; p.yonT = 0; p.elde = 0; p.niyet = null; p.cal = null; p.dokT = this.t + .22; this.b.eg = this.b.ust = this.b.fr = this.b.don = this.b.kn = 0; p.uzT = 0; this.gkCik = null; this._yt = -1; }
    /* ayakla itme: top tau saniye sonra yine ayağının önünde olsun */
    dokun(s, tau, ses) {
      const b = this.b, R = this.R, v = hyp(s.vx, s.vz), hs = this.hizi(s) * s.hk, sp = kis(v + 5 * tau, 0, hs), or = (v + sp) / 2, ex = s.ex, ez = s.ez, ha = (1.25 - kis((s.r - 55) / 42, 0, 1)) * (s.tz === 'calim' ? .6 : 1), on = .55 + or * .035 - Math.min(.12, this.X(s, 'calim') * .09), a = Math.atan2(ez, ex) + this.n() * .11 * ha;
      // Sert dönüşte gövde hızını koru. Top tek dokunuşla oyuncunun arkasına geçmesin.
      const yon=v>.5?(s.vx*ex+s.vz*ez)/v:1;
      const pay=ses?kis(.51+.39*(1-yon),.5,.92):.35;
      const kenar=ses?(s.icAyak=-(s.icAyak||1))*(.055+.062*(1-kis(v/8,0,1))):0;
      const fx = s.x + (s.vx*pay+ex*or*(1-pay))*tau + Math.cos(a)*on-ez*kenar-b.x, fz = s.z + (s.vz*pay+ez*or*(1-pay))*tau + Math.sin(a)*on+ex*kenar-b.z, u = hyp(fx, fz); b.fr = tau > .33 ? 2 + (tau - .33) * 8 : 0; let w = (u + .5 * (1.15 + .11 * u / tau + b.fr) * tau * tau) / tau; w *= 1 + this.n() * .08 * ha;
      if (ses && tau > .38 && R() < .05 * ha * (v > 5.5 ? 1.5 : 1)) { w *= 1.16 + R() * .16; tau += .14; }   // top ayaktan fazla açıldı
      if (u > .02) { b.vx = fx / u * w; b.vz = fz / u * w; } b.vy = 0; b.eg = b.ust = 0; s.dokT = this.t + tau; this._yt = -1; if (ses && v > 1.6) this.olay('dok', { i: s.i, b: this.yerB() });
    }
    surTop(s) {   // top yürütme: temaslar arasında top gerçekten yuvarlanır
      const b = this.b, T = this.t; if (s.elde) { const c = Math.cos(s.a), q = Math.sin(s.a), u = s.ucus, tb = s.tb, gec = tb ? T - tb.t : 9; let X = c * .36, Y = 1.18, Z = q * .36;
        if (tb && gec < 3) {   // değdiği yerden ışınlanmadan göğsüne çeker; yerdeyken kucağında kalır, kalkarken yükselir
          if (u) { const w = yumu(gec / .42), kalk = yumu((T - u.kalk) / .6), yz = tb.z + (tb.yn * .5 - tb.z) * w, yx = tb.x + (c * .3 - tb.x) * w, yy = u.tur === 'yukari' ? Math.max(1.18, tb.y - 4.9 * gec * gec) : Math.max(.3, tb.y - 4.9 * gec * gec); X = yx + (X - yx) * kalk; Y = yy + (Y - yy) * kalk; Z = yz + (Z - yz) * kalk; }
          else { const w = yumu(gec / .38); X = tb.x + (X - tb.x) * w; Y = tb.y + (Y - tb.y) * w; Z = tb.z + (Z - tb.z) * w; }
          b.x = s.x + X; b.y = Y; b.z = s.z + Z;
        } else { b.x += (s.x + X - b.x) * .22; b.y += (Y - b.y) * .13; b.z += (s.z + Z - b.z) * .22; }
        b.vx = b.vy = b.vz = 0; return; }
      if (s.cal) return; this.topAdim(); if (this.sahip !== s) return; const u = hyp(b.x - s.x, b.z - s.z); if (u > (T < (s.uzT || 0) ? 5 : 2.7)) return this.birak(s, .05);
      if (T >= s.dokT && u < 1.14 && b.y < .55 && !s.niyet) { const v = hyp(s.vx, s.vz), don = v > 1 ? (s.vx * s.ex + s.vz * s.ez) / v : 1, bask = this.yakin(s.x, s.z, 1 - s.t)[1]; const baskida=bask<2.9||don<.78;
        const ritim=baskida?.28:v>6?.49:v>4?.4:.34;
        this.dokun(s,ritim-.027*kis(this.X(s,'calim'),0,1)+.018*this.yipranma(s),1); }
    }
    oyna(s) {
      const T = this.t, d = this.d(s.t), k = this.ta(s.t), R = this.R, b = this.b, [rk, ru] = this.yakin(s.x, s.z, 1 - s.t);
      if (!s.s) return this.gkOyna(s);
      const oy = this.oyala(s.t) && s.x * d > 0, cizgi = this.sonAdam(1 - s.t);
      if (!oy && (this.dalisDene(s, rk, ru) || this.uzakDene(s, ru))) return;
      if (!this.kur_ && !oy && T > (this.kgN || 0) && s.x * d > -8 && s.x * d < 19 && !this.koz[1 - s.t] && T >= this.al) { this.kgN = T + .5 + R(); if (R() < KUR_SIK) this.kurguSec(s); }
      if (this.kur_ && this.kur_.y === s.t && this.kurguOyna(s)) return;
      if (T >= (s.yonT || 0)) {   // sürüş yönü: kaleye doğru, önündeki rakipten kaçarak
        s.yonT = T + .2; let iyi = null, m = -99; const hx = oy ? d * (BX - 3) : d * BX, hz = oy ? (Math.sign(s.z) || 1) * (BZ - 2.5) : s.x * d > 12 ? 0 : s.z * .75, ga = Math.atan2(hz - s.z, hx - s.x); if (oy && !this.oyD) { this.oyD = 1; this.olay('oyala', { i: s.i, oz: 1 }); }
        for (let i = -5; i <= 5; i++) { const a = ga + i * .34, X = s.x + Math.cos(a) * 5, Z = s.z + Math.sin(a) * 5; if (Math.abs(Z) > BZ - .9 || Math.abs(X) > BX - .9) continue; let o = 9; for (const p of this.P) if (p.t !== s.t && !p.out && T >= p.dur) o = Math.min(o, hyp(p.x + p.vx * .3 - X, p.z + p.vz * .3 - Z), hyp(p.x + p.vx * .15 - (s.x + X) / 2, p.z + p.vz * .15 - (s.z + Z) / 2) + .4); const w = Math.min(o, 5) * .46 - Math.abs(i) * .15 - Math.abs(aci(a - Math.atan2(s.ez, s.ex))) * .16 + R() * .1; if (w > m) { m = w; iyi = [Math.cos(a), Math.sin(a), o]; } }
        if (iyi) { s.ex = iyi[0]; s.ez = iyi[1]; s.bos = iyi[2]; } else { s.ex = d; s.ez = -Math.sign(s.z) * .4; s.bos = 1; }
      }
      const acik = s.bos > 3.4, on = hyp(b.vx, b.vz) < 1.5 && hyp(b.x - s.x, b.z - s.z) > 1.05 ? .3 : T<s.hizT?5.4:acik?4.9:ru>2.6?3.65:2.5;   // duran topu geçtiyse geri dönüp alır, yoksa önünde bekleyip kalıyordu
      this.git(s, b.x + s.ex * on, b.z + s.ez * on, T < s.hizT ? 1.08 : acik ? .985 : ru < 2.4 ? .79 : .9); if (T < this.al || T < (s.dusT || 0) || b.y > .7) return; s.dusT = T + .14 + R() * .1;
      const u = hyp(d * BX - s.x, s.z), x = this.xg(s.x, s.z, s.t), bk = this.hat(s.x, s.z, d * BX, s.z * .1, 1 - s.t, 60);
      /* net pozisyon: önünde kaleciden başka kimse yok, seçim ekrana gelir */
      if (u < 19 && u > 8 && Math.abs(s.z) < 11 && this.net[s.t] < 2 && (this.o.insan[s.t] || (this.o.insan[1 - s.t] && R() < .3)) && this.uz < 8) { let bos = true; for (const p of this.P) if (p.t !== s.t && p.s && !p.out && (p.x - s.x) * d > -.6 && Math.abs(p.z - s.z * (1 - kis((p.x - s.x) * d / (BX - s.x * d), 0, 1))) < 2.8) bos = false; if (bos && ru > 1.3) { this.net[s.t]++; this.dokun(s, .3); this.karar = { tip: 'karsi', kim: s.i, y: s.t }; this.dur = 'karar'; return; } }
      let sut = u < 31 ? (x * 3.3 + .42 - Math.max(0, u - 15.5) * UZAK + (u > 18 && bk < .6 && R() < .26 ? .34 : 0) + (u > 19 ? (s.tz === 'fuze' ? .2 : -.04) + .07 * this.X(s, 'fuze') : 0) + (this.huy[s.t] === 'uzak' && u > 16 && bk < .7 ? .13 : 0) + (u < 13 ? .2 * this.X(s, 'firsat') : 0)) * k.sut * (1 - bk * .42) + (this.ta(1 - s.t).kapan ? -.12 : .14) + (u < 11 ? .3 : 0) + (s.tz === 'bitir' ? .08 : 0) + .3 : -1; if (ru < 1.5) sut += .05; if ((this.uz || this.oyn > this.sure * .92) && u < 27 && !oy) sut += .35; if (oy) sut -= .5; { const k_ = this.P[(1 - s.t) * 7]; if (this.koz[1 - s.t] && (BX - k_.x * d) > 13 && u < 46 && ru > 1) sut = 1.7; }   // kaleci ileride: boş kaleye uzaktan
      const pas = this.pasBak(s), sur = .5 + Math.min(s.bos, 5) * .055 - (ru < 1.8 ? .2 : 0) - (s.x * d > BX - 7 ? .3 : 0) + (s.tz === 'calim' || s.tz === 'hiz' ? .08 : 0) + (oy ? .3 : 0) + (T < (s.soloT || 0) ? .3 : 0) + this.X(s, 'calim') * .18;
      if (pas && s.ts.rol === 'baglanti' && u > 19 && (pas.uz || pas.tur === 'ara')) pas.w += .05;
      if (pas && s.ts.rol === 'yaratici' && pas.tur === 'ara') pas.w += .05;
      if (!oy && u < 20 && Math.abs(s.z) < 9 && ru > 1.85 && bk < .58) sut += .14;
      if (u > 22 && bk > .7 && pas && pas.w > .55) sut -= .19;
      if (pas?.tur==='orta'&&Math.abs(s.z)>10&&u>13) sut-=.26;
      if (pas?.tur === 'kesme' && Math.abs(s.z) > 9) sut -= .32;
      if (s.ts.rol === 'iceKat' && u < 22 && Math.abs(b.z) > 3) sut += .08;
      if (s.hu === 'bencil') sut += .07; if (sut > .3 && sut + R() * .15 > Math.max(pas ? pas.w : 0, sur)) { const hazirlik = u < 13 ? .28 - .06 * Math.min(1, this.X(s, 'firsat') + this.X(s, 'bitir')) : .3;
        this.dokun(s, hazirlik); s.niyet = { tip: 'sut', t: T + hazirlik }; s.ya = Math.atan2(-s.z * .8, d * BX - s.x); s.yaT = T + .75; return; }
      /* çalım: önü kapalıysa, adamla burun buruna */
      if (rk && rk.s && ru > 1.28 && ru < 3.42 && T > s.calT && T >= rk.dur && !oy) { const c = ((rk.x - s.x) * s.ex + (rk.z - s.z) * s.ez) / ru, ger = ((rk.x - s.x) * d) / ru; if ((c > .35 || ger > .5) && R() < .24 + (this.huy[s.t] === 'calim' ? .13 : 0) + (T < (s.soloT || 0) ? .35 : 0) + this.X(s, 'calim') * .4 + (s.tz === 'calim' ? .28 : 0) + Math.max(0, s.r - 76) * .012 + (s.s > 3 ? .1 : 0)) return this.calBasla(s, rk); }
      if (pas && pas.w + R() * .12 > sur && T - this.al > .1) { const w = (pas.tur === 'orta' || pas.uz ? .26 : pas.tek ? .08 : .18 - .035 * Math.min(1, this.X(s, 'ilk'))) + .035*this.yipranma(s) - .036*this.uyum(s,pas.p); this.dokun(s, Math.max(.14, w)); s.niyet = { tip: 'pas', t: T + w, q: pas }; s.ya = Math.atan2(pas.Z - s.z, pas.X - s.x); s.yaT = T + w + .3; }
    }
    niyetIsle(s) {   // ayak geri çekilirken top yanına yuvarlanır; temas anında vurulur
      const n = s.niyet, T = this.t, b = this.b, u = hyp(b.x - s.x, b.z - s.z); // Top hareketliyken vuruşa kadar yavaşlayıp topun gerisinde kalma.
      const kalan=kis(n.t-T,0,.31),hareket=hyp(b.vx,b.vz)>2.4;
      const ilerle=hareket?Math.max(.13,kalan+.14):0;
      this.git(s,b.x+b.vx*ilerle-Math.cos(s.ya||0)*.35,b.z+b.vz*ilerle-Math.sin(s.ya||0)*.35,hareket?.98:.62);
      if (T < n.t) return; if (u > 1.15 || b.y > .9) { if (T > n.t + .3) { s.niyet = null; s.dokT = T; } return; }
      s.niyet = null; if (n.tip === 'sut') return this.sutCek(s,n.nisan); const q = n.q.sb ? n.q : this.pasHedef(s, n.q.p, n.q.tur) || n.q; q.tur = n.q.tur; q.ha = n.q.ha; q.uz = n.q.uz; if (q.sb) q.u = hyp(q.X - b.x, q.Z - b.z); this.pasVer(s, q);
    }
    /* ---------- çalım ---------- */
    /* Her hareketin kendi süresi ve top yolu var. yol: [0-1 an, ileri, yana (çıkış tarafı artı), yükseklik] gövdeye göre; hz: [an, ileri hız, yana hız]; vur: ayağın topa değdiği an */
    calBasla(s, rk, tercih) {
      const T = this.t, R = this.R, d = this.d(s.t), usta = s.tz === 'calim' || s.r > 86, sans = kis(.51 + (s.r - rk.r) * .014 + (s.tz === 'calim' ? .16 : 0) - (rk.tz === 'duvar' ? .08 : 0) + this.X(s, 'calim') * .11 - this.X(rk, 'duvar') * .08, .15, .88), surpriz = s.tz !== 'calim' && this.X(s, 'calim') <= 0 && R() < .06, ok = R() < sans + (surpriz ? .18 : 0);
      const ax = rk.x - s.x, az = rk.z - s.z, u = hyp(ax, az) || 1, kanat = Math.abs(s.z) > 9, L = ['feyk', 'makas', 'icecek', 'kacgoc', 'rulet', 'bacak', 'sutfeyki', 'durkalk', 'kroket']; if (s.r > 76) L.push('elastik', 'arkadan', 'sombrero'); L.push('tabanla'); if (usta || s.r > 80) { if (u > 1.3 && ok) L.push('topuk'); } if (kanat) L.push('icecek');
      const mesafe=BX-s.x*d,teknik=this.X(s,'calim')>.32||s.tz==='calim';
      const duvar=rk.ts.rol==='sur'||this.X(rk,'duvar')>.45;
      const karsi=(rk.vx*ax+rk.vz*az)/u;
      L.push('omuzfeyk','icdis','vdonus');
      if(usta||teknik)L.push('ciftmakas','terselastik');
      if(karsi<-.7||rk.ts.rol==='avci')L.push('sekme');
      if(kanat||mesafe<11)L.push('stopdon');
      const eski=s.sonCal||(s.sonCal=[]),yeni=L.filter(c=>!eski.includes(c));
      const H_=yeni.length?yeni:L;
      let tur=H_[Math.floor(R()*H_.length)]; if (surpriz) tur = ['rulet', 'sombrero', 'elastik', 'sutfeyki', 'arkadan', 'kroket'][Math.floor(R() * 6)]; // Hızlı koşuda kısa bilek hareketi, dar alanda gövde çalımı.
      const hizli=hyp(s.vx,s.vz)>4.6;
      const rol=s.ts.rol;
      // Savunmacı geriliyorsa omuzla yön göster. Hızla basıyorsa ilk
      // teması yanından geçir. Son hareketi hem oyuncu hem takım hatırlar.
      if(!surpriz){
        const secenek=H_.map(ad=>{
          const uygun=hizli?['omuzfeyk','kacgoc','sekme','icdis','makas']:u<1.95?['rulet','tabanla','arkadan','vdonus','kroket']:
             kanat?['icecek','ciftmakas','durkalk','stopdon','makas']:['sutfeyki','feyk','bacak','terselastik'];
          let w=uygun.includes(ad)?2.2:.75;
          if(['sprinter','derin','bindir'].includes(rol)&&['omuzfeyk','kacgoc','sekme','makas'].includes(ad))w*=2.1;
          if((teknik||rol==='iceKat')&&['icdis','terselastik','ciftmakas','elastik','kroket'].includes(ad))w*=2;
          if(['yaratici','bag','baglanti'].includes(rol)&&['rulet','vdonus','tabanla','stopdon'].includes(ad))w*=2;
          if(duvar&&['feyk','durkalk','ciftmakas'].includes(ad))w*=1.55;
          if(karsi< -2.1&&['sekme','vdonus','kroket'].includes(ad))w*=2.5;
          if(mesafe<17&&ad==='sutfeyki')w*=2.8;
          if(CAL[ad].uz&&mesafe<5)w*=.07;
          if(this.gecmis.cal?.includes(ad))w*=.23;
          return [ad,w];
        });
        let zar=R()*secenek.reduce((a,v)=>a+v[1],0);
        for(const [ad,w] of secenek)if((zar-=w)<=0){tur=ad;break}
      }
      // Elle kontrolde yön çalım ailesini seçer. Aynı başarı hesabı ve bekleme süresi geçerli.
      if(tercih){
        const aile=tercih==='geri'?['vdonus','tabanla','stopdon','arkadan']:
          tercih==='yan'?['kroket','icdis','terselastik','rulet']:
          tercih==='hiz'?['kacgoc','sekme','omuzfeyk']:
          ['ciftmakas','makas','elastik','feyk'];
        const uygun=aile.filter(t=>L.includes(t)&&!eski.includes(t)&&(!CAL[t].uz||mesafe>5));
        if(uygun.length&&!uygun.includes(tur))tur=uygun[Math.floor(R()*uygun.length)];
      }
      if (this.o.cz) tur = this.o.cz;
      animsa(this.gecmis.cal||=[],tur,5);eski.push(tur); if (eski.length > 3) eski.shift(); const C = CAL[tur];
      let yan = Math.abs(s.z) > BZ - 5 || tur === 'icecek' ? Math.sign(ax * -s.z) || 1 : R() < .5 ? 1 : -1;
      const bosluk=taraf=>{
        const x=s.x+2.5*ax/u-taraf*az/u*2,z=s.z+2.5*az/u+taraf*ax/u*2;
        return Math.min(this.yakin(x,z,1-s.t,rk)[1],5,BZ-Math.abs(z),BX-Math.abs(x))+.24*d*(x-s.x);
      };
      const fark=bosluk(1)-bosluk(-1);
      if(Math.abs(fark)>.55)yan=Math.sign(fark);
      if(s.yanSec){yan=s.yanSec;s.yanSec=0;}
      const oz = ok && s.x * d > -14 && (this.calS < 6 && (T - (this.calZ || -99) > 7) && (C.goz || R() < .5) || surpriz); if (oz) { this.calS++; this.calZ = T; }
      const TT = C.T * (tur === 'makas' && usta && !hizli ? 1.32 : hizli?.93:1), z = R(), sv = !ok ? '' : oz ? (z < .4 ? 'dus' : z < .7 ? 'kay' : 'sende') : z < .5 ? 'ters' : z < .85 ? 'sende' : 'kay';
      s.calT = T + TT + (usta?1.01:1.44); s.cal = { t0: T, T: TT, t: T + TT, ok, rk, yan, ux: ax / u, uz: az / u, tur, C, sv, b0: [this.b.x - s.x, this.b.z - s.z], v0: hyp(s.vx, s.vz) }; this.b.fr = 0; s.ya = Math.atan2(az, ax); s.yaT = T + TT * .9;
      this.olay('cal', { i: s.i, k: rk.i, tur, ok: ok ? 1 : 0, oz: oz ? 1 : 0, yan, ts: ok ? this.altn(s, 'calim') : 0, yav: oz ? r2(Math.min(TT * 2.1, 1.4)) : 0, T: r2(TT), sv, cift: TT > C.T ? 1 : 0, surpriz: surpriz ? 1 : 0, ac: Math.round(s.ya * 57.3) }); rk.cd = T + TT + .3;
    }
    calIsle(s) {
      const c = s.cal, T = this.t, b = this.b, rk = c.rk, q = kis((T - c.t0) / c.T, 0, 1), nx = -c.uz * c.yan, nz = c.ux * c.yan, ara = (Y, n) => { let i = 0; while (i < Y.length - 2 && q > Y[i + 1][0]) i++; const A = Y[i], B = Y[i + 1], k = kis((q - A[0]) / (B[0] - A[0] || 1), 0, 1), y = k * k * (3 - 2 * k); return A[n] + (B[n] - A[n]) * y; };
      /* gövde: belirlenen hızlara yumuşakça oturur */
      const gi = 1 - Math.exp(-DT * (10.3+1.7*kis(this.X(s,'calim'),0,1)-this.yipranma(s))), ara_ = (rk.x - s.x) * c.ux + (rk.z - s.z) * c.uz, vi = ara(c.C.hz, 1) * (q < c.C.vur ? kis((ara_ - .95) / .7, .15, 1) : 1), vy = ara(c.C.hz, 2); const giris=(1-yumu(q/.35))*Math.max(0,c.v0-vi)*.62;
      s.vx += (c.ux*(vi+giris)+nx*vy-s.vx)*gi; s.vz += (c.uz*(vi+giris)+nz*vy-s.vz)*gi; this.git(s, s.x + s.vx * .4, s.z + s.vz * .4, .7); s.kilit = 1;
      const I = ara(c.C.yol, 1), Y = ara(c.C.yol, 2), H = ara(c.C.yol, 3), w = kis(q / .22, 0, 1), X = s.x + c.b0[0] * (1 - w) + (c.ux * I + nx * Y) * w, Z = s.z + c.b0[1] * (1 - w) + (c.uz * I + nz * Y) * w; b.vx = (X - b.x) / DT; b.vz = (Z - b.z) / DT; b.vy = 0; const hz = hyp(b.vx, b.vz); if (hz > 11) { b.vx *= 11 / hz; b.vz *= 11 / hz; } b.x += b.vx * DT; b.z += b.vz * DT; b.y = Math.max(TR, H + TR); this._yt = -1;
      /* savunmacı: yemi yer, sahte tarafa ağırlığını verir */
      if (q < c.C.vur) { const e = c.ok ? kis((q - .12) / .4, 0, 1) : .15; this.git(rk, s.x + c.ux * 1.95 - nx * e * 1.25, s.z + c.uz * 1.95 - nz * e * 1.25, 1); rk.ya = Math.atan2(s.z - rk.z, s.x - rk.x); rk.yaT = T + .1; }
      else if (!c.vr) {
        c.vr = 1; if (!c.ok) { s.cal = null; s.kilit = 0; b.y = TR; this.olay('mud', { i: rk.i, b: this.yerB() }); rk.cd = 0; this.birak(s, .7); s.dur = T + .4; this.degis = T; this.ist[rk.t][3]++; this.sahiplen(rk); this.dokun(rk, .3); return; }
        const sv = c.sv; rk.sv = 1; rk.kay = 0; rk.dur = T + { ters: .62, sende: .85, dus: 1.5, kay: 1.15 }[sv]; rk.cd = rk.dur + .35; const g = { ters: 2.4, sende: 3.1, dus: 2.2, kay: 5.2 }[sv]; rk.vx = -nx * g - c.ux * .8; rk.vz = -nz * g - c.uz * .8; if (sv === 'kay') { rk.kay = 1; rk.a = Math.atan2(rk.vz, rk.vx); }
      }
      if (T < c.t) return; s.cal = null; s.kilit = 0; const a = Math.atan2(c.uz, c.ux) + c.yan * c.C.cik, v = c.C.v; s.ex = Math.cos(a); s.ez = Math.sin(a); s.yonT = T + .5; s.hizT = T + 1; s.dokT = T + c.C.tau; this.ivme(s.t, .03); this.olay('gec', { i: s.i, tur:c.tur, b: this.yerB() }); s.dusT = T + .32; s.bos=3.6; this.al=Math.max(this.al,T+.22);
      if (c.tur === 'topuk') { const e2 = Math.atan2(c.uz, c.ux); s.ex = c.ux; s.ez = c.uz; this.birak(s, .45); this.pasH = s; this.pasT = T; this.pasX = 1; b.vx = Math.cos(e2) * 6.1; b.vz = Math.sin(e2) * 6.1; b.vy = 6.1; s.hizT = T + 1.6; return; }
      b.y = TR; b.vy = 0; const ta = Math.atan2(c.uz, c.ux) + c.yan * c.C.topA; b.vx = Math.cos(ta) * v; b.vz = Math.sin(ta) * v; b.fr = c.C.fr || 1.5; s.uzT = c.C.uz ? T + 1.3 : 0;
    }
    /* ---------- pas ---------- */
    pasHedef(s, p, tur) {   // p'ye atılacak topun yeri, hızı ve türü
      const d = this.d(s.t), b = this.b, ara = tur === 'ara', kesme = tur === 'kesme';
      const hiz = u => Math.sqrt((ara ? 54 : 64) + 6.55 * u * this.hv.surt);
      let u = hyp(p.x-b.x,p.z-b.z), X, Z, v = hiz(u);
      // Hedef ve yol süresi birbirine bağlı. İkinci tahminde koşucunun dönüşünü ve freni de hesaba kat.
      for (let i=0; i<2; i++) {
        const t = Math.min(1.75, u / Math.max(6, v - u*.106));
        const pay = (ara ? 1.02 : kesme ? .63 : .86) - (1-this.uyum(s,p))*.06;
        const ax = p.hx == null ? 0 : kis(p.hx-p.x-p.vx*t,-3,3);
        const az = p.hz == null ? 0 : kis(p.hz-p.z-p.vz*t,-3,3);
        X = p.x + p.vx*t*pay + ax*t*.22 + (ara ? d*(1.45+Math.max(0,this.X(s,'pas'))*.52+(this.t<p.kanal?1.13:0)) : 0);
        Z = p.z + p.vz*t*pay + az*t*.22;
        X = kis(X,-BX+1.6,BX-1.6); Z = kis(Z,-BZ+1.2,BZ-1.2);
        u = hyp(X-b.x,Z-b.z); v = hiz(u);
      }
      if(tur==='orta'){
        // Koşucunun bir saniye sonraki konumu. Topu sabit bir noktaya
        // göndermek yerine iki direk arasındaki ulaşılabilir alanı hedefle.
        const sure=kis(.70+.029*u,.91,1.46),yan=Math.sign(s.z)||1;
        const hedefZ=(p.z*yan>1.3?2.6:-3.9)*yan;
        const xx=kis((p.x+p.vx*sure*.67)*d,BX-13.6,BX-4.8);
        const zz=kis((p.z+p.vz*sure*.57)*.72+hedefZ*.28,-7.7,7.7);
        const oran=Math.min(1,(this.hizi(p)*sure*.83+.6)/Math.max(.01,hyp(xx*d-p.x,zz-p.z)));
        X=p.x+(xx*d-p.x)*oran; Z=p.z+(zz-p.z)*oran; u=hyp(X-b.x,Z-b.z);
      }
      if (u < 3.1 || u > 52) return null;
      return {p,X,Z,u,v,tt:u/Math.max(6,v-u*.106),tur};
    }
    pasBak(s) {
      const d = this.d(s.t), T = this.t; let iyi = null; const k_ = this.ta(s.t), hy = this.huy[s.t], yildiz = s.tz === 'pas', kan = Math.abs(s.z) > 8 && s.x * d > BX - 20;
      for (const p of this.P) {
        if (p.t !== s.t || p === s || p.out || !p.s || T < p.dur) continue; const g0 = p.s > 2 && (T < p.kosT || T < p.verT) && (p.vx*d>2.5||T<p.kanal&&p.vx*d>.6);
        for (const tur of g0 ? ['', 'ara'] : ['']) {
          const q = this.pasHedef(s, p, tur); if (!q) continue; const { X, Z, u, v } = q, ort = kan && X * d > BX - 13 && Math.abs(Z) < 9, yer = this.hat(this.b.x, this.b.z, X, Z, 1 - s.t, (v + 7.5) / 2), hv = u > 17 || ort ? .74 + (u > 32 ? .12 : 0) - (yildiz ? .1 : 0) : 1, ha = ort || yer > hv + .14, o = this.yakin(X, Z, 1 - s.t)[1], g = (X - s.x) * d, bagli = this.bagli[s.t].has(Math.min(s.s, p.s) + '-' + Math.max(s.s, p.s));
          // Çizgiye inince önü açık geriye pası ortadan ayır.
          const kesme = kan && X * d > BX - 15 && Math.abs(Z) < 8 && g < -.5 && g > -12 && o > 1.6 && yer < .60 && !tur;
          const ters = Math.sign(s.z)!==Math.sign(Z)&&Math.abs(s.z-Z)>18&&o>4;
          const geriye = kan&&Math.abs(Z)<7&&g<0&&g>-10&&o>2;
          const kosu = tur==='ara'&&p.vx*d>3.4&&o>2.5;
          const baski = kis((2.35-o)*.052,0,.12);
          const sakin = this.oyala(s.t) && s.x*d > 0;
          const risk = kis((s.r-64)/32,0,1);
          const yakinUyum = this.uyum(s,p);
          const dikine = g > 4 && !ha && yer < .46 && o > 2 ? .054 + .05*risk : 0;
          const tekrar = this.pasOnce === p && g < 1 && T >= (p.verT || 0) && !sakin && !bagli ? .13 : 0;
          const rol = s.ts.rol, servis = (rol === 'yaratici' && tur === 'ara' ? .13 : 0)
            + (rol === 'dagit' && (ters || (g > 9 && ha)) ? .13 : 0)
            + (rol === 'bag' && u < 13 && yer < .38 ? .07 : 0)
            + (rol === 'baglanti' && g > 4 ? .09 : 0);
          const derinPas=tur==='ara'&&T<p.kanal&&yer<.54&&!this.ofsMi(p,d)?(.097+.048*yakinUyum):0;
          const servisAlani=ort&&Math.abs(s.z)>9&&Math.abs(s.z-Z)>7&&p.s>=4
            ?.235+.095*kis(this.X(p,'kafa'),0,1)+.065*kis(this.X(s,'orta'),0,1):0;
          const w = .43 + servisAlani + derinPas + dikine + servis - tekrar + (ters?.115:0)+(geriye?.19:0)+(kosu?.075:0)-baski + g * .0165 + Math.min(o, 6) * .045 - (ha ? hv : yer) * .78 + this.xg(X, Z, s.t) * 1.35 - (u > 26 ? .1 : 0) - (X * d < -26 ? .15 : 0) + (this.pasOnce === p && !(T < p.verT) ? -.1 : 0) + (tur === 'ara' ? .1 + (yildiz ? .08 : 0) + this.X(s, 'pas') * .08 : 0) + (ort ? Math.max(this.X(s, 'orta'), this.X(s, 'trivela')) * .1 : ha ? this.X(s, 'uzun') * .08 : 0) - (g > 6 ? this.X(s, 'yanpas') * .5 : 0) + (k_.sicra && T - this.degis < 4 ? g * .014 : 0) + (k_.kapan && u > 20 && g > 8 ? .22 : 0) + (k_.yuklen ? g * .004 : 0) + (T < p.verT ? (this.korE && this.korE.kon && s.t !== this.korE.y ? .75 : .16) : 0) + yakinUyum*.078 + (ort ? .31 : 0) - (this.ofsMi(p, d) ? (this.X(p, 'ofsayt') ? -.3 : .55) : 0) + (k_.kanat ? (ort ? .16 : Math.abs(Z) > 11 && X * d > 0 ? .09 : 0) : 0) + (hy === 'kanat' ? (ort ? .14 : Math.abs(Z) > 11 && X * d > 0 ? .07 : 0) : hy === 'hava' ? (ort ? .13 : 0) : hy === 'kisa' ? (u < 13 ? .05 : 0) : hy === 'uzun' ? (u > 20 && g > 6 ? .1 : 0) : hy === 'ara' ? (tur === 'ara' ? .12 : 0) : 0);
          if (kesme) {
            const deger = w + .21 + (ort ? hv * .62 - yer * .62 : .15);
            if (!iyi || deger > iyi.w) iyi = { ...q, w: deger, tur: 'kesme', ha: false, bagli };
            continue;
          }
          if (!iyi || w > iyi.w) iyi = Object.assign(q, { w, ha, uz: ha && u > 22 ? 1 : 0, tur: ort ? 'orta' : ha ? (Math.abs(Z - s.z) > 20 ? 'capraz' : 'asir') : tur, bagli });
        }
      } return iyi;
    }
    /* ---------- hazır hücumlar: roller, koşular ve toplar sırayla; savunma keserse bozulur. Son görülenler yeniden seçilmez ---------- */
    kurguSec(s) {
      const T = this.t, R = this.R, d = this.d(s.t), x = s.x * d, E = this.P.filter(p => p.t === s.t && p.s && !p.out && p !== s && T >= p.dur && !p.sakat); if (E.length < 3) return;
      const fv = [...E].sort((a, b) => (b.x * d - Math.abs(b.z) * .35 + (b.s > 4 ? 4 : 0)) - (a.x * d - Math.abs(a.z) * .35 + (a.s > 4 ? 4 : 0)))[0], O = E.filter(p => p !== fv), kn = [...O].sort((a, b) => Math.abs(b.z) + b.x * d * .4 - Math.abs(a.z) - a.x * d * .4)[0], gl = O.filter(p => p !== kn).sort((a, b) => b.s - a.s)[0] || kn, sz = Math.sign(kn.z) || 1, W = (X, Z) => [d * X, Z], ks = Math.sign(s.z || 1);
      const L = ['bırakma', 'verkaç', 'ara pası']; if (Math.sign(kn.z) === ks || Math.abs(s.z) < 7) L.push('kanat ortası', 'geri çıkarma', 'bindirme'); else L.push('ters kanat', 'ters kanat', 'kanat ortası', 'geri çıkarma'); if (s.r > 80 || this.X(s, 'calim') > .2) L.push('solo'); if (this.X(s, 'calim') > .7) L.push('solo', 'solo');
      const gel = x > -6 && x < BX - 17 ? E.filter(p => (p.s === 3 || p.s === 4) && p !== kn)[0] : null; if (gel) L.push('arkadan koşu', 'arkadan koşu');
      if (s.ts.rol === 'yaratici' || this.X(s,'pas') >= .5) L.push('ara pası','ara pası');
      if (this.X(fv,'kafa') >= .5 && this.X(kn,'orta') >= .28) L.push('kanat ortası','bindirme');
      if (this.X(s,'ilk') >= .5 || s.ts.rol === 'baglanti') L.push('verkaç','bırakma');
      if(x>-3)L.push('üçüncü adam','iç bindirme','sahte dokuz');
      if(x>3&&Math.abs(s.z)>5)L.push('erken orta','çapraz değişim');
      if(s.ts.rol==='dagit'||s.ts.rol==='yaratici')L.push('üçüncü adam','sahte dokuz');
      const h = this.huy[s.t]; if (this.ta(s.t).kanat) L.push('kanat ortası', 'kanat ortası', 'ters kanat', 'bindirme'); if (h === 'kanat') L.push('kanat ortası', 'bindirme'); if (h === 'ara') L.push('ara pası'); if (h === 'kisa') L.push('verkaç', 'bırakma'); const Y = L.filter(k => !this.gecmis.kurgu.includes(k)); if (!Y.length) return; const ad = Y[Math.floor(R() * Y.length)], g = { ad, y: s.t, a: 0, t: T, son: T + 9, run: {}, L: [] }, yz = -sz * (1.5 + R() * 2.5);
      if(ad==='üçüncü adam'){
        g.run[gl.i]=W(Math.min(23,x+7),sz*4);g.run[fv.i]=W(33,-sz*4);
        g.run[kn.i]=W(26,sz*17);g.gec={[fv.i]:1};
        g.L=[{k:s,p:gl,tur:'',bek:.12},{k:gl,p:fv,tur:'ara',bek:.22},{k:fv,git:W(31,-sz*3),sut:1}];
      }else if(ad==='iç bindirme'){
        g.run[kn.i]=W(24,sz*16);g.run[fv.i]=W(34,-sz*3);g.run[gl.i]=W(30,sz*7);
        g.L=[{k:s,p:kn,tur:'',bek:.17},{k:kn,p:gl,tur:'ara',bek:.34},{k:gl,git:W(32,sz*6),p:fv,tur:'kesme',bek:.16}];
      }else if(ad==='sahte dokuz'){
        g.run[fv.i]=W(Math.min(x+6,21),sz*2);g.run[kn.i]=W(32,sz*5);g.run[gl.i]=W(24,-sz*8);
        g.L=[{k:s,p:fv,tur:'',bek:.31},{k:fv,p:kn,tur:'ara',bek:.18},{k:kn,git:W(30,sz*4),sut:1}];
      }else if(ad==='erken orta'){
        g.run[fv.i]=W(33,-ks*3);g.run[gl.i]=W(27,ks);g.run[kn.i]=W(32,ks*5);
        g.L=[{k:s,git:W(21,ks*16),p:fv,tur:'orta',ha:1,bek:.22}];
      }else if(ad==='çapraz değişim'){
        g.run[kn.i]=W(27,-ks*15);g.run[fv.i]=W(34,ks*3);g.run[gl.i]=W(29,-ks*1.5);
        g.L=[{k:s,p:kn,tur:'capraz',ha:1,bek:.22},{k:kn,git:W(33,-ks*11),p:gl,tur:'kesme',nk:W(29,-ks*2)}];
      }else if (ad === 'arkadan koşu') { if (!gel) return; g.run[kn.i] = W(BX - 17, sz * 15); g.run[gel.i] = W(BX - 14.5, yz * .7); g.run[fv.i] = W(BX - 6, -sz * 8); g.L = [{ k: s, p: kn, tur: '', bek: .15 }, { k: kn, git: W(BX - 19, sz * 14), p: gel, tur: 'orta', ha: 1, ucan: 1 }]; }
      else if (ad === 'kanat ortası') { g.run[kn.i] = W(BX - 9, sz * 15.5); g.run[fv.i] = W(BX - 5.5, yz); g.run[gl.i] = W(BX - 9, yz + sz * 5); g.L = [{ k: s, p: kn, tur: 'ara', bek: .3 }, { k: kn, git: W(BX - 7, sz * 14), p: R() < .7 ? fv : gl, tur: 'orta', ha: 1 }]; }
      else if (ad === 'geri çıkarma') { g.run[kn.i] = W(BX - 7, sz * 14); g.run[fv.i] = W(BX - 4.5, -sz * 2); g.run[gl.i] = W(BX - 12.5, sz * .5); g.gec = { [gl.i]: 1 }; g.L = [{ k: s, p: kn, tur: 'ara', bek: .3 }, { k: kn, git: W(BX - 5, sz * 10), p: gl, tur: '', nk: W(BX - 11, sz * .8) }, { k: gl, sut: 1 }]; }
      else if (ad === 'bindirme') { g.run[kn.i] = W(BX - 15, sz * 10.5); g.run[fv.i] = W(BX - 5.5, yz); g.L = [{ k: s, p: kn, tur: '', bek: .1, kos: [s.i, W(BX - 7, sz * 16)] }, { k: kn, git: W(BX - 14, sz * 9.5), p: s, tur: 'ara', bek: .8 }, { k: s, git: W(BX - 6, sz * 14), p: fv, tur: 'orta', ha: 1 }]; }
      else if (ad === 'ters kanat') { g.run[kn.i] = W(BX - 13, sz * 13); g.run[fv.i] = W(BX - 8, -sz * 3); g.L = [{ k: s, p: kn, tur: 'capraz', ha: 1, bek: .2 }, { k: kn, git: W(BX - 11, sz * 5), sut: 1 }]; }
      else if (ad === 'verkaç') { g.run[fv.i] = W(Math.min(BX - 12, x + 10), s.z * .5); g.L = [{ k: s, p: fv, tur: '', bek: .1, kos: [s.i, W(Math.min(BX - 6, x + 17), s.z * .35 + (s.z > 0 ? -3 : 3))] }, { k: fv, p: s, tur: 'ara', bek: .1 }, { k: s, git: W(BX - 8, s.z * .3), sut: 1 }]; }
      else if (ad === 'bırakma') { g.run[fv.i] = W(BX - 13.5, 0); g.run[gl.i] = W(BX - 17, (gl.z > 0 ? 1 : -1) * 4); g.gec = { [gl.i]: 1 }; g.L = [{ k: s, p: fv, tur: '', bek: .5 }, { k: fv, p: gl, tur: '', bek: .15 }, { k: gl, git: W(BX - 13, 1), sut: 1, kisa: 1 }]; }
      else if (ad === 'ara pası') { g.run[fv.i] = W(BX - 7, fv.z * .4 + (R() < .5 ? 5 : -5)); g.L = [{ k: s, git: W(x + 5, s.z * .7), p: fv, tur: 'ara', bek: .9 }, { k: fv, git: W(BX - 8, fv.z * .3), sut: 1 }]; }
      else { s.soloT = T + 5; s.calT = 0; g.run[fv.i] = W(BX - 8, -ks * 6); g.L = [{ k: s, git: W(BX - 9.5, s.z * .3), sut: 1, solo: 1 }]; }
      this.kur_ = g;
    }
    kurguOyna(s) {
      const g = this.kur_, T = this.t, d = this.d(s.t), b = this.b, R = this.R, st = g.L[g.a]; if (!st || st.k !== s) { this.kur_ = null; return false; } if (!st.t0) st.t0 = T;
      const [rk, ru] = this.yakin(s.x, s.z, 1 - s.t), G_ = st.git, uz = G_ ? hyp(G_[0] - s.x, G_[1] - s.z) : 0, sr = T - st.t0, vard = !G_ || uz < 1.6 || sr > 2.8 || st.p && sr > (st.bek || 0) && st.tur === 'ara' && ru < 2.4; if (this.xg(s.x, s.z, s.t) > .3) { this.kur_ = null; this.olay('sen', { y: g.y, i: s.i, ad: g.ad }); animsa(this.gecmis.kurgu, g.ad, 4); return false; }
      if (G_ && !vard) { const u = uz || 1; s.ex = (G_[0] - s.x) / u; s.ez = (G_[1] - s.z) / u; s.bos = ru; this.git(s, b.x + s.ex * 1.6, b.z + s.ez * 1.6, 1); } else this.git(s, b.x + d * .8, b.z, .62);
      if (T < this.al || T < (s.dusT || 0) || b.y > .7) return true; s.dusT = T + .12;
      if (G_ && !vard && rk && rk.s && ru > 1.4 && ru < 3.1 && T > s.calT && T >= rk.dur && ((rk.x - s.x) * s.ex + (rk.z - s.z) * s.ez) / ru > .4 && R() < (st.solo ? .75 : .3)) { this.calBasla(s, rk); return true; }
      if (!vard || sr < (st.bek || 0)) return true;
      if (st.p) { const p = st.p, run = g.run[p.i]; if (p.out || T < p.dur) { this.kur_ = null; return false; } let q = this.pasHedef(s, p, st.tur === 'ara' ? 'ara' : ''); const nk = st.nk || (st.ha && run); if (nk) { const X = st.nk || st.tur === 'orta' ? nk[0] : (nk[0] + p.x) / 2, Z = st.nk || st.tur === 'orta' ? nk[1] : (nk[1] + p.z) / 2, u = hyp(X - b.x, Z - b.z); q = { p, X, Z, u, v: Math.sqrt(60 + 6.6 * u), sb: 1 }; }
        if (!q || (!st.ha && this.hat(b.x, b.z, q.X, q.Z, 1 - s.t, (q.v + 7.5) / 2) > .93) || this.ofsMi(p, d)) { if (sr > .7 + (st.bek || 0) || !q || ru < 1.8) { this.kur_ = null; this.kgN = T + .6; } return !!this.kur_; }
        if (st.ucan) this.ucanK = { i: p.i, t: T + 3 }; q.tur = st.tur; q.ha = st.ha ? 1 : 0; q.uz = st.ha && q.u > 22 ? 1 : 0; const w = st.ha ? .26 : .16; this.dokun(s, w); s.niyet = { tip: 'pas', t: T + w, q }; s.ya = Math.atan2(q.Z - s.z, q.X - s.x); s.yaT = T + w + .3; g.a++; if (st.kos) g.run[st.kos[0]] = st.kos[1]; if (g.a >= g.L.length - (g.L[g.L.length - 1].sut ? 1 : 0)) { this.olay('sen', { y: g.y, i: s.i, ad: g.ad }); animsa(this.gecmis.kurgu, g.ad, 4); this.kurZ = T; } if (g.a >= g.L.length) this.kgB = T + 2.5; return true; }
      if (g.a === 0 || st.solo) { this.olay('sen', { y: g.y, i: s.i, ad: g.ad }); animsa(this.gecmis.kurgu, g.ad, 4); } this.kurZ = T; this.kur_ = null; const u = hyp(d * BX - s.x, s.z); if (u > 21) return false; this.dokun(s, .28); s.niyet = { tip: 'sut', t: T + .28 }; s.ya = Math.atan2(-s.z * .8, d * BX - s.x); s.yaT = T + .7; return true;
    }
    ofsMi(p, d) { return p.x * d > 1 && p.x * d > this.sonAdam(1 - p.t) + .25 && p.x * d > this.b.x * d; }
    pasVer(s, q) {
      const b = this.b, R = this.R, T = this.t, d = this.d(s.t), p = q.p, ye = kis((s.r - 55) / 42, 0, 1), bag = p && this.bagli[s.t].has(Math.min(s.s, p.s) + '-' + Math.max(s.s, p.s)), bas = this.yakin(s.x, s.z, 1 - s.t)[1] < 1.4 ? 1.3 : 1, e = (1.3 - ye) * (1 - .34*this.uyum(s,p)) * (s.tz === 'pas' ? .75 : 1) * bas * (1 - .35 * this.X(s, q.tur === 'orta' ? 'orta' : q.ha ? 'uzun' : 'pas')) * (this.X(s, 'tahta') < 0 ? 1.35 : 1); let tur = q.tur || '';
      const arka = Math.cos(aci(Math.atan2(q.Z - b.z, q.X - b.x) - s.a)); if (!q.ha && q.u < 16 && arka < -.35) tur = 'topuk'; else if (!q.ha && q.u < 14 && R() < this.X(s, 'sov') * 1.5) tur = 'topuk'; else if (tur === 'orta' && this.X(s, 'trivela') && R() < this.X(s, 'trivela')) tur = 'disayak'; else if (tur === 'orta' && s.r > 85 && R() < .12) tur = 'rabona'; else if (!q.ha && s.r > 87 && R() < .05) tur = 'nokos';
      this.birak(s); this.pasOnce = s; this.pasH = p; this.pasT = T; this.pasX = 1; this.verk = 0;
      /* ofsayt anı */
      if (p && !q.duran) { const c = Math.max(this.sonAdam(1 - s.t), b.x * d, 0), px = p.x * d; this.ofs = px > c + .2 ? { k: p, t: s.t, z: T, x: r2(c * d), px: r2(p.x), pz: r2(p.z) } : px > c - 1 && px > 8 ? { k: p, t: s.t, z: T, x: r2(c * d), px: r2(p.x), pz: r2(p.z), sinir: 1 } : null; this.ofsB = this.ofs && !this.ofs.sinir && R() < .8 ? this.ofs : null; }
      const ha = this.n() * (.032 + .053 * e) * (1 + .18*this.yipranma(s) - .09*this.uyum(s,p)) * (q.ha ? 1.12 : kis(.72 + q.u / 60, .78, 1.08)), a = Math.atan2(q.Z - b.z, q.X - b.x) + ha;
      if (q.ha || q.gk) { const duz = q.tur === 'orta' && this.ta(s.t).kanat && R() < .5, TT = q.tur === 'orta' ? kis(.70 + q.u * .029, .91, 1.46) * (duz ? .83 : 1) : kis(.75 + q.u * .034, 1, 2.3), L = q.u * (1 + this.n() * .07 * e), X = b.x + Math.cos(a) * L, Z = b.z + Math.sin(a) * L, eg = q.tur === 'orta' ? -Math.sign(s.z) * d * (3 + R() * 4) : this.n() * 3; if (b.y < .3) b.y = .25; const w = this.asir(X, q.tur === 'orta' ? duz ? 1.42 : 1.82 : 1.1, Z, TT, eg); b.vx = w[0]; b.vy = w[1]; b.vz = w[2]; b.eg = eg; b.ust = 0; b.don = q.tur === 'orta' ? 0 : -3; }
      else { b.don = 0; const v = q.v * (q.tur === 'kesme' ? 1.13 : 1) * (1 + this.n() * .1 * e); b.vx = Math.cos(a) * v; b.vz = Math.sin(a) * v; b.vy = q.tur === 'kesme' ? .12 : q.u > 12 ? .9 : .2; b.eg = this.n() * 1.5; b.ust = 0; }
      this.olay('pas', { i: s.i, k: p ? p.i : -1, uz: q.uz || (q.ha && q.u > 22) ? 1 : 0, tur, orta:q.tur==='orta'?1:0, b: this.yerB(), bag: bag ? 1 : 0, ts: tur === 'disayak' ? this.altn(s, 'trivela') : q.tur === 'kesme' ? this.altn(s, 'pas') : q.tur === 'orta' ? this.altn(s, 'orta') : q.ha && q.u > 22 ? this.altn(s, 'uzun') : q.tur === 'ara' ? this.altn(s, 'pas') : 0, oz: tur === 'rabona' || (tur === 'topuk' && s.x * d > 14) ? 1 : 0, dk: Math.round(a * 57.3) });
      /* verkaç: pası veren boşluğa fırlar, topu hemen geri ister */
      if (p && !q.ha && q.u < 17 && s.s > 2 && s.x * d > -4 && R() < .13 + .27*this.uyum(s,p) + .07*this.X(s,'ilk') + (this.huy[s.t] === 'kisa' ? .2 : 0)) { const yan = Math.sign(q.Z - s.z) || 1; s.verT = T + 1.7; s.verX = kis(s.x + d * 13, -BX + 3, BX - 4); s.verZ = kis(s.z - yan * 2.5, -BZ + 2, BZ - 2); p.duvar = T + 1.6; p.duvarK = s; }
    }
    gkOyna(s) {   // kaleci oyunu kurar: boştakine yuvarlar ya da elle atar, kimse boş değilse uzun vurur
      const T = this.t, d = this.d(s.t), R = this.R, b = this.b; if (T < this.al) return this.git(s, s.x, s.z, .1);
      if (!s.elde) {
        // Kaleci ayakla kontrol ettiyse top tekrar eline kalkmaz.
        const q = this.pasBak(s);
        if (q) { s.gkN = 0; return this.pasVer(s,q); }
        const p = this.sec(s.t,[4,5,6,3,1,2]);
        if (p && p !== s) return this.pasVer(s,{p,X:p.x,Z:p.z,u:hyp(p.x-b.x,p.z-b.z),ha:true,tur:'degaj'});
      }
      if (!s.gkN) {
        s.gkN = 1; const kontra = T - this.degis < (s.ts.rol === 'baslat' ? 3.5 : 2.6); let k = null, m = -9;
        for (const p of this.P) if (p.t === s.t && p.s && !p.out) { const u = hyp(p.x - s.x, p.z - s.z), o = this.yakin(p.x, p.z, 1 - s.t)[1], w = Math.min(o, 7) * .2 - Math.abs(u - (kontra ? 22 : 14)) * .03 - this.hat(s.x, s.z, p.x, p.z, 1 - s.t, 13) * 1.1 - (Math.abs(p.z) > BZ - 5 ? .25 : 0) + .2 * this.X(s, 'baslat') + .12*this.X(s,'uzun')*kis((u-12)/10,0,1) + R() * .2; if (u > 5 && u < 27 && o > 2.4 && w > m) { m = w; k = p; } }
        s.gkP = k && m > (s.ts.rol === 'baslat' ? -.08 : .12) + 2*this.X(s,'degaj') && !(this.oyn > this.sure * .95 && this.g[s.t] < this.g[1 - s.t] && R() < .6) ? [k, 'el'] : [this.P[s.t * 7 + [4, 5, 6][Math.floor(R() * 3)]], 'degaj']; if (s.gkP[0].out) s.gkP[0] = this.sec(s.t, [4, 5, 6, 3]); s.gkT = T + .6 - .25 * Math.min(1, this.X(s, 'baslat'));
      }
      const [p, tur] = s.gkP; s.ya = Math.atan2(p.z - s.z, p.x - s.x); s.yaT = T + .4; this.git(s, s.x + d * .8, s.z, .35); if (T < s.gkT || (Math.abs(aci(s.ya - s.a)) > .5 && T < s.gkT + .5)) return; s.gkN = 0; s.elde = 0; const u = hyp(p.x - s.x, p.z - s.z); let w;
      if (tur === 'el') {
        const yer = u < 17, TT = yer ? kis(u / 11, .55, 1.6) : kis(u / 15.5, .8, 1.75), X = kis(p.x + p.vx * TT * .75, -BX + 3, BX - 6), Z = kis(p.z + p.vz * TT * .75, -BZ + 3.5, BZ - 3.5); b.x = s.x + Math.cos(s.a) * .55; b.z = s.z + Math.sin(s.a) * .55; b.y = yer ? .35 : 1.95;
        if (yer) { const L = hyp(X - b.x, Z - b.z) || 1, v = L / TT + (1.15 + .055 * L / TT) * TT; w = [(X - b.x) / L * v, -.4, (Z - b.z) / L * v]; } else w = this.asir(X - (X - b.x) / u * 1.6, TR + .02, Z - (Z - b.z) / u * 1.6, TT, 0);
      } else { b.x = s.x + Math.cos(s.a) * .6; b.z = s.z + Math.sin(s.a) * .6; b.y = .6; const X = kis(p.x + p.vx * .6, -BX + 22, BX - 17), Z = kis(p.z * .42 + this.n() * 1.6, -9, 9), L = hyp(X - b.x, Z - b.z); w = this.asir(X, 1.9, Z, kis(1.15 + L * .026, 1.6, 2.5), 0); }
      this.birak(s, 1); this.pasH = p; this.pasOnce = s; this.pasT = T; this.pasX = 1; b.vx = w[0]; b.vy = w[1]; b.vz = w[2]; b.eg = 0; this.olay('pas', { i: s.i, k: p.i, uz: 1, tur, yer: tur === 'el' && u < 17 ? 1 : 0, b: this.yerB() });
    }

    /* ---------- şut ---------- */
    sutCek(s, z_, hv_) {   // z_: seçilmiş hedef { z, y, kurt, yon } ya da boş
      const d = this.d(s.t), b = this.b, R = this.R, u = hyp(d * BX - b.x, b.z), gk = this.P[(1 - s.t) * 7], ye = kis((s.r - 55) / 42, 0, 1), bas = this.yakin(s.x, s.z, 1 - s.t)[1] < 1.4 ? 1.25 : 1, us = (1.22 - ye) * (s.tz === 'bitir' ? .8 : 1) * (1 - .24 * this.X(s, 'bitir')) * (this.X(s, 'tribun') < 0 ? 1.6 : 1) * bas * (b.y > .45 ? 1.35 : 1);
      let z, y, v, bosK = '', eg = 0, ust = 0, tur = '', kn = 0, don = 0; const acik = gk.out ? 0 : Math.abs(gk.x - d * BX), uzak = (gk.z > b.z * .25 ? -1 : 1) * (R() < .82 ? 1 : -1);
      if (hv_ === 'uzaktan' || hv_ === 'surpriz') { tur = hv_; z = uzak * KG * (.4 + .4 * R()); y = .7 + R() * 1.3; v = 30 + ye * 4; if (hv_ === 'uzaktan') { z += this.n() * 3; y = Math.max(.2, y + this.n()); } }
      else if (hv_) { tur = hv_; z = uzak * KG * (.35 + .4 * R()); y = .5 + R() * 1.4; v = tur === 'rovesata' ? 19 + ye * 3 : 21 + ye * 5; }
      else if (z_) { ({ z, y, v, eg, tur } = z_); eg = eg || 0; tur = tur || ''; }
      else {
        z = uzak * KG * (.6 + .22 * R()); y = R() < .45 ? .25 + R() * .4 : .7 + R() * 1.25; v = 23 + ye * 5 + R() * 3; if (this.ta(1 - s.t).kapan) { z *= .66; v *= .86; y = Math.min(y, 1.5); }
        if (this.koz[1 - s.t] && acik > 13 && u > 9) {   // boş kaleye uzaktan: acele eder, çoğu kez kaçırır
          const q = R(), sg = R() < .5 ? -1 : 1; tur = 'asirtma'; v = 14; bosK = q < .36 ? 'gol' : q < .66 ? 'ust' : q < .8 ? 'yan' : q < .9 ? 'direk' : 'zayif'; z = bosK === 'yan' ? sg * (KG + 1.3) : bosK === 'direk' ? sg * (KG + .02) : this.n() * 1.6; y = bosK === 'ust' ? KY + 1.3 : bosK === 'zayif' ? .2 : 1;
          const vr = [0, 1, 2, 3].filter(k => !this.gecmis.salak.includes(k)), w_ = vr[Math.floor(R() * vr.length)], L_ = [0, 1, 2, 3, 4, 5, 6, 7].filter(k => !this.gecmis.laf.includes(k)), l_ = L_[Math.floor(R() * L_.length)]; if (bosK !== 'gol') { animsa(this.gecmis.salak, w_, 2); animsa(this.gecmis.laf, l_, 5); } this.olay('bosat', { i: s.i, s: bosK, vr: w_, lf: l_, oz: 1 });
        } else if (u > 8 && u < 22 && (acik > 4.5 && u > acik + 4 && R() < .16 + .16 * this.X(s, 'kepce') || u < 17 && R() < .025 + .07 * this.X(s, 'kepce'))) {   // aşırtma: her zaman gol olmaz; üstten, yandan ya da direkten dönebilir
          const q = R(), sg = R() < .5 ? -1 : 1; tur = 'asirtma'; v = 14; z = q < .74 ? this.n() * 1.8 : q < .9 ? sg * (KG + .9 + R()) : sg * KG; y = q >= .6 && q < .74 ? KY + .7 + R() : 1.2 + R() * .7; }
        else if (u < 12 && b.y < .55 && (s.ts.rol === 'derin' || s.ts.rol === 'firsatci') && R() < .44) {
          y = .24 + R() * .38;
          v = 22 + ye * 3;
          z = (gk.z > 0 ? -1 : 1) * KG * (.62 + R() * .26);
        }
        else if (u > 17 && (s.tz === 'fuze' ? R() < .8 : R() < .3 + ye * .25 + .3 * this.X(s, 'fuze'))) { tur = 'fuze'; v = 32 + ye * 3 + 3 * this.X(s, 'fuze'); y = .9 + R() * 1.3; ust = -2; }
        else if (u < 26 && u > 8 && Math.abs(b.z) > 1.5 && R() < (.3 + ye * .3 + .28 * this.X(s, 'falso')) * (1 - .6 * Math.min(1, this.X(s, 'trivela')))) { tur = 'plase'; v = 20 + ye * 2; z = -Math.sign(b.z) * KG * (.74 + R() * .12); y = 1 + R() * 1.1; eg = Math.sign(b.z) * d * -(6 + ye * 4); }
        else if (u < 10) { v = 19 + R() * 4; y = .25 + R() * .6; }
        if (!tur && u > 9 && u < 25 && R() < (.1 + ye * .1) * this.taze(this.gecmis.sut, 'trivela') + .75 * this.X(s, 'trivela')) { tur = 'trivela'; v = 21 + ye * 3; z = (Math.sign(b.z) || 1) * KG * (.7 + R() * .14); y = .5 + R() * 1.3; eg = (Math.sign(b.z) || 1) * d * (6 + ye * 4); }   // dış ayak, ters falso
        if (!tur && u > 18 && R() < .3 * this.taze(this.gecmis.sut, 'savruk')) { tur = 'savruk'; v = 27 + ye * 3; y = 1 + R() * .8; kn = 9 + ye * 6; }
        if (!tur && u < 9 && u > 3.5 && R() < .22 * this.taze(this.gecmis.sut, 'tavan')) { tur = 'tavan'; v = 23 + ye * 3; y = 2.05 + R() * .3; }
        if (!tur && u < 13 && bas > 1 && R() < .3 * this.taze(this.gecmis.sut, 'burun')) { tur = 'burun'; v = 23 + R() * 3; y = .18 + R() * .3; }
        if (!tur && u > 9 && R() < .3 * this.taze(this.gecmis.sut, 'yer')) { tur = 'yer'; v = 25 + ye * 4; y = .14; don = 2; }
        if (!tur && u < 7 && Math.abs(b.z) < 5 && R() < .1 * this.taze(this.gecmis.sut, 'topuk')) { tur = 'topuk'; v = 15; y = .2; }
        if (!tur && u > 7 && u < 17 && s.r > 86 && R() < .12) { tur = 'rabona'; v = 20; eg = Math.sign(b.z || 1) * d * -5; }
      }
      if (!z_ && !hv_ && !bosK && u < 21 && !gk.out && (!tur || tur === 'yer' || tur === 'burun')) {
        // Kaleci yana hareket ediyorsa ters köşedeki boşluğu değerlendir.
        const kayma = kis(gk.vz * .23, -1.2, 1.2);
        const bosluk = kis(gk.z + kayma, -KG, KG);
        if (Math.abs(bosluk) > .65 && Math.sign(z) === Math.sign(bosluk) && R() < .15 + ye*.4) z = -z;
      }
      // Kalecinin ilk adımı ve şut koridoru, aynı pozisyonda farklı bitirişlere izin verir.
      const derinlik=BX-d*b.x;
      if(!z_&&!hv_&&!bosK&&!gk.out&&(!tur||['plase','yer','fuze','burun'].includes(tur))){
        const sec=(tip,p)=>R()<p*this.taze(this.gecmis.sut,tip);
        if(u<15&&derinlik>3&&Math.abs(gk.vz)>1.05&&sec('terskose',.36+this.X(s,'bitir')*.19)){
          tur='terskose'; z=-Math.sign(gk.vz)*KG*(.57+.24*R()); y=.26+R()*.47; v=18+ye*4;
        }else if(u>17&&u<33&&derinlik>12&&sec('dusen',.19+.12*this.X(s,'fuze'))){
          tur='dusen'; y=.64+1.03*R(); v=25+ye*3.8;
        }else if(derinlik>9&&u<23&&acik<4&&sec('sekerek',.15+.075*this.X(s,'bitir'))){
          tur='sekerek'; v=21+ye*4.1;
        }else if(Math.abs(b.z)>3&&derinlik>5&&u<21&&sec('icfalso',.14+.21*this.X(s,'falso'))){
          tur='icfalso'; z=-Math.sign(b.z)*KG*(.64+.2*R()); y=.52+R()*1.22; v=19+ye*3.5;
        }
      }
      if(tur==='terskose'){eg=ust=don=0;}
      if(tur==='icfalso'){eg=d*Math.sign(z-b.z||z||1)*(8+ye*2+this.X(s,'falso'));ust=-1.8;don=0;}
      if(tur==='dusen'){eg=0;ust=-8.2-ye*2;don=1.35;}
      if(tur==='sekerek'){eg=ust=0;don=1.1;y=TR+.09;}
      if (!z_ && !['asirtma','plase','icfalso','terskose','sekerek'].includes(tur)) v *= 1 + .09 * this.X(s, 'fuze');   // sert vuran her sutta sert vurur
      // Topu kaleye birkaç metre kala çime indir. Sekme ve hız kaybı normal fizik üzerinden.
      const pay=tur==='sekerek'&&derinlik>7?kis((acik+1.55)/derinlik,.11,.33):0;
      let w = pay ? this.nisan(d*BX-d*derinlik*pay,z+(b.z-z)*pay,TR+.016,v,0,0) : tur === 'asirtma' && !z_ ? this.asir(d * (bosK === 'zayif' ? BX - 9 : BX), y, z, kis(u / 13, 1, 1.9), 0) : this.nisan(d * BX, z, y, v, eg, ust); if ((!z_ || z_.elle) && !bosK) { const ea = this.n() * 2 * (.034 + .058 * us) * (1 - (Math.abs(s.x * this.d(s.t)) > BX - 13 ? .35 * this.X(s, 'firsat') : 0)) * (['plase','icfalso'].includes(tur) ? .85 - .25 * this.X(s, 'falso') : tur === 'trivela' ? .95 - .3 * this.X(s, 'trivela') : ['fuze','dusen'].includes(tur) ? 1.15 - .3 * this.X(s, 'fuze') : tur === 'vole' || tur === 'rovesata' ? 1 - .28 * this.X(s, 'rov') : 1), ev = this.n() * 2 * (.02 + .046 * us), c = Math.cos(ea), q = Math.sin(ea), h = hyp(w[0], w[2]); w = [w[0] * c - w[2] * q, w[1] + h * ev, w[0] * q + w[2] * c]; }
      if (tur && !z_) animsa(this.gecmis.sut, tur, 5); b.don = don || (ust < 0 ? 2.5 : 0); b.kn = kn; b.kf = 0; this.tsV = z_ && !z_.elle ? this.altn(s, 'duran') : tur === 'trivela' ? this.altn(s, 'trivela') : ['plase','icfalso'].includes(tur) ? this.altn(s, 'falso') : ['fuze','dusen'].includes(tur) ? this.altn(s, 'fuze') : tur === 'asirtma' ? this.altn(s, 'kepce') : tur === 'vole' || tur === 'rovesata' ? this.altn(s, 'rov') : u < 18 ? this.altn(s, 'bitir') : 0; this.vur(s, w, eg, ust, tur, 0, z_);
    }
    vur(s, w, eg, ust, tur, kafa, z_) {
      const b = this.b, T = this.t; this.ist[s.t][0]++; this.birak(s, .5); this.pasH = null; s.ya = Math.atan2(w[2], w[0]); s.yaT = T + .4; b.vx = w[0]; b.vy = w[1]; b.vz = w[2]; b.eg = eg || 0; b.ust = ust || 0; this._yt = -1; this.ivme(s.t, .05); this.sutT = T;
      this.olay('sut', { i: s.i, km:Math.round(3.6*hyp(b.vx,b.vy,b.vz)), kafa: kafa ? 1 : 0, y: s.t, tur: tur || '', ts: kafa ? this.altn(s, 'kafa') : this.tsV || 0, b: this.yerB(), oz: 1, surpriz: tur === 'surpriz' ? 1 : 0, yav: tur === 'rovesata' && this.goster ? .9 : 0 }); this.kaleciPlan(s, z_, 0);
    }
    /* şut çıktı: kaleci nereye, ne zaman, hangi hareketle gidecek */
    kaleciPlan(s, z_, sasti) {
      const b = this.b, T = this.t, R = this.R, gk = this.P[(1 - s.t) * 7]; this.kur = null; if (gk.out || gk.ucus) return; const d = this.d(s.t), c = Object.assign({}, b), gx = gk.x - d * .4; let t = 0, Z = null, Y = 0, tg = 0, zl = null, yl = 0;
      while (t < 2.4 && zl == null) { this.fizik(c, .01); t += .01; if (Z == null && (c.x - gx) * d >= 0) { Z = c.z; Y = c.y; tg = t; } if ((c.x - d * BX) * d >= 0) { zl = c.z; yl = c.y; } } if (zl == null || Z == null) return; const isa = Math.abs(zl) < KG && yl < KY; if (isa) this.ist[s.t][1]++;
      if (!isa && (Math.abs(zl) > KG + .45 || yl > KY + .45)) return;   // dışarı gidene uçmaz, bakar
      const v = hyp(b.vx, b.vz), dz = Z - gk.z, yn = Math.sign(dz) || 1, ad = Math.abs(dz), yk = hyp(ad, Math.max(0, Y - 1.5) * .9), acik = Math.abs(gk.x - d * BX);
      const gr = kis((gk.r - 62) / 32, 0, 1.1) + (this.o.tk[gk.t].eldiven ? .28 : 0) + .16 * this.X(gk, 'refleks') + .3 * this.X(gk, 'delik') + (this.ta(gk.t).kapan ? .48 : 0);
      let perde = 0; for (const p of this.P) if (p !== s && p !== gk && !p.out && p.s) { const u = ((p.x - b.x) * (gk.x - b.x) + (p.z - b.z) * (gk.z - b.z)) / ((gk.x - b.x) ** 2 + (gk.z - b.z) ** 2 || 1); if (u > .1 && u < .9 && Math.abs((p.x - b.x) * (gk.z - b.z) - (p.z - b.z) * (gk.x - b.x)) / (hyp(gk.x - b.x, gk.z - b.z) || 1) < .6) perde++; }   // önü kapalıysa geç görür
      // Ters ayağı üzerinde yakalanmış kaleci itiş için zaman kaybeder.
      const tersAdim=kis(-gk.vz*yn/4,0,1),hizli=kis(gk.vz*yn/4,0,1);
      const tep = .196 + R() * .065 - gr * .055 + .038*tersAdim - .017*hizli + (sasti ? .13 : 0) + (T - (this.kurZ || -9) < 5 ? .075 : 0) + (b.kn ? .035 : 0) + Math.min(2, perde) * .025, sre = Math.max(0, tg - tep), er = Math.max(.6, .8 + Math.min(sre, 1.05) * (EL_HIZ + .25 + gr * 1.7) + this.n() * .3 + .32 * this.X(gk, 'ucan')); let ok = isa && yk <= Math.min(er, 4.2) && Y < 2.9, pay = Math.min(er, 4.2) - yk, sy = 0;
      if (ok && (R() > .95 - Math.max(0, v - 25) * .022 * kis(1.25 - tg, 0, 1) || (pay < .22 && R() < .4))) { ok = false; sy = 1; } if (z_ && z_.kurt != null) { ok = isa && z_.kurt; sy = 0; pay = .6; }   // sy: eli değer ama topu çıkaramaz
      if (!z_ && !ok && !sy && yk - er > .75) return;   // yetişemeyeceği topa boşuna uçmaz
      const yur = Math.min(1.1, Math.max(0, sre - .1) * 3), ay = Math.max(0, ad - yur);   // top gelene kadar yana adımla kapatabileceği yol: çoğu top ayakta alınır
      const ters = z_ && z_.kurt === false && z_.yon != null && z_.yon !== yn, yon = ters ? z_.yon : yn, u0 = hyp(b.x - gk.x, b.z - gk.z);
      const tur = ters ? (Y < .8 ? 'alcak' : 'orta') : acik > 2.6 && u0 < 6.8 && Y < 1.7 && ad < 1.7 ? 'yayil' : ay < .5 ? (Y < .6 ? (v > 25 ? 'ayak' : 'comel') : Y < 1.75 ? 'gogus' : 'yukari') : ay < 1.15 && Y < .6 ? (v > 21 ? 'ayak' : 'comel') : ay < 1.35 && Y >= .6 && Y < 1.8 ? 'yan' : Y >= 1.8 && ay < 1.25 ? 'yukari' : Y < .62 ? 'alcak' : Y < 1.55 ? 'orta' : 'yuksek';
      const tutma = { gogus: .95, comel: .97, yan: .74, yukari: .4, alcak: .56, orta: .48, yuksek: .2, yayil: .25, ayak: 0 }[tur] - Math.max(0, v - 21) * .028, dal = tur === 'alcak' || tur === 'orta' || tur === 'yuksek', tut = ok && pay > .25 && R() < tutma, oz = ok && !tut && v > 16 && ((dal && (yk > 1.9 || pay < .6)) || (tur === 'yayil' && u0 < 5) || (tur === 'ayak' && tg < .3)) ? 1 : 0;
      const tek = !tut && (tur === 'yuksek' || (dal && pay < .5) || (tur === 'yukari' && Y > 2.3)) ? 1 : 0; this.kur = { t: T + tg, ok, sy, gk, tut, oz, yn, Y, Z, isa, tur, tek, yl };
      /* gövde: kalça h yüksekliğinde, el kalçadan en çok 1.1 m uzağa yetişir; kalan yolu gövde alır */
      const h = tur === 'yukari' ? kis(Y - .95, .95, 1.38) : tur === 'yuksek' ? kis(Y - .62, .9, 1.3) : tur === 'orta' ? kis(Y - .2, .5, .95) : tur === 'alcak' ? kis(Y + .06, .28, .45) : .95, kol = Math.sqrt(Math.max(.2, 1.21 - Math.min(1, (Y - h) ** 2))), bas = T + (dal ? Math.max(Math.min(tep, tg - .3), tg - .42, .01) : kis(tep, 0, Math.max(.01, tg - .22)));   // dalış top yaklaşınca başlar, havada süzülmez
      let git_ = 0; if (dal) git_ = ok || sy ? Math.max(.12, ad - kol) : ters ? 1.5 + R() * .8 : kis(Math.min(ad - kol - .32, er - kol), .35, 3); else git_ = kis(ad - (tur === 'yan' ? .75 : tur === 'ayak' || tur === 'yayil' ? .6 : tur === 'yukari' ? .3 : .12), 0, tur === 'yukari' ? 1.3 : yur + .3);
      gk.ucP = { bas0: dal ? T + tep : 9e9, t: bas, tk: T + tg, dz: yon * git_, dx: dal ? -d * Math.min(.35, sre * .5) : 0, z: ok || sy ? Z - gk.z : yon * (git_ + kol), y: ok || sy ? Y : kis(ters ? .5 + R() : Y, .25, 2.4), h, ok, tut, oz, tek, sy, gz: gk.z, yn: yon, ad: dal ? Math.min(.38, git_ * .28) : 0, tur, dur: !dal && tur !== 'yukari' ? 1 : 0 };
    }
    ucur() { for (const t of [0, 1]) { const gk = this.P[t * 7], u = gk.ucP; if (!u) continue; if (this.t < u.t) { if (this.t > u.bas0 && Math.abs(u.dz) - Math.abs(gk.z - u.gz) > .5) gk.z += u.yn * 2.6 * DT; continue; } gk.ucP = null; const T = this.t, kd = gk.z - u.gz, sr = Math.max(.06, u.tk - T); u.z -= kd; u.dz -= kd; const kalk = u.tut ? .8 : u.tur==='kapan'?.48:u.ok?kis(.39+Math.abs(u.dz)*.041-.066*this.X(gk,'refleks'),.32,.55):.61;
      if (!u.dur) { gk.ucus = { t0: T, tk: T + sr, son: T + sr + kalk + (u.tur === 'yukari' ? .1 : .6), kalk: T + sr + kalk, z0: gk.z, x0: gk.x, dz: u.dz, dx: u.dx, tur: u.tur, yn: u.yn }; gk.dur = gk.ucus.son; } else { if (Math.abs(u.dz) > .12) gk.ucus = { t0: T, tk: T + sr, son: T + sr + .28, kalk: T + sr, z0: gk.z, x0: gk.x, dz: u.dz, dx: 0, tur: 'adim', yn: u.yn }; if (u.tur !== 'gogus' || gk.ucus) gk.dur = Math.max(gk.dur, T + sr + .45); }
      this.olay('dal', { i: gk.i, tur: u.tur, sr: r2(sr), z: r2(u.z), y: r2(u.y), h: r2(u.h || .95), ok: u.ok ? 1 : 0, sy: u.sy ? 1 : 0, tut: u.tut ? 1 : 0, tek: u.tek ? 1 : 0, kalk: r2(kalk), yn: u.yn, st: u.dur ? r2(Math.abs(u.dz)) : 0, yav: u.oz ? .9 : 0 }); } }
    kurtar() {
      const k = this.kur, b = this.b, R = this.R; if (!k || this.t < k.t) return; const gk = k.gk, d = this.d(gk.t), T = this.t; this.kur = null; if (!k.ok && !k.sy) return;
      if (hyp(b.z - k.Z, b.y - k.Y) > .8) return;   // top yolda sekti, el boşta kaldı
      b.eg = b.ust = b.kn = 0; this._yt = -1; const kz = Math.max(.15, (b.x + d * BX) * d);   // kale çizgisine kalan yol
      if (k.sy) { this.olay('siyir', { i: gk.i, b: this.yerB() }); b.vx *= .8; b.vz = b.vz * .8 + k.yn * .5; b.vy = kis(b.vy + .8, -3, 1.6); return; }   // parmağını sıyırdı, gidiyor
      this.sonT = gk.t; this.sonP = gk; this.ivme(gk.t, k.oz ? .1 : .03); const v = hyp(b.vx, b.vz), ts = this.altn(gk, k.oz ? 'ucan' : 'refleks') || this.altn(gk, 'refleks'), ol = { i: gk.i, sek: k.tur, tek: k.tek ? 1 : 0, ts };
      const komikK = (this.komik || this.X(gk, 'delik') < 0) && k.tut && R() < (this.X(gk, 'delik') < 0 ? .18 : .1) / this.hv.tut, hata = !komikK && k.tut && R() < .05 / this.hv.tut;
      if (komikK || hata) { if (hata) this.olay('an', { i: gk.i, tur: 'hata', oz: 1 }); else this.olay('komik', { i: gk.i, tur: 'kacirdi' }); this.kendi = gk; b.vx = -d * (2.6 + R() * 2.5); b.vz = this.n() * 2; b.vy = 1.2; gk.kc = gk.dur = T + 1.1; return; }
      if (k.tut && R() < this.hv.tut) { this.olay('kurt', Object.assign(ol, { tut: 1, b: this.yerB() })); this.degis = T; this.sahip = gk; gk.elde = 1; gk.gkN = 0; this.pasH = null; gk.tb = { t: T, x: b.x - gk.x, y: b.y, z: b.z - gk.z, yn: k.yn }; this.al = gk.ucus ? gk.ucus.son + .1 : T + .75; b.vx = b.vy = b.vz = 0; return; }
      this.olay('kurt', Object.assign(ol, { oz: k.oz ? 1 : 0, b: this.yerB() })); gk.kc = T + .6;
      const disari = () => { const vx = Math.max(5, v * .42), t_ = kz / vx; b.vx = -d * vx; b.vz = k.yn * kis((KG + .6 - Math.abs(b.z)) / t_, 2.5, 15); b.vy = kis(b.vy, 0, 2) + R(); }, ustten = () => { const vx = Math.max(4.5, v * .36), t_ = kz / vx; b.vx = -d * vx; b.vz = b.vz * .4 + k.yn * 1.5; b.vy = kis((KY + .55 - b.y) / t_ + G * t_ / 2, 3, 11); };
      if (k.Y > 1.85 && (k.tek || R() < .6) && kz < 4) ustten();   // üst direğin üstünden
      else if (k.tek || (Math.abs(b.z) > KG * .55 && R() < .5 && kz < 3)) disari();   // direğin yanından kornere
      else if (k.tur === 'ayak') { b.vx = d * (4 + R() * 6); b.vz = k.yn * (3 + R() * 8); b.vy = R() * 2.4; }
      else if (k.tur === 'yayil' || k.tur === 'kapan') { b.vx = d * (2.5 + R() * 5); b.vz = this.n() * 9 + k.yn * 2; b.vy = R() * 2.5; }
      else {
        const teknik=kis((gk.r-65)/36+.14*this.X(gk,'refleks'),0,1);
        // İki elle çıkarabiliyorsa ikinci topu en yakın rakipten uzağa sektir.
        let yan=k.yn;
        if(Math.abs(b.z)<1.45 && !k.tek && R()<teknik){
          const sag=this.yakin(b.x+d*3,b.z+5,1-gk.t)[1],sol=this.yakin(b.x+d*3,b.z-5,1-gk.t)[1];
          if(Math.abs(sol-sag)>.7)yan=sag>sol?1:-1;
        }
        b.vx=d*(2.2+v*.12+R()*2.7);b.vz=yan*(3.5+teknik*1.35+R()*5);b.vy=.85+R()*2.2;
      }   // iki elle yana iter
    }

    /* ---------- sahipsiz top: karşılama, kafa, blok ---------- */
    topIsi() {
      const s = this.sahip, b = this.b, T = this.t, R = this.R; if (s) return this.surTop(s); this.topAdim(); this.ucur(); this.kurtar(); if (this.sahip || this.golS || this.cizgiden()) return; const v = hyp(b.vx, b.vz), sut = !!this.kur || T - (this.sutT || -9) < .5 && v > 14; let ad = null, m = 9;
      for (const p of this.P) {
        if (p.out || T < p.kc || T < p.dur || p.ucus) continue; const dx = b.x - p.x, dz = b.z - p.z, u = hyp(dx, dz);
        if (sut && p.s) { const kp_ = this.ta(p.t).kapan; if (p.t !== this.sonT && u < (kp_ ? .68 : .46) && b.y < 1.8) { p.kc = T + .5; if (R() < (kp_ ? .85 : .72) + .12 * this.X(p, 'duvar')) return this.blokla(p); } continue; } if (sut) continue;
        const bek = this.pasH === p, er = !p.s && -this.d(p.t)*b.x >= BX-CX && Math.abs(b.z) <= CZ ? 1.25 : bek ? .95 : this.korE && T < this.korE.t && p.t !== this.korE.y ? (this.korE.git ? 1.5 : this.korE.ek > .2 ? 1 : .75) : this.pasH && p.t !== this.pasH.t ? (this.kur_ && this.kur_.y === this.pasH.t && b.y < 1.2 ? .4 : .6) : .85; if (u > er || b.y > (p.s ? 2.6 + (this.X(p, 'kafa') > .7 ? .4 : this.X(p, 'kafa') > .2 ? .15 : 0) : 2.9)) continue; const w = u - (p.r - 70) * .012 - (p.t !== this.sonT ? .12 * this.X(p, 'kap') : 0) - (bek ? .15 : 0) + (b.y > 1.25 ? this.n() * .5 - (p.tz === 'kafa' ? .22 : 0) - .28 * this.X(p, 'kafa') - (this.o.tk[p.t].kafaci ? .35 : 0) - (p.s < 4 ? .12 : 0) : 0) - (this.korE && T < this.korE.t && p.t !== this.korE.y ? this.korE.ek : 0); if (w < m) { m = w; ad = p; }
      }
      if (!ad) return; const elSerbest = !ad.s && -this.d(ad.t)*b.x >= BX-CX && Math.abs(b.z) <= CZ;
      if (elSerbest && b.y > 1.5 && this.yakin(ad.x, ad.z, 1 - ad.t)[1] < 1.7 && ad.t !== this.sonT) {   // kalabalıkta yumruklar
        const d = this.d(ad.t); this.olay('kurt', { i: ad.i, sek: 'yumruk', yum: 1, b: this.yerB() }); this.sonT = ad.t; this.sonP = ad; this.pasH = null; ad.kc = T + .7; b.eg = b.ust = b.kn = 0; b.vx = d * (9 + R() * 4); b.vz = (Math.sign(b.z) || 1) * (3 + R() * 5); b.vy = 4 + R() * 2; this._yt = -1; return; }
      if (elSerbest && b.y > .35) { this.sahiplen(ad); ad.elde = 1; ad.gkN = 0; ad.tb = { t: T, x: b.x - ad.x, y: b.y, z: b.z - ad.z, yn: Math.sign(b.z - ad.z) || 1 }; this.al = T + .8; this.olay('kurt', { i: ad.i, tut: 1, sakin: 1, b: this.yerB() }); return; }
      /* röveşata: ceza sahasında, topun altında, yıldızlarda daha sık */
      if (ad.s && ad.t === this.sonT && b.y > 1.25 && b.y < 2.35 && b.vy < 2 && Math.abs(b.z) < 9) { const d = this.d(ad.t), uk = hyp(d * BX - b.x, b.z); if (uk < 13 && uk > 4 && b.x * d < BX - 2.5 && R() < (this.o.rz || (ad.r > 86 || ad.tz === 'bitir' ? .25 : .08) + .35 * this.X(ad, 'rov')) && T - (this.rovT || -99) > 45) { this.rovT = T; this.sahip = ad; ad.x += (b.x - d * .3 - ad.x) * .5; ad.z += (b.z - ad.z) * .5; this.sutCek(ad, null, 'rovesata'); ad.dur = T + 1.5; return; } }
      if (b.y > 1.55 && ad.s) {
        if (b.vy > 2.5 && b.y < 2 || T<(this.kafaT||0)) return;
        // İki oyuncu tek yükselişte üst üste kafa vuramaz.
        this.kafaT=T+.19; this._yt=-1; return this.kafa(ad);
      }
      /* tek dokunuş: duvar pası ya da ceza sahasında gelişine vuruş */
      const d = this.d(ad.t), bek = this.pasH === ad || (ad.t === this.sonT), uk = hyp(d * BX - b.x, b.z);
      if (!this.o.kontrol?.insan(ad.t) && ad.s && ad.t === this.sonT && T < (ad.duvar || 0) && ad.duvarK && !ad.duvarK.out && b.y < .6) { const q = this.pasHedef(ad, ad.duvarK, 'ara'); if (q && this.hat(b.x, b.z, q.X, q.Z, 1 - ad.t, 12) < .55) { ad.duvar = 0; const k = ad.duvarK; this.sahip = ad; q.tek = 1; this.pasVer(ad, q); this.olay('verkac', { i: ad.i, k: k.i }); return; } }
      if (!this.o.kontrol?.insan(ad.t) && ad.s && uk < (b.y > .5 ? 16 : 13) && b.x * d > BX - (b.y > .5 ? 15.5 : 13) && b.y < 1.3 && this.hat(b.x, b.z, d * BX, b.z * .2, 1 - ad.t, 60) < .75 && R() < .75) { if (R() < .09) { ad.kc = T + .6; ad.dur = T + .45; this.olay('an', { i: ad.i, tur: 'iska', oz: 1, b: this.yerB() }); return; } this.sahip = ad; return this.sutCek(ad, null, b.y > .5 ? 'vole' : ''); }
      const zor = v * .021 + Math.max(0, b.y - .5) * .12, pc = kis(1.06 - zor + (ad.r - 72) * .007 + .06 * this.X(ad, 'ilk') + .16 * this.X(ad, 'tahta') + (bek ? .14 : -.16), .15, .985);
      if (b.y > .7 && this.pasH && this.pasH.t !== ad.t && this.elleOlur(ad) && Math.abs(b.x) > BX - CX && Math.abs(b.z) < CZ && R() < .06) return this.elle(ad);
      if (R() < pc) { const ilk = this.pasH === ad; this.sahiplen(ad); this.karsila(ad, ilk); } else { b.vx = b.vx * .32 + ad.vx * .3 + this.n() * 4; b.vz = b.vz * .32 + ad.vz * .3 + this.n() * 4; b.vy = Math.min(1.5, b.vy * -.2 + R()); b.eg = 0; ad.kc = T + .32; this.sonT = ad.t; this.sonP = ad; this._yt = -1; this.pasH = null; this.olay('kon', { i: ad.i, tur: 'sek', b: this.yerB() }); }
    }
    karsila(p,hedef) {   // ilk dokunuş: topu yumuşatır, gideceği yöne açar
      if (p.s > 2 && this.t > (this.soloN || 0) && p.x * this.d(p.t) > -12 && this.R() < .025 + (p.tz === 'calim' || p.tz === 'hiz' ? .05 : 0) + (this.huy[p.t] === 'calim' ? .04 : 0)) { this.soloN = this.t + 25; p.soloT = this.t + 4.5; p.calT = 0; }   // tek başına yürür
      const b = this.b, d = this.d(p.t), T = this.t, R = this.R, [rakip, ru] = this.yakin(p.x, p.z, 1 - p.t), gog = b.y > .8, k = ru < 2.2 ? .5 : 1; p.ex = d * .8; p.ez = -Math.sign(p.z) * .2; if (p.vx * p.vx + p.vz * p.vz > 9) { const v = hyp(p.vx, p.vz); p.ex = p.vx / v; p.ez = p.vz / v; }
      if (!gog && rakip && ru < 3.6) {
        const ustalik = kis((p.r - 55) / 48 + .2 * this.X(p, 'ilk'), .1, 1);
        const kac = (1 - ru / 3.6) * (.3 + .55 * ustalik) / Math.max(.4, ru);
        const x = p.ex + (p.x - rakip.x) * kac, z = p.ez + (p.z - rakip.z) * kac;
        const boy = Math.max(.1, hyp(x, z));
        p.ex = x / boy; p.ez = z / boy;
        p.yonT = T + .12;
        this.al = Math.max(T + .12, this.al - .06 * ustalik);
      }
      // Alıcı pas gelmeden omuz üstünden bakar. İki yandaki yarım dönüşün
      // bedelini, rakibin koşusu ve çizgiye kalan mesafe ile birlikte tart.
      let temas=gog?'gogus':'ayak';
      if(hedef&&p.s&&!gog&&p.x*d<BX-4&&hyp(b.vx,b.vz)>3){
        const v=hyp(p.vx,p.vz),yon=p.vx*d,teknik=kis(.16+(p.r-60)/55+this.X(p,'ilk')*.25,.12,1);
        if(ru<1.85&&rakip&&(rakip.x-p.x)*d>.24&&v<3.7){
          // Sırtı dönük santrfor, içeri kat eden rakipten topu uzak ayakta tutar.
          const yan=Math.sign(p.z-rakip.z)||-Math.sign(p.z)||1;
          if(Math.abs(p.z+yan*1.1)<BZ-.32){
            p.ex=-.28*d;p.ez=yan*.96;p.yonT=T+.17;p.bos=ru;
            temas='sakla';
          }
        }else if(v>4.3&&yon>2&&ru>3.8&&Math.abs(p.z)<BZ-2.5){
          p.hizT=Math.max(p.hizT||0,T+.21+.13*teknik);p.bos=ru;
          p.yonT=T+.18;temas='akıt';
        }else if(ru<5.4&&ru>1.54&&v<5.6&&Math.abs(b.vz)>2.6){
          let en=1.82,ac=0;
          for(const a of [-.98,-.52,0,.52,.98]){
            const X=p.x+d*2.58*Math.cos(a),Z=p.z+2.58*Math.sin(a);
            if(Math.abs(Z)>BZ-1)continue;
            let bos=5;
            for(const r of this.P)if(!r.out&&r.t!==p.t)
              bos=Math.min(bos,hyp(X-r.x-r.vx*.33,Z-r.z-r.vz*.33));
            const w=bos-.46*Math.abs(a)+.23*Math.sin(a)*Math.sign(b.vz);
            if(w>en){en=w;ac=a;}
          }
          if(ac){
            const a=ac*(.6+.4*teknik);
            p.ex=d*Math.cos(a);p.ez=Math.sin(a);p.yonT=T+.2;p.bos=en;temas='dönüş';
          }
        }
      }
      const y = b.y; this.olay('kon', { i: p.i, tur: temas, b: this.yerB() }); if (gog) { const v = hyp(p.vx, p.vz); b.vx = p.vx * .9 + p.ex * .7; b.vz = p.vz * .9 + p.ez * .7; b.vy = .4; p.dokT = T + Math.sqrt(2 * (y - TR) / G) + .16; this.al = p.dokT + .02; if (v > 5) p.hk = .7; } else { b.y = Math.min(b.y, .35); const kal = 1.15 - kis((p.r - 55) / 42, 0, 1), sek = kis(hyp(b.vx, b.vz) * .03, 0, .5) * kal, ta = (temas==='sakla'?.245:temas==='akıt'?.396:temas==='dönüş'?.302:.34) + R() * sek * .5; this.dokun(p, ta); const m = (.75 + .25 * k) * (1 + R() * sek * .7); b.vx *= m; b.vz *= m; }
    }
    blokla(p) {
      const b = this.b, T = this.t, R = this.R; if (this.elleOlur(p) && R() < .13) return this.elle(p); this.olay('blok', { i: p.i, b: this.yerB() }); b.eg = b.ust = 0; this._yt = -1; const son = this.sonP, st = this.sonT, d = this.d(st);
      if (this.komik && Math.abs(b.x) > BX - 14 && R() < .3) { this.olay('komik', { i: p.i, tur: 'sektirdi' }); b.vx *= .55; b.vz = this.n() * 4; b.vy = 1.5; this.kendi = p; this.sonT = p.t; this.sonP = p; this.kur = null; return; }
      // Temas normaline göre sıyıran şut yön değiştirir, cepheden gelen geri seker.
      const dx = b.x - p.x, dz = b.z - p.z, mes = Math.max(.01,hyp(dx,dz));
      const nx = dx/mes, nz = dz/mes, nv = b.vx*nx+b.vz*nz, hiz = hyp(b.vx,b.vz);
      if (nv < -.2 && hiz > 2) {
        const esne = .31 + .15 * R();
        b.vx = (b.vx - (1+esne)*nv*nx)*.82;
        b.vz = (b.vz - (1+esne)*nv*nz)*.82;
        b.vy = kis(b.vy*.38 + R()*Math.min(4,hiz*.18),-2,5);
        b.don=b.kn=0; p.kc=T+.42;
        this.kur=null;
        if (b.vx*d > 3 && son && son.t===st) this.kaleciPlan(son,null,1);
        this.sonT = p.t; this.sonP = p;
        if (b.vx*d > 3) this.kendi = p;
        return;
      }
      this.kur = null; const g = this.P[(1 - st) * 7]; g.ucP = null; b.vx = -b.vx * (.12 + R() * .25); b.vz = b.vz * .3 + this.n() * 11; b.vy = 1 + R() * 4; this.sonT = p.t; this.sonP = p; p.kc = T + .4;
    }
    kafa(p) {
      const b = this.b, d = this.d(p.t), T = this.t, R = this.R, u = hyp(d * BX - b.x, b.z), ye = kis((p.r - 55) / 42, 0, 1), us = (1.35 - ye) * (p.tz === 'kafa' ? .72 : 1) * (1 - .24 * this.X(p, 'kafa')) * (this.o.tk[p.t].kafaci ? .65 : 1) * (this.ta(1 - p.t).kapan ? 2.4 : 1); p.dur = T + .3; b.eg = b.ust = 0; this._yt = -1; const uzak = this.ucanK && this.ucanK.i === p.i && T < this.ucanK.t && u < 21 && b.x * d > BX - 21; if (uzak) this.ucanK = null; const hucum = uzak || u < 13.5 && b.x * d > BX - 13; const [rk, ru] = this.yakin(p.x, p.z, 1 - p.t), e = this.olay('kafa', { i: p.i, rk: rk && rk.s && ru < 2.1 ? rk.i : -1, ts: this.altn(p, 'kafa'), b: this.yerB(), oz: hucum || (b.x * d < -BX + 12) ? 1 : 0, yav: hucum ? .7 : 0, uzak: uzak ? 1 : 0 });
      if (hucum) { this.sahip = p; const gk = this.P[(1 - p.t) * 7], z = (gk.z > 0 ? -1 : 1) * KG * (.45 + R() * .35), w = this.nisan(d * BX, z, .5 + R() * 1.2, 14 + R() * 4 + (p.tz === 'kafa' ? 2 : 0) + (uzak ? 6 : 0), 0, 0), ea = this.n() * 2 * (.055 + .1 * us) * (uzak ? .6 : 1), c = Math.cos(ea), q = Math.sin(ea); return this.vur(p, [w[0] * c - w[2] * q, w[1] + this.n() * 3.4 * us, w[0] * q + w[2] * c], 0, 0, '', 1); }
      const geri = b.x * d < -10, q = this.yakin(p.x + d * 8, p.z, p.t, p)[0]; this.sonT = p.t; this.sonP = p; p.kc = T + .45; this.pasH = geri ? null : q; const a = geri || !q ? Math.atan2(this.n() * 10 + b.z * .5, d * 9) : Math.atan2(q.z + q.vz * .6 - b.z, q.x + q.vx * .6 - b.x), v = geri ? 12 + R() * 4 : 8.5; b.vx = Math.cos(a) * v; b.vz = Math.sin(a) * v; b.vy = geri ? 5 : -.5; if (e) e.v = geri ? 1 : 0;
      if (geri && this.korE && this.korE.kon && p.t !== this.korE.y && T < this.korE.t) { const k = [5, 6].map(n => this.P[p.t * 7 + n]).filter(x => !x.out && x !== p).sort((x, y) => y.x * d - x.x * d)[0]; if (k) { const w = this.asir(k.x + k.vx * .9 + d * 2, .8, k.z + k.vz * .9 + this.n() * 1.6, 1.35, 0); b.vx = w[0]; b.vy = w[1]; b.vz = w[2]; this.pasH = k; this.ofs = this.ofsB = null; } }   // kontraya bırakılan ikiliye uzun kafa
    }

    /* ---------- ikili mücadele, faul, kart ---------- */
    mudahale(s) {
      const T = this.t, R = this.R, b = this.b; if (s.elde || !s.s || T < this.al - .12 || s.cal || b.y > 1.2) return;
      for (const p of this.P) {
        if (p.t === s.t || p.out || !p.s || T < p.cd || T < p.dur) continue; const u = hyp(b.x - p.x, b.z - p.z), us = hyp(s.x - p.x, s.z - p.z), v = hyp(p.vx, p.vz), vs = hyp(s.vx, s.vz), k = this.ta(p.t), e = this.en[p.t] / 100, ic = s.x * this.d(s.t) > BX - CX && Math.abs(s.z) < CZ, sert = k.sert * (p.hu === 'agresif' ? 1.7 : p.hu === 'sakin' ? .55 : 1) * this.hk.faul * (this.o.tk[p.t].sert || 1) * (ic ? .5 * this.hk.pen : 1);
        /* omuz omuza: yan yana koşarken güçlü olan öne geçer */
        if (us < 1.05 && v > 3.6 && vs > 3.6 && p.vx * s.vx + p.vz * s.vz > 0 && T > (s.omT || 0)) { s.omT = T + 1.3; const g = (p.r - s.r) * .012 + (p.s < 4 ? .06 : 0) + (p.tz === 'duvar' ? .07 : 0) + .11 * this.X(p, 'duvar') - (s.tz === 'bitir' ? .05 : 0), ok = R() < .34 + g - (this.kur_ && this.kur_.y === s.t ? .16 : 0); this.olay('omuz', { i: p.i, k: s.i, ok: ok ? 1 : 0 }); p.cd = T + .5; if (R() < .05 * sert) return this.faul(p, s, 0, 0); if (ok) { this.ist[p.t][3]++; s.dur = T + .5; this.birak(s, .7); b.vx = p.vx * 1.15; b.vz = p.vz * 1.15; this.sonT = p.t; this.sonP = p; return; } const n = us || 1; p.vx -= (s.x - p.x) / n * 1.6; p.vz -= (s.z - p.z) / n * 1.6; s.hizT = T + .5; continue; }
        const yaklasma = ((b.x-p.x)*p.vx + (b.z-p.z)*p.vz) / Math.max(u,.1);
        const bas=!!(p.hamle>T), kay = !bas && u > 1.3 && u < 2.8 && v > 4 && us > 1.2 && yaklasma > 2.2 && R() < .008 * k.sert; if (!(u < (bas?1.17:.82) || kay)) continue; p.cd = T + .85 + R() * .8;
        const ark = Math.cos(aci(p.a - s.a)) > .6 && ((s.x - p.x) * Math.cos(s.a) + (s.z - p.z) * Math.sin(s.a)) > .2, acik = kis(hyp(b.x - s.x, b.z - s.z) - .75, 0, 1.2), pw = kis(PWB + (bas?.17:0) + acik * .22 + (p.r - s.r) * .012 + (kay ? .08 : 0) - (ark ? .14 : 0) - (1 - e) * .12 + (k.sert - 1) * .15 + (p.tz === 'duvar' ? .07 : 0) - (s.tz === 'calim' ? .05 : 0) + (p.hu === 'agresif' ? .05 : 0) + .1 * this.X(p, 'kap') + .05 * this.X(p, 'duvar') + .05 * this.X(p, 'pres') - .06 * this.X(s, 'ilk') - .09 * this.X(s, 'calim') + .14 * this.X(p, 'kritik') * (s.x * this.d(s.t) > BX - 18 ? 1 : .3) - (this.kur_ && this.kur_.y === s.t ? KUR_AK : 0), .06, .8), pf = ((kay ? .22 : .046) + (ark ? .06 : 0)) * sert * (1 - .25 * this.X(p, 'kap')), z = R(), n = u || 1, fx = (b.x - p.x) / n, fz = (b.z - p.z) / n;
        this.olay(kay ? 'kay' : 'mud', { i: p.i, b: this.yerB() }); p.ya = Math.atan2(fz, fx); p.yaT = T + .4; if (kay) { p.kay = 1; p.a = p.ya; p.vx = fx * 7.6; p.vz = fz * 7.6; p.dur = T + 1.05; } else p.kay = 0;
        if (z < pf) return this.faul(p, s, kay, ark);
        if (z < pf + pw) { this.ist[p.t][3]++; { const k_ = (s.x * this.d(s.t) > BX - 18 && this.altn(p, 'kritik')) || this.altn(p, 'kap') || this.altn(p, 'pres') || this.altn(p, 'duvar'); if (k_) this.olay('tarz', { i: p.i, ts: k_, son: s.x * this.d(s.t) > BX - 15 ? 1 : 0 }); else if (this.gmS) this.olay('tarz', { i: p.i, ts: 0 }); } if (!kay && R() < .5) { this.birak(s, .6); s.dur = T + .35; if (hyp(s.vx, s.vz) > 3) this.yalpa(s, -fx * .6, -fz * .6, .42, 0, p); this.degis = T; this.sahiplen(p); this.dokun(p, .3); } else { this.birak(s, .5); s.dur = T + .32; if (kay && vs > 3) this.yalpa(s, fx * .5, fz * .5, 1.3, 1, p); this.sonT = p.t; this.sonP = p; const a = Math.atan2(fz, fx) + this.n() * 1.2, q = 5 + R() * 5; b.vx = Math.cos(a) * q; b.vz = Math.sin(a) * q; b.vy = R() * 1.5; this._yt = -1; p.kc = T + .2; } return; }
        if (!kay) { p.dur = T + .34; } if (R() < .4) this.olay('gec', { i: s.i, b: this.yerB() });
      }
    }
    faul(p, s, kay, ark) {
      const T = this.t, R = this.R, d = this.d(s.t), ic = s.x * d > BX - CX && Math.abs(s.z) < CZ, u = hyp(d * BX - s.x, s.z), X0 = s.x, Z0 = s.z, cift = kay && R() < .3; if (cift) this.olay('ciftayak', { i: p.i, k: s.i }); this.ist[p.t][2]++; this.birak(s); s.dur = T + 1.5; this.olay('faul', { i: p.i, k: s.i, pen: ic ? 1 : 0 }); let kart = 0; const z = R(); if (z < (.008 + (kay && ark ? .035 : 0) + (cift ? .11 : 0)) * this.hk.kart) kart = 2; else if (z < (.13 + (cift ? .4 : 0) + (kay ? .12 : 0) + (ark ? .07 : 0) + (ic ? .1 : 0)) * this.hk.kart) kart = 1;
      if (kart) this.kartVer(p, kart);
      let agir = 0; if (!s.sakat && R() < (cift ? .34 : kay ? .14 : .025)) { s.sakat = 1; this.olay('sakat', { i: s.i }); agir = s.s && R() < (cift ? .55 : kay ? .15 : 0); if (agir) { s.dur = T + 8.5; this.olay('sedye', { oz: 1, i: s.i, k: p.i }); this.yarali = { i: s.i, x: s.x, z: s.z, t: T + 8 }; } }
      this.pasH = null; this.kur = null; const X = ic ? d * (BX - PN) : kis(X0, -BX + 2, BX - 2), Z = ic ? 0 : Z0, vr = ic || (u < 27 && Math.abs(Z0) < 15 && X0 * d < BX - 9), kim = vr ? this.enIyi(s.t) : this.yakin(X, Z, s.t, s)[0] || s;
      this.olu = { tip: ic ? 'pen' : vr ? 'fk' : 'serbest', x: X, z: Z, y: s.t, kim: agir && kim === s ? this.yakin(X, Z, s.t, s)[0] || s : kim, kur: T + 1.5 + (kart ? 1.1 : 0) + (agir ? 7.5 : 0) };
    }
    kartVer(p, kart) { if (kart === 1) p.sari++; const at = kart === 2 || p.sari > 1; this.olay(at ? 'kirmizi' : 'sari', { i: p.i, iki: kart === 1 && at ? 1 : 0 }); if (at) { p.out = true; p.cik = [p.x * .3, BZ + 4]; } }
    /* ---------- gerçek maç anları ---------- */
    elleOlur(p) { return p.s > 0 && p.t !== this.sonT && !this.seri && !this.golS && !this.olu && this.sonP && this.sonP.t !== p.t; }
    // Top savunmacının eline çarptı: ceza sahasında penaltı, dışında serbest vuruş.
    elle(p) {
      const T = this.t, b = this.b, s = this.sonP, d = this.d(s.t), ic = b.x * d > BX - CX && Math.abs(b.z) < CZ;
      this.olay('el', { i: p.i, k: s.i, y: s.t, pen: ic ? 1 : 0, oz: 1, b: this.yerB() }); this.ist[p.t][2]++;
      if (this.R() < .18 * this.hk.kart) this.kartVer(p, 1);
      p.dur = T + 1.3; p.kc = T + 2; b.vx *= .12; b.vz *= .12; b.vy = Math.min(b.vy, 1); b.eg = b.ust = b.kn = 0; this._yt = -1;
      this.durdur(s.t, ic, b.x, b.z, s);
    }
    durdur(y, ic, x, z, s) {
      const T = this.t, d = this.d(y), X = ic ? d * (BX - PN) : kis(x, -BX + 2, BX - 2), Z = ic ? 0 : kis(z, -BZ + 1, BZ - 1), vr = ic || (hyp(d * BX - x, z) < 27 && Math.abs(z) < 15 && x * d < BX - 9), kim = vr ? this.enIyi(y) : this.yakin(X, Z, y)[0] || s;
      this.sahip = null; this.pasH = this.kur = this.kur_ = this.ofs = this.ofsB = null; this.sutT = -9;
      this.olu = { tip: ic ? 'pen' : vr ? 'fk' : 'serbest', x: X, z: Z, y, kim, kur: T + 2.2 };
    }
    // Ceza sahasında temas arayıp kendini yere bırakır. Hakem yerse penaltı, yemezse sarı kart.
    dalisDene(s, rk, ru) {
      const T = this.t, R = this.R, d = this.d(s.t);
      if (this.seri || this.uz > 5 || !rk || !rk.s || ru > 2.6 || s.x * d < BX - CX || Math.abs(s.z) > CZ - 1 || T < this.al || T < (this.dalN || 0) || (this.dalisT || (this.dalisT = [0, 0]))[s.t] >= 1) return false;
      this.dalN = T + 1.2;
      if (R() > .05 + .08 * Math.max(0, this.X(s, 'calim')) + (s.tz === 'calim' ? .06 : 0)) return false;
      this.dalisT[s.t]++; const ok = R() < kis((.5 + .1 * this.X(s, 'calim')) * this.hk.pen, .2, .75);
      this.birak(s, 1.6); s.dur = T + 1.7; const v = hyp(s.vx, s.vz) || 1; this.b.vx = s.vx / v * 2.5; this.b.vz = s.vz / v * 2.5; this.b.vy = 0;
      this.olay('dalis', { i: s.i, k: rk.i, ok: ok ? 1 : 0, oz: 1, b: this.yerB() });
      if (ok) { this.ist[rk.t][2]++; this.olay('faul', { i: rk.i, k: s.i, pen: 1 }); if (R() < .15 * this.hk.kart) this.kartVer(rk, 1); this.durdur(s.t, true, s.x, s.z, s); }
      else { if (R() < .75) this.kartVer(s, 1); this.durdur(rk.t, false, s.x, s.z, rk); this.olu.tip = 'serbest'; this.olu.kim = rk; }
      return true;
    }
    // Kaleci geçildi, top çizgiye gidiyor: yakındaki savunmacı son anda çıkarır.
    cizgiden() {
      const b = this.b, T = this.t, sg = Math.sign(b.x), kalan = BX - Math.abs(b.x);
      if (this.seri || this.olu || b.y > 1.8 || kalan > 2 || kalan < -.05 || b.vx * sg < 3 || T < (this.cizT || 0) || Math.abs(b.z + b.vz * kalan / Math.abs(b.vx)) > KG - .1) return false;
      const t = sg * this.d(0) > 0 ? 1 : 0, [p, u] = this.yakin(b.x, b.z, t, this.P[t * 7]);
      if (!p || u > 2.4 || T < p.dur) return false;
      this.cizT = T + 1; if (this.R() > .65) return false; this.cizT = T + 25;
      p.x += (b.x - p.x) * .7; p.z += (b.z - p.z) * .7; p.kc = T + .8; p.dur = T + .5;
      b.vx = -sg * (7 + this.R() * 6); b.vz = (Math.sign(b.z) || 1) * (5 + this.R() * 6); b.vy = 3 + this.R() * 3; b.eg = b.ust = b.kn = 0; this._yt = -1; this.kur = null; this.pasH = null; this.P[t * 7].ucP = null; this.sonT = t; this.sonP = p;
      this.olay('an', { i: p.i, tur: 'cizgi', oz: 1, b: this.yerB() }); return true;
    }
    // Orta sahadan deneme ve huyu olmayan topçudan sürpriz uzak şut.
    uzakDene(s, ru) {
      const T = this.t, R = this.R, d = this.d(s.t), x = s.x * d;
      if (this.seri || ru < 1.6 || T < this.al || T < (this.uzakN || 0) || x < -10 || x > BX - 19 || this.b.y > .6 || hyp(this.b.x - s.x, this.b.z - s.z) > 1.05) return false;
      this.uzakN = T + 2.5; const uzakta = BX - this.P[(1 - s.t) * 7].x * d, u = hyp(BX - x, s.z), fz = this.X(s, 'fuze'), sade = fz <= 0 && this.X(s, 'bitir') <= 0 && s.tz !== 'fuze' && s.tz !== 'bitir';
      if (x > -3 && x < 7 && R() < (.0015 + .006 * Math.max(0, fz) + (uzakta > 9 ? .012 : 0))) { this.sutCek(s, null, 'uzaktan'); return true; }
      if (sade && u > 20 && u < 32 && R() < .006 && (this.surT || 0) < T) { this.surT = T + 60; this.surpriz_ = 1; this.sutCek(s, null, 'surpriz'); return true; }
      return false;
    }
    /* ağır sakatlık: iki takımdan yakındakiler başına toplanır; sedyeden sonra yerine taze ama zayıf yedek kenardan girer */
    toplan() {
      const y = this.yarali, s = this.P[y.i];
      if (this.t < y.t) { const L = this.P.filter(p => p !== s && p.s && !p.out && !(this.olu && this.olu.kim === p)).sort((a, b) => hyp(a.x - y.x, a.z - y.z) - hyp(b.x - y.x, b.z - y.z)).slice(0, 6); if (this.t < y.t - 2.5) L.forEach((p, n) => this.git(p, y.x + Math.cos(n * 1.05) * 2.1, y.z + Math.sin(n * 1.05) * 2.1, .7)); return; }
      this.yarali = null; if (s.out) return; s.sakat = 0; s.r0 -= 7; s.kon = 100; s.sari = 0; s.dur = this.t; this.dizYer(s, s.x, BZ - .8); this.kesim(); this.olay('yedek', { oz: 1, i: s.i });
    }
    enIyi(t) { return this.P.filter(p => p.t === t && !p.out && p.s).sort((a, b) => b.r + (b.s > 3 ? 6 : 0) - a.r - (a.s > 3 ? 6 : 0))[0]; }

    /* ---------- çizgiler ve duran toplar ---------- */
    sinir() {
      const b = this.b, T = this.t, R = this.R; if (this.sahip && this.sahip.elde) return;
      const o = this.ofsB; if (o) { if (T - o.z > 3 || (this.sahip && this.sahip !== o.k && this.sahip !== this.pasOnce)) this.ofsB = null; else if (this.sahip === o.k || (T - o.z > .3 && hyp(b.x - o.k.x, b.z - o.k.z) < 1.4 && b.y < 2)) { const p = o.k, y = 1 - p.t; this.ofsB = this.ofs = null; this.olay('ofsayt', { i: p.i, y, x: o.x, px: o.px, pz: o.pz }); this.birak(p); this.pasH = null; this.kur = null; this.olu = { tip: 'serbest', x: kis(p.x, -BX + 2, BX - 2), z: p.z, y, kim: this.yakin(p.x, p.z, y)[0], kur: T + 2.5 }; return; } }
      if (Math.abs(b.x) > BX + TR) {
        const t = b.x > 0 ? 0 : 1, a = Math.abs(b.z), px = Math.sign(b.x); if (a < KG && b.y < KY) return this.gol(t); if (this.sahip) this.birak(this.sahip); this.kur = null; const kor = this.sonT !== t, y = kor ? t : 1 - t;
        if (kor) { const kim = this.sec(t, [4, 3, 5, 6]), sonk = !!this.koz[t] || (this.oyn > this.sure * .955 && this.g[t] <= this.g[1 - t]); this.olay('korner', { y: t, gk: sonk ? 1 : 0, oz: 1 }); this.ivme(t, .05); this.olu = { tip: 'korner', x: px * (BX - .3), z: (Math.sign(b.z) || 1) * (BZ - .3), y: t, kim, kur: T + .9, gk: sonk && !this.P[t * 7].out }; }
        else { this.olay('aut', { y: 1 - t, i: this.sonP ? this.sonP.i : -1, sut: T - (this.sutT || -9) < 2.2 ? 1 : 0 }); this.olu = { tip: 'aut', x: px * (BX - 5), z: 3 * (Math.sign(b.z) || 1), y, kim: this.P[y * 7].out ? this.sec(y, [1, 2, 3]) : this.P[y * 7], kur: T + 1.5 }; }
      } else if (Math.abs(b.z) > BZ + TR) { if (this.sahip) this.birak(this.sahip); this.kur = null; const y = 1 - this.sonT, z = Math.sign(b.z) * (BZ - .1); this.olay('tac', { y }); this.olu = { tip: 'tac', x: kis(b.x, -BX + 2, BX - 2), z, y, kim: this.yakin(b.x, z, y, this.P[y * 7])[0], kur: T + .8 };
        if (b.x * this.d(y) > BX - 25 && R() < (this.g[y] < this.g[1 - y] ? .8 : .6)) { this.olu.uzun = 1; this.olu.kim = this.sec(y, [1, 2, 3]); this.olu.kur = T + 1.1; this.olay('uztac', { oz: 1, y, i: this.olu.kim.i }); } }
    }
    oluAdim() {
      const o = this.olu, T = this.t, b = this.b, d = this.d(o.y), k = o.kim;
      if (!o.at) { this.topAdim(); this.ucur(); if (!(Math.round(T / DT) % 10)) for (const p of this.P) if (!p.out && p.s) { const q = this.yer(p, p.t === o.y); this.git(p, p.x + (q[0] - p.x) * .3, p.z + (q[1] - p.z) * .3, .3); } if (T < o.kur) return; this.dizil(o); return; }
      if (T < o.at) return; b.vx = b.vy = b.vz = 0; if (o.tip === 'korner' && !o.sor && !o.gk && (this.korS || 0) < 3 && (this.o.insan[0] || this.o.insan[1])) { o.sor = 1; this.korS = (this.korS || 0) + 1; this.karar = { tip: 'korner', kim: k.i, y: o.y }; this.dur = 'karar'; return; } if (o.tip === 'fk' || o.tip === 'pen') { this.karar = { tip: o.tip, kim: k.i, y: o.y }; this.olu = null; this.dur = 'karar'; return; }
      this.olu = null; k.dur = 0; this.sonT = o.y; this.al = T; if (o.tip === 'korner') return this.kornerAt(o); if (o.uzun) return this.uzunTac(o);
      if (o.tip === 'tac') return this.kisaTac(o);
      this.sahip = k;
      if (o.tip === 'aut') {
        // Kale vuruşunda top yerde. Baskı yoksa stoper, baskıda ileriye uzun pas.
        this.ofs = this.ofsB = null;
        k.elde = k.gkN = 0;
        let hedef, puan = -Infinity;
        for (const p of this.P) {
          if (!p.s || p === k || p.t !== k.t || p.out) continue;
          const u = hyp(p.x - b.x, p.z - b.z), bos = this.yakin(p.x,p.z,1-k.t)[1];
          const acik = u < 22 && bos > 4 && this.hat(b.x,b.z,p.x,p.z,1-k.t,13) < .35;
          const deger = Math.min(7,bos) + (acik ? 6 : 0) - Math.abs(u - (acik ? 14 : 32)) * .19;
          if (deger > puan && u > 4) {
            puan = deger;
            hedef = { p, X:p.x, Z:p.z, u, v:Math.sqrt(64+6.8*u), ha:!acik, duran:true, tur:acik ? '' : 'degaj' };
          }
        }
        if (hedef) return this.pasVer(k,hedef);
      }
      k.dokT = T + 1; let q = this.pasBak(k); if (!q) { const p = this.sec(o.y, [4, 3, 5, 6]); q = this.pasHedef(k, p, '') || { p, X: p.x, Z: p.z, u: 12, v: 13, ha: true }; } this.pasVer(k, q);
    }
    dizil(o) {   // yeni sahne: herkes duran top yerinde
      const yakin = o.tip === 'tac' && !o.uzun ? this.sec(o.y, [4,3,5,6,1,2].filter(i => i !== o.kim.s)) : null;
      const T = this.t, d = this.d(o.y), k = o.kim, bx = this.b.x; this.topYer(o.x, o.z); this.kur = null; if (o.tip === 'korner') { const L = ['kisa', 'on', 'arka', 'yay', 'orta'].filter(v => !this.gecmis.korner.includes(v)); o.ks = o.gk ? 'orta' : L[Math.floor(this.R() * L.length)]; animsa(this.gecmis.korner, o.ks, 2); }
      for (const p of this.P) {
        if (p.out) continue; let q = p.s ? this.yer(p, p.t === o.y) : [-this.d(p.t) * (BX - .9), kis(o.z * .06, -1, 1)]; const hu = p.t === o.y, s = o.z > 0 ? 1 : -1;
        if (o.tip === 'korner' || o.uzun) { const L = hu ? { 0: o.gk ? [BX - 7, 2] : [-BX + 6, 0], 1: [BX - 10, 3.5], 2: [2, 4], 3: [BX - 14, -3], 4: [BX - 8, -3.5], 5: [BX - 6.5, 2.2], 6: [BX - 8, -.8] } : { 0: [BX - .9, .3], 1: [BX - 5, 1.6], 2: [BX - 5.6, -1.4], 3: [BX - 7.4, .4], 4: [BX - 12, -4], 5: [BX - 9, 4], 6: [6, -4] }; if (hu && o.ks === 'kisa') L[4] = [BX - 8, BZ - 6]; if (hu && o.ks === 'yay') L[4] = [BX - 14, 0]; if (hu && o.ks === 'arka') L[5] = [BX - 7, -5.5]; q = [d * L[p.s][0], L[p.s][1] * s]; }
        else if (o.tip === 'fk') { const X = BX - 8 - (p.s % 3) * 1.6; if (hu && p.s) q = p.s < 3 ? [d * 4, (p.s - 1.5) * 14] : [d * X, (p.s - 4.5) * 4.2]; else if (p.s) q = [d * (X + (p.s < 4 ? 1.2 : -2)), (p.s - 3.5) * 3.2]; }
        else if (o.tip === 'pen') { if (p.s || hu) q = p.s ? [d * (BX - CX - 1.5 - (p.s % 3) * .8), (p.s - 3.5) * 3 + (hu ? 1 : 0)] : q; else q = [d * (BX - .4), 0]; }
        else if (hu ? 0 : hyp(q[0] - o.x, q[1] - o.z) < 7) { const u = hyp(q[0] - o.x, q[1] - o.z) || 1; q = [o.x + (q[0] - o.x) / u * 7, kis(o.z + (q[1] - o.z) / u * 7, -BZ + 1, BZ - 1)]; }
        if (p === yakin) q = [kis(o.x + d * (o.x*d > BX - 9 ? -5 : 5),-BX+2,BX-2),o.z-s*6.5];
        if (p === k) q = o.tip === 'korner' ? [o.x - d * .3, o.z + s * .75] : o.tip === 'fk' || o.tip === 'pen' ? [o.x - d * 3, o.z - d * 1.1] : [o.x - d * .5, o.z + (o.tip === 'tac' ? s * .35 : 0)]; this.dizYer(p, q[0], q[1]); p.a = Math.atan2(o.z - q[1], o.x - q[0]); if (p === k) p.a = Math.atan2(-o.z * .8, d * BX - o.x);
      }
      if (o.tip === 'tac') { this.b.x = k.x + Math.cos(k.a) * .05; this.b.z = k.z + Math.sin(k.a) * .05; this.b.y = 2.12; }   // top başın üstünde, iki elde
      this.kesim(); o.at = T + (o.tip === 'korner' || o.tip === 'tac' ? .9 : o.tip === 'pen' || o.tip === 'fk' ? .5 : .35); if (o.gk) this.gkCik = o.y;
    }
    kisaTac(o) {
      const k = o.kim, b = this.b;
      // Eller çizgiyi geçince bırak. Aynı fizik adımında ikinci bir taç verilmesin.
      b.x = o.x; b.z = o.z - Math.sign(o.z) * .24; b.y = 2.06;
      let p, iyi = -Infinity;
      for (const a of this.P) if (a.t === o.y && a !== k && a.s && !a.out) {
        const u = hyp(a.x - b.x,a.z - b.z);
        const deger = Math.min(this.yakin(a.x,a.z,1-a.t)[1],6) - Math.abs(u-9)*.55;
        if (deger > iyi) { iyi = deger; p = a; }
      }
      if (!p) return this.uzunTac(o);
      const X = kis(p.x + p.vx*.5,-BX+1,BX-1), Z = kis(p.z + p.vz*.5,-BZ+1,BZ-1);
      const u = hyp(X-b.x,Z-b.z), w = this.asir(X,.52,Z,kis(.42+u*.045,.68,1.55),0);
      this.sahip=k; this.birak(k, .85); this.ofs = this.ofsB = null;
      this.pasH=p; this.pasOnce=k; this.pasT=this.t; this.pasX=1;
      [b.vx,b.vy,b.vz] = w;
      this.olay('pas', {i:k.i,k:p.i,uz:0,tur:'kisatac',b:this.yerB()});
    }
    /* uzun taç: atanın gücü ve biraz şans. İyi giderse ceza sahasında kafa topu, kısa kalırsa rakip kapıp kontraya çıkar */
    uzunTac(o) {
      const k = o.kim, d = this.d(o.y), R = this.R, b = this.b, T = this.t, sz = Math.sign(o.z) || 1, h = this.sec(o.y, [5, 4, 6]) || k, z = R() + kis((k.r - 60) / 35, 0, 1) * .3 + .2 * this.X(k, 'uzun'), iyi = z > .72 ? 2 : z > .38 ? 1 : 0;
      let X, Z, Y = 2.05; if (iyi === 2) { X = h.x + d * .6; Z = h.z + sz * .3; } else if (iyi) { X = d * (BX - 8 - R() * 4); Z = this.n() * 5; Y = 1.2; } else { const r = this.yakin(d * (BX - 11), sz * 12, 1 - o.y)[0]; X = r ? r.x : d * (BX - 13); Z = r ? r.z : sz * 12; Y = 1.1; }
      this.sahip = k; this.birak(k, 1); b.y = 2.1; b.x = o.x; b.z = o.z - sz * .25; this.pasH = h; this.pasOnce = k; this.pasT = T; this.pasX = 1; const u = hyp(X - b.x, Z - b.z), w = this.asir(X, Y, Z, kis(.55 + u * .034, .9, 1.45), 0); b.vx = w[0]; b.vy = w[1]; b.vz = w[2]; b.eg = 0; this.ofs = this.ofsB = null;
      this.olay('pas', { i: k.i, k: iyi ? h.i : -1, uz: 1, tur: 'uzuntac', iyi, b: this.yerB() }); if (!iyi) this.degis = T; this.P.forEach(p => { if (p.s && !p.out && p !== k && Math.abs(p.x) > BX - 14) this.git(p, X + this.n() * 3, Z + this.n() * 3, .9); });
    }
    kornerAt(o) {
      if (o.ks === 'kisa') { const k = o.kim, p = this.P[o.y * 7 + 4]; if (p !== k && !p.out) { const q = this.pasHedef(k, p, ''); if (q) { this.sahip = k; this.pasVer(k, q); this.ofs = this.ofsB = null; k.verT = this.t + 2; k.verX = this.d(o.y) * (BX - 5); k.verZ = Math.sign(o.z) * 13; return; } } }
      const k = o.kim, d = this.d(o.y), R = this.R, b = this.b, L = [5, 6, 4, 1].map(s => this.P[o.y * 7 + s]).concat(o.gk ? [this.P[o.y * 7]] : []).filter(p => !p.out && p !== k), h = L.map(p => [p, (p.tz === 'kafa' ? .5 : 0) + this.X(p, 'kafa') * .7 + p.r * .01 + R()]).sort((a, c) => c[1] - a[1]).map(x => x[0])[0] || k, sz = Math.sign(o.z) || 1, X = d * (o.ks === 'on' ? BX - 4.2 - R() : o.ks === 'yay' ? BX - 12 : BX - 5.5 - R() * 3.5), Z = o.ks === 'on' ? sz * (2.6 + R()) : o.ks === 'arka' ? -sz * (3.4 + R() * 1.6) : o.ks === 'yay' ? this.n() * 2 : h.z * .6 + this.n() * 3, eg = (o.ks === 'arka' ? 1 : -1) * sz * d * (4 + R() * 5); this.sahip = k; this.birak(k, 1); this.pasH = h; this.pasOnce = k; this.pasT = this.t; this.pasX = 1; const w = this.asir(X, o.ks === 'yay' ? .9 : 2.05, Z, (o.ks === 'on' ? 1 : o.ks === 'arka' ? 1.3 : 1.15) + R() * .2, eg); b.vx = w[0]; b.vy = w[1]; b.vz = w[2]; b.eg = eg; this.ofs = this.ofsB = null; this.olay('pas', { i: k.i, k: h.i, uz: 1, tur: 'korner', ks: o.ks, b: this.yerB() }); this.P.forEach(p => { if (p.s && !p.out && p !== k && Math.abs(p.x) > BX - 13) this.git(p, X + this.n() * 3, Z + this.n() * 3, .9); });
    }
    gol(t) {
      const s = this.sonP && this.sonP.t === t ? this.sonP : null, rk = this.o.tk[1 - t]; this.kur = null; const kend = !s && this.kendi && this.kendi.t !== t && this.sonP === this.kendi, kk = kend ? 2 : s ? 0 : 1, i = kend ? this.kendi.i : s ? s.i : (this.P.find(p => p.t === t && p.s > 3 && !p.out) || this.P[t * 7 + 5]).i, a = !kk && this.pasOnce && this.pasOnce !== s && this.pasOnce.t === t ? this.pasOnce.i : -1;
      /* VAR: ofsayt çizgisi çok yakınsa bakılır; gerçekten ofsaytsa iptal. Temiz gollerin azı da monitöre gider */
      const of = !kk && this.ofs && this.ofs.t === t && this.ofs.k === s && this.t - this.ofs.z < 5 ? this.ofs : null, inc = of ? (of.sinir ? 'temiz' : 'ofsayt') : rk.var ? 'kart' : this.R() < .05 ? 'temiz' : '', iptal = inc === 'ofsayt' || inc === 'kart' ? 1 : 0, fr = !kk && !inc && this.R() < .05 && this.P[i].s ? 1 : 0;
      if (inc === 'kart') rk.var = 0; if (!iptal) { this.g[t]++; this.mom = t ? -.7 : .7; } this.olay('gol', { y: t, i, a, iptal, inc, ofs: of && inc ? { x: of.x, px: of.px, pz: of.pz } : null, g: this.g.slice(), dk: this.dk(), kk, fr, oz: 1, b: this.yerB() }); if (!iptal && !this.seri) { this.golRuh(t); this.koz = [0, 0]; this.kartGeri(0); this.kartGeri(1); }
      if (fr) { const p = this.P[i]; p.sari++; const at = p.sari > 1; this.olay(at ? 'kirmizi' : 'sari', { i, iki: at ? 1 : 0, fr: 1 }); if (at) p.out = true; }
      this.ofs = this.ofsB = null; this.pasOnce = null; this.kendi = null; this.P.forEach(p => { p.hx = p.x + p.vx * .3; p.hz = p.z + p.vz * .3; p.hk = .4; }); this.golS = { at: this.t + .6 }; this.santraT = 1 - t;
    }
    golSonrasi() { this.basla(this.santraT); }

    /* ---------- net pozisyon kararları ---------- */
    /* v: { x:-1|0|1, y:0|1 } vuranın gözünden */
    /* korner: hücum nereye keseceğini, savunma nasıl duracağını seçer. Doğru tahmin eden savunma topa önce çıkar */
    kornerV() { const R = this.R, y = this.karar ? this.karar.y : 0, kf = [4, 5, 6, 1].some(s => this.X(this.P[y * 7 + s], 'kafa') > .4), L = kf ? ['on', 'arka', 'pen', 'arka', 'yay'] : ['on', 'arka', 'pen', 'kisa', 'yay', 'kisa'], f = this.g[1 - y] - this.g[y]; return { ks: L[Math.floor(R() * L.length)], sv: R() < (f < 0 ? .3 : .12) ? 'kontra' : R() < .5 ? 'adam' : 'alan' }; }
    kararVer(v, kl) { const c = this.karar; if (!c) return; if (c.tip === 'pen') this.kl = kl; if (this.seri) return this.kararVur(v);
      if (c.tip === 'korner') { const o = this.olu; this.karar = null; this.dur = null; if (!o) return; const q = this.kornerV(); v = v || {}; o.ks = KOR_TUT[v.ks] ? v.ks : q.ks; o.sv = ['adam', 'alan', 'kontra'].includes(v.sv) ? v.sv : q.sv; const tut = KOR_TUT[o.ks] === o.sv ? 1 : 0, T = this.t; this.korE = { t: T + (o.sv === 'kontra' ? 7 : 4.5), y: c.y, ek: o.sv === 'kontra' ? .1 : tut ? 1.6 : o.ks === 'kisa' ? .5 : .35, git: tut, kon: o.sv === 'kontra' }; o.at = T + .25; animsa(this.gecmis.korner, o.ks, 2); this.olay('korsec', { y: c.y, i: c.kim, ks: o.ks, sv: o.sv, tut, oz: 1 });
        if (o.sv === 'kontra') { const d = this.d(1 - c.y); [5, 6].forEach((s, n) => { const p = this.P[(1 - c.y) * 7 + s]; if (!p.out) { p.kos = T + 7; this.git(p, d * 6, n ? 9 : -9, 1); p.verT = T + 7; p.verX = d * 9; p.verZ = n ? 9 : -9; } }); } return; } const s = this.P[c.kim]; this.kv = { c, v, t: this.t, x: s.x, z: s.z, s: c.tip === 'karsi' ? .3 : .6 }; this.karar = null; this.dur = null; }
    kararVur(v) {
      const c = this.karar; this.karar = null; this.dur = null; if (!c) return; const s = this.P[c.kim], d = this.d(c.y), R = this.R, ye = kis((s.r - 58) / 36, 0, 1), gk = this.P[(1 - c.y) * 7], gz = kis((gk.r - 62) / 30, 0, 1); let z = v.x * d * KG * (.66 + R() * .2), y = v.y ? 1.75 + R() * .6 : .28 + R() * .4, kay = (v.y ? .14 : .06) * (1.5 - ye) + (c.tip === 'fk' ? .1 : 0);
      if (!v.x) z = this.n() * .5;
      /* kaleci vuruşu okur: köşeye ve yukarı gideni çıkarmak zor, ortaya vurulan kolay */
      let kurt = R() < kis((c.tip === 'pen' ? .39 : c.tip === 'karsi' ? .42 : .5) + (gz - .5) * .26 - (ye - .5) * .22 - (v.y ? .1 : 0) + (v.x ? 0 : .2) - (s.tz === 'bitir' ? .04 : 0) - (c.tip === 'karsi' ? .08 * this.X(s, 'bitir') : .1 * this.X(s, 'duran')) + .08 * this.X(gk, 'refleks') + .14 * this.X(gk, 'delik'), .08, .9); if (gk.out) kurt = false;
      let k = kurt ? v.x : R() < .5 ? v.x : [-1, 0, 1].filter(q => q !== v.x)[R() < .5 ? 0 : 1];
      /* penaltı: yalnız yön önemli. Kaleci doğru tarafa atlarsa alt da üst de çoğunlukla çıkar */
      if (c.tip === 'pen') { k = this.kl && typeof this.kl === 'object' ? this.kl.x : [-1, 0, 1][Math.floor(R() * 3)]; this.kl = null; kurt = !gk.out && k === v.x && R() < kis(.9 + (gz - .5) * .12 - (ye - .5) * .08, .8, .96); }
      if (R() < kay) { kurt = false; if (v.y) y = KY + .35 + R() * .8; else z = (v.x || (R() < .5 ? 1 : -1)) * d * (KG + .35 + R() * .9); }
      s.dur = 0; gk.dur = 0; gk.ucus = null; this.sahip = s; this.sutCek(s, { z, y, v: c.tip === 'fk' ? 24 : c.tip === 'pen' ? 25 : 22, eg: c.tip === 'fk' ? (v.x || (R() < .5 ? 1 : -1)) * -(6 + ye * 4) : 0, tur: c.tip === 'fk' ? 'frikik' : '', kurt, yon: k ? k * d : Math.sign(z - gk.z) || 1 });
    }
    /* seri penaltı: tek vuruş sahnesi */
    penKur(t, s) {
      this.seri = 1; this.temiz(); this.P.forEach(p => { if (p.out) return; this.dizYer(p, p.t * .9 - 1, (p.t ? 1 : -1) * (2 + p.s * 1.3)); p.a = 0; }); const k = this.P[t * 7 + s], g = this.P[(1 - t) * 7]; this.dizYer(k, BX - PN - 3, -1.1); k.a = 0; g.out = false; this.dizYer(g, BX - .4, 0); g.a = Math.PI; this.topYer(BX - PN, 0); this.cik = []; this.tam = []; this.ev = []; this.goster = 1; this.kesim(); this.karar = { tip: 'pen', kim: k.i, y: t };
    }
    /* vuruşu oynat, gol mü döndür */
    penAt(v, kl) { this.kl = kl;
      const y = this.karar.y, s = this.P[this.karar.kim], x0 = s.x, z0 = s.z, b = this.b; let n = 0, gol = 0, bit = 0; const ad = () => { this.t += DT; if (++n % KARE === 0) this.kaydet(); };
      for (let i = 0; i < 32; i++) { const u = (i + 1) / 32; s.x = x0 + (BX - PN - .55 - x0) * u * u; s.z = z0 * (1 - u * u) - .12; ad(); } this.kararVur(v);
      for (let i = 0; i < 90; i++) { if (gol) { this.fizik(b, DT); this.agda(b); } else { this.topAdim(); this.ucur(); this.kurtar(); if (this.sahip) { this.sahip.elde = 1; this.surTop(this.sahip); } } this.kosu(); if (!bit && Math.abs(b.x) > BX + TR) { bit = 1; if (Math.abs(b.z) < KG && b.y < KY) { gol = 1; this.olay('pgol', { y, i: s.i, b: this.yerB() }); } else this.olay('pkac', { y, i: s.i }); } ad(); }
      if (!bit) this.olay('pkac', { y, i: s.i }); this.kaydet(); const c = this.kes_(99); this.cik = []; c.dk = 'Penaltı'; c.dur = 'pen'; c.gol = gol; return c;
    }
    rastV() { if (this.karar && this.karar.tip === 'korner') return this.kornerV(); const z = this.R(); return { x: z < .42 ? -1 : z < .84 ? 1 : 0, y: this.R() < .4 ? 1 : 0 }; }
    rastK() { return 0; }
  }
  kok.MOTOR = { Mac, yorPay, HUY, YEN, YENER, CAL, TAK, DIZ, BX, BZ, KG, KY, CX, CZ, PN, TR, HZ: 1 / (DT * KARE) }; if (typeof module !== 'undefined') module.exports = kok.MOTOR;
})(typeof window !== 'undefined' ? window : globalThis);
