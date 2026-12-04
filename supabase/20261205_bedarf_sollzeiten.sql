-- ════════════════════════════════════════════════════════════════════════
-- Skill-System, Etappe 2: Bedarfsliste des Salons, Sollzeiten pro Lehrling,
-- Zeitmessung im Praxis-Check
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- Entscheidungen der Inhaberin (2026-12-04):
--  * Die Meisterin legt fest, welche Leistungen der Salon sicher abdecken
--    will (z. B. Haare waschen, Hygiene, Kopfmassage, Haare färben,
--    Strähnentechniken). Ziel ist jeweils: ALLE Lehrlinge.
--  * Eine Leistung ist erreicht, wenn Genauigkeit UND vorgegebene Zeit
--    erreicht sind. Die Sollzeit legt die Meisterin PRO LEHRLING fest.
--  * Ist jemand sehr genau, aber bis zu 5 Minuten langsamer, zählt das mit
--    Einwilligung der Meisterin (Genauigkeit geht vor Tempo).
--  * Namen sieht nur die Meisterin; Lehrlinge sehen nur Zahlen.
--
-- 1) public.salon_bedarf – die Bedarfsliste (keine persönlichen Daten)
--      leistung       Anzeige, z. B. 'Haare waschen'
--      praxis_check   Behandlung des Praxis-Checks (PX_BEHANDLUNGEN in
--                     lernquiz.html, z. B. 'waesche') oder NULL
--      kompetenz_id   Kompetenz aus kompetenzen.js (z. B. 'hygiene'); zählt,
--                     wenn es keinen Praxis-Check gibt (dann Stufe ④)
--      mit_zeit       false = nur Genauigkeit (z. B. Hygiene)
--      prioritaet     'hoch' | 'normal'
--      zieldatum      optional
--      reihenfolge    Sortierung
--      erreicht, lehrlinge, stand_am
--                     Summen für die Lehrlings-Ansicht: wie viele Lehrlinge
--                     die Leistung erreicht haben. Schreibt nur die
--                     Meisterin-App (wie team_kompetenz_stand) – keine Namen.
--    Meisterin: alles. Lehrlinge/Stylistinnen mit aktivem Zugang: lesen.
--
-- 2) public.sollzeiten – Sollzeit in Minuten pro Lehrling und Leistung
--    Meisterin: alles. Lehrling: nur eigene Zeilen lesen.
--
-- 3) public.pruefgespraeche – zwei neue Spalten für den Praxis-Check
--      dauer_minuten  gemessene Dauer (1–480), nur Minuten, keine Uhrzeiten
--      zeit_freigabe  Meisterin gibt bis zu 5 Minuten über der Sollzeit frei
--    Keine neue Regel: Die bestehenden RLS-Regeln von pruefgespraeche
--    (Meisterin alles über ist_meisterin(), Lehrling nur eigene Zeilen
--    lesen) gelten auch für die neuen Spalten. Nur die Meisterin kann also
--    eine Freigabe setzen. Keine zusätzlichen GRANTs nötig.
--
-- Rechte (CLAUDE.md, Regeln 1 und 3; SICHERHEIT-RLS-CHECK.md, Abschnitt 2):
-- RLS im selben Schritt wie die Tabelle, erst alle Standardrechte entziehen,
-- dann nur SELECT/INSERT/UPDATE/DELETE an authenticated (die Policies
-- entscheiden), nichts für anon.
--
-- Voraussetzung: 20260927_meisterin_rolle.sql, 20261031_pruefgespraeche.sql,
-- 20261031_praxis_check.sql, 20261116_lehrling_ausscheiden.sql.
-- Der Code funktioniert auch ohne diese Migration (dann ohne Bedarfsliste
-- und ohne Zeitmessung). Mehrfach ausführbar.
-- ════════════════════════════════════════════════════════════════════════

BEGIN;

-- ── 1) Bedarfsliste ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.salon_bedarf (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  leistung      text NOT NULL CHECK (char_length(btrim(leistung)) BETWEEN 1 AND 60),
  praxis_check  text CHECK (praxis_check IS NULL OR praxis_check ~ '^[a-z0-9_-]{1,40}$'),
  kompetenz_id  text CHECK (kompetenz_id IS NULL OR kompetenz_id ~ '^[a-z0-9_-]{1,40}$'),
  mit_zeit      boolean NOT NULL DEFAULT true,
  prioritaet    text NOT NULL DEFAULT 'normal' CHECK (prioritaet IN ('hoch', 'normal')),
  zieldatum     date,
  reihenfolge   integer NOT NULL DEFAULT 0 CHECK (reihenfolge BETWEEN 0 AND 10000),
  erreicht      integer NOT NULL DEFAULT 0 CHECK (erreicht  BETWEEN 0 AND 500),
  lehrlinge     integer NOT NULL DEFAULT 0 CHECK (lehrlinge BETWEEN 0 AND 500),
  stand_am      timestamptz,
  erstellt_am   timestamptz NOT NULL DEFAULT now(),
  CHECK (erreicht <= lehrlinge),
  -- Ohne Praxis-Check gibt es nichts, womit die Zeit gemessen wird
  CHECK (praxis_check IS NOT NULL OR mit_zeit = false),
  -- Jede Leistung braucht einen Weg, erreicht zu werden
  CHECK (praxis_check IS NOT NULL OR kompetenz_id IS NOT NULL)
);

