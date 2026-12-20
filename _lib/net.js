/* ===================== Net: PeerJS (WebRTC) oda sistemi =====================
 * Hesap gerekmez. Ev sahibi "Oda kur" der, 4 harfli kod çıkar; diğerleri kodla
 * ya da davet linkiyle (?oda=KOD) katılır. Telefonlar WebRTC ile doğrudan bağlanır;
 * eşleştirme için PeerJS'in ücretsiz herkese açık sunucusu kullanılır.
 *
 * Sayfada ÖNCE şu satır olmalı (head içinde):
 *   <script src="https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js"></script>
 *
 * Topoloji: yıldız. Bütün doğru oyun durumu ev sahibinde (host) hesaplanır.
 *
 * API:
 *   Net.init(gameId)                 // oyun kimliği, ör. "poker" (aynı kodlar oyunlar arasında çakışmasın)
 *   await Net.host(name, code?)      // oda kur. code verilmezse rastgele. Hata: kod doluysa
 *   await Net.join(code, name)       // odaya katıl. Hata: oda yoksa / bağlanamazsa
 *   Net.leave()
 *   Net.isHost(), Net.me(), Net.code(), Net.connected()
 *   Net.players()  -> [{peer, name, isMe, isHost, mine}]  (sıralı, host ilk)
 *   Net.setMine(patch)               // kendi herkese açık küçük alanların (ör. {ready:true})
 *   Net.onUpdate(fn)                 // oyuncu listesi ya da durum değişince
 *
 *   // host -> herkes
 *   Net.publish(state)               // ortak oyun durumu (herkes görür)
 *   Net.state()                      // son yayınlanan durum (host dahil)
 *   Net.emit(topic, data) / Net.on(topic, fn(data))   // anlık olaylar (ör. çizgi, efekt)
 *
 *   // oyuncu -> host
 *   Net.act(obj)                     // hamle; host'ta Net.onAction(fn(peer, obj)) tetiklenir (host'un kendi hamlesi dahil)
 *
 *   // host -> tek oyuncu (gizli: kartlar, kelime, rol). Bağlantı şifreli (DTLS), sadece o kişiye gider.
 *   Net.whisper(peer, obj)           // host kendine de gönderebilir
 *   Net.secret()                     // bu cihaza gelen son gizli nesne
 *   Net.onWhisper(fn(obj))
 *
 *   Net.onClose(fn(reason))          // bağlantı koptu / host ayrıldı
 *   Net.randomCode(), Net.inviteLink(code), Net.codeFromUrl()
 * ============================================================================ */
