// basic.test.mjs: what the case study asks for, which must work in BOTH versions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { start } from './helpers.mjs';

const { server, base } = await start();
test.after(() => server.close());
const get = (p, h = {}) => fetch(base + p, { headers: h });

test('a valid lookup returns the name and total only', async () => {
  const r = await get('/result?seat=1001&nid=29900000000000');
  assert.equal(r.status, 200);
  assert.deepEqual(Object.keys(await r.json()).sort(), ['name', 'seat', 'total']);
});
test('wrong seat and wrong ID give the same answer', async () => {
  const a = await get('/result?seat=1001&nid=29900000000099', { 'x-client-id': 'a' });
  const b = await get('/result?seat=999999&nid=29900000000000', { 'x-client-id': 'b' });
  assert.equal(a.status, 404); assert.equal(b.status, 404);
  assert.deepEqual(await a.json(), await b.json());
});