ALTER TABLE public.salon_bedarf ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS salon_bedarf_meisterin ON public.salon_bedarf;
CREATE POLICY salon_bedarf_meisterin ON public.salon_bedarf
  FOR ALL TO authenticated
  USING (public.ist_meisterin()) WITH CHECK (public.ist_meisterin());

DROP POLICY IF EXISTS salon_bedarf_lehrling_lesen ON public.salon_bedarf;
CREATE POLICY salon_bedarf_lehrling_lesen ON public.salon_bedarf
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.lehrlinge l
    WHERE l.user_id = auth.uid()
      AND l.aktiv IS DISTINCT FROM false
      AND l.ausgeschieden_am IS NULL
  ));

REVOKE ALL ON public.salon_bedarf FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.salon_bedarf TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.salon_bedarf TO service_role;

-- ── 2) Sollzeiten pro Lehrling ──────────────────────────────────────────
-- lehrling_id bekommt denselben Typ wie public.lehrlinge.id
DO $anlegen$
DECLARE typ text;
BEGIN
  SELECT format_type(a.atttypid, a.atttypmod) INTO typ
  FROM pg_attribute a
  WHERE a.attrelid = 'public.lehrlinge'::regclass AND a.attname = 'id' AND NOT a.attisdropped;
  EXECUTE format($t$
    CREATE TABLE IF NOT EXISTS public.sollzeiten (
      lehrling_id     %s NOT NULL REFERENCES public.lehrlinge(id) ON DELETE CASCADE,
      bedarf_id       uuid NOT NULL REFERENCES public.salon_bedarf(id) ON DELETE CASCADE,
      minuten         integer NOT NULL CHECK (minuten BETWEEN 1 AND 480),
      aktualisiert_am timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (lehrling_id, bedarf_id)
    )$t$, typ);
END $anlegen$;

ALTER TABLE public.sollzeiten ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS sollzeiten_meisterin ON public.sollzeiten;
CREATE POLICY sollzeiten_meisterin ON public.sollzeiten
  FOR ALL TO authenticated
  USING (public.ist_meisterin()) WITH CHECK (public.ist_meisterin());

DROP POLICY IF EXISTS sollzeiten_eigene_lesen ON public.sollzeiten;
CREATE POLICY sollzeiten_eigene_lesen ON public.sollzeiten
  FOR SELECT TO authenticated
  USING (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid()));

REVOKE ALL ON public.sollzeiten FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sollzeiten TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sollzeiten TO service_role;

-- ── 3) Zeitmessung im Praxis-Check ──────────────────────────────────────
ALTER TABLE public.pruefgespraeche
  ADD COLUMN IF NOT EXISTS dauer_minuten integer,
  ADD COLUMN IF NOT EXISTS zeit_freigabe boolean NOT NULL DEFAULT false;

DO $chk$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'pruefgespraeche_dauer_check') THEN
    ALTER TABLE public.pruefgespraeche
      ADD CONSTRAINT pruefgespraeche_dauer_check CHECK (dauer_minuten IS NULL OR dauer_minuten BETWEEN 1 AND 480);
  END IF;
END $chk$;

COMMIT;

-- ── Kontrolle (alles auf einmal) ────────────────────────────────────────
-- Erwartet: salon_bedarf und sollzeiten mit „RLS an = true“, je zwei Regeln,
-- authenticated nur DELETE, INSERT, SELECT, UPDATE, kein anon;
-- pruefgespraeche mit den Spalten dauer_minuten und zeit_freigabe.
SELECT 'RLS an: ' || c.relname AS pruefung, c.relrowsecurity::text AS ergebnis
FROM pg_class c WHERE c.oid IN ('public.salon_bedarf'::regclass, 'public.sollzeiten'::regclass)
UNION ALL
SELECT 'Regel: ' || tablename || ' / ' || policyname, cmd
FROM pg_policies WHERE schemaname = 'public' AND tablename IN ('salon_bedarf', 'sollzeiten')
UNION ALL
SELECT 'Rechte: ' || table_name || ' / ' || grantee, string_agg(privilege_type, ', ' ORDER BY privilege_type)
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND table_name IN ('salon_bedarf', 'sollzeiten')
  AND grantee IN ('anon', 'authenticated')
GROUP BY table_name, grantee
UNION ALL
SELECT 'Spalte: pruefgespraeche.' || column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'pruefgespraeche'
  AND column_name IN ('dauer_minuten', 'zeit_freigabe');
