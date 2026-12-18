// Erklär-Videos der Lern-App mit erfundenen Demo-Daten aufnehmen.
//
//   python3 -m http.server 8765        (im Repo-Ordner, in einem zweiten Terminal)
//   node video-aufnahme/aufnahme.js [ziel-ordner] [video-name …]
//
// Braucht Playwright (Chromium) und ffmpeg. Die Seite läuft lokal; alle
// Supabase-Anfragen beantwortet supabase-attrappe.js aus demo-daten.js –
// es werden keine echten Lehrlinge, Namen oder Lernstände gezeigt.
//
// Aufnahme Bild für Bild (Screenshot je Bild, 25 Bilder/s), damit das Video
// scharf und ruckelfrei wird – wie ein Handy-Bildschirm 422×658 bei 2-facher Dichte.
const {chromium} = require('playwright');
const fs = require('fs');
const path = require('path');
const {execFileSync} = require('child_process');
const {daten, LENA, LENA_USER} = require('./demo-daten.js');
const {anhaengen} = require('./supabase-attrappe.js');

const BASIS = process.env.BASIS_URL || 'http://localhost:8765/';
const FPS = 25;
const ZIEL = path.resolve(process.argv[2] || 'videos');
const NUR = process.argv.slice(3);
const W = 422, H = 658;

// Untertitel-Balken wie im bisherigen Video (nur für die Aufnahme, nicht Teil der App)
const UT_CSS = '#vid-ut{position:fixed;left:10px;right:10px;bottom:var(--ut-unten,16px);z-index:99999;background:rgba(48,38,24,.93);color:#fff;' +
  'font:600 15px/1.35 Poppins,system-ui,sans-serif;text-align:center;padding:11px 16px;border-radius:14px;pointer-events:none;' +
  'transition:opacity .35s}#vid-ut[hidden]{display:block;opacity:0}' +
  '#vid-tap{position:fixed;z-index:99998;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(137,108,50,.35);' +
  'border:2px solid rgba(137,108,50,.8);pointer-events:none;transition:transform .45s,opacity .45s}';

class Film {
  constructor(page, name) {
    this.page = page; this.name = name; this.n = 0;
    this.dir = path.join(ZIEL, '.bilder-' + name);
    fs.rmSync(this.dir, {recursive: true, force: true});
    fs.mkdirSync(this.dir, {recursive: true});
    this.letztes = null;
  }
  datei(i) { return path.join(this.dir, String(i).padStart(5, '0') + '.png'); }
  async bild() {
    const f = this.datei(this.n++);
    await this.page.screenshot({path: f});
    this.letztes = f;
  }
  // Standbild: das letzte Bild kopieren (spart Zeit)
  async halten(sek) {
    if (!this.letztes) await this.bild();
    const anzahl = Math.round(sek * FPS);
    for (let i = 0; i < anzahl; i++) fs.copyFileSync(this.letztes, this.datei(this.n++));
  }
  // Mehrere Bilder echt aufnehmen (für Übergänge/Animationen der Seite)
  async laufen(sek) { const a = Math.round(sek * FPS); for (let i = 0; i < a; i++) await this.bild(); }
  async untertitel(text, unten) {
    await this.page.evaluate(([t, css, u]) => {
      if (!document.getElementById('vid-css')) { const s = document.createElement('style'); s.id = 'vid-css'; s.textContent = css; document.head.appendChild(s); }
      let e = document.getElementById('vid-ut');
      if (!e) { e = document.createElement('div'); e.id = 'vid-ut'; document.body.appendChild(e); }
      if (u != null) document.documentElement.style.setProperty('--ut-unten', u + 'px');
      e.hidden = !t; if (t) e.textContent = t;
    }, [text, UT_CSS, unten]);
    await this.page.waitForTimeout(400);
  }
  // Weich scrollen (Fenster oder bis ein Element oben steht)
  async scrollen(ziel, sek) {
    const start = await this.page.evaluate(() => window.scrollY);
    let y = ziel;
    if (typeof ziel === 'string') {
      y = await this.page.evaluate(sel => { const e = document.querySelector(sel); return e ? e.getBoundingClientRect().top + window.scrollY - 70 : window.scrollY; }, ziel);
    }
    y = Math.max(0, Math.min(y, await this.page.evaluate(() => document.documentElement.scrollHeight - innerHeight)));
    const a = Math.max(1, Math.round((sek || Math.min(4, 0.8 + Math.abs(y - start) / 450)) * FPS));
    for (let i = 1; i <= a; i++) {
      const t = i / a, e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      await this.page.evaluate(v => window.scrollTo(0, v), start + (y - start) * e);
      await this.bild();
    }
  }
  // Zu einer Überschrift/einem Text scrollen (kleinstes sichtbares Element mit diesem Text)
  async zuText(text, sek, abstand) {
    const y = await this.page.evaluate(([t, a]) => {
      const alle = [...document.querySelectorAll('body *')].filter(e => e.offsetParent !== null && e.textContent.trim().toLowerCase().startsWith(t.toLowerCase()));
      const e = alle.filter(x => ![...x.children].some(c => alle.includes(c)))[0];
      return e ? e.getBoundingClientRect().top + scrollY - a : null;
    }, [text, abstand == null ? 24 : abstand]);
    if (y == null) { console.log('  Text nicht gefunden:', text); return; }
    await this.scrollen(y, sek);
  }
  // Antippen mit kleinem Kreis, damit man sieht, wo getippt wird
  async tippen(sel, warten) {
    const loc = typeof sel === 'string' ? this.page.locator(sel).first() : sel;
    await loc.scrollIntoViewIfNeeded();
    const b = await loc.boundingBox();
    await this.page.evaluate(([x, y]) => {
      let t = document.getElementById('vid-tap');
      if (!t) { t = document.createElement('div'); t.id = 'vid-tap'; document.body.appendChild(t); }
      t.style.transition = 'none'; t.style.left = x + 'px'; t.style.top = y + 'px'; t.style.opacity = '1'; t.style.transform = 'scale(.6)';
    }, [b.x + b.width / 2, b.y + b.height / 2]);
    await this.laufen(0.25);
    await this.page.evaluate(() => { const t = document.getElementById('vid-tap'); t.style.transition = ''; t.style.transform = 'scale(1.4)'; t.style.opacity = '0'; });
    await loc.click();
    await this.page.waitForTimeout(warten || 1200);
    await this.page.evaluate(() => { const t = document.getElementById('vid-tap'); if (t) t.style.opacity = '0'; });
  }
  fertig() {
    const aus = path.join(ZIEL, this.name + '.mp4');
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(this.dir, '%05d.png'),
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', aus]);
    fs.rmSync(this.dir, {recursive: true, force: true});
    console.log('fertig:', aus, (this.n / FPS).toFixed(1) + ' s');
  }
}

