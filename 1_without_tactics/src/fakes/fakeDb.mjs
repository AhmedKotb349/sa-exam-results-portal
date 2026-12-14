// fakeDb.mjs: pretends to be the results database (modeled on the starter fakeBank.mjs).
// Slow (50-450 ms), fails 10% of the time, and is down when you say so.
// In the system without tactics every lookup asks it, and the import writes into it.
import { COUNT, studentAt } from './seed.mjs';
const rows = new Map();
for (let i = 0; i < COUNT; i++) { const s = studentAt(i); rows.set(s.seat, s); }
const FAIL_RATE = Number(process.env.DB_FAIL_RATE ?? 0.1); // tests set DB_FAIL_RATE=0 when failures are not the point
let down = false;
export const setDown = (v) => { down = v; };
export const isDown = () => down;
export function writeRows(list) { for (const r of list) rows.set(r.seat, r); } // the import writes here
export async function findBySeat(seat) {
  await new Promise((r) => setTimeout(r, 50 + Math.random() * 400));
  if (down || Math.random() < FAIL_RATE) throw new Error('database unavailable');
  return rows.get(seat) ?? null;
}
