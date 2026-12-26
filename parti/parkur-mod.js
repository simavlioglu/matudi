/* Islak Parkur maç modları: mod menüsü, turlar, puanlama. parti.html?oyun=parkur ile açılır.
   Kupa akışını (ana.js: kural/oyun/tablo/kürsü) kullanır; yalnız ST.mod === 'pm' iken devreye girer.
   rekabet.js ve liman.js'ten sonra, ana.js'ten önce yüklenir. Ekransız (node) da çalışır. */
(function (G) {
'use strict';
const PK = G.PK, M = PK.OYUN.parkur, P = PK.parkur, K = PK.K, D = PK.D, B = PK.B;
const LIMAN = 2000000001, TABAN = { HIZ: K.HIZ, G: K.G };
const pm = PK.pm = {};
pm.MODLAR = {
  tek: ['🏁', 'Herkes Tek', 'İlk sen bitir'],
  savas: ['💦','Su Savaşı','Vur veya savuştur'],
  takim: ['🤝', 'Takımlar', 'Birlikte kazan'],
  seri: ['🔥','Seri Ateşi','Düşmeden geç'],
  eleme: ['🪂', 'Eleme', 'Sonuncu düşer'],
  elmas: ['💎', 'Elmas Avı', 'Her elmas +4'],
  kaos: ['🌀', 'Kaos', 'Kural değişir']
};
pm.KAOS = {
  turbo: ['Turbo Koşu', 'Herkes daha hızlı'],
  ay: ['Ay Yerçekimi', 'Zıplamalar yüksek ve uzun'],
  yagmur: ['Eşya Yağmuru', 'Eşyan bitince yenisi gelir'],
  itis: ['Sert İtiş', 'İtişler çok daha güçlü'],
  ters: ['Ters Yön', 'Sağ ve sol yer değiştirdi']
};
const KIYI = ['Gelgit Limanı', 'Buz Fiyordu', 'Fener Matsurisi'];
pm.parkurlar = () => KIYI.map((a, j) => 'k' + j).concat(P.HAR.map((h, j) => 'c' + j));
pm.tohum = (kod, r) => {
  r = r || Math.random; const j = +kod.slice(1);
  if (kod[0] === 'k') return LIMAN + j + (r() < .5 ? 0 : 3);
  /* klasik harita: tohum % 8 haritayı, kalanı engel sırasını seçer */
  const n = P.HAR.length; return (1 + Math.floor(r() * 18999)) * 100000 + n * Math.floor(r() * Math.floor(100000 / n - 1)) + j;
};
pm.parkurAd = t => t >= LIMAN && t < LIMAN + 6 ? KIYI[(t - LIMAN) % 3] : P.HAR[(t >>> 0) % P.HAR.length].ad;
const kar = a => PK.zar((Math.random() * 1e9 | 0) + 1).kar(a);
/* bütün parkurlar oynanmadan aynısı gelmez; deste maçlar arasında da saklanır */
function cek(n) {
  const hepsi = pm.parkurlar(); let d = [];
  try { d = JSON.parse(G.localStorage.getItem('pm_deste')) || []; } catch (e) { }
  d = Array.isArray(d) ? [...new Set(d.filter(x=>hepsi.includes(x)))] : [];
  const sec=[];
  if(hepsi.includes(pm.ilk)){
    if(!d.length)d=kar(hepsi);
    sec.push(pm.ilk);
    d=d.filter(x=>x!==pm.ilk);
    pm.ilk='';
  }
  while (sec.length < n) {
    if (!d.length) { d = kar(hepsi); const son = sec.slice(-hepsi.length + 1); d.sort((a, b) => son.includes(a) - son.includes(b)); }
    sec.push(d.shift());
  }
  try { G.localStorage.setItem('pm_deste', JSON.stringify(d)); } catch (e) { }
  return sec;
}
const oku = (k, d) => { try { return G.localStorage.getItem(k) || d; } catch (e) { return d; } };
const yaz = (k, v) => { try { G.localStorage.setItem(k, v); } catch (e) { } };
pm.sec = { mod: oku('pm_mod', 'tek'), tur: +oku('pm_tur', '5') };
if (!pm.MODLAR[pm.sec.mod]) pm.sec.mod = 'tek';
if (![3, 5, 7, 9, 11].includes(pm.sec.tur)) pm.sec.tur = 5;

/* ana.js basla() içinden: maçın turlarını kurar */
pm.hazirla = S => {
  const n = S.kadro.length, mod = pm.sec.mod, top = mod === 'eleme' ? Math.max(1, Math.min(pm.sec.tur, n - 1)) : pm.sec.tur;
  const tohumlar=cek(top).map(k=>pm.tohum(k));
  // Klasik haritalarda iki final, kıyılarda iki final. Kurucu seçimleri maçla gönderir.
  let son='';
  const finaller=tohumlar.map((t,i)=>{
    if(t>=LIMAN){
      const fener=(t-LIMAN)%2===1;
      if(son===(fener?'fener':'vapur'))tohumlar[i]=t+(t<LIMAN+3?3:-3);
      return son=(tohumlar[i]-LIMAN)%2?'fener':'vapur';
    }
    return son=son==='dag'?'fener':son==='fener'?'dag':Math.random()<.5?'dag':'fener';
  });
  const Q = S.pm = { mod, tohumlar, finaller, takimlar: [], kaos: [], elenen: [], cikan: [], elmas: [] };
  let torba = [];
  for (let t = 0; t < top; t++) {
    if (mod === 'takim') {
      const sira = kar(S.kadro.map((b, i) => i)), ters = Math.random() < .5 ? 1 : 0, T = [];
      sira.forEach((i, k) => { T[i] = (k + ters) % 2; }); Q.takimlar.push(T);
    }
    if (mod === 'kaos') { if (!torba.length) torba = kar(Object.keys(pm.KAOS)); Q.kaos.push(torba.pop()); }
  }
  return Array(top).fill('parkur');
};
const eskiTohum = P.tohum;
P.tohum = t => { const S = PK.ST; return S && S.mod === 'pm' && S.pm ? S.pm.tohumlar[S.tur % S.pm.tohumlar.length] : eskiTohum(t); };

/* ---------- puanlama ---------- */
pm.puanla = (S, O) => {
  const Q = S.pm, r = S.sonuc, L = S.kadro, kat = S.son ? 2 : 1, n = L.length;
  /* yarış sırasına göre taban puan */
  const sirayla = ids => { const o = {}, a = ids.slice().sort((x, y) => r[x].sira - r[y].sira || x - y), t = PK.PUAN[Math.max(1, Math.min(8, a.length))]; a.forEach((i, k) => { o[i] = t[Math.min(k, t.length - 1)]; }); return { a, o }; };
  const hepsi = L.map((b, i) => i), ver = (i, puan, yazi) => { r[i].puan = puan; r[i].bonus = yazi || ''; };
  Q.cikan = []; Q.elmas = [];
  if (Q.mod === 'takim') {
    const T = Q.takimlar[S.tur], p = sirayla(hepsi).o;
    const ort = [0, 1].map(k => { const u = hepsi.filter(i => T[i] === k); return u.reduce((a, i) => a + p[i], 0) / Math.max(1, u.length); });
    const kazanan = Math.abs(ort[0] - ort[1]) < 1e-6 ? -1 : ort[0] > ort[1] ? 0 : 1;
    Q.kazananTakim = kazanan;
    hepsi.forEach(i => { const k = T[i]; ver(i, (Math.round(ort[k]) + (k === kazanan ? 4 : 0)) * kat, (k ? 'Mavi' : 'Kırmızı') + ' takım' + (k === kazanan ? ' kazandı' : '')); });
  } else if (Q.mod === 'eleme') {
    const kalan = hepsi.filter(i => !Q.elenen.includes(i)), s = sirayla(kalan);
    const adet = Math.min(kalan.length - 1, Math.max(1, Math.ceil((kalan.length - 1) / Math.max(1, S.top - S.tur))));
    Q.cikan = adet > 0 ? s.a.slice(-adet) : [];
    hepsi.forEach(i => ver(i, kalan.includes(i) ? s.o[i] * kat : 0, Q.cikan.includes(i) ? 'Elendin' : ''));
    Q.elenen = Q.elenen.concat(Q.cikan);
    if (S.tur >= S.top - 1) {
      const w = s.a[0], en = Math.max(0, ...hepsi.filter(i => i !== w).map(i => L[i].puan + r[i].puan));
      ver(w, Math.max(r[w].puan, en - L[w].puan + 10), 'Son kalan');
    }
  } else {
    const p = sirayla(hepsi).o, A = O && O.mod && O.mod.alinan;
    hepsi.forEach(i => {
      if(Q.mod==='savas'||Q.mod==='seri'){
        const su=Q.mod==='savas', ek=(su?O.mod.isabet:O.mod.seriPuan)[i];
        return ver(i,(p[i]+ek)*kat,(su?'İsabet':'Seri')+' +'+ek);
      }
      if (Q.mod !== 'elmas') return ver(i, p[i] * kat);
      const e = A && A[i] ? A[i].size : 0; Q.elmas[i] = e; ver(i, (p[i] + e * 4) * kat, e + ' elmas');
    });
  }
};
const eskiPuan = PK.kupaPuan;
PK.kupaPuan = (S, O) => S.mod === 'pm' && S.pm ? pm.puanla(S, O) : eskiPuan(S, O);
const eskiKart = PK.turKarti;
if (eskiKart) PK.turKarti = S => S.mod === 'pm' ? null : eskiKart(S);

/* ---------- oyun içi kurallar ---------- */
const eski = { kur: M.kur, basla: M.basla, adim: M.adim, hakem: M.hakem, bot: M.bot, kam: M.kam, hudKare: M.hudKare, kapat: M.kapat };
const geri = () => { K.HIZ = TABAN.HIZ; K.G = TABAN.G; };
Object.assign(M, {
  kur(O) {
    geri();
    const S = PK.ST, Q = S && S.mod === 'pm' && S.oyun === 'parkur' ? S.pm : null;
    this.pmQ = Q; this.pmMod = Q ? Q.mod : ''; this.pmKaos = Q && Q.mod === 'kaos' ? Q.kaos[S.tur] : ''; this.pmTur = Q ? S.tur : 0; this.pmDuy = false; this.pmEsya = 1;
    eski.kur.call(this, O);
    if (this.pmKaos === 'turbo') K.HIZ = TABAN.HIZ * 1.25;
    if (this.pmKaos === 'ay') { K.G = 15; O.w.gravity.y = -15; }
    if (this.pmKaos === 'itis') { O.itGuc = 1.9; O.firGuc = 1.35; }
    if (this.pmMod === 'takim') { O.renkler = Q.takimlar[S.tur].slice(); O.takimli = true; }
  },
  basla(O) {
    if (eski.basla) eski.basla.call(this, O);
    if (O.renkler) for (const p of O.oy) p.takim = O.renkler[p.i];
    if (this.pmMod !== 'eleme') return;
    /* bu turdan önce elenenler yarışa girmez, izler */
    const Q = this.pmQ, once = Q.elenen.filter(i => !Q.cikan.includes(i) || PK.ST.faz === 'kural' || PK.ST.faz === 'oyun');
    for (const i of once) {
      const p = O.oy[i]; if (!p) continue;
      O.durumYap(p, D.ELENDI); p.canli = false; p.gizli = true; p.bot = true; p.pmSeyirci = true; p.b.setEnabled(false);
    }
  },
  adim(O) {
    if (this.pmKaos === 'ters') for (const p of O.oy) if (!p.bot && !p.uzak) p.gir.x = -p.gir.x;
    eski.adim.call(this, O);
  },
  hakem(O, dt) {
    if (this.pmKaos && !this.pmDuy && O.t > 2.4) { this.pmDuy = true; O.olay('yaz', [-1, 'Kaos: ' + pm.KAOS[this.pmKaos][0], '#b57bff']); }
    if (this.pmKaos === 'yagmur' && O.t > this.pmEsya) {
      this.pmEsya = O.t + 4;
      const L = ['domates', 'muz', 'turbo', 'bomba'];
      for (const p of O.oy) if (p.canli && !p.gizli && !p.bitis && !this.es[p.i]) { this.esT[p.i] = O.t + .4; O.olay('es', [p.i, L[Math.floor(O.sans() * L.length)], -1], true); }
    }
    eski.hakem.call(this, O, dt);
  },
  bot(O, p, dt) {
    eski.bot.call(this, O, p, dt);
    if (this.pmMod !== 'elmas' || !p.yerde || p.bitis || !this.gecitler || p.z.bec < .55) return;
    const s = -p.p.z, g = this.gecitler.find(q => q.s > s - .2 && q.s - s < 1.5 && !this.alinan[p.i].has(q.i));
    if (g) B.git(p, g.x, -(g.s + .15), 1, O);
  },
  kam(O, kam, dt, o) {
    const ben = O.oy[o.ben];
    if (!ben || !ben.pmSeyirci && !(this.pmMod === 'eleme' && !ben.canli)) return eski.kam.call(this, O, kam, dt, o);
    /* elenen, öndeki yarışçıyı izler */
    let en = null; for (const p of O.oy) if (p.canli && !p.bitis && !p.gizli && p.R && (!en || p.R.z < en.R.z)) en = p;
    if (!en) en = O.oy.find(p => p.canli && p.R) || ben;
    if (ben.R && en.R) { ben.R.x = en.R.x; ben.R.y = en.R.y; ben.R.z = en.R.z; }
    return eski.kam.call(this, O, kam, dt, Object.assign({}, o, { ben: en.i, fps: false }));
  },
  hudKare(O) {
    eski.hudKare.apply(this, arguments);
    const y = Object.getPrototypeOf(O.mod).h_ || O.mod.h_, p = O.oy[O.ben];
    if (y && y.eng && p && this.pmMod === 'eleme' && !p.canli) y.eng.textContent = 'Elendin, yarışı izliyorsun';
  },
  kapat(O) { geri(); if (eski.kapat) eski.kapat.call(this, O); }
});

/* ---------- arayüz ---------- */
const UI = PK.UI;
if (typeof document === 'undefined' || !UI) return;
const el = (t, c, x, p) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (p) p.appendChild(e); return e; };
const dugme = (c, x, f, p) => { const b = el('button', c, x, p); b.type = 'button'; b.onclick = () => { PK.ses('dugme'); f(b); }; return b; };
const olay = (tip, d) => G.dispatchEvent(new CustomEvent('pm', { detail: Object.assign({ tip }, d) }));
/* yalnız işlevsel düzen; görünüm parkur-gorsel.css'te */
el('style', '', ':where(.pm,.pm-tablo){position:absolute;inset:0;overflow:auto;pointer-events:auto;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:12px;padding:16px;color:#fff;text-align:center}:where(.pm-modlar,.pm-turlar,.pm-alt){display:flex;flex-wrap:wrap;justify-content:center;gap:10px}:where(button.pm-mod){display:flex;flex-direction:column;align-items:center;gap:4px;width:180px;padding:12px;border-radius:16px;background:#1c2340e6;color:#fff;border:3px solid transparent}:where(.pm-mod i){font-style:normal;font-size:30px}:where(.pm-mod[aria-pressed=true],.pm-tur[aria-pressed=true]){border-color:#ffc531}:where(.pm-tur,.pm-bot){padding:8px 18px;border-radius:99px;border:3px solid transparent;background:#1c2340e6;color:#fff}:where(.pm-sira){display:flex;gap:10px;align-items:center;width:min(520px,100%);padding:6px 14px;border-radius:12px;background:#1c2340e6;border-left:8px solid var(--r)}:where(.pm-sira b){flex:1;text-align:left}:where(.pm-sira em){font-style:normal;width:1.6em}:where(.pm-elendi){opacity:.55}:where(.pm-duyuru){font-weight:800;color:#fff;background:#1c2340e6;border-radius:99px;padding:6px 16px;margin:6px auto 0;width:max-content;max-width:100%}', document.head);

const salon = p => { if (G.parent !== G) dugme('alt', 'Salona dön', () => G.parent.postMessage({ type: 'bv_salon' }, '*'), p); };
function menu(S,kat){
  kat.textContent='';
  const k=el('section','pm iskeleSec',null,kat);
  const pano=el('div','tahta',null,k);
  el('h1','', 'Islak Parkur',pano);
  if(!PK.host()){
    el('p','notum','Kurucu yarışı hazırlıyor',pano);salon(pano);return;
  }
  const notlar={
    tek:'Önce bitir, son turda çift puanı kap.',
    savas:'E ile balonu at. Son anda C ile savuştur. İsabet başına +1, en fazla +4.',
    takim:'Her tur takımın değişir. Takım ortalaması ve galibiyet bonusu sayılır.',
    eleme:'Her yarışta geride kalanlar elenir. Son ayakta kalan kazanır.',
    elmas:'Halkalardaki her elmas +4 puan. Hız mı, hazine mi?',
    kaos:'Her tur yeni bir sürpriz. Düşük yerçekimi, turbo veya ters yön.',
    seri:'Düşmeden 2, 4 ve 6 engel geç. Her hedef hız ve +2 puan verir.'
  };
  const satir=el('div','yonler',null,pano);
  const ids=Object.keys(pm.MODLAR);
  function cevir(n){
    pm.sec.mod=ids[(ids.indexOf(pm.sec.mod)+n+ids.length)%ids.length];
    yaz('pm_mod',pm.sec.mod);goster();
  }
  const once=dugme('yon','‹',()=>cevir(-1),satir);
  once.setAttribute('aria-label','Önceki mod');
  const sec=el('select','secMod',null,satir);
  sec.setAttribute('aria-label','Yarış modu');
  for(const id of ids)el('option','',pm.MODLAR[id][1],sec).value=id;
  sec.onchange=()=>{pm.sec.mod=sec.value;cevir(0)};
  const sonra=dugme('yon','›',()=>cevir(1),satir);
  sonra.setAttribute('aria-label','Sonraki mod');
  const bilgi=el('p','notum',null,pano);
  bilgi.setAttribute('aria-live','polite');
  const harita=el('select','secHarita',null,pano);
  harita.setAttribute('aria-label','İlk harita');
  el('option','','İlk yarış · Sürpriz',harita).value='';
  for(const id of pm.parkurlar()){
    const i=Number(id.slice(1));
    el('option','','İlk yarış · '+(id[0]==='k'?KIYI[i]:P.HAR[i].ad),harita).value=id;
  }
  harita.value=pm.ilk||'';
  harita.onchange=()=>{pm.ilk=harita.value};
  const ayar=el('div','ayarlar',null,pano);
  el('b','','Tur',ayar);
  for(const n of [3,5,7,9,11]){
    const b=dugme('turSec',String(n),()=>{pm.sec.tur=n;yaz('pm_tur',String(n));goster()},ayar);
    b.dataset.tur=n;b.setAttribute('aria-label',n+' tur');
  }
  dugme('botSec',S.bot?'Botlar ✓':'Botlar ×',()=>PK.H.bot(!PK.ST.bot),ayar);
  function goster(){
    sec.value=pm.sec.mod;
    bilgi.textContent=notlar[sec.value];
    if(sec.value==='eleme'){
      const enCok=Math.max(1,S.kadro.length-1);
      bilgi.textContent='Sona kalan elenir. '+Math.min(pm.sec.tur,enCok)+' turda son ayakta kalan kazanır.';
    }
    for(const b of ayar.querySelectorAll('.turSec'))b.setAttribute('aria-pressed',String(+b.dataset.tur===pm.sec.tur));
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)satir.animate([{transform:'rotate(-2deg)'},{transform:'rotate(1deg)'},{transform:'rotate(-1deg)'}],{duration:310});
  }
  goster();
  dugme('yarisBasla','Yarışı başlat  ➜',()=>PK.H.basla('parkur'),pano);
  const alt=el('div','iskeleAlt',null,k);
  const bot=S.kadro.filter(b=>b.bot).length;
  el('span','',S.kadro.length-bot+' oyuncu'+(bot?' + '+bot+' bot':''),alt);
  if(!PK.Ag.oda)dugme('alt','Arkadaş çağır',()=>{if(G.parent!==G)G.parent.postMessage({type:'bv_oda'},'*');else G.location.href='index.html#arkadas'},alt);
  salon(alt);olay('menu',{kurucu:true});
}
function tablo(S, kat, son) {
  const Q = S.pm, L = S.kadro, eleme = Q.mod === 'eleme';
  /* eleme: ayakta kalan üstte, sonra en geç elenen */
  const yasam = i => { const k = Q.elenen.indexOf(i); return k < 0 ? 99 : k; };
  const sira = L.map((b, i) => i).sort((a, b) => (eleme ? yasam(b) - yasam(a) : 0) || L[b].puan - L[a].puan || a - b);
  kat.textContent = '';
  const k = el('section', 'pm-tablo' + (son ? ' pm-final' : ''), null, kat), w = L[sira[0]];
  el('p', 'pm-bilgi', pm.MODLAR[Q.mod][1] + ' · ' + (son ? 'Final' : 'Tur ' + (S.tur + 1) + ' / ' + S.top), k);
  el('h2', '', son ? (sira[0] === PK.ben() ? 'Kazandın!' : w.ad + ' kazandı!') : 'Puan durumu', k);
  const T = Q.mod === 'takim' ? Q.takimlar[Math.min(S.tur, S.top - 1)] : null;
  if (T && !son) el('p', 'pm-takim', Q.kazananTakim < 0 ? 'Takımlar berabere' : (Q.kazananTakim ? 'Mavi' : 'Kırmızı') + ' takım turu aldı', k);
  const l = el('div', 'pm-liste', null, k);
  sira.forEach((i, n) => {
    const b = L[i], e = el('div', 'pm-sira' + (i === PK.ben() ? ' ben' : ''), null, l);
    e.dataset.i = i; e.style.setProperty('--r', PK.RENK[b.renk]); e.style.setProperty('--i', n);
    if (T) e.classList.add('pm-takim' + T[i]);
    if (eleme && Q.elenen.includes(i)) e.classList.add('pm-elendi');
    el('em', '', n + 1, e); el('b', '', b.ad, e);
    if (!son && (Q.mod==='seri'||Q.mod==='savas')) el('small','',S.sonuc[i].bonus,e);
    if (Q.mod === 'elmas' && !son) el('small', '', '💎 ' + (Q.elmas[i] || 0), e);
    if (eleme && Q.elenen.includes(i)) el('small', '', 'Elendi', e);
    el('span', 'pm-arti', '+' + (S.sonuc && S.sonuc[i] ? S.sonuc[i].puan : 0), e); el('strong', 'pm-puan', b.puan, e);
  });
  if (son) {
    const a = el('div', 'pm-alt', null, k);
    if (PK.host()) { dugme('ana', 'Tekrar', () => PK.H.basla('parkur'), a); dugme('alt', 'Modlar', () => PK.H.menu(), a); }
    else el('p', '', 'Kurucu yeni maçı başlatabilir.', a);
    salon(a);
  }
  olay(son ? 'final' : 'tablo', { mod: Q.mod, no: S.tur + 1, toplam: S.top, sira });
}
function duyuru(S, kat) {
  const u = kat.querySelector('.kbas'); if (!u) return;
  u.querySelectorAll('.rkt').forEach(x => x.remove());
  if (u.querySelector('.pm-duyuru')) return;
  const Q = S.pm, ben = PK.ben(), ad = pm.parkurAd(S.tohum), ks = Q.mod === 'kaos' ? pm.KAOS[Q.kaos[S.tur]] : null;
  let ek = '';
  if (ks) ek = ks[0] + ': ' + ks[1];
  else if (Q.mod === 'takim') { const T = Q.takimlar[S.tur]; ek = (T[ben] ? 'Mavi' : 'Kırmızı') + ' takımdasın · ' + S.kadro.filter((b, i) => i !== ben && T[i] === T[ben]).map(b => b.ad).join(', '); }
  else if (Q.mod === 'eleme') ek = Q.elenen.includes(ben) ? 'Elendin, bu turu izliyorsun' : (S.kadro.length - Q.elenen.length) + ' yarışçı ayakta';
  else if (Q.mod === 'savas') ek = 'E ile at · Son anda C ile savuştur · En çok +4';
  else if (Q.mod === 'seri') ek = '2, 4 ve 6 temiz geçit +2 ve hız · En çok +6';
  else if (Q.mod === 'elmas') ek = 'Halkalardaki elmaslar 4 puan';
  el('p', 'pm-duyuru', pm.MODLAR[Q.mod][1] + ' · ' + ad + (ek ? ' · ' + ek : ''), u);
  olay('tur', { no: S.tur + 1, toplam: S.top, mod: Q.mod, parkurAd: ad, kaosAd: ks ? ks[0] : '' });
  /* ilk turdan sonra kartlar uzun beklemesin */
  if (PK.host() && S.tur > 0) { const no = S.no; setTimeout(() => { const s = PK.ST; if (s.faz === 'kural' && s.no === no) s.kadro.forEach((b, i) => PK.hazir(i)); }, 9000); }
}
const eskiFaz = UI.faz, eskiGuncel = UI.guncel;
UI.faz = (S, yeni) => {
  eskiFaz(S, yeni);
  if (S.mod !== 'pm') return;
  const kat = document.querySelector('#ui');
  if (S.faz === 'menu') menu(S, kat);
  else if (!S.pm) return;
  else if (S.faz === 'kural') duyuru(S, kat);
  else if (S.faz === 'tablo' || S.faz === 'kursu') { if (yeni || !kat.querySelector('.pm-tablo')) tablo(S, kat, S.faz === 'kursu'); }
};
UI.guncel = S => { if (S.mod === 'pm' && S.faz === 'menu') return; eskiGuncel(S); if (S.mod === 'pm' && S.faz === 'kural') { const kat = document.querySelector('#ui'); kat.querySelectorAll('.rkt').forEach(x => x.remove()); } };
/* ana.js sayfa ?oyun=parkur ile açılınca çağırır */
pm.ac = () => { PK.ST.mod = 'pm'; };
})(typeof window !== 'undefined' ? window : globalThis);
