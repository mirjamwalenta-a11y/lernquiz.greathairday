-- ════════════════════════════════════════════════════════════════════════
-- Automatische Löschfristen (Datenschutzerklärung, Punkt 5)
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- Entscheidungen der Inhaberin (2026-12-14):
--   * Ausgeschiedene Lehrlinge: Beim „🎓 Ausgeschieden“ werden Name, Konto,
--     Notizen und Fotos sofort entfernt (20261116_lehrling_ausscheiden.sql).
--     Die Lernzahlen ohne Namen bleiben für den Ausbildungsbericht und
--     werden 1 JAHR nach dem Ausscheiden ganz gelöscht.
--   * Schnuppertage ohne Lehrverhältnis: 6 Monate nach dem Schnuppertag
--     gelöscht. „Ohne Lehrverhältnis“ = Entscheidung ist nicht „ja“
--     (✓ Probezeit). Probezeiten bleiben unberührt.
--   * Abo-Kündigung (30 Tage): gibt es noch nicht, kein Abo-System.
--
-- Bestandteile:
--   1. public.loeschfristen_anwenden() – löscht, was fällig ist, und gibt
--      zurück, wie viel. SECURITY DEFINER, fester search_path. NIEMAND aus
--      der App darf sie aufrufen (kein EXECUTE für PUBLIC, anon,
--      authenticated): Sie läuft nur über den Zeitplan (Rolle postgres).
--   2. public.loeschfristen_vorschau() – zeigt nur, was fällig WÄRE,
--      löscht nichts. Ebenfalls nur im SQL Editor aufrufbar.
--   3. Zeitplan mit pg_cron: täglich um 03:17 UTC.
--
-- Was beim Lehrling gelöscht wird: die Zeile in public.lehrlinge und die
-- Zeilen aller Tabellen mit einer Spalte lehrling_id (Quiz-Verlauf,
-- Kompetenz, Praxis-Tagebuch, Prüfgespräche, Lernzeit, …). Ausnahmen:
--   * probezeiten: Verknüpfung wird wie bisher per Fremdschlüssel geleert
--   * praxis_fotos / farbkartei_fotos: Fotos lassen sich nur über die
--     Storage-API löschen. Sind (unerwartet) noch Fotos da, wird dieser
--     Lehrling übersprungen und in der Vorschau angezeigt.
-- Jeder Lehrling und jeder Schnuppertag wird einzeln gelöscht: Scheitert
-- einer, bleiben die anderen nicht hängen.
--
-- Keine neue Tabelle, daher keine neuen RLS-Regeln oder Tabellen-Grants.
-- Mehrfach ausführbar. Lässt sich nicht rückgängig machen – deshalb
-- vorher die Vorschau (unten, Kontrolle 2) ansehen.
-- ════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.loeschfristen_vorschau()
RETURNS TABLE (art text, eintrag text, datum date, faellig_seit date, hinweis text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT 'Lehrling (ausgeschieden)'::text,
         l.name::text,
         l.ausgeschieden_am,
         (l.ausgeschieden_am + interval '1 year')::date,
         CASE WHEN EXISTS (SELECT 1 FROM public.praxis_fotos f WHERE f.lehrling_id::text = l.id::text)
                OR EXISTS (SELECT 1 FROM public.farbkartei_fotos f WHERE f.lehrling_id::text = l.id::text)
              THEN 'übersprungen: noch Fotos vorhanden' ELSE '' END
    FROM public.lehrlinge l
   WHERE l.ausgeschieden_am IS NOT NULL
     AND l.ausgeschieden_am <= (current_date - interval '1 year')::date
  UNION ALL
  SELECT 'Schnuppertag'::text,
         s.name::text,
         s.datum::date,
         (s.datum::date + interval '6 months')::date,
         'Entscheidung: ' || coalesce(s.entscheidung::text, 'offen')
    FROM public.schnuppertage s
   WHERE s.datum IS NOT NULL
     AND s.datum::date <= (current_date - interval '6 months')::date
     AND coalesce(s.entscheidung::text, 'offen') <> 'ja'
  ORDER BY 1, 3;
$$;

CREATE OR REPLACE FUNCTION public.loeschfristen_anwenden()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  l          record;
  s          record;
  t          text;
  n_lehrl    integer := 0;
  n_schnupp  integer := 0;
  n_ueberspr integer := 0;
  n_fehler   integer := 0;
BEGIN
  -- 1. Ausgeschiedene Lehrlinge: 1 Jahr nach dem Ausscheiden
  FOR l IN
    SELECT id FROM public.lehrlinge
     WHERE ausgeschieden_am IS NOT NULL
       AND ausgeschieden_am <= (current_date - interval '1 year')::date
  LOOP
    IF EXISTS (SELECT 1 FROM public.praxis_fotos f WHERE f.lehrling_id::text = l.id::text)
       OR EXISTS (SELECT 1 FROM public.farbkartei_fotos f WHERE f.lehrling_id::text = l.id::text) THEN
      n_ueberspr := n_ueberspr + 1;
      CONTINUE;
    END IF;
    BEGIN
      FOR t IN
        SELECT c.table_name
          FROM information_schema.columns c
          JOIN information_schema.tables tb
            ON tb.table_schema = c.table_schema AND tb.table_name = c.table_name
         WHERE c.table_schema = 'public'
           AND c.column_name = 'lehrling_id'
           AND tb.table_type = 'BASE TABLE'
           AND c.table_name NOT IN ('lehrlinge', 'probezeiten', 'praxis_fotos', 'farbkartei_fotos')
      LOOP
        EXECUTE format('DELETE FROM public.%I WHERE lehrling_id::text = $1', t) USING l.id::text;
      END LOOP;
      DELETE FROM public.lehrlinge WHERE id = l.id;
      n_lehrl := n_lehrl + 1;
    EXCEPTION WHEN OTHERS THEN
      n_fehler := n_fehler + 1;
      RAISE WARNING 'Löschfrist: Lehrling % nicht gelöscht: %', l.id, SQLERRM;
    END;
  END LOOP;

  -- 2. Schnuppertage ohne Lehrverhältnis: 6 Monate nach dem Schnuppertag
  FOR s IN
    SELECT id FROM public.schnuppertage
     WHERE datum IS NOT NULL
       AND datum::date <= (current_date - interval '6 months')::date
       AND coalesce(entscheidung::text, 'offen') <> 'ja'
  LOOP
    BEGIN
      DELETE FROM public.schnuppertage WHERE id = s.id;
      n_schnupp := n_schnupp + 1;
    EXCEPTION WHEN OTHERS THEN
      n_fehler := n_fehler + 1;
      RAISE WARNING 'Löschfrist: Schnuppertag % nicht gelöscht: %', s.id, SQLERRM;
    END;
  END LOOP;

  RETURN jsonb_build_object(
    'lehrlinge_geloescht', n_lehrl,
    'lehrlinge_uebersprungen', n_ueberspr,
    'schnuppertage_geloescht', n_schnupp,
    'fehler', n_fehler);
END;
$$;

-- Nur im SQL Editor bzw. über den Zeitplan, nie aus der App
-- (Supabase gibt neuen Funktionen sonst automatisch anon/authenticated)
REVOKE ALL ON FUNCTION public.loeschfristen_anwenden() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.loeschfristen_vorschau() FROM PUBLIC, anon, authenticated;

-- Zeitplan: täglich 03:17 UTC. Gleicher Name = vorhandener Eintrag wird
-- ersetzt, daher mehrfach ausführbar.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'pg_cron') THEN
    RAISE WARNING 'pg_cron ist nicht verfügbar: Zeitplan NICHT angelegt.';
    RETURN;
  END IF;
  EXECUTE 'CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog';
  PERFORM cron.schedule('ghd-loeschfristen', '17 3 * * *', 'SELECT public.loeschfristen_anwenden()');
