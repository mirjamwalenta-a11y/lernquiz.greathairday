-- ════════════════════════════════════════════════════════════════════════
-- Skill-System, Etappe 3: Lernziele und Nominierung durch Stylistinnen
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- Entscheidungen der Inhaberin (2026-12-04):
--  * Lernziele legt die Meisterin an.
--  * Stylistinnen können einen Lehrling für eine Leistung vorschlagen bzw.
--    nominieren („ist bei Strähnen so weit, bitte Praxis-Check“). Erst die
--    Bestätigung der Meisterin macht daraus ein Lernziel.
--  * Der Lehrling sieht seine Lernziele unter „Mein Weg“ – Vorschläge erst
--    nach Bestätigung durch die Meisterin.
--
-- public.lernziele
--   lehrling_id    für wen (Lehrling, keine Stylistin)
--   bedarf_id      welche Leistung der Bedarfsliste (salon_bedarf)
--   zieldatum      optional
--   status         'nominiert' (Vorschlag einer Stylistin, wartet)
--                  'aktiv'     (Lernziel, von der Meisterin bestätigt/angelegt)
--                  'erreicht'  (von der Meisterin abgeschlossen)
--                  'verworfen' (Vorschlag nicht übernommen / Ziel aufgegeben)
--   nominiert_von  Stylistin (lehrlinge.id), sonst NULL (Meisterin)
--   begruendung    kurzer Satz der Stylistin (höchstens 300 Zeichen)
--   erstellt_am, entschieden_am
--
-- Rechte (CLAUDE.md, Regeln 1 und 3; SICHERHEIT-RLS-CHECK.md):
--   Meisterin   → alles (ist_meisterin()).
--   Lehrling    → eigene Lernziele lesen, nur 'aktiv' und 'erreicht'.
--   Stylistin   → eigene Vorschläge lesen (nominiert_von = eigene Zeile);
--                 anlegen NUR über lernziel_nominieren(). Bisher gab
--                 lehrlinge.art = 'stylistin' ausdrücklich KEINE zusätzlichen
--                 Rechte (20261114_lehrlinge_art_stylistin.sql). Das ist das
--                 eine neue Recht, bewusst so entschieden: Es ist eng – nur
--                 ein Vorschlag mit Status 'nominiert', den die Meisterin
--                 bestätigen muss – und wird am Server geprüft, nie im Browser.
--   anon        → nichts.
--   Tabelle: erst REVOKE ALL, dann nur SELECT/INSERT/UPDATE/DELETE an
--   authenticated; schreiben lassen die Policies nur die Meisterin.
--
-- Funktionen (SECURITY DEFINER, fester search_path, kein Recht für anon):
--   lernziel_lehrlinge()  – Namen der aktiven Lehrlinge zum Auswählen, NUR
--                           für aktive Stylistinnen und die Meisterin. Nur
--                           id, Name, Lehrjahr – keine Ergebnisse.
--   lernziel_nominieren(lehrling, bedarf, begruendung)
--                         – prüft: Aufruferin ist aktive Stylistin (aus
--                           auth.uid(), nie vom Browser), Ziel ist ein
--                           aktiver echter Lehrling, Leistung existiert, kein
--                           offener Vorschlag/kein aktives Ziel dafür,
--                           höchstens 30 offene Vorschläge pro Stylistin.
--
-- Voraussetzung: 20261205_bedarf_sollzeiten.sql, 20261114_lehrlinge_art_stylistin.sql,
-- 20261107_lehrlinge_nur_test.sql, 20261116_lehrling_ausscheiden.sql.
-- Der Code funktioniert auch ohne diese Migration (dann ohne Lernziele).
-- Mehrfach ausführbar.
-- ════════════════════════════════════════════════════════════════════════

BEGIN;

-- lehrling_id / nominiert_von bekommen denselben Typ wie public.lehrlinge.id
DO $anlegen$
DECLARE typ text;
BEGIN
  SELECT format_type(a.atttypid, a.atttypmod) INTO typ
  FROM pg_attribute a
  WHERE a.attrelid = 'public.lehrlinge'::regclass AND a.attname = 'id' AND NOT a.attisdropped;
  EXECUTE format($t$
    CREATE TABLE IF NOT EXISTS public.lernziele (
      id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      lehrling_id    %1$s NOT NULL REFERENCES public.lehrlinge(id) ON DELETE CASCADE,
      bedarf_id      uuid NOT NULL REFERENCES public.salon_bedarf(id) ON DELETE CASCADE,
      zieldatum      date,
      status         text NOT NULL DEFAULT 'aktiv' CHECK (status IN ('nominiert', 'aktiv', 'erreicht', 'verworfen')),
      nominiert_von  %1$s REFERENCES public.lehrlinge(id) ON DELETE SET NULL,
      begruendung    text CHECK (begruendung IS NULL OR char_length(begruendung) <= 300),
      erstellt_am    timestamptz NOT NULL DEFAULT now(),
      entschieden_am timestamptz
    )$t$, typ);
END $anlegen$;

CREATE INDEX IF NOT EXISTS lernziele_lehrling_idx ON public.lernziele (lehrling_id, status);

ALTER TABLE public.lernziele ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS lernziele_meisterin ON public.lernziele;
CREATE POLICY lernziele_meisterin ON public.lernziele
  FOR ALL TO authenticated
  USING (public.ist_meisterin()) WITH CHECK (public.ist_meisterin());

