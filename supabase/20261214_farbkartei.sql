-- ════════════════════════════════════════════════════════════════════════
-- Digitale Farbkartei: Lehrling dokumentiert im Farblabor (Teil 25)
-- Rezepturen von Übungsköpfen (oder Modellen ohne Gesicht) mit Datum,
-- Ergebnis und bis zu 2 Fotos. Die Meisterin gibt Rückmeldung (im
-- Meisterin-Bereich unter „Farb-Fälle“). Bereitet auf die echte
-- Kundenkartei vor.
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- Entscheidungen der Inhaberin (2026-12-14):
--   * sehen dürfen: der Lehrling seine EIGENEN Karten, die Meisterin alle
--   * ändern und löschen darf der Lehrling seine Karte nur, solange die
--     Meisterin noch keine Rückmeldung gegeben hat; danach ist sie fest
--   * bis zu 2 Fotos pro Karte, nur Übungskopf oder Modell OHNE Gesicht;
--     beim Modell ist „Einverständnis liegt vor“ Pflicht (wie bei den
--     Praxis-Fotos, 20261116_praxis_fotos.sql)
--   * Rückmeldung der Meisterin mit Status (passt · fast · nochmal) + Text
--
-- Bestandteile:
--   1. public.farbkartei – eine Karte pro Zeile, ohne Namen von Kundinnen
--      oder Modellen:
--        datum, kopf (uebungskopf | modell), technik, ausgang_th (Naturhaar),
--        weiss (Anteil in %), farbe (Farbnummer, z. B. 7.43), farbe_hex
--        (nur Anzeige), farbe_g, oxidant (Prozent), oxidant_ml, einwirkzeit,
--        ergebnis, notiz (Lehrling), status, rueckmeldung (Meisterin)
--   2. public.farbkartei_fotos – eine Zeile pro Foto (wie praxis_fotos).
--      Pfad = <lehrling_id>/<karte_id>/<foto_id>.jpg, per CHECK fest an die
--      Zeile gebunden. Höchstens 2 pro Karte (Trigger).
--   3. Privater Storage-Bucket `farbkartei-fotos` (nicht öffentlich, nur
--      JPEG, max. 2 MB). Eine Datei darf nur hochgeladen/gelesen/gelöscht
--      werden, wenn es dazu eine passende Zeile gibt, die man sehen darf.
--   4. Ausscheiden/Löschen eines Lehrlings: geht erst, wenn die
--      Farbkartei-Fotos weg sind (die App löscht sie vorher über die
--      Storage-API). Beim Ausscheiden werden Notiz und Rückmeldung geleert
--      (Trigger auf lehrlinge – lehrling_ausscheiden() bleibt unverändert).
--
-- Rechte (CLAUDE.md Regeln 1 und 3 – Rolle serverseitig über ist_meisterin()):
--   Lehrling  → eigene Karten lesen; anlegen nur ohne Rückmeldung; ändern
--               und löschen nur, solange status = 'offen' und nicht bewertet.
--               Status und Rückmeldung setzt nur die Meisterin. lehrling_id,
--               id und erstellt_am kann der Lehrling nicht umschreiben
--               (Trigger). Fotos: eigene lesen, hochladen und löschen nur bei
--               eigenen, noch nicht bewerteten Karten.
--   Meisterin → alles (Rückmeldung geben, unpassendes Foto löschen)
--   anon      → nichts (kein Grant, keine Policy, Bucket nicht öffentlich)
--
-- Voraussetzung: 20260927_meisterin_rolle.sql (ist_meisterin()),
-- 20261116_lehrling_ausscheiden.sql (Spalte lehrlinge.ausgeschieden_am).
-- Ohne diese Migration zeigt das Farblabor beim Speichern einen Hinweis,
-- der Rest läuft unverändert. Alles in einer Transaktion. Mehrfach ausführbar.
-- ════════════════════════════════════════════════════════════════════════

BEGIN;

