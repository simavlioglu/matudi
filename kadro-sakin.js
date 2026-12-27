/* Sakin görünüm: daha az bildirim, daha az ses, daha az renk. Geri almak için kadro.html'den bu dosyayı çıkar. */
(() => {
  /* ortadaki büyük yazı yalnız önemli şeyde: gol, penaltı, kart, ofsayt, VAR, düdük */
  const eskiYazi = window.yazi;
  window.yazi = (t, c, ms, on) => {
    if (!t) return eskiYazi(t, c, ms, on);
    const k = (c || '').split(' ')[0], ilk = String(Array.isArray(t) ? t[0] : t);
    if (k === 'imza' || k === 'kurt' || /^(FAUL|KORNER|Son korner|Uzun taç|🔄|⏳)/.test(ilk)) return;
    return eskiYazi(t, c, ms, on);
  };
  /* sesler: her pasta, her kurtarışta ses yok; tribün seyrek */
  let trib = 0;
  const eskiSes = Object.assign({}, S_);
  Object.assign(S_, {
    dok: () => {}, kalp: () => {}, isik: () => {}, ah: () => {},
    pas: () => nota(148, .05, .045, 'sine'),
    vur: () => nota(112, .09, .07, 'sine'),
    kart: () => nota(523, .12, .05, 'sine'),
    tribun: () => { const n = Date.now(); if (n - trib < 9000) return; trib = n; nota(392, .7, .035, 'sine'); nota(523, .8, .03, 'sine', .12); }
  });
  /* şans kutusu açıkken sesler eskisi gibi */
  Object.keys(eskiSes).forEach(k => { const yeni = S_[k]; S_[k] = (...x) => (document.getElementById('bkutu') ? eskiSes[k] : yeni)(...x); });
  /* renkler sönük, sürekli yanıp sönen süsler bir kez oynar */
  document.head.append(Object.assign(document.createElement('style'), { textContent:
    'html:not(:has(#bkutu)){filter:saturate(.68)}' +
    'html:not(:has(#bkutu)) *,html:not(:has(#bkutu)) *::before,html:not(:has(#bkutu)) *::after{animation-iteration-count:1!important}' +
    '.selfi,.mgozet-rz,#krz-a,#krz-b,#krz-lider,.mg .pcisim,.mg .pcrd{display:none!important}' +
    /* maç ekranı: puan tablosu ve yan düğmeler küçük ve sönük, üstüne gelince netleşir */
    '.mg .mgpd{transform:scale(.8);transform-origin:top right;opacity:.75}' +
    '.mg .takvs,.mg .mgdeg{zoom:.8;opacity:.8}' +
    '.mg .mgpd:hover,.mg .takvs:hover,.mg .mgdeg:hover{opacity:1}' }));
  /* plan ekranı: açık artırmadan önce değil maç öncesi; kartta yalnız ad ve tek cümle */
  const gun = macGunu;
  window.macGunu = () => { H.araNo = 0; if (H.planSoruldu) return gun(); H.planSoruldu = 1; planSor(gun); };
  document.head.append(Object.assign(document.createElement('style'), { textContent:
    '.plan .plantk .tkb .tksaha,.plan .plantk .tkb .tkar,.plan .plantk .tkb .tkek,.plan .plantk .tkb .planez,.plan>.planalt,.mag:has(.mapl){display:none!important}' +
    '.plan .plantk{grid-auto-rows:150px}.plan .plantk .tkb{min-height:0;justify-content:center;gap:10px}' +
    '.plan .plantk .tkb small{font-size:15px}' +
    /* maç öncesi menü: düz zemin, tek renkli asıl tuş, süs simgesi ve ışık yok */
    '.hk.fm.fm{background:#101a20!important}' +
    '.fm .fm-bas{border-image:none!important;border-bottom:1px solid #ffffff22!important}.fm .fm-bas h2{font-style:normal!important;text-shadow:none!important;font-size:30px!important}' +
    '.fm .fm-sure{transform:none!important;background:#ffffff14!important;color:#dfe6e8!important}' +
    '.fm .fm-menu{grid-template-rows:96px 68px 68px auto!important;align-content:start;gap:10px!important}' +
    '.hk.fm button.fm-tus{background:#1d2a32!important;box-shadow:none!important;animation:none!important;border-radius:14px!important;justify-content:center!important;transform:none!important}' +
    '.hk.fm button.fm-tus:hover{background:#273844!important}.hk.fm button.mac{background:#2f8f66!important;color:#fff!important}.hk.fm button.mac:hover{background:#37a877!important}' +
    '.fm .fm-tus svg,.fm .fm-tus::after{display:none!important}.fm .fm-tus b{font-style:normal!important;text-transform:none!important;text-shadow:none!important;font-size:22px!important}.fm .mac b{font-size:32px!important}' +
    '.fm .fm-haber{border:0!important;background:none!important;opacity:.75}' +
    /* puan tablosu: düz koyu zemin, parlama, renkli şerit, uyarı bandı ve +10 yok */
    '.ptb.ptb{background:#101a20!important}' +
    '.ptb *{box-shadow:none!important;text-shadow:none!important;animation:none!important}' +
    '.ptb h2,.ptb h3{color:#eef2f3!important}' +
    '.ptb .ptbr{background:#ffffff0c!important;border:0!important;border-left:5px solid var(--r,#ffffff22)!important;color:#dfe6e8!important}' +
    '.ptb .ptbr.ben{background:#ffffff1c!important}.ptb .ptbr.bas{background:none!important;border-left-color:transparent!important}' +
    '.ptb .ptbr span,.ptb .ptbr b{color:inherit!important}' +
    '.ptb .ptbu,.ptb .ptbz,.ptb .deg{visibility:hidden}.ptb .ptbu{display:none}' +
    /* en uyumlu kadron penceresi: düz */
    '#enuy{background:#101a20f7!important}#enuy *{box-shadow:none!important;text-shadow:none!important;animation:none!important}' +
    '#enuy h2{color:#eef2f3!important}.ens b,.ens i,.enr b{color:#dfe6e8!important}.enr{border-left-width:4px!important;background:#ffffff0c!important}' }));
})();
/* açık artırma: eski sade düzen (rakipler solda tek satır, ortada kart-fiyat-tuş, sağda kendi sahan) */
{
  const k = 'html body #eOyun#eOyun#eOyun#eOyun#eOyun', css = `
K .saha .isik,.skalev,.konf,.bkpar,.damga,.tokmak,.hukum,.konfeti,K .pck{display:none!important}
K #gRak{position:fixed!important;left:16px!important;top:76px!important;right:auto!important;bottom:auto!important;width:270px!important;height:auto!important;display:flex!important;flex-direction:column!important;gap:8px!important}
K #gRak .rk:not(.ben),html body #satis#satis{display:none!important}
K #gRak .rk.ben{position:fixed!important;right:16px!important;left:auto!important;top:78px!important;bottom:auto!important;width:345px!important;height:calc(100vh - 92px)!important;display:flex!important;flex-direction:column!important;animation:none!important}
K #gRak .rk.ben .ks-saha{flex:1!important;min-height:0!important;height:auto!important}
K #gRak .rk.ben>b{font-size:17px!important;white-space:nowrap}
K #gRak .rk.ben>b .rkp{font-size:20px!important}
K #gKont,html body #kdok#kdok,html body #kkKap#kkKap,K #gKim,K #gBilgi,K #kpara,K #kvergi{display:none!important}
K #gKasa#gKasa{position:fixed!important;right:16px!important;left:auto!important;top:8px!important;bottom:auto!important;width:auto!important;height:62px!important;min-height:0!important;padding:4px 16px 4px 8px!important;border-radius:32px!important;display:flex!important;flex-direction:row!important;align-items:center;gap:8px;margin:0!important;z-index:6}
K #gKasa .canta3{width:62px!important;height:52px!important;order:-1;margin:0!important;position:static!important}
K #gKasa .para,K #gKasa #gPara{font-size:26px!important;position:static!important;margin:0!important;line-height:1!important}
K #gKasa small,K #gKasa .cubuk,K #gKasa .tomar,K #gKasa .canta,K #gKasa em{display:none!important}
K #gOdul{position:fixed!important;left:16px!important;right:auto!important;top:300px!important;width:270px!important;height:auto!important;display:flex!important;flex-direction:column!important;gap:6px!important;transform:none!important}
K #gOdul>*{width:100%!important;flex:none!important;animation:none!important;box-shadow:none!important}
#srak{position:fixed;left:16px;top:76px;width:270px;display:flex;flex-direction:column;gap:6px;z-index:5}
#srak div{cursor:pointer}
#srak div:hover,#srak div.acik{background:rgba(30,70,80,.95)}
#srak div{display:grid;grid-template-columns:1fr auto auto;gap:10px;align-items:baseline;background:rgba(8,20,28,.72);border-radius:10px;padding:9px 12px;color:#fff;font-weight:700;font-size:15px}
#srak small{opacity:.65;font-size:12px}
#skad{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;background:#10242c;border:1px solid #ffffff30;border-radius:18px;padding:14px 16px;max-height:92vh;overflow:auto}
#skad header{display:flex;justify-content:space-between;align-items:center;color:#fff;font-size:20px;margin-bottom:10px}
#skad header button{background:#ffffff1c;color:#fff;border:0;border-radius:50%;width:36px;height:36px;font-size:16px;cursor:pointer}
#skad section{display:grid;grid-template-columns:repeat(4,150px);gap:10px}
#skad figure{margin:0;width:150px;height:216px;position:relative;border-radius:12px}
#skad figure>.yuz{position:absolute!important;left:0;top:0;width:230px!important;height:331px!important;transform:scale(.652);transform-origin:0 0;animation:none!important}
#skad h4{color:#fff;margin:14px 0 8px;font-size:15px}#skad p.yok{color:#ffffff80;font-size:13px;margin:0}
#skad figure.bos{display:grid;place-items:center;border:2px dashed #ffffff30;color:#ffffff66;font-size:14px}
html body #kartraf#kartraf{left:16px!important;bottom:10px!important;top:auto!important;width:270px!important;transform:scale(.85);transform-origin:bottom left}
K .orta{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;align-items:center!important;align-content:center!important;justify-content:center!important;gap:14px!important}
K .orta #gKur{order:-2;width:100%!important;display:flex!important;justify-content:center}
K .orta>*{flex:none!important;margin:0!important}
K .kartyuva{animation:none!important;order:-1;width:250px!important;height:380px!important;min-height:380px!important}
K #gSer{display:none!important}
html body #kuyar#kuyar{display:none!important}
K .orta .fiyat{min-height:0!important;height:auto!important;width:230px!important;padding:10px 8px!important}
`;
  document.head.append(Object.assign(document.createElement('style'), { textContent: css.replace(/\bK /g, k + ' ') }));
  /* rakip satırları: ad, kasa, topçu sayısı (gizli rakip kutularından okunur) */
  const liste = Object.assign(document.createElement('div'), { id: 'srak' }); let son = '', acik = '';
  /* seçilen rakibin kadrosu: oyundaki oyuncu kartlarıyla */
  const pano = Object.assign(document.createElement('div'), { id: 'skad' }); let panoOzet = '';
  const yaz = (etiket, metin, sinif) => Object.assign(document.createElement(etiket), { textContent: metin, className: sinif || '' });
  function rakipPano() {
    const o = acik && typeof S === 'function' && S()?.oy?.find(x => String(x.id) === acik);
    if (!o || !document.querySelector('#eOyun.on')) { pano.remove(); panoOzet = ''; return; }
    const ozet = acik + JSON.stringify([o.kad, o.yedekler]); if (ozet === panoOzet && pano.isConnected) return; panoOzet = ozet;
    const izgara = document.createElement('section');
    for (const k of o.kad) {
      const p = P(k.p), kutu = yaz('figure', '', ''), kart = kartHtml(p);
      kutu.append(kart); izgara.append(kutu);
    }
    for (let i = o.kad.length; i < 7; i++) izgara.append(yaz('figure', 'Boş', 'bos'));
    const yedek = document.createElement('section');
    for (const y of o.yedekler || []) { const kutu = yaz('figure', ''); kutu.append(kartHtml(P(y.p))); yedek.append(kutu); }
    if (!yedek.children.length) yedek.append(yaz('p', 'Yedeği yok', 'yok'));
    const kapat = yaz('button', '✕'); kapat.onclick = () => sec('');
    const bas = document.createElement('header'); bas.append(yaz('strong', o.ad), kapat);
    pano.replaceChildren(bas, izgara, yaz('h4', 'Yedekler'), yedek); if (!pano.isConnected) document.body.append(pano);
  }
  function sec(id) { acik = id; for (const d of liste.children) d.classList.toggle('acik', d.dataset.id === id); rakipPano(); }
  setInterval(() => {
    rakipPano();
    const faz = S()?.faz, rk = faz === 'lot' || faz === 'satildi' ? document.querySelectorAll('#eOyun.on #gRak .rk:not(.ben)') : [];
    const veri = [...rk].map(r => [(r.querySelector('b>span')?.firstChild?.textContent || '').trim(), r.querySelector('.rkp')?.textContent || '', (r.querySelector('.say')?.textContent || '').split(' ')[0], r.dataset.id]);
    const ozet = JSON.stringify(veri); if (ozet === son) return; son = ozet;
    liste.replaceChildren(...veri.map(v => { const d = document.createElement('div'); d.dataset.id = v[3]; d.title = 'Kadrosunu gör'; d.classList.toggle('acik', v[3] === acik); d.onclick = () => sec(acik === v[3] ? '' : v[3]); v.slice(0, 3).forEach((t, i) => d.append(Object.assign(document.createElement(i === 2 ? 'small' : 'span'), { textContent: t }))); return d; }));
    if (!veri.length) { liste.remove(); sec(''); } else if (!liste.isConnected) document.body.append(liste);
  }, 400);
}
/* özel oyuncu kartı: oyundaki ikonik sevinç figürü + sakin altın çerçeve (açık artırma ve rakip kadrosu) */
{
  const kartAsil = kartHtml;
  kartHtml = function (p, arka) {
    const d = kartAsil(p, arka);
    if (!p || arka || alty(p)) return d;
    if (ikonik(p) || p[6] >= 86) d.classList.add('ozelk');
    else {
      /* eski kart: reyting, mevki, forma, ad, kulüp ve yaş, ülke */
      const u = el('div', 'yu'); u.append(el('b', '', p[6]), el('span', '', MAD[p[3]]));
      const f = document.createElement('div'); f.innerHTML = forma(p, NO(p));
      d.className = 'yuz sade ' + (kult(p) ? 'kult' : p[6] >= 80 ? 'iyi' : '');
      d.replaceChildren(u, f.firstChild, el('h3', '', p[0]), el('p', '', p[1] + (p[4] ? ', ' + p[4] + ' yaş' : '')), el('p', kult(p) ? 'soz' : '', kult(p) ? p[8] : p[5]));
    }
    return d;
  };
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
.yuz.sade{background:#fdf9e8!important;color:#123c36!important;justify-content:space-between!important}
.yuz.sade::before,.yuz.sade::after{display:none!important}
.yuz.sade .yu{align-self:stretch;display:flex;justify-content:space-between;align-items:flex-start;position:static!important}
.yuz.sade .yu b{font-size:40px;color:#123c36!important}
.yuz.sade .yu span{background:#123c36;color:#fff;border-radius:20px;padding:4px 12px;font-size:13px;font-weight:800}
.yuz.sade>svg{flex:1!important;min-height:0;width:74%!important;height:auto!important;position:static!important}
.yuz.sade h3,.yuz.sade p{color:#123c36!important;background:none!important;position:static!important}
.yuz.ozelk{--kb:linear-gradient(165deg,#f4e6bd,#cfae63 55%,#8d7338)!important;box-shadow:0 0 0 3px #e3c677,0 10px 30px #0008!important}
.yuz.ozelk::after{content:'★ Özel';position:absolute;left:50%;top:6px;translate:-50% 0;background:#e3c677;color:#2a2008;border-radius:9px;padding:2px 12px;font-size:13px;font-weight:800;white-space:nowrap;z-index:5}
` }));
}
