// „Lehrling erklärt“: gemeinsame Daten für Lern-Tool (Lehrling) und Lernquiz (Meisterin).
//
// Der Lehrling erklärt ein Thema in eigenen Worten – so, dass es eine neue Kollegin
// versteht – getippt oder gesprochen (Mikrofon aus fachgespraech.js). Die Meisterin
// gibt Rückmeldung: 2 = verstanden, 1 = fast, 0 = nochmal erklären, dazu ein paar Worte.
// Gespeichert in der Tabelle erklaerungen (supabase/20261217_erklaerungen.sql):
// Lehrling liest und legt eigene an, nur die Meisterin bewertet (RLS mit ist_meisterin()).
(function () {
  // Erklär-Aufgaben: [Thema, Aufgabe]. Themen wie in Quiz und Lernstand.
  var AUFGABEN = [
    ['Kundenberatung', 'Warum fragst du jede Kundin vor dem Färben nach Allergien – und wann braucht es einen Allergietest?'],
    ['Farbenlehre & Coloration', 'Was ist der Unterschied zwischen einer Tönung und einer Färbung?'],
    ['Farbenlehre & Coloration', 'Warum wird aufgehelltes Haar oft gelb oder orange – und was hilft dagegen?'],
    ['Farbenlehre & Coloration', 'Was bedeutet die Farbnummer 7.43 – was sagt die Zahl vor und nach dem Punkt?'],
    ['Farbenlehre & Coloration', 'Warum kommt nach der Farbe ein saurer Spüler?'],
    ['Haarkunde & Haarstruktur', 'Wie ist ein Haar aufgebaut, und warum ist das beim Färben wichtig?'],
    ['Haarkunde & Haarstruktur', 'Woran erkennst du poröses Haar, und was bedeutet das für die Behandlung?'],
    ['Dauerwelle & Umformung', 'Was passiert bei einer Dauerwelle im Haar – vom Wellmittel bis zum Fixierer?'],
    ['Hygiene & Schutzmaßnahmen', 'Was ist der Unterschied zwischen Reinigen, Desinfizieren und Sterilisieren?'],
    ['Hygiene & Schutzmaßnahmen', 'Warum trägst du beim Färben Handschuhe, auch wenn du keine Allergie hast?'],
    ['Unfallverhütung & Arbeitssicherheit', 'Was machst du, wenn du dich mit der Schere schneidest und eine Kundin im Stuhl sitzt?'],
    ['Werkzeugkunde', 'Wann nimmst du die Effilierschere, und wann schneidest du mit Pointcut?'],
    ['Beratungsgespräch & Kundenkommunikation', 'Wie läuft ein gutes Beratungsgespräch ab – vom Begrüßen bis zum Abschluss?'],
    ['Kundenkommunikation Fortgeschritten', 'Was sagst und machst du, wenn eine Kundin mit dem Ergebnis unzufrieden ist?'],
    ['Haarwäsche & Kopfmassage', 'Warum massierst du bei der Haarwäsche die Kopfhaut, und worauf achtest du dabei?']
  ];
  var EIGENES = 'Eigenes Thema';
  // Bewertung der Meisterin: [Text für den Lehrling, Text für die Meisterin, Farbe]
  var BEWERTUNG = {
    2: ['✓ Verstanden', '✓ Verstanden', '#2F7D55'],
    1: ['~ Fast – ein Stück fehlt noch', '~ Fast', '#8A7A30'],
    0: ['✗ Nochmal erklären', '✗ Nochmal', '#C44030']
  };
  var WARTET = ['wartet auf deine Meisterin', 'wartet auf dich', '#A08A20'];
  var TEXT_MIN = 20, TEXT_MAX = 3000;

  function esc(t) { var d = document.createElement('div'); d.textContent = t == null ? '' : String(t); return d.innerHTML; }
  // Zufällige Aufgabe, möglichst noch nicht erklärt (erledigt: Liste von Aufgaben-Texten)
  function vorschlag(erledigt) {
    erledigt = erledigt || [];
    var offen = AUFGABEN.filter(function (a) { return erledigt.indexOf(a[1]) < 0; });
    var pool = offen.length ? offen : AUFGABEN;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function status(e, wer) {
    var b = e && e.bewertung != null ? BEWERTUNG[e.bewertung] : null;
    var i = wer === 'meisterin' ? 1 : 0;
    return b ? { text: b[i], farbe: b[2] } : { text: WARTET[i], farbe: WARTET[2] };
  }

  window.GHD_ERKLAEREN = {
    AUFGABEN: AUFGABEN, EIGENES: EIGENES, BEWERTUNG: BEWERTUNG, TEXT_MIN: TEXT_MIN, TEXT_MAX: TEXT_MAX,
    esc: esc, vorschlag: vorschlag, status: status
  };
})();