DO $pruef$ BEGIN
  IF to_regprocedure('public.ist_meisterin()') IS NULL THEN
    RAISE EXCEPTION 'Abbruch: ist_meisterin() fehlt – zuerst 20260927_meisterin_rolle.sql ausführen.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid = 'public.lehrlinge'::regclass
                 AND attname = 'ausgeschieden_am' AND NOT attisdropped) THEN
    RAISE EXCEPTION 'Abbruch: lehrlinge.ausgeschieden_am fehlt – zuerst 20261116_lehrling_ausscheiden.sql ausführen.';
  END IF;
END $pruef$;

-- ── 1. Tabelle farbkartei ───────────────────────────────────────────────
-- lehrling_id bekommt denselben Typ wie lehrlinge.id (uuid oder bigint)
DO $anlegen$
DECLARE typ text;
BEGIN
  SELECT format_type(a.atttypid, a.atttypmod) INTO typ
  FROM pg_attribute a
  WHERE a.attrelid = 'public.lehrlinge'::regclass AND a.attname = 'id' AND NOT a.attisdropped;

  EXECUTE format($t$
    CREATE TABLE IF NOT EXISTS public.farbkartei (
      id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      lehrling_id   %s NOT NULL REFERENCES public.lehrlinge(id) ON DELETE CASCADE,
      datum         date NOT NULL DEFAULT current_date CHECK (datum BETWEEN DATE '2020-01-01' AND current_date + 1),
      kopf          text NOT NULL CHECK (kopf IN ('uebungskopf','modell')),
      technik       text NOT NULL CHECK (technik IN ('ansatz','ganzer_kopf','straehnen','toenung')),
      ausgang_th    integer NOT NULL CHECK (ausgang_th BETWEEN 1 AND 10),
      weiss         integer NOT NULL DEFAULT 0 CHECK (weiss IN (0, 25, 50, 75, 100)),
      farbe         text NOT NULL CHECK (farbe ~ '^[0-9]{1,2}(\.[0-9]{1,2})?$'),
      farbe_hex     text CHECK (farbe_hex IS NULL OR farbe_hex ~ '^#[0-9A-Fa-f]{6}$'),
      farbe_g       integer CHECK (farbe_g IS NULL OR farbe_g BETWEEN 1 AND 300),
      oxidant       text CHECK (oxidant IS NULL OR oxidant IN ('1,9','3','6','9','12')),
      oxidant_ml    integer CHECK (oxidant_ml IS NULL OR oxidant_ml BETWEEN 1 AND 600),
      einwirkzeit   integer CHECK (einwirkzeit IS NULL OR einwirkzeit BETWEEN 1 AND 90),
      ergebnis      text NOT NULL CHECK (ergebnis IN ('getroffen','zu_hell','zu_dunkel','zu_warm','zu_kuehl','ungleich')),
      notiz         text CHECK (notiz IS NULL OR char_length(notiz) <= 400),
      status        text NOT NULL DEFAULT 'offen' CHECK (status IN ('offen','passt','fast','nochmal')),
      rueckmeldung  text CHECK (rueckmeldung IS NULL OR char_length(rueckmeldung) <= 500),
      bewertet_am   timestamptz,
      erstellt_am   timestamptz NOT NULL DEFAULT now()
    )$t$, typ);
END $anlegen$;

CREATE INDEX IF NOT EXISTS farbkartei_lehrling_idx
  ON public.farbkartei (lehrling_id, datum DESC);

-- RLS im selben Schritt wie die Tabelle
ALTER TABLE public.farbkartei ENABLE ROW LEVEL SECURITY;

-- Grants: nur angemeldete Konten, RLS entscheidet über die Zeilen. Kein Recht für anon.
-- (id ist uuid mit gen_random_uuid() – kein Sequence-Grant nötig)
REVOKE ALL ON public.farbkartei FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.farbkartei TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.farbkartei TO service_role;

DROP POLICY IF EXISTS farbkartei_eigene_lesen    ON public.farbkartei;
DROP POLICY IF EXISTS farbkartei_eigene_anlegen  ON public.farbkartei;
DROP POLICY IF EXISTS farbkartei_eigene_aendern  ON public.farbkartei;
DROP POLICY IF EXISTS farbkartei_eigene_loeschen ON public.farbkartei;
DROP POLICY IF EXISTS farbkartei_meisterin       ON public.farbkartei;

