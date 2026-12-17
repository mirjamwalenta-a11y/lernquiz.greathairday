// „Fachgespräch üben“ bei den LAP-Fallbeispielen (Lern-Tool › LAP-Vorbereitung › Theorie).
//
// Der Lehrling beantwortet ein Fallbeispiel laut, wie im Fachgespräch der LAP. Die
// Spracherkennung des Browsers macht daraus Text (je nach Gerät über Google oder Apple);
// alternativ tippt er die Antwort. Danach zeigt die App, welche Punkte schon angesprochen
// wurden – erkannt an Schlüsselwörtern, also nur eine Orientierung – und die Musterlösung.
// Nichts wird gespeichert, auch nicht der erkannte Text.
//
// Prüfpunkte: je Fallbeispiel (id) eine Liste {t: Anzeige, w: ['a|b', 'c|d']}. Ein Punkt
// zählt, wenn aus jeder Gruppe mindestens ein Wortanfang/Wortteil vorkommt. Fallbeispiele
// ohne eigene Liste (z. B. neue der Meisterin) bekommen die allgemeinen Beratungspunkte.
(function () {
  var ALLERGIE = 'allergi|unverträglich|epikutan|hauttest|verträglichkeitstest';
  var SCHUTZ = 'handschuh|schürze|umhang|schutzfett|schutzcreme|nackenschutz|schutzausrüstung|schutzkleidung';
  var DIGITAL = 'digital|kundenkart|kartei|tablet|online|foto|dokumentier|dokumentation';
  var ANALYSE = 'analys|porös|porosität|elastizit|haarstruktur|haarzustand|befühl|dehn|diagnose|begutacht';
  var WUNSCH = 'wunsch|wünsch|erwartung|vorstellung|was möchten|referenzfoto|bild';
  var LUEFTEN = 'lüft|belüft|fenster';
  var PFLEGE = 'pflegekur|pflege|maske|shampoo|zuhause|daheim|heimpflege';

  var ALLGEMEIN = [
    { t: 'Kundenwunsch genau erfragt', w: [WUNSCH] },
    { t: 'Haar und Kopfhaut angeschaut (Zustand, Struktur)', w: [ANALYSE + '|kopfhaut'] },
    { t: 'Nach Allergien gefragt, Allergietest bei Bedarf', w: [ALLERGIE] },
    { t: 'Ablauf bzw. Behandlungsplan erklärt', w: ['ablauf|zuerst|danach|schritt|behandlungsplan|einwirk'] },
    { t: 'Pflege für zuhause empfohlen', w: [PFLEGE] },
    { t: 'Schutzmaßnahmen genannt', w: [SCHUTZ + '|' + LUEFTEN] },
    { t: 'Digitalisierung oder Dokumentation genannt', w: [DIGITAL] }
  ];

  var PUNKTE = {
    'lt-lap-th-001': [
      { t: 'Vorbehandlung (Heimblondierung) als Risiko erkannt', w: ['vorbehandl|vorgeschädig|vorschädig|blondier|aufgehellt|heimprodukt'] },
      { t: 'Haarzustand analysiert', w: [ANALYSE] },
      { t: 'Nach Allergien gefragt, Allergietest bei Bedarf', w: [ALLERGIE] },
      { t: 'Bei zu starker Schädigung: ablehnen oder Pflegekur', w: ['ablehn|nicht machen|nicht durchführ|pflegekur|abraten'] },
      { t: 'Mildes oder saures Wellmittel gewählt', w: ['sauer|saure|mild|sanft|schonend'] },
      { t: 'Wirkung und Einwirkzeit erklärt', w: ['einwirk|disulfid|brücke|fixier'] },
      { t: 'Testwickel', w: ['testwickel|probewickel|teststrähne|probesträhne'] },
      { t: 'Schutzausrüstung genannt', w: [SCHUTZ] },
      { t: 'Hautkontakt: sofort mit viel Wasser spülen', w: ['wasser|abspül|spülen'] },
      { t: 'Digitalisierung (Kundenkarte, Fotos …)', w: [DIGITAL] }
    ],
    'lt-lap-th-002': [
      { t: 'Haarzustand geprüft (Elastizität, Porosität)', w: [ANALYSE] },
      { t: 'Kundenwunsch: dezente Welle → großer Wickler', w: ['groß|dick|wicklergröße'] },
      { t: 'Allergien, Vorbehandlungen, Medikamente erfragt', w: [ALLERGIE + '|vorbehandl|medikament'] },
      { t: 'Trockene Spitzen schonen, pflegendes Wellmittel', w: ['spitze'] },
      { t: 'Ablauf: waschen, wickeln, Wellmittel, fixieren', w: ['wasch|wickel', 'fixier'] },
      { t: 'Einwirkzeit kontrollieren, nicht überschreiten', w: ['einwirk'] },
      { t: 'Schutzmaßnahmen genannt', w: [SCHUTZ] },
      { t: 'Digitalisierung (Kundenkartei, Fotos, Online-Buchung)', w: [DIGITAL] }
    ],
    'lt-lap-th-003': [
      { t: 'Kopfhaut begutachtet (Reizungen, Verletzungen)', w: ['kopfhaut'] },
      { t: 'Elastizitätstest bzw. Haarzustand geprüft', w: [ANALYSE] },
      { t: 'Nach Allergien gefragt, Allergietest bei Bedarf', w: [ALLERGIE] },
      { t: 'Mildes Wellmittel für feines Haar', w: ['mild|sanft|schonend|fein'] },
      { t: 'Wirkungsweise: Brücken lösen und neu schließen', w: ['brücke|disulfid|reduktion|oxidation|fixier'] },
      { t: 'Einwirkzeit nach Herstellerangabe, regelmäßig prüfen', w: ['einwirk'] },
      { t: 'Nachbehandlung: Pflegekur und Pflegehinweise', w: [PFLEGE] },
      { t: 'Schutz und Unfallverhütung', w: [SCHUTZ + '|' + LUEFTEN + '|rutsch|boden'] },
      { t: 'Digitalisierung', w: [DIGITAL] }
    ],
    'lt-lap-th-004': [
      { t: 'Vorerfahrung ernst genommen, nachgefragt', w: ['vorerfahrung|damals|früher|letzte mal|beim alten|was ist passiert|schief'] },
      { t: 'Haarstruktur genau analysiert', w: [ANALYSE] },
      { t: 'Wunsch genau besprochen, realistische Erwartungen', w: [WUNSCH + '|realistisch|ehrlich'] },
      { t: 'Testwickel angeboten', w: ['testwickel|probewickel|teststrähne|probesträhne'] },
      { t: 'Mildes Wellmittel, kurze Einwirkzeit, großer Wickler', w: ['mild|sanft|schonend|kurz|groß'] },
      { t: 'Reklamation: ruhig zuhören, nicht rechtfertigen', w: ['zuhören|ruhig|verständnis|ernst nehmen'] },
      { t: 'Lösung anbieten (Pflegekur, kostenlose Nachbehandlung)', w: ['pflegekur|kostenlos|nachbehandl|lösung|kompromiss'] },
      { t: 'Schutz und Digitalisierung (Dokumentation, Foto)', w: [SCHUTZ + '|' + DIGITAL] }
    ],
    'lt-lap-th-005': [
      { t: 'Gesichtsform analysiert', w: ['gesichtsform|gesicht'] },
      { t: 'Haarstruktur beachtet (feines Haar)', w: ['fein|haarstruktur|struktur'] },
      { t: 'Wunsch und Anlass besprochen (gepflegter Look)', w: [WUNSCH + '|anlass|dienstgespräch|professionell|gepflegt'] },
      { t: 'Kaputte Spitzen abschneiden', w: ['spitze|ausgefranst|zentimeter|cm'] },
      { t: 'Schnittplan: Grundlinie, Bob oder leichte Stufen', w: ['grundlinie|bob|stufe|stumpf|partie'] },
      { t: 'Styling: Föhnen mit Rundbürste, passende Produkte', w: ['föhn|rundbürste|volumen|spray|serum|produkt'] },
      { t: 'Unfallverhütung: Schere sicher halten, Boden', w: ['schere|boden|rutsch|umhang|nackenschutz'] },
      { t: 'Digitalisierung (Kundenkarte, Vorher-Nachher-Foto)', w: [DIGITAL] }
    ],
    'lt-lap-th-006': [
      { t: 'Lebensstil erfragt (Styling-Zeit, Pflegeaufwand)', w: ['lebensstil|alltag|büro|freizeit|zeit|aufwand|beruf'] },
      { t: 'Gesichtsform bestimmt', w: ['gesichtsform|gesicht'] },
      { t: 'Haarstruktur geprüft (dickes Haar ausdünnen)', w: ['dick|ausdünn|effilier|struktur'] },
      { t: 'Schnittplan: Seiten kurz mit Maschine, Übergang', w: ['maschine|fade|undercut|übergang|verlauf'] },
      { t: 'Konturen sauber setzen', w: ['kontur'] },
      { t: 'Styling-Produkt mit Anleitung für zuhause', w: ['wax|wachs|pomade|paste|gel|produkt|zuhause'] },
      { t: 'Hygiene: Geräte desinfizieren, Klingen entsorgen', w: ['desinfi|hygien|klinge|reinig'] },
      { t: 'Unfallverhütung und Digitalisierung', w: ['haare kehren|fegen|stolper|schere|' + DIGITAL] }
    ],
    'lt-lap-th-007': [
      { t: 'Kopfhaut beurteilt (fettige Kopfhaut)', w: ['kopfhaut|fettig'] },
      { t: 'Bart begutachtet (Dichte, Wuchsrichtung, Länge)', w: ['bart', 'dicht|wuchs|länge|form|begutacht|anschau'] },
      { t: 'Wunsch zum Bart erfragt', w: [WUNSCH + '|kürzen|formen|rasieren'] },
      { t: 'Ablauf: zuerst Haarschnitt, dann Bart', w: ['zuerst|erst|danach|dann'] },
      { t: 'Konturen mit Nassrasur, Einmalklinge', w: ['nassrasur|rasier|einmalklinge|klinge'] },
      { t: 'Produkte für fettige Kopfhaut', w: ['shampoo|zink|salizyl|fettregulier'] },
      { t: 'Bartpflege: Bartöl, Balsam, Bartbürste', w: ['bartöl|öl|balsam|bartbürste|bartshampoo'] },
      { t: 'Hygiene: Klingen, Pinsel desinfizieren', w: ['desinfi|steril|hygien|neue klinge|einmal'] },
      { t: 'Digitalisierung (Kundenvorlieben, Online-Termin)', w: [DIGITAL] }
    ],
    'lt-lap-th-008': [
      { t: 'Kundin aufgeklärt: oft 2 Termine nötig', w: ['termin|zwei|mehrere|dauert|aufklär|schritt'] },
      { t: 'Zielfarbe genau besprochen', w: ['zielfarbe|farbe|' + WUNSCH] },
      { t: 'Haarzustand analysiert (porös)', w: [ANALYSE] },
      { t: 'Probesträhne / Farbtest', w: ['strähne|test'] },
      { t: 'Vorpigmentieren: fehlende Rotstufen auffüllen', w: ['vorpigment|pigmentier|rot|auffüll'] },
      { t: 'Einwirkzeit: Längen zuerst, Ansatz zuletzt', w: ['einwirk|ansatz|länge'] },
      { t: 'Nachbehandlung: saurer Spüler, Pflege, Farbschutz', w: ['saure|sauer|spüler|pflege|farbschutz'] },
      { t: 'Schutzmaßnahmen genannt', w: [SCHUTZ + '|' + LUEFTEN] },
      { t: 'Digitalisierung (Farbrezept, Foto, Termin)', w: [DIGITAL + '|farbrezept|rezept'] }
    ],
    'lt-lap-th-009': [
      { t: 'Haarzustand analysiert (porös)', w: [ANALYSE] },
      { t: 'Ursache für Gelbstich erklärt', w: ['einwirkzeit|konzentration|ablagerung|kalk|silikon|zu kurz|zu schwach'] },
      { t: 'Neutralisieren mit Violett (Toner, Silbershampoo)', w: ['violett|lila|toner|tönung|silber|neutralis'] },
      { t: 'Einwirkzeit regelmäßig kontrollieren', w: ['einwirk|kontroll'] },
      { t: 'Chemie: Oxidation baut Melanin ab', w: ['oxid|melanin|pigment|wasserstoff|h2o2'] },
      { t: 'Schutz: Handschuhe, Augen, Lüftung', w: [SCHUTZ + '|' + LUEFTEN + '|auge'] },
      { t: 'Dokumentation (Konzentration, Einwirkzeit, Foto)', w: [DIGITAL] }
    ],
    'lt-lap-th-010': [
      { t: 'Ruhig bleiben, ausreden lassen', w: ['ruhig|ausreden|zuhören|verständnis|verstehe'] },
      { t: 'Haarzustand sofort analysiert', w: [ANALYSE] },
      { t: 'Ehrlich sagen, was möglich ist', w: ['ehrlich|möglich|realistisch'] },
      { t: 'Kosten vorher besprechen', w: ['kosten|preis|bezahl'] },
      { t: 'Ursache: Untergrundton, Heimprodukt, Einwirkzeit', w: ['untergrund|heimprodukt|supermarkt|einwirk|mischverhältnis|orange|aufhell'] },
      { t: 'Korrektur: Violett-Toner oder Korrektur in 2 Schritten', w: ['violett|lila|toner|neutralis|korrektur|schritt'] },
      { t: 'Pflegekur einplanen', w: ['pflege|kur'] },
      { t: 'Schutz und Dokumentation (Vorher-Foto)', w: [SCHUTZ + '|' + DIGITAL] }
    ],
    'lt-lap-th-011': [
      { t: 'Wunsch: natürliche, sanfte Übergänge', w: [WUNSCH + '|natürlich|sanft|übergang'] },
      { t: 'Gesichtsform beachtet', w: ['gesicht'] },
      { t: 'Untergrund / Ausgangsfarbe analysiert', w: ['untergrund|ausgangsfarbe|naturfarbe|dunkler|basis'] },
      { t: 'Trockene Spitzen schonen', w: ['spitze|trocken'] },
      { t: 'Technik: freihändig, ohne Folie, Mitte bis Spitze', w: ['freihand|freihändig|aufmal|ohne folie|pinsel'] },
      { t: 'Einwirkzeit regelmäßig kontrollieren', w: ['einwirk|kontroll'] },
      { t: 'Pflege: Kur, Farbschutz, Auffrischung', w: ['pflege|kur|farbschutz|uv|auffrisch'] },
      { t: 'Schutz und Digitalisierung', w: [SCHUTZ + '|' + DIGITAL] }
    ],
    'lt-lap-th-012': [
      { t: 'Ruhig und einfühlsam zuhören', w: ['ruhig|zuhören|verständnis|einfühl|ernst'] },
      { t: 'Haarzustand sofort begutachtet', w: [ANALYSE] },
      { t: 'Behandlungsprotokoll von damals angeschaut', w: ['protokoll|karteikarte|kundenkart|unterlagen|damals|notiz'] },
      { t: 'Lösung angeboten (kostenlose Pflegekur)', w: ['kostenlos|gratis|pflegekur|lösung|anbieten'] },
      { t: 'Ursachen: Konzentration, Einwirkzeit, Vorschädigung, Hitze', w: ['konzentration|einwirk|vorgeschädigt|vorschädig|hitze|sonne|nachpflege'] },
      { t: 'Chemie: Brücken im Cortex geschädigt', w: ['brücke|disulfid|cortex|keratin'] },
      { t: 'Pflegeplan: Proteine, Feuchtigkeit, keine Hitze, Spitzen schneiden', w: ['protein|feuchtigkeit|keine hitze|spitzen|pflege'] },
      { t: 'Dokumentation (Foto, Reklamation festhalten)', w: [DIGITAL + '|schriftlich|festhalten'] }
    ],
    'lt-lap-th-013': [
      { t: 'Chemikalie sofort verschließen und sicher lagern', w: ['verschließ|zumach|zuschrauben|lager|schrank'] },
      { t: 'Schere sicher ablegen', w: ['schere'] },
      { t: 'Boden trocken wischen (Rutschgefahr)', w: ['boden|rutsch|wisch|trocken'] },
      { t: 'Kollegen freundlich darauf ansprechen', w: ['kolleg|ansprech|sagen|informier'] },
      { t: 'Gesetz: ArbeitnehmerInnenschutzgesetz', w: ['arbeitnehmer|aschg|schutzgesetz|gesetz'] },
      { t: 'Sicherheitsdatenblätter, Schutzausrüstung, Lüftung', w: ['sicherheitsdatenblatt|datenblatt|' + SCHUTZ + '|psa|' + LUEFTEN] },
      { t: 'Beinahe-Unfall dokumentieren (Datum, Situation, Maßnahmen)', w: ['dokumentier|aufschreib|protokoll|verbandbuch|festhalt|notier'] },
      { t: 'Digitalisierung (Datenblätter am Tablet, Schulungen)', w: [DIGITAL + '|qr'] }
    ],
    'lt-lap-th-014': [
      { t: 'Offene Fragen gestellt', w: ['offene frage|was möchten|was wünschen|wie stellen sie sich|wie soll'] },
      { t: 'Fachbegriffe verständlich erklärt', w: ['erklär|verständlich|einfach'] },
      { t: 'Wunsch und Erwartungen geklärt', w: [WUNSCH] },
      { t: 'Haarzustand analysiert', w: [ANALYSE] },
      { t: 'Nach Allergien gefragt', w: ['allergi'] },
      { t: 'Allergietest 48 Stunden vorher (bei Allergie, früherer Reaktion, empfindlicher Haut)', w: ['test|epikutan', '48|zwei tage|achtundvierzig'] },
      { t: 'Risiken ehrlich erklärt, ohne Angst zu machen', w: ['risik|reaktion|ehrlich|aufklär'] },
      { t: 'Einverständnis dokumentiert / digital', w: [DIGITAL + '|einverständnis|unterschrift'] }
    ],
    'lt-lap-th-015': [
      { t: 'Ruhig bleiben', w: ['ruhig|panik'] },
      { t: 'Schere sicher ablegen', w: ['schere'] },
      { t: 'Wunde reinigen, desinfizieren, Pflaster', w: ['wunde|desinfi|pflaster|verband|reinig'] },
      { t: 'Handschuhe: kein direkter Blutkontakt', w: ['handschuh|blut'] },
      { t: 'Kundin informieren, nicht allein lassen', w: ['kundin|kunden', 'informier|sagen|bescheid|allein|übernimmt|kolleg'] },
      { t: 'Eintrag im Verbandbuch', w: ['verbandbuch|verbandsbuch|dokumentier|eintrag'] },
      { t: 'Unfallmeldung bei schwerer Verletzung', w: ['meld|arzt|unfallversicherung|auva'] },
      { t: 'Vorbeugen: Schulung, Schere richtig ablegen und reichen', w: ['schulung|unterweis|vorbeug|präven|reich'] },
      { t: 'Digitalisierung (digitales Verbandbuch, QR-Code)', w: [DIGITAL + '|qr'] }
    ]
  };

  function norm(s) {
    return ' ' + String(s || '').toLowerCase().replace(/ß/g, 'ss').replace(/[^a-z0-9äöü ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
  }
  function punkte(frage) {
    return (frage && PUNKTE[frage.id]) || ALLGEMEIN;
  }
  // text → [{t, ok}]
  function pruefen(text, liste) {
    var n = norm(text);
    return liste.map(function (p) {
      var ok = p.w.every(function (gruppe) {
        return gruppe.split('|').some(function (wort) { var w = norm(wort).trim(); return w && n.indexOf(w) >= 0; });
      });
      return { t: p.t, ok: ok };
    });
  }

  // Spracherkennung des Browsers (Chrome, Edge, Safari)
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function sprachMoeglich() { return !!SR; }

  // Mikrofon-Knopf: Sprache in ein Textfeld schreiben (auch für „Lehrling erklärt“).
  // knopf/status dürfen fehlen (ohne Spracherkennung). Liefert {stopp, laeuft}.
  function mikro(knopf, ta, status) {
    var rec = null, aktiv = false, basis = '', start = knopf ? knopf.textContent : '';
    function meldung(t) { if (status) status.textContent = t; }
    function stopp() {
      aktiv = false;
      if (rec) { try { rec.stop(); } catch (e) {} }
      if (knopf) knopf.textContent = '🎤 Weitersprechen';
    }
    if (knopf && SR) knopf.onclick = function () {
      if (aktiv) { stopp(); return; }
      rec = new SR();
      rec.lang = 'de-AT'; rec.continuous = true; rec.interimResults = true;
      basis = ta.value ? ta.value.replace(/\s*$/, ' ') : '';
      rec.onresult = function (ev) {
        var fertig = '', zwischen = '';
        for (var i = 0; i < ev.results.length; i++) {
          if (ev.results[i].isFinal) fertig += ev.results[i][0].transcript + ' ';
          else zwischen += ev.results[i][0].transcript;
        }
        ta.value = basis + fertig + zwischen;
        try { ta.dispatchEvent(new Event('input')); } catch (e) {}
      };
      rec.onerror = function (ev) {
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') { meldung('Das Mikrofon ist nicht erlaubt. Erlaube es in den Einstellungen oder tippe deine Antwort.'); stopp(); }
        else if (ev.error === 'network') { meldung('Für die Spracherkennung braucht es Internet. Du kannst auch tippen.'); stopp(); }
      };
      rec.onend = function () {
        // manche Handys beenden nach einer Pause von selbst: weitermachen, solange aktiv
        if (aktiv) { basis = ta.value.replace(/\s*$/, ' '); try { rec.start(); } catch (e) { stopp(); } }
      };
      try { rec.start(); aktiv = true; knopf.textContent = '⏹ Fertig gesprochen'; }
      catch (e) { meldung('Die Spracherkennung konnte nicht starten. Tippe deine Antwort.'); }
    };
    return { stopp: stopp, laeuft: function () { return aktiv; } };
  }

  // Oberfläche im Element box für eine Frage. opt.muster(): Musterlösung zeigen
  function aufbauen(box, frage, opt) {
    opt = opt || {};
    var liste = punkte(frage);
    box.innerHTML =
      '<div class="label">🎤 Fachgespräch üben</div>' +
      '<p class="sub" style="margin-bottom:10px">Antworte laut, wie im Fachgespräch bei der LAP – in ganzen Sätzen, so als würde die Prüferin vor dir sitzen. Danach siehst du, was du schon angesprochen hast.</p>' +
      (SR ? '<button type="button" class="btn-primary" data-fg="mikro">🎤 Sprechen starten</button>' +
        '<p data-fg="status" style="font-size:12px;color:#6B6455;line-height:1.5;margin:6px 0 10px">Die Spracherkennung deines Handys macht aus deiner Stimme Text (je nach Handy über Google oder Apple). Nenne keine Namen von echten Kundinnen. Gespeichert wird nichts.</p>'
        : '<p style="font-size:12px;color:#6B6455;line-height:1.5;margin-bottom:10px">Sprechen geht in diesem Browser nicht – tippe deine Antwort einfach ein.</p>') +
      '<textarea data-fg="text" rows="6" maxlength="6000" placeholder="' + (SR ? 'Hier erscheint, was du sagst. Du kannst auch tippen oder ausbessern.' : 'Deine Antwort …') + '"></textarea>' +
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button type="button" class="btn-ghost" data-fg="auswerten">Auswerten →</button></div>' +
      '<div data-fg="ergebnis"></div>';
    var $ = function (k) { return box.querySelector('[data-fg="' + k + '"]'); };
    var ta = $('text'), m = mikro($('mikro'), ta, $('status'));
    var stopp = m.stopp, laeuft = m.laeuft;
    $('auswerten').onclick = function () {
      if (laeuft()) stopp();
      var text = ta.value.trim(), erg = $('ergebnis');
      if (text.split(/\s+/).length < 5) { erg.innerHTML = '<div class="fb-o" style="font-size:13px">Sag oder schreib noch etwas mehr – mindestens ein paar Sätze.</div>'; return; }
      var r = pruefen(text, liste), n = r.filter(function (x) { return x.ok; }).length;
      var klasse = n >= r.length * 0.75 ? 'fb-g' : n >= r.length * 0.4 ? 'fb-o' : 'fb-r';
      erg.innerHTML = '<div class="' + klasse + '" style="font-size:13px;line-height:1.6">' +
        '<b>' + n + ' von ' + r.length + ' Punkten angesprochen.</b> ' +
        (n === r.length ? 'Sehr vollständig! 🎉' : n >= r.length * 0.75 ? 'Fast alles dabei.' : 'Schau dir die fehlenden Punkte an und probier es nochmal.') +
        '<div style="margin-top:8px">' + r.map(function (x) {
          return '<div>' + (x.ok ? '✓ ' : '○ ') + (x.ok ? '' : '<b>') + x.t.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }) + (x.ok ? '' : '</b>') + '</div>';
        }).join('') + '</div>' +
        '<div style="font-size:12px;color:#6B6455;margin-top:8px">Erkannt wird an Schlüsselwörtern – das ist nur eine Orientierung. Vergleiche mit der Musterlösung.</div></div>';
      if (opt.muster) opt.muster();
    };
  }

  window.GHD_FACHGESPRAECH = { mikro: mikro, punkte: punkte, pruefen: pruefen, sprachMoeglich: sprachMoeglich, aufbauen: aufbauen, ALLGEMEIN: ALLGEMEIN };
})();
