-- ════════════════════════════════════════════════════════════════════════
-- Freie Zeiten der Lehrlinge (Urlaub, Krankenstand, Berufsschul-Block, …)
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- Wofür: Freie Tage unterbrechen die Lern-Serie nicht, und eine Woche mit
-- freien Tagen zählt beim Wochenziel neutral statt als „nicht geschafft“.
--
-- Gespeichert wird nur VON und BIS, bewusst KEIN Grund: Krankheit ist ein
-- Gesundheitsdatum und für die Rechnung nicht nötig.
--
-- Rechte (CLAUDE.md, Regeln 1 und 3 – Rolle serverseitig über ist_meisterin()):
--   Lehrling  → eigene freie Zeiten lesen
--   Meisterin → lesen, eintragen, löschen (ändern = löschen und neu)
--   anon      → nichts (kein Grant, keine Policy)
--
-- Ausgeschiedene Lehrlinge: Die Löschfrist (20261214_loeschfristen.sql)
-- erfasst jede Tabelle mit der Spalte lehrling_id, also auch diese.
--
-- Voraussetzung: 20260927_meisterin_rolle.sql (ist_meisterin()) ist gelaufen.
-- Die App funktioniert auch ohne diese Tabelle (dann ohne freie Zeiten).
-- Nichts einzutragen. Eine Transaktion. Mehrfach ausführbar.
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
    CREATE TABLE IF NOT EXISTS public.lern_pausen (
      id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      lehrling_id  %s NOT NULL REFERENCES public.lehrlinge(id) ON DELETE CASCADE,
      von          date NOT NULL,
      bis          date NOT NULL,
      erstellt_am  timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT lern_pausen_zeitraum CHECK (bis >= von AND bis - von <= 366)
    )$t$, typ);
END $anlegen$;

CREATE INDEX IF NOT EXISTS lern_pausen_lehrling_idx
  ON public.lern_pausen (lehrling_id, von DESC);

-- RLS im selben Schritt wie die Tabelle
ALTER TABLE public.lern_pausen ENABLE ROW LEVEL SECURITY;

-- Grants: nur was die App braucht. Kein Recht für anon.
REVOKE ALL ON public.lern_pausen FROM anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.lern_pausen TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lern_pausen TO service_role;

DROP POLICY IF EXISTS lern_pausen_eigene_lesen ON public.lern_pausen;
DROP POLICY IF EXISTS lern_pausen_meisterin    ON public.lern_pausen;

CREATE POLICY lern_pausen_eigene_lesen ON public.lern_pausen FOR SELECT TO authenticated
  USING (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid()));
CREATE POLICY lern_pausen_meisterin ON public.lern_pausen FOR ALL TO authenticated
  USING (public.ist_meisterin()) WITH CHECK (public.ist_meisterin());

COMMIT;

-- ── Kontrolle ───────────────────────────────────────────────────────────
SELECT CASE WHEN
      (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.lern_pausen'::regclass)
  AND (SELECT count(*) FROM pg_policies WHERE schemaname = 'public' AND tablename = 'lern_pausen') = 2
  AND NOT has_any_column_privilege('anon', 'public.lern_pausen', 'SELECT')
  AND NOT has_table_privilege('anon', 'public.lern_pausen', 'INSERT')
  AND has_table_privilege('authenticated', 'public.lern_pausen', 'INSERT')
  THEN 'ALLES OK' ELSE 'NICHT OK - bitte Claude Bescheid geben' END AS ergebnis;
