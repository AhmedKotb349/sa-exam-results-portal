// checks.mjs: one-command checks for the screenshots (run by the editor tasks). Same file in both builds.
// Run: node tools/checks.mjs <check>   checks: health, nokey, exam2, guess, dbdown, badimport, rollback, memory, countfakes
// It only sends HTTP requests to the running API (port 3000) and prints what came back; it changes no code.
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.API || 'http://localhost:3000';
const KEY = { 'x-admin-key': 'demo-admin' };
const GOOD = 'seat=1001&nid=29900000000000';   // a real student in the night-before file
const WRONG = 'seat=1001&nid=29900000000099';  // right seat, wrong national ID
const line = (t) => console.log('\n=== ' + t + ' ===');

async function call(method, p, { headers = {}, body } = {}) {
  try {
    const res = await fetch(BASE + p, { method, headers, body });
    const text = await res.text();
    let json; try { json = JSON.parse(text); } catch { json = text; }
    return { code: res.status, body: json };
  } catch {
    console.log('\nERROR: cannot reach the API at ' + BASE + '. Start task "02 Start API" first and leave it running.');
    process.exit(1);
  }
}
// The fake database fails 10% of the time in the version without tactics; retry a valid lookup up to 5 times.
async function lookupWithRetry(q, headers = {}) {
  for (let i = 1; i <= 5; i++) {
    const r = await call('GET', '/result?' + q, { headers });
    if (r.code !== 503) return { ...r, tries: i };
  }
  return { code: 503, body: 'database failed 5 times', tries: 5 };
}
const show = (label, r) => console.log(label.padEnd(34), String(r.code).padEnd(5), JSON.stringify(r.body));

const checks = {
  async health() {
    line('Health (version, database, results, memory)');
    const r = await call('GET', '/admin/health');
    console.log(JSON.stringify(r.body, null, 2));
  },
  async nokey() {
    line('S1: import WITHOUT the admin key');
    const r = await call('POST', '/admin/import?file=good');
    console.log('HTTP code:', r.code);
    console.log('Expected: without tactics = 200 (anyone can import) | with tactics = 401 (refused)');
  },
  async exam2() {
    line('M1: import a second exam, then read both exams');
    const csv = fs.readFileSync(path.join('postman', 'second-exam.csv'), 'utf8');
    show('import exam2', await call('POST', '/admin/import?exam=exam2', { headers: KEY, body: csv }));
    show('exam2 seat 1001', await lookupWithRetry(GOOD + '&exam=exam2'));
    show('exam1 seat 1001', await lookupWithRetry(GOOD + '&exam=exam1'));
    console.log('\nExpected: without tactics = exam1 shows "Second exam" 111 (exam1 was overwritten)');
    console.log('          with tactics    = exam2 shows "Second exam" 111 AND exam1 still shows "Student 1001" 250');
  },
  async guess() {
    line('S1 + E4: 6 wrong guesses, then a VALID lookup from the same client');
    const h = { 'x-client-id': 'shared-lab-pc' };
    const codes = [];
    for (let i = 0; i < 6; i++) codes.push((await call('GET', '/result?' + WRONG, { headers: h })).code);
    console.log('6 wrong guesses ->', codes.join(' '));
    const ok = await call('GET', '/result?' + GOOD, { headers: h });
    console.log('valid lookup, same client ->', ok.code);
    console.log('\nExpected: without tactics = 404 x6 (maybe one 503), never 429; valid lookup 200 (or 503)');
    console.log('          with tactics    = 404 404 404 404 404 429; valid lookup 429 (the cost of T4: an honest student on the same PC is blocked)');
    await call('POST', '/admin/reset-limits', { headers: KEY }); // clean up so later checks are not blocked
    console.log('(blocks cleared after the check)');
  },
  async dbdown() {
    line('A1: database DOWN, 200 lookups at once');
    await call('POST', '/admin/db?down=1', { headers: KEY });
    console.log('database:', (await call('GET', '/admin/health')).body.db);
    const rs = await Promise.all(Array.from({ length: 200 }, (_, i) =>
      call('GET', `/result?seat=${1001 + (i % 5000)}&nid=${29900000000000 + (i % 5000)}`, { headers: { 'x-client-id': 'load-' + i } })));
    console.log('failed:', rs.filter((r) => r.code !== 200).length, 'of 200');
    await call('POST', '/admin/db?down=0', { headers: KEY });
    console.log('database back:', (await call('GET', '/admin/health')).body.db);
    console.log('\nExpected: without tactics = failed 200 of 200 | with tactics = failed 0 of 200');
  },
  async badimport() {
    line('D1: import the BAD file, then look up student 1001');
    const r = await call('POST', '/admin/import?file=bad', { headers: KEY });
    console.log('import HTTP code:', r.code);
    console.log('import answer:', JSON.stringify(r.body, null, 1));
    show('student 1001 after the bad import', await lookupWithRetry(GOOD));
    console.log('\nExpected: without tactics = 200, status "live" (bad file published), student total wrong or empty');
    console.log('          with tactics    = 422, status "rejected" with problems, student 1001 still total 250');
    console.log('NOTE: without tactics the data is now damaged: stop the API task and start it again.');
  },
  async rollback() {
    line('D1: import a GOOD file, then ROLL BACK');
    show('import good', await call('POST', '/admin/import?file=good', { headers: KEY }));
    const r = await call('POST', '/admin/rollback', { headers: KEY });
    show('rollback', r);
    console.log('\nExpected: without tactics = 404 "no route" (no rollback exists) | with tactics = 200 rolledBack true');
  },
  async memory() {
    line('Memory and import time (API started with 600000 students)');
    const h1 = await call('GET', '/admin/health');
    console.log('memory after start (rssMB):', h1.body.rssMB);
    const imp = await call('POST', '/admin/import?file=good', { headers: KEY });
    console.log('second import: ms =', imp.body.ms, '| status =', imp.body.status, '| rows =', imp.body.rows);
    if (imp.body.rows !== 600000) console.log('\nWARNING: rows is not 600000, so this API was NOT started with the task "12 Start API with 600000 students".\nClose every API window, start the task "12 Start API with 600000 students", wait for "on http://localhost:3000", then run this again.');
    const h2 = await call('GET', '/admin/health');
    console.log('memory after second import (rssMB):', h2.body.rssMB);
  },
  async countfakes() {
    line('E6: source files OUTSIDE src/adapters that import a fake directly');
    const files = [];
    const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); f.isDirectory() ? walk(p) : p.endsWith('.mjs') && files.push(p); } };
    walk('src');
    const bad = files.filter((f) => !f.split(path.sep).includes('adapters') && !f.split(path.sep).includes('fakes'))
      .filter((f) => /from\s+'[^']*fake(Db|Sheet)\.mjs'/.test(fs.readFileSync(f, 'utf8')));
    bad.forEach((f) => console.log('  ' + f));
    console.log('count =', bad.length);
    console.log('Expected: without tactics = 3 | with tactics = 0');
  },
};

const name = process.argv[2];
console.log('Folder: ' + process.cwd());
if (!checks[name]) { console.log('Use one of:', Object.keys(checks).join(', ')); process.exit(1); }
await checks[name]();
