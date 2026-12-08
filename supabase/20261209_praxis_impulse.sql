-- ════════════════════════════════════════════════════════════════════════
-- „Heute im Salon anwenden“: ein Praxisimpuls der Meisterin pro Lehrling.
-- Die Meisterin setzt Typ, Bereich und Aufgabe; der Lehrling sieht den aktiven
-- Impuls auf „Heute“ und meldet knapp zurück. Der Impuls bleibt aktiv, bis die
-- Meisterin ihn beendet oder bewusst ersetzt.
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- public.praxis_impulse
--   status: aktiv · beendet · ersetzt (alte Impulse bleiben als Historie)
--   höchstens EIN aktiver Impuls pro Lehrling (eindeutiger Teilindex)
--
-- Rechte (CLAUDE.md Regeln 1 und 3 – Rolle serverseitig über ist_meisterin()):
--   Meisterin → alles; Ersetzen über praxis_impuls_setzen() (SECURITY DEFINER,
--               prüft ist_meisterin(), alt → ersetzt und neu → aktiv in einem Schritt)
--   Lehrling  → nur eigene Impulse lesen; beim aktiven eigenen Impuls nur
--               rueckmeldung_status und rueckmeldung_text ändern (RLS + Trigger
--               praxis_impulse_schutz). Anlegen, beenden, löschen: nein.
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
    CREATE TABLE IF NOT EXISTS public.praxis_impulse (
      id                        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      lehrling_id               %s NOT NULL REFERENCES public.lehrlinge(id) ON DELETE CASCADE,
      erstellt_von_meisterin_id uuid,
      typ                       text NOT NULL CHECK (typ IN ('beobachten','anwenden','üben')),
      bereich                   text NOT NULL CHECK (bereich IN ('Farbe','Schnitt','Beratung','Hygiene','Organisation','Verhalten','Sonstiges')),
      aufgabe                   text NOT NULL CHECK (char_length(btrim(aufgabe)) BETWEEN 1 AND 300),
      status                    text NOT NULL DEFAULT 'aktiv' CHECK (status IN ('aktiv','beendet','ersetzt')),
      rueckmeldung_status       text CHECK (rueckmeldung_status IS NULL OR rueckmeldung_status IN ('gemacht','beobachtet','noch unsicher')),
      rueckmeldung_text         text CHECK (rueckmeldung_text IS NULL OR char_length(rueckmeldung_text) <= 300),
      rueckmeldung_am           timestamptz,
      erstellt_am               timestamptz NOT NULL DEFAULT now(),
      beendet_am                timestamptz,
      ersetzt_durch_id          uuid REFERENCES public.praxis_impulse(id) ON DELETE SET NULL
    )$t$, typ);
END $anlegen$;

-- Höchstens ein aktiver Impuls pro Lehrling – gilt für jeden Weg in die Tabelle
CREATE UNIQUE INDEX IF NOT EXISTS praxis_impulse_ein_aktiver
  ON public.praxis_impulse (lehrling_id) WHERE status = 'aktiv';
CREATE INDEX IF NOT EXISTS praxis_impulse_lehrling_idx
  ON public.praxis_impulse (lehrling_id, erstellt_am DESC);

-- RLS im selben Schritt wie die Tabelle
ALTER TABLE public.praxis_impulse ENABLE ROW LEVEL SECURITY;

-- Grants: nur was die App braucht, kein Recht für anon
REVOKE ALL ON public.praxis_impulse FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.praxis_impulse TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.praxis_impulse TO service_role;

DROP POLICY IF EXISTS praxis_impulse_eigene_lesen  ON public.praxis_impulse;
DROP POLICY IF EXISTS praxis_impulse_rueckmeldung  ON public.praxis_impulse;
DROP POLICY IF EXISTS praxis_impulse_meisterin     ON public.praxis_impulse;

CREATE POLICY praxis_impulse_eigene_lesen ON public.praxis_impulse FOR SELECT TO authenticated
  USING (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid()));

-- Lehrling: nur den eigenen aktiven Impuls ändern (welche Spalten: Trigger unten)
CREATE POLICY praxis_impulse_rueckmeldung ON public.praxis_impulse FOR UPDATE TO authenticated
  USING      (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid()) AND status = 'aktiv')
  WITH CHECK (lehrling_id IN (SELECT l.id FROM public.lehrlinge l WHERE l.user_id = auth.uid()) AND status = 'aktiv');

CREATE POLICY praxis_impulse_meisterin ON public.praxis_impulse FOR ALL TO authenticated
  USING (public.ist_meisterin()) WITH CHECK (public.ist_meisterin());

