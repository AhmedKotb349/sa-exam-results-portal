// lookup.mjs (as in the case study): every lookup asks the database.
import { findBySeat } from '../fakes/fakeDb.mjs';

export async function lookup(_examId, seat, nid) {
  const r = await findBySeat(seat);
  if (!r || r.nid !== String(nid)) return null; // no such seat, or the ID does not match
  return { seat: r.seat, name: r.name, total: r.total };
}
