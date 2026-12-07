// Runs automatically after `npm run build` (postbuild) on Netlify, and by hand with `npm run check`.
// FAILS the build if the files that will be published (or, with --source, the source files) contain anything
// that looks like a Supabase URL / key / JWT, or the exact values of SUPABASE_URL / SUPABASE_ANON_KEY.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
const root = new URL('..', import.meta.url).pathname;
const sourceMode = process.argv.includes('--source');
const dirs = sourceMode ? ['src', 'public', 'index.html', 'netlify', 'netlify.toml'] : ['dist'];
const TEXT = new Set(['.js', '.mjs', '.css', '.html', '.json', '.txt', '.map', '.svg', '.toml', '.xml', '.webmanifest']);
const PATTERNS = [
  [/eyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/, 'JWT (Supabase anon/service key looks like this)'],
  [/sb_(publishable|secret)_[A-Za-z0-9_-]{8,}/, 'Supabase publishable/secret key'],
  [/https?:\/\/[a-z0-9]{16,24}\.supabase\.(co|in|red)/i, 'Supabase project URL'],
  [/service_role/i, 'the words "service_role"'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key'],
];
const envVals = ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'CRON_SECRET', 'SUPABASE_SERVICE_ROLE_KEY']
  .map(k => [k, process.env[k]]).filter(([, v]) => v && v.length >= 12);

const walk = p => { const s = statSync(p); if (s.isFile()) return [p];
  return readdirSync(p).flatMap(f => (f === 'node_modules' || f === '.git') ? [] : walk(join(p, f))); };
let files = [];
for (const d of dirs) { const p = join(root, d); if (existsSync(p)) files = files.concat(walk(p)); }
if (!sourceMode && !files.length) { console.error('check-secrets: dist/ is empty or missing — did the build run?'); process.exit(1); }

let bad = 0;
for (const f of files) {
  if (!TEXT.has(extname(f))) continue;
  // The proxy file legitimately *mentions* env var names, but never contains values; it is still scanned.
  const txt = readFileSync(f, 'utf8');
  for (const [re, label] of PATTERNS) {
    if (sourceMode && f.endsWith('check-secrets.mjs')) continue;
    if (re.test(txt)) { console.error(`LEAK? ${label} found in ${f.replace(root, '')}`); bad++; }
  }
  for (const [k, v] of envVals) if (txt.includes(v)) { console.error(`LEAK! the value of ${k} appears in ${f.replace(root, '')}`); bad++; }
}
console.log(`check-secrets: scanned ${files.length} files (${sourceMode ? 'source' : 'dist'}) — ${bad ? bad + ' problem(s)' : 'clean'}.`);
process.exit(bad ? 1 : 0);
