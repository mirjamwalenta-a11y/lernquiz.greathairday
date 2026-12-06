-- ════════════════════════════════════════════════════════════════════════
-- Wissensbank im Lern-Tool: Lehrlinge dürfen freigegebene Artikel lesen
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- Problem (2026-12-06): wissensbank.html zeigt „Noch keine Artikel in der
-- Wissensbank“, auch wenn man aus „Frag Wörni“ dorthin kommt. Die Abfrage
-- auf wissensbank_artikel liefert für Lernquiz-Konten 0 Zeilen: Die Tabelle
-- und ihre RLS stammen aus dem Mitarbeiterhandbuch-Repo und sind für das
-- Team (teamapp_persons) gedacht. Lehrlings-Konten stehen dort nicht.
--
-- Lösung nach Muster SICHERHEIT-RLS-CHECK.md, Abschnitt 2:
--   Funktion wissensbank_lesen() (SECURITY DEFINER) gibt NUR die Spalten
--   id, titel, kategorie, inhalt von Artikeln mit status = 'freigegeben'
--   zurück. Keine Entwürfe, keine eingereichten Artikel, keine Namen oder
--   E-Mails der Verfasser:innen.
--   Erlaubt nur für: aktive Lehrlinge (lehrlinge.user_id = auth.uid()),
--   Meisterinnen (ist_meisterin()) und aktive Team-Mitglieder
--   (teamapp_persons, gleiche E-Mail wie die Anmeldung).
--   Keine neue Tabelle, keine neuen Policies, keine Änderung an den
--   Policies des Handbuchs, keine neuen Tabellen-Grants. anon bekommt nichts.
--
-- Voraussetzung: 20260927_meisterin_rolle.sql (ist_meisterin()).
-- Im Supabase SQL-Editor ausführen. In einer Transaktion, mehrfach ausführbar.
-- Ohne diese Migration versucht wissensbank.html weiter den direkten Weg.
-- ════════════════════════════════════════════════════════════════════════

BEGIN;

CREATE OR REPLACE FUNCTION public.wissensbank_lesen()
RETURNS TABLE (id text, titel text, kategorie text, inhalt text)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Nicht angemeldet' USING ERRCODE = '42501';
  END IF;

  IF NOT (
       EXISTS (SELECT 1 FROM public.lehrlinge l WHERE l.user_id = auth.uid() AND l.aktiv IS DISTINCT FROM false)
    OR public.ist_meisterin()
    OR EXISTS (SELECT 1 FROM public.teamapp_persons t WHERE t.email = auth.email() AND t.aktiv = true)
  ) THEN
    RAISE EXCEPTION 'Kein Zugang zur Wissensbank' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
    SELECT w.id::text, w.titel::text, w.kategorie::text, w.inhalt::text
    FROM public.wissensbank_artikel w
    WHERE w.status = 'freigegeben'
    ORDER BY w.titel;
END;
$$;

REVOKE ALL ON FUNCTION public.wissensbank_lesen() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.wissensbank_lesen() TO authenticated;

COMMIT;

-- Prüfen (als Inhaberin im SQL-Editor, optional):
--   select count(*) from public.wissensbank_artikel where status = 'freigegeben';
-- Ergibt das 0, gibt es schlicht noch keine freigegebenen Artikel:
-- dann im Mitarbeiterhandbuch Artikel freigeben.
