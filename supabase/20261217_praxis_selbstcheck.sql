-- ════════════════════════════════════════════════════════════════════════
-- Praxis-Tagebuch: Foto-Selbstcheck und Bewertung der Meisterin
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- Neue Spalten an public.praxis_eintraege:
--   selbstcheck      jsonb  Selbstbewertung des Lehrlings
--                           {"p": [["Punkt", 0|1|2], …], "a": "nächstes Mal anders"}
--   meisterin_check  jsonb  Bewertung der Meisterin {"p": [["Punkt", 0|1|2], …]}
--
-- Rechte (CLAUDE.md Regel 3: Rolle serverseitig über ist_meisterin()):
--   selbstcheck     → wie die übrigen Spalten: der Lehrling schreibt ihn bei
--                     eigenen, noch unbestätigten Einträgen (bestehende RLS aus
--                     20261107_praxis_eintraege.sql), die Meisterin immer
--   meisterin_check → nur die Meisterin. Weil die RLS dem Lehrling erlaubt,
--                     eigene unbestätigte Einträge zu ändern, schützt ein
--                     Trigger genau diese Spalte (wie bei meisterin_notiz):
--                     Lehrling ändert sie → Fehler; beim Anlegen wird ein
--                     mitgeschickter Wert verworfen.
--   SQL-Editor/service_role → unverändert erlaubt (keine App-Rolle)
--
-- Keine neue Tabelle: RLS und GRANTs aus 20261107_praxis_eintraege.sql gelten
-- auch für die neuen Spalten (Tabellenrechte umfassen neue Spalten), anon
-- bekommt nichts. Die Bewertungspunkte selbst stehen in der bestehenden
-- Tabelle lerntool_daten (typ 'selbstcheck'; schreiben nur ist_meisterin()).
--
-- Größe begrenzt (je höchstens 4000 Byte, muss ein JSON-Objekt sein).
-- Der Code funktioniert auch ohne diese Spalten (dann ohne Selbstcheck).
-- Voraussetzung: 20261107_praxis_eintraege.sql und 20260927_meisterin_rolle.sql.
-- Alles in einer Transaktion. Mehrfach ausführbar.
-- ════════════════════════════════════════════════════════════════════════

BEGIN;

ALTER TABLE public.praxis_eintraege ADD COLUMN IF NOT EXISTS selbstcheck jsonb;
ALTER TABLE public.praxis_eintraege ADD COLUMN IF NOT EXISTS meisterin_check jsonb;

ALTER TABLE public.praxis_eintraege DROP CONSTRAINT IF EXISTS praxis_selbstcheck_form;
ALTER TABLE public.praxis_eintraege ADD CONSTRAINT praxis_selbstcheck_form
  CHECK (selbstcheck IS NULL OR (jsonb_typeof(selbstcheck) = 'object' AND pg_column_size(selbstcheck) <= 4000));
ALTER TABLE public.praxis_eintraege DROP CONSTRAINT IF EXISTS praxis_meisterin_check_form;
ALTER TABLE public.praxis_eintraege ADD CONSTRAINT praxis_meisterin_check_form
  CHECK (meisterin_check IS NULL OR (jsonb_typeof(meisterin_check) = 'object' AND pg_column_size(meisterin_check) <= 4000));

CREATE OR REPLACE FUNCTION public.praxis_meisterin_check_schuetzen()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
BEGIN
  -- Nur die App-Rollen werden geprüft; SQL-Editor/service_role bleiben frei
  IF current_user NOT IN ('anon', 'authenticated') OR public.ist_meisterin() THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.meisterin_check := NULL;
  ELSIF NEW.meisterin_check IS DISTINCT FROM OLD.meisterin_check THEN
    RAISE EXCEPTION 'Nur die Meisterin darf ihre Bewertung ändern' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.praxis_meisterin_check_schuetzen() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS praxis_meisterin_check_schuetzen ON public.praxis_eintraege;
CREATE TRIGGER praxis_meisterin_check_schuetzen
  BEFORE INSERT OR UPDATE ON public.praxis_eintraege
  FOR EACH ROW EXECUTE FUNCTION public.praxis_meisterin_check_schuetzen();

COMMIT;

-- Kontrolle 1: erwartet 2 Zeilen (selbstcheck, meisterin_check – jsonb)
SELECT column_name, data_type FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'praxis_eintraege'
  AND column_name IN ('selbstcheck', 'meisterin_check');

-- Kontrolle 2: erwartet 1 Zeile (Trigger) und RLS weiterhin an (true)
SELECT tgname FROM pg_trigger
WHERE tgrelid = 'public.praxis_eintraege'::regclass AND tgname = 'praxis_meisterin_check_schuetzen';
SELECT relname, relrowsecurity FROM pg_class WHERE oid = 'public.praxis_eintraege'::regclass;
