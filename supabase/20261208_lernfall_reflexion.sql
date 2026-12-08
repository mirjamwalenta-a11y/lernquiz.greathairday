-- ════════════════════════════════════════════════════════════════════════
-- Lernfall (Reflexion): kurzer Ablauf zu einer Situation aus dem Salon.
-- Lehrling oder Meisterin startet, der Lehrling beantwortet vier Felder,
-- die Meisterin ordnet ein und schließt ab.
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- Nicht zu verwechseln mit public.lernfaelle („Aus Fehlern lernen“, Fälle
-- ohne Namen für alle). Diese Tabelle gehört immer zu genau einem Lehrling.
--
-- public.lernfall_reflexionen
--   status: offen (Meisterin hat gestartet, Antwort fehlt)
--           · reflektiert (Lehrling hat geantwortet)
--           · abgeschlossen (nur die Meisterin)
--
-- Rechte (CLAUDE.md Regeln 1 und 3 – Rolle serverseitig über ist_meisterin()):
--   Meisterin → alles (anlegen für einen Lehrling, einordnen, abschließen, löschen)
--   Lehrling  → nur eigene Fälle lesen; eigenen Fall anlegen (immer
--               gestartet_von = 'lehrling', status = 'reflektiert'); eigene
--               Fälle beantworten/ändern, solange sie nicht abgeschlossen sind.
--               Abschließen, Frist, Lehrling, Einordnung der Meisterin und
--               (bei Fällen der Meisterin) den Bereich kann er nicht setzen:
--               RLS (WITH CHECK) plus Trigger lernfall_reflexionen_schutz.
--               Löschen kann er nicht.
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

-- lehrling_id bekommt denselben Typ wie lehrlinge.id
DO $anlegen$
DECLARE typ text;
BEGIN
  SELECT format_type(a.atttypid, a.atttypmod) INTO typ
  FROM pg_attribute a
  WHERE a.attrelid = 'public.lehrlinge'::regclass AND a.attname = 'id' AND NOT a.attisdropped;

  EXECUTE format($t$
    CREATE TABLE IF NOT EXISTS public.lernfall_reflexionen (
      id                           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      lehrling_id                  %s NOT NULL REFERENCES public.lehrlinge(id) ON DELETE CASCADE,
      gestartet_von                text NOT NULL CHECK (gestartet_von IN ('lehrling','meisterin')),
      bereich                      text NOT NULL CHECK (bereich IN ('Farbe','Schnitt','Beratung','Hygiene','Organisation','Verhalten','Sonstiges')),
      status                       text NOT NULL DEFAULT 'offen' CHECK (status IN ('offen','reflektiert','abgeschlossen')),
      frist                        date,
      erstellt_am                  timestamptz NOT NULL DEFAULT now(),
      situation                    text CHECK (situation IS NULL OR char_length(situation) <= 500),
      ursache                      text CHECK (ursache IS NULL OR ursache IN (
                                     'Ich wusste es nicht sicher','Ich war unsicher in der Anwendung',
                                     'Ich habe es in dem Moment übersehen','Ich war zu schnell',
                                     'Ich habe nicht nachgefragt','Ich war unkonzentriert',
                                     'Ich habe einen Schritt ausgelassen','Sonstiges')),
      ursache_sonstiges            text CHECK (ursache_sonstiges IS NULL OR char_length(ursache_sonstiges) <= 200),
      naechstes_mal                text CHECK (naechstes_mal IS NULL OR char_length(naechstes_mal) <= 500),
      uebeschritt                  text CHECK (uebeschritt IS NULL OR uebeschritt IN (
                                     'Ich übe den Ablauf noch einmal','Ich lasse es mir noch einmal zeigen',
                                     'Ich schaue die passende Lernseite an','Ich übe es im Praxis-Modul',
                                     'Ich frage aktiv nach Feedback','Ich mache es beim nächsten Mal bewusst mit Kontrolle',
                                     'Sonstiges')),
      uebeschritt_sonstiges        text CHECK (uebeschritt_sonstiges IS NULL OR char_length(uebeschritt_sonstiges) <= 200),
      meisterin_einordnung         text CHECK (meisterin_einordnung IS NULL OR meisterin_einordnung IN ('Wissen','Praxis','Aufmerksamkeit','Haltung')),
      meisterin_naechster_schritt  text CHECK (meisterin_naechster_schritt IS NULL OR meisterin_naechster_schritt IN (
                                     'Wissen wiederholen','Praxis üben','beobachten und bewusst darauf achten',
                                     'mit Begleitung wiederholen','kurzes Gespräch','abgeschlossen')),
      meisterin_kommentar          text CHECK (meisterin_kommentar IS NULL OR char_length(meisterin_kommentar) <= 500),
      reflektiert_am               timestamptz,
      abgeschlossen_am             timestamptz,
      geaendert_am                 timestamptz NOT NULL DEFAULT now(),
      -- „reflektiert“ heißt: die vier Pflichtfelder sind ausgefüllt
      CONSTRAINT lernfall_reflexionen_vollstaendig CHECK (
        status <> 'reflektiert' OR (
          coalesce(btrim(situation), '') <> '' AND ursache IS NOT NULL
          AND coalesce(btrim(naechstes_mal), '') <> '' AND uebeschritt IS NOT NULL
          AND (ursache <> 'Sonstiges' OR coalesce(btrim(ursache_sonstiges), '') <> '')
          AND (uebeschritt <> 'Sonstiges' OR coalesce(btrim(uebeschritt_sonstiges), '') <> '')))
    )$t$, typ);
END $anlegen$;

CREATE INDEX IF NOT EXISTS lernfall_reflexionen_lehrling_idx
  ON public.lernfall_reflexionen (lehrling_id, status, erstellt_am DESC);

