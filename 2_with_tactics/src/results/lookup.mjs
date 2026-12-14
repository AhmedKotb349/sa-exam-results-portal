// lookup.mjs: one lookup = one map read. Returns only name and total, or null.
// null covers "no such seat" and "wrong ID", so the caller gives the same answer for both.
import { get, hashNid } from './store.mjs';
export function lookup(examId, seat, nid) {
  const r = get(examId, seat);
  if (!r || r.nidHash !== hashNid(nid)) return null;
  return { seat: r.seat, name: r.name, total: r.total };
}
