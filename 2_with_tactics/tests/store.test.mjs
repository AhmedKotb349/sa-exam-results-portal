// store.test.mjs (added by T3): swap keeps one previous copy and rollback restores it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { stage } from '../src/import/stage.mjs';
import { swap, rollback, get, size } from '../src/results/store.mjs';

test('swap keeps the previous copy and rollback restores it', () => {
  swap('t', stage([{ seat: 1, nid: '29900000000001', name: 'A', total: 300 }]));
  swap('t', stage([{ seat: 1, nid: '29900000000001', name: 'B', total: 310 }, { seat: 2, nid: '29900000000002', name: 'C', total: 320 }]));
  assert.equal(size('t'), 2);
  assert.equal(rollback('t'), true);
  assert.equal(size('t'), 1);
  assert.equal(get('t', 1).name, 'A');
  assert.equal(rollback('t'), false); // only one previous copy is kept
});
