// design.test.mjs: structure checks for the two modifiability tactics (they change the structure, not the behaviour).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { start, admin, csv } from './helpers.mjs';

const src = fileURLToPath(new URL('../src', import.meta.url));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

test('T6: only the adapters import the fake outside systems (use an intermediary)', () => {
  const offenders = walk(src).filter((f) => f.endsWith('.mjs') && !f.includes(`${path.sep}adapters${path.sep}`))
    .filter((f) => /from\s+'[^']*fake(Db|Sheet)\.mjs'/.test(fs.readFileSync(f, 'utf8')))
    .map((f) => path.relative(src, f));
  assert.deepEqual(offenders, [], `T6: these files use the fakes directly: ${offenders.join(', ')}`);
});
test('T7: an import publishes import-finished and the health route shows it (publish-subscribe)', async () => {
  const { server, base } = await start();
  await fetch(base + '/admin/import', { method: 'POST', headers: admin, body: csv(['1001,29900000000000,Student 1001,250']) });
  const h = await (await fetch(base + '/admin/health')).json();
  server.close();
  assert.equal(h.lastImport?.status, 'live', 'T7: health shows no last import');
});
