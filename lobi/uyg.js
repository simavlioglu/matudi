/* Uygulama: giris, oda (PeerJS yildiz), HUD, oyun menusu, oyun acma/donus, sesli konusma. 3D kisim lobi.js'te. */
(function () {
'use strict';
var L = window.BVLobi, D = L.d, $ = function (i) { return document.getElementById(i); }, el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
var ls = { al: function (k, v) { try { var s = localStorage.getItem(k); return s == null ? v : JSON.parse(s); } catch (e) { return v; } }, yaz: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
var temiz = function (s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n || 14); };
var U = window.BVUygulama = { uye: new Map(), kod: '', host: true, bagli: false };
var AYAR = U.ayar = Object.assign({ ad: '', ses: .8, ortam: .5, kalite: 'yuksek', hayvanSes: true, omuz: true, kam: 1, oda: '' }, ls.al('bv_uyg', {}));
var kaydet = function () { ls.yaz('bv_uyg', AYAR); };
var RENK = ['#ffcf4a', '#ff8a6b', '#4fd0bd', '#7fc4ff', '#ffa9c6', '#b7e06a', '#c9a2ff', '#ffb35c'];
var NOT = { ayi: ['Ağır Abi', 'Yavaş ama itince uçurur'], boga: ['Boğa', 'Omuz atmanın ustası'], kopek: ['Köpek', 'Mahallenin en neşelisi'], kedi: ['Kedi', 'Çevik, hafif, umursamaz'], tilki: ['Tilki', 'Kurnaz esnaf'], baykus: ['Baykuş', 'En yükseğe zıplar'], dinozor: ['Dinozor', 'Dili hep dışarıda'], maymun: ['Maymun', 'Yerinde duramaz'], tavsan:['Rüzgâr','Pistin uzun kulaklı yıldızı'],penguen:['Müdür Bey','Buz üstünde bile şık'],kapibara:['Rahat Reis','Turun en sakin üyesi'],kartal:['Kaptan','Gözü hep kupada'],kurbaga:['Vırvır','Dans pistinin neşesi'],kizilpanda:['Tarçın','Halkalı kuyruklu kızıl panda'] };
var HAZIRLAR = ['ayi'];   // modeli gelen hayvanlar; acilista denetlenir
var hayvan = function () { var h = window.BVIler ? BVIler.hayvan() : 'ayi'; return HAZIRLAR.indexOf(h) >= 0 ? h : 'ayi'; };
/* surum = dosya icerigi ozeti: farkli dosyayla oynayan uyarilir */
fetch('uyg-surum.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) { var s = JSON.stringify(j.d), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; U.surum = String(h >>> 0); }).catch(function () { });
var profil = function () { return { v: U.surum || '', ad: AYAR.ad || 'Misafir', h: hayvan(), g: window.BVIler ? BVIler.giyili() : null, sv: window.BVIler ? sayi(BVIler.seviye()) : 1, ark: window.BVArkadas ? BVArkadas.nick() : null }; };
function sayi(v) { return typeof v === 'number' ? v : v && (v.seviye || v.sv || v.no) || 1; }

/* ================= bildirim, ses, kurallar (lobinin bekledigi kancalar) ================= */
L.bildir = U.bildir = function (y, tur) { var b = el('div', 'bl ' + (tur || ''), y); $('bildirimler').appendChild(b); while ($('bildirimler').children.length > 3) $('bildirimler').firstChild.remove(); setTimeout(function () { b.remove(); }, 3200); };
L.ses = function (a, g, p) { BVSes.cal(a, g, p); };
L.odul = function (n, neden) { if (window.BVIler) { BVIler.coin(n, neden); BVIler.xp && BVIler.xp(Math.round(n * 1.5)); } BVSes.cal('coin'); U.bildir('+' + n + ' coin · ' + neden, 'altin'); };
var goruldu = {};
L.kurallar = function (id, K) {
  if (goruldu[id] || !K || !K.length) return Promise.resolve(); goruldu[id] = 1; L.fareBirak();
  return new Promise(function (ok) {
    var i = 0, bas = performance.now(), p = $('panel'), don; D.duraklat = true;
    function kart() {
      var k = K[i], d = el('div', 'pk kural'), c = el('canvas'), y = el('p'); c.width = 800; c.height = 460; d.append(el('h3', '', k.baslik), c, y); String(k.yazi || '').split(/\*\*/).forEach(function (s, n) { y.appendChild(n % 2 ? el('b', '', s) : document.createTextNode(s)); });
      var nk = el('div', 'nk'); K.forEach(function (_, n) { nk.appendChild(el('i', n === i ? 'a' : '')); }); var b = el('button', 'bas sari', i < K.length - 1 ? 'Anladım, devam' : 'Anladım, başla'); d.append(nk, b); p.replaceChildren(d); p.hidden = false; b.focus({ preventScroll: true });
      b.onclick = function () { BVSes.cal('tamam'); if (++i < K.length) kart(); else { cancelAnimationFrame(don); p.hidden = true; D.duraklat = false; ok(); } };
      cancelAnimationFrame(don); (function ciz() { don = requestAnimationFrame(ciz); var x = c.getContext('2d'); x.clearRect(0, 0, 800, 460); x.save(); try { k.ciz && k.ciz(x, 800, 460, (performance.now() - bas) / 1000); } catch (e) { k.ciz = null; } x.restore(); })();
    } kart();
  });
};

/* ================= ag ================= */
var ON = 'babavance-app-', peer = null, hatlar = new Map(), hostHat = null, tasiniyor = false;
var bizim = function () { return U.uye.get(D.benId); };
function hepsine(m, haric) { var s = JSON.stringify(m); hatlar.forEach(function (c, id) { if (id !== haric && c.open) c.send(s); }); }
function yolla(m) { if (!U.bagli) return; if (U.host) { m.f = D.benId; hepsine(m); } else if (hostHat && hostHat.open) hostHat.send(JSON.stringify(m)); }
U.yolla = yolla; U.kurucuId = function () { return hostKim(); }; L.ag = function (m) { yolla({ t: 'e', d: m }); }; L.agHost = function () { return U.host; };
function uyeKoy(id, p) {
  var y = !U.uye.has(id), u = U.uye.get(id) || { id: id, renk: RENK[U.uye.size % 8], giris: Date.now() }; u.ad = temiz(p.ad) || 'Misafir'; u.h = NOT[p.h] ? p.h : 'ayi'; u.g = p.g && typeof p.g === 'object' ? p.g : null; u.sv = Math.min(999, Math.max(1, Number(p.sv) || 1)); u.ark = temiz(p.ark) || null; u.hz = !!p.hz; u.ot = p.ot == null ? null : p.ot; u.oyunda = !!p.oyunda; if (p.v != null) u.v = String(p.v).slice(0, 12); if (y && id !== D.benId && U.bagli && U.surum && u.v !== U.surum && (U.host || id === ON + U.kod)) surumUyar(u.ad); if (p.renk && /^#[0-9a-f]{6}$/i.test(p.renk)) u.renk = p.renk; U.uye.set(id, u);
  if (y) { L.oyuncuEkle({ id: id, ad: u.ad, hayvan: u.h, giyili: u.g, pos: p.pos || [4.7, 0, 7.3], yon: Math.PI }); } else { L.adDegis(id, u.ad); L.gorunum(id, u.h, u.g); } L.hazir(id, u.hz); uyeCiz(); return y;
}
function surumUyar(ad) { var b = el('div', 'bl kotu', ad + ' ile sürümünüz farklı. İkiniz de Ayarlar’dan "Güncellemeleri denetle"ye basın.'); b.style.cssText = 'border-radius:18px;max-width:420px;font-size:14px;padding:10px 16px'; $('bildirimler').appendChild(b); setTimeout(function () { b.remove(); }, 12000); }
function uyeSil(id) { var u = U.uye.get(id); if (!u) return; U.uye.delete(id); var o = D.oyuncular.get(id); if (o) { L.oyna(id, 'selam', { tek: true }); o.gidiyor = true; setTimeout(function () { L.oyuncuSil(id); }, 900); } if (sesler[id]) { sesler[id].kapat(); delete sesler[id]; } U.bildir(u.ad + ' ayrıldı'); BVSes.cal('gitti'); uyeCiz(); oySay(); if (window.BVMuzik && BVMuzik.uyeDegisti) BVMuzik.uyeDegisti(); }
function ozet(u) { var o = D.oyuncular.get(u.id); return { id: u.id, v: u.v, ad: u.ad, h: u.h, g: u.g, sv: u.sv, ark: u.ark, hz: u.hz, ot: o ? o.oturdu : null, oyunda: u.oyunda, renk: u.renk, pos: o ? o.pos.toArray().map(function (v) { return +v.toFixed(2); }) : null }; }
function isle(m, id) {   // id: gonderen (host damgalar)
  if (!m || typeof m !== 'object') return; var u = U.uye.get(id), o = D.oyuncular.get(id);
  switch (m.t) {
    case 'p': if (Array.isArray(m.d) && m.d.length >= 4 && m.d.every(isFinite)) L.uzakDurum(id, m.d); break;
    case 'k': if (typeof m.k === 'string') L.oyna(id, m.k.slice(0, 12), { tek: !m.s }); if (m.k === 'sendele' && L.patla) L.patla(id); break;
    case 'ot': if (u) { u.ot = m.i; L.oturt(id, m.i); } break;
    case 'hz': if (u) { u.hz = !!m.v; L.hazir(id, u.hz); if (u.hz) BVSes.cal('hazir', .5); uyeCiz(); } break;
    case 'y': if (u && o) balon(o, temiz(m.y, 80)); break;
    case 'uc': if (o) L.ucur(o, String(m.e || '').slice(0, 4)); break;
    case 'sirt': if(L.sakaAl)L.sakaAl(id,m);break;
    case 'ses': if (typeof m.a === 'string') sesCal(id, m.a); break;
    case 'nd': if (u && id !== D.benId) U.bildir(u.ad + ': ' + (m.n === 'efsane' ? 'EFSANE' : 'NADİR') + ' ödül çıkardı! ' + temiz(m.ad, 30), 'altin'); break;
    case 'pr': if (u) { uyeKoy(id, Object.assign(ozet(u), m.p, { hz: u.hz, renk: u.renk })); } break;
    case 'e': if (m.d) L.agMesaj(id, m.d); break;
    case 'mz': if (window.BVMuzik) BVMuzik.mesaj(id, m.d); break;
    case 'oy': if (u) { u.oy = typeof m.h === 'string' ? m.h : null; oySay(); } break;
    case 'od': if (u) { u.oyunda = !!m.v; if (o) o.et.classList.toggle('oyunda', u.oyunda); uyeCiz(); } break;
    case 'omz': if (m.k === D.benId && AYAR.omuz) { L.savur(m.k, +m.x || 0, +m.z || 0); yolla({ t: 'k', k: 'sendele' }); } break;
    case 'bs': if (id === hostKim() || id === U.secici) { if (U.oyunda) { if (String(m.h).indexOf('ic:') === 0) { don(); setTimeout(function () { baslatYerel(m.h, m.kisi); }, 700); break; } U.oyunda = null; U.sonuc = null; $('cerceve').src = 'about:blank'; } baslatYerel(m.h, m.kisi); } break;
    case 'gs': geriSay(m.n, m.ad); break;
    case 'bitti': bittiSay++; if (id === hostKim() && U.oyunda === m.h) kurucuCikti('Kurucu salona döndü'); break;
    case 'sn': sonucGeldi(id, m); break;
    case 'hd': if (m.k === D.benId && window.BVIler && BVIler.hediyeGeldi) { BVIler.hediyeGeldi(m.p); U.bildir((u ? u.ad : 'Biri') + ' sana hediye gönderdi!', 'altin'); BVSes.cal('coin'); } break;
    case 'mic': L.sessiz(id, false); if (u) { u.mic = !!m.v; } break;
    default: (U.dinle[m.t] || []).forEach(function (f) { f(id, m); });
  }
}
function kurucuCikti(y) { var h = U.oyunda, n = U.acilis, o = h && oyuna(h); if (!o || !o.online) return; U.bildir(y + ', sen de dönüyorsun', 'altin'); setTimeout(function () { if (U.oyunda === h && U.acilis === n) don(); }, 3500); }
U.dinle = {}; U.on = function (t, f) { (U.dinle[t] = U.dinle[t] || []).push(f); };
var hostKim = function () { return U.host ? D.benId : ON + U.kod; };
function hostAc(kod, tamam, dolu) {
  var p = new Peer(ON + kod, PO), acildi = false;
  p.on('open', function (id) { if (acildi) return; acildi = true; peer = p; U.kod = kod; U.host = true; U.bagli = true; kimlik(id); cagriKur(); tamam(); });
  p.on('error', function (e) { if (!acildi) { p.destroy(); if (e.type === 'unavailable-id') dolu(); else dolu(e); } else if (e.type === 'unavailable-id' && peer === p && !hatlar.size) kopar(); });   // internet gidip gelince kod baskasina gecmisse misafir olarak don
  p.on('disconnected', function () { if (peer === p && !p.destroyed) setTimeout(function () { try { p.reconnect(); } catch (e) { } }, 1500); });
  p.on('connection', function (c) {
    var id = c.peer; c.on('data', function (s) {
      var m; try { m = JSON.parse(s); } catch (e) { return; }
      if (m.t === 'mrb') { if (m.donus) hayaletSil(id, temiz(m.p && m.p.ad)); if (U.uye.size >= 8 && !U.uye.has(id)) { c.send(JSON.stringify({ t: 'red', y: 'Masa dolu (8 kişi)' })); setTimeout(function () { c.close(); }, 400); return; }
        hatlar.set(id, c); var y = uyeKoy(id, m.p); c.send(JSON.stringify({ t: 'oda', u: Array.from(U.uye.values()).map(ozet), oyun: U.oyunda || null, kisi: U.oyunKisi })); hepsine({ t: 'gel', p: ozet(U.uye.get(id)) }, id); if (y) hosgeldin(id); U.dinle.uyeGeldi && U.dinle.uyeGeldi.forEach(function (f) { f(id); }); return; }
      if (!U.uye.has(id)) return; c.son = Date.now(); if (m.t === 'nb') return; m.f = id; if (m.t === 'bs' && id !== U.secici) return; if (m.t !== 'omz' && m.t !== 'hd') hepsine(m, id); else if (hatlar.has(m.k)) hatlar.get(m.k).send(JSON.stringify(m)); isle(m, id);
    });
    c.on('close', function () { if (hatlar.get(id) === c) { hatlar.delete(id); uyeSil(id); hepsine({ t: 'git', id: id }); } });
  });
}
var PO = { config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }] } };
function katil(kod, tamam, yok, donus) {
  var p = new Peer(PO), bitti = false, z = setTimeout(function () { son('Masaya ulaşılamadı, tekrar dene.'); }, 14000);
  function son(y) { if (bitti) return; bitti = true; clearTimeout(z); p.destroy(); yok(y); }
  p.on('error', function (e) { son(e.type === 'peer-unavailable' ? null : 'Bağlantı kurulamadı, internetini kontrol et.'); });
  p.on('open', function (id) {
    var c = p.connect(ON + kod, { reliable: true }); c.on('open', function () { c.send(JSON.stringify({ t: 'mrb', p: profil(), donus: !!donus })); });
    c.on('data', function (s) {
      var m; try { m = JSON.parse(s); } catch (e) { return; } hostSon = Date.now(); if (m.t === 'nb') return;
      if (m.t === 'red') { son(m.y); return; }
      if (m.t === 'oda') { if (!bitti) { bitti = true; clearTimeout(z); peer = p; hostHat = c; U.kod = kod; U.host = false; U.bagli = true; kimlik(id); m.u.forEach(function (q) { if (q.id !== id) { uyeKoy(q.id, q); if (q.pos && q.ot == null) L.uzakDurum(q.id, [q.pos[0], q.pos[1], q.pos[2], 0, 0]); if (q.ot != null) L.oturt(q.id, q.ot); } else uyeKoy(id, Object.assign(profil(), { renk: q.renk })); }); cagriKur(); yolla({ t: 'ara' }); if (mic.akis) { yolla({ t: 'mic', v: 1 }); U.uye.forEach(function (_, k) { cagir(k); }); } var oy = m.oyun && oyuna(m.oyun); if (oy && !donus) U.bildir(oy.ad + ' oynanıyor, sıradaki oyunda birliktesiniz', 'altin'); tamam(m); } return; }
      if (m.t === 'gel') { if (uyeKoy(m.p.id, m.p)) hosgeldin(m.p.id); return; } if (m.t === 'git') { uyeSil(m.id); return; } isle(m, m.f || ON + kod);
    });
    c.on('close', function () { if (peer === p && !U.cikiyor) hostGitti(); });
  });
}
function kimlik(id) { var e = bizim(); L.kimlik(id); U.uye.delete(e && e.id); if (e) { e.id = id; U.uye.set(id, e); } else uyeKoy(id, profil()); uyeCiz(); }
/* masa sahibi cikarsa siradaki kisi ayni kodla masayi surdurur */
function hostGitti() {
  if (tasiniyor) return; if (navigator.onLine === false) { kopar(); return; }   // kendi internetimiz gitti: masayi devralma
  tasiniyor = true; var eski = ON + U.kod, kod = U.kod; uyeSil(eski); var sira = Array.from(U.uye.keys()).filter(function (k) { return k !== eski; }).sort(), ben = sira.indexOf(D.benId); try { peer.destroy(); } catch (e) { } hatlar.clear(); hostHat = null; U.bagli = false; U.bildir('Bağlantı koptu, masaya yeniden bağlanılıyor');
  Array.from(U.uye.keys()).forEach(function (k) { if (k !== D.benId) { U.uye.delete(k); L.oyuncuSil(k); } }); var dn = 0;
  (function dene() { if (navigator.onLine === false) { tasiniyor = false; U.kod = kod; kopar(); return; } if (++dn > 9) { tasiniyor = false; U.bildir('Masa dağıldı', 'kotu'); oyunKes(); tekBasina(); donusKopuk = true; donusCiz(); return; } katil(kod, function (m) { tasiniyor = false; odaKuruldu(true); oyunaDon(m); }, function () { setTimeout(function () { if (dn > ben + 2) hostAc(kod, function () { tasiniyor = false; oyunKes(); odaKuruldu(true); U.bildir('Masa artık sende', 'altin'); }, dene); else dene(); }, 700 + ben * 900); }, true); })();
}
/* ---- kopma ve geri donus ---- */
var DONUS_SURE = 3 * 36e5, donusKopuk = false, deneniyor = false, donusDg = null, bittiSay = 0;
function donusOku() { var r = ls.al('bv_donus', null); return r && /^\d{4}$/.test(r.kod) && Date.now() - r.z < DONUS_SURE ? r : null; }
function donusYaz() { if (U.bagli && U.kod && !U.cikiyor) ls.yaz('bv_donus', { kod: U.kod, ad: AYAR.ad, host: U.host, z: Date.now() }); }
function donusSil() { try { localStorage.removeItem('bv_donus'); } catch (e) { } donusKopuk = false; donusCiz(); }
function oyunKes() { var o = U.oyunda && oyuna(U.oyunda); if (o && o.online) don(); }   // masasi giden ortak oyun kapanir
/* donen kisi: masada oyun suruyorsa ayni oyuna katil olarak gir */
function oyunaDon(m) {
  var h = m && m.oyun, o = h && oyuna(h), eski = U.oyunda && oyuna(U.oyunda), bz = bittiSay;
  if (eski && !eski.online && U.oyunda === h) return;
  oyunKes(); if (!o) return;
  U.bildir(o.ad + ' sürüyor, oyuna dönüyorsun', 'altin');
  setTimeout(function () { if (U.bagli && !U.host && !U.oyunda && bz === bittiSay) baslatYerel(h, m.kisi || U.uye.size); }, 1400);
}
/* kendi baglantimiz gitti: salonda tek kal, donus dugmesini goster */
function kopar() {
  donusYaz(); var p = peer; peer = null; try { if (p) p.destroy(); } catch (e) { } hatlar.clear(); hostHat = null;
  Array.from(U.uye.keys()).forEach(function (k) { if (k !== D.benId) { U.uye.delete(k); L.oyuncuSil(k); if (sesler[k]) { sesler[k].kapat(); delete sesler[k]; } } });
  oyunKes(); tekBasina(); donusKopuk = true; U.bildir('Bağlantı koptu', 'kotu'); donusCiz();
}
function hayaletSil(yeni, ad) { hatlar.forEach(function (c, id) { var u = U.uye.get(id); if (id !== yeni && u && u.ad === ad && (!c.son || Date.now() - c.son > 6000)) { hatlar.delete(id); try { c.close(); } catch (e) { } uyeSil(id); hepsine({ t: 'git', id: id }); } }); }
function donusCiz(yazi) {
  var r = donusOku();
  if (!donusDg) {
    if (!r || !document.body) return;
    donusDg = el('div'); donusDg.id = 'donusKat'; donusDg.style.cssText = 'position:fixed;left:50%;bottom:104px;transform:translateX(-50%);z-index:9400;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center';
    var b = el('button', 'bas sari'), y = el('p'), v = el('button', '', 'Vazgeç'); b.type = v.type = 'button';
    b.style.cssText = 'font-size:24px;padding:16px 38px;white-space:nowrap';
    y.style.cssText = 'margin:0;padding:4px 14px;border-radius:99px;background:rgba(14,36,42,.85);color:#fff3da;font:800 13px var(--fb,system-ui)';
    v.style.cssText = 'border:0;border-radius:99px;padding:5px 14px;background:rgba(14,36,42,.7);color:#fff3da;font:800 12.5px var(--fb,system-ui);cursor:pointer';
    b.onclick = function () { BVSes.ac(); BVSes.cal('tik'); donusDene(); }; v.onclick = function () { donusSil(); };
    donusDg.append(b, y, v); document.body.appendChild(donusDg);
  }
  donusDg.style.display = r && !U.bagli && !tasiniyor && !U.oyunda && U.acildi ? 'flex' : 'none'; if (!r) return;
  var giriste = !$('giris').hidden; donusDg.style.top = giriste ? '92px' : 'auto'; donusDg.style.bottom = giriste ? 'auto' : '104px';   // giris kartini kapatmasin
  donusDg.children[0].textContent = 'Tekrar bağlan · ' + r.kod; donusDg.children[0].disabled = deneniyor;
  if (yazi != null) donusDg.children[1].textContent = yazi; donusDg.children[1].hidden = !donusDg.children[1].textContent;
}
function donusDene() {
  var r = donusOku(); if (!r || U.bagli || tasiniyor || deneniyor || U.oyunda || !U.acildi) return;
  if (navigator.onLine === false) { donusKopuk = true; donusCiz('İnternet yok. Gelince kendiliğinden bağlanacak.'); return; }
  if (!AYAR.ad) { AYAR.ad = r.ad || 'Misafir'; kaydet(); adYaz(); } if (!$('giris').hidden) $('gAd').value = AYAR.ad; if (!adAl()) return;
  deneniyor = true; kilit(true); donusCiz('Bağlanılıyor…');
  function bitir(y) { deneniyor = false; kilit(false); donusCiz(y); }
  katil(r.kod, function (m) { donusKopuk = false; bitir(''); odaKuruldu(); oyunaDon(m); }, function (y) {
    if (!y && r.host) hostAc(r.kod, function () { donusKopuk = false; bitir(''); odaKuruldu(); }, function () { bitir('Masa açılamadı, tekrar dene.'); });
    else bitir(y || 'Masa şu an açık değil, tekrar dene.');
  }, true);
}
addEventListener('online', function () { setTimeout(function () { if (!U.bagli) donusDene(); else if (U.host && peer && peer.disconnected && !peer.destroyed) try { peer.reconnect(); } catch (e) { } }, 1500); });
setInterval(function () { donusCiz(); }, 1000);
setInterval(function () { if (donusKopuk && !document.hidden) donusDene(); }, 15000);
function masaBildirim(yazi){
  if(document.hasFocus() || !window.Notification || Notification.permission!=='granted')return;
  try{const b=new Notification('Babavance',{body:yazi,tag:'bv-masa',silent:true});
    b.onclick=function(){window.focus();b.close()};setTimeout(function(){b.close()},7000)
  }catch(e){}
}
function hosgeldin(id) { var u = U.uye.get(id); U.bildir(u.ad + ' geldi!', 'iyi');masaBildirim(u.ad+' salona geldi'); BVSes.cal('geldi'); setTimeout(function () { L.oyna(id, 'selam', { tek: true }); if (AYAR.hayvanSes) BVSes.cal(u.h, .5); }, 700); oySay(); if (window.BVMuzik && BVMuzik.uyeDegisti) BVMuzik.uyeDegisti(); }
/* nabiz: sessizce kopanlari fark et */
var hostSon = 0; setInterval(function () { if (!U.bagli) return; donusYaz(); var n = Date.now(); if (U.host) { hepsine({ t: 'nb' }); hatlar.forEach(function (c, id) { if (c.son && n - c.son > 25000) { hatlar.delete(id); try { c.close(); } catch (e) { } uyeSil(id); hepsine({ t: 'git', id: id }); } }); } else { yolla({ t: 'nb' }); if (hostSon && n - hostSon > 25000) { hostSon = n; hostGitti(); } } }, 4000);
/* konum yayini */
var yB = 0, sonK = '';
L.herKare(function (dt) { yB += dt; if (yB < .066) return; yB = 0; var o = D.oyuncular.get(D.benId); if (!o || !U.bagli || U.uye.size < 2 || o.oturdu != null) return; var d = [o.pos.x, o.pos.y, o.pos.z, o.yon, o.takla || 0].map(function (v) { return +v.toFixed(2); }), s = d.join(); if (s === sonK) return; sonK = s; yolla({ t: 'p', d: d }); });
L.durumDegisti = function () { var o = D.oyuncular.get(D.benId), u = bizim(); if (u) u.ot = o.oturdu; yolla({ t: 'ot', i: o.oturdu }); };
L.gonderKlip = function (k) { yolla({ t: 'k', k: k }); };
L.omuz = function (id, x, z) { if (!AYAR.omuz) return; var oz = L.ozellik[hayvan()] || { it: 1 }; x *= oz.it; z *= oz.it; yolla({ t: 'omz', k: id, x: +x.toFixed(2), z: +z.toFixed(2) }); BVSes.cal('carp', .8); L.sarsinti(.12); };

/* ================= sesli konusma ================= */
var mic = U.mic = { akis: null }, sesler = {};
function olcer(akis) { var A = BVSes.ac(), s = A.createMediaStreamSource(akis), a = A.createAnalyser(), b = new Uint8Array(256); a.fftSize = 512; s.connect(a); return function () { a.getByteTimeDomainData(b); var t = 0; for (var i = 0; i < 256; i += 2) { var v = (b[i] - 128) / 128; t += v * v; } return Math.min(1, Math.sqrt(t / 128) * 5); }; }
function cagriKur() { peer.on('call', function (c) { c.answer(); c.on('stream', function (s) { if (sesler[c.peer]) sesler[c.peer].kapat(); var a = new Audio(); a.srcObject = s; a.autoplay = true; a.play().catch(function () { }); var ol = null; try { ol = olcer(s); } catch (e) { } sesler[c.peer] = { olc: ol, a: a, kapat: function () { a.srcObject = null; try { c.close(); } catch (e) { } L.konusuyor(c.peer, 0); } }; }); c.on('close', function () { if (sesler[c.peer]) { sesler[c.peer].kapat(); delete sesler[c.peer]; } }); }); }
U.on('ara', function (id) { if (mic.akis) { cagir(id); yolla({ t: 'mic', v: 1 }); } });
var cagrilar = {}; function cagir(id) { if (id === D.benId || !peer) return; try { cagrilar[id] = peer.call(id, mic.akis); } catch (e) { } }
function micDegis() {
  if (mic.akis) { mic.akis.getTracks().forEach(function (t) { t.stop(); }); for (var k in cagrilar) try { cagrilar[k].close(); } catch (e) { } cagrilar = {}; mic.akis = null; mic.olc = null; micCiz(); yolla({ t: 'mic', v: 0 }); L.konusuyor(D.benId, 0); return; }
  if (!navigator.mediaDevices) { U.bildir('Mikrofon bu cihazda açılamıyor', 'kotu'); return; }
  navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (s) { mic.akis = s; mic.olc = olcer(s); micCiz(); U.uye.forEach(function (_, id) { cagir(id); }); yolla({ t: 'mic', v: 1 }); U.bildir('Mikrofon açık', 'iyi'); }, function () { U.bildir('Mikrofona izin verilmedi', 'kotu'); });
}
function micCiz() { $('micDg').setAttribute('aria-pressed', !!mic.akis); $('micDg').lastElementChild.textContent = mic.akis ? 'Açık' : 'Mikrofon'; }
var oB = 0; L.herKare(function (dt) { oB += dt; if (oB < .08) return; oB = 0; if (mic.olc) L.konusuyor(D.benId, mic.olc()); var b = D.oyuncular.get(D.benId); for (var k in sesler) { if (sesler[k].olc) L.konusuyor(k, sesler[k].olc()); var o = D.oyuncular.get(k); if (o && b) sesler[k].a.volume = Math.max(.45, Math.min(1, 1.25 - o.pos.distanceTo(b.pos) * .06)); } });

