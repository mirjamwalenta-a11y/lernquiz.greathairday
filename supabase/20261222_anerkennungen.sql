-- ════════════════════════════════════════════════════════════════════════
-- Anerkennungen: einmal im Monat ein persönlicher Satz der Meisterin
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- Inhalt: Monat, ausgewählte Punkte („Wochenziel in 3 von 4 Wochen erreicht“)
-- und der Satz der Meisterin. Keine Rangliste, kein Vergleich.
--
-- Rechte (CLAUDE.md, Regeln 1 und 3 – Rolle serverseitig über ist_meisterin()):
--   Lehrling  → nur die eigenen lesen
--   Meisterin → lesen, schicken, zurücknehmen (ändern = zurücknehmen und neu)
--   anon      → nichts (kein Grant, keine Policy)
--
-- Ausscheiden: Der Satz ist persönlich und wird sofort gelöscht (Trigger),
-- wie die übrigen Notizen in lehrling_ausscheiden().
--
-- Voraussetzung: 20260927_meisterin_rolle.sql (ist_meisterin()) ist gelaufen.
-- Die App funktioniert auch ohne diese Tabelle (dann ohne Anerkennungen).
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
    CREATE TABLE IF NOT EXISTS public.anerkennungen (
      id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      lehrling_id  %s NOT NULL REFERENCES public.lehrlinge(id) ON DELETE CASCADE,
      monat        date NOT NULL,
      punkte       text[] NOT NULL DEFAULT '{}',
      nachricht    text NOT NULL,
      erstellt_am  timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT anerkennungen_monat CHECK (extract(day FROM monat) = 1),
      CONSTRAINT anerkennungen_nachricht CHECK (char_length(btrim(nachricht)) BETWEEN 1 AND 500),
      CONSTRAINT anerkennungen_punkte CHECK (cardinality(punkte) <= 20),
      CONSTRAINT anerkennungen_einmal UNIQUE (lehrling_id, monat)
    )$t$, typ);
END $anlegen$;

-- RLS im selben Schritt wie die Tabelle
ALTER TABLE public.anerkennungen ENABLE ROW LEVEL SECURITY;

-- Grants: nur was die App braucht. Kein Recht für anon.
REVOKE ALL ON public.anerkennungen FROM anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.anerkennungen TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.anerkennungen TO service_role;

DROP POLICY IF EXISTS anerkennungen_eigene_lesen ON public.anerkennungen;
DROP POLICY IF EXISTS anerkennungen_meisterin    ON public.anerkennungen;

CREATE POLICY anerkennungen_eigene_lesen ON public.anerkennungen FOR SELECT TO authenticated
  USING (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid()));
CREATE POLICY anerkennungen_meisterin ON public.anerkennungen FOR ALL TO authenticated
  USING (public.ist_meisterin()) WITH CHECK (public.ist_meisterin());

-- Beim Ausscheiden sofort löschen. Kein SECURITY DEFINER: Die Funktion läuft mit
-- den Rechten dessen, der den Lehrling ändert (lehrling_ausscheiden() bzw. Meisterin).
CREATE OR REPLACE FUNCTION public.anerkennungen_beim_ausscheiden() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $f$
BEGIN
  IF NEW.ausgeschieden_am IS NOT NULL AND OLD.ausgeschieden_am IS NULL THEN
    DELETE FROM public.anerkennungen WHERE lehrling_id = NEW.id;
  END IF;
  RETURN NULL;
END $f$;
REVOKE ALL ON FUNCTION public.anerkennungen_beim_ausscheiden() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS anerkennungen_beim_ausscheiden ON public.lehrlinge;
CREATE TRIGGER anerkennungen_beim_ausscheiden
  AFTER UPDATE OF ausgeschieden_am ON public.lehrlinge
  FOR EACH ROW EXECUTE FUNCTION public.anerkennungen_beim_ausscheiden();

COMMIT;

-- ── Kontrolle ───────────────────────────────────────────────────────────
SELECT CASE WHEN
      (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.anerkennungen'::regclass)
  AND (SELECT count(*) FROM pg_policies WHERE schemaname = 'public' AND tablename = 'anerkennungen') = 2
  AND NOT has_any_column_privilege('anon', 'public.anerkennungen', 'SELECT')
  AND NOT has_table_privilege('anon', 'public.anerkennungen', 'INSERT')
  AND has_table_privilege('authenticated', 'public.anerkennungen', 'INSERT')
  AND EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'anerkennungen_beim_ausscheiden')
  THEN 'ALLES OK' ELSE 'NICHT OK - bitte Claude Bescheid geben' END AS ergebnis;
