-- ════════════════════════════════════════════════════════════════════════
-- Farb-Kreationen: Lehrling gestaltet im Farblabor (Teil 14 „Moodboard“)
-- eine eigene Farbe zu einem Inspirations-Board und schickt sie ein,
-- die Meisterin gibt Rückmeldung (im Meisterin-Bereich unter „Farb-Fälle“).
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- public.farb_kreationen – eine Kreation pro Zeile, ohne Namen oder Fotos
--   von Kundinnen:
--   board        welches Inspirations-Board (feste Liste, siehe CHECK)
--   titel        Name der Kreation (vom Lehrling)
--   natur_th     Naturhaar-Tonhöhe, von der aus geplant wurde
--   farbe        Farbnummer, z. B. 7.43
--   farbe_hex    Anzeigefarbe aus der App (nur zur Darstellung)
--   rezeptur     Plan der App (Oxidant, Menge, Einwirkzeit, Hinweise)
--   idee         Begründung des Lehrlings: Warum passt die Farbe zum Board?
--   status       offen (wartet) · passt · fast · nochmal
--   rueckmeldung Rückmeldung der Meisterin
--
-- Rechte (CLAUDE.md Regeln 1 und 3 – Rolle serverseitig über ist_meisterin()),
-- Muster wie farb_plaene (20261108_farb_faelle.sql):
--   Lehrling  → eigene Kreationen lesen und anlegen (nur mit status 'offen',
--               ohne Rückmeldung). Ändern und löschen kann er nicht; Status
--               und Rückmeldung setzt nur die Meisterin.
--   Meisterin → alles (Rückmeldung geben, löschen)
--   anon      → nichts (kein Grant, keine Policy)
--
-- Voraussetzung: 20260927_meisterin_rolle.sql (ist_meisterin()).
-- Ohne diese Migration zeigt das Farblabor beim Einschicken einen Hinweis,
-- der Rest läuft unverändert. Alles in einer Transaktion. Mehrfach ausführbar.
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
    CREATE TABLE IF NOT EXISTS public.farb_kreationen (
      id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      lehrling_id   %s NOT NULL REFERENCES public.lehrlinge(id) ON DELETE CASCADE,
      board         text NOT NULL CHECK (board IN ('herbst','karamell','rose','winter','schoko','beere')),
      titel         text NOT NULL CHECK (char_length(titel) BETWEEN 1 AND 60),
      natur_th      integer NOT NULL CHECK (natur_th BETWEEN 1 AND 10),
      farbe         text NOT NULL CHECK (farbe ~ '^[0-9]{1,2}(\.[0-9]{1,2})?$'),
      farbe_hex     text CHECK (farbe_hex IS NULL OR farbe_hex ~ '^#[0-9A-Fa-f]{6}$'),
      rezeptur      text CHECK (rezeptur IS NULL OR char_length(rezeptur) <= 400),
      idee          text CHECK (idee IS NULL OR char_length(idee) <= 400),
      status        text NOT NULL DEFAULT 'offen' CHECK (status IN ('offen','passt','fast','nochmal')),
      rueckmeldung  text CHECK (rueckmeldung IS NULL OR char_length(rueckmeldung) <= 500),
      bewertet_am   timestamptz,
      erstellt_am   timestamptz NOT NULL DEFAULT now()
    )$t$, typ);
END $anlegen$;

CREATE INDEX IF NOT EXISTS farb_kreationen_lehrling_idx
  ON public.farb_kreationen (lehrling_id, erstellt_am DESC);

-- RLS im selben Schritt wie die Tabelle
ALTER TABLE public.farb_kreationen ENABLE ROW LEVEL SECURITY;

-- Grants: nur angemeldete Konten, RLS entscheidet über die Zeilen. Kein Recht für anon.
-- (id ist uuid mit gen_random_uuid() – kein Sequence-Grant nötig)
REVOKE ALL ON public.farb_kreationen FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.farb_kreationen TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.farb_kreationen TO service_role;

DROP POLICY IF EXISTS farb_kreationen_eigene_lesen   ON public.farb_kreationen;
DROP POLICY IF EXISTS farb_kreationen_eigene_anlegen ON public.farb_kreationen;
DROP POLICY IF EXISTS farb_kreationen_meisterin      ON public.farb_kreationen;
CREATE POLICY farb_kreationen_eigene_lesen ON public.farb_kreationen FOR SELECT TO authenticated
  USING (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid()));
CREATE POLICY farb_kreationen_eigene_anlegen ON public.farb_kreationen FOR INSERT TO authenticated
  WITH CHECK (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid())
              AND status = 'offen' AND rueckmeldung IS NULL AND bewertet_am IS NULL);
CREATE POLICY farb_kreationen_meisterin ON public.farb_kreationen FOR ALL TO authenticated
  USING (public.ist_meisterin()) WITH CHECK (public.ist_meisterin());

COMMIT;

-- ── Kontrolle ───────────────────────────────────────────────────────────
-- Erwartet: rls_an = true
SELECT c.relrowsecurity AS rls_an
FROM pg_class c WHERE c.oid = 'public.farb_kreationen'::regclass;

-- Erwartet: 3 Policies (eigene_lesen, eigene_anlegen, meisterin), alle nur für authenticated
SELECT policyname, cmd, roles FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'farb_kreationen' ORDER BY policyname;

-- Erwartet: authenticated (DELETE, INSERT, SELECT, UPDATE) und service_role, keine Zeile für anon
SELECT grantee, string_agg(privilege_type, ', ' ORDER BY privilege_type) AS rechte
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND table_name = 'farb_kreationen'
  AND grantee IN ('anon', 'authenticated', 'service_role')
GROUP BY grantee ORDER BY grantee;