CREATE POLICY farbkartei_eigene_lesen ON public.farbkartei FOR SELECT TO authenticated
  USING (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid()));
CREATE POLICY farbkartei_eigene_anlegen ON public.farbkartei FOR INSERT TO authenticated
  WITH CHECK (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid())
              AND status = 'offen' AND rueckmeldung IS NULL AND bewertet_am IS NULL);
-- Ändern nur, solange die Meisterin noch nicht bewertet hat – und auch danach
-- darf der Lehrling Status/Rückmeldung nicht selbst setzen
CREATE POLICY farbkartei_eigene_aendern ON public.farbkartei FOR UPDATE TO authenticated
  USING (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid())
         AND status = 'offen' AND bewertet_am IS NULL)
  WITH CHECK (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid())
              AND status = 'offen' AND rueckmeldung IS NULL AND bewertet_am IS NULL);
CREATE POLICY farbkartei_eigene_loeschen ON public.farbkartei FOR DELETE TO authenticated
  USING (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid())
         AND status = 'offen' AND bewertet_am IS NULL);
CREATE POLICY farbkartei_meisterin ON public.farbkartei FOR ALL TO authenticated
  USING (public.ist_meisterin()) WITH CHECK (public.ist_meisterin());

-- id, lehrling_id und erstellt_am bleiben beim Ändern, wie sie sind
-- (auch für die Meisterin: eine Karte wandert nie zu einem anderen Lehrling)
CREATE OR REPLACE FUNCTION public.farbkartei_fest()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.id := OLD.id;
  NEW.lehrling_id := OLD.lehrling_id;
  NEW.erstellt_am := OLD.erstellt_am;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.farbkartei_fest() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS farbkartei_fest ON public.farbkartei;
CREATE TRIGGER farbkartei_fest
  BEFORE UPDATE ON public.farbkartei
  FOR EACH ROW EXECUTE FUNCTION public.farbkartei_fest();

-- ── 2. Tabelle farbkartei_fotos ─────────────────────────────────────────
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('farbkartei-fotos', 'farbkartei-fotos', false, 2097152, ARRAY['image/jpeg'])
ON CONFLICT (id) DO UPDATE
  SET public = false, file_size_limit = 2097152, allowed_mime_types = ARRAY['image/jpeg'];

DO $anlegen2$
DECLARE typ text;
BEGIN
  SELECT format_type(a.atttypid, a.atttypmod) INTO typ
  FROM pg_attribute a
  WHERE a.attrelid = 'public.lehrlinge'::regclass AND a.attname = 'id' AND NOT a.attisdropped;

  EXECUTE format($t$
    CREATE TABLE IF NOT EXISTS public.farbkartei_fotos (
      id              uuid PRIMARY KEY,
      karte_id        uuid NOT NULL REFERENCES public.farbkartei(id) ON DELETE RESTRICT,
      lehrling_id     %s NOT NULL REFERENCES public.lehrlinge(id) ON DELETE RESTRICT,
      pfad            text NOT NULL UNIQUE,
      motiv           text NOT NULL CHECK (motiv IN ('uebungskopf', 'modell_ohne_gesicht')),
      einverstaendnis boolean NOT NULL DEFAULT false,
      erstellt_am     timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT farbkartei_fotos_pfad_passt
        CHECK (pfad = lehrling_id::text || '/' || karte_id::text || '/' || id::text || '.jpg'),
      CONSTRAINT farbkartei_fotos_modell_einverstanden
        CHECK (motiv = 'uebungskopf' OR einverstaendnis)
    )$t$, typ);
END $anlegen2$;

CREATE INDEX IF NOT EXISTS farbkartei_fotos_karte_idx    ON public.farbkartei_fotos (karte_id);
CREATE INDEX IF NOT EXISTS farbkartei_fotos_lehrling_idx ON public.farbkartei_fotos (lehrling_id);

