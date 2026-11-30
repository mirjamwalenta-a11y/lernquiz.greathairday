// Lernzeit: zählt, wie lange ein Lehrling auf dieser Lernseite aktiv lernt,
// und meldet die Summe alle paar Minuten an die Datenbank
// (supabase/20261130_lernzeit.sql, Funktion lernzeit_melden).
//
// Gezählt wird nur, solange die Seite sichtbar ist UND in den letzten zwei
// Minuten bedient wurde (tippen, klicken, scrollen, schreiben). Wer die App
// offen liegen lässt, sammelt keine Zeit. Gemeldet werden nur Sekunden pro
// Bereich – keine Inhalte, keine einzelnen Klicks.
//
// Wer der Lehrling ist, entscheidet der Server (auth.uid()), nicht diese
// Datei. Ohne Lehrlings-Login (Meisterin, Gast) oder ohne die Migration
// passiert nichts. Der Server rechnet nie mehr dazu, als wirklich vergangen ist.
//
// Einbinden:  <script src="lernzeit.js?v=…" data-bereich="farblabor" defer></script>
// data-bereich muss in der Liste von lernzeit_melden() stehen, sonst zählt es als „sonstiges“.
(function () {
  var me = document.currentScript;
  var BEREICH = (me && me.getAttribute('data-bereich')) ||
    (location.pathname.split('/').pop() || 'lernquiz').replace(/\.html?$/, '').toLowerCase();
  var SB_URL = 'https://wrxlaltgtgkdomklgrlj.supabase.co';
  var SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndyeGxhbHRndGdrZG9ta2xncmxqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQyNDYwMzYsImV4cCI6MjA5OTgyMjAzNn0.Bw8ch-EJb_cLYTwxHdpjUJWgoCjje3Jc32pB0yiBS8g';
  var TAKT = 5;             // Sekunden pro Zählschritt
  var RUHE = 120;           // so lange ohne Bedienung zählt es noch als „aktiv“
  var MELDEN_AB = 180;      // ab so vielen gesammelten Sekunden melden
  var MAX = 600;            // höchstens so viel pro Meldung (wie am Server)

  var offen = 0, zuletzt = Date.now(), aus = false, sendet = false;

  function client() {
    try { return window.sb2 || window.__ghdSb || (window.supabase && (window.__ghdSb = window.supabase.createClient(SB_URL, SB_KEY))); }
    catch (e) { return null; }
  }
  function bedient() { zuletzt = Date.now(); }
  ['pointerdown', 'keydown', 'touchstart', 'input', 'wheel'].forEach(function (ev) {
    document.addEventListener(ev, bedient, {passive: true, capture: true});
  });
  window.addEventListener('scroll', bedient, {passive: true, capture: true});

  function aktiv() {
    return document.visibilityState === 'visible' && (Date.now() - zuletzt) < RUHE * 1000;
  }

  async function melden() {
    if (aus || sendet || offen < TAKT) return;
    var c = client(); if (!c || !c.rpc) return;
    var sek = Math.min(offen, MAX);
    sendet = true;
    try {
      var s = await c.auth.getSession();
      if (!s.data || !s.data.session) { offen = 0; return; }   // nicht angemeldet: nichts sammeln
      var r = await c.rpc('lernzeit_melden', {p_bereich: BEREICH, p_sekunden: sek});
      if (r.error) {
        // Funktion fehlt noch (Migration nicht gelaufen) oder kein Recht: still aufhören
        if (/lernzeit_melden|function|permission|not find/i.test(r.error.message || '')) aus = true;
        return;
      }
      offen -= sek;
    } catch (e) { /* ohne Netz: beim nächsten Mal */ }
    finally { sendet = false; }
  }

  setInterval(function () {
    if (aus) return;
    if (aktiv()) offen += TAKT;
    if (offen >= MELDEN_AB) melden();
  }, TAKT * 1000);

  // Beim Verlassen oder Wegschalten den Rest melden (so gut es geht)
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') melden(); });
  window.addEventListener('pagehide', melden);
})();