/* ================= HUD ================= */
function uyeCiz() {
  $('uyeler').replaceChildren.apply($('uyeler'), Array.from(U.uye.values()).map(function (u) { var d = el('div', u.hz ? 'hz' : ''), i = el('i', '', u.ad.slice(0, 1).toLocaleUpperCase('tr')); i.style.setProperty('--r', u.renk); d.append(i, document.createTextNode(u.ad)); if (u.id === hostKim() && U.bagli) d.appendChild(el('em', '', '👑')); if (u.oyunda) d.appendChild(el('em', '', 'oyunda')); return d; }));
  $('odaKod').textContent = U.bagli ? U.kod : 'Tek'; $('odaSay').textContent = U.bagli ? U.uye.size + ' kişi' : 'başına';
}
L.ipucu = function (o) { var i = $('ipucu'); if (o) i.lastElementChild.textContent = o.ikon + ' ' + o.etiket; i.classList.toggle('ac', !!o); };
L.modDegisti = function (m) { document.body.classList.toggle('gizli', !!m && !m.joystick); };
L.kaliteDustu = function (k) { AYAR.kalite = k; bvEk.kaliteUyari(function () { ayarAc(); }); };
function ekDugmesi() { var x = el('button', 'bas mavi', 'Efekt, tuş ve kol ayarları'); x.type = 'button'; x.onclick = function () { bvEk.pencere(); }; return x; }
bvEk.menude = function () { if (hataKat && !hataKat.hidden) return true; return document.body.classList.contains('giriste') || !!document.getElementById('bvek-pen') || (U.oyunda ? menuAcik() : !$('panel').hidden || !$('oyunlar').hidden || !$('cark').hidden); };
function balon(o, y) { if (!y) return; var b = o.et.firstChild; b.textContent = y; b.classList.add('ac'); clearTimeout(o.bz); o.bz = setTimeout(function () { b.classList.remove('ac'); }, 2600 + y.length * 60); BVSes.cal('ust'); }
var SIM={"dans":"<circle cx=\"13\" cy=\"4\" r=\"2\"/><path d=\"M12 8l-1 6 4 3v5M11 14l-4 7M12 9l5 2 3-3M12 9L7 11 5 8\"/>","selam":"<path d=\"M8 13V6a1.5 1.5 0 013 0v5M11 10V4.5a1.5 1.5 0 013 0V11M14 11V6a1.5 1.5 0 013 0v8c0 4-2.5 7-6 7-2.500 0-4-1-5.500-3.500L3.500 14c-1-1.800 1-3 2.500-1.500L8 14.500\"/>","alkis":"<path d=\"M9 11l3-6a1.500 1.500 0 012.700 1.300L13 11l5-5a1.400 1.400 0 012 2l-4 6c2-2 5-1 3 1l-4 5c-2 2.500-6 3-8.500.5S4 15 5 13l2-3c1-1.500 3-.5 2 1M5 5L3.500 3.500M9 4l-.500-2M4 9H2\"/>","gul":"<circle cx=\"12\" cy=\"12\" r=\"9.500\"/><path d=\"M7 13h10c-.500 3-2.500 4.500-5 4.500S7.500 16 7 13zM7.500 9.500q1.500-2 3 0M13.500 9.500q1.500-2 3 0\"/>","sevin":"<path d=\"M3 21l5-13 8 8-13 5zM13 7c0-3 2-4 4-3M15 10c2-2 4-2 6-1M11 3v1.500M20 14l1 .5M20 4.500v.5\"/>","sasir":"<circle cx=\"12\" cy=\"12\" r=\"9.500\"/><circle cx=\"12\" cy=\"15.500\" r=\"2.500\"/><path d=\"M8.500 9v.5M15.500 9v.5\"/>","uzul":"<circle cx=\"12\" cy=\"12\" r=\"9.500\"/><path d=\"M8 17q4-3.500 8 0M8.500 9.500v.5M15.500 9.500v.5M17 12.500q1.500 2 0 2.800-1.500-.800 0-2.800\"/>","uzan":"<path d=\"M20 15.500A8.500 8.500 0 118.500 4a7 7 0 0011.500 11.500zM14 4h5l-5 5h5\"/>","kahkaha":"<circle cx=\"12\" cy=\"12\" r=\"9.500\"/><path d=\"M7 12.500h10c-.500 3.500-2.500 5-5 5s-4.500-1.500-5-5zM7 8l3 1.500L7 11M17 8l-3 1.500 3 1.500\"/>","buu":"<path d=\"M7 3h9.500c1.500 0 2.500 1 2.800 2.500l1.200 6c.3 1.500-.8 2.500-2.200 2.500H14l1 4.500c.3 1.500-.5 2.500-1.800 2.500L9 13H7zM3 3h4v10H3z\"/>","davul":"<ellipse cx=\"12\" cy=\"11\" rx=\"9\" ry=\"3.500\"/><path d=\"M3 11v6c0 2 4 3.500 9 3.500s9-1.500 9-3.500v-6M8 14l1 6M16 14l-1 6M4 3l6 6M20 3l-6 6\"/>","duduk":"<path d=\"M3 10v4l3 .5L17 20V4L6 9.500zM7 15l1.500 6H11l-1-5M20 9q2 3 0 6\"/>","saksafon":"<path d=\"M9 3h4v11c0 3 4 3 4 0v-3l4-2v5c0 8-12 8-12 0zM9 3L6 5M13 7h2M13 10h2\"/>","trombon":"<path d=\"M9 18V5l11-2v13M9 9l11-2\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><circle cx=\"17\" cy=\"16\" r=\"3\"/>","eyvah":"<path d=\"M12 3L22 20H2zM12 9.500v5M12 17.500v.3\"/>","horoz":"<path d=\"M5 21h9c4 0 6-3 6-7V9l-3 3c-2 1-4 0-4-3V8a3.500 3.500 0 10-7 0v3L3 12l3 2c-1 2-2 5-1 7zM9 4.500c0-2 2-2.500 2.500-1 .5-1.500 2.500-1 2.500 1M9.500 8v.3\"/>","korna":"<path d=\"M3 13l2-6h12l3 6v5h-2M3 13v5h3M3 13h17M10 18h4\"/><circle cx=\"8\" cy=\"18\" r=\"2\"/><circle cx=\"16\" cy=\"18\" r=\"2\"/>"},SR={"dans":"#c9a2ff","selam":"#ffcf4a","alkis":"#ffb35c","gul":"#ffd86b","sevin":"#ff8a6b","sasir":"#7fc4ff","uzul":"#8fb8e8","uzan":"#b7a6f0","kahkaha":"#ffd86b","buu":"#ff9d8a","davul":"#ff8a6b","duduk":"#4fd0bd","saksafon":"#ffcf4a","trombon":"#8fb8e8","eyvah":"#ffb35c","horoz":"#ff9d8a","korna":"#b7e06a"};
function simge(k, yedek) { var i = el('i', SIM[k] ? 'sim' : '', SIM[k] ? '' : yedek); if (SIM[k]) { i.style.setProperty('--s', SR[k]); i.innerHTML = '<svg viewBox="0 0 24 24">' + SIM[k] + '</svg>'; } return i; }
function cark(L_, sec, orta) {
  var c = $('cark'), d = el('div', 'd'), n = L_.length; L.fareBirak(); L_.forEach(function (q, i) { var a = i / n * 6.283 - 1.571, b = el('button'); b.type = 'button'; b.style.setProperty('--x', Math.cos(a) * 146 + 'px'); b.style.setProperty('--y', Math.sin(a) * 146 + 'px'); b.append(simge(q[0], q[1]), document.createTextNode(q[2])); b.onmouseenter = function () { BVSes.cal('ust'); }; b.onclick = function () { kapat(); sec(q[0]); }; d.appendChild(b); }); d.appendChild(el('div', 'o', orta)); c.replaceChildren(d); c.hidden = false; D.duraklat = true;
  function kapat() { c.hidden = true; D.duraklat = false; c.onclick = null; } c.onclick = function (e) { if (e.target === c) kapat(); }; U.carkKapat = kapat;
}
var HAR = [['dans', '🕺', 'Dans'], ['selam', '👋', 'Selam'], ['alkis', '👏', 'Alkış'], ['gul', '😂', 'Gül'], ['sevin', '🎉', 'Sevin'], ['sasir', '😮', 'Şaşır'], ['uzul', '😢', 'Üzül'], ['uzan', '😴', 'Uzan']], DON = { dans: 1, alkis: 1, uzan: 1 };
U.hareket = function (k) { L.oyna(D.benId, k, { tek: !DON[k] }); yolla({ t: 'k', k: k, s: DON[k] ? 1 : 0 }); };
function hareketAc() { cark(HAR, U.hareket, 'Hareketini seç'); }
function sesCal(id, a) {   // herkeste
  if (!BVSes.adlar[a]) return; var o = D.oyuncular.get(id), b = D.oyuncular.get(D.benId), d = o && b ? o.pos.distanceTo(b.pos) : 0; BVSes.cal(a, Math.max(.3, 1 - d * .06), o && b ? Math.max(-.7, Math.min(.7, (o.pos.x - b.pos.x) * .08)) : 0); if (!o) return;
  if(a==='saksafon'&&L.saksafon)L.saksafon(o);
  if (a === 'saksafon' || a === 'trombon') { L.oyna(id, 'saksafon', { zorla: true }); setTimeout(function () { if (o.poz === 'saksafon') L.oyna(id, 'bekle'); }, a === 'saksafon' ? 2300 : 2200); if (id !== D.benId && d < 1.7) { L.oyna(D.benId, 'irkil', { tek: true }); yolla({ t: 'k', k: 'irkil' }); L.sarsinti(.1); } }
  else if (a === 'alkis') L.oyna(id, 'alkis', { tek: true }); else if (a === 'kahkaha') L.oyna(id, 'gul', { tek: true });
  L.ucur(o, (BVSes.PANEL.find(function (q) { return q[0] === a; }) || [0, '🎵'])[1]);
}
var sonSes = 0; function sesBas(a) { if (performance.now() - sonSes < 450) return; sonSes = performance.now(); sesCal(D.benId, a); yolla({ t: 'ses', a: a }); }
function sesAc() { var k = el('div', 'pk'), g = el('div'); g.id = 'sesPanel'; k.append(el('h2', '', 'Ses paneli'),el('p','sakaBilgi','J  •  Saksafon çal      H  •  Arkadaşını sırtına al, tekrar H ile fırlat'), g); var L_ = BVSes.PANEL.slice(); L_.forEach(function (q) { var b = el('button'); b.type = 'button'; b.append(simge(q[0], q[1]), document.createTextNode(q[2])); b.onclick = function () { sesBas(q[0]); }; g.appendChild(b); }); panel(k, true); }
function panel(k, seffaf) { var p = $('panel'); L.fareBirak(); if (!seffaf && k.classList.contains('pk')) { var v = vitrin('panel', k.querySelector('.kod') ? 1 : 4); if (v) k.prepend(v); } p.replaceChildren(k); p.hidden = false; D.duraklat = true; p.style.background = seffaf ? 'none' : ''; p.onclick = function (e) { if (e.target === p) panelKapat(); }; }
function panelKapat() { $('panel').hidden = true; D.duraklat = false; }
U.panel = panel; U.panelKapat = panelKapat;
function yaziAc() { L.fareBirak(); $('yaziForm').hidden = false; $('yazi').value = ''; $('yazi').focus(); }
$('yaziForm').onsubmit = function (e) { e.preventDefault(); var y = temiz($('yazi').value, 80); $('yaziForm').hidden = true; $('yazi').blur(); if (y) { balon(D.oyuncular.get(D.benId), y); yolla({ t: 'y', y: y }); } }; $('yazi').onkeydown = function (e) { if (e.key === 'Escape') { $('yaziForm').hidden = true; $('yazi').blur(); } e.stopPropagation(); }; $('yazi').onblur = function () { $('yaziForm').hidden = true; };
function hazirBas() { var u = bizim(); u.hz = !u.hz; L.hazir(D.benId, u.hz); if (u.hz) BVSes.cal('hazir'); $('hazirDg').setAttribute('aria-pressed', u.hz); yolla({ t: 'hz', v: u.hz }); uyeCiz(); }
function kamBas() { L.kameraSec(D.kam + 1); AYAR.kam = D.kam; kaydet(); L.fareBirak(); U.bildir('Kamera: ' + L.KAMERA[D.kam]); }
function secenek(ad, L_, su, sec) { var r = el('div', 'sr'), s = el('div', 'sc'); L_.forEach(function (q) { var b = el('button', '', q[1]); b.type = 'button'; b.setAttribute('aria-pressed', q[0] === su); b.onclick = function () { Array.from(s.children).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); sec(q[0]); BVSes.cal('tik'); kaydet(); }; s.appendChild(b); }); r.append(el('span', '', ad), s); return r; }
function surgu(ad, v, f) { var r = el('div', 'sr'), i = el('input'); i.type = 'range'; i.min = 0; i.max = 1; i.step = .02; i.value = v; i.setAttribute('aria-label', ad); i.oninput = function () { f(+i.value); kaydet(); }; r.append(el('span', '', ad), i); return r; }
function ayarAc() {
  var k = el('div', 'pk'), g = el('div', 'gr'), b = function (y, c, f) { var x = el('button', 'bas ' + c, y); x.type = 'button'; x.onclick = f; return x; }; k.append(el('h2', '', 'Ayarlar'), surgu('Oyun sesi', AYAR.ses, function (v) { AYAR.ses = v; BVSes.duzey(v); }), surgu('Ortam sesi', AYAR.ortam, function (v) { AYAR.ortam = v; U.ortamSes && U.ortamSes(v); }),
    secenek('Hayvan sesleri', [[true, 'Açık'], [false, 'Kapalı']], AYAR.hayvanSes, function (v) { AYAR.hayvanSes = BVSes.hayvan = v; }), secenek('Omuz atma', [[true, 'Açık'], [false, 'Kapalı']], AYAR.omuz, function (v) { AYAR.omuz = v; }), secenek('Görüntü', [['dusuk', 'Düşük'], ['orta', 'Orta'], ['yuksek', 'Yüksek']], AYAR.kalite, function (v) { AYAR.kalite = v; L.otoKalite = false; bvEk.sakla('kaliteElle', v); L.kaliteAyarla(v); }));
  k.appendChild(ekDugmesi());
  (U.ayarEk || []).forEach(function (f) { k.appendChild(f(secenek, surgu)); });
  g.append(b('Devam et', 'sari', panelKapat), b('Tam ekran', 'koyu', function () { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }), b('Masadan kalk', 'mer', function () { panelKapat(); U.cik(); })); var gd = guncelDugmesi(); if (gd) g.appendChild(gd); k.appendChild(g); panel(k);
}
function odaAc() { if (!U.bagli) { var k0 = el('div', 'pk'), g0 = el('div', 'gr'), b0 = el('button', 'bas sari', 'Oda kur'); b0.onclick = function () { panelKapat(); kur(); }; g0.appendChild(b0); k0.append(el('h2', '', 'Tek başınasın'), el('p', '', 'Oda kurunca arkadaşların kodu yazıp bu salona gelir.'), g0); panel(k0); return; }
  var k = el('div', 'pk'), g = el('div', 'gr'); k.append(el('h2', '', 'Oda kodu'), el('div', 'kod', U.kod)); var b = el('button', 'bas sari', 'Kodu kopyala'); b.type = 'button'; b.onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(U.kod) : Promise.reject()).then(function () { b.textContent = 'Kopyalandı'; }, function () { b.textContent = U.kod; }); }; g.append(b);
  var d=el('button','bas mavi','Daveti kopyala');d.type='button';
  d.onclick=async function(){var url='babavance://oda/'+U.kod;try{await navigator.clipboard.writeText(url);d.textContent='Davet kopyalandı'}catch(e){d.textContent=url;d.style.userSelect='text'}};
  g.append(d); var s = el('button', 'bas koyu', AYAR.oda === U.kod ? 'Bizim masa ✓' : 'Bizim masa yap'); s.type = 'button'; s.onclick = function () { AYAR.oda = U.kod; kaydet(); s.textContent = 'Bizim masa ✓'; U.bildir('Bu kod artık bizim masa', 'iyi'); }; g.append(s); k.appendChild(g); panel(k); }
