// Proxy to Supabase: keeps SUPABASE_URL and SUPABASE_ANON_KEY out of the browser.
// Set both in Netlify → Site configuration → Environment variables (never prefix them with VITE_).
//
// ACCOUNT PROTECTION (defence in depth — the real data guard is still RLS + admin login in Supabase):
//  - Allow-list only. Auth: password sign-in / refresh, read current user, sign out. Everything else
//    (signup, recover, otp, magiclink, verify, admin, factors, ...) is refused here even if signup is left on in Supabase.
//  - REST: only the tables/views the site uses. No /rest/v1/ root (OpenAPI schema), no /rpc/*, no audit_logs.
//  - Writes (POST/PATCH/PUT/DELETE) need a user JWT; the anon key alone can never write through this proxy.
//  - Only the 2 Edge Functions of the site, POST only, and only with a user JWT.
//  - Same-origin only: Origin must match for every non-GET call; Sec-Fetch-Site: cross-site is refused.
//  - Password attempts are limited per IP (best effort: serverless memory is per instance) and bodies are capped.
//  - Upstream error bodies on auth routes are reduced to a generic message (no hints about which emails exist).
const TABLES = new Set([
  'tracked_items', 'streaming_snapshots', 'milestones', 'site_settings', 'sync_logs',
  'eras', 'youtube_categories', 'item_daily_change', 'platform_totals', 'admin_users'
]);
const WRITE = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);
const PASS_HEADERS = ['content-type', 'prefer', 'accept', 'accept-profile', 'content-profile',
  'range', 'range-unit', 'x-client-info', 'x-upsert', 'x-supabase-api-version', 'if-match', 'if-none-match'];
const DROP_RESPONSE = ['content-encoding', 'content-length', 'transfer-encoding', 'connection', 'set-cookie', 'server', 'x-powered-by'];
const MAX_BODY = 2 * 1024 * 1024;           // 2 MB (enough for a CSV import)
const LOGIN_MAX = 6, LOGIN_WINDOW = 10 * 60 * 1000;
const tries = new Map();                    // ip -> [timestamp...]
const JWT = /^Bearer [A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}$/;

const json = (obj, status, extra = {}) => new Response(JSON.stringify(obj), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra }
});

function tooManyLogins(ip) {
  const now = Date.now();
  const list = (tries.get(ip) || []).filter(t => now - t < LOGIN_WINDOW);
  list.push(now); tries.set(ip, list);
  if (tries.size > 5000) for (const [k, v] of tries) if (!v.some(t => now - t < LOGIN_WINDOW)) tries.delete(k);
  return list.length > LOGIN_MAX;
}

// → { ok:true, user:boolean } | { ok:false, status, msg }
function authorize(method, path, authHeader) {
  const hasUser = !!authHeader && JWT.test(authHeader);
  if (authHeader && authHeader !== 'Bearer proxy' && !hasUser) return { ok: false, status: 401, msg: 'Invalid token' };
  let m;
  if ((m = path.match(/^rest\/v1\/([a-z_]+)$/))) {
    if (!TABLES.has(m[1])) return { ok: false, status: 404, msg: 'Not found' };
    if (!['GET', 'HEAD', ...WRITE].includes(method)) return { ok: false, status: 405, msg: 'Method not allowed' };
    if (WRITE.has(method) && !hasUser) return { ok: false, status: 401, msg: 'Sign in required' };
    return { ok: true, user: hasUser };
  }
  if (path === 'auth/v1/token') return method === 'POST' ? { ok: true, user: hasUser } : { ok: false, status: 405, msg: 'Method not allowed' };
  if (path === 'auth/v1/user') return method === 'GET' ? { ok: true, user: hasUser } : { ok: false, status: 405, msg: 'Method not allowed' };
  if (path === 'auth/v1/logout') return method === 'POST' ? { ok: true, user: hasUser } : { ok: false, status: 405, msg: 'Method not allowed' };
  if (/^functions\/v1\/(daily-sync|add-item)$/.test(path)) {
    if (method !== 'POST') return { ok: false, status: 405, msg: 'Method not allowed' };
    if (!hasUser) return { ok: false, status: 401, msg: 'Sign in required' };
    return { ok: true, user: true };
  }
  return { ok: false, status: 404, msg: 'Not found' };
}

export default async (req) => {
  const base = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
  if (!base || !key) return json({ error: 'Server is not configured.' }, 500);

  const u = new URL(req.url);
  const path = u.pathname.replace(/^\/api\/sb\//, '');
  if (path.includes('..') || path.includes('//') || path.includes('%') || path.includes('\\')) return json({ error: 'Not found' }, 404);

  const verdict = authorize(req.method, path, req.headers.get('authorization'));
  if (!verdict.ok) return json({ error: verdict.msg }, verdict.status);

  // Same-origin only
  const origin = req.headers.get('origin');
  if (origin) { try { if (new URL(origin).host !== u.host) return json({ error: 'Forbidden' }, 403); } catch { return json({ error: 'Forbidden' }, 403); } }
  else if (!['GET', 'HEAD'].includes(req.method)) return json({ error: 'Forbidden' }, 403);
  if (req.headers.get('sec-fetch-site') === 'cross-site') return json({ error: 'Forbidden' }, 403);

  const len = Number(req.headers.get('content-length') || 0);
  if (len > MAX_BODY) return json({ error: 'Payload too large' }, 413);

  // Password-attempt limit
  const isPwLogin = path === 'auth/v1/token' && u.searchParams.get('grant_type') === 'password';
  if (isPwLogin) {
    const ip = req.headers.get('x-nf-client-connection-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
    if (tooManyLogins(ip)) return json({ error: 'Too many sign-in attempts. Try again in 10 minutes.' }, 429, { 'retry-after': '600' });
  }
  if (path === 'auth/v1/token' && !['password', 'refresh_token'].includes(u.searchParams.get('grant_type') || '')) return json({ error: 'Not found' }, 404);

  const headers = new Headers();
  for (const h of PASS_HEADERS) { const v = req.headers.get(h); if (v) headers.set(h, v); }
  headers.set('apikey', key);
  const auth = req.headers.get('authorization');
  // Not signed in → anon key; signed in (admin) → keep the user's own JWT.
  headers.set('authorization', !auth || auth === 'Bearer proxy' ? 'Bearer ' + key : auth);

  const hasBody = !['GET', 'HEAD'].includes(req.method);
  const body = hasBody ? await req.arrayBuffer() : undefined;
  if (body && body.byteLength > MAX_BODY) return json({ error: 'Payload too large' }, 413);

  let res;
  try { res = await fetch(base.replace(/\/$/, '') + '/' + path + u.search, { method: req.method, headers, body, redirect: 'error' }); }
  catch { return json({ error: 'Upstream unavailable' }, 502); }

  const out = new Headers(res.headers);
  DROP_RESPONSE.forEach(h => out.delete(h));
  out.set('cache-control', 'no-store');            // never let a browser/CDN keep API data (admin rows included)
  out.set('x-content-type-options', 'nosniff');
  // Failed sign-in: return a generic message so nothing hints at whether an email exists
  if (isPwLogin && res.status >= 400 && res.status < 500 && res.status !== 429) {
    return json({ error: 'invalid_credentials', error_description: 'Invalid login credentials', message: 'Invalid login credentials' }, 400);
  }
  return new Response(res.body, { status: res.status, headers: out });
};

export const config = { path: '/api/sb/*' };
