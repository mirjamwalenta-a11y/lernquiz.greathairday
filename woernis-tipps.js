// Wörnis Tipps und Sprüche – Sammlung für „Wörnis Welt“
// (Plan: docs/woernis-welt-plan.md, Abschnitt „Wörnis Tipps“).
// Angezeigt als
//   - „Wörni sagt“: Spruch des Tages auf der Startseite (art: 'spruch')
//   - „Wörnis Tipp“: höchstens ein Tipp pro Lern-Modul (art: 'tipp', modul)
// Felder: id (fest, nie ändern), art, modul ('' = überall passend),
//         titel (kurz), text, bild (optional, siehe WOERNI_BILDER unten).
// Neue Einträge einfach unten anhängen. Keine Namen von Personen eintragen
// (CLAUDE.md, Regel 2). Keine Daten, kein Login, nichts von fremden Servern.
window.WOERNIS_TIPPS = [
  { id: 'tun', art: 'spruch', modul: '',
    titel: 'T.U.N.',
    text: 'Tu nicht unnötig trödeln. Gute Arbeit braucht Ruhe, aber keine Pausen zwischen den Handgriffen. Leg dir alles bereit, bevor die Kundin sitzt.' },
  { id: 'rad', art: 'spruch', modul: '',
    titel: 'Das Rad nicht zweimal erfinden',
    text: 'Ein Rad muss man nicht zweimal erfinden. Was sich bewährt hat, darfst du übernehmen. Schau dir bei erfahrenen Kolleginnen und Kollegen ab, wie sie es machen, und frag nach.' },
  { id: 'perspektive-m', art: 'spruch', modul: '',
    titel: 'M, W, E oder 3?',
    text: 'Mal ein großes M auf ein Blatt. Du siehst ein M, wer dir gegenübersitzt, sieht ein W, von der Seite ist es ein E oder eine 3. Alle haben recht, je nachdem, wo sie stehen. Bei einem Konflikt im Team oder mit einer Kundin hilft es, sich zuerst auf den Platz des anderen zu stellen: Wie sieht es von dort aus?',
    bild: 'perspektive-m' },

  // ── Sprüche (freigegeben 2026-11-14) ──
  { id: 'fehler-erlaubt', art: 'spruch', modul: '',
    titel: 'Fehler erlaubt, Fehlerhäufigkeit verboten!',
    text: 'Jede darf einen Fehler machen, so lernt man. Aber denselben Fehler immer wieder zu machen, ist nicht erlaubt. Schau dir an, was schiefgegangen ist, damit es beim nächsten Mal klappt.' },
  { id: 'schritt', art: 'spruch', modul: '',
    titel: 'Schritt für Schritt',
    text: 'Man darf auch einmal einen Schritt zurück machen, wenn man danach zwei nach vorne macht. Nicht jeder Tag ist ein guter Lerntag. Wichtig ist, dass es insgesamt weitergeht.' },
  { id: 'hundert', art: 'spruch', modul: '',
    titel: 'Was du 100-mal wiederholst, sitzt',
    text: 'Ein Handgriff wird nicht beim Verstehen sicher, sondern beim Wiederholen. Üb ihn so lange, bis die Hände es von allein können.' },
  { id: 'spiegel', art: 'spruch', modul: '',
    titel: 'Der Spiegel lügt nicht',
    text: 'Schau nach jedem Schritt in den Spiegel, nicht nur am Ende. Was du von vorne siehst, sieht die Kundin auch. Was hinten passiert, sieht sie zu Hause.' },
  { id: 'zuhoeren', art: 'spruch', modul: '',
    titel: 'Zuerst zuhören, dann schneiden',
    text: 'Die meisten Fehler passieren schon vor dem ersten Schnitt. Frag nach, bis du wirklich weißt, was die Kundin meint. „Ein bisschen kürzer“ heißt für jede etwas anderes.' },
  { id: 'platz', art: 'spruch', modul: '',
    titel: 'Sauberer Platz, klarer Kopf',
    text: 'Räum zwischendurch auf, nicht erst am Abend. Wer Ordnung am Platz hat, hat auch Ordnung in der Arbeit.' },
  { id: 'fragen', art: 'spruch', modul: '',
    titel: 'Lieber zweimal fragen als einmal falsch',
    text: 'Wenn du unsicher bist, frag. Niemand im Salon ist böse über eine Frage. Ärgerlich ist nur ein Fehler, den man mit einer Frage hätte vermeiden können.' },
  { id: 'jede-kundin', art: 'spruch', modul: '',
    titel: 'Jede Kundin ist die wichtigste',
    text: 'Die letzte Kundin am Abend verdient dieselbe Aufmerksamkeit wie die erste am Morgen. Sie weiß nicht, wie dein Tag war.' },
  { id: 'vertrauen', art: 'spruch', modul: '',
    titel: 'Haare wachsen nach, Vertrauen nicht so schnell',
    text: 'Ein Schnitt, der nicht passt, wächst raus. Eine Kundin, die sich nicht ernst genommen fühlt, kommt nicht wieder.' },
  { id: 'helfen', art: 'spruch', modul: '',
    titel: 'Wer fertig ist, schaut, wo er helfen kann',
    text: 'Im Salon arbeitet keiner allein. Wenn du gerade Luft hast, frag die Kollegin, ob sie etwas braucht.' },
  { id: 'kamm', art: 'spruch', modul: '',
    titel: 'Der Kamm zeigt dir die Wahrheit',
    text: 'Kämm nach dem Schnitt noch einmal gegen die Richtung durch. Was dann absteht oder ungleich fällt, musst du noch ausbessern.' },

  // ── Coach-Sätze zum Lernen (freigegeben 2026-11-15) ──
  { id: 'energie-fresser', art: 'spruch', modul: '',
    titel: 'Energie-Fresser: Aufschieben',
    text: 'Schluss mit dem „Ich-müsste-noch“-Kopfkino. Such dir eine Sache aus, leg das Handy weg und mach jetzt den ersten Schritt!' },
  { id: 'lang-strecke', art: 'spruch', modul: '',
    titel: 'Lang-Strecke statt Insta-Druck',
    text: 'Vergiss den Insta-Druck, niemand wird über Nacht zur Meisterin oder zum Meister. Schau, was du schon gerockt hast, und bleib einfach jeden Tag dran!' },
  { id: 'wert-schaetzung', art: 'spruch', modul: '',
    titel: 'Wert-Schätzung',
    text: 'Hör auf, dich kleinzumachen! Was dir leichtfällt, ist für andere sauschwer. Erkenne, was du draufhast, und bring es auf die Straße!' },
  { id: 'joy-ride', art: 'spruch', modul: '',
    titel: 'Joy-Ride statt Null Bock',
    text: 'Lernen soll keine Qual sein, sondern Bock machen. Fühl dich jetzt schon wie ein Profi und genieß den Weg dorthin!' },
  { id: 'leucht-turm', art: 'spruch', modul: '',
    titel: 'Leucht-Turm: Fehler sind Training',
    text: 'Keiner erwartet Perfektion, echte Profis stehen zu ihren Patzern. Fehler sind dein Trainingslager: Lerne daraus und mach’s beim nächsten Mal besser!' },
  { id: 'kraft-akt', art: 'spruch', modul: '',
    titel: 'Kraft-Akt: Handy weg und machen',
    text: 'Schraub deinen Anspruch für den Start nach unten, bis du keine Ausrede mehr hast. Handy weg und machen, und zwar JETZT!' },

  // ── Tipps zu einem Lern-Modul (höchstens einer pro Modul) ──
  { id: 't-beratung', art: 'tipp', modul: 'beratung',
    titel: 'Die Kundin zeigen lassen',
    text: 'Lass dir zeigen statt sagen: ein Foto, die Länge mit den Fingern, die Stelle, die stört. Bilder sind genauer als Worte.' },
  { id: 't-umformung', art: 'tipp', modul: 'umformung',
    titel: 'Probewickler zuerst',
    text: 'Mach immer einen Probewickler und schau ihn dir in Ruhe an. Bei der Dauerwelle kann man nichts zurückdrehen.' },
  { id: 't-farbe', art: 'tipp', modul: 'farbe',
    titel: 'Erst den Ansatz anschauen',
    text: 'Bevor du mischst, schau dir Ansatz, Längen und Spitzen getrennt an. Die Haare sind fast nie überall gleich.' },
  { id: 't-schneiden', art: 'tipp', modul: 'schneiden',
    titel: 'Abteilungen sind die halbe Arbeit',
    text: 'Sauber abgeteilt ist halb geschnitten. Nimm dir für die Abteilungen Zeit, dann geht der Rest fast von selbst.' },
  { id: 't-waschen', art: 'tipp', modul: 'waschen',
    titel: 'Die Haarwäsche ist der erste Eindruck',
    text: 'Die Kundin merkt beim Waschen, wie sorgfältig du bist. Wassertemperatur fragen, Nacken stützen, nicht hetzen.' },
  { id: 't-hoch', art: 'tipp', modul: 'hoch',
    titel: 'Das Fundament muss halten',
    text: 'Eine Hochsteckfrisur hält nur so gut wie ihre Basis. Lieber am Anfang eine Nadel mehr als am Abend eine Kundin mit offener Frisur.' },
  { id: 't-pruefung', art: 'tipp', modul: 'pruefung',
    titel: 'Ruhig erklären, was du tust',
    text: 'Bei der Prüfung zählt nicht nur das Ergebnis. Sag in einfachen Worten, warum du es so machst. Das zeigt, dass du es verstanden hast.' }
];

