// Meisterin-Bereich › Inhalte pflegen › „Kundengespräche“
//
// Zeigt alle Gespräche des Kundinnen-Rollenspiels (rollenspiel-daten.js) und lässt
// die Meisterin sie bearbeiten, löschen, neu anlegen und das Original wiederherstellen.
// Gespeichert wird über ROLLENSPIEL_DATEN in public.lerntool_daten (typ 'rollenspiel');
// schreiben darf nur die Meisterin, serverseitig über ist_meisterin() (RLS
// lerntool_daten_meisterin). Die Seite öffnet sich nur, wenn die App die Meisterin-Rolle
// bestätigt hat (ISTMEISTERIN); das ist nur die Bedienung, nicht die Absicherung.
// Aussehen: nur vorhandene Klassen des Meisterin-Bereichs, wie woernis-tipps-pruefen.js.
(function () {
  var EDIT = null;          // {id} oder {neu:true, vorlage}
  var BEWERTUNG = [[2, 'Beste Antwort'], [1, 'Geht so'], [0, 'Ungünstig']];
  var TEXT = 'font-size:13px;color:#211D17;line-height:1.5;margin:0 0 8px';
  var FEHLER_SPEICHERN = 'Speichern hat nicht geklappt. Bist du als Meisterin angemeldet und online?';
  var SEITE = 'https://mirjamwalenta-a11y.github.io/lernquiz.greathairday/kundinnen-rollenspiel.html?v=20261217c';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function D() { return window.ROLLENSPIEL_DATEN; }
  function alle() { return window.ROLLENSPIEL || []; }
  function finde(id) { return alle().filter(function (g) { return g.id === id; })[0]; }
  function geloeschte() {
    if (!D()) return [];
    var st = D().stand(), out = [];
    Object.keys(st).forEach(function (k) {
      var o = D().original(k);
      if (st[k] && st[k].geloescht && o) out.push({ id: k, t: o.t });
    });
    return out;
  }
  function leer() {
    var o = function (w) { return ['', w, 0, '', '']; };
    return { lj: D().LJ[0], th: D().THEMEN[0], t: '', kurz: '', szene: '', start: 50, merk: '',
      s: [0, 1, 2, 3].map(function () { return { k: '', o: [o(2), o(1), o(0)] }; }) };
  }
  // Antworten im Formular: beste zuerst (die Lehrlinge sehen sie gemischt)
  function sortiert(o) {
    return o.slice().sort(function (a, b) { return b[1] - a[1]; });
  }

  function marke(g) {
    if (g.neu) return ' · <b style="color:#896C32">neu</b>';
    if (g.geaendert) return ' · <b style="color:#896C32">geändert</b>';
    return '';
  }
  function karte(g) {
    if (EDIT && EDIT.id === g.id) return form(g);
    return '<div class="tb-e"><div class="tb-k"><span>' + esc(g.lj) + ' · ' + g.s.length + ' Schritte' + marke(g) + '</span></div>' +
      '<div class="tb-w">' + esc(g.t) + '</div><p style="' + TEXT + '">' + esc(g.kurz) + '</p>' +
      '<div style="display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;margin-top:4px">' +
        '<button type="button" class="pt-edit-k" data-rs-edit="' + esc(g.id) + '">Bearbeiten</button>' +
        '<a class="pt-edit-k" href="' + SEITE + '#g=' + encodeURIComponent(g.id) + '" target="_blank" rel="noopener">Ausprobieren</a>' +
        '<button type="button" class="pt-edit-k" data-rs-kopie="' + esc(g.id) + '">Als Vorlage für neues Gespräch</button>' +
        '<button type="button" class="pt-edit-k" data-rs-del="' + esc(g.id) + '" style="color:#C44030">Löschen</button>' +
        (g.geaendert ? '<button type="button" class="pt-edit-k" data-rs-orig="' + esc(g.id) + '">Original wiederherstellen</button>' : '') +
      '</div></div>';
  }
  function feld(id, label, wert, mehrzeilig, hilfe) {
    return '<label class="pte-l" for="' + id + '">' + label + (hilfe ? ' <span>' + hilfe + '</span>' : '') + '</label>' +
      (mehrzeilig ? '<textarea id="' + id + '" rows="2">' + esc(wert) + '</textarea>' : '<input type="text" id="' + id + '" value="' + esc(wert) + '">');
  }
  function auswahl(id, label, werte, wert) {
    return '<label class="pte-l" for="' + id + '">' + label + '</label><select id="' + id + '">' +
      werte.map(function (w) { return '<option' + (w === wert ? ' selected' : '') + '>' + esc(w) + '</option>'; }).join('') + '</select>';
  }
  function schrittForm(S, i, n) {
    var h = '<div class="tb-e" data-rs-schritt="' + i + '" style="margin-top:10px"><div class="tb-k"><span>Schritt ' + (i + 1) + '</span>' +
      (n > 2 ? '<button type="button" class="pt-edit-k" data-rs-weg="' + i + '" style="color:#C44030">Schritt entfernen</button>' : '') + '</div>' +
      feld('rs-k-' + i, 'Kundin sagt', S.k, true, '(Text in Klammern am Anfang = Szene, z. B. „(Der Schnitt ist fertig.) Oh, schön!“)');
    sortiert(S.o).forEach(function (o, j) {
      h += '<div style="border-top:1px solid #E4DBC5;margin-top:10px;padding-top:4px"><span class="lab" style="margin-top:6px">Antwort ' + (j + 1) + '</span>' +
        '<label class="pte-l" for="rs-o-' + i + '-' + j + '-w">Bewertung</label><select id="rs-o-' + i + '-' + j + '-w">' +
          BEWERTUNG.map(function (b) { return '<option value="' + b[0] + '"' + (b[0] === o[1] ? ' selected' : '') + '>' + b[1] + '</option>'; }).join('') + '</select>' +
        feld('rs-o-' + i + '-' + j + '-t', 'Was der Lehrling sagt', o[0], true) +
        feld('rs-o-' + i + '-' + j + '-r', 'Reaktion der Kundin', o[3], true) +
        feld('rs-o-' + i + '-' + j + '-f', 'Rückmeldung für den Lehrling', o[4], true) +
        '<label class="pte-l" for="rs-o-' + i + '-' + j + '-s">Stimmung <span>(−30 bis +30, z. B. 10 oder −15)</span></label>' +
        '<input type="number" id="rs-o-' + i + '-' + j + '-s" min="-30" max="30" step="5" inputmode="numeric" value="' + esc(String(o[2])) + '"></div>';
    });
    return h + '</div>';
  }
  // g = bestehendes Gespräch (sonst neu); daten = Formularinhalt, falls schon geändert
  function form(g, daten) {
    var w = daten || g || EDIT.vorlage || leer();
    return '<div class="tb-e" id="rs-form" style="border-left-color:#896C32"><div class="tb-w">' + (g ? 'Gespräch bearbeiten' : 'Neues Gespräch') + '</div>' +
      feld('rs-t', 'Titel', w.t) +
      feld('rs-kurz', 'Kurzbeschreibung für die Übersicht', w.kurz) +
      auswahl('rs-lj', 'Lehrjahr', D().LJ, w.lj) +
      auswahl('rs-th', 'Thema im Kompetenzstand', D().THEMEN, w.th) +
      feld('rs-szene', 'Situation am Anfang', w.szene, true) +
      '<label class="pte-l" for="rs-start">Stimmung der Kundin am Anfang <span>(0 = verärgert, 50 = abwartend, 100 = zufrieden)</span></label>' +
      '<input type="number" id="rs-start" min="0" max="100" step="5" inputmode="numeric" value="' + esc(String(w.start)) + '">' +
      feld('rs-merk', 'Merksatz am Ende', w.merk, true) +
      '<div id="rs-schritte">' + w.s.map(function (S, i) { return schrittForm(S, i, w.s.length); }).join('') + '</div>' +
      (w.s.length < 8 ? '<button type="button" class="mb-neu" id="rs-plus" style="margin-top:10px">+ Schritt hinzufügen</button>' : '') +
      '<div class="pte-fehler" id="rs-fehler"></div>' +
      '<button type="button" class="btn btn-g" id="rs-speichern" style="margin-top:10px">Speichern</button>' +
      '<button type="button" class="mb-abm" id="rs-abbrechen" style="width:100%">Abbrechen</button></div>';
  }
  function wert(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
  function fehler(t) { var el = document.getElementById('rs-fehler'); if (el) { el.style.color = ''; el.textContent = t; } }

  // Formular auslesen (auch zum Hinzufügen/Entfernen von Schritten, ohne Eingaben zu verlieren)
  function auslesen() {
    var n = document.querySelectorAll('#rs-schritte [data-rs-schritt]').length, s = [];
    for (var i = 0; i < n; i++) {
      s.push({ k: wert('rs-k-' + i), o: [0, 1, 2].map(function (j) {
        var p = 'rs-o-' + i + '-' + j + '-';
        return [wert(p + 't'), +wert(p + 'w'), Math.round(+wert(p + 's') || 0), wert(p + 'r'), wert(p + 'f')];
      }) });
    }
    return { lj: wert('rs-lj'), th: wert('rs-th'), t: wert('rs-t'), kurz: wert('rs-kurz'), szene: wert('rs-szene'),
      start: Math.round(+wert('rs-start')), merk: wert('rs-merk'), s: s };
  }
  function pruefen(w) {
    if (!w.t || !w.kurz || !w.szene || !w.merk) return 'Bitte Titel, Kurzbeschreibung, Situation und Merksatz ausfüllen.';
    if (!(w.start >= 0 && w.start <= 100)) return 'Die Stimmung am Anfang muss zwischen 0 und 100 liegen.';
    for (var i = 0; i < w.s.length; i++) {
      if (!w.s[i].k) return 'Schritt ' + (i + 1) + ': Bitte eintragen, was die Kundin sagt.';
      if (!w.s[i].o.some(function (o) { return o[1] === 2; })) return 'Schritt ' + (i + 1) + ': Mindestens eine Antwort muss „Beste Antwort“ sein.';
      for (var j = 0; j < 3; j++) {
        var o = w.s[i].o[j];
        if (!o[0] || !o[3] || !o[4]) return 'Schritt ' + (i + 1) + ', Antwort ' + (j + 1) + ': Bitte Antwort, Reaktion und Rückmeldung ausfüllen.';
        if (!(o[2] >= -30 && o[2] <= 30)) return 'Schritt ' + (i + 1) + ', Antwort ' + (j + 1) + ': Stimmung bitte zwischen −30 und +30.';
      }
    }
    return '';
  }
  function speichern(g) {
    var w = auslesen(), f = pruefen(w);
    if (f) return fehler(f);
    var id = g ? g.id : 'neu:' + Date.now();
    var knopf = document.getElementById('rs-speichern'); knopf.disabled = true;
    D().speichern(id, w).then(function () { EDIT = null; zeichnen(); }, function () { knopf.disabled = false; fehler(FEHLER_SPEICHERN); });
  }
  function loeschen(g) {
    if (!window.confirm('„' + g.t + '“ wirklich löschen? Die Lehrlinge sehen dieses Gespräch dann nicht mehr.')) return;
    D().speichern(g.id, g.neu ? null : { geloescht: true }).then(zeichnen, function () { alert(FEHLER_SPEICHERN); });
  }
  function original(g) {
    if (!window.confirm('Deine Änderungen verwerfen und das ursprüngliche Gespräch wiederherstellen?')) return;
    D().speichern(g.id, null).then(zeichnen, function () { alert(FEHLER_SPEICHERN); });
  }

  function formVerbinden() {
    var sp = document.getElementById('rs-speichern'); if (!sp || !EDIT) return;
    var g = EDIT.neu ? null : finde(EDIT.id);
    sp.onclick = function () { speichern(g); };
    document.getElementById('rs-abbrechen').onclick = function () { EDIT = null; zeichnen(); };
    var umbauen = function (w) {   // Formular mit geändertem Inhalt neu zeichnen
      var tmp = document.createElement('div');
      tmp.innerHTML = form(g, w);
      document.getElementById('rs-form').replaceWith(tmp.firstChild);
      formVerbinden();
    };
    var plus = document.getElementById('rs-plus');
    if (plus) plus.onclick = function () {
      var w = auslesen(); w.s.push({ k: '', o: [['', 2, 0, '', ''], ['', 1, 0, '', ''], ['', 0, 0, '', '']] }); umbauen(w);
      var l = document.querySelectorAll('#rs-schritte [data-rs-schritt]'); l[l.length - 1].scrollIntoView({ block: 'start' });
    };
    document.querySelectorAll('[data-rs-weg]').forEach(function (b) {
      b.onclick = function () {
        if (!window.confirm('Schritt ' + (+b.getAttribute('data-rs-weg') + 1) + ' entfernen?')) return;
        var w = auslesen(); w.s.splice(+b.getAttribute('data-rs-weg'), 1); umbauen(w);
      };
    });
  }

  function zeichnen() {
    var box = document.getElementById('rs-inhalt'); if (!box) return;
    if (!D()) { box.innerHTML = '<div class="laden">Die Gespräche konnten nicht geladen werden.</div>'; return; }
    var a = alle();
    var h = '<button type="button" class="mb-neu" id="rs-neu" style="margin:0 0 12px">+ Neues Gespräch anlegen</button>' +
      (EDIT && EDIT.neu ? form(null) : '') +
      '<div class="tb-k" style="margin-bottom:10px"><span>' + a.length + ' Gespräche</span></div>';
    D().LJ.forEach(function (lj) {
      var gr = a.filter(function (g) { return g.lj === lj; });
      if (gr.length) h += '<span class="lab" style="margin-top:14px">' + esc(lj) + ' · ' + gr.length + '</span>' + gr.map(karte).join('');
    });
    var weg = geloeschte();
    if (weg.length) {
      h += '<span class="lab" style="margin-top:18px">Gelöscht · ' + weg.length + '</span>' + weg.map(function (d) {
        return '<div class="tb-e"><div class="tb-d">' + esc(d.t) + '</div><button type="button" class="pt-edit-k" data-rs-zurueck="' + esc(d.id) + '">Wiederherstellen</button></div>';
      }).join('');
    }
    box.innerHTML = h;

    document.getElementById('rs-neu').onclick = function () { EDIT = { neu: true }; zeichnen(); };
    box.querySelectorAll('[data-rs-edit]').forEach(function (b) { b.onclick = function () { EDIT = { id: b.getAttribute('data-rs-edit') }; zeichnen(); }; });
    box.querySelectorAll('[data-rs-kopie]').forEach(function (b) {
      b.onclick = function () {
        var v = JSON.parse(JSON.stringify(finde(b.getAttribute('data-rs-kopie'))));
        v.t = v.t + ' (Kopie)'; EDIT = { neu: true, vorlage: v }; zeichnen();
      };
    });
    box.querySelectorAll('[data-rs-del]').forEach(function (b) { b.onclick = function () { var g = finde(b.getAttribute('data-rs-del')); if (g) loeschen(g); }; });
    box.querySelectorAll('[data-rs-orig]').forEach(function (b) { b.onclick = function () { var g = finde(b.getAttribute('data-rs-orig')); if (g) original(g); }; });
    box.querySelectorAll('[data-rs-zurueck]').forEach(function (b) {
      b.onclick = function () { D().speichern(b.getAttribute('data-rs-zurueck'), null).then(zeichnen, function () { alert(FEHLER_SPEICHERN); }); };
    });
    formVerbinden();
    var f = document.getElementById('rs-form');
    if (f && f.scrollIntoView) f.scrollIntoView({ block: 'start' });
  }

  window.zeigeRollenspiel = function () {
    if (!window.ISTMEISTERIN) return;
    if (typeof window.zeige === 'function') window.zeige('s-rollenspiel');
    EDIT = null;
    zeichnen();
    if (D()) D().laden(function (ok) { if (ok && !EDIT) zeichnen(); });   // frischer Stand vom Server
  };
})();
