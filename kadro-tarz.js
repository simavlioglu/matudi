/* Transfer Gecesi oyun tarzları.
   window.tarzlar(p) -> [{ k, simge, ad, ne, seviye, altin, kotu, usta }]  p: OYUNCULAR satırı. seviye: 'altin' | 'iyi' | 'orta' | 'zayif' | 'kotu'. Sıra: altın, iyi, orta, zayıf, kötü.
   Kural: kötü topçuda 0-2 gümüş, ortalamada 3-5 ama bir kısmı işe yaramaz, iyide iyi ve orta gümüşler (altın yok), yıldızda (87-90) tek altın, elitte (91+) iki altın ve daha güçlü etki.
   Motora tarzMotor(p) gider: { anahtar: kuvvet, altin: [anahtarlar] }. */
(function () {
  const T = {
    bitir: ['🎯', 'Bitirici', 'Kale önünde az kaçırır'], falso: ['🌙', 'Plase', 'Topu köşeye yatırır'], trivela: ['🪃', 'Dış Ayak', 'Ters falsoyla vurur ve ortalar'], fuze: ['🚀', 'Sert Şut', 'Topa çok sert vurur'], kepce: ['🥄', 'Aşırtma', 'Kalecinin üstünden aşırtır'],
    kafa: ['🦅', 'Hava Topu', 'Hava topunu alır'], rov: ['🤸', 'Akrobat', 'Vole ve röveşata arar'], calim: ['🪄', 'Çalım', 'Adam eksiltir'], hiz: ['⚡', 'Hız', 'Koşuda yakalanmaz'],
    pas: ['🧵', 'Ara Pası Ustası', 'Ara pasını iğneden geçirir'], uzun: ['📡', 'Uzun Pas', 'Uzun topu adrese yollar'], orta: ['📐', 'Orta Ustası', 'Ortası adresine gider'], ilk: ['🍯', 'Tiki Taka', 'Top ayağına yapışır, üçgen kurar'],
    kap: ['🧲', 'Top Kapma', 'Temiz top kapar'], duvar: ['🧱', 'Kale Gibi', 'İkilide geçilmez'], pres: ['🐺', 'Pres', 'Nefes aldırmaz'], ciger: ['🫁', 'Dayanıklı', 'Geç yorulur'], kritik: ['🛡️', 'Kritik Müdahale', 'Tehlikeli anda topu alır'], firsat: ['🦊', 'Fırsatçı', 'Ceza sahasında affetmez'], duran: ['🎼', 'Duran Top Ustası', 'Frikik ve penaltıda tehlikeli'],
    refleks: ['🐈', 'Refleks', 'Yakından çıkarır'], ucan: ['🧤', 'Uzanış', 'Köşelere uzanır'], baslat: ['🏹', 'Oyun Kurucu', 'Kontrayı eliyle başlatır'],
    sov: ['🎩', 'Şovmen', 'Topukla oynar, gerekmese de'], yanpas: ['↔️', 'Garantici', 'Garantici, riske girmez'], laf: ['🗣️', 'Çok Konuşur', 'Çok konuşur, az koşar'], poz: ['📸', 'Gösterişçi', 'Saçı hep düzgün'], degaj: ['🥾', 'Degaj', 'Vurur, gerisine bakmaz'],
    tahta: ['🪵', 'Zayıf Kontrol', 'Topu ayağından açar'], gec: ['🐌', 'Geç Kalan', 'Yetişemez'], tribun: ['🎈', 'İsabetsiz', 'Şutu tribüne gider'], delik: ['🕳️', 'Hata Yapar', 'Kolay topu kaçırabilir']
  };
  const YER = { KL: ['refleks', 'ucan', 'baslat', 'uzun'], DF: ['duvar', 'kap', 'kafa', 'uzun', 'hiz', 'ciger', 'pres'], DO: ['kap', 'pres', 'ciger', 'uzun', 'duvar', 'pas', 'fuze', 'ilk'], OO: ['pas', 'ilk', 'falso', 'calim', 'duran', 'orta', 'fuze', 'uzun'], FV: ['bitir', 'hiz', 'calim', 'kafa', 'falso', 'rov', 'kepce', 'fuze', 'orta'] };
  const ZAYIF = { KL: ['laf', 'poz', 'degaj'], DF: ['laf', 'degaj', 'yanpas', 'poz'], DO: ['yanpas', 'laf', 'sov', 'poz'], OO: ['sov', 'yanpas', 'poz', 'laf'], FV: ['sov', 'poz', 'laf'] };
  /* tarzına yakışan yardımcı özellikler */
  const YAKIN = { bitir: ['kepce', 'rov', 'falso'], falso: ['duran', 'calim', 'orta'], trivela: ['calim', 'orta', 'falso'], fuze: ['duran', 'bitir'], kafa: ['duvar', 'bitir'], rov: ['kafa', 'bitir'], calim: ['hiz', 'falso', 'ilk'], hiz: ['calim', 'ciger', 'bitir'], pas: ['ilk', 'uzun', 'duran'], uzun: ['pas', 'duran'], orta: ['duran', 'pas'], ilk: ['pas', 'calim'], kap: ['duvar', 'pres', 'ciger'], duvar: ['kap', 'kafa'], pres: ['ciger', 'kap'], ciger: ['pres', 'kap'], duran: ['falso', 'pas'], refleks: ['ucan', 'baslat'], ucan: ['refleks', 'baslat'], baslat: ['uzun', 'refleks'] };
  /* imza tarzlar: ilk yazılan en belirgini */
  const IMZA = {}; `Erling Haaland:bitir,hiz,kafa,rov,firsat|Pedri:ilk,pas,calim|Kylian Mbappé:hiz,falso,calim|Lamine Yamal:calim,falso,trivela|Harry Kane:falso,bitir,uzun,pas,ilk|Michael Olise:falso,pas,calim|Vitinha:ilk,falso,ciger|Ousmane Dembélé:fuze,hiz,calim|Khvicha Kvaratskhelia:calim,falso,ciger|Lev Yaşin:refleks,ucan,baslat|Gianluigi Buffon:refleks,ucan|Paolo Maldini:kritik,kap,duvar,ciger|Franz Beckenbauer:uzun,kap,pas|Franco Baresi:kap,duvar,uzun|Xavi:pas,ilk,uzun|Diego Maradona:calim,ilk,duran|Zinedine Zidane:ilk,pas,rov|Ronaldinho:calim,duran,falso|Andrés Iniesta:ilk,calim,pas|Kaká:hiz,fuze,calim|Pelé:bitir,rov,calim|Ronaldo Nazário:hiz,bitir,calim|Johan Cruyff:calim,pas,ilk|Thierry Henry:hiz,falso,bitir|Lionel Messi:calim,pas,falso,ilk|Cristiano Ronaldo:kafa,bitir,fuze|Neymar:calim,duran,ilk
Victor Osimhen:hiz,kafa,pres|Mohamed Salah:falso,hiz,bitir|Gianluigi Donnarumma:ucan,refleks|William Saliba:duvar,kap,uzun|Gabriel Magalhães:kafa,duvar|Rúben Dias:kritik,duvar,uzun|Declan Rice:kritik,duran,kap|Moisés Caicedo:kap,ciger,pres|Martin Ødegaard:pas,pres,falso|Florian Wirtz:pas,calim,ilk|Cole Palmer:bitir,pas,duran|Bruno Fernandes:pas,duran,fuze|Bukayo Saka:calim,falso,duran|Thibaut Courtois:ucan,refleks|Rodri:pas,kap,fuze|Jude Bellingham:ciger,bitir,kafa|Federico Valverde:ciger,fuze,hiz|Vinícius Júnior:hiz,calim,trivela|Raphinha:falso,hiz,orta|Julián Álvarez:pres,bitir,duran|Alessandro Bastoni:uzun,duvar,orta|Nicolò Barella:ciger,pas,pres|Lautaro Martínez:bitir,kafa,pres|Joshua Kimmich:uzun,orta,duran|Luis Díaz:calim,hiz,pres|Achraf Hakimi:hiz,ciger,orta|Nuno Mendes:hiz,ciger,kap|João Neves:pres,kap,ilk|Désiré Doué:calim,falso|Iker Casillas:refleks,baslat|Sergio Ramos:kafa,duran,duvar|Carles Puyol:duvar,kafa,ciger|Roberto Carlos:fuze,trivela,hiz|Cafu:ciger,orta,hiz|Fabio Cannavaro:kritik,kap,duvar,kafa|Claude Makélélé:kap,pres,ciger|Patrick Vieira:duvar,kap,ciger|Sergio Busquets:ilk,kap,pas|Andrea Pirlo:uzun,duran,ilk|Gheorghe Hagi:fuze,falso,duran|Alex de Souza:duran,pas,falso|Didier Drogba:kafa,bitir,duvar|Zlatan Ibrahimović:rov,bitir,kafa
Ricardo Quaresma:trivela,calim,orta|Virgil van Dijk:kafa,kap,duvar|Luka Modrić:trivela,pas,uzun|Hakan Çalhanoğlu:duran,uzun,fuze|Arda Güler:falso,pas,fuze|Kenan Yıldız:falso,calim|Kevin De Bruyne:pas,orta,fuze|Robert Lewandowski:bitir,kafa|Mauro Icardi:firsat,bitir,kepce|Hakan Şükür:kafa,bitir|Metin Oktay:bitir,fuze|Lefter Küçükandonyadis:bitir,duran|Sergen Yalçın:ilk,falso|Emre Belözoğlu:pas,duran|David Beckham:orta,duran|Wesley Sneijder:fuze,duran|Mesut Özil:pas,ilk|N'Golo Kanté:kritik,kap,ciger|Son Heung-min:falso,hiz|Bernardo Silva:ilk,ciger|Jérémy Doku:calim,hiz|Rafael Leão:hiz,calim|Eden Hazard:calim,ilk|Viktor Gyökeres:bitir,hiz,duvar|Alexander Isak:bitir,calim|Rüştü Reçber:ucan,refleks|Volkan Demirel:refleks,ucan|Fernando Muslera:refleks,ucan|Uğurcan Çakır:refleks,ucan|Ferdi Kadıoğlu:ciger,calim|Barış Alper Yılmaz:hiz,duvar|Kerem Aktürkoğlu:hiz,bitir|Merih Demiral:kafa,duvar|Trent Alexander-Arnold:uzun,orta,duran|Theo Hernández:hiz,fuze|Alphonso Davies:hiz,kap|Ederson:baslat,uzun|Alexander Nübel:baslat,refleks|Davinson Sánchez:hiz,kafa|Wilfried Singo:hiz,kafa|Milan Škriniar:duvar,kap|Nathan Aké:kap,uzun|Lucas Torreira:kap,pres|Mattéo Guendouzi:pres,ciger|İlkay Gündoğan:pas,bitir|Gabriel Sara:uzun,fuze|Marco Asensio:fuze,falso|Orkun Kökçü:uzun,duran|Leroy Sané:hiz,calim|Romelu Lukaku:bitir,kafa|Mason Greenwood:fuze,calim|Dušan Vlahović:fuze,bitir|Leandro Trossard:bitir,falso|David Raya:baslat,ucan|Alisson Becker:refleks,baslat|Emiliano Martínez:ucan,refleks|Jurriën Timber:kap,hiz|Marc Guéhi:kap,duvar|Joško Gvardiol:duvar,hiz|Reece James:orta,fuze|Micky van de Ven:hiz,kap|Martín Zubimendi:pas,kap|Elliot Anderson:kap,ciger|Ryan Gravenberch:ilk,kap|Sandro Tonali:kap,uzun|Rayan Cherki:calim,pas|Phil Foden:ilk,falso|Dominik Szoboszlai:fuze,duran|Antoine Semenyo:hiz,calim|Hugo Ekitike:hiz,bitir|Bradley Barcola:hiz,calim|João Pedro:bitir,ilk|Joan Garcia:refleks,ucan|Jan Oblak:refleks,ucan|Pau Cubarsí:uzun,kap|Jules Koundé:kap,orta,hiz|Cristian Romero:kap,duvar|Aurélien Tchouaméni:kap,fuze|Frenkie de Jong:ilk,pas|Dani Olmo:ilk,pas|Mike Maignan:refleks,uzun|Mile Svilar:refleks,ucan|Federico Dimarco:orta,duran|Bremer:duvar,kafa|Scott McTominay:bitir,kafa|Marcus Thuram:hiz,kafa|Christian Pulisic:calim,hiz|Gregor Kobel:refleks,ucan|Nico Schlotterbeck:uzun,kap|Serhou Guirassy:bitir,kafa|Marquinhos:kap,duvar|Willian Pacho:duvar,kap|Warren Zaïre-Emery:ciger,pas|Fabián Ruiz:pas,fuze|Claudio Taffarel:refleks,ucan|Nicolas Anelka:hiz,bitir|Robin van Persie:bitir,rov|Dirk Kuyt:ciger,pres|Filippo Inzaghi:firsat,bitir|Mario Gómez:bitir,kafa|Arda Turan:ilk,calim|Jordan Pickford:uzun,refleks|Unai Simón:refleks,baslat|Diogo Costa:refleks,baslat|Ibrahima Konaté:duvar,hiz|Dayot Upamecano:hiz,duvar|Jonathan Tah:duvar,kafa|Gleison Bremer:duvar,kafa|Enzo Fernández:uzun,pas|Alexis Mac Allister:pas,kap|Bruno Guimarães:kap,pas|Jamal Musiala:calim,ilk|Burak Yılmaz:fuze,bitir|Nico Williams:hiz,calim`.split(/[|\n]/).forEach(q => { const [ad, L] = q.split(':'); IMZA[ad] = L.split(','); });
  // Oyundaki kulüp ve dönem kartları için tercih sırası. Güç, mevcut reyting sınıfından gelir.
  Object.assign(IMZA, {
    'Lionel Messi': ['calim','pas','falso','ilk'], 'Lamine Yamal': ['calim','falso','pas','orta','ilk'],
    'Cristiano Ronaldo': ['kafa','bitir','fuze','firsat'], 'Victor Osimhen':['hiz','kafa','pres','bitir'],
    'Ederson': ['baslat','uzun','refleks'], 'David Raya':['baslat','refleks','ucan'],
    'Alisson Becker':['refleks','baslat','ucan'], 'Mike Maignan':['refleks','uzun','baslat'],
    'Gregor Kobel':['ucan','refleks'], 'Manuel Neuer':['baslat','refleks','uzun'],
    'Lucas Torreira':['kap','pres','ciger'], 'Davinson Sánchez':['duvar','kap','kafa'],
    'Milan Škriniar':['duvar','kritik','kafa'], 'Federico Dimarco':['orta','uzun','ciger'],
    'Martín Zubimendi':['ilk','kap','pas'], 'Sandro Tonali':['ciger','uzun','kap'],
    'Joško Gvardiol':['duvar','kap','hiz'], 'Marquinhos':['kritik','kafa','kap'],
    'Marco Asensio':['falso','fuze','pas'], 'İlkay Gündoğan':['ilk','pas','firsat'],
    'Dominik Szoboszlai':['fuze','duran','ciger'], 'Bernardo Silva':['ilk','calim','pres'],
    'Jamal Musiala':['calim','ilk','bitir'], 'Alexis Mac Allister':['pas','ilk','kap'],
    'Alexander Isak':['bitir','hiz','calim'], 'Rafael Leão':['hiz','calim','bitir'],
    'Leroy Sané':['hiz','calim','falso'], 'Barış Alper Yılmaz':['ciger','hiz','pres'],
    'Romelu Lukaku':['duvar','bitir','kafa'], 'Dušan Vlahović':['bitir','fuze','kafa']
  });
  const GUC = { iyi: .5, orta: .28, zayif: .1, kotu: -1 }, SIRA = ['altin', 'iyi', 'orta', 'zayif', 'kotu'];
  const depo = new Map(), karma = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const sinif = g => g >= 91 ? 'elit' : g >= 87 ? 'yildiz' : g >= 81 ? 'iyi' : g >= 74 ? 'ortalama' : 'kotu';
  function hesapla(p) {
    const g = +p[6] || 60, m = YER[p[3]] ? p[3] : 'OO', S = sinif(g), kl = m === 'KL', kult = !!p[8] || p[2] === 'AL'; let h = karma(p[0] + m);
    const R = n => { h = (Math.imul(h ^ (h >>> 15), 2246822519) + 2654435769) >>> 0; h = (h ^ (h >>> 13)) >>> 0; return h % n; };
    const eski = typeof TARZ !== 'undefined' && TARZ[p[0]], imza = (IMZA[p[0]] || (T[eski] ? [eski] : [])).slice(), var_ = new Set(), L = [], koy = (k, sv) => { if (!k || var_.has(k)) return 0; var_.add(k); L.push([k, sv]); return 1; };
    const cek = (H, sv) => { const q = H.filter(k => !var_.has(k)); return q.length ? koy(q[R(q.length)], sv) : 0; };
    const yakisan = () => { while (imza.length) { const k = imza.shift(); if (!var_.has(k)) return k; } const b = L[0] && YAKIN[L[0][0]]; return b && b.find(q => !var_.has(q) && YER[m].includes(q)); };
    let [na, ni, no, nz] = { elit: [2, kl ? 1 : 3, kl ? 1 : 0, 0], yildiz: [1, kl ? 1 : 2, 1, 0], iyi: [0, kl ? 1 : 2, kl ? 1 : 2, R(3) ? 0 : 1], ortalama: [0, g >= 78 ? 1 : 0, kl ? 1 : 2, kl ? 2 : 1 + R(2)], kotu: [0, 0, R(2), R(2)] }[S];
    /* 84 üstü (Süper Lig'de 80 üstü) herkesin mevkisine uyan bir altını olur */
    if (!na && (g >= 84 || (p[2] === 'TR' && g >= 80))) { na = 1; ni = Math.max(0, ni - 1); if (!imza.length) cek({ KL: ['refleks', 'ucan'], DF: ['duvar', 'kafa', 'kap', 'hiz'], DO: ['uzun', 'ilk', 'pas', 'kap'], OO: ['pas', 'ilk', 'uzun'], FV: ['bitir', 'hiz', 'calim', 'kafa'] }[m], 'altin') && (na = 0); }
    for (const [sv, n] of [['altin', na], ['iyi', ni], ['orta', no]]) for (let i = 0; i < n; i++) if (!((S !== 'kotu' && S !== 'ortalama' || imza.length) && koy(yakisan(), sv))) cek(YER[m], sv);
    const zayif = ZAYIF[m].filter(k => !(k==='degaj' && (var_.has('baslat') || var_.has('uzun'))) &&
      !(k==='yanpas' && var_.has('pas')) && !(k==='laf' && var_.has('ciger')));
    for (let i = 0; i < nz; i++) cek(zayif, 'zayif');
    if (S === 'kotu' && (kult || g < 68)) koy(kl ? 'delik' : ['tahta', 'gec', 'tribun'][R(m === 'FV' ? 3 : 2)], 'kotu');
    const usta = g >= 91 ? Math.min(1.22, 1.10 + (g - 91) * .04) : Math.max(.65, .8 + (g - 87) * .05);   // Çift altın için azalan getiri.
    return L.sort((a, b) => SIRA.indexOf(a[1]) - SIRA.indexOf(b[1])).map(([k, sv]) => ({ k, simge: T[k][0], ad: T[k][1], ne: T[k][2], seviye: sv, altin: sv === 'altin', kotu: sv === 'kotu', usta: sv === 'altin' && S === 'elit', guc: sv === 'altin' ? usta : GUC[sv] * (S === 'elit' && sv === 'iyi' ? 1.3 : 1) }));
  }
  window.tarzlar = p => { if (!p) return []; const n = [p[0], p[1], p[2], p[3], p[6], !!p[8]].join('|'); if (!depo.has(n)) depo.set(n, hesapla(p)); return depo.get(n); };
  // Tercihler kararları değiştirir, reytinge ek puan vermez.
  const gruplar = {
    yaratici: ['Oyun kurucu', 'Lionel Messi|Arda Güler|Kevin De Bruyne|Mesut Özil|Martin Ødegaard|Bruno Fernandes|Florian Wirtz|Alex de Souza|Diego Maradona|Zinedine Zidane|Gheorghe Hagi|Kaká'],
    baglanti: ['Bağlantı forveti','Harry Kane|Johan Cruyff|Karim Benzema'],
    sprinter: ['Çapraz koşu','Kylian Mbappé|Thierry Henry|Ronaldo Nazário|Rafael Leão|Vinícius Júnior'],
    arkaDirek: ['Arka direk','Cristiano Ronaldo|Didier Drogba|Zlatan Ibrahimović|Romelu Lukaku'],
    iceKat: ['İçe kat eden kanat','Mohamed Salah|Bukayo Saka|Lamine Yamal|Raphinha|Michael Olise|Leroy Sané|Kenan Yıldız'],
    derin: ['Savunma arkası','Victor Osimhen|Erling Haaland|Alexander Isak|Jamie Vardy|Burak Yılmaz'],
    firsatci: ['Ceza sahası','Mauro Icardi|Robert Lewandowski|Filippo Inzaghi|Lautaro Martínez|Metin Oktay'],
    bag: ['Pas istasyonu','Xavi|Pedri|Andrés Iniesta|Vitinha|Sergio Busquets|Bernardo Silva|İlkay Gündoğan'],
    dagit: ['Derin oyun kurucu','Andrea Pirlo|Hakan Çalhanoğlu|Joshua Kimmich|Rodri|Luka Modrić|Franz Beckenbauer'],
    avci: ['Top avcısı',"N'Golo Kanté|Lucas Torreira|Moisés Caicedo|Claude Makélélé|Declan Rice|João Neves"],
    bindir: ['Hücumcu bek','Achraf Hakimi|Cafu|Nuno Mendes|Roberto Carlos|Federico Dimarco'],
    sur: ['Alan savunması','Virgil van Dijk|Paolo Maldini|Rúben Dias|William Saliba|Alessandro Bastoni|Franco Baresi|Carles Puyol'],
    baslat: ['Pasör kaleci','Ederson|David Raya|Manuel Neuer|Mike Maignan'],
    cizgi: ['Çizgi kalecisi','Thibaut Courtois|Gianluigi Donnarumma|Iker Casillas|Gianluigi Buffon|Lev Yaşin|Alisson Becker']
  };
  const roller = new Map();
  for (const [rol,[,adlar]] of Object.entries(gruplar)) {
    for (const ad of adlar.split('|')) roller.set(ad,rol);
  }
  function rolSec(p, ana) {
    if (roller.has(p[0])) return roller.get(p[0]);
    switch (p[3]) {
      case 'KL': return ['uzun','baslat'].includes(ana)?'baslat':'cizgi';
      case 'DF': return ['orta','hiz','ciger'].includes(ana)?'bindir':'sur';
      case 'DO': return ['kap','pres','duvar','kritik'].includes(ana)?'avci':ana==='uzun'?'dagit':'bag';
      case 'OO': return ['pas','orta','falso','duran'].includes(ana)?'yaratici':'bag';
      case 'FV': return ({hiz:'sprinter',kafa:'arkaDirek',duvar:'arkaDirek',falso:'iceKat',calim:'iceKat',pas:'baglanti',ilk:'baglanti'})[ana] || 'firsatci';
    }
  }
  window.kartAna = p => window.tarzlar(p).find(t=>t.guc>=.28)?.k || '';
  window.kartRolu = p => p && gruplar[rolSec(p,window.kartAna(p))]?.[0] || '';
  window.tarzMotor = p => {
    if (!p) return {};
    const o = {rol:rolSec(p,window.kartAna(p))};
    for (const t of window.tarzlar(p)) {
      o[t.k] = Math.round(t.guc*100)/100;
      if (t.altin) (o.altin ||= []).push(t.k);
    }
    if (/^(Victor Osimhen|Filippo Inzaghi|Jamie Vardy)$/.test(p[0])) o.ofsayt = 1;
    return o;
  };
  window.TARZ_AD = T; window.tarzSinif = p => sinif(+p[6] || 60);
})();
