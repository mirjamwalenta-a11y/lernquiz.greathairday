-- ════════════════════════════════════════════════════════════════════════
-- Lernzeit: neuer Bereich 'lap-praxis' (lap-praxis.html, praktische LAP)
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- Ersetzt nur die Funktion lernzeit_melden() aus 20261130_lernzeit_social_media.sql:
-- die Liste der bekannten Lernseiten bekommt 'lap-praxis'. Sonst unverändert
-- (SECURITY DEFINER, Lehrling aus auth.uid(), Obergrenzen). Keine neue
-- Tabelle, keine neuen Rechte; die Grants werden zur Sicherheit neu gesetzt.
-- Voraussetzung: 20261130_lernzeit.sql (und _social_media). Mehrfach ausführbar.
-- ════════════════════════════════════════════════════════════════════════

BEGIN;

DO $pruef$ BEGIN
  IF to_regclass('public.lernzeit') IS NULL THEN
    RAISE EXCEPTION 'Abbruch: public.lernzeit fehlt – zuerst 20261130_lernzeit.sql ausführen.';
  END IF;
END $pruef$;

CREATE OR REPLACE FUNCTION public.lernzeit_melden(p_bereich text, p_sekunden integer)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_lid   public.lehrlinge.id%TYPE;
  v_tag   date := (now() AT TIME ZONE 'Europe/Vienna')::date;
  v_ber   text := lower(coalesce(p_bereich, ''));
  v_sek   integer := least(greatest(coalesce(p_sekunden, 0), 0), 600);
BEGIN
  IF auth.uid() IS NULL OR v_sek = 0 THEN RETURN; END IF;
  SELECT l.id INTO v_lid FROM public.lehrlinge l WHERE l.user_id = auth.uid() LIMIT 1;
  IF v_lid IS NULL THEN RETURN; END IF;
  -- nur bekannte Lernseiten; alles andere zählt als 'sonstiges'
  IF v_ber NOT IN ('lernquiz', 'lerntool', 'zwischenpruefung', 'farblabor', 'schnittwerkstatt', 'werkzeugkunde',
                   'umformung', 'englisch-salon', 'beratung-formwirkung', 'fachwissen-farbe', 'wissensbank',
                   'makeup', 'farbtyp', 'spickzettel', 'social-media', 'lap-praxis') THEN
    v_ber := 'sonstiges';
  END IF;

  INSERT INTO public.lernzeit AS z (lehrling_id, datum, bereich, sekunden, aktualisiert_am)
  VALUES (v_lid, v_tag, v_ber, v_sek, now())
  ON CONFLICT (lehrling_id, datum, bereich) DO UPDATE
    SET sekunden = least(
          z.sekunden + least(EXCLUDED.sekunden,
                             greatest(0, ceil(extract(epoch FROM now() - z.aktualisiert_am))::integer + 60)),
          43200),
        aktualisiert_am = now();
END
$fn$;

REVOKE ALL ON FUNCTION public.lernzeit_melden(text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lernzeit_melden(text, integer) TO authenticated;

COMMIT;

-- Erwartet: authenticated darf die Funktion ausführen, anon nicht
SELECT has_function_privilege('anon', 'public.lernzeit_melden(text, integer)', 'EXECUTE') AS anon_darf,
       has_function_privilege('authenticated', 'public.lernzeit_melden(text, integer)', 'EXECUTE') AS angemeldet_darf;
