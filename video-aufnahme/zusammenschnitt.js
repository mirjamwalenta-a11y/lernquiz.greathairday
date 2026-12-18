// Alle Erklär-Videos zu einem Film zusammenschneiden, mit Titelkarten dazwischen.
//
//   node video-aufnahme/zusammenschnitt.js [ordner]
//
// Erwartet die Einzelvideos aus aufnahme.js im Ordner (Standard: videos) und
// schreibt dort great-hair-day-academy-gesamt.mp4. Die Titelkarten nutzen nur
// Farben und Schrift der App (Hintergrund #F8F4EA, Gold #896C32, Poppins).
const {chromium} = require('playwright');
const fs = require('fs');
const path = require('path');
const {execFileSync} = require('child_process');

const ORDNER = path.resolve(process.argv[2] || 'videos');
const AUS = path.join(ORDNER, 'great-hair-day-academy-gesamt.mp4');
const FPS = 25, W = 422, H = 658;
const KARTE_SEK = 3;

// Reihenfolge: erst lernt der Lehrling, dann sieht und bestätigt die Meisterin, am Ende der Nachweis
const TEILE = [
  {karte: {tag: 'Great Hair Day Academy', titel: 'Kompetenz sichtbar machen', text: 'Wie die Lern-App zeigt, was ein Lehrling kann – vom Quiz bis zum Ausbildungsbericht.', nr: ''}, sek: 4},
  {video: 'quiz-ablauf', karte: {tag: 'Teil 1 · Lehrling', titel: 'Quiz vom Start bis zur Auswertung', text: 'Fragen beantworten, sofort Rückmeldung, Fehler wiederholen.'}},
  {video: 'lehrling-fortschritt', karte: {tag: 'Teil 2 · Lehrling', titel: 'Der eigene Fortschritt', text: 'Die Kompetenz-Landkarte aus Sicht des Lehrlings.'}},
  {video: 'kompetenz-landkarte', karte: {tag: 'Teil 3 · Meisterin', titel: 'Kompetenz-Landkarte', text: '18 Kompetenzen: was sitzt, was im Salon gemacht wurde, was bestätigt ist.'}},
  {video: 'quiz-auswertung-verlauf', karte: {tag: 'Teil 4 · Meisterin', titel: 'Quiz-Auswertung und Verlauf', text: 'Jeder Durchlauf, jedes Thema, jedes Prüfgespräch.'}},
  {video: 'praxis-check', karte: {tag: 'Teil 5 · Meisterin', titel: 'Praxis-Check', text: 'Bei einer echten Behandlung zuschauen, abhaken, bestätigen.'}},
  {video: 'praxis-nachweis', karte: {tag: 'Teil 6 · Nachweis', titel: 'Praxis-Tagebuch und Auszug', text: 'Bestätigte Praxisstunden – zum Drucken oder als PDF.'}},
  {video: 'ausbildungsbericht', karte: {tag: 'Teil 7 · Nachweis', titel: 'Ausbildungsbericht', text: 'Die Entwicklung aller Lehrlinge in Zahlen.'}},
  {karte: {tag: 'Great Hair Day Academy', titel: 'Lernen, üben, bestätigen.', text: 'Alle gezeigten Lehrlinge und Daten sind Beispiele.'}, sek: 3.5}
];

function kartenHtml(k) {
  const fonts = 'file://' + path.join(__dirname, '..', 'fonts', 'poppins.css');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>
    html,body{margin:0;height:100%}
    body{background:#F8F4EA;font-family:Poppins,system-ui,sans-serif;display:flex;align-items:center;justify-content:center}
    .k{padding:0 34px;text-align:center}
    .tag{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#896C32;margin-bottom:14px}
    h1{font-size:27px;line-height:1.25;font-weight:600;color:#211D17;margin:0 0 14px}
    p{font-size:14px;line-height:1.55;color:#6B6455;margin:0}
    .linie{width:44px;height:3px;background:#896C32;border-radius:2px;margin:0 auto 18px}
  </style></head><body><div class="k"><div class="tag">${esc(k.tag)}</div><div class="linie"></div><h1>${esc(k.titel)}</h1><p>${esc(k.text)}</p></div></body></html>`;
}

(async () => {
  const tmp = path.join(ORDNER, '.schnitt');
  fs.rmSync(tmp, {recursive: true, force: true});
  fs.mkdirSync(tmp, {recursive: true});
  const browser = await chromium.launch();
  const page = await browser.newPage({viewport: {width: W, height: H}, deviceScaleFactor: 2});
  const liste = [];
  for (let i = 0; i < TEILE.length; i++) {
    const t = TEILE[i];
    // Titelkarte als Standbild, mit Ein- und Ausblenden
    const html = path.join(tmp, 'karte' + i + '.html');
    fs.writeFileSync(html, kartenHtml(t.karte));
    await page.goto('file://' + html);
    await page.evaluate(() => document.fonts.ready);
    const png = path.join(tmp, 'karte' + i + '.png');
    await page.screenshot({path: png});
    const sek = t.sek || KARTE_SEK;
    const clip = path.join(tmp, 'teil' + i + 'a.mp4');
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-loop', '1', '-framerate', String(FPS), '-i', png, '-t', String(sek),
      '-vf', `fade=in:st=0:d=0.4,fade=out:st=${sek - 0.4}:d=0.4,format=yuv420p`, '-c:v', 'libx264', '-crf', '20', '-r', String(FPS), clip]);
    liste.push(clip);
    if (t.video) {
      const v = path.join(ORDNER, t.video + '.mp4');
      if (!fs.existsSync(v)) { console.log('fehlt:', v, '– zuerst aufnahme.js laufen lassen'); process.exitCode = 1; continue; }
      liste.push(v);
    }
  }
  await browser.close();
  const txt = path.join(tmp, 'liste.txt');
  fs.writeFileSync(txt, liste.map(f => "file '" + f.replace(/'/g, "'\\''") + "'").join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', txt,
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-r', String(FPS), '-movflags', '+faststart', AUS]);
  fs.rmSync(tmp, {recursive: true, force: true});
  const dauer = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', AUS]).toString().trim();
  console.log('fertig:', AUS, Math.round(+dauer) + ' s');
})();
