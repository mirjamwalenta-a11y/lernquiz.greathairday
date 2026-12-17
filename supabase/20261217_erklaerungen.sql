-- ════════════════════════════════════════════════════════════════════════
-- „Lehrling erklärt“: Der Lehrling erklärt ein Thema in eigenen Worten,
-- die Meisterin gibt Rückmeldung (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- Eine Zeile pro Erklärung:
--   thema         Thema (aus der Liste oder selbst gewählt)
--   aufgabe       die Erklär-Aufgabe, z. B. „Warum braucht es einen Allergietest?“
--   text          die Erklärung des Lehrlings (getippt oder gesprochen)
--   bewertung     Meisterin: 2 = verstanden, 1 = fast, 0 = nochmal erklären
--   rueckmeldung  Meisterin: kurze Rückmeldung (optional)
--   bewertet_am   wann die Meisterin bewertet hat
--
-- Rechte (CLAUDE.md, Regeln 1 und 3 – Rolle serverseitig über ist_meisterin()):
--   Lehrling  → eigene Erklärungen lesen und anlegen (ohne Bewertung);
--               löschen nur, solange nicht bewertet. Ändern geht nicht,
--               also kann er sich auch nicht selbst bewerten.
--   Meisterin → alles (insbesondere bewerten)
--   anon      → nichts (kein Grant, keine Policy)
--
-- Datenschutz: Freitexte können Namen enthalten. Scheidet ein Lehrling aus
-- (lehrlinge.ausgeschieden_am wird gesetzt, siehe 20261116_lehrling_ausscheiden.sql),
-- löscht ein Trigger seine Erklärungen vollständig. Wird der Lehrling gelöscht,
-- gehen sie über ON DELETE CASCADE mit.
--
-- Voraussetzung: 20260927_meisterin_rolle.sql (ist_meisterin()) und
-- 20261116_lehrling_ausscheiden.sql. Ohne diese Tabelle zeigt der Code
-- einen Hinweis statt der Erklärungen. Alles in einer Transaktion. Mehrfach ausführbar.
-- ════════════════════════════════════════════════════════════════════════

BEGIN;

DO $pruef$ BEGIN
  IF to_regprocedure('public.ist_meisterin()') IS NULL THEN
    RAISE EXCEPTION 'Abbruch: ist_meisterin() fehlt – zuerst 20260927_meisterin_rolle.sql ausführen.';
  END IF;
END $pruef$;

-- lehrling_id bekommt denselben Typ wie lehrlinge.id (uuid oder bigint)
DO $anlegen$
DECLARE typ text;
BEGIN
  SELECT format_type(a.atttypid, a.atttypmod) INTO typ
  FROM pg_attribute a
  WHERE a.attrelid = 'public.lehrlinge'::regclass AND a.attname = 'id' AND NOT a.attisdropped;

  EXECUTE format($t$
    CREATE TABLE IF NOT EXISTS public.erklaerungen (
      id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      lehrling_id   %s NOT NULL REFERENCES public.lehrlinge(id) ON DELETE CASCADE,
      thema         text NOT NULL CHECK (char_length(thema) BETWEEN 1 AND 80),
      aufgabe       text NOT NULL CHECK (char_length(aufgabe) BETWEEN 1 AND 300),
      text          text NOT NULL CHECK (char_length(text) BETWEEN 1 AND 3000),
      bewertung     smallint CHECK (bewertung IS NULL OR bewertung IN (0, 1, 2)),
      rueckmeldung  text CHECK (rueckmeldung IS NULL OR char_length(rueckmeldung) <= 500),
      bewertet_am   timestamptz,
      erstellt_am   timestamptz NOT NULL DEFAULT now()
    )$t$, typ);
END $anlegen$;

CREATE INDEX IF NOT EXISTS erklaerungen_lehrling_idx
  ON public.erklaerungen (lehrling_id, erstellt_am DESC);

-- RLS im selben Schritt wie die Tabelle
ALTER TABLE public.erklaerungen ENABLE ROW LEVEL SECURITY;

-- Grants: nur was die App braucht. Kein Recht für anon.
-- (id ist uuid mit gen_random_uuid() – kein Sequence-Grant nötig)
REVOKE ALL ON public.erklaerungen FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erklaerungen TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erklaerungen TO service_role;

DROP POLICY IF EXISTS erklaerungen_eigene_lesen    ON public.erklaerungen;
DROP POLICY IF EXISTS erklaerungen_eigene_anlegen  ON public.erklaerungen;
DROP POLICY IF EXISTS erklaerungen_eigene_loeschen ON public.erklaerungen;
DROP POLICY IF EXISTS erklaerungen_meisterin       ON public.erklaerungen;

CREATE POLICY erklaerungen_eigene_lesen ON public.erklaerungen FOR SELECT TO authenticated
  USING (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid()));
CREATE POLICY erklaerungen_eigene_anlegen ON public.erklaerungen FOR INSERT TO authenticated
  WITH CHECK (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid())
              AND bewertung IS NULL AND rueckmeldung IS NULL AND bewertet_am IS NULL);
CREATE POLICY erklaerungen_eigene_loeschen ON public.erklaerungen FOR DELETE TO authenticated
  USING (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid())
         AND bewertung IS NULL);
CREATE POLICY erklaerungen_meisterin ON public.erklaerungen FOR ALL TO authenticated
  USING (public.ist_meisterin()) WITH CHECK (public.ist_meisterin());

-- Ausscheiden: Erklärungen (Freitexte) des Lehrlings löschen
CREATE OR REPLACE FUNCTION public.erklaerungen_ausscheiden()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.ausgeschieden_am IS NOT NULL AND OLD.ausgeschieden_am IS NULL THEN
    DELETE FROM public.erklaerungen WHERE lehrling_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.erklaerungen_ausscheiden() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS erklaerungen_ausscheiden ON public.lehrlinge;
CREATE TRIGGER erklaerungen_ausscheiden
  AFTER UPDATE OF ausgeschieden_am ON public.lehrlinge
  FOR EACH ROW EXECUTE FUNCTION public.erklaerungen_ausscheiden();

COMMIT;

-- ── Kontrolle (im SQL-Editor wird nur das letzte Ergebnis angezeigt) ─────
-- Erwartet: eine Zeile mit rls_an = true, policies = 4, anon_rechte = 0, trigger = 1
SELECT c.relrowsecurity AS rls_an,
       (SELECT count(*) FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = 'erklaerungen') AS policies,
       (SELECT count(*) FROM information_schema.role_table_grants g
         WHERE g.table_schema = 'public' AND g.table_name = 'erklaerungen' AND g.grantee = 'anon') AS anon_rechte,
       (SELECT count(*) FROM pg_trigger t WHERE t.tgname = 'erklaerungen_ausscheiden') AS trigger
FROM pg_class c WHERE c.oid = 'public.erklaerungen'::regclass;
