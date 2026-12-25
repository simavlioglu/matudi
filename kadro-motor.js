/* Transfer Gecesi maç motoru: 7'ye 7, gerçek zamanlı futbol benzetimi. Ekransız çalışır.
   Oyunu kuran kısa parçalar üretir, bütün ekranlar aynı bandı oynatır. Takım 0 artı x yönüne hücum eder.
   Sıkıcı orta saha bölümleri banda yazılmaz: motor onları içinden oynar, tehlike doğunca birkaç saniye öncesinden göstermeye başlar. */
(function (kok) {
  const BX = 40, BZ = 26.5, KG = 3.9, KY = 2.75, TR = .2, CX = 13, CZ = 13.5, PN = 10, DT = .02, KARE = 2, G = 9.8, ON = 4.6, PWB = .15;
  const kis = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot, r2 = v => Math.round(v * 100) / 100, aci = a => Math.atan2(Math.sin(a), Math.cos(a));
  /* diziliş: kendi kalesi eksi yönde; h topu varken, s savunurken. Sıra: kaleci, 2 defans, libero, 10 numara, 2 forvet */
  const DZ = { h: [[-34, 0], [-15, -11], [-15, 11], [-7, 0], [5, 2], [15, -13], [15, 13]], s: [[-36.3, 0], [-21, -6.5], [-21, 6.5], [-14, 0], [-6.5, 0], [4, -8], [4, 8]] };
  const DIZ = {
    denge: DZ,
    savunma: { h: [[-34, 0], [-15, -12], [-15, 12], [-11, 0], [1, 0], [10, -11], [14, 10]], s: [[-36.3, 0], [-22, -8], [-22, 8], [-17, 0], [-11, -5], [-9, 6], [3, 5]] },
    orta:    { h: [[-34, 0], [-15, -10], [-15, 10], [-6, 0], [4, 9], [5, -10], [17, 0]], s: [[-36.3, 0], [-21, -6.5], [-21, 6.5], [-14, 0], [-6, 9], [-6, -9], [5, 0]] },
    hucum:   { h: [[-34, 0], [-15, -10], [-15, 10], [-5, 0], [9, 0], [15, -13], [15, 13]], s: [[-36.3, 0], [-21, -6.5], [-21, 6.5], [-14, 0], [-4, 0], [5, -10], [5, 10]] }
  };
  for (const k in DIZ) for (const h in DIZ[k]) DIZ[k][h].forEach(q => { q[0] *= 1.045; q[1] *= 1.07; });   // geniş saha
  const TAK = {
    dengeli: { hat: 0, pres: 1, ileri: 0, hiz: 1, sut: 1, en: .9, sert: 1 }, otobus: { hat: 1, pres: 1, ileri: -4, hiz: 1, sut: 1, en: 1.5, sert: 1 },
    hucum: { hat: 4, pres: 1, ileri: 6, hiz: 1.03, sut: 1.25, en: -2.2, sert: 1.25 }, pres: { hat: 3, pres: 2, ileri: 1, hiz: 1.02, sut: 1, en: -3.4, sert: 1.3 }, kontra: { hat: 0.5, pres: 1, ileri: 3, hiz: 1.01, sut: 1.1, en: .6, sert: 1 }
  };
  const OLUM = { hat: 2, pres: 2, ileri: 8, hiz: 1.05, sut: 1.6, en: -1, sert: 1.5 };
  /* çalım tablosu. cik: çıkış açısı, topA: topun gittiği açı, v: topa verilen hız, tau: yeniden dokunuşa kadar süre, goz: ağır çekime değer */
  const CAL = {
    feyk:    { T: .7, vur: .7, cik: .75, topA: .8, v: 6.8, tau: .5, goz: 0, yol: [[0, .6, 0, 0], [.5, .7, -.08, 0], [.72, .62, .05, 0], [1, .65, .6, 0]], hz: [[0, 2.6, 0], [.22, 2, -2.3], [.5, 1.7, -1.6], [.72, 1.6, 1.6], [1, 2.6, 3.6]] },
    makas:   { T: .74, vur: .74, cik: .72, topA: .74, v: 6.8, tau: .5, goz: 1, yol: [[0, .6, 0, 0], [.75, .62, 0, 0], [1, .66, .5, 0]], hz: [[0, 2.8, 0], [.35, 2.1, -.9], [.7, 1.8, -.7], [1, 2.8, 3.2]] },
    rulet:   { T: .92, vur: .55, cik: .5, topA: .5, v: 6.4, tau: .48, goz: 1, yol: [[0, .6, 0, 0], [.25, .3, .1, 0], [.5, .25, .42, 0], [.78, .5, .5, 0], [1, .8, .38, 0]], hz: [[0, 2.4, .2], [.3, .9, 1.9], [.6, 1.6, 2.7], [1, 4, 1.4]] },
    bacak:   { T: .5, vur: .6, cik: .5, topA: 0, v: 7.6, tau: .85, goz: 1, uz: 1, fr: 4.5, yol: [[0, .6, 0, 0], [.6, .5, 0, 0], [1, 1.35, 0, 0]], hz: [[0, 2.4, 0], [.5, 1.6, .5], [1, 2.6, 3.4]] },
    elastik: { T: .66, vur: .62, cik: .8, topA: .85, v: 7, tau: .48, goz: 1, yol: [[0, .6, 0, 0], [.42, .62, -.62, 0], [.58, .66, -.6, 0], [.85, .6, .35, 0], [1, .65, .65, 0]], hz: [[0, 2.4, 0], [.35, 1.9, -1.8], [.6, 1.5, -.2], [1, 2.6, 3.6]] },
    icecek:  { T: .62, vur: .6, cik: 1.25, topA: 1.3, v: 6.2, tau: .46, goz: 0, yol: [[0, .65, 0, 0], [.42, .75, -.12, 0], [.7, .45, .15, 0], [1, .2, .62, 0]], hz: [[0, 3.8, 0], [.4, 2, -.7], [.7, .5, .8], [1, .3, 3.6]] },
    arkadan: { T: .84, vur: .62, cik: 1.85, topA: 1.9, v: 5.8, tau: .5, goz: 1, yol: [[0, .6, 0, 0], [.45, .55, -.18, 0], [.62, .3, -.12, 0], [.8, -.18, .2, 0], [1, -.32, .68, 0]], hz: [[0, 2.8, 0], [.4, 1.2, -.6], [.7, .1, .3], [1, -.8, 3.2]] },
    kacgoc:  { T: .52, vur: .62, cik: .62, topA: -.42, v: 8.2, tau: .95, goz: 0, uz: 1, fr: 5, yol: [[0, .6, 0, 0], [.6, .6, -.1, 0], [1, 1.2, -.45, 0]], hz: [[0, 3.4, 0], [.55, 2.4, .4], [1, 3.4, 3.8]] },
    topuk:   { T: .76, vur: .6, cik: 0, topA: 0, v: 6, tau: .9, goz: 1, yol: [[0, .55, 0, 0], [.35, .12, 0, 0], [.62, -.28, 0, .05], [.8, -.34, 0, .35], [1, -.12, 0, 1.15]], hz: [[0, 2.8, 0], [.4, 2.2, 0], [.75, 2.6, 0], [1, 4.4, .6]] }
  };
  /* kim kimi yener: güç puanı olarak */
  const YEN = { kontra: { hucum: 4.5, pres: 6 }, hucum: { otobus: 3 }, pres: { dengeli: 3 }, dengeli: { kontra: 2 }, otobus: { kontra: 2 } };

  class Mac {
    /* tk: [{ g:[7 güç], u: kimya, tz:[7 oyun tarzı], son, var, hirs }], taktik: t => ad, insan: [bool, bool] */
    constructor(o) {
      this.hk = o.hakem || { faul: 1, kart: 1, pen: 1 }; this.hv = o.hava || { surt: 1, hiz: 1, tut: 1 }; this.komik = !!o.komik; this.bagli = o.tk.map(k => new Set(k.bag || []));
      this.o = o; this.sure = o.sure || 200; this.R = o.rnd || Math.random; this.t = 0; this.oyn = 0; this.uz = 0; this.g = [0, 0]; this.en = [100, 100]; this.mom = 0; this.P = []; this.ist = [[0, 0, 0, 0], [0, 0, 0, 0]]; this.top0 = [0, 0]; this.net = [0, 0]; this.calS = 0;
      o.tk.forEach((k, t) => k.g.forEach((r, s) => { const r0 = 77 + (r + (k.u || 0) + (k.hirs ? 1.5 : 0) - 77) * 2;   // kadro farkı sahada net hissedilsin
         this.P.push({ i: t * 7 + s, t, s, r: r0, r0, tz: (k.tz || [])[s] || '', x: 0, z: 0, vx: 0, vz: 0, a: t ? Math.PI : 0, hk: .5, dur: 0, cd: 0, kc: 0, sari: 0, out: false, kos: 0, kosT: 0, kon: 100, ex: t ? -1 : 1, ez: 0, dokT: 0, calT: 0, hizT: 0, av: 0, cev: 1 + kis((r - 75) * .004, -.08, .1) + ((k.tz || [])[s] === 'calim' ? .12 : (k.tz || [])[s] === 'hiz' ? .06 : 0) - (s === 1 || s === 2 ? .05 : 0) }); }));
      this.b = { x: 0, y: TR, z: 0, vx: 0, vy: 0, vz: 0, eg: 0, ust: 0 }; this.ev = []; this.tam = []; this.cik = []; this.bt = 0; this.kay = 0; this.goster = 1; this.gosT = 0; this.kesK = 1; this.n_ = 0; this.dur = null; this.basla(this.R() < .5 ? 0 : 1);
    }
    n() { return this.R() + this.R() + this.R() - 1.5; }                 // yaklaşık normal, sapma .5
    d(t) { return this.seri ? 1 : t ? -1 : 1; }                           // seri penaltıda herkes aynı kaleye atar
    /* 80'den sonra geride olan takım her şeyini ileri yığar; arkası boş kalır */
    olumKalim(t) { return !this.seri && this.oyn >= this.sure * 80 / 90 && this.g[t] < this.g[1 - t]; }
    ta(t) { if (this.olumKalim(t)) return OLUM; let k = TAK[this.o.taktik(t)] || TAK.dengeli;
      const ayar = this.o.ince?.(t);
      if (ayar) {
        const [h,d,v]=ayar;
        k={...k,ileri:k.ileri+h*2,hat:k.hat-d*1.6,pres:k.pres*(1+d*.13),hiz:k.hiz*(1+.035*v),sut:k.sut*(1+.09*h),en:k.en-.8*v-.35*Math.max(0,d)-.25*Math.max(0,h)};
      } return this.olumKalim(1 - t) ? Object.assign({}, k, { sut: k.sut * 1.3, ileri: k.ileri + 4 }) : k; }
    dz(t) { return DIZ[this.o.dizilis && this.o.dizilis(t)] || DZ; }
    olay(tip, e) { const q = Object.assign({ t: this.t, tip }, e); this.ev.push(q); return q; }
    yerB() { const b = this.b; return [r2(b.x), r2(b.y), r2(b.z)]; }
    dk() { return this.uz ? '90+' + Math.min(5, 1 + Math.floor(this.uz / 3)) : Math.min(90, Math.floor(this.oyn / this.sure * 90) + 1); }
    oyala(t) { return this.oyn > this.sure * .93 && this.g[t] - this.g[1 - t] === 1; }
    sec(t, L) { for (const s of L) { const p = this.P[t * 7 + s]; if (!p.out) return p; } return this.P[t * 7]; }
    dizYer(p, x, z) { p.x = p.hx = x; p.z = p.hz = z; p.vx = p.vz = 0; p.dur = p.cd = p.kc = 0; p.ucus = p.niyet = p.cal = null; p.elde = 0; p.hk = .5; p.av = 0; p.yuz = 0; }
    topYer(x, z) { Object.assign(this.b, { x, y: TR, z, vx: 0, vy: 0, vz: 0, eg: 0, ust: 0, fr: 0 }); }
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
      const s = this.sahip, b = this.b; if (this.kur || this.karar || this.kv || this.golS || (this.olu && this.olu.tip !== 'aut' && this.olu.tip !== 'tac' && this.olu.tip !== 'serbest')) return 1;
      if (this.ev.length && this.ev.some(e => (e.oz || e.tip === 'faul' || e.tip === 'sut' || e.tip === 'direk' || e.tip === 'sakat' || e.tip === 'komik' || e.tip === 'ofsayt' || e.tip === 'k95') && e.t > this.t - .5)) return 1;
      const h = s ? s.t : this.pasH ? this.pasH.t : -1; if (h < 0) return Math.abs(b.x) > BX - 10; const x = b.x * this.d(h); return x > BX - 11.5 || (this.goster && x > 1) || (this.t - this.degis < 3 && x > 6 && this.sonAdam(1 - h) < x + 5);
    }
    sahne() {   // göster / atla kararı
      if (this.heyecan()) { this.gosTut = Math.max(this.gosTut || 0, this.t + 3); if (!this.goster) { this.goster = 1; this.yayinla(); } } else if (this.goster && this.t > (this.gosTut || 0)) { this.goster = 0; }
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
      this.t += DT; this.oyn += DT; if (this.oyn >= this.sure) this.uz += DT; const T = this.t, b = this.b;
      if (this.golS) { this.fizik(b, DT); this.agda(b); this.kosu(); if (T > this.golS.at) { this.golS = null; this.dur = 'gol'; } return; }
      if (this.kv) { const q = this.kv, p = this.P[q.c.kim], u = kis((T - q.t) / q.s, 0, 1), d = this.d(q.c.y), X = b.x - d * .55, Z = b.z - .12 * d; p.vx = (X - q.x) * 2 * u / q.s; p.vz = (Z - q.z) * 2 * u / q.s; p.x = q.x + (X - q.x) * u * u; p.z = q.z + (Z - q.z) * u * u; p.a = d > 0 ? 0 : Math.PI; if (u >= 1) { this.kv = null; this.karar = q.c; this.kararVur(q.v); } return; }
      if (!(Math.round(T / DT) % 25)) this.yarimSn();
      if (this.sahip) this.top0[this.sahip.t] += DT;
      if (this.olu) this.oluAdim(); else { this.dusun(); this.topIsi(); }
      this.kosu(); if (!this.olu && !this.dur && !this.golS) this.sinir();
      if (this.uz && !this.dur && !this.olu && !this.golS) this.bitisBak();
    }
    /* oyuncu değişikliği: yeni oyuncu dinlenmiş girer */
    degistir(t, s, g, tz) { const p = this.P[t * 7 + s]; if (!p || p.out) return false; p.r0 = p.r = 77 + (g + (this.o.tk[t].u || 0) - 77) * 1.34; p.tz = tz || ''; p.kon = 100; p.sakat = false; p.sari = 0; return true; }
    yarimSn() {
      /* moral konuşması: maçın ortasında enerji dolar */
      if (this.oyn >= this.sure * .5) [0, 1].forEach(t => { if (this.o.tk[t].moral && !(this.moralV || (this.moralV = []))[t]) { this.moralV[t] = 1; this.en[t] = kis(this.en[t] + 15, 0, 100); this.P.forEach(p => { if (p.t === t) p.kon = kis(p.kon + 25, 20, 100); }); } });
      this.en = this.en.map((e, t) => kis(e + this.ta(t).en * .5 * 60 / this.sure, 0, 100)); const s = this.sahip; if (s) { const x = this.b.x * this.d(s.t); this.mom += (s.t ? -1 : 1) * (x > BX - 18 ? .022 : x > 0 ? .007 : 0); } this.mom = kis(this.mom * .988, -1, 1);
      this.P.forEach(p => { this.konGuncelle(p); const tk = this.o.taktik(p.t); p.r = p.r0 + (p.kon - 70) * .03 + (this.olumKalim(p.t) && p.s ? (p.s > 2 ? 6 : -7) : 0) + (this.o.tk[p.t].tarz === tk ? 1.5 : 0) + ((YEN[tk] || {})[this.o.taktik(1 - p.t)] || 0) - (1 - this.en[p.t] / 100) * 7 + (p.t ? -1 : 1) * this.mom * 2.4; });
    }
    ivme(t, v) { this.mom = kis(this.mom + (t ? -v : v), -1, 1); }
    /* oyuncu kondisyonu: hızlı koştukça düşer, yavaşlayınca toplar */
    konGuncelle(p) { if (p.out) return; const v = hyp(p.vx, p.vz), k = 60 / this.sure, takim = (.7 + .6 * (1 - this.en[p.t] / 100)) * (this.o.tk[p.t].kond || 1) * (this.o.tk[p.t].dayan ? .65 : 1); p.kon = kis(p.kon + (v > 4 ? -(v - 4) * .8 * takim * (p.s ? 1 : .4) : (4 - v) * .16) * k, 20, 100); }
    bitisBak() {
      const b = this.b, s = this.sahip, tehlike = this.kur || (s ? b.x * this.d(s.t) > 10 : Math.abs(b.x) > 18);
      if (this.k95 != null) { if (this.uz > this.k95S || (s && s.t !== this.k95)) this.dur = 'bitis'; return; }
      if (tehlike && this.uz < 9) return;
      const t = [0, 1].find(q => this.o.tk[q].son && this.g[q] <= this.g[1 - q]);
      if (t != null) { this.o.tk[t].son = 0; this.k95 = t; this.basla(t); this.k95S = this.uz + 9; const d = this.d(t); this.P.forEach(p => { if (!p.out && p.s) p.x = p.hx = kis(p.x + d * (p.t === t ? 18 : 15), -32, 32); }); this.sahip.x = d * 10; this.b.x = d * 10.7; this.olay('k95', { y: t }); this.dur = 'ara'; return; }
      this.dur = 'bitis';
    }

    /* ---------- top fiziği ---------- */
    fizik(b, dt) {
      const v = hyp(b.vx, b.vz);
      if (b.y > TR + .02 || b.vy > .4) {   // havada: hava direnci, falso, yerçekimi
        const V = hyp(b.vx, b.vy, b.vz), k = .0105 * V * dt; b.vx -= b.vx * k; b.vy -= b.vy * k + G * dt; b.vz -= b.vz * k;
        if (b.eg && v > 1) {
          // Falso yatay hızı döndürür. Hava direnci dışında enerji ekleme.
          const a = b.eg * dt / v, x = b.vx, z = b.vz;
          b.vx = x*Math.cos(a)-z*Math.sin(a); b.vz = z*Math.cos(a)+x*Math.sin(a);
          b.eg *= Math.exp(-.3*dt);
        } if (b.ust) { b.vy += b.ust * dt; b.ust *= 1 - .7 * dt; }
      } else if (v > 0) { const k = Math.max(0, v - ((1.15 + .11 * v) * this.hv.surt + (b.fr || 0)) * dt) / v; b.vx *= k; b.vz *= k; if (b.eg && v > 2) { const e = b.eg * .25 * dt / v, x = b.vx; b.vx -= b.vz * e; b.vz += x * e; b.eg *= 1 - 1.5 * dt; } }
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      if (b.y < TR) { b.y = TR; if (b.vy < -1.1) { const tutus=kis(this.hv.surt,.76,1.24), s = kis(-b.vy * .031*tutus, .032, .22); b.vy = -b.vy * (.60 + (tutus-1)*.14 - Math.min(.12, -b.vy * .008)); b.vx *= 1 - s; b.vz *= 1 - s; b.eg *= .4; b.ust = 0; } else b.vy = 0; }
    }
    direkler(b) {   // yuvarlak direk ve üst çizgi: gerçek sekme
      const s = Math.sign(b.x), dx = b.x - s * BX, R_ = TR + .08; if (Math.abs(dx) > R_ + .05) return 0; let nx = 0, ny = 0, nz = 0, u = 9;
      if (b.y < KY + .05) { const q = Math.sign(b.z) || 1, dz = b.z - q * KG; u = hyp(dx, dz); if (u < R_) { nx = u>1e-7?dx/u:-s; nz = u>1e-7?dz/u:0; } else u = 9; }
      if (u === 9 && Math.abs(b.z) < KG) { const dy = b.y - KY; u = hyp(dx, dy); if (u < R_) { nx = u>1e-7?dx/u:-s; ny = u>1e-7?dy/u:0; } else return 0; } if (u === 9) return 0;
      const vn = b.vx * nx + b.vy * ny + b.vz * nz; if (vn >= 0) return 0; b.vx -= 1.62 * vn * nx; b.vy -= 1.62 * vn * ny; b.vz -= 1.62 * vn * nz; b.eg = b.ust = 0; const it = R_ - u + .01; b.x += nx * it; b.y += ny * it; b.z += nz * it; return -vn;
    }
    agda(b) {   // file yay gibi: topu yumuşakça tutar, geri bırakır, top aşağı süzülür
      const d = Math.abs(b.x) - BX, s = Math.sign(b.x), e = d - 1.35, u = Math.abs(b.z) - KG + TR + .1, y = b.y - KY + TR + .1;
      if (e > 0) { const v = b.vx * s; b.vx -= s * (e * 95 + v * 9) * DT; if (e > 1.05 && v > 0) b.vx *= .5; b.vz *= 1 - 3.5 * DT; b.vy *= 1 - 2.5 * DT; } if (u > 0 && d > 0) { b.vz -= Math.sign(b.z) * (u * 120 + b.vz * Math.sign(b.z) * 8) * DT; b.vx *= 1 - 3 * DT; } if (y > 0 && d > 0) { b.vy -= (y * 120 + Math.max(0, b.vy) * 10) * DT; b.vx *= 1 - 2 * DT; }
    }
    topAdim() {   // hızlı topta küçük adım: direği delip geçmesin
      const b = this.b, n = Math.abs(b.x) > BX - 1.8 ? kis(Math.ceil(hyp(b.vx,b.vy,b.vz)*DT/(TR*.67)),1,10) : 1; for (let i = 0; i < n; i++) { this.fizik(b, DT / n); const v = Math.abs(b.z) < KG + 1 && Math.abs(b.x) > BX - 1 ? this.direkler(b) : 0; if (v > 2) { this.olay('direk', { b: this.yerB(), yav: this.goster && v > 8 ? .7 : 0 }); this.kur = null; this._yt = -1; this.ivme(this.sonT, .06); } }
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
    hizi(p) { const e = (this.en[p.t] + p.kon) / 200, ko = this.o.taktik(p.t) === 'kontra' && this.t - this.degis < 3.2 && this.sonT === p.t ? 1.08 : 1; return (7.1 + (p.r - 60) * .034 + (p.tz === 'hiz' ? .55 : 0)) * (.86 + .14 * e) * this.ta(p.t).hiz * this.hv.hiz * (p.sakat ? .74 : 1) * ko * (this.t < p.hizT ? 1.12 : 1) * (this.sahip === p ? .92 : 1) * (this.o.tk[p.t].isinma && this.oyn < this.sure * .22 ? 1.09 : 1); }
    git(p, x, z, k) { p.hx = x; p.hz = z; p.hk = k == null ? 1 : k; }
    kosu() {
      const T = this.t, L = this.P, b = this.b;
      if (this.komik && !this.olu && this.R() < DT * .02 * (this.hv.surt < 1 ? 2 : 1)) { const p = L[Math.floor(this.R() * 14)]; if (!p.out && p.s && !p.ucus && T >= p.dur && hyp(p.vx, p.vz) > 4.5) { if (this.sahip === p) this.birak(p, 1.2); p.dur = p.cd = T + 1.3; this.olay('komik', { i: p.i, tur: 'kaydi' }); } }
      for (const p of L) {
        if (p.out) { if (p.cik) { p.x += (p.cik[0] - p.x) * .012; p.z += (p.cik[1] - p.z) * .012; } continue; }
        if (p.ucus) { const u = p.ucus; if (T < u.t1) { const k = kis((T - u.t0) / (u.t1 - u.t0), 0, 1); p.z = u.z0 + u.dz * Math.sin(k * Math.PI / 2); p.x = u.x0 + u.dx * k; } else if (T > u.son) p.ucus = null; p.vx = p.vz = 0; continue; }
        /* istenen hız: yan ve geri koşuda tavan düşer */
        let wx = 0, wz = 0, uz = 0; const v0 = hyp(p.vx, p.vz), topta = this.sahip === p, serbest = T >= p.dur;
        if (serbest && p.hx != null) { const dx = p.hx - p.x, dz = p.hz - p.z; uz = hyp(dx, dz); if (uz > .06) { let v = Math.min(this.hizi(p) * p.hk, Math.sqrt(14 * Math.max(0, uz - .06)), uz * 5); if (!topta && !p.yuz) { const c = (dx * Math.cos(p.a) + dz * Math.sin(p.a)) / uz; v = Math.min(v, c > .6 ? 9.9 : c > -.3 ? 5.2 : 4.7); } wx = dx / uz * v; wz = dz / uz * v; } }
        /* kuvvet ikiye ayrılır: boyuna hızlanma/fren ile yanlamasına tutunma. Hızlıyken dönüş yarıçapı büyür */
        if (p.kilit) { if (!p.cal) p.kilit = 0; } else if (!serbest) { const m = (p.kay ? 7.5 : p.sv ? 5 : 9) * DT, k = v0 > m ? (v0 - m) / v0 : 0; p.vx *= k; p.vz *= k; }
        else if (v0 < 1.3) { const ax = wx - p.vx, az = wz - p.vz, a = hyp(ax, az), m = 9.6 * p.cev * DT; if (a > m) { p.vx += ax / a * m; p.vz += az / a * m; } else { p.vx = wx; p.vz = wz; } }
        else { const tx = p.vx / v0, tz = p.vz / v0, bo = wx * tx + wz * tz - v0, yn = wz * tx - wx * tz, it = topta && T < p.hizT ? 1.5 : 1, mb = (bo > 0 ? (9.7 - v0 * .6) * it : 10.8) * p.cev * DT, my = (bo < -v0 * .8 ? 5 : 9.4 - v0 * .12) * p.cev * (topta ? 1.12 : 1) * DT * kis(.55+.45*this.hv.surt,.86,1.1), b_ = kis(bo, -mb, mb), y_ = kis(yn, -my, my)*Math.sqrt(1-.32*(b_/Math.max(mb,.0001))**2); p.vx += tx * b_ - tz * y_; p.vz += tz * b_ + tx * y_; }
        p.x = kis(p.x + p.vx * DT, -BX - 1.2, BX + 1.2); p.z = kis(p.z + p.vz * DT, -BZ - 1.5, BZ + 1.5);
        /* yüzü: yakın mesafede topa döner ve yan yan ya da geri geri gider, uzak hedefe koşarken önüne bakar */
        const v = hyp(p.vx, p.vz); let ha; if (!p.yuz ? (uz > 5.5 || (p.hk > .95 && uz > 2.2) || v > 5.3) : (uz < 3 && v < 4.4)) p.yuz = p.yuz ? 0 : 1; if (topta && !p.elde) ha = v > 1.2 ? Math.atan2(p.vz, p.vx) : Math.atan2(p.ez, p.ex); else if (p.yuz && v > 1.6 && !(p.bakT > T && v < 7)) ha = Math.atan2(p.vz, p.vx); else ha = Math.atan2(b.z - p.z, b.x - p.x); if (p.ya != null && T < p.yaT) ha = p.ya;
        if (serbest || !p.kay) { const m = (p.s ? 9.5 - Math.min(v, 8) * .45 : 11) * (topta ? 1.15 : 1), w = kis(aci(ha - p.a) * 14, -m, m); p.av += kis(w - p.av, -75 * DT, 75 * DT); p.a += p.av * DT; } else p.av = 0; if (p.sv && serbest) p.sv = 0;
      }
      for (let i = 0; i < 14; i++) for (let j = i + 1; j < 14; j++) { const a = L[i], c = L[j]; if (a.out || c.out || a.ucus || c.ucus) continue; const dx = c.x - a.x, dz = c.z - a.z, u = dx * dx + dz * dz, r = .8; if (u < r * r && u > 1e-5) { const q = Math.sqrt(u), nx = dx / q, nz = dz / q, ag = .5 + kis((c.s < 4 ? .08 : 0) - (a.s < 4 ? .08 : 0) + (c.r - a.r) * .004, -.2, .2), s = r - q; a.x -= nx * s * ag; a.z -= nz * s * ag; c.x += nx * s * (1 - ag); c.z += nz * s * (1 - ag); const vn = (c.vx - a.vx) * nx + (c.vz - a.vz) * nz; if (vn < 0) { a.vx += nx * vn * ag * 1.1; a.vz += nz * vn * ag * 1.1; c.vx -= nx * vn * (1 - ag) * 1.1; c.vz -= nz * vn * (1 - ag) * 1.1; } } }
    }

    /* ---------- yerleşim ---------- */
    yer(p, h) {
      const q = this.dz(p.t)[h ? 'h' : 's'][p.s], d = this.d(p.t), k = this.ta(p.t), b = this.b, bx = b.x * d; let x, z;
      if (h) { x = q[0] + bx * .58 + k.ileri * (p.s > 2 ? 1 : .5); z = q[1] + b.z * .16; const bek = (p.s === 1 || p.s === 2) && bx > 4 && b.z * q[1] > 0 && this.bekT > this.t && this.bekI === p.i; if (bek) { x = bx + 9; z = Math.sign(q[1]) * (BZ - 4); } }   // bindiren bek
      else if (p.s === 1 || p.s === 2) { x = this.hatX(p.t); z = q[1] * .85 + b.z * .4; }
      else { x = q[0] + bx * .54 + k.hat; z = q[1] * .85 + b.z * .36; x = Math.min(x, bx + (p.s > 4 ? 9 : 2)); }
      return [d * kis(x, -BX + 3.5, BX - 5), kis(z, -BZ + 1.5, BZ - 1.5)];
    }
    /* savunma çizgisi: iki stoper aynı hizada; topa baskı varken öne çıkar, yokken geri kaçar */
    hatX(t) { const d = this.d(t), b = this.b, bx = b.x * d, s = this.sahip, bos = s && s.t !== t ? this.yakin(s.x, s.z, t)[1] > 3.4 : 0; return kis(bx - 13 + this.ta(t).hat - (bos ? 4 : 0) - Math.max(0, bx) * .28, -BX + 7, 2); }
    xg(x, z, t) { const dx = BX - x * this.d(t), u = hyp(dx, z); if (dx < .4) return 0; const a = Math.atan2(KG * 2 * dx, dx * dx + z * z - KG * KG), ac = a < 0 ? a + Math.PI : a; return kis(.75 * Math.exp(-(u - 6) / 8.5) * Math.min(1, ac / .58), 0, .78); }
    yakin(x, z, t, yok) { let e = null, m = 99; for (const p of this.P) { if (p.t !== t || p.out || p === yok) continue; const u = hyp(p.x - x, p.z - z); if (u < m) { m = u; e = p; } } return [e, m]; }
    hat(x, z, X, Z, t, v) {   // pas yolunun kesilme tehlikesi, 0-1
      const dx=X-x,dz=Z-z,L=hyp(dx,dz);
      if(L<.05||v<=0)return 1;
      let r=0;
      for(const p of this.P){
        if(p.t!==t||p.out)continue;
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
    sonAdam(t) { const d = this.d(1 - t); let m = -99; for (const p of this.P) if (p.t === t && p.s && !p.out) m = Math.max(m, p.x * d); return m; }
    dusun() {
      const T = this.t; if (!(Math.round(T / DT) % 5)) this.plan(); const s = this.sahip;
      if (s) { if (s.niyet) this.niyetIsle(s); else if (s.cal) this.calIsle(s); else if (T >= s.dur) this.oyna(s); } if (this.sahip) this.mudahale(this.sahip);
    }
    plan() {
      const s = this.sahip, b = this.b, T = this.t, h = s ? s.t : this.pasH ? this.pasH.t : -1;
      if (h >= 0 && T > (this.bekN || 0)) { this.bekN = T + 2.2; if (this.R() < .5) { this.bekI = h * 7 + (b.z < 0 ? 1 : 2); this.bekT = T + 4; } }
      for (const t of [0, 1]) {
        const E = this.P.filter(p => p.t === t && !p.out), d = this.d(t), k = this.ta(t), hu = t === h; let kap = null;
        if (!s) {   // sahipsiz top: ilk yetişecek olan gider
          const Y = this.yol(); let m = 99; for (const p of E) { if (T < p.dur - .2 || p.ucus) continue; const v = this.hizi(p), v0 = hyp(p.vx, p.vz); if (!p.s && !(Math.abs(b.x) > BX - CX && b.x * d < 0)) continue; for (const q of Y) if (q[1] < (p.s ? 2.3 : 2.7) && hyp(p.x - q[0], p.z - q[2]) <= v * .92 * q[3] - (v - v0) * .32 + .5) { const w = q[3] + (this.pasH === p ? -.5 : 0) + (p.s ? 0 : .1); if (w < m) { m = w; kap = p; p.kx = q[0]; p.kz = q[2]; } break; } }
          if (this.pasH && this.pasH.t !== t && m > .9 && T < this.pasT + .35) kap = null;
          else if (!kap && E.length > 1) { kap = this.yakin(b.x, b.z, t, E.find(p => !p.s))[0]; if (kap) { const q = Y[Y.length - 1]; kap.kx = q[0]; kap.kz = q[2]; } }
          if (this.pasH && this.pasH.t === t && this.pasH !== kap && !this.pasH.out && this.pasX) { const p = this.pasH, q = Y.find(q => hyp(q[0] - p.x, q[2] - p.z) <= this.hizi(p) * q[3] + .6) || Y[Y.length - 1]; this.git(p, q[0], q[2], 1.02); }
          if (kap) this.git(kap, kap.kx, kap.kz, 1.04);
        }
        const S = E.filter(p => p.s && p !== kap && p !== s).sort((a, c) => hyp(a.x - b.x, a.z - b.z) - hyp(c.x - b.x, c.z - b.z)); let pr = hu ? 0 : s ? k.pres : k.pres - 1; if (s && !s.s) pr = 0;
        const cizgi = this.sonAdam(1 - t);
        E.forEach(p => {
          if (p === kap || p === s || (p === this.pasH && !s)) return; if (!p.s) return this.kaleci(p, hu); const q = this.yer(p, hu), uz = hyp(q[0] - p.x, q[1] - p.z);
          if (!hu) {
            const n = S.indexOf(p);
            if (n < pr && s) { const kx = -d * BX - s.x, kz = -s.z * .8, u = hyp(kx, kz) || 1, w = hyp(p.x - s.x, p.z - s.z), ta = Math.min(.5, w / 11), ar = n ? 3.2 : w > 5 ? 1.8 : 1.05; return this.git(p, s.x + s.vx * ta + kx / u * ar, s.z + s.vz * ta + kz / u * ar, w > 3.5 ? 1.02 : .9); }   // basan oyuncu kale ile topun arasına girer
            if (n === pr && s && b.x * d < 6) return this.git(p, b.x + (-d * BX - b.x) * .28, b.z * .72, .85);                 // arkasını kollayan
            /* adam paylaş: bölgesindeki rakibin kale tarafında dur; stoperler çizgiyi bozmaz */
            let a = null, m = 10; for (const o of this.P) { if (o.t === t || o.out || !o.s || o === s) continue; const w = hyp(o.x - q[0], o.z - q[1]) - (o.x * -d > 18 ? 3 : 0); if (w < m && !E.some(y => y !== p && y.adam === o && y.s < p.s)) { m = w; a = o; } } p.adam = a;
            if (a) { const yk = a.x * -d > 17, w = p.s < 4 ? (yk ? .75 : .3) : .22; if (p.s > 2 || yk || a.x * -d > -q[0] * d + 1) q[0] += (a.x - d * 1.2 - q[0]) * w; q[1] += (a.z * .92 - q[1]) * (p.s < 4 ? .42 : .2); }
            const u = hyp(q[0] - p.x, q[1] - p.z); return this.git(p, q[0], q[1], u > 6 ? .98 : u > 2.5 ? .76 : .55);
          }
          p.adam = null; const yk = S.indexOf(p); if (s && s.s && yk < 3 && p.s < 5 && !(this.bekT > T && this.bekI === p.i)) {   // topa en yakınlar üçgen kurar: biri önde çaprazda, biri yanda, biri arkada güvence
            const on = (p.x - s.x) * d > 1, ya = Math.sign(p.z - s.z) || 1, ac = on ? .75 : 2.25, L_ = on ? 10.5 : 9, w = yk ? .4 : .6; q[0] += (s.x + d * Math.cos(ac) * L_ - q[0]) * w; q[1] += (kis(s.z + ya * Math.sin(ac) * L_, -BZ + 2, BZ - 2) - q[1]) * w; }
          const yildiz = p.tz === 'bitir' || p.tz === 'hiz';
          /* topsuz hücum: forvetler savunma arkasına koşar, ötekiler pas açısı arar */
          if (T < p.verT) return this.git(p, p.verX, p.verZ, 1.05);   // verkaç koşusu
          if (p.s > 3 && T > p.kos && s && T > this.al) { if (this.R() < (yildiz ? .5 : .32)) { p.kos = T + 2.4 + this.R() * 1.6; p.kosZ = kis(p.z * .55 + this.n() * 7, -13, 13); p.kosT = T + 1.7; } else { p.kos = T + .6; } }
          if (p.s > 3 && T < p.kosT && s) return this.git(p, d * kis(Math.max(cizgi + 7, p.x * d + 4), -5, BX - 5.5), p.kosZ, 1.03);
          if (p.s > 3) q[0] = d * Math.min(q[0] * d, Math.max(cizgi - .6, b.x * d - 1));   // ofsaytta bekleme
          if (p.yerT > T && p.yerH === h && hyp(q[0] - p.yerQ[0], q[1] - p.yerQ[1]) < 5.5) { const u = hyp(p.yerS[0] - p.x, p.yerS[1] - p.z); return this.git(p, p.yerS[0], p.yerS[1], u > 7 ? .92 : u > 3 ? .68 : .42); }
          let iyi = null, m = -9; for (let i = 0; i < 5; i++) { const X = q[0] + (i ? this.n() * 7 : 0), Z = kis(q[1] + (i ? this.n() * 8 : 0), -BZ + 1.5, BZ - 1.5), o = this.yakin(X, Z, 1 - t)[1], w = Math.min(o, 6) * .2 - hyp(X - q[0], Z - q[1]) * .05 - (s ? this.hat(s.x, s.z, X, Z, 1 - t, 15) * .6 : 0) - hyp(X - p.x, Z - p.z) * .025 - (p.s > 3 && X * d > cizgi ? .5 : 0); if (w > m) { m = w; iyi = [X, Z]; } }
          p.yerS = iyi; p.yerQ = q.slice(); p.yerH = h; p.yerT = T + .9 + this.R() * .7; const u = hyp(iyi[0] - p.x, iyi[1] - p.z); this.git(p, iyi[0], iyi[1], u > 7 ? .92 : u > 3 ? .68 : .42);
        });
      }
    }
    kaleci(p, hu) {
      const d = this.d(p.t), b = this.b, gx = -d * BX, u = hyp(b.x - gx, b.z); if (p.ucus) return; const s = this.sahip;
      if (this.kur && this.kur.gk === p) { const q = p.ucP; if (q) { p.yaT = this.t + .1; p.ya = Math.atan2(b.z - p.z, b.x - p.x); return this.git(p, p.x, q.gz + q.yn * q.ad, .55); } return this.git(p, p.x, p.z, .3); }
      if (s && s.t !== p.t && s.x * -d > BX - 15 && Math.abs(s.z) < 11) { let bos = 1; for (const q of this.P) if (q.t === p.t && q.s && !q.out && (q.x - s.x) * -d > -.3 && hyp(q.x - s.x, q.z - s.z) < 9 && Math.abs(q.z - s.z * .7) < 3.4) bos = 0; if (bos) return this.git(p, gx + (s.x - gx) * .42, s.z * .42, .95); }   // karşı karşıya: açıyı kapatır
      if (this.gkCik === p.t) return this.git(p, d * 30, 1, 1.1);
      const o = hu ? kis(u * .2, 2, 11) : kis((u - 9) * .16 + .9, .9, 6.5); this.git(p, gx + (b.x - gx) / u * o, b.z / u * o * 1.05, u < 26 ? .62 : .45);
    }

    /* ---------- topla oynayan ---------- */
    birak(s, kc) { this.sahip = null; this.sonT = s.t; this.sonP = s; s.kc = this.t + (kc || .4); s.elde = 0; s.niyet = null; s.cal = null; s.kilit = 0; s.uzT = 0; this.b.fr = 0; this._yt = -1; }
    sahiplen(p) { if (p.t !== this.sonT) this.degis = this.t; if (this.pasH && this.pasH.t !== p.t && p.s) this.olay('kes', { i: p.i }); this.sahip = p; this.sonT = p.t; this.sonP = p; this.pasH = null; this.al = this.t + .2 + this.R() * .14; p.yonT = 0; p.elde = 0; p.niyet = null; p.cal = null; p.dokT = this.t + .22; this.b.eg = this.b.ust = this.b.fr = 0; p.uzT = 0; this.gkCik = null; this._yt = -1; }
    /* ayakla itme: top tau saniye sonra yine ayağının önünde olsun */
    dokun(s, tau, ses) {
      const b = this.b, R = this.R, v = hyp(s.vx, s.vz), hs = this.hizi(s) * s.hk, sp = kis(v + 5 * tau, 0, hs), or = (v + sp) / 2, ex = s.ex, ez = s.ez, ha = (1.25 - kis((s.r - 55) / 42, 0, 1)) * (s.tz === 'calim' ? .6 : 1), on = .55 + or * .035, a = Math.atan2(ez, ex) + this.n() * .11 * ha;
      const fx = s.x + s.vx * tau * .35 + ex * or * tau * .65 + Math.cos(a) * on - b.x, fz = s.z + s.vz * tau * .35 + ez * or * tau * .65 + Math.sin(a) * on - b.z, u = hyp(fx, fz); b.fr = tau > .33 ? 2 + (tau - .33) * 8 : 0; let w = (u + .5 * (1.15 + .11 * u / tau + b.fr) * tau * tau) / tau; w *= 1 + this.n() * .08 * ha;
      if (ses && tau > .38 && R() < .05 * ha * (v > 5.5 ? 1.5 : 1)) { w *= 1.16 + R() * .16; tau += .14; }   // top ayaktan fazla açıldı
      if (u > .02) { b.vx = fx / u * w; b.vz = fz / u * w; } b.vy = 0; b.eg = b.ust = 0; s.dokT = this.t + tau; this._yt = -1; if (ses && v > 1.6) this.olay('dok', { i: s.i, b: this.yerB() });
    }
    surTop(s) {   // top yürütme: temaslar arasında top gerçekten yuvarlanır
      const b = this.b, T = this.t; if (s.elde) { const c = Math.cos(s.a), q = Math.sin(s.a), yt = s.ucus ? Math.sign(s.ucus.dz) * kis((s.ucus.son - T) / .35, 0, 1) * 1.05 : 0; b.x += (s.x + c * .4 - b.x) * .22; b.z += (s.z + q * .4 + yt - b.z) * .22; b.y += ((s.ucus && s.ucus.son - T > .25 ? .42 : 1.2) - b.y) * .13; b.vx = b.vy = b.vz = 0; return; }
      if (s.cal) return; this.topAdim(); if (this.sahip !== s) return; const u = hyp(b.x - s.x, b.z - s.z); if (u > (T < (s.uzT || 0) ? 5 : 2.7)) return this.birak(s, .05);
      if (T >= s.dokT && u < 1.05 && b.y < .55 && !s.niyet) { const v = hyp(s.vx, s.vz), don = v > 1 ? (s.vx * s.ex + s.vz * s.ez) / v : 1, bask = this.yakin(s.x, s.z, 1 - s.t)[1]; this.dokun(s, don < .5 ? .26 : bask < 2 ? .3 : v > 6 ? .7 : v > 4.4 ? .56 : bask < 3.5 ? .36 : .44, 1); }
    }
    oyna(s) {
      const T = this.t, d = this.d(s.t), k = this.ta(s.t), R = this.R, b = this.b, [rk, ru] = this.yakin(s.x, s.z, 1 - s.t);
      if (!s.s) return this.gkOyna(s);
      const oy = this.oyala(s.t) && s.x * d > 0, cizgi = this.sonAdam(1 - s.t);
      if (T >= (s.yonT || 0)) {   // sürüş yönü: kaleye doğru, önündeki rakipten kaçarak
        s.yonT = T + .2; let iyi = null, m = -99; const hx = oy ? d * (BX - 3) : d * BX, hz = oy ? (Math.sign(s.z) || 1) * (BZ - 2.5) : s.x * d > 12 ? 0 : s.z * .75, ga = Math.atan2(hz - s.z, hx - s.x); if (oy && !this.oyD) { this.oyD = 1; this.olay('oyala', { i: s.i, oz: 1 }); }
        for (let i = -5; i <= 5; i++) { const a = ga + i * .34, X = s.x + Math.cos(a) * 5, Z = s.z + Math.sin(a) * 5; if (Math.abs(Z) > BZ - .9 || Math.abs(X) > BX - .9) continue; let o = 9; for (const p of this.P) if (p.t !== s.t && !p.out && T >= p.dur) o = Math.min(o, hyp(p.x + p.vx * .3 - X, p.z + p.vz * .3 - Z), hyp(p.x + p.vx * .15 - (s.x + X) / 2, p.z + p.vz * .15 - (s.z + Z) / 2) + .4); const w = Math.min(o, 5) * .46 - Math.abs(i) * .15 - Math.abs(aci(a - Math.atan2(s.ez, s.ex))) * .16 + R() * .1; if (w > m) { m = w; iyi = [Math.cos(a), Math.sin(a), o]; } }
        if (iyi) { s.ex = iyi[0]; s.ez = iyi[1]; s.bos = iyi[2]; } else { s.ex = d; s.ez = -Math.sign(s.z) * .4; s.bos = 1; }
      }
      const acik = s.bos > 3.4; this.git(s, b.x + s.ex * 1.6, b.z + s.ez * 1.6, T < s.hizT ? 1.08 : acik ? 1 : ru < 2.4 ? .8 : .72); if (T < this.al || T < (s.dusT || 0) || b.y > .7) return; s.dusT = T + .14 + R() * .1;
      const u = hyp(d * BX - s.x, s.z), x = this.xg(s.x, s.z, s.t), bk = this.hat(s.x, s.z, d * BX, s.z * .1, 1 - s.t, 60);
      /* net pozisyon: önünde kaleciden başka kimse yok, seçim ekrana gelir */
      if (u < 19 && u > 8 && Math.abs(s.z) < 11 && this.net[s.t] < 2 && (this.o.insan[s.t] || (this.o.insan[1 - s.t] && R() < .3)) && this.uz < 8) { let bos = true; for (const p of this.P) if (p.t !== s.t && p.s && !p.out && (p.x - s.x) * d > -.6 && Math.abs(p.z - s.z * (1 - kis((p.x - s.x) * d / (BX - s.x * d), 0, 1))) < 2.8) bos = false; if (bos && ru > 1.3) { this.net[s.t]++; this.dokun(s, .3); this.karar = { tip: 'karsi', kim: s.i, y: s.t }; this.dur = 'karar'; return; } }
      let sut = u < 31 ? (x * 3.3 + .42 - Math.max(0, u - 17) * .014 + (u > 18 && bk < .5 && R() < .16 ? .3 : 0) + (u > 19 ? (s.tz === 'fuze' ? .2 : -.04) : 0)) * k.sut * (1 - bk * .5) + (u < 11 ? .3 : 0) + (s.tz === 'bitir' ? .08 : 0) + .3 : -1; if (ru < 1.5) sut += .05; if ((this.uz || this.oyn > this.sure * .92) && u < 27 && !oy) sut += .35; if (oy) sut -= .5;
      const pas = this.pasBak(s), sur = .5 + Math.min(s.bos, 5) * .055 - (ru < 1.8 ? .2 : 0) - (s.x * d > BX - 7 ? .3 : 0) + (s.tz === 'calim' || s.tz === 'hiz' ? .08 : 0) + (oy ? .3 : 0);
      if (sut > .3 && sut + R() * .15 > Math.max(pas ? pas.w : 0, sur)) { this.dokun(s, .3); s.niyet = { tip: 'sut', t: T + .3 }; s.ya = Math.atan2(-s.z * .8, d * BX - s.x); s.yaT = T + .75; return; }
      /* çalım: önü kapalıysa, adamla burun buruna */
      if (rk && rk.s && ru > 1.5 && ru < 3.1 && T > s.calT && T >= rk.dur && !oy) { const c = ((rk.x - s.x) * s.ex + (rk.z - s.z) * s.ez) / ru, ger = ((rk.x - s.x) * d) / ru; if ((c > .35 || ger > .5) && R() < .24 + (s.tz === 'calim' ? .4 : 0) + Math.max(0, s.r - 76) * .012 + (s.s > 3 ? .1 : 0)) return this.calBasla(s, rk); }
      if (pas && pas.w + R() * .12 > sur && T - this.al > .1) { const w = pas.tur === 'orta' || pas.uz ? .26 : pas.tek ? .08 : .17; this.dokun(s, Math.max(.14, w)); s.niyet = { tip: 'pas', t: T + w, q: pas }; s.ya = Math.atan2(pas.Z - s.z, pas.X - s.x); s.yaT = T + w + .3; }
    }
    niyetIsle(s) {   // ayak geri çekilirken top yanına yuvarlanır; temas anında vurulur
      const n = s.niyet, T = this.t, b = this.b, u = hyp(b.x - s.x, b.z - s.z); this.git(s, b.x - Math.cos(s.ya || 0) * .35, b.z - Math.sin(s.ya || 0) * .35, .62); if (T < n.t) return; if (u > 1.15 || b.y > .9) { if (T > n.t + .3) { s.niyet = null; s.dokT = T; } return; }
      s.niyet = null; if (n.tip === 'sut') return this.sutCek(s); const q = this.pasHedef(s, n.q.p, n.q.tur) || n.q; q.tur = n.q.tur; this.pasVer(s, q);
    }
    /* ---------- çalım ---------- */
    /* Her hareketin kendi süresi ve top yolu var. yol: [0-1 an, ileri, yana (çıkış tarafı artı), yükseklik] gövdeye göre; hz: [an, ileri hız, yana hız]; vur: ayağın topa değdiği an */
    calBasla(s, rk) {
      const T = this.t, R = this.R, d = this.d(s.t), usta = s.tz === 'calim' || s.r > 86, sans = kis(.51 + (s.r - rk.r) * .014 + (s.tz === 'calim' ? .16 : 0) - (rk.tz === 'duvar' ? .12 : 0), .15, .85), ok = R() < sans;
      const ax = rk.x - s.x, az = rk.z - s.z, u = hyp(ax, az) || 1, kanat = Math.abs(s.z) > 9, L = ['feyk', 'makas', 'icecek', 'kacgoc']; if (usta) { L.push('makas', 'rulet', 'bacak', 'elastik', 'arkadan', 'rulet'); if (u > 1.3 && ok) L.push('topuk'); } else if (s.r > 78) L.push('rulet', 'bacak', 'arkadan'); if (kanat) L.push('icecek', 'icecek');
      let son = this.sonCal, tur = L[Math.floor(R() * L.length)]; if (tur === son) tur = L[Math.floor(R() * L.length)]; if (this.o.cz) tur = this.o.cz; this.sonCal = tur; const C = CAL[tur];
      let yan = Math.abs(s.z) > BZ - 5 || tur === 'icecek' ? Math.sign(ax * -s.z) || 1 : R() < .5 ? 1 : -1; const oz = ok && s.x * d > -14 && this.calS < 4 && (T - (this.calZ || -99) > 9) && (C.goz || R() < .4); if (oz) { this.calS++; this.calZ = T; }
      const TT = C.T * (tur === 'makas' && usta ? 1.45 : 1), z = R(), sv = !ok ? '' : oz ? (z < .4 ? 'dus' : z < .7 ? 'kay' : 'sende') : z < .5 ? 'ters' : z < .85 ? 'sende' : 'kay';
      s.calT = T + 2.6; s.cal = { t0: T, T: TT, t: T + TT, ok, rk, yan, ux: ax / u, uz: az / u, tur, C, sv, b0: [this.b.x - s.x, this.b.z - s.z], v0: hyp(s.vx, s.vz) }; this.b.fr = 0; s.ya = Math.atan2(az, ax); s.yaT = T + TT * .9;
      this.olay('cal', { i: s.i, k: rk.i, tur, ok: ok ? 1 : 0, oz: oz ? 1 : 0, yan, yav: oz ? r2(Math.min(TT * 2.1, 1.4)) : 0, T: r2(TT), sv, cift: TT > C.T ? 1 : 0, ac: Math.round(s.ya * 57.3) }); rk.cd = T + TT + .3;
    }
    calIsle(s) {
      const c = s.cal, T = this.t, b = this.b, rk = c.rk, q = kis((T - c.t0) / c.T, 0, 1), nx = -c.uz * c.yan, nz = c.ux * c.yan, ara = (Y, n) => { let i = 0; while (i < Y.length - 2 && q > Y[i + 1][0]) i++; const A = Y[i], B = Y[i + 1], k = kis((q - A[0]) / (B[0] - A[0] || 1), 0, 1), y = k * k * (3 - 2 * k); return A[n] + (B[n] - A[n]) * y; };
      /* gövde: belirlenen hızlara yumuşakça oturur */
      const gi = 1 - Math.exp(-DT * 11), ara_ = (rk.x - s.x) * c.ux + (rk.z - s.z) * c.uz, vi = ara(c.C.hz, 1) * (q < c.C.vur ? kis((ara_ - .95) / .7, .15, 1) : 1), vy = ara(c.C.hz, 2); s.vx += (c.ux * vi + nx * vy - s.vx) * gi; s.vz += (c.uz * vi + nz * vy - s.vz) * gi; this.git(s, s.x + s.vx * .4, s.z + s.vz * .4, .7); s.kilit = 1;
      const I = ara(c.C.yol, 1), Y = ara(c.C.yol, 2), H = ara(c.C.yol, 3), w = kis(q / .22, 0, 1), X = s.x + c.b0[0] * (1 - w) + (c.ux * I + nx * Y) * w, Z = s.z + c.b0[1] * (1 - w) + (c.uz * I + nz * Y) * w; b.vx = (X - b.x) / DT; b.vz = (Z - b.z) / DT; b.vy = 0; const hz = hyp(b.vx, b.vz); if (hz > 11) { b.vx *= 11 / hz; b.vz *= 11 / hz; } b.x += b.vx * DT; b.z += b.vz * DT; b.y = Math.max(TR, H + TR); this._yt = -1;
      /* savunmacı: yemi yer, sahte tarafa ağırlığını verir */
      if (q < c.C.vur) { const e = c.ok ? kis((q - .12) / .4, 0, 1) : .15; this.git(rk, s.x + c.ux * 1.95 - nx * e * 1.25, s.z + c.uz * 1.95 - nz * e * 1.25, 1); rk.ya = Math.atan2(s.z - rk.z, s.x - rk.x); rk.yaT = T + .1; }
      else if (!c.vr) {
        c.vr = 1; if (!c.ok) { s.cal = null; s.kilit = 0; b.y = TR; this.olay('mud', { i: rk.i, b: this.yerB() }); rk.cd = 0; this.birak(s, .7); s.dur = T + .4; this.degis = T; this.ist[rk.t][3]++; this.sahiplen(rk); this.dokun(rk, .3); return; }
        const sv = c.sv; rk.sv = 1; rk.kay = 0; rk.dur = T + { ters: .62, sende: .85, dus: 1.5, kay: 1.15 }[sv]; rk.cd = rk.dur + .35; const g = { ters: 2.4, sende: 3.1, dus: 2.2, kay: 5.2 }[sv]; rk.vx = -nx * g - c.ux * .8; rk.vz = -nz * g - c.uz * .8; if (sv === 'kay') { rk.kay = 1; rk.a = Math.atan2(rk.vz, rk.vx); }
      }
      if (T < c.t) return; s.cal = null; s.kilit = 0; const a = Math.atan2(c.uz, c.ux) + c.yan * c.C.cik, v = c.C.v; s.ex = Math.cos(a); s.ez = Math.sin(a); s.yonT = T + .5; s.hizT = T + 1; s.dokT = T + c.C.tau; this.ivme(s.t, .03); this.olay('gec', { i: s.i, b: this.yerB() }); s.dusT = T + .45;
      if (c.tur === 'topuk') { const e2 = Math.atan2(c.uz, c.ux); s.ex = c.ux; s.ez = c.uz; this.birak(s, .45); this.pasH = s; this.pasT = T; this.pasX = 1; b.vx = Math.cos(e2) * 6.1; b.vz = Math.sin(e2) * 6.1; b.vy = 6.1; s.hizT = T + 1.6; return; }
      b.y = TR; b.vy = 0; const ta = Math.atan2(c.uz, c.ux) + c.yan * c.C.topA; b.vx = Math.cos(ta) * v; b.vz = Math.sin(ta) * v; b.fr = c.C.fr || 1.5; s.uzT = c.C.uz ? T + 1.3 : 0;
    }
    /* ---------- pas ---------- */
    pasHedef(s, p, tur) {   // p'ye atılacak topun yeri, hızı ve türü
      const d = this.d(s.t), b = this.b; let u = hyp(p.x - b.x, p.z - b.z), v = Math.sqrt(60 + 6.6 * u), tt = 2 * u / (v + 7.5), k = tur === 'ara' ? 1.25 : .95, X = p.x + p.vx * tt * k + (tur === 'ara' ? d * 2.2 : 0), Z = p.z + p.vz * tt * k; X = kis(X, -BX + 1.5, BX - 2); Z = kis(Z, -BZ + 1, BZ - 1); u = hyp(X - b.x, Z - b.z); if (u < 3.5 || u > 52) return null; v = Math.sqrt((tur === 'ara' ? 44 : 60) + 6.6 * u); return { p, X, Z, u, v, tt: 2 * u / (v + 7.5), tur };
    }
    pasBak(s) {
      const d = this.d(s.t), T = this.t; let iyi = null; const yildiz = s.tz === 'pas', kan = Math.abs(s.z) > 9.5 && s.x * d > BX - 17;
      for (const p of this.P) {
        if (p.t !== s.t || p === s || p.out || !p.s || T < p.dur) continue; const g0 = p.s > 2 && (T < p.kosT || T < p.verT) && (p.vx * d > 3);
        for (const tur of g0 ? ['', 'ara'] : ['']) {
          const q = this.pasHedef(s, p, tur); if (!q) continue; const { X, Z, u, v } = q, ort = kan && X * d > BX - 13 && Math.abs(Z) < 9, yer = this.hat(this.b.x, this.b.z, X, Z, 1 - s.t, (v + 7.5) / 2), hv = u > 17 || ort ? .74 + (u > 32 ? .12 : 0) - (yildiz ? .1 : 0) : 1, ha = ort || yer > hv + .14, o = this.yakin(X, Z, 1 - s.t)[1], g = (X - s.x) * d, bagli = this.bagli[s.t].has(Math.min(s.s, p.s) + '-' + Math.max(s.s, p.s));
          const ters = Math.sign(s.z)!==Math.sign(Z)&&Math.abs(s.z-Z)>18&&o>4;
          const geriye = kan&&Math.abs(Z)<7&&g<0&&g>-10&&o>2;
          const kosu = tur==='ara'&&p.vx*d>3.4&&o>2.5;
          const baski = kis((2.35-o)*.052,0,.12);
          const w = .43 + (ters?.115:0)+(geriye?.19:0)+(kosu?.075:0)-baski + g * .0165 + Math.min(o, 6) * .045 - (ha ? hv : yer) * .78 + this.xg(X, Z, s.t) * 1.35 - (u > 26 ? .1 : 0) - (X * d < -26 ? .15 : 0) + (this.pasOnce === p && !(T < p.verT) ? -.1 : 0) + (tur === 'ara' ? .1 + (yildiz ? .12 : 0) : 0) + (T < p.verT ? .16 : 0) + (bagli ? .05 : 0) + (ort ? .22 : 0) - (this.ofsMi(p, d) ? .55 : 0);
          if (!iyi || w > iyi.w) iyi = Object.assign(q, { w, ha, uz: ha && u > 22 ? 1 : 0, tur: ort ? 'orta' : ha ? (Math.abs(Z - s.z) > 20 ? 'capraz' : 'asir') : tur, bagli });
        }
      } return iyi;
    }
    ofsMi(p, d) { return p.x * d > 1 && p.x * d > this.sonAdam(1 - p.t) + .25 && p.x * d > this.b.x * d; }
    pasVer(s, q) {
      const b = this.b, R = this.R, T = this.t, d = this.d(s.t), p = q.p, ye = kis((s.r - 55) / 42, 0, 1), bag = p && this.bagli[s.t].has(Math.min(s.s, p.s) + '-' + Math.max(s.s, p.s)), bas = this.yakin(s.x, s.z, 1 - s.t)[1] < 1.4 ? 1.3 : 1, e = (1.3 - ye) * (bag ? .6 : 1) * (s.tz === 'pas' ? .65 : 1) * bas; let tur = q.tur || '';
      const arka = Math.cos(aci(Math.atan2(q.Z - b.z, q.X - b.x) - s.a)); if (!q.ha && q.u < 16 && arka < -.35) tur = 'topuk'; else if (tur === 'orta' && s.r > 85 && R() < .12) tur = 'rabona'; else if (!q.ha && s.r > 87 && R() < .05) tur = 'nokos';
      this.birak(s); this.pasOnce = s; this.pasH = p; this.pasT = T; this.pasX = 1; this.verk = 0;
      /* ofsayt anı */
      if (p) { const c = Math.max(this.sonAdam(1 - s.t), b.x * d, 0), px = p.x * d; this.ofs = px > c + .2 ? { k: p, t: s.t, z: T, x: r2(c * d), px: r2(p.x), pz: r2(p.z) } : px > c - 1 && px > 8 ? { k: p, t: s.t, z: T, x: r2(c * d), px: r2(p.x), pz: r2(p.z), sinir: 1 } : null; this.ofsB = this.ofs && !this.ofs.sinir && R() < .8 ? this.ofs : null; }
      const ha = this.n() * (.035 + .05 * e) * (q.ha ? 1.1 : 1), a = Math.atan2(q.Z - b.z, q.X - b.x) + ha;
      if (q.ha || q.gk) { const TT = q.tur === 'orta' ? kis(.62 + q.u * .028, .85, 1.35) : kis(.75 + q.u * .034, 1, 2.3), L = q.u * (1 + this.n() * .07 * e), X = b.x + Math.cos(a) * L, Z = b.z + Math.sin(a) * L, eg = q.tur === 'orta' ? -Math.sign(s.z) * d * (3 + R() * 4) : this.n() * 3; if (b.y < .3) b.y = .25; const w = this.asir(X, q.tur === 'orta' ? 1.9 : 1.1, Z, TT, eg); b.vx = w[0]; b.vy = w[1]; b.vz = w[2]; b.eg = eg; b.ust = 0; }
      else { const v = q.v * (1 + this.n() * .1 * e); b.vx = Math.cos(a) * v; b.vz = Math.sin(a) * v; b.vy = q.u > 12 ? .9 : .2; b.eg = this.n() * 1.5; b.ust = 0; }
      this.olay('pas', { i: s.i, k: p ? p.i : -1, uz: q.uz || (q.ha && q.u > 22) ? 1 : 0, tur, b: this.yerB(), bag: bag ? 1 : 0, oz: tur === 'rabona' || (tur === 'topuk' && s.x * d > 14) ? 1 : 0, dk: Math.round(a * 57.3) });
      /* verkaç: pası veren boşluğa fırlar, topu hemen geri ister */
      if (p && !q.ha && q.u < 17 && s.s > 2 && s.x * d > -4 && R() < (bag ? .42 : .14)) { const yan = Math.sign(q.Z - s.z) || 1; s.verT = T + 1.7; s.verX = kis(s.x + d * 13, -BX + 3, BX - 4); s.verZ = kis(s.z - yan * 2.5, -BZ + 2, BZ - 2); p.duvar = T + 1.6; p.duvarK = s; }
    }
    gkOyna(s) {   // kaleci: topu tutar, elle kısa verir ya da uzun vurur
      const T = this.t, d = this.d(s.t), R = this.R, b = this.b; if (T < this.al) return this.git(s, s.x, s.z, .1); if (!s.gkN) { s.gkN = 1; const kontra = T - this.degis < 2.4; let k = null, m = -9; for (const p of this.P) if (p.t === s.t && p.s && !p.out) { const u = hyp(p.x - s.x, p.z - s.z), o = this.yakin(p.x, p.z, 1 - s.t)[1], w = Math.min(o, 7) * .2 - Math.abs(u - 15) * .03 - this.hat(s.x, s.z, p.x, p.z, 1 - s.t, 14); if (u < 27 && w > m) { m = w; k = p; } } s.gkP = k && m > .1 && R() < (kontra ? .5 : .62) ? [k, 'el'] : [this.P[s.t * 7 + (R() < .5 ? 5 : 6)], 'degaj']; if (s.gkP[0].out) s.gkP[0] = this.sec(s.t, [4, 5, 6, 3]); s.gkT = T + .55; }
      const [p, tur] = s.gkP; s.ya = Math.atan2(p.z - s.z, p.x - s.x); s.yaT = T + .4; this.git(s, s.x + d * .8, s.z, .35); if (T < s.gkT) return; s.gkN = 0; s.elde = 0; const u = hyp(p.x - s.x, p.z - s.z);
      b.x = s.x + Math.cos(s.a) * .5; b.z = s.z + Math.sin(s.a) * .5; b.y = tur === 'el' ? 1.7 : .7; const X = p.x + p.vx * .9 + (tur === 'el' ? 0 : d * 2), Z = kis(p.z + p.vz * .9 + this.n() * 2, -BZ + 2, BZ - 2), TT = tur === 'el' ? kis(u / 17, .5, 1.4) : kis(1.1 + u * .028, 1.6, 2.6), w = this.asir(kis(X, -30, 30), tur === 'el' ? .5 : 1.9, Z, TT, 0); this.birak(s, 1); this.pasH = p; this.pasOnce = s; this.pasT = T; this.pasX = 1; b.vx = w[0]; b.vy = w[1]; b.vz = w[2]; b.eg = 0; this.olay('pas', { i: s.i, k: p.i, uz: 1, tur, b: this.yerB() });
    }

    /* ---------- şut ---------- */
    sutCek(s, z_, hv_) {   // z_: seçilmiş hedef { z, y, kurt, yon } ya da boş
      const d = this.d(s.t), b = this.b, R = this.R, u = hyp(d * BX - b.x, b.z), gk = this.P[(1 - s.t) * 7], ye = kis((s.r - 55) / 42, 0, 1), bas = this.yakin(s.x, s.z, 1 - s.t)[1] < 1.4 ? 1.25 : 1, us = (1.22 - ye) * (s.tz === 'bitir' ? .72 : 1) * bas * (b.y > .45 ? 1.35 : 1);
      let z, y, v, eg = 0, ust = 0, tur = ''; const acik = gk.out ? 0 : Math.abs(gk.x - d * BX), uzak = (gk.z > b.z * .25 ? -1 : 1) * (R() < .82 ? 1 : -1);
      if (hv_) { tur = hv_; z = uzak * KG * (.35 + .4 * R()); y = .5 + R() * 1.4; v = tur === 'rovesata' ? 19 + ye * 3 : 21 + ye * 5; }
      else if (z_) { ({ z, y, v, eg, tur } = z_); eg = eg || 0; tur = tur || ''; }
      else {
        z = uzak * KG * (.6 + .22 * R()); y = R() < .45 ? .25 + R() * .4 : .7 + R() * 1.25; v = 23 + ye * 5 + R() * 3;
        if (acik > 5 && u > acik + 4 && R() < .5) { tur = 'asirtma'; z = this.n() * 1.4; y = 1.5; v = 14; }
        else if (u > 19 && (s.tz === 'fuze' ? R() < .75 : R() < .12 + ye * .22)) { tur = 'fuze'; v = 32 + ye * 3; y = .9 + R() * 1.3; ust = -2; }
        else if (u < 24 && u > 8 && Math.abs(b.z) > 2.5 && R() < .22 + ye * .28) { tur = 'plase'; v = 20 + ye * 2; z = -Math.sign(b.z) * KG * (.74 + R() * .12); y = 1 + R() * 1.1; eg = Math.sign(b.z) * d * -(6 + ye * 4); }
        else if (u < 10) { v = 19 + R() * 4; y = .25 + R() * .6; } if (!tur && u > 7 && u < 17 && s.r > 86 && R() < .07) { tur = 'rabona'; v = 20; eg = Math.sign(b.z || 1) * d * -5; }
      }
      let w = tur === 'asirtma' && !z_ ? this.asir(d * BX, 1.3, z, kis(u / 13, 1, 1.9), 0) : this.nisan(d * BX, z, y, v, eg, ust); if (!z_) { const ea = this.n() * 2 * (.034 + .058 * us) * (tur === 'plase' ? .85 : tur === 'fuze' ? 1.15 : 1), ev = this.n() * 2 * (.02 + .046 * us), c = Math.cos(ea), q = Math.sin(ea), h = hyp(w[0], w[2]); w = [w[0] * c - w[2] * q, w[1] + h * ev, w[0] * q + w[2] * c]; }
      this.vur(s, w, eg, ust, tur, 0, z_);
    }
    vur(s, w, eg, ust, tur, kafa, z_) {
      const b = this.b, T = this.t; this.ist[s.t][0]++; this.birak(s, .5); this.pasH = null; s.ya = Math.atan2(w[2], w[0]); s.yaT = T + .4; b.vx = w[0]; b.vy = w[1]; b.vz = w[2]; b.eg = eg || 0; b.ust = ust || 0; this._yt = -1; this.ivme(s.t, .05); this.sutT = T;
      this.olay('sut', { i: s.i, kafa: kafa ? 1 : 0, y: s.t, tur: tur || '', b: this.yerB(), oz: 1, yav: tur === 'rovesata' && this.goster ? .9 : 0 }); this.kaleciPlan(s, z_, 0);
    }
    /* kaleci: topun kendi hizasından geçeceği yeri okur, yetişebildiği kadar uçar */
    kaleciPlan(s, z_, sasti) {
      const b = this.b, T = this.t, R = this.R, gk = this.P[(1 - s.t) * 7]; this.kur = null; if (gk.out || gk.ucus) return; const d = this.d(s.t), c = Object.assign({}, b); let t = 0, Z = null, Y = 0, tg = 0, zl = null, yl = 0; const gx = gk.x;
      while (t < 2.4 && zl == null) { this.fizik(c, .02); t += .02; if (Z == null && (c.x - gx) * d >= -.35) { Z = c.z; Y = c.y; tg = t; } if ((c.x - d * BX) * d >= 0) { zl = c.z; yl = c.y; } } if (zl == null || Z == null) return; const isa = Math.abs(zl) < KG && yl < KY; if (isa) this.ist[s.t][1]++;
      if (!isa && (Math.abs(zl) > KG + 1.3 || yl > KY + 1)) return;
      const gr = kis((gk.r - 62) / 32, 0, 1.1) + (this.o.tk[gk.t].eldiven ? .28 : 0), dz = Z - gk.z, yn = Math.sign(dz) || 1, ad = Math.abs(dz), yk = hyp(ad, Math.max(0, Y - 1.5) * .9), tep = .2 + R() * .07 - gr * .055 + (sasti ? .13 : 0), sre = Math.max(0, tg - tep), er = .8 + Math.min(sre, .8) * (3.95 + gr * 1.7) + this.n() * .3, v = hyp(b.vx, b.vz); let ok = isa && yk <= Math.min(er, 4.2) && R() < .95 - Math.max(0, v - 28) * .02; if (z_ && z_.kurt != null) ok = isa && z_.kurt;
      const oz = ok && yk > 1.9 && er - yk < 1.1 && v > 17, tut = ok && !oz && R() < (yk < 1 ? .86 : .5) - Math.max(0, v - 21) * .035; this.kur = { t: T + tg, ok, gk, tut, oz, yn, Y, isa };
      const kol = 1.78, ters = z_ && z_.kurt === false && z_.yon != null && z_.yon !== yn, yon = ters ? z_.yon : yn;
      if (ad > .62 || Y > 2 || ters) {   // uçuş
        const git_ = ok ? Math.max(.12, ad - kol * (Y > 1.7 && ad < 1.6 ? .55 : 1)) : ters ? 1.3 + R() * .8 : Math.min(Math.max(.4, ad - kol - .35), Math.max(.5, er - kol + .2)), bas = T + Math.min(tep, Math.max(.02, tg - .22)); gk.ucP = { t: bas, tk: T + tg, dz: yon * git_, dx: -d * Math.min(.12, sre), z: r2(ok ? Z - gk.z : yon * (git_ + kol)), y: r2(ok ? Y : kis(Y, .3, 2.2)), ok, tut, oz, gz: gk.z, yn: yon, ad: Math.min(.38, git_ * .28) };
      } else gk.ucP = null;
    }
    ucur() { for (const t of [0, 1]) { const gk = this.P[t * 7], u = gk.ucP; if (!u || this.t < u.t) continue; gk.ucP = null; const kd = gk.z - u.gz; u.z = r2(u.z - kd); u.dz = Math.sign(u.dz) * Math.max(.05, Math.abs(u.dz) - Math.abs(kd)); const sr = Math.max(.2, u.tk - u.t); gk.ucus = { t0: this.t, t1: this.t + sr + .12, son: this.t + sr + (u.tut ? 1.15 : 1.1), z0: gk.z, x0: gk.x, dz: u.dz, dx: u.dx }; gk.dur = gk.ucus.son; this.olay('dal', { i: gk.i, sr: r2(sr), z: u.z, y: u.y, ok: u.ok ? 1 : 0, tut: u.tut ? 1 : 0, yav: u.oz ? .9 : 0 }); } }
    kurtar() {
      const k = this.kur, b = this.b, R = this.R; if (!k || this.t < k.t) return; this.kur = null; if (!k.ok) return; const gk = k.gk, d = this.d(gk.t); b.eg = b.ust = 0; this.sonT = gk.t; this.sonP = gk; this._yt = -1; this.ivme(gk.t, k.oz ? .1 : .03);
      if (this.komik && k.tut && R() < .1 / this.hv.tut) { this.olay('komik', { i: gk.i, tur: 'kacirdi' }); this.kendi = gk; b.x = gk.x - d * .2; b.y = .4; b.vx = -d * (2.6 + R() * 2.5); b.vz = this.n() * 2; b.vy = 1.2; gk.kc = gk.dur = this.t + 1.1; return; }
      if (k.tut && R() < this.hv.tut) { this.olay('kurt', { i: gk.i, tut: 1, b: this.yerB() }); this.degis = this.t; this.sahip = gk; gk.elde = 1; gk.gkN = 0; this.pasH = null; this.al = this.t + (gk.ucus ? 1.35 : .7); b.vx = b.vy = b.vz = 0; return; }
      this.olay('kurt', { i: gk.i, oz: k.oz ? 1 : 0, b: this.yerB() }); const v = hyp(b.vx, b.vz); gk.kc = this.t + .7;   // çeldi: köşeye, yana ya da önüne (ikinci top)
      if (k.Y > 1.9 && R() < .6) { b.vy = 3.5 + R() * 2.5; b.vx *= .42; b.vz = b.vz * .5 + k.yn * 2.5; } else if (R() < .45) { b.vx = -d * (1 + R() * 3); b.vz = k.yn * (6 + R() * 6); b.vy = R() * 2.5; } else { b.vx = d * (3 + v * .14 + R() * 3); b.vz = k.yn * (1.5 + R() * 5); b.vy = 1 + R() * 2.5; }
    }

    /* ---------- sahipsiz top: karşılama, kafa, blok ---------- */
    topIsi() {
      const s = this.sahip, b = this.b, T = this.t, R = this.R; if (s) return this.surTop(s); this.topAdim(); this.ucur(); this.kurtar(); if (this.sahip || this.golS) return; const v = hyp(b.vx, b.vz), sut = !!this.kur || T - (this.sutT || -9) < .5 && v > 14; let ad = null, m = 9;
      for (const p of this.P) {
        if (p.out || T < p.kc || T < p.dur || p.ucus) continue; const dx = b.x - p.x, dz = b.z - p.z, u = hyp(dx, dz);
        if (sut && p.s) { if (p.t !== this.sonT && u < .46 && b.y < 1.8) { p.kc = T + .5; if (R() < .72) return this.blokla(p); } continue; } if (sut) continue;
        const bek = this.pasH === p, er = !p.s && Math.abs(p.x) > BX - CX && Math.abs(p.z) < CZ ? 1.25 : bek ? .95 : this.pasH && p.t !== this.pasH.t ? .6 : .85; if (u > er || b.y > (p.s ? 2.6 : 2.9)) continue; const w = u - (p.r - 70) * .012 - (bek ? .15 : 0) + (b.y > 1.25 ? this.n() * .5 - (p.tz === 'kafa' ? .35 : 0) - (this.o.tk[p.t].kafaci ? .35 : 0) - (p.s < 4 ? .12 : 0) : 0); if (w < m) { m = w; ad = p; }
      }
      if (!ad) return; if (!ad.s && b.y > .35 && Math.abs(ad.x) > BX - CX) { this.sahiplen(ad); ad.elde = 1; ad.gkN = 0; this.al = T + .8; this.olay('kurt', { i: ad.i, tut: 1, sakin: 1, b: this.yerB() }); return; }
      /* röveşata: ceza sahasında, topun altında, yıldızlarda daha sık */
      if (ad.s && ad.t === this.sonT && b.y > 1.25 && b.y < 2.35 && b.vy < 2 && Math.abs(b.z) < 9) { const d = this.d(ad.t), uk = hyp(d * BX - b.x, b.z); if (uk < 13 && uk > 4 && b.x * d < BX - 2.5 && R() < (this.o.rz || (ad.r > 86 || ad.tz === 'bitir' ? .3 : .08)) && T - (this.rovT || -99) > 45) { this.rovT = T; this.sahip = ad; ad.x += (b.x - d * .3 - ad.x) * .5; ad.z += (b.z - ad.z) * .5; this.sutCek(ad, null, 'rovesata'); ad.dur = T + 1.5; return; } }
      if (b.y > 1.55 && ad.s) { if (b.vy > 2.5 && b.y < 2) return; return this.kafa(ad); }
      /* tek dokunuş: duvar pası ya da ceza sahasında gelişine vuruş */
      const d = this.d(ad.t), bek = this.pasH === ad || (ad.t === this.sonT), uk = hyp(d * BX - b.x, b.z);
      if (ad.s && ad.t === this.sonT && T < (ad.duvar || 0) && ad.duvarK && !ad.duvarK.out && b.y < .6) { const q = this.pasHedef(ad, ad.duvarK, 'ara'); if (q && this.hat(b.x, b.z, q.X, q.Z, 1 - ad.t, 12) < .55) { ad.duvar = 0; const k = ad.duvarK; this.sahip = ad; q.tek = 1; this.pasVer(ad, q); this.olay('verkac', { i: ad.i, k: k.i }); return; } }
      if (ad.s && uk < 13 && b.x * d > BX - 13 && b.y < 1.3 && this.hat(b.x, b.z, d * BX, b.z * .2, 1 - ad.t, 60) < .75 && R() < .75) { this.sahip = ad; return this.sutCek(ad, null, b.y > .5 ? 'vole' : ''); }
      const zor = v * .021 + Math.max(0, b.y - .5) * .12, pc = kis(1.06 - zor + (ad.r - 72) * .007 + (bek ? .14 : -.16), .15, .985);
      if (R() < pc) { const ilk = this.pasH === ad; this.sahiplen(ad); this.karsila(ad, ilk); } else { b.vx = b.vx * .32 + ad.vx * .3 + this.n() * 4; b.vz = b.vz * .32 + ad.vz * .3 + this.n() * 4; b.vy = Math.min(1.5, b.vy * -.2 + R()); b.eg = 0; ad.kc = T + .32; this.sonT = ad.t; this.sonP = ad; this._yt = -1; this.pasH = null; this.olay('kon', { i: ad.i, tur: 'sek', b: this.yerB() }); }
    }
    karsila(p) {   // ilk dokunuş: topu yumuşatır, gideceği yöne açar
      const b = this.b, d = this.d(p.t), T = this.t, R = this.R, [, ru] = this.yakin(p.x, p.z, 1 - p.t), gog = b.y > .8, k = ru < 2.2 ? .5 : 1; p.ex = d * .8; p.ez = -Math.sign(p.z) * .2; if (p.vx * p.vx + p.vz * p.vz > 9) { const v = hyp(p.vx, p.vz); p.ex = p.vx / v; p.ez = p.vz / v; }
      const y = b.y; this.olay('kon', { i: p.i, tur: gog ? 'gogus' : 'ayak', b: this.yerB() }); if (gog) { const v = hyp(p.vx, p.vz); b.vx = p.vx * .9 + p.ex * .7; b.vz = p.vz * .9 + p.ez * .7; b.vy = .4; p.dokT = T + Math.sqrt(2 * (y - TR) / G) + .16; this.al = p.dokT + .02; if (v > 5) p.hk = .7; } else { b.y = Math.min(b.y, .35); const kal = 1.15 - kis((p.r - 55) / 42, 0, 1), sek = kis(hyp(b.vx, b.vz) * .03, 0, .5) * kal, ta = .34 + R() * sek * .5; this.dokun(p, ta); const m = (.75 + .25 * k) * (1 + R() * sek * .7); b.vx *= m; b.vz *= m; }
    }
    blokla(p) {
      const b = this.b, T = this.t, R = this.R; this.olay('blok', { i: p.i, b: this.yerB() }); b.eg = b.ust = 0; this._yt = -1; const son = this.sonP, st = this.sonT, d = this.d(st);
      if (this.komik && Math.abs(b.x) > BX - 14 && R() < .3) { this.olay('komik', { i: p.i, tur: 'sektirdi' }); b.vx *= .55; b.vz = this.n() * 4; b.vy = 1.5; this.kendi = p; this.sonT = p.t; this.sonP = p; this.kur = null; return; }
      if (R() < .28) { b.vx *= .7; b.vz += this.n() * 9; b.vy += R() * 3; if (son && son.t === st) this.kaleciPlan(son, null, 1); return; }   // sekip yön değiştirir
      this.kur = null; const g = this.P[(1 - st) * 7]; g.ucP = null; b.vx = -b.vx * (.12 + R() * .25); b.vz = b.vz * .3 + this.n() * 11; b.vy = 1 + R() * 4; this.sonT = p.t; this.sonP = p; p.kc = T + .4;
    }
    kafa(p) {
      const b = this.b, d = this.d(p.t), T = this.t, R = this.R, u = hyp(d * BX - b.x, b.z), ye = kis((p.r - 55) / 42, 0, 1), us = (1.35 - ye) * (p.tz === 'kafa' ? .6 : 1) * (this.o.tk[p.t].kafaci ? .65 : 1); p.dur = T + .3; b.eg = b.ust = 0; this._yt = -1; const hucum = u < 13.5 && b.x * d > BX - 13; const e = this.olay('kafa', { i: p.i, b: this.yerB(), oz: hucum || (b.x * d < -BX + 12) ? 1 : 0, yav: hucum ? .7 : 0 });
      if (hucum) { this.sahip = p; const gk = this.P[(1 - p.t) * 7], z = (gk.z > 0 ? -1 : 1) * KG * (.45 + R() * .35), w = this.nisan(d * BX, z, .5 + R() * 1.2, 14 + R() * 4 + (p.tz === 'kafa' ? 2 : 0), 0, 0), ea = this.n() * 2 * (.05 + .085 * us), c = Math.cos(ea), q = Math.sin(ea); return this.vur(p, [w[0] * c - w[2] * q, w[1] + this.n() * 3.4 * us, w[0] * q + w[2] * c], 0, 0, '', 1); }
      const geri = b.x * d < -10, q = this.yakin(p.x + d * 8, p.z, p.t, p)[0]; this.sonT = p.t; this.sonP = p; p.kc = T + .45; this.pasH = geri ? null : q; const a = geri || !q ? Math.atan2(this.n() * 10 + b.z * .5, d * 9) : Math.atan2(q.z + q.vz * .6 - b.z, q.x + q.vx * .6 - b.x), v = geri ? 12 + R() * 4 : 8.5; b.vx = Math.cos(a) * v; b.vz = Math.sin(a) * v; b.vy = geri ? 5 : -.5; if (e) e.v = geri ? 1 : 0;
    }

    /* ---------- ikili mücadele, faul, kart ---------- */
    mudahale(s) {
      const T = this.t, R = this.R, b = this.b; if (s.elde || !s.s || T < this.al - .12 || s.cal || b.y > 1.2) return;
      for (const p of this.P) {
        if (p.t === s.t || p.out || !p.s || T < p.cd || T < p.dur) continue; const u = hyp(b.x - p.x, b.z - p.z), us = hyp(s.x - p.x, s.z - p.z), v = hyp(p.vx, p.vz), vs = hyp(s.vx, s.vz), k = this.ta(p.t), e = this.en[p.t] / 100, ic = s.x * this.d(s.t) > BX - CX && Math.abs(s.z) < CZ, sert = k.sert * this.hk.faul * (this.o.tk[p.t].sert || 1) * (ic ? .5 * this.hk.pen : 1);
        /* omuz omuza: yan yana koşarken güçlü olan öne geçer */
        if (us < 1.05 && v > 3.6 && vs > 3.6 && p.vx * s.vx + p.vz * s.vz > 0 && T > (s.omT || 0)) { s.omT = T + 1.3; const g = (p.r - s.r) * .012 + (p.s < 4 ? .06 : 0) + (p.tz === 'duvar' ? .1 : 0) - (s.tz === 'bitir' ? .05 : 0), ok = R() < .34 + g; this.olay('omuz', { i: p.i, k: s.i, ok: ok ? 1 : 0 }); p.cd = T + .5; if (R() < .05 * sert) return this.faul(p, s, 0, 0); if (ok) { this.ist[p.t][3]++; s.dur = T + .5; this.birak(s, .7); b.vx = p.vx * 1.15; b.vz = p.vz * 1.15; this.sonT = p.t; this.sonP = p; return; } const n = us || 1; p.vx -= (s.x - p.x) / n * 1.6; p.vz -= (s.z - p.z) / n * 1.6; s.hizT = T + .5; continue; }
        const kay = u > 1.3 && u < 2.8 && v > 4 && us > 1.2 && R() < .006 * k.sert; if (!(u < .82 || kay)) continue; p.cd = T + .85 + R() * .8;
        const ark = Math.cos(aci(p.a - s.a)) > .6 && ((s.x - p.x) * Math.cos(s.a) + (s.z - p.z) * Math.sin(s.a)) > .2, acik = kis(hyp(b.x - s.x, b.z - s.z) - .75, 0, 1.2), pw = kis(PWB + acik * .22 + (p.r - s.r) * .012 + (kay ? .08 : 0) - (ark ? .14 : 0) - (1 - e) * .12 + (k.sert - 1) * .15 + (p.tz === 'duvar' ? .1 : 0) - (s.tz === 'calim' ? .08 : 0), .1, .78), pf = ((kay ? .22 : .046) + (ark ? .06 : 0)) * sert, z = R(), n = u || 1, fx = (b.x - p.x) / n, fz = (b.z - p.z) / n;
        this.olay(kay ? 'kay' : 'mud', { i: p.i, b: this.yerB() }); p.ya = Math.atan2(fz, fx); p.yaT = T + .4; if (kay) { p.kay = 1; p.a = p.ya; p.vx = fx * 7.6; p.vz = fz * 7.6; p.dur = T + 1.05; } else p.kay = 0;
        if (z < pf) return this.faul(p, s, kay, ark);
        if (z < pf + pw) { this.ist[p.t][3]++; if (!kay && R() < .5) { this.birak(s, .6); s.dur = T + .35; this.degis = T; this.sahiplen(p); this.dokun(p, .3); } else { this.birak(s, .5); s.dur = T + .32; this.sonT = p.t; this.sonP = p; const a = Math.atan2(fz, fx) + this.n() * 1.2, q = 5 + R() * 5; b.vx = Math.cos(a) * q; b.vz = Math.sin(a) * q; b.vy = R() * 1.5; this._yt = -1; p.kc = T + .2; } return; }
        if (!kay) { p.dur = T + .34; } if (R() < .4) this.olay('gec', { i: s.i, b: this.yerB() });
      }
    }
    faul(p, s, kay, ark) {
      const T = this.t, R = this.R, d = this.d(s.t), ic = s.x * d > BX - CX && Math.abs(s.z) < CZ, u = hyp(d * BX - s.x, s.z), X0 = s.x, Z0 = s.z; this.ist[p.t][2]++; this.birak(s); s.dur = T + 1.5; this.olay('faul', { i: p.i, k: s.i, pen: ic ? 1 : 0 }); let kart = 0; const z = R(); if (z < (.008 + (kay && ark ? .035 : 0)) * this.hk.kart) kart = 2; else if (z < (.13 + (kay ? .12 : 0) + (ark ? .07 : 0) + (ic ? .1 : 0)) * this.hk.kart) kart = 1;
      if (kart) { if (kart === 1) p.sari++; const at = kart === 2 || p.sari > 1; this.olay(at ? 'kirmizi' : 'sari', { i: p.i, iki: kart === 1 && at ? 1 : 0 }); if (at) { p.out = true; p.cik = [p.x * .3, BZ + 4]; } }
      if (!s.sakat && R() < (kay ? .14 : .025)) { s.sakat = 1; this.olay('sakat', { i: s.i }); }
      this.pasH = null; this.kur = null; const X = ic ? d * (BX - PN) : kis(X0, -BX + 2, BX - 2), Z = ic ? 0 : Z0, vr = ic || (u < 27 && Math.abs(Z0) < 15 && X0 * d < BX - 9), kim = vr ? this.enIyi(s.t) : this.yakin(X, Z, s.t, s)[0] || s;
      this.olu = { tip: ic ? 'pen' : vr ? 'fk' : 'serbest', x: X, z: Z, y: s.t, kim, kur: T + 1.5 + (kart ? 1.1 : 0) };
    }
    enIyi(t) { return this.P.filter(p => p.t === t && !p.out && p.s).sort((a, b) => b.r + (b.s > 3 ? 6 : 0) - a.r - (a.s > 3 ? 6 : 0))[0]; }

    /* ---------- çizgiler ve duran toplar ---------- */
    sinir() {
      const b = this.b, T = this.t; if (this.sahip && this.sahip.elde) return;
      const o = this.ofsB; if (o) { if (T - o.z > 3 || (this.sahip && this.sahip !== o.k && this.sahip !== this.pasOnce)) this.ofsB = null; else if (this.sahip === o.k || (T - o.z > .3 && hyp(b.x - o.k.x, b.z - o.k.z) < 1.4 && b.y < 2)) { const p = o.k, y = 1 - p.t; this.ofsB = this.ofs = null; this.olay('ofsayt', { i: p.i, y, x: o.x, px: o.px, pz: o.pz }); this.birak(p); this.pasH = null; this.kur = null; this.olu = { tip: 'serbest', x: kis(p.x, -BX + 2, BX - 2), z: p.z, y, kim: this.yakin(p.x, p.z, y)[0], kur: T + 2.5 }; return; } }
      if (Math.abs(b.x) > BX + TR) {
        const t = b.x > 0 ? 0 : 1, a = Math.abs(b.z), px = Math.sign(b.x); if (a < KG && b.y < KY) return this.gol(t); if (this.sahip) this.birak(this.sahip); this.kur = null; const kor = this.sonT !== t, y = kor ? t : 1 - t;
        if (kor) { const kim = this.sec(t, [4, 3, 5, 6]), sonk = this.oyn > this.sure * .955 && this.g[t] <= this.g[1 - t]; this.olay('korner', { y: t, gk: sonk ? 1 : 0, oz: 1 }); this.ivme(t, .05); this.olu = { tip: 'korner', x: px * (BX - .3), z: (Math.sign(b.z) || 1) * (BZ - .3), y: t, kim, kur: T + .9, gk: sonk && !this.P[t * 7].out }; }
        else { this.olay('aut', { y: 1 - t, i: this.sonP ? this.sonP.i : -1, sut: T - (this.sutT || -9) < 2.2 ? 1 : 0 }); this.olu = { tip: 'aut', x: px * (BX - 5), z: 3 * (Math.sign(b.z) || 1), y, kim: this.P[y * 7].out ? this.sec(y, [1, 2, 3]) : this.P[y * 7], kur: T + 1.5 }; }
      } else if (Math.abs(b.z) > BZ + TR) { if (this.sahip) this.birak(this.sahip); this.kur = null; const y = 1 - this.sonT, z = Math.sign(b.z) * (BZ - .1); this.olay('tac', { y }); this.olu = { tip: 'tac', x: kis(b.x, -BX + 2, BX - 2), z, y, kim: this.yakin(b.x, z, y, this.P[y * 7])[0], kur: T + .8 }; }
    }
    oluAdim() {
      const o = this.olu, T = this.t, b = this.b, d = this.d(o.y), k = o.kim;
      if (!o.at) { this.topAdim(); this.ucur(); if (!(Math.round(T / DT) % 10)) for (const p of this.P) if (!p.out && p.s) { const q = this.yer(p, p.t === o.y); this.git(p, p.x + (q[0] - p.x) * .3, p.z + (q[1] - p.z) * .3, .3); } if (T < o.kur) return; this.dizil(o); return; }
      if (T < o.at) return; b.vx = b.vy = b.vz = 0; if (o.tip === 'fk' || o.tip === 'pen') { this.karar = { tip: o.tip, kim: k.i, y: o.y }; this.olu = null; this.dur = 'karar'; return; }
      this.olu = null; k.dur = 0; this.sonT = o.y; this.al = T; if (o.tip === 'korner') return this.kornerAt(o);
      this.sahip = k; if (o.tip === 'aut' && !k.s) { k.elde = 1; k.gkN = 0; return; } k.dokT = T + 1; let q = this.pasBak(k); if (!q) { const p = this.sec(o.y, [4, 3, 5, 6]); q = this.pasHedef(k, p, '') || { p, X: p.x, Z: p.z, u: 12, v: 13, ha: true }; } this.pasVer(k, q);
    }
    dizil(o) {   // yeni sahne: herkes duran top yerinde
      const T = this.t, d = this.d(o.y), k = o.kim, bx = this.b.x; this.topYer(o.x, o.z); this.kur = null;
      for (const p of this.P) {
        if (p.out) continue; let q = p.s ? this.yer(p, p.t === o.y) : [-this.d(p.t) * (BX - .9), kis(o.z * .06, -1, 1)]; const hu = p.t === o.y, s = o.z > 0 ? 1 : -1;
        if (o.tip === 'korner') { const L = hu ? { 0: o.gk ? [BX - 7, 2] : [-BX + 6, 0], 1: [BX - 10, 3.5], 2: [2, 4], 3: [BX - 14, -3], 4: [BX - 8, -3.5], 5: [BX - 6.5, 2.2], 6: [BX - 8, -.8] } : { 0: [BX - .9, .3], 1: [BX - 5, 1.6], 2: [BX - 5.6, -1.4], 3: [BX - 7.4, .4], 4: [BX - 12, -4], 5: [BX - 9, 4], 6: [6, -4] }; q = [d * L[p.s][0], L[p.s][1] * s]; }
        else if (o.tip === 'fk') { const X = BX - 8 - (p.s % 3) * 1.6; if (hu && p.s) q = p.s < 3 ? [d * 4, (p.s - 1.5) * 14] : [d * X, (p.s - 4.5) * 4.2]; else if (p.s) q = [d * (X + (p.s < 4 ? 1.2 : -2)), (p.s - 3.5) * 3.2]; }
        else if (o.tip === 'pen') { if (p.s || hu) q = p.s ? [d * (BX - CX - 1.5 - (p.s % 3) * .8), (p.s - 3.5) * 3 + (hu ? 1 : 0)] : q; else q = [d * (BX - .4), 0]; }
        else if (hu ? 0 : hyp(q[0] - o.x, q[1] - o.z) < 7) { const u = hyp(q[0] - o.x, q[1] - o.z) || 1; q = [o.x + (q[0] - o.x) / u * 7, kis(o.z + (q[1] - o.z) / u * 7, -BZ + 1, BZ - 1)]; }
        if (p === k) q = o.tip === 'korner' ? [o.x - d * .3, o.z + s * .75] : o.tip === 'fk' || o.tip === 'pen' ? [o.x - d * 3, o.z - d * 1.1] : [o.x - d * .5, o.z + (o.tip === 'tac' ? s * .35 : 0)]; this.dizYer(p, q[0], q[1]); p.a = Math.atan2(o.z - q[1], o.x - q[0]); if (p === k) p.a = Math.atan2(-o.z * .8, d * BX - o.x);
      }
      this.kesim(); o.at = T + (o.tip === 'korner' ? .9 : o.tip === 'pen' || o.tip === 'fk' ? .5 : .35); if (o.gk) this.gkCik = o.y;
    }
    kornerAt(o) {
      const k = o.kim, d = this.d(o.y), R = this.R, b = this.b, L = [5, 6, 4, 1].map(s => this.P[o.y * 7 + s]).concat(o.gk ? [this.P[o.y * 7]] : []).filter(p => !p.out && p !== k), h = L.sort((a, c) => (c.tz === 'kafa' ? .5 : 0) + c.r * .01 + R() - ((a.tz === 'kafa' ? .5 : 0) + a.r * .01 + R()))[0] || k, X = d * (BX - 5.5 - R() * 3.5), Z = h.z * .6 + this.n() * 3, eg = -Math.sign(o.z) * d * (4 + R() * 5); this.sahip = k; this.birak(k, 1); this.pasH = h; this.pasOnce = k; this.pasT = this.t; this.pasX = 1; const w = this.asir(X, 2.05, Z, 1.15 + R() * .2, eg); b.vx = w[0]; b.vy = w[1]; b.vz = w[2]; b.eg = eg; this.ofs = this.ofsB = null; this.olay('pas', { i: k.i, k: h.i, uz: 1, tur: 'korner', b: this.yerB() }); this.P.forEach(p => { if (p.s && !p.out && p !== k && Math.abs(p.x) > BX - 13) this.git(p, X + this.n() * 3, Z + this.n() * 3, .9); });
    }
    gol(t) {
      const s = this.sonP && this.sonP.t === t ? this.sonP : null, rk = this.o.tk[1 - t]; this.kur = null; const kend = !s && this.kendi && this.kendi.t !== t && this.sonP === this.kendi, kk = kend ? 2 : s ? 0 : 1, i = kend ? this.kendi.i : s ? s.i : (this.P.find(p => p.t === t && p.s > 3 && !p.out) || this.P[t * 7 + 5]).i, a = !kk && this.pasOnce && this.pasOnce !== s && this.pasOnce.t === t ? this.pasOnce.i : -1;
      /* VAR: ofsayt çizgisi çok yakınsa bakılır; gerçekten ofsaytsa iptal. Temiz gollerin azı da monitöre gider */
      const of = !kk && this.ofs && this.ofs.t === t && this.ofs.k === s && this.t - this.ofs.z < 5 ? this.ofs : null, inc = of ? (of.sinir ? 'temiz' : 'ofsayt') : rk.var ? 'kart' : this.R() < .05 ? 'temiz' : '', iptal = inc === 'ofsayt' || inc === 'kart' ? 1 : 0, fr = !kk && !inc && this.R() < .05 && this.P[i].s ? 1 : 0;
      if (inc === 'kart') rk.var = 0; if (!iptal) { this.g[t]++; this.mom = t ? -.7 : .7; } this.olay('gol', { y: t, i, a, iptal, inc, ofs: of && inc ? { x: of.x, px: of.px, pz: of.pz } : null, g: this.g.slice(), dk: this.dk(), kk, fr, oz: 1, b: this.yerB() });
      if (fr) { const p = this.P[i]; p.sari++; const at = p.sari > 1; this.olay(at ? 'kirmizi' : 'sari', { i, iki: at ? 1 : 0, fr: 1 }); if (at) p.out = true; }
      this.ofs = this.ofsB = null; this.pasOnce = null; this.kendi = null; this.P.forEach(p => { p.hx = p.x + p.vx * .3; p.hz = p.z + p.vz * .3; p.hk = .4; }); this.golS = { at: this.t + .6 }; this.santraT = 1 - t;
    }
    golSonrasi() { this.basla(this.santraT); }

    /* ---------- net pozisyon kararları ---------- */
    /* v: { x:-1|0|1, y:0|1 } vuranın gözünden */
    kararVer(v) { const c = this.karar; if (!c) return; if (this.seri) return this.kararVur(v); const s = this.P[c.kim]; this.kv = { c, v, t: this.t, x: s.x, z: s.z, s: c.tip === 'karsi' ? .3 : .6 }; this.karar = null; this.dur = null; }
    kararVur(v) {
      const c = this.karar; this.karar = null; this.dur = null; if (!c) return; const s = this.P[c.kim], d = this.d(c.y), R = this.R, ye = kis((s.r - 58) / 36, 0, 1), gk = this.P[(1 - c.y) * 7], gz = kis((gk.r - 62) / 30, 0, 1); let z = v.x * d * KG * (.66 + R() * .2), y = v.y ? 1.75 + R() * .6 : .28 + R() * .4, kay = (v.y ? .14 : .06) * (1.5 - ye) + (c.tip === 'fk' ? .1 : 0);
      if (!v.x) z = this.n() * .5;
      /* kaleci vuruşu okur: köşeye ve yukarı gideni çıkarmak zor, ortaya vurulan kolay */
      let kurt = R() < kis((c.tip === 'pen' ? .39 : c.tip === 'karsi' ? .42 : .5) + (gz - .5) * .26 - (ye - .5) * .22 - (v.y ? .1 : 0) + (v.x ? 0 : .2) - (s.tz === 'bitir' ? .05 : 0), .08, .9); if (gk.out) kurt = false;
      let k = kurt ? v.x : R() < .5 ? v.x : [-1, 0, 1].filter(q => q !== v.x)[R() < .5 ? 0 : 1]; if (R() < kay) { kurt = false; if (v.y) y = KY + .35 + R() * .8; else z = (v.x || (R() < .5 ? 1 : -1)) * d * (KG + .35 + R() * .9); }
      s.dur = 0; gk.dur = 0; gk.ucus = null; this.sahip = s; this.sutCek(s, { z, y, v: c.tip === 'fk' ? 24 : c.tip === 'pen' ? 25 : 22, eg: c.tip === 'fk' ? (v.x || (R() < .5 ? 1 : -1)) * -(6 + ye * 4) : 0, tur: c.tip === 'fk' ? 'frikik' : '', kurt, yon: k ? k * d : Math.sign(z - gk.z) || 1 });
    }
    /* seri penaltı: tek vuruş sahnesi */
    penKur(t, s) {
      this.seri = 1; this.temiz(); this.P.forEach(p => { if (p.out) return; this.dizYer(p, p.t * .9 - 1, (p.t ? 1 : -1) * (2 + p.s * 1.3)); p.a = 0; }); const k = this.P[t * 7 + s], g = this.P[(1 - t) * 7]; this.dizYer(k, BX - PN - 3, -1.1); k.a = 0; g.out = false; this.dizYer(g, BX - .4, 0); g.a = Math.PI; this.topYer(BX - PN, 0); this.cik = []; this.tam = []; this.ev = []; this.goster = 1; this.kesim(); this.karar = { tip: 'pen', kim: k.i, y: t };
    }
    /* vuruşu oynat, gol mü döndür */
    penAt(v) {
      const y = this.karar.y, s = this.P[this.karar.kim], x0 = s.x, z0 = s.z, b = this.b; let n = 0, gol = 0, bit = 0; const ad = () => { this.t += DT; if (++n % KARE === 0) this.kaydet(); };
      for (let i = 0; i < 32; i++) { const u = (i + 1) / 32; s.x = x0 + (BX - PN - .55 - x0) * u * u; s.z = z0 * (1 - u * u) - .12; ad(); } this.kararVur(v);
      for (let i = 0; i < 90; i++) { if (gol) { this.fizik(b, DT); this.agda(b); } else { this.topAdim(); this.ucur(); this.kurtar(); if (this.sahip) { this.sahip.elde = 1; this.surTop(this.sahip); } } this.kosu(); if (!bit && Math.abs(b.x) > BX + TR) { bit = 1; if (Math.abs(b.z) < KG && b.y < KY) { gol = 1; this.olay('pgol', { y, i: s.i, b: this.yerB() }); } else this.olay('pkac', { y, i: s.i }); } ad(); }
      if (!bit) this.olay('pkac', { y, i: s.i }); this.kaydet(); const c = this.kes_(99); this.cik = []; c.dk = 'Penaltı'; c.dur = 'pen'; c.gol = gol; return c;
    }
    rastV() { const z = this.R(); return { x: z < .42 ? -1 : z < .84 ? 1 : 0, y: this.R() < .4 ? 1 : 0 }; }
    rastK() { return 0; }
  }
  kok.MOTOR = { Mac, CAL, CAL, CAL, TAK, DIZ, BX, BZ, KG, KY, CX, CZ, PN, TR, HZ: 1 / (DT * KARE) }; if (typeof module !== 'undefined') module.exports = kok.MOTOR;
})(typeof window !== 'undefined' ? window : globalThis);
