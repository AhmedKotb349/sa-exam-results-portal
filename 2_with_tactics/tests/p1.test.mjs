// p1.test.mjs: scenario P1. 200 lookups at once, 95% under the target, 0 failed.
// The client is measure.mjs in its own process (the same tool you use for the official run), so the client does not slow the server.
// The fake database behaves normally here (50-450 ms, 10% failures). Target: env P1_P95_MS (default 300, proposed).
// One warm-up run is not counted, and one retry is allowed because laptops vary; the official numbers come from your own measure runs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { start } from './helpers.mjs';

const { server, base } = await start({ failRate: '0.1' });
test.after(() => server.close());
const TARGET = Number(process.env.P1_P95_MS || 300);
const measure = fileURLToPath(new URL('../measure.mjs', import.meta.url));
const run = () => new Promise((ok) => { let out = ''; const c = spawn(process.execPath, [measure, base], { env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' } }); c.stdout.on('data', (d) => (out += d)); c.on('close', () => ok(out)); });
// FORCE_COLOR off and colour codes stripped: node --test turns colours on for child processes on a real terminal, which hid the numbers.
const read = (raw) => { const out = raw.replace(/\x1b\[[0-9;]*m/g, ''); return ({ p95: Number(/95% under: (\d+) ms/.exec(out)?.[1]), failed: Number(/failed: (\d+) of/.exec(out)?.[1]) }); };

test('P1: 200 lookups at once, 95% under 300 ms, 0 failed (proposed)', async () => {
  await run(); // warm-up, not counted
  let last;
  for (let attempt = 1; attempt <= 2; attempt++) {
    last = read(await run());
    if (last.failed === 0 && last.p95 < TARGET) return;
  }
  assert.equal(last.failed, 0, `P1: ${last.failed} of 200 lookups failed`);
  assert.ok(last.p95 < TARGET, `P1: 95% under ${TARGET} ms expected, got ${last.p95} ms`);
});
