// „Challenge der Woche“: gemeinsame Helfer für Lernquiz (Modus, Meisterin-Seite) und Lern-Tool (Karte „Heute“).
//
// Jede Kalenderwoche gibt es pro Lehrjahr dieselben 8 Multiple-Choice-Fragen – für den
// Lehrling und für die Meisterin, die mitspielen kann („Schlag die Chefin“).
// Gewertet wird der erste Versuch der Woche; weitere Runden sind Übung.
//
// Ergebnisse:
//   Lehrling  → verlauf mit modus 'challenge' (braucht supabase/20261217_verlauf_modus_challenge.sql),
//               zusätzlich auf dem Gerät in localStorage 'ghd-challenge'
//   Meisterin → lerntool_daten, typ 'challenge', schluessel '<Woche>-<Lehrjahr>', wert {r, g}
//               (schreiben nur Meisterin über RLS ist_meisterin(), lesen alle Angemeldeten)
(function () {
  var KEY = 'ghd-challenge';
  var ANZAHL = 8;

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

  // Zufall mit festem Startwert: gleiche Woche + Lehrjahr → gleiche Fragen auf jedem Gerät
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
  function fragen(liste, lj, w) {
    var pool = (liste || []).filter(function (q) { return q && q.id && q.t === 'mc'; })
      .sort(function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; });
    var z = zufall(w + '|' + lj);
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(z() * (i + 1)); var x = pool[i]; pool[i] = pool[j]; pool[j] = x; }
    return pool.slice(0, ANZAHL);
  }

  // Ergebnisse auf diesem Gerät: {lehrlingId: {woche: [richtig, gesamt]}}
  function alle() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function lokal(lid) { var a = alle()[String(lid)]; return a && typeof a === 'object' ? a : {}; }
  function lokalMerken(lid, w, r, g) {
    if (!lid) return;
    var a = alle(), m = lokal(lid);
    if (m[w]) return;   // gewertet wird der erste Versuch
    m[w] = [r, g];
    var keys = Object.keys(m).sort();
    while (keys.length > 26) delete m[keys.shift()];
    a[String(lid)] = m;
    try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {}
  }
  // Server-Verlauf (modus 'challenge') → erster Versuch pro Woche
  function ausVerlauf(zeilen) {
    var m = {};
    (zeilen || []).filter(function (v) { return v.modus === 'challenge' && v.erstellt_am; })
      .sort(function (a, b) { return a.erstellt_am < b.erstellt_am ? -1 : 1; })
      .forEach(function (v) { var w = woche(v.erstellt_am); if (!m[w]) m[w] = [v.richtig, v.gesamt]; });
    return m;
  }

  window.GHD_CHALLENGE = { ANZAHL: ANZAHL, woche: woche, kw: kw, fragen: fragen, lokal: lokal, lokalMerken: lokalMerken, ausVerlauf: ausVerlauf };
})();
