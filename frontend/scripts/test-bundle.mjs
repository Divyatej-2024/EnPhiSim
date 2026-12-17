import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const env = { ...process.env };
for (const name of ['VITE_SUPABASE_PUBLISHABLE_KEY', 'REACT_APP_SUPABASE_PUBLISHABLE_KEY', 'VITE_SUPABASE_URL', 'REACT_APP_SUPABASE_URL', 'VITE_TURNSTILE_SITE_KEY', 'REACT_APP_TURNSTILE_SITE_KEY']) delete env[name];
const vite = new URL('../node_modules/vite/bin/vite.js', import.meta.url);
const build = (extra) => spawnSync(process.execPath, [vite.pathname, 'build'], {
  cwd: new URL('../', import.meta.url), env: { ...env, ...extra }, encoding:'utf8'
});
const bad = build({VITE_SUPABASE_PUBLISHABLE_KEY:'sb_secret_enphisim_test_marker'});
assert.notEqual(bad.status, 0, 'A secret-shaped key must fail the build');
assert.match(bad.stderr + bad.stdout, /must contain a Supabase publishable key/);
const good = build({
  REACT_APP_API_URL:'https://legacy.invalid/enphisim-test-marker',
  REACT_APP_ML_API_KEY:'legacy-enphisim-credential-test-marker',
  ML_API_KEY:'server-enphisim-credential-test-marker',
  LOGSNAG_API_KEY:'logging-enphisim-credential-test-marker'
});
assert.equal(good.status, 0, good.stderr);
const files = await readdir(new URL('../dist/assets/',import.meta.url));
for (const file of files) {
  if (!file.endsWith('.js')) continue;
  const data = await readFile(join(new URL('../dist/assets/',import.meta.url).pathname,file),'utf8');
  assert.doesNotMatch(data,/enphisim-(?:test|credential-test)-marker/);
}
console.log('PASS: secret-shaped key rejected and obsolete/backend variables absent from browser bundle');
