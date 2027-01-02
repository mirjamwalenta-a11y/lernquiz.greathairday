// Lernfilme für erste-hilfe.html: gezeichnete, bewegte Szenen (SVG) statt
// echter Videos. Kein Server, keine fremden Bilder, läuft offline.
//
// Ein Film = { id, titel, kurz, szenen: [{ text, dauer, bild(t, p) }] }
//   text   Untertitel und gesprochener Text
//   dauer  Sekunden (mindestens; gewartet wird auch auf das Vorlesen)
//   bild   liefert SVG-Inhalt für 640 × 360. t = Sekunden seit Szenenbeginn,
//          p = Fortschritt 0…1 der Szene.
// Ablauf und Zahlen nach dem Erste-Hilfe-Handbuch der Stadt Wien
// (Berufsrettung). Inhalte zur Durchsicht durch die Inhaberin.
(function () {
  'use strict';
  // Farben der Lern-Seiten (werkzeugkunde.html)
  var INK = '#211D17', GOLD = '#896C32', SOFT = '#F3EBD9', LINE = '#E4DBC5', MUTED = '#6B6455', ROT = '#C44030', WEISS = '#FFFFFF', BODEN = '#F0E9D8';
  // Figuren: Wörni zeigt, Mirjam hilft mit, dazu ein Gast. Farben nach den Wörni-Bildern (bilder/woerni).
  var HAUT = '#F3C4A0', HAUT_W = '#E0A274', HAAR_W = '#4A2C1B', HAAR_M = '#E6CB95', HAAR_G = '#94765A', SHIRT = '#FFFCF3', JEANS = '#3E5F80', GAST = '#BBA883', HOSE = '#57555A', LIPPE = '#B5543F';
  var TAKT = 110; // Druckmassagen pro Minute (erlaubt: 100–120)

  // ── Hilfen ──
  function klemm(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function weich(x) { x = klemm(x); return x * x * (3 - 2 * x); }
  function mix(a, b, x) { return a + (b - a) * x; }
  function phase(t, von, bis) { return weich((t - von) / (bis - von)); }
  function welle(t, hz) { return (1 - Math.cos(t * hz * 2 * Math.PI)) / 2; }
  function druck(t) { return Math.pow(welle(t, TAKT / 60), 0.8); }
  function z(n) { return Math.round(n * 10) / 10; }
  function pkt(a) { return a.map(function (p) { return z(p[0]) + ',' + z(p[1]); }).join(' '); }
  function glied(a, breite, farbe) { // dicker, runder Strich mit Kontur
    return '<polyline points="' + pkt(a) + '" fill="none" stroke="' + INK + '" stroke-width="' + (breite + 5) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<polyline points="' + pkt(a) + '" fill="none" stroke="' + farbe + '" stroke-width="' + breite + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  // Arm mit kurzem Ärmel
  function arm(a, breite, haut, hemd) {
    var q = [mix(a[0][0], a[1][0], .5), mix(a[0][1], a[1][1], .5)];
    return glied(a, breite, haut) + glied([a[0], q], breite + 4, hemd);
  }
  function logo(x, y, name, gr) { return '<path transform="translate(' + z(x) + ' ' + z(y) + ') scale(' + gr + ')" d="M-7 6Q-5 -5 -3 -7Q-2 -2 0 1Q3 -6 6 -8Q5 0 6 6" fill="none" stroke="' + GOLD + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' + (name ? '<text x="' + z(x) + '" y="' + z(y + 21 * gr) + '" font-family="Segoe Script,Brush Script MT,cursive" font-style="italic" font-weight="700" font-size="' + 15 * gr + '" fill="' + INK + '" text-anchor="middle">' + name + '</text>' : ''); }
  // Kopf im Profil, Blick nach rechts
  function profil(x, y, w, wer, gr) {
    var W = wer === 'woerni', M = wer === 'mirjam', haut = W ? HAUT_W : HAUT, haar = W ? HAAR_W : M ? HAAR_M : HAAR_G;
    return '<g transform="translate(' + z(x) + ' ' + z(y) + ') rotate(' + z(w) + ') scale(' + gr + ')"><path d="M-22 -4C-24 -30 20 -34 23 -10L24 -3L31 5L24 8C25 20 18 28 6 27C-12 28 -21 14 -22 -4Z" fill="' + haut + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      (M ? '<path d="M26 -12C22 -38 -24 -40 -28 -8C-30 8 -24 18 -14 21C-9 14 -8 6 -5 0C6 -2 18 -8 26 -12Z" fill="' + haar + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>'
         : '<path d="M25 -15C28 -30 10 -36 -4 -33C-24 -32 -30 -12 -23 8L-15 9C-15 2 -12 -3 -8 -8C4 -9 16 -11 25 -15Z" fill="' + haar + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>') +
      '<path d="M-6 1q-7 -2 -6 6q2 6 7 4" fill="' + haut + '" stroke="' + INK + '" stroke-width="2"/><circle cx="14" cy="-1" r="2.5" fill="' + INK + '"/><path d="M9 -8l9 -1" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/><path d="M15 15l8 -1" stroke="' + LIPPE + '" stroke-width="2.8" stroke-linecap="round"/></g>';
  }
  function kreis(x, y, r, farbe) { return '<circle cx="' + z(x) + '" cy="' + z(y) + '" r="' + r + '" fill="' + farbe + '" stroke="' + INK + '" stroke-width="2.5"/>'; }
  function wort(x, y, s, gr, farbe, anker) { return '<text x="' + x + '" y="' + y + '" font-family="Poppins,system-ui,sans-serif" font-weight="700" font-size="' + gr + '" fill="' + (farbe || INK) + '" text-anchor="' + (anker || 'middle') + '">' + s + '</text>'; }
  function pfeil(x1, y1, x2, y2, farbe) {
    var w = Math.atan2(y2 - y1, x2 - x1), l = 15;
    return '<path d="M' + z(x1) + ' ' + z(y1) + 'L' + z(x2) + ' ' + z(y2) + 'M' + z(x2 - l * Math.cos(w - .5)) + ' ' + z(y2 - l * Math.sin(w - .5)) + 'L' + z(x2) + ' ' + z(y2) + 'L' + z(x2 - l * Math.cos(w + .5)) + ' ' + z(y2 - l * Math.sin(w + .5)) + '" fill="none" stroke="' + (farbe || ROT) + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function blase(x, y, b, s) {
    return '<g><path d="M' + (x + 22) + ' ' + (y + 40) + 'l-14 24 34-22z" fill="' + WEISS + '" stroke="' + INK + '" stroke-width="2.5"/><rect x="' + x + '" y="' + y + '" width="' + b + '" height="44" rx="12" fill="' + WEISS + '" stroke="' + INK + '" stroke-width="2.5"/><path d="M' + (x + 18) + ' ' + (y + 41) + 'h22" stroke="' + WEISS + '" stroke-width="5"/>' + wort(x + b / 2, y + 30, s, 21) + '</g>';
  }
  function marke(s, x, y, farbe) { var b = s.length * 12.5 + 30; return '<rect x="' + (x - b / 2) + '" y="' + (y - 24) + '" width="' + b + '" height="36" rx="8" fill="' + (farbe || GOLD) + '"/>' + wort(x, y + 2, s, 20, WEISS); }
  function zoom(x, y, f, innen) { return '<g transform="translate(320 180) scale(' + z(f * 100) / 100 + ') translate(' + z(-x) + ' ' + z(-y) + ')">' + innen + '</g>'; }
  function boden() { return '<rect width="640" height="360" fill="' + SOFT + '"/><rect x="-400" y="296" width="1440" height="500" fill="' + BODEN + '"/><path d="M-400 296H1040" stroke="' + LINE + '" stroke-width="3"/>'; }

  // ── Kopf im Profil. w = Drehung in Grad, 0 = Gesicht schaut nach oben (liegt am Rücken) ──
  function kopfOben(x, y, w, zu) {
    return '<g transform="translate(' + z(x) + ' ' + z(y) + ') rotate(' + z(w) + ')">' +
      '<path d="M-26 6C-30 30 18 32 24 12C27 0 27 -10 25 -17L16 -25L10 -23L7 -35L-1 -25C-14 -29 -24 -14 -26 6Z" fill="' + HAUT + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M-26 6C-30 30 8 32 12 22C0 20 -14 8 -12 -22C-21 -17 -25 -8 -26 6Z" fill="' + HAAR_G + '" stroke="' + INK + '" stroke-width="2"/><path d="M-1 -2q-5 5 1 10" fill="none" stroke="' + INK + '" stroke-width="2"/>' +
      (zu === false ? '<circle cx="-5" cy="-17" r="2.6" fill="' + INK + '"/>' : '<path d="M-7 -20v8" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/>') +
      '<path d="M17 -24l-3 9" stroke="' + LIPPE + '" stroke-width="3" stroke-linecap="round"/></g>';
  }
  // ── Liegende Person, Seitenansicht, Kopf links ──
  function liegend(o) {
    o = o || {};
    var tief = o.tief || 0, atem = o.atem || 0;
    return glied([[345, 278], [425, 270], [505, 282]], 24, HOSE) + '<path d="M505 268q20 -14 22 2l-4 22h-20z" fill="' + INK + '"/>' +
      '<path d="M176 292C172 264 186 256 206 254Q' + z(246) + ' ' + z(250 + tief * 2.2 - atem * 2.6) + ' 290 257L356 262Q366 278 354 293Z" fill="' + GAST + '" stroke="' + INK + '" stroke-width="2.5"/>' +
      kopfOben(146, 272, o.kopf || 0) +
      (o.arm === false ? '' : arm([[204, 276], [256, 288], [308, 289]], 14, HAUT, GAST));
  }
  // ── Helfer:in kniet dahinter, Blick zu uns. a = Kopf, s = Schultermitte, h = Hände ──
  function helfer(o) {
    var sx = o.sx, sy = o.sy, h1 = o.h1, h2 = o.h2;
    return '<path d="M' + z(sx - 44) + ' 296Q' + z(sx - 48) + ' 262 ' + z(sx - 30) + ' 236L' + z(sx + 30) + ' 236Q' + z(sx + 48) + ' 262 ' + z(sx + 44) + ' 296Z" fill="' + JEANS + '" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<path d="M' + z(sx - 36) + ' ' + z(sy) + 'Q' + z(sx) + ' ' + z(sy - 16) + ' ' + z(sx + 36) + ' ' + z(sy) + 'L' + z(sx + 30) + ' 248H' + z(sx - 30) + 'Z" fill="' + SHIRT + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' + logo(sx, sy + 10, 'Wörni', .7) + glied([[o.sx + (o.kx - o.sx) * .4, sy - 7], [mix(sx, o.kx, .6), mix(sy, o.ky, .5)]], 15, HAUT_W) +
      helferKopf(o.kx, o.ky, o.kw || 0);
  }
  function helferKopf(x, y, w) { // Wörni von vorne, ernst und konzentriert
    return '<g transform="translate(' + z(x) + ' ' + z(y) + ') rotate(' + z(w) + ')"><ellipse cx="-24" cy="2" rx="5" ry="7" fill="' + HAUT_W + '" stroke="' + INK + '" stroke-width="2"/><ellipse cx="24" cy="2" rx="5" ry="7" fill="' + HAUT_W + '" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M-23 -6C-23 -28 23 -28 23 -6C24 12 15 29 0 29C-15 29 -24 12 -23 -6Z" fill="' + HAUT_W + '" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<path d="M-24 -2C-30 -26 -18 -38 -2 -35C14 -42 32 -26 24 -2C22 -10 20 -14 16 -18C6 -14 -6 -14 -14 -19C-19 -14 -22 -10 -24 -2Z" fill="' + HAAR_W + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M-14 -5l9 1M5 -4l9 -1" stroke="' + HAAR_W + '" stroke-width="3.4" stroke-linecap="round"/><circle cx="-9" cy="3" r="2.5" fill="' + INK + '"/><circle cx="9" cy="3" r="2.5" fill="' + INK + '"/><path d="M0 4l-3 8h5" fill="none" stroke="' + INK + '" stroke-width="1.8" stroke-linecap="round"/><path d="M-6 19h12" stroke="' + LIPPE + '" stroke-width="2.8" stroke-linecap="round"/></g>';
  }
  function arme(sx, sy, h1, h2, knick) {
    var k = knick || 0;
    return arm([[sx - 34, sy + 8], [(sx - 34 + h1[0]) / 2 - k, (sy + 8 + h1[1]) / 2 + k * .3], h1], 14, HAUT_W, SHIRT) + arm([[sx + 34, sy + 8], [(sx + 34 + h2[0]) / 2 + k, (sy + 8 + h2[1]) / 2 + k * .3], h2], 14, HAUT_W, SHIRT) +
      kreis(h1[0], h1[1], 10, HAUT_W) + kreis(h2[0], h2[1], 10, HAUT_W);
  }
  function telefon(x, y, t) {
    var a = .35 + .65 * welle(t, 1);
    return '<g transform="translate(' + x + ' ' + y + ')"><rect x="-38" y="-62" width="76" height="124" rx="12" fill="' + INK + '"/><rect x="-31" y="-50" width="62" height="96" rx="4" fill="' + WEISS + '"/>' + wort(0, 2, '144', 27, ROT) + wort(0, 28, 'Lautsprecher', 8.5, MUTED) +
      '<path d="M50 -18q12 18 0 36M62 -28q20 28 0 56" fill="none" stroke="' + ROT + '" stroke-width="5" stroke-linecap="round" opacity="' + z(a) + '"/></g>';
  }
  function uhr(x, y, teil, s) {
    var w = klemm(teil) * 2 * Math.PI, r = 30, gross = teil > .5 ? 1 : 0;
    return '<circle cx="' + x + '" cy="' + y + '" r="36" fill="' + WEISS + '" stroke="' + INK + '" stroke-width="2.5"/>' + (teil < .999 ? '<path d="M' + x + ' ' + y + 'V' + (y - r) + 'A' + r + ' ' + r + ' 0 ' + gross + ' 1 ' + z(x + r * Math.sin(w)) + ' ' + z(y - r * Math.cos(w)) + 'Z" fill="' + SOFT + '"/>' : '<circle cx="' + x + '" cy="' + y + '" r="30" fill="' + SOFT + '"/>') + wort(x, y + 8, s, 22);
  }

  // ── Herzdruckmassage: Helfer drückt mit gestreckten Armen ──
  function cpr(d, extra) {
    var y = 11 * d;
    return helfer({ sx: 246, sy: 128 + y, kx: 246, ky: 88 + y }) + liegend({ tief: 5 * d, arm: false }) +
      arme(246, 128 + y, [241, 251 + y], [250, 245 + y]) + (extra || '');
  }
  function beatmen(t) { // 2 Beatmungen zu je 1 s, dazwischen aufschauen
    var a = t % 2.4, blas = phase(a, 0, .9) * (1 - phase(a, 1.2, 1.9)), nah = phase(a, -.4, .1) * (1 - phase(a, 1.1, 1.5));
    return { brust: blas, nah: nah };
  }
  function beatmungsbild(t) {
    var b = beatmen(t), kx = mix(112, 133, b.nah), ky = mix(178, 207, b.nah);
    return boden() + zoom(210, 228, 1.5,
      '<path d="M40 296Q44 232 84 226L120 250 128 296Z" fill="' + JEANS + '" stroke="' + INK + '" stroke-width="2.5"/><path d="M46 250Q52 178 88 176L116 196 104 252Z" fill="' + SHIRT + '" stroke="' + INK + '" stroke-width="2.5"/>' + logo(70, 212, 'Wörni', .8) + glied([[96, 188], [mix(96, kx, .6), mix(188, ky, .6)]], 14, HAUT_W) +
      liegend({ kopf: -24, atem: 9 * b.brust }) +
      profil(kx, ky, mix(20, 62, b.nah), 'woerni', .92) +
      arm([[92, 190], [84, 232], [124, 243]], 12, HAUT_W, SHIRT) + kreis(127, 243, 8, HAUT_W) +
      (b.brust > .1 ? '<g opacity="' + z(b.brust) + '">' + pfeil(246, 236, 246, 208, GOLD) + '</g>' : ''));
  }

  // ── Person von oben (Seitenlage, Defi). Kopf links. Posen = Gelenke ──
  var RUECKEN = { kopf: [150, 180], kw: 0, s: [205, 180], h: [340, 180], br: 44, an: [[208, 218], [265, 236], [322, 234]], af: [[208, 142], [265, 124], [322, 126]], bn: [[340, 196], [425, 200], [510, 202]], bf: [[340, 164], [425, 160], [510, 158]] };
  var ARM = Object.assign({}, RUECKEN, { an: [[208, 218], [210, 275], [150, 290]] });
  var KNIE = Object.assign({}, ARM, { af: [[208, 142], [285, 136], [352, 118]], bf: [[340, 164], [385, 106], [430, 168]] });
  var SEITE = { kopf: [148, 214], kw: 90, s: [203, 216], h: [338, 212], br: 27, an: [[210, 232], [212, 290], [152, 302]], af: [[210, 226], [262, 262], [300, 284]], bn: [[338, 212], [425, 206], [510, 200]], bf: [[338, 222], [392, 282], [456, 268]] };
  var SEITE2 = Object.assign({}, SEITE, { kopf: [138, 206], kw: 112 });
  function posenMix(a, b, x) {
    function m(u, v) { return typeof u === 'number' ? mix(u, v, x) : u.map(function (e, i) { return m(e, v[i]); }); }
    var o = {}; Object.keys(a).forEach(function (k) { o[k] = m(a[k], b[k]); }); return o;
  }
  function vonOben(q, nackt) {
    var b = q.br, dreh = q.kw;
    var gesicht = Math.cos(dreh * Math.PI / 180);
    return glied(q.bn, 25, HOSE) + (dreh > 45 ? '' : glied(q.bf, 25, HOSE)) + glied(q.an, 15, HAUT) + (nackt ? '' : glied([q.an[0], [mix(q.an[0][0], q.an[1][0], .5), mix(q.an[0][1], q.an[1][1], .5)]], 19, GAST)) +
      '<path d="M' + z(q.s[0] - 12) + ' ' + z(q.s[1] - b) + 'Q' + z(q.s[0] + 60) + ' ' + z(q.s[1] - b * .86) + ' ' + z(q.h[0] + 8) + ' ' + z(q.h[1] - b * .74) + 'L' + z(q.h[0] + 8) + ' ' + z(q.h[1] + b * .74) + 'Q' + z(q.s[0] + 60) + ' ' + z(q.s[1] + b * .86) + ' ' + z(q.s[0] - 12) + ' ' + z(q.s[1] + b) + 'Z" fill="' + (nackt ? HAUT : GAST) + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      (dreh > 45 ? glied(q.bf, 25, HOSE) : '') + (nackt ? glied(q.af, 15, HAUT) : arm(q.af, 15, HAUT, GAST)) +
      '<g transform="translate(' + z(q.kopf[0]) + ' ' + z(q.kopf[1]) + ')"><ellipse rx="33" ry="27" fill="' + HAUT + '" stroke="' + INK + '" stroke-width="2.5"/><path d="M-4 -27C-50 -26 -50 26 -4 27C-20 10 -20 -10 -4 -27Z" fill="' + HAAR_G + '"/>' +
      (gesicht > .4 ? '<path d="M4 -13v8M4 5v8" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/><path d="M21 -5v10" stroke="' + LIPPE + '" stroke-width="3" stroke-linecap="round"/><path d="M8 0h6" stroke="' + INK + '" stroke-width="2"/>'
        : '<g transform="rotate(' + z((dreh - 90) * .9) + ')"><path d="M2 26l6 9 5 -10" fill="' + HAUT + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M-2 13v8" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/><path d="M19 21l5 -6" stroke="' + LIPPE + '" stroke-width="3.5" stroke-linecap="round"/></g>') + '</g>';
  }
  function flach() { return '<rect width="640" height="360" fill="' + BODEN + '"/>'; }
  // Wörni kniet bei der Person, von oben gesehen; h1/h2 = wo seine Hände sind
  function woerniOben(x, y, h1, h2) {
    function a(s, h) { return arm([[x + s * 40, y + 8], [mix(x + s * 40, h[0], .5) + s * 8, mix(y, h[1], .5)], h], 15, HAUT_W, SHIRT) + kreis(h[0], h[1], 10, HAUT_W); }
    return '<ellipse cx="' + x + '" cy="' + (y + 14) + '" rx="56" ry="25" fill="' + SHIRT + '" stroke="' + INK + '" stroke-width="2.5"/>' + a(-1, h1) + a(1, h2) +
      '<ellipse cx="' + x + '" cy="' + (y - 6) + '" rx="23" ry="27" fill="' + HAUT_W + '" stroke="' + INK + '" stroke-width="2.5"/><path d="M' + (x - 24) + ' ' + (y - 10) + 'C' + (x - 28) + ' ' + (y + 32) + ' ' + (x + 28) + ' ' + (y + 32) + ' ' + (x + 24) + ' ' + (y - 10) + 'Q' + (x + 10) + ' ' + (y - 24) + ' ' + (x - 2) + ' ' + (y - 19) + 'Q' + (x - 16) + ' ' + (y - 24) + ' ' + (x - 24) + ' ' + (y - 10) + 'Z" fill="' + HAAR_W + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>';
  }
  function hand(x, y) { return '<g transform="translate(' + z(x) + ' ' + z(y) + ')"><path d="M0 74V16" stroke="' + INK + '" stroke-width="25" stroke-linecap="round"/><path d="M0 74V16" stroke="' + HAUT_W + '" stroke-width="20" stroke-linecap="round"/>' + kreis(0, 4, 13, HAUT_W) + '</g>'; }

  // ── Defi ──
  function pad(x, y, a) { return a <= 0 ? '' : '<g opacity="' + z(a) + '"><rect x="' + (x - 21) + '" y="' + (y - 15) + '" width="42" height="30" rx="7" fill="' + SOFT + '" stroke="' + ROT + '" stroke-width="3"/>' + wort(x, y + 7, '+', 18, ROT) + '</g>'; }
  function defiGeraet(t, blink) {
    return '<rect x="440" y="246" width="150" height="88" rx="12" fill="' + WEISS + '" stroke="' + INK + '" stroke-width="3"/>' + wort(486, 282, 'DEFI', 20, INK) + wort(486, 306, 'AED', 13, MUTED) + '<circle cx="556" cy="290" r="18" fill="' + (blink ? ROT : GOLD) + '" stroke="' + INK + '" stroke-width="2.5" opacity="' + z(.45 + .55 * welle(t, 1.2)) + '"/>';
  }
  var KABEL = '<path d="M440 290C360 330 268 300 238 206M440 276C400 262 330 250 288 156" fill="none" stroke="' + INK + '" stroke-width="3"/>';

  // ── Unterarm (Blutung) ──
  function unterarm() {
    return '<path d="M640 126H330Q270 122 236 132L150 126Q128 126 130 140Q132 150 152 150L120 152Q100 154 102 166Q104 176 122 175L112 180Q98 186 104 196Q110 204 126 200L132 204Q128 218 144 220L250 224Q300 222 340 234H640Z" fill="' + HAUT + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>';
  }
  function tropfen(t, a) { var o = ''; for (var i = 0; i < 3; i++) { var q = (t * .8 + i / 3) % 1; o += '<path d="M' + (400 + i * 14) + ' ' + z(236 + q * 90) + 'q-9 13 0 18q9 -5 0 -18z" fill="' + ROT + '" opacity="' + z((1 - q) * a) + '"/>'; } return o; }
  function wunde() { return '<path d="M378 176q20 -12 50 0q-22 14 -50 0z" fill="' + ROT + '" stroke="' + INK + '" stroke-width="2"/>'; }

  // ── Stehende Figur, Seitenansicht ──
  function steh(o) {
    var mx = mix(o.s[0], o.h[0], .6), my = mix(o.s[1], o.h[1], .6);
    return glied([o.h, o.k1, o.f1], 25, o.hose) + glied([o.h, o.k2, o.f2], 25, o.hose) + glied([o.s, [mix(o.s[0], o.kopf[0], .7), mix(o.s[1], o.kopf[1], .7)]], 14, o.wer === 'woerni' ? HAUT_W : HAUT) + glied([o.s, o.h], 46, o.farbe) +
      (o.wer === 'gast' || o.ohneLogo ? '' : logo(mx + 2, my, o.wer === 'mirjam' ? 'Mirjam' : 'Wörni', .8)) + profil(o.kopf[0], o.kopf[1], o.kw, o.wer, 1);
  }
  function person(vor, ruck) { // vor: 0 aufrecht … 1 vorgebeugt
    var h = [350, 200], s = [mix(352, 408, vor) - ruck * 5, mix(112, 134, vor) - ruck * 5];
    return { h: h, s: s, kopf: [mix(360, 452, vor) - ruck * 5, mix(64, 128, vor) - ruck * 5], kw: mix(0, 52, vor), k1: [356, 262], f1: [346, 326], k2: [368, 260], f2: [376, 326], farbe: GAST, hose: HOSE, wer: 'gast' };
  }
  function hilfsPerson(x, lehn) { return { h: [x, 200], s: [x + lehn, 112], kopf: [x + lehn + 12, 62], kw: 8, k1: [x - 10, 262], f1: [x - 28, 326], k2: [x + 18, 260], f2: [x + 20, 326], farbe: SHIRT, hose: JEANS, wer: 'woerni' }; }

  // ── Gesicht unter dem Wasserstrahl ──
  function auge(t, an) {
    var fluss = '';
    if (an) for (var i = 0; i < 7; i++) { var q = (t * 1.3 + i / 7) % 1; fluss += '<circle cx="' + z(q < .5 ? 300 : mix(300, 222, (q - .5) * 2)) + '" cy="' + z(q < .5 ? mix(74, 214, q * 2) : mix(214, 318, (q - .5) * 2)) + '" r="5" fill="#fff"/>'; }
    return '<rect width="640" height="360" fill="' + SOFT + '"/><path d="M90 300H550Q530 352 470 352H170Q110 352 90 300Z" fill="' + WEISS + '" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M470 20H320Q288 20 288 48V66H312V52Q312 44 322 44H470Z" fill="' + MUTED + '" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<g transform="translate(340 218) rotate(-62)"><ellipse rx="70" ry="88" fill="' + HAUT + '" stroke="' + INK + '" stroke-width="3"/><path d="M-70 -6C-84 -116 84 -116 70 -6C52 -52 -40 -58 -70 -6Z" fill="' + HAAR_G + '"/>' +
      '<ellipse cx="-27" cy="-6" rx="15" ry="' + (an ? 10 : 5) + '" fill="#fff" stroke="' + ROT + '" stroke-width="3.5"/><circle cx="-27" cy="-6" r="' + (an ? 5 : 3) + '" fill="' + INK + '"/><path d="M16 -6h24" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/><path d="M0 2l-5 24h11" fill="none" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/><path d="M-15 50h30" stroke="' + LIPPE + '" stroke-width="3" stroke-linecap="round"/></g>' +
      (an ? '<path d="M300 68V212C292 240 236 262 222 318" fill="none" stroke="#9CC3D9" stroke-width="17" stroke-linecap="round" opacity=".85"/>' + fluss : '');
  }

  window.GHD_ERSTE_HILFE = {
    takt: TAKT, druck: druck,
    taktbild: function (t, art) { return art === 'atem' ? beatmungsbild(t) : boden() + zoom(246, 200, 1.35, cpr(art === 'pause' ? 0 : druck(t))); },
    filme: [
    { id: 'check', titel: 'Notfallcheck', kurz: 'Reagiert sie? Atmet sie?', szenen: [
      { text: 'Jemand liegt am Boden. Schau zuerst: Ist es für dich sicher? Kein Strom, kein Gas, kein Feuer.', dauer: 7,
        bild: function (t) { return boden() + '<g transform="translate(150 0)">' + liegend() + '</g>' + steh(Object.assign(hilfsPerson(110, 0), { kw: Math.sin(t * 1.5) * 8 })) + arm([[112, 122], [154, 112], [134, 54]], 14, HAUT_W, SHIRT) + kreis(135, 52, 10, HAUT_W) + marke('Zuerst: Bin ich sicher?', 400, 60) + (welle(t, .5) > .5 ? '<path d="M400 110l38 66h-76z" fill="' + WEISS + '" stroke="' + ROT + '" stroke-width="5" stroke-linejoin="round"/>' + wort(400, 166, '!', 36, ROT) : ''); } },
      { text: 'Sprich die Person laut an und rüttle sie leicht an den Schultern. Hören Sie mich? Öffnen Sie die Augen!', dauer: 8,
        bild: function (t) { var r = Math.sin(t * 9) * (welle(t, .35) > .4 ? 3.5 : 0); return boden() + helfer({ sx: 205, sy: 176, kx: 192, ky: 138 }) + '<g transform="translate(' + z(r) + ' 0)">' + liegend({ kopf: r }) + '</g>' + arme(205, 176, [186 + r, 262], [228 + r, 258], 8) + blase(262, 70, 210, 'Hören Sie mich?'); } },
      { text: 'Keine Reaktion? Ruf laut um Hilfe und gib einer bestimmten Person eine Aufgabe: Du, ruf 144 an!', dauer: 8,
        bild: function (t) { return boden() + helfer({ sx: 205, sy: 170, kx: 205, ky: 130, kw: 6 }) + liegend() + arme(205, 170, [190, 250], [290, 172], 2) + blase(250, 46, 250, 'Du, ruf 144 an!') + '<g transform="translate(0 0)">' + steh(Object.assign(hilfsPerson(520, 0), { wer: 'mirjam', hose: HOSE, kw: 0 })) + arm([[524, 122], [560, 158], [560, 120]], 14, HAUT, SHIRT) + '<g transform="translate(566 92) scale(.5)">' + telefon(0, 0, t) + '</g>' + kreis(560, 122, 10, HAUT) + '</g>'; } },
      { text: 'Mach die Atemwege frei: eine Hand auf die Stirn, die andere ans Kinn. Kopf nach hinten neigen, Kinn anheben.', dauer: 8,
        bild: function (t) { var k = -24 * phase(t, 1.5, 4); return boden() + zoom(200, 228, 1.5, helfer({ sx: 172, sy: 168, kx: 168, ky: 134 }) + liegend({ kopf: k }) + arme(172, 168, [136 + k * .25, 244], [172 + k * .2, 250 + k * .35], 6) + (t > 1.5 ? pfeil(112, 222, 100, 246) + pfeil(192, 240, 186, 218) : '')); } },
      { text: 'Halte dein Ohr über den Mund und schau zur Brust. Höchstens zehn Sekunden: sehen, hören, fühlen. Atmet sie normal?', dauer: 11,
        bild: function (t) { return boden() + zoom(215, 225, 1.3, helfer({ sx: 178, sy: 196, kx: 158, ky: 208, kw: -80 }) + liegend({ kopf: -24 }) + '<path d="M196 222Q226 218 246 238" fill="none" stroke="' + GOLD + '" stroke-width="4" stroke-dasharray="7 8" stroke-linecap="round"/>') + uhr(560, 74, t / 10, Math.min(10, Math.floor(t))) ; } },
      { text: 'Atmet sie normal: stabile Seitenlage. Atmet sie nicht oder schnappt sie nur nach Luft: sofort drücken. Im Zweifel drücken!', dauer: 9,
        bild: function (t, p) { return '<rect width="640" height="360" fill="' + SOFT + '"/><path d="M320 40V330" stroke="' + LINE + '" stroke-width="3"/>' + marke('Atmet normal', 160, 62) + '<g transform="translate(18 118) scale(.48)">' + vonOben(SEITE2) + '</g>' + wort(160, 320, 'Seitenlage', 24) + marke('Atmet nicht normal', 480, 62, ROT) + '<g transform="translate(346 108) scale(.56)">' + cpr(druck(t)) + '</g>' + wort(480, 320, 'Sofort drücken', 24, ROT); } } ] },

    { id: 'herz', titel: 'Herzdruckmassage', kurz: 'Fest und schnell in der Mitte der Brust', szenen: [
      { text: 'Knie dich neben die Person. Sie liegt am Rücken auf hartem Boden. Mach den Brustkorb frei.', dauer: 7,
        bild: function () { return boden() + helfer({ sx: 246, sy: 150, kx: 246, ky: 110 }) + liegend() + arme(246, 150, [228, 250], [268, 250], 14) + marke('Harter Boden', 520, 340); } },
      { text: 'Leg den Ballen einer Hand auf die Mitte der Brust. Leg die zweite Hand darüber.', dauer: 7,
        bild: function (t) { var a = phase(t, .6, 1.8), b = phase(t, 2.8, 4); return '<rect width="640" height="360" fill="' + BODEN + '"/>' + zoom(262, 190, 1.55, vonOben(RUECKEN, true) + '<path d="M230 180H300" stroke="' + LINE + '" stroke-width="4" stroke-dasharray="6 6"/>' + (a < 1 ? '<circle cx="262" cy="180" r="15" fill="none" stroke="' + ROT + '" stroke-width="4"/>' : '') + '<g opacity="' + z(a) + '">' + hand(262, mix(230, 178, a)) + '</g><g opacity="' + z(b) + '">' + hand(266, mix(226, 170, b)) + '</g>'); } },
      { text: 'Arme durchstrecken, Schultern genau über die Hände. Drück gerade nach unten, fünf bis sechs Zentimeter tief.', dauer: 9, takt: true,
        bild: function (t) { var d = druck(t); return boden() + zoom(262, 192, 1.25, cpr(d, '<path d="M330 236H352M330 262H352M341 236V262" stroke="' + ROT + '" stroke-width="3.5"/>' + wort(360, 256, '5–6 cm', 19, ROT, 'start')) + pfeil(430, 80, 430, 150)); } },
      { text: 'Drück schnell: hundert bis hundertzwanzig Mal pro Minute. Lass die Brust nach jedem Druck ganz hochkommen.', dauer: 11, takt: true,
        bild: function (t) { return boden() + zoom(246, 196, 1.2, cpr(druck(t))) + marke('100–120 pro Minute', 500, 72, ROT) + wort(500, 140, Math.min(30, Math.floor(t * TAKT / 60) + 1), 54, GOLD); } },
      { text: 'Hör nicht auf, bis die Rettung übernimmt. Wechselt euch alle zwei Minuten ab, das Drücken ist anstrengend.', dauer: 8, takt: true,
        bild: function (t) { return boden() + cpr(druck(t)) + '<g transform="translate(1100 0) scale(-1 1)">' + steh(Object.assign(hilfsPerson(540, 0), { wer: 'mirjam', hose: HOSE, kw: 0, ohneLogo: 1 })) + arm([[542, 124], [548, 168], [552, 208]], 14, HAUT, SHIRT) + '</g>' + marke('Alle 2 Minuten wechseln', 320, 340); } } ] },

    { id: 'atem', titel: 'Mund-zu-Mund-Beatmung', kurz: '30-mal drücken, 2-mal beatmen', szenen: [
      { text: 'Nach dreißigmal Drücken kommen zwei Beatmungen. Kopf nach hinten neigen, Kinn anheben.', dauer: 7,
        bild: function (t) { var k = -24 * phase(t, 1, 3); return boden() + zoom(200, 218, 1.45, helfer({ sx: 172, sy: 168, kx: 168, ky: 134 }) + liegend({ kopf: k }) + arme(172, 168, [136 + k * .25, 244], [172 + k * .2, 250 + k * .35], 6)); } },
      { text: 'Halte die Nase mit Daumen und Zeigefinger zu. Schließ deinen Mund dicht um den Mund der Person.', dauer: 7,
        bild: function (t) { return boden() + zoom(146, 250, 3.1, liegend({ kopf: -24 }) + glied([[60, 226], [104, 226], [127, 240]], 11, HAUT_W) + '<path d="M126 238Q136 226 145 237M126 243Q136 252 144 243" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><path d="M126 238Q136 226 145 237M126 243Q136 252 144 243" fill="none" stroke="' + HAUT_W + '" stroke-width="2.8" stroke-linecap="round"/>') + marke('Nase zu', 110, 60); } },
      { text: 'Blas etwa eine Sekunde lang ruhig hinein, bis sich die Brust sichtbar hebt. Schau hin. Dann noch einmal.', dauer: 10,
        bild: function (t) { return beatmungsbild(t) + marke('Brust hebt sich', 500, 60); } },
      { text: 'Sofort weiterdrücken: dreißigmal drücken, zweimal beatmen, immer im Wechsel. Unterbrich dafür nur ganz kurz.', dauer: 9, takt: true,
        bild: function (t) { return boden() + zoom(246, 196, 1.2, cpr(druck(t))) + marke('30 × drücken', 490, 70, ROT) + marke('2 × beatmen', 490, 122); } },
      { text: 'Du kannst oder willst nicht beatmen? Dann drück ohne Pause weiter. Drücken ist das Wichtigste.', dauer: 7, takt: true,
        bild: function (t) { return boden() + zoom(246, 196, 1.2, cpr(druck(t))) + marke('Nur drücken hilft auch', 460, 342); } } ] },

    { id: 'defi', titel: 'Defibrillator', kurz: 'Einschalten, er sagt dir alles an', szenen: [
      { text: 'Schick jemanden um einen Defibrillator, während du weiterdrückst. Schalte ihn ein. Er spricht mit dir.', dauer: 8,
        bild: function (t) { return flach() + vonOben(RUECKEN) + defiGeraet(t) + pfeil(556, 205, 556, 258) + blase(300, 18, 310, 'Elektroden aufkleben …'); } },
      { text: 'Kleb die Elektroden auf die nackte, trockene Haut: eine rechts unter das Schlüsselbein, eine links seitlich unter die Achsel.', dauer: 9,
        bild: function (t) { var a = phase(t, 1.5, 2.5), b = phase(t, 4, 5); return flach() + (a > .9 && b > .9 ? KABEL : '') + vonOben(RUECKEN, true) + pad(222, 202, a) + pad(286, 150, b) + defiGeraet(t) + wort(60, 262, 'rechts', 17, MUTED) + wort(60, 112, 'links', 17, MUTED); } },
      { text: 'Der Defi prüft das Herz. Sagt er Schock: Alle weg, niemand berührt die Person! Dann Taste drücken.', dauer: 9,
        bild: function (t) { var s = t > 6 && t < 6.7; return flach() + KABEL + vonOben(RUECKEN, true) + pad(222, 202, 1) + pad(286, 150, 1) + defiGeraet(t, true) + marke('Nicht berühren!', 320, 52, ROT) + (s ? '<path d="M262 96l-26 52h22l-14 48 46-62h-24l20-38z" fill="' + ROT + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' : ''); } },
      { text: 'Danach sofort weiterdrücken. Die Elektroden bleiben kleben, der Defi meldet sich wieder.', dauer: 7, takt: true,
        bild: function (t) { return boden() + zoom(246, 196, 1.2, cpr(druck(t))) + marke('Sofort weiterdrücken', 460, 342, ROT); } } ] },

    { id: 'seite', titel: 'Stabile Seitenlage', kurz: 'Bewusstlos, aber atmet normal', szenen: [
      { text: 'Die Person reagiert nicht, atmet aber normal. Streck den Arm, der dir näher ist, im rechten Winkel aus.', dauer: 8,
        bild: function (t) { var x = phase(t, 1.5, 4); var q = posenMix(RUECKEN, ARM, x); return flach() + vonOben(q) + woerniOben(290, 326, q.an[2], [mix(300, 214, x), mix(240, 262, x)]) + marke('1 · Arm ausstrecken', 480, 44); } },
      { text: 'Heb das Knie auf der anderen Seite an. Nimm die Hand auf der anderen Seite und führ sie zum Knie.', dauer: 8,
        bild: function (t) { var x = phase(t, 1.2, 4); var q = posenMix(ARM, KNIE, x); return flach() + vonOben(q) + woerniOben(350, 326, q.af[2], q.bf[1]) + marke('2 · Hand zum Knie', 480, 44); } },
      { text: 'Halte Hand und Knie fest und dreh die Person zu dir herüber.', dauer: 7,
        bild: function (t) { var x = phase(t, 1, 3.5); var q = posenMix(KNIE, SEITE, x); return flach() + vonOben(q) + woerniOben(350, 338, [q.af[2][0], q.af[2][1] - 6], q.bf[1]) + (x < 1 ? pfeil(300, 60, 300, 110) : '') + marke('3 · Zu dir drehen', 480, 44); } },
      { text: 'Neig den Kopf nach hinten. Der Mund ist der tiefste Punkt, damit Erbrochenes abfließen kann.', dauer: 8,
        bild: function (t) { return flach() + zoom(230, 232, 1.3, vonOben(posenMix(SEITE, SEITE2, phase(t, 1, 3))) + woerniOben(64, 300, [mix(118, 104, phase(t, 1, 3)), 196], [158, 240])) + marke('4 · Kopf nach hinten', 470, 44); } },
      { text: 'Ruf 144, deck die Person zu und kontrolliere jede Minute die Atmung. Hört sie auf: sofort drücken.', dauer: 8,
        bild: function (t) { return flach() + '<g transform="translate(-40 0)">' + vonOben(SEITE2) + '<path d="M196 180Q330 166 486 180L490 300Q340 322 236 300Q216 240 196 180Z" fill="' + SOFT + '" stroke="' + GOLD + '" stroke-width="3" opacity=".94"/></g>' + telefon(560, 110, t) + marke('Atmung kontrollieren', 250, 50); } } ] },

    { id: 'blut', titel: 'Starke Blutung', kurz: 'Drücken, hochhalten, verbinden', szenen: [
      { text: 'Starke Blutung, zum Beispiel nach einem Schnitt mit der Schere. Zieh Einmalhandschuhe an.', dauer: 7,
        bild: function (t) { return '<rect width="640" height="360" fill="' + SOFT + '"/>' + unterarm() + wunde() + tropfen(t, 1) + marke('Handschuhe an', 320, 60); } },
      { text: 'Drück sofort eine sterile Wundauflage fest auf die Wunde und halte den Arm hoch.', dauer: 8,
        bild: function (t) { var a = phase(t, .8, 2), h = phase(t, 3, 5); return '<rect width="640" height="360" fill="' + SOFT + '"/><g transform="translate(0 ' + z(70 * h) + ') rotate(' + z(13 * h) + ' 640 220)">' + unterarm() + wunde() + (a > .05 ? '<rect x="362" y="' + z(mix(90, 152, a)) + '" width="82" height="48" rx="6" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>' + glied([[500, -40], [430, mix(20, 90, a)], [404, mix(92, 156, a)]], 34, '#BFD8E6') + kreis(402, mix(96, 166, a), 24, '#BFD8E6') : '') + '</g>' + marke('Fest drücken, hochhalten', 210, 330); } },
      { text: 'Blutet es weiter, mach einen Druckverband: Leg eine Mullbinde als Polster darauf und wickle fest darüber.', dauer: 10,
        bild: function (t) { var n = Math.floor(klemm((t - 2) / 5) * 7), o = ''; for (var i = 0; i < n; i++) o += '<path d="M' + (352 + i * 14) + ' 128L' + (364 + i * 14) + ' 236" stroke="' + INK + '" stroke-width="20"/><path d="M' + (352 + i * 14) + ' 128L' + (364 + i * 14) + ' 236" stroke="#fff" stroke-width="16"/>'; return '<rect width="640" height="360" fill="' + SOFT + '"/>' + unterarm() + '<rect x="362" y="152" width="82" height="48" rx="6" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/><rect x="380" y="144" width="46" height="62" rx="16" fill="' + SOFT + '" stroke="' + INK + '" stroke-width="2.5"/>' + o + marke('Druckverband', 210, 320); } },
      { text: 'Blutet es durch, leg einen zweiten Verband darüber. Ruf 144, leg die Person hin und halt sie warm.', dauer: 8,
        bild: function (t) { return boden() + zoom(320, 180, 1, liegend({ kopf: 0 }) + '<path d="M196 250Q330 240 480 258L486 294H190Z" fill="' + SOFT + '" stroke="' + GOLD + '" stroke-width="3" opacity=".94"/>' + arm([[204, 268], [228, 214], [252, 168]], 14, HAUT, GAST) + '<path d="M232 212L246 184" stroke="' + INK + '" stroke-width="25"/><path d="M232 212L246 184" stroke="#fff" stroke-width="20"/>') + telefon(560, 130, t); } } ] },

    { id: 'luft', titel: 'Verschluckt', kurz: 'Wenn jemand keine Luft bekommt', szenen: [
      { text: 'Die Person kann husten? Lass sie kräftig weiterhusten und bleib dabei.', dauer: 7,
        bild: function (t) { var h = welle(t, 1.2); return boden() + steh(person(.25 + .12 * h, 0)) + arm([[366, 130], [400, 160], [404, 108]], 14, HAUT, GAST) + blase(440, 30, 130, 'Hust!'); } },
      { text: 'Sie kann nicht mehr husten oder reden? Oberkörper nach vorne beugen. Fünf kräftige Schläge zwischen die Schulterblätter.', dauer: 10,
        bild: function (t) { var v = phase(t, .5, 2), s = t > 2.5 ? welle(t - 2.5, .9) : 0, q = person(v, 0); return boden() + steh(hilfsPerson(262, 8)) + steh(q) + arm([[280, 130], [372, 172]], 14, HAUT_W, SHIRT) + kreis(374, 174, 10, HAUT_W) + arm([[272, 124], [mix(318, 300, s), mix(112, 50, s)], [mix(378, 352, s), mix(118, 40, s)]], 14, HAUT_W, SHIRT) + kreis(mix(380, 354, s), mix(119, 38, s), 12, HAUT_W) + marke('5 × schlagen', 530, 60, ROT); } },
      { text: 'Hilft das nicht, stell dich dahinter. Faust zwischen Nabel und Brustbein, zweite Hand darüber. Fünfmal ruckartig nach hinten oben ziehen.', dauer: 11,
        bild: function (t) { var r = Math.pow(welle(t, .9), 2); return boden() + steh(hilfsPerson(292, 4)) + steh(person(.3, r)) + arm([[300, 128], [352 - r * 5, 182 - r * 6], [392 - r * 14, 168 - r * 14]], 14, HAUT_W, SHIRT) + kreis(394 - r * 14, 168 - r * 14, 13, HAUT_W) + pfeil(470, 214, 440, 172) + marke('5 × ziehen', 530, 60, ROT); } },
      { text: 'Wechsle ab, fünf und fünf, bis es draußen ist. Jemand ruft 144. Wird die Person bewusstlos: sofort Herzdruckmassage. Bei Schwangeren nie in den Bauch drücken.', dauer: 11,
        bild: function (t) { return boden() + '<g transform="translate(-110 0)">' + steh(hilfsPerson(262, 8)) + steh(person(1, 0)) + arm([[272, 124], [320, 112], [378, 118]], 14, HAUT_W, SHIRT) + kreis(380, 119, 12, HAUT_W) + '</g>' + telefon(560, 190, t) + marke('5 und 5 im Wechsel', 440, 60); } } ] },

    { id: 'auge', titel: 'Chemie im Auge', kurz: 'Farbe oder Blondierung ausspülen', szenen: [
      { text: 'Farbe, Blondierung oder Dauerwelle im Auge? Sofort zum Waschbecken. Nicht reiben!', dauer: 7,
        bild: function (t) { return auge(t, false) + marke('Nicht reiben!', 130, 60, ROT); } },
      { text: 'Dreh den Kopf so, dass das verletzte Auge unten ist. Das Wasser rinnt von der Nase weg nach außen und nie ins gesunde Auge.', dauer: 9,
        bild: function (t) { return auge(t, t > 1.5) + marke('Verletztes Auge unten', 160, 60); } },
      { text: 'Halte die Lider offen und spüle mindestens fünfzehn Minuten mit lauwarmem, sanftem Wasser.', dauer: 9,
        bild: function (t, p) { return auge(t, true) + uhr(560, 200, p, Math.round(p * 15)) + wort(560, 262, 'Minuten', 17, MUTED); } },
      { text: 'Währenddessen ruft jemand 144 oder die Vergiftungszentrale an: 01 406 43 43. Danach Auge abdecken und zur Augenärztin oder zum Augenarzt. Packung mitnehmen.', dauer: 11,
        bild: function (t) { return auge(t, true) + telefon(560, 210, t) + marke('01 406 43 43', 130, 60); } } ] }
  ] };
})();