async function neueSeite(browser, userId) {
  const db = daten();
  // Stand der Verhaltensregeln aus salon-regeln.js übernehmen, damit „bestätigt“ angezeigt wird
  const m = /stand:\s*'([^']+)'/.exec(fs.readFileSync(path.join(__dirname, '..', 'salon-regeln.js'), 'utf8'));
  db.regeln_bestaetigung.forEach(r => { r.stand = m ? m[1] : r.stand; });
  const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, locale: 'de-AT', timezoneId: 'Europe/Vienna'});
  // Nichts nach außen: nur die lokale Seite und die Attrappe
  await ctx.route(u => u.hostname !== 'localhost' && !/supabase\.co$/.test(u.hostname), r => r.abort());
  await anhaengen(ctx, db, userId);
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('  Seitenfehler:', e.message));
  return {ctx, page};
}

async function meisterinStart(page) {
  await page.goto(BASIS + 'lernquiz.html');
  await page.waitForSelector('#dl-' + LENA, {timeout: 15000});
  await page.waitForTimeout(800);
}
async function lenaOeffnen(f, reiter) {
  await f.tippen('#dl-' + LENA, 2200);
  await f.page.evaluate(() => window.scrollTo(0, 0));
  if (reiter) await f.page.locator('#detail-inhalt [data-dtab="' + reiter + '"]').click();
  await f.page.waitForTimeout(400);
}

