-- ════════════════════════════════════════════════════════════════════════
-- Lernzeit: wie lange ein Lehrling in welchem Lernbereich aktiv gelernt hat
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- Wofür: Förderstellen und Zertifizierungen (z. B. wien-cert: nachweisbare
-- Anwesenheit) rechnen mit Lernstunden. Die Meisterin druckt daraus im
-- Praxis-Auszug eine Teilnahmebestätigung (App-Lernzeit + bestätigte Praxis).
--
-- Eine Zeile pro Lehrling, Tag und Bereich:
--   lehrling_id     wer
--   datum           Tag (Wiener Zeit)
--   bereich         Lernseite, z. B. 'lernquiz', 'farblabor' (nur a–z, 0–9, -)
--   sekunden        aktive Zeit an diesem Tag in diesem Bereich (höchstens 12 h)
--   aktualisiert_am letzte Meldung
-- Gemessen wird im Browser (lernzeit.js) nur, solange die Seite sichtbar ist
-- und bedient wird. Keine Inhalte, keine Klicks, keine Uhrzeiten einzelner
-- Aktionen – nur Summen.
--
-- Rechte (CLAUDE.md, Regeln 1 und 3):
--   Schreiben  → NUR über die Funktion lernzeit_melden() (SECURITY DEFINER).
--                Sie nimmt den Lehrling aus auth.uid(), nie vom Browser, und
--                rechnet höchstens so viel dazu, wie seit der letzten Meldung
--                wirklich vergangen ist (+1 Minute Spielraum). So kann niemand
--                Stunden „dazuschreiben“. Kein INSERT/UPDATE-Grant.
--   Lehrling   → eigene Zeilen lesen
--   Meisterin  → alle Zeilen lesen (ist_meisterin())
--   anon       → nichts (kein Grant, keine Policy, kein EXECUTE)
--
-- Voraussetzung: 20260927_meisterin_rolle.sql (ist_meisterin()) ist gelaufen.
-- Ohne diese Migration misst die App nichts und der Praxis-Auszug zeigt
-- einen Hinweis. Alles in einer Transaktion. Mehrfach ausführbar.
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
    CREATE TABLE IF NOT EXISTS public.lernzeit (
      lehrling_id     %s NOT NULL REFERENCES public.lehrlinge(id) ON DELETE CASCADE,
      datum           date NOT NULL,
      bereich         text NOT NULL CHECK (bereich ~ '^[a-z0-9-]{1,40}$'),
      sekunden        integer NOT NULL DEFAULT 0 CHECK (sekunden BETWEEN 0 AND 43200),
      aktualisiert_am timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (lehrling_id, datum, bereich)
    )$t$, typ);
END $anlegen$;

-- RLS im selben Schritt wie die Tabelle
ALTER TABLE public.lernzeit ENABLE ROW LEVEL SECURITY;

-- Grants: nur Lesen. Geschrieben wird ausschließlich über lernzeit_melden().
REVOKE ALL ON public.lernzeit FROM anon, authenticated;
GRANT SELECT ON public.lernzeit TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lernzeit TO service_role;

DROP POLICY IF EXISTS lernzeit_eigene_lesen ON public.lernzeit;
DROP POLICY IF EXISTS lernzeit_meisterin    ON public.lernzeit;

CREATE POLICY lernzeit_eigene_lesen ON public.lernzeit FOR SELECT TO authenticated
  USING (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid()));
CREATE POLICY lernzeit_meisterin ON public.lernzeit FOR SELECT TO authenticated
  USING (public.ist_meisterin());

-- Meldung aus dem Browser: höchstens 10 Minuten pro Aufruf, und nie mehr,
-- als seit der letzten Meldung desselben Bereichs am selben Tag vergangen ist.
-- Ohne Lehrlings-Login (Meisterin, Gast) passiert nichts.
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
                   'makeup', 'farbtyp', 'spickzettel') THEN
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

-- ── Kontrolle ───────────────────────────────────────────────────────────
-- Erwartet: rls_an = true
SELECT c.relrowsecurity AS rls_an FROM pg_class c WHERE c.oid = 'public.lernzeit'::regclass;

-- Erwartet: 2 Policies (lernzeit_eigene_lesen, lernzeit_meisterin), beide SELECT, nur authenticated
SELECT policyname, cmd, roles FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'lernzeit' ORDER BY policyname;

-- Erwartet: authenticated nur SELECT, service_role alles, keine Zeile für anon
SELECT grantee, string_agg(privilege_type, ', ' ORDER BY privilege_type) AS rechte
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND table_name = 'lernzeit'
  AND grantee IN ('anon', 'authenticated', 'service_role')
GROUP BY grantee ORDER BY grantee;

-- Erwartet: authenticated darf die Funktion ausführen, anon nicht
SELECT has_function_privilege('anon', 'public.lernzeit_melden(text, integer)', 'EXECUTE') AS anon_darf,
       has_function_privilege('authenticated', 'public.lernzeit_melden(text, integer)', 'EXECUTE') AS angemeldet_darf;
