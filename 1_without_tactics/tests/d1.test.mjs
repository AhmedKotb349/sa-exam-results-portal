// d1.test.mjs: scenario D1. A bad import never goes live, and a good import can be rolled back.
import test from 'node:test';
import assert from 'node:assert/strict';
import { start, admin, csv } from './helpers.mjs';

const { server, base } = await start();
test.after(() => server.close());
const lookup = async (seat = 1001) => (await fetch(`${base}/result?seat=${seat}&nid=${29900000000000 + seat - 1001}`)).json();

test('D1: a bad import is rejected and the live results stay the same', async () => {
  const r = await fetch(base + '/admin/import?file=bad', { method: 'POST', headers: admin });
  assert.equal(r.status, 422, 'D1: the bad file must be rejected (422)');
  const live = await lookup(1001);
  assert.equal(live.total, 250, 'D1: live results changed after a rejected import');
});
test('D1: after a good import, rollback brings the previous results back', async () => {
  const body = csv(['1001,29900000000000,Renamed,399']);
  assert.equal((await fetch(base + '/admin/import', { method: 'POST', headers: admin, body })).status, 200);
  assert.equal((await lookup(1001)).name, 'Renamed');
  assert.equal((await fetch(base + '/admin/rollback', { method: 'POST', headers: admin })).status, 200, 'D1: rollback failed');
  assert.equal((await lookup(1001)).name, 'Student 1001');
});