-- RLS im selben Schritt wie die Tabelle
ALTER TABLE public.farbkartei_fotos ENABLE ROW LEVEL SECURITY;

-- Grants: nur was die App braucht (kein UPDATE). Kein Recht für anon.
-- id kommt aus der App (crypto.randomUUID) – keine Sequence.
REVOKE ALL ON public.farbkartei_fotos FROM anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.farbkartei_fotos TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.farbkartei_fotos TO service_role;

DROP POLICY IF EXISTS farbkartei_fotos_eigene_lesen    ON public.farbkartei_fotos;
DROP POLICY IF EXISTS farbkartei_fotos_eigene_anlegen  ON public.farbkartei_fotos;
DROP POLICY IF EXISTS farbkartei_fotos_eigene_loeschen ON public.farbkartei_fotos;
DROP POLICY IF EXISTS farbkartei_fotos_meisterin       ON public.farbkartei_fotos;

CREATE POLICY farbkartei_fotos_eigene_lesen ON public.farbkartei_fotos FOR SELECT TO authenticated
  USING (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid()));
-- Hochladen nur zu einer eigenen, noch nicht bewerteten Karte
CREATE POLICY farbkartei_fotos_eigene_anlegen ON public.farbkartei_fotos FOR INSERT TO authenticated
  WITH CHECK (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid())
              AND EXISTS (SELECT 1 FROM public.farbkartei k
                          WHERE k.id = karte_id AND k.lehrling_id = farbkartei_fotos.lehrling_id
                            AND k.status = 'offen' AND k.bewertet_am IS NULL));
CREATE POLICY farbkartei_fotos_eigene_loeschen ON public.farbkartei_fotos FOR DELETE TO authenticated
  USING (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid())
         AND EXISTS (SELECT 1 FROM public.farbkartei k
                     WHERE k.id = karte_id AND k.status = 'offen' AND k.bewertet_am IS NULL));
CREATE POLICY farbkartei_fotos_meisterin ON public.farbkartei_fotos FOR ALL TO authenticated
  USING (public.ist_meisterin()) WITH CHECK (public.ist_meisterin());

-- Höchstens 2 Fotos pro Karte; Karte und Lehrling müssen zusammenpassen
CREATE OR REPLACE FUNCTION public.farbkartei_fotos_pruefen()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.farbkartei k
                 WHERE k.id = NEW.karte_id AND k.lehrling_id = NEW.lehrling_id) THEN
    RAISE EXCEPTION 'Karte gehört nicht zu diesem Lehrling' USING ERRCODE = '42501';
  END IF;
  IF (SELECT count(*) FROM public.farbkartei_fotos f WHERE f.karte_id = NEW.karte_id) >= 2 THEN
    RAISE EXCEPTION 'Höchstens 2 Fotos pro Karte' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.farbkartei_fotos_pruefen() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS farbkartei_fotos_pruefen ON public.farbkartei_fotos;
CREATE TRIGGER farbkartei_fotos_pruefen
  BEFORE INSERT ON public.farbkartei_fotos
  FOR EACH ROW EXECUTE FUNCTION public.farbkartei_fotos_pruefen();

-- ── 3. Storage-Regeln für den Bucket ────────────────────────────────────
-- Jede Datei braucht eine passende Zeile in farbkartei_fotos. Die
-- Unterabfrage läuft mit den RLS-Regeln der Person, die gerade zugreift.
DROP POLICY IF EXISTS farbkartei_fotos_storage_lesen     ON storage.objects;
DROP POLICY IF EXISTS farbkartei_fotos_storage_anlegen   ON storage.objects;
DROP POLICY IF EXISTS farbkartei_fotos_storage_loeschen  ON storage.objects;
DROP POLICY IF EXISTS farbkartei_fotos_storage_meisterin ON storage.objects;

CREATE POLICY farbkartei_fotos_storage_lesen ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'farbkartei-fotos'
         AND EXISTS (SELECT 1 FROM public.farbkartei_fotos f
                     JOIN public.lehrlinge l ON l.id = f.lehrling_id
                     WHERE f.pfad = storage.objects.name AND l.user_id = auth.uid()));
