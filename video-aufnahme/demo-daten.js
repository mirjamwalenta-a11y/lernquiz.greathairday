// Erfundene Demo-Daten für die Erklär-Videos (video-aufnahme/aufnahme.js).
// KEINE echten Personen, keine echten Lernstände: „Lena“ und „Mia“ sind
// ausgedacht. Die Daten werden nie an Supabase geschickt – die Attrappe in
// supabase-attrappe.js beantwortet alle Anfragen der Seite lokal.
//
// Alle Tage sind relativ zu „heute“ gerechnet, damit die Videos auch später
// noch stimmig aussehen („zuletzt aktiv gestern“ usw.).

function iso(d) { return d.toISOString().slice(0, 10); }
function vor(tage, stunde) {
  const d = new Date(); d.setHours(stunde || 10, 15, 0, 0); d.setDate(d.getDate() - tage); return d;
}
function tag(tage) { return iso(vor(tage)); }
function deDatum(tage) { return vor(tage).toLocaleDateString('de-AT'); }

const LENA = 'demo-lena-0000-0000-000000000001';
const MIA = 'demo-mia-0000-0000-000000000002';
const LENA_USER = 'demo-user-lena';
const MIA_USER = 'demo-user-mia';

// Quiz-Thema: sitzt = mehrere gute Runden über mindestens 3 Tage
function sitzt(lid, thema, richtig, falsch, durchl, seit, zuletzt) {
  return {lehrling_id: lid, thema, richtig, falsch, durchlaeufe: durchl, letzte_runde: 'gut',
    gut_seit: tag(seit), gut_am: tag(zuletzt), zuletzt_am: tag(zuletzt), geraten: 1, sicher_falsch: 0,
    sicher_falsch_offen: 0, zusatz_falsch: 0, zusatz_falsch_offen: 0};
}
function wackelt(lid, thema, richtig, falsch, durchl, zuletzt) {
  return {lehrling_id: lid, thema, richtig, falsch, durchlaeufe: durchl, letzte_runde: 'mittel',
    gut_seit: null, gut_am: null, zuletzt_am: tag(zuletzt), geraten: 2, sicher_falsch: 0,
    sicher_falsch_offen: 0, zusatz_falsch: 0, zusatz_falsch_offen: 0};
}

