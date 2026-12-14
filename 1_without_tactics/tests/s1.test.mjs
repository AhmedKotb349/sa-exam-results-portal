// s1.test.mjs: scenario S1 (security). A guessing client is blocked, and only staff can use the admin routes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { start, admin } from './helpers.mjs';

const { server, base } = await start();
test.after(() => server.close());

test('S1: five wrong tries are answered, the sixth is blocked (429)', async () => {
  await fetch(base + '/admin/reset-limits', { method: 'POST', headers: admin });
  const codes = [];
  for (let i = 0; i < 6; i++) codes.push((await fetch(`${base}/result?seat=1001&nid=29900000000099`, { headers: { 'x-client-id': 'attacker' } })).status);
  assert.deepEqual(codes, [404, 404, 404, 404, 404, 429], `S1: answers were ${codes.join(', ')}`);
  assert.equal((await fetch(`${base}/result?seat=1001&nid=29900000000000`, { headers: { 'x-client-id': 'student' } })).status, 200, 'S1: a student with valid details must not be blocked');
});
test('S1: the admin routes need the admin key', async () => {
  assert.equal((await fetch(base + '/admin/import', { method: 'POST' })).status, 401, 'S1: an import without the key must be refused');
});
