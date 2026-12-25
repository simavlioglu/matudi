/* Parti Kupası · kural kartlarındaki hareketli çizimler için küçük resim takımı */
(function () {
'use strict';
const PK = window.PK, Q = PK.ciz = {}, TAU = 6.2832;
const KOY = '#3a2a20', TEN = '#c98a56', ACIK = '#f1cfa3';
Q.y = (c, x, y, r, f, s) => { c.beginPath(); c.arc(x, y, r, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.stroke(); } };
Q.e = (c, x, y, a, b, f, r) => { c.beginPath(); c.ellipse(x, y, a, b, r || 0, 0, TAU); c.fillStyle = f; c.fill(); };
Q.k = (c, x, y, w, h, r, f) => { c.beginPath(); r = Math.min(r, w / 2, h / 2); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } };
Q.c = (c, p, w, f) => { c.beginPath(); p.forEach((a, i) => i ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1])); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = f; c.stroke(); };
Q.ok = (c, x, y, x2, y2, f, w) => { w = w || 6; const a = Math.atan2(y2 - y, x2 - x), h = w * 2.3; Q.c(c, [[x, y], [x2, y2]], w, f); Q.c(c, [[x2 + Math.cos(a + 2.5) * h, y2 + Math.sin(a + 2.5) * h], [x2, y2], [x2 + Math.cos(a - 2.5) * h, y2 + Math.sin(a - 2.5) * h]], w, f); };
Q.yazi = (c, s, x, y, b, f, k) => { c.font = '800 ' + b + "px 'Baloo 2',Nunito,sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; if (k) { c.lineWidth = b * .22; c.lineJoin = 'round'; c.strokeStyle = k; c.strokeText(s, x, y); } c.fillStyle = f; c.fillText(s, x, y); };
Q.yildiz = (c, x, y, r, f, d) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - 1.571 + (d || 0), q = i % 2 ? r * .48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = f; c.fill(); };
Q.vurus = (c, x, y, r) => { Q.yildiz(c, x, y, r, '#fff', .2); Q.yildiz(c, x, y, r * .62, '#ffc531', .5); };
/* minik ayı. x,y ayak hizası; s boy ölçeği (1=60px); poz: dur kos zipla egil it dus tut sevin */
Q.ayi = (c, x, y, s, renk, poz, t, yon) => {
  c.save(); c.translate(x, y); c.scale(s * (yon || 1), s); t = t || 0; poz = poz || 'dur'; const sn = Math.sin(t * 11), g = { b: 0, r: 0, e: 0 }; let k1 = [15, -14], k2 = [-15, -14], a1 = [7, 0], a2 = [-7, 0];
  if (poz === 'kos') { g.b = -Math.abs(sn) * 3; g.r = .12; k1 = [13, -20 - sn * 9]; k2 = [-13, -20 + sn * 9]; a1 = [7 + sn * 8, -Math.max(0, sn) * 4]; a2 = [-5 - sn * 8, -Math.max(0, -sn) * 4]; }
  if (poz === 'zipla') { k1 = [18, -40]; k2 = [-18, -40]; a1 = [11, -5]; a2 = [-9, -2]; } if (poz === 'egil') { g.e = 1; k1 = [18, -8]; k2 = [-12, -6]; a1 = [11, 0]; a2 = [-11, 0]; }
  if (poz === 'it') { const u = Math.max(0, Math.sin(t * 5)); g.r = .16 * u; k1 = [14 + 12 * u, -26]; k2 = [6 + 12 * u, -22]; } if (poz === 'tut') { g.r = -.06; k1 = [12, -44]; k2 = [-12, -44]; }
  if (poz === 'sevin') { g.b = -Math.abs(sn) * 5; k1 = [18, -46 - sn * 3]; k2 = [-18, -46 + sn * 3]; } if (poz === 'dus') { c.rotate(1.35 + sn * .1); c.translate(0, 22); k1 = [18, -36]; k2 = [-18, -34]; a1 = [10, 2]; a2 = [-10, 2]; }
  c.rotate(g.r); c.translate(0, g.b); const by = g.e ? -15 : -20, ky = g.e ? -30 : -42, kx = g.e ? 9 : 1;
  Q.c(c, [[-6, by + 6], a2], 9, TEN); Q.c(c, [[6, by + 6], a1], 9, TEN); Q.c(c, [[-9, by - 7], k2], 8, TEN); Q.e(c, 0, by, 14, 15, TEN); Q.e(c, 3, by + 2, 8.5, 10, ACIK);
  Q.y(c, kx - 10, ky - 10, 5, TEN); Q.y(c, kx + 10, ky - 10, 5, TEN); Q.y(c, kx - 10, ky - 10, 2.5, ACIK); Q.y(c, kx + 10, ky - 10, 2.5, ACIK); Q.e(c, kx, ky, 14.5, 13, TEN); Q.e(c, kx + 4, ky + 4, 7, 5.4, ACIK); Q.e(c, kx + 5, ky + 2, 2.6, 2, KOY);
  if (poz === 'dus') { [-1, 9].forEach(q => { Q.c(c, [[kx + q - 2, ky - 5], [kx + q + 2, ky - 1]], 1.8, KOY); Q.c(c, [[kx + q + 2, ky - 5], [kx + q - 2, ky - 1]], 1.8, KOY); }); } else { Q.y(c, kx - 1, ky - 3, 1.9, KOY); Q.y(c, kx + 9, ky - 3, 1.9, KOY); }
  Q.c(c, [[kx - 10, ky + 11], [kx, ky + 14], [kx + 10, ky + 11]], 5.5, renk || '#ff6b57'); Q.c(c, [[9, by - 7], k1], 8, TEN); c.restore();
};
Q.golge = (c, x, y, r) => { c.globalAlpha = .16; Q.e(c, x, y, r, r * .28, '#0b2a33'); c.globalAlpha = 1; };
Q.zemin = (c, w, h, y, f, f2) => { Q.k(c, 14, y, w - 28, h - y + 30, 16, f2 || '#c9925c'); Q.k(c, 14, y, w - 28, 14, 8, f); };
Q.don = (t, s) => (t % s) / s;
})();
