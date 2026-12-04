// Leistungen der Bedarfsliste (Skill-System, Etappe 2): Wann hat ein
// Lehrling eine Leistung erreicht? Gemeinsame Rechnung für den
// Meisterin-Bereich (lernquiz.html) und das Lern-Tool (lerntool.html),
// damit beide dasselbe sehen – wie kompetenz-stand.js.
// Datenbank: supabase/20261205_bedarf_sollzeiten.sql
//
// Regel (Entscheidung der Inhaberin, 2026-12-04):
//   Erreicht = Genauigkeit UND Zeit im letzten Praxis-Check dieser Behandlung.
//   Genauigkeit: Ergebnis „sicher gemacht“ und kein Punkt der Checkliste ✗.
//   Zeit: gemessene Dauer innerhalb der Sollzeit DIESES Lehrlings – oder bis
//         zu 5 Minuten darüber, wenn die Meisterin die Zeit freigegeben hat
//         (Genauigkeit geht vor Tempo).
//   Leistungen ohne Zeit (z. B. Hygiene): nur Genauigkeit.
//   Leistungen ohne Praxis-Check: zählt Stufe ④ der verknüpften Kompetenz.
//
// Reine Rechnung: liest nichts aus der Datenbank, schreibt nichts. Was
// gelesen werden darf, regelt die RLS. Keine Namen, keine Daten im Code.
(function(){
  var TOLERANZ_MIN = 5;   // höchstens so viele Minuten über der Sollzeit, mit Freigabe
  var RANG = {nicht:0, teilweise:1, verstanden:2};

  function tag(g) { return String(g.datum || '').slice(0, 10) || String(g.erstellt_am || '').slice(0, 10); }

  // Letzter Praxis-Check einer Behandlung. Mehrere am selben Tag: der
  // schwächste zählt (wie kompetenz-stand.js), bei Gleichstand der jüngste.
  function letzterCheck(gespraeche, checkId) {
    var best = null;
    (gespraeche || []).forEach(function(g){
      if (g.art !== 'praxis' || g.frage_id !== 'praxis-' + checkId || !(g.ergebnis in RANG)) return;
      if (!best) { best = g; return; }
      var t = tag(g), tb = tag(best);
      if (t > tb) best = g;
      else if (t === tb) {
        if (RANG[g.ergebnis] < RANG[best.ergebnis]) best = g;
        else if (RANG[g.ergebnis] === RANG[best.ergebnis] && String(g.erstellt_am || '') > String(best.erstellt_am || '')) best = g;
      }
    });
    return best;
  }

  function genau(c) {
    if (!c || c.ergebnis !== 'verstanden') return false;
    return !(c.checkliste || []).some(function(p){ return p && p.ok === false; });
  }

  // bedarf:  Zeile aus salon_bedarf
  // daten = {
  //   gespraeche:  Zeilen aus pruefgespraeche dieses Lehrlings (art, frage_id,
  //                ergebnis, checkliste, dauer_minuten, zeit_freigabe, datum, erstellt_am)
  //   soll:        Sollzeit in Minuten (aus sollzeiten) oder null
  //   kompetenzen: Ergebnis von GHD_STAND.alleKompetenzen(...) (nur für
  //                Leistungen ohne Praxis-Check)
  // }
  // Ergebnis: {erreicht, stand, text, soll, dauer, ueber, freigabe, datum, nahDran}
  //   stand: 'erreicht' · 'zeit' (genau, zu langsam) · 'zeit_offen' (genau,
  //          Zeit nicht gemessen) · 'soll_fehlt' · 'genau_fehlt' · 'offen'
  function leistungStand(bedarf, daten) {
    daten = daten || {};
    var soll = daten.soll || null;
    var r = {erreicht:false, stand:'offen', text:'', soll:soll, dauer:null, ueber:null, freigabe:false, datum:null, nahDran:false};

    if (!bedarf.praxis_check) {
      var k = (daten.kompetenzen || []).filter(function(x){ return x.id === bedarf.kompetenz_id; })[0];
      if (k && k.stand === 'bestaetigt') { r.erreicht = true; r.stand = 'erreicht'; r.text = 'Erreicht – von der Meisterin bestätigt'; }
      else { r.text = 'Noch nicht von der Meisterin bestätigt'; r.nahDran = !!(k && (k.stand === 'salon' || k.stand === 'wissen')); }
      return r;
    }

    var c = letzterCheck(daten.gespraeche, bedarf.praxis_check);
    if (!c) { r.text = 'Noch kein Praxis-Check'; return r; }
    r.datum = tag(c);
    r.dauer = c.dauer_minuten || null;
    r.freigabe = !!c.zeit_freigabe;

    if (!genau(c)) {
      r.stand = 'genau_fehlt';
      r.text = c.ergebnis === 'verstanden' ? 'Nicht alle Punkte erfüllt' : 'Genauigkeit noch nicht erreicht';
      r.nahDran = c.ergebnis === 'teilweise' || c.ergebnis === 'verstanden';
      return r;
    }
    if (!bedarf.mit_zeit) { r.erreicht = true; r.stand = 'erreicht'; r.text = 'Erreicht – genau'; return r; }
    if (!soll) { r.stand = 'soll_fehlt'; r.text = 'Genau – Sollzeit fehlt noch'; r.nahDran = true; return r; }
    if (!r.dauer) { r.stand = 'zeit_offen'; r.text = 'Genau – Zeit nicht gemessen'; r.nahDran = true; return r; }

    r.ueber = r.dauer - soll;
    if (r.ueber <= 0) { r.erreicht = true; r.stand = 'erreicht'; r.text = 'Erreicht – genau, ' + r.dauer + ' von ' + soll + ' Min.'; return r; }
    if (r.freigabe && r.ueber <= TOLERANZ_MIN) {
      r.erreicht = true; r.stand = 'erreicht';
      r.text = 'Erreicht – genau, ' + r.ueber + ' Min. über der Sollzeit (freigegeben)';
      return r;
    }
    r.stand = 'zeit'; r.nahDran = true;
    r.text = 'Genau, aber ' + r.ueber + ' Min. über der Sollzeit (' + soll + ' Min.)';
    return r;
  }

  // Darf die Meisterin für diese Dauer die Zeit freigeben?
  function freigabeMoeglich(dauer, soll) {
    return !!(dauer && soll && dauer > soll && dauer - soll <= TOLERANZ_MIN);
  }

  // Ampel einer Leistung: alle erreicht · einige · noch niemand
  function ampel(erreicht, lehrlinge) {
    if (!lehrlinge) return 'offen';
    return erreicht >= lehrlinge ? 'gedeckt' : erreicht > 0 ? 'teilweise' : 'offen';
  }

  window.GHD_LEISTUNG = {
    TOLERANZ_MIN: TOLERANZ_MIN,
    letzterCheck: letzterCheck,
    genau: genau,
    leistungStand: leistungStand,
    freigabeMoeglich: freigabeMoeglich,
    ampel: ampel
  };
})();
