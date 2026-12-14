// stage.mjs: filter 3. Build the NEW map on the side. Live data is not touched until swap().
import { hashNid } from '../results/store.mjs';
export function stage(rows) {
  const staged = new Map();
  for (const r of rows) staged.set(r.seat, { seat: r.seat, nidHash: hashNid(r.nid), name: r.name, total: r.total });
  return staged;
}
