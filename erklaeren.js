// „Lehrling erklärt“: gemeinsame Daten für Lern-Tool (Lehrling) und Lernquiz (Meisterin).
//
// Der Lehrling erklärt ein Thema in eigenen Worten – so, dass es eine neue Kollegin
// versteht – getippt oder gesprochen (Mikrofon aus fachgespraech.js). Die Meisterin
// gibt Rückmeldung: 2 = verstanden, 1 = fast, 0 = nochmal erklären, dazu ein paar Worte.
// Gespeichert in der Tabelle erklaerungen (supabase/20261217_erklaerungen.sql):
// Lehrling liest und legt eigene an, nur die Meisterin bewertet (RLS mit ist_meisterin()).
//
// Die Erklär-Aufgaben kann die Meisterin bearbeiten (Lernquiz › Inhalte pflegen ›
// Erklär-Aufgaben). Ihre Liste steht in public.lerntool_daten (typ 'erklaeraufgaben',
// schluessel 'liste', wert {"a": [[Thema, Aufgabe], …]}); lesen dürfen alle
// Angemeldeten, schreiben nur die Meisterin (RLS ist_meisterin()). Ohne eigene Liste
// gilt der Vorschlag unten. Auf dem Gerät gemerkt in localStorage 'ghd-erklaeraufgaben'.
(function () {
  var TYP = 'erklaeraufgaben', SCHLUESSEL = 'liste', KEY = 'ghd-erklaeraufgaben';
  var MAX_AUFGABEN = 80, AUFGABE_MAX = 300, THEMA_MAX = 80;
  // Vorschlag: [Thema, Aufgabe]. Themen wie in Quiz und Lernstand.
  var ORIG = [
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

  // Liste prüfen und säubern: [[Thema, Aufgabe], …] oder null
  function sauber(a) {
    if (!Array.isArray(a)) return null;
    var out = [];
    a.forEach(function (x) {
      if (!Array.isArray(x)) return;
      var t = String(x[0] || '').trim().slice(0, THEMA_MAX), f = String(x[1] || '').trim();
      if (t && f && f.length <= AUFGABE_MAX && t !== EIGENES) out.push([t, f]);
    });
    return out.length && out.length <= MAX_AUFGABEN ? out : null;
  }
  var eigene = null;
  try { eigene = sauber(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { eigene = null; }
  function merken() { try { if (eigene) localStorage.setItem(KEY, JSON.stringify(eigene)); else localStorage.removeItem(KEY); } catch (e) {} }
  function liste() { return eigene || ORIG; }
  function geaendert() { return !!eigene; }
  function themen(l) { var t = []; (l || liste()).forEach(function (a) { if (t.indexOf(a[0]) < 0) t.push(a[0]); }); return t; }
  function client() { return window.sb2 || window.__ghdSb || null; }
  function laden(fertig) {
    var c = client();
    if (!c || !c.from) { if (fertig) fertig(false); return; }
    Promise.resolve(c.from('lerntool_daten').select('wert').eq('typ', TYP).eq('schluessel', SCHLUESSEL).limit(1)).then(function (r) {
      if (!r || r.error) { if (fertig) fertig(false); return; }
      var w = null;
      try { w = r.data && r.data[0] ? sauber(JSON.parse(r.data[0].wert).a) : null; } catch (e) { w = null; }
      eigene = w; merken();
      if (fertig) fertig(true);
    }).catch(function () { if (fertig) fertig(false); });
  }
  // Nur Meisterin (RLS). l = Liste oder null (= Vorschlag wiederherstellen)
  function speichern(l) {
    var c = client();
    if (!c || !c.from) return Promise.reject(new Error('Keine Verbindung'));
    var a = l === null ? null : sauber(l);
    if (l !== null && !a) return Promise.reject(new Error('Ungültige Liste'));
    var tab = c.from('lerntool_daten');
    var fertig = function () { eigene = a; merken(); return true; };
    if (!a) return tab.delete().eq('typ', TYP).eq('schluessel', SCHLUESSEL).then(function (r) { if (r && r.error) throw r.error; return fertig(); });
    var text = JSON.stringify({ a: a });
    return tab.select('schluessel').eq('typ', TYP).eq('schluessel', SCHLUESSEL).limit(1).then(function (r) {
      if (r && r.error) throw r.error;
      if (!(r && r.data && r.data.length)) return tab.insert({ typ: TYP, schluessel: SCHLUESSEL, wert: text }).then(function (r2) { if (r2 && r2.error) throw r2.error; return fertig(); });
      // Ohne Meisterin-Recht ändert RLS still keine Zeile: das als Fehler melden
      return tab.update({ wert: text }).eq('typ', TYP).eq('schluessel', SCHLUESSEL).select('schluessel').then(function (r2) {
        if (r2 && r2.error) throw r2.error;
        if (!(r2 && r2.data && r2.data.length)) throw new Error('Keine Berechtigung');
        return fertig();
      });
    });
  }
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
    var AUFGABEN = liste();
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
    ORIG: ORIG, liste: liste, themen: themen, geaendert: geaendert, laden: laden, speichern: speichern,
    MAX_AUFGABEN: MAX_AUFGABEN, AUFGABE_MAX: AUFGABE_MAX, THEMA_MAX: THEMA_MAX, EIGENES: EIGENES, BEWERTUNG: BEWERTUNG, TEXT_MIN: TEXT_MIN, TEXT_MAX: TEXT_MAX,
    esc: esc, vorschlag: vorschlag, status: status
  };
})();