[['odaDg', odaAc], ['oyunDg', oyunAc], ['hazirDg', hazirBas], ['hareketDg', hareketAc], ['sesDg', sesAc], ['tepkiDg', yaziAc], ['micDg', micDegis], ['kamDg', kamBas], ['ayarDg', ayarAc]].forEach(function (q) { $(q[0]).onclick = function () { BVSes.cal('tik'); this.blur(); q[1](); }; });
if(L.sakaKur)L.sakaKur(yolla,(t,r)=>U.bildir(t,r),()=>AYAR.omuz&&!U.oyunda);
L.tusBasildi = function (e) { if (L.sinema) return; if(!D.mod&&e.code==='KeyJ'){sesBas('saksafon');return} if(!D.mod&&e.code==='KeyH'&&L.sirtTus){L.sirtTus();return} var f = { Tab: oyunAc, KeyR: hazirBas, KeyB: hareketAc, KeyN: sesAc, KeyT: yaziAc, Enter: yaziAc, KeyM: micDegis, KeyV: kamBas, Escape: ayarAc }[e.code]; if (f) { e.preventDefault(); f(); return; } var i = '123456'.indexOf(e.key); if (i >= 0 && e.key) { var m = ['❤️', '👏', '😂', '😮', '🔥', '👎'][i]; L.ucur(D.benId, m); yolla({ t: 'uc', e: m }); } };
L.kolTus = function (n) { if (L.sinema) return; var f = { 3: hareketAc, 1: sesAc, 9: oyunAc, 8: ayarAc, 11: kamBas, 4: hazirBas }[n]; if (f) f(); };
addEventListener('keydown', function (e) { if (e.key !== 'Escape' && e.key !== 'Tab') return; if (!$('oyunlar').hidden) { if (e.key === 'Escape') { oyunKapat(); e.preventDefault(); } return; } if (e.key === 'Escape') { if (!$('cark').hidden) { U.carkKapat(); e.stopImmediatePropagation(); } else if (!$('panel').hidden && !$('panel').querySelector('.kural')) { panelKapat(); e.stopImmediatePropagation(); } } }, true);

