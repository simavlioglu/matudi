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
    if (G.kafa) return; const sil = (a, b, h, n) => { const g = new T.CylinderGeometry(a, b, h, n || 12); g.translate(0, -h / 2, 0); return g; }, tor = (L, n, z) => { if (L[0][1] > L[L.length - 1][1]) L = L.slice().reverse(); const g = new T.LatheGeometry(L.map(p => new T.Vector2(p[0], p[1])), n); g.scale(1, 1, z || 1);
      // Doku yüksekliği gerçek parça boyunu izler, numaralar belde ezilmez.
      for(let i=0;i<g.attributes.uv.count;i++)g.attributes.uv.setY(i,(g.attributes.position.getY(i)-L[0][1])/(L[L.length-1][1]-L[0][1]));
      return g; };
    // Şakaktan çeneye anatomik kesitler. Öndeki yüzeyde daha sık örnek,
    // arkada daha az üçgen kullanılır. Ağız ve gözler dokuyla aynı koordinatta.
    for(let p=0;p<4;p++){
      const g=new T.SphereGeometry(1,64,40),a=g.attributes.position,uv=g.attributes.uv;
      const kemik=[.95,.99,.975,.997][p],burun=[.89,.96,1,1.05][p];
      const aralik=[32,31,33,30][p];
      for(let i=0;i<a.count;i++){
        const v=(1-uv.getY(i))*256, Y=Math.cos(v*Math.PI/256)*18.7;
        let ac=(uv.getX(i)-.25)*Math.PI*2;
        // Önde burun ve göz kapaklarına daha fazla köşe ayır.
        ac-=.51*Math.sin(ac);
        const s=Math.sin(ac),c=Math.cos(ac),r=Math.sin(v*Math.PI/256);
        const alt=yum((-Y-2)/13),on=yum((c+.03)/.65);
        const u=ac*256/Math.PI, X=Math.abs(u), h=v-128;
        uv.setX(i,ac/(2*Math.PI)+.25);
        const kab=(x,y,w,b)=>Math.exp(-(((X-x)/w)**2+((h-y)/b)**2));
        const elmacik=kab(50,14,21,10), cene=kab(0,69,35,16);
        const bx=15.55*r*s*(1-.07*yum((Y+7)/13)+alt*(kemik-.92))+.4*s*elmacik;
        // Ense altını geriye al, çene ucunu öne uzat. Düzleşen yüzün ortasında kemer ve burun ucu.
        let bz=16.7*r*c+alt*6.9;
        bz+=on*(1.55*r*(1-c)-.95+1.16*elmacik-1.32*kab(aralik,0,15,7)
          +1.06*kab(28,-11,24,6)+.43*kab(0,-8,10,10)
          +burun*(1.68*kab(0,9,7,16)+3.06*kab(0,21,9.5,7)+1.38*kab(10,24,5,4))
          -.44*kab(0,30,8,3)+.35*kab(0,39,27,11)+.73*kab(0,39,20,3)
          +.68*kab(0,45,18,3.9)-.38*kab(0,51,21,5)+1.42*cene);
        const tal=yum((-Y-10)/8.7);
        const by=Y+tal*(1-on)*r*4+Math.max(0,Y-4)*.033;
        a.setXYZ(i,bx,by,bz);
      }
      g.computeVertexNormals();G['portre'+p]=g;
    }
    G.kafa=G.portre0;
    // Aynı geometri farklı boya ve kesimlerde kullanılır. Saç çizgisi ensede alçalır.
    for(let stil=0;stil<8;stil++) {
      if(stil===5)continue;
      const g = new T.SphereGeometry(1,48,15,0,Math.PI*2,0,Math.PI/2), a=g.attributes.position;
      const ton=[];
      for(let i=0;i<a.count;i++) {
        const ac=Math.atan2(a.getX(i),a.getZ(i)), t=Math.acos(kis(a.getY(i),0,1))*2/Math.PI;
        const z=Math.cos(ac), x=Math.sin(ac), on=Math.max(0,z);
        const dalga=ac*15+Math.sin(t*3)*1.75+t*3.5, yukari=stil===1||stil===6;
        const hat=1.56-.56*z-.11*on+.045*Math.cos(6*ac)+(stil===6? .15*z-.16:0);
        const q=t*hat, kisacik=stil===6&&t>.73;
        const tel=(.28*Math.cos(dalga)+.16*Math.sin(dalga*2.1))*Math.sin(q)*(kisacik?.35:1);
        const r=1.059+tel*.048+(stil===4?.11:.025)*(1-t);
        a.setXYZ(i,16*x*Math.sin(q)*r+(stil===0?-1.8:0)*(1-t),
          18.7*Math.cos(q)*r+(yukari?3:1.35)*(1-t*t)+on*(1-t)*Math.sin(t*Math.PI)*2,
          17*z*Math.sin(q)*r-.3);
        const v=(.76+.13*Math.cos(dalga)+.105*Math.sin(2*dalga)+.24*(1-t))*(kisacik?.28:1);
        ton.push(v,v,v);
      }
      g.setAttribute('color',new T.Float32BufferAttribute(ton,3));g.computeVertexNormals();G['kesim'+stil]=g;
    }
    G.detay = new T.SphereGeometry(1, 12, 9);
    G.yaka = new T.TorusGeometry(8.45, 1.4, 6, 24);
    G.sac = new T.SphereGeometry(18, 20, 12, 0, 7, 0, 1.4); G.sac.scale(.96, 1.08, 1.02); G.top = new T.SphereGeometry(20, 18, 12, 0, 7, 0, 1.65); G.topuz = new T.SphereGeometry(7, 12, 10); G.kulak = new T.SphereGeometry(3.25, 10, 8); G.kulak.scale(.84, 1.26, .67);
    G.govde = tor([[0, -8], [17.4, -8], [16.6, 0], [15.4, 12], [17.2, 28], [19.6, 41], [20, 48], [19, 54.5], [12, 59.5], [6.4, 62.5], [0, 63]], 30, .7); {
      const p=G.govde.attributes.position;
      for(let i=0;i<p.count;i++){
        const y=p.getY(i),x=p.getX(i),z=p.getZ(i),a=Math.atan2(x,z);
        const drape=.54*Math.sin(a*9+y*.11)*Math.exp(-(((y-12)/15)**2));
        p.setXYZ(i,x*(1+.07*yum((y-25)/20))+drape*Math.sin(a),y,z+drape*Math.cos(a)+1.85*yum(z/9)*Math.exp(-(((y-42)/10)**2)));
      }
      G.govde.computeVertexNormals();
    } G.boyun = new T.CylinderGeometry(6.8, 7, 14, 16); G.kalca = tor([[0, -14], [14, -13], [16, -5], [14.5, 3], [0, 4]], 22, .7);
    G.kol = tor([[0, 2], [5.3, 0], [5.8, -8], [5.2, -17], [4.2, -K1 + 2], [4.3, -K1], [0, -K1 - 3]], 14); G.yen = tor([[0, 8], [4.4, 7], [7.6, 3.4], [8.6, -2], [8.3, -9], [8.2, -19], [7.4, -19.4], [0, -17]], 18); G.onk = tor([[0, 3], [3.6, 2], [4.4, -1], [5, -8], [4, -18], [3.1, -K2 + 2], [0, -K2 + 1]], 14); {   // el: avuç + dört parmak + başparmak; avuç içe bakar, parmaklar gevşek kıvrık (eldiven kalın ve açık)
      const birles = L => { const P = [], N = [], I = []; let o = 0; for (const g of L) { const a = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < a.count; i++) { P.push(a.getX(i), a.getY(i), a.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); } for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + o); o += a.count; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
      const el = (ic, e) => { const L = [], kal = e ? 1.42 : 1, boy = e ? 1.12 : 1, av = new T.SphereGeometry(1, 12, 10); av.scale(2.1 * kal, 4.5 * boy, 3.7 * (e ? 1.22 : 1)); av.translate(0, -K2 - 2.6, 0); L.push(av); if (e) { const m = new T.CylinderGeometry(3.9, 4.3, 4, 12); m.translate(0, -K2 + 2, 0); L.push(m); }
        const parmak = (x, y, z, uz, kiv, yan, k) => { let q = V3(x, y, z), ac = kiv * .5; for (let i = 0; i < 2; i++) { const l = uz * (i ? .46 : .54), yn = V3(ic * Math.sin(ac), -Math.cos(ac), yan).normalize(), s_ = q.clone().addScaledVector(yn, l), c = new T.CylinderGeometry(k, k * .92, l, 7); c.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), yn.clone().negate()))); c.translate((q.x + s_.x) / 2, (q.y + s_.y) / 2, (q.z + s_.z) / 2); const b = new T.SphereGeometry(k * (i ? .95 : 1), 7, 6); b.translate(s_.x, s_.y, s_.z); L.push(c, b); q = s_; ac += kiv; } };
        const ka = e ? .22 : .55, k = 1.02 * kal, ar = e ? 2.15 : 1.72; [[1.5, 5.2, .16], [.5, 5.9, .05], [-.5, 5.6, -.05], [-1.5, 4.5, -.17]].forEach(([z, uz, yan]) => parmak(0, -K2 - 5.6 * boy, z * ar, uz * boy, ka, yan * (e ? 1.7 : 1), k)); parmak(ic * .6, -K2 - 1.4, 2.7 * (e ? 1.2 : 1), 5 * boy, .35, .85, k * 1.1); return birles(L); };
      G.elL = el(1, 0); G.elR = el(-1, 0); G.eldL = el(1, 1); G.eldR = el(-1, 1); }
    G.bac = tor([[0, 3], [8.2, 1], [9, -9], [8.5, -19], [7, -32], [5.9, -41], [5.8, -L1], [0, -L1 - 4]], 16, 1.08); G.sort = tor([[0, 5], [6, 4.6], [9.6, 2], [11, -5], [11.6, -18], [12, -28.5], [11.2, -29], [0, -26]], 20, 1.06); G.cor = tor([[0, 3], [5.7, 1], [6.5, -5], [7, -11], [6.5, -18], [5, -28], [4, -L2 + 8], [4.2, -L2 + 3], [0, -L2 + 2]], 16); { const p = G.cor.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); if (z < 0) p.setZ(i, z * (1 + .34 * Math.exp(-((y + 12) ** 2) / 90))); } G.cor.computeVertexNormals(); } G.diz = new T.SphereGeometry(5.62, 12, 10); G.dirsek = new T.SphereGeometry(4.45, 10, 8);
    G.ayak = new T.SphereGeometry(6, 16, 12); { const p = G.ayak.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) / 6, y = p.getY(i) / 6; p.setXYZ(i, p.getX(i) * (.84 + .1 * z), y < 0 ? Math.max(-3.4, y * 6) : y * 6 * (.95 - .42 * z), z * 11.2 + 5.2); } G.ayak.computeVertexNormals();
      // Kramponun üstünü ve tabanını aynı çizim çağrısında boya.
      const uv=G.ayak.attributes.uv;
      for(let i=0;i<p.count;i++)uv.setXY(i,kis((p.getZ(i)+6)/22.4,0,1),kis((p.getY(i)+3.4)/9.6,0,1)); } G.fade = new T.SphereGeometry(18, 20, 10, 0, 7, 0, 1.02); G.fade.scale(.93, 1.16, 1); G.afro = new T.IcosahedronGeometry(19.5, 2); G.afro.scale(1, .92, 1.02); G.uzun = new T.SphereGeometry(15.5, 16, 12); G.uzun.scale(1, 1.25, .62); G.orgu = new T.CylinderGeometry(2.1, 1.4, 15, 6); { const s = new T.Shape(); [[-7, 17], [-17, 13], [-24, 3], [-17, -2], [-13, 3], [-13, -19], [13, -19], [13, 3], [17, -2], [24, 3], [17, 13], [7, 17]].forEach((q, i) => i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1])); s.quadraticCurveTo(0, 7, -7, 17); G.bez = new T.ShapeGeometry(s, 8); const p = G.bez.attributes.position, u = G.bez.attributes.uv; for (let i = 0; i < p.count; i++) { u.setXY(i, (p.getX(i) + 24) / 48, (p.getY(i) + 19) / 36); p.setZ(i, Math.sin(p.getY(i) * .19) * 2.2 * (1 - (p.getY(i) + 19) / 36)); } G.bez.computeVertexNormals(); } G.golge = new T.PlaneGeometry(1.58,1.05); G.golge.rotateX(-Math.PI / 2);
  }
  const yuzler = {};
  /* ten, saç, boy ve sakal: tanınan futbolcuyu uzaktan andırır. Değerler: boy, ten, saç tipi, saç rengi, sakal
     saç: 0 kısa, 1 dik, 2 topuz, 3 uzun, 4 kıvırcık, 5 kel, 6 üstü dolu yanı kısa, 7 örgü */
  const TEN = ['#f6d3b3', '#e8b98f', '#cf9466', '#a86f45', '#7d4d2f', '#5a3624'], SACR = { k: '#1d1714', s: '#e6c56b', h: '#4a3020', c: '#8a5a32', b: '#e9e6df', t: '#b5562a', g: '#8f8f8f' };
  const TIP = {}; `Erling Haaland:1.07,0,2,s,0|Kylian Mbappé:.98,4,6,k,0|Lamine Yamal:.98,3,4,h,0|Harry Kane:1.02,0,0,c,1|Thierry Henry:1.03,4,5,k,1|Michael Olise:1,3,4,h,0|Ousmane Dembélé:.98,4,6,k,1|Khvicha Kvaratskhelia:1,1,3,h,1|Vinícius Júnior:.97,4,6,k,0|Zlatan Ibrahimović:1.07,1,2,k,1|Raphinha:.97,2,0,k,1|Lautaro Martínez:.95,1,6,k,1|Didier Drogba:1.04,5,3,k,1|Victor Osimhen:1.02,5,6,s,0|Bukayo Saka:.97,4,6,k,0|Julián Álvarez:.94,1,0,h,0|Mohamed Salah:.96,2,4,k,1|Luis Díaz:.97,3,6,k,0|Désiré Doué:.99,4,7,k,0|Alexander Isak:1.05,4,6,k,0|Rafael Leão:1.03,4,7,k,0|Jérémy Doku:.93,4,7,k,0|Hakan Şükür:1.03,1,0,k,0|Mason Greenwood:.98,2,6,k,0|Viktor Gyökeres:1.02,0,6,s,1|Hugo Ekitike:1.04,4,6,k,0|Bradley Barcola:.99,4,7,k,0|Marcus Thuram:1.05,4,6,k,1|Christian Pulisic:.96,0,0,h,1|Serhou Guirassy:1.03,5,6,k,1|Metin Oktay:.98,1,0,k,0|Leroy Sané:1,3,4,k,0|Dušan Vlahović:1.04,0,6,h,1|Cody Gakpo:1.05,3,6,k,0|Rodrygo:.95,3,6,k,0|Anthony Gordon:.98,0,3,s,0|Ricardo Quaresma:.96,2,1,k,1|Benjamin Šeško:1.06,0,6,h,0|Serge Gnabry:.96,4,6,k,1|Patrik Schick:1.03,0,3,h,1|Pelé:.96,5,0,k,0|Ronaldo Nazário:1,3,5,k,0|Johan Cruyff:.97,0,3,h,0|Romelu Lukaku:1.05,5,6,k,1|Kerem Aktürkoğlu:.95,1,0,k,1|Barış Alper Yılmaz:1.02,1,6,k,1|Mauro Icardi:.99,1,6,h,1|Cristiano Ronaldo:1.03,1,6,k,0|Lionel Messi:.92,0,0,h,2|Neymar:.96,2,1,h,1|Robert Lewandowski:1.02,0,0,h,0|Diego Maradona:.88,2,4,k,0|Zinedine Zidane:1.02,1,5,k,0|Ronaldinho:.99,3,3,k,0|Pedri:.95,1,0,k,0|Vitinha:.92,1,0,k,1|Andrés Iniesta:.91,0,5,h,0|Kaká:1.02,0,0,h,0|Jude Bellingham:1.02,3,6,k,0|Federico Valverde:1,0,0,h,0|João Neves:.92,1,0,k,0|Gheorghe Hagi:.94,1,0,k,0|Martin Ødegaard:.96,0,0,c,0|Florian Wirtz:.96,0,0,c,0|Cole Palmer:1.02,1,6,h,0|Bruno Fernandes:.98,1,0,k,1|Nicolò Barella:.93,1,0,h,1|Alex de Souza:.95,2,0,k,0|Dominik Szoboszlai:1.02,0,6,h,1|Arda Güler:.96,0,0,h,0|Rayan Cherki:.96,2,4,k,0|Phil Foden:.93,0,6,h,0|Scott McTominay:1.05,0,0,c,0|Kenan Yıldız:1.01,1,3,h,0|Kevin De Bruyne:1,0,0,t,0|Adrien Rabiot:1.03,1,3,h,1|Paulo Dybala:.95,1,0,h,0|Sergen Yalçın:.97,1,0,k,0|Hakan Çalhanoğlu:.97,1,0,k,1|İlkay Gündoğan:.97,1,0,k,1|Andrea Pirlo:.96,0,3,h,2|Xavi:.91,1,0,k,0|Declan Rice:1.02,0,6,c,1|Rodri:1.05,0,0,k,0|Joshua Kimmich:.95,0,0,s,0|Patrick Vieira:1.06,5,5,k,0|Sergio Busquets:1.04,0,0,k,1|Claude Makélélé:.9,5,5,k,0|Moisés Caicedo:.96,4,0,k,0|Sandro Tonali:.99,0,3,h,1|Ryan Gravenberch:1.04,4,7,k,0|Aurélien Tchouaméni:1.03,5,6,k,0|Frenkie de Jong:.98,0,3,s,0|Emre Belözoğlu:.92,1,0,k,0|N'Golo Kanté:.88,5,5,k,0|Eduardo Camavinga:.99,5,7,k,0|Paolo Maldini:1.03,0,3,h,0|Franz Beckenbauer:1,0,4,h,0|Franco Baresi:.95,0,0,h,0|Sergio Ramos:1,1,2,h,2|Roberto Carlos:.88,3,5,k,0|William Saliba:1.06,5,0,k,0|Achraf Hakimi:.98,3,0,k,1|Nuno Mendes:.97,4,6,k,0|Cafu:.95,3,0,k,0|Fabio Cannavaro:.94,1,0,k,0|Gabriel Magalhães:1.05,3,6,k,1|Carles Puyol:.96,1,4,h,0|Rúben Dias:1.03,1,0,k,1|Alessandro Bastoni:1.05,0,0,h,0|Joško Gvardiol:1.02,0,0,k,1|Virgil van Dijk:1.09,3,2,k,2|Federico Dimarco:.94,1,6,h,1|Marquinhos:.99,2,0,k,0|Willian Pacho:1.03,5,6,k,0|Micky van de Ven:1.07,1,0,h,0|Trent Alexander-Arnold:.98,3,6,k,1|Pau Cubarsí:1.01,0,0,h,0|Jules Koundé:.97,5,7,k,0|Bremer:1.03,4,0,k,0|Reece James:.98,3,6,k,0|Cristian Romero:1.01,1,6,k,1|Éder Militão:1.01,4,6,k,0|Dean Huijsen:1.08,0,3,s,0|Antonio Rüdiger:1.05,5,0,k,1|Davinson Sánchez:1.03,5,6,k,0|Milan Škriniar:1.04,0,6,h,1|Bülent Korkmaz:1,1,0,k,0|Abdülkerim Bardakcı:1.02,1,0,k,1|Lev Yaşin:1.04,0,0,h,0|Gianluigi Buffon:1.05,1,3,h,1|Iker Casillas:1,1,0,k,0|Gianluigi Donnarumma:1.09,0,0,h,1|Thibaut Courtois:1.1,0,0,h,1|Alisson Becker:1.05,0,0,h,2|Mike Maignan:1.05,5,0,k,2|Ederson:1.03,1,5,k,2|Emiliano Martínez:1.07,0,6,k,1|Manuel Neuer:1.05,0,0,s,0|Rüştü Reçber:1.03,1,3,k,0|Uğurcan Çakır:1.04,1,0,k,1|André Onana:1.03,5,6,k,0|Necip Uysal:.95,1,0,k,1|Sabri Sarıoğlu:.93,1,0,k,0`.split('|').forEach(q => { const i = q.lastIndexOf(':'); TIP[q.slice(0, i)] = q.slice(i + 1).split(','); });
  const KOYU = {}; 'Yahia Fofana 5,Wilfried Singo 5,Ismail Jakobs 3,El Chadaille Bitshiabu 5,Nathan Aké 3,Nélson Semedo 4,Jayden Oosterwolde 3,Emmanuel Agbadou 5,Wagner Pina 4,Jerome Opoku 5,Christopher Opéri 5,Mario Lemina 5,Lesley Ugochukwu 5,Mattéo Guendouzi 1,Wilfred Ndidi 5,Fabinho 3,Batista Mendy 5,Dorgeles Nene 5,Ernest Poku 4,Paul Onuachu 5,Meschak Elia 5,Ali Sowe 5,Jurriën Timber 4,Marc Guéhi 4,Leny Yoro 4,Carlos Baleba 5,Roméo Lavia 4,Kobbie Mainoo 4,Xavi Simons 3,Antoine Semenyo 5,João Pedro 3,Estêvão 3,Bryan Mbeumo 4,Danny Welbeck 4,Richarlison 2,Alejandro Balde 4,Johnny Cardoso 2,Gabriel Jesus 3,Jonathan David 5,Brahim Díaz 2,Manuel Akanji 4,Evan Ndicka 5,Manu Koné 4,Randal Kolo Muani 4,Donyell Malen 3,Jarell Quansah 4,Edmond Tapsoba 5,Ramy Bensebaini 2,Felix Nmecha 3,Jobe Bellingham 3,Ethan Nwaneri 4,Ibrahim Maza 2,Malik Tillman 3,Christian Kofane 5,Victor Boniface 5,Vanderson 3,Warren Zaïre-Emery 3,Denis Zakaria 4,Folarin Balogun 4,Amine Gouiri 2,Ansu Fati 4,Carlos Cuesta 5,Anass Salah-Eddine 2,Sofyan Amrabat 2,Edson Álvarez 2,Talisca 3,Anthony Musaba 4,Jesse Derry 3,Mbaye Diagne 5,Ali Dia 4,Dany Nounkeu 5,Eric Djemba-Djemba 5,Kleberson 2,Ryan Donk 3,Douglas 3,Anderson 3,Julien Faubert 4,Emile Heskey 4,Jesse Lingard 3,Heurelho Gomes 3,Levi Colwill 2,Ibrahima Konaté 5,Dayot Upamecano 5,Jonathan Tah 4,Alphonso Davies 5,Jeremie Frimpong 4,David Alaba 3,Ronald Araújo 2,Gleison Bremer 3,Kalidou Koulibaly 5,Eberechi Eze 4,Jamal Musiala 3,Paul Pogba 4,Weston McKennie 3,Jhon Durán 4,Nicolas Jackson 5,Ivan Toney 4,Jean-Philippe Mateta 5,Matheus Cunha 1,Savinho 2,Noni Madueke 4,Iliman Ndiaye 5,Endrick 3,Nico Williams 5,Antony 2,Ademola Lookman 5,Moise Kean 5,Karim Adeyemi 4,Karim Benzema 2,Sadio Mané 5,Elliot Anderson 0,Morgan Gibbs-White 2,Milos Kerkez 0'.split(',').forEach(x => { const i = x.lastIndexOf(' '); KOYU[x.slice(0, i)] = +x.slice(i + 1); });
  /* listede olmayanın teni ülkesine göre */
  const ULKE_TEN = u => /Fildişi|Senegal|Nijerya|Gana|Kamerun|Mali|Gabon|Gambiya|Kongo|Burkina|Yeşil Burun/.test(u) ? 5 : /Brezilya|Fas|Cezayir|Kolombiya|Meksika|Mısır/.test(u) ? 2 : /Türkiye|İtalya|İspanya|Portekiz|Arjantin|Uruguay|Yunanistan|Japonya|Kore|Romanya|Arnavut|Özbek|Şili/.test(u) ? 1 : 0;
  window.gorunum = p => { const g = tipi(p); return { ten: TEN[g.ten], sac: g.sac, sr: g.sr, sakal: g.sakal }; };
  function tipi(p, i) {
    const t = TIP[p[0]]; if (t) return { boy: +t[0], ten: +t[1], sac: +t[2], sr: SACR[t[3]], sakal: +t[4] }; const h = [...p[0]].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7), ten = p[0] in KOYU ? KOYU[p[0]] : ULKE_TEN(p[5] || ''), m = p[3];
    return { boy: (m === 'KL' ? 1.04 : m === 'DF' ? 1.01 + (h % 4) * .012 : m === 'OO' ? .95 + (h % 4) * .01 : .96 + (h % 6) * .015), ten, sac: ten > 2 ? [6, 6, 6, 4, 3, 0][h % 6] : [0, 0, 1, 1, 6, 0, 2][h % 7], sr: ten > 1 ? SACR.k : [SACR.k, SACR.h, SACR.h, SACR.c, SACR.s][(h >> 3) % (ten ? 3 : 5)], sakal: (h >> 5) % 3 === 0 ? 1 : 0 };
  }
  function yuz(tip, ten, profil, sakal, sac) {
    const s = SEVINC[tip] || {}, k = s.on === 'maske' ? 'm' : 'n', an = [k, ten, profil, sakal, sakal ? sac : ''].join(':'); if (yuzler[an]) return yuzler[an]; const T_ = TEN[ten];
    return yuzler[an] = tuval(512, 256, (x, w, h) => {
      x.fillStyle = T_; x.fillRect(0, 0, w, h); const c = 128, y = 128;
      const degrade=x.createLinearGradient(0,43,0,206);
      for(const [p,r] of [[0,'#34170890'],[.34,'#5628100a'],[.56,'#ff988011'],[.82,'#8d43211c'],[1,'#25140f75']])degrade.addColorStop(p,r);
      x.fillStyle=degrade;x.fillRect(0,0,w,h);
      x.lineCap = 'round';
      function oval(x0, y0, a, b, renk) {
        x.fillStyle = renk;
        x.beginPath(); x.ellipse(x0, y0, a, b, 0, 0, Math.PI * 2); x.fill();
      }
      function yay(x0, y0, x1, y1, x2, y2, renk, kal) {
        x.strokeStyle = renk; x.lineWidth = kal;
        x.beginPath(); x.moveTo(x0,y0); x.quadraticCurveTo(x1,y1,x2,y2); x.stroke();
      }
      const acik=profil===1&&ten<2, aralik=[32,31,33,30][profil];
      let seed=47+profil*19;
      const rast=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
      function ton(u,v,w,h,r){
        x.save();x.translate(c+u,y+v);x.scale(w,h);
        const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,r);g.addColorStop(1,r.slice(0,7)+'00');
        x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore();
      }
      ton(0,-37,52,32,'#f6c49339');ton(0,29,16,6,'#59260f70');ton(0,50,24,6,'#5323184f');
      ton(0,12,5,19,'#ffe5c654');
      for(const d of [-1,1]){
        ton(d*34,-4,30,20,'#481f0c85');ton(d*54,17,29,21,'#c0553635');
        ton(d*45,13,24,8,'#ffdfa62b');ton(d*83,23,25,52,'#4b1a0d52');
        ton(d*11,17,8,14,'#451c0d48');ton(d*55,37,24,18,'#571e102e');
        yay(c+d*13,y+26,c+d*22,y+30,c+d*28,y+46,'#5624182e',1.3);
        yay(c+d*12,y+28,c+d*20,y+35,c+d*24,y+45,'#ffe3c239',1.4);
        oval(c+d*7,y+25,3.8,1.62,'#39140fa6');
        yay(c+d*9,y+27,c+d*16,y+26,c+d*12,y+21,'#44190f69',1.1);
        yay(c+d*3,y+29,c+d*3,y+34,c+d*6,y+36,'#fff0ce45',1.4);
      }
      for(let i=0;i<3100;i++){
        x.fillStyle=i%2?'#73150611':'#fff8de1c';
        x.fillRect(c+rast()*176-88,70+rast()*124,.5+rast(),.6+rast());
      }
      if(k==='m'){
        x.fillStyle='#151b24';x.beginPath();x.moveTo(c-115,y-15);x.lineTo(c+115,y-15);
        x.lineTo(c+57,y+15);x.lineTo(c+18,y+17);x.lineTo(c,y+27);
        x.lineTo(c-18,y+17);x.lineTo(c-57,y+15);x.closePath();x.fill();
        for(const d of [-1,1]){ton(32*d,0,22,14,'#c18765b8');ton(39*d,-12,34,3,'#a4b8cd7a')}
      }
      for(const d of [-1,1]){
        x.save();x.translate(c+d*aralik,y+(d<0?.38:0));x.scale(d,1);
        const b=[4.6,4.1,4.5,4.9][profil];
        // Göz akını ve irisi iki kapağın ortak sınırında kırp.
        x.beginPath();x.moveTo(-13,1);x.quadraticCurveTo(-4,-b*1.95,13,-1);
        x.quadraticCurveTo(4,b*1.62,-13,1);x.closePath();x.save();x.clip();
        x.fillStyle='#ede1ce';x.fillRect(-15,-9,30,18);
        oval(-.8,-.5,5.7,5.9,'#29231f');
        oval(-.8,-.5,4.9,5,acik?'#648295':ten>2?'#442c24':'#805539');
        oval(-.8,-.7,3.2,3.6,'#140f0e');
        oval(-.8-2*d,-2,1.35,1.35,'#fff');
        x.restore();
        yay(-13,1,-4,-b*1.95,13,-1,'#2a1410',1.85);
        yay(-10,3,6,6,13,0,'#4c20175c',1.05);
        yay(-13,-2,-3,-b*2.45,15,-3,'#34130c69',1.1);
        yay(-12,6,4,11,15,3,'#77382052',1.15);
        if(k!=='m'){
          const rr=acik?'#765234':ten>2?'#241811':'#3d241b',e=profil===2?-1:1;
          x.beginPath();x.moveTo(-20,-10);x.quadraticCurveTo(-3,-15+e,8,-15+e);
          x.quadraticCurveTo(17,-15,23,-9);x.quadraticCurveTo(12,-14,-2,-10);
          x.lineTo(-19,-7);x.closePath();x.fillStyle=rr;x.fill();
          for(let i=0;i<34;i++){const u=rast()*35-19;const v=-9.3-Math.cos((u-3)/13)*3.5;
            yay(u,v+3,u+1,v,u+4,v-1,rr+'9c',.75);}
        }
        x.restore();
      }
      if(sakal){
        // 3 günlük sakal ile dolu sakalı ayrı yoğunluklarda işle.
        for(let j=0;j<2;j++){
          const gir=j===0?-4:1;
          x.save();x.translate(c,0);x.translate(0,gir);
          x.beginPath();x.moveTo(-114,102);
          x.bezierCurveTo(-89,156,-61,148,-32,167);
          x.quadraticCurveTo(-25,184,0,180);x.quadraticCurveTo(25,184,32,167);
          x.bezierCurveTo(61,148,89,156,114,102);
          x.lineTo(130,220);x.lineTo(0,256);x.lineTo(-130,220);x.closePath();
          x.globalAlpha=(sakal>1?.78:.27)*(j?1:.35);x.fillStyle=sac;x.fill();x.clip();
          for(let i=0;i<2300;i++){
            const u=rast()*208-104,v=136+rast()*91;
            x.globalAlpha=.09+rast()*.28;x.strokeStyle=i%4?'#1a0f0b':'#f0ce9f';
            x.lineWidth=.5+rast()*.8;x.beginPath();x.moveTo(u,v);x.lineTo(u-u*.026,v+1+rast()*4);x.stroke();
          }x.restore();
        }
        for(const d of [-1,1])for(let i=0;i<94;i++){
          const u=rast()*26,v=158+u*u*.014+rast()*5;
          yay(c+d*u,v,c+d*(u+3),v+1,c+d*(u+4),v+4,sac+(sakal>1?'bf':'69'),1.35);
        }
      }
      const l=[22,21,24,20][profil], v=y+41;
      x.beginPath();x.moveTo(c-l,v);x.bezierCurveTo(c-6,v-8,c-6,v-4,c,v-4);
      x.bezierCurveTo(c+6,v-4,c+6,v-8,c+l,v-1);
      x.quadraticCurveTo(c,v+12,c-l,v);x.fillStyle=ten>3?'#884336a6':'#a0453799';x.fill();
      yay(c-l,v,c,v+1.8,c+l,v-1,'#4c211bcf',1.9);
      yay(c-10,v+3,c,v+5,c+10,v+3,'#fff1d84c',1.45);
    });
  }
  function forma3(r, no, kaleci, fm, ad) {
    const ink = fm && fm[2] ? fm[2] : parlak(r) > .55 ? '#10242a' : '#ffffff', ser = new T.Color(r).offsetHSL(0, 0, parlak(r) > .7 ? -.16 : -.1).getStyle();
    return tuval(512, 256, (x, w, h) => {
      x.fillStyle = r; x.fillRect(0, 0, w, h); if (fm && !kaleci) {
        const c2 = fm[1], d = fm[3]; x.fillStyle = c2; if (d === 'yari') { x.fillRect(256, 0, 256, h); } else if (d === 'cizgi') { for (let i = 0; i < 8; i++) x.fillRect(i * 64 + 16, 0, 30, h); } else if (d === 'bant') { x.fillRect(0, 0, w, 26); [128, 384].forEach(c => x.fillRect(c - 8, 0, 16, h)); } else if (d === 'kol') { [0, 256, 512].forEach(c => x.fillRect(c - 34, 0, 68, h * .55)); } else { x.fillRect(0, 0, w, 12); }
      } else if (kaleci) {
        x.fillStyle=ser;
        for(let i=0;i<10;i++){x.beginPath();x.moveTo(0,i*30);x.lineTo(128,i*30-22);x.lineTo(256,i*30);x.lineTo(384,i*30-22);x.lineTo(w,i*30);x.lineWidth=10;x.strokeStyle=ser;x.stroke()}
      } else {x.fillStyle=ser;for(const c of [128,384]) x.fillRect(c-23,0,46,h);}
      const aksan=fm&&!kaleci&&fm[1]!==r?fm[1]:ink;
      for(const c of [128,384]){
        x.fillStyle=aksan;x.fillRect(c-13,0,26,26);x.fillRect(c-8,0,16,32);
        x.fillStyle=ink;x.fillRect(c-1.5,18,3,h-32);
        for(const yon of [-1,1]){
          x.strokeStyle=ink;x.globalAlpha=.6;x.lineWidth=2.1;
          x.beginPath();x.moveTo(c+yon*64,6);x.quadraticCurveTo(c+yon*17,40,c+yon*21,115);
          x.lineTo(c+yon*14,h-26);x.stroke();x.globalAlpha=1;
        }
      }
      x.fillStyle=aksan;x.fillRect(0,232,w,6);x.fillRect(0,243,w,2);
      kumas(x,w,h,no||3);
      // Ton sür ton dokuma, göğüste dikiş ve yakada çift biyeli V.
      x.fillStyle='rgba(10,15,30,.092)';
      for(let v=0;v<h;v+=5)for(let u=(v%10?0:3);u<w;u+=6)x.fillRect(u,v,2,2);
      for(const c of [0,512]){
        for(const [renk,kal] of [[ink,10],[aksan,6]]){
          x.strokeStyle=renk;x.lineWidth=kal;x.beginPath();x.moveTo(c-48,6);x.lineTo(c,46);x.lineTo(c+48,6);x.stroke();
        }
      }
      if(no==null)return;
      x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
      const bas=(t,u,v,h,max,b)=>{
        x.font='900 '+h+'px "Arial Narrow",Arial,sans-serif';x.lineWidth=b;
        x.strokeStyle=parlak(ink)>.5?'#0b1528':'#f4f5ff';x.strokeText(t,u,v,max);
        x.fillStyle=ink;x.fillText(t,u,v,max);
      };
      const isim=(ad||'').split(' ').pop().toLocaleUpperCase('tr-TR');
      bas(isim,256,59,25,151,3.2);bas(no,256,139,117,135,6);
      for(const c of [0,512])bas(no,c,77,38,60,3);
      x.fillStyle=ink;
      for(let i=0;i<3;i++)x.fillRect(44+i*5,68-i*3,3,10+i*3);
      x.fillRect(448,74,22,3);x.fillRect(452,81,14,2);
    });
  }
  /* kumaş: kat izi, koltuk altı ve bel gölgesi; düz boyalı plastik görüntüyü kırar */
  function kumas(x, w, h, no) {
    x.save(); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(.3, 'rgba(0,0,0,0)'); g.addColorStop(.72, 'rgba(0,0,0,.05)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    [[128, 1], [384, -1]].forEach(([c, s]) => { const q = x.createRadialGradient(c, 78, 4, c, 78, 70); q.addColorStop(0, 'rgba(0,0,0,.3)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(c - 70, 0, 140, 180); });
    let r = no * 7919 + 13; const R_ = () => (r = r * 16807 % 2147483647) / 2147483647; x.lineCap = 'round'; if (x.filter != null) x.filter = 'blur(3px)'; for (let i = 0; i < 26; i++) { const X = R_() * w, Y = h * (.42 + R_() * .56), L = 26 + R_() * 60, e = (R_() - .5) * 46; [['rgba(0,0,0,.2)', 0], ['rgba(255,255,255,.14)', 5]].forEach(([c, d_]) => { x.strokeStyle = c; x.lineWidth = 3 + R_() * 4; x.beginPath(); x.moveTo(X - L / 2, Y + d_ - e / 2); x.quadraticCurveTo(X, Y + d_ + 9, X + L / 2, Y + d_ + e / 2); x.stroke(); }); } x.restore();
  }
  const serit = (r, c2, L) => tuval(16, 64, (x, w, h) => { x.fillStyle = r; x.fillRect(0, 0, w, h); x.fillStyle = c2; L.forEach(q => x.fillRect(0, h * (1 - q[1]), w, h * (q[1] - q[0]))); });
  function krampon(renk){
    const c=parlak(renk)>.56?'#142539':'#ecfbff';
    return tuval(128,64,x=>{
      x.fillStyle=renk;x.fillRect(0,0,128,64);x.fillStyle='#142131';x.fillRect(0,53,128,11);
      x.fillStyle=c;x.fillRect(0,50,128,3);
      for(let i=0;i<4;i++){
        x.fillRect(43+i*9,8,3,15+i*2);
        x.beginPath();x.moveTo(9+i*8,46);x.lineTo(21+i*8,29);x.lineTo(26+i*8,29);x.lineTo(14+i*8,46);x.fill();
      }
    });
  }
  function figurYap(o, renk, kaleci, hakem, fm) {
    geo(); const kok = new T.Group(), gv = new T.Group(), g = new T.Group(), ust = new T.Group(); kok.add(gv); gv.position.y = HIP * OL; gv.add(g); g.scale.setScalar(OL); g.add(ust); const ad = o.p[0];
    const imza = {
      'Lionel Messi': [1.02, .96, .99, 1.08, 2], 'Erling Haaland': [1.05, 1.07, 1.1, .94, 1],
      'Harry Kane': [.97, 1.08, 1.06, .96, 1], 'Cristiano Ronaldo': [.96, 1.05, 1.08, 1, 3],
      'Victor Osimhen': [.95, 1.04, 1.04, 1.04, 0], 'Mauro Icardi': [1.04, 1, 1.06, .97, 3],
      'Kylian Mbappé': [1.04, .98, 1.05, 1.09, 0], 'Mohamed Salah': [.99, 1, 1, 1.07, 2]
    }[ad];
    const tohum = Array.from(ad).reduce((v, c) => (v * 31 + c.charCodeAt(0)) >>> 0, 17);
    const [en, uzunluk, omuz, ritim, profil] = imza || [
      .94 + (tohum % 9) * .014, .97 + (tohum % 7) * .012,
      (o.p[3] === 'DF' || kaleci ? 1.03 : .97) + (tohum % 6) * .012,
      (1 + (tohum % 9 - 4) * .012) / Math.sqrt(+(TIP[ad]?.[0] || 1)), tohum % 4
    ];
    const tip = hakem ? 'kollar' : sevincTip(o.p), gr = hakem ? { boy: 1, ten: 1, sac: 0, sr: SACR.k, sakal: 0 } : tipi(o.p), TN = TEN[gr.ten], r = kaleci ? (parlak(renk) > .5 ? '#3b2f66' : '#c8f04a') : renk, ac = parlak(r) > .55, m = { ten: mat(TN), forma: mat('#fff', { map: forma3(r, hakem ? null : o.no, kaleci, fm, ad) }), yen: mat('#fff', { map: serit(fm && !kaleci && fm[3] === 'kol' ? fm[1] : r, fm && !kaleci ? fm[3] === 'kol' ? r : fm[1] : hakem ? '#3a4348' : '#ffffff', [[.17, .29]]) }), sort: mat(hakem ? '#16191c' : fm && !kaleci && fm[4] ? fm[4] : ac ? '#10242a' : '#ffffff'), cor: mat('#fff', { map: serit(hakem ? '#16191c' : r, hakem ? '#8a949a' : fm && !kaleci ? fm[1] : '#ffffff', [[.76, .85], [.63, .69]]) }), ayak: mat('#fff',{map:krampon(hakem?'#101214':['#182437','#fe4d31','#e9f23c','#eff6ff','#48dfda'][tohum%5])}), sac: mat(gr.sr), yuz: mat('#fff', { map: yuz(tip, gr.ten, profil, gr.sakal, gr.sr) }), el: mat(kaleci ? '#f4f6f8' : TN) }; kok.scale.setScalar(gr.boy);
    const ek = (p, ge, ma, x, y, z) => { const q = new T.Mesh(ge, ma); q.position.set(x || 0, y || 0, z || 0); q.castShadow = true; p.add(q); return q; };
    m.yuz=new T.MeshPhongMaterial({map:m.yuz.map,shininess:15,specular:0x0d0907});
    m.forma=new T.MeshPhongMaterial({map:m.forma.map,shininess:19,specular:0x0d1014});
    m.ten.color.multiplyScalar(.91);
    ek(g, G.kalca, m.sort); ek(ust, G.govde, m.forma).scale.x = omuz;
    const yaka = ek(ust, G.yaka, m.yen, 0, 61, 0);
    yaka.rotation.x = Math.PI / 2; yaka.scale.set(1.14, .84, 1); ek(ust, G.boyun, m.ten, 0, 63).scale.set(1.09, 1.12, 1.04); const kafa = new T.Group(); kafa.position.set(0, BAS + 4.3, 1.85); ust.add(kafa); ek(kafa,G['portre'+profil],m.yuz);
    for(const d of [-1,1]){
      const kul=ek(kafa,G.kulak,m.ten,d*14.6,-2.36,.85);
      kul.scale.set(.81,1.09,.81);kul.rotation.z=-d*.14;
    }
    kafa.scale.set(.751*en,.855*uzunluk,.808);
    const sk=gr.sac;
    if(sk!==5){
      m.kesim=new T.MeshPhongMaterial({color:lin(gr.sr),vertexColors:true,shininess:19,specular:0x090806});
      ek(kafa,G['kesim'+sk],m.kesim);
      if(sk===6){
        m.fade=mat('#342620');
        const ense=ek(kafa,G.kesim0,m.fade,0,-1.05,-.25);
        ense.scale.set(.998,.96,1.058);
      }
      if(sk===0||sk===1||sk===6){
        const yuk=sk===1?1.2:sk===6?.72:.88;
        for(let i=0;i<3;i++){
          const tutam=ek(kafa,G.detay,m.sac,(i-1)*5,15.7-Math.abs(i-1)+i*.24,5-i);
          tutam.scale.set(6.8,(5.4-i*.46)*yuk,9.6);
          tutam.rotation.set(-.23,-.27,(profil%2?-1:1)*.26);
        }
      }
    }
    if(sk===2||sk===1||sk===0||sk===3){
      const ense=ek(kafa,G.detay,m.sac,0,2.25,-9);
      ense.scale.set(14.4,13,9.64);ense.rotation.x=.19;
    }
    if (sk === 4) {
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5;
        const bukle = ek(kafa, G.detay, m.sac, Math.cos(a) * 14, 10 + (i % 3), Math.sin(a) * 14 - 2);
        bukle.scale.set(5.4, 5.2 + i % 2, 5.2);
      }
    } if (sk === 2) ek(kafa, G.topuz, m.sac, 0, 8, -19); if (sk === 3) ek(kafa, G.uzun, m.sac, 0, -7, -8.5); if (sk === 7) for (let i = 0; i < 9; i++) { const a = Math.PI * (.08 + i * .105), q = ek(kafa, G.orgu, m.sac, Math.cos(a) * 16, 1, -Math.sin(a) * 15 - 1); q.rotation.set(-Math.sin(a) * .25, 0, Math.cos(a) * .28); }
    const uzuv = (p, x, y, b1, A, B) => { const a = new T.Group(), b = new T.Group(); a.position.set(x, y, 0); b.position.set(0, -b1, 0); a.add(b); p.add(a); A.forEach(q => ek(a, q[0], q[1])); B.forEach(q => ek(b, q[0], q[1])); return [a, b]; };
    const K = [[G.kol, m.ten], [G.yen, m.yen]], Ka = [[G.onk, kaleci ? m.yen : m.ten], [kaleci ? G.eldL : G.elL, m.el], [G.dirsek, kaleci ? m.yen : m.ten]], Kr = [Ka[0], [kaleci ? G.eldR : G.elR, m.el], Ka[2]], B = [[G.bac, m.ten], [G.sort, m.sort]], Ba = [[G.cor, m.cor], [G.diz, m.ten]], ay = (E_) => { const q = new T.Group(); q.position.y = -L2; ek(q, G.ayak, m.ayak); E_[1].add(q); E_.push(q); return E_; };
    const E = { l: uzuv(ust, -20 * omuz, OMZ, K1, K, Ka), r: uzuv(ust, 20 * omuz, OMZ, K1, K, Kr), al: ay(uzuv(g, -9, -4, L1, B, Ba)), ar: ay(uzuv(g, 9, -4, L1, B, Ba)) };
    const bez = new T.Mesh(G.bez, mat('#fff', { side: 2, map: tuval(128, 128, (x, w, h) => { const c2 = fm && !kaleci && fm[1] || (parlak(r) > .55 ? '#10242a' : '#ffffff'), d = fm && !kaleci ? fm[3] : ''; x.fillStyle = r; x.fillRect(0, 0, w, h); x.fillStyle = c2; if (d === 'cizgi') for (let i = 0; i < 4; i++) x.fillRect(34 + i * 18, 0, 8, h); else if (d === 'yari') x.fillRect(64, 0, 64, h); else if (d === 'bant') x.fillRect(52, 0, 24, h); x.fillRect(0, 36, 22, 9); x.fillRect(106, 36, 22, 9); x.strokeStyle = c2; x.lineWidth = 9; x.beginPath(); x.moveTo(45, 0); x.quadraticCurveTo(64, 36, 83, 0); x.stroke(); x.fillStyle = fm && !kaleci && fm[2] || c2; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.fillText(o.no, 64, 84); }) })); bez.position.set(0, -K2 - 14, 0); bez.visible = false; E.r[1].add(bez);
    const s = hakem ? {} : SEVINC[tip] || {}, aks = new T.Group(); aks.visible = false; if (s.on === 'tac') { kafa.add(aks); const t = new T.Mesh(new T.CylinderGeometry(15, 13, 11, 8, 1, true), mat('#ffd43f', { side: 2, emissive: '#5c4400' })); t.position.y = 21; aks.add(t); for (let i = 0; i < 6; i++) { const c = new T.Mesh(new T.ConeGeometry(4, 9, 5), t.material); c.position.set(Math.sin(i * 1.047) * 14, 30, Math.cos(i * 1.047) * 14); aks.add(c); } } else g.add(aks);
    if (s.on === 'tahta') { const t = new T.Mesh(new T.SphereGeometry(1, 18, 10), mat('#fdf6e0')); t.scale.set(84, 4, 20); t.position.y = -HIP - 1; aks.add(t); }
    let kart = null; if (hakem) { kart = new T.Mesh(new T.BoxGeometry(13, 18, 1), new T.MeshBasicMaterial({ color: '#ffd400' })); kart.position.set(0, -K2 - 14, 0); kart.visible = false; E.r[1].add(kart); }
    // Yüksek kalite gölgeleri kapansa da çimle temas noktası kalır.
    m.golge=new T.MeshBasicMaterial({map:tuval(64,64,x=>{
      const g=x.createRadialGradient(32,32,0,32,32,32);
      g.addColorStop(0,'#020c10ed');g.addColorStop(.44,'#02120f85');g.addColorStop(1,'#02120f00');
      x.fillStyle=g;x.fillRect(0,0,64,64);
    }),transparent:true,opacity:.45,depthWrite:false});
    const golge=new T.Mesh(G.golge,m.golge);
    golge.position.y=.018;kok.add(golge);
    return { kit: hakem ? null : {gr,r,fm,seed:tohum,width:omuz}, stil: { adim: ritim, kol: .9 + (tohum % 8) * .029, egik: .87 + (tohum % 7) * .044 }, boy: gr.boy, bez, kok, gv, g, ust, kafa, E, m, aks, golge, kart, tip, o, kaleci, pos: V3(0, 0, 0), hiz: V3(0, 0, 0), yon: 0, ilkH: 1, dy: 0, adim: Math.random() * 6, an: [], poz: null, zip: 0, egim: 0, one: 0, gizli: 0 };
  }

  /* ----- pozlar ----- */
  const Q = new T.Quaternion(), Q2 = new T.Quaternion(), EU = new T.Euler(), ASAGI = V3(0, -1, 0), d1 = V3(0, 0, 0), d2 = V3(0, 0, 0), kutup = V3(0, 0, 0), h_ = V3(0, 0, 0);
  const don = (g, x, z, k, y) => { EU.set(x, y || 0, z || 0); Q.setFromEuler(EU); g.quaternion.slerp(Q, Math.min(1,k)); };
  const eY = V3(0, 0, 0), eZ = V3(0, 0, 0), eX_ = V3(0, 0, 0), dI = V3(0, 0, 0), dP = V3(0, 0, 0), XE = V3(1, 0, 0), MB = new T.Matrix4();
  /* dirsek doğal yerinden (yana, geriye, hafif aşağı) en çok 75 derece ayrılır */
  function dirsekYonu(yan) {
    dI.set(yan * .6, -.3, -1).addScaledVector(h_, -(yan * .6 * h_.x - .3 * h_.y - h_.z)); if (dI.lengthSq() < .06) return; dI.normalize();
    const c = kutup.dot(dI), sinir = .26; if (c >= sinir) return; dP.copy(kutup).addScaledVector(dI, -c); if (dP.lengthSq() < 1e-5) dP.crossVectors(h_, dI).multiplyScalar(yan); dP.normalize(); kutup.copy(dI).multiplyScalar(sinir).addScaledVector(dP, Math.sqrt(1 - sinir * sinir));
  }
  function ulas(E, a, b, hx, hy, hz, px, py, pz, k) {   // iki kemikli uzuv: kökten hedefe, dirsek/diz p yönüne
    k=Math.min(k,1); const kol = a === K1; h_.set(hx, hy, hz); const D = kis(h_.length(), kol ? 17 : Math.abs(a - b) + 4, a + b - .2);   /* dirsek 150 dereceden fazla katlanmaz */ h_.normalize(); kutup.set(px, py, pz); kutup.addScaledVector(h_, -kutup.dot(h_)); if (kutup.lengthSq() < 1e-4) kutup.set(0, 0, 1); kutup.normalize(); if (kol) dirsekYonu(E[0].position.x < 0 ? -1 : 1);
    const c = (a * a + D * D - b * b) / (2 * a * D), s = Math.sqrt(Math.max(0, 1 - c * c)); d1.copy(h_).multiplyScalar(a * c).addScaledVector(kutup, a * s); d2.copy(h_).multiplyScalar(D).sub(d1); d1.normalize(); d2.normalize();
    if (kol) {   // omuz çerçevesi dirsek düzleminden kurulur, dirsek tek eksende ve yalnız öne bükülür (burulma ve ters dirsek olmaz)
      eY.copy(d1).negate(); eZ.copy(kutup).negate().addScaledVector(d1, kutup.dot(d1)).normalize(); eX_.crossVectors(eY, eZ); MB.makeBasis(eX_, eY, eZ); Q.setFromRotationMatrix(MB); E[0].quaternion.slerp(Q, k); Q.setFromAxisAngle(XE, -Math.acos(kis(d1.dot(d2), -1, 1))); E[1].quaternion.slerp(Q, k); return; }
    Q.setFromUnitVectors(ASAGI, d1); E[0].quaternion.slerp(Q, k); Q2.copy(Q).invert(); d2.applyQuaternion(Q2); Q.setFromUnitVectors(ASAGI, d2); E[1].quaternion.slerp(Q, k);
  }
  const kolU = (f, a, x, y, z, k, px, py, pz) => ulas(f.E[a], K1, K2 + 2, x, y, z, px == null ? (a === 'l' ? -1 : 1) : px, py == null ? -.4 : py, pz == null ? -.5 : pz, k);
  const bacU = (f, a, x, y, z, k, px, pz) => ulas(f.E[a], L1, L2, x, y, z, px || 0, 0, pz == null ? 1 : pz, k);
  const govde = (f, y, rx, rz, ry, k) => { f.gv.position.y += (y - f.gv.position.y) * k; f.gv.rotation.x += (rx - f.gv.rotation.x) * k; f.gv.rotation.z += (rz - f.gv.rotation.z) * k; f.gv.rotation.y += ((ry || 0) - f.gv.rotation.y) * k; };
  const H0 = HIP * OL;
  /* doğal zıplama: [havadaki yükseklik 0..1, çömelme] ; herkesin ritmi ve gücü farklı */
  function ziplama(t, no) {
    const T = .92 + (no * 7 % 5) * .09, x = t / T + no * .37, u = x - Math.floor(x), g = .7 + .3 * Math.abs(Math.sin(Math.floor(x) * 2.3 + no));
    if (u < .2) return [0, -.17 * g * Math.sin(u / .2 * Math.PI / 2)];
    if (u < .66) { const a = (u - .2) / .46; return [4 * a * (1 - a) * g, -.17 * g * Math.max(0, 1 - a * 5)]; }
    if (u < .86) return [0, -.13 * g * Math.sin((u - .66) / .2 * Math.PI)];
    return [0, 0];
  }
  function sevincPoz(f, t, k) {
    const s = SEVINC[f.tip] || SEVINC.kollar, per = s.g === 'titre' ? .1 : .56; let w = (1 - Math.cos(t / per * Math.PI)) / 2; if (s.g === 'siu') { const u = t % 1.7 / 1.7; w = u < .36 ? 0 : u < .52 ? (u - .36) / .16 : u < .96 ? 1 : (1 - u) / .04; }
    const ara = h => h.length > 2 ? [kar_(h[0], h[2], w), kar_(h[1], h[3], w)] : [h[0], h[1] + w * 2]; don(f.ust, 0, 0, k); f.kafa.rotation.set(s.goz === 'yukari' ? -.26 : -.04, .09 * Math.sin(t * 3), 0);
    [['l', 75, 1, -20], ['r', 125, -1, 20]].forEach(([a, sx, yon, X0]) => {
      const [tx, ty] = ara(s[a]), q = ik(sx, 92, tx, ty, yon * (s.kol || 1)), A_ = q[0] * Math.PI / 180, ex = sx - Math.sin(A_) * 31, ey = 92 + Math.cos(A_) * 31, bas = Math.hypot(tx - 100, ty - 48) < 50 && ty < 78, ic = Math.abs(tx - 100) < 34; let hx, hy;
      if (bas) { hx = (tx - 100) * .68 - X0; hy = BAS + 6 - (ty - 48) * .68 - OMZ; } else { hx = (tx - sx) * .94 + (ic ? (100 - sx) * .2 : 0); hy = -(ty - 92) * .94; } const tz = ic ? (ty > 74 ? 19 : ty > 36 ? 20 : 4) : 4;
      if (!bas && (tx - 100) * (sx - 100) < 0) return kolU(f, a, yon * 25, hy, a === 'l' ? 24 : 20, k, -yon, -.5, .1);   // kavuşturulan kol: dirsek yanda kalır, el karşı tarafa göğsün önünden geçer
      kolU(f, a, hx, hy, tz, k, ex - (sx + tx) / 2, -(ey - (92 + ty) / 2), ic ? -4 : -8);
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
    const yan = a === 'al' ? -1 : 1, E = f.E[a]; w1.set(x-f.gv.position.x, y + 4.7 * OL - f.gv.position.y, z).applyQuaternion(qg).divideScalar(OL); w1.x -= yan * 9; w1.y += 4; ulas(E, L1, L2, w1.x, w1.y, w1.z,yan*.12+Math.sin(f.ayakYon||0)*.4,.1,1,k);
    qs.copy(f.gv.quaternion).multiply(E[0].quaternion).multiply(E[1].quaternion).invert(); EY.set(egim,(f.yawE||0)+(f.ayakYon||0)+yan*.12+(yan*f.pasAyak>0?f.pasAyak:0),0); q3.setFromEuler(EY); qs.multiply(q3); E[2].quaternion.slerp(qs, k);
  }
  const elH = (f, a, w, k) => { w2.copy(w); f.ust.worldToLocal(w2); kolU(f, a, w2.x - (a === 'l' ? -20 : 20), w2.y - OMZ, w2.z, k); };
  /* Adım kilidi: basan ayak dünyada sabit durur, savrulan ayak bir sonraki basacağı yere gider. Dönüşte, yan ve geri koşuda ayak kaymaz. */
  function ayaklar(f, dt, v, fr, ds, faz, kos, dep, ac) {
    const y0 = f.kok.rotation.y + (f.yawE || 0), sx = Math.cos(y0), sz = -Math.sin(y0), ev = i => { const q = ((i ? 1 : -1)*ac+(f.gv.position.x||0)*.35)*f.boy; return [f.pos.x + sx * q, f.pos.z + sz * q]; }; if (!f.ay) f.ay = [0, 1].map(i => { const h = ev(i); return { x: h[0], z: h[1], b: 1, s: 0, p0: 0, lx: h[0], lz: h[1], y: 0, e: 0 }; });
    f.ay.forEach((A, i) => {
      const [hx, hz] = ev(i), d = Math.hypot(A.x - hx, A.z - hz);
      if (d > 2.2) { A.x = hx; A.z = hz; A.b = 1; A.s = 0; }
      if (fr) {
        const q = kesir(faz + i * .5); A.s = 0;
        const temas=ds/fr, yon=kis((f.hiz.x*Math.sin(y0)+f.hiz.z*Math.cos(y0))/Math.max(v,.1),0,1);
        if(q<ds){
          // Düşük kare hızında da tabanı, temasın başladığı dünya noktasına yerleştir.
          const p=q/ds;
          if(!A.b||A.q>q){
            const kalan=temas*(.45-.052*dep-p);
            A.x=hx+f.hiz.x*kalan;A.z=hz+f.hiz.z*kalan;
          }
          A.b=1;
          const itis=yum((p-.58)/.42), burun=.72*itis*kos*yon;
          A.e=burun-.135*kos*(1-yum(p/.22));
          A.y=Math.sin(burun)*.177+.009*kos*(1-yum(p/.2));
          const max=.64*f.boy;
          if(d>max&&p>.24){
            const u=Math.hypot(A.x-hx,A.z-hz)||1;
            if(u>max){A.x=hx+(A.x-hx)*max/u;A.z=hz+(A.z-hz)*max/u}
          }
        }else{
          const p=(q-ds)/(1-ds);
          if(A.b){A.b=0;A.lx=A.x;A.lz=A.z;A.p0=p;A.y0=A.y;A.e0=A.e}
          const t=kis((p-A.p0)/(1.0001-A.p0),0,1);
          const w=yum(t), kal=(1-p)*(1-ds)/fr+temas*(.45-.052*dep);
          const diz=kos*yon*(1-.32*(f.bitkin||0));
          // Topuk önce kalçaya, diz öne. İnişten önce ayak tekrar geriye tarar.
          const geri=diz*(-.12*can(p-.21,.2)+.105*can(p-.79,.205));
          A.x=kar_(A.lx,hx+f.hiz.x*kal,w)+Math.sin(y0)*geri;
          A.z=kar_(A.lz,hz+f.hiz.z*kal,w)+Math.cos(y0)*geri;
          A.y=(.055+.139*kos+.32*diz)*Math.sin(Math.PI*t**.71)+(A.y0||0)*(1-w)+.08*diz*can(t-.28,.245);
          A.e=kar_(A.e0||0,.39+.94*diz,yum(t/.29))*(1-yum((t-.36)/.53))-.135*kos*yum((t-.7)/.21);
        }
        A.q=q;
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
    else if (a.tur === 'sombrero') { const s = tepe(w, .2, .42, .56, .72); yat = -.2 * s; on = -.14 * s + .18 * arasi(w, .7, .95); cok = .12 * tepe(w, .05, .25, .4, .55); harman(Y, I, [bx, .08 + .5 * arasi(w, .4, .6), bz - .06, .9], tepe(w, .2, .45, .6, .78)); }
    else if (a.tur === 'tabanla') { const s = tepe(w, .08, .3, .55, .7), g = arasi(w, .62, .9); yaw = c * .8 * g * (1 - arasi(w, .94, 1)); on = -.1 * s + .16 * g; yat = .3 * g; cok = .12; a.taban = 1; harman(Y, D, [bx, by + .2, bz, .15], tepe(w, .06, .22, .56, .68)); harman(Y, I, [bx - c * .1, .08, bz + .1, .2], tepe(w, .66, .76, .88, 1)); }
    else if (a.tur === 'sutfeyki') { const s = tepe(w, .06, .32, .46, .62), g = arasi(w, .6, .88); yat = -.1 * s + .34 * g; on = -.08 * s + .14 * g; tw = -.3 * s + .25 * g; kol = .8 + .8 * s; harman(Y, D, [c * .1, .42, -.55, 1.25], s); harman(Y, D, [bx - c * .12, .08, bz + .05, .2], tepe(w, .56, .68, .86, .98)); }
    else if (a.tur === 'durkalk') { const s = tepe(w, .12, .3, .55, .66), g = arasi(w, .66, .84); on = -.1 * s + .24 * g; yat = .08 * s; cok = .06 + .12 * g; kol = .9 + .5 * s; a.taban = 1; harman(Y, D, [bx, by + .2, bz, .15], tepe(w, .14, .3, .54, .64)); harman(Y, I, [bx, .08, bz - .14, .25], tepe(w, .66, .76, .86, .96)); }
    else if (a.tur === 'kroket') { const s = tepe(w, .08, .28, .4, .52), g = arasi(w, .5, .82); yat = -.34 * s + .46 * g; tw = -.2 * s + .2 * g; cok = .14; kol = 1.3; harman(Y, I, [bx + c * .04, .08, bz - .06, .1], tepe(w, .08, .24, .4, .52)); harman(Y, D, [bx - c * .06, .08, bz - .06, .1], tepe(w, .44, .6, .76, .9)); }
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
    const k = 1 - Math.exp(-dt * 17), v = Math.hypot(f.hiz.x, f.hiz.z), E = f.E, ekY = f.ekY || 0, ustT = f.ustT; f.ekY = 0; f.ustT = null; f.pasAyak=0; f.ayakYon=0; f.kok.position.copy(f.pos); f.kok.visible = !f.gizli && !f.sak;
    let a = null, u = 0, d = null, du = 0; for (const q of f.an) if (now >= q.bas && now <= q.son) { if (q.tip === 'dok') { d = q; du = now - q.t; } else if (!a || q.on >= a.on) { a = q; u = now - q.t; } } if (f.an.length && now > f.an[0].son + 8) f.an.shift(); const tp = a ? a.tip : '';
    if (f.kit) { f.kit.event=a; f.kit.elapsed=u; f.kit.clock=su; f.kit.touch=d?du:null; f.kit.foot=-1; f.kit.possession=F_[sahipN]===f; }
    const hdf = tp === 'vur' && a.rov ? a.aci + Math.PI : f.yon, fa = Math.atan2(Math.sin(hdf - f.kok.rotation.y), Math.cos(hdf - f.kok.rotation.y)), dn = fa * (1 - Math.exp(-dt * (tp === 'vur' && a.rov ? 22 : 15))); f.kok.rotation.y += dn;
    if (f.poz != null) { f.ay = null; f.ykk = 0; E.al[2].quaternion.slerp(Q.identity(), k); E.ar[2].quaternion.slerp(Q.identity(), k); return sevincPoz(f, f.poz, k * (.2 + .8 * yum(f.poz / .5))); } f.aks.visible = false; f.gv.position.x *= 1 - k;
    if (tp === 'dal') { f.ay = null; f.ykk = 0; return ucus(f, a, u, dt, top); }
    if (tp === 'kay') return kayPoz(f, u, k, 1.12); if (tp === 'sasir' && a.sv === 'kay') return kayPoz(f, u, k, 1.25); if (tp === 'vur' && a.rov) return rovesata(f, a, u, dt, k);
    if (tp === 'dus') { const kalk = yum((u - (a.uz || .95)) / .5), g = yum(u / .3) * (1 - kalk); f.ay = null; f.ykk = 0; govde(f, kar_(H0, .2, g), 1.42 * g, .25 * g, 0, Math.min(1, k * 1.5)); don(f.ust, -.12 * g, 0, k); kolU(f, 'l', -20, 46 * g - 30, 22, k); kolU(f, 'r', 24, 40 * g - 26, 24, k); don(E.al[0], .1, -.1, k); don(E.al[1], .9 * g, 0, k); don(E.ar[0], -.35 * g, .15, k); don(E.ar[1], .5 * g, 0, k); don(E.al[2], .7 * g, 0, k); don(E.ar[2], .7 * g, 0, k); return; }
    if (tp === 'sasir' && a.sv === 'dus') {   // ayakları dolaşır, kalçasının üstüne oturur
      const [lx, lz] = yerel(f, f.pos.x + a.wx, f.pos.z + a.wz), yn = Math.sign(lx) || 1, g = yum(u / .42), kalk = yum((u - (a.otur || 1.12)) / .5), q = g * (1 - kalk); f.ay = null; f.ykk = 0; govde(f, kar_(H0, .3, q), -.42 * q + .5 * Math.sin(kalk * 3.14), -yn * .42 * Math.sin(Math.min(1, g) * 2.2) * (1 - kalk), 0, Math.min(1, k * 1.6)); don(f.ust, .3 * q, 0, k, yn * .3 * q); qg.copy(f.gv.quaternion).invert();
      bacakHedef(f, 'al', -.24, .02 + .1 * Math.sin(g * 3.1), .12 + .62 * q, -.4 * q, k * 1.2); bacakHedef(f, 'ar', .26, .02 + .26 * Math.sin(g * 3.1), .1 + .42 * q, -.2 * q, k * 1.2); kolU(f, yn > 0 ? 'r' : 'l', yn * 30, -44, -30 * q, k); kolU(f, yn > 0 ? 'l' : 'r', -yn * 42, 16 * q - 10, 14, k); f.kafa.rotation.set(-.1 * q, -yn * .5 * q, 0); return; }
    /* koşu döngüsü */
    const st = f.stil, yw = f.kok.rotation.y, sn = Math.sin(yw), cs = Math.cos(yw), hx = v > .1 ? (f.hiz.x * cs - f.hiz.z * sn) / v : 0, hz_ = v > .1 ? (f.hiz.x * sn + f.hiz.z * cs) / v : 1, dep = kis((v - 5.6) / 2, 0, 1) * Math.max(0, hz_), kos = kis(v / 7.6, 0, 1.08), rx = hx, rz = hz_, yanci = 1 - Math.max(0, hz_);
    const yorgun=f.bitkin||0, bende=F_[sahipN]===f, yonDegis=kis(Math.abs(fa)/1.4,0,1);
    const ritim=(.76+.248*Math.min(9,v)-.008*v*v)*st.adim*(1+.18*yanci+.12*yonDegis+(bende?.072:0)-.055*yorgun);
    f.tempo=kar_(f.tempo??ritim,kis(ritim,.73,2.6),1-Math.exp(-dt*13));
    const fr=v<.32?0:f.tempo, ds=kis(.617-.048*v+.055*yanci+.022*yorgun,.266,.635);
    f.adim+=fr*dt*6.2832; const faz = f.adim / 6.2832, c = Math.cos(f.adim), nefes = v < .8 ? Math.sin(su * 2.2 + f.o.no) * .008 : 0;
    /* ağırlık: gerçek ivmenin tersine yatar. Hızlanırken öne, frende geriye, dönüşte içeri */
    if (!f.iv || f.ilkH) { f.iv = [0, 0]; f.eh = [f.hiz.x, f.hiz.z]; f.ilkH = 0; } const kd = 1 - Math.exp(-dt * 9), bd = Math.max(dt, .001); f.iv[0] += (kis((f.hiz.x - f.eh[0]) / bd, -14, 14) - f.iv[0]) * kd; f.iv[1] += (kis((f.hiz.z - f.eh[1]) / bd, -14, 14) - f.iv[1]) * kd; f.eh[0] = f.hiz.x; f.eh[1] = f.hiz.z;
    const il = f.iv[0] * sn + f.iv[1] * cs, ya = f.iv[0] * cs - f.iv[1] * sn, kd2 = 1 - Math.exp(-dt * 8); f.one += (kis(il * .016, -.09, .11) - f.one) * kd2; f.egim += (kis(-ya * .035, -.26, .26) - f.egim) * kd2; const yuk = kis(Math.hypot(il, ya) - 2.5, 0, 9) * .013;
    const hzr = f.kaleci && v < 3 && !f.elde ? 1 : 0, gard = !f.kaleci && sahipN >= 0 && F_[sahipN] && F_[sahipN].takim !== f.takim && Math.hypot(top.x - f.pos.x, top.z - f.pos.z) < 5 ? kis((5 - v) / 3, 0, 1) : 0, zp = f.zip > 0 ? ziplama(su, f.o.no)[0] : 0, zc = f.zip > 0 ? ziplama(su, f.o.no)[1] : 0, cok = f.cok || 0; let sic = 0, eg = 0, ey = 0, yaw = 0, cal = 0, kolA = 0, tw = 0, C = null; f.grd = (f.grd || 0) + (gard - (f.grd || 0)) * kd2;
    const Y = ayaklar(f, dt, v, fr, ds, faz, kos, dep, .1 + (v < .5 ? .05 : -.03 * kos * Math.max(0, hz_)) + hzr * .13 + f.grd * .1 + .05 * Math.abs(hx)); let vb = -1;
    if (tp==='kafa'||tp==='cik'){
      const h=kis(a.y-(tp==='cik'?2.3:2.20)*f.boy,.05,.86);
      const sure=tp==='cik'?.29:.21+h*.092;
      sic=Math.max(0,h*(1-(u/sure)**2));
      cal=-.175*tepe(u,-.36,-.27,-.26,-sure)-.15*tepe(u,sure-.025,sure+.042,sure+.065,.38);
      if(tp==='kafa'){
        const vur=yum((u+.145)/.18);
        const guc=tepe(u,-.31,-.16,.09,.32);
        ey=kar_(-.14,.19,vur)*guc;
        tw=(f.o.no%2?1:-1)*kar_(.26,-.22,vur)*guc;
      }
    }
    if (tp === 'omuz') { const w = can(u - .12, .3); const [lx] = yerel(f, a.k.pos.x, a.k.pos.z); eg = -Math.sign(lx) * .36 * w * (a.gec ? -1 : 1); if (a.gec) ey = .32 * yum(u / .35) * (1 - yum((u - .4) / .3)); else cal = -.06 * w; }
    if (tp === 'yem') { const [lx] = yerel(f, f.pos.x + a.wx, f.pos.z + a.wz), w = arasi(u / a.T, .15, .75); eg = -Math.sign(lx) * .3 * w; cal = -.12 * w; harman(Y, lx > 0 ? 1 : 0, [Math.sign(lx) * .52, 0, .1, 0], w * .7); kolA = w; }
    if (tp === 'sasir') { const [lx, lz] = yerel(f, f.pos.x + a.wx, f.pos.z + a.wz), yn = Math.sign(lx) || 1, i = lx > 0 ? 1 : 0; if (a.sv === 'sende') { const w = yum(u / .18) * (1 - yum((u - .6) / .35)), t2 = Math.sin(u * 17); eg = -yn * .4 * w; ey = .28 * w; cal = -.26 * w; harman(Y, i, [yn * .5, Math.max(0, t2) * .16, .2 - .1 * t2, .2], w * .8); harman(Y, 1 - i, [-yn * .12, Math.max(0, -t2) * .2, -.38, .8], w * .8); kolA = 2 * w; a.el = yn; a.w = w; } else { const w = yum(u / .13) * (1 - yum((u - .4) / .26)); eg = -yn * .52 * w; cal = -.17 * w; ey = -.08 * w; harman(Y, i, [yn * .56, 0, .05, 0], w); harman(Y, 1 - i, [-yn * .1, .17, -.1, .7], w * .8); kolA = 1.4 * w; tw = yn * .5 * w; } }
    if (tp === 'cal') { C = calPoz(f, a, kis(u / a.T, 0, 1), Y, top); eg = C.yat; ey = C.on * .7; cal = -C.cok; yaw = C.yaw; tw = C.tw; kolA = C.kol; }
    const fren=kis(-il/10,0,1), adimYuk=kos*(1-yorgun*.3);
    // Ağırlık, basan ayağa aktarılırken kalça alçalır.
    const basma=Math.cos(f.adim-Math.PI*ds);
    f.yanaKayma=kar_(f.yanaKayma||0,(!tp&&!f.zip?-basma*(.031+.027*(1-kos))*yum(v/1.1):0),1-Math.exp(-dt*19));
    f.gv.position.x=f.yanaKayma;
    if (ustT) f.ust.quaternion.copy(ustT); f.gv.position.y -= ekY;
    const H = H0 - .052*fren - .04*yonDegis*kos - .026*yorgun - hzr * .15 - f.grd * .13 - kos * .05 - dep * .045 - yuk - Math.abs(hx) * .05 * kos + Math.cos(f.adim * 2 + Math.PI * (1 - 2 * ds)) * (.009 + .035 * adimYuk) + nefes*(1+1.8*yorgun) + cal + zc - cok * .52; if (f.zip > 0) f.gv.position.y = H + zp * .46; else f.gv.position.y += (H - f.gv.position.y) * Math.min(1, k * 1.7); if (sic) f.gv.position.y = H0 + sic;
    const tabanY = f.gv.position.y;   // bundan sonraki çökme/yükselme yalnız bu kareye aittir, birikmez
    f.gv.rotation.set((.06 * kos + .07 * dep) * st.egik * rz + f.one + hzr * .1 + f.grd * .09 + ey + cok * .5, yaw+.132*kos*Math.cos(f.adim+.23)*rz, f.egim * (tp === 'cal' ? .35 : 1) + eg - .06 * kos * rx); qg.copy(f.gv.quaternion).invert();
    // Taşıyıcı omzunu kaldırır, kısa aralıklarla önünü tarar. Fren ve yön değişimi dizlere iner.
    f.gv.rotation.x+=.05*yorgun+.02*kos*(bende?1:0);
    f.gv.rotation.z+=.052*basma*adimYuk*(1-yanci);
    qg.copy(f.gv.quaternion).invert();
    const [tx, tz] = yerel(f, top.x, top.z), uz = Math.hypot(tx, tz), bk = kis(Math.atan2(tx, tz), -1.25, 1.25) * (uz < .35 ? .3 : 1), bp = kis(Math.atan2(1.6 - top.y, Math.max(uz, .4)), -.6, .8); f.bky = (f.bky || 0) + (bk - (f.bky || 0)) * (1 - Math.exp(-dt * 9)); f.bkp = (f.bkp || 0) + ((uz < 1.4 && v > 3 ? bp * .55 : bp * .8) - (f.bkp || 0)) * (1 - Math.exp(-dt * 8));
    if(bende&&!tp){
      const bak=yum((Math.sin(now*4.35+f.o.no)+.35)*1.24);
      f.bkp*=1-.32*bak;f.bky*=.84;
    }
    don(f.ust, .04 * kos + hzr * .18 + f.grd * .07 + (sic ? kar_(-.21,.28,yum((u+.105)/.17))*tepe(u,-.3,-.16,.08,.3) : 0) + cok * .35, eg * -.35 - f.egim * .3, k * 1.3, -.29*Math.cos(f.adim+.12)*kos*rz + tw + f.bky * .22 * (tp === 'cal' ? 0 : 1)); f.kafa.rotation.set(f.bkp - .14 * kos - .1 * dep - hzr * .35 - f.one * .6 + (sic ? .24*can(u-.03,.135):0)+.095*yorgun + cok * .4, kis(f.bky * .72 - -.14*Math.cos(f.adim+.12)*kos*rz - tw - yaw * (Math.abs(yaw) < 2 ? .7 : 0), -1.2, 1.2), -(f.egim + eg) * .45);
    if(tp==='kafa'&&a.b){
      // Alnı temas noktasına getir, topun simülasyon yolunu değiştirme.
      const w=tepe(u,-.17,-.02,.016,.175);
      f.kafa.updateWorldMatrix(true,false);
      w2.set(0,4,16).applyMatrix4(f.kafa.matrixWorld);
      const dx=a.b[0]-f.pos.x,dz=a.b[2]-f.pos.z,len=Math.hypot(dx,dz)||1;
      f.kok.position.x+=w*kis(a.b[0]-dx/len*TR-w2.x,-.34,.34);
      f.kok.position.z+=w*kis(a.b[2]-dz/len*TR-w2.z,-.34,.34);
      f.gv.position.y+=w*kis((a.y-.065-w2.y)/f.boy,-.16,.18);
    }
    if (sic || zp) Y.forEach((q, i) => { q[1] += (sic ? sic * .92 + (i ? .16 : .04) : 0) + zp * .3; if (sic) { const taraf=(f.o.no&1)===i?1:-1, w=kis(sic/.18,0,1);
        q[2]=kar_(q[2],taraf>0?.2:-.38,w);q[1]+=w*(taraf>0?.23:.09);q[3]+=.38*w; } });
    if (tp === 'vur' && a.b && !a.el) {   // geri çek, topa bas, savur
      const [bx,bz]=yerel(f,a.b[0],a.b[2]),by=a.b[1]/f.boy;
      const ka=a.aci-f.kok.rotation.y,kx=Math.sin(ka),kz=Math.cos(ka);
      vb=a.rab?(bx>=0?0:1):(a.vb??(bx>=0?1:0));
      const yb=vb?1:-1, sert=a.tur==='fuze', plase=a.tur==='plase', asir=a.tur==='asirtma';
      const g=plase?.87:a.g,hv=kis(by-.45,0,.9),at=asir?.095:sert?.137:.12;
      const hazir=yum((u+.34)/(.34-at)),acil=yum((u+at)/at),takip=yum((u+.105)/.22);
      const agirlik=tepe(u,-.34,-.115,.04,.4)*g;
      const yer=tepe(u,-.19,-.07,.06,.21),temas=tepe(u,-.115,-.01,.03,.16);
      const ileri=a.ic?.245:.301;
      // Kalça, uzaktaki topa uzanır. Simülasyondaki futbolcu merkezi değişmez.
      const ux=bx-kx*ileri,uz=bz-kz*ileri,mes=Math.hypot(ux,uz)||1;
      const adim=yer*kis(mes-.63,0,.265)/mes,dx=ux*adim,dz=uz*adim;
      f.kok.position.x+=(dx*cs+dz*sn)*f.boy;f.kok.position.z+=(dz*cs-dx*sn)*f.boy;
      const ax=ux-dx,az=uz-dz,ay=Math.max(.024,by-(asir?.182:.107));
      const geri=.26+.32*g,kiv=.19+.37*g;
      const yukle=[yb*.18-kx*geri,kiv,-kz*geri,1.18*g];
      if(a.rab)yukle[0]=-yb*.19;
      let ayak;
      if(u<0){
        // Diz önden gider, kaval son anda açılır.
        const hizlan=((1-kis(-u/at,0,1))**2);
        ayak=[kar_(yukle[0],ax,hizlan),kar_(yukle[1],ay,acil),
          kar_(yukle[2],az,hizlan),kar_(yukle[3],a.ic?-.04:.26,acil)];
        harman(Y,vb,ayak,hazir);
      }else{
        const ileriAl=1-(1-kis(u/(asir?.14:.205),0,1))**2;
        const yuksel=(asir?.43:plase?.48:sert?.79:.62*g);
        ayak=[kar_(ax,kx*.78*g-yb*(plase?.24:.105),ileriAl),
          ay+yuksel*ileriAl**1.42,kar_(az,kz*.78*g,ileriAl),kar_(a.ic?-.04:.26,.49,ileriAl)];
        harman(Y,vb,ayak,1-yum((u-.175)/.3));
      }
      if(!a.rab&&a.ayakX!=null){
        const [x,z]=yerel(f,a.ayakX,a.ayakZ);
        harman(Y,1-vb,[x-dx,0,z-dz,0],tepe(u,-.25,-.08,.06,.25));
      }
      f.gv.position.y-=.077*can(u+.09,.159)+.02*yer;
      if(g>1&&u>.065&&u<.29)f.gv.position.y+=.058*Math.sin((u-.065)/.225*Math.PI);
      f.gv.rotation.x=kar_(f.gv.rotation.x,(asir?-.14:kar_(-.065,.32,takip))-hv*.36,Math.min(1,agirlik));
      f.gv.rotation.z+=yb*(.105*g+hv*.44)*can(u,.31);
      f.gv.rotation.y+=yb*kar_(.39,-.39,takip)*agirlik;
      f.ayakYon=temas*kis(Math.atan2(kx,kz),-1.2,1.2);
      f.gv.rotation.x+=.117*can(u-.07,.18)*(asir?.12:g);
      f.gv.rotation.z+=yb*.055*yer;
      qg.copy(f.gv.quaternion).invert();
      don(f.ust, kar_(-.14, .195, takip) * agirlik, 0, Math.max(k*1.4,temas), yb*kar_(-.55,.36,takip)*agirlik);
      f.kafa.rotation.x = .11+.28*can(u+.045,.22)-.27*can(u-.2,.205); f.kafa.rotation.y*=.4;
    } else if ((tp === 'mud' || tp === 'blok') && a.b) { const [bx, bz] = yerel(f, a.b[0], a.b[2]), w = can(u - .02, .26); vb = a.i ?? (a.i = bx >= 0 ? 1 : 0); const L_ = Math.hypot(bx, bz) || 1, r = Math.min(L_, 1.05); harman(Y, vb, [bx / L_ * r, Math.min(.5, Math.max(.03, a.b[1] - .15)), bz / L_ * r, .1], w); f.gv.position.y -= .16 * w; f.gv.rotation.x -= .14 * w; f.gv.rotation.z += (vb ? .16 : -.16) * w; qg.copy(f.gv.quaternion).invert(); }
    if (d && vb < 0 && d.b && tp !== 'cal') { const [bx, bz] = yerel(f, d.b[0], d.b[2]), w = can(du, .14) * .9; if (Math.hypot(bx, bz) < 1.15) { const i = d.i == null ? (d.i = Math.abs(bx) > .17 ? (bx > 0 ? 1 : 0) : Y[1][2] > Y[0][2] ? 1 : 0) : d.i, itm = du > 0 ? Math.min(du * 2, .2) : 0; harman(Y, i, [bx * .85, Math.max(.03, d.b[1] - .15), bz - .15 + itm, .3], w); } }
    f.ustT = (f.ustQ || (f.ustQ = new T.Quaternion())).copy(f.ust.quaternion);
    if (tp === 'kon' && a.tur === 'ayak') { const [bx, bz] = yerel(f, a.b[0], a.b[2]), w = can(u, .22), i = a.i ?? (a.i = bx >= 0 ? 1 : 0); const esne = yum((u+.04)/.22);
      harman(Y, i, [bx*(1-.12*esne), Math.max(.05, a.b[1] - .11), bz - .08 - .18 * esne, -.13], w);
      f.gv.position.y -= .07 * w;
      f.ust.rotation.y += (i ? -.22 : .22) * w;
      f.ust.rotation.x += .14 * w; }
    f.ekY = f.gv.position.y - tabanY;
    if (f.kit) f.kit.foot=vb;
    f.pasAyak=tp==='vur'&&vb>=0&&a.ic&&!a.rab?(vb?1:-1)*.81*can(u,.17):0;
    f.yawE = yaw; f.ykk = Math.min(1, (f.ykk == null ? 1 : f.ykk) + dt / .28); const kb_ = Math.min(1,.3+.7*f.ykk)*(vb>=0?1:Math.min(1,dt*82)); bacakHedef(f, 'al', Y[0][0], Y[0][1], Y[0][2], Y[0][3], kb_); bacakHedef(f, 'ar', Y[1][0], Y[1][1], Y[1][2], Y[1][3], kb_);

    if (f.toz && (f.tozT = (f.tozT || 0) - dt) <= 0) { const sert = Math.hypot(il, ya); if (sert > 7 && v > 2.5) { f.tozT = .1; f.toz(f.pos, 2); } else if (dep > .6) { f.tozT = .2; f.toz(f.pos, 1); } }
    /* kollar */
    if (f.kartT > 0) { f.kartT -= dt; kolU(f, 'r', 8, 58, 6, k); don(E.l[0], 0, -.1, k); don(E.l[1], -.2, 0, k); return; }
    if (f.formasiz) { kolU(f, 'r', 12 + Math.sin(su * 13) * 12, 52, Math.cos(su * 13) * 12, k); kolU(f, 'l', -44, 20, 8, k); f.bez.rotation.y = su * 9; }
    else if (f.ucus) { kolU(f, 'l', -54, 8 + Math.sin(su * 3) * 6, -6, k); kolU(f, 'r', 54, 8 - Math.sin(su * 3) * 6, -6, k); }
    else if (cok) { kolU(f, 'l', 8, 14, 26, k, -1, -.4, .3); kolU(f, 'r', -8, 14, 26, k, 1, -.4, .3); }
    else if (tp === 'yuzkap') { f.gv.rotation.x += .42 * yum((u) / .4); kolU(f, 'l', 4, -98, 8, k, -1, .15, .2); kolU(f, 'r', -4, -98, 8, k, 1, .15, .2); f.kafa.rotation.set(.4, Math.sin(su * 3) * .12, 0); }
    else if (f.uzgun || tp === 'eyvah') { kolU(f, 'l', 8, 36, 12, k, -1, .2, .4); kolU(f, 'r', -8, 36, 12, k, 1, .2, .4); f.kafa.rotation.set(f.uzgun === 2 ? .45 : -.3, f.uzgun ? 0 : Math.sin(su * 7) * .25, 0); f.gv.rotation.x += f.uzgun === 2 ? .2 : -.08; }
    else if (f.zip > 0) { if (f.o.no % 3 === 0) { kolU(f, 'l', -20, 52, 4, k); kolU(f, 'r', 20, 52, 4, k); } else if (f.o.no % 3 === 1) { kolU(f, 'l', 6, 4, 40, k); kolU(f, 'r', -6, 4, 40, k); } else { kolU(f, 'l', -12, -18, 16, k); kolU(f, 'r', 14, 56, 8, k); } }
    else if (tp === 'elle') { const g = 1 - yum((u - .35) / .5), ac = 1 - g; kolU(f, 'l', -44 + 18 * ac, -4 - 30 * ac, 12 + 12 * ac, k * 1.4); kolU(f, 'r', 44 - 18 * ac, -4 - 30 * ac, 12 + 12 * ac, k * 1.4); }   // kol açık yakalanır, sonra "yok bir şey" der
    else if (tp === 'tacat') { f.ust.updateWorldMatrix(true, false); if (u < .02) ikiEl(f, top, .135, Math.min(1, k * 2)); else { kolU(f, 'l', -12, -78, 14, k); kolU(f, 'r', 12, -78, 14, k); } }   // uzun taç: top iki elle başın arkasından
    else if (f.elde || tp === 'tut') { f.ust.updateWorldMatrix(true, false); if (Math.hypot(top.x - f.pos.x, top.z - f.pos.z) < 1.3) ikiEl(f, top, .135, Math.min(1, k * 1.6)); else { kolU(f, 'l', -26, -22, 22, k); kolU(f, 'r', 26, -22, 22, k); } } else if (tp === 'cik') { f.ust.updateWorldMatrix(true, false); if (u < -.16) { kolU(f, 'l', -20, 4, 24, k); kolU(f, 'r', 20, 4, 24, k); } else if (u < .12 || a.tut) ikiEl(f, top, a.tut ? .13 : .07, Math.min(1, dt * 38)); else { kolU(f, 'l', -10, 26, 34, k); kolU(f, 'r', 10, 26, 34, k); } }
    else if (tp === 'vur' && a.el) { const w = yum((u + .25) / .25) * (1 - yum((u - .1) / .3)); kolU(f, 'r', 24, u < 0 ? 40 : 18, u < 0 ? -22 * w : 46 * w, Math.min(1, dt * 30)); kolU(f, 'l', -24, 8, 40 * w, k); }
    else if(tp==='vur'){
      const g=Math.min(1.12,a.g*tepe(u,-.34,-.15,.055,.4)), y=vb?1:-1;
      const fwd=yum((u+.1)/.29);
      kolU(f,vb?'l':'r',-y*(11+32*g),-40+(35-15*fwd)*g,(19-43*fwd)*g,k*1.3);
      kolU(f,vb?'r':'l',y*(7+13*g),-39+(14+6*fwd)*g,(-26+62*fwd)*g,k*1.3);
    }
    else if (tp === 'sasir' && a.el && a.w > .3) { kolU(f, a.el > 0 ? 'r' : 'l', a.el * 26, -54, 26, k * 1.4); kolU(f, a.el > 0 ? 'l' : 'r', -a.el * 46, 18, -10, k * 1.4); }
    else if(tp==='kafa'){
      const w=tepe(u,-.33,-.18,.055,.34), el=(f.o.no%2?1:-1)*Math.cos(u*9);
      for(const s of [-1,1])kolU(f,s<0?'l':'r',s*(10+27*w),-48+(42+14*s*el)*w,8+(-9+17*s*el)*w,k*1.35);
    }
    else if ((tp === 'kon' && a.tur === 'gogus') || kolA) { const g = kolA ? Math.min(1.5, kolA) : 1, s = tp === 'cal' || kolA ? Math.sin(u * 9) * 5 : 0; const kl = eg * 26; kolU(f, 'l', -28 - 8 * g, -47 + 10 * g + s - kl, 16, k * 1.2); kolU(f, 'r', 28 + 8 * g, -47 + 10 * g - s + kl, 16, k * 1.2); if (tp === 'kon') { f.ust.rotation.x -= .26 * can(u, .3); } }
    else if (tp === 'omuz') { kolU(f, 'l', -34, -24, 8 + 8 * c, k); kolU(f, 'r', 34, -24, 8 - 8 * c, k); }
    else if (hzr) { const n_ = Math.sin(su * 5.2 + f.o.no) * 1.6; kolU(f, 'l', -25, -27 + n_, 27, k, -1, -.7, -.3); kolU(f, 'r', 25, -27 - n_, 27, k, 1, -.7, -.3); }
    else {
      const salinim=Math.cos(f.adim+.26)*(.027+.72*kos+.11*dep)*st.kol*(1-.17*yorgun)*(rz>-.3?Math.max(.36,rz):-.45);
      const dirsek=.235+1.18*kos+.17*f.grd, ac=.139+.047*kos+.24*f.grd+.16*yonDegis+fren*.15;
      for(const s of [-1,1]){
        const kol=s<0?E.l:E.r, geride=-s*salinim;
        const yan=ac+Math.max(0,-s*f.egim)*.93;
        don(kol[0],geride+dirsek*.47,s*yan,k*1.4,-s*(.15*kos+.11*Math.max(0,-geride)));
        don(kol[1],Math.min(-.12,-dirsek+.39*geride),-s*.08*kos,k*1.2);
      }
    }
  }
  /* röveşata: sırtı kaleye dönük sıçrar, bacaklar makas yapar, sırtüstü iner, yuvarlanıp kalkar */
  function rovesata(f, a, u, dt, k) {
    f.ay = null; f.ykk = 0; const E = f.E, k2 = Math.min(1, dt * 26), cik = arasi(u, -.4, -.02), in_ = arasi(u, .02, .42), kalk = arasi(u, .8, 1.35), [bx, bz] = yerel(f, a.b[0], a.b[2]), by = a.b[1] / f.boy; let y = kar_(H0 - .22 * tepe(u, -.42, -.3, -.28, -.16), Math.max(H0 - .05, by - .62), cik), r = -1.75 * cik; y = kar_(y, .24, in_ * in_); r = kar_(r, -1.5, in_); y = kar_(y, H0, kalk); r = r * (1 - kalk) + .7 * Math.sin(kalk * 3.14);
    f.gv.position.y = y; f.gv.rotation.set(r, 0, .12 * cik * (1 - kalk)); don(f.ust, .3 * cik * (1 - in_), 0, k); f.kafa.rotation.set(.5 * cik * (1 - kalk), 0, 0); qg.copy(f.gv.quaternion).invert();
    if (u < -.3 || kalk > .55) { bacakHedef(f, 'al', -.14, 0, .02, 0, k); bacakHedef(f, 'ar', .14, 0, .02, 0, k); } else if (u < .16) { const w = arasi(u, -.17, 0), g = arasi(u, 0, .16); bacakHedef(f, 'ar', kar_(.14, bx, w), kar_(.5, by - .12, w) - .1 * g, kar_(.75, bz + .1, w) - .35 * g, .2, k2 * 1.3); bacakHedef(f, 'al', -.14, kar_(kar_(.2, by + .1, arasi(u, -.34, -.16)), .75, w), kar_(kar_(.2, .55, arasi(u, -.34, -.16)), .85, w), .5, k2); }
    else { don(E.al[0], -.85, -.15, k); don(E.al[1], 1.25, 0, k); don(E.ar[0], -.55, .15, k); don(E.ar[1], .7, 0, k); don(E.al[2], .3, 0, k); don(E.ar[2], .3, 0, k); }
    kolU(f, 'l', -44, -8 - 26 * in_, -18 * cik, k * 1.3); kolU(f, 'r', 44, -8 - 26 * in_, -18 * cik, k * 1.3);
  }
  /* kaleci kurtarışı: yüklen, it, uzan, değ, ağırlığınla in, topla ya da topsuz kalk. Kalça yolu motordan gelir, eller topun gerçek yerine gider. */
  const eX = V3(0, 0, 0), kE = V3(0, 0, 0);
  function ikiEl(f, m, ac, k) {   // iki el topun iki yanında, gövdenin kendi yönüne göre
    eX.set(1, 0, 0).transformDirection(f.ust.matrixWorld); elH(f, 'l', w1.copy(m).addScaledVector(eX, -ac), k); elH(f, 'r', w1.copy(m).addScaledVector(eX, ac), k);
  }
  function ucus(f, a, u, dt, top) {
    const e = a.e, E = f.E, k = 1 - Math.exp(-dt * 22), kh = Math.min(1, dt * 38), y = f.kok.rotation.y, B_ = f.boy, sr = Math.max(.06, e.sr), p = kis(u / sr, 0, 1), ds = u - sr, tur = e.tur || 'orta', sg = Math.sign(e.z || e.yn) * -Math.sign(Math.sin(y)) || 1, it = sg > 0 ? 'al' : 'ar', ob = sg > 0 ? 'ar' : 'al', ust_ = sg > 0 ? 'l' : 'r', alt_ = sg > 0 ? 'r' : 'l';
    if (a.z0 == null) a.z0 = f.pos.z - (u > .05 ? e.z * .5 * p : 0);
    const ilk = arasi(u, -.16, 0), kalk = yum((u - sr - e.kalk) / .62), YH = kis(e.y, .12, 2.7), hz = a.z0 + e.z, top_ = ds > -.1 && (e.ok || e.sy) && ds < .05 || e.tut && ds >= -.02;
    kE.set(f.pos.x + Math.sin(y) * .34, YH, hz); if (top_) kE.copy(top);
    const yer = tur === 'alcak' || tur === 'orta' || tur === 'yuksek' || tur === 'kapan';
    if (yer) {   // yana uçuş ve ayağa kapanma
      const h1 = kis(e.h / B_, .3, 1.7), r1 = kis(Math.atan2(1.05, (YH - e.h) * .95), .72, 1.62), it_ = tur === 'kapan' ? 0 : .3; let h, r;
      if (u < 0) { h = H0 - it_ * ilk; r = .16 * ilk; }
      else if (ds < 0) { const w = Math.sin(p * Math.PI / 2); h = kar_(H0 - it_, h1, tur === 'alcak' || tur === 'kapan' ? yum(p) : w); r = kar_(.16, r1, yum(p * 1.06)); }
      else { const h0 = h1, inis = Math.sqrt(Math.max(0, h0 - .25) / 4.9), dd = ds - inis; h = dd < 0 ? h0 - 4.9 * ds * ds : .25 + .05 * Math.exp(-dd * 9) * Math.abs(Math.sin(dd * 15)); r = kar_(r1, 1.5, yum(ds / Math.max(.12, inis))); if (dd > 0 && !a.ind) { a.ind = 1; if (f.toz) f.toz(f.pos, 7); } }
      const diz = Math.sin(Math.PI * kis(kalk, 0, 1)); h = kar_(h, H0, kalk) - diz * .12; r = kar_(r, 0, kalk);
      f.gv.position.y = h; f.gv.rotation.set(.16 * (1 - p) + diz * .55 + (tur === 'kapan' ? .3 * p * (1 - kalk) : 0), 0, -sg * r); don(f.ust, u < 0 ? .28 : e.tut && ds > .1 ? .34 * (1 - kalk) : -.08, -sg * .14 * p * (1 - kalk), k, 0); f.kafa.rotation.set(e.tut && ds > .1 ? .3 : -.05, 0, sg * .3 * p * (1 - kalk)); qg.copy(f.gv.quaternion).invert();
      if (u < sr * .3) {   // iten ayak yerde kalır, öteki havalanır
        bacakHedef(f, it === 'al' ? 'ar' : 'al', sg * .3, 0, .02, 0, k * 1.2); bacakHedef(f, it, -sg * .2, 0, 0, .3 * p, k * 1.2);
      } else if (kalk > .22) { bacakHedef(f, 'al', -.17, 0, diz * -.1, 0, k); bacakHedef(f, 'ar', .17, 0, diz * .16, 0, k); }
      else { const w = yum(p * 1.3), y_ = yum(ds / .3), top2 = e.tut ? y_ : y_ * .5; don(E[it][0], .28 * w - .75 * top2, -sg * .26 * w * (1 - y_), k); don(E[it][1], .35 * w + .8 * top2, 0, k); don(E[ob][0], -1.05 * w + .15 * y_, sg * .16 * w, k); don(E[ob][1], 1.45 * w - .3 * y_, 0, k); don(E[it][2], .75 * w, 0, k); don(E[ob][2], .5 * w, 0, k); }
      f.gv.updateWorldMatrix(true, true);
      if (kalk > .3 && !e.tut) { kolU(f, 'l', -24, -28, 20, k); kolU(f, 'r', 24, -28, 20, k); }
      else if (u < 0) { kolU(f, 'l', -24, -26, 26 - 20 * ilk, k); kolU(f, 'r', 24, -26, 26 - 20 * ilk, k); }
      else if (e.tut && ds >= -.1) ikiEl(f, kE, ds > .3 ? .15 : .12, kh);
      else {
        if (ds > .05) kE.set(f.pos.x + Math.sin(y) * .3, Math.max(.14, YH - 4.9 * ds * ds), hz + Math.sign(e.z || 1) * Math.min(.25, ds));   // boş kalan eller yere uzanır
        if (e.tek) { elH(f, ust_, kE, kh); kolU(f, alt_, sg * 14, 34, 14, k); } else ikiEl(f, kE, .13, kh);
      }
      return;
    }
    const don_ = 1 - yum((ds - .12) / .4), w = yum(u / Math.max(.09, sr * .85)) * (e.tut ? 1 : don_), [lx, lz] = yerel(f, kE.x, kE.z);
    if (tur === 'yukari') {   // sıçrayıp üstten çeler ya da tutar
      const ucus_ = u < 0 ? -.2 * ilk : ds < 0 ? kar_(-.2, Math.max(0, e.h / B_ - H0) + .02, Math.sin(p * Math.PI / 2)) : Math.max(-.18 * can(ds - .42, .2), Math.max(0, e.h / B_ - H0) - 4.9 * ds * ds), hv = Math.max(0, ucus_);
      f.gv.position.y = H0 + ucus_; f.gv.rotation.set(-.1 * p * don_, 0, kis(-lx * .35, -.35, .35) * p * don_); don(f.ust, u < 0 ? .3 : -.16 * don_, 0, k, 0); f.kafa.rotation.set(-.45 * don_, 0, 0); qg.copy(f.gv.quaternion).invert();
      bacakHedef(f, 'al', -.13, hv * .95, -.06 - .1 * Math.min(1, hv * 3), .5 * Math.min(1, hv * 4), kh); bacakHedef(f, 'ar', .13, hv * .95 + .18 * Math.min(1, hv * 4), .06, .3 * Math.min(1, hv * 4), kh); f.gv.updateWorldMatrix(true, true);
      if (u < 0) { kolU(f, 'l', -24, -30, 4, k); kolU(f, 'r', 24, -30, 4, k); } else if (e.tut && ds >= -.1) ikiEl(f, kE, .13, kh); else if (ds > .22) { kolU(f, 'l', -26, -22, 20, k); kolU(f, 'r', 26, -22, 20, k); }
      else if (e.tek) { const q = lx > 0 ? 'r' : 'l'; elH(f, q, kE, kh); kolU(f, q === 'r' ? 'l' : 'r', q === 'r' ? -26 : 26, 14, 14, k); } else ikiEl(f, kE, .13, kh);
      return;
    }
    if (tur === 'ayak' || tur === 'yayil') {   // ayakla çeler; yayılmada kollar ve bacaklar kaleyi kapatır
      const yy = tur === 'yayil', H = H0 - (yy ? .4 : .27) * w - .1 * ilk * (1 - p); f.gv.position.y = H; f.gv.rotation.set(yy ? .12 * w : -.04 * w, 0, -sg * (yy ? .1 : -.2) * w); don(f.ust, .16 * w, 0, k, 0); f.kafa.rotation.set(.35 * w, 0, 0); qg.copy(f.gv.quaternion).invert();
      const ay = yy && YH > .7 ? .1 : Math.max(0, YH - .14), ax = kis(Math.abs(lx), .3, .95); bacakHedef(f, ob, kar_(sg * .2, sg * ax, w), ay * w, kar_(.02, kis(lz - .12, .02, .45), w), -.25 * w, kh); bacakHedef(f, it, kar_(-sg * .2, -sg * (yy ? .55 : .24), w), 0, kar_(0, yy ? .05 : -.28, w), yy ? 0 : .5 * w, kh); f.gv.updateWorldMatrix(true, true);
      const g = 26 + 22 * w; if (yy && YH > .55 && top_) { elH(f, alt_, kE, kh); kolU(f, ust_, -sg * g, -16, 16, k); } else { kolU(f, 'l', -g, -26 + (yy ? 0 : 10) * w, 18, k); kolU(f, 'r', g, -26 + (yy ? 0 : 10) * w, 18, k); }
      return;
    }
    /* ayakta karşılama: göğüs, çömelme, yana uzanma */
    const ad_ = e.st > .1 && u > 0 && ds < 0 ? Math.sin(Math.PI * p) * kis(e.st, .3, 1) : 0, cm = tur === 'comel', bit_ = cm && e.tut ? 1 - yum((ds - .3) / .4) : 1, c_ = w * bit_, H = H0 - (cm ? .44 : tur === 'yan' ? .16 : .1) * c_ - .06 * ilk * (1 - w); f.gv.position.y = H; f.gv.rotation.set((cm ? .42 : e.tut && ds > 0 ? .16 * don_ : .06) * c_, 0, cm ? 0 : kis(-lx * .42, -.42, .42) * c_); don(f.ust, cm ? .55 * c_ : .1 * c_, cm ? 0 : kis(-lx * .2, -.2, .2) * c_, k, 0); f.kafa.rotation.set(cm ? .1 : .18 * c_, 0, 0); qg.copy(f.gv.quaternion).invert();
    if (cm) { bacakHedef(f, 'al', -.17, 0, .16 * c_, 0, kh); bacakHedef(f, 'ar', .2, .03 * c_, -.34 * c_, .75 * c_, kh); } else { bacakHedef(f, ob, sg * (.22 + kis(Math.abs(lx) * .45, 0, .3) * c_ + .24 * ad_), .11 * ad_, .06, 0, kh); bacakHedef(f, it, -sg * (.22 + .3 * ad_), 0, 0, tur === 'yan' ? .4 * c_ : 0, kh); }
    f.gv.updateWorldMatrix(true, true); if (u < -.02) { kolU(f, 'l', -20, -26, 26, k); kolU(f, 'r', 20, -26, 26, k); } else if (e.tut || ds < .12) ikiEl(f, kE, e.tut ? .13 : .1, kh); else { kolU(f, 'l', -26, -22, 24, k); kolU(f, 'r', 26, -22, 24, k); }
  }

  /* ----- stat ----- */
  function stat(sc, ufak) {
    const {BX,BZ,CX,CZ,PN}=ufak?{BX:18,BZ:11,CX:6,CZ:6.8,PN:5}:window.MOTOR;
    const SW = BX * 2 + 8, SH = BZ * 2 + 8, cim = tuval(2048, Math.round(2048 * SH / SW), (x, w, h) => {
      const m = w / SW, cx = w / 2, cy = h / 2;
      // Çim dokusu bir kez pişirilir. Görsel ayrıntılar maçın rastgele sayı dizisini tüketmez.
      let tohum = 518;
      const rast = () => (tohum = Math.imul(1664525, tohum) + 1013904223 >>> 0) / 4294967296;
      x.fillStyle = '#357c39'; x.fillRect(0, 0, w, h);
      const en = BX * 2 * m / 14;
      for (let i = -8; i < 8; i++) {
        x.fillStyle = i % 2 ? '#327638' : '#458b3e';
        x.fillRect(cx + i * en, 0, en + 1, h);
      }
      for (let i = 0; i < 10; i++) {
        x.fillStyle = i % 2 ? 'rgba(225,248,150,.023)' : 'rgba(0,34,25,.044)';
        x.fillRect(0, i * h / 10, w, h / 10);
      }
      for (let i = 0; i < 3200; i++) {
        const X = rast()*w, Y = rast()*h, r = 6 + rast()*47;
        const g = x.createRadialGradient(X,Y,0,X,Y,r);
        g.addColorStop(0, i%3 ? 'rgba(0,41,27,.052)' : 'rgba(225,220,105,.067)');
        g.addColorStop(1,'rgba(45,90,31,0)');
        x.fillStyle = g; x.fillRect(X-r,Y-r,2*r,2*r);
      }
      for (let i = 0; i < 52000; i++) {
        x.fillStyle = i%2 ? 'rgba(188,214,123,.095)' : 'rgba(0,30,18,.125)';
        x.fillRect(rast()*w,rast()*h,1+rast()*1.4,1+rast()*4);
      }
      const id = x.getImageData(0, 0, w, h), d = id.data;
      for (let i = 0; i < d.length; i += 4) {
        const n = (rast() - .5) * 11;
        d[i] += n * .78; d[i+1] += n; d[i+2] += n * .48;
      }
      x.putImageData(id,0,0);
      // Direk önlerinde ve merkezde kramponlarla aşınmış çim.
      for(const [X,Y,r] of [[0,0,2.45],[-BX+1,0,3],[BX-1,0,3],[-BX+PN,0,1],[BX-PN,0,1]]){
        for(let j=0;j<1100;j++){
          const ac=rast()*6.283,u=rast()**.74*r*m;
          x.fillStyle=j%3===0?'#c6a86240':'#33281825';
          x.fillRect(cx+X*m+Math.cos(ac)*u*.74,cy+Y*m+Math.sin(ac)*u*1.55,1+rast()*4,1+rast()*2);
        }
      }
      const isik = x.createRadialGradient(cx,cy*.96,cy*.21,cx,cy,cx*1.06);
      isik.addColorStop(0,'rgba(239,235,155,.045)'); isik.addColorStop(.67,'rgba(2,35,31,.03)');
      isik.addColorStop(1,'rgba(0,20,35,.23)'); x.fillStyle=isik; x.fillRect(0,0,w,h);
      [-1, 1].forEach(s => { const g = x.createRadialGradient(cx + s * (BX - 2) * m, cy, 4, cx + s * (BX - 2) * m, cy, 5 * m); g.addColorStop(0, 'rgba(120,96,50,.34)'); g.addColorStop(1, 'rgba(120,96,50,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
      // Tribünün altındaki koyu kenar ve saha bakım şeridi.
      for(const b of [0,1,2]){
        x.strokeStyle=['#0d312b80','#0e39318f','#aecc9355'][b];x.lineWidth=[2.7,1.1,.05][b]*m;
        const mes=[2.82,3.49,1.42][b];
        x.strokeRect(cx-(BX+mes)*m,cy-(BZ+mes)*m,(BX+mes)*m*2,(BZ+mes)*m*2);
      }
      for(const s of [-1,1]){
        const par=x.createLinearGradient(0,cy+s*(BZ-6)*m,0,cy+s*(BZ+3)*m);
        par.addColorStop(0,'#081b2200');par.addColorStop(.8,'#06191b49');par.addColorStop(1,'#08192896');
        x.fillStyle=par;x.fillRect(0,cy,w,s*cy);
      }
      x.strokeStyle = 'rgba(243,250,233,.92)'; x.lineWidth = .115 * m; x.strokeRect(cx - BX * m, cy - BZ * m, BX * 2 * m, BZ * 2 * m); x.beginPath(); x.moveTo(cx, cy - BZ * m); x.lineTo(cx, cy + BZ * m); x.stroke(); x.beginPath(); x.arc(cx, cy, (ufak?3:7) * m, 0, 7); x.stroke();
      x.fillStyle = '#fff'; [0, BX - PN, PN - BX].forEach(p => { x.beginPath(); x.arc(cx + p * m, cy, .2 * m, 0, 7); x.fill(); }); const ya = Math.acos((CX - PN) / 6.4);
      [-1, 1].forEach(s => { [[CX, CZ], [ufak?2:5, KG + (ufak?1:3.6)]].forEach(k => x.strokeRect(s > 0 ? cx + (BX - k[0]) * m : cx - BX * m, cy - k[1] * m, k[0] * m, k[1] * 2 * m)); x.beginPath(); x.arc(cx + s * (BX - PN) * m, cy, (ufak?3:6.4) * m, s > 0 ? Math.PI - ya : -ya, s > 0 ? Math.PI + ya : ya); x.stroke(); [-1, 1].forEach(q => { x.beginPath(); const a = s > 0 ? (q > 0 ? Math.PI : Math.PI / 2) : (q > 0 ? -Math.PI / 2 : 0); x.arc(cx + s * BX * m, cy + q * BZ * m, m, a, a + Math.PI / 2); x.stroke(); }); });
    });
    // Yakın çekimlerde farklı yönlere yatan lifler. Uzakta mipmap ile tek renge karışır.
    const lif=tuval(512,512,x=>{
      let s=351;const r=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
      x.fillStyle='#818181';x.fillRect(0,0,512,512);x.lineWidth=1.25;
      for(let i=0;i<44000;i++){
        const u=r()*520-4,v=r()*520-4;
        x.strokeStyle=i%2?'#fff8':'#1117';x.beginPath();x.moveTo(u,v);x.lineTo(u-1+r()*3,v-1-r()*5);x.stroke();
      }
    });
    lif.encoding=T.LinearEncoding;lif.wrapS=lif.wrapT=T.RepeatWrapping;
    const zemin=mat('#fff',{map:cim});
    zemin.userData.lif=lif;
    zemin.onBeforeCompile=s=>{
      s.uniforms.lif={value:lif};
      s.fragmentShader='uniform sampler2D lif;\n'+s.fragmentShader.replace('#include <map_fragment>',
        '#include <map_fragment>\nvec2 saha=vUv*vec2('+SW.toFixed(1)+','+SH.toFixed(1)+');\n'+
        `float ip=texture2D(lif,saha*.26).r-.51;
        vec2 c=saha-vec2(${(SW*.5).toFixed(2)},${(SH*.5).toFixed(2)});
        float yak=1.-smoothstep(13.,46.,1./max(.0001,gl_FragCoord.w));
        float cimMaske=smoothstep(.012,.074,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));
        float kir=texture2D(lif,vec2(c.y,-c.x)*vec2(.047,.021)+.13).r-.51;
        float yon=sin(c.x*1.57)*.032+sin(c.y*.84)*.024;
        float asinan=1.-smoothstep(.2,1.,length(vec2((abs(c.x)-${(BX-1.58).toFixed(2)})*.36,c.y*.17)));
        vec3 ot=vec3(.95,1.06,1.025)*(1.+yon+ip*(.48+.34*yak)+kir*.30);
        ot+=vec3(.19,-.05,-.09)*asinan*(.7+kir);
        diffuseColor.rgb*=mix(vec3(1.),ot,cimMaske);`);
    };
    const yer = new T.Mesh(new T.PlaneGeometry(SW, SH),zemin); yer.rotation.x = -Math.PI / 2; yer.receiveShadow = true; yer.name = 'cim'; sc.add(yer);
    // Alçak kamera için yerel çim demetleri. Dünya koordinatında 1 metrelik
    // karolarla kayar; kamera dönerken lifler zeminde kalır. Tek çizim çağrısı.
    const yaprak=(()=>{
      let seed=339,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      const P=[],N=[],C=[],U=[],dallar=[];
      for(let i=0;i<84;i++)dallar.push([rand(),rand(),rand()*.024+.018,rand()*.027-.011,rand()*.006+.006]);
      for(let u=-7;u<7;u++) for(let v=-7;v<7;v++)for(const [a,b,h,d,w] of dallar){
        const x=u+a,z=v+b, l=h*kis((7-Math.hypot(x,z))*.54,0,1);
        if(l<.001)continue;
        P.push(x-w,0,z-w*.34,x+w,0,z+w*.34,x+d,l,z-.012);
        N.push(0,1,0,0,1,0,0,1,0);
        C.push(.74,.78,.69,.68,.73,.61,1.23,1.26,1.05);
        U.push(0,0,0,0,0,0);
      }
      const g=new T.BufferGeometry();
      for(const [a,b,n] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])g.setAttribute(a,new T.Float32BufferAttribute(b,n));
      const m=mat('#fff',{map:cim,vertexColors:true,side:T.DoubleSide});
      // İki yönden bakılan lifler aynı yukarı bakan normalle aydınlatılmalı.
      m.shadowSide=T.FrontSide;
      m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <lights_lambert_vertex>', '#include <lights_lambert_vertex>\n#ifdef DOUBLE_SIDED\n vLightBack=vLightFront;\n#endif\n').replace('#include <uv_vertex>',
        '#include <uv_vertex>\nvUv=vec2(.5)+(modelMatrix*vec4(position,1.)).xz / vec2('+SW.toFixed(1)+',-'+SH.toFixed(1)+');')};
      const mesh=new T.Mesh(g,m);mesh.visible=false;mesh.receiveShadow=true;sc.add(mesh);return mesh;
    })();
    const dis = new T.Mesh(new T.PlaneGeometry(260, 190), mat('#0d3b34')); dis.rotation.x = -Math.PI / 2; dis.position.y = -.05; sc.add(dis);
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
    // LED panoların üç yüzü aynı atlası paylaşır. Golle birlikte ilgili takımın rengine geçer.
    const ekran = tuval(2048,512,(c,w,h)=>{
      c.textAlign='center'; c.textBaseline='middle';
      for(let j=0;j<3;j++){
        const y=j*128;
        c.fillStyle=j?'#e9eff2':'#071829'; c.fillRect(0,y,w,128);
        for(let i=0;i<4;i++){
          const x=i*512;
          c.fillStyle=j?'#071829':i%2?'#ffdb78':'#72ffdc';
          for(let n=0;n<3;n++){
            c.beginPath(); c.moveTo(x+12+n*17,y+94); c.lineTo(x+31+n*17,y+34);
            c.lineTo(x+42+n*17,y+34);c.lineTo(x+23+n*17,y+94);c.fill();
          }
          c.font='900 65px Bahnschrift,Arial'; c.fillText(j?'G O L':i%2?'BABAVANCE':'TRANSFER GECESİ',x+290,y+68,385);
        }
        c.fillStyle='#ffffff88';c.fillRect(0,y+2,w,3);
        c.fillStyle='#00000029';for(let k=0;k<128;k+=4)c.fillRect(0,y+k,w,1);
      }
    });
    const pano = (w, x, z, r) => {
      const map = ekran.clone(); map.wrapS=T.RepeatWrapping;map.repeat.set(w/32,.244);map.offset.y=.753;map.needsUpdate=true;
      const p=new T.Mesh(new T.BoxGeometry(w,1.03,.15),new T.MeshBasicMaterial({map,toneMapped:false}));
      p.position.set(x,.515,z);p.rotation.y=r;sc.add(p);return p;
    };
    const panolar = [pano(BX*2+8,0,-BZ-2.6,0),pano(BZ*2+5,BX+5,0,-Math.PI/2),pano(BZ*2+5,-BX-5,0,Math.PI/2)];
    // Kumaş bayrakları tek bir geometri ve tek çizim çağrısında hareket ettir.
    const direk = new T.CylinderGeometry(.024,.032,3.3,6), kuma = [], renk = [], indeks = [], bayraklar = [];
    const sopalar = new T.InstancedMesh(direk,mat('#dbe8ee'),14);
    for(let n=0;n<14;n++){
      const yan=n>=8, takim=yan?(n-8)%2:n<4?0:1;
      const x = yan ? (takim?1:-1)*(BX+10) : (n-3.5)*10.8;
      const z = yan ? Math.floor((n-8)/2)*15-21 : -BZ-7;
      const y = 1.8+(n%3)*.16, ix=kuma.length/3;
      sopalar.setMatrixAt(n,new T.Matrix4().makeTranslation(x,y+1.3,z));
      const d=takim?-1:1;
      bayraklar.push({ix,x,y,z,d,yan,takim});
      for(let i=0;i<=9;i++) for(let j=0;j<=4;j++){
        const k=kuma.length/3;
        kuma.push(x+(yan?0:1)*d*i*.29,y+2.95-j*.34,z+(yan?1:0)*i*.29);
        renk.push(1,1,1);
        if(i&&j)indeks.push(k-6,k-5,k,k,k-1,k-6);
      }
    }
    const bg=new T.BufferGeometry();
    bg.setAttribute('position',new T.Float32BufferAttribute(kuma,3));
    bg.setAttribute('color',new T.Float32BufferAttribute(renk,3));bg.setIndex(indeks);
    const flama=new T.Mesh(bg,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
    sc.add(sopalar,flama);
    function bayrakRenk(L){
      for(const f of bayraklar) {
        const c=lin(L[f.takim].r);
        for(let i=0;i<=9;i++)for(let j=0;j<=4;j++){
          const k=f.ix+i*5+j, q=j===2?.84:.08, l=.86+.13*Math.cos(i*1.25);
          bg.attributes.color.setXYZ(k,(c.r*(1-q)+q)*l,(c.g*(1-q)+q)*l,(c.b*(1-q)+q)*l);
        }
      }
      bg.attributes.color.needsUpdate=true;
    }
    let kareSon=-1;
    function tribunKare(t,cosku,gol,L){
      if(t-kareSon<.045)return;
      kareSon=t;
      const pos=bg.attributes.position;
      for(const f of bayraklar)for(let i=1;i<=9;i++){
        const a=i*.77-t*(4.2+cosku)+f.x+f.z, gen=i/9;
        for(let j=0;j<=4;j++){
          const k=f.ix+i*5+j, w=gen*(.26+cosku*.22)*Math.sin(a+j*.2);
          pos.setXYZ(k,kuma[k*3]+(f.yan?w:0),kuma[k*3+1]+gen*(.15*Math.cos(a)-.19),kuma[k*3+2]+(f.yan?0:w));
        }
      }
      pos.needsUpdate=true;
      for(const p of panolar){
        const m=p.material;
        m.map.offset.x=(t*.025)%1;
        m.map.offset.y=gol == null ? .753 : gol===0 ? .503 : .253;
        if(gol!=null && L?.[gol]) m.color.copy(lin(L[gol].r)).lerp(beyaz,.24);
        else m.color.setRGB(1,1,1);
      }
    }
    const beyaz = new T.Color(1,1,1);
    /* tribün ve seyirci */
    const bet = mat('#101e31'), sira = 9, yerler = []; const blok = (w, x, z, r) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = r; sc.add(g); g.updateMatrixWorld(); for (let i = 0; i < sira; i++) { const b = new T.Mesh(new T.BoxGeometry(w, 1.1 + i * .95, 1.5), bet); b.position.set(0, (1.1 + i * .95) / 2, -i * 1.5); g.add(b); for (let q = -w / 2 + .6; q < w / 2 - .4; q += .98) if (Math.abs(q % 12) > .76 && Math.random() < .955) yerler.push([g.localToWorld(V3(q + (Math.random() - .5) * .3, 1.1 + i * .95, -i * 1.5)), x]); } };
    blok(BX * 2 + 12, 0, -BZ - 5.6, 0); blok(BZ * 2 + 4, BX + 8.4, 1, -Math.PI / 2); blok(BZ * 2 + 4, -BX - 8.4, 1, Math.PI / 2);
    // Köşeye açılan sıralar. Dış sıranın uzunluğu arttıkça koltuk sayısı artar.
    const koseler=new T.InstancedMesh(new T.BoxGeometry(1,1,1),bet,18);
    const tas=new T.Object3D();
    for(const yon of [-1,1])for(let i=0;i<sira;i++){
      const boy=8.2+i*1.28, h=1.1+i*.95;
      tas.position.set(yon*(BX+7.25+i*1.06),h/2,-BZ-4.25-i*1.06);
      tas.rotation.y=-yon*Math.PI/4;tas.scale.set(boy,h,1.6);tas.updateMatrix();
      koseler.setMatrixAt((yon>0?9:0)+i,tas.matrix);
      for(let q=-boy/2+.7;q<boy/2-.4;q+=.99){
        if(Math.abs(q)<.72)continue;
        yerler.push([V3(tas.position.x+q*.707,h,tas.position.z+yon*q*.707),yon]);
      }
    }
    koseler.frustumCulled=false;sc.add(koseler);
    // Kale arkasındaki saçaklar, taşıyıcı kirişler ve kesintisiz stadyum ışıkları.
    const metal=mat('#1c3549'), sacak=mat('#273f54');
    const led=tuval(512,64,x=>{
      x.fillStyle='#1b2938';x.fillRect(0,0,512,64);
      for(let i=0;i<30;i++)for(let j=0;j<3;j++){
        x.fillStyle=(i+j)%5?'#effaff':'#bfddff';x.fillRect(4+i*16,4+j*20,13,15);
      }
    });
    led.wrapS=T.RepeatWrapping;led.repeat.x=6;
    const lamba=new T.MeshBasicMaterial({map:led,toneMapped:false});
    const geceParla=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.54,map:tuval(16,128,x=>{
      const g=x.createLinearGradient(0,0,0,128);
      for(const [p,c] of [[0,'#2660a500'],[.35,'#4c97eb32'],[.5,'#8acaffb0'],[.65,'#4c97eb32'],[1,'#2660a500']])g.addColorStop(p,c);
      x.fillStyle=g;x.fillRect(0,0,16,128);
    })});
    const kiris=new T.InstancedMesh(new T.BoxGeometry(.18,.46,12),metal,42);
    let say=0;
    function cati(w,x,z,a,n){
      const grup=new T.Group();grup.position.set(x,0,z);grup.rotation.y=a;sc.add(grup);
      const koy=(g,m,y,d)=>{const p=new T.Mesh(g,m);p.position.set(0,y,d);grup.add(p);return p};
      koy(new T.BoxGeometry(w,3.6,.52),metal,11.2,-5.8);
      koy(new T.BoxGeometry(w,.34,12),sacak,13.1,.1).rotation.x=-.095;
      koy(new T.BoxGeometry(w,.24,.5),metal,12.91,5.82);
      koy(new T.PlaneGeometry(w,.62),lamba,12.48,6.03).rotation.x=.44;
      koy(new T.PlaneGeometry(w,4.1),geceParla,12.48,6.21);
      koy(new T.PlaneGeometry(w,.17),lamba,10.05,-5.3);
      grup.updateMatrixWorld(true);
      for(let i=0;i<n;i++){
        tas.position.set((i+.5)*w/n-w/2,12.76,0);tas.rotation.set(-.095,0,0);tas.scale.set(1,1,1);tas.updateMatrix();
        kiris.setMatrixAt(say++,tas.matrix.premultiply(grup.matrixWorld));
      }
    }
    cati(2*BX+16,0,-BZ-14.6,0,16);
    for(const s of [-1,1]){
      cati(2*BZ+7,s*(BX+17.5),1,-s*Math.PI/2,9);
      cati(19.6,s*(BX+13.6),-BZ-10.6,-s*Math.PI/4,4);
    }
    kiris.frustumCulled=false;sc.add(kiris);
    const by = new T.CylinderGeometry(.34, .42, .95, 6), ks = new T.SphereGeometry(.3, 7, 6), dalga = [0, 1, 2, 3].map(() => []), Mx = new T.Matrix4(); yerler.forEach((y, i) => dalga[i * 7 % 4].push(y));
    const halk = dalga.map(L => { const a = new T.InstancedMesh(by, mat('#fff'), L.length), b = new T.InstancedMesh(ks, mat(SARI), L.length); L.forEach((y, i) => { Mx.setPosition(y[0].x, y[0].y + .5, y[0].z); a.setMatrixAt(i, Mx); Mx.setPosition(y[0].x, y[0].y + 1.2, y[0].z); b.setMatrixAt(i, Mx); a.setColorAt(i, new T.Color('#fff')); }); a.frustumCulled = b.frustumCulled = false; sc.add(a, b); return { a, b, L }; });
    [[-BX - 5, -BZ - 18], [BX + 5, -BZ - 18]].forEach(p => { const d = new T.Mesh(new T.CylinderGeometry(.35, .5, 24, 8), mat('#5d7f95')); d.position.set(p[0], 12, p[1]); sc.add(d); const l = new T.Mesh(new T.BoxGeometry(6, 3, .5), new T.MeshBasicMaterial({ color: '#fffbe0' })); l.position.set(p[0], 24.5, p[1]); l.lookAt(0, 0, 0); sc.add(l); });
    // Ters açı ve kale arkası tekrarlarında kameranın bulunduğu tribünü de göster.
    // Aynı seyirci geometrileri paylaşılır. Yayın kamerası arkasındayken çizilmez.
    const yakinTribun=new T.Group();sc.add(yakinTribun);
    const onPano=pano(BX*2+9,0,BZ+2.6,Math.PI);panolar.push(onPano);yakinTribun.add(onPano);
    const merdiven=new T.InstancedMesh(new T.BoxGeometry(2*BX+12,1,1.5),bet,sira);
    for(let i=0;i<sira;i++){
      const h=1.1+i*.95;
      Mx.makeScale(1,h,1);Mx.setPosition(0,h/2,BZ+5.6+1.5*i);merdiven.setMatrixAt(i,Mx);
    }
    merdiven.frustumCulled=false;yakinTribun.add(merdiven);
    const onCati=new T.Mesh(new T.BoxGeometry(BX*2+14,.54,12),sacak);
    onCati.position.set(0,13.1,BZ+14.6);yakinTribun.add(onCati);
    const onIsik=new T.Mesh(new T.PlaneGeometry(BX*2+14,.58),lamba);
    onIsik.position.set(0,12.68,BZ+8.53);onIsik.rotation.y=Math.PI;yakinTribun.add(onIsik);
    const topluluk=halk.map(h=>['a','b'].map(ad=>{
      const m=new T.InstancedMesh(h[ad].geometry,h[ad].material,h.L.length);
      m.rotation.y=Math.PI;m.frustumCulled=false;yakinTribun.add(m);return m;
    }));
    let yenile=true;
    function tersAci(kp,kb){
      yakinTribun.visible=kb.z>kp.z-2&&kp.z<BZ+2;
      if(!yakinTribun.visible)return;
      const ton=new T.Color();
      halk.forEach((h,j)=>['a','b'].forEach((ad,n)=>{
        const m=topluluk[j][n],k=h[ad];m.position.y=k.position.y;
        if(!yenile&&m.geometry===k.geometry)return;
        m.geometry=k.geometry;let adet=0;
        h.L.forEach(([pos,t],i)=>{
          if(t!==0)return;
          k.getMatrixAt(i,Mx);m.setMatrixAt(adet,Mx);
          if(k.instanceColor){k.getColorAt(i,ton);m.setColorAt(adet,ton)}
          adet++;
        });
        m.count=adet;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
      }));
      yenile=false;
    }
    const telefon = new T.Points(new T.BufferGeometry().setFromPoints(yerler.filter((_,i)=>i%6===1).map(([v])=>v.clone().add(V3(0,1.57,.34)))),new T.PointsMaterial({color:0xdffaff,size:.18,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false}));
    telefon.visible=false;sc.add(telefon);
    return { aglar, halk, panolar, telefon, tribunKare, tersAci, bayrakRenk:L=>{yenile=true;bayrakRenk(L)},parla:geceParla,yaprak,zemin };
  }

  /* ----- sahne ----- */
  function ac(cv, kutu, geri) {   // geri: { olay(e), saat(p, parca) }
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); R.outputEncoding = T.sRGBEncoding; let oran = Math.min(devicePixelRatio || 1, 2), golgeli = true; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    const sc = new T.Scene(); sc.background = tuval(4, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b6a97'); g.addColorStop(.6, '#8ec9e8'); g.addColorStop(1, '#ffe0c2'); x.fillStyle = g; x.fillRect(0, 0, w, h); }); sc.fog = new T.Fog('#9fd0e6', 80, 170);
    sc.add(new T.HemisphereLight('#f2f8ff', '#5f8f6c', .74)); const gun = new T.DirectionalLight('#fff3dc', .95); gun.position.set(-14, 30, 22); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); const kenar = new T.DirectionalLight('#c4deff', .5); kenar.position.set(18, 16, -30); sc.add(kenar); Object.assign(gun.shadow.camera, { left: -30, right: 30, top: 24, bottom: -24, near: 5, far: 90 }); gun.shadow.normalBias=.022; gun.shadow.bias = -.00032; sc.add(gun);
    const ST = stat(sc,geri.mini), kam = new T.PerspectiveCamera(32, 1, .1, 280), kp = V3(0, 16, 36), kb = V3(0, 1, 0); let fov = 32;
    /* gerçek top deseni: 12 beşgen, 20 altıgen, aralarında dikiş */
    // Model paketi olmayan tarayıcılarda klasik maç topunu koru.
    const customBall=window.TGModel?.matchBall?.();
    const topD = customBall?.map || tuval(512, 256, (x, w, h) => { const F_1 = (1 + Math.sqrt(5)) / 2, B5 = [], B6 = [], n = v => { const q = Math.hypot(...v); return v.map(k => k / q); }; [-1, 1].forEach(a => [-1, 1].forEach(b => { B5.push(n([0, a, b * F_1]), n([a, b * F_1, 0]), n([a * F_1, 0, b])); B6.push(n([0, a / F_1, b * F_1]), n([a / F_1, b * F_1, 0]), n([a * F_1, 0, b / F_1])); [-1, 1].forEach(c => B6.push(n([a, b, c]))); })); const id = x.createImageData(w, h), d = id.data;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const t = j / h * Math.PI, p = i / w * Math.PI * 2, v = [-Math.cos(p) * Math.sin(t), Math.cos(t), Math.sin(p) * Math.sin(t)]; let m = -9, m2 = -9, bes = 0; const bak = (L, f, e) => L.forEach(c => { const q = c[0] * v[0] + c[1] * v[1] + c[2] * v[2] + e; if (q > m) { m2 = m; m = q; bes = f; } else if (q > m2) m2 = q; }); bak(B5, 1, 0); bak(B6, 0, .018); const s_ = m - m2 < .012, c = bes ? (s_ ? 60 : 26) : s_ ? 150 : 250, k = (j * w + i) * 4; d[k] = c; d[k + 1] = c + (bes ? 8 : 0); d[k + 2] = c + (bes ? 16 : 2); d[k + 3] = 255; } x.putImageData(id, 0, 0); });
    const ballMaterial=customBall||mat('#fff',{map:topD});
    const top = new T.Mesh(new T.SphereGeometry(TR + .02, 48, 32),ballMaterial);
    top.castShadow=true;top.receiveShadow=true;sc.add(top);
    const temas = tuval(64,64,(x,w,h)=>{
      const g=x.createRadialGradient(32,32,1,32,32,32);
      g.addColorStop(0,'rgba(4,18,13,.93)');g.addColorStop(.46,'rgba(4,18,13,.52)');g.addColorStop(1,'rgba(4,18,13,0)');
      x.fillStyle=g;x.fillRect(0,0,w,h);
    });
    const tg = new T.Mesh(new T.PlaneGeometry(.88,.88), new T.MeshBasicMaterial({ map:temas, transparent: true, opacity: .52, depthWrite: false })); tg.rotation.x = -Math.PI / 2; tg.position.y = .025; sc.add(tg);
    // 14 oyuncunun kramponları ve yere inen kalecinin gövdesi tek çizim çağrısında.
    const basma=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
      new T.MeshBasicMaterial({map:temas,transparent:true,depthWrite:false,opacity:.51}),14*4);
    basma.frustumCulled=false;basma.count=0;basma.instanceMatrix.setUsage(T.DynamicDrawUsage);
    sc.add(basma);
    // Sadece oyuncu veya direk tarafından örtülen piksellerde yarı saydam top.
    // Aynı geometri, derinlik tamponuna yazmadan bir kez daha çizilir.
    const siluet=new T.Mesh(top.geometry,new T.MeshBasicMaterial({
      map:topD,transparent:true,depthFunc:T.GreaterDepth,depthWrite:false,
      toneMapped:false,opacity:.69,color:0xffedbb
    }));
    siluet.renderOrder=8;top.add(siluet);
    // Yüksek topun tam altına ince, kesik iki yay koy. Sıçrama tahmini yapılmaz.
    const izDoku=tuval(128,128,x=>{
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2;
        x.beginPath();x.arc(64,64,51,a+.1,a+1.47);
        x.lineWidth=12;x.strokeStyle='#071e25c0';x.stroke();
        x.lineWidth=6;x.strokeStyle='#fff4bc';x.stroke();
      }
    });
    const yuksekTop=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
      map:izDoku,transparent:true,depthWrite:false,toneMapped:false
    }));
    yuksekTop.rotation.x=-Math.PI/2;
    yuksekTop.visible=false;sc.add(yuksekTop);
    const bakis=V3(), bosluk=V3(), onceki=V3();
    function topTakip(dt,aktif){
      const uzak=kam.position.distanceTo(top.position), yuk=Math.max(0,top.position.y-TR);
      const piksel=2*uzak*Math.tan(kam.fov*Math.PI/360)/Math.max(1,kutu.clientHeight);
      // Geniş açıda topu seçilebilir tut. Fizik ve yakın planlardaki boyutu sabit.
      top.scale.setScalar(aktif?kis(piksel*6.4/(TR+.02),1,1.24):1);
      siluet.visible=aktif;
      yuksekTop.visible=aktif&&yuk>.64&&Math.abs(top.position.x)<BX&&Math.abs(top.position.z)<BZ;
      if(yuksekTop.visible){
        yuksekTop.position.set(top.position.x,.037,top.position.z);
        yuksekTop.material.opacity=.84*yum((yuk-.64)/.87);
        yuksekTop.scale.setScalar(1.02+.42*yum(yuk/4));
      }
      // Üstteki skor ve alt kontrol paneli arasında güvenli kadraj.
      if(!aktif||dene||mod!=='yayin'){
        bosluk.set(0,0,0);onceki.copy(top.position);return;
      }
      if(onceki.distanceToSquared(top.position)>49)bosluk.set(0,0,0);
      onceki.copy(top.position);
      bakis.copy(top.position).project(kam);
      if(bakis.z<1&&bakis.z>0){
        const x=bakis.x,y=bakis.y;
        bakis.x=kis(x,-.65,.65);bakis.y=kis(y,-.44,.54);
        if(x!==bakis.x||y!==bakis.y){
          bakis.unproject(kam).sub(top.position).multiplyScalar(-1).clampLength(0,7);
        }else bakis.set(0,0,0);
        bosluk.lerp(bakis,1-Math.exp(-dt*(bakis.lengthSq()>bosluk.lengthSq()?17:7)));
        if(bosluk.lengthSq()>.0001){
          kam.lookAt(bakis.copy(kb).add(bosluk));
          kam.updateMatrixWorld();
        }
      }
    }
    const izler = [0, 1, 2, 3, 4, 5].map(i => { const m = new T.Mesh(new T.SphereGeometry(.2 - i * .022, 10, 8), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .32 - i * .045, depthWrite: false })); m.visible = false; sc.add(m); return m; }), izP = [];
    const katman = document.createElement('div'); katman.className = 'mgadlar'; kutu.append(katman); let etk = [], konSon = null;
    let pcKam = null, pcKare = null, F = [], hk = null, B = null, tkm = null, su = 0, son = 0, raf = 0, kapali = false, cosku = 0, kes = true, mod = 'yayin', sev = null, bekle = null, kKal = 0, yavas = 0, serb = null, drama = null, sonSut = -1, hkH = null, topH = V3(0, 0, 0), topV = V3(0, 0, 0), sahip = -1, benim = 0, C_ = 3;
    /* hava durumu */
    const AYDIN = sc.children.find(o => o.isHemisphereLight), GOK = sc.background, SIS = sc.fog; let yagis = null, hvTip = '';
    const geceGok=tuval(4,256,(x,w,h)=>{
      const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#040f24');g.addColorStop(.66,'#183960');g.addColorStop(1,'#6f88aa');x.fillStyle=g;x.fillRect(0,0,w,h);
    });
    function hava(tip) {
      if (tip === hvTip) return; hvTip = tip; if (yagis) { sc.remove(yagis); yagis.geometry.dispose(); yagis.material.dispose(); yagis = null; }
      const gece = tip === 'gece', sis = tip === 'sis', kar = tip === 'kar', yag = tip === 'yagmur';
      ST.parla.opacity=gece?.66:.21;ST.telefon.visible=gece;sc.background = gece ? geceGok : sis ? new T.Color('#c4d3d8') : yag ? new T.Color('#6f8b9c') : kar ? new T.Color('#b9cddc') : GOK;
      sc.fog = sis ? new T.Fog('#b7c6cf', 38, 98) : yag ? new T.Fog('#8aa3b1', 50, 130) : gece ? new T.Fog('#0c1a33', 80, 170) : kar ? new T.Fog('#c3d6e3', 60, 140) : SIS;
      AYDIN.intensity = gece ? .55 : yag || sis ? .69 : .78; gun.intensity = gece ? .75 : yag || sis ? .55 : .95; gun.color.set(gece ? '#cfe0ff' : '#fff3dc');
      kenar.intensity = gece ? .8 : yag || sis ? .37 : .5;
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
    function patla(x, y, z, renkler, n, hiz, o) { n = Math.ceil(n * .3);
      o = o || {}; for (let i = 0; i < n; i++) { if (parcalar.length > 240) break; const m = new T.Mesh(pg, new T.MeshBasicMaterial({ color: renkler[i % renkler.length], side: 2, transparent: true, depthWrite: false })), a = Math.random() * 6.283, h = hiz * (.35 + Math.random() * .65); m.position.set(x, y, z); m.scale.setScalar((o.boy || .16) * (.6 + Math.random() * .8)); if(renkler===CIMR){m.scale.x*=.54;m.scale.y*=1.29;} sc.add(m); parcalar.push({ m, vx: Math.cos(a) * h+(o.dx||0), vy: (o.yukari == null ? 1 : o.yukari) * hiz * (.25 + Math.random() * .75), vz: Math.sin(a) * h+(o.dz||0), t: 0, om: (o.sure || .8) * (.7 + Math.random() * .6), g: o.g == null ? 9 : o.g }); }
    }
    function parcaKare(dt) { for (let i = parcalar.length - 1; i >= 0; i--) { const q = parcalar[i]; q.t += dt; if (q.t > q.om) { sc.remove(q.m); q.m.material.dispose(); parcalar.splice(i, 1); continue; } q.vy -= q.g * dt; q.m.position.x += q.vx * dt; q.m.position.y = Math.max(.05, q.m.position.y + q.vy * dt); q.m.position.z += q.vz * dt; q.m.rotation.x += dt * 7; q.m.rotation.y += dt * 9; q.m.material.opacity = Math.min(1, (1 - q.t / q.om) * 2.2); } }
    const yazilar = [];
    function yazUc(metin, f, cls) { return; if (yazilar.length && yazilar[yazilar.length - 1].t < .9) return; yazilar.splice(0).forEach(q => q.d.remove()); const d = document.createElement('span'); d.className = 'mgfx ' + (cls || ''); d.textContent = metin; katman.append(d); yazilar.push({ d, f, t: 0 }); }
    function yaziKare(dt) { rozetKare(dt); for (let i = yazilar.length - 1; i >= 0; i--) { const q = yazilar[i]; q.t += dt; if (q.t > 1.9 || !q.d.isConnected) { q.d.remove(); yazilar.splice(i, 1); continue; } pr.set(q.f.pos.x, 3.3 + Math.min(.5, q.t * .7), q.f.pos.z).project(kam); q.d.style.transform = 'translate(' + ((pr.x + 1) / 2 * kutu.clientWidth).toFixed(1) + 'px,' + ((1 - pr.y) / 2 * kutu.clientHeight - (rozetler.has(q.f) ? 80 : 0)).toFixed(1) + 'px) translate(-50%,-100%) scale(' + Math.min(1, .5 + q.t * 4) + ')'; q.d.style.opacity = Math.min(1, (1.9 - q.t) * 3); } }
    let izRenk = '#ffffff';
    const izBoya = (c, sure_) => { izRenk = c; izler.forEach((m, i) => { m.material.color.set(c); m.material.opacity = (c === '#ffffff' ? .13 : .24) - i * (c === '#ffffff' ? .02 : .036); m.scale.setScalar(c === '#ffffff' ? .8 : .95); }); izP.length = 0; izAc = sure_; };
    /* taktik ve diziliş sahada görünür: üstte takım rozetleri, renkli savunma hattı, ayak halkaları */
    let tkD = null, tkAnahtar = ['', ''], tkFlas = [0, 0]; const tkHat = [], tkHalka = [];
    function taktik(L) {
      tkD = L; let pano = katman.querySelector('.mgtkp'); if (!pano) { pano = document.createElement('div'); pano.className = 'mgtkp'; katman.append(pano); }
      const imza = L.map(q => q.ikon + q.ad + q.dz + q.renk + q.takim).join('|'); if (pano.dataset.i !== imza) { pano.dataset.i = imza; pano.textContent = ''; L.forEach(q => { const d = document.createElement('span'); d.style.setProperty('--r', q.renk); if (q.tk === 'olum') d.className = 'olum'; d.textContent = q.ikon + ' ' + q.ad + (q.dz ? ' · ' + q.dz : ''); pano.append(d); }); }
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
      altinL.splice(0).forEach(altinSil); rozetSil();
      window.TGModel?.clear(F); F.concat(hk ? [hk] : []).forEach(f => { sc.remove(f.kok); Object.values(f.m).forEach(m => { if (m.map && m !== f.m.yuz) m.map.dispose(); m.dispose(); }); }); tkm = L; benim = ben_ > 0 ? 1 : 0; F = [];
      L.forEach((t, ti) => t.k.forEach((o, i) => { const f = figurYap(o, t.r, i === 0, false, t.f); f.takim = ti; f.yuva = i; f.golge.visible = true; f.dy = ti ? -1 : 1; sc.add(f.kok); F.push(f); f.toz = (p,n) => {
        if(azalt.matches||!f.kok.visible)return;
        const ayak=Math.sin(f.kareT*18)>0?.135:-.135;
        const x=p.x+Math.cos(f.kok.rotation.y)*ayak,z=p.z-Math.sin(f.kok.rotation.y)*ayak;
        patla(x,.046,z,CIMR,n*2,1+n*.36,{sure:.34,boy:.047,yukari:.86,dx:-f.hiz.x*.19,dz:-f.hiz.z*.19});
      }; })); katman.textContent = ''; etk = F.map(f => { const d = document.createElement('span'); d.className = 'mgad'; d.style.setProperty('--t', tkm[f.takim].r); d.style.setProperty('--y', parlak(tkm[f.takim].r) > .5 ? '#10242a' : '#fff'); const b = document.createElement('b'); b.textContent = kitle(f.o.p[0]); if (f.o.p[6]) { const r = document.createElement('em'); r.textContent = f.o.p[6]; if (f.o.p[6] >= 86) r.className = 'yildiz'; b.prepend(r); } const k = document.createElement('span'); k.className = 'kon'; const i = document.createElement('i'); k.append(i); d.append(b, k); const tz = window.tarzlar ? tarzlar(f.o.p).filter(q => q.altin).slice(0, 1) : []; if (tz.length) { const r = document.createElement('span'); r.className = 'mgtz'; tz.forEach(q => { const h = document.createElement('i'); const sv = window.tarzSimge && tarzSimge(q.k); if (sv) h.append(sv); else h.textContent = q.simge || '★'; h.title = q.ad; if (q.altin) h.className = 'alt'; r.append(h); }); d.append(r); } katman.append(d); return { d, bar: i, kon: -1, acik: null }; }); hk = figurYap({ p: ['Hakem', '', '', 'DF'], no: 3 }, '#23292e', false, true); hk.golge.visible = true; hk.pos.set(-4, 0, 7); sc.add(hk.kok);
      ST.bayrakRenk(L); const rr = L.map(t => lin(t.r)), b = lin('#e8eef2'); ST.halk.forEach(h => { h.L.forEach((y, i) => { const v = Math.random(), t = y[1] ? (y[1] < 0 ? 0 : 1) : y[0].x < 0 ? 0 : 1; h.a.setColorAt(i, v < .68 ? rr[t] : v < .84 ? b : rr[1 - t]); }); h.a.instanceColor.needsUpdate = true; }); kes = true; sev = null; bekle = null; kKal = 0; serb = null; bit = null; golB = null; rp = null; drama = null; sonParca = null;
    }
    /* bant: { L: [parça], p: oynatma anı, e: işlenen olay anı } */
    function bant(b, sure_) { aks=null;fx.width=1;B = b; C_ = sure_ || 3; if (sev) sevBit(); sev = golB = rp = null; kes = true; F.forEach(f => { f.an = []; f.poz = null; f.zip = 0; f.gizli = 0; f.sak = 0; f.cok = 0; }); if (!B.L.length) return; const s = B.L[B.L.length - 1]; if (B.p == null) { B.p = B.L[0].t; B.e = B.p - .01; } else if (s.s - B.p > 3.2) { B.p = Math.max(s.t, s.s - 1.4); B.e = B.p; } B.L.forEach(animEkle); }
    function parca(c) { if (B.p == null) { B.p = c.t; B.e = c.t - .01; } animEkle(c); }
    const SURE = { mud: [.2, .34], blok: [.16, .3], omuz: [.05, .7], kon: [.16, .3], dok: [.13, .13], kay: [0, 1.15] };
    // Şut ele çarpıp kesildiğinde önceden planlanmış kurtarış olayı bantta
    // kalabilir. Yalnız doğrulanabilen, kaleye ulaşmayan pozların uçuşunu atla.
    function kesilenSut(e) {
      if(e.tip!=='dal'||!B?.L||!Number.isFinite(e.sr))return false;
      const hit=e.t+e.sr;
      let last=-Infinity,stop=-Infinity,frame=null;
      for(const c of B.L){
        if(c.s<e.t-1.5||c.t>hit)continue;
        for(const o of c.ol){
          if(o.t>hit)continue;
          if(o.tip==='sut'||o.tip==='kafa')last=Math.max(last,o.t);
          if(o.tip==='el'||o.tip==='blok')stop=Math.max(stop,o.t);
        }
        if(hit<=c.s)frame=c.f[Math.min(c.f.length-1,Math.round((hit-c.t)*HZ))];
      }
      const i=4+3*e.i;
      return !!frame&&stop>=e.t-.9&&stop>last&&Math.hypot(frame[0]-frame[i],frame[2]-frame[i+1])>480;
    }
    function animEkle(c) {
      c.ol.forEach(e => { if (e.im && F[e.i]) imzaL.push({ t: e.t - (e.tip === 'kafa' ? .5 : e.tip === 'sut' ? .3 : .1), e }); const f = F[e.i], t = e.t, ek = (g, tip, o, a, b) => { if (!g) return; g.an.push(Object.assign({ tip, t, bas: t - o, son: t + a, on: 1 }, b)); g.an.sort((x, y) => x.t - y.t); }, s = SURE[e.tip];
        if (kesilenSut(e)) return;
        if (e.tip === 'pas' && (e.tur === 'uzuntac' || e.tur === 'kisatac')) ek(f, 'tacat', .85, .5, { on: 4 });
        else if (e.tip === 'pas' || e.tip === 'sut' && !e.kafa) { const L = c.f, i = Math.min(L.length - 1, Math.max(0, Math.ceil((t - c.t) * HZ))), n = Math.min(L.length - 1, i + 2), g = e.tip === 'sut' ? (e.tur === 'asirtma' ? .7 : 1.15) : e.tur === 'degaj' || e.uz || e.tur === 'orta' || e.tur === 'korner' ? 1 : .55; let dx = L[n][0] / 100 - e.b[0], dz = L[n][2] / 100 - e.b[2]; if(B.canli&&Number.isFinite(e.yon)){dx=Math.cos(e.yon);dz=Math.sin(e.yon)}
          if (Math.hypot(dx, dz) < .05) { dx = Math.cos(L[i][4 + e.i * 3 + 2] / 57.3); dz = Math.sin(L[i][4 + e.i * 3 + 2] / 57.3); } const rov = e.tur === 'rovesata';
          const hiz=Math.hypot(dx,dz)||1, ileriX=dx/hiz,ileriZ=dz/hiz;
          const ii=kis((t-c.t)*HZ,0,L.length-1),j=Math.floor(ii),sira=4+e.i*3;
          const px=kar_(L[j][sira],L[i][sira],ii-j)*.01,pz=kar_(L[j][sira+1],L[i][sira+1],ii-j)*.01;
          const yan=(e.b[0]-px)*ileriZ-(e.b[2]-pz)*ileriX;
          const taraf=yan>=0?1:-1;
          // Temas anındaki kalçadan hesaplanan sabit destek noktası.
          const esneme=kis(Math.abs(yan)-.23,0,.68)*.52;
          const ayakX=px+ileriX*.14+ileriZ*taraf*(esneme-.14);
          const ayakZ=pz+ileriZ*.14-ileriX*taraf*(esneme-.14);
          ek(f, 'vur', rov ? .42 : .34, rov ? 1.4 : .5, { on: rov ? 5 : 3, rov, b:e.b, g, ayakX,ayakZ, vb:taraf>0?1:0, tur:e.tur, sut:e.tip==='sut', aci: Math.atan2(dx, dz), el: e.tur === 'el', ic:g<.8||e.tur==='plase', rab: e.tur === 'rabona' }); }
        else if (e.tip === 'kafa') { ek(f, 'kafa', e.im ? .44 : .36, e.im ? .4 : .34, { on: 4, y: e.b[1], b:e.b }); if (e.rk >= 0) ek(F[e.rk], 'kafa', .24, .26, { on: 3, y: Math.min(1.95, e.b[1] - (e.im ? .55 : .3)) }); } else if (e.tip === 'cal') {
          const T_ = e.T || .5, vt = T_ * (window.MOTOR.CAL[e.tur] || { vur: .7 }).vur, g = F[e.k], ac_ = (e.ac || 0) / 57.3, yn = e.yan || 1, wx = Math.sin(ac_) * yn, wz = -Math.cos(ac_) * yn; const kayip=e.ok===0||e.ok===false;
          ek(f, 'cal', 0, kayip?vt+.25:T_, { on: 3, tur: e.tur, yan: yn, T: T_, cift: e.cift, kayip });
          if (g && e.ok) { g.an.push({ tip: 'yem', t, bas: t, son: t + vt, on: 2, T: vt, wx, wz }, { tip: 'sasir', t: t + vt, bas: t + vt, son: t + vt + { ters: .68, sende: .98, dus: 1.65, kay: 1.3 }[e.sv || 'ters'], on: 3, sv: e.sv || 'ters', wx, wz }); g.an.sort((x, y) => x.t - y.t); } }
        else if (e.tip === 'omuz') { const g = F[e.k]; ek(f, 'omuz', ...s, { k: g, gec: 0 }); ek(g, 'omuz', ...s, { k: f, gec: e.ok }); } else if (e.tip === 'el') { ek(f, 'elle', .3, 1.3, { on: 5, yn: e.b && f && e.b[2] > f.pos.z ? 1 : -1 }); ek(F[e.k], 'eyvah', -.35, 1.9, { on: 2 }); } else if (e.tip === 'dalis') { if (!e.ok) ek(f, 'dus', 0, 1.5, { on: 5 }); } else if (e.tip === 'an' && e.tur === 'iska') ek(f, 'sasir', 0, .7, { on: 3, sv: 'sende', wx: f ? Math.sin(f.kok.rotation.y + 1.6) : 1, wz: f ? Math.cos(f.kok.rotation.y + 1.6) : 0 }); else if (e.tip === 'kon') { if (e.tur !== 'sek') ek(f, 'kon', ...s, { b: e.b, tur: e.tur }); }
        else if (s) ek(f, e.tip, ...s, { b: e.b, on: e.tip === 'kay' ? 4 : e.tip === 'dok' ? 0 : 2 });
        else if (e.tip === 'komik' && e.tur !== 'sektirdi') ek(f, 'dus', 0, 1.3, { on: 5 }); else if (e.tip === 'faul') { const g = F[e.k]; ek(g, 'dus', -.05, 1.6, { on: 5 }); } else if (e.tip === 'dal') ek(f, 'dal', .16, e.sr + (['alcak', 'orta', 'yuksek', 'kapan'].includes(e.tur) ? e.kalk + .72 : e.tut ? .8 : .66), { on: 6, e }); else if (e.tip === 'kurt') { if ((e.sakin || e.yum) && e.b && e.b[1] > 1.5) ek(f, 'cik', .34, e.yum ? .45 : .32, { on: 4, y: e.b[1], tut: !e.yum }); else ek(f, 'tut', .12, .3, { on: 1 }); } else if (e.tip === 'yalpa') { if (e.dus) ek(f, 'dus', -.04, (e.sn || 1.3) + .15, { on: 5, uz: (e.sn || 1.3) - .5 }); else ek(f, 'sasir', 0, (e.sn || .4) + .35, { on: 3, sv: 'sende', wx: e.wx, wz: e.wz }); } });
    }
    const parcaBul = p => { const L = B.L; for (let i = L.length - 1; i >= 0; i--) if (p >= L[i].t - 1e-6) return i; return 0; };
    const kareAl = (ci, i) => { const c = B.L[ci], n = c.f.length; if (i < 0) { const o = B.L[ci - 1]; return c.kes || !o ? c.f[0] : o.f[Math.max(0, o.f.length - 1 + i)]; } if (i >= n) { const s = B.L[ci + 1]; return !s || s.kes ? c.f[n - 1] : s.f[Math.min(s.f.length - 1, i - n + 1)]; } return c.f[i]; };
    const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), crv = (a, b, c, d, t) => .5 * ((c - a) + 2 * (2 * a - 5 * b + 4 * c - d) * t + 3 * (3 * b - a - 3 * c + d) * t * t);
    let sonParca = null, golB = null, rp = null;
    /* tarz halkaları: altın geniş ve parlak, gümüş ince. Imza anında kamera topçuya iner, zaman yavaşlar */
    const imzaL = [], halkaL = [], HG = new THREE.RingGeometry(.86, 1, 48), HI = new THREE.RingGeometry(.94, 1, 40);
    /* altın tarz: yerde dönen güneş, topçuyu saran ışık sütunu, yükselen kıvılcımlar ve formada sıcak parıltı. Yavaş gelir, yavaş söner; yanıp sönmez */
    const isinT = tuval(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.translate(128, 128); for (let i = 0; i < 14; i++) { x.rotate(Math.PI / 7); const g = x.createLinearGradient(0, 0, 0, -126); g.addColorStop(0, 'rgba(255,196,40,1)'); g.addColorStop(.6, 'rgba(255,184,28,.8)'); g.addColorStop(1, 'rgba(255,170,20,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(-5, 0); x.lineTo(-15, -126); x.lineTo(15, -126); x.lineTo(5, 0); x.fill(); } const g = x.createRadialGradient(0, 0, 4, 0, 0, 70); g.addColorStop(0, 'rgba(255,214,84,.9)'); g.addColorStop(1, 'rgba(255,190,40,0)'); x.fillStyle = g; x.fillRect(-128, -128, 256, 256); }), sutunT = tuval(4, 128, (x, w, h) => { x.clearRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,200,60,0)'); g.addColorStop(.55, 'rgba(255,200,60,.42)'); g.addColorStop(1, 'rgba(255,196,48,.95)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const altinL = [], ALG = [new THREE.PlaneGeometry(5.6, 5.6), new THREE.CylinderGeometry(.95, .7, 4.4, 20, 1, true), new THREE.TetrahedronGeometry(.11), new THREE.TorusGeometry(1, .055, 8, 40)];
    function altinBasla(f, sn, hava) {
      const e = altinL.find(q => q.f === f); if (e) { e.sn = Math.max(e.sn, e.t + sn); if (hava && !e.hv) halkaHava(e, hava); return; } const o = { transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }, g = new THREE.Group(), y = new THREE.Mesh(ALG[0], new THREE.MeshBasicMaterial(Object.assign({ map: isinT }, o))), s = new THREE.Mesh(ALG[1], new THREE.MeshBasicMaterial(Object.assign({ map: sutunT }, o, { side: THREE.BackSide }))), K = [];
      y.rotation.x = -Math.PI / 2; y.position.y = .07; s.position.y = 2.2; g.add(y, s); for (let i = 0; i < 16; i++) { const k = new THREE.Mesh(ALG[2], new THREE.MeshBasicMaterial({ color: i % 3 ? 0xffc22e : 0xfff0b0, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); g.add(k); K.push(k); } sc.add(g); const q = { f, t: 0, sn, g, y, s, K, m: [f.m.forma, f.m.yen, f.m.sort].filter(m => m && m.emissive) }; q.e0 = q.m.map(m => m.emissive.getHex()); altinL.push(q); if (hava) halkaHava(q, hava);
    }
    function halkaHava(q, y) { q.hv = new THREE.Mesh(ALG[3], new THREE.MeshBasicMaterial({ color: 0xffc62e, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); q.hv.rotation.x = Math.PI / 2; q.hv.position.y = y; q.ht = q.t; q.g.add(q.hv); }
    function altinSil(q) { sc.remove(q.g); q.g.traverse(m => { if (m.material) m.material.dispose(); }); q.m.forEach((m, i) => m.emissive.setHex(q.e0[i])); }
    function altinKare(dt) { for (let i = altinL.length - 1; i >= 0; i--) { const q = altinL[i]; q.t += dt; if (q.t > q.sn || !q.f.kok.parent) { altinSil(q); altinL.splice(i, 1); continue; } const a = yum(q.t / .28) * yum((q.sn - q.t) / .9), p = q.f.pos; q.g.visible = !q.f.gizli; q.g.position.set(p.x, 0, p.z); q.y.rotation.z = q.t * .55; q.y.scale.setScalar(.55 + .45 * yum(q.t / .5)); q.y.material.opacity = .95 * a; q.s.material.opacity = .85 * a * (1 - .45 * yum((q.t - .6) / 1)); q.s.scale.set(1 + q.t * .12, .35 + .65 * yum(q.t / .45), 1 + q.t * .12); q.s.position.y = 2.2 * q.s.scale.y;
      q.K.forEach((k, n) => { const u = (q.t * .55 + n / 16) % 1, w = n * 2.4 + q.t * 1.7, r = .95 - u * .4; k.position.set(Math.cos(w) * r, .15 + u * 3.1, Math.sin(w) * r); k.rotation.set(w, w * 1.3, 0); k.scale.setScalar(1.25 - u * .7); k.material.opacity = a * Math.min(1, u * 6) * (1 - u); }); q.m.forEach(m => m.emissive.setRGB(.2 * a, .12 * a, .01 * a)); if (q.hv) { const u = kis((q.t - q.ht) / 1.1, 0, 1); q.hv.scale.setScalar(.35 + 2.5 * (1 - Math.pow(1 - u, 3))); q.hv.material.opacity = .9 * (1 - u); } } }
    /* oyun tarzı rozeti: kullanan topçunun başının üstünde yanar ve onu izler. Topçu başına tek rozet */
    const rozetler = new Map();
    function rozet(f, T_, k_, altin) { if (!altin) return;
      let q = rozetler.get(f); if (q && q.d.isConnected && q.altin && !altin && q.t < 1.8) return;
      if (q) q.d.remove();
      const d = document.createElement('div'), ic = document.createElement('div'), elmas = document.createElement('i'), ad = document.createElement('b');
      d.className = 'mgrz' + (altin ? ' alt' : ''); ic.className = 'mgrzi'; ad.textContent = T_[1];
      const sv = window.tarzSimge && tarzSimge(k_), sim = document.createElement('span'); if (sv) sim.append(sv); else sim.textContent = T_[0]; elmas.append(sim); ic.append(elmas, ad);
      if (altin) for (let i = 0; i < 12; i++) { const p = document.createElement('s'); p.style.setProperty('--a', i * 30 + 'deg'); p.style.setProperty('--u', (i % 2 ? 46 : 66) + 'px'); p.style.animationDelay = (i % 3) * .07 + 's'; ic.append(p); }
      d.append(ic); katman.append(d); rozetler.set(f, { d, t: 0, altin });
      const n = F.indexOf(f), e = etk && etk[n] && etk[n].d; if (altin && e) { e.classList.add('parla'); setTimeout(() => e.classList.remove('parla'), 2500); }
    }
    function rozetSil() { rozetler.forEach(q => q.d.remove()); rozetler.clear(); }
    function rozetKare(dt) {
      rozetler.forEach((q, f) => {
        q.t += dt; if (q.t > 2.5 || !q.d.isConnected) { q.d.remove(); rozetler.delete(f); return; }
        pr.set(f.pos.x, 2.15 * f.boy, f.pos.z).project(kam);
        const w = kutu.clientWidth, h = kutu.clientHeight, x = kis((pr.x + 1) / 2 * w, 60, w - 60), y = kis((1 - pr.y) / 2 * h - 24, 96, h - 8);
        q.d.style.display = f.gizli || pr.z > 1 ? 'none' : '';
        q.d.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-100%) scale(' + kis(w / 900, .72, 1.15).toFixed(2) + ')';
        q.d.style.opacity = Math.min(1, (2.5 - q.t) * 3);
      });
    }
    function tarzHalka(f, altin, sn) { if (altin) altinBasla(f, sn + .5); const n = altin ? 3 : 1; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(altin ? HG : HI, new THREE.MeshBasicMaterial({ color: altin ? 0xffc93c : 0xe6eef5, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; sc.add(m); halkaL.push({ m, f, t: -i * .28, sn, altin, sabit: i === 0 }); } }
    function halkaKare(dt) { for (let i = halkaL.length - 1; i >= 0; i--) { const q = halkaL[i]; q.t += dt; if (q.t > q.sn) { sc.remove(q.m); q.m.material.dispose(); halkaL.splice(i, 1); continue; } const u = Math.max(0, q.t / q.sn); q.m.position.set(q.f.pos.x, .05 + i * .002, q.f.pos.z); q.m.scale.setScalar(q.sabit ? (q.altin ? 1.15 : .95) * Math.min(1, .4 + u * 5) : 1 + u * 2.6); q.m.material.opacity = q.t < 0 ? 0 : (q.sabit ? Math.min(1, (1 - u) * 3) : 1 - u) * (q.altin ? .95 : .8); } }
    function imzaBasla(e) { const f = F[e.i]; if (!f || seriM || bekle) return; const kf = e.tip === 'kafa'; yavas = Math.max(yavas, kf ? 1.35 : e.tip === 'sut' ? .95 : .7); drama = { t: kf ? 1.9 : 1.6, tip: 'imza', kim: f, d: f.pos.x < topH.x ? 1 : -1, sut: e.tip === 'sut' }; e.basladi = 1; tarzHalka(f, 1, 2.4); if (kf) altinBasla(f, 2.9, Math.max(1.7, e.b[1])); if (kf) patla(f.pos.x, .1, f.pos.z, ['#ffc93c', '#fff1b8'], 22, 2.2, { sure: .9, boy: .11, yukari: 2.6, g: 1 }); }
    // Bantta bir fizik adımı ileri kaydedilen topu, pas/şutun kesin
    // temas anında krampona getir. 100 ms içinde özgün yola geri dön.
    function vurusTemasi(ci,p){
      for(let j=Math.max(0,ci-1);j<=Math.min(ci+1,B.L.length-1);j++){
        const par=B.L[j];
        if((j<ci&&B.L[ci].kes)||(j>ci&&par.kes))continue;
        for(const o of par.ol){
          if((o.tip!=='sut'&&o.tip!=='pas')||!o.b||o.kafa||o.tur==='el'||o.tur==='uzuntac'||o.tur==='kisatac')continue;
          const t=p-o.t;
          if(t<-.04||t>.1)continue;
          const ii=(o.t-par.t)*HZ, n=Math.floor(ii+1e-6),k=ii-n;
          const a=kareAl(j,n),b=kareAl(j,n+1);
          const fade=t<0?yum((t+.04)/.04):1-yum(t/.1);
          for(let axis=0;axis<3;axis++){
            const fark=o.b[axis]-kar_(a[axis],b[axis],k)*.01;
            topH.setComponent(axis,topH.getComponent(axis)+kis(fark,-.95,.95)*fade);
          }
          topH.y=Math.max(TR,topH.y);return;
        }
      }
    }
    function yerlestir(p, dt, hareketli) {   // p anındaki kareyi sahaya koy
      const ci = parcaBul(p), c = B.L[ci], s = B.L[B.L.length - 1], x = kis((p - c.t) * HZ, 0, c.f.length - 1), i = Math.min(Math.floor(x), Math.max(0, c.f.length - 2)), u = c.f.length > 1 ? x - i : 0, a = kareAl(ci, i - 1), b = kareAl(ci, i), d = kareAl(ci, i + 1), e = kareAl(ci, i + 2), dur = p >= s.s - .001;
      topV.set((d[0] - b[0]) * HZ / 100, (d[1] - b[1]) * HZ / 100, (d[2] - b[2]) * HZ / 100); topH.set((b[0] + (d[0] - b[0]) * u) / 100, (b[1] + (d[1] - b[1]) * u) / 100, (b[2] + (d[2] - b[2]) * u) / 100); sahip = b[3]; vurusTemasi(ci,p);
      F.forEach((f, n) => { const q = 4 + n * 3; f.pos.set(cr(a[q], b[q], d[q], e[q], u) / 100, 0, cr(a[q + 1], b[q + 1], d[q + 1], e[q + 1], u) / 100); if (dur) f.hiz.multiplyScalar(Math.exp(-dt * 6)); else { // Gövde hızını konumu çizen aynı eğrinin teğetinden al.
        // Üç karelik ortalama, dur-kalk ve dar çalımda adımı geride bırakıyordu.
        const vx=crv(a[q],b[q],d[q],e[q],u)*HZ*.01,vz=crv(a[q+1],b[q+1],d[q+1],e[q+1],u)*HZ*.01;
        const sert=Math.hypot(vx-f.hiz.x,vz-f.hiz.z);
        const k=kes?1:1-Math.exp(-dt*(16+Math.min(13,sert*3)));
        f.hiz.x+=(vx-f.hiz.x)*k; f.hiz.z+=(vz-f.hiz.z)*k; } let da = d[q + 2] - b[q + 2]; if (da > 180) da -= 360; if (da < -180) da += 360; f.yon = Math.PI / 2 - (b[q + 2] + da * u) / 57.3; f.elde = f.kaleci && sahip === n && topH.y > .4; f.gizli = Math.abs(f.pos.z) > BZ + 1.8; if (kes) { f.kok.rotation.y = f.yon; f.one = f.egim = 0; f.ilkH = 1; f.ay = null; f.hiz.set((e[q] - a[q]) / 3 * HZ / 100, 0, (e[q + 1] - a[q + 1]) / 3 * HZ / 100); } });
      if (dur) topV.set(0, 0, 0); top.position.copy(topH); return [c, ci, dur];
    }
    function oynat(dt) {
      if(B?.canli&&B.donuk)return;   // bandı ilerlet, oyuncuları ve topu yerleştir
      if (!B || B.p == null || !B.L.length) return; const s = B.L[B.L.length - 1]; let lag = (s.s - B.p) / (B.hiz || 1); if (lag > 9) { B.p = s.s - 1.5; B.e = B.p; kes = true; lag = 1.5; } let hz = lag > 5 ? 1.12 : 1; if (bekle && !bekle.hazir && lag > .8) { hz = 1.25; yavas = 0; } if (yavas > 0) { yavas -= dt; hz = .4; } for (let i = imzaL.length - 1; i >= 0; i--) { const q = imzaL[i]; if (q.t < B.p - .4) imzaL.splice(i, 1); else if (q.t <= B.p) { imzaL.splice(i, 1); imzaBasla(q.e); } } hzS += (hz - hzS) * (1 - Math.exp(-dt * 14)); const yakinC = drama && drama.t > 0 && (drama.tip === 'cal' || drama.tip === 'imza'); B.p = B.canli ? kis(B.imlec??s.s-.04,B.p,s.s) : Math.min(s.s, B.p + dt * hzS * (yakinC ? Math.min(1, B.hiz || 1) : B.hiz || 1));
      while (B.L.length > 9 && B.L[1].t < B.p - 8) B.L.shift(); const c0 = B.L[parcaBul(B.p)]; if (c0 !== sonParca) { if (c0.kes) { kes = true; drama = null; rozetSil(); F.forEach(f => { f.poz = null; f.zip = 0; f.cok = 0; f.uzgun = 0; }); if (sonParca && geri.kesme && !seriM) geri.kesme(c0); } sonParca = c0; }
      const [c, ci, dur] = yerlestir(B.p, dt);
      // Canlı maçta her parça 40 ms. Düşük kare hızında arada kalan
      // parçaların da orta, şut ve kurtarış bildirimlerini sırayla işle.
      let ilk=Math.max(0,ci-1);
      if(B.canli)while(ilk>0&&B.L[ilk].t>B.e)ilk--;
      for(let k=ilk;k<=ci;k++)for(const ol of B.L[k].ol)
        if(ol.t>B.e+1e-6&&ol.t<=B.p+1e-6)islet(ol);
      B.e = B.p; konSon = c.kon; geri.saat(B.p, c);
      return dur;
    }
    let hzS = 1;
    // Yalnızca gerçekleşen aksiyonu göster. İz örnekleri dünya uzayında
    // tutulduğu için kamera hareketi top yolunu bükmez.
    const fx=document.createElement('canvas'),ctx=fx.getContext('2d');
    fx.className='tgAksiyon';fx.setAttribute('aria-hidden','true');
    fx.style.cssText='display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2';
    kutu.append(fx);
    const azalt=matchMedia('(prefers-reduced-motion: reduce)'),nokta=new THREE.Vector3();
    const calAd={ciftmakas:'Çift makas',terselastik:'Ters elastik',vdonus:'V dönüşü',omuzfeyk:'Omuz aldatması',stopdon:'Durdur ve dön',sekme:'Aşırtmalı çalım',icdis:'İç dış',feyk:'Vücut çalımı',makas:'Makas',icecek:'İçe çekiş',rulet:'Rulet',kacgoc:'İt ve koş',bacak:'Bacak arası',sutfeyki:'Şut feyki',durkalk:'Dur ve hızlan',kroket:'Kroket',elastik:'Elastik',arkadan:'Arkadan çekiş',sombrero:'Sombrero',tabanla:'Taban çalımı',topuk:'Topuk aşırma'};
    let aks=null;
    function aksiyon(e){
      const isim=i=>F[i]?kitle(F[i].o.p[0]):'';
      let ad='',renk='#c4f4ec',sure=1.16,guclu=false,hava=false,alt=isim(e.i),iz=0;
      if(e.tip==='sut'){
        guclu=e.tur==='fuze'||e.km>111;
        const ozel=({dusen:['Düşen şut','#ff975b',.57],icfalso:['İç falso','#9de6ff',.51],sekerek:['Seken şut','#ffda81',.61],terskose:['Ters köşe','#95f3ca',.26]})[e.tur];
        ad=ozel?ozel[0]:guclu?'Güçlü şut':e.kafa?'Kafa vuruşu':({vole:'Vole',asirtma:'Aşırtma',trivela:'Dış ayak',plase:'Plase',yer:'Yerden şut',rovesata:'Röveşata'})[e.tur]||'Şut';
        renk=guclu?'#ffb360':'#fce5ad';iz=guclu?.49:.24;
        if(ozel){renk=ozel[1];iz=ozel[2]}
        if(e.km)alt+='   ·   '+e.km+' km/sa';
      }else if(e.tip==='pas'&&(e.orta||['korner','orta','ara','kesme'].includes(e.tur))){
        hava=!!e.orta||e.tur==='korner'||e.tur==='orta';
        ad=e.tur==='korner'?'Korner':hava?(e.tur==='disayak'?'Dış ayak orta':e.tur==='rabona'?'Rabona orta':Math.abs(e.b?.[2]||0)>8?'Kanat ortası':'Havadan pas'):e.tur==='ara'?'Ara pası':'Geriye çıkardı';
        renk=hava?'#8bdeff':'#86f4cd';iz=hava?1.46:.52;sure=hava?1.55:1.05;
        if(F[e.k])alt+='  →  '+isim(e.k);
      }else if(e.tip==='kurt'){
        ad=e.yum?'Yumrukladı':e.tut?'Topu tuttu':e.sek==='ayak'?'Ayakla çıkardı':e.sek==='yayil'?'Açıyı kapattı':e.tek?'Tek elle çeldi':e.sek==='alcak'?'Yere uzandı':e.sek==='yuksek'?'Uçarak çıkardı':'Kurtarış';renk='#82d9ff';iz=e.tut?0:.28;
      }else if(e.tip==='sen'&&e.ad){
        if(aks?.hava||aks?.guclu)return;
        ad=e.ad[0].toLocaleUpperCase('tr-TR')+e.ad.slice(1);renk='#a6e4ec';sure=1.29;
      }else if(e.tip==='cal'){
        ad=calAd[e.tur]||'Çalım';renk='#a8f2bf';sure=Math.max(1,e.T||0);
      }else if(e.tip==='direk'){ad='Direkten döndü';renk='#ffcb85';iz=.29}
      else if(e.tip==='gol'){aks=null;fx.width=1;return}
      else if(e.tip==='kon'||e.tip==='kes'||e.tip==='mud'){
        if(aks){aks.iz=0;aks.hava=false;aks.tur=''}return;
      }else return;
      aks={ad,alt,sure,renk,guclu,hava,iz,tur:e.tur,an:0,kayit:[],bas:e.b?new THREE.Vector3(...e.b):topH.clone()};
    }
    function aksiyonKare(dt){
      if(!aks||!ctx)return;
      const a=aks,w=cv.clientWidth,h=cv.clientHeight;
      if(!w||!h)return;
      const dp=Math.min(devicePixelRatio||1,1.6);
      if(fx.width!==Math.round(w*dp)||fx.height!==Math.round(h*dp)){
        fx.width=Math.round(w*dp);fx.height=Math.round(h*dp);
      }
      ctx.setTransform(dp,0,0,dp,0,0);ctx.clearRect(0,0,w,h);
      if(B?.donuk)return;
      const t=a.an+=dt;
      if(t>=a.sure||galeri||bit||sev){aks=null;return}
      const ekran=p=>{
        nokta.copy(p).project(kam);
        return [(1+nokta.x)*w*.5,(1-nokta.y)*h*.5,nokta.z];
      };
      ctx.save();
      if(!azalt.matches&&t<a.iz){
        const pts=a.kayit;
        if(!pts.length||pts[pts.length-1].p.distanceToSquared(topH)>.003)pts.push({t,p:topH.clone()});
        while(pts.length>1&&pts[0].t<t-(a.guclu?.132:.18))pts.shift();
        ctx.lineCap='round';
        for(let i=1;i<pts.length;i++){
          const [x,y,z]=ekran(pts[i-1].p),[X,Y,Z]=ekran(pts[i].p),u=i/pts.length;
          if(z>1||Z>1||Math.hypot(X-x,Y-y)>w*.28)continue;
          ctx.strokeStyle=a.renk;ctx.globalAlpha=.78*u;ctx.lineWidth=(a.guclu?8:4)*u;
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();
          if(a.guclu){ctx.strokeStyle='#fff4d1';ctx.lineWidth=2*u;ctx.stroke()}
        }
        if(a.hava&&topH.y>.9){
          const ground=topH.clone();ground.y=.035;
          const [x,y]=ekran(ground),r=6+Math.min(6,topH.y);
          ctx.globalAlpha=.83;ctx.lineWidth=1.8;ctx.strokeStyle='#d1f5ff';
          ctx.beginPath();ctx.ellipse(x,y,r,r*.42,0,0,Math.PI*2);ctx.stroke();
        }
        if(a.guclu&&t<.29){
          const [x,y]=ekran(a.bas),u=t/.29;
          ctx.globalAlpha=(1-u)**2;ctx.strokeStyle=a.renk;ctx.lineWidth=2.4;
          for(let j=0;j<11;j++){
            const an=j*2.4,r=(16+u*48)*(1+.21*Math.sin(j*4));
            ctx.beginPath();ctx.moveTo(x+Math.cos(an)*r*.65,y+Math.sin(an)*r*.48);
            ctx.lineTo(x+Math.cos(an)*r,y+Math.sin(an)*r*.76);ctx.stroke();
          }
        }
      }
      const opacity=Math.min(1,t*16,(a.sure-t)*5);
      ctx.globalAlpha=opacity;
      const k=kis(w/1190,.75,1.13);
      ctx.translate(w*.022-(azalt.matches?0:14*(1-opacity)),h*.70);ctx.scale(k,k);
      ctx.font='700 13px Nunito, sans-serif';
      const width=Math.max(172,ctx.measureText(a.alt).width+34);
      ctx.fillStyle='rgba(8,22,34,.91)';ctx.fillRect(0,0,width,57);
      ctx.fillStyle=a.renk;ctx.fillRect(0,0,4,57);ctx.fillText(a.alt,15,44);
      ctx.fillStyle='white';ctx.font='900 17px Nunito, sans-serif';ctx.fillText(a.ad,15,23);
      ctx.restore();
    }
    function islet(e) {
      aksiyon(e);
      const f = F[e.i], d = topH.x > 0 ? 1 : -1; if (e.yav && !e.im) yavas = Math.max(yavas, e.yav); const im = e.im && drama && drama.tip === 'imza' ? drama : null;
      if (f && e.uzak && !e.im) yazUc('🦅 Uzaktan uçan kafa!', f, 'altin');
      if (f && e.tip === 'sut' && e.tur === 'asirtma' && !e.im && !e.basladi) { yazUc('🌙 Aşırtma!', f, 'altin'); patla(f.pos.x, .2, f.pos.z, ['#c79bff', '#fdf6e3'], 16, 3, { sure: .8, boy: .1, yukari: 3, g: 1 }); }
      if (f && (e.ts || e.gm) && !(e.kafa && e.tip === 'sut')) { const T_ = window.TARZ_AD && TARZ_AD[e.ts || e.gm]; if (!e.basladi) { tarzHalka(f, !!e.ts, e.ts ? 2 : 1.3); if (e.ts && e.tip === 'kafa') altinBasla(f, 2.4, Math.max(1.7, e.b[1])); } if (T_) rozet(f, T_, e.ts || e.gm, !!e.ts); if (e.tip === 'kafa' && !e.im) patla(f.pos.x, .1, f.pos.z, e.ts ? ['#ffc93c', '#fff1b8'] : ['#e6eef5'], e.ts ? 14 : 6, 2, { sure: .7, boy: .09, yukari: 2, g: 1 }); }
      else if (f && e.tip === 'kafa' && e.rk >= 0) { tarzHalka(f, 0, .9); yazUc('⬆️ ' + kitle(f.o.p[0]) + ' aldı!', f, 'kim'); }
      if(e.tip==='sut'){
        sonSut=e.i;
        const sert=e.tur==='fuze'||e.tur==='dusen', hiz=Math.hypot(topV.x,topV.z);
        // Vuruş izi krampondan çıkar. Altın tarz rengini korur, top açıkta kalır.
        izAc=0;izP.length=0;
        if(e.ts||e.gm)izBoya(e.ts?'#ffdb86':'#ffffff',e.ts?.39:.19);
        if(!e.kafa&&e.b&&e.b[1]<.42){
          patla(e.b[0],.035,e.b[2],CIMR,sert?14:7,sert?2.7:1.9,{sure:.36,boy:.036,yukari:.77});
        }
        sutB={t:1.45,d,kuvvet:kis(hiz/31,.25,1)};
        if(sert&&f){
          if(!azalt.matches)sars=Math.max(sars,.098);
          if(e.ts)tarzHalka(f,1,1.03);
        }
      }
      if (e.tip === 'pas') { const a = F[e.k]; if (e.bag && f && a && Math.hypot(a.pos.x - f.pos.x, a.pos.z - f.pos.z) > 4) { izBoya('#ffe066', .7); [f, a].forEach(q => patla(q.pos.x, 1.2, q.pos.z, ['#ffe066', '#7ff0c8', '#ffffff'], 8, 2.6, { sure: .5, boy: .12, g: 3 })); } if (f && (e.tur === 'topuk' || e.tur === 'rabona')) yazUc(e.tur === 'topuk' ? '👠 Topuk!' : '🪄 Rabona!', f, 'kim'); }
      if (e.tip === 'yalpa' && f) patla(f.pos.x, .06, f.pos.z, CIMR, e.dus ? 16 : 5, e.dus ? 2.6 : 1.6, { sure: .5, boy: .06, yukari: 1 });
      if (e.surpriz && f) yazUc('❗ Sürpriz!', f, 'altin');
      if (e.tip === 'el' && f) { yazUc('✋ Elle oynama!', f, 'kacti'); hkH = { x: f.pos.x - 1.6, z: f.pos.z + 1.3, t: 1.8, bak: f }; }
      if (e.tip === 'dalis' && f) { yazUc(e.ok ? '🎯 Penaltıyı aldı!' : '🤸 Kendini attı!', f, e.ok ? 'kim' : 'kacti'); hkH = { x: f.pos.x - 1.6, z: f.pos.z + 1.3, t: 1.8, bak: f }; }
      if (e.tip === 'an' && f) yazUc({ cizgi: '🧱 Çizgiden çıkardı!', iska: '💨 Iska!', hata: '🧤 Kaleci hatası!' }[e.tur], f, e.tur === 'cizgi' ? 'altin' : 'kacti');
      if (e.tip === 'sut' && e.tur === 'uzaktan' && f) yazUc('🚀 Orta sahadan!', f, 'fuze');
      if (e.tip === 'direk' && F[sonSut]) yazUc('🥅 Direkten döndü!', F[sonSut], 'kacti');
      if (e.tip === 'gol' && !e.iptal && f) { const son = e.dk >= 86 || String(e.dk).startsWith('90'); if (son || e.kk) yazUc(e.kk === 2 ? '🙈 Kendi kalesine!' : son ? '⏱ Son dakika golü!' : '🔀 Sekti, gol!', f, 'altin'); }
      if (e.tip === 'verkac' && f) yazUc('✨ Ver kaç!', f, 'kim');
      if (e.tip === 'cal' && f) { if (e.ok && !e.oz) calYak = (e.T || .6) + .75; if (e.oz) { drama = { t: (e.T || .6) + 1.7, kim: f, rk: F[e.k], tip: 'cal', ac: (e.ac || 0) / 57.3, yan: e.yan, sv: e.sv }; yazUc({ makas: '✂️ Makas!', feyk: '💨 Feyk!', rulet: '🌀 Rulet!', bacak: '🥜 Bacak arası!', elastik: '🧲 Elastik!', icecek: '↩️ İçe çekti!', arkadan: '🪝 Arkadan geçirdi!', kacgoc: '⚡ Kaç göç!', topuk: '🌈 Gökkuşağı!', sombrero: '🎩 Şapka yaptı!', tabanla: '🧊 Tabanla çekti!', sutfeyki: '🎭 Şut feyki!', durkalk: '🛑 Dur kalk!', kroket: '🔀 Kroket!' }[e.tur] || calAd[e.tur] || 'Çalım', f, 'kim'); } }
      if (e.tip === 'sut' && e.tur === 'rovesata' && f) { drama = { t: 1.5, tip: 'kafa', x: topH.x, z: topH.z, d }; yazUc('🚲 Röveşata!', f, 'fuze'); } if (e.tip === 'sut' && e.tur === 'vole' && f) yazUc('💥 Vole!', f, 'kim'); if (e.tip === 'sut' && e.tur === 'rabona' && f) yazUc('🪄 Rabona!', f, 'kim');
      if (e.tip === 'kafa' && e.oz && e.yav && !im) drama = { t: 1.1, tip: 'kafa', x: topH.x, z: topH.z, d };
      if (e.tip === 'dal' && e.yav && !kesilenSut(e)) drama = { t: 1.5, tip: 'kale', d, z: f.pos.z };
      if (e.tip === 'kay' && f) { patla(f.pos.x, .08, f.pos.z, CIMR, 22, 3.2, { sure: .6, boy: .07, yukari: .9 }); patla(f.pos.x, .15, f.pos.z, ['#cfe0c0'], 6, 1.4, { sure: .5, boy: .3, yukari: .4, g: 1 }); } if (e.tip === 'omuz' && f) patla((f.pos.x + F[e.k].pos.x) / 2, 1.4, (f.pos.z + F[e.k].pos.z) / 2, ['#ffffff'], 5, 2, { sure: .25, boy: .1 });
      if (e.tip === 'kurt' && f && !e.sakin) { patla(topH.x, topH.y, topH.z, e.oz ? ['#ffffff', '#5ad1ff', '#ffe066'] : ['#ffffff', '#5ad1ff'], e.oz ? 46 : 9, e.oz ? 6 : 3, { sure: e.oz ? .7 : .35, boy: e.oz ? .2 : .12, g: 4 }); if (e.oz) { parla = .5; pisi.position.copy(topH); sars = 0; } }
      if (e.tip === 'siyir' && f) { patla(topH.x, topH.y, topH.z, ['#ffffff'], 8, 2.4, { sure: .3, boy: .1 }); yazUc('🧤 Parmağını sıyırdı!', f, 'kim'); } if (e.tip === 'kurt' && e.yum && f) yazUc('👊 Yumrukladı!', f, 'kim');
      if (e.tip === 'bosat' && e.s !== 'gol') { const v = F[e.i], A = [{ tip: 'eyvah' }, { tip: 'sasir', sv: 'dus', otur: 2.6, wx: Math.sin(v.kok.rotation.y + 1.6), wz: Math.cos(v.kok.rotation.y + 1.6) }, { tip: 'yuzkap' }, { tip: 'dus', uz: 2.4 }][e.vr || 0], t0 = e.t + 1.7; v.an.push(Object.assign({ t: t0, bas: t0, son: t0 + 3.1, on: 6 }, A)); v.an.sort((x, y) => x.t - y.t); }
      if (['direk', 'kurt'].includes(e.tip) || (e.tip === 'aut' && e.sut)) { const v = F[sonSut]; if (v && !e.sakin) { v.an.push({ tip: 'eyvah', t: e.t, bas: e.t + .25, son: e.t + 1.9, on: 1 }); v.an.sort((x, y) => x.t - y.t); if (e.tip !== 'kurt' && !(drama && drama.t > .3)) drama = { t: 1.9, tip: 'eyvah', kim: v, bek: .65, d }; if (e.tip === 'aut') yazUc('😩 Kaçtı!', v, 'kacti'); } cosku = Math.max(cosku, .6); }
      if (e.tip === 'ofsayt') { ofsCiz(e, 2.4); if (f) yazUc('🚩 OFSAYT', f, 'kacti'); drama = { t: 2.1, tip: 'ofs', ofs: e }; }
      if (e.tip === 'direk') { sars = 0; ST.aglar[topH.x > 0 ? 1 : 0].sur = 1.6; patla(topH.x, topH.y, topH.z, ['#ffd43f', '#ffffff'], 20, 5, { sure: .5 }); }
      if (e.tip === 'gol' || e.tip === 'pgol') { sars = 0; const a = ST.aglar[topH.x > 0 ? 1 : 0]; a.sur = 3; cosku = 1; if (e.tip === 'gol' && !B?.canli) golB = { e, f, at: e.t + .12 }; if (f && tkm) patla(topH.x - d, 1.6, topH.z, [tkm[f.takim].kulup || tkm[f.takim].r, '#ffd43f', '#ffffff'], 70, 8, { sure: 1.6, boy: .22, g: 6 }); }
      if (e.tip === 'faul') hkH = { x: f.pos.x - 1.6, z: f.pos.z + 1.3, t: 1.6, bak: f }; if ((e.tip === 'sari' || e.tip === 'kirmizi') && !e.fr) { hkH = { x: f.pos.x - 1.5, z: f.pos.z + 1.1, t: 2, bak: f }; hk.kart.material.color.copy(lin(e.tip === 'sari' ? '#ffd400' : '#e5211d')); kartB = .25; kartF = 1.5; }
      if (e.tip === 'sakat' && f) f.sakat = 1; if (e.tip === 'sedye' && f) sedyeBasla(f, e.t); geri.olay(e, f);
    }
    /* ağır sakatlık: iki sağlıkçı sedyeyle girer, oyuncuyu kenara taşır */
    let sdy = null;
    function sedyeBasla(f, t) {
      sedyeSil(); const G_ = new T.Group(), boya = c => new T.MeshLambertMaterial({ color: c }), kutu = (w, h, d, c, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), boya(c)); m.position.set(x, y, z); G_.add(m); return m; };
      const tabla = [kutu(.85, .09, 2.1, '#f4f6f8', 0, .5, 0), kutu(.07, .07, 2.9, '#8a949c', -.46, .48, 0), kutu(.07, .07, 2.9, '#8a949c', .46, .48, 0)], adam = [-1.75, 1.75].map(z => { const a = new T.Group(); [[new T.CylinderGeometry(.26, .2, .8, 10), '#ff5a2e', .95], [new T.SphereGeometry(.2, 12, 10), '#e8b48c', 1.56], [new T.CylinderGeometry(.11, .1, .6, 8), '#1d2a33', .3]].forEach(([g, c, y]) => { const m = new T.Mesh(g, boya(c)); m.position.y = y; a.add(m); }); const h = new T.Mesh(new T.BoxGeometry(.16, .16, .02), boya('#ffffff')); h.position.set(0, 1.05, z < 0 ? .25 : -.25); a.add(h); a.position.z = z; G_.add(a); return a; });
      sc.add(G_); G_.position.set(f.pos.x, 0, BZ + 4); sdy = { f, G_, tabla, adam, t: 0 }; f.an.push({ tip: 'dus', t, bas: t, son: t + 8, on: 9, uz: 7.6 }); f.an.sort((x, y) => x.t - y.t);
    }
    function sedyeSil() { if (!sdy) return; sc.remove(sdy.G_); sdy.G_.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); sdy = null; }
    function sedyeKare(dt) {
      if (!sdy) return; const q = sdy, f = q.f; q.t += dt; if (!q.x) { q.x = f.pos.x; q.z = f.pos.z; }
      const gel = yum_((q.t - 1.6) / 2.2), git_ = yum_((q.t - 4.8) / 3); q.G_.position.set(q.x, Math.abs(Math.sin(q.t * 9)) * (gel < 1 || git_ > 0 ? .06 : 0), BZ + 4 + (q.z - BZ - 4) * gel + (BZ + 4 - q.z) * git_);
      if (q.t > 4.4 && q.t < 8) { f.pos.x = q.x; f.pos.z = q.G_.position.z; f.kok.position.y = .55; f.yon = 0; f.hiz.set(0, 0, 0); } else f.kok.position.y = 0;
      if (q.t > 8.6) { f.kok.position.y = 0; sedyeSil(); }
    }
    const yum_ = v => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
    /* inanılmaz kurtarış ışığı ve alevli top */
    let calYak = 0, parla = 0, sutB = null; const pisi = new T.PointLight('#bfefff', 0, 14); sc.add(pisi);
    function ozelKare(dt) { if (parla > 0 || pisi.intensity) { parla = Math.max(0, parla - dt); pisi.intensity = parla * 7; } if (sutB && (sutB.t -= dt) <= 0) sutB = null; }
    let izAc = 0, kartB = 0, kartF = 0;
    const hed = V3(0, 0, 0), bak_ = V3(0, 0, 0);
    function git(f, x, z, vm, dt) { const dx = x - f.pos.x, dz = z - f.pos.z, u = Math.hypot(dx, dz), v = Math.min(vm, u * 3.4), k = 1 - Math.exp(-dt * 7); f.hiz.x += ((u ? dx / u * v : 0) - f.hiz.x) * k; f.hiz.z += ((u ? dz / u * v : 0) - f.hiz.z) * k; f.pos.x += f.hiz.x * dt; f.pos.z += f.hiz.z * dt; if (Math.hypot(f.hiz.x, f.hiz.z) > .9) f.yon = Math.atan2(f.hiz.x, f.hiz.z); }
    function hakemKare(dt) { hk.gizli = pcKam && bekle && bekle.hazir ? 1 : drama && (drama.tip === 'cal' || drama.tip === 'kafa') ? 1 : sev && sev.t > .4 && !(sev.e.inc && sev.t > 1.5) ? 1 : 0; if (sev && sev.e.inc && sev.t > 1.5) { const t = sev.t; if (!sev.hk) { sev.hk = 1; hk.pos.set(3.5, 0, BZ - 6); } if (t < 3.9) { git(hk, 3.5, BZ + .2, 8, dt); if (Math.hypot(3.5 - hk.pos.x, BZ + .2 - hk.pos.z) < .5) hk.yon = 0; } else { git(hk, 3.5, BZ - 4.5, 8, dt); if (t > 4.5) { hk.hiz.set(0, 0, 0); hk.yon = 0; } } return; } let x = kis(topH.x * .8 - 3, -BX + 6, BX - 6), z = pcKam ? kis(topH.z * .6 - 7, -BZ + 3, BZ - 9) : kis(topH.z * .5 + 8, -16, BZ - 5), v = 6.2; if (hkH) { hkH.t -= dt; x = hkH.x; z = hkH.z; v = 9; if (hkH.t < 0) hkH = null; } git(hk, x, z, v, dt); if (hkH && Math.hypot(hk.hiz.x, hk.hiz.z) < 1.6) hk.yon = Math.atan2(hkH.bak.pos.x - hk.pos.x, hkH.bak.pos.z - hk.pos.z); if (kartB > 0 && (kartB -= dt) <= 0) { hk.kartT = 1.2; } hk.kart.visible = hk.kartT > 0; if (kartF > 0) kartF -= dt; }
    /* gol sevinci: golcü kenara koşar, pozunu verir, takım üstüne yığılır; sonra kale arkasından ağır çekim tekrar */
    function sevBasla() { const { e, f } = golB; golB = null; drama = null; sutB = null; const kk = Math.sign(topH.x) || 1; sev = { e, f, t: 0, C: e.inc ? 5.4 : e.iptal ? Math.min(C_, 1.9) : C_, X: kis(f.pos.x - kk * 2, -BX + 7, BX - 7), Z: Math.min(BZ - 5, f.pos.z + 6), tek: !e.iptal && !e.inc && e.kk !== 1 }; if (e.fr) { f.formasiz = 1; f.m.forma0 = f.m.forma.map; f.m.forma.map = null; f.m.forma.color.copy(f.m.ten.color); f.m.forma.needsUpdate = true; f.bez.visible = true; } }
    function sevBit() { const s = sev; sev = rp = null; if (s.f.formasiz) { s.f.formasiz = 0; s.f.bez.visible = false; s.f.m.forma.map = s.f.m.forma0; delete s.f.m.forma0; s.f.m.forma.color.set('#ffffff'); s.f.m.forma.needsUpdate = true; } F.forEach(q => { q.poz = null; q.zip = 0; q.sak = 0; q.ucus = 0; q.uzgun = 0; }); if (geri.tekrar) geri.tekrar(0); }
    function sevinmek(dt) {
      const s = sev, f = s.f, t = s.t += dt; if (rp) return tekrarKare(dt); const kay = (SEVINC[f.tip] || {}).g === 'kay' && !f.formasiz, iptal = s.e.iptal && t > (s.e.inc ? 4.2 : 1.25), V_ = f.formasiz ? 1.7 : 1.05; top.position.y = Math.max(TR, top.position.y - dt * 4); cosku = iptal ? 0 : 1;
      if (t < V_) { git(f, s.X, s.Z, 7.4, dt); f.ucus = t > .3 && !iptal ? 1 : 0; } else if (iptal) { f.poz = null; f.ucus = 0; f.hiz.multiplyScalar(.9); } else { f.ucus = 0; if (!f.formasiz) { if (f.poz == null) { f.poz = 0; s.X = f.pos.x; s.Z = f.pos.z; } f.poz += dt; } f.hiz.multiplyScalar(Math.exp(-dt * 7)); f.pos.addScaledVector(f.hiz, dt); const df = Math.atan2(Math.sin(-f.yon), Math.cos(-f.yon)); f.yon += df * (1 - Math.exp(-dt * 6)); if (kay) { s.k = (s.k == null ? 1 : s.k) * Math.exp(-dt * 3); f.pos.z = s.Z + 2.6 * (1 - s.k); } }
      F.forEach(q => { if (q === f || q.gizli) return; if (q.takim === f.takim && q.yuva) { const n = q.yuva - 1, ac = Math.PI * (.52 + (n % 6) * .19), r = 1.35 + (n % 3) * .5, X = f.pos.x + Math.sin(ac) * r * 1.3, Z = f.pos.z + Math.cos(ac) * r - .3; if (t > .03 * (n % 5)) git(q, X, Z, 7.6 + n % 3 * .5, dt); const y = Math.hypot(X - q.pos.x, Z - q.pos.z) < 1; q.sak = t > .15 && Math.hypot(q.pos.x - kp.x, q.pos.z - kp.z) < 2.8; q.zip = y && !iptal ? 1 : 0; if (y) q.yon = Math.atan2(f.pos.x - q.pos.x, f.pos.z - q.pos.z + 1); } else { q.hiz.multiplyScalar(Math.exp(-dt * 3)); q.pos.addScaledVector(q.hiz, dt); { const ux = q.pos.x - f.pos.x, uz = q.pos.z - f.pos.z, uu = Math.hypot(ux, uz) || 1; if (uu < 2.6) { q.pos.x += ux / uu * (2.6 - uu) * Math.min(1, dt * 6); q.pos.z += (uz / uu * (2.6 - uu) - .6) * Math.min(1, dt * 6); } } q.uzgun = iptal || t < .3 ? 0 : 1 + q.o.no % 2; q.sak = t > 1.2 && Math.hypot(q.pos.x - f.pos.x, q.pos.z - f.pos.z) < 6 && q.pos.z > f.pos.z - .5; } });
      const dar = kam.aspect < 1.1 ? 1.15 : 1, w = t - .15, yk = yum((t - V_ - .1) / 1.1), uz = kar_(7.2, 3.7, yk) * dar, by = (kay ? 1.2 : 1.75) + (f.gv.position.y - H0) * .5; fov = 34;
      if (t < .15) return kameraOyun(dt); if (!(s.e.inc && t > 1.5)) { const ilk = !s.kam; s.kam = 1; hed.set(f.pos.x + kar_(2.4, .5, yk) + Math.sin(w * .8) * .6, kar_(1.1, by - .1, yk), f.pos.z + uz + (kay ? 1.4 : 0)); bak_.set(f.pos.x, kar_(1.3, by - .15, yk), f.pos.z); if (ilk) { kp.copy(hed); kb.copy(bak_); } kp.lerp(hed, 1 - Math.exp(-dt * 8)); kb.lerp(bak_, 1 - Math.exp(-dt * 10)); }
      if (s.e.inc && t > 1.5) { const m = t < 3.9; hed.set(hk.pos.x + (m ? 1.9 : 3.4), m ? 2.4 : 2.1, hk.pos.z + (m ? -3.6 : 2.9)); bak_.set(hk.pos.x, 1.55, hk.pos.z + (m ? 1 : 0)); fov = 36; kp.lerp(hed, 1 - Math.exp(-dt * 6)); kb.lerp(bak_, 1 - Math.exp(-dt * 8)); }
      if (s.e.ofs && t > 3.9) { if (!s.cz) { s.cz = 1; ofsCiz(s.e.ofs, 2); } ofsKam(s.e.ofs, dt, 9); }
      if (t > s.C) { if (s.tek) { s.tek = 0; const son = s.e.t + .42; let bas = s.e.t - 1.3; B.L.forEach(c => c.ol.forEach(o => { if (o.tip === 'sut' && o.t < s.e.t && o.t > s.e.t - 2.4) { bas = o.t - .5; rpS = o; } })); bas = Math.max(bas, B.L[0].t); rp = { p: bas, bas, son, hz: Math.max(.64, (son - bas) / 3.2), sut: rpS, d: s.e.b[0] > 0 ? 1 : -1, z: s.e.b[2] }; F.forEach(q => { q.poz = null; q.zip = q.sak = q.ucus = q.uzgun = 0; }); kes = true; if (geri.tekrar) geri.tekrar(1); return; } sevSon(); }
    }
    function sevSon() { const s = sev; if (B.L[B.L.length - 1].t < s.e.t) return; const n = B.L.find(c => c.t >= s.e.t - .001 && c.kes && c.t > s.e.t); if (n || s.t > s.C + 9) { sevBit(); if (n) { B.p = Math.min(n.t + .4, B.L[B.L.length - 1].s); B.e = n.t + .001; yavas = 0; hzS = 1; } } }   /* santradaki duran ilk anı atla */
    let rpS = null;
    function tekrarKare(dt) {
      const r = rp; if (r.p < r.son) {
        const odak=r.sut?tepe(r.p-r.sut.t,-.3,-.07,.085,.29):0;
        r.p = Math.min(r.son, r.p + dt * r.hz*(1-.48*odak)); const ilk = kes; yerlestir(r.p, dt); kes = false; const dar = kam.aspect < 1; const o = r.sut, A = o && r.p < Math.max(o.t + .22, r.bas + .4); if (A) { const gx = r.d * BX - o.b[0], gz = -o.b[2], u = Math.hypot(gx, gz) || 1; hed.set(o.b[0] - gx / u * 3.6 - gz / u * 3.2, 1.25, o.b[2] - gz / u * 3.6 + gx / u * 3.2); bak_.copy(topH); bak_.x += gx / u * 1.5; bak_.z += gz / u * 1.5; const hamle=yum((r.p-o.t+.5)/.76);
          hed.x+=.48*hamle*gx/u;hed.z+=.48*hamle*gz/u;
          hed.y+=o.kafa?.57:-.22*hamle;
          bak_.y=o.kafa?1.8:1.05; fov = dar ? 54 : 42; } else { hed.set(r.d * (BX + 4.8), 2.2, r.z * .25 + (r.z > 0 ? -2.6 : 2.6)); bak_.copy(topH); bak_.y = Math.max(.9, topH.y); fov = dar ? 50 : 38; } if (ilk || r.A !== A) { r.A = A; kp.copy(hed); kb.copy(bak_); kam.fov = fov; kam.updateProjectionMatrix(); } kp.lerp(hed, 1 - Math.exp(-dt * 6)); kb.lerp(bak_, 1 - Math.exp(-dt * 9)); r.a = ST.aglar[r.d > 0 ? 1 : 0]; if (r.p > sev.e.t && !r.v) { r.v = 1; r.a.sur = 3; } } else { rp.bit = (rp.bit || 0) + dt; F.forEach(f => f.hiz.multiplyScalar(.9)); sevSon(); }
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
      else if (o.tip === 'imza') { const p_ = v.pos, us = topH.y > 1.3 && !o.sut; hed.set(p_.x - o.d * (o.sut ? 3.4 : 2.2), us ? 1.05 : 1.5, p_.z + (dar ? 6.2 : 5)); bak_.set(p_.x + (topH.x - p_.x) * .25, us ? 1.95 : 1.15, p_.z + (topH.z - p_.z) * .2); fov = 40; h = 11; }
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
    harita.style.cssText='position:absolute;inset:auto auto 12% 2%;height:auto;width:clamp(125px,15vw,205px);border-radius:12px;box-shadow:0 5px 14px #05141844;pointer-events:none';
    harita.setAttribute('aria-label','Canlı saha yerleşimi');
    let sonHarita=-1;
    function radar(){
      const aktif=!geri.mini&&!drama&&!sev&&!pcKare&&mod==='yayin'&&cv.clientWidth>=820&&cv.clientHeight>420;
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
    // Yalnız mevcut yayın bandına bak. Kesmede veya ağ tamponu boşken yeni pozisyonu gösterme.
    const ilerisi=V3(0,0,0);
    function kameraHizi(){
      ilerisi.copy(topV);
      if(!B?.L.length||B.p==null||kes)return ilerisi;
      const i=parcaBul(B.p),c=B.L[i],dt=.28;
      const n=Math.round((B.p-c.t+dt)*HZ);
      if(n>=c.f.length&&(!B.L[i+1]||B.L[i+1].kes||n-c.f.length+1>=B.L[i+1].f.length))return ilerisi;
      const b=kareAl(i,n);
      ilerisi.x=kar_(topV.x,(b[0]*.01-topH.x)/dt,.64);
      ilerisi.z=kar_(topV.z,(b[2]*.01-topH.z)/dt,.64);
      return ilerisi;
    }
    function kameraOyun(dt) {   // yayın kamerası: topu yumuşak izler, ceza sahasına yaklaşınca sokulur
      const dar = kam.aspect < 1.15, x = topH.x, z = topH.z, on = kis(topV.x * (sutB?.19:.16), -3.5, 3.5), yk = yum((Math.abs(x) - 12) / 14), st = sutB ? 1 : 0; let hz = 2.15 + st * 1.85;
      let ac_ = 9; F.forEach(f => { if (f.gizli) return; const u = Math.hypot(f.pos.x - x, (f.pos.z - z) * 1.15); if (u < 17) ac_ = Math.max(ac_, u); }); const hs_ = Math.hypot(topV.x, topV.z); gen += (kis((ac_ - 9) / 8 * .6 + kis((hs_ - 9) / 12, 0, 1) * .4 + kis((topH.y - 2) / 5, 0, .5), 0, 1) - gen) * (1 - Math.exp(-dt * 1.25));
      if (mod === 'yukari') { hed.set(x * .7, dar ? 44 : 36, z * .3 + 16); bak_.set(x * .7 + on * .4, 0, z * .3 - 1.5); fov = 36; hz = 2.2; }
      else if (mod === 'arka') { const d = benim ? -1 : 1; hed.set(kis(x - d * 15, -BX - 7, BX + 7), 8, z * .55 + .01); bak_.set(x + d * 9, .4, z * .45); fov = dar ? 52 : 44; hz = 2.8; }
      else { hed.set(kis(x * .84 + on, -BX + 8, BX - 8), (dar ? 13 : 11.6) + gen * 2.4 - yk * 2.6, (dar ? 25 : 25.5) + gen * 4 + z * .42 - yk * 3); bak_.set(kis(x * .95 + on, -BX + 4, BX - 3), .7+kis(topH.y*.32,0,2.7), z * .62 + .9 - yk * .9+kis(topV.z*.11,-1.6,1.6)); fov = (dar ? 38 : 30) + gen * 3.5 - yk * 4 - st * 1.5+kis((topH.y-1)*.9,0,4.4); if (calYak > 0) { calYak -= dt; const w = Math.min(1, calYak * 2.5); fov -= 4.4 * w; bak_.lerp(topH, .45 * w); hz += 1.5 * w; } }
      if (pcKam && mod === 'yayin') [fov, hz] = pcKam(hed, bak_, topH, kameraHizi(), sutB, dt, kam.aspect, kes);
      if(mod==='yayin'&&aks?.hava&&!azalt.matches){
        const pay=yum((aks.sure-aks.an)/.48)*yum(aks.an/.17);
        fov+=pay*3.25;bak_.y+=pay*.43;
      }
      if(mod==='yayin'&&sahip<0&&!sutB){
        // Hızlı çapraz toplarda pasın son bölümüne kadar kadrajı açık tut.
        const uzun=yum((hs_-11)/13);
        hed.y+=.95*uzun;fov+=1.7*uzun;
        hz+=uzun*.76;
      }
      if (mod === 'yayin' || !mod) hz += kis((Math.hypot(x - kb.x, (z - kb.z) * 1.2) - 4.5) / 6, 0, 1) * 2.6;   // top kadrajın kenarına kaçıyorsa kamera yetişir
      if (kes) { kp.copy(hed); kb.copy(bak_); kes = false; }
      // Kamera gövdesi yumuşak kayar, bakış hızlı pası biraz daha erken yakalar.
      kp.lerp(hed,1-Math.exp(-dt*hz));
      kb.lerp(bak_,1-Math.exp(-dt*(hz+1.15+(sutB?.95:0))));
    }
    const pr = V3(0, 0, 0),sonTop=V3(0,0,0),sonHiz=V3(0,0,0); let gen = .5,yanSpin=0;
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
      const W = kutu.clientWidth, H = kutu.clientHeight;
      const odak=F[sahip],topPerde=w2.copy(top.position).project(kam),gorunen=[];
      const detay=kutu.closest('.pcbl')!=null;
      // Öncelik top sahibinde, ardından topun gittiği oyuncuda ve en yakın rakipte.
      const hiz=Math.hypot(topV.x,topV.z), sure=sahip<0?Math.min(.32,5/Math.max(1,hiz)):0;
      const tx=topH.x+topV.x*sure,tz=topH.z+topV.z*sure;
      for(let i=0;i<etk.length;i++){
        const f=F[i],e=etk[i];
        e.sira=i;e.uz=f?Math.hypot(f.pos.x-tx,f.pos.z-tz):999;
        e.on=i===sahip?-200:e.d.classList.contains('parla')?-100:e.uz-(e.acik?.85:0);
      }
      const sira=etk.slice().sort((a,b)=>a.on-b.on);
      const adet=detay?14:W<680?2:4;
      let etX = -999, etY = -999;
      if (odak && !gizle) {
        pr.set(odak.pos.x,2.5*odak.boy,odak.pos.z).project(kam);
        etX = pr.x; etY = pr.y;
      }
      sira.forEach(e=>{const i=e.sira, f=F[i]; let gor = !gizle && f && !f.gizli && !f.sak; if (gor) { pr.set(f.pos.x, 2.5 * f.boy, f.pos.z).project(kam); gor = pr.z < 1 && Math.abs(pr.x) < 1.05 && pr.y > -1 && pr.y < .97; }
        if(gor){
          const px=(pr.x+1)*W/2, py=(1-pr.y)*H/2, secili=i===sahip;
          const gen=secili?Math.min(116,44+e.d.textContent.length*3.7):62;
          if(px<gen||px>W-gen||py<(secili?63:38)||py>H-32)gor=false;
          if(pcKam&&py<94&&(px<Math.min(W*.43,530)||px>W-Math.min(W*.24,315)))gor=false;
          if(pcKam&&py>H-135&&Math.abs(px-W/2)<W*.46)gor=false;
          if(Math.abs(pr.x-topPerde.x)*W<gen*2+30&&Math.abs(pr.y+58/H-topPerde.y)*H<114)gor=false;
        }
        // Topun üstünü ve birbirine yakın oyuncuları etiketle kapatma.
        if(gor && i!==sahip && !e.d.classList.contains('parla')){
          if(Math.abs(pr.x-etX)*W<196&&Math.abs(pr.y-etY)*H<142)gor=false;
          if(Math.abs(pr.x-topPerde.x)*W<164&&Math.abs(pr.y+54/H-topPerde.y)*H<116)gor=false;
          if(!detay&&(e.uz>(e.acik?13:11)||gorunen.length>=adet-1))gor=false;
          if(gor&&gorunen.some(n=>Math.abs(pr.x-n[0])*W<176&&Math.abs(pr.y-n[1])*H<98))gor=false;
          if(gor)gorunen.push([pr.x,pr.y]);
        }
        if (gor !== e.acik) { e.acik = gor; e.d.style.display = gor ? '' : 'none'; } if (!gor) return; const top_ = sahip === i; if (top_ !== e.top) { e.top = top_; e.d.classList.toggle('topta', top_); }
        { const uz = Math.hypot(f.pos.x - topH.x, f.pos.z - topH.z), s = !top_ && uz > (e.sade ? 6.5 : 8); if (s !== e.sade) { e.sade = s; e.d.classList.toggle('sade', s); } }
        e.d.style.transform = 'translate(' + ((pr.x + 1) / 2 * W).toFixed(1) + 'px,' + ((1 - pr.y) / 2 * H).toFixed(1) + 'px) translate(-50%,-100%)';
        const k = konSon ? konSon[i] : 100; if (k !== e.kon) { e.kon = k; e.bar.style.width = k + '%'; e.bar.style.background = k > 65 ? '#2fd58a' : k > 42 ? '#ffd43f' : '#ff5a4a'; e.d.classList.toggle('yorgun', k <= 42); }
        if (f.sakat && !e.sak) { e.sak = 1; e.d.firstChild.append(' 🩹'); } });
    }
    // PC görünümü (?gorunum=pc) bağlanır; boşken hiçbir etkisi yok
    let dene = null, agir = 0, say = 0, galeri = null, seriM = false;
    function kare(n) {
      if (kapali) return; raf = requestAnimationFrame(kare); if (document.hidden || !F.length) { son = n; return; } if (!cv.isConnected) return kapat(); const ham = (n - son) / 1000, dt = kis(ham, .001, .12); son = n; su += dt;
      if (galeri) { galeri(F, kp, kb, dt); fov = 32; } else if (bit) bitisKare(dt); else { if (sev) sevinmek(dt); else { oynat(dt); if (golB && B.p >= golB.at) sevBasla(); if (!sev) { if (bekle && B.p >= B.L[B.L.length - 1].s - .03) { if (!bekle.hazir) bekle.hazir = 1; kKal = { pen: 1.9, fk: 2.2, karsi: 1.5, korner: .6 }[bekle.tip]; serb = bekle; } if ((bekle && bekle.hazir) || (kKal > 0 && serb && !golB)) { if (!bekle || !bekle.hazir) kKal -= dt; kameraKarar(dt); if (kKal <= 0) serb = null; } else if (seriM) { drama = null; kameraSeri(dt); } else if (drama && (drama.t -= dt) > 0) kameraDrama(dt); else { drama = null; kameraOyun(dt); } } } hakemKare(dt); }
      yagisKare(dt); halkaKare(dt); altinKare(dt); kimyaKare(); parcaKare(dt); yaziKare(dt); ozelKare(dt); if (ofsG && (ofsT -= dt) <= 0) ofsSil(); const yakin = !!(sev || galeri || bit || (drama && drama.tip !== 'ofs' && !(drama.bek > 0))); taktikKare(dt, yakin);  sahipN = sev || bit ? -1 : sahip; F_ = F; const now = galeri ? su : rp ? rp.p : sev || bit ? -99 : (B?.p ?? now0), hzK = rp ? rp.hz : sev || galeri || bit ? 1 : hzS * (B && B.hiz || 1); sedyeKare(Math.min(dt, .05) * hzK); for (let i = 0, d = Math.min(dt, .05); i < F.length; i++) { const oyuncu=F[i];
        oyuncu.bitkin=yum((68-(konSon?.[i]??100))/49);
        // Hareket fazı gerçek yayın süresiyle ilerler, düşük FPS'de adım geride kalmaz.
        const fark=now-oyuncu.kareT;
        const delta=fark>0&&fark<.32?fark:d*hzK;
        oyuncu.kareT=now;
        figurKare(oyuncu, Math.min(.13,delta), su, now, top.position); yereBas(F[i]);
        const f=F[i],h=kis((f.gv.position.y-H0)/.6,0,1);
        f.golge.position.y=.018-f.kok.position.y/f.boy;
        f.golge.material.opacity=(golgeli?.38:.59)*(1-h*.64);
        f.golge.scale.setScalar(1+h*.52); } figurKare(hk, Math.min(dt, .05), su, -99, top.position);
      // Dönme açısı geçen süreye değil kat edilen mesafeye bağlıdır (tekrar ve 1,5x dahil).
      const tx=top.position.x-sonTop.x,tz=top.position.z-sonTop.z,mes=Math.hypot(tx,tz);
      if(mes>.0001&&mes<4.5){
        const hava=yum((top.position.y-TR)/.94);
        // Falso yönü uçuş yolundan gelir. Orta ve aşırtmada ters dönüş,
        // sert şutta ileri dönüş, çimde ise kaymadan yuvarlanma.
        const hiz=Math.hypot(topV.x,topV.z);
        const once=Math.hypot(sonHiz.x,sonHiz.z);
        const sapma=(sonHiz.z*topV.x-sonHiz.x*topV.z)/Math.max(.01,once*hiz);
        if(once>3&&hiz>3&&Math.abs(sapma)<.15){
          const k=1-Math.exp(-dt*8);
          yanSpin+=(kis(sapma/Math.max(.002,mes/hiz),-.85,.85)-yanSpin)*k;
        }else yanSpin*=Math.exp(-dt*13);
        const geri=aks?.hava||aks?.tur==='asirtma',dus=aks?.tur==='dusen';
        const yan=yanSpin*hava,don=1-hava*(geri?1.39:dus?.26:.61);
        pr.set(tz/mes*don,yan,-tx/mes*don);
        const hizDon=pr.length();
        if(hizDon>.001)top.rotateOnWorldAxis(pr.normalize(),mes/TR*hizDon);
        sonHiz.copy(topV);
      }
      if(mes>=4.5){yanSpin=0;sonHiz.set(0,0,0)}
      sonTop.copy(top.position); radar();tg.position.x = top.position.x; tg.position.z = top.position.z; tg.visible = top.position.y < 6; tg.scale.setScalar(1+Math.min(.86,top.position.y*.21));tg.material.opacity=kis(.72-top.position.y*.12,.06,.67);
      if (izAc > 0) { izAc -= dt; izP.unshift(top.position.clone()); if (izP.length > 14) izP.pop(); } izler.forEach((m, i) => { const q = izP[(i + 1) * 2]; m.visible = izAc > 0 && !!q && !sev; if (q) m.position.copy(q); });
      cosku = Math.max(0, cosku - dt * .35); ST.halk.forEach((h, i) => { h.a.position.y = h.b.position.y = Math.max(0, Math.sin(su * (cosku > .1 ? 11 : 2) + i * 1.6)) * (.05 + cosku * .55); }); ST.tribunKare(su,cosku,sev && !sev.e.iptal ? sev.e.y : null,tkm);
      gun.position.set(kb.x - 28, 22, kb.z * .5 + 24); gun.target.position.set(kb.x, 0, kb.z * .5); gun.target.updateMatrixWorld(); if (pcKare) pcKare(dt, !!(sev || bit || rp || galeri || bekle && bekle.hazir || (drama && !(drama.bek > 0))));
      ST.aglar.forEach(a => agKare(a, Math.min(dt, .033) * (rp ? rp.hz : sev ? 1 : hzS)));
      if (Math.abs(kam.fov - fov) > .05 || kam.as !== kam.aspect) { kam.fov += (fov - kam.fov) * (sev && sev.t < .5 ? 1 : 1 - Math.exp(-dt * 5)); kam.as = kam.aspect; kam.updateProjectionMatrix(); } if (dene) { dene(kp, kb, F, topH); kam.fov = 30; kam.updateProjectionMatrix(); } kam.position.copy(kp);
      // Vuruşta kısa bir itki, direk ve golde yumuşayarak sönen kamera hareketi.
      if(sutB&&!sev&&!bit){
        const t=1.45-sutB.t, w=sutB.kuvvet*Math.sin(kis(t/.26,0,1)*Math.PI);
        kam.position.y+=.052*w;kam.position.z+=.12*w;
      }
      if(sars>.01){
        sars*=Math.exp(-dt*7);
        kam.position.x+=Math.sin(su*42)*sars*.44;
        kam.position.y+=Math.cos(su*54)*sars*.32;
      }
      kam.lookAt(kb); if (!galeri && !sev && !bit) F.forEach(f => { if (Math.hypot(f.pos.x - kam.position.x, f.pos.z - kam.position.z) < 2.1 && kam.position.y < 3.2) f.kok.visible = false; });   // yakın çekimde merceğe giren gövde çizilmez
      kam.updateMatrixWorld();
      const sinema=yakin||(bekle&&bekle.hazir)||(kKal>0&&serb);
      topTakip(dt,!sinema&&!seriM);
      etiketle(sinema);
      ST.tersAci(kp,kb);
      ST.yaprak.visible=kam.position.y<5.5 && golgeli && hvTip!=='kar';
      if(ST.yaprak.visible){
        ST.yaprak.position.set(Math.round(kis(kb.x,-BX+3,BX-3)),.001,Math.round(kis(kb.z,-BZ+3,BZ-3)));
        ST.yaprak.material.color.copy(ST.zemin.color);
      }
      basma.count=0;
      window.TGModel?.draw(F, kam, R, top.position, basma);
      R.render(sc, kam);
      aksiyonKare(dt);
      if (ham < .5) { agir = agir * .95 + ham * .05; if (++say > 90 && agir > .03) { say = 0; if (oran > 1) { oran = Math.max(1, oran - .5); boyut(); } else if (golgeli) { golgeli = false; gun.castShadow = false; F.concat(hk).forEach(f => { f.golge.visible = true; }); } } }
    }
    function kapat() { if (kapali) return; kapali = true; window.TGModel?.clear(F); cancelAnimationFrame(raf); ro.disconnect(); katman.remove();fx.remove(); ballMaterial.normalMap?.dispose(); sc.traverse(o => { if (o.geometry && !Object.values(G).includes(o.geometry)) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.userData.lif?.dispose(); o.material.dispose(); } }); for (const k in yuzler) delete yuzler[k]; geceGok.dispose(); R.dispose(); if (R.forceContextLoss) R.forceContextLoss(); }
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

    return { tekrarGec() { if (rp && sev) { rp.p = rp.son; sevSon(); } }, kucuk,takimlar, hava, kimya: kimyaKur, bant, parca, kapat, kamera: m => { mod = m; kes = true; }, taktik, seri: v => { if (seriM !== !!v) { seriM = !!v; kes = true; const p = katman.querySelector('.mgtkp'); if (p) p.hidden = seriM; } }, karar: c => { if (c) { bekle = Object.assign({}, c, { kesik: c.seri ? 1 : 0 }); serb = null; } else bekle = null; }, hazir: () => !!(bekle && bekle.hazir), galeri: f => { galeri = f; }, bitis, _: { get F() { return F; }, get sev() { return sev; }, get B() { return B; }, get kap() { return kapat; }, set dene(f) { dene = f; }, kam, sc, gun, R, ST, get top() { return topH; }, get sahip() { return sahip; }, get kon() { return konSon; }, pc: (k, f) => { pcKam = k; pcKare = f; kes = true; } } };
  }
  const st = document.createElement('style'); st.textContent = `
.mgad{transition:opacity .25s}.mgad.sade{opacity:.5}.mgad.sade em,.mgad.sade .kon{display:none}.mgad.sade b{font-size:10px;font-weight:700}
.mgadlar{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:1}
.mgadlar .mgrz{position:absolute;left:0;top:0;z-index:30;pointer-events:none;white-space:nowrap}
.mgadlar .mgrzi{position:relative;display:flex;flex-direction:column;align-items:center;gap:11px;animation:mgrz .42s cubic-bezier(.2,1.8,.4,1) backwards}
.mgadlar .mgrz i{position:relative;display:grid;place-items:center;width:46px;height:46px;margin-top:10px;font-style:normal;font-size:22px;color:#22313a}
.mgadlar .mgrz i::before{content:'';position:absolute;inset:0;rotate:45deg;border-radius:8px;background:linear-gradient(135deg,#fff,#b9cbd8);border:3px solid #fff;box-shadow:0 0 12px #dff2ffcc,0 4px 10px #0007}
.mgadlar .mgrz i>span{position:relative;display:grid;place-items:center;line-height:1}
.mgadlar .mgrz i svg{width:28px;height:28px;display:block}
.mgadlar .mgrz b{position:relative;font:900 14px/1.3 Bahnschrift,system-ui,sans-serif;padding:2px 12px;border-radius:99px;background:#e9f1f7;color:#1c2c36;box-shadow:0 3px 9px #0008}
.mgadlar .mgrz.alt i{width:56px;height:56px;color:#3a2400}
.mgadlar .mgrz.alt i::before{background:linear-gradient(135deg,#fff7c9,#ffc52e 55%,#e08a00);border-color:#fff4bd;animation:mgrzp .5s ease-in-out infinite alternate}
.mgadlar .mgrz.alt i::after{content:'';position:absolute;left:50%;top:50%;width:150px;height:150px;translate:-50% -50%;z-index:-1;border-radius:50%;background:repeating-conic-gradient(#ffd45ae0 0 8deg,#0000 8deg 30deg);-webkit-mask:radial-gradient(#000 25%,#0000 70%);mask:radial-gradient(#000 25%,#0000 70%);animation:mgrzd 2.5s linear forwards}
.mgadlar .mgrz.alt i svg{width:34px;height:34px}
.mgadlar .mgrz.alt b{font-size:17px;background:linear-gradient(100deg,#f2b62e,#fff6c4 45%,#f2b62e 70%) 0/220% 100%;color:#2c1d00;box-shadow:0 0 18px #ffc93c,0 0 0 2px #fff;animation:mgrzs 1s linear infinite}
.mgadlar .mgrz s{position:absolute;left:50%;top:38px;width:8px;height:8px;margin:-4px;border-radius:50%;background:#fff1a8;box-shadow:0 0 9px 3px #ffb300;opacity:0;animation:mgrzk .8s ease-out 2}
@keyframes mgrz{from{scale:.2;opacity:0}}@keyframes mgrzp{from{box-shadow:0 0 12px #ffc93c,0 4px 10px #0007}to{box-shadow:0 0 32px 8px #ffc93c,0 4px 10px #0007}}@keyframes mgrzd{to{rotate:200deg}}@keyframes mgrzs{to{background-position:-220% 0}}@keyframes mgrzk{from{opacity:1;transform:rotate(var(--a)) translateY(-18px)}to{opacity:0;transform:rotate(var(--a)) translateY(calc(var(--u) * -1)) scale(.3)}}
.mgad{position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center;gap:2px;white-space:nowrap;line-height:1}
.mgad b{font-size:10px;font-weight:800;padding:2px 6px 2px;border-radius:99px;background:rgba(6,22,24,.74);color:#fff;border-bottom:2px solid var(--t)}
.mgad b em{font-style:normal;background:#fff;color:#10242a;border-radius:99px;padding:0 4px;margin:0 3px 0 -3px;font-variant-numeric:tabular-nums}.mgad b em.yildiz{background:#ffd43f}
.mgfx{position:absolute;left:0;top:0;z-index:3;font-weight:800;font-size:14px;padding:4px 10px;border-radius:99px;white-space:nowrap;box-shadow:0 0 14px rgba(255,255,255,.5)}.mgtkp{position:absolute;left:58px;right:58px;top:6px;z-index:2;display:flex;flex-direction:column;align-items:center;gap:3px;pointer-events:none}.mgtkp span{font-size:11px;font-weight:800;color:#fff;background:rgba(10,24,28,.72);border-left:5px solid var(--r);border-radius:8px;padding:2px 8px;white-space:nowrap}.mgtkp span.olum{background:#b3121f}
.mgfx.kacti{background:#10242a;color:#fff;font-size:17px;border:2px solid #ffd43f}.mgfx.altin{background:linear-gradient(100deg,#ffb300,#ffe48a);color:#3a2600;font-size:19px;padding:6px 16px;border:2px solid #fff6d0}.mgfx.gumus{background:#e6eef5;color:#22313a;font-size:14px}.mgfx.kim{background:#ffe066;color:#3a2c00}.mgfx.fuze{background:linear-gradient(90deg,#ff3d1a,#ff9a1a);color:#fff;font-size:17px}
.mgad .kon{position:relative;display:block;width:30px;height:4px;border-radius:4px;background:rgba(6,22,24,.66);margin-left:8px}
.mgad .kon::before{content:"⚡";position:absolute;left:-10px;top:50%;transform:translateY(-50%);font-size:9px}
.mgad .kon i{display:block;height:100%;width:100%;border-radius:4px;background:#2fd58a;transition:width .5s,background .5s}
.mgad.topta{z-index:2}.mgad.topta b{font-size:16px;padding:4px 12px;background:var(--t);color:var(--y);border-bottom-color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.4)}
.mgad.topta .kon{width:42px;height:6px}.mgad.yorgun .kon::before{animation:yrg .6s steps(2) infinite}@keyframes yrg{to{opacity:.15}}
@media(min-width:900px){.mgad b{font-size:12px;padding:3px 8px}.mgad .kon{width:42px;height:5px}.mgad .kon::before{font-size:11px;left:-12px}.mgad.topta b{font-size:14.5px}.mgad.topta .kon{width:56px}}`; document.head.append(st);
  return { ac, fig: figurYap, figKare: figurKare, kolU };
})();

/* baş üstü oyun tarzı: küçük altın rozet; özellik çalışınca büyük altın parlama */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.mgad .mgtz{order:-1;display:flex;gap:3px;justify-content:center;margin-bottom:3px;filter:drop-shadow(0 0 4px #ffc93c)}
.mgad .mgtz i,.mgpr i{font-style:normal;display:grid;place-content:center;line-height:1;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);color:#ffe38a;background:radial-gradient(circle,#2c2106 60%,#0000 62%),linear-gradient(150deg,#fff6c4,#f2b62e 50%,#a8720f)}
.mgad .mgtz .tzsv,.mgpr .tzsv{width:64%}
.mgad .mgtz i{width:28px;height:31px;font-size:11px}
.mgad.parla{opacity:1!important;z-index:30}.mgad.parla .mgtz{display:none}
` }));