DROP POLICY IF EXISTS lernziele_eigene_lesen ON public.lernziele;
CREATE POLICY lernziele_eigene_lesen ON public.lernziele
  FOR SELECT TO authenticated
  USING (status IN ('aktiv', 'erreicht')
         AND lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid()));

DROP POLICY IF EXISTS lernziele_eigene_vorschlaege_lesen ON public.lernziele;
CREATE POLICY lernziele_eigene_vorschlaege_lesen ON public.lernziele
  FOR SELECT TO authenticated
  USING (nominiert_von IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid()));

REVOKE ALL ON public.lernziele FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lernziele TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lernziele TO service_role;

-- ── Lehrlinge zum Auswählen (nur Stylistin / Meisterin) ─────────────────
CREATE OR REPLACE FUNCTION public.lernziel_lehrlinge()
RETURNS TABLE (id text, name text, lehrjahr text)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NOT (public.ist_meisterin() OR EXISTS (
    SELECT 1 FROM public.lehrlinge s
    WHERE s.user_id = auth.uid() AND s.art = 'stylistin'
      AND s.aktiv IS DISTINCT FROM false AND s.ausgeschieden_am IS NULL)) THEN
    RAISE EXCEPTION 'Keine Berechtigung' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
    SELECT l.id::text, l.name::text, l.lehrjahr::text
    FROM public.lehrlinge l
    WHERE COALESCE(l.art, 'lehrling') <> 'stylistin'
      AND l.aktiv IS DISTINCT FROM false
      AND l.ausgeschieden_am IS NULL
      AND l.nur_test IS DISTINCT FROM true
    ORDER BY l.name;
END;
$$;
REVOKE ALL ON FUNCTION public.lernziel_lehrlinge() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lernziel_lehrlinge() TO authenticated;

-- ── Nominieren (nur Stylistin) ──────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.lernziel_nominieren(p_lehrling text, p_bedarf uuid, p_begruendung text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  sty   public.lehrlinge%ROWTYPE;
  ziel  public.lehrlinge%ROWTYPE;
  grund text := NULLIF(btrim(COALESCE(p_begruendung, '')), '');
BEGIN
  SELECT * INTO sty FROM public.lehrlinge s
  WHERE s.user_id = auth.uid() AND s.art = 'stylistin'
    AND s.aktiv IS DISTINCT FROM false AND s.ausgeschieden_am IS NULL
  LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Nur Stylistinnen können vorschlagen' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO ziel FROM public.lehrlinge l
  WHERE l.id::text = p_lehrling
    AND COALESCE(l.art, 'lehrling') <> 'stylistin'
    AND l.aktiv IS DISTINCT FROM false AND l.ausgeschieden_am IS NULL
    AND l.nur_test IS DISTINCT FROM true;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Lehrling nicht gefunden' USING ERRCODE = '22023';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.salon_bedarf b WHERE b.id = p_bedarf) THEN
    RAISE EXCEPTION 'Leistung nicht gefunden' USING ERRCODE = '22023';
  END IF;

  IF grund IS NOT NULL AND char_length(grund) > 300 THEN
    RAISE EXCEPTION 'Begründung zu lang (höchstens 300 Zeichen)' USING ERRCODE = '22023';
  END IF;

  IF EXISTS (SELECT 1 FROM public.lernziele z
             WHERE z.lehrling_id = ziel.id AND z.bedarf_id = p_bedarf
               AND z.status IN ('nominiert', 'aktiv')) THEN
    RETURN 'schon_offen';
  END IF;

  IF (SELECT count(*) FROM public.lernziele z
      WHERE z.nominiert_von = sty.id AND z.status = 'nominiert') >= 30 THEN
    RAISE EXCEPTION 'Zu viele offene Vorschläge' USING ERRCODE = '54000';
  END IF;

  INSERT INTO public.lernziele (lehrling_id, bedarf_id, status, nominiert_von, begruendung)
  VALUES (ziel.id, p_bedarf, 'nominiert', sty.id, grund);
  RETURN 'ok';
END;
$$;
REVOKE ALL ON FUNCTION public.lernziel_nominieren(text, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lernziel_nominieren(text, uuid, text) TO authenticated;

COMMIT;

-- ── Kontrolle (alles auf einmal) ────────────────────────────────────────
-- Erwartet: RLS an = true; drei Regeln; authenticated nur DELETE, INSERT,
-- SELECT, UPDATE, kein anon; beide Funktionen SECURITY DEFINER = true,
-- ausführbar für authenticated, NICHT für anon.
SELECT 'RLS an: lernziele' AS pruefung, relrowsecurity::text AS ergebnis
FROM pg_class WHERE oid = 'public.lernziele'::regclass
UNION ALL
SELECT 'Regel: ' || policyname, cmd
FROM pg_policies WHERE schemaname = 'public' AND tablename = 'lernziele'
UNION ALL
SELECT 'Rechte: lernziele / ' || grantee, string_agg(privilege_type, ', ' ORDER BY privilege_type)
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND table_name = 'lernziele' AND grantee IN ('anon', 'authenticated')
GROUP BY grantee
UNION ALL
SELECT 'Funktion: ' || p.proname,
       'security definer ' || p.prosecdef::text
       || ' · authenticated ' || has_function_privilege('authenticated', p.oid, 'EXECUTE')::text
       || ' · anon ' || has_function_privilege('anon', p.oid, 'EXECUTE')::text
FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public' AND p.proname IN ('lernziel_lehrlinge', 'lernziel_nominieren');
