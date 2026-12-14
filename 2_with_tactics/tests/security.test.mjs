// security.test.mjs (added by T4): the rate limit and the ID format check.
import test from 'node:test';
import assert from 'node:assert/strict';
import { allow, recordWrong, resetAll } from '../src/security/rateLimit.mjs';
import { looksLikeId } from '../src/security/checkId.mjs';

test('5 wrong tries are allowed, then the client is blocked', () => {
  resetAll();
  for (let i = 0; i < 5; i++) { assert.equal(allow('c1'), true); recordWrong('c1'); }
  assert.equal(allow('c1'), false);
  assert.equal(allow('c2'), true); // other clients are not affected
});
test('a blocked client is free again after 15 minutes', () => {
  resetAll();
  const t0 = 1_000_000;
  for (let i = 0; i < 5; i++) recordWrong('c', t0);
  assert.equal(allow('c', t0 + 1000), false);
  assert.equal(allow('c', t0 + 15 * 60 * 1000 + 1), true);
});
test('national ID must have 14 digits', () => {
  assert.equal(looksLikeId('29900000000000'), true);
  assert.equal(looksLikeId('2990000000'), false);
  assert.equal(looksLikeId(null), false);
});
