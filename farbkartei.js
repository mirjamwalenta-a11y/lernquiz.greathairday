// Digitale Farbkartei: Fotos (bis zu 2 pro Karte)
// Gemeinsam für das Farblabor (Lehrling, Teil 25) und den Meisterin-Bereich
// (lernquiz.html, „Farb-Fälle“).
// Datenbank: supabase/20261214_farbkartei.sql (Tabellen farbkartei und
// farbkartei_fotos, privater Bucket farbkartei-fotos). Wer was sehen,
// hochladen und löschen darf, entscheiden RLS und Storage-Regeln am Server –
// dieses Skript ist nur die Bedienung.
//
//   Farbkartei.hochladen(sb, {lehrlingId, karteId, datei, motiv, einverstaendnis})
//   Farbkartei.fotos(sb, karteIds)      → {karte_id: [{id, pfad, url}]} (Links 1 Stunde gültig)
//   Farbkartei.loeschen(sb, fotos)      Dateien (Storage-API) und Zeilen löschen
//   Farbkartei.karteLeeren(sb, karteId) alle Fotos einer Karte löschen
//   Farbkartei.lehrlingLeeren(sb, lehrlingId) alle Fotos eines Lehrlings löschen
//
// Fotos werden vor dem Hochladen auf höchstens 1600 px verkleinert und neu
// als JPEG gespeichert. Dabei fallen die Bild-Metadaten weg (z. B. der
// Aufnahmeort). Gleiches Vorgehen wie praxis-fotos.js.
(function () {
  var BUCKET = 'farbkartei-fotos', TABELLE = 'farbkartei_fotos', MAX_PX = 1600;

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }

  async function verkleinern(datei) {
    var bild;
    try { bild = await createImageBitmap(datei, {imageOrientation: 'from-image'}); }
    catch (e) {
      bild = await new Promise(function (ok, fehler) {
        var i = new Image(), u = URL.createObjectURL(datei);
        i.onload = function () { URL.revokeObjectURL(u); ok(i); };
        i.onerror = function () { URL.revokeObjectURL(u); fehler(new Error('Bild konnte nicht gelesen werden')); };
        i.src = u;
      });
    }
    var w = bild.width, h = bild.height, f = Math.min(1, MAX_PX / Math.max(w, h));
    var c = document.createElement('canvas');
    c.width = Math.round(w * f); c.height = Math.round(h * f);
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(bild, 0, 0, c.width, c.height);
    if (bild.close) bild.close();
    var blob = null;
    for (var q = 0.82; q >= 0.5 && (!blob || blob.size > 1900000); q -= 0.12) {
      blob = await new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', q); });
    }
    if (!blob) throw new Error('Bild konnte nicht umgewandelt werden');
    return blob;
  }

  // Erst die Zeile, dann die Datei: Die Storage-Regel lässt eine Datei nur
  // zu, wenn die Zeile schon da ist. Klappt die Datei nicht, Zeile wieder weg.
  async function hochladen(sb, o) {
    var blob = await verkleinern(o.datei);
    var id = uuid();
    var pfad = String(o.lehrlingId) + '/' + String(o.karteId) + '/' + id + '.jpg';
    var zeile = {id: id, karte_id: o.karteId, lehrling_id: o.lehrlingId, pfad: pfad,
                 motiv: o.motiv, einverstaendnis: !!o.einverstaendnis};
    var r = await sb.from(TABELLE).insert(zeile);
    if (r.error) throw r.error;
    var u = await sb.storage.from(BUCKET).upload(pfad, blob, {contentType: 'image/jpeg', upsert: false});
    if (u.error) {
      try { await sb.from(TABELLE).delete().eq('id', id); } catch (e) {}
      throw u.error;
    }
    return zeile;
  }

  async function fotos(sb, karteIds) {
    var aus = {};
    if (!karteIds || !karteIds.length) return aus;
    var r = await sb.from(TABELLE).select('id,karte_id,pfad,motiv').in('karte_id', karteIds).order('erstellt_am');
    if (r.error || !r.data || !r.data.length) return aus;
    var s = await sb.storage.from(BUCKET).createSignedUrls(r.data.map(function (f) { return f.pfad; }), 3600);
    var url = {};
    ((s && s.data) || []).forEach(function (x) { if (x && x.path && x.signedUrl) url[x.path] = x.signedUrl; });
    r.data.forEach(function (f) { (aus[f.karte_id] = aus[f.karte_id] || []).push({id: f.id, pfad: f.pfad, motiv: f.motiv, url: url[f.pfad] || ''}); });
    return aus;
  }

  // Erst die Dateien (Storage-API), dann die Zeilen
  async function loeschen(sb, liste) {
    liste = (liste || []).filter(Boolean);
    if (!liste.length) return;
    var r = await sb.storage.from(BUCKET).remove(liste.map(function (f) { return f.pfad; }));
    if (r.error) throw r.error;
    var d = await sb.from(TABELLE).delete().in('id', liste.map(function (f) { return f.id; }));
    if (d.error) throw d.error;
  }
  async function holen(sb, spalte, wert) {
    var r = await sb.from(TABELLE).select('id,pfad').eq(spalte, wert);
    if (r.error) {
      // Ohne Migration gibt es keine Fotos: nichts zu tun
      if (/farbkartei/.test(r.error.message || '') || r.error.code === '42P01' || r.error.code === 'PGRST205') return [];
      throw r.error;
    }
    return r.data || [];
  }
  async function karteLeeren(sb, karteId) { await loeschen(sb, await holen(sb, 'karte_id', karteId)); }
  async function lehrlingLeeren(sb, lehrlingId) { await loeschen(sb, await holen(sb, 'lehrling_id', lehrlingId)); }

  window.Farbkartei = {
    hochladen: hochladen,
    fotos: fotos,
    loeschen: loeschen,
    karteLeeren: karteLeeren,
    lehrlingLeeren: lehrlingLeeren
  };
})();
