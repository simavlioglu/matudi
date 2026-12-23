/* Babavance ana sayfa: dönen masa, oyun kutusu, oyun penceresi. index.html'deki ALL_GAMES, lsGet, lsSet, favs kullanılır. */
(function(){
  'use strict';
  const $ = id => document.getElementById(id);
  const LOK = ['#ffd43f','#6fd3c1','#ff9c6b','#bfe66e','#ffb3c4','#8ec9f5'];
  const ONLINE = window.BV_ONLINE || [];
  const byHref = new Map(ALL_GAMES.map(g => [g.href, g]));
  const ilk = ['okey3d.html','kadro.html','dilucu.html','halisaha.html','vampir.html','penalti3d.html','imposter-yeni.html','sumo3d.html'];
  const ONE = ['okey3d.html','dilucu.html','kadro.html','turbofutbol3d.html','halisaha.html','penalti3d.html','sumo3d.html','kutuacma.html','kodadi.html'];
  const SPOR = /^(diskfutbol|turbofutbol3d|penalti3d|bilardo|bowling3d|dart3d|golf3d|araba3d|drift3d|kosu3d|pinpon3d|okculuk3d|boks3d|halisaha|futbol|kafatopu|sumo3d|kadro)\.html$/;
  const KART = /^(blackjack3d|okey3d|tavla3d|batak3d|pisti3d|poker3d|yalanci3d|renkpatlama3d|casino-yeni|satranc3d)\.html$/;
  const BILGI = /^(milyoner|parolla|kelime5|sarkiemoji|quiz|kimdedi|fiyat|kelimeavi|kodadi|emoji|ciz|frekans|zamani|dilucu)\.html$/;
  const CIP = [
    ['hepsi','Hepsi', () => true],
    ['online','Online', g => ONLINE.includes(g.href)],
    ['grup','Arkadaşlarla', g => !/^1$|^1-2$|^2$/.test(String(g.players).trim())],
    ['parti','Parti', g => g.cat === 'parti' && !SPOR.test(g.href)],
    ['spor','Spor', g => SPOR.test(g.href)],
    ['kart','Kart ve masa', g => KART.test(g.href)],
    ['bilgi','Bilgi', g => g.cat === 'bilgi' || BILGI.test(g.href)],
    ['3d','3D', g => !!g.is3d],
    ['tek','Tek kişilik', g => String(g.players).trim().startsWith('1')],
    ['fav','Favorilerim', g => favs.includes(g.href)]
  ];
  const EKMAX = 12, EKMIN = 2;
  const KISA = { 'sumo3d.html':'Sumo', 'halisaha.html':'Halı Saha', 'kafatopu.html':'Kafa Topu', 'bombaci3d.html':'Bomba Ustası', 'kutuacma.html':'Paket Açma', 'secim-yeni.html':'Hangisi?', 'yalan3.html':'2 Doğru 1 Yalan', 'eniyimezat.html':'En İyi Mezat', 'turnuva.html':'Turnuva', 'korsiralama.html':'Kör Sıralama', 'redflag.html':'Red Flag', 'taklit.html':'Taklit', 'karaoke-yeni.html':'Karaoke', 'diskfutbol.html':'Disk Futbol', 'bilardo.html':'Bilardo', 'uydur.html':'Uydur', 'quiz.html':'Bilgi Yarışması', 'emoji.html':'Emoji', 'kule3d.html':'Denge Kulesi' };
  const ad = g => KISA[g.href] || g.title.replace(/^3D /, '');
  const renk = (i, n) => LOK[(i === n - 1 && i % 6 === 0 && i) ? 3 : i % 6];
  const renkOf = h => LOK[ALL_GAMES.findIndex(g => g.href === h) % 6] || LOK[0];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const titres = n => { if (navigator.vibrate) navigator.vibrate(n); };

  /* --- ses: tahta tıkırtısı --- */
  let AC = null;
  function tik(f, v, d){
    if (window.__bvMuted) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
      o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .6, t + d);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d);
    } catch (e) {}
  }

  /* --- durum --- */
  const temiz = l => [...new Set(Array.isArray(l) ? l : [])].filter(h => byHref.has(h)).slice(0, EKMAX);
  let masa = temiz(lsGet('bv_masa', null) || ilk.slice(0, 8)).filter(h => ANA.has(h));
  if (masa.length < EKMIN) masa = ilk.slice(0, 6);
  if (!lsGet('bv_masa_g1', 0)) {   // bir kerelik: karaoke ve denge kulesi çarktan insin, sumo ve imposter gelsin
    masa = masa.filter(h => h !== 'karaoke-yeni.html' && h !== 'kule3d.html');
    ['sumo3d.html', 'imposter-yeni.html'].forEach(h => { if (!masa.includes(h) && masa.length < EKMAX) masa.push(h); });
    lsSet('bv_masa', masa); lsSet('bv_masa_g1', 1);
  }
  const kk = lsGet('bv_kisiler', []);
  let kisiler = (Array.isArray(kk) ? kk : []).filter(x => typeof x === 'string').map(x => x.slice(0, 12)).slice(0, 11);
  let don = 0, donuyor = false, sonuc = null, tur = 0, bekleyen = false;
  const oda = () => (window.BVOda && window.BVOda.rol()) ? window.BVOda : null;
  const liste = () => { const o = oda(); const m = o && o.masa(); return m && m.length >= EKMIN ? temiz(m) : masa; };
  const benim = () => { const n = $('nickTxt').textContent.trim(); return n && n !== 'Oyuncu' ? n : ''; };

  function oturanlar(){           // [{ad, id, ben}] ben her zaman altta (180 derece)
    const o = oda();
    if (o) return o.uyeler().slice(0, 12);
    return [{ ad: benim() || 'Sen', id: 'ben', ben: true }, ...kisiler.map((a, i) => ({ ad: a, id: 'k' + i }))];
  }
  function koltuklar(){           // boş sandalyelerle birlikte açılar
    const k = oturanlar(), b = k.findIndex(x => x.ben);
    if (b > 0) k.unshift(k.splice(b, 1)[0]);
    const n = Math.max(6, k.length), yer = [];
    const sira = [0]; for (let i = 1; i <= n / 2; i++) { sira.push(i); if (n - i !== i) sira.push(n - i); }
    // karşılıklı otursunlar: önce tam karşı, sonra yanlar
    const once = [0, ...[...Array(n - 1).keys()].map(i => i + 1).sort((a, c) => Math.abs(a - n / 2) - Math.abs(c - n / 2))];
    for (let i = 0; i < n; i++) yer[once[i]] = k[i] || null;
    return yer.map((x, i) => ({ kisi: x, aci: (180 + i * 360 / n) % 360 }));
  }

  /* --- masa çizimi --- */
  function ciz(){
    const L = liste(), n = L.length, g = 360 / n, disk = $('disk'), M = $('masa');
    disk.style.background = 'conic-gradient(from ' + (-g / 2) + 'deg,' + L.map((_, i) => renk(i, n) + ' ' + i * g + 'deg ' + (i + 1) * g + 'deg').join(',') + ')';
    M.style.setProperty('--don', don + 'deg'); M.classList.toggle('cok', n > 6); M.classList.toggle('simge', n > 8);
    M.querySelectorAll('.dilim').forEach(x => x.remove());
    const oy = oda() ? oda().oylar() : {};
    L.forEach((h, i) => {
      const G = byHref.get(h), d = el('div', 'dilim'), b = el('button');
      d.style.setProperty('--a', i * g + 'deg'); d.dataset.i = i;
      b.type = 'button'; b.innerHTML = BVIkon(h, 40); b.append(el('span', '', ad(G)));
      if (oy[h]) b.append(el('i', 'oy', oy[h]));
      b.onclick = () => { if (!donuyor) oyunAc(h); };
      d.append(b); disk.append(d);
    });
    cizKoltuk(); cizTepsi(L, n);
    if (sonuc && L[sonuc.i] !== sonuc.href) sonucSil();
  }
  function cizKoltuk(){
    const M = $('masa'); M.querySelectorAll('.kol').forEach(x => x.remove());
    koltuklar().forEach(k => {
      const d = el('div', 'kol' + (k.kisi ? '' : ' bos')), b = el('button', '', null);
      d.style.setProperty('--a', k.aci + 'deg'); b.type = 'button';
      if (k.kisi) { b.textContent = k.kisi.ad.slice(0, 12); d.dataset.id = k.kisi.id; }
      else { b.append(el('span', '', '+')); b.setAttribute('aria-label', 'Boş sandalye, kişi ekle'); }
      b.onclick = () => koltukTik(k.kisi);
      d.append(b); M.append(d);
    });
  }
  function simge(h, l){
    const G = byHref.get(h), b = el('button'); b.type = 'button'; if (l) b.style.setProperty('--l', l);
    b.innerHTML = BVIkon(h, 40); b.setAttribute('aria-label', G.title); b.title = G.title; b.append(el('span', '', ad(G)));
    const oy = oda() && oda().oylar()[h]; if (oy) b.append(el('i', 'oy', oy));
    b.onclick = () => { if (!donuyor) oyunAc(h); }; return b;
  }
  function cizTepsi(L, n){
    const t = $('tepsi'), k = $('kenar'); t.innerHTML = ''; k.innerHTML = '';
    L.forEach((h, i) => t.append(simge(h, renk(i, n))));
    // kenarda bekleyenler: önce odayla oynananlar
    ANA_OYUN.filter(g => !L.includes(g.href)).sort((x, y) => (ONLINE.indexOf(x.href) + 1 || 99) - (ONLINE.indexOf(y.href) + 1 || 99)).slice(0, 14).forEach(g => k.append(simge(g.href)));
    const hep = el('button', 'hepsi', '+' + (ANA_OYUN.length - L.filter(h => ANA.has(h)).length - k.childElementCount) + ' oyun'); hep.type = 'button'; hep.setAttribute('aria-label', 'Bütün oyunları göster');
    hep.onclick = () => $('kutuBas').scrollIntoView({ behavior: 'smooth' }); k.append(hep);
    $('btnEkle').hidden = !!(oda() && oda().rol() !== 'host');
  }
  function koltukTik(k){
    if (donuyor) return;
    const o = oda();
    if (o) { if (!k) o.davet(); else $('squadModal').classList.add('open'); return; }
    if (k && k.ben) { $('btnNick').click(); return; }
    if (k) { kisiler.splice(+k.id.slice(1), 1); lsSet('bv_kisiler', kisiler); sonucSil(); ciz(); titres(8); return; }
    $('kisiModal').classList.add('open'); $('kisiInp').value = ''; setTimeout(() => $('kisiInp').focus(), 60);
  }
  $('kisiForm').onsubmit = e => {
    e.preventDefault(); const v = $('kisiInp').value.trim().slice(0, 12); if (!v) return;
    kisiler = [...kisiler, v].slice(0, 11); lsSet('bv_kisiler', kisiler); $('kisiInp').value = '';
    if (kisiler.length >= 11) $('kisiModal').classList.remove('open');
    sonucSil(); ciz(); tik(520, .12, .1);
  };

  /* --- döndürme --- */
  function sonucSil(){ sonuc = null; $('masa').classList.remove('bitti'); document.querySelectorAll('.dilim.sec,.kol.kazan').forEach(x => x.classList.remove('sec', 'kazan')); }
  function cekilis(){             // sonucu belirler; odada bunu sadece oda kuran yapar
    const L = liste(), dolu = koltuklar().filter(k => k.kisi), k = dolu[Math.floor(Math.random() * dolu.length)];
    return { i: Math.floor(Math.random() * L.length), id: k.kisi.id, tur: 4 + Math.floor(Math.random() * 3) };
  }
  function cevir(r){
    const L = liste(), n = L.length, yer = koltuklar(), k = yer.find(x => x.kisi && x.kisi.id === r.id);
    if (!k || !L[r.i]) return;
    const no = ++tur; $('oyunModal').classList.remove('open'); $('oyBolum').classList.remove('open');
    sonucSil(); donuyor = true; const M = $('masa'); M.classList.add('doner'); titres(15);
    const g = 360 / n, bas = don % 360, hedef = ((-r.i * g) % 360 + 360) % 360;   // seçilen dilim hep üstteki okun altında durur
    const yol = ((hedef - bas) % 360 + 360) % 360 + 360 * r.tur, t0 = performance.now(), sure = 4200;
    const isik = [...M.querySelectorAll('.kol:not(.bos)')]; let son = Math.floor(bas / g);
    const az = matchMedia('(prefers-reduced-motion:reduce)').matches;
    (function kare(t){
      if (no !== tur) return;
      const p = az ? 1 : Math.min(1, (t - t0) / sure), e = 1 - Math.pow(1 - p, 3.4);
      don = bas + yol * e; M.style.setProperty('--don', don + 'deg');
      const s = Math.floor(don / g);
      if (s !== son) { son = s; const ok = M.querySelector('.carkok'); if (ok.animate) ok.animate([{ rotate: '-18deg' }, { rotate: '0deg' }], { duration: 130 }); tik(300 + 260 * (1 - p), .09, .05); if (isik.length > 1) isik.forEach((x, i) => x.classList.toggle('isik', i === s % isik.length)); }
      if (p < 1) return requestAnimationFrame(kare);
      don %= 360; M.style.setProperty('--don', don + 'deg'); donuyor = false; M.classList.remove('doner'); isik.forEach(x => x.classList.remove('isik'));
      sonuc = { i: r.i, href: L[r.i], id: r.id, ad: k.kisi.ad, ben: !!k.kisi.ben };
      M.style.setProperty('--sec', r.i * g + 'deg'); M.style.setProperty('--yar', g / 2 + 'deg'); M.classList.add('bitti');
      M.querySelector('.dilim[data-i="' + r.i + '"]').classList.add('sec');
      [...M.querySelectorAll('.kol')].forEach(x => x.classList.toggle('kazan', x.dataset.id === String(r.id)));
      titres([20, 40, 30]); [523, 659, 784].forEach((f, i) => setTimeout(() => tik(f, .14, .3), i * 90));
      if (bekleyen) { bekleyen = false; const kalan = sonuc; cizKoltuk(); sonuc = kalan; }
      setTimeout(() => { if (no === tur && sonuc) oyunAc(sonuc.href, sonuc); }, az ? 200 : 900);
    })(t0);
  }
  $('dondur').onclick = () => {
    if (donuyor) return; const o = oda();
    if (o && o.rol() !== 'host') { o.donIste(); return; }
    const r = cekilis(); if (o) o.donYolla(r); cevir(r);
  };

  /* --- oyun penceresi --- */
  let odakEski = null;
  function oyunAc(h, s){
    const G = byHref.get(h); if (!G) return;
    const o = oda(), host = o && o.rol() === 'host', benAcar = !s || s.ben || host || !o, K = $('oyunIc');
    $('oyunBas').textContent = s ? (s.ben ? 'Sıra sende, sen aç' : s.ad + ' açacak') : 'Oyun';
    K.innerHTML = '';
    const k = el('div', 'osay'); k.style.setProperty('--l', renkOf(h)); k.innerHTML = BVIkon(h, 92);
    k.append(el('b', '', G.title), el('span', '', G.sub), el('span', '', G.players + ' kişi' + (ONLINE.includes(h) ? ', odayla online' : '')));
    const y = el('div', 'osec'), dg = (t, c, f) => { const b = el('button', 'b ' + c, t); b.type = 'button'; b.onclick = f; y.append(b); return b; };
    const kapat = () => { $('oyunModal').classList.remove('open'); if (odakEski && odakEski.isConnected) odakEski.focus({ preventScroll: true }); };
    if (!o) dg('Oyunu aç', 'pri', () => { kapat(); baslat(h); });
    else if (host) dg('Herkese aç', 'pri', () => { kapat(); o.baslat(h); });
    else if (s && s.ben) dg('Herkese aç', 'pri', () => { kapat(); o.acIste(h); });
    else { const oyum = o.oyum() === h; dg(oyum ? 'Oyumu geri al' : 'Oy ver', 'pri', () => { kapat(); o.oyVer(oyum ? '' : h); }); }
    if (host && !s) { const oyum = o.oyum() === h; dg(oyum ? 'Oyumu geri al' : 'Oy ver', '', () => { kapat(); o.oyVer(oyum ? '' : h); }); }
    if (s && benAcar) dg('Tekrar döndür', '', () => { kapat(); $('dondur').click(); });
    if (!s && (!o || host)) dg(liste().includes(h) ? 'Masadan kaldır' : 'Masaya koy', '', () => { masaDegis(h); kapat(); });
    if (!s) dg(favs.includes(h) ? 'Favoriden çıkar' : 'Favoriye ekle', '', () => { favDegis(h); kapat(); });
    K.append(k, y); odakEski = document.activeElement; $('oyunModal').classList.add('open'); y.querySelector('button').focus({ preventScroll: true });
  }
  function baslat(h){ lsSet('bv_play_count', Number(lsGet('bv_play_count', 0)) + 1); window.openInSite(h, byHref.get(h).title); $('gsLoader').classList.add('show'); }
  function favDegis(h){ favs = favs.includes(h) ? favs.filter(x => x !== h) : [...favs, h]; lsSet('bv_favs', favs); kutu(); }
  function uyar(t){ const c = $('coinToast'); c.textContent = t; c.classList.add('show'); clearTimeout(uyar.z); uyar.z = setTimeout(() => c.classList.remove('show'), 2200); }
  function masaDegis(h){
    if (donuyor) return;
    let L = [...liste()];
    if (L.includes(h)) { if (L.length <= EKMIN) return uyar('Masada en az 2 oyun kalmalı'); L = L.filter(x => x !== h); }
    else { if (L.length >= EKMAX) return uyar('Masa dolu, en fazla 12 oyun sığar'); L.push(h); }
    masa = L; lsSet('bv_masa', L); titres(8); tik(420, .1, .08); sonucSil(); don = 0;
    const o = oda(); if (o) o.masaYolla();
    ciz(); kutu();
  }

  /* --- masaya oyun ekleme --- */
  function ekle(){
    const q = norm($('ekleAra').value.trim()), L = liste(), K = $('ekleListe'); K.innerHTML = '';
    $('ekleSay').textContent = L.length + ' / ' + EKMAX;
    ANA_OYUN.filter(g => !q || norm(g.title + ' ' + g.sub).includes(q)).sort((a, b) => ONLINE.includes(b.href) - ONLINE.includes(a.href)).forEach(g => {
      const b = el('button'); b.type = 'button'; b.innerHTML = BVIkon(g.href, 40); b.append(el('span', '', ad(g)));
      b.setAttribute('aria-pressed', L.includes(g.href)); b.dataset.h = g.href; b.onclick = () => { const y = K.scrollTop; masaDegis(g.href); ekle(); K.scrollTop = y; const e = K.querySelector('[data-h="' + g.href + '"]'); if (e) e.focus({ preventScroll: true }); };
      K.append(b);
    });
  }
  $('btnEkle').onclick = () => { $('ekleAra').value = ''; ekle(); $('ekleModal').classList.add('open'); };
  $('ekleAra').oninput = ekle;

  /* --- oyun kutusu --- */
  let sec = 'hepsi', ara = '';
  const ARTI = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" aria-hidden="true"><path d="M8 2.500v11M2.500 8h11"/></svg>', TIK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.500l3.300 3.300L13 5"/></svg>';
  function kart(g, i, buyuk){
    const a = el('a'), m = liste().includes(g.href); a.href = g.href; a.dataset.gameTitle = g.title; a.style.setProperty('--l', LOK[i % 6]);
    a.innerHTML = BVIkon(g.href, buyuk ? 60 : 54);
    const d = el('div'); d.append(el('b', '', buyuk ? g.title : ad(g)), el('small', '', g.sub));
    if (ONLINE.includes(g.href)) d.append(el('span', 'on', 'Arkadaşlarla'));
    const p = el('button', 'art' + (m ? ' var' : '')); p.type = 'button'; p.innerHTML = m ? TIK : ARTI; p.setAttribute('aria-label', g.title + (m ? ' masada, kaldır' : ' oyununu masaya koy'));
    p.onclick = e => { e.preventDefault(); e.stopPropagation(); if (oda() && oda().rol() !== 'host') return uyar('Masayı oda kuran hazırlar'); const kok = a.parentElement; masaDegis(g.href); const yeni = kok && kok.querySelector('a[href="' + g.href + '"] .art'); if (yeni) yeni.focus({ preventScroll: true }); };
    a.append(d, p);
    a.addEventListener('click', e => { titres(8); if (oda()) { e.preventDefault(); e.stopPropagation(); oyunAc(g.href); } else lsSet('bv_play_count', Number(lsGet('bv_play_count', 0)) + 1); });
    return a;
  }
  function kutu(){
    const q = norm(ara.trim()), f = CIP.find(c => c[0] === sec), L = (q ? ALL_GAMES : ANA_OYUN).filter(g => q ? norm(g.title + ' ' + g.sub).includes(q) : f[2](g));
    const K = $('kutu'), O = $('one'); K.innerHTML = ''; O.innerHTML = '';
    ONE.map(h => byHref.get(h)).filter(Boolean).slice(0, 6).forEach((g, i) => O.append(kart(g, i, true)));
    // komşu kutular aynı renk olmasın diye sıra kaydırılır
    L.forEach((g, i) => K.append(kart(g, i + Math.floor(i / 6) * 2)));
    $('yok').style.display = L.length ? 'none' : 'block';
    $('yok').textContent = sec === 'fav' && !q ? 'Favori oyunun yok. Bir oyunu masadan aç, "Favoriye ekle"ye bas.' : 'Bu isimde oyun yok. Başka bir şey ara.';
    document.querySelectorAll('#cip button').forEach(b => b.setAttribute('aria-pressed', String(!q && b.dataset.f === sec)));
  }
  CIP.forEach(([f, t]) => { const b = el('button', '', t); b.type = 'button'; b.dataset.f = f; b.onclick = () => { sec = f; ara = ''; $('searchInp').value = ''; kutu(); }; $('cip').append(b); });
  $('searchInp').oninput = e => { ara = e.target.value; kutu(); };
  window.render = kutu;
  ALL_GAMES.filter(g => !ANA.has(g.href)).forEach(g => { const a = el('a', '', ad(g)); a.href = g.href; a.dataset.gameTitle = g.title; $('digerKutu').append(a); });

  /* --- oylama ekranı --- */
  let oyAra = '';
  function oylama(){
    const o = oda(), B = $('oyBolum'), oylar = o ? o.oylar() : {}, top = Object.values(oylar).reduce((a, b) => a + b, 0);
    document.querySelectorAll('[data-oy]').forEach(b => { b.textContent = top ? 'Oy ver (' + top + ')' : 'Oy ver'; });
    const S = $('oySerit'); S.hidden = !top; S.innerHTML = '';
    if (top) { const kimler = o.oyVerenler(); Object.entries(oylar).sort((a, b) => b[1] - a[1]).slice(0, 3).forEach(([h, n]) => {
      const b = el('button'); b.type = 'button'; b.innerHTML = BVIkon(h, 34); const t = el('b', '', ad(byHref.get(h))); t.append(el('small', '', (kimler[h] || []).join(', '))); b.append(t, el('em', '', n));
      b.onclick = () => oyunAc(h); S.append(b);
    }); }
    if (!B.classList.contains('open')) return;
    $('oyOdasiz').hidden = !!o; $('oyIc').hidden = !o; $('oyAlt').hidden = !o; if (!o) return;
    const benim = o.oyum(), kim = o.oyVerenler(), L = liste(), q = norm(oyAra.trim()), K = $('oyListe'), yer = K.scrollTop;
    const sira = ANA_OYUN.filter(g => !q || norm(g.title + ' ' + g.sub).includes(q)).map(g => g.href)
      .sort((a, b) => (L.includes(b) - L.includes(a)) || ((ONLINE.indexOf(a) + 1 || 99) - (ONLINE.indexOf(b) + 1 || 99)));
    const odak = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.h : '';
    K.innerHTML = '';
    sira.forEach((h, i) => {
      const G = byHref.get(h), b = el('button', 'oykart' + (benim === h ? ' benim' : '') + (oylar[h] ? ' var' : '')); b.type = 'button'; b.dataset.h = h;
      b.style.setProperty('--l', LOK[(i + Math.floor(i / 6) * 2) % 6]); b.setAttribute('aria-pressed', String(benim === h));
      b.innerHTML = BVIkon(h, 52); b.append(el('b', '', ad(G)));
      const v = el('span', 'veren'); if (oylar[h]) v.title = (kim[h] || []).join(', '); (kim[h] || []).slice(0, 4).forEach(n => { const e = el('i', '', n.slice(0, 1).toLocaleUpperCase('tr')); e.title = n; v.append(e); });
      if ((kim[h] || []).length > 4) v.append(el('i', '', '+' + (kim[h].length - 4)));
      b.append(v); b.onclick = () => { titres(10); tik(560, .1, .09); o.oyVer(benim === h ? '' : h); }; K.append(b);
    });
    K.scrollTop = yer; if (odak) { const e = K.querySelector('[data-h="' + odak + '"]'); if (e) e.focus({ preventScroll: true }); }
    const enc = Object.entries(oylar).sort((a, b) => b[1] - a[1]), uye = o.uyeler().length, onde = enc.filter(e => e[1] === (enc[0] || [])[1]);
    $('oyDurum').textContent = !enc.length ? 'Henüz oy yok. Bir oyuna dokun.' : (onde.length > 1 ? onde.length + ' oyun berabere, ' + enc[0][1] + ' oy' : 'Önde: ' + ad(byHref.get(enc[0][0])) + ', ' + enc[0][1] + ' oy') + '. ' + top + ' / ' + uye + ' kişi oy verdi.';
    $('oyBitir').hidden = o.rol() !== 'host'; $('oyBitir').disabled = !enc.length; $('oyBitir').textContent = onde.length > 1 ? 'Kura çek ve aç' : 'Kazananı aç';
  }
  document.querySelectorAll('[data-oy]').forEach(b => b.onclick = () => { $('oyBolum').classList.add('open'); oyAra = $('oyAra').value = ''; oylama(); });
  $('oyKapat').onclick = () => $('oyBolum').classList.remove('open');
  $('oyAra').oninput = e => { oyAra = e.target.value; oylama(); };
  $('oyBitir').onclick = () => { $('oyBolum').classList.remove('open'); if (oda()) oda().oyBitir(); };

  /* --- oda düğmeleri --- */
  const odaAc = () => { $('squadModal').classList.add('open'); if (!oda()) $('btnSqHost').click(); };
  document.querySelectorAll('[data-oda-kur]').forEach(b => b.onclick = odaAc);
  document.querySelectorAll('[data-oda-kod]').forEach(b => b.onclick = () => { const o = oda(); if (o) { o.davet(); return; } $('squadModal').classList.add('open'); setTimeout(() => $('sqCodeInp').focus(), 60); });
  $('odaForm').onsubmit = e => { e.preventDefault(); $('sqCodeInp').value = $('odaKod').value; $('squadModal').classList.add('open'); if ($('odaKod').value.trim()) $('btnSqJoin').click(); };
  function odaYaz(){
    const o = oda();
    document.querySelectorAll('[data-oda-kur]').forEach(b => b.textContent = o ? 'Oda ' + o.kod() + ', ' + o.uyeler().length + ' kişi' : 'Oda Kur');
    document.querySelectorAll('[data-oda-kod]').forEach(b => b.textContent = o ? 'Davet et' : 'Kodla Katıl');
    $('odaForm').hidden = !!o;
    $('masaAlt').textContent = o ? (o.rol() === 'host' ? 'Oyuna dokunup oy verin ya da masayı döndürün.' : 'Oyuna dokunup oy ver ya da masayı döndür.') : 'Ok hangi oyunu gösterirse, seçilen kişi açar.';
  }
  window.BVMasa = {
    yenile(){ if (donuyor) bekleyen = true; else ciz(); odaYaz(); oylama(); }, cevir, cekilis, liste: Object.assign(() => liste(), { kendi: () => [...masa] }), uyar,
    sonuc: () => sonuc, mesgul: () => donuyor
  };

  document.querySelectorAll('[data-kapat]').forEach(b => b.onclick = () => b.closest('.modal-bg').classList.remove('open'));
  ['oyunModal','ekleModal','kisiModal'].forEach(i => $(i).addEventListener('click', e => { if (e.target.id === i) e.target.classList.remove('open'); }));
  window.addEventListener('keydown', e => { if (e.key === 'Escape') { const m = [...document.querySelectorAll('.modal-bg.open')].pop() || $('oyBolum'); m.classList.remove('open'); } });
  new MutationObserver(() => { if (!donuyor && !oda()) cizKoltuk(); }).observe($('nickTxt'), { childList: true, characterData: true, subtree: true });
  ciz(); kutu(); odaYaz();
})();
