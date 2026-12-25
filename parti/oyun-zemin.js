/* 7 · ÇÖKEN ZEMİN: gökteki üç katlı fener bahçesi; basılan karo düşer */
(function (G) {
'use strict';
const PK = G.PK, T = G.THREE, D = PK.D, B = PK.B, E = PK.eul, C = PK.dekor, kis = PK.kis, R = .86, KAT = 4.6, PI = Math.PI, ALARM = 45;   // karolar bu saniyeden sonra kendiliğinden düşer
/* kalp atışı: iki yumuşak vuruş, 0..1 */
const atis = p => Math.exp(-Math.pow((p - .08) / .075, 2)) + .7 * Math.exp(-Math.pow((p - .28) / .085, 2));
const PAL = [['#ffd98a', '#ffc861', '#ffe5ab'], ['#8fe0d0', '#6fd0c0', '#b4eee2'], ['#c7b2f7', '#b098f0', '#dccffb']];
function fenerKur(k) {
  // Çatlak karoyla birlikte döner. Tüm kat için tek çizim.
  const mal = PK.malzeme(), temel = mal.onBeforeCompile;
  const oran = new THREE.InstancedBufferAttribute(new Float32Array(k.L.length),1);
  k.m.geometry.setAttribute('kirik', oran);
  mal.customProgramCacheKey = () => 'fener1';
  mal.onBeforeCompile = s => {
    temel(s);
    s.vertexShader = 'attribute float kirik; varying vec4 karo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nkaro=vec4(position,kirik);');
    s.fragmentShader = 'varying vec4 karo;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      vec2 p=karo.xz;
      float r=length(p);
      float kenar=max(abs(p.x),dot(abs(p),vec2(.5,.866)));
      float lamba=pow(.5+.5*cos(3.*atan(vDn.z,vDn.x)),4.)*smoothstep(2.,13.,length(vDn.xz));
      float cizgi=1.-smoothstep(.004,.025,abs(kenar-.644));
      diffuseColor.rgb*=vec3(.89,.74,.69)+.16*lamba;
      float derz=smoothstep(.55,.66,kenar);
      diffuseColor.rgb*=1.-.5*derz;
      totalEmissiveRadiance+=vec3(1.,.46,.09)*(.16*lamba+.06*cizgi)*(1.-derz);
      if(karo.w>0. && karo.y>-.08){
        float a=atan(p.y,p.x)+.4*sin(dot(floor(vDn.xz-p+.5),vec2(4.,7.)));
        float dal=abs(sin(a*2.5+.37*sin(17.*r)+.16*sin(39.*r)))*r;
        float u=smoothstep(.0,.76,karo.w);
        float ilerle=smoothstep(.75-u,.95-u,r);
        float hat=1.-smoothstep(.008,.049,dal);
        float isik=ilerle*(hat*2.7+.6*exp(-dal*10.)) + (.44+.56*u)*smoothstep(.59,.73,kenar);
        totalEmissiveRadiance+=vec3(1.,.54,.12)*isik;
      }`);
  };
  k.m.material=mal;
  const kare=k.kare;
  k.kare=function(t){
    kare.call(this,t);
    if(!this.akt.size)return;
    for(const i of this.akt) oran.setX(i, Math.min(1,Math.max(0,(t-this.T0[i])/this.sure[i])));
    oran.needsUpdate=true;
  };
}

PK.oyun({
  id: 'zemin', can3: true, ad: 'Çöken Zemin', alt: 'Durma, bastığın yer düşer', renk: '#9a7cf0', renk2: '#ffc7a8', sure: 100, ortam: 'seker', muzik: 233, elemeli: true, tozRenk: '#fff3e6',
  kamera: { yon: [0, 1.05, 1], min: 13, max: 27, fov: 42, h: [0, 0, 0], mer: .3, kat: 3, takipY: O => O.odak ? Math.max(-1, O.odak.R.y - 1.6) : 2 },
  kurallar: [
    { b: 'Bastığın karo düşer', y: 'Karo önce kızarır, sonra çöker. Sürekli hareket et.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .66, u = Q.don(t, 2), n = 6, k = (w - 30) / n, x = 15 + u * (w - 30); for (let i = 0; i < n; i++) { const g = (x - 15) / k - i, d = g > 1.4 ? Math.pow(g - 1.4, 2) * 34 : 0; Q.k(c, 17 + i * k, y + d + (g > .2 && g < 1.4 ? Math.sin(t * 55) * 1.5 : 0), k - 4, 20, 6, g > .2 ? '#ff8468' : i % 2 ? '#ffe5ab' : '#ffd98a'); } Q.ayi(c, x, y, 1.05, '#3aa0ff', 'kos', t); } },
    { b: 'Üç kat var', y: 'Düşersen alt kattan devam edersin. En alttan düşen elenir.', ciz(c, w, h, t) { const Q = PK.ciz, u = Q.don(t, 3); PAL.forEach((p, i) => { for (let j = 0; j < 5; j++) if (!(j === 2 && i < 2)) Q.k(c, 20 + j * (w - 40) / 5, h * (.3 + i * .27), (w - 40) / 5 - 4, 13, 5, p[j % 3]); }); const y = u < .3 ? h * .3 : u < .5 ? h * (.3 + (u - .3) / .2 * .27) : u < .65 ? h * .57 : u < .85 ? h * (.57 + (u - .65) / .2 * .27) : h * .84; Q.ayi(c, w / 2, y, .8, '#ff6b57', (u > .3 && u < .5) || (u > .65 && u < .85) ? 'zipla' : 'dur', t); } },
    { b: 'Zıplayarak boşluk geç', y: 'Zamanla karolar daha çabuk düşer. Son kalan kazanır.', ciz(c, w, h, t) { const Q = PK.ciz, y = h * .72, u = Q.don(t, 1.5); Q.k(c, 14, y, w * .28, 20, 7, '#8fe0d0'); Q.k(c, w * .68, y, w * .28, 20, 7, '#8fe0d0'); Q.ayi(c, w * (.2 + u * .62), y - Math.sin(u * PI) * 54, 1.05, '#ffc531', u > .06 && u < .94 ? 'zipla' : 'dur', t); } }
  ],
  dogum(O, i, n) { const a = i / n * 6.2832 + .4; return [Math.sin(a) * 5.6, KAT * 2, Math.cos(a) * 5.6, a + PI]; },
  kur(O) {
    const m = this, r = O.rnd; m.k = [0, 1, 2].map(kt => { const L = PK.petek(9, R); L.forEach(q => { q.y = (2 - kt) * KAT; }); return new PK.Karolar(O, { yer: L, r: R, h: .34, pz: .42, pah: .07, renk: (i, q) => PAL[kt][q.h % 3], catlak: '#ff6a4d', cg: .95 }); }); m.bas = 3.2; if (O.sahne) { m.k.forEach(fenerKur); this.dekor(O); }
  },
  dekor(O) {
    const r = PK.zar(51), y = new PK.Yapi(), tepe = new PK.Yapi(); this.fm = PK.malzeme(); this.kizil = 0; /* taşıyan üç büyük fener direği */
    for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + PI / 6 + PI, x = Math.sin(a) * 15, z = Math.cos(a) * 15; y.sil([.32, .5], 17, '#f3e3f2', { p: [x, 4.5, z], seg: 18, r: .1 }); [0, KAT, KAT * 2].forEach((h, k) => { y.halka(.55, .13, PAL[2 - k][1], { p: [x, h, z], q: E(PI / 2, 0, 0), pz: .35 }); y.sil([.1, .16], 1.5, '#f3e3f2', { p: [x * .925, h - .3, z * .925], q: E(0, a, 0).multiply(E(PI / 2, 0, 0)), seg: 10 }); }); tepe.kure(.95, '#fff0c8', { p: [x, 13.7, z], isi: .8, s: [1, 1.12, 1], seg: 24, seg2: 16, f(c, a2, b, d) { if (Math.abs(Math.sin(Math.atan2(a2, d) * 5)) < .16) c.set('#f0a35e').convertSRGBToLinear(); } }); y.sil(.5, .18, '#c96a78', { p: [x, 14.75, z] }).sil(.5, .18, '#c96a78', { p: [x, 12.65, z] }); }
    C.cember(40, 14, 50, r, (x, z) => { const k = 2 + r() * 3.6; y.kure(k, '#ffffff', { p: [x, -8.5 - r() * 3, z], s: [1.5, .5, 1.1], seg: 16, seg2: 10, pz: 1, alt: .25 }); });
    C.cember(7, 20, 40, r, (x, z) => { if (z > 8) return; const Q = 1.8 + r() * 2.2, yy = -4 + r() * 9; y.donel([[0, -Q * 1.4], [Q * .5, -Q * .8], [Q, -.3], [Q * .95, 0], [0, .1]], '#b590b8', { p: [x, yy, z], seg: 20, pz: 1, f(c, a, b) { if (b > -.2) c.set('#9ed88c').convertSRGBToLinear(); } }); C.agac(y, [x, yy, z], .8 + r() * .6, r, r.sec(['#ff9fc0', '#ffc77f', '#a5d977'])); });
    O.sahne.add(y.mesh({ golge: false })); O.sahne.add(tepe.mesh({ golge: false, mal: this.fm }));
    /* yükselen dilek fenerleri */ const f = new PK.Yapi(); f.donel([[.2, 0], [.36, .25], [.4, .6], [.3, .9], [0, 1]], '#ffd48a', { seg: 14, isi: 1.1, alt: 0, pz: .8 }).sil(.2, .06, '#c9845a', { p: [0, 0, 0], r: .01 }); this.fn = f.coklu(26, { golge: false, mal: this.fm }); this.fp = []; for (let i = 0; i < 26; i++) { const a = r() * 6.28, u = 11 + r() * 22; this.fp.push([Math.cos(a) * u, r() * 34, Math.sin(a) * u - 4, .35 + r() * .5, r() * 6]); } O.sahne.add(this.fn);
  },
  adim(O) { for (const k of this.k) k.adim(O.t); },
  olay(O, ad, d) { if (ad === 'kr') { for (const [kt, i] of d[1]) this.k[kt].catla(i, d[0], d[2]); if (O.sahne) { G.PK.ses('boya', 1, 40); } } },
  hakem(O, dt) {
    const m = this, t = O.t, L = []; for (const p of O.oy) { if (!p.canli) continue; if (p.p.y < -4) { O.ele(p, 'dus'); continue; } if (t < m.bas) continue; const kt = 2 - Math.round((p.p.y - .9) / KAT); if (p.yerde && kt >= 0 && kt < 3) { const k = m.k[kt], z = p.zemin; let i = z && z.set === k ? z.karo : k.bul(p.p.x, p.p.z); if (i >= 0 && k.saglam(i)) L.push([kt, i]); } }
    if (t > ALARM) { m.rT = (m.rT || 0) - dt; if (m.rT <= 0) { m.rT = Math.max(.12, .7 - (t - ALARM) * .009); let kt = 0; const c = O.oy.filter(p => p.canli); if (c.length) kt = Math.min(...c.map(p => kis(2 - Math.round((p.p.y - .9) / KAT), 0, 2))); const k = m.k[kt], s = []; for (let i = 0; i < k.L.length; i++) if (k.saglam(i)) s.push(i); if (s.length) L.push([kt, O.sans.sec(s)]); } }
    if (L.length) { const g = new Map(L.map(x => [x.join(), x])); O.olay('kr', [+t.toFixed(2), [...g.values()], +Math.max(.5, 2.1 - t * .014).toFixed(2)], true); }
    const c = O.oy.filter(p => p.canli).length; if (c <= (O.oy.length > 1 ? 1 : 0) || t > m.sure) { m.son = m.son || t; if (t > m.son + 1) O.bitti = PK.sonKalan(O); }
  },
  bot(O, p, dt) {
    const m = this, z = p.z, kt = kis(2 - Math.round((p.p.y - .9) / KAT), 0, 2), k = m.k[kt], va = j => j >= 0 && k.saglam(j); if (!p.yerde && p.v.y < -3) { let e = null, ed = 1e9; const a = m.k[Math.min(2, kt)]; a.L.forEach((q, i) => { if (!a.saglam(i)) return; const d = Math.hypot(q.x - p.p.x, q.z - p.p.z); if (d < ed) { ed = d; e = q; } }); if (e) B.git(p, e.x, e.z, 1, O); return; }
    if (O.t < m.bas - .4 && !z.erken) { B.dur(p); return; }
    if (B.karar(p, dt, .16 + z.tep) || !z.hd || Math.hypot(z.hd.x - p.p.x, z.hd.z - p.p.z) < .5) { let en = null, es = -1e9; const vl = Math.hypot(p.v.x, p.v.z) || 1; k.L.forEach((q, i) => { if (!va(i)) return; const dx = q.x - p.p.x, dz = q.z - p.p.z, d = Math.hypot(dx, dz); if (d < .7 || d > 4.6) return; let kom = 0; for (let j = 0; j < 6; j++) { const a = j * PI / 3 + PI / 6; if (va(k.bul(q.x + Math.cos(a) * 1.5, q.z + Math.sin(a) * 1.5))) kom++; } let s = kom * .8 * z.bec - Math.abs(d - 1.5) * .7 + (dx * p.v.x + dz * p.v.z) / (d * vl) * .9 + O.sans() * (2.2 - z.bec * 1.4); for (const o of O.oy) if (o !== p && o.canli && Math.hypot(o.p.x - q.x, o.p.z - q.z) < 1.4) s -= 1; if (s > es) { es = s; en = q; } }); z.hd = en; }
    if (!z.hd) { const a = O.t * 1.3 + p.i; p.gir.x = Math.cos(a); p.gir.z = Math.sin(a); return; } B.git(p, z.hd.x, z.hd.z, .46 + Math.min(.54, O.t / 155), O); const d = Math.hypot(z.hd.x - p.p.x, z.hd.z - p.p.z) || 1, ux = (z.hd.x - p.p.x) / d, uz = (z.hd.z - p.p.z) / d; if (p.yerde && d > 1.2) { const j = k.bul(p.p.x + ux * .95, p.p.z + uz * .95); if ((j < 0 || (!k.saglam(j) && O.t > k.T0[j] + k.sure[j] * .4)) && O.sans() < .25 + z.bec * .6) B.zip(p); }
    if (z.bec > .6 && O.sans() < dt * .3) { const o = B.yakin(O, p); if (o && z.yd < 1.4) { p.yaw = Math.atan2(o.p.x - p.p.x, o.p.z - p.p.z); B.it(p); } }
  },
  deger(O, p, son) { if (son) return ''; if (!p.canli) return ''; const y = p.R ? p.R.y : p.p.y; return kis(Math.round((y - .9) / KAT) + 1, 1, 3) + '. kat'; },
  /* 0: sakin, 1: alan daralıyor, 2: son 20 saniye ya da izlenen katta karoların çoğu gitti */
  seviye(O) {
    if (O.t > this.sure - 20) return 2;
    let y = -99; if (O.odak) y = O.odak.R.y; else for (const p of O.oy) if (p.canli && p.R) y = Math.max(y, p.R.y);
    const k = this.k[kis(2 - Math.round((y - .9) / KAT), 0, 2)]; let n = 0; for (let i = 0; i < k.L.length; i++) if (k.saglam(i)) n++;
    return O.t < ALARM ? 0 : n < k.L.length * .4 ? 2 : 1;
  },
  hudKare(O, dt, hud) {
    let e = hud.querySelector('.alarmk'); if (!e) { e = document.createElement('div'); e.className = 'alarmk'; hud.prepend(e); }
    const sv = O.mod.seviye(O); let a = 0;   // this burada oyun tanımı, bu maçın karoları O.mod üzerinde
    if (!O.al1 && O.t >= ALARM) { O.al1 = 1; O.parla = 1.6; bvEk.daraliyor(O.sarsil, 'Karolar hızla düşüyor'); }
    if (!O.al0 && O.t >= ALARM - 3) { O.al0 = 1; if (O.t < ALARM - 2) bvEk.haber('3 sn sonra alan daralacak'); }
    if (O.parla > 0) { O.parla -= dt; a = Math.sin(kis(O.parla / 1.6, 0, 1) * PI); }
    if (sv === 2) { const once = O.nabiz == null ? 1.1 : O.nabiz; O.nabiz = (once + dt) % 1.1; if (O.nabiz < once) PK.ses('nabiz'); a = Math.max(a, .28 + .72 * atis(O.nabiz / 1.1)); } else O.nabiz = null;
    e.style.opacity = a.toFixed(3); const s = hud.querySelector('.sure'); if (s) s.classList.toggle('alarm', sv === 2);
  },
  kare(O, dt) { const t = O.t; for (const k of this.k) k.kare(t); if (this.fm) { this.kizil += ((this.seviye(O) === 2 ? 1 : 0) - this.kizil) * Math.min(1, dt * 2.5); this.fm.color.setRGB(1, 1 - .7 * this.kizil, 1 - .8 * this.kizil); } this.ft = (this.ft || 0) + dt; const M = new T.Matrix4(); this.fp.forEach((f, i) => { const y = ((f[1] + this.ft * f[3]) % 34) - 12, s = 1; M.makeScale(s, s, s); M.setPosition(f[0] + Math.sin(this.ft * .4 + f[4]) * .6, y, f[2]); this.fn.setMatrixAt(i, M); }); this.fn.instanceMatrix.needsUpdate = true;
    /* kendi katının üstündekiler hayalet gibi: alttayken görüşü kapatmasın. Elenince en yüksek oyuncu izlenir */ let en = 0; if (O.odak) en = O.odak.R.y; else for (const p of O.oy) if (p.canli && p.R) en = Math.max(en, p.R.y); this.k.forEach((k, i) => { const ust = (2 - i) * KAT > en + 1.2, m = k.m.material; k.gor = k.gor == null ? 1 : k.gor + ((ust ? .05 : 1) - k.gor) * Math.min(1, dt * 7); const alt = (2 - i) * KAT < en - 2.2; k.isik = k.isik == null ? 1 : k.isik + ((alt ? .42 : 1) - k.isik) * Math.min(1, dt * 6); m.color.setScalar(k.isik); const say = k.gor < .98; m.transparent = say; m.opacity = say ? k.gor : 1; m.depthWrite = !say; if (k.golgeli == null) k.golgeli = k.m.castShadow; k.m.castShadow = k.golgeli && !say; }); }
});
})(typeof window !== 'undefined' ? window : globalThis);
