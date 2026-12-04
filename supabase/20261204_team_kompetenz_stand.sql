-- ════════════════════════════════════════════════════════════════════════
-- Team-Übersicht (Skill-System, Etappe 1): Stand des Teams je Kompetenz,
-- nur als Zahlen, ohne Namen
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- Wofür: Lehrlinge sehen im Lern-Tool unter „Fortschritt“, wie viele
-- Lehrlinge im Team eine Kompetenz schon bestätigt haben – z. B.
-- „Farbe & Rezeptur: 2 von 4 bestätigt“. Namen und Ergebnisse anderer
-- Lehrlinge sehen sie NICHT (Entscheidung der Inhaberin, 2026-12-04).
-- Die Team-Übersicht mit Namen gibt es nur im Meisterin-Bereich; sie liest
-- die bestehenden Tabellen über die bestehenden RLS-Rechte der Meisterin.
--
-- Wie die Zahlen entstehen: Der Meisterin-Bereich (lernquiz.html) rechnet
-- den Stand aller aktiven Lehrlinge ohnehin mit kompetenz-stand.js (dieselbe
-- Rechnung wie im Lern-Tool) und schreibt beim Öffnen nur die Summen hierher.
-- So gibt es genau EINE Rechnung, und kein Lehrling bekommt jemals Rohdaten
-- anderer zu sehen. Die Zahlen sind so aktuell wie der letzte Besuch der
-- Meisterin im Meisterin-Bereich (aktualisiert_am wird angezeigt).
--
-- Eine Zeile pro Kompetenz (id aus kompetenzen.js):
--   kompetenz_id    z. B. 'farbe'
--   lehrlinge       Anzahl aktiver Lehrlinge (ohne Stylistinnen, Test-
--                   zugänge, pausierte und ehemalige)
--   bestaetigt      Stufe ④ bestätigt
--   unterwegs       ① bis ③ erreicht („auf dem Weg“)
--   begonnen        begonnen (auch „genauer ansehen“ – das sieht nur die
--                   Meisterin getrennt)
--   offen           noch nicht begonnen
--   aktualisiert_am Zeitpunkt der letzten Rechnung
-- Keine Namen, keine IDs von Personen, keine einzelnen Ergebnisse.
--
-- Rechte (CLAUDE.md, Regeln 1 und 3; SICHERHEIT-RLS-CHECK.md, Abschnitt 2):
--   Meisterin  → lesen und schreiben (ist_meisterin(), am Server geprüft)
--   Lehrling / Stylistin mit aktivem Zugang → nur lesen
--              (eigene Zeile in lehrlinge über auth.uid(), aktiv, nicht
--              ausgeschieden). Andere Konten im gemeinsamen Supabase-
--              Projekt (andere Apps) lesen nichts.
--   anon       → nichts (kein Grant, keine Policy)
--
-- Hinweis Datenschutz: Bei sehr wenigen Lehrlingen lassen sich aus Zahlen
-- Rückschlüsse ziehen (bei 2 Lehrlingen kennt man aus „2 von 2“ auch den
-- Stand des anderen). Das ist mit der Entscheidung „Lehrlinge dürfen die
-- Übersicht ohne Namen sehen“ bewusst in Kauf genommen; die Anzeige im
-- Lern-Tool erscheint erst ab 2 Lehrlingen.
--
-- Der Code funktioniert auch ohne diese Migration: Der Meisterin-Bereich
-- zeigt die Team-Übersicht trotzdem, das Lern-Tool zeigt dann keinen
-- Team-Block. Mehrfach ausführbar.
-- ════════════════════════════════════════════════════════════════════════

BEGIN;

CREATE TABLE IF NOT EXISTS public.team_kompetenz_stand (
  kompetenz_id    text PRIMARY KEY CHECK (kompetenz_id ~ '^[a-z0-9_-]{1,40}$'),
  lehrlinge       integer NOT NULL DEFAULT 0 CHECK (lehrlinge  BETWEEN 0 AND 500),
  bestaetigt      integer NOT NULL DEFAULT 0 CHECK (bestaetigt BETWEEN 0 AND 500),
  unterwegs       integer NOT NULL DEFAULT 0 CHECK (unterwegs  BETWEEN 0 AND 500),
  begonnen        integer NOT NULL DEFAULT 0 CHECK (begonnen   BETWEEN 0 AND 500),
  offen           integer NOT NULL DEFAULT 0 CHECK (offen      BETWEEN 0 AND 500),
  aktualisiert_am timestamptz NOT NULL DEFAULT now(),
  CHECK (bestaetigt + unterwegs + begonnen + offen = lehrlinge)
);

-- RLS im selben Schritt wie die Tabelle (Regel 1)
ALTER TABLE public.team_kompetenz_stand ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS team_kompetenz_stand_meisterin ON public.team_kompetenz_stand;
CREATE POLICY team_kompetenz_stand_meisterin ON public.team_kompetenz_stand
  FOR ALL TO authenticated
  USING (public.ist_meisterin()) WITH CHECK (public.ist_meisterin());

DROP POLICY IF EXISTS team_kompetenz_stand_lehrling_lesen ON public.team_kompetenz_stand;
CREATE POLICY team_kompetenz_stand_lehrling_lesen ON public.team_kompetenz_stand
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.lehrlinge l
    WHERE l.user_id = auth.uid()
      AND l.aktiv IS DISTINCT FROM false
      AND l.ausgeschieden_am IS NULL
  ));

-- Explizite Grants (seit 2026-10-30 Pflicht). Erst ALLES entziehen, was
-- Supabase über Standardrechte vergeben hat (sonst bleiben z. B. TRUNCATE,
-- TRIGGER, REFERENCES für authenticated – TRUNCATE umgeht RLS), dann nur
-- das Nötige geben. Welche Zeilen und Aktionen erlaubt sind, entscheiden
-- die Policies oben: Schreiben kann nur die Meisterin. Nichts für anon.
REVOKE ALL ON public.team_kompetenz_stand FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_kompetenz_stand TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_kompetenz_stand TO service_role;

COMMIT;

-- ── Kontrolle ────────────────────────────────────────────────────────────
-- 1) RLS an: muss true liefern
SELECT relrowsecurity FROM pg_class WHERE oid = 'public.team_kompetenz_stand'::regclass;
-- 2) Policies: genau team_kompetenz_stand_meisterin und _lehrling_lesen
SELECT policyname, cmd FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'team_kompetenz_stand' ORDER BY policyname;
-- 3) Grants: anon taucht nicht auf; authenticated genau DELETE, INSERT,
--    SELECT, UPDATE (kein TRUNCATE, TRIGGER, REFERENCES)
SELECT grantee, string_agg(privilege_type, ', ' ORDER BY privilege_type) AS rechte
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND table_name = 'team_kompetenz_stand'
  AND grantee IN ('anon', 'authenticated', 'service_role')
GROUP BY grantee ORDER BY grantee;
