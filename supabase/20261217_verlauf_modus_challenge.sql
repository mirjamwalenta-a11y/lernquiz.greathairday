-- ════════════════════════════════════════════════════════════════════════
-- „Challenge der Woche“: neuer Wert 'challenge' für public.verlauf.modus
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- Erweitert nur die Werte-Prüfung verlauf_modus_werte um 'challenge'
-- (Lernquiz-Modus „Challenge der Woche“). Enthält auch 'drei' aus
-- 20261217_verlauf_modus_drei.sql – es reicht, diese Datei auszuführen.
-- Damit sieht die Meisterin die Challenge-Ergebnisse ihres Lehrlings, und die
-- Vergleiche mit den Vorwochen gelten über mehrere Geräte.
--
-- Keine neue Tabelle, keine neue Spalte, keine neue Regel: RLS und GRANTs
-- auf verlauf bleiben unverändert (Lehrling liest/legt an nur eigene Zeilen,
-- Meisterin alles, anon nichts). Die Ergebnisse der Meisterin stehen in der
-- bestehenden Tabelle lerntool_daten (typ 'challenge'; schreiben nur
-- ist_meisterin(), lesen alle Angemeldeten – bestehende Policies).
--
-- Der Code funktioniert auch ohne diese Migration: Das Lernquiz speichert
-- den Verlauf dann ohne Modus, und der Lehrling sieht seine Challenge-
-- Ergebnisse nur auf seinem Gerät.
-- Voraussetzung: 20261107_kompetenz_zuletzt_verlauf_modus.sql ist gelaufen.
-- Alles in einer Transaktion. Mehrfach ausführbar.
-- ════════════════════════════════════════════════════════════════════════

BEGIN;

ALTER TABLE public.verlauf DROP CONSTRAINT IF EXISTS verlauf_modus_werte;
ALTER TABLE public.verlauf
  ADD CONSTRAINT verlauf_modus_werte CHECK (modus IS NULL OR modus IN ('schnell', 'tief', 'lap', 'uebung', 'drei', 'challenge'));

COMMIT;

-- Kontrolle 1: Die Prüfung enthält jetzt 'drei' und 'challenge'.
SELECT pg_get_constraintdef(oid) FROM pg_constraint
WHERE conname = 'verlauf_modus_werte' AND conrelid = 'public.verlauf'::regclass;

-- Kontrolle 2: RLS ist auf verlauf weiterhin an (relrowsecurity = true).
SELECT relname, relrowsecurity FROM pg_class WHERE oid = 'public.verlauf'::regclass;
