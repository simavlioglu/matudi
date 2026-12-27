/* Mola, kopma ve geri dönüş. Oyunun kendi zamanlayıcıları durdurulabilir olsun diye kadro kodundan ÖNCE yüklenir.
   Yalnız kadro dosyalarının kurduğu setTimeout'lar durur; bağlantı (PeerJS) zamanlayıcıları çalışmaya devam eder. */
(() => {
  const kur = window.setTimeout.bind(window), sil = window.clearTimeout.bind(window), T = new Map(); let no = 1e9, durdu = false;
  const calistir = (id, t) => { t.at = Date.now(); t.h = kur(() => { T.delete(id); t.f(...t.a); }, t.kalan); };
  window.setTimeout = (f, ms, ...a) => {
    if (typeof f !== 'function' || !/kadro/.test((new Error().stack || '').split('\n')[2] || '')) return kur(f, ms, ...a);
    const id = ++no, t = { f, a, kalan: Math.max(0, Number(ms) || 0) }; T.set(id, t); if (!durdu) calistir(id, t); return id;
  };
  window.clearTimeout = id => { const t = T.get(id); if (t) { sil(t.h); T.delete(id); } else sil(id); };
  const saat = {
    dur() { if (durdu) return; durdu = true; T.forEach(t => { sil(t.h); t.kalan = Math.max(0, t.kalan - (Date.now() - t.at)); }); },
    devam() { if (!durdu) return; durdu = false; T.forEach((t, id) => calistir(id, t)); }
  };

  const kurucuda = () => typeof H !== 'undefined' && H && typeof host === 'function' && host();
  const durum = () => kurucuda() ? H.acik : typeof S === 'function' ? S() : null;
  let bitirZam = 0, haberNo = 0, molaNo = 0;
  function molaBaslat(sn, id, tur, ad) {
    if (!kurucuda() || H.acik.mola || H.acik.faz === 'oda') return;
    sn = [10, 30, 60, 120].includes(sn) ? sn : 10; H.molaAt = Date.now();
    H.acik.mola = { no: H.molaAt, sn, kalan: sn * 1000, id, tur, ad: ad || (H.acik.oy.find(o => o.id === id) || {}).ad || '' };
    yayin(); saat.dur(); bitirZam = kur(molaBitir, sn * 1000);
  }
  function molaBitir(botSal = true) {
    sil(bitirZam); if (!kurucuda() || !H.acik.mola) return;
    const d = Date.now() - H.molaAt; if (H.bitis) H.bitis += d; (H.ms || []).forEach(s => { if (s.son) s.son += d; });
    delete H.acik.mola; saat.devam();
    /* süre doldu, dönmediyse yerine bot geçer */
    if (botSal === true && H.kopan) { const L = Object.entries(H.kopan); H.kopan = {}; L.forEach(([id, ver]) => { const o = H.acik.oy.find(x => x.id === id); if (!o) return; delete o.kopuk; const ad = o.ad; ver(); H.acik.kopma = { no: Date.now(), tip: 'bot', ad }; }); }
    yayin();
  }
  /* oyuncu düştü: 10 saniye beklenir, oyun durur */
  window.molaBekle = (o, ver) => {
    if (!kurucuda()) return ver(); (H.kopan ||= {})[o.id] = ver; o.kopuk = true; H.acik.kopma = { no: Date.now(), tip: 'dustu', ad: o.ad };
    if (H.acik.mola) molaBitir(false); molaBaslat(10, o.id, 'dustu', o.ad); yayin();
  };
  /* oyuncudan gelen istek; true dönerse oyun bu hareketi işlemez */
  window.molaAksiyon = (id, a) => {
    if (!a || a.t === '_leave' || a.t === '_join') return false;
    const kim = (H.es && H.es[id]) || id;
    if (a.t === '_mola') { molaBaslat(a.sn, kim, 'mola'); return true; }
    if (a.t === '_molabit') { const m = H.acik.mola; if (m && m.tur === 'mola' && m.id === kim) molaBitir(); return true; }
    return !!H.acik.mola;
  };
  window.molaIste = sn => { if (kurucuda()) molaBaslat(sn, benId, 'mola'); else Net.act({ t: '_mola', sn }); };
  window.molaHaber = (tip, o) => {
    if (!kurucuda() || H.acik.faz === 'oda') return; const ad = o.eskiAd || o.ad;
    H.acik.kopma = { no: Date.now(), tip, ad };
    if (tip === 'geldi') { delete o.kopuk; if (H.kopan) delete H.kopan[o.id]; if (H.acik.mola) molaBitir(false); molaBaslat(10, o.id, 'geldi', ad); if (H.kopan && Object.keys(H.kopan).length) H.acik.mola.tur = 'geldi'; }
  };

  const e_ = (t, c, y) => { const e = document.createElement(t); if (c) e.className = c; if (y != null) e.textContent = y; return e; };
  setInterval(() => {
    if (typeof S !== 'function') return; const s = durum(), oyunda = s && s.faz && s.faz !== 'oda' && document.getElementById('eOyun')?.classList.contains('on'), m = oyunda ? s.mola : null;
    let K = document.getElementById('molaekran');
    if (!m) { if (K) K.remove(); molaNo = 0; saat.devam(); }
    else {
      if (m.no !== molaNo) {
        molaNo = m.no; if (K) K.remove(); K = e_('div'); K.id = 'molaekran'; K.setAttribute('role', 'alertdialog'); K.dataset.bit = Date.now() + m.kalan; if (m.tur !== 'mola') K.className = m.tur;
        const k = e_('div', 'me-kutu'), h = e_('div', 'me-halka'); h.append(e_('b'));
        const [sim, bas, alt] = m.tur === 'geldi' ? ['🎉', m.ad + ' geri geldi!', 'Bot çekildi, takımı yine kendisi yönetecek'] : m.tur === 'dustu' ? ['📡', m.ad + ' oyundan düştü!', 'Bu süre içinde dönmezse yerine BOT geçecek'] : ['⏸', 'MOLA', m.id === benId ? 'Molayı sen istedin' : m.ad + ' mola istedi'];
        k.append(e_('em', '', sim), e_('h2', '', bas), e_('p', '', alt), h);
        if (m.tur === 'mola' && (m.id === benId || host())) { const b = e_('button', '', '▶ Hemen devam et'); b.type = 'button'; b.onclick = () => { if (kurucuda()) molaBitir(); else Net.act({ t: '_molabit' }); }; k.append(b); }
        K.append(k); document.body.append(K); saat.dur();
      }
      const kalan = Math.max(0, (K.dataset.bit - Date.now()) / 1000), h = K.querySelector('.me-halka'); h.firstChild.textContent = Math.ceil(kalan); h.style.setProperty('--y', kalan / m.sn * 360 + 'deg');
    }
    /* kim düştü: oyun boyunca üstte dursun */
    let D = document.getElementById('dusenler'); const d = oyunda ? (s.oy || []).filter(o => o.gitti).map(o => o.eskiAd || o.ad) : [];
    if (!d.length) { if (D) D.remove(); } else { if (!D) { D = e_('div'); D.id = 'dusenler'; document.body.append(D); } const y = '🤖 ' + d.join(', ') + ' yerine BOT oynuyor'; if (D.textContent !== y) D.textContent = y; }
    const hb = oyunda ? s.kopma : null;
    if (hb && hb.no !== haberNo) { haberNo = hb.no; document.getElementById('haber')?.remove(); const b = e_('div', hb.tip); b.id = 'haber'; b.setAttribute('role', 'status'); const [sim, bas, alt] = hb.tip === 'geldi' ? ['✅', hb.ad + ' geri geldi!', 'Takımının başında yine kendisi'] : hb.tip === 'bot' ? ['🤖', hb.ad + ' yerine BOT geçti!', 'Geri bağlanırsa takımını geri alır'] : ['📡', hb.ad + ' oyundan düştü!', '10 saniye bekleniyor']; b.append(e_('i', '', sim), e_('b', '', bas), e_('small', '', alt)); document.body.append(b); kur(() => b.remove(), 4500); }
  }, 200);
  /* maç dışında da ESC menüyü açar */
  addEventListener('keydown', e => { if (e.code !== 'Escape' || e.defaultPrevented || document.querySelector('.mg, #cikmenu')) return; const s = typeof S === 'function' && S(); if (s && s.faz !== 'oda' && typeof cikSor === 'function' && document.getElementById('eOyun')?.classList.contains('on')) { e.preventDefault(); cikSor(); } });

  document.head.append(Object.assign(document.createElement('style'), { textContent: `
#molaekran{position:fixed;inset:0;z-index:9800;display:grid;place-items:center;background:radial-gradient(circle,#2a1c6ee6,#050818fa);color:#fff;text-align:center}
#molaekran .me-kutu{display:grid;justify-items:center;gap:12px;width:min(520px,94vw)}#molaekran em{font-style:normal;font-size:60px}
#molaekran h2{margin:0;font:italic 900 clamp(34px,7vh,56px) var(--m-fb,Nunito),sans-serif;color:#ffe36a;text-shadow:0 5px 0 #0008}#molaekran.geldi h2{color:#6dffac}#molaekran p{margin:0;font:800 17px Nunito,sans-serif;color:#cbd6ff}
#molaekran .me-halka{width:220px;height:220px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(closest-side,#15103c 0 82%,transparent 83%),conic-gradient(#ffd45a var(--y,360deg),#ffffff22 0);box-shadow:0 0 50px #ffc93a77}#molaekran.geldi .me-halka{background:radial-gradient(closest-side,#15103c 0 82%,transparent 83%),conic-gradient(#3dffa0 var(--y,360deg),#ffffff22 0);box-shadow:0 0 50px #3dffa077}
#molaekran .me-halka b{font:900 96px var(--m-fb,Nunito),sans-serif}
#molaekran button{border:3px solid #fff;border-radius:99px;padding:12px 30px;font:900 20px var(--m-fb,Nunito),sans-serif;color:#fff;background:linear-gradient(#5ff09a,#0f9e63);box-shadow:0 6px 0 #05593a;cursor:pointer}
#dusenler{position:fixed;left:50%;bottom:4px;translate:-50% 0;z-index:9020;white-space:nowrap;padding:5px 18px;border-radius:99px;border:2px solid #fff;background:#c81e46;color:#fff;font:900 14px Nunito,sans-serif;box-shadow:0 4px 12px #000a;pointer-events:none}
#haber{position:fixed;left:50%;top:14%;translate:-50% 0;z-index:9850;display:grid;grid-template-columns:auto auto;grid-template-areas:'i b' 'i s';align-items:center;column-gap:16px;padding:16px 30px;border-radius:24px;border:4px solid #fff;color:#fff;white-space:nowrap;pointer-events:none;box-shadow:0 0 40px #000a;background:linear-gradient(120deg,#ff3b4e,#8e0f3c);animation:habergel .5s cubic-bezier(.2,1.8,.4,1)}
#haber.bot{background:linear-gradient(120deg,#8b5cf6,#312e81)}#molaekran.dustu h2{color:#ff8a98}#haber.geldi{background:linear-gradient(120deg,#2fd384,#0b6b52)}#haber i{grid-area:i;font-style:normal;font-size:46px}#haber b{grid-area:b;font:900 30px var(--m-fb,Nunito),sans-serif}#haber small{grid-area:s;font:800 14px Nunito,sans-serif}
body:has(.mg) #dusenler{bottom:auto;top:38px}
@keyframes habergel{from{opacity:0;scale:.5}}` }));
})();
