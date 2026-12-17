-- ════════════════════════════════════════════════════════════════════════
-- „3 Minuten am Tag“: neuer Wert 'drei' für public.verlauf.modus
-- (Supabase-Projekt wrxlaltgtgkdomklgrlj)
--
-- Erweitert nur die Werte-Prüfung verlauf_modus_werte aus
-- 20261107_kompetenz_zuletzt_verlauf_modus.sql um 'drei'
-- (Lernquiz-Modus „3 Minuten am Tag“). Damit zählt die Serie
-- „Tage in Folge“ auch über mehrere Geräte.
--
-- Enthält auch 'challenge' (Challenge der Woche), damit die Reihenfolge der
-- beiden Migrationen vom 2026-12-17 egal ist.
--
-- Keine neue Tabelle, keine neue Spalte, keine neue Regel: RLS und GRANTs
-- auf verlauf bleiben unverändert (Lehrling liest/legt an nur eigene Zeilen,
-- Meisterin alles, anon nichts).
--
-- Der Code funktioniert auch ohne diese Migration: Das Lernquiz speichert
-- den Verlauf dann ohne Modus, und die Serie zählt nur auf dem Gerät.
-- Voraussetzung: 20261107_kompetenz_zuletzt_verlauf_modus.sql ist gelaufen.
-- Alles in einer Transaktion. Mehrfach ausführbar.
-- ════════════════════════════════════════════════════════════════════════

BEGIN;

ALTER TABLE public.verlauf DROP CONSTRAINT IF EXISTS verlauf_modus_werte;
ALTER TABLE public.verlauf
  ADD CONSTRAINT verlauf_modus_werte CHECK (modus IS NULL OR modus IN ('schnell', 'tief', 'lap', 'uebung', 'drei', 'challenge'));

COMMIT;

-- Kontrolle 1: Die Prüfung enthält jetzt 'drei'.
SELECT pg_get_constraintdef(oid) FROM pg_constraint
WHERE conname = 'verlauf_modus_werte' AND conrelid = 'public.verlauf'::regclass;

-- Kontrolle 2: RLS ist auf verlauf weiterhin an (relrowsecurity = true).
SELECT relname, relrowsecurity FROM pg_class WHERE oid = 'public.verlauf'::regclass;