/* ================= oyun menusu ================= */
var OYUN = window.BVOyunlar || [],
  oyuna = function (h) { if(h==='parti.html?oyun=ruhun')return OZEL.find(o=>o.href===h);var ad={'parti.html?oyun=nova':'Gece Filosu','parti.html?oyun=usta':'Bomba Ustası','parti.html?oyun=kaydir':'Drift Gecesi'}[h];if(typeof ad==='string')return {ad:ad,href:h,kisi:'1-8',online:true,alt:'Zincirleme patlat, yıldızları kap',em:'💣',a:'#ffb646',b:'#e85743'}; return OYUN.find(function (o) { return o.href === h; }) || OZEL.find(function (o) { return o.href === h; }); };
var OZEL = [{ href: 'parti.html', ad: 'Parti Kupası', alt: 'Bireysel veya takımlı kupa, 70 mini oyun.', kisi: '1-8 kişi', online: true, em: '🏆', a: '#ffd55c', b: '#ff9f3f' }, { href: 'parti.html?oyun=parkur', ad: 'Islak Parkur', alt: '3 kıyı · Teleferik, Fener Köprüsü ve Son Vapur.', kisi: '1-8 kişi', online: true, em: '🌊', a: '#7fe3d6', b: '#3aa5dc' },
  { href: 'saklan.html', ad: 'Saklambaç', alt: 'Eşyaya dönüş ya da dolaba saklan. Ebe 20 saniye sayar.', kisi: '1-8 kişi', online: true, em: '🔍', a: '#99e2c5', b: '#4cb8b4' },
  { href: 'kacis.html', ad: 'Kaçış Odası', alt: 'İpuçlarını paylaş, üç kapıyı birlikte aç.', kisi: '1-8 kişi', online: true, em: '🗝️', a: '#ffe6ac', b: '#d9a351' },
  { href: 'ic:bomba', ad: 'Kucağına Bomba', alt: 'Soruyu bil, fitil bitmeden başkasının kucağına fırlat.', kisi: '1-8 kişi', em: '💣', a: '#ffc49a', b: '#ff7d5e' },
  { href: 'ic:sandalye', ad: 'Müzikli Sandalye', alt: 'Müzik susunca otur. Son kalan sıradaki oyunu seçer.', kisi: '1-8 kişi', em: '🪑', a: '#d9c4ff', b: '#a184ee' }];