function daten() {
  const lehrlinge = [
    {id: LENA, user_id: LENA_USER, name: 'Lena', lehrjahr: 2, aktiv: true, nur_test: false,
      lehrbeginn: '2025-09-01', wochenziel: 3, art: 'lehrling', erstellt_am: '2025-09-01T08:00:00Z'},
    {id: MIA, user_id: MIA_USER, name: 'Mia', lehrjahr: 1, aktiv: true, nur_test: false,
      lehrbeginn: '2026-09-01', wochenziel: 3, art: 'lehrling', erstellt_am: '2026-09-01T08:00:00Z'}
  ];

  let kid = 1;
  const kompetenz = [
    // Lena, 2. Lehrjahr: viel sitzt schon
    sitzt(LENA, 'Hygiene & Schutzmaßnahmen', 38, 4, 6, 40, 9),
    sitzt(LENA, 'Unfallverhütung & Arbeitssicherheit', 27, 3, 4, 35, 12),
    sitzt(LENA, 'Haarkunde & Haarstruktur', 44, 6, 7, 30, 6),
    sitzt(LENA, 'Hautkunde', 25, 4, 4, 28, 14),
    sitzt(LENA, 'Kopfhautpflege', 21, 3, 4, 26, 8),
    sitzt(LENA, 'Pflegeprodukte & Wirkstoffe', 23, 4, 4, 24, 5),
    sitzt(LENA, 'Werkzeugkunde', 29, 2, 5, 20, 3),
    sitzt(LENA, 'Beratungsgespräch & Kundenkommunikation', 33, 5, 5, 22, 2),
    sitzt(LENA, 'Kundenberatung', 26, 4, 4, 19, 4),
    sitzt(LENA, 'Kundenkommunikation Fortgeschritten', 18, 3, 3, 15, 1),
    wackelt(LENA, 'Englisch im Salon', 11, 6, 3, 6),
    sitzt(LENA, 'Farbenlehre & Coloration', 41, 7, 7, 18, 1),
    sitzt(LENA, 'Colorationsgrundlagen', 30, 5, 5, 17, 3),
    wackelt(LENA, 'Fachkunde Chemie', 14, 7, 3, 4),
    wackelt(LENA, 'Balayage & Strähnen', 9, 5, 2, 7),
    sitzt(LENA, 'Haarschnitt Techniken', 36, 5, 6, 25, 2),
    sitzt(LENA, 'Herrenservice', 24, 4, 4, 21, 6),
    wackelt(LENA, 'Dauerwelle & Umformung', 8, 5, 2, 11),
    sitzt(LENA, 'Salon-Organisation', 19, 2, 3, 16, 10),
    sitzt(LENA, 'Betriebskunde & Recht', 17, 3, 3, 13, 9),
    // Mia, 1. Lehrjahr: am Anfang
    sitzt(MIA, 'Hygiene & Schutzmaßnahmen', 22, 3, 4, 20, 2),
    wackelt(MIA, 'Haarkunde & Haarstruktur', 10, 6, 2, 3),
    wackelt(MIA, 'Werkzeugkunde', 9, 4, 2, 1)
  ].map(k => Object.assign({id: kid++}, k));

  // Quiz-Verlauf: Durchläufe der letzten Wochen, neueste zuerst
  const MODI = ['normal', 'uebung', 'drei', 'normal', 'lap', 'normal', 'uebung', 'normal', 'drei', 'normal', 'uebung', 'normal'];
  const SCHWACH = [[], ['Fachkunde Chemie'], [], ['Englisch im Salon'], ['Balayage & Strähnen', 'Fachkunde Chemie'], [],
    ['Dauerwelle & Umformung'], [], ['Englisch im Salon'], [], ['Fachkunde Chemie'], []];
  const SCORE = [9, 8, 10, 8, 7, 9, 7, 8, 9, 7, 6, 8];
  const verlauf = [];
  let vid = 1;
  SCORE.forEach((s, i) => {
    const t = [0, 1, 2, 4, 6, 7, 9, 11, 13, 15, 18, 21][i];
    const gesamt = 10, richtig = Math.max(0, Math.min(10, s));
    verlauf.push({id: vid++, lehrling_id: LENA, datum: deDatum(t), lehrjahr: 2, richtig, falsch: gesamt - richtig,
      gesamt, punkte: s * gesamt, schwach: SCHWACH[i], modus: MODI[i], erstellt_am: vor(t, 17).toISOString()});
  });
  // ältere Durchläufe für die Gesamtzahl
  for (let t = 24; t < 160; t += 3) {
    const s = 5 + (t % 5);
    verlauf.push({id: vid++, lehrling_id: LENA, datum: deDatum(t), lehrjahr: t > 100 ? 1 : 2, richtig: s, falsch: 10 - s,
      gesamt: 10, punkte: s * 10, schwach: [], modus: 'normal', erstellt_am: vor(t, 17).toISOString()});
  }
  [[0, 7], [2, 6], [5, 8]].forEach(([t, s]) => verlauf.push({id: vid++, lehrling_id: MIA, datum: deDatum(t), lehrjahr: 1,
    richtig: s, falsch: 10 - s, gesamt: 10, punkte: s * 10, schwach: ['Werkzeugkunde'], modus: 'normal', erstellt_am: vor(t, 16).toISOString()}));

  // Praxis-Tagebuch (Stufe ③ „Im Salon gemacht“)
  const praxis_eintraege = [];
  let pid = 1;
  function px(lid, bereich, t, dauer, details, bestaetigt, kontrolle) {
    praxis_eintraege.push({id: pid++, lehrling_id: lid, datum: tag(t), bereich, dauer_min: dauer, details: details || null,
      kontrolliert_von: kontrolle || null, notiz: null, bestaetigt: bestaetigt !== false,
      bestaetigt_am: bestaetigt !== false ? vor(t - 1).toISOString() : null, erstellt_am: vor(t, 16).toISOString()});
  }
  px(LENA, 'Farbe', 1, 50, 'Ansatzfarbe 7/0 mit 6 %, Einwirkzeit 35 Min.', false);
  px(LENA, 'Damenschnitt', 2, 45, 'Bob, kinnlang, graduiert', false);
  px(LENA, 'Beratung am Gast', 3, 15, 'Beratung Pflege bei trockenen Längen', true);
  px(LENA, 'Haarwäsche & Kopfmassage', 3, 20, 'Wäsche mit Basismassage', true);
  px(LENA, 'Föhnen', 4, 30, 'Rundbürste, Volumen am Oberkopf', true);
  px(LENA, 'Damenschnitt', 6, 50, 'Stufenschnitt lang', true);
  px(LENA, 'Herrenschnitt', 7, 30, 'Maschine 3 mm, Übergang', true);
  px(LENA, 'Beratung am Gast', 8, 10, 'Farbberatung Herbsttyp', true);
  px(LENA, 'Farbe', 9, 55, 'Komplettfarbe 6/3', true);
  px(LENA, 'Föhnen', 10, 25, 'Glatt geföhnt', true);
  px(LENA, 'Damenschnitt', 12, 40, 'Spitzen, Pony', true);
  px(LENA, 'Herrenschnitt', 13, 25, 'Klassischer Herrenschnitt', true);
  px(LENA, 'Haarwäsche & Kopfmassage', 14, 20, '', true);
  px(LENA, 'Beratung am Gast', 15, 10, '', true);
  px(LENA, 'Nagelpflege', 16, 30, 'Maniküre', true);
  px(LENA, 'Föhnen', 17, 30, 'Wellen mit Rundbürste', true);
  px(LENA, 'Herrenschnitt', 19, 30, '', true);
  px(LENA, 'Haarwäsche & Kopfmassage', 20, 20, '', true);
  px(LENA, 'Damenschnitt', 22, 45, '', true);
  px(LENA, 'Rasur & Bart', 24, 20, 'Bartkontur', true);
  px(LENA, 'Föhnen', 26, 25, '', true);
  px(LENA, 'Nagelpflege', 28, 30, '', true);
  px(MIA, 'Haarwäsche & Kopfmassage', 1, 20, 'Erste Wäsche allein', false);

  // Prüfgespräche und Praxis-Checks der Meisterin (Stufe ④ „Bestätigt“)
  const pruefgespraeche = [];
  let gid = 1;
  function check(lid, behandlung, name, thema, t, ergebnis, notiz, minuten) {
    pruefgespraeche.push({id: gid++, lehrling_id: lid, art: 'praxis', thema, frage_id: 'praxis-' + behandlung,
      frage: 'Praxis-Check: ' + name, ergebnis, notiz: notiz || null, checkliste: [], datum: tag(t),
      dauer_minuten: minuten || null, erstellt_am: vor(t, 15).toISOString()});
  }
  function gespraech(lid, thema, frage, t, ergebnis, notiz) {
    pruefgespraeche.push({id: gid++, lehrling_id: lid, art: 'gespraech', thema, frage_id: null, frage,
      ergebnis, notiz: notiz || null, datum: tag(t), erstellt_am: vor(t, 15).toISOString()});
  }
  check(LENA, 'hygiene', 'Hygiene & Checkliste', 'Hygiene & Schutzmaßnahmen', 30, 'verstanden', 'Arbeitsplatz vorbildlich vorbereitet.');
  check(LENA, 'waesche', 'Haarwäsche & Massage', 'Haarwäsche & Kopfmassage', 12, 'verstanden', 'Griffe sicher, Gast hat sich wohlgefühlt.', 18);
  check(LENA, 'herrenschnitt', 'Herrenschnitt', 'Haarschnitt Techniken', 5, 'verstanden', 'Übergang sauber, Konturen gerade.', 28);
  check(LENA, 'foehnen', 'Föhnen & Styling', 'Styling & Finish', 9, 'verstanden', 'Volumen hält, gute Bürstenführung.', 24);
  check(LENA, 'damenschnitt', 'Damenschnitt', 'Haarschnitt Techniken', 20, 'teilweise', 'Abteilungen noch genauer ziehen.', 52);
  gespraech(LENA, 'Haarkunde & Haarstruktur', 'Erkläre den Aufbau des Haares von außen nach innen.', 11, 'verstanden', 'Schuppenschicht, Faserschicht, Mark – alles richtig.');
  gespraech(LENA, 'Hautkunde', 'Woran erkennst du eine gereizte Kopfhaut?', 11, 'verstanden');
  gespraech(LENA, 'Salon-Organisation', 'Wie gehst du vor, wenn zwei Kundinnen gleichzeitig kommen?', 8, 'verstanden');
  gespraech(LENA, 'Betriebskunde & Recht', 'Was gehört auf eine Rechnung?', 8, 'verstanden');
  gespraech(LENA, 'Farbenlehre & Coloration', 'Warum neutralisiert Violett einen Gelbstich?', 16, 'teilweise', 'Farbkreis richtig, Begründung noch unsicher.');
  gespraech(LENA, 'Farbenlehre & Coloration', 'Erkläre Ton-in-Ton und Intensivtönung.', 3, 'verstanden');

  const farb_plaene = [
    {id: 1, lehrling_id: LENA, status: 'passt', erstellt_am: vor(6).toISOString()},
    {id: 2, lehrling_id: LENA, status: 'passt', erstellt_am: vor(14).toISOString()}
  ];

  const regeln_bestaetigung = [
    {lehrling_id: LENA, stand: null, bestaetigt_am: vor(70).toISOString()},
    {lehrling_id: MIA, stand: null, bestaetigt_am: vor(100).toISOString()}
  ];

  // Bedarf & Sollzeiten: Damenschnitt mit Sollzeit für Lena (für den Praxis-Check)
  const salon_bedarf = [{id: 1, leistung: 'Damenschnitt', praxis_check: 'damenschnitt', mit_zeit: true, reihenfolge: 1}];
  const sollzeiten = [{bedarf_id: 1, lehrling_id: LENA, minuten: 45}];

  return {salon_bedarf, sollzeiten, lehrlinge, kompetenz, verlauf, praxis_eintraege, pruefgespraeche, farb_plaene, regeln_bestaetigung};
}

module.exports = {daten, LENA, MIA, LENA_USER, MIA_USER};
