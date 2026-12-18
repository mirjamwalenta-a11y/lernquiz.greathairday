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
    if (text === null) return;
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
  // Fester Zufall: jede Aufnahme zeigt dieselben Fragen in derselben Reihenfolge
  await ctx.addInitScript(() => { let a = 20261218; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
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

  // 6 · Quiz vom Start bis zur Auswertung (Sicht des Lehrlings)
  'quiz-ablauf': async (f) => {
    const p = f.page;
    await p.goto(BASIS + 'lernquiz.html');
    await p.waitForSelector('#btn-quiz-los:visible', {timeout: 15000});
    await p.waitForTimeout(2500);
    // Abzeichen-Meldungen von früher (Demo hat keine gemerkten Abzeichen) wegklicken
    await p.evaluate(() => { if (window.SP_Q) SP_Q.length = 0; document.getElementById('sp-overlay').classList.remove('an'); });
    await p.waitForTimeout(500);
    await f.untertitel('Lena startet ein Quiz', 84);
    await f.halten(2.5);
    await f.untertitel('Lehrjahr und Modus wählen');
    await f.tippen('#lj2', 500);
    await f.laufen(0.3);
    await f.tippen('#mod-schnell', 500);
    await f.halten(1.2);
    await f.untertitel('Schnell-Check: 10 Fragen aus dem 2. Lehrjahr');
    await f.tippen('#btn-quiz-los', 900);
    await p.evaluate(() => window.scrollTo(0, 0));

    // Aktuelle Frage beantworten. art: 'richtig' | 'falsch'; mitBild: echt aufnehmen
    const frage = () => p.evaluate(() => { const q = QFRAGEN[QIDX]; return {t: q.t, r: q.r, n: q.o ? q.o.length : 0, ml: q.ml || '', zusatz: !!q.haupt}; });
    async function mc(q, richtig, mitBild) {
      const wahl = richtig ? q.r : (q.r + 1) % q.n;
      const knopf = p.locator('#q-antwort .opt[data-orig="' + wahl + '"]');
      if (mitBild) { await f.tippen(knopf, 500); await f.halten(1); await f.tippen('#btn-sicher', 700); }
      else { await knopf.click(); await p.click('#btn-sicher'); }
    }
    async function offen(q, mitBild) {
      // Antwort aus der Musterlösung (gekürzt), damit die Auswertung Punkte findet
      const text = q.ml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 170);
      if (mitBild) {
        await f.tippen('#ta-antwort', 300);
        for (let i = 6; i <= text.length + 5; i += 6) {
          await p.fill('#ta-antwort', text.slice(0, i));
          await f.bild();
        }
        await f.halten(1);
        await f.tippen('#btn-senden', 700);
      } else { await p.fill('#ta-antwort', text); await p.click('#btn-senden'); }
    }
    async function weiter(mitBild) {
      const b = p.locator('#q-btns button.btn-g').last();
      if (mitBild) await f.tippen(b, 700); else { await b.click(); await p.waitForTimeout(250); }
      await p.evaluate(() => window.scrollTo(0, 0));
    }
    async function feedbackZeigen(sek) {
      await f.laufen(0.3);
      await f.halten(1.2);
      await f.scrollen(await p.evaluate(() => { const e = document.getElementById('q-feedback'); return e.getBoundingClientRect().bottom + scrollY - innerHeight + 140; }), 1.2);
      await f.halten(sek || 2.5);
    }

    // Je eine Frage ausführlich: Multiple Choice richtig, offene Frage, „sicher, aber falsch“.
    // Danach der Rest im Zeitraffer.
    const gezeigt = {mc: false, of: false, falsch: false, zusatz: false};
    let zeitraffer = false, q;
    for (let schritt = 0; schritt < 40; schritt++) {
      if (schritt > 0) {
        const btxt = await p.locator('#q-btns button.btn-g').last().textContent().catch(() => '');
        if (/Auswertung|wiederholen/.test(btxt)) break;
        await weiter(!zeitraffer);
      }
      q = await frage();
      if (zeitraffer) {
        if (q.t === 'mc') await mc(q, true, false); else await offen(q, false);
        await p.waitForTimeout(200);
        await f.laufen(0.4);
        continue;
      }
      await f.halten(1);
      if (q.zusatz && !gezeigt.zusatz) {
        gezeigt.zusatz = true;
        await f.untertitel('Zusatzfrage: Hat sie es verstanden – oder nur auswendig gelernt?');
        await f.halten(2);
      }
      if (q.t === 'of' && !gezeigt.of) {
        gezeigt.of = true;
        await f.untertitel('Offene Fragen: in eigenen Worten antworten');
        await offen(q, true);
        await f.untertitel('Punkte und Musterlösung zum Vergleich');
        await feedbackZeigen(3);
      } else if (q.t === 'mc' && !gezeigt.mc) {
        gezeigt.mc = true;
        await f.untertitel('Antwort wählen – und sagen, wie sicher man ist');
        await mc(q, true, true);
        await f.untertitel('Sofort Rückmeldung mit Erklärung');
        await feedbackZeigen(2.5);
      } else if (q.t === 'mc' && !gezeigt.falsch) {
        gezeigt.falsch = true;
        await f.untertitel('Auch Fehler zählen: „sicher, aber falsch“ wird erkannt');
        await mc(q, false, true);
        await feedbackZeigen(3);
      } else {
        await f.untertitel('Frage für Frage …');
        if (q.t === 'mc') await mc(q, true, false); else await offen(q, false);
        await f.laufen(0.3); await f.halten(0.8);
      }
      if (gezeigt.mc && gezeigt.of && gezeigt.falsch) {
        await f.untertitel('… und so weiter bis Frage 10');
        zeitraffer = true;
      }
    }
    // Wiederholungsrunde für die falschen Fragen
    const btxt = await p.locator('#q-btns button.btn-g').last().textContent();
    if (/wiederholen/.test(btxt)) {
      await f.untertitel('Falsche Fragen kommen gleich nochmal');
      await f.halten(1.5);
      await weiter(true);
      await f.laufen(0.5);
      for (let i = 0; i < 10; i++) {
        q = await frage();
        await f.untertitel(i === 0 ? 'Diesmal richtig – so festigt sich das Wissen' : null);
        if (q.t === 'mc') await mc(q, true, i === 0); else await offen(q, i === 0);
        if (i === 0) await feedbackZeigen(2);
        const t2 = await p.locator('#q-btns button.btn-g').last().textContent();
        if (/Auswertung/.test(t2)) break;
        await weiter(false);
      }
    }
    await f.untertitel('Zur Auswertung');
    await weiter(true);
    await p.waitForTimeout(1500);
    await p.evaluate(() => window.scrollTo(0, 0));
    if (await p.locator('#sp-overlay.an').count()) {
      await f.untertitel('Neues Abzeichen freigeschaltet');
      await f.laufen(0.4); await f.halten(2.5);
      await f.tippen('#sp-overlay .sp-weiter', 900);
      await p.evaluate(() => { if (window.SP_Q) SP_Q.length = 0; document.getElementById('sp-overlay').classList.remove('an'); });
      await p.waitForTimeout(500);
    }
    await f.untertitel('Ergebnis: Note, richtige Antworten und Punkte');
    await f.laufen(0.3); await f.halten(3.5);
    await f.untertitel('Stand je Thema – wird automatisch gespeichert');
    await f.zuText('Fortschritt pro Thema', 2.2);
    await f.halten(3.5);
    await f.untertitel('Jede einzelne Frage – richtig, geraten oder falsch');
    await f.zuText('Einzelfragen', 2.2);
    await f.halten(2);
    await f.scrollen(await p.evaluate(() => scrollY + 420), 3);
    await f.halten(2.5);
    await f.untertitel('Die Meisterin sieht das Ergebnis sofort im Verlauf');
    await f.halten(3);
  },

  // 7 · Praxis-Check beim Abhaken (Meisterin schaut bei einer echten Behandlung zu)
  'praxis-check': async (f) => {
    const p = f.page;
    await meisterinStart(p);
    await lenaOeffnen(f, 'karte');
    await f.untertitel('Lena hat schon 4 Damenschnitte im Salon gemacht');
    await f.halten(1.5);
    await f.zuText('Schnitt & Form', 2.2, 30);
    await f.halten(3);
    await f.untertitel('Kompetenz antippen: Praxis-Check starten');
    await f.halten(1);
    await f.tippen('#detail-inhalt [data-komp="damenschnitt"]', 900);
    await p.evaluate(() => window.scrollTo(0, 0));
    await f.untertitel('Die Meisterin schaut bei einer echten Behandlung zu');
    await f.laufen(0.3); await f.halten(2.5);
    await f.untertitel('Punkt für Punkt abhaken, was Lena richtig macht');
    for (let i = 0; i < 8; i++) {
      await f.tippen('[data-px-ok="' + i + '"]', 350);
      await f.laufen(0.25);
      await f.halten(0.35);
    }
    await f.untertitel('Dauer eintragen – mit Lenas Sollzeit verglichen');
    await f.zuText('Dauer der Behandlung', 1.5, 120);
    await f.tippen('#px-dauer', 300);
    for (const t of ['4', '45']) { await p.fill('#px-dauer', t); await f.bild(); await f.bild(); await f.bild(); }
    await p.dispatchEvent('#px-dauer', 'change');
    await p.waitForTimeout(300);
    await f.halten(2);
    await f.untertitel('Notiz für Lena – sie sieht sie im eigenen Verlauf');
    await f.tippen('#px-notiz', 300);
    const notiz = 'Abteilungen jetzt sauber, Form auf beiden Seiten gleich. Super!';
    for (let i = 3; i <= notiz.length + 2; i += 3) { await p.fill('#px-notiz', notiz.slice(0, i)); await f.bild(); }
    await f.halten(1);
    await f.untertitel('Alle Punkte ✓ – Vorschlag: Sicher');
    await f.zuText('Wie sicher war die Behandlung?', 1.2, 200);
    await f.halten(2);
    await f.tippen('[data-px-erg="verstanden"]', 1500);
    await p.evaluate(() => window.scrollTo(0, 0));
    await f.untertitel('Gespeichert: 8 von 8 Punkten, 45 Minuten');
    await f.laufen(0.3); await f.halten(3.5);
    await f.untertitel('Zurück zu Lena');
    await f.tippen('#px-fertig', 2200);
    await p.locator('#detail-inhalt [data-dtab="karte"]').click();
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(300);
    await f.untertitel('Damenschnitt ist jetzt bestätigt');
    await f.zuText('Schnitt & Form', 2.2, 30);
    await f.halten(4);
    await f.untertitel('Nachweis im Reiter „Gespräche“ – mit Datum, Ergebnis und Notiz');
    await p.evaluate(() => window.scrollTo(0, 0));
    await f.tippen('#detail-inhalt [data-dtab="gespr"]', 700);
    await f.scrollen('#detail-inhalt [data-dpanel="gespr"]', 1.5);
    await f.halten(4);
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
    const alsLena = name === 'lehrling-fortschritt' || name === 'quiz-ablauf';
    const {ctx, page} = await neueSeite(browser, alsLena ? LENA_USER : 'demo-meisterin');
    const f = new Film(page, name);
    try { await ablauf(f); await f.untertitel(''); await f.laufen(0.4); f.fertig(); }
    catch (e) { console.log('  Fehler in', name + ':', e.message); }
    await ctx.close();
  }
  await browser.close();
})();
