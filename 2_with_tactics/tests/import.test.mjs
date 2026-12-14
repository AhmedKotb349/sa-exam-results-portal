// import.test.mjs (added by T2): the checks in the import pipeline.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parse } from '../src/import/parse.mjs';
import { validate } from '../src/import/validate.mjs';
import { goodCsv, badCsv } from '../src/adapters/fakeSheet.mjs';

test('good file has no problems', () => {
  const { rows, problems } = parse(goodCsv());
  assert.equal(problems.length + validate(rows).length, 0);
});
test('bad file is caught: wrong total, short ID, duplicate seat', () => {
  const { rows, problems } = parse(badCsv());
  const all = [...problems, ...validate(rows)].join(' | ');
  assert.match(all, /total must be 0 to 400/);
  assert.match(all, /national ID must be 14 digits/);
  assert.match(all, /duplicate seat/);
});
