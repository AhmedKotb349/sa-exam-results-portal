// m1.test.mjs: scenario M1. A second exam is another import with another exam id; the first exam is untouched.
import test from 'node:test';
import assert from 'node:assert/strict';
import { start, admin, csv } from './helpers.mjs';

const { server, base } = await start();
test.after(() => server.close());
const lookup = async (exam, seat) => (await fetch(`${base}/result?seat=${seat}&nid=${29900000000000 + seat - 1001}&exam=${exam}`)).json();

test('M1: a second exam is added by data, and exam 1 is not touched', async () => {
  const body = csv(['1001,29900000000000,Second exam,111']);
  const r = await fetch(base + '/admin/import?exam=exam2', { method: 'POST', headers: admin, body });
  assert.equal(r.status, 200);
  assert.equal((await lookup('exam2', 1001)).total, 111, 'M1: exam 2 result not found');
  assert.equal((await lookup('exam1', 1001)).total, 250, 'M1: exam 1 changed by the exam 2 import');
  assert.equal((await lookup('exam1', 1002)).name, 'Student 1002', 'M1: exam 1 lost rows');
});