const VIDEOS = {
  // 1 · Kompetenz-Landkarte: was sitzt, was bestätigt ist
  'kompetenz-landkarte': async (f) => {
    await meisterinStart(f.page);
    await f.untertitel('Alle Lehrlinge und was heute ansteht – auf einen Blick');
    await f.halten(3);
    await f.untertitel('Je Lehrling: 18 Kompetenzen, Quiz, Wochenziel');
    await f.scrollen('#dl-' + 'demo-lena-0000-0000-000000000001', 2);
    await f.halten(3);
    await f.untertitel('Lena antippen: der ganze Lernstand');
    await f.halten(1);
    await lenaOeffnen(f, 'karte');
    await f.untertitel('Kopfzeile: Lehrjahr, Anzahl Quizze, zuletzt aktiv');
    await f.laufen(0.4); await f.halten(2.6);
    await f.untertitel('„Wo braucht dich Lena?“ – was als Nächstes zu prüfen ist');
    await f.scrollen('#detail-inhalt .mb-wb', 1.5);
    await f.halten(3.5);
    await f.untertitel('Kompetenz-Landkarte: bestätigt, auf dem Weg, begonnen, offen');
    await f.scrollen(await f.page.evaluate(() => { const e = document.querySelector('#detail-inhalt [data-dpanel="karte"] .mb-wb + .mb-ampel-txt'); return e.getBoundingClientRect().top + scrollY - 20; }), 1.8);
    await f.halten(3.5);
    await f.untertitel('Je Kompetenz: Quiz-Wissen, Praxis im Salon, Bestätigung der Meisterin');
    await f.scrollen(await f.page.evaluate(() => scrollY + 320), 2.5);
    await f.halten(3);
    await f.untertitel('Grün heißt: von der Meisterin im Praxis-Check oder Prüfgespräch bestätigt');
    await f.scrollen(await f.page.evaluate(() => scrollY + 420), 3);
    await f.halten(3.5);
    await f.untertitel('Bis zum Schnitt- und Formbereich – lückenlos nachvollziehbar');
    await f.scrollen(await f.page.evaluate(() => document.querySelector('#detail-inhalt .mb-d-details').getBoundingClientRect().top + scrollY - innerHeight + 130), 3);
    await f.halten(3);
  },

  // 2 · Quiz-Auswertung und Verlauf
  'quiz-auswertung-verlauf': async (f) => {
    await meisterinStart(f.page);
    await lenaOeffnen(f, 'karte');
    await f.untertitel('Quiz-Auswertung von Lena');
    await f.halten(2);
    await f.tippen('#detail-inhalt [data-dtab="verl"]', 600);
    await f.untertitel('Verlauf: jeder Quiz-Durchlauf mit Datum, Art und Punkten');
    await f.laufen(0.3); await f.halten(3.2);
    await f.untertitel('Schwache Themen werden gleich darunter genannt');
    await f.scrollen('#detail-inhalt [data-dpanel="verl"]', 1.5);
    await f.halten(3);
    await f.untertitel('Übungsrunden, 3-Minuten-Quiz und LAP-Simulation – alles im Verlauf');
    await f.scrollen(await f.page.evaluate(() => scrollY + 380), 2.5);
    await f.halten(3.5);
    await f.page.evaluate(() => window.scrollTo(0, 0));
    await f.tippen('#detail-inhalt [data-dtab="karte"]', 600);
    await f.untertitel('„Zahlen pro Thema“: richtig, falsch, Durchläufe je Quiz-Thema');
    await f.scrollen('#detail-inhalt .mb-d-details', 2.5);
    await f.tippen('#detail-inhalt .mb-d-details summary', 700);
    await f.laufen(0.3); await f.halten(2.5);
    await f.scrollen(await f.page.evaluate(() => scrollY + 300), 2);
    await f.halten(3);
    await f.untertitel('Ein Thema „sitzt“ erst, wenn es über mehrere Tage gut läuft');
    await f.scrollen(await f.page.evaluate(() => scrollY + 450), 3);
    await f.halten(3.5);
    await f.page.evaluate(() => window.scrollTo(0, 0));
    await f.tippen('#detail-inhalt [data-dtab="gespr"]', 600);
    await f.untertitel('Gespräche: Prüfgespräche und Praxis-Checks mit Ergebnis');
    await f.laufen(0.3); await f.halten(2.5);
    await f.scrollen('#detail-inhalt [data-dpanel="gespr"]', 1.5);
    await f.halten(2.5);
    await f.untertitel('Mit Notiz der Meisterin – so wird Wissen persönlich bestätigt');
    await f.scrollen(await f.page.evaluate(() => scrollY + 420), 3);
    await f.halten(3.5);
  },

  // 3 · Praxis-Nachweis: Tagebuch und Auszug
  'praxis-nachweis': async (f) => {
    await meisterinStart(f.page);
    await lenaOeffnen(f, 'praxis');
    await f.untertitel('Praxis-Tagebuch: was Lena im Salon gemacht hat');
    await f.halten(2.5);
    await f.untertitel('Lena trägt ein, die Meisterin bestätigt');
    await f.scrollen('#detail-inhalt [data-dpanel="praxis"] .karte, #detail-inhalt [data-dpanel="praxis"] > div:nth-child(2)', 1.5);
    await f.halten(3);
    await f.untertitel('Jede Behandlung mit Datum, Dauer und Details');
    await f.scrollen(await f.page.evaluate(() => scrollY + 500), 3);
    await f.halten(2.5);
    await f.page.evaluate(() => window.scrollTo(0, 0));
    await f.untertitel('„Auszug & Nachweis“ öffnen');
    await f.tippen('#pt-auszug-detail', 1800);
    await f.page.evaluate(() => window.scrollTo(0, 0));
    await f.untertitel('Bestätigte Praxisstunden im aktuellen Lehrjahr');
    await f.laufen(0.3); await f.halten(3);
    await f.untertitel('Stunden pro Bereich – Damenschnitt, Föhnen, Farbe …');
    await f.zuText('Stunden pro Bereich', 2.2);
    await f.halten(3.5);
    await f.untertitel('Zum Drucken oder als PDF: Ausbildungsnachweis für Basiskompetenzen und LAP');
    await f.zuText('🖨 Drucken / als PDF speichern', 1.8, 300);
    await f.halten(3.5);
    await f.untertitel('Alle Einträge nach Monat – lückenlos belegt');
    await f.zuText('Alle Einträge', 2);
    await f.halten(2);
    await f.scrollen(await f.page.evaluate(() => scrollY + 450), 3);
    await f.halten(2);
  },

  // 4 · Ausbildungsbericht: Entwicklung in Zahlen
  'ausbildungsbericht': async (f) => {
    await meisterinStart(f.page);
    await f.untertitel('Berichte & Projekte → Ausbildungsbericht');
    await f.scrollen('[data-mb-bereich="s-b-berichte"]', 2);
    await f.tippen('[data-mb-bereich="s-b-berichte"]', 900);
    await f.tippen('#btn-mb-bericht', 2200);
    await f.page.evaluate(() => window.scrollTo(0, 0));
    await f.untertitel('Die Entwicklung aller Lehrlinge in Zahlen');
    await f.laufen(0.3); await f.halten(3);
    await f.untertitel('Wie oft geübt wurde und ob das Wochenziel erreicht wurde');
    await f.zuText('Was dieser Bericht sichtbar macht', 2.5);
    await f.halten(4);
    await f.untertitel('Lernerfolg: Anteil richtiger Antworten am Anfang und heute');
    await f.zuText('3 · Entwicklung wird sichtbar', 1.5);
    await f.halten(4);
    await f.untertitel('Prüfgespräche, Praxis-Checks und bestätigte Praxisstunden');
    await f.zuText('Persönliche Begleitung und Praxis', 1.8);
    await f.halten(4);
    await f.untertitel('Verlauf pro Monat: Quizze, richtig, Praxis, Gespräche');
    await f.zuText('Verlauf pro Monat', 1.8);
    await f.halten(4);
    await f.untertitel('Einzelverläufe – auf Wunsch ohne Namen, z. B. für Einreichungen');
    await f.zuText('Einzelverläufe', 2);
    await f.halten(4);
    await f.untertitel('Drucken oder als PDF speichern');
    await f.zuText('🖨 Drucken / als PDF speichern', 2, 300);
    await f.halten(3);
  },

  // 5 · Sicht des Lehrlings: Mein Weg / Fortschritt im Lern-Tool
  'lehrling-fortschritt': async (f) => {
    await f.page.goto(BASIS + 'lerntool.html#meinweg');
    await f.page.waitForTimeout(4000);
    await f.untertitel('So sieht Lena ihren eigenen Fortschritt', 84);
    await f.halten(3);
    const fort = f.page.locator('#p-b-meinweg button', {hasText: 'Fortschritt'}).first();
    if (await fort.isVisible().catch(() => false)) {
      await f.untertitel('Mein Weg → Fortschritt', 84);
      await f.tippen(fort, 2000);
    } else {
      await f.page.evaluate(() => typeof zeige === 'function' && zeige('progress'));
      await f.page.waitForTimeout(2000);
    }
    await f.page.evaluate(() => window.scrollTo(0, 0));
    await f.untertitel('Ihre Kompetenz-Landkarte – dieselbe Rechnung wie bei der Meisterin', 84);
    await f.laufen(0.3); await f.halten(3.5);
    await f.untertitel('Was sitzt, was noch fehlt – und was sie als Nächstes übt', 84);
    await f.scrollen(await f.page.evaluate(() => scrollY + 420), 3);
    await f.halten(3.5);
    await f.untertitel('Motiviert durch sichtbaren Fortschritt', 84);
    await f.zuText('Schnitt & Form', 3);
    await f.halten(3);
  }
};

(async () => {
  fs.mkdirSync(ZIEL, {recursive: true});
  const browser = await chromium.launch();
  for (const [name, ablauf] of Object.entries(VIDEOS)) {
    if (NUR.length && !NUR.includes(name)) continue;
    console.log('Aufnahme:', name);
    const {ctx, page} = await neueSeite(browser, name === 'lehrling-fortschritt' ? LENA_USER : 'demo-meisterin');
    const f = new Film(page, name);
    try { await ablauf(f); await f.untertitel(''); await f.laufen(0.4); f.fertig(); }
    catch (e) { console.log('  Fehler in', name + ':', e.message); }
    await ctx.close();
  }
  await browser.close();
})();