OZEL.push({href:'parti.html?oyun=ruhun',ad:'Ruh Düellosu',alt:'Köz, Dalga, Filiz • gizli seçimini yap',a:'#a281ff',b:'#fd6670',em:'🔮',online:true,kisi:'1-8 kişi'});
var BUYUK = ['parti.html', 'kadro.html', 'saklan.html', 'parti.html?oyun=parkur'], ANA = BUYUK.concat(['parti.html?oyun=ruhun', 'bombaci3d.html', 'kacis.html', 'okey3d.html', 'tavla3d.html', 'batak3d.html']);
var SAKLI = /^(reels|casino-yeni|futbol|okculuk3d|frekans|hangimiz-yeni|mahkeme)\.html$/, ONERILIR = OYUN.filter(function (o) { return !SAKLI.test(o.href); });
var hafta = ONERILIR.length ? ONERILIR[Math.floor(Date.now() / 6048e5) % ONERILIR.length] : null; U.haftanin = hafta;
function oylar() { var s = {}; U.uye.forEach(function (u) { if (u.oy) s[u.oy] = (s[u.oy] || 0) + 1; }); return s; }
var oyZ = 0; function oySay() { if (!$('oyunlar').hidden) menuCiz(); if (!U.host || !U.bagli || U.uye.size < 2) return; var s = oylar(), h = Object.keys(s)[0]; clearTimeout(oyZ); if (h && s[h] === U.uye.size) oyZ = setTimeout(function () { basla(h); }, 900); }
function oyVer(h) { var u = bizim(); if (!U.bagli || U.uye.size < 2 || U.secici === D.benId) { oyunKapat(); basla(h); return; } u.oy = u.oy === h ? null : h; BVSes.cal('tamam'); yolla({ t: 'oy', h: u.oy }); oySay(); }
var ara = ''; function oyunAc() { L.fareBirak(); D.duraklat = true; ara = ''; $('oyunlar').hidden = false; menuCiz(); BVSes.cal('ust'); } function oyunKapat() { $('oyunlar').hidden = true; D.duraklat = false; } U.oyunAc = oyunAc;
function menuCiz() {
  var m = $('oyunlar'), ka = m.scrollTop, s = oylar(), ben = bizim(), yaz = document.activeElement && document.activeElement.className === 'ara'; var hd = el('header'), a = el('input', 'ara'); a.placeholder = 'Oyun ara'; a.value = ara; a.setAttribute('aria-label', 'Oyun ara'); a.oninput = function () { ara = a.value; menuCiz(); };
  hd.append(el('h2', '', U.bagli && U.uye.size > 1 ? (U.secici === D.benId ? 'Seçme hakkı sende' : 'Oyunu oyla') : 'Ne oynuyoruz?'), a); var vo = vitrin('oyunlar', 4); if (vo) hd.insertBefore(vo, a); var enc = Object.keys(s).sort(function (x, y) { return s[y] - s[x]; })[0];
  if (enc && U.host && U.uye.size > 1) { var bs = el('button', 'bas sari', (oyuna(enc) || {}).ad + ' başlasın (' + s[enc] + ' oy)'); bs.type = 'button'; bs.onclick = function () { oyunKapat(); basla(enc); }; hd.appendChild(bs); } var kp = el('button', 'bas koyu kap', 'Salona dön'); kp.type = 'button'; kp.onclick = oyunKapat; hd.appendChild(kp);
  var r3 = el('div', 'pk7'), rst = { href: '?', ad: 'Bana bırak', alt: 'Kaç kişiyseniz ona uygun bir oyunu rastgele aç.', em: '🎲', a: '#ffb3c6', b: '#ff7d8e' }; OZEL.concat([rst]).filter(function(o){return ANA.indexOf(o.href)<0;}).filter(function(o){return !ara || (o.ad+' '+o.alt).toLocaleLowerCase('tr').includes(ara.toLocaleLowerCase('tr'));}).forEach(function (o) { var b = el('button'); b.type = 'button'; b.style.setProperty('--a', o.a); b.style.setProperty('--b', o.b); b.append(el('i', '', o.em), el('b', '', o.ad), el('span', '', o.alt)); b.title=o.alt; BVSunum.kart(b,o); if(o.kisi)b.append(el('small','',o.kisi)); if(ben && ben.oy===o.href)b.classList.add('benim'); if (s[o.href]) b.appendChild(rozet(s[o.href])); b.onclick = function () { oyVer(o.href === '?' ? rastgele() : o.href); }; r3.appendChild(b); });
  var g = el('div', 'og'), q = ara.toLocaleLowerCase('tr'), n = U.bagli ? U.uye.size : 1, uy = function (o) { var k = (o.kisi || '').match(/\d+/g) || [1, 8]; return n >= +k[0] && n <= +(k[1] || (/\+/.test(o.kisi) ? 20 : k[0])); };
  OYUN.filter(function (o) { return ANA.indexOf(o.href) < 0 && (!q || (o.ad + ' ' + o.alt).toLocaleLowerCase('tr').indexOf(q) >= 0); }).sort(function (x, y) { return (uy(y) - uy(x)) || ((s[y.href] || 0) - (s[x.href] || 0)); }).forEach(function (o) { var b = el('button', 'oy' + (ben && ben.oy === o.href ? ' benim' : '')); b.type = 'button'; b.style.setProperty('--c', o.c1 || '#2d7f86'); b.title=o.alt; if (!uy(o)) b.style.opacity = .79; var iw = el('span'); iw.innerHTML = window.BVIkon ? BVIkon(o.href, 70) : ''; BVSunum.kart(b,o); b.append(iw, el('b', '', o.ad), el('small', '', (o.kisi || '') + (o.kisi&&!o.kisi.includes('kişi')?' kişi':'') + (n > 1 ? (o.online ? ' · oda' : ' · herkes ayrı') : ''))); if (s[o.href]) b.appendChild(rozet(s[o.href])); if (hafta && o.href === hafta.href) b.appendChild(el('span', 'gun', '⭐')); b.onmouseenter = function () { BVSes.cal('ust', .5); }; b.onclick = function () { oyVer(o.href); }; g.appendChild(b); });
  var an = el('div', 'ana');   // ana oyunlar: kocaman kartlar
  ANA.forEach(function (h) { if(h==='bombaci3d.html'&&n>1)h='parti.html?oyun=usta'; var o = oyuna(h); if (!o || (q && (o.ad + ' ' + o.alt).toLocaleLowerCase('tr').indexOf(q) < 0)) return; var b = el('button', ben && ben.oy === o.href ? 'benim' : ''); if (BUYUK.indexOf(h) >= 0) b.classList.add('buyuk'); b.type = 'button'; b.title = o.alt; b.dataset.oyun=h; b.style.setProperty('--a', o.a || o.c1); b.style.setProperty('--b', o.b || o.c2); var i = el('i', '', o.em || ''); if (!o.em && window.BVIkon) i.innerHTML = BVIkon(o.href, 120); b.append(i, el('b', '', o.ad), el('span', '', o.alt)); var et = el('small'); et.append(el('u', '', String(o.kisi || '1-8').replace(' kişi', '') + ' kişi'), el('u', 'oyna', U.bagli && U.uye.size > 1 && U.secici !== D.benId ? 'Oyla' : 'Oyna ▶')); b.appendChild(et); if (s[o.href]) b.appendChild(rozet(s[o.href])); b.onmouseenter = function () { BVSes.cal('ust', .5); }; b.onclick = function () { oyVer(o.href); }; an.appendChild(b); });
  m.replaceChildren(hd, an, el('h3', 'diger', 'Diğer oyunlar'), r3, g); m.scrollTop = ka; if (yaz) { a.focus(); a.setSelectionRange(ara.length, ara.length); } } function rozet(n) { return el('em', '', n+' oy'); }
