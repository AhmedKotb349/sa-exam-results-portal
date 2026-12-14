// store.mjs: all results live here, in memory (tactic: maintain multiple copies of data, scenarios P1 and A1).
// One Map per exam, keyed by seat number. The exam id is data, not code (scenario M1).
// swap() keeps the previous copy so rollback() is a pointer swap (scenario D1).
import { createHash } from 'node:crypto';

export const hashNid = (nid) => createHash('sha256').update(String(nid)).digest('hex'); // we never keep the plain ID
const current = new Map();  // examId -> Map(seat -> record)
const previous = new Map(); // examId -> the copy before the last swap

export function swap(examId, staged) {
  if (current.has(examId)) previous.set(examId, current.get(examId));
  current.set(examId, staged);
}
export function rollback(examId) {
  if (!previous.has(examId)) return false;
  current.set(examId, previous.get(examId));
  previous.delete(examId);
  return true;
}
export const get = (examId, seat) => current.get(examId)?.get(seat) ?? null;
export const size = (examId) => current.get(examId)?.size ?? 0;
export const exams = () => [...current.keys()];
