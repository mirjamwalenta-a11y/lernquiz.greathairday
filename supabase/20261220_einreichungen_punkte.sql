-- ════════════════════════════════════════════════════════════════════════
-- Meisterin-Bereich: „Einreichungen & Projekte“ – Reiter „Was fehlt“ und
-- „Jury-Bewertung“, neuer Wettbewerb „Staatspreis (Ausbilder*innen im Fokus)“
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- 1. Neue Spalte public.einreichungen.punkte (jsonb): alle Punkte der
--    Staatspreis-Dokumentation bzw. des Begleitdokuments, die nicht schon in
--    den fünf Abschnitten stehen (Ziel, Innovation, Übertragbarkeit, Wirkung
--    in Zahlen, Learnings, Tipp, Zitate, Selbsteinschätzung, Videos,
--    Öffentlichkeit …), erledigt-Haken und die Jury-Wertung der Meisterin.
-- 2. Die Spalte wettbewerb erlaubt zusätzlich 'staatspreis_fokus'.
--
-- Keine neue Tabelle, kein neuer Login-Weg, keine neuen Rechte. Die Spalte
-- erbt RLS, Grants und die Policy einreichungen_meisterin aus
-- 20261122_einreichungen.sql: lesen und schreiben nur die Meisterin
-- (ist_meisterin()), anon nichts. Keine KI, nichts verlässt die Datenbank.
--
-- Voraussetzung: 20261122_einreichungen.sql. Ohne diese Migration zeigen die
-- beiden Reiter einen Hinweis, der Rest läuft unverändert. Mehrfach ausführbar.
-- ════════════════════════════════════════════════════════════════════════

BEGIN;

DO $pruef$ BEGIN
  IF to_regclass('public.einreichungen') IS NULL THEN
    RAISE EXCEPTION 'Abbruch: public.einreichungen fehlt – zuerst 20261122_einreichungen.sql ausführen.';
  END IF;
END $pruef$;

-- ── 1. Spalte punkte ────────────────────────────────────────────────────
-- {"felder": {"ziel": "…", "k_lernzeit": "…", …},
--  "haken":  {"video_haupt": true, …},
--  "jury":   {"wirksam": {"stufe": "klar|teilweise|allgemein", "notiz": "…"}, …}}
ALTER TABLE public.einreichungen
  ADD COLUMN IF NOT EXISTS punkte jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.einreichungen DROP CONSTRAINT IF EXISTS einreichungen_punkte_form;
ALTER TABLE public.einreichungen ADD CONSTRAINT einreichungen_punkte_form
  CHECK (jsonb_typeof(punkte) = 'object' AND pg_column_size(punkte) <= 80000);

-- ── 2. Wettbewerb 'staatspreis_fokus' ───────────────────────────────────
-- bisherige CHECK-Regel(n) auf wettbewerb entfernen, egal wie sie heißen
DO $weg$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT con.conname
      FROM pg_constraint con
      JOIN pg_attribute att ON att.attrelid = con.conrelid AND att.attnum = ANY (con.conkey)
     WHERE con.conrelid = 'public.einreichungen'::regclass AND con.contype = 'c' AND att.attname = 'wettbewerb'
  LOOP
    EXECUTE format('ALTER TABLE public.einreichungen DROP CONSTRAINT %I', r.conname);
  END LOOP;
END $weg$;

ALTER TABLE public.einreichungen ADD CONSTRAINT einreichungen_wettbewerb_check
  CHECK (wettbewerb IN ('staatspreis', 'staatspreis_fokus', 'mercur', 'foerderung', 'bestpractice'));

COMMIT;

-- ── Prüfen (Ergebnis im SQL-Editor ansehen) ─────────────────────────────
-- Erwartet: rowsecurity = true (unverändert)
SELECT relname, relrowsecurity AS rowsecurity FROM pg_class WHERE oid = 'public.einreichungen'::regclass;

-- Erwartet: authenticated und service_role, keine Zeile für anon (unverändert)
SELECT grantee, string_agg(privilege_type, ', ' ORDER BY privilege_type) AS rechte
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND table_name = 'einreichungen' AND grantee IN ('anon', 'authenticated', 'service_role')
GROUP BY grantee ORDER BY grantee;

-- Erwartet: eine Zeile, data_type jsonb
SELECT column_name, data_type FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'einreichungen' AND column_name = 'punkte';

-- Erwartet: Regel mit 'staatspreis_fokus'
SELECT conname, pg_get_constraintdef(oid) AS regel
  FROM pg_constraint
 WHERE conrelid = 'public.einreichungen'::regclass AND conname = 'einreichungen_wettbewerb_check';