function rastgele() { var n = U.uye.size, L_ = ONERILIR.filter(function (o) { var k = (o.kisi || '').match(/\d+/g) || [1, 8]; return n >= +k[0] && n <= (n < 2 ? +(k[1] || 20) : enCok(o)) && (n < 2 || o.online); }); return (L_[Math.random() * L_.length | 0] || ONERILIR[0]).href; }

/* ================= oyun acma ve donus ================= */
function enCok(o) { var k = (o && o.kisi || '').match(/\d+/g); return !k || /\+/.test(o.kisi) ? 8 : +k[k.length - 1]; }
function basla(h) { if (!h || U.oyunda) return; var bo = oyuna(h); if (bo && bo.online && U.bagli && U.uye.size > enCok(bo)) { U.bildir(bo.ad + ' en fazla ' + enCok(bo) + ' kişilik', 'kotu'); return; } U.secici = null; U.sonOyun = h; U.uye.forEach(function (u) { u.oy = null; }); yolla({ t: 'bs', h: h, kisi: U.uye.size }); baslatYerel(h, U.uye.size); }
U.basla = basla; U.makine = function(id){var h='parti.html?oyun='+id;if(!oyuna(h))return;oyVer(h);if(!U.oyunda&&U.bagli)U.bildir(oyuna(h).ad+' · '+(bizim().oy?'oy verdin':'oyunu geri aldın'),'altin')};
var gec = function (a, b, ms, f) { var t0 = performance.now(); (function k() { var u = Math.min(1, (performance.now() - t0) / ms), e = u * u * (3 - 2 * u); $('gecis').style.setProperty('--k', (a + (b - a) * e) + '%'); if (u < 1) requestAnimationFrame(k); else if (f) f(); })(); };
$('cerceve').addEventListener('load',function(){
  if(!U.oyunda)return;
  const doc=this.contentDocument;
  if(!doc||doc.location.origin!==location.origin)return;
  if(doc.location.pathname==='/index.html'){don();return}
  doc.addEventListener('keydown',hataTusu,true);
  if(!/kacis\.html$/.test(doc.location.pathname))doc.addEventListener('keydown',function(e){if(e.code!=='Escape'||!U.oyunda||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;e.preventDefault();e.stopImmediatePropagation();menuAc()},true);
  doc.addEventListener('pointerlockchange',function(){if(!om.hidden)kilitBirak()});
  doc.addEventListener('click',function(e){
    const a=e.target.closest('a[href]');if(!a||a.origin!==location.origin||a.pathname!=='/index.html')return;
    e.preventDefault();e.stopPropagation();don()
  },true);
});
function baslatYerel(h, kisi) {
  if(U.bagli&&oyuna(h))masaBildirim(oyuna(h).ad+' başlıyor');
  /* salonun içinde oynananlar: herkesin ekranında aynı mini oyun açılır, seçen kişi kurar */
  if (h.indexOf('ic:') === 0) { var X = window.BVMini && BVMini.oyunlar && BVMini.oyunlar[h.slice(3)]; if (!X || U.oyunda) return; if (!$('oyunlar').hidden) oyunKapat(); panelKapat(); L.fareBirak(); U.uye.forEach(function (u) { u.oy = null; u.hz = false; L.hazir(u.id, false); }); $('hazirDg').setAttribute('aria-pressed', false); U.bildir(oyuna(h).ad + ' açılıyor', 'altin'); setTimeout(function () { Object.keys(BVMini.oyunlar).forEach(function (k) { var y = BVMini.oyunlar[k]; if (y !== X && y.acik) y.cik(); }); X.ac(); }, U.host ? 200 : 900); return; }
  if (!oyuna(h) || U.oyunda) return; var o = oyuna(h); om.hidden = true; U.oyunda = h; U.oyunKisi = kisi || U.uye.size; U.acilis = (U.acilis || 0) + 1; U.sonuc = null; if (!$('oyunlar').hidden) oyunKapat(); panelKapat(); L.fareBirak(); D.duraklat = true; BVSes.cal('portal'); U.uye.forEach(function (u) { u.oy = null; u.hz = false; L.hazir(u.id, false); }); $('hazirDg').setAttribute('aria-pressed', false); U.bildir(o.ad + ' açılıyor', 'altin');
  gec(120, 0, 700, function () { L.durdur = true; U.ortamSes && U.ortamSes(0); document.body.classList.add('oyunda'); var u = h; if (o.online && U.bagli) u += (h.indexOf('?') < 0 ? '?' : '&') + 'oda=' + U.kod + '&rol=' + (U.host ? 'host' : 'katil') + '&ad=' + encodeURIComponent(AYAR.ad) + '&kisi=' + (kisi || U.uye.size) + '&hayvan=' + hayvan(); else if (/^(parti|kadro|dilucu|okey3d|saklan|kacis)/.test(h)) u += (h.indexOf('?') < 0 ? '?' : '&') + 'ad=' + encodeURIComponent(AYAR.ad) + '&hayvan=' + hayvan(); $('cerceve').src = u; $('sahne').hidden = false; setTimeout(function () { gec(0, 150, 600); }, 500); var b = bizim(); b.oyunda = true; yolla({ t: 'od', v: 1 }); });
}
addEventListener('message', function (e) { if (e.source !== $('cerceve').contentWindow || !e.data) return; if (e.data.type === 'bv_finish' && U.oyunda) { U.sonuc = { oyun: U.oyunda, kazandi: !!e.data.win, puan: Number(e.data.score) || 0 }; if (window.BVIler) { BVIler.oyunBitti({ oyun: U.oyunda, kazandi: U.sonuc.kazandi, puan: U.sonuc.puan }); if (hafta && hafta.href === U.oyunda) BVIler.coin(25, 'Haftanın oyunu'); } yolla({ t: 'sn', o: U.oyunda, k: U.sonuc.kazandi ? 1 : 0, p: U.sonuc.puan }); sonucGeldi(D.benId, { o: U.oyunda, k: U.sonuc.kazandi ? 1 : 0 }); } else if (e.data.type === 'bv_salon') don(); else if(e.data.type==='bv_oda'&&U.oyunda){don();setTimeout(odaAc,700)} });
/* guncellemeleri denetle: yalniz uygulamada (kabuk varsa) */
function guncelDugmesi() {
  if (!window.bvKabuk) return null;
  var x = el('button', 'bas koyu', U.yeniSurum ? 'Yeni sürümü yükle' : 'Güncellemeleri denetle'), emin = false; x.type = 'button';
  x.onclick = function () {
    BVSes.cal('tik');
    if (U.yeniSurum) { if (U.bagli && U.uye.size > 1 && !emin) { emin = true; x.textContent = 'Oda kapanır, yine de yükle'; return; } x.disabled = true; window.bvKabuk.yukle(); return; }
    x.disabled = true; x.textContent = 'Denetleniyor…';
    window.bvKabuk.denetle().then(function (s) { x.disabled = false; U.yeniSurum = s === 'hazir'; x.textContent = s === 'hazir' ? 'Yeni sürümü yükle' : s === 'guncel' ? 'Güncel ✓' : 'Denetlenemedi, tekrar dene'; }, function () { x.disabled = false; x.textContent = 'Denetlenemedi, tekrar dene'; });
  };
  return x;
}
/* oyun acilinca bir kez denetle; yeni surum varsa sor */
if (window.bvKabuk && window.bvKabuk.denetle) setTimeout(function () {
  window.bvKabuk.denetle().then(function (s) {
    if (s !== 'hazir' || U.oyunda) return; U.yeniSurum = true;
    var k = document.createElement('div'); k.style.cssText = 'position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:#0b1821cc';
    k.innerHTML = '<div style="background:#fff8e8;border:6px solid #fff;border-radius:34px;box-shadow:0 12px 0 #0006;padding:28px 36px;text-align:center;color:#23304a;font:800 18px Nunito,sans-serif;max-width:90vw"><div style="font:800 38px \'Baloo 2\',Nunito,sans-serif;color:#4f348a">Yeni sürüm var!</div><p>Kurulum gerekmez, birkaç saniye sürer.</p><button type="button" style="border:5px solid #fff;border-radius:24px;background:linear-gradient(160deg,#2fc7a0,#128a80);color:#fff;font:800 26px \'Baloo 2\',Nunito,sans-serif;padding:14px 40px;box-shadow:0 7px 0 #0004;cursor:pointer">Güncelle</button> <button type="button" style="border:0;background:none;color:#667;font:800 16px Nunito,sans-serif;margin-left:14px;cursor:pointer">Sonra</button></div>';
    var d = k.querySelectorAll('button'); d[0].onclick = function () { d[0].disabled = true; window.bvKabuk.yukle(); }; d[1].onclick = function () { k.remove(); };
    document.body.appendChild(k);
  }, function () { });
}, 2500);
/* hata bildir: once menu gizlenip goruntu alinir, sonra not yazilir (yalniz uygulamada) */
/* "Hata bildir": salonda, menülerde ve oyunun içinde hep görünür (yalnız uygulamada). Kısayol F8. */
var hataKat = null, hataDg = null, hataBekle = false;
function hataKapat() { if (!hataKat || hataKat.hidden) return; hataKat.hidden = true; if (U.oyunda && om.hidden) try { $('cerceve').contentWindow.focus(); } catch (e) { } }
function hataAc() {
  if (!hataDg || hataBekle || !hataKat.hidden) return; hataBekle = true;
  var oyun = U.oyunda ? (oyuna(U.oyunda) || {}).ad || U.oyunda : 'Salon';
  kilitBirak(); L.fareBirak(); hataDg.style.visibility = 'hidden';
  setTimeout(function () { window.bvKabuk.yakala().then(ac, function () { ac(false); }); }, 120);
  function ac(var_) {
    hataBekle = false; hataDg.style.visibility = '';
    var k = el('div', 'pk'), t = el('textarea'), d = el('p', '', var_ ? 'Ekran görüntüsü alındı.' : 'Ekran görüntüsü alınamadı.'); t.rows = 5; t.maxLength = 2000; t.placeholder = 'Ne oldu ya da ne değişsin? Yaz.'; t.setAttribute('aria-label', 'Not'); t.style.cssText = 'width:100%;box-sizing:border-box;border:0;border-radius:14px;padding:10px 12px;font:700 15px var(--fb,system-ui);resize:none';
    t.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') hataKapat(); }); t.addEventListener('keyup', function (e) { e.stopPropagation(); });
    var b = el('button', 'bas sari', 'Kaydet'), kl = el('button', 'bas koyu', 'Klasörü aç'), g = el('button', 'bas mer', 'Kapat'); b.type = kl.type = g.type = 'button';
    b.onclick = function () { b.disabled = true; window.bvKabuk.kaydet({ oyun: oyun, kisi: U.uye.size, surum: U.surum, not: t.value }).then(function (ok) { d.textContent = ok ? 'Kaydedildi. Bu bilgisayarda duruyor.' : 'Kaydedilemedi.'; b.disabled = ok; }); };
    kl.onclick = function () { window.bvKabuk.klasor(); }; g.onclick = hataKapat;
    k.append(el('h2', '', 'Hata bildir'), d, t, b, kl, g); hataKat.replaceChildren(k); hataKat.hidden = false; t.focus();
  }
}
function hataTusu(e) { if (e.code === 'F8') { e.preventDefault(); hataAc(); } }
function hataKur() {
  if (!window.bvKabuk || !window.bvKabuk.kaydet) return;
  hataKat = el('div'); hataKat.id = 'hataKat'; hataKat.hidden = true; hataKat.style.cssText = 'position:fixed;inset:0;z-index:9600;display:grid;place-items:center;background:rgba(6,18,22,.6)'; hataKat.className = 'hata-kat';
  hataDg = el('button', '', '🐞 Hata bildir · F8'); hataDg.type = 'button'; hataDg.style.cssText = 'position:fixed;left:0;top:40%;writing-mode:vertical-rl;rotate:180deg;z-index:9500;border:3px solid #fff;border-radius:99px;padding:14px 9px;font:900 15px var(--fb,system-ui);background:linear-gradient(#ff5ac8,#ff5a2e);color:#fff;text-shadow:0 1px 2px #0009;box-shadow:0 0 18px #ff5a7a,0 4px 12px rgba(0,0,0,.45);cursor:pointer';
  hataDg.onclick = function () { BVSes.cal('tik'); hataDg.blur(); hataAc(); };
  var gizli = document.createElement('style'); gizli.textContent = '#hataKat[hidden]{display:none!important}#hataKat .pk{width:min(420px,92vw)}'; document.head.appendChild(gizli);
  document.body.append(hataDg, hataKat); addEventListener('keydown', hataTusu, true);
}
/* oyun icinden menu: dugme ya da Esc */
var om = el('div'); om.id = 'omenu'; om.hidden = true; $('sahne').appendChild(om);
hataKur();
function menuKapat() { if (om.hidden) return; om.hidden = true; try { $('cerceve').contentWindow.focus(); } catch (e) { } }
function kilitBirak() { try { var d = $('cerceve').contentDocument; if (d && d.pointerLockElement) d.exitPointerLock(); } catch (e) { } }
function menuAcik() { return typeof om !== 'undefined' && om && !om.hidden; }
function menuAc() {
  if (!U.oyunda) return; if (!om.hidden) { menuKapat(); return; }
  var k = el('div', 'pk'), kurucu = !U.bagli || U.host, o = oyuna(U.oyunda), b = function (y, c, f) { var x = el('button', 'bas ' + c, y); x.type = 'button'; x.onclick = function () { BVSes.cal('tik'); f(); }; k.appendChild(x); return x; };
  k.appendChild(el('h2', '', o ? o.ad : 'Menü'));
  var ilk = b('Devam et', 'sari', menuKapat);
  if (kurucu) { b('Oyunun menüsüne dön', 'mavi', bastan); b('Başka oyun seç', 'koyu', function () { don(); setTimeout(oyunAc, 1000); }); }
  b('Salona dön', 'mer', don);
  k.appendChild(ekDugmesi());
  var gd = guncelDugmesi(); if (gd) k.appendChild(gd);
  if (U.bagli && U.uye.size > 1) k.appendChild(el('p', '', kurucu ? 'Seçtiğin herkes için geçerli' : 'Yalnız sen dönersin'));
  var vt = vitrin('oyunici', 4); if (vt) k.prepend(vt);
  om.replaceChildren(k); om.hidden = false; kilitBirak(); ilk.focus({ preventScroll: true });
}
function bastan() {   // ayni oyunu kendi giris ekranindan acar
  var h = U.oyunda, o = oyuna(h); if (!h) return; if (o && o.online && U.bagli && U.uye.size > enCok(o)) { U.bildir(o.ad + ' en fazla ' + enCok(o) + ' kişilik', 'kotu'); return; }
  om.hidden = true; U.oyunda = null; U.sonuc = null; $('cerceve').src = 'about:blank'; setTimeout(function () { basla(h); }, 1200);
}
addEventListener('keydown', function (e) { if (e.code === 'Escape' && U.oyunda) { e.preventDefault(); e.stopImmediatePropagation(); menuAc(); } }, true);
$('donDg').onclick = function () { this.blur(); menuAc(); }; U.don = don;
function don() {
  if (!U.oyunda) return; om.hidden = true; var s = U.sonuc, o0 = oyuna(U.oyunda); if (U.host && o0 && o0.online) yolla({ t: 'bitti', h: U.oyunda }); U.oyunda = null; gec(120, 0, 450, function () {
    $('cerceve').src = 'about:blank'; $('sahne').hidden = true; document.body.classList.remove('oyunda'); L.durdur = false; D.duraklat = false; U.ortamSes && U.ortamSes(AYAR.ortam); var o = D.oyuncular.get(D.benId), b = bizim(); b.oyunda = false; yolla({ t: 'od', v: 0 }); if (o) { if (o.oturdu != null) L.kalk(); var x = L.KAPI[2] + (Math.random() - .5) * 1.6; o.pos.set(x, .06, -5.3); o.hiz.set(0, 0, 0); o.yon = 0; L.km.yaw = Math.PI + .25; L.km.h.copy(o.pos); }
    gec(0, 150, 700); setTimeout(function () { if (s) { var k = s.kazandi ? 'sevin' : 'uzul'; L.oyna(D.benId, k, { tek: true }); yolla({ t: 'k', k: k }); BVSes.cal(s.kazandi ? 'hazir' : 'trombon', .7); } }, 500); (U.dondu || []).forEach(function (f) { f(s); });
  });
}
/* masa hafizasi: kim kimi kac kere yendi */
var tur = { o: '', k: {} };
function sonucGeldi(id, m) { var u = U.uye.get(id); if (!u) return; if (tur.o !== m.o || tur.k[id] != null) tur = { o: m.o, k: {} }; tur.k[id] = m.k; var H = ls.al('bv_masa', {}); for (var x in tur.k) if (x !== id && tur.k[x] !== m.k) { var v = U.uye.get(x); if (!v || v.ad === u.ad) continue; var a = m.k ? u.ad : v.ad, b = m.k ? v.ad : u.ad, k = [a, b].sort().join('|'); H[k] = H[k] || {}; H[k][a] = (H[k][a] || 0) + 1; H[k][b] = H[k][b] || 0; } if (m.k) { H['#' + u.ad] = (H['#' + u.ad] || 0) + 1; H.son = u.ad; } ls.yaz('bv_masa', H); (U.hafizaDegisti || []).forEach(function (f) { f(H); }); }
U.hafiza = function () { return ls.al('bv_masa', {}); };
/* portallar: cogunluk kapidaysa geri sayim */
var KAP = [], gs = { i: -1, t: 0, n: 0 };
function kapilariKur() { KAP = [OZEL[0], OZEL[1], hafta, oyuna('kadro.html'), oyuna('okey3d.html') || OYUN[4]].filter(Boolean); KAP.forEach(function (o, i) { var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d'), koy = function () { L.kapiAyarla(i, { href: o.href, ad: o.ad, kisi: o.kisi, ikon: c, altin: o === hafta }); }; if(BVSunum.kapi(c,o)){koy();return;} if (o.em) { x.font = '170px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.em, 128, 140); koy(); } else { var im = new Image(); im.onload = function () { x.drawImage(im, 18, 18, 220, 220); koy(); }; im.onerror = koy; var v = window.BVIkon ? BVIkon(o.href, 220) : ''; if (v && v.indexOf('xmlns') < 0) v = v.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'); im.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(v); } }); }
L.herKare(function (dt) {
  if (!D.hazir || L.sinema || U.oyunda) return; var ci = -1, ne = 0; for (var i = 0; i < KAP.length; i++) { var n = 0; D.oyuncular.forEach(function (o) { if (!o.bot && Math.abs(o.pos.x - L.KAPI[i]) < .95 && o.pos.z < -5.55 && o.pos.y < 1.5) n++; }); if (n > ne) { ne = n; ci = i; } }
  if (!U.host) return; var ger = Math.floor(D.oyuncular.size / 2) + 1; if (ci < 0 || ne < ger) { gs.i = -1; gs.t = 0; return; } if (gs.i !== ci) { gs.i = ci; gs.t = 3.2; gs.n = 4; } gs.t -= dt; var s = Math.ceil(gs.t); if (s < gs.n && s > 0) { gs.n = s; geriSay(s, KAP[ci].ad); yolla({ t: 'gs', n: s, ad: KAP[ci].ad }); } if (gs.t <= 0) { gs.i = -1; basla(KAP[ci].href); }
});
function geriSay(n, ad) { U.bildir(temiz(ad, 30) + ' · ' + n, 'iyi'); BVSes.cal('tik'); }
addEventListener('bv-secim-hakki', function (e) { var d = e.detail; U.secici = d.id; U.bildir(temiz(d.ad) + ' oyunu seçiyor', 'altin'); if (d.id === D.benId) setTimeout(oyunAc, 1600); });

/* ================= menülerde 3D hayvanlar ================= */
/* Odadakilerin hayvanları (maskot.js); eksik yer diğer hayvanlarla dolar. */
var VIT = null, vitKap = {};
function vitrin(yer, adet, liste) {
  if (VIT === null) VIT = (window.BVMaskot && BVMaskot({ boy: 320, tam: true })) || false; if (!VIT) return null;
  var h = liste ? liste.slice(0, 8) : [hayvan()]; if (!liste) U.uye.forEach(function (u, id) { if (id !== D.benId && u.h && h.length < 8) h.push(u.h); });
  HAZIRLAR.forEach(function (x) { if (h.length < adet && h.indexOf(x) < 0) h.push(x); });
  var k = vitKap[yer] || (vitKap[yer] = el('div', 'vit vit-' + yer)), orta = (h.length - 1) / 2;
  k.replaceChildren.apply(k, h.map(function (ad, i) { var id = yer + i, c = VIT.koy(id, ad, (orta - i) * .16); c.onclick = function () { VIT.tepki(id, 'sevin'); BVSes.cal(ad, .5); };
    if (!c.bvKip) { c.bvKip = 1; c.addEventListener('bv-kipirda', function () { VIT.tepki(id, ['selam', 'sevin', 'alkis', 'zipla'][Math.random() * 4 | 0]); }); } return c; }));
  return k;
}
/* salon içi oyunların bekleme ve sonuç kartları da kullanır (mini-ortak.js) */
U.vitrin = function (yer, liste) { return vitrin(yer, 0, liste); };
/* arada biri el sallar, sevinir */
setInterval(function () {
  if (!VIT || document.hidden) return; var c = Array.from(document.querySelectorAll('.vit canvas')).filter(function (x) { return x.offsetParent; }); if (!c.length) return;
  c[Math.random() * c.length | 0].dispatchEvent(new CustomEvent('bv-kipirda'));
}, 1700);

/* ================= giris ================= */
var gelen = 0, HL = [];
addEventListener('bv-davet',function(e){
  var kod=e.detail;if(typeof kod!=='string'||!/^\d{4}$/.test(kod))return;
  $('gKod').value=kod;
  if(!$('giris').hidden||!D.hazir){$('gDurum').textContent='Oda daveti · '+kod;return}
  if(U.bagli||U.oyunda){U.bildir('Oda daveti · '+kod,'altin');masaBildirim('Oda daveti · '+kod);return}
  var k=el('div','pk'),b=el('button','bas sari','Katıl');
  b.onclick=function(){panelKapat();odayaGir(kod,false)};
  k.append(el('h2','','Oda daveti'),el('div','kod',kod),b);panel(k)
});
function girisAc() {
  document.body.classList.add('giriste'); $('giris').hidden = false; $('gAd').value = AYAR.ad; var ilk=D.t;
  L.sinema=function(t){
    var u=Math.max(0,t-ilk),az=matchMedia('(prefers-reduced-motion:reduce)').matches;
    var gir=az?0:Math.exp(-1.55*u),yan=az?0:Math.sin(u*.32)*.29;
    return {p:[-.28+yan,1.48+.68*gir,8.36-.41*gir],h:[-.88,1.04+.16*gir,11.87],fov:innerWidth<740?50:42+gir*6,hizli:true}
  };
  if (AYAR.oda && !$('gBizim')) { var b = el('button', 'bas mavi', 'Bizim masa · ' + AYAR.oda); b.type = 'button'; b.id = 'gBizim'; b.onclick = function () { odayaGir(AYAR.oda, true); }; $('gKur').after(b); }
  var o = D.oyuncular.get(D.benId); o.pos.set(-.19,.03,11.89);o.yon=Math.PI+.07; hvCiz();
}
function hvCiz() { var h = hayvan(); $('hAd').textContent = NOT[h][0]; $('hNot').textContent = (HAZIRLAR.indexOf(h)+1)+' / '+HAZIRLAR.length+'  ·  '+NOT[h][1]; $('hSol').disabled = $('hSag').disabled = HAZIRLAR.length < 2; $('hSol').style.opacity = $('hSag').style.opacity = HAZIRLAR.length < 2 ? .25 : 1; }
function hvSec(y) { var i = (HAZIRLAR.indexOf(hayvan()) + y + HAZIRLAR.length) % HAZIRLAR.length; BVIler.hayvan(HAZIRLAR[i]); L.gorunum(D.benId, HAZIRLAR[i], BVIler.giyili()); hvCiz(); BVSes.cal(HAZIRLAR[i], .7); setTimeout(function () { L.oyna(D.benId, 'selam', { tek: true }); }, 350); }
$('hSol').onclick = function () { hvSec(-1); }; $('hSag').onclick = function () { hvSec(1); };
function adYaz() { try { if (AYAR.ad) localStorage.setItem('dc_name', AYAR.ad); } catch (e) { } }   // profil (ilerleme.js) adı buradan okur
adYaz();
function adAl() { var a = temiz($('gAd').value); if (!a) { $('gDurum').textContent = 'Önce adını yaz.'; $('gAd').focus(); return false; } AYAR.ad = a; kaydet(); adYaz(); L.adDegis(D.benId, a); var u = bizim(); if (u) u.ad = a; uyeCiz(); BVSes.ac(); BVSes.duzey(AYAR.ses); return true; }
$('gKur').onclick = function () { if (adAl()) kur(); }; $('gTek').onclick = function () { if (adAl()) salonaGir(); }; $('gKat').onsubmit = function (e) { e.preventDefault(); var k = $('gKod').value.replace(/\D/g, ''); if (!adAl()) return; if (k.length !== 4) { $('gDurum').textContent = 'Kod 4 haneli olmalı.'; $('gKod').focus(); return; } odayaGir(k, false); };
function kilit(v) { ['gKur', 'gTek', 'gBizim'].forEach(function (i) { if ($(i)) $(i).disabled = v; }); }
function kur() { if (deneniyor) return; var dn = 0; $('gDurum').textContent = 'Masa kuruluyor'; kilit(true); (function d() { hostAc(String(1000 + Math.random() * 9000 | 0), function () { kilit(false); odaKuruldu(); }, function (e) { if (e || ++dn > 6) { kilit(false); $('gDurum').textContent = 'Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.'; if ($('giris').hidden) U.bildir('Oda kurulamadı', 'kotu'); } else d(); }); })(); }
function odayaGir(k, kurulsun) { if (!adAl()) return; $('gDurum').textContent = 'Masaya oturuluyor'; kilit(true); var r = donusOku(), donus = !!(r && r.kod === k && r.ad === AYAR.ad); katil(k, function (m) { kilit(false); odaKuruldu(); if (donus) oyunaDon(m); }, function (y) { if (!y && kurulsun) { hostAc(k, function () { kilit(false); odaKuruldu(); }, function () { kilit(false); $('gDurum').textContent = 'Masa açılamadı, tekrar dene.'; }); return; } kilit(false); $('gDurum').textContent = y || 'Bu kodla açık masa yok.'; }, donus); }
function odaKuruldu(tasima) { donusKopuk = false; donusYaz(); $('gDurum').textContent = ''; if (window.BVMuzik && BVMuzik.uyeDegisti) BVMuzik.uyeDegisti(); uyeCiz(); if (!tasima) { if (!$('giris').hidden) salonaGir(); else U.bildir('Oda kuruldu: ' + U.kod, 'altin'); } }
function salonaGir() {
  var o = D.oyuncular.get(D.benId); $('giris').hidden = true; document.body.classList.remove('giriste'); L.sinema = null; o.pos.set(-.55, 0, 11.88); o.yon = 0; o.hiz.set(0, 0, 0); L.km.yaw = Math.PI; L.km.hed=3.25; L.kameraSec(AYAR.kam == null ? 1 : AYAR.kam); L.km.h.set(-.55, 1.3, 11.88); D.giris.oto = 0; BVSes.cal('geldi'); L.oyna(D.benId, 'selam', { tek: true }); yolla({ t: 'k', k: 'selam' }); if (U.bagli) U.bildir('Oda kodu: ' + U.kod, 'altin'); setTimeout(function () { $('yurut').classList.add('bit'); }, 16000); (U.girildi || []).forEach(function (f) { f(); });
}
/* arkadaş listesi için: kodla katılma, lobideyken ad değiştirme, oyun adı */
U.peerAyar = PO; window.BVOyunAdi = function (h) { var o = oyuna(h); return o ? o.ad : 'Oyunda'; };
U.katilKod = function (k) { if (!/^\d{4}$/.test(k) || U.oyunda || k === U.kod) return; if (U.bagli) { try { sessionStorage.setItem('bv_katil', k); } catch (e) { } U.cik(); return; } if (!$('gAd').value) $('gAd').value = AYAR.ad || (window.BVArkadas && BVArkadas.nick()) || 'Misafir'; odayaGir(k, false); };
U.adDegistir = function (a) { a = temiz(a); if (!a) return; $('gAd').value = a; AYAR.ad = a; kaydet(); adYaz(); L.adDegis(D.benId, a); var u = bizim(); if (u) { u.ad = a; u.ark = profil().ark; } uyeCiz(); yolla({ t: 'pr', p: profil() }); };
U.nadirDuyur = function (ad, n) { if (U.bagli) yolla({ t: 'nd', ad: String(ad || ''), n: n }); };
function tekBasina() { U.bagli = false; U.host = true; U.kod = ''; peer = null; uyeCiz(); }
U.cik = function () { U.cikiyor = true; donusSil(); try { if (peer) peer.destroy(); } catch (e) { } location.reload(); };
addEventListener('beforeunload', function () { try { if (peer) peer.destroy(); } catch (e) { } });

/* ================= acilis ================= */
var cb = document.querySelector('.cubuk i'), yz = 8, yi = setInterval(function () { yz += (92 - yz) * .06; cb.style.width = yz + '%'; }, 120);
BVSes.hayvan = AYAR.hayvanSes; D.kam = 1;
L.kur({ tuval: $('tuval'), katman: $('katman'), kalite: AYAR.kalite }).then(function () {
  L.oyuncuEkle({ id: 'ben', ad: AYAR.ad || 'Sen', hayvan: hayvan(), giyili: window.BVIler ? BVIler.giyili() : null, pos: [1.75, .03, 2.95] }); D.benId = 'ben'; uyeKoy('ben', profil()); kapilariKur(); girisAc(); var kk_ = null; try { kk_ = sessionStorage.getItem('bv_katil'); sessionStorage.removeItem('bv_katil'); } catch (e) { } if (kk_) setTimeout(function () { U.katilKod(kk_); }, 600);
  Promise.all(['boga', 'kopek', 'kedi', 'tilki', 'baykus', 'dinozor', 'maymun', 'tavsan', 'penguen', 'kapibara', 'kartal', 'kurbaga', 'kizilpanda'].map(function (h) { return fetch('lobi/hayvan/' + h + '.glb', { method: 'HEAD' }).then(function (r) { return r.ok ? h : null; }, function () { return null; }); })).then(function (L_) { HAZIRLAR = ['ayi'].concat(L_.filter(Boolean)); U.hayvanlar = HAZIRLAR; hvCiz(); });
  if (window.BVMuzik && BVMuzik.baglan) BVMuzik.baglan({ benId: function () { return D.benId; }, ben: function () { return AYAR.ad; }, host: function () { return U.host; }, hostId: hostKim, uyeler: function () { return Array.from(U.uye.keys()); }, kisi: function () { return U.uye.size; }, yolla: function (m) { yolla({ t: 'mz', d: m }); }, olay: function (a, v) { if (a === 'ekleyen') D.oyuncular.forEach(function (o) { o.salla = o.id === v.id; }); else if (a === 'begenmedi') { L.ucur(v.id, '🤢'); L.oyna(v.id, 'uzul', { tek: true }); } } });
  if (window.BVIler) { BVIler.olay(function (ad) { var o = D.oyuncular.get(D.benId); if (/giyili|degisti|hayvan/.test(String(ad && ad.tur || ad))) { L.gorunum(D.benId, hayvan(), BVIler.giyili()); var u = bizim(); if (u) { u.g = BVIler.giyili(); u.h = hayvan(); } yolla({ t: 'pr', p: profil() }); } }); BVIler.ag.arkadaslar = function () { return Array.from(U.uye.values()).filter(function (u) { return u.id !== D.benId; }).map(function (u) { return { id: u.id, ad: u.ad }; }); }; BVIler.ag.gonder = function (k, p) { yolla({ t: 'hd', k: k, p: p }); }; }
  if (window.BVMarket) try { BVMarket.dugme($('marketYer')); } catch (e) { console.warn(e); }
  clearInterval(yi); cb.style.width = '100%'; setTimeout(function () { $('yuklenme').classList.add('bit'); document.body.classList.remove('yukle'); }, 350); U.acildi = true;
}, function (e) { console.error(e); document.querySelector('#yuklenme p').textContent = 'Salon yüklenemedi, uygulamayı kapatıp aç.'; });
})();
