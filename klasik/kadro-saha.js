/* Transfer Gecesi 3D sahası (three.js r128). Maç motorunun bandını oynatır: koşu, pas, şut, müdahale, kaleci uçuşu, kart ve sevinçler.
   Sevinç pozları 2D çizimlerdeki SEVINC tablosundan gelir, uzun ince gövdeye uyarlanır. */
window.SAHA = (() => {
  const T = window.THREE; if (!T) return null;
  const { BX, BZ, KG, KY, CX, CZ, PN, TR, HZ } = window.MOTOR, OL = .0125;
  const V3 = (x, y, z) => new T.Vector3(x, y, z), kis = (v, a, b) => Math.max(a, Math.min(b, v)), yum = k => { k = kis(k, 0, 1); return k * k * (3 - 2 * k); }, kar_ = (a, b, k) => a + (b - a) * k;
  const tuval = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
  const SARI = '#ffd566', SAC = ['#2a2320', '#3b2a1e', '#5a3a22', '#1c1c1c', '#8a5a2b', '#d8b25a'];
  const parlak = h => { const c = new T.Color(h); return c.r * .3 + c.g * .59 + c.b * .11; };
  const lin = c => new T.Color(c).convertSRGBToLinear(), mat = (c, o) => { const q = Object.assign({ color: lin(c) }, o); if (q.emissive) q.emissive = lin(q.emissive); return new T.MeshLambertMaterial(q); };

  /* ----- figür: 188 birim boy, uzun bacak, ince gövde ----- */
  const HIP = 94, OMZ = 52, BAS = 75, L1 = 46, L2 = 45, K1 = 30, K2 = 28, G = {};
  function geo() {
    if (G.kafa) return; const sil = (a, b, h, n) => { const g = new T.CylinderGeometry(a, b, h, n || 12); g.translate(0, -h / 2, 0); return g; }, tor = (L, n, z) => { if (L[0][1] > L[L.length - 1][1]) L = L.slice().reverse(); const g = new T.LatheGeometry(L.map(p => new T.Vector2(p[0], p[1])), n); g.scale(1, 1, z || 1); return g; };
    G.kafa = new T.SphereGeometry(17, 24, 18); G.kafa.scale(.94, 1.1, 1); G.sac = new T.SphereGeometry(18, 20, 12, 0, 7, 0, 1.4); G.sac.scale(.96, 1.08, 1.02); G.top = new T.SphereGeometry(20, 18, 12, 0, 7, 0, 1.65); G.dik = new T.ConeGeometry(5, 13, 6); G.topuz = new T.SphereGeometry(7, 12, 10); G.kulak = new T.SphereGeometry(4, 8, 6);
    G.govde = tor([[0, -8], [17.4, -8], [16.6, 0], [15.4, 12], [17.2, 28], [19.6, 41], [20, 48], [17.6, 54.5], [11, 59.5], [6.4, 62.5], [0, 63]], 30, .7); G.boyun = new T.CylinderGeometry(5.6, 6.4, 12, 12); G.kalca = tor([[0, -14], [14, -13], [16, -5], [14.5, 3], [0, 4]], 22, .7);
    G.kol = tor([[0, 2], [5.3, 0], [5.8, -8], [5.2, -17], [4.2, -K1 + 2], [4.3, -K1], [0, -K1 - 3]], 14); G.yen = tor([[0, 8], [4.4, 7], [7.6, 3.4], [8.6, -2], [8.3, -9], [8.2, -19], [7.4, -19.4], [0, -17]], 18); G.onk = tor([[0, 3], [3.6, 2], [4.4, -1], [5, -8], [4, -18], [3.1, -K2 + 2], [0, -K2 + 1]], 14); G.el = new T.SphereGeometry(4.6, 10, 8); G.el.scale(.85, 1.25, .7); G.el.translate(0, -K2 - 2, 0); G.eldv = new T.SphereGeometry(6.4, 10, 8); G.eldv.translate(0, -K2 - 2, 0);
    G.bac = tor([[0, 3], [8.2, 1], [9, -9], [8.5, -19], [7, -32], [5.9, -41], [5.8, -L1], [0, -L1 - 4]], 16, 1.08); G.sort = tor([[0, 5], [6, 4.6], [9.6, 2], [11, -5], [11.6, -18], [12, -28.5], [11.2, -29], [0, -26]], 20, 1.06); G.cor = tor([[0, 3], [5.7, 1], [6.5, -5], [7, -11], [6.5, -18], [5, -28], [4, -L2 + 8], [4.2, -L2 + 3], [0, -L2 + 2]], 16); { const p = G.cor.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); if (z < 0) p.setZ(i, z * (1 + .34 * Math.exp(-((y + 12) ** 2) / 90))); } G.cor.computeVertexNormals(); } G.diz = new T.SphereGeometry(5.9, 12, 10);
    G.ayak = new T.SphereGeometry(6, 16, 12); { const p = G.ayak.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) / 6, y = p.getY(i) / 6; p.setXYZ(i, p.getX(i) * (.84 + .1 * z), y < 0 ? Math.max(-3.4, y * 6) : y * 6 * (.95 - .42 * z), z * 11.2 + 5.2); } G.ayak.computeVertexNormals(); } G.fade = new T.SphereGeometry(18, 20, 10, 0, 7, 0, 1.02); G.fade.scale(.93, 1.16, 1); G.afro = new T.IcosahedronGeometry(19.5, 2); G.afro.scale(1, .92, 1.02); G.uzun = new T.SphereGeometry(15.5, 16, 12); G.uzun.scale(1, 1.25, .62); G.orgu = new T.CylinderGeometry(2.1, 1.4, 15, 6); G.sakal = new T.SphereGeometry(17.5, 18, 8, .1, Math.PI - .2, 2.04, .8); G.sakal.scale(.95, 1.1, 1.01); G.bez = new T.PlaneGeometry(30, 26, 4, 3); G.golge = new T.CircleGeometry(.55, 20); G.golge.rotateX(-Math.PI / 2);
  }
  const yuzler = {};
  /* ten, saç, boy ve sakal: tanınan futbolcuyu uzaktan andırır. Değerler: boy, ten, saç tipi, saç rengi, sakal
     saç: 0 kısa, 1 dik, 2 topuz, 3 uzun, 4 kıvırcık, 5 kel, 6 üstü dolu yanı kısa, 7 örgü */
  const TEN = ['#f6d3b3', '#e8b98f', '#cf9466', '#a86f45', '#7d4d2f', '#5a3624'], SACR = { k: '#1d1714', s: '#e6c56b', h: '#4a3020', c: '#8a5a32', b: '#e9e6df', t: '#b5562a', g: '#8f8f8f' };
  const TIP = {}; `Erling Haaland:1.07,0,2,s,0|Kylian Mbappé:.98,4,6,k,0|Lamine Yamal:.98,3,4,h,0|Harry Kane:1.02,0,0,c,1|Thierry Henry:1.03,4,5,k,1|Michael Olise:1,3,4,h,0|Ousmane Dembélé:.98,4,6,k,1|Khvicha Kvaratskhelia:1,1,3,h,1|Vinícius Júnior:.97,4,6,k,0|Zlatan Ibrahimović:1.07,1,2,k,1|Raphinha:.97,2,0,k,1|Lautaro Martínez:.95,1,6,k,1|Didier Drogba:1.04,5,3,k,1|Victor Osimhen:1.02,5,6,s,0|Bukayo Saka:.97,4,6,k,0|Julián Álvarez:.94,1,0,h,0|Mohamed Salah:.96,2,4,k,1|Luis Díaz:.97,3,6,k,0|Désiré Doué:.99,4,7,k,0|Alexander Isak:1.05,4,6,k,0|Rafael Leão:1.03,4,7,k,0|Jérémy Doku:.93,4,7,k,0|Hakan Şükür:1.03,1,0,k,0|Mason Greenwood:.98,2,6,k,0|Viktor Gyökeres:1.02,0,6,s,1|Hugo Ekitike:1.04,4,6,k,0|Bradley Barcola:.99,4,7,k,0|Marcus Thuram:1.05,4,6,k,1|Christian Pulisic:.96,0,0,h,1|Serhou Guirassy:1.03,5,6,k,1|Metin Oktay:.98,1,0,k,0|Leroy Sané:1,3,4,k,0|Dušan Vlahović:1.04,0,6,h,1|Cody Gakpo:1.05,3,6,k,0|Rodrygo:.95,3,6,k,0|Anthony Gordon:.98,0,3,s,0|Ricardo Quaresma:.96,2,1,k,1|Benjamin Šeško:1.06,0,6,h,0|Serge Gnabry:.96,4,6,k,1|Patrik Schick:1.03,0,3,h,1|Pelé:.96,5,0,k,0|Ronaldo Nazário:1,3,5,k,0|Johan Cruyff:.97,0,3,h,0|Romelu Lukaku:1.05,5,6,k,1|Kerem Aktürkoğlu:.95,1,0,k,1|Barış Alper Yılmaz:1.02,1,6,k,1|Mauro Icardi:.99,1,6,s,1|Cristiano Ronaldo:1.03,1,6,k,0|Lionel Messi:.92,0,0,h,2|Neymar:.96,2,1,h,1|Robert Lewandowski:1.02,0,0,h,0|Diego Maradona:.88,2,4,k,0|Zinedine Zidane:1.02,1,5,k,0|Ronaldinho:.99,3,3,k,0|Pedri:.95,1,0,k,0|Vitinha:.92,1,0,k,1|Andrés Iniesta:.91,0,5,h,0|Kaká:1.02,0,0,h,0|Jude Bellingham:1.02,3,6,k,0|Federico Valverde:1,0,0,h,0|João Neves:.92,1,0,k,0|Gheorghe Hagi:.94,1,0,k,0|Martin Ødegaard:.96,0,0,c,0|Florian Wirtz:.96,0,0,c,0|Cole Palmer:1.02,1,6,h,0|Bruno Fernandes:.98,1,0,k,1|Nicolò Barella:.93,1,0,h,1|Alex de Souza:.95,2,0,k,0|Dominik Szoboszlai:1.02,0,6,h,1|Arda Güler:.96,0,0,h,0|Rayan Cherki:.96,2,4,k,0|Phil Foden:.93,0,6,h,0|Scott McTominay:1.05,0,0,c,0|Kenan Yıldız:1.01,1,3,h,0|Kevin De Bruyne:1,0,0,t,0|Adrien Rabiot:1.03,1,3,h,1|Paulo Dybala:.95,1,0,h,0|Sergen Yalçın:.97,1,0,k,0|Hakan Çalhanoğlu:.97,1,0,k,1|İlkay Gündoğan:.97,1,0,k,1|Andrea Pirlo:.96,0,3,h,2|Xavi:.91,1,0,k,0|Declan Rice:1.02,0,6,c,1|Rodri:1.05,0,0,k,0|Joshua Kimmich:.95,0,0,s,0|Patrick Vieira:1.06,5,5,k,0|Sergio Busquets:1.04,0,0,k,1|Claude Makélélé:.9,5,5,k,0|Moisés Caicedo:.96,4,0,k,0|Sandro Tonali:.99,0,3,h,1|Ryan Gravenberch:1.04,4,7,k,0|Aurélien Tchouaméni:1.03,5,6,k,0|Frenkie de Jong:.98,0,3,s,0|Emre Belözoğlu:.92,1,0,k,0|N'Golo Kanté:.88,5,5,k,0|Eduardo Camavinga:.99,5,7,k,0|Paolo Maldini:1.03,0,3,h,0|Franz Beckenbauer:1,0,4,h,0|Franco Baresi:.95,0,0,h,0|Sergio Ramos:1,1,2,h,2|Roberto Carlos:.88,3,5,k,0|William Saliba:1.06,5,0,k,0|Achraf Hakimi:.98,3,0,k,1|Nuno Mendes:.97,4,6,k,0|Cafu:.95,3,0,k,0|Fabio Cannavaro:.94,1,0,k,0|Gabriel Magalhães:1.05,3,6,k,1|Carles Puyol:.96,1,4,h,0|Rúben Dias:1.03,1,0,k,1|Alessandro Bastoni:1.05,0,0,h,0|Joško Gvardiol:1.02,0,0,k,1|Virgil van Dijk:1.09,3,2,k,2|Federico Dimarco:.94,1,6,h,1|Marquinhos:.99,2,0,k,0|Willian Pacho:1.03,5,6,k,0|Micky van de Ven:1.07,1,0,h,0|Trent Alexander-Arnold:.98,3,6,k,1|Pau Cubarsí:1.01,0,0,h,0|Jules Koundé:.97,5,7,k,0|Bremer:1.03,4,0,k,0|Reece James:.98,3,6,k,0|Cristian Romero:1.01,1,6,k,1|Éder Militão:1.01,4,6,k,0|Dean Huijsen:1.08,0,3,s,0|Antonio Rüdiger:1.05,5,0,k,1|Davinson Sánchez:1.03,5,6,k,0|Milan Škriniar:1.04,0,6,h,1|Bülent Korkmaz:1,1,0,k,0|Abdülkerim Bardakcı:1.02,1,0,k,1|Lev Yaşin:1.04,0,0,h,0|Gianluigi Buffon:1.05,1,3,h,1|Iker Casillas:1,1,0,k,0|Gianluigi Donnarumma:1.09,0,0,h,1|Thibaut Courtois:1.1,0,0,h,1|Alisson Becker:1.05,0,0,h,2|Mike Maignan:1.05,5,0,k,2|Ederson:1.03,1,5,k,2|Emiliano Martínez:1.07,0,6,k,1|Manuel Neuer:1.05,0,0,s,0|Rüştü Reçber:1.03,1,3,k,0|Uğurcan Çakır:1.04,1,0,k,1|André Onana:1.03,5,6,k,0|Necip Uysal:.95,1,0,k,1|Sabri Sarıoğlu:.93,1,0,k,0`.split('|').forEach(q => { const i = q.lastIndexOf(':'); TIP[q.slice(0, i)] = q.slice(i + 1).split(','); });
  function tipi(p, i) {
    const t = TIP[p[0]]; if (t) return { boy: +t[0], ten: +t[1], sac: +t[2], sr: SACR[t[3]], sakal: +t[4] }; const h = [...p[0]].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7), ten = [0, 1, 1, 2, 1, 3][h % 6], m = p[3];
    return { boy: (m === 'KL' ? 1.04 : m === 'DF' ? 1.01 + (h % 4) * .012 : m === 'OO' ? .95 + (h % 4) * .01 : .96 + (h % 6) * .015), ten, sac: [0, 6, 0, 1, 3, 4, 6][h % 7], sr: ten > 1 ? SACR.k : [SACR.k, SACR.h, SACR.h, SACR.c, SACR.s][(h >> 3) % (ten ? 3 : 5)], sakal: (h >> 5) % 3 === 0 ? 1 : 0 };
  }
  function yuz(tip, ten) {
    const s = SEVINC[tip] || {}, k = s.on === 'maske' ? 'm' : 'n', an = k + ten; if (yuzler[an]) return yuzler[an]; const T_ = TEN[ten], koyu = new T.Color(T_).offsetHSL(0, .02, -.13).getStyle();
    return yuzler[an] = tuval(512, 256, (x, w, h) => {
      x.fillStyle = T_; x.fillRect(0, 0, w, h); const c = 128, y = 120; x.lineCap = 'round'; x.fillStyle = koyu; x.globalAlpha = .35; x.beginPath(); x.ellipse(c, y - 2, 44, 15, 0, 0, 7); x.fill(); x.globalAlpha = 1;
      if (k === 'm') { x.fillStyle = '#15191a'; x.beginPath(); x.ellipse(c, y, 60, 22, 0, 0, 7); x.fill(); }
      [-20, 20].forEach(d => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(c + d, y, 8, 5.5, 0, 0, 7); x.fill(); x.fillStyle = '#231a14'; x.beginPath(); x.ellipse(c + d, y + .5, 4.2, 5, 0, 0, 7); x.fill(); });
      if (k !== 'm') { x.strokeStyle = '#2a1c12'; x.lineWidth = 5; [-1, 1].forEach(d => { x.beginPath(); x.moveTo(c + d * 10, y - 11); x.quadraticCurveTo(c + d * 20, y - 16, c + d * 30, y - 10); x.stroke(); }); }
      x.strokeStyle = koyu; x.lineWidth = 4.5; x.beginPath(); x.moveTo(c - 2, y + 2); x.lineTo(c + 5, y + 20); x.lineTo(c - 5, y + 21); x.stroke(); x.strokeStyle = '#7d3b34'; x.lineWidth = 4.5; x.beginPath(); x.moveTo(c - 13, y + 36); x.quadraticCurveTo(c, y + 41, c + 13, y + 36); x.stroke();
    });
  }
  function forma3(r, no, kaleci, fm) {
    const ink = fm && fm[2] ? fm[2] : parlak(r) > .55 ? '#10242a' : '#ffffff', ser = new T.Color(r).offsetHSL(0, 0, parlak(r) > .7 ? -.16 : -.1).getStyle();
    return tuval(512, 256, (x, w, h) => {
      x.fillStyle = r; x.fillRect(0, 0, w, h); if (fm && !kaleci) {
        const c2 = fm[1], d = fm[3]; x.fillStyle = c2; if (d === 'yari') { x.fillRect(128, 0, 256, h); } else if (d === 'cizgi') { for (let i = 0; i < 8; i++) x.fillRect(i * 64 + 16, 0, 30, h); } else if (d === 'bant') { x.fillRect(0, 0, w, 26); [128, 384].forEach(c => x.fillRect(c - 8, 0, 16, h)); } else if (d === 'kol') { [0, 256, 512].forEach(c => x.fillRect(c - 34, 0, 68, h * .55)); } else { x.fillRect(0, 0, w, 12); }
        if (no == null) return; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 112px "Baloo 2",sans-serif'; const yaz = (t, X, Y) => { x.lineWidth = 12; x.strokeStyle = parlak(ink) > .5 ? '#10242a' : '#ffffff'; x.strokeText(t, X, Y); x.fillStyle = ink; x.fillText(t, X, Y); }; yaz(no, 256, 128); x.font = '800 62px "Baloo 2",sans-serif'; [0, 512].forEach(c => yaz(no, c, 122)); kumas(x, w, h, no); return;
      } if (kaleci) { x.fillStyle = ser; for (let i = 0; i < 8; i++) x.fillRect(0, i * 32, w, 14); } else { x.fillStyle = ser; [128, 384].forEach(c => x.fillRect(c - 26, 0, 52, h)); x.fillStyle = ink; x.globalAlpha = .9; x.fillRect(0, 12, w, 7); x.globalAlpha = 1; }
      if (no == null) return kumas(x, w, h, 3); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 112px "Baloo 2",sans-serif'; x.fillText(no, 256, 128); x.font = '800 62px "Baloo 2",sans-serif'; [0, 512].forEach(c => x.fillText(no, c, 122)); kumas(x, w, h, no);
    });
  }
  /* kumaş: kat izi, koltuk altı ve bel gölgesi; düz boyalı plastik görüntüyü kırar */
  function kumas(x, w, h, no) {
    x.save(); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(.3, 'rgba(0,0,0,0)'); g.addColorStop(.72, 'rgba(0,0,0,.05)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    [[128, 1], [384, -1]].forEach(([c, s]) => { const q = x.createRadialGradient(c, 78, 4, c, 78, 70); q.addColorStop(0, 'rgba(0,0,0,.3)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(c - 70, 0, 140, 180); });
    let r = no * 7919 + 13; const R_ = () => (r = r * 16807 % 2147483647) / 2147483647; x.lineCap = 'round'; if (x.filter != null) x.filter = 'blur(3px)'; for (let i = 0; i < 26; i++) { const X = R_() * w, Y = h * (.42 + R_() * .56), L = 26 + R_() * 60, e = (R_() - .5) * 46; [['rgba(0,0,0,.2)', 0], ['rgba(255,255,255,.14)', 5]].forEach(([c, d_]) => { x.strokeStyle = c; x.lineWidth = 3 + R_() * 4; x.beginPath(); x.moveTo(X - L / 2, Y + d_ - e / 2); x.quadraticCurveTo(X, Y + d_ + 9, X + L / 2, Y + d_ + e / 2); x.stroke(); }); } x.restore();
  }
  const serit = (r, c2, L) => tuval(16, 64, (x, w, h) => { x.fillStyle = r; x.fillRect(0, 0, w, h); x.fillStyle = c2; L.forEach(q => x.fillRect(0, h * (1 - q[1]), w, h * (q[1] - q[0]))); });
  function figurYap(o, renk, kaleci, hakem, fm) {
    geo(); const kok = new T.Group(), gv = new T.Group(), g = new T.Group(), ust = new T.Group(); kok.add(gv); gv.position.y = HIP * OL; gv.add(g); g.scale.setScalar(OL); g.add(ust); const ad = o.p[0];
    const tip = hakem ? 'kollar' : sevincTip(o.p), gr = hakem ? { boy: 1, ten: 1, sac: 0, sr: SACR.k, sakal: 0 } : tipi(o.p), TN = TEN[gr.ten], r = kaleci ? (parlak(renk) > .5 ? '#3b2f66' : '#c8f04a') : renk, ac = parlak(r) > .55, m = { ten: mat(TN), forma: mat('#fff', { map: forma3(r, hakem ? null : o.no, kaleci, fm) }), yen: mat('#fff', { map: serit(fm && !kaleci && fm[3] === 'kol' ? fm[1] : r, fm && !kaleci ? fm[3] === 'kol' ? r : fm[1] : hakem ? '#3a4348' : '#ffffff', [[.17, .29]]) }), sort: mat(hakem ? '#16191c' : fm && !kaleci && fm[4] ? fm[4] : ac ? '#10242a' : '#ffffff'), cor: mat('#fff', { map: serit(hakem ? '#16191c' : r, hakem ? '#8a949a' : fm && !kaleci ? fm[1] : '#ffffff', [[.76, .85], [.63, .69]]) }), ayak: mat(hakem ? '#101214' : ['#1c2b2a', '#ff5a3c', '#e9f23c', '#ffffff'][ad.length % 4]), sac: mat(gr.sr), yuz: mat('#fff', { map: yuz(tip, gr.ten) }), el: mat(kaleci ? '#f4f6f8' : TN) }; kok.scale.setScalar(gr.boy);
    const ek = (p, ge, ma, x, y, z) => { const q = new T.Mesh(ge, ma); q.position.set(x || 0, y || 0, z || 0); q.castShadow = true; p.add(q); return q; };
    ek(g, G.kalca, m.sort); ek(ust, G.govde, m.forma); ek(ust, G.boyun, m.ten, 0, 62); const kafa = new T.Group(); kafa.position.set(0, BAS + 6, 1); ust.add(kafa); ek(kafa, G.kafa, m.yuz); ek(kafa, G.kulak, m.ten, -16, -1, 0); ek(kafa, G.kulak, m.ten, 16, -1, 0);
    kafa.scale.setScalar(.84); const sk = gr.sac; if (sk === 4) { const h = ek(kafa, G.afro, m.sac, 0, 7.5, -3.5); h.rotation.x = -.3; } else if (sk !== 5) { const h = ek(kafa, sk === 6 ? G.fade : G.sac, m.sac, 0, sk === 6 ? 1.4 : .6, -.6); h.rotation.x = sk === 6 ? -.22 : -.36; }
    if (sk === 1) [-7, 0, 7].forEach(x => { ek(kafa, G.dik, m.sac, x, 19, 1); }); if (sk === 2) ek(kafa, G.topuz, m.sac, 0, 8, -19); if (sk === 3) ek(kafa, G.uzun, m.sac, 0, -7, -8.5); if (sk === 7) for (let i = 0; i < 9; i++) { const a = Math.PI * (.08 + i * .105), q = ek(kafa, G.orgu, m.sac, Math.cos(a) * 16, 1, -Math.sin(a) * 15 - 1); q.rotation.set(-Math.sin(a) * .25, 0, Math.cos(a) * .28); }
    if (gr.sakal) { m.kir = mat(gr.sakal > 1 ? gr.sr : '#' + new T.Color(TN).lerp(new T.Color(gr.sr), .5).getHexString()); const q = ek(kafa, G.sakal, m.kir, 0, gr.sakal > 1 ? -1.6 : -.2, .2); if (gr.sakal > 1) q.scale.set(1.04, 1.1, 1.06); else q.scale.set(.985, .97, .99); }
    const uzuv = (p, x, y, b1, A, B) => { const a = new T.Group(), b = new T.Group(); a.position.set(x, y, 0); b.position.set(0, -b1, 0); a.add(b); p.add(a); A.forEach(q => ek(a, q[0], q[1])); B.forEach(q => ek(b, q[0], q[1])); return [a, b]; };
    const K = [[G.kol, m.ten], [G.yen, m.yen]], Ka = [[G.onk, kaleci ? m.yen : m.ten], [kaleci ? G.eldv : G.el, m.el]], B = [[G.bac, m.ten], [G.sort, m.sort]], Ba = [[G.cor, m.cor], [G.diz, m.ten]], ay = (E_) => { const q = new T.Group(); q.position.y = -L2; ek(q, G.ayak, m.ayak); E_[1].add(q); E_.push(q); return E_; };
    const E = { l: uzuv(ust, -20, OMZ, K1, K, Ka), r: uzuv(ust, 20, OMZ, K1, K, Ka), al: ay(uzuv(g, -9, -4, L1, B, Ba)), ar: ay(uzuv(g, 9, -4, L1, B, Ba)) };
    const bez = new T.Mesh(G.bez, mat(r, { side: 2 })); bez.position.set(0, -K2 - 14, 0); bez.visible = false; E.r[1].add(bez);
    const s = hakem ? {} : SEVINC[tip] || {}, aks = new T.Group(); aks.visible = false; if (s.on === 'tac') { kafa.add(aks); const t = new T.Mesh(new T.CylinderGeometry(15, 13, 11, 8, 1, true), mat('#ffd43f', { side: 2, emissive: '#5c4400' })); t.position.y = 21; aks.add(t); for (let i = 0; i < 6; i++) { const c = new T.Mesh(new T.ConeGeometry(4, 9, 5), t.material); c.position.set(Math.sin(i * 1.047) * 14, 30, Math.cos(i * 1.047) * 14); aks.add(c); } } else g.add(aks);
    if (s.on === 'tahta') { const t = new T.Mesh(new T.SphereGeometry(1, 18, 10), mat('#fdf6e0')); t.scale.set(84, 4, 20); t.position.y = -HIP - 1; aks.add(t); }
    let kart = null; if (hakem) { kart = new T.Mesh(new T.BoxGeometry(13, 18, 1), new T.MeshBasicMaterial({ color: '#ffd400' })); kart.position.set(0, -K2 - 14, 0); kart.visible = false; E.r[1].add(kart); }
    const golge = new T.Mesh(G.golge, new T.MeshBasicMaterial({ color: '#04140c', transparent: true, opacity: .32, depthWrite: false })); golge.position.y = .02; kok.add(golge);
    return { boy: gr.boy, bez, kok, gv, g, ust, kafa, E, m, aks, golge, kart, tip, o, kaleci, pos: V3(0, 0, 0), hiz: V3(0, 0, 0), yon: 0, ilkH: 1, dy: 0, adim: Math.random() * 6, an: [], poz: null, zip: 0, egim: 0, one: 0, gizli: 0 };
  }

  /* ----- pozlar ----- */
  const Q = new T.Quaternion(), Q2 = new T.Quaternion(), EU = new T.Euler(), ASAGI = V3(0, -1, 0), d1 = V3(0, 0, 0), d2 = V3(0, 0, 0), kutup = V3(0, 0, 0), h_ = V3(0, 0, 0);
  const don = (g, x, z, k, y) => { EU.set(x, y || 0, z || 0); Q.setFromEuler(EU); g.quaternion.slerp(Q, k); };
  function ulas(E, a, b, hx, hy, hz, px, py, pz, k) {   // iki kemikli uzuv: kökten hedefe, dirsek/diz p yönüne
    h_.set(hx, hy, hz); const D = kis(h_.length(), Math.abs(a - b) + 4, a + b - .2); h_.normalize(); kutup.set(px, py, pz); kutup.addScaledVector(h_, -kutup.dot(h_)); if (kutup.lengthSq() < 1e-4) kutup.set(0, 0, 1); kutup.normalize();
    const c = (a * a + D * D - b * b) / (2 * a * D), s = Math.sqrt(Math.max(0, 1 - c * c)); d1.copy(h_).multiplyScalar(a * c).addScaledVector(kutup, a * s); d2.copy(h_).multiplyScalar(D).sub(d1); d1.normalize(); d2.normalize();
    Q.setFromUnitVectors(ASAGI, d1); E[0].quaternion.slerp(Q, k); Q2.copy(Q).invert(); d2.applyQuaternion(Q2); Q.setFromUnitVectors(ASAGI, d2); E[1].quaternion.slerp(Q, k);
  }
  const kolU = (f, a, x, y, z, k, px, py, pz) => ulas(f.E[a], K1, K2 + 2, x, y, z, px == null ? (a === 'l' ? -1 : 1) : px, py == null ? -.4 : py, pz == null ? -.5 : pz, k);
  const bacU = (f, a, x, y, z, k, px, pz) => ulas(f.E[a], L1, L2, x, y, z, px || 0, 0, pz == null ? 1 : pz, k);
  const govde = (f, y, rx, rz, ry, k) => { f.gv.position.y += (y - f.gv.position.y) * k; f.gv.rotation.x += (rx - f.gv.rotation.x) * k; f.gv.rotation.z += (rz - f.gv.rotation.z) * k; f.gv.rotation.y += ((ry || 0) - f.gv.rotation.y) * k; };
  const H0 = HIP * OL;
  function sevincPoz(f, t, k) {
    const s = SEVINC[f.tip] || SEVINC.kollar, per = s.g === 'titre' ? .1 : .56; let w = (1 - Math.cos(t / per * Math.PI)) / 2; if (s.g === 'siu') { const u = t % 1.7 / 1.7; w = u < .36 ? 0 : u < .52 ? (u - .36) / .16 : u < .96 ? 1 : (1 - u) / .04; }
    const ara = h => h.length > 2 ? [kar_(h[0], h[2], w), kar_(h[1], h[3], w)] : [h[0], h[1] + w * 2]; don(f.ust, 0, 0, k); f.kafa.rotation.set(s.goz === 'yukari' ? -.4 : 0, 0, 0);
    [['l', 75, 1, -20], ['r', 125, -1, 20]].forEach(([a, sx, yon, X0]) => {
      const [tx, ty] = ara(s[a]), q = ik(sx, 92, tx, ty, yon * (s.kol || 1)), A_ = q[0] * Math.PI / 180, ex = sx - Math.sin(A_) * 31, ey = 92 + Math.cos(A_) * 31, bas = Math.hypot(tx - 100, ty - 48) < 50 && ty < 78, ic = Math.abs(tx - 100) < 34; let hx, hy;
      if (bas) { hx = (tx - 100) * .68 - X0; hy = BAS + 6 - (ty - 48) * .68 - OMZ; } else { hx = (tx - sx) * .94 + (ic ? (100 - sx) * .2 : 0); hy = -(ty - 92) * .94; } const tz = ic ? (ty > 74 ? 19 : ty > 36 ? 20 : 4) : 4;
      kolU(f, a, hx, hy, tz, k, ex - (sx + tx) / 2, -(ey - (92 + ty) / 2), ic ? 6 : -4);
    });
    const diz = s.g === 'kay', bag = s.g === 'havada', yk = (s.y || 0) * 1.3;
    [['al', 89, [86, 208], -9], ['ar', 111, [114, 208], 9]].forEach(([a, sx, v, X0]) => { const [tx, ty] = ara(s[a] || v), yan = X0 < 0 ? -1 : 1; if (diz) return bacU(f, a, yan * 7, -46, -38, k, yan * .2, 3); if (bag) return bacU(f, a, -yan * 13, -22, 24, k, yan * 3, .5); bacU(f, a, tx - 100 - X0, -kis((ty - 150) * 1.52, 10, 90) + 1, f.tip === 'yoga' && a === 'ar' ? 8 : 0, k, yan * .4, 1); });
    const b = Math.sin(t / .42 * Math.PI / 2); let py = 0, rz = 0, ry = 0, rx = 0, px = 0;
    if (s.g === 'zip') py = Math.abs(Math.sin(t / .42 * Math.PI)) * .3; else if (s.g === 'ucak') { rz = Math.sin(t * 3.4) * .3; px = Math.sin(t * 3.4) * .3; } else if (s.g === 'sal') rz = Math.sin(t * 3.6) * .07; else if (s.g === 'dans') { rz = b * .13; px = b * .18; ry = b * .35; py = -.05 + Math.abs(b) * .05; }
    else if (s.g === 'sorf') { rz = Math.sin(t * 3.4) * .17; py = -.12 + Math.sin(t * 3.4) * .05; } else if (s.g === 'titre') px = (Math.floor(t * 28) % 2 ? 1 : -1) * .015; else if (bag) py = -.9 + Math.sin(t * 2.4) * .012; else if (diz) { rx = -.14; py = -.56; }
    else if (s.g === 'siu') { const u = t % 1.7 / 1.7; if (u > .08 && u < .52) { const v = (u - .08) / .44; py = Math.sin(v * Math.PI) * .7; ry = v * Math.PI * 2; } }
    f.gv.position.x += (px - f.gv.position.x) * k; f.gv.position.y += (H0 + py - (bag || diz ? 0 : yk * OL * .5) - f.gv.position.y) * Math.min(1, k * 2); f.gv.rotation.set(rx, ry, rz); f.aks.visible = true;
  }
  /* ----- sahadaki hareket -----
     Koşu: basan ayak yerde sabit kalır (kaymaz), savrulan ayak hıza göre yükselir. Vuruş ve dokunuşta ayak topun gerçek yerine uzanır. */
  let sahipN = -1, F_ = [];
  const EY = new T.Euler(0, 0, 0, 'YXZ'), w1 = V3(0, 0, 0), w2 = V3(0, 0, 0), qg = new T.Quaternion(), qs = new T.Quaternion(), q3 = new T.Quaternion(), kesir = v => v - Math.floor(v), can = (u, a) => { const v = kis(1 - Math.abs(u) / a, 0, 1); return v * v * (3 - 2 * v); };
  function yerel(f, x, z) { const y = f.kok.rotation.y, c = Math.cos(y), s = Math.sin(y), dx = (x - f.pos.x) / f.boy, dz = (z - f.pos.z) / f.boy; return [dx * c - dz * s, dx * s + dz * c]; }   // dünyadan gövdeye: [yan, ileri]
  function bacakHedef(f, a, x, y, z, egim, k) {   // metre cinsinden, yere göre; eğimi ayak bileği düzeltir
    const yan = a === 'al' ? -1 : 1, E = f.E[a]; w1.set(x, y + 4.7 * OL - f.gv.position.y, z).applyQuaternion(qg).divideScalar(OL); w1.x -= yan * 9; w1.y += 4; ulas(E, L1, L2, w1.x, w1.y, w1.z, yan * .12, .1, 1, k);
    qs.copy(f.gv.quaternion).multiply(E[0].quaternion).multiply(E[1].quaternion).invert(); EY.set(egim, (f.yawE || 0) + yan * .12, 0); q3.setFromEuler(EY); qs.multiply(q3); E[2].quaternion.slerp(qs, k);
  }
  const elH = (f, a, w, k) => { w2.copy(w); f.ust.worldToLocal(w2); kolU(f, a, w2.x - (a === 'l' ? -20 : 20), w2.y - OMZ, w2.z, k); };
  /* Adım kilidi: basan ayak dünyada sabit durur, savrulan ayak bir sonraki basacağı yere gider. Dönüşte, yan ve geri koşuda ayak kaymaz. */
  function ayaklar(f, dt, v, fr, ds, faz, kos, dep, ac) {
    const y0 = f.kok.rotation.y + (f.yawE || 0), sx = Math.cos(y0), sz = -Math.sin(y0), ev = i => { const q = (i ? 1 : -1) * ac * f.boy; return [f.pos.x + sx * q, f.pos.z + sz * q]; }; if (!f.ay) f.ay = [0, 1].map(i => { const h = ev(i); return { x: h[0], z: h[1], b: 1, s: 0, p0: 0, lx: h[0], lz: h[1], y: 0, e: 0 }; });
    f.ay.forEach((A, i) => {
      const [hx, hz] = ev(i), d = Math.hypot(A.x - hx, A.z - hz);
      if (d > 2.2) { A.x = hx; A.z = hz; A.b = 1; A.s = 0; }
      if (fr) {
        const q = kesir(faz + i * .5); A.s = 0;
        if (q < ds) { A.b = 1; const p = q / ds; A.y = p > .62 ? (p - .62) * (.16 + .2 * kos) : 0; A.e = p > .62 ? (p - .62) * 2.1 * (.3 + kos) : p < .14 ? -.24 * kos : 0; const m = .8 * f.boy; if (d > m) { A.x = hx + (A.x - hx) * m / d; A.z = hz + (A.z - hz) * m / d; } }
        else { const p = (q - ds) / (1 - ds); if (A.b) { A.b = 0; A.lx = A.x; A.lz = A.z; A.p0 = p; A.y0 = A.y; } const w = yum((p - A.p0) / (1.001 - A.p0)), kal = (1 - p) * (1 - ds) / fr + ds / fr * (.46 - .06 * dep); A.x = kar_(A.lx, hx + f.hiz.x * kal, w); A.z = kar_(A.lz, hz + f.hiz.z * kal, w); A.y = (.05 + .064 * v) * Math.sin(Math.PI * Math.pow(p, .74)) + (A.y0 || 0) * (1 - w); A.e = p < .55 ? .6 + .75 * kos * Math.sin(p * 3.4) : .35 - (p - .55) * 1.25; }
      } else {
        const o = f.ay[1 - i]; if (!A.b && !A.s) { A.s = .001; A.lx = A.x; A.lz = A.z; } if (A.b && !A.s && !o.s && d > .17) { A.s = .001; A.lx = A.x; A.lz = A.z; A.b = 0; }
        if (A.s) { A.s = Math.min(1, A.s + dt / .26); const w = yum(A.s); A.x = kar_(A.lx, hx, w); A.z = kar_(A.lz, hz, w); A.y = Math.max(A.y * (1 - w), .075 * Math.sin(Math.PI * A.s)); A.e = .3 * Math.sin(Math.PI * A.s); if (A.s >= 1) { A.s = 0; A.b = 1; } } else { A.y = 0; A.e = 0; }
      }
    });
    return f.ay.map(A => { const [x, z] = yerel(f, A.x, A.z); return [x, A.y, z, A.e]; });
  }
  const harman = (Y, i, h, g) => { Y[i] = Y[i].map((o, n) => kar_(o, h[n], g)); }, arasi = (w, a, b) => yum((w - a) / (b - a)), tepe = (w, a, b, c, d) => arasi(w, a, b) * (1 - arasi(w, c, d));
  /* Çalım koreografisi. c: çıkış tarafı (gövdede x işareti), D: çıkış tarafındaki ayak, I: sahte taraftaki ayak. Döndürdüğü: yatış, öne eğim, çökme, dönüş, kol açıklığı */
  function calPoz(f, a, w, Y, top) {
    const c = -a.yan, D = c > 0 ? 1 : 0, I = 1 - D, [bx, bz] = yerel(f, top.x, top.z), by = top.y / f.boy; let yat = 0, on = .1, cok = .1, yaw = 0, kol = 1, tw = 0;
    if (a.tur === 'feyk') { const s = tepe(w, .04, .3, .48, .7), g = arasi(w, .62, .88); yat = -.5 * s + .4 * g; cok = .1 + .13 * s; tw = -.45 * s + .35 * g; harman(Y, I, [-c * .5, .02, .12, 0], s * .95); harman(Y, D, [bx - c * .12, .07, bz - .13, .2], tepe(w, .55, .72, .88, 1)); }
    else if (a.tur === 'makas') {
      const n = a.cift ? 2 : 1, w2_ = kis(w / .74, 0, .999) * n, k = Math.floor(w2_), q = w2_ - k, son = k === n - 1, i = son ? I : D, yn = i ? 1 : -1, r = q * 5 - 1.1, g = tepe(q, 0, .16, .84, 1) * (w < .74 ? 1 : 0), s = Math.sin(Math.PI * q) * (w < .74 ? 1 : 0), it = arasi(w, .74, .92);
      harman(Y, i, [bx - yn * Math.cos(r) * .32, .27 + .06 * Math.sin(r), bz + Math.sin(r) * .32, .35], g); harman(Y, 1 - i, [-yn * .2, 0, .02, 0], g * .7); yat = -yn * 0 + (yn * c > 0 ? 1 : -1) * .3 * s + .36 * it; tw = yn * .4 * s * .8; cok = .13; harman(Y, D, [bx - c * .13, .07, bz - .12, .2], tepe(w, .72, .84, .92, 1)); }
    else if (a.tur === 'rulet') {
      yaw = c * 6.2832 * arasi(w, .16, .9); cok = .12; on = .16; yat = .16 * Math.sin(w * Math.PI); const cs = Math.cos(yaw), sn = Math.sin(yaw), x = bx * cs - bz * sn, z = bx * sn + bz * cs; a.taban = 1; harman(Y, D, [bx, by + .2, bz, .15], tepe(w, .02, .14, .34, .46)); harman(Y, I, [bx, by + .2, bz, .15], tepe(w, .42, .54, .76, .9)); kol = 1.3; }
    else if (a.tur === 'bacak') { const s = tepe(w, 0, .3, .45, .62); yat = -.24 * s + .34 * arasi(w, .62, .95); tw = -.3 * s; harman(Y, I, [bx, .07, bz - .15, .1], tepe(w, .38, .58, .7, .9)); if (w > .55 && w < .8) harman(Y, I, [bx * .6, .12, .55, .1], tepe(w, .58, .66, .72, .8)); }
    else if (a.tur === 'elastik') { const s = tepe(w, .08, .4, .5, .66), g = arasi(w, .58, .85), yn = kar_(c * .15, -c * .15, arasi(w, .42, .58)); yat = -.46 * s + .42 * g; tw = -.4 * s + .3 * g; cok = .14; harman(Y, I, [bx + yn, .09, bz - .04, .2], tepe(w, .06, .2, .86, .98)); harman(Y, D, [c * .3, 0, -.12, 0], .7 * tepe(w, .1, .3, .8, .95)); }
    else if (a.tur === 'icecek') { const s = tepe(w, 0, .28, .4, .56), g = arasi(w, .45, .85); yaw = c * .95 * g * (1 - arasi(w, .92, 1)); yat = -.26 * s + .48 * g; cok = .1 + .16 * tepe(w, .2, .5, .75, 1); on = .05; harman(Y, I, [bx - c * .15, .08, bz + .03, .1], tepe(w, .3, .45, .86, 1)); harman(Y, D, [c * .3, 0, .22, 0], .85 * tepe(w, .2, .42, .7, .9)); kol = 1.3; }
    else if (a.tur === 'arkadan') { const s = tepe(w, .04, .28, .36, .5), g = arasi(w, .48, .9); yaw = c * 1.5 * g; yat = -.12 * s + .3 * g; on = -.12 * s + .2 * g; tw = -.55 * s; cok = .08 + .12 * g; harman(Y, I, [-c * .28, .42, -.55, 1.1], s); harman(Y, I, [bx - c * .05, .1, bz + .17, -.1], tepe(w, .4, .54, .9, 1)); harman(Y, D, [c * .16, 0, .1, 0], .85 * tepe(w, .1, .3, .84, .98)); kol = 1.4; }
    else if (a.tur === 'kacgoc') { const g = arasi(w, .6, .95); yat = -.18 * tepe(w, 0, .3, .5, .7) + .42 * g; harman(Y, I, [bx + c * .08, .08, bz - .14, .2], tepe(w, .36, .56, .68, .88)); if (w > .56) harman(Y, I, [bx * .5 - c * .1, .16, .6, .1], tepe(w, .56, .66, .7, .84)); }
    else { const h = tepe(w, .5, .66, .92, 1), g = tepe(w, .06, .24, .5, .62); on = .16 + .34 * h; cok = .1; harman(Y, D, [bx * .5 + c * .03, .06 + Math.max(0, by - .2) * .5, bz + .16, .2], g); harman(Y, I, [bx - c * .04, .06, bz - .16, .5], g); harman(Y, I, [-c * .05, .62 * arasi(w, .6, .85) + .1, -.5, 1.4], h); harman(Y, D, [c * .1, 0, .1, 0], h * .8); kol = 1.5; a.yukari = 1; }
    return { yat: -c * yat, on, cok, yaw, kol, tw };
  }
  /* yere düşme ve kayma: gövde gerçekten çimene iner */
  function kayPoz(f, u, k, sure_) { const kalk = yum((u - sure_ + .4) / .42), g = yum(u / .15) * (1 - kalk); f.ay = null; f.ykk = 0; govde(f, kar_(H0, .29, g), -.98 * g, .12 * g, .3 * g, Math.min(1, k * 1.7)); don(f.ust, .42 * g, 0, k, -.25 * g); don(f.E.ar[0], -.82 * g, .12, k); don(f.E.ar[1], .06, 0, k); don(f.E.al[0], -.5 * g, -.3 * g, k); don(f.E.al[1], 2 * g + .1, 0, k); don(f.E.ar[2], .35 * g, 0, k); don(f.E.al[2], .4 * g, 0, k); kolU(f, 'l', -32, -36, -24, k); kolU(f, 'r', 36, 4, 20, k); f.kafa.rotation.set(.42 * g, 0, 0); }
  /* hiçbir poz çimin altına inmez: en alçak parça gömülüyorsa figür o kare kadar yukarı alınır (kök her karede yeniden kurulduğu için birikmez) */
  const alcak = new THREE.Vector3();
  function yereBas(f) {
    if (!f.kok.visible) return; let m = .04; f.kok.updateMatrixWorld(true);
    f.gv.traverse(o => { if (o.isMesh && o.visible) { alcak.setFromMatrixPosition(o.matrixWorld); if (alcak.y < m) m = alcak.y; } });
    if (m < .04) { f.kok.position.y += .04 - m; f.kok.updateMatrixWorld(true); }
  }
  function figurKare(f, dt, su, now, top) {
    const k = 1 - Math.exp(-dt * 17), v = Math.hypot(f.hiz.x, f.hiz.z), E = f.E; f.kok.position.copy(f.pos); f.kok.visible = !f.gizli && !f.sak;
    let a = null, u = 0, d = null, du = 0; for (const q of f.an) if (now >= q.bas && now <= q.son) { if (q.tip === 'dok') { d = q; du = now - q.t; } else if (!a || q.on >= a.on) { a = q; u = now - q.t; } } if (f.an.length && now > f.an[0].son + 8) f.an.shift(); const tp = a ? a.tip : '';
    const hdf = tp === 'vur' && a.rov ? a.aci + Math.PI : f.yon, fa = Math.atan2(Math.sin(hdf - f.kok.rotation.y), Math.cos(hdf - f.kok.rotation.y)), dn = fa * (1 - Math.exp(-dt * (tp === 'vur' && a.rov ? 22 : 15))); f.kok.rotation.y += dn;
    if (f.poz != null) { f.ay = null; f.ykk = 0; E.al[2].quaternion.slerp(Q.identity(), k); E.ar[2].quaternion.slerp(Q.identity(), k); return sevincPoz(f, f.poz, k * (.2 + .8 * yum(f.poz / .5))); } f.aks.visible = false; f.gv.position.x *= 1 - k;
    if (tp === 'dal') { f.ay = null; f.ykk = 0; return ucus(f, a, u, dt, top); }
    if (tp === 'kay') return kayPoz(f, u, k, 1.12); if (tp === 'sasir' && a.sv === 'kay') return kayPoz(f, u, k, 1.25); if (tp === 'vur' && a.rov) return rovesata(f, a, u, dt, k);
    if (tp === 'dus') { const kalk = yum((u - (a.uz || .95)) / .5), g = yum(u / .3) * (1 - kalk); f.ay = null; f.ykk = 0; govde(f, kar_(H0, .2, g), 1.42 * g, .25 * g, 0, Math.min(1, k * 1.5)); don(f.ust, -.12 * g, 0, k); kolU(f, 'l', -20, 46 * g - 30, 22, k); kolU(f, 'r', 24, 40 * g - 26, 24, k); don(E.al[0], .1, -.1, k); don(E.al[1], .9 * g, 0, k); don(E.ar[0], -.35 * g, .15, k); don(E.ar[1], .5 * g, 0, k); don(E.al[2], .7 * g, 0, k); don(E.ar[2], .7 * g, 0, k); return; }
    if (tp === 'sasir' && a.sv === 'dus') {   // ayakları dolaşır, kalçasının üstüne oturur
      const [lx, lz] = yerel(f, f.pos.x + a.wx, f.pos.z + a.wz), yn = Math.sign(lx) || 1, g = yum(u / .42), kalk = yum((u - 1.12) / .5), q = g * (1 - kalk); f.ay = null; f.ykk = 0; govde(f, kar_(H0, .3, q), -.42 * q + .5 * Math.sin(kalk * 3.14), -yn * .42 * Math.sin(Math.min(1, g) * 2.2) * (1 - kalk), 0, Math.min(1, k * 1.6)); don(f.ust, .3 * q, 0, k, yn * .3 * q); qg.copy(f.gv.quaternion).invert();
      bacakHedef(f, 'al', -.24, .02 + .1 * Math.sin(g * 3.1), .12 + .62 * q, -.4 * q, k * 1.2); bacakHedef(f, 'ar', .26, .02 + .26 * Math.sin(g * 3.1), .1 + .42 * q, -.2 * q, k * 1.2); kolU(f, yn > 0 ? 'r' : 'l', yn * 30, -44, -30 * q, k); kolU(f, yn > 0 ? 'l' : 'r', -yn * 42, 16 * q - 10, 14, k); f.kafa.rotation.set(-.1 * q, -yn * .5 * q, 0); return; }
    /* koşu döngüsü */
    const st = f.stil || (f.stil = { adim: .95 + (f.o.no * 7 % 10) * .011, kol: .85 + (f.o.no * 3 % 10) * .04, egik: .85 + (f.o.no * 5 % 10) * .035 }), yw = f.kok.rotation.y, sn = Math.sin(yw), cs = Math.cos(yw), hx = v > .1 ? (f.hiz.x * cs - f.hiz.z * sn) / v : 0, hz_ = v > .1 ? (f.hiz.x * sn + f.hiz.z * cs) / v : 1, dep = kis((v - 5.6) / 2, 0, 1) * Math.max(0, hz_), kos = kis(v / 7.6, 0, 1.08), rx = hx, rz = hz_, yanci = 1 - Math.max(0, hz_);
    const fr = v < .35 ? 0 : (.92 + .2 * v - .004 * v * v) * st.adim * (1 + .3 * yanci), ds = kis(.64 - v * .043, .29, .62); f.adim += fr * dt * 6.2832; const faz = f.adim / 6.2832, c = Math.cos(f.adim), nefes = v < .8 ? Math.sin(su * 2.2 + f.o.no) * .008 : 0;
    /* ağırlık: gerçek ivmenin tersine yatar. Hızlanırken öne, frende geriye, dönüşte içeri */
    if (!f.iv || f.ilkH) { f.iv = [0, 0]; f.eh = [f.hiz.x, f.hiz.z]; f.ilkH = 0; } const kd = 1 - Math.exp(-dt * 9), bd = Math.max(dt, .001); f.iv[0] += (kis((f.hiz.x - f.eh[0]) / bd, -14, 14) - f.iv[0]) * kd; f.iv[1] += (kis((f.hiz.z - f.eh[1]) / bd, -14, 14) - f.iv[1]) * kd; f.eh[0] = f.hiz.x; f.eh[1] = f.hiz.z;
    const il = f.iv[0] * sn + f.iv[1] * cs, ya = f.iv[0] * cs - f.iv[1] * sn, kd2 = 1 - Math.exp(-dt * 8); f.one += (kis(il * .036, -.3, .32) - f.one) * kd2; f.egim += (kis(-ya * .055, -.46, .46) - f.egim) * kd2; const yuk = kis(Math.hypot(il, ya) - 2.5, 0, 9) * .013;
    const hzr = f.kaleci && v < 3 && !f.elde ? 1 : 0, gard = !f.kaleci && sahipN >= 0 && F_[sahipN] && F_[sahipN].takim !== f.takim && Math.hypot(top.x - f.pos.x, top.z - f.pos.z) < 5 ? kis((5 - v) / 3, 0, 1) : 0, zp = f.zip > 0 ? Math.abs(Math.sin(su * (6 + f.o.no % 3) + f.o.no * 1.7)) : 0, cok = f.cok || 0; let sic = 0, eg = 0, ey = 0, yaw = 0, cal = 0, kolA = 0, tw = 0, C = null; f.grd = (f.grd || 0) + (gard - (f.grd || 0)) * kd2;
    const Y = ayaklar(f, dt, v, fr, ds, faz, kos, dep, .1 + (v < .5 ? .05 : -.03 * kos * Math.max(0, hz_)) + hzr * .13 + f.grd * .1 + .05 * Math.abs(hx)); let vb = -1;
    if (tp === 'kafa') { const h = kis(a.y - 2.12 * f.boy, .06, .85); sic = Math.max(0, h * (1 - Math.pow(u / .3, 2))); if (u < -.18) cal = -.16 * arasi(u, -.34, -.22) * (1 - arasi(u, -.22, -.18)); }
    if (tp === 'omuz') { const w = can(u - .12, .3); const [lx] = yerel(f, a.k.pos.x, a.k.pos.z); eg = -Math.sign(lx) * .36 * w * (a.gec ? -1 : 1); if (a.gec) ey = .32 * yum(u / .35) * (1 - yum((u - .4) / .3)); else cal = -.06 * w; }
    if (tp === 'yem') { const [lx] = yerel(f, f.pos.x + a.wx, f.pos.z + a.wz), w = arasi(u / a.T, .15, .75); eg = -Math.sign(lx) * .3 * w; cal = -.12 * w; harman(Y, lx > 0 ? 1 : 0, [Math.sign(lx) * .52, 0, .1, 0], w * .7); kolA = w; }
    if (tp === 'sasir') { const [lx, lz] = yerel(f, f.pos.x + a.wx, f.pos.z + a.wz), yn = Math.sign(lx) || 1, i = lx > 0 ? 1 : 0; if (a.sv === 'sende') { const w = yum(u / .18) * (1 - yum((u - .6) / .35)), t2 = Math.sin(u * 17); eg = -yn * .5 * w; ey = .5 * w; cal = -.26 * w; harman(Y, i, [yn * .5, Math.max(0, t2) * .16, .2 - .1 * t2, .2], w * .8); harman(Y, 1 - i, [-yn * .12, Math.max(0, -t2) * .2, -.38, .8], w * .8); kolA = 2 * w; a.el = yn; a.w = w; } else { const w = yum(u / .13) * (1 - yum((u - .4) / .26)); eg = -yn * .52 * w; cal = -.17 * w; ey = -.08 * w; harman(Y, i, [yn * .56, 0, .05, 0], w); harman(Y, 1 - i, [-yn * .1, .17, -.1, .7], w * .8); kolA = 1.4 * w; tw = yn * .5 * w; } }
    if (tp === 'cal') { C = calPoz(f, a, kis(u / a.T, 0, 1), Y, top); eg = C.yat; ey = C.on + .1; cal = -C.cok; yaw = C.yaw; tw = C.tw; kolA = C.kol; }
    const H = H0 - hzr * .15 - f.grd * .13 - kos * .05 - dep * .045 - yuk - Math.abs(hx) * .05 * kos + Math.cos(f.adim * 2 + Math.PI * (1 - 2 * ds)) * (.01 + .026 * kos) + nefes + cal - cok * .52; f.gv.position.y += (H + zp * .33 - f.gv.position.y) * Math.min(1, k * 1.7); if (sic) f.gv.position.y = H0 + sic;
    f.gv.rotation.set((.1 * kos + .15 * dep) * st.egik * rz + f.one + hzr * .13 + f.grd * .16 + ey + cok * .5, yaw - .1 * kos * Math.sin(f.adim) * rz, f.egim * (tp === 'cal' ? .35 : 1) + eg - .06 * kos * rx); qg.copy(f.gv.quaternion).invert();
    /* bakış: kafa hep topu arar, gövde az döner */
    const [tx, tz] = yerel(f, top.x, top.z), uz = Math.hypot(tx, tz), bk = kis(Math.atan2(tx, tz), -1.25, 1.25) * (uz < .35 ? .3 : 1), bp = kis(Math.atan2(1.6 - top.y, Math.max(uz, .4)), -.6, .8); f.bky = (f.bky || 0) + (bk - (f.bky || 0)) * (1 - Math.exp(-dt * 9)); f.bkp = (f.bkp || 0) + ((uz < 1.4 && v > 3 ? bp * .55 : bp * .8) - (f.bkp || 0)) * (1 - Math.exp(-dt * 8));
    don(f.ust, .07 * kos + hzr * .26 + f.grd * .12 + (sic ? (u < 0 ? -.45 : .6) : 0) + cok * .35, eg * -.35 - f.egim * .3, k * 1.3, c * -.24 * kos * rz + tw + f.bky * .22 * (tp === 'cal' ? 0 : 1)); f.kafa.rotation.set(f.bkp - .14 * kos - .1 * dep - hzr * .35 - f.one * .6 + (sic && u > -.05 ? .3 : 0) + cok * .4, kis(f.bky * .72 - c * -.2 * kos * rz - tw - yaw * (Math.abs(yaw) < 2 ? .7 : 0), -1.2, 1.2), -(f.egim + eg) * .45);
    if (sic || zp) Y.forEach((q, i) => { q[1] += (sic ? sic * .92 + (i ? .16 : .04) : 0) + zp * .3; if (sic) { q[2] = kar_(q[2], i ? -.3 : -.12, .7); } });
    if (tp === 'vur' && a.b) {   // geri çek, topa bas, savur
      const [bx, bz] = yerel(f, a.b[0], a.b[2]), by = a.b[1] / f.boy, g = a.g, ka = a.aci - f.kok.rotation.y, kx = Math.sin(ka), kz = Math.cos(ka); vb = a.rab ? (bx >= 0 ? 0 : 1) : a.vb == null ? (a.vb = bx >= -.02 ? 1 : 0) : a.vb; const ax = bx - kx * .16, az = bz - kz * .16, ay = Math.max(0, by - .17), hv = kis(by - .45, 0, .9); let p;
      if (u < -.09) { const w = yum((u + .34) / .25); p = [ax - kx * .7 * g, ay + (.36 + .1 * g) * g, az - kz * .7 * g, 1.2 * g]; for (let i = 0; i < 4; i++) p[i] = kar_(Y[vb][i], p[i], w); } else if (u < 0) { const w = (u + .09) / .09, w2_ = w * w; p = [ax - kx * .7 * g * (1 - w2_), ay + (.36 + .1 * g) * g * (1 - w2_), az - kz * .7 * g * (1 - w2_), kar_(1.2 * g, a.ic ? 0 : .75, w)]; } else { const w = 1 - Math.pow(1 - kis(u / .19, 0, 1), 2), s = yum((u - .19) / .28); p = [ax + kx * .8 * g * w - (vb ? 1 : -1) * .16 * g * w, ay + .74 * g * w * w, az + kz * .8 * g * w, .5]; for (let i = 0; i < 4; i++) p[i] = kar_(p[i], Y[vb][i], s); }
      Y[vb] = p; const ds_ = can(u + .02, .32), yb = vb ? 1 : -1; if (!a.rab) { const h = [bx - yb * .3, Y[1 - vb][1] * (1 - ds_), bz - .1 + (g > 1 && u > .02 ? .1 * g : 0), 0]; for (let i = 0; i < 4; i++) Y[1 - vb][i] = kar_(Y[1 - vb][i], h[i], i === 1 ? 1 : ds_ * .85); }
      if (g > 1 && u > .06 && u < .3) f.gv.position.y += .05 * Math.sin((u - .06) / .24 * Math.PI); f.gv.rotation.x += (u < 0 ? -.16 : .2) * g * can(u, .34) - hv * .35 * can(u, .3); f.gv.rotation.z += yb * (.15 * g + hv * .55) * can(u, .34); f.gv.rotation.y += yb * (u < 0 ? .3 : -.34) * g * can(u, .36); qg.copy(f.gv.quaternion).invert(); don(f.ust, u < 0 ? -.1 * g : .32 * g, 0, k * 1.4, yb * (u < 0 ? -.6 : .5) * g * can(u, .36)); f.kafa.rotation.x = .35 + .2 * can(u, .3); f.kafa.rotation.y *= .4;
    } else if ((tp === 'mud' || tp === 'blok') && a.b) { const [bx, bz] = yerel(f, a.b[0], a.b[2]), w = can(u - .02, .26); vb = bx >= 0 ? 1 : 0; const L_ = Math.hypot(bx, bz) || 1, r = Math.min(L_, 1.05); harman(Y, vb, [bx / L_ * r, Math.min(.5, Math.max(.03, a.b[1] - .15)), bz / L_ * r, .1], w); f.gv.position.y -= .16 * w; f.gv.rotation.x -= .14 * w; f.gv.rotation.z += (vb ? .16 : -.16) * w; qg.copy(f.gv.quaternion).invert(); }
    if (d && vb < 0 && d.b && tp !== 'cal') { const [bx, bz] = yerel(f, d.b[0], d.b[2]), w = can(du, .14) * .9; if (Math.hypot(bx, bz) < 1.15) { const i = d.i == null ? (d.i = Y[1][2] > Y[0][2] ? 1 : 0) : d.i, itm = du > 0 ? Math.min(du * 2, .2) : 0; harman(Y, i, [bx * .85, Math.max(.03, d.b[1] - .15), bz - .15 + itm, .3], w); } }
    if (tp === 'kon' && a.tur === 'ayak') { const [bx, bz] = yerel(f, a.b[0], a.b[2]), w = can(u, .22), i = bx >= 0 ? 1 : 0; harman(Y, i, [bx, Math.max(.05, a.b[1] - .08), bz - .08 - .16 * kis(u / .2, 0, 1), -.1], w); f.gv.position.y -= .05 * w; }
    f.yawE = yaw; f.ykk = Math.min(1, (f.ykk == null ? 1 : f.ykk) + dt / .28); const kb_ = Math.min(1, .3 + .7 * f.ykk) * Math.min(1, dt * 60); bacakHedef(f, 'al', Y[0][0], Y[0][1], Y[0][2], Y[0][3], kb_); bacakHedef(f, 'ar', Y[1][0], Y[1][1], Y[1][2], Y[1][3], kb_);
    if (f.toz && (f.tozT = (f.tozT || 0) - dt) <= 0) { const sert = Math.hypot(il, ya); if (sert > 7 && v > 2.5) { f.tozT = .1; f.toz(f.pos, 2); } else if (dep > .6) { f.tozT = .2; f.toz(f.pos, 1); } }
    /* kollar */
    if (f.kartT > 0) { f.kartT -= dt; kolU(f, 'r', 8, 58, 6, k); don(E.l[0], 0, -.1, k); don(E.l[1], -.2, 0, k); return; }
    if (f.formasiz) { kolU(f, 'r', 12 + Math.sin(su * 13) * 12, 52, Math.cos(su * 13) * 12, k); kolU(f, 'l', -44, 20, 8, k); f.bez.rotation.y = su * 9; }
    else if (f.ucus) { kolU(f, 'l', -54, 8 + Math.sin(su * 3) * 6, -6, k); kolU(f, 'r', 54, 8 - Math.sin(su * 3) * 6, -6, k); }
    else if (cok) { kolU(f, 'l', 8, 14, 26, k, -1, -.4, .3); kolU(f, 'r', -8, 14, 26, k, 1, -.4, .3); }
    else if (f.uzgun || tp === 'eyvah') { kolU(f, 'l', 8, 36, 12, k, -1, .2, .4); kolU(f, 'r', -8, 36, 12, k, 1, .2, .4); f.kafa.rotation.set(f.uzgun === 2 ? .45 : -.3, f.uzgun ? 0 : Math.sin(su * 7) * .25, 0); f.gv.rotation.x += f.uzgun === 2 ? .2 : -.08; }
    else if (f.zip > 0) { if (f.o.no % 3 === 0) { kolU(f, 'l', -20, 52, 4, k); kolU(f, 'r', 20, 52, 4, k); } else if (f.o.no % 3 === 1) { kolU(f, 'l', 6, 4, 40, k); kolU(f, 'r', -6, 4, 40, k); } else { kolU(f, 'l', -12, -18, 16, k); kolU(f, 'r', 14, 56, 8, k); } }
    else if (f.elde || tp === 'tut') { f.ust.updateWorldMatrix(true, false); elH(f, 'l', w1.copy(top).add(d2.set(-.12, 0, 0).applyQuaternion(f.kok.quaternion)), Math.min(1, k * 1.6)); elH(f, 'r', w1.copy(top).add(d2.set(.12, 0, 0).applyQuaternion(f.kok.quaternion)), Math.min(1, k * 1.6)); }
    else if (tp === 'vur' && a.el) { const w = yum((u + .25) / .25) * (1 - yum((u - .1) / .3)); kolU(f, 'r', 24, u < 0 ? 40 : 18, u < 0 ? -22 * w : 46 * w, Math.min(1, dt * 30)); kolU(f, 'l', -24, 8, 40 * w, k); }
    else if (tp === 'vur') { const g = a.g * can(u, .38), y = vb ? 1 : -1; kolU(f, vb ? 'l' : 'r', -y * (26 + 26 * g), -20 + 32 * g, u < 0 ? 14 * g : 22 * g, k * 1.3); kolU(f, vb ? 'r' : 'l', y * (20 + 20 * g), -30 + 14 * g, u < 0 ? -20 * g : -26 * g, k * 1.3); }
    else if (tp === 'sasir' && a.el && a.w > .3) { kolU(f, a.el > 0 ? 'r' : 'l', a.el * 26, -54, 26, k * 1.4); kolU(f, a.el > 0 ? 'l' : 'r', -a.el * 46, 18, -10, k * 1.4); }
    else if (tp === 'kafa' || (tp === 'kon' && a.tur === 'gogus') || kolA) { const g = kolA ? Math.min(1.5, kolA) : 1, s = tp === 'cal' || kolA ? Math.sin(u * 9) * 5 : 0; const kl = eg * 26; kolU(f, 'l', -28 - 8 * g, -47 + 10 * g + s - kl, 16, k * 1.2); kolU(f, 'r', 28 + 8 * g, -47 + 10 * g - s + kl, 16, k * 1.2); if (tp === 'kon') { f.ust.rotation.x -= .26 * can(u, .3); } }
    else if (tp === 'omuz') { kolU(f, 'l', -34, -24, 8 + 8 * c, k); kolU(f, 'r', 34, -24, 8 - 8 * c, k); }
    else if (hzr) { kolU(f, 'l', -28, -20, 22, k); kolU(f, 'r', 28, -20, 22, k); }
    else { const s_ = (.16 + .68 * kos + .22 * dep) * st.kol * (rz > -.3 ? Math.max(.35, rz) : -.4), bk_ = .3 + 1.3 * kos, ac = .13 + .06 * kos + .22 * f.grd + kis(Math.hypot(il, ya) * .03, 0, .3); don(E.l[0], s_ * c + .04, -ac - Math.max(0, f.egim) * .9, k * 1.4); don(E.r[0], -s_ * c + .04, ac - Math.min(0, f.egim) * .9, k * 1.4); don(E.l[1], -bk_ + .26 * c * kos, 0, k); don(E.r[1], -bk_ - .26 * c * kos, 0, k); }
  }
  /* röveşata: sırtı kaleye dönük sıçrar, bacaklar makas yapar, sırtüstü iner, yuvarlanıp kalkar */
  function rovesata(f, a, u, dt, k) {
    f.ay = null; f.ykk = 0; const E = f.E, k2 = Math.min(1, dt * 26), cik = arasi(u, -.4, -.02), in_ = arasi(u, .02, .42), kalk = arasi(u, .8, 1.35), [bx, bz] = yerel(f, a.b[0], a.b[2]), by = a.b[1] / f.boy; let y = kar_(H0 - .22 * tepe(u, -.42, -.3, -.28, -.16), Math.max(H0 - .05, by - .62), cik), r = -1.75 * cik; y = kar_(y, .24, in_ * in_); r = kar_(r, -1.5, in_); y = kar_(y, H0, kalk); r = r * (1 - kalk) + .7 * Math.sin(kalk * 3.14);
    f.gv.position.y = y; f.gv.rotation.set(r, 0, .12 * cik * (1 - kalk)); don(f.ust, .3 * cik * (1 - in_), 0, k); f.kafa.rotation.set(.5 * cik * (1 - kalk), 0, 0); qg.copy(f.gv.quaternion).invert();
    if (u < -.3 || kalk > .55) { bacakHedef(f, 'al', -.14, 0, .02, 0, k); bacakHedef(f, 'ar', .14, 0, .02, 0, k); } else if (u < .16) { const w = arasi(u, -.17, 0), g = arasi(u, 0, .16); bacakHedef(f, 'ar', kar_(.14, bx, w), kar_(.5, by - .12, w) - .1 * g, kar_(.75, bz + .1, w) - .35 * g, .2, k2 * 1.3); bacakHedef(f, 'al', -.14, kar_(kar_(.2, by + .1, arasi(u, -.34, -.16)), .75, w), kar_(kar_(.2, .55, arasi(u, -.34, -.16)), .85, w), .5, k2); }
    else { don(E.al[0], -.85, -.15, k); don(E.al[1], 1.25, 0, k); don(E.ar[0], -.55, .15, k); don(E.ar[1], .7, 0, k); don(E.al[2], .3, 0, k); don(E.ar[2], .3, 0, k); }
    kolU(f, 'l', -44, -8 - 26 * in_, -18 * cik, k * 1.3); kolU(f, 'r', 44, -8 - 26 * in_, -18 * cik, k * 1.3);
  }
  /* kaleci uçuşu: çömel, it, topa uzan, yere in, topu göğsüne çek ya da kalk */
  function ucus(f, a, u, dt, top) {
    const e = a.e, E = f.E, k = 1 - Math.exp(-dt * 22), y = f.kok.rotation.y; if (a.z0 == null) a.z0 = f.pos.z - (u > .05 ? e.z * .5 : 0); const hx = f.pos.x + Math.sin(y) * .32, sg = Math.sign(e.z) * -Math.sign(Math.sin(y)) || 1, sr = e.sr, p = kis(u / sr, 0, 1), th = kis(1.5 - (e.y - .35) * .42, .62, 1.5), yk = Math.max(.28, e.y - Math.cos(th) * 1.5 * f.boy - .1), son = sr + (e.tut ? .72 : .55), kalk = yum((u - son) / .78), ds = u - sr; let h, r;
    if (u < 0) { const w = yum((u + .14) / .14); h = H0 - .3 * w; r = 0; } else if (ds < 0) { const w = Math.sin(p * Math.PI / 2); h = kar_(H0 - .3, yk, w); r = th * yum(p * 1.08); } else { const yr = Math.max(.24, yk - 4.9 * ds * ds); h = yr; r = kar_(th, 1.52, yum(ds / .22)); if (yr <= .25 && ds < .5) h += Math.max(0, .05 - Math.abs(ds - .34)) * .5; }
    h = kar_(h, H0, kalk); r = kar_(r, 0, kalk); f.gv.position.y = h; f.gv.rotation.set(.12 * (1 - p) + kalk * (1 - kalk) * 1.6, 0, -sg * r); don(f.ust, u < 0 ? .3 : -.06, -sg * .12 * p, k); f.kafa.rotation.set(0, 0, sg * .25 * p * (1 - kalk)); qg.copy(f.gv.quaternion).invert();
    if (u < sr * .28 || kalk > .25) { bacakHedef(f, 'al', -.2, 0, .02, 0, k); bacakHedef(f, 'ar', .2, 0, .02, 0, k); } else { const it = sg > 0 ? 'al' : 'ar', ob = sg > 0 ? 'ar' : 'al', w = yum(p * 1.3); don(E[it][0], .22 * w, -sg * .3 * w, k); don(E[it][1], .3 * w, 0, k); don(E[ob][0], -1.15 * w * (ds > .3 ? .6 : 1), sg * .12, k); don(E[ob][1], 1.5 * w, 0, k); don(E[it][2], .8 * w, 0, k); don(E[ob][2], .5 * w, 0, k); }
    f.ust.updateWorldMatrix(true, false); const kk = Math.min(1, dt * 34);
    if (kalk > .4 && !e.tut) { kolU(f, 'l', -22, -26, 18, k); kolU(f, 'r', 22, -26, 18, k); } else if (u < -.02) { kolU(f, 'l', -26, -16, 24, k); kolU(f, 'r', 26, -16, 24, k); } else { w1.set(hx, e.y, a.z0 + e.z); if ((e.ok && ds > -.12 && ds < .06) || (e.tut && ds >= 0)) w1.copy(top); else if (ds > .06) { w1.set(hx, Math.max(.22, e.y - 4.9 * ds * ds), a.z0 + e.z); } const iz = V3(0, 0, 0).copy(w1); elH(f, 'l', w1.set(iz.x, iz.y + .1, iz.z), kk); elH(f, 'r', w1.set(iz.x, iz.y - .1, iz.z), kk); }
  }

  /* ----- stat ----- */
  function stat(sc, ufak) {
    const {BX,BZ,CX,CZ,PN}=ufak?{BX:18,BZ:11,CX:6,CZ:6.8,PN:5}:window.MOTOR;
    const SW = BX * 2 + 8, SH = BZ * 2 + 8, cim = tuval(2048, Math.round(2048 * SH / SW), (x, w, h) => {
      const m = w / SW, cx = w / 2, cy = h / 2, n = 16, yan = 2048 / n; for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? '#23734b' : '#388c59'; x.fillRect(i * yan, 0, yan + 1, h); } for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.028)' : 'rgba(0,0,0,.03)'; x.fillRect(0, i * h / 9, w, h / 9); }
      const id = x.getImageData(0, 0, w, h), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 20; d[i] += n * .7; d[i + 1] += n; d[i + 2] += n * .5; } x.putImageData(id, 0, 0);
      [-1, 1].forEach(s => { const g = x.createRadialGradient(cx + s * (BX - 2) * m, cy, 4, cx + s * (BX - 2) * m, cy, 5 * m); g.addColorStop(0, 'rgba(120,96,50,.34)'); g.addColorStop(1, 'rgba(120,96,50,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
      x.strokeStyle = 'rgba(255,255,255,.93)'; x.lineWidth = .13 * m; x.strokeRect(cx - BX * m, cy - BZ * m, BX * 2 * m, BZ * 2 * m); x.beginPath(); x.moveTo(cx, cy - BZ * m); x.lineTo(cx, cy + BZ * m); x.stroke(); x.beginPath(); x.arc(cx, cy, (ufak?3:7) * m, 0, 7); x.stroke();
      x.fillStyle = '#fff'; [0, BX - PN, PN - BX].forEach(p => { x.beginPath(); x.arc(cx + p * m, cy, .2 * m, 0, 7); x.fill(); }); const ya = Math.acos((CX - PN) / 6.4);
      [-1, 1].forEach(s => { [[CX, CZ], [ufak?2:5, KG + (ufak?1:3.6)]].forEach(k => x.strokeRect(s > 0 ? cx + (BX - k[0]) * m : cx - BX * m, cy - k[1] * m, k[0] * m, k[1] * 2 * m)); x.beginPath(); x.arc(cx + s * (BX - PN) * m, cy, (ufak?3:6.4) * m, s > 0 ? Math.PI - ya : -ya, s > 0 ? Math.PI + ya : ya); x.stroke(); [-1, 1].forEach(q => { x.beginPath(); const a = s > 0 ? (q > 0 ? Math.PI : Math.PI / 2) : (q > 0 ? -Math.PI / 2 : 0); x.arc(cx + s * BX * m, cy + q * BZ * m, m, a, a + Math.PI / 2); x.stroke(); }); });
    });
    const yer = new T.Mesh(new T.PlaneGeometry(SW, SH), mat('#fff', { map: cim })); yer.rotation.x = -Math.PI / 2; yer.receiveShadow = true; yer.name = 'cim'; sc.add(yer);
    const dis = new T.Mesh(new T.PlaneGeometry(260, 190), mat('#2f7f55')); dis.rotation.x = -Math.PI / 2; dis.position.y = -.05; sc.add(dis);
    const hucre = (rx, ry) => { const t = tuval(64, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#ffffff'; x.lineWidth = 7; x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w / 2, 0); x.lineTo(w, h / 2); x.lineTo(w / 2, h); x.closePath(); x.stroke(); }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return new T.MeshBasicMaterial({ map: t, transparent: true, side: 2, depthWrite: false, opacity: .85 }); }, agm2 = hucre((KG * 2 + 4) / .26, KY / .26), agm3 = hucre(2 / .26, KG * 2 / .26), dm = mat('#ffffff', { emissive: '#333' }), aglar = [];
    [-1, 1].forEach(s => {
      const g = new T.Group(); g.position.x = s * BX; sc.add(g); const dir = (a, b) => { const v = b.clone().sub(a), q = new T.Mesh(new T.CylinderGeometry(.1, .1, v.length(), 10), dm); q.position.copy(a).addScaledVector(v, .5); q.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); q.castShadow = true; g.add(q); };
      dir(V3(0, 0, -KG), V3(0, KY, -KG)); dir(V3(0, 0, KG), V3(0, KY, KG)); dir(V3(0, KY, -KG), V3(0, KY, KG));
      /* file: yan ve arka tek parça kumaş; direklere, üst ipe ve yere bağlı, ortası serbest sarkar */
      const DR = 2, UZ = KG * 2 + DR * 2, nx = 36, ny = 9, bg = new T.PlaneGeometry(1, 1, nx, ny), b = new T.Mesh(bg, agm2), P_ = bg.attributes.position.array, n1 = nx + 1, bagli = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const q = i / nx * UZ, y = KY * (1 - j / ny), k = (j * n1 + i) * 3; P_[k] = s * (q < DR ? q : q > UZ - DR ? UZ - q : DR); P_[k + 1] = y - .13 * Math.sin(Math.PI * i / nx) * (j ? 0 : 1); P_[k + 2] = q < DR ? -KG : q > UZ - DR ? KG : -KG + q - DR; if (!j || j === ny || !i || i === nx) bagli[j * n1 + i] = 1; }
      b.frustumCulled = false; g.add(b); aglar.push({ s, m: b, P: P_, E: P_.slice(), ilk: P_.slice(), bagli, nx, ny, lx: UZ / nx * 1.045, ly: KY / ny * 1.05, sur: 1.2 });
      const u = new T.Mesh(new T.PlaneGeometry(DR, KG * 2, 4, 12), agm3); u.rotation.x = -Math.PI / 2; u.position.set(s, KY, 0); { const p = u.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -.16 * Math.sin(Math.PI * (p.getY(i) / (KG * 2) + .5)) * Math.sin(Math.PI * (p.getX(i) * s / DR + .5) * .75)); } g.add(u);
      [-1, 1].forEach(q => { const d = new T.Mesh(new T.CylinderGeometry(.04, .04, 1.5, 6), dm); d.position.set(0, .75, q * BZ); g.add(d); const f = new T.Mesh(new T.PlaneGeometry(.6, .4), mat('#ff7a3c', { side: 2 })); f.position.set(-s * .3, 1.3, q * BZ); g.add(f); });
    });
    /* kenardaki VAR monitörü */
    { const g = new T.Group(); g.position.set(3.5, 0, BZ + 1.6); const ay = new T.Mesh(new T.CylinderGeometry(.07, .09, 1.25, 8), mat('#2a3b47')); ay.position.y = .62; const ek = new T.Mesh(new T.BoxGeometry(1.5, .95, .12), mat('#16232b')); ek.position.y = 1.6; const ic = new T.Mesh(new T.PlaneGeometry(1.34, .8), new T.MeshBasicMaterial({ map: tuval(256, 160, (c, w, h) => { c.fillStyle = '#0d5c3c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(12, 12, w - 24, h - 24); c.strokeStyle = '#ff4d3d'; c.beginPath(); c.moveTo(150, 12); c.lineTo(150, h - 12); c.stroke(); c.fillStyle = '#fff'; c.font = '800 44px "Baloo 2",sans-serif'; c.fillText('VAR', 22, 60); }) })); ic.position.set(0, 1.6, -.07); ic.rotation.y = Math.PI; g.add(ay, ek, ic); sc.add(g); }
    /* reklam panoları */
    const pano = (w, x, z, r) => { const t = tuval(1024, 64, (c, a, h) => { const R = ['#134c6e', '#1fb6a6', '#ff7a3c', '#0f3048']; for (let i = 0; i < 4; i++) { c.fillStyle = R[i]; c.fillRect(i * 256, 0, 256, h); c.fillStyle = '#fff'; c.font = '800 34px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(['babavance', 'Transfer Gecesi', 'altyapı A.Ş.', 'babavance'][i], i * 256 + 128, 35); } }); t.wrapS = T.RepeatWrapping; t.repeat.x = w / 28; const p = new T.Mesh(new T.BoxGeometry(w, 1, .15), new T.MeshBasicMaterial({ map: t })); p.position.set(x, .5, z); p.rotation.y = r; sc.add(p); return t; };
    const panolar = [pano(BX * 2 + 2, 0, -BZ - 2.6, 0), pano(BZ * 2 + 2, BX + 5, 0, -Math.PI / 2), pano(BZ * 2 + 2, -BX - 5, 0, Math.PI / 2)];
    /* tribün ve seyirci */
    const bet = mat('#2a5878'), sira = 9, yerler = []; const blok = (w, x, z, r) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = r; sc.add(g); g.updateMatrixWorld(); for (let i = 0; i < sira; i++) { const b = new T.Mesh(new T.BoxGeometry(w, 1.1 + i * .95, 1.5), bet); b.position.set(0, (1.1 + i * .95) / 2, -i * 1.5); g.add(b); for (let q = -w / 2 + .6; q < w / 2 - .4; q += 1.12) if (Math.random() < .9) yerler.push([g.localToWorld(V3(q + (Math.random() - .5) * .3, 1.1 + i * .95, -i * 1.5)), x]); } };
    blok(BX * 2 + 12, 0, -BZ - 5.6, 0); blok(BZ * 2 + 4, BX + 8.4, 1, -Math.PI / 2); blok(BZ * 2 + 4, -BX - 8.4, 1, Math.PI / 2);
    const cati = new T.Mesh(new T.BoxGeometry(BX * 2 + 16, .5, 13), mat('#e9f1f5')); cati.position.set(0, 16.5, -BZ - 13.6); cati.rotation.x = .12; sc.add(cati);
    const by = new T.CylinderGeometry(.34, .42, .95, 6), ks = new T.SphereGeometry(.3, 7, 6), dalga = [0, 1, 2, 3].map(() => []), Mx = new T.Matrix4(); yerler.forEach((y, i) => dalga[i * 7 % 4].push(y));
    const halk = dalga.map(L => { const a = new T.InstancedMesh(by, mat('#fff'), L.length), b = new T.InstancedMesh(ks, mat(SARI), L.length); L.forEach((y, i) => { Mx.setPosition(y[0].x, y[0].y + .5, y[0].z); a.setMatrixAt(i, Mx); Mx.setPosition(y[0].x, y[0].y + 1.2, y[0].z); b.setMatrixAt(i, Mx); a.setColorAt(i, new T.Color('#fff')); }); a.frustumCulled = b.frustumCulled = false; sc.add(a, b); return { a, b, L }; });
    [[-BX - 5, -BZ - 18], [BX + 5, -BZ - 18]].forEach(p => { const d = new T.Mesh(new T.CylinderGeometry(.35, .5, 24, 8), mat('#5d7f95')); d.position.set(p[0], 12, p[1]); sc.add(d); const l = new T.Mesh(new T.BoxGeometry(6, 3, .5), new T.MeshBasicMaterial({ color: '#fffbe0' })); l.position.set(p[0], 24.5, p[1]); l.lookAt(0, 0, 0); sc.add(l); });
    const telefon = new T.Points(new T.BufferGeometry().setFromPoints(yerler.filter((_,i)=>i%6===1).map(([v])=>v.clone().add(V3(0,1.57,.34)))),new T.PointsMaterial({color:0xdffaff,size:.18,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false}));
    telefon.visible=false;sc.add(telefon);
    return { aglar, halk, panolar, telefon };
  }

  /* ----- sahne ----- */
  function ac(cv, kutu, geri) {   // geri: { olay(e), saat(p, parca) }
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); R.outputEncoding = T.sRGBEncoding; let oran = Math.min(devicePixelRatio || 1, 2), golgeli = true; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    const sc = new T.Scene(); sc.background = tuval(4, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b6a97'); g.addColorStop(.6, '#8ec9e8'); g.addColorStop(1, '#ffe0c2'); x.fillStyle = g; x.fillRect(0, 0, w, h); }); sc.fog = new T.Fog('#9fd0e6', 80, 170);
    sc.add(new T.HemisphereLight('#f2f8ff', '#5f8f6c', .74)); const gun = new T.DirectionalLight('#fff3dc', .95); gun.position.set(-14, 30, 22); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); const kenar = new T.DirectionalLight('#cfe6ff', .42); kenar.position.set(18, 16, -30); sc.add(kenar); Object.assign(gun.shadow.camera, { left: -30, right: 30, top: 24, bottom: -24, near: 5, far: 90 }); gun.shadow.normalBias=.022; gun.shadow.bias = -.00032; sc.add(gun);
    const ST = stat(sc,geri.mini), kam = new T.PerspectiveCamera(32, 1, .1, 280), kp = V3(0, 16, 36), kb = V3(0, 1, 0); let fov = 32;
    /* gerçek top deseni: 12 beşgen, 20 altıgen, aralarında dikiş */
    const topD = tuval(512, 256, (x, w, h) => { const F_1 = (1 + Math.sqrt(5)) / 2, B5 = [], B6 = [], n = v => { const q = Math.hypot(...v); return v.map(k => k / q); }; [-1, 1].forEach(a => [-1, 1].forEach(b => { B5.push(n([0, a, b * F_1]), n([a, b * F_1, 0]), n([a * F_1, 0, b])); B6.push(n([0, a / F_1, b * F_1]), n([a / F_1, b * F_1, 0]), n([a * F_1, 0, b / F_1])); [-1, 1].forEach(c => B6.push(n([a, b, c]))); })); const id = x.createImageData(w, h), d = id.data;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const t = j / h * Math.PI, p = i / w * Math.PI * 2, v = [-Math.cos(p) * Math.sin(t), Math.cos(t), Math.sin(p) * Math.sin(t)]; let m = -9, m2 = -9, bes = 0; const bak = (L, f, e) => L.forEach(c => { const q = c[0] * v[0] + c[1] * v[1] + c[2] * v[2] + e; if (q > m) { m2 = m; m = q; bes = f; } else if (q > m2) m2 = q; }); bak(B5, 1, 0); bak(B6, 0, .018); const s_ = m - m2 < .012, c = bes ? (s_ ? 60 : 26) : s_ ? 150 : 250, k = (j * w + i) * 4; d[k] = c; d[k + 1] = c + (bes ? 8 : 0); d[k + 2] = c + (bes ? 16 : 2); d[k + 3] = 255; } x.putImageData(id, 0, 0); });
    const top = new T.Mesh(new T.SphereGeometry(TR + .02, 22, 16), mat('#fff', { map: topD })); top.castShadow = true; sc.add(top); const tg = new T.Mesh(new T.CircleGeometry(.26, 16), new T.MeshBasicMaterial({ color: '#04140c', transparent: true, opacity: .35, depthWrite: false })); tg.rotation.x = -Math.PI / 2; tg.position.y = .025; sc.add(tg);
    const izler = [0, 1, 2, 3, 4, 5].map(i => { const m = new T.Mesh(new T.SphereGeometry(.2 - i * .022, 10, 8), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .32 - i * .045, depthWrite: false })); m.visible = false; sc.add(m); return m; }), izP = [];
    const katman = document.createElement('div'); katman.className = 'mgadlar'; kutu.append(katman); let etk = [], konSon = null;
    let F = [], hk = null, B = null, tkm = null, su = 0, son = 0, raf = 0, kapali = false, cosku = 0, kes = true, mod = 'yayin', sev = null, bekle = null, kKal = 0, yavas = 0, serb = null, drama = null, sonSut = -1, hkH = null, topH = V3(0, 0, 0), topV = V3(0, 0, 0), sahip = -1, benim = 0, C_ = 3;
    /* hava durumu */
    const AYDIN = sc.children.find(o => o.isHemisphereLight), GOK = sc.background, SIS = sc.fog; let yagis = null, hvTip = '';
    function hava(tip) {
      if (tip === hvTip) return; hvTip = tip; if (yagis) { sc.remove(yagis); yagis.geometry.dispose(); yagis.material.dispose(); yagis = null; }
      const gece = tip === 'gece', sis = tip === 'sis', kar = tip === 'kar', yag = tip === 'yagmur';
      ST.telefon.visible=gece;sc.background = gece ? new T.Color('#0c1a33') : sis ? new T.Color('#c4d3d8') : yag ? new T.Color('#6f8b9c') : kar ? new T.Color('#b9cddc') : GOK;
      sc.fog = sis ? new T.Fog('#c4d3d8', 30, 78) : yag ? new T.Fog('#8aa3b1', 50, 130) : gece ? new T.Fog('#0c1a33', 80, 170) : kar ? new T.Fog('#c3d6e3', 60, 140) : SIS;
      AYDIN.intensity = gece ? .5 : yag || sis ? .68 : .74; gun.intensity = gece ? .75 : yag || sis ? .55 : .95; gun.color.set(gece ? '#cfe0ff' : '#fff3dc');
      const zemin = sc.children.find(o => o.isMesh && o.name === 'cim'); if (zemin) zemin.material.color.set(kar ? '#ffffff' : '#ffffff'), zemin.material.emissive.set(kar ? '#56636b' : '#000000');
      if (!kar && !yag) return; const n = kar ? 900 : 1100, cizgi = yag ? 2 : 1, a = new Float32Array(n * 3 * cizgi); for (let i = 0; i < n; i++) { const x = Math.random() * 100 - 50, y = Math.random() * 18, z = Math.random() * 76 - 34; for (let q = 0; q < cizgi; q++) a.set([x, y + q * .55, z], (i * cizgi + q) * 3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); yagis = yag ? new T.LineSegments(g, new T.LineBasicMaterial({ color: '#dff1ff', transparent: true, opacity: .55 })) : new T.Points(g, new T.PointsMaterial({ color: '#ffffff', size: .2, transparent: true, opacity: .9 })); yagis.userData = { v: kar ? 1.9 : 17, c: cizgi, kar }; yagis.frustumCulled = false; sc.add(yagis);
    }
    function yagisKare(dt) { if (!yagis) return; const g = yagis.geometry.attributes.position, a = g.array, u = yagis.userData, k = u.c * 3; for (let i = 0; i < a.length; i += k) { let y = a[i + 1] - u.v * dt; if (y < 0) y += 18; a[i + 1] = y; if (u.c > 1) a[i + 4] = y + .55; if (u.kar) a[i] += Math.sin(su * 1.3 + i) * dt * .5; } g.needsUpdate = true; }
    /* kimya çizgileri: bağlı takım arkadaşları yakınken aralarında yerde ince ışık */
    let baglar = [], cizgiler = [];
    function kimyaKur(L) {
      cizgiler.forEach(m => { sc.remove(m); m.material.dispose(); m.geometry.dispose(); }); cizgiler = []; baglar = L || [];
      baglar.forEach(b => { const m = new T.Mesh(new T.PlaneGeometry(1, .13), new T.MeshBasicMaterial({ color: b[2] > 2 ? '#7ff0c8' : '#ffd43f', transparent: true, opacity: 0, depthWrite: false })); m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2; m.visible = false; sc.add(m); cizgiler.push(m); });
    }
    function kimyaKare() { if (cizgiler.length) { cizgiler.forEach(m => { m.visible = false; }); } return; cizgiler.forEach((m, i) => { const b = baglar[i], p = F[b[0]], q = F[b[1]]; if (!p || !q || p.gizli || q.gizli || sev) { m.visible = false; return; } const dx = q.pos.x - p.pos.x, dz = q.pos.z - p.pos.z, u = Math.hypot(dx, dz), o = kis((17 - u) / 6, 0, 1); m.visible = o > .02; if (!m.visible) return; m.position.set((p.pos.x + q.pos.x) / 2, .045, (p.pos.z + q.pos.z) / 2); m.scale.x = Math.max(.01, u - 1.1); m.rotation.y = -Math.atan2(dz, dx); m.material.opacity = o * (.42 + .12 * Math.sin(su * 3 + i)); }); }
    /* arcade efektleri: kıvılcım, toz, konfeti; sarsıntı */
    const CIMR = ['#2c7a45', '#4fa865', '#6b5a38', '#3a8f55'], parcalar = [], pg = new T.CircleGeometry(.42, 7); let sars = 0;
    function patla(x, y, z, renkler, n, hiz, o) {
      o = o || {}; for (let i = 0; i < n; i++) { if (parcalar.length > 240) break; const m = new T.Mesh(pg, new T.MeshBasicMaterial({ color: renkler[i % renkler.length], side: 2, transparent: true, depthWrite: false })), a = Math.random() * 6.283, h = hiz * (.35 + Math.random() * .65); m.position.set(x, y, z); m.scale.setScalar((o.boy || .16) * (.6 + Math.random() * .8)); sc.add(m); parcalar.push({ m, vx: Math.cos(a) * h, vy: (o.yukari == null ? 1 : o.yukari) * hiz * (.25 + Math.random() * .75), vz: Math.sin(a) * h, t: 0, om: (o.sure || .8) * (.7 + Math.random() * .6), g: o.g == null ? 9 : o.g }); }
    }
    function parcaKare(dt) { for (let i = parcalar.length - 1; i >= 0; i--) { const q = parcalar[i]; q.t += dt; if (q.t > q.om) { sc.remove(q.m); q.m.material.dispose(); parcalar.splice(i, 1); continue; } q.vy -= q.g * dt; q.m.position.x += q.vx * dt; q.m.position.y = Math.max(.05, q.m.position.y + q.vy * dt); q.m.position.z += q.vz * dt; q.m.rotation.x += dt * 7; q.m.rotation.y += dt * 9; q.m.material.opacity = Math.min(1, (1 - q.t / q.om) * 2.2); } }
    const yazilar = [];
    function yazUc(metin, f, cls) { const d = document.createElement('span'); d.className = 'mgfx ' + (cls || ''); d.textContent = metin; katman.append(d); yazilar.push({ d, f, t: 0 }); }
    function yaziKare(dt) { for (let i = yazilar.length - 1; i >= 0; i--) { const q = yazilar[i]; q.t += dt; if (q.t > 1.1 || !q.d.isConnected) { q.d.remove(); yazilar.splice(i, 1); continue; } pr.set(q.f.pos.x, 3.3 + q.t * .7, q.f.pos.z).project(kam); q.d.style.transform = 'translate(' + ((pr.x + 1) / 2 * kutu.clientWidth).toFixed(1) + 'px,' + ((1 - pr.y) / 2 * kutu.clientHeight).toFixed(1) + 'px) translate(-50%,-100%) scale(' + Math.min(1, .5 + q.t * 4) + ')'; q.d.style.opacity = Math.min(1, (1.1 - q.t) * 3); } }
    let izRenk = '#ffffff';
    const izBoya = (c, sure_) => { izRenk = c; izler.forEach((m, i) => { m.material.color.set(c); m.material.opacity = (c === '#ffffff' ? .13 : .24) - i * (c === '#ffffff' ? .02 : .036); m.scale.setScalar(c === '#ffffff' ? .8 : .95); }); izP.length = 0; izAc = sure_; };
    /* taktik ve diziliş sahada görünür: üstte takım rozetleri, renkli savunma hattı, ayak halkaları */
    let tkD = null, tkAnahtar = ['', ''], tkFlas = [0, 0]; const tkHat = [], tkHalka = [];
    function taktik(L) {
      tkD = L; let pano = katman.querySelector('.mgtkp'); if (!pano) { pano = document.createElement('div'); pano.className = 'mgtkp'; katman.append(pano); }
      const imza = L.map(q => q.ikon + q.ad + q.dz + q.renk + q.takim).join('|'); if (pano.dataset.i !== imza) { pano.dataset.i = imza; pano.textContent = ''; L.forEach(q => { const d = document.createElement('span'); d.style.setProperty('--r', q.renk); if (q.tk === 'olum') d.className = 'olum'; d.textContent = q.ikon + ' ' + q.ad + ' · ' + (q.dz || ''); pano.append(d); }); }
      L.forEach((q, t) => { const k = q.tk + q.dz; if (tkAnahtar[t] && tkAnahtar[t] !== k) { tkFlas[t] = 3.5; const f = F[t * 7 + 3]; if (f) yazUc(q.ikon + ' ' + q.ad + ' ' + (q.dz || ''), f, 'kim'); } else if (!tkAnahtar[t]) tkFlas[t] = 3.5; tkAnahtar[t] = k; });
    }
    function taktikKare(dt, gizle) {
      if (!tkD || F.length < 14) return; if (!tkHat.length) { for (let t = 0; t < 2; t++) { const m = new T.Mesh(new T.PlaneGeometry(.14, 2 * BZ - 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .045 + t * .004; sc.add(m); tkHat.push(m); } for (let i = 0; i < 14; i++) { const m = new T.Mesh(new T.RingGeometry(.55, .74, 20), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: 2 })); m.rotation.x = -Math.PI / 2; sc.add(m); tkHalka.push(m); } }
      const an_ = performance.now() / 1000;
      tkD.forEach((q, t) => {
        tkFlas[t] = Math.max(0, tkFlas[t] - dt); const a = F[t * 7 + 1], b = F[t * 7 + 2], h = tkHat[t]; h.visible = !gizle && !!a && !!b; if (h.visible) { const x = (a.pos.x + b.pos.x) / 2; h.position.x += (x - h.position.x) * Math.min(1, dt * 4); h.material.color.set(q.renk); h.material.opacity = tkFlas[t] > 0 || q.tk === 'olum' ? .6 : .16; h.scale.x = tkFlas[t] > 0 || q.tk === 'olum' ? 1.8 : 1; }
        const basan = q.tk === 'pres' || q.tk === 'olum' || q.tk === 'hucum' ? F.slice(t * 7 + 1, t * 7 + 7).filter(f => !f.gizli && !f.sak).sort((x, y) => Math.hypot(x.pos.x - topH.x, x.pos.z - topH.z) - Math.hypot(y.pos.x - topH.x, y.pos.z - topH.z)).slice(0, q.tk === 'olum' ? 6 : 2) : [];
        for (let i = 0; i < 7; i++) { const f = F[t * 7 + i], m = tkHalka[t * 7 + i], sicak = basan.includes(f); m.visible = !gizle && !!f && !f.gizli && !f.sak && (sicak || tkFlas[t] > 0); if (!m.visible) continue; m.position.set(f.pos.x, .075, f.pos.z); const n = sicak ? .5 + .5 * Math.sin(an_ * 9 + i) : 0; m.material.color.set(sicak ? (q.tk === 'olum' ? '#ff2230' : q.tk === 'pres' ? '#ff8a1a' : '#ffd43f') : q.renk); m.material.opacity = sicak ? .55 + n * .4 : Math.min(.9, tkFlas[t]); m.scale.setScalar(sicak ? 1 + n * .3 : 1); }
      });
    }
    /* ofsayt çizgisi: savunma hattı sarı, ileride kalan hücumcu kırmızı */
    let ofsG = null, ofsT = 0;
    function ofsCiz(o, sure_) {
      ofsSil(); ofsG = new T.Group(); const serit = (x, renk, gen, op) => { const m = new T.Mesh(new T.PlaneGeometry(gen, 2 * BZ), new T.MeshBasicMaterial({ color: renk, transparent: true, opacity: op, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .06, 0); ofsG.add(m); };
      serit(o.x, '#ffd43f', .22, .98); serit(o.x, '#ffd43f', .9, .28); serit(o.px, '#ff3d4a', .16, .9); const hl = new T.Mesh(new T.RingGeometry(.55, .8, 24), new T.MeshBasicMaterial({ color: '#ff3d4a', side: 2 })); hl.rotation.x = -Math.PI / 2; hl.position.set(o.px, .09, o.pz); ofsG.add(hl); sc.add(ofsG); ofsT = sure_;
    }
    function ofsSil() { if (ofsG) { ofsG.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); sc.remove(ofsG); ofsG = null; } }
    const boyut = () => { const w = kutu.clientWidth, h = kutu.clientHeight; if (!w || !h) return; R.setPixelRatio(oran); R.setSize(w, h, false); kam.aspect = w / h; }; const ro = new ResizeObserver(boyut); ro.observe(kutu); boyut();

    function takimlar(L, ben_) {
      F.concat(hk ? [hk] : []).forEach(f => { sc.remove(f.kok); Object.values(f.m).forEach(m => { if (m.map && m !== f.m.yuz) m.map.dispose(); m.dispose(); }); }); tkm = L; benim = ben_ > 0 ? 1 : 0; F = [];
      L.forEach((t, ti) => t.k.forEach((o, i) => { const f = figurYap(o, t.r, i === 0, false, t.f); f.takim = ti; f.yuva = i; f.golge.visible = !golgeli; f.dy = ti ? -1 : 1; sc.add(f.kok); F.push(f); f.toz = (p, n) => patla(p.x, .06, p.z, CIMR, n * 2, 1.5 + n * .5, { sure: .42, boy: .055, yukari: 1.1 }); })); katman.textContent = ''; etk = F.map(f => { const d = document.createElement('span'); d.className = 'mgad'; d.style.setProperty('--t', tkm[f.takim].r); d.style.setProperty('--y', parlak(tkm[f.takim].r) > .5 ? '#10242a' : '#fff'); const b = document.createElement('b'); b.textContent = kitle(f.o.p[0]); if (f.o.p[6]) { const r = document.createElement('em'); r.textContent = f.o.p[6]; if (f.o.p[6] >= 86) r.className = 'yildiz'; b.prepend(r); } const k = document.createElement('span'); k.className = 'kon'; const i = document.createElement('i'); k.append(i); d.append(b, k); katman.append(d); return { d, bar: i, kon: -1, acik: null }; }); hk = figurYap({ p: ['Hakem', '', '', 'DF'], no: 3 }, '#23292e', false, true); hk.golge.visible = !golgeli; hk.pos.set(-4, 0, 7); sc.add(hk.kok);
      const rr = L.map(t => lin(t.r)), b = lin('#e8eef2'); ST.halk.forEach(h => { h.L.forEach((y, i) => { const v = Math.random(), t = y[1] ? (y[1] < 0 ? 0 : 1) : y[0].x < 0 ? 0 : 1; h.a.setColorAt(i, v < .68 ? rr[t] : v < .84 ? b : rr[1 - t]); }); h.a.instanceColor.needsUpdate = true; }); kes = true; sev = null; bekle = null; kKal = 0; serb = null; bit = null; golB = null; rp = null; drama = null; sonParca = null;
    }
    /* bant: { L: [parça], p: oynatma anı, e: işlenen olay anı } */
    function bant(b, sure_) { B = b; C_ = sure_ || 3; sev = golB = rp = null; kes = true; F.forEach(f => { f.an = []; f.poz = null; f.zip = 0; f.gizli = 0; f.sak = 0; f.cok = 0; }); if (!B.L.length) return; const s = B.L[B.L.length - 1]; if (B.p == null) { B.p = B.L[0].t; B.e = B.p - .01; } else if (s.s - B.p > 3.2) { B.p = Math.max(s.t, s.s - 1.4); B.e = B.p; } B.L.forEach(animEkle); }
    function parca(c) { if (B.p == null) { B.p = c.t; B.e = c.t - .01; } animEkle(c); }
    const SURE = { mud: [.2, .34], blok: [.16, .3], omuz: [.05, .7], kon: [.16, .3], dok: [.13, .13], kay: [0, 1.15] };
    function animEkle(c) {
      c.ol.forEach(e => { const f = F[e.i], t = e.t, ek = (g, tip, o, a, b) => { if (!g) return; g.an.push(Object.assign({ tip, t, bas: t - o, son: t + a, on: 1 }, b)); g.an.sort((x, y) => x.t - y.t); }, s = SURE[e.tip];
        if (e.tip === 'pas' || e.tip === 'sut' && !e.kafa) { const L = c.f, i = Math.min(L.length - 1, Math.max(0, Math.ceil((t - c.t) * HZ))), n = Math.min(L.length - 1, i + 2), g = e.tip === 'sut' ? (e.tur === 'asirtma' ? .7 : 1.15) : e.tur === 'degaj' || e.uz || e.tur === 'orta' || e.tur === 'korner' ? 1 : .55; let dx = L[n][0] / 100 - e.b[0], dz = L[n][2] / 100 - e.b[2]; if (Math.hypot(dx, dz) < .05) { dx = Math.cos(L[i][4 + e.i * 3 + 2] / 57.3); dz = Math.sin(L[i][4 + e.i * 3 + 2] / 57.3); } const rov = e.tur === 'rovesata'; ek(f, 'vur', rov ? .42 : .34, rov ? 1.4 : .5, { on: rov ? 5 : 3, rov, b: e.b, g, aci: Math.atan2(dx, dz), el: e.tur === 'el', ic: g < .8, rab: e.tur === 'rabona' }); }
        else if (e.tip === 'kafa') ek(f, 'kafa', .34, .34, { on: 4, y: e.b[1] }); else if (e.tip === 'cal') {
          const T_ = e.T || .5, vt = T_ * (window.MOTOR.CAL[e.tur] || { vur: .7 }).vur, g = F[e.k], ac_ = (e.ac || 0) / 57.3, yn = e.yan || 1, wx = Math.sin(ac_) * yn, wz = -Math.cos(ac_) * yn; ek(f, 'cal', 0, T_, { on: 3, tur: e.tur, yan: yn, T: T_, cift: e.cift });
          if (g && e.ok) { g.an.push({ tip: 'yem', t, bas: t, son: t + vt, on: 2, T: vt, wx, wz }, { tip: 'sasir', t: t + vt, bas: t + vt, son: t + vt + { ters: .68, sende: .98, dus: 1.65, kay: 1.3 }[e.sv || 'ters'], on: 3, sv: e.sv || 'ters', wx, wz }); g.an.sort((x, y) => x.t - y.t); } }
        else if (e.tip === 'omuz') { const g = F[e.k]; ek(f, 'omuz', ...s, { k: g, gec: 0 }); ek(g, 'omuz', ...s, { k: f, gec: e.ok }); } else if (e.tip === 'kon') { if (e.tur !== 'sek') ek(f, 'kon', ...s, { b: e.b, tur: e.tur }); }
        else if (s) ek(f, e.tip, ...s, { b: e.b, on: e.tip === 'kay' ? 4 : e.tip === 'dok' ? 0 : 2 });
        else if (e.tip === 'komik' && e.tur !== 'sektirdi') ek(f, 'dus', 0, 1.3, { on: 5 }); else if (e.tip === 'faul') { const g = F[e.k]; ek(g, 'dus', -.05, 1.6, { on: 5 }); } else if (e.tip === 'dal') ek(f, 'dal', .14, e.sr + 1.65, { on: 6, e }); else if (e.tip === 'kurt') ek(f, 'tut', .12, .3, { on: 1 }); });
    }
    const parcaBul = p => { const L = B.L; for (let i = L.length - 1; i >= 0; i--) if (p >= L[i].t - 1e-6) return i; return 0; };
    const kareAl = (ci, i) => { const c = B.L[ci], n = c.f.length; if (i < 0) { const o = B.L[ci - 1]; return c.kes || !o ? c.f[0] : o.f[Math.max(0, o.f.length - 1 + i)]; } if (i >= n) { const s = B.L[ci + 1]; return !s || s.kes ? c.f[n - 1] : s.f[Math.min(s.f.length - 1, i - n + 1)]; } return c.f[i]; };
    const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), crv = (a, b, c, d, t) => .5 * ((c - a) + 2 * (2 * a - 5 * b + 4 * c - d) * t + 3 * (3 * b - a - 3 * c + d) * t * t);
    let sonParca = null, golB = null, rp = null;
    function yerlestir(p, dt, hareketli) {   // p anındaki kareyi sahaya koy
      const ci = parcaBul(p), c = B.L[ci], s = B.L[B.L.length - 1], x = kis((p - c.t) * HZ, 0, c.f.length - 1), i = Math.min(Math.floor(x), Math.max(0, c.f.length - 2)), u = c.f.length > 1 ? x - i : 0, a = kareAl(ci, i - 1), b = kareAl(ci, i), d = kareAl(ci, i + 1), e = kareAl(ci, i + 2), dur = p >= s.s - .001;
      topV.set((d[0] - b[0]) * HZ / 100, (d[1] - b[1]) * HZ / 100, (d[2] - b[2]) * HZ / 100); topH.set((b[0] + (d[0] - b[0]) * u) / 100, (b[1] + (d[1] - b[1]) * u) / 100, (b[2] + (d[2] - b[2]) * u) / 100); sahip = b[3];
      F.forEach((f, n) => { const q = 4 + n * 3; f.pos.set(cr(a[q], b[q], d[q], e[q], u) / 100, 0, cr(a[q + 1], b[q + 1], d[q + 1], e[q + 1], u) / 100); if (dur) f.hiz.multiplyScalar(Math.exp(-dt * 6)); else { const k = kes ? 1 : 1 - Math.exp(-dt * 22); f.hiz.x += ((e[q] - a[q]) / 3 * HZ / 100 - f.hiz.x) * k; f.hiz.z += ((e[q + 1] - a[q + 1]) / 3 * HZ / 100 - f.hiz.z) * k; } let da = d[q + 2] - b[q + 2]; if (da > 180) da -= 360; if (da < -180) da += 360; f.yon = Math.PI / 2 - (b[q + 2] + da * u) / 57.3; f.elde = f.kaleci && sahip === n && topH.y > .4; f.gizli = Math.abs(f.pos.z) > BZ + 1.8; if (kes) { f.kok.rotation.y = f.yon; f.one = f.egim = 0; f.ilkH = 1; f.ay = null; f.hiz.set((e[q] - a[q]) / 3 * HZ / 100, 0, (e[q + 1] - a[q + 1]) / 3 * HZ / 100); } });
      if (dur) topV.set(0, 0, 0); top.position.copy(topH); return [c, ci, dur];
    }
    function oynat(dt) {   // bandı ilerlet, oyuncuları ve topu yerleştir
      if (!B || B.p == null || !B.L.length) return; const s = B.L[B.L.length - 1]; let lag = (s.s - B.p) / (B.hiz || 1); if (lag > 9) { B.p = s.s - 1.5; B.e = B.p; kes = true; lag = 1.5; } let hz = lag > 5 ? 1.12 : 1; if (yavas > 0) { yavas -= dt; hz = .4; } hzS += (hz - hzS) * (1 - Math.exp(-dt * 14)); B.p = Math.min(s.s, B.p + dt * hzS * (B.hiz || 1));
      while (B.L.length > 9 && B.L[1].t < B.p - 8) B.L.shift(); const c0 = B.L[parcaBul(B.p)]; if (c0 !== sonParca) { if (c0.kes) { kes = true; drama = null; F.forEach(f => { f.poz = null; f.zip = 0; f.cok = 0; f.uzgun = 0; }); if (sonParca && geri.kesme && !seriM) geri.kesme(c0); } sonParca = c0; }
      const [c, ci, dur] = yerlestir(B.p, dt); for (const o of [B.L[ci - 1], c]) if (o) for (const ol of o.ol) if (ol.t > B.e && ol.t <= B.p + 1e-6) islet(ol); B.e = B.p; konSon = c.kon; geri.saat(B.p, c);
      return dur;
    }
    let hzS = 1;
    function islet(e) {
      const f = F[e.i], d = topH.x > 0 ? 1 : -1; if (e.yav) yavas = Math.max(yavas, e.yav);
      if (e.tip === 'sut') { sonSut = e.i; const fz = e.tur === 'fuze'; izBoya(fz ? '#ff7a1a' : e.tur === 'plase' || e.tur === 'frikik' ? '#5ad1ff' : e.tur === 'asirtma' ? '#c79bff' : '#ffffff', fz ? 1.4 : .9); patla(topH.x, .3, topH.z, fz ? ['#ff7a1a', '#ffd43f', '#ff3d1a'] : ['#dff0d0', '#ffffff'], fz ? 24 : 0, 6, { sure: .4, boy: .12 }); if (topH.y < .6) patla(topH.x, .06, topH.z, CIMR, 12, 3.4, { sure: .55, boy: .065, yukari: 1.2 }); sutB = { t: 1.6, d }; if (fz) { alev = 1.3; sars = Math.max(sars, .2); if (f) yazUc('🔥 FÜZE!', f, 'fuze'); } }
      if (e.tip === 'pas') { const a = F[e.k]; if (e.bag && f && a && Math.hypot(a.pos.x - f.pos.x, a.pos.z - f.pos.z) > 4) { izBoya('#ffe066', .7); [f, a].forEach(q => patla(q.pos.x, 1.2, q.pos.z, ['#ffe066', '#7ff0c8', '#ffffff'], 8, 2.6, { sure: .5, boy: .12, g: 3 })); } if (f && (e.tur === 'topuk' || e.tur === 'rabona')) yazUc(e.tur === 'topuk' ? '👠 Topuk!' : '🪄 Rabona!', f, 'kim'); }
      if (e.tip === 'verkac' && f) yazUc('✨ Ver kaç!', f, 'kim');
      if (e.tip === 'cal' && f) { if (e.ok && !e.oz) calYak = (e.T || .6) + .75; if (e.oz) { drama = { t: (e.T || .6) + 1.7, kim: f, rk: F[e.k], tip: 'cal', ac: (e.ac || 0) / 57.3, yan: e.yan, sv: e.sv }; yazUc({ makas: '✂️ Makas!', feyk: '💨 Feyk!', rulet: '🌀 Rulet!', bacak: '🥜 Bacak arası!', elastik: '🧲 Elastik!', icecek: '↩️ İçe çekti!', arkadan: '🪝 Arkadan geçirdi!', kacgoc: '⚡ Kaç göç!', topuk: '🌈 Topukla aşırttı!' }[e.tur] || '✨ Çalım!', f, 'kim'); } }
      if (e.tip === 'sut' && e.tur === 'rovesata' && f) { drama = { t: 1.5, tip: 'kafa', x: topH.x, z: topH.z, d }; yazUc('🚲 Röveşata!', f, 'fuze'); } if (e.tip === 'sut' && e.tur === 'vole' && f) yazUc('💥 Vole!', f, 'kim'); if (e.tip === 'sut' && e.tur === 'rabona' && f) yazUc('🪄 Rabona!', f, 'kim');
      if (e.tip === 'kafa' && e.oz && e.yav) drama = { t: 1.1, tip: 'kafa', x: topH.x, z: topH.z, d };
      if (e.tip === 'dal' && e.yav) drama = { t: 1.5, tip: 'kale', d, z: f.pos.z };
      if (e.tip === 'kay' && f) { patla(f.pos.x, .08, f.pos.z, CIMR, 22, 3.2, { sure: .6, boy: .07, yukari: .9 }); patla(f.pos.x, .15, f.pos.z, ['#cfe0c0'], 6, 1.4, { sure: .5, boy: .3, yukari: .4, g: 1 }); } if (e.tip === 'omuz' && f) patla((f.pos.x + F[e.k].pos.x) / 2, 1.4, (f.pos.z + F[e.k].pos.z) / 2, ['#ffffff'], 5, 2, { sure: .25, boy: .1 });
      if (e.tip === 'kurt' && f && !e.sakin) { patla(topH.x, topH.y, topH.z, e.oz ? ['#ffffff', '#5ad1ff', '#ffe066'] : ['#ffffff', '#5ad1ff'], e.oz ? 46 : 9, e.oz ? 6 : 3, { sure: e.oz ? .7 : .35, boy: e.oz ? .2 : .12, g: 4 }); if (e.oz) { parla = .5; pisi.position.copy(topH); sars = .25; } }
      if (['direk', 'kurt'].includes(e.tip) || (e.tip === 'aut' && e.sut)) { const v = F[sonSut]; if (v && !e.sakin) { v.an.push({ tip: 'eyvah', t: e.t, bas: e.t + .25, son: e.t + 1.9, on: 1 }); v.an.sort((x, y) => x.t - y.t); if (e.tip !== 'kurt' && !(drama && drama.t > .3)) drama = { t: 1.9, tip: 'eyvah', kim: v, bek: .65, d }; if (e.tip === 'aut') yazUc('😩 Kaçtı!', v, 'kacti'); } cosku = Math.max(cosku, .6); }
      if (e.tip === 'ofsayt') { ofsCiz(e, 2.4); if (f) yazUc('🚩 OFSAYT', f, 'kacti'); drama = { t: 2.1, tip: 'ofs', ofs: e }; }
      if (e.tip === 'direk') { sars = .35; patla(topH.x, topH.y, topH.z, ['#ffd43f', '#ffffff'], 20, 5, { sure: .5 }); }
      if (e.tip === 'gol' || e.tip === 'pgol') { sars = .45; const a = ST.aglar[topH.x > 0 ? 1 : 0]; a.sur = 3; cosku = 1; if (e.tip === 'gol') golB = { e, f, at: e.t + .12 }; if (f && tkm) patla(topH.x - d, 1.6, topH.z, [tkm[f.takim].kulup || tkm[f.takim].r, '#ffd43f', '#ffffff'], 70, 8, { sure: 1.6, boy: .22, g: 6 }); }
      if (e.tip === 'faul') hkH = { x: f.pos.x - 1.6, z: f.pos.z + 1.3, t: 1.6, bak: f }; if ((e.tip === 'sari' || e.tip === 'kirmizi') && !e.fr) { hkH = { x: f.pos.x - 1.5, z: f.pos.z + 1.1, t: 2, bak: f }; hk.kart.material.color.copy(lin(e.tip === 'sari' ? '#ffd400' : '#e5211d')); kartB = .25; kartF = 1.5; }
      if (e.tip === 'sakat' && f) f.sakat = 1; geri.olay(e, f);
    }
    /* inanılmaz kurtarış ışığı ve alevli top */
    let calYak = 0, parla = 0, alev = 0, sutB = null; const pisi = new T.PointLight('#bfefff', 0, 14); sc.add(pisi);
    function ozelKare(dt) { if (parla > 0 || pisi.intensity) { parla = Math.max(0, parla - dt); pisi.intensity = parla * 7; } if (alev > 0 && !sev) { alev -= dt; if (Math.hypot(topV.x, topV.z) > 12) patla(top.position.x, top.position.y, top.position.z, ['#ff3d1a', '#ff9a1a', '#ffe066'], 4, 1.4, { sure: .4, boy: .3, g: -3 }); else alev = 0; } if (sutB && (sutB.t -= dt) <= 0) sutB = null; }
    let izAc = 0, kartB = 0, kartF = 0;
    const hed = V3(0, 0, 0), bak_ = V3(0, 0, 0);
    function git(f, x, z, vm, dt) { const dx = x - f.pos.x, dz = z - f.pos.z, u = Math.hypot(dx, dz), v = Math.min(vm, u * 3.4), k = 1 - Math.exp(-dt * 7); f.hiz.x += ((u ? dx / u * v : 0) - f.hiz.x) * k; f.hiz.z += ((u ? dz / u * v : 0) - f.hiz.z) * k; f.pos.x += f.hiz.x * dt; f.pos.z += f.hiz.z * dt; if (Math.hypot(f.hiz.x, f.hiz.z) > .9) f.yon = Math.atan2(f.hiz.x, f.hiz.z); }
    function hakemKare(dt) { hk.gizli = drama && (drama.tip === 'cal' || drama.tip === 'kafa') ? 1 : sev && sev.t > .4 && !(sev.e.inc && sev.t > 1.5) ? 1 : 0; if (sev && sev.e.inc && sev.t > 1.5) { const t = sev.t; if (!sev.hk) { sev.hk = 1; hk.pos.set(3.5, 0, BZ - 6); } if (t < 3.9) { git(hk, 3.5, BZ + .2, 8, dt); if (Math.hypot(3.5 - hk.pos.x, BZ + .2 - hk.pos.z) < .5) hk.yon = 0; } else { git(hk, 3.5, BZ - 4.5, 8, dt); if (t > 4.5) { hk.hiz.set(0, 0, 0); hk.yon = 0; } } return; } let x = kis(topH.x * .8 - 3, -BX + 6, BX - 6), z = kis(topH.z * .5 + 8, -16, BZ - 5), v = 6.2; if (hkH) { hkH.t -= dt; x = hkH.x; z = hkH.z; v = 9; if (hkH.t < 0) hkH = null; } git(hk, x, z, v, dt); if (hkH && Math.hypot(hk.hiz.x, hk.hiz.z) < 1.6) hk.yon = Math.atan2(hkH.bak.pos.x - hk.pos.x, hkH.bak.pos.z - hk.pos.z); if (kartB > 0 && (kartB -= dt) <= 0) { hk.kartT = 1.2; } hk.kart.visible = hk.kartT > 0; if (kartF > 0) kartF -= dt; }
    /* gol sevinci: golcü kenara koşar, pozunu verir, takım üstüne yığılır; sonra kale arkasından ağır çekim tekrar */
    function sevBasla() { const { e, f } = golB; golB = null; drama = null; alev = 0; const kk = Math.sign(topH.x) || 1; sev = { e, f, t: 0, C: e.inc ? 5.4 : e.iptal ? Math.min(C_, 1.9) : C_, X: kis(f.pos.x - kk * 2, -BX + 7, BX - 7), Z: Math.min(BZ - 5, f.pos.z + 6), tek: !e.iptal && !e.inc && e.kk !== 1 }; if (e.fr) { f.formasiz = 1; f.m.forma0 = f.m.forma.map; f.m.forma.map = null; f.m.forma.color.copy(f.m.ten.color); f.m.forma.needsUpdate = true; f.bez.visible = true; } }
    function sevBit() { const s = sev; sev = rp = null; if (s.f.formasiz) { s.f.formasiz = 0; s.f.bez.visible = false; s.f.m.forma.map = s.f.m.forma0; delete s.f.m.forma0; s.f.m.forma.color.set('#ffffff'); s.f.m.forma.needsUpdate = true; } F.forEach(q => { q.poz = null; q.zip = 0; q.sak = 0; q.ucus = 0; q.uzgun = 0; }); if (geri.tekrar) geri.tekrar(0); }
    function sevinmek(dt) {
      const s = sev, f = s.f, t = s.t += dt; if (rp) return tekrarKare(dt); const kay = (SEVINC[f.tip] || {}).g === 'kay' && !f.formasiz, iptal = s.e.iptal && t > (s.e.inc ? 4.2 : 1.25), V_ = f.formasiz ? 1.7 : 1.05; top.position.y = Math.max(TR, top.position.y - dt * 4); cosku = iptal ? 0 : 1;
      if (t < V_) { git(f, s.X, s.Z, 7.4, dt); f.ucus = t > .3 && !iptal ? 1 : 0; } else if (iptal) { f.poz = null; f.ucus = 0; f.hiz.multiplyScalar(.9); } else { f.ucus = 0; if (!f.formasiz) { if (f.poz == null) { f.poz = 0; s.X = f.pos.x; s.Z = f.pos.z; } f.poz += dt; } f.hiz.multiplyScalar(Math.exp(-dt * 7)); f.pos.addScaledVector(f.hiz, dt); const df = Math.atan2(Math.sin(-f.yon), Math.cos(-f.yon)); f.yon += df * (1 - Math.exp(-dt * 6)); if (kay) { s.k = (s.k == null ? 1 : s.k) * Math.exp(-dt * 3); f.pos.z = s.Z + 2.6 * (1 - s.k); } }
      F.forEach(q => { if (q === f || q.gizli) return; if (q.takim === f.takim && q.yuva) { const n = q.yuva - 1, ac = Math.PI * (.52 + (n % 6) * .19), r = 1.35 + (n % 3) * .5, X = f.pos.x + Math.sin(ac) * r * 1.3, Z = f.pos.z + Math.cos(ac) * r - .3; if (t > .03 * (n % 5)) git(q, X, Z, 7.6 + n % 3 * .5, dt); const y = Math.hypot(X - q.pos.x, Z - q.pos.z) < 1; q.sak = t > .15 && Math.hypot(q.pos.x - kp.x, q.pos.z - kp.z) < 2.8; q.zip = y && !iptal ? 1 : 0; if (y) q.yon = Math.atan2(f.pos.x - q.pos.x, f.pos.z - q.pos.z + 1); } else { q.hiz.multiplyScalar(Math.exp(-dt * 3)); q.pos.addScaledVector(q.hiz, dt); { const ux = q.pos.x - f.pos.x, uz = q.pos.z - f.pos.z, uu = Math.hypot(ux, uz) || 1; if (uu < 2.6) { q.pos.x += ux / uu * (2.6 - uu) * Math.min(1, dt * 6); q.pos.z += (uz / uu * (2.6 - uu) - .6) * Math.min(1, dt * 6); } } q.uzgun = iptal || t < .3 ? 0 : 1 + q.o.no % 2; q.sak = t > 1.2 && Math.hypot(q.pos.x - f.pos.x, q.pos.z - f.pos.z) < 6 && q.pos.z > f.pos.z - .5; } });
      const dar = kam.aspect < 1.1 ? 1.15 : 1, w = t - .15, yk = yum((t - V_ - .1) / 1.1), uz = kar_(7.2, 3.7, yk) * dar, by = (kay ? 1.2 : 1.75) + (f.gv.position.y - H0) * .5; fov = 34;
      if (t < .15) return kameraOyun(dt); if (!(s.e.inc && t > 1.5)) { const ilk = !s.kam; s.kam = 1; hed.set(f.pos.x + kar_(2.4, .5, yk) + Math.sin(w * .8) * .6, kar_(1.1, by - .1, yk), f.pos.z + uz + (kay ? 1.4 : 0)); bak_.set(f.pos.x, kar_(1.3, by - .15, yk), f.pos.z); if (ilk) { kp.copy(hed); kb.copy(bak_); } kp.lerp(hed, 1 - Math.exp(-dt * 8)); kb.lerp(bak_, 1 - Math.exp(-dt * 10)); }
      if (s.e.inc && t > 1.5) { const m = t < 3.9; hed.set(hk.pos.x + (m ? 1.9 : 3.4), m ? 2.4 : 2.1, hk.pos.z + (m ? -3.6 : 2.9)); bak_.set(hk.pos.x, 1.55, hk.pos.z + (m ? 1 : 0)); fov = 36; kp.lerp(hed, 1 - Math.exp(-dt * 6)); kb.lerp(bak_, 1 - Math.exp(-dt * 8)); }
      if (s.e.ofs && t > 3.9) { if (!s.cz) { s.cz = 1; ofsCiz(s.e.ofs, 2); } ofsKam(s.e.ofs, dt, 9); }
      if (t > s.C) { if (s.tek) { s.tek = 0; const son = s.e.t + .42; let bas = s.e.t - 1.3; B.L.forEach(c => c.ol.forEach(o => { if (o.tip === 'sut' && o.t < s.e.t && o.t > s.e.t - 2.4) { bas = o.t - .5; rpS = o; } })); bas = Math.max(bas, B.L[0].t); rp = { p: bas, bas, son, hz: Math.min(.62, (son - bas) / 3.2), sut: rpS, d: s.e.b[0] > 0 ? 1 : -1, z: s.e.b[2] }; F.forEach(q => { q.poz = null; q.zip = q.sak = q.ucus = q.uzgun = 0; }); kes = true; if (geri.tekrar) geri.tekrar(1); return; } sevSon(); }
    }
    function sevSon() { const s = sev; if (B.L[B.L.length - 1].t < s.e.t) return; const n = B.L.find(c => c.t >= s.e.t - .001 && c.kes && c.t > s.e.t); if (n || s.t > s.C + 9) { sevBit(); if (n) { B.p = Math.min(n.t + .4, B.L[B.L.length - 1].s); B.e = n.t + .001; yavas = 0; hzS = 1; } } }   /* santradaki duran ilk anı atla */
    let rpS = null;
    function tekrarKare(dt) {
      const r = rp; if (r.p < r.son) { r.p = Math.min(r.son, r.p + dt * r.hz); const ilk = kes; yerlestir(r.p, dt); kes = false; const dar = kam.aspect < 1; const o = r.sut, A = o && r.p < Math.max(o.t + .22, r.bas + .4); if (A) { const gx = r.d * BX - o.b[0], gz = -o.b[2], u = Math.hypot(gx, gz) || 1; hed.set(o.b[0] - gx / u * 3.6 - gz / u * 3.2, 1.25, o.b[2] - gz / u * 3.6 + gx / u * 3.2); bak_.copy(topH); bak_.x += gx / u * 1.5; bak_.z += gz / u * 1.5; bak_.y = 1.05; fov = dar ? 54 : 42; } else { hed.set(r.d * (BX + 4.8), 2.2, r.z * .25 + (r.z > 0 ? -2.6 : 2.6)); bak_.copy(topH); bak_.y = Math.max(.9, topH.y); fov = dar ? 50 : 38; } if (ilk || r.A !== A) { r.A = A; kp.copy(hed); kb.copy(bak_); kam.fov = fov; kam.updateProjectionMatrix(); } kp.lerp(hed, .1); kb.lerp(bak_, 1 - Math.exp(-dt * 9)); r.a = ST.aglar[r.d > 0 ? 1 : 0]; if (r.p > sev.e.t && !r.v) { r.v = 1; r.a.sur = 3; } } else { rp.bit = (rp.bit || 0) + dt; F.forEach(f => f.hiz.multiplyScalar(.9)); sevSon(); }
    }
    /* maç sonu: kazanan orta yuvarlakta kucaklaşır, kaybeden yere çöker */
    let bit = null;
    function bitis(w,final) { bit = { w, final, t: 0 }; drama = null; bekle = serb = null; }
    function bitisKare(dt) {
      const t = bit.t += dt, K = F.filter(f => f.takim === bit.w && !f.gizli), ox = kis(topH.x * .3, -12, 12), oz = 3; F.forEach(f => { if (f.gizli) return; if (f.takim === bit.w || bit.w < 0) { if (bit.w < 0) { f.hiz.multiplyScalar(Math.exp(-dt * 2)); f.uzgun = t > .5 ? 2 : 0; return; } const n = K.indexOf(f), a = n / K.length * 6.283, X = ox + Math.cos(a) * 1.35, Z = oz + Math.sin(a) * 1.1; git(f, X, Z, 6.6, dt); if (Math.hypot(X - f.pos.x, Z - f.pos.z) < .7) { f.zip = 1; f.yon = Math.atan2(ox - f.pos.x, oz - f.pos.z); } } else { f.hiz.multiplyScalar(Math.exp(-dt * 1.8)); f.pos.addScaledVector(f.hiz, dt); f.cok = f.o.no % 3 ? yum((t - .2 - f.yuva * .08) / .6) : 0; if (!(f.o.no % 3)) f.uzgun = t > .4 ? 2 : 0; } });
      if(bit.final&&bit.w>=0&&t>.36&&!bit.patlayan){
        bit.patlayan=true;
        for(const x of [-1,1])patla(ox+x*3.2,3.4,oz-3,[tkm[bit.w].kulup||tkm[bit.w].r,'#ffda6a','#fff6d4'],80,5.2,{sure:1.8,boy:.12,g:3});
      }
      cosku = 1; const a = -.35 + t * .16; hk.gizli = 1; hed.set(ox + Math.sin(a) * 9.5, 2.5 + t * .3, oz + Math.cos(a) * 9.5); bak_.set(ox, 1.2, oz - .6); fov = kam.aspect < 1 ? 48 : 38; if (t < .05) { kp.copy(hed); kb.copy(bak_); } kp.lerp(hed, 1 - Math.exp(-dt * 3)); kb.lerp(bak_, 1 - Math.exp(-dt * 3));
    }
    function ofsKam(q, dt, h) { const dar = kam.aspect < 1; hed.set(q.x + .01, dar ? 20 : 14, BZ + (dar ? 9 : 7)); bak_.set(q.x, 0, q.pz * .5); fov = dar ? 46 : 36; kp.lerp(hed, 1 - Math.exp(-dt * h)); kb.lerp(bak_, 1 - Math.exp(-dt * (h + 1))); }
    function kameraKarar(dt) {   // vuranın arkasından
      const c = bekle || serb, f = F[c.kim], d = !c.seri && c.y ? -1 : 1; if (!f) return; const gx = d * BX, nx = c.tip === 'pen' ? d * (BX - PN) : topH.x, nz = c.tip === 'pen' ? 0 : topH.z, dx = gx - nx, dz = -nz, u = Math.hypot(dx, dz) || 1, o = c.ilkX || (c.ilkX = [nx, nz, dx / u, dz / u]), g = c.tip === 'pen' ? 5.4 : 6; hed.set(o[0] - o[2] * g - o[3] * 1.4, 2.9, o[1] - o[3] * g + o[2] * 1.4); bak_.set(gx, bekle && bekle.hazir ? -1.6 : .9, 0); bak_.lerp(top.position, .12); fov = kam.aspect < 1 ? 50 : 38; const k = c.kesik ? 1 : 1 - Math.exp(-dt * 6); c.kesik = 0; kp.lerp(hed, k); kb.lerp(bak_, k);
    }
    function kameraDrama(dt) {   // yakın çekim anları
      const o = drama, dar = kam.aspect < 1, v = o.kim; let h = 6; if (o.tip === 'ofs') return ofsKam(o.ofs, dt, 6);
      if (o.tip === 'cal') { const r = o.rk || v, mx = v.pos.x * .7 + r.pos.x * .3, mz = v.pos.z * .7 + r.pos.z * .3; if (!o.kd) { let kx = -Math.sin(o.ac), kz = Math.cos(o.ac); if (kz < 0) { kx = -kx; kz = -kz; } kx += Math.cos(o.ac) * .35; kz = Math.max(.55, kz + Math.sin(o.ac) * .35); const q = Math.hypot(kx, kz); o.kd = [kx / q, kz / q]; o.yk = o.sv === 'kay' && (Math.sin(o.ac) * o.yan * kx - Math.cos(o.ac) * o.yan * kz) > .2 ? 1 : 0; } const uz = (dar ? 6.8 : 5.6) + o.yk * 2; hed.set(mx + o.kd[0] * uz, 1.35 + o.yk * .9, mz + o.kd[1] * uz); bak_.set(mx, .92, mz); fov = 36; h = 8; }
      else if (o.tip === 'kafa') { hed.set(o.x - o.d * 5.5, 2.3, o.z + 6); bak_.copy(topH); bak_.y = Math.max(1.4, topH.y); fov = dar ? 46 : 38; h = 8; }
      else if (o.tip === 'kale') { hed.set(o.d * (BX - 7.5), 1.9, o.z * .3 + 6.5); bak_.set(o.d * (BX - .6), 1.3, topH.z * .7); fov = dar ? 52 : 40; h = 9; }
      else { if ((o.bek -= dt) > 0) return kameraOyun(dt); hed.set(v.pos.x - o.d * 1.6, 1.75, v.pos.z + 4.6); bak_.set(v.pos.x, 1.45, v.pos.z); fov = 34; h = 9; }
      kp.lerp(hed, 1 - Math.exp(-dt * h)); kb.lerp(bak_, 1 - Math.exp(-dt * h * 1.2));
    }
    function kameraSeri(dt) {   // seri penaltıda atışlar arasında da kamera hep noktanın arkasında, kaleye bakar
      const dar = kam.aspect < 1; hed.set(BX - PN - 7.6, 2.9, -2.8); bak_.set(BX, .5, 0); fov = dar ? 50 : 38; const k = kes ? 1 : 1 - Math.exp(-dt * 6); kes = false; kp.lerp(hed, k); kb.lerp(bak_, k);
    }
    // Yayın grafiği maç bandından beslenir, tekrar sarıldığında aynı kareye döner.
    const harita=document.createElement('canvas');
    harita.width=400;harita.height=244;
    harita.style.cssText='position:absolute;left:2%;bottom:12%;width:clamp(125px,15vw,205px);border-radius:12px;box-shadow:0 5px 14px #05141844;pointer-events:none';
    harita.setAttribute('aria-label','Canlı saha yerleşimi');
    let sonHarita=-1;
    function radar(){
      const aktif=!geri.mini&&!drama&&!sev&&mod==='yayin'&&cv.clientWidth>=820&&cv.clientHeight>420;
      harita.hidden=!aktif;
      if(!aktif||performance.now()-sonHarita<75)return;
      sonHarita=performance.now();
      if(!harita.isConnected)katman.append(harita);
      const c=harita.getContext('2d'), px=x=>200+x*180/BX, py=z=>122+z*106/BZ;
      c.clearRect(0,0,400,244);c.fillStyle='#041c29c2';c.fillRect(0,0,400,244);
      c.strokeStyle='#e6fff788';c.lineWidth=2;c.strokeRect(20,16,360,212);
      c.beginPath();c.moveTo(200,16);c.lineTo(200,228);c.stroke();
      c.beginPath();c.arc(200,122,29,0,7);c.stroke();c.strokeRect(20,68,58,108);c.strokeRect(322,68,58,108);
      function nok(x,y,r,k){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=k;c.fill();c.strokeStyle='#081529';c.stroke()}
      F.forEach((f,i)=>{
        if(f.gizli||f.sak)return;
        const x=px(f.pos.x),y=py(f.pos.z),r=f.takim?'#ff7969':'#57e7ff';
        if(i===sahip)nok(x,y,13,'#fff');
        nok(x,y,8,r);
        c.beginPath();c.strokeStyle=r;c.lineWidth=3;c.moveTo(x,y);c.lineTo(x+f.hiz.x*1.9,y+f.hiz.z*1.9);c.stroke();
      });
      nok(px(topH.x),py(topH.z),7,'#ffe047')
    }
    function kameraOyun(dt) {   // yayın kamerası: topu yumuşak izler, ceza sahasına yaklaşınca sokulur
      const dar = kam.aspect < 1.15, x = topH.x, z = topH.z, on = kis(topV.x * (sutB?.19:.16), -3.5, 3.5), yk = yum((Math.abs(x) - 12) / 14), st = sutB ? 1 : 0; let hz = 2.15 + st * 1.85;
      if (mod === 'yukari') { hed.set(x * .7, dar ? 44 : 36, z * .3 + 16); bak_.set(x * .7 + on * .4, 0, z * .3 - 1.5); fov = 36; hz = 2.2; }
      else if (mod === 'arka') { const d = benim ? -1 : 1; hed.set(kis(x - d * 15, -BX - 7, BX + 7), 8, z * .55 + .01); bak_.set(x + d * 9, .4, z * .45); fov = dar ? 52 : 44; hz = 2.8; }
      else { hed.set(kis(x * .84 + on, -BX + 8, BX - 8), (dar ? 11.5 : 12.5) - yk * 2.2, (dar ? 27 : 32) + z * .32 - yk * 4.5); bak_.set(kis(x * .95 + on, -BX + 4, BX - 3), .7+kis(topH.y*.32,0,2.7), z * .55 - .5+kis(topV.z*.11,-1.6,1.6)); fov = (dar ? 37 : 29) - yk * 4.5 - st * 1.5+kis((topH.y-1)*.9,0,4.4); if (calYak > 0) { calYak -= dt; const w = Math.min(1, calYak * 2.5); fov -= 4.4 * w; bak_.lerp(topH, .45 * w); hz += 1.5 * w; } }
      if (kes) { kp.copy(hed); kb.copy(bak_); kes = false; } kp.lerp(hed, 1 - Math.exp(-dt * hz)); kb.lerp(bak_, 1 - Math.exp(-dt * (hz + 1.2)));
    }
    const pr = V3(0, 0, 0);
    function agKare(a, dt) {   // verlet kumaş: yerçekimi, bağlar, topun itmesi
      const P = a.P, E = a.E, n1 = a.nx + 1, tx = top.position.x - a.s * BX, ty = top.position.y, tz = top.position.z, ic = tx * a.s > -.3 && tx * a.s < 3.6 && Math.abs(tz) < KG + 1.2 && ty < KY + 1; if (ic) a.sur = Math.max(a.sur, 1.6); if (a.sur <= 0) return; a.sur -= dt;
      const n = P.length / 3; for (let i = 0; i < n; i++) { if (a.bagli[i]) continue; const k = i * 3; for (let q = 0; q < 3; q++) { const x = P[k + q]; P[k + q] += (x - E[k + q]) * .965 - (q === 1 ? 7 * dt * dt : 0); E[k + q] = x; } }
      const bag = (i, j, L) => { const p = i * 3, q = j * 3, dx = P[q] - P[p], dy = P[q + 1] - P[p + 1], dz = P[q + 2] - P[p + 2], u = Math.sqrt(dx * dx + dy * dy + dz * dz); if (u <= L) return; const A = a.bagli[i], B = a.bagli[j]; if (A && B) return; const f = (u - L) / u, fa = A ? 0 : B ? 1 : .5, fb = 1 - fa; P[p] += dx * f * fa; P[p + 1] += dy * f * fa; P[p + 2] += dz * f * fa; P[q] -= dx * f * fb; P[q + 1] -= dy * f * fb; P[q + 2] -= dz * f * fb; };
      for (let t = 0; t < 5; t++) { for (let j = 0; j <= a.ny; j++) for (let i = 0; i <= a.nx; i++) { const k = j * n1 + i; if (i < a.nx) bag(k, k + 1, a.lx * (t > 2 ? 1.12 : 1)); if (j < a.ny) bag(k, k + n1, a.ly * (t > 2 ? 1.12 : 1)); }
        if (ic) for (let i = 0; i < n; i++) { if (a.bagli[i]) continue; const k = i * 3, ox = P[k] - tx, oy = P[k + 1] - ty, oz = P[k + 2] - tz; if (Math.hypot(oy, oz) < .34 && (P[k] - tx) * a.s < .3 && Math.abs(a.ilk[k]) > 1.9) P[k] = tx + a.s * Math.sqrt(Math.max(.02, .34 * .34 - oy * oy - oz * oz)); else if (Math.abs(a.ilk[k]) < 1.9 && Math.hypot(ox, oy) < .34 && oz * Math.sign(a.ilk[k + 2]) < .3) P[k + 2] = tz + Math.sign(a.ilk[k + 2]) * .3; } }
      a.m.geometry.attributes.position.needsUpdate = true;
    }
    /* herkesin başında adı ve yıldırımlı kondisyon barı; topu alan büyür */
    function etiketle(gizle) {
      const W = kutu.clientWidth, H = kutu.clientHeight; etk.forEach((e, i) => { const f = F[i]; let gor = !gizle && f && !f.gizli && !f.sak; if (gor) { pr.set(f.pos.x, 2.5 * f.boy, f.pos.z).project(kam); gor = pr.z < 1 && Math.abs(pr.x) < 1.05 && pr.y > -1 && pr.y < .97; }
        if (gor !== e.acik) { e.acik = gor; e.d.style.display = gor ? '' : 'none'; } if (!gor) return; const top_ = sahip === i; if (top_ !== e.top) { e.top = top_; e.d.classList.toggle('topta', top_); }
        e.d.style.transform = 'translate(' + ((pr.x + 1) / 2 * W).toFixed(1) + 'px,' + ((1 - pr.y) / 2 * H).toFixed(1) + 'px) translate(-50%,-100%)';
        const k = konSon ? konSon[i] : 100; if (k !== e.kon) { e.kon = k; e.bar.style.width = k + '%'; e.bar.style.background = k > 65 ? '#2fd58a' : k > 42 ? '#ffd43f' : '#ff5a4a'; e.d.classList.toggle('yorgun', k <= 42); }
        if (f.sakat && !e.sak) { e.sak = 1; e.d.firstChild.append(' 🩹'); } });
    }
    let dene = null, agir = 0, say = 0, galeri = null, seriM = false;
    function kare(n) {
      if (kapali) return; raf = requestAnimationFrame(kare); if (document.hidden || !F.length) { son = n; return; } if (!cv.isConnected) return kapat(); const ham = (n - son) / 1000, dt = kis(ham, .001, .12); son = n; su += dt; const now0 = B && B.p != null ? B.p : 0;
      if (galeri) { galeri(F, kp, kb, dt); fov = 32; } else if (bit) bitisKare(dt); else { if (sev) sevinmek(dt); else { oynat(dt); if (golB && B.p >= golB.at) sevBasla(); if (!sev) { if (bekle && B.p >= B.L[B.L.length - 1].s - .03) { if (!bekle.hazir) bekle.hazir = 1; kKal = { pen: 1.9, fk: 2.2, karsi: 1.5 }[bekle.tip]; serb = bekle; } if ((bekle && bekle.hazir) || (kKal > 0 && serb && !golB)) { if (!bekle || !bekle.hazir) kKal -= dt; kameraKarar(dt); if (kKal <= 0) serb = null; } else if (seriM) { drama = null; kameraSeri(dt); } else if (drama && (drama.t -= dt) > 0) kameraDrama(dt); else { drama = null; kameraOyun(dt); } } } hakemKare(dt); }
      yagisKare(dt); kimyaKare(); parcaKare(dt); yaziKare(dt); ozelKare(dt); if (ofsG && (ofsT -= dt) <= 0) ofsSil(); const yakin = !!(sev || galeri || bit || (drama && drama.tip !== 'ofs' && !(drama.bek > 0))); taktikKare(dt, yakin); etiketle(yakin || (bekle && bekle.hazir) || (kKal > 0 && serb)); sahipN = sev || bit ? -1 : sahip; F_ = F; const now = galeri ? su : rp ? rp.p : sev || bit ? -99 : now0, hzK = rp ? rp.hz : sev || galeri || bit ? 1 : hzS * (B && B.hiz || 1); for (let i = 0, d = Math.min(dt, .05); i < F.length; i++) { figurKare(F[i], d * hzK, su, now, top.position); yereBas(F[i]); } figurKare(hk, Math.min(dt, .05), su, -99, top.position);
      const v = Math.hypot(topV.x, topV.z); if (v > .3) { pr.set(topV.z / v, 0, -topV.x / v); top.rotateOnWorldAxis(pr, v * dt * (rp ? .5 : hzS) / TR); } radar();tg.position.x = top.position.x; tg.position.z = top.position.z; tg.visible = !golgeli; tg.scale.setScalar(1+Math.min(.62,top.position.y*.095));tg.material.opacity=kis(.43-top.position.y*.044,.1,.4);
      if (izAc > 0) { izAc -= dt; izP.unshift(top.position.clone()); if (izP.length > 14) izP.pop(); } izler.forEach((m, i) => { const q = izP[(i + 1) * 2]; m.visible = izAc > 0 && !!q && !sev; if (q) m.position.copy(q); });
      cosku = Math.max(0, cosku - dt * .35); ST.halk.forEach((h, i) => { h.a.position.y = h.b.position.y = Math.max(0, Math.sin(su * (cosku > .1 ? 11 : 2) + i * 1.6)) * (.05 + cosku * .55); }); ST.panolar.forEach(p => { p.offset.x += dt * .02; });
      gun.position.set(kb.x - 28, 22, kb.z * .5 + 24); gun.target.position.set(kb.x, 0, kb.z * .5); gun.target.updateMatrixWorld();
      ST.aglar.forEach(a => agKare(a, Math.min(dt, .033) * (rp ? rp.hz : sev ? 1 : hzS)));
      if (Math.abs(kam.fov - fov) > .05 || kam.as !== kam.aspect) { kam.fov += (fov - kam.fov) * (sev && sev.t < .5 ? 1 : 1 - Math.exp(-dt * 5)); kam.as = kam.aspect; kam.updateProjectionMatrix(); } if (dene) { dene(kp, kb, F, topH); kam.fov = 30; kam.updateProjectionMatrix(); } kam.position.copy(kp); if (sars > .01) { sars *= Math.exp(-dt * 6); kam.position.x += (Math.random() - .5) * sars; kam.position.y += (Math.random() - .5) * sars * .7; } kam.lookAt(kb); R.render(sc, kam);
      if (ham < .5) { agir = agir * .95 + ham * .05; if (++say > 90 && agir > .03) { say = 0; if (oran > 1) { oran = Math.max(1, oran - .5); boyut(); } else if (golgeli) { golgeli = false; gun.castShadow = false; F.concat(hk).forEach(f => { f.golge.visible = true; }); } } }
    }
    function kapat() { if (kapali) return; kapali = true; cancelAnimationFrame(raf); ro.disconnect(); katman.remove(); sc.traverse(o => { if (o.geometry && !Object.values(G).includes(o.geometry)) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); for (const k in yuzler) delete yuzler[k]; R.dispose(); if (R.forceContextLoss) R.forceContextLoss(); }
    raf = requestAnimationFrame(n => { son = n; kare(n); });
    function kucuk(oku,ben){
      hk.gizli=true;
      const im=new T.Mesh(new T.RingGeometry(.55,.66,48),new T.MeshBasicMaterial({color:0xffdf6b,side:T.DoubleSide}));im.rotation.x=-Math.PI/2;sc.add(im);im.visible=false;
      let ilk=true,sk=0;
      galeri=(F,kp,kb,dt)=>{
        const q=oku();if(!q)return;
        const w=ilk?1:1-Math.exp(-dt*20);
        F.forEach(f=>f.gizli=true);
        for(const [i,x,z,vx,vz,a,vur] of q.p){
          const f=F[i];f.gizli=false;f.yon=a;f.hiz.set(vx,0,vz);f.pos.lerp(pr.set(x,0,z),w);
          f.poz=q.ara>0&&q.gol===f.takim?1.8-q.ara:null;
          if(vur&&vur!==f.miniV){f.miniV=vur;f.an.push({tip:'vur',on:3,bas:su-.16,t:su+.16,son:su+.6,aci:a,g:1.1,b:q.b})}
          if(i===ben){im.visible=true;im.position.set(f.pos.x,.04,f.pos.z)}
        }
        if(q.g[0]+q.g[1]>sk){
          sk=q.g[0]+q.g[1];cosku=1;ST.aglar[q.gol?0:1].sur=2;
          patla(q.b[0],1.2,q.b[2],[tkm[q.gol].r,'#ffdc63','#ffffff'],85,6,{sure:1.5});
        }
        pr.set(...q.b);topV.copy(pr).sub(topH).multiplyScalar(14);topH.lerp(pr,w);top.position.copy(topH);
        const d=kam.aspect<1.6?1.6/kam.aspect:1;
        kp.lerp(pr.set(topH.x*.52,18*d,22*d+topH.z*.44),ilk?1:1-Math.exp(-dt*4));
        kb.lerp(pr.set(topH.x*.64,0,topH.z*.6),ilk?1:1-Math.exp(-dt*5));ilk=false;
      }
    }

    return { kucuk,takimlar, hava, kimya: kimyaKur, bant, parca, kapat, kamera: m => { mod = m; kes = true; }, taktik, seri: v => { if (seriM !== !!v) { seriM = !!v; kes = true; const p = katman.querySelector('.mgtkp'); if (p) p.hidden = seriM; } }, karar: c => { if (c) { bekle = Object.assign({}, c, { kesik: c.seri ? 1 : 0 }); serb = null; } else bekle = null; }, hazir: () => !!(bekle && bekle.hazir), galeri: f => { galeri = f; }, bitis, _: { get F() { return F; }, get sev() { return sev; }, get B() { return B; }, get kap() { return kapat; }, set dene(f) { dene = f; }, kam } };
  }
  const st = document.createElement('style'); st.textContent = `
.mgadlar{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:1}
.mgad{position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center;gap:2px;white-space:nowrap;line-height:1}
.mgad b{font-size:10px;font-weight:800;padding:2px 6px 2px;border-radius:99px;background:rgba(6,22,24,.74);color:#fff;border-bottom:2px solid var(--t)}
.mgad b em{font-style:normal;background:#fff;color:#10242a;border-radius:99px;padding:0 4px;margin:0 3px 0 -3px;font-variant-numeric:tabular-nums}.mgad b em.yildiz{background:#ffd43f}
.mgfx{position:absolute;left:0;top:0;z-index:3;font-weight:800;font-size:14px;padding:4px 10px;border-radius:99px;white-space:nowrap;box-shadow:0 0 14px rgba(255,255,255,.5)}.mgtkp{position:absolute;left:58px;right:58px;top:6px;z-index:2;display:flex;flex-direction:column;align-items:center;gap:3px;pointer-events:none}.mgtkp span{font-size:11px;font-weight:800;color:#fff;background:rgba(10,24,28,.72);border-left:5px solid var(--r);border-radius:8px;padding:2px 8px;white-space:nowrap}.mgtkp span.olum{background:#b3121f}
.mgfx.kacti{background:#10242a;color:#fff;font-size:17px;border:2px solid #ffd43f}.mgfx.kim{background:#ffe066;color:#3a2c00}.mgfx.fuze{background:linear-gradient(90deg,#ff3d1a,#ff9a1a);color:#fff;font-size:17px}
.mgad .kon{position:relative;display:block;width:30px;height:4px;border-radius:4px;background:rgba(6,22,24,.66);margin-left:8px}
.mgad .kon::before{content:"⚡";position:absolute;left:-10px;top:50%;transform:translateY(-50%);font-size:9px}
.mgad .kon i{display:block;height:100%;width:100%;border-radius:4px;background:#2fd58a;transition:width .5s,background .5s}
.mgad.topta{z-index:2}.mgad.topta b{font-size:12.5px;padding:3px 9px;background:var(--t);color:var(--y);border-bottom-color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.4)}
.mgad.topta .kon{width:42px;height:6px}.mgad.yorgun .kon::before{animation:yrg .6s steps(2) infinite}@keyframes yrg{to{opacity:.15}}
@media(min-width:900px){.mgad b{font-size:12px;padding:3px 8px}.mgad .kon{width:42px;height:5px}.mgad .kon::before{font-size:11px;left:-12px}.mgad.topta b{font-size:14.5px}.mgad.topta .kon{width:56px}}`; document.head.append(st);
  return { ac };
})();
