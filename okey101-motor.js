/* 101 Okey kural motoru. Ekrandan bağımsız: tarayıcıda window.O101, node'da require. */
(function (root) {
  'use strict';
  var COLORS = ['red', 'blue', 'black', 'yellow'];
  var CEZA = 101;

  /* ---------- taşlar ---------- */
  function makeDeck() {
    var d = [], id = 1;
    for (var k = 0; k < 2; k++)
      for (var c = 0; c < 4; c++)
        for (var n = 1; n <= 13; n++) d.push({ id: id++, color: COLORS[c], num: n, fake: false });
    d.push({ id: id++, color: 'fake', num: 0, fake: true }, { id: id++, color: 'fake', num: 0, fake: true });
    return d;
  }
  function shuffle(a, rnd) {
    rnd = rnd || Math.random;
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function okeyFrom(ind) { return { color: ind.color, num: ind.num === 13 ? 1 : ind.num + 1 }; }
  function isJoker(t, ok) { return !!t && !t.fake && t.color === ok.color && t.num === ok.num; }
  /* sahte okey, okeyin asıl rengi ve sayısıdır */
  function norm(t, ok) { return t.fake ? { c: ok.color, n: ok.num } : { c: t.color, n: t.num }; }
  /* elde kalan taşın ceza değeri */
  function tileValue(t, ok) { return isJoker(t, ok) ? CEZA : norm(t, ok).n; }

  /* ---------- per okuma ----------
     per = { type:'run'|'set'|'pair', c, n, items:[{t, c, n, j}] }  (c,n: taşın masada saydığı değer) */
  function item(t, c, n, j) { return { t: t, c: c, n: n, j: !!j }; }
  function points(m) { var s = 0; for (var i = 0; i < m.items.length; i++) s += m.items[i].n; return s; }

  function readRun(tiles, ok) {
    var len = tiles.length; if (len < 3 || len > 13) return null;
    var reals = [], jk = [], c = null, seen = {};
    for (var i = 0; i < len; i++) {
      if (isJoker(tiles[i], ok)) { jk.push(tiles[i]); continue; }
      var q = norm(tiles[i], ok);
      if (c === null) c = q.c; else if (q.c !== c) return null;
      if (seen[q.n]) return null; seen[q.n] = 1;
      reals.push({ t: tiles[i], n: q.n, i: i });
    }
    if (!reals.length) return null;
    var start = null, dir;
    for (dir = 1; dir >= -1 && start === null; dir -= 2) {       /* dizildiği sıra anlamlıysa ona uy */
      var s = null, good = true;
      reals.forEach(function (r) { var p = dir === 1 ? r.i : len - 1 - r.i, v = r.n - p; if (s === null) s = v; else if (s !== v) good = false; });
      if (good && s >= 1 && s + len - 1 <= 13) start = s;
    }
    if (start === null) {
      var lo = 14, hi = 0;
      reals.forEach(function (r) { lo = Math.min(lo, r.n); hi = Math.max(hi, r.n); });
      var rem = jk.length - (hi - lo + 1 - reals.length);
      if (rem < 0) return null;
      var up = Math.min(rem, 13 - hi); hi += up; lo -= rem - up;
      if (lo < 1) return null;
      start = lo;
    }
    var items = [], q2 = jk.slice();
    for (var n = start; n < start + len; n++) {
      var r = null;
      for (var k = 0; k < reals.length; k++) if (reals[k].n === n) r = reals[k];
      items.push(r ? item(r.t, c, n) : item(q2.shift(), c, n, true));
    }
    return { type: 'run', c: c, n: 0, items: items };
  }
  function readSet(tiles, ok) {
    if (tiles.length < 3 || tiles.length > 4) return null;
    var n = 0, cols = {}, reals = [], jk = [];
    for (var i = 0; i < tiles.length; i++) {
      if (isJoker(tiles[i], ok)) { jk.push(tiles[i]); continue; }
      var q = norm(tiles[i], ok);
      if (!n) n = q.n; else if (q.n !== n) return null;
      if (cols[q.c]) return null; cols[q.c] = 1;
      reals.push(item(tiles[i], q.c, n));
    }
    if (!n) return null;
    reals.sort(function (a, b) { return COLORS.indexOf(a.c) - COLORS.indexOf(b.c); });
    return { type: 'set', c: null, n: n, items: reals.concat(jk.map(function (t) { return item(t, null, n, true); })) };
  }
  function readMeld(tiles, ok) {
    var a = readRun(tiles, ok), b = readSet(tiles, ok);
    if (a && b) return points(b) > points(a) ? b : a;
    return a || b;
  }
  function readPair(tiles, ok) {
    if (tiles.length !== 2) return null;
    var a = tiles[0], b = tiles[1], ja = isJoker(a, ok), jb = isJoker(b, ok), q;
    if (ja && jb) q = { c: ok.color, n: ok.num };
    else if (ja || jb) q = norm(ja ? b : a, ok);
    else { q = norm(a, ok); var p = norm(b, ok); if (p.c !== q.c || p.n !== q.n) return null; }
    return { type: 'pair', c: q.c, n: q.n, items: [item(a, q.c, q.n, ja), item(b, q.c, q.n, jb)] };
  }

  /* ---------- işleme ---------- */
  /* t taşı m perine işlenebilir mi? { mode:'start'|'end'|'swap', at, n } | null */
  function canAdd(m, t, ok, prefer) {
    var it = m.items, i;
    if (isJoker(t, ok)) {
      if (m.type === 'set') return it.length < 4 ? { mode: 'end', n: m.n, j: true, c: null } : null;
      if (m.type === 'run') {
        var first = it[0].n, last = it[it.length - 1].n;
        if (first > 1 && (prefer === 'start' || last >= 13)) return { mode: 'start', n: first - 1, j: true, c: m.c };
        return last < 13 ? { mode: 'end', n: last + 1, j: true, c: m.c } : null;
      }
      return null;
    }
    var q = norm(t, ok);
    if (m.type === 'pair') {
      if (q.c !== m.c || q.n !== m.n) return null;
      for (i = 0; i < 2; i++) if (it[i].j && !it[1 - i].j) return { mode: 'swap', at: i, n: q.n, c: q.c };
      return null;
    }
    if (m.type === 'run') {
      if (q.c !== m.c) return null;
      for (i = 0; i < it.length; i++) if (it[i].j && it[i].n === q.n) return { mode: 'swap', at: i, n: q.n, c: q.c };
      if (q.n === it[it.length - 1].n + 1) return { mode: 'end', n: q.n, c: q.c };
      if (q.n === it[0].n - 1) return { mode: 'start', n: q.n, c: q.c };
      return null;
    }
    if (q.n !== m.n) return null;
    for (i = 0; i < it.length; i++) if (!it[i].j && it[i].c === q.c) return null;
    if (it.length < 4) return { mode: 'end', n: q.n, c: q.c };
    for (i = 0; i < 4; i++) if (it[i].j) return { mode: 'swap', at: i, n: q.n, c: q.c };
    return null;
  }
  /* işler; okey geri alındıysa onu döndürür */
  function applyAdd(m, t, how) {
    var x = item(t, how.c, how.n, how.j);
    if (how.mode === 'swap') { var old = m.items[how.at].t; m.items[how.at] = x; return old; }
    if (how.mode === 'start') m.items.unshift(x); else m.items.push(x);
    return null;
  }

  /* ---------- en iyi dizim ----------
     mode 'pts': en yüksek sayı (el açma) · mode 'count': en çok taş */
  function solve(hand, ok, opts) {
    opts = opts || {};
    var mode = opts.mode || 'pts', force = opts.force || 0;
    var cnt = [], pool = [], jokers = [], i;
    for (i = 0; i < 52; i++) { cnt.push(0); pool.push([]); }
    hand.forEach(function (t) {
      if (isJoker(t, ok)) { jokers.push(t); return; }
      var q = norm(t, ok), k = COLORS.indexOf(q.c) * 13 + q.n - 1;
      cnt[k]++; pool[k].push(t);
    });
    var J = jokers.length, byMin = [], all = [];
    for (i = 0; i < 52; i++) byMin.push([]);
    function val(tiles, pts) { return mode === 'pts' ? pts * 100 + tiles : tiles * 1000 + pts; }
    function cand(kind, pos) {          /* pos: [[tip, sayı]] */
      var len = pos.length;
      for (var mask = 0; mask < (1 << len); mask++) {
        var types = [], jk = 0, pts = 0, good = true;
        for (var p = 0; p < len; p++) {
          pts += pos[p][1];
          if ((mask >> p) & 1) jk++;
          else if (cnt[pos[p][0]]) types.push(pos[p][0]);
          else { good = false; break; }
        }
        if (!good || jk > J || !types.length) continue;
        var cd = { kind: kind, pos: pos, mask: mask, types: types, jk: jk, v: val(len, pts) };
        byMin[Math.min.apply(null, types)].push(cd); all.push(cd);
      }
    }
    for (var c = 0; c < 4; c++)
      for (var s = 1; s <= 11; s++)
        for (var L = 3; L <= 5 && s + L - 1 <= 13; L++) {       /* 6+ seri iki seriye bölünür, sayı değişmez */
          var pos = [];
          for (var n = s; n < s + L; n++) pos.push([c * 13 + n - 1, n]);
          cand('run', pos);
        }
    for (var num = 1; num <= 13; num++) {
      var q = [0, 1, 2, 3].map(function (c) { return [c * 13 + num - 1, num]; });
      cand('set', q);
      for (var skip = 0; skip < 4; skip++) cand('set', q.filter(function (_, k) { return k !== skip; }));
    }
    var memo = new Map();
    function fits(cd, j) {
      if (cd.jk > j) return false;
      for (var k = 0; k < cd.types.length; k++) if (!cnt[cd.types[k]]) return false;
      return true;
    }
    function use(cd, d) { for (var k = 0; k < cd.types.length; k++) cnt[cd.types[k]] += d; }
    function rec(from, j) {
      var i0 = from;
      while (i0 < 52 && (!cnt[i0] || !byMin[i0].length)) i0++;
      if (i0 >= 52) return { v: 0, cd: null, next: null };
      var key = i0 + ':' + j + ':' + cnt.join('');
      var hit = memo.get(key); if (hit) return hit;
      cnt[i0]--; var sk = rec(i0, j); cnt[i0]++;
      var best = { v: sk.v, cd: null, next: sk };
      var list = byMin[i0];
      for (var k = 0; k < list.length; k++) {
        var cd = list[k]; if (!fits(cd, j)) continue;
        use(cd, -1); var r = rec(i0, j - cd.jk); use(cd, 1);
        if (r.v + cd.v > best.v) best = { v: r.v + cd.v, cd: cd, next: r };
      }
      memo.set(key, best);
      return best;
    }
    var chosen = [];
    function walk(node) { while (node) { if (node.cd) chosen.push(node.cd); node = node.next; } }
    if (force) {
      var ft = hand.filter(function (t) { return t.id === force; })[0];
      if (!ft) return null;
      var fj = isJoker(ft, ok), fk = fj ? -1 : (function () { var q = norm(ft, ok); return COLORS.indexOf(q.c) * 13 + q.n - 1; })();
      var bv = -1, bc = null, bn = null;
      all.forEach(function (cd) {
        if ((fj ? !cd.jk : cd.types.indexOf(fk) < 0) || !fits(cd, J)) return;
        use(cd, -1); var r = rec(0, J - cd.jk); use(cd, 1);
        if (r.v + cd.v > bv) { bv = r.v + cd.v; bc = cd; bn = r; }
      });
      if (!bc) return null;
      chosen.push(bc); walk(bn);
      /* zorunlu taşın kendisi seçilsin */
      if (!fj) { var arr = pool[fk], at = arr.indexOf(ft); arr.splice(at, 1); arr.push(ft); }
      else { jokers.splice(jokers.indexOf(ft), 1); jokers.unshift(ft); }
    } else walk(rec(0, J));
    var take = pool.map(function (a) { return a.slice(); }), jq = jokers.slice();
    var melds = chosen.map(function (cd) {
      var tiles = cd.pos.map(function (p, k) { return ((cd.mask >> k) & 1) ? jq.shift() : take[p[0]].pop(); });
      return readMeld(tiles, ok);
    });
    /* artan okeyleri perlere ekle */
    while (jq.length) {
      var done = false;
      for (var m = 0; m < melds.length && !done; m++) {
        var how = canAdd(melds[m], jq[0], ok);
        if (how) { applyAdd(melds[m], jq.shift(), how); done = true; }
      }
      if (!done) break;
    }
    var used = {}, total = 0, count = 0;
    melds.forEach(function (m) { total += points(m); m.items.forEach(function (x) { used[x.t.id] = 1; count++; }); });
    return { melds: melds, total: total, count: count, rest: hand.filter(function (t) { return !used[t.id]; }) };
  }

  /* çiftler: eşi olanlar, sonra okeyle tamamlananlar */
  function pairs(hand, ok) {
    var by = {}, jk = [], out = [], single = [];
    hand.forEach(function (t) {
      if (isJoker(t, ok)) { jk.push(t); return; }
      var q = norm(t, ok), k = q.c + q.n; (by[k] = by[k] || []).push(t);
    });
    Object.keys(by).forEach(function (k) { var a = by[k]; while (a.length >= 2) out.push([a.shift(), a.shift()]); if (a.length) single.push(a[0]); });
    single.sort(function (a, b) { return norm(b, ok).n - norm(a, ok).n; });
    while (jk.length && single.length) out.push([single.shift(), jk.shift()]);
    while (jk.length >= 2) out.push([jk.shift(), jk.shift()]);
    var rest = single.concat(jk);
    return { pairs: out, rest: rest };
  }

  /* ---------- oyun ---------- */
  function newMatch(o) {
    o = o || {};
    return {
      opts: { hands: o.hands || 5, katlamali: !!o.katlamali, esli: !!o.esli },
      handNo: 0, history: [], evNo: 0, over: null, matchOver: false
    };
  }
  function deal(G, rnd, deck) {
    var d = deck || shuffle(makeDeck(), rnd);
    var ind = d.splice(d.findIndex(function (t) { return !t.fake; }), 1)[0];
    G.handNo++;
    var st = (G.handNo - 1) % 4;
    G.indicator = ind; G.okey = okeyFrom(ind);
    G.hands = [0, 1, 2, 3].map(function (s) { return d.splice(0, s === st ? 22 : 21); });
    G.deck = d; G.discards = [[], [], [], []]; G.melds = [];
    G.opened = [null, null, null, null]; G.openedAt = [0, 0, 0, 0]; G.openSum = [0, 0, 0, 0];
    G.pen = [0, 0, 0, 0]; G.turn = st; G.turnNo = 1; G.phase = 'play';
    G.must = 0; G.returned = false; G.need = 101; G.needPairs = 5; G.over = null;
    ev(G, { kind: 'deal', seat: st });
    return G;
  }
  function ev(G, e) { e.n = ++G.evNo; G.ev = e; return e; }
  function left(G, s) { return G.discards[(s + 3) % 4]; }
  function find(hand, id) { for (var i = 0; i < hand.length; i++) if (hand[i].id === id) return i; return -1; }
  function isIslek(G, t) { return G.melds.some(function (m) { return !!canAdd(m, t, G.okey); }); }
  function mayPairs(G, s) { return G.opened[s] === 'cift' || (G.opened[s] === 'seri' && G.melds.some(function (m) { return m.type === 'pair'; })); }

  function endHand(G, winner, lastTile, penSeat) {
    var ok = G.okey, esli = G.opts.esli, flags = { elden: false, okey: false, cift: false }, mult = 1;
    if (winner >= 0) {
      flags.elden = G.openedAt[winner] === G.turnNo || !G.opened[winner];
      flags.okey = isJoker(lastTile, ok);
      flags.cift = G.opened[winner] === 'cift';
      mult = (flags.elden ? 2 : 1) * (flags.okey ? 2 : 1) * (flags.cift ? 2 : 1);
    }
    var base = [0, 1, 2, 3].map(function (s) {
      if (s === winner) return -CEZA * mult;
      if (winner >= 0 && esli && s % 2 === winner % 2) return 0;
      if (!G.opened[s]) return 2 * CEZA * mult;
      var sum = G.hands[s].reduce(function (a, t) { return a + tileValue(t, ok); }, 0);
      return sum * (G.opened[s] === 'cift' ? 2 : 1) * mult;
    });
    var total = base.map(function (v, s) { return v + G.pen[s]; });
    G.over = { winner: winner, flags: flags, mult: mult, base: base, pen: G.pen.slice(), total: total };
    G.history.push(total);
    if (G.handNo >= G.opts.hands) G.matchOver = true;
  }
  function totals(history) {
    return [0, 1, 2, 3].map(function (s) { return history.reduce(function (a, h) { return a + h[s]; }, 0); });
  }

  var bad = function (msg) { return { ok: false, msg: msg }; };
  function act(G, s, a) {
    if (!G || G.over || !a || s !== G.turn) return bad('Sıra sende değil.');
    var hand = G.hands[s], ok = G.okey, i, t;
    if (a.t === 'deck' || a.t === 'left') {
      if (G.phase !== 'draw') return bad('Bu el taş çektin.');
      if (a.t === 'left') {
        if (G.returned) return bad('Geri koyduğun taşı yeniden alamazsın.');
        if (!left(G, s).length) return bad('Yerde taş yok.');
        t = left(G, s).pop(); hand.push(t); G.must = t.id; G.phase = 'play';
        ev(G, { kind: 'left', seat: s, tile: t });
      } else {
        if (!G.deck.length) return bad('Deste bitti.');
        t = G.deck.pop(); hand.push(t); G.phase = 'play';
        ev(G, { kind: 'deck', seat: s });
      }
      return { ok: true, tile: t };
    }
    if (G.phase !== 'play') return bad('Önce taş çek.');
    if (a.t === 'return') {
      i = find(hand, G.must);
      if (!G.must || i < 0) return bad('Geri koyacak taş yok.');
      t = hand.splice(i, 1)[0]; left(G, s).push(t); G.must = 0; G.returned = true; G.phase = 'draw';
      ev(G, { kind: 'return', seat: s, tile: t });
      return { ok: true };
    }
    if (a.t === 'open') {
      if (!Array.isArray(a.groups) || !a.groups.length) return bad('Açacak per yok.');
      var isPair = !!a.pairs, seen = {}, melds = [], count = 0;
      for (var g = 0; g < a.groups.length; g++) {
        var ids = a.groups[g]; if (!Array.isArray(ids)) return bad('Geçersiz per.');
        var tiles = [];
        for (var k = 0; k < ids.length; k++) {
          i = find(hand, ids[k]);
          if (i < 0 || seen[ids[k]]) return bad('Geçersiz taş.');
          seen[ids[k]] = 1; tiles.push(hand[i]); count++;
        }
        var m = isPair ? readPair(tiles, ok) : readMeld(tiles, ok);
        if (!m) return bad(isPair ? 'Çiftlerden biri hatalı.' : 'Perlerden biri hatalı.');
        melds.push(m);
      }
      if (count >= hand.length) return bad('Atacak bir taş elinde kalmalı.');
      var sum = isPair ? melds.length : melds.reduce(function (x, m) { return x + points(m); }, 0);
      if (!G.opened[s]) {
        if (isPair && sum < G.needPairs) return bad('Çift açmak için ' + G.needPairs + ' çift gerekli.');
        if (!isPair && sum < G.need) return bad('Açmak için ' + G.need + ' gerekli, sende ' + sum + '.');
        if (G.must && !seen[G.must]) return bad('Yerden aldığın taşı açışta kullanmalısın.');
        G.opened[s] = isPair ? 'cift' : 'seri'; G.openedAt[s] = G.turnNo; G.openSum[s] = sum;
        if (G.opts.katlamali) { if (isPair) G.needPairs = sum + 1; else G.need = sum + 1; }
        var first = true;
      } else {
        if (!isPair && G.opened[s] === 'cift') return bad('Çift açtın, yeni seri indiremezsin.');
        if (isPair && !mayPairs(G, s)) return bad('Masada çift açan yok.');
      }
      for (i = hand.length - 1; i >= 0; i--) if (seen[hand[i].id]) hand.splice(i, 1);
      var from = G.melds.length;
      melds.forEach(function (m) { m.owner = s; G.melds.push(m); });
      if (seen[G.must]) G.must = 0;
      ev(G, { kind: 'open', seat: s, first: !!first, pairs: isPair, sum: sum, from: from });
      return { ok: true };
    }
    if (a.t === 'work') {
      if (!G.opened[s]) return bad('İşlemek için önce el açmalısın.');
      i = find(hand, a.id);
      var meld = G.melds[a.meld];
      if (i < 0 || !meld) return bad('Geçersiz hamle.');
      var how = canAdd(meld, hand[i], ok, a.end);
      if (!how) return bad('Bu taş oraya işlenmiyor.');
      if (how.mode !== 'swap' && hand.length < 2) return bad('Atacak bir taş elinde kalmalı.');
      t = hand.splice(i, 1)[0];
      var back = applyAdd(meld, t, how);
      if (back) hand.push(back);
      if (G.must === t.id) G.must = 0;
      ev(G, { kind: back ? 'swap' : 'work', seat: s, tile: t, meld: a.meld, back: back });
      return { ok: true, back: back };
    }
    if (a.t === 'discard') {
      i = find(hand, a.id);
      if (i < 0) return bad('Geçersiz taş.');
      if (G.must) return bad('Yerden aldığın taşı kullan ya da geri koy.');
      t = hand.splice(i, 1)[0];
      var finish = !hand.length, pen = null;
      if (!finish) {
        if (isJoker(t, ok)) pen = 'okey';
        else if (isIslek(G, t)) pen = 'islek';
        if (pen) G.pen[s] += CEZA;
      }
      G.discards[s].push(t); G.returned = false;
      ev(G, { kind: 'discard', seat: s, tile: t, pen: pen });
      if (finish) endHand(G, s, t);
      else if (!G.deck.length) endHand(G, -1);
      else { G.turn = (s + 1) % 4; G.turnNo++; G.phase = 'draw'; }
      return { ok: true };
    }
    return bad('Bilinmeyen hamle.');
  }

  /* ---------- bot ---------- */
  /* elde en az bir taş kalacak şekilde per planı */
  function plan(hand, ok, force) {
    var s = solve(hand, ok, { force: force });
    if (!s) return { melds: [], total: 0, count: 0, rest: hand.slice() };
    if (s.count && s.count >= hand.length) {
      var done = false;
      for (var i = 0; i < s.melds.length && !done; i++) {
        var m = s.melds[i];
        if (m.items.length <= 3) continue;
        for (var k = m.items.length - 1; k >= 0 && !done; k--) {
          if (m.type === 'run' && k !== 0 && k !== m.items.length - 1) continue;
          if (m.items[k].t.id === force) continue;
          var x = m.items.splice(k, 1)[0]; s.rest.push(x.t); s.count--; s.total -= x.n; done = true;
        }
      }
      if (!done) {
        var best = -1;
        s.melds.forEach(function (m, i) {
          if (m.items.some(function (x) { return x.t.id === force; })) return;
          if (best < 0 || points(m) < points(s.melds[best])) best = i;
        });
        if (best < 0) return { melds: [], total: 0, count: 0, rest: hand.slice() };
        var out = s.melds.splice(best, 1)[0];
        out.items.forEach(function (x) { s.rest.push(x.t); s.count--; s.total -= x.n; });
      }
    }
    return s;
  }
  function idGroups(melds) { return melds.map(function (m) { return m.items.map(function (x) { return x.t.id; }); }); }
  function pairGroups(list, hand, force) {
    list = list.slice();
    if (list.length * 2 >= hand.length) {                    /* bir taş kalsın */
      for (var i = list.length - 1; i >= 0; i--) if (!list[i].some(function (t) { return t.id === force; })) { list.splice(i, 1); break; }
    }
    return list.map(function (p) { return [p[0].id, p[1].id]; });
  }
  function openingFor(G, s, hand, force) {
    var p = plan(hand, G.okey, force);
    if (p.total >= G.need && p.melds.length) return { t: 'open', pairs: false, groups: idGroups(p.melds) };
    var pr = pairs(hand, G.okey), g = pairGroups(pr.pairs, hand, force);
    if (g.length >= G.needPairs && (!force || g.some(function (x) { return x.indexOf(force) >= 0; }))) return { t: 'open', pairs: true, groups: g };
    return null;
  }
  function potential(tiles, ok) {
    var p = 0;
    for (var i = 0; i < tiles.length; i++) for (var k = i + 1; k < tiles.length; k++) {
      var x = norm(tiles[i], ok), y = norm(tiles[k], ok);
      if (x.c === y.c) { var d = Math.abs(x.n - y.n); if (d === 1) p += 3 + (x.n + y.n) / 12; else if (d === 2) p += 1.5; else if (!d) p += 1.5; }
      else if (x.n === y.n) p += 2.5 + x.n / 6;
    }
    return p;
  }
  function chooseDiscard(G, s) {
    var hand = G.hands[s], ok = G.okey;
    if (hand.length === 1) return hand[0];
    var list = hand.filter(function (t) { return !isJoker(t, ok); });
    if (!list.length) return hand[0];
    var clean = list.filter(function (t) { return !isIslek(G, t); });
    if (clean.length) list = clean;
    var seen = {}, best = null, bv = -1e9, pc = pairs(hand, ok).pairs.length;
    list.forEach(function (t) {
      var q = norm(t, ok), key = q.c + q.n;
      if (seen[key]) return; seen[key] = 1;
      var rest = hand.filter(function (x) { return x !== t; }), v;
      if (!G.opened[s]) {
        var sv = solve(rest, ok);
        v = sv.total * 2 + sv.count * 4 + potential(sv.rest.filter(function (x) { return !isJoker(x, ok); }), ok);
        if (pc >= 4) v += pairs(rest, ok).pairs.length * 45;
      } else v = q.n * 2 + potential(rest.filter(function (x) { return !isJoker(x, ok); }), ok);
      if (v > bv) { bv = v; best = t; }
    });
    return best;
  }
  function canUseLeft(G, s, t) {
    var hand = G.hands[s].concat([t]), ok = G.okey, p;
    var pairIt = function () { return pairs(hand, ok).pairs.filter(function (x) { return x[0] === t || x[1] === t; }).length; };
    if (!G.opened[s]) {
      var o = openingFor(G, s, hand, t.id);
      return !!o && o.groups.some(function (g) { return g.indexOf(t.id) >= 0; });
    }
    if (G.melds.some(function (m) { var h = canAdd(m, t, ok); return h && (h.mode === 'swap' || hand.length >= 2); })) return true;
    if (G.opened[s] === 'seri') { p = plan(hand, ok, t.id); if (p.melds.some(function (m) { return m.items.some(function (x) { return x.t === t; }); })) return true; }
    return mayPairs(G, s) && hand.length > 2 && !!pairIt();
  }
  function botAction(G, s) {
    var hand = G.hands[s], ok = G.okey;
    if (G.phase === 'draw') {
      var pile = left(G, s);
      if (!G.returned && pile.length && canUseLeft(G, s, pile[pile.length - 1])) return { t: 'left' };
      return { t: 'deck' };
    }
    var i, k, how;
    if (!G.opened[s]) {
      var o = openingFor(G, s, hand, G.must);
      if (o) return o;
      if (G.must) return { t: 'return' };
    } else {
      for (i = 0; i < hand.length; i++) for (k = 0; k < G.melds.length; k++) {   /* okey geri al */
        how = canAdd(G.melds[k], hand[i], ok);
        if (how && how.mode === 'swap') return { t: 'work', id: hand[i].id, meld: k };
      }
      if (G.opened[s] === 'seri') {
        var p = plan(hand, ok);
        if (p.melds.length) return { t: 'open', pairs: false, groups: idGroups(p.melds) };
      }
      if (mayPairs(G, s)) {
        var g = pairGroups(pairs(hand, ok).pairs, hand, 0);
        if (g.length) return { t: 'open', pairs: true, groups: g };
      }
      if (hand.length >= 2) for (i = 0; i < hand.length; i++) {
        if (isJoker(hand[i], ok) && hand.length > 2) continue;
        for (k = 0; k < G.melds.length; k++) if (canAdd(G.melds[k], hand[i], ok)) return { t: 'work', id: hand[i].id, meld: k };
      }
      if (G.must) return { t: 'return' };
    }
    return { t: 'discard', id: chooseDiscard(G, s).id };
  }
  /* süre dolunca: gerekiyorsa çek, en zararsız taşı at */
  function timeUp(G) {
    var s = G.turn, n = 0;
    while (!G.over && G.turn === s && n++ < 4) {
      if (G.phase === 'draw') act(G, s, { t: 'deck' });
      else if (G.must) act(G, s, { t: 'return' });
      else act(G, s, { t: 'discard', id: chooseDiscard(G, s).id });
    }
  }

  var api = {
    COLORS: COLORS, CEZA: CEZA, makeDeck: makeDeck, shuffle: shuffle, okeyFrom: okeyFrom, isJoker: isJoker, norm: norm,
    tileValue: tileValue, points: points, readMeld: readMeld, readPair: readPair, canAdd: canAdd, applyAdd: applyAdd,
    solve: solve, pairs: pairs, newMatch: newMatch, deal: deal, act: act, totals: totals, isIslek: isIslek,
    mayPairs: mayPairs, botAction: botAction, chooseDiscard: chooseDiscard, timeUp: timeUp, endHand: endHand
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.O101 = api;
})(this);