END $$;

-- Kontrolle 1: niemand aus der App darf die Funktionen aufrufen
-- (erwartet: alle vier false)
SELECT has_function_privilege('anon',          'public.loeschfristen_anwenden()', 'EXECUTE') AS anon_anwenden,
       has_function_privilege('authenticated', 'public.loeschfristen_anwenden()', 'EXECUTE') AS angemeldet_anwenden,
       has_function_privilege('anon',          'public.loeschfristen_vorschau()', 'EXECUTE') AS anon_vorschau,
       has_function_privilege('authenticated', 'public.loeschfristen_vorschau()', 'EXECUTE') AS angemeldet_vorschau;

-- Kontrolle 2: Was würde beim nächsten Lauf gelöscht? (löscht nichts)
-- SELECT * FROM public.loeschfristen_vorschau();

-- Kontrolle 3: Zeitplan angelegt? (erwartet: eine Zeile, 17 3 * * *)
-- SELECT jobname, schedule, active FROM cron.job WHERE jobname = 'ghd-loeschfristen';

-- Kontrolle 4 (ab dem nächsten Tag): letzte Läufe
-- SELECT status, return_message, start_time FROM cron.job_run_details
--  WHERE jobid = (SELECT jobid FROM cron.job WHERE jobname = 'ghd-loeschfristen')
--  ORDER BY start_time DESC LIMIT 5;
