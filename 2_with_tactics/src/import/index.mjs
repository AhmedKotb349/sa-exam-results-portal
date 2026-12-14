// import/index.mjs: the import pipeline (scenario D1): read -> parse -> validate -> stage -> compare -> swap -> notify.
// A bad file stops before the swap, so 0 bad results are ever published.
import { readRows } from '../adapters/sheetAdapter.mjs';
import { swap } from '../results/store.mjs';
import { publish } from '../events/bus.mjs';
import { parse } from './parse.mjs';
import { validate } from './validate.mjs';
import { stage } from './stage.mjs';

let batchSeq = 0;
export async function runImport({ examId = 'exam1', source = 'good', text } = {}) {
  const t0 = performance.now(), batchId = ++batchSeq;
  const csv = text ?? await readRows(source);
  const { rows, problems: shape } = parse(csv);
  const problems = [...shape, ...validate(rows)];
  let result;
  if (problems.length) {
    result = { ok: false, status: 'rejected', problemCount: problems.length, problems: problems.slice(0, 10) };
  } else {
    const staged = stage(rows);
    if (staged.size !== rows.length) result = { ok: false, status: 'rejected', problemCount: 1, problems: ['counts differ after staging'] };
    else { swap(examId, staged); result = { ok: true, status: 'live', rows: staged.size }; }
  }
  result = { batchId, examId, ms: Math.round(performance.now() - t0), ...result };
  publish('import-finished', { batchId, examId, status: result.status, rows: result.rows ?? 0 });
  return result;
}
