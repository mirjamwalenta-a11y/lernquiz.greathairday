// Supabase-Attrappe für die Video-Aufnahme: beantwortet alle Anfragen der
// Seite an das Supabase-Projekt lokal aus den Demo-Daten (demo-daten.js).
// Es wird NICHTS an den echten Server geschickt und nichts dort gelesen.
//
// Kann genug PostgREST für die Seiten: select, eq/neq/in/is/gt/gte/lt/lte,
// order, limit, count=exact (head), single/maybeSingle. Neue Zeilen (insert)
// bleiben bis zum Ende der Aufnahme im Speicher, damit die Seite danach den
// neuen Stand zeigt; update und delete werden nur bestätigt.
const SB_HOST = 'wrxlaltgtgkdomklgrlj.supabase.co';
const STORAGE_KEY = 'sb-wrxlaltgtgkdomklgrlj-auth-token';

function b64url(o) { return Buffer.from(JSON.stringify(o)).toString('base64url'); }

function sitzung(userId) {
  const exp = Math.floor(Date.now() / 1000) + 3600 * 24;
  const token = b64url({alg: 'HS256', typ: 'JWT'}) + '.' + b64url({sub: userId, role: 'authenticated', exp}) + '.demo';
  return {access_token: token, token_type: 'bearer', expires_in: 3600 * 24, expires_at: exp, refresh_token: 'demo-refresh',
    user: {id: userId, aud: 'authenticated', role: 'authenticated', email: 'demo@example.invalid', app_metadata: {}, user_metadata: {}}};
}

function wert(v) {
  if (v === 'null') return null;
  if (v === 'true') return true;
  if (v === 'false') return false;
  return v.replace(/^"(.*)"$/, '$1');
}
function gleich(a, b) { return a === null || b === null ? a === b : String(a) === String(b); }

function filtern(zeilen, params) {
  for (const [spalte, roh] of params) {
    if (['select', 'order', 'limit', 'offset', 'on_conflict', 'columns'].includes(spalte)) continue;
    if (spalte === 'or' || spalte === 'and') continue;   // komplexe Filter: großzügig alles durchlassen
    const m = /^(not\.)?(eq|neq|in|is|gt|gte|lt|lte|like|ilike)\.(.*)$/.exec(roh);
    if (!m) continue;
    const [, nicht, op, w] = m;
    const pruef = z => {
      const v = z[spalte];
      switch (op) {
        case 'eq': return gleich(v, wert(w));
        case 'neq': return !gleich(v, wert(w));
        case 'is': return gleich(v === undefined ? null : v, wert(w));
        case 'in': return w.replace(/^\(|\)$/g, '').split(',').map(wert).some(x => gleich(v, x));
        case 'gt': return v > wert(w);
        case 'gte': return v >= wert(w);
        case 'lt': return v < wert(w);
        case 'lte': return v <= wert(w);
        default: return true;
      }
    };
    zeilen = zeilen.filter(z => nicht ? !pruef(z) : pruef(z));
  }
  return zeilen;
}

function sortieren(zeilen, order) {
  if (!order) return zeilen;
  const teile = order.split(',').map(t => { const [s, r] = t.split('.'); return {s, ab: r === 'desc'}; });
  return zeilen.slice().sort((a, b) => {
    for (const {s, ab} of teile) {
      if (a[s] === b[s]) continue;
      const x = a[s] == null ? '' : a[s], y = b[s] == null ? '' : b[s];
      return (x < y ? -1 : 1) * (ab ? -1 : 1);
    }
    return 0;
  });
}

// Antwort für eine REST-Anfrage
function rest(db, method, url, headers, body) {
  const u = new URL(url);
  const pfad = u.pathname.replace(/^\/rest\/v1\//, '');
  const params = [...u.searchParams.entries()];
  if (pfad.startsWith('rpc/')) {
    const fn = pfad.slice(4);
    const antworten = {ist_meisterin: true, meine_probezeit: null};
    return {status: 200, body: JSON.stringify(fn in antworten ? antworten[fn] : null)};
  }
  if (method === 'POST') {
    // Einfügen: nur im Speicher dieser Aufnahme
    const neu = (Array.isArray(body) ? body : body ? [body] : []).map(z => Object.assign(
      {id: 'neu-' + Math.random().toString(36).slice(2), erstellt_am: new Date().toISOString()}, z));
    (db[pfad] = db[pfad] || []).push(...neu);
    return {status: 201, body: JSON.stringify(neu)};
  }
  if (method !== 'GET' && method !== 'HEAD') {
    // Ändern/Löschen: bestätigen, nichts speichern
    return {status: 200, body: '[]'};
  }
  let zeilen = filtern(db[pfad] || [], params);
  const gesamt = zeilen.length;
  zeilen = sortieren(zeilen, u.searchParams.get('order'));
  const off = +(u.searchParams.get('offset') || 0);
  const lim = u.searchParams.get('limit');
  zeilen = zeilen.slice(off, lim ? off + +lim : undefined);
  const h = {'content-range': (zeilen.length ? off + '-' + (off + zeilen.length - 1) : '*') + '/' + gesamt};
  if (/vnd\.pgrst\.object/.test(headers['accept'] || '')) {
    if (zeilen.length !== 1) return {status: 406, headers: h, body: JSON.stringify({code: 'PGRST116', message: 'JSON object requested, multiple (or no) rows returned', details: 'The result contains ' + zeilen.length + ' rows', hint: null})};
    return {status: 200, headers: h, body: JSON.stringify(zeilen[0])};
  }
  return {status: 200, headers: h, body: method === 'HEAD' ? '' : JSON.stringify(zeilen)};
}

// Seite an die Attrappe hängen. userId: wer „angemeldet“ ist.
async function anhaengen(context, db, userId) {
  const s = sitzung(userId);
  await context.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch (e) {} }, [STORAGE_KEY, JSON.stringify(s)]);
  await context.route(url => url.hostname === SB_HOST, async route => {
    const req = route.request();
    const url = req.url(), method = req.method();
    const cors = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*',
      'access-control-expose-headers': 'content-range', 'content-type': 'application/json'};
    if (method === 'OPTIONS') return route.fulfill({status: 204, headers: cors});
    const pfad = new URL(url).pathname;
    if (pfad.startsWith('/auth/v1/user')) return route.fulfill({status: 200, headers: cors, body: JSON.stringify(s.user)});
    if (pfad.startsWith('/auth/v1/token')) return route.fulfill({status: 200, headers: cors, body: JSON.stringify(s)});
    if (pfad.startsWith('/auth/v1/')) return route.fulfill({status: 200, headers: cors, body: '{}'});
    if (pfad.startsWith('/rest/v1/')) {
      let body = null; try { body = req.postDataJSON(); } catch (e) { /* kein JSON */ }
      const r = rest(db, method, url, req.headers(), body);
      return route.fulfill({status: r.status, headers: Object.assign({}, cors, r.headers || {}), body: r.body});
    }
    if (pfad.startsWith('/storage/v1/')) return route.fulfill({status: 200, headers: cors, body: '[]'});
    if (pfad.startsWith('/functions/v1/')) return route.fulfill({status: 200, headers: cors, body: '{}'});
    return route.fulfill({status: 404, headers: cors, body: '{}'});
  });
}

module.exports = {anhaengen};