CREATE POLICY farbkartei_fotos_storage_anlegen ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'farbkartei-fotos'
              AND EXISTS (SELECT 1 FROM public.farbkartei_fotos f
                          JOIN public.lehrlinge l ON l.id = f.lehrling_id
                          JOIN public.farbkartei k ON k.id = f.karte_id
                          WHERE f.pfad = storage.objects.name AND l.user_id = auth.uid()
                            AND k.status = 'offen' AND k.bewertet_am IS NULL));
CREATE POLICY farbkartei_fotos_storage_loeschen ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'farbkartei-fotos'
         AND EXISTS (SELECT 1 FROM public.farbkartei_fotos f
                     JOIN public.lehrlinge l ON l.id = f.lehrling_id
                     JOIN public.farbkartei k ON k.id = f.karte_id
                     WHERE f.pfad = storage.objects.name AND l.user_id = auth.uid()
                       AND k.status = 'offen' AND k.bewertet_am IS NULL));
CREATE POLICY farbkartei_fotos_storage_meisterin ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'farbkartei-fotos' AND public.ist_meisterin())
  WITH CHECK (bucket_id = 'farbkartei-fotos' AND public.ist_meisterin());

-- ── 4. Ausscheiden: erst wenn keine Fotos mehr da sind ──────────────────
-- lehrling_ausscheiden() setzt ausgeschieden_am. Dieser Trigger hängt sich
-- daran, statt die Funktion neu zu schreiben: keine Fotos mehr erlaubt,
-- Notiz und Rückmeldung werden geleert (Rezepturzahlen bleiben ohne Namen).
CREATE OR REPLACE FUNCTION public.farbkartei_ausscheiden()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF OLD.ausgeschieden_am IS NULL AND NEW.ausgeschieden_am IS NOT NULL THEN
    IF EXISTS (SELECT 1 FROM public.farbkartei_fotos WHERE lehrling_id = NEW.id) THEN
      RAISE EXCEPTION 'Zuerst die Farbkartei-Fotos löschen' USING ERRCODE = '23503';
    END IF;
    UPDATE public.farbkartei SET notiz = NULL, rueckmeldung = NULL WHERE lehrling_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.farbkartei_ausscheiden() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS farbkartei_ausscheiden ON public.lehrlinge;
CREATE TRIGGER farbkartei_ausscheiden
  BEFORE UPDATE OF ausgeschieden_am ON public.lehrlinge
  FOR EACH ROW EXECUTE FUNCTION public.farbkartei_ausscheiden();

COMMIT;

-- ── Kontrolle ───────────────────────────────────────────────────────────
-- Erwartet: beide rls_an = true
SELECT c.relname, c.relrowsecurity AS rls_an
FROM pg_class c WHERE c.oid IN ('public.farbkartei'::regclass, 'public.farbkartei_fotos'::regclass);

-- Erwartet: farbkartei 5 Policies (eigene_aendern, eigene_anlegen, eigene_lesen,
-- eigene_loeschen, meisterin), farbkartei_fotos 4 – alle nur für authenticated
SELECT tablename, policyname, cmd, roles FROM pg_policies
WHERE schemaname = 'public' AND tablename IN ('farbkartei', 'farbkartei_fotos')
ORDER BY tablename, policyname;

-- Erwartet: authenticated und service_role, keine Zeile für anon
-- (farbkartei_fotos: authenticated nur DELETE, INSERT, SELECT)
SELECT table_name, grantee, string_agg(privilege_type, ', ' ORDER BY privilege_type) AS rechte
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND table_name IN ('farbkartei', 'farbkartei_fotos')
  AND grantee IN ('anon', 'authenticated', 'service_role')
GROUP BY table_name, grantee ORDER BY table_name, grantee;

-- Erwartet: public = false, 2097152, {image/jpeg}
SELECT id, public, file_size_limit, allowed_mime_types FROM storage.buckets WHERE id = 'farbkartei-fotos';
