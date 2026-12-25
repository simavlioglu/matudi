/* Kaçış Odası · çekirdek: tohumdan bulmaca üretimi, ipucu dağıtımı, kurucu yetkili durum. Saf mantık; node'da çözücü ile sınanır. */
(function (G) {
'use strict';
const KC = G.KC = G.KC || {}, PLAN = KC.PLAN;
const zar = KC.zar = t => { let a = t >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };
const tam = (r, a, b) => a + Math.floor(r() * (b - a + 1)), kar = (r, l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const SEM = KC.SEM = { ay: 'Ay', yildiz: 'Yıldız', gunes: 'Güneş', yaprak: 'Yaprak', balik: 'Balık', anahtar: 'Anahtar', kalp: 'Kalp', damla: 'Damla', tac: 'Taç', simsek: 'Şimşek', capa: 'Çapa', mantar: 'Mantar' }, SK = Object.keys(SEM);
const RENK = KC.RENK = { kirmizi: ['Kırmızı', '#f0574a'], sari: ['Sarı', '#ffc93d'], turkuaz: ['Turkuaz', '#35cdb8'], mavi: ['Mavi', '#4b8df0'], mor: ['Mor', '#a86bea'], yesil: ['Yeşil', '#6cc04a'], turuncu: ['Turuncu', '#ff8d3a'] };
const NOTA = KC.NOTA = [['kirmizi', 523.25, 'Do'], ['sari', 587.33, 'Re'], ['yesil', 659.25, 'Mi'], ['mavi', 783.99, 'Sol'], ['mor', 880, 'La']];
KC.ESYA = [['inci', 'İnci'], ['kese', 'Altın kesesi'], ['kabuk', 'Deniz kabuğu'], ['capa', 'Küçük çapa'], ['fincan', 'Kaptan fincanı']];
KC.LEKE = [['palmiye', 'Palmiye'], ['yanardag', 'Yanardağ'], ['balina', 'Balina'], ['capa', 'Çapa'], ['kaya', 'Üç kaya']];
KC.GOST = ['Isı', 'Basınç', 'Gerilim'];
const OZ = ['Ay tozu', 'Yosun suyu', 'Gülen mantar', 'Ejder teri', 'Bulut özü', 'Gıdık balı', 'Uyku otu', 'Kahkaha tuzu'];
const YON = [['doğu', 1, 0], ['batı', -1, 0], ['kuzey', 0, -1], ['güney', 0, 1]];

/* ---------- lazer ---------- */
const LZ = KC.LZ = { w: 7, h: 5 };
KC.lazerYol = (ek, a) => { let x = -1, y = ek.sat, dx = 1, dy = 0; const n = [[x, y]]; for (let k = 0; k < 60; k++) { x += dx; y += dy; const i = ek.ayna.findIndex(m => m[0] === x && m[1] === y); if (i >= 0) { n.push([x, y]); if (a[i]) [dx, dy] = [dy, dx]; else [dx, dy] = [-dy, -dx]; } if (x < 0 || y < 0 || x >= LZ.w || y >= LZ.h) { n.push([x, y]); return { n, cik: [x, y] }; } } return { n, cik: null }; };
function lazerUret(r) {
  for (;;) {
    const ek = { sat: tam(r, 1, 3), ayna: [] }, m = 5, dol = new Set(); ek.ayna.push([tam(r, 1, 4), ek.sat]); dol.add(ek.ayna[0].join());
    while (ek.ayna.length < m) { const b = ek.ayna[Math.floor(r() * ek.ayna.length)], p = r() < .75 ? (r() < .5 ? [tam(r, 0, 6), b[1]] : [b[0], tam(r, 0, 4)]) : [tam(r, 0, 6), tam(r, 0, 4)]; if (dol.has(p.join())) continue; dol.add(p.join()); ek.ayna.push(p); }
    const cik = new Map(); for (let k = 0; k < 1 << m; k++) { const a = ek.ayna.map((_, i) => k >> i & 1), c = KC.lazerYol(ek, a).cik; if (!c || c[0] < 0 && c[1] === ek.sat) continue; const s = c.join(); if (!cik.has(s)) cik.set(s, []); cik.get(s).push(k); }
    let l = kar(r, [...cik.keys()]).map(s => s.split(',').map(Number)); const sec = []; for (const c of l) if (sec.every(q => Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) > 1)) sec.push(c); if (sec.length < 4) continue;
    const rk = kar(r, ['mor', 'turuncu', 'mavi', 'yesil']).slice(0, 2), t = kar(r, [[0, 0], [0, 1], [1, 0], [1, 1]]); ek.kristal = sec.slice(0, 4).map((c, i) => ({ p: c, renk: rk[t[i][0]], sek: ['yuvarlak', 'sivri'][t[i][1]] }));
    const he = tam(r, 0, 3), H = ek.kristal[he].p.join(); let bas; do bas = tam(r, 0, 31); while (cik.has(H) && cik.get(H).includes(bas)); ek.bas = ek.ayna.map((_, i) => bas >> i & 1); return { ek, c: he };
  }
}
/* ---------- fener mantığı ---------- */
const PERM = (() => { const o = [], f = (a, k) => { if (!k.length) o.push(a); k.forEach((x, i) => f(a.concat(x), k.filter((_, j) => j !== i))); }; f([], [0, 1, 2, 3]); return o; })();
KC.PERM = PERM;
KC.onerme = (o, d) => { const y = c => d.indexOf(c); return o.t === 'yan' ? y(o.a) === y(o.b) + 1 : o.t === 'sol' ? y(o.a) < y(o.b) : o.t === 'uc' ? (y(o.a) === 0 || y(o.a) === 3) : o.t === 'ucd' ? !(y(o.a) === 0 || y(o.a) === 3) : y(o.a) !== o.n; };
function fenerUret(r) {
  for (;;) {
    const c = kar(r, [0, 1, 2, 3]), tum = []; for (let a = 0; a < 4; a++) { tum.push({ t: 'uc', a }, { t: 'ucd', a }); for (let n = 0; n < 4; n++) tum.push({ t: 'deg', a, n }); for (let b = 0; b < 4; b++) if (a !== b) tum.push({ t: 'yan', a, b }, { t: 'sol', a, b }); }
    const d = kar(r, tum.filter(o => KC.onerme(o, c))), s = []; let k = PERM; for (const o of d) { const y = k.filter(p => KC.onerme(o, p)); if (y.length < k.length) { s.push(o); k = y; } if (k.length === 1) break; }
    for (let i = s.length - 1; i >= 0; i--) { const z = s.filter((_, j) => j !== i); if (PERM.filter(p => z.every(o => KC.onerme(o, p))).length === 1) s.splice(i, 1); }
    if (s.length >= 3 && s.length <= 4 && new Set(s.map(o => o.t)).size > 1) return { c, s };
  }
}
/* ---------- bütün oyun ---------- */
KC.uret = function (tohum) {
  const r = zar(tohum * 7919 + 13), B = [], I = []; const b = (id, oda, ad, gerek, c, ek, bas) => { const x = { id, oda, ad, gerek, c, ek: ek || {}, bas }; B.push(x); return x; };
  const ip = (bid, tur, veri, baslik, yer) => I.push({ id: bid + '_' + I.filter(i => i.b === bid).length, b: bid, tur, veri, baslik, yer: yer || null });
  let s;
  /* 1 · Saatçi */
  s = kar(r, SK); const ds = s.slice(0, 5), dr = kar(r, ['kirmizi', 'sari', 'turkuaz', 'mor', 'yesil']), dc = kar(r, [0, 1, 2, 3, 4]).slice(0, 3);
  b('disli', 0, 'Dişli panosu', [], dc, { sem: ds, renk: dr }, { m: [-1, -1, -1], c: [0, 0, 0, 0, 0] });
  [0, 1, 2].forEach(m => ip('disli', 'disli', { mil: m, sem: ds[dc[m]] }, 'Hangi dişli nereye?', m === 1 ? 'hali' : null));
  const st = tam(r, 0, 11), dk = tam(r, 0, 11); let s0, d0; do { s0 = tam(r, 0, 11); d0 = tam(r, 0, 11); } while (s0 === st || d0 === dk);
  b('saat', 0, 'Büyük saat', ['disli'], [st, dk], {}, { s: s0, d: d0 }); ip('saat', 'akrep', { n: st }, 'Kısa kol'); ip('saat', 'yelkovan', { n: dk }, 'Uzun kol');
  const nt = []; while (nt.length < 5) { const n = tam(r, 0, 4); if (nt.length && nt[nt.length - 1] === n) continue; nt.push(n); }
  b('muzik', 0, 'Beş çan', [], nt, {}, { l: [] }); ip('muzik', 'nota', { bas: 0, n: nt.slice(0, 3) }, 'Ezginin başı', 'muzikkutusu'); ip('muzik', 'nota', { bas: 3, n: nt.slice(3) }, 'Ezginin sonu', 'gramofon');
  const ks = kar(r, SK).slice(0, 4), kh = kar(r, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), kk = kar(r, [0, 1, 2, 3]);
  b('kapi', 0, 'Kapı kilidi', ['saat', 'muzik'], kh, {}, { h: [0, 0, 0, 0] }); ip('kapi', 'sira', { sem: ks }, 'Kapının sırası'); ip('kapi', 'es', { l: kk.slice(0, 2).map(i => [ks[i], kh[i]]) }, 'Sembol ve sayı'); ip('kapi', 'es', { l: kk.slice(2).map(i => [ks[i], kh[i]]) }, 'Sembol ve sayı');
  /* 2 · Kaptan */
  let y0 = r() < .5 ? 1 : -1; const dm = [0, 1, 2].map(i => [i % 2 ? -y0 : y0, tam(r, 1, 4)]);
  b('dumen', 1, 'Dümen', [], dm, {}, { l: [] }); ip('dumen', 'yonler', { l: dm.map(d => d[0]) }, 'Dönüş yönleri'); ip('dumen', 'adet', { l: dm.map(d => d[1]) }, 'Kaç diş?');
  for (;;) {
    const h = []; while (h.length < 5) { const p = [tam(r, 0, 6), tam(r, 0, 4)]; if (!h.some(q => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) < 2)) h.push(p); }
    const bas = tam(r, 0, 4), y1 = YON[tam(r, 0, 1)], y2 = YON[tam(r, 2, 3)], n1 = tam(r, 1, 4), n2 = tam(r, 1, 3), x = h[bas][0] + y1[1] * n1, y = h[bas][1] + y2[2] * n2;
    if (x < 0 || x > 6 || y < 0 || y > 4 || h.some(q => q[0] === x && q[1] === y)) continue;
    b('harita', 1, 'Hazine haritası', [], [x, y], { leke: h }, { p: null }); ip('harita', 'basla', { leke: bas }, 'Başlangıç'); ip('harita', 'adim', { yon: y1[0], n: n1 }, 'Rotanın bir adımı'); ip('harita', 'adim', { yon: y2[0], n: n2 }, 'Rotanın bir adımı'); break;
  }
  const ag = kar(r, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5), as = kar(r, [0, 1, 2, 3, 4]), hed = as.slice(0, tam(r, 2, 3)).reduce((t, i) => t + ag[i], 0), ab = kar(r, [0, 1, 2, 3, 4]);
  b('terazi', 1, 'Altın terazi', ['harita'], hed, { ag }, { s: [0, 0, 0, 0, 0] }); ip('terazi', 'agir', { l: ab.slice(0, 3).map(i => [i, ag[i]]) }, 'Ağırlıklar'); ip('terazi', 'agir', { l: ab.slice(3).map(i => [i, ag[i]]) }, 'Ağırlıklar'); ip('terazi', 'hedef', { n: hed }, 'Kilitli kutu');
  const fu = fenerUret(r), fr = kar(r, ['kirmizi', 'sari', 'turkuaz', 'mor']); let f0; do f0 = [0, 1, 2, 3].map(() => tam(r, 0, 3)); while (f0.join() === fu.c.join());
  b('fener', 1, 'Dört fener', ['dumen'], fu.c, { renk: fr }, { f: f0 }); const fg = [[], [], []]; fu.s.forEach((o, i) => fg[i % 3].push(o)); fg.forEach(l => ip('fener', 'onerme', { l }, 'Fenercinin notu'));
  const k1 = kar(r, SK), kc = [tam(r, 0, 2), tam(r, 0, 2)]; b('kol', 1, 'İki kol', ['terazi', 'fener'], kc, { sol: k1.slice(0, 3), sag: k1.slice(3, 6) }, { sol: null, sag: null }); ip('kol', 'kol', { t: 'sol', sem: k1[kc[0]] }, 'Soldaki kol'); ip('kol', 'kol', { t: 'sag', sem: k1[3 + kc[1]] }, 'Sağdaki kol');
  /* 3 · Deney */
  const oz = kar(r, OZ).slice(0, 5), or = kar(r, ['kirmizi', 'sari', 'turkuaz', 'mor', 'yesil']), oc = kar(r, [0, 1, 2, 3, 4]).slice(0, 4), ok = kar(r, [0, 1, 2, 3, 4]);
  b('iksir', 2, 'İksir kazanı', [], oc, { renk: or }, { l: [] }); ip('iksir', 'tarif', { l: oc.map(i => oz[i]) }, 'Tarif'); ip('iksir', 'etiket', { l: ok.slice(0, 3).map(i => [oz[i], or[i]]) }, 'Şişe etiketleri'); ip('iksir', 'etiket', { l: ok.slice(3).map(i => [oz[i], or[i]]) }, 'Şişe etiketleri');
  const gs = kar(r, [0, 1, 2]), ga = tam(r, 2, 6), g2 = ga + (r() < .5 && ga > 2 ? -tam(r, 1, ga - 1) : tam(r, 1, 9 - ga)); let g3; do g3 = tam(r, 1, 9); while (g3 === g2 || g3 === ga); const gc = [0, 0, 0]; gc[gs[0]] = ga; gc[gs[1]] = g2; gc[gs[2]] = g3; let g0; do g0 = [0, 1, 2].map(() => tam(r, 0, 9)); while (g0.some((v, i) => v === gc[i]));
  b('gosterge', 2, 'Kazan dairesi', [], gc, {}, { g: g0 }); ip('gosterge', 'olcu', { a: gs[0], n: ga }, 'Ölçüm notu'); ip('gosterge', 'olcu', { a: gs[1], b: gs[0], n: g2 - ga }, 'Ölçüm notu'); ip('gosterge', 'olcu', { a: gs[2], b: gs[1], n: g3 - g2 }, 'Ölçüm notu');
  const lz = lazerUret(r), hk = lz.ek.kristal[lz.c]; b('lazer', 2, 'Işık masası', ['iksir'], lz.c, lz.ek, { a: lz.ek.bas.slice() }); ip('lazer', 'kristal', { renk: hk.renk }, 'Doğru kristal'); ip('lazer', 'kristal', { sek: hk.sek }, 'Doğru kristal');
  const ps = kar(r, SK).slice(0, 6), pc = kar(r, [0, 1, 2, 3, 4, 5]).slice(0, 3); b('plaka', 2, 'Gizli kapı', ['gosterge', 'lazer'], pc, { sem: ps }, { t: {} }); pc.forEach(i => ip('plaka', 'plaka', { sem: ps[i] }, 'Gizli kapının taşı'));
  /* yerleştir: her ipucuna odasında bir yer */
  [0, 1, 2].forEach(o => { const l = I.filter(i => B.find(x => x.id === i.b).oda === o), dol = new Set(l.map(i => i.yer)), bos = kar(r, Object.keys(PLAN.YER).filter(k => PLAN.YER[k].oda === o && !dol.has(k) && !PLAN.YER[k].ozel)); l.forEach(i => { if (!i.yer) i.yer = bos.pop(); }); });
  const bul = {}; B.forEach(x => bul[x.id] = x); return { tohum, B, I, bul };
};

/* ---------- durum ---------- */
KC.yeni = function (tohum, ayar, oyn) {
  const g = KC.uret(tohum), D = { faz: 'oyun', tohum, mod: ayar.mod === 'hain' && oyn.length >= 4 ? 'hain' : 'ekip', sure: ayar.sure || 600, kalan: ayar.sure || 600, gec: 0, oda: 0, coz: {}, v: {}, kim: {}, yar: {}, ceza: 0, yanlis: 0, kapi: [0, 0, 0], seri: 0, sonCoz: null, ek: 0, st: {}, sonIlerleme: 0, sab: 0, karanlik: 0, oy: {}, sonuc: null, oyn: oyn.map(o => Object.assign({}, o)) };
  g.B.forEach(b => D.v[b.id] = JSON.parse(JSON.stringify(b.bas)));
  const r = zar(tohum * 31 + 7), s = kar(r, D.oyn.map(o => o.id)); [0, 1, 2].forEach(o => dagit(D, g, g.I.filter(i => g.bul[i.b].oda === o), kar(r, s))); return { D, G: g };
};
/* en az yükü olana, mümkünse aynı bulmacada ipucu olmayana ver */
function dagit(D, g, l, sira) {
  l.forEach(i => { let en = null, ep = 1e9; sira.forEach((p, k) => { const od = g.bul[i.b].oda, yuk = g.I.filter(x => D.kim[x.id] === p && g.bul[x.b].oda === od && !D.coz[x.b]).length, ay = g.I.filter(x => D.kim[x.id] === p && x.b === i.b).length, q = ay * 100 + yuk + k * .01; if (q < ep) { ep = q; en = p; } }); D.kim[i.id] = en; });
}
KC.cik = function (D, g, id) {                          // ayrılan: ipuçları başkasına
  const k = D.oyn.filter(o => o.id !== id); D.oyn = k; if (!k.length) return []; const l = g.I.filter(i => D.kim[i.id] === id); l.forEach(i => delete D.kim[i.id]); dagit(D, g, l, k.map(o => o.id)); const al = {}; l.forEach(i => { if (!D.coz[i.b]) al[D.kim[i.id]] = (al[D.kim[i.id]] || 0) + 1; }); return Object.keys(al);
};
KC.gir = function (D, g, o) {                           // sonradan gelen: çok ipucu olanlardan pay
  if (D.oyn.some(x => x.id === o.id)) return; D.oyn.push(o); const sa = p => g.I.filter(i => D.kim[i.id] === p && !D.coz[i.b]); for (let k = 0; k < 8; k++) { const en = D.oyn.filter(x => x.id !== o.id).sort((a, b) => sa(b.id).length - sa(a.id).length)[0]; if (!en || sa(en.id).length <= sa(o.id).length + 1) break; const l = sa(en.id), x = l.find(i => !g.I.some(j => j.b === i.b && D.kim[j.id] === o.id)) || l[0]; D.kim[x.id] = o.id; }
};
KC.acik = (D, b) => !D.coz[b.id] && b.oda <= D.oda && b.gerek.every(x => D.coz[x]);
KC.gorunur = (D, g, i) => KC.acik(D, g.bul[i.b]);
KC.sureT = (n, uc) => n <= 1 ? (uc ? 16 : 10) : n === 2 ? (uc ? 9 : 5) : (uc ? 5 : 4);
const ceza = (D, s, o, kim) => { D.yanlis = D.yanlis || 0; s = Math.min(s, Math.max(0, 120 - D.yanlis)); D.yanlis += s; D.kalan -= s; D.ceza += s; if (kim) say(D, kim).y++; o.push({ t: 'yanlis', s, kim }); };
const say = (D, id) => (D.st = D.st || {})[id] || (D.st[id] = { c: 0, y: 0 });
function cozdu(D, g, b, o, kim) {
  D.coz[b.id] = 1; D.sonIlerleme = D.gec; if (kim) say(D, kim).c++;
  /* seri: 60 sn içinde art arda çözen ekip süre kazanır (oyun başına en çok 90 sn) */
  D.seri = D.sonCoz != null && D.gec - D.sonCoz <= 60 ? D.seri + 1 : 0; D.sonCoz = D.gec; if (D.seri) { const n = Math.min(5 + 5 * D.seri, 20, 90 - D.ek); if (n > 0) { D.ek += n; D.kalan += n; o.push({ t: 'seri', n, k: D.seri + 1 }); } } const yeni = g.B.filter(x => x.gerek.includes(b.id) && KC.acik(D, x)).map(x => x.id); o.push({ t: 'coz', b: b.id, kim, yeni });
  if (g.B.filter(x => x.oda === b.oda).every(x => D.coz[x.id])) { D.kapi[b.oda] = 1; o.push({ t: 'kapi', o: b.oda }); if (b.oda < 2) D.oda = b.oda + 1; else { D.faz = 'kacti'; D.kac = 1; D.fazT = 9; o.push({ t: 'kacti' }); } }
}
/* oyuncu eylemi. döner: olay listesi (yayınlanır) */
KC.eylem = function (D, g, pid, e) {
  const o = []; if (D.faz !== 'oyun' || !e || typeof e !== 'object') return o; const b = g.bul[e.b]; if (!b || !KC.acik(D, b)) return o; const v = D.v[b.id], ti = (x, a, z) => Number.isInteger(x) && x >= a && x <= z, es = (x, y) => x.join() === y.join(), ol = (t, k) => o.push(Object.assign({ t, b: b.id, kim: pid }, k)); const yon = e.y === -1 ? -1 : 1;
  switch (b.id) {
    case 'disli':
      if (e.a === 'al' && ti(e.i, 0, 4) && v.c[e.i] === 0) { v.c[e.i] = 1; ol('al', { i: e.i }); }
      else if (e.a === 'koy' && ti(e.m, 0, 2) && ti(e.i, 0, 4) && v.c[e.i] === 1 && v.m[e.m] < 0) { v.m[e.m] = e.i; v.c[e.i] = 2; ol('koy', { i: e.m }); if (v.m.every(x => x >= 0)) { if (es(v.m, b.c)) cozdu(D, g, b, o, pid); else o.push({ t: 'olmadi', b: b.id, kim: pid }); } }
      else if (e.a === 'sok' && ti(e.m, 0, 2) && v.m[e.m] >= 0) { v.c[v.m[e.m]] = 1; v.m[e.m] = -1; ol('sok', { i: e.m }); } break;
    case 'saat': if (e.a === 's' || e.a === 'd') { v[e.a] = (v[e.a] + yon + 12) % 12; ol('cevir', { i: e.a }); if (v.s === b.c[0] && v.d === b.c[1]) cozdu(D, g, b, o, pid); } break;
    case 'muzik': if (e.a === 'nota' && ti(e.i, 0, 4)) { v.l.push(e.i); ol('nota', { i: e.i }); if (v.l.length >= 5) { if (es(v.l, b.c)) cozdu(D, g, b, o, pid); else { v.l = []; o.push({ t: 'olmadi', b: b.id, kim: pid }); } } } break;
    case 'kapi': if (e.a === 'hane' && ti(e.i, 0, 3)) { v.h[e.i] = (v.h[e.i] + yon + 10) % 10; ol('cevir', { i: e.i }); } else if (e.a === 'dene') { if (es(v.h, b.c)) cozdu(D, g, b, o, pid); else { ceza(D, 10, o, pid); } } break;
    case 'dumen': if (e.a === 'cevir') { const s = v.l[v.l.length - 1]; if (s && s[0] === yon) s[1]++; else v.l.push([yon, 1]); ol('cevir', { i: yon }); const t = l => l.reduce((a, x) => a + x[1], 0); if (es(v.l.map(x => x.join()), b.c.map(x => x.join()))) cozdu(D, g, b, o, pid); else if (t(v.l) >= t(b.c) + 3 || v.l.length > 3) { v.l = []; o.push({ t: 'olmadi', b: b.id, kim: pid }); } } else if (e.a === 'sifir') { v.l = []; ol('cevir', { i: 0 }); } break;
    case 'harita': if (e.a === 'kare' && ti(e.x, 0, 6) && ti(e.z, 0, 4)) { v.p = [e.x, e.z]; ol('koy', {}); } else if (e.a === 'dene' && v.p) { if (es(v.p, b.c)) cozdu(D, g, b, o, pid); else ceza(D, 10, o, pid); } break;
    case 'terazi': if (e.a === 'tart' && ti(e.i, 0, 4)) { v.s[e.i] ^= 1; ol('koy', { i: e.i }); if (v.s.reduce((t, x, i) => t + x * b.ek.ag[i], 0) === b.c) cozdu(D, g, b, o, pid); } break;
    case 'fener': if (e.a === 'fener' && ti(e.i, 0, 3)) { v.f[e.i] = (v.f[e.i] + yon + 4) % 4; ol('cevir', { i: e.i }); } else if (e.a === 'dene') { if (es(v.f, b.c)) cozdu(D, g, b, o, pid); else ceza(D, 10, o, pid); } break;
    case 'kol': if (e.a === 'cek' && (e.k === 'sol' || e.k === 'sag') && ti(e.i, 0, 2)) { const n = e.k === 'sol' ? 0 : 1; if (e.i !== b.c[n]) { ol('kol', { k: e.k, i: e.i, ol: 0 }); ceza(D, 5, o, pid); } else { v[e.k] = D.gec; ol('kol', { k: e.k, i: e.i, ol: 1 }); const q = v[e.k === 'sol' ? 'sag' : 'sol']; if (q != null && D.gec - q <= KC.sureT(D.oyn.length)) cozdu(D, g, b, o, pid); } } break;
    case 'iksir': if (e.a === 'dok' && ti(e.i, 0, 4) && !v.l.includes(e.i)) { v.l.push(e.i); ol('dok', { i: e.i }); if (v.l.length >= 4) { if (es(v.l, b.c)) cozdu(D, g, b, o, pid); else { v.l = []; o.push({ t: 'olmadi', b: b.id, kim: pid }); } } } break;
    case 'gosterge': if (e.a === 'kadran' && ti(e.i, 0, 2)) { v.g[e.i] = Math.max(0, Math.min(9, v.g[e.i] + yon)); ol('cevir', { i: e.i }); } else if (e.a === 'dene') { if (es(v.g, b.c)) cozdu(D, g, b, o, pid); else ceza(D, 10, o, pid); } break;
    case 'lazer': if (e.a === 'ayna' && ti(e.i, 0, 4)) { v.a[e.i] ^= 1; ol('cevir', { i: e.i }); } else if (e.a === 'dene') { const c = KC.lazerYol(b.ek, v.a).cik, k = b.ek.kristal[b.c].p; ol('ates', {}); if (c && c[0] === k[0] && c[1] === k[1]) cozdu(D, g, b, o, pid); else ceza(D, 10, o, pid); } break;
  }
  return o;
};
/* zaman + basınç taşları; konum: {id:[x,z]} */
KC.adim = function (D, g, dt, konum) {
  const o = []; D.gec += dt; if (D.karanlik > 0) D.karanlik = Math.max(0, D.karanlik - dt);
  if (D.faz === 'oyun') {
    D.kalan -= dt; const b = g.bul.plaka, v = D.v.plaka;
    if (KC.acik(D, b) && konum) { for (const id in konum) { const p = konum[id]; PLAN.PLAKA.forEach((q, i) => { if (Math.hypot(p[0] - q[0], p[1] - q[1]) < .62) { if (v.t[i] == null || D.gec - v.t[i] > .4) o.push({ t: 'plaka', i, kim: id }); v.t[i] = D.gec; } }); } const T = KC.sureT(D.oyn.length, 1); for (const i in v.t) if (D.gec - v.t[i] > T) { delete v.t[i]; o.push({ t: 'plakaSon', i: +i }); } if (b.c.every(i => v.t[i] != null)) cozdu(D, g, b, o, null); }
    if (D.kalan <= 0 && D.faz === 'oyun') { D.kalan = 0; D.kac = 0; D.faz = 'bitti'; D.fazT = 5; o.push({ t: 'sure' }); }
  } else if (D.faz === 'kacti' || D.faz === 'bitti') { D.fazT -= dt; if (D.fazT <= 0) { if (D.mod === 'hain') { D.faz = 'oyla'; D.fazT = 45; D.oy = {}; } else sonuc(D); o.push({ t: 'faz' }); } }
  else if (D.faz === 'oyla') { D.fazT -= dt; if (D.fazT <= 0 || D.oyn.every(p => D.oy[p.id] != null)) { sonuc(D); o.push({ t: 'faz' }); } }
  return o;
};
KC.oyVer = (D, p, v) => { if (D.faz === 'oyla' && D.oyn.some(o => o.id === p) && v !== p && (v === '-' || D.oyn.some(o => o.id === v))) { D.oy[p] = v; return true; } return false; };
/* hain belli olunca D.hainAcik'a yazılır; oyun sırasında kurucunun gizli değişkenindedir */
function sonuc(D) {
  D.faz = 'son'; const od = Object.keys(D.coz).length, p = {}, h = KC.gizliHain || null;
  if (D.mod === 'hain' && h) { const s = {}; for (const k in D.oy) if (D.oy[k] !== '-') s[D.oy[k]] = (s[D.oy[k]] || 0) + 1; const m = Math.max(0, ...Object.values(s)), l = Object.keys(s).filter(k => s[k] === m), bul = l.length === 1 && l[0] === h; D.oyn.forEach(o => { p[o.id] = o.id === h ? (D.kac ? 0 : 60) + (bul ? 0 : 40) : (D.kac ? 60 : 0) + (bul ? 40 : 0); }); D.sonuc = { kac: D.kac, hain: h, bul, sayim: s, puan: p, ekip: D.kac || bul ? 1 : 0, od }; }
  else { const q = D.kac ? 60 + Math.round(40 * Math.max(0, Math.min(D.sure, D.kalan)) / D.sure) : Math.round(od / 13 * 50); D.oyn.forEach(o => { const s = say(D, o.id); p[o.id] = Math.max(0, q + s.c * 5 - s.y * 3); }); D.sonuc = { kac: D.kac, puan: p, ekip: D.kac ? 1 : 0, od }; }
}
/* sabotaj: hain en çok 2; ilk dakika yok, arası en az 60 sn */
KC.sabotajOlur = D => D.faz === 'oyun' && D.mod === 'hain' && D.sab < 2 && D.gec > 45 && D.gec - (D.sabT == null ? -99 : D.sabT) > 60;
KC.sabotaj = (D, k) => { if (!KC.sabotajOlur(D)) return []; D.sab++; D.sabT = D.gec; if (k === 'saat') { D.kalan = Math.max(5, D.kalan - 25); return [{ t: 'ariza', k: 'saat' }]; } D.karanlik = 14; return [{ t: 'ariza', k: 'isik' }]; };

/* ---------- baykuş yardımı ---------- */
const MIL = KC.MIL = ['Üst', 'Orta', 'Alt'];
KC.cozumYazi = function (g, id) {
  const b = g.bul[id], c = b.c, rn = k => RENK[k][0].toLocaleLowerCase('tr'), sm = k => SEM[k];
  return { disli: () => c.map((x, i) => MIL[i] + ' mil: ' + sm(b.ek.sem[x])).join(', '), saat: () => 'Kısa kol ' + (c[0] || 12) + ', uzun kol ' + (c[1] || 12) + ' yönünde', muzik: () => c.map(i => rn(NOTA[i][0])).join(', '), kapi: () => 'Kod ' + c.join(''), dumen: () => c.map(x => (x[0] > 0 ? 'sağa ' : 'sola ') + x[1]).join(', '), harita: () => (c[0] + 1) + '. sütun, ' + (c[1] + 1) + '. satır', terazi: () => 'Toplam ' + c + ' olmalı', fener: () => 'Soldan sağa: ' + c.map(x => rn(b.ek.renk[x])).join(', '), kol: () => 'Solda ' + sm(b.ek.sol[c[0]]) + ', sağda ' + sm(b.ek.sag[c[1]]), iksir: () => c.map(x => rn(b.ek.renk[x])).join(', '), gosterge: () => c.map((x, i) => KC.GOST[i] + ' ' + x).join(', '), lazer: () => rn(b.ek.kristal[c].renk) + ' ' + b.ek.kristal[c].sek + ' kristal', plaka: () => c.map(i => sm(b.ek.sem[i])).join(', ') }[id]();
};
const NASIL = { disli: 'Odadaki beş dişliyi topla. Üç mil, üç ayrı ipucu.', saat: 'Bir ipucu kısa kolu, öbürü uzun kolu gösterir.', muzik: 'Ezginin başı müzik kutusunda, sonu gramofonda.', kapi: 'Biri sembollerin sırasını, ötekiler sembollerin sayısını bilir.', dumen: 'Biri yönleri, biri kaç diş döneceğini bilir.', harita: 'Başlangıçtan çık, iki adımı uygula, kareyi işaretle.', terazi: 'Kutunun ağırlığını bul, aynı ağırlıkta eşya seç.', fener: 'Bütün notları yan yana koyun, tek bir sıra uyuyor.', kol: 'İki doğru kolu neredeyse aynı anda çekin.', iksir: 'Tarifteki adları şişelerin renklerine çevirin.', gosterge: 'Bilinen ölçüden başlayın, ötekiler ona göre.', lazer: 'Aynalara tıkla, ışığı doğru kristale götür, ateşle.', plaka: 'Üç taşın üstünde aynı anda durun.' };
KC.NASIL = NASIL; KC.YCEZA = [10, 15, 30];
/* sıradaki yardım: en az yardım almış açık bulmaca */
KC.yardim = function (D, g, hangi) {
  if (D.faz !== 'oyun') return null; const l = g.B.filter(b => KC.acik(D, b) && (D.yar[b.id] || 0) < 3); if (!l.length) return null; const b = l.find(x => x.id === hangi) || l.sort((x, y) => (D.yar[x.id] || 0) - (D.yar[y.id] || 0))[0], s = D.yar[b.id] || 0; D.yar[b.id] = s + 1; D.kalan = Math.max(1, D.kalan - KC.YCEZA[s]); D.ceza += KC.YCEZA[s]; D.sonIlerleme = D.gec; return { t: 'baykus', b: b.id, s, c: KC.YCEZA[s] };
};
KC.yardimYazi = function (D, g, id, s) {
  const b = g.bul[id], l = g.I.filter(i => i.b === id), Y = PLAN.YER, kim = p => (D.oyn.find(o => o.id === p) || { ad: '?' }).ad;
  if (s === 0) return b.ad + '. ' + NASIL[id] + ' Bakılacak yerler: ' + l.map(i => Y[i.yer].ad).join(', ') + '.';
  if (s === 1) return b.ad + '. ' + l.map(i => Y[i.yer].ad + ' (' + Y[i.yer].nere + '): ' + (D.oyn.length > 1 ? kim(D.kim[i.id]) + ' okuyabilir' : 'sen okuyabilirsin')).join('; ') + '.';
  return b.ad + '. Cevabı fısıldıyorum: ' + KC.cozumYazi(g, id) + '.';
};
/* haine öneri: aynı türden, yanlış ipucu */
KC.sahte = function (g, i) {
  const v = JSON.parse(JSON.stringify(i.veri)), b = g.bul[i.b], r = zar(g.tohum + i.id.length * 97 + i.id.charCodeAt(0) + i.id.charCodeAt(i.id.length - 1) * 13), bas = (l, x) => { l = l.filter(y => y !== x); return l[Math.floor(r() * l.length)]; };
  switch (i.tur) { case 'disli': v.sem = bas(b.ek.sem, v.sem); break; case 'akrep': case 'yelkovan': v.n = (v.n + tam(r, 2, 9)) % 12; break; case 'nota': v.n.reverse(); if (v.n.join() === i.veri.n.join()) v.n[0] = (v.n[0] + 1) % 5; break; case 'sira': [v.sem[1], v.sem[2]] = [v.sem[2], v.sem[1]]; break; case 'es': case 'agir': v.l[0][1] = (v.l[0][1] + tam(r, 1, 6)) % 9 + 1; if (v.l[0][1] === i.veri.l[0][1]) v.l[0][1] = v.l[0][1] % 9 + 1; break; case 'yonler': v.l = v.l.map(x => -x); break; case 'adet': v.l[1] = v.l[1] % 4 + 1; break; case 'basla': v.leke = (v.leke + tam(r, 1, 4)) % 5; break; case 'adim': v.yon = { 'doğu': 'batı', 'batı': 'doğu', 'kuzey': 'güney', 'güney': 'kuzey' }[v.yon]; break; case 'hedef': v.n += r() < .5 ? 3 : -3; break; case 'onerme': v.l[0] = v.l[0].t === 'yan' || v.l[0].t === 'sol' ? Object.assign({}, v.l[0], { a: v.l[0].b, b: v.l[0].a }) : v.l[0].t === 'uc' ? { t: 'ucd', a: v.l[0].a } : v.l[0].t === 'ucd' ? { t: 'uc', a: v.l[0].a } : { t: 'deg', a: v.l[0].a, n: (v.l[0].n + 1) % 4 }; break; case 'kol': v.sem = bas(b.ek[v.t], v.sem); break; case 'tarif': [v.l[1], v.l[2]] = [v.l[2], v.l[1]]; break; case 'etiket': [v.l[0][1], v.l[1][1]] = [v.l[1][1], v.l[0][1]]; break; case 'olcu': if (v.b == null) v.n = v.n % 9 + 1; else v.n = -v.n; break; case 'kristal': if (v.renk) v.renk = b.ek.kristal.map(k => k.renk).find(x => x !== v.renk); else v.sek = v.sek === 'sivri' ? 'yuvarlak' : 'sivri'; break; case 'plaka': v.sem = bas(b.ek.sem, v.sem); break; }
  return Object.assign({}, i, { veri: v });
};
if (typeof module !== 'undefined') module.exports = KC;
})(typeof window !== 'undefined' ? window : globalThis);
