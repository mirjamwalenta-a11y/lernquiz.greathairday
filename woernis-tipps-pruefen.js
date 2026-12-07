// Meisterin-Bereich › Selbst ansehen › „Wörnis Sprüche & Tipps“
//
// Zeigt alle Einträge aus woernis-tipps.js:
//  - Sprüche: „Wörni sagt“, Spruch des Tages auf der Startseite des Lern-Tools
//  - Tipps:   „Wörnis Tipp“ in einem Lernbereich (mehrere pro Bereich wechseln täglich)
// Bearbeiten, Löschen und Hinzufügen speichert woernis-tipps.js (WOERNIS_TIPPS_DATEN) als
// Änderung in public.lerntool_daten (schreiben nur Meisterin, serverseitig über ist_meisterin()).
// „Original wiederherstellen“ entfernt die Änderung, dann gilt wieder der Grundtext.
// Die Seite öffnet sich nur, wenn die App die Meisterin-Rolle bestätigt hat (ISTMEISTERIN).
// Aussehen: nur vorhandene Klassen des Meisterin-Bereichs, wie woerni-texte-pruefen.js.
(function () {
  var ANSICHT = 'spruch', SUCHE = '';
  var EDIT = null;   // {key} oder {neu:true}
  var MODUL_NAME = {
    beratung: 'Beratung & Formwirkung', umformung: 'Umformung', farbe: 'Praxis-Modul Farbe',
    schneiden: 'Schnittwerkstatt', waschen: 'Praxis-Modul Waschen', hoch: 'Praxis-Modul Hochstecken',
    pruefung: 'Prüfung'
  };
  var TEXT = 'font-size:13px;color:#211D17;line-height:1.5;margin:0 0 8px';
  var FEHLER_SPEICHERN = 'Speichern hat nicht geklappt. Bist du als Meisterin angemeldet und online?';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function D() { return window.WOERNIS_TIPPS_DATEN; }
  function alle() { return (window.WOERNIS_TIPPS || []).filter(function (t) { return t.art === ANSICHT; }); }
  function finde(id) { return (window.WOERNIS_TIPPS || []).filter(function (t) { return t.id === id; })[0]; }
  function passt(t) {
    if (!SUCHE) return true;
    var s = (t.titel + ' ' + t.text + ' ' + (MODUL_NAME[t.modul] || '')).toLowerCase();
    return SUCHE.split(/\s+/).every(function (w) { return s.indexOf(w) >= 0; });
  }
  function geloeschte() {
    if (!D()) return [];
    var st = D().stand(), out = [];
    Object.keys(st).forEach(function (k) {
      var o = D().original(k);
      if (st[k] && st[k].geloescht && o && o.art === ANSICHT) out.push({ key: k, text: o.titel });
    });
    return out;
  }

  function marke(t) {
    if (t.neu) return ' · <b style="color:#896C32">neu</b>';
    if (t.geaendert) return ' · <b style="color:#896C32">geändert</b>';
    return '';
  }
  function karte(t) {
    if (EDIT && EDIT.key === t.id) return form(t);
    var wo = t.art === 'tipp' ? (MODUL_NAME[t.modul] || t.modul) : 'Startseite, Spruch des Tages';
    return '<div class="tb-e"><div class="tb-k"><span>' + esc(wo) + marke(t) + '</span></div>' +
      '<div class="tb-w">' + esc(t.titel) + '</div><p style="' + TEXT + '">' + esc(t.text) + '</p>' +
      (t.bild ? '<div class="tb-d">Mit Zeichnung (bleibt beim Bearbeiten erhalten)</div>' : '') +
      '<div style="display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;margin-top:4px">' +
        '<button type="button" class="pt-edit-k" data-wtp-edit="' + esc(t.id) + '">Bearbeiten</button>' +
        '<button type="button" class="pt-edit-k" data-wtp-del="' + esc(t.id) + '" style="color:#C44030">Löschen</button>' +
        (t.geaendert ? '<button type="button" class="pt-edit-k" data-wtp-orig="' + esc(t.id) + '">Original wiederherstellen</button>' : '') +
      '</div></div>';
  }
  function feld(id, label, wert, mehrzeilig) {
    return '<label class="pte-l" for="' + id + '">' + label + '</label>' +
      (mehrzeilig ? '<textarea id="' + id + '" rows="4">' + esc(wert) + '</textarea>' : '<input type="text" id="' + id + '" value="' + esc(wert) + '">');
  }
  function form(t) {
    var art = t ? t.art : ANSICHT;
    var w = t || { titel: '', text: '', modul: D() ? D().MODULE[0] : '' };
    return '<div class="tb-e" style="border-left-color:#896C32"><div class="tb-w">' +
      (t ? (art === 'tipp' ? 'Tipp bearbeiten' : 'Spruch bearbeiten') : (art === 'tipp' ? 'Neuer Tipp' : 'Neuer Spruch')) + '</div>' +
      (art === 'tipp' ? '<label class="pte-l" for="wtp-f-modul">Lernbereich</label><select id="wtp-f-modul">' +
        (D() ? D().MODULE : []).map(function (m) {
          return '<option value="' + m + '"' + (m === w.modul ? ' selected' : '') + '>' + esc(MODUL_NAME[m] || m) + '</option>';
        }).join('') + '</select>' : '') +
      feld('wtp-f-titel', 'Überschrift', w.titel) +
      feld('wtp-f-text', 'Text', w.text, true) +
      '<div class="pte-fehler" id="wtp-f-fehler"></div>' +
      '<button type="button" class="btn btn-g" id="wtp-f-speichern" style="margin-top:10px">Speichern</button>' +
      '<button type="button" class="mb-abm" id="wtp-f-abbrechen" style="width:100%">Abbrechen</button></div>';
  }
  function wert(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
  function fehler(t) { var el = document.getElementById('wtp-f-fehler'); if (el) el.textContent = t; }

  function speichern(t) {
    var art = t ? t.art : ANSICHT;
    var w = { art: art, modul: art === 'tipp' ? wert('wtp-f-modul') : '', titel: wert('wtp-f-titel'), text: wert('wtp-f-text') };
    if (!w.titel || !w.text) return fehler('Bitte Überschrift und Text ausfüllen.');
    var schluessel = t ? t.id : 'neu:' + Date.now();
    var knopf = document.getElementById('wtp-f-speichern'); knopf.disabled = true;
    D().speichern(schluessel, w).then(function () { EDIT = null; zeichnen(); }, function () { knopf.disabled = false; fehler(FEHLER_SPEICHERN); });
  }
  function loeschen(t) {
    if (!window.confirm('„' + t.titel + '“ wirklich löschen? Die Lehrlinge sehen ' + (t.art === 'tipp' ? 'diesen Tipp' : 'diesen Spruch') + ' dann nicht mehr.')) return;
    D().speichern(t.id, t.neu ? null : { geloescht: true }).then(zeichnen, function () { alert(FEHLER_SPEICHERN); });
  }
  function original(t) {
    if (!window.confirm('Die Änderung verwerfen und den ursprünglichen Text wiederherstellen?')) return;
    D().speichern(t.id, null).then(zeichnen, function () { alert(FEHLER_SPEICHERN); });
  }

  function liste() {
    var box = document.getElementById('wtp-liste'); if (!box) return;
    var a = alle(), treffer = a.filter(passt);
    var wort = ANSICHT === 'tipp' ? 'Tipps' : 'Sprüche';
    var h = (D() ? '<button type="button" class="mb-neu" id="wtp-neu" style="margin:0 0 12px">' + (ANSICHT === 'tipp' ? '+ Neuen Tipp anlegen' : '+ Neuen Spruch anlegen') + '</button>' : '') +
      (EDIT && EDIT.neu ? form(null) : '') +
      '<div class="tb-k" style="margin-bottom:10px"><span>' + treffer.length + ' von ' + a.length + ' ' + wort + '</span></div>';
    if (!treffer.length) h += '<div class="laden">Nichts gefunden. Anderes Suchwort wählen.</div>';
    if (ANSICHT === 'tipp') {
      (D() ? D().MODULE : []).forEach(function (m) {
        var gr = treffer.filter(function (t) { return t.modul === m; });
        if (!gr.length) return;
        h += '<span class="lab" style="margin-top:14px">' + esc(MODUL_NAME[m] || m) + ' · ' + gr.length + '</span>' + gr.map(karte).join('');
      });
    } else h += treffer.map(karte).join('');
    var weg = geloeschte();
    if (weg.length) {
      h += '<span class="lab" style="margin-top:18px">Gelöscht · ' + weg.length + '</span>' + weg.map(function (d) {
        return '<div class="tb-e"><div class="tb-d">' + esc(d.text) + '</div><button type="button" class="pt-edit-k" data-wtp-zurueck="' + esc(d.key) + '">Wiederherstellen</button></div>';
      }).join('');
    }
    box.innerHTML = h;

    var neu = document.getElementById('wtp-neu');
    if (neu) neu.onclick = function () { EDIT = { neu: true }; liste(); };
    box.querySelectorAll('[data-wtp-edit]').forEach(function (b) { b.onclick = function () { EDIT = { key: b.getAttribute('data-wtp-edit') }; liste(); }; });
    box.querySelectorAll('[data-wtp-del]').forEach(function (b) { b.onclick = function () { var t = finde(b.getAttribute('data-wtp-del')); if (t) loeschen(t); }; });
    box.querySelectorAll('[data-wtp-orig]').forEach(function (b) { b.onclick = function () { var t = finde(b.getAttribute('data-wtp-orig')); if (t) original(t); }; });
    box.querySelectorAll('[data-wtp-zurueck]').forEach(function (b) {
      b.onclick = function () { D().speichern(b.getAttribute('data-wtp-zurueck'), null).then(zeichnen, function () { alert(FEHLER_SPEICHERN); }); };
    });
    var sp = document.getElementById('wtp-f-speichern'), ab = document.getElementById('wtp-f-abbrechen');
    if (sp && EDIT) {
      var t = EDIT.neu ? null : finde(EDIT.key);
      sp.onclick = function () { speichern(t); };
      ab.onclick = function () { EDIT = null; liste(); };
      var erstes = box.querySelector('.tb-e[style*="896C32"]');
      if (erstes && erstes.scrollIntoView) erstes.scrollIntoView({ block: 'start' });
    }
  }

  function zeichnen() {
    var box = document.getElementById('wtp-inhalt'); if (!box) return;
    var L = window.WOERNIS_TIPPS || [];
    var nS = L.filter(function (t) { return t.art === 'spruch'; }).length, nT = L.filter(function (t) { return t.art === 'tipp'; }).length;
    box.innerHTML =
      '<div class="mb-tabs" role="tablist">' +
        '<button type="button" role="tab" data-wtp-a="spruch" aria-selected="' + (ANSICHT === 'spruch') + '">Sprüche · ' + nS + '</button>' +
        '<button type="button" role="tab" data-wtp-a="tipp" aria-selected="' + (ANSICHT === 'tipp') + '">Tipps · ' + nT + '</button>' +
      '</div>' +
      '<input type="search" id="wtp-suche" placeholder="Suchen, z. B. Fehler, Spiegel, Farbe" aria-label="Sprüche und Tipps durchsuchen" value="' + esc(SUCHE) + '">' +
      '<div id="wtp-liste"></div>';
    box.querySelectorAll('[data-wtp-a]').forEach(function (b) { b.onclick = function () { ANSICHT = b.getAttribute('data-wtp-a'); EDIT = null; zeichnen(); }; });
    document.getElementById('wtp-suche').addEventListener('input', function (e) { SUCHE = e.target.value.trim().toLowerCase(); liste(); });
    liste();
  }

  window.zeigeWoernisTipps = function () {
    if (!window.ISTMEISTERIN) return;
    if (typeof window.zeige === 'function') window.zeige('s-woernis-tipps');
    EDIT = null;
    zeichnen();
    if (D()) D().laden(function (ok) { if (ok && !EDIT) zeichnen(); });   // frischer Stand vom Server
  };
})();
