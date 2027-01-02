// Lernfilme für erste-hilfe.html: Bilder von Wörni und Mirjam, sanft bewegt (SVG),
// statt echter Videos. Kein Server, läuft offline (Bilder stehen in sw.js).
//
// Ein Film = { id, titel, kurz, szenen: [{ text, dauer, bild(t, p) }] }
//   text   Untertitel, Lesetext und gesprochener Text
//   dauer  Sekunden (mindestens; gewartet wird auch auf das Vorlesen)
//   bild   liefert SVG-Inhalt für 640 × 360. t = Sekunden seit Szenenbeginn,
//          p = Fortschritt 0…1 der Szene.
// Ablauf und Zahlen nach dem Erste-Hilfe-Handbuch der Stadt Wien
// (Berufsrettung). Inhalte zur Durchsicht durch die Inhaberin.
(function () {
  'use strict';
  var INK = '#211D17', GOLD = '#896C32', MUTED = '#6B6455', ROT = '#C44030', WEISS = '#FFFFFF', GRUND = '#F5EDDA', SOFT = '#F3EBD9';
  var TAKT = 110; // Druckmassagen pro Minute (erlaubt: 100–120)
  var RUHIG = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Hilfen ──
  function klemm(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function weich(x) { x = klemm(x); return x * x * (3 - 2 * x); }
  function mix(a, b, x) { return a + (b - a) * x; }
  function phase(t, von, bis) { return weich((t - von) / (bis - von)); }
  function welle(t, hz) { return (1 - Math.cos(t * hz * 2 * Math.PI)) / 2; }
  function druck(t) { return Math.pow(welle(t, TAKT / 60), 0.8); }
  function z(n) { return Math.round(n * 10) / 10; }
  function wort(x, y, s, gr, farbe, anker) { return '<text x="' + x + '" y="' + y + '" font-family="Poppins,system-ui,sans-serif" font-weight="700" font-size="' + gr + '" fill="' + (farbe || INK) + '" text-anchor="' + (anker || 'middle') + '">' + s + '</text>'; }
  function marke(s, x, y, farbe) { var b = s.length * 12.5 + 30; return '<rect x="' + (x - b / 2) + '" y="' + (y - 24) + '" width="' + b + '" height="36" rx="8" fill="' + (farbe || GOLD) + '"/>' + wort(x, y + 2, s, 20, WEISS); }
  function blase(x, y, b, s) {
    return '<g><path d="M' + (x + 22) + ' ' + (y + 40) + 'l-14 24 34-22z" fill="' + WEISS + '" stroke="' + INK + '" stroke-width="2.5"/><rect x="' + x + '" y="' + y + '" width="' + b + '" height="44" rx="12" fill="' + WEISS + '" stroke="' + INK + '" stroke-width="2.5"/><path d="M' + (x + 18) + ' ' + (y + 41) + 'h22" stroke="' + WEISS + '" stroke-width="5"/>' + wort(x + b / 2, y + 30, s, 21) + '</g>';
  }
  function uhr(x, y, teil, s) {
    var w = klemm(teil) * 2 * Math.PI, r = 30, gross = teil > .5 ? 1 : 0;
    return '<circle cx="' + x + '" cy="' + y + '" r="36" fill="' + WEISS + '" stroke="' + INK + '" stroke-width="2.5"/>' + (teil < .999 ? '<path d="M' + x + ' ' + y + 'V' + (y - r) + 'A' + r + ' ' + r + ' 0 ' + gross + ' 1 ' + z(x + r * Math.sin(w)) + ' ' + z(y - r * Math.cos(w)) + 'Z" fill="' + SOFT + '"/>' : '<circle cx="' + x + '" cy="' + y + '" r="30" fill="' + SOFT + '"/>') + wort(x, y + 8, s, 22);
  }

  // ── Bilder (bilder/erste-hilfe, 888 × 480 oder 480 × 480) ──
  var QUADRAT = ['auge-abdecken', 'druckpunkt', 'druecken', 'handschuhe', 'schlagen', 'seite-atmung', 'seite-kopf', 'tief', 'verband', 'ziehen'];
  // o.aus  Ausschnitt [x, y, b, h] am Anfang, sonst das ganze Bild
  // o.zu   Ausschnitt am Ende: Die Kamera fährt langsam hin
  // o.bob  Herzdruckmassage: Alles über dieser Höhe (Handballen) federt im Takt, o.von/o.bis = Spalten
  // o.feld Platz auf der Bühne [x, y, b, h]
  function foto(name, p, o) {
    var b = QUADRAT.indexOf(name) < 0 ? 888 : 480, a = o.aus || [0, 0, b, 480], f = o.feld || [0, 0, 640, 360];
    var w = RUHIG ? 1 : phase(p, .08, .7), v = o.zu ? a.map(function (x, i) { return z(mix(x, o.zu[i], w)); }) : a;
    var img = '<image href="bilder/erste-hilfe/' + name + '.webp" width="' + b + '" height="480"/>', oben = '';
    if (o.bob && !RUHIG) {
      var s = 1 - .022 * druck(o.t), von = o.von || 0;
      oben = '<svg x="' + von + '" y="0" width="' + ((o.bis || b) - von) + '" height="' + o.bob + '" viewBox="' + von + ' 0 ' + ((o.bis || b) - von) + ' ' + o.bob + '"><g transform="translate(0 ' + z(o.bob * (1 - s)) + ') scale(1 ' + s.toFixed(4) + ')">' + img + '</g></svg>';
    }
    return '<rect x="' + f[0] + '" y="' + f[1] + '" width="' + f[2] + '" height="' + f[3] + '" fill="' + GRUND + '"/><svg x="' + f[0] + '" y="' + f[1] + '" width="' + f[2] + '" height="' + f[3] + '" viewBox="' + v.join(' ') + '" preserveAspectRatio="xMidYMid meet">' + img + oben + '</svg>';
  }
  function paar(a, b) {
    return '<rect width="640" height="360" fill="' + GRUND + '"/>' + foto(a, 0, { feld: [6, 20, 308, 320] }) + foto(b, 0, { feld: [326, 20, 308, 320] }) + '<path d="M320 16V344" stroke="#D9C9A3" stroke-width="3"/>';
  }
  function mirjam() { return '<rect width="640" height="360" fill="' + GRUND + '"/><image href="bilder/mirjam-erklaert.webp" x="70" y="24" width="240" height="336"/>'; }

  window.GHD_ERSTE_HILFE = {
    takt: TAKT, druck: druck,
    taktbild: function (t, art) { return art === 'atem' ? foto('dreissig-zwei', 0, { aus: [450, 0, 438, 480], feld: [156, 0, 328, 360] }) : foto('druckpunkt', 0, { bob: art === 'pause' ? 0 : 332, t: t }); },
    filme: [
    { id: 'check', titel: 'Notfallcheck', kurz: 'Reagiert sie? Atmet sie?', szenen: [
      { text: 'Jemand liegt am Boden. Schau zuerst: Ist es für dich sicher? Kein Strom, kein Gas, kein Feuer.', dauer: 7,
        bild: function (t, p) { return foto('sicher', p, { zu: [60, 20, 800, 450] }) + marke('Bin ich sicher?', 180, 50); } },
      { text: 'Sprich die Person laut an und rüttle sie leicht an den Schultern. Hören Sie mich? Öffnen Sie die Augen!', dauer: 8,
        bild: function (t, p) { return foto('ansprechen', p, { zu: [60, 90, 680, 382] }) + blase(390, 30, 230, 'Hören Sie mich?'); } },
      { text: 'Keine Reaktion? Ruf laut um Hilfe und gib einer bestimmten Person eine Aufgabe: Du, ruf 144 an!', dauer: 8,
        bild: function (t, p) { return foto('notruf', p, { zu: [70, 20, 800, 450] }) + blase(60, 30, 220, 'Du, ruf 144 an!'); } },
      { text: 'Mach die Atemwege frei: eine Hand auf die Stirn, die andere ans Kinn. Kopf nach hinten neigen, Kinn anheben.', dauer: 8,
        bild: function (t, p) { return foto('atmung', p, { zu: [150, 60, 720, 405] }) + marke('Kopf nach hinten, Kinn hoch', 450, 42); } },
      { text: 'Halte dein Ohr über den Mund und schau zur Brust. Höchstens zehn Sekunden: sehen, hören, fühlen. Atmet sie normal?', dauer: 11,
        bild: function (t, p) { return foto('atmung', p, { zu: [130, 60, 720, 405] }) + uhr(575, 70, t / 10, Math.min(10, Math.floor(t))); } },
      { text: 'Atmet sie normal: stabile Seitenlage. Atmet sie nicht oder schnappt sie nur nach Luft: sofort drücken. Im Zweifel drücken!', dauer: 9,
        bild: function (t, p) { return paar('seite-kopf', 'druckpunkt') + marke('Atmet normal', 156, 36) + marke('Atmet nicht normal', 484, 36, ROT) + marke('Seitenlage', 156, 346) + marke('Sofort drücken', 484, 346, ROT); } } ] },

    { id: 'herz', titel: 'Herzdruckmassage', kurz: 'Fest und schnell in der Mitte der Brust', szenen: [
      { text: 'Knie dich neben die Person. Sie liegt am Rücken auf hartem Boden. Mach den Brustkorb frei.', dauer: 7,
        bild: function (t, p) { return foto('druckpunkt', p, {}) + marke('Harter Boden', 320, 346); } },
      { text: 'Leg den Ballen einer Hand auf die Mitte der Brust. Leg die zweite Hand darüber.', dauer: 7,
        bild: function (t, p) { return foto('druckpunkt', p, { zu: [90, 200, 290, 218] }) + marke('Mitte der Brust', 320, 40); } },
      { text: 'Arme durchstrecken, Schultern genau über die Hände. Drück gerade nach unten, fünf bis sechs Zentimeter tief.', dauer: 9, takt: true,
        bild: function (t, p) { return foto('tief', p, {}); } },
      { text: 'Drück schnell: hundert bis hundertzwanzig Mal pro Minute. Lass die Brust nach jedem Druck ganz hochkommen.', dauer: 11, takt: true,
        bild: function (t, p) { return foto('druckpunkt', p, { bob: 332, t: t }) + marke('100–120 pro Minute', 498, 46, ROT) + wort(570, 190, Math.min(30, Math.floor(t * TAKT / 60) + 1), 54, GOLD); } },
      { text: 'Hör nicht auf, bis die Rettung übernimmt. Wechselt euch alle zwei Minuten ab, das Drücken ist anstrengend.', dauer: 8, takt: true,
        bild: function (t, p) { return foto('nur-druecken', p, { bob: 342, von: 245, bis: 448, t: t }); } } ] },

    { id: 'atem', titel: 'Mund-zu-Mund-Beatmung', kurz: '30-mal drücken, 2-mal beatmen', szenen: [
      { text: 'Nach dreißigmal Drücken kommen zwei Beatmungen. Kopf nach hinten neigen, Kinn anheben.', dauer: 7,
        bild: function (t, p) { return foto('atmung', p, { zu: [150, 60, 720, 405] }) + marke('Kopf nach hinten, Kinn hoch', 450, 42); } },
      { text: 'Halte die Nase mit Daumen und Zeigefinger zu. Schließ deinen Mund dicht um den Mund der Person.', dauer: 7,
        bild: function (t, p) { return foto('dreissig-zwei', p, { aus: [448, 185, 440, 247] }) + marke('Nase zuhalten', 520, 346); } },
      { text: 'Blas etwa eine Sekunde lang ruhig hinein, bis sich die Brust sichtbar hebt. Schau hin. Dann noch einmal.', dauer: 10,
        bild: function (t, p) { return foto('dreissig-zwei', p, { aus: [450, 0, 438, 480], feld: [156, 0, 328, 360] }); } },
      { text: 'Sofort weiterdrücken: dreißigmal drücken, zweimal beatmen, immer im Wechsel. Unterbrich dafür nur ganz kurz.', dauer: 9, takt: true,
        bild: function (t, p) { return foto('dreissig-zwei', p, {}); } },
      { text: 'Du kannst oder willst nicht beatmen? Dann drück ohne Pause weiter. Drücken ist das Wichtigste.', dauer: 7, takt: true,
        bild: function (t, p) { return foto('druckpunkt', p, { bob: 332, t: t }) + marke('Nur drücken hilft auch', 320, 346); } } ] },

    { id: 'defi', titel: 'Defibrillator', kurz: 'Einschalten, er sagt dir alles an', szenen: [
      { text: 'Schick jemanden um einen Defibrillator, während du weiterdrückst. Schalte ihn ein. Er spricht mit dir.', dauer: 8,
        bild: function (t, p) { return foto('defi-ein', p, { zu: [110, 40, 770, 433] }) + blase(40, 34, 300, 'Elektroden aufkleben …'); } },
      { text: 'Kleb die Elektroden auf die nackte, trockene Haut: eine rechts unter das Schlüsselbein, eine links seitlich unter die Achsel.', dauer: 9,
        bild: function (t, p) { return foto('defi-kleben', p, {}); } },
      { text: 'Der Defi prüft das Herz. Sagt er Schock: Alle weg, niemand berührt die Person! Dann Taste drücken.', dauer: 9,
        bild: function (t, p) { return foto('defi-weg', p, {}) + marke('Nicht berühren!', 170, 50, ROT); } },
      { text: 'Danach sofort weiterdrücken. Die Elektroden bleiben kleben, der Defi meldet sich wieder.', dauer: 7, takt: true,
        bild: function (t, p) { return foto('defi-weiter', p, { bob: 318, t: t }) + marke('Sofort weiterdrücken', 490, 50, ROT); } } ] },

    { id: 'seite', titel: 'Stabile Seitenlage', kurz: 'Bewusstlos, aber atmet normal', szenen: [
      { text: 'Die Person reagiert nicht, atmet aber normal. Streck den Arm, der dir näher ist, im rechten Winkel aus.', dauer: 8,
        bild: function (t, p) { return foto('seite-arm', p, {}) + marke('1 · Arm ausstrecken', 500, 40); } },
      { text: 'Heb das Knie auf der anderen Seite an. Nimm die Hand auf der anderen Seite und führ sie zum Knie.', dauer: 8,
        bild: function (t, p) { return foto('seite-knie', p, {}) + marke('2 · Hand zum Knie', 510, 340); } },
      { text: 'Halte Hand und Knie fest und dreh die Person zu dir herüber.', dauer: 7,
        bild: function (t, p) { return foto('seite-drehen', p, {}) + marke('3 · Zu dir drehen', 150, 40); } },
      { text: 'Neig den Kopf nach hinten. Der Mund ist der tiefste Punkt, damit Erbrochenes abfließen kann.', dauer: 8,
        bild: function (t, p) { return foto('seite-kopf', p, { zu: [10, 160, 400, 300] }) + marke('4 · Kopf nach hinten', 320, 36); } },
      { text: 'Ruf 144, deck die Person zu und kontrolliere jede Minute die Atmung. Hört sie auf: sofort drücken.', dauer: 8,
        bild: function (t, p) { return foto('seite-atmung', p, {}) + marke('5 · Atmung kontrollieren', 320, 36); } } ] },

    { id: 'blut', titel: 'Starke Blutung', kurz: 'Drücken, hochhalten, verbinden', szenen: [
      { text: 'Starke Blutung, zum Beispiel nach einem Schnitt mit der Schere. Zieh Einmalhandschuhe an.', dauer: 7,
        bild: function (t, p) { return foto('handschuhe', p, {}); } },
      { text: 'Drück sofort eine sterile Wundauflage fest auf die Wunde und halte den Arm hoch.', dauer: 8,
        bild: function (t, p) { return foto('druecken', p, {}); } },
      { text: 'Blutet es weiter, mach einen Druckverband: Leg eine Mullbinde als Polster darauf und wickle fest darüber.', dauer: 10,
        bild: function (t, p) { return foto('verband', p, {}); } },
      { text: 'Blutet es durch, leg einen zweiten Verband darüber. Ruf 144, leg die Person hin und halt sie warm.', dauer: 8,
        bild: function (t, p) { return foto('flach', p, {}) + marke('144 rufen', 110, 50, ROT); } } ] },

    { id: 'luft', titel: 'Verschluckt', kurz: 'Wenn jemand keine Luft bekommt', szenen: [
      { text: 'Die Person kann husten? Lass sie kräftig weiterhusten und bleib dabei.', dauer: 7,
        bild: function (t, p) { return mirjam() + blase(330, 120, 230, 'Weiterhusten!'); } },
      { text: 'Sie kann nicht mehr husten oder reden? Oberkörper nach vorne beugen. Fünf kräftige Schläge zwischen die Schulterblätter.', dauer: 10,
        bild: function (t, p) { return foto('schlagen', p, {}) + marke('5 × schlagen', 545, 60, ROT); } },
      { text: 'Hilft das nicht, stell dich dahinter. Faust zwischen Nabel und Brustbein, zweite Hand darüber. Fünfmal ruckartig nach hinten oben ziehen.', dauer: 11,
        bild: function (t, p) { return foto('ziehen', p, {}) + marke('5 × ziehen', 545, 60, ROT); } },
      { text: 'Wechsle ab, fünf und fünf, bis es draußen ist. Jemand ruft 144. Wird die Person bewusstlos: sofort Herzdruckmassage. Bei Schwangeren nie in den Bauch drücken.', dauer: 11,
        bild: function (t, p) { return paar('schlagen', 'ziehen') + marke('5 × schlagen', 156, 346) + marke('5 × ziehen', 484, 346); } } ] },

    { id: 'auge', titel: 'Chemie im Auge', kurz: 'Farbe oder Blondierung ausspülen', szenen: [
      { text: 'Farbe, Blondierung oder Dauerwelle im Auge? Sofort zum Waschbecken. Nicht reiben!', dauer: 7,
        bild: function (t, p) { return foto('auge-spuelen', p, { zu: [150, 50, 738, 415] }) + marke('Nicht reiben!', 120, 46, ROT); } },
      { text: 'Dreh den Kopf so, dass das verletzte Auge unten ist. Das Wasser rinnt von der Nase weg nach außen und nie ins gesunde Auge.', dauer: 9,
        bild: function (t, p) { return foto('auge-spuelen', p, { zu: [250, 130, 560, 315] }) + marke('Verletztes Auge unten', 165, 46); } },
      { text: 'Halte die Lider offen und spüle mindestens fünfzehn Minuten mit lauwarmem, sanftem Wasser.', dauer: 9,
        bild: function (t, p) { return foto('auge-spuelen', p, { zu: [180, 50, 708, 398] }) + uhr(575, 80, p, Math.round(p * 15)) + wort(575, 142, 'Minuten', 17, MUTED); } },
      { text: 'Währenddessen ruft jemand 144 oder die Vergiftungszentrale an: 01 406 43 43. Danach Auge abdecken und zur Augenärztin oder zum Augenarzt. Packung mitnehmen.', dauer: 11,
        bild: function (t, p) { return foto('auge-abdecken', p, {}) + marke('01 406 43 43', 110, 60); } } ] }
  ] };
})();
