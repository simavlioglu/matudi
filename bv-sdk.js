/* Babavance Shared SDK Bridge (v24) - Lightweight Zero-Dependency */
(function (root) {
  'use strict';

  var MUTE_KEY = 'bv_sfx_muted';
  var COSMETICS_KEY = 'bv_cosmetics';

  var DEFAULT_COSMETICS = {
    table: 'emerald',
    trail: 'gold',
    cardBack: 'classic',
    confetti: 'classic',
    goalFx: 'classic'
  };

  var VALID_COSMETICS = {
    table: ['emerald', 'cyber', 'royal', 'midnight'],
    trail: ['gold', 'plasma', 'emerald', 'crimson'],
    cardBack: ['classic', 'gold', 'cyber'],
    confetti: ['classic', 'neon', 'gold'],
    goalFx: ['classic', 'meteor', 'vortex', 'dragon', 'galaxy']
  };

  var DAILY_MODS = [
    { id: 'fast_coin',    name: '⚡ Hızlı Seri x1.5 BB Coin', mult: 1.5,  desc: 'Tüm oyun bitişlerinde x1.5 BB Coin bonusu!' },
    { id: 'night_arena',  name: '🌙 Gece Arenası',            mult: 1.25, desc: 'Gece modu enerjisi · +25% ekstra BB Coin!' },
    { id: 'combo_storm',  name: '🔥 Kombo Fırtınası',         mult: 1.3,  desc: 'Arka arkaya oyna, +30% seri bonusu kap!' },
    { id: 'champ_day',    name: '🏆 Şampiyonluk Günü',        mult: 1.4,  desc: 'Lider tablosunda hızlı tırmanış · +40% ödül!' },
    { id: 'crystal_tour', name: '💎 Kristal Tur',             mult: 1.35, desc: 'Parlayan turlar · +35% ekstra BB Coin!' },
    { id: 'marathon_3d',  name: '🚀 3D Maraton',              mult: 1.3,  desc: '3D arenalarda hız kesmeden +30% bonus!' },
    { id: 'sharp_aim',    name: '🎯 Keskin Hedef',            mult: 1.25, desc: 'İsabetli hamleler · +25% ekstra ödül!' }
  ];

  var muteListeners = [];

  function lsGet(key) {
    try { return root.localStorage ? root.localStorage.getItem(key) : null; } catch (_) { return null; }
  }

  function lsSet(key, val) {
    try { if (root.localStorage) root.localStorage.setItem(key, val); } catch (_) {}
  }

  function isMuted() {
    return lsGet(MUTE_KEY) === '1';
  }

  function notifyMute(muted) {
    root.__bvMuted = !!muted;
    for (var i = 0; i < muteListeners.length; i++) {
      try { muteListeners[i](!!muted); } catch (_) {}
    }
    try {
      root.dispatchEvent(new CustomEvent('bv:mute', { detail: { muted: !!muted } }));
    } catch (_) {}
  }

  function setMuted(bool) {
    var muted = !!bool;
    lsSet(MUTE_KEY, muted ? '1' : '0');
    notifyMute(muted);
    return muted;
  }

  function onMuteChange(fn) {
    if (typeof fn === 'function') muteListeners.push(fn);
  }

  function getCosmetics() {
    var out = {
      table: DEFAULT_COSMETICS.table,
      trail: DEFAULT_COSMETICS.trail,
      cardBack: DEFAULT_COSMETICS.cardBack,
      confetti: DEFAULT_COSMETICS.confetti,
      goalFx: DEFAULT_COSMETICS.goalFx
    };
    try {
      var raw = lsGet(COSMETICS_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          for (var slot in VALID_COSMETICS) {
            if (Object.prototype.hasOwnProperty.call(VALID_COSMETICS, slot)) {
              var val = parsed[slot];
              if (VALID_COSMETICS[slot].indexOf(val) !== -1) {
                out[slot] = val;
              }
            }
          }
        }
      }
    } catch (_) {}
    return out;
  }

  function setCosmetic(slot, id) {
    if (!Object.prototype.hasOwnProperty.call(VALID_COSMETICS, slot)) return getCosmetics();
    if (VALID_COSMETICS[slot].indexOf(id) === -1) return getCosmetics();
    var cur = getCosmetics();
    cur[slot] = id;
    lsSet(COSMETICS_KEY, JSON.stringify(cur));
    try {
      root.dispatchEvent(new CustomEvent('bv:cosmetics', { detail: { slot: slot, id: id, cosmetics: cur } }));
    } catch (_) {}
    return cur;
  }

  function todayISO() {
    var d = new Date();
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + mm + '-' + dd;
  }

  function hashStr(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function getDailyMod(dayKey) {
    var dk = dayKey || todayISO();
    var m = DAILY_MODS[hashStr(dk + ':mod') % DAILY_MODS.length];
    return {
      id: m.id,
      name: m.name,
      desc: m.desc,
      mult: m.mult
    };
  }

  function finish(game, title, score, win) {
    var payload = {
      type: 'bv_finish',
      game: String(game || ''),
      title: String(title || game || ''),
      score: typeof score === 'number' && isFinite(score) ? Math.round(score) : 0,
      win: !!win
    };
    try {
      if (root.parent && root.parent !== root) {
        root.parent.postMessage(payload, '*');
      } else {
        root.postMessage(payload, '*');
      }
    } catch (_) {}
    return payload;
  }

  // Sync global mute & cosmetics messages from portal
  root.__bvMuted = isMuted();
  root.addEventListener('message', function (e) {
    var d = e && e.data;
    if (!d || typeof d !== 'object') return;
    if (d.type === 'bv_mute') {
      setMuted(!!d.muted);
    } else if (d.type === 'bv_cosmetics' && d.cosmetics && typeof d.cosmetics === 'object') {
      var cur = getCosmetics();
      for (var slot in VALID_COSMETICS) {
        if (Object.prototype.hasOwnProperty.call(VALID_COSMETICS, slot)) {
          var v = d.cosmetics[slot];
          if (VALID_COSMETICS[slot].indexOf(v) !== -1) cur[slot] = v;
        }
      }
      lsSet(COSMETICS_KEY, JSON.stringify(cur));
      try {
        root.dispatchEvent(new CustomEvent('bv:cosmetics', { detail: { cosmetics: cur } }));
      } catch (_) {}
    }
  });

  root.BV_SDK = {
    version: 24,
    isMuted: isMuted,
    setMuted: setMuted,
    onMuteChange: onMuteChange,
    getCosmetics: getCosmetics,
    setCosmetic: setCosmetic,
    getDailyMod: getDailyMod,
    finish: finish
  };
})(typeof window !== 'undefined' ? window : globalThis);
