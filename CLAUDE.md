# Sicherheitsregeln für dieses Projekt

Diese Regeln gelten für jede Änderung an Code oder Datenbank-Schema in
diesem und den verwandten greathairday-Repos (gemeinsames Supabase-Projekt
`wrxlaltgtgkdomklgrlj`). Sie existieren, weil am 2026-09-14 mehrere reale
Lücken gefunden wurden, die durch diese Regeln verhindert worden wären:
`salon_personen` ohne RLS (komplette Mitarbeiter-PINs öffentlich lesbar
über den anon-Key), ein Auth-Bypass über eine erratbare Session-ID
(`id:'salon-chef'`), und die private E-Mail der Inhaberin hartcodiert in
vier Dateien über drei Repos.

**Diese Regeln gelten für jede Änderung, nicht nur für "Sicherheits-Tasks".**
Eine neue Tabelle, ein neuer Login-Weg, ein neues Admin-Feature — bei
jedem davon gilt die Checkliste unten, auch wenn die eigentliche Aufgabe
etwas anderes war.

## Verbindlich vor jedem Merge/Deploy

1. **Jede neue Supabase-Tabelle bekommt RLS, bevor sie mit einer Live-App
   verbunden wird.** `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` gehört
   zum "Tabelle anlegen"-Schritt, nicht zu einem späteren Review. Unsicher,
   welche Policy richtig ist? Erstmal keine anon-Policy anlegen (RLS ohne
   Policy verweigert per Default für alle) und explizit nachfragen statt
   zu raten.

   **Seit 2026-10-30 zusätzlich: explizite `GRANT`s in derselben Migration.**
   Supabase vergibt für neue Tabellen in `public` keine Data-API-Rechte
   mehr automatisch (gilt auch für neu aufgesetzte Projekte, Preview-Branches
   und `supabase db reset`). Ohne `GRANT` antwortet die API mit
   „permission denied“. Nur die Rollen und Rechte vergeben, die die App
   wirklich braucht — **nicht** die Supabase-Vorlage mit `grant select ...
   to anon` blind übernehmen. `anon` bekommt nur dann ein Recht, wenn auch
   eine anon-Policy begründet ist (Regel oben). Tabellen, auf die nur über
   eine `SECURITY DEFINER`-Funktion zugegriffen wird, brauchen keine
   Grants für `anon`/`authenticated`. Muster siehe `SICHERHEIT-RLS-CHECK.md`,
   Abschnitt 2.

2. **Nie Zugangsdaten, private E-Mail-Adressen oder andere persönliche
   Daten im Klartext in Code, Kommentaren oder Dokumentation.** Auch nicht
   als "Convenience"-Vorbefüllung in einem Input-Feld (`value="..."`) —
   das ist im öffentlichen Quelltext genauso sichtbar wie im Code selbst,
   ganz ohne Login.

3. **Rollenprüfungen (wer ist Chefin/Admin) müssen serverseitig
   durchgesetzt werden** (RLS, SECURITY DEFINER-Funktion, Edge Function)
   — nie nur durch eine clientseitige JS-Prüfung wie
   `if (email === 'x@y.at')` oder `if (!istChefin()) return`. Die
   Client-Prüfung darf UI ein-/ausblenden, sie ist aber niemals die
   eigentliche Absicherung.

4. **Sessions/"Angemeldet bleiben" dürfen nie auf einer erratbaren oder
   vom Client frei setzbaren ID beruhen.** Ein zufälliges, ablaufendes
   Token ist der Mindeststandard (siehe `salon_sessions`-Muster in
   `supabase/migrations/20260914130000_p0_salon_personen_session_token.sql`).

5. **Vor jedem Merge, der eine neue Tabelle oder einen neuen Login-Weg
   einführt:** kurz `SICHERHEIT-RLS-CHECK.md` in diesem Repo durchgehen.

## Automatische Prüfung

`.github/workflows/rls-audit.yml` prüft wöchentlich automatisch alle
Tabellen im Supabase-Projekt auf fehlende RLS und legt bei einem Fund ein
GitHub-Issue an (Setup: `SUPABASE_DB_URL`-Secret, siehe
`SICHERHEIT-RLS-CHECK.md`). Das ersetzt keine der obigen Regeln, ist aber
das Sicherheitsnetz für den Fall, dass eine davon trotzdem übersehen wird.

## Historie der Funde (2026-09-14)

- `salon_personen`: keine RLS → live behoben, siehe
  `supabase/migrations/20260914120000_p0_salon_personen_rls.sql`
- Session-Reload vertraute der Personen-`id` ohne PIN-Prüfung → behoben,
  siehe `20260914130000_p0_salon_personen_session_token.sql` +
  Code-Fix in `index.greathairday`
- Private E-Mail hartcodiert in `salon-checklist.html` und drei Stellen
  in `lernquiz.greathairday` → entfernt, rollenbasiert ersetzt

# Design und Farben

**Design und Farben der Apps nicht verändern.** Das gilt für jede Aufgabe,
auch wenn sie eigentlich etwas anderes betrifft (z. B. eine neue Funktion).

- Keine neuen Farben, Schriften, Abstände oder Layouts; bestehende
  Gestaltung nicht „verbessern“ oder vereinheitlichen.
- Neue Funktionen bauen auf dem vorhandenen Aussehen auf und verwenden
  nur die bereits vorhandenen Farben und Stile der jeweiligen Seite.
- Ist eine sichtbare Änderung am Design wirklich nötig, vorher bei der
  Inhaberin nachfragen und erst nach Zustimmung umsetzen.

# Lern-Serie und Anerkennung

Entscheidungen der Inhaberin (2026-12-22), bei jeder Änderung einhalten:

- **Lerntage in Serie:** Pro Woche (Mo–So) sind 3 Tage frei, egal welche
  (Sonntag und Montag geschlossen, 1 Tag Berufsschule). Die Regel steht nur
  in `serie()` in `drei-minuten.js`; keine zweite Rechnung danebenbauen.
- **Üben zählt auch ohne Quiz** (Entscheidung 2026-12-27): Mindestens
  10 Minuten aktives Üben an einem Tag, egal wo in der App, zählen als ein
  Lerntag und eine Lerneinheit fürs Wochenziel – höchstens einmal pro Tag
  und nur an Tagen ohne Quiz. Die Regel steht nur in `mitUebung()` in
  `drei-minuten.js` (Zeit aus der Tabelle `lernzeit`). Neue Übungsseiten
  brauchen deshalb immer `lernzeit.js`.
- **Anerkennung für jeden**, kein Wettbewerb: keine Rangliste und kein
  Vergleich zwischen Lehrlingen.
- **Praxis-Wochenziel:** 1 Eintrag im Praxis-Tagebuch pro Woche
  (`PRAXIS_ZIEL` in `drei-minuten.js`). Es zählt der Eintrag, nicht erst
  die Bestätigung.
- **Freie Zeiten** (Tabelle `lern_pausen`): nur von/bis, nie ein Grund
  (Gesundheitsdaten). Sie unterbrechen die Serie nicht; betroffene Wochen
  zählen beim Wochenziel neutral.
- **Praxis-Meilensteine** (3×, 10×, 25× sauber geschafft pro Bereich,
  `selbstcheck.js`): Es zählt die Summe, nie „hintereinander“. Ein
  misslungener Eintrag setzt nichts zurück.
- **Anerkennung** (Tabelle `anerkennungen`): einmal im Monat pro Lehrling,
  mit persönlichem Satz der Meisterin. Jeder Lehrling sieht nur die eigene;
  wer keine hat, sieht auch keinen Hinweis darauf.
