// fakeDb.mjs: pretends to be the results database (modeled on the starter fakeBank.mjs).
// Slow (50-450 ms), fails 10% of the time, and is down when you say so.
// Lookups do not call it any more (scenario A1); only the health route checks its switch.
import { COUNT, studentAt } from './seed.mjs';
const rows = new Map();
for (let i = 0; i < COUNT; i++) { const s = studentAt(i); rows.set(s.seat, s); }
const FAIL_RATE = Number(process.env.DB_FAIL_RATE ?? 0.1); // tests set DB_FAIL_RATE=0 when failures are not the point
let down = false;
export const setDown = (v) => { down = v; };
export const isDown = () => down;
export async function findBySeat(seat) {
  await new Promise((r) => setTimeout(r, 50 + Math.random() * 400));
  if (down || Math.random() < FAIL_RATE) throw new Error('database unavailable');
  return rows.get(seat) ?? null;
}
