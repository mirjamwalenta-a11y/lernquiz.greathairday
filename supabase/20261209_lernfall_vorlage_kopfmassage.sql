-- Eine weitere Vorlage für „Aus Fehlern lernen“ (Pflege & Kopfmassage).
-- Voraussetzung: 20261209_lernfall_vorlagen.sql. Keine neuen Rechte.
-- Mehrfach ausführbar: wird nicht doppelt angelegt.

INSERT INTO public.lernfall_vorlagen (kompetenz, titel, situation, frage, optionen, erklaerung)
SELECT 'pflege',
  'Kopfmassage Griffe vergessen',
  'Bei der Haarwäsche war die Kopfmassage deutlich zu kurz. Mehrere Griffe wurden ausgelassen, die Kundin hat es bemerkt.',
  'Was würdest du beim nächsten Mal anders machen?',
  '[{"t": "Die Massage weglassen, wenn wenig Zeit ist", "feedback": "Die Kopfmassage gehört zur Leistung. Die Kundin erwartet sie.", "richtig": false},
    {"t": "Die Griffe in fester Reihenfolge üben und die Zeit dafür einplanen", "feedback": "Genau. Mit einer festen Abfolge vergisst du keinen Griff.", "richtig": true},
    {"t": "Die Kundin fragen, welche Griffe sie möchte", "feedback": "Nach Druck und Wohlfühlen fragen ist gut. Die Abfolge solltest aber du sicher können.", "richtig": false}]'::jsonb,
  'Eine feste Reihenfolge sorgt dafür, dass jede Kundin die gleiche, vollständige Massage bekommt und du ruhig arbeiten kannst.'
WHERE NOT EXISTS (
  SELECT 1 FROM public.lernfall_vorlagen WHERE kompetenz = 'pflege' AND titel = 'Kopfmassage Griffe vergessen'
);

-- Kontrolle: erwartet 3 Vorlagen bei pflege
SELECT titel FROM public.lernfall_vorlagen WHERE kompetenz = 'pflege' ORDER BY titel;
