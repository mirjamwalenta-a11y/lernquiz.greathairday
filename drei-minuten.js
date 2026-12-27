// „3 Minuten am Tag“: gemeinsame Helfer für Lernquiz (Modus) und Lern-Tool (Karte „Heute“).
//
// Erledigte Tage kommen aus zwei Quellen:
//   - Server: verlauf.modus = 'drei' (braucht supabase/20261217_verlauf_modus_drei.sql;
//     ohne die Migration speichert das Lernquiz den Verlauf ohne Modus)
//   - dieses Gerät: localStorage 'ghd-3min-tage' (pro Lehrling-ID, nur Datumsangaben)
// Die Kalender-Erinnerung ist eine .ics-Datei, die nur auf dem Gerät entsteht
// (kein Server, keine Push-Anmeldung).
(function () {
  var KEY = 'ghd-3min-tage';
  var LINK = 'https://mirjamwalenta-a11y.github.io/lernquiz.greathairday/lernquiz.html#dreiminuten';

  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function alle() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }

  // Tage (ISO) mit erledigten 3 Minuten auf diesem Gerät
  function tageLokal(lid) { var a = alle()[String(lid)]; return Array.isArray(a) ? a : []; }
  function merken(lid) {
    if (!lid) return;
    var a = alle(), t = tageLokal(lid), h = iso(new Date());
    if (t.indexOf(h) < 0) t.push(h);
    a[String(lid)] = t.sort().slice(-60);
    try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {}
  }
  // Freie Zeiten (Tabelle lern_pausen, supabase/20261222_lern_pausen.sql): Liste von {von, bis}, ISO-Daten.
  // Das Gerät merkt sich die der zuletzt angemeldeten Person (nur Daten, kein Name, kein Grund),
  // damit auch die Farb-Challenge ohne Datenbank-Abfrage damit rechnen kann.
  var FREI_KEY = 'ghd-frei-zeiten';
  function freiLokal() { try { var a = JSON.parse(localStorage.getItem(FREI_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function freiMerken(pausen) {
    try { localStorage.setItem(FREI_KEY, JSON.stringify((pausen || []).map(function (p) { return { von: p.von, bis: p.bis }; }))); } catch (e) {}
  }
  function istFrei(pausen, tag) { return (pausen || []).some(function (p) { return p.von <= tag && tag <= p.bis; }); }
  // Woche ab Montag (ISO): Schon ein eingetragener freier Tag macht das Wochenziel neutral
  function wocheFrei(pausen, montag) {
    var so = new Date(montag + 'T12:00:00'); so.setDate(so.getDate() + 6); so = iso(so);
    return (pausen || []).some(function (p) { return p.von <= so && p.bis >= montag; });
  }

  // Praxis-Wochenziel: so viele Einträge im Praxis-Tagebuch pro Woche. Es zählt der Eintrag,
  // nicht erst die Bestätigung – sonst hinge das Ziel an der Zeit der Meisterin.
  var PRAXIS_ZIEL = 1;

  // Lerntage in Serie (gemeinsame Regel für „Heute“, „3 Minuten am Tag“ und Farb-Challenge).
  // tage: Liste von ISO-Daten. Pro Woche (Mo–So) sind FREI_PRO_WOCHE Tage ohne Lernen frei,
  // egal welche (Entscheidung der Inhaberin: So + Mo geschlossen, 1 Tag Berufsschule).
  // Freie Tage zählen nicht mit; erst der nächste verpasste Tag derselben Woche beendet
  // die Serie. Heute gilt nicht als verpasst, solange der Tag noch läuft.
  // Eingetragene freie Zeiten (Urlaub usw.) gelten nie als verpasst.
  var FREI_PRO_WOCHE = 3;
  function serie(tage, pausen) {
    pausen = pausen || freiLokal();
    var s = {}; (tage || []).forEach(function (t) { s[t] = true; });
    var d = new Date(), n = 0, verpasst = 0;
    d.setHours(12, 0, 0, 0);
    if (s[iso(d)]) n++;
    for (;;) {
      if (d.getDay() === 1) verpasst = 0;   // von Montag zurück auf Sonntag: neue Woche
      d.setDate(d.getDate() - 1);
      if (s[iso(d)]) n++;
      else if (!istFrei(pausen, iso(d)) && ++verpasst > FREI_PRO_WOCHE) return n;
    }
  }
  // Üben ohne Quiz (Entscheidung der Inhaberin, 2026-12-27): Wer an einem Tag mindestens
  // UEBEN_MINUTEN aktiv übt – egal wo in der App (Tabelle lernzeit, alle Bereiche zusammen) –,
  // bekommt dafür einen Lerntag und eine Lerneinheit. Höchstens einmal pro Tag und nur an
  // Tagen ohne Quiz, damit nichts doppelt zählt.
  // verlauf: [{erstellt_am}], lernzeit: [{datum, sekunden}] – beide nur von EINEM Lehrling.
  // Ergebnis: verlauf plus je ein Eintrag {erstellt_am, geuebt: true} pro Übungstag, neueste zuerst.
  var UEBEN_MINUTEN = 10;
  function mitUebung(verlauf, lernzeit) {
    var liste = (verlauf || []).filter(function (v) { return v.erstellt_am; }), quiz = {}, sek = {};
    liste.forEach(function (v) { quiz[iso(new Date(v.erstellt_am))] = true; });
    (lernzeit || []).forEach(function (z) { var t = String(z.datum).slice(0, 10); sek[t] = (sek[t] || 0) + (z.sekunden || 0); });
    Object.keys(sek).forEach(function (t) {
      if (sek[t] >= UEBEN_MINUTEN * 60 && !quiz[t]) liste.push({ erstellt_am: new Date(t + 'T12:00:00').toISOString(), geuebt: true });
    });
    return liste.sort(function (a, b) { return new Date(b.erstellt_am) - new Date(a.erstellt_am); });
  }
  function serieText(n) { return n + (n === 1 ? ' Lerntag' : ' Lerntage') + ' in Serie'; }
  function heuteErledigt(tage) { return (tage || []).indexOf(iso(new Date())) >= 0; }

  // Tägliche Erinnerung als Kalender-Termin (wiederholt sich jeden Tag, Uhrzeit im Kalender änderbar)
  function erinnerung(uhr) {
    uhr = /^\d{2}:\d{2}$/.test(uhr || '') ? uhr : '18:00';
    var jetzt = new Date();
    var stamp = jetzt.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    var zeilen = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Great Hair Day Academy//3 Minuten am Tag//DE', 'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:drei-minuten-' + jetzt.getTime() + '@greathairday',
      'DTSTAMP:' + stamp,
      'DTSTART:' + iso(jetzt).replace(/-/g, '') + 'T' + uhr.replace(':', '') + '00',
      'DURATION:PT5M',
      'RRULE:FREQ=DAILY',
      'SUMMARY:3 Minuten am Tag – Great Hair Day',
      'DESCRIPTION:6 kurze Fragen\\, ca. 3 Minuten: ' + LINK,
      'URL:' + LINK,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:3 Minuten am Tag', 'TRIGGER:PT0M', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ];
    // Zeilen über 75 Zeichen nach RFC 5545 umbrechen (Folgezeile beginnt mit Leerzeichen)
    var text = zeilen.map(function (z) {
      var teile = [];
      while (z.length > 70) { teile.push(z.slice(0, 70)); z = ' ' + z.slice(70); }
      teile.push(z);
      return teile.join('\r\n');
    }).join('\r\n') + '\r\n';
    var blob = new Blob([text], { type: 'text/calendar;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '3-minuten-am-tag.ics';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  window.GHD_DREI = { iso: iso, tageLokal: tageLokal, merken: merken, serie: serie, mitUebung: mitUebung, UEBEN_MINUTEN: UEBEN_MINUTEN, serieText: serieText, istFrei: istFrei, wocheFrei: wocheFrei, freiMerken: freiMerken, PRAXIS_ZIEL: PRAXIS_ZIEL, heuteErledigt: heuteErledigt, erinnerung: erinnerung };
})();
