/* Transfer Gecesi yeni görünüm ÖRNEĞİ (onay bekliyor): tek sayfalık oda ve açık artırmada "şimdi ne yapmalıyım" kutusu. Görünüm kadro-arayuz.css'te */
(function () {
  /* ---------- oda: her şey tek ekranda ---------- */
  const G = document.querySelector('#eOda .giris'), F = G.querySelector('.gform'), eski = [...F.querySelectorAll('h2')];
  const adim = (no, bas, id, tam) => { const d = el('div', 'adim' + (tam ? ' tam' : '')), h = el('h2'); h.append(el('i', '', no), document.createTextNode(bas)); d.append(h, $(id)); return d; };
  const A = [adim('1', 'Transfer nasıl olsun?', 'sMod', 1), adim('2', 'Takımlar', 'sOrtak'), adim('3', 'Maçlar nasıl olsun?', 'sFormat'), adim('4', 'Hangi futbolcular?', 'sHavuz', 1)];
  eski.forEach(h => h.remove()); F.prepend(...A);
  const sol = el('div', 'tgsol'); $('kisiler').before(sol); sol.append($('kisiler')); if ($('klPan')) sol.append($('klPan'));
  const alt = el('div', 'tgalt'), oz = el('div', 'tgozet'); alt.append(oz, $('btnBasla'), $('odaNot')); G.append(alt);
  const D = F.querySelector('details'), kb = el('button', 'tgkural', 'Kurallar'); kb.type = 'button'; kb.onclick = () => { D.open = true; }; $('odaBas').after(kb); G.append(D);
  const odaEski = odaCiz;
  odaCiz = function () {
    odaEski(); const s = S(), c = s.cfg || cfg, bul = (L, k) => (L.find(x => x[0] === k) || [])[1];
    A[1].hidden = solo; A[2].classList.toggle('tam', solo); A.forEach((a, i) => { a.querySelector('i').textContent = i - (solo && i > 1 ? 1 : 0) + 1; });
    oz.textContent = ''; [bul(MODLAR, c.mod), solo ? '' : bul(ORTAK, c.es || 'tek'), bul(FORMAT, c.format || 'kupa'), bul(HAVUZ, c.havuz), s.oy.length + c.bot + ' takım'].filter(Boolean).forEach(t => oz.append(el('span', '', t)));
    if (!solo) { const b = $('odaBas'); b.textContent = 'Oda kodu'; b.append(el('em', '', Net.code() || ''), s.oy.length + ' kişi'); }
  };

  /* ---------- rozetler: altının adı yazar, gümüş simge kalır; küçük yerde altın simgeleri ve gümüş sayısı ---------- */
  const eskiRozet = window.tarzRozet;
  window.tarzRozet = function (p, kucuk, enFazla) {
    const k = eskiRozet(p, false, 9), L = tarzlar(p).slice().sort((a, b) => !!b.altin - !!a.altin), E = [...k.children], al = L.filter(t => t.altin).length, gm = L.length - al;
    E.forEach((e, i) => { const t = L[i]; if (!t) return; e.title = (t.altin ? 'Altın: ' : t.kotu ? 'Zayıf yanı: ' : 'Gümüş: ') + t.ad + '. ' + t.ne; if (t.usta) e.classList.add('usta1'); if (t.seviye === 'orta') e.classList.add('orta1'); if (t.seviye === 'zayif' || t.kotu) e.classList.add('zayif1'); if (kucuk ? !t.altin : i >= (enFazla || 6)) e.remove(); else if (!t.altin && (al || i)) e.classList.add('yalin'); });
    if (kucuk) { k.classList.add('kucuk'); if (gm) { const e = el('span', 'tzsay', String(gm)); e.title = L.filter(t => !t.altin).map(t => t.ad).join(', '); k.append(e); } }
    return k;
  };

  /* ---------- kart çalma: gelen ve giden topçu yan yana, güç farkı ve soygun şansı büyük ---------- */
  window.calPano = function (h, b, s) {
    if (!h) return el('div', 'gg bos', 'Rakibin bir kartına dokun');
    const o = s.oy.find(x => x.id === h.h), al = calKart(o.kad.find(k => k.p === h.v)), ver = calKart(b.kad.find(k => k.p === h.ver)), f = al.r - ver.r, g = el('div', 'gg');
    const yan = (k, cls, bas, kim) => { const d = el('div', 'ggk ' + cls), a = el('div', 'a'); a.append(el('b', '', P(k.p)[0]), el('span', '', MAD[k.m] + ' · ' + kim)); d.append(el('em', '', bas), el('span', 'r', k.r), a); return d; };
    const orta = el('div', 'ggo ' + (f > 0 ? 'iyi' : f < 0 ? 'kotu' : '')); orta.append(el('i', '', '⇄'), el('b', '', (f > 0 ? '+' : '') + f), el('span', '', f > 0 ? 'güçlenirsin' : f < 0 ? 'zayıflarsın' : 'aynı güç'));
    g.append(yan(al, 'gel', 'Gelen', o.ad), orta, yan(ver, 'git', 'Giden', 'senden'));
    if (h.g) { const n = 7 - h.g, y = Math.round((1 - Math.pow(1 - n / 6, h.z2 ? 2 : 1)) * 100), z = el('div', 'ggz'); z.append(el('i', '', '🎲'), el('b', '', '%' + y + ' şans'), el('small', '', 'Zarda ' + h.g + (h.g < 6 ? ' ya da üstü' : '') + ' gelmeli' + (h.z2 ? ', iki zar hakkın var' : '') + '. Kart kilitliyse zar atılmaz.')); g.append(z); }
    return g;
  };

  /* ---------- şimdi ne yapmalıyım ---------- */
  const Z = el('div', 'simdi'), zi = el('i'), zb = el('b'), zs = el('small'); Z.id = 'simdi'; Z.setAttribute('role', 'status'); Z.append(zi, zb, zs); $('gCik').after(Z); let iz = '', gecildim = 0, benLider = false, lotNo = '';
  function durum(s) {   // [renk, simge, ne oluyor, ne yapmalı]
    const L = s.lot, b = s.oy.find(o => o.id === benId);
    if (s.faz === 'tanitim') return ['', '🎬', 'Pazar açılıyor', 'İlk topçu birazdan sahnede'];
    if (s.faz === 'altyapi') return ['', '🌱', 'Altyapıdan geliyor', 'Boş kalan yerler doluyor'];
    if (!L) return ['', '⏳', 'Sıradaki geliyor', 'Hazır ol'];
    if (s.faz === 'satildi') { const r = L.sonuc || {}; return !r.kim ? ['', '🤷', 'Kimse almadı', 'Sıradaki topçu geliyor'] : r.kim === benId ? ['iyi', '🎉', 'Topçu senin!', 'Kadrona katıldı'] : ['', '🔨', oyAd(r.kim) + ' aldı', 'Sıradaki topçu geliyor']; }
    if (!b) return ['', '👀', 'İzliyorsun', 'Açık artırma sürüyor'];
    if (!L.kim.includes(benId)) return ['', '☕', 'Bu tur sana yok', b.kad.length >= 7 ? 'Kadron tamam, izle' : 'Yerin dolu ya da paran yetmiyor'];
    if (L.pas.includes(benId)) return ['', '✋', 'Pas geçtin', 'Bu topçunun satışını bekle'];
    if (kapali(s)) return L.ver && L.ver.includes(benId) ? ['iyi', '✉️', 'Teklifin zarfta', 'Diğerleri bekleniyor'] : ['git', '✍️', 'Gizli teklifini ver', 'En yüksek teklif alır'];
    if (s.mod === 'dusen') return ['git', '📉', 'Fiyat düşüyor', 'İlk basan alır'];
    if (L.lider === benId) return ['iyi', '👑', 'Sen öndesin', 'Süre biterse topçu senin'];
    if (gecildim) return ['kotu', '🔥', 'Geçildin! Artır', oyAd(L.lider) + ' senin önüne geçti'];
    return ['git', '👉', 'Teklif ver ya da pas', L.lider ? oyAd(L.lider) + ' önde' : 'Henüz teklif yok'];
  }
  setInterval(() => {
    const s = S(); if (!s || s.faz === 'oda' || $('duz').hidden || !$('eOyun').classList.contains('on')) return;
    if (s.faz === 'lot' && s.lot) { const k = s.no + ':' + s.lot.p; if (k !== lotNo) { lotNo = k; gecildim = 0; benLider = false; } if (s.lot.lider === benId) { benLider = true; gecildim = 0; } else if (benLider) { benLider = false; gecildim = 1; } }
    const d = durum(s), z = d.join('|'); if (z === iz) return; iz = z; Z.className = 'simdi ' + d[0]; void Z.offsetWidth; Z.classList.add('yeni'); zi.textContent = d[1]; zb.textContent = d[2]; zs.textContent = d[3];
  }, 200);
})();