-- Schutz: Ohne Meisterin-Rolle bleibt alles außer der Rückmeldung unverändert.
-- Zeitstempel und Ersteller setzt immer der Server.
CREATE OR REPLACE FUNCTION public.praxis_impulse_schutz()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $f$
DECLARE meisterin boolean := coalesce(public.ist_meisterin(), false) OR current_user IN ('postgres', 'service_role');
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.erstellt_von_meisterin_id := auth.uid();
    NEW.erstellt_am := now();
    NEW.beendet_am := NULL;
    NEW.rueckmeldung_status := NULL;
    NEW.rueckmeldung_text := NULL;
    NEW.rueckmeldung_am := NULL;
    RETURN NEW;
  END IF;

  IF NOT meisterin THEN
    NEW.lehrling_id := OLD.lehrling_id;
    NEW.erstellt_von_meisterin_id := OLD.erstellt_von_meisterin_id;
    NEW.typ := OLD.typ;
    NEW.bereich := OLD.bereich;
    NEW.aufgabe := OLD.aufgabe;
    NEW.status := OLD.status;
    NEW.erstellt_am := OLD.erstellt_am;
    NEW.beendet_am := OLD.beendet_am;
    NEW.ersetzt_durch_id := OLD.ersetzt_durch_id;
  ELSE
    -- Die Rückmeldung gehört dem Lehrling: die Meisterin ändert sie nicht
    NEW.rueckmeldung_status := OLD.rueckmeldung_status;
    NEW.rueckmeldung_text := OLD.rueckmeldung_text;
    NEW.erstellt_von_meisterin_id := OLD.erstellt_von_meisterin_id;
    NEW.erstellt_am := OLD.erstellt_am;
    NEW.beendet_am := CASE WHEN NEW.status <> 'aktiv' AND OLD.status = 'aktiv' THEN now()
                           WHEN NEW.status <> 'aktiv' THEN OLD.beendet_am END;
  END IF;

  NEW.rueckmeldung_am := CASE
    WHEN NEW.rueckmeldung_status IS DISTINCT FROM OLD.rueckmeldung_status
      OR NEW.rueckmeldung_text IS DISTINCT FROM OLD.rueckmeldung_text THEN now()
    ELSE OLD.rueckmeldung_am END;
  RETURN NEW;
END $f$;
REVOKE ALL ON FUNCTION public.praxis_impulse_schutz() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS praxis_impulse_schutz ON public.praxis_impulse;
CREATE TRIGGER praxis_impulse_schutz BEFORE INSERT OR UPDATE ON public.praxis_impulse
  FOR EACH ROW EXECUTE FUNCTION public.praxis_impulse_schutz();

-- Neuen Impuls setzen. Gibt es schon einen aktiven, wird er nur mit
-- p_ersetzen = true abgelöst (Status „ersetzt“, ersetzt_durch_id = neuer Impuls),
-- sonst Abbruch mit 'aktiver_impuls_vorhanden'. Alles in einem Schritt.
CREATE OR REPLACE FUNCTION public.praxis_impuls_setzen(
  p_lehrling text, p_typ text, p_bereich text, p_aufgabe text, p_ersetzen boolean DEFAULT false)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $f$
DECLARE alt uuid; neu uuid;
BEGIN
  IF NOT coalesce(public.ist_meisterin(), false) THEN
    RAISE EXCEPTION 'Nur die Meisterin kann einen Praxisimpuls setzen.';
  END IF;
  SELECT i.id INTO alt FROM public.praxis_impulse i
   WHERE i.lehrling_id::text = p_lehrling AND i.status = 'aktiv' FOR UPDATE;
  IF alt IS NOT NULL AND NOT coalesce(p_ersetzen, false) THEN
    RAISE EXCEPTION 'aktiver_impuls_vorhanden';
  END IF;
  IF alt IS NOT NULL THEN
    UPDATE public.praxis_impulse SET status = 'ersetzt' WHERE id = alt;
  END IF;
  INSERT INTO public.praxis_impulse (lehrling_id, typ, bereich, aufgabe, status)
    SELECT l.id, p_typ, p_bereich, btrim(p_aufgabe), 'aktiv' FROM public.lehrlinge l WHERE l.id::text = p_lehrling
    RETURNING id INTO neu;
  IF neu IS NULL THEN RAISE EXCEPTION 'Lehrling nicht gefunden.'; END IF;
  IF alt IS NOT NULL THEN
    UPDATE public.praxis_impulse SET ersetzt_durch_id = neu WHERE id = alt;
  END IF;
  RETURN neu;
END $f$;
REVOKE ALL ON FUNCTION public.praxis_impuls_setzen(text, text, text, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.praxis_impuls_setzen(text, text, text, text, boolean) TO authenticated;

COMMIT;

-- ── Kontrolle (ein Ergebnis) ────────────────────────────────────────────
-- Erwartet: RLS an = true · Rechte nur für authenticated und service_role ·
-- drei Policies · Funktion nur für authenticated ausführbar
SELECT 'RLS an' AS pruefung, relrowsecurity::text AS ergebnis
FROM pg_class WHERE oid = 'public.praxis_impulse'::regclass
UNION ALL
SELECT 'Rechte ' || grantee, string_agg(privilege_type, ', ' ORDER BY privilege_type)
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND table_name = 'praxis_impulse'
  AND grantee IN ('anon', 'authenticated', 'service_role')
GROUP BY grantee
UNION ALL
SELECT 'Policies', string_agg(policyname, ', ' ORDER BY policyname)
FROM pg_policies WHERE schemaname = 'public' AND tablename = 'praxis_impulse'
UNION ALL
SELECT 'Funktion für anon', has_function_privilege('anon', 'public.praxis_impuls_setzen(text, text, text, text, boolean)', 'EXECUTE')::text;
