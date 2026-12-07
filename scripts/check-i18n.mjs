// Verifies that every admin string passed to A('...') has a Korean translation (and placeholders match),
// and that no Vietnamese characters remain anywhere in the shipped source.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const root = new URL('..', import.meta.url).pathname;
const main = readFileSync(join(root, 'src/main.js'), 'utf8');
const { KO_ADMIN } = await import(join(root, 'src/admin-ko.js'));
const found = new Set();
// A('...') / A("...") / A(`...`) first-argument literals (handles escaped quotes)
for (const m of main.matchAll(/\bA\(\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|`((?:[^`\\$]|\\.)*)`)/g)) {
  const raw = m[1] ?? m[2] ?? m[3]; found.add(raw.replace(/\\'/g, "'").replace(/\\"/g, '"'));
}
let bad = 0;
for (const s of found) {
  const k = KO_ADMIN[s];
  if (!k) { console.error('MISSING ko:', JSON.stringify(s)); bad++; continue; }
  const ph = x => (x.match(/\{\d+\}/g) || []).sort().join();
  if (ph(s) !== ph(k)) { console.error('PLACEHOLDER mismatch:', JSON.stringify(s)); bad++; }
}
for (const k of Object.keys(KO_ADMIN)) if (!found.has(k)) console.warn('unused ko key:', JSON.stringify(k));
// no Vietnamese in the shipped front-end
const VI = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđĐ]/i;
const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? (f === 'node_modules' || f === 'dist' ? [] : walk(p)) : [p]; });
for (const f of [...walk(join(root, 'src')), join(root, 'index.html'), join(root, 'netlify'), join(root, 'netlify.toml')].flatMap(p => statSync(p).isDirectory() ? walk(p) : [p])) {
  readFileSync(f, 'utf8').split('\n').forEach((l, i) => { if (VI.test(l)) { console.error(`VIETNAMESE in ${f}:${i + 1}: ${l.trim().slice(0, 80)}`); bad++; } });
}
console.log(`${found.size} admin strings checked.`, bad ? `${bad} problem(s).` : 'OK');
process.exit(bad ? 1 : 0);
