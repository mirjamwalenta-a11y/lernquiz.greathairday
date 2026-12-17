// Meisterin-Bereich: „Einreichungen & Projekte“ (V1)
// Zwei Wettbewerbs-Einreichungen führen, Material sammeln und kritisch prüfen:
// Staatspreis und Mercur Innovationspreis. Bewusst schlank: kein
// Projektmanager, keine Aufgaben, keine Teamfunktionen, kein Score.
//
// Datenbank: supabase/20261122_einreichungen.sql (Tabellen einreichungen und
// einreichung_belege, privater Bucket einreichung-belege). Lesen und Schreiben
// darf nur die Meisterin – das erzwingen RLS und Storage-Regeln am Server
// (ist_meisterin()). Dieses Skript ist nur die Bedienung.
//
// Der Wettbewerbs-Check ist keine Jury-Simulation: Er zeigt die Leitfragen
// des Wettbewerbs und nüchterne Auffälligkeiten im Text (leer, sehr knapp,
// allgemeine Wörter, kein Beispiel, kein zugeordneter Beleg). Die Einschätzung
// „klar / teilweise klar / zu allgemein“ und die Hinweise schreibt die
// Meisterin selbst. Keine KI, nichts verlässt die eigene Datenbank – mit einer
// Ausnahme im Pitch-Reiter: „Jury-Blick mit KI“ schickt auf Knopfdruck den
// Pitch-Text und die Titel der Belege über den eigenen Proxy an die KI.
//
// Reiter „2-Minuten-Pitch“ (supabase/20261128_einreichungen_pitch.sql, Spalte
// pitch): baut aus der eigenen Einreichung einen Pitch in fünf Teilen (Hook,
// Problem, Lösung, Impact, Abschluss) für drei Jurys (Staatspreis, Mercur
// Digitalisierung, Mercur Kreativität), 2 Minuten oder 60 Sekunden – als
// Sprechtext, Video-Drehbuch oder schriftliche Kurzfassung – mit Zeitmessung,
// Probe mit Stoppuhr, Hinweisen (z. B. Zahl ohne Beleg) und Jury-Stresstest.
// Er erfindet nichts: Bausteine kommen nur aus Einreichung und Belegen, die
// Entwürfe nennen nur, was die App kann, Belege kommen in [Platzhalter].
// Dazu Hilfen (Als Nächstes, Hinweise Satz für Satz, Beispiele, geführter
// Modus), ein Bewertungsbogen je Jury, Bewertung nach der Probe und auf
// Knopfdruck ein „Jury-Blick“ der KI. Dessen Vorschlag zur schwächsten Stelle
// lässt sich auf Knopfdruck (mit Rückfrage, rückgängig machbar) in den Pitch
// übernehmen; das Video-Drehbuch zeigt, wo die Stelle liegt und was vor dem
// Dreh noch offen ist (Bild, Platzhalter, Zahl ohne Beleg).
//
// Reiter „Kurzbeschreibung“ (supabase/20261130_einreichungen_kurz.sql, Spalte
// kurz): eine Seite über das Angebot für vier Empfänger – WKO-Lehrlingsförderung,
// waff, Salons (Kundinnen) oder Investoren/Sponsoren. Feste Fragen (Zielgruppe,
// Lernziele, Umfang, Nachweis, Preis …), jeder Empfänger bekommt die Teile, die
// er liest, in seiner Reihenfolge. Bausteine nur aus der eigenen Einreichung,
// keine KI. Förderung darf erst in den Text, wenn sie schriftlich bestätigt ist.
//
// Braucht aus lernquiz.html: sb, ISTMEISTERIN, escHtml, zeige, ladeDashboard, MB_BEREICH.
(function () {
  var BUCKET = 'einreichung-belege';
  var MAX_PX = 1800;

  var WETTBEWERBE = {
    staatspreis: {
      name: 'Staatspreis',
      fragen: {
        ausgangslage: ['Welches konkrete Ausbildungsproblem oder welcher Bedarf war im Alltag da?',
                       'Woran wurde sichtbar, dass hier etwas fehlt oder besser gehen muss?'],
        loesung:      ['Was genau wurde eingeführt oder verändert?',
                       'Wie läuft das im Ausbildungsalltag konkret ab?'],
        wirkung:      ['Was lernen Lehrlinge dadurch besser, sicherer oder selbstständiger?',
                       'Welche Veränderung ist im Verhalten, Verständnis oder Arbeitsalltag erkennbar?'],
        belege:       ['Welche Beispiele, Beobachtungen, Aussagen, Screenshots oder Dokumentationen zeigen diese Wirkung?',
                       'Was macht sichtbar, dass das gelebte Praxis ist und nicht nur eine gute Idee?'],
        luecken:      ['Wo ist die Wirkung noch zu allgemein beschrieben?',
                       'Was ist noch nicht glaubwürdig genug belegt?',
                       'Was müsste geschärft werden, damit andere Betriebe den Ansatz verstehen und ernst nehmen?']
      }
    },
    // Kein Wettbewerb: ein Vorhaben, die Academy als förderbaren Lehrgang
    // anzubieten (WKO-Lehrlingsförderung, waff). Gleiche fünf Abschnitte,
    // Leitfragen aus Sicht einer Förderstelle.
    foerderung: {
      name: 'Förderung & Angebot',
      fragen: {
        ausgangslage: ['Welchen Bedarf haben Lehrbetriebe und Lehrlinge, den es heute nicht gut abgedeckt gibt?',
                       'Warum reicht das, was es heute gibt (Berufsschule, Kurse), dafür nicht aus?'],
        loesung:      ['Was genau wird angeboten: Inhalte, Umfang in Stunden, Lernform?',
                       'Wie wird die Teilnahme nachgewiesen (Lernzeit, Teilnahmebestätigung)?'],
        wirkung:      ['Was können die Lehrlinge danach, was sie vorher nicht konnten?',
                       'Was hat ein Lehrbetrieb davon, auch über die Lehrabschlussprüfung hinaus?'],
        belege:       ['Welche Ergebnisse aus dem eigenen Salon zeigen, dass es wirkt?',
                       'Welche Rückmeldungen, Zahlen oder Bestätigungen gibt es schon?'],
        luecken:      ['Welche Voraussetzungen der Förderstelle sind noch offen (Zertifizierung, Bildungsträger, Präsenzanteil)?',
                       'Welche Fragen müssen WKO oder waff noch beantworten?']
      }
    },
    mercur: {
      name: 'Mercur Innovationspreis',
      fragen: {
        ausgangslage: ['Welches konkrete betriebliche Problem oder welcher Engpass war da?',
                       'Warum war das relevant genug, um dafür eine neue Lösung zu entwickeln?'],
        loesung:      ['Was genau ist die Innovation?',
                       'Wie funktioniert die Lösung im Alltag konkret?'],
        wirkung:      ['Was verbessert sich dadurch im Betrieb?',
                       'Wo entsteht klar beobachtbarer Nutzen bei Struktur, Zeit, Qualität, Ausbildung oder Zusammenarbeit?'],
        belege:       ['Welche Anwendungsfälle, Screenshots, Rückmeldungen, Tests oder Praxisbeispiele zeigen, dass die Lösung funktioniert?',
                       'Was zeigt, dass das mehr ist als ein internes Bastelprojekt?'],
        luecken:      ['Wo ist der Innovationskern noch nicht klar genug?',
                       'Wo wird Nutzen behauptet, aber noch nicht gezeigt?',
                       'Was fehlt, damit die Relevanz auch für Außenstehende sofort verständlich wird?']
      }
    },
    // Best-Practice Award der EAKON (Europäische Ausbildungskonferenz):
    // ein Ausbildungsprojekt, schriftlich im Formular beschrieben (Ziel/
    // Beweggrund, Ablauf & Umsetzung …), Fotos optional. Zuerst bewertet eine
    // Jury aus Lehrlingen, im Finale auf der EAKON stimmt das Publikum live ab.
    bestpractice: {
      name: 'Best-Practice Award (EAKON)',
      fragen: {
        ausgangslage: ['Was ist das Ziel des Projekts, was war der Beweggrund für die Maßnahme?',
                       'Welches konkrete Problem in der Ausbildung war vorher da?'],
        loesung:      ['Wie läuft das Projekt ab, wie wurde es Schritt für Schritt umgesetzt?',
                       'Wer macht was, wann und wie oft – im Ausbildungsalltag?'],
        wirkung:      ['Was hat sich für Lehrlinge, Ausbildung und Betrieb verändert?',
                       'Welche Herausforderungen gab es, und was habt ihr daraus gelernt?'],
        belege:       ['Welches Feedback gibt es von Lehrling(en) und Ausbilder*innen?',
                       'Welche Beispiele, Fotos oder Zahlen zeigen, dass es wirkt? (Fotos kann man beim Formular optional hochladen.)'],
        luecken:      ['Zuerst bewertet eine Jury aus Lehrlingen: Versteht ein Lehrling sofort, was das Projekt ist und was es ihm bringt?',
                       'Was ist noch zu allgemein oder nicht belegt?',
                       'Passt jedes Feld in das Zeichenlimit des Formulars? Welche Felder sind noch leer?']
      }
    }
  };
  var ABSCHNITTE = [['ausgangslage', 'Ausgangslage'], ['loesung', 'Lösung'], ['wirkung', 'Wirkung'], ['belege', 'Belege'], ['luecken', 'Offene Lücken']];
  var ABSCHNITT_NAME = {ausgangslage: 'Ausgangslage', loesung: 'Lösung', wirkung: 'Wirkung', belege: 'Belege', luecken: 'Offene Lücken', allgemein: 'allgemein'};
  var ARTEN = [['beobachtung', 'Beobachtung'], ['aussage', 'Aussage / Rückmeldung'], ['beispiel', 'Praxisbeispiel / Anwendungsfall'],
               ['zahl', 'Zahl / Vorher–Nachher'], ['screenshot', 'Screenshot / Foto'], ['dokument', 'Dokumentation / Test']];
  var ART_NAME = {}; ARTEN.forEach(function (a) { ART_NAME[a[0]] = a[1]; });
  // Farben nur aus dem vorhandenen Meisterin-Bereich (grün / gold / rot / Rahmen)
  var STUFEN = [['klar', 'klar', '#5B8A4A'], ['teilweise', 'teilweise klar', '#C4A830'], ['allgemein', 'zu allgemein', '#C44030']];
  var STUFE = {}; STUFEN.forEach(function (s) { STUFE[s[0]] = s; });

  var ER = {liste: [], akt: null, belege: [], bilder: {}, tab: 'text', geaendert: false, beleg: null};

  function $(id) { return document.getElementById(id); }
  function esc(t) { return escHtml(t); }
  function heuteISO() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function datumDE(iso) { var p = String(iso || '').slice(0, 10).split('-'); return p.length === 3 ? (+p[2]) + '.' + (+p[1]) + '.' + p[0] : ''; }
  function tageBis(iso) {
    if (!iso) return null;
    var a = new Date(heuteISO() + 'T12:00:00'), b = new Date(String(iso).slice(0, 10) + 'T12:00:00');
    return Math.round((b - a) / 86400000);
  }
  function deadlineText(iso) {
    var t = tageBis(iso);
    if (t === null) return 'Deadline offen';
    if (t < 0) return 'Deadline ' + datumDE(iso) + ' (vorbei)';
    if (t === 0) return 'Deadline heute';
    return 'Deadline ' + datumDE(iso) + ' · noch ' + t + (t === 1 ? ' Tag' : ' Tage');
  }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }
  function pruefung(e) {
    var p = e && e.pruefung && typeof e.pruefung === 'object' ? e.pruefung : {};
    if (!p.abschnitte || typeof p.abschnitte !== 'object') p.abschnitte = {};
    if (!Array.isArray(p.schwaechen)) p.schwaechen = [];
    ABSCHNITTE.forEach(function (a) { if (!p.abschnitte[a[0]]) p.abschnitte[a[0]] = {stufe: '', tragfaehig: '', unklar: '', unbelegt: ''}; });
    while (p.schwaechen.length < 3) p.schwaechen.push('');
    return p;
  }
  function fragenListe(fr) { return '<ul class="ber-meth" style="margin:0 0 8px">' + fr.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul>'; }

  // ── Laden ─────────────────────────────────────────────────────────
  async function zeigeEinreichungen() {
    if (!ISTMEISTERIN) return;
    if (!$('s-einreichungen').classList.contains('aktiv')) zeige('s-einreichungen');
    ER.akt = null; ER.geaendert = false;
    var box = $('er-inhalt'); box.innerHTML = '<div class="laden">Wird geladen…</div>';
    var r;
    try { r = await sb.from('einreichungen').select('*').order('deadline', {ascending: true, nullsFirst: false}); } catch (e) { r = {error: e}; }
    if (r.error) { box.innerHTML = '<p class="mb-sub">Die Einreichungen brauchen noch die Datenbank-Änderung (supabase/20261122_einreichungen.sql im Supabase SQL-Editor ausführen).</p>'; return; }
    ER.liste = r.data || [];
    var zahl = {};
    try {
      var b = await sb.from('einreichung_belege').select('einreichung_id');
      (b.data || []).forEach(function (x) { zahl[x.einreichung_id] = (zahl[x.einreichung_id] || 0) + 1; });
    } catch (e) { /* nur die Anzahl */ }
    listeZeigen(zahl);
  }

  function listeZeigen(zahl) {
    var box = $('er-inhalt');
    var h = '';
    if (!ER.liste.length) h += '<p class="mb-sub">Noch keine Einreichung. Leg eine pro Vorhaben an – z. B. eine für den Staatspreis und eine für den Mercur Innovationspreis.</p>';
    ER.liste.forEach(function (e) {
      var p = pruefung(e), w = WETTBEWERBE[e.wettbewerb] || {name: e.wettbewerb};
      var eingeschaetzt = ABSCHNITTE.filter(function (a) { return p.abschnitte[a[0]].stufe; }).length;
      var allg = ABSCHNITTE.filter(function (a) { return p.abschnitte[a[0]].stufe === 'allgemein'; }).length;
      var t = tageBis(e.deadline);
      h += '<div class="tb-e' + (eingeschaetzt === 5 && !allg ? ' ok' : '') + '">' +
        '<div class="tb-k"><span><b>' + esc(w.name) + '</b></span><span' + (t !== null && t >= 0 && t <= 14 ? ' style="color:#C44030;font-weight:600"' : '') + '>' + esc(deadlineText(e.deadline)) + '</span></div>' +
        '<div class="tb-w">' + esc(e.titel) + '</div>' +
        (e.kernbotschaft ? '<div class="tb-d">' + esc(e.kernbotschaft) + '</div>' : '<div class="tb-d">Noch keine Kernbotschaft.</div>') +
        '<div class="tb-d" style="margin-top:4px">' + (zahl[e.id] || 0) + (zahl[e.id] === 1 ? ' Beleg' : ' Belege') + ' · Check: ' + eingeschaetzt + ' von 5 Abschnitten eingeschätzt' + (allg ? ', ' + allg + ' zu allgemein' : '') + '</div>' +
        '<div class="tb-knoepfe"><button class="tb-los" data-er-auf="' + esc(e.id) + '">Öffnen</button>' +
        '<button class="tb-edit" data-er-check="' + esc(e.id) + '">Wettbewerbs-Check</button>' +
        '<button class="tb-edit" data-er-pitch="' + esc(e.id) + '">2-Minuten-Pitch</button>' +
        '<button class="tb-edit" data-er-kurz="' + esc(e.id) + '">Kurzbeschreibung</button></div></div>';
    });
    h += '<button class="mb-neu" id="er-neu">+ Neue Einreichung</button><div id="er-neu-form" hidden></div>';
    box.innerHTML = h;
    box.querySelectorAll('[data-er-auf]').forEach(function (b) { b.onclick = function () { oeffnen(b.dataset.erAuf, 'text'); }; });
    box.querySelectorAll('[data-er-check]').forEach(function (b) { b.onclick = function () { oeffnen(b.dataset.erCheck, 'check'); }; });
    box.querySelectorAll('[data-er-pitch]').forEach(function (b) { b.onclick = function () { oeffnen(b.dataset.erPitch, 'pitch'); }; });
    box.querySelectorAll('[data-er-kurz]').forEach(function (b) { b.onclick = function () { oeffnen(b.dataset.erKurz, 'kurz'); }; });
    $('er-neu').onclick = neuForm;
  }

  function neuForm() {
    var f = $('er-neu-form'); f.hidden = false; $('er-neu').hidden = true;
    f.innerHTML = '<div class="paz-karte">' +
      '<label class="pte-l" for="er-n-titel">Titel</label><input id="er-n-titel" maxlength="160" placeholder="z. B. Great Hair Day Academy – Einreichung Staatspreis">' +
      '<label class="pte-l" for="er-n-wb">Wettbewerb</label><select id="er-n-wb">' +
        Object.keys(WETTBEWERBE).map(function (k) { return '<option value="' + k + '">' + esc(WETTBEWERBE[k].name) + '</option>'; }).join('') + '</select>' +
      '<label class="pte-l" for="er-n-dl">Deadline <span>(optional)</span></label><input type="date" id="er-n-dl">' +
      '<div id="er-n-fehler" class="pte-fehler"></div>' +
      '<button class="btn btn-g" id="er-n-ok" style="margin-top:10px">Anlegen</button><button class="mb-abm" id="er-n-abbr" style="width:100%">Abbrechen</button></div>';
    $('er-n-titel').focus();
    $('er-n-abbr').onclick = function () { f.hidden = true; f.innerHTML = ''; $('er-neu').hidden = false; };
    $('er-n-ok').onclick = async function () {
      var titel = $('er-n-titel').value.trim().slice(0, 160);
      if (!titel) { $('er-n-fehler').textContent = 'Bitte einen Titel eingeben.'; return; }
      this.disabled = true;
      var r = await sb.from('einreichungen').insert({titel: titel, wettbewerb: $('er-n-wb').value, deadline: $('er-n-dl').value || null}).select('*').single();
      if (r.error) { this.disabled = false; $('er-n-fehler').textContent = 'Konnte nicht angelegt werden: ' + r.error.message; return; }
      ER.liste.push(r.data);
      oeffnen(r.data.id, 'text');
    };
  }

  // ── Einreichung öffnen ────────────────────────────────────────────
  async function oeffnen(id, tab) {
    var e = ER.liste.filter(function (x) { return String(x.id) === String(id); })[0];
    if (!e) return;
    ER.akt = JSON.parse(JSON.stringify(e)); ER.akt.pruefung = pruefung(ER.akt); pitchNorm(ER.akt); kurzNorm(ER.akt);
    ER.tab = tab || 'text'; ER.geaendert = false; ER.beleg = null;
    var box = $('er-inhalt'); box.innerHTML = '<div class="laden">Wird geladen…</div>';
    window.scrollTo(0, 0);
    await belegeLaden();
    detailZeigen();
  }

  async function belegeLaden() {
    var r = await sb.from('einreichung_belege').select('*').eq('einreichung_id', ER.akt.id).order('erstellt_am', {ascending: true});
    ER.belege = r.error ? [] : (r.data || []);
    ER.bilder = {};
    var pfade = ER.belege.filter(function (b) { return b.bild_pfad; }).map(function (b) { return b.bild_pfad; });
    if (pfade.length) {
      try {
        var s = await sb.storage.from(BUCKET).createSignedUrls(pfade, 3600);
        (s.data || []).forEach(function (x) { if (x.signedUrl) ER.bilder[x.path] = x.signedUrl; });
      } catch (err) { /* Bilder fehlen dann nur in der Anzeige */ }
    }
  }

  function detailZeigen() {
    var e = ER.akt, w = WETTBEWERBE[e.wettbewerb] || WETTBEWERBE.staatspreis;
    var h = '<button class="mb-zurueck" id="er-zur-liste">← Alle Einreichungen</button>' +
      '<div class="tb-k" style="margin-bottom:2px"><span><b>' + esc(w.name) + '</b></span><span>' + esc(deadlineText(e.deadline)) + '</span></div>' +
      '<div class="tb-w" style="font-size:17px;margin-bottom:10px">' + esc(e.titel) + '</div>' +
      '<div class="tb-filter" role="tablist">' +
        '<button data-er-tab="text" aria-pressed="' + (ER.tab === 'text') + '">Einreichung</button>' +
        '<button data-er-tab="check" aria-pressed="' + (ER.tab === 'check') + '">Wettbewerbs-Check</button>' +
        '<button data-er-tab="pitch" aria-pressed="' + (ER.tab === 'pitch') + '">2-Minuten-Pitch</button>' +
        '<button data-er-tab="kurz" aria-pressed="' + (ER.tab === 'kurz') + '">Kurzbeschreibung</button></div>' +
      '<div id="er-tab"></div>';
    $('er-inhalt').innerHTML = h;
    $('er-zur-liste').onclick = async function () { if (await verlassenOk()) zeigeEinreichungen(); };
    document.querySelectorAll('[data-er-tab]').forEach(function (b) {
      b.onclick = async function () {
        if (b.dataset.erTab === ER.tab) return;
        if (ER.geaendert && !(await speichern())) return;
        ER.tab = b.dataset.erTab; detailZeigen();
      };
    });
    if (ER.tab === 'check') checkZeigen(); else if (ER.tab === 'pitch') pitchZeigen(); else if (ER.tab === 'kurz') kurzZeigen(); else textZeigen();
  }

  // Ungespeicherte Änderungen: beim Verlassen speichern oder verwerfen
  async function verlassenOk() {
    if (!ER.akt || !ER.geaendert) return true;
    if (confirm('Änderungen speichern, bevor du weitergehst?\n\nOK = speichern · Abbrechen = verwerfen')) return await speichern();
    ER.geaendert = false; return true;
  }

  // ── Tab „Einreichung“: Kopfdaten, fünf Abschnitte ─────────────────
  function textFeld(key, name, fr, wert) {
    return '<div class="paz-karte"><div class="lab">' + esc(name) + '</div>' + fragenListe(fr) +
      '<textarea id="er-f-' + key + '" data-er-feld="' + key + '" rows="7" maxlength="8000">' + esc(wert) + '</textarea></div>';
  }
  function textZeigen() {
    var e = ER.akt, w = WETTBEWERBE[e.wettbewerb] || WETTBEWERBE.staatspreis;
    var h = '<div class="paz-karte"><div class="lab">Kopfdaten</div>' +
      '<label class="pte-l" for="er-f-titel">Titel</label><input id="er-f-titel" data-er-feld="titel" maxlength="160" value="' + esc(e.titel) + '" style="margin-bottom:0">' +
      '<label class="pte-l" for="er-f-wettbewerb">Wettbewerb</label><select id="er-f-wettbewerb" data-er-feld="wettbewerb" style="margin-bottom:0">' +
        Object.keys(WETTBEWERBE).map(function (k) { return '<option value="' + k + '"' + (e.wettbewerb === k ? ' selected' : '') + '>' + esc(WETTBEWERBE[k].name) + '</option>'; }).join('') + '</select>' +
      '<label class="pte-l" for="er-f-deadline">Deadline</label><input type="date" id="er-f-deadline" data-er-feld="deadline" value="' + esc(e.deadline || '') + '" style="margin-bottom:0">' +
      '<label class="pte-l" for="er-f-kernbotschaft">Kernbotschaft <span>(ein Satz)</span></label><textarea id="er-f-kernbotschaft" data-er-feld="kernbotschaft" rows="2" maxlength="400">' + esc(e.kernbotschaft) + '</textarea>' +
      '<label class="pte-l" for="er-f-anforderungen">Was verlangt dieser Wettbewerb ausdrücklich?</label><textarea id="er-f-anforderungen" data-er-feld="anforderungen" rows="4" maxlength="4000" placeholder="Kriterien und Vorgaben aus der Ausschreibung, möglichst wörtlich">' + esc(e.anforderungen) + '</textarea></div>';
    h += textFeld('ausgangslage', 'Ausgangslage', w.fragen.ausgangslage, e.ausgangslage);
    h += textFeld('loesung', 'Lösung', w.fragen.loesung, e.loesung);
    h += textFeld('wirkung', 'Wirkung', w.fragen.wirkung, e.wirkung);
    h += '<div class="paz-karte" id="er-belege-karte"><div class="lab">Belege</div>' + fragenListe(w.fragen.belege) + '<div id="er-belege"></div></div>';
    h += textFeld('luecken', 'Offene Lücken', w.fragen.luecken, e.luecken);
    h += '<div id="er-fehler" class="pte-fehler" aria-live="polite"></div>' +
      '<button class="btn btn-g" id="er-speichern" style="margin-top:6px">Speichern</button>' +
      '<div class="tb-knoepfe" style="justify-content:flex-end;margin-bottom:20px"><button class="tb-edit" id="er-loeschen">Einreichung löschen</button></div>';
    $('er-tab').innerHTML = h;
    $('er-tab').querySelectorAll('[data-er-feld]').forEach(function (el) {
      el.addEventListener('input', function () { ER.geaendert = true; });
      el.addEventListener('change', function () { ER.geaendert = true; });
    });
    $('er-speichern').onclick = async function () {
      this.disabled = true;
      var ok = await speichern();
      this.disabled = false;
      if (ok) { this.textContent = '✓ Gespeichert'; var b = this; setTimeout(function () { b.textContent = 'Speichern'; }, 1800); }
    };
    $('er-loeschen').onclick = loeschen;
    belegeZeigen();
  }

  function felderLesen() {
    var e = ER.akt;
    function w(id) { var el = $(id); return el ? el.value : null; }
    if ($('er-f-titel')) {
      var t = w('er-f-titel').trim().slice(0, 160); if (t) e.titel = t;
      e.wettbewerb = w('er-f-wettbewerb');
      e.deadline = w('er-f-deadline') || null;
      e.kernbotschaft = w('er-f-kernbotschaft').trim().slice(0, 400);
      e.anforderungen = w('er-f-anforderungen').slice(0, 4000);
      ['ausgangslage', 'loesung', 'wirkung', 'luecken'].forEach(function (k) { e[k] = w('er-f-' + k).slice(0, 8000); });
    }
    if ($('er-c-ausgangslage-tragfaehig')) {
      var p = e.pruefung;
      ABSCHNITTE.forEach(function (a) {
        ['tragfaehig', 'unklar', 'unbelegt'].forEach(function (f) { p.abschnitte[a[0]][f] = w('er-c-' + a[0] + '-' + f).slice(0, 1000); });
      });
      p.schwaechen = [0, 1, 2].map(function (i) { return w('er-c-s' + i).trim().slice(0, 400); });
    }
    if ($('er-p-hook') && e.pitch) {
      var v = version(), pm = e.pitch.modus;
      PITCH_TEILE.forEach(function (t) {
        v.teile[t.key].text = w('er-p-' + t.key).slice(0, 1200);
        v.teile[t.key].bild = w('er-p-' + t.key + '-bild').slice(0, 200);
      });
      v.merksatz = w('er-p-merksatz').trim().slice(0, 300);
      FRAGEN[pm].forEach(function (q, i) { if ($('er-p-a' + i)) e.pitch.antworten[pm][i] = w('er-p-a' + i).slice(0, 600); });
    }
    if ($('er-k-kursname') && e.kurz) {
      KURZ_FELDER.forEach(function (f) { if ($('er-k-' + f.key)) e.kurz.felder[f.key] = w('er-k-' + f.key).slice(0, f.max); });
      if ($('er-k-bestaetigt')) e.kurz.bestaetigt = $('er-k-bestaetigt').checked;
      if ($('er-k-anschreiben')) e.kurz.anschreiben[e.kurz.empfaenger] = w('er-k-anschreiben').slice(0, 4000);
    }
  }

  async function speichern() {
    felderLesen();
    var e = ER.akt, f = $('er-fehler');
    if (f) f.textContent = '';
    var r = await sb.from('einreichungen').update(Object.assign({
      titel: e.titel, wettbewerb: e.wettbewerb, deadline: e.deadline, kernbotschaft: e.kernbotschaft,
      anforderungen: e.anforderungen, ausgangslage: e.ausgangslage, loesung: e.loesung, wirkung: e.wirkung,
      luecken: e.luecken, pruefung: e.pruefung
    }, e.pitch ? {pitch: e.pitch} : {}, e.kurz ? {kurz: e.kurz} : {})).eq('id', e.id).select('*').single();
    if (r.error) {
      var m = 'Konnte nicht gespeichert werden: ' + r.error.message;
      if (f) f.textContent = m; else alert(m);
      return false;
    }
    ER.geaendert = false;
    var neu = r.data; neu.pruefung = pruefung(neu); pitchNorm(neu); kurzNorm(neu);
    ER.liste = ER.liste.map(function (x) { return String(x.id) === String(neu.id) ? neu : x; });
    ER.akt = JSON.parse(JSON.stringify(neu)); ER.akt.pruefung = pruefung(ER.akt); pitchNorm(ER.akt); kurzNorm(ER.akt);
    return true;
  }

  async function loeschen() {
    var e = ER.akt;
    if (!confirm('„' + e.titel + '“ mit allen ' + ER.belege.length + ' Belegen endgültig löschen?')) return;
    var pfade = ER.belege.filter(function (b) { return b.bild_pfad; }).map(function (b) { return b.bild_pfad; });
    if (pfade.length) {
      var s = await sb.storage.from(BUCKET).remove(pfade);
      if (s.error) { alert('Bilder konnten nicht gelöscht werden: ' + s.error.message); return; }
    }
    var b = await sb.from('einreichung_belege').delete().eq('einreichung_id', e.id);
    if (b.error) { alert('Belege konnten nicht gelöscht werden: ' + b.error.message); return; }
    var r = await sb.from('einreichungen').delete().eq('id', e.id);
    if (r.error) { alert('Konnte nicht gelöscht werden: ' + r.error.message); return; }
    ER.geaendert = false;
    zeigeEinreichungen();
  }

  // ── Belege ────────────────────────────────────────────────────────
  function belegeZeigen() {
    var box = $('er-belege'); if (!box) return;
    var h = '';
    if (!ER.belege.length) h += '<p class="tb-d" style="margin-bottom:8px">Noch keine Belege. Sammle hier direkt das Material: Beobachtungen, Aussagen, Beispiele, Zahlen, Screenshots.</p>';
    ER.belege.forEach(function (b) {
      var url = b.bild_pfad && ER.bilder[b.bild_pfad];
      h += '<div class="tb-e' + (b.abschnitt === 'wirkung' ? ' ok' : '') + '">' +
        '<div class="tb-k"><span>' + esc(ART_NAME[b.art] || b.art) + ' · zu <b>' + esc(ABSCHNITT_NAME[b.abschnitt] || b.abschnitt) + '</b></span><span>' + esc(datumDE(b.datum)) + '</span></div>' +
        '<div class="tb-w">' + esc(b.titel) + '</div>' +
        (b.inhalt ? '<div class="tb-d" style="white-space:pre-line">' + esc(b.inhalt) + '</div>' : '') +
        (b.quelle ? '<div class="tb-d" style="margin-top:4px">Quelle: ' + esc(b.quelle) + '</div>' : '') +
        (url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener"><img src="' + esc(url) + '" alt="' + esc(b.titel) + '" style="display:block;max-width:100%;max-height:220px;border-radius:8px;margin-top:8px"></a>' :
               (b.bild_pfad ? '<div class="tb-d" style="margin-top:4px">Bild gespeichert (gerade nicht ladbar)</div>' : '')) +
        '<div class="tb-knoepfe"><button class="tb-edit" data-erb-edit="' + esc(b.id) + '">Bearbeiten</button><button class="tb-edit" data-erb-weg="' + esc(b.id) + '">Löschen</button></div></div>';
    });
    h += '<button class="mb-neu" id="erb-neu">+ Beleg hinzufügen</button><div id="erb-form" hidden></div>';
    box.innerHTML = h;
    $('erb-neu').onclick = function () { belegForm(null); };
    box.querySelectorAll('[data-erb-edit]').forEach(function (x) { x.onclick = function () { belegForm(ER.belege.filter(function (b) { return String(b.id) === x.dataset.erbEdit; })[0]); }; });
    box.querySelectorAll('[data-erb-weg]').forEach(function (x) { x.onclick = function () { belegLoeschen(ER.belege.filter(function (b) { return String(b.id) === x.dataset.erbWeg; })[0]); }; });
  }

  function belegForm(b) {
    var f = $('erb-form'); f.hidden = false; $('erb-neu').hidden = true;
    var sel = function (liste, wert) { return liste.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === wert ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); };
    f.innerHTML = '<div class="tb-e" style="border-left-color:#896C32">' +
      '<p class="mb-sub" style="margin:0 0 6px">Ohne Namen von Lehrlingen oder Kundinnen. Zitate von Lehrlingen nur, wenn sie es erlaubt haben.</p>' +
      '<label class="pte-l" for="erb-art">Art</label><select id="erb-art" style="margin-bottom:0">' + sel(ARTEN, b ? b.art : 'beobachtung') + '</select>' +
      '<label class="pte-l" for="erb-abschnitt">Belegt</label><select id="erb-abschnitt" style="margin-bottom:0">' +
        sel([['wirkung', 'Wirkung'], ['loesung', 'Lösung'], ['ausgangslage', 'Ausgangslage'], ['allgemein', 'allgemein']], b ? b.abschnitt : 'wirkung') + '</select>' +
      '<label class="pte-l" for="erb-titel">Kurz: Was zeigt dieser Beleg?</label><input id="erb-titel" maxlength="160" style="margin-bottom:0" placeholder="z. B. Lehrling mischt Rezeptur jetzt ohne Nachfragen" value="' + esc(b ? b.titel : '') + '">' +
      '<label class="pte-l" for="erb-inhalt">Inhalt</label><textarea id="erb-inhalt" rows="4" maxlength="4000" placeholder="Was genau beobachtet, gesagt, gemessen? Wann, wie oft, vorher – nachher?">' + esc(b ? b.inhalt : '') + '</textarea>' +
      '<div class="pte-zeile"><div><label class="pte-l" for="erb-datum">Datum</label><input type="date" id="erb-datum" style="margin-bottom:0" value="' + esc(b && b.datum ? b.datum : '') + '"></div>' +
      '<div><label class="pte-l" for="erb-quelle">Quelle <span>(ohne Namen)</span></label><input id="erb-quelle" maxlength="200" style="margin-bottom:0" placeholder="z. B. Lehrling 2. Lj., Rückmeldung" value="' + esc(b ? b.quelle : '') + '"></div></div>' +
      '<label class="pte-l" for="erb-bild">' + (b && b.bild_pfad ? 'Bild ersetzen' : 'Bild <span>(optional, z. B. Screenshot)</span>') + '</label><input type="file" id="erb-bild" accept="image/*" style="margin-bottom:0">' +
      (b && b.bild_pfad ? '<label class="ber-anon" style="margin:8px 0 0"><input type="checkbox" id="erb-bild-weg"><span>Bild entfernen</span></label>' : '') +
      '<div id="erb-fehler" class="pte-fehler"></div>' +
      '<button class="btn btn-g" id="erb-ok" style="margin-top:10px">' + (b ? 'Beleg speichern' : 'Beleg hinzufügen') + '</button><button class="mb-abm" id="erb-abbr" style="width:100%">Abbrechen</button></div>';
    f.scrollIntoView({behavior: 'smooth', block: 'start'});
    $('erb-abbr').onclick = function () { f.hidden = true; f.innerHTML = ''; $('erb-neu').hidden = false; };
    $('erb-ok').onclick = async function () {
      var fe = $('erb-fehler'); fe.textContent = '';
      var datei = $('erb-bild').files && $('erb-bild').files[0];
      var weg = $('erb-bild-weg') && $('erb-bild-weg').checked;
      var zeile = {
        art: $('erb-art').value, abschnitt: $('erb-abschnitt').value,
        titel: $('erb-titel').value.trim().slice(0, 160), inhalt: $('erb-inhalt').value.trim().slice(0, 4000),
        datum: $('erb-datum').value || null, quelle: $('erb-quelle').value.trim().slice(0, 200)
      };
      if (!zeile.titel) { fe.textContent = 'Bitte kurz eintragen, was dieser Beleg zeigt.'; return; }
      if (!zeile.inhalt && !datei && !(b && b.bild_pfad && !weg)) { fe.textContent = 'Bitte den Inhalt beschreiben oder ein Bild anhängen.'; return; }
      var knopf = this; knopf.disabled = true; knopf.textContent = 'Wird gespeichert…';
      try {
        var id = b ? b.id : uuid(), pfad = ER.akt.id + '/' + id + '.jpg';
        var blob = datei ? await verkleinern(datei) : null;
        if (b && b.bild_pfad && weg && !datei) {
          var s = await sb.storage.from(BUCKET).remove([b.bild_pfad]);
          if (s.error) throw s.error;
          zeile.bild_pfad = null;
        }
        if (blob) zeile.bild_pfad = pfad;   // Zeile zuerst: die Storage-Regel verlangt sie
        var r = b ? await sb.from('einreichung_belege').update(zeile).eq('id', id)
                  : await sb.from('einreichung_belege').insert(Object.assign({id: id, einreichung_id: ER.akt.id}, zeile));
        if (r.error) throw r.error;
        if (blob) {
          var u = await sb.storage.from(BUCKET).upload(pfad, blob, {contentType: 'image/jpeg', upsert: true});
          if (u.error) {
            if (!(b && b.bild_pfad)) await sb.from('einreichung_belege').update({bild_pfad: null}).eq('id', id);
            throw new Error('Beleg gespeichert, aber das Bild konnte nicht hochgeladen werden (' + u.error.message + ').');
          }
        }
      } catch (err) {
        knopf.disabled = false; knopf.textContent = b ? 'Beleg speichern' : 'Beleg hinzufügen';
        fe.textContent = (err && err.message) || String(err);
        await belegeLaden();
        return;
      }
      await belegeLaden();
      belegeZeigen();
    };
  }

  async function belegLoeschen(b) {
    if (!b || !confirm('Diesen Beleg löschen?')) return;
    if (b.bild_pfad) {
      var s = await sb.storage.from(BUCKET).remove([b.bild_pfad]);
      if (s.error) { alert('Bild konnte nicht gelöscht werden: ' + s.error.message); return; }
    }
    var r = await sb.from('einreichung_belege').delete().eq('id', b.id);
    if (r.error) { alert('Konnte nicht gelöscht werden: ' + r.error.message); return; }
    await belegeLaden();
    belegeZeigen();
  }

  // Bilder vor dem Hochladen verkleinern und neu als JPEG speichern – dabei
  // fallen die Bild-Metadaten weg (z. B. der Aufnahmeort).
  async function verkleinern(datei) {
    var bild;
    try { bild = await createImageBitmap(datei, {imageOrientation: 'from-image'}); }
    catch (e) {
      bild = await new Promise(function (ok, fehler) {
        var i = new Image(), u = URL.createObjectURL(datei);
        i.onload = function () { URL.revokeObjectURL(u); ok(i); };
        i.onerror = function () { URL.revokeObjectURL(u); fehler(new Error('Bild konnte nicht gelesen werden.')); };
        i.src = u;
      });
    }
    var w = bild.width, h = bild.height, f = Math.min(1, MAX_PX / Math.max(w, h));
    var c = document.createElement('canvas');
    c.width = Math.round(w * f); c.height = Math.round(h * f);
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(bild, 0, 0, c.width, c.height);
    if (bild.close) bild.close();
    var blob = null;
    for (var q = 0.86; q >= 0.5 && (!blob || blob.size > 1900000); q -= 0.12) {
      blob = await new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', q); });
    }
    if (!blob || blob.size > 2000000) throw new Error('Bild ist zu groß.');
    return blob;
  }

  // ── Auffälligkeiten im Text (keine Bewertung, nur Hinweise) ───────
  var ALLGEMEIN = ['besser', 'deutlich', 'deutliche', 'deutlicher', 'stark', 'stärker', 'sehr', 'enorm', 'massiv', 'wesentlich',
    'innovativ', 'innovative', 'einzigartig', 'einzigartige', 'modern', 'moderne', 'nachhaltig', 'nachhaltige', 'ganzheitlich',
    'ganzheitliche', 'optimal', 'optimiert', 'effizient', 'effizienter', 'motiviert', 'motivierter', 'erfolgreich', 'professionell',
    'spürbar', 'spürbare', 'verbessert', 'verbessern', 'steigert', 'gesteigert', 'zukunftsweisend', 'zukunftsorientiert', 'revolutionär',
    'hochwertig', 'qualitativ', 'nachweislich', 'vielfältig', 'umfassend'];
  function woerter(t) { return String(t || '').toLowerCase().match(/[a-zäöüß]+/g) || []; }
  function allgemeineWoerter(t) {
    var gef = [];
    woerter(t).forEach(function (w) { if (ALLGEMEIN.indexOf(w) >= 0 && gef.indexOf(w) < 0) gef.push(w); });
    return gef;
  }
  function hatKonkretes(t) {
    return /\d/.test(t) || /z\.\s?b\.|zum beispiel|beispiel|etwa |konkret|„|"|»/i.test(t);
  }
  function auffaelligkeiten(key) {
    var e = ER.akt, wb = e.wettbewerb, out = [];
    var belegeZu = function (a) { return ER.belege.filter(function (b) { return b.abschnitt === a; }).length; };
    if (key === 'belege') {
      var n = ER.belege.length;
      if (!n) return ['Noch keine Belege gesammelt.'];
      ['ausgangslage', 'loesung', 'wirkung'].forEach(function (a) { if (!belegeZu(a)) out.push('Kein Beleg ist der ' + ABSCHNITT_NAME[a] + ' zugeordnet.'); });
      var arten = {}; ER.belege.forEach(function (b) { arten[b.art] = (arten[b.art] || 0) + 1; });
      if (!arten.beobachtung && !arten.aussage) out.push('Keine Beobachtung und keine Aussage aus dem Alltag.');
      if (wb === 'mercur' && !arten.screenshot && !arten.zahl && !arten.dokument) out.push('Kein Screenshot, keine Zahl, kein Test – was zeigt, dass die Lösung im Betrieb funktioniert?');
      if ((wb === 'staatspreis' || wb === 'bestpractice') && !arten.beispiel && !arten.beobachtung) out.push('Kein Praxisbeispiel und keine Beobachtung – was zeigt, dass es gelebte Praxis ist?');
      var ohneDatum = ER.belege.filter(function (b) { return !b.datum; }).length;
      if (ohneDatum) out.push(ohneDatum + (ohneDatum === 1 ? ' Beleg hat' : ' Belege haben') + ' kein Datum.');
      var duenn = ER.belege.filter(function (b) { return !b.bild_pfad && String(b.inhalt || '').length < 60; }).length;
      if (duenn) out.push(duenn + (duenn === 1 ? ' Beleg ist' : ' Belege sind') + ' nur ein, zwei Stichworte, ohne Bild.');
      if (Object.keys(arten).length === 1 && n > 1) out.push('Alle Belege sind von derselben Art (' + ART_NAME[Object.keys(arten)[0]] + ').');
      return out;
    }
    var t = String(e[key] || '').trim();
    if (key === 'luecken') {
      if (!t) out.push('Noch keine Lücken notiert.');
      var leer = ['ausgangslage', 'loesung', 'wirkung'].filter(function (a) { return !String(e[a] || '').trim(); });
      if (leer.length) out.push('Noch leer: ' + leer.map(function (a) { return ABSCHNITT_NAME[a]; }).join(', ') + '.');
      return out;
    }
    if (!t) return ['Noch leer.'];
    if (t.length < 300) out.push('Noch sehr knapp (' + t.length + ' Zeichen).');
    var allg = allgemeineWoerter(t);
    if (allg.length) out.push('Allgemeine Wörter: ' + allg.slice(0, 5).map(function (w) { return '„' + w + '“'; }).join(', ') + ' – woran genau sieht man das?');
    if (!hatKonkretes(t)) out.push('Keine Zahl und kein konkretes Beispiel.');
    if (!belegeZu(key)) out.push('Kein Beleg ist diesem Abschnitt zugeordnet.');
    var tl = t.toLowerCase();
    if (key === 'wirkung' && !/vorher|früher|bisher|seit|jetzt|heute|inzwischen|nachher|statt/.test(tl)) out.push('Kein Vorher–Nachher: Was ist jetzt anders als vorher?');
    if (wb === 'staatspreis' || wb === 'bestpractice') {
      if (key === 'wirkung' && !/lehrling|auszubildend/.test(tl)) out.push('Lehrlinge kommen in der Wirkung nicht vor.');
      if (key === 'loesung' && !/täglich|wöchentlich|jede woche|jeden tag|im salon|ablauf|alltag|schritt|dienstag|montag|morgens/.test(tl)) out.push('Unklar, wie es im Ausbildungsalltag abläuft (wann, wie oft, wer macht was).');
      if (key === 'ausgangslage' && !/lehrling|ausbildung|auszubildend/.test(tl)) out.push('Das Ausbildungsproblem wird nicht beim Namen genannt.');
    }
    if (wb === 'mercur') {
      if (key === 'loesung' && !/neu|bisher|statt|anders|erstmals|unterschied|gab es nicht/.test(tl)) out.push('Der Unterschied zu bisherigen Lösungen ist nicht benannt.');
      if (key === 'ausgangslage' && !/zeit|minuten|stunden|fehler|aufwand|kosten|engpass|doppelt|verloren/.test(tl)) out.push('Der Engpass ist nicht greifbar (Zeit, Fehler, Aufwand?).');
      if (key === 'ausgangslage' && !/warum|weil|deshalb|daher|relevant/.test(tl)) out.push('Nicht gesagt, warum das Problem wichtig genug für eine neue Lösung war.');
    }
    return out;
  }
  function kopfAuffaelligkeiten() {
    var e = ER.akt, out = [], k = String(e.kernbotschaft || '').trim();
    if (!k) out.push('Kernbotschaft fehlt.');
    else {
      if ((k.match(/[.!?](\s|$)/g) || []).length > 1) out.push('Die Kernbotschaft hat mehr als einen Satz.');
      if (k.length > 220) out.push('Die Kernbotschaft ist lang (' + k.length + ' Zeichen).');
    }
    if (!String(e.anforderungen || '').trim()) out.push('Die ausdrücklichen Anforderungen des Wettbewerbs sind nicht eingetragen – ohne sie lässt sich nicht prüfen, ob die Einreichung sie trifft.');
    return out;
  }

  // ── Tab „Wettbewerbs-Check“ ───────────────────────────────────────
  function checkZeigen() {
    var e = ER.akt, w = WETTBEWERBE[e.wettbewerb] || WETTBEWERBE.staatspreis, p = e.pruefung;
    var h = '<p class="mb-sub">Kein Score, keine Jury. Unter jedem Abschnitt stehen die Fragen, die ' + esc(w.name) + ' stellt, und was im Text auffällt. Die Einschätzung triffst du.</p>';
    var kopf = kopfAuffaelligkeiten();
    if (kopf.length) h += '<div class="paz-karte"><div class="lab">Vorab: Kopfdaten</div><ul class="ber-meth" style="margin:0">' + kopf.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    ABSCHNITTE.forEach(function (a) {
      var k = a[0], c = p.abschnitte[k], st = STUFE[c.stufe], auff = auffaelligkeiten(k);
      h += '<div class="tb-e" id="er-c-' + k + '" style="border-left-color:' + (st ? st[2] : '#E4DBC5') + ';padding:14px;margin-bottom:12px">' +
        '<div class="lab">' + esc(a[1]) + '</div>' + fragenListe(w.fragen[k]) +
        '<div class="tb-mnotiz" style="margin:0 0 10px">' + (auff.length ? '<b>Auffällig im Text</b><ul class="ber-meth" style="margin:4px 0 0">' + auff.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : 'Im Text fällt nichts Formales auf. Ob es inhaltlich trägt, entscheidest du.') + '</div>' +
        '<div class="pte-l" style="margin-top:0">Einschätzung</div><div class="tb-filter" style="margin-bottom:6px">' +
          STUFEN.map(function (s) { return '<button data-er-stufe="' + k + '" data-wert="' + s[0] + '" aria-pressed="' + (c.stufe === s[0]) + '">' + esc(s[1]) + '</button>'; }).join('') + '</div>' +
        '<label class="pte-l" for="er-c-' + k + '-tragfaehig">Schon tragfähig</label><textarea id="er-c-' + k + '-tragfaehig" data-er-c rows="2" maxlength="1000">' + esc(c.tragfaehig) + '</textarea>' +
        '<label class="pte-l" for="er-c-' + k + '-unklar">Noch unklar</label><textarea id="er-c-' + k + '-unklar" data-er-c rows="2" maxlength="1000">' + esc(c.unklar) + '</textarea>' +
        '<label class="pte-l" for="er-c-' + k + '-unbelegt">Noch nicht ausreichend belegt</label><textarea id="er-c-' + k + '-unbelegt" data-er-c rows="2" maxlength="1000">' + esc(c.unbelegt) + '</textarea>' +
        '</div>';
    });
    h += '<div class="paz-karte"><div class="lab">Die drei wichtigsten Schwächen</div>' +
      '<p class="tb-d" style="margin-bottom:8px">Wo du zuerst nachschärfst.</p>' +
      [0, 1, 2].map(function (i) { return '<label class="pte-l" for="er-c-s' + i + '">' + (i + 1) + '.</label><textarea id="er-c-s' + i + '" data-er-c rows="2" maxlength="400">' + esc(p.schwaechen[i] || '') + '</textarea>'; }).join('') +
      '<div id="er-vorschlaege"></div></div>' +
      '<div id="er-fehler" class="pte-fehler" aria-live="polite"></div>' +
      '<button class="btn btn-g" id="er-c-speichern" style="margin:6px 0 20px">Check speichern</button>';
    $('er-tab').innerHTML = h;
    $('er-tab').querySelectorAll('[data-er-c]').forEach(function (el) { el.addEventListener('input', function () { ER.geaendert = true; }); });
    $('er-tab').querySelectorAll('[data-er-stufe]').forEach(function (b) {
      b.onclick = function () {
        var k = b.dataset.erStufe, c = ER.akt.pruefung.abschnitte[k];
        c.stufe = c.stufe === b.dataset.wert ? '' : b.dataset.wert;   // nochmal antippen = zurücknehmen
        ER.geaendert = true;
        document.querySelectorAll('[data-er-stufe="' + k + '"]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.wert === c.stufe)); });
        var st = STUFE[c.stufe]; $('er-c-' + k).style.borderLeftColor = st ? st[2] : '#E4DBC5';
        vorschlaegeZeigen();
      };
    });
    $('er-c-speichern').onclick = async function () {
      this.disabled = true;
      var ok = await speichern();
      this.disabled = false;
      if (ok) { this.textContent = '✓ Gespeichert'; var b = this; setTimeout(function () { b.textContent = 'Check speichern'; }, 1800); }
    };
    vorschlaegeZeigen();
  }

  // Vorschläge für die drei Schwächen: zuerst deine eigenen Einschätzungen,
  // dann was im Text fehlt. Übernehmen füllt das erste leere Feld.
  function vorschlaegeZeigen() {
    var box = $('er-vorschlaege'); if (!box) return;
    felderLesen();
    var p = ER.akt.pruefung, v = [];
    function dazu(t) { t = String(t || '').trim(); if (t && v.indexOf(t) < 0) v.push(t); }
    ABSCHNITTE.forEach(function (a) { var c = p.abschnitte[a[0]]; if (c.stufe === 'allgemein') dazu(a[1] + ': zu allgemein' + (c.unklar ? ' – ' + c.unklar : '')); });
    ABSCHNITTE.forEach(function (a) { var c = p.abschnitte[a[0]]; if (c.unbelegt) dazu(a[1] + ': nicht belegt – ' + c.unbelegt); });
    ABSCHNITTE.forEach(function (a) { var c = p.abschnitte[a[0]]; if (c.stufe === 'teilweise' && c.unklar) dazu(a[1] + ': ' + c.unklar); });
    ['wirkung', 'belege', 'loesung', 'ausgangslage'].forEach(function (k) {
      var auff = auffaelligkeiten(k)[0];
      if (auff) dazu(ABSCHNITT_NAME[k] + ': ' + auff);
    });
    kopfAuffaelligkeiten().forEach(dazu);
    var schon = p.schwaechen.map(function (s) { return String(s || '').trim(); });
    v = v.filter(function (t) { return schon.indexOf(t) < 0; }).slice(0, 6);
    if (!v.length) { box.innerHTML = ''; return; }
    box.innerHTML = '<div class="pte-l" style="margin-top:14px">Vorschläge aus dem Check</div>' +
      v.map(function (t, i) { return '<div class="tb-knoepfe" style="margin-top:4px;flex-wrap:nowrap;align-items:flex-start"><span class="tb-d" style="flex:1">' + esc(t) + '</span><button class="tb-edit" data-er-vor="' + i + '">übernehmen</button></div>'; }).join('');
    box.querySelectorAll('[data-er-vor]').forEach(function (b) {
      b.onclick = function () {
        for (var i = 0; i < 3; i++) {
          var el = $('er-c-s' + i);
          if (!el.value.trim()) { el.value = v[+b.dataset.erVor].slice(0, 400); ER.geaendert = true; vorschlaegeZeigen(); return; }
        }
        alert('Alle drei Felder sind schon ausgefüllt. Leere zuerst eines.');
      };
    });
  }

  // ── Tab „2-Minuten-Pitch“ ─────────────────────────────────────────
  // Fünf Teile (Hook, Problem, Lösung, Impact, Abschluss), wahlweise 2 Minuten
  // oder 60 Sekunden, für drei Jury-Perspektiven (Staatspreis, Mercur
  // Digitalisierung, Mercur Kreativität). Je Jury und Länge gibt es eine
  // eigene Fassung. Die Bausteine sind wörtliche Sätze aus Einreichung und
  // Belegen; die Entwürfe (PITCH_VORLAGEN) nennen nur, was die App wirklich
  // kann, und lassen [Platzhalter] für echte Belege. Keine KI. Zeit = Wörter ÷
  // Sprechtempo. Die Hinweise bewerten nicht, sie zeigen nur, was auffällt.
  // Dazu der Jury-Stresstest: typische kritische Fragen je Jury, eigene
  // Antworten (Ziel 20 Sekunden) und Üben mit Stoppuhr.
  var PITCH_TEILE = [
    {key: 'hook', name: 'Hook', quellen: ['ausgangslage', 'belege', 'kernbotschaft'],
     frage: 'Ein starker Einstieg: eine Szene aus dem Salon, eine Frage oder eine belegte Zahl. Beim Publikum anfangen, nicht bei der App.'},
    {key: 'problem', name: 'Das Problem', quellen: ['ausgangslage'],
     frage: 'Der Schmerzpunkt im Salonalltag, auf den Punkt gebracht.'},
    {key: 'loesung', name: 'Die Lösung', quellen: ['loesung'],
     frage: 'Der Aha-Moment: was die App macht, am besten mit Bildschirm (Farblabor, Schnittwerkstatt, kurze Einheiten, Kompetenz-Landkarte).'},
    {key: 'impact', name: 'Der Impact', quellen: ['wirkung', 'belege'],
     frage: 'Was verändert sich konkret für Lehrling, Salon und Branche? Mit einem echten Beleg.'},
    {key: 'schluss', name: 'Abschluss', quellen: ['kernbotschaft', 'belege'],
     frage: 'Ein Schlusssatz, der hängen bleibt, oder ein klarer nächster Schritt.'}
  ];
  var PITCH_TEIL = {}; PITCH_TEILE.forEach(function (t) { PITCH_TEIL[t.key] = t; });
  // Zeitmarken je Länge (Sekunden): Grenzen zwischen den fünf Teilen
  var ZEITEN = {120: [0, 15, 40, 80, 105, 120], 60: [0, 10, 20, 40, 50, 60]};
  var LAENGEN = [[120, '2 Minuten'], [60, '60 Sekunden']];
  var TEMPI = [['ruhig', 120, 'ruhig'], ['normal', 130, 'normal'], ['zuegig', 150, 'zügig']];
  var TEMPO = {}; TEMPI.forEach(function (t) { TEMPO[t[0]] = t[1]; });
  var MODI = {
    staatspreis: {name: 'Staatspreis Lehrlingsausbildung', kurz: 'Staatspreis',
      fokus: 'Pädagogische Qualität, Motivation der Lehrlinge, Entlastung der Ausbilderin, Vorbild für die Branche.',
      stil: 'Empathisch, praxisnah, wertschätzend.',
      tipps: {hook: 'Eine Szene aus dem Ausbildungsalltag.', problem: 'Was erleben Lehrling und Ausbilderin?',
              loesung: 'Wie lernt der Lehrling damit, und wie entlastet es die Ausbilderin?', impact: 'Was macht ein Lehrling jetzt anders als vorher?',
              schluss: 'Ein Satz, der die Haltung zeigt.'}},
    digitalisierung: {name: 'Mercur · Digitalisierung', kurz: 'Mercur Digitalisierung',
      fokus: 'Technologischer Innovationsgrad, digitale Transformation des Handwerks, wirtschaftlicher Nutzen (Zeit, Material), Übertragbarkeit auf andere Betriebe und Lehrberufe.',
      stil: 'Präzise, wirtschaftlich, zukunftsweisend. Zahlen nur aus Belegen.',
      tipps: {hook: 'Ein Kosten- oder Zeitproblem, das jede Inhaberin kennt.', problem: 'Wo gehen heute Zeit und Material verloren?',
              loesung: 'Was ist technisch neu? Was können andere Lern-Apps nicht?', impact: 'Eine belegte Zahl und die Übertragbarkeit.',
              schluss: 'Der nächste Schritt (andere Salons, Innung, Berufsschule).'}},
    kreativitaet: {name: 'Mercur · Kreativität', kurz: 'Mercur Kreativität',
      fokus: 'Ausbildung neu gedacht, Erlebnis in der App, Spiel und Serie, ein geschützter Raum zum Ausprobieren ohne Angst vor Fehlern.',
      stil: 'Bildhaft, modern, packend. Ohne Werbesprache.',
      tipps: {hook: 'Ein Bild oder eine Frage, die neugierig macht.', problem: 'Warum bremst die heutige Ausbildung das Ausprobieren?',
              loesung: 'Wie fühlt sich das Lernen in der App an?', impact: 'Woran sieht man, dass jemand mutiger wird?',
              schluss: 'Ein Bild, das bleibt.'}}
  };
  var MODUS_LISTE = ['staatspreis', 'digitalisierung', 'kreativitaet'];
  // Entwürfe: nur was die App heute kann (docs/innovationspreis-beschreibung.md,
  // Farblabor, Schnittwerkstatt). Echte Belege und Zahlen kommen in die [Platzhalter].
  var PITCH_VORLAGEN = {
    staatspreis: {
      120: {
        hook: 'Samstag, zehn Uhr, der Salon ist voll. Unser Lehrling soll eine Farbe anmischen. Und niemand hat Zeit zu erklären, warum beim Aufhellen plötzlich Orange durchkommt.',
        problem: 'Ausbildung passiert bei uns zwischen zwei Kundinnen. Die Berufsschule erklärt die Theorie, der Salon verlangt Können. Dazwischen fehlt die Brücke, und der Ausbilderin fehlt die Zeit. Fehler passieren dann am Kopf einer Kundin.',
        loesung: 'Deshalb haben wir die Great Hair Day Academy gebaut. Kurze Einheiten, die in jeden Leerlauf passen. Im Farblabor mischt der Lehrling aus Gelb, Rot und Blau, sieht, welcher Untergrund beim Aufhellen kommt, und neutralisiert ihn, bevor eine Tube aufgeht. In der Schnittwerkstatt verändert er den Erhebungswinkel und sieht, wann aus kompakt stufig wird, vor dem ersten echten Schnitt. Und bei jeder Antwort sagt er, ob er sicher ist oder rät. Sicher, aber falsch: Genau das ist gefährlich, und genau das sieht die Meisterin.',
        impact: '18 Kompetenzen, jede mit vier Stufen. Grün wird eine Kompetenz erst, wenn die Meisterin sie im Salon gesehen hat. Ich muss nicht mehr suchen, wo es hakt, die App zeigt es mir. Fachbegriffe gibt es in sieben Sprachen und in Leichter Sprache. So kommt auch mit, wer Deutsch nicht als Erstsprache hat. [Platzhalter: eine echte Beobachtung, z. B. was ein Lehrling heute anders macht als vorher]',
        schluss: 'Entwickelt in einem Wiener Salon, mit unseren eigenen Lehrlingen. Die App bereitet vor, die Meisterin entscheidet.',
        merksatz: 'Grün wird’s erst, wenn die Meisterin nickt.',
        bild: {hook: 'Du im Salon, im Hintergrund Betrieb', problem: 'Hände an der Farbschale, dann ein Berufsschulheft',
               loesung: 'Handy: Farblabor, Schnittwerkstatt, Frage „sicher oder geraten?“', impact: 'Kompetenz-Landkarte, eine Kompetenz wird grün',
               schluss: 'Du in die Kamera, dann Logo'}
      },
      60: {
        hook: 'Samstag, zehn Uhr, der Salon ist voll, und ein Lehrling soll eine Farbe anmischen.',
        problem: 'Ausbildung passiert bei uns zwischen zwei Kundinnen. Für Erklärungen fehlt die Zeit.',
        loesung: 'Die Great Hair Day Academy hat kurze Einheiten für jeden Leerlauf. Im Farblabor wird gemischt und neutralisiert, bevor eine Tube aufgeht. In der Schnittwerkstatt werden Winkel geübt, vor dem ersten echten Schnitt. Und bei jeder Antwort sagt der Lehrling, ob er sicher ist oder rät.',
        impact: '18 Kompetenzen, vier Stufen. Grün wird es erst, wenn ich es im Salon gesehen habe. Fachbegriffe gibt es in sieben Sprachen.',
        schluss: 'Entwickelt in einem Wiener Salon. Die App bereitet vor, die Meisterin entscheidet.',
        merksatz: 'Grün wird’s erst, wenn die Meisterin nickt.',
        bild: {hook: 'Salon in Betrieb', problem: 'Ausbilderin zwischen zwei Kundinnen', loesung: 'Handy: Farblabor, dann Schnittwerkstatt',
               impact: 'Kompetenz-Landkarte', schluss: 'Du in die Kamera'}
      }
    },
    digitalisierung: {
      120: {
        hook: 'Jede Farbe, die ein Lehrling falsch anmischt, kostet zweimal: das Material und die Zeit der Meisterin, die es korrigiert.',
        problem: 'Im Handwerk lernt man am echten Kunden. Das ist teuer, wenn es schiefgeht, und es braucht Zeit, die im Betrieb fehlt. Lern-Apps zählen richtige Antworten. Ob jemand eine Farbe sicher anmischen kann, sehen sie nicht.',
        loesung: 'Die Great Hair Day Academy verbindet Lernen, Praxis und das Urteil der Meisterin in einem System. Im Farblabor wird gemischt und neutralisiert, bevor eine Tube aufgeht. In der Schnittwerkstatt werden Winkel und Grundformen geübt, vor dem ersten echten Schnitt. Jeden Tag wählt die App das wichtigste Thema und sagt in einem Satz, warum. Keine Blackbox. Und sie erkennt, wenn jemand sicher ist und trotzdem falsch liegt.',
        impact: 'Die Meisterin sieht auf einen Blick, wo sie gebraucht wird, statt zu suchen. Grün wird eine Kompetenz erst nach ihrer Bestätigung in der Praxis. [Platzhalter: eine belegte Zahl, z. B. Rückmeldungen der Lehrlinge aus dem Ausbildungsbericht] Das Modell funktioniert für jeden Lehrberuf mit Praxis am Menschen oder am Material.',
        schluss: 'Entwickelt in einem Wiener Salon. Als Nächstes für andere Salons, im Gespräch mit Innung und Berufsschule.',
        merksatz: 'Digitalisierung, die das Handwerk nicht ersetzt, sondern sichtbar macht.',
        bild: {hook: 'Volle Farbschale, die weggeworfen wird', problem: 'Ausbilderin zwischen zwei Kundinnen',
               loesung: 'Handy: Farblabor, Schnittwerkstatt, „Heute für dich“', impact: 'Ansicht der Meisterin „Wo braucht dich …?“',
               schluss: 'Du in die Kamera'}
      },
      60: {
        hook: 'Jede falsch gemischte Farbe kostet zweimal: Material und die Zeit der Meisterin.',
        problem: 'Lern-Apps zählen richtige Antworten. Ob jemand sicher mischen kann, sehen sie nicht.',
        loesung: 'Die Great Hair Day Academy verbindet Lernen, Praxis und das Urteil der Meisterin. Farblabor und Schnittwerkstatt ersetzen den ersten Versuch an der Kundin. Jeden Tag wählt die App das wichtigste Thema und sagt, warum. Und sie erkennt, wenn jemand sicher ist und trotzdem falsch liegt.',
        impact: 'Die Meisterin sieht sofort, wo sie gebraucht wird. [Platzhalter: eine belegte Zahl] Das Prinzip passt auf jeden Lehrberuf mit Praxis.',
        schluss: '',
        merksatz: 'Digitalisierung, die das Handwerk nicht ersetzt, sondern sichtbar macht.',
        bild: {hook: 'Farbschale', problem: 'Quiz-Punkte auf einem Handy', loesung: 'Farblabor, Schnittwerkstatt', impact: 'Ansicht der Meisterin', schluss: 'Du in die Kamera'}
      }
    },
    kreativitaet: {
      120: {
        hook: 'Was wäre, wenn man in der Lehre Fehler machen dürfte, ohne dass eine Kundin sie ausbaden muss?',
        problem: 'Wer im Salon lernt, lernt unter Beobachtung. Jeder Versuch passiert am echten Kopf. Das macht vorsichtig. Und Vorsicht ist das Gegenteil von Kreativität.',
        loesung: 'Die Great Hair Day Academy ist ein geschützter Raum zum Ausprobieren. Im Farblabor entsteht jede Farbe aus Gelb, Rot und Blau. Man sieht, was beim Aufhellen zum Vorschein kommt, und neutralisiert es im Spiel. In der Schnittwerkstatt dreht man den Kopf, verändert den Winkel und sieht sofort, wie aus einer kompakten Form eine stufige wird. Jede Übung zählt für die eigene Serie. Wer lieber hört, lässt sich die Fragen vorlesen.',
        impact: 'Aus Ausprobieren wird Können. Grün wird eine Kompetenz erst, wenn die Meisterin sie im Salon gesehen hat. Bis dahin darf alles schiefgehen, nur eben nicht beim Kunden. [Platzhalter: ein echter Satz eines Lehrlings, mit Erlaubnis und ohne Namen]',
        schluss: 'Entwickelt in einem Wiener Salon. Damit jeder Tag ein Great Hair Day wird.',
        merksatz: 'Erst im Labor mutig sein, dann am Kopf sicher.',
        bild: {hook: 'Drei Farbtropfen laufen ineinander', problem: 'Ein Lehrling zögert vor der Kundin',
               loesung: 'Farblabor-Spiel, dann Winkel-Labor', impact: 'Kompetenz-Landkarte füllt sich', schluss: 'Fertige Frisur, du lächelst in die Kamera'}
      },
      60: {
        hook: 'Was wäre, wenn man in der Lehre Fehler machen dürfte, ohne dass eine Kundin sie ausbaden muss?',
        problem: 'Wer am echten Kopf lernt, wird vorsichtig. Und Vorsicht bremst Kreativität.',
        loesung: 'Die Great Hair Day Academy ist ein geschützter Raum zum Ausprobieren. Im Farblabor entsteht jede Farbe aus Gelb, Rot und Blau. In der Schnittwerkstatt verändert man den Winkel und sieht sofort die Form. Jede Übung zählt für die eigene Serie.',
        impact: 'Aus Ausprobieren wird Können. Grün wird eine Kompetenz erst mit der Bestätigung der Meisterin.',
        schluss: '',
        merksatz: 'Erst im Labor mutig sein, dann am Kopf sicher.',
        bild: {hook: 'Farbtropfen', problem: 'Lehrling zögert', loesung: 'Farblabor, Winkel-Labor', impact: 'Kompetenz-Landkarte', schluss: 'Fertige Frisur'}
      }
    }
  };
  // Jury-Stresstest: die wahrscheinlichsten kritischen Fragen und ein Vorschlag
  // für eine Antwort in etwa 20 Sekunden. nach = Nachfrage nach einer guten Antwort.
  var FRAGEN = {
    staatspreis: [
      {f: 'Ersetzt die App nicht das, was eigentlich die Ausbilderin leisten sollte?',
       a: 'Nein, im Gegenteil. Die App entscheidet nichts allein. Grün wird eine Kompetenz erst, wenn ich sie im Salon gesehen habe. Die App nimmt mir das Suchen ab: Ich sehe, wo ein Lehrling mich braucht, und habe dafür mehr Zeit im Gespräch statt weniger.'},
      {f: 'Woran sehen Sie, dass die Lehrlinge dadurch wirklich besser werden?',
       a: 'Wir messen nicht nur Quizpunkte, sondern vier Stufen: weiß ich, kann ich anwenden, im Salon gemacht, von der Meisterin bestätigt. Dazu fragen wir die Lehrlinge regelmäßig, ob es hilft. [Platzhalter: eine echte Beobachtung oder Zahl aus dem Ausbildungsbericht]'},
      {f: 'Jugendliche hängen ohnehin am Handy. Und was ist mit ihren Daten?',
       a: 'Die Einheiten sind kurz und enden im Salon, mit einem konkreten Auftrag für die nächste Kundin. Das Handy führt also zurück in die Praxis. Lehrlinge sind oft minderjährig: Jeder sieht nur seine eigenen Daten, Rollen prüft der Server, und Zitate gibt es nur mit Einwilligung.'},
      {f: 'Sie sagen, die Meisterin bestätigt. Wie oft schaffen Sie das im Alltag wirklich?', nach: true,
       a: 'Die App sagt mir, welche Kompetenz bereit für einen Praxis-Check ist. Ich muss also nicht alles prüfen, sondern nur das, was ansteht. Der Check läuft mit einer Checkliste, direkt bei einer echten Behandlung. [Platzhalter: wie oft das bei dir tatsächlich passiert]'}
    ],
    digitalisierung: [
      {f: 'Was bringt das wirtschaftlich? Nennen Sie eine Zahl.',
       a: 'Die Kompetenz-Landkarte ist seit November im Einsatz. Belastbare Zahlen zu Material und Zeit messen wir gerade. [Platzhalter: belegte Zahl, falls vorhanden] Schon heute sieht man: Fehler beim Mischen passieren im Farblabor statt an der Kundin, und die Meisterin muss nicht mehr suchen, wo es hakt.'},
      {f: 'Funktioniert das auch ohne Sie und außerhalb Ihres Salons?',
       a: 'Die Inhalte folgen dem Berufsbild, nicht unserem Salon: 18 Kompetenzen, Praxis-Checks für elf Behandlungen. Jede Meisterin bestätigt in ihrem eigenen Betrieb. Ein Angebot für andere Salons ist geplant, Gespräche mit Landesinnung und Berufsschule auch. Das Prinzip passt auf jeden Lehrberuf mit Praxis.'},
      {f: 'Lern-Apps gibt es viele. Was ist hier die Innovation?',
       a: 'Andere Apps zählen richtige Antworten. Wir verbinden Wissen, Anwendung, Praxis und das Urteil der Fachfrau. Die App erkennt, wenn jemand sicher ist und falsch liegt. Und jede Empfehlung sagt, warum. Können statt Punkte, Mensch in der Schleife, keine Blackbox.'},
      {f: 'Was passiert, wenn andere Salons das nutzen? Wer pflegt die Inhalte?', nach: true,
       a: 'Die Inhalte folgen dem Berufsbild und sind für alle gleich. Jede Meisterin bestätigt nur in ihrem Betrieb. Wie wir das Angebot für andere Salons organisieren, klären wir gerade, auch mit Innung und Berufsschule. Erst die Wirkung bei uns belegen, dann ausrollen.'}
    ],
    kreativitaet: [
      {f: 'Ist Gamification nicht nur Spielerei?',
       a: 'Das Spiel ist der Einstieg, nicht das Ziel. Die Serie motiviert zum Üben, aber Grün wird eine Kompetenz nur mit Bestätigung der Meisterin. Im Farblabor spielt man mit Farben und lernt dabei, den Untergrund zu neutralisieren. Das ist danach genau die Entscheidung an der Kundin.'},
      {f: 'Haare sind Handwerk. Kann man das am Bildschirm lernen?',
       a: 'Das Gefühl in der Hand nicht, das bleibt im Salon. Aber das Verstehen davor: warum ein Winkel stufig macht, warum Orange durchkommt. Das Handy übernimmt das Verstehen, der Salon das Können. Und die App schickt den Lehrling ausdrücklich zurück an den Platz.'},
      {f: 'Was ist anders als ein gutes YouTube-Tutorial?',
       a: 'Ein Video schaut man an. Bei uns probiert man aus: Winkel verändern, Farben mischen, Fehler machen ohne Folgen. Die App merkt sich, wo jemand unsicher ist, und die Meisterin sieht es. Ein Tutorial kennt seinen Zuschauer nicht, unsere App kennt den Lehrling.'},
      {f: 'Der geschützte Raum ist nett, aber woran merkt man, dass jemand mutiger geworden ist?', nach: true,
       a: 'Daran, dass Lehrlinge Dinge im Salon anbieten, die sie vorher nicht angegriffen hätten. [Platzhalter: eine echte Beobachtung] Genau dafür gibt es das Praxis-Tagebuch: Was im Labor geübt wurde, steht dort, wenn es am Kopf passiert ist.'}
    ]
  };
  var ANTWORT_SEK = 20;
  var HOOK_MUSTER = [
    ['Szene', 'Ein Moment aus dem Salon, in dem das Problem sichtbar wird. Ohne echten Namen.', 'Ein Lehrling … Sie ist sich sicher, und …'],
    ['Frage', 'Eine Frage, auf die das Publikum keine schnelle Antwort hat.', 'Woran erkennen Sie, ob ein Lehrling … wirklich kann?'],
    ['Zahl', 'Eine Zahl aus einem Beleg, die überrascht.', '[Zahl aus einem Beleg] …']
  ];
  var FASSUNGEN = [['sprechen', 'Sprechtext'], ['video', 'Video-Drehbuch'], ['schrift', 'Schriftlich']];
  var GRENZEN = [500, 1000, 1500, 2500];
  var PR = null;   // laufende Probe oder Fragen-Übung

  function istObjekt(x) { return x && typeof x === 'object' && !Array.isArray(x); }
  function versionNorm(v) {
    v = istObjekt(v) ? v : {};
    if (!istObjekt(v.teile)) v.teile = {};
    PITCH_TEILE.forEach(function (t) {
      var x = v.teile[t.key];
      if (!istObjekt(x)) x = v.teile[t.key] = {};
      x.text = String(x.text || ''); x.bild = String(x.bild || '');
    });
    v.merksatz = String(v.merksatz || '');
    if (!Array.isArray(v.bewertungen)) v.bewertungen = [];
    if (v.jury && !(istObjekt(v.jury) && Array.isArray(v.jury.kriterien))) delete v.jury;
    if (v.jury && !Array.isArray(v.jury.fragen)) v.jury.fragen = [];
    return v;
  }
  function pitchNorm(e) {
    if (!e || !Object.prototype.hasOwnProperty.call(e, 'pitch')) return;   // Spalte fehlt noch
    var p = istObjekt(e.pitch) ? e.pitch : {};
    if (!MODI[p.modus]) p.modus = e.wettbewerb === 'mercur' ? 'digitalisierung' : 'staatspreis';
    p.laenge = +p.laenge === 60 ? 60 : 120;
    if (!TEMPO[p.tempo]) p.tempo = 'normal';
    if (!istObjekt(p.versionen)) p.versionen = {};
    // Erste Fassung (28.11.2026): vier Teile hook, loesung, zeigen, schluss
    if (istObjekt(p.teile)) {
      var alt = p.teile, k = p.modus + '-120';
      if (!p.versionen[k]) p.versionen[k] = {teile: {hook: alt.hook, problem: alt.loesung, loesung: alt.zeigen, schluss: alt.schluss}, merksatz: p.merksatz, probe: p.probe};
      delete p.teile; delete p.merksatz; delete p.probe;
    }
    Object.keys(p.versionen).forEach(function (k) { p.versionen[k] = versionNorm(p.versionen[k]); });
    if (!istObjekt(p.antworten)) p.antworten = {};
    MODUS_LISTE.forEach(function (m) {
      if (!Array.isArray(p.antworten[m])) p.antworten[m] = [];
      FRAGEN[m].forEach(function (q, i) { p.antworten[m][i] = String(p.antworten[m][i] || ''); });
    });
    e.pitch = p;
  }
  function version() {
    var p = ER.akt.pitch, k = p.modus + '-' + p.laenge;
    if (!p.versionen[k]) p.versionen[k] = versionNorm({});
    return p.versionen[k];
  }
  function grenzen() { return ZEITEN[ER.akt.pitch.laenge]; }
  function vonBis(key) { var g = grenzen(), i = PITCH_TEILE.indexOf(PITCH_TEIL[key]); return [g[i], g[i + 1]]; }
  function zeit(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function wortZahl(t) { return (String(t || '').match(/\S+/g) || []).length; }
  function sek(t) { return Math.round(wortZahl(t) / TEMPO[ER.akt.pitch.tempo] * 60); }
  function saetze(t) {
    // ohne Lookbehind, damit es auch in älteren Safari-Versionen läuft
    return String(t || '').replace(/\s+/g, ' ').trim().replace(/([.!?…])\s+(?=[A-ZÄÖÜ„"»0-9])/g, '$1\n').split('\n')
      .map(function (s) { return s.trim(); }).filter(function (s) { return s.length >= 20 && s.length <= 320; });
  }
  // Grün = passt, gold = noch viel Luft, rot = zu lang (Farben aus STUFEN)
  function zeitStufe(s, plan, n) {
    if (!n) return null;
    if (s > plan * 1.15) return STUFE.allgemein;
    if (s < plan * 0.5) return STUFE.teilweise;
    return STUFE.klar;
  }
  function merksatzFehltImSchluss(v) {
    var m = v.merksatz.trim();
    return m && v.teile.schluss.text.indexOf(m) < 0;
  }
  function filterHtml(attr, liste, wert) {
    return '<div class="tb-filter">' + liste.map(function (x) {
      return '<button ' + attr + '="' + x[0] + '" aria-pressed="' + (String(wert) === String(x[0])) + '">' + esc(x[1]) + '</button>';
    }).join('') + '</div>';
  }

  // ── Hilfen und Jury-Bewertung (Pitch) ─────────────────────────────
  // Bewertungsbogen je Jury: Faustregeln aus Text-Signalen (z. B. kommt ein
  // Lehrling vor, gibt es ein Vorher–Nachher, steht eine Zahl ohne
  // Platzhalter). Kein Jury-Urteil, sondern ein Spiegel, wo Punkte fehlen.
  // Die Kriterien sind angelehnt an das, was die Wettbewerbe öffentlich
  // beschreiben (Staatspreis: gute Ausbildungspraxis, beschrieben und
  // präsentiert; Mercur: Innovationsprozess von der Idee bis zur Umsetzung,
  // Bewertung durch IWI und Jury). Die genauen Kriterien der Ausschreibung
  // gehören ins Feld „Anforderungen“, der Bogen prüft sie zusätzlich.
  function ohnePlatz(t) { return String(t || '').replace(/\[platzhalter[^\]]*\]/gi, ' '); }
  function hatRx(t, rx) { return rx.test(String(t || '')); }
  var RX = {
    lehrling: /lehrling|auszubildend|azubi|lehre\b/i,
    ausbilderin: /meisterin|ausbilder|ich sehe|bestätig|coach/i,
    szene: /\d|uhr|samstag|montag|kundin|kunde|salon ist|stell dir|was wäre|\?/i,
    alltag: /täglich|jeden tag|leerlauf|zwischen|im salon|am platz|vor dem|nach dem|bei jeder|direkt/i,
    funktion: /farblabor|schnittwerkstatt|kompetenz|praxis-check|tagebuch|quiz|lernpfad|heute für dich|landkarte|einheit/i,
    wandel: /jetzt|heute|seit|vorher|statt|inzwischen|nicht mehr|früher|nachher|sicherer|selbstständig|von sich aus/i,
    branche: /andere[nr]? (betriebe|salons|lehrberuf)|branche|übertrag|innung|berufsschule|jeden lehrberuf|ausrollen/i,
    neu: /neu|erstmals|anders als|statt|andere apps|lern-apps|blackbox|nicht nur|zählen richtige/i,
    wirtschaft: /zeit|material|kosten|kostet|fehler|verschwend|tube|aufwand/i,
    technik: /erkennt|wählt|zeigt|erklärbar|sagt.{0,20}warum|server|daten|offline|sprachen|vorlesen|algorithm/i,
    stand: /im einsatz|seit|nutzen|genutzt|täglich|entwickelt in|gebaut/i,
    bild: /farbe|tropfen|hände|spiegel|kopf|schere|stell dir|was wäre|\?/i,
    erlebnis: /spiel|serie|ausprobier|sieht sofort|dreht|mischt|verändert|entdeck|vorlesen/i,
    sicherraum: /fehler|ohne angst|ohne folgen|geschützt|mutig|darf|ausprobier/i,
    gefuehl: /vorsichtig|mutig|stolz|angst|freude|sicher|zögert|traut/i,
    behauptung: /\b(spart|senkt|steigert|verbessert|erhöht|reduziert|motiviert|effizienter|schneller|besser|weniger|mehr)\b/i
  };
  // Punkte 0–3 aus Signalen: n erfüllte von m, Text vorhanden
  function stufe(text, signale) {
    if (!String(text || '').trim()) return 0;
    var n = signale.filter(Boolean).length;
    return n >= signale.length ? 3 : n >= Math.ceil(signale.length / 2) ? 2 : 1;
  }
  function kritBeleg(c) {
    var t = c.t.impact + ' ' + c.t.schluss, o = ohnePlatz(t);
    if (!t.trim()) return {p: 0, grund: 'Impact und Abschluss sind leer.', tipp: 'Eine echte Beobachtung aus den Belegen in den Impact.'};
    if (c.platz) return {p: 1, grund: 'Ein [Platzhalter] ist noch offen: Der Beleg fehlt.', tipp: 'Den Platzhalter mit einer Beobachtung, einem Zitat (mit Erlaubnis) oder einer Zahl aus den Belegen füllen.'};
    if (hatKonkretes(o) && c.belege) return {p: 3, grund: 'Konkreter Beleg im Text, und die Einreichung hat Belege.'};
    if (hatKonkretes(o)) return {p: 2, grund: 'Im Text steht etwas Konkretes, aber die Einreichung hat noch keine Belege.', tipp: 'Den Beleg im Reiter „Einreichung“ als Beleg ablegen, damit er geprüft werden kann.'};
    return {p: 1, grund: 'Keine Zahl, kein Zitat, kein konkretes Beispiel im Impact.', tipp: 'Ein Vorher–Nachher, das man sich vorstellen kann.'};
  }
  function kritVerstaendlich(c) {
    var lang = 0, fach = [];
    saetzeAlle(c.alle).forEach(function (s) { if (wortZahl(s) > 25) lang++; });
    FACHWOERTER.forEach(function (w) { if (new RegExp(w, 'i').test(c.alle) && fach.length < 3) fach.push(w.replace(/\\w\*/g, '')); });
    var allg = allgemeineWoerter(c.alle).length, fehler = lang + (allg > 2 ? 1 : 0) + (fach.length ? 1 : 0);
    if (!c.alle.trim()) return {p: 0, grund: 'Noch leer.'};
    var p = fehler === 0 ? 3 : fehler === 1 ? 2 : 1;
    var g = [];
    if (lang) g.push(lang + (lang === 1 ? ' Satz' : ' Sätze') + ' mit mehr als 25 Wörtern');
    if (allg > 2) g.push(allg + ' allgemeine Wörter');
    if (fach.length) g.push('Fachwörter: ' + fach.join(', '));
    return {p: p, grund: g.length ? g.join(', ') + '.' : 'Kurze Sätze, wenig Fachsprache.', tipp: p < 3 ? 'Lange Sätze teilen, Fachwörter in einem Halbsatz erklären oder ersetzen.' : ''};
  }
  function kritZeit(c) {
    if (!c.gesamt) return {p: 0, grund: 'Noch leer.'};
    var r = c.gesamt / c.laenge;
    if (r > 1.1) return {p: 1, grund: 'Ca. ' + zeit(c.gesamt) + ' statt ' + zeit(c.laenge) + '.', tipp: 'Kürzen: Was kann weg, ohne dass der Kern fehlt?'};
    if (r > 1.02 || r < 0.7) return {p: 2, grund: 'Ca. ' + zeit(c.gesamt) + ' von ' + zeit(c.laenge) + '.', tipp: r < 0.7 ? 'Es ist noch Zeit für einen Beleg.' : 'Ein paar Wörter kürzen, damit Luft für Pausen bleibt.'};
    return {p: 3, grund: 'Ca. ' + zeit(c.gesamt) + ' von ' + zeit(c.laenge) + ', mit Luft für Pausen.'};
  }
  var FACHWOERTER = ['oxidant', 'erhebungswinkel', 'graduiert', 'pigment\\w*', 'entwickler', 'leitsträhne', 'effilier\\w*', 'aufhellungsstufe', 'farbtiefe', 'nuance'];
  function saetzeAlle(t) { return String(t || '').split(/[.!?…]+\s+|\n+/).filter(function (s) { return s.trim(); }); }
  var JURY_KRITERIEN = {
    staatspreis: [
      {name: 'Ausbildungsproblem greifbar', frage: 'Versteht die Jury sofort, welches Problem in der Ausbildung gelöst wird?',
       pruef: function (c) { var t = c.t.hook + ' ' + c.t.problem; var p = stufe(t, [hatRx(t, RX.lehrling) || /ausbildung/i.test(t), hatRx(t, RX.szene), /fehlt|keine zeit|fehler|problem|zwischen/i.test(t)]);
         return {p: p, grund: p === 3 ? 'Lehrling, konkrete Szene und das Problem sind da.' : 'Es fehlt: ' + [!(hatRx(t, RX.lehrling) || /ausbildung/i.test(t)) && 'Lehrling/Ausbildung', !hatRx(t, RX.szene) && 'eine konkrete Szene', !/fehlt|keine zeit|fehler|problem|zwischen/i.test(t) && 'was schiefläuft'].filter(Boolean).join(', ') + '.',
                 tipp: 'Eine Szene aus dem Salon: wer, wann, was geht schief.'}; }},
      {name: 'Lösung im Ausbildungsalltag', frage: 'Ist klar, wie die Lösung im Alltag abläuft?',
       pruef: function (c) { var t = c.t.loesung; var p = stufe(t, [hatRx(t, RX.alltag), hatRx(t, RX.funktion), hatRx(t, RX.lehrling)]);
         return {p: p, grund: p === 3 ? 'Wann, womit und wer: alles da.' : 'Es fehlt: ' + [!hatRx(t, RX.alltag) && 'wann/wo im Alltag', !hatRx(t, RX.funktion) && 'eine konkrete Funktion', !hatRx(t, RX.lehrling) && 'der Lehrling'].filter(Boolean).join(', ') + '.',
                 tipp: 'Zeigen, was der Lehrling konkret tut, und wann (z. B. im Leerlauf, vor dem ersten Schnitt).'}; }},
      {name: 'Wirkung auf Lehrlinge', frage: 'Lernen Lehrlinge dadurch sichtbar besser, sicherer, selbstständiger?',
       pruef: function (c) { var t = c.t.impact + ' ' + c.t.schluss; var p = stufe(t, [hatRx(t, RX.lehrling), hatRx(ohnePlatz(t), RX.wandel), hatKonkretes(ohnePlatz(t))]);
         return {p: p, grund: p === 3 ? 'Lehrling, Veränderung und ein konkretes Beispiel.' : 'Es fehlt: ' + [!hatRx(t, RX.lehrling) && 'der Lehrling', !hatRx(ohnePlatz(t), RX.wandel) && 'ein Vorher–Nachher', !hatKonkretes(ohnePlatz(t)) && 'ein konkretes Beispiel'].filter(Boolean).join(', ') + '.',
                 tipp: 'Was macht ein Lehrling jetzt anders als vorher? Eine Beobachtung.'}; }},
      {name: 'Rolle der Ausbilderin', frage: 'Wird die Ausbilderin entlastet und gestärkt?',
       pruef: function (c) { var ok = hatRx(c.alle, RX.ausbilderin), zeitv = /zeit|suchen|sieht|auf einen blick/i.test(c.alle);
         var p = !c.alle.trim() ? 0 : ok && zeitv ? 3 : ok ? 2 : 1;
         return {p: p, grund: p === 3 ? 'Die Meisterin kommt vor, mit Nutzen für sie.' : ok ? 'Die Meisterin kommt vor, ihr Nutzen ist noch unklar.' : 'Die Ausbilderin kommt nicht vor.',
                 tipp: 'Ein Satz, was die Meisterin jetzt sieht oder spart.'}; }},
      {name: 'Glaubwürdig belegt', frage: 'Gibt es echte Belege statt Behauptungen?', pruef: kritBeleg},
      {name: 'Vorbild für die Branche', frage: 'Können andere Betriebe davon lernen?',
       pruef: function (c) { var p = !c.alle.trim() ? 0 : hatRx(c.alle, RX.branche) ? 3 : /wien|salon|handwerk/i.test(c.alle) ? 1 : 1;
         return {p: p, grund: p === 3 ? 'Übertragbarkeit wird angesprochen.' : 'Nicht gesagt, was andere Betriebe davon haben.', tipp: 'Ein Satz zu anderen Salons, Innung oder Berufsschule.'}; }},
      {name: 'Verständlich', frage: 'Versteht es jemand ohne Friseurausbildung?', pruef: kritVerstaendlich},
      {name: 'In der Zeit', frage: 'Passt der Pitch in die Zeit?', pruef: kritZeit}
    ],
    digitalisierung: [
      {name: 'Innovationskern klar', frage: 'Ist in einem Satz klar, was technisch neu ist?',
       pruef: function (c) { var t = c.t.loesung + ' ' + c.t.problem; var p = stufe(t, [hatRx(t, RX.neu), hatRx(t, RX.technik)]);
         return {p: p, grund: p === 3 ? 'Neuheit und was die Technik konkret tut, sind benannt.' : 'Es fehlt: ' + [!hatRx(t, RX.neu) && 'der Unterschied zu bestehenden Lösungen', !hatRx(t, RX.technik) && 'was die Technik konkret tut'].filter(Boolean).join(', ') + '.',
                 tipp: '„Andere Apps …, wir …“: den Unterschied in einem Satz.'}; }},
      {name: 'Wirtschaftliches Problem', frage: 'Ist der Engpass in Zeit, Material oder Fehlern greifbar?',
       pruef: function (c) { var t = c.t.hook + ' ' + c.t.problem; var p = stufe(t, [hatRx(t, RX.wirtschaft), hatRx(t, RX.szene)]);
         return {p: p, grund: p === 3 ? 'Kosten oder Zeit werden konkret.' : 'Der wirtschaftliche Engpass ist noch allgemein.', tipp: 'Was kostet das Problem heute: Material, Zeit der Meisterin, Fehler an der Kundin?'}; }},
      {name: 'Digitale Lösung konkret', frage: 'Sieht man, wie die Lösung funktioniert?',
       pruef: function (c) { var t = c.t.loesung; var p = stufe(t, [hatRx(t, RX.funktion), hatRx(t, RX.alltag), hatRx(t, RX.technik)]);
         return {p: p, grund: p === 3 ? 'Funktionen, Ablauf und Technik sind sichtbar.' : 'Noch zu wenig, was man in der App sieht.', tipp: 'Zwei Funktionen beschreiben, die man im Video zeigen kann.'}; }},
      {name: 'Nutzen mit Zahl', frage: 'Ist der Nutzen messbar belegt?',
       pruef: function (c) { var t = ohnePlatz(c.t.impact + ' ' + c.t.schluss);
         var p = !(c.t.impact + c.t.schluss).trim() ? 0 : /\d/.test(t) ? 3 : c.platz ? 1 : hatRx(t, RX.behauptung) ? 1 : 2;
         return {p: p, grund: p === 3 ? 'Eine Zahl steht im Impact.' : c.platz ? 'Platzhalter statt Zahl.' : 'Nutzen ohne Zahl.', tipp: 'Eine echte Zahl aus dem Ausbildungsbericht oder einem Beleg, mit Zeitraum.'}; }},
      {name: 'Übertragbar und skalierbar', frage: 'Funktioniert das auch für andere Betriebe und Lehrberufe?',
       pruef: function (c) { var p = !c.alle.trim() ? 0 : hatRx(c.alle, RX.branche) ? 3 : 1;
         return {p: p, grund: p === 3 ? 'Übertragbarkeit wird angesprochen.' : 'Nicht gesagt, ob es über den eigenen Salon hinaus funktioniert.', tipp: 'Ein Satz zu anderen Salons oder Lehrberufen und dem nächsten Schritt.'}; }},
      {name: 'Umsetzung und Stand', frage: 'Ist es schon im Einsatz, nicht nur eine Idee?',
       pruef: function (c) { var p = !c.alle.trim() ? 0 : hatRx(c.alle, RX.stand) ? (/\d/.test(ohnePlatz(c.alle)) ? 3 : 2) : 1;
         return {p: p, grund: p >= 2 ? 'Der Umsetzungsstand wird genannt.' : 'Unklar, ob das schon genutzt wird.', tipp: 'Seit wann im Einsatz, wie viele nutzen es (Zahl aus dem Ausbildungsbericht).'}; }},
      {name: 'Glaubwürdig belegt', frage: 'Gibt es echte Belege statt Behauptungen?', pruef: kritBeleg},
      {name: 'In der Zeit und verständlich', frage: 'Passt es in die Zeit und versteht man es ohne Fachwissen?',
       pruef: function (c) { var a = kritZeit(c), b = kritVerstaendlich(c); var p = Math.min(a.p, b.p); return {p: p, grund: a.grund + ' ' + b.grund, tipp: a.p <= b.p ? a.tipp : b.tipp}; }}
    ],
    kreativitaet: [
      {name: 'Starkes Bild zum Einstieg', frage: 'Entsteht im Hook sofort ein Bild im Kopf?',
       pruef: function (c) { var t = c.t.hook; var p = stufe(t, [hatRx(t, RX.bild), wortZahl(t) <= 30]);
         return {p: p, grund: p === 3 ? 'Kurzer, bildhafter Einstieg.' : !hatRx(t, RX.bild) ? 'Der Einstieg ist eher abstrakt.' : 'Der Einstieg ist lang.', tipp: 'Ein Bild oder eine Frage, die man sieht: Farbe, Hände, Kopf, Spiegel.'}; }},
      {name: 'Ausbildung neu gedacht', frage: 'Wird klar, was anders gedacht ist als bisher?',
       pruef: function (c) { var t = c.t.problem + ' ' + c.t.loesung; var p = stufe(t, [hatRx(t, RX.neu) || /was wäre/i.test(c.t.hook), hatRx(t, RX.lehrling)]);
         return {p: p, grund: p === 3 ? 'Der neue Gedanke ist benannt.' : 'Was neu gedacht ist, bleibt offen.', tipp: '„Bisher …, bei uns …“ in einem Satz.'}; }},
      {name: 'Erlebnis in der App', frage: 'Spürt man, wie sich das Lernen anfühlt?',
       pruef: function (c) { var t = c.t.loesung; var p = stufe(t, [hatRx(t, RX.erlebnis), hatRx(t, RX.funktion)]);
         return {p: p, grund: p === 3 ? 'Man sieht, was man in der App tut.' : 'Noch zu wenig Erleben, eher Aufzählung.', tipp: 'Beschreiben, was man tut und sieht: mischen, drehen, sofort sehen.'}; }},
      {name: 'Geschützter Raum', frage: 'Wird der Raum zum Ausprobieren ohne Angst spürbar?',
       pruef: function (c) { var p = !c.alle.trim() ? 0 : hatRx(c.alle, RX.sicherraum) ? 3 : 1;
         return {p: p, grund: p === 3 ? 'Ausprobieren ohne Folgen kommt vor.' : 'Der geschützte Raum kommt nicht vor.', tipp: 'Sagen, dass Fehler hier erlaubt sind, bevor es an die Kundin geht.'}; }},
      {name: 'Menschen und Gefühl', frage: 'Berührt der Pitch, kommt der Lehrling als Mensch vor?',
       pruef: function (c) { var p = stufe(c.alle, [hatRx(c.alle, RX.lehrling), hatRx(c.alle, RX.gefuehl)]);
         return {p: p, grund: p === 3 ? 'Lehrling und Gefühl kommen vor.' : 'Wenig Gefühl, eher sachlich.', tipp: 'Ein Gefühl benennen: vorsichtig, mutig, stolz.'}; }},
      {name: 'Glaubwürdig belegt', frage: 'Gibt es echte Belege statt Behauptungen?', pruef: kritBeleg},
      {name: 'Verständlich', frage: 'Versteht es jemand ohne Friseurausbildung?', pruef: kritVerstaendlich},
      {name: 'In der Zeit', frage: 'Passt der Pitch in die Zeit?', pruef: kritZeit}
    ]
  };
  function bogenKontext(gesamt) {
    var v = version(), t = {};
    PITCH_TEILE.forEach(function (x) { t[x.key] = v.teile[x.key].text; });
    var alle = PITCH_TEILE.map(function (x) { return t[x.key]; }).concat([v.merksatz]).join('\n');
    return {t: t, alle: alle, platz: /\[platzhalter/i.test(alle), belege: ER.belege.length, gesamt: gesamt, laenge: ER.akt.pitch.laenge};
  }
  function bogenBerechnen(gesamt) {
    var c = bogenKontext(gesamt);
    var liste = JURY_KRITERIEN[ER.akt.pitch.modus].map(function (k) { var r = k.pruef(c); return {name: k.name, frage: k.frage, p: r.p, grund: r.grund, tipp: r.p < 3 ? r.tipp || '' : ''}; });
    var summe = liste.reduce(function (a, x) { return a + x.p; }, 0), max = liste.length * 3;
    return {liste: liste, summe: summe, max: max, anteil: summe / max};
  }
  // Ausdrückliche Anforderungen der Ausschreibung (Feld „Anforderungen“):
  // je Zeile die tragenden Wörter, kommt mindestens die Hälfte im Pitch vor?
  var STOPP = ['der', 'die', 'das', 'und', 'oder', 'eine', 'einer', 'eines', 'einem', 'einen', 'werden', 'wird', 'sind', 'ist', 'mit', 'für', 'von', 'auf', 'aus', 'bei', 'wie', 'welche', 'welcher', 'welches', 'durch', 'auch', 'sowie', 'dass', 'nicht', 'nach', 'über', 'unter', 'zum', 'zur', 'des', 'dem', 'den', 'im', 'in', 'an', 'zu', 'es', 'sich', 'kann', 'können', 'soll', 'sollen'];
  function anforderungenPruefen(alle) {
    var e = ER.akt, zeilen = String(e.anforderungen || '').split(/\n+|;|•/).map(function (z) { return z.replace(/^[\s\-–*\d.)]+/, '').trim(); }).filter(function (z) { return z.length > 8; }).slice(0, 12);
    var tl = alle.toLowerCase();
    return zeilen.map(function (z) {
      var w = (z.toLowerCase().match(/[a-zäöüß]{5,}/g) || []).filter(function (x) { return STOPP.indexOf(x) < 0; });
      var stamm = w.map(function (x) { return x.slice(0, Math.max(5, x.length - 3)); });
      var treffer = stamm.filter(function (s) { return tl.indexOf(s) >= 0; }).length;
      return {zeile: z, ok: w.length ? treffer / w.length >= 0.5 : true};
    });
  }

  // „Als Nächstes“: die eine Sache, die jetzt am meisten bringt
  function naechsterSchritt(bogen, gesamt) {
    var v = version(), p = ER.akt.pitch;
    var leer = PITCH_TEILE.filter(function (t) { return !v.teile[t.key].text.trim(); });
    if (leer.length === PITCH_TEILE.length) return 'Anfangen: „Entwurf einsetzen“ oder beim Hook „Hilfe beim Schreiben“ öffnen.';
    if (leer.length) return '„' + leer[0].name + '“ schreiben. Tipp: „Hilfe beim Schreiben“ in diesem Teil.';
    var platzTeil = PITCH_TEILE.filter(function (t) { return /\[platzhalter/i.test(v.teile[t.key].text); })[0];
    if (platzTeil) return 'Den [Platzhalter] in „' + platzTeil.name + '“ mit einem echten Beleg füllen. Passende Belege findest du unter „Bausteine aus der Einreichung“.';
    if (!v.merksatz.trim()) return 'Einen Satz zum Merken formulieren, kurz und ohne Fachwort.';
    if (gesamt > p.laenge * 1.1) return 'Kürzen: ca. ' + zeit(gesamt) + ' statt ' + zeit(p.laenge) + '. Bei den rot markierten Teilen anfangen.';
    var schwach = bogen.liste.slice().sort(function (a, b) { return a.p - b.p; })[0];
    if (schwach && schwach.p < 2) return schwach.name + ': ' + (schwach.tipp || schwach.grund);
    if (!v.probe) return 'Einmal laut proben: „Probe mit Stoppuhr“, danach bewertest du dich selbst.';
    if (!v.jury) return 'Eine zweite Meinung holen: „Jury-Blick mit KI“.';
    if (schwach && schwach.p < 3) return schwach.name + ': ' + (schwach.tipp || schwach.grund);
    return 'Der Pitch steht. Jetzt den Jury-Stresstest üben.';
  }

  // Hinweise Satz für Satz unter jedem Teil
  function satzHinweise(text) {
    var out = [];
    String(text || '').replace(/\s+/g, ' ').trim().replace(/([.!?…])\s+/g, '$1\n').split('\n').forEach(function (s) {
      s = s.trim(); if (!s) return;
      var h = [];
      if (wortZahl(s) > 25) h.push('zu lang für gesprochen, teilen');
      var allg = allgemeineWoerter(s);
      if (allg.length) h.push('allgemein („' + allg[0] + '“): woran sieht man das?');
      if (/\bbis zu\b/i.test(s)) h.push('„bis zu“ klingt nach Werbung');
      if (hatRx(s, RX.behauptung) && !/\d/.test(ohnePlatz(s)) && !/\[platzhalter/i.test(s) && !/\?/.test(s)) h.push('Behauptung ohne Beleg');
      var fw = FACHWOERTER.filter(function (w) { return new RegExp('\\b' + w, 'i').test(s); })[0];
      if (fw) h.push('Fachwort „' + (s.match(new RegExp('\\b' + fw, 'i')) || [fw])[0] + '“: kurz erklären oder ersetzen');
      if (/\[platzhalter/i.test(s)) h.push('Platzhalter: mit echtem Beleg füllen');
      if (h.length) out.push({satz: s, h: h});
    });
    return out;
  }

  // Gutes und schwaches Beispiel je Teil (allgemein, keine Fakten über die App)
  var BEISPIELE = {
    hook: {schwach: 'Wir möchten Ihnen heute unsere innovative Lern-App vorstellen.', gut: 'Samstag, zehn Uhr, der Salon ist voll, und ein Lehrling soll eine Farbe anmischen.',
           warum: 'Die Szene holt die Jury in den Salon. Der schwache Einstieg beginnt bei euch und sagt nichts Konkretes.'},
    problem: {schwach: 'Die Ausbildung ist heutzutage eine große Herausforderung.', gut: 'Ausbildung passiert bei uns zwischen zwei Kundinnen. Für Erklärungen fehlt die Zeit, Fehler passieren am Kopf der Kundin.',
              warum: 'Konkreter Ort, konkrete Folge. „Große Herausforderung“ kann jeder sagen.'},
    loesung: {schwach: 'Unsere App bietet zahlreiche innovative Features für modernes Lernen.', gut: 'Im Farblabor mischt der Lehrling aus Gelb, Rot und Blau und neutralisiert den Untergrund, bevor eine Tube aufgeht.',
              warum: 'Man sieht, was passiert. Eine Aufzählung von Features überzeugt keine Jury.'},
    impact: {schwach: 'Die Lehrlinge sind dadurch viel motivierter und besser.', gut: 'Ein Lehrling fragt jetzt vor dem Anmischen nach dem Prozent. Vorher hat er geraten. (So klingt ein Beleg; deiner muss echt sein.)',
             warum: 'Ein Vorher–Nachher, das man sich vorstellen kann. „Motivierter“ ist nur eine Behauptung.'},
    schluss: {schwach: 'Vielen Dank für Ihre Aufmerksamkeit!', gut: 'Die App bereitet vor, die Meisterin entscheidet.',
              warum: 'Ein Satz, der die Idee zusammenfasst und hängen bleibt. Danke sagen kostet die wichtigsten Sekunden.'}
  };

  // Geführter Modus: einfache Fragen, daraus ein Satzvorschlag (Lückentext, keine KI)
  function satz(x) { x = String(x || '').trim().replace(/[.!?…]+$/, ''); return x ? x.charAt(0).toUpperCase() + x.slice(1) + '.' : ''; }
  function klein(x) { x = String(x || '').trim().replace(/[.!?…]+$/, ''); return x ? x.charAt(0).toLowerCase() + x.slice(1) : ''; }
  var ASSISTENT = {
    hook: {fragen: [['Wann und wo? Ein Moment im Salon.', 'z. B. Samstag, zehn Uhr, der Salon ist voll'], ['Wer soll was tun?', 'z. B. ein Lehrling soll eine Farbe anmischen'], ['Was fehlt oder geht schief?', 'z. B. niemand hat Zeit zu erklären, warum Orange durchkommt']],
           baue: function (a) { return [satz(a[0]), satz(a[1]), a[2] ? 'Und ' + klein(a[2]) + '.' : ''].filter(Boolean).join(' '); }},
    problem: {fragen: [['Was passiert heute im Alltag?', 'z. B. Ausbildung passiert zwischen zwei Kundinnen'], ['Was ist die Folge?', 'z. B. Fehler passieren am Kopf der Kundin'], ['Wen trifft es?', 'z. B. Lehrling, Ausbilderin, Kundin']],
              baue: function (a) { return [satz(a[0]), satz(a[1]), a[2] ? 'Das trifft ' + klein(a[2]) + '.' : ''].filter(Boolean).join(' '); }},
    loesung: {fragen: [['Was ist die Lösung in einem Satz?', 'z. B. kurze Einheiten, die in jeden Leerlauf passen'], ['Was tut der Lehrling damit konkret?', 'z. B. im Farblabor mischt er, bevor eine Tube aufgeht'], ['Was sieht die Meisterin?', 'z. B. wo der Lehrling sie braucht']],
              baue: function (a) { return [satz(a[0]), satz(a[1]), a[2] ? 'Die Meisterin sieht ' + klein(a[2]) + '.' : ''].filter(Boolean).join(' '); }},
    impact: {fragen: [['Was macht ein Lehrling jetzt anders als vorher?', 'aus einem echten Beleg'], ['Woran sieht man es? (Zahl, Zitat mit Erlaubnis)', 'nur Echtes, sonst leer lassen'], ['Was bedeutet das für Salon oder Branche?', 'z. B. andere Salons können das übernehmen']],
             baue: function (a) { return [satz(a[0]), satz(a[1]), satz(a[2])].filter(Boolean).join(' '); }},
    schluss: {fragen: [['Woher kommt das Projekt?', 'z. B. entwickelt in einem Wiener Salon, mit den eigenen Lehrlingen'], ['Was ist eure Haltung oder der nächste Schritt?', 'z. B. die App bereitet vor, die Meisterin entscheidet']],
              baue: function (a) { return [satz(a[0]), satz(a[1])].filter(Boolean).join(' '); }}
  };
  function assistentHtml(key) {
    var as = ASSISTENT[key];
    return '<div class="tb-d" style="margin:8px 0 4px">Beantworte kurz die Fragen, in Stichworten. Daraus wird ein Satzvorschlag, den du danach anpasst.</div>' +
      as.fragen.map(function (f, i) { return '<label class="pte-l" for="er-as-' + key + '-' + i + '">' + esc(f[0]) + '</label><input id="er-as-' + key + '-' + i + '" maxlength="200" style="margin-bottom:0" placeholder="' + esc(f[1]) + '">'; }).join('') +
      '<div class="tb-knoepfe"><button class="tb-edit" data-er-as-bau="' + key + '">Satz bauen</button></div><div id="er-as-' + key + '-vorschau"></div>';
  }
  function assistentBauen(key) {
    var as = ASSISTENT[key], a = as.fragen.map(function (f, i) { return $('er-as-' + key + '-' + i).value; });
    var text = as.baue(a), box = $('er-as-' + key + '-vorschau');
    if (!text) { box.innerHTML = '<p class="tb-d" style="margin-top:6px">Zuerst mindestens eine Frage beantworten.</p>'; return; }
    box.innerHTML = '<div class="tb-mnotiz" style="margin-top:8px">' + esc(text) + '</div><div class="tb-knoepfe"><button class="tb-edit" data-er-as-ersetzen="1">Text ersetzen</button><button class="tb-edit" data-er-as-anhaengen="1">anhängen</button></div>';
    box.querySelector('[data-er-as-ersetzen]').onclick = function () {
      var el = $('er-p-' + key);
      if (el.value.trim() && !confirm('Den Text dieses Teils durch den Vorschlag ersetzen?')) return;
      el.value = text; ER.geaendert = true; pitchAktualisieren();
    };
    box.querySelector('[data-er-as-anhaengen]').onclick = function () { einsetzen(key, text); };
  }

  // Bewertung nach der Probe (Präsentation, nicht Text)
  var PRAESENTATION = ['Frei gesprochen, nicht abgelesen', 'Ruhiges Tempo, mit Pausen', 'Blickkontakt (Kamera oder Jury)', 'Die Kernbotschaft kam klar an'];
  var WERTUNG = [[1, 'noch nicht'], [2, 'teils'], [3, 'gut']];
  function bewertungHtml() {
    return '<div class="lab" style="margin-top:12px">Wie war die Präsentation?</div>' +
      '<div class="tb-filter" style="margin-bottom:6px">' + [['ich', 'Ich selbst'], ['test', 'Testperson']].map(function (w) { return '<button data-er-bw-wer="' + w[0] + '" aria-pressed="' + (PR.bw.wer === w[0]) + '">' + w[1] + '</button>'; }).join('') + '</div>' +
      PRAESENTATION.map(function (f, i) {
        return '<div class="tb-d" style="margin-top:6px">' + esc(f) + '</div><div class="tb-filter" style="margin-bottom:0">' +
          WERTUNG.map(function (w) { return '<button data-er-bw="' + i + '" data-wert="' + w[0] + '" aria-pressed="' + (PR.bw.werte[i] === w[0]) + '">' + w[1] + '</button>'; }).join('') + '</div>';
      }).join('') +
      '<button class="btn btn-h" id="er-bw-ok" style="margin-top:10px">Bewertung merken</button><div class="tb-d" id="er-bw-info" aria-live="polite"></div>';
  }
  function bewertungVerdrahten() {
    document.querySelectorAll('[data-er-bw-wer]').forEach(function (b) { b.onclick = function () { PR.bw.wer = b.dataset.erBwWer; document.querySelectorAll('[data-er-bw-wer]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }; });
    document.querySelectorAll('[data-er-bw]').forEach(function (b) {
      b.onclick = function () { var i = +b.dataset.erBw; PR.bw.werte[i] = +b.dataset.wert; document.querySelectorAll('[data-er-bw="' + i + '"]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); };
    });
    $('er-bw-ok').onclick = function () {
      if (PR.bw.werte.some(function (x) { return !x; })) { $('er-bw-info').textContent = 'Bitte alle vier Punkte einschätzen.'; return; }
      var v = version();
      v.bewertungen = (v.bewertungen || []).concat([{datum: heuteISO(), wer: PR.bw.wer, werte: PR.bw.werte.slice(), sek: PR.marken.reduce(function (a, b) { return a + b; }, 0)}]).slice(-10);
      ER.geaendert = true;
      $('er-bw-info').textContent = '✓ Gemerkt. Wird mit „Pitch speichern“ gespeichert.';
      this.disabled = true;
    };
  }
  function verlaufText(v) {
    var b = v.bewertungen || [];
    if (!b.length) return '';
    return 'Bewertungen nach der Probe: ' + b.slice(-3).map(function (x) {
      return datumDE(x.datum) + ' ' + (x.wer === 'test' ? 'Testperson' : 'selbst') + ' ' + x.werte.reduce(function (a, y) { return a + y; }, 0) + '/12' + (x.sek ? ' (' + zeit(x.sek) + ')' : '');
    }).join(' · ');
  }

  // ── Jury-Blick mit KI (Wörni) ─────────────────────────────────────
  // Nur auf Knopfdruck. Schickt den Pitch-Text und die Titel der Belege über
  // den eigenen Proxy (claudeAnfrage in lernquiz.html, Supabase-Funktion) an
  // die KI. Keine Namen von Lehrlingen oder Kundinnen in den Pitch schreiben.
  function textSchluessel(t) { var h = 0; t = String(t); for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return String(h); }
  async function juryBlickHolen() {
    var info = $('er-p-ki-info'), knopf = $('er-p-ki');
    if (typeof claudeAnfrage !== 'function') { info.textContent = 'Der KI-Zugang ist auf dieser Seite nicht verfügbar.'; return; }
    felderLesen();
    var p = ER.akt.pitch, v = version(), m = MODI[p.modus], text = fassungText('sprechen');
    if (!PITCH_TEILE.some(function (t) { return v.teile[t.key].text.trim(); })) { info.textContent = 'Der Pitch ist noch leer.'; return; }
    var kriterien = JURY_KRITERIEN[p.modus].map(function (k, i) { return (i + 1) + '. ' + k.name + ': ' + k.frage; }).join('\n');
    var system = 'Du bist erfahrenes Jurymitglied beim ' + m.name + ' in Österreich. Worauf diese Jury schaut: ' + m.fokus + '\n' +
      'Du bewertest einen gesprochenen Pitch von ' + (p.laenge === 60 ? '60 Sekunden' : '2 Minuten') + ' für eine digitale Lern-App eines Wiener Friseursalons. ' +
      'Sei streng, fair und konkret, wie eine echte Jury. Beurteile nur, was im Text steht. Erfinde keine Fakten, Zahlen, Zitate oder Funktionen. ' +
      'Text in eckigen Klammern [Platzhalter …] gilt als noch nicht belegt. Wenn etwas fehlt, sag, was fehlt.\n' +
      'Kriterien:\n' + kriterien + '\n' +
      'Antworte NUR mit einem JSON-Objekt, ohne Markdown, in dieser Form: ' +
      '{"gesamt":"stark|solide|schwach","kriterien":[{"name":"Name wie oben","punkte":0,"begruendung":"ein kurzer Satz"}],' +
      '"staerke":"ein Satz","schwaechste_stelle":{"zitat":"wörtlich aus dem Pitch","warum":"ein Satz","vorschlag":"konkrete bessere Formulierung oder was ergänzt werden muss, ohne erfundene Fakten"},' +
      '"jury_fragen":["kritische Frage","kritische Frage"],"naechster_schritt":"ein Satz"}. ' +
      'Punkte je Kriterium 0 bis 3. Sprache: Deutsch, klar, ohne Floskeln, ohne Gedankenstrich-Ketten.';
    var user = 'PITCH (' + m.name + ', ' + (p.laenge === 60 ? '60 s' : '2 Min.') + ')\n\n' + text +
      '\n\nBELEGE, DIE IN DER EINREICHUNG GESAMMELT SIND (nur Titel)\n' + (ER.belege.length ? ER.belege.map(function (b) { return '- ' + b.titel; }).join('\n') : '(keine)');
    knopf.disabled = true; info.textContent = 'Wörni liest den Pitch wie die Jury … (bis zu 30 Sekunden)';
    var antwort = null;
    try { antwort = await claudeAnfrage(system, user, 1800); } catch (err) { antwort = null; }
    knopf.disabled = false;
    var j = null;
    try { var roh = String(antwort || '').replace(/```(json)?/g, ''); j = JSON.parse(roh.slice(roh.indexOf('{'), roh.lastIndexOf('}') + 1)); } catch (err) { j = null; }
    if (!j || !Array.isArray(j.kriterien)) { info.textContent = 'Keine verwertbare Antwort bekommen. Bitte später noch einmal versuchen.'; return; }
    var kurz = function (x, n) { return String(x || '').slice(0, n); };
    v.jury = {datum: heuteISO(), modus: p.modus, laenge: p.laenge, schluessel: textSchluessel(text),
      gesamt: ['stark', 'solide', 'schwach'].indexOf(j.gesamt) >= 0 ? j.gesamt : 'solide',
      kriterien: j.kriterien.slice(0, 10).map(function (k) { return {name: kurz(k.name, 60), punkte: Math.max(0, Math.min(3, +k.punkte || 0)), begruendung: kurz(k.begruendung, 240)}; }),
      staerke: kurz(j.staerke, 300),
      schwach: j.schwaechste_stelle ? {zitat: kurz(j.schwaechste_stelle.zitat, 300), warum: kurz(j.schwaechste_stelle.warum, 300), vorschlag: kurz(j.schwaechste_stelle.vorschlag, 400)} : null,
      fragen: (Array.isArray(j.jury_fragen) ? j.jury_fragen : []).slice(0, 3).map(function (f) { return kurz(f, 200); }),
      naechster: kurz(j.naechster_schritt, 300)};
    ER.geaendert = true;
    info.textContent = '';
    pitchAktualisieren();
  }
  var GESAMT_FARBE = {stark: STUFE.klar[2], solide: STUFE.teilweise[2], schwach: STUFE.allgemein[2]};
  function punkteText(p) { return '●●●'.slice(0, p) + '○○○'.slice(0, 3 - p); }
  function juryBlickHtml() {
    var v = version(), j = v.jury, p = ER.akt.pitch;
    if (!j) return '<p class="tb-d">Noch kein Jury-Blick für diese Fassung.</p>';
    var veraltet = j.schluessel !== textSchluessel(fassungText('sprechen'));
    return (veraltet ? '<div class="tb-d" style="color:#C44030;margin-bottom:6px">Der Pitch wurde seither geändert. Für eine aktuelle Einschätzung neu holen.</div>' : '') +
      '<div class="tb-k" style="margin-bottom:6px"><span>Einschätzung vom ' + esc(datumDE(j.datum)) + '</span><span style="color:' + (GESAMT_FARBE[j.gesamt] || 'inherit') + ';font-weight:600">' + esc(j.gesamt) + '</span></div>' +
      j.kriterien.map(function (k) { return '<div class="tb-d" style="margin-top:4px"><b>' + esc(k.name) + '</b> <span style="color:' + [STUFE.allgemein[2], STUFE.allgemein[2], STUFE.teilweise[2], STUFE.klar[2]][k.punkte] + '">' + punkteText(k.punkte) + '</span> ' + esc(k.begruendung) + '</div>'; }).join('') +
      (j.staerke ? '<div class="tb-d" style="margin-top:8px"><b>Stärke:</b> ' + esc(j.staerke) + '</div>' : '') +
      (j.schwach ? '<div class="tb-mnotiz" style="margin-top:8px"><b>Schwächste Stelle:</b> „' + esc(j.schwach.zitat) + '“<br>' + esc(j.schwach.warum) + '<br><b>Vorschlag:</b> ' + esc(j.schwach.vorschlag) + '<div id="er-p-jury-ueb"></div></div>' : '') +
      (j.fragen.length ? '<div class="tb-d" style="margin-top:8px"><b>Das würde die Jury fragen:</b></div><ul class="ber-meth" style="margin:2px 0 0">' + j.fragen.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '') +
      (j.naechster ? '<div class="tb-d" style="margin-top:8px"><b>Nächster Schritt:</b> ' + esc(j.naechster) + '</div>' : '') +
      '<div class="tb-d" style="margin-top:8px;color:#6B6455">KI-Einschätzung, kann irren. Fakten prüfst du selbst.</div>';
  }

  // ── Jury-Blick → Pitch und Video-Drehbuch ────────────────────────
  // Die schwächste Stelle aus dem Jury-Blick wird im Pitch gesucht. Der
  // Vorschlag ersetzt nur auf Knopfdruck und nach Rückfrage genau die zitierte
  // Stelle; alles andere bleibt, und es gibt „Rückgängig“. Im Video-Drehbuch
  // zeigt ein Hinweis, in welchem Teil die Stelle liegt, und eine Liste, was
  // vor dem Dreh noch offen ist. Keine neue KI, nichts wird zusätzlich gespeichert.
  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function zitatOhneZeichen(z) { return String(z || '').replace(/^[\s„“"»«'…]+|[\s„“"»«'…]+$/g, ''); }
  // Tolerant: die KI zitiert oft nicht ganz wörtlich (gekürzt mit „…“, andere
  // Anführungszeichen oder Striche, Groß/klein, Satzzeichen am Ende).
  function zitatMuster(z) {
    z = zitatOhneZeichen(z).replace(/[.!?,;:]+$/, '');
    if (z.length < 8) return null;
    function zeichen(c) {
      if (/[„“”"»«‚‘’']/.test(c)) return '[„“”"»«‚‘’\']';
      if (/[-–—]/.test(c)) return '[-–—]';
      return reEsc(c);
    }
    var teile = z.split(/\s*(?:…|\.\.\.|\[\s*…\s*\]|\(\s*…\s*\))\s*/).filter(function (t) { return t.trim().length >= 3; });
    if (!teile.length) return null;
    return new RegExp(teile.map(function (t) {
      return t.trim().split(/\s+/).map(function (w) { return w.split('').map(zeichen).join(''); }).join('\\s+');
    }).join('[\\s\\S]*?') + '[.!?…]?', 'i');
  }
  function pitchFelder() {
    return PITCH_TEILE.map(function (t) { return {key: t.key, name: t.name, id: 'er-p-' + t.key, max: 1200}; })
      .concat([{key: 'merksatz', name: 'Satz zum Merken', id: 'er-p-merksatz', max: 300}]);
  }
  function stelleFinden(zitat) {
    var re = zitatMuster(zitat), v = version();
    if (!re) return null;
    return pitchFelder().filter(function (f) { return re.test(f.key === 'merksatz' ? v.merksatz : v.teile[f.key].text); })[0] || null;
  }
  function juryUebernahmeZeigen() {
    var box = $('er-p-jury-ueb'); if (!box) return;
    var v = version(), j = v.jury, z = ER.juryZurueck;
    if (z && z.v === v) {
      box.innerHTML = '<div class="tb-knoepfe" style="margin-top:6px"><span class="tb-d" style="flex:1">✓ In „' + esc(z.name) + '“ übernommen. Dort kannst du ihn weiter anpassen.</span><button class="tb-edit" id="er-p-jury-zurueck">Rückgängig</button></div>';
      $('er-p-jury-zurueck').onclick = function () {
        var el = $(z.id); if (!el) return;
        if (el.value !== z.neu && !confirm('Seit der Übernahme hast du in „' + z.name + '“ weitergeschrieben. Trotzdem ganz auf den Stand davor zurück?')) return;
        el.value = z.alt; ER.juryZurueck = null; ER.geaendert = true; pitchAktualisieren();
      };
      return;
    }
    var st = j && j.schwach && String(j.schwach.vorschlag || '').trim() ? stelleFinden(j.schwach.zitat) : null;
    if (!st) {
      if (!(j && j.schwach && String(j.schwach.vorschlag || '').trim())) { box.innerHTML = ''; return; }
      box.innerHTML = '<div class="tb-knoepfe" style="margin-top:6px"><button class="tb-edit" id="er-p-jury-kopie">Vorschlag kopieren</button><span class="tb-d" id="er-p-jury-kopie-info" aria-live="polite"></span></div>' +
        '<div class="tb-d" style="margin-top:2px">Die zitierte Stelle ist im Pitch nicht eindeutig zu finden (geändert, gekürzt zitiert oder über zwei Teile). Vorschlag kopieren und selbst an der richtigen Stelle einfügen.</div>';
      $('er-p-jury-kopie').onclick = function () {
        var t = String(j.schwach.vorschlag).trim(), info = $('er-p-jury-kopie-info');
        function ok() { info.textContent = '✓ kopiert'; setTimeout(function () { info.textContent = ''; }, 1800); }
        function alt() {
          var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); ok(); } catch (e) { info.textContent = 'Kopieren ging nicht, bitte markieren und kopieren.'; }
          ta.remove();
        }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, alt); else alt();
      };
      return;
    }
    box.innerHTML = '<div class="tb-knoepfe" style="margin-top:6px"><button class="tb-edit" id="er-p-jury-nimm">Vorschlag in „' + esc(st.name) + '“ übernehmen</button></div>' +
      '<div class="tb-d" style="margin-top:2px">Ersetzt nur die zitierte Stelle, der übrige Text bleibt. Ist der Vorschlag eher ein Auftrag als ein fertiger Satz, lieber selbst umschreiben.</div>';
    $('er-p-jury-nimm').onclick = function () {
      var el = $(st.id), re = zitatMuster(j.schwach.zitat), vor = String(j.schwach.vorschlag).trim();
      if (!el || !re || !re.test(el.value)) { juryUebernahmeZeigen(); return; }
      if (!confirm('In „' + st.name + '“ wird ersetzt:\n„' + zitatOhneZeichen(j.schwach.zitat) + '“\n\ndurch:\n„' + vor + '“\n\nDer übrige Text bleibt, wie er ist.')) return;
      var alt = el.value;
      el.value = alt.replace(re, function (treffer) {
        var ende = (treffer.match(/[.!?…]$/) || [''])[0];
        return vor + (ende && !/[.!?…]$/.test(vor) ? ende : '');
      }).slice(0, st.max);
      ER.juryZurueck = {v: v, id: st.id, name: st.name, alt: alt, neu: el.value};
      ER.geaendert = true; pitchAktualisieren();
    };
  }
  function zahlenOhneHerkunft(alle) {
    var e = ER.akt, bekannt = {}, fremd = [];
    [e.ausgangslage, e.loesung, e.wirkung, e.kernbotschaft, e.anforderungen].concat(ER.belege.map(function (b) { return b.titel + ' ' + b.inhalt + ' ' + b.quelle; }))
      .forEach(function (t) { zahlenIn(t).forEach(function (z) { bekannt[z] = 1; }); });
    zahlenIn(alle).forEach(function (z) { if (!bekannt[z] && fremd.indexOf(z) < 0) fremd.push(z); });
    return fremd;
  }
  function videoJuryHinweisHtml() {
    var v = version(), j = v.jury;
    if (!j || !j.schwach) return '';
    var st = stelleFinden(j.schwach.zitat);
    if (!st) return '';
    var key = st.key === 'merksatz' ? 'schluss' : st.key, vb = vonBis(key), bild = v.teile[key].bild.trim();
    return '<div class="tb-mnotiz" style="margin:0 0 8px"><b>Aus dem Jury-Blick:</b> Die schwächste Stelle liegt in „' + esc(PITCH_TEIL[key].name) + '“ (' + zeit(vb[0]) + '–' + zeit(vb[1]) + '). ' +
      esc(j.schwach.warum) + ' Im Video diese Stelle zeigen statt erklären: ' +
      (bild ? 'passt „' + esc(bild) + '“ dazu, sieht man dort genau das?' : 'unter „Im Bild“ festlegen, was man in dem Moment sieht (Bildschirm, Handgriff im Salon).') + '</div>';
  }
  function vorDemDrehHtml() {
    var v = version(), out = [];
    var ohneBild = PITCH_TEILE.filter(function (t) { return !v.teile[t.key].bild.trim(); });
    if (ohneBild.length) out.push('„Im Bild“ festlegen: ' + ohneBild.map(function (t) { return t.name; }).join(', ') + '.');
    PITCH_TEILE.forEach(function (t) {
      var kl = (v.teile[t.key].text + ' ' + v.teile[t.key].bild).match(/\[[^\]]{2,120}\]/g) || [];
      if (t.key === 'schluss' && merksatzFehltImSchluss(v)) kl = kl.concat(v.merksatz.match(/\[[^\]]{2,120}\]/g) || []);
      kl.forEach(function (k) { out.push(t.name + ': ' + k + ' mit echtem Beleg füllen oder streichen.'); });
    });
    var alle = PITCH_TEILE.map(function (t) { return v.teile[t.key].text; }).concat([v.merksatz]).join('\n');
    var fremd = zahlenOhneHerkunft(alle);
    if (fremd.length) out.push('Zahl ohne Beleg: ' + fremd.slice(0, 5).map(function (z) { return '„' + z.replace('.', ',') + '“'; }).join(', ') + '. Beleg oder Screenshot bereitlegen, sonst weglassen.');
    if (!ER.belege.length) out.push('In der Einreichung gibt es noch keine Belege, die man im Video zeigen kann.');
    return '<div class="lab" style="margin-top:12px">Vor dem Dreh klären</div>' + (out.length
      ? '<ul class="ber-meth" style="margin:0">' + out.slice(0, 12).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'
      : '<div class="tb-d">✓ Nichts offen: Jeder Teil hat ein Bild, keine Platzhalter, jede Zahl steht in Einreichung oder Belegen.</div>');
  }

  function pitchZeigen() {
    var e = ER.akt;
    if (!e.pitch) {
      $('er-tab').innerHTML = '<p class="mb-sub">Der Pitch braucht noch die Datenbank-Änderung (supabase/20261128_einreichungen_pitch.sql im Supabase SQL-Editor ausführen).</p>';
      return;
    }
    var p = e.pitch, v = version(), m = MODI[p.modus], g = grenzen();
    ER.fassung = ER.fassung || 'sprechen'; ER.grenze = ER.grenze || 1000;
    var h = '<p class="mb-sub">Fünf Teile, für die Jury, die du wählst. Die Bausteine kommen wörtlich aus deiner Einreichung und deinen Belegen, keine KI. Der Entwurf nennt nur, was die App wirklich kann; echte Belege kommen in die [Platzhalter]. Jede Jury und Länge hat eine eigene Fassung.</p>' +
      '<div class="pte-l" style="margin-top:0">Jury</div>' + filterHtml('data-er-modus', MODUS_LISTE.map(function (k) { return [k, MODI[k].name]; }), p.modus) +
      '<div class="tb-mnotiz" style="margin:-6px 0 12px"><b>Worauf diese Jury schaut:</b> ' + esc(m.fokus) + '<br><b>Ton:</b> ' + esc(m.stil) + '</div>' +
      '<div class="pte-l" style="margin-top:0">Länge</div>' + filterHtml('data-er-laenge', LAENGEN, p.laenge) +
      '<div class="pte-l" style="margin-top:0">Sprechtempo</div>' + filterHtml('data-er-tempo', TEMPI.map(function (t) { return [t[0], t[2] + ' · ' + t[1] + ' Wörter/Min.']; }), p.tempo) +
      '<div class="tb-knoepfe" style="margin:-4px 0 14px"><button class="tb-edit" id="er-p-vorlage">Entwurf für ' + esc(m.kurz) + ' · ' + (p.laenge === 60 ? '60 s' : '2 Min.') + ' einsetzen</button></div>' +
      '<div class="tb-mnotiz" id="er-p-next" style="margin:0 0 14px"></div>';
    PITCH_TEILE.forEach(function (t, i) {
      var x = v.teile[t.key];
      h += '<div class="tb-e" id="er-p-' + t.key + '-karte" style="border-left-color:#E4DBC5;padding:14px;margin-bottom:12px">' +
        '<div class="lab">' + zeit(g[i]) + '–' + zeit(g[i + 1]) + ' · ' + esc(t.name) + '</div>' +
        '<p class="tb-d">' + esc(t.frage) + '</p>' +
        '<p class="tb-d" style="margin-bottom:8px"><b>' + esc(m.kurz) + ':</b> ' + esc(m.tipps[t.key]) + '</p>' +
        (t.key === 'hook' ? '<div class="pte-l" style="margin-top:0">Gerüst</div><div class="tb-knoepfe" style="margin-top:0">' +
          HOOK_MUSTER.map(function (mu, j) { return '<button class="tb-edit" data-er-muster="' + j + '">' + esc(mu[0]) + '</button>'; }).join('') +
          '</div><div class="tb-d" id="er-p-muster-info" style="margin-top:4px"></div>' : '') +
        '<label class="pte-l" for="er-p-' + t.key + '">Gesprochen</label><textarea id="er-p-' + t.key + '" data-er-p rows="5" maxlength="1200">' + esc(x.text) + '</textarea>' +
        '<div class="tb-d" id="er-p-' + t.key + '-zeit"></div>' +
        '<div id="er-p-' + t.key + '-saetze"></div>' +
        '<label class="pte-l" for="er-p-' + t.key + '-bild">Im Bild <span>(fürs Video, z. B. welcher Bildschirm)</span></label>' +
        '<input id="er-p-' + t.key + '-bild" data-er-p maxlength="200" style="margin-bottom:0" value="' + esc(x.bild) + '">' +
        '<div class="tb-knoepfe"><button class="tb-edit" data-er-hilfe="' + t.key + '" aria-expanded="false">Hilfe beim Schreiben</button>' +
        '<button class="tb-edit" data-er-bsp="' + t.key + '" aria-expanded="false">Beispiel</button>' +
        '<button class="tb-edit" data-er-bst="' + t.key + '" aria-expanded="false">Bausteine aus der Einreichung</button></div>' +
        '<div id="er-p-' + t.key + '-hilfe" hidden>' + assistentHtml(t.key) + '</div>' +
        '<div id="er-p-' + t.key + '-bsp" hidden><div class="tb-d" style="margin-top:8px"><b>Schwach:</b> „' + esc(BEISPIELE[t.key].schwach) + '“</div>' +
          '<div class="tb-d" style="margin-top:4px"><b>Stark:</b> „' + esc(BEISPIELE[t.key].gut) + '“</div>' +
          '<div class="tb-mnotiz">' + esc(BEISPIELE[t.key].warum) + '</div></div>' +
        '<div id="er-p-' + t.key + '-bst" hidden></div></div>';
    });
    h += '<div class="paz-karte"><div class="lab">Satz zum Merken</div>' +
      '<p class="tb-d" style="margin-bottom:8px">Der eine Satz, den die Jury beim Rausgehen noch im Kopf hat. Kurz, ohne Fachwort. Er kommt ans Ende des Abschlusses.</p>' +
      '<textarea id="er-p-merksatz" data-er-p rows="2" maxlength="300">' + esc(v.merksatz) + '</textarea>' +
      (String(e.kernbotschaft || '').trim() ? '<div class="tb-knoepfe"><button class="tb-edit" id="er-p-kern">Kernbotschaft übernehmen</button></div>' : '') + '</div>' +
      '<div class="paz-karte"><div class="lab">Gesamt</div><div class="tb-w" id="er-p-gesamt"></div><div class="tb-d" id="er-p-letzte"></div>' +
      '<button class="btn btn-h" id="er-p-probe" style="margin-top:10px">▶ Probe mit Stoppuhr</button></div>' +
      '<div class="paz-karte"><div class="lab">Jury-Bewertung · Bogen</div>' +
        '<p class="tb-d" style="margin-bottom:8px">So wie ' + esc(m.kurz) + ' bewertet, Kriterium für Kriterium, 0 bis 3 Punkte. Die App liest dafür Signale im Text (kommt ein Lehrling vor, gibt es ein Vorher–Nachher, einen Beleg). Ob der Pitch inhaltlich überzeugt, zeigt dir der Jury-Blick oder eine Testperson.</p>' +
        '<div id="er-p-bogen"></div></div>' +
      '<div class="paz-karte"><div class="lab">Jury-Blick mit KI</div>' +
        '<p class="tb-d" style="margin-bottom:8px">Wörni liest den Pitch wie die Jury von ' + esc(m.kurz) + ' und sagt, was trägt, was fehlt und was die Jury fragen würde. Dafür gehen der Pitch-Text und die Titel deiner Belege an den KI-Dienst. Keine Namen von Lehrlingen oder Kundinnen in den Pitch schreiben.</p>' +
        '<div id="er-p-jury"></div>' +
        '<button class="btn btn-h" id="er-p-ki" style="margin-top:10px">✦ Jury-Blick holen</button><div class="tb-d" id="er-p-ki-info" aria-live="polite" style="margin-top:6px"></div></div>' +
      '<div class="paz-karte"><div class="lab">Auffällig im Pitch</div><div id="er-p-auff"></div></div>' +
      '<div class="paz-karte"><div class="lab">Fassung</div>' + filterHtml('data-er-fassung', FASSUNGEN, ER.fassung) +
      '<div id="er-p-fassung"></div>' +
      '<div class="tb-knoepfe"><button class="tb-edit" id="er-p-kopieren">Text kopieren</button><span class="tb-d" id="er-p-kopiert" aria-live="polite"></span></div></div>' +
      stresstestHtml() +
      '<div id="er-fehler" class="pte-fehler" aria-live="polite"></div>' +
      '<button class="btn btn-g" id="er-p-speichern" style="margin:6px 0 20px">Pitch speichern</button>';
    $('er-tab').innerHTML = h;

    var warten = null;
    $('er-tab').querySelectorAll('[data-er-p]').forEach(function (el) {
      el.addEventListener('input', function () {
        ER.geaendert = true;
        clearTimeout(warten); warten = setTimeout(pitchAktualisieren, 250);
      });
    });
    function umschalten(attr, feld, zahl) {
      $('er-tab').querySelectorAll('[' + attr + ']').forEach(function (b) {
        b.onclick = function () {
          felderLesen();   // aktuelle Fassung zuerst merken
          var wert = b.getAttribute(attr);
          ER.akt.pitch[feld] = zahl ? +wert : wert; ER.geaendert = true;
          var y = window.scrollY; pitchZeigen(); window.scrollTo(0, y);
        };
      });
    }
    umschalten('data-er-modus', 'modus');
    umschalten('data-er-laenge', 'laenge', true);
    $('er-tab').querySelectorAll('[data-er-tempo]').forEach(function (b) {
      b.onclick = function () {
        ER.akt.pitch.tempo = b.dataset.erTempo; ER.geaendert = true;
        document.querySelectorAll('[data-er-tempo]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        pitchAktualisieren();
      };
    });
    $('er-p-vorlage').onclick = vorlageEinsetzen;
    function aufzu(attr, endung, beimOeffnen) {
      $('er-tab').querySelectorAll('[' + attr + ']').forEach(function (b) {
        b.onclick = function () {
          var key = b.getAttribute(attr), box = $('er-p-' + key + endung), auf = box.hidden;
          box.hidden = !auf; b.setAttribute('aria-expanded', String(auf));
          if (auf && beimOeffnen) beimOeffnen(key);
        };
      });
    }
    aufzu('data-er-hilfe', '-hilfe');
    aufzu('data-er-bsp', '-bsp');
    $('er-tab').querySelectorAll('[data-er-as-bau]').forEach(function (b) { b.onclick = function () { assistentBauen(b.dataset.erAsBau); }; });
    $('er-p-ki').onclick = juryBlickHolen;
    $('er-tab').querySelectorAll('[data-er-muster]').forEach(function (b) {
      b.onclick = function () {
        var mu = HOOK_MUSTER[+b.dataset.erMuster];
        $('er-p-muster-info').textContent = mu[0] + ': ' + mu[1] + ' Die Lücken (…) füllst du mit deinem echten Beispiel.';
        einsetzen('hook', mu[2]);
      };
    });
    $('er-tab').querySelectorAll('[data-er-bst]').forEach(function (b) {
      b.onclick = function () {
        var box = $('er-p-' + b.dataset.erBst + '-bst'), auf = box.hidden;
        box.hidden = !auf; b.setAttribute('aria-expanded', String(auf));
        if (auf) bausteineZeigen(b.dataset.erBst);
      };
    });
    if ($('er-p-kern')) $('er-p-kern').onclick = function () {
      var el = $('er-p-merksatz');
      if (el.value.trim() && !confirm('Den Satz zum Merken durch die Kernbotschaft ersetzen?')) return;
      el.value = String(ER.akt.kernbotschaft || '').trim().slice(0, 300); ER.geaendert = true; pitchAktualisieren();
    };
    $('er-tab').querySelectorAll('[data-er-fassung]').forEach(function (b) {
      b.onclick = function () {
        ER.fassung = b.dataset.erFassung;
        document.querySelectorAll('[data-er-fassung]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        fassungZeigen();
      };
    });
    $('er-tab').querySelectorAll('[data-er-vorschlag]').forEach(function (b) {
      b.onclick = function () {
        var i = +b.dataset.erVorschlag, el = $('er-p-a' + i);
        if (el.value.trim() && !confirm('Deine Antwort durch den Vorschlag ersetzen?')) return;
        el.value = FRAGEN[ER.akt.pitch.modus][i].a; ER.geaendert = true; pitchAktualisieren();
      };
    });
    $('er-p-kopieren').onclick = kopieren;
    $('er-p-probe').onclick = function () { probeStarten('pitch'); };
    $('er-p-fragen').onclick = function () { probeStarten('fragen'); };
    $('er-p-speichern').onclick = async function () {
      this.disabled = true;
      var ok = await speichern();
      this.disabled = false;
      if (ok) { this.textContent = '✓ Gespeichert'; var b = this; setTimeout(function () { b.textContent = 'Pitch speichern'; }, 1800); }
    };
    pitchAktualisieren();
  }

  function stresstestHtml() {
    var p = ER.akt.pitch, m = MODI[p.modus], ziel = Math.round(ANTWORT_SEK * TEMPO[p.tempo] / 60);
    return '<div class="paz-karte"><div class="lab">Jury-Stresstest · ' + esc(m.kurz) + '</div>' +
      '<p class="tb-d" style="margin-bottom:8px">Die Fragen, die diese Jury am ehesten stellt. Ziel: eine Antwort in etwa ' + ANTWORT_SEK + ' Sekunden, das sind rund ' + ziel + ' Wörter. Der Vorschlag nennt nur, was die App kann; [Platzhalter] mit echten Belegen füllen. Merk dir pro Antwort einen Kernsatz, nicht den ganzen Text.</p>' +
      FRAGEN[p.modus].map(function (q, i) {
        return '<div class="tb-e" id="er-p-a' + i + '-karte" style="border-left-color:#E4DBC5">' +
          (q.nach ? '<div class="lab" style="margin-bottom:2px">Die Jury bohrt nach</div>' : '') +
          '<div class="tb-w">' + (i + 1) + '. „' + esc(q.f) + '“</div>' +
          '<label class="pte-l" for="er-p-a' + i + '">Deine Antwort</label><textarea id="er-p-a' + i + '" data-er-p rows="3" maxlength="600">' + esc(p.antworten[p.modus][i]) + '</textarea>' +
          '<div class="tb-d" id="er-p-a' + i + '-zeit"></div>' +
          '<div class="tb-knoepfe"><button class="tb-edit" data-er-vorschlag="' + i + '">Vorschlag einsetzen</button></div></div>';
      }).join('') +
      '<button class="btn btn-h" id="er-p-fragen" style="margin-top:6px">▶ Fragen üben mit Stoppuhr</button></div>';
  }

  function vorlageEinsetzen() {
    var p = ER.akt.pitch, vl = PITCH_VORLAGEN[p.modus][p.laenge];
    var belegt = PITCH_TEILE.some(function (t) { return $('er-p-' + t.key).value.trim() || $('er-p-' + t.key + '-bild').value.trim(); }) || $('er-p-merksatz').value.trim();
    if (belegt && !confirm('Diese Fassung (' + MODI[p.modus].kurz + ', ' + (p.laenge === 60 ? '60 Sekunden' : '2 Minuten') + ') durch den Entwurf ersetzen? Was du hier geschrieben hast, geht verloren.')) return;
    PITCH_TEILE.forEach(function (t) {
      $('er-p-' + t.key).value = vl[t.key] || '';
      $('er-p-' + t.key + '-bild').value = (vl.bild && vl.bild[t.key]) || '';
    });
    $('er-p-merksatz').value = vl.merksatz || '';
    ER.geaendert = true;
    pitchAktualisieren();
  }

  function einsetzen(key, text) {
    var el = $('er-p-' + key);
    el.value = (el.value.trim() ? el.value.replace(/\s+$/, '') + ' ' : '') + text;
    el.value = el.value.slice(0, 1200);
    ER.geaendert = true;
    pitchAktualisieren();
    if (!$('er-p-' + key + '-bst').hidden) bausteineZeigen(key);
  }

  function bausteine(key) {
    var e = ER.akt, out = [];
    PITCH_TEIL[key].quellen.forEach(function (q) {
      if (q === 'belege') {
        ER.belege.forEach(function (b) {
          var erster = saetze(b.inhalt)[0] || String(b.inhalt || '').trim();
          out.push({quelle: 'Beleg · ' + (ART_NAME[b.art] || b.art), text: (b.titel + (erster ? '. ' + erster : '')).replace(/\.\.+/g, '.').slice(0, 400)});
        });
      } else if (q === 'kernbotschaft') {
        if (String(e.kernbotschaft || '').trim()) out.push({quelle: 'Kernbotschaft', text: e.kernbotschaft.trim()});
      } else {
        saetze(e[q]).forEach(function (s) { out.push({quelle: ABSCHNITT_NAME[q], text: s}); });
      }
    });
    return out.slice(0, 14);
  }
  function bausteineZeigen(key) {
    var box = $('er-p-' + key + '-bst'), liste = bausteine(key), drin = $('er-p-' + key).value;
    if (!liste.length) {
      box.innerHTML = '<p class="tb-d" style="margin-top:8px">Dazu steht in der Einreichung noch nichts. Zuerst im Reiter „Einreichung“ ausfüllen: ' +
        PITCH_TEIL[key].quellen.map(function (q) { return q === 'belege' ? 'Belege' : q === 'kernbotschaft' ? 'Kernbotschaft' : ABSCHNITT_NAME[q]; }).join(', ') + '.</p>';
      return;
    }
    box.innerHTML = '<p class="tb-d" style="margin:8px 0 2px">Wörtlich aus deiner Einreichung. Übernehmen hängt den Satz an, danach fürs Sprechen kürzen.</p>' +
      liste.map(function (b, i) {
        var schon = drin.indexOf(b.text) >= 0;
        return '<div class="tb-knoepfe" style="margin-top:6px;flex-wrap:nowrap;align-items:flex-start"><span class="tb-d" style="flex:1"><b>' + esc(b.quelle) + '</b> · ' + esc(b.text) + '</span>' +
          (schon ? '<span class="tb-d">✓ drin</span>' : '<button class="tb-edit" data-er-nimm="' + i + '">übernehmen</button>') + '</div>';
      }).join('');
    box.querySelectorAll('[data-er-nimm]').forEach(function (b) { b.onclick = function () { einsetzen(key, liste[+b.dataset.erNimm].text); }; });
  }

  function pitchAktualisieren() {
    if (!$('er-p-hook')) return;
    felderLesen();
    var p = ER.akt.pitch, v = version(), wpm = TEMPO[p.tempo], gesamt = 0, woerterGesamt = 0;
    PITCH_TEILE.forEach(function (t) {
      var vb = vonBis(t.key), plan = vb[1] - vb[0];
      var text = v.teile[t.key].text + (t.key === 'schluss' && merksatzFehltImSchluss(v) ? ' ' + v.merksatz : '');
      var n = wortZahl(text), s = sek(text), st = zeitStufe(s, plan, n);
      gesamt += s; woerterGesamt += n;
      $('er-p-' + t.key + '-zeit').innerHTML = n
        ? '<span style="color:' + st[2] + ';font-weight:600">ca. ' + s + ' s</span> von ' + plan + ' s · ' + n + ' Wörter' + (t.key === 'schluss' && merksatzFehltImSchluss(v) ? ' (mit Satz zum Merken)' : '') +
          (st === STUFE.allgemein ? ' – kürzen, etwa auf ' + Math.round(plan * wpm / 60) + ' Wörter' : st === STUFE.teilweise ? ' – hier ist noch Luft' : '')
        : 'Noch leer · Ziel ' + plan + ' s, das sind etwa ' + Math.round(plan * wpm / 60) + ' Wörter';
      $('er-p-' + t.key + '-karte').style.borderLeftColor = st ? st[2] : '#E4DBC5';
      var sh = satzHinweise(v.teile[t.key].text);
      $('er-p-' + t.key + '-saetze').innerHTML = sh.length ? '<ul class="ber-meth" style="margin:4px 0 0">' + sh.map(function (x) {
        return '<li><b>„' + esc(x.satz.length > 60 ? x.satz.slice(0, 57) + ' …' : x.satz) + '“</b> ' + esc(x.h.join(' · ')) + '</li>'; }).join('') + '</ul>' : '';
    });
    var g = gesamt > p.laenge * 1.04 ? STUFE.allgemein : STUFE.klar;
    $('er-p-gesamt').innerHTML = '<span style="color:' + (woerterGesamt ? g[2] : 'inherit') + '">ca. ' + zeit(gesamt) + '</span> von ' + zeit(p.laenge) + ' · ' + woerterGesamt + ' Wörter';
    var pr = v.probe;
    $('er-p-letzte').textContent = pr && Array.isArray(pr.sek) && pr.sek.length
      ? 'Letzte Probe' + (pr.datum ? ' am ' + datumDE(pr.datum) : '') + ': ' + zeit(pr.sek.reduce(function (a, b) { return a + b; }, 0)) + ' (' + pr.sek.map(zeit).join(' · ') + ')'
      : 'Die Zeit ist geschätzt. Genau weißt du es erst nach einer Probe laut gesprochen.';
    var vt = verlaufText(v);
    if (vt) $('er-p-letzte').textContent += ' ' + vt;
    var bogen = bogenBerechnen(gesamt), anteil = bogen.anteil;
    var ampel = anteil >= 0.75 ? [STUFE.klar[2], 'stark'] : anteil >= 0.5 ? [STUFE.teilweise[2], 'solide, nachschärfen'] : [STUFE.allgemein[2], 'noch schwach'];
    var anf = String(ER.akt.anforderungen || '').trim() ? anforderungenPruefen(bogen.liste.length ? bogenKontext(gesamt).alle : '') : [];
    $('er-p-bogen').innerHTML = '<div class="tb-w" style="color:' + ampel[0] + '">' + bogen.summe + ' von ' + bogen.max + ' Punkten · ' + ampel[1] + '</div>' +
      bogen.liste.map(function (k) {
        var farbe = [STUFE.allgemein[2], STUFE.allgemein[2], STUFE.teilweise[2], STUFE.klar[2]][k.p];
        return '<div class="tb-e" style="border-left-color:' + farbe + ';margin:8px 0 0"><div class="tb-k"><span><b>' + esc(k.name) + '</b></span><span style="color:' + farbe + ';font-weight:600">' + punkteText(k.p) + '</span></div>' +
          '<div class="tb-d">' + esc(k.grund) + '</div>' + (k.tipp ? '<div class="tb-d" style="margin-top:2px"><b>So holst du den Punkt:</b> ' + esc(k.tipp) + '</div>' : '') + '</div>';
      }).join('') +
      (anf.length ? '<div class="lab" style="margin-top:12px">Anforderungen der Ausschreibung</div>' + anf.map(function (a) {
        return '<div class="tb-d" style="margin-top:4px">' + (a.ok ? '✓' : '⚠️') + ' ' + esc(a.zeile) + (a.ok ? '' : ' <i>(im Pitch kaum vorhanden)</i>') + '</div>'; }).join('')
        : '<div class="tb-d" style="margin-top:10px">Tipp: Die Kriterien aus der Ausschreibung ins Feld „Anforderungen“ (Reiter „Einreichung“) kopieren. Dann prüft der Bogen auch die.</div>');
    $('er-p-next').innerHTML = '<b>Als Nächstes:</b> ' + esc(naechsterSchritt(bogen, gesamt));
    $('er-p-jury').innerHTML = juryBlickHtml();
    juryUebernahmeZeigen();
    var auff = pitchAuffaelligkeiten(gesamt);
    $('er-p-auff').innerHTML = auff.length
      ? '<ul class="ber-meth" style="margin:0">' + auff.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'
      : '<div class="tb-mnotiz" style="margin-top:0">Formal fällt nichts auf. Ob der Pitch trägt, merkst du beim lauten Proben vor jemandem, der die App nicht kennt.</div>';
    FRAGEN[p.modus].forEach(function (q, i) {
      var a = p.antworten[p.modus][i], n = wortZahl(a), s = sek(a);
      var st = !n ? null : s > ANTWORT_SEK * 1.25 ? STUFE.allgemein : s > ANTWORT_SEK ? STUFE.teilweise : STUFE.klar;
      $('er-p-a' + i + '-zeit').innerHTML = n ? '<span style="color:' + st[2] + ';font-weight:600">ca. ' + s + ' s</span> von ' + ANTWORT_SEK + ' s · ' + n + ' Wörter' +
        (/\[platzhalter/i.test(a) ? ' · Platzhalter noch offen' : '') : 'Noch keine Antwort';
      $('er-p-a' + i + '-karte').style.borderLeftColor = st ? st[2] : '#E4DBC5';
    });
    fassungZeigen();
  }

  function zahlenIn(t) {
    return (String(t || '').match(/\d+(?:[.,]\d+)?/g) || []).map(function (z) { return z.replace(',', '.'); });
  }
  function pitchAuffaelligkeiten(gesamt) {
    var e = ER.akt, p = e.pitch, v = version(), out = [];
    var texte = PITCH_TEILE.map(function (t) { return v.teile[t.key].text; });
    var alle = texte.concat([v.merksatz]).join('\n');
    var leer = PITCH_TEILE.filter(function (t) { return !v.teile[t.key].text.trim(); });
    if (leer.length === PITCH_TEILE.length) return ['Noch leer. Tipp: „Entwurf einsetzen“ oder bei jedem Teil „Bausteine aus der Einreichung“ öffnen und passende Sätze übernehmen.'];
    if (leer.length) out.push('Noch leer: ' + leer.map(function (t) { return t.name; }).join(', ') + '.');
    var platz = (alle.match(/\[platzhalter/gi) || []).length;
    if (platz) out.push(platz + (platz === 1 ? ' Platzhalter ist' : ' Platzhalter sind') + ' noch offen. Vor dem Dreh mit echten Belegen füllen oder streichen.');
    PITCH_TEILE.forEach(function (t) {
      var vb = vonBis(t.key), plan = vb[1] - vb[0], s = sek(v.teile[t.key].text + (t.key === 'schluss' && merksatzFehltImSchluss(v) ? ' ' + v.merksatz : ''));
      if (s > plan * 1.15) out.push(t.name + ': ca. ' + s + ' s statt ' + plan + ' s.');
    });
    if (gesamt > p.laenge * 1.04) out.push('Insgesamt ca. ' + zeit(gesamt) + ', über ' + zeit(p.laenge) + '. Was kann weg, ohne dass der Kern fehlt?');
    else if (!leer.length && gesamt < p.laenge * 0.75) out.push('Insgesamt erst ca. ' + zeit(gesamt) + '. Platz für einen konkreten Beleg mehr.');
    if (/^\s*(wir|unser\w*|ich|mein\w*|die app|unsere app|great hair day|die great hair day)\b/i.test(v.teile.hook.text))
      out.push('Der Hook beginnt bei euch. Stärker ist ein Einstieg beim Publikum: ein Moment aus dem Salon, eine Frage, eine Zahl.');
    var allg = allgemeineWoerter(alle);
    if (allg.length) out.push('Allgemeine Wörter: ' + allg.slice(0, 5).map(function (w) { return '„' + w + '“'; }).join(', ') + ' – lieber zeigen, woran man es sieht.');
    if (/\bbis zu\b/i.test(alle)) out.push('„bis zu …“ klingt nach Werbung. Besser die echte Zahl aus einem Beleg, mit Zeitraum.');
    var fremd = zahlenOhneHerkunft(alle);
    if (fremd.length) out.push('Zahl ohne Herkunft: ' + fremd.slice(0, 5).map(function (z) { return '„' + z.replace('.', ',') + '“'; }).join(', ') + ' – steht weder in der Einreichung noch in einem Beleg. Dort ergänzen oder weglassen.');
    var lang = 0;
    texte.forEach(function (t) { String(t).split(/[.!?…]+\s+/).forEach(function (s) { if (wortZahl(s) > 25) lang++; }); });
    if (lang) out.push(lang + (lang === 1 ? ' Satz hat' : ' Sätze haben') + ' mehr als 25 Wörter, gesprochen schwer zu folgen. Teilen.');
    var imp = v.teile.impact.text;
    if (imp.trim() && !hatKonkretes(imp.replace(/\[platzhalter[^\]]*\]/gi, ''))) out.push('Im Impact steht noch kein konkreter Beleg (Beobachtung, Zitat, Zahl).');
    if (p.modus === 'digitalisierung' && imp.trim() && !/\d/.test(imp.replace(/\[platzhalter[^\]]*\]/gi, ''))) out.push('Mercur Digitalisierung: Diese Jury fragt nach Zahlen. Im Impact steht noch keine (aus einem Beleg).');
    if (p.modus === 'staatspreis' && !/lehrling|auszubildend/i.test(alle)) out.push('Staatspreis: Lehrlinge kommen im Pitch nicht vor.');
    if (p.modus === 'kreativitaet' && !/ausprobier|spiel|fehler|mutig|experiment/i.test(alle)) out.push('Mercur Kreativität: Der geschützte Raum zum Ausprobieren kommt nicht vor.');
    if (!ER.belege.length) out.push('In der Einreichung gibt es noch keine Belege. Ohne Beleg bleibt der Pitch eine Behauptung.');
    var m = v.merksatz.trim();
    if (!m) out.push('Satz zum Merken fehlt.');
    else if (wortZahl(m) > 15) out.push('Der Satz zum Merken hat ' + wortZahl(m) + ' Wörter. Unter 15 bleibt er eher hängen.');
    return out;
  }

  function fassungText(f) {
    var v = version(), g = grenzen();
    function schlussText(t) { return v.teile[t.key].text.trim() + (t.key === 'schluss' && merksatzFehltImSchluss(v) ? (v.teile.schluss.text.trim() ? ' ' : '') + v.merksatz.trim() : ''); }
    if (f === 'video') {
      return PITCH_TEILE.map(function (t, i) {
        var x = v.teile[t.key], ton = schlussText(t);
        return zeit(g[i]) + '–' + zeit(g[i + 1]) + ' · ' + t.name + '\nIm Bild: ' + (x.bild.trim() || '(noch offen)') + '\nTon: ' + (ton.trim() || '(noch leer)');
      }).join('\n\n');
    }
    if (f === 'schrift') {
      var absaetze = PITCH_TEILE.map(function (t) { return v.teile[t.key].text.trim(); }).filter(Boolean);
      if (v.merksatz.trim()) absaetze.unshift(v.merksatz.trim());
      return absaetze.join('\n\n');
    }
    var teile = PITCH_TEILE.map(function (t, i) { return '[' + zeit(g[i]) + '] ' + t.name + '\n' + (v.teile[t.key].text.trim() || '(noch leer)'); });
    if (merksatzFehltImSchluss(v)) teile.push('Zum Schluss:\n' + v.merksatz.trim());
    return teile.join('\n\n');
  }
  function fassungZeigen() {
    var box = $('er-p-fassung'); if (!box) return;
    var t = fassungText(ER.fassung), h = '';
    if (ER.fassung === 'video') {
      var v = version(), offen = PITCH_TEILE.filter(function (x) { return !v.teile[x.key].bild.trim(); }).length;
      h += '<p class="tb-d" style="margin-bottom:8px">Bild und Ton nebeneinander zum Drehen. Den Ton auch als Untertitel einblenden, viele schauen ohne Ton. In der moment app unter „Pitch zu Reel“ einfügen, dort wird daraus ein Reel.' +
        (offen ? ' Bei ' + offen + (offen === 1 ? ' Teil' : ' Teilen') + ' fehlt noch „Im Bild“.' : '') + '</p>';
    } else if (ER.fassung === 'schrift') {
      var n = t.length, ueber = n > ER.grenze;
      h += '<p class="tb-d" style="margin-bottom:6px">Für Formularfelder: Satz zum Merken zuerst, dann die fünf Teile als Absätze. Fürs Lesen darfst du ausführlicher sein als beim Sprechen.</p>' +
        '<div class="tb-filter" style="margin-bottom:6px">' + GRENZEN.map(function (gz) { return '<button data-er-grenze="' + gz + '" aria-pressed="' + (ER.grenze === gz) + '">' + gz + ' Zeichen</button>'; }).join('') + '</div>' +
        '<div class="tb-d" style="margin-bottom:6px' + (ueber ? ';color:#C44030;font-weight:600' : '') + '">' + n + ' von ' + ER.grenze + ' Zeichen' + (ueber ? ' – ' + (n - ER.grenze) + ' zu viel' : '') + '</div>';
    } else {
      h += '<p class="tb-d" style="margin-bottom:8px">Zum Ausdrucken oder als Spickzettel. Laut proben, nicht auswendig lernen, Stichworte reichen. Für die moment app („Pitch zu Reel“) diesen Text kopieren.</p>';
    }
    h += '<div class="tb-e" style="border-left-color:#896C32;white-space:pre-line;font-size:13px;line-height:1.5;color:#211D17">' + esc(t) + '</div>';
    if (ER.fassung === 'video') h += videoJuryHinweisHtml() + vorDemDrehHtml();
    box.innerHTML = h;
    box.querySelectorAll('[data-er-grenze]').forEach(function (b) { b.onclick = function () { ER.grenze = +b.dataset.erGrenze; fassungZeigen(); }; });
  }
  function kopieren() {
    var t = fassungText(ER.fassung), info = $('er-p-kopiert');
    function ok() { info.textContent = '✓ kopiert'; setTimeout(function () { info.textContent = ''; }, 1800); }
    function alt() {
      var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); ok(); } catch (e) { info.textContent = 'Kopieren ging nicht, bitte markieren und kopieren.'; }
      ta.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, alt); else alt();
  }

  // ── Tab „Kurzbeschreibung“ ────────────────────────────────────────
  // Eine Seite über das Angebot, für eine Förderstelle, für Salons oder für
  // Investoren. Die Fragen sind für alle gleich (einmal beantworten), jeder
  // Empfänger bekommt nur seine Teile in seiner Reihenfolge. Nichts wird
  // erfunden: Bausteine kommen wörtlich aus der Einreichung und den Belegen.
  // Die Förderung kommt erst in den Text, wenn sie als schriftlich bestätigt
  // abgehakt ist – sonst würde man etwas versprechen, das nicht feststeht.
  var KURZ_FELDER = [
    {key: 'kursname', name: 'Name des Angebots', frage: 'Wie heißt das Angebot? Bei Förderstellen als Kurs oder Lehrgang benennen.', bsp: 'z. B. Great Hair Day Academy – digitaler Lehrgang für Friseurlehrlinge', zeilen: 1, max: 160},
    {key: 'anbieter', name: 'Anbieter', frage: 'Wer bietet es an? Betrieb, Ort, seit wann.', bsp: 'z. B. Salon A great hair day, Wien, Lehrbetrieb seit …', zeilen: 2, max: 400},
    {key: 'zielgruppe', name: 'Für wen', frage: 'Wer nimmt teil, und wer zahlt? Lehrlinge welches Lehrjahrs, Ausbilderinnen, Salons welcher Größe?', bsp: 'z. B. Lehrlinge im 1. bis 3. Lehrjahr und ihre Ausbilderinnen in Friseursalons', zeilen: 3, max: 800, aus: 'kernbotschaft'},
    {key: 'problem', name: 'Warum es das braucht', frage: 'Welches Problem haben Salons und Lehrlinge heute? Ein konkretes Beispiel aus dem Alltag.', zeilen: 4, max: 1500, aus: 'ausgangslage'},
    {key: 'lernziele', name: 'Lernziele', frage: 'Was können die Teilnehmenden danach, was sie vorher nicht konnten? Am besten als Liste, jede Zeile beginnt mit einem Tun-Wort.', bsp: 'z. B. Farbnummern lesen und eine Rezeptur erklären', zeilen: 5, max: 1500, aus: 'wirkung'},
    {key: 'inhalte', name: 'Inhalte', frage: 'Welche Themen oder Module gibt es? Nur, was die App heute wirklich enthält.', zeilen: 5, max: 1500, aus: 'loesung'},
    {key: 'umfang', name: 'Umfang', frage: 'Wie viele Stunden, über welchen Zeitraum? Förderstellen rechnen mit Stunden.', bsp: 'z. B. 40 Lernstunden über 6 Monate, davon … im Salon', zeilen: 2, max: 400},
    {key: 'lernform', name: 'Lernform', frage: 'Wie wird gelernt? Am Handy, im Salon, mit der Ausbilderin, mit Prüfungen?', zeilen: 3, max: 800},
    {key: 'nachweis', name: 'Teilnahme und Nachweis', frage: 'Wie wird die Teilnahme nachgewiesen? Was zeichnet die App auf, gibt es eine Bestätigung am Ende?', zeilen: 3, max: 800},
    {key: 'qualitaet', name: 'Wer dahinter steht', frage: 'Wer hat die Inhalte erstellt, mit welcher Ausbildung und Erfahrung? Gibt es Auszeichnungen oder Zertifikate?', zeilen: 3, max: 800},
    {key: 'ergebnisse', name: 'Erste Ergebnisse', frage: 'Was zeigt, dass es wirkt? Zahlen, Rückmeldungen, Vorher–Nachher. Nur Echtes.', zeilen: 4, max: 1500, aus: 'belege'},
    {key: 'preis', name: 'Preis', frage: 'Was kostet es, für wen, wie oft? Monatlich, pro Lehrling, pro Salon?', bsp: 'z. B. … € pro Lehrling und Monat, Abo jederzeit kündbar', zeilen: 2, max: 400},
    {key: 'foerderung', name: 'Förderung', frage: 'Welche Förderung gibt es dafür, wie viel Prozent, wer stellt den Antrag? Kommt erst in den Text, wenn du es schriftlich hast.', zeilen: 3, max: 800},
    {key: 'wunsch', name: 'Was ich mir wünsche', frage: 'Was soll der Empfänger tun? Betrag und Anteil, Sponsoring, ein Termin, eine Bestätigung?', zeilen: 3, max: 800},
    {key: 'kontakt', name: 'Kontakt', frage: 'Wie erreicht man dich? Die öffentliche Salon-Adresse oder Telefonnummer, keine private E-Mail.', zeilen: 2, max: 300}
  ];
  var KURZ_FELD = {}; KURZ_FELDER.forEach(function (f) { KURZ_FELD[f.key] = f; });
  // Vorlage: nennt nur, was die Academy heute wirklich enthält (siehe
  // verzeichnis.html). Was nur die Meisterin weiß (Stunden, Preis, Ergebnisse,
  // Förderung), steht in [Klammern] und wird unter „Auffällig“ gemeldet.
  var KURZ_VORLAGE = {
    kursname: 'Great Hair Day Academy – digitaler Lehrgang für Friseurlehrlinge',
    anbieter: 'A great hair day, Friseursalon und Lehrbetrieb in Wien. [Seit wann Lehrbetrieb, wie viele Lehrlinge ausgebildet]',
    zielgruppe: 'Friseurlehrlinge im 1. bis 3. Lehrjahr und ihre Ausbilderinnen in Friseursalons. [Für Salons: welche Größe, wie viele Lehrlinge]',
    problem: 'Im Salonalltag bleibt wenig Zeit zum Erklären, und zwischen Berufsschule und Salon geht viel Wissen verloren. [Ein konkretes Beispiel aus deinem Salon]',
    lernziele: 'Die Lehrlinge können danach:\n' +
      '– Farbnummern lesen, eine Rezeptur planen und Mischverhältnisse berechnen\n' +
      '– die Grundformen beim Haarschnitt erkennen und eine Schnittzeichnung lesen\n' +
      '– Abläufe wie Haarwäsche, Dauerwelle und Maniküre in der richtigen Reihenfolge ausführen\n' +
      '– eine Kundin nach Gesichtsform und Typ beraten\n' +
      '– sich auf die Basiskompetenzen (früher Zwischenprüfung) und die Lehrabschlussprüfung vorbereiten, in Praxis und Fachgespräch\n' +
      '– Gäste auf Englisch begrüßen, beraten und verabschieden',
    inhalte: '– Farbe: Farblabor (Mischen, Farbkreis, Rezeptur-Planer, Grauabdeckung, Fehlerbilder), Colorist, Strähnen und Balayage\n' +
      '– Schnitt und Form: Schnittwerkstatt (Grundformen, Winkel, Schnittzeichnung), Beratung und Formwirkung, Hochstecken\n' +
      '– Umformung: Dauerwelle, Wicklertechniken, Glättung\n' +
      '– Grundlagen: Werkzeugkunde, Haarwäsche und Kopfmassage, Hygiene\n' +
      '– Prüfung: Basiskompetenzen (Technikkopf, Schönheitspflege, Nagelpflege, Rasieren, Hautdiagnose, Fachfragen) und LAP-Vorbereitung\n' +
      '– Englisch im Salon, Fachbegriffe-Wörterbuch in mehreren Sprachen, Wissensbank',
    umfang: '80 Lernstunden in der App pro Lehrjahr (Richtwert), dazu 20 Stunden Englisch im Salon über die ganze Lehrzeit. Die Praxis im Salon kommt dazu und steht im Praxis-Tagebuch.',
    lernform: 'Am Handy, jederzeit: Quiz, Lernkarten, Übungen, Spiele und Rechner. Ein Lernplan und der Lern-Begleiter Wörni führen durch die Themen. Die Praxis wird im Salon geübt und im Praxis-Tagebuch eingetragen; die Ausbilderin gibt Rückmeldung.',
    nachweis: 'Die App zeichnet je Lehrling die Quiz-Ergebnisse, den Lernverlauf und die Kompetenz-Landkarte auf. Geübte Praxis steht im Praxis-Tagebuch, die Ausbilderin bestätigt sie. Die App misst die aktive Lernzeit je Tag und Bereich. Für jeden Zeitraum gibt es eine Teilnahmebestätigung mit Lernstunden und bestätigter Praxis, für den Betrieb einen Ausbildungsbericht.',
    qualitaet: 'Entwickelt von der Inhaberin, Friseurmeisterin und Ausbilderin [Jahre Erfahrung, Ausbildungen, Ausbilderprüfung]. Die Inhalte kommen aus dem eigenen Ausbildungsalltag und werden im eigenen Salon mit Lehrlingen erprobt. [Auszeichnungen, Vorträge, z. B. Women in AI Austria]',
    ergebnisse: '[Ein echtes Ergebnis: was ein Lehrling jetzt kann, eine Rückmeldung oder eine Zahl]',
    preis: '[Betrag] € pro Lehrling und Monat, [Mindestlaufzeit, kündbar wann]',
    foerderung: '[Förderstelle, Prozent, wer den Antrag stellt]',
    wunsch: '[Was der Empfänger tun soll: Termin, Bestätigung, Betrag und Anteil oder Sponsoring, und wofür]',
    kontakt: 'A great hair day · walenta@greathairday.at · 01 586 31 30'
  };
  var EMPFAENGER = {
    wko: {name: 'WKO-Lehrlingsförderung', titel: 'Kurzbeschreibung für die Lehrlingsförderung',
      liest: 'Ob das Angebot eine berufsbezogene Zusatzausbildung für Lehrlinge ist: Lernziele, Stunden, Nachweis der Teilnahme, Kosten.',
      tipps: ['Vorher bei der Lehrlingsstelle der WKO fragen, ob eine Online-Academy als Zusatzausbildung gilt.',
              'Gefördert werden Kurskosten. Darum als Kurs oder Lehrgang beschreiben, nicht als App-Abo.',
              'Die Lehrlinge müssen einen Großteil des Kurses besucht haben. Zeig, wie die Teilnahme nachgewiesen wird.'],
      felder: ['kursname', 'anbieter', 'zielgruppe', 'lernziele', 'inhalte', 'umfang', 'lernform', 'nachweis', 'preis', 'kontakt']},
    waff: {name: 'waff', titel: 'Kurzbeschreibung für den waff',
      liest: 'Ob ein anerkannter Bildungsträger einen beruflichen Kurs anbietet: Inhalte, Umfang, Qualität, Kosten.',
      tipps: ['Der waff fördert Weiterbildung für Menschen mit Wohnsitz in Wien, nur bei anerkannten Bildungsträgern.',
              'Fragen, was du für die Anerkennung brauchst, und ob die Inhalte zu einem Förderprogramm passen, z. B. für digitale Kompetenzen.',
              'Bei „Wer dahinter steht“ zählen Ausbildung, Erfahrung und Qualitätsnachweise.'],
      felder: ['kursname', 'anbieter', 'zielgruppe', 'lernziele', 'inhalte', 'umfang', 'lernform', 'nachweis', 'qualitaet', 'preis', 'kontakt']},
    salon: {name: 'Salons', titel: 'Kurzbeschreibung für Salons',
      liest: 'Was sie davon haben, was es kostet und wie viel Arbeit es macht.',
      tipps: ['Mit dem Problem anfangen, das jede Ausbilderin kennt, nicht mit der App.',
              'Den Preis offen nennen. Mit Förderung erst, wenn sie schriftlich bestätigt ist.',
              'Ein echtes Ergebnis aus deinem Salon überzeugt mehr als jede Beschreibung.'],
      felder: ['kursname', 'problem', 'inhalte', 'ergebnisse', 'umfang', 'preis', 'foerderung', 'kontakt']},
    investor: {name: 'Investoren / Sponsoren', titel: 'Kurzbeschreibung für Investoren und Sponsoren',
      liest: 'Wie groß das Problem ist, ob schon jemand zahlt, wie das Geld verdient wird und was du dir wünschst.',
      tipps: ['Zahlen schlagen Adjektive: wie viele Lehrlinge, wie viele Salons, wie viel Umsatz.',
              'Ein Geschäft, das nur mit Förderung funktioniert, schreckt ab. Zeig, dass der Preis auch ohne Förderung trägt.',
              'Am Ende steht klar, was du willst: Betrag, Anteil oder Sponsoring, und wofür das Geld ist.'],
      felder: ['kursname', 'problem', 'zielgruppe', 'ergebnisse', 'preis', 'foerderung', 'qualitaet', 'wunsch', 'kontakt']}
  };
  var EMPFAENGER_LISTE = ['wko', 'waff', 'salon', 'investor'];
  // Anschreiben je Empfänger: Vorlage mit [Platzhaltern]. Namen von
  // Ansprechpersonen gehören NICHT hierher (das Repo ist öffentlich), sondern
  // werden von der Meisterin eingesetzt und nur in ihrer Datenbank gespeichert.
  // {kursname} und {kontakt} kommen beim Einsetzen aus den Feldern oben.
  var ANSCHREIBEN = {
    wko: 'Betreff: F\u00f6rderbarkeit einer digitalen Zusatzausbildung f\u00fcr Friseurlehrlinge\n\n' +
      'Sehr geehrte Damen und Herren,\n\n' +
      'ich bin Friseurmeisterin und Lehrbetrieb in Wien und habe einen digitalen Lehrgang f\u00fcr Friseurlehrlinge entwickelt: {kursname}. ' +
      'Er l\u00e4uft \u00fcber drei Lehrjahre, misst die Lernzeit und stellt eine Teilnahmebest\u00e4tigung aus. Ich m\u00f6chte ihn anderen Lehrbetrieben anbieten und habe dazu vier Fragen:\n\n' +
      '1. Muss ein Kursanbieter f\u00fcr die F\u00f6rderung von Zusatzausbildungen oder LAP-Vorbereitungskursen in Wien zertifiziert sein, zum Beispiel mit wien-cert oder \u00d6-Cert?\n' +
      '2. Welche Inhalte gelten als \u201e\u00fcber das Berufsbild hinausgehend\u201c? W\u00e4ren zum Beispiel vertiefte Formwirkungsberatung, Balayage-Spezialtechniken oder Social Media f\u00fcr den Salon f\u00f6rderbar?\n' +
      '3. F\u00e4llt der Teil, der das Berufsbild abdeckt, unter die F\u00f6rderung von LAP-Vorbereitungskursen?\n' +
      '4. Ist ein digitaler Lehrgang mit gemessener Lernzeit und Teilnahmebest\u00e4tigung grunds\u00e4tzlich f\u00f6rderbar, oder muss es ein Pr\u00e4senzkurs sein?\n\n' +
      'Eine Kurzbeschreibung und den Lehrplan lege ich bei. Gerne zeige ich Ihnen den Lehrgang auch in 15 Minuten.\n\n' +
      'Mit freundlichen Gr\u00fc\u00dfen\n[Dein Name]\n{kontakt}',
    waff: 'Betreff: [Anlass, z. B. die Veranstaltung, bei der ihr euch kennengelernt habt] \u2013 {kursname}\n\n' +
      'Sehr geehrte Frau [Name],\n\n' +
      'wir haben uns am [Datum] bei [Veranstaltung] kennengelernt. Sie haben mir geraten, aus meiner Lern-App f\u00fcr Lehrlinge etwas zu machen, und angeboten, mir die richtigen Kontakte zu vermitteln. Darauf komme ich sehr gerne zur\u00fcck.\n\n' +
      'Seither habe ich {kursname} weiter ausgebaut: einen digitalen Lehrgang f\u00fcr Friseurlehrlinge \u00fcber drei Lehrjahre, mit 18 Kompetenzen, Praxis-Tagebuch, gemessener Lernzeit und Teilnahmebest\u00e4tigung. Ich m\u00f6chte ihn anderen Lehrbetrieben anbieten, so dass sie ihn \u00fcber eine F\u00f6rderung finanzieren k\u00f6nnen.\n\n' +
      'Dazu habe ich zwei Fragen:\n\n' +
      '1. Zertifizierung: An wen wende ich mich beim waff, um zu kl\u00e4ren, wie ich als Bildungstr\u00e4ger anerkannt werden kann, zum Beispiel \u00fcber wien-cert? Ich wei\u00df, dass daf\u00fcr unter anderem drei Jahre am Markt verlangt werden.\n' +
      '2. Partner: Kennen Sie einen anerkannten Bildungstr\u00e4ger, mit dem ich den Lehrgang gemeinsam anbieten k\u00f6nnte, solange ich die Voraussetzungen selbst noch nicht erf\u00fclle?\n\n' +
      'Im Anhang finden Sie eine Kurzbeschreibung und den Lehrplan. Sehr gerne zeige ich Ihnen den Lehrgang auch in 15 Minuten, pers\u00f6nlich oder online.\n\n' +
      'Herzlichen Dank, dass Sie an mich gedacht haben.\n\n' +
      'Mit herzlichen Gr\u00fc\u00dfen\n[Dein Name]\n{kontakt}',
    salon: 'Betreff: {kursname} f\u00fcr deine Lehrlinge\n\n' +
      'Liebe [Name],\n\n' +
      '[Ein Satz zum Problem, das jede Ausbilderin kennt.]\n\n' +
      'Ich habe daf\u00fcr {kursname} entwickelt. [Was deine Lehrlinge damit k\u00f6nnen, ein echtes Ergebnis.] Die Kurzbeschreibung h\u00e4ngt an.\n\n' +
      'Hast du Lust, es dir in 15 Minuten anzuschauen?\n\n' +
      'Herzliche Gr\u00fc\u00dfe\n[Dein Name]\n{kontakt}',
    investor: 'Betreff: {kursname}\n\n' +
      'Sehr geehrte/r [Name],\n\n' +
      '[Das Problem in einem Satz, mit einer Zahl.]\n\n' +
      '{kursname} l\u00f6st das so: [L\u00f6sung in einem Satz]. [Was schon erreicht ist: Lehrlinge, Salons, Umsatz.]\n\n' +
      'Ich suche [Betrag, Anteil oder Sponsoring] f\u00fcr [wof\u00fcr]. Die Kurzbeschreibung h\u00e4ngt an.\n\n' +
      'Mit freundlichen Gr\u00fc\u00dfen\n[Dein Name]\n{kontakt}'
  };
  var KURZ_ZIEL = [200, 400];   // Wörter: etwa eine Seite
  var KURZ_ALLGEMEIN = /\b(innovativ\w*|einzigartig\w*|revolution\w*|ganzheitlich\w*|nachhaltig\w*|modern\w*|optimal\w*)\b/gi;

  function kurzNorm(e) {
    if (!e || !Object.prototype.hasOwnProperty.call(e, 'kurz')) return;   // Spalte fehlt noch
    var k = istObjekt(e.kurz) ? e.kurz : {};
    if (!EMPFAENGER[k.empfaenger]) k.empfaenger = 'wko';
    if (!istObjekt(k.felder)) k.felder = {};
    KURZ_FELDER.forEach(function (f) { k.felder[f.key] = String(k.felder[f.key] || ''); });
    k.bestaetigt = k.bestaetigt === true;
    if (!istObjekt(k.anschreiben)) k.anschreiben = {};
    EMPFAENGER_LISTE.forEach(function (x) { k.anschreiben[x] = String(k.anschreiben[x] || ''); });
    e.kurz = k;
  }
  function kurzBaustein(f) {
    var e = ER.akt;
    if (f.aus === 'belege') {
      var b = ER.belege.map(function (x) { return x.titel + (x.inhalt ? ': ' + x.inhalt : ''); }).join('\n');
      return (b || String(e.wirkung || '')).trim();
    }
    return String(e[f.aus] || '').trim();
  }
  // Felder, die wirklich in den Text kommen (Förderung nur, wenn bestätigt)
  function kurzTeile() {
    var k = ER.akt.kurz, emp = EMPFAENGER[k.empfaenger];
    return emp.felder.filter(function (key) { return key !== 'kursname' && !(key === 'foerderung' && !k.bestaetigt); })
      .map(function (key) { return {key: key, name: KURZ_FELD[key].name, text: k.felder[key].trim()}; });
  }
  function kurzText() {
    var k = ER.akt.kurz, emp = EMPFAENGER[k.empfaenger];
    var t = (k.felder.kursname.trim() || ER.akt.titel || '') + '\n' + emp.titel + '\n';
    kurzTeile().forEach(function (x) { if (x.text) t += '\n' + x.name + '\n' + x.text + '\n'; });
    return t.trim();
  }
  function kurzHinweise() {
    var k = ER.akt.kurz, emp = EMPFAENGER[k.empfaenger], f = k.felder, out = [];
    var leer = emp.felder.filter(function (key) { return !f[key].trim() && !(key === 'foerderung' && !k.bestaetigt); });
    if (leer.length) out.push(['teilweise', 'Noch leer: ' + leer.map(function (key) { return KURZ_FELD[key].name; }).join(', ') + '.']);
    if (emp.felder.indexOf('foerderung') >= 0 && f.foerderung.trim() && !k.bestaetigt)
      out.push(['allgemein', 'Die Förderung steht noch nicht im Text, weil sie nicht als schriftlich bestätigt abgehakt ist. Erst nennen, wenn du die Zusage hast.']);
    if ((k.empfaenger === 'wko' || k.empfaenger === 'waff') && f.umfang.trim() && !/\d/.test(f.umfang))
      out.push(['teilweise', 'Beim Umfang fehlt eine Zahl. Förderstellen rechnen mit Stunden.']);
    if (emp.felder.indexOf('preis') >= 0 && f.preis.trim() && !/\d/.test(f.preis))
      out.push(['teilweise', 'Beim Preis fehlt eine Zahl.']);
    if (k.empfaenger === 'investor' && f.wunsch.trim() && !/\d/.test(f.wunsch))
      out.push(['teilweise', 'Bei „Was ich mir wünsche“ fehlt eine Zahl: welcher Betrag, welcher Anteil?']);
    var alle = kurzText();
    if (/\[|…|\.\.\./.test(alle)) out.push(['teilweise', 'Im Text ist noch eine Lücke ([…] oder …). Vor dem Abschicken füllen oder streichen.']);
    if (/\bbis zu\b/i.test(alle)) out.push(['teilweise', '„bis zu …“ klingt nach Werbung. Besser die echte Zahl.']);
    var allg = (alle.match(KURZ_ALLGEMEIN) || []);
    if (allg.length) out.push(['teilweise', '„' + allg.slice(0, 3).join('“, „') + '“ sagt wenig. Lieber zeigen, was genau anders ist.']);
    if (/@/.test(f.kontakt) && !/@greathairday\.at\b/i.test(f.kontakt))
      out.push(['allgemein', 'Beim Kontakt steht eine E-Mail-Adresse. Bitte nur die öffentliche Salon-Adresse verwenden, keine private.']);
    var an = k.anschreiben[k.empfaenger];
    if (/\[/.test(an)) out.push(['teilweise', 'Im Anschreiben steht noch ein [Platzhalter]. Vor dem Abschicken ausf\u00fcllen.']);
    if (/@/.test(an) && /@(?!greathairday\.at\b)[a-z0-9.-]+\.[a-z]/i.test(an.replace(/\S+@greathairday\.at\b/gi, '')))
      out.push(['teilweise', 'Im Anschreiben steht eine andere E-Mail-Adresse als die des Salons. Bitte pr\u00fcfen, ob sie dort stehen soll.']);
    var n = wortZahl(alle);
    if (n > KURZ_ZIEL[1]) out.push(['allgemein', n + ' Wörter, mehr als eine Seite. Kürzen, bis es unter ' + KURZ_ZIEL[1] + ' sind.']);
    return out;
  }

  function kurzZeigen() {
    var e = ER.akt;
    if (!e.kurz) {
      $('er-tab').innerHTML = '<p class="mb-sub">Die Kurzbeschreibung braucht noch die Datenbank-Änderung (supabase/20261130_einreichungen_kurz.sql im Supabase SQL-Editor ausführen).</p>';
      return;
    }
    var k = e.kurz, emp = EMPFAENGER[k.empfaenger];
    var h = '<p class="mb-sub">Eine Seite über dein Angebot, für den Empfänger, den du wählst. Die Fragen beantwortest du einmal, jeder Empfänger bekommt die Teile, die er liest. Keine KI: Bausteine kommen wörtlich aus deiner Einreichung.</p>' +
      '<div class="pte-l" style="margin-top:0">Für wen</div>' + filterHtml('data-er-emp', EMPFAENGER_LISTE.map(function (x) { return [x, EMPFAENGER[x].name]; }), k.empfaenger) +
      '<div class="tb-mnotiz" style="margin:-6px 0 12px"><b>Was ' + esc(emp.name) + ' liest:</b> ' + esc(emp.liest) +
        '<ul class="ber-meth" style="margin:6px 0 0">' + emp.tipps.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="tb-knoepfe" style="margin:-4px 0 14px"><button class="tb-edit" id="er-k-vorlage">Vorlage in leere Felder einsetzen</button></div>';
    emp.felder.forEach(function (key) {
      var f = KURZ_FELD[key], bst = f.aus ? kurzBaustein(f) : '';
      h += '<div class="paz-karte"><div class="lab">' + esc(f.name) + '</div>' +
        '<p class="tb-d" style="margin-bottom:8px">' + esc(f.frage) + '</p>' +
        (f.zeilen === 1
          ? '<input id="er-k-' + key + '" data-er-k maxlength="' + f.max + '" placeholder="' + esc(f.bsp || '') + '" style="margin-bottom:0" value="' + esc(k.felder[key]) + '">'
          : '<textarea id="er-k-' + key + '" data-er-k rows="' + f.zeilen + '" maxlength="' + f.max + '" placeholder="' + esc(f.bsp || '') + '">' + esc(k.felder[key]) + '</textarea>') +
        (key === 'foerderung' ? '<label class="tb-d" style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="er-k-bestaetigt" style="width:auto;margin:0"' + (k.bestaetigt ? ' checked' : '') + '> Ich habe die Förderung schriftlich bestätigt bekommen.</label>' : '') +
        (bst ? '<div class="tb-knoepfe"><button class="tb-edit" data-er-k-aus="' + key + '">Aus der Einreichung übernehmen</button></div>' : '') +
        '</div>';
    });
    h += '<div class="paz-karte"><div class="lab">Auffällig</div><div id="er-k-auff"></div></div>' +
      '<div class="paz-karte"><div class="lab">' + esc(emp.titel) + '</div><div class="tb-d" id="er-k-zahl" style="margin-bottom:6px"></div>' +
        '<div class="tb-e" id="er-k-text" style="border-left-color:#896C32;white-space:pre-line;font-size:13px;line-height:1.5;color:#211D17"></div>' +
        '<div class="tb-knoepfe"><button class="tb-edit" id="er-k-kopieren">Text kopieren</button><span class="tb-d" id="er-k-kopiert" aria-live="polite"></span></div></div>' +
      '<div class="paz-karte"><div class="lab">Anschreiben an ' + esc(emp.name) + '</div>' +
        '<p class="tb-d" style="margin-bottom:8px">Der Text f\u00fcr die E-Mail, zu der du die Kurzbeschreibung anh\u00e4ngst. Die Vorlage hat [Platzhalter] f\u00fcr Namen und Anlass; dein fertiger Text wird mit der Einreichung gespeichert.</p>' +
        '<textarea id="er-k-anschreiben" data-er-k rows="12" maxlength="4000">' + esc(k.anschreiben[k.empfaenger]) + '</textarea>' +
        '<div class="tb-knoepfe"><button class="tb-edit" id="er-k-as-vorlage">Vorlage einsetzen</button><button class="tb-edit" id="er-k-as-kopieren">Anschreiben kopieren</button><span class="tb-d" id="er-k-as-kopiert" aria-live="polite"></span></div></div>' +
      '<div id="er-fehler" class="pte-fehler" aria-live="polite"></div>' +
      '<button class="btn btn-g" id="er-k-speichern" style="margin:6px 0 20px">Kurzbeschreibung speichern</button>';
    $('er-tab').innerHTML = h;

    var warten = null;
    $('er-tab').querySelectorAll('[data-er-k]').forEach(function (el) {
      el.addEventListener('input', function () { ER.geaendert = true; clearTimeout(warten); warten = setTimeout(kurzAktualisieren, 250); });
    });
    if ($('er-k-bestaetigt')) $('er-k-bestaetigt').onchange = function () { ER.geaendert = true; felderLesen(); kurzAktualisieren(); };
    $('er-tab').querySelectorAll('[data-er-emp]').forEach(function (b) {
      b.onclick = function () {
        felderLesen();   // Antworten zuerst merken, sie gelten für alle Empfänger
        ER.akt.kurz.empfaenger = b.dataset.erEmp; ER.geaendert = true;
        var y = window.scrollY; kurzZeigen(); window.scrollTo(0, y);
      };
    });
    $('er-k-vorlage').onclick = function () {
      var leer = emp.felder.filter(function (key) { var el = $('er-k-' + key); return el && !el.value.trim(); });
      if (!leer.length) { alert('Alle Felder sind schon ausgefüllt. Die Vorlage setzt nur in leere Felder ein.'); return; }
      leer.forEach(function (key) { $('er-k-' + key).value = KURZ_VORLAGE[key].slice(0, KURZ_FELD[key].max); });
      ER.geaendert = true; felderLesen(); kurzAktualisieren();
    };
    $('er-tab').querySelectorAll('[data-er-k-aus]').forEach(function (b) {
      b.onclick = function () {
        var key = b.dataset.erKAus, el = $('er-k-' + key), t = kurzBaustein(KURZ_FELD[key]);
        if (el.value.trim() && !confirm('Deinen Text durch den Text aus der Einreichung ersetzen? Danach kürzen.')) return;
        el.value = t.slice(0, KURZ_FELD[key].max); ER.geaendert = true; felderLesen(); kurzAktualisieren();
      };
    });
    $('er-k-as-vorlage').onclick = function () {
      var el = $('er-k-anschreiben'), f = ER.akt.kurz.felder;
      if (el.value.trim() && !confirm('Dein Anschreiben durch die Vorlage ersetzen?')) return;
      el.value = ANSCHREIBEN[ER.akt.kurz.empfaenger]
        .replace(/\{kursname\}/g, f.kursname.trim() || ER.akt.titel || '[Name des Angebots]')
        .replace(/\{kontakt\}/g, f.kontakt.trim() || '[Kontakt]');
      ER.geaendert = true; felderLesen(); kurzAktualisieren();
    };
    $('er-k-as-kopieren').onclick = function () { felderLesen(); kurzKopieren(ER.akt.kurz.anschreiben[ER.akt.kurz.empfaenger], $('er-k-as-kopiert')); };
    $('er-k-kopieren').onclick = function () { felderLesen(); kurzKopieren(kurzText(), $('er-k-kopiert')); };
    function kurzKopieren(t, info) {
      function ok() { info.textContent = '✓ kopiert'; setTimeout(function () { info.textContent = ''; }, 1800); }
      function alt() {
        var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); ok(); } catch (err) { info.textContent = 'Kopieren ging nicht, bitte markieren und kopieren.'; }
        ta.remove();
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, alt); else alt();
    }
    $('er-k-speichern').onclick = async function () {
      this.disabled = true;
      var ok = await speichern();
      this.disabled = false;
      if (ok) { this.textContent = '✓ Gespeichert'; var b = this; setTimeout(function () { b.textContent = 'Kurzbeschreibung speichern'; }, 1800); }
    };
    kurzAktualisieren();
  }
  function kurzAktualisieren() {
    if (!$('er-k-text')) return;
    felderLesen();
    var t = kurzText(), n = wortZahl(t), hw = kurzHinweise();
    $('er-k-text').textContent = t;
    var farbe = n > KURZ_ZIEL[1] ? STUFE.allgemein[2] : n >= KURZ_ZIEL[0] ? STUFE.klar[2] : STUFE.teilweise[2];
    $('er-k-zahl').innerHTML = '<span style="color:' + farbe + ';font-weight:600">' + n + ' Wörter</span> · gut sind ' + KURZ_ZIEL[0] + ' bis ' + KURZ_ZIEL[1] + ', das ist etwa eine Seite';
    $('er-k-auff').innerHTML = hw.length
      ? hw.map(function (x) { return '<div class="tb-d" style="margin-bottom:6px"><span style="color:' + STUFE[x[0]][2] + ';font-weight:600">●</span> ' + esc(x[1]) + '</div>'; }).join('')
      : '<div class="tb-d">Formal fällt nichts auf. Einmal laut lesen und einer Person geben, die das Angebot nicht kennt.</div>';
  }

  // ── Probe mit Stoppuhr / Fragen üben ──────────────────────────────
  function probeStarten(art) {
    pitchAktualisieren();
    var o = $('er-probe');
    if (!o) {
      o = document.createElement('div'); o.id = 'er-probe'; o.className = 'mb-wahl'; o.hidden = true; o.style.alignItems = 'center';
      o.innerHTML = '<div class="mb-wahl-box" role="dialog" aria-modal="true" aria-labelledby="er-probe-titel" style="max-height:100%;overflow-y:auto">' +
        '<b id="er-probe-titel">Probe</b><div id="er-probe-inhalt"></div></div>';
      document.body.appendChild(o);
      document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !o.hidden) probeSchliessen(); });
    }
    $('er-probe-titel').textContent = art === 'fragen' ? 'Jury-Fragen üben' : 'Probe';
    PR = {art: art, idx: -1, start: 0, teilStart: 0, marken: [], uhr: null, antwort: false, bw: {wer: 'ich', werte: [0, 0, 0, 0]}};
    o.hidden = false;
    probeZeigen();
  }
  function probeSchliessen() {
    if (PR && PR.uhr) clearInterval(PR.uhr);
    PR = null;
    $('er-probe').hidden = true;
    pitchAktualisieren();
  }
  function anzahl() { return PR.art === 'fragen' ? FRAGEN[ER.akt.pitch.modus].length : PITCH_TEILE.length; }
  function planSek(i) { if (PR.art === 'fragen') return ANTWORT_SEK; var g = grenzen(); return g[i + 1] - g[i]; }
  function stufeZeit(s, plan) { return s > plan * 1.15 ? STUFE.allgemein : s > plan ? STUFE.teilweise : STUFE.klar; }
  function nochmal() { PR = {art: PR.art, idx: -1, start: 0, teilStart: 0, marken: [], uhr: null, antwort: false, bw: {wer: PR.bw.wer, werte: [0, 0, 0, 0]}}; probeZeigen(); }
  function probeZeigen() {
    var box = $('er-probe-inhalt'), p = ER.akt.pitch, v = version(), n = anzahl();
    if (PR.idx < 0) {
      box.innerHTML = '<p class="tb-d" style="margin-bottom:10px">' + (PR.art === 'fragen'
          ? 'Die Fragen der Jury ' + esc(MODI[p.modus].kurz) + ' kommen nacheinander. Antworte laut, ohne abzulesen, und tippe auf „Fertig“, wenn du fertig bist. Danach siehst du deine Zeit und deine vorbereitete Antwort. Ziel: ' + ANTWORT_SEK + ' Sekunden. Es wird nichts aufgenommen.'
          : 'Sprich laut, wie vor der Jury. Tippe nach jedem Teil auf „Weiter“. Am Ende siehst du, wo du über der Zeit warst. Es wird nichts aufgenommen.') + '</p>' +
        '<button class="btn btn-g" id="er-pr-los">▶ Los</button><button class="mb-abm" id="er-pr-zu" style="width:100%;margin-top:6px">Abbrechen</button>';
      $('er-pr-los').onclick = function () { PR.start = PR.teilStart = Date.now(); PR.idx = 0; PR.uhr = setInterval(uhrZeigen, 250); probeZeigen(); };
      $('er-pr-zu').onclick = probeSchliessen;
      $('er-pr-los').focus();
      return;
    }
    if (PR.idx >= n) {
      clearInterval(PR.uhr); PR.uhr = null;
      var summe = PR.marken.reduce(function (a, b) { return a + b; }, 0);
      if (PR.art === 'pitch') { v.probe = {datum: heuteISO(), sek: PR.marken.slice()}; ER.geaendert = true; }
      var namen = PR.art === 'fragen' ? FRAGEN[p.modus].map(function (q, i) { return 'Frage ' + (i + 1); }) : PITCH_TEILE.map(function (t) { return t.name; });
      box.innerHTML = namen.map(function (name, i) {
        var plan = planSek(i), s = PR.marken[i], st = stufeZeit(s, plan);
        return '<div class="tb-k" style="margin-bottom:6px"><span>' + esc(name) + '</span><span style="color:' + st[2] + ';font-weight:600">' + zeit(s) + ' / ' + zeit(plan) + '</span></div>';
      }).join('') +
        (PR.art === 'pitch'
          ? '<div class="tb-w" style="margin:10px 0;color:' + (summe > p.laenge * 1.04 ? STUFE.allgemein[2] : STUFE.klar[2]) + '">Gesamt ' + zeit(summe) + ' von ' + zeit(p.laenge) + '</div>' + bewertungHtml() + '<p class="tb-d" style="margin:10px 0">Zeiten und Bewertung werden mit „Pitch speichern“ gespeichert.</p>'
          : '<p class="tb-d" style="margin:10px 0">Über ' + ANTWORT_SEK + ' Sekunden? Merk dir nur den Kernsatz der Antwort und hör danach auf.</p>') +
        '<button class="btn btn-g" id="er-pr-nochmal">Nochmal</button><button class="mb-abm" id="er-pr-zu" style="width:100%;margin-top:6px">Schließen</button>';
      $('er-pr-nochmal').onclick = nochmal;
      $('er-pr-zu').onclick = probeSchliessen;
      if (PR.art === 'pitch') bewertungVerdrahten();
      return;
    }
    var letzter = PR.idx === n - 1, h;
    if (PR.art === 'fragen') {
      var q = FRAGEN[p.modus][PR.idx];
      h = '<div class="lab">' + (q.nach ? 'Die Jury bohrt nach · ' : '') + 'Frage ' + (PR.idx + 1) + ' von ' + n + '</div>' +
        '<div class="tb-d" id="er-pr-uhr" style="margin-bottom:8px"></div>' +
        '<div class="tb-w" style="font-size:17px;line-height:1.5;margin-bottom:12px">„' + esc(q.f) + '“</div>';
      if (PR.antwort) {
        var s = PR.marken[PR.idx], st = stufeZeit(s, ANTWORT_SEK), eigen = p.antworten[p.modus][PR.idx].trim();
        h += '<div class="tb-d" style="margin-bottom:6px">Deine Zeit: <span style="color:' + st[2] + ';font-weight:600">' + zeit(s) + '</span> von ' + zeit(ANTWORT_SEK) + '</div>' +
          '<div class="tb-mnotiz" style="margin:0 0 12px;white-space:pre-line"><b>' + (eigen ? 'Deine vorbereitete Antwort' : 'Vorschlag') + ':</b> ' + esc(eigen || q.a) + '</div>' +
          '<button class="btn btn-g" id="er-pr-weiter">' + (letzter ? 'Auswertung' : 'Nächste Frage →') + '</button>';
      } else {
        h += '<button class="btn btn-g" id="er-pr-weiter">Fertig</button>';
      }
    } else {
      var t = PITCH_TEILE[PR.idx], g = grenzen(), text = v.teile[t.key].text.trim();
      if (t.key === 'schluss' && merksatzFehltImSchluss(v)) text += (text ? '\n\n' : '') + v.merksatz.trim();
      h = '<div class="lab">' + zeit(g[PR.idx]) + '–' + zeit(g[PR.idx + 1]) + ' · ' + esc(t.name) + ' (' + (PR.idx + 1) + ' von ' + n + ')</div>' +
        '<div class="tb-d" id="er-pr-uhr" style="margin-bottom:8px"></div>' +
        '<div class="tb-w" style="font-size:17px;font-weight:400;line-height:1.5;white-space:pre-line;margin-bottom:12px">' + (text ? esc(text) : '(noch kein Text)') + '</div>' +
        '<button class="btn btn-g" id="er-pr-weiter">' + (letzter ? 'Fertig' : 'Weiter →') + '</button>';
    }
    box.innerHTML = h + '<button class="mb-abm" id="er-pr-zu" style="width:100%;margin-top:6px">Abbrechen</button>';
    $('er-pr-weiter').onclick = function () {
      var jetzt = Date.now();
      if (PR.art === 'fragen' && !PR.antwort) {
        PR.marken.push(Math.round((jetzt - PR.teilStart) / 1000)); PR.antwort = true;   // Uhr steht, Antwort zeigen
      } else if (PR.art === 'fragen') {
        PR.antwort = false; PR.teilStart = Date.now(); PR.idx++;
      } else {
        PR.marken.push(Math.round((jetzt - PR.teilStart) / 1000)); PR.teilStart = jetzt; PR.idx++;
      }
      probeZeigen();
    };
    $('er-pr-zu').onclick = probeSchliessen;
    $('er-pr-weiter').focus();
    uhrZeigen();
  }
  function uhrZeigen() {
    var el = $('er-pr-uhr'); if (!el || !PR || PR.idx < 0 || PR.idx >= anzahl()) return;
    if (PR.art === 'fragen' && PR.antwort) { el.textContent = ''; return; }
    var jetzt = Date.now(), ab = (jetzt - PR.teilStart) / 1000, plan = planSek(PR.idx);
    el.innerHTML = (PR.art === 'fragen' ? 'Antwort ' : 'Teil ') + '<span style="font-weight:600;color:' + (ab > plan ? STUFE.allgemein[2] : 'inherit') + '">' + zeit(ab) + '</span> von ' + zeit(plan) +
      (PR.art === 'pitch' ? ' · gesamt ' + zeit((jetzt - PR.start) / 1000) : '');
  }

  window.zeigeEinreichungen = zeigeEinreichungen;
  window.einreichungenVerlassenOk = verlassenOk;
})();
