// fakeSheet.mjs: pretends to be the spreadsheet the exam office sends the night before.
import { COUNT, studentAt } from './seed.mjs';
export function goodCsv() {
  const lines = ['seat,nid,name,total'];
  for (let i = 0; i < COUNT; i++) { const s = studentAt(i); lines.push(`${s.seat},${s.nid},${s.name},${s.total}`); }
  return lines.join('\n');
}
// A bad file like the ones that went wrong before: a wrong total, a short ID, a duplicate seat.
export function badCsv() {
  const lines = goodCsv().split('\n');
  lines[1] = lines[1].replace(/,\d+$/, ',abc');
  lines[2] = lines[2].replace(/,\d{14},/, ',2990000000,');
  lines.push(lines[3]);
  return lines.join('\n');
}
