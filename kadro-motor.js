/* Transfer Gecesi maç motoru: 7'ye 7, gerçek zamanlı küçük bir futbol benzetimi. Ekransız çalışır.
   Oyunu kuran birkaç saniyelik parçalar üretir, bütün ekranlar aynı bandı oynatır. Takım 0 artı x yönüne hücum eder. */
(function (kok) {
  const BX = 30, BZ = 20, KG = 3.1, KY = 2.5, DT = .02, KARE = 4, G = 9.8, CX = 11, CZ = 11;
  const kis = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot;
  /* diziliş: kendi kalesi eksi yönde; h topu varken, s savunurken */
  const DZ = { h: [[-27, 0], [-12, -8], [-12, 8], [-5, 0], [4, 1], [12, -10], [12, 10]], s: [[-28.6, 0], [-17, -5], [-17, 5], [-11, 0], [-5, 0], [3, -7], [3, 7]] };
  /* dizilişler: aynı yedi mevki, sahadaki yerleri değişir */
  const DIZ = {
    denge: DZ,
    savunma: { h: [[-27, 0], [-12, -9], [-12, 9], [-9, 0], [1, 0], [8, -9], [11, 8]], s: [[-28.6, 0], [-18, -6.5], [-18, 6.5], [-13.5, 0], [-9, -4], [-7, 5], [2, 4]] },
    orta:    { h: [[-27, 0], [-12, -8], [-12, 8], [-5, 0], [3, 7], [4, -8], [13, 0]], s: [[-28.6, 0], [-17, -5], [-17, 5], [-11, 0], [-5, 7], [-5, -7], [4, 0]] },
    hucum:   { h: [[-27, 0], [-12, -8], [-12, 8], [-4, 0], [7, 0], [12, -9], [12, 9]], s: [[-28.6, 0], [-17, -5], [-17, 5], [-11, 0], [-3, 0], [4, -8], [4, 8]] }
  };
  const TAK = {
    dengeli: { hat: 0, pres: 1, ileri: 0, hiz: 1, sut: 1, en: .9, sert: 1 }, otobus: { hat: -3, pres: 1, ileri: -1.5, hiz: 1, sut: 1.1, en: 1.5, sert: 1 },
    hucum: { hat: 3, pres: 1, ileri: 5, hiz: 1.05, sut: 1.3, en: -2.2, sert: 1.25 }, pres: { hat: 2, pres: 2, ileri: 1, hiz: 1.03, sut: 1, en: -3.4, sert: 1.3 }, kontra: { hat: -2, pres: 1, ileri: 3, hiz: 1.01, sut: 1.1, en: .6, sert: 1 }
  };
  const OLUM = { hat: -1, pres: 1, ileri: 6, hiz: 1.09, sut: 1.7, en: -1, sert: 1.5 };
  /* kim kimi yener: güç puanı olarak */
  const YEN = { kontra: { hucum: 4.5, pres: 6 }, hucum: { otobus: 3 }, pres: { dengeli: 3 }, dengeli: { kontra: 2 }, otobus: { kontra: 2 } };
  class Mac {
    /* tk: [{ g:[7 güç], u: kimya, son, var }], taktik: t => ad, insan: [bool, bool] */
    constructor(o) {
      this.hk = o.hakem || { faul: 1, kart: 1, pen: 1 }; this.hv = o.hava || { surt: 1, hiz: 1, tut: 1 }; this.komik = !!o.komik; this.bagli = o.tk.map(k => new Set(k.bag || []));
      this.o = o; this.sure = o.sure || 60; this.R = o.rnd || Math.random; this.t = 0; this.oyn = 0; this.g = [0, 0]; this.en = [100, 100]; this.P = []; this.ist = [[0, 0, 0, 0], [0, 0, 0, 0]]; this.top0 = [0, 0]; this.net = [0, 0]; this.uz = 0;
      o.tk.forEach((k, t) => k.g.forEach((r, s) => this.P.push({ i: t * 7 + s, t, s, r: r + (k.u || 0), r0: r + (k.u || 0), x: 0, z: 0, vx: 0, vz: 0, fx: t ? -1 : 1, fz: 0, dur: 0, cd: 0, kc: 0, sari: 0, out: false, kos: 0, kx: 0, kz: 0, kon: 100 })));
      this.b = { x: 0, y: .22, z: 0, vx: 0, vy: 0, vz: 0, eg: 0 }; this.ol = []; this.kes = true; this.basla(this.R() < .5 ? 0 : 1);
    }
    n() { return this.R() + this.R() + this.R() - 1.5; }                 // yaklaşık normal, sapma .5
    d(t) { return this.seri ? 1 : t ? -1 : 1; }   // seri penaltıda herkes aynı kaleye atar
    ta(t) { if (this.olumKalim(t)) return OLUM; const k = TAK[this.o.taktik(t)] || TAK.dengeli; return this.olumKalim(1 - t) ? Object.assign({}, k, { sut: k.sut * 1.6, ileri: k.ileri + 5 }) : k; }   // rakip yüklenince arkada boşluk açılır
    /* 80'den sonra geride olan takım her şeyini ileri yığar; arkası boş kalır */
    olumKalim(t) { return !this.seri && this.oyn >= this.sure * 80 / 90 && this.g[t] < this.g[1 - t]; }
    dz(t) { return DIZ[this.o.dizilis && this.o.dizilis(t)] || DZ; }
    olay(tip, e) { this.ol.push(Object.assign({ t: +this.t.toFixed(2), tip }, e)); }
    dk() { return this.uz ? '90+' + Math.min(5, 1 + Math.floor(this.uz / 1.5)) : Math.min(90, Math.floor(this.oyn / this.sure * 90) + 1); }
    basla(t) {   // santra
      this.P.forEach(p => { if (p.out) return; const q = this.dz(p.t)[p.t === t ? 'h' : 's'][p.s], d = this.d(p.t); p.x = d * Math.min(q[0] * .9, -1.5); p.z = q[1]; p.vx = p.vz = 0; p.fx = d; p.fz = 0; p.dur = p.cd = p.kc = 0; });
      const k = this.sec(t, [4, 5, 3, 6, 1]); k.x = -this.d(t) * .7; k.z = 0; Object.assign(this.b, { x: 0, y: .22, z: 0, vx: 0, vy: 0, vz: 0, eg: 0 }); this.sahip = k; this.al = this.t + .15; this.sonT = t; this.kur = null; this.pasH = null; this.olu = null; this.karar = null; this.kv = null; this.degis = -9; this.kes = true; this.santra = true;
    }
    sec(t, L) { for (const s of L) { const p = this.P[t * 7 + s]; if (!p.out) return p; } return this.P[t * 7]; }

    /* ---------- bir parça üret ---------- */
    ilerle(sn) {
      const f = [], t0 = this.t, kes = this.kes, son = this.t + sn; this.kes = false; this.ol = []; this.dur = null; this.yaz(f); let n = 0;
      while (this.t < son - 1e-6 && !this.dur) { this.adim(); if (++n % KARE === 0) this.yaz(f); }
      while (n % KARE) { this.t += DT; this.topFizik(); n++; if (n % KARE === 0) this.yaz(f); }
      const c = { t: +t0.toFixed(2), s: +this.t.toFixed(2), f, ol: this.ol, dk: this.dk(), g: this.g.slice(), en: this.en.map(Math.round), kon: this.P.map(p => Math.round(p.kon)), dur: this.dur }; if (kes) c.kes = 1; return c;
    }
    yaz(f) { const b = this.b, q = [Math.round(b.x * 100), Math.round(b.y * 100), Math.round(b.z * 100), this.sahip ? this.sahip.i : -1]; for (const p of this.P) q.push(Math.round(p.x * 100), Math.round(p.z * 100)); f.push(q); }

    adim() {
      this.t += DT; this.oyn += DT; if (this.oyn >= this.sure) this.uz += DT; const T = this.t;
      if (this.kv) { const q = this.kv, p = this.P[q.c.kim], u = kis((T - q.t) / .5, 0, 1), d = this.d(q.c.y); p.vx = d * 4.5 * u; p.vz = (this.b.z - q.z) * 1.6; p.x = q.x + (this.b.x - d * .55 - q.x) * u * u; p.z = q.z + (this.b.z - .15 - q.z) * u * u; p.fx = d; if (u >= 1) { this.kv = null; this.karar = q.c; this.kararVur(q.v, q.k); } return; }
      if (!(Math.round(T / DT) % 25)) this.en = this.en.map((e, t) => kis(e + this.ta(t).en * .5 * 60 / this.sure, 0, 100)), this.P.forEach(p => { this.konGuncelle(p), p.r = p.r0 + (p.kon - 70) * .03 + (this.olumKalim(p.t) && p.s ? (p.s > 2 ? 12 : -14) : 0) + (this.olumKalim(1 - p.t) && p.s > 2 ? 12 : 0) + (this.o.tk[p.t].tarz === this.o.taktik(p.t) ? 1.5 : 0) + ((YEN[this.o.taktik(p.t)] || {})[this.o.taktik(1 - p.t)] || 0) - (1 - this.en[p.t] / 100) * 7; });
      if (this.sahip) this.top0[this.sahip.t] += DT;
      if (this.olu) this.oluAdim(); else { this.dusun(); this.topIsi(); }
      this.kosu(); if (!this.olu && !this.dur) this.sinir();
      if (this.uz && !this.dur && !this.olu) this.bitisBak();
    }
    /* oyuncu kondisyonu: hızlı koştukça düşer, yavaşlayınca toplar; takım enerjisi düşükse daha çabuk biter (yarım saniyede bir) */
    konGuncelle(p) { if (p.out) return; const v = hyp(p.vx, p.vz), k = 60 / this.sure, takim = (.7 + .6 * (1 - this.en[p.t] / 100)) * (this.o.tk[p.t].kond || 1); p.kon = kis(p.kon + (v > 4.5 ? -(v - 4.5) * .55 * takim * (p.s ? 1 : .4) : (4.5 - v) * .28) * k, 20, 100); }
    bitisBak() {
      const b = this.b, s = this.sahip, tehlike = this.kur || (s ? b.x * this.d(s.t) > 6 : Math.abs(b.x) > 14);
      if (this.k95 != null) { if (this.uz > this.k95S || (s && s.t !== this.k95)) this.dur = 'bitis'; return; }
      if (tehlike && this.uz < 5) return;
      const t = [0, 1].find(q => this.o.tk[q].son && this.g[q] <= this.g[1 - q]);
      if (t != null) { this.o.tk[t].son = 0; this.k95 = t; this.k95S = this.uz + 7; this.basla(t); const d = this.d(t); this.P.forEach(p => { if (!p.out && p.s) p.x = kis(p.x + d * (p.t === t ? 14 : 12), -26, 26); }); this.sahip.x = d * 8; this.b.x = d * 9; this.olay('k95', { y: t }); this.dur = 'ara'; return; }
      this.dur = 'bitis';
    }

    /* ---------- hız sınırı ve koşu ---------- */
    hizi(p) { const e = (this.en[p.t] + p.kon) / 200, ko = this.o.taktik(p.t) === 'kontra' && this.t - this.degis < 3.2 && this.sonT === p.t ? 1.1 : 1; return (7.3 + (p.r - 60) * .035) * (.86 + .14 * e) * this.ta(p.t).hiz * this.hv.hiz * (p.sakat ? .74 : 1) * ko * (this.sahip === p ? .95 : 1); }
    git(p, x, z, k) { p.hx = x; p.hz = z; p.hk = k == null ? 1 : k; }
    kosu() {
      const T = this.t, L = this.P;
      if (this.komik && !this.olu && this.R() < DT * .045 * (this.hv.surt < 1 ? 2 : 1)) { const p = L[Math.floor(this.R() * 14)]; if (!p.out && p.s && !p.ucus && T >= p.dur && Math.hypot(p.vx, p.vz) > 4.5) { if (this.sahip === p) this.birak(p, 1.2); p.dur = p.cd = T + 1.3; this.olay('komik', { i: p.i, tur: 'kaydi' }); } }
      for (const p of L) {
        if (p.out) { if (p.cik) { p.x += (p.cik[0] - p.x) * .015; p.z += (p.cik[1] - p.z) * .015; } continue; } if (p.ucus) { const u = p.ucus; if (T < u.t1) { p.x += u.vx * DT; p.z += u.vz * DT; } else { p.vx = p.vz = 0; if (T > u.son) p.ucus = null; } continue; }
        let wx = 0, wz = 0; if (T >= p.dur && p.hx != null) { const dx = p.hx - p.x, dz = p.hz - p.z, u = hyp(dx, dz), v = Math.min(this.hizi(p) * p.hk, u * 4.2); if (u > .05) { wx = dx / u * v; wz = dz / u * v; } }
        const ax = wx - p.vx, az = wz - p.vz, a = hyp(ax, az), m = (T < p.dur ? (p.kay ? 9 : 14) : 16.5) * DT; if (a > m) { p.vx += ax / a * m; p.vz += az / a * m; } else { p.vx = wx; p.vz = wz; }
        p.x = kis(p.x + p.vx * DT, -BX - 1.5, BX + 1.5); p.z = kis(p.z + p.vz * DT, -BZ - 1.5, BZ + 1.5); const v = hyp(p.vx, p.vz); if (v > .8) { p.fx = p.vx / v; p.fz = p.vz / v; }
      }
      for (let i = 0; i < 14; i++) for (let j = i + 1; j < 14; j++) { const a = L[i], b = L[j]; if (a.out || b.out || a.ucus || b.ucus) continue; const dx = b.x - a.x, dz = b.z - a.z, u = dx * dx + dz * dz, r = .72; if (u < r * r && u > 1e-5) { const q = Math.sqrt(u), s = (r - q) / q * .5; a.x -= dx * s; a.z -= dz * s; b.x += dx * s; b.z += dz * s; } }
    }

    /* ---------- yerleşim ve kararlar ---------- */
    yer(p, h) {
      const q = this.dz(p.t)[h ? 'h' : 's'][p.s], d = this.d(p.t), k = this.ta(p.t), bx = this.b.x * d, ek = h ? k.ileri * (p.s > 2 ? 1 : .5) : k.hat;
      let x = q[0] + bx * (h ? .56 : .5) + ek, z = q[1] * (h ? 1.05 : .8) + this.b.z * (h ? .16 : .34); if (!h) x = Math.min(x, bx + (p.s > 4 ? 6 : 1.5)); return [d * kis(x, -27.5, 26), kis(z, -18.5, 18.5)];
    }
    xg(x, z, t) { const dx = BX - x * this.d(t), u = hyp(dx, z); if (dx < .4) return 0; const a = Math.atan2(KG * 2 * dx, dx * dx + z * z - KG * KG), ac = a < 0 ? a + Math.PI : a; return kis(.72 * Math.exp(-(u - 5) / 8) * Math.min(1, ac / .55), 0, .75); }
    yakin(x, z, t, yok) { let e = null, m = 99; for (const p of this.P) { if (p.t !== t || p.out || p === yok) continue; const u = hyp(p.x - x, p.z - z); if (u < m) { m = u; e = p; } } return [e, m]; }
    hat(x, z, X, Z, t, v) {   // pas yolunun kesilme tehlikesi, 0-1
      const dx = X - x, dz = Z - z, L = hyp(dx, dz); let r = 0; for (const p of this.P) { if (p.t !== t || p.out) continue; const u = ((p.x - x) * dx + (p.z - z) * dz) / (L * L); if (u < .06 || u > 1.04) continue; const q = Math.abs((p.x - x) * dz - (p.z - z) * dx) / L, m = (q - .6) / 7 + .22 - u * L / v; r = Math.max(r, 1 / (1 + Math.exp(m / .09))); } return r;
    }
    dusun() {
      const T = this.t, s = this.sahip, b = this.b; if (!(Math.round(T / DT) % 5)) this.plan();
      if (s && T > this.al && T >= s.dur) this.oyna(s);
      if (this.sahip) this.mudahale(this.sahip);
    }
    plan() {
      const s = this.sahip, b = this.b, T = this.t, h = s ? s.t : this.pasH ? this.pasH.t : -1;
      for (const t of [0, 1]) {
        const E = this.P.filter(p => p.t === t && !p.out), d = this.d(t), k = this.ta(t), hu = t === h; let kap = null;
        if (!s && !(this.pasH && this.pasH.t !== t && T < this.pasT + .3)) {   // sahipsiz top: ilk yetişecek olan gider
          const Y = this.yol(); let m = 99; for (const p of E) { if (T < p.dur - .2) continue; const v = this.hizi(p); if (!p.s && !(Math.abs(b.x) > BX - CX - 1 && b.x * d < 0) ) continue; for (const q of Y) if (q[1] < 1.9 && hyp(p.x - q[0], p.z - q[2]) <= v * .92 * q[3] + .45) { const w = q[3] + (this.pasH === p ? -.5 : 0) + (p.s ? 0 : .15); if (w < m) { m = w; kap = p; p.kx = q[0]; p.kz = q[2]; } break; } }
          if (!kap && E.length > 1) { kap = this.yakin(b.x, b.z, t, E.find(p => !p.s))[0]; if (kap) { const q = Y[Y.length - 1]; kap.kx = q[0]; kap.kz = q[2]; } }
          if (kap) this.git(kap, kap.kx, kap.kz, 1.04);
        }
        const S = E.filter(p => p.s && p !== kap && p !== s).sort((a, c) => hyp(a.x - b.x, a.z - b.z) - hyp(c.x - b.x, c.z - b.z)); let pr = hu ? 0 : s ? k.pres : k.pres - 1; if (s && !s.s) pr = Math.max(0, k.pres - 2);
        const cizgi = this.sonAdam(1 - t);
        E.forEach(p => {
          if (p === kap || p === s) return; if (!p.s) return this.kaleci(p, hu); const q = this.yer(p, hu);
          if (!hu) {
            const n = S.indexOf(p);
            if (n < pr && s) { const o = 1.0 + n * .5, kx = -d * BX - s.x, kz = -s.z * .8, u = hyp(kx, kz) || 1, ta = Math.min(.35, hyp(p.x - s.x, p.z - s.z) / 12); return this.git(p, s.x + s.vx * ta + kx / u * (n ? 2.6 : o * .75) + 0, s.z + s.vz * ta + kz / u * (n ? 2.6 : o * .75) + (n === 2 ? 2 : 0), 1.03); }   // basan oyuncu kale ile topun arasına girer
            if (n === pr && s && b.x * d < 4) { const u = .3; return this.git(p, b.x + (-d * BX - b.x) * u, b.z * (1 - u), .95); }                 // arkasını kollayan
            /* adam paylaş: bölgesindeki rakibin kale tarafında dur */
            let a = null, m = 9; for (const o of this.P) { if (o.t === t || o.out || !o.s || o === s) continue; const w = hyp(o.x - q[0], o.z - q[1]) - (o.x * -d > 14 ? 2 : 0); if (w < m && !E.some(y => y !== p && y.adam === o && y.s < p.s)) { m = w; a = o; } } p.adam = a; if (a) { const w = p.s < 4 ? .5 : .25; q[0] += (a.x - d * 1.3 - q[0]) * w; q[1] += (a.z * .93 - q[1]) * w; }
            return this.git(p, q[0], q[1], .93);
          }
          p.adam = null;
          /* topsuz hücum: forvetler savunma arkasına koşar, ötekiler pas açısı arar */
          if (p.s > 3 && T > p.kos) { if (this.R() < .62) { p.kos = T + 1.1 + this.R(); p.kosZ = kis(p.z * .45 + this.n() * 5, -9, 9); p.kosT = T + 1.2; } else { p.kos = T + .5; p.kosT = 0; } }
          if (p.s > 3 && T < p.kosT && s) return this.git(p, d * kis(Math.max(cizgi + 5.5, p.x * d + 4), -5, 25), p.kosZ, 1.03);
          if (p.yerT > T && p.yerH === h && hyp(q[0] - p.yerQ[0], q[1] - p.yerQ[1]) < 4.5) return this.git(p, p.yerS[0], p.yerS[1], .86);   // seçtiği boşluğa koşusunu tamamlar
          let iyi = null, m = -9; for (let i = 0; i < 5; i++) { const X = q[0] + (i ? this.n() * 7 : 0), Z = kis(q[1] + (i ? this.n() * 7 : 0), -18.5, 18.5), o = this.yakin(X, Z, 1 - t)[1], w = Math.min(o, 5) * .22 - hyp(X - q[0], Z - q[1]) * .06 - (s ? this.hat(s.x, s.z, X, Z, 1 - t, 17) * .6 : 0) - hyp(X - p.x, Z - p.z) * .03; if (w > m) { m = w; iyi = [X, Z]; } }
          p.yerS = iyi; p.yerQ = q.slice(); p.yerH = h; p.yerT = T + .55 + this.R() * .45; this.git(p, iyi[0], iyi[1], .86);
        });
      }
    }
    sonAdam(t) { const d = this.d(1 - t); let L = this.P.filter(p => p.t === t && p.s && !p.out).map(p => p.x * d).sort((a, b) => b - a); return L[0] != null ? L[0] : 0; }
    kaleci(p, hu) {
      const d = this.d(p.t), b = this.b, gx = -d * BX, u = hyp(b.x - gx, b.z); if (p.ucus) return;
      if (this.karsi && this.sahip && this.sahip.t !== p.t) { const a = this.sahip; return this.git(p, gx + (a.x - gx) * .36, a.z * .36, .8); }
      if (this.gkCik === p.t) return this.git(p, d * 24, 1, 1.1);
      const o = hu ? kis(u * .16, 1, 7) : kis((u - 7) * .1, .7, 3); this.git(p, gx + (b.x - gx) / u * o, b.z / u * o * 1.05, .75);
    }
    yol() {   // topun önündeki 2.2 saniye
      if (this._y && this._yt === this.t) return this._y; const c = Object.assign({}, this.b), Y = []; for (let i = 1; i <= 110; i++) { this.fizik(c, DT); if (!(i % 5)) Y.push([c.x, c.y, c.z, i * DT]); } this._yt = this.t; return this._y = Y;
    }
    fizik(b, dt) {
      b.vy -= G * dt; const v = hyp(b.vx, b.vz); if (b.y > .24 || b.vy > .5) { if (!b.duz) { b.vx *= 1 - .10 * dt; b.vz *= 1 - .10 * dt; } if (b.eg) { b.vz += b.eg * dt; } } else if (v > 0) { const k = Math.max(0, v - (2.6 + v * .16) * this.hv.surt * dt) / v; b.vx *= k; b.vz *= k; }
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < .22) { b.y = .22; b.duz = 0; b.eg = 0; b.vy = b.vy < -1.4 ? -b.vy * .52 : 0; if (b.vy) { b.vx *= .86; b.vz *= .86; } }
    }
    topFizik() { const s = this.sahip, b = this.b; if (!s) return this.fizik(b, DT); const v = hyp(s.vx, s.vz), a = .52 + Math.min(.5, v * .055) * (.55 + .45 * Math.sin(this.t * 13)), k = .32; b.x += (s.x + s.fx * a - b.x) * k; b.z += (s.z + s.fz * a - b.z) * k; b.y += ((s.elde ? 1.1 : .22) - b.y) * k; b.vx = s.vx; b.vz = s.vz; b.vy = 0; }

    /* ---------- topla oynayan ---------- */
    oyna(s) {
      const T = this.t, d = this.d(s.t), k = this.ta(s.t), R = this.R, b = this.b, [rk, ru] = this.yakin(s.x, s.z, 1 - s.t);
      if (!s.s) { if (T < this.al + .35) return this.git(s, s.x + d * .4, s.z, .4); return this.pasSec(s, true); }
      /* sürüş yönü: kaleye doğru, önündeki rakipten kaçarak */
      if (T >= (s.yonT || 0)) {
        s.yonT = T + .16; let iyi = null, m = -99; const gx = d * BX - s.x, gz = -s.z * (s.x * d > 8 ? 1 : .25), ga = Math.atan2(gz, gx); for (let i = -4; i <= 4; i++) { const a = ga + i * .36, X = s.x + Math.cos(a) * 4, Z = s.z + Math.sin(a) * 4; if (Math.abs(Z) > BZ - .8 || Math.abs(X) > BX - .8) continue; let o = 9; for (const p of this.P) if (p.t !== s.t && !p.out && T >= p.dur) o = Math.min(o, hyp(p.x + p.vx * .25 - X, p.z + p.vz * .25 - Z), hyp(p.x - (s.x + X) / 2, p.z - (s.z + Z) / 2) + .5); const w = Math.min(o, 4) * .5 - Math.abs(i) * .17 + R() * .12; if (w > m) { m = w; iyi = [X, Z, o]; } } s.yol = iyi || [s.x + d * 2, s.z * .8, 1];
      }
      this.git(s, s.yol[0], s.yol[1], 1);
      if (T < (s.dusT || 0)) return; s.dusT = T + .13 + R() * .1;
      const u = hyp(d * BX - s.x, s.z), x = this.xg(s.x, s.z, s.t), bk = this.hat(s.x, s.z, d * BX, s.z * .1, 1 - s.t, 60);
      /* net pozisyon: önünde kaleciden başka kimse yok, seçim ekrana gelir */
      if (u < 16 && u > 6 && Math.abs(s.z) < 10 && this.net[s.t] < 2 && (this.o.insan[0] || this.o.insan[1]) && this.uz < 5) { let bos = true; for (const p of this.P) if (p.t !== s.t && p.s && !p.out && (p.x - s.x) * d > -.4 && Math.abs(p.z - (s.z + (0 - s.z) * kis((p.x - s.x) * d / (BX - s.x * d), 0, 1))) < 2.6) bos = false; if (bos && ru > 1.1) { this.net[s.t]++; this.karar = { tip: 'karsi', kim: s.i, y: s.t }; this.dur = 'karar'; return; } }
      let sut = u < 25 ? (x * 3.5 + .17) * k.sut * (1 - bk * .45) + (u < 10 ? .3 : 0) : -1; if (ru < 1.4) sut += .06; if ((this.uz || this.oyn > this.sure * .9) && u < 24) sut += .5;
      const pas = this.pasBak(s), sur = .5 + Math.min(s.yol[2], 4) * .06 - (ru < 1.7 ? .22 : 0) - (s.x * d > 24 ? .35 : 0) + (p => p > .9 ? .05 : 0)(x);
      if (sut > .24 && sut + R() * .15 > Math.max(pas ? pas.w : 0, sur)) return this.sutCek(s);
      if (pas && pas.w + R() * .12 > sur && T - this.al > .12) this.pasVer(s, pas);
    }
    pasBak(s, gk) {
      const d = this.d(s.t); let iyi = null;
      for (const p of this.P) {
        if (p.t !== s.t || p === s || p.out || !p.s || this.t < p.dur) continue; const u0 = hyp(p.x - s.x, p.z - s.z), v = kis(11 + u0 * .42, 12, 21), tt = u0 / v * 1.05, X = kis(p.x + p.vx * tt * .9, -28.5, 28), Z = kis(p.z + p.vz * tt * .9, -19, 19), u = hyp(X - s.x, Z - s.z); if (u < 3.5 || u > 36) continue;
        const yer = this.hat(s.x, s.z, X, Z, 1 - s.t, v), hv = u > 17 ? .62 + (u > 26 ? .1 : 0) : 1, ha = yer > hv + .16, o = this.yakin(X, Z, 1 - s.t)[1], g = (X - s.x) * d;
        const w = .42 + g * .021 + Math.min(o, 5) * .05 - (ha ? hv : yer) * .8 + this.xg(X, Z, s.t) * 1.3 - (u > 22 ? .12 : 0) - (X * d < -20 ? .15 : 0) + (this.pasOnce === p ? -.12 : 0); if (!iyi || w > iyi.w) iyi = { p, X, Z, u, v, ha, w };
      } return iyi;
    }
    pasSec(s) { const q = this.pasBak(s, true), R = this.R; if (q && q.w > .35) return this.pasVer(s, q); const p = this.sec(s.t, R() < .5 ? [5, 6, 4] : [6, 5, 4]); this.pasVer(s, { p, X: p.x + this.d(s.t) * 2, Z: p.z, u: hyp(p.x - s.x, p.z - s.z), v: 19, ha: true }); }
    birak(s, kc) { this.sahip = null; this.sonT = s.t; this.sonP = s; s.kc = this.t + (kc || .4); s.elde = 0; this.karsi = 0; }
    pasVer(s, q) {
      const b = this.b, e = (1.3 - (s.r - 60) / 45) * (s.s ? 1 : .8) * (q.p && this.bagli[s.t].has(Math.min(s.s, q.p.s) + '-' + Math.max(s.s, q.p.s)) ? .6 : 1), a = Math.atan2(q.Z - b.z, q.X - b.x) + this.n() * (.05 + .055 * e), u = hyp(q.X - b.x, q.Z - b.z); this.birak(s); this.pasOnce = s; this.pasH = q.p; this.pasT = this.t; { const d = this.d(s.t), R2 = this.P.filter(p => p.t !== s.t && !p.out).map(p => p.x * d).sort((x, y) => y - x), cizgi = Math.max(R2[1] != null ? R2[1] : 0, b.x * d, 0); this.ofs = q.p.s && q.p.x * d > 8 && q.p.x * d > cizgi - 2.6 ? { k: q.p, t: s.t, z: this.t, x: +(cizgi * d).toFixed(2), px: +(Math.max(q.p.x * d, cizgi + .5) * d).toFixed(2), pz: +q.p.z.toFixed(2) } : null; this.ofsB = this.ofs && this.R() < .85 ? this.ofs : null; if (!this.ofsB && q.p.s > 3 && this.t < q.p.kosT && q.p.x * d > 6 && q.p.x * d > cizgi - 4.5 && this.R() < .55) this.ofsB = { k: q.p, t: s.t, z: this.t, x: +(cizgi * d).toFixed(2), px: +((cizgi + .8) * d).toFixed(2), pz: +q.p.z.toFixed(2) }; }   // yardımcı bayrağı bazen hemen kaldırır s.fx = Math.cos(a); s.fz = Math.sin(a); this.olay('pas', { i: s.i, k: q.p.i });
      const orta = Math.abs(s.z) > 9 && s.x * this.d(s.t) > 13 && Math.abs(q.Z) < 8 && q.X * this.d(s.t) > 17;
      if (q.ha || orta) { const T = kis(.55 + u * .032, .75, 1.5), v = u * (1 + this.n() * .1 * e) / T; b.vx = Math.cos(a) * v; b.vz = Math.sin(a) * v; b.y = .35; b.vy = ((orta ? 1.7 : .3) - b.y + .5 * G * T * T) / T; }
      else { const v = q.v * (1 + this.n() * .1 * e) + 1.5; b.vx = Math.cos(a) * v; b.vz = Math.sin(a) * v; b.vy = u > 9 ? .9 : .3; } this._yt = -1;
    }

    /* ---------- şut ve kaleci ---------- */
    sutCek(s, hed) {
      const d = this.d(s.t), b = this.b, R = this.R, u = hyp(d * BX - s.x, s.z), gk = this.P[(1 - s.t) * 7], ye = kis((s.r - 55) / 40, 0, 1); let z, y, v;
      if (hed) { z = hed.z; y = hed.y; v = hed.v || 25; return this.vur(s, z, y, v, hed); } else {
        const kose = R() < .8 ? (gk.z > (s.z * .2) ? -1 : 1) : (gk.z > 0 ? 1 : -1), bas = this.yakin(s.x, s.z, 1 - s.t)[1] < 1.3 ? 1.25 : 1; z = kose * KG * (.5 + .38 * R()) + this.n() * (.55 + u * .075) * (1.25 - ye * .7) * bas; y = Math.max(.25, .35 + R() * 1.3 + this.n() * (.35 + u * .05) * (1.4 - ye * .7) * bas); v = 21 + ye * 5 + R() * 3;
      }
      /* uzaktan füze, kenardan plase, açılan kaleciye aşırtma */
      let tur = '', eg = 0; const acik = Math.abs(gk.x - d * BX);
      if (u < 17 && u > 7 && acik > 3 && R() < .5) { tur = 'asirtma'; v = 13.5; y = .5 + R() * 1.1; }
      else if (u > 13 && R() < .3 + (s.r - 80) * .012) { tur = 'fuze'; v += 6.5; }
      else if (Math.abs(s.z) > 3 && R() < .38) { tur = 'plase'; v -= 2; eg = (z > s.z ? 1 : -1) * 6.5; }
      this.vur(s, z, y, v, null, 0, tur, eg);
    }
    vur(s, z, y, v, hed, kafa, tur, egim) {
      const d = this.d(s.t), b = this.b, R = this.R, T = hyp(d * BX - b.x, z - b.z) / v, t = this.t; this.ist[s.t][0]++; this.birak(s, .5); this.pasH = null; b.duz = 1; b.eg = hed && hed.eg || egim || 0; b.vx = (d * BX - b.x) / T; b.vz = (z - b.z - .5 * b.eg * T * T) / T; b.vy = (y - b.y + .5 * G * T * T) / T; s.fx = d * .96; s.fz = kis((z - s.z) / 20, -.3, .3); this._yt = -1;
      const isa = Math.abs(z) < KG - .1 && y < KY - .1; if (isa) this.ist[s.t][1]++; this.olay('sut', { i: s.i, kafa: kafa ? 1 : 0, y: s.t, tur: tur || '' }); const gk = this.P[(1 - s.t) * 7]; if (gk.out) return;
      /* kaleci: topun kendi hizasından geçeceği noktaya uçar */
      const tg = Math.max(.08, (gk.x - b.x) / b.vx), Z = b.z + b.vz * tg + .5 * b.eg * tg * tg, Y = Math.max(.2, b.y + b.vy * tg - .5 * G * tg * tg), tep = hed && hed.tep != null ? hed.tep : .13 + R() * .09 - (gk.r - 70) * .0022, dz = Z - gk.z, sre = Math.max(0, tg - tep), er = .96 + Math.min(sre, .62) * (4.3 + (gk.r - 70) * .055), ulas = Math.abs(dz) <= er && Y < 2.5; let ok = ulas && R() < kis(.55 - (v - 20) * .012 + (gk.r - 78) * .011 - Math.max(0, Y - 1.7) * .22, .24, .95); if (hed && hed.kurt != null) ok = hed.kurt;
      const ko = ok && R() < .42 - (v - 22) * .03 + (Math.abs(dz) < .7 ? .4 : 0); this.kur = { t: t + tg, ok, Z, Y, gk, tut: ko, bas: t };
      if (Math.abs(dz) > .55 || Y > 1.5) { const yn = hed && hed.yon != null ? hed.yon : Math.sign(dz) || 1, vard = ok ? Math.max(0, Math.abs(dz) - 1.15) : kis(Math.abs(dz) - 1.45, .5, 2.4), sr = Math.max(.2, tg - tep), b1 = t + Math.min(tep, tg * .5); gk.ucT = { t: b1, yn, vard, sr, Y: ok ? Y : kis(Y, .4, 1.9), Z: ok ? Z : null }; } else gk.ucT = null;
    }
    ucur() { const gk = this.kur && this.kur.gk; if (!gk || !gk.ucT || this.t < gk.ucT.t) return; const u = gk.ucT; gk.ucT = null; gk.ucus = { t1: this.t + u.sr + .16, son: this.t + u.sr + .75, vx: 0, vz: u.yn * u.vard / u.sr }; gk.dur = this.t + u.sr + .8; gk.vx = gk.vz = 0; this.olay('dal', { i: gk.i, yn: u.yn, h: +u.Y.toFixed(2), sr: +u.sr.toFixed(2) }); }
    kurtar() {
      const k = this.kur, b = this.b, R = this.R; if (!k || this.t < k.t) return; this.kur = null; if (!k.ok) return; const gk = k.gk; b.x = gk.x + this.d(gk.t) * .35; b.duz = 0; b.eg = 0; this.sonT = gk.t; this.sonP = gk; this._yt = -1;
      if (this.komik && k.tut && R() < .16 / this.hv.tut) { const d = this.d(gk.t); this.olay('komik', { i: gk.i, tur: 'kacirdi' }); this.kendi = gk; b.x = gk.x - d * .2; b.z = gk.z + (R() < .5 ? -.7 : .7); b.y = .4; b.vx = -d * (2.6 + R() * 2.5); b.vz = this.n() * 2; b.vy = 1.2; gk.kc = gk.dur = this.t + 1.1; return; }
      if (k.tut && R() < this.hv.tut) { this.olay('kurt', { i: gk.i, tut: 1 }); this.sahip = gk; gk.elde = 1; this.al = this.t + (gk.ucus ? .75 : .3); this.degis = this.t; } else { this.olay('kurt', { i: gk.i }); const yn = Math.sign(k.Z - gk.z) || (R() < .5 ? -1 : 1), kor = R() < .7; b.vx = kor ? -this.d(gk.t) * (3 + R() * 3) : this.d(gk.t) * (3 + R() * 4); b.vz = yn * (5 + R() * 5); b.vy = 1.5 + R() * 3; gk.kc = this.t + .6; }
    }

    /* ---------- sahipsiz top ---------- */
    topIsi() {
      this.topFizik(); const b = this.b, T = this.t, R = this.R; if (this.sahip) return; this.ucur(); this.kurtar(); if (this.sahip) return; const v = hyp(b.vx, b.vz), sut = !!this.kur;
      if (this.kapma && T < this.kapma) return; let ad = null, m = 9;
      for (const p of this.P) { if (p.out || T < p.kc || T < p.dur || p.ucus) continue; const u = hyp(p.x - b.x, p.z - b.z); if (sut) { if (p.t !== this.sonT && p.s && u < .5 && b.y < 1.75 && R() < .5) { this.olay('blok', { i: p.i }); if (this.komik && Math.abs(b.x) > BX - 12 && R() < .3) { this.olay('komik', { i: p.i, tur: 'sektirdi' }); this.kur = null; b.duz = 0; b.vx *= .55; b.vz = this.n() * 4; b.vy = 1.5; this.kendi = p; this.sonT = p.t; this.sonP = p; p.kc = T + .8; this._yt = -1; return; } this.kur = null; b.duz = 0; b.vx = -b.vx * (.1 + R() * .25); b.vz = b.vz * .3 + this.n() * 10; b.vy = 1 + R() * 4; this.sonT = p.t; this.sonP = p; p.kc = T + .4; this._yt = -1; return; } continue; } const er = !p.s && Math.abs(p.x) > BX - CX ? 1.15 : this.pasH && p.t !== this.pasH.t ? .62 : .85; if (u < er && b.y < (p.s ? 2.55 : 2.6)) { const w = u - (p.r - 70) * .012 + (b.y > 1.25 ? this.n() * .5 : 0) - (this.pasH === p ? .15 : 0); if (w < m) { m = w; ad = p; } } }
      if (!ad) return;
      if (b.y > 1.25 && ad.s) return this.kafa(ad); if (!ad.s && b.y > .5) return this.sahiplen(ad, 1);
      const bek = this.pasH === ad, pc = kis(1.08 - v * .026 + (ad.r - 70) * .007 + (bek ? .32 : ad.t !== this.sonT ? -.12 : 0), .12, .985); if (R() < pc) return this.sahiplen(ad); b.vx = b.vx * .35 + this.n() * 5; b.vz = b.vz * .35 + this.n() * 5; b.vy = R() * 2; ad.kc = T + .3; this.sonT = ad.t; this.sonP = ad; this._yt = -1;
    }
    sahiplen(p, el) { if (p.t !== this.sonT) this.degis = this.t; if (this.pasH && this.pasH.t !== p.t && p.s) this.olay('kes', { i: p.i }); this.sahip = p; this.sonT = p.t; this.sonP = p; this.pasH = null; this.al = this.t + .16 + this.R() * .1; p.yonT = 0; p.elde = p.s ? 0 : 1; this.b.duz = 0; this.b.eg = 0; this.gkCik = null; }
    kafa(p) {
      const b = this.b, d = this.d(p.t), T = this.t, R = this.R; this.olay('kafa', { i: p.i }); p.dur = T + .25; const u = hyp(d * BX - p.x, p.z);
      if (u < 13 && p.x * d > 12) { this.sahip = p; return this.vur(p, kis((R() < .5 ? -1 : 1) * KG * .62 + this.n() * 2.6 * (1.4 - (p.r - 60) / 50), -6, 6), Math.max(.2, 1.1 + this.n() * 1.7), 14 + R() * 4, null, 1); }
      const e = p.x * d < -10, q = this.yakin(p.x + d * 7, p.z, p.t, p)[0]; this.sonT = p.t; this.sonP = p; p.kc = T + .4; this._yt = -1; this.pasH = e ? null : q; const a = e ? Math.atan2(this.n() * 9 + p.z * .4, d * 8) : Math.atan2(q.z - p.z, q.x - p.x), v = e ? 10 + R() * 4 : 7.5; b.vx = Math.cos(a) * v; b.vz = Math.sin(a) * v; b.vy = e ? 4 : -1.5; b.duz = 0;
    }

    /* ---------- ikili mücadele, faul, kart ---------- */
    mudahale(s) {
      const T = this.t, R = this.R; if (s.elde || T < this.al - .05) return;
      for (const p of this.P) {
        if (p.t === s.t || p.out || !p.s || T < p.cd || T < p.dur) continue; const u = hyp(this.b.x - p.x, this.b.z - p.z), v = hyp(p.vx, p.vz), k = this.ta(p.t), e = this.en[p.t] / 100; const kay = u > 1.1 && u < 2.5 && v > 3.6 && R() < .036 * k.sert; if (!(u < .98 || kay)) continue; p.cd = T + .7 + R() * .7;
        const ark = p.fx * s.fx + p.fz * s.fz > .55, pw = kis(.29 + (p.r - s.r) * .011 + (kay ? .1 : 0) - (ark ? .13 : 0) - (1 - e) * .12 + (k.sert - 1) * .15, .1, .75), ic = s.x * this.d(s.t) > BX - CX && Math.abs(s.z) < CZ, pf = ((kay ? .26 : .06) + (ark ? .06 : 0)) * k.sert * this.hk.faul * (this.o.tk[p.t].sert || 1) * (ic ? .75 * this.hk.pen : 1), z = R();
        this.olay(kay ? 'kay' : 'mud', { i: p.i }); p.fx = (this.b.x - p.x) / (u || 1); p.fz = (this.b.z - p.z) / (u || 1); if (kay) { p.kay = 1; p.vx = p.fx * 7.5; p.vz = p.fz * 7.5; p.dur = T + 1.0; } else { p.kay = 0; }
        if (z < pf) return this.faul(p, s, kay, ark);
        if (z < pf + pw) { this.ist[p.t][3]++; const b = this.b; if (!kay && R() < .5) { this.birak(s, .5); s.dur = T + .3; this.degis = T; this.sahiplen(p); this.al = T + .2; } else { this.birak(s, .45); s.dur = T + .28; this.sonT = p.t; this.sonP = p; const a = Math.atan2(p.fz, p.fx) + this.n() * 1.2, q = 5 + R() * 5; b.vx = Math.cos(a) * q; b.vz = Math.sin(a) * q; b.vy = R() * 1.5; this._yt = -1; p.kc = T + .15; } return; }
        if (!kay) p.dur = T + .38; if (R() < .5) this.olay('gec', { i: s.i });
      }
    }
    faul(p, s, kay, ark) {
      const T = this.t, R = this.R, d = this.d(s.t), ic = s.x * d > BX - CX && Math.abs(s.z) < CZ, u = hyp(d * BX - s.x, s.z); this.ist[p.t][2]++; this.birak(s); s.dur = T + 1.3; this.olay('faul', { i: p.i, k: s.i, pen: ic ? 1 : 0 }); let kart = 0; const z = R(); if (z < (.008 + (kay && ark ? .035 : 0)) * this.hk.kart) kart = 2; else if (z < (.13 + (kay ? .12 : 0) + (ark ? .07 : 0) + (ic ? .1 : 0)) * this.hk.kart) kart = 1;
      if (kart) { if (kart === 1) p.sari++; const at = kart === 2 || p.sari > 1; this.olay(at ? 'kirmizi' : 'sari', { i: p.i, iki: kart === 1 && at ? 1 : 0 }); if (at) { p.out = true; p.cik = [p.x * .3, 24]; } }
      if (!s.sakat && this.R() < (kay ? .14 : .025)) { s.sakat = 1; this.olay('sakat', { i: s.i }); }
      const bk = kart ? .9 : 0; this.pasH = null; this.kur = null; const X = ic ? d * (BX - 8.5) : kis(s.x, -28, 28), Z = ic ? 0 : s.z, vr = ic || (u < 21 && Math.abs(s.z) < 13), kim = vr ? this.enIyi(s.t) : this.yakin(X, Z, s.t, s)[0] || s;
      this.olu = { tip: ic ? 'pen' : vr ? 'fk' : 'serbest', x: X, z: Z, y: s.t, kim, at: T + (vr ? 1.5 : 1) + bk, bas: T + .5 };
    }
    enIyi(t) { return this.P.filter(p => p.t === t && !p.out && p.s).sort((a, b) => b.r + (b.s > 3 ? 6 : 0) - a.r - (a.s > 3 ? 6 : 0))[0]; }

    /* ---------- duran toplar ---------- */
    sinir() {
      const b = this.b, T = this.t; if (this.sahip && this.sahip.elde) return;
      const o = this.ofsB; if (o) { if (T - o.z > 3 || (this.sahip && this.sahip !== o.k && this.sahip !== this.pasOnce)) this.ofsB = null; else if (this.sahip === o.k || (T - o.z > .25 && hyp(b.x - o.k.x, b.z - o.k.z) < 1.6 && b.y < 2)) { const p = o.k, y = 1 - p.t; this.ofsB = this.ofs = null; this.olay('ofsayt', { i: p.i, y, x: o.x, px: o.px, pz: o.pz }); this.birak(p); this.pasH = null; this.kur = null; this.olu = { tip: 'serbest', x: kis(p.x, -28, 28), z: p.z, y, kim: this.yakin(p.x, p.z, y)[0], at: T + 2.4, bas: T + .9 }; return; } }
      if (Math.abs(b.x) > BX) {
        const t = b.x > 0 ? 0 : 1, a = Math.abs(b.z), px = Math.sign(b.x);   // t: bu kaleye hücum eden
        if (!this.gectiX) { this.gectiX = 1; const dir = (a > KG - .13 && a < KG + .2 && b.y < KY + .1) || (a < KG && b.y > KY - .12 && b.y < KY + .2); if (dir && this.R() < .8) { this.olay('direk', {}); this.kur = null; b.duz = 0; b.eg = 0; b.x = px * (BX - .1); b.vx = -b.vx * (.35 + this.R() * .2); b.vz += this.n() * 6; this._yt = -1; this.gectiX = 0; return; } if (a < KG && b.y < KY) return this.gol(t); }
        this.gectiX = 0; if (this.sahip) this.birak(this.sahip); this.kur = null; const kor = this.sonT !== t, y = kor ? t : 1 - t;
        if (kor) { const s = Math.sign(b.z) || 1, kim = this.sec(t, [4, 3, 5, 6]); if (this.dur) return; const sonk = this.oyn > this.sure * .955 && this.g[t] <= this.g[1 - t]; if (sonk && !this.P[t * 7].out) { this.gkCik = t; } this.olay('korner', { y: t, gk: sonk ? 1 : 0 }); this.olu = { tip: 'korner', x: px * (BX - .3), z: s * (BZ - .3), y: t, kim, at: T + (sonk ? 2.4 : 1.7), bas: T + .45 }; }
        else { this.olay('aut', { y: 1 - t }); this.olu = { tip: 'aut', x: px * 25.5, z: 2 * (Math.sign(b.z) || 1), y, kim: this.P[y * 7], at: T + 1, bas: T + .5 }; if (this.P[y * 7].out) this.olu.kim = this.sec(y, [1, 2, 3]); }
      } else if (Math.abs(b.z) > BZ) { if (this.sahip) this.birak(this.sahip); this.kur = null; const y = 1 - this.sonT, z = Math.sign(b.z) * (BZ - .1); this.olay('tac', { y }); this.olu = { tip: 'tac', x: kis(b.x, -28, 28), z, y, kim: this.yakin(b.x, z, y, this.P[y * 7])[0], at: T + .7, bas: T + .3 }; }
    }
    oluAdim() {
      const o = this.olu, T = this.t, b = this.b, d = this.d(o.y); if (T < o.bas) this.topFizik(); else { b.x += (o.x - b.x) * .2; b.z += (o.z - b.z) * .2; b.y += (.22 - b.y) * .2; b.vx = b.vy = b.vz = 0; }
      if (!(Math.round(T / DT) % 5)) {
        const bx = b.x; b.x = o.x; for (const p of this.P) { if (p.out) continue; if (p === o.kim) { const g = o.tip === 'korner' ? [o.x + d * .4, o.z + Math.sign(o.z) * .6] : o.tip === 'fk' || o.tip === 'pen' ? [o.x - d * 2.6, o.z - 1] : [o.x - d * .55, o.z + (o.tip === 'tac' ? Math.sign(o.z) * .5 : 0)]; this.git(p, g[0], g[1], 1.35); continue; } let q = p.s ? this.yer(p, p.t === o.y) : [-this.d(p.t) * (BX - .7), 0];
          if (o.tip === 'korner') { const hu = p.t === o.y, L = hu ? { 0: [23, 1], 1: [2, -6], 2: [4, 6], 3: [17, 0], 4: [23, -3], 5: [24.5, 2.5], 6: [23.5, -.5] } : { 0: [29.2, 0], 1: [26, -1.5], 2: [25.5, 2], 3: [24, .3], 4: [21, -3], 5: [15, 4], 6: [8, -6] }; if (!(p.s === 0 && hu && this.gkCik !== o.y)) q = [d * L[p.s][0], L[p.s][1] * (o.z > 0 ? 1 : -1)]; }
          else if (o.tip === 'fk' && p.t !== o.y && p.s && p.s < 5) { const kx = d * BX - o.x, kz = -o.z * .75, u = hyp(kx, kz), n = p.s - 2.5; q = [o.x + kx / u * 5.4 - kz / u * n * .62, o.z + kz / u * 5.4 + kx / u * n * .62]; if (p.s === 1) q = [d * 24, -o.z * .4]; }
          else if (o.tip === 'pen') q = p.t !== o.y && !p.s ? [d * (BX - .5), 0] : [d * (17.5 - (p.s % 3)), (p.s - 3.5) * 2.6 + (p.t === o.y ? .8 : 0)];
          this.git(p, q[0], q[1], o.tip === 'tac' || o.tip === 'aut' ? .9 : 1.3); } b.x = bx;
      }
      if (T < o.at) return; const k = o.kim; if (hyp(k.x - o.x, k.z - o.z) > 3.2 && T < o.at + 1.6) return; b.x = o.x; b.z = o.z; b.y = .22; b.vx = b.vy = b.vz = 0; this.gectiX = 0;
      if (o.tip === 'fk' || o.tip === 'pen') { this.karar = { tip: o.tip, kim: k.i, y: o.y }; this.dur = 'karar'; return; }
      this.olu = null; if (o.tip !== 'korner') { k.x = o.x - d * .5; k.z = o.z + (o.tip === 'tac' ? Math.sign(o.z) * .4 : 0); } k.dur = 0; this.sahip = k; k.elde = 0; this.sonT = o.y; this.al = T;
      if (o.tip === 'korner') { const L = [this.P[o.y * 7 + 5], this.P[o.y * 7 + 6], this.P[o.y * 7 + 4], this.P[o.y * 7 + 3]].concat(this.gkCik === o.y ? [this.P[o.y * 7], this.P[o.y * 7]] : []).filter(p => !p.out && p !== k), h = L[Math.floor(this.R() * L.length)] || k; this.birak(k, .6); this.pasH = h; const X = h.x + this.n(), Z = h.z + this.n(), u = hyp(X - b.x, Z - b.z), TT = 1.05; b.vx = (X - b.x) / TT; b.vz = (Z - b.z) / TT; b.y = .3; b.vy = (1.95 - b.y + .5 * G * TT * TT) / TT; this.olay('pas', { i: k.i, k: h.i, uz: 1 }); this._yt = -1; setTimeout0(this); }
      else this.pasSec(k);
    }
    gol(t) {
      const s = this.sonP && this.sonP.t === t ? this.sonP : null, rk = this.o.tk[1 - t]; this.kur = null; const kend = !s && this.kendi && this.kendi.t !== t && this.sonP === this.kendi, kk = kend ? 2 : s ? 0 : 1, i = kend ? this.kendi.i : s ? s.i : (this.P.find(p => p.t === t && p.s > 3 && !p.out) || this.P[t * 7 + 5]).i, a = !kk && this.pasOnce && this.pasOnce !== s && this.pasOnce.t === t ? this.pasOnce.i : -1; this.ist[t][1] = Math.max(this.ist[t][1], this.g[t] + 1);
      /* VAR: savunma çizgisine yakın koşudan gelen golde çizgi çekilir (ofsaytsa iptal); temiz gollerin azı da monitöre gider */
      const ofs = !kk && this.ofs && this.ofs.t === t && this.ofs.k === s && this.t - this.ofs.z < 4.5, inc = ofs && this.R() < .5 ? 'ofsayt' : rk.var ? 'kart' : this.R() < .12 ? 'temiz' : '', iptal = inc === 'ofsayt' || inc === 'kart' ? 1 : 0; this.ofsSon = this.ofs;
      if (inc === 'kart') rk.var = 0; if (!iptal) this.g[t]++; this.ofs = this.ofsB = null; this.olay('gol', { y: t, i, a, iptal, inc, ofs: inc === 'ofsayt' || (inc === 'temiz' && ofs && this.ofsSon) ? { x: this.ofsSon.x, px: this.ofsSon.px, pz: this.ofsSon.pz } : null, g: this.g.slice(), dk: this.dk(), kk });
      this.pasOnce = null; this.kendi = null; this.golT = this.t; this.dur = 'gol'; this.santraT = 1 - t;
    }
    golSonrasi() { this.basla(this.santraT); }

    /* ---------- net pozisyon kararları ---------- */
    /* v: { x:-1|0|1, y:0|1 } vuranın gözünden, k: -1|0|1 kalecinin yönü (aynı bakıştan) */
    kararVer(v, k) {   // duran topta önce koşup gelir
      const c = this.karar; if (c && c.tip !== 'karsi' && !this.seri) { const s = this.P[c.kim]; this.kv = { c, v, k, t: this.t, x: s.x, z: s.z }; this.karar = null; return; } this.kararVur(v, k);
    }
    kararVur(v, k) {
      const c = this.karar; this.karar = null; if (!c) return; const s = this.P[c.kim], d = this.d(c.y), b = this.b, R = this.R, ye = kis((s.r - 58) / 36, 0, 1), gk = this.P[(1 - c.y) * 7], gz = kis((gk.r - 62) / 30, 0, 1); let z = v.x * d * KG * (.62 + R() * .24), y = v.y ? 1.65 + R() * .55 : .3 + R() * .35, sc, kay = (v.y ? .15 : .06) * (1.5 - ye);
      if (!v.x) z = this.n() * .5; if (c.tip === 'fk') kay += .12; if (c.tip === 'karsi') kay += .02;
      /* kaleci vuruşu okur: köşeye ve yukarı gideni çıkarmak zor, ortaya vurulan kolay */
      let kurt = R() < kis((c.tip === 'pen' ? .34 : c.tip === 'karsi' ? .46 : .55) + (gz - .5) * .26 - (ye - .5) * .22 - (v.y ? .11 : 0) + (v.x ? 0 : .2), .08, .9);
      /* kurtaracaksa doğru yöne uçar; gol olacaksa bazen ters köşede kalır, bazen yetişemez */
      k = kurt ? v.x : R() < .45 ? v.x : [-1, 0, 1].filter(q => q !== v.x)[R() < .5 ? 0 : 1];
      if (R() < kay) { kurt = false; if (v.y) y = KY + .3 + R() * .9; else z = (v.x || (R() < .5 ? 1 : -1)) * d * (KG + .3 + R()); }
      if (c.tip !== 'karsi') { this.olu = null; b.x = c.tip === 'pen' ? d * (BX - 8.5) : b.x; s.x = b.x - d * .55; s.z = b.z - .2; } s.dur = 0; s.vx = d * 3; s.vz = 0; gk.dur = 0; this.sahip = s;
      if (c.tip === 'fk' && !v.y && R() < .45) { this.olay('sut', { i: s.i, y: s.t }); this.ist[s.t][0]++; this.birak(s, .5); b.vx = d * 17; b.vz = -b.z * .8; b.vy = 1.5; b.duz = 0; const w = this.yakin(b.x + d * 5.4, b.z * .75, 1 - c.y)[0]; this.olay('blok', { i: w.i, g: .3 }); this.kur = null; this.pasH = null; this._yt = -1; this.sekT = this.t + .3; return; }
      this.sutCek(s, { z, y, v: c.tip === 'fk' ? 21 : c.tip === 'pen' ? 23 : 22, eg: c.tip === 'fk' ? (R() < .5 ? -1 : 1) * 7 : 0, kurt, yon: k * d || (Math.sign(z - gk.z) || 1), tep: .1 });
      if (!k && v.x) { gk.ucT = null; }
    }
    /* seri penaltı: tek vuruş sahnesi */
    penKur(t, s) { this.P.forEach(p => { if (p.out) return; p.dur = 0; p.ucus = null; p.elde = 0; p.x = p.t * .8 - 1; p.z = (p.t ? 1 : -1) * (1.6 + p.s * 1.25); p.vx = p.vz = 0; p.hx = p.x; p.hz = p.z; }); this.seri = 1; const d = this.d(t), k = this.P[t * 7 + s], g = this.P[(1 - t) * 7]; this.kes = true; this.olu = null; this.sahip = null; this.kur = null; k.x = d * (BX - 8.5 - 2.6); k.z = -1; k.fx = d; g.x = d * (BX - .5); g.z = 0; g.fx = -d; g.hx = g.x; g.hz = 0; k.hx = k.x; k.hz = k.z; Object.assign(this.b, { x: d * (BX - 8.5), y: .22, z: 0, vx: 0, vy: 0, vz: 0, duz: 0, eg: 0 }); this.karar = { tip: 'pen', kim: k.i, y: t }; this.seri = 1; }
    /* vuruşu oynat, gol mü döndür */
    penAt(v, k) {
      const f = [], t0 = this.t; this.ol = []; const y = this.karar.y; this.yaz(f); const s = this.P[this.karar.kim], x0 = s.x, z0 = s.z, d = this.d(y); let n = 0; const ad = () => { this.t += DT; if (++n % KARE === 0) this.yaz(f); };
      for (let i = 0; i < 30; i++) { const u = (i + 1) / 30; s.x = x0 + (d * (BX - 9.05) - x0) * u * u; s.z = z0 * (1 - u * .8); ad(); } this.kararVur(v, k); let gol = 0, bit = 0; for (let i = 0; i < 75; i++) { this.fizik(this.b, DT); this.ucur(); this.kurtar(); if (this.sahip) { this.sahip = null; this.b.vx = this.b.vz = 0; } const u = this.P[(1 - y) * 7].ucus, g = this.P[(1 - y) * 7]; if (u && this.t < u.t1) g.z += u.vz * DT; if (!bit && Math.abs(this.b.x) > BX) { bit = 1; if (Math.abs(this.b.z) < KG && this.b.y < KY) { gol = 1; this.olay('pgol', { y, i: s.i }); } else this.olay('pkac', { y, i: s.i }); } if (gol) { this.b.vx *= .8; this.b.vz *= .85; } ad(); }
      if (!bit) this.olay('pkac', { y, i: s.i }); return { t: +t0.toFixed(2), s: +this.t.toFixed(2), f, ol: this.ol, g: this.g.slice(), en: this.en.map(Math.round), kon: this.P.map(p => Math.round(p.kon)), dk: 'Penaltı', dur: 'pen', gol };
    }
    rastV() { const z = this.R(); return { x: z < .42 ? -1 : z < .84 ? 1 : 0, y: this.R() < .4 ? 1 : 0 }; }
    rastK() { const z = this.R(); return z < .43 ? -1 : z < .86 ? 1 : 0; }
  }
  function setTimeout0(m) { m.b.duz = 0; }
  kok.MOTOR = { Mac, TAK, DIZ, BX, BZ, KG, KY }; if (typeof module !== 'undefined') module.exports = kok.MOTOR;
})(typeof window !== 'undefined' ? window : globalThis);
