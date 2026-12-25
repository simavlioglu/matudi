/* Kaçış Odası · oda: PeerJS, kurucu yetkili. Ana site odasından ?oda=KOD&rol=host|katil&ad= ile kendiliğinden bağlanır. */
(function () {
'use strict';
const PK = window.KC, SRC = 'lobi/peerjs.min.js';
const q = new URLSearchParams(location.search), kod = String(q.get('oda') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8), rol = q.get('rol');
const temiz = PK.temiz = s => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 14);
const Ag = PK.Ag = { rol: 'off', kod, oda: kod.length >= 3 && (rol === 'host' || rol === 'katil'), ad: temiz(q.get('ad')), kisi: Math.max(0, Math.min(8, parseInt(q.get('kisi'), 10) || 0)), hayvan: q.get('hayvan') || '', rtt: .06, bag: new Map(), veri() {}, geldi() {}, gitti() {}, durum() {}, koptu() {} };
let peer = null, ev = null, say = 0; const giden = new Map(); /* kim / ad -> eski kimlik */
const yukle = () => window.Peer ? Promise.resolve() : new Promise((r, h) => { const s = document.createElement('script'); s.src = SRC; s.onload = r; s.onerror = () => { s.remove(); h(new Error('Bağlantı kütüphanesi yüklenemedi.')); }; document.head.appendChild(s); });
const ac = id => new Promise((r, h) => { const p = id ? new window.Peer(id, { debug: 0 }) : new window.Peer({ debug: 0 }), t = setTimeout(() => { p.destroy(); h(new Error('Sunucuya ulaşılamadı.')); }, 12000); p.on('open', () => { clearTimeout(t); r(p); }); p.on('error', e => { clearTimeout(t); h(e); }); });
const at = (c, m) => { try { if (c && c.open) c.send(m); } catch (e) {} };
Ag.yay = (m, durum) => Ag.bag.forEach(c => { if (durum && c.dataChannel && c.dataChannel.bufferedAmount > 40000) return; at(c, m); });
Ag.birine = (id, m) => at(Ag.bag.get(id), m);
Ag.yolla = m => at(ev, m);
const bekle = s => new Promise(r => setTimeout(r, s));
async function kur() {
  Ag.durum('Oda açılıyor'); await yukle();
  for (let i = 0; ; i++) { try { peer = await ac('bv-kacis-' + kod); break; } catch (e) { if (i >= 6) throw e; await bekle(1500); } }
  Ag.rol = 'host'; peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
  peer.on('connection', c => {
    let id = 'k' + (++say);
    let bitti = false;
    c.git = () => {
      bitti = true;
      if (Ag.bag.get(id)===c && Ag.bag.delete(id)) { if (c.kim) giden.set('k:' + c.kim, id); if (c.ad) giden.set('a:' + c.ad, id); Ag.gitti(id); }
    };
    c.on('close', c.git); c.on('error', c.git);
    const al = m => {
      if (bitti || !m || typeof m !== 'object') return;
      c.sonD = Date.now();
      if (!c.open) { c.bekleyen = m; return; }
      if (!Ag.bag.has(id)) {
        if (m.k !== 'selam') return;
        c.kim = typeof m.kim === 'string' ? m.kim.slice(0,64) : '';
        c.ad = temiz(m.ad);
        // Ağı sessizce giden oyuncu aynı adla döndüyse (henüz düşmüş sayılmadan) eski yerine geçsin.
        if (c.ad && c.ad !== 'Oyuncu') for (const eski of Ag.bag.values()) if (eski.kim && eski.kim !== c.kim && eski.ad === c.ad && Date.now() - eski.sonD > 3500) { c.kim = eski.kim; break; }
        // Eski kanalın geç kapanması yeni oyuncuyu bota çevirmesin.
        for (const [key, eski] of Ag.bag) if (c.kim && eski.kim === c.kim) {
          Ag.bag.delete(key);
          eski.git(); id = key;
          at(eski,{k:'devral'});
          setTimeout(() => eski.close(), 250);
        }
        const onceki = giden.get('k:' + c.kim) || giden.get('a:' + c.ad);
        if (onceki && !Ag.bag.has(onceki)) id = onceki;
        if (Ag.bag.size >= 7) { bitti = true; at(c,{k:'dolu'}); setTimeout(() => c.close(),400); return; }
        Ag.bag.set(id,c);
        Ag.geldi(id,{...m,kim:c.kim});
        return;
      }
      if (m.k === 'pi') at(c,{k:'po',a:m.a});
      else Ag.veri(m,id);
    };
    c.on('data',al);
    c.on('open',()=>{if(c.bekleyen){al(c.bekleyen);delete c.bekleyen;}});
  });
  /* sessizce kopanları da yakala */
  setInterval(() => { const n = Date.now(); Ag.bag.forEach(c => { if (n - c.sonD > 9000) { try { c.close(); } catch (e) {} c.git(); } }); }, 2000);
  Ag.durum('');
}
async function katil() {
  await yukle(); peer = await ac(); let son;
  for (let i = 0; i < 14; i++) {
    Ag.durum(i ? 'Kurucu bekleniyor' : 'Odaya bağlanıyorsun');
    try {
      await new Promise((r,h) => {
        const c = peer.connect('bv-kacis-' + kod, { reliable:true });
        let ok=false, kapali=false;
        const sonlandir = e => {
          if (kapali) return;
          kapali=true; clearTimeout(t); peer.off?.('error',hata);
          if (ev===c) {
            ev=null;
            if (e.son) Ag.durum(e.message,true);
            else { Ag.koptu(); yeniden(); }
          } else if (!ok) h(e);
          if (c.open) c.close();
        };
        const t=setTimeout(()=>sonlandir(new Error('Odaya bağlanılamadı.')),5000);
        const hata=e=>{if (!ok && e?.type==='peer-unavailable') sonlandir(new Error('Kurucu henüz hazır değil.'));};
        peer.on('error',hata);
        c.on('open',()=>kapali ? c.close() : at(c,{k:'selam',ad:Ag.ad||'Oyuncu',hayvan:Ag.hayvan,kim:Ag.kim}));
        c.on('close',()=>sonlandir(new Error('Bağlantı koptu.')));
        c.on('error',sonlandir);
        c.on('data',m=>{
          if(kapali || !m || typeof m!=='object') return;
          if(m.k==='dolu'||m.k==='devral') return sonlandir(Object.assign(new Error(m.k==='dolu'?'Oda dolu.':'Diğer bağlantın etkin.'),{son:true}));
          if(m.k==='po'){Ag.rtt+=(Math.min(.6,(performance.now()-m.a)/1000)-Ag.rtt)*.15;return;}
          if(!ok){ok=true;clearTimeout(t);peer.off?.('error',hata);ev=c;Ag.rol='katil';r();}
          Ag.veri(m);
        });
      });
      son = null; break;
    } catch (e) { son = e; if (e.son) break; await bekle(1500); }
  }
  if (son) throw son; Ag.durum('');
}
/* kısa kopmada geri dön: kurucu aynı kimliğe eski yerini verir */
async function yeniden() { let son; for (let i = 0; i < 10; i++) { try { await bekle(Math.min(800 + i * 1500, 5000)); try { peer.destroy(); } catch (e) {} await katil(); return; } catch (e) { son = e; if (e.son) break; } } Ag.durum(son && son.message || 'Bağlanılamadı.', true); }
try { Ag.kim = sessionStorage.getItem('kc_kim') || crypto.randomUUID?.() || Math.random().toString(36).slice(2); sessionStorage.setItem('kc_kim', Ag.kim); } catch (e) { Ag.kim = crypto.randomUUID?.() || Math.random().toString(36).slice(2); }
setInterval(() => { if (Ag.rol === 'katil') Ag.yolla({ k: 'pi', a: performance.now() }); }, 1000);
Ag.baslat = async () => { if (!Ag.oda) return; try { if (rol === 'host') await kur(); else await katil(); } catch (e) { Ag.rol = 'off'; Ag.durum(e && e.type === 'unavailable-id' ? 'Bu oda zaten açık.' : e && e.message || 'Bağlanılamadı.', true); } };
addEventListener('pagehide', () => { try { if (peer) peer.destroy(); } catch (e) {} });
})();
