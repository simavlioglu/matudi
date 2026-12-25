/* Ortak müzik çekmecesi (YouTube + Spotify). window.BVMuzik
   Host otoriter: liste, sıradaki şarkı, saat ve oylar hostta; diğerleri istek yollar, durumu uygular.
   Bağlama: BVMuzik.baglan({benId, ben, host, kisi, yolla, olay, uyeler?, hostId?}), .mesaj(kimden,m), .uyeDegisti() */
(function () {
'use strict';
if (window.BVMuzik) return;

const EN_COK = 30, KISI_BASI = 10, FARK = 1.5;
const HATA_YASAK = [2, 5, 100, 101, 150];
let o = { benId: 'ben', ben: () => 'Ben', host: () => true, kisi: () => 1, yolla: () => {}, olay: () => {} };

/* ---------- ortak durum ---------- */
let S = { sira: [], su: null, i: 0, durdu: false, atla: [], bg: [] };
let k0 = 0, t0 = 0, sayac = 1;
const simdi = () => performance.now() / 1000;
const konum = () => S.durdu ? k0 : k0 + (simdi() - t0);
const saatKur = k => { k0 = Math.max(0, +k || 0); t0 = simdi(); };
const anahtar = () => S.su ? S.su.n + ':' + S.i : '';
let sonAnahtar = '', sonBg = [];

/* ---------- link çözme (yalnız bilinen adresler ve id biçimleri) ---------- */
function coz(s) {
  s = String(s || '').trim().slice(0, 300);
  let m = s.match(/^spotify:(track|album|playlist|artist|episode|show):([A-Za-z0-9]{10,40})$/);
  if (m) return { k: 's', tur: m[1], v: m[2] };
  if (/^(www\.|m\.|music\.|open\.)?(youtube\.com|youtu\.be|spotify\.com)\//i.test(s)) s = 'https://' + s;
  let u; try { u = new URL(s); } catch (e) { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const h = u.hostname.toLowerCase().replace(/^(www|m)\./, '');
  if (h === 'open.spotify.com') {
    m = u.pathname.match(/^\/(?:intl-[a-z-]+\/)?(?:embed\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]{10,40})\/?$/);
    return m ? { k: 's', tur: m[1], v: m[2] } : null;
  }
  let v = null;
  if (h === 'youtu.be') v = u.pathname.slice(1).split('/')[0];
  else if (h === 'youtube.com' || h === 'music.youtube.com' || h === 'youtube-nocookie.com') {
    if (u.pathname === '/watch') v = u.searchParams.get('v');
    else if ((m = u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/))) v = m[1];
    else if (u.pathname !== '/playlist') return null;
  } else return null;
  if (v && !/^[A-Za-z0-9_-]{11}$/.test(v)) v = null;
  let l = u.searchParams.get('list');
  if (l && (!/^[A-Za-z0-9_-]{10,64}$/.test(l) || (v && /^RD/.test(l)))) l = null;   // "mix" listeleri: tek video
  if (l) return { k: 'y', l: l, bas: Math.max(0, Math.min(199, (parseInt(u.searchParams.get('index'), 10) || 1) - 1)) };
  return v ? { k: 'y', v: v } : null;
}
const adres = it => it.k === 's' ? 'https://open.spotify.com/' + it.tur + '/' + it.v
  : it.l ? 'https://www.youtube.com/playlist?list=' + it.l : 'https://www.youtube.com/watch?v=' + it.v;
const turAdi = it => it.k === 's'
  ? 'Spotify ' + ({ track: 'şarkısı', album: 'albümü', playlist: 'listesi', artist: 'sanatçısı', episode: 'bölümü', show: 'yayını' }[it.tur] || '')
  : it.l ? 'YouTube listesi' : 'YouTube videosu';
const kisalt = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').slice(0, n);
/* ağdan gelen öğeyi yeniden doğrula */
function temizOge(x) {
  if (!x || typeof x !== 'object') return null;
  const c = coz(x.k === 's' ? 'spotify:' + x.tur + ':' + x.v : x.l ? 'https://youtube.com/playlist?list=' + x.l : 'https://youtu.be/' + x.v);
  if (!c || c.k !== x.k) return null;
  if (c.l) c.bas = Math.max(0, Math.min(199, x.bas | 0));
  return Object.assign(c, { n: x.n | 0, ad: kisalt(x.ad, 90), kim: kisalt(x.kim, 64), kimAd: kisalt(x.kimAd, 24) });
}
const idDizi = a => Array.isArray(a) ? a.slice(0, 32).map(x => kisalt(x, 64)) : [];

/* ---------- ağ ---------- */
const yolla = m => { m.mz = 1; try { o.yolla(m); } catch (e) { console.error(e); } };
const hostMu = () => !!o.host();
let yayinZ = 0;
function yayinla() {
  if (!hostMu() || yayinZ) return;
  yayinZ = setTimeout(() => { yayinZ = 0; if (hostMu()) yolla({ t: 'd', su: S.su, sira: S.sira, i: S.i, durdu: S.durdu, k: +konum().toFixed(2), atla: S.atla, bg: S.bg }); }, 120);
}
function degisti() { olaylar(); uygula(); ciz(); yayinla(); }

function olaylar() {
  const a = anahtar();
  if (a !== sonAnahtar) { sonAnahtar = a; sonBg = []; olay('ekleyen', { id: S.su ? S.su.kim : null }); }
  S.bg.forEach(id => { if (sonBg.indexOf(id) < 0) olay('begenmedi', { id: id }); });
  sonBg = S.bg.slice();
}
function olay(ad, veri) { try { o.olay(ad, veri); } catch (e) { console.error(e); } }

/* ---------- host kararları ---------- */
function ekle(kim, kimAd, link) {
  const c = coz(link);
  if (!c) return 'Bu linki tanıyamadım. YouTube ya da Spotify linki yapıştır.';
  if (S.sira.length >= EN_COK) return 'Liste dolu, biraz çalsın sonra ekle.';
  if (S.sira.filter(x => x.kim === kim).length >= KISI_BASI) return 'Sırada zaten ' + KISI_BASI + ' şarkın var.';
  const it = Object.assign(c, { n: sayac++, ad: '', kim: kim, kimAd: kisalt(kimAd, 24) || 'Biri' });
  S.sira.push(it);
  adGetir(it);
  if (!S.su) ileri(); else degisti();
  return '';
}
function ileri() {
  S.su = S.sira.shift() || null; S.i = S.su && S.su.bas || 0; S.durdu = !!S.su && sandalye;
  S.atla = []; S.bg = []; saatKur(0); degisti();
}
/* çalan şarkıyı geç: YouTube listesindeyse listenin sıradakine, yoksa ortak listenin sıradakine */
function gec() {
  if (!S.su) return ileri();
  if (S.su.k === 'y' && S.su.l && yt.hazir && yt.n === S.su.n) {
    const l = yt.p.getPlaylist() || [];
    if (S.i < l.length - 1) { S.i++; S.atla = []; S.bg = []; saatKur(0); return degisti(); }
  }
  ileri();
}
const gerekli = () => Math.floor(Math.max(1, o.kisi() | 0) / 2) + 1;
function oyKontrol() {
  if (o.uyeler) { const u = o.uyeler().map(String); S.atla = S.atla.filter(x => u.indexOf(x) >= 0); }
  if (S.su && S.atla.length >= gerekli()) { bilgi('Oylama geçti, sıradaki geliyor.'); gec(); return true; }
  return false;
}
function oy(kim, tur, n) {
  if (!S.su || n !== anahtar()) return;
  const d = S[tur], j = d.indexOf(kim);
  if (j < 0) d.push(kim); else d.splice(j, 1);
  if (tur === 'atla' && oyKontrol()) return;
  degisti();
}
let sandalye = false;   // müzikli sandalye duraklatması
function durakla(v) {
  if (!hostMu() || S.durdu === v) return;
  if (v) { k0 = konum(); S.durdu = true; } else { S.durdu = false; t0 = simdi(); }
  degisti();
}

/* ---------- şarkı adı ---------- */
function adGetir(it) {
  const u = (it.k === 's' ? 'https://open.spotify.com/oembed?url=' : 'https://www.youtube.com/oembed?format=json&url=') + encodeURIComponent(adres(it));
  fetch(u).then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => {
    const ad = kisalt(j && j.title, 90); if (!ad) return;
    const h = S.su && S.su.n === it.n ? S.su : S.sira.find(x => x.n === it.n);
    if (h) { h.ad = ad; ciz(); yayinla(); }
  }).catch(() => {});
}
function gorunenAd() {
  if (!S.su) return '';
  if (S.su.k === 'y' && yt.hazir && yt.n === S.su.n) {
    const d = yt.p.getVideoData && yt.p.getVideoData();
    if (d && d.title && (!S.su.l || yt.p.getPlaylistIndex() === S.i)) return kisalt(d.title, 90);
  }
  return S.su.ad || turAdi(S.su);
}

/* ---------- oynatıcılar ---------- */
const yt = { p: null, hazir: false, n: 0, i: 0, yuklendi: 0, caldi: false, atlandi: 0 };
const sp = { api: null, c: null, kuruluyor: false, n: 0, hazir: false, duruk: true, poz: 0, sure: 0, enCok: 0, yuklendi: 0, sarildi: 0, biten: 0 };
let sustur = oku('bv_muzik_sustur') === '1', ses = Math.max(0, Math.min(100, parseInt(oku('bv_muzik_ses') || '60', 10) || 0));
function oku(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function yaz(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

const yukleniyor = {};
function apiYukle(ad, src, geri) {
  if (yukleniyor[ad]) return; yukleniyor[ad] = 1;
  const onceki = window[ad];
  window[ad] = a => { if (typeof onceki === 'function') onceki(a); geri(a); };
  const s = document.createElement('script'); s.src = src; s.async = true;
  s.onerror = () => { yukleniyor[ad] = 0; window[ad] = onceki; s.remove(); bilgi('Oynatıcı yüklenemedi. İnternet bağlantını kontrol et, birazdan yine denerim.', 8); setTimeout(uygula, 8000); };
  document.head.appendChild(s);
}
function ytKur() {
  if (yt.p) return;
  if (!(window.YT && window.YT.Player)) return apiYukle('onYouTubeIframeAPIReady', 'https://www.youtube.com/iframe_api', () => uygula());
  const d = document.createElement('div'); el.yt.appendChild(d);
  yt.p = new window.YT.Player(d, {
    width: '100%', height: '100%',
    playerVars: { playsinline: 1, rel: 0, origin: location.origin },
    events: {
      onReady: () => { yt.hazir = true; sesUygula(); uygula(); },
      onStateChange: e => ytDurum(e.data),
      onError: e => ytHata(e.data)
    }
  });
}
function ytDurum(d) {
  const it = S.su; if (!it || it.k !== 'y' || yt.n !== it.n) return;
  if (d === 1) { yt.caldi = true; el.bas.hidden = true; if (S.durdu) yt.p.pauseVideo(); ciz(); }
  if (d === 0 && hostMu() && yt.caldi) {
    if (it.l && yt.p.getPlaylistIndex() < (yt.p.getPlaylist() || []).length - 1) return;   // liste kendisi ilerler
    yt.caldi = false; ileri();
  }
}
function ytHata(kod) {
  const it = S.su; if (!it || it.k !== 'y' || yt.n !== it.n) return;
  if (!navigator.onLine) return bilgi('İnternet yok gibi. Bağlantı gelince devam ederim.', 8);
  if (HATA_YASAK.indexOf(kod) < 0) return bilgi('YouTube oynatıcısı hata verdi (' + (kod | 0) + '). İstersen Atla’ya bas.', 8);
  const yazi = kod === 101 || kod === 150 ? 'Bu videonun sahibi uygulama içinde çalınmasına izin vermiyor.' : 'Bu video açılamadı.';
  if (!hostMu()) return bilgi(yazi, 6);
  bilgi(yazi + ' Sıradakine geçiyorum.', 6); gecSonra();
}
let gecZ = 0;
function gecSonra() { const a = anahtar(); clearTimeout(gecZ); gecZ = setTimeout(() => { if (hostMu() && anahtar() === a) gec(); }, 2500); }

function spKur() {
  if (sp.c || sp.kuruluyor) return;
  if (!sp.api) return apiYukle('onSpotifyIframeApiReady', 'https://open.spotify.com/embed/iframe-api/v1', a => { sp.api = a; uygula(); });
  const it = S.su; if (!it || it.k !== 's') return;
  sp.kuruluyor = true; spSifirla(it.n);
  const d = document.createElement('div'); el.sp.appendChild(d);
  sp.api.createController(d, { uri: 'spotify:' + it.tur + ':' + it.v, width: '100%', height: 152 }, c => {
    sp.c = c; sp.kuruluyor = false;
    c.addListener('ready', () => { sp.hazir = true; sp.yuklendi = simdi(); if (S.su && S.su.n === sp.n && !S.durdu && !sustur) c.play(); uygula(); });
    c.addListener('playback_update', e => spDurum(e && e.data || {}));
  });
}
function spSifirla(n) { Object.assign(sp, { n: n, poz: 0, sure: 0, enCok: 0, duruk: true, yuklendi: simdi(), biten: 0 }); }
function spDurum(x) {
  if (!S.su || S.su.k !== 's' || sp.n !== S.su.n || simdi() - sp.yuklendi < 1) return;
  sp.hazir = true; sp.duruk = !!x.isPaused; sp.poz = (x.position || 0) / 1000; sp.sure = (x.duration || 0) / 1000;
  if (!sp.duruk) { el.bas.hidden = true; if (S.durdu || sustur) sp.c.pause(); }
  if (sp.sure && sp.poz >= sp.sure - 1.5) sp.enCok = 1;
  if (!sp.duruk && sp.poz < sp.sure - 3) { sp.enCok = 0; sp.biten = 0; }   // albümde yeni parça başladı
  else if (sp.enCok && sp.duruk && !sp.biten) sp.biten = simdi();
  else if (sp.enCok && sp.sure && sp.poz >= sp.sure - .3 && !sp.biten) sp.biten = simdi();
}
function durdurYt() { if (yt.hazir && yt.n) { yt.p.stopVideo(); } yt.n = 0; }
function durdurSp() { if (sp.c && sp.n) sp.c.pause(); sp.n = 0; }

/* ortak durumu yerel oynatıcıya uygula */
function uygula() {
  if (!el.kok) return;
  const it = S.su;
  el.yt.hidden = !it || it.k !== 'y'; el.sp.hidden = !it || it.k !== 's';
  if (!it) { durdurYt(); durdurSp(); el.bas.hidden = true; return; }
  if (it.k === 'y') {
    durdurSp(); ytKur(); if (!yt.hazir) return;
    if (yt.n !== it.n) {
      yt.n = it.n; yt.i = S.i; yt.yuklendi = simdi(); yt.caldi = false;
      const b = konum();
      if (it.l) yt.p[S.durdu ? 'cuePlaylist' : 'loadPlaylist']({ list: it.l, listType: 'playlist', index: S.i, startSeconds: b });
      else yt.p[S.durdu ? 'cueVideoById' : 'loadVideoById']({ videoId: it.v, startSeconds: b });
      sesUygula();
    } else if (it.l && yt.i !== S.i) {
      yt.i = S.i; yt.yuklendi = simdi(); yt.caldi = false;
      if (yt.p.getPlaylistIndex() !== S.i) yt.p.playVideoAt(S.i);
    }
    const d = yt.p.getPlayerState();
    if (S.durdu) { if (d === 1 || d === 3) yt.p.pauseVideo(); }
    else if (d === 2 || (d === 5 && simdi() - yt.yuklendi > .5)) yt.p.playVideo();
  } else {
    durdurYt(); spKur(); if (!sp.c) return;
    if (sp.n !== it.n) {
      spSifirla(it.n); sp.c.loadUri('spotify:' + it.tur + ':' + it.v);
      if (!S.durdu && !sustur) sp.c.play();
    } else if (S.durdu || sustur) { if (!sp.duruk) { sp.c.pause(); sp.duruk = true; } }
    else if (sp.duruk && !sp.biten && sp.hazir && simdi() - sp.yuklendi > 1) { sp.c.resume(); }
  }
}
function sesUygula() {
  if (yt.hazir) { yt.p.setVolume(ses); if (sustur) yt.p.mute(); else yt.p.unMute(); }
}

/* saniyelik iş: senkron, liste konumu, bitiş yakalama */
let kalp = 0;
function tik() {
  const it = S.su;
  if (it && it.k === 'y' && yt.hazir && yt.n === it.n) {
    const d = yt.p.getPlayerState(), t = yt.p.getCurrentTime() || 0, yas = simdi() - yt.yuklendi;
    if (it.l && yas > 3 && (d === 1 || d === 3)) {
      const j = yt.p.getPlaylistIndex();
      if (j >= 0 && j !== S.i) {
        if (hostMu()) { S.i = yt.i = j; S.atla = []; S.bg = []; saatKur(t); yt.yuklendi = simdi(); degisti(); }
        else yt.p.playVideoAt(S.i);
        return;
      }
    }
    if (d === 1 && !S.durdu) {
      if (hostMu()) { if (Math.abs(t - konum()) > .7) { saatKur(t); yayinla(); } }   // saat host'un gerçek oynatımıdır
      else if (Math.abs(t - konum()) > FARK) yt.p.seekTo(konum(), true);
    } else if (!S.durdu && d !== 3 && d !== 0 && yas > 6) {
      el.bas.hidden = false;   // otomatik oynatma engellendiyse
      if (hostMu() && !yt.caldi && yas > 25 && navigator.onLine) { yt.yuklendi = simdi(); bilgi('Bu link açılmadı, sıradakine geçiyorum.', 6); gecSonra(); }
    }
  }
  if (it && it.k === 's' && sp.c && sp.n === it.n) {
    const calar = !sp.duruk && !S.durdu;
    const tek = it.tur === 'track' || it.tur === 'episode';
    if (calar && tek) {
      if (hostMu()) { if (Math.abs(sp.poz - konum()) > .9) { saatKur(sp.poz); yayinla(); } }
      else if (Math.abs(sp.poz - konum()) > FARK && konum() < sp.sure - 2 && simdi() - sp.sarildi > 4) { sp.sarildi = simdi(); sp.c.seek(Math.round(konum())); }
    }
    el.bas.hidden = !(sp.duruk && !S.durdu && !sustur && !sp.biten && sp.poz === 0 && simdi() - sp.yuklendi > 6);
    if (hostMu() && !S.durdu) {
      // tek parça: biter bitmez; albüm/liste: 5 sn içinde yeni parça başlamazsa
      const bitti = sp.biten && simdi() - sp.biten > (tek ? 1 : 5);
      // host susturduysa oynatıcısı duruktur, süreyi ortak saatten say
      if (bitti || (tek && sustur && sp.sure && konum() > sp.sure + 1)) return ileri();
    }
  }
  if (hostMu() && it && ++kalp >= 4) { kalp = 0; yolla({ t: 'z', n: it.n, i: S.i, k: +konum().toFixed(2), durdu: S.durdu }); }
  ciz();
}

/* ---------- gelen mesaj ---------- */
function mesaj(kimden, m) {
  if (!m || m.mz !== 1) return;
  const kim = kisalt(kimden, 64);
  if (hostMu()) {
    if (m.t === 'ekle') { const h = ekle(kim, m.ad, m.link); if (h) yolla({ t: 'n', kime: kim, yazi: h }); }
    else if (m.t === 'oy' && (m.tur === 'atla' || m.tur === 'bg')) oy(kim, m.tur, m.a);
    else if (m.t === 'sor') yayinla();
    return;
  }
  if (o.hostId && String(o.hostId()) !== kim) return;
  if (m.t === 'd') {
    S.su = temizOge(m.su); S.sira = (Array.isArray(m.sira) ? m.sira.slice(0, EN_COK) : []).map(temizOge).filter(Boolean);
    S.i = Math.max(0, m.i | 0); S.durdu = !!m.durdu; S.atla = idDizi(m.atla); S.bg = idDizi(m.bg); saatKur(m.k);
    S.sira.concat(S.su || []).forEach(x => { if (x.n >= sayac) sayac = x.n + 1; });   // host devri için
    olaylar(); uygula(); ciz();
  } else if (m.t === 'z') {
    if (!S.su || S.su.n !== m.n || S.i !== m.i || S.durdu !== !!m.durdu) return yolla({ t: 'sor' });
    saatKur(m.k);
  } else if (m.t === 'n' && m.kime === String(o.benId)) bilgi(kisalt(m.yazi, 120), 5);
}

/* ---------- istekler ---------- */
function istekEkle(link) {
  if (!coz(link)) { bilgi('Bu linki tanıyamadım. YouTube ya da Spotify linki yapıştır.', 5); return false; }
  if (hostMu()) { const h = ekle(String(o.benId), o.ben(), link); if (h) { bilgi(h, 5); return false; } }
  else { yolla({ t: 'ekle', link: String(link).trim().slice(0, 300), ad: o.ben() }); bilgi('Listeye yolladım.', 3); }
  return true;
}
function istekOy(tur) {
  if (!S.su) return;
  if (hostMu()) oy(String(o.benId), tur, anahtar()); else yolla({ t: 'oy', tur: tur, a: anahtar() });
}

/* ---------- arayüz ---------- */
const el = {};
function y(etiket, sinif, yazi) { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; }
function dugme(sinif, yazi, f) { const b = y('button', sinif, yazi); b.type = 'button'; b.addEventListener('click', f); return b; }
function cubuklar() { const c = y('span', 'mz-cubuk'); c.setAttribute('aria-hidden', 'true'); c.append(y('i'), y('i'), y('i'), y('i')); return c; }
let bilgiZ = 0;
function bilgi(yazi, sn) { if (!el.bilgi) return; el.bilgi.textContent = yazi; el.bilgi.hidden = false; clearTimeout(bilgiZ); bilgiZ = setTimeout(() => { el.bilgi.hidden = true; }, (sn || 4) * 1000); }
function ac(v) { el.kok.classList.toggle('acik', v); el.ok.setAttribute('aria-expanded', v); el.ok.firstChild.textContent = v ? '›' : '‹'; el.panel.inert = !v; yaz('bv_muzik_acik', v ? '1' : '0'); }

function kur() {
  if (el.kok || !document.body) return;
  const kok = el.kok = y('div', 'mz');
  const ok = el.ok = dugme('mz-kol', null, () => ac(!kok.classList.contains('acik')));
  ok.setAttribute('aria-label', 'Müzik çekmecesi');
  el.etiket = y('span', 'mz-etiket');
  ok.append(y('b', 'mz-ok', '‹'), cubuklar(), el.etiket);
  const p = el.panel = y('div', 'mz-panel');
  const bas = y('div', 'mz-bas'); bas.append(y('h2', '', 'Müzik'), cubuklar());
  el.yt = y('div', 'mz-yt'); el.sp = y('div', 'mz-sp'); el.yt.hidden = el.sp.hidden = true;
  el.bas = dugme('mz-d sari', '▶ Dinlemek için bas', () => {
    el.bas.hidden = true;
    if (S.su && S.su.k === 'y' && yt.hazir) yt.p.playVideo();
    if (S.su && S.su.k === 's' && sp.c) sp.c.play();
  }); el.bas.hidden = true;
  el.ad = y('div', 'mz-ad'); el.kim = y('div', 'mz-kim');
  el.atla = dugme('mz-d mercan', 'Atla', () => istekOy('atla'));
  el.bg = dugme('mz-d', '👎', () => istekOy('bg')); el.bg.setAttribute('aria-label', 'Beğenmedim');
  el.sus = dugme('mz-d', '', () => { sustur = !sustur; yaz('bv_muzik_sustur', sustur ? '1' : '0'); sesUygula(); uygula(); ciz(); });
  const oylar = y('div', 'mz-oylar'); oylar.append(el.atla, el.bg, el.sus);
  const kay = y('label', 'mz-ses', 'Ses'); el.kay = y('input'); el.kay.type = 'range'; el.kay.min = 0; el.kay.max = 100; el.kay.value = ses;
  el.kay.addEventListener('input', () => { ses = +el.kay.value; yaz('bv_muzik_ses', String(ses)); sesUygula(); }); kay.append(el.kay);
  el.spSes = y('p', 'mz-not', 'Spotify’ın sesi buradan ayarlanamıyor; bilgisayarın ses karıştırıcısını kullan.');
  el.bilgi = y('p', 'mz-bilgi'); el.bilgi.hidden = true; el.bilgi.setAttribute('role', 'status');

  const sekmeler = y('div', 'mz-sekmeler'); el.sekme = {};
  [['y', 'YouTube'], ['s', 'Spotify']].forEach(s => { el.sekme[s[0]] = dugme('mz-sekme', s[1], () => sekme(s[0])); sekmeler.append(el.sekme[s[0]]); });
  const form = y('form', 'mz-form'); el.gir = y('input'); el.gir.type = 'text'; el.gir.autocomplete = 'off'; el.gir.spellcheck = false; el.gir.maxLength = 300;
  const gonder = y('button', 'mz-d sari', 'Ekle'); gonder.type = 'submit'; form.append(el.gir, gonder);
  form.addEventListener('submit', e => { e.preventDefault(); if (istekEkle(el.gir.value)) el.gir.value = ''; });
  el.notY = y('p', 'mz-not', 'Video ya da oynatma listesi linki yapıştır. Giriş gerekmez.');
  el.notS = y('div'); const giris = y('a', 'mz-giris', 'Spotify’da giriş yap'); giris.href = 'https://accounts.spotify.com/login'; giris.target = '_blank'; giris.rel = 'noopener';
  el.notS.append(y('p', 'mz-not', 'Giriş yapmadan yalnız 30 saniyelik önizleme çalar. Tamamı için Premium ile giriş gerekir.'), giris);

  el.hazir = y('div', 'mz-hazir');
  el.liste = y('ol', 'mz-liste'); el.bos = y('p', 'mz-not', 'Sırada bir şey yok. İlk şarkıyı sen ekle!');
  p.append(bas, el.yt, el.sp, el.bas, el.ad, el.kim, oylar, kay, el.spSes, el.bilgi, sekmeler, form, el.notY, el.notS, el.hazir, y('h3', '', 'Sırada'), el.bos, el.liste);
  kok.append(ok, p); document.body.appendChild(kok);
  // lobi/oyun tuşları yazı yazarken tetiklenmesin
  ['keydown', 'keyup', 'keypress', 'pointerdown', 'wheel', 'touchstart'].forEach(t => kok.addEventListener(t, e => { e.stopPropagation(); if (t === 'keydown' && e.key === 'Escape') ac(false); }, { passive: true }));
  sekme('y'); ac(oku('bv_muzik_acik') === '1');
  window.addEventListener('online', () => { yt.n = 0; sp.n = 0; uygula(); });
  setInterval(tik, 1000);
  uygula(); ciz();
}
function sekme(k) {
  Object.keys(el.sekme).forEach(j => { el.sekme[j].classList.toggle('secili', j === k); el.sekme[j].setAttribute('aria-pressed', j === k); });
  el.notY.hidden = k !== 'y'; el.notS.hidden = k !== 's';
  el.gir.placeholder = k === 'y' ? 'YouTube linki' : 'Spotify linki'; el.gir.setAttribute('aria-label', el.gir.placeholder);
}
let listeImza = null, hazirImza = null;
function ciz() {
  if (!el.kok) return;
  const it = S.su, ad = gorunenAd(), caliyor = !!it && !S.durdu;
  el.kok.classList.toggle('caliyor', caliyor);
  const yazi = it ? ad : 'Müzik';
  if (el.etiket.textContent !== yazi) { el.etiket.textContent = yazi; el.ok.title = yazi; }
  el.ad.textContent = it ? ad : 'Şu an sessiz';
  el.kim.textContent = it ? it.kimAd + ' ekledi' + (S.durdu ? ' · duraklatıldı' : '') : '';
  const ben = String(o.benId);
  el.atla.textContent = 'Atla ' + (it ? S.atla.length + '/' + gerekli() : '');
  el.bg.textContent = '👎' + (S.bg.length ? ' ' + S.bg.length : '');
  el.atla.classList.toggle('secili', S.atla.indexOf(ben) >= 0); el.bg.classList.toggle('secili', S.bg.indexOf(ben) >= 0);
  el.atla.disabled = el.bg.disabled = !it;
  el.sus.textContent = sustur ? '🔇 Sende kapalı' : '🔊 Bende sustur'; el.sus.classList.toggle('secili', sustur);
  el.spSes.hidden = !it || it.k !== 's';
  el.bos.hidden = S.sira.length > 0;
  const imza = S.sira.map(x => x.n + x.ad + x.kimAd).join('|');
  if (imza !== listeImza) {
    listeImza = imza; el.liste.textContent = '';
    S.sira.forEach(x => { const li = y('li'); li.append(y('span', 'mz-sat', x.ad || turAdi(x)), y('small', '', x.kimAd + ' ekledi')); el.liste.append(li); });
  }
  const hz = (window.BVMuzik.HAZIR || []).map(h => typeof h === 'string' ? { link: h } : h).filter(h => h && coz(h.link));
  const hi = JSON.stringify(hz);
  if (hi !== hazirImza) {
    hazirImza = hi; el.hazir.textContent = ''; el.hazir.hidden = !hz.length;
    if (hz.length) el.hazir.append(y('h3', '', 'Hazır listeler'));
    hz.forEach(h => el.hazir.append(dugme('mz-d', h.ad || 'Hazır liste', () => istekEkle(h.link))));
  }
}

/* ---------- dış API ---------- */
window.BVMuzik = {
  HAZIR: [],
  baglan(a) {
    o = Object.assign({}, o, a); kur();
    if (!hostMu()) yolla({ t: 'sor' }); else yayinla();
    ciz();
  },
  mesaj: mesaj,
  uyeDegisti() {
    if (hostMu()) { if (!oyKontrol()) degisti(); }
    else { yolla({ t: 'sor' }); ciz(); }
  },
  /* cal(link): listeye ekler. cal(): (host) duraklamışsa sürdürür, boştaysa sıradakini başlatır */
  cal(link) {
    if (link) return istekEkle(link);
    if (!hostMu()) return false;
    if (S.su) durakla(false); else if (S.sira.length) ileri();
    return !!S.su;
  },
  durdur() { if (!hostMu()) return; sandalye = false; S.su = null; S.durdu = false; S.atla = []; S.bg = []; saatKur(0); degisti(); },
  duraklat() { if (!hostMu()) return; sandalye = true; durakla(true); },
  devam() { if (!hostMu()) return; sandalye = false; durakla(false); },
  calan() { return S.su ? { ad: gorunenAd(), ekleyen: S.su.kim, caliyor: !S.durdu } : { ad: '', ekleyen: null, caliyor: false }; },
  bosMu() { return !S.su && !S.sira.length; },
  ac(v) { kur(); ac(v !== false); },
  /* odadan çıkınca */
  sifirla() { clearTimeout(yayinZ); clearTimeout(gecZ); yayinZ = 0; sandalye = false; S = { sira: [], su: null, i: 0, durdu: false, atla: [], bg: [] }; saatKur(0); olaylar(); uygula(); ciz(); o = { benId: 'ben', ben: () => 'Ben', host: () => true, kisi: () => 1, yolla: () => {}, olay: () => {} }; },
  _coz: coz
};
if (document.body) kur(); else document.addEventListener('DOMContentLoaded', kur);
})();