const Net = (() => {
  let gid = "oyun", peer = null, hostConn = null, conns = {}, myId = null, hostId = null, roomCode = null;
  let amHost = false, myName = "", mine = {}, roster = [], state = null, secretObj = null;
  const L = { update: [], action: [], whisper: [], close: [], topics: {} };
  const PREFIX = "dcoyun-v1-";
  const clean = (s, n = 16) => String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, n);
  const fire = (arr, ...a) => arr.forEach(fn => { try { fn(...a); } catch (e) { console.error(e); } });
  const pid = code => PREFIX + gid + "-" + String(code).toUpperCase().replace(/[^A-Z0-9]/g, "");

  function init(gameId) { gid = String(gameId || "oyun").toLowerCase().replace(/[^a-z0-9]/g, ""); return typeof Peer !== "undefined"; }

  function makePeer(id) {
    return new Promise((res, rej) => {
      if (typeof Peer === "undefined") return rej(new Error("Bağlantı kütüphanesi yüklenemedi. İnternetini kontrol et."));
      const p = id ? new Peer(id, { debug: 0 }) : new Peer({ debug: 0 });
      const t = setTimeout(() => { rej(new Error("Sunucuya bağlanılamadı, tekrar dene.")); try { p.destroy(); } catch (e) {} }, 15000);
      p.on("open", i => { clearTimeout(t); res(p); });
      p.on("error", e => { clearTimeout(t); rej(e); });
    });
  }

  /* ---------- host ---------- */
  function rosterPublic() { return roster.map(r => ({ peer: r.peer, name: r.name, mine: r.mine || {} })); }
  function broadcast(msg, except) { Object.entries(conns).forEach(([id, c]) => { if (id !== except && c.open) { try { c.send(msg); } catch (e) {} } }); }
  function sendRoster() { broadcast({ k: "r", r: rosterPublic() }); fire(L.update); }

  async function host(name, code) {
    leave(); myName = clean(name) || "Oyuncu"; amHost = true;
    let tries = code ? 1 : 6, last;
    while (tries-- > 0) {
      const c = code ? String(code).toUpperCase() : randomCode();
      try { peer = await makePeer(pid(c)); roomCode = c; break; }
      catch (e) { last = e; if (e && e.type === "unavailable-id") { if (code) throw new Error("Bu kodla zaten bir oda var."); continue; } throw new Error(e && e.message || "Oda kurulamadı"); }
    }
    if (!peer) throw last || new Error("Oda kurulamadı");
    myId = peer.id; hostId = myId;
    roster = [{ peer: myId, name: myName, mine }];
    peer.on("connection", conn => {
      conn.on("open", () => {
        conn.on("data", d => onHostData(conn, d));
      });
      conn.on("close", () => dropPeer(conn.peer));
      conn.on("error", () => dropPeer(conn.peer));
    });
    peer.on("disconnected", () => { try { peer.reconnect(); } catch (e) {} });
    fire(L.update);
    return roomCode;
  }
  function dropPeer(id) {
    if (!conns[id]) return;
    delete conns[id]; roster = roster.filter(r => r.peer !== id);
    fire(L.action, id, { t: "_leave" }); sendRoster();
  }
  function onHostData(conn, d) {
    if (!d || typeof d !== "object") return;
    const id = conn.peer;
    if (d.k === "hello") {
      if (roster.length >= 16) { try { conn.send({ k: "full" }); } catch (e) {} setTimeout(() => conn.close(), 300); return; }
      conns[id] = conn;
      let nm = clean(d.name) || "Oyuncu"; const base = nm; let i = 2;
      while (roster.some(r => r.name === nm)) nm = base.slice(0, 13) + " " + (i++);
      roster = roster.filter(r => r.peer !== id).concat([{ peer: id, name: nm, mine: {} }]);
      conn.send({ k: "welcome", me: id, host: myId, r: rosterPublic(), s: state });
      sendRoster(); fire(L.action, id, { t: "_join" });
      return;
    }
    if (!conns[id]) return;
    if (d.k === "a") fire(L.action, id, d.a || {});
    else if (d.k === "m") { const r = roster.find(x => x.peer === id); if (r) { r.mine = Object.assign({}, r.mine, d.m || {}); sendRoster(); } }
  }

  /* ---------- client ---------- */
  async function join(code, name) {
    leave(); myName = clean(name) || "Oyuncu"; amHost = false;
    roomCode = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (roomCode.length < 3) throw new Error("Oda kodunu yaz.");
    peer = await makePeer();
    myId = peer.id;
    return new Promise((res, rej) => {
      let done = false;
      const t = setTimeout(() => { if (!done) { done = true; rej(new Error("Oda bulunamadı ya da bağlantı kurulamadı.")); leave(); } }, 15000);
      peer.on("error", e => { if (!done && e && e.type === "peer-unavailable") { done = true; clearTimeout(t); rej(new Error("Bu kodla oda yok.")); leave(); } });
      const c = peer.connect(pid(roomCode), { reliable: true });
      hostConn = c;
      c.on("open", () => c.send({ k: "hello", name: myName }));
      c.on("data", d => {
        if (!d || typeof d !== "object") return;
        if (d.k === "full") { if (!done) { done = true; clearTimeout(t); rej(new Error("Oda dolu.")); } return; }
        if (d.k === "welcome") { hostId = d.host; roster = d.r || []; state = d.s; if (!done) { done = true; clearTimeout(t); res(true); } fire(L.update); return; }
        if (d.k === "r") { roster = d.r || []; fire(L.update); }
        else if (d.k === "s") { state = d.s; fire(L.update); }
        else if (d.k === "e") { fire(L.topics[d.t] || [], d.d); }
        else if (d.k === "w") { secretObj = d.w; fire(L.whisper, d.w); fire(L.update); }
      });
      c.on("close", () => { if (done) fire(L.close, "Ev sahibiyle bağlantı koptu."); });
      peer.on("disconnected", () => { try { peer.reconnect(); } catch (e) {} });
    });
  }

  function leave() {
    try { if (hostConn) hostConn.close(); } catch (e) {}
    Object.values(conns).forEach(c => { try { c.close(); } catch (e) {} });
    try { if (peer) peer.destroy(); } catch (e) {}
    peer = null; hostConn = null; conns = {}; roster = []; state = null; secretObj = null; amHost = false; hostId = null; myId = null; mine = {};
  }

  /* ---------- ortak ---------- */
  function publish(s) { if (!amHost) return; state = s; broadcast({ k: "s", s }); fire(L.update); }
  function emit(topic, data) { if (!amHost) return; broadcast({ k: "e", t: topic, d: data }); fire(L.topics[topic] || [], data); }
  function act(obj) {
    if (amHost) { queueMicrotask(() => fire(L.action, myId, obj || {})); return; }
    if (hostConn && hostConn.open) { try { hostConn.send({ k: "a", a: obj }); } catch (e) {} }
  }
  function whisper(id, obj) {
    if (!amHost) return;
    if (id === myId) { secretObj = obj; fire(L.whisper, obj); fire(L.update); return; }
    const c = conns[id]; if (c && c.open) { try { c.send({ k: "w", w: obj }); } catch (e) {} }
  }
  function setMine(patch) {
    mine = Object.assign({}, mine, patch);
    if (amHost) { const r = roster.find(x => x.peer === myId); if (r) r.mine = Object.assign({}, r.mine, patch); sendRoster(); }
    else if (hostConn && hostConn.open) { try { hostConn.send({ k: "m", m: patch }); } catch (e) {} }
  }
  function players() { return roster.map(r => ({ peer: r.peer, name: clean(r.name), isMe: r.peer === myId, isHost: r.peer === hostId, mine: r.mine || {} })); }
  function randomCode() { return Array.from({ length: 4 }, () => "ABCDEFGHJKLMNPRSTUVYZ"[Math.floor(Math.random() * 21)]).join(""); }
  function inviteLink(code) { const u = new URL(location.href); u.searchParams.set("oda", code || roomCode || ""); return u.toString(); }
  function codeFromUrl() { try { return (new URL(location.href).searchParams.get("oda") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8); } catch (e) { return ""; } }

  return {
    init, host, join, leave, publish, emit, act, whisper, setMine, players, randomCode, inviteLink, codeFromUrl,
    isHost: () => amHost, me: () => myId, code: () => roomCode, connected: () => !!(amHost ? peer : (hostConn && hostConn.open)),
    state: () => state, secret: () => secretObj,
    onUpdate: f => L.update.push(f), onAction: f => L.action.push(f), onWhisper: f => L.whisper.push(f), onClose: f => L.close.push(f),
    on: (t, f) => (L.topics[t] = L.topics[t] || []).push(f)
  };
})();
/* =================== /Net =================== */