(function () {
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // Zeichnungen zu einzelnen Tipps (inline SVG, keine Bilddateien)
  var WOERNI_BILDER = {
    // Ein M, viermal gedreht: so sieht es jemand von einer anderen Seite
    'perspektive-m': function () {
      var felder = [[0, 'M', 'du'], [-90, 'E', 'links'], [180, 'W', 'gegen\u00ADüber'], [90, '3', 'rechts']];
      return '<div class="woerni-bild" role="img" aria-label="Ein M aus vier Blickrichtungen: du siehst ein M, von links ein E, wer gegenübersitzt ein W, von rechts eine 3">' + felder.map(function (f) {
        return '<figure><svg viewBox="0 0 60 60" aria-hidden="true"><g transform="rotate(' + f[0] + ' 30 30)">' +
          '<path d="M14 46V14l16 20 16-20v32" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g></svg>' +
          '<figcaption><b>' + f[1] + '</b>' + f[2] + '</figcaption></figure>';
      }).join('') + '</div>';
    }
  };

  var CSS =
    '.woerni{display:flex;gap:12px;align-items:flex-start;background:#F3EBD9;border:1px solid #E4DBC5;border-left:4px solid #896C32;border-radius:12px;padding:12px 14px;margin:0 0 16px;color:#211D17;font-family:Poppins,system-ui,sans-serif}' +
    '.woerni-ich{flex:none;width:38px;height:38px;border-radius:50%;background:#896C32;color:#fff;display:grid;place-items:center;font:700 17px/1 Poppins,system-ui,sans-serif}' +
    // Wörni mit Gesicht (bilder/woerni/, docs/woerni-gesicht.md): Brustbild im goldenen Rahmen statt „W“
    '.woerni-ich.wz-bild{width:80px;height:80px;border-radius:12px;border:2px solid #896C32;background:#F3EBD9 center/cover no-repeat}' +
    '.woerni-txt{min-width:0}' +
    '.woerni-wer{font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#806530;margin:0 0 2px}' +
    '.woerni-titel{font-size:15px;font-weight:600;margin:0 0 4px;line-height:1.3}' +
    '.woerni-text{font-size:13.5px;line-height:1.55;margin:0;color:#3A342A}' +
    '.woerni-bild{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:10px 0 2px;color:#896C32}' +
    '.woerni-bild figure{margin:0;background:#fff;border-radius:8px;padding:6px 2px;text-align:center}' +
    '.woerni-bild svg{width:100%;max-width:56px;height:auto;display:block;margin:0 auto}' +
    '.woerni-bild figcaption{font-size:10.5px;hyphens:manual;line-height:1.25;color:#6B6455}' +
    '.woerni-bild figcaption b{display:block;font-size:13px;color:#211D17}';
  function cssEinmal() {
    if (document.getElementById('woerni-css')) return;
    var st = document.createElement('style'); st.id = 'woerni-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  // extraHTML: fertiges HTML, das die aufrufende Stelle selbst escaped hat (z. B. Links des Begleiters)
  // Wörnis Bilder liegen neben diesem Skript (auch wenn es von einer anderen Seite geladen wird)
  var WB = ((document.currentScript && document.currentScript.src) || '').replace(/[^\/?#]*([?#].*)?$/, '') + 'bilder/woerni/';
  // stimmung: Bild aus bilder/woerni/ (Standard: motivierend)
  function karte(t, wer, extraHTML, stimmung) {
    cssEinmal();
    var bild = t.bild && WOERNI_BILDER[t.bild] ? WOERNI_BILDER[t.bild]() : '';
    return '<aside class="woerni" aria-label="' + esc(wer) + '"><div class="woerni-ich wz-bild" aria-hidden="true" style="background-image:url(\'' + WB + (stimmung || 'motivierend') + '.jpg\')"></div><div class="woerni-txt">' +
      '<p class="woerni-wer">' + esc(wer) + '</p><p class="woerni-titel">' + esc(t.titel) + '</p><p class="woerni-text">' + esc(t.text) + '</p>' + bild + (extraHTML || '') + '</div></aside>';
  }
  // Gleiche Karte für den Begleiter (woerni-begleiter.js)
  window.woerniKarteHTML = karte;

  // Spruch des Tages: wechselt jeden Tag, für alle gleich
  window.woerniSagtHTML = function () {
    var s = window.WOERNIS_TIPPS.filter(function (t) { return t.art === 'spruch'; });
    if (!s.length) return '';
    var tag = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
    return karte(s[tag % s.length], 'Wörni sagt');
  };
  // Tipp zu einem Lern-Modul. Gibt es mehrere (von der Meisterin ergänzt), wechselt er täglich.
  window.woerniTippHTML = function (modul) {
    var l = window.WOERNIS_TIPPS.filter(function (x) { return x.art === 'tipp' && x.modul === modul; });
    if (!l.length) return '';
    var tag = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
    return karte(l[tag % l.length], 'Wörnis Tipp');
  };
})();

// ── Änderungen der Meisterin (seit 2026-12-07) ──────────────────────────────
// Meisterin-Bereich › Selbst ansehen › „Wörnis Sprüche & Tipps“ (woernis-tipps-pruefen.js)
// ändert, ergänzt oder löscht Einträge. Gespeichert als Änderung in public.lerntool_daten:
//   typ 'woernis_tipps', schluessel = id eines Grundeintrags oder „neu:<Zeitstempel>“
//   wert = JSON {art, modul, titel, text} oder {"geloescht":true}
// Rechte (CLAUDE.md, Regeln 1 und 3): lesen alle Angemeldeten (lerntool_daten_lesen),
// schreiben nur die Meisterin, serverseitig über ist_meisterin() (lerntool_daten_meisterin).
// Keine neue Tabelle. Ohne Anmeldung oder offline: zuletzt geladener Stand (localStorage).
(function () {
  var SB_URL = 'https://wrxlaltgtgkdomklgrlj.supabase.co';
  var SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndyeGxhbHRndGdrZG9ta2xncmxqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQyNDYwMzYsImV4cCI6MjA5OTgyMjAzNn0.Bw8ch-EJb_cLYTwxHdpjUJWgoCjje3Jc32pB0yiBS8g';
  var KEY = 'ghd-woernis-tipps', TYP = 'woernis_tipps';
  var MODULE = ['beratung', 'umformung', 'farbe', 'schneiden', 'waschen', 'hoch', 'pruefung'];
  var L = window.WOERNIS_TIPPS;
  var ORIG = L.map(function (t) { return Object.assign({}, t); });
  var stand = lesen();

  function lesen() { try { var d = JSON.parse(localStorage.getItem(KEY) || 'null'); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } }
  function merken() { try { localStorage.setItem(KEY, JSON.stringify(stand)); } catch (e) {} }
  function client() {
    try { return window.sb2 || window.__ghdSb || (window.supabase && (window.__ghdSb = window.supabase.createClient(SB_URL, SB_KEY))); } catch (e) { return null; }
  }
  function gueltig(w) {
    return w && (w.art === 'spruch' || (w.art === 'tipp' && MODULE.indexOf(w.modul) >= 0)) &&
      typeof w.titel === 'string' && w.titel.trim() && typeof w.text === 'string' && w.text.trim();
  }

  function anwenden() {
    var neu = [];
    ORIG.forEach(function (t) {
      var w = stand[t.id];
      if (w && w.geloescht) return;
      if (gueltig(w)) { neu.push({ id: t.id, art: w.art, modul: w.art === 'tipp' ? w.modul : '', titel: w.titel, text: w.text, bild: t.bild, geaendert: true }); return; }
      neu.push(t);
    });
    Object.keys(stand).sort().forEach(function (k) {
      var w = stand[k];
      if (k.indexOf('neu:') === 0 && !w.geloescht && gueltig(w)) neu.push({ id: k, art: w.art, modul: w.art === 'tipp' ? w.modul : '', titel: w.titel, text: w.text, neu: true });
    });
    L.length = 0;
    neu.forEach(function (t) { L.push(t); });
  }

  // Nur mit Anmeldung laden: ohne Sitzung liefert die Tabelle nichts, der gemerkte Stand bleibt.
  function laden(fertig) {
    var c = client();
    if (!c || !c.from || !c.auth) { if (fertig) fertig(false); return; }
    c.auth.getSession().then(function (r) {
      if (!r || !r.data || !r.data.session) { if (fertig) fertig(false); return; }
      return c.from('lerntool_daten').select('schluessel,wert').eq('typ', TYP).then(function (r2) {
        if (!r2 || r2.error || !r2.data) { if (fertig) fertig(false); return; }
        var n = {};
        r2.data.forEach(function (z) { try { n[z.schluessel] = JSON.parse(z.wert); } catch (e) {} });
        var vorher = JSON.stringify(stand);
        stand = n; merken(); anwenden();
        if (vorher !== JSON.stringify(stand)) {
          try { if (typeof window.woerniStartFuellen === 'function') window.woerniStartFuellen(); } catch (e) {}
        }
        if (fertig) fertig(true);
      });
    }).catch(function () { if (fertig) fertig(false); });
  }

  // Speichern (nur Meisterin, RLS prüft serverseitig). wert = Objekt oder null (= Änderung entfernen)
  function speichern(schluessel, wert) {
    var c = client();
    if (!c || !c.from) return Promise.reject(new Error('Keine Verbindung'));
    var tab = c.from('lerntool_daten');
    var weiter = function (r) {
      if (r && r.error) throw r.error;
      if (wert === null) delete stand[schluessel]; else stand[schluessel] = wert;
      merken(); anwenden();
      return true;
    };
    if (wert === null) return tab.delete().eq('typ', TYP).eq('schluessel', schluessel).then(weiter);
    var text = JSON.stringify(wert);
    return tab.select('schluessel').eq('typ', TYP).eq('schluessel', schluessel).limit(1).then(function (r) {
      if (r && r.error) throw r.error;
      var da = r && r.data && r.data.length;
      return (da ? tab.update({ wert: text }).eq('typ', TYP).eq('schluessel', schluessel)
                 : tab.insert({ typ: TYP, schluessel: schluessel, wert: text })).then(weiter);
    });
  }

  window.WOERNIS_TIPPS_DATEN = {
    MODULE: MODULE,
    laden: laden,
    speichern: speichern,
    stand: function () { return stand; },
    original: function (id) { return ORIG.filter(function (t) { return t.id === id; })[0] || null; }
  };

  anwenden();   // zuerst den gemerkten Stand
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { laden(); });
  else laden();
})();
