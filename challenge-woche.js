// „Challenge der Woche“: Farbtöne sortieren – Lehrling und Meisterin spielen zusammen.
//
// Jede Kalenderwoche gibt es dieselben 3 Runden Haarfarben (für alle gleich, aus der
// Woche berechnet). Aufgabe: von dunkel nach hell sortieren. Es zählt das Auge, nicht
// das Fachwissen – so hat der Lehrling dieselbe Chance wie die Meisterin.
// Gewertet wird der erste Versuch der Woche; weitere Runden sind Übung.
// Kein Gegeneinander: Die Punkte von Lehrling und Meisterin zählen gemeinsam für ein
// Wochenziel (ZIEL_ANTEIL der möglichen Punkte beider).
//
// Ergebnisse:
//   Lehrling  → verlauf mit modus 'challenge' und gesamt = GESAMT (frühere Fragen-
//               Challenges hatten gesamt 8 und werden hier nicht mitgezählt),
//               zusätzlich auf dem Gerät in localStorage 'ghd-farbchallenge'
//   Meisterin → lerntool_daten, typ 'farbchallenge', schluessel '<Woche>', wert {"p": Punkte}
//               (schreiben nur Meisterin über RLS ist_meisterin(), lesen alle Angemeldeten)
(function () {
  var KEY = 'ghd-farbchallenge';
  // Runden: Anzahl Farben, Helligkeitsabstand (CIE L*), gemischte Farbrichtungen?
  var RUNDEN = [
    { n: 6, schritt: 9, gemischt: false },
    { n: 8, schritt: 4.5, gemischt: false },
    { n: 8, schritt: 5.5, gemischt: true }
  ];
  var GESAMT = RUNDEN.reduce(function (s, r) { return s + r.n; }, 0);   // 22
  var ZIEL_ANTEIL = 0.75;

  // Farbrichtungen von Haarfarben (a*, b* in CIELAB, bei mittlerer Helligkeit)
  var REFLEXE = [
    { n: 'Natur', a: 3, b: 14 },
    { n: 'Gold', a: 5, b: 26 },
    { n: 'Kupfer', a: 18, b: 30 },
    { n: 'Asch', a: -1, b: 3 },
    { n: 'Rot', a: 28, b: 14 },
    { n: 'Beige', a: 4, b: 9 },
    { n: 'Violett', a: 12, b: -3 }
  ];

  // ISO-Kalenderwoche, z. B. '2026-W51'
  function woche(d) {
    d = d ? new Date(d) : new Date();
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var tag = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - tag);
    var jan1 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    var w = Math.ceil(((t - jan1) / 86400000 + 1) / 7);
    return t.getUTCFullYear() + '-W' + String(w).padStart(2, '0');
  }
  function kw(w) { return 'KW ' + parseInt(String(w).split('-W')[1], 10); }

  // Zufall mit festem Startwert: gleiche Woche → gleiche Farben auf jedem Gerät
  function zufall(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h = (h + 0x6D2B79F5) | 0;
      var t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function mischen(a, z) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(z() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }

  // CIELAB (D65) → sRGB-Hex und zurück zur Helligkeit L*
  function labHex(L, a, b) {
    var fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
    function inv(t) { return t > 6 / 29 ? t * t * t : 3 * (6 / 29) * (6 / 29) * (t - 4 / 29); }
    var X = 0.95047 * inv(fx), Y = inv(fy), Z = 1.08883 * inv(fz);
    var r = 3.2406 * X - 1.5372 * Y - 0.4986 * Z;
    var g = -0.9689 * X + 1.8758 * Y + 0.0415 * Z;
    var bl = 0.0557 * X - 0.2040 * Y + 1.0570 * Z;
    function gam(c) { c = Math.max(0, Math.min(1, c)); return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)); }
    return '#' + [r, g, bl].map(function (c) { return gam(c).toString(16).padStart(2, '0'); }).join('');
  }
  function hexL(hex) {
    function lin(i) { var c = parseInt(hex.substr(i, 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    var Y = 0.2126 * lin(1) + 0.7152 * lin(3) + 0.0722 * lin(5);
    return Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y;
  }

  // Die 3 Runden einer Woche: {n, gemischt, kacheln: [{farbe, l, rang}]} – kacheln gemischt,
  // rang = richtige Stelle (0 = dunkelste)
  function runden(w) {
    var z = zufall('farben|' + (w || woche()));
    return RUNDEN.map(function (r) {
      var spanne = r.schritt * (r.n - 1);
      var start = 20 + z() * Math.max(0, 80 - 20 - spanne);
      var grund = REFLEXE[Math.floor(z() * REFLEXE.length)];
      var k = [];
      for (var i = 0; i < r.n; i++) {
        var L = start + i * r.schritt + (z() - 0.5) * r.schritt * 0.3;
        var x = r.gemischt ? REFLEXE[Math.floor(z() * REFLEXE.length)] : grund;
        var satt = 0.45 + 0.55 * Math.min(1, L / 55);   // dunkle Töne weniger farbig
        var farbe = labHex(L, x.a * satt, x.b * satt);
        k.push({ farbe: farbe, l: hexL(farbe) });
      }
      k.slice().sort(function (a, b) { return a.l - b.l; }).forEach(function (x, i) { x.rang = i; });
      return { n: r.n, gemischt: r.gemischt, kacheln: mischen(k, z) };
    });
  }
  // reihe: Indizes der Kacheln in der vom Spieler getippten Reihenfolge → Anzahl richtiger Stellen
  function bewerten(runde, reihe) {
    var p = 0;
    (reihe || []).forEach(function (idx, stelle) { if (runde.kacheln[idx] && runde.kacheln[idx].rang === stelle) p++; });
    return p;
  }

  function ziel(spieler) { return Math.ceil(GESAMT * (spieler || 2) * ZIEL_ANTEIL); }

  // Ergebnisse des Lehrlings auf diesem Gerät: {lehrlingId: {woche: punkte}}
  function alle() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function lokal(lid) { var a = alle()[String(lid)]; return a && typeof a === 'object' ? a : {}; }
  function lokalMerken(lid, w, p) {
    if (!lid) return;
    var a = alle(), m = lokal(lid);
    if (m[w] != null) return;   // gewertet wird der erste Versuch
    m[w] = p;
    var keys = Object.keys(m).sort();
    while (keys.length > 26) delete m[keys.shift()];
    a[String(lid)] = m;
    try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {}
  }
  // Server-Verlauf → {woche: punkte}, erster Versuch pro Woche (nur Farb-Challenges)
  function ausVerlauf(zeilen) {
    var m = {};
    (zeilen || []).filter(function (v) { return v.modus === 'challenge' && v.gesamt === GESAMT && v.erstellt_am; })
      .sort(function (a, b) { return a.erstellt_am < b.erstellt_am ? -1 : 1; })
      .forEach(function (v) { var w = woche(v.erstellt_am); if (m[w] == null) m[w] = v.richtig; });
    return m;
  }
  // lerntool_daten (typ 'farbchallenge') → {woche: punkte}
  function ausDaten(zeilen) {
    var m = {};
    (zeilen || []).forEach(function (z) { try { var v = JSON.parse(z.wert); if (v && typeof v.p === 'number') m[z.schluessel] = v.p; } catch (e) {} });
    return m;
  }
  // Wochen in Folge mit geschafftem Ziel (bis diese oder letzte Woche)
  function serie(lehrling, meisterin) {
    var n = 0, d = new Date(), w = woche(d);
    function geschafft(x) { return (lehrling[x] || 0) + (meisterin[x] || 0) >= ziel(2); }
    if (!geschafft(w)) { d.setDate(d.getDate() - 7); w = woche(d); }
    while (geschafft(w) && n < 60) { n++; d.setDate(d.getDate() - 7); w = woche(d); }
    return n;
  }

  window.GHD_CHALLENGE = {
    GESAMT: GESAMT, RUNDEN: RUNDEN.length, woche: woche, kw: kw, runden: runden, bewerten: bewerten, ziel: ziel,
    lokal: lokal, lokalMerken: lokalMerken, ausVerlauf: ausVerlauf, ausDaten: ausDaten, serie: serie
  };
})();
