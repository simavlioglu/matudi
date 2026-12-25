/* 101 Okey: ekran, ıstaka, sesler ve oda. Kurallar okey101-motor.js'te. */
(function () {
  'use strict';
  var O = window.O101;
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  var SLOT = 32, COL = 16;
  var COLORS = O.COLORS;
  var COLOR_TR = { red: 'Kırmızı', blue: 'Mavi', black: 'Siyah', yellow: 'Sarı' };
  var AV = ['#6fd3c1', '#ff9c6b', '#ffd43f', '#ffb3c4'];
  var BOT = ['Sen', 'Tarık', 'Kemal Abi', 'Ayşe'];
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l3 6.6 7 .8-5.2 4.9 1.4 7.1L12 17.9 5.800 21.400l1.400-7.1L2 9.4l7-.8z"/></svg>';
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var qs = new URLSearchParams(location.search);
  var hayvanlar = ['ayi', 'kedi', 'tilki', 'kopek', 'boga', 'baykus', 'dinozor', 'maymun'];
  var benHy = qs.get('hayvan'), salon = hayvanlar.indexOf(benHy) >= 0, maskot = null;

  var secim = { hands: 5, katlamali: false, esli: false };
  try { var kayit = JSON.parse(localStorage.getItem('bv_okey101') || '{}'); if ([1, 3, 5, 7, 9].indexOf(kayit.hands) >= 0) secim.hands = kayit.hands; secim.katlamali = !!kayit.katlamali; } catch (e) { }

  /* ===================== ses ===================== */
  var actx = null, soundOn = true, noise = null;
  function ctx() {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    if (!noise) {
      var len = Math.floor(actx.sampleRate * .08); noise = actx.createBuffer(1, len, actx.sampleRate);
      var d = noise.getChannelData(0); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * .22));
    }
    return actx;
  }
  function tone(type, f0, f1, vol, dur, when) {
    var c = actx, t = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .01);
  }
  function knock(freq, q, vol, dur, when) {
    var c = actx, t = c.currentTime + (when || 0), s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noise; bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(bp); bp.connect(g); g.connect(c.destination); s.start(t); s.stop(t + dur + .01);
  }
  function sfx(k) {
    if (!soundOn) return;
    try {
      ctx();
      if (k === 'rack' || k === 'pick') { var p = k === 'pick'; knock(p ? 1850 : 1450 + Math.random() * 240, 3.2, p ? .22 : .36, .042); tone('triangle', p ? 760 : 540 + Math.random() * 110, 210, .18, .035); }
      else if (k === 'clack') { knock(1150 + Math.random() * 220, 2, .48, .068); tone('triangle', 420 + Math.random() * 90, 125, .32, .07); }
      else if (k === 'draw') tone('sine', 340, 560, .2, .075);
      else if (k === 'open') { for (var i = 0; i < 4; i++) knock(1200 + i * 130, 2.4, .4, .06, i * .07); tone('triangle', 392, 392, .12, .18, .05); tone('triangle', 523, 523, .12, .25, .18); }
      else if (k === 'ceza') { tone('sawtooth', 220, 140, .16, .22); tone('sawtooth', 165, 90, .16, .3, .2); }
      else if (k === 'sira') { tone('sine', 660, 660, .14, .09); tone('sine', 880, 880, .14, .14, .1); }
      else if (k === 'tik') tone('square', 900, 900, .05, .03);
      else if (k === 'win') [523.25, 659.25, 783.99, 1046.5].forEach(function (f, n) { tone('triangle', f, f, .24, .32, n * .09); });
    } catch (e) { }
  }
  function buzz(ms) { try { if (soundOn && navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }

  /* ===================== taş çizimi ===================== */
  var V = null;                  /* son görünüm */
  function isOkey(t) { return !!V && O.isJoker(t, V.okey); }
  function tileEl(t) {
    if (!t) return el('div', 'tas arka');
    var d = el('div', 'tas');
    if (t.fake) { d.className = 'tas sahte'; d.innerHTML = STAR; d.title = 'Sahte okey'; return d; }
    d.className = 'tas c-' + t.color + (isOkey(t) ? ' okey' : '');
    d.append(el('b', '', String(t.num)), el('i'));
    return d;
  }
  var tileName = function (t) { return t.fake ? 'Sahte okey' : COLOR_TR[t.color] + ' ' + t.num; };

  /* ===================== oyun sahibi (tek kişilik ve oda kuran) ===================== */
  var mode = 'idle';             /* idle | solo | host | client */
  var G = null, matchNo = 0, ctrl = ['me', null, null, null], myName = 'Sen', roomCode = '', started = false, hostConn = null, need = 0;
  var botTimer = 0, turnEnd = 0, turnKey = '';
  var TURN_SOLO = 90000, TURN_ODA = 60000;
  var seatName = function (i) { return ctrl[i] === 'me' ? (mode === 'solo' ? 'Sen' : myName) : ctrl[i] ? ctrl[i].bvName : (i === 0 ? 'Bot' : BOT[i]); };

  function newMatch() {
    if (mode === 'client') return;
    matchNo++;
    G = O.newMatch(secim);
    newHand();
  }
  function newHand() {
    if (mode === 'client' || !G) return;
    if (G.matchOver) return newMatch();
    O.deal(G); turnKey = '';
    publish();
  }
  function viewFor(s) {
    var rel = function (a) { return (a - s + 4) % 4; }, abs = function (r) { return (r + s) % 4; };
    var four = function (f) { return [0, 1, 2, 3].map(function (r) { return f(abs(r)); }); };
    var over = null;
    if (G.over) over = { winner: G.over.winner < 0 ? -1 : rel(G.over.winner), flags: G.over.flags, total: four(function (a) { return G.over.total[a]; }), pen: four(function (a) { return G.over.pen[a]; }) };
    var ev = Object.assign({}, G.ev, { seat: rel(G.ev.seat) });
    if (ev.kind === 'deck') delete ev.tile;
    return {
      round: matchNo * 100 + G.handNo, handNo: G.handNo, hands: G.opts.hands, katlamali: G.opts.katlamali, esli: G.opts.esli, matchOver: G.matchOver,
      indicator: G.indicator, hand: G.hands[s], must: s === G.turn ? G.must : 0, returned: G.returned, deck: G.deck.length,
      piles: four(function (a) { var p = G.discards[a]; return { n: p.length, top: p.length ? p[p.length - 1] : null }; }),
      melds: G.melds.map(function (m) { return { type: m.type, c: m.c, n: m.n, owner: rel(m.owner), items: m.items }; }),
      opened: four(function (a) { return G.opened[a]; }), openSum: four(function (a) { return G.openSum[a]; }), count: four(function (a) { return G.hands[a].length; }),
      pen: four(function (a) { return G.pen[a]; }), turn: rel(G.turn), phase: G.phase, need: G.need, needPairs: G.needPairs, over: over,
      history: G.history.map(function (h) { return four(function (a) { return h[a]; }); }), ev: ev,
      names: four(seatName), hayvan: four(function (a) { var h = a ? ctrl[a] && ctrl[a].bvHy : benHy; return hayvanlar.indexOf(h) >= 0 ? h : hayvanlar[a]; }),
      left: G.over ? 0 : Math.max(0, turnEnd - Date.now()), total: mode === 'host' ? TURN_ODA : TURN_SOLO
    };
  }
  function publish() {
    clearTimeout(botTimer);
    if (!G || !G.ev) return;
    if (!G.over) {
      var key = G.handNo + ':' + G.turnNo;
      if (key !== turnKey) { turnKey = key; turnEnd = Date.now() + (mode === 'host' ? TURN_ODA : TURN_SOLO) + (G.ev.kind === 'deal' ? 3000 : 0); }
    }
    for (var s = 1; s < 4; s++) if (ctrl[s]) BVOda.send(ctrl[s], { k: 'v', v: viewFor(s) });
    applyView(viewFor(0));
    schedule();
  }
  function schedule() {
    clearTimeout(botTimer);
    if (!G || G.over) return;
    if (!ctrl[G.turn]) {
      var wait = G.ev.kind === 'deal' ? 2600 : G.ev.kind === 'open' ? 1100 : G.ev.kind === 'work' || G.ev.kind === 'swap' ? 650 : G.phase === 'draw' ? 750 : 900;
      botTimer = setTimeout(botStep, wait + Math.random() * 500);
    } else botTimer = setTimeout(function () { O.timeUp(G); publish(); }, Math.max(300, turnEnd - Date.now()));
  }
  function botStep() {
    if (!G || G.over || ctrl[G.turn]) return;
    var s = G.turn, r = O.act(G, s, O.botAction(G, s));
    if (!r.ok) O.timeUp(G);
    publish();
  }
  function cleanAction(a) {
    var int = function (v) { return Number.isInteger(v) ? v : -1; };
    return {
      t: String(a.t), id: int(a.id), meld: int(a.meld), pairs: a.pairs === true, end: a.end === 'start' ? 'start' : 'end',
      groups: Array.isArray(a.groups) ? a.groups.slice(0, 16).map(function (g) { return Array.isArray(g) ? g.slice(0, 13).map(int) : []; }) : null
    };
  }
  function doAct(s, a) {
    var r = O.act(G, s, a);
    if (r.ok) publish();
    else if (s === 0) { toast(r.msg, true); applyView(viewFor(0)); }
    else if (ctrl[s]) { BVOda.send(ctrl[s], { k: 'toast', m: r.msg }); BVOda.send(ctrl[s], { k: 'v', v: viewFor(s) }); }
    return r.ok;
  }
  function request(a) {
    if (!V || V.over) return;
    if (mode === 'client') BVOda.send(hostConn, { k: 'a', a: a, round: V.round });
    else doAct(0, a);
  }

  /* ===================== gelen görünümü doğrula ve çiz ===================== */
  function safeTile(t) {
    if (!t || !Number.isInteger(t.id) || t.id < 1 || t.id > 106) return null;
    if (t.fake === true) return { id: t.id, color: 'fake', num: 0, fake: true };
    if (COLORS.indexOf(t.color) < 0 || !Number.isInteger(t.num) || t.num < 1 || t.num > 13) return null;
    return { id: t.id, color: t.color, num: t.num, fake: false };
  }
  var int = function (v, a, b) { return Number.isInteger(v) && v >= a && v <= b ? v : a; };
  var four = function (a, f) { return [0, 1, 2, 3].map(function (i) { return f(Array.isArray(a) ? a[i] : null, i); }); };
  function safeView(v) {
    if (!v || typeof v !== 'object' || !Array.isArray(v.hand) || !Array.isArray(v.melds)) return null;
    var ind = safeTile(v.indicator); if (!ind || ind.fake) return null;
    var num = function (x) { return int(x, -99999, 999999); };
    var melds = v.melds.slice(0, 60).map(function (m) {
      var type = m && ['run', 'set', 'pair'].indexOf(m.type) >= 0 ? m.type : null;
      var items = m && Array.isArray(m.items) ? m.items.slice(0, 13).map(function (x) {
        var t = safeTile(x && x.t); return t && { t: t, c: COLORS.indexOf(x.c) >= 0 ? x.c : null, n: int(x.n, 1, 13), j: x.j === true };
      }).filter(Boolean) : [];
      return type && items.length >= 2 ? { type: type, c: COLORS.indexOf(m.c) >= 0 ? m.c : null, n: int(m.n, 0, 13), owner: int(m.owner, 0, 3), items: items } : null;
    }).filter(Boolean);
    var over = v.over && typeof v.over === 'object' ? {
      winner: int(v.over.winner, -1, 3), flags: { elden: !!(v.over.flags || {}).elden, okey: !!(v.over.flags || {}).okey, cift: !!(v.over.flags || {}).cift },
      total: four(v.over.total, num), pen: four(v.over.pen, num)
    } : null;
    var ev = v.ev || {};
    return {
      round: num(v.round), handNo: int(v.handNo, 1, 99), hands: int(v.hands, 1, 99), katlamali: !!v.katlamali, esli: !!v.esli, matchOver: !!v.matchOver,
      indicator: ind, okey: O.okeyFrom(ind), hand: v.hand.slice(0, 22).map(safeTile).filter(Boolean), must: int(v.must, 0, 106), returned: !!v.returned, deck: int(v.deck, 0, 106),
      piles: four(v.piles, function (p) { var top = safeTile(p && p.top); return { n: top ? int(p.n, 1, 106) : 0, top: top }; }),
      melds: melds, opened: four(v.opened, function (x) { return x === 'seri' || x === 'cift' ? x : null; }),
      openSum: four(v.openSum, num), count: four(v.count, function (x) { return int(x, 0, 22); }), pen: four(v.pen, num),
      turn: int(v.turn, 0, 3), phase: v.phase === 'draw' ? 'draw' : 'play', need: int(v.need, 101, 999), needPairs: int(v.needPairs, 5, 12), over: over,
      history: (Array.isArray(v.history) ? v.history.slice(0, 99) : []).map(function (h) { return four(h, num); }),
      ev: { n: num(ev.n), kind: String(ev.kind), seat: int(ev.seat, 0, 3), tile: safeTile(ev.tile), back: safeTile(ev.back), meld: int(ev.meld, 0, 59), from: int(ev.from, 0, 59), sum: num(ev.sum), pairs: !!ev.pairs, pen: ev.pen === 'okey' || ev.pen === 'islek' ? ev.pen : null },
      names: four(v.names, function (n) { return BVOda.clean(n) || 'Oyuncu'; }),
      hayvan: four(v.hayvan, function (h, i) { return hayvanlar.indexOf(h) >= 0 ? h : hayvanlar[i]; }),
      left: Math.min(120000, Math.max(0, +v.left || 0)), total: int(v.total, 1000, 120000)
    };
  }

  var rack = new Array(SLOT).fill(null), sel = -1, wantSlot = -1, lastEv = 0, endAt = 0, overShown = 0, reported = 0, dealing = false, flyFrom = null, drawFrom = null, lastTick = 0;

  function myTurn() { return !!V && V.turn === 0 && !V.over; }
  function canPlay() { return myTurn() && V.phase === 'play'; }
  function canDraw() { return myTurn() && V.phase === 'draw'; }
  var tileById = function (id) { return V && V.hand.filter(function (t) { return t.id === id; })[0]; };

  function freeSlot() {
    var i;
    for (i = SLOT - 1; i >= COL; i--) if (!rack[i] && (i === COL || !rack[i - 1])) return i;
    for (i = SLOT - 1; i >= 0; i--) if (!rack[i]) return i;
    return -1;
  }

  function applyView(raw) {
    var v = safeView(raw); if (!v) return;
    var prev = V, newRound = !prev || prev.round !== v.round;
    var from = captureRects(v.ev);
    V = v;
    endAt = v.left ? performance.now() + v.left : 0;
    var drew = null;
    if (newRound) {
      cancelDrag(); clearFlights(); sel = -1; wantSlot = -1; flyFrom = drawFrom = null;
      lastEv = 0; overShown = 0;
      $('winModal').classList.remove('open'); $('startModal').classList.remove('open');
      rack = new Array(SLOT).fill(null);
      var mixed = v.hand.slice();
      mixed.forEach(function (t, i) { rack[i < 11 ? i : COL + i - 11] = t; });
      slotEls.forEach(function (e) { e._key = null; });
    } else {
      var ids = {}; v.hand.forEach(function (t) { ids[t.id] = t; });
      rack = rack.map(function (t) { return t && ids[t.id] ? ids[t.id] : null; });
      var have = {}; rack.forEach(function (t) { if (t) have[t.id] = 1; });
      v.hand.forEach(function (t) {
        if (have[t.id]) return;
        var i = wantSlot >= 0 && !rack[wantSlot] ? wantSlot : freeSlot(); wantSlot = -1;
        if (i >= 0) { rack[i] = t; drew = t; }
      });
      if (sel >= 0 && !rack[sel]) sel = -1;
      if (drag && drag.kind === 'rack' && (!rack[drag.from] || rack[drag.from].id !== drag.id)) cancelDrag();
    }
    render();
    var ev = v.ev, fresh = ev.n !== lastEv;
    lastEv = ev.n;
    if (newRound) {
      if (ev.kind === 'deal') dealAnim();
    } else if (fresh) animate(ev, from, drew, prev);
    if (myTurn() && (newRound || !prev || prev.turn !== 0) && !dealing) { banner('Sıra sende'); sfx('sira'); buzz(25); }
    if (v.over && overShown !== v.round) {
      overShown = v.round;
      var round = v.round;
      setTimeout(function () { if (V && V.round === round) showEnd(); }, 1500);
      if (v.matchOver && reported !== v.round) {
        reported = v.round;
        var won = winners().indexOf(0) >= 0;
        try { window.parent.postMessage({ type: 'bv_finish', game: 'okey3d', title: '101 Okey', win: won, score: won ? 450 : 60 }, '*'); } catch (e) { }
      }
    }
  }

  /* ===================== animasyon ===================== */
  function rectOf(node) { var r = node && node.getBoundingClientRect(); return r && r.width ? { x: r.left, y: r.top, w: r.width, h: r.height } : null; }
  var seatEl = function (s) { return $('kim' + s); };
  var pileEl = function (s) { return $('kose' + s).querySelector('.yer'); };
  function captureRects(ev) {
    if (!V || !ev) return {};
    return { deck: rectOf($('yigin')), pile: [0, 1, 2, 3].map(function (s) { return rectOf(pileEl(s)); }), slots: rackRects() };
  }
  function rackRects() {
    var m = {}; slotEls.forEach(function (e, i) { if (rack[i]) m[rack[i].id] = rectOf(e); }); return m;
  }
  function clearFlights() { document.querySelectorAll('.ucan').forEach(function (e) { e.remove(); }); dealing = false; }
  function fly(tile, a, b, dur, done, delay) {
    if (!a || !b || calm) { if (done) done(); return; }
    var box = el('div', 'ucan'); box.style.width = b.w + 'px'; box.style.height = b.h + 'px'; box.append(tileEl(tile));
    document.body.append(box);
    var sx = a.w / b.w, sy = a.h / b.h, mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - 46;
    var at = function (x, y, kx, ky, rot) { return 'translate(' + x + 'px,' + y + 'px) scale(' + kx + ',' + ky + ') rotate(' + rot + 'deg)'; };
    box.style.transformOrigin = '0 0';
    var an = box.animate([
      { transform: at(a.x, a.y, sx, sy, 0), opacity: delay ? 0 : 1 },
      { transform: at(mx, my, (sx + 1) / 2 * 1.14, (sy + 1) / 2 * 1.14, b.x > a.x ? 9 : -9), opacity: 1, offset: .5 },
      { transform: at(b.x, b.y, 1, 1, 0), opacity: 1 }
    ], { duration: dur, delay: delay || 0, easing: 'cubic-bezier(.35,.1,.3,1)', fill: 'both' });
    var bitti = false, son = function () { if (bitti) return; bitti = true; box.remove(); if (done) done(); };
    an.onfinish = son; setTimeout(son, dur + (delay || 0) + 250);   /* arka planda animasyon durursa taş gizli kalmasın */
  }
  function flyToSlot(tile, a, dur) {
    var i = rack.findIndex(function (t) { return t && t.id === tile.id; }), s = slotEls[i]; if (!s || !a) return;
    var b = rectOf(s); s.classList.add('bekle'); s._wait = tile.id;
    fly(tile, a, b, dur || 420, function () { slotEls.forEach(function (x) { if (x._wait === tile.id) { x._wait = 0; x.classList.remove('bekle'); } }); sfx('rack'); });
  }
  function animate(ev, from, drew, prev) {
    var s = ev.seat, mine = s === 0;
    if (ev.kind === 'deck') {
      sfx('draw');
      if (mine && drew) { flyToSlot(drew, drawFrom || from.deck); buzz(10); }
      else fly(null, from.deck, rectOf(seatEl(s).querySelector('.av')), 460, function () { sfx('rack'); });
    } else if (ev.kind === 'left' && ev.tile) {
      sfx('draw');
      if (mine && drew) flyToSlot(drew, drawFrom || from.pile[3]);
      else fly(ev.tile, from.pile[(s + 3) % 4], rectOf(seatEl(s).querySelector('.av')), 480, function () { sfx('rack'); });
    } else if (ev.kind === 'discard' && ev.tile) {
      var a = mine ? (flyFrom || (from.slots && from.slots[ev.tile.id])) : rectOf(seatEl(s).querySelector('.av'));
      var box = pileEl(s), b = rectOf(box); box.style.visibility = 'hidden';
      fly(ev.tile, a, b, 420, function () { box.style.visibility = ''; sfx('clack'); });
      if (ev.pen) {
        banner((mine ? '' : V.names[s] + ': ') + (ev.pen === 'okey' ? 'Okey attın, +101' : 'İşlek taş, +101').replace('attın', mine ? 'attın' : 'attı'), true);
        sfx('ceza'); if (mine) buzz([60, 40, 60]);
      }
    } else if (ev.kind === 'open') {
      sfx('open');
      var src = mine ? null : rectOf(seatEl(s).querySelector('.av')), k = 0;
      document.querySelectorAll('.per').forEach(function (p) {
        if (+p.dataset.i < ev.from) return;
        [].forEach.call(p.children, function (mt) {
          var id = +mt.dataset.id, a2 = mine ? from.slots && from.slots[id] : src;
          var tile = V.melds[+p.dataset.i].items.filter(function (x) { return x.t.id === id; })[0];
          if (!a2 || !tile) return;
          mt.style.visibility = 'hidden';
          fly(tile.t, a2, rectOf(mt), 430, function () { mt.style.visibility = ''; }, k++ * 45);
        });
      });
      if (ev.first) banner((mine ? 'El açtın' : V.names[s] + ' açtı') + ' · ' + ev.sum + (ev.pairs ? ' çift' : ''));
    } else if ((ev.kind === 'work' || ev.kind === 'swap') && ev.tile) {
      var p = document.querySelector('.per[data-i="' + ev.meld + '"]'), mt2 = p && p.querySelector('.mt[data-id="' + ev.tile.id + '"]');
      var a3 = mine ? (flyFrom || (from.slots && from.slots[ev.tile.id])) : rectOf(seatEl(s).querySelector('.av'));
      sfx('clack');
      if (mt2 && a3) { mt2.style.visibility = 'hidden'; fly(ev.tile, a3, rectOf(mt2), 400, function () { mt2.style.visibility = ''; }); }
      if (ev.kind === 'swap' && ev.back) {
        if (mine && drew) flyToSlot(drew, rectOf(p), 520);
        else fly(ev.back, rectOf(p), rectOf(seatEl(s).querySelector('.av')), 520);
        banner(mine ? 'Okeyi aldın' : V.names[s] + ' okeyi aldı');
      }
    } else if (ev.kind === 'return') sfx('rack');
    if (mine) { flyFrom = null; drawFrom = null; }
  }
  function dealAnim() {
    if (calm) return;
    var src = rectOf($('yigin')); if (!src) return;
    dealing = true;
    var round = V.round, k = 0;
    slotEls.forEach(function (s, i) {
      var t = rack[i]; if (!t) return;
      var d = 80 + k++ * 48; s.classList.add('bekle'); s._wait = t.id;
      fly(t, src, rectOf(s), 380, function () { s._wait = 0; s.classList.remove('bekle'); if (i % 2 === 0) sfx('rack'); }, d);
    });
    for (var n = 0; n < 12; n++) (function (n) { var s = 1 + n % 3; fly(null, src, rectOf(seatEl(s).querySelector('.av')), 420, null, 100 + n * 90); })(n);
    setTimeout(function () { if (!V || V.round !== round) return; dealing = false; renderRack(); banner(myTurn() ? 'Bir taş at, başla' : 'Başlıyoruz'); }, 80 + k * 48 + 450);
  }

  var toastT = 0;
  function toast(msg, bad) {
    var t = $('toast'); t.textContent = msg; t.classList.remove('gizli'); t.classList.toggle('kotu', !!bad);
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.add('gizli'); }, 2800);
    if (bad) sfx('tik');
  }
  function banner(text, bad) {
    document.querySelectorAll('.duyuru').forEach(function (e) { e.remove(); });
    var d = el('div', 'duyuru' + (bad ? ' kotu' : '')); d.append(el('b', '', text)); $('stage').append(d); setTimeout(function () { d.remove(); }, 1350);
  }

  /* ===================== ıstaka grupları ===================== */
  function segments() {
    var out = [];
    for (var row = 0; row < 2; row++) {
      var cur = [];
      for (var c = 0; c <= COL; c++) {
        var i = row * COL + c;
        if (c < COL && rack[i]) cur.push(i);
        else if (cur.length) { out.push(cur); cur = []; }
      }
    }
    return out;
  }
  /* ıstakada boşluklarla ayrılmış geçerli perler ve çiftler */
  function onRack() {
    var seri = [], cift = [], sMark = {}, pMark = {}, total = 0;
    segments().forEach(function (seg) {
      var tiles = seg.map(function (i) { return rack[i]; });
      var m = O.readMeld(tiles, V.okey);
      if (m) { seri.push(tiles.map(function (t) { return t.id; })); total += O.points(m); seg.forEach(function (i) { sMark[i] = 1; }); }
      if (tiles.length % 2 === 0) {
        var list = [], all = true;
        for (var k = 0; k < tiles.length; k += 2) { if (!O.readPair([tiles[k], tiles[k + 1]], V.okey)) { all = false; break; } list.push([tiles[k].id, tiles[k + 1].id]); }
        if (all && !m) { cift = cift.concat(list); seg.forEach(function (i) { pMark[i] = 1; }); }
      }
    });
    return { seri: seri, cift: cift, total: total, sMark: sMark, pMark: pMark };
  }
  function place(groups) {
    var out = new Array(SLOT).fill(null), row = 0, col = 0, ok = true;
    groups.forEach(function (g) {
      if (col && col + g.length > COL) { row++; col = 0; }
      g.forEach(function (t) {
        if (col >= COL) { row++; col = 0; }
        if (row > 1) { ok = false; return; }
        out[row * COL + col++] = t;
      });
      col++;
    });
    if (ok) return out;
    out = new Array(SLOT).fill(null); var i = 0;          /* sığmazsa: grupları sırayla doldur */
    groups.forEach(function (g) { g.forEach(function (t) { out[i++] = t; }); if (i < SLOT && SLOT - i > 4) i++; });
    if (out.length > SLOT) { out = new Array(SLOT).fill(null); var k = 0; groups.forEach(function (g) { g.forEach(function (t) { out[k++] = t; }); }); }
    return out;
  }
  function byColor(a, b) { var x = O.norm(a, V.okey), y = O.norm(b, V.okey); return (isOkey(a) - isOkey(b)) || COLORS.indexOf(x.c) - COLORS.indexOf(y.c) || x.n - y.n; }
  function byNumber(a, b) { var x = O.norm(a, V.okey), y = O.norm(b, V.okey); return (isOkey(a) - isOkey(b)) || x.n - y.n || COLORS.indexOf(x.c) - COLORS.indexOf(y.c); }
  function chunk(list, key) {
    var out = [], last = null;
    list.forEach(function (t) { var k = key(t); if (k !== last) { out.push([]); last = k; } out[out.length - 1].push(t); });
    return out;
  }
  function arrange(kind) {
    if (!V || !V.hand.length || dealing) return;
    var hand = rack.filter(Boolean), groups;
    if (kind === 'cift') {
      var p = O.pairs(hand, V.okey), rest = p.rest.slice().sort(byNumber);
      groups = p.pairs.concat(chunk(rest, function (t) { return isOkey(t) ? 'o' : O.norm(t, V.okey).c; }));
      if (p.rest.length) groups = p.pairs.concat([rest]);
    } else {
      var s = (V.must && O.solve(hand, V.okey, { force: V.must })) || O.solve(hand, V.okey);   /* yerden alınan taş dizilime girsin */
      var left = s.rest.slice().sort(byColor);
      groups = s.melds.map(function (m) { return m.items.map(function (x) { return x.t; }); }).concat(chunk(left, function (t) { return isOkey(t) ? 'o' : O.norm(t, V.okey).c; }));
    }
    rack = place(groups); sel = -1; sfx('rack'); render();
  }

  /* ===================== çizim ===================== */
  var slotEls = [];
  function initRack() {
    for (var i = 0; i < SLOT; i++) { var s = el('div', 'slot'); s.dataset.i = i; $(i < COL ? 'sira0' : 'sira1').append(s); slotEls.push(s); }
  }
  function selTile() { return drag && drag.active && drag.kind === 'rack' ? rack[drag.from] : sel >= 0 ? rack[sel] : null; }
  function renderRack() {
    if (!V) return;
    var r = onRack(), move = !calm && !dealing, last = {};
    if (move) slotEls.forEach(function (s) { if (s._id && s.firstChild) last[s._id] = s.firstChild.getBoundingClientRect(); });
    var moved = [];
    slotEls.forEach(function (s, i) {
      var t = rack[i], id = t ? t.id : 0, key = id + (t && isOkey(t) ? 'o' : '');
      s.className = 'slot' + (i === sel ? ' secili' : '') + (r.sMark[i] ? ' seri' : '') + (r.pMark[i] ? ' cift' : '') + (t && s._wait === id ? ' bekle' : '') + (t && V.must === id ? ' zorunlu' : '');
      if (s._key !== key) { s.textContent = ''; if (t) { s.append(tileEl(t)); s.title = tileName(t); if (move && last[id]) moved.push([s, last[id]]); } else s.title = ''; }
      s._key = key; s._id = id;
    });
    moved.forEach(function (m) {
      var b = m[0].firstChild.getBoundingClientRect(), dx = m[1].left - b.left, dy = m[1].top - b.top;
      if (Math.hypot(dx, dy) < 3) return;
      m[0].firstChild.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'translate(' + dx * .4 + 'px,' + (dy * .4 - 14) + 'px) scale(1.07)', offset: .5 }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.3,.9,.3,1)' });
    });
    /* sayaç */
    var c = $('sayac'); c.textContent = '';
    if (V.opened[0]) c.append(el('span', '', V.opened[0] === 'cift' ? 'Çift açtın' : 'Açtın: ' + V.openSum[0]), el('span', '', 'Elde: ' + handSum()));
    else {
      c.append(el('span', r.total >= V.need ? 'yeter' : '', 'Dizili: ' + r.total + ' / ' + V.need), el('span', r.cift.length >= V.needPairs ? 'yeter' : '', 'Çift: ' + r.cift.length + ' / ' + V.needPairs));
    }
  }
  function handSum() { return V.hand.reduce(function (a, t) { return a + O.tileValue(t, V.okey); }, 0); }

  function renderSeats() {
    for (var i = 0; i < 4; i++) {
      var box = seatEl(i);
      if (!box._tx) {
        box._tx = 1;
        var av = el('span', 'av'); av.append(el('b')); av.style.setProperty('--c', AV[i]);
        var tx = el('span', 'tx'); tx.append(el('span', 'nm'), el('span', 'pt'), el('span', 'acik'));
        box.append(av, tx);
      }
      var name = i === 0 && mode === 'solo' ? 'Sen' : V.names[i];
      var av2 = box.querySelector('.av');
      av2.querySelector('b').textContent = name.slice(0, 1).toLocaleUpperCase('tr');
      box.querySelector('.nm').textContent = name + (V.esli && i === 2 ? ' · Eşin' : '');
      var tot = V.history.reduce(function (a, h) { return a + h[i]; }, 0);
      box.querySelector('.pt').textContent = tot + ' puan · ' + V.count[i] + ' taş';
      box.querySelector('.acik').textContent = (V.opened[i] ? (V.opened[i] === 'cift' ? 'Çift açtı' : 'Açtı: ' + V.openSum[i]) : '') + (V.pen[i] ? ' · Ceza ' + V.pen[i] : '');
      box.classList.toggle('aktif', V.turn === i && !V.over);
      if (V.turn !== i) av2.style.setProperty('--p', 0);
      if (salon) {
        if (maskot) { var cv = maskot.koy(String(i), V.hayvan[i]); if (cv.parentNode !== av2) av2.append(cv); }
        if (i && !box.querySelector('.ikramlar')) {
          var row = el('span', 'ikramlar');
          [['🍵', 'Çay'], ['☕', 'Kahve']].forEach(function (x, n) {
            var b = el('button', 'ikram', x[0]); b.type = 'button'; b.title = x[1] + ' gönder';
            b.onclick = (function (seat) { return function (e) { e.stopPropagation(); if (mode === 'client') BVOda.send(hostConn, { k: 'cay', i: seat, n: n }); else ikram(0, seat, n); }; })(i);
            row.append(b);
          });
          box.querySelector('.tx').append(row);
        }
      }
    }
  }

  function renderPiles() {
    var t = selTile(), danger = !!t && !!V && V.hand.length > 1 && (isOkey(t) || O.isIslek(V, t));
    for (var s = 0; s < 4; s++) {
      var k = $('kose' + s), yer = k.querySelector('.yer'), p = V.piles[s];
      yer.textContent = ''; if (p.top) { yer.append(tileEl(p.top)); k.title = tileName(p.top); } else k.title = '';
      var take = s === 3 && canDraw() && !!p.top && !V.returned;
      var put = s === 0 && canPlay();
      k.className = 'kose k' + s + (p.n > 1 ? ' dolu' : '') + (take ? ' al' : '') + (put && (t || V.hand.length === 1) ? ' at' : '') + (put && danger ? ' tehlike' : '');
      k.querySelector('small').textContent = s === 0 ? (put && danger ? (isOkey(t) ? 'Okey! +101' : 'İşlek! +101') : put ? 'Buraya at' : 'Attığın') : s === 3 ? (take ? 'Yerden al' : 'Soldaki') : '';
    }
  }

  function renderDeck() {
    $('desteSayi').textContent = V.deck + ' taş';
    $('deste').classList.toggle('al', canDraw() && V.deck > 0);
    var g = $('gostergeYer'); g.textContent = ''; g.append(tileEl(V.indicator));
    var o = $('okeyYer'); o.textContent = ''; o.append(tileEl({ id: 0, color: V.okey.color, num: V.okey.num, fake: false }));
    $('elPill').textContent = 'El ' + V.handNo + '/' + V.hands + (V.esli ? ' · Eşli' : '');
    $('barajPill').textContent = 'Açma ' + V.need + (V.katlamali ? ' · Katlamalı' : '');
  }

  function renderMelds() {
    var seri = $('alanSeri'), cift = $('alanCift');
    seri.textContent = ''; cift.textContent = '';
    V.melds.forEach(function (m, i) {
      var p = el('div', 'per'); p.dataset.i = i; p.style.setProperty('--c', AV[m.owner]);
      p.dataset.sahip = V.names[m.owner];
      m.items.forEach(function (x) {
        var mt = el('div', 'mt'); mt.dataset.id = x.t.id; mt.append(tileEl(x.t)); p.append(mt);
        mt.title = tileName(x.t);
        if (x.j && x.c) { mt.title = 'Okey: ' + COLOR_TR[x.c] + ' ' + x.n + ' yerinde'; mt.append(el('em', 'yerine c-' + x.c, String(x.n))); }
        else if (x.j) { mt.title = 'Okey: ' + x.n + ' yerinde'; mt.append(el('em', 'yerine', String(x.n))); }
      });
      (m.type === 'pair' ? cift : seri).append(p);
    });
    if (!seri.children.length) seri.append(el('div', 'bos', V.melds.length ? '' : 'Açılan perler burada görünür'));
    cift.hidden = !cift.children.length;
    fit();
    markTargets();
  }
  function fit() {
    var orta = $('orta'), size = Math.max(22, Math.min(36, Math.round($('orta').clientWidth / 18)));
    var tall = function (a) { return a.scrollHeight > a.clientHeight + 1; };
    orta.style.setProperty('--mt', size + 'px');
    while (size > 13 && (tall($('alanSeri')) || tall($('alanCift')))) orta.style.setProperty('--mt', (--size) + 'px');
  }
  function markTargets() {
    if (!V) return;
    var t = selTile(), on = !!t && canPlay() && !!V.opened[0];
    document.querySelectorAll('.per').forEach(function (p) {
      var m = V.melds[+p.dataset.i], how = on && m ? O.canAdd(m, t, V.okey) : null;
      if (how && how.mode !== 'swap' && V.hand.length < 2) how = null;
      p.classList.toggle('hedef', !!how);
      p.classList.toggle('okeyal', !!how && how.mode === 'swap');
    });
  }

  function renderButtons() {
    var r = onRack(), play = canPlay(), opened = V.opened[0];
    var mayP = opened === 'cift' || (opened === 'seri' && V.melds.some(function (m) { return m.type === 'pair'; }));
    var seriBtn = $('btnAc'), ciftBtn = $('btnCiftAc');
    seriBtn.textContent = ''; ciftBtn.textContent = '';
    seriBtn.append(opened ? 'Per indir' : 'El aç', el('small', '', opened ? r.seri.length + ' per dizili' : r.total + ' / ' + V.need));
    ciftBtn.append(opened ? 'Çift indir' : 'Çift aç', el('small', '', opened ? r.cift.length + ' çift dizili' : r.cift.length + ' / ' + V.needPairs));
    var canS = play && (opened ? opened === 'seri' && r.seri.length > 0 : r.total >= V.need);
    var canP = play && (opened ? mayP && r.cift.length > 0 : r.cift.length >= V.needPairs);
    seriBtn.disabled = !canS; ciftBtn.disabled = !canP;
    seriBtn.hidden = opened === 'cift';
    seriBtn.classList.toggle('hazir', canS && !opened); ciftBtn.classList.toggle('hazir', canP && !opened);
    $('btnGeri').hidden = !(play && V.must);
    var main = $('btnMain');
    main.textContent = canDraw() ? 'Taş çek' : play ? (V.hand.length === 1 ? 'Atıp bitir' : 'Taşı at') : 'Bekle';
    main.disabled = !(canDraw() || play);
    main.classList.toggle('hazir', canDraw());
  }
  function render() {
    if (!V) return;
    renderDeck(); renderSeats(); renderRack(); renderMelds(); renderPiles(); renderButtons();
  }
  function renderSel() { renderRack(); markTargets(); renderPiles(); renderButtons(); }

  /* ===================== hamleler ===================== */
  function draw(kind, rect) {
    if (!canDraw()) return;
    if (kind === 'left' && (!V.piles[3].top || V.returned)) return;
    drawFrom = rect || null;
    request({ t: kind });
  }
  function discard(i, rect) {
    if (!canPlay()) { toast(canDraw() ? 'Önce taş çek.' : 'Sıra sende değil.', true); return; }
    var t = rack[i]; if (!t) return;
    if (V.must) { toast(t.id === V.must ? 'Yerden aldığın taşı atamazsın.' : 'Yerden aldığın taşı kullan ya da geri koy.', true); return; }
    flyFrom = rect || rectOf(slotEls[i]);
    sel = -1;
    request({ t: 'discard', id: t.id });
  }
  function work(i, meld, rect, end) {
    var t = rack[i]; if (!t) return;
    if (!canPlay()) { toast(canDraw() ? 'Önce taş çek.' : 'Sıra sende değil.', true); return; }
    if (!V.opened[0]) { toast('İşlemek için önce el açmalısın.', true); return; }
    flyFrom = rect || rectOf(slotEls[i]);
    sel = -1;
    request({ t: 'work', id: t.id, meld: meld, end: end });
    render();
  }
  function open(pairs) {
    if (!canPlay()) return;
    var r = onRack(), groups = pairs ? r.cift : r.seri;
    if (!groups.length) return;
    var n = groups.reduce(function (a, g) { return a + g.length; }, 0);
    if (n >= V.hand.length && !pairs && trim(groups)) n--;    /* atacak taş kalsın */
    if (n >= V.hand.length) { toast('Atacak bir taş elinde kalmalı. Bir grubu ayır.', true); return; }
    sel = -1;
    request({ t: 'open', pairs: pairs, groups: groups });
  }

  function trim(groups) {
    for (var g = 0; g < groups.length; g++) {
      if (groups[g].length < 4) continue;
      for (var end = 0; end < 2; end++) {
        var rest = end ? groups[g].slice(1) : groups[g].slice(0, -1), out = end ? groups[g][0] : groups[g][groups[g].length - 1];
        if (out !== V.must && O.readMeld(rest.map(tileById), V.okey)) { groups[g] = rest; return true; }
      }
    }
    return false;
  }

  /* ===================== sürükle bırak ===================== */
  var drag = null;
  function slotAt(x, y) {
    for (var i = 0; i < SLOT; i++) { var r = slotEls[i].getBoundingClientRect(); if (x >= r.left - 2 && x <= r.right + 2 && y >= r.top - 5 && y <= r.bottom + 5) return i; }
    return -1;
  }
  function targetAt(x, y) {
    var i = slotAt(x, y); if (i >= 0) return { slot: i, el: slotEls[i] };
    var e = document.elementFromPoint(x, y); if (!e) return null;
    var per = e.closest('.per'); if (per) return { meld: +per.dataset.i, el: per };
    if (e.closest('#kose0')) return { pile: true, el: $('kose0') };
    return null;
  }
  var hot = null;
  function setHot(t) {
    if (hot) hot.classList.remove('uzerinde', 'sicak');
    hot = t ? t.el : null;
    if (hot) hot.classList.add(t.slot != null ? 'uzerinde' : 'sicak');
  }
  function moveTile(from, to) {
    var t = rack[from]; rack[from] = null;
    if (rack[to]) {
      var base = to < COL ? 0 : COL, gap = -1;
      for (var d = 1; d < COL && gap < 0; d++) {
        var order = from < to ? [to - d, to + d] : [to + d, to - d];
        for (var k = 0; k < 2; k++) if (order[k] >= base && order[k] < base + COL && !rack[order[k]]) { gap = order[k]; break; }
      }
      if (gap < 0) rack[from] = rack[to];
      else for (var i = gap, step = gap > to ? -1 : 1; i !== to; i += step) rack[i] = rack[i + step];
    }
    rack[to] = t;
  }
  function down(e, kind, from) {
    if (drag || !V || dealing || e.button > 0) return;
    drag = { kind: kind, from: from, id: kind === 'rack' ? rack[from].id : 0, x: e.clientX, y: e.clientY, pid: e.pointerId, active: false };
    e.preventDefault();
  }
  function placeGhost(x, y) { $('surukle').style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-65%) scale(1.14)'; }
  window.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.pid) return;
    var g = $('surukle');
    if (!drag.active) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
      drag.active = true;
      var r = slotEls[0].getBoundingClientRect(); g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
      g.textContent = ''; g.append(tileEl(drag.kind === 'rack' ? rack[drag.from] : drag.kind === 'left' ? V.piles[3].top : null)); g.classList.add('ac');
      if (drag.kind === 'rack') { slotEls[drag.from].classList.add('kaynak'); markTargets(); renderPiles(); }
      sfx('pick');
    }
    placeGhost(e.clientX, e.clientY);
    var t = targetAt(e.clientX, e.clientY);
    if (t && drag.kind !== 'rack' && t.slot == null) t = null;
    if (t && t.slot === drag.from && drag.kind === 'rack') t = null;
    setHot(t);
  });
  function cancelDrag() {
    if (!drag) return;
    $('surukle').classList.remove('ac'); setHot(null);
    if (drag.kind === 'rack' && slotEls[drag.from]) slotEls[drag.from].classList.remove('kaynak');
    drag = null;
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.pid) return;
    var d = drag, t = d.active && e.type !== 'pointercancel' ? targetAt(e.clientX, e.clientY) : null;
    cancelDrag();
    var ghost = { x: e.clientX - 22, y: e.clientY - 40, w: 44, h: 62 };
    if (e.type === 'pointercancel') { render(); return; }
    if (d.kind !== 'rack') {
      if (!d.active) draw(d.kind);
      else if (t && t.slot != null) { wantSlot = rack[t.slot] ? -1 : t.slot; draw(d.kind, ghost); }
      return;
    }
    if (!d.active) return tap(d.from);
    if (!t) return renderSel();
    if (t.slot != null) { if (t.slot !== d.from) { moveTile(d.from, t.slot); sel = -1; sfx('rack'); } render(); }
    else if (t.pile) { discard(d.from, ghost); renderSel(); }
    else {
      var box = t.el.getBoundingClientRect();
      work(d.from, t.meld, ghost, e.clientX < box.left + box.width / 2 ? 'start' : 'end');
      renderSel();
    }
  }
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  function tap(i) {
    if (sel === -1) { sel = i; sfx('pick'); }
    else if (sel === i) sel = -1;
    else { var a = rack[i]; rack[i] = rack[sel]; rack[sel] = a; sel = -1; sfx('rack'); }
    renderSel();
  }

  /* ===================== puan tablosu ===================== */
  function totals() { return [0, 1, 2, 3].map(function (i) { return V.history.reduce(function (a, h) { return a + h[i]; }, 0); }); }
  function winners() {
    var t = totals(), v = V.esli ? [t[0] + t[2], t[1] + t[3], t[0] + t[2], t[1] + t[3]] : t, min = Math.min.apply(null, v);
    return [0, 1, 2, 3].filter(function (i) { return v[i] === min; });
  }
  function scoreTable() {
    var tb = el('table', 'tablo'), name = function (i) { return i === 0 && mode === 'solo' ? 'Sen' : V.names[i]; };
    var cols = V.esli ? [[0, 2], [1, 3]] : [[0], [1], [2], [3]];
    var head = el('tr'); head.append(el('th', '', 'El'));
    cols.forEach(function (c) { head.append(el('th', '', c.map(name).join(' + '))); }); tb.append(head);
    var sum = function (row, c) { return c.reduce(function (a, i) { return a + row[i]; }, 0); };
    V.history.forEach(function (h, n) {
      var tr = el('tr'); tr.append(el('td', '', n + 1 + '.'));
      cols.forEach(function (c) { var v = sum(h, c); tr.append(el('td', v < 0 ? 'iyi' : '', String(v))); }); tb.append(tr);
    });
    var tr = el('tr', 'toplam'), t = totals(); tr.append(el('td', '', 'Toplam'));
    cols.forEach(function (c) { tr.append(el('td', '', String(sum(t, c)))); }); tb.append(tr);
    return tb;
  }
  function showEnd() {
    var o = V.over, box = $('winBody'); box.textContent = '';
    var name = function (i) { return i === 0 && mode === 'solo' ? 'Sen' : V.names[i]; };
    var w = o.winner, title, sub = [];
    if (V.matchOver) {
      var ws = winners();
      title = ws.indexOf(0) >= 0 ? (V.esli ? 'Takımın kazandı!' : 'Maçı kazandın!') : (V.esli ? 'Rakipler kazandı' : ws.map(name).join(' ve ') + ' kazandı');
    } else title = w < 0 ? 'Deste bitti' : w === 0 ? 'Eli bitirdin!' : name(w) + ' bitirdi';
    if (w < 0) sub.push('Açmayanlara 202, açanlara elindeki taşların toplamı yazıldı.');
    else {
      if (V.matchOver) sub.push('Son eli ' + (w === 0 ? 'sen bitirdin.' : name(w) + ' bitirdi.'));
      var f = o.flags, x = [f.elden && 'elden bitti', f.okey && 'okey atarak bitti', f.cift && 'çiftten bitti'].filter(Boolean);
      if (x.length) sub.push((x.join(', ') + ': puanlar katlandı.').replace(/^./, function (c) { return c.toLocaleUpperCase('tr'); }));
    }
    if (o.pen.some(Boolean)) sub.push('Cezalar: ' + [0, 1, 2, 3].filter(function (i) { return o.pen[i]; }).map(function (i) { return name(i) + ' +' + o.pen[i]; }).join(', ') + '.');
    sub.push('Az puan iyidir.' + (mode === 'client' ? ' Sonraki eli oda sahibi başlatır.' : ''));
    box.append(el('h2', '', title), el('p', '', sub.join(' ')), scoreTable());
    var btns = el('div', 'm-btns');
    if (mode !== 'client') { var b = el('button', 'abtn primary', V.matchOver ? 'Yeni maç' : 'Sonraki el'); b.type = 'button'; b.onclick = function () { $('winModal').classList.remove('open'); if (G.matchOver) newMatch(); else newHand(); }; btns.append(b); }
    var c = el('button', 'abtn', 'Masaya bak'); c.type = 'button'; c.onclick = function () { $('winModal').classList.remove('open'); }; btns.append(c);
    box.append(btns);
    $('winModal').classList.add('open');
    if (salon && maskot) for (var i = 0; i < 4; i++) maskot.tepki(String(i), o.total[i] < 0 ? 'sevin' : 'uzul');
    if (V.matchOver ? winners().indexOf(0) >= 0 : w === 0) { sfx('win'); buzz([30, 60, 30, 60, 90]); confetti(); } else sfx('clack');
  }
  function showScores() {
    if (!V) return;
    if (V.over) return showEnd();
    var box = $('winBody'); box.textContent = '';
    box.append(el('h2', '', 'Puan tablosu'), el('p', '', 'El ' + V.handNo + ' / ' + V.hands + '. Az puan iyidir.'), scoreTable());
    var ul = el('ul', 'kurallar');
    ['Seri ya da gruplarla en az 101 açılır, ya da 5 çift.', 'Yerden aldığın taşı aynı turda kullanmalısın.', 'Açtıktan sonra taşlarını masadaki perlere işleyebilirsin.', 'Okeyin yerindeki asıl taşı koyup okeyi alabilirsin.', 'İşlek taş ya da okey atmak 101 ceza.', 'Bitiren 101 düşer; açmayana 202 yazılır.', 'Elden, okey atarak ya da çiftten bitince puanlar katlanır.'].forEach(function (x) { ul.append(el('li', '', x)); });
    var c = el('button', 'abtn primary', 'Kapat'); c.type = 'button'; c.onclick = function () { $('winModal').classList.remove('open'); };
    box.append(ul, c);
    $('winModal').classList.add('open');
  }
  function confetti() {
    if (calm) return;
    var c = $('fx'), x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight, t0 = performance.now(), C = ['#ffd43f', '#6fd3c1', '#ff9c6b', '#ffb3c4', '#8ec9f5', '#fffbea'];
    var P = Array.from({ length: 150 }, function (_, i) { return { x: i % 2 ? -10 : W + 10, y: H * .75, vx: (i % 2 ? 1 : -1) * (5 + Math.random() * W / 90), vy: -9 - Math.random() * 14, r: Math.random() * 6, v: Math.random() * .3, s: 8 + Math.random() * 9, c: C[i % 6] }; });
    var last = t0;
    (function f(now) {
      var d = Math.min(3, (now - last) / 16.7) || 1; last = now; x.clearRect(0, 0, W, H); if (now - t0 > 4200) return;
      P.forEach(function (p) { p.x += p.vx * d; p.y += p.vy * d; p.vy += .34 * d; p.vx *= Math.pow(.985, d); p.r += p.v * d; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, Math.cos(p.r * 2)); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); x.restore(); });
      requestAnimationFrame(f);
    })(t0);
  }

  /* ===================== tepki, ikram ===================== */
  var EMO = ['👏', '😂', '😮', '😤', '☕', '🔥'], emoAt = [0, 0, 0, 0], lastEmo = 0;
  function showSay(seat, i) {
    if (!Number.isInteger(i) || !EMO[i]) return;
    if (maskot) maskot.tepki(String(seat), ['alkis', 'gul', 'sasir', 'irkil', 'sevin', 'zipla'][i]);
    var box = seatEl(seat); box.querySelectorAll('.say').forEach(function (e) { e.remove(); });
    var s = el('span', 'say', EMO[i]); box.append(s); setTimeout(function () { s.remove(); }, 2400); sfx('pick');
  }
  function emote(seat, i) {
    if (!Number.isInteger(i) || !EMO[i] || Date.now() - emoAt[seat] < 900) return; emoAt[seat] = Date.now();
    for (var s = 1; s < 4; s++) if (ctrl[s]) BVOda.send(ctrl[s], { k: 'e', s: (seat - s + 4) % 4, i: i });
    showSay(seat, i);
  }
  function sendEmo(i) {
    if (Date.now() - lastEmo < 1000 || !V) return; lastEmo = Date.now();
    if (mode === 'client') BVOda.send(hostConn, { k: 'e', i: i }); else emote(0, i);
    if (mode === 'solo' && Math.random() < .6) setTimeout(function () { emote(1 + Math.floor(Math.random() * 3), Math.floor(Math.random() * EMO.length)); }, 900 + Math.random() * 1200);
  }
  function sun(from, to, n) {
    if (!salon || [from, to].some(function (v) { return !Number.isInteger(v) || v < 0 || v > 3; }) || [0, 1].indexOf(n) < 0) return;
    if (maskot) maskot.tepki(String(to), 'sevin');
    var box = seatEl(to); box.querySelectorAll('.icecek').forEach(function (e) { e.remove(); });
    var y = el('span', 'say icecek', (n ? '☕ Kahve' : '🍵 Çay') + ' · ' + (from ? V.names[from] : 'Sen')); box.append(y);
    setTimeout(function () { y.remove(); }, 2200); sfx('pick');
  }
  function ikram(who, i, n) {
    if (!salon || !G || G.over || [1, 2, 3].indexOf(i) < 0 || [0, 1].indexOf(n) < 0 || Date.now() - emoAt[who] < 1200) return;
    emoAt[who] = Date.now();
    var to = (who + i) % 4;
    for (var j = 1; j < 4; j++) if (ctrl[j]) BVOda.send(ctrl[j], { k: 'cay', a: (who - j + 4) % 4, b: (to - j + 4) % 4, n: n });
    sun(who, to, n);
  }

  /* ===================== oda ===================== */
  var reload = function () { location.replace(location.pathname); };
  var fail = function (m) { BVOda.panel({ title: 'Bağlantı', lines: [m], buttons: [{ label: 'Menüye Dön', fn: reload }] }); };
  function lobby(msg) {
    if (started) return;
    var go = function (esli) { return function () { if (started) return; started = true; secim.esli = !!esli; BVOda.hide(); newMatch(); }; };
    var opts = [
      { label: 'Tekli başlat', fn: go(false) },
      { label: 'Eşli başlat', fn: go(true) },
      { label: 'Katlamalı: ' + (secim.katlamali ? 'Açık' : 'Kapalı'), alt: true, fn: function () { secim.katlamali = !secim.katlamali; lobby(msg); } },
      { label: 'El sayısı: ' + secim.hands, alt: true, fn: function () { secim.hands = secim.hands >= 7 ? 1 : secim.hands + 2; lobby(msg); } }
    ];
    var filled = ctrl.filter(Boolean).length;
    if (need && filled >= need && !salon) return go(false)();
    if (need) {
      BVOda.panel({ title: filled >= need ? '101 Okey masası' : 'Arkadaşların geliyor', lines: [filled + ' / ' + need + ' kişi geldi', 'Boş yerlerde bot oynar.'].concat(msg ? [msg] : []), buttons: opts });
      return;
    }
    var list = [0, 1, 2, 3].map(function (i) { return (i + 1) + '. ' + (ctrl[i] ? seatName(i) : 'boş (bot oynar)'); });
    BVOda.panel({ title: '101 Okey Odası', code: roomCode, lines: list.concat(msg ? [msg] : ['Arkadaşların bu kodla katılsın.']), buttons: opts.concat([{ label: 'Odayı Kapat', alt: true, fn: reload }]) });
  }
  function lobbyBroadcast() {
    var names = [0, 1, 2, 3].map(function (i) { return ctrl[i] ? seatName(i) : null; });
    ctrl.forEach(function (c) { if (c && c !== 'me') BVOda.send(c, { k: 'lobby', names: names }); });
  }
  function hostRoom(code, name, kisi) {
    clearTimeout(botTimer);
    need = Math.min(Math.max(0, parseInt(kisi, 10) || 0), 4);
    mode = 'host'; myName = name; roomCode = code; started = false; G = null; V = null; ctrl = ['me', null, null, null]; var ayrilan = [];
    $('startModal').classList.remove('open');
    BVOda.panel({ title: '101 Okey Odası', code: code, lines: ['Oda kuruluyor…'] });
    BVOda.host('okey', code, {
      open: function () { lobby(); },
      error: fail,
      join: function (c) {
        /* oyun sürerken aynı adla dönen kendi sandalyesine oturur (eski bağlantı henüz düşmemiş olabilir) */
        var s = -1;
        if (started) for (var i = 1; i < 4; i++) if (ctrl[i] ? ctrl[i].bvName === c.bvName : ayrilan[i] === c.bvName) { s = i; break; }
        if (s > 0 && ctrl[s]) try { ctrl[s].close(); } catch (e) {}
        if (s < 0) s = ctrl.indexOf(null);
        if (s < 0) { BVOda.send(c, { k: 'full' }); return; }
        ctrl[s] = c;
        if (started) { publish(); toast(c.bvName + ' masaya oturdu.'); } else { lobbyBroadcast(); lobby(); }
      },
      data: function (c, d) {
        var s = ctrl.indexOf(c);
        if (s <= 0) return;
        if (d.k === 'cay') return ikram(s, d.i, d.n);
        if (d.k === 'e') return emote(s, d.i);
        if (d.k === 'a' && G && d.round === matchNo * 100 + G.handNo && d.a && typeof d.a === 'object') doAct(s, cleanAction(d.a));
      },
      leave: function (c) {
        var s = ctrl.indexOf(c);
        if (s < 0) return;
        ctrl[s] = null; ayrilan[s] = c.bvName;
        if (started) { toast(c.bvName + ' ayrıldı, yerine bot oynuyor.'); publish(); } else { lobby(); lobbyBroadcast(); }
      }
    });
  }
  function joinRoom(code, name) {
    clearTimeout(botTimer);
    mode = 'client'; myName = name; roomCode = code; G = null; V = null;
    $('startModal').classList.remove('open'); $('winModal').classList.remove('open');
    BVOda.join('okey', code, name, {
      status: function (m) { BVOda.panel({ title: '101 Okey Odası', code: code, lines: [m], buttons: [{ label: 'Vazgeç', alt: true, fn: reload }] }); },
      error: fail,
      open: function (c) { hostConn = c; BVOda.panel({ title: '101 Okey Odası', code: code, lines: ['Odadasın, oyun bekleniyor…'] }); },
      data: function (d) {
        if (d.k === 'v') { BVOda.hide(); applyView(d.v); }
        else if (d.k === 'lobby' && Array.isArray(d.names)) BVOda.panel({ title: '101 Okey Odası', code: code, lines: d.names.slice(0, 4).map(function (n, i) { return (i + 1) + '. ' + (n ? BVOda.clean(n) : 'boş (bot oynar)'); }).concat(['Oda sahibinin başlatması bekleniyor…']) });
        else if (d.k === 'cay') sun(d.a, d.b, d.n);
        else if (d.k === 'e') showSay(int(d.s, 0, 3), d.i);
        else if (d.k === 'toast') toast(String(d.m).slice(0, 120), true);
        else if (d.k === 'full') { BVOda.stop(); fail('Oda dolu (4 kişi).'); }
      },
      close: function () { fail('Oda sahibiyle bağlantı koptu.'); }
    });
  }

  /* ===================== başlangıç ===================== */
  function startSolo(esli) {
    mode = 'solo'; ctrl = ['me', null, null, null]; secim.esli = esli;
    try { localStorage.setItem('bv_okey101', JSON.stringify({ hands: secim.hands, katlamali: secim.katlamali })); } catch (e) { }
    $('startModal').classList.remove('open');
    newMatch();
  }
  function choices() {
    var h = $('secEl'), k = $('secKat');
    h.textContent = ''; k.textContent = '';
    [1, 3, 5, 7].forEach(function (n) { var b = el('button', '', n + ' el'); b.type = 'button'; b.setAttribute('aria-pressed', secim.hands === n); b.onclick = function () { secim.hands = n; choices(); }; h.append(b); });
    [[false, 'Katlamasız'], [true, 'Katlamalı']].forEach(function (x) { var b = el('button', '', x[1]); b.type = 'button'; b.setAttribute('aria-pressed', secim.katlamali === x[0]); b.onclick = function () { secim.katlamali = x[0]; choices(); }; k.append(b); });
  }
  function clock() {
    if (!V || V.over || !endAt) return;
    var left = Math.max(0, endAt - performance.now()), box = seatEl(V.turn);
    box.querySelector('.av').style.setProperty('--p', Math.min(1, left / V.total).toFixed(3));
    var sec = Math.ceil(left / 1000);
    if (V.turn === 0 && sec <= 10 && sec > 0) { box.querySelector('.pt').textContent = sec + ' saniye!'; if (sec !== lastTick) { lastTick = sec; sfx('tik'); } }
  }
  function boot() {
    initRack();
    $('rackEl').addEventListener('pointerdown', function (e) { var s = e.target.closest('.slot'); if (!s || !V) return; var i = +s.dataset.i; if (rack[i]) down(e, 'rack', i); else if (sel >= 0) { moveTile(sel, i); sel = -1; sfx('rack'); renderSel(); } });
    $('deste').addEventListener('pointerdown', function (e) { if (canDraw() && V.deck) down(e, 'deck'); });
    $('kose3').addEventListener('pointerdown', function (e) { if (canDraw() && V.piles[3].top && !V.returned) down(e, 'left'); });
    $('kose0').addEventListener('click', function () { if (sel >= 0) discard(sel); else if (canPlay() && V.hand.length === 1) discard(rack.findIndex(Boolean)); });
    $('orta').addEventListener('click', function (e) {
      var p = e.target.closest('.per'); if (!p || sel < 0) return;
      var r = p.getBoundingClientRect(); work(sel, +p.dataset.i, null, e.clientX < r.left + r.width / 2 ? 'start' : 'end'); renderSel();
    });
    $('btnSeri').onclick = function () { arrange('seri'); };
    $('btnCiftDiz').onclick = function () { arrange('cift'); };
    $('btnAc').onclick = function () { open(false); };
    $('btnCiftAc').onclick = function () { open(true); };
    $('btnGeri').onclick = function () { if (canPlay() && V.must) request({ t: 'return' }); };
    $('btnMain').onclick = function () {
      if (canDraw()) return draw('deck');
      if (!canPlay()) return;
      if (V.hand.length === 1) return discard(rack.findIndex(Boolean));
      if (sel < 0) return toast('Önce atacağın taşa dokun.');
      discard(sel);
    };
    $('btnPuan').onclick = showScores;
    $('btnSound').onclick = function (e) { soundOn = !soundOn; e.currentTarget.setAttribute('aria-pressed', soundOn); e.currentTarget.style.opacity = soundOn ? 1 : .5; };
    $('btnPlay').onclick = function () { startSolo(false); };
    $('btnEsli').onclick = function () { startSolo(true); };
    $('btnOnline').onclick = function () { BVOda.menu('Arkadaşlarla 101 Okey', hostRoom, joinRoom); };
    var l = $('emoList'), eb = $('btnEmo');
    EMO.forEach(function (e, i) { var n = el('button', '', e); n.type = 'button'; n.setAttribute('aria-label', 'Tepki ' + (i + 1)); n.onclick = function () { sendEmo(i); l.hidden = true; }; l.append(n); });
    eb.onclick = function () { l.hidden = !l.hidden; eb.setAttribute('aria-expanded', !l.hidden); };
    [['red', 10], ['black', 11], ['blue', 12], ['yellow', 13], ['red', 1]].forEach(function (x, i) { var d = el('div'); d.style.transform = 'rotate(' + (i - 2) * 11 + 'deg)'; d.append(tileEl({ id: 0, color: x[0], num: x[1], fake: false })); $('yelpaze').append(d); });
    choices();
    var rz = 0; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (V) { cancelDrag(); render(); } }, 120); });
    setInterval(clock, 250);
    if (salon) {
      var load = function (src, then) { var sc = document.createElement('script'); sc.src = src; sc.onload = then; document.head.append(sc); };
      load('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', function () { load('lobi/maskot.js', function () { maskot = window.BVMaskot({ boy: 128 }); if (V) renderSeats(); }); });
      window.addEventListener('pagehide', function () { if (maskot) maskot.kapat(); }, { once: true });
    }
    (window.BVHileler = window.BVHileler || []).push(function () {
      if (!G || !G.hands) return;
      return G.hands.map(function (h, i) { return (i + 1) + '. oyuncu: ' + h.map(function (t) { return t.fake ? 'sahte okey' : { red: 'K', blue: 'M', black: 'S', yellow: 'Sr' }[t.color] + t.num; }).join(' '); });
    });
    var q = BVOda.params();
    if (q) (q.rol === 'host' ? hostRoom : joinRoom)(q.code, q.name, qs.get('kisi'));
  }
  boot();
})();