-- RLS im selben Schritt wie die Tabelle
ALTER TABLE public.lernfall_reflexionen ENABLE ROW LEVEL SECURITY;

-- Grants: nur was die App braucht, kein Recht für anon
REVOKE ALL ON public.lernfall_reflexionen FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lernfall_reflexionen TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lernfall_reflexionen TO service_role;

DROP POLICY IF EXISTS lernfall_reflexionen_eigene_lesen   ON public.lernfall_reflexionen;
DROP POLICY IF EXISTS lernfall_reflexionen_eigene_anlegen ON public.lernfall_reflexionen;
DROP POLICY IF EXISTS lernfall_reflexionen_eigene_aendern ON public.lernfall_reflexionen;
DROP POLICY IF EXISTS lernfall_reflexionen_meisterin      ON public.lernfall_reflexionen;

CREATE POLICY lernfall_reflexionen_eigene_lesen ON public.lernfall_reflexionen FOR SELECT TO authenticated
  USING (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid()));

CREATE POLICY lernfall_reflexionen_eigene_anlegen ON public.lernfall_reflexionen FOR INSERT TO authenticated
  WITH CHECK (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid())
              AND gestartet_von = 'lehrling' AND status = 'reflektiert'
              AND meisterin_einordnung IS NULL AND meisterin_naechster_schritt IS NULL
              AND meisterin_kommentar IS NULL);

CREATE POLICY lernfall_reflexionen_eigene_aendern ON public.lernfall_reflexionen FOR UPDATE TO authenticated
  USING      (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid())
              AND status <> 'abgeschlossen')
  WITH CHECK (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid())
              AND status = 'reflektiert');

CREATE POLICY lernfall_reflexionen_meisterin ON public.lernfall_reflexionen FOR ALL TO authenticated
  USING (public.ist_meisterin()) WITH CHECK (public.ist_meisterin());

-- Schutz für alles, was die RLS nicht zwischen alt und neu vergleichen kann:
-- Ohne Meisterin-Rolle bleiben Lehrling, Start, Frist, Einordnung der Meisterin
-- und (bei Fällen der Meisterin) der Bereich unverändert; abschließen ist nicht
-- möglich. Zeitstempel setzt immer der Server.
CREATE OR REPLACE FUNCTION public.lernfall_reflexionen_schutz()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $f$
DECLARE meisterin boolean := coalesce(public.ist_meisterin(), false) OR current_user IN ('postgres', 'service_role');
BEGIN
  IF NOT meisterin THEN
    IF NEW.status = 'abgeschlossen' THEN
      RAISE EXCEPTION 'Abschließen kann nur die Meisterin.';
    END IF;
    IF TG_OP = 'INSERT' THEN
      NEW.gestartet_von := 'lehrling';
      NEW.frist := NULL;
      NEW.meisterin_einordnung := NULL;
      NEW.meisterin_naechster_schritt := NULL;
      NEW.meisterin_kommentar := NULL;
    ELSE
      NEW.lehrling_id := OLD.lehrling_id;
      NEW.gestartet_von := OLD.gestartet_von;
      NEW.frist := OLD.frist;
      NEW.erstellt_am := OLD.erstellt_am;
      NEW.meisterin_einordnung := OLD.meisterin_einordnung;
      NEW.meisterin_naechster_schritt := OLD.meisterin_naechster_schritt;
      NEW.meisterin_kommentar := OLD.meisterin_kommentar;
      IF OLD.gestartet_von = 'meisterin' THEN NEW.bereich := OLD.bereich; END IF;
    END IF;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.erstellt_am := now();
    NEW.reflektiert_am := CASE WHEN NEW.status = 'reflektiert' THEN now() END;
    NEW.abgeschlossen_am := CASE WHEN NEW.status = 'abgeschlossen' THEN now() END;
  ELSE
    NEW.reflektiert_am := CASE WHEN NEW.status = 'reflektiert' AND OLD.status = 'offen' THEN now()
                               ELSE OLD.reflektiert_am END;
    NEW.abgeschlossen_am := CASE WHEN NEW.status = 'abgeschlossen' AND OLD.status <> 'abgeschlossen' THEN now()
                                 WHEN NEW.status = 'abgeschlossen' THEN OLD.abgeschlossen_am END;
  END IF;
  NEW.geaendert_am := now();
  RETURN NEW;
END $f$;
REVOKE ALL ON FUNCTION public.lernfall_reflexionen_schutz() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS lernfall_reflexionen_schutz ON public.lernfall_reflexionen;
CREATE TRIGGER lernfall_reflexionen_schutz BEFORE INSERT OR UPDATE ON public.lernfall_reflexionen
  FOR EACH ROW EXECUTE FUNCTION public.lernfall_reflexionen_schutz();

COMMIT;

-- ── Kontrolle ───────────────────────────────────────────────────────────
-- Erwartet: rls_an = true
SELECT relname, relrowsecurity AS rls_an FROM pg_class
WHERE oid = 'public.lernfall_reflexionen'::regclass;

-- Erwartet: authenticated und service_role (DELETE, INSERT, SELECT, UPDATE), keine Zeile für anon
SELECT table_name, grantee, string_agg(privilege_type, ', ' ORDER BY privilege_type) AS rechte
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND table_name = 'lernfall_reflexionen'
  AND grantee IN ('anon', 'authenticated', 'service_role')
GROUP BY table_name, grantee ORDER BY table_name, grantee;

-- Erwartet: eigene_aendern, eigene_anlegen, eigene_lesen, meisterin
SELECT policyname, cmd, roles FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'lernfall_reflexionen' ORDER BY 1;
