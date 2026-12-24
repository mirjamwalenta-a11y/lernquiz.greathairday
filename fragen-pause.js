// Pause für Fragen, die schon gewusst werden (Lernquiz und Themen-Quiz im Lern-Tool):
//   - richtig beantwortet („Sicher“)  → kommt erst am nächsten Tag wieder
//   - 2× richtig ohne Fehler dazwischen → 14 Tage Pause, danach zur Kontrolle wieder
//   - falsch oder geraten               → Zählung beginnt neu, die Frage bleibt dran
// Der Stand liegt nur auf diesem Gerät (localStorage), pro Lehrlings-ID; gespeichert
// werden ein Kürzel der Frage, die Anzahl und das Datum, sonst nichts.
// Das Kürzel kommt aus dem Fragetext: Dieselbe Frage zählt in beiden Apps gemeinsam,
// eine geänderte Frage gilt als neu.
(function () {
  var KEY = 'ghd-fragen-pause', NOETIG = 2, PAUSE_TAGE = 14;

  function tag(plus) {
    var d = new Date(); d.setDate(d.getDate() + (plus || 0));
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function alle() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function kuerzel(q) {
    var t = String(q.f || ''), h = 5381;
    for (var i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
    return h.toString(36) + '-' + t.length;
  }
  // Stand einer Person: { kürzel: [Anzahl richtig, Pause bis (ISO, erster Tag wieder dran)] }
  function stand(lid) { return alle()[String(lid || 'gast')] || {}; }

  function merken(lid, q, gewusst) {
    var a = alle(), l = String(lid || 'gast'), s = a[l] = a[l] || {}, k = kuerzel(q);
    if (gewusst) {
      var n = Math.min(NOETIG, (s[k] ? s[k][0] : 0) + 1);
      s[k] = [n, tag(n >= NOETIG ? PAUSE_TAGE : 1)];
    } else delete s[k];
    try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {}
  }
  // Fragen, die gerade keine Pause haben
  function offen(lid, fragen) {
    var s = stand(lid), h = tag(0);
    return fragen.filter(function (q) { var x = s[kuerzel(q)]; return !(x && x[1] > h); });
  }

  window.GHD_PAUSE = { merken: merken, offen: offen };
})();
