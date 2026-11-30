-- ════════════════════════════════════════════════════════════════════════
-- Meisterin-Bereich: „Einreichungen & Projekte“ – neue Art „Förderung & Angebot“
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- Neben den Wettbewerben Staatspreis und Mercur gibt es jetzt Vorhaben, die
-- Academy als förderbaren Lehrgang anzubieten (WKO-Lehrlingsförderung, waff).
-- Dafür erlaubt die Spalte einreichungen.wettbewerb zusätzlich 'foerderung'.
--
-- Keine neue Tabelle, kein neuer Login-Weg, keine neuen Rechte: RLS, Grants
-- und die Policy einreichungen_meisterin (nur ist_meisterin()) bleiben.
-- Ohne diese Migration lässt sich „Förderung & Angebot“ nicht anlegen (die
-- Datenbank lehnt den Wert ab); alles andere läuft unverändert.
-- Mehrfach ausführbar.
-- ════════════════════════════════════════════════════════════════════════

BEGIN;

DO $pruef$ BEGIN
  IF to_regclass('public.einreichungen') IS NULL THEN
    RAISE EXCEPTION 'Abbruch: public.einreichungen fehlt – zuerst 20261122_einreichungen.sql ausführen.';
  END IF;
END $pruef$;

-- bisherige CHECK-Regel(n) auf wettbewerb entfernen, egal wie sie heißen
DO $weg$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT con.conname
      FROM pg_constraint con
      JOIN pg_attribute att ON att.attrelid = con.conrelid AND att.attnum = ANY (con.conkey)
     WHERE con.conrelid = 'public.einreichungen'::regclass AND con.contype = 'c' AND att.attname = 'wettbewerb'
  LOOP
    EXECUTE format('ALTER TABLE public.einreichungen DROP CONSTRAINT %I', r.conname);
  END LOOP;
END $weg$;

ALTER TABLE public.einreichungen ADD CONSTRAINT einreichungen_wettbewerb_check
  CHECK (wettbewerb IN ('staatspreis', 'mercur', 'foerderung'));

COMMIT;

-- Erwartet: eine Zeile mit 'foerderung' in der Regel
SELECT conname, pg_get_constraintdef(oid) AS regel
  FROM pg_constraint
 WHERE conrelid = 'public.einreichungen'::regclass AND conname = 'einreichungen_wettbewerb_check';
