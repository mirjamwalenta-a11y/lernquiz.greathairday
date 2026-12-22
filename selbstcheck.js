// Foto-Selbstcheck im Praxis-Tagebuch: Bewertungspunkte pro Bereich, Vergleich und Auswertung.
// Gemeinsam für Lern-Tool (Lehrling: Selbstcheck) und Lernquiz (Meisterin: Bewertung, Editor).
//
// Punkte pro Bereich: Vorschläge hier (ORIG), Änderungen der Meisterin in
// public.lerntool_daten (typ 'selbstcheck', schluessel = Bereich, wert = {"p": [...]}).
// Schreiben darf nur die Meisterin (RLS lerntool_daten_meisterin / ist_meisterin()),
// lesen alle Angemeldeten. Ohne Anmeldung gelten die Vorschläge bzw. der gemerkte Stand.
//
// Bewertungen stehen am Praxis-Eintrag (supabase/20261217_praxis_selbstcheck.sql):
//   selbstcheck     {"p": [[Punkt, Wert], …], "a": "Was ich nächstes Mal anders mache"}  (Lehrling)
//   meisterin_check {"p": [[Punkt, Wert], …]}  (nur Meisterin, per Trigger geschützt)
// Wert: 2 = 😊 passt · 1 = 😐 geht so · 0 = 😟 noch nicht. Der Punkt-Text wird mitgespeichert,
// damit alte Einträge lesbar bleiben, wenn die Meisterin die Punkte später ändert.
(function () {
  var TYP = 'selbstcheck', KEY = 'ghd-selbstcheck';
  var MIN = 2, MAX = 6, TEXT_MAX = 80;
  var WERTE = [[2, '😊', 'passt'], [1, '😐', 'geht so'], [0, '😟', 'noch nicht']];
  var ALLGEMEIN = 'Allgemein';

  var ORIG = {
    'Haarwäsche & Kopfmassage': ['Wassertemperatur mit der Kundin abgestimmt', 'Shampoo passend zu Haar und Kopfhaut', 'Gründlich ausgespült, keine Reste', 'Massage mit gleichmäßigem Druck und Rhythmus', 'Kundin trocken und ordentlich (Nacken, Gesicht)'],
    'Föhnen': ['Haar vorher gut vorgetrocknet', 'Abteilungen sauber und passend groß', 'Spannung und Bürstenführung gleichmäßig', 'Volumen und Form wie besprochen', 'Glanz, keine Krause am Ansatz'],
    'Farbe': ['Ansatz vollständig und gleichmäßig gedeckt', 'Übergang Ansatz–Längen ohne Überlappung', 'Farbton wie geplant getroffen', 'Haut und Hautrand sauber', 'Einwirkzeit eingehalten'],
    'Strähnen & Balayage': ['Abteilungen gleichmäßig und sauber', 'Strähnenstärke passend und regelmäßig', 'Übergang weich, keine Flecken', 'Aufhellung gleichmäßig, Wunschton erreicht', 'Pakete ohne Durchbluten'],
    'Hochstecken': ['Vorbereitung passend (Volumen, Grundform)', 'Sitzt fest, nichts rutscht', 'Symmetrie bzw. gewollte Asymmetrie', 'Keine sichtbaren Nadeln oder Gummis', 'Sauber, keine abstehenden Haare'],
    'Damenschnitt': ['Abteilungen sauber gezogen', 'Linie und Kontur wie geplant', 'Übergänge ohne Stufen', 'Beide Seiten symmetrisch', 'Nacken und Konturen sauber'],
    'Herrenschnitt': ['Übergang gleichmäßig, keine Stufen', 'Konturen an Ohren und Nacken sauber', 'Seiten symmetrisch', 'Deckhaar passend zur Form', 'Frei von Haarresten'],
    'Dauerwelle & Umformung': ['Abteilungen passend zur Wicklerstärke', 'Gleichmäßig gewickelt, ohne Knicke', 'Spitzen sauber eingelegt', 'Einwirkzeit und Probelocke beachtet', 'Locke gleichmäßig, Haar nicht überstrapaziert'],
    'Rasur & Bart': ['Haut gut vorbereitet', 'Konturen gerade und symmetrisch', 'Keine Hautreizung, keine Schnitte', 'Bartlänge gleichmäßig', 'Hygiene: Klinge, Pinsel, Arbeitsplatz'],
    'Nagelpflege': ['Nagelform gleichmäßig', 'Nagelhaut schonend behandelt', 'Keine Verletzungen', 'Lack bzw. Pflege sauber aufgetragen', 'Hygiene eingehalten'],
    'Make-up': ['Haut gut vorbereitet', 'Grundierung passend zum Hautton, ohne Ränder', 'Augen symmetrisch', 'Farben passend zum Typ', 'Gesamtbild passend zum Anlass'],
    'Beratung am Gast': ['Wunsch mit offenen Fragen geklärt', 'Haar und Kopfhaut beurteilt', 'Nach Allergien und Unverträglichkeiten gefragt', 'Preis und Dauer klar genannt', 'Ergebnis zusammengefasst und bestätigt'],
    'Allgemein': ['Ergebnis passt zum Wunsch', 'Sauber und genau gearbeitet', 'Zeit eingehalten', 'Arbeitsplatz und Hygiene in Ordnung']
  };
  var BEREICHE = Object.keys(ORIG);

  var stand = {};
  try { stand = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { stand = {}; }
  function merken() { try { localStorage.setItem(KEY, JSON.stringify(stand)); } catch (e) {} }

  function sauberePunkte(p) {
    if (!Array.isArray(p)) return null;
    var out = p.map(function (t) { return String(t == null ? '' : t).trim().slice(0, TEXT_MAX); }).filter(Boolean);
    out = out.filter(function (t, i) { return out.indexOf(t) === i; });
    return out.length >= MIN && out.length <= MAX ? out : null;
  }
  function schluessel(bereich) { return ORIG[bereich] ? bereich : ALLGEMEIN; }
  // Punkte für einen Bereich (unbekannter oder eigener Bereich → Allgemein)
  function liste(bereich) {
    var k = schluessel(bereich), s = stand[k];
    return (s && sauberePunkte(s.p)) || ORIG[k].slice();
  }
  function geaendert(bereich) { var s = stand[schluessel(bereich)]; return !!(s && sauberePunkte(s.p)); }

  function client() {
    try { return window.sb2 || window.__ghdSb || null; } catch (e) { return null; }
  }
  function laden(fertig) {
    var c = client();
    if (!c || !c.from || !c.auth) { if (fertig) fertig(false); return; }
    c.auth.getSession().then(function (r) {
      if (!r || !r.data || !r.data.session) { if (fertig) fertig(false); return; }
      return c.from('lerntool_daten').select('schluessel,wert').eq('typ', TYP).then(function (r2) {
        if (!r2 || r2.error || !r2.data) { if (fertig) fertig(false); return; }
        var n = {};
        r2.data.forEach(function (z) { try { var w = JSON.parse(z.wert); if (ORIG[z.schluessel] && w && sauberePunkte(w.p)) n[z.schluessel] = { p: sauberePunkte(w.p) }; } catch (e) {} });
        stand = n; merken();
        if (fertig) fertig(true);
      });
    }).catch(function () { if (fertig) fertig(false); });
  }
  // Nur Meisterin (RLS). punkte = Liste oder null (= Vorschlag wiederherstellen)
  function speichern(bereich, punkte) {
    var c = client(), k = schluessel(bereich);
    if (!c || !c.from) return Promise.reject(new Error('Keine Verbindung'));
    var p = punkte === null ? null : sauberePunkte(punkte);
    if (punkte !== null && !p) return Promise.reject(new Error('Bitte ' + MIN + ' bis ' + MAX + ' Punkte eintragen.'));
    var tab = c.from('lerntool_daten');
    var fertig = function () { if (p) stand[k] = { p: p }; else delete stand[k]; merken(); return true; };
    if (!p) return tab.delete().eq('typ', TYP).eq('schluessel', k).then(function (r) { if (r && r.error) throw r.error; return fertig(); });
    var text = JSON.stringify({ p: p });
    return tab.select('schluessel').eq('typ', TYP).eq('schluessel', k).limit(1).then(function (r) {
      if (r && r.error) throw r.error;
      if (!(r && r.data && r.data.length)) return tab.insert({ typ: TYP, schluessel: k, wert: text }).then(function (r2) { if (r2 && r2.error) throw r2.error; return fertig(); });
      // Ohne Meisterin-Recht ändert RLS still keine Zeile: das als Fehler melden
      return tab.update({ wert: text }).eq('typ', TYP).eq('schluessel', k).select('schluessel').then(function (r2) {
        if (r2 && r2.error) throw r2.error;
        if (!(r2 && r2.data && r2.data.length)) throw new Error('Keine Berechtigung');
        return fertig();
      });
    });
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function zeichen(w) { for (var i = 0; i < WERTE.length; i++) if (WERTE[i][0] === w) return WERTE[i][1]; return '–'; }

  // Auswahl 😊/😐/😟 pro Punkt. opt: {chips: Klasse der Knopfreihe, an: Klasse des gewählten Knopfs,
  // text: Stil der Punkt-Zeile}. werte: {Punkt: Wert} zum Vorbelegen.
  function wahlHTML(id, punkte, werte, opt) {
    opt = opt || {}; werte = werte || {};
    return punkte.map(function (t, i) {
      return '<div style="' + (opt.text || 'font-size:13px;margin:10px 0 4px') + '">' + esc(t) + '</div>' +
        '<div class="' + (opt.chips || '') + '" data-sc-punkt="' + i + '" data-sc-id="' + esc(id) + '">' +
        WERTE.map(function (w) {
          return '<button type="button" data-sc-wert="' + w[0] + '" class="' + (werte[t] === w[0] ? (opt.an || '') : '') + '" aria-pressed="' + (werte[t] === w[0]) + '">' + w[1] + ' ' + w[2] + '</button>';
        }).join('') + '</div>';
    }).join('');
  }
  // Klicks in einer Auswahl verbinden (immer nur ein Wert pro Punkt)
  function wahlVerbinden(box, opt) {
    opt = opt || {};
    box.querySelectorAll('[data-sc-punkt]').forEach(function (reihe) {
      reihe.querySelectorAll('[data-sc-wert]').forEach(function (b) {
        b.onclick = function () {
          var war = b.getAttribute('aria-pressed') === 'true';
          reihe.querySelectorAll('[data-sc-wert]').forEach(function (x) { x.className = ''; x.setAttribute('aria-pressed', 'false'); });
          if (!war) { b.className = opt.an || ''; b.setAttribute('aria-pressed', 'true'); }
        };
      });
    });
  }
  // Gewählte Werte auslesen: [[Punkt, Wert], …] nur bewertete Punkte
  function wahlAuslesen(box, punkte) {
    var out = [];
    box.querySelectorAll('[data-sc-punkt]').forEach(function (reihe) {
      var b = reihe.querySelector('[aria-pressed="true"]'), t = punkte[+reihe.getAttribute('data-sc-punkt')];
      if (b && t != null) out.push([t, +b.getAttribute('data-sc-wert')]);
    });
    return out;
  }
  function alsWerte(check) { var m = {}; ((check && check.p) || []).forEach(function (x) { m[x[0]] = x[1]; }); return m; }

  // Vergleich Selbstcheck ↔ Meisterin, nur Punkte, die beide bewertet haben
  function vergleich(sc, mc) {
    var s = alsWerte(sc), out = { gleich: 0, anders: [], summe: 0, n: 0 };
    ((mc && mc.p) || []).forEach(function (x) {
      if (!(x[0] in s)) return;
      out.n++; out.summe += s[x[0]] - x[1];
      if (s[x[0]] === x[1]) out.gleich++; else out.anders.push({ t: x[0], du: s[x[0]], m: x[1] });
    });
    return out;
  }
  // Über viele Einträge: wie oft gleich, Tendenz (überschätzt / zu streng / realistisch)
  function auswertung(eintraege) {
    var gl = 0, n = 0, summe = 0, eint = 0;
    (eintraege || []).forEach(function (e) {
      var v = vergleich(e.selbstcheck, e.meisterin_check);
      if (!v.n) return;
      eint++; gl += v.gleich; n += v.n; summe += v.summe;
    });
    if (!n) return null;
    var m = summe / n;
    return { eintraege: eint, punkte: n, gleich: gl, tendenz: m > 0.25 ? 'besser' : m < -0.25 ? 'strenger' : 'realistisch' };
  }
  function auswertungText(a) {
    if (!a) return '';
    return 'Selbsteinschätzung: in ' + a.gleich + ' von ' + a.punkte + ' Punkten gleich wie die Meisterin (' + a.eintraege + (a.eintraege === 1 ? ' Eintrag' : ' Einträge') + ') – ' +
      (a.tendenz === 'besser' ? 'schätzt sich eher besser ein.' : a.tendenz === 'strenger' ? 'ist eher strenger mit sich.' : 'schätzt sich realistisch ein.');
  }
  // Kurztext für Listen: Selbstcheck allein oder Vergleich mit der Meisterin
  function kurzHTML(e, wer) {
    var sc = e && e.selbstcheck, mc = e && e.meisterin_check;
    if (!(sc && sc.p && sc.p.length) && !(mc && mc.p && mc.p.length)) return '';
    var z = [];
    if (mc && mc.p && mc.p.length && sc && sc.p && sc.p.length) {
      var v = vergleich(sc, mc);
      z.push('⭐ Selbstcheck: ' + v.gleich + ' von ' + v.n + ' Punkten gleich eingeschätzt' + (v.anders.length ? '' : ' ✓'));
      v.anders.forEach(function (a) { z.push(esc(a.t) + ': ' + (wer === 'meisterin' ? 'Lehrling ' : 'du ') + zeichen(a.du) + ' · Meisterin ' + zeichen(a.m)); });
    } else if (mc && mc.p && mc.p.length) {
      z.push('⭐ Meisterin: ' + mc.p.map(function (x) { return zeichen(x[1]) + ' ' + esc(x[0]); }).join(' · '));
    } else {
      z.push('⭐ Selbstcheck: ' + sc.p.map(function (x) { return zeichen(x[1]) + ' ' + esc(x[0]); }).join(' · ') + (wer === 'meisterin' ? '' : ' – wartet auf die Meisterin'));
    }
    if (sc && sc.a) z.push('Nächstes Mal anders: „' + esc(sc.a) + '“');
    return z.join('<br>');
  }

  // ── Praxis-Meilensteine: „3× sauber geschafft“ pro Bereich ──
  // Sauber = von der Meisterin bestätigt und, falls sie bewertet hat, kein Punkt mit 😟.
  // Es zählt die Summe, nicht „hintereinander“: Ein misslungener Eintrag setzt nichts zurück.
  var MEILEN = [3, 10, 25];
  function sauber(e) {
    if (!e || e.bestaetigt !== true) return false;
    return !((e.meisterin_check && e.meisterin_check.p) || []).some(function (x) { return x[1] === 0; });
  }
  // → [{bereich, n, stufe: erreichter Meilenstein (0 = noch keiner), naechste: nächster oder null}], meiste zuerst
  function meilensteine(eintraege) {
    var z = {};
    (eintraege || []).forEach(function (e) { if (sauber(e)) z[e.bereich] = (z[e.bereich] || 0) + 1; });
    return Object.keys(z).map(function (b) {
      var n = z[b];
      return { bereich: b, n: n, stufe: MEILEN.filter(function (m) { return n >= m; }).pop() || 0,
        naechste: MEILEN.filter(function (m) { return n < m; })[0] || null };
    }).sort(function (a, b) { return b.n - a.n || a.bereich.localeCompare(b.bereich, 'de'); });
  }
  // Der Meilenstein, zu dem am wenigsten fehlt (bei Gleichstand der kleinere)
  function naechsterMeilenstein(liste) {
    return (liste || []).filter(function (m) { return m.naechste; }).sort(function (a, b) {
      return (a.naechste - a.n) - (b.naechste - b.n) || a.naechste - b.naechste;
    })[0] || null;
  }

  window.GHD_SELBSTCHECK = {
    MEILEN: MEILEN, sauber: sauber, meilensteine: meilensteine, naechsterMeilenstein: naechsterMeilenstein,
    BEREICHE: BEREICHE, ALLGEMEIN: ALLGEMEIN, MIN: MIN, MAX: MAX, TEXT_MAX: TEXT_MAX,
    liste: liste, original: function (b) { return ORIG[schluessel(b)].slice(); }, geaendert: geaendert, schluessel: schluessel,
    laden: laden, speichern: speichern, zeichen: zeichen,
    wahlHTML: wahlHTML, wahlVerbinden: wahlVerbinden, wahlAuslesen: wahlAuslesen, alsWerte: alsWerte,
    vergleich: vergleich, auswertung: auswertung, auswertungText: auswertungText, kurzHTML: kurzHTML
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { laden(); });
  else laden();
})();
