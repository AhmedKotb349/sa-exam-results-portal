// import/index.mjs (as in the case study): the exam office's file goes into the database. Nothing checks it.
import { goodCsv, badCsv } from '../fakes/fakeSheet.mjs';
import { writeRows } from '../fakes/fakeDb.mjs';
import { parse } from './parse.mjs';

let batchSeq = 0;
export async function runImport({ examId = 'exam1', source = 'good', text } = {}) {
  const t0 = performance.now(), batchId = ++batchSeq;
  const csv = text ?? (source === 'bad' ? badCsv() : goodCsv());
  const { rows } = parse(csv);
  writeRows(rows.map(({ line, ...r }) => r)); // straight into the live database
  return { batchId, examId, ms: Math.round(performance.now() - t0), ok: true, status: 'live', rows: rows.length };
}
