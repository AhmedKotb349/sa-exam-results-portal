// a1.test.mjs: scenario A1. With the database down, lookups are still answered.
import test from 'node:test';
import assert from 'node:assert/strict';
import { start, admin } from './helpers.mjs';

const { server, base } = await start();
test.after(async () => { await fetch(base + '/admin/db?down=0', { method: 'POST', headers: admin }); server.close(); });

test('A1: database down, every lookup is still answered', async () => {
  await fetch(base + '/admin/db?down=1', { method: 'POST', headers: admin });
  const codes = await Promise.all(Array.from({ length: 20 }, (_, i) => fetch(`${base}/result?seat=${1001 + i}&nid=${29900000000000 + i}`).then((r) => r.status)));
  assert.deepEqual(codes.filter((c) => c !== 200), [], 'A1: some lookups were not answered');
});
