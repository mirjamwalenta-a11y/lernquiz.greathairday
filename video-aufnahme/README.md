# Erklär-Videos aufnehmen

Kurze Hochformat-Videos (844 × 1316, mit Untertitel-Balken) aus der echten
App, aber mit **erfundenen Demo-Daten** (Lehrlinge „Lena“ und „Mia“).
Es werden keine echten Personen, Lernstände oder Zugangsdaten gezeigt:
`supabase-attrappe.js` beantwortet alle Supabase-Anfragen lokal aus
`demo-daten.js`, alle anderen Verbindungen nach außen sind gesperrt.

Videos:

| Name | Inhalt |
|---|---|
| `kompetenz-landkarte` | Übersicht → Lena → 18 Kompetenzen, „Wo braucht dich Lena?“ |
| `quiz-auswertung-verlauf` | Quiz-Verlauf, Zahlen pro Thema, Prüfgespräche & Praxis-Checks |
| `praxis-nachweis` | Praxis-Tagebuch, Auszug & Nachweis (Stunden pro Bereich) |
| `ausbildungsbericht` | Ausbildungsbericht mit Verlauf pro Monat |
| `lehrling-fortschritt` | Sicht des Lehrlings: Mein Weg → Kompetenz-Landkarte |
| `quiz-ablauf` | Quiz vom Start bis zur Auswertung (Schnell-Check, 2. Lehrjahr) |
| `praxis-check` | Praxis-Check Damenschnitt abhaken → Kompetenz wird bestätigt |

## Aufnehmen

```
python3 -m http.server 8765          # im Repo-Ordner, eigenes Terminal
node video-aufnahme/aufnahme.js videos                    # alle
node video-aufnahme/aufnahme.js videos praxis-nachweis    # nur eines
```

Alle zu einem Film mit Titelkarten zusammenschneiden (nach der Aufnahme):

```
node video-aufnahme/zusammenschnitt.js videos   # → videos/great-hair-day-academy-gesamt.mp4
```

Braucht Node mit Playwright (Chromium) und ffmpeg. Abläufe und Untertitel
stehen in `aufnahme.js` unter `VIDEOS`. Die fertigen Videos nicht ins
Repo committen (GitHub Pages würde sie öffentlich ausliefern).
