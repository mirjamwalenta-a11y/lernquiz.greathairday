-- ════════════════════════════════════════════════════════════════════════
-- Meisterin-Bereich: „Einreichungen & Projekte“ – Dateien (PDF und Video)
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- public.einreichung_dateien   – eine Zeile pro hochgeladener Datei einer
--                                Einreichung: Zweck (Dokumentation,
--                                Begleitdokument, Hauptvideo, Teaser, Video,
--                                Sonstiges), Titel, Dateiname, Typ, Größe,
--                                Speicherpfad
-- Storage-Bucket einreichung-dateien (privat, nur PDF und Video, max. 500 MB
--                                je Datei). Pfad
--                                <einreichung_id>/<datei_id>[-<zahl>].<endung>,
--                                per CHECK an die Zeile gebunden.
--
-- Rechte (CLAUDE.md Regeln 1 und 3 – Rolle serverseitig über ist_meisterin()):
--   Tabelle   Meisterin → alles · alle anderen Konten → nichts ·
--             anon → nichts (kein Grant, keine Policy)
--   Bucket    Meisterin → alles, und hochladen nur zu einer vorhandenen Zeile ·
--             sonst niemand · nicht öffentlich (Ansehen nur über signierte,
--             nach einer Stunde ablaufende Links)
--
-- Achtung Größe: Supabase hat zusätzlich ein Upload-Limit für das ganze
-- Projekt (Dashboard → Storage → Settings → „Upload file size limit“; im
-- Free-Plan höchstens 50 MB). Es gilt das kleinere der beiden Limits.
--
-- Löschen: Dateien hängen mit ON DELETE RESTRICT an der Einreichung. Die App
-- löscht zuerst die Datei im Speicher, dann die Zeile.
--
-- Voraussetzung: 20260927_meisterin_rolle.sql, 20261122_einreichungen.sql.
-- Ohne diese Migration zeigt die App einen Hinweis, der Rest läuft
-- unverändert. Alles in einer Transaktion. Mehrfach ausführbar.
-- ════════════════════════════════════════════════════════════════════════

BEGIN;

DO $pruef$ BEGIN
  IF to_regprocedure('public.ist_meisterin()') IS NULL THEN
    RAISE EXCEPTION 'Abbruch: ist_meisterin() fehlt – zuerst 20260927_meisterin_rolle.sql ausführen.';
  END IF;
  IF to_regclass('public.einreichungen') IS NULL THEN
    RAISE EXCEPTION 'Abbruch: public.einreichungen fehlt – zuerst 20261122_einreichungen.sql ausführen.';
  END IF;
END $pruef$;

-- ── 1. Tabelle ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.einreichung_dateien (
  id              uuid PRIMARY KEY,   -- kommt aus der App (crypto.randomUUID), wegen des Pfads
  einreichung_id  uuid NOT NULL REFERENCES public.einreichungen(id) ON DELETE RESTRICT,
  zweck           text NOT NULL CHECK (zweck IN ('dokumentation', 'begleitdokument', 'hauptvideo', 'teaser', 'video', 'sonstiges')),
  titel           text NOT NULL CHECK (char_length(titel) BETWEEN 1 AND 160),
  dateiname       text NOT NULL DEFAULT '' CHECK (char_length(dateiname) <= 200),
  mime            text NOT NULL CHECK (mime IN ('application/pdf', 'video/mp4', 'video/quicktime', 'video/webm', 'video/x-m4v')),
  groesse         bigint NOT NULL DEFAULT 0 CHECK (groesse >= 0),
  pfad            text NOT NULL UNIQUE,
  erstellt_am     timestamptz NOT NULL DEFAULT now(),
  geaendert_am    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT einreichung_dateien_pfad_passt
    CHECK (pfad ~ ('^' || einreichung_id::text || '/' || id::text || '(-[0-9]{1,16})?\.(pdf|mp4|mov|webm|m4v)$'))
);
CREATE INDEX IF NOT EXISTS einreichung_dateien_einreichung_idx ON public.einreichung_dateien (einreichung_id);

-- RLS im selben Schritt wie die Tabelle
ALTER TABLE public.einreichung_dateien ENABLE ROW LEVEL SECURITY;

-- ── 2. Grants: nur angemeldete Konten, RLS entscheidet. Kein Recht für anon.
REVOKE ALL ON public.einreichung_dateien FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.einreichung_dateien TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.einreichung_dateien TO service_role;

-- ── 3. Policy: nur die Meisterin ────────────────────────────────────────
DROP POLICY IF EXISTS einreichung_dateien_meisterin ON public.einreichung_dateien;
CREATE POLICY einreichung_dateien_meisterin ON public.einreichung_dateien FOR ALL TO authenticated
  USING (public.ist_meisterin()) WITH CHECK (public.ist_meisterin());

-- geaendert_am pflegt der Server
CREATE OR REPLACE FUNCTION public.einreichung_dateien_geaendert()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $f$
BEGIN
  NEW.geaendert_am := now();
  RETURN NEW;
END $f$;
REVOKE ALL ON FUNCTION public.einreichung_dateien_geaendert() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS einreichung_dateien_geaendert ON public.einreichung_dateien;
CREATE TRIGGER einreichung_dateien_geaendert BEFORE UPDATE ON public.einreichung_dateien
  FOR EACH ROW EXECUTE FUNCTION public.einreichung_dateien_geaendert();

-- ── 4. Bucket ───────────────────────────────────────────────────────────
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('einreichung-dateien', 'einreichung-dateien', false, 524288000,
        ARRAY['application/pdf', 'video/mp4', 'video/quicktime', 'video/webm', 'video/x-m4v'])
ON CONFLICT (id) DO UPDATE
  SET public = false, file_size_limit = 524288000,
      allowed_mime_types = ARRAY['application/pdf', 'video/mp4', 'video/quicktime', 'video/webm', 'video/x-m4v'];

-- Nur die Meisterin, und hochladen nur, wenn es die Zeile zur Datei gibt
DROP POLICY IF EXISTS einreichung_dateien_storage_meisterin ON storage.objects;
CREATE POLICY einreichung_dateien_storage_meisterin ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'einreichung-dateien' AND public.ist_meisterin())
  WITH CHECK (bucket_id = 'einreichung-dateien' AND public.ist_meisterin()
              AND EXISTS (SELECT 1 FROM public.einreichung_dateien d WHERE d.pfad = storage.objects.name));

COMMIT;

-- ── Prüfen (Ergebnis im SQL-Editor ansehen) ─────────────────────────────
-- Erwartet: rowsecurity = true
SELECT relname, relrowsecurity AS rowsecurity FROM pg_class WHERE oid = 'public.einreichung_dateien'::regclass;

-- Erwartet: authenticated und service_role (DELETE, INSERT, SELECT, UPDATE), keine Zeile für anon
SELECT grantee, string_agg(privilege_type, ', ' ORDER BY privilege_type) AS rechte
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND table_name = 'einreichung_dateien' AND grantee IN ('anon', 'authenticated', 'service_role')
GROUP BY grantee ORDER BY grantee;

-- Erwartet: eine Policy, nur authenticated
SELECT tablename, policyname, cmd, roles FROM pg_policies
WHERE (schemaname = 'public' AND tablename = 'einreichung_dateien')
   OR (schemaname = 'storage' AND policyname = 'einreichung_dateien_storage_meisterin');

-- Erwartet: public = false, 524288000, PDF und Video
SELECT id, public, file_size_limit, allowed_mime_types FROM storage.buckets WHERE id = 'einreichung-dateien';
