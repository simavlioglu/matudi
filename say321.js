/* Ortak 3-2-1: say321(is) ekranda sayar, bitince is() çalışır. Sayarken say321.acik true. */
(function () {
  'use strict';
  var ses = null;
  function cal(f, s) { try { ses = ses || new (window.AudioContext || window.webkitAudioContext)(); var o = ses.createOscillator(), g = ses.createGain(), t = ses.currentTime; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + s); o.connect(g); g.connect(ses.destination); o.start(t); o.stop(t + s); } catch (e) { } }
  window.say321 = function (is) {
    if (window.say321.acik) return;
    window.say321.acik = true;
    var k = document.createElement('div'); k.id = 'say321';
    k.style.cssText = 'position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:rgba(10,24,38,.35);pointer-events:auto';
    document.body.appendChild(k);
    var n = 3;
    function adim() {
      if (!n) { k.remove(); window.say321.acik = false; cal(1046, .4); if (is) is(); return; }
      var b = document.createElement('b'); b.textContent = n; b.style.cssText = "font:800 clamp(130px,26vh,240px)/1 'Baloo 2',system-ui,sans-serif;color:#fff;text-shadow:0 8px 0 #ff7a4a,0 20px 40px rgba(20,40,60,.4)";
      k.replaceChildren(b); if (b.animate) b.animate([{ transform: 'scale(1.5)', opacity: .5 }, { transform: 'scale(1)', opacity: 1, offset: .35 }, { transform: 'scale(.85)', opacity: .85 }], { duration: 800, easing: 'ease-out', fill: 'forwards' });
      cal(523, .18); n--; setTimeout(adim, 800);
    }
    adim();
  };
})();
