-- ════════════════════════════════════════════════════════════════════════
-- Vorlagen für „Aus Fehlern lernen“: häufige Situationen je Kompetenz, aus
-- denen die Meisterin einen neuen Lernfall startet (Felder werden vorausgefüllt,
-- dann anpassen und wie gewohnt speichern und freigeben).
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- public.lernfall_vorlagen – gleiche Inhaltsfelder wie public.lernfaelle, aber
-- ohne Freigabe und ohne Herkunft: Vorlagen enthalten keine Namen und sind nie
-- für Lehrlinge sichtbar.
--
-- Rechte (CLAUDE.md Regeln 1 und 3 – Rolle serverseitig über ist_meisterin()):
--   Meisterin → alles · Lehrlinge und alle anderen Konten → nichts
--   anon      → nichts (kein Grant, keine Policy)
--
-- Voraussetzung: 20260927_meisterin_rolle.sql (ist_meisterin()).
-- Alles in einer Transaktion. Mehrfach ausführbar.
-- ════════════════════════════════════════════════════════════════════════

BEGIN;

DO $pruef$ BEGIN
  IF to_regprocedure('public.ist_meisterin()') IS NULL THEN
    RAISE EXCEPTION 'Abbruch: ist_meisterin() fehlt – zuerst 20260927_meisterin_rolle.sql ausführen.';
  END IF;
END $pruef$;

CREATE TABLE IF NOT EXISTS public.lernfall_vorlagen (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kompetenz     text NOT NULL CHECK (kompetenz ~ '^[a-z]{2,30}$'),          -- id aus kompetenzen.js
  titel         text NOT NULL CHECK (char_length(titel) BETWEEN 1 AND 120),
  situation     text NOT NULL CHECK (char_length(situation) BETWEEN 1 AND 800),
  frage         text CHECK (frage IS NULL OR char_length(frage) <= 300),
  -- [{"t": "Antwort", "richtig": true, "feedback": "…"}], höchstens 4 (eine Vorlage darf unvollständig sein)
  optionen      jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(optionen) = 'array' AND jsonb_array_length(optionen) <= 4),
  erklaerung    text CHECK (erklaerung IS NULL OR char_length(erklaerung) <= 800),
  erstellt_am   timestamptz NOT NULL DEFAULT now(),
  geaendert_am  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS lernfall_vorlagen_kompetenz_idx ON public.lernfall_vorlagen (kompetenz, titel);

-- RLS im selben Schritt wie die Tabelle
ALTER TABLE public.lernfall_vorlagen ENABLE ROW LEVEL SECURITY;

-- Grants: nur was die App braucht, kein Recht für anon
REVOKE ALL ON public.lernfall_vorlagen FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lernfall_vorlagen TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lernfall_vorlagen TO service_role;

DROP POLICY IF EXISTS lernfall_vorlagen_meisterin ON public.lernfall_vorlagen;
CREATE POLICY lernfall_vorlagen_meisterin ON public.lernfall_vorlagen FOR ALL TO authenticated
  USING (public.ist_meisterin()) WITH CHECK (public.ist_meisterin());

-- geaendert_am pflegt der Server
CREATE OR REPLACE FUNCTION public.lernfall_vorlagen_geaendert()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $f$
BEGIN
  IF TG_OP = 'INSERT' THEN NEW.erstellt_am := now(); ELSE NEW.erstellt_am := OLD.erstellt_am; END IF;
  NEW.geaendert_am := now();
  RETURN NEW;
END $f$;
REVOKE ALL ON FUNCTION public.lernfall_vorlagen_geaendert() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS lernfall_vorlagen_geaendert ON public.lernfall_vorlagen;
CREATE TRIGGER lernfall_vorlagen_geaendert BEFORE INSERT OR UPDATE ON public.lernfall_vorlagen
  FOR EACH ROW EXECUTE FUNCTION public.lernfall_vorlagen_geaendert();

COMMIT;

-- ── Kontrolle (ein Ergebnis) ────────────────────────────────────────────
-- Erwartet: RLS an = true · Rechte nur authenticated und service_role · eine Policy
SELECT 'RLS an' AS pruefung, relrowsecurity::text AS ergebnis
FROM pg_class WHERE oid = 'public.lernfall_vorlagen'::regclass
UNION ALL
SELECT 'Rechte ' || grantee, string_agg(privilege_type, ', ' ORDER BY privilege_type)
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND table_name = 'lernfall_vorlagen'
  AND grantee IN ('anon', 'authenticated', 'service_role')
GROUP BY grantee
UNION ALL
SELECT 'Policies', string_agg(policyname, ', ' ORDER BY policyname)
FROM pg_policies WHERE schemaname = 'public' AND tablename = 'lernfall_vorlagen';
